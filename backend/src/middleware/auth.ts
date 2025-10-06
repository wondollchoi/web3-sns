/**
 * 🔐 JWT 인증 미들웨어
 *
 * API 요청 시 JWT 토큰 검증:
 * - Authorization 헤더에서 토큰 추출
 * - 토큰 검증 및 디코딩
 * - req.user에 지갑 주소 설정
 */

import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'web3-sns-secret-key-change-in-production';

// 🔑 JWT 페이로드 타입
interface JWTPayload {
  walletAddress: string;
  iat: number;
  exp: number;
}

// 🔧 Express Request에 user 필드 추가
declare global {
  namespace Express {
    interface Request {
      user?: {
        walletAddress: string;
      };
    }
  }
}

/**
 * ✅ JWT 토큰 검증 미들웨어
 */
export function authMiddleware(req: Request, res: Response, next: NextFunction): void {
  try {
    // 📨 Authorization 헤더에서 토큰 추출
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      res.status(401).json({ error: 'Authorization header missing' });
      return;
    }

    // 🎫 Bearer 토큰 형식 확인
    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      res.status(401).json({ error: 'Invalid authorization format. Use: Bearer <token>' });
      return;
    }

    const token = parts[1];

    // ✅ 토큰 검증 및 디코딩
    const decoded = jwt.verify(token, JWT_SECRET) as JWTPayload;

    // 👤 요청 객체에 사용자 정보 추가
    req.user = {
      walletAddress: decoded.walletAddress
    };

    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      res.status(401).json({ error: 'Token expired' });
      return;
    }

    if (error instanceof jwt.JsonWebTokenError) {
      res.status(401).json({ error: 'Invalid token' });
      return;
    }

    console.error('❌ JWT authentication error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

/**
 * 🔓 선택적 JWT 인증 미들웨어 (토큰 없어도 진행)
 */
export function optionalAuth(req: Request, res: Response, next: NextFunction): void {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      next();
      return;
    }

    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      next();
      return;
    }

    const token = parts[1];

    try {
      const decoded = jwt.verify(token, JWT_SECRET) as JWTPayload;
      req.user = {
        walletAddress: decoded.walletAddress
      };
    } catch {
      // 토큰이 유효하지 않아도 계속 진행
    }

    next();
  } catch (error) {
    console.error('❌ Optional JWT authentication error:', error);
    next();
  }
}

/**
 * 🎯 사용법:
 *
 * // 필수 인증
 * router.get('/protected', authMiddleware, (req, res) => {
 *   const { walletAddress } = req.user!;
 *   res.json({ message: `Hello ${walletAddress}` });
 * });
 *
 * // 선택적 인증
 * router.get('/public', optionalAuth, (req, res) => {
 *   const walletAddress = req.user?.walletAddress;
 *   res.json({ user: walletAddress || 'anonymous' });
 * });
 */
