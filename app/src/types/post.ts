/**
 * Post-related TypeScript types for the Web3 SNS platform
 */

export interface PostUser {
  name: string;
  username: string;
  avatar: string;
  walletAddress?: string;
}

export interface Post {
  id: string;
  type: 'video' | 'image';
  url: string;
  thumbnail?: string;
  user: PostUser;
  caption: string;
  hashtags?: string[];
  likes: number;
  comments: number;
  shares: number;
  pstPrice?: string;
  isLiked?: boolean;
  createdAt?: string;
  tokenId?: string;
  ipfsHash?: string;
}

export interface PostInteractionHandlers {
  onLike: (id: string) => void;
  onComment: (id: string) => void;
  onShare: (id: string) => void;
  onPurchase: (id: string) => void;
}

export interface FeedState {
  posts: Post[];
  currentIndex: number;
  isLoading: boolean;
  hasMore: boolean;
}

// 백엔드 API 응답 타입
export interface BackendPost {
  tokenId: string;
  title?: string;
  description?: string;
  ipfsHash?: string;
  contentType?: string;
  price?: string;
  creatorAddress: string;
  createdAt: string;
  likeCount?: number;
  commentCount?: number;
  hashtags?: string[];
  creator?: {
    address: string;
    nickname?: string;
    displayName?: string;
    profileImage?: string;
    isVerified?: boolean;
  };
}

// 백엔드 데이터를 프론트엔드 Post로 변환
export function transformBackendPost(backendPost: BackendPost): Post {
  const isVideo = backendPost.contentType?.startsWith('video/');
  const ipfsUrl = backendPost.ipfsHash
    ? `https://gateway.pinata.cloud/ipfs/${backendPost.ipfsHash}`
    : '';

  return {
    id: backendPost.tokenId.toString(),
    type: isVideo ? 'video' : 'image',
    url: ipfsUrl,
    thumbnail: isVideo ? ipfsUrl : undefined,
    user: {
      name: backendPost.creator?.displayName || backendPost.creator?.nickname || 'Anonymous',
      username: backendPost.creator?.nickname || backendPost.creatorAddress.slice(0, 8),
      avatar: backendPost.creator?.profileImage
        ? `https://ipfs.io/ipfs/${backendPost.creator.profileImage}`
        : '',
      walletAddress: backendPost.creatorAddress,
    },
    caption: backendPost.description || backendPost.title || '',
    hashtags: backendPost.hashtags || [],
    likes: backendPost.likeCount || 0,
    comments: backendPost.commentCount || 0,
    shares: 0,
    pstPrice: backendPost.price ? `${Number(backendPost.price).toFixed(2)}` : undefined,
    isLiked: false,
    createdAt: backendPost.createdAt,
    tokenId: backendPost.tokenId,
    ipfsHash: backendPost.ipfsHash,
  };
}
