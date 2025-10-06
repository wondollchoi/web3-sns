/**
 * 📝 게시물 API 서비스
 * 
 * 백엔드 게시물 API와의 통신을 담당하는 서비스
 * - 게시물 CRUD
 * - 좋아요/댓글 시스템
 * - 검색 및 필터링
 * - 해시태그 관리
 */

import apiClient, { ApiResponse, Post, CreatePostRequest } from '../api';

export interface PostListResponse {
  posts: Post[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface LikeResponse {
  success: boolean;
  message: string;
  data?: {
    likeCount: number;
    isLiked: boolean;
  };
}

export interface Comment {
  id: string;
  userAddress: string;
  tokenId: number;
  content: string;
  parentId?: string;
  createdAt: string;
  updatedAt: string;
  user?: {
    nickname: string;
    profileImage?: string;
    isVerified: boolean;
  };
}

export interface CommentResponse {
  success: boolean;
  data: {
    comments: Comment[];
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

export interface CreateCommentRequest {
  userAddress: string;
  content: string;
  parentId?: string;
}

/**
 * 게시물 생성
 */
export const createPost = async (postData: CreatePostRequest): Promise<Post> => {
  try {
    const response = await apiClient.post<ApiResponse<Post>>('/posts', postData);
    return response.data.data;
  } catch (error) {
    console.error('❌ Error creating post:', error);
    throw error;
  }
};

/**
 * 사용자별 게시물 조회
 */
export const getUserPosts = async (address: string, page: number = 1, limit: number = 20): Promise<ApiResponse<PostListResponse>> => {
  try {
    const response = await apiClient.get<ApiResponse<PostListResponse>>(`/posts/user/${address}`, {
      params: { page, limit }
    });
    console.log('🔍 getUserPosts API response:', JSON.stringify(response.data, null, 2));
    return response.data;
  } catch (error) {
    console.error('❌ Error fetching user posts:', error);
    throw error;
  }
};

/**
 * ❤️ 게시물 좋아요 토글
 */
export const togglePostLike = async (postId: string, userAddress: string): Promise<{ liked: boolean; likeCount: number }> => {
  try {
    console.log(`❤️ Toggling like for post: ${postId} by user: ${userAddress}`);
    const response = await apiClient.post<ApiResponse<{ liked: boolean; likeCount: number }>>(`/posts/${postId}/like`, {
      userAddress
    });
    return response.data.data;
  } catch (error) {
    console.error('❌ Error toggling post like:', error);
    throw error;
  }
};

/**
 * 💬 댓글 작성
 */
export interface CreateCommentRequest {
  content: string;
  userAddress: string;
  parentId?: string;
}

export interface Comment {
  id: string;
  postId: string;
  author: {
    address: string;
    nickname: string;
    displayName?: string;
    profileImage?: string;
    isVerified: boolean;
    isAdmin: boolean;
  };
  content: string;
  parentId?: string;
  createdAt: string;
}

export interface CommentsResponse {
  comments: Comment[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export const createComment = async (postId: string, commentData: CreateCommentRequest): Promise<Comment> => {
  try {
    console.log(`💬 Creating comment for post: ${postId}`, commentData);
    const response = await apiClient.post<ApiResponse<Comment>>(`/posts/${postId}/comments`, commentData);
    return response.data.data;
  } catch (error) {
    console.error('❌ Error creating comment:', error);
    throw error;
  }
};

/**
 * 💬 댓글 목록 조회
 */
export const getPostComments = async (postId: string, page: number = 1, limit: number = 20): Promise<CommentsResponse> => {
  try {
    console.log(`💬 Fetching comments for post: ${postId} (page ${page})`);
    const response = await apiClient.get<ApiResponse<CommentsResponse>>(`/posts/${postId}/comments`, {
      params: { page, limit }
    });
    return response.data.data;
  } catch (error) {
    console.error('❌ Error fetching comments:', error);
    throw error;
  }
};

/**
 * 민팅 완료 후 백엔드에 게시물 정보 저장
 */
export const savePostAfterMinting = async (mintingData: {
  tokenId: number;
  title: string;
  description: string;
  contentType: string;
  ipfsHash: string;
  metadataUri: string;
  creatorAddress: string;
  txHash: string;
  price?: number;
  hashtags?: string[];
}): Promise<Post> => {
  try {
    console.log('💾 Saving post after minting:', mintingData);
    
    const postData: CreatePostRequest = {
      tokenId: mintingData.tokenId,
      title: mintingData.title,
      content: mintingData.description || mintingData.title, // content 필드 추가
      description: mintingData.description,
      contentType: mintingData.contentType,
      ipfsHash: mintingData.ipfsHash,
      metadataUri: mintingData.metadataUri,
      creatorAddress: mintingData.creatorAddress,
      price: mintingData.price || 0,
      hashtags: mintingData.hashtags || []
    };
    
    const response = await apiClient.post<ApiResponse<Post>>('/posts', postData);
    
    if (!response.data.success) {
      const errorMessage = typeof response.data.error === 'string' 
        ? response.data.error 
        : response.data.error?.message || 'Failed to save post after minting';
      throw new Error(errorMessage);
    }
    
    console.log('✅ Post saved after minting:', response.data.data);
    return response.data.data;
  } catch (error) {
    console.error('❌ Error saving post after minting:', error);
    throw error;
  }
};

/**
 * 게시물 조회
 */
export const getPost = async (postId: string): Promise<Post> => {
  try {
    const response = await apiClient.get<ApiResponse<Post>>(`/posts/${postId}`);
    return response.data.data;
  } catch (error) {
    console.error('❌ Error fetching post:', error);
    throw error;
  }
};

/**
 * 게시물 검색
 */
export const searchPosts = async (query: string, page: number = 1, limit: number = 20): Promise<PostListResponse> => {
  try {
    const response = await apiClient.get<ApiResponse<PostListResponse>>('/posts/search', {
      params: { q: query, page, limit }
    });
    return response.data.data;
  } catch (error) {
    console.error('❌ Error searching posts:', error);
    throw error;
  }
};

/**
 * 게시물 좋아요
 */
export const likePost = async (postId: string, userAddress: string): Promise<LikeResponse> => {
  try {
    const response = await apiClient.post<ApiResponse<LikeResponse>>(`/posts/${postId}/like`, {
      userAddress
    });
    return response.data.data;
  } catch (error) {
    console.error('❌ Error liking post:', error);
    throw error;
  }
};

/**
 * 게시물 좋아요 취소
 */
export const unlikePost = async (postId: string, userAddress: string): Promise<LikeResponse> => {
  try {
    const response = await apiClient.delete<ApiResponse<LikeResponse>>(`/posts/${postId}/like`, {
      data: { userAddress }
    });
    return response.data.data;
  } catch (error) {
    console.error('❌ Error unliking post:', error);
    throw error;
  }
};

/**
 * 댓글 목록 조회 (중복 제거됨)
 */
export const getComments = async (postId: string, page: number = 1, limit: number = 20): Promise<CommentResponse> => {
  try {
    const response = await apiClient.get<ApiResponse<CommentResponse>>(`/posts/${postId}/comments`, {
      params: { page, limit }
    });
    return response.data.data;
  } catch (error) {
    console.error('❌ Error fetching comments:', error);
    throw error;
  }
};

/**
 * 게시물 조회수 증가
 */
export const incrementViewCount = async (postId: string, userAddress?: string): Promise<void> => {
  try {
    await apiClient.post(`/posts/${postId}/view`, {
      userAddress: userAddress || 'anonymous'
    });
  } catch (error) {
    console.error('❌ Error incrementing view count:', error);
    // 조회수 증가 실패는 치명적이지 않으므로 에러를 던지지 않음
  }
};

/**
 * 게시물 공유
 */
export const sharePost = async (postId: string, userAddress: string): Promise<{ success: boolean; message: string }> => {
  try {
    const response = await apiClient.post<ApiResponse<{ success: boolean; message: string }>>(`/posts/${postId}/share`, {
      userAddress
    });
    return response.data.data;
  } catch (error) {
    console.error('❌ Error sharing post:', error);
    throw error;
  }
};

/**
 * 해시태그별 게시물 검색
 */
export const searchPostsByHashtag = async (hashtag: string, page: number = 1, limit: number = 20): Promise<PostListResponse> => {
  try {
    const response = await apiClient.get<ApiResponse<PostListResponse>>('/posts/search', {
      params: { hashtag, page, limit }
    });
    return response.data.data;
  } catch (error) {
    console.error('❌ Error searching posts by hashtag:', error);
    throw error;
  }
};

/**
 * 인기 게시물 조회
 */
export const getPopularPosts = async (page: number = 1, limit: number = 20): Promise<PostListResponse> => {
  try {
    const response = await apiClient.get<ApiResponse<PostListResponse>>('/posts/popular', {
      params: { page, limit }
    });
    return response.data.data;
  } catch (error) {
    console.error('❌ Error fetching popular posts:', error);
    throw error;
  }
};

/**
 * 최신 게시물 조회
 */
export const getLatestPosts = async (page: number = 1, limit: number = 20): Promise<PostListResponse> => {
  try {
    const response = await apiClient.get<ApiResponse<PostListResponse>>('/posts/latest', {
      params: { page, limit }
    });
    return response.data.data;
  } catch (error) {
    console.error('❌ Error fetching latest posts:', error);
    throw error;
  }
};

/**
 * 게시물 통계 조회
 */
export const getPostStats = async (postId: string): Promise<{
  viewCount: number;
  likeCount: number;
  commentCount: number;
  shareCount: number;
}> => {
  try {
    const post = await getPost(postId);
    return {
      viewCount: post.engagement.viewCount,
      likeCount: post.engagement.likeCount,
      commentCount: post.engagement.commentCount,
      shareCount: post.engagement.shareCount,
    };
  } catch (error) {
    console.error('❌ Error fetching post stats:', error);
    throw error;
  }
};

/**
 * 좋아요 상태 확인
 */
export const checkLikeStatus = async (postId: string, userAddress: string): Promise<boolean> => {
  try {
    // 좋아요 상태를 확인하는 별도 API가 있다면 사용
    // 현재는 게시물 정보에서 확인
    const post = await getPost(postId);
    // 실제로는 좋아요 테이블에서 확인해야 함
    return false; // 임시로 false 반환
  } catch (error) {
    console.error('❌ Error checking like status:', error);
    return false;
  }
};

/**
 * 게시물 삭제 (관리자 전용)
 */
export const deletePost = async (postId: string, adminAddress: string): Promise<{ success: boolean; message: string }> => {
  try {
    const response = await apiClient.delete<ApiResponse<{ success: boolean; message: string }>>(`/posts/${postId}`, {
      data: { adminAddress }
    });
    return response.data.data;
  } catch (error) {
    console.error('❌ Error deleting post:', error);
    throw error;
  }
};
