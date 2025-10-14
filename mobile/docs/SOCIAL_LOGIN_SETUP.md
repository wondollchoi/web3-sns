# 소셜 로그인 설정 가이드

## 📋 개요

WDB 모바일 앱은 다음 3가지 소셜 로그인을 지원합니다:
- 🟡 **Kakao Login** (우선 구현)
- 🔴 **Google Sign-In**
- 🍎 **Apple Sign-In** (iOS only)

## 🔧 1. Kakao Login 설정

### 1.1 Kakao Developers Console 설정

1. [Kakao Developers](https://developers.kakao.com/) 접속
2. 애플리케이션 생성
3. **앱 키 확인**:
   - Native App Key (iOS/Android용)
   - REST API Key (백엔드용)

### 1.2 플랫폼 등록

**iOS 설정:**
```
플랫폼 > iOS 추가
- Bundle ID: com.wdb.mobile
- 팀 ID: [Apple Developer Team ID]
```

**Android 설정:**
```
플랫폼 > Android 추가
- 패키지명: com.wdb.mobile
- 마켓 URL: (선택사항)
- 키 해시: [Debug/Release 키 해시]
```

키 해시 생성 방법:
```bash
# Debug 키 해시
keytool -exportcert -alias androiddebugkey -keystore ~/.android/debug.keystore | openssl sha1 -binary | openssl base64

# Release 키 해시
keytool -exportcert -alias <your-key-alias> -keystore <your-keystore-path> | openssl sha1 -binary | openssl base64
```

### 1.3 Kakao Login 활성화

```
제품 설정 > 카카오 로그인 > 활성화 ON
동의 항목:
- 닉네임: 필수
- 프로필 사진: 선택
- 카카오계정(이메일): 선택
```

### 1.4 app.json 설정

```json
{
  "expo": {
    "plugins": [
      [
        "@react-native-seoul/kakao-login",
        {
          "kakaoAppKey": "YOUR_KAKAO_NATIVE_APP_KEY",
          "useKakaoLink": true
        }
      ]
    ]
  }
}
```

### 1.5 백엔드 환경변수 설정

`backend/.env`:
```env
KAKAO_REST_API_KEY=your_kakao_rest_api_key
```

---

## 🔴 2. Google Sign-In 설정

### 2.1 Google Cloud Console 설정

1. [Google Cloud Console](https://console.cloud.google.com/) 접속
2. 프로젝트 생성 또는 선택
3. **API 및 서비스 > OAuth 동의 화면** 설정
   - 사용자 유형: 외부
   - 앱 이름: WDB
   - 이메일 주소 입력

### 2.2 OAuth 2.0 클라이언트 ID 생성

**Web Client ID** (필수):
```
애플리케이션 유형: 웹 애플리케이션
승인된 리디렉션 URI:
- http://localhost:3001/auth/google/callback
- https://api.wdb.app/auth/google/callback
```

**Android Client ID**:
```
애플리케이션 유형: Android
패키지 이름: com.wdb.mobile
SHA-1 인증서 지문: [Debug/Release SHA-1]
```

SHA-1 생성 방법:
```bash
# Debug SHA-1
keytool -list -v -keystore ~/.android/debug.keystore -alias androiddebugkey

# Release SHA-1
keytool -list -v -keystore <your-keystore-path> -alias <your-key-alias>
```

**iOS Client ID**:
```
애플리케이션 유형: iOS
Bundle ID: com.wdb.mobile
```

### 2.3 모바일 앱 설정

`src/services/socialLogin.ts`:
```typescript
GoogleSignin.configure({
  webClientId: 'YOUR_WEB_CLIENT_ID.apps.googleusercontent.com',
  offlineAccess: true,
});
```

### 2.4 app.json 설정

```json
{
  "expo": {
    "plugins": [
      "@react-native-google-signin/google-signin"
    ],
    "ios": {
      "googleServicesFile": "./GoogleService-Info.plist"
    },
    "android": {
      "googleServicesFile": "./google-services.json"
    }
  }
}
```

---

## 🍎 3. Apple Sign-In 설정 (iOS only)

### 3.1 Apple Developer Console 설정

1. [Apple Developer](https://developer.apple.com/) 접속
2. **Certificates, Identifiers & Profiles**
3. **Identifiers** > App ID 생성/수정
   - Bundle ID: com.wdb.mobile
   - Capabilities: **Sign in with Apple** 활성화

### 3.2 Service ID 생성 (웹/백엔드용)

```
Identifiers > Service IDs > +
- Identifier: com.wdb.mobile.signin
- Name: WDB Sign In
- Configure:
  - Primary App ID: com.wdb.mobile
  - Return URLs:
    - http://localhost:3001/auth/apple/callback
    - https://api.wdb.app/auth/apple/callback
```

### 3.3 Key 생성 (백엔드 검증용)

```
Keys > + 버튼
- Key Name: WDB Apple Sign In Key
- Sign in with Apple 체크
- Configure > Primary App ID: com.wdb.mobile
- Download: AuthKey_XXXXXXXXXX.p8 (한번만 다운로드 가능!)
```

### 3.4 app.json 설정

```json
{
  "expo": {
    "plugins": [
      "@invertase/react-native-apple-authentication"
    ],
    "ios": {
      "usesAppleSignIn": true
    }
  }
}
```

### 3.5 백엔드 환경변수 설정

`backend/.env`:
```env
APPLE_TEAM_ID=your_team_id
APPLE_KEY_ID=your_key_id
APPLE_PRIVATE_KEY_PATH=./AuthKey_XXXXXXXXXX.p8
APPLE_CLIENT_ID=com.wdb.mobile
APPLE_REDIRECT_URI=https://api.wdb.app/auth/apple/callback
```

---

## 🔐 4. 백엔드 API 엔드포인트

### 4.1 Kakao Login
```http
POST /api/auth/social/kakao
Content-Type: application/json

{
  "accessToken": "kakao_access_token"
}

Response:
{
  "token": "jwt_token",
  "user": { ... },
  "isNewUser": true
}
```

### 4.2 Google Sign-In
```http
POST /api/auth/social/google
Content-Type: application/json

{
  "idToken": "google_id_token"
}

Response:
{
  "token": "jwt_token",
  "user": { ... },
  "isNewUser": true
}
```

### 4.3 Apple Sign-In
```http
POST /api/auth/social/apple
Content-Type: application/json

{
  "identityToken": "apple_identity_token",
  "user": {
    "name": {
      "firstName": "홍",
      "lastName": "길동"
    },
    "email": "user@example.com"
  }
}

Response:
{
  "token": "jwt_token",
  "user": { ... },
  "isNewUser": true
}
```

---

## 🧪 5. 테스트 방법

### 5.1 로컬 개발 테스트

1. **백엔드 서버 실행** (Port 3001)
```bash
cd backend
npm run dev
```

2. **Expo 개발 서버 실행**
```bash
cd mobile
npx expo start
```

3. **테스트 시나리오**:
   - ✅ 카카오 로그인 버튼 클릭
   - ✅ 카카오톡 앱으로 전환 (설치된 경우)
   - ✅ 로그인 동의 및 완료
   - ✅ 앱으로 복귀 후 JWT 토큰 확인
   - ✅ 사용자 정보 표시

### 5.2 실제 디바이스 테스트

**iOS (TestFlight 또는 직접 설치):**
```bash
expo build:ios
```

**Android (APK 빌드):**
```bash
expo build:android
```

---

## 📝 6. 주의사항

### Kakao Login
- 카카오톡 미설치 시 웹뷰로 로그인 (자동 처리)
- 키 해시는 Debug/Release 각각 등록 필요
- 앱 검수 완료 전까지 테스터 계정만 로그인 가능

### Google Sign-In
- Web Client ID는 필수 (Android/iOS 모두)
- SHA-1 인증서는 Debug/Release 각각 등록 필요
- Google Play Services 설치 필요 (Android)

### Apple Sign-In
- iOS 13+ 이상만 지원
- 앱 스토어 등록 시 필수 (다른 소셜 로그인 제공 시)
- 이메일/이름은 최초 1회만 제공됨

---

## 🚀 7. 배포 체크리스트

### Before Production:

- [ ] Kakao Developers에서 앱 검수 신청
- [ ] Google Cloud Console에서 OAuth 동의 화면 검증
- [ ] Apple Developer에서 Sign in with Apple 활성화
- [ ] 프로덕션 환경변수 설정 (`.env.production`)
- [ ] Release 빌드용 키 해시/SHA-1 등록
- [ ] 백엔드 API URL 프로덕션으로 변경
- [ ] 앱 스토어/구글 플레이 스토어 등록

### Security:
- [ ] JWT Secret Key 안전하게 관리
- [ ] OAuth Client Secret 노출 방지
- [ ] Apple Private Key 안전하게 보관
- [ ] HTTPS 사용 (프로덕션 환경)

---

## 📚 참고 자료

- [Kakao Developers - 로그인 가이드](https://developers.kakao.com/docs/latest/ko/kakaologin/common)
- [Google Sign-In for React Native](https://github.com/react-native-google-signin/google-signin)
- [Apple Sign-In Documentation](https://developer.apple.com/sign-in-with-apple/)
- [Expo Config Plugins](https://docs.expo.dev/guides/config-plugins/)
