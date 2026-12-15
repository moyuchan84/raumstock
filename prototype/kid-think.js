// 꼬마 탐험가 '사기 전 세 가지 물어보기' — 어른용 '사기 전 5분 점검'(check.html)의 아이 버전
// 지어낸 가게 하나를 고르고 (1) 뭘 파는 가게야? (2) 왜 갖고 싶어? (3) 언제 쓸 돈이야? 세 가지를 스스로 물어 '생각 카드'를 만들어요.
// 원칙: 점수 · 순위 · 보상 없음. 정답이 아니라 '내 생각'을 말로 꺼내는 연습. 저장은 이 기기에만(최근 5장). 설명은 docs/KID_THINK.md
window.RAUM_KID_THINK = ({ $, show, home }) => {
  const KEY = "raum-kid-think-v1";
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
  let cards = load();
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(cards.slice(0, 5))); } catch {} };

  const SHOPS = [["🍦", "아이스크림 가게", "시원한 아이스크림을 만들어 팔아요."], ["🧸", "장난감 가게", "인형과 블록을 만들어 팔아요."], ["📚", "책 가게", "그림책과 동화책을 팔아요."], ["🍞", "빵집", "아침마다 빵을 구워 팔아요."]];
  // 질문 셋: 각 선택마다 '이럴 땐 이렇게' 한마디
  const Q = [
    { t: "뭘 파는 가게야?", opts: [["알아요. 말해 볼 수 있어요", "좋아요! 뭘 파는지 알면 이 가게가 잘 될지 생각하기 쉬워요."], ["조금 알아요", "조금 더 알아볼까요? 엄마 아빠에게 ‘이 가게는 어떻게 돈을 벌어?’ 하고 물어봐요."], ["잘 몰라요", "모르는 가게는 아직 사지 않아도 돼요. 먼저 알아보고 와요."]] },
    { t: "왜 갖고 싶어?", opts: [["가게를 알고 좋아 보여서", "내가 이해한 이유예요. 이유를 한 문장으로 말해 보면 더 단단해져요."], ["친구들이 다 사서", "친구가 샀다는 건 내 이유가 아니에요. 내가 이해한 이유를 하나 찾아봐요."], ["누가 오른다고 해서", "‘오른다’는 말은 아무도 확실히 몰라요. 그 사람은 왜 그렇게 말했는지 물어봐요."], ["그냥 갖고 싶어서", "괜찮아요. 그래도 한 번 더 ‘왜?’ 하고 물어보면 마음이 더 잘 보여요."]] },
    { t: "언제 쓸 돈이야?", opts: [["한참 동안 안 써도 되는 동전", "좋아요. 값이 내려도 기다릴 수 있어요."], ["곧 써야 하는 동전", "곧 쓸 돈으로 사면 값이 내렸을 때 곤란해져요. 쓸 날이 먼 동전으로 해요."], ["빌린 동전", "빌린 돈으로는 사지 않아요. 값이 내려도 갚아야 하니까요."]] },
  ];
  let st = { m: "menu" }; // menu | pick | q | card

  const fmt = (t) => new Date(t).toLocaleDateString("ko-KR", { month: "long", day: "numeric" });

  function menu() {
    return `
      <div class="banner"><span class="em">🤔</span><div><b>사기 전 세 가지 물어보기</b><small>사기 전에 내 생각을 말로 꺼내 봐요</small></div></div>
      <div class="card"><h2>사기 전에 이 세 가지를 물어봐요</h2><ol><li>뭘 파는 가게야?</li><li>왜 갖고 싶어?</li><li>언제 쓸 돈이야?</li></ol><p class="small">지어낸 가게로 연습해요. 정답은 없고, 내 생각을 꺼내 보는 거예요.</p></div>
      <div class="menu"><button class="big main" data-act="thinkpick"><span>🧾</span><div>생각 카드 만들기</div></button><button class="big" data-act="thinkhome"><span>⬅️</span><div>처음 화면으로</div></button></div>
      ${cards.length ? `<div class="card"><h2>내 생각 카드</h2><ul>${cards.map((c) => `<li>${c.e} ${c.shop} · ${fmt(c.t)}<br><span class="small">${c.a.join(" / ")}</span></li>`).join("")}</ul><p class="small">이 기록은 이 기기에만 있어요.</p></div>` : ""}
      <p class="note">엄마·아빠와 함께 하면 더 좋아요. 어른용은 <a href="check.html">사기 전 5분 점검</a>이에요.</p>`;
  }

  function pick() {
    return `
      <div class="banner"><span class="em">🧾</span><div><b>어느 가게로 해 볼까?</b><small>지어낸 가게예요</small></div></div>
      <div class="menu">${SHOPS.map(([e, n, d], i) => `<button class="big" data-act="thinkshop" data-i="${i}"><span>${e}</span><div>${n}<small>${d}</small></div></button>`).join("")}<button class="big" data-act="thinkmenu"><span>⬅️</span><div>뒤로</div></button></div>`;
  }

  function q() {
    const [e, n] = SHOPS[st.s], z = Q[st.i], a = st.a;
    const reply = a !== undefined ? `<div class="reply">${z.opts[a][1]}</div><div class="menu"><button class="big main" data-act="thinknext"><span>➡️</span><div>${st.i < Q.length - 1 ? "다음 질문" : "카드 완성하기"}</div></button></div>` : "";
    return `
      <div class="banner"><span class="em">${e}</span><div><b>${n}</b><small>질문 ${st.i + 1} / ${Q.length}</small></div></div>
      <div class="card"><h2>${z.t}</h2><div class="opts">${z.opts.map(([t], k) => `<button data-act="thinkans" data-k="${k}" ${a !== undefined ? "disabled" : ""} class="${a === k ? "on" : ""}">${t}</button>`).join("")}</div>${reply}</div>
      <div class="menu"><button class="big" data-act="thinkmenu"><span>⬅️</span><div>그만하기</div></button></div>`;
  }

  function card() {
    const [e, n] = SHOPS[st.s], c = st.ans.map((k, i) => Q[i].opts[k][0]);
    return `
      <div class="banner"><span class="em">🎉</span><div><b>생각 카드 완성!</b><small>${e} ${n}</small></div></div>
      <div class="card"><h2>내 생각</h2><ul><li><b>뭘 파는 가게?</b> ${c[0]}</li><li><b>왜 갖고 싶어?</b> ${c[1]}</li><li><b>언제 쓸 돈?</b> ${c[2]}</li></ul>
        <p class="reply">이 카드로 <b>사야 한다 · 사지 말아야 한다</b>를 정하지는 않아요. 세 가지에 대답해 보니 어땠는지가 중요해요.</p>
        <p><b>엄마 아빠와 이야기해요:</b> “이 카드를 보고 어떤 생각이 들어?”</p></div>
      <div class="menu"><button class="big main" data-act="thinkpick"><span>🔁</span><div>다른 가게로 해 보기</div></button><button class="big" data-act="thinkmenu"><span>⬅️</span><div>처음으로</div></button></div>`;
  }

  const render = () => { $("#main").innerHTML = { menu, pick, q, card }[st.m](); };

  function act(a, d) {
    if (a === "thinkopen") { st = { m: "menu" }; return show(); }
    if (a === "thinkhome") { st = { m: "menu" }; return home(); }
    if (a === "thinkmenu") { st = { m: "menu" }; render(); return scrollTo(0, 0); }
    if (a === "thinkpick") { st = { m: "pick" }; render(); return scrollTo(0, 0); }
    if (a === "thinkshop") { st = { m: "q", s: +d.i, i: 0, a: undefined, ans: [] }; render(); return scrollTo(0, 0); }
    if (a === "thinkans") { st.a = +d.k; st.ans[st.i] = st.a; render(); return $(".reply")?.scrollIntoView({ block: "center", behavior: "smooth" }); }
    if (a === "thinknext") {
      if (st.i < Q.length - 1) { st.i++; st.a = undefined; render(); return scrollTo(0, 0); }
      const [e, n] = SHOPS[st.s];
      cards = [{ e, shop: n, t: Date.now(), a: st.ans.map((k, i) => Q[i].opts[k][0]) }, ...cards].slice(0, 5); keep();
      st = { m: "card", s: st.s, ans: st.ans }; render(); return scrollTo(0, 0);
    }
  }
  return { render, act };
};
