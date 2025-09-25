"use client";

/**
 * 🌐 Web3 Provider 설정
 * 
 * 왜 이 파일이 필요한가?
 * 1. React 앱 전체에서 블록체인 연결 상태를 공유
 * 2. 지갑 연결, 트랜잭션 처리, 컨트랙트 호출의 기반
 * 3. ConnectKit으로 아름다운 지갑 연결 UI 제공
 * 4. React Query로 비동기 상태 관리
 * 
 * 구성 요소:
 * - WagmiProvider: 블록체인 연결 관리
 * - QueryClientProvider: 캐싱 및 데이터 동기화
 * - ConnectKitProvider: 지갑 연결 UI/UX
 */

import { WagmiProvider, createConfig, http } from "wagmi";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ConnectKitProvider, getDefaultConfig } from "connectkit";
import { CHAIN } from "@/lib/chains";
import { useEffect, useState } from "react";

/**
 * 🔧 Wagmi 설정
 * 
 * getDefaultConfig의 역할:
 * - 지갑 연결 설정 (메타마스크, 월렛커넥트 등)
 * - 네트워크 설정
 * - RPC 연결 설정
 */
const config = createConfig(
  getDefaultConfig({
    // 앱 정보
    appName: "Web3 SNS",
    appDescription: "NFT 기반 소셜 미디어 플랫폼",
    appUrl: "https://web3sns.com", // 실제 배포 후 변경
    appIcon: "https://web3sns.com/favicon.ico", // 실제 아이콘 경로

    // 블록체인 네트워크 설정
    chains: [CHAIN],
    transports: {
      [CHAIN.id]: http(process.env.NEXT_PUBLIC_RPC_URL || "https://ethereum-sepolia-rpc.publicnode.com") // 설정된 RPC URL 사용
    },

    // 월렛커넥트 설정 (데모용 안정화된 ID)
    walletConnectProjectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || "2f5a2df9-3a5f-4b2e-9c7b-1a2b3c4d5e6f",
    
    // SSR 호환성 설정
    ssr: true
  })
);

/**
 * ⚡ React Query 설정
 * 
 * 왜 필요한가?
 * - 블록체인 데이터 캐싱 (잔고, NFT 정보 등)
 * - 자동 재시도 및 백그라운드 업데이트
 * - 사용자 경험 향상 (로딩 상태 관리)
 */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30 * 1000, // 30초간 캐시 유지
      gcTime: 5 * 60 * 1000, // 5분 후 가비지 컬렉션
      retry: 3, // 실패 시 3번 재시도
      refetchOnWindowFocus: false // 창 포커스 시 자동 새로고침 비활성화
    }
  }
});

/**
 * 🎯 메인 Provider 컴포넌트
 * 
 * 사용법:
 * app/layout.tsx에서 전체 앱을 <Providers>로 감싸기
 */
// 🔧 ConnectKit만 조건부 렌더링하는 컴포넌트
function ConditionalConnectKit({ children }: { children: React.ReactNode }) {
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  if (!hasMounted) {
    return <>{children}</>; // SSR 중에는 ConnectKit 없이 children만
  }

  return (
    <ConnectKitProvider
      options={{
        hideNoWalletCTA: true,
        hideRecentBadge: true,
        walletConnectCTA: "link",
        // SSR 오류 방지를 위한 추가 설정
        initialChainId: 11155111, // Sepolia
        enforceSupportedChains: false,
      }}
    >
      {children}
    </ConnectKitProvider>
  );
}

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <ConditionalConnectKit>
          {children}
        </ConditionalConnectKit>
      </QueryClientProvider>
    </WagmiProvider>
  );
}

/**
 * 🔍 동작 원리:
 * 
 * 1. WagmiProvider가 블록체인 연결 관리
 * 2. QueryClientProvider가 데이터 캐싱/동기화
 * 3. ConnectKitProvider가 지갑 연결 UI 제공
 * 4. 하위 컴포넌트들이 useAccount, useBalance 등 훅 사용 가능
 * 
 * 예시:
 * const { address, isConnected } = useAccount();
 * const { data: balance } = useBalance({ address });
 */
