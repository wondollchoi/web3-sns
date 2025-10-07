# Web3 SNS 프론트엔드 기능 명세 및 개선 제안

> 작성일: 2025-10-07
> 버전: 1.0
> 상태: 계획 중

## 📋 목차

1. [개요](#개요)
2. [현재 기능 명세](#현재-기능-명세)
3. [개선 제안사항](#개선-제안사항)
4. [추가 필요 기능](#추가-필요-기능)
5. [컴포넌트 아키텍처](#컴포넌트-아키텍처)
6. [기술 스택 권장사항](#기술-스택-권장사항)
7. [구현 우선순위](#구현-우선순위)
8. [API 엔드포인트 정리](#api-엔드포인트-정리)
9. [성능 최적화 전략](#성능-최적화-전략)
10. [보안 및 접근성](#보안-및-접근성)

---

## 개요

Web3 SNS는 NFT 기반 콘텐츠 소유권과 광고 수익 분배를 결합한 소셜 미디어 플랫폼입니다.

### 핵심 가치
- **진정한 콘텐츠 소유**: IPFS + NFT 기반 콘텐츠 영구 보존
- **투명한 수익 분배**: PST 토큰 경제 (90-5-5 모델)
- **탈중앙화**: 지갑 기반 인증, 온체인 거래
- **크리에이터 우선**: 직접적인 수익화와 팬 관계 구축

### 현재 상태
- ✅ 지갑 서명 기반 인증 시스템 완료
- ✅ 기본 IPFS 업로드 및 NFT 민팅 기능
- 🚧 프론트엔드 UI/UX 고도화 필요
- 🚧 마켓플레이스 기능 확장 필요

---

## 현재 기능 명세

### 1. 퍼블릭 & 온보딩

#### **/ (홈 피드)**
**기능**
- 최신/인기 피드 토글
- 무한 스크롤
- 좋아요/댓글/리포스트
- 인스타그램 스타일 게시물 카드
  - 현재 가격 표시
  - 판매중 → NFT 마켓 이동 가능
  - 해시태그 표시

**이벤트**
```typescript
// 좋아요
onClick → 낙관적 업데이트 (즉시 하트 +1)
       → POST /posts/:id/like
       → 실패 시 롤백

// 팔로우
팔로우 안됨 → 팔로우 버튼 표시
클릭 → 팔로우 → 팔로잉으로 변경
    → DB 반영

// 댓글
댓글 버튼 → 인스타그램 스타일 댓글 뷰
         → 인기순 정렬
         → 대댓글 가능
         → 댓글에 좋아요 가능
```

**API 연동**
- `GET /discover/trending`
- `GET /tags/top`
- `GET /creators/top`

---

### 2. 검색

#### **기본 검색 화면**
**기능**
- 트렌딩 해시태그
- 급상승 크리에이터
- 상위 수익 게시물
- 인스타그램 검색 스타일 UI

#### **/search (통합 검색)**
**기능**
- 탭: 게시물 / 태그 / 사용자 / NFT / 마켓
- 자동완성 (해시태그, 사용자)

**쿼리 파라미터**
```
?q=keyword
&type=post|tag|user|nft|market
&period=day|week|month|all
&sort=latest|popular|revenue
&tags=include,exclude
```

**UX**
- `#tag` 입력 → 태그 모드 전환
- `@username` 입력 → 사용자 모드 전환

---

### 3. 포스트 (콘텐츠)

#### **/post/create**
**기능**
- 이미지/영상 업로드
- IPFS 업로드 진행률 표시
- 해시태그 입력
- 제목, 설명
- 기본 가격 (초기 소유)
- 나중에 프로필에서 마켓 리스팅 가능

**워크플로우**
```
1. Pinata 업로드 → IPFS CID 획득
2. POST /posts (메타데이터 + CID)
3. 스마트 컨트랙트 민팅 트랜잭션 (wagmi/viem)
```

**검증**
- 파일 크기/형식
- 금칙어 체크 (모더레이션)
- 해시태그 파싱
- Rate limiting (과한 업로드 방지)

#### **/post/[id] (상세)**
**기능**
- 미디어 뷰어
- 작성자 카드
- 해시태그 클릭 → 검색 이동
- 좋아요, 북마크, 공유
- 댓글 CRUD
- 수익/조회/좋아요 지표
- "소유/거래 정보" 탭

**이벤트**
```typescript
// 좋아요
POST /posts/:id/like (낙관적)
DELETE /posts/:id/like

// 댓글
POST /posts/:id/comments
  headers: { 'idempotency-key': uuid }

// 북마크
POST /users/me/bookmarks
```

**API 연동**
- `GET /posts/:id`
- `GET /posts/:id/comments`
- `GET /posts/:id/nft`
- `GET /posts/:id/analytics`

#### **/post/[id]/edit (작성자 전용)**
**기능**
- 캡션/태그 수정
- 판매 여부 전환 (온체인 동기 필요)

**API**
- `PATCH /posts/:id`
- 스마트 컨트랙트 `setSale()` 트랜잭션

---

### 4. 프로필 & 소셜

#### **/profile/[handle]**
**탭 구조**
1. **게시물**: 내가 올린 포스트
2. **소유한 NFT**: 보유 중인 NFT 목록
   - 토큰 ID, 수익, 누적 거래가
3. **좋아요/북마크**: 저장한 게시물
4. **활동 (Activity)**: 타임라인
   - 팔로우, 거래, 댓글 로그

**API**
- `GET /users/:id`
- `GET /users/:id/posts`
- `GET /nfts?owner=:address`
- `GET /users/:id/likes`
- `GET /users/:id/activity`

#### **/friends 또는 /social**
**기능**
- 팔로우/언팔로우
- 상호 팔로우 = 친구 표시
- 차단/신고

**API**
- `POST /follow`
- `DELETE /follow/:id`
- `POST /block`

#### **/notifications**
**기능**
- 좋아요/댓글/오퍼/구매/판매/팔로우 알림
- 읽음 처리

**API**
- `GET /notifications`
- `POST /notifications/read`

---

### 5. 마켓플레이스

#### **/market (카탈로그)**
**기능**
- 필터: 태그, 카테고리, 가격, 수익, 조회수, 기간
- 정렬: 최신, 낮은가격, 높은수익, 거래량

**API**
```
GET /market?tag=...&sort=...&priceMin=...&priceMax=...
```

#### **/market/[contract]/[tokenId] (NFT 상세)**
**기능**
- 미디어 + 메타데이터
- 현재가/호가
- 과거 거래 내역
- 광고 수익 데이터 (7일/30일/누적)
- 구매/오퍼/리스팅 변경

**이벤트**
```typescript
// 구매 (Buy Now)
1. USDC approve 트랜잭션
2. buy(tokenId, price) 트랜잭션
3. 체결 이벤트 → 서버 webhook → UI 갱신

// 오퍼 제시
오퍼 폼 제출 → onchain offer → 서버 기록
```

**API**
- 컨트랙트 직접 호출 (wagmi)
- `GET /market/orders/:tokenId`
- `GET /market/trades/:tokenId`

#### **/market/trades (거래 기록)**
**기능**
- 전체 체결 내역
- 상위 거래
- 큰손 트래킹

**API**
- `GET /market/trades?since=...`

#### **/portfolio (내 보유/지갑)**
**기능**
- 포트폴리오 평가액
- 각 NFT: 원가, 평가수익, 광고배당
- 최근 수익 인출

**API**
- `GET /nfts?owner=me`
- 컨트랙트 `claimRevenue()` 호출

---

### 6. 크리에이터 스튜디오

> 프로필 화면에서 이동 가능

#### **/studio/analytics**
**기능**
- 게시물별 조회/좋아요/체류 시간
- 광고 수익 (일/주/월) 그래프
- CPM 추정
- 동적 가격 제안 (수익 기반)

**API**
- `GET /analytics/posts?owner=me`
- `GET /ad-revenue?postId=...`

#### **/studio/posts**
**기능**
- 내 게시물 관리 (표/카드 뷰)
- 상태: 판매중/비판매
- 가격, 재고 (ERC-1155)
- 태그, 모더레이션 상태

**API**
- `GET /users/me/posts`
- `PATCH /posts/:id`

#### **/studio/payouts**
**기능**
- 광고 수익 정산 내역
- USDC 인출 버튼

**API**
- `GET /payouts`
- 컨트랙트 `claimRevenue()`

---

### 7. 설정

#### **/settings**
**섹션**
1. **프로필**: 닉네임, 소개, 링크
   - `PATCH /users/me`
2. **지갑 & 보안**
   - 로그인 디바이스 관리
   - 재인증 (EIP-4361)
   - 세션 종료
3. **알림**
   - 푸시/이메일/온체인 이벤트 구독
4. **차단/신고 관리**
5. **개발자 키 (옵션)**
   - 읽기 전용 API 토큰 발급

**토큰 관리**
- JWT 만료 시 재서명 플로우

---

### 8. 관리 (옵션)

#### **/admin/moderation**
**기능**
- 신고 큐
- AI 모더레이션 점수
- 수동 액션: 가림/삭제/경고

**API**
- `GET /admin/reports`
- `POST /admin/actions`

---

## 개선 제안사항

### 1. 홈 피드 개선

#### 🎯 필수 개선
- **피드 알고리즘 개인화**
  - 팔로우한 크리에이터 우선
  - 관심사 기반 추천
  - 참여도 학습

- **실시간 업데이트**
  - 새 게시물 알림 배너
  - "N개의 새 게시물" 표시

- **스켈레톤 로딩**
  - 로딩 상태 개선
  - Shimmer 효과

#### 💡 추가 기능
- Pull-to-refresh
- 광고 게시물 삽입 (네이티브 광고)
- 피드 필터 (팔로잉만, 전체, 트렌딩)

### 2. 검색 개선

#### 🎯 필수 개선
- **검색 히스토리**
  - 최근 검색어 저장
  - 로컬 스토리지 + 서버 동기화

- **자동완성 고도화**
  - Debounce 최적화
  - 인기 검색어 제안
  - 오타 수정 제안

#### 💡 추가 기능
- 검색 결과 하이라이팅
- 빈 결과 시 추천 콘텐츠
- 검색 필터 저장 (프리셋)
- 고급 검색 (AND, OR, NOT 연산)

### 3. 포스트 개선

#### 🎯 필수 개선
- **업로드 UX**
  - 드래그 앤 드롭
  - 진행률 표시
  - 업로드 취소/재시도

- **미디어 편집**
  - 이미지 크롭/회전
  - 기본 필터
  - 썸네일 선택 (비디오)

#### 💡 추가 기능
- 멀티미디어 믹스 (이미지 + 비디오)
- 초안 저장
- 예약 게시
- 게시물 통계 (실시간 조회수)
- 크로스 포스팅 (Twitter, Instagram)

### 4. 프로필 & 소셜 개선

#### 🎯 필수 개선
- **프로필 커스터마이징**
  - 배너 이미지
  - 아바타 편집
  - 테마 색상

- **검증 시스템**
  - 인증된 크리에이터 배지
  - 레벨/티어 시스템

#### 💡 추가 기능
- 팔로우 추천 알고리즘
- 뮤트 기능 (언팔 없이 숨기기)
- 프로필 공유 (QR 코드, 소셜 미디어)
- 활동 필터링 (타입별)
- 프로필 방문자 통계

### 5. 마켓플레이스 개선

#### 🎯 필수 개선
- **가격 알림**
  - 원하는 가격 도달 시 알림
  - 푸시/이메일/인앱

- **워치리스트/위시리스트**
  - 관심 NFT 저장
  - 가격 변동 추적

#### 💡 추가 기능
- 가격 히스토리 차트 (Recharts)
- 유사 NFT 추천
- 대량 구매/판매
- 경매 시스템
- 번들 판매 (여러 NFT 묶음)
- 오퍼 자동 수락 조건

### 6. 크리에이터 스튜디오 개선

#### 🎯 필수 개선
- **분석 대시보드 고도화**
  - 실시간 데이터 업데이트
  - 커스텀 기간 설정
  - CSV 내보내기

- **최적화 제안**
  - 최적 게시 시간
  - 해시태그 추천
  - 가격 제안

#### 💡 추가 기능
- 경쟁사 분석 (벤치마킹)
- 콘텐츠 성과 예측 (AI)
- A/B 테스팅
- 팬 인사이트 (상위 팬, 지역)
- 수익 예측 모델

---

## 추가 필요 기능

### 누락된 중요 페이지

#### **/onboarding**
첫 사용자 온보딩 플로우
```
1. 지갑 연결 가이드
2. 프로필 설정
3. 관심사 선택
4. 팔로우 추천
5. 첫 게시물 작성 튜토리얼
```

#### **/explore**
카테고리별 탐색
- 아트, 사진, 영상, 음악 등
- 큐레이션된 컬렉션
- 신규 크리에이터 스포트라이트

#### **/trending**
트렌딩 콘텐츠 전용 페이지
- 실시간 급상승
- 24시간 인기
- 주간 베스트

#### **/collections**
NFT 컬렉션 페이지
- 테마별 컬렉션
- 크리에이터 컬렉션
- 큐레이션 컬렉션

#### **/leaderboard**
리더보드
- 크리에이터 랭킹 (수익, 팔로워)
- 컬렉터 랭킹 (보유액, 거래량)
- 게시물 랭킹 (조회수, 좋아요)

#### **/help**
도움말 & FAQ
- 시작하기 가이드
- FAQ
- 트러블슈팅
- 라이브 챗 지원

#### **/terms**, **/privacy**, **/about**
법적 문서 및 소개 페이지

---

### 추가 기능 제안

#### 🌓 다크모드
- 시스템 설정 연동
- 수동 전환 토글
- 커스텀 테마 (향후)

#### 🌍 다국어 지원 (i18n)
- 한국어, 영어 기본
- 일본어, 중국어 확장
- `next-i18next` 또는 `react-intl`

#### 🔔 실시간 알림
- WebSocket 연동
- 브라우저 푸시 알림 (PWA)
- 알림 센터 실시간 업데이트

#### 📤 공유 기능
- 트위터, 디스코드 공유
- 임베드 코드 생성
- 링크 프리뷰 생성

#### 📄 내보내기
- 크리에이터 리포트 PDF
- 수익 내역 CSV
- 포트폴리오 스냅샷

#### 🔗 온체인 활동 로그
- 트랜잭션 히스토리 뷰어
- Etherscan 링크
- 가스비 통계

#### 📱 PWA (Progressive Web App)
- 오프라인 지원
- 설치 가능
- 푸시 알림
- 백그라운드 동기화

---

## 컴포넌트 아키텍처

### Atomic Design 기반 계층 구조

#### 1️⃣ Atoms (기본 단위)
가장 작은 UI 요소, 재사용성 최대화

```typescript
// atoms/
├── Button.tsx
├── Input.tsx
├── Avatar.tsx
├── Badge.tsx
├── Icon.tsx
├── Spinner.tsx
├── Tooltip.tsx
├── Alert.tsx
├── Checkbox.tsx
├── Radio.tsx
├── Switch.tsx
└── Skeleton.tsx
```

**예시: Button**
```typescript
interface ButtonProps {
  variant: 'primary' | 'secondary' | 'ghost' | 'danger';
  size: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  icon?: ReactNode;
  onClick?: () => void;
  children: ReactNode;
}
```

#### 2️⃣ Molecules (조합)
Atoms를 조합한 간단한 기능 컴포넌트

```typescript
// molecules/
├── LikeButton.tsx        // Button + Icon + 카운트
├── FollowButton.tsx      // Button + 상태 관리
├── PriceTag.tsx          // Badge + 가격 포맷
├── TagPill.tsx           // Badge + 해시태그
├── UserBadge.tsx         // Avatar + 이름 + 배지
├── MediaViewer.tsx       // 이미지/비디오 뷰어
├── SearchBar.tsx         // Input + 자동완성
├── FilterChip.tsx        // Chip + 선택 상태
├── ShareButton.tsx       // Button + 공유 메뉴
└── BookmarkButton.tsx    // Button + 북마크 상태
```

**예시: LikeButton**
```typescript
interface LikeButtonProps {
  postId: string;
  initialLikes: number;
  isLiked: boolean;
  onLike: (postId: string) => Promise<void>;
}
```

#### 3️⃣ Organisms (복잡한 기능)
Molecules를 조합한 복잡한 UI 블록

```typescript
// organisms/
├── PostCard.tsx              // 피드 게시물 카드
├── CommentList.tsx           // 댓글 목록 + 폼
├── UserProfile.tsx           // 프로필 헤더
├── CreatePostModal.tsx       // 게시물 작성 모달
├── OfferDialog.tsx           // NFT 오퍼 다이얼로그
├── ListingEditor.tsx         // NFT 리스팅 편집
├── AnalyticsChart.tsx        // 분석 차트
├── FilterDrawer.tsx          // 필터 사이드바
├── NotificationCenter.tsx    // 알림 센터
├── WalletConnectionModal.tsx // 지갑 연결
├── TransactionStatusModal.tsx// 트랜잭션 상태
├── ImageGallery.tsx          // 이미지 갤러리
└── InfiniteScrollList.tsx    // 무한 스크롤 리스트
```

**예시: PostCard**
```typescript
interface PostCardProps {
  post: Post;
  showAuthor?: boolean;
  onLike: () => void;
  onComment: () => void;
  onShare: () => void;
}
```

#### 4️⃣ Templates (레이아웃)
페이지 구조 정의

```typescript
// templates/
├── FeedLayout.tsx        // 피드 레이아웃 (네비게이션 + 피드 + 사이드바)
├── ProfileLayout.tsx     // 프로필 레이아웃 (헤더 + 탭 + 콘텐츠)
├── MarketLayout.tsx      // 마켓 레이아웃 (필터 + 그리드)
├── StudioLayout.tsx      // 스튜디오 레이아웃 (사이드바 + 콘텐츠)
└── SettingsLayout.tsx    // 설정 레이아웃 (메뉴 + 폼)
```

#### 5️⃣ Pages (라우트)
실제 페이지 컴포넌트

```typescript
// app/ (Next.js App Router)
├── (main)/
│   ├── page.tsx          // 홈 피드
│   ├── search/page.tsx
│   └── explore/page.tsx
├── post/
│   ├── create/page.tsx
│   └── [id]/page.tsx
├── profile/[handle]/page.tsx
├── market/
│   ├── page.tsx
│   └── [contract]/[tokenId]/page.tsx
└── studio/
    ├── analytics/page.tsx
    ├── posts/page.tsx
    └── payouts/page.tsx
```

---

### 추가 필요 컴포넌트

#### UI 시스템 컴포넌트
```typescript
// system/
├── Toast.tsx             // 토스트 알림 시스템
├── ConfirmDialog.tsx     // 확인 다이얼로그
├── ErrorBoundary.tsx     // 에러 바운더리
├── LayoutShell.tsx       // 전체 레이아웃
├── NetworkSwitcher.tsx   // 네트워크 전환
└── LoadingOverlay.tsx    // 로딩 오버레이
```

#### 성능 최적화 컴포넌트
```typescript
// performance/
├── VirtualList.tsx       // react-window 기반 가상 리스트
├── LazyImage.tsx         // 지연 로딩 이미지
├── IntersectionObserver.tsx // 뷰포트 감지
└── Suspense.tsx          // 서스펜스 래퍼
```

---

## 기술 스택 권장사항

### 필수 라이브러리

#### 🎨 UI 컴포넌트
```json
{
  "shadcn/ui": "latest",        // 기본 UI 컴포넌트
  "tailwindcss": "^3.4.0",      // 스타일링
  "clsx": "^2.1.0",             // 클래스 조합
  "tailwind-merge": "^2.2.0"    // Tailwind 클래스 병합
}
```

#### 📊 데이터 관리
```json
{
  "@tanstack/react-query": "^5.0.0",  // 서버 상태 관리
  "zustand": "^4.4.0",                 // 클라이언트 상태 관리
  "immer": "^10.0.0"                   // 불변성 관리
}
```

#### 🔗 Web3
```json
{
  "wagmi": "^2.0.0",           // React Hooks for Ethereum
  "viem": "^2.0.0",            // TypeScript Ethereum library
  "connectkit": "^1.7.0",      // 지갑 연결 UI
  "ethers": "^6.10.0"          // Ethereum utilities
}
```

#### 📤 IPFS & 업로드
```json
{
  "pinata-web3": "latest",     // Pinata SDK
  "react-dropzone": "^14.2.0", // 드래그 앤 드롭
  "react-image-crop": "^11.0.0" // 이미지 크롭
}
```

#### 📈 차트 & 시각화
```json
{
  "recharts": "^2.10.0",       // 차트 라이브러리
  "framer-motion": "^11.0.0"   // 애니메이션
}
```

#### 🛠️ 유틸리티
```json
{
  "date-fns": "^3.0.0",        // 날짜 처리
  "react-hook-form": "^7.49.0", // 폼 관리
  "zod": "^3.22.0",            // 스키마 검증
  "react-intersection-observer": "^9.5.0", // 무한 스크롤
  "react-window": "^1.8.0",    // 가상 리스트
  "sonner": "^1.3.0"           // 토스트 알림
}
```

#### 🌍 국제화
```json
{
  "next-intl": "^3.4.0"        // Next.js i18n
}
```

---

### 권장 설정

#### TypeScript 설정
```json
{
  "compilerOptions": {
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true,
    "paths": {
      "@/*": ["./src/*"],
      "@/components/*": ["./src/components/*"],
      "@/lib/*": ["./src/lib/*"],
      "@/hooks/*": ["./src/hooks/*"]
    }
  }
}
```

#### Tailwind 설정
```javascript
// tailwind.config.js
module.exports = {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: { /* ... */ },
        secondary: { /* ... */ }
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out'
      }
    }
  },
  plugins: [
    require('@tailwindcss/typography'),
    require('@tailwindcss/forms')
  ]
}
```

---

## 구현 우선순위

### Phase 0: 필수 인프라 (1주)
**목표**: 개발 환경 및 기본 시스템 구축

✅ **완료**
- 지갑 서명 기반 인증 시스템
- JWT 토큰 관리
- 기본 API 구조

🚧 **진행 필요**
- [ ] 기본 레이아웃 컴포넌트
  - LayoutShell
  - Navigation (Top + Bottom)
  - MobileNav
- [ ] 에러 처리 시스템
  - ErrorBoundary
  - Toast 알림
  - API 에러 인터셉터
- [ ] 로딩 상태 컴포넌트
  - Skeleton screens
  - Spinner
  - Progress bar
- [ ] React Query 설정
  - 쿼리 클라이언트 설정
  - 캐시 전략
  - 에러 처리

---

### Phase 1: 코어 소셜 기능 (2주)
**목표**: 기본 소셜 미디어 기능 완성

#### Week 1: 피드 & 포스트
- [ ] 홈 피드
  - 무한 스크롤
  - 최신순 정렬
  - PostCard 컴포넌트
  - 스켈레톤 로딩
- [ ] 포스트 상세 페이지
  - MediaViewer
  - 작성자 정보
  - 메타데이터 표시
- [ ] 포스트 작성
  - 이미지 업로드 (로컬만)
  - 제목/설명 입력
  - 해시태그 파싱

#### Week 2: 인터랙션 & 프로필
- [ ] 좋아요/댓글 시스템
  - LikeButton (낙관적 업데이트)
  - CommentList
  - CommentForm
  - 대댓글 지원
- [ ] 프로필 페이지 (기본)
  - 프로필 헤더
  - 게시물 탭
  - 게시물 그리드
- [ ] 검색 (기본)
  - 검색바
  - 게시물 검색만
  - 결과 리스트

**완료 기준**
- 게시물 작성 → 피드 표시 → 상세 보기 → 좋아요/댓글 가능
- 프로필에서 내 게시물 확인 가능
- 기본 검색 작동

---

### Phase 2: Web3 통합 (2주)
**목표**: IPFS + NFT 민팅 + 마켓플레이스 기본

#### Week 1: IPFS & NFT 민팅
- [ ] IPFS 업로드 통합
  - Pinata SDK 연동
  - 업로드 진행률
  - 에러 처리
  - 재시도 로직
- [ ] NFT 민팅 플로우
  - 메타데이터 생성
  - 스마트 컨트랙트 호출
  - 트랜잭션 상태 추적
  - TransactionStatusModal
- [ ] 지갑 연결 개선
  - WalletConnectionModal
  - 네트워크 체크
  - 잔액 표시

#### Week 2: 마켓플레이스 기본
- [ ] 마켓 상세 페이지
  - NFT 정보 표시
  - 현재가/소유자
  - 과거 거래 내역
- [ ] 구매 기능
  - BuyNowButton
  - USDC approve
  - buy() 트랜잭션
  - 체결 확인
- [ ] 포트폴리오 페이지
  - 보유 NFT 목록
  - 평가액 계산
  - 수익 통계

**완료 기준**
- 게시물 작성 시 IPFS 업로드 + NFT 민팅 성공
- 민팅된 NFT를 마켓에서 확인 가능
- 다른 사용자 NFT 구매 가능

---

### Phase 3: 소셜 기능 확장 (1주)
**목표**: 팔로우, 알림, 프로필 완성

- [ ] 팔로우 시스템
  - FollowButton
  - 팔로워/팔로잉 목록
  - 팔로우 추천
- [ ] 알림 시스템
  - NotificationCenter
  - 알림 목록
  - 읽음 처리
  - 실시간 업데이트 (폴링)
- [ ] 프로필 완성
  - 소유한 NFT 탭
  - 좋아요/북마크 탭
  - 활동 타임라인
  - 프로필 편집
- [ ] 검색 고도화
  - 탭 구조 (게시물/태그/사용자)
  - 자동완성
  - 필터

**완료 기준**
- 팔로우/언팔로우 작동
- 알림 수신 및 확인 가능
- 프로필 모든 탭 작동
- 통합 검색 완성

---

### Phase 4: 크리에이터 도구 (2주)
**목표**: 분석, 관리, 수익화

#### Week 1: 분석 대시보드
- [ ] 스튜디오 레이아웃
  - StudioLayout
  - 사이드바 네비게이션
- [ ] 분석 페이지
  - AnalyticsChart (Recharts)
  - 조회수/좋아요 그래프
  - 기간 선택
  - CSV 내보내기
- [ ] 광고 수익 통계
  - 수익 그래프
  - CPM 표시
  - 게시물별 수익

#### Week 2: 게시물 관리 & 수익 인출
- [ ] 게시물 관리
  - 게시물 테이블
  - 상태 변경 (판매/비판매)
  - 가격 수정
  - 태그 수정
- [ ] 수익 인출
  - Payouts 페이지
  - 정산 내역
  - claimRevenue() 호출
  - 인출 히스토리

**완료 기준**
- 크리에이터가 자신의 통계 확인 가능
- 게시물 판매 상태 관리 가능
- 광고 수익 인출 가능

---

### Phase 5: 고급 기능 & 최적화 (2주)

#### Week 1: 마켓플레이스 확장
- [ ] 오퍼 시스템
  - OfferDialog
  - makeOffer() 트랜잭션
  - 오퍼 수락/거절
  - 오퍼 목록
- [ ] 리스팅 관리
  - ListingEditor
  - 가격 변경
  - 판매 취소
- [ ] 마켓 카탈로그
  - 필터 시스템
  - 정렬 옵션
  - 페이지네이션
- [ ] 위시리스트
  - 저장 기능
  - 위시리스트 페이지
  - 가격 알림

#### Week 2: 성능 & UX 개선
- [ ] 성능 최적화
  - 이미지 최적화 (Next.js Image)
  - 무한 스크롤 가상화 (react-window)
  - 코드 스플리팅
  - API 요청 배칭
- [ ] UX 개선
  - 다크모드
  - 토스트 알림 개선
  - 로딩 상태 개선
  - 에러 메시지 개선
- [ ] 접근성
  - ARIA 레이블
  - 키보드 네비게이션
  - 색상 대비 개선

---

### Phase 6: 고급 기능 (선택적, 2주+)

- [ ] 실시간 기능
  - WebSocket 연동
  - 실시간 알림
  - 실시간 피드 업데이트
- [ ] PWA
  - Service Worker
  - 오프라인 지원
  - 푸시 알림
- [ ] 다국어 지원
  - next-intl 설정
  - 한/영 번역
- [ ] 고급 분석
  - 경쟁사 분석
  - 콘텐츠 성과 예측
  - A/B 테스팅
- [ ] 추가 페이지
  - Onboarding
  - Explore
  - Trending
  - Collections
  - Leaderboard

---

## API 엔드포인트 정리

### 인증
```
POST   /api/auth/challenge       # 논스 생성
POST   /api/auth/verify          # 서명 검증 & JWT 발급
POST   /api/auth/refresh         # JWT 갱신
DELETE /api/auth/logout          # 로그아웃
```

### 사용자
```
GET    /api/users/:id            # 사용자 프로필
PATCH  /api/users/me             # 내 프로필 수정
GET    /api/users/:id/posts      # 사용자 게시물
GET    /api/users/:id/nfts       # 사용자 소유 NFT
GET    /api/users/:id/likes      # 좋아요한 게시물
GET    /api/users/:id/activity   # 활동 로그
GET    /api/users/me/bookmarks   # 북마크
POST   /api/users/me/bookmarks   # 북마크 추가
DELETE /api/users/me/bookmarks/:id # 북마크 제거
```

### 팔로우
```
POST   /api/follow               # 팔로우
DELETE /api/follow/:id           # 언팔로우
GET    /api/users/:id/followers  # 팔로워 목록
GET    /api/users/:id/following  # 팔로잉 목록
POST   /api/block                # 차단
DELETE /api/block/:id            # 차단 해제
```

### 게시물
```
GET    /api/posts                # 피드 (쿼리: sort, page, limit)
POST   /api/posts                # 게시물 작성
GET    /api/posts/:id            # 게시물 상세
PATCH  /api/posts/:id            # 게시물 수정
DELETE /api/posts/:id            # 게시물 삭제
POST   /api/posts/:id/like       # 좋아요
DELETE /api/posts/:id/like       # 좋아요 취소
GET    /api/posts/:id/nft        # NFT 정보
GET    /api/posts/:id/analytics  # 게시물 통계
```

### 댓글
```
GET    /api/posts/:id/comments   # 댓글 목록
POST   /api/posts/:id/comments   # 댓글 작성
PATCH  /api/comments/:id         # 댓글 수정
DELETE /api/comments/:id         # 댓글 삭제
POST   /api/comments/:id/like    # 댓글 좋아요
```

### 검색
```
GET    /api/search               # 통합 검색
  ?q=keyword
  &type=post|tag|user|nft
  &sort=latest|popular|revenue
  &period=day|week|month|all
GET    /api/search/autocomplete  # 자동완성
```

### 탐색
```
GET    /api/discover/trending    # 트렌딩 게시물
GET    /api/tags/top             # 인기 해시태그
GET    /api/creators/top         # 인기 크리에이터
```

### 마켓플레이스
```
GET    /api/market               # NFT 목록
  ?tag=...&sort=...&priceMin=...&priceMax=...
GET    /api/market/:contract/:tokenId  # NFT 상세
GET    /api/market/orders/:tokenId     # 오퍼 목록
GET    /api/market/trades              # 거래 내역
GET    /api/market/trades/:tokenId     # NFT별 거래 내역
GET    /api/nfts?owner=:address        # 보유 NFT
```

### 알림
```
GET    /api/notifications        # 알림 목록
POST   /api/notifications/read   # 읽음 처리
POST   /api/notifications/read-all # 전체 읽음
```

### 크리에이터 스튜디오
```
GET    /api/analytics/posts?owner=me  # 내 게시물 통계
GET    /api/ad-revenue?postId=...     # 광고 수익
GET    /api/payouts                   # 수익 정산 내역
POST   /api/payouts/claim             # 수익 인출 요청
```

### 관리자
```
GET    /api/admin/reports        # 신고 목록
POST   /api/admin/actions        # 모더레이션 액션
GET    /api/admin/stats          # 전체 통계
```

### 업로드
```
POST   /api/upload/ipfs          # IPFS 업로드 (Pinata)
POST   /api/upload/image         # 이미지 업로드 (프로필)
```

---

## 성능 최적화 전략

### 1. 이미지 최적화

#### Next.js Image 컴포넌트
```typescript
import Image from 'next/image';

<Image
  src={ipfsUrl}
  alt="Post image"
  width={800}
  height={600}
  placeholder="blur"
  blurDataURL={thumbnailUrl}
  loading="lazy"
/>
```

#### 응답형 이미지
```typescript
<Image
  src={imageUrl}
  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
  fill
/>
```

#### WebP 변환
- IPFS 업로드 시 WebP 변환
- 레거시 브라우저를 위한 폴백

---

### 2. 코드 스플리팅

#### 동적 임포트
```typescript
// 모달 컴포넌트 동적 로딩
const CreatePostModal = dynamic(
  () => import('@/components/CreatePostModal'),
  { ssr: false }
);

// 크리에이터 스튜디오 (큰 라이브러리 포함)
const StudioAnalytics = dynamic(
  () => import('@/app/studio/analytics/page'),
  { loading: () => <Skeleton /> }
);
```

#### 라우트 기반 스플리팅
```typescript
// app/ 구조는 자동으로 스플리팅됨
// 추가 최적화: loading.tsx 사용
// app/studio/analytics/loading.tsx
export default function Loading() {
  return <AnalyticsSkeleton />;
}
```

---

### 3. 무한 스크롤 최적화

#### react-window로 가상화
```typescript
import { FixedSizeList } from 'react-window';

<FixedSizeList
  height={800}
  itemCount={posts.length}
  itemSize={400}
  width="100%"
>
  {({ index, style }) => (
    <div style={style}>
      <PostCard post={posts[index]} />
    </div>
  )}
</FixedSizeList>
```

#### Intersection Observer
```typescript
import { useInView } from 'react-intersection-observer';

const { ref, inView } = useInView({
  threshold: 0.5,
  triggerOnce: false,
});

// 뷰포트에 들어오면 fetchNextPage 호출
useEffect(() => {
  if (inView && hasNextPage) {
    fetchNextPage();
  }
}, [inView]);
```

---

### 4. React Query 최적화

#### 쿼리 키 전략
```typescript
// queryKeys.ts
export const queryKeys = {
  posts: {
    all: ['posts'] as const,
    lists: () => [...queryKeys.posts.all, 'list'] as const,
    list: (filter: string) => [...queryKeys.posts.lists(), { filter }] as const,
    details: () => [...queryKeys.posts.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.posts.details(), id] as const,
  },
  users: {
    all: ['users'] as const,
    detail: (id: string) => [...queryKeys.users.all, id] as const,
  },
};
```

#### 프리페칭
```typescript
// 프로필 페이지 호버 시 프리페치
const handleProfileHover = (userId: string) => {
  queryClient.prefetchQuery({
    queryKey: queryKeys.users.detail(userId),
    queryFn: () => fetchUser(userId),
  });
};
```

#### 낙관적 업데이트
```typescript
const { mutate: likePost } = useMutation({
  mutationFn: (postId: string) => api.likePost(postId),
  onMutate: async (postId) => {
    // 이전 쿼리 취소
    await queryClient.cancelQueries({ queryKey: queryKeys.posts.detail(postId) });

    // 이전 데이터 백업
    const previousPost = queryClient.getQueryData(queryKeys.posts.detail(postId));

    // 낙관적 업데이트
    queryClient.setQueryData(queryKeys.posts.detail(postId), (old: Post) => ({
      ...old,
      likes: old.likes + 1,
      isLiked: true,
    }));

    return { previousPost };
  },
  onError: (err, postId, context) => {
    // 에러 시 롤백
    queryClient.setQueryData(queryKeys.posts.detail(postId), context?.previousPost);
  },
  onSettled: (postId) => {
    // 항상 최신 데이터로 갱신
    queryClient.invalidateQueries({ queryKey: queryKeys.posts.detail(postId) });
  },
});
```

---

### 5. API 요청 최적화

#### 디바운스
```typescript
import { useDebouncedValue } from '@/hooks/useDebouncedValue';

const [searchQuery, setSearchQuery] = useState('');
const debouncedQuery = useDebouncedValue(searchQuery, 300);

const { data: results } = useQuery({
  queryKey: ['search', debouncedQuery],
  queryFn: () => searchApi(debouncedQuery),
  enabled: debouncedQuery.length > 0,
});
```

#### 배칭
```typescript
// React Query의 자동 배칭 활용
// 동시에 여러 쿼리 실행
const queries = useQueries({
  queries: [
    { queryKey: ['user', userId], queryFn: () => fetchUser(userId) },
    { queryKey: ['posts', userId], queryFn: () => fetchUserPosts(userId) },
    { queryKey: ['nfts', userId], queryFn: () => fetchUserNFTs(userId) },
  ],
});
```

---

### 6. 메모이제이션

#### useMemo
```typescript
const sortedPosts = useMemo(() => {
  return posts.sort((a, b) => b.createdAt - a.createdAt);
}, [posts]);
```

#### React.memo
```typescript
export const PostCard = React.memo(({ post, onLike }: PostCardProps) => {
  // ...
}, (prevProps, nextProps) => {
  // 커스텀 비교 함수
  return prevProps.post.id === nextProps.post.id &&
         prevProps.post.likes === nextProps.post.likes;
});
```

---

### 7. Web3 최적화

#### 트랜잭션 배칭
```typescript
// Multicall을 사용한 여러 컨트랙트 호출 배칭
import { useContractReads } from 'wagmi';

const { data } = useContractReads({
  contracts: [
    {
      ...nftContract,
      functionName: 'ownerOf',
      args: [tokenId],
    },
    {
      ...nftContract,
      functionName: 'tokenURI',
      args: [tokenId],
    },
    {
      ...marketContract,
      functionName: 'getPrice',
      args: [tokenId],
    },
  ],
});
```

#### 가스비 최적화
```typescript
// 가스비 예측
const { data: gasEstimate } = useEstimateGas({
  ...buyConfig,
  enabled: Boolean(buyConfig),
});

// 사용자에게 표시
<GasEstimate amount={gasEstimate} />
```

---

## 보안 및 접근성

### 보안

#### 1. XSS 방지
```typescript
// 사용자 입력 sanitize
import DOMPurify from 'isomorphic-dompurify';

const sanitizedContent = DOMPurify.sanitize(userInput, {
  ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a'],
  ALLOWED_ATTR: ['href'],
});
```

#### 2. CSRF 방지
```typescript
// API 요청에 CSRF 토큰 포함
const csrfToken = getCookie('csrf-token');

fetch('/api/posts', {
  method: 'POST',
  headers: {
    'X-CSRF-Token': csrfToken,
  },
});
```

#### 3. Rate Limiting (클라이언트)
```typescript
// 좋아요 스팸 방지
const [lastLikeTime, setLastLikeTime] = useState(0);

const handleLike = () => {
  const now = Date.now();
  if (now - lastLikeTime < 1000) {
    toast.error('Too fast! Please slow down.');
    return;
  }
  setLastLikeTime(now);
  likePost();
};
```

#### 4. 지갑 서명 검증
```typescript
// 민감한 작업 전 재서명 요구
const { signMessageAsync } = useSignMessage();

const handleDeletePost = async () => {
  const message = `Delete post ${postId} at ${Date.now()}`;
  const signature = await signMessageAsync({ message });

  await deletePost(postId, signature, message);
};
```

---

### 접근성 (a11y)

#### 1. ARIA 레이블
```typescript
<button
  aria-label={`Like post by ${author.name}`}
  aria-pressed={isLiked}
  onClick={handleLike}
>
  <HeartIcon aria-hidden="true" />
  <span className="sr-only">
    {isLiked ? 'Unlike' : 'Like'} this post
  </span>
</button>
```

#### 2. 키보드 네비게이션
```typescript
const handleKeyDown = (e: KeyboardEvent) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    handleLike();
  }
};

<div
  role="button"
  tabIndex={0}
  onKeyDown={handleKeyDown}
  onClick={handleLike}
>
  Like
</div>
```

#### 3. 포커스 관리
```typescript
import { useFocusTrap } from '@/hooks/useFocusTrap';

// 모달 오픈 시 포커스 트랩
const modalRef = useFocusTrap(isOpen);

<dialog ref={modalRef} open={isOpen}>
  {/* 모달 내용 */}
</dialog>
```

#### 4. 색상 대비
```css
/* WCAG AA 기준 (4.5:1) 충족 */
.primary-button {
  background: #0066CC; /* 충분한 대비 */
  color: #FFFFFF;
}

/* 포커스 인디케이터 */
button:focus-visible {
  outline: 2px solid #0066CC;
  outline-offset: 2px;
}
```

#### 5. 스크린 리더 지원
```typescript
<nav aria-label="Main navigation">
  <ul>
    <li>
      <a href="/" aria-current={pathname === '/' ? 'page' : undefined}>
        Home
      </a>
    </li>
  </ul>
</nav>

{/* 로딩 상태 알림 */}
<div aria-live="polite" aria-atomic="true">
  {isLoading && 'Loading posts...'}
</div>
```

#### 6. 대체 텍스트
```typescript
<img
  src={post.imageUrl}
  alt={`${post.title} by ${post.author.name}`}
/>

{/* 장식적 이미지 */}
<img src={decorativeUrl} alt="" role="presentation" />
```

---

## 추가 고려사항

### 1. SEO 최적화
```typescript
// app/post/[id]/page.tsx
export async function generateMetadata({ params }): Promise<Metadata> {
  const post = await fetchPost(params.id);

  return {
    title: post.title,
    description: post.description,
    openGraph: {
      title: post.title,
      description: post.description,
      images: [post.imageUrl],
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.description,
      images: [post.imageUrl],
    },
  };
}
```

### 2. 에러 추적
```typescript
// Sentry 통합
import * as Sentry from '@sentry/nextjs';

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  tracesSampleRate: 1.0,
});

// 에러 바운더리
class ErrorBoundary extends React.Component {
  componentDidCatch(error, errorInfo) {
    Sentry.captureException(error, { contexts: { react: errorInfo } });
  }
}
```

### 3. 분석 & 모니터링
```typescript
// Vercel Analytics
import { Analytics } from '@vercel/analytics/react';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
```

---

## 다음 단계

1. **Phase 0 완료**: 기본 인프라 구축
2. **디자인 시스템 확정**: Figma 프로토타입
3. **컴포넌트 개발 시작**: Atoms → Molecules → Organisms
4. **API 연동**: 백엔드와 협업
5. **테스트**: 단위 테스트 + E2E 테스트
6. **배포**: Vercel 스테이징 환경

---

## 참고 자료

### 디자인 참고
- Instagram (피드, 프로필, 스토리)
- OpenSea (NFT 마켓플레이스)
- Foundation (크리에이터 중심 NFT 플랫폼)
- Zora (Web3 소셜 + NFT)

### 기술 문서
- [Next.js 14 Docs](https://nextjs.org/docs)
- [React Query Docs](https://tanstack.com/query/latest)
- [wagmi Docs](https://wagmi.sh/)
- [shadcn/ui](https://ui.shadcn.com/)
- [Tailwind CSS](https://tailwindcss.com/docs)

---

**문서 작성**: Claude Code
**최종 수정**: 2025-10-07
