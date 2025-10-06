import { Router } from 'express';
import { randomBytes } from 'crypto';
import { verifyMessage } from 'ethers';
import jwt from 'jsonwebtoken';

const router = Router();

// 🔐 Nonce 저장소 (프로덕션에서는 Redis 사용 권장)
const nonces = new Map<string, { nonce: string; timestamp: number }>();

// 🔑 JWT Secret (환경변수에서 가져오기, 없으면 기본값)
const JWT_SECRET = process.env.JWT_SECRET || 'web3-sns-secret-key-change-in-production';
const NONCE_EXPIRY = 5 * 60 * 1000; // 5분

/**
 * POST /api/auth/challenge
 * 로그인 챌린지 nonce 생성
 */
router.post('/challenge', async (req, res): Promise<void> => {
  try {
    const { walletAddress } = req.body;

    if (!walletAddress || !walletAddress.match(/^0x[a-fA-F0-9]{40}$/)) {
      res.status(400).json({ error: 'Valid wallet address required' });
      return;
    }

    // 🎲 고유한 nonce 생성
    const nonce = randomBytes(32).toString('hex');
    const message = `Sign this message to authenticate with Web3 SNS.\n\nNonce: ${nonce}\nWallet: ${walletAddress.toLowerCase()}`;

    // 💾 nonce 저장 (5분 유효)
    nonces.set(walletAddress.toLowerCase(), {
      nonce,
      timestamp: Date.now()
    });

    console.log(`🎲 Generated nonce for ${walletAddress}: ${nonce}`);

    res.json({
      message,
      nonce
    });
  } catch (error) {
    console.error('❌ Challenge generation error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * POST /api/auth/verify
 * 지갑 서명 검증 및 JWT 발급
 */
router.post('/verify', async (req, res): Promise<void> => {
  try {
    const { walletAddress, signature, message } = req.body;

    if (!walletAddress || !signature || !message) {
      res.status(400).json({ error: 'Wallet address, signature, and message required' });
      return;
    }

    // ✅ nonce 검증
    const storedNonce = nonces.get(walletAddress.toLowerCase());

    if (!storedNonce) {
      res.status(401).json({ error: 'No challenge found. Request a new challenge.' });
      return;
    }

    // ⏰ nonce 만료 확인
    if (Date.now() - storedNonce.timestamp > NONCE_EXPIRY) {
      nonces.delete(walletAddress.toLowerCase());
      res.status(401).json({ error: 'Challenge expired. Request a new challenge.' });
      return;
    }

    // ✅ 서명 검증
    try {
      const recoveredAddress = verifyMessage(message, signature);

      if (recoveredAddress.toLowerCase() !== walletAddress.toLowerCase()) {
        res.status(401).json({ error: 'Invalid signature' });
        return;
      }
    } catch (error) {
      console.error('❌ Signature verification failed:', error);
      res.status(401).json({ error: 'Signature verification failed' });
      return;
    }

    // 🧹 사용된 nonce 삭제 (재사용 방지)
    nonces.delete(walletAddress.toLowerCase());

    // 🎫 JWT 토큰 발급 (24시간 유효)
    const token = jwt.sign(
      {
        walletAddress: walletAddress.toLowerCase(),
        iat: Math.floor(Date.now() / 1000)
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    console.log(`✅ Authentication successful for ${walletAddress}`);

    res.json({
      success: true,
      token,
      walletAddress: walletAddress.toLowerCase(),
      expiresIn: 86400 // 24 hours in seconds
    });
  } catch (error) {
    console.error('❌ Verification error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * 🧹 만료된 nonce 정리 (5분마다 실행)
 */
setInterval(() => {
  const now = Date.now();
  let cleaned = 0;

  for (const [address, data] of nonces.entries()) {
    if (now - data.timestamp > NONCE_EXPIRY) {
      nonces.delete(address);
      cleaned++;
    }
  }

  if (cleaned > 0) {
    console.log(`🧹 Cleaned ${cleaned} expired nonces`);
  }
}, 5 * 60 * 1000);

export default router;
