"use client";

/**
 * 🔍 검색 페이지
 * 
 * 게시물, 사용자, 해시태그 검색 기능
 * - 실시간 검색
 * - 필터링 옵션
 * - 검색 결과 표시
 */

import { useState, useEffect } from 'react';
import { searchPosts, searchUsers } from '@/lib/services';
import { useAuth } from '@/hooks/useAuth';
import BottomNavigation from '@/components/BottomNavigation';

type SearchTab = 'posts' | 'users' | 'hashtags';

export default function SearchPage() {
  const { isLoggedIn } = useAuth();
  const [activeTab, setActiveTab] = useState<SearchTab>('posts');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;

    setIsLoading(true);
    setHasSearched(true);

    try {
      let results = [];
      
      switch (activeTab) {
        case 'posts':
          const postsResponse = await searchPosts(searchQuery);
          results = Array.isArray(postsResponse) ? postsResponse : (postsResponse.posts || []);
          break;
        case 'users':
          const usersResponse = await searchUsers(searchQuery);
          results = Array.isArray(usersResponse) ? usersResponse : (usersResponse.users || []);
          break;
        case 'hashtags':
          // TODO: 해시태그 검색 구현
          results = [];
          break;
      }

      setSearchResults(results);
    } catch (error) {
      console.error('❌ Search error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* 헤더 */}
      <div className="bg-white border-b border-gray-200 p-4">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">🔍 검색</h1>
        
        {/* 검색 입력 */}
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="게시물, 사용자, 해시태그 검색..."
            className="w-full px-4 py-3 pl-10 pr-12 bg-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
            🔍
          </div>
          <button
            onClick={handleSearch}
            disabled={isLoading}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 px-3 py-1 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
          >
            {isLoading ? '검색중...' : '검색'}
          </button>
        </div>
      </div>

      {/* 탭 네비게이션 */}
      <div className="bg-white border-b border-gray-200">
        <div className="flex">
          {[
            { id: 'posts', label: '게시물', icon: '📝' },
            { id: 'users', label: '사용자', icon: '👤' },
            { id: 'hashtags', label: '해시태그', icon: '🏷️' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as SearchTab)}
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

      {/* 검색 결과 */}
      <div className="p-4">
        {!hasSearched ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">검색어를 입력하세요</h3>
            <p className="text-gray-500">게시물, 사용자, 해시태그를 검색할 수 있습니다</p>
          </div>
        ) : isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="text-gray-500 mt-2">검색 중...</p>
          </div>
        ) : searchResults.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">😔</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">검색 결과가 없습니다</h3>
            <p className="text-gray-500">다른 검색어를 시도해보세요</p>
          </div>
        ) : (
          <div className="space-y-4">
            {searchResults.map((result, index) => (
              <div key={index} className="bg-white rounded-lg shadow-sm p-4 border">
                {activeTab === 'posts' ? (
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">{result.title}</h3>
                    <p className="text-gray-600 text-sm mb-2">{result.description}</p>
                    <div className="flex items-center text-xs text-gray-500">
                      <span>👤 {result.creatorAddress?.slice(0, 6)}...{result.creatorAddress?.slice(-4)}</span>
                      <span className="ml-4">📅 {new Date(result.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ) : activeTab === 'users' ? (
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
                      {result.profileImage ? (
                        <img 
                          src={`https://ipfs.io/ipfs/${result.profileImage}`}
                          alt={result.nickname}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                      ) : (
                        <span className="text-lg">👤</span>
                      )}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{result.displayName || result.nickname}</h3>
                      <p className="text-gray-600 text-sm">@{result.nickname}</p>
                      {result.bio && (
                        <p className="text-gray-500 text-xs mt-1">{result.bio}</p>
                      )}
                    </div>
                  </div>
                ) : (
                  <div>
                    <h3 className="font-semibold text-gray-900">#{result}</h3>
                    <p className="text-gray-600 text-sm">해시태그 관련 게시물</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 📱 하단 네비게이션 */}
      <BottomNavigation />
    </div>
  );
}
