'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { getFollowing, type FollowingResponse } from '@/lib/services/userService';
import { type User } from '@/lib/api';

interface FollowingPageProps {}

export default function FollowingPage({}: FollowingPageProps) {
  const params = useParams();
  const router = useRouter();
  const address = params.address as string;

  const [following, setFollowing] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  const loadFollowing = async (pageNum: number = 1) => {
    try {
      setIsLoading(true);
      const response = await getFollowing(address, pageNum, 20);
      
      if (pageNum === 1) {
        setFollowing(response.data.following);
      } else {
        setFollowing(prev => [...prev, ...response.data.following]);
      }
      
      setHasMore(response.data.pagination.hasNext);
      setError(null);
    } catch (error) {
      console.error('❌ Error loading following:', error);
      setError('팔로잉 목록을 불러오는 중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (address) {
      loadFollowing();
    }
  }, [address]);

  const loadMore = () => {
    if (!isLoading && hasMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      loadFollowing(nextPage);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      {/* 헤더 */}
      <div className="max-w-md mx-auto bg-white rounded-lg shadow-sm mb-4">
        <div className="flex items-center p-4 border-b">
          <button 
            onClick={() => router.back()}
            className="mr-4 p-2 hover:bg-gray-100 rounded-full"
          >
            ←
          </button>
          <h1 className="text-lg font-semibold">팔로잉</h1>
        </div>

        {/* 팔로잉 목록 */}
        <div className="divide-y">
          {isLoading && following.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              팔로잉 목록을 불러오는 중...
            </div>
          ) : error ? (
            <div className="p-8 text-center text-red-500">
              {error}
            </div>
          ) : following.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              아직 팔로잉하는 사용자가 없습니다.
            </div>
          ) : (
            <>
              {following.map((user) => (
                <Link 
                  key={user.walletAddress}
                  href={`/profile/${user.walletAddress}`}
                  className="flex items-center p-4 hover:bg-gray-50 transition-colors"
                >
                  {/* 프로필 이미지 */}
                  <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-200 mr-3">
                    {user.profileImage ? (
                      <img 
                        src={`https://ipfs.io/ipfs/${user.profileImage}`}
                        alt={user.displayName || user.nickname}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.src = `https://gateway.pinata.cloud/ipfs/${user.profileImage}`;
                        }}
                      />
                    ) : (
                      <div className="w-full h-full bg-blue-500 flex items-center justify-center text-white font-bold">
                        {user.nickname ? user.nickname.charAt(0).toUpperCase() : 'U'}
                      </div>
                    )}
                  </div>

                  {/* 사용자 정보 */}
                  <div className="flex-1">
                    <div className="flex items-center">
                      <span className="font-medium text-gray-900">
                        {user.displayName || user.nickname}
                      </span>
                      {user.isVerified && (
                        <span className="ml-1 text-blue-500" title="인증된 사용자">✓</span>
                      )}
                    </div>
                    <div className="text-sm text-gray-500">
                      @{user.nickname}
                    </div>
                    <div className="text-xs text-gray-400">
                      팔로워 {user.followersCount || 0}명
                    </div>
                  </div>
                </Link>
              ))}

              {/* 더 보기 버튼 */}
              {hasMore && (
                <div className="p-4">
                  <button
                    onClick={loadMore}
                    disabled={isLoading}
                    className="w-full py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors disabled:opacity-50"
                  >
                    {isLoading ? '로딩 중...' : '더 보기'}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
