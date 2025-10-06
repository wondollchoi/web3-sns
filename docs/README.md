# 📚 Web3-SNS 문서 디렉토리

> **프로젝트의 모든 문서를 체계적으로 정리한 중앙 허브**

---

## 📂 문서 구조

```
docs/
├── analysis/           # 📊 코드 분석 및 품질 보고서
├── planning/           # 📋 프로젝트 계획 및 진행 상황
├── business/           # 💼 비즈니스 문서
└── technical/          # 🛠️ 기술 문서 및 설계
```

---

## 🚀 빠른 네비게이션

### 시작하기

처음 프로젝트를 접하신다면:
1. [README.md](../README.md) - 프로젝트 개요
2. [PROJECT_STATUS.md](planning/PROJECT_STATUS.md) - 현재 진행 상황
3. [TECHNICAL_DOCUMENTATION.md](technical/TECHNICAL_DOCUMENTATION.md) - 기술 아키텍처

### 개발자를 위한 문서

코드 작업을 시작하기 전에:
1. [CODE_ANALYSIS_REPORT.md](analysis/CODE_ANALYSIS_REPORT.md) - 코드 품질 분석
2. [IMPROVEMENT_ROADMAP.md](planning/IMPROVEMENT_ROADMAP.md) - 개선 계획
3. [실제구현가이드.md](technical/실제구현가이드.md) - AI 모더레이션 구현

### 비즈니스 관계자를 위한 문서

사업 계획 및 전략:
1. [BUSINESS_PLAN.md](business/BUSINESS_PLAN.md) - 사업 계획서
2. [COMPETITIVE_ANALYSIS.md](business/COMPETITIVE_ANALYSIS.md) - 경쟁사 분석
3. [ad-revenue-strategy.md](business/ad-revenue-strategy.md) - 수익화 전략

---

## 📊 Analysis (분석)

### [CODE_ANALYSIS_REPORT.md](analysis/CODE_ANALYSIS_REPORT.md)
**상세 코드 품질 및 아키텍처 분석**

- 📌 **목적**: 프로젝트 전체 코드베이스의 종합 분석
- 🎯 **대상**: 개발자, 아키텍트
- 📏 **크기**: ~700줄

**주요 내용**:
- Frontend/Backend/Contract 코드 품질 평가
- 보안 취약점 분석 (Critical Issues 4개)
- 성능 최적화 기회
- 테스트 커버리지 현황
- 기술 부채 목록

**종합 평가**: 6.3/10 (개선 필요)

---

## 📋 Planning (계획 및 현황)

### [PROJECT_STATUS.md](planning/PROJECT_STATUS.md)
**프로젝트 종합 현황 보고서**

- 📌 **목적**: 프로젝트 전체 진행 상황 및 구조 파악
- 🎯 **대상**: 모든 팀원
- 📏 **크기**: ~700줄

**주요 내용**:
- 상세 폴더 구조 (3-tier 아키텍처)
- 완료된 작업 체크리스트
- 진행 중 작업 우선순위
- 4주 워크플로우 계획
- 즉시 실행 가능한 명령어

**현재 상태**: MVP 80% 완성

---

### [IMPROVEMENT_ROADMAP.md](planning/IMPROVEMENT_ROADMAP.md)
**8주 개선 로드맵**

- 📌 **목적**: 단계별 개선 계획 및 실행 가이드
- 🎯 **대상**: 개발자, 프로젝트 매니저
- 📏 **크기**: ~800줄

**Phase 구성**:

#### Phase 1 (Week 1-2): 보안 & 안정성 🔴
- 지갑 서명 인증 시스템
- Rate Limiting 활성화
- AI 모더레이션 실제 통합
- Production 배포

#### Phase 2 (Week 3-4): 품질 & 성능 🟡
- 테스트 커버리지 40%
- 번들 크기 최적화
- DB 쿼리 최적화
- API 문서화

#### Phase 3 (Week 5-8): 기능 고도화 🟢
- 개인화 추천 알고리즘
- 프로필 고도화
- L2 네트워크 검토

**예상 총 작업 시간**: 260시간

---

## 💼 Business (비즈니스)

### [BUSINESS_PLAN.md](business/BUSINESS_PLAN.md)
**사업 계획서**

- 시장 분석
- 비즈니스 모델
- 수익 구조 (90-5-5 분배)
- 성장 전략

---

### [COMPETITIVE_ANALYSIS.md](business/COMPETITIVE_ANALYSIS.md)
**경쟁사 분석**

- 시장 현황
- 주요 경쟁자
- 차별화 전략
- 시장 기회

---

### [PATENT_SPECIFICATION.md](business/PATENT_SPECIFICATION.md)
**특허 명세서**

- 기술 특허 명세
- 핵심 혁신 요소
- 법적 보호 범위

---

### [ad-revenue-strategy.md](business/ad-revenue-strategy.md)
**광고 수익 전략**

- 광고 수익 모델
- 분배 메커니즘
- 수익 최적화 전략

---

## 🛠️ Technical (기술)

### [TECHNICAL_DOCUMENTATION.md](technical/TECHNICAL_DOCUMENTATION.md)
**기술 문서**

- 시스템 아키텍처
- 기술 스택
- API 설계
- 데이터베이스 스키마

---

### [FEED_ALGORITHM.md](technical/FEED_ALGORITHM.md)
**피드 알고리즘 설계**

- 추천 알고리즘 로직
- 트렌딩 계산 방식
- 개인화 전략
- 성능 최적화

---

### [PST_TOKEN_ECONOMICS.md](technical/PST_TOKEN_ECONOMICS.md)
**PST 토큰 경제학**

- 토큰 이코노미 설계
- 90-5-5 분배 모델
- 인센티브 구조
- 토큰 유틸리티

---

### [ALGORITHM_DESIGN.md](technical/ALGORITHM_DESIGN.md)
**알고리즘 설계**

- 핵심 알고리즘 구현
- 최적화 전략
- 복잡도 분석

---

### [system-flow-diagram.md](technical/system-flow-diagram.md)
**시스템 플로우 다이어그램**

- 시스템 흐름도
- 사용자 플로우
- 데이터 플로우
- 트랜잭션 플로우

---

### [실제구현가이드.md](technical/실제구현가이드.md)
**AI 모더레이션 실제 구현 가이드**

- OpenAI API 통합
- Google Vision API 설정
- 비용 최적화 전략
- Production 보안 설정
- 단계별 구현 가이드

---

## 🔍 문서 사용 가이드

### 역할별 추천 문서

#### 👨‍💻 개발자
```
1. README.md
2. PROJECT_STATUS.md
3. CODE_ANALYSIS_REPORT.md
4. IMPROVEMENT_ROADMAP.md
5. TECHNICAL_DOCUMENTATION.md
6. 실제구현가이드.md
```

#### 🏗️ 아키텍트
```
1. CODE_ANALYSIS_REPORT.md
2. TECHNICAL_DOCUMENTATION.md
3. ALGORITHM_DESIGN.md
4. system-flow-diagram.md
```

#### 💼 비즈니스 관계자
```
1. README.md
2. BUSINESS_PLAN.md
3. COMPETITIVE_ANALYSIS.md
4. ad-revenue-strategy.md
```

#### 📊 프로젝트 매니저
```
1. PROJECT_STATUS.md
2. IMPROVEMENT_ROADMAP.md
3. CODE_ANALYSIS_REPORT.md
```

---

## 📝 문서 업데이트 이력

| 날짜 | 문서 | 변경 내용 |
|------|------|----------|
| 2025-10-05 | 전체 | 문서 구조 재정비 및 정리 |
| 2025-10-05 | CODE_ANALYSIS_REPORT.md | 최초 작성 |
| 2025-10-05 | IMPROVEMENT_ROADMAP.md | 최초 작성 |
| 2025-10-05 | PROJECT_STATUS.md | 최초 작성 |

---

## 🆘 도움이 필요하신가요?

- 📧 **이메일**: cws990828@gmail.com
- 📚 **GitHub**: [Repository Link]
- 💬 **이슈**: GitHub Issues 섹션 활용

---

**Last Updated**: 2025년 10월 5일
