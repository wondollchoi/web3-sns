# 🚀 Web3 SNS 개발 타임라인

> **프로젝트 개발 과정의 문제 해결 기록**  
> 발생한 문제, 해결 과정, 그리고 최종 결과를 시간순으로 정리

---

## 📅 2025년 10월 7일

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

**마지막 업데이트:** 2025-10-07  
**작성자:** Development Team  
**버전:** 1.0

