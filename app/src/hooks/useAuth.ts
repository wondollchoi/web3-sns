/**
 * 🔐 인증 상태 관리 React Hook
 * 
 * 컴포넌트에서 인증 상태를 쉽게 사용할 수 있는 Hook
 * - 로그인/로그아웃 상태
 * - 사용자 프로필 정보
 * - 자동 로그인 복원
 * - 상태 변경 감지
 */

import { useState, useEffect, useCallback } from 'react';
import { 
  AuthState, 
  login, 
  logout, 
  restoreAuth, 
  updateUser, 
  getAuthState, 
  isLoggedIn, 
  getCurrentUser, 
  getWalletAddress,
  onAuthStateChange 
} from '../lib/auth';
import { UserProfile } from '../lib/user-system';

/**
 * 🔐 인증 상태 관리 Hook
 */
export function useAuth() {
  const [authState, setAuthState] = useState<AuthState>(getAuthState());
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 🔄 인증 상태 변경 감지
  useEffect(() => {
    const unsubscribe = onAuthStateChange((newState) => {
      setAuthState(newState);
      setError(null);
    });

    return unsubscribe;
  }, []);

  // 🚀 앱 시작 시 자동 로그인 복원
  useEffect(() => {
    const initAuth = async () => {
      try {
        setIsLoading(true);
        await restoreAuth();
      } catch (err) {
        console.error('❌ Auth initialization failed:', err);
        setError('인증 초기화에 실패했습니다.');
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();
  }, []);

  // 🔐 로그인 함수 (지갑 서명 요청 포함)
  const handleLogin = useCallback(async (walletAddress: string, signMessage: (message: string) => Promise<string>): Promise<boolean> => {
    try {
      setError(null);
      setIsLoading(true);

      const success = await login(walletAddress, signMessage);

      if (!success) {
        setError('로그인에 실패했습니다.');
      }

      return success;
    } catch (err) {
      console.error('❌ Login error:', err);
      setError('로그인 중 오류가 발생했습니다.');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // 🚪 로그아웃 함수
  const handleLogout = useCallback(() => {
    try {
      setError(null);
      logout();
    } catch (err) {
      console.error('❌ Logout error:', err);
      setError('로그아웃 중 오류가 발생했습니다.');
    }
  }, []);

  // 👤 사용자 프로필 업데이트
  const handleUpdateUser = useCallback(async (updates: Partial<UserProfile>): Promise<boolean> => {
    try {
      setError(null);
      setIsLoading(true);
      
      const success = await updateUser(updates);
      
      if (!success) {
        setError('프로필 업데이트에 실패했습니다.');
      }
      
      return success;
    } catch (err) {
      console.error('❌ User update error:', err);
      setError('프로필 업데이트 중 오류가 발생했습니다.');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    // 상태
    isLoggedIn: authState.isLoggedIn,
    user: authState.user,
    walletAddress: authState.walletAddress,
    loginTime: authState.loginTime,
    lastActivity: authState.lastActivity,
    isLoading,
    error,
    
    // 액션
    login: handleLogin,
    logout: handleLogout,
    updateUser: handleUpdateUser,
    
    // 유틸리티
    clearError: () => setError(null)
  };
}

/**
 * 👤 현재 사용자 정보만 필요한 경우
 */
export function useUser() {
  const { user, isLoggedIn, isLoading } = useAuth();
  
  return {
    user,
    isLoggedIn,
    isLoading,
    isAdmin: user?.isAdmin || false,
    isVerified: user?.isVerified || false
  };
}

/**
 * 🔐 로그인 상태만 필요한 경우
 */
export function useLoginStatus() {
  const { isLoggedIn, isLoading } = useAuth();
  
  return {
    isLoggedIn,
    isLoading
  };
}

/**
 * 🎯 사용법 예시:
 * 
 * function LoginButton() {
 *   const { isLoggedIn, login, logout, user, isLoading } = useAuth();
 *   
 *   if (isLoading) return <div>로딩 중...</div>;
 *   
 *   if (isLoggedIn) {
 *     return (
 *       <div>
 *         <p>안녕하세요, {user?.nickname}님!</p>
 *         <button onClick={logout}>로그아웃</button>
 *       </div>
 *     );
 *   }
 *   
 *   return (
 *     <button onClick={() => login('0x...')}>
 *       로그인
 *     </button>
 *   );
 * }
 * 
 * function UserProfile() {
 *   const { user, updateUser } = useUser();
 *   
 *   const handleUpdate = async () => {
 *     await updateUser({ nickname: 'new_nickname' });
 *   };
 *   
 *   return <div>...</div>;
 * }
 */
