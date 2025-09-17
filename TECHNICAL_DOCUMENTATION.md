# Web3-SNS 기술 문서

## 시스템 아키텍처

### 전체 구조

```
Frontend (Next.js) → Web3 Integration (wagmi, viem) → Smart Contract (Solidity) → Ethereum Blockchain
                                                    ↓
                                            IPFS (메타데이터) + External APIs (광고 수익)

```

### 핵심 컴포넌트

1. **Web3SNSPostsERC1155**: 메인 스마트 컨트랙트
2. **MockUSDC**: 테스트용 USDC 토큰
3. **Frontend**: 사용자 인터페이스
4. **Backend APIs**: 오프체인 데이터 처리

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
    uint256 totalAdRevenue; // 누적 광고 수익
    uint256 dailyViews;     // 일일 조회수
    uint256 lastRevenueUpdate; // 마지막 수익 업데이트
}

```

### 핵심 함수

### 1. 민팅 시스템

```solidity
function createPost(string memory contentURI) external returns (uint256 tokenId)

```

- 게시물을 NFT로 토큰화
- 창작자가 직접 소유 (기본 상태)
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

### 3. 거래 시스템

```solidity
function buyPost(uint256 tokenId) external

```

- 1차/2차 판매 통합 처리
- 자동 수익 분배: 창작자 5% + 판매자 90% + 프로토콜 5%
- 구매 후 판매 상태 자동 비활성화

### 4. 광고 수익 관리

```solidity
function addAdRevenue(uint256 tokenId, uint256 revenueAmount, uint256 views) external
function claimAdRevenue(uint256 tokenId) external

```

- 오라클을 통한 광고 수익 데이터 추가
- 소유자의 수익 출금 기능
- 투명한 수익 추적 및 분배

### 가격 결정 알고리즘

```solidity
function getCurrentPrice(uint256 tokenId) public view returns (uint256) {
    uint256 basePrice = INITIAL_PRICE + (volume / 1000);
    uint256 revenuePremium = post.totalAdRevenue / revenueMultiplier;
    uint256 viewsPremium = totalViews[tokenId] / 10000;

    return basePrice + revenuePremium + viewsPremium;
}

```

## 사용자 플로우

### 창작자 여정

1. **콘텐츠 제작**: 이미지, 영상, 음악 등 디지털 콘텐츠 생성
2. **NFT 민팅**: createPost() 함수로 NFT 생성 및 직접 소유
3. **성과 모니터링**: 조회수, 광고 수익, 예상 가치 실시간 확인
4. **판매 결정**: enableSale() 함수로 원하는 시점에 판매 활성화
5. **수익 관리**: 판매 수익 + 지속적 로열티 + 광고 수익 수취

### 투자자 여정

1. **탐색**: 마켓플레이스에서 게시물 브라우징
2. **분석**: 조회수, 광고 수익, ROI 등 데이터 분석
3. **투자 결정**: 판매 중인 게시물 중 선택하여 구매
4. **수익 창출**: 광고 수익 수취 및 재판매를 통한 차익 실현
5. **포트폴리오 관리**: 여러 NFT 보유를 통한 수익 다각화

## 경제 모델

### 토큰 경제 부트스트래핑

**Phase 1 (초기 3-6개월)**: 플랫폼 토큰(SNS) 인센티브

- 조회수 기반 토큰 보상: 1000 views = 10 SNS tokens
- 게임파이 요소: 레벨 시스템, 리더보드, 데일리 퀘스트
- 초기 사용자 확보 및 콘텐츠 생태계 구축

**Phase 2 (중기 6-12개월)**: 하이브리드 모델

- 실제 광고 수익 60% + 토큰 보조 40%
- Web3 광고주 파트너십 확대
- 점진적 토큰 의존도 감소

**Phase 3 (장기 12개월+)**: 완전 광고 모델

- 100% 광고 수익 기반 운영
- 다양한 광고 형태: 영상, 배너, 스폰서드 콘텐츠
- 자생적 경제 생태계 완성

### 수익 분배 구조

- **1차 판매**: 창작자 90% + 프로토콜 10%
- **2차 판매**: 판매자 90% + 창작자 5% + 프로토콜 5%
- **광고 수익**: 현재 소유자 100%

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
- **계약 주소**:
    - MockUSDC: 0x27b2F283A1d94011c0f21B63FD5535be0Dcbd83E
    - Web3SNSPosts: 0x3a7a0Ab865CEe201345c2537A5a2C47961947F98
- **테스트 결과**: 4/4 핵심 기능 테스트 통과

### 향후 계획

- **메인넷 배포**: 사용자 피드백 반영 후 진행
- **멀티체인 확장**: Polygon, BSC 등 추가 체인 지원
- **모바일 앱**: React Native 기반 모바일 애플리케이션

---

**최종 업데이트**: 2025년 9월 16일
**기술 책임자**: 최원석