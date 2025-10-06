/**
 * 🚏 메인 라우터
 * 
 * API 버전 관리 및 라우트 분기점
 */

import { Router } from 'express';
import userRoutes from './users';
import postRoutes from './posts';     // 게시물 라우터 임포트
import revenueRoutes from './revenue'; // 수익 라우터 임포트
import feedRoutes from './feed';       // 피드 라우터 임포트
import authRouter from './auth';       // 인증 라우터 임포트
import searchRouter from './search';   // 검색 라우터 임포트
import uploadRouter from './upload';   // 업로드 라우터 임포트

const router = Router();

/**
 * 🏠 API 메인 엔드포인트
 * 
 * 왜 필요한가?
 * - API 상태 확인
 * - 사용 가능한 엔드포인트 목록 제공
 * - 버전 정보 제공
 */
router.get('/', (req, res) => {
  res.json({
    message: 'Web3 SNS Backend API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    endpoints: {
      users: {
        create: 'POST /api/v1/users',
        getProfile: 'GET /api/v1/users/:address',
        updateProfile: 'PUT /api/v1/users/:address',
        follow: 'POST /api/v1/users/:address/follow',
        unfollow: 'DELETE /api/v1/users/:address/follow',
        getFollowers: 'GET /api/v1/users/:address/followers',
        getFollowing: 'GET /api/v1/users/:address/following'
      },
      posts: {
        create: 'POST /api/v1/posts',
        getPost: 'GET /api/v1/posts/:id',
        getUserPosts: 'GET /api/v1/posts/user/:address',
        search: 'GET /api/v1/posts/search?q=keyword',
        like: 'POST /api/v1/posts/:id/like',
        comment: 'POST /api/v1/posts/:id/comments',
        getComments: 'GET /api/v1/posts/:id/comments'
      },
      revenue: {
        addAdRevenue: 'POST /api/v1/revenue/ads/add',
        getAdRevenue: 'GET /api/v1/revenue/ads/:postId',
        getUserAdRevenue: 'GET /api/v1/revenue/ads/user/:address',
        exchangePSTToUSDC: 'POST /api/v1/revenue/exchange/pst-to-usdc',
        exchangeUSDCToPST: 'POST /api/v1/revenue/exchange/usdc-to-pst',
        getExchangeRate: 'GET /api/v1/revenue/exchange/rate',
        getRoyalties: 'GET /api/v1/revenue/royalties/:address',
        claimRoyalties: 'POST /api/v1/revenue/royalties/claim',
        getInvestmentAnalysis: 'GET /api/v1/revenue/investment/:postId',
        getPlatformStats: 'GET /api/v1/revenue/stats'
      },
      feed: {
        getPersonalizedFeed: 'GET /api/v1/feed/:address?sort=recommended&page=1&limit=20',
        getTrendingPosts: 'GET /api/v1/feed/trending?period=24h&limit=20',
        getHashtagFeed: 'GET /api/v1/feed/hashtag/:hashtag?page=1&limit=20',
        getUserFeed: 'GET /api/v1/feed/user/:address?page=1&limit=20',
        getFeedStats: 'GET /api/v1/feed/stats'
      }
    },
    documentation: {
      swagger: '/api/docs',
      postman: '/api/postman.json'
    }
  });
});

/**
 * 📚 API 버전 1 라우트 등록
 * 
 * 왜 버전을 나누는가?
 * - API 호환성 유지
 * - 점진적 업그레이드 지원
 * - 레거시 클라이언트 지원
 */
router.use('/v1/users', userRoutes);
router.use('/v1/posts', postRoutes);     // 게시물 라우터 연결
router.use('/v1/revenue', revenueRoutes); // 수익 라우터 연결
router.use('/v1/feed', feedRoutes);       // 피드 라우터 연결
router.use('/auth', authRouter);         // 인증 라우터 연결
router.use('/search', searchRouter);     // 검색 라우터 연결
router.use('/upload', uploadRouter);     // 업로드 라우터 연결

export default router;
