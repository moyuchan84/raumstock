// 🏪 우리 집 가게 놀이 — 폰 한 대를 가운데 두고 가족이 마주 보고 하는 주식 놀이.
// 규칙 설명과 종이로 하는 방법: docs/SHOP_GAME.md (숫자를 바꾸면 문서도 같이 고쳐요)
// 위쪽 RULES는 화면 없이 도는 규칙, 아래쪽은 화면이에요.
(() => {
  const RULES = (() => {
    const C = { years: 4, pieces: 10, ownerPieces: 4, investorCoins: 20, ownerCoins: 8, baseProfit: 8, prices: [2, 3, 4] };
    const CHOICES = {
      oven: { name: "새 오븐 사기", cost: 6, perm: 2, temp: 0, say: "빵을 더 많이 구워요. 올해부터 해마다 이익 +2" },
      ad: { name: "광고하기", cost: 3, perm: 0, temp: 3, say: "손님이 잠깐 늘어요. 올해 이익만 +3" },
      save: { name: "아껴 두기", cost: 0, perm: 0, temp: 0, say: "돈을 금고에 그대로 둬요" },
    };
    // perm: 올해부터 계속 / temp: 올해만
    const EVENTS = [
      { t: "동네에 학교가 생겼어요", d: "아침마다 학생 손님이 와요.", perm: 3, temp: 0 },
      { t: "단골손님이 늘었어요", d: "한 번 온 손님이 또 와요.", perm: 2, temp: 0 },
      { t: "빵집이 TV에 나왔어요", d: "올해만 줄이 길게 섰어요.", perm: 0, temp: 6 },
      { t: "새로 만든 빵이 인기예요", d: "올해 많이 팔렸어요.", perm: 0, temp: 4 },
      { t: "조용한 한 해였어요", d: "특별한 일 없이 평소처럼 팔았어요.", perm: 0, temp: 0 },
      { t: "비가 자주 왔어요", d: "올해는 손님이 덜 나왔어요.", perm: 0, temp: -3 },
      { t: "밀가루값이 올랐어요", d: "올해 빵 만드는 돈이 더 들었어요.", perm: 0, temp: -4 },
      { t: "오븐이 고장 났어요", d: "고치는 동안 빵을 못 구웠어요.", perm: 0, temp: -5 },
      { t: "전기요금이 올랐어요", d: "이제 해마다 돈이 더 들어요.", perm: -2, temp: 0 },
      { t: "옆에 큰 빵집이 생겼어요", d: "손님을 나눠 갖게 됐어요.", perm: -3, temp: 0 },
    ];

    function newGame(names, random = Math.random) {
      const deck = EVENTS.map((_, i) => i);
      for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
      return {
        v: 1, phase: "ipo", year: 1, perm: 0, vault: 0, price: 0, ipoPrice: 0, deck: deck.slice(0, C.years), trades: [], years: [],
        players: names.map((name, i) => ({ name, owner: i === 0, cash: i === 0 ? C.ownerCoins : C.investorCoins, pieces: i === 0 ? C.ownerPieces : 0, start: i === 0 ? C.ownerCoins : C.investorCoins, dividends: 0, stars: 0 })),
      };
    }
    const held = (s) => s.players.reduce((n, p) => n + p.pieces, 0);
    const unsold = (s) => C.pieces - held(s);

    // 처음 팔기(상장). buys[i] = i번째 사람이 사는 조각 수 (사장은 0)
    function ipo(s, price, buys) {
      const total = buys.reduce((a, b) => a + b, 0);
      if (s.phase !== "ipo" || !C.prices.includes(price) || total > unsold(s)) return false;
      if (s.players.some((p, i) => buys[i] < 0 || buys[i] * price > p.cash || (p.owner && buys[i]))) return false;
      s.players.forEach((p, i) => { p.cash -= buys[i] * price; p.pieces += buys[i]; });
      s.vault += total * price;
      s.price = s.ipoPrice = price;
      s.phase = "decide";
      return true;
    }

    // 사장의 결정 → 사건 카드 → 올해 이익
    function decide(s, key) {
      const c = CHOICES[key];
      if (s.phase !== "decide" || !c || c.cost > s.vault) return false;
      const ev = EVENTS[s.deck[s.year - 1]];
      s.vault -= c.cost;
      s.perm += c.perm + ev.perm;
      const profit = C.baseProfit + s.perm + c.temp + ev.temp;
      s.vault = Math.max(0, s.vault + profit);
      s.years.push({ year: s.year, choice: key, event: s.deck[s.year - 1], profit, dividend: 0, price: s.price });
      s.phase = "report";
      return true;
    }
    const toDividend = (s) => { if (s.phase === "report") s.phase = "dividend"; };

    function dividend(s, per) {
      const cost = per * held(s);
      if (s.phase !== "dividend" || ![0, 1, 2].includes(per) || cost > s.vault) return false;
      s.vault -= cost;
      s.players.forEach((p) => { p.cash += per * p.pieces; p.dividends += per * p.pieces; });
      s.years.at(-1).dividend = per;
      s.trades = [];
      s.phase = "market";
      return true;
    }

    // 장터: 말로 흥정한 뒤 적어요. 마지막 거래값이 '지금 주식값'
    function trade(s, from, to, qty, price) {
      const a = s.players[from], b = s.players[to];
      if (s.phase !== "market" || !a || !b || from === to || !(qty >= 1) || !(price >= 1) || qty > a.pieces || qty * price > b.cash) return false;
      s.trades.push({ from, to, qty, price, before: s.price });
      a.pieces -= qty; b.pieces += qty; a.cash += qty * price; b.cash -= qty * price;
      s.price = price;
      return true;
    }
    function undo(s) {
      const t = s.phase === "market" && s.trades.pop();
      if (!t) return false;
      const a = s.players[t.from], b = s.players[t.to];
      a.pieces += t.qty; b.pieces -= t.qty; a.cash -= t.qty * t.price; b.cash += t.qty * t.price;
      s.price = t.before;
      return true;
    }
    function closeMarket(s) { if (s.phase === "market") { s.years.at(-1).price = s.price; s.phase = "reason"; } }

    // 이유를 말한 사람은 별 하나. 사고팔았든 가만히 있었든 똑같아요
    function finishYear(s, said) {
      if (s.phase !== "reason") return false;
      s.players.forEach((p, i) => { if (said[i]) p.stars += 1; });
      if (s.year >= C.years) s.phase = "end";
      else { s.year += 1; s.phase = "decide"; }
      return true;
    }
    const worth = (s, p) => p.cash + p.pieces * s.price;
    return { C, CHOICES, EVENTS, newGame, held, unsold, ipo, decide, toDividend, dividend, trade, undo, closeMarket, finishYear, worth };
  })();

  if (typeof module !== "undefined" && module.exports) module.exports = RULES;
  if (typeof document === "undefined") return;

  // ---------- 화면 ----------
  const KEY = "raum.shop.v1";
  const { C, CHOICES, EVENTS } = RULES;
  const $ = (q) => document.querySelector(q);
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const ic = (n) => window.RAUM_ICONS.svg(n);
  const REASONS = ["가게가 더 잘될 것 같아서", "가게가 걱정돼서", "값이 싸 보여서", "값이 비싸 보여서", "배당을 받고 싶어서", "동전이 필요하거나 모자라서", "남들이 해서", "그 밖의 이유 (말로 했어요)"];

  let S = load();
  let setup = { names: ["", "", ""] };
  let ui = {};
  function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); return s?.v === 1 ? s : null; } catch { return null; } }
  function save() { try { S ? localStorage.setItem(KEY, JSON.stringify(S)) : localStorage.removeItem(KEY); } catch { /* 저장이 막혀 있어도 놀이는 돼요 */ } }

  const owner = () => S.players[0];
  const who = (p) => `${esc(p.name)}${p.owner ? " 사장" : ""}`;
  const head = (step, title, say) => `<p class="eyebrow">${step}</p><h1>${title}</h1><p class="say">${say}</p>`;
  const word = (w, mean) => `<p class="word"><b>어른들 말로는 '${w}'</b>${mean}</p>`;
  const next = (act, label, off = false) => `<button class="main" data-act="${act}" ${off ? "disabled" : ""}>${label}</button>`;
  const stepper = (key, val, min, max, label) => `<div class="step"><button data-act="step" data-k="${key}" data-d="-1" data-min="${min}" data-max="${max}" ${val <= min ? "disabled" : ""} aria-label="${label} 줄이기">−</button><output>${val}</output><button data-act="step" data-k="${key}" data-d="1" data-min="${min}" data-max="${max}" ${val >= max ? "disabled" : ""} aria-label="${label} 늘리기">+</button></div>`;

  const status = () => `
    <section class="board" aria-label="지금 상태">
      <dl><div><dt>가게 금고</dt><dd>${S.vault}</dd></div><div><dt>조각 한 개 값</dt><dd>${S.price}</dd></div><div><dt>안 팔린 조각</dt><dd>${RULES.unsold(S)}</dd></div></dl>
      <table><thead><tr><th>이름</th><th>동전</th><th>조각</th><th>별</th></tr></thead>
      <tbody>${S.players.map((p) => `<tr><td>${who(p)}</td><td>${p.cash}</td><td>${p.pieces}</td><td>${p.stars}</td></tr>`).join("")}</tbody></table>
    </section>`;

  const views = {
    setup: () => `
      <div class="hero">${ic("shop")}<p class="eyebrow">RAUMSTOCK · FAMILY</p><h1>우리 집 가게 놀이</h1><p>한 사람은 빵집 사장, 나머지는 투자자.<br>폰 한 대를 가운데 두고 15분이면 한 판.</p></div>
      <section class="card"><h2>누가 같이 하나요?</h2><p class="muted">2~6명. 첫 번째 사람이 빵집 사장이에요.</p>
        ${setup.names.map((n, i) => `<label class="name"><span>${i === 0 ? "사장" : `투자자 ${i}`}</span><input data-name="${i}" value="${esc(n)}" maxlength="8" placeholder="이름" autocomplete="off"></label>`).join("")}
        <div class="row">${setup.names.length < 6 ? `<button data-act="add">사람 더하기</button>` : ""}${setup.names.length > 2 ? `<button data-act="remove">한 명 빼기</button>` : ""}</div>
      </section>
      ${next("start", "빵집 열기")}
      <p class="note">놀이용 동전이에요. 진짜 돈이나 투자 권유가 아니에요.</p>`,

    ipo: () => {
      const price = ui.price ?? 3, buys = S.players.map((_, i) => ui[`buy${i}`] ?? 0);
      const left = RULES.unsold(S) - buys.reduce((a, b) => a + b, 0);
      return `${head("처음 한 번", "빵집 조각 팔기", `빵집을 똑같은 조각 ${C.pieces}개로 나눴어요. 사장 ${esc(owner().name)}님이 ${C.ownerPieces}개를 갖고, ${C.pieces - C.ownerPieces}개를 팔아요. 판 돈은 가게 금고에 들어가 빵집을 키우는 데 써요.`)}
        ${word("주식 · 상장", "회사의 조각이 '주식', 회사가 조각을 처음 내놓고 파는 일이 '상장'이에요.")}
        <section class="card"><h2>1. 사장이 값을 정해요</h2><div class="seg">${C.prices.map((p) => `<button data-act="price" data-p="${p}" class="${p === price ? "on" : ""}" aria-pressed="${p === price}">조각당 ${p}동전</button>`).join("")}</div></section>
        <section class="card"><h2>2. 몇 개 살지 정해요</h2><p class="muted">남은 조각 ${left}개. 안 사도 괜찮아요.</p>
          ${S.players.map((p, i) => (p.owner ? "" : `<div class="line"><div><b>${who(p)}</b><small>동전 ${p.cash - buys[i] * price}개 남음</small></div>${stepper(`buy${i}`, buys[i], 0, Math.min(buys[i] + left, Math.floor(p.cash / price)), `${esc(p.name)} 조각`)}</div>`)).join("")}
        </section>
        ${next("ipo", "이대로 팔기", left < 0 || buys.some((n, i) => n * price > S.players[i].cash))}`;
    },

    decide: () => `${head(`${S.year}년째 · 사장 차례`, `${esc(owner().name)} 사장님, 올해 뭘 할까요?`, `금고에 ${S.vault}동전이 있어요. 모두에게 왜 그렇게 정했는지 말해 주세요.`)}
      <div class="choices">${Object.entries(CHOICES).map(([k, c]) => `<button data-act="decide" data-c="${k}" ${c.cost > S.vault ? "disabled" : ""}><b>${c.name}${c.cost ? ` · ${c.cost}동전` : ""}</b><small>${c.say}</small></button>`).join("")}</div>
      ${status()}`,

    report: () => {
      const y = S.years.at(-1), ev = EVENTS[y.event];
      const effect = ev.perm ? `올해부터 해마다 이익 ${ev.perm > 0 ? "+" : ""}${ev.perm}` : ev.temp ? `올해만 이익 ${ev.temp > 0 ? "+" : ""}${ev.temp}` : "이익 변화 없음";
      return `${head(`${S.year}년째 · 소식`, ev.t, ev.d)}
        <p class="effect ${ev.perm + ev.temp > 0 ? "up" : ev.perm + ev.temp < 0 ? "down" : ""}">${effect}</p>
        <section class="card center"><p class="muted">올해 빵집 성적표</p><p class="big">${y.profit >= 0 ? `${y.profit}동전 남겼어요` : `${-y.profit}동전 손해 봤어요`}</p><p class="muted">금고에는 지금 ${S.vault}동전</p></section>
        ${word("이익", "빵을 팔아 번 돈에서 쓴 돈을 빼고 남은 것이에요. 회사의 '실력'을 보여 줘요.")}
        ${next("toDividend", "다음")}`;
    },

    dividend: () => `${head(`${S.year}년째 · 사장 차례`, "번 돈을 나눠 줄까요?", `조각 한 개마다 몇 동전을 줄지 정해요. 지금 사람들이 가진 조각은 ${RULES.held(S)}개예요.`)}
      <div class="choices">${[0, 1, 2].map((n) => `<button data-act="dividend" data-n="${n}" ${n * RULES.held(S) > S.vault ? "disabled" : ""}><b>${n ? `조각마다 ${n}동전` : "이번엔 안 나눠요"}</b><small>${n ? `금고에서 ${n * RULES.held(S)}동전이 나가요` : "금고에 남겨 빵집을 키울 수 있어요"}</small></button>`).join("")}</div>
      ${word("배당", "회사가 번 돈의 일부를 조각 주인에게 나눠 주는 것이에요.")}
      ${status()}`,

    market: () => {
      const n = S.players.length;
      const from = Math.min(ui.from ?? 0, n - 1), to = Math.min(ui.to ?? 1, n - 1);
      const a = S.players[from], b = S.players[to];
      const qty = ui.qty ?? 1, price = ui.tprice ?? S.price;
      const why = from === to ? "파는 사람과 사는 사람이 같아요" : qty > a.pieces ? `${esc(a.name)}님 조각이 ${a.pieces}개뿐이에요` : qty * price > b.cash ? `${esc(b.name)}님 동전이 ${b.cash}개뿐이에요` : "";
      const pick = (key, cur) => `<div class="seg wrap">${S.players.map((p, i) => `<button data-act="pick" data-k="${key}" data-i="${i}" class="${i === cur ? "on" : ""}" aria-pressed="${i === cur}">${who(p)}</button>`).join("")}</div>`;
      return `${head(`${S.year}년째 · 장터`, "서로 사고팔아요", "먼저 말로 흥정해요. \"나 이 조각 4동전에 팔게!\" 둘 다 좋다고 하면 아래에 적어요. 안 해도 괜찮아요.")}
        <section class="card">
          <h2>파는 사람</h2>${pick("from", from)}
          <h2>사는 사람</h2>${pick("to", to)}
          <div class="line"><b>조각 수</b>${stepper("qty", qty, 1, C.pieces, "조각 수")}</div>
          <div class="line"><b>조각당 동전</b>${stepper("tprice", price, 1, 30, "값")}</div>
          <p class="warn" role="status">${why}</p>
          <button class="sub" data-act="trade" ${why ? "disabled" : ""}>거래 적기 · 모두 ${qty * price}동전</button>
        </section>
        ${S.trades.length ? `<section class="card"><h2>올해 거래</h2><ul class="log">${S.trades.map((t) => `<li>${esc(S.players[t.from].name)} → ${esc(S.players[t.to].name)} · ${t.qty}개 · 조각당 ${t.price}</li>`).join("")}</ul><button class="link" data-act="undo">마지막 거래 지우기</button></section>` : ""}
        ${word("주가", "마지막에 사고판 값이 '지금 주식값'이에요. 누가 정해 주지 않고, 두 사람이 좋다고 하면 정해져요.")}
        ${status()}
        ${next("close", "장터 닫기")}`;
    },

    reason: () => `${head(`${S.year}년째 · 이야기`, "왜 그렇게 했어요?", "한 사람씩 소리 내어 말하고 하나를 골라요. 사고팔지 않았어도 이유가 있어요. 말하면 별 하나.")}
      ${S.players.map((p, i) => {
        const bought = S.trades.some((t) => t.to === i), sold = S.trades.some((t) => t.from === i);
        const did = bought && sold ? "사고팔았어요" : bought ? "샀어요" : sold ? "팔았어요" : "그대로 뒀어요";
        return `<section class="card"><h2>${who(p)} <small>${did}</small></h2><div class="seg wrap">${REASONS.map((r, k) => `<button data-act="why" data-i="${i}" data-r="${k}" class="${ui[`why${i}`] === k ? "on" : ""}" aria-pressed="${ui[`why${i}`] === k}">${r}</button>`).join("")}</div></section>`;
      }).join("")}
      ${next("finish", S.year >= C.years ? "결과 보기" : `${S.year + 1}년째로`)}`,

    end: () => {
      const top = Math.max(1, ...S.years.map((y) => Math.max(Math.abs(y.profit), y.price)));
      const bar = (v, cls) => `<i class="${cls}${v < 0 ? " neg" : ""}" style="height:${Math.round((Math.abs(v) / top) * 100)}%"></i>`;
      return `${head("4년이 지났어요", "빵집 이야기를 돌아봐요", "누가 이겼는지는 정하지 않아요. 실력(이익)과 값(주가)이 같이 움직였는지 함께 봐요.")}
        <section class="card"><div class="legend"><span class="p">실력(이익)</span><span class="v">값(조각 한 개)</span></div>
          <div class="chart">${S.years.map((y) => `<figure><div class="bars">${bar(y.profit, "p")}${bar(y.price, "v")}</div><figcaption>${y.year}년<br><small>이익 ${y.profit} · 값 ${y.price}</small></figcaption></figure>`).join("")}</div>
          <p class="muted">처음 판 값은 ${S.ipoPrice}동전이었어요. 빗금 막대는 손해 본 해예요.</p></section>
        <section class="card"><h2>우리 가족</h2><table><thead><tr><th>이름</th><th>처음</th><th>지금</th><th>받은 배당</th><th>별</th></tr></thead>
          <tbody>${S.players.map((p) => `<tr><td>${who(p)}</td><td>${p.start}${p.owner ? ` +조각 ${C.ownerPieces}` : ""}</td><td>${RULES.worth(S, p)}</td><td>${p.dividends}</td><td>${p.stars}</td></tr>`).join("")}</tbody></table>
          <p class="muted">'지금' = 가진 동전 + 조각 × 마지막 값. 조각 값은 아직 팔지 않았으니 바뀔 수 있어요. 사장은 처음에 조각 ${C.ownerPieces}개도 갖고 시작했어요.</p></section>
        <section class="card"><h2>같이 이야기해요</h2><ol>
          <li>이익이 늘었는데 값은 안 오른 해가 있었나요? 왜일까요?</li>
          <li>배당을 안 나눠 줬을 때 기분이 어땠나요? 그 돈은 어디에 있나요?</li>
          <li>남들이 사서 따라 산 적이 있나요?</li>
          <li>진짜 회사라면, 사기 전에 무엇을 알아보고 싶나요?</li></ol></section>
        ${next("again", "같은 사람들과 한 판 더")}
        <button class="link" data-act="quit">이름부터 다시</button>`;
    },
  };

  function render() {
    const phase = S ? S.phase : "setup";
    $("#app").innerHTML = views[phase]() + (S && phase !== "end" ? `<button class="link" data-act="quit">${ui.quit ? "한 번 더 누르면 이번 판이 지워져요" : "그만두고 처음으로"}</button>` : "");
    const mark = `${phase}:${S?.year ?? 0}`;
    if (mark !== render.last) { render.last = mark; window.scrollTo(0, 0); }
  }

  const acts = {
    add: () => setup.names.push(""),
    remove: () => setup.names.pop(),
    start: () => { S = RULES.newGame(setup.names.map((n, i) => n.trim() || (i === 0 ? "사장" : `투자자${i}`))); ui = {}; },
    again: () => { S = RULES.newGame(S.players.map((p) => p.name)); ui = {}; },
    quit: () => {
      if (S.phase !== "end" && !ui.quit) { ui.quit = true; return; }
      setup.names = S.players.map((p) => p.name); S = null; ui = {};
    },
    price: (d) => { ui = { price: Number(d.p) }; },
    step: (d) => {
      const cur = d.k === "tprice" ? ui.tprice ?? S.price : d.k === "qty" ? ui.qty ?? 1 : ui[d.k] ?? 0;
      ui[d.k] = Math.max(Number(d.min), Math.min(Number(d.max), cur + Number(d.d)));
    },
    ipo: () => { if (RULES.ipo(S, ui.price ?? 3, S.players.map((_, i) => ui[`buy${i}`] ?? 0))) ui = {}; },
    decide: (d) => RULES.decide(S, d.c),
    toDividend: () => RULES.toDividend(S),
    dividend: (d) => { if (RULES.dividend(S, Number(d.n))) ui = {}; },
    pick: (d) => { ui[d.k] = Number(d.i); },
    trade: () => { if (RULES.trade(S, ui.from ?? 0, ui.to ?? 1, ui.qty ?? 1, ui.tprice ?? S.price)) { ui.qty = 1; delete ui.tprice; } },
    undo: () => { RULES.undo(S); delete ui.tprice; },
    close: () => { RULES.closeMarket(S); ui = {}; },
    why: (d) => { const k = `why${d.i}`; ui[k] = ui[k] === Number(d.r) ? undefined : Number(d.r); },
    finish: () => { if (RULES.finishYear(S, S.players.map((_, i) => ui[`why${i}`] !== undefined))) ui = {}; },
  };

  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]");
    if (!b || b.disabled) return;
    if (b.dataset.act !== "quit") delete ui.quit;
    acts[b.dataset.act](b.dataset);
    save();
    render();
  });
  document.addEventListener("input", (e) => { if (e.target.dataset.name !== undefined) setup.names[e.target.dataset.name] = e.target.value; });
  render();
})();
