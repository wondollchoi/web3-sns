"use client";

/**
 * 📱 하단 네비게이션 바 컴포넌트
 * 
 * 모바일 앱 스타일의 하단 네비게이션
 * - 홈 (피드)
 * - 검색
 * - 게시물 생성 (민팅)
 * - 커뮤니티
 * - 프로필
 */

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAccount } from 'wagmi';

interface NavItem {
  id: string;
  label: string;
  href: string;
  isActive: boolean;
}

export default function BottomNavigation() {
  const pathname = usePathname();
  const { isConnected, address } = useAccount();

  const navItems: NavItem[] = [
    {
      id: 'home',
      label: 'Home',
      href: '/',
      isActive: pathname === '/'
    },
    {
      id: 'search',
      label: 'Search',
      href: '/search',
      isActive: pathname === '/search'
    },
    {
      id: 'create',
      label: 'Post',
      href: '/mint',
      isActive: pathname === '/mint'
    },
    {
      id: 'community',
      label: 'Community',
      href: '/community',
      isActive: pathname === '/community'
    },
    {
      id: 'profile',
      label: 'Profile',
      href: isConnected && address ? `/profile/${address}` : '/auth',
      isActive: pathname.startsWith('/profile') || pathname.startsWith('/auth')
    }
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 shadow-lg">
      {/* 네비게이션 아이템들 */}
      <div className="flex items-center justify-around py-1 px-2">
        {navItems.map((item) => (
          <Link
            key={item.id}
            href={item.href}
            className={`flex flex-col items-center justify-center py-1 px-2 rounded transition-colors ${
              item.isActive 
                ? 'text-blue-600' 
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {/* 라벨 */}
            <span className={`text-xs font-medium ${
              item.id === 'create' 
                ? 'bg-blue-600 text-white rounded px-2 py-1' 
                : ''
            }`}>
              {item.label}
            </span>
            
            {/* 활성 상태 인디케이터 */}
            {item.isActive && (
              <div className="w-0.5 h-0.5 bg-blue-600 rounded-full mt-0.5"></div>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
}
