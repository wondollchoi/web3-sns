/**
 * Upload Screen - 배틀 참가 영상 업로드
 * 참가 비용: 5,000P
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  ScrollView,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../../contexts/AuthContext';

const ENTRY_FEE = 5000;

export default function UploadScreen() {
  const { user } = useAuth();
  const [videoUri, setVideoUri] = useState<string | null>(null);
  const [thumbnailUri, setThumbnailUri] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const pickVideo = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (status !== 'granted') {
      Alert.alert('권한 필요', '갤러리 접근 권한이 필요합니다.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Videos,
      allowsEditing: true,
      quality: 1,
      videoMaxDuration: 60, // 최대 60초
    });

    if (!result.canceled && result.assets[0]) {
      setVideoUri(result.assets[0].uri);
      // TODO: 썸네일 생성
      setThumbnailUri(result.assets[0].uri);
    }
  };

  const recordVideo = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();

    if (status !== 'granted') {
      Alert.alert('권한 필요', '카메라 접근 권한이 필요합니다.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Videos,
      quality: 1,
      videoMaxDuration: 60,
    });

    if (!result.canceled && result.assets[0]) {
      setVideoUri(result.assets[0].uri);
      setThumbnailUri(result.assets[0].uri);
    }
  };

  const handleUpload = () => {
    if (!videoUri) {
      Alert.alert('영상을 선택해주세요');
      return;
    }

    const currentBalance = user?.pointsBalance || 0;

    if (currentBalance < ENTRY_FEE) {
      Alert.alert(
        '포인트 부족',
        `참가 비용: ${ENTRY_FEE.toLocaleString()}P\n현재 잔액: ${currentBalance.toLocaleString()}P\n부족한 금액: ${(ENTRY_FEE - currentBalance).toLocaleString()}P`,
        [{ text: '확인' }]
      );
      return;
    }

    // 참가 비용 확인
    Alert.alert(
      '배틀 참가 확인',
      `참가 비용: ${ENTRY_FEE.toLocaleString()}P\n현재 잔액: ${currentBalance.toLocaleString()}P\n참가 후 잔액: ${(currentBalance - ENTRY_FEE).toLocaleString()}P\n\n💡 팁: 영상을 여러 개 올릴수록\n우승 확률이 높아져요!`,
      [
        { text: '취소', style: 'cancel' },
        {
          text: '참가하기',
          onPress: async () => {
            setIsUploading(true);
            try {
              // TODO: API 호출
              // await api.participateBattle({ videoUri, title, description });
              console.log('Uploading...', { videoUri, title, description });

              setTimeout(() => {
                setIsUploading(false);
                Alert.alert(
                  '참가 완료!',
                  '행운을 빕니다 🍀',
                  [
                    {
                      text: '확인',
                      onPress: () => {
                        // Reset form
                        setVideoUri(null);
                        setThumbnailUri(null);
                        setTitle('');
                        setDescription('');
                      },
                    },
                  ]
                );
              }, 2000);
            } catch (error) {
              setIsUploading(false);
              Alert.alert('업로드 실패', '다시 시도해주세요.');
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>배틀 참가</Text>
          <TouchableOpacity
            onPress={handleUpload}
            disabled={!videoUri || isUploading}
          >
            <Text
              style={[
                styles.uploadButton,
                (!videoUri || isUploading) && styles.uploadButtonDisabled,
              ]}
            >
              {isUploading ? '업로드 중...' : '완료'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Video Preview */}
        {videoUri ? (
          <View style={styles.videoPreview}>
            <Image
              source={{ uri: thumbnailUri || videoUri }}
              style={styles.thumbnail}
            />
            <TouchableOpacity
              style={styles.removeButton}
              onPress={() => {
                setVideoUri(null);
                setThumbnailUri(null);
              }}
            >
              <Ionicons name="close-circle" size={32} color="#FF3B30" />
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.uploadButtons}>
            <TouchableOpacity style={styles.uploadOption} onPress={recordVideo}>
              <Ionicons name="videocam" size={40} color="#FF3B30" />
              <Text style={styles.uploadOptionText}>촬영하기</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.uploadOption} onPress={pickVideo}>
              <Ionicons name="folder-open" size={40} color="#FF3B30" />
              <Text style={styles.uploadOptionText}>갤러리에서 선택</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Entry Fee Notice */}
        <View style={styles.feeNotice}>
          <Ionicons name="information-circle" size={24} color="#FF9500" />
          <View style={styles.feeNoticeText}>
            <Text style={styles.feeTitle}>참가 비용: {ENTRY_FEE.toLocaleString()}P</Text>
            <Text style={styles.feeSubtitle}>
              현재 잔액: {(user?.pointsBalance || 0).toLocaleString()}P
            </Text>
            <Text style={styles.feeSubtitle}>
              참가 후 잔액: {((user?.pointsBalance || 0) - ENTRY_FEE).toLocaleString()}P
            </Text>
            <Text style={styles.feeTip}>
              💡 팁: 영상을 여러 개 올릴수록 우승 확률이 높아져요!
            </Text>
          </View>
        </View>

        {/* Title */}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>제목 (선택)</Text>
          <TextInput
            style={styles.input}
            placeholder="예: Robot Style Popping"
            placeholderTextColor="#666"
            value={title}
            onChangeText={setTitle}
            maxLength={50}
          />
        </View>

        {/* Description */}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>설명 (선택)</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="영상에 대한 설명을 입력하세요"
            placeholderTextColor="#666"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            maxLength={200}
          />
        </View>

        {/* Battle Info */}
        <View style={styles.battleInfo}>
          <Ionicons name="checkmark-circle" size={20} color="#34C759" />
          <Text style={styles.battleInfoText}>Week 1 Popping 배틀에 참가</Text>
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
  uploadButton: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FF3B30',
  },
  uploadButtonDisabled: {
    color: '#666',
  },
  videoPreview: {
    margin: 16,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#1C1C1E',
    aspectRatio: 9 / 16,
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  removeButton: {
    position: 'absolute',
    top: 12,
    right: 12,
  },
  uploadButtons: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  uploadOption: {
    flex: 1,
    backgroundColor: '#1C1C1E',
    borderRadius: 12,
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadOptionText: {
    fontSize: 14,
    color: '#FFF',
    marginTop: 12,
    fontWeight: '600',
  },
  feeNotice: {
    flexDirection: 'row',
    backgroundColor: '#1C1C1E',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    gap: 12,
  },
  feeNoticeText: {
    flex: 1,
  },
  feeTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 4,
  },
  feeSubtitle: {
    fontSize: 14,
    color: '#AAA',
    marginBottom: 4,
  },
  feeTip: {
    fontSize: 12,
    color: '#FF9500',
    marginTop: 8,
  },
  inputContainer: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    color: '#AAA',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#1C1C1E',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#FFF',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  battleInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 32,
    gap: 8,
  },
  battleInfoText: {
    fontSize: 14,
    color: '#34C759',
    fontWeight: '600',
  },
});
