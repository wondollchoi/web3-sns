#!/bin/bash
# Phase 0.5 필수 라이브러리 설치

echo "📦 Installing Phase 0.5 dependencies..."

# Bottom Tab Navigation
npx expo install @react-navigation/bottom-tabs

# Gesture Handler & Reanimated (스와이프 투표)
npx expo install react-native-gesture-handler react-native-reanimated

# Video Player
npx expo install expo-av expo-video-thumbnails

# Image Picker (영상 업로드)
npx expo install expo-image-picker

# File System
npx expo install expo-file-system

# React Query (상태 관리)
npm install @tanstack/react-query

# Zustand (간단한 상태 관리)
npm install zustand

# Date utilities
npm install date-fns

# Icons
npm install @expo/vector-icons

echo "✅ Dependencies installed successfully!"
echo "🔄 Please restart the metro bundler"
