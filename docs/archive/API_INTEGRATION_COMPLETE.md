# API Integration Complete - Phase 1.5 Backend Integration

**Date**: 2025-10-08
**Status**: ✅ Completed

## Overview

Phase 1.5 컴포넌트들을 실제 백엔드 API와 완전히 통합했습니다. 모든 상호작용 기능이 실제 데이터베이스와 연동되어 작동합니다.

---

## 1. Backend API Implementation

### 북마크 API 엔드포인트 추가

**파일**: `backend/src/routes/users.ts`

#### GET `/api/v1/users/:address/bookmarks`
북마크 목록 조회
```typescript
// Response
{
  success: true,
  data: {
    bookmarks: [
      {
        id: string,
        tokenId: string,
        title: string,
        description: string,
        ipfsHash: string,
        contentType: string,
        creatorAddress: string,
        creatorNickname: string,
        creatorProfileImage: string,
        likesCount: number,
        commentsCount: number,
        createdAt: Date,
        bookmarkedAt: Date
      }
    ],
    total: number
  }
}
```

#### POST `/api/v1/users/:address/bookmarks`
북마크 추가
```typescript
// Request
{
  postId: string
}

// Response
{
  success: true,
  message: 'Bookmark added',
  data: {
    bookmarkId: number,
    postId: string,
    userAddress: string,
    createdAt: Date
  }
}
```

#### DELETE `/api/v1/users/:address/bookmarks/:postId`
북마크 제거
```typescript
// Response
{
  success: true,
  message: 'Bookmark removed',
  data: {
    postId: string,
    userAddress: string
  }
}
```

### 좋아요 API (기존)

#### POST `/api/v1/posts/:id/like`
좋아요 토글 (추가/제거)
```typescript
// Request
{
  userAddress: string
}

// Response
{
  success: true,
  message: 'Like added' | 'Like removed',
  data: {
    postId: string,
    userAddress: string,
    liked: boolean,
    likeCount: number
  }
}
```

---

## 2. Frontend Components Updated

### LikeButton (`app/src/components/LikeButton.tsx`)

**주요 변경사항**:
- JWT 토큰에서 사용자 wallet address 추출
- POST 메서드로 토글 API 호출 (userAddress in body)
- 서버 응답 형식 변경 (`data.data.likeCount`, `data.data.liked`)
- 로그인 체크 및 에러 처리 개선

```typescript
// JWT decode
const payload = JSON.parse(atob(token.split('.')[1]));
const userAddress = payload.walletAddress;

// API call
POST /api/v1/posts/${postId}/like
Body: { userAddress }

// Update from response
setLikes(data.data.likeCount);
setIsLiked(data.data.liked);
```

### BookmarkButton (`app/src/components/BookmarkButton.tsx`)

**주요 변경사항**:
- JWT 토큰에서 사용자 wallet address 추출
- 실제 백엔드 API 엔드포인트 사용
- URL 패턴: `/api/v1/users/${userAddress}/bookmarks`
- 로그인 체크 및 에러 처리 개선

```typescript
// API endpoints
POST /api/v1/users/${userAddress}/bookmarks
Body: { postId }

DELETE /api/v1/users/${userAddress}/bookmarks/${postId}
```

### Bookmarks Page (`app/src/app/bookmarks/page.tsx`)

**주요 변경사항**:
- JWT 토큰에서 사용자 wallet address 추출
- 새로운 북마크 API 엔드포인트 사용
- 응답 데이터 구조 변경 (`data.data.bookmarks`)
- 로그인 체크 및 에러 처리 개선

```typescript
// Fetch bookmarks
GET /api/v1/users/${userAddress}/bookmarks

// Parse response
setBookmarks(data.data?.bookmarks || []);
```

---

## 3. Integration with Main Page

### Main Feed (`app/src/app/page.tsx`)

**통합된 컴포넌트**:
```tsx
{/* Like Button */}
<LikeButton
  postId={post.tokenId || post.id}
  initialLikes={post.likesCount || 0}
  initialIsLiked={post.isLiked || false}
/>

{/* Comment Button - Navigate to Detail */}
<button onClick={() => router.push(`/post/${post.tokenId || post.id}`)}>
  <MessageCircle />
  <span>{post.commentsCount || 0}</span>
</button>

{/* Bookmark Button */}
<BookmarkButton
  postId={post.tokenId || post.id}
  initialIsBookmarked={post.isBookmarked || false}
/>

{/* Share Button */}
<ShareButton
  postId={post.tokenId || post.id}
  title={post.title || post.description}
/>
```

**레이아웃**:
```
┌─────────────────────────────────┐
│ 게시물 카드                       │
│                                 │
│ [프로필] [작성자 정보]            │
│ [제목]                           │
│ [내용]                           │
│ [미디어]                         │
│ ─────────────────────────────   │
│ [❤️ 좋아요] [💬 댓글]  |  [🔖] [🔗] │
└─────────────────────────────────┘
```

### ModernPostCard (`app/src/components/ModernPostCard.tsx`)

**주요 변경사항**:
- LikeButton, ShareButton 통합
- 북마크 기능 인라인 구현 (TikTok 스타일에 맞춤)
- 댓글 버튼 클릭 시 상세 페이지로 이동
- Props 간소화 (onLike, onComment, onShare 제거)

```tsx
// Right action buttons (vertical layout)
<LikeButton ... />
<CommentButton onClick={() => router.push(`/post/${post.id}`)} />
<BookmarkButton ... />
<ShareButton ... />
{post.pstPrice && <PurchaseButton />}
```

---

## 4. Authentication Flow

### JWT Token Structure
```json
{
  "walletAddress": "0x...",
  "iat": 1234567890,
  "exp": 1234567890
}
```

### Token Extraction Pattern
```typescript
const token = localStorage.getItem('web3-sns-jwt');
if (!token) {
  toast.error('로그인이 필요합니다');
  return;
}

const payload = JSON.parse(atob(token.split('.')[1]));
const userAddress = payload.walletAddress;
```

---

## 5. Error Handling

### Optimistic Updates with Rollback
모든 상호작용 컴포넌트는 낙관적 업데이트 패턴을 사용합니다:

```typescript
// 1. Save current state
const previousState = currentState;

// 2. Update UI immediately
setCurrentState(newState);

// 3. API call
try {
  await fetch(...);
} catch (error) {
  // 4. Rollback on error
  setCurrentState(previousState);
  toast.error('작업에 실패했습니다');
}
```

### Error Types Handled
- 🔐 **Authentication Error**: JWT 토큰 없음 또는 만료
- 🔍 **Not Found**: 게시물 또는 북마크가 존재하지 않음
- ⚠️ **Conflict**: 중복 북마크 시도
- 🔌 **Network Error**: API 서버 연결 실패
- ❌ **Validation Error**: 잘못된 요청 데이터

---

## 6. Database Schema (Prisma)

### Bookmark Model
```prisma
model Bookmark {
  id            Int      @id @default(autoincrement())
  user_address  String
  token_id      Int
  created_at    DateTime @default(now())

  post          Post     @relation(fields: [token_id], references: [token_id])

  @@unique([user_address, token_id], name: "user_address_token_id")
  @@index([user_address])
  @@index([token_id])
  @@map("bookmarks")
}
```

### PostLike Model (기존)
```prisma
model PostLike {
  id            Int      @id @default(autoincrement())
  user_address  String
  token_id      Int
  created_at    DateTime @default(now())

  @@unique([user_address, token_id], name: "user_address_token_id")
  @@index([user_address])
  @@index([token_id])
  @@map("post_likes")
}
```

---

## 7. Testing Scenarios

### Manual Testing Checklist

#### Like Functionality
- [ ] 로그인하지 않은 상태에서 좋아요 클릭 → 로그인 필요 메시지
- [ ] 좋아요 추가 → 하트 아이콘 빨간색, 숫자 증가
- [ ] 좋아요 제거 → 하트 아이콘 회색, 숫자 감소
- [ ] 네트워크 오류 시 → UI 롤백, 에러 메시지

#### Bookmark Functionality
- [ ] 북마크 추가 → 아이콘 파란색 채워짐, 성공 메시지
- [ ] 북마크 제거 → 아이콘 회색 윤곽선, 성공 메시지
- [ ] 북마크 페이지 이동 → 목록 표시
- [ ] 북마크 목록에서 제거 → 목록에서 사라짐

#### Comment Navigation
- [ ] 댓글 버튼 클릭 → 상세 페이지 이동
- [ ] 상세 페이지에서 댓글 작성 → 성공
- [ ] 댓글 수 업데이트 확인

#### Share Functionality
- [ ] Twitter 공유 → 새 창 열림, 올바른 URL
- [ ] Discord 공유 → 링크 복사, 안내 메시지
- [ ] 링크 복사 → 클립보드 복사, 성공 메시지

---

## 8. Performance Considerations

### Optimizations Implemented
- **Optimistic UI Updates**: 즉각적인 사용자 피드백
- **Token Caching**: localStorage에 JWT 저장, 매번 재인증 불필요
- **Error Rollback**: 실패 시 자동 복구, 데이터 일관성 유지
- **Toast Notifications**: 비침투적 사용자 피드백

### Future Optimizations
- [ ] React Query 캐싱으로 중복 API 호출 감소
- [ ] WebSocket으로 실시간 좋아요/댓글 수 업데이트
- [ ] Infinite scroll + pagination 최적화
- [ ] Image lazy loading with IPFS gateways

---

## 9. API Endpoints Summary

### 사용 중인 모든 API
```
POST   /api/v1/posts/:id/like
GET    /api/v1/posts/:id/comments
POST   /api/v1/posts/:id/comments
GET    /api/v1/users/:address/bookmarks
POST   /api/v1/users/:address/bookmarks
DELETE /api/v1/users/:address/bookmarks/:postId
GET    /api/v1/posts (피드 데이터)
```

### Environment Variables
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

---

## 10. Files Changed

### Backend
- ✅ `backend/src/routes/users.ts` (+195 lines)
  - 북마크 조회/추가/삭제 API 3개 추가

### Frontend
- ✅ `app/src/components/LikeButton.tsx` (수정)
  - JWT 기반 인증, 토글 API 통합
- ✅ `app/src/components/BookmarkButton.tsx` (수정)
  - 실제 백엔드 API 연동
- ✅ `app/src/app/bookmarks/page.tsx` (수정)
  - 새로운 API 엔드포인트 사용
- ✅ `app/src/app/page.tsx` (수정)
  - 상호작용 컴포넌트 통합
- ✅ `app/src/components/ModernPostCard.tsx` (수정)
  - 새로운 컴포넌트 통합, Props 간소화

---

## 11. Next Steps

### Immediate
1. **검색 페이지 통합** - 검색 결과에도 동일한 상호작용 기능 추가
2. **프로필 이미지 IPFS 통합** - 피드에 크리에이터 프로필 이미지 표시
3. **실시간 업데이트** - React Query 도입으로 자동 리페칭

### Phase 2
4. **마켓플레이스** - NFT 판매/구매 기능
5. **알림 시스템** - 좋아요/댓글 알림
6. **팔로우 피드** - 팔로우한 사용자 게시물만 보기

---

## Conclusion

✅ **Phase 1.5 Backend Integration Complete**

모든 상호작용 기능이 실제 백엔드 API와 완전히 통합되었습니다. 사용자는 이제 다음 기능을 사용할 수 있습니다:

- ❤️ 게시물 좋아요/좋아요 취소
- 💬 게시물에 댓글 작성
- 🔖 게시물 북마크/북마크 해제
- 🔗 게시물 공유 (Twitter, Discord, 링크 복사)
- 📖 북마크한 게시물 목록 보기

모든 기능은 낙관적 업데이트와 에러 롤백을 지원하여 최상의 사용자 경험을 제공합니다.
