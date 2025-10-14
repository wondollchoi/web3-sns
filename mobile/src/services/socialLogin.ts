/**
 * Social Login Services
 * Kakao, Google, Apple 로그인 통합
 */

import { Platform } from 'react-native';
import {
  login as kakaoLogin,
  getProfile as getKakaoProfile,
  KakaoOAuthToken,
  KakaoProfile,
} from '@react-native-seoul/kakao-login';
import {
  login as naverLogin,
  logout as naverLogout,
  getProfile as getNaverProfile,
  NaverLoginResponse,
} from '@react-native-seoul/naver-login';
import {
  GoogleSignin,
  statusCodes,
  User as GoogleUser,
} from '@react-native-google-signin/google-signin';
import * as AppleAuthentication from 'expo-apple-authentication';

// ============================================
// Kakao Login
// ============================================

export interface KakaoLoginResult {
  accessToken: string;
  profile?: KakaoProfile;
}

/**
 * 카카오 로그인 초기화 (app.json에서 네이티브 앱 키 설정 필요)
 */
export const initKakaoLogin = async () => {
  // Kakao SDK는 네이티브에서 자동 초기화됨
  console.log('Kakao Login SDK initialized');
};

/**
 * 카카오 로그인 실행
 */
export const loginWithKakao = async (): Promise<KakaoLoginResult> => {
  try {
    // 카카오톡으로 로그인 시도
    const token: KakaoOAuthToken = await kakaoLogin();

    // 사용자 프로필 가져오기 (선택사항)
    const profile = await getKakaoProfile();

    return {
      accessToken: token.accessToken,
      profile,
    };
  } catch (error: any) {
    console.error('Kakao login error:', error);
    throw new Error(error.message || 'Kakao login failed');
  }
};

// ============================================
// Naver Login
// ============================================

export interface NaverLoginResult {
  accessToken: string;
  refreshToken: string;
  profile?: any;
}

/**
 * 네이버 로그인 실행
 */
export const loginWithNaver = async (): Promise<NaverLoginResult> => {
  try {
    // 네이버 로그인
    const result: NaverLoginResponse = await naverLogin();

    // 사용자 프로필 가져오기 (선택사항)
    const profile = await getNaverProfile(result.accessToken);

    return {
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
      profile,
    };
  } catch (error: any) {
    console.error('Naver login error:', error);
    throw new Error(error.message || 'Naver login failed');
  }
};

/**
 * 네이버 로그아웃
 */
export const logoutNaver = async () => {
  try {
    await naverLogout();
  } catch (error) {
    console.error('Naver logout error:', error);
  }
};

// ============================================
// Google Sign-In
// ============================================

export interface GoogleLoginResult {
  idToken: string;
  user: GoogleUser;
}

/**
 * Google Sign-In 초기화
 * Web Client ID는 Google Cloud Console에서 발급받아야 함
 */
export const initGoogleSignIn = () => {
  try {
    GoogleSignin.configure({
      webClientId: 'YOUR_WEB_CLIENT_ID.apps.googleusercontent.com', // TODO: Google Cloud Console에서 발급
      offlineAccess: true,
      hostedDomain: '',
      forceCodeForRefreshToken: true,
    });
    console.log('Google Sign-In SDK initialized');
  } catch (error) {
    console.warn('Google Sign-In not available (requires dev build):', error);
  }
};

/**
 * Google 로그인 실행
 */
export const loginWithGoogle = async (): Promise<GoogleLoginResult> => {
  try {
    // Google Play Services 확인
    await GoogleSignin.hasPlayServices();

    // Google 로그인
    const userInfo = await GoogleSignin.signIn();

    // ID Token 가져오기
    const tokens = await GoogleSignin.getTokens();

    return {
      idToken: tokens.idToken,
      user: userInfo,
    };
  } catch (error: any) {
    console.error('Google login error:', error);

    if (error.code === statusCodes.SIGN_IN_CANCELLED) {
      throw new Error('Google login cancelled');
    } else if (error.code === statusCodes.IN_PROGRESS) {
      throw new Error('Google login already in progress');
    } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
      throw new Error('Google Play Services not available');
    } else {
      throw new Error(error.message || 'Google login failed');
    }
  }
};

/**
 * Google 로그아웃
 */
export const logoutGoogle = async () => {
  try {
    await GoogleSignin.signOut();
  } catch (error) {
    console.error('Google logout error:', error);
  }
};

// ============================================
// Apple Sign-In (iOS only)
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
    console.error('Apple Sign-In check error:', error);
    return false;
  }
};

/**
 * Apple 로그인 실행 (iOS 13+ only)
 */
export const loginWithApple = async (): Promise<AppleLoginResult> => {
  if (Platform.OS !== 'ios') {
    throw new Error('Apple Sign-In is only available on iOS');
  }

  try {
    // Apple 로그인 요청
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
    console.error('Apple login error:', error);

    if (error.code === 'ERR_CANCELED') {
      throw new Error('Apple login cancelled');
    } else {
      throw new Error(error.message || 'Apple login failed');
    }
  }
};

// ============================================
// Initialize all social logins
// ============================================

/**
 * 모든 소셜 로그인 SDK 초기화
 */
export const initializeSocialLogins = async () => {
  try {
    await initKakaoLogin();
    initGoogleSignIn();

    // Apple Sign-In은 iOS에서만 초기화
    if (Platform.OS === 'ios') {
      const isAvailable = await isAppleSignInAvailable();
      console.log('Apple Sign-In available:', isAvailable);
    }

    console.log('All social login SDKs initialized');
  } catch (error) {
    console.error('Social login initialization error:', error);
  }
};
