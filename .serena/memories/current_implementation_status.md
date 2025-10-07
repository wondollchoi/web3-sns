# Web3 SNS 구현 현황 (2025-10-07)

## 완료된 기능
### Phase 0 (100%)
- ✅ 지갑 서명 인증 (Challenge-Response + JWT)
- ✅ 기본 레이아웃 (WebLayout, BottomNavigation)
- ✅ React Query + wagmi 설정

### Phase 1 (80%)
- ✅ Reels 스타일 피드
- ✅ IPFS 업로드 + NFT 민팅
- ✅ 팔로워/팔로잉 목록
- ✅ 검색 기능
- ✅ 프로필 페이지
- ✅ 모더레이션 시스템
- ❌ 좋아요/댓글 UI (백엔드만 존재)

### Phase 2 (30%)
- ✅ IPFS + NFT 민팅
- ✅ 온체인 NFT 조회
- ❌ 마켓플레이스 전체

## 다음 우선순위
1. Phase 1.5 (1주): 좋아요/댓글/북마크 UI
2. Phase 2 (2주): 마켓플레이스 MVP
3. Phase 3 (1주): 크리에이터 스튜디오

## 주요 컴포넌트
- PostCard (NFT + 모더레이션)
- MintingFlow (IPFS + 민팅)
- ReelsFeed (세로 피드)
- AuthModal (지갑 인증)
- SearchBar (통합 검색)

상세: docs/planning/CURRENT_STATUS_AND_ROADMAP.md
