/**
 * 👤 Web3 사용자 시스템
 * 
 * 지갑 기반 회원가입/로그인:
 * 1. 지갑 연결 = 로그인
 * 2. 최초 연결 시 프로필 생성
 * 3. 닉네임, 프로필 이미지 설정
 * 4. 관리자 권한 체크
 */

// 👤 사용자 프로필 타입
export interface UserProfile {
  address: string;          // 지갑 주소 (Primary Key)
  nickname: string;         // 사용자 닉네임
  displayName?: string;     // 표시명 (닉네임과 다를 수 있음)
  bio?: string;            // 자기소개
  profileImage?: string;    // 프로필 이미지 IPFS 해시
  coverImage?: string;      // 커버 이미지 IPFS 해시
  isVerified: boolean;      // 인증 여부
  isAdmin: boolean;         // 관리자 여부
  joinedAt: Date;          // 가입일
  lastActiveAt: Date;      // 마지막 활동
  reputation: number;       // 평판 점수 (0-100)
  followersCount: number;   // 팔로워 수
  followingCount: number;   // 팔로잉 수
  postsCount: number;       // 게시물 수
  settings: {
    isPublic: boolean;      // 공개 프로필 여부
    allowDM: boolean;       // DM 허용 여부
    showEmail: boolean;     // 이메일 공개 여부
    notifications: {
      likes: boolean;
      comments: boolean;
      follows: boolean;
      mentions: boolean;
    };
  };
}

// 👥 팔로우 관계 타입
export interface FollowRelation {
  follower: string;         // 팔로워 주소
  following: string;        // 팔로잉 주소
  followedAt: Date;        // 팔로우 시작일
  isBlocked: boolean;      // 차단 여부
}

// 🔐 관리자 권한은 이제 백엔드 API 응답의 isAdmin 필드를 사용합니다.
// 클라이언트 측에서 하드코딩하지 않고 서버에서 관리자 권한을 결정합니다.

/**
 * 🔄 API 응답을 프론트엔드 형식으로 변환
 */
function convertApiUserToProfile(apiUser: any): UserProfile {
  console.log('🔄 Converting API user to profile:', apiUser);
  
  return {
    address: apiUser.walletAddress,  // 직접 매핑
    nickname: apiUser.nickname,
    displayName: apiUser.displayName,
    bio: apiUser.bio,
    profileImage: apiUser.profileImage,
    coverImage: apiUser.coverImage,
    isVerified: apiUser.isVerified,
    isAdmin: apiUser.isAdmin,
    joinedAt: new Date(apiUser.createdAt),
    lastActiveAt: new Date(apiUser.lastActiveAt),
    reputation: apiUser.reputation,
    followersCount: apiUser.followersCount,
    followingCount: apiUser.followingCount,
    postsCount: apiUser.postsCount,
    settings: {
      isPublic: apiUser.isPublic,
      allowDM: apiUser.allowDm,
      showEmail: false,
      notifications: {
        likes: true,
        comments: true,
        follows: true,
        mentions: true
      }
    }
  };
}

/**
 * 👤 사용자 프로필 조회/생성
 */
export async function getUserProfile(address: string): Promise<UserProfile | null> {
  try {
    // 백엔드 API에서 프로필 조회
    const { getUserProfile: apiGetUserProfile, createUserProfile } = await import('./services/userService');
    
    try {
      // 기존 프로필 조회 시도
      const profile = await apiGetUserProfile(address);
      
      // 마지막 활동 시간 업데이트는 제거 (무한 재귀 방지)
      // await updateUserProfile(address, { lastActiveAt: new Date() });
      
      return convertApiUserToProfile(profile);
      
    } catch (error) {
      // 프로필이 없으면 새로 생성
      console.log('🆕 Creating new profile for:', address);
      
      // 백엔드에서 관리자 권한을 결정하므로 클라이언트에서 하드코딩하지 않음
      const newProfile = await createUserProfile({
        walletAddress: address,
        nickname: `user_${address.slice(-6)}`,
        displayName: undefined, // 백엔드에서 관리자 여부에 따라 설정
        bio: '새로운 Web3 SNS 사용자입니다! 👋',
        profileImage: undefined,
        coverImage: undefined
      });
      
      return convertApiUserToProfile(newProfile);
    }
    
  } catch (error) {
    console.error('Error getting user profile:', error);
    return null;
  }
}

/**
 * 🆕 회원가입 시 프로필 생성 (사용자 입력 데이터 포함)
 */
export async function createUserProfileWithData(
  address: string,
  profileData: {
    nickname: string;
    displayName?: string;
    bio?: string;
  }
): Promise<UserProfile | null> {
  try {
    console.log('🆕 Creating user profile with data:', { address, profileData });
    
    const { createUserProfile } = await import('./services/userService');
    
    const newProfile = await createUserProfile({
      walletAddress: address,
      nickname: profileData.nickname,
      displayName: profileData.displayName,
      bio: profileData.bio || '새로운 Web3 SNS 사용자입니다! 👋',
      profileImage: undefined,
      coverImage: undefined
    });
    
    console.log('✅ Profile created successfully:', newProfile);
    
    return convertApiUserToProfile(newProfile);
  } catch (error) {
    console.error('❌ Error creating user profile with data:', error);
    return null;
  }
}

/**
 * ✏️ 프로필 업데이트
 */
export async function updateUserProfile(
  address: string, 
  updates: Partial<UserProfile>
): Promise<boolean> {
  try {
    // 백엔드 API로 프로필 업데이트
    const { updateUserProfile: apiUpdateUserProfile } = await import('./services/userService');
    
    // API 형식으로 변환
    const apiUpdates = {
      nickname: updates.nickname,
      displayName: updates.displayName,
      bio: updates.bio,
      profileImage: updates.profileImage,
      coverImage: updates.coverImage,
      isPublic: updates.settings?.isPublic,
      allowDm: updates.settings?.allowDM
    };
    
    // 빈 값 제거
    const filteredUpdates = Object.fromEntries(
      Object.entries(apiUpdates).filter(([_, value]) => value !== undefined)
    );
    
    console.log('🔄 Updating profile with data:', { address, filteredUpdates });
    
    await apiUpdateUserProfile(address, filteredUpdates);
    console.log(`✅ Profile updated for ${address}`);
    return true;
    
  } catch (error) {
    console.error('Error updating user profile:', error);
    return false;
  }
}

/**
 * 👥 팔로우/언팔로우 기능
 */
export async function followUser(followerAddress: string, targetAddress: string): Promise<boolean> {
  try {
    if (followerAddress === targetAddress) {
      console.error('Cannot follow yourself');
      return false;
    }
    
    // 백엔드 API로 팔로우
    const { followUser: apiFollowUser } = await import('./services/userService');
    
    await apiFollowUser(targetAddress, followerAddress);
    console.log(`✅ ${followerAddress} now follows ${targetAddress}`);
    return true;
    
  } catch (error) {
    console.error('Error following user:', error);
    return false;
  }
}

export async function unfollowUser(followerAddress: string, targetAddress: string): Promise<boolean> {
  try {
    // 백엔드 API로 언팔로우
    const { unfollowUser: apiUnfollowUser } = await import('./services/userService');
    
    await apiUnfollowUser(targetAddress, followerAddress);
    console.log(`✅ ${followerAddress} unfollowed ${targetAddress}`);
    return true;
    
  } catch (error) {
    console.error('Error unfollowing user:', error);
    return false;
  }
}

/**
 * 🔍 사용자 검색
 */
export async function searchUsers(query: string, limit: number = 20): Promise<UserProfile[]> {
  try {
    // 백엔드 API로 사용자 검색
    const { searchUsers: apiSearchUsers } = await import('./services/userService');
    
    const response = await apiSearchUsers(query, 1, limit);
    return response.data.users.map(convertApiUserToProfile); // response.users → response.data.users
    
  } catch (error) {
    console.error('Error searching users:', error);
    return [];
  }
}

/**
 * 📊 사용자 통계
 */
export async function getUserStats(address: string): Promise<any> {
  try {
    // 실제로는 여러 테이블 JOIN 쿼리
    return {
      posts: await getPostCount(address),
      followers: await getFollowerCount(address),
      following: await getFollowingCount(address),
      likes: await getLikesCount(address),
      views: await getViewsCount(address),
      joinDate: await getJoinDate(address)
    };
    
  } catch (error) {
    console.error('Error getting user stats:', error);
    return null;
  }
}

/**
 * 🔧 유틸리티 함수들
 */
async function checkNicknameAvailability(nickname: string): Promise<boolean> {
  // 실제로는 DB에서 중복 체크
  const reservedNames = ['admin', 'system', 'web3sns', 'moderator'];
  return !reservedNames.includes(nickname.toLowerCase());
}

export async function checkFollowStatus(follower: string, target: string): Promise<boolean> {
  try {
    // 백엔드 API로 팔로우 상태 확인
    const { checkFollowStatus: apiCheckFollowStatus } = await import('./services/userService');
    return await apiCheckFollowStatus(follower, target);
  } catch (error) {
    console.error('Error checking follow status:', error);
    return false;
  }
}

// 통계 함수들 (향후 백엔드 API로 교체 예정)
async function getPostCount(address: string): Promise<number> { return Math.floor(Math.random() * 100); }
async function getFollowerCount(address: string): Promise<number> { return Math.floor(Math.random() * 1000); }
async function getFollowingCount(address: string): Promise<number> { return Math.floor(Math.random() * 500); }
async function getLikesCount(address: string): Promise<number> { return Math.floor(Math.random() * 5000); }
async function getViewsCount(address: string): Promise<number> { return Math.floor(Math.random() * 50000); }
async function getJoinDate(address: string): Promise<Date> { return new Date('2024-01-01'); }

/**
 * 🎯 사용법 예시:
 * 
 * // 사용자 프로필 조회
 * const profile = await getUserProfile('0x...');
 * 
 * // 프로필 업데이트
 * await updateUserProfile('0x...', { nickname: 'coolguy', bio: 'Hello Web3!' });
 * 
 * // 팔로우/언팔로우
 * await followUser('0x...', '0x...');
 * 
 * // 관리자 체크 (API 응답에서)
 * const user = await getUserProfile('0x...');
 * const isAdmin = user?.isAdmin;
 */
