// 증권 앱 화면 투어 — 가짜 돈 2,000만 원과 지어낸 종목('예시전자')으로, 증권 앱의 종목 화면 · 호가창 · 주문 · 내 계좌를 눌러 보며 익혀요.
// 실제 거래가 아니에요. 값 · 수수료 · 세금 비율은 모두 설명용 예시예요. 설명은 docs/APP_TOUR.md
(() => {
  const $ = (q) => document.querySelector(q);
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const n0 = (n) => Math.round(n).toLocaleString("ko-KR");
  const won = (n) => n0(n) + "원";
  const sgn = (n) => (n > 0 ? "up" : n < 0 ? "down" : "flat");
  const arrow = (n) => (n > 0 ? "▲" : n < 0 ? "▼" : "–");

  const CASH = 20000000, TICK = 100, PREV = 50000, FEE = 0.00015, TAX = 0.0018; // 호가 단위 · 전일 종가 · 수수료(예시) · 매도 세금(예시)
  const AQ = [60, 140, 90, 220, 170], BQ = [80, 120, 200, 100, 150];
  const MOVES = [-1, -1, -2, 1, 0, 2, -1, 1, -1, 2, -2, 1];
  const DAY = { open: 50200, high: 50900, low: 50100, vol: 1284300 };

  const S = {
    step: -1, price: 50600, t: 0, cash: CASH, qty: 0, cost: 0, realized: 0, paid: 0,
    pend: [], log: [], seen: {}, qz: {},
    ord: { side: "buy", type: "limit", price: null, qty: 3 }, confirm: false, bookPick: null, hot: null,
  };

  const book = () => {
    const a = [], b = [];
    for (let i = 0; i < 5; i++) {
      const j = (k) => 1 + ((((S.price / TICK) * 3 + i * 5 + k) % 4) / 10);
      a.push({ p: S.price + TICK * (i + 1), q: Math.round(AQ[i] * j(1)) });
      b.push({ p: S.price - TICK * i, q: Math.round(BQ[i] * j(2)) });
    }
    return { a, b };
  };
  const walk = (levels, qty, limit, side) => {
    let left = qty; const fills = [];
    for (const l of levels) {
      if (left <= 0) break;
      if (limit != null && (side === "buy" ? l.p > limit : l.p < limit)) break;
      const t = Math.min(left, l.q); fills.push({ p: l.p, q: t }); left -= t;
    }
    return { fills, left };
  };
  const reserved = () => S.pend.filter((o) => o.side === "buy").reduce((s, o) => s + o.p * o.q * (1 + FEE), 0);
  const avail = () => S.cash - reserved();
  const heldFree = () => S.qty - S.pend.filter((o) => o.side === "sell").reduce((s, o) => s + o.q, 0);
  const say = (m) => { S.log.unshift(m); S.log = S.log.slice(0, 6); };

  const applyFill = (side, fills) => {
    for (const f of fills) {
      const amt = f.p * f.q, fee = amt * FEE;
      if (side === "buy") { S.cash -= amt + fee; S.cost += amt; S.qty += f.q; S.paid += fee; }
      else {
        const tax = amt * TAX, avg = S.cost / S.qty;
        S.cash += amt - fee - tax; S.realized += (f.p - avg) * f.q - fee - tax; S.cost -= avg * f.q; S.qty -= f.q; S.paid += fee + tax;
        if (S.qty === 0) S.cost = 0;
      }
    }
    if (fills.length) S.price = fills[fills.length - 1].p;
  };
  const fillText = (fills) => fills.map((f) => `${n0(f.p)}원 × ${f.q}주`).join(", ");

  const place = (o) => {
    const bk = book();
    const lim = o.type === "market" ? null : o.price;
    const r = o.side === "buy" ? walk(bk.a, o.qty, lim, "buy") : walk(bk.b, o.qty, lim, "sell");
    const word = o.side === "buy" ? "사기" : "팔기";
    if (o.side === "buy") {
      const need = r.fills.reduce((s, f) => s + f.p * f.q, 0) + (lim ? r.left * lim : 0);
      if (need * (1 + FEE) > avail()) { say(`⚠ 주문가능금액이 모자라요. (필요 ${won(need)}, 가능 ${won(avail())})`); return; }
    } else if (o.qty > heldFree()) { say("⚠ 가진 수량보다 많이 팔 수는 없어요."); return; }
    if (r.fills.length) { applyFill(o.side, r.fills); say(`✅ ${word} 체결: ${fillText(r.fills)}`); }
    if (r.left > 0) {
      if (lim != null) { S.pend.push({ id: Date.now() + Math.random(), side: o.side, p: lim, q: r.left }); say(`⏳ ${word} ${r.left}주를 ${won(lim)}에 걸어 뒀어요. 아직 체결되지 않았어요(미체결).`); }
      else say(`ℹ 시장가로는 화면에 보이는 5단계 안에서 ${r.left}주를 ${o.side === "buy" ? "사지" : "팔지"} 못해 그만큼은 주문이 끝났어요.`);
    }
  };
  const sweep = () => {
    for (const o of [...S.pend]) {
      const bk = book();
      const r = o.side === "buy" ? walk(bk.a, o.q, o.p, "buy") : walk(bk.b, o.q, o.p, "sell");
      if (!r.fills.length) continue;
      applyFill(o.side, r.fills); o.q = r.left;
      say(`✅ 걸어 둔 ${o.side === "buy" ? "사기" : "팔기"} 주문이 체결됐어요: ${fillText(r.fills)}`);
      if (o.q <= 0) S.pend = S.pend.filter((x) => x !== o);
    }
  };
  const tick = () => {
    const m = MOVES[S.t % MOVES.length]; S.t++;
    S.price = Math.max(TICK * 20, S.price + m * TICK);
    sweep();
  };

  // ── 화면 조각 ──
  const phone = (inner) => `<div class="phone"><div class="ph-h"><b>예시전자</b><span>000000 · 지어낸 종목 · 예시 화면</span></div><div class="ph-b">${inner}</div></div>`;
  const chg = () => S.price - PREV;
  const tabs = () => `<div class="tabs">${["종목", "호가", "주문", "계좌", "실수"].map((t, i) => `<button data-a="go" data-i="${i}" class="${S.step === i ? "on" : ""}">${i + 1} ${t}</button>`).join("")}</div>`;
  const nav = (next, label) => `<div class="row"><button class="main" data-a="go" data-i="${next}" style="flex:1">${label}</button></div>`;
  const disc = `<p class="foot">공부용 가상 화면이에요. 실제 주문이 아니고, 종목 · 값 · 수수료는 모두 예시예요. 투자 권유가 아니에요.</p>`;

  // 1) 종목 화면
  const HOT = {
    px: ["현재가", "방금 마지막으로 거래가 이루어진 값이에요. '지금 내가 사거나 팔 수 있는 값'과는 다를 수 있어요. 2번 호가창에서 알아봐요."],
    chg: ["전일대비 · 등락률", `어제 장이 끝났을 때의 값(전일 종가)과 비교해 얼마나 올랐는지 · 내렸는지예요. ▲는 올랐다, ▼는 내렸다는 뜻이에요. 예를 들어 ${n0(PREV)}원이던 값이 ${n0(50600)}원이 되면 600원 오른 것이고, 600 ÷ ${n0(PREV)} = 1.2%예요.`],
    prev: ["전일 종가", "어제 마지막으로 거래된 값이에요. 오늘 오르고 내림을 재는 기준선이에요."],
    ohl: ["시가 · 고가 · 저가", "시가는 오늘 처음 거래된 값, 고가는 오늘 가장 높았던 값, 저가는 가장 낮았던 값이에요. 하루 동안 이만큼 오르내렸다는 뜻이에요."],
    vol: ["거래량", "오늘 주인이 바뀐 주식의 수예요. 거래량이 적은 종목은 내가 원하는 값에 사고팔기 어려울 수 있어요."],
    col: ["빨강 · 파랑", "한국 증권 앱은 오르면 빨강, 내리면 파랑이에요. 해외 앱은 반대인 곳이 많아요. 빨강은 '위험'이 아니라 '올랐다'는 뜻이에요."],
  };
  const hs = (k, label, val, cls = "") => `<button class="hs ${S.seen[k] ? "seen" : ""} ${S.hot === k ? "on" : ""}" data-a="hot" data-k="${k}"><small>${label}</small><b class="${cls}">${val}</b></button>`;
  const viewStock = () => {
    const c = chg(), pct = (c / PREV) * 100, n = Object.keys(S.seen).length;
    const h = S.hot ? `<div class="note"><b>${esc(HOT[S.hot][0])}</b><span>${esc(HOT[S.hot][1])}</span></div>` : `<div class="note">점선 칸을 눌러 보세요. 각각 무슨 뜻인지 알려 드려요.</div>`;
    return `<p class="eyebrow">1 · 종목 화면</p><h1>가장 먼저 보이는 화면</h1>
      <p class="what">증권 앱에서 종목을 열면 보이는 첫 화면이에요. 숫자가 많아 보여도 읽는 법은 여섯 가지뿐이에요.</p>
      ${phone(`<button class="hs ${S.seen.px ? "seen" : ""} ${S.hot === "px" ? "on" : ""}" data-a="hot" data-k="px"><small>현재가</small><span class="px ${sgn(c)}">${n0(S.price)}</span></button>
        <div class="grid2">${hs("chg", "전일대비 · 등락률", `${arrow(c)} ${n0(Math.abs(c))} (${c >= 0 ? "+" : ""}${pct.toFixed(2)}%)`, sgn(c))}${hs("prev", "전일 종가", n0(PREV))}
        ${hs("ohl", "시가 · 고가 · 저가", `${n0(DAY.open)} · <span class="up">${n0(DAY.high)}</span> · <span class="down">${n0(DAY.low)}</span>`)}${hs("vol", "거래량", n0(DAY.vol) + "주")}</div>
        ${hs("col", "색깔의 약속", `<span class="up">빨강=오름</span> · <span class="down">파랑=내림</span>`)}`)}
      ${h}
      <p class="small">${n}/6 눌러 봤어요</p>
      ${nav(1, "다음: 호가창 보기 ›")}`;
  };

  // 2) 호가창
  const BKTXT = {
    sell: "파란 줄은 '팔고 싶은 사람들'이 부른 값이에요. 이 값을 내면 지금 바로 살 수 있어요. 위로 갈수록 비싸게 부르는 사람이에요. 오른쪽 숫자는 그 값에 팔겠다는 주식 수(잔량)예요.",
    buy: "빨간 줄은 '사고 싶은 사람들'이 부른 값이에요. 이 값을 받으면 지금 바로 팔 수 있어요. 아래로 갈수록 싸게 부르는 사람이에요. 오른쪽 숫자는 그 값에 사겠다는 주식 수예요.",
  };
  const QZ2 = () => {
    const a1 = book().a[0].p, b1 = S.price;
    return [
      { id: "q2a", q: `현재가가 ${n0(b1)}원이에요. 시장가로 '지금 바로' 사면 처음 얼마에 사게 될까요?`, o: [`${n0(b1)}원 (현재가)`, `${n0(a1)}원 (가장 싸게 파는 사람의 값)`, `${n0(b1 - TICK)}원`], a: 1, why: `사려면 '파는 사람'의 값을 맞춰야 해요. 가장 싸게 파는 사람이 ${n0(a1)}원이에요. 현재가는 '방금 거래된 값'일 뿐 내가 낼 값이 아니에요.` },
      { id: "q2b", q: "같은 순간에 '지금 바로' 팔면 처음 얼마를 받게 될까요?", o: [`${n0(a1)}원`, `${n0(b1)}원 (가장 비싸게 사려는 사람의 값)`, `${n0(b1 - TICK)}원`], a: 1, why: `팔 때는 '사려는 사람' 중 가장 비싸게 부른 값을 받아요. 사는 값(${n0(a1)})과 파는 값(${n0(b1)}) 사이의 ${n0(a1 - b1)}원 차이는 사고팔 때 생기는, 눈에 잘 안 보이는 비용이에요.` },
    ];
  };
  const quiz = (z) => {
    const pick = S.qz[z.id];
    return `<div class="card q"><b>${esc(z.q)}</b><div class="opts">${z.o.map((t, i) => `<button data-a="qz" data-id="${z.id}" data-i="${i}" class="${pick === i ? "pick" : ""} ${pick != null && i === z.a ? "right" : ""}" ${pick != null ? "disabled" : ""}>${esc(t)}</button>`).join("")}</div>
      ${pick != null ? `<div class="ans">${pick === z.a ? "맞아요. " : "아쉬워요. 정답은 " + esc(z.o[z.a].split(" (")[0]) + "이에요. "}${esc(z.why)}</div>` : ""}</div>`;
  };
  const viewBook = () => {
    const bk = book(), a = [...bk.a].reverse();
    const mx = Math.max(...bk.a.map((x) => x.q), ...bk.b.map((x) => x.q));
    const row = (l, side, key) => `<button class="${side} ${S.bookPick === key ? "on" : ""}" data-a="bk" data-k="${side}"><i style="width:${Math.round((l.q / mx) * 52)}%"></i><b>${n0(l.p)}</b><span>${l.q}주</span></button>`;
    const note = S.bookPick ? `<div class="note">${esc(BKTXT[S.bookPick])}</div>` : `<div class="note">줄을 눌러 보면 파란 줄과 빨간 줄이 각각 무슨 뜻인지 알려 드려요.</div>`;
    return `<p class="eyebrow">2 · 호가창</p><h1>사고파는 사람들의 줄</h1>
      <p class="what">시장은 '이 값에 팔겠다'는 사람과 '이 값에 사겠다'는 사람이 줄을 서 있는 곳이에요. 그 줄을 보여 주는 표가 호가창이에요.</p>
      ${phone(`<div class="bk">${a.map((l, i) => row(l, "sell", "sell")).join("")}<div class="mid">현재가 ${n0(S.price)}원</div>${bk.b.map((l) => row(l, "buy", "buy")).join("")}</div>`)}
      ${note}
      ${QZ2().map(quiz).join("")}
      <p class="small">잔량이 적은 줄(얇은 호가)에서 한꺼번에 많이 사면, 위쪽 비싼 줄까지 올라가서 사게 돼요. 3번에서 직접 해 볼 수 있어요.</p>
      ${nav(2, "다음: 주문해 보기 ›")}`;
  };

  // 3) 주문
  const viewOrder = () => {
    const bk = book(), o = S.ord;
    if (o.price == null) o.price = o.side === "buy" ? bk.a[0].p : bk.b[0].p;
    const lim = o.type === "market" ? null : o.price;
    const r = o.side === "buy" ? walk(bk.a, o.qty, lim, "buy") : walk(bk.b, o.qty, lim, "sell");
    const amt = r.fills.reduce((s, f) => s + f.p * f.q, 0);
    const fee = amt * FEE, tax = o.side === "sell" ? amt * TAX : 0;
    const word = o.side === "buy" ? "사기" : "팔기";
    const first = r.fills[0];
    const verdict = !r.fills.length
      ? `<b>바로 체결되지 않아요.</b> ${o.side === "buy" ? "지금 파는 사람들이 부른 값(${n0(bk.a[0].p)}원~)보다 싸게 사겠다고 했기 때문에" : "지금 사려는 사람들이 부른 값보다 비싸게 팔겠다고 했기 때문에"} 줄을 서서 기다려요(미체결).`
      : r.left > 0 ? `<b>일부만 체결돼요.</b> ${fillText(r.fills)} 체결되고, 나머지 ${r.left}주는 ${lim ? "기다려요(미체결)" : "화면 범위를 벗어나 끝나요"}.`
      : r.fills.length > 1 ? `<b>여러 값에 나뉘어 체결돼요.</b> ${fillText(r.fills)}. 처음 보이던 값보다 불리해졌어요.` : `<b>바로 체결돼요.</b> ${fillText(r.fills)}`;
    const conf = S.confirm ? `<div class="card hot"><h2>주문 확인</h2>
        <p><b class="${o.side === "buy" ? "up" : "down"}">${word}</b> · 예시전자 ${o.qty}주 · ${o.type === "market" ? "시장가" : "지정가 " + won(o.price)}</p>
        <p class="small">${amt ? "예상 체결 금액 " + won(amt) + " + 수수료·세금 약 " + won(fee + tax) : "체결 전까지 돈은 묶여만 있어요."}</p>
        <p class="small">실제 앱에서도 이 확인 화면에서 <b>사기/팔기, 수량, 총액</b>을 한 번 더 읽는 습관이 가장 좋은 안전장치예요.</p>
        <div class="seg"><button class="main" data-a="ok" style="flex:1">확인하고 주문</button><button data-a="no" style="flex:1">취소</button></div></div>` : "";
    const pend = S.pend.length ? `<div class="card"><h2>미체결 주문</h2>${S.pend.map((p) => `<div class="row"><span><b class="${p.side === "buy" ? "up" : "down"}">${p.side === "buy" ? "사기" : "팔기"}</b> ${n0(p.p)}원 × ${p.q}주</span><button class="link" data-a="cx" data-id="${p.id}">취소</button></div>`).join("")}<p class="small">이 주문은 가격이 맞을 때까지 계속 남아 있어요. 잊어버리면 며칠 뒤 뜻밖에 체결될 수 있어요.</p></div>` : "";
    return `<p class="eyebrow">3 · 주문</p><h1>사기와 팔기, 두 가지 값</h1>
      <p class="what">가짜 돈 ${won(CASH)}으로 연습해요. 해 볼 것 ① 시장가로 3주 사기 ② 지정가를 50,300원으로 낮춰 사고, 아래 '시간 흐르기'를 눌러 보기 ③ 시장가로 250주 사기(값이 어떻게 변하는지)</p>
      ${phone(`<div class="ord stack">
        <div class="seg"><button class="buy ${o.side === "buy" ? "on" : ""}" data-a="side" data-v="buy">사기</button><button class="sell ${o.side === "sell" ? "on" : ""}" data-a="side" data-v="sell">팔기</button></div>
        <div class="seg"><button class="${o.type === "limit" ? "on" : ""}" data-a="type" data-v="limit">지정가</button><button class="${o.type === "market" ? "on" : ""}" data-a="type" data-v="market">시장가</button></div>
        <p class="small">${o.type === "limit" ? "<b>지정가</b>: 내가 정한 값(이하로 살 때 · 이상으로 팔 때)에만 거래해요. 값이 안 맞으면 기다려요." : "<b>시장가</b>: 값은 따지지 않고 지금 나와 있는 값으로 바로 거래해요. 빠르지만 값이 불리해질 수 있어요."}</p>
        <label class="lab">가격<div class="stp"><button data-a="px" data-v="-1" ${o.type === "market" ? "disabled" : ""}>−</button><input type="number" id="in-px" value="${o.type === "market" ? "" : o.price}" placeholder="시장가" step="${TICK}" ${o.type === "market" ? "disabled" : ""}><button data-a="px" data-v="1" ${o.type === "market" ? "disabled" : ""}>+</button></div></label>
        <label class="lab">수량(주)<div class="stp"><button data-a="qty" data-v="-1">−</button><input type="number" id="in-q" value="${o.qty}" min="1" step="1"><button data-a="qty" data-v="1">+</button></div></label>
        <div class="seg"><button data-a="qty" data-v="10">+10</button><button data-a="qty" data-v="100">+100</button><button data-a="qty" data-v="reset">1주로</button></div>
        <div class="sum"><div class="row"><span>지금 이 주문을 하면</span></div><div>${verdict}</div>
          ${amt ? `<div class="row"><span>체결 금액</span><b>${won(amt)}</b></div><div class="row"><span>수수료${tax ? " · 세금" : ""}(예시)</span><b>${won(fee + tax)}</b></div>${first && o.type === "market" ? `<div class="row"><span>평균 체결 값</span><b>${won(amt / (o.qty - r.left))}</b></div>` : ""}` : ""}</div>
        <button class="main" data-a="ask">${word} 주문하기</button></div>`)}
      ${conf}${pend}
      <div class="row"><button data-a="time" style="flex:1">⏱ 시간 흐르기 (예시)</button></div>
      <p class="small">'시간 흐르기'를 누르면 값이 예시대로 움직여요. 실제 값은 이렇게 정해진 규칙 없이 움직여요.</p>
      ${S.log.length ? `<div class="log">${S.log.map((m) => `<div>${esc(m)}</div>`).join("")}</div>` : ""}
      <p class="small">내 주문이 체결되면 현재가가 마지막 체결 값으로 바뀌어요. 큰 주문일수록 값을 움직이는 힘이 커요(예시).</p>
      ${nav(3, "다음: 내 계좌 보기 ›")}`;
  };

  // 4) 계좌
  const GLOSS = [
    ["예수금 · 주문가능금액", "계좌에 들어 있는 돈이에요. 걸어 둔 주문(미체결)에 묶인 돈은 '주문가능금액'에서 빠져요."],
    ["평균단가", "여러 번 나눠 샀다면 평균 얼마에 샀는지예요. 이 값보다 현재가가 높으면 평가이익, 낮으면 평가손실이에요."],
    ["평가금액", "지금 현재가로 모두 팔면 받을 금액을 '추정'한 값이에요. 실제로 팔 때 받는 돈과는 조금 달라요."],
    ["평가손익", "아직 팔지 않은 상태의 이익 · 손실이에요. 현재가가 변하면 계속 바뀌고, 팔기 전에는 '확정'이 아니에요."],
    ["실현손익", "실제로 팔아서 확정된 이익 · 손실이에요. 수수료와 세금까지 뺀 값이에요."],
  ];
  const viewAcct = () => {
    const hold = S.qty > 0, avg = hold ? S.cost / S.qty : 0, ev = S.qty * S.price, pl = ev - S.cost, pct = hold ? (pl / S.cost) * 100 : 0;
    const body = hold
      ? `<div class="row"><span class="small">평가손익</span></div><div class="px ${sgn(pl)}">${pl > 0 ? "+" : ""}${n0(pl)}원</div><div class="${sgn(pl)}">${arrow(pl)} ${pl >= 0 ? "+" : ""}${pct.toFixed(2)}%</div>
         <div class="sum"><div class="row"><span>보유 수량</span><b>${n0(S.qty)}주</b></div><div class="row"><span>평균단가</span><b>${won(avg)}</b></div><div class="row"><span>현재가</span><b>${won(S.price)}</b></div><div class="row"><span>평가금액</span><b>${won(ev)}</b></div></div>`
      : `<p class="small">아직 가진 주식이 없어요. 3번 '주문'에서 몇 주 사고 오세요.</p>`;
    return `<p class="eyebrow">4 · 내 계좌</p><h1>내 돈이 어떻게 보이나</h1>
      <p class="what">산 뒤에는 '평가손익'이 계속 바뀌어요. 이 숫자가 내 기분을 크게 흔들기 때문에, 무슨 뜻인지 정확히 아는 게 중요해요.</p>
      ${phone(`${body}<div class="sum"><div class="row"><span>주문가능금액</span><b>${won(avail())}</b></div><div class="row"><span>실현손익</span><b class="${sgn(S.realized)}">${S.realized > 0 ? "+" : ""}${n0(S.realized)}원</b></div><div class="row"><span>낸 수수료·세금(예시)</span><b>${won(S.paid)}</b></div></div>`)}
      <div class="seg"><button data-a="time" style="flex:1">⏱ 시간 흐르기</button><button data-a="go" data-i="2" style="flex:1">주문하러 가기</button></div>
      <div class="note">${hold ? "‘시간 흐르기’를 누르며 평가손익이 오르내리는 걸 봐요. 아직 팔지 않았으니 이 숫자는 <b>종이 위의 숫자</b>예요. 값이 내려갔을 때 마음이 어떤지도 느껴 보세요. (<a href=\"drop.html\">하락 체험</a>에서 더 해 볼 수 있어요)" : "산 뒤에 이 화면에서 평가손익이 시간에 따라 어떻게 변하는지 볼 수 있어요."}</div>
      <div class="card"><h2>이 화면의 낯선 말</h2><ul class="flags">${GLOSS.map((g) => `<li><b>${esc(g[0])}</b><small>${esc(g[1])}</small></li>`).join("")}</ul></div>
      ${nav(4, "다음: 흔한 실수 점검 ›")}`;
  };

  // 5) 실수
  const QZ5 = [
    { id: "m1", q: "10주만 사려 했는데 확인 화면의 총액이 예상(약 50만 원)의 열 배인 507만 원이에요. 어떻게 할까요?", o: ["그냥 누른다. 앱이 맞을 것이다", "취소하고 수량(0이 하나 더 들어갔는지)부터 다시 본다", "일단 사고 나중에 판다"], a: 1, why: "수량 칸에 0을 하나 더 넣는 건 아주 흔한 실수예요. 확인 화면의 총액이 내 예상과 다르면 반드시 멈춰요." },
    { id: "m2", q: "하루 거래가 아주 적은 종목을 급하게 사야 해요. 시장가와 지정가 중 어느 쪽이 더 안전할까요?", o: ["시장가(바로 되니까)", "지정가(내가 낼 최고 값을 정해 두니까)"], a: 1, why: "거래가 적으면 호가창이 얇아서 시장가 주문이 위쪽 비싼 줄까지 올라가며 체결돼요. 지정가는 '이 값 넘어서는 안 산다'는 안전선이 돼요." },
    { id: "m3", q: "어제 걸어 둔 지정가 주문이 아직 체결되지 않은 채 남아 있어요. 오늘 값은 많이 달라졌어요. 무엇을 해야 할까요?", o: ["그대로 둔다. 알아서 되겠지", "미체결 주문 목록을 확인하고, 이유가 사라졌으면 취소 · 수정한다"], a: 1, why: "미체결 주문은 취소하기 전까지 남아요. 사정이 바뀐 줄 모르고 오래된 주문이 체결되는 일이 생겨요." },
    { id: "m4", q: "내 돈 100만 원으로 '신용'(증권사에서 돈을 빌리는 것)을 써서 200만 원어치를 샀어요. 값이 10% 내리면 내 손실은?", o: ["10만 원", "20만 원 (내 돈의 20%)", "0원"], a: 1, why: "200만 원의 10%인 20만 원을 잃고, 빌린 돈의 이자도 따로 내요. 크게 내리면 증권사가 강제로 팔아 버리기도 해요. 빌려서 사는 건 오를 때의 이익도, 내릴 때의 손실도 키워요." },
  ];
  const viewMistake = () => `<p class="eyebrow">5 · 흔한 실수</p><h1>앱에서 실수하기 쉬운 곳</h1>
      <p class="what">투자 실력보다 '손가락 실수'로 손해 보는 일이 더 흔해요. 대표적인 네 곳을 짚어 볼게요.</p>
      ${QZ5.map(quiz).join("")}
      <div class="card q"><b>화면이 온통 파랗게 변했고, 손이 '팔기'로 가요.</b>
        <p class="small">정답은 없어요. 이럴 때 해 볼 수 있는 것들이에요.</p>
        <ul class="flags"><li>주문 전에 10분 멈추고, 내가 이 종목을 산 이유를 다시 읽기<small><a href="check.html">사기 전 점검 카드</a>에 적어 둔 이유가 있으면 그것부터 보세요.</small></li><li>같은 상황을 미리 연습해 보기<small><a href="drop.html">하락 체험</a>에서 값이 떨어질 때 내 마음이 어떤지 안전하게 겪어 볼 수 있어요.</small></li></ul></div>
      <div class="note">이제 앱 화면은 낯설지 않아요. 다음엔 <a href="spot.html">무조건 오른대요 감별 연습</a>으로 '권유하는 글'을 보는 눈을 길러 보세요.</div>
      ${disc}`;

  const viewIntro = () => `<p class="eyebrow">증권 앱 화면 투어</p><h1>앱을 열면 보이는 것들</h1>
      <p class="what">증권 앱을 처음 열면 숫자와 색이 많아 어렵게 느껴져요. 가짜 앱 화면에서 가짜 돈 ${won(CASH)}으로 눌러 보며 하나씩 익혀요. 아는 것이 없어도 괜찮아요.</p>
      <div class="card"><h2>이런 걸 해 봐요</h2><ul class="flags"><li>1 종목 화면<small>현재가 · 전일대비 · 거래량이 뭔지</small></li><li>2 호가창<small>'지금 사는 값'과 '지금 파는 값'이 왜 다른지</small></li><li>3 주문<small>지정가와 시장가, 사기 · 팔기, 미체결</small></li><li>4 내 계좌<small>평가손익이 무슨 뜻인지</small></li><li>5 흔한 실수<small>잘못 눌러서 생기는 손해 막기</small></li></ul></div>
      <button class="main" data-a="go" data-i="0">시작하기</button>
      ${disc}`;

  const render = () => {
    const v = [viewStock, viewBook, viewOrder, viewAcct, viewMistake][S.step];
    $("#app").innerHTML = S.step < 0 ? viewIntro() : tabs() + v();
  };

  $("#app").addEventListener("click", (e) => {
    const b = e.target.closest("[data-a]"); if (!b) return;
    const a = b.dataset.a, o = S.ord;
    if (a === "go") { S.step = +b.dataset.i; S.confirm = false; }
    else if (a === "hot") { S.hot = b.dataset.k; S.seen[b.dataset.k] = 1; }
    else if (a === "bk") S.bookPick = b.dataset.k;
    else if (a === "qz") S.qz[b.dataset.id] = +b.dataset.i;
    else if (a === "side") { o.side = b.dataset.v; o.price = null; S.confirm = false; }
    else if (a === "type") { o.type = b.dataset.v; S.confirm = false; }
    else if (a === "px") o.price = Math.max(TICK, (o.price || S.price) + +b.dataset.v * TICK);
    else if (a === "qty") { const v = b.dataset.v; o.qty = v === "reset" ? 1 : Math.max(1, o.qty + +v); }
    else if (a === "ask") S.confirm = true;
    else if (a === "no") S.confirm = false;
    else if (a === "ok") { place({ ...o }); S.confirm = false; }
    else if (a === "cx") { S.pend = S.pend.filter((p) => String(p.id) !== b.dataset.id); say("↩ 걸어 둔 주문을 취소했어요."); }
    else if (a === "time") { tick(); o.price = null; }
    render();
    if (a === "go") window.scrollTo(0, 0);
  });
  $("#app").addEventListener("change", (e) => {
    const t = e.target;
    if (t.id === "in-px") S.ord.price = Math.max(TICK, Math.round((+t.value || S.price) / TICK) * TICK);
    else if (t.id === "in-q") S.ord.qty = Math.max(1, Math.min(100000, Math.floor(+t.value || 1)));
    else return;
    S.confirm = false; render();
  });
  render();
})();
