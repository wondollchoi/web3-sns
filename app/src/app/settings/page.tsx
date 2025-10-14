'use client';

/**
 * ⚙️ 설정 페이지
 * 
 * 프로필, 알림, 프라이버시, 지갑 관리 등 모든 설정을 통합 관리
 */

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAccount, useDisconnect } from 'wagmi';
import { useAuth } from '@/hooks/useAuth';
import WebLayout from '@/components/WebLayout';
import { toast } from 'sonner';

type SettingTab = 'profile' | 'notifications' | 'privacy' | 'wallet' | 'account';

export default function SettingsPage() {
  const router = useRouter();
  const { address, isConnected } = useAccount();
  const { disconnect } = useDisconnect();
  const { user, logout, isLoading } = useAuth();
  
  const [activeTab, setActiveTab] = useState<SettingTab>('profile');
  const [isSaving, setIsSaving] = useState(false);
  
  // 알림 설정
  const [notifications, setNotifications] = useState({
    likes: true,
    comments: true,
    follows: true,
    mentions: true,
    newPosts: true,
    messages: false,
  });
  
  // 프라이버시 설정
  const [privacy, setPrivacy] = useState({
    isPublic: true,
    allowDM: true,
    showEmail: false,
    showWallet: false,
  });

  // 사용자 설정 불러오기
  useEffect(() => {
    if (user?.settings) {
      setPrivacy({
        isPublic: user.settings.isPublic ?? true,
        allowDM: user.settings.allowDM ?? true,
        showEmail: user.settings.showEmail ?? false,
        showWallet: user.settings.showWallet ?? false,
      });
      
      if (user.settings.notifications) {
        setNotifications({
          likes: user.settings.notifications.likes ?? true,
          comments: user.settings.notifications.comments ?? true,
          follows: user.settings.notifications.follows ?? true,
          mentions: user.settings.notifications.mentions ?? true,
          newPosts: user.settings.notifications.newPosts ?? true,
          messages: user.settings.notifications.messages ?? false,
        });
      }
    }
  }, [user]);

  // 설정 저장
  const handleSaveSettings = async () => {
    if (!address) return;
    
    setIsSaving(true);
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/v1/users/${address}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('web3-sns-jwt')}`,
          },
          body: JSON.stringify({
            settings: {
              ...privacy,
              notifications,
            }
          })
        }
      );

      if (!response.ok) {
        throw new Error('설정 저장 실패');
      }

      toast.success('설정이 저장되었습니다');
    } catch (error) {
      console.error('설정 저장 오류:', error);
      toast.error('설정 저장에 실패했습니다');
    } finally {
      setIsSaving(false);
    }
  };

  // 로그아웃
  const handleLogout = () => {
    if (confirm('로그아웃하시겠습니까?')) {
      logout();
      disconnect();
      router.push('/');
      toast.success('로그아웃되었습니다');
    }
  };

  // 계정 삭제
  const handleDeleteAccount = async () => {
    if (!confirm('정말로 계정을 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.')) {
      return;
    }
    
    if (!confirm('마지막 확인: 모든 데이터가 영구적으로 삭제됩니다. 계속하시겠습니까?')) {
      return;
    }

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/v1/users/${address}`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('web3-sns-jwt')}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error('계정 삭제 실패');
      }

      toast.success('계정이 삭제되었습니다');
      logout();
      disconnect();
      router.push('/');
    } catch (error) {
      console.error('계정 삭제 오류:', error);
      toast.error('계정 삭제에 실패했습니다');
    }
  };

  if (!isConnected || !user) {
    return (
      <WebLayout title="설정">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-4">지갑 연결이 필요합니다</h2>
            <p className="text-gray-600 mb-6">설정을 변경하려면 지갑을 연결해주세요.</p>
            <button
              onClick={() => router.push('/auth')}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              로그인하기
            </button>
          </div>
        </div>
      </WebLayout>
    );
  }

  if (isLoading) {
    return (
      <WebLayout title="설정">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </WebLayout>
    );
  }

  return (
    <WebLayout title="설정">
      <div className="max-w-4xl mx-auto">
        {/* 탭 네비게이션 */}
        <div className="bg-white rounded-lg shadow-sm mb-6">
          <div className="flex border-b overflow-x-auto">
            {[
              { id: 'profile' as SettingTab, icon: '👤', label: '프로필' },
              { id: 'notifications' as SettingTab, icon: '🔔', label: '알림' },
              { id: 'privacy' as SettingTab, icon: '🔒', label: '프라이버시' },
              { id: 'wallet' as SettingTab, icon: '👛', label: '지갑' },
              { id: 'account' as SettingTab, icon: '⚙️', label: '계정' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-6 py-4 font-medium whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <span className="text-xl">{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* 탭 콘텐츠 */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          {/* 프로필 설정 */}
          {activeTab === 'profile' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold mb-2">프로필 설정</h2>
                <p className="text-gray-600">프로필 정보를 수정할 수 있습니다.</p>
              </div>

              {/* 현재 프로필 정보 */}
              <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center text-2xl">
                    {user.profileImage ? (
                      <img
                        src={`https://gateway.pinata.cloud/ipfs/${user.profileImage}`}
                        alt={user.nickname}
                        className="w-16 h-16 rounded-full object-cover"
                      />
                    ) : (
                      '👤'
                    )}
                  </div>
                  <div>
                    <div className="font-bold text-lg">{user.displayName || user.nickname}</div>
                    <div className="text-sm text-gray-600">@{user.nickname}</div>
                  </div>
                </div>
                
                {user.bio && (
                  <div className="text-sm text-gray-700">{user.bio}</div>
                )}
              </div>

              <button
                onClick={() => router.push('/profile/setup')}
                className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
              >
                프로필 수정하기
              </button>
            </div>
          )}

          {/* 알림 설정 */}
          {activeTab === 'notifications' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold mb-2">알림 설정</h2>
                <p className="text-gray-600">받고 싶은 알림을 선택하세요.</p>
              </div>

              <div className="space-y-4">
                {[
                  { key: 'likes', icon: '❤️', label: '좋아요', desc: '내 게시물에 좋아요가 달릴 때' },
                  { key: 'comments', icon: '💬', label: '댓글', desc: '내 게시물에 댓글이 달릴 때' },
                  { key: 'follows', icon: '👥', label: '팔로우', desc: '누군가 나를 팔로우할 때' },
                  { key: 'mentions', icon: '📢', label: '멘션', desc: '누군가 나를 멘션할 때' },
                  { key: 'newPosts', icon: '📝', label: '새 게시물', desc: '팔로우하는 사람이 게시물을 올릴 때' },
                  { key: 'messages', icon: '✉️', label: '메시지', desc: '새 메시지가 도착할 때' },
                ].map((item) => (
                  <label key={item.key} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100">
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">{item.icon}</span>
                      <div>
                        <div className="font-medium">{item.label}</div>
                        <div className="text-sm text-gray-600">{item.desc}</div>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={notifications[item.key as keyof typeof notifications]}
                      onChange={(e) => setNotifications({ ...notifications, [item.key]: e.target.checked })}
                      className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                    />
                  </label>
                ))}
              </div>

              <button
                onClick={handleSaveSettings}
                disabled={isSaving}
                className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium disabled:opacity-50"
              >
                {isSaving ? '저장 중...' : '설정 저장'}
              </button>
            </div>
          )}

          {/* 프라이버시 설정 */}
          {activeTab === 'privacy' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold mb-2">프라이버시 설정</h2>
                <p className="text-gray-600">개인정보 공개 범위를 설정하세요.</p>
              </div>

              <div className="space-y-4">
                {[
                  { key: 'isPublic', icon: '🌐', label: '공개 프로필', desc: '모든 사용자가 내 프로필을 볼 수 있습니다' },
                  { key: 'allowDM', icon: '💬', label: '메시지 허용', desc: '다른 사용자가 메시지를 보낼 수 있습니다' },
                  { key: 'showEmail', icon: '📧', label: '이메일 표시', desc: '프로필에 이메일 주소를 표시합니다' },
                  { key: 'showWallet', icon: '👛', label: '지갑 주소 전체 표시', desc: '지갑 주소를 전체로 표시합니다 (기본: 축약)' },
                ].map((item) => (
                  <label key={item.key} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100">
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">{item.icon}</span>
                      <div>
                        <div className="font-medium">{item.label}</div>
                        <div className="text-sm text-gray-600">{item.desc}</div>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={privacy[item.key as keyof typeof privacy]}
                      onChange={(e) => setPrivacy({ ...privacy, [item.key]: e.target.checked })}
                      className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                    />
                  </label>
                ))}
              </div>

              <button
                onClick={handleSaveSettings}
                disabled={isSaving}
                className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium disabled:opacity-50"
              >
                {isSaving ? '저장 중...' : '설정 저장'}
              </button>
            </div>
          )}

          {/* 지갑 관리 */}
          {activeTab === 'wallet' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold mb-2">지갑 관리</h2>
                <p className="text-gray-600">연결된 지갑 정보를 확인하세요.</p>
              </div>

              {/* 현재 연결된 지갑 */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-medium">현재 연결된 지갑</span>
                  <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded">✅ 연결됨</span>
                </div>
                <div className="font-mono text-sm bg-white px-3 py-2 rounded border break-all">
                  {address}
                </div>
              </div>

              {/* 지갑 정보 */}
              <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                <div className="text-sm space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">네트워크</span>
                    <span className="font-medium">Ethereum Sepolia</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">계정 생성일</span>
                    <span className="font-medium">
                      {new Date(user.createdAt).toLocaleDateString('ko-KR')}
                    </span>
                  </div>
                </div>
              </div>

              {/* 지갑 연결 해제 */}
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-start space-x-3">
                  <span className="text-2xl">⚠️</span>
                  <div className="flex-1">
                    <div className="font-medium mb-1">지갑 연결 해제</div>
                    <div className="text-sm text-gray-600 mb-3">
                      지갑 연결을 해제하면 로그아웃됩니다. 다시 로그인하려면 지갑을 재연결해야 합니다.
                    </div>
                    <button
                      onClick={handleLogout}
                      className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 text-sm font-medium"
                    >
                      지갑 연결 해제
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 계정 관리 */}
          {activeTab === 'account' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold mb-2">계정 관리</h2>
                <p className="text-gray-600">계정 관련 설정을 관리하세요.</p>
              </div>

              {/* 계정 정보 */}
              <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                <div className="text-sm space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">사용자 ID</span>
                    <span className="font-medium">{user.nickname}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">가입일</span>
                    <span className="font-medium">
                      {new Date(user.createdAt).toLocaleDateString('ko-KR', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </span>
                  </div>
                  {user.isAdmin && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">계정 유형</span>
                      <span className="px-2 py-1 bg-red-100 text-red-600 text-xs rounded font-medium">
                        👑 관리자
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* 로그아웃 */}
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium mb-1">로그아웃</div>
                    <div className="text-sm text-gray-600">
                      현재 세션에서 로그아웃합니다
                    </div>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 font-medium"
                  >
                    로그아웃
                  </button>
                </div>
              </div>

              {/* 계정 삭제 - 위험 영역 */}
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-start space-x-3">
                  <span className="text-2xl">⚠️</span>
                  <div className="flex-1">
                    <div className="font-medium text-red-900 mb-1">위험 영역</div>
                    <div className="text-sm text-red-700 mb-3">
                      계정을 삭제하면 모든 데이터가 영구적으로 삭제됩니다.
                      이 작업은 되돌릴 수 없습니다.
                    </div>
                    <button
                      onClick={handleDeleteAccount}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm font-medium"
                    >
                      계정 삭제
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </WebLayout>
  );
}

