#  Web3-SNS 피드 알고리즘 & 사용자 맞춤 추천

## **UI/UX 구조**

### **홈 피드 (5가지 섹션 혼합)**
```
Home Feed
├── Hot & Rising (30%)
├── Premium Quality (25%) 
├── Your Investments (20%)
├── Following (15%)
└── Discovery (10%)
```

### **탭별 전용 피드**
```
📱 Navigation Tabs
├── Hot & Rising
├── Premium Quality
├── Investments
├── Following
└── Discovery
```

### **콘텐츠 타입 필터**
```
Content Types
├── 영상 (Video)
├── 릴스 (Reels, <1min)
├── 사진 (Photo)
├── 그림 (Art)
├── 음악 (Music)
├── 사운드 (Audio)
└── 글 (Text)
```

---

## **피드 알고리즘 시스템**

### **1. 홈 피드 혼합 알고리즘**

```javascript
class FeedAlgorithm {
    constructor(userId) {
        this.userId = userId;
        this.userProfile = getUserProfile(userId);
        this.contentTypeFilter = null; // 필터 설정 시 사용
    }

    async generateHomeFeed(limit = 50) {
        const feedSections = {
            hotRising: Math.floor(limit * 0.30),      // 15개
            premium: Math.floor(limit * 0.25),        // 12개
            investments: Math.floor(limit * 0.20),    // 10개
            following: Math.floor(limit * 0.15),      // 8개
            discovery: Math.floor(limit * 0.10)       // 5개
        };

        const results = await Promise.all([
            this.getHotRisingPosts(feedSections.hotRising),
            this.getPremiumQualityPosts(feedSections.premium),
            this.getUserInvestmentPosts(feedSections.investments),
            this.getFollowingPosts(feedSections.following),
            this.getDiscoveryPosts(feedSections.discovery)
        ]);

        // 🎲 셔플링으로 자연스러운 혼합
        return this.shuffleFeedSections(results.flat());
    }

    // 콘텐츠 타입 필터 적용
    setContentTypeFilter(contentType) {
        this.contentTypeFilter = contentType;
    }
}
```

### **2. Hot & Rising 알고리즘 (30%)**

```javascript
async getHotRisingPosts(limit) {
    const timeWindows = {
        hot: 24,      // 24시간 내 급상승
        rising: 168   // 7일 내 꾸준한 상승
    };

    // 급상승 점수 계산
    const query = `
        SELECT p.*, 
               (views_24h * 0.4 + likes_24h * 0.6 + shares_24h * 1.0) as hot_score,
               (views_7d / age_hours * quality_score / 1000) as rising_score
        FROM posts p
        WHERE p.created_at > NOW() - INTERVAL ${timeWindows.rising} HOUR
          AND p.is_active = true
          ${this.contentTypeFilter ? `AND p.content_type = '${this.contentTypeFilter}'` : ''}
        ORDER BY (hot_score * 0.6 + rising_score * 0.4) DESC
        LIMIT ${limit}
    `;

    return await this.executeQuery(query);
}
```

### **3. Premium Quality 알고리즘 (25%)**

```javascript
async getPremiumQualityPosts(limit) {
    // 품질 점수 기반 (시간에 따른 가치 상승 고려)
    const query = `
        SELECT p.*, 
               (quality_score * age_weight * engagement_rate) as premium_score
        FROM posts p
        WHERE p.quality_score > 800  -- 고품질 임계값
          AND p.is_active = true
          ${this.contentTypeFilter ? `AND p.content_type = '${this.contentTypeFilter}'` : ''}
        ORDER BY premium_score DESC
        LIMIT ${limit}
    `;

    return await this.executeQuery(query);
}
```

### **4. Your Investments 알고리즘 (20%)**

```javascript
async getUserInvestmentPosts(limit) {
    // 사용자가 보유한 NFT + 관심사 유사 게시물
    const userNFTs = await this.getUserOwnedNFTs(this.userId);
    const similarCategories = await this.extractUserInterests(userNFTs);

    const query = `
        (
            -- 직접 소유한 NFT
            SELECT p.*, 'owned' as source, 1000 as investment_score
            FROM posts p
            WHERE p.token_id IN (${userNFTs.join(',')})
        )
        UNION ALL
        (
            -- 유사한 카테고리/창작자의 투자 기회
            SELECT p.*, 'similar' as source, 
                   (quality_score * category_match * creator_similarity) as investment_score
            FROM posts p
            WHERE p.category IN (${similarCategories.join(',')})
              AND p.is_for_sale = true
              AND p.current_owner != '${this.userId}'
        )
        ORDER BY investment_score DESC
        LIMIT ${limit}
    `;

    return await this.executeQuery(query);
}
```

### **5. Following 알고리즘 (15%)**

```javascript
async getFollowingPosts(limit) {
    const followingList = await this.getUserFollowing(this.userId);
    
    const query = `
        SELECT p.*, 
               (recency_score * creator_engagement * user_interaction_history) as following_score
        FROM posts p
        JOIN user_follows uf ON p.creator_id = uf.following_id
        WHERE uf.follower_id = '${this.userId}'
          AND p.created_at > NOW() - INTERVAL 7 DAY
          ${this.contentTypeFilter ? `AND p.content_type = '${this.contentTypeFilter}'` : ''}
        ORDER BY following_score DESC
        LIMIT ${limit}
    `;

    return await this.executeQuery(query);
}
```

### **6. Discovery 알고리즘 (10%)**

```javascript
async getDiscoveryPosts(limit) {
    const userInterests = await this.getUserInterests(this.userId);
    
    // 새로운 창작자 + 새로운 장르 발견
    const query = `
        SELECT p.*, 
               (novelty_score * quality_potential * diversity_bonus) as discovery_score
        FROM posts p
        WHERE p.creator_id NOT IN (
            SELECT following_id FROM user_follows WHERE follower_id = '${this.userId}'
        )
        AND p.category NOT IN (${userInterests.topCategories.join(',')})
        AND p.created_at > NOW() - INTERVAL 3 DAY
        ${this.contentTypeFilter ? `AND p.content_type = '${this.contentTypeFilter}'` : ''}
        ORDER BY discovery_score DESC
        LIMIT ${limit}
    `;

    return await this.executeQuery(query);
}
```

---

## 🔍 **검색 & 탐색 알고리즘**

### **검색창 추천 (인스타그램 스타일)**

```javascript
class SearchAlgorithm {
    async getSearchRecommendations(userId) {
        const userProfile = await getUserProfile(userId);
        
        return {
            // 🎯 개인화 추천
            forYou: await this.getPersonalizedRecommendations(userProfile),
            
            // 🔥 인기 트렌드
            trending: await this.getTrendingContent(),
            
            // 🎨 카테고리별 인기
            categories: await this.getCategoryTrending(),
            
            // 💎 투자 기회
            investment: await this.getInvestmentOpportunities(userProfile)
        };
    }

    async getPersonalizedRecommendations(userProfile) {
        // 사용자 행동 패턴 분석
        const behaviorVector = {
            contentTypes: this.analyzeContentTypePreference(userProfile),
            interactionPatterns: this.analyzeInteractionHistory(userProfile),
            investmentStyle: this.analyzeInvestmentPattern(userProfile),
            timePreferences: this.analyzeActiveTimePattern(userProfile)
        };

        // 협업 필터링 + 콘텐츠 기반 필터링
        return await this.hybridRecommendation(behaviorVector);
    }
}
```

### **콘텐츠 타입별 특화 알고리즘**

```javascript
const ContentTypeAlgorithms = {
    // 📹 영상: 완주율, 재시청률 중시
    video: (posts) => posts.sort((a, b) => 
        (b.completion_rate * 0.4 + b.rewatch_rate * 0.3 + b.share_rate * 0.3) -
        (a.completion_rate * 0.4 + a.rewatch_rate * 0.3 + a.share_rate * 0.3)
    ),

    // ⚡ 릴스: 바이럴 지수, 빠른 소비 패턴
    reels: (posts) => posts.sort((a, b) => 
        (b.viral_coefficient * 0.5 + b.quick_engagement * 0.5) -
        (a.viral_coefficient * 0.5 + a.quick_engagement * 0.5)
    ),

    // 📸 사진: 미적 점수, 좋아요율
    photo: (posts) => posts.sort((a, b) => 
        (b.aesthetic_score * 0.4 + b.like_rate * 0.6) -
        (a.aesthetic_score * 0.4 + a.like_rate * 0.6)
    ),

    // 🎨 그림: 예술성, 창의성, 수집 가치
    art: (posts) => posts.sort((a, b) => 
        (b.artistic_value * 0.4 + b.creativity_score * 0.3 + b.collectible_value * 0.3) -
        (a.artistic_value * 0.4 + a.creativity_score * 0.3 + a.collectible_value * 0.3)
    ),

    // 🎵 음악: 청취 완료율, 플레이리스트 추가율
    music: (posts) => posts.sort((a, b) => 
        (b.listen_completion * 0.5 + b.playlist_adds * 0.5) -
        (a.listen_completion * 0.5 + a.playlist_adds * 0.5)
    ),

    // 🔊 사운드: 사용률 (다른 콘텐츠에서 재사용)
    audio: (posts) => posts.sort((a, b) => 
        (b.reuse_count * 0.6 + b.download_rate * 0.4) -
        (a.reuse_count * 0.6 + a.download_rate * 0.4)
    ),

    // 📝 글: 읽기 완료율, 댓글 품질
    text: (posts) => posts.sort((a, b) => 
        (b.read_completion * 0.4 + b.quality_comments * 0.6) -
        (a.read_completion * 0.4 + a.quality_comments * 0.6)
    )
};
```

---

## **사용자 맞춤 프로파일링**

### **사용자 관심사 벡터**

```javascript
class UserProfileAnalyzer {
    async buildUserVector(userId) {
        const interactions = await this.getUserInteractions(userId);
        const investments = await this.getUserInvestments(userId);
        const timePatterns = await this.getTimePatterns(userId);

        return {
            // 콘텐츠 선호도
            contentPreferences: {
                video: this.calculatePreference(interactions, 'video'),
                reels: this.calculatePreference(interactions, 'reels'),
                photo: this.calculatePreference(interactions, 'photo'),
                art: this.calculatePreference(interactions, 'art'),
                music: this.calculatePreference(interactions, 'music'),
                audio: this.calculatePreference(interactions, 'audio'),
                text: this.calculatePreference(interactions, 'text')
            },

            // 투자 성향
            investmentProfile: {
                riskTolerance: this.calculateRiskTolerance(investments),
                preferredPriceRange: this.getPreferredPriceRange(investments),
                holdingPeriod: this.getAverageHoldingTime(investments),
                categories: this.getInvestedCategories(investments)
            },

            // 활동 패턴
            behaviorPattern: {
                activeHours: timePatterns.mostActiveHours,
                sessionDuration: timePatterns.averageSessionTime,
                engagementStyle: this.analyzeEngagementStyle(interactions),
                discoveryOpenness: this.calculateOpenness(interactions)
            },

            // 소셜 그래프
            socialConnections: {
                followingCategories: await this.getFollowingInterests(userId),
                influenceLevel: await this.calculateInfluenceScore(userId),
                communityParticipation: await this.getCommunityActivity(userId)
            }
        };
    }
}
```

---

## **실시간 성능 모니터링**

### **알고리즘 KPI**

```javascript
const AlgorithmMetrics = {
    // 사용자 만족도
    userSatisfaction: {
        clickThroughRate: 'CTR > 8%',
        dwellTime: 'Average > 45 seconds',
        returnRate: 'Daily active users retention > 70%'
    },

    // 콘텐츠 다양성
    contentDiversity: {
        categoryDistribution: 'No single category > 40%',
        creatorDistribution: 'Long tail creator exposure > 30%',
        recencyBalance: 'Fresh content (24h) > 20%'
    },

    // 경제적 성과
    economicImpact: {
        nftTradingVolume: 'Daily volume growth > 5%',
        creatorEarnings: 'Average monthly income growth',
        platformRevenue: 'PST circulation velocity'
    },

    // 기술적 성능
    technicalPerformance: {
        responseTime: 'Feed generation < 200ms',
        cacheHitRate: 'Redis cache hit > 85%',
        dataFreshness: 'Real-time updates < 5min delay'
    }
};
```

---

## **프론트엔드 구현 예시**

### **React 컴포넌트 구조**

```jsx
// 📱 메인 피드 컴포넌트
function HomeFeed() {
    const [contentTypeFilter, setContentTypeFilter] = useState(null);
    const [activeTab, setActiveTab] = useState('home');
    
    return (
        <div className="feed-container">
            {/* 콘텐츠 타입 필터 */}
            <ContentTypeFilter 
                selected={contentTypeFilter}
                onChange={setContentTypeFilter}
            />
            
            {/* 탭 네비게이션 */}
            <FeedTabs 
                active={activeTab}
                onChange={setActiveTab}
            />
            
            {/* 피드 콘텐츠 */}
            <FeedContent 
                tab={activeTab}
                contentType={contentTypeFilter}
            />
        </div>
    );
}

// 🎬 콘텐츠 타입 필터
function ContentTypeFilter({ selected, onChange }) {
    const contentTypes = [
        { id: null, label: '전체', icon: '🌐' },
        { id: 'video', label: '영상', icon: '📹' },
        { id: 'reels', label: '릴스', icon: '⚡' },
        { id: 'photo', label: '사진', icon: '📸' },
        { id: 'art', label: '그림', icon: '🎨' },
        { id: 'music', label: '음악', icon: '🎵' },
        { id: 'audio', label: '사운드', icon: '🔊' },
        { id: 'text', label: '글', icon: '📝' }
    ];

    return (
        <div className="content-type-filter">
            {contentTypes.map(type => (
                <FilterButton
                    key={type.id}
                    active={selected === type.id}
                    onClick={() => onChange(type.id)}
                >
                    {type.icon} {type.label}
                </FilterButton>
            ))}
        </div>
    );
}
```

---

## **핵심 차별화 포인트**

### **1. 경제적 동기 기반 알고리즘**
- 조회 = PST 보상
- 투자 = 수익 기회  
- 품질 = 가치 상승

### **2. 시간 역전 경제학**
- 시간 경과 = 가치 상승 (기존과 반대)
- 검증된 콘텐츠 = 프리미엄 대우
- 장기 보유 = 추가 보상

### **3. 다층적 개인화**
- 콘텐츠 선호도
- 투자 성향
- 소셜 그래프
- 시간 패턴

이 알고리즘을 **실제 구현**해볼까요?
