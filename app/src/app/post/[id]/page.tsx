/**
 * Post Detail Page
 * 게시물 상세 페이지 (좋아요, 댓글, 북마크, 공유)
 */

'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { LikeButton } from '@/components/LikeButton';
import { BookmarkButton } from '@/components/BookmarkButton';
import { ShareButton } from '@/components/ShareButton';
import { CommentList } from '@/components/CommentList';
import { CommentForm } from '@/components/CommentForm';

interface Post {
  id: string;
  title: string;
  content: string;
  mediaUrl?: string;
  mediaType?: 'image' | 'video';
  creator: {
    address: string;
    nickname: string;
    displayName?: string;
    profileImage?: string;
    isVerified?: boolean;
  };
  createdAt: string;
  likeCount: number;
  isLiked: boolean;
  isBookmarked: boolean;
  commentCount: number;
  viewCount: number;
  nft?: {
    tokenId: string;
    price: string;
    isForSale: boolean;
  };
}

export default function PostDetailPage() {
  const params = useParams();
  const router = useRouter();
  const postId = params.id as string;

  const [post, setPost] = useState<Post | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadPost();
  }, [postId]);

  const loadPost = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/v1/posts/${postId}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('web3-sns-jwt')}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error('Failed to load post');
      }

      const result = await response.json();
      setPost(result.data);
    } catch (error) {
      console.error('❌ Post loading error:', error);
      setError('게시물을 불러오는데 실패했습니다');
      toast.error('게시물을 불러오는데 실패했습니다');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-sm p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/3" />
            <div className="h-64 bg-gray-200 rounded" />
            <div className="space-y-2">
              <div className="h-4 bg-gray-200 rounded" />
              <div className="h-4 bg-gray-200 rounded w-2/3" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => router.back()}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            돌아가기
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
          <button
            onClick={() => router.back()}
            className="p-2 hover:bg-gray-100 rounded-full"
          >
            ←
          </button>
          <h1 className="text-lg font-semibold">게시물</h1>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto p-4">
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          {/* Author Info */}
          <Link
            href={`/profile/${post.creator.address}`}
            className="flex items-center gap-3 p-4 hover:bg-gray-50 transition-colors"
          >
            {/* Avatar */}
            <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-200">
              {post.creator.profileImage ? (
                <img
                  src={`https://gateway.pinata.cloud/ipfs/${post.creator.profileImage}`}
                  alt={post.creator.displayName || post.creator.nickname}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-blue-500 flex items-center justify-center text-white font-bold">
                  {post.creator.nickname.charAt(0).toUpperCase()}
                </div>
              )}
            </div>

            {/* Name */}
            <div className="flex-1">
              <div className="flex items-center gap-1">
                <span className="font-medium text-gray-900">
                  {post.creator.displayName || post.creator.nickname}
                </span>
                {post.creator.isVerified && (
                  <span className="text-blue-500" title="인증된 사용자">
                    ✓
                  </span>
                )}
              </div>
              <div className="text-sm text-gray-500">@{post.creator.nickname}</div>
            </div>

            {/* Date */}
            <div className="text-sm text-gray-500">
              {new Date(post.createdAt).toLocaleDateString()}
            </div>
          </Link>

          {/* Media */}
          {post.mediaUrl && (
            <div className="relative bg-black">
              {post.mediaType === 'video' ? (
                <video
                  src={`https://gateway.pinata.cloud/ipfs/${post.mediaUrl}`}
                  className="w-full max-h-[600px] object-contain"
                  controls
                  playsInline
                />
              ) : (
                <img
                  src={`https://gateway.pinata.cloud/ipfs/${post.mediaUrl}`}
                  alt={post.title}
                  className="w-full max-h-[600px] object-contain"
                />
              )}
            </div>
          )}

          {/* Content */}
          <div className="p-4">
            {/* Title */}
            <h2 className="text-xl font-bold text-gray-900 mb-2">{post.title}</h2>

            {/* Text */}
            <p className="text-gray-700 whitespace-pre-wrap mb-4">{post.content}</p>

            {/* NFT Info */}
            {post.nft && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">NFT #{post.nft.tokenId}</p>
                    <p className="font-medium text-gray-900">{post.nft.price} USDC</p>
                  </div>
                  {post.nft.isForSale && (
                    <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                      구매하기
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Stats */}
            <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
              <span>{post.viewCount.toLocaleString()} 조회</span>
              <span>{post.commentCount}개의 댓글</span>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between border-t border-b border-gray-200 py-2">
              <div className="flex items-center gap-2">
                <LikeButton
                  postId={post.id}
                  initialLikes={post.likeCount}
                  initialIsLiked={post.isLiked}
                />
                <button className="p-2 rounded-full hover:bg-gray-100">
                  <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.444 3 12c0 2.104.859 4.023 2.273 5.48.432.447.74 1.04.586 1.641a4.483 4.483 0 01-.923 1.785A5.969 5.969 0 006 21c1.282 0 2.47-.402 3.445-1.087.81.22 1.668.337 2.555.337z" />
                  </svg>
                </button>
              </div>
              <div className="flex items-center gap-2">
                <BookmarkButton
                  postId={post.id}
                  initialIsBookmarked={post.isBookmarked}
                />
                <ShareButton postId={post.id} title={post.title} description={post.content} />
              </div>
            </div>
          </div>

          {/* Comments Section */}
          <div className="p-4 border-t border-gray-200">
            {/* Comment Form */}
            <div className="mb-6">
              <CommentForm postId={post.id} onCommentAdded={loadPost} />
            </div>

            {/* Comment List */}
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">
                  댓글 {post.commentCount}개
                </h3>
                {/* Sort Options */}
                <select className="text-sm text-gray-600 border-none outline-none">
                  <option value="popular">인기순</option>
                  <option value="latest">최신순</option>
                </select>
              </div>

              <CommentList postId={post.id} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
