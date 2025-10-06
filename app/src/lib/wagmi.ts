import { http, createConfig } from 'wagmi';
import { sepolia } from 'wagmi/chains';
import { getDefaultConfig } from 'connectkit';

// SSR-safe config 생성 함수
export function createWagmiConfig() {
  // 브라우저 환경에서 동적 URL 감지
  const appUrl = typeof window !== 'undefined'
    ? window.location.origin
    : process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3002';

  return createConfig(
    getDefaultConfig({
      // Required
      appName: 'Web3 SNS',
      appDescription: 'Decentralized Social Network',
      appUrl,
      appIcon: `${appUrl}/favicon.ico`,

      chains: [sepolia],
      transports: {
        [sepolia.id]: http(process.env.NEXT_PUBLIC_RPC_URL),
      },

      // Optional - WalletConnect Project ID (필수는 아니지만 권장)
      walletConnectProjectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || '',

      // SSR 설정
      ssr: true,
    })
  );
}

// 브라우저에서만 config 초기화
export const config = typeof window !== 'undefined' ? createWagmiConfig() : ({} as any);
