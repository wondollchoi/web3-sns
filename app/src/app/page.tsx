"use client";

/**
 * 🏠 메인 홈페이지 - 릴스 스타일 with 사이드바
 * 
 * WebLayout + ModernPostFeed 조합:
 * - 왼쪽: 네비게이션 사이드바
 * - 중앙: 릴스 스타일 피드
 * - 세로 스크롤 + 자동 비디오 재생
 */

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAccount } from "wagmi";
import { useAuth } from "@/hooks/useAuth";
import { getLatestFeedPosts, getPopularFeedPosts } from "@/lib/services/feedService";
import { ModernPostFeed } from "@/components/ModernPostFeed";
import { adaptBackendPostsToModernPosts } from "@/lib/adapters/postAdapter";
import { Post as ModernPost } from "@/components/ModernPostCard";
import WebLayout from "@/components/WebLayout";

export default function Home() {
  const router = useRouter();
  const { address, isConnected } = useAccount();
  const { user: userProfile, isLoggedIn } = useAuth();
  const [modernPosts, setModernPosts] = useState<ModernPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const moreMenuRef = useRef<HTMLDivElement>(null);

  // 외부 클릭 시 더보기 메뉴 닫기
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

  // 게시물 데이터 로드
  const loadPosts = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      // 최신 게시물과 인기 게시물을 가져와서 합치기
      const [latestPosts, popularPosts] = await Promise.all([
        getLatestFeedPosts(10),
        getPopularFeedPosts(10)
      ]);
      
      // 중복 제거하고 합치기 (tokenId와 id 둘 다 체크)
      const allPosts = [...latestPosts, ...popularPosts];
      const uniquePosts = allPosts.filter((post, index, self) => {
        const currentId = post.tokenId || post.id;
        return index === self.findIndex(p => {
          const compareId = p.tokenId || p.id;
          return compareId === currentId;
        });
      });
      
      // 최신순으로 정렬
      uniquePosts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      
      console.log('📊 Loaded posts:', uniquePosts.length, 'unique posts');
      
      // ModernPost 형식으로 변환
      const converted = adaptBackendPostsToModernPosts(uniquePosts as any);
      setModernPosts(converted);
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

  // 더 많은 게시물 로드
  const handleLoadMore = async (): Promise<ModernPost[]> => {
    try {
      const morePosts = await getLatestFeedPosts(10);
      const converted = adaptBackendPostsToModernPosts(morePosts as any);
      return converted;
    } catch (error) {
      console.error('❌ Error loading more posts:', error);
      return [];
    }
  };

  // NFT 구매 핸들러
  const handlePurchase = (postId: string) => {
    router.push(`/post/${postId}`);
  };

  // 로딩 중
  if (isLoading) {
    return (
      <WebLayout title="홈">
        <div className="w-full h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-blue-600 mb-4 mx-auto" />
            <p className="text-gray-700 text-lg">게시물을 불러오는 중...</p>
          </div>
        </div>
      </WebLayout>
    );
  }

  // 에러 발생
  if (error) {
    return (
      <WebLayout title="홈">
        <div className="w-full h-screen flex items-center justify-center">
          <div className="text-center px-6">
            <p className="text-red-500 text-lg mb-4">{error}</p>
            <button
              onClick={() => loadPosts()}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              다시 시도
            </button>
          </div>
        </div>
      </WebLayout>
    );
  }

  // 게시물 없음
  if (modernPosts.length === 0) {
    return (
      <WebLayout title="홈">
        <div className="w-full h-screen flex items-center justify-center">
          <div className="text-center px-6">
            <p className="text-gray-700 text-lg mb-2">아직 게시물이 없습니다</p>
            <p className="text-gray-500 text-sm mb-6">첫 게시물을 만들어보세요!</p>
            <button
              onClick={() => router.push('/mint')}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              게시물 만들기
            </button>
          </div>
        </div>
      </WebLayout>
    );
  }

  // 릴스 스타일 피드 (중앙 배치)
  return (
    <div className="min-h-screen bg-white">
      {/* 왼쪽 사이드바는 WebLayout의 일부로 항상 표시 */}
      <div className="fixed left-0 top-0 h-full w-64 bg-white border-r border-gray-200 z-40">
        <div className="flex flex-col h-full">
          {/* 로고 */}
          <div className="p-6 border-b border-gray-200">
            <a href="/" className="text-2xl font-bold text-black hover:text-blue-600 transition-colors">
              Web3 SNS
            </a>
          </div>

          {/* 메뉴 */}
          <nav className="flex-1 p-4 space-y-2">
            <a href="/" className="flex items-center space-x-3 px-3 py-2 rounded-lg bg-gray-100">
              <span className="text-xl">🏠</span>
              <span className="font-medium text-black">홈</span>
            </a>
            <a href="/search" className="flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-gray-100">
              <span className="text-xl">🔍</span>
              <span className="font-medium text-black">검색</span>
            </a>
            {isLoggedIn ? (
              <a href="/mint" className="flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-gray-100">
                <span className="text-xl">➕</span>
                <span className="font-medium text-black">만들기</span>
              </a>
            ) : (
              <a href="/auth?redirect=/mint" className="flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-gray-100">
                <span className="text-xl">➕</span>
                <span className="font-medium text-black">만들기</span>
              </a>
            )}
            <a href="/shop" className="flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-gray-100">
              <span className="text-xl">🛍️</span>
              <span className="font-medium text-black">Shop</span>
            </a>
            <a 
              href={isLoggedIn && address ? `/profile/${address}` : '/auth'}
              className="flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-gray-100"
            >
              <span className="text-xl">👤</span>
              <span className="font-medium text-black">프로필</span>
            </a>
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

      {/* 중앙 피드 영역 */}
      <div className="ml-64 flex justify-center bg-black">
        <div className="w-full max-w-xl">
          <ModernPostFeed
            initialPosts={modernPosts}
            onLoadMore={handleLoadMore}
            onPurchase={handlePurchase}
          />
        </div>
      </div>
    </div>
  );
}
