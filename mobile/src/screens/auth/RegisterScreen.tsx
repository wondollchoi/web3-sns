/**
 * IA 1.2.3 - 회원가입 폼 화면
 * 사용자 정보 입력 및 계정 생성
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigation/RootNavigator';
import { useAuth } from '../../contexts/AuthContext';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export default function RegisterScreen({ navigation, route }: Props) {
  const { register } = useAuth();
  const {
    marketingAgreed: initialMarketingAgreed,
    phoneNumber: initialPhoneNumber,
    phoneVerified: initialPhoneVerified,
  } = route.params || {};

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [nickname, setNickname] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState(initialPhoneNumber || '');
  const [phoneVerified, setPhoneVerified] = useState(initialPhoneVerified || false);
  const [marketingAgreed, setMarketingAgreed] = useState(initialMarketingAgreed || false);
  const [isLoading, setIsLoading] = useState(false);

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePassword = (password: string) => {
    // 최소 8자, 영문+숫자 조합
    return password.length >= 8 && /[A-Za-z]/.test(password) && /\d/.test(password);
  };

  const handleRegister = async () => {
    // 유효성 검사
    if (!email || !password || !nickname) {
      Alert.alert('입력 오류', '모든 필수 항목을 입력해주세요.');
      return;
    }

    if (!validateEmail(email)) {
      Alert.alert('입력 오류', '올바른 이메일 형식을 입력해주세요.');
      return;
    }

    if (!validatePassword(password)) {
      Alert.alert(
        '입력 오류',
        '비밀번호는 최소 8자 이상, 영문과 숫자를 포함해야 합니다.'
      );
      return;
    }

    if (password !== passwordConfirm) {
      Alert.alert('입력 오류', '비밀번호가 일치하지 않습니다.');
      return;
    }

    setIsLoading(true);
    try {
      await register({
        email,
        password,
        nickname,
        displayName: displayName || nickname,
        phoneNumber: phoneNumber || undefined,
        phoneVerified: phoneVerified,
        termsAgreed: true, // Terms 화면에서 이미 동의함
        privacyAgreed: true,
        marketingAgreed: marketingAgreed,
      });
      // 회원가입 성공 시 AuthContext가 자동으로 MainNavigator로 전환
      Alert.alert('회원가입 완료', '환영합니다! 🎉');
    } catch (error: any) {
      console.error('Registration error:', error);
      const errorMessage = error.response?.data?.error || '회원가입에 실패했습니다.';
      Alert.alert('회원가입 실패', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSMSVerification = () => {
    navigation.navigate('SMSVerification', {
      phoneNumber: phoneNumber,
      marketingAgreed: marketingAgreed,
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>회원가입</Text>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          style={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.title}>계정 정보를{'\n'}입력해주세요</Text>

          {/* 이메일 */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              이메일 <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={styles.input}
              placeholder="example@email.com"
              placeholderTextColor="#666"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          {/* 비밀번호 */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              비밀번호 <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={styles.input}
              placeholder="최소 8자, 영문+숫자 조합"
              placeholderTextColor="#666"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
            />
            <Text style={styles.hint}>영문, 숫자를 포함하여 8자 이상 입력해주세요</Text>
          </View>

          {/* 비밀번호 확인 */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              비밀번호 확인 <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={styles.input}
              placeholder="비밀번호 재입력"
              placeholderTextColor="#666"
              value={passwordConfirm}
              onChangeText={setPasswordConfirm}
              secureTextEntry
              autoCapitalize="none"
            />
          </View>

          {/* 닉네임 */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              닉네임 <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={styles.input}
              placeholder="다른 사용자에게 표시될 이름"
              placeholderTextColor="#666"
              value={nickname}
              onChangeText={setNickname}
              maxLength={20}
              autoCapitalize="none"
            />
            <Text style={styles.hint}>
              {nickname.length}/20 · 2자 이상, 특수문자 제외
            </Text>
          </View>

          {/* 표시 이름 (선택) */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>표시 이름 (선택)</Text>
            <TextInput
              style={styles.input}
              placeholder="프로필에 표시될 이름"
              placeholderTextColor="#666"
              value={displayName}
              onChangeText={setDisplayName}
              maxLength={30}
            />
            <Text style={styles.hint}>미입력 시 닉네임과 동일하게 설정됩니다</Text>
          </View>

          {/* 휴대폰 인증 (선택) */}
          {phoneVerified ? (
            <View style={[styles.optionalButton, styles.optionalButtonVerified]}>
              <Text style={[styles.optionalButtonText, { color: '#10B981' }]}>
                ✅ 휴대폰 인증 완료
              </Text>
              <Text style={styles.verifiedPhoneNumber}>{phoneNumber}</Text>
            </View>
          ) : (
            <TouchableOpacity style={styles.optionalButton} onPress={handleSMSVerification}>
              <Text style={styles.optionalButtonText}>📱 휴대폰 인증하기 (선택)</Text>
              <Text style={styles.optionalButtonArrow}>→</Text>
            </TouchableOpacity>
          )}

          <Text style={styles.infoText}>
            • 휴대폰 인증 시 계정 보안이 강화되고, 비밀번호 찾기 등의 기능을 이용할 수 있습니다.
          </Text>
        </ScrollView>

        {/* 회원가입 버튼 */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.registerButton, isLoading && styles.registerButtonDisabled]}
            onPress={handleRegister}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.registerButtonText}>회원가입 완료</Text>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1a1a1a',
  },
  backButton: {
    fontSize: 28,
    color: '#fff',
    width: 40,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 24,
    marginBottom: 32,
    lineHeight: 34,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    color: '#999',
    marginBottom: 8,
    fontWeight: '500',
  },
  required: {
    color: '#EF4444',
  },
  input: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#fff',
    borderWidth: 1,
    borderColor: '#333',
  },
  hint: {
    fontSize: 12,
    color: '#666',
    marginTop: 6,
  },
  optionalButton: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#333',
    marginBottom: 12,
  },
  optionalButtonVerified: {
    backgroundColor: '#0d4e3c',
    borderColor: '#10B981',
  },
  verifiedPhoneNumber: {
    fontSize: 13,
    color: '#10B981',
    fontWeight: '600',
  },
  optionalButtonText: {
    fontSize: 15,
    color: '#fff',
    fontWeight: '500',
  },
  optionalButtonArrow: {
    fontSize: 18,
    color: '#666',
  },
  infoText: {
    fontSize: 12,
    color: '#666',
    lineHeight: 18,
    marginBottom: 24,
  },
  footer: {
    padding: 24,
    paddingBottom: 32,
  },
  registerButton: {
    backgroundColor: '#8B5CF6',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  registerButtonDisabled: {
    backgroundColor: '#333',
  },
  registerButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
