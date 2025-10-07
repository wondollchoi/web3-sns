/**
 * Like Button Component
 * 낙관적 업데이트 + 에러 롤백
 */

'use client';

import { useState } from 'react';
import { toast } from 'sonner';

interface LikeButtonProps {
  postId: string;
  initialLikes: number;
  initialIsLiked: boolean;
  onLikeChange?: (liked: boolean, newCount: number) => void;
}

export function LikeButton({
  postId,
  initialLikes,
  initialIsLiked,
  onLikeChange,
}: LikeButtonProps) {
  const [likes, setLikes] = useState(initialLikes);
  const [isLiked, setIsLiked] = useState(initialIsLiked);
  const [isLoading, setIsLoading] = useState(false);

  const handleLike = async () => {
    if (isLoading) return;

    // Get user wallet address
    const token = localStorage.getItem('web3-sns-jwt');
    if (!token) {
      toast.error('로그인이 필요합니다');
      return;
    }

    // Decode JWT to get wallet address (simple base64 decode)
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const userAddress = payload.walletAddress;

      if (!userAddress) {
        toast.error('사용자 정보를 찾을 수 없습니다');
        return;
      }

      // 낙관적 업데이트
      const previousLikes = likes;
      const previousIsLiked = isLiked;

      const newIsLiked = !isLiked;
      const newLikes = newIsLiked ? likes + 1 : likes - 1;

      setIsLiked(newIsLiked);
      setLikes(newLikes);
      onLikeChange?.(newIsLiked, newLikes);

      setIsLoading(true);

      // POST request with userAddress in body (toggle API)
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/v1/posts/${postId}/like`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ userAddress }),
        }
      );

      if (!response.ok) {
        throw new Error('Failed to update like');
      }

      const data = await response.json();

      // 서버 응답으로 실제 값 업데이트
      if (data.data?.likeCount !== undefined) {
        setLikes(data.data.likeCount);
        setIsLiked(data.data.liked);
      }
    } catch (error) {
      console.error('❌ Like error:', error);

      // 에러 발생 시 롤백
      const previousLikes = likes;
      const previousIsLiked = isLiked;
      setIsLiked(previousIsLiked);
      setLikes(previousLikes);
      onLikeChange?.(previousIsLiked, previousLikes);

      toast.error('좋아요 처리에 실패했습니다');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      onClick={handleLike}
      disabled={isLoading}
      className="flex items-center gap-2 px-4 py-2 rounded-full hover:bg-gray-100 transition-all disabled:opacity-50"
      aria-label={isLiked ? 'Unlike' : 'Like'}
    >
      {/* Heart Icon */}
      <svg
        className={`w-6 h-6 transition-all ${
          isLiked
            ? 'fill-red-500 text-red-500 scale-110'
            : 'fill-none text-gray-600'
        }`}
        stroke="currentColor"
        strokeWidth="2"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
        />
      </svg>

      {/* Like Count */}
      <span className="text-sm font-medium text-gray-700">
        {likes > 0 && likes.toLocaleString()}
      </span>
    </button>
  );
}
