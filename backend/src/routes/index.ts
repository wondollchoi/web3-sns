/**
 * 🚏 메인 라우터
 * 
 * API 버전 관리 및 라우트 분기점
 */

import { Router } from 'express';
// import userRoutes from './users';  // Phase 1에서 일시 비활성화
// import postRoutes from './posts';     // Phase 1에서 일시 비활성화
// import revenueRoutes from './revenue'; // Phase 1에서 일시 비활성화
// import feedRoutes from './feed';       // Phase 1에서 일시 비활성화
import authRouter from './auth';         // Web3 wallet auth
import authSocialRouter from './authSocial'; // 소셜 로그인 OAuth 콜백
import smsAuthRouter from './smsAuth';   // SMS 인증 라우터
import searchRouter from './search';     // Phase 0.5: 검색 기능
import uploadRouter from './upload';     // Phase 0.5: 업로드 기능
import battlesRouter from './battles';   // Phase 0.5: 배틀 시스템
import walletRouter from './wallet';     // Phase 0.5: 지갑 시스템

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
 * 📚 API 라우트 등록
 *
 * Phase 0.5: Weekly Dance Battle MVP
 * - 인증: 소셜 로그인 + SMS
 * - 배틀: 참가, 투표, 상금
 * - 지갑: 포인트, 출금
 * - 업로드: 영상 업로드
 * - 검색: 사용자, 해시태그
 */
// router.use('/v1/users', userRoutes);  // Phase 1에서 활성화
// router.use('/v1/posts', postRoutes);     // Phase 1에서 활성화
// router.use('/v1/revenue', revenueRoutes); // Phase 2에서 활성화
// router.use('/v1/feed', feedRoutes);       // Phase 1에서 활성화

// Phase 0.5 Active Routes
router.use('/auth', authRouter);          // Web3 wallet auth (wallet sign)
router.use('/auth', authSocialRouter);    // OAuth 콜백 (kakao, naver, google, apple)
router.use('/sms', smsAuthRouter);        // SMS 인증
router.use('/battles', battlesRouter);    // Weekly Dance Battle
router.use('/wallet', walletRouter);      // Points & Withdrawal
router.use('/search', searchRouter);      // Search users & hashtags
router.use('/upload', uploadRouter);      // Video & thumbnail upload

export default router;
