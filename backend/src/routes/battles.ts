/**
 * Battle Routes - Phase 0.5
 *
 * Weekly Dance Battle 시스템 API
 */

import express, { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();
const prisma = new PrismaClient();

/**
 * GET /api/battles/current
 * 현재 진행 중인 배틀 목록 조회
 */
router.get('/current', async (req: Request, res: Response) => {
  try {
    const now = new Date();

    const battles = await prisma.battle.findMany({
      where: {
        OR: [
          { status: 'active' },
          { status: 'voting' },
          {
            status: 'upcoming',
            start_date: {
              lte: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000) // 다음 7일 이내
            }
          }
        ]
      },
      orderBy: {
        start_date: 'asc'
      },
      include: {
        _count: {
          select: {
            participants: true,
            votes: true
          }
        }
      }
    });

    res.json({
      success: true,
      data: battles.map(battle => ({
        id: battle.id,
        weekNumber: battle.week_number,
        title: battle.title,
        description: battle.description,
        startDate: battle.start_date,
        endDate: battle.end_date,
        votingStart: battle.voting_start,
        votingEnd: battle.voting_end,
        status: battle.status,
        entryFee: battle.entry_fee,
        prizes: {
          first: battle.prize_1st,
          second: battle.prize_2nd,
          third: battle.prize_3rd
        },
        stats: {
          totalParticipants: battle.total_participants,
          totalVotes: battle.total_votes,
          totalPrizePool: battle.total_prize_pool
        }
      }))
    });
  } catch (error) {
    console.error('Get current battles error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch battles'
    });
  }
});

/**
 * GET /api/battles/:id
 * 특정 배틀 상세 정보
 */
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const battle = await prisma.battle.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            participants: true,
            votes: true
          }
        }
      }
    });

    if (!battle) {
      return res.status(404).json({
        success: false,
        error: 'Battle not found'
      });
    }

    res.json({
      success: true,
      data: {
        id: battle.id,
        weekNumber: battle.week_number,
        title: battle.title,
        description: battle.description,
        startDate: battle.start_date,
        endDate: battle.end_date,
        votingStart: battle.voting_start,
        votingEnd: battle.voting_end,
        status: battle.status,
        entryFee: battle.entry_fee,
        prizes: {
          first: battle.prize_1st,
          second: battle.prize_2nd,
          third: battle.prize_3rd
        },
        stats: {
          totalParticipants: battle.total_participants,
          totalVotes: battle.total_votes,
          totalPrizePool: battle.total_prize_pool
        }
      }
    });
  } catch (error) {
    console.error('Get battle error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch battle'
    });
  }
});

/**
 * GET /api/battles/:id/videos
 * 특정 배틀의 참가 영상 목록
 */
router.get('/:id/videos', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user?.userId;

    // 배틀 확인
    const battle = await prisma.battle.findUnique({
      where: { id }
    });

    if (!battle) {
      return res.status(404).json({
        success: false,
        error: 'Battle not found'
      });
    }

    // 참가 영상 목록 조회
    const participants = await prisma.battleParticipant.findMany({
      where: {
        battle_id: id,
        status: 'active'
      },
      include: {
        user: {
          select: {
            id: true,
            nickname: true,
            display_name: true,
            profile_image: true,
            battle_wins: true
          }
        },
        votes: userId ? {
          where: {
            voter_id: userId
          },
          select: {
            vote_type: true
          }
        } : false
      },
      orderBy: {
        like_count: 'desc'
      }
    });

    res.json({
      success: true,
      data: participants.map(p => ({
        id: p.id,
        battleId: p.battle_id,
        videoUrl: p.video_url,
        thumbnailUrl: p.thumbnail_url,
        title: p.title,
        description: p.description,
        duration: p.duration,
        stats: {
          likeCount: p.like_count,
          passCount: p.pass_count,
          totalVotes: p.total_votes
        },
        rank: p.rank,
        prizeAmount: p.prize_amount,
        user: {
          id: p.user.id,
          nickname: p.user.nickname,
          displayName: p.user.display_name,
          profileImage: p.user.profile_image,
          battleWins: p.user.battle_wins
        },
        userVote: Array.isArray(p.votes) && p.votes.length > 0
          ? p.votes[0].vote_type
          : null,
        createdAt: p.created_at
      }))
    });
  } catch (error) {
    console.error('Get battle videos error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch battle videos'
    });
  }
});

/**
 * POST /api/battles/:id/participate
 * 배틀 참가 (5,000P 차감)
 */
router.post('/:id/participate', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user?.userId;
    const { videoUrl, thumbnailUrl, title, description, duration } = req.body;

    // 입력 검증
    if (!videoUrl || !thumbnailUrl) {
      return res.status(400).json({
        success: false,
        error: 'Video URL and thumbnail URL are required'
      });
    }

    // 배틀 확인
    const battle = await prisma.battle.findUnique({
      where: { id }
    });

    if (!battle) {
      return res.status(404).json({
        success: false,
        error: 'Battle not found'
      });
    }

    // 배틀 상태 확인 (active 상태에서만 참가 가능)
    if (battle.status !== 'active') {
      return res.status(400).json({
        success: false,
        error: 'Battle is not accepting participants'
      });
    }

    // 사용자 포인트 확인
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
    const entryFee = battle.entry_fee;

    if (currentBalance < entryFee) {
      return res.status(400).json({
        success: false,
        error: 'Insufficient points',
        data: {
          required: entryFee,
          current: currentBalance,
          needed: entryFee - currentBalance
        }
      });
    }

    // 트랜잭션으로 참가 처리
    const result = await prisma.$transaction(async (tx) => {
      // 1. 포인트 차감
      const updatedUser = await tx.user.update({
        where: { id: userId },
        data: {
          points_balance: {
            decrement: entryFee
          }
        }
      });

      // 2. 참가 영상 생성
      const participant = await tx.battleParticipant.create({
        data: {
          battle_id: id,
          user_id: userId,
          video_url: videoUrl,
          thumbnail_url: thumbnailUrl,
          title: title || null,
          description: description || null,
          duration: duration || null,
          entry_fee_paid: entryFee
        },
        include: {
          user: {
            select: {
              id: true,
              nickname: true,
              display_name: true,
              profile_image: true
            }
          }
        }
      });

      // 3. 포인트 거래 내역 생성
      await tx.pointTransaction.create({
        data: {
          user_id: userId,
          type: 'battle_entry_fee',
          amount: -entryFee,
          description: `${battle.title} 참가 비용`,
          related_battle_id: id,
          related_participant_id: participant.id,
          balance_before: currentBalance,
          balance_after: Number(updatedUser.points_balance),
          status: 'completed'
        }
      });

      // 4. 배틀 통계 업데이트
      await tx.battle.update({
        where: { id },
        data: {
          total_participants: {
            increment: 1
          },
          total_prize_pool: {
            increment: entryFee
          }
        }
      });

      return { participant, newBalance: Number(updatedUser.points_balance) };
    });

    res.json({
      success: true,
      message: 'Successfully joined the battle',
      data: {
        participant: {
          id: result.participant.id,
          battleId: result.participant.battle_id,
          videoUrl: result.participant.video_url,
          thumbnailUrl: result.participant.thumbnail_url,
          title: result.participant.title,
          description: result.participant.description
        },
        pointsBalance: result.newBalance,
        entryFeePaid: entryFee
      }
    });
  } catch (error) {
    console.error('Participate in battle error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to participate in battle'
    });
  }
});

/**
 * POST /api/battles/:id/vote
 * 투표하기 (Like or Pass)
 */
router.post('/:id/vote', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user?.userId;
    const { participantId, voteType } = req.body;

    // 입력 검증
    if (!participantId || !voteType || !['like', 'pass'].includes(voteType)) {
      return res.status(400).json({
        success: false,
        error: 'Valid participant ID and vote type (like/pass) are required'
      });
    }

    // 배틀 확인
    const battle = await prisma.battle.findUnique({
      where: { id }
    });

    if (!battle) {
      return res.status(404).json({
        success: false,
        error: 'Battle not found'
      });
    }

    // 투표 기간 확인
    if (battle.status !== 'voting') {
      return res.status(400).json({
        success: false,
        error: 'Voting is not open for this battle'
      });
    }

    // 참가자 확인
    const participant = await prisma.battleParticipant.findUnique({
      where: { id: participantId }
    });

    if (!participant || participant.battle_id !== id) {
      return res.status(404).json({
        success: false,
        error: 'Participant not found'
      });
    }

    // 중복 투표 확인
    const existingVote = await prisma.battleVote.findUnique({
      where: {
        battle_id_participant_id_voter_id: {
          battle_id: id,
          participant_id: participantId,
          voter_id: userId
        }
      }
    });

    if (existingVote) {
      return res.status(400).json({
        success: false,
        error: 'You have already voted for this video'
      });
    }

    // 트랜잭션으로 투표 처리
    const result = await prisma.$transaction(async (tx) => {
      // 1. 투표 생성
      const vote = await tx.battleVote.create({
        data: {
          battle_id: id,
          participant_id: participantId,
          voter_id: userId,
          vote_type: voteType,
          bonus_earned: 500,
          bonus_paid: false
        }
      });

      // 2. 참가자 투표 수 업데이트
      await tx.battleParticipant.update({
        where: { id: participantId },
        data: {
          ...(voteType === 'like'
            ? { like_count: { increment: 1 } }
            : { pass_count: { increment: 1 } }),
          total_votes: { increment: 1 }
        }
      });

      // 3. 배틀 총 투표 수 업데이트
      await tx.battle.update({
        where: { id },
        data: {
          total_votes: { increment: 1 }
        }
      });

      // 4. 투표 보너스 지급 (일단 pending으로, 배치 작업으로 나중에 지급)
      const user = await tx.user.findUnique({
        where: { id: userId }
      });

      const currentBalance = Number(user?.points_balance || 0);

      await tx.user.update({
        where: { id: userId },
        data: {
          points_balance: {
            increment: 500
          }
        }
      });

      await tx.pointTransaction.create({
        data: {
          user_id: userId,
          type: 'voting_bonus',
          amount: 500,
          description: `${battle.title} 투표 참여 보너스`,
          related_battle_id: id,
          balance_before: currentBalance,
          balance_after: currentBalance + 500,
          status: 'completed'
        }
      });

      return vote;
    });

    res.json({
      success: true,
      message: 'Vote recorded successfully',
      data: {
        voteType: result.vote_type,
        bonusEarned: 500,
        participantId: participantId
      }
    });
  } catch (error) {
    console.error('Vote error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to record vote'
    });
  }
});

/**
 * GET /api/battles/my-votes/:battleId
 * 내가 투표한 영상 목록
 */
router.get('/my-votes/:battleId', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { battleId } = req.params;
    const userId = (req as any).user?.userId;

    const votes = await prisma.battleVote.findMany({
      where: {
        battle_id: battleId,
        voter_id: userId
      },
      include: {
        participant: {
          include: {
            user: {
              select: {
                id: true,
                nickname: true,
                display_name: true,
                profile_image: true
              }
            }
          }
        }
      },
      orderBy: {
        created_at: 'desc'
      }
    });

    res.json({
      success: true,
      data: votes.map(vote => ({
        id: vote.id,
        voteType: vote.vote_type,
        bonusEarned: vote.bonus_earned,
        createdAt: vote.created_at,
        participant: {
          id: vote.participant.id,
          videoUrl: vote.participant.video_url,
          thumbnailUrl: vote.participant.thumbnail_url,
          title: vote.participant.title,
          stats: {
            likeCount: vote.participant.like_count,
            passCount: vote.participant.pass_count
          },
          user: vote.participant.user
        }
      }))
    });
  } catch (error) {
    console.error('Get my votes error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch votes'
    });
  }
});

export default router;
