/**
 * Withdraw Screen - 출금 신청
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigation } from '@react-navigation/native';

const WITHDRAWAL_MINIMUM = 50000;
const WITHDRAWAL_FEE_RATE = 0.03; // 3%

export default function WithdrawScreen() {
  const { user } = useAuth();
  const navigation = useNavigation();

  const [amount, setAmount] = useState('');
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountHolder, setAccountHolder] = useState(user?.displayName || '');

  const currentBalance = user?.pointsBalance || 0;
  const withdrawAmount = parseInt(amount) || 0;
  const fee = Math.floor(withdrawAmount * WITHDRAWAL_FEE_RATE);
  const actualAmount = withdrawAmount - fee;

  const canSubmit =
    withdrawAmount >= WITHDRAWAL_MINIMUM &&
    withdrawAmount <= currentBalance &&
    bankName.trim().length > 0 &&
    accountNumber.trim().length > 0 &&
    accountHolder.trim().length > 0;

  const handleQuickAmount = (value: number) => {
    setAmount(value.toString());
  };

  const handleMaxAmount = () => {
    setAmount(currentBalance.toString());
  };

  const handleSubmit = () => {
    if (!canSubmit) return;

    Alert.alert(
      '출금 신청 확인',
      `출금 금액: ${withdrawAmount.toLocaleString()}P\n수수료: ${fee.toLocaleString()}P (3%)\n실제 입금액: ${actualAmount.toLocaleString()}원\n\n은행: ${bankName}\n계좌번호: ${accountNumber}\n예금주: ${accountHolder}\n\n출금 신청하시겠습니까?`,
      [
        { text: '취소', style: 'cancel' },
        {
          text: '신청하기',
          style: 'destructive',
          onPress: () => {
            // TODO: Implement actual withdrawal API call
            Alert.alert(
              '출금 신청 완료',
              '출금 신청이 완료되었습니다.\n영업일 기준 3-5일 내 입금됩니다.',
              [
                {
                  text: '확인',
                  onPress: () => navigation.goBack(),
                },
              ]
            );
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Ionicons name="chevron-back" size={24} color="#FFF" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>출금 신청</Text>
            <View style={{ width: 24 }} />
          </View>

          {/* Balance Info */}
          <View style={styles.balanceInfo}>
            <Text style={styles.balanceLabel}>출금 가능 포인트</Text>
            <Text style={styles.balanceValue}>
              {currentBalance.toLocaleString()} P
            </Text>
          </View>

          {/* Amount Input */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>출금 금액</Text>

            <View style={styles.amountInputContainer}>
              <TextInput
                style={styles.amountInput}
                placeholder="0"
                placeholderTextColor="#666"
                value={amount}
                onChangeText={setAmount}
                keyboardType="number-pad"
                maxLength={10}
              />
              <Text style={styles.amountUnit}>P</Text>
            </View>

            {/* Quick Amount Buttons */}
            <View style={styles.quickButtons}>
              <TouchableOpacity
                style={styles.quickButton}
                onPress={() => handleQuickAmount(50000)}
              >
                <Text style={styles.quickButtonText}>+5만</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.quickButton}
                onPress={() => handleQuickAmount(100000)}
              >
                <Text style={styles.quickButtonText}>+10만</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.quickButton}
                onPress={() => handleQuickAmount(500000)}
              >
                <Text style={styles.quickButtonText}>+50만</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.quickButton}
                onPress={handleMaxAmount}
              >
                <Text style={styles.quickButtonText}>최대</Text>
              </TouchableOpacity>
            </View>

            {/* Validation Messages */}
            {withdrawAmount > 0 && withdrawAmount < WITHDRAWAL_MINIMUM && (
              <Text style={styles.errorText}>
                ⚠️ 최소 출금 금액은 {WITHDRAWAL_MINIMUM.toLocaleString()}P
                입니다
              </Text>
            )}
            {withdrawAmount > currentBalance && (
              <Text style={styles.errorText}>
                ⚠️ 보유 포인트를 초과할 수 없습니다
              </Text>
            )}
          </View>

          {/* Fee Info */}
          {withdrawAmount >= WITHDRAWAL_MINIMUM &&
            withdrawAmount <= currentBalance && (
              <View style={styles.feeInfo}>
                <View style={styles.feeRow}>
                  <Text style={styles.feeLabel}>출금 금액</Text>
                  <Text style={styles.feeValue}>
                    {withdrawAmount.toLocaleString()}P
                  </Text>
                </View>
                <View style={styles.feeRow}>
                  <Text style={styles.feeLabel}>수수료 (3%)</Text>
                  <Text style={[styles.feeValue, styles.feeValueNegative]}>
                    -{fee.toLocaleString()}P
                  </Text>
                </View>
                <View style={[styles.feeRow, styles.feeTotalRow]}>
                  <Text style={styles.feeTotalLabel}>실제 입금액</Text>
                  <Text style={styles.feeTotalValue}>
                    {actualAmount.toLocaleString()}원
                  </Text>
                </View>
              </View>
            )}

          {/* Bank Info */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>계좌 정보</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>은행</Text>
              <TextInput
                style={styles.input}
                placeholder="은행명을 입력하세요"
                placeholderTextColor="#666"
                value={bankName}
                onChangeText={setBankName}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>계좌번호</Text>
              <TextInput
                style={styles.input}
                placeholder="계좌번호를 입력하세요 (- 없이)"
                placeholderTextColor="#666"
                value={accountNumber}
                onChangeText={setAccountNumber}
                keyboardType="number-pad"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>예금주</Text>
              <TextInput
                style={styles.input}
                placeholder="예금주명을 입력하세요"
                placeholderTextColor="#666"
                value={accountHolder}
                onChangeText={setAccountHolder}
              />
            </View>
          </View>

          {/* Info Box */}
          <View style={styles.infoBox}>
            <Text style={styles.infoTitle}>💡 출금 안내</Text>
            <Text style={styles.infoText}>
              • 최소 출금 금액: 50,000P (5만원)
            </Text>
            <Text style={styles.infoText}>• 출금 수수료: 3%</Text>
            <Text style={styles.infoText}>
              • 처리 기간: 영업일 기준 3-5일
            </Text>
            <Text style={styles.infoText}>
              • 예금주명은 회원 정보와 일치해야 합니다
            </Text>
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={[styles.submitButton, !canSubmit && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={!canSubmit}
          >
            <Text
              style={[
                styles.submitButtonText,
                !canSubmit && styles.submitButtonTextDisabled,
              ]}
            >
              출금 신청하기
            </Text>
          </TouchableOpacity>
        </ScrollView>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1C1C1E',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFF',
  },
  balanceInfo: {
    alignItems: 'center',
    paddingVertical: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#1C1C1E',
  },
  balanceLabel: {
    fontSize: 14,
    color: '#8E8E93',
    marginBottom: 8,
  },
  balanceValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFF',
  },
  section: {
    paddingHorizontal: 16,
    paddingTop: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 16,
  },
  amountInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1C1C1E',
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  amountInput: {
    flex: 1,
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFF',
    paddingVertical: 16,
  },
  amountUnit: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#8E8E93',
    marginLeft: 8,
  },
  quickButtons: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  quickButton: {
    flex: 1,
    backgroundColor: '#2C2C2E',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  quickButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFF',
  },
  errorText: {
    fontSize: 14,
    color: '#FF3B30',
    marginTop: 8,
  },
  feeInfo: {
    backgroundColor: '#1C1C1E',
    marginHorizontal: 16,
    marginTop: 16,
    padding: 16,
    borderRadius: 12,
  },
  feeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  feeLabel: {
    fontSize: 14,
    color: '#8E8E93',
  },
  feeValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFF',
  },
  feeValueNegative: {
    color: '#FF3B30',
  },
  feeTotalRow: {
    borderTopWidth: 1,
    borderTopColor: '#2C2C2E',
    marginTop: 8,
    paddingTop: 12,
  },
  feeTotalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFF',
  },
  feeTotalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#34C759',
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFF',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#1C1C1E',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#FFF',
  },
  infoBox: {
    backgroundColor: '#1C1C1E',
    marginHorizontal: 16,
    marginTop: 24,
    padding: 16,
    borderRadius: 12,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 12,
  },
  infoText: {
    fontSize: 14,
    color: '#8E8E93',
    lineHeight: 22,
    marginBottom: 4,
  },
  submitButton: {
    backgroundColor: '#FF3B30',
    marginHorizontal: 16,
    marginTop: 24,
    marginBottom: 32,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    backgroundColor: '#2C2C2E',
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFF',
  },
  submitButtonTextDisabled: {
    color: '#666',
  },
});
