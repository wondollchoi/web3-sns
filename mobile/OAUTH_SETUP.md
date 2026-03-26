# 소셜 로그인 OAuth 설정 가이드

WDB 모바일 앱의 소셜 로그인 (Kakao, Naver, Google, Apple) 설정 가이드입니다.

## 아키텍처

```
[Mobile App] → OAuth Provider (Web) → Get Authorization Code
→ [Backend API] → Exchange Code for Token → Fetch User Info
→ Create/Update User → Issue JWT → [Mobile App]
```

### 보안 기능
- **PKCE (Proof Key for Code Exchange)**: Authorization code 탈취 방지
- **State Parameter**: CSRF 공격 방지
- **Deep Linking**: 앱으로 안전하게 복귀 (scheme: `wdb://auth`)
- **Backend Token Exchange**: 클라이언트에 토큰 노출 방지

---

## 1. Kakao OAuth 설정

### 1.1 Kakao Developers Console
1. [Kakao Developers](https://developers.kakao.com/) 접속 → 로그인
2. **내 애플리케이션** → **애플리케이션 추가하기**
3. 앱 이름: `WDB` 입력 후 생성

### 1.2 플랫폼 추가
- **플랫폼** → **iOS 플랫폼 등록**
  - 번들 ID: `com.wdb.mobile`
- **플랫폼** → **Android 플랫폼 등록**
  - 패키지명: `com.wdb.mobile`

### 1.3 Redirect URI 설정
- **제품 설정** → **카카오 로그인** → **활성화**
- **Redirect URI** → `wdb://auth` 추가

### 1.4 환경변수 설정
```bash
# mobile/src/services/socialLogin.ts
const KAKAO_CONFIG = {
  clientId: '<YOUR_KAKAO_REST_API_KEY>',
  redirectUri: 'wdb://auth',
};

# backend/.env
KAKAO_CLIENT_ID=<YOUR_KAKAO_REST_API_KEY>
KAKAO_CLIENT_SECRET=<YOUR_KAKAO_CLIENT_SECRET>  # Optional (JS 키 또는 Admin 키)
KAKAO_REDIRECT_URI=wdb://auth
```

---

## 2. Naver OAuth 설정

### 2.1 네이버 개발자센터
1. [네이버 개발자센터](https://developers.naver.com/) 접속 → 로그인
2. **Application** → **애플리케이션 등록**
3. 애플리케이션 이름: `WDB` 입력

### 2.2 API 설정
- **사용 API**: 네이버 로그인 선택
- **제공 정보**: 이메일, 닉네임, 프로필 이미지 선택
- **서비스 환경**:
  - **모바일 앱 - iOS**: 번들 ID `com.wdb.mobile`
  - **모바일 앱 - Android**: 패키지명 `com.wdb.mobile`

### 2.3 Callback URL 설정
- **서비스 URL**: `https://wdb.app` (나중에 설정)
- **Callback URL**: `wdb://auth`

### 2.4 환경변수 설정
```bash
# mobile/src/services/socialLogin.ts
const NAVER_CONFIG = {
  clientId: '<YOUR_NAVER_CLIENT_ID>',
  redirectUri: 'wdb://auth',
};

# backend/.env
NAVER_CLIENT_ID=<YOUR_NAVER_CLIENT_ID>
NAVER_CLIENT_SECRET=<YOUR_NAVER_CLIENT_SECRET>
NAVER_REDIRECT_URI=wdb://auth
```

---

## 3. Google OAuth 설정

### 3.1 Google Cloud Console
1. [Google Cloud Console](https://console.cloud.google.com/) 접속
2. **프로젝트 생성** → 이름: `WDB` 입력
3. **API 및 서비스** → **OAuth 동의 화면**
   - 사용자 유형: **외부** 선택
   - 앱 이름: `WDB`
   - 사용자 지원 이메일: 본인 이메일
   - 범위 추가: `email`, `profile`, `openid`

### 3.2 OAuth 클라이언트 ID 생성
- **사용자 인증 정보** → **사용자 인증 정보 만들기** → **OAuth 클라이언트 ID**

#### iOS 클라이언트
- 애플리케이션 유형: **iOS**
- 번들 ID: `com.wdb.mobile`

#### Android 클라이언트
- 애플리케이션 유형: **Android**
- 패키지 이름: `com.wdb.mobile`
- SHA-1 인증서 지문: 디버그/릴리즈 키스토어의 SHA-1

```bash
# 디버그 키스토어 SHA-1 확인
keytool -list -v -keystore ~/.android/debug.keystore -alias androiddebugkey -storepass android -keypass android
```

### 3.3 승인된 리디렉션 URI
- **승인된 리디렉션 URI**: `wdb://auth` (iOS/Android 모두)

### 3.4 환경변수 설정
```bash
# mobile/src/services/socialLogin.ts
const GOOGLE_CONFIG = {
  clientId: '<YOUR_GOOGLE_CLIENT_ID>.apps.googleusercontent.com',
  redirectUri: 'wdb://auth',
  scopes: ['openid', 'profile', 'email'],
};

# backend/.env
GOOGLE_CLIENT_ID=<YOUR_GOOGLE_CLIENT_ID>.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=<YOUR_GOOGLE_CLIENT_SECRET>
GOOGLE_REDIRECT_URI=wdb://auth
```

---

## 4. Apple Sign-In 설정

### 4.1 Apple Developer Program
1. [Apple Developer](https://developer.apple.com/) 접속 (유료 계정 필요)
2. **Certificates, Identifiers & Profiles** → **Identifiers**
3. **App IDs** → `com.wdb.mobile` 선택
4. **Sign In with Apple** 활성화 → **Edit** → **Enable as a primary App ID**

### 4.2 Service ID 생성 (선택사항 - 웹용)
- **Identifiers** → **Service IDs** → **Register a Service ID**
- Identifier: `com.wdb.mobile.signin`
- **Sign In with Apple** 활성화
- **Configure** → Domains and Subdomains: `wdb.app`
- Return URLs: `https://wdb.app/auth/apple/callback`

### 4.3 Expo 설정
```json
// mobile/app.json
{
  "expo": {
    "plugins": [
      "expo-apple-authentication"
    ],
    "ios": {
      "bundleIdentifier": "com.wdb.mobile",
      "usesAppleSignIn": true
    }
  }
}
```

### 4.4 Environment Variables
```bash
# backend/.env
# Apple은 클라이언트 ID/Secret 불필요 (identityToken 검증 방식)
```

---

## 5. 딥링크 설정

### 5.1 Expo App Config
```json
// mobile/app.json
{
  "expo": {
    "scheme": "wdb",
    "ios": {
      "bundleIdentifier": "com.wdb.mobile"
    },
    "android": {
      "package": "com.wdb.mobile"
    }
  }
}
```

### 5.2 iOS Universal Links (선택사항 - 프로덕션)
```json
// mobile/app.json
{
  "expo": {
    "ios": {
      "associatedDomains": ["applinks:wdb.app"]
    }
  }
}
```

웹사이트에 `/.well-known/apple-app-site-association` 파일 추가:
```json
{
  "applinks": {
    "apps": [],
    "details": [{
      "appID": "<TEAM_ID>.com.wdb.mobile",
      "paths": ["/auth/*"]
    }]
  }
}
```

---

## 6. 백엔드 API 엔드포인트

### 6.1 OAuth Callback 엔드포인트
```
POST /api/auth/kakao/callback
POST /api/auth/naver/callback
POST /api/auth/google/callback
POST /api/auth/apple/callback
```

### 6.2 요청 예시

#### Kakao/Naver/Google
```json
{
  "code": "AUTHORIZATION_CODE",
  "state": "RANDOM_STATE_STRING"  // Naver만 필수
}
```

#### Apple
```json
{
  "identityToken": "ID_TOKEN_FROM_APPLE",
  "authorizationCode": "AUTHORIZATION_CODE"
}
```

### 6.3 응답 예시
```json
{
  "success": true,
  "token": "JWT_TOKEN",
  "user": {
    "id": "USER_ID",
    "email": "user@example.com",
    "nickname": "닉네임",
    "displayName": "표시 이름",
    "profileImage": "https://...",
    "provider": "kakao"
  },
  "expiresIn": 604800
}
```

---

## 7. 테스트

### 7.1 모바일 앱 실행
```bash
cd mobile
npx expo start

# iOS 테스트
i

# Android 테스트
a
```

### 7.2 백엔드 API 실행
```bash
cd backend
npm run dev
```

### 7.3 로그인 플로우 테스트
1. 모바일 앱에서 **카카오로 시작하기** 버튼 클릭
2. 카카오 로그인 웹 페이지 열림
3. 로그인 완료 후 앱으로 복귀
4. Backend API에서 토큰 교환 및 JWT 발급
5. 앱에서 자동 로그인 완료

---

## 8. 트러블슈팅

### 8.1 "Invalid redirect_uri" 에러
- OAuth Provider 콘솔에서 `wdb://auth` 정확히 등록했는지 확인
- 대소문자, 슬래시 등 정확히 일치해야 함

### 8.2 앱으로 복귀 안 됨
- `app.json`의 `scheme: "wdb"` 설정 확인
- Expo 재시작: `npx expo start --clear`
- 디바이스 재설치

### 8.3 Backend API 토큰 교환 실패
- `.env` 파일의 클라이언트 ID/Secret 확인
- Backend 로그 확인: `npm run dev`
- OAuth Provider 콘솔에서 클라이언트 상태 확인 (활성화 여부)

### 8.4 iOS에서 Apple Sign-In 버튼 안 보임
```typescript
// Apple Sign-In은 iOS 13+ 실제 기기에서만 작동
const isAvailable = await AppleAuthentication.isAvailableAsync();
if (!isAvailable) {
  console.log('Apple Sign-In not available');
}
```

---

## 9. 프로덕션 체크리스트

- [ ] 모든 OAuth Provider 콘솔에서 앱 심사 제출 (Kakao, Naver, Google)
- [ ] 프로덕션 Redirect URI 등록 (`wdb://auth` + Universal Links)
- [ ] Backend `.env`에 실제 Client ID/Secret 설정
- [ ] JWT_SECRET 강력한 랜덤 문자열로 변경
- [ ] HTTPS 적용 (Let's Encrypt)
- [ ] Rate Limiting 활성화
- [ ] Apple JWKS 검증 로직 구현 (프로덕션 필수)
- [ ] Google ID Token 검증 강화
- [ ] 에러 로깅 시스템 구축 (Sentry, LogRocket 등)

---

## 10. 참고 문서

- [Kakao Login REST API](https://developers.kakao.com/docs/latest/ko/kakaologin/rest-api)
- [Naver Login API](https://developers.naver.com/docs/login/api/)
- [Google Sign-In for iOS](https://developers.google.com/identity/sign-in/ios)
- [Apple Sign-In](https://developer.apple.com/sign-in-with-apple/)
- [Expo AuthSession](https://docs.expo.dev/versions/latest/sdk/auth-session/)
- [PKCE RFC 7636](https://tools.ietf.org/html/rfc7636)
