'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useAccount, useDisconnect } from 'wagmi';
import { useAuth } from '@/hooks/useAuth';

interface WebLayoutProps {
  children: React.ReactNode;
  title?: string;
}

export default function WebLayout({ children, title = "홈" }: WebLayoutProps) {
  const { address, isConnected } = useAccount();
  const { disconnect } = useDisconnect();
  const { user: userProfile, isLoggedIn, logout } = useAuth();
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const moreMenuRef = useRef<HTMLDivElement>(null);

  // 외부 클릭 시 드롭다운 닫기
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (moreMenuRef.current && !moreMenuRef.current.contains(event.target as Node)) {
        setShowMoreMenu(false);
      }
    }

    if (showMoreMenu) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showMoreMenu]);

  return (
    <div className="min-h-screen bg-white">
      {/* 왼쪽 네비게이션 사이드바 */}
      <div className="fixed left-0 top-0 h-full w-64 bg-white border-r border-gray-200 z-40">
        <div className="flex flex-col h-full">
          {/* 로고 */}
          <div className="p-6 border-b border-gray-200">
            <Link href="/" className="text-2xl font-bold text-black hover:text-blue-600 transition-colors">
              Web3 SNS
            </Link>
          </div>

          {/* 메뉴 아이템들 */}
          <nav className="flex-1 p-4 space-y-2">
            <Link
              href="/"
              className="flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <span className="text-xl">🏠</span>
              <span className="font-medium text-black">홈</span>
            </Link>

            <Link
              href="/search"
              className="flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <span className="text-xl">🔍</span>
              <span className="font-medium text-black">검색</span>
            </Link>

            {isLoggedIn ? (
              <Link
                href="/mint"
                className="flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <span className="text-xl">➕</span>
                <span className="font-medium text-black">만들기</span>
              </Link>
            ) : (
              <Link
                href="/auth?redirect=/mint"
                className="flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <span className="text-xl">➕</span>
                <span className="font-medium text-black">만들기</span>
              </Link>
            )}

            <Link
              href="/shop"
              className="flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <span className="text-xl">🛍️</span>
              <span className="font-medium text-black">Shop</span>
            </Link>

            <Link
              href={isLoggedIn && address ? `/profile/${address}` : '/auth'}
              className="flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <span className="text-xl">👤</span>
              <span className="font-medium text-black">프로필</span>
            </Link>
          </nav>

          {/* 하단 더보기 */}
          <div ref={moreMenuRef} className="p-4 border-t border-gray-200 relative">
            <button 
              onClick={() => setShowMoreMenu(!showMoreMenu)}
              className="flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors w-full"
            >
              <span className="text-xl">☰</span>
              <span className="font-medium text-black">더보기</span>
            </button>

            {/* 더보기 드롭다운 메뉴 */}
            {showMoreMenu && (
              <div className="absolute bottom-full left-4 right-4 mb-2 bg-white rounded-lg shadow-lg border border-gray-200 py-2">
                <Link
                  href="/bookmarks"
                  onClick={() => setShowMoreMenu(false)}
                  className="flex items-center space-x-3 px-4 py-2 hover:bg-gray-100 transition-colors"
                >
                  <span className="text-lg">🔖</span>
                  <span className="font-medium text-black">저장됨</span>
                </Link>
                
                <Link
                  href="/settings"
                  onClick={() => setShowMoreMenu(false)}
                  className="flex items-center space-x-3 px-4 py-2 hover:bg-gray-100 transition-colors"
                >
                  <span className="text-lg">⚙️</span>
                  <span className="font-medium text-black">설정</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 메인 콘텐츠 영역 */}
      <div className="ml-64 min-h-screen bg-white">
        {/* 상단 헤더 */}
        <div className="sticky top-0 z-30 bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-xl font-semibold text-black">{title}</h1>
            <div className="flex items-center space-x-4">
              {isLoggedIn && userProfile ? (
                <div className="flex items-center space-x-3">
                  {/* 사용자 정보 */}
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                      {userProfile.profileImage ? (
                        <img 
                          src={`https://ipfs.io/ipfs/${userProfile.profileImage}`}
                          alt={userProfile.nickname}
                          className="w-8 h-8 rounded-full object-cover"
                        />
                      ) : (
                        "👤"
                      )}
                    </div>
                    <span className="text-sm font-medium text-black">{userProfile.displayName || userProfile.nickname}</span>
                  </div>
                  
                  {/* 로그아웃 버튼 */}
                  <button
                    onClick={() => {
                      logout();
                      disconnect();
                    }}
                    className="px-3 py-1 bg-red-100 text-red-600 rounded-md hover:bg-red-200 text-sm font-medium transition-colors"
                  >
                    로그아웃
                  </button>
                </div>
              ) : (
                <Link
                  href="/auth"
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm font-medium transition-colors"
                >
                  로그인/회원가입
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* 페이지 콘텐츠 */}
        <div className="max-w-2xl mx-auto py-6">
          {children}
        </div>
      </div>
    </div>
  );
}
