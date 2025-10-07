# Web3 SNS 프로젝트 완전 이해 (2025-10-08)

## 핵심 아키텍처

### 1. 3-Layer Architecture
```
Frontend (Next.js 15 + React 19)
    ↓ HTTP/REST
Backend (Express.js 5 + PostgreSQL)
    ↓ Web3/IPFS
Blockchain (Solidity 0.8.20 + Sepolia)
```

### 2. 주요 기술 스택
- **Frontend**: wagmi 2.16, viem, TailwindCSS 4, React Query
- **Backend**: Prisma 6.16, JWT, bcryptjs, Supabase PostgreSQL
- **Blockchain**: Foundry, OpenZeppelin 5.x, ERC-1155 + ERC-20
- **Storage**: IPFS (Pinata)

## 핵심 기능 상태

### ✅ 완료 (85%)
1. **인증 시스템**: 지갑 서명 + JWT (24h 만료)
2. **소셜 기능**: 게시물, 댓글, 좋아요, 북마크, 팔로우
3. **NFT 시스템**: IPFS 업로드 + 민팅 + 온체인 조회
4. **피드**: 릴스 스타일 세로 피드 (ModernPostFeed)
5. **검색**: 통합 검색 (게시물 + 사용자)
6. **모더레이션**: Mock AI 시스템

### 🔄 진행 중 (15%)
1. **마켓플레이스**: 구매/판매 UI 미완성
2. **설정 페이지**: 70% 완성
3. **AI 모더레이션**: OpenAI 실제 통합 필요

## 데이터 플로우

### 게시물 작성
```
1. Frontend → IPFS Upload (Pinata)
2. Frontend → Smart Contract (createPost)
3. Smart Contract → Emit PostCreated Event
4. Backend → Sync from Blockchain
5. Backend → Save to PostgreSQL
```

### 인증 플로우
```
1. Frontend → Connect Wallet (wagmi)
2. Frontend → Request Nonce from Backend
3. Frontend → Sign Message with Wallet
4. Backend → Verify Signature
5. Backend → Generate JWT Token (24h)
6. Frontend → Store Token (localStorage)
```

## 배포 정보
- **Sepolia Testnet**:
  - MockUSDC: `0x27b2F283A1d94011c0f21B63FD5535be0Dcbd83E`
  - Web3SNSPosts: `0x3a7a0Ab865CEe201345c2537A5a2C47961947F98`
- **Database**: Supabase PostgreSQL (17 tables)
- **Frontend**: Local dev → Vercel 배포 예정
- **Backend**: Local dev → Railway 배포 예정

## 주요 이슈 & 해결

### 최근 해결 (2025-10-07)
1. ✅ 프론트-백 데이터 구조 불일치 → 인터페이스 통일
2. ✅ CORS Preflight 차단 → allowedHeaders 추가
3. ✅ 댓글 작성 실패 → userAddress 명시 전송
4. ✅ 낙관적 업데이트 버그 → 이전 상태 저장
5. ✅ 릴스 피드 구현 → ModernPostFeed + 어댑터

### 개선 필요
1. 🔴 AI 모더레이션 실제 통합 (OpenAI Vision API)
2. 🔴 Rate Limiting 활성화
3. 🟡 테스트 커버리지 40% 목표 (현재 15%)
4. 🟡 마켓플레이스 페이지 완성

## 다음 단계

### Phase 1 (Week 1-2): 보안 & 안정성
- AI 모더레이션 실제 통합
- Rate Limiting 활성화
- Production 배포 (Vercel + Railway)

### Phase 2 (Week 3-4): 품질 & 성능
- 테스트 커버리지 40%
- 성능 최적화 (번들, DB)
- API 문서화 (Swagger)

### Phase 3 (Week 5-8): 기능 고도화
- 마켓플레이스 완성
- 알림 시스템
- 추천 알고리즘 개선
