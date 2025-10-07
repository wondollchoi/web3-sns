# Web3 SNS 현재 진행 상황 및 다음 단계

> 최종 업데이트: 2025-10-07
> 버전: 2.0

## 📊 현재 진행 상황

### ✅ Phase 0: 필수 인프라 (100% 완료)
- [x] 지갑 서명 기반 인증 시스템
- [x] JWT 토큰 관리 (24시간 만료)
- [x] 기본 레이아웃 (WebLayout, BottomNavigation)
- [x] React Query 설정
- [x] wagmi + viem Web3 설정

### ✅ Phase 1: 코어 소셜 기능 (80% 완료)
**완료**
- [x] 홈 피드 (Reels 스타일 세로 피드)
- [x] 포스트 작성 (CreatePostModal)
- [x] IPFS 업로드 (Pinata)
- [x] NFT 민팅 (MintingFlow)
- [x] 프로필 페이지 (기본)
- [x] 팔로워/팔로잉 목록
- [x] 검색 기능 (SearchBar)
- [x] 모더레이션 시스템

**미완성**
- [ ] 좋아요/댓글 UI 연동 (백엔드 API만 존재)
- [ ] 북마크 기능
- [ ] 공유 기능
- [ ] 댓글 대댓글

### ❌ Phase 2: Web3 통합 (30% 완료)
**완료**
- [x] IPFS 업로드
- [x] NFT 민팅
- [x] 온체인 NFT 조회 (PostCard)

**미완성**
- [ ] 마켓플레이스 페이지
- [ ] NFT 상세 페이지
- [ ] 구매 기능 (Buy Now)
- [ ] 포트폴리오 페이지
- [ ] 가격/거래 히스토리

### ❌ Phase 3: 소셜 확장 (0% 완료)
- [ ] 알림 시스템
- [ ] 실시간 알림 (WebSocket)
- [ ] 프로필 고도화 (배너, 통계)
- [ ] 검색 고도화 (필터, 탭)

### ❌ Phase 4: 크리에이터 도구 (0% 완료)
- [ ] 분석 대시보드
- [ ] 광고 수익 통계
- [ ] 수익 인출
- [ ] 게시물 관리

---

## 🎯 다음 우선순위

### Phase 1.5: 소셜 인터랙션 완성 (1주)
**목표**: 기본 소셜 기능 완성, 사용자 참여 유도

#### Week 1: 좋아요/댓글/북마크
```typescript
// 필수 구현
1. LikeButton 컴포넌트
   - 낙관적 업데이트
   - POST /api/posts/:id/like
   - 에러 시 롤백

2. CommentList + CommentForm
   - 댓글 목록 (인기순/최신순)
   - 댓글 작성 (멱등키)
   - 대댓글 지원

3. BookmarkButton
   - POST /api/users/me/bookmarks
   - 북마크 페이지

4. ShareButton
   - Twitter, Discord 공유
   - 링크 복사
```

**완료 기준**
- 게시물 좋아요/댓글/북마크 모두 작동
- 낙관적 업데이트 + 에러 처리
- 프로필에서 좋아요/북마크 탭 확인 가능

---

### Phase 2: 마켓플레이스 MVP (2주)
**목표**: NFT 거래 기본 기능

#### Week 1: NFT 상세 + 구매
```typescript
// /market/[contract]/[tokenId]
1. NFT 상세 페이지
   - 미디어 뷰어
   - 현재가/소유자
   - 메타데이터
   - 거래 히스토리

2. BuyNowButton
   - USDC approve
   - buy(tokenId, price)
   - TransactionStatusModal
   - 체결 확인
```

#### Week 2: 마켓 카탈로그 + 포트폴리오
```typescript
// /market
1. 마켓 카탈로그
   - NFT 그리드
   - 기본 필터 (가격, 최신)
   - 페이지네이션

2. 포트폴리오 (/portfolio)
   - 보유 NFT 목록
   - 총 평가액
   - 수익 통계
```

**완료 기준**
- 마켓에서 NFT 검색/구매 가능
- 내 포트폴리오 확인 가능
- 거래 내역 확인 가능

---

### Phase 3: 크리에이터 도구 (1주)
**목표**: 크리에이터 수익화 지원

```typescript
// /studio
1. 분석 대시보드 (/studio/analytics)
   - 게시물별 조회수/좋아요 차트
   - 광고 수익 그래프
   - 기간 선택 (일/주/월)

2. 수익 관리 (/studio/payouts)
   - 정산 내역
   - claimRevenue() 버튼
   - 인출 히스토리

3. 게시물 관리 (/studio/posts)
   - 내 게시물 테이블
   - 판매 상태 변경
   - 가격 수정
```

**완료 기준**
- 크리에이터가 수익 확인 가능
- 광고 수익 인출 가능
- 게시물 관리 가능

---

## 🛠️ 핵심 개선사항

### 1. 성능 최적화 (진행 중)
```typescript
// 필수 적용
- Next.js Image 컴포넌트 (이미지 최적화)
- 무한 스크롤 가상화 (react-window)
- 코드 스플리팅 (동적 임포트)
- API 요청 디바운스
```

### 2. UX 개선 (진행 중)
```typescript
// 우선순위 높음
- 스켈레톤 로딩 (모든 페이지)
- 토스트 알림 (sonner)
- 에러 바운더리
- 로딩 상태 개선
```

### 3. 접근성 (다음 단계)
```typescript
// Phase 4 이후
- ARIA 레이블
- 키보드 네비게이션
- 스크린 리더 지원
- 색상 대비 개선
```

---

## 📦 필요 라이브러리 추가

### 즉시 설치 필요
```bash
# Phase 1.5
pnpm add sonner                    # 토스트 알림
pnpm add @tanstack/react-query-devtools  # 디버깅

# Phase 2
pnpm add recharts                  # 차트
pnpm add date-fns                  # 날짜 처리
```

### Phase 3 이후
```bash
pnpm add react-window              # 가상 리스트
pnpm add framer-motion             # 애니메이션
pnpm add next-intl                 # 다국어
```

---

## 🔧 컴포넌트 구현 우선순위

### 1순위 (Phase 1.5)
```
atoms/
├── LikeButton.tsx          ⭐ 필수
├── BookmarkButton.tsx      ⭐ 필수
└── ShareButton.tsx         ⭐ 필수

organisms/
├── CommentList.tsx         ⭐ 필수
├── CommentForm.tsx         ⭐ 필수
└── Toast.tsx              ⭐ 필수
```

### 2순위 (Phase 2)
```
pages/
├── /market/page.tsx             ⭐ 필수
├── /market/[contract]/[tokenId]/page.tsx  ⭐ 필수
└── /portfolio/page.tsx          ⭐ 필수

organisms/
├── NFTDetailCard.tsx            ⭐ 필수
├── BuyNowButton.tsx            ⭐ 필수
├── TransactionStatusModal.tsx   ⭐ 필수
└── MarketFilter.tsx            중요
```

### 3순위 (Phase 3)
```
pages/
├── /studio/analytics/page.tsx   ⭐ 필수
├── /studio/posts/page.tsx       ⭐ 필수
└── /studio/payouts/page.tsx     ⭐ 필수

organisms/
├── AnalyticsChart.tsx           ⭐ 필수
├── PayoutHistory.tsx            ⭐ 필수
└── PostManagementTable.tsx      ⭐ 필수
```

---

## 🚀 실행 계획

### Week 1 (Phase 1.5)
- Day 1-2: LikeButton + CommentForm 구현
- Day 3-4: CommentList + 대댓글
- Day 5: BookmarkButton + ShareButton
- Day 6-7: 통합 테스트 + 버그 수정

### Week 2-3 (Phase 2)
- Week 2: NFT 상세 + 구매 기능
- Week 3: 마켓 카탈로그 + 포트폴리오

### Week 4 (Phase 3)
- Day 1-3: 분석 대시보드
- Day 4-5: 수익 관리
- Day 6-7: 게시물 관리 + 통합 테스트

---

## 📝 API 엔드포인트 현황

### ✅ 구현 완료
```
POST   /api/auth/challenge
POST   /api/auth/verify
GET    /api/users/:id
GET    /api/users/:id/followers
GET    /api/users/:id/following
GET    /api/posts
POST   /api/posts
GET    /api/search
POST   /api/upload/ipfs
```

### 🚧 부분 구현
```
POST   /api/posts/:id/like      # 백엔드만
POST   /api/posts/:id/comments  # 백엔드만
GET    /api/posts/:id/comments  # 백엔드만
```

### ❌ 미구현
```
# 마켓플레이스
GET    /api/market
GET    /api/market/:contract/:tokenId
GET    /api/market/trades
GET    /api/nfts?owner=:address

# 알림
GET    /api/notifications
POST   /api/notifications/read

# 크리에이터 스튜디오
GET    /api/analytics/posts
GET    /api/ad-revenue
GET    /api/payouts
POST   /api/payouts/claim

# 북마크
GET    /api/users/me/bookmarks
POST   /api/users/me/bookmarks
DELETE /api/users/me/bookmarks/:id
```

---

## 🎨 디자인 시스템 현황

### ✅ 완료
- Button (ui/button.tsx)
- Avatar (ui/avatar.tsx)
- Badge (ui/badge.tsx)
- 기본 레이아웃

### 🚧 필요
- Toast/Notification
- Modal (범용)
- Dialog (확인/취소)
- Tabs
- Select/Dropdown
- Card 변형

---

## 📊 메트릭 & 목표

### 현재 상태
- **페이지**: 12개
- **컴포넌트**: 20개
- **완성도**: ~40%

### Phase 1.5 목표
- **페이지**: 13개 (+북마크)
- **컴포넌트**: 25개 (+5)
- **완성도**: 55%

### Phase 2 목표
- **페이지**: 16개 (+마켓 3)
- **컴포넌트**: 32개 (+7)
- **완성도**: 70%

### Phase 3 목표
- **페이지**: 19개 (+스튜디오 3)
- **컴포넌트**: 38개 (+6)
- **완성도**: 85%

---

## 🔍 다음 액션 아이템

### 즉시 시작 (이번 주)
1. [ ] LikeButton 컴포넌트 구현
2. [ ] CommentForm 구현
3. [ ] CommentList 구현
4. [ ] React Query 낙관적 업데이트 패턴 적용
5. [ ] 토스트 알림 시스템 (sonner)

### 준비 작업
1. [ ] Recharts 설치 및 테스트
2. [ ] TransactionStatusModal 프로토타입
3. [ ] 마켓플레이스 페이지 구조 설계
4. [ ] API 명세 최종 확정

---

## 💡 개선 제안

### 기술적 개선
1. **React Query 쿼리 키 표준화**
   ```typescript
   // queryKeys.ts 생성
   export const queryKeys = {
     posts: {
       all: ['posts'],
       detail: (id: string) => [...queryKeys.posts.all, id],
       likes: (id: string) => [...queryKeys.posts.detail(id), 'likes'],
     },
   };
   ```

2. **에러 처리 중앙화**
   ```typescript
   // lib/error-handler.ts
   export function handleApiError(error: Error) {
     if (error.message.includes('401')) {
       // 재인증 플로우
     }
     toast.error(error.message);
   }
   ```

3. **로딩 상태 통합**
   ```typescript
   // components/LoadingState.tsx
   export function LoadingState({ variant }: { variant: 'page' | 'card' | 'inline' }) {
     // 통일된 로딩 UI
   }
   ```

### UX 개선
1. **Pull-to-refresh** (홈 피드)
2. **무한 스크롤 개선** (Intersection Observer)
3. **이미지 지연 로딩** (Next.js Image)
4. **스켈레톤 스크린** (모든 로딩 상태)

### 성능 개선
1. **번들 사이즈 분석** (next-bundle-analyzer)
2. **이미지 최적화** (WebP 변환)
3. **API 요청 배칭** (React Query)
4. **코드 스플리팅** (동적 임포트)

---

**문서 작성**: Claude Code
**다음 업데이트**: Phase 1.5 완료 후
