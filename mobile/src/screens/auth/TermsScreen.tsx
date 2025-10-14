/**
 * IA 1.2.1 - 이용약관 동의 화면
 * 회원가입 플로우의 첫 단계
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigation/RootNavigator';

type Props = NativeStackScreenProps<AuthStackParamList, 'Terms'>;

export default function TermsScreen({ navigation }: Props) {
  const [allAgreed, setAllAgreed] = useState(false);
  const [termsAgreed, setTermsAgreed] = useState(false);
  const [privacyAgreed, setPrivacyAgreed] = useState(false);
  const [marketingAgreed, setMarketingAgreed] = useState(false);

  const handleAllAgree = () => {
    const newValue = !allAgreed;
    setAllAgreed(newValue);
    setTermsAgreed(newValue);
    setPrivacyAgreed(newValue);
    setMarketingAgreed(newValue);
  };

  const handleTermsAgree = () => {
    const newValue = !termsAgreed;
    setTermsAgreed(newValue);
    updateAllAgreed(newValue, privacyAgreed, marketingAgreed);
  };

  const handlePrivacyAgree = () => {
    const newValue = !privacyAgreed;
    setPrivacyAgreed(newValue);
    updateAllAgreed(termsAgreed, newValue, marketingAgreed);
  };

  const handleMarketingAgree = () => {
    const newValue = !marketingAgreed;
    setMarketingAgreed(newValue);
    updateAllAgreed(termsAgreed, privacyAgreed, newValue);
  };

  const updateAllAgreed = (terms: boolean, privacy: boolean, marketing: boolean) => {
    setAllAgreed(terms && privacy && marketing);
  };

  const canProceed = termsAgreed && privacyAgreed;

  const handleNext = () => {
    navigation.navigate('Register', {
      marketingAgreed: marketingAgreed,
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>약관 동의</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content}>
        <Text style={styles.title}>WDB 서비스{'\n'}이용약관에 동의해주세요</Text>

        {/* 전체 동의 */}
        <TouchableOpacity style={styles.allAgreeBox} onPress={handleAllAgree}>
          <View style={styles.checkboxRow}>
            <View style={[styles.checkbox, allAgreed && styles.checkboxChecked]}>
              {allAgreed && <Text style={styles.checkmark}>✓</Text>}
            </View>
            <Text style={styles.allAgreeText}>전체 동의하기</Text>
          </View>
        </TouchableOpacity>

        {/* 개별 약관 */}
        <View style={styles.termsContainer}>
          {/* 이용약관 (필수) */}
          <TouchableOpacity style={styles.termRow} onPress={handleTermsAgree}>
            <View style={styles.checkboxRow}>
              <View style={[styles.checkbox, termsAgreed && styles.checkboxChecked]}>
                {termsAgreed && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <Text style={styles.termText}>
                <Text style={styles.required}>[필수]</Text> 이용약관
              </Text>
            </View>
            <Text style={styles.viewDetail}>보기 →</Text>
          </TouchableOpacity>

          {/* 개인정보 처리방침 (필수) */}
          <TouchableOpacity style={styles.termRow} onPress={handlePrivacyAgree}>
            <View style={styles.checkboxRow}>
              <View style={[styles.checkbox, privacyAgreed && styles.checkboxChecked]}>
                {privacyAgreed && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <Text style={styles.termText}>
                <Text style={styles.required}>[필수]</Text> 개인정보 처리방침
              </Text>
            </View>
            <Text style={styles.viewDetail}>보기 →</Text>
          </TouchableOpacity>

          {/* 마케팅 수신 (선택) */}
          <TouchableOpacity style={styles.termRow} onPress={handleMarketingAgree}>
            <View style={styles.checkboxRow}>
              <View style={[styles.checkbox, marketingAgreed && styles.checkboxChecked]}>
                {marketingAgreed && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <Text style={styles.termText}>
                <Text style={styles.optional}>[선택]</Text> 마케팅 정보 수신 동의
              </Text>
            </View>
            <Text style={styles.viewDetail}>보기 →</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* 다음 버튼 */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.nextButton, !canProceed && styles.nextButtonDisabled]}
          onPress={handleNext}
          disabled={!canProceed}
        >
          <Text style={styles.nextButtonText}>다음</Text>
        </TouchableOpacity>
      </View>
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
    marginBottom: 32,
    lineHeight: 34,
  },
  allAgreeBox: {
    backgroundColor: '#8B5CF6',
    borderRadius: 12,
    padding: 20,
    marginBottom: 24,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#666',
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#fff',
    borderColor: '#fff',
  },
  checkmark: {
    color: '#8B5CF6',
    fontSize: 16,
    fontWeight: 'bold',
  },
  allAgreeText: {
    fontSize: 17,
    fontWeight: '600',
    color: '#fff',
  },
  termsContainer: {
    gap: 16,
  },
  termRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  termText: {
    fontSize: 15,
    color: '#fff',
  },
  required: {
    color: '#8B5CF6',
    fontWeight: '600',
  },
  optional: {
    color: '#666',
    fontWeight: '600',
  },
  viewDetail: {
    fontSize: 14,
    color: '#666',
  },
  footer: {
    padding: 24,
    paddingBottom: 32,
  },
  nextButton: {
    backgroundColor: '#8B5CF6',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  nextButtonDisabled: {
    backgroundColor: '#333',
  },
  nextButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
