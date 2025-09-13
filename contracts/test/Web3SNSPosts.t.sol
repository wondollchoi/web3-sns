
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Test} from "forge-std/Test.sol";
import {Web3SNSPosts} from "../src/Web3SNSPosts.sol";
import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";

// 테스트용 Mock USDC 토큰
contract MockUSDC is ERC20 {
    constructor() ERC20("Mock USDC", "USDC") {
        _mint(msg.sender, 1000000 * 10**6); // 100만 USDC 발행
    }
    
    function decimals() public pure override returns (uint8) {
        return 6; // USDC는 6 decimals
    }
    
    function mint(address to, uint256 amount) public {
        _mint(to, amount);
    }
}

contract Web3SNSPostsTest is Test {
    Web3SNSPosts postsContract;
    MockUSDC usdc;
    
    address owner = address(0x1);
    address creator = address(0x2);
    address buyer1 = address(0x3);
    address buyer2 = address(0x4);
    
    uint256 constant INITIAL_PRICE = 10 * 10**6; // 10 USDC

    function setUp() public {
        // Mock USDC 배포
        usdc = new MockUSDC();
        
        // Web3SNSPosts 컨트랙트 배포
        postsContract = new Web3SNSPosts(address(usdc));
        
        // 각 사용자에게 USDC 지급
        usdc.mint(creator, 1000 * 10**6);  // 1000 USDC
        usdc.mint(buyer1, 1000 * 10**6);   // 1000 USDC
        usdc.mint(buyer2, 1000 * 10**6);   // 1000 USDC
        
        // 각 사용자가 컨트랙트에 USDC 승인
        vm.prank(creator);
        usdc.approve(address(postsContract), type(uint256).max);
        
        vm.prank(buyer1);
        usdc.approve(address(postsContract), type(uint256).max);
        
        vm.prank(buyer2);
        usdc.approve(address(postsContract), type(uint256).max);
    }

    function testCreatePost() public {
        vm.prank(creator);
        uint256 tokenId = postsContract.createPost("ipfs://test-metadata-uri");
        
        assertEq(tokenId, 1);
        assertEq(postsContract.ownerOf(tokenId), creator);
        
        (address postCreator, string memory contentURI, uint256 currentPrice, bool isActive,) = 
            postsContract.getPostInfo(tokenId);
            
        assertEq(postCreator, creator);
        assertEq(contentURI, "ipfs://test-metadata-uri");
        assertEq(currentPrice, INITIAL_PRICE);
        assertTrue(isActive);
    }
    
    function testBuyFromCreator() public {
        // 1. 창작자가 게시물 생성
        vm.prank(creator);
        uint256 tokenId = postsContract.createPost("ipfs://test-metadata-uri");
        
        // 2. buyer1이 창작자로부터 구매
        uint256 creatorBalanceBefore = usdc.balanceOf(creator);
        uint256 protocolRevenueBefore = postsContract.protocolRevenue();
        
        vm.prank(buyer1);
        postsContract.buyFromCreator(tokenId);
        
        // 3. 소유권 이전 확인
        assertEq(postsContract.ownerOf(tokenId), buyer1);
        
        // 4. 수익 분배 확인
        uint256 expectedCreatorRevenue = (INITIAL_PRICE * 9000) / 10000; // 90%
        uint256 expectedProtocolRevenue = INITIAL_PRICE - expectedCreatorRevenue; // 10%
        
        assertEq(usdc.balanceOf(creator), creatorBalanceBefore + expectedCreatorRevenue);
        assertEq(postsContract.protocolRevenue(), protocolRevenueBefore + expectedProtocolRevenue);
    }
    
    function testBuyFromMarket() public {
        // 1. 게시물 생성 및 1차 구매
        vm.prank(creator);
        uint256 tokenId = postsContract.createPost("ipfs://test-metadata-uri");
        
        vm.prank(buyer1);
        postsContract.buyFromCreator(tokenId);
        
        // 2. 2차 시장에서 구매
        uint256 marketPrice = postsContract.getCurrentPrice(tokenId);
        uint256 creatorBalanceBefore = usdc.balanceOf(creator);
        uint256 seller1BalanceBefore = usdc.balanceOf(buyer1);
        uint256 protocolRevenueBefore = postsContract.protocolRevenue();
        
        vm.prank(buyer2);
        postsContract.buyFromMarket(tokenId);
        
        // 3. 소유권 이전 확인
        assertEq(postsContract.ownerOf(tokenId), buyer2);
        
        // 4. 수익 분배 확인 (창작자 5% + 네트워크 5% + 판매자 90%)
        uint256 expectedRoyalty = (marketPrice * 500) / 10000;      // 5%
        uint256 expectedNetworkFee = (marketPrice * 500) / 10000;   // 5%
        uint256 expectedSellerRevenue = marketPrice - expectedRoyalty - expectedNetworkFee; // 90%
        
        assertEq(usdc.balanceOf(creator), creatorBalanceBefore + expectedRoyalty);
        assertEq(usdc.balanceOf(buyer1), seller1BalanceBefore + expectedSellerRevenue);
        assertEq(postsContract.protocolRevenue(), protocolRevenueBefore + expectedNetworkFee);
    }
    
    function testAMMPricing() public {
        // 1. 게시물 생성 및 1차 구매
        vm.prank(creator);
        uint256 tokenId = postsContract.createPost("ipfs://test-metadata-uri");
        
        vm.prank(buyer1);
        postsContract.buyFromCreator(tokenId);
        
        // 2. 초기 가격 확인
        uint256 price1 = postsContract.getCurrentPrice(tokenId);
        assertEq(price1, INITIAL_PRICE);
        
        // 3. 2차 거래 후 가격 상승 확인
        vm.prank(buyer2);
        postsContract.buyFromMarket(tokenId);
        
        uint256 price2 = postsContract.getCurrentPrice(tokenId);
        assertGt(price2, price1); // 가격이 상승했는지 확인
    }
    
    function testCannotBuyFromSelf() public {
        vm.prank(creator);
        uint256 tokenId = postsContract.createPost("ipfs://test-metadata-uri");
        
        vm.prank(buyer1);
        postsContract.buyFromCreator(tokenId);
        
        // 자신으로부터는 구매할 수 없음
        vm.expectRevert("Cannot buy from yourself");
        vm.prank(buyer1);
        postsContract.buyFromMarket(tokenId);
    }
    
    function testWithdrawProtocolRevenue() public {
        // 1. 거래 발생시켜서 프로토콜 수익 축적
        vm.prank(creator);
        uint256 tokenId = postsContract.createPost("ipfs://test-metadata-uri");
        
        vm.prank(buyer1);
        postsContract.buyFromCreator(tokenId);
        
        // 2. owner가 프로토콜 수익 인출
        uint256 ownerBalanceBefore = usdc.balanceOf(owner);
        uint256 protocolRevenue = postsContract.protocolRevenue();
        
        vm.prank(owner);
        postsContract.withdrawProtocolRevenue();
        
        assertEq(usdc.balanceOf(owner), ownerBalanceBefore + protocolRevenue);
        assertEq(postsContract.protocolRevenue(), 0);
    }
}
