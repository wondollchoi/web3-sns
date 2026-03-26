/**
 * Wallet Routes - Phase 0.5
 *
 * 포인트 지갑 및 출금 시스템 API
 */

import express, { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();
const prisma = new PrismaClient();

const WITHDRAWAL_MINIMUM = 50000; // 최소 출금 금액
const WITHDRAWAL_FEE_RATE = 0.03; // 출금 수수료 3%

/**
 * GET /api/wallet/balance
 * 포인트 잔액 조회
 */
router.get('/balance', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        points_balance: true
      }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    res.json({
      success: true,
      data: {
        pointsBalance: Number(user.points_balance),
        canWithdraw: Number(user.points_balance) >= WITHDRAWAL_MINIMUM,
        withdrawalMinimum: WITHDRAWAL_MINIMUM
      }
    });
  } catch (error) {
    console.error('Get balance error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch balance'
    });
  }
});

/**
 * GET /api/wallet/transactions
 * 포인트 거래 내역 조회
 */
router.get('/transactions', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    const { type, limit = 20, offset = 0 } = req.query;

    const where: any = { user_id: userId };

    // 타입 필터 (income/expense)
    if (type === 'income') {
      where.amount = { gt: 0 };
    } else if (type === 'expense') {
      where.amount = { lt: 0 };
    }

    const transactions = await prisma.pointTransaction.findMany({
      where,
      orderBy: {
        created_at: 'desc'
      },
      take: Number(limit),
      skip: Number(offset)
    });

    const total = await prisma.pointTransaction.count({ where });

    res.json({
      success: true,
      data: {
        transactions: transactions.map(tx => ({
          id: tx.id,
          type: tx.type,
          amount: tx.amount,
          description: tx.description,
          balanceBefore: tx.balance_before,
          balanceAfter: tx.balance_after,
          status: tx.status,
          createdAt: tx.created_at
        })),
        pagination: {
          total,
          limit: Number(limit),
          offset: Number(offset),
          hasMore: total > Number(offset) + Number(limit)
        }
      }
    });
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch transactions'
    });
  }
});

/**
 * POST /api/wallet/withdraw
 * 출금 신청
 */
router.post('/withdraw', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    const { amount, bankName, accountNumber, accountHolder } = req.body;

    // 입력 검증
    if (!amount || !bankName || !accountNumber || !accountHolder) {
      return res.status(400).json({
        success: false,
        error: 'All withdrawal information is required'
      });
    }

    const withdrawAmount = Number(amount);

    // 최소 금액 확인
    if (withdrawAmount < WITHDRAWAL_MINIMUM) {
      return res.status(400).json({
        success: false,
        error: `Minimum withdrawal amount is ${WITHDRAWAL_MINIMUM}P`,
        data: {
          minimum: WITHDRAWAL_MINIMUM,
          requested: withdrawAmount
        }
      });
    }

    // 사용자 잔액 확인
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    const currentBalance = Number(user.points_balance);

    if (currentBalance < withdrawAmount) {
      return res.status(400).json({
        success: false,
        error: 'Insufficient balance',
        data: {
          requested: withdrawAmount,
          current: currentBalance,
          needed: withdrawAmount - currentBalance
        }
      });
    }

    // 수수료 계산
    const fee = Math.floor(withdrawAmount * WITHDRAWAL_FEE_RATE);
    const actualAmount = withdrawAmount - fee;

    // 트랜잭션으로 출금 신청 처리
    const result = await prisma.$transaction(async (tx) => {
      // 1. 포인트 차감
      const updatedUser = await tx.user.update({
        where: { id: userId },
        data: {
          points_balance: {
            decrement: withdrawAmount
          }
        }
      });

      // 2. 출금 신청 생성
      const withdrawal = await tx.withdrawal.create({
        data: {
          user_id: userId,
          amount: withdrawAmount,
          fee: fee,
          actual_amount: actualAmount,
          bank_name: bankName,
          account_number: accountNumber,
          account_holder: accountHolder,
          status: 'pending'
        }
      });

      // 3. 포인트 거래 내역 생성
      await tx.pointTransaction.create({
        data: {
          user_id: userId,
          type: 'withdrawal',
          amount: -withdrawAmount,
          description: `출금 신청 (${bankName} ${accountNumber})`,
          related_withdrawal_id: withdrawal.id,
          balance_before: currentBalance,
          balance_after: Number(updatedUser.points_balance),
          status: 'completed'
        }
      });

      return { withdrawal, newBalance: Number(updatedUser.points_balance) };
    });

    res.json({
      success: true,
      message: 'Withdrawal request submitted successfully',
      data: {
        withdrawalId: result.withdrawal.id,
        amount: withdrawAmount,
        fee: fee,
        actualAmount: actualAmount,
        bankName: bankName,
        accountNumber: accountNumber,
        accountHolder: accountHolder,
        status: result.withdrawal.status,
        newBalance: result.newBalance,
        estimatedProcessingDays: '3-5 영업일'
      }
    });
  } catch (error) {
    console.error('Withdraw error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to process withdrawal request'
    });
  }
});

/**
 * GET /api/wallet/withdrawals
 * 출금 신청 내역 조회
 */
router.get('/withdrawals', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.userId;
    const { status, limit = 10, offset = 0 } = req.query;

    const where: any = { user_id: userId };

    if (status) {
      where.status = status;
    }

    const withdrawals = await prisma.withdrawal.findMany({
      where,
      orderBy: {
        created_at: 'desc'
      },
      take: Number(limit),
      skip: Number(offset)
    });

    const total = await prisma.withdrawal.count({ where });

    res.json({
      success: true,
      data: {
        withdrawals: withdrawals.map(w => ({
          id: w.id,
          amount: w.amount,
          fee: w.fee,
          actualAmount: w.actual_amount,
          bankName: w.bank_name,
          accountNumber: w.account_number,
          accountHolder: w.account_holder,
          status: w.status,
          adminNote: w.admin_note,
          createdAt: w.created_at,
          processedAt: w.processed_at
        })),
        pagination: {
          total,
          limit: Number(limit),
          offset: Number(offset),
          hasMore: total > Number(offset) + Number(limit)
        }
      }
    });
  } catch (error) {
    console.error('Get withdrawals error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch withdrawals'
    });
  }
});

/**
 * GET /api/wallet/withdrawal/:id
 * 특정 출금 신청 상세 조회
 */
router.get('/withdrawal/:id', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user?.userId;

    const withdrawal = await prisma.withdrawal.findFirst({
      where: {
        id,
        user_id: userId
      }
    });

    if (!withdrawal) {
      return res.status(404).json({
        success: false,
        error: 'Withdrawal not found'
      });
    }

    res.json({
      success: true,
      data: {
        id: withdrawal.id,
        amount: withdrawal.amount,
        fee: withdrawal.fee,
        actualAmount: withdrawal.actual_amount,
        bankName: withdrawal.bank_name,
        accountNumber: withdrawal.account_number,
        accountHolder: withdrawal.account_holder,
        status: withdrawal.status,
        adminNote: withdrawal.admin_note,
        createdAt: withdrawal.created_at,
        processedAt: withdrawal.processed_at,
        transactionId: withdrawal.transaction_id
      }
    });
  } catch (error) {
    console.error('Get withdrawal error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch withdrawal'
    });
  }
});

/**
 * POST /api/wallet/withdrawal/:id/cancel
 * 출금 신청 취소 (pending 상태에서만 가능)
 */
router.post('/withdrawal/:id/cancel', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user?.userId;

    const withdrawal = await prisma.withdrawal.findFirst({
      where: {
        id,
        user_id: userId
      }
    });

    if (!withdrawal) {
      return res.status(404).json({
        success: false,
        error: 'Withdrawal not found'
      });
    }

    // pending 상태에서만 취소 가능
    if (withdrawal.status !== 'pending') {
      return res.status(400).json({
        success: false,
        error: 'Only pending withdrawals can be cancelled'
      });
    }

    // 트랜잭션으로 취소 처리
    await prisma.$transaction(async (tx) => {
      // 1. 출금 상태 변경
      await tx.withdrawal.update({
        where: { id },
        data: {
          status: 'cancelled',
          processed_at: new Date()
        }
      });

      // 2. 포인트 환불
      const user = await tx.user.findUnique({
        where: { id: userId }
      });

      const currentBalance = Number(user?.points_balance || 0);

      await tx.user.update({
        where: { id: userId },
        data: {
          points_balance: {
            increment: withdrawal.amount
          }
        }
      });

      // 3. 환불 거래 내역 생성
      await tx.pointTransaction.create({
        data: {
          user_id: userId,
          type: 'withdrawal_refund',
          amount: withdrawal.amount,
          description: `출금 취소 환불`,
          related_withdrawal_id: id,
          balance_before: currentBalance,
          balance_after: currentBalance + withdrawal.amount,
          status: 'completed'
        }
      });
    });

    res.json({
      success: true,
      message: 'Withdrawal cancelled successfully'
    });
  } catch (error) {
    console.error('Cancel withdrawal error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to cancel withdrawal'
    });
  }
});

export default router;
