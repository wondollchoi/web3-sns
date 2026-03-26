/**
 * Search API Service
 *
 * 백엔드 /api/search 엔드포인트와 통신
 */

import api from './api';

export interface SearchUser {
  id: string;
  nickname: string;
  displayName?: string;
  profileImage?: string;
  battleWins: number;
  isVerified: boolean;
}

export interface Hashtag {
  tag: string;
  postCount: number;
}

/**
 * 사용자 검색
 */
export const searchUsers = async (
  query: string,
  limit = 20
): Promise<SearchUser[]> => {
  const response = await api.get('/search/users', {
    params: { q: query, limit },
  });
  return response.data.data;
};

/**
 * 해시태그 검색
 */
export const searchHashtags = async (
  query: string,
  limit = 10
): Promise<Hashtag[]> => {
  const response = await api.get('/search/hashtags', {
    params: { q: query, limit },
  });
  return response.data.data;
};

/**
 * 인기 해시태그
 */
export const getTrendingHashtags = async (
  limit = 10
): Promise<Hashtag[]> => {
  const response = await api.get('/search/trending', {
    params: { limit },
  });
  return response.data.data;
};
