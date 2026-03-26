/**
 * Authentication Context
 * 사용자 인증 상태 관리
 */

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as api from '../services/api';

interface User {
  id: string;
  nickname: string;
  displayName: string;
  email: string;
  profileImage?: string;
  streetDanceStyles: string[];
  battleWins: number;
  pointsBalance: number;
}

interface SocialLoginData {
  code?: string;
  state?: string;
  identityToken?: string;
  authorizationCode?: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: api.RegisterData) => Promise<void>;
  loginWithSocial: (provider: 'kakao' | 'naver' | 'google' | 'apple', data: SocialLoginData) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // 앱 시작 시 토큰 확인
  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const token = await AsyncStorage.getItem('auth_token');
      if (token) {
        // TODO: 토큰으로 사용자 정보 조회
        // const userData = await api.getCurrentUser();
        // setUser(userData);
      }
    } catch (error) {
      console.error('Auth status check failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    try {
      const response = await api.login({ email, password });
      setUser(response.user);
    } catch (error) {
      throw error;
    }
  };

  const register = async (data: api.RegisterData) => {
    try {
      const response = await api.register(data);
      setUser(response.user);
    } catch (error) {
      throw error;
    }
  };

  const loginWithSocial = async (
    provider: 'kakao' | 'naver' | 'google' | 'apple',
    data: SocialLoginData
  ) => {
    try {
      const response = await api.loginWithSocial(provider, data);
      await AsyncStorage.setItem('auth_token', response.token);
      setUser(response.user);
    } catch (error) {
      throw error;
    }
  };

  const logout = async () => {
    try {
      await api.logout();
      setUser(null);
    } catch (error) {
      throw error;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        register,
        loginWithSocial,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
