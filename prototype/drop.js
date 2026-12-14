// 얼마나 떨어져도 버틸까? — 진짜 가격 기록을 한 구간씩 넘기며 "내 돈이 줄어드는 느낌"을 미리 겪어 봐요.
// 연도와 회사 이름은 끝날 때까지 숨겨요 (결과를 알고 하면 연습이 되지 않아요). 점수도, 정답도 없어요. 설명은 docs/PRE_BUY_CHECK.md
(() => {
  const $ = (q) => document.querySelector(q);
  const R = window.RAUM_RISK, D = window.RAUM_DAILY, L = window.RAUM_LONG;
  const s20 = D.dates.findIndex((d) => d >= "2020-01-02");
  const day = (sym) => D.prices[sym].slice(s20);
  // 일부러 고른 사례예요: 크게 떨어졌다가 되돌아온 것, 끝내 못 돌아온 것, 올랐다가 크게 내린 것이 섞여 있어요
  const SCEN = [
    { id: "basket", name: "미국 큰 회사 500곳 모음", kind: "바구니", ys: L.spy2007.prices, unit: "month", real: "S&P 500 · 2007~2016년" },
    { id: "tech", name: "스마트폰을 만드는 큰 기술 회사", kind: "가게 하나", ys: L.aapl2007.prices, unit: "month", real: "애플 · 2007~2016년" },
    { id: "video", name: "화상 회의 서비스 회사", kind: "가게 하나", ys: day("ZM"), unit: "day", real: "줌 · 2020년" },
    { id: "cruise", name: "크루즈 여행 회사", kind: "가게 하나", ys: day("CCL"), unit: "day", real: "카니발 · 2020년" },
    { id: "insure", name: "큰 보험 회사", kind: "가게 하나", ys: L.aig2007.prices, unit: "month", real: "AIG · 2007~2016년" },
  ];
  const sc = (id) => SCEN.find((s) => s.id === id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const won = (v) => (v >= 1e8 ? `${(v / 1e8).toFixed(1)}억 원` : v >= 1e4 ? `${Math.round(v / 1e4).toLocaleString("ko-KR")}만 원` : `${Math.round(v).toLocaleString("ko-KR")}원`);
  const cls = (r) => (r > 0.005 ? "up" : r < -0.005 ? "down" : "flat");
  const drawdown = (ys) => { let pk = ys[0], m = 0; for (const v of ys) { pk = Math.max(pk, v); m = Math.min(m, v / pk - 1); } return m; };
  const low = (ys) => Math.min(...ys) / ys[0] - 1;
  const elapsed = (s, i) => {
    if (s.unit === "day") return i ? `${Math.max(1, Math.round(i / 5))}주째` : "시작";
    const y = Math.floor(i / 12), m = i % 12;
    return i ? [y ? `${y}년` : "", m ? `${m}개월` : ""].filter(Boolean).join(" ") + "째" : "시작";
  };

  // 넘겨 볼 지점: 일정한 간격 + 가장 낮은 곳 + 처음으로 −10%, −20%… 아래로 내려간 곳 + 마지막
  function checkpoints(ys) {
    const n = ys.length, step = Math.max(1, Math.round(n / 14)), keep = new Set([n - 1]);
    let lo = 0;
    ys.forEach((v, i) => { if (v < ys[lo]) lo = i; });
    keep.add(lo);
    const set = new Set(keep);
    for (let i = step; i < n; i += step) set.add(i);
    for (const t of [0.9, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.2, 0.1]) { const i = ys.findIndex((v) => v / ys[0] <= t); if (i > 0) set.add(i); }
    const gap = Math.max(1, Math.round(step / 4)), out = [];
    for (const i of [...set].sort((a, b) => a - b)) {
      if (!keep.has(i) && out.length && i - out.at(-1) < gap) continue;
      out.push(i);
    }
    return out;
  }

  let amount = 3_000_000;
  let S = null; // { s, amount, cps, ci, anx, sold, done }

  function chart(s, i) {
    const part = s.ys.slice(0, i + 1).map((v) => v / s.ys[0]);
    const lo = Math.min(...part, 1) - 0.04, hi = Math.max(...part, 1) + 0.04, n = s.ys.length - 1;
    const X = (k) => (k / n * 190 + 5).toFixed(1), Y = (v) => (95 - (v - lo) / (hi - lo) * 90).toFixed(1);
    const last = part.at(-1), c = last >= 1 ? "var(--up)" : "var(--down)";
    return `<svg class="chart" viewBox="0 0 200 100" role="img" aria-label="지금까지의 값 변화 그래프"><line class="base" x1="5" x2="195" y1="${Y(1)}" y2="${Y(1)}"/><polyline stroke="${c}" points="${part.map((v, k) => `${X(k)},${Y(v)}`).join(" ")}"/><circle cx="${X(i)}" cy="${Y(last)}" r="3.2" fill="${c}"/></svg>`;
  }

  // ---------- 처음 화면 ----------
  function home() {
    const hist = R.load(), mine = R.mine();
    const done = new Map(hist.map((h) => [h.sc, h]));
    const kindText = { sold: "에서 팔았어요", worried: "에서 불안해졌어요", calm: "까지 내려가도 불안하지 않았어요" };
    $("#app").innerHTML = `
      <header><p class="eyebrow">RAUMSTOCK · PRACTICE</p><h1>얼마나 떨어져도 버틸까?</h1>
        <p class="small">주식을 사기 전에, 내 돈이 줄어드는 걸 한 구간씩 미리 겪어 봐요. 진짜 가격 기록이에요.</p></header>
      <div class="note">회사 이름과 연도는 끝날 때 알려 드려요. 결과를 알면 연습이 되지 않아서요. 점수도 정답도 없어요.</div>
      <section class="card"><h2>1. 연습에 쓸 돈</h2><div class="seg" role="group" aria-label="연습 금액">${[1e6, 3e6, 1e7].map((v) => `<button data-act="amount" data-v="${v}" class="${v === amount ? "on" : ""}" aria-pressed="${v === amount}">${won(v)}</button>`).join("")}</div>
        <p class="small">진짜 내 돈이라고 생각하고 골라 보세요. 금액이 클수록 마음이 더 움직여요.</p></section>
      <section class="card"><h2>2. 어떤 사례로 해 볼까요?</h2>
        ${SCEN.map((s) => { const h = done.get(s.id); return `<button class="opt-card" data-act="start" data-id="${s.id}" style="text-align:left"><b>${esc(s.name)}</b><br><span class="small">${s.kind} · ${s.unit === "month" ? "10년" : "1년"}${h ? ` · ✅ 해 봤어요 (${R.pct(h.tol)}${kindText[h.kind]})` : ""}</span></button>`; }).join("")}
        <p class="small">풀어 보는 순서는 자유예요. 처음이면 위에서부터가 좋아요.</p></section>
      ${mine ? `<section class="card hot"><h2>지금까지 내 기록</h2><p>연습 ${mine.n}가지 중 <b>${mine.shaken}가지</b>에서 마음이 흔들렸어요. 가운데 값은 <b class="${cls(mine.tol)}">${R.pct(mine.tol)}</b>예요.</p>
        <p class="small">이 값은 이 기기에만 저장돼요. <a href="check.html">사기 전 5분 점검</a>에서 불러다 써요.</p></section>` : ""}
      <p class="foot">결과를 알고 고른 사례예요. 지난 기록이 앞으로를 알려 주지는 않아요. 교육용 연습이며 투자 권유가 아니에요.</p>`;
  }

  // ---------- 연습 ----------
  function start(id) {
    const s = sc(id);
    S = { s, amount, cps: [0, ...checkpoints(s.ys)], ci: 0, anx: null, sold: null }; // 0번 지점은 '시작'
    play();
  }

  function play() {
    const { s } = S, i = S.cps[S.ci], r = s.ys[i] / s.ys[0] - 1, now = S.amount * s.ys[i] / s.ys[0];
    const first = i === 0, last = S.ci === S.cps.length - 1, down = r <= -0.1;
    const controls = first ? `<button class="main" data-act="next">시작해 볼게요 ▶</button>`
      : last ? `<button class="main" data-act="finish">끝까지 왔어요 · 결과 보기</button>`
      : down ? `<p class="small">지금 기분은 어때요? 솔직하게 골라 보세요.</p><div class="opts">
          <button data-act="calm">😌 괜찮아요. 계속 가요</button>
          <button data-act="worry">😟 불안해요. 그래도 계속 가요</button>
          <button data-act="sell">😱 못 버티겠어요. 팔래요</button></div>`
      : `<button class="main" data-act="next">다음 구간 ▶</button><button class="link" data-act="sell">여기서 팔고 끝내기</button>`;
    $("#app").innerHTML = `
      <header><p class="eyebrow">${esc(s.name)} · ${s.kind}</p><h1>${first ? "여기서 샀어요" : `${elapsed(s, i)}`}</h1></header>
      <section class="card"><div class="row"><span class="small">내 돈 (처음 ${won(S.amount)})</span><b class="small ${cls(r)}">${R.pct(r)}</b></div>
        <div class="val ${cls(r)}" aria-live="polite">${won(now)}</div>${chart(s, i)}</section>
      <section class="stack">${controls}</section>
      <p class="foot">${S.ci}번째 / ${S.cps.length - 1} · 연도는 끝날 때 알려 드려요</p>`;
    window.scrollTo(0, 0);
  }

  function result() {
    const { s } = S, ys = s.ys, end = ys.length - 1;
    const lowI = ys.indexOf(Math.min(...ys)), lowR = low(ys), endR = ys[end] / ys[0] - 1;
    const stop = S.sold || S.anx;
    const rec = S.sold ? { tol: S.sold.r, kind: "sold" } : S.anx ? { tol: S.anx.r, kind: "worried" } : { tol: lowR, kind: "calm" };
    R.add({ t: Date.now(), sc: s.id, amount: S.amount, tol: rec.tol, kind: rec.kind });
    const money = (r) => won(S.amount * (1 + r));
    const headline = { sold: `${R.pct(rec.tol)}에서 팔았어요.`, worried: `${R.pct(rec.tol)}에서 처음 불안해졌어요.`, calm: `끝까지 불안하지 않았어요. 가장 낮을 때는 ${R.pct(lowR)}였어요.` }[rec.kind];
    const played = [...new Set(R.load().map((h) => h.sc))].map(sc).filter(Boolean);
    $("#app").innerHTML = `
      <header><p class="eyebrow">RESULT</p><h1>${headline}</h1>
        <p class="small">실제로는 <b>${esc(s.real)}</b> 기록이었어요.</p></header>
      <section class="card"><h2>그 사이 내 돈</h2>
        <table><tbody>
          ${S.sold ? `<tr><td>팔았을 때 (${elapsed(s, S.sold.i)})</td><td class="${cls(S.sold.r)}">${money(S.sold.r)}</td><td class="${cls(S.sold.r)}">${R.pct(S.sold.r)}</td></tr>` : ""}
          <tr><td>가장 낮았을 때 (${elapsed(s, lowI)})</td><td class="${cls(lowR)}">${money(lowR)}</td><td class="${cls(lowR)}">${R.pct(lowR)}</td></tr>
          <tr><td>끝까지 들고 있었다면</td><td class="${cls(endR)}">${money(endR)}</td><td class="${cls(endR)}">${R.pct(endR)}</td></tr>
        </tbody></table>
        <p class="small">${S.sold ? "팔든 들고 있든 맞고 틀린 답은 없어요. 팔지 않은 사람은 이 구간을 그대로 견뎌야 했어요. " : "끝까지 들고 있던 사람은 가장 낮은 곳을 지나야 했어요. "}같은 사례가 앞으로도 같게 흐른다는 뜻은 아니에요.</p></section>
      <section class="card hot"><h2>내 마음이 흔들린 곳</h2>
        <p>${stop || rec.kind === "calm" ? `이번 연습에서 내 마음은 <b class="${cls(rec.tol)}">${R.pct(rec.tol)}</b> 근처에서 ${rec.kind === "calm" ? "끝까지 버텼어요" : "움직였어요"}.` : ""}</p>
        <p class="small">진짜 돈이면 더 크게 느껴질 수 있어요. 이 값은 저장됐고, 사기 전 점검에서 불러다 써요.</p></section>
      <section class="card"><h2>한 곳에 얼마나 둘까? (계산 연습)</h2>
        <p class="small">이 사례처럼 <b class="${cls(lowR)}">${R.pct(lowR)}</b>까지 내려갔다면, 내 전체 자산은 얼마나 줄었을까요?</p>
        <table><thead><tr><th>이 주식에 둔 비중</th><th>전체 자산이 줄어든 폭</th></tr></thead><tbody>
          ${[0.1, 0.25, 0.5, 1].map((w) => `<tr><td>전체의 ${w * 100}%</td><td class="${cls(w * lowR)}">${R.pct(w * lowR)}</td></tr>`).join("")}</tbody></table>
        <p class="small">내가 견딜 수 있는 줄어듦이 몇 %인지 생각해 보고, 거기서 거꾸로 비중을 정해 볼 수 있어요. 정해진 정답은 없어요.</p></section>
      ${played.length > 1 ? `<section class="card"><h2>해 본 사례 비교</h2><p class="small">고점에서 바닥까지 가장 크게 내린 폭이에요.</p>
        <table><thead><tr><th>사례</th><th>가장 크게 내린 폭</th></tr></thead><tbody>${played.map((p) => `<tr><td>${esc(p.name)}</td><td class="down">${R.pct(drawdown(p.ys))}</td></tr>`).join("")}</tbody></table>
        <p class="small">바구니(여러 회사)보다 가게 하나가 더 깊이 내리는 일이 많아요. 그래도 바구니도 크게 내려요.</p></section>` : ""}
      <section class="stack"><button class="main" data-act="home">다른 사례로 또 해 보기</button><a class="main" style="text-align:center;text-decoration:none;padding:12px;border-radius:12px" href="check.html">사기 전 5분 점검으로 ›</a></section>
      <p class="foot">결과를 알고 고른 사례예요. 지난 기록이 앞으로를 알려 주지는 않아요. 교육용 연습이며 투자 권유가 아니에요.</p>`;
    window.scrollTo(0, 0);
  }

  const at = () => S.cps[S.ci];
  const advance = () => { S.ci++; play(); };
  const A = {
    amount: (d) => { amount = +d.v; home(); },
    start: (d) => start(d.id),
    next: advance,
    calm: advance,
    worry: () => { S.anx ||= { i: at(), r: S.s.ys[at()] / S.s.ys[0] - 1 }; advance(); },
    sell: () => { S.sold = { i: at(), r: S.s.ys[at()] / S.s.ys[0] - 1 }; result(); },
    finish: () => result(),
    home: () => { S = null; home(); },
  };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]");
    if (b && A[b.dataset.act]) A[b.dataset.act](b.dataset);
  });
  home();
})();
