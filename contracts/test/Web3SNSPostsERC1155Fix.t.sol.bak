// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Test} from "forge-std/Test.sol";
import {Web3SNSPostsERC1155} from "../src/Web3SNSPostsERC1155.sol";
import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";

// Mock USDC for testing
contract MockUSDC is ERC20 {
    constructor() ERC20("Mock USDC", "USDC") {}
    
    function decimals() public pure override returns (uint8) {
        return 6;
    }
    
    function mint(address to, uint256 amount) public {
        _mint(to, amount);
    }
}

contract Web3SNSPostsERC1155FixTest is Test {
    Web3SNSPostsERC1155 public postsContract;
    MockUSDC public usdc;
    
    // Test accounts
    address contractOwner = address(0x1);
    address creator = address(0x2);
    address buyer1 = address(0x3);
    address buyer2 = address(0x4);
    
    uint256 constant INITIAL_PRICE = 10_000_000; // 10 USDC (6 decimals)
    
    function setUp() public {
        // Deploy contracts
        usdc = new MockUSDC();
        
        vm.prank(contractOwner);
        postsContract = new Web3SNSPostsERC1155(address(usdc), "https://api.web3sns.com/metadata/");
        
        // Mint USDC for testing
        usdc.mint(creator, 1000 * 10**6);   // 1000 USDC
        usdc.mint(buyer1, 1000 * 10**6);    // 1000 USDC  
        usdc.mint(buyer2, 1000 * 10**6);    // 1000 USDC
        
        // Approve contract to spend USDC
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
        // 🏦 에스크로: NFT는 컨트랙트가 보관
        assertEq(postsContract.balanceOf(address(postsContract), tokenId), 1);
        assertEq(postsContract.balanceOf(creator, tokenId), 0);
        
        (address postCreator, address postOwner, string memory contentURI, uint256 currentPrice, bool isActive, uint256 volume, uint256 totalSupply) = 
            postsContract.getPostInfo(tokenId);
            
        assertEq(postCreator, creator);
        assertEq(postOwner, creator); // 논리적 소유자는 창작자  
        assertEq(contentURI, "ipfs://test-metadata-uri");
        assertEq(currentPrice, INITIAL_PRICE);
        assertTrue(isActive);
        assertEq(totalSupply, 1); // Non-Fungible (supply=1)
        assertEq(volume, 0); // 아직 거래 없음
    }
    
    function testAdRevenueSystem() public {
        // 1. 게시물 생성
        vm.prank(creator);
        uint256 tokenId = postsContract.createPost("ipfs://test-metadata-uri");
        
        // 2. 광고 수익 추가 (컨트랙트 오너만 가능)
        vm.prank(contractOwner);
        postsContract.addAdRevenue(tokenId, 5 * 10**6, 1000); // 5 USDC, 1000 views
        
        // 3. 수익 정보 확인
        (uint256 totalAdRevenue, uint256 pendingRevenue, uint256 dailyViews, uint256 totalViewCount, uint256 weeklyViewCount) = 
            postsContract.getPostRevenueInfo(tokenId);
            
        assertEq(totalAdRevenue, 5 * 10**6);
        assertEq(pendingRevenue, 5 * 10**6);
        assertEq(dailyViews, 1000);
        assertEq(totalViewCount, 1000);
        assertEq(weeklyViewCount, 1000);
        
        // 4. 창작자가 수익 출금
        uint256 creatorBalanceBefore = usdc.balanceOf(creator);
        
        // USDC를 컨트랙트에 먼저 전송 (광고 수익 시뮬레이션)
        usdc.mint(address(postsContract), 5 * 10**6);
        
        vm.prank(creator);
        postsContract.claimAdRevenue(tokenId);
        
        assertEq(usdc.balanceOf(creator), creatorBalanceBefore + 5 * 10**6);
    }
    
    function testInvestmentInfo() public {
        // 1. 게시물 생성
        vm.prank(creator);
        uint256 tokenId = postsContract.createPost("ipfs://test-metadata-uri");
        
        // 2. 광고 수익 추가
        vm.prank(contractOwner);
        postsContract.addAdRevenue(tokenId, 10 * 10**6, 5000); // 10 USDC, 5000 views
        
        // 3. 투자 정보 조회
        (uint256 currentPrice, uint256 totalRevenue, uint256 pendingRevenue, uint256 dailyViews, uint256 totalViewCount, uint256 weeklyViewCount, address tokenOwner, uint256 roi) = 
            postsContract.getInvestmentInfo(tokenId);
            
        assertEq(totalRevenue, 10 * 10**6);
        assertEq(pendingRevenue, 10 * 10**6);
        assertEq(dailyViews, 5000);
        assertEq(totalViewCount, 5000);
        assertEq(tokenOwner, creator);
        
        // 가격이 수익으로 인해 상승했는지 확인
        assertGe(currentPrice, INITIAL_PRICE);
    }
    
    function testExpectedROI() public {
        // 1. 게시물 생성
        vm.prank(creator);
        uint256 tokenId = postsContract.createPost("ipfs://test-metadata-uri");
        
        // 2. 광고 수익 추가 (주간 데이터 시뮬레이션)
        vm.prank(contractOwner);
        postsContract.addAdRevenue(tokenId, 7 * 10**6, 1000); // 7 USDC, 1000 daily views
        
        // 3. 예상 ROI 계산
        (uint256 dailyROI, uint256 weeklyROI, uint256 monthlyROI) = 
            postsContract.calculateExpectedROI(tokenId);
            
        // ROI가 계산되었는지 확인 (정확한 값보다는 0이 아닌지 확인)
        assertGt(dailyROI, 0);
        assertGt(weeklyROI, dailyROI);
        assertGt(monthlyROI, weeklyROI);
    }
}
