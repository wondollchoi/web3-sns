# WDB (Web Dance Battle) Master Plan

> 🎯 **스트리트 댄스 특화 Web3 SNS 플랫폼 종합 계획서**
>
> Version: 1.0.0
> Last Updated: 2025-10-13
> Status: Planning & Architecture Phase

---

## 📋 목차

1. [프로젝트 개요](#-프로젝트-개요)
2. [핵심 비즈니스 모델](#-핵심-비즈니스-모델)
3. [기술 아키텍처](#-기술-아키텍처)
4. [Phase 1 MVP (3개월)](#-phase-1-mvp-3개월)
5. [Phase 2 토큰 경제 (6개월)](#-phase-2-토큰-경제-6개월)
6. [Phase 3 확장 (12개월)](#-phase-3-확장-12개월)
7. [재무 계획](#-재무-계획)
8. [법률 전략](#-법률-전략)
9. [마일스톤 & 타임라인](#-마일스톤--타임라인)

---

## 🎯 프로젝트 개요

### 비전
**스트리트 댄서들이 춤으로 수익을 창출하고, 팬들이 댄서의 성장에 투자할 수 있는 Web3 플랫폼**

### 미션
1. **댄서 수익화**: 일일 광고 수익을 댄서와 투자자에게 직접 분배
2. **댄스 비디오 투자**: 게시물을 자산화하여 포트폴리오 구성 가능
3. **토큰 경제**: 플랫폼 포인트를 WDB 토큰으로 전환하여 거래소 상장

### 핵심 차별화 요소

#### 1. Weekly Battle System (주간 배틀)
```
주제 발표 (월요일)
    ↓
참가 영상 업로드 (월-금)
    ↓
투표 (토-일)
    ↓
우승자 발표 & 보상 (일요일 밤)
```

**차별점**:
- 매주 새로운 주제 (예: "Popping - Robot Style", "Breaking - Freezes Only")
- 커뮤니티 투표로 우승자 결정
- 우승자는 배지 + 포인트 보너스 + 광고 수익 2배

#### 2. 50-50 투자 모델
```
게시물 소유권 구조:
├─ 창작자 (Creator): 영구적 50% 보유
└─ 투자자 (Owner): 50% 투자 지분

일일 광고 수익 분배:
├─ 창작자: 50%
├─ 투자자: 45%
└─ 플랫폼: 5%

2차 거래 시:
├─ 판매자: 85%
├─ 창작자 로열티: 10%
└─ 플랫폼 수수료: 5%
```

**심리적 장벽 해결**:
- "내 춤인데 왜 팔아?" → "50%는 영원히 내 것, 투자자는 파트너"
- 창작자는 영구적으로 수익의 50% + 모든 2차 거래의 10% 로열티

#### 3. 스트리트 댄스 도메인 특화
```
지원 장르:
├─ Breaking (비보잉)
├─ Popping (팝핑)
├─ Locking (락킹)
├─ House (하우스)
├─ Krumping (크럼핑)
├─ Hip Hop (힙합)
├─ Waacking (왁킹)
└─ Voguing (보깅)

커뮤니티 기능 (Phase 2):
├─ Crew System (크루 시스템)
├─ Move Library (동작 라이브러리)
├─ Battle History (배틀 히스토리)
└─ Collaboration Posts (콜라보 게시물)
```

---

## 💰 핵심 비즈니스 모델

### 1. 일일 광고 수익 분배 시스템

#### 포인트 계산 공식
```javascript
function calculateDailyPoints(post) {
  // 기본 포인트
  const basePoints = {
    views: post.views * 0.01,        // 1 조회수 = 0.01 포인트
    likes: post.likes * 0.05,        // 1 좋아요 = 0.05 포인트
    comments: post.comments * 0.1,   // 1 댓글 = 0.1 포인트
    shares: post.shares * 0.2,       // 1 공유 = 0.2 포인트
  };

  const totalBase = Object.values(basePoints).reduce((a, b) => a + b, 0);

  // 시청 시간 보너스 (30초 이상 시청 시 +50%)
  const watchTimeBonus = post.avgWatchTime >= 30 ? totalBase * 0.5 : 0;

  // 배틀 우승자 보너스 (+100%)
  const battleBonus = post.isBattleWinner ? totalBase * 1.0 : 0;

  return totalBase + watchTimeBonus + battleBonus;
}

// 50-50 분배 모델
function distributeRevenue(points, post) {
  return {
    creator: points * 0.50,      // 50% 창작자 (영구적)
    owner: points * 0.45,        // 45% 투자자 (소유자)
    platform: points * 0.05,     // 5% 플랫폼
  };
}
```

#### 예상 수익 시나리오
```
시나리오 1: 중급 댄서 (일 1,000 조회수)
├─ 일일 포인트: 10 + 2.5 (좋아요 50개) + 1 (댓글 10개) = 13.5 포인트
├─ 창작자 수익: 6.75 KRW/일 → 202.5 KRW/월
└─ 투자자 수익: 6.08 KRW/일 → 182.4 KRW/월

시나리오 2: 인기 댄서 (일 10,000 조회수)
├─ 일일 포인트: 100 + 25 (좋아요 500개) + 10 (댓글 100개) = 135 포인트
├─ 창작자 수익: 67.5 KRW/일 → 2,025 KRW/월
└─ 투자자 수익: 60.75 KRW/일 → 1,822.5 KRW/월

시나리오 3: 바이럴 영상 (일 100,000 조회수)
├─ 일일 포인트: 1,000 + 500 (좋아요 10K) + 200 (댓글 2K) = 1,700 포인트
├─ 창작자 수익: 850 KRW/일 → 25,500 KRW/월
└─ 투자자 수익: 765 KRW/일 → 22,950 KRW/월
```

### 2. 게시물 거래 시스템

#### 거래 플로우
```
Step 1: 게시물 발행
├─ 창작자가 영상 업로드
├─ 자동으로 50% 지분 판매 가능 상태
└─ 초기 가격 설정 (예: 10,000 KRW)

Step 2: 투자자 구매
├─ 투자자가 50% 지분 구매
├─ 포인트 차감 (10,000 포인트 = 10,000 KRW)
└─ 이후 일일 광고 수익 45% 수령

Step 3: 2차 거래
├─ 투자자가 재판매 (예: 15,000 KRW)
├─ 분배: 판매자 85% (12,750) + 창작자 로열티 10% (1,500) + 플랫폼 5% (750)
└─ 새 투자자가 소유권 획득

창작자 영구 수익:
├─ 일일 광고 수익 50% (평생)
└─ 모든 2차 거래의 10% 로열티
```

#### 투자 동기 분석

**창작자가 판매하는 이유**:
1. **즉각적 현금화**: 10년 기다릴 필요 없이 즉시 수익 실현
2. **리스크 회피**: 조회수 하락 위험을 투자자에게 전가
3. **새로운 프로젝트 자금**: 판매 수익으로 새 영상 제작
4. **심리적 안정**: 50% 영구 보유로 정체성 유지

**투자자가 구매하는 이유**:
1. **패시브 인컴**: 10-30% 연 수익률 (은행 3% vs)
2. **투기 기회**: 저평가된 영상을 싸게 사서 비싸게 판매
3. **팬덤 지원**: 좋아하는 댄서 지원 + 커뮤니티 지위
4. **포트폴리오**: 여러 영상에 분산 투자로 위험 관리

### 3. 포인트 → 토큰 전환 시스템

#### Phase 1: 포인트 시스템 (법적 안전)
```
포인트 특성:
├─ 1 포인트 = 1 KRW (고정)
├─ 플랫폼 내에서만 사용
├─ 게시물 거래, 배틀 참가비 등
└─ 현금 출금 가능 (7일 대기)

법적 분류:
└─ "크리에이터 보상" (전자상거래법)
   ❌ "투자" 또는 "수익 분배" 표현 금지
```

#### Phase 2: WDB 토큰 발행 (싱가포르/스위스 법인)
```
토큰 경제:
├─ 총 공급량: 1,000,000,000 WDB
├─ 분배:
│  ├─ 팀: 15% (2년 락업)
│  ├─ 초기 투자자: 10% (1년 락업)
│  ├─ 커뮤니티 보상: 50%
│  ├─ 유동성 풀: 15%
│  └─ 리저브: 10%
│
├─ 전환:
│  ├─ Phase 1 포인트 → WDB 토큰 (1:1)
│  ├─ 이후 시장 가격으로 결정
│  └─ 거래소 상장 (CEX/DEX)
│
└─ 유틸리티:
   ├─ 게시물 거래 수단
   ├─ 거버넌스 투표권
   ├─ 스테이킹 (10-30% APY)
   └─ 소각 메커니즘 (거래 수수료 일부)
```

---

## 🏗️ 기술 아키텍처

### 기존 Web3 SNS 인프라 (85% 완성)

#### Frontend Stack
```
Next.js 15 + React 19 + TypeScript
├─ UI: Tailwind CSS + shadcn/ui
├─ Web3: wagmi/viem + ConnectKit
├─ State: React Query + Context API
├─ Animation: Framer Motion
└─ Icons: Lucide React

완성된 페이지 (12개):
├─ 홈 (릴스 피드) ✅
├─ 인증 (지갑 연결) ✅
├─ 게시물 상세 ✅
├─ 프로필 ✅
├─ 검색 ✅
├─ 업로드 (민팅) ✅
├─ Shop (NFT 마켓) ✅
├─ 설정 ✅
├─ 북마크 ✅
└─ 팔로워/팔로잉 ✅

완성된 컴포넌트 (15개):
├─ ModernPostFeed (릴스 스타일) ✅
├─ ModernPostCard (비디오 카드) ✅
├─ LikeButton ✅
├─ ShareButton ✅
├─ CommentList ✅
└─ ... (기타 10개)
```

#### Backend Stack
```
Express.js + PostgreSQL + Prisma
├─ DB: 17개 테이블 완성 ✅
├─ API: 30+ 엔드포인트 ✅
├─ Auth: JWT + 지갑 서명 검증 ✅
├─ Storage: IPFS (Pinata) ✅
└─ Security: Helmet + CORS

완성된 API (4개 라우트):
├─ /api/posts (CRUD, 좋아요, 댓글) ✅
├─ /api/users (프로필, 팔로우) ✅
├─ /api/nft (민팅, 구매) ✅
└─ /api/auth (로그인, 로그아웃) ✅
```

#### Blockchain Stack
```
Foundry + Solidity 0.8.20 + Sepolia
├─ ERC-1155: Web3SNSPostsERC1155.sol ✅
├─ ERC-20: PostShareToken.sol (PST) ✅
├─ Deployment: Foundry scripts ✅
└─ Testing: Forge tests ✅
```

### WDB 커스터마이징 계획

#### 1. 데이터베이스 확장

**신규 테이블 (7개)**:
```sql
-- 1. 일일 광고 수익 추적
CREATE TABLE daily_ad_revenue (
  id UUID PRIMARY KEY,
  post_id UUID REFERENCES posts(id),
  date DATE NOT NULL,
  views INT DEFAULT 0,
  likes INT DEFAULT 0,
  comments INT DEFAULT 0,
  shares INT DEFAULT 0,
  avg_watch_time FLOAT,
  calculated_points DECIMAL(10,2),
  distributed BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 2. 게시물 소유권 (50-50 모델)
CREATE TABLE post_ownership (
  id UUID PRIMARY KEY,
  post_id UUID REFERENCES posts(id),
  owner_address VARCHAR(42) NOT NULL,  -- 투자자 (50% 지분)
  creator_address VARCHAR(42) NOT NULL, -- 창작자 (50% 영구)
  purchase_price DECIMAL(10,2),
  purchase_date TIMESTAMP DEFAULT NOW(),
  current_value DECIMAL(10,2),
  total_earned DECIMAL(10,2) DEFAULT 0,
  is_for_sale BOOLEAN DEFAULT false,
  sale_price DECIMAL(10,2),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 3. 거래 내역
CREATE TABLE post_transactions (
  id UUID PRIMARY KEY,
  post_id UUID REFERENCES posts(id),
  from_address VARCHAR(42),
  to_address VARCHAR(42) NOT NULL,
  transaction_type ENUM('initial_sale', 'resale'),
  price DECIMAL(10,2) NOT NULL,
  platform_fee DECIMAL(10,2),
  creator_royalty DECIMAL(10,2),
  timestamp TIMESTAMP DEFAULT NOW()
);

-- 4. 사용자 지갑 (포인트 시스템)
CREATE TABLE user_wallet (
  user_address VARCHAR(42) PRIMARY KEY,
  points_balance DECIMAL(10,2) DEFAULT 0,
  points_earned_total DECIMAL(10,2) DEFAULT 0,
  points_spent_total DECIMAL(10,2) DEFAULT 0,
  cash_withdrawn_total DECIMAL(10,2) DEFAULT 0,
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 5. 출금 요청
CREATE TABLE withdrawal_requests (
  id UUID PRIMARY KEY,
  user_address VARCHAR(42) REFERENCES user_wallet(user_address),
  amount DECIMAL(10,2) NOT NULL,
  bank_account VARCHAR(100) NOT NULL, -- 암호화 저장
  bank_name VARCHAR(50),
  account_holder VARCHAR(50),
  status ENUM('pending', 'processing', 'completed', 'rejected') DEFAULT 'pending',
  requested_at TIMESTAMP DEFAULT NOW(),
  processed_at TIMESTAMP,
  rejection_reason TEXT
);

-- 6. Weekly Battle 시스템
CREATE TABLE battles (
  id UUID PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  theme VARCHAR(255) NOT NULL,
  description TEXT,
  start_date TIMESTAMP NOT NULL,
  end_date TIMESTAMP NOT NULL,
  voting_end_date TIMESTAMP NOT NULL,
  status ENUM('upcoming', 'active', 'voting', 'completed') DEFAULT 'upcoming',
  created_by VARCHAR(42),
  created_at TIMESTAMP DEFAULT NOW()
);

-- 7. 배틀 참가자
CREATE TABLE battle_participants (
  id UUID PRIMARY KEY,
  battle_id UUID REFERENCES battles(id),
  post_id UUID REFERENCES posts(id),
  user_address VARCHAR(42) NOT NULL,
  votes_count INT DEFAULT 0,
  rank INT,
  prize_points DECIMAL(10,2),
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(battle_id, post_id)
);

-- 8. 배틀 투표
CREATE TABLE battle_votes (
  id UUID PRIMARY KEY,
  battle_id UUID REFERENCES battles(id),
  post_id UUID REFERENCES posts(id),
  voter_address VARCHAR(42) NOT NULL,
  voted_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(battle_id, voter_address)
);

-- 9. 사용자 프로필 확장 (기존 users 테이블에 컬럼 추가)
ALTER TABLE users ADD COLUMN street_dance_styles TEXT[]; -- ["Breaking", "Popping"]
ALTER TABLE users ADD COLUMN battle_wins INT DEFAULT 0;
ALTER TABLE users ADD COLUMN crew_id UUID REFERENCES crews(id); -- Phase 2
ALTER TABLE users ADD COLUMN total_earnings DECIMAL(10,2) DEFAULT 0;
```

#### 2. API 엔드포인트 확장

**신규 API (25개)**:

```typescript
// ========== 광고 수익 API ==========
POST   /api/revenue/calculate-daily        // 일일 수익 계산 (Cron)
GET    /api/revenue/user/:address          // 사용자 수익 조회
GET    /api/revenue/post/:id               // 게시물 수익 내역

// ========== 게시물 거래 API ==========
POST   /api/marketplace/list               // 게시물 판매 등록
POST   /api/marketplace/buy/:postId        // 게시물 구매
DELETE /api/marketplace/unlist/:postId     // 판매 취소
GET    /api/marketplace/listings           // 판매 목록 조회
GET    /api/marketplace/my-investments     // 내 투자 포트폴리오

// ========== 포인트/지갑 API ==========
GET    /api/wallet/:address                // 지갑 정보 조회
POST   /api/wallet/withdraw                // 출금 요청
GET    /api/wallet/transactions            // 거래 내역
GET    /api/wallet/earnings-history        // 수익 히스토리

// ========== Weekly Battle API ==========
POST   /api/battles/create                 // 배틀 생성 (관리자)
GET    /api/battles/active                 // 진행 중 배틀
POST   /api/battles/:id/participate        // 배틀 참가
POST   /api/battles/:id/vote               // 투표
GET    /api/battles/:id/results            // 결과 조회
GET    /api/battles/:id/leaderboard        // 순위표

// ========== 통계 & 분석 API ==========
GET    /api/analytics/trending             // 트렌딩 영상
GET    /api/analytics/top-earners          // 최고 수익자
GET    /api/analytics/investment-roi       // 투자 수익률 분석
```

#### 3. 스마트 컨트랙트 (Phase 2)

```solidity
// WDBToken.sol (ERC-20)
contract WDBToken is ERC20, Ownable {
    uint256 public constant MAX_SUPPLY = 1_000_000_000 * 10**18;

    mapping(address => uint256) public lockUntil;

    function mint(address to, uint256 amount) external onlyOwner {
        require(totalSupply() + amount <= MAX_SUPPLY, "Max supply exceeded");
        _mint(to, amount);
    }

    function lock(address account, uint256 unlockTime) external onlyOwner {
        lockUntil[account] = unlockTime;
    }

    function _beforeTokenTransfer(
        address from,
        address to,
        uint256 amount
    ) internal virtual override {
        require(block.timestamp >= lockUntil[from], "Tokens are locked");
        super._beforeTokenTransfer(from, to, amount);
    }
}

// WDBMarketplace.sol (50-50 모델)
contract WDBMarketplace {
    struct PostAsset {
        uint256 tokenId;
        address currentOwner;      // 50% 지분 소유자
        address creator;           // 50% 영구 소유자
        uint256 price;
        bool forSale;
        uint256 dailyRevenue;
        uint256 totalEarned;
    }

    uint256 public constant CREATOR_PERPETUAL = 50; // 50%
    uint256 public constant CREATOR_ROYALTY = 10;   // 10%
    uint256 public constant PLATFORM_FEE = 5;       // 5%

    mapping(uint256 => PostAsset) public posts;

    function buyPost(uint256 tokenId) external payable {
        PostAsset storage post = posts[tokenId];
        require(post.forSale, "Not for sale");
        require(msg.value >= post.price, "Insufficient payment");

        // 분배 계산
        uint256 creatorRoyalty = (msg.value * CREATOR_ROYALTY) / 100;
        uint256 platformFee = (msg.value * PLATFORM_FEE) / 100;
        uint256 sellerAmount = msg.value - creatorRoyalty - platformFee;

        // 전송
        payable(post.creator).transfer(creatorRoyalty);
        payable(platformAddress).transfer(platformFee);
        payable(post.currentOwner).transfer(sellerAmount);

        // 소유권 이전
        post.currentOwner = msg.sender;
        post.forSale = false;

        emit PostSold(tokenId, post.currentOwner, msg.sender, msg.value);
    }

    // Oracle이 호출: 일일 광고 수익 분배
    function distributeAdRevenue(uint256 tokenId, uint256 amount)
        external
        onlyOracle
    {
        PostAsset storage post = posts[tokenId];

        uint256 creatorShare = (amount * 50) / 100;
        uint256 ownerShare = (amount * 45) / 100;
        uint256 platformShare = (amount * 5) / 100;

        wdbToken.transfer(post.creator, creatorShare);
        wdbToken.transfer(post.currentOwner, ownerShare);
        wdbToken.transfer(platformAddress, platformShare);

        post.dailyRevenue = amount;
        post.totalEarned += amount;

        emit RevenueDistributed(tokenId, creatorShare, ownerShare);
    }
}
```

---

## 🚀 Phase 1 MVP (3개월)

### 목표
**Web3 SNS 기반을 WDB 플랫폼으로 전환 + Weekly Battle 시스템 구축**

### 예산: 12,300,000 KRW

```
인력:
├─ 풀스택 개발자 1명: 3개월 × 3M = 9,000,000 KRW
├─ 파트타임 디자이너: 3개월 × 0.5 × 2M = 3,000,000 KRW
└─ 인프라 & 기타: 300,000 KRW

총계: 12,300,000 KRW
```

### 핵심 기능

#### 1. 릴스 피드 (기존 활용)
```
✅ 세로형 비디오 피드 (기존 ModernPostFeed)
✅ 자동 재생 & 무한 스크롤
✅ 좋아요, 댓글, 북마크, 공유
🆕 스트리트 댄스 장르 태그
🆕 배틀 참가 배지 표시
```

#### 2. 업로드 시스템 (기존 활용)
```
✅ 비디오/이미지 업로드
✅ IPFS 저장 (Pinata)
✅ 제목, 설명, 해시태그
🆕 댄스 장르 선택 (필수)
🆕 배틀 참가 옵션
```

#### 3. 포인트 시스템 (신규)
```
🆕 일일 광고 수익 계산 (조회수 기반)
🆕 포인트 적립 및 조회
🆕 수익 대시보드 (프로필)
```

#### 4. 게시물 거래 (신규)
```
🆕 50-50 소유권 모델
🆕 판매 가격 설정
🆕 구매 플로우 (포인트 차감)
🆕 투자 포트폴리오 페이지
```

#### 5. Weekly Battle (신규 핵심 기능)
```
🆕 배틀 생성 (관리자)
🆕 참가 영상 업로드
🆕 투표 시스템 (좋아요 기반)
🆕 순위 표시 & 우승자 발표
🆕 배지 및 보상 지급
```

#### 6. 프로필 (기존 활용 + 확장)
```
✅ 프로필 이미지, 닉네임, 바이오
✅ 팔로워/팔로잉
✅ 내 게시물 그리드
🆕 댄스 스타일 선택 (최대 3개)
🆕 배틀 우승 횟수
🆕 수익 통계 (총 수익, 월간 수익)
🆕 투자 포트폴리오 (소유한 게시물)
```

### 주차별 개발 계획

#### Week 1-2: 데이터베이스 & API 기반
```
✅ Prisma 스키마 확장
   ├─ daily_ad_revenue 테이블
   ├─ post_ownership 테이블
   ├─ post_transactions 테이블
   ├─ user_wallet 테이블
   └─ users 테이블 컬럼 추가 (street_dance_styles, battle_wins)

✅ 광고 수익 API
   ├─ POST /api/revenue/calculate-daily (Cron)
   ├─ GET /api/revenue/user/:address
   └─ GET /api/revenue/post/:id

✅ 포인트 시스템 API
   ├─ GET /api/wallet/:address
   └─ GET /api/wallet/transactions
```

#### Week 3-4: 게시물 거래 시스템
```
✅ 마켓플레이스 API
   ├─ POST /api/marketplace/list
   ├─ POST /api/marketplace/buy/:postId
   ├─ DELETE /api/marketplace/unlist/:postId
   └─ GET /api/marketplace/listings

✅ 프론트엔드 UI
   ├─ 판매 가격 설정 모달
   ├─ 구매 확인 모달
   ├─ 투자 포트폴리오 페이지
   └─ 수익 대시보드
```

#### Week 5-6: Weekly Battle 기반 시스템
```
✅ Battle 데이터베이스
   ├─ battles 테이블
   ├─ battle_participants 테이블
   └─ battle_votes 테이블

✅ Battle API
   ├─ POST /api/battles/create (관리자)
   ├─ GET /api/battles/active
   ├─ POST /api/battles/:id/participate
   ├─ POST /api/battles/:id/vote
   └─ GET /api/battles/:id/results
```

#### Week 7-8: Weekly Battle UI
```
✅ 배틀 페이지
   ├─ 진행 중 배틀 카드
   ├─ 참가 버튼 (업로드 연동)
   ├─ 투표 UI (좋아요 버튼 활용)
   └─ 순위표 & 우승자 발표

✅ 배틀 참가 플로우
   ├─ 업로드 시 배틀 선택
   ├─ 배틀 배지 표시
   └─ 피드에서 배틀 필터
```

#### Week 9-10: 프로필 고도화
```
✅ 프로필 설정 확장
   ├─ 댄스 스타일 선택 (Multi-select)
   ├─ 수익 통계 섹션
   └─ 투자 포트폴리오 탭

✅ 수익 대시보드
   ├─ 총 수익 (lifetime)
   ├─ 월간 수익 (그래프)
   ├─ 게시물별 수익 내역
   └─ 투자 수익률 (ROI)
```

#### Week 11-12: 테스트 & 최적화
```
✅ 통합 테스트
   ├─ 광고 수익 계산 검증
   ├─ 거래 플로우 E2E 테스트
   └─ 배틀 시스템 테스트

✅ 성능 최적화
   ├─ 데이터베이스 인덱싱
   ├─ API 캐싱 (Redis)
   └─ 프론트엔드 번들 최적화

✅ 버그 수정 & 문서화
   ├─ 사용자 매뉴얼
   ├─ 관리자 가이드
   └─ API 문서 (Swagger)
```

### MVP 출시 기준

```
필수 기능 (Must Have):
✅ 릴스 피드 + 자동 재생
✅ 게시물 업로드 (댄스 장르 선택)
✅ 포인트 적립 시스템
✅ 게시물 거래 (50-50 모델)
✅ Weekly Battle (생성, 참가, 투표, 결과)
✅ 프로필 (댄스 스타일, 수익 통계)

있으면 좋음 (Nice to Have):
⏳ 현금 출금 (Phase 1.5로 연기)
⏳ 크루 시스템 (Phase 2)
⏳ 동작 라이브러리 (Phase 2)
⏳ 고급 영상 편집 (Phase 2)

제외 (Phase 2+):
❌ NFT 민팅 (Phase 2)
❌ 스마트 컨트랙트 (Phase 2)
❌ 토큰 전환 (Phase 2)
❌ DAO 거버넌스 (Phase 3)
```

---

## 💎 Phase 2 토큰 경제 (6개월)

### 목표
**포인트를 WDB 토큰으로 전환 + 스마트 컨트랙트 배포 + DEX 상장**

### 예산: 35,000,000 KRW

```
개발:
├─ 스마트 컨트랙트 개발: 10,000,000 KRW
├─ 토큰 경제 설계 컨설팅: 8,000,000 KRW
└─ 보안 감사 (Audit): 12,000,000 KRW

법률:
├─ 싱가포르/스위스 법인 설립: 3,000,000 KRW
└─ 법률 자문 (증권법): 2,000,000 KRW

총계: 35,000,000 KRW
```

### 핵심 기능

#### 1. WDB 토큰 발행
```
스마트 컨트랙트:
├─ WDBToken.sol (ERC-20)
├─ WDBMarketplace.sol (50-50 모델)
├─ WDBStaking.sol (스테이킹)
└─ WDBGovernance.sol (거버넌스)

토큰 분배:
├─ 팀: 15% (2년 락업)
├─ 초기 투자자: 10% (1년 락업)
├─ 커뮤니티 보상: 50%
├─ 유동성 풀: 15%
└─ 리저브: 10%
```

#### 2. 포인트 → 토큰 전환
```
전환 프로세스:
├─ Phase 1 포인트 스냅샷
├─ 1:1 비율로 WDB 토큰 에어드랍
├─ 이후 시장 가격 결정
└─ DEX/CEX 상장
```

#### 3. NFT 업그레이드 (선택적)
```
일반 게시물 → NFT 업그레이드:
├─ 고가치 게시물만 선택적 NFT화
├─ ERC-1155 활용 (기존 컨트랙트)
├─ NFT 소유자는 추가 혜택
└─ 2차 시장 거래 활성화
```

#### 4. 스테이킹 시스템
```
스테이킹 옵션:
├─ 30일 락업: 10% APY
├─ 90일 락업: 20% APY
└─ 1년 락업: 30% APY

보상 재원:
├─ 플랫폼 수수료 5%
├─ 광고 수익 일부
└─ 토큰 인플레이션 (연 5% cap)
```

#### 5. 거버넌스 DAO (기초)
```
투표 권한:
├─ 1 WDB = 1 Vote
├─ 스테이킹 보너스 (2x)
└─ 크리에이터 보너스 (1.5x)

투표 안건:
├─ Weekly Battle 주제 선정
├─ 플랫폼 수수료 조정
├─ 신규 기능 우선순위
└─ 리저브 펀드 사용
```

### Phase 2 타임라인

```
Month 1-2: 법인 설립 & 법률 검토
├─ 싱가포르/스위스 법인 설립
├─ 토큰 증권성 검토
└─ 규제 준수 전략

Month 3-4: 스마트 컨트랙트 개발
├─ WDBToken.sol 개발
├─ WDBMarketplace.sol 개발
├─ WDBStaking.sol 개발
└─ 단위 테스트 (Foundry)

Month 5: 보안 감사
├─ 외부 감사 업체 선정
├─ 스마트 컨트랙트 감사
└─ 취약점 수정

Month 6: 메인넷 배포 & DEX 상장
├─ 메인넷 배포 (Ethereum/Polygon)
├─ 유동성 풀 설정 (Uniswap)
├─ 포인트 → 토큰 전환
└─ 커뮤니티 에어드랍
```

---

## 🌐 Phase 3 확장 (12개월)

### 목표
**커뮤니티 고도화 + CEX 상장 + 글로벌 확장**

### 예산: 17,700,000 KRW

```
개발:
├─ 크루 시스템: 5,000,000 KRW
├─ 동작 라이브러리: 4,000,000 KRW
├─ 고급 기능: 3,000,000 KRW
└─ 인프라 확장: 2,000,000 KRW

마케팅:
├─ 글로벌 마케팅: 2,000,000 KRW
└─ 인플루언서 협업: 1,000,000 KRW

법률 & 규제:
└─ CEX 상장 컨설팅: 700,000 KRW

총계: 17,700,000 KRW
```

### 핵심 기능

#### 1. Crew System (크루 시스템)
```
크루 기능:
├─ 크루 생성 & 가입
├─ 크루 프로필 페이지
├─ 크루 배틀 (팀전)
├─ 크루 수익 공유 (옵션)
└─ 크루 랭킹 시스템
```

#### 2. Move Library (동작 라이브러리)
```
동작 DB:
├─ 장르별 기본 동작
├─ 난이도 분류
├─ 영상 튜토리얼 링크
├─ 커뮤니티 제출
└─ 태그 시스템
```

#### 3. Battle History & Analytics
```
배틀 기록:
├─ 개인 배틀 히스토리
├─ 우승 기록 & 통계
├─ 투표율 분석
├─ 참가 배지 컬렉션
└─ 성장 그래프
```

#### 4. Collaboration Posts (콜라보)
```
협업 게시물:
├─ 다중 창작자 태그
├─ 수익 분배 설정
├─ 크루 프로젝트
└─ 크로스오버 배틀
```

#### 5. 고급 영상 편집
```
편집 도구:
├─ 트림 & 자르기
├─ 필터 & 이펙트
├─ BGM 추가 (라이센스)
├─ 슬로모션
└─ 텍스트 오버레이
```

#### 6. CEX 상장 & 글로벌 확장
```
거래소 상장:
├─ Tier 2 CEX (Bitget, MEXC)
├─ KYC/AML 통합
└─ 법정화폐 온/오프램프

글로벌화:
├─ 다국어 지원 (영어, 일본어)
├─ 지역별 배틀 (미국, 일본, 한국)
└─ 글로벌 인플루언서 협업
```

---

## 💰 재무 계획

### 초기 투자 (Phase 1-3 Total): 65,000,000 KRW

```
Phase 1 (MVP): 12,300,000 KRW
Phase 2 (토큰 경제): 35,000,000 KRW
Phase 3 (확장): 17,700,000 KRW
──────────────────────────────
합계: 65,000,000 KRW
```

### 수익 모델

#### 1. 플랫폼 수수료
```
광고 수익 분배:
└─ 5% 플랫폼 수수료

게시물 거래:
└─ 5% 거래 수수료

NFT 2차 거래:
└─ 5% 마켓플레이스 수수료

배틀 참가비 (Phase 3):
└─ 참가비의 10% (나머지는 상금 풀)
```

#### 2. 광고 수익
```
추정 광고 단가:
├─ CPM (1,000 조회당): 500-2,000 KRW
└─ 플랫폼 점유율: 30-50%

예시 (월간 100만 조회수):
├─ 광고 수익: 1M × 1 KRW CPM × 40% = 400,000 KRW
└─ 플랫폼 몫 (5%): 20,000 KRW/월
```

#### 3. 프리미엄 기능 (Phase 3)
```
구독 모델:
├─ 크리에이터 Pro: 9,900 KRW/월
│  ├─ 고급 분석 도구
│  ├─ 우선 노출
│  └─ 수수료 할인 (3%)
│
└─ 팬 Pro: 4,900 KRW/월
   ├─ 광고 제거
   ├─ 배지 커스터마이징
   └─ 투표 가중치 +10%
```

### 재무 전망 (24개월)

```
Month 6 (Phase 1 완료):
├─ MAU: 5,000명
├─ 일 게시물: 100개
├─ 월간 조회수: 500,000
├─ 수익: 20,000,000 KRW (광고 + 거래)
├─ 비용: 26,800,000 KRW (개발 + 운영)
└─ 손익: -6,800,000 KRW ❌ (예상 적자)

Month 12 (Phase 2 완료):
├─ MAU: 50,000명
├─ 일 게시물: 1,000개
├─ 월간 조회수: 10,000,000
├─ 수익: 20,000,000 KRW (거래 + 광고 + 토큰)
├─ 비용: 21,000,000 KRW (인건비 + 서버)
└─ 손익: -1,000,000 KRW ❌ (거의 손익분기점)

Month 18 (Phase 3 진행 중):
├─ MAU: 200,000명
├─ 일 게시물: 5,000개
├─ 월간 조회수: 50,000,000
├─ 수익: 45,000,000 KRW (구독 + 광고 + 거래)
├─ 비용: 30,000,000 KRW (팀 확장)
└─ 손익: +15,000,000 KRW ✅ (흑자 전환)

Month 24 (Phase 3 완료):
├─ MAU: 500,000명
├─ 일 게시물: 10,000개
├─ 월간 조회수: 150,000,000
├─ 수익: 100,000,000 KRW (다각화)
├─ 비용: 50,000,000 KRW (글로벌 운영)
└─ 손익: +50,000,000 KRW ✅✅ (안정적 수익)
```

### 투자 회수 전략

```
Seed 투자 유치 (6개월 시점):
├─ 목표 금액: 100,000,000 KRW
├─ 지분: 10-15%
└─ 사용처: Phase 2-3 가속화

Series A (18개월 시점):
├─ 목표 금액: 500,000,000 KRW
├─ 지분: 15-20%
└─ 사용처: 글로벌 확장 + 팀 확대

토큰 세일 (24개월 시점):
├─ Public Sale: 5% 토큰
├─ 목표 금액: 2,000,000,000 KRW
└─ 사용처: 유동성 + 마케팅
```

---

## ⚖️ 법률 전략

### Phase 1: 포인트 시스템 (규제 회피)

**법적 분류**: 전자상거래법 (E-commerce Law)

```
포인트 특성:
✅ "크리에이터 보상" (Creator Reward)
✅ 플랫폼 내에서만 사용
✅ 1:1 고정 환율 (1 포인트 = 1 KRW)
✅ 현금 출금 가능 (단순 지급)

금지 용어:
❌ "투자" (Investment)
❌ "수익 분배" (Profit Sharing)
❌ "배당" (Dividend)
❌ "증권" (Security)

규제 근거:
└─ 한국: 전자상거래 등에서의 소비자보호에 관한 법률
   └─ 포인트는 "선불식 할인쿠폰" 성격
   └─ 증권형 토큰 해당 없음
```

### Phase 2: WDB 토큰 (오프쇼어 전략)

**법인 설립**: 싱가포르 또는 스위스

```
싱가포르:
├─ Payment Services Act (PSA) 준수
├─ MAS (금융청) 라이센스
├─ DPT (Digital Payment Token) 분류
└─ KYC/AML 요구사항

스위스:
├─ FINMA 규제 준수
├─ Utility Token 분류 목표
├─ SRO (Self-Regulatory Organization) 가입
└─ 세금 우대 (크립토밸리)
```

**Howey Test 회피 전략**:

```
Howey Test 4 기준:
1️⃣ 돈 투자? → ✅ Yes (토큰 구매)
2️⃣ 공동 사업? → ⚠️ Partial (플랫폼 성장)
3️⃣ 수익 기대? → ⚠️ Partial (가격 상승)
4️⃣ 타인 노력? → ❌ No (토큰 유틸리티)

회피 전략:
├─ Utility Token 명확화
│  ├─ 게시물 거래 수단
│  ├─ 거버넌스 투표권
│  └─ 스테이킹 보상
│
├─ 수익성 언급 금지
│  ├─ "투자 기회" 표현 X
│  ├─ "가격 상승 예상" X
│  └─ "배당" 표현 X
│
└─ 탈중앙화 증명
   ├─ 거버넌스 DAO 운영
   ├─ 커뮤니티 주도 개발
   └─ 팀 지분 최소화 (15%)
```

### Phase 3: CEX 상장 (규제 준수)

```
상장 요구사항:
├─ KYC/AML 정책 수립
├─ 법률 의견서 (Legal Opinion)
├─ 토큰 경제 백서 (Whitepaper)
├─ 보안 감사 보고서 (Audit Report)
└─ 유동성 증명 (Liquidity Proof)

한국 규제:
├─ 특정금융정보법 (특금법)
├─ VASP (가상자산 사업자) 등록
├─ 실명 계좌 확보 (은행 협약)
└─ 원화 마켓 제한 (USDT 페어 사용)
```

### 법률 비용 (Phase 1-3 Total): 5,700,000 KRW

```
Phase 1:
└─ 전자상거래법 검토: 무료 (자체 검토)

Phase 2:
├─ 법인 설립: 3,000,000 KRW
└─ 증권법 자문: 2,000,000 KRW

Phase 3:
└─ CEX 상장 자문: 700,000 KRW

합계: 5,700,000 KRW
```

---

## 📅 마일스톤 & 타임라인

### 전체 로드맵 (18개월)

```
Month 0-3: Phase 1 MVP
├─ Week 1-2: DB & API 기반 ✅
├─ Week 3-4: 게시물 거��� ✅
├─ Week 5-6: Battle 백엔드 ✅
├─ Week 7-8: Battle UI ✅
├─ Week 9-10: 프로필 고도화 ✅
└─ Week 11-12: 테스트 & 출시 ✅

Month 4-9: Phase 2 토큰 경제
├─ Month 4-5: 법인 설립 & 법률
├─ Month 6-7: 스마트 컨트랙트
├─ Month 8: 보안 감사
└─ Month 9: 메인넷 배포 & DEX 상장

Month 10-18: Phase 3 확장
├─ Month 10-12: 크루 시스템
├─ Month 13-14: 동작 라이브러리
├─ Month 15-16: 고급 기능
├─ Month 17: CEX 상장 준비
└─ Month 18: 글로벌 런치

Month 18+: Phase 4 성숙기
├─ 커뮤니티 자율 운영 (DAO)
├─ 크로스체인 확장
├─ 글로벌 파트너십
└─ 지속 가능한 성장
```

### 주요 마일스톤

```
✅ Milestone 1: Web3 SNS 완성 (2025-10-08)
   └─ 85% 인프라 구축 완료

🎯 Milestone 2: WDB MVP 출시 (2025-12-31)
   ├─ Weekly Battle 첫 개최
   ├─ 100명 베타 테스터
   └─ 500개 게시물

🎯 Milestone 3: 1,000 MAU (2026-03-31)
   ├─ 일 100개 게시물
   ├─ 월 100만 조회수
   └─ 첫 수익 발생

🎯 Milestone 4: 토큰 발행 (2026-06-30)
   ├─ WDB 토큰 메인넷 배포
   ├─ DEX 유동성 풀 오픈
   └─ 커뮤니티 에어드랍

🎯 Milestone 5: 10,000 MAU (2026-09-30)
   ├─ 일 500개 게시물
   ├─ 월 1,000만 조회수
   └─ 크루 시스템 베타

🎯 Milestone 6: CEX 상장 (2027-03-31)
   ├─ Tier 2 거래소 상장
   ├─ 50,000 MAU
   └─ 글로벌 확장 시작

🎯 Milestone 7: 수익성 달성 (2027-06-30)
   ├─ 월 5,000만 원 수익
   ├─ 200,000 MAU
   └─ 안정적 운영 체제
```

### KPI (핵심 성과 지표)

```
사용자 지표:
├─ MAU (월간 활성 사용자)
├─ DAU/MAU 비율 (참여도)
├─ 신규 가입자 수
└─ 유저 리텐션 (D1, D7, D30)

콘텐츠 지표:
├─ 일일 게시물 수
├─ 평균 조회수
├─ 평균 좋아요/댓글/공유
└─ 배틀 참가율

경제 지표:
├─ 거래 볼륨 (일일/월간)
├─ 평균 게시물 가격
├─ 활성 투자자 수
└─ 총 수익 분배액

토큰 지표 (Phase 2+):
├─ 토큰 가격
├─ 거래량
├─ 홀더 수
└─ 스테이킹 비율
```

---

## 📚 참고 문서

### 기술 문서
- [기존 Web3 SNS README](../README.md)
- [기술 가이드](./TECHNICAL_GUIDE.md)
- [개발 타임라인](./DEVELOPMENT_TIMELINE.md)
- [정보 구조 (IA)](./INFORMATION_ARCHITECTURE.md)

### 비즈니스 문서
- [프로젝트 여정](./PROJECT_JOURNEY.md)
- [코드 분석 보고서](./CODE_ANALYSIS_REPORT.md)

### 메모리 (Serena MCP)
- `wdb_authentication_system`: 인증 시스템 설계
- `project_analysis_summary`: 프로젝트 현황 분석
- `current_implementation_status`: 구현 상태

---

## 🎯 실행 체크리스트

### 즉시 시작 가능 (Phase 1 준비)

```
[ ] 예산 확보 (12.3M KRW)
[ ] 개발자 채용 (풀타임 1명)
[ ] 디자이너 계약 (파트타임)
[ ] 개발 환경 세팅
    [ ] 기존 Web3 SNS 코드 포크
    [ ] PostgreSQL 데이터베이스 설정
    [ ] IPFS (Pinata) API 키
    [ ] 개발 서버 설정

[ ] Phase 1 개발 시작 (Week 1)
    [ ] Prisma 스키마 확장
    [ ] 광고 수익 API 구현
    [ ] 포인트 시스템 API
    [ ] ... (Week별 체크리스트)

[ ] 베타 테스터 모집 (100명)
[ ] 첫 Weekly Battle 주제 선정
[ ] 마케팅 준비
    [ ] 소셜 미디어 계정 생성
    [ ] 랜딩 페이지 제작
    [ ] 커뮤니티 (Discord/Telegram)
```

### 의사결정 필요 사항

```
[ ] Phase 1 시작 시점 결정
[ ] 개발 방식 선택
    [ ] 인하우스 개발
    [ ] 외주 개발
    [ ] 하이브리드

[ ] 초기 마케팅 전략
    [ ] 타겟 댄서 커뮤니티
    [ ] 인플루언서 협업
    [ ] 론칭 이벤트

[ ] Phase 2 진행 여부
    [ ] 법인 설립 국가 (싱가포르/스위스)
    [ ] 토큰 발행 시기
    [ ] 초기 투자 유치 여부
```

---

## 🚨 리스크 관리

### 기술 리스크
```
높음:
├─ 스케일링 이슈 (Phase 3)
│  └─ 대응: CDN + DB 샤딩 + 캐싱
└─ 스마트 컨트랙트 취약점
   └─ 대응: 외부 보안 감사 필수

중간:
├─ IPFS 안정성
│  └─ 대응: 멀티 노드 + 백업
└─ 블록체인 네트워크 혼잡
   └─ 대응: L2 네트워크 검토

낮음:
└─ 기존 코드 품질
   └─ 대응: 이미 85% 완성
```

### 법률 리스크
```
높음:
├─ 토큰 증권성 (Phase 2)
│  └─ 대응: 오프쇼어 법인 + 법률 자문
└─ 한국 규제 변화
   └─ 대응: Phase 1 포인트로 시작

중간:
├─ 음악 저작권
│  └─ 대응: 로열티 프리 BGM 제공
└─ 개인정보 보호
   └─ 대응: GDPR/CCPA 준수

낮음:
└─ 플랫폼 책임
   └─ 대응: 이용약관 + AI 모더레이션
```

### 비즈니스 리스크
```
높음:
├─ 초기 사용자 확보 실패
│  └─ 대응: 베타 테스터 인센티브
└─ 경쟁 플랫폼 등장
   └─ 대응: Weekly Battle 차별화

중간:
├─ 광고 수익 부족
│  └─ 대응: 다각화 (구독, 프리미엄)
└─ 토큰 가격 하락
   └─ 대응: 강력한 유틸리티

낮음:
└─ 팀 이탈
   └─ 대응: 베스팅 + 문서화
```

---

## 📞 문의 및 지원

### 개발 관련
- GitHub: [web3-sns](https://github.com/yourusername/web3-sns)
- 기술 문서: `/docs` 폴더
- API 문서: `http://localhost:3001/api-docs` (Swagger)

### 비즈니스 관련
- 이메일: contact@wdb.io (예정)
- Discord: discord.gg/wdb (예정)
- Twitter: @WDB_Official (예정)

---

**Last Updated**: 2025-10-13
**Version**: 1.0.0
**Status**: 🟡 Planning Phase
**Next Milestone**: Phase 1 MVP (3 months)

---

**💡 핵심 요약**:
1. **비즈니스 모델**: 50-50 소유권 + 일일 광고 수익 분배 + Weekly Battle
2. **기술 기반**: 기존 Web3 SNS (85% 완성) 커스터마이징
3. **차별화**: 스트리트 댄스 특화 + 투자 모델 + 커뮤니티 배틀
4. **로드맵**: 3개월 MVP → 6개월 토큰 → 12개월 글로벌
5. **예산**: 총 65M KRW (Phase 1: 12.3M / Phase 2: 35M / Phase 3: 17.7M)
6. **수익성**: 18-24개월 내 흑자 전환 목표

**이 문서를 기준으로 모든 개발과 의사결정을 진행합니다.** 🚀
