/**
 * Share Button Component
 * 간단한 공유 모달
 */

'use client';

import { useState, memo } from 'react';
import { createPortal } from 'react-dom';
import { toast } from 'sonner';
import QRCode from 'qrcode';

interface ShareButtonProps {
  postId: string;
  title: string;
  description?: string;
}

interface Friend {
  address: string;
  nickname: string;
  profileImage?: string;
}

const ShareButtonComponent = ({ postId, title, description }: ShareButtonProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [showQR, setShowQR] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [friends, setFriends] = useState<Friend[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Friend[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const shareUrl = typeof window !== 'undefined' 
    ? `${window.location.origin}/post/${postId}` 
    : '';

  // 친구 목록 로드
  const loadFriends = async () => {
    if (friends.length > 0) return; // 이미 로드했으면 스킵
    
    setIsLoading(true);
    try {
      const jwt = localStorage.getItem('web3-sns-jwt');
      if (!jwt) {
        setIsLoading(false);
        return;
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/v1/users/me`,
        { headers: { Authorization: `Bearer ${jwt}` } }
      );

      if (response.ok) {
        const data = await response.json();
        const userAddress = data.data?.user?.walletAddress;
        
        if (userAddress) {
          const followingRes = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/v1/users/${userAddress}/following`,
            { headers: { Authorization: `Bearer ${jwt}` } }
          );

          if (followingRes.ok) {
            const followingData = await followingRes.json();
            const users = followingData.data?.following || [];
            setFriends(users.slice(0, 12).map((u: any) => ({
              address: u.walletAddress || u.address,
              nickname: u.nickname,
              profileImage: u.profileImage,
            })));
          }
        }
      }
    } catch (error) {
      console.error('Failed to load friends:', error);
    }
    setIsLoading(false);
  };

  // 검색
  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    try {
      const jwt = localStorage.getItem('web3-sns-jwt');
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/v1/search/users?q=${encodeURIComponent(query)}`,
        { headers: { Authorization: `Bearer ${jwt}` } }
      );

      if (response.ok) {
        const data = await response.json();
        const users = data.data?.users || [];
        setSearchResults(users.slice(0, 12).map((u: any) => ({
          address: u.walletAddress || u.address,
          nickname: u.nickname,
          profileImage: u.profileImage,
        })));
      }
    } catch (error) {
      console.error('Search failed:', error);
    }
  };

  // 친구에게 공유
  const shareToFriend = (friend: Friend) => {
    toast.success(`${friend.nickname}님에게 공유했습니다`);
    setIsOpen(false);
  };

  // 링크 복사
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success('링크가 복사되었습니다');
      setIsOpen(false);
    } catch (error) {
      toast.error('링크 복사에 실패했습니다');
    }
  };

  // QR 코드 생성
  const generateQR = async () => {
    try {
      const dataUrl = await QRCode.toDataURL(shareUrl, {
        width: 300,
        margin: 2,
      });
      setQrDataUrl(dataUrl);
      setShowQR(true);
      setIsOpen(false);
    } catch (error) {
      toast.error('QR 코드 생성에 실패했습니다');
    }
  };

  // SNS 공유
  const shareToTwitter = () => {
    const text = encodeURIComponent(title);
    const url = encodeURIComponent(shareUrl);
    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, '_blank', 'width=550,height=420');
    setIsOpen(false);
  };

  const shareToFacebook = () => {
    const url = encodeURIComponent(shareUrl);
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, '_blank', 'width=550,height=420');
    setIsOpen(false);
  };

  const shareToMessenger = () => {
    const url = encodeURIComponent(shareUrl);
    window.open(`https://www.facebook.com/dialog/send?link=${url}`, '_blank');
    setIsOpen(false);
  };

  const shareToWhatsApp = () => {
    const text = encodeURIComponent(`${title}\n${shareUrl}`);
    window.open(`https://wa.me/?text=${text}`, '_blank');
    setIsOpen(false);
  };

  const shareToEmail = () => {
    const subject = encodeURIComponent(title);
    const body = encodeURIComponent(`${description || ''}\n\n${shareUrl}`);
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
    setIsOpen(false);
  };

  return (
    <>
      {/* Share Button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen(prev => !prev);
          if (!isOpen) loadFriends(); // 열 때 친구 로드
        }}
        className="h-14 w-14 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-sm flex items-center justify-center transition-all"
        aria-label="Share"
      >
        <svg
          className="w-7 h-7 text-white"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M7.217 10.907a2.25 2.25 0 100 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186l9.566-5.314m-9.566 7.5l9.566 5.314m0 0a2.25 2.25 0 103.935 2.186 2.25 2.25 0 00-3.935-2.186zm0-12.814a2.25 2.25 0 103.933-2.185 2.25 2.25 0 00-3.933 2.185z"
          />
        </svg>
      </button>

      {/* Share Modal - Using Portal */}
      {isOpen && typeof document !== 'undefined' && createPortal(
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-[9999] p-4"
          onClick={() => setIsOpen(false)}
        >
          <div
            className="bg-white rounded-2xl w-full max-w-lg max-h-[85vh] flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">공유</h2>
              <button
                onClick={() => setIsOpen(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
              >
                ✕
              </button>
            </div>

            {/* Search */}
            <div className="p-4 border-b border-gray-100">
              <div className="relative">
                <svg
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  placeholder="검색"
                  className="w-full pl-10 pr-4 py-2 bg-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Friends List */}
            <div className="flex-1 overflow-y-auto p-4">
              {isLoading ? (
                <div className="text-center py-8 text-gray-500">로딩 중...</div>
              ) : searchQuery ? (
                // 검색 결과
                searchResults.length > 0 ? (
                  <div className="grid grid-cols-4 gap-4">
                    {searchResults.map((friend) => (
                      <button
                        key={friend.address}
                        onClick={() => shareToFriend(friend)}
                        className="flex flex-col items-center space-y-2 hover:opacity-70 transition-opacity"
                      >
                        <div className="w-16 h-16 rounded-full overflow-hidden bg-gray-200">
                          {friend.profileImage ? (
                            <img
                              src={`https://gateway.pinata.cloud/ipfs/${friend.profileImage}`}
                              alt={friend.nickname}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-400 text-xl">
                              👤
                            </div>
                          )}
                        </div>
                        <span className="text-xs text-gray-900 max-w-full truncate text-center">
                          {friend.nickname}
                        </span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">검색 결과가 없습니다</div>
                )
              ) : (
                // 친구 목록
                friends.length > 0 ? (
                  <div className="grid grid-cols-4 gap-4">
                    {friends.map((friend) => (
                      <button
                        key={friend.address}
                        onClick={() => shareToFriend(friend)}
                        className="flex flex-col items-center space-y-2 hover:opacity-70 transition-opacity"
                      >
                        <div className="w-16 h-16 rounded-full overflow-hidden bg-gray-200">
                          {friend.profileImage ? (
                            <img
                              src={`https://gateway.pinata.cloud/ipfs/${friend.profileImage}`}
                              alt={friend.nickname}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-400 text-xl">
                              👤
                            </div>
                          )}
                        </div>
                        <span className="text-xs text-gray-900 max-w-full truncate text-center">
                          {friend.nickname}
                        </span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <p className="text-sm">팔로우한 친구가 없습니다</p>
                    <p className="text-xs mt-1">친구를 팔로우하고 공유해보세요!</p>
                  </div>
                )
              )}
            </div>

            {/* Share Options */}
            <div className="border-t border-gray-200 p-4 bg-gray-50">
              <div className="grid grid-cols-4 gap-4">
              <button
                onClick={copyLink}
                className="flex flex-col items-center space-y-2 p-3 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center">
                  <svg className="w-7 h-7 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                  </svg>
                </div>
                <span className="text-xs text-gray-700 font-medium">링크 복사</span>
              </button>

              <button
                onClick={shareToFacebook}
                className="flex flex-col items-center space-y-2 p-3 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center">
                  <svg className="w-7 h-7 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                </div>
                <span className="text-xs text-gray-700 font-medium">Facebook</span>
              </button>

              <button
                onClick={shareToMessenger}
                className="flex flex-col items-center space-y-2 p-3 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center">
                  <svg className="w-7 h-7 text-blue-500" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 0C5.373 0 0 4.975 0 11.111c0 3.498 1.744 6.614 4.469 8.654V24l4.088-2.242c1.092.3 2.246.464 3.443.464 6.627 0 12-4.974 12-11.11C24 4.975 18.627 0 12 0zm1.191 14.963l-3.055-3.26-5.963 3.26L10.732 8l3.131 3.259L19.752 8l-6.561 6.963z"/>
                  </svg>
                </div>
                <span className="text-xs text-gray-700 font-medium">Messenger</span>
              </button>

              <button
                onClick={shareToWhatsApp}
                className="flex flex-col items-center space-y-2 p-3 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center">
                  <svg className="w-7 h-7 text-green-500" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.890-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                  </svg>
                </div>
                <span className="text-xs text-gray-700 font-medium">WhatsApp</span>
              </button>

              <button
                onClick={shareToEmail}
                className="flex flex-col items-center space-y-2 p-3 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center">
                  <svg className="w-7 h-7 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <span className="text-xs text-gray-700 font-medium">Email</span>
              </button>

              <button
                onClick={shareToTwitter}
                className="flex flex-col items-center space-y-2 p-3 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center">
                  <svg className="w-6 h-6 text-gray-900" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                  </svg>
                </div>
                <span className="text-xs text-gray-700 font-medium">X</span>
              </button>

              <button
                onClick={generateQR}
                className="flex flex-col items-center space-y-2 p-3 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center">
                  <svg className="w-7 h-7 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                  </svg>
                </div>
                <span className="text-xs text-gray-700 font-medium">QR 코드</span>
              </button>
            </div>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* QR Code Modal - Using Portal */}
      {showQR && typeof document !== 'undefined' && createPortal(
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-[9999] p-4"
          onClick={() => setShowQR(false)}
        >
          <div
            className="bg-white rounded-2xl p-6 max-w-sm w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">QR 코드</h3>
              <button
                onClick={() => setShowQR(false)}
                className="text-gray-400 hover:text-gray-600 text-xl"
              >
                ✕
              </button>
            </div>

            <div className="flex flex-col items-center space-y-4">
              {qrDataUrl && (
                <img
                  src={qrDataUrl}
                  alt="QR Code"
                  className="w-64 h-64 border-4 border-gray-100 rounded-lg"
                />
              )}

              <p className="text-sm text-gray-600 text-center">
                QR 코드를 스캔하여 이 게시물을 공유하세요
              </p>

              <button
                onClick={() => {
                  const link = document.createElement('a');
                  link.href = qrDataUrl;
                  link.download = `qr-code-${postId}.png`;
                  link.click();
                  toast.success('QR 코드가 다운로드되었습니다');
                }}
                className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
              >
                다운로드
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
};

export const ShareButton = memo(ShareButtonComponent);
