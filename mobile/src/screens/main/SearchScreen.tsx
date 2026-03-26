/**
 * Search Screen - 사용자 및 해시태그 검색
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  FlatList,
  TouchableOpacity,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

const MOCK_SEARCH_RESULTS = [
  {
    id: '1',
    type: 'user',
    displayName: '댄스킹',
    nickname: 'danceking',
    profileImage: 'https://via.placeholder.com/50',
    battleWins: 5,
  },
  {
    id: '2',
    type: 'hashtag',
    tag: 'hiphop',
    postCount: 124,
  },
  {
    id: '3',
    type: 'user',
    displayName: '비보이마스터',
    nickname: 'bboymaster',
    profileImage: 'https://via.placeholder.com/50',
    battleWins: 3,
  },
  {
    id: '4',
    type: 'hashtag',
    tag: 'popping',
    postCount: 89,
  },
];

export default function SearchScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.trim().length > 0) {
      // TODO: Replace with actual API call
      const filtered = MOCK_SEARCH_RESULTS.filter((item) => {
        if (item.type === 'user') {
          return (
            item.displayName.toLowerCase().includes(query.toLowerCase()) ||
            item.nickname.toLowerCase().includes(query.toLowerCase())
          );
        } else {
          return item.tag.toLowerCase().includes(query.toLowerCase());
        }
      });
      setResults(filtered);
    } else {
      setResults([]);
    }
  };

  const renderUserResult = (item: any) => (
    <TouchableOpacity style={styles.resultItem}>
      <Image source={{ uri: item.profileImage }} style={styles.avatar} />
      <View style={styles.userInfo}>
        <Text style={styles.displayName}>{item.displayName || '사용자'}</Text>
        <Text style={styles.nickname}>@{item.nickname || 'username'}</Text>
      </View>
      <View style={styles.stats}>
        <Ionicons name="trophy" size={16} color="#FFD700" />
        <Text style={styles.winsText}>{item.battleWins || 0}</Text>
      </View>
    </TouchableOpacity>
  );

  const renderHashtagResult = (item: any) => (
    <TouchableOpacity style={styles.resultItem}>
      <View style={styles.hashtagIcon}>
        <Ionicons name="pricetag" size={24} color="#FF3B30" />
      </View>
      <View style={styles.hashtagInfo}>
        <Text style={styles.hashtagText}>#{item.tag || 'tag'}</Text>
        <Text style={styles.postCount}>{item.postCount || 0}개의 게시물</Text>
      </View>
    </TouchableOpacity>
  );

  const renderResult = ({ item }: { item: any }) => {
    return item.type === 'user'
      ? renderUserResult(item)
      : renderHashtagResult(item);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Search Header */}
      <View style={styles.header}>
        <View style={styles.searchContainer}>
          <Ionicons
            name="search"
            size={20}
            color="#8E8E93"
            style={styles.searchIcon}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="사용자 또는 해시태그 검색"
            placeholderTextColor="#8E8E93"
            value={searchQuery}
            onChangeText={handleSearch}
            autoCapitalize="none"
            autoCorrect={false}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => handleSearch('')}>
              <Ionicons name="close-circle" size={20} color="#8E8E93" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Search Results */}
      {searchQuery.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="search-outline" size={64} color="#666" />
          <Text style={styles.emptyText}>
            사용자나 해시태그를 검색해보세요
          </Text>
          <Text style={styles.emptySubtext}>
            배틀에 참가한 크리에이터를 찾아보세요
          </Text>
        </View>
      ) : results.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="sad-outline" size={64} color="#666" />
          <Text style={styles.emptyText}>검색 결과가 없습니다</Text>
          <Text style={styles.emptySubtext}>
            다른 검색어를 시도해보세요
          </Text>
        </View>
      ) : (
        <FlatList
          data={results}
          renderItem={renderResult}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.resultsList}
        />
      )}

      {/* Popular Hashtags (when no search) */}
      {searchQuery.length === 0 && (
        <View style={styles.popularSection}>
          <Text style={styles.sectionTitle}>🔥 인기 해시태그</Text>
          <View style={styles.hashtagGrid}>
            {['hiphop', 'popping', 'breaking', 'krump', 'waacking', 'house'].map(
              (tag, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.popularTag}
                  onPress={() => handleSearch(tag)}
                >
                  <Text style={styles.popularTagText}>#{tag}</Text>
                </TouchableOpacity>
              )
            )}
          </View>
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
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1C1C1E',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1C1C1E',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#FFF',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFF',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#8E8E93',
    textAlign: 'center',
  },
  resultsList: {
    paddingVertical: 8,
  },
  resultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1C1C1E',
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#1C1C1E',
    marginRight: 12,
  },
  userInfo: {
    flex: 1,
  },
  displayName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
    marginBottom: 4,
  },
  nickname: {
    fontSize: 14,
    color: '#8E8E93',
  },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  winsText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFD700',
  },
  hashtagIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#1C1C1E',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  hashtagInfo: {
    flex: 1,
  },
  hashtagText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
    marginBottom: 4,
  },
  postCount: {
    fontSize: 14,
    color: '#8E8E93',
  },
  popularSection: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#000',
    paddingHorizontal: 16,
    paddingVertical: 20,
    borderTopWidth: 1,
    borderTopColor: '#1C1C1E',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 16,
  },
  hashtagGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  popularTag: {
    backgroundColor: '#1C1C1E',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  popularTagText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FF3B30',
  },
});
