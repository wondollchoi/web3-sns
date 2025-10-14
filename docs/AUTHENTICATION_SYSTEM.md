# WDB 인증 시스템 설계 문서 (Phase 1)

## 🎯 설계 개요

Phase 1에서는 Web3 지갑 인증 대신 **소셜 로그인** 및 **이메일/비밀번호 인증**을 사용합니다.
Web3 지갑 연동은 Phase 2에서 선택적으로 추가됩니다.

## 📋 지원 인증 방법

### 1. 소셜 로그인 (우선순위 순)
- **카카오 로그인** (최우선)
- **구글 로그인**
- **Apple 로그인** (iOS 필수)
- **네이버 로그인** (옵션)

### 2. 이메일/비밀번호 (대체 수단)
- 이메일 + 비밀번호 회원가입
- bcryptjs 해싱 (salt rounds: 10)

### 3. 전화번호 인증 (선택)
- 본인 확인용 (필수 아님)
- SMS 인증 코드

## 🗄️ 데이터베이스 스키마 변경 사항

### User 모델 변경

#### 이전 (Web3 기반):
```prisma
model User {
  wallet_address String @id @db.VarChar(42)
  // ...
}
```

#### 이후 (소셜 로그인 기반):
```prisma
model User {
  id               String  @id @default(uuid())  // UUID Primary Key

  // 소셜 로그인 ID
  kakao_id         String? @unique
  google_id        String? @unique
  naver_id         String? @unique
  apple_id         String? @unique

  // 이메일/비밀번호
  email            String? @unique
  password_hash    String?

  // Web3 지갑 (Phase 2, nullable)
  wallet_address   String? @unique

  // ... 기존 필드들
}
```

### 주요 변경점
1. **Primary Key 변경**: `wallet_address` → `id` (UUID)
2. **소셜 로그인 컬럼 추가**: kakao_id, google_id, apple_id, naver_id
3. **이메일/비밀번호 컬럼 추가**: email, password_hash
4. **wallet_address nullable**: Phase 2에서 선택적 연동

## 🔐 API 엔드포인트

### 1. 카카오 로그인
```http
POST /api/auth/social/kakao
Content-Type: application/json

{
  "accessToken": "kakao_access_token"
}
```

**응답**:
```json
{
  "token": "jwt_token",
  "user": {
    "id": "uuid",
    "nickname": "댄서123",
    "displayName": "홍길동",
    "streetDanceStyles": ["힙합", "팝핑"],
    "pointsBalance": "0"
  },
  "isNewUser": true
}
```

### 2. 구글 로그인
```http
POST /api/auth/social/google
Content-Type: application/json

{
  "idToken": "google_id_token"
}
```

### 3. Apple 로그인
```http
POST /api/auth/social/apple
Content-Type: application/json

{
  "identityToken": "apple_identity_token",
  "user": {
    "name": "홍길동"
  }
}
```

### 4. 이메일/비밀번호 회원가입
```http
POST /api/auth/social/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "secure_password",
  "nickname": "댄서123",
  "displayName": "홍길동"
}
```

### 5. 이메일/비밀번호 로그인
```http
POST /api/auth/social/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "secure_password"
}
```

### 6. 현재 사용자 정보 조회
```http
GET /api/auth/social/me
Authorization: Bearer <jwt_token>
```

## 🔄 인증 플로우

### 소셜 로그인 플로우
```
1. 모바일 앱 → 소셜 SDK로 로그인
2. 소셜 SDK → Access Token/ID Token 반환
3. 모바일 앱 → 백엔드 API로 토큰 전송
4. 백엔드 → 소셜 API로 토큰 검증
5. 백엔드 → 사용자 조회/생성
6. 백엔드 → JWT 토큰 발급
7. 모바일 앱 → JWT 토큰 저장
8. 이후 요청 → Authorization: Bearer <jwt_token>
```

### 이메일/비밀번호 플로우
```
1. 모바일 앱 → 회원가입/로그인 폼 입력
2. 백엔드 → 비밀번호 bcrypt 해싱
3. 백엔드 → DB에 저장/조회
4. 백엔드 → JWT 토큰 발급
5. 모바일 앱 → JWT 토큰 저장
```

## 🛡️ 보안 고려사항

### 1. 비밀번호 보안
- bcryptjs 해싱 (salt rounds: 10)
- 평문 비밀번호 절대 저장 금지
- 비밀번호 복잡도 요구사항 적용

### 2. JWT 토큰
- 유효기간: 7일
- Secret Key: 환경변수로 관리
- 토큰 갱신 메커니즘 필요 (추후)

### 3. 소셜 로그인 토큰 검증
- 카카오: `https://kapi.kakao.com/v2/user/me`
- 구글: `https://oauth2.googleapis.com/tokeninfo`
- Apple: ID Token JWT 디코딩

### 4. Rate Limiting
- 로그인 시도 제한 (5회/분)
- 회원가입 제한 (3회/시간/IP)

## 📱 모바일 SDK 연동

### 카카오 SDK
```typescript
// React Native Kakao Login
import { login } from '@react-native-seoul/kakao-login';

const result = await login();
const accessToken = result.accessToken;

// 백엔드 API 호출
const response = await fetch('/api/auth/social/kakao', {
  method: 'POST',
  body: JSON.stringify({ accessToken })
});
```

### 구글 SDK
```typescript
// React Native Google Sign-In
import { GoogleSignin } from '@react-native-google-signin/google-signin';

const userInfo = await GoogleSignin.signIn();
const idToken = userInfo.idToken;

// 백엔드 API 호출
const response = await fetch('/api/auth/social/google', {
  method: 'POST',
  body: JSON.stringify({ idToken })
});
```

### Apple Sign-In
```typescript
// React Native Apple Authentication
import appleAuth from '@invertase/react-native-apple-authentication';

const appleAuthRequestResponse = await appleAuth.performRequest({
  requestedOperation: appleAuth.Operation.LOGIN,
  requestedScopes: [appleAuth.Scope.EMAIL, appleAuth.Scope.FULL_NAME],
});

const identityToken = appleAuthRequestResponse.identityToken;

// 백엔드 API 호출
const response = await fetch('/api/auth/social/apple', {
  method: 'POST',
  body: JSON.stringify({
    identityToken,
    user: appleAuthRequestResponse.fullName
  })
});
```

## 🔧 Backend 구현 상태

### ✅ 완료된 부분
- [x] `backend/src/routes/authSocial.ts` 생성
- [x] 카카오 로그인 API 구현
- [x] 구글 로그인 API 구현
- [x] Apple 로그인 API 구현
- [x] 이메일/비밀번호 회원가입 API 구현
- [x] 이메일/비밀번호 로그인 API 구현
- [x] GET /me 엔드포인트 구현
- [x] JWT 토큰 발급 로직
- [x] bcryptjs 비밀번호 해싱
- [x] 라우터 등록 (`backend/src/routes/index.ts`)

### ⏳ 진행 중
- [ ] Prisma 마이그레이션 실행
- [ ] 테스트 실행

### 📋 TODO
- [ ] 모바일 앱 로그인 화면 구현
- [ ] 소셜 로그인 SDK 설치 및 연동
- [ ] JWT 토큰 저장 (AsyncStorage)
- [ ] API 서비스 레이어 완성
- [ ] 로그인 상태 관리 (Context API 또는 Zustand)

## 🚀 Phase 2 전환 계획

Phase 2에서는 Web3 지갑 연동을 추가합니다:

### 1. 지갑 연결 옵션 추가
- 기존 사용자가 지갑 주소 연결 가능
- `wallet_address` 필드 업데이트

### 2. Dual Authentication
- 소셜 로그인 + 지갑 서명 조합
- 높은 보안 필요 시 지갑 서명 요구

### 3. 토큰 전환
- Points → PST Token 변환
- 스마트 컨트랙트 연동

## 📊 마이그레이션 체크리스트

### 데이터베이스 마이그레이션
- [ ] 백업 생성 (개발 DB)
- [ ] Prisma schema 검증
- [ ] `prisma migrate dev` 실행
- [ ] Relations 확인 (Follow, PostLike, Bookmark 등)
- [ ] 테스트 데이터 생성
- [ ] 롤백 계획 수립

### API 테스트
- [ ] 카카오 로그인 테스트
- [ ] 구글 로그인 테스트
- [ ] Apple 로그인 테스트
- [ ] 이메일 회원가입 테스트
- [ ] 이메일 로그인 테스트
- [ ] JWT 검증 테스트
- [ ] GET /me 테스트

### 모바일 앱 연동
- [ ] 로그인 화면 UI 구현
- [ ] 소셜 SDK 설치
- [ ] API 호출 로직 구현
- [ ] 토큰 저장 로직 구현
- [ ] 인증 상태 관리 구현
- [ ] 로그아웃 기능 구현

## 🎯 다음 단계

1. **Prisma 마이그레이션 실행** (현재 진행 중)
2. **백엔드 API 테스트**
3. **모바일 앱 로그인 화면 구현**
4. **소셜 로그인 SDK 연동**
5. **E2E 테스트**

---

**작성일**: 2025-10-13
**버전**: 1.0
**담당**: Backend + Mobile Team
