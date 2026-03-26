/**
 * API Client for WDB Backend
 */

import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Backend API URL
const API_BASE_URL = __DEV__
  ? 'http://localhost:3001/api'
  : 'https://api.wdb.app/api'; // TODO: 프로덕션 URL로 변경

// Axios instance 생성
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: JWT 토큰 자동 추가
apiClient.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: 에러 처리
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // 인증 실패 시 토큰 삭제
      await AsyncStorage.removeItem('auth_token');
      // TODO: 로그인 화면으로 이동
    }
    return Promise.reject(error);
  }
);

// ============================================
// Authentication APIs
// ============================================

export interface RegisterData {
  email: string;
  password: string;
  nickname: string;
  displayName?: string;
  phoneNumber?: string;
  phoneVerified?: boolean;
  termsAgreed: boolean;
  privacyAgreed: boolean;
  marketingAgreed?: boolean;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: {
    id: string;
    nickname: string;
    displayName: string;
    email: string;
    profileImage?: string;
    streetDanceStyles: string[];
    battleWins: number;
    pointsBalance: number;
  };
  isNewUser: boolean;
}

/**
 * 이메일/비밀번호 회원가입
 */
export const register = async (data: RegisterData): Promise<AuthResponse> => {
  const response = await apiClient.post<AuthResponse>('/auth/social/register', data);

  // 토큰 저장
  await AsyncStorage.setItem('auth_token', response.data.token);

  return response.data;
};

/**
 * 이메일/비밀번호 로그인
 */
export const login = async (data: LoginData): Promise<AuthResponse> => {
  const response = await apiClient.post<AuthResponse>('/auth/social/login', data);

  // 토큰 저장
  await AsyncStorage.setItem('auth_token', response.data.token);

  return response.data;
};

/**
 * 소셜 로그인 (Kakao, Naver, Google, Apple)
 */
export interface SocialLoginData {
  code?: string;
  state?: string;
  identityToken?: string;
  authorizationCode?: string;
}

export const loginWithSocial = async (
  provider: 'kakao' | 'naver' | 'google' | 'apple',
  data: SocialLoginData
): Promise<AuthResponse> => {
  const response = await apiClient.post<AuthResponse>(`/auth/${provider}/callback`, data);

  await AsyncStorage.setItem('auth_token', response.data.token);

  return response.data;
};

/**
 * 로그아웃
 */
export const logout = async (): Promise<void> => {
  await AsyncStorage.removeItem('auth_token');
};

// ============================================
// SMS Verification APIs
// ============================================

export interface SendSMSResponse {
  success: boolean;
  message: string;
  expiresIn: number;
  code?: string; // 개발 환경에서만 반환
}

export interface VerifySMSResponse {
  success: boolean;
  message: string;
  phoneNumber: string;
}

/**
 * SMS 인증번호 발송
 */
export const sendSMS = async (phoneNumber: string): Promise<SendSMSResponse> => {
  const response = await apiClient.post<SendSMSResponse>('/sms/send', {
    phoneNumber,
  });
  return response.data;
};

/**
 * SMS 인증번호 확인
 */
export const verifySMS = async (
  phoneNumber: string,
  code: string
): Promise<VerifySMSResponse> => {
  const response = await apiClient.post<VerifySMSResponse>('/sms/verify', {
    phoneNumber,
    code,
  });
  return response.data;
};

export default apiClient;
