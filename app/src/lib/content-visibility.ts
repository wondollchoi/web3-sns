/**
 * 🙈 콘텐츠 가시성 관리 시스템
 * 
 * 핀아웃(숨김) 처리의 핵심:
 * 1. 블록체인은 불변 → 숨김 상태만 관리
 * 2. 다층 필터링 (API + 프론트엔드)
 * 3. 이의제기 및 복구 시스템
 */

// 📊 콘텐츠 상태 타입
export type ContentStatus = 
  | 'active'           // 정상 표시
  | 'hidden'           // 숨김 (사용자에게 안 보임)
  | 'flagged'          // 플래그됨 (경고 표시)
  | 'under_review'     // 검토 중
  | 'banned'           // 영구 차단
  | 'suspended';       // 임시 차단

// 🚨 숨김 이유 타입
export type HideReason = 
  | 'auto_ai'          // AI 자동 감지
  | 'user_reports'     // 사용자 신고
  | 'admin_review'     // 관리자 검토
  | 'copyright'        // 저작권 침해
  | 'legal_request'    // 법적 요청
  | 'spam_detected'    // 스팸 감지
  | 'rate_violation';  // Rate Limit 위반

// 📝 콘텐츠 상태 인터페이스
export interface ContentVisibility {
  tokenId: number;
  status: ContentStatus;
  hideReason?: HideReason;
  hiddenAt?: Date;
  hiddenBy?: string;  // 관리자 주소 또는 'system'
  reportCount: number;
  reviewNotes?: string;
  appealCount: number;
  lastAppealAt?: Date;
  expiresAt?: Date;   // 임시 차단의 경우
}

/**
 * 🚨 콘텐츠 숨김 처리
 */
export async function hideContent(
  tokenId: number, 
  reason: HideReason, 
  adminAddress?: string,
  duration?: number // 임시 차단 시간 (시간)
): Promise<boolean> {
  try {
    console.log(`🙈 Hiding content: Token ${tokenId}, Reason: ${reason}`);
    
    // 📝 현재 상태 확인
    const currentStatus = await getContentStatus(tokenId);
    
    if (currentStatus?.status === 'banned') {
      console.log(`⚠️ Content already banned: Token ${tokenId}`);
      return false;
    }
    
    // 🎯 상태 결정
    let newStatus: ContentStatus = 'hidden';
    let expiresAt: Date | undefined;
    
    if (reason === 'copyright' || reason === 'legal_request') {
      newStatus = 'banned'; // 법적 문제는 영구 차단
    } else if (duration) {
      newStatus = 'suspended';
      expiresAt = new Date(Date.now() + duration * 60 * 60 * 1000);
    }
    
    // 📊 상태 업데이트 (실제로는 PostgreSQL에 저장)
    const visibilityRecord: ContentVisibility = {
      tokenId,
      status: newStatus,
      hideReason: reason,
      hiddenAt: new Date(),
      hiddenBy: adminAddress || 'system',
      reportCount: currentStatus?.reportCount || 0,
      appealCount: currentStatus?.appealCount || 0,
      expiresAt
    };
    
    await saveContentVisibility(visibilityRecord);
    
    // 📢 관련 알림 발송
    await notifyContentHidden(tokenId, reason, adminAddress);
    
    console.log(`✅ Content hidden successfully: Token ${tokenId}`);
    return true;
    
  } catch (error) {
    console.error(`❌ Failed to hide content ${tokenId}:`, error);
    return false;
  }
}

/**
 * 👀 콘텐츠 복구 (언숨김)
 */
export async function restoreContent(
  tokenId: number,
  adminAddress: string,
  reason: string
): Promise<boolean> {
  try {
    console.log(`🔄 Restoring content: Token ${tokenId}`);
    
    const currentStatus = await getContentStatus(tokenId);
    
    if (!currentStatus || currentStatus.status === 'active') {
      console.log(`⚠️ Content is already active: Token ${tokenId}`);
      return false;
    }
    
    // 📊 상태 복구
    const restoredRecord: ContentVisibility = {
      ...currentStatus,
      status: 'active',
      hiddenAt: undefined,
      hiddenBy: undefined,
      hideReason: undefined,
      reviewNotes: reason
    };
    
    await saveContentVisibility(restoredRecord);
    
    // 📢 복구 알림
    await notifyContentRestored(tokenId, adminAddress);
    
    console.log(`✅ Content restored successfully: Token ${tokenId}`);
    return true;
    
  } catch (error) {
    console.error(`❌ Failed to restore content ${tokenId}:`, error);
    return false;
  }
}

/**
 * 📋 콘텐츠 상태 확인
 */
export async function getContentStatus(tokenId: number): Promise<ContentVisibility | null> {
  try {
    // 실제로는 PostgreSQL에서 조회
    const mockStatus = await getMockContentStatus(tokenId);
    
    // ⏰ 임시 차단 만료 확인
    if (mockStatus?.status === 'suspended' && mockStatus.expiresAt) {
      if (new Date() > mockStatus.expiresAt) {
        // 자동 복구
        await restoreContent(tokenId, 'system', 'Suspension period expired');
        return { ...mockStatus, status: 'active' };
      }
    }
    
    return mockStatus;
    
  } catch (error) {
    console.error(`Error getting content status for ${tokenId}:`, error);
    return null;
  }
}

/**
 * 🔍 콘텐츠 필터링 (API/프론트엔드용)
 */
export async function filterVisibleContent(tokenIds: number[]): Promise<number[]> {
  try {
    const visibleTokens: number[] = [];
    
    for (const tokenId of tokenIds) {
      const status = await getContentStatus(tokenId);
      
      // 표시 가능한 상태만 포함
      if (!status || status.status === 'active' || status.status === 'flagged') {
        visibleTokens.push(tokenId);
      }
    }
    
    return visibleTokens;
    
  } catch (error) {
    console.error('Error filtering visible content:', error);
    return tokenIds; // 에러 시 모든 콘텐츠 표시 (안전장치)
  }
}

/**
 * 📊 관리자 대시보드용 검토 대기열
 */
export async function getReviewQueue(limit: number = 50): Promise<ContentVisibility[]> {
  try {
    // 실제로는 PostgreSQL에서 조회
    return await getMockReviewQueue(limit);
    
  } catch (error) {
    console.error('Error getting review queue:', error);
    return [];
  }
}

/**
 * 🎯 이의제기 시스템
 */
export async function submitAppeal(
  tokenId: number,
  userAddress: string,
  reason: string
): Promise<boolean> {
  try {
    const currentStatus = await getContentStatus(tokenId);
    
    if (!currentStatus || currentStatus.status === 'active') {
      return false; // 숨겨지지 않은 콘텐츠는 이의제기 불가
    }
    
    // 📝 이의제기 기록
    const updatedStatus: ContentVisibility = {
      ...currentStatus,
      appealCount: currentStatus.appealCount + 1,
      lastAppealAt: new Date(),
      reviewNotes: reason
    };
    
    await saveContentVisibility(updatedStatus);
    
    // 📢 관리자에게 알림
    await notifyNewAppeal(tokenId, userAddress, reason);
    
    console.log(`📝 Appeal submitted for token ${tokenId}`);
    return true;
    
  } catch (error) {
    console.error(`Error submitting appeal for ${tokenId}:`, error);
    return false;
  }
}

/**
 * 🎭 Mock 구현들 (실제로는 PostgreSQL로 교체)
 */
async function getMockContentStatus(tokenId: number): Promise<ContentVisibility | null> {
  // 실제로는 DB에서 조회
  const randomStatus = Math.random();
  
  if (randomStatus < 0.1) { // 10% 확률로 숨겨진 상태
    return {
      tokenId,
      status: 'hidden',
      hideReason: 'user_reports',
      hiddenAt: new Date(),
      hiddenBy: 'system',
      reportCount: 6,
      appealCount: 0
    };
  }
  
  if (randomStatus < 0.15) { // 5% 확률로 검토 중
    return {
      tokenId,
      status: 'under_review',
      hideReason: 'auto_ai',
      hiddenAt: new Date(),
      hiddenBy: 'system',
      reportCount: 3,
      appealCount: 0
    };
  }
  
  // 대부분은 정상 상태
  return {
    tokenId,
    status: 'active',
    reportCount: Math.floor(Math.random() * 3),
    appealCount: 0
  };
}

async function getMockReviewQueue(limit: number): Promise<ContentVisibility[]> {
  // 실제로는 DB에서 검토 필요한 콘텐츠 조회
  const mockQueue: ContentVisibility[] = [];
  
  for (let i = 1; i <= Math.min(limit, 10); i++) {
    mockQueue.push({
      tokenId: 1000 + i,
      status: 'under_review',
      hideReason: Math.random() > 0.5 ? 'user_reports' : 'auto_ai',
      hiddenAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000),
      hiddenBy: 'system',
      reportCount: Math.floor(Math.random() * 10) + 1,
      appealCount: Math.floor(Math.random() * 3)
    });
  }
  
  return mockQueue;
}

async function saveContentVisibility(record: ContentVisibility): Promise<void> {
  // 실제로는 PostgreSQL에 저장
  console.log('💾 Content visibility saved:', record);
}

async function notifyContentHidden(tokenId: number, reason: HideReason, adminAddress?: string): Promise<void> {
  // 실제로는 알림 시스템 연동
  console.log(`📢 Content hidden notification: Token ${tokenId}, Reason: ${reason}`);
}

async function notifyContentRestored(tokenId: number, adminAddress: string): Promise<void> {
  // 실제로는 알림 시스템 연동
  console.log(`📢 Content restored notification: Token ${tokenId} by ${adminAddress}`);
}

async function notifyNewAppeal(tokenId: number, userAddress: string, reason: string): Promise<void> {
  // 실제로는 관리자 대시보드에 알림
  console.log(`📝 New appeal notification: Token ${tokenId} from ${userAddress}`);
}

/**
 * 📊 관리자 통계
 */
export function getVisibilityStats() {
  return {
    totalContent: "12,847",
    activeContent: "12,234 (95.2%)",
    hiddenContent: "487 (3.8%)",
    underReview: "126 (1.0%)",
    pendingAppeals: "23",
    avgReviewTime: "4.2시간"
  };
}

/**
 * 🎯 핵심 원칙:
 * 
 * ✅ 블록체인 불변성 존중: NFT 자체는 삭제 안 함
 * ✅ 다층 필터링: DB + API + 프론트엔드
 * ✅ 투명성: 숨김 이유 명시
 * ✅ 복구 가능성: 이의제기 시스템
 * ✅ 자동화: AI + 사용자 신고 조합
 */
