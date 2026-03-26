/**
 * Wallet Screen - 상세 포인트 & 거래 내역
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigation } from '@react-navigation/native';

const WITHDRAWAL_MINIMUM = 50000;

const MOCK_TRANSACTIONS = [
  {
    id: '1',
    type: 'battle_entry_fee',
    amount: -5000,
    description: 'Week 1 배틀 참가',
    status: 'completed',
    createdAt: new Date('2025-10-21T14:30:00'),
  },
  {
    id: '2',
    type: 'signup_bonus',
    amount: 30000,
    description: '첫 가입 보너스',
    status: 'completed',
    createdAt: new Date('2025-10-21T10:15:00'),
  },
  {
    id: '3',
    type: 'battle_prize',
    amount: 100000,
    description: 'Week 1 배틀 1등 상금',
    status: 'completed',
    createdAt: new Date('2025-10-14T18:00:00'),
  },
  {
    id: '4',
    type: 'voting_bonus',
    amount: 500,
    description: '투표 참여 보너스',
    status: 'completed',
    createdAt: new Date('2025-10-13T20:30:00'),
  },
  {
    id: '5',
    type: 'withdrawal',
    amount: -50000,
    description: '출금',
    status: 'completed',
    createdAt: new Date('2025-10-10T15:00:00'),
  },
];

export default function WalletScreen() {
  const { user } = useAuth();
  const navigation = useNavigation();
  const [filter, setFilter] = useState<'all' | 'income' | 'expense'>('all');

  const currentBalance = user?.pointsBalance || 0;
  const canWithdraw = currentBalance >= WITHDRAWAL_MINIMUM;

  const filteredTransactions = MOCK_TRANSACTIONS.filter((tx) => {
    if (filter === 'income') return tx.amount > 0;
    if (filter === 'expense') return tx.amount < 0;
    return true;
  });

  const handleWithdraw = () => {
    if (!canWithdraw) {
      Alert.alert(
        '출금 불가',
        `출금은 ${WITHDRAWAL_MINIMUM.toLocaleString()}P 이상부터 가능합니다.\n\n현재 잔액: ${currentBalance.toLocaleString()}P\n필요한 포인트: ${(
          WITHDRAWAL_MINIMUM - currentBalance
        ).toLocaleString()}P`,
        [{ text: '확인' }]
      );
      return;
    }

    navigation.navigate('Withdraw' as never);
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'battle_entry_fee':
        return { name: 'videocam', color: '#FF3B30' };
      case 'battle_prize':
        return { name: 'trophy', color: '#FFD700' };
      case 'signup_bonus':
        return { name: 'gift', color: '#34C759' };
      case 'voting_bonus':
        return { name: 'heart', color: '#FF2D55' };
      case 'withdrawal':
        return { name: 'cash', color: '#FF3B30' };
      default:
        return { name: 'swap-horizontal', color: '#8E8E93' };
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="chevron-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>포인트 지갑</Text>
          <View style={{ width: 24 }} />
        </View>

        {/* Balance Card */}
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>💰 보유 포인트</Text>
          <Text style={styles.balanceValue}>
            {currentBalance.toLocaleString()} P
          </Text>

          <View style={styles.balanceInfo}>
            <Ionicons
              name={canWithdraw ? 'checkmark-circle' : 'alert-circle'}
              size={16}
              color={canWithdraw ? '#34C759' : '#FFD700'}
            />
            <Text
              style={[
                styles.balanceInfoText,
                { color: canWithdraw ? '#34C759' : '#FFD700' },
              ]}
            >
              {canWithdraw
                ? '출금 가능'
                : `${(
                    WITHDRAWAL_MINIMUM - currentBalance
                  ).toLocaleString()}P 더 필요`}
            </Text>
          </View>

          <View style={styles.balanceButtons}>
            <TouchableOpacity style={styles.balanceButton}>
              <Text style={styles.balanceButtonText}>충전하기</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.balanceButton,
                styles.withdrawButton,
                !canWithdraw && styles.withdrawButtonDisabled,
              ]}
              onPress={handleWithdraw}
              disabled={!canWithdraw}
            >
              <Text
                style={[
                  styles.balanceButtonText,
                  styles.withdrawButtonText,
                  !canWithdraw && styles.withdrawButtonTextDisabled,
                ]}
              >
                출금하기
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Filter Tabs */}
        <View style={styles.filterContainer}>
          <TouchableOpacity
            style={[styles.filterTab, filter === 'all' && styles.filterTabActive]}
            onPress={() => setFilter('all')}
          >
            <Text
              style={[
                styles.filterTabText,
                filter === 'all' && styles.filterTabTextActive,
              ]}
            >
              전체
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.filterTab,
              filter === 'income' && styles.filterTabActive,
            ]}
            onPress={() => setFilter('income')}
          >
            <Text
              style={[
                styles.filterTabText,
                filter === 'income' && styles.filterTabTextActive,
              ]}
            >
              수입
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.filterTab,
              filter === 'expense' && styles.filterTabActive,
            ]}
            onPress={() => setFilter('expense')}
          >
            <Text
              style={[
                styles.filterTabText,
                filter === 'expense' && styles.filterTabTextActive,
              ]}
            >
              지출
            </Text>
          </TouchableOpacity>
        </View>

        {/* Transaction List */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>거래 내역</Text>

          {filteredTransactions.map((transaction) => {
            const icon = getTransactionIcon(transaction.type);
            return (
              <View key={transaction.id} style={styles.transaction}>
                <View
                  style={[
                    styles.transactionIcon,
                    { backgroundColor: `${icon.color}20` },
                  ]}
                >
                  <Ionicons name={icon.name as any} size={24} color={icon.color} />
                </View>

                <View style={styles.transactionInfo}>
                  <Text style={styles.transactionDescription}>
                    {transaction.description}
                  </Text>
                  <Text style={styles.transactionDate}>
                    {transaction.createdAt.toLocaleString('ko-KR', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </Text>
                </View>

                <Text
                  style={[
                    styles.transactionAmount,
                    transaction.amount > 0 && styles.transactionAmountPositive,
                  ]}
                >
                  {transaction.amount > 0 ? '+' : ''}
                  {transaction.amount.toLocaleString()} P
                </Text>
              </View>
            );
          })}
        </View>

        {/* Info Box */}
        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>💡 포인트 안내</Text>
          <Text style={styles.infoText}>
            • 출금은 50,000P 이상부터 가능합니다
          </Text>
          <Text style={styles.infoText}>
            • 배틀 참가 비용: 영상당 5,000P
          </Text>
          <Text style={styles.infoText}>• 배틀 상금은 매주 일요일 지급</Text>
          <Text style={styles.infoText}>• 투표 참여 보너스: 500P</Text>
        </View>
      </ScrollView>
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
  balanceCard: {
    backgroundColor: '#1C1C1E',
    marginHorizontal: 16,
    marginTop: 16,
    padding: 24,
    borderRadius: 16,
    marginBottom: 16,
  },
  balanceLabel: {
    fontSize: 14,
    color: '#AAA',
    fontWeight: '600',
    marginBottom: 8,
  },
  balanceValue: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 12,
  },
  balanceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 20,
  },
  balanceInfoText: {
    fontSize: 14,
    fontWeight: '600',
  },
  balanceButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  balanceButton: {
    flex: 1,
    backgroundColor: '#2C2C2E',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  withdrawButton: {
    backgroundColor: '#FF3B30',
  },
  withdrawButtonDisabled: {
    backgroundColor: '#2C2C2E',
  },
  balanceButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFF',
  },
  withdrawButtonText: {
    color: '#FFF',
  },
  withdrawButtonTextDisabled: {
    color: '#666',
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 16,
  },
  filterTab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#1C1C1E',
    alignItems: 'center',
  },
  filterTabActive: {
    backgroundColor: '#FF3B30',
  },
  filterTabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#8E8E93',
  },
  filterTabTextActive: {
    color: '#FFF',
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 16,
  },
  transaction: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1C1C1E',
  },
  transactionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionDescription: {
    fontSize: 14,
    color: '#FFF',
    marginBottom: 4,
  },
  transactionDate: {
    fontSize: 12,
    color: '#8E8E93',
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FF3B30',
  },
  transactionAmountPositive: {
    color: '#34C759',
  },
  infoBox: {
    backgroundColor: '#1C1C1E',
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 12,
    marginBottom: 32,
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
});
