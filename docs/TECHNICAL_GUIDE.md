# 🛠️ Web3 SNS - 기술 가이드

> **개발자를 위한 핵심 기술 문서**  
> 시스템 아키텍처, API, 스마트 컨트랙트의 모든 것

**최종 업데이트:** 2025-10-07

---

## 📑 목차

1. [시스템 아키텍처](#시스템-아키텍처)
2. [스마트 컨트랙트](#스마트-컨트랙트)
3. [Backend API](#backend-api)
4. [Frontend 구조](#frontend-구조)
5. [데이터베이스](#데이터베이스)
6. [핵심 알고리즘](#핵심-알고리즘)

---

## 시스템 아키텍처

### 전체 구조

```
┌─────────────────┐
│   Frontend      │  Next.js 15 + TypeScript
│   (Next.js)     │  wagmi + viem (Web3)
└────────┬────────┘
         │
         ├──────────────┐
         │              │
         ▼              ▼
┌─────────────┐  ┌──────────────┐
│  Backend    │  │  Blockchain  │
│  (Express)  │  │  (Solidity)  │
└──────┬──────┘  └──────┬───────┘
       │                │
       ▼                ▼
┌─────────────┐  ┌──────────────┐
│  PostgreSQL │  │  IPFS/Pinata │
│  (Prisma)   │  │              │
└─────────────┘  └──────────────┘
```

### 기술 스택

| Layer | Technology | Version |
|-------|-----------|---------|
| **Frontend** | Next.js | 15.5 |
| | React | 19 |
| | TypeScript | 5.9 |
| | Tailwind CSS | 4.0 |
| | wagmi | 2.16 |
| **Backend** | Express.js | 5.1 |
| | Prisma | 6.16 |
| | PostgreSQL | 16 |
| **Blockchain** | Solidity | 0.8.20 |
| | Foundry | Latest |
| | OpenZeppelin | 5.x |
| **Storage** | IPFS | Pinata |

---

## 스마트 컨트랙트

### Web3SNSPosts.sol (ERC-1155)

#### 핵심 구조체

```solidity
struct Post {
    address creator;           // 창작자 주소
    string contentURI;         // IPFS 해시
    uint256 currentPrice;      // 현재 가격 (USDC)
    bool isForSale;            // 판매 여부
    bool isActive;             // 활성 상태
    uint256 createdAt;         // 생성 시간
    uint256 totalSupply;       // 항상 1 (NFT)
    uint256 totalAdRevenue;    // 누적 광고 수익
    uint256 dailyViews;        // 일일 조회수
    uint256 lastRevenueUpdate; // 마지막 업데이트
}
```

#### 주요 함수

**1. 게시물 생성**
```solidity
function createPost(string memory contentURI, uint8 contentType) 
    external 
    returns (uint256 tokenId)
```
- NFT로 토큰화
- 창작자가 소유
- PST 보상 지급

**2. 판매 관리**
```solidity
function enableSale(uint256 tokenId, uint256 price) external
function disableSale(uint256 tokenId) external
function updateSalePrice(uint256 tokenId, uint256 newPrice) external
```
- 소유자만 호출 가능
- 판매 상태 전환
- 동적 가격 설정

**3. 구매**
```solidity
function buyPost(uint256 tokenId) external  // USDC
function buyPostWithPST(uint256 tokenId) external  // PST (5% 할인)
```
- 수익 분배: 창작자 5% + 판매자 90% + 프로토콜 5%
- 자동 소유권 이전

#### 배포 정보 (Sepolia)

| Contract | Address |
|----------|---------|
| MockUSDC | `0x27b2F283A1d94011c0f21B63FD5535be0Dcbd83E` |
| Web3SNSPosts | `0x3a7a0Ab865CEe201345c2537A5a2C47961947F98` |

---

## Backend API

### 인증 시스템

**JWT + 지갑 서명**
```typescript
// 1. 지갑 서명으로 로그인
POST /api/auth/login
{
  "walletAddress": "0x...",
  "signature": "0x...",
  "message": "Sign in to Web3-SNS"
}

// 2. JWT 토큰 발급 (24시간 유효)
Response: {
  "token": "eyJhbGc...",
  "user": { ... }
}

// 3. 모든 요청에 헤더 포함
Authorization: Bearer eyJhbGc...
```

### API 엔드포인트

#### Users (`/api/v1/users`)

```typescript
POST   /users                    // 사용자 생성
GET    /users/:address            // 프로필 조회
PUT    /users/:address            // 프로필 수정
POST   /users/:address/follow     // 팔로우
DELETE /users/:address/follow     // 언팔로우
GET    /users/:address/followers  // 팔로워 목록
GET    /users/:address/following  // 팔로잉 목록
GET    /users/:address/bookmarks  // 북마크 목록
POST   /users/:address/bookmarks  // 북마크 추가
DELETE /users/:address/bookmarks/:postId  // 북마크 제거
```

#### Posts (`/api/v1/posts`)

```typescript
POST   /posts                     // 게시물 생성
GET    /posts/:id                 // 게시물 조회
PUT    /posts/:id                 // 게시물 수정
DELETE /posts/:id                 // 게시물 삭제
POST   /posts/:id/like            // 좋아요
DELETE /posts/:id/like            // 좋아요 취소
GET    /posts/:id/comments        // 댓글 목록
POST   /posts/:id/comments        // 댓글 작성
GET    /posts/user/:address       // 사용자 게시물
```

#### Feed (`/api/v1/feed`)

```typescript
GET /feed/latest?page=1&limit=20         // 최신 피드
GET /feed/popular?period=24h&limit=20    // 인기 피드
GET /feed/:address?sort=recommended      // 개인화 피드
GET /feed/hashtag/:tag?page=1            // 해시태그 피드
```

### 데이터 형식 예시

**게시물 응답**
```json
{
  "success": true,
  "data": {
    "post": {
      "id": "1",
      "tokenId": "1",
      "title": "Beautiful Sunset",
      "description": "Amazing view",
      "ipfsHash": "QmX...",
      "contentType": "image/jpeg",
      "creator": {
        "address": "0x...",
        "nickname": "artist123",
        "displayName": "Artist",
        "profileImage": "Qm..."
      },
      "engagement": {
        "likeCount": 42,
        "commentCount": 5,
        "viewCount": 100
      },
      "createdAt": "2025-10-07T10:00:00Z"
    }
  }
}
```

---

## Frontend 구조

### 주요 컴포넌트

```typescript
// 1. ModernPostCard - 개별 게시물 카드
<ModernPostCard
  post={post}
  isActive={true}
  onPurchase={handlePurchase}
/>

// 2. ModernPostFeed - 릴스 스타일 피드
<ModernPostFeed
  initialPosts={posts}
  onLoadMore={loadMore}
  onPurchase={handlePurchase}
/>

// 3. WebLayout - 레이아웃 + 사이드바
<WebLayout title="홈">
  {children}
</WebLayout>
```

### Web3 연동

```typescript
// wagmi 설정
import { WagmiConfig, createConfig } from 'wagmi';
import { sepolia } from 'wagmi/chains';

const config = createConfig({
  chains: [sepolia],
  transports: {
    [sepolia.id]: http()
  }
});

// 사용 예시
const { address, isConnected } = useAccount();
const { data: hash, writeContract } = useWriteContract();

// NFT 민팅
writeContract({
  address: CONTRACT_ADDRESS,
  abi: WEB3_SNS_ABI,
  functionName: 'createPost',
  args: [ipfsHash, contentType]
});
```

### 데이터 어댑터

```typescript
// Backend API → Frontend Component 변환
export function adaptBackendPostToModernPost(backendPost: any): ModernPost {
  return {
    id: backendPost.tokenId?.toString() || backendPost.id,
    type: backendPost.contentType?.startsWith('video') ? 'video' : 'image',
    url: `https://gateway.pinata.cloud/ipfs/${backendPost.ipfsHash}`,
    user: {
      name: backendPost.creator?.displayName || backendPost.creator?.nickname,
      username: backendPost.creator?.nickname,
      avatar: backendPost.creator?.profileImage 
        ? `https://gateway.pinata.cloud/ipfs/${backendPost.creator.profileImage}`
        : undefined,
    },
    caption: backendPost.description || '',
    likes: backendPost.engagement?.likeCount || 0,
    comments: backendPost.engagement?.commentCount || 0,
    isLiked: backendPost.isLiked || false,
    isBookmarked: backendPost.isBookmarked || false,
  };
}
```

---

## 데이터베이스

### Prisma 스키마 (핵심 테이블)

```prisma
// 사용자
model User {
  wallet_address    String    @id
  nickname          String    @unique
  display_name      String?
  bio               String?
  profile_image     String?
  created_at        DateTime  @default(now())
  
  posts             Post[]
  followers         Follow[]  @relation("followers")
  following         Follow[]  @relation("following")
  likes             Like[]
  comments          Comment[]
  bookmarks         Bookmark[]
}

// 게시물
model Post {
  id                Int       @id @default(autoincrement())
  token_id          Int       @unique
  creator_address   String
  title             String
  description       String?
  ipfs_hash         String
  content_type      String
  price             Decimal?
  sale_price_usdc   Decimal?
  is_for_sale       Boolean   @default(false)
  like_count        Int       @default(0)
  comment_count     Int       @default(0)
  view_count        Int       @default(0)
  created_at        DateTime  @default(now())
  
  creator           User      @relation(fields: [creator_address], references: [wallet_address])
  likes             Like[]
  comments          Comment[]
  bookmarks         Bookmark[]
  
  @@index([creator_address])
  @@index([created_at])
}

// 팔로우
model Follow {
  id               Int       @id @default(autoincrement())
  follower_address String
  following_address String
  created_at       DateTime  @default(now())
  
  follower         User      @relation("followers", fields: [follower_address], references: [wallet_address])
  following        User      @relation("following", fields: [following_address], references: [wallet_address])
  
  @@unique([follower_address, following_address])
}

// 댓글
model Comment {
  id               Int       @id @default(autoincrement())
  post_id          Int
  author_address   String
  content          String
  parent_id        Int?
  created_at       DateTime  @default(now())
  
  post             Post      @relation(fields: [post_id], references: [id])
  author           User      @relation(fields: [author_address], references: [wallet_address])
  parent           Comment?  @relation("replies", fields: [parent_id], references: [id])
  replies          Comment[] @relation("replies")
  
  @@index([post_id])
}
```

---

## 핵심 알고리즘

### 1. 피드 알고리즘

```typescript
// 추천 점수 계산
function calculateFeedScore(post: Post, user: User): number {
  const recencyScore = calculateRecency(post.createdAt);
  const engagementScore = (
    post.likeCount * 1 +
    post.commentCount * 2 +
    post.viewCount * 0.1
  );
  const creatorScore = isFollowing(user, post.creator) ? 10 : 0;
  const personalScore = calculatePersonalization(user, post);
  
  return (
    recencyScore * 0.3 +
    engagementScore * 0.3 +
    creatorScore * 0.2 +
    personalScore * 0.2
  );
}

// 최신성 점수 (24시간 = 1.0, 이후 감소)
function calculateRecency(createdAt: Date): number {
  const hoursAgo = (Date.now() - createdAt.getTime()) / (1000 * 60 * 60);
  return Math.max(0, 1 - hoursAgo / 24);
}

// 개인화 점수
function calculatePersonalization(user: User, post: Post): number {
  // 해시태그 일치, 과거 좋아요 패턴 등
  let score = 0;
  
  // 같은 해시태그
  const commonTags = intersection(user.interests, post.hashtags);
  score += commonTags.length * 2;
  
  // 과거 좋아요한 창작자
  if (user.likedCreators.includes(post.creator.address)) {
    score += 5;
  }
  
  return score;
}
```

### 2. NFT 가격 결정

```solidity
// 동적 가격 = 기본 가격 + 조회수 프리미엄 + 광고 수익
function getCurrentPrice(uint256 tokenId) public view returns (uint256) {
    Post storage post = posts[tokenId];
    
    uint256 basePrice = INITIAL_PRICE;  // 0.01 USDC
    uint256 volumeMultiplier = post.dailyViews / 1000;  // 1000 views = +1 USDC
    uint256 revenueValue = post.totalAdRevenue;
    
    return basePrice + volumeMultiplier + revenueValue;
}
```

### 3. 광고 수익 분배 (90-5-5)

```typescript
// 백엔드: 광고 수익 기록 및 분배
async function distributeAdRevenue(postId: number, revenueUSDC: number) {
  const post = await prisma.post.findUnique({
    where: { id: postId },
    include: { creator: true }
  });
  
  // NFT 소유자 조회 (온체인)
  const owner = await contract.ownerOf(post.token_id);
  
  // 분배 비율
  const ownerShare = revenueUSDC * 0.90;   // 90% → NFT 소유자
  const creatorShare = revenueUSDC * 0.05; // 5% → 창작자
  const platformShare = revenueUSDC * 0.05; // 5% → 플랫폼
  
  // 수익 기록
  await prisma.revenue.createMany({
    data: [
      { user_address: owner, amount: ownerShare, type: 'AD_REVENUE' },
      { user_address: post.creator_address, amount: creatorShare, type: 'CREATOR_ROYALTY' },
      { user_address: PLATFORM_ADDRESS, amount: platformShare, type: 'PLATFORM_FEE' }
    ]
  });
  
  // 온체인 업데이트
  await contract.addRealAdRevenue(post.token_id, revenueUSDC);
}
```

### 4. 모더레이션 (AI)

```typescript
// OpenAI Vision API를 통한 콘텐츠 검증
async function moderateContent(ipfsHash: string): Promise<ModerationResult> {
  const imageUrl = `https://gateway.pinata.cloud/ipfs/${ipfsHash}`;
  
  const response = await openai.chat.completions.create({
    model: "gpt-4-vision-preview",
    messages: [{
      role: "user",
      content: [
        { 
          type: "text", 
          text: "이 이미지에 부적절한 내용(폭력, 성적, 혐오)이 있나요? JSON 형식으로 답변해주세요." 
        },
        { type: "image_url", image_url: imageUrl }
      ]
    }]
  });
  
  const result = JSON.parse(response.choices[0].message.content);
  
  return {
    isApproved: result.safe,
    reason: result.reason,
    confidence: result.confidence
  };
}
```

---

## 보안 고려사항

### 스마트 컨트랙트
- ✅ ReentrancyGuard (재진입 방지)
- ✅ Pausable (긴급 정지)
- ✅ Ownable (소유자 권한)
- ✅ OpenZeppelin 표준 사용

### Backend
- ✅ JWT 토큰 (24시간 만료)
- ✅ Helmet (HTTP 보안 헤더)
- ✅ Input Validation (express-validator)
- 🔄 Rate Limiting (구현 예정)
- 🔄 CORS 정책 강화

### Frontend
- ✅ XSS 방지 (React 자동)
- ✅ CSRF 토큰
- ✅ 환경 변수 암호화
- 🔄 CSP (Content Security Policy)

---

## 개발 가이드

### 로컬 개발 환경 설정

```bash
# 1. 프론트엔드
cd app
pnpm install
cp .env.example .env.local
pnpm dev

# 2. 백엔드
cd backend
npm install
cp .env.example .env
npx prisma generate
npx prisma migrate dev
npm run dev

# 3. 스마트 컨트랙트
cd contracts
forge install
forge test
```

### 환경 변수

**.env.local (Frontend)**
```bash
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_PINATA_JWT=your_jwt
NEXT_PUBLIC_CONTRACT_ADDRESS=0x3a7a0...
NEXT_PUBLIC_USDC_ADDRESS=0x27b2...
```

**.env (Backend)**
```bash
DATABASE_URL=postgresql://user:pass@localhost:5432/web3sns
PORT=3001
JWT_SECRET=your_secret
PINATA_JWT=your_jwt
OPENAI_API_KEY=sk-proj-...
```

---

## 테스트

### 스마트 컨트랙트 테스트

```bash
cd contracts
forge test -vvv
forge coverage
```

**커버리지**: 85%

### API 테스트 (예정)

```typescript
// backend/test/posts.test.ts
describe('POST /api/v1/posts', () => {
  it('should create a post', async () => {
    const response = await request(app)
      .post('/api/v1/posts')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Test Post',
        description: 'Test Description',
        ipfsHash: 'QmTest...'
      })
      .expect(201);
    
    expect(response.body.data.post.id).toBeDefined();
  });
});
```

---

## 성능 최적화

### Frontend
- ✅ Code Splitting (lazy import)
- ✅ Image Optimization (Next/Image)
- ✅ React Query 캐싱 (5분)
- 🔄 CDN 활용

### Backend
- ✅ Database 인덱싱
- ✅ Prisma 쿼리 최적화
- 🔄 Redis 캐싱
- 🔄 Connection Pooling

---

## 문제 해결

### 자주 발생하는 문제

**1. IPFS 응답 지연**
```typescript
// 해결: CDN 게이트웨이 사용
const IPFS_GATEWAYS = [
  'https://gateway.pinata.cloud/ipfs/',
  'https://cloudflare-ipfs.com/ipfs/',
  'https://ipfs.io/ipfs/'
];

async function fetchWithFallback(hash: string) {
  for (const gateway of IPFS_GATEWAYS) {
    try {
      const response = await fetch(`${gateway}${hash}`, { timeout: 3000 });
      if (response.ok) return response;
    } catch (e) {
      continue;
    }
  }
  throw new Error('All IPFS gateways failed');
}
```

**2. 가스비 높음**
- L2 네트워크 검토 (Base, Polygon)
- Batch 트랜잭션
- 가스 가격 추정 API

**3. DB 쿼리 느림**
```typescript
// N+1 문제 해결
const posts = await prisma.post.findMany({
  include: {
    creator: true,  // JOIN으로 한번에
    _count: {
      select: { likes: true, comments: true }
    }
  }
});
```

---

**마지막 업데이트:** 2025-10-07  
**문의:** cws990828@gmail.com

