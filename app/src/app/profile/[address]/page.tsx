"use client";

/**
 * 📱 인스타그램 스타일 프로필 페이지
 * 
 * URL: /profile/[address]
 */

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { useAccount } from "wagmi";
import Link from "next/link";
import { getUserProfile, followUser, unfollowUser, getUserStats, checkFollowStatus } from "@/lib/user-system";
import BottomNavigation from "@/components/BottomNavigation";

export default function ProfilePage() {
  const params = useParams();
  const { address: currentUser } = useAccount();
  const profileAddress = params.address as string;
  
  const [profile, setProfile] = useState<any>(null);
  const [stats, setStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [isFollowLoading, setIsFollowLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'posts' | 'nfts' | 'likes'>('posts');

  // 프로필 데이터 로드
  useEffect(() => {
    async function loadProfileData() {
      try {
        setIsLoading(true);
        
        // 프로필 정보 로드
        const userProfile = await getUserProfile(profileAddress);
        setProfile(userProfile);
        
        // 통계 정보 로드
        const userStats = await getUserStats(profileAddress);
        setStats(userStats);
        
        // 팔로우 상태 확인 (자신의 프로필이 아닌 경우)
        if (currentUser && currentUser !== profileAddress) {
          const followStatus = await checkFollowStatus(currentUser, profileAddress);
          setIsFollowing(followStatus);
        }
        
      } catch (error) {
        console.error('Error loading profile:', error);
      } finally {
        setIsLoading(false);
      }
    }
    
    loadProfileData();
  }, [profileAddress, currentUser]);

  // 팔로우/언팔로우 처리
  const handleFollowToggle = async () => {
    if (!currentUser) {
      alert("로그인이 필요합니다.");
      return;
    }
    
    setIsFollowLoading(true);
    
    try {
      if (isFollowing) {
        const success = await unfollowUser(currentUser, profileAddress);
        if (success) {
          setIsFollowing(false);
          // 팔로워 수 업데이트
          if (stats) {
            setStats({ ...stats, followers: stats.followers - 1 });
          }
        }
      } else {
        const success = await followUser(currentUser, profileAddress);
        if (success) {
          setIsFollowing(true);
          // 팔로워 수 업데이트
          if (stats) {
            setStats({ ...stats, followers: stats.followers + 1 });
          }
        }
      }
    } catch (error) {
      console.error('Error toggling follow:', error);
    } finally {
      setIsFollowLoading(false);
    }
  };

  const isOwnProfile = currentUser === profileAddress;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">프로필을 찾을 수 없습니다</h1>
          <p className="text-gray-600">존재하지 않는 사용자이거나 비공개 프로필입니다.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 프로필 헤더 */}
      <div className="bg-white border-b">
        <div className="max-w-4xl mx-auto px-4 py-8">
          
          {/* 기본 정보 섹션 */}
          <div className="flex flex-col md:flex-row items-center md:items-start space-y-4 md:space-y-0 md:space-x-8">
            
            {/* 프로필 이미지 */}
            <div className="relative">
              <div className="w-32 h-32 bg-gray-200 rounded-full flex items-center justify-center text-4xl">
                {profile.profileImage ? (
                  <img 
                    src={`https://ipfs.io/ipfs/${profile.profileImage}`} 
                    alt={profile.nickname}
                    className="w-32 h-32 rounded-full object-cover"
                  />
                ) : (
                  "👤"
                )}
              </div>
              
              {/* 인증 뱃지 */}
              {profile.isVerified && (
                <div className="absolute bottom-0 right-0 w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm">✓</span>
                </div>
              )}
              
              {/* 관리자 뱃지 */}
              {profile.isAdmin && (
                <div className="absolute top-0 right-0 w-8 h-8 bg-red-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm">👑</span>
                </div>
              )}
            </div>

            {/* 프로필 정보 */}
            <div className="flex-1 text-center md:text-left">
              
              {/* 이름과 버튼들 */}
              <div className="flex flex-col md:flex-row md:items-center md:space-x-4 mb-4">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">
                    {profile.displayName || profile.nickname}
                  </h1>
                  {profile.displayName && (
                    <p className="text-gray-600">@{profile.nickname}</p>
                  )}
                </div>
                
                {/* 액션 버튼들 */}
                <div className="flex space-x-2 mt-4 md:mt-0">
                  {isOwnProfile ? (
                    <>
                      <Link
                        href="/profile/setup"
                        className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
                      >
                        프로필 편집
                      </Link>
                      <Link
                        href="/settings"
                        className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300"
                      >
                        ⚙️
                      </Link>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={handleFollowToggle}
                        disabled={isFollowLoading}
                        className={`px-6 py-2 rounded-md font-medium ${
                          isFollowing 
                            ? "bg-gray-200 text-gray-700 hover:bg-gray-300" 
                            : "bg-blue-600 text-white hover:bg-blue-700"
                        } disabled:opacity-50`}
                      >
                        {isFollowLoading ? "..." : (isFollowing ? "팔로잉" : "팔로우")}
                      </button>
                      <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50">
                        메시지
                      </button>
                      <button className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300">
                        ⚫⚫⚫
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* 통계 */}
              <div className="flex justify-center md:justify-start space-x-8 mb-4">
                <div className="text-center">
                  <div className="font-bold text-lg">{stats?.posts || 0}</div>
                  <div className="text-gray-600 text-sm">게시물</div>
                </div>
                <div className="text-center cursor-pointer hover:opacity-70">
                  <div className="font-bold text-lg">{stats?.followers || 0}</div>
                  <div className="text-gray-600 text-sm">팔로워</div>
                </div>
                <div className="text-center cursor-pointer hover:opacity-70">
                  <div className="font-bold text-lg">{stats?.following || 0}</div>
                  <div className="text-gray-600 text-sm">팔로잉</div>
                </div>
              </div>

              {/* 자기소개 */}
              {profile.bio && (
                <div className="mb-4">
                  <p className="text-gray-800 whitespace-pre-wrap">{profile.bio}</p>
                </div>
              )}

              {/* 추가 정보 */}
              <div className="text-sm text-gray-500 space-y-1">
                <p>📅 {new Date(profile.joinedAt).toLocaleDateString()} 가입</p>
                <p>📍 지갑: {profileAddress}</p>
                {profile.reputation && (
                  <p>⭐ 평판: {profile.reputation}/100</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 탭 네비게이션 */}
      <div className="bg-white border-b">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex justify-center">
            {[
              { key: 'posts', label: '게시물', icon: '📝' },
              { key: 'nfts', label: 'NFT', icon: '🎨' },
              { key: 'likes', label: '좋아요', icon: '❤️' }
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)}
                className={`flex items-center space-x-2 px-6 py-4 border-b-2 font-medium ${
                  activeTab === tab.key
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 콘텐츠 영역 */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        {activeTab === 'posts' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* 게시물 그리드 (인스타그램 스타일) */}
            {Array.from({ length: 9 }, (_, i) => (
              <div key={i} className="aspect-square bg-gray-200 rounded-lg flex items-center justify-center">
                <span className="text-gray-400">📷</span>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'nfts' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* NFT 그리드 */}
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="aspect-square bg-gradient-to-br from-purple-400 to-pink-400 rounded-lg flex items-center justify-center">
                <span className="text-white text-xl">🎨</span>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'likes' && (
          <div className="text-center py-12">
            <div className="text-gray-400 text-4xl mb-4">❤️</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">좋아요 표시한 게시물</h3>
            <p className="text-gray-600">아직 좋아요 표시한 게시물이 없습니다.</p>
          </div>
        )}

        {/* 빈 상태 */}
        {activeTab === 'posts' && stats?.posts === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 text-4xl mb-4">📷</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">게시물이 없습니다</h3>
            <p className="text-gray-600">
              {isOwnProfile 
                ? "첫 번째 게시물을 올려보세요!" 
                : "아직 게시물이 없습니다."
              }
            </p>
            {isOwnProfile && (
              <Link
                href="/mint"
                className="inline-block mt-4 px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                첫 게시물 만들기
              </Link>
            )}
          </div>
        )}
      </div>

      {/* 📱 하단 네비게이션 */}
      <BottomNavigation />
    </div>
  );
}
