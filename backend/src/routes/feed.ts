/**
 * 📰 피드 API 라우터
 * 
 * Web3 SNS 피드 시스템:
 * - 개인화된 게시물 추천
 * - 실시간 피드 업데이트
 * - 다양한 정렬 및 필터링
 * - 성능 최적화 (캐싱, 페이지네이션)
 * - 피드 알고리즘 (인기도, 최신성, 관련성)
 * - 해시태그 검색 및 필터링
 */

import { Router, Request, Response, NextFunction } from 'express';
const validator = require('express-validator');
const { body, param, query, validationResult } = validator;
import { prisma } from '../utils/database';

const router = Router();

/**
 * 🔍 입력 검증 미들웨어
 */
const validateWalletAddress = param('address')
  .isLength({ min: 42, max: 42 })
  .matches(/^0x[a-fA-F0-9]{40}$/)
  .withMessage('Valid Ethereum wallet address required');

const checkValidationResult = (req: Request, res: Response, next: NextFunction): void => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({
      error: {
        message: 'Validation failed',
        type: 'ValidationError',
        details: errors.array()
      }
    });
    return;
  }
  next();
};

/**
 * 📊 피드 알고리즘 유틸리티
 */
class FeedAlgorithm {
  /**
   * 게시물 품질 점수 계산
   * 
   * @param post 게시물 데이터
   * @param userAddress 사용자 주소
   * @returns 품질 점수 (0-1)
   */
  static calculateQualityScore(post: any, userAddress: string): number {
    // 1. 인기도 점수 (0-1)
    const popularityScore = this.calculatePopularityScore(post);
    
    // 2. 최신성 점수 (0-1)
    const recencyScore = this.calculateRecencyScore(post);
    
    // 3. 관련성 점수 (0-1)
    const relevanceScore = this.calculateRelevanceScore(post, userAddress);
    
    // 가중 평균 계산
    const qualityScore = (popularityScore * 0.4) + (recencyScore * 0.3) + (relevanceScore * 0.3);
    
    return Math.min(Math.max(qualityScore, 0), 1); // 0-1 범위로 제한
  }

  /**
   * 인기도 점수 계산
   */
  private static calculatePopularityScore(post: any): number {
    const views = post.view_count || 0;
    const likes = post.like_count || 0;
    const comments = post.comment_count || 0;
    const shares = post.share_count || 0;
    
    // 정규화된 점수 계산
    const totalEngagement = views + (likes * 2) + (comments * 3) + (shares * 5);
    const maxPossibleEngagement = 10000; // 최대 예상 참여도
    
    return Math.min(totalEngagement / maxPossibleEngagement, 1);
  }

  /**
   * 최신성 점수 계산
   */
  private static calculateRecencyScore(post: any): number {
    const now = new Date();
    const postDate = new Date(post.created_at);
    const hoursDiff = (now.getTime() - postDate.getTime()) / (1000 * 60 * 60);
    
    // 24시간 내: 1.0, 48시간: 0.8, 72시간: 0.6, 1주일: 0.3, 1개월: 0.1
    if (hoursDiff <= 24) return 1.0;
    if (hoursDiff <= 48) return 0.8;
    if (hoursDiff <= 72) return 0.6;
    if (hoursDiff <= 168) return 0.3; // 1주일
    if (hoursDiff <= 720) return 0.1; // 1개월
    return 0.05; // 1개월 이상
  }

  /**
   * 관련성 점수 계산
   */
  private static calculateRelevanceScore(post: any, userAddress: string): number {
    let relevanceScore = 0.5; // 기본 점수
    
    // 팔로우 관계 확인 (실제로는 별도 쿼리 필요)
    // 여기서는 간단히 구현
    if (post.creator_address === userAddress) {
      relevanceScore += 0.3; // 자신의 게시물
    }
    
    // 해시태그 매칭 (실제로는 사용자 관심사와 비교)
    if (post.hashtags && post.hashtags.length > 0) {
      relevanceScore += 0.2;
    }
    
    return Math.min(relevanceScore, 1);
  }
}

/**
 * 🔥 트렌딩 게시물 조회
 * 
 * GET /api/v1/feed/trending?period=24h&limit=20
 */
router.get('/trending',
  [
    query('period').optional().isIn(['1h', '6h', '24h', '7d']).withMessage('Period must be 1h, 6h, 24h, or 7d'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be 1-100'),
    checkValidationResult
  ],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const period = req.query.period as string || '24h';
      const limit = Math.min(parseInt(req.query.limit as string) || 20, 100);

      console.log(`🔥 Fetching trending posts for period: ${period}`);

      // 기간 계산
      const periodHours = {
        '1h': 1,
        '6h': 6,
        '24h': 24,
        '7d': 168
      }[period] || 24;

      const startTime = new Date(Date.now() - periodHours * 60 * 60 * 1000);

      // 트렌딩 게시물 조회 (최근 기간 내 인기 게시물)
      const trendingPosts = await prisma.post.findMany({
        where: {
          moderation_status: 'active',
          created_at: { gte: startTime }
        },
        include: {
          creator: {
            select: {
              wallet_address: true,
              nickname: true,
              display_name: true,
              profile_image: true,
              is_verified: true,
              is_admin: true
            }
          },
          _count: {
            select: {
              likes: true,
              comments: true
            }
          }
        },
        orderBy: [
          { like_count: 'desc' },
          { view_count: 'desc' },
          { created_at: 'desc' }
        ],
        take: limit
      });

      res.json({
        success: true,
        data: {
          period,
          timeframe: {
            start: startTime,
            end: new Date(),
            hours: periodHours
          },
          posts: trendingPosts.map(post => ({
            id: post.token_id.toString(),
            tokenId: Number(post.token_id),
            creator: {
              address: post.creator.wallet_address,
              nickname: post.creator.nickname,
              displayName: post.creator.display_name,
              profileImage: post.creator.profile_image,
              isVerified: post.creator.is_verified,
              isAdmin: post.creator.is_admin
            },
            title: post.title,
            description: post.description,
            contentType: post.content_type,
            ipfsHash: post.ipfs_hash,
            metadataUri: post.metadata_uri,
            price: post.price ? Number(post.price) : null,
            isForSale: post.is_for_sale,
            engagement: {
              viewCount: post.view_count,
              likeCount: post.like_count,
              commentCount: post.comment_count,
              shareCount: post.share_count
            },
            quality: {
              qualityScore: post.quality_score,
              engagementRate: post.engagement_rate
            },
            hashtags: post.hashtags || [],
            createdAt: post.created_at,
            trendingScore: (post.like_count * 2 + post.view_count + post.comment_count * 3) / (periodHours + 1)
          }))
        }
      });

    } catch (error) {
      console.error('❌ Error fetching trending posts:', error);
      next(error);
    }
  }
);

/**
 * 📊 피드 통계 조회
 * 
 * GET /api/v1/feed/stats
 */
router.get('/stats',
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      console.log(`📊 Fetching feed statistics`);

      const [
        totalPosts,
        activePosts,
        trendingHashtags,
        topCreators,
        engagementStats
      ] = await Promise.all([
        // 총 게시물 수
        prisma.post.count(),
        
        // 활성 게시물 수
        prisma.post.count({
          where: { moderation_status: 'active' }
        }),
        
        // 인기 해시태그 (최근 7일)
        prisma.post.findMany({
          where: {
            moderation_status: 'active',
            created_at: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
          },
          select: { hashtags: true }
        }),
        
        // 상위 크리에이터 (최근 30일)
        prisma.post.groupBy({
          by: ['creator_address'],
          where: {
            moderation_status: 'active',
            created_at: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
          },
          _count: { creator_address: true },
          orderBy: { _count: { creator_address: 'desc' } },
          take: 10
        }),
        
        // 참여도 통계
        prisma.post.aggregate({
          where: { moderation_status: 'active' },
          _sum: {
            view_count: true,
            like_count: true,
            comment_count: true,
            share_count: true
          }
        })
      ]);

      // 해시태그 분석
      const hashtagCounts: { [key: string]: number } = {};
      trendingHashtags.forEach(post => {
        if (post.hashtags) {
          post.hashtags.forEach((tag: string) => {
            hashtagCounts[tag] = (hashtagCounts[tag] || 0) + 1;
          });
        }
      });

      const topHashtags = Object.entries(hashtagCounts)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 10)
        .map(([tag, count]) => ({ tag, count }));

      res.json({
        success: true,
        data: {
          overview: {
            totalPosts,
            activePosts,
            inactivePosts: totalPosts - activePosts
          },
          engagement: {
            totalViews: engagementStats._sum.view_count || 0,
            totalLikes: engagementStats._sum.like_count || 0,
            totalComments: engagementStats._sum.comment_count || 0,
            totalShares: engagementStats._sum.share_count || 0
          },
          trending: {
            hashtags: topHashtags,
            creators: topCreators.map(creator => ({
              address: creator.creator_address,
              postCount: creator._count.creator_address
            }))
          },
          lastUpdated: new Date()
        }
      });

    } catch (error) {
      console.error('❌ Error fetching feed stats:', error);
      next(error);
    }
  }
);

/**
 * 📰 개인화된 피드 조회
 * 
 * GET /api/v1/feed/:address?page=1&limit=20&sort=recommended
 * 
 * Query Parameters:
 * - page: 페이지 번호 (기본값: 1)
 * - limit: 페이지당 게시물 수 (기본값: 20, 최대: 100)
 * - sort: 정렬 방식 ('recommended', 'latest', 'popular', 'trending')
 * - category: 카테고리 필터 ('image', 'video', 'audio', 'text')
 * - hashtag: 해시태그 필터
 */
router.get('/:address',
  [
    validateWalletAddress,
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be 1-100'),
    query('sort').optional().isIn(['recommended', 'latest', 'popular', 'trending']).withMessage('Sort must be recommended, latest, popular, or trending'),
    query('category').optional().isIn(['image', 'video', 'audio', 'text']).withMessage('Category must be image, video, audio, or text'),
    query('hashtag').optional().isString().withMessage('Hashtag must be a string'),
    checkValidationResult
  ],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { address } = req.params;
      const page = parseInt(req.query.page as string) || 1;
      const limit = Math.min(parseInt(req.query.limit as string) || 20, 100);
      const sort = req.query.sort as string || 'recommended';
      const category = req.query.category as string;
      const hashtag = req.query.hashtag as string;
      const offset = (page - 1) * limit;

      console.log(`📰 Fetching personalized feed for: ${address} (page ${page}, sort: ${sort})`);

      // 🔍 기본 쿼리 조건
      const whereConditions: any = {
        moderation_status: 'active' // 활성 게시물만
      };

      // 카테고리 필터
      if (category) {
        whereConditions.content_type = category;
      }

      // 해시태그 필터
      if (hashtag) {
        whereConditions.hashtags = {
          has: hashtag
        };
      }

      // 📊 정렬 방식에 따른 쿼리
      let orderBy: any;
      switch (sort) {
        case 'latest':
          orderBy = { created_at: 'desc' };
          break;
        case 'popular':
          orderBy = [
            { like_count: 'desc' },
            { view_count: 'desc' },
            { created_at: 'desc' }
          ];
          break;
        case 'trending':
          // 최근 24시간 내 인기 게시물
          const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
          whereConditions.created_at = { gte: oneDayAgo };
          orderBy = [
            { like_count: 'desc' },
            { view_count: 'desc' }
          ];
          break;
        case 'recommended':
        default:
          // 추천 알고리즘은 별도 처리
          orderBy = { created_at: 'desc' };
          break;
      }

      // 📝 게시물 조회
      const posts = await prisma.post.findMany({
        where: whereConditions,
        include: {
          creator: {
            select: {
              wallet_address: true,
              nickname: true,
              display_name: true,
              profile_image: true,
              is_verified: true,
              is_admin: true
            }
          },
          _count: {
            select: {
              likes: true,
              comments: true
            }
          }
        },
        orderBy,
        skip: offset,
        take: limit
      });

      // 📊 추천 알고리즘 적용
      let processedPosts = posts;
      if (sort === 'recommended') {
        processedPosts = posts.map(post => ({
          ...post,
          quality_score: FeedAlgorithm.calculateQualityScore(post, address)
        })).sort((a, b) => b.quality_score - a.quality_score);
      }

      // 📊 총 게시물 수 조회
      const totalCount = await prisma.post.count({
        where: whereConditions
      });

      // 📊 피드 메타데이터
      const feedMetadata = {
        userAddress: address,
        sortType: sort,
        filters: {
          category: category || null,
          hashtag: hashtag || null
        },
        pagination: {
          page,
          limit,
          total: totalCount,
          totalPages: Math.ceil(totalCount / limit),
          hasNext: page * limit < totalCount,
          hasPrev: page > 1
        },
        algorithm: {
          qualityScore: sort === 'recommended',
          personalized: true,
          lastUpdated: new Date()
        }
      };

      res.json({
        success: true,
        data: {
          metadata: feedMetadata,
          posts: processedPosts.map(post => ({
            id: post.token_id.toString(),
            tokenId: Number(post.token_id),
            creator: {
              address: post.creator.wallet_address,
              nickname: post.creator.nickname,
              displayName: post.creator.display_name,
              profileImage: post.creator.profile_image,
              isVerified: post.creator.is_verified,
              isAdmin: post.creator.is_admin
            },
            title: post.title,
            description: post.description,
            contentType: post.content_type,
            ipfsHash: post.ipfs_hash,
            metadataUri: post.metadata_uri,
            price: post.price ? Number(post.price) : null,
            isForSale: post.is_for_sale,
            totalSupply: post.total_supply,
            engagement: {
              viewCount: post.view_count,
              likeCount: post.like_count,
              commentCount: post.comment_count,
              shareCount: post.share_count
            },
            quality: {
              qualityScore: post.quality_score || 0,
              engagementRate: post.engagement_rate || 0
            },
            hashtags: post.hashtags || [],
            moderationStatus: post.moderation_status,
            createdAt: post.created_at,
            updatedAt: post.updated_at,
            // 추천 알고리즘 점수 (추천 정렬 시에만)
            ...(sort === 'recommended' && {
              recommendationScore: post.quality_score
            })
          }))
        }
      });

    } catch (error) {
      console.error('❌ Error fetching personalized feed:', error);
      next(error);
    }
  }
);

/**
 * 🔍 해시태그별 피드 조회
 * 
 * GET /api/v1/feed/hashtag/:hashtag?page=1&limit=20
 */
router.get('/hashtag/:hashtag',
  [
    param('hashtag').isString().isLength({ min: 1, max: 50 }).withMessage('Hashtag must be 1-50 characters'),
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be 1-100'),
    checkValidationResult
  ],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { hashtag } = req.params;
      const page = parseInt(req.query.page as string) || 1;
      const limit = Math.min(parseInt(req.query.limit as string) || 20, 100);
      const offset = (page - 1) * limit;

      console.log(`🔍 Fetching posts for hashtag: #${hashtag} (page ${page})`);

      const [posts, totalCount] = await Promise.all([
        prisma.post.findMany({
          where: {
            moderation_status: 'active',
            hashtags: {
              has: hashtag
            }
          },
          include: {
            creator: {
              select: {
                wallet_address: true,
                nickname: true,
                display_name: true,
                profile_image: true,
                is_verified: true,
                is_admin: true
              }
            },
            _count: {
              select: {
                likes: true,
                comments: true
              }
            }
          },
          orderBy: { created_at: 'desc' },
          skip: offset,
          take: limit
        }),
        prisma.post.count({
          where: {
            moderation_status: 'active',
            hashtags: {
              has: hashtag
            }
          }
        })
      ]);

      res.json({
        success: true,
        data: {
          hashtag: `#${hashtag}`,
          pagination: {
            page,
            limit,
            total: totalCount,
            totalPages: Math.ceil(totalCount / limit),
            hasNext: page * limit < totalCount,
            hasPrev: page > 1
          },
          posts: posts.map(post => ({
            id: post.token_id.toString(),
            tokenId: Number(post.token_id),
            creator: {
              address: post.creator.wallet_address,
              nickname: post.creator.nickname,
              displayName: post.creator.display_name,
              profileImage: post.creator.profile_image,
              isVerified: post.creator.is_verified,
              isAdmin: post.creator.is_admin
            },
            title: post.title,
            description: post.description,
            contentType: post.content_type,
            ipfsHash: post.ipfs_hash,
            metadataUri: post.metadata_uri,
            price: post.price ? Number(post.price) : null,
            isForSale: post.is_for_sale,
            engagement: {
              viewCount: post.view_count,
              likeCount: post.like_count,
              commentCount: post.comment_count,
              shareCount: post.share_count
            },
            quality: {
              qualityScore: post.quality_score,
              engagementRate: post.engagement_rate
            },
            hashtags: post.hashtags || [],
            createdAt: post.created_at
          }))
        }
      });

    } catch (error) {
      console.error('❌ Error fetching hashtag feed:', error);
      next(error);
    }
  }
);

/**
 * 👤 사용자별 피드 조회
 * 
 * GET /api/v1/feed/user/:address?page=1&limit=20
 */
router.get('/user/:address',
  [
    validateWalletAddress,
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be 1-100'),
    checkValidationResult
  ],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { address } = req.params;
      const page = parseInt(req.query.page as string) || 1;
      const limit = Math.min(parseInt(req.query.limit as string) || 20, 100);
      const offset = (page - 1) * limit;

      console.log(`👤 Fetching user posts for: ${address} (page ${page})`);

      const [posts, totalCount] = await Promise.all([
        prisma.post.findMany({
          where: {
            creator_address: address.toLowerCase(),
            moderation_status: 'active'
          },
          include: {
            creator: {
              select: {
                wallet_address: true,
                nickname: true,
                display_name: true,
                profile_image: true,
                is_verified: true,
                is_admin: true
              }
            },
            _count: {
              select: {
                likes: true,
                comments: true
              }
            }
          },
          orderBy: { created_at: 'desc' },
          skip: offset,
          take: limit
        }),
        prisma.post.count({
          where: {
            creator_address: address.toLowerCase(),
            moderation_status: 'active'
          }
        })
      ]);

      res.json({
        success: true,
        data: {
          userAddress: address,
          pagination: {
            page,
            limit,
            total: totalCount,
            totalPages: Math.ceil(totalCount / limit),
            hasNext: page * limit < totalCount,
            hasPrev: page > 1
          },
          posts: posts.map(post => ({
            id: post.token_id.toString(),
            tokenId: Number(post.token_id),
            creator: {
              address: post.creator.wallet_address,
              nickname: post.creator.nickname,
              displayName: post.creator.display_name,
              profileImage: post.creator.profile_image,
              isVerified: post.creator.is_verified,
              isAdmin: post.creator.is_admin
            },
            title: post.title,
            description: post.description,
            contentType: post.content_type,
            ipfsHash: post.ipfs_hash,
            metadataUri: post.metadata_uri,
            price: post.price ? Number(post.price) : null,
            isForSale: post.is_for_sale,
            engagement: {
              viewCount: post.view_count,
              likeCount: post.like_count,
              commentCount: post.comment_count,
              shareCount: post.share_count
            },
            quality: {
              qualityScore: post.quality_score,
              engagementRate: post.engagement_rate
            },
            hashtags: post.hashtags || [],
            createdAt: post.created_at
          }))
        }
      });

    } catch (error) {
      console.error('❌ Error fetching user feed:', error);
      next(error);
    }
  }
);

export default router;