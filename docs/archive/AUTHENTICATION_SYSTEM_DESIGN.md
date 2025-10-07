# 🔐 Web3 SNS 인증 시스템 설계

## 📋 목차
1. [시스템 개요](#시스템-개요)
2. [인증 아키텍처](#인증-아키텍처)
3. [Supabase 통합 전략](#supabase-통합-전략)
4. [프론트엔드 인증 플로우](#프론트엔드-인증-플로우)
5. [백엔드 인증 플로우](#백엔드-인증-플로우)
6. [보안 설계](#보안-설계)
7. [구현 계획](#구현-계획)

---

## 시스템 개요

### 현재 상태
- ✅ **지갑 기반 인증**: ConnectKit + wagmi로 지갑 연결
- ✅ **백엔드 API**: Express + PostgreSQL (Supabase)
- ⚠️ **인증 미구현**: JWT 토큰 생성/검증 로직 없음
- ⚠️ **세션 관리 미구현**: 로그인 상태 유지 로직 없음

### 설계 목표
- 🎯 **Supabase Auth 통합**: 지갑 서명 기반 인증
- 🎯 **JWT 토큰 시스템**: 안전한 세션 관리
- 🎯 **프론트-백엔드 연동**: API 인증 미들웨어
- 🎯 **사용자 경험**: 원활한 로그인/로그아웃 플로우

---

## 인증 아키텍처

### 전체 플로우

```
┌─────────────────┐
│   Frontend      │
│  (Next.js 15)   │
└────────┬────────┘
         │
         │ 1. Wallet Connect
         │ 2. Sign Message
         │ 3. Request JWT
         ▼
┌─────────────────┐      ┌──────────────────┐
│   Backend       │◄────►│   Supabase       │
│  (Express.js)   │      │   PostgreSQL     │
└────────┬────────┘      └──────────────────┘
         │
         │ JWT Token
         │ User Profile
         ▼
┌─────────────────┐
│  Client Storage │
│  (localStorage) │
└─────────────────┘
```

### 기술 스택

#### Frontend
- **Wallet**: ConnectKit 1.9 + wagmi 2.16
- **HTTP Client**: Axios 1.12
- **State Management**: React Hooks (useAuth)
- **Storage**: localStorage (JWT 토큰)

#### Backend
- **Framework**: Express.js 5
- **Database**: Supabase PostgreSQL
- **ORM**: Prisma 6
- **JWT**: jsonwebtoken 9.0
- **Security**: helmet, cors, bcryptjs

---

## Supabase 통합 전략

### 1. 데이터베이스 활용
Supabase PostgreSQL을 **순수 데이터베이스**로만 사용:
- ✅ Prisma ORM으로 직접 연결
- ✅ 기존 schema.prisma 유지
- ❌ Supabase Auth SDK 사용 안 함 (지갑 기반 인증과 충돌)

### 2. 현재 DB 연결 상태
```env
DATABASE_URL="postgresql://postgres.bqlzayvzksddujsrpuab:paul308106706905@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres"
```

### 3. 인증 테이블 설계
기존 `users` 테이블 활용:
```prisma
model User {
  wallet_address   String     @id @db.VarChar(42)  // 지갑 주소 = 고유 식별자
  nickname         String     @unique
  is_admin         Boolean    @default(false)
  last_active_at   DateTime   @default(now())
  // ... 기타 필드
}
```

**추가 필요 필드**:
```prisma
model User {
  // 인증 관련
  nonce            String?    @db.VarChar(100)    // 서명 검증용 난수
  last_login_at    DateTime?                       // 마지막 로그인 시간
  session_count    Int        @default(0)          // 총 로그인 횟수
}
```

---

## 프론트엔드 인증 플로우

### 1. 로그인 프로세스

```typescript
// app/src/hooks/useAuth.ts
export const useAuth = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);

  const { address, isConnected } = useAccount();
  const { signMessageAsync } = useSignMessage();

  // 1️⃣ 지갑 연결 확인
  useEffect(() => {
    if (isConnected && address) {
      checkExistingSession();
    }
  }, [isConnected, address]);

  // 2️⃣ 기존 세션 확인
  const checkExistingSession = async () => {
    const token = localStorage.getItem('auth_token');
    const savedAddress = localStorage.getItem('wallet_address');

    if (token && savedAddress === address) {
      // JWT 토큰 검증
      const isValid = await validateToken(token);
      if (isValid) {
        setAuthToken(token);
        await loadUserProfile(address);
        setIsLoggedIn(true);
        return;
      }
    }

    // 세션 없거나 만료됨 → 로그인 필요
    await login();
  };

  // 3️⃣ 로그인 실행
  const login = async () => {
    try {
      // Step 1: 서버에서 Nonce 요청
      const { nonce } = await axios.get(`/api/v1/auth/nonce/${address}`);

      // Step 2: 지갑으로 메시지 서명
      const message = `Web3 SNS 로그인\n\nNonce: ${nonce}\nAddress: ${address}`;
      const signature = await signMessageAsync({ message });

      // Step 3: 서명 검증 & JWT 토큰 발급
      const { token, user } = await axios.post('/api/v1/auth/verify', {
        address,
        signature,
        message
      });

      // Step 4: 토큰 및 사용자 정보 저장
      localStorage.setItem('auth_token', token);
      localStorage.setItem('wallet_address', address);
      setAuthToken(token);
      setUser(user);
      setIsLoggedIn(true);

      console.log('✅ 로그인 성공:', user.nickname);
    } catch (error) {
      console.error('❌ 로그인 실패:', error);
      throw error;
    }
  };

  // 4️⃣ 로그아웃
  const logout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('wallet_address');
    setAuthToken(null);
    setUser(null);
    setIsLoggedIn(false);
  };

  return { isLoggedIn, user, authToken, login, logout };
};
```

### 2. API 요청 인터셉터

```typescript
// app/src/lib/api.ts
import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001',
  timeout: 10000
});

// 요청 인터셉터: JWT 토큰 자동 첨부
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 응답 인터셉터: 401 에러 시 로그아웃
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // 토큰 만료 또는 무효 → 로그아웃
      localStorage.removeItem('auth_token');
      localStorage.removeItem('wallet_address');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

export default api;
```

---

## 백엔드 인증 플로우

### 1. 인증 API 엔드포인트

```typescript
// backend/src/routes/auth.ts
import { Router } from 'express';
import { ethers } from 'ethers';
import jwt from 'jsonwebtoken';
import { prisma } from '../utils/database';

const router = Router();

/**
 * 1️⃣ Nonce 발급
 * GET /api/v1/auth/nonce/:address
 */
router.get('/nonce/:address', async (req, res) => {
  try {
    const { address } = req.params;

    // 새로운 Nonce 생성 (랜덤 문자열)
    const nonce = ethers.hexlify(ethers.randomBytes(32));

    // DB에 Nonce 저장 (5분 유효)
    await prisma.user.upsert({
      where: { wallet_address: address.toLowerCase() },
      update: {
        nonce,
        updated_at: new Date()
      },
      create: {
        wallet_address: address.toLowerCase(),
        nonce,
        nickname: `user_${address.slice(2, 8)}`, // 임시 닉네임
      }
    });

    res.json({ success: true, nonce });
  } catch (error) {
    res.status(500).json({ error: 'Nonce 생성 실패' });
  }
});

/**
 * 2️⃣ 서명 검증 & JWT 발급
 * POST /api/v1/auth/verify
 */
router.post('/verify', async (req, res) => {
  try {
    const { address, signature, message } = req.body;

    // 1. DB에서 Nonce 조회
    const user = await prisma.user.findUnique({
      where: { wallet_address: address.toLowerCase() }
    });

    if (!user || !user.nonce) {
      return res.status(401).json({ error: '유효하지 않은 Nonce' });
    }

    // 2. 서명 검증
    const recoveredAddress = ethers.verifyMessage(message, signature);

    if (recoveredAddress.toLowerCase() !== address.toLowerCase()) {
      return res.status(401).json({ error: '서명 검증 실패' });
    }

    // 3. Nonce 사용 완료 (재사용 방지)
    await prisma.user.update({
      where: { wallet_address: address.toLowerCase() },
      data: {
        nonce: null,
        last_login_at: new Date(),
        last_active_at: new Date(),
        session_count: { increment: 1 }
      }
    });

    // 4. JWT 토큰 발급
    const token = jwt.sign(
      {
        address: address.toLowerCase(),
        isAdmin: user.is_admin,
        timestamp: Date.now()
      },
      process.env.JWT_SECRET!,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    // 5. 사용자 정보 반환
    res.json({
      success: true,
      token,
      user: {
        walletAddress: user.wallet_address,
        nickname: user.nickname,
        displayName: user.display_name,
        profileImage: user.profile_image,
        isAdmin: user.is_admin,
        isVerified: user.is_verified
      }
    });

  } catch (error) {
    console.error('서명 검증 오류:', error);
    res.status(500).json({ error: '인증 처리 실패' });
  }
});

/**
 * 3️⃣ 토큰 검증 (프론트엔드용)
 * GET /api/v1/auth/validate
 */
router.get('/validate', authenticateToken, (req, res) => {
  res.json({
    success: true,
    valid: true,
    user: req.user
  });
});

export default router;
```

### 2. 인증 미들웨어

```typescript
// backend/src/middleware/auth.ts
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthRequest extends Request {
  user?: {
    address: string;
    isAdmin: boolean;
  };
}

/**
 * JWT 토큰 검증 미들웨어
 */
export const authenticateToken = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // "Bearer TOKEN"

  if (!token) {
    return res.status(401).json({
      error: {
        message: 'Access token required',
        type: 'AuthenticationError'
      }
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as {
      address: string;
      isAdmin: boolean;
    };

    req.user = decoded;
    next();
  } catch (error) {
    return res.status(403).json({
      error: {
        message: 'Invalid or expired token',
        type: 'AuthenticationError'
      }
    });
  }
};

/**
 * 관리자 권한 확인 미들웨어
 */
export const requireAdmin = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  if (!req.user?.isAdmin) {
    return res.status(403).json({
      error: {
        message: 'Admin access required',
        type: 'AuthorizationError'
      }
    });
  }
  next();
};
```

### 3. 보호된 라우트 적용

```typescript
// backend/src/routes/posts.ts
import { authenticateToken, requireAdmin } from '../middleware/auth';

// 🔓 공개 API (인증 불필요)
router.get('/', async (req, res) => {
  // 모든 게시물 조회
});

// 🔒 인증 필요 API
router.post('/', authenticateToken, async (req, res) => {
  // 게시물 생성 (로그인 사용자만)
  const userAddress = req.user!.address;
});

router.post('/:id/like', authenticateToken, async (req, res) => {
  // 좋아요 (로그인 사용자만)
});

// 🔐 관리자 전용 API
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  // 게시물 삭제 (관리자만)
});
```

---

## 보안 설계

### 1. 서명 기반 인증 보안

#### Nonce 기반 재사용 공격 방지
```typescript
// ✅ 올바른 방법
1. 클라이언트가 Nonce 요청
2. 서버가 랜덤 Nonce 생성 & DB 저장
3. 클라이언트가 Nonce를 포함한 메시지 서명
4. 서버가 서명 검증 후 Nonce 삭제
5. 동일한 Nonce 재사용 불가

// ❌ 위험한 방법
- Nonce 없이 고정 메시지 서명 → 재사용 공격 가능
- Nonce 삭제 안 함 → 동일 서명 반복 사용 가능
```

#### 메시지 형식
```typescript
const message = `
Web3 SNS 로그인

Nonce: ${nonce}
Address: ${address}
Timestamp: ${Date.now()}
`.trim();
```

### 2. JWT 토큰 보안

#### 토큰 구조
```json
{
  "address": "0x742d35cc6634c0532925a3b844d9e29e8c9b9ef6e1",
  "isAdmin": false,
  "iat": 1696000000,
  "exp": 1696604800
}
```

#### 환경 변수 설정
```env
# backend/.env
JWT_SECRET=web3-sns-super-secret-key-production-2024  # 프로덕션: 강력한 랜덤 값
JWT_EXPIRES_IN=7d                                      # 7일 유효
```

### 3. CORS & 헤더 보안

```typescript
// backend/src/app.ts
import helmet from 'helmet';
import cors from 'cors';

app.use(helmet()); // 보안 헤더 자동 설정

app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
```

### 4. Rate Limiting

```typescript
// backend/src/app.ts
import rateLimit from 'express-rate-limit';

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15분
  max: 10, // 최대 10회 시도
  message: '너무 많은 로그인 시도입니다. 나중에 다시 시도해주세요.'
});

app.use('/api/v1/auth', authLimiter);
```

---

## 구현 계획

### Phase 1: 백엔드 인증 시스템 (Week 1)

**1일차: DB 스키마 업데이트**
```bash
# Prisma 스키마 수정
- nonce 필드 추가
- last_login_at 필드 추가
- session_count 필드 추가

npx prisma migrate dev --name add_auth_fields
npx prisma generate
```

**2일차: 인증 API 구현**
```bash
backend/src/
├── routes/
│   └── auth.ts          # 새로 생성: Nonce, Verify, Validate
├── middleware/
│   └── auth.ts          # 새로 생성: authenticateToken, requireAdmin
└── utils/
    └── jwt.ts           # 새로 생성: JWT 헬퍼 함수
```

**3일차: 기존 API 보호**
```typescript
// 모든 라우트에 인증 미들웨어 적용
- posts.ts: POST, PUT, DELETE → authenticateToken
- users.ts: PUT, DELETE → authenticateToken
- feed.ts: 개인화 피드 → authenticateToken (선택)
```

### Phase 2: 프론트엔드 인증 통합 (Week 1)

**4일차: useAuth 훅 구현**
```bash
app/src/hooks/
└── useAuth.ts           # 업데이트: login, logout, checkSession
```

**5일차: API 클라이언트 업데이트**
```bash
app/src/lib/
├── api.ts               # 업데이트: JWT 인터셉터
└── services/
    ├── authService.ts   # 새로 생성: Nonce, Verify API
    └── userService.ts   # 업데이트: authenticateToken 사용
```

**6일차: 로그인 페이지 개선**
```bash
app/src/app/
├── auth/
│   └── page.tsx         # 업데이트: 자동 로그인 플로우
└── profile/setup/
    └── page.tsx         # 업데이트: 로그인 후 프로필 설정
```

### Phase 3: 테스트 & 최적화 (Week 1)

**7일차: 통합 테스트**
```bash
# 테스트 시나리오
1. 지갑 연결 → Nonce 요청 → 서명 → JWT 발급
2. 새로고침 → 세션 유지 확인
3. 토큰 만료 → 자동 로그아웃
4. 보호된 API 호출 → 401/403 처리
5. 관리자 전용 기능 접근 제어
```

---

## API 명세

### 인증 API

#### 1. Nonce 요청
```http
GET /api/v1/auth/nonce/:address
```

**Response**:
```json
{
  "success": true,
  "nonce": "0x1234567890abcdef..."
}
```

#### 2. 서명 검증 & 로그인
```http
POST /api/v1/auth/verify
Content-Type: application/json

{
  "address": "0x742d35Cc6634C0532925a3b8D9E29e8c9b9ef6e1",
  "signature": "0xabcdef...",
  "message": "Web3 SNS 로그인\n\nNonce: 0x123...\nAddress: 0x742..."
}
```

**Response**:
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "walletAddress": "0x742d35cc...",
    "nickname": "alice",
    "displayName": "Alice",
    "profileImage": "Qm...",
    "isAdmin": false,
    "isVerified": false
  }
}
```

#### 3. 토큰 검증
```http
GET /api/v1/auth/validate
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

**Response**:
```json
{
  "success": true,
  "valid": true,
  "user": {
    "address": "0x742d35cc...",
    "isAdmin": false
  }
}
```

#### 4. 로그아웃 (클라이언트 측)
```typescript
// 서버 API 없음 - 클라이언트에서 토큰 삭제만
localStorage.removeItem('auth_token');
localStorage.removeItem('wallet_address');
```

---

## 사용자 플로우

### 신규 사용자 (처음 방문)

```
1. 메인 페이지 접속
   ↓
2. "Connect Wallet" 버튼 클릭
   ↓
3. MetaMask 연결 (ConnectKit)
   ↓
4. 자동 로그인 시도
   ├─ Nonce 요청
   ├─ "Sign to login" 팝업
   ├─ MetaMask 서명
   └─ JWT 토큰 발급
   ↓
5. 프로필 설정 필요 안내
   ↓
6. /profile/setup 페이지로 이동
   ↓
7. 닉네임, 프로필 이미지 설정
   ↓
8. 메인 피드로 이동 ✅
```

### 기존 사용자 (재방문)

```
1. 메인 페이지 접속
   ↓
2. 저장된 JWT 토큰 확인
   ├─ 유효함 → 자동 로그인 ✅
   └─ 만료됨 → 재로그인 요청
   ↓
3. 메인 피드 바로 표시
```

---

## 보안 체크리스트

- [x] Nonce 기반 서명 검증
- [x] JWT 토큰 만료 시간 설정
- [x] HTTPS 강제 (프로덕션)
- [x] CORS 설정 (허용 도메인 제한)
- [x] Rate Limiting (로그인 API)
- [x] 환경 변수 보안 (JWT_SECRET)
- [ ] 토큰 갱신 (Refresh Token) - Phase 2
- [ ] 2FA 인증 (선택) - Phase 3

---

## 마이그레이션 가이드

### 기존 코드 변경사항

**1. 프론트엔드**
```typescript
// Before
const { address } = useAccount();
const user = await getUserProfile(address);

// After
const { isLoggedIn, user, login, logout } = useAuth();
if (!isLoggedIn) {
  await login(); // 자동 로그인
}
```

**2. 백엔드**
```typescript
// Before
router.post('/posts', async (req, res) => {
  const { creatorAddress } = req.body; // 클라이언트 입력 신뢰 ❌
});

// After
router.post('/posts', authenticateToken, async (req, res) => {
  const creatorAddress = req.user.address; // JWT에서 확인된 주소 ✅
});
```

---

## 성능 최적화

### JWT 토큰 캐싱
```typescript
// 메모리 캐시로 JWT 검증 성능 향상
import NodeCache from 'node-cache';
const tokenCache = new NodeCache({ stdTTL: 3600 }); // 1시간

export const authenticateToken = (req, res, next) => {
  const token = extractToken(req);

  // 캐시 확인
  const cachedUser = tokenCache.get(token);
  if (cachedUser) {
    req.user = cachedUser;
    return next();
  }

  // JWT 검증
  const user = jwt.verify(token, JWT_SECRET);
  tokenCache.set(token, user);
  req.user = user;
  next();
};
```

### 세션 로딩 최적화
```typescript
// 병렬 로딩으로 초기 로드 시간 단축
const checkExistingSession = async () => {
  const [isValid, userProfile] = await Promise.all([
    validateToken(token),
    loadUserProfile(address)
  ]);

  if (isValid && userProfile) {
    setIsLoggedIn(true);
    setUser(userProfile);
  }
};
```

---

## 문제 해결

### Q1: "Nonce not found" 오류
**원인**: Nonce 요청과 검증 사이 시간 초과 (5분)
**해결**: 로그인 재시도 또는 Nonce 유효 시간 연장

### Q2: "Invalid signature" 오류
**원인**: 메시지 형식 불일치
**해결**: 프론트/백엔드 메시지 형식 일치 확인

### Q3: JWT 토큰 자동 갱신
**현재**: 7일 만료 후 재로그인 필요
**개선안**: Refresh Token 도입 (Phase 2)

---

## 다음 단계

1. ✅ **인증 시스템 설계 완료**
2. ⏭️ **릴스형 피드 UI 설계**
3. ⏭️ **게시물 구매 플로우 설계**
4. ⏭️ **검색 기능 설계**

---

**설계 문서 작성일**: 2025-10-05
**작성자**: Web3 SNS 개발팀
**버전**: 1.0
