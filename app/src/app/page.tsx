"use client";

/**
 * 🏠 메인 홈페이지 - Step 4 통합 완료!
 * 
 * PostCard 컴포넌트로 완전한 거래 플로우 제공:
 * - 승인 (USDC/PST/NFT)
 * - 판매 설정 (소유자)
 * - 구매 (PST/혼합 결제)
 */

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAccount, useDisconnect } from "wagmi";
import { getUserProfile } from "@/lib/user-system";
import { useAuth } from "@/hooks/useAuth";
import { getLatestFeedPosts, getPopularFeedPosts } from "@/lib/services/feedService";
import BottomNavigation from "@/components/BottomNavigation";


export default function Home() {
  const { address, isConnected } = useAccount();
  const { disconnect } = useDisconnect();
  const { user: userProfile, isLoggedIn, logout } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);
  const [posts, setPosts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 관리자 상태 확인
  useEffect(() => {
    if (userProfile) {
      setIsAdmin(userProfile.isAdmin || false);
    } else {
      setIsAdmin(false);
    }
  }, [userProfile]);

  // 게시물 데이터 로드
  const loadPosts = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      // 최신 게시물과 인기 게시물을 가져와서 합치기 (공개 피드)
      const [latestPosts, popularPosts] = await Promise.all([
        getLatestFeedPosts(10),
        getPopularFeedPosts(10)
      ]);
      
      // 중복 제거하고 합치기
      const allPosts = [...latestPosts, ...popularPosts];
      const uniquePosts = allPosts.filter((post, index, self) => 
        index === self.findIndex(p => p.tokenId === post.tokenId)
      );
      
      // 최신순으로 정렬
      uniquePosts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      
      setPosts(uniquePosts);
    } catch (err) {
      console.error('❌ Error loading posts:', err);
      setError('게시물을 불러오는 중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPosts();
  }, []);

  // 게시물 생성 후 새로고침
  const handlePostCreated = () => {
    loadPosts();
  };

  return (
    <main className="p-6 space-y-6">
      {/* 🏠 헤더 - 간단한 디자인 */}
      <div className="flex justify-between items-center mb-8 bg-white rounded-lg shadow-sm p-4">
        {/* 왼쪽: 로고 */}
        <Link href="/" className="text-2xl font-bold text-gray-900 hover:text-blue-600 transition-colors">
          Web3 SNS
        </Link>
        
        {/* 오른쪽: 사용자 메뉴 */}
        <div className="flex items-center space-x-4">
          {isLoggedIn && userProfile ? (
            <div className="flex items-center space-x-3">
              {/* 관리자 메뉴 */}
              {isAdmin && (
                <Link
                  href="/admin"
                  className="px-3 py-1 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm"
                >
                  👑 관리자
                </Link>
              )}
              
              {/* 프로필 링크 */}
              <Link
                href={`/profile/${address}`}
                className="flex items-center space-x-2 px-3 py-2 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
              >
                <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center text-sm">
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
                <span className="text-sm font-medium">{userProfile.displayName || userProfile.nickname}</span>
              </Link>
              
              {/* 로그아웃 버튼 */}
              <button
                onClick={() => {
                  logout();
                  disconnect();
                }}
                className="px-3 py-2 bg-red-100 text-red-600 rounded-md hover:bg-red-200 text-sm font-medium transition-colors"
              >
                로그아웃
              </button>
            </div>
          ) : (
            /* 로그인/회원가입 버튼 */
            <Link
              href="/auth"
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm font-medium transition-colors"
            >
              로그인/회원가입
            </Link>
          )}
        </div>
      </div>

      {/* 📰 메인 피드 - 무한 스크롤 */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">📰 최신 게시물</h2>
        
        {/* 로딩 상태 */}
        {isLoading && (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="text-gray-500 mt-2">게시물을 불러오는 중...</p>
          </div>
        )}

        {/* 에러 상태 */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-600">{error}</p>
            <button 
              onClick={() => window.location.reload()} 
              className="mt-2 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm"
            >
              다시 시도
            </button>
          </div>
        )}

        {/* 게시물 목록 */}
        {!isLoading && !error && (
          <div className="space-y-4">
            {posts.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">📝</div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">아직 게시물이 없습니다</h3>
                <p className="text-gray-500">첫 번째 게시물을 작성해보세요!</p>
              </div>
            ) : (
              posts.map((post) => (
                <div key={post.tokenId} className="bg-white rounded-lg shadow-sm p-6 border">
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                      {post.creatorAddress ? post.creatorAddress.slice(2, 4).toUpperCase() : 'U'}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {post.creatorAddress ? `${post.creatorAddress.slice(0, 6)}...${post.creatorAddress.slice(-4)}` : 'Unknown User'}
                      </h3>
                      <p className="text-sm text-gray-500">
                        {new Date(post.createdAt).toLocaleString('ko-KR')}
                      </p>
                    </div>
                  </div>
                  
                  {/* 게시물 제목 */}
                  {post.title && (
                    <h4 className="text-lg font-semibold text-gray-900 mb-2">{post.title}</h4>
                  )}
                  
                  {/* 게시물 내용 */}
                  <p className="text-gray-800 mb-4">{post.description}</p>
                  
                  {/* 미디어 */}
                  {post.ipfsHash && (
                    <div className="mb-4">
                      {post.contentType?.startsWith('video/') ? (
                        <video 
                          src={`https://gateway.pinata.cloud/ipfs/${post.ipfsHash}`}
                          controls
                          className="max-w-full h-auto rounded-lg"
                          preload="metadata"
                          onError={(e) => {
                            // Fallback to ipfs.io gateway
                            e.currentTarget.src = `https://ipfs.io/ipfs/${post.ipfsHash}`;
                          }}
                        >
                          비디오를 재생할 수 없습니다.
                        </video>
                      ) : post.contentType?.startsWith('audio/') ? (
                        <audio 
                          src={`https://gateway.pinata.cloud/ipfs/${post.ipfsHash}`}
                          controls
                          className="w-full rounded-lg"
                          preload="metadata"
                          onError={(e) => {
                            // Fallback to ipfs.io gateway
                            e.currentTarget.src = `https://ipfs.io/ipfs/${post.ipfsHash}`;
                          }}
                        >
                          오디오를 재생할 수 없습니다.
                        </audio>
                      ) : (
                        <img 
                          src={`https://gateway.pinata.cloud/ipfs/${post.ipfsHash}`}
                          alt="Post media"
                          className="max-w-full h-auto rounded-lg"
                          onError={(e) => {
                            // Fallback to ipfs.io gateway
                            e.currentTarget.src = `https://ipfs.io/ipfs/${post.ipfsHash}`;
                          }}
                        />
                      )}
                    </div>
                  )}
                  
                  {/* 해시태그 */}
                  {post.hashtags && post.hashtags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {post.hashtags.map((hashtag: string, index: number) => (
                        <span 
                          key={index}
                          className="px-2 py-1 bg-blue-100 text-blue-600 rounded-full text-xs"
                        >
                          #{hashtag}
                        </span>
                      ))}
                    </div>
                  )}
                  
                  {/* 가격 정보 */}
                  {post.price && (
                    <div className="bg-gray-50 rounded-lg p-3 mb-4">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">가격</span>
                        <span className="font-semibold text-gray-900">
                          {Number(post.price) / 1e18} USDC
                        </span>
                      </div>
                    </div>
                  )}
                  
                  {/* 액션 버튼들 */}
                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                    <button className="flex items-center space-x-1 hover:text-red-500">
                      <span>❤️</span>
                      <span>{post.likesCount || 0}</span>
                    </button>
                    <button className="flex items-center space-x-1 hover:text-blue-500">
                      <span>💬</span>
                      <span>{post.commentsCount || 0}</span>
                    </button>
                    <button className="flex items-center space-x-1 hover:text-green-500">
                      <span>🔄</span>
                      <span>공유</span>
                    </button>
                    <button className="flex items-center space-x-1 hover:text-purple-500">
                      <span>💰</span>
                      <span>구매</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

      </div>

      {/* 📱 하단 네비게이션 */}
      <BottomNavigation />

    </main>
  );
}