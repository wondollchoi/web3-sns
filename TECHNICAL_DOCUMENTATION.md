# Web3-SNS 기술 문서

## 시스템 아키텍처

### 전체 구조

```
Frontend (Next.js) → Web3 Integration (wagmi, viem) → Smart Contracts (Solidity) → Ethereum Blockchain
                                                    ↓
                                            IPFS (메타데이터) + PST Token Economy

```

### 핵심 컴포넌트

1. **PostShareToken (PST)**: ERC-20 토큰 경제 시스템
2. **Web3SNSPostsERC1155**: NFT 메인 스마트 컨트랙트
3. **Frontend**: PST 연동 사용자 인터페이스
4. **Backend APIs**: PST 보상 분배 및 데이터 처리

## 스마트 컨트랙트 설계

### 주요 구조체

```solidity
struct Post {
    address creator;        // 창작자
    string contentURI;      // 메타데이터 URI
    uint256 currentPrice;   // 현재 가격 (0 = 비매품)
    bool isForSale;         // 판매 여부
    bool isActive;          // 활성 상태
    uint256 createdAt;      // 생성 시간
    uint256 totalSupply;    // 총 공급량 (1, Non-Fungible)
    uint256 totalAdRevenue; // 누적 PST 수익 (USDC 환산)
    uint256 dailyViews;     // 일일 조회수
    uint256 lastRevenueUpdate; // 마지막 수익 업데이트
}

```

### 핵심 함수

### 1. PST 연동 민팅 시스템

```solidity
function createPost(string memory contentURI, uint8 contentType) external returns (uint256 tokenId)

```

- 게시물을 NFT로 토큰화
- 창작자가 직접 소유 (기본 상태)
- PST 토큰 생성 보상 자동 지급
- 판매 비활성화 상태로 시작

### 2. 판매 관리

```solidity
function enableSale(uint256 tokenId, uint256 price) external
function disableSale(uint256 tokenId) external
function updateSalePrice(uint256 tokenId, uint256 newPrice) external

```

- 소유자가 언제든 판매 상태 전환 가능
- 가격 설정 및 수정 기능
- 권한 검증을 통한 보안 확보

### 3. PST 기반 거래 시스템

```solidity
function buyPost(uint256 tokenId) external         // USDC 결제
function buyPostWithPST(uint256 tokenId) external  // PST 결제 (5% 할인)
function buyPostWithMixed(uint256 tokenId, uint256 usdcAmount) external // 혼합 결제

```

- USDC 및 PST 이중 결제 시스템
- PST 결제 시 5% 할인 혜택
- 자동 수익 분배: 창작자 5% + 판매자 90% + 프로토콜 5%
- 구매 후 판매 상태 자동 비활성화

### 4. PST 보상 관리

```solidity
function addViewsAndDistributePST(uint256 tokenId, uint256 views) external
function distributeDailyOwnerRewards(address user, uint256 tokenId) external
function addRealAdRevenue(uint256 tokenId, uint256 revenueAmount) external

```

- PST 토큰 조회수 보상 자동 분배
- 일일 소유자 PST 보상
- 실제 광고 수익 (하이브리드 단계용)
- PST를 가상 USDC로 변환하여 NFT 가격 반영

### 가격 결정 알고리즘

```solidity
function getCurrentPrice(uint256 tokenId) public view returns (uint256) {
    uint256 basePrice = INITIAL_PRICE + (volume / 1000);
    uint256 pstRevenuePremium = post.totalAdRevenue / revenueMultiplier; // PST 수익의 USDC 환산
    uint256 viewsPremium = totalViews[tokenId] / 10000;

    return basePrice + pstRevenuePremium + viewsPremium;
}

```

## 사용자 플로우

### 창작자 여정

1. **콘텐츠 제작**: 이미지, 영상, 음악 등 디지털 콘텐츠 생성
2. **NFT 민팅**: createPost() 함수로 NFT 생성 + PST 생성 보상 수령
3. **PST 보상 수취**: 조회수 증가 시 자동 PST 보상
4. **성과 모니터링**: 조회수, PST 수익, 예상 가치 실시간 확인
5. **판매 결정**: enableSale() 함수로 원하는 시점에 판매 활성화
6. **수익 관리**: 판매 수익 + 지속적 로열티 + PST 보상

### 투자자 여정

1. **탐색**: 마켓플레이스에서 게시물 브라우징
2. **분석**: 조회수, PST 수익, ROI 등 데이터 분석
3. **결제 선택**: USDC 또는 PST (5% 할인) 결제 방식 선택
4. **투자 실행**: 판매 중인 게시물 구매
5. **수익 창출**: PST 보상 + 광고 수익 수취
6. **포트폴리오 관리**: 여러 NFT 보유를 통한 수익 다각화

## 경제 모델

### PST 기반 토큰 경제

**Phase 1 (초기 3-6개월)**: PST 토큰 인센티브

- PST 보상: 게시물 생성, 조회수, 일일 소유자 보상
- 게임파이 요소: 레벨 시스템, 리더보드, 데일리 퀘스트
- 콜드스타트 문제 해결 및 초기 사용자 확보

**Phase 2 (중기 6-12개월)**: 하이브리드 모델

- 실제 광고 수익 60% + PST 토큰 보조 40%
- PST/USDC 환율 점진적 상승
- PST 결제 시 5% 할인 혜택

**Phase 3 (장기 12개월+)**: 완전 광고 + PST 상장

- 광고 수익 중심 + PST 거래소 상장
- PST 스테이킹, 거버넌스 기능 추가
- 자생적 토큰 경제 생태계 완성

### 수익 분배 구조

- **1차 판매**: 창작자 90% + 프로토콜 10%
- **2차 판매**: 판매자 90% + 창작자 5% + 프로토콜 5%
- **PST 보상**: 현재 소유자 100%
- **교환 수수료**: PST↔USDC 교환 시 5%

## 기술적 특징

### 보안 및 최적화

- **ReentrancyGuard**: 재진입 공격 방지
- **Pausable**: 긴급 상황 시 시스템 일시 정지
- **Ownable**: 관리자 권한 관리
- **ERC-1155**: 배치 처리를 통한 가스비 최적화

### 확장성

- **모듈형 설계**: 다양한 SNS 플랫폼 연동 가능
- **오라클 연동**: 외부 데이터 소스와의 안전한 연결
- **업그레이드 가능**: 프록시 패턴을 통한 점진적 개선

### 투명성

- **온체인 데이터**: 모든 거래 및 수익 분배 기록
- **오픈소스**: 스마트 컨트랙트 코드 공개
- **실시간 모니터링**: 투자자를 위한 성과 데이터 제공

## 배포 및 테스팅

### 현재 상태

- **Ethereum Sepolia**: 테스트넷 배포 완료
- **PST 토큰**: PostShareToken 컨트랙트 완성 및 테스트 완료
- **NFT 시스템**: Web3SNSPostsERC1155 + PST 연동 완료
- **통합 테스트**: PST 보상 시스템 검증 완료

### 향후 계획

- **프론트엔드 PST 연동**: 지갑 연결, PST 잔고, 결제 UI
- **테스트넷 재배포**: PST 토큰 시스템 포함 배포
- **MVP 데모**: 전체 플로우 시연 준비
- **메인넷 배포**: 베타 테스트 후 본격 서비스

---

**최종 업데이트**: 2025년 9월 18일 (PST 토큰 시스템 반영)
**기술 책임자**: 최원석