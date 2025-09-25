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

// 🛡️ 관리자 권한 체크
const ADMIN_ADDRESSES = [
  '0x742d35Cc6634C0532925a3b8D9E29e8c9b9ef6e1'.toLowerCase(), // 예시 관리자 주소
  '0x8ba1f109551bD432803012645Hac136c7b8f8a01'.toLowerCase(), // 추가 관리자 주소
  '0x8259b96057164cF08d74d43d249BEc60f248eFde'.toLowerCase(), // 추가 관리자 주소
  // 실제로는 환경변수나 DB에서 관리
];

/**
 * 🔐 관리자 권한 확인
 */
export function isAdminAddress(address: string): boolean {
  const normalizedAddress = address.toLowerCase();
  const isAdmin = ADMIN_ADDRESSES.includes(normalizedAddress);
  
  // 🔧 디버깅용 로그
  console.log('🔍 Admin check:', {
    inputAddress: address,
    normalizedAddress,
    adminAddresses: ADMIN_ADDRESSES,
    isAdmin
  });
  
  return isAdmin;
}

/**
 * 👤 사용자 프로필 조회/생성
 */
export async function getUserProfile(address: string): Promise<UserProfile | null> {
  try {
    // 실제로는 PostgreSQL에서 조회
    let profile = await getMockUserProfile(address);
    
    // 프로필이 없으면 기본 프로필 생성
    if (!profile) {
      profile = await createDefaultProfile(address);
    }
    
    // 마지막 활동 시간 업데이트
    profile.lastActiveAt = new Date();
    await saveUserProfile(profile);
    
    return profile;
    
  } catch (error) {
    console.error('Error getting user profile:', error);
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
    const currentProfile = await getUserProfile(address);
    
    if (!currentProfile) {
      console.error('Profile not found for address:', address);
      return false;
    }
    
    // 🔒 보안: 중요 필드는 직접 수정 불가
    const allowedUpdates = {
      ...updates,
      address: currentProfile.address,      // 주소 변경 불가
      isAdmin: currentProfile.isAdmin,      // 관리자 권한 변경 불가
      joinedAt: currentProfile.joinedAt,    // 가입일 변경 불가
      reputation: currentProfile.reputation, // 평판은 시스템에서만 변경
    };
    
    const updatedProfile: UserProfile = {
      ...currentProfile,
      ...allowedUpdates
    };
    
    // 📝 닉네임 중복 체크
    if (updates.nickname && updates.nickname !== currentProfile.nickname) {
      const isNicknameAvailable = await checkNicknameAvailability(updates.nickname);
      if (!isNicknameAvailable) {
        console.error('Nickname already taken:', updates.nickname);
        return false;
      }
    }
    
    await saveUserProfile(updatedProfile);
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
    
    // 이미 팔로우 중인지 체크
    const isAlreadyFollowing = await checkFollowStatus(followerAddress, targetAddress);
    if (isAlreadyFollowing) {
      console.error('Already following this user');
      return false;
    }
    
    // 팔로우 관계 생성
    const followRelation: FollowRelation = {
      follower: followerAddress,
      following: targetAddress,
      followedAt: new Date(),
      isBlocked: false
    };
    
    await saveFollowRelation(followRelation);
    
    // 카운터 업데이트
    await updateFollowCounts(followerAddress, targetAddress, 'follow');
    
    console.log(`✅ ${followerAddress} now follows ${targetAddress}`);
    return true;
    
  } catch (error) {
    console.error('Error following user:', error);
    return false;
  }
}

export async function unfollowUser(followerAddress: string, targetAddress: string): Promise<boolean> {
  try {
    const isFollowing = await checkFollowStatus(followerAddress, targetAddress);
    if (!isFollowing) {
      console.error('Not following this user');
      return false;
    }
    
    await removeFollowRelation(followerAddress, targetAddress);
    await updateFollowCounts(followerAddress, targetAddress, 'unfollow');
    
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
    // 실제로는 PostgreSQL LIKE 검색 또는 Elasticsearch
    return await mockSearchUsers(query, limit);
    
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
 * 🎭 Mock 구현들 (실제로는 PostgreSQL로 교체)
 */
async function createDefaultProfile(address: string): Promise<UserProfile> {
  const isAdmin = isAdminAddress(address);
  
  console.log(`🎯 Creating profile for ${address}, isAdmin: ${isAdmin}`);
  
  const defaultProfile: UserProfile = {
    address: address.toLowerCase(),
    nickname: `user_${address.slice(-6)}`, // 주소 마지막 6자리로 기본 닉네임
    bio: isAdmin ? 'Web3 SNS 관리자입니다 👑' : '새로운 Web3 SNS 사용자입니다! 👋',
    isVerified: isAdmin,
    isAdmin,
    joinedAt: new Date(),
    lastActiveAt: new Date(),
    reputation: isAdmin ? 100 : 50, // 관리자는 최고 평판
    followersCount: isAdmin ? 1000 : 0,
    followingCount: isAdmin ? 100 : 0,
    postsCount: isAdmin ? 50 : 0,
    settings: {
      isPublic: true,
      allowDM: true,
      showEmail: false,
      notifications: {
        likes: true,
        comments: true,
        follows: true,
        mentions: true
      }
    }
  };
  
  await saveUserProfile(defaultProfile);
  console.log(`🎉 New user profile created: ${address} ${isAdmin ? '(👑 ADMIN)' : '(👤 USER)'}`);
  
  return defaultProfile;
}

async function getMockUserProfile(address: string): Promise<UserProfile | null> {
  // 실제로는 PostgreSQL에서 조회
  console.log(`🔍 Checking mock profile for: ${address}`);
  
  // 모든 사용자에 대해 null 반환하여 createDefaultProfile을 통해 생성되도록 함
  // 이렇게 하면 관리자 체크가 확실히 수행됨
  return null;
}

async function checkNicknameAvailability(nickname: string): Promise<boolean> {
  // 실제로는 DB에서 중복 체크
  const reservedNames = ['admin', 'system', 'web3sns', 'moderator'];
  return !reservedNames.includes(nickname.toLowerCase());
}

export async function checkFollowStatus(follower: string, target: string): Promise<boolean> {
  // 실제로는 DB에서 조회
  return Math.random() > 0.7; // 30% 확률로 이미 팔로우 중
}

async function saveUserProfile(profile: UserProfile): Promise<void> {
  // 실제로는 PostgreSQL에 저장
  console.log('💾 User profile saved:', profile.address);
}

async function saveFollowRelation(relation: FollowRelation): Promise<void> {
  // 실제로는 PostgreSQL에 저장
  console.log('👥 Follow relation saved:', relation);
}

async function removeFollowRelation(follower: string, target: string): Promise<void> {
  // 실제로는 PostgreSQL에서 삭제
  console.log('👥 Follow relation removed:', follower, '->', target);
}

async function updateFollowCounts(follower: string, target: string, action: 'follow' | 'unfollow'): Promise<void> {
  // 실제로는 PostgreSQL 카운터 업데이트
  console.log(`📊 Follow counts updated: ${action}`, follower, '->', target);
}

async function mockSearchUsers(query: string, limit: number): Promise<UserProfile[]> {
  // 실제로는 DB 검색
  return [];
}

// 통계 함수들 (Mock)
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
 * // 관리자 체크
 * const isAdmin = isAdminAddress('0x...');
 */
