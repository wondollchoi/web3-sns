// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../src/PostShareToken.sol";
import "../src/Web3SNSPostsERC1155.sol";

/**
 * @title PST + Web3SNSPostsERC1155 통합 테스트
 * @notice 전체 시스템 통합 테스트: 게시물 생성 → PST 보상 → NFT 거래 → 수익 분배
 */
contract PST_Web3SNS_Integration_Test is Test {
    
    // 컨트랙트 인스턴스
    PostShareToken public pst;
    Web3SNSPostsERC1155 public posts;
    MockUSDC public usdc;
    
    // 테스트 계정들
    address public owner = address(0x1111);
    address public creator1 = address(0x2222);
    address public creator2 = address(0x3333);
    address public investor1 = address(0x4444);
    address public investor2 = address(0x5555);
    address public advertiser = address(0x6666);
    
    // 상수들
    uint256 public constant INITIAL_PRICE = 10 * 10**6; // 10 USDC
    uint256 public constant PST_DECIMALS = 18;
    uint256 public constant USDC_DECIMALS = 6;
    
    function setUp() public {
        vm.startPrank(owner);
        
        // 1. Mock USDC 배포
        usdc = new MockUSDC();
        
        // 2. PST 토큰 배포
        pst = new PostShareToken();
        
        // 3. Web3SNSPosts 배포 (PST 연동)
        posts = new Web3SNSPostsERC1155(
            address(usdc),
            address(pst),
            "https://api.web3sns.com/metadata/"
        );
        
        // 4. PST에서 Posts 컨트랙트를 보상 분배자로 등록
        pst.addRewardDistributor(address(posts));
        
        vm.stopPrank();
        
        // 5. 모든 테스트 계정에 USDC 및 PST 지급
        _setupTestAccounts();
    }
    
    function _setupTestAccounts() internal {
        // USDC 민팅 (각 계정에 1000 USDC)
        usdc.mint(creator1, 1000 * 10**USDC_DECIMALS);
        usdc.mint(creator2, 1000 * 10**USDC_DECIMALS);
        usdc.mint(investor1, 1000 * 10**USDC_DECIMALS);
        usdc.mint(investor2, 1000 * 10**USDC_DECIMALS);
        usdc.mint(advertiser, 10000 * 10**USDC_DECIMALS);
        
        // PST 전송 (owner → 테스트 계정들)
        vm.startPrank(owner);
        pst.transfer(creator1, 10000 * 10**PST_DECIMALS);
        pst.transfer(creator2, 10000 * 10**PST_DECIMALS);
        pst.transfer(investor1, 50000 * 10**PST_DECIMALS);
        pst.transfer(investor2, 50000 * 10**PST_DECIMALS);
        vm.stopPrank();
        
        // USDC 승인 (Posts 컨트랙트가 사용할 수 있도록)
        vm.prank(creator1);
        usdc.approve(address(posts), type(uint256).max);
        vm.prank(creator2);
        usdc.approve(address(posts), type(uint256).max);
        vm.prank(investor1);
        usdc.approve(address(posts), type(uint256).max);
        vm.prank(investor2);
        usdc.approve(address(posts), type(uint256).max);
        
        // PST 승인
        vm.prank(investor1);
        pst.approve(address(posts), type(uint256).max);
        vm.prank(investor2);
        pst.approve(address(posts), type(uint256).max);
    }
    
    // ============ 1단계: 게시물 생성 및 PST 보상 테스트 ============
    
    function test_CreatePostAndReceivePSTReward() public {
        // Given: 창작자1의 초기 PST 잔고 확인
        uint256 initialPST = pst.balanceOf(creator1);
        
        // When: 창작자1이 이미지 게시물 생성 (contentType = 1)
        vm.prank(creator1);
        uint256 tokenId = posts.createPost("ipfs://QmTestImage123", 1);
        
        // Then: PST 보상 수령 확인
        uint256 finalPST = pst.balanceOf(creator1);
        assertGt(finalPST, initialPST, "PST creation reward not received");
        
        // Then: 게시물 정보 확인
        (address creator, address owner_, string memory contentURI, uint256 price, bool isActive, uint256 volume, uint256 totalSupply) = 
            posts.getPostInfo(tokenId);
            
        assertEq(creator, creator1, "Creator mismatch");
        assertEq(owner_, creator1, "Owner should be creator initially");
        assertEq(contentURI, "ipfs://QmTestImage123", "Content URI mismatch");
        // Note: getCurrentPrice() returns AMM price even when not for sale
        // For newly created posts, check that it's not for sale
        (, , uint256 postPrice, bool postIsForSale, , , , , ,) = posts.posts(tokenId);
        assertEq(postPrice, 0, "Post price should be 0 (not for sale)");
        assertEq(postIsForSale, false, "Post should not be for sale initially");
        assertEq(isActive, true, "Post should be active");
        assertEq(totalSupply, 1, "Supply should be 1 (NFT)");
        
        // Then: 창작자가 NFT를 소유하고 있는지 확인
        assertEq(posts.balanceOf(creator1, tokenId), 1, "Creator should own the NFT");
        assertEq(posts.currentOwner(tokenId), creator1, "Current owner should be creator");
    }
    
    // ============ 2단계: 판매 활성화 및 PST 결제 테스트 ============
    
    function test_EnableSaleAndBuyWithPST() public {
        // Given: 창작자1이 게시물 생성
        vm.prank(creator1);
        uint256 tokenId = posts.createPost("ipfs://QmTestVideo456", 2);
        
        // Given: 창작자1이 판매 활성화 (20 USDC)
        uint256 salePrice = 20 * 10**USDC_DECIMALS;
        vm.prank(creator1);
        posts.enableSale(tokenId, salePrice);
        
        // Given: 판매 상태 확인 (posts 구조체에서 직접 조회)
        (, , uint256 postPrice, bool postIsForSale, , , , , ,) = posts.posts(tokenId);
        assertEq(postPrice, salePrice, "Sale price not set correctly");
        assertEq(postIsForSale, true, "Post should be for sale");
        
        // Given: 투자자1의 초기 PST 잔고
        uint256 investorInitialPST = pst.balanceOf(investor1);
        
        // When: 투자자1이 PST로 구매 (5% 할인 적용)
        vm.prank(investor1);
        posts.buyPostWithPST(tokenId);
        
        // Then: PST 차감 확인
        uint256 investorFinalPST = pst.balanceOf(investor1);
        assertLt(investorFinalPST, investorInitialPST, "PST should be deducted");
        
        // Then: NFT 소유권 이전 확인
        assertEq(posts.balanceOf(investor1, tokenId), 1, "Investor should own the NFT");
        assertEq(posts.currentOwner(tokenId), investor1, "Current owner should be investor");
        assertEq(posts.balanceOf(creator1, tokenId), 0, "Creator should no longer own the NFT");
        
        // Then: 판매 상태 비활성화 확인 (구매 후 자동으로 판매 중단)
        (, , uint256 newPrice, bool newIsForSale, , , , , ,) = posts.posts(tokenId);
        assertEq(newIsForSale, false, "Post should not be for sale after purchase");
    }
    
    // ============ 3단계: 조회수 보상 시스템 테스트 ============
    
    function test_ViewRewardsAndPriceUpdate() public {
        // Given: 창작자2가 게시물 생성
        vm.prank(creator2);
        uint256 tokenId = posts.createPost("ipfs://QmTestText789", 0);
        
        // Given: 투자자2가 구매하기 위해 판매 활성화
        vm.prank(creator2);
        posts.enableSale(tokenId, INITIAL_PRICE);
        
        // Given: 투자자2가 USDC로 구매
        vm.prank(investor2);
        usdc.approve(address(posts), INITIAL_PRICE);
        
        // Since buyPost doesn't exist, we need to use the mixed payment with only USDC
        vm.prank(investor2);
        posts.buyPostWithMixed(tokenId, 0, INITIAL_PRICE);
        
        // Given: 투자자2의 초기 PST 잔고
        uint256 ownerInitialPST = pst.balanceOf(investor2);
        
        // When: 관리자가 조회수 추가 및 PST 보상 분배 (1000 조회수)
        vm.prank(owner);
        posts.addViewsAndDistributePST(tokenId, 1000);
        
        // Then: 소유자(투자자2)가 PST 조회수 보상 수령
        uint256 ownerFinalPST = pst.balanceOf(investor2);
        assertGt(ownerFinalPST, ownerInitialPST, "Owner should receive PST view rewards");
        
        // Then: 게시물 조회수 업데이트 확인
        (uint256 totalAdRevenue, uint256 pendingRevenue, uint256 dailyViews, uint256 totalViews, uint256 weeklyViews) = 
            posts.getPostRevenueInfo(tokenId);
        assertEq(dailyViews, 1000, "Daily views should be updated");
        assertGt(totalViews, 0, "Total views should increase");
        assertGt(totalAdRevenue, 0, "Ad revenue should be added (from PST conversion)");
    }
    
    // ============ 4단계: 일일 소유자 보상 테스트 ============
    
    function test_DailyOwnerRewards() public {
        // Given: 여러 게시물 생성 및 거래
        vm.prank(creator1);
        uint256 tokenId1 = posts.createPost("ipfs://QmDaily1", 1);
        
        vm.prank(creator2);
        uint256 tokenId2 = posts.createPost("ipfs://QmDaily2", 2);
        
        // 판매 활성화 및 구매
        vm.prank(creator1);
        posts.enableSale(tokenId1, INITIAL_PRICE);
        
        vm.prank(investor1);
        posts.buyPostWithMixed(tokenId1, 0, INITIAL_PRICE);
        
        // Given: 소유자들의 초기 PST 잔고
        uint256 investor1InitialPST = pst.balanceOf(investor1);
        uint256 creator2InitialPST = pst.balanceOf(creator2);
        
        // When: 일일 소유자 보상 분배
        uint256[] memory tokenIds = new uint256[](2);
        tokenIds[0] = tokenId1;
        tokenIds[1] = tokenId2;
        
        vm.prank(owner);
        posts.distributeDailyOwnerRewards(tokenIds);
        
        // Then: 각 소유자가 일일 보상 수령
        uint256 investor1FinalPST = pst.balanceOf(investor1);
        uint256 creator2FinalPST = pst.balanceOf(creator2);
        
        assertGt(investor1FinalPST, investor1InitialPST, "Token1 owner should receive daily rewards");
        assertGt(creator2FinalPST, creator2InitialPST, "Token2 owner should receive daily rewards");
    }
    
    // ============ 5단계: PST 환율 및 할인 시스템 테스트 ============
    
    function test_PSTDiscountSystem() public {
        // Given: 게시물 생성 및 판매 설정
        vm.prank(creator1);
        uint256 tokenId = posts.createPost("ipfs://QmDiscount", 1);
        
        uint256 salePrice = 50 * 10**USDC_DECIMALS; // 50 USDC
        vm.prank(creator1);
        posts.enableSale(tokenId, salePrice);
        
        // When: PST 및 USDC 가격 조회
        (uint256 usdcPrice, uint256 pstPrice, uint256 pstRate) = posts.getPostPrices(tokenId);
        
        // Then: 가격 정보 검증
        assertEq(usdcPrice, salePrice, "USDC price should match sale price");
        assertGt(pstPrice, 0, "PST price should be calculated");
        assertEq(pstRate, pst.pstPerUSDC(), "PST rate should match token contract");
        
        // Then: PST 결제 시 5% 할인 확인
        uint256 expectedPSTPrice = pst.convertUSDCToPSTPrice(salePrice);
        assertEq(pstPrice, expectedPSTPrice, "PST price should include 5% discount");
        
        // 실제 PST 가격이 USDC 환산 가격보다 낮은지 확인 (할인 적용)
        uint256 directConversion = (salePrice * pst.pstPerUSDC() * 10**PST_DECIMALS) / 10**USDC_DECIMALS;
        assertLt(pstPrice, directConversion, "PST payment should have discount");
    }
    
    // ============ 6단계: 에러 케이스 테스트 ============
    
    function test_ErrorCases() public {
        // Given: 게시물 생성
        vm.prank(creator1);
        uint256 tokenId = posts.createPost("ipfs://QmError", 0);
        
        // Case 1: 자신의 게시물을 자신이 구매하려고 시도
        vm.prank(creator1);
        posts.enableSale(tokenId, INITIAL_PRICE);
        
        vm.expectRevert("Cannot buy your own post");
        vm.prank(creator1);
        posts.buyPostWithPST(tokenId);
        
        // Case 2: 판매 중이 아닌 게시물 구매 시도
        vm.prank(creator1);
        posts.disableSale(tokenId);
        
        vm.expectRevert("Post not for sale");
        vm.prank(investor1);
        posts.buyPostWithPST(tokenId);
        
        // Case 3: 존재하지 않는 토큰 구매 시도
        vm.expectRevert("Post not active");
        vm.prank(investor1);
        posts.buyPostWithPST(9999);
    }
    
    // ============ 7단계: 배치 기능 테스트 ============
    
    function test_BatchCreation() public {
        // Given: 배치 생성용 URI 배열
        string[] memory uris = new string[](3);
        uris[0] = "ipfs://QmBatch1";
        uris[1] = "ipfs://QmBatch2";
        uris[2] = "ipfs://QmBatch3";
        
        // When: 배치 생성
        vm.prank(creator1);
        uint256[] memory tokenIds = posts.createPostsBatch(uris);
        
        // Then: 모든 토큰이 생성되었는지 확인
        assertEq(tokenIds.length, 3, "Should create 3 tokens");
        
        for (uint256 i = 0; i < tokenIds.length; i++) {
            (address creator, address owner_, string memory uri, uint256 price, bool isActive,,) = 
                posts.getPostInfo(tokenIds[i]);
            assertEq(creator, creator1, "Creator should be creator1");
            assertEq(owner_, creator1, "Owner should be creator1");
            assertEq(uri, uris[i], "URI should match");
            assertEq(isActive, true, "Post should be active");
        }
    }
}

// ============ Mock USDC 컨트랙트 ============

contract MockUSDC {
    string public name = "Mock USDC";
    string public symbol = "MUSDC";
    uint8 public decimals = 6;
    uint256 public totalSupply;
    
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;
    
    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed owner, address indexed spender, uint256 value);
    
    function mint(address to, uint256 amount) external {
        totalSupply += amount;
        balanceOf[to] += amount;
        emit Transfer(address(0), to, amount);
    }
    
    function transfer(address to, uint256 amount) external returns (bool) {
        require(balanceOf[msg.sender] >= amount, "Insufficient balance");
        balanceOf[msg.sender] -= amount;
        balanceOf[to] += amount;
        emit Transfer(msg.sender, to, amount);
        return true;
    }
    
    function transferFrom(address from, address to, uint256 amount) external returns (bool) {
        require(balanceOf[from] >= amount, "Insufficient balance");
        require(allowance[from][msg.sender] >= amount, "Insufficient allowance");
        
        balanceOf[from] -= amount;
        balanceOf[to] += amount;
        allowance[from][msg.sender] -= amount;
        
        emit Transfer(from, to, amount);
        return true;
    }
    
    function approve(address spender, uint256 amount) external returns (bool) {
        allowance[msg.sender][spender] = amount;
        emit Approval(msg.sender, spender, amount);
        return true;
    }
}
