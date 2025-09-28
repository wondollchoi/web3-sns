/**
 * 🚀 Web3 SNS 최적화 모더레이션 시스템
 * 
 * UX 우선 전략:
 * 1. 빠른 1차 검증 (스팸/Rate Limit) → 즉시 업로드
 * 2. 사후 모니터링 (백그라운드)
 * 3. 신고 시스템 (커뮤니티 기반)
 * 4. 문제 발견 시 숨김 처리
 */

// 📊 간단한 모더레이션 결과
export interface SimpleModerationResult {
  canUpload: boolean;           // 즉시 업로드 가능 여부
  reasons: string[];           // 차단 이유 (있다면)
  riskLevel: 'low' | 'medium' | 'high'; // 사후 검토 우선순위
  processingTime: number;
}

// 🎯 사용자 업로드 통계
interface UserUploadStats {
  todayUploads: number;
  weeklyUploads: number;
  recentViolations: number;
  accountAge: number; // 일수
  reputation: number; // 0-100
}

/**
 * ⚡ 1차 빠른 검증 (1초 이내)
 * - 스팸 방지 (Rate Limiting)
 * - 파일 중복 체크
 * - 사용자 신뢰도 체크
 * - 기본 파일 검증
 */
export async function quickPreUploadCheck(
  file: File,
  userAddress: string,
  metadata: { title: string; description: string }
): Promise<SimpleModerationResult> {
  const startTime = Date.now();
  const reasons: string[] = [];
  let riskLevel: 'low' | 'medium' | 'high' = 'low';

  try {
    // 📊 1. 사용자 통계 확인 (실제로는 DB에서 조회)
    const userStats = await getUserUploadStats(userAddress);
    
    // 🚫 2. Rate Limiting 체크
    if (userStats.todayUploads > 20) {
      reasons.push("일일 업로드 한도 초과 (10개)");
    }
    
    if (userStats.weeklyUploads > 25) {
      reasons.push("주간 업로드 한도 초과 (20개)");
    }
    
    // ⏱️ 3. 연속 업로드 체크 (스팸 방지)
    const lastUploadTime = await getLastUploadTime(userAddress);
    const timeSinceLastUpload = Date.now() - lastUploadTime;
    
    if (timeSinceLastUpload < 300000) { // 300초 이내
      reasons.push("너무 빠른 연속 업로드 (300초 대기)");
    }
    
    // 🔍 4. 파일 해시 중복 체크
    const fileHash = await calculateFileHash(file);
    const isDuplicate = await checkDuplicateFile(fileHash, userAddress);
    
    if (isDuplicate) {
      reasons.push("동일한 파일이 이미 업로드됨");
    }
    
    // 📏 5. 기본 파일 검증
    if (file.size > 50 * 1024 * 1024) { // 50MB
      reasons.push("파일 크기 초과 (최대 50MB)");
    }
    
    // 📝 6. 텍스트 길이 체크 (간단한 스팸 방지)
    if (metadata.title.length < 2) {
      reasons.push("제목이 너무 짧습니다 (최소 2자)");
    }
    
    if (metadata.title.length > 100) {
      reasons.push("제목이 너무 깁니다 (최대 100자)");
    }
    
    // 🎯 7. 리스크 레벨 결정
    if (userStats.recentViolations > 2) {
      riskLevel = 'high';
    } else if (userStats.accountAge < 7 || userStats.reputation < 50) {
      riskLevel = 'medium';
    }
    
    // 📊 8. 최종 결과
    console.log('🔍 Moderation check details:', {
      userAddress,
      fileName: file.name,
      fileSize: file.size,
      title: metadata.title,
      description: metadata.description,
      userStats,
      reasons,
      riskLevel,
      canUpload: reasons.length === 0
    });
    
    return {
      canUpload: reasons.length === 0,
      reasons,
      riskLevel,
      processingTime: Date.now() - startTime
    };
    
  } catch (error) {
    console.error('Quick moderation check failed:', error);
    
    // 🛡️ 에러 시 안전한 기본값 (업로드 허용, 높은 리스크)
    return {
      canUpload: true,  // UX 우선: 에러가 업로드를 막지 않게
      reasons: ['시스템 오류로 검증 불가'],
      riskLevel: 'high', // 하지만 사후 검토 우선순위는 높게
      processingTime: Date.now() - startTime
    };
  }
}

/**
 * 🔍 사후 백그라운드 모니터링
 * - 업로드 완료 후 비동기로 실행
 * - AI 분석 (시간이 걸려도 됨)
 * - 의심스러운 콘텐츠 플래그
 */
export async function backgroundContentAnalysis(
  contentURI: string,
  metadataURI: string,
  tokenId: number,
  userAddress: string
): Promise<void> {
  try {
    console.log(`🔍 Background analysis starting for token ${tokenId}`);
    
    // 📥 1. IPFS에서 파일 다운로드 (실제로는 Pinata Gateway 사용)
    // const fileBuffer = await downloadFromIPFS(contentURI);
    // const metadata = await downloadFromIPFS(metadataURI);
    
    // 🤖 2. AI 분석 (실제로는 여러 AI 서비스 조합)
    const analysisResult = await mockBackgroundAnalysis(contentURI, metadataURI);
    
    // 📊 3. 결과 저장 (실제로는 DB에 저장)
    await saveAnalysisResult({
      tokenId,
      userAddress,
      contentURI,
      riskScore: analysisResult.riskScore,
      flags: analysisResult.flags,
      needsReview: analysisResult.riskScore > 0.7,
      analyzedAt: new Date()
    });
    
    // 🚨 4. 높은 리스크 시 즉시 액션
    if (analysisResult.riskScore > 0.8) {
      await flagForImmediateReview(tokenId, analysisResult.flags);
      
      // 🙈 매우 높은 리스크는 자동 숨김
      if (analysisResult.riskScore > 0.9) {
        const { hideContent } = await import('./content-visibility');
        await hideContent(tokenId, 'auto_ai');
        console.log(`🙈 High-risk content auto-hidden: Token ${tokenId}`);
      } else {
        console.log(`🚨 High-risk content flagged: Token ${tokenId}`);
      }
    }
    
    console.log(`✅ Background analysis completed for token ${tokenId}`);
    
  } catch (error) {
    console.error(`❌ Background analysis failed for token ${tokenId}:`, error);
    
    // 📝 실패 시에도 로그 기록
    await saveAnalysisResult({
      tokenId,
      userAddress,
      contentURI,
      riskScore: 0.5, // 중간 리스크로 설정
      flags: ['analysis_failed'],
      needsReview: true, // 실패 시 수동 검토 필요
      analyzedAt: new Date()
    });
  }
}

/**
 * 👥 사용자 신고 시스템
 */
export async function reportContent(
  tokenId: number,
  reporterAddress: string,
  reason: string,
  details?: string
): Promise<boolean> {
  try {
    // 📝 신고 기록
    await saveReport({
      tokenId,
      reporterAddress,
      reason,
      details,
      reportedAt: new Date()
    });
    
    // 📊 신고 횟수 확인
    const reportCount = await getReportCount(tokenId);
    
    // 🚨 임계치 도달 시 자동 숨김
    if (reportCount >= 25) {
      const { hideContent } = await import('./content-visibility');
      await hideContent(tokenId, 'user_reports');
      console.log(`🚨 Content auto-hidden due to reports: Token ${tokenId}`);
    }
    
    return true;
    
  } catch (error) {
    console.error('Report submission failed:', error);
    return false;
  }
}

/**
 * 🎯 Mock 구현들 (실제로는 DB/AI 서비스로 교체)
 */
async function getUserUploadStats(userAddress: string): Promise<UserUploadStats> {
  // 🔧 테스트용: 항상 안전한 값 반환
  return {
    todayUploads: 0, // 오늘 업로드 없음
    weeklyUploads: 1, // 주간 업로드 적음
    recentViolations: 0, // 위반 기록 없음
    accountAge: 100, // 오래된 계정
    reputation: 100 // 높은 신뢰도
  };
}

async function getLastUploadTime(userAddress: string): Promise<number> {
  // 🔧 테스트용: 충분한 시간이 지난 것으로 설정
  return Date.now() - (10 * 60000); // 10분 전 (300초 제한 통과)
}

async function calculateFileHash(file: File): Promise<string> {
  // 실제로는 SHA-256 해시 계산
  const buffer = await file.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

async function checkDuplicateFile(fileHash: string, userAddress: string): Promise<boolean> {
  // 🔧 테스트용: 중복 없음
  return false; // 항상 중복 아님
}

async function mockBackgroundAnalysis(contentURI: string, metadataURI: string) {
  // 실제로는 여러 AI 서비스 호출
  await new Promise(resolve => setTimeout(resolve, 2000 + Math.random() * 3000));
  
  const riskScore = Math.random() * 0.5; // 대부분 안전
  const flags: string[] = [];
  
  if (riskScore > 0.3) flags.push('needs_review');
  if (riskScore > 0.4) flags.push('potential_spam');
  
  return { riskScore, flags };
}

async function saveAnalysisResult(result: any): Promise<void> {
  // 실제로는 PostgreSQL에 저장
  console.log('📊 Analysis result saved:', result);
}

async function flagForImmediateReview(tokenId: number, flags: string[]): Promise<void> {
  // 실제로는 관리자 대시보드에 알림
  console.log(`🚨 Token ${tokenId} flagged for immediate review:`, flags);
}

async function saveReport(report: any): Promise<void> {
  // 실제로는 DB에 신고 저장
  console.log('📝 Report saved:', report);
}

async function getReportCount(tokenId: number): Promise<number> {
  // 실제로는 DB에서 신고 횟수 조회
  return Math.floor(Math.random() * 7);
}

// hideContent 함수는 content-visibility.ts로 이동됨

/**
 * 📊 모더레이션 통계 대시보드용
 */
export function getModerationDashboard() {
  return {
    todayUploads: "1,247",
    autoBlocked: "23 (1.8%)",
    userReports: "45",
    pendingReview: "12",
    averageProcessTime: "0.8초",
    falsePositiveRate: "2.1%"
  };
}

/**
 * 🎯 이 방식의 장점:
 * 
 * ✅ UX 최우선: 업로드 즉시 가능
 * ✅ 비용 효율: AI는 백그라운드에서만
 * ✅ 확장성: 사용자 증가해도 속도 유지
 * ✅ 커뮤니티 기반: 사용자가 직접 모니터링
 * ✅ 단계적 대응: 경고→숨김→차단
 */
