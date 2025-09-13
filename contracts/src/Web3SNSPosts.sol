// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title Web3SNSPosts
 * @notice 게시물당 하나의 NFT, AMM 기반 가격 발견, 로열티 시스템
 */
contract Web3SNSPosts is ERC721, Ownable, Pausable, ReentrancyGuard {
    
    // USDC 토큰 주소 (Sepolia 테스트넷용)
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
    
    constructor(address _usdc) ERC721("Web3-SNS Posts", "W3SNS") Ownable(msg.sender) {
        USDC = IERC20(_usdc);
    }
    
    // ============ 게시물 생성 ============
    
    /**
     * @notice 새 게시물 NFT 생성 (하나의 토큰만)
     * @param contentURI 게시물 메타데이터 URI
     */
    function createPost(string memory contentURI) 
        external 
        whenNotPaused 
        returns (uint256 tokenId) 
    {
        tokenId = ++currentTokenId;
        
        // NFT 민팅 (창작자에게)
        _mint(msg.sender, tokenId);
        
        // 게시물 정보 저장
        posts[tokenId] = Post({
            creator: msg.sender,
            contentURI: contentURI,
            currentPrice: INITIAL_PRICE,
            isActive: true,
            createdAt: block.timestamp
        });
        
        emit PostCreated(tokenId, msg.sender, contentURI);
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
        require(ownerOf(tokenId) == post.creator, "Not owned by creator");
        
        // USDC 전송 (구매자 → 컨트랙트)
        require(USDC.transferFrom(msg.sender, address(this), INITIAL_PRICE), "USDC transfer failed");
        
        // 수익 분배
        uint256 creatorAmount = (INITIAL_PRICE * CREATOR_FEE) / 10000; // 90%
        uint256 protocolAmount = INITIAL_PRICE - creatorAmount; // 10%
        
        // 창작자에게 90% 지급
        require(USDC.transfer(post.creator, creatorAmount), "Creator payment failed");
        
        // 프로토콜 수익 누적
        protocolRevenue += protocolAmount;
        
        // NFT 전송 (창작자 → 구매자)
        _transfer(post.creator, msg.sender, tokenId);
        
        // 현재 가격 업데이트 (AMM 시작점)
        post.currentPrice = INITIAL_PRICE;
        totalVolumeUSDC[tokenId] += INITIAL_PRICE;
        
        emit PostTraded(tokenId, post.creator, msg.sender, INITIAL_PRICE);
    }
    
    // ============ 2차 거래 (AMM 풀) ============
    
    /**
     * @notice AMM 기반 2차 거래 가격 계산
     * @param tokenId 토큰 ID
     * @return 현재 시장 가격
     */
    function getCurrentPrice(uint256 tokenId) public view returns (uint256) {
        uint256 volume = totalVolumeUSDC[tokenId];
        if (volume == 0) return INITIAL_PRICE;
        
        // 간단한 bonding curve: price = initialPrice + (volume / 1000)
        // 거래량이 늘수록 가격 상승
        return INITIAL_PRICE + (volume / 1000);
    }
    
    /**
     * @notice 2차 시장에서 구매 (AMM 가격)
     * @param tokenId 구매할 토큰 ID
     */
    function buyFromMarket(uint256 tokenId) 
        external 
        nonReentrant 
        whenNotPaused 
    {
        Post storage post = posts[tokenId];
        require(post.isActive, "Post not active");
        
        address currentOwner = ownerOf(tokenId);
        require(currentOwner != post.creator, "Buy from creator first");
        require(currentOwner != msg.sender, "Cannot buy from yourself");
        
        uint256 currentPrice = getCurrentPrice(tokenId);
        
        // USDC 전송 (구매자 → 컨트랙트)
        require(USDC.transferFrom(msg.sender, address(this), currentPrice), "USDC transfer failed");
        
        // 수익 분배
        uint256 royaltyAmount = (currentPrice * ROYALTY_FEE) / 10000; // 5% 창작자 로열티
        uint256 networkAmount = (currentPrice * NETWORK_FEE) / 10000; // 5% 네트워크 수수료
        uint256 sellerAmount = currentPrice - royaltyAmount - networkAmount; // 90% 판매자 수익
        
        // 창작자에게 로열티 5% 지급
        require(USDC.transfer(post.creator, royaltyAmount), "Royalty payment failed");
        
        // 프로토콜 수익 누적 (네트워크 수수료 5%)
        protocolRevenue += networkAmount;
        
        // 현재 소유자에게 90% 지급
        require(USDC.transfer(currentOwner, sellerAmount), "Seller payment failed");
        
        // NFT 전송
        _transfer(currentOwner, msg.sender, tokenId);
        
        // 가격 및 거래량 업데이트
        post.currentPrice = currentPrice;
        totalVolumeUSDC[tokenId] += currentPrice;
        
        emit PostTraded(tokenId, currentOwner, msg.sender, currentPrice);
        emit RoyaltyPaid(tokenId, post.creator, royaltyAmount);
        emit NetworkFeePaid(tokenId, networkAmount);
    }
    
    // ============ 관리 기능 ============
    
    /**
     * @notice 프로토콜 수익 인출 (owner만)
     */
    function withdrawProtocolRevenue() external onlyOwner {
        uint256 amount = protocolRevenue;
        protocolRevenue = 0;
        require(USDC.transfer(owner(), amount), "Withdrawal failed");
    }
    
    /**
     * @notice 게시물 비활성화 (모더레이션용)
     */
    function deactivatePost(uint256 tokenId) external onlyOwner {
        posts[tokenId].isActive = false;
    }
    
    /**
     * @notice 긴급 정지
     */
    function pause() external onlyOwner {
        _pause();
    }
    
    function unpause() external onlyOwner {
        _unpause();
    }
    
    // ============ View 함수들 ============
    
    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        require(_ownerOf(tokenId) != address(0), "Token does not exist");
        return posts[tokenId].contentURI;
    }
    
    function getPostInfo(uint256 tokenId) external view returns (
        address creator,
        string memory contentURI,
        uint256 currentPrice,
        bool isActive,
        uint256 volume
    ) {
        Post memory post = posts[tokenId];
        return (
            post.creator,
            post.contentURI,
            getCurrentPrice(tokenId),
            post.isActive,
            totalVolumeUSDC[tokenId]
        );
    }
}
