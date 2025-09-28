"use client";

/**
 * 🔗 지갑 연결 버튼 컴포넌트 (로그인 시스템 연동)
 * 
 * 기능:
 * - 지갑 연결 시 자동 로그인
 * - 로그인 상태에 따른 UI 변경
 * - 로그아웃 기능
 * - 사용자 프로필 표시
 */

import dynamic from "next/dynamic";
import { useAuth } from "../hooks/useAuth";
import { useAccount, useDisconnect } from "wagmi";
import { useEffect } from "react";

// ConnectKit 동적 로드 (클라이언트 전용)
const ConnectKitButton = dynamic(
  () => import("connectkit").then((mod) => mod.ConnectKitButton),
  { 
    ssr: false,
    loading: () => (
      <div className="bg-neutral-200 text-neutral-600 px-4 py-2 rounded-lg">
        지갑 연결 중...
      </div>
    )
  }
);

export default function WalletButton() {
  const { address, isConnected } = useAccount();
  const { disconnect } = useDisconnect();
  const { 
    isLoggedIn, 
    user, 
    login, 
    logout, 
    isLoading, 
    error 
  } = useAuth();

  // 자동 로그인 제거 - 사용자가 명시적으로 로그인/회원가입 페이지에서 처리
  // useEffect(() => {
  //   if (isConnected && address && !isLoggedIn && !isLoading) {
  //     console.log('🔗 Wallet connected, attempting login:', address);
  //     login(address);
  //   }
  // }, [isConnected, address]);

  // 지갑 연결 해제 시 로그아웃
  useEffect(() => {
    if (!isConnected && isLoggedIn) {
      console.log('🔌 Wallet disconnected, logging out');
      logout();
    }
  }, [isConnected, isLoggedIn, logout]);

  // 디버깅용 로그
  console.log('🔍 WalletButton state:', {
    isConnected,
    address,
    isLoggedIn,
    isLoading,
    error,
    user: user ? { nickname: user.nickname, isAdmin: user.isAdmin } : null
  });

  // 로그인 상태에 따른 UI 렌더링
  if (isLoading) {
    return (
      <div className="bg-blue-100 text-blue-600 px-4 py-2 rounded-lg">
        로그인 중...
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-100 text-red-600 px-4 py-2 rounded-lg">
        오류: {error}
      </div>
    );
  }

  if (isLoggedIn && user) {
    return (
      <div className="flex items-center gap-3">
        {/* 사용자 프로필 정보 */}
        <div className="flex items-center gap-2">
          {user.profileImage ? (
            <img 
              src={user.profileImage} 
              alt={user.nickname}
              className="w-8 h-8 rounded-full"
            />
          ) : (
            <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
              <span className="text-sm font-medium">
                {user.nickname.charAt(0).toUpperCase()}
              </span>
            </div>
          )}
          
          <div className="text-sm">
            <div className="font-medium">{user.nickname}</div>
            {user.isAdmin && (
              <div className="text-xs text-blue-600">👑 관리자</div>
            )}
          </div>
        </div>

        {/* 로그아웃 버튼 */}
        <button
          onClick={() => {
            logout();
            disconnect();
          }}
          className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-sm"
        >
          로그아웃
        </button>
      </div>
    );
  }

  // 지갑 연결 버튼
  return <ConnectKitButton />;
}
