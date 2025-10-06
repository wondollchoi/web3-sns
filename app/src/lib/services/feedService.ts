/**
 * 📰 피드 API 서비스
 * 
 * 백엔드 피드 API와의 통신을 담당하는 서비스
 * - 개인화된 피드
 * - 트렌딩 게시물
 * - 해시태그 피드
 * - 피드 통계
 */

import apiClient, { ApiResponse, FeedResponse, TrendingResponse, FeedStats, Post } from '../api';
import { PostListResponse } from './postService';

export interface PersonalizedFeedParams {
  address: string;
  page?: number;
  limit?: number;
  sort?: 'recommended' | 'latest' | 'popular' | 'trending';
  category?: 'image' | 'video' | 'audio' | 'text';
  hashtag?: string;
}

export interface TrendingFeedParams {
  period?: '1h' | '6h' | '24h' | '7d';
  limit?: number;
}

export interface HashtagFeedParams {
  hashtag: string;
  page?: number;
  limit?: number;
}

export interface UserFeedParams {
  address: string;
  page?: number;
  limit?: number;
}

/**
 * 개인화된 피드 조회
 */
export const getPersonalizedFeed = async (params: PersonalizedFeedParams): Promise<FeedResponse> => {
  try {
    const { address, page = 1, limit = 20, sort = 'recommended', category, hashtag } = params;
    
    const response = await apiClient.get<ApiResponse<FeedResponse>>(`/feed/${address}`, {
      params: {
        page,
        limit,
        sort,
        category,
        hashtag
      }
    });
    
    return response.data.data;
  } catch (error) {
    console.error('❌ Error fetching personalized feed:', error);
    throw error;
  }
};

/**
 * 트렌딩 게시물 조회
 */
export const getTrendingPosts = async (params: TrendingFeedParams = {}): Promise<TrendingResponse> => {
  try {
    const { period = '24h', limit = 20 } = params;
    
    const response = await apiClient.get<ApiResponse<TrendingResponse>>('/feed/trending', {
      params: {
        period,
        limit
      }
    });
    
    return response.data.data;
  } catch (error) {
    console.error('❌ Error fetching trending posts:', error);
    throw error;
  }
};

/**
 * 해시태그별 피드 조회
 */
export const getHashtagFeed = async (params: HashtagFeedParams): Promise<{
  hashtag: string;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
  posts: Post[];
}> => {
  try {
    const { hashtag, page = 1, limit = 20 } = params;
    
    const response = await apiClient.get<ApiResponse<{
      hashtag: string;
      pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
        hasNext: boolean;
        hasPrev: boolean;
      };
      posts: Post[];
    }>>(`/feed/hashtag/${hashtag}`, {
      params: {
        page,
        limit
      }
    });
    
    return response.data.data;
  } catch (error) {
    console.error('❌ Error fetching hashtag feed:', error);
    throw error;
  }
};

/**
 * 사용자별 피드 조회
 */
export const getUserFeed = async (params: UserFeedParams): Promise<{
  userAddress: string;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
  posts: Post[];
}> => {
  try {
    const { address, page = 1, limit = 20 } = params;
    
    const response = await apiClient.get<ApiResponse<{
      userAddress: string;
      pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
        hasNext: boolean;
        hasPrev: boolean;
      };
      posts: Post[];
    }>>(`/feed/user/${address}`, {
      params: {
        page,
        limit
      }
    });
    
    return response.data.data;
  } catch (error) {
    console.error('❌ Error fetching user feed:', error);
    throw error;
  }
};

/**
 * 피드 통계 조회
 */
export const getFeedStats = async (): Promise<FeedStats> => {
  try {
    const response = await apiClient.get<ApiResponse<FeedStats>>('/feed/stats');
    return response.data.data;
  } catch (error) {
    console.error('❌ Error fetching feed stats:', error);
    throw error;
  }
};

/**
 * 추천 게시물 조회 (간편 버전)
 */
export const getRecommendedPosts = async (userAddress: string, limit: number = 20): Promise<Post[]> => {
  try {
    const feed = await getPersonalizedFeed({
      address: userAddress,
      limit,
      sort: 'recommended'
    });
    
    return feed.posts;
  } catch (error) {
    console.error('❌ Error fetching recommended posts:', error);
    throw error;
  }
};

/**
 * 최신 게시물 조회 (공개 피드용)
 */
export const getLatestFeedPosts = async (limit: number = 20): Promise<Post[]> => {
  try {
    console.log('🔍 getLatestFeedPosts called with limit:', limit);
    console.log('🔍 API base URL:', apiClient.defaults.baseURL);
    
    // 기본 Posts API 사용 (트렌딩 피드가 비어있을 때 대체)
    const response = await apiClient.get<ApiResponse<PostListResponse>>('/posts', {
      params: { page: 1, limit }
    });
    
    console.log('✅ getLatestFeedPosts response:', response.status, response.data.success);
    return response.data.data.posts;
  } catch (error) {
    console.error('❌ Error fetching latest posts:', error);
    console.error('❌ Error details:', {
      message: (error as any)?.message,
      status: (error as any)?.response?.status,
      statusText: (error as any)?.response?.statusText,
      data: (error as any)?.response?.data
    });
    throw error;
  }
};

/**
 * 인기 게시물 조회 (공개 피드용)
 */
export const getPopularFeedPosts = async (limit: number = 20): Promise<Post[]> => {
  try {
    console.log('🔍 getPopularFeedPosts called with limit:', limit);
    console.log('🔍 API base URL:', apiClient.defaults.baseURL);
    
    // 기본 Posts API 사용 (트렌딩 피드가 비어있을 때 대체)
    const response = await apiClient.get<ApiResponse<PostListResponse>>('/posts', {
      params: { page: 1, limit }
    });
    
    console.log('✅ getPopularFeedPosts response:', response.status, response.data.success);
    
    // 인기순으로 정렬 (좋아요 + 댓글 수)
    const sortedPosts = response.data.data.posts.sort((a: Post, b: Post) => {
      const scoreA = (a.engagement?.likeCount || 0) + (a.engagement?.commentCount || 0);
      const scoreB = (b.engagement?.likeCount || 0) + (b.engagement?.commentCount || 0);
      return scoreB - scoreA;
    });
    
    return sortedPosts;
  } catch (error) {
    console.error('❌ Error fetching popular posts:', error);
    console.error('❌ Error details:', {
      message: (error as any)?.message,
      status: (error as any)?.response?.status,
      statusText: (error as any)?.response?.statusText,
      data: (error as any)?.response?.data
    });
    throw error;
  }
};

/**
 * 카테고리별 게시물 조회
 */
export const getFeedPostsByCategory = async (
  userAddress: string, 
  category: 'image' | 'video' | 'audio' | 'text', 
  limit: number = 20
): Promise<Post[]> => {
  try {
    const feed = await getPersonalizedFeed({
      address: userAddress,
      limit,
      category
    });
    
    return feed.posts;
  } catch (error) {
    console.error('❌ Error fetching posts by category:', error);
    throw error;
  }
};

/**
 * 해시태그 검색 제안
 */
export const getHashtagSuggestions = async (query: string): Promise<string[]> => {
  try {
    // 현재는 피드 통계에서 인기 해시태그를 가져옴
    // 향후 별도 API가 구현되면 교체
    const stats = await getFeedStats();
    const popularHashtags = stats.trending.hashtags.map(item => item.tag);
    
    // 쿼리와 매칭되는 해시태그 필터링
    return popularHashtags.filter(tag => 
      tag.toLowerCase().includes(query.toLowerCase())
    );
  } catch (error) {
    console.error('❌ Error fetching hashtag suggestions:', error);
    return [];
  }
};

/**
 * 인기 해시태그 조회
 */
export const getPopularHashtags = async (limit: number = 10): Promise<{ tag: string; count: number }[]> => {
  try {
    const stats = await getFeedStats();
    return stats.trending.hashtags.slice(0, limit);
  } catch (error) {
    console.error('❌ Error fetching popular hashtags:', error);
    return [];
  }
};

/**
 * 피드 새로고침 (캐시 무효화)
 */
export const refreshFeed = async (userAddress: string, sort: string = 'recommended'): Promise<Post[]> => {
  try {
    // 캐시를 무효화하기 위해 새로운 요청
    const feed = await getPersonalizedFeed({
      address: userAddress,
      sort: sort as any,
      limit: 20
    });
    
    return feed.posts;
  } catch (error) {
    console.error('❌ Error refreshing feed:', error);
    throw error;
  }
};

/**
 * 무한 스크롤을 위한 다음 페이지 로드
 */
export const loadMorePosts = async (
  userAddress: string, 
  currentPage: number, 
  sort: string = 'recommended'
): Promise<Post[]> => {
  try {
    const feed = await getPersonalizedFeed({
      address: userAddress,
      page: currentPage + 1,
      sort: sort as any,
      limit: 20
    });
    
    return feed.posts;
  } catch (error) {
    console.error('❌ Error loading more posts:', error);
    throw error;
  }
};
