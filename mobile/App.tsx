/**
 * WDB Mobile App
 * Phase 1: 소셜 로그인 + 이메일/비밀번호 인증
 */

import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from './src/contexts/AuthContext';
import { RootNavigator } from './src/navigation/RootNavigator';
import { initializeSocialLogins } from './src/services/socialLogin';

export default function App() {
  useEffect(() => {
    // 소셜 로그인 SDK 초기화
    initializeSocialLogins();
  }, []);

  return (
    <AuthProvider>
      <StatusBar style="light" />
      <RootNavigator />
    </AuthProvider>
  );
}
