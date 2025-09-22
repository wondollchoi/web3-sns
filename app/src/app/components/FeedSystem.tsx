'use client';

import { useState, useEffect } from 'react';

// 콘텐츠 타입 정의
export type ContentType = 'all' | 'video' | 'reels' | 'photo' | 'art' | 'music' | 'audio' | 'text';

// 피드 탭 정의
export type FeedTab = 'home' | 'hot' | 'premium' | 'investments' | 'following' | 'discovery';

// 게시물 인터페이스
export interface Post {
  id: string;
  title: string;
  contentType: ContentType;
  creator: string;
  price: number; // USDC
  pstPrice: number; // PST
  views: number;
  likes: number;
  qualityScore: number;
  isForSale: boolean;
  thumbnailUrl: string;
  createdAt: string;
  hotScore?: number;
  premiumScore?: number;
  isOwned?: boolean;
}

// 콘텐츠 타입 필터 컴포넌트
export function ContentTypeFilter({ 
  selected, 
  onChange 
}: { 
  selected: ContentType; 
  onChange: (type: ContentType) => void; 
}) {
  const contentTypes = [
    { id: 'all' as ContentType, label: '전체', icon: '🌐' },
    { id: 'video' as ContentType, label: '영상', icon: '📹' },
    { id: 'reels' as ContentType, label: '릴스', icon: '⚡' },
    { id: 'photo' as ContentType, label: '사진', icon: '📸' },
    { id: 'art' as ContentType, label: '그림', icon: '🎨' },
    { id: 'music' as ContentType, label: '음악', icon: '🎵' },
    { id: 'audio' as ContentType, label: '사운드', icon: '🔊' },
    { id: 'text' as ContentType, label: '글', icon: '📝' }
  ];

  return (
    <div className="flex gap-2 p-4 bg-white rounded-lg shadow-sm mb-4 overflow-x-auto">
      {contentTypes.map(type => (
        <button
          key={type.id}
          onClick={() => onChange(type.id)}
          className={`flex items-center gap-2 px-4 py-2 rounded-full whitespace-nowrap transition-all ${
            selected === type.id
              ? 'bg-purple-500 text-white shadow-md'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          <span>{type.icon}</span>
          <span className="text-sm font-medium">{type.label}</span>
        </button>
      ))}
    </div>
  );
}

// 피드 탭 네비게이션
export function FeedTabs({ 
  active, 
  onChange 
}: { 
  active: FeedTab; 
  onChange: (tab: FeedTab) => void; 
}) {
  const tabs = [
    { id: 'home' as FeedTab, label: '홈', icon: '🏠', description: '맞춤 피드' },
    { id: 'hot' as FeedTab, label: 'Hot', icon: '🔥', description: '급상승' },
    { id: 'premium' as FeedTab, label: 'Premium', icon: '💎', description: '고품질' },
    { id: 'investments' as FeedTab, label: '투자', icon: '📈', description: '내 포트폴리오' },
    { id: 'following' as FeedTab, label: '팔로잉', icon: '👥', description: '팔로우' },
    { id: 'discovery' as FeedTab, label: '탐색', icon: '🎲', description: '새로운 발견' }
  ];

  return (
    <div className="flex gap-1 p-1 bg-gray-100 rounded-lg mb-6">
      {tabs.map(tab => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={`flex-1 flex flex-col items-center gap-1 py-3 px-2 rounded-md transition-all ${
            active === tab.id
              ? 'bg-white text-purple-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          <span className="text-xl">{tab.icon}</span>
          <span className="text-xs font-medium">{tab.label}</span>
          <span className="text-xs text-gray-500">{tab.description}</span>
        </button>
      ))}
    </div>
  );
}

// 게시물 카드 컴포넌트
export function PostCard({ post }: { post: Post }) {
  const [isLiked, setIsLiked] = useState(false);

  const handleLike = () => {
    setIsLiked(!isLiked);
    // TODO: API 호출
  };

  const handleBuy = () => {
    alert(`💰 NFT 구매 시도\n가격: ${post.price} USDC (${post.pstPrice} PST)`);
    // TODO: 실제 구매 로직
  };

  const getContentTypeIcon = (type: ContentType) => {
    const icons = {
      video: '📹', reels: '⚡', photo: '📸', art: '🎨',
      music: '🎵', audio: '🔊', text: '📝', all: '🌐'
    };
    return icons[type] || '📄';
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
      
      {/* 썸네일 영역 */}
      <div className="relative h-48 bg-gradient-to-br from-purple-100 to-blue-100">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-6xl opacity-50">
            {getContentTypeIcon(post.contentType)}
          </div>
        </div>
        
        {/* 콘텐츠 타입 배지 */}
        <div className="absolute top-3 left-3">
          <span className="bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded-full">
            {getContentTypeIcon(post.contentType)} {post.contentType.toUpperCase()}
          </span>
        </div>

        {/* 소유 표시 */}
        {post.isOwned && (
          <div className="absolute top-3 right-3">
            <span className="bg-green-500 text-white text-xs px-2 py-1 rounded-full">
              💎 보유 중
            </span>
          </div>
        )}

        {/* 품질 점수 */}
        <div className="absolute bottom-3 right-3">
          <span className="bg-white bg-opacity-90 text-purple-600 text-xs px-2 py-1 rounded-full font-bold">
            🏆 {post.qualityScore}
          </span>
        </div>
      </div>

      {/* 콘텐츠 정보 */}
      <div className="p-4">
        
        {/* 제목 */}
        <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
          {post.title}
        </h3>

        {/* 창작자 */}
        <div className="flex items-center gap-2 mb-3">
          <div className="w-6 h-6 bg-gradient-to-r from-purple-400 to-blue-400 rounded-full"></div>
          <span className="text-sm text-gray-600">{post.creator}</span>
        </div>

        {/* 통계 */}
        <div className="flex items-center gap-4 text-sm text-gray-500 mb-3">
          <span className="flex items-center gap-1">
            👁️ {formatNumber(post.views)}
          </span>
          <span className="flex items-center gap-1">
            ❤️ {formatNumber(post.likes)}
          </span>
          <span className="text-xs text-gray-400">
            {new Date(post.createdAt).toLocaleDateString()}
          </span>
        </div>

        {/* 가격 정보 */}
        {post.isForSale && (
          <div className="flex items-center justify-between mb-3">
            <div>
              <div className="text-lg font-bold text-gray-900">
                {post.price} USDC
              </div>
              <div className="text-sm text-purple-600">
                {post.pstPrice} PST (5% 할인)
              </div>
            </div>
          </div>
        )}

        {/* 액션 버튼 */}
        <div className="flex gap-2">
          <button
            onClick={handleLike}
            className={`flex-1 py-2 px-4 rounded-lg transition-colors ${
              isLiked
                ? 'bg-red-100 text-red-600'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {isLiked ? '❤️' : '🤍'} 좋아요
          </button>

          {post.isForSale && !post.isOwned && (
            <button
              onClick={handleBuy}
              className="flex-1 bg-purple-500 text-white py-2 px-4 rounded-lg hover:bg-purple-600 transition-colors"
            >
              💰 구매하기
            </button>
          )}

          {post.isOwned && (
            <button
              className="flex-1 bg-green-100 text-green-600 py-2 px-4 rounded-lg"
              disabled
            >
              ✅ 소유 중
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// 피드 그리드 컴포넌트
export function FeedGrid({ 
  posts, 
  isLoading 
}: { 
  posts: Post[]; 
  isLoading: boolean; 
}) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="h-48 bg-gray-200 animate-pulse"></div>
            <div className="p-4">
              <div className="h-4 bg-gray-200 rounded animate-pulse mb-2"></div>
              <div className="h-3 bg-gray-200 rounded animate-pulse mb-3 w-2/3"></div>
              <div className="h-3 bg-gray-200 rounded animate-pulse mb-3 w-1/2"></div>
              <div className="h-8 bg-gray-200 rounded animate-pulse"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">📭</div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">게시물이 없습니다</h3>
        <p className="text-gray-600">새로운 게시물을 기다리고 있어요!</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {posts.map(post => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  );
}

// 검색 컴포넌트
export function SearchBar({ 
  onSearch 
}: { 
  onSearch: (query: string) => void; 
}) {
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(searchQuery);
  };

  return (
    <form onSubmit={handleSearch} className="mb-6">
      <div className="relative">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="🔍 게시물, 창작자, 태그 검색..."
          className="w-full py-3 px-4 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
        />
        <button
          type="submit"
          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-purple-500"
        >
          🔍
        </button>
      </div>
    </form>
  );
}
