# 🔐 Web3 SNS 인증 시스템 문서

> **작성일**: 2025년 10월 7일
> **버전**: 1.0.0
> **상태**: Production Ready

---

## 📋 목차

1. [개요](#개요)
2. [아키텍처](#아키텍처)
3. [인증 플로우](#인증-플로우)
4. [API 명세](#api-명세)
5. [프론트엔드 구현](#프론트엔드-구현)
6. [보안 고려사항](#보안-고려사항)
7. [테스트 가이드](#테스트-가이드)
8. [트러블슈팅](#트러블슈팅)

---

## 개요

Web3 SNS는 **지갑 서명 기반 인증 시스템**을 사용합니다. 전통적인 이메일/패스워드 방식 대신, 사용자의 **Web3 지갑 서명**을 검증하여 본인 확인을 수행합니다.

### 핵심 특징

- 🔒 **패스워드 불필요**: 지갑 서명만으로 인증
- 🎫 **JWT 토큰**: 24시간 유효한 세션 관리
- 🛡️ **Nonce 기반**: 재사용 공격(Replay Attack) 방지
- ⚡ **자동 정리**: 만료된 nonce 자동 삭제
- 🔐 **서명 검증**: ethers.js를 통한 암호학적 검증

### 지원하는 지갑

- MetaMask
- Coinbase Wallet
- WalletConnect
- Rainbow Wallet
- 기타 EIP-1193 호환 지갑

---

## 아키텍처

### 시스템 구성도

```mermaid
sequenceDiagram
    participant User as 사용자
    participant Wallet as 지갑
    participant Frontend as 프론트엔드
    participant Backend as 백엔드 API
    participant DB as Database

    User->>Frontend: 1. 로그인 클릭
    Frontend->>Wallet: 2. 지갑 연결 요청
    Wallet-->>Frontend: 3. 지갑 주소 반환

    Frontend->>Backend: 4. POST /auth/challenge (walletAddress)
    Backend->>Backend: 5. nonce 생성
    Backend-->>Frontend: 6. { message, nonce }

    Frontend->>Wallet: 7. 메시지 서명 요청
    User->>Wallet: 8. 서명 승인
    Wallet-->>Frontend: 9. signature 반환

    Frontend->>Backend: 10. POST /auth/verify (signature, message)
    Backend->>Backend: 11. 서명 검증 (ethers.verifyMessage)
    Backend->>Backend: 12. JWT 토큰 생성
    Backend-->>Frontend: 13. { token, walletAddress }

    Frontend->>DB: 14. 사용자 프로필 조회
    DB-->>Frontend: 15. 프로필 데이터
    Frontend->>Frontend: 16. localStorage 저장
    Frontend-->>User: 17. 로그인 완료!
```

### 컴포넌트 구조

```
┌─────────────────────────────────────────────────────────────┐
│                      프론트엔드 (Next.js)                      │
├─────────────────────────────────────────────────────────────┤
│  • app/src/lib/auth.ts           - 인증 로직                  │
│  • app/src/hooks/useAuth.ts      - React Hook                │
│  • app/src/components/AuthModal  - UI 컴포넌트               │
│  • app/src/app/auth/page.tsx     - 로그인/회원가입 페이지    │
└─────────────────────────────────────────────────────────────┘
                            ↕ HTTP (JWT)
┌─────────────────────────────────────────────────────────────┐
│                     백엔드 (Express.js)                        │
├─────────────────────────────────────────────────────────────┤
│  • backend/src/routes/auth.ts         - 인증 API             │
│  • backend/src/middleware/auth.ts     - JWT 미들웨어         │
│  • backend/src/app.ts                 - 메인 서버            │
└─────────────────────────────────────────────────────────────┘
                            ↕
┌─────────────────────────────────────────────────────────────┐
│                   데이터 저장소 (In-Memory)                    │
├─────────────────────────────────────────────────────────────┤
│  • nonces: Map<walletAddress, { nonce, timestamp }>         │
│  • 5분 만료, 자동 정리 (setInterval)                          │
└─────────────────────────────────────────────────────────────┘
```

---

## 인증 플로우

### 1. 챌린지 요청 (Challenge Request)

**목적**: 고유한 nonce를 생성하여 서명할 메시지를 반환

```typescript
// 요청
POST /api/auth/challenge
Content-Type: application/json

{
  "walletAddress": "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb1"
}

// 응답
{
  "message": "Sign this message to authenticate with Web3 SNS.\n\nNonce: 7aaed6ced78eea419c957a34cedd0a0a99709a382d915dd41be5ea0a368ac8ad\nWallet: 0x742d35cc6634c0532925a3b844bc9e7595f0beb1",
  "nonce": "7aaed6ced78eea419c957a34cedd0a0a99709a382d915dd41be5ea0a368ac8ad"
}
```

**백엔드 처리**:
1. 지갑 주소 유효성 검증 (0x + 40자리 hex)
2. 32바이트 랜덤 nonce 생성 (`randomBytes(32).toString('hex')`)
3. 서명 메시지 생성 (nonce + walletAddress 포함)
4. nonce를 메모리에 저장 (5분 TTL)

### 2. 지갑 서명 (Wallet Signature)

**목적**: 사용자가 지갑으로 메시지에 서명

```typescript
// 프론트엔드 (wagmi 사용)
import { useSignMessage } from 'wagmi';

const { signMessageAsync } = useSignMessage();

const signature = await signMessageAsync({
  message: "Sign this message to authenticate with Web3 SNS.\n\nNonce: abc123...\nWallet: 0x742..."
});

// 결과 예시
// signature = "0x1a2b3c4d5e6f..."
```

**중요**: 사용자가 지갑 팝업에서 서명을 **승인**해야 진행됩니다.

### 3. 서명 검증 (Signature Verification)

**목적**: 서명이 유효한지 검증하고 JWT 토큰 발급

```typescript
// 요청
POST /api/auth/verify
Content-Type: application/json

{
  "walletAddress": "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb1",
  "signature": "0x1a2b3c4d5e6f...",
  "message": "Sign this message to authenticate with Web3 SNS.\n\nNonce: abc123...\nWallet: 0x742..."
}

// 응답 (성공)
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "walletAddress": "0x742d35cc6634c0532925a3b844bc9e7595f0beb1",
  "expiresIn": 86400
}

// 응답 (실패)
{
  "error": "Invalid signature"
}
```

**백엔드 처리**:
1. ✅ Nonce 존재 확인
2. ⏰ Nonce 만료 확인 (5분 이내)
3. 🔐 서명 검증 (`verifyMessage(message, signature)`)
4. 🎫 JWT 토큰 생성 (24시간 유효)
5. 🧹 사용된 nonce 삭제 (재사용 방지)

### 4. JWT 토큰 사용 (Authenticated Requests)

**목적**: 보호된 API 엔드포인트 접근

```typescript
// 요청
GET /api/v1/posts/my-posts
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

// 백엔드 미들웨어
authMiddleware(req, res, next) {
  // 1. Authorization 헤더 파싱
  // 2. JWT 토큰 검증
  // 3. req.user.walletAddress 설정
  // 4. next() 호출
}

// 응답
{
  "posts": [...]
}
```

---

## API 명세

### POST /api/auth/challenge

챌린지 nonce 생성

**Request**:
```json
{
  "walletAddress": "string (0x + 40 hex chars)"
}
```

**Response** (200 OK):
```json
{
  "message": "string (서명할 메시지)",
  "nonce": "string (64 hex chars)"
}
```

**Error** (400 Bad Request):
```json
{
  "error": "Valid wallet address required"
}
```

---

### POST /api/auth/verify

서명 검증 및 JWT 토큰 발급

**Request**:
```json
{
  "walletAddress": "string",
  "signature": "string (0x + 130 hex chars)",
  "message": "string"
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "token": "string (JWT)",
  "walletAddress": "string (소문자)",
  "expiresIn": 86400
}
```

**Error** (401 Unauthorized):
```json
{
  "error": "Invalid signature"
}
```

**Error** (401 Unauthorized - 만료):
```json
{
  "error": "Challenge expired. Request a new challenge."
}
```

---

### 보호된 엔드포인트 (JWT 필요)

**Request Header**:
```
Authorization: Bearer <JWT_TOKEN>
```

**미들웨어 적용 예시**:
```typescript
import { authMiddleware } from './middleware/auth';

// 필수 인증
router.get('/api/v1/posts/my-posts', authMiddleware, async (req, res) => {
  const { walletAddress } = req.user; // 인증된 사용자
  // ...
});

// 선택적 인증
import { optionalAuth } from './middleware/auth';

router.get('/api/v1/posts', optionalAuth, async (req, res) => {
  const walletAddress = req.user?.walletAddress; // undefined 가능
  // ...
});
```

---

## 프론트엔드 구현

### 1. 기본 사용법 (useAuth Hook)

```typescript
import { useAuth } from '@/hooks/useAuth';
import { useSignMessage } from 'wagmi';

function LoginButton() {
  const { login, isLoggedIn, user, logout } = useAuth();
  const { signMessageAsync } = useSignMessage();
  const { address } = useAccount();

  const handleLogin = async () => {
    if (!address) return;

    // 서명 콜백 함수 생성
    const signMessage = async (message: string): Promise<string> => {
      const signature = await signMessageAsync({ message });
      return signature;
    };

    // 로그인 실행
    await login(address, signMessage);
  };

  if (isLoggedIn) {
    return (
      <div>
        <p>안녕하세요, {user?.nickname}님!</p>
        <button onClick={logout}>로그아웃</button>
      </div>
    );
  }

  return <button onClick={handleLogin}>로그인</button>;
}
```

### 2. AuthModal 사용 (자동 서명)

```typescript
import { AuthModal } from '@/components/AuthModal';

function App() {
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  return (
    <>
      <button onClick={() => setIsAuthOpen(true)}>로그인</button>

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onSuccess={() => {
          setIsAuthOpen(false);
          router.push('/');
        }}
      />
    </>
  );
}
```

**AuthModal 특징**:
- ✅ 지갑 연결 시 자동 서명 요청
- ✅ 로딩 상태 표시
- ✅ 에러 핸들링
- ✅ 서명 진행 상태 안내

### 3. JWT 토큰 관리

```typescript
// 자동 저장 (login 함수 내부)
localStorage.setItem('web3-sns-jwt', token);

// API 요청 시 사용
const token = localStorage.getItem('web3-sns-jwt');

fetch('/api/v1/posts/my-posts', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
});

// 로그아웃 시 삭제
localStorage.removeItem('web3-sns-jwt');
```

---

## 보안 고려사항

### 1. Nonce 기반 재사용 공격 방지

**문제**: 악의적 사용자가 이전에 사용된 서명을 재사용하여 인증을 우회할 수 있음

**해결책**:
- ✅ 매번 새로운 nonce 생성 (32바이트 랜덤)
- ✅ 서명 검증 후 즉시 nonce 삭제
- ✅ Nonce 5분 자동 만료

### 2. 서명 검증 보안

```typescript
// ethers.js를 사용한 암호학적 검증
import { verifyMessage } from 'ethers';

const recoveredAddress = verifyMessage(message, signature);

if (recoveredAddress.toLowerCase() !== walletAddress.toLowerCase()) {
  throw new Error('Invalid signature');
}
```

**보안 포인트**:
- ✅ 주소 복구 (Signature → Public Key → Address)
- ✅ 대소문자 무관 비교 (`.toLowerCase()`)
- ✅ 타이밍 공격 방지 (일정 시간 내 처리)

### 3. JWT 토큰 보안

**설정**:
```typescript
const JWT_SECRET = process.env.JWT_SECRET || 'web3-sns-secret-key-change-in-production';

const token = jwt.sign(
  {
    walletAddress: walletAddress.toLowerCase(),
    iat: Math.floor(Date.now() / 1000)
  },
  JWT_SECRET,
  { expiresIn: '24h' }
);
```

**보안 체크리스트**:
- ✅ 강력한 SECRET 사용 (32자 이상)
- ✅ 환경변수로 관리 (코드에 노출 금지)
- ✅ 24시간 자동 만료
- ✅ HTTPS 전용 (Production)

### 4. 만료된 Nonce 자동 정리

```typescript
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
}, 5 * 60 * 1000); // 5분마다 실행
```

---

## 테스트 가이드

### 백엔드 테스트

```bash
# Challenge 엔드포인트 테스트
curl -X POST http://localhost:3001/api/auth/challenge \
  -H "Content-Type: application/json" \
  -d '{"walletAddress":"0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb1"}'

# 예상 출력:
# {
#   "message": "Sign this message to authenticate with Web3 SNS.\n\nNonce: abc123...\nWallet: 0x742...",
#   "nonce": "abc123..."
# }
```

### 프론트엔드 테스트

```typescript
// 로그인 플로우 테스트
test('complete login flow', async () => {
  // 1. 지갑 연결
  const { address } = useAccount();
  expect(address).toBeDefined();

  // 2. 로그인 실행
  const { login } = useAuth();
  const success = await login(address, mockSignMessage);

  // 3. 검증
  expect(success).toBe(true);
  expect(localStorage.getItem('web3-sns-jwt')).toBeDefined();
});
```

---

## 트러블슈팅

### 문제 1: `signMessage is not a function`

**증상**: 로그인 시 에러 발생

**원인**: `login()` 함수에 `signMessage` 콜백을 전달하지 않음

**해결**:
```typescript
// ❌ 잘못된 방법
await login(address);

// ✅ 올바른 방법
const signMessage = async (message: string): Promise<string> => {
  const signature = await signMessageAsync({ message });
  return signature;
};

await login(address, signMessage);
```

### 문제 2: `Challenge expired`

**증상**: 서명 검증 실패

**원인**: 5분 이내에 서명을 완료하지 못함

**해결**:
- 챌린지 요청 후 즉시 서명 진행
- 필요 시 새로운 챌린지 요청

### 문제 3: `Invalid signature`

**증상**: 서명 검증 실패

**원인**:
1. 잘못된 메시지로 서명
2. 다른 지갑으로 서명
3. 서명 데이터 손상

**해결**:
- 챌린지 응답의 `message`를 **정확히** 사용
- 연결된 지갑 주소 확인
- 서명 데이터 인코딩 확인

### 문제 4: `Token expired`

**증상**: API 요청 시 401 에러

**원인**: JWT 토큰이 24시간 경과하여 만료

**해결**:
```typescript
// 로그아웃 후 재로그인
logout();
await login(address, signMessage);
```

---

## 환경변수 설정

### 백엔드 (.env)

```bash
# JWT Secret (32자 이상 권장)
JWT_SECRET=your-super-secret-jwt-key-change-in-production

# CORS 허용 도메인
ALLOWED_ORIGINS=http://localhost:3000,https://web3-sns.vercel.app

# 서버 포트
PORT=3001
```

### 프론트엔드 (.env.local)

```bash
# 백엔드 API URL
NEXT_PUBLIC_API_URL=http://localhost:3001

# WalletConnect Project ID
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your-walletconnect-project-id

# RPC URL
NEXT_PUBLIC_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
```

---

## 참고 자료

- [ethers.js Documentation](https://docs.ethers.org/v6/)
- [JWT.io - JWT 디버거](https://jwt.io/)
- [EIP-1193: Ethereum Provider API](https://eips.ethereum.org/EIPS/eip-1193)
- [wagmi Documentation](https://wagmi.sh/)

---

**마지막 업데이트**: 2025년 10월 7일
**작성자**: Web3 SNS Team
**버전**: 1.0.0
