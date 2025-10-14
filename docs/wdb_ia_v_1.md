# WDB IA v1.0 (Phase 1 MVP)

**Scope**: Phase 1 (3개월) MVP 기준으로 앱/웹 공통 IA를 정의. *토큰/온체인 파트는 Phase 2로 제외*.

---

## 0) 탑레벨 내비게이션 (모바일 퍼스트)

- **Bottom Tabs (고정)**: 홈(릴스) / 검색 / 업로드 / 상점 / 프로필
- **Top Bar(컨텍스트별)**: 로고(홈), 알림, DM, 배틀 배지, 필터/정렬
- **전역 오버레이**: 로그인 모달, 포인트 지갑 모달, 공유 시트, 신고 시트
- **딥링크**: `/p/:postId`, `/u/:handle`, `/battle/:id`, `/market/:postId`

---

## 1) 온보딩 & 인증

### 1.1 소개/온보딩

- 화면: 슬라이드 3장(플랫폼 철학, Weekly Battle, 50-50 모델)
- 액션: 로그인/회원가입, 게스트 브라우징(읽기 전용)
- 링크: 이용약관, 커뮤니티 가이드(도용 금지 정책 명시), 개인정보처리방침

### 1.2 로그인

- 수단: 지갑 연결(Phase 2), 이메일/소셜(Phase 1 권장), Apple/Google
- 상태: 성공 → 홈, 실패 → 오류 토스트/리트라이

### 1.3 회원가입

- 필수: 닉네임, @핸들, 이메일(연락/출금용), 선호 장르(최대 3)
- 선택: 자기소개, 프로필 이미지
- 정책 동의: 이용약관/개인정보/커뮤니티 가이드

---

## 2) 홈(릴스) — `/`

### 2.1 피드 탭 구성

- **For You(개인화)**: 팔로잉/좋아요/체류시간/장르/오디오 기반 추천
- **Weekly Battle**: 진행 중 배틀 참가작 랜덤+보정(규칙: 상위 노출 편향 방지)
- **인기**: 글로벌 인기(조회/좋아요/댓글/공유/수익/거래가 가중치)

### 2.2 릴스 카드(ModernPostCard)

- 좌하단: 크리에이터, 곡 정보, 팔로우 버튼, 캡션(더보기)
- 우측 스택: 좋아요 / 댓글 / 상점(거래) / 공유 / 더보기(저장, 관심없음, 신고)
- 하단 배지: 장르, 배틀참가, ‘판매중’, ‘소유자’ 표기
- 제스처: 위/아래 스와이프(다음/이전), 더블탭 좋아요

### 2.3 상태/예외

- 빈 피드: 온보딩 태스크(팔로우 추천, 장르 선택)
- 콘텐츠 제한: 신고·도용 의심 라벨, 모더레이션 큐

---

## 3) 검색 — `/search`

### 3.1 기본 뷰

- 상단: 검색바(자동완성) — `#` 태그, `@` 사용자, 오디오, 장르, 장소
- 그리드(3열): 추천 릴스 96개(개인화/신규/인기 믹스)
- 최근 검색/삭제

### 3.2 결과 탭

- **추천**(혼합) / **계정** / **오디오** / **태그** / **장소**
- 필터: 기간(24h/7d/30d), 장르, 배틀참가 여부

---

## 4) 업로드 — `/upload`

### 4.1 소스 선택

- 촬영(카메라) / 라이브러리 업로드 / 드래그&드롭(웹)

### 4.2 편집(Phase 1 최소)

- 트림/자르기, 커버 프레임 선택
- **음악**: phase1 은 현장 녹음만 허용으로 , phase2 부터 음원 라이브러리 + BGM 편집으로 확장

### 4.3 메타데이터

- 제목, 캡션, 해시태그, **장르(필수)**, 위치(옵션), 오디오 선택
- 배틀 참가 토글(+ 참가 규칙 확인)

### 4.4 판매 설정(선택)

- 50-50 모델 고정, ‘투자자 지분 50% 판매’ 토글
- 초기 판매가(포인트), 즉시 판매/리스트만

### 4.5 제출 흐름

- 업로드 → IPFS 핀 → 썸네일 생성 → 게시 요청
- 검수(저작권·커뮤니티 가이드 위반 자동감지) 대기 상태 표시

---

## 5) 상점(Market) — `/market`

### 5.1 상점 홈

- 정렬: 일일수익순 / 총수익 / 최신 / 가격 / 거래량
- 토글: 판매중만 보기, 배틀참가작만 보기
- 카드: 썸네일, 만든이/소유자, 일/월 수익, 현재가, ‘판매중’ 배지

### 5.2 상품 상세 — `/market/:postId`

- 헤더: 만든이, 현 소유자, 팔로우/DM
- 본문: 영상, 캡션, 장르, 오디오, 배틀 배지
- **지표**: 조회/좋아요/댓글/공유, 일일·월간 수익 그래프, 가격 히스토리
- **행동**: 구매, 관심등록, 공유, 신고
- **탭**: 수익 내역 / 거래 이력 / 코멘트

---

## 6) 프로필 — `/u/:handle`

### 6.1 상단

- 아바타, 닉네임, @핸들, 소개, 링크
- 카운트: 게시물/팔로워/팔로잉
- 액션: 팔로우/메시지/…(차단/신고)

### 6.2 탭

- **릴스**(본인이 올린)
- **소유중**(투자 보유 영상)
- **보관됨**(비공개) — Phase 1.5
- **수익**(본인에게만): 총/월간 수익, 게시물별 수익, 출금

### 6.3 설정 — `/settings`

- 프로필 편집, 보안(2FA), 알림, 개인정보, 광고 설정, 계정 비활성화/삭제

---

## 7) Weekly Battle — `/battle`

### 7.1 리스트

- 진행중/예정/투표중/완료 탭, 카드: 주제/기간/참가수/상금(포인트)

### 7.2 상세 — `/battle/:id`

- 상단: 타이틀, 주제 설명, 일정(업로드/투표/발표), 규칙
- 참가 섹션: ‘내 영상으로 참가’(업로드 연결)
- 그리드: 참가작 — 정렬(인기/최신/투표수)
- 투표: 계정당 1표(중복 방지), 인증 필요(봇 방지 캡차)
- 결과 탭: 순위표, 우승자 배지, 상금 분배 로그

---

## 8) 알림 & 메시지

### 8.1 알림 — `/notifications`

- 유형: 좋아요/댓글/팔로우/구매/판매/배틀/수익/정책
- 액션: 모두 읽음, 설정에서 토글

### 8.2 DM — `/inbox`

- 1:1 대화(Phase 1 최소), 신고/차단, 미디어 첨부 X(Phase 1), 게시물 공유

---

## 9) 지갑 & 포인트 — `/wallet`

- 대시보드: 보유 포인트, 적립/사용 히스토리, 월간 수유
- 액션: 충전(카드/간편결제; PG 연동), 출금 요청(7일 대기, KYC)
- 보안: 비정상 활동 알림, 출금 잠금(쿨다운)

---

## 10) 신고/모더레이션

- 신고 시트: 사유(도용/저작권/혐오/스팸 등), 증빙 첨부
- 자동탐지: 동일/유사 콘텐츠 해시
- 제재: 게시물 숨김/압수(플랫폼 임시 보관) → 소유권 분쟁 해결 플로우
- 가이드: 도용 적발 시 게시물은 WDB 보관, 원저작자 확인 시 소유권 이전

---

## 11) 관리자(Admin) — `/admin`

- 대시보드: 신규 업로드 큐, 신고 큐, 배틀 운영, 정산/출금, 사용자 제재
- 배틀 툴: 생성/일정/상금/결과 확정, 외부 노출 배너
- 마켓 툴: 가격 이상치 탐지, 시세 그래프 튜닝 룰, 리스트 일괄 해제
- 규정: Takedown 프로토콜(증빙 수집, 이의제기, 결과 통지)

---

## 12) 주요 사용자 플로우 (Phase 1)

1. **업로드→배틀참가**: 업로드(메타/장르) → 배틀 토글 → 검수 → 배틀리스트 노출
2. **구매**: 상점→상세→구매(포인트 차감) → 소유권 업데이트 → 수익 배분 대상 갱신
3. **투표**: 배틀 상세→참가작→투표(1표) → 성공 토스트 → 중복 방지 기록
4. **수익 분배(CRON)**: 일별 집계→포인트 분배(창작50/소유45/플랫폼5)→지갑 반영
5. **출금**: 지갑→출금 요청→KYC/대기(7일)→관리자 처리→완료/거절(사유)

---

## 13) 데이터 모델(요약)

- `users(id, handle, name, bio, avatar, styles[], wins, total_earnings, created_at)`
- `posts(id, user_id, media_url, cover_url, caption, genres[], audio_id, metrics{views,likes,comments,shares,avg_watch}, flags{battle_id?, for_sale?}, created_at)`
- `daily_ad_revenue(id, post_id, date, views, likes, comments, shares, avg_watch_time, calculated_points, distributed)`
- `post_ownership(id, post_id, creator_address, owner_address, purchase_price, current_value, total_earned, for_sale, sale_price, updated_at)`
- `post_transactions(id, post_id, from, to, type, price, platform_fee, creator_royalty, ts)`
- `user_wallet(address, points_balance, earned_total, spent_total, withdrawn_total, updated_at)`
- `withdrawal_requests(id, address, amount, bank_info_enc, status, requested_at, processed_at, reason)`
- `battles(id, title, theme, description, start_date, end_date, voting_end_date, status, created_by)`
- `battle_participants(id, battle_id, post_id, user_address, votes_count, rank, prize_points, created_at)`
- `battle_votes(id, battle_id, post_id, voter_address, voted_at)`

---

## 14) API 맵핑 (대표)

- Revenue: `POST /api/revenue/calculate-daily` · `GET /api/revenue/user/:addr` · `GET /api/revenue/post/:id`
- Market: `POST /api/marketplace/list` · `POST /api/marketplace/buy/:postId` · `GET /api/marketplace/listings`
- Wallet: `GET /api/wallet/:addr` · `POST /api/wallet/withdraw` · `GET /api/wallet/transactions`
- Battles: `POST /api/battles/create` · `GET /api/battles/active` · `POST /api/battles/:id/participate` · `POST /api/battles/:id/vote` · `GET /api/battles/:id/results`
- Posts: `GET/POST /api/posts` · `POST /api/posts/:id/like` · `POST /api/posts/:id/comment`
- Users: `GET /api/users/:handle` · `POST /api/users/:id/follow`

---

## 15) 권한/가시성 매트릭스(요약)

| 리소스      | 게스트 | 로그인유저 | 크리에이터(자기 리소스) | 관리자   |
| -------- | --- | ----- | ------------- | ----- |
| 피드/검색 보기 | O   | O     | O             | O     |
| 업로드      | -   | O     | O             | O     |
| 판매 등록/구매 | -   | O     | O             | O     |
| 투표       | -   | O     | O             | O     |
| 수익/지갑 보기 | -   | O(본인) | O(본인)         | O(전체) |
| 신고 처리    | -   | 신고만   | 신고만           | 처리/제재 |

---

## 16) 빈 상태/오류 메시지 가이드

- 빈 피드: “관심 장르를 선택하면 더 좋은 추천을 드려요.”(선택 CTA)
- 업로드 실패: 네트워크/형식/길이 제한 안내 + 재시도
- 구매 실패: 잔액 부족(충전 CTA), 판매 종료, 가격 변경
- 투표 제한: “이번 배틀은 1계정 1표입니다.”

---

## 17) 컴포넌트 인벤토리(Phase 1)

- MediaPlayer(Reel) / ActionStack / CaptionFold / ProfileChip / GenreBadge / BattleBadge
- PricePill / YieldSparkline / RevenueChart / ROIChip
- MarketCard / MarketFilterBar / BuySheet / ListForSaleModal
- UploadWizard(Steps) / TrimControl / CoverPicker / GenreSelect / BattleToggle
- WalletSheet / TxnList / WithdrawForm
- BattleCard / BattleGrid / VoteButton / LeaderboardTable
- ReportSheet / ConfirmDialog / Toast

---

## 18) 분석/로그(필수 이벤트)

- `view_post`, `like_post`, `comment_post`, `share_post`
- `enter_market`, `view_market_item`, `click_buy`, `complete_purchase`
- `upload_start`, `upload_complete`, `set_for_sale`
- `battle_enter`, `battle_vote`, `battle_submit`
- `wallet_open`, `withdraw_request`
- 모든 이벤트에 `post_id`, `user_id`, `battle_id`, `referrer`, `surface` 포함

---

## 19) 보안/정책 포인트(Phase 1)

- 저작권/도용: 중복 해시·길이·FPS·오디오 지문(간이)로 리스크 스코어
- 음악: phase1 은 현장 녹음만 허용으로 , phase2 부터 음원 라이브러리 + BGM 편집으로 확장
- 출금: KYC 필요(신분증 OCR + 수기확인), 7일 대기, 리스크 플래그 시 수동 심사
- 개인정보: 최소 수집, 삭제권/데이터 이동권(다운로드) 지원

---

## 20) 로드맵 라벨링

- **MVP(Must)**: 홈/검색/업로드(트림)/상점(구매)/프로필/배틀(투표)/포인트 분배/출금요청(수동)
- **NH(Nice-to-Have)**: DM, 커버 고급편집, 보관함, 상점 그래프, 장소 검색
- **P2**: 온체인/NFT/토큰/스테이킹/거버넌스

---

## 21) 내 의견(핵심 제안)

1. **포인트=KRW 1:1 고정**을 유지하되, 대외 커뮤니케이션에서 *투자/수익* 수사 배제. ‘후원+파트너십’ 내러티브로 전환.
2. **Weekly Battle는 ‘공정성’이 생명** → 노출 보정, 계정당 1표, 봇/다계정 방지. 베타 기간엔 *심사위원 30% + 커뮤니티 70%* 혼합도 고려.
3. **상점 지표는 과감히 최소화**: 초기에 `현재가·일일수익·최근 거래`만. 과도한 숫자는 투기 UX를 자극해 정책 리스크.
4. **음원 리스크 최소화**: phase1 은 현장 녹음만 허용으로 , phase2 부터 음원 라이브러리 + BGM 편집으로 확장
5. \*\*출금은 ‘묶음 배치’\*\*로 주 2회 처리(운영비 절감, 이상치 탐지 용이).
6. **초기 해킹·사기 예방**: 구매/출금에 지연(쿨다운 24\~72h) 기본값.
7. **실험 가능한 KPI**: 배틀참가 전환률, 배틀→상점 이동률, 상점 상세→구매 전환률, 7일 리텐션.

---

## 22) 화면 라우팅(Next.js App Router 예시)

```
/app
  /(public)
    /             → 홈(Reels)
    /search       → 검색
    /market       → 상점 리스트
    /market/[id]  → 상품 상세
    /battle       → 배틀 리스트
    /battle/[id]  → 배틀 상세
    /u/[handle]   → 프로필
    /p/[id]       → 게시물 상세(웹 공유용)
  /(auth)
    /login        → 로그인
    /signup       → 회원가입
  /(protected)
    /upload       → 업로드 위저드
    /wallet       → 지갑/포인트
    /settings     → 설정
  /(admin)
    /admin        → 대시보드
```

---

## 23) 체크리스트(빌드 순서)

-

---

> 본 IA는 Phase 1 출시를 위한 최소 기능과 정책 중심으로 설계되었습니다. Phase 2(온체인/토큰)는 별도 IA로 분리 권장.
