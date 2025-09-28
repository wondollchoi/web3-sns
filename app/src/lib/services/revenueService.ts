/**
 * 💰 수익 API 서비스
 * 
 * 백엔드 수익 API와의 통신을 담당하는 서비스
 * - 광고 수익 관리
 * - PST ↔ USDC 환전
 * - 로열티 시스템
 * - 투자 분석
 */

import apiClient, { ApiResponse, AdRevenue, ExchangeRate, ExchangeRequest } from '../api';

export interface AdRevenueResponse {
  success: boolean;
  data: AdRevenue;
}

export interface ExchangeResponse {
  success: boolean;
  data: {
    transactionId: string;
    fromAmount: number;
    toAmount: number;
    exchangeRate: number;
    fee: number;
    txHash?: string;
  };
}

export interface RoyaltyResponse {
  success: boolean;
  data: {
    totalRoyaltyPST: number;
    claimedRoyaltyPST: number;
    pendingRoyaltyPST: number;
    royalties: Array<{
      postId: number;
      royaltyAmount: number;
      claimed: boolean;
      createdAt: string;
    }>;
  };
}

export interface InvestmentAnalysisResponse {
  success: boolean;
  data: {
    postId: number;
    ownerAddress: string;
    purchasePrice: number;
    purchaseDate: string;
    totalAdRevenue: number;
    unrealizedGain: number;
    realizedGain: number;
    roi: number;
    currentPrice?: number;
    salePrice?: number;
    saleDate?: string;
  };
}

export interface PlatformStatsResponse {
  success: boolean;
  data: {
    pstTotalSupply: number;
    pstCirculatingSupply: number;
    pstBurnedToday: number;
    pstMintedToday: number;
    usdcVolume24h: number;
    usdcLiquidityPool: number;
    activeUsers24h: number;
    newPosts24h: number;
    nftTrades24h: number;
    totalAdRevenue24h: number;
    pstUsdcRateLow: number;
    pstUsdcRateHigh: number;
    lastUpdated: string;
  };
}

/**
 * 광고 수익 추가
 */
export const addAdRevenue = async (revenueData: {
  postId: string;
  creatorAddress: string;
  ownerAddress: string;
  totalRevenuePST: number;
  revenueUSDC: number;
  cpmRate: number;
  engagementBonus: number;
  qualityBonus: number;
}): Promise<AdRevenue> => {
  try {
    const response = await apiClient.post<ApiResponse<AdRevenue>>('/revenue/ads/add', revenueData);
    return response.data.data;
  } catch (error) {
    console.error('❌ Error adding ad revenue:', error);
    throw error;
  }
};

/**
 * 게시물별 광고 수익 조회
 */
export const getPostAdRevenue = async (postId: string): Promise<AdRevenue[]> => {
  try {
    const response = await apiClient.get<ApiResponse<AdRevenue[]>>(`/revenue/ads/${postId}`);
    return response.data.data;
  } catch (error) {
    console.error('❌ Error fetching post ad revenue:', error);
    throw error;
  }
};

/**
 * 사용자별 광고 수익 조회
 */
export const getUserAdRevenue = async (address: string): Promise<AdRevenue[]> => {
  try {
    const response = await apiClient.get<ApiResponse<AdRevenue[]>>(`/revenue/ads/user/${address}`);
    return response.data.data;
  } catch (error) {
    console.error('❌ Error fetching user ad revenue:', error);
    throw error;
  }
};

/**
 * PST를 USDC로 환전
 */
export const exchangePSTToUSDC = async (exchangeData: ExchangeRequest): Promise<ExchangeResponse> => {
  try {
    const response = await apiClient.post<ApiResponse<ExchangeResponse>>('/revenue/exchange/pst-to-usdc', exchangeData);
    return response.data.data;
  } catch (error) {
    console.error('❌ Error exchanging PST to USDC:', error);
    throw error;
  }
};

/**
 * USDC를 PST로 환전
 */
export const exchangeUSDCToPST = async (exchangeData: ExchangeRequest): Promise<ExchangeResponse> => {
  try {
    const response = await apiClient.post<ApiResponse<ExchangeResponse>>('/revenue/exchange/usdc-to-pst', exchangeData);
    return response.data.data;
  } catch (error) {
    console.error('❌ Error exchanging USDC to PST:', error);
    throw error;
  }
};

/**
 * 환율 조회
 */
export const getExchangeRate = async (): Promise<ExchangeRate> => {
  try {
    const response = await apiClient.get<ApiResponse<ExchangeRate>>('/revenue/exchange/rate');
    return response.data.data;
  } catch (error) {
    console.error('❌ Error fetching exchange rate:', error);
    throw error;
  }
};

/**
 * 로열티 조회
 */
export const getRoyalties = async (address: string): Promise<RoyaltyResponse> => {
  try {
    const response = await apiClient.get<ApiResponse<RoyaltyResponse>>(`/revenue/royalties/${address}`);
    return response.data.data;
  } catch (error) {
    console.error('❌ Error fetching royalties:', error);
    throw error;
  }
};

/**
 * 로열티 청구
 */
export const claimRoyalties = async (address: string): Promise<{ success: boolean; message: string; txHash?: string }> => {
  try {
    const response = await apiClient.post<ApiResponse<{ success: boolean; message: string; txHash?: string }>>('/revenue/royalties/claim', {
      userAddress: address
    });
    return response.data.data;
  } catch (error) {
    console.error('❌ Error claiming royalties:', error);
    throw error;
  }
};

/**
 * 투자 분석 조회
 */
export const getInvestmentAnalysis = async (postId: string): Promise<InvestmentAnalysisResponse> => {
  try {
    const response = await apiClient.get<ApiResponse<InvestmentAnalysisResponse>>(`/revenue/investment/${postId}`);
    return response.data.data;
  } catch (error) {
    console.error('❌ Error fetching investment analysis:', error);
    throw error;
  }
};

/**
 * 플랫폼 통계 조회
 */
export const getPlatformStats = async (): Promise<PlatformStatsResponse> => {
  try {
    const response = await apiClient.get<ApiResponse<PlatformStatsResponse>>('/revenue/stats');
    return response.data.data;
  } catch (error) {
    console.error('❌ Error fetching platform stats:', error);
    throw error;
  }
};

/**
 * 광고 수익 청구
 */
export const claimAdRevenue = async (address: string, revenueId: string): Promise<{ success: boolean; message: string; txHash?: string }> => {
  try {
    const response = await apiClient.post<ApiResponse<{ success: boolean; message: string; txHash?: string }>>('/revenue/ads/claim', {
      userAddress: address,
      revenueId
    });
    return response.data.data;
  } catch (error) {
    console.error('❌ Error claiming ad revenue:', error);
    throw error;
  }
};

/**
 * 사용자 수익 대시보드 데이터 조회
 */
export const getUserRevenueDashboard = async (address: string): Promise<{
  totalAdRevenue: number;
  totalRoyalties: number;
  totalExchanges: number;
  pendingClaims: number;
  recentTransactions: Array<{
    type: 'ad_revenue' | 'royalty' | 'exchange';
    amount: number;
    token: 'PST' | 'USDC';
    date: string;
    txHash?: string;
  }>;
}> => {
  try {
    const [adRevenue, royalties, platformStats] = await Promise.all([
      getUserAdRevenue(address),
      getRoyalties(address),
      getPlatformStats()
    ]);

    const totalAdRevenue = adRevenue.reduce((sum, revenue) => sum + revenue.totalRevenuePST, 0);
    const totalRoyalties = royalties.data.totalRoyaltyPST;
    const pendingClaims = royalties.data.pendingRoyaltyPST;

    return {
      totalAdRevenue,
      totalRoyalties,
      totalExchanges: 0, // 별도 API 필요
      pendingClaims,
      recentTransactions: [
        // 최근 거래 내역 (별도 API 필요)
      ]
    };
  } catch (error) {
    console.error('❌ Error fetching user revenue dashboard:', error);
    throw error;
  }
};

/**
 * PST 가격 계산 (USDC 기준)
 */
export const calculatePSTPrice = async (pstAmount: number): Promise<number> => {
  try {
    const exchangeRate = await getExchangeRate();
    return pstAmount * exchangeRate.usdcPerPST;
  } catch (error) {
    console.error('❌ Error calculating PST price:', error);
    throw error;
  }
};

/**
 * USDC 가격 계산 (PST 기준)
 */
export const calculateUSDCPrice = async (usdcAmount: number): Promise<number> => {
  try {
    const exchangeRate = await getExchangeRate();
    return usdcAmount * exchangeRate.pstPerUSDC;
  } catch (error) {
    console.error('❌ Error calculating USDC price:', error);
    throw error;
  }
};

/**
 * 수익 예상 계산
 */
export const calculateExpectedRevenue = async (postId: string, days: number = 30): Promise<{
  estimatedAdRevenue: number;
  estimatedRoyalties: number;
  totalEstimatedRevenue: number;
}> => {
  try {
    const analysis = await getInvestmentAnalysis(postId);
    const dailyRevenue = analysis.data.totalAdRevenue / 30; // 임시 계산
    
    return {
      estimatedAdRevenue: dailyRevenue * days,
      estimatedRoyalties: analysis.data.totalAdRevenue * 0.05, // 5% 로열티
      totalEstimatedRevenue: dailyRevenue * days + analysis.data.totalAdRevenue * 0.05
    };
  } catch (error) {
    console.error('❌ Error calculating expected revenue:', error);
    throw error;
  }
};
