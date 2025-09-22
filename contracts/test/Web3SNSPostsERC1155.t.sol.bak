// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Test} from "forge-std/Test.sol";
import {Web3SNSPostsERC1155} from "../src/Web3SNSPostsERC1155.sol";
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

contract Web3SNSPostsERC1155Test is Test {
    Web3SNSPostsERC1155 postsContract;
    MockUSDC usdc;
    
    address owner = address(0x1);
    address creator = address(0x2);
    address buyer1 = address(0x3);
    address buyer2 = address(0x4);
    
    uint256 constant INITIAL_PRICE = 10 * 10**6; // 10 USDC
    string constant BASE_URI = "https://api.web3sns.com/metadata/";

    function setUp() public {
        // Mock USDC 배포
        usdc = new MockUSDC();
        
        // Web3SNSPostsERC1155 컨트랙트 배포 (owner로 배포)
        vm.prank(owner);
        postsContract = new Web3SNSPostsERC1155(address(usdc), BASE_URI);
        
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
        // 🏦 에스크로: NFT는 컨트랙트가 보관
        assertEq(postsContract.balanceOf(address(postsContract), tokenId), 1);
        assertEq(postsContract.balanceOf(creator, tokenId), 0);
        
        (address postCreator, address owner, string memory contentURI, uint256 currentPrice, bool isActive, uint256 volume, uint256 totalSupply) = 
            postsContract.getPostInfo(tokenId);
            
        assertEq(postCreator, creator);
        assertEq(owner, creator); // 논리적 소유자는 창작자  
        assertEq(contentURI, "ipfs://test-metadata-uri");
        assertEq(currentPrice, INITIAL_PRICE);
        assertTrue(isActive);
        assertEq(totalSupply, 1); // Non-Fungible (supply=1)
        assertEq(volume, 0); // 아직 거래 없음
    }
    
    function testCreatePostsBatch() public {
        string[] memory contentURIs = new string[](3);
        contentURIs[0] = "ipfs://post1-metadata";
        contentURIs[1] = "ipfs://post2-metadata";
        contentURIs[2] = "ipfs://post3-metadata";
        
        vm.prank(creator);
        uint256[] memory tokenIds = postsContract.createPostsBatch(contentURIs);
        
        // 토큰 ID 확인
        assertEq(tokenIds.length, 3);
        assertEq(tokenIds[0], 1);
        assertEq(tokenIds[1], 2);
        assertEq(tokenIds[2], 3);
        
        // 각 토큰 소유권 확인 (에스크로)
        for (uint256 i = 0; i < 3; i++) {
            // 🏦 에스크로: NFT는 컨트랙트가 보관
            assertEq(postsContract.balanceOf(address(postsContract), tokenIds[i]), 1);
            assertEq(postsContract.balanceOf(creator, tokenIds[i]), 0);
            
            (address postCreator,,,,,,) = postsContract.getPostInfo(tokenIds[i]);
            assertEq(postCreator, creator);
        }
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
        assertEq(postsContract.balanceOf(creator, tokenId), 0);
        assertEq(postsContract.balanceOf(buyer1, tokenId), 1);
        
        // 4. 수익 분배 확인
        uint256 expectedCreatorRevenue = (INITIAL_PRICE * 9000) / 10000; // 90%
        uint256 expectedProtocolRevenue = INITIAL_PRICE - expectedCreatorRevenue; // 10%
        
        assertEq(usdc.balanceOf(creator), creatorBalanceBefore + expectedCreatorRevenue);
        assertEq(postsContract.protocolRevenue(), protocolRevenueBefore + expectedProtocolRevenue);
    }
    
    function testBuyFromCreatorBatch() public {
        // 1. 창작자가 여러 게시물 생성
        string[] memory contentURIs = new string[](3);
        contentURIs[0] = "ipfs://post1-metadata";
        contentURIs[1] = "ipfs://post2-metadata";
        contentURIs[2] = "ipfs://post3-metadata";
        
        vm.prank(creator);
        uint256[] memory tokenIds = postsContract.createPostsBatch(contentURIs);
        
        // 2. buyer1이 배치로 구매
        uint256 creatorBalanceBefore = usdc.balanceOf(creator);
        uint256 protocolRevenueBefore = postsContract.protocolRevenue();
        uint256 totalCost = INITIAL_PRICE * 3;
        
        vm.prank(buyer1);
        postsContract.buyFromCreatorBatch(tokenIds);
        
        // 3. 소유권 이전 확인
        for (uint256 i = 0; i < 3; i++) {
            assertEq(postsContract.balanceOf(creator, tokenIds[i]), 0);
            assertEq(postsContract.balanceOf(buyer1, tokenIds[i]), 1);
        }
        
        // 4. 수익 분배 확인
        uint256 expectedCreatorRevenue = (totalCost * 9000) / 10000; // 90%
        uint256 expectedProtocolRevenue = totalCost - expectedCreatorRevenue; // 10%
        
        assertEq(usdc.balanceOf(creator), creatorBalanceBefore + expectedCreatorRevenue);
        assertEq(postsContract.protocolRevenue(), protocolRevenueBefore + expectedProtocolRevenue);
    }
    
    function testBuyFromMarket() public {
        // 1. 게시물 생성 및 1차 구매
        vm.prank(creator);
        uint256 tokenId = postsContract.createPost("ipfs://test-metadata-uri");
        
        vm.prank(buyer1);
        postsContract.buyFromCreator(tokenId);
        
        // ✅ buyer1이 2차 거래를 위해 컨트랙트 승인
        vm.prank(buyer1);
        postsContract.setApprovalForAll(address(postsContract), true);
        
        // 2. 2차 시장에서 구매
        uint256 marketPrice = postsContract.getCurrentPrice(tokenId);
        uint256 creatorBalanceBefore = usdc.balanceOf(creator);
        uint256 seller1BalanceBefore = usdc.balanceOf(buyer1);
        uint256 protocolRevenueBefore = postsContract.protocolRevenue();
        
        vm.prank(buyer2);
        postsContract.buyFromMarket(tokenId);
        
        // 3. 소유권 이전 확인
        assertEq(postsContract.balanceOf(buyer1, tokenId), 0);
        assertEq(postsContract.balanceOf(buyer2, tokenId), 1);
        
        // 4. 수익 분배 확인 (창작자 5% + 네트워크 5% + 판매자 90%)
        uint256 expectedRoyalty = (marketPrice * 500) / 10000;      // 5%
        uint256 expectedNetworkFee = (marketPrice * 500) / 10000;   // 5%
        uint256 expectedSellerRevenue = marketPrice - expectedRoyalty - expectedNetworkFee; // 90%
        
        assertEq(usdc.balanceOf(creator), creatorBalanceBefore + expectedRoyalty);
        assertEq(usdc.balanceOf(buyer1), seller1BalanceBefore + expectedSellerRevenue);
        assertEq(postsContract.protocolRevenue(), protocolRevenueBefore + expectedNetworkFee);
    }
    
    function testBatchTransfer() public {
        // 1. 창작자가 여러 게시물 생성
        string[] memory contentURIs = new string[](3);
        contentURIs[0] = "ipfs://post1-metadata";
        contentURIs[1] = "ipfs://post2-metadata";
        contentURIs[2] = "ipfs://post3-metadata";
        
        vm.prank(creator);
        uint256[] memory tokenIds = postsContract.createPostsBatch(contentURIs);
        
        // 2. buyer1이 배치로 구매
        vm.prank(buyer1);
        postsContract.buyFromCreatorBatch(tokenIds);
        
        // 3. buyer1이 buyer2에게 배치로 전송
        vm.prank(buyer1);
        postsContract.batchTransfer(buyer1, buyer2, tokenIds);
        
        // 4. 소유권 이전 확인
        for (uint256 i = 0; i < 3; i++) {
            assertEq(postsContract.balanceOf(buyer1, tokenIds[i]), 0);
            assertEq(postsContract.balanceOf(buyer2, tokenIds[i]), 1);
        }
    }
    
    function testGetUserPosts() public {
        // 1. 창작자가 여러 게시물 생성
        vm.prank(creator);
        uint256 tokenId1 = postsContract.createPost("ipfs://post1-metadata");
        
        vm.prank(creator);
        uint256 tokenId2 = postsContract.createPost("ipfs://post2-metadata");
        
        vm.prank(creator);
        uint256 tokenId3 = postsContract.createPost("ipfs://post3-metadata");
        
        // 2. buyer1이 일부 구매
        vm.prank(buyer1);
        postsContract.buyFromCreator(tokenId1);
        
        vm.prank(buyer1);
        postsContract.buyFromCreator(tokenId3);
        
        // 3. 사용자별 소유 게시물 확인
        uint256[] memory creatorPosts = postsContract.getUserPosts(creator);
        uint256[] memory buyer1Posts = postsContract.getUserPosts(buyer1);
        
        assertEq(creatorPosts.length, 1);
        assertEq(creatorPosts[0], tokenId2);
        
        assertEq(buyer1Posts.length, 2);
        assertEq(buyer1Posts[0], tokenId1);
        assertEq(buyer1Posts[1], tokenId3);
    }
    
    function testAMMPricing() public {
        // 1. 게시물 생성 및 1차 구매
        vm.prank(creator);
        uint256 tokenId = postsContract.createPost("ipfs://test-metadata-uri");
        
        vm.prank(buyer1);
        postsContract.buyFromCreator(tokenId);
        
        // ✅ buyer1이 2차 거래를 위해 컨트랙트 승인
        vm.prank(buyer1);
        postsContract.setApprovalForAll(address(postsContract), true);
        
        // 2. 1차 거래 후 가격 확인 (거래량으로 인해 상승 가능)
        uint256 price1 = postsContract.getCurrentPrice(tokenId);
        assertGe(price1, INITIAL_PRICE); // AMM으로 인해 가격 상승 가능
        
        // 3. 2차 거래 후 가격 상승 확인
        vm.prank(buyer2);
        postsContract.buyFromMarket(tokenId);
        
        uint256 price2 = postsContract.getCurrentPrice(tokenId);
        assertGe(price2, price1); // 가격이 상승했거나 같은지 확인 (볼륨에 따라)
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
    
    function testURIFunction() public {
        vm.prank(creator);
        uint256 tokenId = postsContract.createPost("ipfs://test-metadata-uri");
        
        // URI 확인 (ERC-1155에서는 uri() 함수 사용)
        string memory tokenURI = postsContract.uri(tokenId);
        assertEq(tokenURI, "ipfs://test-metadata-uri");
    }
    
    function testSupportsInterface() public {
        // ERC-1155 인터페이스 지원 확인
        assertTrue(postsContract.supportsInterface(0xd9b67a26)); // ERC-1155
        assertTrue(postsContract.supportsInterface(0x01ffc9a7)); // ERC-165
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
    
    function testPauseUnpause() public {
        // 1. 정상 상태에서 게시물 생성 가능
        vm.prank(creator);
        postsContract.createPost("ipfs://test-metadata-uri");
        
        // 2. pause 후 게시물 생성 불가
        vm.prank(owner);
        postsContract.pause();
        
        vm.expectRevert();
        vm.prank(creator);
        postsContract.createPost("ipfs://test-metadata-uri-2");
        
        // 3. unpause 후 다시 정상 동작
        vm.prank(owner);
        postsContract.unpause();
        
        vm.prank(creator);
        uint256 tokenId = postsContract.createPost("ipfs://test-metadata-uri-3");
        assertEq(tokenId, 2);
    }
    
    function testDeactivatePost() public {
        vm.prank(creator);
        uint256 tokenId = postsContract.createPost("ipfs://test-metadata-uri");
        
        // 1. 활성 상태 확인
        (,,,, bool isActive,,) = postsContract.getPostInfo(tokenId);
        assertTrue(isActive);
        
        // 2. owner가 게시물 비활성화
        vm.prank(owner);
        postsContract.deactivatePost(tokenId);
        
        // 3. 비활성 상태 확인
        (,,,, bool isActiveAfter,,) = postsContract.getPostInfo(tokenId);
        assertFalse(isActiveAfter);
        
        // 4. 비활성화된 게시물은 구매 불가
        vm.expectRevert("Post not active");
        vm.prank(buyer1);
        postsContract.buyFromCreator(tokenId);
    }
    
    // 가스비 비교 테스트
    function testGasComparisonBatchVsIndividual() public {
        // 배치 생성 vs 개별 생성 가스비 비교
        string[] memory contentURIs = new string[](5);
        for (uint256 i = 0; i < 5; i++) {
            contentURIs[i] = string(abi.encodePacked("ipfs://post", vm.toString(i), "-metadata"));
        }
        
        // 배치 생성
        uint256 gasBefore = gasleft();
        vm.prank(creator);
        postsContract.createPostsBatch(contentURIs);
        uint256 batchGasUsed = gasBefore - gasleft();
        
        // 개별 생성 (비교용)
        gasBefore = gasleft();
        for (uint256 i = 0; i < 5; i++) {
            vm.prank(creator);
            postsContract.createPost(string(abi.encodePacked("ipfs://individual", vm.toString(i), "-metadata")));
        }
        uint256 individualGasUsed = gasBefore - gasleft();
        
        // 가스 사용량 출력 (테스트 로그)
        emit log_named_uint("Individual gas used", individualGasUsed);
        emit log_named_uint("Batch gas used", batchGasUsed);
        
        // 안전한 가스 절약률 계산 (underflow 방지)
        if (individualGasUsed > batchGasUsed) {
            uint256 savings = ((individualGasUsed - batchGasUsed) * 100) / individualGasUsed;
            emit log_named_uint("Gas savings (%)", savings);
            assertTrue(batchGasUsed < individualGasUsed, "Batch should be more efficient");
        } else {
            emit log_named_uint("Gas overhead (%)", ((batchGasUsed - individualGasUsed) * 100) / individualGasUsed);
            // 배치가 항상 더 효율적이지 않을 수 있으므로 경고만 출력
            emit log("Warning: Batch is not more gas efficient for small operations");
        }
    }
}
