/**
 * 🔐 인증 상태 관리 시스템
 * 
 * 지갑 기반 로그인/로그아웃 상태 관리:
 * - 로그인 상태 유지
 * - 사용자 프로필 캐싱
 * - 자동 로그인 복원
 * - 로그아웃 처리
 */

import { UserProfile, getUserProfile, updateUserProfile } from './user-system';

// 🔑 인증 상태 타입
export interface AuthState {
  isLoggedIn: boolean;
  user: UserProfile | null;
  walletAddress: string | null;
  loginTime: Date | null;
  lastActivity: Date | null;
}

// 📱 로컬 스토리지 키
const AUTH_STORAGE_KEY = 'web3sns_auth';
const USER_PROFILE_KEY = 'web3sns_user_profile';

// 🎯 전역 인증 상태
let authState: AuthState = {
  isLoggedIn: false,
  user: null,
  walletAddress: null,
  loginTime: null,
  lastActivity: null
};

// 📡 상태 변경 리스너들
const authListeners: Array<(state: AuthState) => void> = [];

/**
 * 🔔 인증 상태 변경 알림
 */
export function onAuthStateChange(callback: (state: AuthState) => void): () => void {
  authListeners.push(callback);
  
  // 즉시 현재 상태 전달
  callback(authState);
  
  // 구독 해제 함수 반환
  return () => {
    const index = authListeners.indexOf(callback);
    if (index > -1) {
      authListeners.splice(index, 1);
    }
  };
}

/**
 * 📢 상태 변경 알림 발송
 */
function notifyAuthStateChange() {
  authListeners.forEach(callback => callback(authState));
}

/**
 * 💾 로컬 스토리지에 인증 상태 저장
 */
function saveAuthToStorage() {
  if (typeof window === 'undefined') return;
  
  try {
    const authData = {
      isLoggedIn: authState.isLoggedIn,
      walletAddress: authState.walletAddress,
      loginTime: authState.loginTime?.toISOString(),
      lastActivity: authState.lastActivity?.toISOString()
    };
    
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authData));
    
    if (authState.user) {
      localStorage.setItem(USER_PROFILE_KEY, JSON.stringify(authState.user));
    }
  } catch (error) {
    console.error('❌ Error saving auth to storage:', error);
  }
}

/**
 * 📖 로컬 스토리지에서 인증 상태 복원
 */
function loadAuthFromStorage(): boolean {
  if (typeof window === 'undefined') return false;
  
  try {
    const authData = localStorage.getItem(AUTH_STORAGE_KEY);
    const userData = localStorage.getItem(USER_PROFILE_KEY);
    
    if (!authData) return false;
    
    const parsed = JSON.parse(authData);
    
    // 세션 만료 체크 (24시간)
    const loginTime = parsed.loginTime ? new Date(parsed.loginTime) : null;
    const now = new Date();
    const hoursSinceLogin = loginTime ? (now.getTime() - loginTime.getTime()) / (1000 * 60 * 60) : 0;
    
    if (hoursSinceLogin > 24) {
      console.log('🕐 Session expired, clearing auth');
      clearAuth();
      return false;
    }
    
    authState = {
      isLoggedIn: parsed.isLoggedIn || false,
      user: userData ? JSON.parse(userData) : null,
      walletAddress: parsed.walletAddress,
      loginTime: loginTime,
      lastActivity: parsed.lastActivity ? new Date(parsed.lastActivity) : null
    };
    
    return authState.isLoggedIn;
    
  } catch (error) {
    console.error('❌ Error loading auth from storage:', error);
    return false;
  }
}

/**
 * 🚪 로그인 처리 (지갑 서명 기반)
 */
export async function login(walletAddress: string, signMessage: (message: string) => Promise<string>): Promise<boolean> {
  try {
    console.log('🔐 Logging in with wallet signature:', walletAddress);

    if (!walletAddress || walletAddress.length !== 42 || !walletAddress.startsWith('0x')) {
      console.error('❌ Invalid wallet address format');
      return false;
    }

    // 1️⃣ 백엔드에서 챌린지 nonce 요청
    console.log('🎲 Requesting challenge from backend...');
    const challengeRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/auth/challenge`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ walletAddress })
    });

    if (!challengeRes.ok) {
      console.error('❌ Failed to get challenge');
      return false;
    }

    const { message } = await challengeRes.json();
    console.log('📝 Challenge message:', message);

    // 2️⃣ 사용자에게 서명 요청
    console.log('✍️ Requesting wallet signature...');
    const signature = await signMessage(message);
    console.log('✅ Signature received:', signature.substring(0, 20) + '...');

    // 3️⃣ 서명 검증 및 JWT 토큰 발급
    console.log('🔍 Verifying signature with backend...');
    const verifyRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/auth/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        walletAddress,
        signature,
        message
      })
    });

    if (!verifyRes.ok) {
      console.error('❌ Signature verification failed');
      return false;
    }

    const { token } = await verifyRes.json();
    console.log('🎫 JWT token received');

    // 4️⃣ 사용자 프로필 조회/생성
    console.log('👤 Fetching user profile...');
    const user = await getUserProfile(walletAddress);

    if (!user) {
      console.error('❌ Failed to get user profile');
      return false;
    }

    // 5️⃣ 인증 상태 업데이트
    authState = {
      isLoggedIn: true,
      user,
      walletAddress: walletAddress.toLowerCase(),
      loginTime: new Date(),
      lastActivity: new Date()
    };

    // 6️⃣ JWT 토큰과 인증 상태 저장
    saveAuthToStorage();
    if (typeof window !== 'undefined') {
      localStorage.setItem('web3-sns-jwt', token);
      localStorage.removeItem('web3-sns-logout-flag');
    }

    notifyAuthStateChange();

    console.log('✅ Login successful with wallet signature:', user.nickname);
    return true;

  } catch (error) {
    console.error('❌ Login failed:', error);
    return false;
  }
}

/**
 * 🚪 로그아웃 처리
 */
export function logout(): void {
  console.log('🚪 Logging out');

  // 인증 상태 초기화
  authState = {
    isLoggedIn: false,
    user: null,
    walletAddress: null,
    loginTime: null,
    lastActivity: null
  };

  // 로컬 스토리지 완전 정리 (JWT 토큰 포함)
  if (typeof window !== 'undefined') {
    localStorage.setItem('web3-sns-logout-flag', 'true');
    localStorage.removeItem(AUTH_STORAGE_KEY);
    localStorage.removeItem(USER_PROFILE_KEY);
    localStorage.removeItem('web3-sns-jwt');

    // 모든 관련 키 제거
    const keysToRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && (key.startsWith('web3-sns-') || key.includes('auth') || key.includes('user')) && key !== 'web3-sns-logout-flag') {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach(key => localStorage.removeItem(key));

    console.log('🧹 Cleared all auth-related data including JWT');
  }

  notifyAuthStateChange();
  console.log('✅ Logout successful');
}

/**
 * 🔄 자동 로그인 복원
 */
export async function restoreAuth(): Promise<boolean> {
  try {
    console.log('🔄 Attempting to restore auth...');
    
    const wasLoggedIn = loadAuthFromStorage();
    
    if (!wasLoggedIn || !authState.walletAddress) {
      console.log('❌ No valid auth data found in storage');
      return false;
    }
    
    // 명시적 로그아웃 체크 (로그아웃 후 자동 복원 방지)
    if (typeof window !== 'undefined') {
      const logoutFlag = localStorage.getItem('web3-sns-logout-flag');
      if (logoutFlag) {
        console.log('🚪 Logout flag detected, skipping auto-restore');
        localStorage.removeItem('web3-sns-logout-flag');
        return false;
      }
    }
    
    console.log('🔍 Fetching user profile for:', authState.walletAddress);
    
    // 프로필 최신화
    const user = await getUserProfile(authState.walletAddress);
    
    if (!user) {
      console.log('❌ User profile not found, logging out');
      logout();
      return false;
    }
    
    // 사용자 정보 업데이트
    authState.user = user;
    authState.lastActivity = new Date();
    
    // 상태 저장 및 알림
    saveAuthToStorage();
    notifyAuthStateChange();
    
    console.log('✅ Auth restored for:', user.nickname);
    return true;
    
  } catch (error) {
    console.error('❌ Auth restore failed:', error);
    logout();
    return false;
  }
}

/**
 * 🔄 사용자 프로필 업데이트
 */
export async function updateUser(userUpdates: Partial<UserProfile>): Promise<boolean> {
  if (!authState.isLoggedIn || !authState.walletAddress) {
    console.error('❌ Not logged in');
    return false;
  }
  
  try {
    const success = await updateUserProfile(authState.walletAddress, userUpdates);
    
    if (success) {
      // 로컬 상태 업데이트
      if (authState.user) {
        authState.user = { ...authState.user, ...userUpdates };
        authState.lastActivity = new Date();
        
        saveAuthToStorage();
        notifyAuthStateChange();
      }
    }
    
    return success;
    
  } catch (error) {
    console.error('❌ User update failed:', error);
    return false;
  }
}

/**
 * 🔄 활동 시간 업데이트
 */
export function updateActivity(): void {
  if (authState.isLoggedIn) {
    authState.lastActivity = new Date();
    saveAuthToStorage();
  }
}

/**
 * 🧹 인증 상태 정리
 */
function clearAuth(): void {
  authState = {
    isLoggedIn: false,
    user: null,
    walletAddress: null,
    loginTime: null,
    lastActivity: null
  };
  
  if (typeof window !== 'undefined') {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    localStorage.removeItem(USER_PROFILE_KEY);
  }
}

/**
 * 📊 현재 인증 상태 조회
 */
export function getAuthState(): AuthState {
  return { ...authState };
}

/**
 * 🔍 로그인 여부 확인
 */
export function isLoggedIn(): boolean {
  return authState.isLoggedIn;
}

/**
 * 👤 현재 사용자 조회
 */
export function getCurrentUser(): UserProfile | null {
  return authState.user;
}

/**
 * 🏠 지갑 주소 조회
 */
export function getWalletAddress(): string | null {
  return authState.walletAddress;
}

/**
 * ⏰ 세션 만료 체크
 */
export function isSessionExpired(): boolean {
  if (!authState.loginTime) return true;
  
  const now = new Date();
  const hoursSinceLogin = (now.getTime() - authState.loginTime.getTime()) / (1000 * 60 * 60);
  
  return hoursSinceLogin > 24; // 24시간 후 만료
}

/**
 * 🔄 세션 연장
 */
export function extendSession(): void {
  if (authState.isLoggedIn) {
    authState.loginTime = new Date();
    authState.lastActivity = new Date();
    saveAuthToStorage();
  }
}

/**
 * 🎯 사용법 예시:
 * 
 * // 로그인
 * const success = await login('0x...');
 * 
 * // 로그아웃
 * logout();
 * 
 * // 상태 구독
 * const unsubscribe = onAuthStateChange((state) => {
 *   console.log('Auth state changed:', state);
 * });
 * 
 * // 현재 사용자 조회
 * const user = getCurrentUser();
 * 
 * // 자동 로그인 복원 (앱 시작 시)
 * await restoreAuth();
 */

