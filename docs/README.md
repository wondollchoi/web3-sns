# 📚 Web3-SNS 문서 디렉토리

> **간결하고 실용적인 문서 구조**  
> 필요한 정보만 빠르게 찾을 수 있도록 3개 핵심 문서로 정리

**최종 업데이트:** 2025-10-07

---

## 🎯 빠른 시작

### 처음 방문하신다면?

```
1. PROJECT_JOURNEY.md 읽기  (과거+현재+미래)
2. 역할에 맞는 섹션으로 이동
   - 개발자 → TECHNICAL_GUIDE.md
   - 비즈니스 → business/BUSINESS_PLAN.md
```

---

## 📂 문서 구조

```
docs/
├── PROJECT_JOURNEY.md        ⭐ 핵심 문서 (과거+현재+미래 통합)
├── TECHNICAL_GUIDE.md        🛠️ 기술 가이드 (API, 스마트 컨트랙트)
├── business/                 💼 비즈니스 문서
│   ├── BUSINESS_PLAN.md      
│   ├── COMPETITIVE_ANALYSIS.md
│   ├── PATENT_SPECIFICATION.md
│   └── ad-revenue-strategy.md
└── archive/                  📦 상세 참고 문서 (보관용)
    ├── DEVELOPMENT_TIMELINE.md
    ├── CODE_ANALYSIS_REPORT.md
    ├── IMPROVEMENT_ROADMAP.md
    ├── FEED_ALGORITHM.md
    └── ...
```

---

## 📖 핵심 문서 (필독)

### 1️⃣ PROJECT_JOURNEY.md ⭐
**프로젝트의 전체 여정**

| 섹션 | 내용 | 대상 |
|------|------|------|
| **Part 1: 과거** | 해결한 12개 문제 타임라인 | 모든 개발자 |
| **Part 2: 현재** | 현재 상태 (85% 완성) | 프로젝트 매니저 |
| **Part 3: 미래** | 앞으로의 계획 (Phase 1-3) | 전체 팀 |

**왜 읽어야 하나요?**
- ✅ 실제 문제 해결 과정 학습
- ✅ 현재 상태 정확히 파악
- ✅ 다음에 할 일 명확히 이해
- ✅ 예상 문제 미리 대응

**📏 길이:** ~1,500 lines  
**⏱️ 읽는 시간:** 30분

---

### 2️⃣ TECHNICAL_GUIDE.md 🛠️
**개발자를 위한 기술 문서**

| 섹션 | 내용 |
|------|------|
| **시스템 아키텍처** | 전체 구조 다이어그램 |
| **스마트 컨트랙트** | Solidity 코드 설명 |
| **Backend API** | 모든 엔드포인트 + 예시 |
| **Frontend 구조** | 컴포넌트 + Web3 연동 |
| **데이터베이스** | Prisma 스키마 |
| **핵심 알고리즘** | 피드, 가격, 수익 분배 |

**누가 읽어야 하나요?**
- 👨‍💻 백엔드 개발자
- 🎨 프론트엔드 개발자
- ⛓️ 블록체인 개발자
- 🏗️ 시스템 아키텍트

**📏 길이:** ~800 lines  
**⏱️ 읽는 시간:** 45분

---

### 3️⃣ business/BUSINESS_PLAN.md 💼
**비즈니스 모델 및 전략**

| 섹션 | 내용 |
|------|------|
| **수익 모델** | 90-5-5 분배 구조 |
| **시장 분석** | TAM, SAM, SOM |
| **경쟁 전략** | 차별화 포인트 |
| **성장 전략** | 단계별 실행 계획 |

**관련 문서:**
- COMPETITIVE_ANALYSIS.md - 경쟁사 분석
- PATENT_SPECIFICATION.md - 특허 명세
- ad-revenue-strategy.md - 광고 수익 전략

---

## 👥 역할별 추천 문서

### 👨‍💻 개발자
```
필수:
1. PROJECT_JOURNEY.md (전체)
2. TECHNICAL_GUIDE.md (전체)

참고:
- archive/FEED_ALGORITHM.md (추천 알고리즘 상세)
- archive/실제구현가이드.md (AI 모더레이션)
```

### 📊 프로젝트 매니저
```
필수:
1. PROJECT_JOURNEY.md (Part 2, 3)
2. TECHNICAL_GUIDE.md (시스템 아키텍처)

참고:
- archive/CODE_ANALYSIS_REPORT.md (코드 품질)
- archive/IMPROVEMENT_ROADMAP.md (상세 로드맵)
```

### 💼 비즈니스 관계자
```
필수:
1. PROJECT_JOURNEY.md (Part 2, 3)
2. business/BUSINESS_PLAN.md
3. business/COMPETITIVE_ANALYSIS.md

참고:
- business/PATENT_SPECIFICATION.md
- business/ad-revenue-strategy.md
```

### 🏗️ 시스템 아키텍트
```
필수:
1. TECHNICAL_GUIDE.md (전체)
2. PROJECT_JOURNEY.md (Part 1 - 문제 해결 패턴)

참고:
- archive/ALGORITHM_DESIGN.md
- archive/system-flow-diagram.md
```

---

## 📦 Archive 폴더

**상세 참고 문서 보관소**

더 깊이 있는 정보가 필요할 때만 참고하세요:

| 문서 | 설명 |
|------|------|
| DEVELOPMENT_TIMELINE.md | 개발 타임라인 (구버전) |
| CODE_ANALYSIS_REPORT.md | 코드 품질 분석 (700 lines) |
| IMPROVEMENT_ROADMAP.md | 8주 개선 로드맵 (800 lines) |
| FEED_ALGORITHM.md | 피드 알고리즘 상세 설계 |
| PST_TOKEN_ECONOMICS.md | PST 토큰 이코노미 상세 |
| ALGORITHM_DESIGN.md | 알고리즘 설계 문서 |
| 실제구현가이드.md | AI 모더레이션 구현 가이드 |

**언제 읽나요?**
- 특정 기능 상세 설계 필요
- 알고리즘 심화 이해
- 과거 의사결정 맥락 파악

---

## 🔍 문서 검색 가이드

### 문제 해결이 필요하다면?
→ **PROJECT_JOURNEY.md - Part 1**  
실제 발생한 문제와 해결 과정 12개 수록

### API 스펙이 필요하다면?
→ **TECHNICAL_GUIDE.md - Backend API 섹션**  
모든 엔드포인트 + 요청/응답 예시

### 스마트 컨트랙트 이해가 필요하다면?
→ **TECHNICAL_GUIDE.md - 스마트 컨트랙트 섹션**  
주요 함수 설명 + Solidity 코드

### 비즈니스 모델을 설명해야 한다면?
→ **business/BUSINESS_PLAN.md**  
수익 구조, 시장 분석, 성장 전략

---

## 💡 문서 작성 철학

### 우리의 원칙
1. **간결함**: 핵심만 남기고 중복 제거
2. **실용성**: 실제로 사용되는 문서만 유지
3. **최신성**: 정기적 업데이트 (월 1회)
4. **접근성**: 3번의 클릭 내에 정보 접근

### 문서 관리
- **핵심 문서 (3개)**: 매주 업데이트
- **비즈니스 문서**: 분기별 검토
- **Archive**: 연 1회 정리

---

## 📝 변경 이력

| 날짜 | 변경 내용 | 비고 |
|------|----------|------|
| 2025-10-07 | 📦 대규모 정리 | 핵심 3개 문서로 통합 |
| | ✅ PROJECT_JOURNEY.md 생성 | 과거+현재+미래 통합 |
| | ✅ TECHNICAL_GUIDE.md 생성 | 기술 문서 통합 |
| | 🗂️ Archive 폴더 생성 | 13개 문서 보관 |
| 2025-10-05 | 📚 초기 문서화 | 20+ 문서 생성 |

---

## 🆘 도움이 필요하신가요?

### 📧 연락처
- **개발자**: 최원석
- **이메일**: cws990828@gmail.com
- **GitHub**: [Repository Link]

### 💬 이슈 리포팅
- GitHub Issues 활용
- 문서 오류/개선 제안 환영

---

## 🎯 다음 업데이트 계획

### Phase 1 완료 후 (2주 뒤)
- [ ] AI 모더레이션 실제 구현 추가
- [ ] Production 배포 가이드 추가
- [ ] 성능 최적화 팁 추가

### Phase 2 완료 후 (4주 뒤)
- [ ] 테스트 가이드 추가
- [ ] API 문서 Swagger로 전환
- [ ] 트러블슈팅 가이드 확장

---

**간결함이 힘입니다. 필요한 정보를 빠르게!** 🚀
