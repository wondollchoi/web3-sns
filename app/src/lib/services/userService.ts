/**
 * 👤 사용자 API 서비스
 * 
 * 백엔드 사용자 API와의 통신을 담당하는 서비스
 * - 프로필 CRUD
 * - 팔로우/언팔로우
 * - 사용자 검색
 * - 관리자 기능
 */

import apiClient, { ApiResponse, User, CreateUserRequest, UpdateUserRequest } from '../api';

export interface FollowResponse {
  success: boolean;
  message: string;
  data?: {
    followerCount: number;
    followingCount: number;
  };
}

export interface UserListResponse {
  success: boolean;
  data: {
    users: User[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
      hasNext: boolean;
      hasPrev: boolean;
    };
  };
}

export interface FollowersResponse {
  success: boolean;
  data: {
    followers: User[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
      hasNext: boolean;
      hasPrev: boolean;
    };
  };
}

export interface FollowingResponse {
  success: boolean;
  data: {
    following: User[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
      hasNext: boolean;
      hasPrev: boolean;
    };
  };
}

/**
 * 사용자 프로필 생성
 */
export const createUserProfile = async (userData: CreateUserRequest): Promise<User> => {
  try {
    const response = await apiClient.post<ApiResponse<User>>('/users', userData);
    return response.data.data;
  } catch (error) {
    console.error('❌ Error creating user profile:', error);
    throw error;
  }
};

/**
 * 사용자 프로필 조회
 */
export const getUserProfile = async (address: string): Promise<User> => {
  try {
    const response = await apiClient.get<ApiResponse<User>>(`/users/${address}`);
    return response.data.data;
  } catch (error) {
    console.error('❌ Error fetching user profile:', error);
    throw error;
  }
};

/**
 * 사용자 프로필 업데이트
 */
export const updateUserProfile = async (address: string, userData: UpdateUserRequest): Promise<User> => {
  try {
    const response = await apiClient.put<ApiResponse<User>>(`/users/${address}`, userData);
    return response.data.data;
  } catch (error) {
    console.error('❌ Error updating user profile:', error);
    throw error;
  }
};

/**
 * 사용자 팔로우
 */
export const followUser = async (targetAddress: string, followerAddress: string): Promise<FollowResponse> => {
  try {
    const response = await apiClient.post<ApiResponse<FollowResponse>>(`/users/${targetAddress}/follow`, {
      followerAddress
    });
    return response.data.data;
  } catch (error) {
    console.error('❌ Error following user:', error);
    throw error;
  }
};

/**
 * 사용자 언팔로우
 */
export const unfollowUser = async (targetAddress: string, followerAddress: string): Promise<FollowResponse> => {
  try {
    const response = await apiClient.delete<ApiResponse<FollowResponse>>(`/users/${targetAddress}/follow`, {
      data: { followerAddress }
    });
    return response.data.data;
  } catch (error) {
    console.error('❌ Error unfollowing user:', error);
    throw error;
  }
};

/**
 * 사용자 토큰 잔액 조회 (간단 버전)
 */
export interface TokenBalance {
  address: string;
  balances: {
    pst: number;
    usdc: number;
    pstRaw: string;
    usdcRaw: string;
  };
}

export const getUserBalance = async (address: string): Promise<TokenBalance> => {
  try {
    const response = await apiClient.get<ApiResponse<TokenBalance>>(`/users/${address}/balance`);
    return response.data.data;
  } catch (error) {
    console.error('❌ Error fetching user balance:', error);
    throw error;
  }
};

/**
 * 팔로워 목록 조회
 */
export const getFollowers = async (address: string, page: number = 1, limit: number = 20): Promise<FollowersResponse> => {
  try {
    const response = await apiClient.get<FollowersResponse>(`/users/${address}/followers`, {
      params: { page, limit }
    });
    return response.data;
  } catch (error) {
    console.error('❌ Error fetching followers:', error);
    throw error;
  }
};

/**
 * 팔로잉 목록 조회
 */
export const getFollowing = async (address: string, page: number = 1, limit: number = 20): Promise<FollowingResponse> => {
  try {
    const response = await apiClient.get<FollowingResponse>(`/users/${address}/following`, {
      params: { page, limit }
    });
    return response.data;
  } catch (error) {
    console.error('❌ Error fetching following:', error);
    throw error;
  }
};

/**
 * 사용자 검색
 */
export const searchUsers = async (query: string, page: number = 1, limit: number = 20): Promise<UserListResponse> => {
  try {
    const response = await apiClient.get<ApiResponse<UserListResponse>>('/users/search', {
      params: { q: query, page, limit }
    });
    return response.data.data;
  } catch (error) {
    console.error('❌ Error searching users:', error);
    throw error;
  }
};

/**
 * 관리자 권한 확인
 */
export const checkAdminStatus = async (address: string): Promise<boolean> => {
  try {
    const user = await getUserProfile(address);
    return user.isAdmin;
  } catch (error) {
    console.error('❌ Error checking admin status:', error);
    return false;
  }
};

/**
 * 사용자 존재 여부 확인
 */
export const checkUserExists = async (address: string): Promise<boolean> => {
  try {
    await getUserProfile(address);
    return true;
  } catch (error) {
    return false;
  }
};

/**
 * 사용자 프로필 생성 또는 업데이트 (자동 감지)
 */
export const createOrUpdateUserProfile = async (userData: CreateUserRequest): Promise<User> => {
  try {
    // 먼저 기존 프로필 확인
    const existingUser = await getUserProfile(userData.walletAddress);
    
    // 기존 프로필이 있으면 업데이트
    const updateData: UpdateUserRequest = {
      nickname: userData.nickname,
      displayName: userData.displayName,
      bio: userData.bio,
      profileImage: userData.profileImage,
      coverImage: userData.coverImage,
    };
    
    return await updateUserProfile(userData.walletAddress, updateData);
  } catch (error) {
    // 프로필이 없으면 새로 생성
    return await createUserProfile(userData);
  }
};

/**
 * 사용자 통계 조회
 */
export const getUserStats = async (address: string): Promise<{
  followersCount: number;
  followingCount: number;
  postsCount: number;
  reputation: number;
}> => {
  try {
    const user = await getUserProfile(address);
    return {
      followersCount: user.followersCount,
      followingCount: user.followingCount,
      postsCount: user.postsCount,
      reputation: user.reputation,
    };
  } catch (error) {
    console.error('❌ Error fetching user stats:', error);
    throw error;
  }
};

/**
 * 팔로우 상태 확인
 */
export const checkFollowStatus = async (followerAddress: string, targetAddress: string): Promise<boolean> => {
  try {
    const followers = await getFollowers(targetAddress, 1, 1000); // 충분히 큰 limit
    return followers.data.followers.some((user: User) => user.walletAddress.toLowerCase() === followerAddress.toLowerCase());
  } catch (error) {
    console.error('❌ Error checking follow status:', error);
    return false;
  }
};
