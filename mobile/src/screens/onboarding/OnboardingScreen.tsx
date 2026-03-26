/**
 * Onboarding Screen - 4개 슬라이드
 * 플랫폼 철학 전달
 */

import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  ScrollView,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface OnboardingScreenProps {
  onComplete: () => void;
}

const slides = [
  {
    id: 1,
    emoji: '🏆',
    title: '실력으로 증명하라!',
    description: '주간 배틀에서 실력을 증명하고\n포인트를 획득하세요',
    bullets: [
      '참가는 누구나 가능',
      '우승은 실력자에게',
      '공정한 투표 시스템',
      '(반응 숨김 → 순수 판단)',
    ],
  },
  {
    id: 2,
    emoji: '🎬',
    title: '무제한 도전',
    description: '원하는 만큼 도전하세요!\n더 많이 도전할수록 기회 UP',
    bullets: [
      '영상당 5,000P 참가 비용',
      '무제한 참가 가능',
      '첫 가입 30,000P 지급',
      '→ 6개 영상 참가 가능!',
    ],
  },
  {
    id: 3,
    emoji: '💰',
    title: '실질적 보상',
    description: '우승하고 현금으로 받으세요!',
    bullets: [
      '🥇 1등: 100,000P',
      '🥈 2등: 50,000P (2명)',
      '🥉 3등: 30,000P (3명)',
      '💸 50,000P부터 현금 출금!',
      '보너스: 투표+과반수 일치 → +500P',
    ],
  },
  {
    id: 4,
    emoji: '⚠️',
    title: '도용은 절대 금지!',
    description: '공정한 플랫폼을 위해\n도용을 엄격히 금지합니다',
    bullets: [
      '✅ 허용: 편집, 기술 믹스, 협업',
      '❌ 금지: 타인 영상, AI 생성',
      '',
      '🚨 도용 적발 시:',
      '• 즉시 회원 자격 박탈',
      '• 모든 포인트 소멸',
      '• 원작자에게 게시물 인계',
      '• 원작자에게 보상 지급',
    ],
    isLast: true,
  },
];

export default function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);

  const handleNext = () => {
    if (currentIndex < slides.length - 1) {
      const nextIndex = currentIndex + 1;
      setCurrentIndex(nextIndex);
      scrollViewRef.current?.scrollTo({
        x: nextIndex * SCREEN_WIDTH,
        animated: true,
      });
    } else {
      onComplete();
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      const prevIndex = currentIndex - 1;
      setCurrentIndex(prevIndex);
      scrollViewRef.current?.scrollTo({
        x: prevIndex * SCREEN_WIDTH,
        animated: true,
      });
    }
  };

  const handleScroll = (event: any) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / SCREEN_WIDTH);
    setCurrentIndex(index);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
      >
        {slides.map((slide) => (
          <View key={slide.id} style={styles.slide}>
            <View style={styles.content}>
              {/* Emoji */}
              <Text style={styles.emoji}>{slide.emoji}</Text>

              {/* Title */}
              <Text style={styles.title}>{slide.title}</Text>

              {/* Description */}
              <Text style={styles.description}>{slide.description}</Text>

              {/* Bullets */}
              <View style={styles.bulletsContainer}>
                {slide.bullets.map((bullet, index) => (
                  <Text key={index} style={styles.bullet}>
                    {bullet}
                  </Text>
                ))}
              </View>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Pagination Dots */}
      <View style={styles.pagination}>
        {slides.map((_, index) => (
          <View
            key={index}
            style={[
              styles.dot,
              currentIndex === index && styles.activeDot,
            ]}
          />
        ))}
      </View>

      {/* Navigation Buttons */}
      <View style={styles.navigation}>
        {currentIndex > 0 ? (
          <TouchableOpacity
            style={styles.button}
            onPress={handlePrevious}
          >
            <Text style={styles.buttonText}>이전</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.button} />
        )}

        <TouchableOpacity
          style={[
            styles.button,
            styles.nextButton,
            slides[currentIndex].isLast && styles.startButton,
          ]}
          onPress={handleNext}
        >
          <Text style={[styles.buttonText, styles.nextButtonText]}>
            {slides[currentIndex].isLast ? '동의하고 시작' : '다음'}
          </Text>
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
  slide: {
    width: SCREEN_WIDTH,
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  content: {
    alignItems: 'center',
    maxWidth: 400,
  },
  emoji: {
    fontSize: 80,
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFF',
    textAlign: 'center',
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    color: '#AAA',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
  },
  bulletsContainer: {
    alignSelf: 'stretch',
  },
  bullet: {
    fontSize: 16,
    color: '#FFF',
    marginBottom: 12,
    lineHeight: 24,
    paddingLeft: 8,
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#333',
    marginHorizontal: 4,
  },
  activeDot: {
    backgroundColor: '#FF3B30',
    width: 24,
  },
  navigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingBottom: Platform.OS === 'ios' ? 20 : 24,
  },
  button: {
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    minWidth: 100,
  },
  nextButton: {
    backgroundColor: '#FF3B30',
  },
  startButton: {
    backgroundColor: '#34C759',
    paddingHorizontal: 40,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
    textAlign: 'center',
  },
  nextButtonText: {
    color: '#FFF',
  },
});
