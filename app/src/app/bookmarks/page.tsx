/**
 * Bookmarks Page
 * 북마크한 게시물 목록
 */

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { useAccount } from 'wagmi';
import WebLayout from '@/components/WebLayout';

interface Post {
  id: string;
  tokenId: string;
  title: string;
  description: string;
  ipfsHash?: string;
  contentType?: string;
  creatorAddress: string;
  creatorNickname?: string;
  creatorProfileImage?: string;
  createdAt: string;
  likesCount?: number;
  commentsCount?: number;
}

export default function BookmarksPage() {
  const router = useRouter();
  const { address, isConnected } = useAccount();
  const [bookmarks, setBookmarks] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isConnected && address) {
      loadBookmarks();
    } else {
      setError('지갑을 연결해주세요');
      setIsLoading(false);
    }
  }, [address, isConnected]);

  const loadBookmarks = async () => {
    if (!address) return;

    try {
      setIsLoading(true);
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/v1/users/${address}/bookmarks`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('web3-sns-jwt')}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error('Failed to load bookmarks');
      }

      const result = await response.json();
      console.log('🔖 Bookmarks response:', result);
      setBookmarks(result.data?.bookmarks || []);
    } catch (error) {
      console.error('❌ Bookmarks loading error:', error);
      setError('북마크를 불러오는데 실패했습니다');
      toast.error('북마크를 불러오는데 실패했습니다');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveBookmark = async (postId: string) => {
    if (!address) return;

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/v1/users/${address}/bookmarks/${postId}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${localStorage.getItem('web3-sns-jwt')}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error('Failed to remove bookmark');
      }

      setBookmarks((prev) => prev.filter((post) => post.id !== postId));
      toast.success('북마크에서 제거되었습니다');
    } catch (error) {
      console.error('❌ Remove bookmark error:', error);
      toast.error('북마크 제거에 실패했습니다');
    }
  };

  if (isLoading) {
    return (
      <WebLayout title="북마크">
        <div className="bg-white rounded-xl shadow-sm p-4 mb-4">
          <div className="animate-pulse space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 bg-gray-200 rounded" />
            ))}
          </div>
        </div>
      </WebLayout>
    );
  }

  return (
    <WebLayout title="북마크">
      <main>
        {error ? (
          <div className="bg-white rounded-xl shadow-sm p-8 text-center">
            <p className="text-red-600">{error}</p>
          </div>
        ) : bookmarks.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-8 text-center">
            <div className="mb-4">
              <svg
                className="w-16 h-16 mx-auto text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              아직 북마크한 게시물이 없습니다
            </h3>
            <p className="text-sm text-gray-600">
              마음에 드는 게시물을 북마크해보세요
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {bookmarks.map((post) => (
              <div
                key={post.id}
                className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow"
              >
                <Link href={`/post/${post.id}`} className="block">
                  <div className="p-4">
                    {/* Author */}
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-200">
                        {post.creatorProfileImage ? (
                          <img
                            src={`https://gateway.pinata.cloud/ipfs/${post.creatorProfileImage}`}
                            alt={post.creatorNickname || 'User'}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-blue-500 flex items-center justify-center text-white font-bold">
                            {(post.creatorNickname || 'U').charAt(0).toUpperCase()}
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm text-gray-900 truncate">
                          {post.creatorNickname || post.creatorAddress.slice(0, 6) + '...'}
                        </div>
                        <div className="text-xs text-gray-500">
                          {new Date(post.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          handleRemoveBookmark(post.id);
                        }}
                        className="p-2 hover:bg-gray-100 rounded-full"
                      >
                        <svg
                          className="w-5 h-5 text-blue-600 fill-blue-600"
                          viewBox="0 0 24 24"
                        >
                          <path d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0z" />
                        </svg>
                      </button>
                    </div>

                    {/* Content */}
                    <h3 className="font-semibold text-gray-900 mb-1 line-clamp-1">
                      {post.title}
                    </h3>
                    <p className="text-sm text-gray-600 line-clamp-2 mb-3">
                      {post.description}
                    </p>

                    {/* Media Preview */}
                    {post.ipfsHash && (
                      <div className="mb-3 rounded-lg overflow-hidden">
                        {post.contentType?.startsWith('video') ? (
                          <video
                            src={`https://gateway.pinata.cloud/ipfs/${post.ipfsHash}`}
                            className="w-full max-h-48 object-cover"
                          />
                        ) : (
                          <img
                            src={`https://gateway.pinata.cloud/ipfs/${post.ipfsHash}`}
                            alt={post.title}
                            className="w-full max-h-48 object-cover"
                          />
                        )}
                      </div>
                    )}

                    {/* Stats */}
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span>❤️ {post.likesCount || 0}</span>
                      <span>💬 {post.commentsCount || 0}</span>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        )}
      </main>
    </WebLayout>
  );
}
