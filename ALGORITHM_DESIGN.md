# 🎯 Web3-SNS 게시물 알고리즘 설계

## 🔍 **핵심 문제점**
- **기존 SNS**: 시간 경과 → 가치 하락 → 광고 수익 감소
- **우리 목표**: 좋은 게시물 → 시간 경과에도 가치 상승 → 지속적 수익

---

## 🧠 **게시물 품질 점수 (PQS: Post Quality Score)**

### **수식:**
```
PQS = (조회수 × 0.3) + (좋아요 × 0.4) + (댓글 × 0.5) + (공유 × 1.0) + (보유시간 × 0.2) + (연령가중치)
```

### **연령 가중치 (핵심!):**
```solidity
function calculateAgeWeight(uint256 timestamp) internal view returns (uint256) {
    uint256 age = block.timestamp - timestamp;
    
    if (age < 1 days) return 100;      // 첫날: 기본 점수
    if (age < 7 days) return 110;      // 1주일: 10% 보너스
    if (age < 30 days) return 120;     // 1개월: 20% 보너스 (검증된 콘텐츠)
    if (age < 90 days) return 130;     // 3개월: 30% 보너스 (클래식)
    if (age < 365 days) return 140;    // 1년: 40% 보너스 (전설)
    return 150;                        // 1년 이상: 50% 보너스 (역사적 가치)
}
```

---

## 📊 **피드 알고리즘: 하이브리드 추천**

### **1. 개인화 점수 (70%)**
```
개인화점수 = PQS × 사용자관심도 × 창작자팔로우가중치 × 보유NFT가중치
```

### **2. 글로벌 트렌드 (20%)**
```
트렌드점수 = 최근24시간활동 × 전체평균대비증가율 × 바이럴계수
```

### **3. 다양성 보정 (10%)**
```
다양성점수 = 콘텐츠타입다양성 × 창작자다양성 × 시간대다양성
```

---

## ⛽ **가스비 최적화 전략**

### **계층적 데이터 관리**

#### **온체인 (필수 데이터만)**
- NFT 소유권
- 거래 내역  
- PST 보상 분배
- 핵심 메트릭 (총 조회수, 총 수익)

#### **오프체인 (IPFS + 서버)**
- 상세 조회수 로그
- 사용자 상호작용 기록
- 실시간 피드 계산
- 알고리즘 예측 모델

#### **배치 처리**
```solidity
// 1일 1회 배치로 온체인 업데이트
function dailyMetricsUpdate(
    uint256[] memory tokenIds,
    uint256[] memory viewCounts,
    uint256[] memory qualityScores
) external onlyAlgorithmBot {
    for (uint256 i = 0; i < tokenIds.length; i++) {
        posts[tokenIds[i]].dailyViews = viewCounts[i];
        posts[tokenIds[i]].qualityScore = qualityScores[i];
        
        // 🎯 가치 상승 보상
        if (qualityScores[i] > QUALITY_THRESHOLD) {
            _increasePostValue(tokenIds[i]);
            PST.distributeQualityBonus(currentOwner[tokenIds[i]], qualityScores[i]);
        }
    }
}
```

---

## 🚀 **가치 상승 메커니즘**

### **1. 품질 기반 가격 상승**
```solidity
function _increasePostValue(uint256 tokenId) internal {
    Post storage post = posts[tokenId];
    uint256 qualityMultiplier = post.qualityScore / 1000; // 1000점 = 1x
    
    // 🔥 좋은 콘텐츠는 시간이 지날수록 더 비싸짐!
    uint256 ageBonus = calculateAgeWeight(post.createdAt);
    uint256 newBasePrice = INITIAL_PRICE * qualityMultiplier * ageBonus / 10000;
    
    if (newBasePrice > post.currentPrice) {
        post.currentPrice = newBasePrice;
        emit PostValueIncreased(tokenId, post.currentPrice, "Quality bonus");
    }
}
```

### **2. 장기 보유 인센티브**
```solidity
function calculateHoldingBonus(uint256 tokenId, address holder) public view returns (uint256) {
    uint256 holdingTime = block.timestamp - ownershipStartTime[tokenId][holder];
    
    if (holdingTime > 365 days) return 200; // 1년 보유: 200% 보너스
    if (holdingTime > 90 days) return 150;  // 3개월: 150%
    if (holdingTime > 30 days) return 120;  // 1개월: 120%
    if (holdingTime > 7 days) return 110;   // 1주일: 110%
    return 100; // 기본
}
```

---

## 🎨 **UI/UX 피드 구성**

### **피드 섹션별 비율**
1. **🔥 Hot & Rising** (30%) - 최근 급상승 콘텐츠
2. **💎 Premium Quality** (25%) - 높은 품질 점수 콘텐츠  
3. **📈 Your Investments** (20%) - 보유 NFT 콘텐츠
4. **👥 Following** (15%) - 팔로우한 창작자
5. **🎲 Discovery** (10%) - 새로운 장르/창작자

### **개인화 가중치**
```javascript
// 사용자별 관심사 학습
const userInterests = {
    contentTypes: { video: 0.4, image: 0.3, text: 0.3 },
    categories: { tech: 0.5, art: 0.3, music: 0.2 },
    interactionHistory: { views: 1000, likes: 50, purchases: 5 },
    holdingPattern: { averageHoldTime: "45 days", preferredPriceRange: "10-50 USDC" }
};

function calculatePersonalizedScore(post, userInterests) {
    let score = post.qualityScore;
    
    // 관심사 매칭 보너스
    score *= userInterests.contentTypes[post.type] || 0.1;
    score *= userInterests.categories[post.category] || 0.1;
    
    // 투자 성향 매칭
    if (post.price >= userInterests.preferredPriceRange.min && 
        post.price <= userInterests.preferredPriceRange.max) {
        score *= 1.2;
    }
    
    return score;
}
```

---

## 🏗️ **구현 아키텍처**

### **실시간 처리 (서버)**
```
사용자 활동 → Kafka Stream → 실시간 점수 계산 → Redis 캐시 → 피드 생성
```

### **배치 처리 (블록체인)**
```
일일 집계 → 스마트 컨트랙트 업데이트 → PST 보상 → NFT 가격 조정
```

### **데이터 흐름**
1. **실시간**: 사용자 피드, 상호작용, 개인화
2. **시간당**: 트렌드 분석, 품질 점수 재계산
3. **일일**: 온체인 업데이트, 보상 분배, 가격 조정
4. **주간**: 알고리즘 모델 재훈련, 파라미터 최적화

---

## 📈 **성공 지표 (KPI)**

### **콘텐츠 생명주기**
- **첫 24시간**: 초기 반응 측정
- **첫 주**: 품질 검증 기간
- **첫 달**: 장기 가치 판단
- **3개월+**: 클래식 등급 승격
- **1년+**: 레전드 등급, 역사적 가치

### **경제적 성과**
- 시간 경과에 따른 NFT 가격 추이
- 창작자 장기 수익 증가율
- 투자자 ROI 개선도
- 플랫폼 전체 거래량 증가

---

## 🎯 **핵심 차별화 포인트**

> **"시간이 지날수록 좋은 콘텐츠는 더 비싸진다"**
> 
> 기존 SNS와 정반대 경제학으로 **양질 콘텐츠 생태계** 구축!

### **창작자 관점**
- 좋은 콘텐츠 = 평생 수익원
- 품질 투자 동기 극대화
- 장기적 팬층 구축

### **투자자 관점**  
- 조기 발견 = 높은 수익
- 장기 보유 = 추가 보너스
- 포트폴리오 다각화

### **사용자 관점**
- 질 높은 콘텐츠 우선 노출
- 개인화된 추천
- 참여할수록 더 정확한 추천
