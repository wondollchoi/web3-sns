/**
 * IA 1.2.2 - SMS 인증 화면
 * 휴대폰 번호 입력 및 인증번호 확인
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigation/RootNavigator';
import * as api from '../../services/api';

type Props = NativeStackScreenProps<AuthStackParamList, 'SMSVerification'>;

export default function SMSVerificationScreen({ navigation, route }: Props) {
  const { phoneNumber: initialPhoneNumber, marketingAgreed } = route.params || {};
  const [phoneNumber, setPhoneNumber] = useState(initialPhoneNumber || '');
  const [verificationCode, setVerificationCode] = useState('');
  const [isCodeSent, setIsCodeSent] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [timeLeft, setTimeLeft] = useState(300); // 5분
  const [canResend, setCanResend] = useState(false);

  // 타이머
  useEffect(() => {
    if (!isCodeSent || timeLeft === 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setCanResend(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isCodeSent, timeLeft]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatPhoneNumber = (text: string) => {
    // 숫자만 추출
    const numbers = text.replace(/[^\d]/g, '');

    // 010-XXXX-XXXX 형식으로 포맷
    if (numbers.length <= 3) {
      return numbers;
    } else if (numbers.length <= 7) {
      return `${numbers.slice(0, 3)}-${numbers.slice(3)}`;
    } else {
      return `${numbers.slice(0, 3)}-${numbers.slice(3, 7)}-${numbers.slice(7, 11)}`;
    }
  };

  const handleSendCode = async () => {
    if (!phoneNumber || phoneNumber.length < 13) {
      Alert.alert('입력 오류', '올바른 휴대폰 번호를 입력해주세요.');
      return;
    }

    setIsSending(true);
    try {
      const response = await api.sendSMS(phoneNumber);
      setIsCodeSent(true);
      setTimeLeft(300);
      setCanResend(false);
      Alert.alert('인증번호 발송', response.message);

      // 개발 환경에서는 인증번호를 표시
      if (__DEV__ && response.code) {
        console.log('인증번호:', response.code);
        Alert.alert('개발 모드', `인증번호: ${response.code}`);
      }
    } catch (error: any) {
      Alert.alert(
        '발송 실패',
        error.response?.data?.error || 'SMS 발송에 실패했습니다.'
      );
    } finally {
      setIsSending(false);
    }
  };

  const handleVerify = async () => {
    if (verificationCode.length !== 6) {
      Alert.alert('입력 오류', '6자리 인증번호를 입력해주세요.');
      return;
    }

    setIsVerifying(true);
    try {
      await api.verifySMS(phoneNumber, verificationCode);
      Alert.alert('인증 완료', '휴대폰 인증이 완료되었습니다.', [
        {
          text: '확인',
          onPress: () => {
            // 회원가입 화면으로 phone verified 정보 전달
            navigation.navigate('Register', {
              phoneNumber: phoneNumber,
              phoneVerified: true,
              marketingAgreed: marketingAgreed,
            });
          },
        },
      ]);
    } catch (error: any) {
      Alert.alert(
        '인증 실패',
        error.response?.data?.error || '인증번호가 올바르지 않습니다.'
      );
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>휴대폰 인증</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>휴대폰 번호를{'\n'}인증해주세요</Text>

        {/* 휴대폰 번호 입력 */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>휴대폰 번호</Text>
          <View style={styles.phoneInputRow}>
            <TextInput
              style={styles.phoneInput}
              placeholder="010-0000-0000"
              placeholderTextColor="#666"
              value={phoneNumber}
              onChangeText={(text) => setPhoneNumber(formatPhoneNumber(text))}
              keyboardType="phone-pad"
              maxLength={13}
              editable={!isCodeSent}
            />
            <TouchableOpacity
              style={[
                styles.sendButton,
                (isSending || (isCodeSent && !canResend)) && styles.sendButtonDisabled,
              ]}
              onPress={handleSendCode}
              disabled={isSending || (isCodeSent && !canResend)}
            >
              {isSending ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Text style={styles.sendButtonText}>
                  {isCodeSent ? '재전송' : '인증번호 발송'}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* 인증번호 입력 */}
        {isCodeSent && (
          <View style={styles.inputGroup}>
            <View style={styles.labelRow}>
              <Text style={styles.label}>인증번호</Text>
              <Text style={[styles.timer, timeLeft === 0 && styles.timerExpired]}>
                {formatTime(timeLeft)}
              </Text>
            </View>
            <TextInput
              style={styles.codeInput}
              placeholder="6자리 인증번호"
              placeholderTextColor="#666"
              value={verificationCode}
              onChangeText={setVerificationCode}
              keyboardType="number-pad"
              maxLength={6}
            />
            {timeLeft === 0 && (
              <Text style={styles.expiredText}>
                인증번호가 만료되었습니다. 재전송해주세요.
              </Text>
            )}
          </View>
        )}
      </View>

      {/* 인증하기 버튼 */}
      {isCodeSent && (
        <View style={styles.footer}>
          <TouchableOpacity
            style={[
              styles.verifyButton,
              (isVerifying || verificationCode.length !== 6 || timeLeft === 0) &&
                styles.verifyButtonDisabled,
            ]}
            onPress={handleVerify}
            disabled={isVerifying || verificationCode.length !== 6 || timeLeft === 0}
          >
            {isVerifying ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.verifyButtonText}>인증하기</Text>
            )}
          </TouchableOpacity>
        </View>
      )}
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
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 32,
    marginBottom: 40,
    lineHeight: 34,
  },
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    color: '#999',
    marginBottom: 8,
    fontWeight: '500',
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  timer: {
    fontSize: 14,
    color: '#8B5CF6',
    fontWeight: '600',
  },
  timerExpired: {
    color: '#EF4444',
  },
  phoneInputRow: {
    flexDirection: 'row',
    gap: 8,
  },
  phoneInput: {
    flex: 1,
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#fff',
    borderWidth: 1,
    borderColor: '#333',
  },
  sendButton: {
    backgroundColor: '#8B5CF6',
    borderRadius: 12,
    paddingHorizontal: 16,
    justifyContent: 'center',
    minWidth: 100,
  },
  sendButtonDisabled: {
    backgroundColor: '#333',
  },
  sendButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  codeInput: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#fff',
    borderWidth: 1,
    borderColor: '#333',
    letterSpacing: 4,
    textAlign: 'center',
    fontWeight: '600',
  },
  expiredText: {
    color: '#EF4444',
    fontSize: 13,
    marginTop: 8,
  },
  footer: {
    padding: 24,
    paddingBottom: 32,
  },
  verifyButton: {
    backgroundColor: '#8B5CF6',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  verifyButtonDisabled: {
    backgroundColor: '#333',
  },
  verifyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
