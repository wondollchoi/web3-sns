/**
 * Battle API Service
 *
 * 백엔드 /api/battles 엔드포인트와 통신
 */

import api from './api';

export interface Battle {
  id: string;
  weekNumber: number;
  title: string;
  description?: string;
  startDate: string;
  endDate: string;
  votingStart: string;
  votingEnd: string;
  status: 'upcoming' | 'active' | 'voting' | 'ended';
  entryFee: number;
  prizes: {
    first: number;
    second: number;
    third: number;
  };
  stats: {
    totalParticipants: number;
    totalVotes: number;
    totalPrizePool: number;
  };
}

export interface BattleVideo {
  id: string;
  battleId: string;
  videoUrl: string;
  thumbnailUrl: string;
  title?: string;
  description?: string;
  duration?: number;
  stats: {
    likeCount: number;
    passCount: number;
    totalVotes: number;
  };
  rank?: number;
  prizeAmount: number;
  user: {
    id: string;
    nickname: string;
    displayName?: string;
    profileImage?: string;
    battleWins: number;
  };
  userVote?: 'like' | 'pass' | null;
  createdAt: string;
}

export interface VoteResponse {
  voteType: 'like' | 'pass';
  bonusEarned: number;
  participantId: string;
}

/**
 * 현재 진행 중인 배틀 목록 조회
 */
export const getCurrentBattles = async (): Promise<Battle[]> => {
  const response = await api.get('/battles/current');
  return response.data.data;
};

/**
 * 특정 배틀 상세 정보
 */
export const getBattle = async (battleId: string): Promise<Battle> => {
  const response = await api.get(`/battles/${battleId}`);
  return response.data.data;
};

/**
 * 특정 배틀의 참가 영상 목록
 */
export const getBattleVideos = async (battleId: string): Promise<BattleVideo[]> => {
  const response = await api.get(`/battles/${battleId}/videos`);
  return response.data.data;
};

/**
 * 배틀 참가 (5,000P 차감)
 */
export const participateInBattle = async (
  battleId: string,
  data: {
    videoUrl: string;
    thumbnailUrl: string;
    title?: string;
    description?: string;
    duration?: number;
  }
) => {
  const response = await api.post(`/battles/${battleId}/participate`, data);
  return response.data;
};

/**
 * 투표하기 (500P 보너스)
 */
export const voteOnVideo = async (
  battleId: string,
  participantId: string,
  voteType: 'like' | 'pass'
): Promise<VoteResponse> => {
  const response = await api.post(`/battles/${battleId}/vote`, {
    participantId,
    voteType,
  });
  return response.data.data;
};

/**
 * 내가 투표한 영상 목록
 */
export const getMyVotes = async (battleId: string) => {
  const response = await api.get(`/battles/my-votes/${battleId}`);
  return response.data.data;
};
