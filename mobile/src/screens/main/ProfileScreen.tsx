/**
 * Profile Screen - 프로필 및 포인트 정보
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigation } from '@react-navigation/native';

const MOCK_TRANSACTIONS = [
  {
    id: '1',
    type: 'battle_entry_fee',
    amount: -5000,
    description: 'Week 1 배틀 참가',
    createdAt: new Date('2025-10-21T14:30:00'),
  },
  {
    id: '2',
    type: 'signup',
    amount: 30000,
    description: '첫 가입 보너스',
    createdAt: new Date('2025-10-21T10:15:00'),
  },
];

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const navigation = useNavigation();

  const handleWithdraw = () => {
    navigation.navigate('Wallet' as never);
  };

  const handleSettings = () => {
    console.log('Navigate to settings');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>프로필</Text>
          <TouchableOpacity onPress={handleSettings}>
            <Ionicons name="settings-outline" size={24} color="#FFF" />
          </TouchableOpacity>
        </View>

        {/* Profile Info */}
        <View style={styles.profileSection}>
          <Image
            source={{
              uri: user?.profileImage || 'https://via.placeholder.com/100',
            }}
            style={styles.avatar}
          />
          <Text style={styles.displayName}>{user?.displayName || '사용자'}</Text>
          <Text style={styles.nickname}>@{user?.nickname || 'username'}</Text>

          {/* Stats */}
          <View style={styles.stats}>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{user?.battleWins || 0}</Text>
              <Text style={styles.statLabel}>배틀 우승</Text>
            </View>
          </View>
        </View>

        {/* Points Card */}
        <View style={styles.pointsCard}>
          <View style={styles.pointsHeader}>
            <Text style={styles.pointsLabel}>💰 보유 포인트</Text>
          </View>
          <Text style={styles.pointsValue}>
            {(user?.pointsBalance || 0).toLocaleString()} P
          </Text>

          <View style={styles.pointsButtons}>
            <TouchableOpacity style={styles.pointsButton}>
              <Text style={styles.pointsButtonText}>충전하기</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.pointsButton, styles.withdrawButton]}
              onPress={handleWithdraw}
            >
              <Text style={[styles.pointsButtonText, styles.withdrawButtonText]}>
                출금하기
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Recent Transactions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>최근 활동</Text>

          {MOCK_TRANSACTIONS.map((transaction) => (
            <View key={transaction.id} style={styles.transaction}>
              <View style={styles.transactionIcon}>
                <Ionicons
                  name={transaction.amount > 0 ? 'add-circle' : 'remove-circle'}
                  size={24}
                  color={transaction.amount > 0 ? '#34C759' : '#FF3B30'}
                />
              </View>

              <View style={styles.transactionInfo}>
                <Text style={styles.transactionDescription}>
                  {transaction.description}
                </Text>
                <Text style={styles.transactionDate}>
                  {transaction.createdAt.toLocaleString('ko-KR', {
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
          ))}
        </View>

        {/* Battle History */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>내 배틀 참가 내역</Text>

          <View style={styles.emptyState}>
            <Ionicons name="trophy-outline" size={48} color="#666" />
            <Text style={styles.emptyText}>
              아직 참가한 배틀이 없습니다
            </Text>
          </View>
        </View>

        {/* Logout Button */}
        <TouchableOpacity style={styles.logoutButton} onPress={logout}>
          <Text style={styles.logoutText}>로그아웃</Text>
        </TouchableOpacity>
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
  profileSection: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#1C1C1E',
    marginBottom: 16,
  },
  displayName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 4,
  },
  nickname: {
    fontSize: 14,
    color: '#8E8E93',
    marginBottom: 16,
  },
  stats: {
    flexDirection: 'row',
    gap: 32,
  },
  stat: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#8E8E93',
  },
  pointsCard: {
    backgroundColor: '#1C1C1E',
    marginHorizontal: 16,
    padding: 24,
    borderRadius: 16,
    marginBottom: 24,
  },
  pointsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  pointsLabel: {
    fontSize: 14,
    color: '#AAA',
    fontWeight: '600',
  },
  pointsValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 20,
  },
  pointsButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  pointsButton: {
    flex: 1,
    backgroundColor: '#2C2C2E',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  withdrawButton: {
    backgroundColor: '#FF3B30',
  },
  pointsButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFF',
  },
  withdrawButtonText: {
    color: '#FFF',
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 24,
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
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 14,
    color: '#8E8E93',
    marginTop: 12,
  },
  logoutButton: {
    marginHorizontal: 16,
    marginBottom: 32,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: '#2C2C2E',
    alignItems: 'center',
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FF3B30',
  },
});
