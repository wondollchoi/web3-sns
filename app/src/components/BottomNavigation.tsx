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

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAccount } from 'wagmi';

interface NavItem {
  id: string;
  label: string;
  icon: string;
  href: string;
  isActive: boolean;
}

export default function BottomNavigation() {
  const pathname = usePathname();
  const { isConnected, address } = useAccount();

  const navItems: NavItem[] = [
    {
      id: 'home',
      label: '홈',
      icon: '🏠',
      href: '/',
      isActive: pathname === '/'
    },
    {
      id: 'search',
      label: '검색',
      icon: '🔍',
      href: '/search',
      isActive: pathname === '/search'
    },
    {
      id: 'create',
      label: '게시물',
      icon: '➕',
      href: '/mint',
      isActive: pathname === '/mint'
    },
    {
      id: 'community',
      label: '커뮤니티',
      icon: '💬',
      href: '/community',
      isActive: pathname === '/community'
    },
    {
      id: 'profile',
      label: '프로필',
      icon: '👤',
      href: isConnected && address ? `/profile/${address}` : '/auth',
      isActive: pathname.startsWith('/profile') || pathname.startsWith('/auth')
    }
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-black border-t border-gray-800">
      {/* iOS 홈 인디케이터 */}
      <div className="w-full h-1 bg-gray-600"></div>
      
      {/* 네비게이션 아이템들 */}
      <div className="flex items-center justify-around py-2 px-4">
        {navItems.map((item) => (
          <Link
            key={item.id}
            href={item.href}
            className={`flex flex-col items-center justify-center py-2 px-3 rounded-lg transition-colors ${
              item.isActive 
                ? 'text-white' 
                : 'text-gray-400 hover:text-white'
            }`}
          >
            {/* 아이콘 */}
            <div className={`text-2xl mb-1 ${
              item.id === 'create' 
                ? 'bg-gradient-to-r from-pink-500 to-blue-500 rounded-lg p-2' 
                : ''
            }`}>
              {item.icon}
            </div>
            
            {/* 라벨 */}
            <span className="text-xs font-medium">{item.label}</span>
            
            {/* 활성 상태 인디케이터 */}
            {item.isActive && (
              <div className="w-1 h-1 bg-white rounded-full mt-1"></div>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
}
