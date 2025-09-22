import { sepolia, baseSepolia, polygonAmoy } from "wagmi/chains";

/**
 * 🌐 블록체인 네트워크 설정
 * 
 * 왜 이 파일이 필요한가?
 * 1. 환경별로 다른 네트워크 사용 (개발/테스트/프로덕션)
 * 2. 체인 ID, RPC URL, Explorer 등 설정 중앙화
 * 3. 향후 멀티체인 지원 시 확장 가능
 */

// 환경변수로 체인 선택
export const CHAIN = (() => {
  const chainName = process.env.NEXT_PUBLIC_CHAIN;
  
  switch (chainName) {
    case "polygon-amoy":
      return polygonAmoy;
    case "base-sepolia":
      return baseSepolia;
    case "sepolia":
    default:
      return sepolia;
  }
})();

/**
 * 🔗 체인별 특성
 * 
 * Sepolia: 이더리움 테스트넷, 가장 안정적
 * Base Sepolia: Base L2 테스트넷, 저렴한 가스비
 * Polygon Amoy: Polygon 테스트넷, 빠른 트랜잭션
 */

export const CHAIN_CONFIG = {
  name: CHAIN.name,
  id: CHAIN.id,
  blockExplorer: CHAIN.blockExplorers?.default?.url,
  nativeCurrency: CHAIN.nativeCurrency,
  testnet: CHAIN.testnet
};

// RPC URL (환경변수에서 가져오거나 기본값 사용)
export const RPC_URL = process.env.NEXT_PUBLIC_RPC_URL || "https://ethereum-sepolia-rpc.publicnode.com";

console.log(`🌐 선택된 체인: ${CHAIN_CONFIG.name} (ID: ${CHAIN_CONFIG.id})`);
