import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { optionalAuth } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

/**
 * GET /api/search
 * Search for posts and users
 */
router.get('/', optionalAuth, async (req, res): Promise<void> => {
  try {
    const { q, type = 'all' } = req.query;

    if (!q || typeof q !== 'string') {
      res.status(400).json({ error: 'Query parameter required' });
      return;
    }

    const results: any[] = [];

    // Search users
    if (type === 'all' || type === 'users') {
      const users = await prisma.user.findMany({
        where: {
          OR: [
            { nickname: { contains: q, mode: 'insensitive' } },
            { display_name: { contains: q, mode: 'insensitive' } },
            { wallet_address: { contains: q, mode: 'insensitive' } },
          ],
        },
        take: 10,
        select: {
          wallet_address: true,
          nickname: true,
          display_name: true,
          profile_image: true,
          is_verified: true,
        },
      });

      results.push(
        ...users.map((user) => ({
          type: 'user',
          id: user.wallet_address,
          username: user.nickname || user.display_name,
          address: user.wallet_address,
          profileImage: user.profile_image,
        }))
      );
    }

    // Search posts
    if (type === 'all' || type === 'posts') {
      const posts = await prisma.post.findMany({
        where: {
          OR: [
            { title: { contains: q, mode: 'insensitive' } },
            { description: { contains: q, mode: 'insensitive' } },
          ],
        },
        take: 10,
        include: {
          creator: {
            select: {
              wallet_address: true,
              nickname: true,
              display_name: true,
              profile_image: true,
            },
          },
        },
      });

      results.push(
        ...posts.map((post) => ({
          type: 'post',
          id: post.token_id.toString(),
          title: post.title,
          content: post.description,
          mediaUrl: post.ipfs_hash
            ? `https://gateway.pinata.cloud/ipfs/${post.ipfs_hash}`
            : undefined,
        }))
      );
    }

    res.json({ results });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * GET /api/search/users
 * Search for users (Phase 0.5)
 */
router.get('/users', async (req, res): Promise<void> => {
  try {
    const { q, limit = 20 } = req.query;

    if (!q || typeof q !== 'string') {
      res.status(400).json({
        success: false,
        error: 'Query parameter required'
      });
      return;
    }

    const users = await prisma.user.findMany({
      where: {
        OR: [
          { nickname: { contains: q, mode: 'insensitive' } },
          { display_name: { contains: q, mode: 'insensitive' } }
        ]
      },
      take: Number(limit),
      select: {
        id: true,
        nickname: true,
        display_name: true,
        profile_image: true,
        battle_wins: true,
        is_verified: true
      },
      orderBy: {
        battle_wins: 'desc'
      }
    });

    res.json({
      success: true,
      data: users.map(user => ({
        id: user.id,
        nickname: user.nickname,
        displayName: user.display_name,
        profileImage: user.profile_image,
        battleWins: user.battle_wins,
        isVerified: user.is_verified
      }))
    });
  } catch (error) {
    console.error('Search users error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to search users'
    });
  }
});

/**
 * GET /api/search/hashtags
 * Search for hashtags (Phase 0.5)
 */
router.get('/hashtags', async (req, res): Promise<void> => {
  try {
    const { q, limit = 10 } = req.query;

    if (!q || typeof q !== 'string') {
      res.status(400).json({
        success: false,
        error: 'Query parameter required'
      });
      return;
    }

    const hashtags = await prisma.hashtagStats.findMany({
      where: {
        tag: {
          contains: q,
          mode: 'insensitive'
        }
      },
      take: Number(limit),
      orderBy: {
        post_count: 'desc'
      }
    });

    res.json({
      success: true,
      data: hashtags.map(tag => ({
        tag: tag.tag,
        postCount: tag.post_count
      }))
    });
  } catch (error) {
    console.error('Search hashtags error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to search hashtags'
    });
  }
});

/**
 * GET /api/search/trending
 * Get trending hashtags (Phase 0.5)
 */
router.get('/trending', async (req, res): Promise<void> => {
  try {
    const { limit = 10 } = req.query;

    const trending = await prisma.hashtagStats.findMany({
      take: Number(limit),
      orderBy: {
        post_count: 'desc'
      }
    });

    res.json({
      success: true,
      data: trending.map(tag => ({
        tag: tag.tag,
        postCount: tag.post_count
      }))
    });
  } catch (error) {
    console.error('Get trending hashtags error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch trending hashtags'
    });
  }
});

export default router;
