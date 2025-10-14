/**
 * 소셜 로그인 인증 라우트 (Phase 1)
 *
 * 지원 로그인:
 * - 카카오 로그인
 * - 구글 로그인
 * - Apple 로그인
 * - 이메일/비밀번호
 */

import express, { Request, Response } from 'express';
import axios from 'axios';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';

const router = express.Router();
const prisma = new PrismaClient();

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const JWT_EXPIRES_IN = '7d';

// ============================================
// 카카오 로그인
// ============================================
router.post('/kakao', async (req: Request, res: Response): Promise<any> => {
  try {
    const { accessToken } = req.body;

    if (!accessToken) {
      return res.status(400).json({ error: 'Access token is required' });
    }

    // 1. 카카오 API로 사용자 정보 조회
    const kakaoResponse = await axios.get('https://kapi.kakao.com/v2/user/me', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    const kakaoUser = kakaoResponse.data;
    const kakaoId = String(kakaoUser.id);
    const email = kakaoUser.kakao_account?.email;
    const nickname = kakaoUser.properties?.nickname || `user_${kakaoId.slice(0, 8)}`;
    const profileImage = kakaoUser.properties?.profile_image;

    // 2. DB에서 사용자 조회 또는 생성
    let user = await prisma.user.findUnique({
      where: { kakao_id: kakaoId },
    });

    let isNewUser = false;

    if (!user) {
      // 신규 사용자 생성
      user = await prisma.user.create({
        data: {
          kakao_id: kakaoId,
          email: email || undefined,
          nickname: nickname,
          display_name: nickname,
          profile_image: profileImage,
          is_verified: false,
        },
      });
      isNewUser = true;
    }

    // 3. JWT 토큰 생성
    const token = jwt.sign(
      {
        userId: user.id,
        kakaoId: user.kakao_id,
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    // 4. 응답
    return res.json({
      token,
      user: {
        id: user.id,
        nickname: user.nickname,
        displayName: user.display_name,
        profileImage: user.profile_image,
        email: user.email,
        streetDanceStyles: user.street_dance_styles,
        battleWins: user.battle_wins,
        pointsBalance: user.points_balance,
      },
      isNewUser,
    });
  } catch (error: any) {
    console.error('Kakao login error:', error.response?.data || error.message);
    return res.status(500).json({
      error: 'Kakao login failed',
      details: error.response?.data || error.message,
    });
  }
});

// ============================================
// 구글 로그인
// ============================================
router.post('/google', async (req: Request, res: Response): Promise<any> => {
  try {
    const { idToken } = req.body;

    if (!idToken) {
      return res.status(400).json({ error: 'ID token is required' });
    }

    // Google ID Token 검증
    const googleResponse = await axios.get(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${idToken}`
    );

    const googleUser = googleResponse.data;
    const googleId = googleUser.sub;
    const email = googleUser.email;
    const nickname = googleUser.name || `user_${googleId.slice(0, 8)}`;
    const profileImage = googleUser.picture;

    // DB에서 사용자 조회 또는 생성
    let user = await prisma.user.findUnique({
      where: { google_id: googleId },
    });

    let isNewUser = false;

    if (!user) {
      user = await prisma.user.create({
        data: {
          google_id: googleId,
          email: email,
          nickname: nickname,
          display_name: nickname,
          profile_image: profileImage,
          is_verified: googleUser.email_verified || false,
        },
      });
      isNewUser = true;
    }

    // JWT 토큰 생성
    const token = jwt.sign(
      {
        userId: user.id,
        googleId: user.google_id,
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    // 응답
    return res.json({
      token,
      user: {
        id: user.id,
        nickname: user.nickname,
        displayName: user.display_name,
        profileImage: user.profile_image,
        email: user.email,
        streetDanceStyles: user.street_dance_styles,
        battleWins: user.battle_wins,
        pointsBalance: user.points_balance,
      },
      isNewUser,
    });
  } catch (error: any) {
    console.error('Google login error:', error.response?.data || error.message);
    return res.status(500).json({
      error: 'Google login failed',
      details: error.response?.data || error.message,
    });
  }
});

// ============================================
// Apple 로그인
// ============================================
router.post('/apple', async (req: Request, res: Response): Promise<any> => {
  try {
    const { identityToken, user: appleUser } = req.body;

    if (!identityToken) {
      return res.status(400).json({ error: 'Identity token is required' });
    }

    // Apple ID Token 디코딩 (간단한 버전, 프로덕션에서는 apple-signin-auth 사용)
    const decoded = jwt.decode(identityToken) as any;
    const appleId = decoded.sub;
    const email = decoded.email;

    // DB에서 사용자 조회 또는 생성
    let user = await prisma.user.findUnique({
      where: { apple_id: appleId },
    });

    let isNewUser = false;

    if (!user) {
      const nickname = appleUser?.name || `user_${appleId.slice(0, 8)}`;
      user = await prisma.user.create({
        data: {
          apple_id: appleId,
          email: email,
          nickname: nickname,
          display_name: nickname,
          is_verified: decoded.email_verified || false,
        },
      });
      isNewUser = true;
    }

    // JWT 토큰 생성
    const token = jwt.sign(
      {
        userId: user.id,
        appleId: user.apple_id,
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    // 응답
    return res.json({
      token,
      user: {
        id: user.id,
        nickname: user.nickname,
        displayName: user.display_name,
        profileImage: user.profile_image,
        email: user.email,
        streetDanceStyles: user.street_dance_styles,
        battleWins: user.battle_wins,
        pointsBalance: user.points_balance,
      },
      isNewUser,
    });
  } catch (error: any) {
    console.error('Apple login error:', error);
    return res.status(500).json({
      error: 'Apple login failed',
      details: error.message,
    });
  }
});

// ============================================
// 이메일/비밀번호 회원가입
// ============================================
router.post('/register', async (req: Request, res: Response): Promise<any> => {
  try {
    const {
      email,
      password,
      nickname,
      displayName,
      phoneNumber,
      phoneVerified,
      termsAgreed,
      privacyAgreed,
      marketingAgreed,
    } = req.body;

    if (!email || !password || !nickname) {
      return res.status(400).json({
        error: 'Email, password, and nickname are required',
      });
    }

    // 약관 동의 확인 (필수)
    if (!termsAgreed || !privacyAgreed) {
      return res.status(400).json({
        error: 'Terms and privacy policy agreement required',
      });
    }

    // 휴대폰 인증 확인 (선택)
    if (phoneNumber && !phoneVerified) {
      return res.status(400).json({
        error: 'Phone number verification required',
      });
    }

    // ���메일 중복 확인
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return res.status(409).json({ error: 'Email already exists' });
    }

    // 닉네임 중복 확인
    const existingNickname = await prisma.user.findUnique({
      where: { nickname },
    });

    if (existingNickname) {
      return res.status(409).json({ error: 'Nickname already taken' });
    }

    // 비밀번호 해싱
    const passwordHash = await bcrypt.hash(password, 10);

    // 사용자 생성
    const now = new Date();
    const user = await prisma.user.create({
      data: {
        email,
        password_hash: passwordHash,
        nickname,
        display_name: displayName || nickname,
        phone_number: phoneNumber || undefined,
        phone_verified: phoneVerified || false,
        phone_verified_at: phoneVerified ? now : undefined,
        terms_agreed_at: now,
        privacy_agreed_at: now,
        marketing_agreed: marketingAgreed || false,
      },
    });

    // JWT 토큰 생성
    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    // 응답
    return res.status(201).json({
      token,
      user: {
        id: user.id,
        nickname: user.nickname,
        displayName: user.display_name,
        email: user.email,
        streetDanceStyles: user.street_dance_styles,
        battleWins: user.battle_wins,
        pointsBalance: user.points_balance,
      },
      isNewUser: true,
    });
  } catch (error: any) {
    console.error('Registration error:', error);
    return res.status(500).json({
      error: 'Registration failed',
      details: error.message,
    });
  }
});

// ============================================
// 이메일/비밀번호 로그인
// ============================================
router.post('/login', async (req: Request, res: Response): Promise<any> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // 사용자 조회
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user || !user.password_hash) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // 비밀번호 확인
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);

    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // JWT 토큰 생성
    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    // 응답
    return res.json({
      token,
      user: {
        id: user.id,
        nickname: user.nickname,
        displayName: user.display_name,
        profileImage: user.profile_image,
        email: user.email,
        streetDanceStyles: user.street_dance_styles,
        battleWins: user.battle_wins,
        pointsBalance: user.points_balance,
      },
      isNewUser: false,
    });
  } catch (error: any) {
    console.error('Login error:', error);
    return res.status(500).json({
      error: 'Login failed',
      details: error.message,
    });
  }
});

// ============================================
// 현재 사용자 정보 조회
// ============================================
router.get('/me', async (req: Request, res: Response): Promise<any> => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    // JWT 검증
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    const userId = decoded.userId;

    // 사용자 조회
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        nickname: true,
        display_name: true,
        bio: true,
        profile_image: true,
        cover_image: true,
        email: true,
        phone_number: true,
        street_dance_styles: true,
        battle_wins: true,
        total_earnings: true,
        points_balance: true,
        is_verified: true,
        is_public: true,
        followers_count: true,
        following_count: true,
        posts_count: true,
        created_at: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    return res.json({ user });
  } catch (error: any) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Invalid token' });
    }
    console.error('Get user error:', error);
    return res.status(500).json({ error: 'Failed to get user info' });
  }
});

export default router;
