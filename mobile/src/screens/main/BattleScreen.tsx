/**
 * Battle Screen - 주간 배틀 릴스 피드
 * 좌우 스와이프로 투표
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  runOnJS,
} from 'react-native-reanimated';
import { useCurrentBattles, useBattleVideos, useVote } from '../../hooks/useBattle';
import type { BattleVideo } from '../../services/battleApi';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface VideoCardProps {
  video: BattleVideo;
  onVote: (videoId: string, voteType: 'like' | 'pass') => void;
  showReactions: boolean;
}

function VideoCard({ video, onVote, showReactions }: VideoCardProps) {
  const translateX = useSharedValue(0);
  const opacity = useSharedValue(1);

  const handleVote = (type: 'like' | 'pass') => {
    onVote(video.id, type);
  };

  const pan = Gesture.Pan()
    .onUpdate((event) => {
      translateX.value = event.translationX;
      opacity.value = 1 - Math.abs(event.translationX) / SCREEN_WIDTH;
    })
    .onEnd((event) => {
      if (Math.abs(event.translationX) > SCREEN_WIDTH * 0.3) {
        // 스와이프 완료
        const direction = event.translationX > 0 ? 'like' : 'pass';
        translateX.value = withSpring(
          event.translationX > 0 ? SCREEN_WIDTH : -SCREEN_WIDTH,
          {},
          () => {
            runOnJS(handleVote)(direction);
          }
        );
      } else {
        // 원위치
        translateX.value = withSpring(0);
        opacity.value = withSpring(1);
      }
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
    opacity: opacity.value,
  }));

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[styles.videoCard, animatedStyle]}>
        {/* Video Player - TODO: expo-av로 실제 영상 재생 */}
        <View style={styles.videoPlaceholder}>
          <Text style={styles.placeholderText}>영상 재생 영역</Text>
          <Text style={styles.placeholderSubtext}>{video.title}</Text>
        </View>

        {/* User Info (좌하단) */}
        <View style={styles.userInfo}>
          <Text style={styles.username}>{video.username}</Text>
          <Text style={styles.title}>{video.title}</Text>
        </View>

        {/* Actions (우측) */}
        <View style={styles.actions}>
          {showReactions && (
            <>
              <View style={styles.actionButton}>
                <Ionicons name="heart" size={32} color="#FF3B30" />
                <Text style={styles.actionText}>{video.votesCount}</Text>
              </View>
              <View style={styles.actionButton}>
                <Ionicons name="chatbubble" size={28} color="#FFF" />
                <Text style={styles.actionText}>0</Text>
              </View>
            </>
          )}
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="share-social" size={28} color="#FFF" />
          </TouchableOpacity>
        </View>

        {/* Swipe Indicators */}
        <View style={styles.swipeIndicators}>
          <View style={styles.swipeLeft}>
            <Ionicons name="close-circle" size={60} color="#FF3B30" />
            <Text style={styles.swipeText}>Pass</Text>
          </View>
          <View style={styles.swipeRight}>
            <Ionicons name="heart-circle" size={60} color="#34C759" />
            <Text style={styles.swipeText}>Like</Text>
          </View>
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

export default function BattleScreen() {
  const [activeTab, setActiveTab] = useState<'pending' | 'voted'>('pending');
  const [pendingVideos, setPendingVideos] = useState(MOCK_VIDEOS);
  const [votedVideos, setVotedVideos] = useState<typeof MOCK_VIDEOS>([]);
  const [loading, setLoading] = useState(false);

  const handleVote = (videoId: string, voteType: 'like' | 'dislike') => {
    // TODO: API 호출
    console.log('Vote:', videoId, voteType);

    // 낙관적 업데이트
    const video = pendingVideos.find((v) => v.id === videoId);
    if (video) {
      setPendingVideos(pendingVideos.filter((v) => v.id !== videoId));
      setVotedVideos([...votedVideos, { ...video, hasVoted: true }]);
    }
  };

  const currentVideos = activeTab === 'pending' ? pendingVideos : votedVideos;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Week 1 Popping Battle 🔥</Text>
        <TouchableOpacity>
          <Ionicons name="trophy-outline" size={24} color="#FFF" />
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'pending' && styles.activeTab]}
          onPress={() => setActiveTab('pending')}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === 'pending' && styles.activeTabText,
            ]}
          >
            투표 예정 ({pendingVideos.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'voted' && styles.activeTab]}
          onPress={() => setActiveTab('voted')}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === 'voted' && styles.activeTabText,
            ]}
          >
            투표 완료 ({votedVideos.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Video Feed */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF3B30" />
        </View>
      ) : currentVideos.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="trophy" size={80} color="#333" />
          <Text style={styles.emptyText}>
            {activeTab === 'pending'
              ? '모든 영상에 투표했습니다!'
              : '아직 투표한 영상이 없습니다'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={currentVideos}
          renderItem={({ item }) => (
            <VideoCard
              video={item}
              onVote={handleVote}
              showReactions={activeTab === 'voted'}
            />
          )}
          keyExtractor={(item) => item.id}
          pagingEnabled
          showsVerticalScrollIndicator={false}
        />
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1C1C1E',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFF',
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#1C1C1E',
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: '#FF3B30',
  },
  tabText: {
    fontSize: 14,
    color: '#8E8E93',
    fontWeight: '600',
  },
  activeTabText: {
    color: '#FF3B30',
  },
  videoCard: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT - 200,
    backgroundColor: '#1C1C1E',
  },
  videoPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  placeholderText: {
    fontSize: 18,
    color: '#8E8E93',
    marginBottom: 8,
  },
  placeholderSubtext: {
    fontSize: 14,
    color: '#666',
  },
  userInfo: {
    position: 'absolute',
    bottom: 100,
    left: 16,
  },
  username: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
    marginBottom: 4,
  },
  title: {
    fontSize: 14,
    color: '#AAA',
  },
  actions: {
    position: 'absolute',
    right: 16,
    bottom: 100,
  },
  actionButton: {
    alignItems: 'center',
    marginBottom: 24,
  },
  actionText: {
    fontSize: 12,
    color: '#FFF',
    marginTop: 4,
  },
  swipeIndicators: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 40,
    pointerEvents: 'none',
  },
  swipeLeft: {
    alignItems: 'center',
    opacity: 0.3,
  },
  swipeRight: {
    alignItems: 'center',
    opacity: 0.3,
  },
  swipeText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFF',
    marginTop: 8,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#8E8E93',
    marginTop: 16,
  },
});
