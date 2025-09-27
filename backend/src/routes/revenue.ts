/**
 * 💰 수익 API 라우터
 * 
 * Web3 SNS 수익 관리 시스템:
 * - 광고 수익 관리 및 분배
 * - PST ↔ USDC 환전 시스템
 * - 로열티 및 2차 거래 수익
 * - 투자 분석 및 ROI 계산
 * - 플랫폼 수익 통계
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

const validatePostId = param('postId')
  .isString()
  .isLength({ min: 1, max: 50 })
  .withMessage('Valid post ID required');

const validateRevenueInput = [
  body('amount')
    .isNumeric()
    .withMessage('Amount must be a number'),
  
  body('currency')
    .isIn(['PST', 'USDC'])
    .withMessage('Currency must be PST or USDC'),
  
  body('description')
    .optional()
    .isString()
    .withMessage('Description must be a string')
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
 * 📊 광고 수익 추가
 * 
 * POST /api/v1/revenue/ads/add
 * 
 * Body: {
 *   postId: string,
 *   creatorAddress: string,
 *   ownerAddress: string,
 *   totalRevenuePST: number,
 *   revenueUSDC: number,
 *   cpmRate: number,
 *   engagementBonus: number,
 *   qualityBonus: number
 * }
 */
router.post('/ads/add',
  [
    body('postId').isString().withMessage('Post ID required'),
    body('creatorAddress')
      .isLength({ min: 42, max: 42 })
      .matches(/^0x[a-fA-F0-9]{40}$/)
      .withMessage('Valid creator address required'),
    body('ownerAddress')
      .isLength({ min: 42, max: 42 })
      .matches(/^0x[a-fA-F0-9]{40}$/)
      .withMessage('Valid owner address required'),
    body('totalRevenuePST').isNumeric().withMessage('Total revenue PST required'),
    body('revenueUSDC').isNumeric().withMessage('Revenue USDC required'),
    body('cpmRate').isNumeric().withMessage('CPM rate required'),
    body('engagementBonus').isNumeric().withMessage('Engagement bonus required'),
    body('qualityBonus').isNumeric().withMessage('Quality bonus required'),
    checkValidationResult
  ],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const {
        postId,
        creatorAddress,
        ownerAddress,
        totalRevenuePST,
        revenueUSDC,
        cpmRate,
        engagementBonus,
        qualityBonus
      } = req.body;

      console.log(`💰 Adding ad revenue: ${totalRevenuePST} PST for post ${postId}`);

      // 📊 수익 분배 계산 (90% 크리에이터, 5% 소유자, 5% 네트워크)
      const creatorSharePST = parseFloat(totalRevenuePST) * 0.9;
      const ownerSharePST = parseFloat(totalRevenuePST) * 0.05;
      const networkSharePST = parseFloat(totalRevenuePST) * 0.05;
      
      // 소유자가 크리에이터와 같은 경우 크리에이터가 95% 받음
      const isOwnerCreator = creatorAddress.toLowerCase() === ownerAddress.toLowerCase();
      const finalCreatorSharePST = isOwnerCreator ? creatorSharePST + ownerSharePST : creatorSharePST;
      const finalOwnerSharePST = isOwnerCreator ? 0 : ownerSharePST;

      // 📝 광고 수익 기록 생성 (upsert 사용)
      const adRevenue = await prisma.postAdRevenue.upsert({
        where: {
          token_id_date: {
            token_id: parseInt(postId),
            date: new Date()
          }
        },
        update: {
          total_revenue_pst: parseFloat(totalRevenuePST),
          revenue_usdc_equivalent: parseFloat(revenueUSDC),
          creator_share_pst: finalCreatorSharePST,
          owner_share_pst: finalOwnerSharePST,
          network_share_pst: networkSharePST,
          creator_claimed: false,
          owner_claimed: false,
          network_claimed: false
        },
        create: {
          token_id: parseInt(postId),
          creator_address: creatorAddress.toLowerCase(),
          owner_address: ownerAddress.toLowerCase(),
          total_revenue_pst: parseFloat(totalRevenuePST),
          revenue_usdc_equivalent: parseFloat(revenueUSDC),
          cpm_rate: parseFloat(cpmRate),
          engagement_bonus: parseFloat(engagementBonus),
          quality_bonus: parseFloat(qualityBonus),
          creator_share_pst: finalCreatorSharePST,
          owner_share_pst: finalOwnerSharePST,
          network_share_pst: networkSharePST,
          creator_claimed: false,
          owner_claimed: false,
          network_claimed: false,
          date: new Date(),
          views_count: 0,
          created_at: new Date()
        }
      });

      console.log(`✅ Ad revenue added: ${adRevenue.id}`);

      res.status(201).json({
        success: true,
        data: {
          id: adRevenue.id,
          postId: Number(adRevenue.token_id),
          creatorAddress: adRevenue.creator_address,
          ownerAddress: adRevenue.owner_address,
          totalRevenuePST: Number(adRevenue.total_revenue_pst),
          revenueUSDC: Number(adRevenue.revenue_usdc_equivalent),
          distribution: {
            creatorSharePST: Number(adRevenue.creator_share_pst),
            ownerSharePST: Number(adRevenue.owner_share_pst),
            networkSharePST: Number(adRevenue.network_share_pst)
          },
          bonuses: {
            cpmRate: adRevenue.cpm_rate,
            engagementBonus: adRevenue.engagement_bonus,
            qualityBonus: adRevenue.quality_bonus
          },
          claimStatus: {
            creatorClaimed: adRevenue.creator_claimed,
            ownerClaimed: adRevenue.owner_claimed,
            networkClaimed: adRevenue.network_claimed
          },
          createdAt: adRevenue.created_at
        }
      });

    } catch (error: any) {
      console.error('❌ Error adding ad revenue:', error);
      next(error);
    }
  }
);

/**
 * 📊 게시물 광고 수익 조회
 * 
 * GET /api/v1/revenue/ads/:postId
 */
router.get('/ads/:postId',
  [validatePostId, checkValidationResult],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { postId } = req.params;

      console.log(`📊 Fetching ad revenue for post: ${postId}`);

      const adRevenues = await prisma.postAdRevenue.findMany({
        where: {
          token_id: BigInt(parseInt(postId))
        },
        orderBy: {
          created_at: 'desc'
        }
      });

      // 📊 총 수익 계산
      const totalRevenue = adRevenues.reduce((sum, revenue) => sum + Number(revenue.total_revenue_pst), 0);
      const totalCreatorShare = adRevenues.reduce((sum, revenue) => sum + Number(revenue.creator_share_pst), 0);
      const totalOwnerShare = adRevenues.reduce((sum, revenue) => sum + Number(revenue.owner_share_pst), 0);
      const totalNetworkShare = adRevenues.reduce((sum, revenue) => sum + Number(revenue.network_share_pst), 0);

      res.json({
        success: true,
        data: {
          postId: parseInt(postId),
          totalRevenue: {
            totalPST: totalRevenue,
            creatorShare: totalCreatorShare,
            ownerShare: totalOwnerShare,
            networkShare: totalNetworkShare
          },
          dailyRevenues: adRevenues.map(revenue => ({
            id: revenue.id,
            date: revenue.created_at,
            totalRevenuePST: revenue.total_revenue_pst,
            revenueUSDC: revenue.revenue_usdc_equivalent,
            distribution: {
              creatorShare: revenue.creator_share_pst,
              ownerShare: revenue.owner_share_pst,
              networkShare: revenue.network_share_pst
            },
            bonuses: {
              cpmRate: revenue.cpm_rate,
              engagementBonus: revenue.engagement_bonus,
              qualityBonus: revenue.quality_bonus
            },
            claimStatus: {
              creatorClaimed: revenue.creator_claimed,
              ownerClaimed: revenue.owner_claimed,
              networkClaimed: revenue.network_claimed
            }
          }))
        }
      });

    } catch (error) {
      console.error('❌ Error fetching ad revenue:', error);
      next(error);
    }
  }
);

/**
 * 👤 사용자 광고 수익 조회
 * 
 * GET /api/v1/revenue/ads/user/:address?page=1&limit=20
 */
router.get('/ads/user/:address',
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

      console.log(`👤 Fetching ad revenue for user: ${address} (page ${page})`);

      const [adRevenues, totalCount] = await Promise.all([
        prisma.postAdRevenue.findMany({
          where: {
            OR: [
              { creator_address: address.toLowerCase() },
              { owner_address: address.toLowerCase() }
            ]
          },
          include: {
            post: {
              select: {
                token_id: true,
                title: true,
                creator_address: true
              }
            }
          },
          skip: offset,
          take: limit,
          orderBy: {
            created_at: 'desc'
          }
        }),
        prisma.postAdRevenue.count({
          where: {
            OR: [
              { creator_address: address.toLowerCase() },
              { owner_address: address.toLowerCase() }
            ]
          }
        })
      ]);

      // 📊 사용자별 총 수익 계산
      const creatorRevenues = adRevenues.filter(r => r.creator_address === address.toLowerCase());
      const ownerRevenues = adRevenues.filter(r => r.owner_address === address.toLowerCase());

      const totalCreatorRevenue = creatorRevenues.reduce((sum, r) => sum + Number(r.creator_share_pst), 0);
      const totalOwnerRevenue = ownerRevenues.reduce((sum, r) => sum + Number(r.owner_share_pst), 0);
      const totalUserRevenue = totalCreatorRevenue + totalOwnerRevenue;

      res.json({
        success: true,
        data: {
          userAddress: address,
          totalRevenue: {
            totalPST: totalUserRevenue,
            asCreator: totalCreatorRevenue,
            asOwner: totalOwnerRevenue
          },
          revenues: adRevenues.map(revenue => ({
            id: revenue.id,
            postId: Number(revenue.token_id),
            postTitle: revenue.post.title,
            postCreator: revenue.post.creator_address,
            role: revenue.creator_address === address.toLowerCase() ? 'creator' : 'owner',
            totalRevenuePST: revenue.total_revenue_pst,
            revenueUSDC: revenue.revenue_usdc_equivalent,
            userShare: revenue.creator_address === address.toLowerCase() 
              ? revenue.creator_share_pst 
              : revenue.owner_share_pst,
            claimStatus: revenue.creator_address === address.toLowerCase()
              ? revenue.creator_claimed
              : revenue.owner_claimed,
            createdAt: revenue.created_at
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
      console.error('❌ Error fetching user ad revenue:', error);
      next(error);
    }
  }
);

/**
 * 💱 PST ↔ USDC 환전
 * 
 * POST /api/v1/revenue/exchange/pst-to-usdc
 * 
 * Body: {
 *   userAddress: string,
 *   pstAmount: number,
 *   expectedUSDC: number
 * }
 */
router.post('/exchange/pst-to-usdc',
  [
    body('userAddress')
      .isLength({ min: 42, max: 42 })
      .matches(/^0x[a-fA-F0-9]{40}$/)
      .withMessage('Valid user address required'),
    body('pstAmount').isNumeric().withMessage('PST amount required'),
    body('expectedUSDC').isNumeric().withMessage('Expected USDC amount required'),
    checkValidationResult
  ],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { userAddress, pstAmount, expectedUSDC } = req.body;

      console.log(`💱 PST to USDC exchange: ${pstAmount} PST → ${expectedUSDC} USDC`);

      // 💱 환율 계산 (실제로는 오라클에서 가져와야 함)
      const exchangeRate = parseFloat(expectedUSDC) / parseFloat(pstAmount);
      const exchangeFeeRate = 0.01; // 1% 수수료
      const feePST = parseFloat(pstAmount) * exchangeFeeRate;
      const actualPSTAmount = parseFloat(pstAmount) - feePST;
      const actualUSDCAmount = actualPSTAmount * exchangeRate;

      // 📝 거래 기록 생성
      const transaction = await prisma.pSTTransaction.create({
        data: {
          transaction_type: 'PST_TO_USDC',
          user_address: userAddress.toLowerCase(),
          pst_amount: parseFloat(pstAmount),
          usdc_amount: actualUSDCAmount,
          exchange_rate: exchangeRate,
          fee_pst: feePST,
          fee_usdc: 0,
          created_at: new Date()
        }
      });

      console.log(`✅ Exchange transaction created: ${transaction.id}`);

      res.status(201).json({
        success: true,
        data: {
          id: transaction.id,
          type: 'PST_TO_USDC',
          userAddress: transaction.user_address,
          input: {
            pstAmount: transaction.pst_amount,
            expectedUSDC: parseFloat(expectedUSDC)
          },
          output: {
            usdcAmount: transaction.usdc_amount,
            actualPSTAmount: actualPSTAmount
          },
          fees: {
            pstFee: transaction.fee_pst,
            usdcFee: transaction.fee_usdc,
            totalFeePST: transaction.fee_pst
          },
          exchangeRate: transaction.exchange_rate,
          createdAt: transaction.created_at
        }
      });

    } catch (error) {
      console.error('❌ Error processing PST to USDC exchange:', error);
      next(error);
    }
  }
);

/**
 * 💱 USDC → PST 환전
 * 
 * POST /api/v1/revenue/exchange/usdc-to-pst
 */
router.post('/exchange/usdc-to-pst',
  [
    body('userAddress')
      .isLength({ min: 42, max: 42 })
      .matches(/^0x[a-fA-F0-9]{40}$/)
      .withMessage('Valid user address required'),
    body('usdcAmount').isNumeric().withMessage('USDC amount required'),
    body('expectedPST').isNumeric().withMessage('Expected PST amount required'),
    checkValidationResult
  ],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { userAddress, usdcAmount, expectedPST } = req.body;

      console.log(`💱 USDC to PST exchange: ${usdcAmount} USDC → ${expectedPST} PST`);

      // 💱 환율 계산
      const exchangeRate = parseFloat(expectedPST) / parseFloat(usdcAmount);
      const exchangeFeeRate = 0.01; // 1% 수수료
      const feeUSDC = parseFloat(usdcAmount) * exchangeFeeRate;
      const actualUSDCAmount = parseFloat(usdcAmount) - feeUSDC;
      const actualPSTAmount = actualUSDCAmount * exchangeRate;

      // 📝 거래 기록 생성
      const transaction = await prisma.pSTTransaction.create({
        data: {
          transaction_type: 'USDC_TO_PST',
          user_address: userAddress.toLowerCase(),
          pst_amount: actualPSTAmount,
          usdc_amount: parseFloat(usdcAmount),
          exchange_rate: exchangeRate,
          fee_pst: 0,
          fee_usdc: feeUSDC,
          created_at: new Date()
        }
      });

      console.log(`✅ Exchange transaction created: ${transaction.id}`);

      res.status(201).json({
        success: true,
        data: {
          id: transaction.id,
          type: 'USDC_TO_PST',
          userAddress: transaction.user_address,
          input: {
            usdcAmount: transaction.usdc_amount,
            expectedPST: parseFloat(expectedPST)
          },
          output: {
            pstAmount: transaction.pst_amount,
            actualUSDCAmount: actualUSDCAmount
          },
          fees: {
            pstFee: transaction.fee_pst,
            usdcFee: transaction.fee_usdc,
            totalFeeUSDC: transaction.fee_usdc
          },
          exchangeRate: transaction.exchange_rate,
          createdAt: transaction.created_at
        }
      });

    } catch (error) {
      console.error('❌ Error processing USDC to PST exchange:', error);
      next(error);
    }
  }
);

/**
 * 📈 현재 환율 조회
 * 
 * GET /api/v1/revenue/exchange/rate
 */
router.get('/exchange/rate',
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      console.log(`📈 Fetching current exchange rate`);

      // 💱 최근 거래에서 환율 계산 (실제로는 오라클에서 가져와야 함)
      const recentTransactions = await prisma.pSTTransaction.findMany({
        where: {
          created_at: {
            gte: new Date(Date.now() - 24 * 60 * 60 * 1000) // 최근 24시간
          }
        },
        orderBy: {
          created_at: 'desc'
        },
        take: 10
      });

      let averageRate = 0.1; // 기본 환율 (1 PST = 0.1 USDC)
      
      if (recentTransactions.length > 0) {
        const totalRate = recentTransactions.reduce((sum, tx) => sum + Number(tx.exchange_rate), 0);
        averageRate = totalRate / recentTransactions.length;
      }

      res.json({
        success: true,
        data: {
          pstToUsdcRate: averageRate,
          usdcToPstRate: 1 / averageRate,
          lastUpdated: new Date(),
          source: 'platform_average',
          recentTransactions: recentTransactions.length
        }
      });

    } catch (error) {
      console.error('❌ Error fetching exchange rate:', error);
      next(error);
    }
  }
);

/**
 * 👑 크리에이터 로열티 조회
 * 
 * GET /api/v1/revenue/royalties/:address?page=1&limit=20
 */
router.get('/royalties/:address',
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

      console.log(`👑 Fetching royalties for creator: ${address} (page ${page})`);

      const [royalties, totalCount] = await Promise.all([
        prisma.creatorRoyaltyEarnings.findMany({
          where: {
            creator_address: address.toLowerCase()
          },
          skip: offset,
          take: limit,
          orderBy: {
            last_updated: 'desc'
          }
        }),
        prisma.creatorRoyaltyEarnings.count({
          where: {
            creator_address: address.toLowerCase()
          }
        })
      ]);

      // 📊 총 로열티 계산
      const totalRoyalties = royalties.reduce((sum, royalty) => sum + Number(royalty.total_revenue_pst), 0);
      const totalClaimed = royalties.reduce((sum, royalty) => sum + Number(royalty.total_revenue_pst), 0); // 모든 로열티가 청구된 것으로 가정
      const totalUnclaimed = 0; // 현재 스키마에는 청구 상태 필드가 없음

      res.json({
        success: true,
        data: {
          creatorAddress: address,
          totalRoyalties: {
            totalPST: totalRoyalties,
            claimedPST: totalClaimed,
            unclaimedPST: totalUnclaimed
          },
          royalties: royalties.map(royalty => ({
            id: royalty.id,
            periodType: royalty.period_type,
            periodDate: royalty.period_date,
            totalRoyaltyPST: royalty.total_revenue_pst,
            adRevenuePST: royalty.ad_revenue_pst,
            royaltyRevenueUSDC: royalty.royalty_revenue_usdc,
            totalRevenueUSDC: royalty.total_revenue_usdc,
            claimStatus: 'fully_claimed', // 현재 스키마에는 청구 상태 필드가 없음
            createdAt: royalty.last_updated,
            lastClaimedAt: royalty.last_updated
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
      console.error('❌ Error fetching royalties:', error);
      next(error);
    }
  }
);

/**
 * 💰 로열티 청구
 * 
 * POST /api/v1/revenue/royalties/claim
 * 
 * Body: {
 *   userAddress: string,
 *   royaltyIds: string[]
 * }
 */
router.post('/royalties/claim',
  [
    body('userAddress')
      .isLength({ min: 42, max: 42 })
      .matches(/^0x[a-fA-F0-9]{40}$/)
      .withMessage('Valid user address required'),
    body('royaltyIds')
      .isArray()
      .withMessage('Royalty IDs array required'),
    checkValidationResult
  ],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { userAddress, royaltyIds } = req.body;

      console.log(`💰 Claiming royalties: ${royaltyIds.length} items for ${userAddress}`);

      // 📝 로열티 청구 처리
      const claimResults = [];
      let totalClaimedPST = 0;

      for (const royaltyId of royaltyIds) {
        const royalty = await prisma.creatorRoyaltyEarnings.findFirst({
          where: {
            id: royaltyId,
            creator_address: userAddress.toLowerCase()
          }
        });

        if (!royalty) {
          claimResults.push({
            id: royaltyId,
            status: 'not_found',
            claimedPST: 0
          });
          continue;
        }

        const unclaimedAmount = Number(royalty.total_revenue_pst);
        
        if (unclaimedAmount <= 0) {
          claimResults.push({
            id: royaltyId,
            status: 'already_claimed',
            claimedPST: 0
          });
          continue;
        }

        // 로열티 청구 처리 (현재 스키마에는 청구 상태 필드가 없으므로 업데이트만)
        await prisma.creatorRoyaltyEarnings.update({
          where: { id: royaltyId },
          data: {
            last_updated: new Date()
          }
        });

        totalClaimedPST += unclaimedAmount;
        claimResults.push({
          id: royaltyId,
          status: 'claimed',
          claimedPST: unclaimedAmount
        });
      }

      console.log(`✅ Royalties claimed: ${totalClaimedPST} PST`);

      res.json({
        success: true,
        data: {
          userAddress,
          totalClaimedPST,
          claimResults,
          claimedAt: new Date()
        }
      });

    } catch (error) {
      console.error('❌ Error claiming royalties:', error);
      next(error);
    }
  }
);

/**
 * 📊 투자 분석 조회
 * 
 * GET /api/v1/revenue/investment/:postId
 */
router.get('/investment/:postId',
  [validatePostId, checkValidationResult],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { postId } = req.params;

      console.log(`📊 Fetching investment analysis for post: ${postId}`);

      const investment = await prisma.postInvestmentAnalysis.findFirst({
        where: {
          token_id: BigInt(parseInt(postId))
        }
      });

      if (!investment) {
        res.status(404).json({
          error: {
            message: 'Investment analysis not found',
            type: 'NotFoundError'
          }
        });
        return;
      }

      // 📈 ROI 계산
      const totalInvestment = Number(investment.purchase_price);
      const totalRevenue = Number(investment.total_ad_revenue);
      const currentValue = totalInvestment + totalRevenue;
      const roi = totalInvestment > 0 ? ((currentValue - totalInvestment) / totalInvestment) * 100 : 0;

      res.json({
        success: true,
        data: {
          postId: Number(investment.token_id),
          postTitle: `Post ${Number(investment.token_id)}`,
          postCreator: investment.owner_address,
          investment: {
            purchasePriceUSDC: investment.purchase_price,
            totalAdRevenueUSDC: investment.total_ad_revenue,
            unrealizedGainUSDC: investment.unrealized_gain,
            realizedGainUSDC: investment.realized_gain,
            currentValueUSDC: currentValue
          },
          performance: {
            roi: roi,
            holdingPeriodDays: investment.holding_period_days,
            averageDailyReturn: investment.holding_period_days > 0 ? roi / investment.holding_period_days : 0
          },
          createdAt: investment.purchase_date,
          updatedAt: investment.purchase_date
        }
      });

    } catch (error) {
      console.error('❌ Error fetching investment analysis:', error);
      next(error);
    }
  }
);

/**
 * 📈 플랫폼 수익 통계
 * 
 * GET /api/v1/revenue/stats?period=7d
 */
router.get('/stats',
  [
    query('period').optional().isIn(['1d', '7d', '30d', '90d', '1y']).withMessage('Period must be 1d, 7d, 30d, 90d, or 1y'),
    checkValidationResult
  ],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const period = req.query.period as string || '7d';
      
      // 기간 계산
      const periodDays = {
        '1d': 1,
        '7d': 7,
        '30d': 30,
        '90d': 90,
        '1y': 365
      }[period] || 7;

      const startDate = new Date(Date.now() - periodDays * 24 * 60 * 60 * 1000);

      console.log(`📈 Fetching platform revenue stats for ${period}`);

      // 📊 통계 데이터 수집
      const [
        totalAdRevenue,
        totalPSTTransactions,
        totalSecondaryTrades,
        dailyStats
      ] = await Promise.all([
        prisma.postAdRevenue.aggregate({
          where: {
            created_at: { gte: startDate }
          },
          _sum: {
            total_revenue_pst: true,
            revenue_usdc_equivalent: true
          }
        }),
        prisma.pSTTransaction.aggregate({
          where: {
            created_at: { gte: startDate }
          },
          _sum: {
            pst_amount: true,
            usdc_amount: true
          }
        }),
        prisma.postSecondaryTrade.aggregate({
          where: {
            created_at: { gte: startDate }
          },
          _sum: {
            total_price: true,
            creator_royalty: true,
            network_fee: true
          }
        }),
        prisma.dailyPlatformStats.findMany({
          where: {
            date: { gte: startDate }
          },
          orderBy: {
            date: 'desc'
          }
        })
      ]);

      res.json({
        success: true,
        data: {
          period,
          summary: {
            totalAdRevenuePST: totalAdRevenue._sum.total_revenue_pst || 0,
            totalAdRevenueUSDC: totalAdRevenue._sum.revenue_usdc_equivalent || 0,
            totalPSTVolume: totalPSTTransactions._sum.pst_amount || 0,
            totalUSDCVolume: totalPSTTransactions._sum.usdc_amount || 0,
            totalSecondaryTradeVolume: totalSecondaryTrades._sum.total_price || 0,
            totalCreatorRoyalties: totalSecondaryTrades._sum.creator_royalty || 0,
            totalNetworkFees: totalSecondaryTrades._sum.network_fee || 0
          },
          dailyStats: dailyStats.map(stat => ({
            date: stat.date,
            pstSupply: stat.pst_total_supply,
            usdcVolume: stat.usdc_volume_24h,
            activeUsers: stat.active_users_24h,
            newPosts: 0, // 스키마에 해당 필드가 없음
            nftTrades: stat.nft_trades_24h,
            adRevenue: 0, // 스키마에 해당 필드가 없음
            pstUsdcRate: stat.pst_usdc_rate_low
          }))
        }
      });

    } catch (error) {
      console.error('❌ Error fetching platform stats:', error);
      next(error);
    }
  }
);

export default router;
