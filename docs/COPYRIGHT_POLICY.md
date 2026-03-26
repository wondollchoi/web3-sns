# WDB 도용 금지 정책 (Copyright Policy)

> ⚠️ **핵심 원칙**: 도용은 절대 금지. 적발 시 즉시 영구 퇴출.
> 📅 **시행일**: Phase 0.5 출시일부터
> 🎯 **목적**: 공정하고 신뢰할 수 있는 플랫폼 구축

---

## 📋 목차

1. [정책 개요](#-정책-개요)
2. [허용/금지 행위](#-허용금지-행위)
3. [도용 탐지 시스템](#-도용-탐지-시스템)
4. [처벌 시스템](#-처벌-시스템)
5. [원작자 보호](#-원작자-보호)
6. [신고 프로세스](#-신고-프로세스)

---

## 🎯 정책 개요

### 왜 도용 금지인가?

WDB는 **실력으로 증명하는 플랫폼**입니다. 타인의 노력과 창작물을 훔치는 행위는:
- 공정한 경쟁을 해칩니다
- 진짜 댄서들의 기회를 빼앗습니다
- 플랫폼의 신뢰를 무너뜨립니다

따라서 WDB는 **제로 톨러런스(Zero Tolerance)** 정책을 시행합니다.

---

## ✅❌ 허용/금지 행위

### ✅ 허용되는 행위

#### 1. 자유로운 편집
```yaml
릴스 편집:
  - 필터, 이펙트 자유롭게 사용
  - 트림, 속도 조절, 텍스트 오버레이
  - 음악 추가 (저작권 준수)

예시:
  - "슬로모션 + 필터로 멋지게 편집" ✅
  - "자막으로 기술 이름 표시" ✅
```

#### 2. 여러 기술 믹스
```yaml
댄스 기술:
  - Popping + Locking 조합
  - Breaking + Hip Hop 응용
  - 여러 장르 융합

예시:
  - "Popping 기본에 Waving 추가" ✅
  - "Breaking 파워무브를 Hip Hop 비트에" ✅
```

#### 3. 협업 허용
```yaml
크루/친구:
  - 크루원과 함께 촬영
  - 배틀 형식 (2인 대결)
  - 단체 안무

예시:
  - "크루원 3명과 루틴 촬영" ✅
  - "친구와 프리스타일 배틀" ✅
```

#### 4. 참고 및 오마주
```yaml
영감:
  - 유명 댄서의 스타일 참고 (복제 X)
  - 기술 연습 후 본인만의 해석
  - 클래식 루틴 재해석 (출처 명시)

예시:
  - "Poppin John 스타일 참고한 나만의 루틴" ✅
  - "Breaking 클래식 무브 현대적 재해석" ✅
```

---

### ❌ 금지되는 행위

#### 1. 타인 영상 도용
```yaml
절대 금지:
  - 유튜브/인스타그램 영상 다운로드 → 재업로드
  - 타인의 릴스를 그대로 복사
  - 친구/크루원 영상을 무단 사용

예시:
  - "유튜브 댄서 영상을 내 계정에 업로드" ❌
  - "친구가 찍어준 내 영상 (친구 촬영)" → 허용 조건부*
```

*친구 촬영 허용 조건:
- 영상 속 춤추는 사람이 본인
- 촬영자의 동의 (크레딧 표시 권장)

#### 2. 안무 완전 복제
```yaml
금지:
  - 타인의 안무를 동작 하나하나 그대로 따라함
  - 유명 댄서의 시그니처 루틴을 통째로 복사

허용:
  - 기술은 같지만 본인만의 해석 추가
  - 일부 무브만 참고 + 나머지는 창작
```

#### 3. AI 생성 영상
```yaml
금지:
  - AI로 생성한 댄스 영상
  - 딥페이크로 만든 영상
  - 본인이 춤추지 않은 모든 영상

이유:
  - 실력 증명 불가
  - 공정성 훼손
```

#### 4. 재업로드
```yaml
금지:
  - 같은 영상을 여러 계정에 업로드
  - 이전 배틀 영상을 새 배틀에 재사용
  - 타 플랫폼 영상 그대로 가져오기
```

---

## 🔍 도용 탐지 시스템

### 3단계 탐지 프로세스

#### 1단계: 자동 AI 탐지
```typescript
interface CopyrightDetection {
  // 1. 영상 해시 생성
  videoHash: string; // 영상 고유 지문

  // 2. 중복 검사
  duplicateCheck: boolean; // 플랫폼 내 중복

  // 3. 얼굴 인식 (선택)
  faceRecognition?: {
    detected: boolean;
    matchWithProfile: boolean; // 프로필 사진과 비교
  };

  // 4. 메타데이터 분석
  metadata: {
    device: string; // 촬영 기기
    timestamp: Date; // 촬영 날짜
    location?: string; // GPS 정보
  };

  // 5. 외부 소스 검색 (Phase 1+)
  externalSearch?: {
    youtube: boolean;
    instagram: boolean;
    tiktok: boolean;
  };
}

// 자동 탐지 로직
async function detectCopyright(videoUrl: string) {
  const hash = await generateVideoHash(videoUrl);

  // 플랫폼 내 중복 체크
  const duplicate = await db.battleParticipants.findFirst({
    where: { videoHash: hash }
  });

  if (duplicate) {
    return {
      status: 'suspicious',
      reason: 'duplicate_video',
      action: 'hold_for_review' // 승인 대기
    };
  }

  return { status: 'clean' };
}
```

#### 2단계: 커뮤니티 신고
```yaml
신고 프로세스:
  1. 사용자가 의심 영상 신고
  2. 신고 사유 및 증거 제출
  3. 관리자 검토 큐 추가
  4. 48시간 내 검토
  5. 판정 및 조치
```

#### 3단계: 본인 증명 요청
```yaml
업로더에게 요청:
  - 원본 파일 제출 (메타데이터 포함)
  - 다른 각도 영상 제출
  - 실시간 영상 통화 인증
  - SNS 업로드 이력 확인

기한:
  - 요청 후 48시간 이내
  - 미제출 시 자동 도용 확정
```

---

## 🚨 처벌 시스템

### Level 1: 경고 (1차 의심)

```yaml
조치:
  - 해당 게시물 임시 숨김 처리
  - 본인 증명 기회 제공 (48시간)
  - 증명 성공 시 게시물 복구

알림:
  "⚠️ 귀하의 영상이 도용 의심으로 임시 숨김 처리되었습니다.
   48시간 내 본인 증명 자료를 제출해주세요.
   [증명 자료 제출하기]"
```

### Level 2: 도용 확정 💀

```yaml
즉시 조치:
  1. 회원 자격 영구 박탈
  2. 보유 포인트 전액 소멸
  3. 출금 요청 전액 취소
  4. 모든 참가 영상 삭제
  5. 재가입 영구 차단:
     - 이메일 블랙리스트
     - 디바이스 ID 차단
     - IP 주소 모니터링

알림:
  "🚨 도용 확정으로 인해 귀하의 계정이 영구 정지되었습니다.

   위반 내용:
   - Week 1 배틀 참가 영상 #12
   - 유튜브 영상 무단 재업로드

   조치:
   - 회원 자격 박탈
   - 보유 포인트 125,000P 소멸
   - 재가입 영구 차단

   이의 제기는 support@wdb.io로 연락해주세요."
```

### 블랙리스트 공개

```yaml
공개 정보:
  - 닉네임: "user***" (일부 마스킹)
  - 도용 날짜: 2025-10-21
  - 위반 내용: "유튜브 영상 무단 재업로드"
  - 조치: "영구 퇴출"

공개 목적:
  - 투명성 확보
  - 도용 억제 효과
  - 커뮤니티 신뢰 구축
```

---

## 🛡️ 원작자 보호

### 원작자 확인 프로세스

#### Step 1: 신고 접수
```
도용 의심 신고
  ↓
관리자 1차 검토
  ↓
도용 가능성 높음
  ↓
원작자 찾기 시작
```

#### Step 2: 원작자 증명
```yaml
제출 자료 (택 2 이상):
  1. 원본 파일:
     - 메타데이터 포함 (촬영 날짜/기기)
     - 편집 전 RAW 파일

  2. 다른 각도 영상:
     - 같은 안무, 다른 앵글
     - 같은 장소/의상 확인 가능

  3. SNS 업로드 이력:
     - 유튜브/인스타그램 타임스탬프
     - 도용 영상보다 먼저 업로드

  4. 실시간 인증:
     - 영상 통화로 본인 확인
     - 일부 동작 재현 요청
```

#### Step 3: 게시물 인계 및 보상
```typescript
async function transferToOriginalCreator(
  stolenPostId: string,
  originalCreatorId: string
) {
  // 1. 게시물 정보 조회
  const post = await db.battleParticipants.findUnique({
    where: { id: stolenPostId },
    include: {
      battle: true,
      votes: true
    }
  });

  // 2. 소유권 이전
  await db.battleParticipants.update({
    where: { id: stolenPostId },
    data: {
      userId: originalCreatorId,
      transferredFrom: post.userId,
      transferReason: 'copyright_claim',
      transferredAt: new Date()
    }
  });

  // 3. 순위 보상 지급 (이미 지급된 경우)
  if (post.prizePoints > 0) {
    await db.userWallet.update({
      where: { userId: originalCreatorId },
      data: {
        pointsBalance: { increment: post.prizePoints },
        pointsEarnedTotal: { increment: post.prizePoints }
      }
    });
  }

  // 4. 위로금 추가 지급
  const compensationBonus = 10000; // 10,000P

  await db.userWallet.update({
    where: { userId: originalCreatorId },
    data: {
      pointsBalance: { increment: compensationBonus },
      pointsEarnedTotal: { increment: compensationBonus }
    }
  });

  // 5. 거래 내역 기록
  await db.pointTransactions.create({
    data: {
      userId: originalCreatorId,
      amount: post.prizePoints + compensationBonus,
      type: 'copyright_compensation',
      description: `도용 게시물 원작자 보상 (${post.battle.title})`,
      battleId: post.battleId
    }
  });

  return {
    transferredPrize: post.prizePoints,
    compensationBonus,
    totalCompensation: post.prizePoints + compensationBonus,
    votesTransferred: post.votes.length
  };
}
```

### 보상 체계

```yaml
원작자 보상:
  1. 순위 보상:
     - 도용자가 받은 순위 보상 전액 지급
     - 예: 2등 50,000P → 원작자에게 지급

  2. 위로금:
     - 추가로 10,000P 지급
     - 도용 피해 보상

  3. 게시물 소유권:
     - 모든 투표 기록 인계
     - 향후 활용 가능

총 보상 예시:
  - 순위 보상: 50,000P
  - 위로금: 10,000P
  - 합계: 60,000P
```

---

## 📞 신고 프로세스

### 사용자 신고 UI

#### Step 1: 신고 시작
```
게시물 화면
  ↓
[...] 더보기 메뉴
  ↓
[🚨 신고하기] 클릭
```

#### Step 2: 신고 사유 선택
```
┌────────────────────────────────┐
│  신고 사유를 선택해주세요        │
│                                │
│  ○ 도용 (타인 영상 무단 사용)   │
│  ○ 부적절한 콘텐츠              │
│  ○ 스팸                         │
│  ○ 기타                         │
│                                │
│  [다음]                         │
└────────────────────────────────┘
```

#### Step 3: 도용 신고 상세
```
┌────────────────────────────────┐
│  도용 신고 상세 정보            │
│                                │
│  원본 출처를 알고 계신가요?     │
│  ┌────────────────────────────┐│
│  │ 유튜브 링크, 인스타 ID 등   ││
│  └────────────────────────────┘│
│                                │
│  추가 설명 (선택)               │
│  ┌────────────────────────────┐│
│  │                            ││
│  │                            ││
│  └────────────────────────────┘│
│                                │
│  ☑️ 허위 신고 시 불이익을 받을  │
│     수 있음을 확인했습니다      │
│                                │
│  [취소]          [신고하기]     │
└────────────────────────────────┘
```

### 관리자 검토 프로세스

```yaml
Step 1: 신고 접수
  - 신고 큐에 추가
  - 우선순위: 도용 > 부적절 콘텐츠 > 스팸

Step 2: 1차 검토
  - 제출된 증거 확인
  - 영상 해시 비교
  - 외부 소스 검색

Step 3: 본인 증명 요청
  - 업로더에게 알림 발송
  - 48시간 기한 설정
  - 미제출 시 자동 조치

Step 4: 최종 판정
  - 도용 확정 or 무혐의
  - 신고자/업로더 모두에게 알림
  - 조치 실행

Step 5: 사후 관리
  - 블랙리스트 등록
  - 공개 공지 (선택)
  - 원작자 보상 처리
```

---

## 📊 통계 및 투명성

### 월간 리포트 공개

```yaml
공개 정보:
  - 총 신고 건수
  - 도용 확정 건수
  - 처리 평균 시간
  - 원작자 보상 총액

예시:
  "2025년 11월 도용 신고 통계

   총 신고: 23건
   도용 확정: 3건
   무혐의: 18건
   검토 중: 2건

   평균 처리 시간: 36시간
   원작자 보상: 총 180,000P"
```

---

## ❓ FAQ

### Q1: 친구가 찍어준 영상은 괜찮나요?
**A**: 네, 괜찮습니다. 단, 영상 속에서 춤추는 사람이 본인이어야 합니다.

### Q2: 유명 댄서의 안무를 따라해도 되나요?
**A**: 참고는 가능하지만, 동작 하나하나 완전히 똑같이 복제하면 안 됩니다. 본인만의 해석을 추가해주세요.

### Q3: 실수로 타인 영상을 올렸어요. 어떻게 하죠?
**A**: 즉시 삭제하고 support@wdb.io로 연락주세요. 의도가 없었다면 경고로 끝날 수 있습니다.

### Q4: 도용 신고가 잘못되었다면?
**A**: 본인 증명 자료를 제출하면 됩니다. 증명 성공 시 아무 문제 없습니다.

### Q5: 원작자인데 내 영상이 도용되었어요!
**A**: 앱 내 신고 기능 또는 support@wdb.io로 연락주세요. 증명 자료와 함께 제출하면 빠르게 처리됩니다.

---

## 📧 문의

- **이메일**: support@wdb.io
- **신고**: 앱 내 신고 기능 이용
- **긴급**: copyright@wdb.io

---

**Last Updated**: 2025-10-21
**Version**: 1.0
**Status**: 🔴 Phase 0.5부터 시행
**Next Review**: 1차 배틀 종료 후
