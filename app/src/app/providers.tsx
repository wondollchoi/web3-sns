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

import { WagmiProvider } from "wagmi";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { ConnectKitProvider } from "connectkit";
import { createWagmiConfig } from "@/lib/wagmi"; // 중앙화된 wagmi 설정 사용
import { useEffect, useState } from "react";
import type { Config } from "wagmi";
import { ToastProvider } from "@/components/ui/toast";

// 브라우저 환경에서만 실행
if (typeof window !== 'undefined') {
  // Coinbase Wallet 텔레메트리 비활성화
  (window as any).coinbaseWalletExtension = {
    ...((window as any).coinbaseWalletExtension || {}),
    isCoinbaseWallet: false,
  };

  // 개발 환경에서 console.error 필터링
  if (process.env.NODE_ENV === 'development') {
    const originalError = console.error;
    console.error = (...args: any[]) => {
      if (
        args[0]?.includes?.('telemetry') ||
        args[0]?.includes?.('initCCA') ||
        args[0]?.includes?.('Cross-Origin-Opener-Policy')
      ) {
        return;
      }
      originalError.apply(console, args);
    };
  }
}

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
  const [hasMounted, setHasMounted] = useState(false);
  const [wagmiConfig, setWagmiConfig] = useState<Config | null>(null);

  useEffect(() => {
    // 브라우저에서만 wagmi config 생성 (한 번만)
    if (!wagmiConfig) {
      setWagmiConfig(createWagmiConfig());
    }
    setHasMounted(true);
  }, []); // 빈 의존성 배열로 한 번만 실행

  // SSR 중이거나 config가 아직 없으면 null 반환 (렌더링 안 함)
  if (!hasMounted || !wagmiConfig) {
    return null;
  }

  return (
    <WagmiProvider config={wagmiConfig}>
      <QueryClientProvider client={queryClient}>
        <ConditionalConnectKit>
          <ToastProvider />
          {children}
          <ReactQueryDevtools initialIsOpen={false} />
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
