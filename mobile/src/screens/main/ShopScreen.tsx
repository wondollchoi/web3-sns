/**
 * Shop Screen - Phase 1 예정
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

export default function ShopScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>상점</Text>
      </View>

      <View style={styles.content}>
        <Ionicons name="storefront-outline" size={80} color="#666" />
        <Text style={styles.title}>곧 만나요!</Text>
        <Text style={styles.description}>
          Phase 1에서 다양한{'\n'}
          아이템과 혜택을 준비 중입니다
        </Text>

        <View style={styles.featureList}>
          <View style={styles.featureItem}>
            <Ionicons name="gift" size={24} color="#FF3B30" />
            <Text style={styles.featureText}>특별 아이템</Text>
          </View>

          <View style={styles.featureItem}>
            <Ionicons name="star" size={24} color="#FFD700" />
            <Text style={styles.featureText}>프리미엄 혜택</Text>
          </View>

          <View style={styles.featureItem}>
            <Ionicons name="trophy" size={24} color="#34C759" />
            <Text style={styles.featureText}>배지 & 스티커</Text>
          </View>
        </View>

        <View style={styles.timeline}>
          <Text style={styles.timelineText}>
            📅 Phase 1 출시 예정
          </Text>
        </View>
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
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFF',
    marginTop: 24,
    marginBottom: 12,
  },
  description: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 40,
  },
  featureList: {
    alignSelf: 'stretch',
    gap: 16,
    marginBottom: 40,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1C1C1E',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderRadius: 12,
    gap: 12,
  },
  featureText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
  },
  timeline: {
    backgroundColor: '#1C1C1E',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#FF3B30',
  },
  timelineText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FF3B30',
  },
});
