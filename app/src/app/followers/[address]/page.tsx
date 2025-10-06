'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { getFollowers, type FollowersResponse } from '@/lib/services/userService';
import { type User } from '@/lib/api';

interface FollowersPageProps {}

export default function FollowersPage({}: FollowersPageProps) {
  const params = useParams();
  const router = useRouter();
  const address = params.address as string;

  const [followers, setFollowers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  const loadFollowers = async (pageNum: number = 1) => {
    try {
      setIsLoading(true);
      const response = await getFollowers(address, pageNum, 20);
      
      if (pageNum === 1) {
        setFollowers(response.data.followers);
      } else {
        setFollowers(prev => [...prev, ...response.data.followers]);
      }
      
      setHasMore(response.data.pagination.hasNext);
      setError(null);
    } catch (error) {
      console.error('❌ Error loading followers:', error);
      setError('팔로워 목록을 불러오는 중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (address) {
      loadFollowers();
    }
  }, [address]);

  const loadMore = () => {
    if (!isLoading && hasMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      loadFollowers(nextPage);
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
          <h1 className="text-lg font-semibold">팔로워</h1>
        </div>

        {/* 팔로워 목록 */}
        <div className="divide-y">
          {isLoading && followers.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              팔로워 목록을 불러오는 중...
            </div>
          ) : error ? (
            <div className="p-8 text-center text-red-500">
              {error}
            </div>
          ) : followers.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              아직 팔로워가 없습니다.
            </div>
          ) : (
            <>
              {followers.map((follower) => (
                <Link 
                  key={follower.walletAddress}
                  href={`/profile/${follower.walletAddress}`}
                  className="flex items-center p-4 hover:bg-gray-50 transition-colors"
                >
                  {/* 프로필 이미지 */}
                  <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-200 mr-3">
                    {follower.profileImage ? (
                      <img 
                        src={`https://ipfs.io/ipfs/${follower.profileImage}`}
                        alt={follower.displayName || follower.nickname}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.src = `https://gateway.pinata.cloud/ipfs/${follower.profileImage}`;
                        }}
                      />
                    ) : (
                      <div className="w-full h-full bg-blue-500 flex items-center justify-center text-white font-bold">
                        {follower.nickname ? follower.nickname.charAt(0).toUpperCase() : 'U'}
                      </div>
                    )}
                  </div>

                  {/* 사용자 정보 */}
                  <div className="flex-1">
                    <div className="flex items-center">
                      <span className="font-medium text-gray-900">
                        {follower.displayName || follower.nickname}
                      </span>
                      {follower.isVerified && (
                        <span className="ml-1 text-blue-500" title="인증된 사용자">✓</span>
                      )}
                    </div>
                    <div className="text-sm text-gray-500">
                      @{follower.nickname}
                    </div>
                    <div className="text-xs text-gray-400">
                      팔로워 {follower.followersCount || 0}명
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
