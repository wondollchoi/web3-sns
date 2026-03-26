/**
 * WDB Mobile App
 * Phase 0.5: Weekly Dance Battle MVP
 */

import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from './src/contexts/AuthContext';
import { QueryProvider } from './src/providers/QueryProvider';
import { RootNavigator } from './src/navigation/RootNavigator';
import { initializeSocialLogins } from './src/services/socialLogin';

export default function App() {
  useEffect(() => {
    // 소셜 로그인 SDK 초기화
    initializeSocialLogins();
  }, []);

  return (
    <QueryProvider>
      <AuthProvider>
        <StatusBar style="light" />
        <RootNavigator />
      </AuthProvider>
    </QueryProvider>
  );
}
