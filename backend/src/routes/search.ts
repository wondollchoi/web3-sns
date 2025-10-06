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

export default router;
