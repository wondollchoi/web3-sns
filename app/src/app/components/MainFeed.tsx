'use client';

import { useState, useEffect } from 'react';
import { 
  ContentTypeFilter, 
  FeedTabs, 
  FeedGrid, 
  SearchBar,
  type ContentType, 
  type FeedTab, 
  type Post 
} from './FeedSystem';

// 목업 데이터 생성
const generateMockPosts = (count: number, feedType: FeedTab): Post[] => {
  const contentTypes: ContentType[] = ['video', 'reels', 'photo', 'art', 'music', 'audio', 'text'];
  const creators = ['Alice.eth', 'Bob.creator', 'Carol.artist', 'Dave.musician', 'Eve.writer'];
  const titles = [
    'AI가 그린 미래 도시의 모습',
    '블록체인으로 만드는 새로운 세상',
    '웹3 시대의 창작자 경제',
    '메타버스에서의 하루',
    'NFT 아트의 진화',
    '암호화폐 투자 전략',
    '디지털 노마드 라이프',
    '가상현실 게임 체험기'
  ];

  return Array.from({ length: count }, (_, i) => {
    const contentType = contentTypes[Math.floor(Math.random() * contentTypes.length)];
    const creator = creators[Math.floor(Math.random() * creators.length)];
    const title = titles[Math.floor(Math.random() * titles.length)];
    const views = Math.floor(Math.random() * 50000) + 100;
    const likes = Math.floor(views * 0.1 * Math.random());
    const qualityScore = Math.floor(Math.random() * 1000) + 500;
    const price = Math.floor(Math.random() * 100) + 10;
    const pstPrice = Math.floor(price * 95); // 5% 할인

    return {
      id: `post-${feedType}-${i}`,
      title: `${title} #${i + 1}`,
      contentType,
      creator,
      price,
      pstPrice,
      views,
      likes,
      qualityScore,
      isForSale: Math.random() > 0.3, // 70% 확률로 판매 중
      thumbnailUrl: '',
      createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
      isOwned: feedType === 'investments' ? Math.random() > 0.7 : false, // 투자 탭에서 30% 소유
      hotScore: feedType === 'hot' ? Math.floor(Math.random() * 1000) + 500 : undefined,
      premiumScore: feedType === 'premium' ? Math.floor(Math.random() * 1000) + 800 : undefined
    };
  });
};

export default function MainFeed() {
  const [activeTab, setActiveTab] = useState<FeedTab>('home');
  const [contentTypeFilter, setContentTypeFilter] = useState<ContentType>('all');
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // 피드 데이터 로딩
  useEffect(() => {
    loadFeedData();
  }, [activeTab, contentTypeFilter]);

  const loadFeedData = async () => {
    setIsLoading(true);
    
    // 실제 API 호출 시뮬레이션
    await new Promise(resolve => setTimeout(resolve, 800));
    
    let mockPosts = generateMockPosts(12, activeTab);
    
    // 콘텐츠 타입 필터 적용
    if (contentTypeFilter !== 'all') {
      mockPosts = mockPosts.filter(post => post.contentType === contentTypeFilter);
    }

    // 검색 쿼리 적용
    if (searchQuery) {
      mockPosts = mockPosts.filter(post => 
        post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.creator.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setPosts(mockPosts);
    setIsLoading(false);
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const getFeedDescription = () => {
    const descriptions = {
      home: '개인 맞춤 피드 - 당신의 관심사와 투자 성향을 바탕으로 선별된 콘텐츠',
      hot: '급상승 콘텐츠 - 최근 24시간 내 가장 인기 있는 게시물',
      premium: '프리미엄 품질 - 높은 품질 점수를 받은 검증된 콘텐츠',
      investments: '내 투자 포트폴리오 - 보유 중인 NFT와 관련 투자 기회',
      following: '팔로잉 피드 - 팔로우한 창작자들의 최신 게시물',
      discovery: '새로운 발견 - 당신이 아직 모르는 흥미로운 콘텐츠와 창작자'
    };
    return descriptions[activeTab];
  };

  const getTabStats = (): Record<string, number> => {
    const stats = {
      home: { total: posts.length, new: Math.floor(posts.length * 0.3) },
      hot: { trending: posts.length, rising: Math.floor(posts.length * 0.4) },
      premium: { quality: posts.length, verified: Math.floor(posts.length * 0.8) },
      investments: { owned: posts.filter(p => p.isOwned).length, opportunities: posts.filter(p => !p.isOwned && p.isForSale).length },
      following: { posts: posts.length, creators: new Set(posts.map(p => p.creator)).size },
      discovery: { new: posts.length, categories: new Set(posts.map(p => p.contentType)).size }
    };
    return stats[activeTab];
  };

  return (
    <div className="min-h-screen bg-gray-50">
      
      {/* 헤더 */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold text-gray-900">
              🌐 Web3-SNS Feed
            </h1>
            <div className="flex items-center gap-4">
              <div className="text-sm text-gray-600">
                💰 PST: <span className="font-semibold text-purple-600">1,250</span>
              </div>
              <div className="text-sm text-gray-600">
                💵 USDC: <span className="font-semibold text-green-600">500</span>
              </div>
              <button className="bg-purple-500 text-white px-4 py-2 rounded-lg hover:bg-purple-600 transition-colors">
                🦊 지갑 연결됨
              </button>
            </div>
          </div>

          {/* 검색바 */}
          <SearchBar onSearch={handleSearch} />

          {/* 콘텐츠 타입 필터 */}
          <ContentTypeFilter 
            selected={contentTypeFilter} 
            onChange={setContentTypeFilter} 
          />
        </div>
      </div>

      {/* 메인 콘텐츠 */}
      <div className="max-w-6xl mx-auto px-4 py-6">
        
        {/* 피드 탭 */}
        <FeedTabs active={activeTab} onChange={setActiveTab} />

        {/* 피드 정보 */}
        <div className="bg-white rounded-lg p-4 mb-6 border border-gray-200">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-1">
                {activeTab === 'home' && '🏠 홈 피드'}
                {activeTab === 'hot' && '🔥 Hot & Rising'}
                {activeTab === 'premium' && '💎 Premium Quality'}
                {activeTab === 'investments' && '📈 내 투자'}
                {activeTab === 'following' && '👥 팔로잉'}
                {activeTab === 'discovery' && '🎲 탐색'}
              </h2>
              <p className="text-sm text-gray-600 mb-3">
                {getFeedDescription()}
              </p>
              
              {/* 탭별 통계 */}
              <div className="flex gap-4 text-xs text-gray-500">
                {activeTab === 'home' && (
                  <>
                    <span>📊 총 {getTabStats().total || 0}개</span>
                    <span>🆕 새로운 {getTabStats().new || 0}개</span>
                  </>
                )}
                {activeTab === 'hot' && (
                  <>
                    <span>🔥 트렌딩 {getTabStats().trending || 0}개</span>
                    <span>📈 급상승 {getTabStats().rising || 0}개</span>
                  </>
                )}
                {activeTab === 'premium' && (
                  <>
                    <span>💎 고품질 {getTabStats().quality || 0}개</span>
                    <span>✅ 검증된 {getTabStats().verified || 0}개</span>
                  </>
                )}
                {activeTab === 'investments' && (
                  <>
                    <span>💎 보유 {getTabStats().owned || 0}개</span>
                    <span>💰 투자기회 {getTabStats().opportunities || 0}개</span>
                  </>
                )}
                {activeTab === 'following' && (
                  <>
                    <span>📝 게시물 {getTabStats().posts || 0}개</span>
                    <span>👤 창작자 {getTabStats().creators || 0}명</span>
                  </>
                )}
                {activeTab === 'discovery' && (
                  <>
                    <span>🆕 새로운 {getTabStats().new || 0}개</span>
                    <span>🎨 카테고리 {getTabStats().categories || 0}개</span>
                  </>
                )}
              </div>
            </div>

            {/* 필터/정렬 옵션 */}
            <div className="flex gap-2">
              <select className="text-sm border border-gray-300 rounded px-3 py-1">
                <option>최신순</option>
                <option>인기순</option>
                <option>가격순</option>
                <option>품질순</option>
              </select>
              <button className="text-sm text-purple-600 hover:text-purple-700">
                🔄 새로고침
              </button>
            </div>
          </div>
        </div>

        {/* 피드 그리드 */}
        <FeedGrid posts={posts} isLoading={isLoading} />

        {/* 더 보기 버튼 */}
        {!isLoading && posts.length > 0 && (
          <div className="text-center mt-8">
            <button 
              onClick={loadFeedData}
              className="bg-white border border-gray-300 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-50 transition-colors"
            >
              📄 더 많은 게시물 보기
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
