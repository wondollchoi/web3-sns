/**
 * Battle Custom Hooks
 *
 * React Query를 사용한 배틀 데이터 관리
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getCurrentBattles,
  getBattleVideos,
  voteOnVideo,
  getBattle,
} from '../services/battleApi';

/**
 * 현재 진행 중인 배틀 목록
 */
export const useCurrentBattles = () => {
  return useQuery({
    queryKey: ['battles', 'current'],
    queryFn: getCurrentBattles,
  });
};

/**
 * 특정 배틀의 영상 목록
 */
export const useBattleVideos = (battleId: string | null) => {
  return useQuery({
    queryKey: ['battles', battleId, 'videos'],
    queryFn: () => getBattleVideos(battleId!),
    enabled: !!battleId, // battleId가 있을 때만 쿼리 실행
  });
};

/**
 * 투표하기 (Mutation)
 */
export const useVote = (battleId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      participantId,
      voteType,
    }: {
      participantId: string;
      voteType: 'like' | 'pass';
    }) => voteOnVideo(battleId, participantId, voteType),

    // 투표 성공 후 영상 목록 다시 불러오기
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['battles', battleId, 'videos'],
      });
    },
  });
};

/**
 * 특정 배틀 상세 정보
 */
export const useBattle = (battleId: string | null) => {
  return useQuery({
    queryKey: ['battles', battleId],
    queryFn: () => getBattle(battleId!),
    enabled: !!battleId,
  });
};
