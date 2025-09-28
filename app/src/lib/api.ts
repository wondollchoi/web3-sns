/**
 * 🌐 API 클라이언트 설정
 * 
 * 백엔드 API와의 통신을 위한 Axios 기반 클라이언트
 * - 환경변수 기반 API URL 설정
 * - 자동 에러 핸들링
 * - 타입 안전성 보장
 * - 요청/응답 인터셉터
 */

import axios, { AxiosInstance, AxiosResponse, AxiosError } from 'axios';

// 환경변수에서 API URL 가져오기
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

/**
 * API 클라이언트 인스턴스 생성
 */
const apiClient: AxiosInstance = axios.create({
  baseURL: `${API_BASE_URL}/api/v1`,
  timeout: 10000,
  withCredentials: true,  // 이 줄 추가
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * 요청 인터셉터 - 요청 전 로깅 및 인증 토큰 추가
 */
apiClient.interceptors.request.use(
  (config) => {
    console.log(`🌐 API Request: ${config.method?.toUpperCase()} ${config.url}`);
    
    // 향후 인증 토큰 추가 시 사용s
    // const token = localStorage.getItem('authToken');
    // if (token) {
    //   config.headers.Authorization = `Bearer ${token}`;
    // }
    
    return config;
  },
  (error) => {
    console.error('❌ Request Error:', error);
    return Promise.reject(error);
  }
);

/**
 * 응답 인터셉터 - 응답 후 로깅 및 에러 처리
 */
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    console.log(`✅ API Response: ${response.status} ${response.config.url}`);
    return response;
  },
  (error: AxiosError) => {
    console.error('❌ API Error:', {
      status: error.response?.status,
      statusText: error.response?.statusText,
      url: error.config?.url,
      data: error.response?.data,
    });
    
    // 에러 타입별 처리
    const status = error.response?.status;
    if (status === 401) {
      // 인증 에러 - 로그인 페이지로 리다이렉트
      console.warn('🔐 Authentication required');
    } else if (status === 403) {
      // 권한 에러
      console.warn('🚫 Access forbidden');
    } else if (status && status >= 500) {
      // 서버 에러
      console.error('🔥 Server error');
    }
    
    return Promise.reject(error);
  }
);

/**
 * API 응답 타입 정의
 */
export interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  error?: {
    message: string;
    type: string;
    details?: any[];
  };
}

/**
 * API 에러 타입 정의
 */
export interface ApiError {
  message: string;
  type: string;
  details?: any[];
  status?: number;
}

/**
 * 사용자 관련 API 타입
 */
export interface User {
  walletAddress: string;  // wallet_address → walletAddress
  nickname: string;
  displayName?: string;   // display_name → displayName
  bio?: string;
  profileImage?: string;  // profile_image → profileImage
  coverImage?: string;    // cover_image → coverImage
  isVerified: boolean;    // is_verified → isVerified
  isAdmin: boolean;       // is_admin → isAdmin
  reputation: number;
  followersCount: number; // followers_count → followersCount
  followingCount: number; // following_count → followingCount
  postsCount: number;     // posts_count → postsCount
  isPublic: boolean;      // is_public → isPublic
  allowDm: boolean;       // allow_dm → allowDm
  createdAt: string;      // created_at → createdAt
  updatedAt: string;      // updated_at → updatedAt
  lastActiveAt: string;   // last_active_at → lastActiveAt
}

export interface CreateUserRequest {
  walletAddress: string;
  nickname: string;
  displayName?: string;
  bio?: string;
  profileImage?: string;
  coverImage?: string;
}

export interface UpdateUserRequest {
  nickname?: string;
  displayName?: string;
  bio?: string;
  profileImage?: string;
  coverImage?: string;
  isPublic?: boolean;
  allowDm?: boolean;
}

/**
 * 게시물 관련 API 타입
 */
export interface Post {
  id: string;
  tokenId: number;
  creator: {
    address: string;
    nickname: string;
    displayName?: string;
    profileImage?: string;
    isVerified: boolean;
    isAdmin: boolean;
  };
  title: string;
  description?: string;
  contentType: string;
  ipfsHash: string;
  metadataUri: string;
  price?: number;
  isForSale: boolean;
  totalSupply: number;
  engagement: {
    viewCount: number;
    likeCount: number;
    commentCount: number;
    shareCount: number;
  };
  quality: {
    qualityScore: number;
    engagementRate: number;
  };
  hashtags: string[];
  moderationStatus: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePostRequest {
  tokenId?: number;
  creatorAddress: string;
  title: string;
  description?: string;
  content: string;
  contentType?: string;
  ipfsHash?: string;
  mediaUrl?: string;
  metadataUri?: string;
  metadataUrl?: string;
  hashtags?: string[];
  isForSale?: boolean;
  price?: number;
  salePriceUSDC?: number;
}

/**
 * 피드 관련 API 타입
 */
export interface FeedMetadata {
  userAddress: string;
  sortType: string;
  filters: {
    category?: string;
    hashtag?: string;
  };
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
  algorithm: {
    qualityScore: boolean;
    personalized: boolean;
    lastUpdated: string;
  };
}

export interface FeedResponse {
  metadata: FeedMetadata;
  posts: Post[];
}

export interface TrendingResponse {
  period: string;
  timeframe: {
    start: string;
    end: string;
    hours: number;
  };
  posts: (Post & { trendingScore: number })[];
}

export interface FeedStats {
  overview: {
    totalPosts: number;
    activePosts: number;
    inactivePosts: number;
  };
  engagement: {
    totalViews: number;
    totalLikes: number;
    totalComments: number;
    totalShares: number;
  };
  trending: {
    hashtags: { tag: string; count: number }[];
    creators: { address: string; postCount: number }[];
  };
  lastUpdated: string;
}

/**
 * 수익 관련 API 타입
 */
export interface AdRevenue {
  id: string;
  postId: number;
  creatorAddress: string;
  ownerAddress: string;
  totalRevenuePST: number;
  revenueUSDC: number;
  distribution: {
    creatorSharePST: number;
    ownerSharePST: number;
    networkSharePST: number;
  };
  bonuses: {
    cpmRate: number;
    engagementBonus: number;
    qualityBonus: number;
  };
  claimStatus: {
    creatorClaimed: boolean;
    ownerClaimed: boolean;
    networkClaimed: boolean;
  };
  createdAt: string;
}

export interface ExchangeRate {
  pstPerUSDC: number;
  usdcPerPST: number;
  exchangeFeeRate: number;
  lastUpdated: string;
}

export interface ExchangeRequest {
  userAddress: string;
  amount: number;
  fromToken: 'PST' | 'USDC';
  toToken: 'PST' | 'USDC';
}

/**
 * API 클라이언트 내보내기
 */
export default apiClient;

/**
 * 유틸리티 함수들
 */
export const apiUtils = {
  /**
   * 에러 메시지 추출
   */
  getErrorMessage: (error: any): string => {
    if (error.response?.data?.error?.message) {
      return error.response.data.error.message;
    }
    if (error.message) {
      return error.message;
    }
    return '알 수 없는 오류가 발생했습니다.';
  },

  /**
   * API 응답 데이터 추출
   */
  extractData: <T>(response: AxiosResponse<ApiResponse<T>>): T => {
    return response.data.data;
  },

  /**
   * 해시태그 배열을 문자열로 변환
   */
  hashtagsToString: (hashtags: string[]): string => {
    return hashtags.map(tag => `#${tag}`).join(' ');
  },

  /**
   * 문자열에서 해시태그 추출
   */
  extractHashtags: (text: string): string[] => {
    const hashtagRegex = /#[\w가-힣]+/g;
    return text.match(hashtagRegex)?.map(tag => tag.slice(1)) || [];
  },

  /**
   * 가격을 USDC로 변환 (wei → USDC)
   */
  weiToUSDC: (wei: number): number => {
    return wei / 1e18;
  },

  /**
   * USDC를 wei로 변환 (USDC → wei)
   */
  usdcToWei: (usdc: number): number => {
    return Math.floor(usdc * 1e18);
  },
};