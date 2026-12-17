# 라움스톡 (Raumstock)

아이와 함께 실제 과거 시장 데이터로 투자를 게임처럼 배우는 앱 — 컨셉 프로토타입 단계

- 컨셉: [docs/CONCEPT.md](docs/CONCEPT.md)
- 전체 기획서: [docs/PLANNING.md](docs/PLANNING.md)
- 우리 집 가게 놀이 가이드: [docs/SHOP_GAME.md](docs/SHOP_GAME.md)
- 아침 10분 시황판 가이드: [docs/DAILY_BRIEF.md](docs/DAILY_BRIEF.md)
- 큰 움직임, 이유 읽는 법 가이드: [docs/NEWS_WHY.md](docs/NEWS_WHY.md)
- 아트 & 출시 계획: [docs/ART_AND_RELEASE.md](docs/ART_AND_RELEASE.md)
- 프로토타입: `node scripts/serve.mjs` 후 http://localhost:5179 (VS Code에서는 F5 → "Prototype (Chrome)")
  - `index.html` — 투자 아카데미: 스토리 챕터 1~7장 + 증권앱(MTS) 화면, 실제 2020년 일별 가격
  - `kid.html` — 🧒 꼬마 탐험가(7~9세): 그림 영상 3편(주식이 뭐야? · 값은 왜 바뀔까? · 어른들은 이렇게 사요) + 🏫 투자 학교 8편(이익 · 재무제표 · 차트 · 시가총액/PER · 금리 · 환율 · 물가 · 투자 습관, 편마다 퀴즈) + 🔐 어른도 잘 모르는 투자 비밀 8편(호가·시장가/지정가 · 수수료·세금 · 반 토막 · 복리 · 적립식 · 액면분할·상장 · 마음의 함정 · 시장 규칙·지수) + 📖 투자 말 사전 43개 + 🔍 겪어 보기 5개(가게 실력과 값표 · 싼 걸까 비싼 걸까 · 개별 주식과 S&P 500 · 언제 팔까 · 10년의 기다림, 맞히기 보상 없음). 겪어 보기는 🧒 아이 버전(`lab-easy.js`, 3~4화면, 손으로 해 보기)과 🧑 어른 버전(`lab-full.js`, 용어 풀이 · 숫자 · 흔한 오해)으로 나뉘고 공통 틀은 `kid-lab.js`. 홈은 '다음에 할 것' 하나를 안내하고(여행 뒤에는 관련 영상 바로 다음에 겪어 보기), 목록은 접어 두며, 보던 영상 · 체험 · 여행은 이어서 할 수 있음 + 동전 10개로 떠나는 2020년 여행 6구간(실제 일별 가격). 소리 읽기(`speak.js`)는 지금 꺼 둠(`ENABLED = false`, 녹음이 일부뿐이라). 켜면 Gemini TTS로 미리 녹음한 `prototype/voice/*.mp3`만 틀고, 녹음이 없는 문장은 소리 없이 글만 보여 줌(브라우저 기계음은 섞지 않음)(스토리 모드의 🔊 버튼도 같음). 녹음은 `npm install --prefix .cache/voice-tools @breezystack/lamejs` 후 `node scripts/gen-kid-voice.mjs` (아직 녹음이 없는 문장만 만듦. 여러 문장을 묶어 녹음한 뒤 `voice-split.mjs`가 모든 쉼에서 조각내고, `voice-check.mjs`가 조각을 하나씩 받아써서 문장에 맞춘 다음, 저장할 클립을 다시 받아써서 대본과 다르거나 너무 긴 것은 버림. 여러 클립을 한 번에 받아쓰면 순서가 어긋나므로 반드시 하나씩. 읽기 말투는 본문에 쓰면 그대로 읽어 버려서 Interactions API의 `speech_metadata.style`로 지정. 무료 한도는 TTS 모델당 하루 10번 호출이라 멈추면 나중에 이어서). 🤝 같이 겨루기(`kid-vs.js`): 여행을 끝내면 컴퓨터 친구 셋(`rival.js`), 가까이 있는 친구와 순위 없이 나란히 비교. 친구와는 서버 없이 결과 QR·글자를 주고받음. 스토리 모드는 함께 하기 → 컴퓨터와 대결. Gemini 그림으로 바꾸는 방법: [docs/KID_IMAGES.md](docs/KID_IMAGES.md)
  - 앱을 켜면 로고 화면이 잠깐 나온 뒤(누르면 바로 넘어감, 같은 탭에서는 한 번만) 시작 화면(스플래시)은 세 묶음: 하던 스토리가 있으면 맨 위 ▶ 이어서 하기, 처음이면 큰 두 개(🧒 아이와 함께 = 꼬마 탐험가 · 📖 어른 혼자 배우기 = 스토리 1장), 익숙해지면 작은 칸(역사 속 장 = 스테이지 · 랜덤 도전 · 연습 문제 = 실전 훈련), 여럿이 함께(교실 모드 · 친구와 겨루기)
  - `stage.js` — 스테이지: ⏳ 타임머신 실제 14개(1987 블랙 먼데이 ~ 2023 AI 랠리, 한국 동학개미 포함) + 가상 7개(시나리오 엔진), 랜덤(실제 구간 무작위 + 연도 맞히기 / 가상 시나리오 무작위)
  - `shop.html` — 🏪 우리 집 가게 놀이: 폰 한 대를 가운데 두고 하는 가족 놀이(빵집 조각 팔기 → 사장의 결정 · 사건 · 배당 · 장터 · 이유 말하기, 4년). 규칙은 [docs/SHOP_GAME.md](docs/SHOP_GAME.md)
  - `brief.html` — 아침 10분 시황판: 지수·환율·금리·유가·공포지수의 마지막 값과 평소 대비 크기, 내 생각 기록. 값은 `api/brief.mjs`가 받아 옴
  - `newsday.html` — 큰 움직임, 이유 읽는 법: 지난 사례 네 개와 이유 카드. AI 해설 없이 사람이 쓴 글, 카드는 이 기기에만 저장
  - `company.html` — 회사 뜯어보기: 10개 회사의 버는 법·매출·순이익·빚·값과 내 생각 기록. 재무 숫자는 `node scripts/fetch-companies.mjs`로 갱신, 주가는 `api/price.mjs`. 가이드: `docs/COMPANY.md`
  - `check.html` — 사기 전 5분 점검: 주문 전에 여덟 가지 질문에 답해 점검 카드로 남김(판정 없이 '더 알아볼 것'만). 가이드: `docs/PRE_BUY_CHECK.md`
  - `drop.html` — 얼마나 떨어져도 버틸까?: 진짜 가격을 한 구간씩 넘기며 내 흔들림 지점 알아보기(연도·이름은 끝에 공개). 결과는 `risk.js`로 저장되어 점검표가 읽음. 아이디어 목록: `docs/FEATURE_IDEAS.md`
  - `mirror.html` — 내 투자 버릇 거울: 하락 체험·점검 카드 기록을 모아 버릇을 비추고 '스스로에게 물어볼 것'만 보여 줌(판정 없음). 가이드: `docs/HABIT_MIRROR.md`
  - `diary.html` — 투자 일기: 산 이유를 적고 사흘 뒤 "그때 이유가 지금도 맞나요?"에 답함(버릇 거울이 일기도 함께 읽음). 아이 버전은 `kid-diary.js`(한 줄 그림일기). 가이드: `docs/DIARY.md`
  - `spot.html` — '무조건 오른대요' 감별 연습: 지어낸 글 10개에서 위험 신호 문장을 눌러 찾고 이유 확인(괜찮은 글도 섞음). 가이드: `docs/SPOT_SURE_UP.md`
  - `words.html` · `glossary.js` — 어른용 투자 말 사전(49개)과, 도구 화면 속 낱말에 점선을 긋고 누르면 한 줄 풀이를 보여 주는 스크립트. 가이드: `docs/GLOSSARY.md`
  - `apptour.html` — 증권 앱 화면 투어: 가짜 돈 2,000만 원과 지어낸 종목으로 종목 화면 · 호가창 · 주문(지정가/시장가) · 내 계좌 · 흔한 실수를 눌러 보며 익힘. 가이드: `docs/APP_TOUR.md`. 아이 버전은 `kid-tour.js`(가이드 `docs/KID_TOUR.md`). 사기 전 점검의 아이 버전은 `kid-think.js`(`docs/KID_THINK.md`)
  - `kid-heart.js` — 꼬마 탐험가 '마음 놀이'(첫 화면에서 열기): 친구 말 8개로 '조심 · 괜찮아' 고르기 + 마음 동전 놀이(지어낸 이야기). 가이드: `docs/KID_HEART.md`
  - `train.js` — 실전 훈련: 진실과 오해, 차트 읽기, 선택의 순간
  - `free.html` — 8장 자유 투자: 주 단위 1년, ETF·채권·금·원유, 자산배분, 시장의 4계절, 신용
- 배포: https://raumstock.vercel.app (Vercel poc 팀 `raumstock` 프로젝트, 이 브랜치에 푸시하면 자동 배포)
- 데이터: `data/raw/` (출처는 [data/SOURCES.md](data/SOURCES.md)). `node scripts/build-data.mjs` → `prototype/data.js`(주간), `node scripts/build-daily.mjs` → `prototype/daily.js`(일별). 역사 스테이지 데이터는 `node scripts/fetch-stages.mjs` → `prototype/stages-real.js`, 10년 데이터(긴 기다림 체험)는 `node scripts/fetch-long.mjs` → `prototype/long-real.js`
- 3D 일러스트: `prototype/art3d.js`(three.js). 챕터 표지는 `node scripts/render-covers.mjs`로 다시 렌더링 → `prototype/img/cover-*.webp` (Microsoft Edge 필요). 홈의 마켓 시티는 실시간 3D
