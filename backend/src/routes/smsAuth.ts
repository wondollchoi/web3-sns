/**
 * SMS 인증 라우트 (Phase 1)
 *
 * 휴대폰 본인인증:
 * - SMS 인증번호 발송
 * - 인증번호 확인
 * - 5분 유효기간
 * - 최대 3회 시도 제한
 */

import express, { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const router = express.Router();
const prisma = new PrismaClient();

// SMS 발송 간격 제한 (초)
const SMS_SEND_INTERVAL = 60; // 1분
// 인증 코드 유효시간 (분)
const CODE_EXPIRY_MINUTES = 5;
// 최대 인증 시도 횟수
const MAX_ATTEMPTS = 3;

/**
 * 인증 코드 생성 (6자리 숫자)
 */
function generateVerificationCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// ============================================
// POST /api/sms/send
// SMS 인증번호 발송
// ============================================
router.post('/send', async (req: Request, res: Response): Promise<any> => {
  try {
    const { phoneNumber } = req.body;

    if (!phoneNumber) {
      return res.status(400).json({ error: 'Phone number is required' });
    }

    // 휴대폰 번호 형식 검증 (한국 형식: 010-XXXX-XXXX or 01XXXXXXXXX)
    const phoneRegex = /^01[0-9]-?[0-9]{3,4}-?[0-9]{4}$/;
    if (!phoneRegex.test(phoneNumber.replace(/-/g, ''))) {
      return res.status(400).json({ error: 'Invalid phone number format' });
    }

    // 최근 SMS 발송 이력 확인 (1분 내 재발송 방지)
    const recentSms = await prisma.smsVerification.findFirst({
      where: {
        phone_number: phoneNumber,
        created_at: {
          gte: new Date(Date.now() - SMS_SEND_INTERVAL * 1000),
        },
      },
      orderBy: {
        created_at: 'desc',
      },
    });

    if (recentSms) {
      const waitTime = Math.ceil(
        (SMS_SEND_INTERVAL - (Date.now() - recentSms.created_at.getTime()) / 1000)
      );
      return res.status(429).json({
        error: 'Too many requests',
        message: `Please wait ${waitTime} seconds before requesting again`,
        retryAfter: waitTime,
      });
    }

    // 인증 코드 생성
    const code = generateVerificationCode();
    const expiresAt = new Date(Date.now() + CODE_EXPIRY_MINUTES * 60 * 1000);

    // DB에 인증 코드 저장
    const verification = await prisma.smsVerification.create({
      data: {
        phone_number: phoneNumber,
        code: code,
        expires_at: expiresAt,
      },
    });

    // TODO: 실제 SMS 발송 API 연동
    // - 국내: NHN Cloud SMS, Aligo, Coolsms
    // - 국제: Twilio, AWS SNS
    //
    // 예시:
    // await sendSms(phoneNumber, `[WDB] 인증번호: ${code}`);

    console.log(`📱 SMS 발송: ${phoneNumber} - 코드: ${code} (개발 모드)`);

    return res.json({
      success: true,
      message: 'Verification code sent',
      expiresIn: CODE_EXPIRY_MINUTES * 60, // seconds
      // 개발 환경에서만 코드 반환
      ...(process.env.NODE_ENV === 'development' && { code }),
    });
  } catch (error: any) {
    console.error('SMS send error:', error);
    return res.status(500).json({
      error: 'Failed to send SMS',
      details: error.message,
    });
  }
});

// ============================================
// POST /api/sms/verify
// SMS 인증번호 확인
// ============================================
router.post('/verify', async (req: Request, res: Response): Promise<any> => {
  try {
    const { phoneNumber, code } = req.body;

    if (!phoneNumber || !code) {
      return res.status(400).json({
        error: 'Phone number and code are required',
      });
    }

    // 가장 최근 인증 요청 조회
    const verification = await prisma.smsVerification.findFirst({
      where: {
        phone_number: phoneNumber,
        is_verified: false,
      },
      orderBy: {
        created_at: 'desc',
      },
    });

    if (!verification) {
      return res.status(404).json({
        error: 'Verification not found',
        message: 'Please request a new verification code',
      });
    }

    // 유효기간 확인
    if (new Date() > verification.expires_at) {
      return res.status(400).json({
        error: 'Code expired',
        message: 'Please request a new verification code',
      });
    }

    // 시도 횟수 확인
    if (verification.attempt_count >= MAX_ATTEMPTS) {
      return res.status(400).json({
        error: 'Max attempts exceeded',
        message: 'Please request a new verification code',
      });
    }

    // 코드 확인
    if (verification.code !== code) {
      // 시도 횟수 증가
      await prisma.smsVerification.update({
        where: { id: verification.id },
        data: {
          attempt_count: verification.attempt_count + 1,
        },
      });

      return res.status(400).json({
        error: 'Invalid code',
        attemptsLeft: MAX_ATTEMPTS - (verification.attempt_count + 1),
      });
    }

    // 인증 성공
    await prisma.smsVerification.update({
      where: { id: verification.id },
      data: {
        is_verified: true,
        verified_at: new Date(),
      },
    });

    return res.json({
      success: true,
      message: 'Phone number verified successfully',
      phoneNumber: phoneNumber,
    });
  } catch (error: any) {
    console.error('SMS verify error:', error);
    return res.status(500).json({
      error: 'Failed to verify code',
      details: error.message,
    });
  }
});

// ============================================
// GET /api/sms/status/:phoneNumber
// 인증 상태 확인
// ============================================
router.get('/status/:phoneNumber', async (req: Request, res: Response): Promise<any> => {
  try {
    const { phoneNumber } = req.params;

    const verification = await prisma.smsVerification.findFirst({
      where: {
        phone_number: phoneNumber,
        is_verified: true,
        verified_at: {
          // 최근 24시간 내 인증된 것만
          gte: new Date(Date.now() - 24 * 60 * 60 * 1000),
        },
      },
      orderBy: {
        verified_at: 'desc',
      },
    });

    return res.json({
      verified: !!verification,
      verifiedAt: verification?.verified_at,
    });
  } catch (error: any) {
    console.error('SMS status check error:', error);
    return res.status(500).json({
      error: 'Failed to check verification status',
      details: error.message,
    });
  }
});

export default router;
