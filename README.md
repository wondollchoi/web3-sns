# 🌐 Web3-SNS: 광고 수익 기반 소셜 콘텐츠 투자 플랫폼

> **소셜미디어 게시물을 NFT로 토큰화하고 광고 수익을 소유자에게 분배하는 혁신적인 투자 플랫폼**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Next.js](https://img.shields.io/badge/Next.js-15.5-black)](https://nextjs.org/)
[![Solidity](https://img.shields.io/badge/Solidity-0.8.20-blue)](https://soliditylang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-blue)](https://www.postgresql.org/)

---

## 🎯 핵심 가치 제안

- ✅ **선택형 소유권**: 창작자가 언제든 판매 여부를 결정할 수 있는 유연한 시스템
- ✅ **광고 수익 분배**: 게시물에서 발생하는 광고 수익을 NFT 소유자가 100% 수취
- ✅ **동적 가격 결정**: 실제 수익 데이터를 기반으로 한 공정한 가격 책정
- ✅ **투명한 투자**: 모든 성과 데이터 공개를 통한 신뢰할 수 있는 투자 환경

---

## 🚀 빠른 시작

### Prerequisites

```bash
# Node.js 20+
node --version

# pnpm (권장)
npm install -g pnpm

# Foundry (스마트 컨트랙트)
curl -L https://foundry.paradigm.xyz | bash
```

### 설치 및 실행

```bash
# 1. 프론트엔드 (Next.js)
cd app
pnpm install
pnpm dev
# → http://localhost:3000

# 2. 백엔드 (Express.js)
cd backend
npm install
npm run dev
# → http://localhost:3001

# 3. 스마트 컨트랙트 (Foundry)
cd contracts
forge install
forge test
```

---

## 📁 프로젝트 구조

```
web3-sns/
├── app/                    # Next.js 프론트엔드
│   ├── src/app/            # 페이지 (12개)
│   ├── src/components/     # 재사용 컴포넌트 (15개)
│   └── src/lib/            # 유틸리티 & 서비스
│
├── backend/                # Express.js API 서버
│   ├── src/routes/         # API 라우트 (4개)
│   ├── prisma/             # DB 스키마 (17 테이블)
│   └── src/utils/          # 헬퍼 함수
│
├── contracts/              # Solidity 스마트 컨트랙트
│   ├── src/                # 컨트랙트 소스
│   ├── test/               # 컨트랙트 테스트
│   └── script/             # 배포 스크립트
│
└── docs/                   # 📚 프로젝트 문서
    ├── analysis/           # 코드 분석 보고서
    ├── planning/           # 프로젝트 계획 및 로드맵
    ├── business/           # 비즈니스 문서
    └── technical/          # 기술 문서
```

---

## 🛠️ 기술 스택

### Frontend
- **Framework**: Next.js 15 (App Router)
- **UI Library**: React 19
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS 4
- **Web3**: wagmi 2.16 + viem 2.37
- **Wallet**: ConnectKit 1.9

### Backend
- **Runtime**: Node.js 20
- **Framework**: Express.js 5
- **Language**: TypeScript 5
- **Database**: PostgreSQL 16
- **ORM**: Prisma 6
- **Security**: Helmet, CORS, Rate Limiting

### Blockchain
- **Smart Contracts**: Solidity 0.8.20
- **Development**: Foundry
- **Standards**: ERC-1155 (NFT), ERC-20 (PST Token)
- **Libraries**: OpenZeppelin Contracts
- **Network**: Ethereum Sepolia (Testnet)

### Infrastructure
- **Storage**: IPFS (Pinata)
- **Deployment**: Vercel (Frontend) + Railway (Backend)
- **Monitoring**: Sentry (계획 중)

---

## 🔗 배포된 컨트랙트

### Ethereum Sepolia Testnet

| 컨트랙트 | 주소 | Etherscan |
|---------|------|-----------|
| **MockUSDC** | `0x27b2F283A1d94011c0f21B63FD5535be0Dcbd83E` | [View](https://sepolia.etherscan.io/address/0x27b2F283A1d94011c0f21B63FD5535be0Dcbd83E) |
| **Web3SNSPosts** | `0x3a7a0Ab865CEe201345c2537A5a2C47961947F98` | [View](https://sepolia.etherscan.io/address/0x3a7a0Ab865CEe201345c2537A5a2C47961947F98) |

---

## 📊 프로젝트 현황

### 완성도

| 레이어 | 상태 | 완성도 | 비고 |
|--------|------|--------|------|
| **Blockchain** | ✅ 완료 | 100% | Sepolia 배포 완료 |
| **Backend** | 🟡 거의 완료 | 95% | AI 모더레이션 Mock |
| **Frontend** | 🟡 거의 완료 | 85% | UX 개선 필요 |
| **Testing** | 🔴 부족 | 15% | Contract만 테스트됨 |
| **Documentation** | ✅ 완료 | 100% | 종합 문서화 완료 |

### 주요 마일스톤

- ✅ 스마트 컨트랙트 개발 및 배포 (2025-09)
- ✅ 백엔드 API 시스템 구축 (2025-09)
- ✅ 프론트엔드 핵심 기능 구현 (2025-10)
- ✅ 프로젝트 문서화 완료 (2025-10)
- 🔄 AI 모더레이션 실제 통합 (진행 중)
- 📅 Production 배포 (2025-11)
- 📅 베타 런칭 (2025-11)

---

## 📚 문서

### 핵심 문서

#### 📋 Planning & Status
- **[프로젝트 현황](docs/planning/PROJECT_STATUS.md)** - 전체 진행 상황 및 폴더 구조
- **[개선 로드맵](docs/planning/IMPROVEMENT_ROADMAP.md)** - 8주 개선 계획 (Phase 1-3)

#### 🔍 Analysis
- **[코드 분석 보고서](docs/analysis/CODE_ANALYSIS_REPORT.md)** - 코드 품질 및 아키텍처 심층 분석

#### 💼 Business
- **[사업 계획서](docs/business/BUSINESS_PLAN.md)** - 비즈니스 모델 및 수익 구조
- **[경쟁사 분석](docs/business/COMPETITIVE_ANALYSIS.md)** - 시장 분석 및 차별화 전략
- **[특허 명세서](docs/business/PATENT_SPECIFICATION.md)** - 기술 특허 명세
- **[광고 수익 전략](docs/business/ad-revenue-strategy.md)** - 수익화 모델

#### 🛠️ Technical
- **[기술 문서](docs/technical/TECHNICAL_DOCUMENTATION.md)** - 시스템 아키텍처
- **[피드 알고리즘](docs/technical/FEED_ALGORITHM.md)** - 추천 알고리즘 설계
- **[PST 토큰 경제](docs/technical/PST_TOKEN_ECONOMICS.md)** - 토큰 이코노미
- **[알고리즘 설계](docs/technical/ALGORITHM_DESIGN.md)** - 핵심 알고리즘
- **[시스템 플로우](docs/technical/system-flow-diagram.md)** - 시스템 다이어그램
- **[실제 구현 가이드](docs/technical/실제구현가이드.md)** - AI 모더레이션 구현

---

## 🧪 테스트

### 스마트 컨트랙트 테스트

```bash
cd contracts
forge test

# 특정 테스트 실행
forge test --match-test testCreatePost

# 커버리지 확인
forge coverage
```

**현재 커버리지**: 85% (컨트랙트)

### Backend API 테스트 (계획)

```bash
cd backend
npm run test

# 특정 테스트
npm run test -- posts.test.ts
```

**목표 커버리지**: 40% (Phase 2)

---

## 🔐 보안

### 구현된 보안 패턴

- ✅ **OpenZeppelin 표준**: 검증된 스마트 컨트랙트 라이브러리
- ✅ **ReentrancyGuard**: 재진입 공격 방지
- ✅ **Pausable**: 긴급 정지 기능
- ✅ **Helmet**: HTTP 보안 헤더
- ✅ **Input Validation**: express-validator

### 개선 예정 (Phase 1)

- 🔄 지갑 서명 검증 미들웨어
- 🔄 Rate Limiting 활성화
- 🔄 CORS 정책 강화
- 🔄 Sentry 에러 추적

자세한 보안 분석: [CODE_ANALYSIS_REPORT.md](docs/analysis/CODE_ANALYSIS_REPORT.md)

---

## 🚀 배포

### 환경 변수 설정

```bash
# Frontend (.env.local)
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_PINATA_JWT=your_pinata_jwt
NEXT_PUBLIC_CONTRACT_ADDRESS=0x3a7a0...

# Backend (.env)
DATABASE_URL=postgresql://user:password@localhost:5432/web3sns
PORT=3001
OPENAI_API_KEY=sk-your-key  # AI 모더레이션
SENTRY_DSN=your-sentry-dsn  # 에러 추적
```

### 배포 명령어

```bash
# Frontend (Vercel)
cd app
pnpm build
vercel --prod

# Backend (Railway)
cd backend
npm run build
railway up

# Contracts (Sepolia)
cd contracts
forge script script/Deploy.s.sol --rpc-url $SEPOLIA_RPC_URL --broadcast
```

---

## 🤝 기여하기

현재 개인 프로젝트로 진행 중이지만, 피드백과 제안은 언제나 환영합니다!

### 개발 워크플로우

1. Feature Branch 생성
2. 변경사항 커밋
3. 테스트 통과 확인
4. Pull Request 생성

---

## 📈 로드맵

### Phase 1: 보안 & 안정성 (Week 1-2)
- 인증 시스템 구현
- AI 모더레이션 실제 통합
- Production 배포

### Phase 2: 품질 & 성능 (Week 3-4)
- 테스트 커버리지 40%
- 성능 최적화
- API 문서화

### Phase 3: 기능 고도화 (Week 5-8)
- 개인화 추천 알고리즘
- 프로필 고도화
- L2 네트워크 검토

자세한 로드맵: [IMPROVEMENT_ROADMAP.md](docs/planning/IMPROVEMENT_ROADMAP.md)

---

## 📞 연락처

- **개발자**: 최원석
- **이메일**: cws990828@gmail.com
- **GitHub**: [Repository Link]

---

## 📄 라이선스

MIT License - 자유롭게 사용, 수정, 배포 가능합니다.

---

## 🙏 감사의 글

- **OpenZeppelin**: 안전한 스마트 컨트랙트 라이브러리
- **Foundry**: 강력한 Solidity 개발 도구
- **Pinata**: 안정적인 IPFS 서비스
- **Vercel**: 빠른 프론트엔드 배포 플랫폼

---

**Web3-SNS**: 창작자와 투자자가 함께 성장하는 새로운 경제 생태계 🚀
