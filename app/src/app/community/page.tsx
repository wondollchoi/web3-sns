"use client";

/**
 * 💬 커뮤니티 페이지
 * 
 * 사용자 간 소통 및 커뮤니티 기능
 * - 채팅/메시지
 * - 그룹/방
 * - 실시간 알림
 */

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import BottomNavigation from '@/components/BottomNavigation';

type CommunityTab = 'messages' | 'groups' | 'notifications';

export default function CommunityPage() {
  const { isLoggedIn, user } = useAuth();
  const [activeTab, setActiveTab] = useState<CommunityTab>('messages');
  const [messages, setMessages] = useState<any[]>([]);
  const [groups, setGroups] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
    // TODO: 실제 데이터 로드
    loadCommunityData();
  }, []);

  const loadCommunityData = async () => {
    // TODO: 백엔드 API 연동
    setMessages([]);
    setGroups([]);
    setNotifications([]);
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gray-50 pb-20 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">💬</div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">로그인이 필요합니다</h3>
          <p className="text-gray-500 mb-4">커뮤니티 기능을 사용하려면 로그인해주세요</p>
          <a
            href="/auth"
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            로그인하기
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* 헤더 */}
      <div className="bg-white border-b border-gray-200 p-4">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">💬 커뮤니티</h1>
      </div>

      {/* 탭 네비게이션 */}
      <div className="bg-white border-b border-gray-200">
        <div className="flex">
          {[
            { id: 'messages', label: '메시지', icon: '💬' },
            { id: 'groups', label: '그룹', icon: '👥' },
            { id: 'notifications', label: '알림', icon: '🔔' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as CommunityTab)}
              className={`flex-1 py-3 px-4 text-center border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <span className="mr-2">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 컨텐츠 */}
      <div className="p-4">
        {activeTab === 'messages' && (
          <div className="space-y-4">
            <div className="text-center py-12">
              <div className="text-6xl mb-4">💬</div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">메시지</h3>
              <p className="text-gray-500">아직 받은 메시지가 없습니다</p>
            </div>
          </div>
        )}

        {activeTab === 'groups' && (
          <div className="space-y-4">
            <div className="text-center py-12">
              <div className="text-6xl mb-4">👥</div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">그룹</h3>
              <p className="text-gray-500">참여 중인 그룹이 없습니다</p>
            </div>
          </div>
        )}

        {activeTab === 'notifications' && (
          <div className="space-y-4">
            <div className="text-center py-12">
              <div className="text-6xl mb-4">🔔</div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">알림</h3>
              <p className="text-gray-500">새로운 알림이 없습니다</p>
            </div>
          </div>
        )}
      </div>

      {/* 📱 하단 네비게이션 */}
      <BottomNavigation />
    </div>
  );
}
