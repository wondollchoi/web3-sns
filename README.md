# Web3-SNS: 광고 수익 기반 소셜 콘텐츠 투자 플랫폼

Web3-SNS는 소셜미디어 게시물을 NFT로 토큰화하고 광고 수익을 소유자에게 분배하는 혁신적인 투자 플랫폼입니다. (postinvest)

## 핵심 특징

- **선택형 소유권**: 창작자가 언제든 판매 여부를 결정할 수 있는 유연한 시스템
- **광고 수익 분배**: 게시물에서 발생하는 광고 수익을 NFT 소유자가 100% 수취
- **동적 가격 결정**: 실제 수익 데이터를 기반으로 한 공정한 가격 책정
- **투명한 투자**: 모든 성과 데이터 공개를 통한 신뢰할 수 있는 투자 환경

## 프로젝트 구조

```
web3-sns/
├── contracts/              # 스마트 컨트랙트 (Solidity + Foundry)
│   ├── src/
│   │   └── Web3SNSPostsERC1155.sol    # 메인 컨트랙트
│   ├── test/               # 테스트 코드
│   └── script/             # 배포 스크립트
├── app/                    # 프론트엔드 (Next.js)
│   └── src/
│       ├── app/
│       └── components/
└── docs/                   # 문서
    ├── PATENT_SPECIFICATION.md        # 특허 명세서
    ├── BUSINESS_PLAN.md               # 사업 계획서
    ├── TECHNICAL_DOCUMENTATION.md     # 기술 문서
    └── COMPETITIVE_ANALYSIS.md        # 경쟁사 분석
```

## 기술 스택

### 블록체인
- **Solidity**: 스마트 컨트랙트 개발
- **Foundry**: 테스트 및 배포 프레임워크
- **OpenZeppelin**: 보안 라이브러리
- **ERC-1155**: NFT 표준 (가스비 최적화)

### 프론트엔드
- **Next.js**: React 기반 프레임워크
- **TypeScript**: 타입 안전성
- **wagmi**: Web3 React 훅
- **viem**: 이더리움 라이브러리

### 인프라
- **IPFS**: 탈중앙화 파일 저장
- **Ethereum**: 메인 블록체인
- **Web3.Storage**: IPFS 게이트웨이

## 시작하기

### 스마트 컨트랙트 개발

```bash
cd contracts
forge install
forge build
forge test
```

### 프론트엔드 개발

```bash
cd app
pnpm install
pnpm dev
```

## 배포된 컨트랙트

### Ethereum Sepolia Testnet
- **MockUSDC**: `0x27b2F283A1d94011c0f21B63FD5535be0Dcbd83E`
- **Web3SNSPosts**: `0x3a7a0Ab865CEe201345c2537A5a2C47961947F98`

## 개발 현황

- ✅ 스마트 컨트랙트 완성 및 테스트 통과
- ✅ Sepolia 테스트넷 배포 완료
- ✅ 특허 출원 준비 완료
- 🚧 프론트엔드 개발 진행 중
- 📋 메인넷 배포 계획 수립 중

## 라이선스

MIT License

## 연락처

- **개발자**: 최원석
- **이메일**: cws990828@gmail.com
- **GitHub**: [Repository Link]

---

**Web3-SNS**: 창작자와 투자자가 함께 성장하는 새로운 경제 생태계