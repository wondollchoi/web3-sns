/**
 * Root Navigator
 * 앱의 메인 네비게이션 구조
 */

import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../contexts/AuthContext';

// Onboarding
import OnboardingScreen from '../screens/onboarding/OnboardingScreen';

// Auth Screens
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import TermsScreen from '../screens/auth/TermsScreen';
import SMSVerificationScreen from '../screens/auth/SMSVerificationScreen';

// Main Screens
import MainNavigator from './MainNavigator';
import WalletScreen from '../screens/wallet/WalletScreen';
import WithdrawScreen from '../screens/wallet/WithdrawScreen';

export type AuthStackParamList = {
  Onboarding: undefined;
  Login: undefined;
  Register: {
    marketingAgreed?: boolean;
    phoneNumber?: string;
    phoneVerified?: boolean;
  } | undefined;
  Terms: undefined;
  SMSVerification: {
    phoneNumber?: string;
    marketingAgreed?: boolean;
  };
};

export type AppStackParamList = {
  MainTabs: undefined;
  Wallet: undefined;
  Withdraw: undefined;
};

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const AppStack = createNativeStackNavigator<AppStackParamList>();

const ONBOARDING_KEY = '@wdb_onboarding_completed';

const AuthNavigator = () => {
  const [onboardingCompleted, setOnboardingCompleted] = useState<boolean | null>(
    null
  );

  useEffect(() => {
    checkOnboarding();
  }, []);

  const checkOnboarding = async () => {
    try {
      const completed = await AsyncStorage.getItem(ONBOARDING_KEY);
      setOnboardingCompleted(completed === 'true');
    } catch (error) {
      console.error('Failed to check onboarding status:', error);
      setOnboardingCompleted(false);
    }
  };

  const handleOnboardingComplete = async () => {
    try {
      await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
      setOnboardingCompleted(true);
    } catch (error) {
      console.error('Failed to save onboarding status:', error);
    }
  };

  if (onboardingCompleted === null) {
    return null; // Loading
  }

  return (
    <AuthStack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}
      initialRouteName={onboardingCompleted ? 'Login' : 'Onboarding'}
    >
      {!onboardingCompleted && (
        <AuthStack.Screen name="Onboarding">
          {(props) => (
            <OnboardingScreen
              {...props}
              onComplete={handleOnboardingComplete}
            />
          )}
        </AuthStack.Screen>
      )}
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Register" component={RegisterScreen} />
      <AuthStack.Screen name="Terms" component={TermsScreen} />
      <AuthStack.Screen name="SMSVerification" component={SMSVerificationScreen} />
    </AuthStack.Navigator>
  );
};

const AppNavigator = () => {
  return (
    <AppStack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}
    >
      <AppStack.Screen name="MainTabs" component={MainNavigator} />
      <AppStack.Screen name="Wallet" component={WalletScreen} />
      <AppStack.Screen name="Withdraw" component={WithdrawScreen} />
    </AppStack.Navigator>
  );
};

export const RootNavigator = () => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return null; // TODO: Add loading screen
  }

  return (
    <NavigationContainer>
      {isAuthenticated ? <AppNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
};
