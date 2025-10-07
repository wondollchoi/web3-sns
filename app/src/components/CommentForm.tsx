/**
 * Comment Form Component
 * 댓글 작성 폼 (멱등키 지원)
 */

'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { useAccount } from 'wagmi';

interface CommentFormProps {
  postId: string;
  parentId?: string;
  onCommentAdded?: () => void;
  placeholder?: string;
  autoFocus?: boolean;
}

export function CommentForm({
  postId,
  parentId,
  onCommentAdded,
  placeholder = '댓글을 입력하세요...',
  autoFocus = false,
}: CommentFormProps) {
  const { address, isConnected } = useAccount();
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isConnected || !address) {
      toast.error('지갑을 연결해주세요');
      return;
    }

    if (!content.trim()) {
      toast.error('댓글 내용을 입력해주세요');
      return;
    }

    if (content.length > 1000) {
      toast.error('댓글은 1000자 이하로 작성해주세요');
      return;
    }

    setIsSubmitting(true);

    // 멱등키 생성 (중복 제출 방지)
    const idempotencyKey = `comment-${postId}-${Date.now()}-${Math.random()}`;

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/v1/posts/${postId}/comments`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('web3-sns-jwt')}`,
            'idempotency-key': idempotencyKey,
          },
          body: JSON.stringify({
            userAddress: address,
            content: content.trim(),
            parentId,
          }),
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to post comment');
      }

      toast.success(parentId ? '답글이 작성되었습니다' : '댓글이 작성되었습니다');
      setContent('');
      onCommentAdded?.();
    } catch (error: any) {
      console.error('❌ Comment submission error:', error);
      toast.error(error.message || '댓글 작성에 실패했습니다');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-3">
      {/* Input */}
      <input
        type="text"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder={placeholder}
        autoFocus={autoFocus}
        disabled={isSubmitting}
        className="flex-1 px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:bg-gray-100"
        maxLength={1000}
      />

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isSubmitting || !content.trim()}
        className="px-6 py-2 bg-blue-600 text-white rounded-full font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isSubmitting ? '전송 중...' : '게시'}
      </button>
    </form>
  );
}
