// 사기 전 5분 점검 — 주문 버튼을 누르기 전에 여덟 가지를 스스로 답해 보고 "점검 카드"로 남겨요.
// 좋다/나쁘다 판정도, 사라/말라는 말도 하지 않아요. 답하기 어려운 칸은 '더 알아볼 것'으로 모아 줄 뿐이에요. 설명은 docs/PRE_BUY_CHECK.md
(() => {
  const $ = (q) => document.querySelector(q);
  const R = window.RAUM_RISK;
  const DRAFT = "raum.check.draft.v1", CARDS = "raum.check.cards.v1";
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

  // 회사 뜯어보기(company.html)에 있는 회사면 바로 열 수 있게
  const COMPANIES = [["삼성전자", "005930.KS"], ["현대차", "005380.KS"], ["NAVER", "035420.KS"], ["네이버", "035420.KS"], ["카카오", "035720.KS"], ["농심", "004370.KS"], ["애플", "AAPL"], ["넷플릭스", "NFLX"], ["디즈니", "DIS"], ["맥도날드", "MCD"], ["코카콜라", "KO"]];
  const companyOf = (name) => { const n = String(name || "").trim().toLowerCase(); return n && COMPANIES.find(([k]) => k.toLowerCase() === n)?.[1]; };

  const SHARE = [["lt5", "5% 미만", 0.05], ["5to20", "5~20%", 0.2], ["20to50", "20~50%", 0.5], ["gt50", "절반 이상", 1], ["unknown", "아직 몰라요", null]];
  const WHY = [["own", "내가 아는 회사라서"], ["fund", "실적(이익)이 좋아지고 있어서"], ["growth", "앞으로 클 것 같아서"], ["cheap", "값이 많이 내려서 싸 보여서"], ["crowd", "남들이 사거나 뉴스에 나와서"], ["tip", "누가 추천해서"], ["gut", "그냥 감이에요"]];
  const MONEY = [["soon", "1년 안에 쓸 돈"], ["mid", "1~3년 안에 쓸 수도 있는 돈"], ["long", "3년 넘게 안 쓸 돈"], ["loan", "빌린 돈이 섞여 있어요"]];
  const HALF = [["wait", "😌 기다릴 수 있어요"], ["hold", "😟 불안하지만 버틸 것 같아요"], ["sell", "😱 팔 것 같아요"], ["nosleep", "😵 잠을 못 잘 것 같아요"]];
  const LATER = [["reason", "산 이유가 달라졌을 때"], ["target", "목표 값에 닿았을 때"], ["date", "정해 둔 날짜가 됐을 때 (예: 3개월 뒤)"], ["drop", "값이 많이 내렸을 때 (예: −20%)"]];
  const label = (list, k) => list.find((x) => x[0] === k)?.[1] ?? "";

  let A = read(DRAFT, {}); // 지금 쓰는 답
  let step = 0, view = "home";
  const save = () => write(DRAFT, A);

  // ---------- 질문 ----------
  const STEPS = [
    { title: "무엇을, 얼마나?", body: () => {
      const c = companyOf(A.name);
      return `<label class="lab">사려는 주식 이름<input type="text" id="f-name" maxlength="30" value="${esc(A.name)}" placeholder="예: 삼성전자"></label>
        ${c ? `<p class="small"><a href="company.html#${encodeURIComponent(c)}">회사 뜯어보기에서 이 회사 먼저 보기 ›</a></p>` : `<p class="small">이름을 쓰면, <a href="company.html">회사 뜯어보기</a>에 있는 회사는 바로 열어 볼 수 있어요.</p>`}
        <p class="lab" style="margin-top:6px">이 돈은 내 전체 저축·투자 자산의 얼마쯤인가요?</p>
        <div class="seg" role="group">${SHARE.map(([k, t]) => `<button data-act="pick" data-k="share" data-v="${k}" class="${A.share === k ? "on" : ""}" aria-pressed="${A.share === k}">${t}</button>`).join("")}</div>`;
    }, ok: () => !!(A.name || "").trim() && !!A.share, hint: "이름과 비중을 골라 주세요. 비중은 몰라도 '아직 몰라요'를 고르면 돼요." },
    { title: "이 회사는 뭘로 돈을 벌어요?", body: () => `<p class="small">어린 친구에게 말하듯, 한 문장으로 써 보세요. 쓰기 어려우면 그것도 괜찮은 답이에요.</p>
      <textarea id="f-earn" maxlength="200" placeholder="예: 반도체와 휴대폰을 만들어 팔아요">${esc(A.earn)}</textarea>
      <button data-act="blank" data-k="earn" class="${A.earnBlank ? "on" : ""}">아직 못 써요</button>`,
      ok: () => !!(A.earn || "").trim() || !!A.earnBlank, hint: "한 문장을 쓰거나 '아직 못 써요'를 눌러 주세요." },
    { title: "왜 사려고 해요?", body: () => `<p class="small">해당하는 것을 모두 골라요.</p>
      <div class="opts">${WHY.map(([k, t]) => `<button data-act="multi" data-k="why" data-v="${k}" class="${(A.why || []).includes(k) ? "on" : ""}" aria-pressed="${(A.why || []).includes(k)}">${t}</button>`).join("")}</div>
      <label class="lab">한 줄로 쓰면?<input type="text" id="f-whyText" maxlength="120" value="${esc(A.whyText)}" placeholder="내 말로 한 줄"></label>`,
      ok: () => (A.why || []).length > 0, hint: "하나 이상 골라 주세요." },
    { title: "'무조건 오른대요'라는 말을 들었나요?", body: () => `<p class="small">'지금 아니면 늦어요', '확실해요', '무조건' 같은 말이에요. 헷갈리면 <a href="spot.html">감별 연습</a>을 해 보세요.</p>
      <div class="opts">${[["yes", "네, 들었어요"], ["no", "아니요"], ["unsure", "잘 모르겠어요"]].map(([k, t]) => `<button data-act="pick" data-k="heard" data-v="${k}" class="${A.heard === k ? "on" : ""}" aria-pressed="${A.heard === k}">${t}</button>`).join("")}</div>`,
      ok: () => !!A.heard, hint: "하나를 골라 주세요." },
    { title: "이 돈은 언제 쓸 돈이에요?", body: () => `<div class="opts">${MONEY.map(([k, t]) => `<button data-act="pick" data-k="money" data-v="${k}" class="${A.money === k ? "on" : ""}" aria-pressed="${A.money === k}">${t}</button>`).join("")}</div>`,
      ok: () => !!A.money, hint: "하나를 골라 주세요." },
    { title: "반 토막이 되면 어떨 것 같아요?", body: () => {
      const m = R.mine(), ub = SHARE.find((x) => x[0] === A.share)?.[2];
      return `<p class="small">이 주식이 −50%가 됐다고 상상해 보세요. 100만 원이 50만 원이 돼요.</p>
        ${ub ? `<div class="note">전체 자산의 최대 ${Math.round(ub * 100)}%를 넣었다면, 반 토막일 때 내 <b>전체 자산</b>은 최대 약 <b class="down">−${Math.round(ub * 50 * 10) / 10}%</b> 줄어요.</div>` : ""}
        ${m ? `<div class="note">연습에서는 ${m.n}가지 중 ${m.shaken}가지에서 마음이 흔들렸고, 가운데 값은 <b class="${m.tol < 0 ? "down" : ""}">${R.pct(m.tol)}</b>였어요.</div>` : `<div class="note"><a href="drop.html">얼마나 떨어져도 버틸까? 연습</a>을 먼저 해 보면 내 값을 알 수 있어요.</div>`}
        <div class="opts">${HALF.map(([k, t]) => `<button data-act="pick" data-k="half" data-v="${k}" class="${A.half === k ? "on" : ""}" aria-pressed="${A.half === k}">${t}</button>`).join("")}</div>`;
    }, ok: () => !!A.half, hint: "하나를 골라 주세요." },
    { title: "언제 다시 확인할래요?", body: () => `<p class="small">미리 정해 두면 흔들릴 때 덜 헷갈려요. 해당하는 것을 모두 골라요.</p>
      <div class="opts">${LATER.map(([k, t]) => `<button data-act="multi" data-k="later" data-v="${k}" class="${(A.later || []).includes(k) ? "on" : ""}" aria-pressed="${(A.later || []).includes(k)}">${t}</button>`).join("")}</div>
      <label class="lab">'내 이유가 틀렸구나' 하고 알 수 있는 신호는?<input type="text" id="f-sign" maxlength="120" value="${esc(A.sign)}" placeholder="예: 2분기 연속 이익이 줄면"></label>`,
      ok: () => true, hint: "" },
    { title: "사지 말아야 할 이유 하나만", body: () => `<p class="small">반대편 변호사가 되어 보세요. 하나만 찾아도 충분해요.</p>
      <textarea id="f-against" maxlength="200" placeholder="예: 빚이 많아서 금리가 오르면 힘들어질 수 있어요">${esc(A.against)}</textarea>
      <button data-act="blank" data-k="against" class="${A.againstBlank ? "on" : ""}">생각이 안 나요</button>`,
      ok: () => !!(A.against || "").trim() || !!A.againstBlank, hint: "한 줄을 쓰거나 '생각이 안 나요'를 눌러 주세요." },
  ];

  // ---------- 점검 카드 ----------
  // 판정이 아니라 "아직 못 정한 것"만 모아요. 각 항목은 무엇을 더 알아볼지까지 적어요.
  function review(a) {
    const flags = [], oks = [];
    const why = a.why || [], solid = why.some((k) => ["own", "fund", "growth"].includes(k));
    const co = companyOf(a.name);
    if (!(a.earn || "").trim()) flags.push(["뭘로 돈을 버는지 아직 말로 못 썼어요", `회사 소개나 사업보고서의 '사업의 내용'을 읽고 한 문장으로 써 보세요.${co ? ` <a href="company.html#${encodeURIComponent(co)}">회사 뜯어보기</a>에서 볼 수 있어요.` : ""}`]);
    else oks.push(`뭘로 버는지: ${esc(a.earn)}`);
    if (!solid) flags.push(["산 이유가 남의 말이나 감뿐이에요", "내가 직접 확인한 사실을 하나만 더 찾아보세요. 예: 지난 3년 매출과 순이익."]);
    if (why.includes("cheap")) flags.push(["'싸 보여서'는 확인이 필요해요", "값이 내려간 건 이익이 줄어서일 수도 있어요. 값이 싼지는 이익과 비교해야 알 수 있어요. 겪어 보기 '싼 걸까 비싼 걸까'를 해 보세요."]);
    if (a.heard === "yes") flags.push(["'무조건 오른다'는 말을 들었어요", "내일 값은 아무도 몰라요. 그 말을 한 사람이 이 주식으로 이익을 보는 사람은 아닌지, 유료 모임으로 이어지지 않는지 먼저 보세요."]);
    if (a.money === "soon" || a.money === "loan") flags.push([a.money === "loan" ? "빌린 돈이 섞여 있어요" : "1년 안에 쓸 돈이에요", "값이 내려도 써야 할 때가 오면 그때 팔아야 해요. 곧 쓸 돈이나 빌린 돈은 주식 밖에 두는 방법도 있어요."]);
    else oks.push(`돈의 성격: ${label(MONEY, a.money)}`);
    if (a.share === "gt50") flags.push(["한 곳에 전체 자산의 절반 이상이에요", "반 토막이 되면 전체 자산이 4분의 1 가까이 줄어요. 나눠 담거나 금액을 줄이는 방법을 생각해 볼 수 있어요."]);
    else if (a.share === "unknown") flags.push(["전체 자산 대비 비중을 아직 몰라요", "이 금액을 내 전체 저축·투자 자산으로 나눠 보세요."]);
    else oks.push(`전체 자산 대비 비중: ${label(SHARE, a.share)}`);
    const m = R.mine();
    if (a.half === "sell" || a.half === "nosleep") flags.push(["반 토막을 견디기 어려울 것 같아요", "금액이나 비중을 줄이면 견디기 쉬워져요. 줄인 금액으로 다시 점검해 볼 수 있어요."]);
    else if (m && m.tol > -0.5) flags.push([`연습에서는 ${R.pct(m.tol)}쯤에서 흔들렸어요`, "여기서는 반 토막도 견딜 수 있다고 했어요. 진짜 돈일 땐 더 크게 느껴질 수 있으니, 한 번 더 생각해 보세요."]);
    else oks.push(`반 토막이 되면: ${label(HALF, a.half)}`);
    if (!(a.later || []).length && !(a.sign || "").trim()) flags.push(["다시 확인할 기준이 없어요", "산 이유가 달라질 때, 정해 둔 날짜 중 하나만 정해 두세요."]);
    else oks.push(`다시 확인: ${(a.later || []).map((k) => label(LATER, k)).join(", ") || esc(a.sign)}`);
    if (!(a.against || "").trim()) flags.push(["사지 말아야 할 이유를 못 찾았어요", "이유가 없는 게 아니라 아직 안 찾아본 걸 수도 있어요. 회사 공시의 '위험 요소'를 읽어 보세요."]);
    else oks.push(`반대 이유: ${esc(a.against)}`);
    return { flags, oks };
  }

  const cardText = (c) => {
    const { flags } = review(c);
    return [`사기 전 점검 카드 · ${c.name} · ${new Date(c.t).toLocaleDateString("ko-KR")}`,
      `전체 자산 대비 비중: ${label(SHARE, c.share)}`, `뭘로 버나: ${c.earn || "(아직 못 씀)"}`, `산 이유: ${(c.why || []).map((k) => label(WHY, k)).join(", ")}${c.whyText ? ` — ${c.whyText}` : ""}`,
      `돈의 성격: ${label(MONEY, c.money)}`, `반 토막이면: ${label(HALF, c.half)}`, `다시 확인: ${(c.later || []).map((k) => label(LATER, k)).join(", ") || "(정하지 않음)"}${c.sign ? ` · 틀렸다는 신호: ${c.sign}` : ""}`,
      `사지 말아야 할 이유: ${c.against || "(못 찾음)"}`, flags.length ? `더 알아볼 것: ${flags.map((f) => f[0]).join(" / ")}` : "더 알아볼 것: 없음", "※ 교육용 기록이에요. 투자 권유가 아니에요."].join("\n");
  };

  // ---------- 화면 ----------
  function home() {
    view = "home";
    const cards = read(CARDS, []).slice().reverse();
    const m = R.mine();
    $("#app").innerHTML = `
      <header><p class="eyebrow">RAUMSTOCK · BEFORE YOU BUY</p><h1>사기 전 5분 점검</h1>
        <p class="small">주문 버튼을 누르기 전에 여덟 가지만 답해 보세요. 답을 몰라도 괜찮아요. 모르는 것이 무엇인지 아는 게 먼저예요.</p></header>
      <div class="note">이 점검은 사라 · 말라를 알려 주지 않아요. 내 생각을 말로 꺼내 놓고, 아직 못 정한 것을 찾아 줄 뿐이에요.</div>
      <button class="main" data-act="begin">${Object.keys(A).length ? "이어서 점검하기" : "점검 시작하기"}</button>
      ${Object.keys(A).length ? `<button class="link" data-act="reset">쓰던 것 지우고 새로 하기</button>` : ""}
      ${m ? "" : `<div class="card"><h2>먼저 해 보면 좋아요</h2><p class="small">내 돈이 줄어드는 걸 미리 겪어 보면, 6번째 질문에 더 솔직하게 답할 수 있어요.</p><a href="drop.html">얼마나 떨어져도 버틸까? 연습 ›</a></div>`}
      ${cards.length ? `<section class="card"><h2>내 점검 카드 (${cards.length})</h2>${cards.map((c, i) => cardRow(c, cards.length - 1 - i)).join("")}</section>` : ""}
      <p class="foot">기록은 이 기기의 브라우저에만 남아요. 교육용이며 투자 권유가 아니에요.</p>`;
  }

  function cardRow(c, idx) {
    const later = c.back;
    return `<div class="note"><b>${esc(c.name)}</b> <span class="small">${new Date(c.t).toLocaleDateString("ko-KR")} · 더 알아볼 것 ${review(c).flags.length}가지</span>
      <div class="row"><button class="link" data-act="open" data-i="${idx}">카드 보기</button>
      ${later ? `<span class="small">돌아본 답: ${esc(later.v)}</span>` : `<span class="small">며칠 뒤 돌아보기 ▾</span>`}</div>
      ${later ? "" : `<div class="seg">${["산 이유가 지금도 맞아요", "이유가 달라졌어요", "잘 모르겠어요"].map((v) => `<button data-act="back" data-i="${idx}" data-v="${v}" style="font-size:.85rem">${v}</button>`).join("")}</div>`}</div>`;
  }

  function ask() {
    view = "ask";
    const s = STEPS[step];
    $("#app").innerHTML = `
      <header><p class="eyebrow">${step + 1} / ${STEPS.length}</p><div class="steps" aria-hidden="true">${STEPS.map((_, i) => `<i class="${i <= step ? "on" : ""}"></i>`).join("")}</div><h1 style="margin-top:10px">${s.title}</h1></header>
      <section class="card">${s.body()}</section>
      <p class="small" id="hint" role="alert"></p>
      <div class="row"><button data-act="prev">${step ? "◀ 이전" : "◀ 처음"}</button><button class="main" data-act="nextq">${step === STEPS.length - 1 ? "카드 만들기 ▶" : "다음 ▶"}</button></div>`;
    window.scrollTo(0, 0);
  }

  function showCard(c, fresh) {
    view = "card";
    const { flags, oks } = review(c);
    $("#app").innerHTML = `
      <header><p class="eyebrow">CHECK CARD</p><h1>${esc(c.name)}</h1><p class="small">${new Date(c.t).toLocaleDateString("ko-KR")}${fresh ? " · 저장했어요" : ""}</p></header>
      <section class="card hot"><h2>더 알아볼 것 ${flags.length}가지</h2>
        ${flags.length ? `<ul class="flags">${flags.map(([t, d]) => `<li>${esc(t)}<small>${d}</small></li>`).join("")}</ul>` : `<p>표시된 것이 없어요. 그래도 내일 값은 아무도 몰라요. 정해 둔 기준을 지키는 게 중요해요.</p>`}</section>
      <section class="card"><h2>내가 정해 둔 것</h2><ul class="flags">${oks.map((t) => `<li class="ok">${t}</li>`).join("") || "<li>아직 없어요</li>"}</ul></section>
      <div class="note">이 카드는 판정이 아니에요. 점수도 없어요. 며칠 뒤 이 카드를 다시 열어 <b>그때 이유가 지금도 맞는지</b> 돌아보세요.</div>
      <section class="stack"><button data-act="copy" id="copy">글로 복사하기</button><button class="main" data-act="home">처음 화면으로</button></section>
      <p class="foot">기록은 이 기기의 브라우저에만 남아요. 교육용이며 투자 권유가 아니에요.</p>`;
    window.scrollTo(0, 0);
    current = c;
  }
  let current = null;

  // 입력칸 값을 답에 반영
  function collect() {
    const v = (id) => document.getElementById(id)?.value;
    if (v("f-name") !== undefined) A.name = v("f-name").trim();
    if (v("f-earn") !== undefined) { A.earn = v("f-earn").trim(); if (A.earn) A.earnBlank = false; }
    if (v("f-whyText") !== undefined) A.whyText = v("f-whyText").trim();
    if (v("f-sign") !== undefined) A.sign = v("f-sign").trim();
    if (v("f-against") !== undefined) { A.against = v("f-against").trim(); if (A.against) A.againstBlank = false; }
    save();
  }

  const ACT = {
    begin: () => { step = 0; ask(); },
    reset: () => { A = {}; save(); home(); },
    home: () => home(),
    pick: (d) => { collect(); A[d.k] = d.v; save(); ask(); },
    multi: (d) => { collect(); const s = new Set(A[d.k] || []); s.has(d.v) ? s.delete(d.v) : s.add(d.v); A[d.k] = [...s]; save(); ask(); },
    blank: (d) => { collect(); A[d.k + "Blank"] = !A[d.k + "Blank"]; if (A[d.k + "Blank"]) A[d.k] = ""; save(); ask(); },
    prev: () => { collect(); if (step) { step--; ask(); } else home(); },
    nextq: () => {
      collect();
      const s = STEPS[step];
      if (!s.ok()) { document.getElementById("hint").textContent = s.hint; return; }
      if (step < STEPS.length - 1) { step++; return ask(); }
      const card = { ...A, t: Date.now() };
      write(CARDS, [...read(CARDS, []), card].slice(-30));
      A = {}; save();
      showCard(card, true);
    },
    open: (d) => showCard(read(CARDS, [])[+d.i], false),
    back: (d) => { const all = read(CARDS, []); if (all[+d.i]) { all[+d.i].back = { t: Date.now(), v: d.v }; write(CARDS, all); } home(); },
    copy: async () => {
      const b = document.getElementById("copy");
      try { await navigator.clipboard.writeText(cardText(current)); b.textContent = "복사했어요 ✓"; } catch { b.textContent = "복사할 수 없어요. 화면을 캡처해 두세요."; }
    },
  };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]");
    if (b && ACT[b.dataset.act]) ACT[b.dataset.act](b.dataset);
  });
  home();
})();
