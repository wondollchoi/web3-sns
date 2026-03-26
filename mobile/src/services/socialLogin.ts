/**
 * Social Login Services - Expo Managed (웹 OAuth 방식)
 * Kakao, Naver, Google, Apple 로그인 통합
 *
 * 모든 소셜 로그인은 웹 OAuth + PKCE + 딥링크로 처리
 */

import { Platform } from 'react-native';
import * as AuthSession from 'expo-auth-session';
import * as Crypto from 'expo-crypto';
import * as AppleAuthentication from 'expo-apple-authentication';

// ============================================
// 공통 설정
// ============================================

/**
 * Redirect URI 생성 (앱으로 돌아오기 위한 딥링크)
 */
export const getRedirectUri = () => {
  return AuthSession.makeRedirectUri({
    scheme: 'wdb',
    path: 'auth',
  });
};

/**
 * PKCE Code Verifier & Challenge 생성 (보안 강화)
 */
export const generatePKCE = async () => {
  const codeVerifier = AuthSession.generateCodeVerifier(128);
  const codeChallenge = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    codeVerifier,
    { encoding: Crypto.CryptoEncoding.BASE64 }
  );
  // URL-safe Base64
  const codeChallengeUrl = codeChallenge
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');

  return { codeVerifier, codeChallenge: codeChallengeUrl };
};

/**
 * Random State 생성 (CSRF 방지)
 */
export const generateState = () => {
  return Math.random().toString(36).substring(7) + Date.now().toString(36);
};

// ============================================
// Google Sign-In (expo-auth-session)
// ============================================

export interface GoogleLoginResult {
  code?: string;
  idToken?: string;
  accessToken?: string;
}

/**
 * Google OAuth 설정
 * TODO: Google Cloud Console에서 OAuth 2.0 클라이언트 ID 발급
 * - 앱 유형: iOS (또는 Android)
 * - 번들 ID: com.wdb.mobile
 * - 승인된 리디렉션 URI: wdb://auth
 */
const GOOGLE_CONFIG = {
  clientId: 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com',
  redirectUri: getRedirectUri(),
  scopes: ['openid', 'profile', 'email'],
};

/**
 * Google 로그인 (Authorization Code 방식)
 */
export const loginWithGoogle = async (): Promise<GoogleLoginResult> => {
  try {
    const { codeVerifier, codeChallenge } = await generatePKCE();
    const state = generateState();

    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?${new URLSearchParams({
      client_id: GOOGLE_CONFIG.clientId,
      redirect_uri: GOOGLE_CONFIG.redirectUri,
      response_type: 'code',
      scope: GOOGLE_CONFIG.scopes.join(' '),
      state: state,
      code_challenge: codeChallenge,
      code_challenge_method: 'S256',
    })}`;

    const result = await AuthSession.startAsync({
      authUrl,
      returnUrl: GOOGLE_CONFIG.redirectUri,
    });

    if (result.type === 'success' && result.params.code) {
      // 서버로 code + codeVerifier 전송 → 서버에서 토큰 교환
      return {
        code: result.params.code,
      };
    } else if (result.type === 'cancel') {
      throw new Error('Google login cancelled');
    } else {
      throw new Error('Google login failed');
    }
  } catch (error: any) {
    console.error('Google login error:', error);
    throw new Error(error.message || 'Google login failed');
  }
};

// ============================================
// Apple Sign-In (expo-apple-authentication)
// ============================================

export interface AppleLoginResult {
  identityToken: string;
  authorizationCode: string;
  user?: {
    email?: string;
    name?: {
      firstName?: string;
      lastName?: string;
    };
  };
}

/**
 * Apple Sign-In 사용 가능 여부 확인
 */
export const isAppleSignInAvailable = async (): Promise<boolean> => {
  if (Platform.OS !== 'ios') {
    return false;
  }
  try {
    return await AppleAuthentication.isAvailableAsync();
  } catch (error) {
    return false;
  }
};

/**
 * Apple 로그인 (네이티브 지원, iOS 13+)
 */
export const loginWithApple = async (): Promise<AppleLoginResult> => {
  if (Platform.OS !== 'ios') {
    throw new Error('Apple Sign-In is only available on iOS');
  }

  try {
    const credential = await AppleAuthentication.signInAsync({
      requestedScopes: [
        AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
        AppleAuthentication.AppleAuthenticationScope.EMAIL,
      ],
    });

    return {
      identityToken: credential.identityToken!,
      authorizationCode: credential.authorizationCode!,
      user: credential.fullName
        ? {
            email: credential.email || undefined,
            name: {
              firstName: credential.fullName.givenName || undefined,
              lastName: credential.fullName.familyName || undefined,
            },
          }
        : undefined,
    };
  } catch (error: any) {
    if (error.code === 'ERR_CANCELED') {
      throw new Error('Apple login cancelled');
    }
    throw new Error(error.message || 'Apple login failed');
  }
};

// ============================================
// Kakao Login (웹 OAuth)
// ============================================

export interface KakaoLoginResult {
  code: string;
  state: string;
}

/**
 * Kakao OAuth 설정
 * TODO: Kakao Developers Console에서 REST API 키 발급
 * - 플랫폼 추가: iOS/Android
 * - Redirect URI: wdb://auth (등록 필수)
 */
const KAKAO_CONFIG = {
  clientId: 'YOUR_KAKAO_REST_API_KEY',
  redirectUri: getRedirectUri(),
};

/**
 * Kakao 로그인 (웹 OAuth + PKCE)
 */
export const loginWithKakao = async (): Promise<KakaoLoginResult> => {
  try {
    const { codeVerifier, codeChallenge } = await generatePKCE();
    const state = generateState();

    const authUrl = `https://kauth.kakao.com/oauth/authorize?${new URLSearchParams({
      client_id: KAKAO_CONFIG.clientId,
      redirect_uri: KAKAO_CONFIG.redirectUri,
      response_type: 'code',
      state: state,
      code_challenge: codeChallenge,
      code_challenge_method: 'S256',
    })}`;

    const result = await AuthSession.startAsync({
      authUrl,
      returnUrl: KAKAO_CONFIG.redirectUri,
    });

    if (result.type === 'success' && result.params.code) {
      // 서버로 code + codeVerifier 전송 → 서버에서 토큰 교환 + 유저정보 조회
      return {
        code: result.params.code,
        state: result.params.state || state,
      };
    } else if (result.type === 'cancel') {
      throw new Error('Kakao login cancelled');
    } else {
      throw new Error('Kakao login failed');
    }
  } catch (error: any) {
    console.error('Kakao login error:', error);
    throw new Error(error.message || 'Kakao login failed');
  }
};

// ============================================
// Naver Login (웹 OAuth)
// ============================================

export interface NaverLoginResult {
  code: string;
  state: string;
}

/**
 * Naver OAuth 설정
 * TODO: 네이버 개발자센터에서 클라이언트 ID 발급
 * - 서비스 환경: 모바일 앱 - iOS/Android
 * - Callback URL: wdb://auth (등록 필수)
 */
const NAVER_CONFIG = {
  clientId: 'YOUR_NAVER_CLIENT_ID',
  redirectUri: getRedirectUri(),
};

/**
 * Naver 로그인 (웹 OAuth + PKCE)
 */
export const loginWithNaver = async (): Promise<NaverLoginResult> => {
  try {
    const state = generateState();

    const authUrl = `https://nid.naver.com/oauth2.0/authorize?${new URLSearchParams({
      client_id: NAVER_CONFIG.clientId,
      redirect_uri: NAVER_CONFIG.redirectUri,
      response_type: 'code',
      state: state,
    })}`;

    const result = await AuthSession.startAsync({
      authUrl,
      returnUrl: NAVER_CONFIG.redirectUri,
    });

    if (result.type === 'success' && result.params.code) {
      // 서버로 code + state 전송 → 서버에서 토큰 교환 + 유저정보 조회
      return {
        code: result.params.code,
        state: result.params.state || state,
      };
    } else if (result.type === 'cancel') {
      throw new Error('Naver login cancelled');
    } else {
      throw new Error('Naver login failed');
    }
  } catch (error: any) {
    console.error('Naver login error:', error);
    throw new Error(error.message || 'Naver login failed');
  }
};

// ============================================
// Initialize (필요 시)
// ============================================

/**
 * 소셜 로그인 SDK 초기화 (웹 OAuth는 초기화 불필요)
 */
export const initializeSocialLogins = async () => {
  console.log('Social Login (Web OAuth) ready');
  console.log('Redirect URI:', getRedirectUri());

  // Apple Sign-In 사용 가능 여부 확인
  if (Platform.OS === 'ios') {
    const isAvailable = await isAppleSignInAvailable();
    console.log('Apple Sign-In available:', isAvailable);
  }
};
