// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC1155/ERC1155.sol";
import "@openzeppelin/contracts/token/ERC1155/IERC1155Receiver.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title Web3SNSPostsERC1155
 * @notice ERC-1155 기반 게시물 NFT, 배치 전송으로 가스비 절약
 */
contract Web3SNSPostsERC1155 is ERC1155, IERC1155Receiver, Ownable, Pausable, ReentrancyGuard {
    
    // USDC 토큰 주소
    IERC20 public immutable USDC;
    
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
        uint256 currentPrice;   // 현재 가격
        bool isActive;          // 활성 상태
        uint256 createdAt;      // 생성 시간
        uint256 totalSupply;    // 총 공급량 (기본 1, Non-Fungible)
    }
    
    // 토큰 ID별 게시물 정보
    mapping(uint256 => Post) public posts;
    
    // AMM 풀 정보 (간단한 bonding curve)
    mapping(uint256 => uint256) public totalVolumeUSDC; // 총 거래량
    
    // 프로토콜 수익
    uint256 public protocolRevenue;
    
    // 이벤트
    event PostCreated(uint256 indexed tokenId, address indexed creator, string contentURI);
    event PostTraded(uint256 indexed tokenId, address indexed from, address indexed to, uint256 price);
    event RoyaltyPaid(uint256 indexed tokenId, address indexed creator, uint256 amount);
    event NetworkFeePaid(uint256 indexed tokenId, uint256 amount);
    event BatchTraded(uint256[] tokenIds, address indexed from, address indexed to);
    
    constructor(address _usdc, string memory _baseURI) 
        ERC1155(_baseURI) 
        Ownable(msg.sender) 
    {
        USDC = IERC20(_usdc);
    }
    
    // ============ 게시물 생성 ============
    
    /**
     * @notice 새 게시물 NFT 생성 (Non-Fungible, supply=1)
     * @param contentURI 게시물 메타데이터 URI
     */
    function createPost(string memory contentURI) 
        external 
        whenNotPaused 
        returns (uint256 tokenId) 
    {
        tokenId = ++currentTokenId;
        
        // 🏦 에스크로: NFT를 컨트랙트가 보관 (1차 판매까지)
        _mint(address(this), tokenId, 1, "");
        
        // 현재 소유자는 창작자로 기록 (논리적 소유권)
        currentOwner[tokenId] = msg.sender;
        
        // 게시물 정보 저장
        posts[tokenId] = Post({
            creator: msg.sender,
            contentURI: contentURI,
            currentPrice: INITIAL_PRICE,
            isActive: true,
            createdAt: block.timestamp,
            totalSupply: 1
        });
        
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
                currentPrice: INITIAL_PRICE,
                isActive: true,
                createdAt: block.timestamp,
                totalSupply: 1
            });
            
            emit PostCreated(tokenIds[i], msg.sender, contentURIs[i]);
        }
        
        // 🏦 에스크로: 배치 민팅도 컨트랙트가 보관
        _mintBatch(address(this), tokenIds, amounts, "");
    }
    
    // ============ 1차 판매 (창작자 → 구매자) ============
    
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
     * @notice AMM 기반 2차 거래 가격 계산
     */
    function getCurrentPrice(uint256 tokenId) public view returns (uint256) {
        uint256 volume = totalVolumeUSDC[tokenId];
        if (volume == 0) return INITIAL_PRICE;
        
        // 간단한 bonding curve: price = initialPrice + (volume / 1000)
        return INITIAL_PRICE + (volume / 1000);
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
        address owner,           // 🆕 현재 소유자 추가
        string memory contentURI,
        uint256 currentPrice,
        bool isActive,
        uint256 volume,
        uint256 totalSupply
    ) {
        Post memory post = posts[tokenId];
        return (
            post.creator,
            currentOwner[tokenId],   // 🆕 현재 소유자 반환
            post.contentURI,
            getCurrentPrice(tokenId),
            post.isActive,
            totalVolumeUSDC[tokenId],
            post.totalSupply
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
