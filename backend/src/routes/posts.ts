/**
 * 📝 게시물 API 라우터
 * 
 * Web3 SNS 게시물 관리:
 * - 게시물 CRUD (생성/조회/수정/삭제)
 * - IPFS 메타데이터 연동
 * - 상호작용 (좋아요/댓글/조회수)
 * - 검색 및 필터링
 * - 블록체인 상태 추적
 */

import { Router, Request, Response, NextFunction } from 'express';
const validator = require('express-validator');
const { body, param, query, validationResult } = validator;
import { prisma } from '../utils/database';

const router = Router();

/**
 * 🔍 입력 검증 미들웨어
 */
const validatePostId = param('id')
  .isString()
  .isLength({ min: 1, max: 50 })
  .withMessage('Valid post ID required');

const validateWalletAddress = param('address')
  .isLength({ min: 42, max: 42 })
  .matches(/^0x[a-fA-F0-9]{40}$/)
  .withMessage('Valid Ethereum wallet address required');

const validatePostInput = [
  body('title')
    .isLength({ min: 1, max: 200 })
    .withMessage('Title must be 1-200 characters'),
  
  body('content')
    .isLength({ min: 1, max: 10000 })
    .withMessage('Content must be 1-10000 characters'),
  
  body('mediaUrl')
    .optional()
    .isString()
    .withMessage('Media URL must be a string (IPFS hash)'),
  
  body('metadataUrl')
    .optional()
    .isString()
    .withMessage('Metadata URL must be a string (IPFS hash)'),
  
  body('isForSale')
    .optional()
    .isBoolean()
    .withMessage('isForSale must be a boolean'),
  
  body('salePriceUSDC')
    .optional()
    .isNumeric()
    .withMessage('Sale price must be a number')
];

const validateCommentInput = [
  body('content')
    .isLength({ min: 1, max: 1000 })
    .withMessage('Comment must be 1-1000 characters'),
  
  body('parentId')
    .optional()
    .isString()
    .withMessage('Parent comment ID must be a string')
];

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
 * 📝 게시물 생성
 * 
 * POST /api/v1/posts
 */
router.post('/',
  [
    body('creatorAddress')
      .isLength({ min: 42, max: 42 })
      .matches(/^0x[a-fA-F0-9]{40}$/)
      .withMessage('Valid creator wallet address required'),
    ...validatePostInput,
    checkValidationResult
  ],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const {
        tokenId,
        creatorAddress,
        title,
        description,
        content,
        contentType,
        ipfsHash,
        mediaUrl,
        metadataUri,
        metadataUrl,
        isForSale = false,
        price,
        salePriceUSDC,
        hashtags = []
      } = req.body;
      
      console.log(`📝 Creating post: ${title} by ${creatorAddress}`, {
        tokenId,
        ipfsHash,
        metadataUri,
        hashtags
      });

      // 🔍 실제 tokenId 검증 (필수)
      if (!tokenId || typeof tokenId !== 'number') {
        res.status(400).json({
          success: false,
          error: {
            message: 'Valid tokenId is required',
            type: 'ValidationError'
          }
        });
        return;
      }

      // 🔍 중복 tokenId 체크
      const existingPost = await prisma.post.findUnique({
        where: { token_id: BigInt(tokenId) }
      });

      if (existingPost) {
        res.status(409).json({
          success: false,
          error: {
            message: `Post with tokenId ${tokenId} already exists`,
            type: 'ConflictError'
          }
        });
        return;
      }

      // 📝 게시물 생성 (실제 데이터)
      const post = await prisma.post.create({
        data: {
          token_id: BigInt(tokenId), // 실제 컨트랙트 tokenId
          creator_address: creatorAddress.toLowerCase(),
          current_owner: creatorAddress.toLowerCase(),
          title,
          description: description || content || '',
          content_type: contentType || 'text',
          ipfs_hash: ipfsHash || mediaUrl || '',
          metadata_uri: metadataUri || metadataUrl || '',
          is_for_sale: isForSale,
          price: price ? Math.floor(parseFloat(price.toString()) * 1e18) : 
                 salePriceUSDC ? Math.floor(parseFloat(salePriceUSDC.toString()) * 1e18) : 
                 5.00000000, // 기본 가격 5 PST
          hashtags: hashtags,
          view_count: 0,
          like_count: 0,
          comment_count: 0,
          created_at: new Date(),
          updated_at: new Date()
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
          }
        }
      });

      // 📊 사용자 게시물 카운트 증가
      await prisma.user.update({
        where: { wallet_address: creatorAddress.toLowerCase() },
        data: { posts_count: { increment: 1 } }
      });

      console.log(`✅ Post created successfully: ${post.token_id}`);

      res.status(201).json({
        success: true,
        data: {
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
          content: post.description,
          mediaUrl: post.ipfs_hash,
          metadataUrl: post.metadata_uri,
          hashtags: [], // TODO: 해시태그 필드 추가 필요
          isForSale: post.is_for_sale,
          salePriceUSDC: post.price ? Number(post.price) / 1e18 : null,
          salePricePST: null, // TODO: PST 가격 필드 추가 필요
          viewCount: post.view_count,
          likeCount: post.like_count,
          commentCount: post.comment_count,
          createdAt: post.created_at,
          updatedAt: post.updated_at
        }
      });

    } catch (error: any) {
      console.error('❌ Error creating post:', error);
      
      if (error.code === 'P2002') {
        res.status(409).json({
          error: {
            message: 'Post with this data already exists',
            type: 'ConflictError'
          }
        });
        return;
      }
      
      next(error);
    }
  }
);

/**
 * 📋 전체 게시물 목록 조회
 * 
 * GET /api/v1/posts
 */
router.get('/',
  [
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be a positive integer'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('Limit must be between 1 and 100'),
    checkValidationResult
  ],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      console.log('🔍 GET /posts API called with query:', req.query);
      
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const skip = (page - 1) * limit;

      console.log(`📋 Fetching posts list - page: ${page}, limit: ${limit}, skip: ${skip}`);

      // 전체 게시물 수 조회
      const totalPosts = await prisma.post.count();

      // 게시물 목록 조회 (최신순)
      const posts = await prisma.post.findMany({
        skip,
        take: limit,
        orderBy: {
          created_at: 'desc'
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
        }
      });

      console.log(`📋 Found ${posts.length} posts out of ${totalPosts} total`);

      res.json({
        success: true,
        data: {
          posts: posts.map(post => ({
            id: post.token_id.toString(),
            tokenId: Number(post.token_id),
            creatorAddress: post.creator_address,
            currentOwner: post.current_owner,
            creator: {
              address: post.creator.wallet_address,
              nickname: post.creator.nickname,
              displayName: post.creator.display_name,
              profileImage: post.creator.profile_image,
              isVerified: post.creator.is_verified,
              isAdmin: post.creator.is_admin
            },
            title: post.title,
            content: post.description,
            description: post.description,
            ipfsHash: post.ipfs_hash,
            mediaUrl: post.ipfs_hash,
            metadataUrl: post.metadata_uri,
            metadataUri: post.metadata_uri,
            contentType: post.content_type,
            hashtags: post.hashtags || [],
            isForSale: post.is_for_sale,
            price: post.price ? Number(post.price) : null,
            salePriceUSDC: post.price ? Number(post.price) / 1e18 : null,
            salePricePST: null,
            viewCount: post.view_count,
            likeCount: post._count.likes,
            commentCount: post._count.comments,
            createdAt: post.created_at,
            updatedAt: post.updated_at
          })),
          pagination: {
            page,
            limit,
            total: totalPosts,
            totalPages: Math.ceil(totalPosts / limit),
            hasNext: skip + limit < totalPosts,
            hasPrev: page > 1
          }
        }
      });
    } catch (error) {
      console.error('❌ Error fetching posts:', error);
      console.error('❌ Error stack:', (error as Error).stack);
      res.status(500).json({
        success: false,
        error: {
          message: 'Internal server error while fetching posts',
          type: 'DatabaseError',
          details: process.env.NODE_ENV === 'development' ? (error as Error).message : undefined
        }
      });
    }
  }
);

/**
 * 📖 게시물 조회
 * 
 * GET /api/v1/posts/:id
 */
router.get('/:id',
  [validatePostId, checkValidationResult],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      
      console.log(`📖 Fetching post: ${id}`);

      const post = await prisma.post.findUnique({
        where: { token_id: parseInt(id) },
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
        }
      });

      if (!post) {
        res.status(404).json({
          error: {
            message: 'Post not found',
            type: 'NotFoundError'
          }
        });
        return;
      }

      // 📊 조회수 증가 (비동기)
      prisma.post.update({
        where: { token_id: parseInt(id) },
        data: { view_count: { increment: 1 } }
      }).catch(err => console.error('View count update error:', err));

      res.json({
        success: true,
        data: {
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
          content: post.description,
          mediaUrl: post.ipfs_hash,
          metadataUrl: post.metadata_uri,
          hashtags: [], // TODO: 해시태그 필드 추가 필요
          isForSale: post.is_for_sale,
          salePriceUSDC: post.price ? Number(post.price) / 1e18 : null,
          salePricePST: null, // TODO: PST 가격 필드 추가 필요
          viewCount: post.view_count + 1, // 조회수 +1 표시
          likeCount: post._count.likes,
          commentCount: post._count.comments,
          createdAt: post.created_at,
          updatedAt: post.updated_at
        }
      });

    } catch (error) {
      console.error('❌ Error fetching post:', error);
      next(error);
    }
  }
);

/**
 * 👤 사용자 게시물 목록 조회
 * 
 * GET /api/v1/posts/user/:address?page=1&limit=20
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

      console.log(`👤 Fetching posts by user: ${address} (page ${page})`);

      const [posts, totalCount] = await Promise.all([
        prisma.post.findMany({
          where: {
            creator_address: address.toLowerCase()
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
          skip: offset,
          take: limit,
          orderBy: {
            created_at: 'desc'
          }
        }),
        prisma.post.count({
          where: {
            creator_address: address.toLowerCase()
          }
        })
      ]);

      res.json({
        success: true,
        data: {
          posts: posts.map(post => ({
            id: post.token_id.toString(),
            tokenId: Number(post.token_id),
            creatorAddress: post.creator_address,
            currentOwner: post.current_owner,
            creator: {
              address: post.creator.wallet_address,
              nickname: post.creator.nickname,
              displayName: post.creator.display_name,
              profileImage: post.creator.profile_image,
              isVerified: post.creator.is_verified,
              isAdmin: post.creator.is_admin
            },
            title: post.title,
            content: post.description,
            description: post.description,
            ipfsHash: post.ipfs_hash,
            mediaUrl: post.ipfs_hash,
            metadataUrl: post.metadata_uri,
            metadataUri: post.metadata_uri,
            contentType: post.content_type,
            hashtags: post.hashtags || [],
            isForSale: post.is_for_sale,
            price: post.price ? Number(post.price) : null,
            salePriceUSDC: post.price ? Number(post.price) / 1e18 : null,
            salePricePST: null, // TODO: PST 가격 필드 추가 필요
            viewCount: post.view_count,
            likeCount: post._count.likes,
            commentCount: post._count.comments,
            createdAt: post.created_at,
            updatedAt: post.updated_at
          })),
          pagination: {
            page,
            limit,
            total: totalCount,
            totalPages: Math.ceil(totalCount / limit),
            hasNext: page * limit < totalCount,
            hasPrev: page > 1
          }
        }
      });

    } catch (error) {
      console.error('❌ Error fetching user posts:', error);
      next(error);
    }
  }
);

/**
 * 🔍 게시물 검색
 * 
 * GET /api/v1/posts/search?q=keyword&page=1&limit=20
 */
router.get('/search',
  [
    query('q').isLength({ min: 1, max: 100 }).withMessage('Search query required (1-100 characters)'),
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be 1-100'),
    checkValidationResult
  ],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { q } = req.query;
      const page = parseInt(req.query.page as string) || 1;
      const limit = Math.min(parseInt(req.query.limit as string) || 20, 100);
      const offset = (page - 1) * limit;

      console.log(`🔍 Searching posts: "${q}" (page ${page})`);

      const searchQuery = `%${q}%`;

      const [posts, totalCount] = await Promise.all([
        prisma.post.findMany({
          where: {
            OR: [
              { title: { contains: searchQuery, mode: 'insensitive' } },
              { description: { contains: searchQuery, mode: 'insensitive' } }
            ]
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
          skip: offset,
          take: limit,
          orderBy: [
            { view_count: 'desc' },
            { created_at: 'desc' }
          ]
        }),
        prisma.post.count({
          where: {
            OR: [
              { title: { contains: searchQuery, mode: 'insensitive' } },
              { description: { contains: searchQuery, mode: 'insensitive' } }
            ]
          }
        })
      ]);

      res.json({
        success: true,
        data: {
          query: q,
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
            content: post.description,
            mediaUrl: post.ipfs_hash,
            metadataUrl: post.metadata_uri,
            hashtags: [], // TODO: 해시태그 필드 추가 필요
            isForSale: post.is_for_sale,
            salePriceUSDC: post.price ? Number(post.price) / 1e18 : null,
            salePricePST: null, // TODO: PST 가격 필드 추가 필요
            viewCount: post.view_count,
            likeCount: post._count.likes,
            commentCount: post._count.comments,
            createdAt: post.created_at,
            updatedAt: post.updated_at
          })),
          pagination: {
            page,
            limit,
            total: totalCount,
            totalPages: Math.ceil(totalCount / limit),
            hasNext: page * limit < totalCount,
            hasPrev: page > 1
          }
        }
      });

    } catch (error) {
      console.error('❌ Error searching posts:', error);
      next(error);
    }
  }
);

/**
 * ❤️ 게시물 좋아요
 * 
 * POST /api/v1/posts/:id/like
 */
router.post('/:id/like',
  [
    validatePostId,
    body('userAddress')
      .isLength({ min: 42, max: 42 })
      .matches(/^0x[a-fA-F0-9]{40}$/)
      .withMessage('Valid user wallet address required'),
    checkValidationResult
  ],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const { userAddress } = req.body;

      console.log(`❤️ Like request: ${userAddress} → post ${id}`);

      // 🔍 게시물 존재 확인
      const post = await prisma.post.findUnique({
        where: { token_id: BigInt(id) }
      });

      if (!post) {
        res.status(404).json({
          error: {
            message: 'Post not found',
            type: 'NotFoundError'
          }
        });
        return;
      }

      // 📝 좋아요 토글 (있으면 삭제, 없으면 생성)
      const existingLike = await prisma.postLike.findUnique({
        where: {
          user_address_token_id: {
            user_address: userAddress.toLowerCase(),
            token_id: parseInt(id)
          }
        }
      });

      if (existingLike) {
        // 좋아요 취소
        await prisma.postLike.delete({
          where: {
            user_address_token_id: {
              user_address: userAddress.toLowerCase(),
              token_id: parseInt(id)
            }
          }
        });

        // 좋아요 카운트 감소
        const updatedPost = await prisma.post.update({
          where: { token_id: parseInt(id) },
          data: { like_count: { decrement: 1 } },
          select: { like_count: true }
        });

        res.json({
          success: true,
          message: 'Like removed',
          data: {
            postId: id,
            userAddress,
            liked: false,
            likeCount: updatedPost.like_count
          }
        });
      } else {
        // 좋아요 추가
        await prisma.postLike.create({
          data: {
            user_address: userAddress.toLowerCase(),
            token_id: parseInt(id)
          }
        });

        // 좋아요 카운트 증가
        const updatedPost = await prisma.post.update({
          where: { token_id: parseInt(id) },
          data: { like_count: { increment: 1 } },
          select: { like_count: true }
        });

        res.json({
          success: true,
          message: 'Like added',
          data: {
            postId: id,
            userAddress,
            liked: true,
            likeCount: updatedPost.like_count
          }
        });
      }

    } catch (error: any) {
      console.error('❌ Error toggling like:', error);
      
      if (error.code === 'P2002') {
        // 이미 좋아요한 경우 현재 좋아요 수 조회
        const currentPost = await prisma.post.findUnique({
          where: { token_id: parseInt(req.params.id) },
          select: { like_count: true }
        });

        res.json({
          success: true,
          message: 'Already liked',
          data: {
            postId: req.params.id,
            userAddress: req.body.userAddress,
            liked: true,
            likeCount: currentPost?.like_count || 0
          }
        });
        return;
      }
      
      next(error);
    }
  }
);

/**
 * 💬 댓글 작성
 * 
 * POST /api/v1/posts/:id/comments
 */
router.post('/:id/comments',
  [
    validatePostId,
    body('userAddress')
      .isLength({ min: 42, max: 42 })
      .matches(/^0x[a-fA-F0-9]{40}$/)
      .withMessage('Valid user wallet address required'),
    ...validateCommentInput,
    checkValidationResult
  ],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const { userAddress, content, parentId } = req.body;

      console.log(`💬 Comment request: ${userAddress} → post ${id}`);

      // 🔍 게시물 존재 확인
      const post = await prisma.post.findUnique({
        where: { token_id: BigInt(id) }
      });

      if (!post) {
        res.status(404).json({
          error: {
            message: 'Post not found',
            type: 'NotFoundError'
          }
        });
        return;
      }

      // 📝 댓글 생성
      const comment = await prisma.comment.create({
        data: {
          user_address: userAddress.toLowerCase(),
          token_id: BigInt(id),
          content,
          parent_id: parentId || null,
          created_at: new Date()
        },
        include: {
          user: {
            select: {
              wallet_address: true,
              nickname: true,
              display_name: true,
              profile_image: true,
              is_verified: true,
              is_admin: true
            }
          }
        }
      });

      // 📊 댓글 카운트 증가
      await prisma.post.update({
        where: { token_id: parseInt(id) },
        data: { comment_count: { increment: 1 } }
      });

      console.log(`✅ Comment created: ${comment.id}`);

      res.status(201).json({
        success: true,
        data: {
          id: comment.id,
          postId: comment.token_id.toString(),
          author: {
            address: comment.user.wallet_address,
            nickname: comment.user.nickname,
            displayName: comment.user.display_name,
            profileImage: comment.user.profile_image,
            isVerified: comment.user.is_verified,
            isAdmin: comment.user.is_admin
          },
          content: comment.content,
          parentId: comment.parent_id,
          createdAt: comment.created_at
        }
      });

    } catch (error) {
      console.error('❌ Error creating comment:', error);
      next(error);
    }
  }
);

/**
 * 💬 게시물 댓글 목록 조회
 * 
 * GET /api/v1/posts/:id/comments?page=1&limit=20
 */
router.get('/:id/comments',
  [
    validatePostId,
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be 1-100'),
    checkValidationResult
  ],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const page = parseInt(req.query.page as string) || 1;
      const limit = Math.min(parseInt(req.query.limit as string) || 20, 100);
      const offset = (page - 1) * limit;

      console.log(`💬 Fetching comments for post: ${id} (page ${page})`);

      const [comments, totalCount] = await Promise.all([
        prisma.comment.findMany({
          where: { token_id: parseInt(id) },
          include: {
            user: {
              select: {
                wallet_address: true,
                nickname: true,
                display_name: true,
                profile_image: true,
                is_verified: true,
                is_admin: true
              }
            }
          },
          skip: offset,
          take: limit,
          orderBy: {
            created_at: 'desc'
          }
        }),
        prisma.comment.count({
          where: { token_id: BigInt(id) }
        })
      ]);

      res.json({
        success: true,
        data: {
          comments: comments.map(comment => ({
            id: comment.id,
            postId: comment.token_id.toString(),
            author: {
              address: comment.user.wallet_address,
              nickname: comment.user.nickname,
              displayName: comment.user.display_name,
              profileImage: comment.user.profile_image,
              isVerified: comment.user.is_verified,
              isAdmin: comment.user.is_admin
            },
            content: comment.content,
            parentId: comment.parent_id,
            createdAt: comment.created_at
          })),
          pagination: {
            page,
            limit,
            total: totalCount,
            totalPages: Math.ceil(totalCount / limit),
            hasNext: page * limit < totalCount,
            hasPrev: page > 1
          }
        }
      });

    } catch (error) {
      console.error('❌ Error fetching comments:', error);
      next(error);
    }
  }
);

export default router;