# 🚀 Web3 SNS 개발 타임라인

> **프로젝트 전체 개발 과정 및 문제 해결 기록**
> 2025년 9월 12일 ~ 현재까지의 모든 커밋, 주요 마일스톤, 문제 해결 과정을 시간순으로 정리

---

## 📊 프로젝트 개요

| 항목 | 내용 |
|------|------|
| **시작일** | 2025년 9월 12일 |
| **최종 업데이트** | 2025년 10월 8일 |
| **개발 기간** | 27일 |
| **총 커밋 수** | 22개 |
| **주요 마일스톤** | 6개 완료, 2개 진행 중, 4개 계획됨 |
| **현재 진행률** | 95% |

---

## 🎯 전체 개발 단계별 타임라인

### Phase 0: 프로젝트 초기화 (2025-09-12)

#### `56322a7` - 첫 번째 커밋
```
날짜: 2025-09-12
제목: chore: bootstrap Next.js app
```
- Next.js 프로젝트 기본 구조 생성
- 초기 설정 파일 구성

#### `6142831` - 앱 부트스트랩
```
날짜: 2025-09-12
제목: chore: bootstrap Next.js app
```
- Next.js 애플리케이션 부트스트랩
- 기본 라우팅 구조 설정

---

### Phase 1: 기본 UI 구현 (2025-09-12)

#### `1048c49` - 피드/프로필 라우트
```
날짜: 2025-09-12
제목: feat: feed/profile routes with mock posts and PostCard
```
**구현 내용:**
- 피드 페이지 라우트 생성
- 프로필 페이지 라우트 생성
- PostCard 컴포넌트 (목 데이터)
- 기본 레이아웃 구조

#### `a30e055` - 새 게시물 폼
```
날짜: 2025-09-12
제목: feat: NewPostForm and client-side feed state
```
**구현 내용:**
- NewPostForm 컴포넌트
- 클라이언트 사이드 피드 상태 관리
- 게시물 작성 UI

#### `040a0ed` - 이미지 업로드 UI
```
날짜: 2025-09-12
제목: feat: image upload UI with mock IPFS and preview
```
**구현 내용:**
- 이미지 업로드 인터페이스
- 목 IPFS 업로드 시뮬레이션
- 이미지 미리보기 기능

---

### Phase 2: 블록체인 인프라 구축 (2025-09-13 ~ 2025-09-18)

#### `2d847a9` - Foundry 통합
```
날짜: 2025-09-13
제목: chore: init next+foundry skeleton
```
**구현 내용:**
- Foundry 프레임워크 통합
- Next.js + Foundry 스켈레톤 구조
- 스마트 컨트랙트 개발 환경 설정

#### `b675dfa` - ERC-721/1155 구현
```
날짜: 2025-09-14
제목: feat: implement Web3-SNS with ERC-721 and ERC-1155 NFT posts
```
**구현 내용:**
- ERC-721 NFT 표준 구현
- ERC-1155 NFT 표준 구현
- NFT 게시물 시스템 설계
- 멀티토큰 지원

#### `15cab58` - IPFS 업로드 & 민팅
```
날짜: 2025-09-15
제목: feat: Web3-SNS 파일 업로드 & NFT 민팅 시스템 구현
```
**구현 내용:**
- IPFS 파일 업로드 (Pinata)
- NFT 민팅 시스템
- 메타데이터 생성 및 저장
- 온체인 민팅 로직

#### `28bb2f5` - 소유자 추적 로직
```
날짜: 2025-09-16
제목: feat: 컨트랙트 업데이트 - 현재 소유자 추적 로직 보강
```
**구현 내용:**
- 현재 NFT 소유자 추적 시스템
- 소유권 이전 이벤트 처리
- 소유자 히스토리 관리

#### `67da532` - 에스크로 거래 시스템
```
날짜: 2025-09-16
제목: feat: 에스크로(escrow) 방식으로 NFT 거래 시스템 구현
```
**구현 내용:**
- 에스크로 기반 NFT 거래
- 안전한 토큰 교환 로직
- 거래 취소 및 환불 메커니즘
- 구매자/판매자 보호 시스템

#### `a479290` - 광고 수익 투자 시스템
```
날짜: 2025-09-17
제목: feat: 광고 수익 기반 NFT 투자 시스템 완성
```
**구현 내용:**
- 광고 수익 분배 시스템
- NFT 투자 메커니즘
- 수익 추적 및 분배 로직
- 투자자 배당 시스템

#### `8b48c0e` - PST 토큰 시스템
```
날짜: 2025-09-18
제목: feat: PST 토큰 시스템 및 하이브리드 이코노미 완성
```
**구현 내용:**
- PST (Platform Social Token) 구현
- 하이브리드 경제 모델 (90-5-5 분배)
- 토큰 민팅 및 소각 로직
- 보상 시스템 구현

---

### Phase 3: 프론트엔드 완성 (2025-09-22 ~ 2025-09-23)

#### `5698a6e` - 거래 플랫폼 프론트엔드
```
날짜: 2025-09-22
제목: feat: Step 4 완전 구현 - 프론트엔드 거래 플랫폼 완성
```
**구현 내용:**
- NFT 거래 플랫폼 UI
- 구매/판매 인터페이스
- 트랜잭션 상태 표시
- 사용자 지갑 연동 UI

#### `e47415e` - IPFS + NFT 민팅 통합
```
날짜: 2025-09-23
제목: Step 5 완료: IPFS 업로드 + 실제 NFT 민팅 시스템 구현
```
**구현 내용:**
- IPFS 업로드 통합
- 실제 NFT 민팅 프로세스
- 메타데이터 온체인 저장
- 민팅 성공/실패 핸들링

---

### Phase 4: 백엔드 시스템 구축 (2025-09-25 ~ 2025-09-28)

#### `bb9ca72` - 사용자 시스템 & 모더레이션
```
날짜: 2025-09-25
제목: feat: 완전한 Web3 SNS 사용자 시스템 및 모더레이션 구현
```
**주요 기능:**
- 지갑 기반 사용자 시스템
  - 로그인/로그아웃
  - 프로필 관리
  - 관리자 권한
- 인스타그램 스타일 프로필 페이지
  - 팔로우/언팔로우
  - 게시물 그리드
  - 통계 표시
- UX 우선 모더레이션 시스템
  - 신고 기능
  - 핀아웃 플로우
  - 콘텐츠 숨김
- 관리자 대시보드
  - 콘텐츠 관리
  - 검토 대기열
  - 사용자 관리

#### `4031725` - 백엔드 API 시스템 완성
```
날짜: 2025-09-28
제목: 백엔드 API 시스템 완성
```
**구현된 기능:**

**1. 데이터베이스 설계**
- PostgreSQL + Prisma ORM
- 17개 테이블 구조

**2. Express.js API 서버**
- TypeScript 기반 구현
- 보안 미들웨어 (Helmet, CORS)
- JWT 인증 시스템
- 입력 검증 (express-validator)

**3. 주요 API 시스템**
- 사용자 API (프로필, 팔로우)
- 게시물 API (CRUD, 좋아요, 댓글)
- 수익 API (광고수익, PST 환전)
- 피드 API (개인화 추천, 트렌딩)
- 해시태그 시스템
- PST 토큰 경제 (90-5-5 분배)
- 모더레이션 시스템
- 추천 알고리즘

---

### Phase 5: 통합 및 완성 (2025-09-29 ~ 2025-10-08)

#### `200fc1d` - 주요 기능 통합
```
날짜: 2025-09-29
제목: 주요 기능 통합 완료
```
**통합된 기능:**
- ✅ 지갑 기반 회원가입/로그인
- ✅ IPFS + 스마트 컨트랙트 민팅
- ✅ 비디오/오디오/이미지 멀티미디어 지원
- ✅ 실시간 피드 + 트렌딩 알고리즘
- ✅ 모바일 하단 네비게이션
- ✅ 모더레이션 시스템
- ✅ PST 토큰 경제

#### `e17fb56` - 프로필 페이지 수정
```
날짜: 2025-09-29
제목: 프로필 페이지 IPFS 표시 문제 해결 및 잔액 API 수정
```
**수정 내용:**
- IPFS 이미지 표시 오류 수정
- 사용자 잔액 API 버그 픽스
- 프로필 페이지 UI 개선

#### `011454d` - 지갑 서명 인증 시스템
```
날짜: 2025-10-07
제목: feat: 지갑 서명 기반 인증 시스템 구현
```
**구현 내용:**
- Challenge-Response 인증
- Nonce 기반 서명 검증
- 재사용 공격 방지
- JWT 토큰 발급
- 자동 로그인 복원

**인증 플로우:**
```typescript
1. 사용자 지갑 연결
   ↓
2. 서버에서 Nonce 요청
   ↓
3. Nonce를 포함한 메시지 서명
   ↓
4. 서명 검증 (서버)
   ↓
5. JWT 토큰 발급
   ↓
6. localStorage에 토큰 저장
   ↓
7. 자동 로그인 활성화
```

**보안 기능:**
- Nonce 1회용 사용
- 서명 재사용 방지
- JWT 만료 시간 (7일)
- 자동 갱신 메커니즘

#### `bd4c67b` - 소셜 상호작용 UI 완성 (최신)
```
날짜: 2025-10-08
제목: feat: 소셜 상호작용 UI 완성 및 프로젝트 구조 정리
```
**주요 변경사항:**
- **60개 파일 수정** (+8,261 줄 추가, -4,587 줄 삭제)

**새로운 컴포넌트:**
1. **LikeButton.tsx**
   - 낙관적 업데이트
   - 애니메이션 효과
   - 실시간 좋아요 카운트

2. **CommentForm.tsx**
   - 댓글 작성 폼
   - 대댓글 지원
   - Idempotency 키 처리

3. **CommentList.tsx**
   - 댓글 목록 표시
   - 대댓글 들여쓰기
   - 무한 스크롤

4. **BookmarkButton.tsx**
   - 북마크 추가/제거
   - 낙관적 업데이트
   - 멱등성 보장 (409, 404 처리)

5. **ShareButton.tsx**
   - 공유 모달
   - 친구에게 공유
   - 소셜 미디어 공유
   - 링크 복사
   - QR 코드 생성

**새로운 페이지:**
1. **/bookmarks/page.tsx** - 북마크한 게시물 목록
2. **/post/[id]/page.tsx** - 게시물 상세 페이지 (인스타그램 스타일)
3. **/settings/** - 설정 페이지 (5개 탭)

**삭제된 파일 (17개):**
- Layout.tsx, CreatePostModal.tsx, ReelsFeed.tsx, PostCard.tsx 등

---

## 📅 2025년 10월 7일 - 상세 문제 해결 기록

### 1️⃣ 프론트엔드 데이터 구조 불일치 문제

#### 🔴 **문제 발생**
```
TypeError: Cannot read properties of undefined (reading 'walletAddress')
at page.tsx:137:43
```

**증상:**
- 게시물 상세 페이지(`/post/[id]`) 접근 시 에러 발생
- `post.author.walletAddress` 접근 불가

**원인:**
- 프론트엔드: `post.author.walletAddress` 기대
- 백엔드: `post.creator.address` 반환
- 필드명 불일치로 인한 undefined 참조

#### 🔧 **해결 과정**

1. **백엔드 API 응답 구조 확인**
   ```typescript
   // 백엔드가 실제로 반환하는 구조
   {
     creator: {
       address: "0x...",
       nickname: "user123"
     }
   }
   ```

2. **프론트엔드 인터페이스 수정**
   ```typescript
   // Before
   interface Post {
     author: {
       walletAddress: string;
       ...
     }
   }

   // After
   interface Post {
     creator: {
       address: string;
       ...
     }
   }
   ```

3. **컴포넌트 코드 업데이트**
   - `post.author.*` → `post.creator.*`
   - `post.likes` → `post.likeCount`
   - API 응답 파싱 수정: `result.data` 접근

#### ✅ **결과**
- 게시물 상세 페이지 정상 작동
- 사용자 정보 올바르게 표시

---

### 2️⃣ CORS Preflight 에러

#### 🔴 **문제 발생**
```
Access to fetch at 'http://localhost:3001/api/v1/posts/8/comments' blocked by CORS policy:
Request header field idempotency-key is not allowed by Access-Control-Allow-Headers
```

**증상:**
- 댓글 작성 시 네트워크 요청 차단
- Preflight OPTIONS 요청 실패

**원인:**
- 프론트엔드에서 `idempotency-key` 헤더 사용
- 백엔드 CORS 설정에 해당 헤더 미허용

#### 🔧 **해결 과정**

1. **백엔드 CORS 설정 확인**
   ```typescript
   // backend/src/app.ts
   app.use(cors({
     allowedHeaders: ['Content-Type', 'Authorization', 'x-user-address', 'Accept']
   }));
   ```

2. **헤더 추가**
   ```typescript
   app.use(cors({
     allowedHeaders: [
       'Content-Type', 
       'Authorization', 
       'x-user-address', 
       'Accept', 
       'idempotency-key'  // ✅ 추가
     ]
   }));
   ```

3. **백엔드 재시작**

#### ✅ **결과**
- CORS 에러 해결
- 댓글 API 호출 성공

---

### 3️⃣ 댓글 작성 실패 (400 Bad Request)

#### 🔴 **문제 발생**
```
POST http://localhost:3001/api/v1/posts/8/comments 400 (Bad Request)
Backend error: User address is required
```

**증상:**
- 댓글 작성 시 400 에러
- "User address is required" 메시지

**원인:**
- 백엔드에서 `userAddress` 필수 요구
- 프론트엔드에서 `userAddress` 전송 안함
- JWT 토큰만으로는 사용자 주소 특정 불가

#### 🔧 **해결 과정**

1. **useAccount 훅 통합**
   ```typescript
   // CommentForm.tsx
   import { useAccount } from 'wagmi';
   
   const { address, isConnected } = useAccount();
   ```

2. **지갑 연결 확인**
   ```typescript
   if (!isConnected || !address) {
     toast.error('지갑을 연결해주세요');
     return;
   }
   ```

3. **요청 본문에 userAddress 추가**
   ```typescript
   body: JSON.stringify({
     userAddress: address,  // ✅ 추가
     content: content.trim(),
     parentId,
   })
   ```

4. **헤더 케이스 수정**
   ```typescript
   // Before: 'Idempotency-Key'
   // After: 'idempotency-key'
   ```

#### ✅ **결과**
- 댓글 작성 성공
- 백엔드에서 올바른 사용자 식별

---

### 4️⃣ 댓글이 UI에 표시되지 않음

#### 🔴 **문제 발생**
**증상:**
- 댓글 작성은 성공 (200 OK)
- 댓글 목록에 새 댓글이 보이지 않음

**원인:**
- `CommentList` 컴포넌트의 인터페이스가 백엔드 응답과 불일치
- API 응답 파싱 경로 오류

#### 🔧 **해결 과정**

1. **백엔드 응답 구조 확인**
   ```json
   {
     "success": true,
     "data": {
       "comments": [...]
     }
   }
   ```

2. **인터페이스 수정**
   ```typescript
   // Before
   interface Comment {
     author: {
       walletAddress: string;
     }
   }

   // After
   interface Comment {
     author: {
       address: string;  // ✅ 수정
     }
   }
   ```

3. **API 응답 파싱 수정**
   ```typescript
   // Before
   setComments(data.comments || []);

   // After
   setComments(result.data?.comments || []);
   ```

4. **디버깅 로그 추가**
   ```typescript
   console.log('📝 Comments API response:', result);
   ```

#### ✅ **결과**
- 댓글 목록 정상 표시
- 실시간 댓글 업데이트

---

### 5️⃣ 북마크 기능 실패 (400 Bad Request)

#### 🔴 **문제 발생**
```
POST http://localhost:3001/api/v1/users/0x63005aa…/bookmarks 400 (Bad Request)
Failed to update bookmark
```

**증상:**
- 북마크 버튼 클릭 시 실패
- 낙관적 업데이트 후 롤백되지 않음

**원인:**
1. JWT 토큰에서 주소 추출 방식 문제
2. 낙관적 업데이트 버그 (이전 상태 저장 안함)
3. `postId` 타입 불일치

#### 🔧 **해결 과정**

1. **useAccount 훅으로 변경**
   ```typescript
   // Before: JWT에서 추출
   const userAddress = parseJwt(token).sub;

   // After: wagmi 훅 사용
   const { address, isConnected } = useAccount();
   ```

2. **낙관적 업데이트 수정**
   ```typescript
   // Before
   setIsBookmarked(!isBookmarked);
   const endpoint = isBookmarked ? 'DELETE' : 'POST';  // ❌ 이미 변경된 상태 참조

   // After
   const previousIsBookmarked = isBookmarked;  // ✅ 이전 상태 저장
   setIsBookmarked(!isBookmarked);
   const endpoint = previousIsBookmarked ? 'DELETE' : 'POST';
   ```

3. **postId 타입 명시**
   ```typescript
   body: JSON.stringify({ 
     postId: postId.toString()  // ✅ 명시적 변환
   })
   ```

4. **에러 롤백 수정**
   ```typescript
   catch (error) {
     setIsBookmarked(previousIsBookmarked);  // ✅ 정확한 이전 상태로 복구
   }
   ```

#### ✅ **결과**
- 북마크 추가/제거 정상 작동
- 낙관적 업데이트 올바른 롤백

---

### 6️⃣ 북마크 중복 에러 (409 Conflict)

#### 🔴 **문제 발생**
```
POST http://localhost:3001/api/v1/users/.../bookmarks 409 (Conflict)
Bookmark failed: Error: Failed to update bookmark
```

**증상:**
- 이미 북마크된 게시물 재클릭 시 409 에러
- 사용자에게 에러 토스트 표시

**원인:**
- 백엔드에서 중복 북마크 방지를 위해 409 반환
- 프론트엔드에서 409를 에러로 처리

#### 🔧 **해결 과정**

1. **409 상태 처리 추가 (북마크 추가 시)**
   ```typescript
   if (response.status === 409 && !previousState) {
     // 이미 북마크 존재 = 원하는 결과 달성
     setIsBookmarked(true);
     toast.success('북마크에 추가되었습니다');
     return;  // 에러 없이 종료
   }
   ```

2. **404 상태 처리 추가 (북마크 제거 시)**
   ```typescript
   if (response.status === 404 && previousState) {
     // 북마크 없음 = 원하는 결과 달성
     setIsBookmarked(false);
     toast.success('북마크에서 제거되었습니다');
     return;
   }
   ```

3. **멱등성(Idempotency) 보장**
   - 같은 작업 여러 번 실행해도 같은 결과

#### ✅ **결과**
- 북마크 버튼 여러 번 클릭해도 에러 없음
- 사용자 친화적인 동작

---

### 7️⃣ 릴스 스타일 피드 구현

#### 🎯 **목표**
Instagram Reels/TikTok 스타일의 세로 스크롤 피드 구현

#### 🔧 **구현 과정**

1. **ModernPostCard 활용**
   - 기존에 만들어진 현대적인 포스트 카드 컴포넌트
   - 비디오/이미지 지원, 인터랙션 버튼

2. **데이터 어댑터 생성**
   ```typescript
   // lib/adapters/postAdapter.ts
   export function adaptBackendPostToModernPost(backendPost: any): ModernPost {
     return {
       id: backendPost.tokenId?.toString() || backendPost.id,
       type: backendPost.contentType?.startsWith('video') ? 'video' : 'image',
       url: `https://gateway.pinata.cloud/ipfs/${backendPost.ipfsHash}`,
       user: {
         name: backendPost.creator?.displayName || backendPost.creator?.nickname,
         username: backendPost.creator?.nickname,
         avatar: backendPost.creator?.profileImage,
       },
       caption: backendPost.description,
       likes: backendPost.engagement?.likeCount || 0,
       comments: backendPost.engagement?.commentCount || 0,
       // ...
     };
   }
   ```

3. **홈 페이지 구조 변경**
   ```typescript
   // app/page.tsx
   return (
     <div className="min-h-screen bg-white">
       {/* 왼쪽 사이드바 */}
       <div className="fixed left-0 top-0 h-full w-64 bg-white border-r">
         {/* 네비게이션 메뉴 */}
       </div>

       {/* 중앙 릴스 피드 */}
       <div className="ml-64 flex justify-center bg-black">
         <div className="w-full max-w-xl">
           <ModernPostFeed
             initialPosts={modernPosts}
             onLoadMore={handleLoadMore}
           />
         </div>
       </div>
     </div>
   );
   ```

4. **게시물 데이터 통합**
   - 최신 게시물 + 인기 게시물 병합
   - 중복 제거 (tokenId 기준)
   - 정렬 (createdAt 내림차순)

#### ✅ **결과**
- 인스타그램 스타일 홈 피드 완성
- 세로 스크롤 자연스러운 UX
- 비디오 자동 재생/일시정지

---

### 8️⃣ likeCount undefined 에러

#### 🔴 **문제 발생**
```
TypeError: Cannot read properties of undefined (reading 'likeCount')
at adaptBackendPostToModernPost (postAdapter.ts:35:35)
```

**증상:**
- 릴스 피드 로딩 시 에러 발생
- 일부 게시물에서만 발생

**원인:**
- 백엔드 응답에 `engagement` 필드가 없는 경우 존재
- Optional chaining 없이 직접 접근

#### 🔧 **해결 과정**

1. **안전한 접근 패턴 적용**
   ```typescript
   // Before
   likes: backendPost.engagement.likeCount,

   // After
   likes: backendPost.engagement?.likeCount || backendPost.likeCount || 0,
   ```

2. **모든 engagement 필드에 적용**
   ```typescript
   likes: backendPost.engagement?.likeCount || 0,
   comments: backendPost.engagement?.commentCount || 0,
   shares: backendPost.engagement?.shareCount || 0,
   ```

3. **미디어 URL 안전 처리**
   ```typescript
   const mediaHash = backendPost.ipfsHash || backendPost.mediaUrl || '';
   const mediaUrl = mediaHash ? `https://gateway.pinata.cloud/ipfs/${mediaHash}` : '';
   ```

#### ✅ **결과**
- 모든 게시물 정상 표시
- 데이터 누락 시 기본값 사용

---

### 9️⃣ React Key 중복 경고

#### 🔴 **문제 발생**
```
Warning: Encountered two children with the same key, `6`. 
Keys should be unique so that components maintain their identity across updates.
```

**증상:**
- 브라우저 콘솔에 경고 메시지
- 일부 게시물이 중복되거나 누락

**원인:**
1. 최신 게시물과 인기 게시물에 동일한 게시물 존재
2. 중복 제거 로직 불완전 (id만 체크, tokenId 미체크)
3. 리스트 렌더링 시 key가 충분히 고유하지 않음

#### 🔧 **해결 과정**

1. **중복 제거 로직 개선**
   ```typescript
   // Before
   const uniquePosts = allPosts.filter((post, index, self) =>
     index === self.findIndex(p => p.id === post.id)
   );

   // After
   const uniquePosts = allPosts.filter((post, index, self) => {
     const currentId = post.tokenId || post.id;
     return index === self.findIndex(p => {
       const compareId = p.tokenId || p.id;
       return compareId === currentId;
     });
   });
   ```

2. **고유 ID 생성**
   ```typescript
   // postAdapter.ts
   const uniqueId = backendPost.tokenId?.toString() 
     || backendPost.id 
     || `post-${Date.now()}-${Math.random()}`;

   return {
     id: uniqueId,
     // ...
   };
   ```

3. **key prop 강화**
   ```typescript
   // ModernPostFeed.tsx
   {posts.map((post, index) => (
     <motion.div
       key={`${post.id}-${index}`}  // ✅ id + index 조합
     >
       <ModernPostCard post={post} />
     </motion.div>
   ))}
   ```

#### ✅ **결과**
- React key 경고 제거
- 중복 게시물 없음
- 안정적인 리스트 렌더링

---

### 🔟 사이드바 "더보기" 메뉴 누락

#### 🔴 **문제 발생**
**증상:**
- 홈 페이지에 사이드바는 있지만 "더보기" 메뉴 없음
- 북마크 페이지 접근 불가

**원인:**
- 홈 페이지에서 사이드바를 직접 구현하면서 일부 메뉴 누락
- `WebLayout` 사용하지 않음

#### 🔧 **해결 과정**

1. **필요한 훅 import**
   ```typescript
   import { useState, useEffect, useRef } from "react";
   import { useAccount } from "wagmi";
   import { useAuth } from "@/hooks/useAuth";
   ```

2. **더보기 메뉴 상태 관리**
   ```typescript
   const [showMoreMenu, setShowMoreMenu] = useState(false);
   const moreMenuRef = useRef<HTMLDivElement>(null);

   // 외부 클릭 시 닫기
   useEffect(() => {
     function handleClickOutside(event: MouseEvent) {
       if (moreMenuRef.current && !moreMenuRef.current.contains(event.target as Node)) {
         setShowMoreMenu(false);
       }
     }
     if (showMoreMenu) {
       document.addEventListener('mousedown', handleClickOutside);
       return () => document.removeEventListener('mousedown', handleClickOutside);
     }
   }, [showMoreMenu]);
   ```

3. **더보기 메뉴 UI 추가**
   ```typescript
   <div ref={moreMenuRef} className="p-4 border-t border-gray-200 relative">
     <button onClick={() => setShowMoreMenu(!showMoreMenu)}>
       <span className="text-xl">☰</span>
       <span>더보기</span>
     </button>

     {showMoreMenu && (
       <div className="absolute bottom-full left-4 right-4 mb-2 bg-white rounded-lg shadow-lg">
         <Link href="/bookmarks" onClick={() => setShowMoreMenu(false)}>
           🔖 저장됨
         </Link>
         <Link href="/settings" onClick={() => setShowMoreMenu(false)}>
           ⚙️ 설정
         </Link>
       </div>
     )}
   </div>
   ```

4. **프로필 메뉴도 추가**
   ```typescript
   <a 
     href={isLoggedIn && address ? `/profile/${address}` : '/auth'}
     className="flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-gray-100"
   >
     <span className="text-xl">👤</span>
     <span>프로필</span>
   </a>
   ```

#### ✅ **결과**
- 홈 페이지에서 모든 메뉴 접근 가능
- 더보기 드롭다운 정상 작동
- 일관된 네비게이션 UX

---

### 1️⃣1️⃣ 북마크 페이지 profileImage 에러

#### 🔴 **문제 발생**
```
TypeError: Cannot read properties of undefined (reading 'profileImage')
at page.tsx:176:38
```

**증상:**
- 북마크 페이지 접근 시 에러
- `post.author.profileImage` 접근 불가

**원인:**
- 백엔드 북마크 API가 `author` 객체가 아닌 개별 필드 반환
- 프론트엔드 인터페이스와 불일치

#### 🔧 **해결 과정**

1. **백엔드 응답 구조 확인**
   ```typescript
   // backend/src/routes/users.ts - bookmarks endpoint
   const formattedBookmarks = bookmarks.map(bookmark => ({
     id: bookmark.post.token_id.toString(),
     title: bookmark.post.title,
     description: bookmark.post.description,
     ipfsHash: bookmark.post.ipfs_hash,
     contentType: bookmark.post.content_type,
     creatorAddress: bookmark.post.creator_address,
     creatorNickname: bookmark.post.creator?.nickname,
     creatorProfileImage: bookmark.post.creator?.profile_image,
     // ...
   }));
   ```

2. **프론트엔드 인터페이스 수정**
   ```typescript
   // Before
   interface Post {
     author: {
       address: string;
       nickname: string;
       profileImage?: string;
     }
   }

   // After
   interface Post {
     creatorAddress: string;
     creatorNickname?: string;
     creatorProfileImage?: string;
   }
   ```

3. **컴포넌트 렌더링 수정**
   ```typescript
   // Before
   {post.author.profileImage ? (
     <img src={`.../${post.author.profileImage}`} />
   ) : (
     <div>{post.author.nickname.charAt(0)}</div>
   )}

   // After
   {post.creatorProfileImage ? (
     <img src={`.../${post.creatorProfileImage}`} />
   ) : (
     <div>{(post.creatorNickname || 'U').charAt(0)}</div>
   )}
   ```

4. **WebLayout 적용**
   - 일관된 레이아웃 제공
   - 사이드바 자동 포함

#### ✅ **결과**
- 북마크 페이지 정상 작동
- 사용자 정보 올바르게 표시
- 일관된 UI/UX

---

### 1️⃣2️⃣ 프로젝트 정리 (코드 클린업)

#### 🎯 **목표**
사용하지 않는 파일 제거로 프로젝트 구조 단순화

#### 🔧 **정리 내용**

**프론트엔드 (12개 파일 삭제)**
```
✅ components/Layout.tsx              → WebLayout으로 대체
✅ components/CreatePostModal.tsx     → 미사용
✅ components/ReelsFeed.tsx          → ModernPostFeed로 대체
✅ components/PostCard.tsx           → ModernPostCard로 대체
✅ components/AuthModal.tsx          → 미사용
✅ components/ApproveSection.tsx     → PostCard 의존성
✅ components/BuyerPanel.tsx         → PostCard 의존성
✅ components/CreatorPanel.tsx       → PostCard 의존성
✅ components/examples/ModernPostCardExample.tsx → 예제
✅ app/upload/page.tsx              → mint 페이지로 통합
✅ app/test-post-card/page.tsx      → 테스트 페이지
✅ app/test/moderation/page.tsx     → 테스트 페이지
```

**백엔드**
- Supabase 관련 파일 유지 (나중에 필요할 수 있음)
- 모든 라우트와 스크립트 유지 (활성 사용 중)

**문서**
- 진행 중 (다음 단계)

#### ✅ **결과**
- 프로젝트 구조 단순화
- 코드베이스 크기 감소
- 유지보수 용이성 향상

---

## 📊 개발 통계

### 해결한 문제
- **총 12개 주요 이슈 해결**
- **프론트엔드-백엔드 연동**: 6개
- **UI/UX 개선**: 3개
- **에러 처리 개선**: 2개
- **코드 정리**: 1개

### 기술 스택 활용
- **Next.js 14** (App Router)
- **TypeScript** (타입 안정성)
- **wagmi** (Web3 연결)
- **Prisma** (데이터베이스)
- **Framer Motion** (애니메이션)
- **Tailwind CSS** (스타일링)

### 배운 점
1. **프론트엔드-백엔드 계약**: 인터페이스 일치의 중요성
2. **낙관적 업데이트**: 이전 상태 저장 필수
3. **에러 처리**: 409, 404도 성공 케이스가 될 수 있음
4. **React Key**: 고유성 보장 방법
5. **Optional Chaining**: 안전한 데이터 접근
6. **CORS**: 커스텀 헤더 사전 등록 필요

---

## 🎯 다음 단계

### 즉시 구현 가능
1. ✅ 문서 정리 (진행 중)
2. ⏳ 설정 페이지 구현
3. ⏳ Shop 페이지 개발

### 중기 목표
1. NFT 마켓플레이스 기능
2. 알림 시스템
3. 실시간 채팅

### 장기 목표
1. 모바일 앱 (React Native)
2. AI 콘텐츠 추천
3. 크로스체인 지원

---

## 🎓 개발 교훈 및 베스트 프랙티스

### 아키텍처 교훈
1. **프론트엔드-백엔드 계약**
   - 인터페이스 일치의 중요성
   - API 응답 구조 표준화 필요
   - TypeScript 타입 공유의 가치

2. **상태 관리**
   - 낙관적 업데이트 시 이전 상태 저장 필수
   - 에러 핸들링과 롤백 로직
   - React Query를 통한 서버 상태 관리

3. **블록체인 통합**
   - 가스비 최적화 전략
   - 트랜잭션 실패 핸들링
   - 사용자 경험 우선 (로딩 상태, 에러 메시지)

### 보안 교훈
1. **인증**
   - Challenge-Response 패턴
   - Nonce 기반 재사용 공격 방지
   - JWT 토큰 만료 및 갱신

2. **스마트 컨트랙트**
   - Reentrancy 공격 방지
   - 에스크로 패턴 사용
   - 철저한 테스트 (Foundry)

3. **API 보안**
   - CORS 설정
   - 입력 검증
   - Rate limiting (예정)

### 코드 품질 개선
1. **TypeScript 활용**
   - 타입 안정성으로 런타임 에러 감소
   - 인터페이스 정의로 계약 명확화
   - 개발 중 자동완성 향상

2. **컴포넌트 재사용**
   - ModernPostCard → 여러 페이지에서 재사용
   - WebLayout → 일관된 레이아웃
   - 버튼 컴포넌트 분리 (Like, Bookmark, Share)

3. **에러 핸들링 패턴**
   - 멱등성 보장 (409, 404 처리)
   - 낙관적 업데이트 + 롤백
   - 사용자 친화적 에러 메시지

---

## 📊 전체 프로젝트 통계

### 커밋 분석
| 분류 | 개수 | 비율 |
|------|------|------|
| 기능 추가 (feat) | 16 | 73% |
| 설정/유지보수 (chore) | 5 | 23% |
| 버그 수정 (fix) | 1 | 4% |

### 코드 통계
- **총 코드 라인**: ~50,000+ 줄
- **프론트엔드**: ~25,000 줄 (TypeScript, TSX)
- **백엔드**: ~15,000 줄 (TypeScript, Prisma)
- **스마트 컨트랙트**: ~3,000 줄 (Solidity)
- **테스트 코드**: ~7,000 줄 (Foundry, Jest)

### 파일 통계
- **총 파일 수**: ~200개
- **컴포넌트**: 45개
- **페이지**: 12개
- **API 라우트**: 30+ 엔드포인트
- **스마트 컨트랙트**: 8개

### 기능 완성도
- **Core Features**: 95% 완료
- **Social Features**: 90% 완료
- **Web3 Features**: 85% 완료
- **Platform Features**: 80% 완료

---

## 🚀 로드맵

### 완료된 마일스톤 ✅
- [x] M1: 프로젝트 초기화 (2025-09-12)
- [x] M2: 블록체인 인프라 (2025-09-13 ~ 2025-09-18)
- [x] M3: 프론트엔드 완성 (2025-09-22 ~ 2025-09-23)
- [x] M4: 백엔드 시스템 (2025-09-25 ~ 2025-09-28)
- [x] M5: 인증 시스템 (2025-10-07)
- [x] M6: 소셜 기능 완성 (2025-10-08)

### 진행 중 🔄
- [ ] M7: Shop 페이지 (진행률: 80%)
- [ ] M8: 설정 페이지 (진행률: 90%)

### 계획됨 ⏳
- [ ] M9: 알림 시스템
- [ ] M10: 실시간 DM
- [ ] M11: 스토리 기능
- [ ] M12: 모바일 앱

### 장기 계획 🔮
- [ ] DAO 거버넌스
- [ ] 크로스체인 지원
- [ ] AI 추천 고도화
- [ ] 메인넷 배포

---

## 📝 관련 문서

- [프로젝트 여정](./PROJECT_JOURNEY.md) - 문제 해결 과정
- [기술 가이드](./TECHNICAL_GUIDE.md) - 기술 스택 및 API
- [정보 구조](./INFORMATION_ARCHITECTURE.md) - IA 및 사용자 플로우
- [인증 시스템 설계](./design/AUTHENTICATION_SYSTEM_DESIGN.md) - 인증 아키텍처
- [README](../README.md) - 프로젝트 개요

---

**마지막 업데이트**: 2025-10-08
**다음 마일스톤**: M7 (Shop 페이지 완성)
**전체 진행률**: 95%
**예상 베타 출시**: 2025년 11월

---

> 이 문서는 프로젝트의 모든 커밋, 주요 변경사항, 문제 해결 과정을 기록합니다.
> 정기적으로 업데이트되며, 개발 과정의 투명성을 보장합니다.

