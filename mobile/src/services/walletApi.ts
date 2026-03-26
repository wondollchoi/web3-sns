/**
 * Wallet API Service
 *
 * 백엔드 /api/wallet 엔드포인트와 통신
 */

import api from './api';

export interface PointTransaction {
  id: string;
  type: string;
  amount: number;
  description: string;
  balanceBefore: number;
  balanceAfter: number;
  status: string;
  createdAt: string;
}

export interface Withdrawal {
  id: string;
  amount: number;
  fee: number;
  actualAmount: number;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  status: 'pending' | 'processing' | 'completed' | 'rejected' | 'cancelled';
  adminNote?: string;
  createdAt: string;
  processedAt?: string;
}

/**
 * 포인트 잔액 조회
 */
export const getBalance = async () => {
  const response = await api.get('/wallet/balance');
  return response.data.data;
};

/**
 * 포인트 거래 내역
 */
export const getTransactions = async (params?: {
  type?: 'income' | 'expense' | 'all';
  limit?: number;
  offset?: number;
}): Promise<{ transactions: PointTransaction[]; pagination: any }> => {
  const response = await api.get('/wallet/transactions', { params });
  return response.data.data;
};

/**
 * 출금 신청
 */
export const requestWithdrawal = async (data: {
  amount: number;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
}) => {
  const response = await api.post('/wallet/withdraw', data);
  return response.data;
};

/**
 * 출금 신청 내역
 */
export const getWithdrawals = async (params?: {
  status?: string;
  limit?: number;
  offset?: number;
}): Promise<{ withdrawals: Withdrawal[]; pagination: any }> => {
  const response = await api.get('/wallet/withdrawals', { params });
  return response.data.data;
};

/**
 * 출금 취소
 */
export const cancelWithdrawal = async (withdrawalId: string) => {
  const response = await api.post(`/wallet/withdrawal/${withdrawalId}/cancel`);
  return response.data;
};
