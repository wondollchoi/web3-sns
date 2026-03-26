/**
 * React Query Provider
 *
 * 데이터 캐싱 및 서버 상태 관리
 */

import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// QueryClient 설정
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2, // 실패 시 2번 재시도
      staleTime: 1000 * 60 * 5, // 5분간 데이터를 fresh로 간주
      gcTime: 1000 * 60 * 30, // 30분간 캐시 유지 (구 cacheTime)
      refetchOnWindowFocus: false, // 앱 포커스 시 자동 refetch 비활성화
    },
    mutations: {
      retry: 1, // 뮤테이션은 1번만 재시도
    },
  },
});

interface QueryProviderProps {
  children: React.ReactNode;
}

export const QueryProvider: React.FC<QueryProviderProps> = ({ children }) => {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
};

export default QueryProvider;
