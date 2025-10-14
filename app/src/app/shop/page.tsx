'use client';

/**
 * 🛍️ NFT 마켓플레이스 (Shop)
 * 
 * 판매 중인 NFT 게시물들을 탐색하고 구매할 수 있는 페이지
 */

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAccount } from 'wagmi';
import WebLayout from '@/components/WebLayout';
import PurchaseButton from '@/components/PurchaseButton';
import { toast } from 'sonner';

interface Post {
  id: string;
  tokenId: number;
  title: string;
  description: string;
  ipfsHash: string;
  contentType: string;
  creator: {
    address: string;
    nickname: string;
    displayName?: string;
    profileImage?: string;
  };
  isForSale: boolean;
  price: number | null;
  salePriceUSDC: number | null;
  likeCount: number;
  viewCount: number;
  createdAt: string;
}

type SortOption = 'latest' | 'price-low' | 'price-high' | 'popular';
type FilterOption = 'all' | 'image' | 'video';

export default function ShopPage() {
  const router = useRouter();
  const { address, isConnected } = useAccount();
  
  const [posts, setPosts] = useState<Post[]>([]);
  const [filteredPosts, setFilteredPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // 필터 & 정렬
  const [sortBy, setSortBy] = useState<SortOption>('latest');
  const [filterType, setFilterType] = useState<FilterOption>('all');
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');

  // 페이지네이션
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  // 게시물 로드
  const loadPosts = async (pageNum: number = 1) => {
    try {
      setIsLoading(true);
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/v1/posts?page=${pageNum}&limit=20`
      );

      if (!response.ok) {
        throw new Error('게시물을 불러오는데 실패했습니다');
      }

      const result = await response.json();
      const newPosts = result.data?.posts || [];
      
      // isForSale=true인 게시물만 필터링
      const forSalePosts = newPosts.filter((post: Post) => post.isForSale);

      if (pageNum === 1) {
        setPosts(forSalePosts);
      } else {
        setPosts(prev => [...prev, ...forSalePosts]);
      }

      setHasMore(result.data?.pagination?.hasNext || false);
    } catch (error) {
      console.error('게시물 로딩 에러:', error);
      setError('게시물을 불러오는데 실패했습니다');
      toast.error('게시물을 불러오는데 실패했습니다');
    } finally {
      setIsLoading(false);
    }
  };

  // 초기 로드
  useEffect(() => {
    loadPosts(1);
  }, []);

  // 필터링 & 정렬 적용
  useEffect(() => {
    let result = [...posts];

    // 타입 필터
    if (filterType !== 'all') {
      result = result.filter(post => 
        filterType === 'image' 
          ? post.contentType.startsWith('image')
          : post.contentType.startsWith('video')
      );
    }

    // 가격 필터
    if (minPrice) {
      result = result.filter(post => 
        (post.salePriceUSDC || 0) >= parseFloat(minPrice)
      );
    }
    if (maxPrice) {
      result = result.filter(post => 
        (post.salePriceUSDC || 0) <= parseFloat(maxPrice)
      );
    }

    // 정렬
    switch (sortBy) {
      case 'latest':
        result.sort((a, b) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        break;
      case 'price-low':
        result.sort((a, b) => 
          (a.salePriceUSDC || 0) - (b.salePriceUSDC || 0)
        );
        break;
      case 'price-high':
        result.sort((a, b) => 
          (b.salePriceUSDC || 0) - (a.salePriceUSDC || 0)
        );
        break;
      case 'popular':
        result.sort((a, b) => 
          (b.likeCount + b.viewCount) - (a.likeCount + a.viewCount)
        );
        break;
    }

    setFilteredPosts(result);
  }, [posts, sortBy, filterType, minPrice, maxPrice]);

  // 더 보기
  const handleLoadMore = () => {
    if (hasMore && !isLoading) {
      const nextPage = page + 1;
      setPage(nextPage);
      loadPosts(nextPage);
    }
  };

  // NFT 구매 성공 콜백
  const handlePurchaseSuccess = () => {
    // 구매 성공 시 목록 새로고침
    loadPosts(1);
    setPage(1);
  };

  if (error) {
    return (
      <WebLayout title="Shop">
        <div className="text-center py-12">
          <div className="text-6xl mb-4">😢</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">오류 발생</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => {
              setError(null);
              loadPosts(1);
            }}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            다시 시도
          </button>
        </div>
      </WebLayout>
    );
  }

  return (
    <WebLayout title="Shop">
      <div className="max-w-7xl mx-auto">
        {/* 헤더 */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            🛍️ NFT 마켓플레이스
          </h1>
          <p className="text-gray-600">
            판매 중인 NFT를 탐색하고 구매하세요
          </p>
        </div>

        {/* 필터 & 정렬 */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* 정렬 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                정렬
              </label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="latest">최신순</option>
                <option value="price-low">낮은 가격순</option>
                <option value="price-high">높은 가격순</option>
                <option value="popular">인기순</option>
              </select>
            </div>

            {/* 타입 필터 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                타입
              </label>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value as FilterOption)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">전체</option>
                <option value="image">이미지</option>
                <option value="video">비디오</option>
              </select>
            </div>

            {/* 최소 가격 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                최소 가격 (USDC)
              </label>
              <input
                type="number"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                placeholder="0"
                min="0"
                step="0.01"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* 최대 가격 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                최대 가격 (USDC)
              </label>
              <input
                type="number"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="∞"
                min="0"
                step="0.01"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          {/* 필터 초기화 */}
          <div className="mt-4 flex items-center justify-between">
            <div className="text-sm text-gray-600">
              총 {filteredPosts.length}개 상품
            </div>
            <button
              onClick={() => {
                setSortBy('latest');
                setFilterType('all');
                setMinPrice('');
                setMaxPrice('');
              }}
              className="text-sm text-blue-600 hover:text-blue-700 font-medium"
            >
              필터 초기화
            </button>
          </div>
        </div>

        {/* 게시물 그리드 */}
        {isLoading && page === 1 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="bg-white rounded-lg shadow-sm overflow-hidden animate-pulse">
                <div className="aspect-square bg-gray-200" />
                <div className="p-4 space-y-3">
                  <div className="h-4 bg-gray-200 rounded w-3/4" />
                  <div className="h-3 bg-gray-200 rounded w-1/2" />
                  <div className="h-8 bg-gray-200 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🔍</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              판매 중인 상품이 없습니다
            </h2>
            <p className="text-gray-600 mb-6">
              필터를 조정하거나 나중에 다시 확인해보세요
            </p>
            <button
              onClick={() => {
                setSortBy('latest');
                setFilterType('all');
                setMinPrice('');
                setMaxPrice('');
              }}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              필터 초기화
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredPosts.map((post) => (
                <div
                  key={post.id}
                  className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow group"
                >
                  {/* 이미지/비디오 */}
                  <div
                    className="aspect-square bg-gray-100 overflow-hidden cursor-pointer relative"
                    onClick={() => router.push(`/post/${post.id}`)}
                  >
                    {post.contentType.startsWith('video') ? (
                      <video
                        src={`https://gateway.pinata.cloud/ipfs/${post.ipfsHash}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        muted
                        loop
                        playsInline
                      />
                    ) : (
                      <img
                        src={`https://gateway.pinata.cloud/ipfs/${post.ipfsHash}`}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    )}
                    
                    {/* 타입 배지 */}
                    <div className="absolute top-2 right-2 px-2 py-1 bg-black/60 text-white text-xs rounded">
                      {post.contentType.startsWith('video') ? '🎥 영상' : '🖼️ 이미지'}
                    </div>
                  </div>

                  {/* 정보 */}
                  <div className="p-4">
                    {/* 제목 */}
                    <h3
                      className="font-bold text-gray-900 mb-2 line-clamp-2 cursor-pointer hover:text-blue-600"
                      onClick={() => router.push(`/post/${post.id}`)}
                    >
                      {post.title}
                    </h3>

                    {/* 창작자 */}
                    <div className="flex items-center space-x-2 mb-3">
                      <div className="w-6 h-6 bg-gray-200 rounded-full flex items-center justify-center text-xs">
                        {post.creator.profileImage ? (
                          <img
                            src={`https://gateway.pinata.cloud/ipfs/${post.creator.profileImage}`}
                            alt={post.creator.nickname}
                            className="w-6 h-6 rounded-full object-cover"
                          />
                        ) : (
                          '👤'
                        )}
                      </div>
                      <span className="text-sm text-gray-600">
                        {post.creator.displayName || post.creator.nickname}
                      </span>
                    </div>

                    {/* 가격 */}
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <div className="text-xs text-gray-500">가격</div>
                        <div className="text-lg font-bold text-gray-900">
                          {post.salePriceUSDC?.toFixed(2) || '0.00'} USDC
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs text-gray-500">조회 · 좋아요</div>
                        <div className="text-sm text-gray-700">
                          {post.viewCount} · {post.likeCount}
                        </div>
                      </div>
                    </div>

                    {/* 구매 버튼 */}
                    {isConnected ? (
                      <PurchaseButton
                        tokenId={post.tokenId}
                        price={post.salePriceUSDC || 0}
                        title={post.title}
                        onSuccess={handlePurchaseSuccess}
                      />
                    ) : (
                      <button
                        onClick={() => router.push('/auth')}
                        className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors"
                      >
                        로그인하고 구매하기
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* 더 보기 버튼 */}
            {hasMore && (
              <div className="mt-8 text-center">
                <button
                  onClick={handleLoadMore}
                  disabled={isLoading}
                  className="px-8 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-medium disabled:opacity-50"
                >
                  {isLoading ? '로딩 중...' : '더 보기'}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </WebLayout>
  );
}
