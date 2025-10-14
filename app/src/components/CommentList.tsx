/**
 * Comment List Component
 * 댓글 목록 (대댓글 지원)
 */

'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { CommentForm } from './CommentForm';

interface Comment {
  id: string;
  content: string;
  author: {
    address: string;
    nickname: string;
    displayName?: string;
    profileImage?: string;
    isVerified?: boolean;
    isAdmin?: boolean;
  };
  createdAt: string;
  likes?: number;
  isLiked?: boolean;
  replies?: Comment[];
}

interface CommentListProps {
  postId: string;
  sortBy?: 'popular' | 'latest';
}

export function CommentList({ postId, sortBy = 'popular' }: CommentListProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);

  useEffect(() => {
    loadComments();
  }, [postId, sortBy]);

  const loadComments = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/v1/posts/${postId}/comments?sort=${sortBy}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('web3-sns-jwt')}`,
          },
        }
      );

      if (!response.ok) throw new Error('Failed to load comments');

      const result = await response.json();
      console.log('📝 Comments API response:', result);
      console.log('📝 Comments data:', result.data);
      console.log('📝 Comments array:', result.data?.comments);
      setComments(result.data?.comments || []);
    } catch (error) {
      console.error('❌ Comment loading error:', error);
      toast.error('댓글을 불러오는데 실패했습니다');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLikeComment = async (commentId: string) => {
    // TODO: 댓글 좋아요 API 연동
    toast.success('댓글 좋아요!');
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="animate-pulse flex gap-3">
            <div className="w-8 h-8 bg-gray-200 rounded-full" />
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-gray-200 rounded w-1/4" />
              <div className="h-4 bg-gray-200 rounded w-3/4" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (comments.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p className="text-sm">아직 댓글이 없습니다</p>
        <p className="text-xs mt-1">첫 댓글을 작성해보세요!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {comments.map((comment) => (
        <CommentItem
          key={comment.id}
          comment={comment}
          postId={postId}
          onLike={handleLikeComment}
          onReply={(id) => setReplyingTo(id)}
          onCancelReply={() => setReplyingTo(null)}
          onReplySuccess={() => {
            setReplyingTo(null);
            loadComments();
          }}
          isReplying={replyingTo === comment.id}
        />
      ))}
    </div>
  );
}

interface CommentItemProps {
  comment: Comment;
  postId: string;
  onLike: (id: string) => void;
  onReply: (id: string) => void;
  onCancelReply: () => void;
  onReplySuccess: () => void;
  isReplying: boolean;
  isReply?: boolean;
}

function CommentItem({ 
  comment, 
  postId,
  onLike, 
  onReply, 
  onCancelReply,
  onReplySuccess,
  isReplying, 
  isReply = false 
}: CommentItemProps) {
  return (
    <div className={`flex gap-3 ${isReply ? 'ml-12' : ''}`}>
      {/* Avatar */}
      <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-200 flex-shrink-0">
        {comment.author.profileImage ? (
          <img
            src={`https://gateway.pinata.cloud/ipfs/${comment.author.profileImage}`}
            alt={comment.author.nickname}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-blue-500 flex items-center justify-center text-white text-xs font-bold">
            {comment.author.nickname.charAt(0).toUpperCase()}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        {/* Header */}
        <div className="flex items-center gap-2 mb-1">
          <span className="font-medium text-sm text-gray-900">
            {comment.author.nickname}
          </span>
          <span className="text-xs text-gray-500">
            {new Date(comment.createdAt).toLocaleDateString()}
          </span>
        </div>

        {/* Comment Text */}
        <p className="text-sm text-gray-700 whitespace-pre-wrap break-words">
          {comment.content}
        </p>

        {/* Actions */}
        <div className="flex items-center gap-4 mt-2">
          <button
            onClick={() => onLike(comment.id)}
            className="text-xs text-gray-500 hover:text-red-500 transition-colors"
          >
            ❤️ {comment.likes && comment.likes > 0 && comment.likes}
          </button>
          {!isReply && (
            <>
              <button
                onClick={() => isReplying ? onCancelReply() : onReply(comment.id)}
                className={`text-xs transition-colors ${
                  isReplying 
                    ? 'text-red-500 hover:text-red-600' 
                    : 'text-gray-500 hover:text-blue-500'
                }`}
              >
                {isReplying ? '취소' : '답글'}
              </button>
              {comment.replies && comment.replies.length > 0 && (
                <span className="text-xs text-gray-400">
                  답글 {comment.replies.length}개
                </span>
              )}
            </>
          )}
        </div>

        {/* Reply Form */}
        {isReplying && !isReply && (
          <div className="mt-3 p-3 bg-gray-50 rounded-lg">
            <div className="text-xs text-gray-600 mb-2">
              <span className="font-medium">{comment.author.nickname}</span>님에게 답글 작성
            </div>
            <CommentForm
              postId={postId}
              parentId={comment.id}
              onCommentAdded={onReplySuccess}
              placeholder={`${comment.author.nickname}님에게 답글...`}
              autoFocus
            />
          </div>
        )}

        {/* Replies */}
        {comment.replies && comment.replies.length > 0 && (
          <div className="mt-3 space-y-3">
            {comment.replies.map((reply) => (
              <CommentItem
                key={reply.id}
                comment={reply}
                postId={postId}
                onLike={onLike}
                onReply={onReply}
                onCancelReply={onCancelReply}
                onReplySuccess={onReplySuccess}
                isReplying={false}
                isReply={true}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
