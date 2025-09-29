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
import { getUserPosts } from "@/lib/services/postService";
import { getUserBalance, TokenBalance } from "@/lib/services/userService";
import BottomNavigation from "@/components/BottomNavigation";

export default function ProfilePage() {
  const params = useParams();
  const { address: currentUser } = useAccount();
  const profileAddress = params.address as string;
  
  const [profile, setProfile] = useState<any>(null);
  const [stats, setStats] = useState<any>(null);
  const [balance, setBalance] = useState<TokenBalance | null>(null);
  const [userPosts, setUserPosts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [isFollowLoading, setIsFollowLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'posts' | 'nfts'>('posts');

  // 프로필 데이터 로드
  useEffect(() => {
    async function loadProfileData() {
      try {
        setIsLoading(true);
        
        // 병렬로 데이터 로드
        const isOwnProfile = currentUser === profileAddress;
        const [userProfile, userStats, userBalance, postsData] = await Promise.all([
          getUserProfile(profileAddress),
          getUserStats(profileAddress),
          isOwnProfile ? getUserBalance(profileAddress).catch(() => null) : Promise.resolve(null), // 본인 프로필인 경우에만 잔액 조회
          getUserPosts(profileAddress, 1, 50).catch(() => ({ data: { posts: [] } })) // 게시물 조회 실패해도 계속 진행
        ]);
        
        console.log('📊 Profile data loaded:', { 
          userProfile, 
          userStats,
          userBalance,
          postsData,
          profileAddress: profileAddress.toLowerCase(),
          currentUser: currentUser?.toLowerCase(),
          isOwnProfile,
          rawPosts: postsData?.data?.posts || [],
          // 상세 API 응답 구조 확인
          postsDataStructure: JSON.stringify(postsData, null, 2)
        });

        // 디버깅: 각 게시물의 소유자 정보 확인
        const posts = postsData?.data?.posts || [];
        console.log(`🔍 Total posts found: ${posts.length}`);
        
        posts.forEach((post: any, index: number) => {
          console.log(`📝 Post ${index}:`, {
            tokenId: post.tokenId,
            title: post.title,
            creatorAddress: post.creatorAddress?.toLowerCase(),
            currentOwner: post.currentOwner?.toLowerCase(),
            profileAddress: profileAddress.toLowerCase(),
            isCreator: post.creatorAddress?.toLowerCase() === profileAddress.toLowerCase(),
            isOwner: post.currentOwner?.toLowerCase() === profileAddress.toLowerCase(),
            hasContent: !!post.ipfsHash,
            contentType: post.contentType
          });
        });

        // NFT 필터링 결과 확인
        const ownedNFTs = posts.filter((post: any) => post.currentOwner?.toLowerCase() === profileAddress.toLowerCase());
        console.log(`🎨 Owned NFTs: ${ownedNFTs.length}`, ownedNFTs.map((nft: any) => ({ tokenId: nft.tokenId, title: nft.title })));

        setProfile(userProfile);
        setStats(userStats);
        setBalance(userBalance);
        setUserPosts(posts);
        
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
                    src={`https://gateway.pinata.cloud/ipfs/${profile.profileImage}`} 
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
                    <Link
                      href="/profile/setup"
                      className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
                    >
                      프로필 편집
                    </Link>
                  ) : (
                    <>
                      <button
                        onClick={handleFollowToggle}
                        disabled={isFollowLoading}
                        className={`px-6 py-2 rounded-md font-medium transition-colors ${
                          isFollowing 
                            ? "bg-gray-200 text-gray-700 hover:bg-gray-300 border border-gray-300" 
                            : "bg-blue-600 text-white hover:bg-blue-700"
                        } disabled:opacity-50`}
                      >
                        {isFollowLoading ? (
                          <div className="flex items-center space-x-2">
                            <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                            <span>처리중...</span>
                          </div>
                        ) : (
                          <>
                            {isFollowing ? (
                              <div className="flex items-center space-x-1">
                                <span>✓</span>
                                <span>팔로잉</span>
                              </div>
                            ) : (
                              <div className="flex items-center space-x-1">
                                <span>➕</span>
                                <span>팔로우</span>
                              </div>
                            )}
                          </>
                        )}
                      </button>
                      <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50">
                        메시지
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* 통계 */}
              <div className="flex justify-center md:justify-start space-x-8 mb-4">
                <div className="text-center">
                  <div className="font-bold text-lg">{userPosts.length}</div>
                  <div className="text-gray-600 text-sm">게시물</div>
                </div>
                <Link 
                  href={`/profile/${profileAddress}/followers`}
                  className="text-center cursor-pointer hover:opacity-70 transition-opacity"
                >
                  <div className="font-bold text-lg">{stats?.followersCount || 0}</div>
                  <div className="text-gray-600 text-sm">팔로워</div>
                </Link>
                <Link 
                  href={`/profile/${profileAddress}/following`}
                  className="text-center cursor-pointer hover:opacity-70 transition-opacity"
                >
                  <div className="font-bold text-lg">{stats?.followingCount || 0}</div>
                  <div className="text-gray-600 text-sm">팔로잉</div>
                </Link>
              </div>

              {/* 토큰 잔액 (본인 프로필인 경우에만 표시) */}
              {isOwnProfile && balance && (
                <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-4 mb-4">
                  <h3 className="text-sm font-semibold text-gray-700 mb-2">💰 보유 토큰</h3>
                  <div className="flex justify-between items-center">
                    <div className="text-center">
                      <div className="font-bold text-lg text-blue-600">{balance.balances.pst.toFixed(2)}</div>
                      <div className="text-xs text-gray-600">PST</div>
                    </div>
                    <div className="text-center">
                      <div className="font-bold text-lg text-green-600">{balance.balances.usdc.toFixed(2)}</div>
                      <div className="text-xs text-gray-600">USDC</div>
                    </div>
                  </div>
                </div>
              )}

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
              { key: 'posts', label: '게시물', icon: '📝', count: userPosts.length },
              { key: 'nfts', label: 'NFT', icon: '🎨', count: userPosts.filter(post => post.currentOwner?.toLowerCase() === profileAddress.toLowerCase()).length }
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)}
                className={`flex items-center space-x-2 px-6 py-4 border-b-2 font-medium transition-colors ${
                  activeTab === tab.key
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                  {tab.count}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 콘텐츠 영역 */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        {activeTab === 'posts' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* 실제 게시물 그리드 */}
            {userPosts.map((post) => (
              <div key={post.tokenId} className="aspect-square bg-blue-100 rounded-lg overflow-hidden relative group cursor-pointer border-2 border-blue-300" style={{ minHeight: '200px' }}>
                {post.ipfsHash ? (
                  <>
                    <div className="absolute top-2 left-2 bg-green-500 text-white px-2 py-1 text-xs rounded z-10">
                      #{post.tokenId} - {post.contentType}
                    </div>
                    <div className="absolute top-2 right-2 bg-blue-500 text-white px-2 py-1 text-xs rounded z-10">
                      {post.ipfsHash?.substring(0, 8)}...
                    </div>
                    {post.contentType?.startsWith('video/') ? (
                      <video 
                        src={`https://ipfs.io/ipfs/${post.ipfsHash}`}
                        className="w-full h-full object-cover"
                        controls
                        preload="metadata"
                        onError={(e) => {
                          // Fallback to ipfs.io gateway
                          e.currentTarget.src = `https://gateway.pinata.cloud/ipfs/${post.ipfsHash}`;
                        }}
                      >
                        비디오를 재생할 수 없습니다.
                      </video>
                    ) : (
                      <img 
                        src={`https://ipfs.io/ipfs/${post.ipfsHash}`}
                        alt={post.title}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          // Fallback to ipfs.io gateway
                          e.currentTarget.src = `https://gateway.pinata.cloud/ipfs/${post.ipfsHash}`;
                        }}
                      />
                    )}
                    {/* 호버 오버레이 */}
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-200 flex items-center justify-center">
                      <div className="text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-center">
                        <div className="flex items-center space-x-4">
                          <span className="flex items-center">
                            <span className="mr-1">❤️</span>
                            {post.likeCount || 0}
                          </span>
                          <span className="flex items-center">
                            <span className="mr-1">💬</span>
                            {post.commentCount || 0}
                          </span>
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-red-200">
                    <div className="text-center">
                      <span className="text-gray-800 text-lg">📝</span>
                      <div className="text-xs text-gray-600">No IPFS: {post.tokenId}</div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {activeTab === 'nfts' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* 실제 소유 NFT 그리드 */}
            {userPosts.filter(post => post.currentOwner?.toLowerCase() === profileAddress.toLowerCase()).map((post) => (
              <div key={`nft-${post.tokenId}`} className="aspect-square bg-white rounded-lg overflow-hidden relative group cursor-pointer border-2 border-gray-100">
                {post.ipfsHash ? (
                  <>
                    {post.contentType?.startsWith('video/') ? (
                      <video 
                        src={`https://ipfs.io/ipfs/${post.ipfsHash}`}
                        className="w-full h-full object-cover"
                        controls
                        preload="metadata"
                        onError={(e) => {
                          // Fallback to ipfs.io gateway
                          e.currentTarget.src = `https://gateway.pinata.cloud/ipfs/${post.ipfsHash}`;
                        }}
                      >
                        비디오를 재생할 수 없습니다.
                      </video>
                    ) : (
                      <img 
                        src={`https://ipfs.io/ipfs/${post.ipfsHash}`}
                        alt={post.title}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          // Fallback to ipfs.io gateway
                          e.currentTarget.src = `https://gateway.pinata.cloud/ipfs/${post.ipfsHash}`;
                        }}
                      />
                    )}
                    {/* NFT 오버레이 */}
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-200 flex items-center justify-center">
                      <div className="text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-center">
                        <div className="bg-purple-600 px-2 py-1 rounded text-xs font-medium mb-2">
                          NFT #{post.tokenId}
                        </div>
                        <div className="text-sm">{post.title}</div>
                        {post.price && (
                          <div className="text-xs mt-1">
                            {Number(post.price) / 1e18} USDC
                          </div>
                        )}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-400 to-pink-400">
                    <div className="text-center text-white">
                      <div className="text-2xl mb-2">🎨</div>
                      <div className="text-xs">NFT #{post.tokenId}</div>
                    </div>
                  </div>
                )}
              </div>
            ))}
            
            {/* NFT가 없는 경우 */}
            {userPosts.filter(post => post.currentOwner?.toLowerCase() === profileAddress.toLowerCase()).length === 0 && (
              <div className="col-span-full text-center py-12">
                <div className="text-gray-400 text-4xl mb-4">🎨</div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">소유한 NFT가 없습니다</h3>
                <p className="text-gray-600">
                  {isOwnProfile 
                    ? "첫 번째 NFT를 만들어보세요!" 
                    : "아직 소유한 NFT가 없습니다."
                  }
                </p>
              </div>
            )}
          </div>
        )}


        {/* 빈 상태 */}
        {activeTab === 'posts' && userPosts.length === 0 && (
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
