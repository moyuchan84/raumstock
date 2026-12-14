// '무조건 오른대요' 감별 연습 — 단톡방 · 유튜브 · 리딩방 · 문자 같은 글에서 "위험 신호가 되는 문장"을 직접 눌러 찾아보고, 정답과 이유를 확인해요.
// 글은 모두 지어낸 예시예요. 실제 사람 · 회사와 관계없고, 일부러 '괜찮은 글'도 섞어 두었어요. 설명은 docs/SPOT_SURE_UP.md
(() => {
  const $ = (q) => document.querySelector(q);
  const KEY = "raum.spot.v1";
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const write = (v) => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch {} };

  // 위험 신호 아홉 가지: 이름 · 왜 위험한가 · 대신 물어볼 것
  const SIG = {
    sure: ["확실해요 · 무조건이에요", "내일 값은 아무도 몰라요. '확실하다'는 근거가 아니라 포장이에요. 진짜 전문가는 '가능성'과 '틀릴 경우'를 같이 말해요.", "틀리면 누가, 얼마를 책임지나요?"],
    promise: ["높은 수익을 숫자로 약속해요", "'월 30%', '하루 1%씩'은 숫자가 크지 않아 보여도 복리로 계산하면 1년에 수십 배가 돼요. 세계의 투자 전문가도 못 하는 일이에요. 약속하는 쪽이 의심 대상이에요.", "이 수익률을 5년 동안 낸 공개 기록이 있나요?"],
    rush: ["지금 아니면 안 된다고 재촉해요", "생각할 시간을 빼앗는 건 속이는 쪽의 가장 흔한 방법이에요. 좋은 기회는 하루 뒤에도 남아 있어요.", "하루 생각하고 와도 같은 조건인가요?"],
    proof: ["수익 인증 · 후기를 앞세워요", "수익 캡처 한 장은 만들기 쉽고, 손실 본 사람은 글을 올리지 않아요. 잘된 것만 보이는 건 착시예요.", "손해 본 사람의 계좌도 보여 줄 수 있나요?"],
    secret: ["비밀 · 내부 정보라고 해요", "진짜 내부 정보로 거래하면 법에 걸릴 수 있고, 나한테까지 온 정보는 이미 다 퍼진 뒤예요.", "이 정보는 어디에서 나왔고, 공개된 자료로 확인할 수 있나요?"],
    pay: ["돈부터 내라고 해요", "입장료 · 유료방 · 수수료 선입금 · 대신 투자해 주는 계좌가 대표적이에요. 돈을 낸 뒤 연락이 끊기는 일이 많아요.", "돈 내기 전에 금융감독원 '파인'에서 정식 등록 업체인지 확인했나요?"],
    crowd: ["다들 한다고 해요", "'다들 샀다'는 말은 이미 값이 오른 뒤일 수 있어요. 내가 이해하고 산 게 아니라 남이 샀다는 이유로 사면 흔들릴 때 버티기 어려워요.", "다들 사는 것과 내가 이해한 것은 같은가요?"],
    auth: ["권위를 빌려 와요 (전직 · 유명인 · 아는 사람)", "직함과 경력은 확인하기 어렵고 가짜로 꾸미기 쉬워요. 이름값이 아니라 근거가 있어야 해요.", "이 사람이 공식 등록된 투자 전문가인지 확인할 수 있나요?"],
    norisk: ["위험 이야기는 빼고 좋은 점만 말해요", "'걱정 없다', '리스크 제로'는 거짓이에요. 투자에서 위험이 없는 곳은 없어요.", "가장 나쁜 경우에는 얼마나 잃나요?"],
  };

  // 글: parts = 한 문장씩. s = 위험 신호 종류, null이면 괜찮은 문장. n = 괜찮은 문장에 대한 한마디(선택)
  const MSG = [
    { id: "chat1", src: "주식 단톡방", parts: [
      { t: "여러분, ㅇㅇ바이오 내일 상한가 갑니다.", s: "sure" },
      { t: "제가 아는 분이 임상 결과를 먼저 들었어요. 비밀이라 여기서만 말해요.", s: "secret" },
      { t: "지금 안 사면 아침에 못 삽니다. 10분 안에 들어오세요!", s: "rush" } ] },
    { id: "news1", src: "뉴스 기사", parts: [
      { t: "ㅇㅇ전자는 3분기 영업이익이 전년 같은 기간보다 12% 줄었다고 발표했다.", s: null, n: "숫자와 기간이 분명하고, 좋지 않은 소식도 그대로 전해요." },
      { t: "회사는 반도체 가격 하락을 이유로 들었다.", s: null, n: "이유를 말하고 있고, 확인할 수 있는 내용이에요." },
      { t: "다음 분기 전망에 대해서는 '불확실하다'고 밝혔다.", s: null, n: "모른다는 것을 인정하는 말은 오히려 믿을 만한 신호예요." } ],
      ok: "사실 · 숫자 · 불확실하다는 말이 함께 있으면 걱정하지 않아도 돼요. 이런 글이 '괜찮은 글'의 모양이에요." },
    { id: "yt1", src: "유튜브 제목과 설명", parts: [
      { t: "【긴급】 이 종목 안 사면 평생 후회합니다.", s: "rush" },
      { t: "월 30% 수익, 이렇게 벌었습니다. (인증 캡처 포함)", s: "promise" },
      { t: "구독자 3만 명이 이미 수익을 냈습니다.", s: "crowd" } ] },
    { id: "dm1", src: "오랜만에 온 지인의 메시지", parts: [
      { t: "오랜만이야! 요즘 잘 지내?", s: null, n: "그냥 안부 인사예요. 하지만 계정이 도용된 경우도 있으니 뒤에 오는 말을 봐야 해요." },
      { t: "나 요즘 재테크로 한 달에 200만 원씩 벌어.", s: "proof" },
      { t: "너한테만 알려 주는 건데, 처음엔 50만 원만 넣어 봐. 원금 보장돼.", s: "sure" },
      { t: "링크로 들어가서 이 앱에 입금하면 돼.", s: "pay" } ],
      ok: "지인의 말투여도 계정이 도용됐을 수 있어요. 돈 이야기가 나오면 전화로 직접 확인해 보세요." },
    { id: "lead1", src: "리딩방 초대 글", parts: [
      { t: "무료 체험방 오픈! 전직 대형 증권사 애널리스트가 직접 운영합니다.", s: "auth" },
      { t: "VIP방은 월 99만 원, 수익이 없으면 전액 환불해 드립니다.", s: "pay" },
      { t: "선착순 5명, 오늘 밤 마감이에요.", s: "rush" } ] },
    { id: "alert1", src: "증권 앱 알림", parts: [
      { t: "보유하신 ㅇㅇ종목이 오늘 5% 하락했어요.", s: null, n: "사실만 알려 주는 문장이에요." },
      { t: "내가 정해 둔 알림 기준(−5%)에 닿아 알려 드려요.", s: null, n: "내가 정한 기준을 알려 주는 것뿐, 사라 · 팔라는 말이 없어요." } ],
      ok: "알림은 '알려 주기'만 하고 '하라'고 하지 않아요. 이런 글은 걱정하지 않아도 돼요." },
    { id: "app1", src: "투자 앱 광고", parts: [
      { t: "AI가 자동으로 매매해서 하루 1%씩 복리!", s: "promise" },
      { t: "1년이면 약 37배, 리스크 제로 알고리즘입니다.", s: "norisk" },
      { t: "지금 가입하면 첫 달 수수료 무료, 오늘까지!", s: "rush" } ],
      ok: "하루 1%를 365번 복리로 하면 약 37.8배예요. 이런 수익은 현실에 없어요." },
    { id: "sms1", src: "'수익 출금' 문자", parts: [
      { t: "축하합니다! 회원님의 투자금이 2배가 되었습니다.", s: "proof" },
      { t: "출금을 위해 수수료 30만 원을 먼저 입금해 주세요.", s: "pay" },
      { t: "오늘 안에 처리하지 않으면 계좌가 정지됩니다.", s: "rush" } ] },
    { id: "friend1", src: "친구와의 대화", parts: [
      { t: "나는 ㅇㅇ식품 주식을 조금 샀어. 전체 저축의 5% 정도만.", s: null, n: "얼마쯤인지, 왜 조금인지 말하고 있어요." },
      { t: "빚이 좀 많아서 금리가 오르면 힘들 수 있대. 그래서 많이는 안 넣었어.", s: null, n: "위험한 점도 함께 말해 줘요." },
      { t: "너는 네가 이해되면 그때 보고 결정해.", s: null, n: "결정을 상대에게 넘겨 주는 말이에요." } ],
      ok: "산 이유, 위험한 점, 넣은 비중을 함께 말하고 결정을 상대에게 맡기면 걱정하지 않아도 돼요." },
    { id: "family1", src: "가족 모임에서 들은 말", parts: [
      { t: "삼촌이 그러는데 ㅇㅇ건설은 절대 안 망한대.", s: "sure" },
      { t: "주변에서 다들 샀대. 우리만 안 샀어.", s: "crowd" },
      { t: "배당도 많이 준다니까 걱정할 게 없어.", s: "norisk" } ] },
  ];

  let i = 0, picked = new Set(), shown = false;

  function home() {
    const r = read(), done = MSG.filter((m) => r[m.id]).length;
    $("#app").innerHTML = `
      <header><p class="eyebrow">RAUMSTOCK · SPOT</p><h1>'무조건 오른대요' 감별 연습</h1>
        <p class="small">주식 이야기 중에는 사실을 알려 주는 글도 있고, 마음을 흔들어 돈을 내게 만드는 글도 있어요. 글 ${MSG.length}개를 읽고, 위험 신호라고 느껴지는 문장을 눌러 보세요. 정답과 이유는 바로 알려 드려요.</p></header>
      <div class="note">글은 모두 지어낸 예시예요. 일부는 <b>일부러 괜찮은 글</b>이에요. 아무것도 누르지 않고 확인해도 돼요.</div>
      <button class="main" data-act="start">${done && done < MSG.length ? "이어서 하기" : done ? "처음부터 다시 하기" : "시작하기"}</button>
      <section class="card"><h2>미리 알아 두면 좋은 위험 신호 ${Object.keys(SIG).length}가지</h2>
        <ul class="flags">${Object.values(SIG).map(([t, w]) => `<li>${t}<small>${w}</small></li>`).join("")}</ul></section>
      <section class="card"><h2>이것만 기억해요</h2><p>돈 이야기가 나오면 <b>"하루 뒤에 다시 말해 줄래요?"</b> 라고 해 보세요. 진짜라면 기다려 줘요. 급하게 재촉하면 그것만으로도 이유가 돼요.</p></section>
      <p class="foot">기록은 이 기기의 브라우저에만 남아요. 교육용이며 투자 권유가 아니에요.${done ? ` (해 본 글 ${done}/${MSG.length})` : ""}</p>`;
  }

  function show() {
    const m = MSG[i], res = read()[m.id];
    const parts = m.parts.map((p, k) => {
      const on = picked.has(k);
      if (!shown) return `<button class="bub ${on ? "on" : ""}" data-act="tog" data-k="${k}" aria-pressed="${on}">${esc(p.t)}</button>`;
      let cls = "", tag = "";
      if (p.s && on) { cls = "hit"; tag = `<b>✓ 찾았어요 · ${SIG[p.s][0]}</b><span>${SIG[p.s][1]}</span>`; }
      else if (p.s) { cls = "miss"; tag = `<b>놓쳤어요 · ${SIG[p.s][0]}</b><span>${SIG[p.s][1]}</span>`; }
      else if (on) { cls = "fa"; tag = `<b>괜찮은 문장이에요</b><span>${esc(p.n || "이 문장만으로는 위험 신호라고 보기 어려워요.")}</span>`; }
      return `<div class="bub ${cls}">${esc(p.t)}${tag ? `<div class="why">${tag}</div>` : ""}</div>`;
    }).join("");
    const kinds = [...new Set(m.parts.map((p) => p.s).filter(Boolean))];
    let foot = "";
    if (shown) {
      const hit = m.parts.filter((p, k) => p.s && picked.has(k)).length, all = m.parts.filter((p) => p.s).length, fa = m.parts.filter((p, k) => !p.s && picked.has(k)).length;
      foot = `<div class="card hot"><h2>${all ? `위험 신호 ${all}개 중 ${hit}개를 찾았어요` : "이 글에는 위험 신호가 없어요"}${fa ? ` · 괜찮은 문장 ${fa}개를 의심했어요` : ""}</h2>
        ${all ? `<p class="small">이 글에 이렇게 물어보세요.</p><ul class="flags">${kinds.map((k) => `<li>“${SIG[k][2]}”</li>`).join("")}</ul>` : `<p>${esc(m.ok)}</p>`}
        ${all && m.ok ? `<p class="small">${esc(m.ok)}</p>` : ""}</div>
        <button class="main" data-act="next">${i < MSG.length - 1 ? "다음 글 ▶" : "마무리 보기 ▶"}</button>`;
    } else {
      foot = `<p class="small" id="hint" role="status">${picked.size ? `${picked.size}개 골랐어요. 다시 누르면 취소돼요.` : "위험해 보이는 문장을 눌러요. 없다고 생각하면 그대로 확인해도 돼요."}</p><button class="main" data-act="check">확인하기</button>`;
    }
    $("#app").innerHTML = `
      <header><p class="eyebrow">${i + 1} / ${MSG.length}</p><div class="steps" aria-hidden="true">${MSG.map((_, k) => `<i class="${k <= i ? "on" : ""}"></i>`).join("")}</div>
        <h1 style="margin-top:10px">${esc(m.src)}</h1></header>
      <section class="chat" aria-label="글">${parts}</section>
      ${foot}
      <div class="row"><button class="link" data-act="home">‹ 처음으로</button></div>
      <p class="foot">지어낸 예시예요. 투자 권유가 아니에요.</p>`;
    window.scrollTo(0, 0);
  }

  function end() {
    const r = read(), rows = MSG.map((m) => r[m.id]).filter(Boolean);
    const all = rows.reduce((a, x) => a + x.all, 0), hit = rows.reduce((a, x) => a + x.hit, 0), fa = rows.reduce((a, x) => a + x.fa, 0);
    const miss = {}; for (const x of rows) for (const k of x.missed || []) miss[k] = (miss[k] || 0) + 1;
    const top = Object.entries(miss).sort((a, b) => b[1] - a[1]).slice(0, 3);
    $("#app").innerHTML = `
      <header><p class="eyebrow">RAUMSTOCK · SPOT</p><h1>마무리</h1></header>
      <section class="card hot"><h2>위험 신호 ${all}개 중 ${hit}개를 찾았어요</h2>
        <p class="small">괜찮은 문장을 의심한 것은 ${fa}번이에요. 의심이 많은 것도, 적은 것도 나쁜 게 아니에요. 나의 경향을 알면 돼요.</p></section>
      ${top.length ? `<section class="card"><h2>내가 자주 놓친 신호</h2><ul class="flags">${top.map(([k, n]) => `<li>${SIG[k][0]} · ${n}번<small>${SIG[k][1]}</small></li>`).join("")}</ul></section>` : `<div class="note">놓친 신호가 없어요. 실제 글에서는 더 교묘하게 섞여 있을 수 있으니, 돈 이야기가 나오면 꼭 하루를 두고 생각해 보세요.</div>`}
      <section class="card"><h2>실제 글을 만나면</h2><ul class="flags"><li>글을 문장별로 나눠서 위험 신호가 몇 개인지 세어 보세요.<small>한 글에 신호가 여러 개 겹칠수록 더 조심해야 해요.</small></li><li>돈을 내라고 하면 멈춰요.<small>정식 등록 업체인지 금융감독원 '파인'에서 확인해요.</small></li><li>주변에 말해 보세요.<small>혼자 결정하지 않는 것만으로도 막을 수 있는 일이 많아요.</small></li></ul></section>
      <div class="row"><button data-act="start">다시 하기</button><a class="main" style="padding:12px;border-radius:12px;text-align:center;text-decoration:none" href="check.html">사기 전 5분 점검 ›</a></div>
      <button class="link" data-act="home">‹ 처음으로</button>
      <p class="foot">기록은 이 기기의 브라우저에만 남아요. 교육용이며 투자 권유가 아니에요.</p>`;
    window.scrollTo(0, 0);
  }

  const ACT = {
    home: () => home(),
    start: () => { const r = read(), n = MSG.findIndex((m) => !r[m.id]); if (n < 0) write({}); i = n < 0 ? 0 : n; picked = new Set(); shown = false; show(); },
    tog: (d) => { const k = +d.k; picked.has(k) ? picked.delete(k) : picked.add(k); show(); },
    check: () => {
      const m = MSG[i], r = read();
      r[m.id] = { t: Date.now(), all: m.parts.filter((p) => p.s).length, hit: m.parts.filter((p, k) => p.s && picked.has(k)).length, fa: m.parts.filter((p, k) => !p.s && picked.has(k)).length, missed: m.parts.filter((p, k) => p.s && !picked.has(k)).map((p) => p.s) };
      write(r); shown = true; show();
    },
    next: () => { if (i < MSG.length - 1) { i++; picked = new Set(); shown = false; show(); } else end(); },
  };
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-act]"); if (b && ACT[b.dataset.act]) ACT[b.dataset.act](b.dataset); });
  home();
})();
