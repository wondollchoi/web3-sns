# 🗺️ Web3-SNS 개선 로드맵

> **작성일**: 2025년 10월 5일
> **기반 문서**: [CODE_ANALYSIS_REPORT.md](file:///Users/wondoll/web3-sns/CODE_ANALYSIS_REPORT.md)
> **목표**: Production-Ready MVP → Enterprise-Grade Platform

---

## 📊 현재 상태 요약

| 영역 | 현재 점수 | 목표 점수 | Gap |
|------|----------|----------|-----|
| 보안 | 5.5/10 | 9.0/10 | +3.5 |
| 코드 품질 | 7.0/10 | 9.0/10 | +2.0 |
| 성능 | 6.5/10 | 8.5/10 | +2.0 |
| 테스트 | 4.0/10 | 8.5/10 | +4.5 |

**전체 평균**: 6.3/10 → **목표**: 8.8/10

---

## 🎯 Phase 1: 보안 & 안정성 (Week 1-2)

**목표**: Production 배포 가능한 보안 수준 확보

### Week 1: 핵심 보안 구현

#### Day 1-2: 인증 시스템 구축 ✅ **완료** (2025-10-07)

**구현 완료**:

1. **백엔드 인증 시스템**
   - ✅ POST `/api/auth/challenge` - Nonce 생성 및 서명 메시지 제공
   - ✅ POST `/api/auth/verify` - 지갑 서명 검증 + JWT 토큰 발급 (24시간 유효)
   - ✅ JWT 미들웨어 (`authMiddleware`, `optionalAuth`)
   - ✅ Nonce 자동 정리 (5분마다 만료된 nonce 삭제)

2. **프론트엔드 인증 플로우**
   - ✅ `login(walletAddress, signMessage)` - 지갑 서명 기반 로그인
   - ✅ `useAuth` hook - 서명 콜백 지원
   - ✅ `AuthModal` 컴포넌트 - 지갑 연결 + 자동 서명 요청
   - ✅ `/auth` 페이지 - 로그인/회원가입 플로우 통합

**구현 내용**:
```typescript
// backend/src/routes/auth.ts
POST /api/auth/challenge
- Input: { walletAddress }
- Output: { message, nonce }
- 고유 nonce 생성 및 5분 유효

POST /api/auth/verify
- Input: { walletAddress, signature, message }
- Process: ethers.verifyMessage로 서명 검증
- Output: { success, token, walletAddress, expiresIn }
- JWT 토큰 발급 (24시간)

// backend/src/middleware/auth.ts
authMiddleware(req, res, next)
- Authorization: Bearer <token> 헤더 검증
- req.user.walletAddress 설정
- 401 응답 (만료/유효하지 않은 토큰)

// app/src/lib/auth.ts
login(walletAddress, signMessage)
1. POST /api/auth/challenge → nonce 받기
2. signMessage(message) → 지갑 서명
3. POST /api/auth/verify → JWT 토큰 받기
4. localStorage 저장 (토큰 + 프로필)
```

**보안 특징**:
- ✅ Nonce 기반 재사용 공격 방지
- ✅ 서명 검증으로 지갑 소유권 확인
- ✅ JWT 토큰 24시간 자동 만료
- ✅ 만료된 nonce 자동 정리

**체크리스트**:
- [x] `walletAuthMiddleware` 구현 → JWT 미들웨어로 개선
- [x] 프론트엔드 서명 로직 추가 (`useAuth` hook)
- [x] 보호된 라우트 정의 가능 (authMiddleware 사용)
- [x] JWT 토큰 기반 인증 (24시간 자동 만료)

**실제 소요 시간**: 4시간 (예상 8시간보다 빠름)
**검증 완료**:
- ✅ Challenge 엔드포인트 테스트 통과
- ✅ 서명 검증 및 JWT 발급 확인
- ✅ 프론트엔드 로그인/회원가입 플로우 정상 작동

---

#### Day 3: Rate Limiting & CORS 🔴

**작업 1: Rate Limiting 활성화**

```typescript
// backend/src/app.ts

// 현재 (비활성화)
// app.use('/api/', limiter); // ❌

// 수정 (활성화 + 세분화)
import rateLimit from 'express-rate-limit';

// 일반 API: 15분당 100회
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests, please try again later.'
});

// 인증 API: 15분당 10회 (엄격)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Too many authentication attempts'
});

// 적용
app.use('/api/', generalLimiter);
app.use('/api/auth/', authLimiter);
```

**작업 2: CORS 정책 수정**

```typescript
// backend/src/app.ts

// 현재 (위험)
app.use(cors({ origin: true })); // ❌

// 수정 (Production-ready)
const allowedOrigins = [
  'http://localhost:3000',                // Local dev
  'https://web3-sns.vercel.app',          // Production
  'https://web3-sns-staging.vercel.app'   // Staging
];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-user-address']
}));
```

**체크리스트**:
- [ ] Rate Limiter 활성화 및 테스트
- [ ] CORS whitelist 설정
- [ ] 환경변수로 분리 (`ALLOWED_ORIGINS`)

**예상 시간**: 2시간

---

#### Day 4-5: AI 모더레이션 통합 🔴

**참고 문서**: [실제구현가이드.md](file:///Users/wondoll/web3-sns/실제구현가이드.md)

**작업 흐름**:

1. **OpenAI API 설정**
   ```bash
   # .env 추가
   OPENAI_API_KEY=sk-your-key-here
   ```

2. **moderation.ts 교체**
   ```typescript
   // app/src/lib/moderation.ts (새로 작성)
   import OpenAI from 'openai';

   const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

   export async function moderateText(content: string) {
     const result = await openai.moderations.create({ input: content });
     return {
       nsfw: result.results[0].category_scores.sexual,
       hate: result.results[0].category_scores.hate,
       violence: result.results[0].category_scores.violence,
       isViolation: result.results[0].flagged
     };
   }
   ```

3. **Google Vision API 통합**
   ```typescript
   import { ImageAnnotatorClient } from '@google-cloud/vision';

   export async function moderateImage(imageBuffer: Buffer) {
     const vision = new ImageAnnotatorClient();
     const [result] = await vision.safeSearchDetection({
       image: { content: imageBuffer.toString('base64') }
     });
     // ...변환 로직
   }
   ```

4. **업로드 API에 적용**
   ```typescript
   // app/src/app/api/upload/route.ts
   const textCheck = await moderateText(metadata.title + metadata.description);
   const imageCheck = await moderateImage(imageBuffer);

   if (textCheck.isViolation || imageCheck.nsfw > 0.8) {
     return NextResponse.json({ error: 'Content violates guidelines' }, { status: 400 });
   }
   ```

**체크리스트**:
- [ ] OpenAI API 키 발급
- [ ] Google Cloud Vision 프로젝트 설정
- [ ] `moderation-simple.ts` 백업
- [ ] 실제 AI로 교체
- [ ] 테스트 이미지로 검증 (NSFW, 정상)
- [ ] Rate Limiting 추가 (모더레이션 API용)

**예상 시간**: 12시간
**예상 비용**: 업로드당 $0.003

---

### Week 2: 에러 핸들링 & 모니터링

#### Day 1-2: 에러 핸들링 표준화

**작업 1: Custom Error Classes**

```typescript
// backend/src/utils/errors.ts
export class ValidationError extends Error {
  constructor(message: string, public fields?: Record<string, string>) {
    super(message);
    this.name = 'ValidationError';
  }
}

export class AuthenticationError extends Error {
  constructor(message: string = 'Unauthorized') {
    super(message);
    this.name = 'AuthenticationError';
  }
}

export class NotFoundError extends Error {
  constructor(resource: string) {
    super(`${resource} not found`);
    this.name = 'NotFoundError';
  }
}
```

**작업 2: 중앙 에러 핸들러 개선**

```typescript
// backend/src/middleware/errorHandler.ts
export function errorHandler(err: Error, req, res, next) {
  if (err instanceof ValidationError) {
    return res.status(400).json({
      error: { type: 'ValidationError', message: err.message, fields: err.fields }
    });
  }

  if (err instanceof AuthenticationError) {
    return res.status(401).json({
      error: { type: 'AuthenticationError', message: err.message }
    });
  }

  if (err instanceof NotFoundError) {
    return res.status(404).json({
      error: { type: 'NotFoundError', message: err.message }
    });
  }

  // 기본 500 에러
  console.error('Unhandled error:', err);
  res.status(500).json({
    error: { type: 'ServerError', message: 'Internal server error' }
  });
}
```

**체크리스트**:
- [ ] Custom Error 클래스 정의
- [ ] 에러 핸들러 개선
- [ ] 모든 라우트에 적용

**예상 시간**: 6시간

---

#### Day 3-4: Sentry 통합

```typescript
// backend/src/app.ts
import * as Sentry from "@sentry/node";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 1.0,
});

// Request handler 먼저
app.use(Sentry.Handlers.requestHandler());

// 라우트들...
app.use('/api', apiRoutes);

// Error handler 마지막
app.use(Sentry.Handlers.errorHandler());
```

**프론트엔드**:
```typescript
// app/src/app/layout.tsx
import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  tracesSampleRate: 1.0,
});
```

**체크리스트**:
- [ ] Sentry 프로젝트 생성
- [ ] Backend Sentry 통합
- [ ] Frontend Sentry 통합
- [ ] Source Maps 업로드 설정
- [ ] 알림 규칙 설정 (Slack/Discord)

**예상 시간**: 4시간

---

#### Day 5: Production 환경 구축

**작업**:
1. ✅ Vercel 프론트엔드 배포
   - 환경변수 설정
   - 도메인 연결
   - Analytics 활성화

2. ✅ Railway 백엔드 배포
   - PostgreSQL Production DB
   - Redis 인스턴스 (선택)
   - 환경변수 보안 관리

3. ✅ IPFS Pinata Pro
   - 대용량 스토리지 플랜
   - API 키 업그레이드

**체크리스트**:
- [ ] Vercel 배포 + 환경변수
- [ ] Railway 배포 + DB 설정
- [ ] DNS 설정 완료
- [ ] HTTPS 인증서 확인
- [ ] Health Check 모니터링

**예상 시간**: 8시간

---

## 🚀 Phase 2: 품질 & 성능 (Week 3-4)

**목표**: 테스트 커버리지 40% + 성능 최적화

### Week 3: 테스트 구축

#### Day 1-2: Backend 테스트

```typescript
// backend/tests/posts.test.ts
import request from 'supertest';
import app from '../src/app';

describe('POST /api/v1/posts', () => {
  it('should create post with valid input', async () => {
    const response = await request(app)
      .post('/api/v1/posts')
      .set('x-user-address', '0x123...')
      .set('x-signature', 'valid-signature')
      .send({
        tokenId: '1',
        title: 'Test Post',
        content: 'Test Content',
        // ...
      });

    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty('tokenId');
  });

  it('should reject invalid input', async () => {
    const response = await request(app)
      .post('/api/v1/posts')
      .send({ title: '' }); // 빈 제목

    expect(response.status).toBe(400);
    expect(response.body.error.type).toBe('ValidationError');
  });
});
```

**체크리스트**:
- [ ] Jest + Supertest 설정
- [ ] 주요 API 엔드포인트 테스트 (15개)
- [ ] 테스트 DB 분리
- [ ] CI/CD 통합 (GitHub Actions)

**목표 커버리지**: 40%
**예상 시간**: 16시간

---

#### Day 3-4: Frontend 테스트

```typescript
// app/tests/PostCard.test.tsx
import { render, screen } from '@testing-library/react';
import PostCard from '@/components/PostCard';

describe('PostCard', () => {
  it('renders loading skeleton', () => {
    render(<PostCard tokenId={1} />);
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('renders hidden content message', () => {
    const mockStatus = { status: 'hidden', hideReason: 'user_reports' };
    // Mock useEffect
    render(<PostCard tokenId={1} />);
    expect(screen.getByText(/숨겨진 콘텐츠/i)).toBeInTheDocument();
  });
});
```

**체크리스트**:
- [ ] Jest + RTL 설정
- [ ] 주요 컴포넌트 테스트 (8개)
- [ ] MSW (Mock Service Worker) 설정
- [ ] Snapshot 테스트

**목표 커버리지**: 30%
**예상 시간**: 12시간

---

#### Day 5: E2E 테스트 (Playwright)

```typescript
// e2e/create-post.spec.ts
import { test, expect } from '@playwright/test';

test('complete post creation flow', async ({ page }) => {
  // 1. 지갑 연결
  await page.goto('/');
  await page.click('[data-testid="connect-wallet"]');
  // ...

  // 2. 업로드 페이지
  await page.goto('/upload');
  await page.fill('[name="title"]', 'E2E Test Post');
  await page.click('[type="submit"]');

  // 3. 확인
  await expect(page).toHaveURL(/\/mint/);
  await expect(page.locator('.success-message')).toBeVisible();
});
```

**체크리스트**:
- [ ] Playwright 설정
- [ ] 핵심 사용자 플로우 테스트 (5개)
- [ ] 지갑 모킹 전략

**예상 시간**: 8시간

---

### Week 4: 성능 최적화

#### Day 1-2: 번들 크기 최적화

**작업**:
```typescript
// next.config.js
module.exports = {
  webpack: (config) => {
    // 1. Bundle Analyzer
    if (process.env.ANALYZE) {
      const { BundleAnalyzerPlugin } = require('webpack-bundle-analyzer');
      config.plugins.push(new BundleAnalyzerPlugin());
    }

    // 2. Tree Shaking 강화
    config.optimization.usedExports = true;

    return config;
  },

  // 3. Code Splitting
  experimental: {
    optimizeCss: true,
  },
};
```

**체크리스트**:
- [ ] Bundle Analyzer 실행
- [ ] 큰 라이브러리 동적 import
  ```typescript
  const HeavyComponent = dynamic(() => import('./HeavyComponent'));
  ```
- [ ] Unused 코드 제거
- [ ] 목표: First Load JS <200KB

**예상 시간**: 6시간

---

#### Day 3: 데이터베이스 최적화

**작업 1: N+1 쿼리 제거**

```typescript
// ❌ Before
const posts = await prisma.post.findMany();
for (const post of posts) {
  const creator = await prisma.user.findUnique({
    where: { wallet_address: post.creator_address }
  });
}

// ✅ After
const posts = await prisma.post.findMany({
  include: { creator: true }
});
```

**작업 2: 인덱스 추가**

```prisma
model Post {
  // 자주 사용되는 필터 조합에 복합 인덱스
  @@index([moderation_status, created_at])
  @@index([is_for_sale, price])
}
```

**체크리스트**:
- [ ] Prisma 쿼리 분석 (`prisma:query` 로그)
- [ ] N+1 쿼리 모두 수정
- [ ] 인덱스 추가 (5개)
- [ ] 쿼리 성능 측정 (before/after)

**예상 시간**: 4시간

---

#### Day 4: 이미지 최적화

```typescript
// app/src/components/OptimizedImage.tsx
import Image from 'next/image';

export function OptimizedImage({ src, alt, priority = false }) {
  // IPFS 이미지를 Next.js Image로 최적화
  return (
    <Image
      src={src}
      alt={alt}
      width={800}
      height={600}
      priority={priority}
      placeholder="blur"
      blurDataURL="/placeholder.jpg"
      loading={priority ? "eager" : "lazy"}
    />
  );
}
```

**체크리스트**:
- [ ] Next.js Image 컴포넌트로 교체
- [ ] IPFS 이미지 최적화 설정
- [ ] Lazy Loading 적용
- [ ] WebP 포맷 지원

**예상 시간**: 3시간

---

#### Day 5: API 문서화 (Swagger)

```typescript
// backend/src/app.ts
import swaggerUi from 'swagger-ui-express';
import swaggerDocument from './swagger.json';

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
```

```json
// backend/src/swagger.json
{
  "openapi": "3.0.0",
  "info": {
    "title": "Web3-SNS API",
    "version": "1.0.0"
  },
  "paths": {
    "/api/v1/posts": {
      "post": {
        "summary": "Create a new post",
        "parameters": [...],
        "responses": {...}
      }
    }
  }
}
```

**체크리스트**:
- [ ] Swagger 설정
- [ ] 주요 엔드포인트 문서화 (20개)
- [ ] 예제 요청/응답 추가
- [ ] `/api-docs` 배포

**예상 시간**: 6시간

---

## 🌟 Phase 3: 기능 고도화 (Week 5-8)

**목표**: 사용자 경험 향상 + 확장성 확보

### Week 5-6: 피드 알고리즘 & 프로필 고도화

#### 피드 알고리즘 개선

**현재**:
```typescript
// 단순 트렌딩
score = (likes * 2 + comments * 3 + shares * 5) / age
```

**개선**:
```typescript
// 개인화 추천 알고리즘
function calculatePersonalizedScore(post, user) {
  // 1. 사용자 관심사 (팔로우, 좋아요 기록)
  const interestScore = calculateInterest(user, post.hashtags);

  // 2. 협업 필터링 (유사 사용자)
  const collaborativeScore = findSimilarUsers(user).likedPosts(post);

  // 3. 콘텐츠 기반 필터링
  const contentScore = post.quality_score * post.engagement_rate;

  // 4. 시간 감쇠
  const timeDecay = Math.exp(-0.1 * hoursSincePosted);

  return (
    interestScore * 0.4 +
    collaborativeScore * 0.3 +
    contentScore * 0.2 +
    timeDecay * 0.1
  );
}
```

**체크리스트**:
- [ ] 사용자 행동 데이터 수집
- [ ] 추천 알고리즘 구현
- [ ] A/B 테스트 프레임워크
- [ ] 성능 측정 (CTR, engagement)

**예상 시간**: 2주

---

#### 프로필 페이지 고도화

**추가 기능**:
1. NFT 콜렉션 탭
   ```typescript
   <Tab label="소유 NFT">
     {ownedNFTs.map(nft => <NFTCard key={nft.id} {...nft} />)}
   </Tab>
   ```

2. 수익 대시보드 (차트)
   ```typescript
   import { Line } from 'react-chartjs-2';
   <Line data={revenueData} options={{...}} />
   ```

3. 활동 통계
   ```typescript
   <StatCard title="총 좋아요" value={totalLikes} trend={+15%} />
   ```

**체크리스트**:
- [ ] NFT 콜렉션 탭 구현
- [ ] Chart.js 통합
- [ ] 통계 API 구현
- [ ] 반응형 디자인

**예상 시간**: 1주

---

### Week 7-8: 모바일 최적화 & L2 검토

#### 모바일 UX 최적화

**작업**:
- PWA 설정 (Service Worker)
- 터치 제스처 (스와이프, 풀투리프레시)
- 오프라인 모드 기본 지원
- 푸시 알림 (선택)

**체크리스트**:
- [ ] PWA manifest.json
- [ ] Service Worker 등록
- [ ] 오프라인 페이지
- [ ] 모바일 Safari 테스트

**예상 시간**: 1주

---

#### L2 네트워크 검토

**평가 대상**:
- **Base** (Coinbase L2)
- **Optimism**
- **Arbitrum**

**검토 항목**:
- 가스비 절감 효과
- 사용자 지갑 호환성
- 개발자 도구 성숙도
- 커뮤니티 크기

**체크리스트**:
- [ ] L2 비교 분석
- [ ] POC 테스트넷 배포
- [ ] 가스비 시뮬레이션
- [ ] 마이그레이션 계획 수립

**예상 시간**: 1주

---

## 📅 타임라인 요약

```mermaid
gantt
    title Web3-SNS 개선 로드맵
    dateFormat  YYYY-MM-DD
    section Phase 1
    인증 시스템       :2025-10-07, 2d
    Rate Limit/CORS  :2025-10-09, 1d
    AI 모더레이션     :2025-10-10, 2d
    에러 핸들링       :2025-10-14, 2d
    Sentry 통합      :2025-10-16, 2d
    Production 배포  :2025-10-18, 1d

    section Phase 2
    Backend 테스트   :2025-10-21, 2d
    Frontend 테스트  :2025-10-23, 2d
    E2E 테스트       :2025-10-25, 1d
    번들 최적화      :2025-10-28, 2d
    DB 최적화        :2025-10-30, 1d
    API 문서화       :2025-10-31, 1d

    section Phase 3
    피드 알고리즘    :2025-11-04, 2w
    프로필 고도화    :2025-11-18, 1w
    모바일 최적화    :2025-11-25, 1w
    L2 검토          :2025-12-02, 1w
```

---

## 🎯 성공 지표 (KPIs)

### 기술적 지표

| 지표 | 현재 | Phase 1 목표 | Phase 2 목표 | Phase 3 목표 |
|------|------|-------------|-------------|-------------|
| **보안 점수** | 5.5/10 | 8.5/10 | 9.0/10 | 9.5/10 |
| **테스트 커버리지** | 0% | 10% | 40% | 70% |
| **Lighthouse 점수** | ~70 | 75 | 85 | 92+ |
| **API 응답시간** | ~300ms | <200ms | <150ms | <100ms |
| **번들 크기** | 350KB | 250KB | 200KB | <180KB |

### 비즈니스 지표 (베타 후)

- **사용자 수**: 0 → 50 → 500 → 2,000
- **DAU**: 0 → 20 → 100 → 500
- **NFT 민팅**: 0 → 100 → 500 → 2,000
- **거래 성사율**: N/A → 10% → 15% → 20%

---

## 💰 예상 비용

### Development 비용

| 항목 | 시간 | 비용 (추정) |
|------|------|------------|
| Phase 1 | 80h | - |
| Phase 2 | 60h | - |
| Phase 3 | 120h | - |
| **Total** | **260h** | - |

### Infrastructure 비용 (월간)

| 서비스 | Tier | 비용/월 |
|--------|------|---------|
| Vercel | Pro | $20 |
| Railway | Hobby | $5-10 |
| PostgreSQL | Shared | $10 |
| Pinata IPFS | Pro | $20 |
| Sentry | Team | $26 |
| OpenAI API | Pay-as-go | ~$50 |
| **Total** | | **~$131/month** |

---

## ⚠️ 리스크 관리

### 기술적 리스크

| 리스크 | 확률 | 영향 | 완화 전략 |
|--------|------|------|----------|
| AI 모더레이션 비용 초과 | Medium | Medium | 캐싱 + Rate Limit |
| L2 마이그레이션 복잡도 | High | High | POC 먼저, 단계적 접근 |
| 테스트 커버리지 미달 | Medium | Low | 핵심 기능 우선 |
| 성능 목표 미달 | Low | Medium | 점진적 최적화 |

### 비즈니스 리스크

| 리스크 | 확률 | 영향 | 완화 전략 |
|--------|------|------|----------|
| 사용자 확보 실패 | Medium | High | 마케팅 + 인센티브 |
| 경쟁 플랫폼 출현 | High | Medium | 차별화 기능 강화 |
| 규제 변화 | Low | High | 법률 자문 + 유연성 |

---

## 📋 체크리스트 템플릿

### Phase 1 완료 조건

```markdown
- [ ] 인증 시스템 작동 (지갑 서명 검증)
- [ ] Rate Limiting 활성화
- [ ] CORS 정책 Production용으로 수정
- [ ] AI 모더레이션 실제 통합 완료
- [ ] Sentry 에러 추적 작동
- [ ] Production 환경 배포 완료
- [ ] 보안 점수 8.5/10 달성
```

### Phase 2 완료 조건

```markdown
- [ ] Backend 테스트 커버리지 40%
- [ ] Frontend 테스트 커버리지 30%
- [ ] E2E 테스트 5개 핵심 플로우
- [ ] Lighthouse 점수 85+
- [ ] API 문서화 (Swagger) 완료
- [ ] 번들 크기 <200KB
```

### Phase 3 완료 조건

```markdown
- [ ] 개인화 추천 알고리즘 작동
- [ ] 프로필 고도화 완료 (NFT 탭, 수익 차트)
- [ ] PWA 설정 완료
- [ ] L2 마이그레이션 계획 수립
- [ ] 사용자 500명 확보
```

---

## 🚀 즉시 시작 가능한 작업 (Quick Wins)

### 오늘 할 수 있는 것 (2시간 이내)

1. ✅ **Rate Limiting 활성화** (30분)
   ```typescript
   // backend/src/app.ts:62
   app.use('/api/', limiter); // 주석 제거
   ```

2. ✅ **CORS 정책 수정** (1시간)
   ```typescript
   const allowedOrigins = ['http://localhost:3000', ...];
   app.use(cors({ origin: allowedOrigins }));
   ```

3. ✅ **Sentry 프로젝트 생성** (30분)
   - sentry.io 가입
   - DSN 복사
   - `.env`에 추가

### 이번 주 Quick Wins

- [ ] OpenAI API 키 발급
- [ ] Google Vision API 프로젝트 생성
- [ ] Jest 설정 (테스트 환경)
- [ ] Bundle Analyzer 실행

---

## 📚 참고 문서

- [CODE_ANALYSIS_REPORT.md](file:///Users/wondoll/web3-sns/CODE_ANALYSIS_REPORT.md) - 상세 분석 보고서
- [PROJECT_STATUS.md](file:///Users/wondoll/web3-sns/PROJECT_STATUS.md) - 프로젝트 현황
- [실제구현가이드.md](file:///Users/wondoll/web3-sns/실제구현가이드.md) - AI 모더레이션 구현

---

**마지막 업데이트**: 2025년 10월 5일
**다음 검토 예정**: 매주 월요일 (Sprint Planning)

*이 로드맵은 프로젝트 진행 상황에 따라 조정될 수 있습니다.*
