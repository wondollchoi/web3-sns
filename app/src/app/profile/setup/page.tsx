"use client";

/**
 * 🎨 프로필 설정 페이지
 * 
 * 최초 로그인 시 또는 프로필 편집용
 */

import { useState, useEffect } from "react";
import { useAccount } from "wagmi";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";

export default function ProfileSetupPage() {
  const { address, isConnected } = useAccount();
  const router = useRouter();
  const { user, updateUser, isLoading: authLoading, error: authError } = useAuth();
  
  const [isSaving, setIsSaving] = useState(false);
  
  // 폼 데이터
  const [nickname, setNickname] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [isPublic, setIsPublic] = useState(true);
  const [allowDM, setAllowDM] = useState(true);

  // 프로필 데이터 초기화
  useEffect(() => {
    if (user) {
      setNickname(user.nickname);
      setDisplayName(user.displayName || "");
      setBio(user.bio || "");
      setIsPublic(user.settings.isPublic);
      setAllowDM(user.settings.allowDM);
    }
  }, [user]);

  // 프로필 저장
  const handleSave = async () => {
    if (!nickname.trim()) {
      alert("닉네임은 필수입니다.");
      return;
    }
    
    setIsSaving(true);
    
    try {
      // 프로필 이미지 업로드 (실제로는 IPFS)
      let profileImageHash: string | undefined;
      if (profileImage) {
        // 실제로는 IPFS 업로드 API 호출
        profileImageHash = "QmExample123..."; // Mock hash
      }
      
      const updates = {
        nickname: nickname.trim(),
        displayName: displayName.trim() || undefined,
        bio: bio.trim() || undefined,
        profileImage: profileImageHash,
        settings: {
          isPublic,
          allowDM,
          showEmail: false,
          notifications: {
            likes: true,
            comments: true,
            follows: true,
            mentions: true
          }
        }
      };
      
      console.log('📝 Sending profile updates:', updates);
      
      const success = await updateUser(updates);
      
      console.log('📝 Profile update result:', success);
      
      if (success) {
        alert("프로필이 저장되었습니다! 🎉");
        // 캐시 무효화를 위해 timestamp 추가
        router.push(`/profile/${address}?updated=${Date.now()}`);
      } else {
        alert("프로필 저장에 실패했습니다. 닉네임이 이미 사용 중일 수 있습니다.");
      }
      
    } catch (error) {
      console.error('Error saving profile:', error);
      alert("저장 중 오류가 발생했습니다.");
    } finally {
      setIsSaving(false);
    }
  };

  if (!isConnected) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">지갑 연결이 필요합니다</h1>
          <p className="text-gray-600">프로필을 설정하려면 먼저 지갑을 연결해주세요.</p>
        </div>
      </div>
    );
  }

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (authError) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4 text-red-600">오류 발생</h1>
          <p className="text-gray-600">{authError}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-2xl mx-auto px-4">
        {/* 헤더 */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {user ? "프로필 편집" : "프로필 설정"}
          </h1>
          <p className="text-gray-600">
            {user ? "프로필 정보를 수정할 수 있습니다." : "Web3 SNS에 오신 것을 환영합니다! 프로필을 설정해주세요."}
          </p>
          
          {/* 지갑 주소 표시 */}
          <div className="mt-4 p-3 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-600">
              <span className="font-medium">연결된 지갑:</span> {address}
              {user?.isAdmin && <span className="ml-2 px-2 py-1 bg-red-100 text-red-600 text-xs rounded">👑 관리자</span>}
            </p>
          </div>
        </div>

        {/* 프로필 폼 */}
        <div className="bg-white rounded-xl shadow-lg p-8 space-y-6">
          
          {/* 프로필 이미지 */}
          <div className="text-center">
            <div className="relative inline-block">
              <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center text-2xl">
                {profileImage ? (
                  <img 
                    src={URL.createObjectURL(profileImage)} 
                    alt="프로필" 
                    className="w-24 h-24 rounded-full object-cover"
                  />
                ) : (
                  "👤"
                )}
              </div>
              <label className="absolute bottom-0 right-0 bg-blue-600 text-white rounded-full w-6 h-6 flex items-center justify-center cursor-pointer hover:bg-blue-700">
                <span className="text-xs">📷</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setProfileImage(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>
            </div>
            <p className="text-sm text-gray-500 mt-2">프로필 이미지를 클릭해서 변경하세요</p>
          </div>

          {/* 닉네임 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              닉네임 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="예: coolguy123"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              maxLength={20}
            />
            <p className="text-xs text-gray-500 mt-1">
              영문, 숫자, 언더스코어만 사용 가능 (3-20자)
            </p>
          </div>

          {/* 표시명 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              표시명 (선택)
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="예: 멋진 개발자"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              maxLength={30}
            />
            <p className="text-xs text-gray-500 mt-1">
              한글, 특수문자 포함 가능한 실제 표시될 이름
            </p>
          </div>

          {/* 자기소개 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              자기소개
            </label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="자신을 소개해주세요..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              rows={4}
              maxLength={200}
            />
            <div className="text-xs text-gray-500 mt-1 text-right">
              {bio.length}/200자
            </div>
          </div>

          {/* 프라이버시 설정 */}
          <div className="border-t pt-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">프라이버시 설정</h3>
            
            <div className="space-y-4">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={isPublic}
                  onChange={(e) => setIsPublic(e.target.checked)}
                  className="mr-3"
                />
                <div>
                  <div className="font-medium">공개 프로필</div>
                  <div className="text-sm text-gray-500">다른 사용자가 내 프로필을 볼 수 있습니다</div>
                </div>
              </label>
              
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={allowDM}
                  onChange={(e) => setAllowDM(e.target.checked)}
                  className="mr-3"
                />
                <div>
                  <div className="font-medium">메시지 허용</div>
                  <div className="text-sm text-gray-500">다른 사용자가 메시지를 보낼 수 있습니다</div>
                </div>
              </label>
            </div>
          </div>

          {/* 저장 버튼 */}
          <div className="flex space-x-4 pt-6">
            <button
              onClick={() => router.back()}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
              disabled={isSaving}
            >
              취소
            </button>
            <button
              onClick={handleSave}
              disabled={!nickname.trim() || isSaving}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              {isSaving ? "저장 중..." : "저장하기"}
            </button>
          </div>
        </div>

        {/* 추가 정보 */}
        <div className="mt-8 text-center text-sm text-gray-500">
          <p>💡 프로필은 언제든지 수정할 수 있습니다.</p>
          <p>🔒 지갑 주소는 변경할 수 없습니다.</p>
        </div>
      </div>
    </div>
  );
}
