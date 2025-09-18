// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Script, console} from "forge-std/Script.sol";
import {Web3SNSPostsERC1155} from "../src/Web3SNSPostsERC1155.sol";
import {PostShareToken} from "../src/PostShareToken.sol";
import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";

// Mock USDC for Sepolia deployment
contract MockUSDC is ERC20 {
    constructor() ERC20("Mock USDC", "USDC") {
        _mint(msg.sender, 1000000000 * 10**6); // 10억 USDC 발행
    }
    
    function decimals() public pure override returns (uint8) {
        return 6; // USDC는 6 decimals
    }
    
    function mint(address to, uint256 amount) public {
        _mint(to, amount);
    }
}

contract DeployScript is Script {
    function run() public returns (
        address mockUsdcAddress, 
        address pstTokenAddress, 
        address web3SnsPostsAddress
    ) {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        address deployer = vm.addr(deployerPrivateKey);

        console.log("Deployer address:", deployer);
        console.log("Deployer balance:", deployer.balance);

        vm.startBroadcast(deployerPrivateKey);

        // 1. Mock USDC 배포
        MockUSDC mockUSDC = new MockUSDC();
        mockUsdcAddress = address(mockUSDC);
        console.log("Mock USDC deployed at:", mockUsdcAddress);

        // 2. PST 토큰 배포
        PostShareToken pstToken = new PostShareToken();
        pstTokenAddress = address(pstToken);
        console.log("PST Token deployed at:", pstTokenAddress);

        // 3. Web3SNSPostsERC1155 배포 (USDC + PST 연동)
        string memory baseURI = "https://api.web3sns.com/metadata/"; 
        Web3SNSPostsERC1155 web3SNSPosts = new Web3SNSPostsERC1155(
            mockUsdcAddress, 
            pstTokenAddress, 
            baseURI
        );
        web3SnsPostsAddress = address(web3SNSPosts);
        console.log("Web3SNS Posts ERC1155 deployed at:", web3SnsPostsAddress);

        // 4. PST 토큰에 보상 분배 권한 부여
        pstToken.addRewardDistributor(web3SnsPostsAddress);
        console.log("Reward distributor permission granted to Web3SNSPosts contract");

        vm.stopBroadcast();

        console.log("=== Deployment Summary ===");
        console.log("MockUSDC:", mockUsdcAddress);
        console.log("PST Token:", pstTokenAddress);
        console.log("Web3SNSPosts:", web3SnsPostsAddress);
        console.log("PST Initial Rate: 1 USDC = 100 PST");
    }
}
