// 꼬마 탐험가 '마음 놀이' — 어른용 '무조건 오른대요 감별 연습'(spot.html)과 '얼마나 떨어져도 버틸까?'(drop.html)의 아이 버전
//   1) 진짜일까, 조심일까?  : 친구·광고가 하는 말을 듣고 '조심해요 / 괜찮아요'를 골라요. 이유와 대신 할 말을 알려 줘요.
//   2) 마음 동전 놀이       : 상상 이야기 속 가게 값이 내려가는 걸 보며 내 마음(괜찮아 · 걱정 · 팔래)을 골라요.
// 원칙: 점수 · 순위 · 보상 없음. 틀려도 "다시 생각해 봐요"일 뿐이에요. 이야기는 모두 지어낸 것이고, 화면에도 그렇게 적어요. 설명은 docs/KID_HEART.md
window.RAUM_KID_HEART = ({ $, show, home }) => {
  const KEY = "raum-kid-heart-v1";
  const load = () => { try { return { spot: {}, coin: null, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { return { spot: {}, coin: null }; } };
  let H = load();
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(H)); } catch {} };
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  // ---------- 1) 진짜일까, 조심일까? ----------
  const SPOT = [
    { e: "📱", who: "단톡방 형", say: "이 조각은 무조건 올라! 내일 두 배가 된대!", careful: true, why: "내일 값은 아무도 몰라요. '무조건'이라는 말은 조심 말이에요.", line: "틀리면 누가 책임져요?" },
    { e: "📰", who: "뉴스", say: "이 가게는 지난 석 달 동안 번 돈이 조금 줄었대요. 날씨가 추워서래요.", careful: false, why: "사실과 이유를 같이 말해 줘요. 안 좋은 소식도 숨기지 않아요." },
    { e: "🤫", who: "친구", say: "비밀인데, 너한테만 알려 줄게. 이 가게 곧 대박 난대!", careful: true, why: "비밀이라면서 사라고 하면 조심해요. 진짜 소식이라면 서두를 이유가 없어요.", line: "어디서 들은 건지 알려 줘요." },
    { e: "⏰", who: "광고", say: "10분 안에 사지 않으면 영영 못 사요!", careful: true, why: "서두르게 하면 생각할 시간이 없어져요. 좋은 기회는 하루 뒤에도 있어요.", line: "하루 뒤에 다시 말해 줘요." },
    { e: "🧒", who: "친구", say: "나는 이 가게 조각을 1개만 샀어. 값이 내릴 수도 있대서 조금만 샀어.", careful: false, why: "얼마나 샀는지, 위험도 같이 말해 줘요. 결정은 내가 하게 해 줘요." },
    { e: "🏃", who: "반 친구들", say: "다들 샀어! 너만 안 샀어!", careful: true, why: "남들이 샀다는 건 사야 할 이유가 아니에요. 내가 이해한 이유가 있어야 해요.", line: "나는 내가 이해한 다음에 할래." },
    { e: "💰", who: "모르는 사람", say: "돈을 먼저 보내 주면 대박 나는 법을 알려 줄게.", careful: true, why: "돈부터 내라는 말은 멈춰요. 그리고 꼭 어른에게 말해요.", line: "엄마 아빠한테 먼저 물어볼래요." },
    { e: "👩", who: "엄마", say: "사기 전에 왜 사는지 한 줄만 써 보자. 싫으면 안 사도 돼.", careful: false, why: "이유를 써 보게 하고, 안 사도 된다고 해 줘요. 믿을 수 있는 말이에요." },
  ];
  const MAGIC = ["하루 뒤에 다시 말해 줘요.", "엄마 아빠랑 같이 볼래요.", "틀리면 누가 책임져요?"];

  // ---------- 2) 마음 동전 놀이 ----------
  // 지어낸 아이스크림 가게. 동전 10개로 시작해서 값이 내려가고, 마지막에는 다시 올라요. (다시 안 오르는 이야기도 있다고 꼭 알려 줘요.)
  const COINS = [10, 9, 7, 5, 3, 5, 8];
  const STORY = ["동전 10개로 아이스크림 가게 조각을 샀어요. 여름이라 손님이 많아요.", "비 오는 날이 많아졌어요.", "손님이 줄었어요.", "겨울이 와서 아이스크림을 안 먹어요.", "'가게가 문을 닫을지도 몰라' 하는 소문이 돌아요.", "소문은 거짓이었어요. 새 맛이 인기예요.", "봄이 오고 손님이 다시 늘었어요."];
  const FEEL = { calm: ["😌", "괜찮아요"], worry: ["😟", "걱정돼요"], sell: ["😱", "팔래요"] };

  let st = { m: "menu" }; // m: menu | spot | spotend | coin | coinend

  const done = () => SPOT.filter((_, i) => H.spot[i]).length;
  const right = () => SPOT.filter((s, i) => H.spot[i] && H.spot[i].careful === s.careful).length;

  function menu() {
    const c = H.coin, d = done();
    return `
      <div class="banner"><span class="em">💭</span><div><b>마음 놀이</b><small>내 마음이 어떻게 움직이는지 알아봐요</small></div></div>
      <div class="menu">
        <button class="big main" data-act="heartspot"><span>🕵️</span><div><em>1</em>진짜일까, 조심일까?<small>${d ? `${d} / ${SPOT.length}개 해 봤어요` : "친구와 광고가 하는 말을 들어 봐요"}</small></div></button>
        <button class="big main" data-act="heartcoin"><span>🪙</span><div><em>2</em>마음 동전 놀이<small>${c ? `해 봤어요 · ${esc(c.line)}` : "동전이 줄어들면 내 마음은 어떨까?"}</small></div></button>
        <button class="big" data-act="hearthome"><span>⬅️</span><div>처음 화면으로</div></button>
      </div>
      ${d || c ? `<div class="card"><h2>내 마음 기록</h2><ul>${d ? `<li>친구 말 ${SPOT.length}개 중 ${d}개를 들어 봤어요.</li>` : ""}${c ? `<li>마음 동전: ${esc(c.line)}</li>` : ""}</ul><p class="small">이 기록은 이 기기에만 있어요.</p></div>` : ""}
      <p class="note">엄마·아빠가 함께 읽어 주면 더 좋아요.<br>이야기는 모두 지어낸 거예요. 어른용은 <a href="drop.html">얼마나 떨어져도 버틸까?</a> · <a href="spot.html">감별 연습</a>이에요.</p>`;
  }

  function spot() {
    const s = SPOT[st.i], a = st.a;
    const answered = a !== undefined;
    let res = "";
    if (answered) {
      const ok = a === s.careful;
      res = `<div class="reply"><b>${ok ? "✅ 잘 찾았어요!" : "🤔 다시 생각해 봐요."}</b> ${s.careful ? "이건 <b>조심</b>해야 하는 말이에요." : "이건 <b>괜찮은</b> 말이에요."}<br>${s.why}${s.line ? `<br><b>이렇게 말해 봐요:</b> “${s.line}”` : ""}</div>
        <div class="menu"><button class="big main" data-act="heartnext"><span>➡️</span><div>${st.i < SPOT.length - 1 ? "다음 말 듣기" : "마무리 보기"}</div></button></div>`;
    }
    return `
      <div class="banner"><span class="em">🕵️</span><div><b>진짜일까, 조심일까?</b><small>${st.i + 1} / ${SPOT.length}</small></div></div>
      <div class="card"><h2>${s.e} ${esc(s.who)}</h2><p style="font-size:1.25rem">“${esc(s.say)}”</p>
        <div class="opts">
          <button data-act="heartpick" data-v="1" ${answered ? "disabled" : ""} class="${answered && a === true ? "on" : ""}">🚫 조심해요</button>
          <button data-act="heartpick" data-v="0" ${answered ? "disabled" : ""} class="${answered && a === false ? "on" : ""}">👍 괜찮아요</button>
        </div>${res}</div>
      <div class="menu"><button class="big" data-act="heartmenu"><span>⬅️</span><div>마음 놀이 처음으로</div></button></div>`;
  }

  function spotend() {
    return `
      <div class="banner"><span class="em">🎉</span><div><b>다 들어 봤어요!</b><small>${right()} / ${SPOT.length}개를 잘 찾았어요</small></div></div>
      <div class="card"><h2>마법의 말 3가지</h2><p>누가 "무조건!", "지금 아니면 안 돼!", "다들 샀어!" 하면 이렇게 말해 봐요.</p><ul>${MAGIC.map((m) => `<li><b>“${m}”</b></li>`).join("")}</ul>
        <p class="small">괜찮은 말도 있어요. 모든 말을 의심할 필요는 없어요. 사실 · 이유 · 위험을 같이 말해 주면 믿을 만해요.</p></div>
      <div class="menu"><button class="big" data-act="heartspot"><span>🔁</span><div>다시 하기</div></button><button class="big" data-act="heartmenu"><span>⬅️</span><div>마음 놀이 처음으로</div></button></div>`;
  }

  const bar = (v) => `<div class="heartcoins" role="img" aria-label="동전 ${v}개">${Array.from({ length: 10 }, (_, k) => `<i class="${k < v ? "on" : ""}"></i>`).join("")}</div>`;

  function coin() {
    const i = st.i, v = COINS[i];
    return `
      <div class="banner"><span class="em">🪙</span><div><b>마음 동전 놀이</b><small>지어낸 이야기예요 · ${i + 1} / ${COINS.length}</small></div></div>
      <div class="card"><h2>🍦 아이스크림 가게</h2><p style="font-size:1.15rem">${STORY[i]}</p>${bar(v)}<p>가게 조각의 값: <b>동전 ${v}개</b>${i ? ` <span class="${v < COINS[i - 1] ? "down" : "up"}">(${v < COINS[i - 1] ? "내렸어요" : "올랐어요"})</span>` : ""}</p>
        ${i ? `<p><b>지금 내 마음은?</b></p><div class="opts">${Object.entries(FEEL).map(([k, [e, t]]) => `<button data-act="heartfeel" data-k="${k}">${e} ${t}</button>`).join("")}</div>` : `<div class="menu"><button class="big main" data-act="heartgo"><span>➡️</span><div>이야기 시작</div></button></div>`}</div>
      <div class="menu"><button class="big" data-act="heartmenu"><span>⬅️</span><div>마음 놀이 처음으로</div></button></div>`;
  }

  function coinend() {
    const r = st.r, end = COINS.at(-1);
    const head = r.sold ? `😱 동전 ${COINS[r.at]}개일 때 팔았어요. 동전 ${COINS[r.at]}개를 가져가요.` : r.worry !== null ? `끝까지 들고 있었어요. 동전이 ${COINS[r.worry]}개일 때 처음 걱정이 됐어요.` : "끝까지 들고 있었고, 걱정이 되지 않았어요.";
    return `
      <div class="banner"><span class="em">🪙</span><div><b>이야기가 끝났어요</b><small>이 이야기에서 나는…</small></div></div>
      <div class="card"><h2>${head}</h2>
        ${r.sold ? `<p>이 이야기에서는 팔고 나서 가게 값이 동전 ${end}개까지 다시 올랐어요.</p>` : `<p>이 이야기에서는 마지막에 동전 ${end}개가 됐어요. 제일 적을 때는 동전 ${Math.min(...COINS)}개였어요.</p>`}
        <p class="reply">하지만 <b>다시 오르지 않는 이야기</b>도 있어요. 정답은 없어요. 중요한 건 <b>내 마음이 어디서 흔들렸는지</b> 아는 거예요. 진짜 돈이면 더 크게 느껴질 수 있어요.</p>
        <p><b>엄마 아빠와 이야기해요:</b> “그때 어떤 생각이 들었어?”</p></div>
      <div class="menu"><button class="big" data-act="heartcoin"><span>🔁</span><div>다시 하기</div></button><button class="big" data-act="heartmenu"><span>⬅️</span><div>마음 놀이 처음으로</div></button></div>`;
  }

  function render() {
    $("#main").innerHTML = { menu, spot, spotend, coin, coinend }[st.m]();
  }

  function finishCoin(r) {
    const line = r.sold ? `동전 ${COINS[r.at]}개일 때 팔았어요` : r.worry !== null ? `동전 ${COINS[r.worry]}개일 때 걱정됐어요` : "끝까지 걱정하지 않았어요";
    H.coin = { line, t: Date.now() }; keep();
    st = { m: "coinend", r }; render(); scrollTo(0, 0);
  }

  function act(a, d) {
    if (a === "heartopen") { st = { m: "menu" }; return show(); }
    if (a === "heartmenu") { st = { m: "menu" }; render(); return scrollTo(0, 0); }
    if (a === "hearthome") { st = { m: "menu" }; return home(); }
    if (a === "heartspot") { st = { m: "spot", i: Math.max(0, SPOT.findIndex((_, k) => !H.spot[k])), a: undefined }; if (done() >= SPOT.length) { H.spot = {}; keep(); st.i = 0; } render(); return scrollTo(0, 0); }
    if (a === "heartpick") { const s = SPOT[st.i]; st.a = d.v === "1"; H.spot[st.i] = { careful: st.a }; keep(); render(); return $(".reply")?.scrollIntoView({ block: "center", behavior: "smooth" }); }
    if (a === "heartnext") { if (st.i < SPOT.length - 1) { st = { m: "spot", i: st.i + 1, a: undefined }; } else st = { m: "spotend" }; render(); return scrollTo(0, 0); }
    if (a === "heartcoin") { st = { m: "coin", i: 0, worry: null }; render(); return scrollTo(0, 0); }
    if (a === "heartgo") { st.i = 1; return render(); }
    if (a === "heartfeel") {
      if (d.k === "worry" && st.worry === null) st.worry = st.i;
      if (d.k === "sell") return finishCoin({ sold: true, at: st.i, worry: st.worry });
      if (st.i >= COINS.length - 1) return finishCoin({ sold: false, at: null, worry: st.worry });
      st.i++; return render();
    }
  }

  return { render, act, buttonText: () => (done() || H.coin ? "마음 놀이 이어서" : "마음 놀이") };
};
