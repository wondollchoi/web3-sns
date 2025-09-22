// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC1155/ERC1155.sol";
import "@openzeppelin/contracts/token/ERC1155/IERC1155Receiver.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "./PostShareToken.sol";

/**
 * @title Web3SNSPostsERC1155
 * @notice ERC-1155 기반 게시물 NFT, 배치 전송으로 가스비 절약
 */
contract Web3SNSPostsERC1155 is ERC1155, IERC1155Receiver, Ownable, Pausable, ReentrancyGuard {
    
    // 토큰 주소들
    IERC20 public immutable USDC;
    PostShareToken public immutable PST;
    
    // 토큰 카운터
    uint256 public currentTokenId;
    
    // 초기 가격 (10 USDC)
    uint256 public constant INITIAL_PRICE = 10 * 10**6; // 10 USDC (6 decimals)
    
    // 수수료 비율 (10000 = 100%)
    uint256 public constant CREATOR_FEE = 9000; // 90%
    uint256 public constant PROTOCOL_FEE = 1000; // 10%
    uint256 public constant ROYALTY_FEE = 500; // 5%
    uint256 public constant NETWORK_FEE = 500; // 5% 
    
    // 게시물 정보
    struct Post {
        address creator;        // 창작자
        string contentURI;      // 메타데이터 URI
        uint256 currentPrice;   // 현재 가격 (0 = 비매품)
        bool isForSale;         // 🛒 판매 여부
        bool isActive;          // 활성 상태
        uint256 createdAt;      // 생성 시간
        uint256 totalSupply;    // 총 공급량 (기본 1, Non-Fungible)
        uint256 totalAdRevenue; // 💰 누적 광고 수익
        uint256 dailyViews;     // 📊 일일 조회수
        uint256 lastRevenueUpdate; // ⏰ 마지막 수익 업데이트 시간
    }
    
    // 토큰 ID별 게시물 정보
    mapping(uint256 => Post) public posts;
    
    // AMM 풀 정보 (간단한 bonding curve)
    mapping(uint256 => uint256) public totalVolumeUSDC; // 총 거래량
    
    // 💰 광고 수익 시스템
    mapping(uint256 => uint256) public pendingAdRevenue; // 대기 중인 광고 수익
    mapping(uint256 => uint256) public claimedAdRevenue; // 이미 출금된 광고 수익
    mapping(address => uint256) public totalOwnerRevenue; // 소유자별 총 수익
    
    // 📊 게시물 성과 지표
    mapping(uint256 => uint256) public totalViews; // 총 조회수
    mapping(uint256 => uint256) public weeklyViews; // 주간 조회수
    mapping(uint256 => uint256) public lastViewUpdate; // 마지막 조회수 업데이트
    
    // 프로토콜 수익
    uint256 public protocolRevenue;
    
    // 이벤트
    event PostCreated(uint256 indexed tokenId, address indexed creator, string contentURI);
    event PostTraded(uint256 indexed tokenId, address indexed from, address indexed to, uint256 price);
    event RoyaltyPaid(uint256 indexed tokenId, address indexed creator, uint256 amount);
    event NetworkFeePaid(uint256 indexed tokenId, uint256 amount);
    event BatchTraded(uint256[] tokenIds, address indexed from, address indexed to);
    
    // 💰 광고 수익 이벤트
    event AdRevenueAdded(uint256 indexed tokenId, uint256 amount, uint256 views);
    event AdRevenueClaimed(uint256 indexed tokenId, address indexed owner, uint256 amount);
    event ViewsUpdated(uint256 indexed tokenId, uint256 dailyViews, uint256 totalViews);
    event PriceUpdatedByRevenue(uint256 indexed tokenId, uint256 oldPrice, uint256 newPrice, uint256 revenue);
    
    // 🛒 판매 관련 이벤트
    event PostEnabledForSale(uint256 indexed tokenId, address indexed owner, uint256 price);
    event PostDisabledFromSale(uint256 indexed tokenId, address indexed owner);
    event PostSold(uint256 indexed tokenId, address indexed seller, address indexed buyer, uint256 price);
    
    constructor(address _usdc, address _pst, string memory _baseURI) 
        ERC1155(_baseURI) 
        Ownable(msg.sender) 
    {
        USDC = IERC20(_usdc);
        PST = PostShareToken(_pst);
    }
    
    // ============ 게시물 생성 ============
    
    /**
     * @notice 새 게시물 NFT 생성 (Non-Fungible, supply=1) + PST 보상
     * @param contentURI 게시물 메타데이터 URI
     * @param contentType 콘텐츠 타입 (0=텍스트, 1=이미지, 2=비디오, 3=인터랙티브)
     */
    function createPost(string memory contentURI, uint8 contentType) 
        external 
        whenNotPaused 
        returns (uint256 tokenId) 
    {
        tokenId = ++currentTokenId;
        
        // 💎 창작자가 직접 소유 (기본 방식)
        _mint(msg.sender, tokenId, 1, "");
        currentOwner[tokenId] = msg.sender;
        
        // 게시물 정보 저장 (기본적으로 판매 비활성화)
        posts[tokenId] = Post({
            creator: msg.sender,
            contentURI: contentURI,
            currentPrice: 0,        // 🚫 0 = 비매품
            isForSale: false,       // 🚫 판매 비활성화
            isActive: true,
            createdAt: block.timestamp,
            totalSupply: 1,
            totalAdRevenue: 0,      // 💰 광고 수익 초기화
            dailyViews: 0,          // 📊 조회수 초기화
            lastRevenueUpdate: block.timestamp
        });
        
        // 🪙 PST 게시물 생성 보상
        PST.distributeCreationReward(msg.sender, contentType);
        
        emit PostCreated(tokenId, msg.sender, contentURI);
    }
    
    /**
     * @notice 배치로 여러 게시물 생성 (가스비 절약)
     * @param contentURIs 게시물 메타데이터 URI 배열
     */
    function createPostsBatch(string[] memory contentURIs) 
        external 
        whenNotPaused 
        returns (uint256[] memory tokenIds) 
    {
        uint256 length = contentURIs.length;
        tokenIds = new uint256[](length);
        uint256[] memory amounts = new uint256[](length);
        
        for (uint256 i = 0; i < length; i++) {
            tokenIds[i] = ++currentTokenId;
            amounts[i] = 1;
            
            // 현재 소유자는 창작자로 기록 (논리적 소유권)
            currentOwner[tokenIds[i]] = msg.sender;
            
            posts[tokenIds[i]] = Post({
                creator: msg.sender,
                contentURI: contentURIs[i],
                currentPrice: 0,        // 🚫 0 = 비매품
                isForSale: false,       // 🚫 판매 비활성화
                isActive: true,
                createdAt: block.timestamp,
                totalSupply: 1,
                totalAdRevenue: 0,      // 💰 광고 수익 초기화
                dailyViews: 0,          // 📊 조회수 초기화
                lastRevenueUpdate: block.timestamp
            });
            
            emit PostCreated(tokenIds[i], msg.sender, contentURIs[i]);
        }
        
        // 🏦 에스크로: 배치 민팅도 컨트랙트가 보관
        _mintBatch(address(this), tokenIds, amounts, "");
    }
    
    // ============ 판매 관리 기능 ============
    
    /**
     * @notice 게시물 판매 시작 (소유자만 가능)
     * @param tokenId 게시물 토큰 ID
     * @param price 판매 가격 (USDC)
     */
    function enableSale(uint256 tokenId, uint256 price) 
        external 
        whenNotPaused 
    {
        require(currentOwner[tokenId] == msg.sender, "Not the owner");
        require(!posts[tokenId].isForSale, "Already for sale");
        require(price > 0, "Price must be positive");
        require(posts[tokenId].isActive, "Post not active");
        
        Post storage post = posts[tokenId];
        post.currentPrice = price;
        post.isForSale = true;
        
        emit PostEnabledForSale(tokenId, msg.sender, price);
    }
    
    /**
     * @notice 게시물 판매 중단 (소유자만 가능)
     * @param tokenId 게시물 토큰 ID
     */
    function disableSale(uint256 tokenId) 
        external 
        whenNotPaused 
    {
        require(currentOwner[tokenId] == msg.sender, "Not the owner");
        require(posts[tokenId].isForSale, "Not for sale");
        
        Post storage post = posts[tokenId];
        post.currentPrice = 0;
        post.isForSale = false;
        
        emit PostDisabledFromSale(tokenId, msg.sender);
    }
    
    /**
     * @notice 판매 가격 변경 (소유자만 가능)
     * @param tokenId 게시물 토큰 ID
     * @param newPrice 새로운 판매 가격
     */
    function updateSalePrice(uint256 tokenId, uint256 newPrice) 
        external 
        whenNotPaused 
    {
        require(currentOwner[tokenId] == msg.sender, "Not the owner");
        require(posts[tokenId].isForSale, "Not for sale");
        require(newPrice > 0, "Price must be positive");
        
        uint256 oldPrice = posts[tokenId].currentPrice;
        posts[tokenId].currentPrice = newPrice;
        
        emit PostEnabledForSale(tokenId, msg.sender, newPrice);
    }

    // ============ PST 결제 시스템 ============
    
    /**
     * @notice PST로 게시물 구매 (5% 할인 적용)
     * @param tokenId 구매할 게시물 토큰 ID
     */
    function buyPostWithPST(uint256 tokenId) 
        external 
        nonReentrant 
        whenNotPaused 
    {
        Post storage post = posts[tokenId];
        require(post.isActive, "Post not active");
        require(post.isForSale, "Post not for sale");
        require(currentOwner[tokenId] != msg.sender, "Cannot buy your own post");
        
        address seller = currentOwner[tokenId];
        uint256 usdcPrice = post.currentPrice;
        
        // PST 가격 계산 (5% 할인 적용)
        uint256 pstPrice = PST.convertUSDCToPSTPrice(usdcPrice);
        
        // PST 전송 (구매자 → 컨트랙트)
        require(PST.transferFrom(msg.sender, address(this), pstPrice), "PST transfer failed");
        
        // PST를 USDC로 환산하여 수익 분배
        uint256 usdcEquivalent = PST.calculatePSTToUSDC(pstPrice);
        _distributeTradingRevenue(tokenId, seller, usdcEquivalent, true); // PST 결제
        
        // NFT 전송
        _safeTransferFrom(seller, msg.sender, tokenId, 1, "");
        
        // 🛒 구매 완료 후 판매 상태 비활성화
        post.isForSale = false;
        post.currentPrice = 0;
        
        // 가격 및 거래량 업데이트
        totalVolumeUSDC[tokenId] += usdcEquivalent;
        
        emit PostSold(tokenId, seller, msg.sender, pstPrice);
    }
    
    /**
     * @notice 혼합 결제 (PST + USDC)
     * @param tokenId 구매할 게시물 토큰 ID
     * @param pstAmount 지불할 PST 수량
     * @param usdcAmount 지불할 USDC 수량
     */
    function buyPostWithMixed(uint256 tokenId, uint256 pstAmount, uint256 usdcAmount) 
        external 
        nonReentrant 
        whenNotPaused 
    {
        Post storage post = posts[tokenId];
        require(post.isActive, "Post not active");
        require(post.isForSale, "Post not for sale");
        require(currentOwner[tokenId] != msg.sender, "Cannot buy your own post");
        
        address seller = currentOwner[tokenId];
        uint256 totalPrice = post.currentPrice;
        
        // PST를 USDC로 환산
        uint256 pstToUSDC = PST.calculatePSTToUSDC(pstAmount);
        uint256 totalPayment = pstToUSDC + usdcAmount;
        
        require(totalPayment >= totalPrice, "Insufficient payment");
        
        // 토큰 전송들
        if (pstAmount > 0) {
            require(PST.transferFrom(msg.sender, address(this), pstAmount), "PST transfer failed");
        }
        if (usdcAmount > 0) {
            require(USDC.transferFrom(msg.sender, address(this), usdcAmount), "USDC transfer failed");
        }
        
        // 수익 분배
        _distributeTradingRevenue(tokenId, seller, totalPrice, false); // 혼합 결제
        
        // NFT 전송
        _safeTransferFrom(seller, msg.sender, tokenId, 1, "");
        
        // 🛒 구매 완료 후 판매 상태 비활성화
        post.isForSale = false;
        post.currentPrice = 0;
        
        // 거래량 업데이트
        totalVolumeUSDC[tokenId] += totalPrice;
        
        emit PostSold(tokenId, seller, msg.sender, totalPrice);
    }

    // ============ 구매 기능 (1차/2차 동일) ============
    
    /**
     * @notice 창작자로부터 직접 구매 (초기 가격 10 USDC)
     * @param tokenId 구매할 게시물 토큰 ID
     */
    function buyFromCreator(uint256 tokenId) 
        external 
        nonReentrant 
        whenNotPaused 
    {
        Post storage post = posts[tokenId];
        require(post.isActive, "Post not active");
        require(currentOwner[tokenId] == post.creator, "Not owned by creator");
        require(msg.sender != post.creator, "Cannot buy your own post");
        
        // USDC 전송 (구매자 → 컨트랙트)
        require(USDC.transferFrom(msg.sender, address(this), INITIAL_PRICE), "USDC transfer failed");
        
        // 수익 분배
        uint256 creatorAmount = (INITIAL_PRICE * CREATOR_FEE) / 10000; // 90%
        uint256 protocolAmount = INITIAL_PRICE - creatorAmount; // 10%
        
        // 창작자에게 90% 지급
        require(USDC.transfer(post.creator, creatorAmount), "Creator payment failed");
        
        // 프로토콜 수익 누적
        protocolRevenue += protocolAmount;
        
        // 🏦 에스크로: 컨트랙트에서 구매자로 NFT 전송 (승인 필요없음!)
        _safeTransferFrom(address(this), msg.sender, tokenId, 1, "");
        
        // 현재 소유자는 _update 훅에서 자동 업데이트됨
        
        // 현재 가격 업데이트 (AMM 시작점)
        post.currentPrice = INITIAL_PRICE;
        totalVolumeUSDC[tokenId] += INITIAL_PRICE;
        
        emit PostTraded(tokenId, post.creator, msg.sender, INITIAL_PRICE);
    }
    
    /**
     * @notice 배치로 여러 게시물을 창작자로부터 구매
     * @param tokenIds 구매할 게시물 토큰 ID 배열
     */
    function buyFromCreatorBatch(uint256[] memory tokenIds) 
        external 
        nonReentrant 
        whenNotPaused 
    {
        uint256 length = tokenIds.length;
        uint256 totalCost = INITIAL_PRICE * length;
        
        // 총 USDC 전송
        require(USDC.transferFrom(msg.sender, address(this), totalCost), "USDC transfer failed");
        
        address[] memory creators = new address[](length);
        uint256[] memory amounts = new uint256[](length);
        
        for (uint256 i = 0; i < length; i++) {
            uint256 tokenId = tokenIds[i];
            Post storage post = posts[tokenId];
            
            require(post.isActive, "Post not active");
            require(currentOwner[tokenId] == post.creator, "Not owned by creator");
            
            creators[i] = post.creator;
            amounts[i] = 1;
            
            // 개별 수익 분배
            uint256 creatorAmount = (INITIAL_PRICE * CREATOR_FEE) / 10000;
            uint256 protocolAmount = INITIAL_PRICE - creatorAmount;
            
            require(USDC.transfer(post.creator, creatorAmount), "Creator payment failed");
            protocolRevenue += protocolAmount;
            
            // 가격 및 거래량 업데이트
            post.currentPrice = INITIAL_PRICE;
            totalVolumeUSDC[tokenId] += INITIAL_PRICE;
            
            emit PostTraded(tokenId, post.creator, msg.sender, INITIAL_PRICE);
        }
        
        // 🏦 에스크로: 컨트랙트에서 구매자로 개별 전송 (승인 필요없음!)
        for (uint256 i = 0; i < length; i++) {
            _safeTransferFrom(address(this), msg.sender, tokenIds[i], 1, "");
            // 현재 소유자는 _update 훅에서 자동 업데이트됨
        }
        emit BatchTraded(tokenIds, address(0), msg.sender); // creators 주소는 여러개라 0으로 표시
    }
    
    // ============ 2차 거래 (AMM 풀) ============
    
    /**
     * @notice 💰 광고 수익 + 거래량 기반 가격 계산 (투자 가치 반영)
     */
    function getCurrentPrice(uint256 tokenId) public view returns (uint256) {
        Post memory post = posts[tokenId];
        uint256 volume = totalVolumeUSDC[tokenId];
        
        // 🔄 기본 AMM 가격 (거래량 기반)
        uint256 basePrice = INITIAL_PRICE + (volume / 1000);
        
        // 💰 광고 수익 기반 프리미엄 (투자 가치)
        uint256 revenueMultiplier = 1000; // 1 USDC 수익 = 1 USDC 가격 상승
        uint256 revenuePremium = post.totalAdRevenue / revenueMultiplier;
        
        // 📊 조회수 기반 추가 프리미엄 (미래 수익 잠재력)
        uint256 viewsPremium = totalViews[tokenId] / 10000; // 1만 조회수 = 1 USDC 상승
        
        return basePrice + revenuePremium + viewsPremium;
    }
    
    /**
     * @notice 2차 시장에서 구매 (AMM 가격)
     */
    function buyFromMarket(uint256 tokenId) 
        external 
        nonReentrant 
        whenNotPaused 
    {
        Post storage post = posts[tokenId];
        require(post.isActive, "Post not active");
        
        // 현재 소유자 찾기 (ERC-1155에서는 여러 소유자 가능하지만, 우리는 supply=1 유지)
        address tokenOwner = _findTokenOwner(tokenId);
        require(tokenOwner != post.creator, "Buy from creator first");
        require(tokenOwner != msg.sender, "Cannot buy from yourself");
        
        // ⚠️ 2차 거래는 개인 소유자가 승인해야 함 (에스크로 아님)
        require(isApprovedForAll(tokenOwner, address(this)), 
                "Owner must approve contract first. Call setApprovalForAll.");
        
        uint256 currentPrice = getCurrentPrice(tokenId);
        
        // USDC 전송 (구매자 → 컨트랙트)
        require(USDC.transferFrom(msg.sender, address(this), currentPrice), "USDC transfer failed");
        
        // 수익 분배
        uint256 royaltyAmount = (currentPrice * ROYALTY_FEE) / 10000; // 5%
        uint256 networkAmount = (currentPrice * NETWORK_FEE) / 10000; // 5%
        uint256 sellerAmount = currentPrice - royaltyAmount - networkAmount; // 90%
        
        // 창작자에게 로열티 5% 지급
        require(USDC.transfer(post.creator, royaltyAmount), "Royalty payment failed");
        
        // 프로토콜 수익 누적
        protocolRevenue += networkAmount;
        
        // 현재 소유자에게 90% 지급
        require(USDC.transfer(tokenOwner, sellerAmount), "Seller payment failed");
        
        // NFT 전송 (훅에서 자동으로 currentOwner 업데이트됨)
        _safeTransferFrom(tokenOwner, msg.sender, tokenId, 1, "");
        
        // 가격 및 거래량 업데이트
        post.currentPrice = currentPrice;
        totalVolumeUSDC[tokenId] += currentPrice;
        
        emit PostTraded(tokenId, tokenOwner, msg.sender, currentPrice);
        emit RoyaltyPaid(tokenId, post.creator, royaltyAmount);
        emit NetworkFeePaid(tokenId, networkAmount);
    }
    
    // 토큰별 현재 소유자 추적 (ERC-1155에서는 별도 관리 필요)
    mapping(uint256 => address) public currentOwner;
    
    /**
     * @notice 토큰의 현재 소유자 반환
     */
    function _findTokenOwner(uint256 tokenId) internal view returns (address) {
        return currentOwner[tokenId];
    }
    
    // ============ 배치 거래 기능 ============
    
    /**
     * @notice 여러 NFT를 한 번에 거래 (대폭적인 가스비 절약)
     * @param from 보내는 주소
     * @param to 받는 주소  
     * @param tokenIds 토큰 ID 배열
     */
    function batchTransfer(
        address from,
        address to,
        uint256[] memory tokenIds
    ) external {
        require(from == msg.sender || isApprovedForAll(from, msg.sender), "Not approved");
        
        uint256[] memory amounts = new uint256[](tokenIds.length);
        for (uint256 i = 0; i < tokenIds.length; i++) {
            amounts[i] = 1; // 각 NFT는 supply=1
        }
        
        // 배치 전송 (훅에서 자동으로 currentOwner 업데이트됨)
        _safeBatchTransferFrom(from, to, tokenIds, amounts, "");
        
        emit BatchTraded(tokenIds, from, to);
    }
    
    // ============ 💰 광고 수익 시스템 ============
    
    /**
     * @notice 💰 조회수 기반 PST 보상 + 가상 광고 수익 추가
     * @param tokenId 게시물 토큰 ID
     * @param views 조회수 증가분
     */
    function addViewsAndDistributePST(uint256 tokenId, uint256 views) 
        external 
        onlyOwner 
        nonReentrant 
    {
        require(posts[tokenId].creator != address(0), "Post does not exist");
        require(posts[tokenId].isActive, "Post not active");
        
        Post storage post = posts[tokenId];
        address owner = currentOwner[tokenId];
        
        // 📊 조회수 업데이트
        post.dailyViews = views;
        totalViews[tokenId] += views;
        weeklyViews[tokenId] += views;
        post.lastRevenueUpdate = block.timestamp;
        lastViewUpdate[tokenId] = block.timestamp;
        
        // 🪙 PST 조회수 보상 지급
        PST.distributeViewReward(owner, views, tokenId);
        
        // 💰 PST 보상을 가상 USDC 수익으로 변환 (NFT 가격 반영용)
        uint256 pstReward = PST.calculateViewReward(views);
        uint256 fakeUSDCRevenue = PST.convertPSTToFakeUSDCRevenue(pstReward);
        
        post.totalAdRevenue += fakeUSDCRevenue;
        pendingAdRevenue[tokenId] += fakeUSDCRevenue;
        
        // 🎯 가격 자동 조정 (보상 증가 → 가격 상승)
        uint256 oldPrice = post.currentPrice;
        uint256 newPrice = getCurrentPrice(tokenId);
        if (post.isForSale) {
            post.currentPrice = newPrice;
        }
        
        emit AdRevenueAdded(tokenId, fakeUSDCRevenue, views);
        emit ViewsUpdated(tokenId, views, totalViews[tokenId]);
        emit PriceUpdatedByRevenue(tokenId, oldPrice, newPrice, post.totalAdRevenue);
    }
    
    /**
     * @notice 🕐 일일 소유자 보상 지급 (매일 자정 실행)
     * @param tokenIds 보상을 지급할 게시물 토큰 ID 배열
     */
    function distributeDailyOwnerRewards(uint256[] memory tokenIds) 
        external 
        onlyOwner 
        nonReentrant 
    {
        for (uint256 i = 0; i < tokenIds.length; i++) {
            uint256 tokenId = tokenIds[i];
            require(posts[tokenId].creator != address(0), "Post does not exist");
            require(posts[tokenId].isActive, "Post not active");
            
            address owner = currentOwner[tokenId];
            if (owner != address(0)) {
                // 🪙 일일 소유자 보상 지급
                PST.distributeDailyOwnerReward(owner, tokenId);
                
                // 💰 소량의 가상 수익도 추가
                uint256 fakeRevenue = 50 * 10**4; // 0.5 USDC 상당
                posts[tokenId].totalAdRevenue += fakeRevenue;
                pendingAdRevenue[tokenId] += fakeRevenue;
            }
        }
    }
    
    /**
     * @notice 💰 레거시: 실제 광고 수익 추가 (나중에 실제 광고주가 생겼을 때)
     * @param tokenId 게시물 토큰 ID
     * @param revenueAmount 실제 광고 수익 금액 (USDC)
     * @param views 조회수 증가분
     */
    function addRealAdRevenue(uint256 tokenId, uint256 revenueAmount, uint256 views) 
        external 
        onlyOwner 
        nonReentrant 
    {
        require(posts[tokenId].creator != address(0), "Post does not exist");
        require(posts[tokenId].isActive, "Post not active");
        
        Post storage post = posts[tokenId];
        
        // 💰 실제 광고 수익 추가
        post.totalAdRevenue += revenueAmount;
        pendingAdRevenue[tokenId] += revenueAmount;
        
        // 📊 조회수 업데이트
        post.dailyViews = views;
        totalViews[tokenId] += views;
        weeklyViews[tokenId] += views;
        post.lastRevenueUpdate = block.timestamp;
        lastViewUpdate[tokenId] = block.timestamp;
        
        // 🎯 가격 자동 조정 (수익 증가 → 가격 상승)
        uint256 oldPrice = post.currentPrice;
        uint256 newPrice = getCurrentPrice(tokenId);
        if (post.isForSale) {
            post.currentPrice = newPrice;
        }
        
        emit AdRevenueAdded(tokenId, revenueAmount, views);
        emit ViewsUpdated(tokenId, views, totalViews[tokenId]);
        emit PriceUpdatedByRevenue(tokenId, oldPrice, newPrice, post.totalAdRevenue);
    }
    
    /**
     * @notice 💸 게시물 소유자가 광고 수익 출금
     * @param tokenId 게시물 토큰 ID
     */
    function claimAdRevenue(uint256 tokenId) 
        external 
        nonReentrant 
    {
        require(posts[tokenId].creator != address(0), "Post does not exist");
        require(currentOwner[tokenId] == msg.sender, "Not the owner");
        
        uint256 pending = pendingAdRevenue[tokenId];
        require(pending > 0, "No revenue to claim");
        
        // 수익 출금 처리
        pendingAdRevenue[tokenId] = 0;
        claimedAdRevenue[tokenId] += pending;
        totalOwnerRevenue[msg.sender] += pending;
        
        // USDC 전송 (광고주가 미리 입금한 수익)
        require(USDC.transfer(msg.sender, pending), "Revenue transfer failed");
        
        emit AdRevenueClaimed(tokenId, msg.sender, pending);
    }
    
    /**
     * @notice 📊 게시물 투자 정보 조회 (투자자들이 참고)
     */
    function getInvestmentInfo(uint256 tokenId) external view returns (
        uint256 currentPrice,
        uint256 totalRevenue,
        uint256 pendingRevenue, 
        uint256 dailyViews,
        uint256 totalViewCount,
        uint256 weeklyViewCount,
        address tokenOwner,
        uint256 roi // ROI = 총수익 / 현재가격 * 100
    ) {
        Post memory post = posts[tokenId];
        currentPrice = getCurrentPrice(tokenId);
        totalRevenue = post.totalAdRevenue;
        pendingRevenue = pendingAdRevenue[tokenId];
        dailyViews = post.dailyViews;
        totalViewCount = totalViews[tokenId];
        weeklyViewCount = weeklyViews[tokenId];
        tokenOwner = currentOwner[tokenId];
        roi = currentPrice > 0 ? (totalRevenue * 10000) / currentPrice : 0; // 100배수로 계산
    }
    
    /**
     * @notice 🔮 예상 수익률 계산 (투자 의사결정 지원)
     */
    function calculateExpectedROI(uint256 tokenId) external view returns (
        uint256 dailyROI,      // 일일 예상 수익률
        uint256 weeklyROI,     // 주간 예상 수익률  
        uint256 monthlyROI     // 월간 예상 수익률
    ) {
        Post memory post = posts[tokenId];
        uint256 price = getCurrentPrice(tokenId);
        
        if (price == 0) return (0, 0, 0);
        
        // 최근 7일 평균 일일 수익
        uint256 avgDailyRevenue = weeklyViews[tokenId] > 0 ? 
            (post.totalAdRevenue * post.dailyViews) / weeklyViews[tokenId] : 0;
            
        dailyROI = (avgDailyRevenue * 10000) / price;     // 일일 ROI (100배수)
        weeklyROI = dailyROI * 7;                         // 주간 ROI  
        monthlyROI = dailyROI * 30;                       // 월간 ROI
    }
    
    // ============ 내부 헬퍼 함수들 ============
    
    /**
     * @notice 거래 수익 분배 (USDC 또는 PST)
     * @param tokenId 게시물 토큰 ID
     * @param seller 판매자 주소
     * @param amount 거래 금액 (USDC 기준)
     * @param isPSTPayment PST 결제 여부
     */
    function _distributeTradingRevenue(
        uint256 tokenId, 
        address seller, 
        uint256 amount, 
        bool isPSTPayment
    ) internal {
        Post memory post = posts[tokenId];
        
        if (seller == post.creator) {
            // 1차 판매 (창작자 → 구매자)
            uint256 creatorAmount = (amount * CREATOR_FEE) / 10000; // 90%
            uint256 protocolAmount = amount - creatorAmount; // 10%
            
            if (isPSTPayment) {
                // PST는 일단 컨트랙트가 보관, 추후 교환소에서 USDC로 교환
                protocolRevenue += protocolAmount;
            } else {
                // USDC 직접 지급
                require(USDC.transfer(post.creator, creatorAmount), "Creator payment failed");
                protocolRevenue += protocolAmount;
            }
        } else {
            // 2차 판매 (투자자 → 투자자)
            uint256 royaltyAmount = (amount * ROYALTY_FEE) / 10000; // 5% 창작자
            uint256 networkAmount = (amount * NETWORK_FEE) / 10000; // 5% 네트워크
            uint256 sellerAmount = amount - royaltyAmount - networkAmount; // 90% 판매자
            
            if (isPSTPayment) {
                // PST는 일단 컨트랙트가 보관
                protocolRevenue += networkAmount;
            } else {
                // USDC 직접 지급
                require(USDC.transfer(post.creator, royaltyAmount), "Royalty payment failed");
                require(USDC.transfer(seller, sellerAmount), "Seller payment failed");
                protocolRevenue += networkAmount;
            }
        }
    }
    
    /**
     * @notice PST/USDC 가격 조회 (프론트엔드용)
     * @param tokenId 게시물 토큰 ID
     * @return usdcPrice USDC 가격
     * @return pstPrice PST 가격 (5% 할인 적용)
     * @return pstRate 현재 PST/USDC 환율
     */
    function getPostPrices(uint256 tokenId) external view returns (
        uint256 usdcPrice,
        uint256 pstPrice,
        uint256 pstRate
    ) {
        require(posts[tokenId].creator != address(0), "Post does not exist");
        
        usdcPrice = posts[tokenId].currentPrice;
        pstPrice = PST.convertUSDCToPSTPrice(usdcPrice);
        pstRate = PST.pstPerUSDC();
    }

    // ============ 관리 기능 ============
    
    function withdrawProtocolRevenue() external onlyOwner {
        uint256 amount = protocolRevenue;
        protocolRevenue = 0;
        require(USDC.transfer(owner(), amount), "Withdrawal failed");
    }
    
    function deactivatePost(uint256 tokenId) external onlyOwner {
        posts[tokenId].isActive = false;
    }
    
    function pause() external onlyOwner { _pause(); }
    function unpause() external onlyOwner { _unpause(); }
    
    // ============ View 함수들 ============
    
    function uri(uint256 tokenId) public view override returns (string memory) {
        require(posts[tokenId].creator != address(0), "Token does not exist");
        return posts[tokenId].contentURI;
    }
    
    function getPostInfo(uint256 tokenId) external view returns (
        address creator,
        address owner,           // 현재 소유자
        string memory contentURI,
        uint256 currentPrice,
        bool isActive,
        uint256 volume,
        uint256 totalSupply
    ) {
        Post memory post = posts[tokenId];
        return (
            post.creator,
            currentOwner[tokenId],
            post.contentURI,
            getCurrentPrice(tokenId),
            post.isActive,
            totalVolumeUSDC[tokenId],
            post.totalSupply
        );
    }
    
    /**
     * @notice 💰 게시물 광고 수익 정보 조회 (별도 함수)
     */
    function getPostRevenueInfo(uint256 tokenId) external view returns (
        uint256 totalAdRevenue,  // 💰 누적 광고 수익
        uint256 pendingRevenue,  // 💸 출금 대기 수익
        uint256 dailyViews,      // 📊 일일 조회수
        uint256 totalViewCount,  // 📈 총 조회수
        uint256 weeklyViewCount  // 📅 주간 조회수
    ) {
        Post memory post = posts[tokenId];
        return (
            post.totalAdRevenue,
            pendingAdRevenue[tokenId],
            post.dailyViews,
            totalViews[tokenId],
            weeklyViews[tokenId]
        );
    }
    
    /**
     * @notice 사용자가 소유한 모든 게시물 조회
     */
    function getUserPosts(address user) external view returns (uint256[] memory ownedTokens) {
        uint256 count = 0;
        
        // 🏦 에스크로 방식: currentOwner 기반으로 개수 세기
        for (uint256 i = 1; i <= currentTokenId; i++) {
            if (currentOwner[i] == user) {
                count++;
            }
        }
        
        // 배열 생성 후 채우기
        ownedTokens = new uint256[](count);
        uint256 index = 0;
        
        for (uint256 i = 1; i <= currentTokenId; i++) {
            if (currentOwner[i] == user) {
                ownedTokens[index] = i;
                index++;
            }
        }
    }
    
    /**
     * @notice 특정 토큰의 거래 가능 여부 확인 (승인 상태 체크)
     * @param tokenId 확인할 토큰 ID
     * @return isTradeable 거래 가능 여부
     * @return owner 현재 소유자
     * @return needsApproval 승인 필요 여부
     */
    function checkTradeable(uint256 tokenId) external view returns (
        bool isTradeable,
        address owner,
        bool needsApproval
    ) {
        require(posts[tokenId].creator != address(0), "Token does not exist");
        
        owner = currentOwner[tokenId];
        needsApproval = !isApprovedForAll(owner, address(this));
        isTradeable = posts[tokenId].isActive && !needsApproval;
    }

    // ============ 전송 훅 - 모든 전송 경로에서 currentOwner 자동 업데이트 ============
    
    /**
     * @notice 모든 토큰 전송 시 자동으로 호출되는 훅 (OpenZeppelin v5)
     * @dev OpenSea, MetaMask, 외부 dApp에서의 직접 전송도 추적
     */
    function _update(
        address from,
        address to,
        uint256[] memory ids,
        uint256[] memory values
    ) internal override {
        super._update(from, to, ids, values);
        
        // 🏦 에스크로 민팅 (0 → 컨트랙트)은 currentOwner 업데이트 안함
        // 실제 거래 (컨트랙트 → 사용자, 사용자 → 사용자)만 업데이트
        if (to != address(0) && !(from == address(0) && to == address(this))) {
            for (uint256 i = 0; i < ids.length; i++) {
                // NFT는 supply=1이므로 values[i] == 1인 경우만 처리
                if (values[i] == 1) {
                    currentOwner[ids[i]] = to; // ✅ 실제 거래시만 업데이트!
                }
            }
        }
    }
    
    // ============ IERC1155Receiver 구현 (에스크로를 위해 필요) ============
    
    /**
     * @notice ERC-1155 single transfer 수신 시 호출
     */
    function onERC1155Received(
        address,
        address,
        uint256,
        uint256,
        bytes memory
    ) public virtual override returns (bytes4) {
        return this.onERC1155Received.selector;
    }
    
    /**
     * @notice ERC-1155 batch transfer 수신 시 호출
     */
    function onERC1155BatchReceived(
        address,
        address,
        uint256[] memory,
        uint256[] memory,
        bytes memory
    ) public virtual override returns (bytes4) {
        return this.onERC1155BatchReceived.selector;
    }
    
    /**
     * @notice 지원하는 인터페이스 확인
     */
    function supportsInterface(bytes4 interfaceId) 
        public 
        view 
        override(ERC1155, IERC165) 
        returns (bool) 
    {
        return interfaceId == type(IERC1155Receiver).interfaceId || super.supportsInterface(interfaceId);
    }
}
