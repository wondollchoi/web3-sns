// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Script, console} from "forge-std/Script.sol";
import {Web3SNSPostsERC1155} from "../src/Web3SNSPostsERC1155.sol";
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
    function run() public returns (address mockUsdcAddress, address web3SnsPostsAddress) {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        address deployer = vm.addr(deployerPrivateKey);

        console.log("Deployer address:", deployer);
        console.log("Deployer balance:", deployer.balance);

        vm.startBroadcast(deployerPrivateKey);

        // 1. Mock USDC 배포
        MockUSDC mockUSDC = new MockUSDC();
        mockUsdcAddress = address(mockUSDC);
        console.log("Mock USDC deployed at:", mockUsdcAddress);

        // 2. Web3SNSPostsERC1155 배포
        // baseURI는 IPFS 게이트웨이 주소 등을 사용
        string memory baseURI = "https://api.web3sns.com/metadata/"; 
        Web3SNSPostsERC1155 web3SNSPosts = new Web3SNSPostsERC1155(mockUsdcAddress, baseURI);
        web3SnsPostsAddress = address(web3SNSPosts);
        console.log("Web3SNS Posts ERC1155 deployed at:", web3SnsPostsAddress);

        vm.stopBroadcast();

        console.log("=== Deployment Summary ===");
        console.log("MockUSDC:", mockUsdcAddress);
        console.log("Web3SNSPosts:", web3SnsPostsAddress);
    }
}
