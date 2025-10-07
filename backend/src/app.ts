/**
 * 🚀 Web3 SNS Backend API Server
 * 
 * Express.js 기반의 RESTful API 서버
 * PostgreSQL + Redis 연동
 * 
 * 기술 스택:
 * - Express.js: 웹 프레임워크
 * - TypeScript: 타입 안정성
 * - PostgreSQL: 메인 데이터베이스
 * - Redis: 캐싱 및 세션
 */

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import apiRoutes from './routes';

// 환경변수 로드
dotenv.config();

// Express 앱 생성
const app = express();
const PORT = process.env.PORT || 3001;

/**
 * 🛡️ 보안 미들웨어
 * 
 * 왜 필요한가?
 * - 웹 보안 공격 방지 (XSS, CSRF, 등)
 * - API 남용 방지 (Rate Limiting)
 * - CORS 정책 설정 (프론트엔드 연결 허용)
 */

// 보안 헤더 설정
app.use(helmet());

// CORS 설정 (프론트엔드에서 API 호출 허용)
app.use(cors({
  origin: true, // 모든 origin 허용 (개발 환경)
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-user-address', 'Accept', 'idempotency-key'],
  exposedHeaders: ['Content-Length', 'X-Foo', 'X-Bar']
}));

// Rate Limiting (API 남용 방지)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,   // 15분
  max: 100,                   // 최대 100회 요청
  message: {
    error: 'Too many requests from this IP, please try again later.',
    retryAfter: '15 minutes'
  },
  standardHeaders: true,      // X-RateLimit-* 헤더 포함
  legacyHeaders: false,       // X-RateLimit-* 헤더 제거
});

// app.use('/api/', limiter); // 임시 비활성화

// HTTP 요청 로깅
app.use(morgan('combined'));

// JSON 파싱 미들웨어
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

/**
 * 🏥 헬스체크 엔드포인트
 * 
 * 용도:
 * - 서버 상태 확인
 * - 로드밸런서 헬스체크
 * - 모니터링 시스템 연동
 */
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    version: process.env.npm_package_version || '1.0.0'
  });
});

/**
 * 🔐 Coinbase Wallet COOP 체크 엔드포인트
 *
 * Coinbase Wallet SDK가 Cross-Origin-Opener-Policy 헤더를 확인하기 위해
 * /login 경로로 HEAD/GET 요청을 보냄. 404 에러 방지용 엔드포인트.
 */
app.head('/login', (req, res) => {
  res.status(200).end();
});

app.get('/login', (req, res) => {
  res.json({
    message: 'Coinbase Wallet COOP policy check endpoint',
    note: 'Use /api/auth endpoints for actual authentication',
    authEndpoints: {
      verify: 'POST /api/auth/verify'
    }
  });
});

/**
 * 🚏 API 라우터 연결
 *
 * 왜 /api 경로를 사용하는가?
 * - 프론트엔드와 API 구분
 * - 버전 관리 용이성
 * - 프록시 설정 편의성
 */
app.use('/api', apiRoutes);

/**
 * 🚨 에러 핸들링 미들웨어
 * 
 * Express의 4가지 매개변수 에러 핸들러:
 * (err, req, res, next) => {}
 */
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('🚨 API Error:', err);
  
  // 개발 환경에서는 상세 에러 정보 제공
  const isDevelopment = process.env.NODE_ENV === 'development';
  
  res.status(err.status || 500).json({
    error: {
      message: err.message || 'Internal Server Error',
      type: err.name || 'ServerError',
      ...(isDevelopment && { stack: err.stack }),
      timestamp: new Date().toISOString(),
      path: req.path,
      method: req.method
    }
  });
});

/**
 * 🔍 404 핸들러 (라우트를 찾을 수 없음)
 */
app.use((req, res) => {
  res.status(404).json({
    error: {
      message: `Route ${req.method} ${req.originalUrl} not found`,
      type: 'NotFound',
      availableRoutes: [
        'GET /health',
        'GET /api',
        'GET /api/v1/users',
        'GET /api/v1/posts',
        'GET /api/v1/feed'
      ]
    }
  });
});

/**
 * 🚀 서버 시작
 */
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`
Web3 SNS Backend API Server Started!

Server Info:
   Port: ${PORT}
   Environment: ${process.env.NODE_ENV || 'development'}
   
Available URLs:
   Health Check: http://localhost:${PORT}/health
   API Info: http://localhost:${PORT}/api
   
`);
  });
}

export default app;

/**
 * 🎓 개발 지식 포인트:
 * 
 * 1. **Express.js 아키텍처**:
 *    - 미들웨어 스택: 요청 → 미들웨어1 → 미들웨어2 → 라우터 → 응답
 *    - 순서가 중요: CORS → 보안 → 파싱 → 라우팅 → 에러처리
 * 
 * 2. **보안 Best Practices**:
 *    - Helmet: 14가지 보안 헤더 자동 설정
 *    - Rate Limiting: DDoS 및 브루트포스 공격 방지
 *    - CORS: 허용된 도메인에서만 API 접근 가능
 * 
 * 3. **에러 핸들링 패턴**:
 *    - try-catch로 동기 에러 처리
 *    - Promise rejection 핸들링
 *    - 중앙집중식 에러 로깅
 * 
 * 4. **환경별 설정**:
 *    - development: 상세한 에러 메시지
 *    - production: 보안을 위해 에러 정보 제한
 */
