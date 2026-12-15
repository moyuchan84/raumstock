// 꼬마 탐험가 '사요 · 팔아요 눌러 보기' — 어른용 '증권 앱 화면 투어'(apptour.html)의 아이 버전
// 지어낸 사탕 가게 조각을 동전으로 사고팔아 보며 (1) 사면 동전이 나가고 (2) 팔기 전에는 값이 바뀌어도 동전은 그대로이고 (3) 누르기 전에 한 번 더 읽는 습관을 익혀요.
// 원칙: 점수 · 순위 · 보상 없음. 이야기는 모두 지어낸 것이에요. 설명은 docs/KID_TOUR.md
window.RAUM_KID_TOUR = ({ $, show, home }) => {
  const PRICE = [3, 3, 4, 2, 2, 4];
  const STORY = ["사탕 가게 조각이 나왔어요. 값은 동전 3개예요.", "오늘은 값이 그대로예요.", "사탕이 잘 팔려서 값이 올랐어요.", "비가 와서 손님이 줄었어요. 값이 내려갔어요.", "값이 그대로예요.", "다시 손님이 늘어서 값이 올랐어요."];
  const START = 10;
  let st = { m: "intro" }; // intro | play | end
  const G = () => ({ coin: START, piece: 0, i: 0, ask: null, msg: "", log: [] });
  let g = G();

  const bar = (v) => `<div class="heartcoins" role="img" aria-label="동전 ${v}개">${Array.from({ length: Math.max(10, v) }, (_, k) => `<i class="${k < v ? "on" : ""}"></i>`).join("")}</div>`;
  const price = () => PRICE[g.i];

  function intro() {
    return `
      <div class="banner"><span class="em">📱</span><div><b>사요 · 팔아요 눌러 보기</b><small>가짜 동전으로 연습해요</small></div></div>
      <div class="card"><h2>어른들이 쓰는 앱에는 '사요'와 '팔아요' 버튼이 있어요</h2>
        <p>여기서는 지어낸 <b>사탕 가게 조각</b>을 동전 ${START}개로 사고팔아 봐요. 진짜 돈이 아니에요.</p>
        <ul><li>🛒 <b>사요</b> → 동전이 나가고, 조각이 들어와요.</li><li>💰 <b>팔아요</b> → 조각이 나가고, 동전이 들어와요.</li><li>누르기 전에 <b>한 번 더 읽어요</b>.</li></ul></div>
      <div class="menu"><button class="big main" data-act="tourgo"><span>➡️</span><div>시작하기</div></button><button class="big" data-act="tourhome"><span>⬅️</span><div>처음 화면으로</div></button></div>`;
  }

  function play() {
    const p = price(), i = g.i, prev = i ? PRICE[i - 1] : p;
    const val = g.piece * p;
    let box;
    if (g.ask) {
      const buy = g.ask === "buy";
      box = `<div class="reply"><b>${buy ? "🛒 사요" : "💰 팔아요"}</b>가 맞아요?<br>${buy ? `조각 1개를 사요. 동전 ${p}개가 <b>나가요</b>.` : `조각 1개를 팔아요. 동전 ${p}개가 <b>들어와요</b>.`}
        <div class="opts"><button data-act="tourok">👍 맞아요</button><button data-act="tourno">↩️ 아니요, 다시 볼래요</button></div></div>`;
    } else {
      box = `<div class="opts">
        <button data-act="tourask" data-v="buy" ${g.coin < p ? "disabled" : ""}>🛒 사요 (동전 ${p}개)</button>
        <button data-act="tourask" data-v="sell" ${g.piece < 1 ? "disabled" : ""}>💰 팔아요 (동전 ${p}개 받아요)</button>
        <button data-act="tournext">⏭️ 아무것도 안 하고 다음으로</button></div>
        ${g.coin < p ? `<p class="small">동전이 모자라서 살 수 없어요.</p>` : ""}${g.piece < 1 ? `<p class="small">조각이 없어서 팔 수 없어요.</p>` : ""}`;
    }
    return `
      <div class="banner"><span class="em">🍬</span><div><b>사탕 가게 조각</b><small>지어낸 이야기예요 · ${i + 1} / ${PRICE.length}</small></div></div>
      <div class="card"><p style="font-size:1.15rem">${STORY[i]}</p>
        <p>조각 1개의 값: <b>동전 ${p}개</b>${i && p !== prev ? ` <span class="${p < prev ? "down" : "up"}">(${p < prev ? "내렸어요" : "올랐어요"})</span>` : ""}</p>
        <h2>내 지갑</h2><p>🪙 동전 <b>${g.coin}개</b> ${bar(g.coin)}</p><p>🍬 조각 <b>${g.piece}개</b>${g.piece ? ` · 지금 값으로는 동전 ${val}개쯤 <span class="small">(아직 안 팔았으니 동전이 아니에요)</span>` : ""}</p>
        ${g.msg ? `<p class="reply">${g.msg}</p>` : ""}${box}</div>
      <div class="menu"><button class="big" data-act="tourstop"><span>⬅️</span><div>그만하기</div></button></div>`;
  }

  function end() {
    const worth = g.piece * price();
    return `
      <div class="banner"><span class="em">🎉</span><div><b>다 눌러 봤어요!</b><small>지갑을 볼까요?</small></div></div>
      <div class="card"><p>🪙 동전 <b>${g.coin}개</b> · 🍬 조각 <b>${g.piece}개</b>${g.piece ? ` (지금 값으로 동전 ${worth}개쯤)` : ""}</p>
        <h2>알게 된 것</h2><ul>
        <li><b>사요</b>를 누르면 동전이 나가고, <b>팔아요</b>를 누르면 동전이 들어와요.</li>
        <li>조각이 있는 동안 값이 오르내려도, 팔기 전에는 <b>동전이 그대로</b>예요. 숫자만 바뀌는 거예요.</li>
        <li>누르기 전에 <b>사요인지 팔아요인지, 몇 개인지</b> 한 번 더 읽으면 실수가 줄어요.</li></ul>
        <p><b>엄마 아빠와 이야기해요:</b> “사요랑 팔아요를 바꿔서 누르면 어떻게 될까?”</p></div>
      <div class="menu"><button class="big main" data-act="tourgo"><span>🔁</span><div>다시 하기</div></button><button class="big" data-act="tourhome"><span>⬅️</span><div>처음 화면으로</div></button></div>
      <p class="note">어른용은 <a href="apptour.html">증권 앱 화면 투어</a>예요. 가짜 이야기예요.</p>`;
  }

  const render = () => { $("#main").innerHTML = { intro, play, end }[st.m](); };

  function act(a, d) {
    if (a === "touropen") { st = { m: "intro" }; return show(); }
    if (a === "tourhome") { st = { m: "intro" }; return home(); }
    if (a === "tourgo") { g = G(); st = { m: "play" }; render(); return scrollTo(0, 0); }
    if (a === "tourstop") { st = { m: "intro" }; render(); return scrollTo(0, 0); }
    if (a === "tourask") { g.ask = d.v; g.msg = ""; return render(); }
    if (a === "tourno") { g.ask = null; g.msg = "괜찮아요. 누르기 전에 다시 읽는 건 좋은 습관이에요."; return render(); }
    if (a === "tourok") {
      const p = price();
      if (g.ask === "buy" && g.coin >= p) { g.coin -= p; g.piece++; g.msg = `🛒 샀어요! 동전 ${p}개가 나가고 조각 1개가 들어왔어요.`; }
      else if (g.ask === "sell" && g.piece >= 1) { g.coin += p; g.piece--; g.msg = `💰 팔았어요! 조각 1개가 나가고 동전 ${p}개가 들어왔어요.`; }
      g.ask = null; return render();
    }
    if (a === "tournext") {
      if (g.i >= PRICE.length - 1) { st = { m: "end" }; render(); return scrollTo(0, 0); }
      g.i++; g.msg = ""; g.ask = null; return render();
    }
  }
  return { render, act };
};
