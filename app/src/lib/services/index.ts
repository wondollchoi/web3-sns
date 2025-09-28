/**
 * 🔗 API 서비스 통합 인덱스
 * 
 * 모든 API 서비스를 한 곳에서 관리하고 내보내는 파일
 * - 사용자 서비스
 * - 게시물 서비스  
 * - 피드 서비스
 * - 수익 서비스
 */

// 사용자 관련 서비스
export * from './userService';

// 게시물 관련 서비스
export * from './postService';

// 피드 관련 서비스
export * from './feedService';

// 수익 관련 서비스
export * from './revenueService';

// API 클라이언트 및 유틸리티
export { default as apiClient, apiUtils } from '../api';
export type { 
  ApiResponse, 
  ApiError, 
  User, 
  Post, 
  FeedResponse, 
  TrendingResponse, 
  FeedStats,
  AdRevenue,
  ExchangeRate,
  ExchangeRequest
} from '../api';
