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
// import authRouter from './auth';       // Phase 1에서 일시 비활성화 (Web3 wallet auth)
import authSocialRouter from './authSocial'; // 소셜 로그인 라우터 임포트
import smsAuthRouter from './smsAuth'; // SMS 인증 라우터 임포트
// import searchRouter from './search';   // Phase 1에서 일시 비활성화
// import uploadRouter from './upload';   // Phase 1에서 일시 비활성화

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
 * 📚 API 라우트 등록 (Phase 1)
 *
 * Phase 1에서는 소셜 로그인과 SMS 인증만 활성화
 * 나머지 API는 Phase 2/3에서 점진적으로 활성화
 */
// router.use('/v1/users', userRoutes);  // Phase 1에서 일시 비활성화
// router.use('/v1/posts', postRoutes);     // Phase 1에서 일시 비활성화
// router.use('/v1/revenue', revenueRoutes); // Phase 1에서 일시 비활성화
// router.use('/v1/feed', feedRoutes);       // Phase 1에서 일시 비활성화
// router.use('/auth', authRouter);         // Phase 1에서 일시 비활성화
router.use('/auth/social', authSocialRouter); // 소셜 로그인 라우터 연결
router.use('/sms', smsAuthRouter);       // SMS 인증 라우터 연결
// router.use('/search', searchRouter);     // Phase 1에서 일시 비활성화
// router.use('/upload', uploadRouter);     // Phase 1에서 일시 비활성화

export default router;
