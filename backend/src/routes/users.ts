/**
 * 👤 사용자 API 라우터
 * 
 * 지갑 기반 사용자 시스템:
 * - 프로필 생성/조회/수정
 * - 팔로우 시스템
 * - 지갑 주소 검증
 */

import { Router, Request, Response, NextFunction } from 'express';
const validator = require('express-validator');
const { body, param, validationResult } = validator;
import { prisma } from '../utils/database';

const router = Router();

/**
 * 🔍 입력 검증 미들웨어
 * 
 * 왜 필요한가?
 * - 잘못된 데이터로 인한 서버 오류 방지
 * - 데이터베이스 무결성 보장
 * - 보안 강화 (SQL 인젝션 등 방지)
 */
const validateWalletAddress = param('address')
  .isLength({ min: 42, max: 42 })
  .matches(/^0x[a-fA-F0-9]{40}$/)
  .withMessage('Valid Ethereum wallet address required');

const validateUserInput = [
  body('nickname')
    .isLength({ min: 2, max: 50 })
    .matches(/^[a-zA-Z0-9_가-힣]+$/)
    .withMessage('Nickname must be 2-50 characters, alphanumeric and underscores only'),
  
  body('bio')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Bio must be under 500 characters'),
  
  body('profileImage')
    .optional()
    .isString()
    .withMessage('Profile image must be a string (IPFS hash)'),
  
  body('coverImage')
    .optional()
    .isString()
    .withMessage('Cover image must be a string (IPFS hash)')
];

/**
 * 🛡️ 검증 결과 확인 미들웨어
 * 
 * express-validator 결과를 확인하고 에러 반환
 */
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
 * 📝 사용자 프로필 생성/업데이트
 * 
 * POST /api/v1/users
 * 
 * 왜 POST인가?
 * - 지갑 주소가 없으면 생성, 있으면 업데이트 (Upsert)
 * - RESTful 하게는 PUT이 더 적절하지만, 프론트엔드 편의상 POST
 */
router.post('/', 
  [
    body('walletAddress')
      .isLength({ min: 42, max: 42 })
      .matches(/^0x[a-fA-F0-9]{40}$/)
      .withMessage('Valid Ethereum wallet address required'),
    ...validateUserInput,
    checkValidationResult
  ],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { walletAddress, nickname, displayName, bio, profileImage, coverImage } = req.body;
      
      console.log(`📝 Creating/updating user profile: ${walletAddress}`);
      console.log('📝 Profile data received:', { walletAddress, nickname, displayName, bio, profileImage, coverImage });

      // 🔍 관리자 여부 확인 (환경변수 또는 하드코딩)
      const adminAddresses = process.env.ADMIN_ADDRESSES?.split(',').map(addr => addr.toLowerCase());
      const isAdmin = adminAddresses?.includes(walletAddress.toLowerCase());
      
      console.log('🔍 Admin check:', {
        walletAddress,
        adminAddresses,
        isAdmin
      });

      /**
       * 🔄 Upsert 작업
       * 
       * Prisma의 upsert는:
       * - where: 찾을 조건
       * - update: 존재하면 업데이트할 데이터
       * - create: 없으면 생성할 데이터
       */
      const user = await prisma.user.upsert({
        where: {
          wallet_address: walletAddress.toLowerCase()
        },
        update: {
          nickname,
          display_name: displayName || null,
          bio: bio || null,
          profile_image: profileImage || null,
          cover_image: coverImage || null,
          last_active_at: new Date(),
          updated_at: new Date()
        },
        create: {
          wallet_address: walletAddress.toLowerCase(),
          nickname,
          display_name: displayName || null,
          bio: bio || null,
          profile_image: profileImage || null,
          cover_image: coverImage || null,
          is_admin: isAdmin,
          is_verified: isAdmin, // 관리자는 자동 인증
          reputation: isAdmin ? 100 : 50,
          created_at: new Date(),
          updated_at: new Date(),
          last_active_at: new Date()
        }
      });

      console.log(`✅ User profile ${user.wallet_address} ${user.nickname} saved successfully`);

      res.status(200).json({
        success: true,
        data: {
          walletAddress: user.wallet_address,
          nickname: user.nickname,
          displayName: user.display_name,
          bio: user.bio,
          profileImage: user.profile_image,
          coverImage: user.cover_image,
          isVerified: user.is_verified,
          isAdmin: user.is_admin,
          reputation: user.reputation,
          followersCount: user.followers_count,
          followingCount: user.following_count,
          postsCount: user.posts_count,
          isPublic: user.is_public,
          allowDM: user.allow_dm,
          joinedAt: user.created_at,
          lastActiveAt: user.last_active_at
        }
      });

    } catch (error: any) {
      console.error('❌ Error creating/updating user:', error);
      
      // 🔍 중복 닉네임 에러 처리
      if (error.code === 'P2002' && error.meta?.target?.includes('nickname')) {
        res.status(409).json({
          error: {
            message: 'Nickname already exists',
            type: 'ConflictError',
            field: 'nickname'
          }
        });
        return;
      }
      
      next(error);
    }
  }
);

/**
 * 👤 사용자 프로필 조회
 * 
 * GET /api/v1/users/:address
 * 
 * 공개 프로필 정보 반환
 */
router.get('/:address',
  [validateWalletAddress, checkValidationResult],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { address } = req.params;
      
      console.log(`🔍 Fetching user profile: ${address}`);

      const user = await prisma.user.findUnique({
        where: {
          wallet_address: address.toLowerCase()
        },
        include: {
          _count: {
            select: {
              posts: true,
              follows_given: true,
              follows_received: true
            }
          }
        }
      });

      if (!user) {
        res.status(404).json({
          error: {
            message: 'User not found',
            type: 'NotFoundError'
          }
        });
        return;
      }

      // 📊 실시간 카운트로 업데이트 (캐시된 값과 다를 수 있음)
      const actualCounts = user._count;
      
      // 🔄 카운트 동기화 (백그라운드에서)
      if (user.posts_count !== actualCounts.posts || 
          user.following_count !== actualCounts.follows_given ||
          user.followers_count !== actualCounts.follows_received) {
        
        // 비동기로 카운트 업데이트 (응답 지연 방지)
        prisma.user.update({
          where: { wallet_address: address.toLowerCase() },
          data: {
            posts_count: actualCounts.posts,
            following_count: actualCounts.follows_given,
            followers_count: actualCounts.follows_received
          }
        }).catch(err => console.error('Count sync error:', err));
      }

      res.json({
        success: true,
        data: {
          walletAddress: user.wallet_address,
          nickname: user.nickname,
          displayName: user.display_name,
          bio: user.bio,
          profileImage: user.profile_image,
          coverImage: user.cover_image,
          isVerified: user.is_verified,
          isAdmin: user.is_admin,
          reputation: user.reputation,
          followersCount: actualCounts.follows_received,
          followingCount: actualCounts.follows_given,
          postsCount: actualCounts.posts,
          isPublic: user.is_public,
          allowDM: user.allow_dm,
          joinedAt: user.created_at,
          lastActiveAt: user.last_active_at
        }
      });

    } catch (error) {
      console.error('❌ Error fetching user profile:', error);
      next(error);
    }
  }
);

/**
 * 💕 팔로우하기
 * 
 * POST /api/v1/users/:address/follow
 * 
 * Body: { followerAddress: string }
 */
router.post('/:address/follow',
  [
    validateWalletAddress,
    body('followerAddress')
      .isLength({ min: 42, max: 42 })
      .matches(/^0x[a-fA-F0-9]{40}$/)
      .withMessage('Valid follower wallet address required'),
    checkValidationResult
  ],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { address } = req.params; // 팔로우받을 사람
      const { followerAddress } = req.body; // 팔로우하는 사람

      console.log(`💕 Follow request: ${followerAddress} → ${address}`);

      // 🚫 자기 자신 팔로우 방지
      if (address.toLowerCase() === followerAddress.toLowerCase()) {
        res.status(400).json({
          error: {
            message: 'Cannot follow yourself',
            type: 'ValidationError'
          }
        });
        return;
      }

      // 🔍 대상 사용자 존재 확인
      const targetUser = await prisma.user.findUnique({
        where: { wallet_address: address.toLowerCase() }
      });

      if (!targetUser) {
        res.status(404).json({
          error: {
            message: 'User to follow not found',
            type: 'NotFoundError'
          }
        });
        return;
      }

      // 🔍 팔로워 사용자 존재 확인
      const followerUser = await prisma.user.findUnique({
        where: { wallet_address: followerAddress.toLowerCase() }
      });

      if (!followerUser) {
        res.status(404).json({
          error: {
            message: 'Follower user not found',
            type: 'NotFoundError'
          }
        });
        return;
      }

      // 📝 팔로우 관계 생성 (이미 있으면 무시)
      await prisma.follow.upsert({
        where: {
          follower_address_following_address: {
            follower_address: followerAddress.toLowerCase(),
            following_address: address.toLowerCase()
          }
        },
        update: {
          // 이미 팔로우 중이면 아무것도 하지 않음
        },
        create: {
          follower_address: followerAddress.toLowerCase(),
          following_address: address.toLowerCase()
        }
      });

      // 📊 팔로우 카운트 증가 (트랜잭션으로 원자성 보장)
      await prisma.$transaction([
        prisma.user.update({
          where: { wallet_address: address.toLowerCase() },
          data: { followers_count: { increment: 1 } }
        }),
        prisma.user.update({
          where: { wallet_address: followerAddress.toLowerCase() },
          data: { following_count: { increment: 1 } }
        })
      ]);

      console.log(`✅ Follow successful: ${followerAddress} → ${address}`);

      res.json({
        success: true,
        message: 'Follow successful',
        data: {
          follower: followerAddress,
          following: address,
          followedAt: new Date()
        }
      });

    } catch (error: any) {
      console.error('❌ Error following user:', error);
      
      // 이미 팔로우 중인 경우에도 성공으로 처리
      if (error.code === 'P2002') {
        res.json({
          success: true,
          message: 'Already following',
          data: {
            follower: req.body.followerAddress,
            following: req.params.address
          }
        });
        return;
      }
      
      next(error);
    }
  }
);

/**
 * 💔 언팔로우하기
 * 
 * DELETE /api/v1/users/:address/follow
 * 
 * Body: { followerAddress: string }
 */
router.delete('/:address/follow',
  [
    validateWalletAddress,
    body('followerAddress')
      .isLength({ min: 42, max: 42 })
      .matches(/^0x[a-fA-F0-9]{40}$/)
      .withMessage('Valid follower wallet address required'),
    checkValidationResult
  ],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { address } = req.params;
      const { followerAddress } = req.body;

      console.log(`💔 Unfollow request: ${followerAddress} → ${address}`);

      // 🗑️ 팔로우 관계 삭제
      const deletedFollow = await prisma.follow.deleteMany({
        where: {
          follower_address: followerAddress.toLowerCase(),
          following_address: address.toLowerCase()
        }
      });

      if (deletedFollow.count === 0) {
        res.status(404).json({
          error: {
            message: 'Follow relationship not found',
            type: 'NotFoundError'
          }
        });
        return;
      }

      // 📊 팔로우 카운트 감소
      await prisma.$transaction([
        prisma.user.update({
          where: { wallet_address: address.toLowerCase() },
          data: { followers_count: { decrement: 1 } }
        }),
        prisma.user.update({
          where: { wallet_address: followerAddress.toLowerCase() },
          data: { following_count: { decrement: 1 } }
        })
      ]);

      console.log(`✅ Unfollow successful: ${followerAddress} → ${address}`);

      res.json({
        success: true,
        message: 'Unfollow successful',
        data: {
          follower: followerAddress,
          unfollowed: address
        }
      });

    } catch (error) {
      console.error('❌ Error unfollowing user:', error);
      next(error);
    }
  }
);

/**
 * 👥 팔로잉 목록 조회
 * 
 * GET /api/v1/users/:address/following?page=1&limit=20
 */
router.get('/:address/following',
  [validateWalletAddress, checkValidationResult],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { address } = req.params;
      const page = parseInt(req.query.page as string) || 1;
      const limit = Math.min(parseInt(req.query.limit as string) || 20, 100); // 최대 100개
      const offset = (page - 1) * limit;

      console.log(`👥 Fetching following list: ${address} (page ${page})`);

      const [following, totalCount] = await Promise.all([
        prisma.follow.findMany({
          where: {
            follower_address: address.toLowerCase()
          },
          include: {
            following: {
              select: {
                wallet_address: true,
                nickname: true,
                display_name: true,
                profile_image: true,
                is_verified: true,
                is_admin: true,
                followers_count: true
              }
            }
          },
          skip: offset,
          take: limit,
          orderBy: {
            created_at: 'desc'
          }
        }),
        prisma.follow.count({
          where: {
            follower_address: address.toLowerCase()
          }
        })
      ]);

      res.json({
        success: true,
        data: {
          following: following.map(f => ({
            walletAddress: f.following.wallet_address,
            nickname: f.following.nickname,
            displayName: f.following.display_name,
            profileImage: f.following.profile_image,
            isVerified: f.following.is_verified,
            isAdmin: f.following.is_admin,
            followersCount: f.following.followers_count,
            followedAt: f.created_at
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
      console.error('❌ Error fetching following list:', error);
      next(error);
    }
  }
);

/**
 * 👥 팔로워 목록 조회
 * 
 * GET /api/v1/users/:address/followers?page=1&limit=20
 */
router.get('/:address/followers',
  [validateWalletAddress, checkValidationResult],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { address } = req.params;
      const page = parseInt(req.query.page as string) || 1;
      const limit = Math.min(parseInt(req.query.limit as string) || 20, 100);
      const offset = (page - 1) * limit;

      console.log(`👥 Fetching followers list: ${address} (page ${page})`);

      const [followers, totalCount] = await Promise.all([
        prisma.follow.findMany({
          where: {
            following_address: address.toLowerCase()
          },
          include: {
            follower: {
              select: {
                wallet_address: true,
                nickname: true,
                display_name: true,
                profile_image: true,
                is_verified: true,
                is_admin: true,
                followers_count: true
              }
            }
          },
          skip: offset,
          take: limit,
          orderBy: {
            created_at: 'desc'
          }
        }),
        prisma.follow.count({
          where: {
            following_address: address.toLowerCase()
          }
        })
      ]);

      res.json({
        success: true,
        data: {
          followers: followers.map(f => ({
            walletAddress: f.follower.wallet_address,
            nickname: f.follower.nickname,
            displayName: f.follower.display_name,
            profileImage: f.follower.profile_image,
            isVerified: f.follower.is_verified,
            isAdmin: f.follower.is_admin,
            followersCount: f.follower.followers_count,
            followedAt: f.created_at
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
      console.error('❌ Error fetching followers list:', error);
      next(error);
    }
  }
);

/**
 * 🔄 사용자 프로필 업데이트
 * 
 * PUT /api/v1/users/:address
 * 
 * 기능:
 * - 기존 사용자 프로필 정보 수정
 * - 닉네임, 표시명, 소개, 프로필 이미지 등 업데이트
 * - 마지막 활동 시간 자동 업데이트
 */
router.put('/:address', 
  validateWalletAddress,
  validateUserInput,
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { address } = req.params;
      const { nickname, displayName, bio, profileImage, coverImage, isPublic, allowDm } = req.body;

      console.log('🔄 Updating user profile:', { address, nickname, displayName });

      // 입력 검증 결과 확인
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: errors.array()
        });
        return;
      }

      // 사용자 존재 여부 확인
      const existingUser = await prisma.user.findUnique({
        where: { wallet_address: address.toLowerCase() }
      });

      if (!existingUser) {
        res.status(404).json({
          success: false,
          error: 'User not found',
          message: '사용자를 찾을 수 없습니다.'
        });
        return;
      }

      // 프로필 업데이트
      const updatedUser = await prisma.user.update({
        where: { wallet_address: address.toLowerCase() },
        data: {
          nickname: nickname || existingUser.nickname,
          display_name: displayName || existingUser.display_name,
          bio: bio || existingUser.bio,
          profile_image: profileImage || existingUser.profile_image,
          cover_image: coverImage || existingUser.cover_image,
          is_public: isPublic !== undefined ? isPublic : existingUser.is_public,
          allow_dm: allowDm !== undefined ? allowDm : existingUser.allow_dm,
          updated_at: new Date(),
          last_active_at: new Date()
        },
        include: {
          _count: {
            select: {
              posts: true,
              follows_given: true,
              follows_received: true
            }
          }
        }
      });

      console.log('✅ User profile updated successfully:', updatedUser.nickname);

      res.json({
        success: true,
        data: {
          walletAddress: updatedUser.wallet_address,
          nickname: updatedUser.nickname,
          displayName: updatedUser.display_name,
          bio: updatedUser.bio,
          profileImage: updatedUser.profile_image,
          coverImage: updatedUser.cover_image,
          isVerified: updatedUser.is_verified,
          isAdmin: updatedUser.is_admin,
          reputation: updatedUser.reputation,
          followersCount: updatedUser.followers_count,
          followingCount: updatedUser.following_count,
          postsCount: updatedUser.posts_count,
          isPublic: updatedUser.is_public,
          allowDm: updatedUser.allow_dm,
          createdAt: updatedUser.created_at,
          updatedAt: updatedUser.updated_at,
          lastActiveAt: updatedUser.last_active_at
        },
        message: '프로필이 성공적으로 업데이트되었습니다.'
      });

    } catch (error) {
      console.error('❌ Error updating user profile:', error);
      next(error);
    }
  }
);

/**
 * 🔐 관리자 권한 설정 (관리자 전용)
 * 
 * POST /api/v1/users/:address/admin
 * 
 * 기능:
 * - 특정 사용자를 관리자로 승격/강등
 * - 관리자만 접근 가능
 * - 보안을 위해 서버 측에서만 관리
 */
router.post('/:address/admin', 
  validateWalletAddress,
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { address } = req.params;
      const { isAdmin, action } = req.body; // action: 'promote' | 'demote'
      
      console.log('🔐 Admin permission change:', { address, isAdmin, action });

      // 현재 사용자가 관리자인지 확인 (실제로는 JWT 토큰 등으로 확인)
      // 여기서는 간단히 요청자 주소를 확인
      const requesterAddress = req.headers['x-user-address'] as string;
      if (!requesterAddress) {
        res.status(401).json({
          success: false,
          error: 'Unauthorized',
          message: '사용자 주소가 필요합니다.'
        });
        return;
      }

      // 요청자가 관리자인지 확인
      const requester = await prisma.user.findUnique({
        where: { wallet_address: requesterAddress.toLowerCase() }
      });

      if (!requester || !requester.is_admin) {
        res.status(403).json({
          success: false,
          error: 'Forbidden',
          message: '관리자 권한이 필요합니다.'
        });
        return;
      }

      // 대상 사용자 존재 확인
      const targetUser = await prisma.user.findUnique({
        where: { wallet_address: address.toLowerCase() }
      });

      if (!targetUser) {
        res.status(404).json({
          success: false,
          error: 'User not found',
          message: '사용자를 찾을 수 없습니다.'
        });
        return;
      }

      // 관리자 권한 업데이트
      const updatedUser = await prisma.user.update({
        where: { wallet_address: address.toLowerCase() },
        data: {
          is_admin: isAdmin,
          updated_at: new Date()
        }
      });

      console.log('✅ Admin permission updated:', {
        address: updatedUser.wallet_address,
        isAdmin: updatedUser.is_admin
      });

      res.json({
        success: true,
        data: {
          walletAddress: updatedUser.wallet_address,
          nickname: updatedUser.nickname,
          isAdmin: updatedUser.is_admin,
          updatedAt: updatedUser.updated_at
        },
        message: isAdmin ? '관리자로 승격되었습니다.' : '관리자 권한이 제거되었습니다.'
      });

    } catch (error) {
      console.error('❌ Error updating admin permission:', error);
      next(error);
    }
  }
);

/**
 * 📊 사용자 토큰 잔액 조회 (간단 버전)
 * GET /api/v1/users/:address/balance
 */
router.get('/:address/balance',
  [
    param('address')
      .isLength({ min: 42, max: 42 })
      .matches(/^0x[a-fA-F0-9]{40}$/)
      .withMessage('Valid Ethereum wallet address required'),
    checkValidationResult
  ],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { address } = req.params;
      
      console.log(`💰 Fetching token balance for user: ${address}`);

      // 사용자 잔액 조회 (Prisma 클라이언트 사용)
           const user = await prisma.user.findUnique({
             where: {
               wallet_address: address.toLowerCase()
             },
             select: {
               wallet_address: true,
               pst_balance: true,
               usdc_balance: true
             }
           });

           if (!user) {
             res.status(404).json({
               success: false,
               error: {
                 message: 'User not found',
                 type: 'NotFoundError'
               }
             });
             return;
           }

      // 타입 안전한 잔액 반환
      res.json({
        success: true,
        data: {
          address: address.toLowerCase(),
          balances: {
            pst: Number(user.pst_balance || 0),
            usdc: Number(user.usdc_balance || 0), // USDC 원래 값 (테스트용)
            pstRaw: (user.pst_balance || 0).toString(),
            usdcRaw: (user.usdc_balance || 0).toString()
          }
        }
      });

    } catch (error) {
      console.error('❌ Error fetching user balance:', error);
      next(error);
    }
  }
);

/**
 * 🔖 북마크 추가/조회/삭제
 */

// 북마크 목록 조회
router.get('/:address/bookmarks',
  [validateWalletAddress, checkValidationResult],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { address } = req.params;

      console.log(`🔖 Fetching bookmarks for: ${address}`);

      const bookmarks = await prisma.bookmark.findMany({
        where: { user_address: address.toLowerCase() },
        include: {
          post: {
            include: {
              creator: {
                select: {
                  wallet_address: true,
                  nickname: true,
                  display_name: true,
                  profile_image: true
                }
              }
            }
          }
        },
        orderBy: { created_at: 'desc' }
      });

      const formattedBookmarks = bookmarks.map(bookmark => ({
        id: bookmark.post.token_id.toString(),
        tokenId: bookmark.post.token_id.toString(),
        title: bookmark.post.title,
        description: bookmark.post.description,
        ipfsHash: bookmark.post.ipfs_hash,
        contentType: bookmark.post.content_type,
        creatorAddress: bookmark.post.creator_address,
        creatorNickname: bookmark.post.creator?.nickname,
        creatorProfileImage: bookmark.post.creator?.profile_image,
        likesCount: bookmark.post.like_count,
        commentsCount: bookmark.post.comment_count,
        createdAt: bookmark.post.created_at,
        bookmarkedAt: bookmark.created_at
      }));

      res.json({
        success: true,
        data: {
          bookmarks: formattedBookmarks,
          total: formattedBookmarks.length
        }
      });

    } catch (error: any) {
      console.error('❌ Error fetching bookmarks:', error);
      next(error);
    }
  }
);

// 북마크 추가
router.post('/:address/bookmarks',
  [
    validateWalletAddress,
    body('postId')
      .isString()
      .withMessage('Post ID is required'),
    checkValidationResult
  ],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { address } = req.params;
      const { postId } = req.body;

      console.log(`🔖 Adding bookmark: ${address} → post ${postId}`);

      // 게시물 존재 확인
      const post = await prisma.post.findUnique({
        where: { token_id: BigInt(postId) }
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

      // 중복 북마크 확인
      const existingBookmark = await prisma.bookmark.findUnique({
        where: {
          user_address_token_id: {
            user_address: address.toLowerCase(),
            token_id: BigInt(postId)
          }
        }
      });

      if (existingBookmark) {
        res.status(409).json({
          error: {
            message: 'Bookmark already exists',
            type: 'ConflictError'
          }
        });
        return;
      }

      // 북마크 생성
      const bookmark = await prisma.bookmark.create({
        data: {
          user_address: address.toLowerCase(),
          token_id: BigInt(postId)
        }
      });

      res.json({
        success: true,
        message: 'Bookmark added',
        data: {
          bookmarkId: bookmark.id,
          postId,
          userAddress: address,
          createdAt: bookmark.created_at
        }
      });

    } catch (error: any) {
      console.error('❌ Error adding bookmark:', error);
      next(error);
    }
  }
);

// 북마크 삭제
router.delete('/:address/bookmarks/:postId',
  [validateWalletAddress, checkValidationResult],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { address, postId } = req.params;

      console.log(`🔖 Removing bookmark: ${address} → post ${postId}`);

      const bookmark = await prisma.bookmark.findUnique({
        where: {
          user_address_token_id: {
            user_address: address.toLowerCase(),
            token_id: BigInt(postId)
          }
        }
      });

      if (!bookmark) {
        res.status(404).json({
          error: {
            message: 'Bookmark not found',
            type: 'NotFoundError'
          }
        });
        return;
      }

      await prisma.bookmark.delete({
        where: {
          user_address_token_id: {
            user_address: address.toLowerCase(),
            token_id: BigInt(postId)
          }
        }
      });

      res.json({
        success: true,
        message: 'Bookmark removed',
        data: {
          postId,
          userAddress: address
        }
      });

    } catch (error: any) {
      console.error('❌ Error removing bookmark:', error);
      next(error);
    }
  }
);

export default router;
