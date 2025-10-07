/**
 * Post Data Adapter
 * 백엔드 API 응답을 ModernPostCard 형식으로 변환
 */

import { Post as ModernPost } from '@/components/ModernPostCard';
import { Post as ApiPost } from '@/lib/api';

export function adaptBackendPostToModernPost(backendPost: any): ModernPost {
  // contentType에서 media type 판단
  const isVideo = backendPost.contentType?.startsWith('video') || false;
  
  // IPFS URL 생성
  const mediaHash = backendPost.ipfsHash || backendPost.mediaUrl || '';
  const mediaUrl = mediaHash ? `https://gateway.pinata.cloud/ipfs/${mediaHash}` : '';
  
  // 프로필 이미지 URL
  const avatarUrl = backendPost.creator?.profileImage 
    ? `https://gateway.pinata.cloud/ipfs/${backendPost.creator.profileImage}`
    : '';

  // 고유한 ID 생성 (tokenId를 우선으로)
  const uniqueId = backendPost.tokenId?.toString() || backendPost.id || `post-${Date.now()}-${Math.random()}`;

  return {
    id: uniqueId,
    type: isVideo ? 'video' : 'image',
    url: mediaUrl,
    thumbnail: isVideo ? mediaUrl : undefined,
    user: {
      name: backendPost.creator?.displayName || backendPost.creator?.nickname || 'Unknown',
      username: backendPost.creator?.nickname || 'unknown',
      avatar: avatarUrl,
    },
    caption: backendPost.description || backendPost.content || backendPost.title || '',
    title: backendPost.title || '',
    hashtags: backendPost.hashtags || [],
    likes: backendPost.engagement?.likeCount || backendPost.likeCount || 0,
    comments: backendPost.engagement?.commentCount || backendPost.commentCount || 0,
    shares: backendPost.engagement?.shareCount || 0,
    pstPrice: backendPost.price || backendPost.salePriceUSDC ? `${backendPost.price || backendPost.salePriceUSDC}` : undefined,
    isLiked: backendPost.isLiked || false,
    isBookmarked: backendPost.isBookmarked || false,
  };
}

export function adaptBackendPostsToModernPosts(backendPosts: ApiPost[]): ModernPost[] {
  return backendPosts.map(adaptBackendPostToModernPost);
}

