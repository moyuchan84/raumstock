// 아침 10분 시황판: 숫자 보기 → 눈에 띄는 하나에 내 생각 적기 → 나중에 돌아보기.
// 맞혔는지 점수를 매기지 않고, 사고팔라는 말도 하지 않아요. 설명은 docs/DAILY_BRIEF.md
(() => {
  const NOTES = "raum.brief.notes.v1", CACHE = "raum.brief.cache.v1";
  const INFO = {
    kospi: { name: "코스피", what: "한국의 큰 회사들 주식값을 하나로 합친 점수", up: "한국 큰 회사들 값이 전체로 올랐다는 뜻이에요.", myth: "코스피가 올라도 내 주식은 내릴 수 있어요. 큰 회사 몇 곳이 점수를 많이 움직여요.", digits: 2, q: "코스피 마감" },
    sp500: { name: "S&P 500 (미국)", what: "미국 큰 회사 약 500곳의 주식값을 합친 점수", up: "미국 큰 회사들 값이 전체로 올랐다는 뜻이에요.", myth: "한국 시간으로는 새벽에 끝나요. 아침에 보는 값은 '어젯밤' 이야기예요.", digits: 2, q: "뉴욕증시 마감" },
    nasdaq: { name: "나스닥 (미국 기술주)", what: "미국 나스닥 시장 전체 점수. 기술 회사가 많아요", up: "기술 회사들 값이 전체로 올랐다는 뜻일 때가 많아요.", myth: "S&P 500보다 오르내림이 큰 편이에요. 많이 올랐다고 더 좋은 시장은 아니에요.", digits: 2, q: "나스닥 마감" },
    usdkrw: { name: "원·달러 환율", what: "1달러를 사는 데 필요한 원화", up: "원화 값이 싸졌다는 뜻이에요. 수입품과 해외여행이 비싸지고, 수출 회사는 유리할 수 있어요.", myth: "환율이 오르는 건 '우리 돈이 올랐다'가 아니라 반대예요.", digits: 1, unit: "원", q: "원달러 환율" },
    us10y: { name: "미국 10년 금리", what: "미국 정부에 10년 동안 돈을 빌려주면 받는 한 해 이자율", up: "돈 빌리는 값이 비싸졌다는 뜻이에요. 주식, 특히 기술주에는 부담이 되곤 해요.", myth: "%포인트는 이자율의 차이예요. 4%에서 4.1%가 되면 0.1%포인트 오른 거예요.", digits: 2, unit: "%", q: "미국 국채금리" },
    oil: { name: "원유 (WTI)", what: "미국 원유 한 통(약 159리터) 값, 달러", up: "기름값과 물건 값이 오를 수 있어요. 항공사는 부담, 석유 회사는 유리할 수 있어요.", myth: "원유값이 올라도 주유소 값은 늦게, 덜 움직여요. 환율과 세금도 섞여요.", digits: 2, unit: "달러", q: "국제유가" },
    vix: { name: "공포지수 (VIX)", what: "앞으로 한 달 미국 주식이 얼마나 출렁일지 사람들이 예상한 값", up: "사람들이 불안해한다는 뜻이에요. 20 아래면 보통 차분, 30을 넘으면 많이 불안한 편이에요.", myth: "공포지수가 높다고 주식이 꼭 더 내리는 건 아니에요. 지금 불안하다는 표시예요.", digits: 2, q: "VIX 공포지수" },
  };
  const ORDER = Object.keys(INFO);
  const GUESSES = ["오를 것 같아요", "비슷할 것 같아요", "내릴 것 같아요", "모르겠어요"];
  const $ = (q) => document.querySelector(q);
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const read = (k, fallback) => { try { return JSON.parse(localStorage.getItem(k)) ?? fallback; } catch { return fallback; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };

  let data = null, state = "loading", notes = read(NOTES, []), picked = null, draft = { note: "", guess: null }, removing = null, saveFailed = false;

  const num = (v, k) => v.toLocaleString("ko-KR", { minimumFractionDigits: INFO[k].digits, maximumFractionDigits: INFO[k].digits }) + (INFO[k].unit || "");
  const md = (d) => `${Number(d.slice(5, 7))}월 ${Number(d.slice(8))}일`;
  const dir = (x) => (x > 0.0049 ? "up" : x < -0.0049 ? "down" : "flat");
  const move = (x, unit) => `${{ up: "▲", down: "▼", flat: "–" }[dir(x)]} ${Math.abs(x).toFixed(2)}${unit === "point" ? "%p" : "%"}`;
  const size = (it) => {
    const r = it.typical > 0 ? Math.abs(it.change) / it.typical : 0;
    return r >= 3 ? [2, "아주 큰 변화"] : r >= 1.5 ? [1, "평소보다 큼"] : [0, "평소 수준"];
  };
  const spark = (v) => {
    const lo = Math.min(...v), span = Math.max(...v) - lo || 1;
    const pts = v.map((y, i) => `${((i / (v.length - 1)) * 100).toFixed(1)},${(28 - ((y - lo) / span) * 26).toFixed(1)}`).join(" ");
    return `<svg class="spark" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts}"/></svg>`;
  };

  function summary() {
    const big = data.items.filter((it) => size(it)[0] > 0);
    return big.length ? `평소보다 크게 움직인 것: <b>${big.map((it) => INFO[it.key].name).join(", ")}</b>` : "오늘은 <b>모두 평소 수준</b>이에요. 조용한 날도 알아 두면 큰 날이 보여요.";
  }

  function card(it) {
    const i = INFO[it.key], [level, label] = size(it), open = picked === it.key;
    return `<article class="card ${open ? "open" : ""}">
      <div class="row"><h2>${i.name}</h2><span class="size s${level}">${label}</span></div>
      <p class="what">${i.what}</p>
      <div class="row"><b class="val">${num(it.last, it.key)}</b><span class="${dir(it.change)}">${move(it.change, it.unit)}</span></div>
      ${spark(it.spark)}
      <p class="small">${md(it.date)} 기준 · 보통 하루에 ${it.typical.toFixed(2)}${it.unit === "point" ? "%p" : "%"}쯤 움직여요 · 선은 최근 한 달</p>
      <details data-d="${it.key}"><summary>더 알아보기</summary>
        <p><b>오르면</b> ${i.up}</p><p><b>헷갈리기 쉬운 점</b> ${i.myth}</p>
        <a href="https://news.google.com/search?q=${encodeURIComponent(i.q)}&hl=ko&gl=KR&ceid=KR:ko" target="_blank" rel="noopener">뉴스에서 이유 찾아보기 ›</a></details>
      ${open ? `<div class="form">
        <label for="note">왜 이렇게 움직인 것 같아요? 몰라도 괜찮아요.</label>
        <input id="note" maxlength="100" value="${esc(draft.note)}" placeholder="예: 미국 금리 이야기가 나와서" autocomplete="off">
        <p>일주일 뒤에는?</p>
        <div class="seg">${GUESSES.map((g, k) => `<button data-act="guess" data-k="${k}" class="${draft.guess === k ? "on" : ""}" aria-pressed="${draft.guess === k}">${g}</button>`).join("")}</div>
        ${saveFailed ? `<p class="up">이 브라우저에서는 저장이 막혀 있어요.</p>` : ""}
        <button class="main" data-act="save">기록하기</button><button class="link" data-act="pick" data-k="${it.key}">닫기</button></div>`
      : `<button class="sub" data-act="pick" data-k="${it.key}">이 숫자에 내 생각 적기</button>`}
    </article>`;
  }

  function history() {
    if (!notes.length) return `<p class="small">아직 기록이 없어요. 위에서 눈에 띄는 숫자 하나만 골라 적어 보세요.</p>`;
    return notes.map((n, idx) => {
      const now = data?.items.find((it) => it.key === n.key);
      const later = now && now.date > n.date;
      const diff = later ? (now.unit === "point" ? now.last - n.value : (now.last / n.value - 1) * 100) : 0;
      return `<article class="note">
        <div class="row"><b>${md(n.date)} · ${INFO[n.key].name}</b><button class="link" data-act="remove" data-k="${idx}">${removing === idx ? "한 번 더 누르면 지워요" : "지우기"}</button></div>
        <p>${n.note ? `"${esc(n.note)}"` : "(이유는 안 적었어요)"}${n.guess === null ? "" : ` · 그때 생각: ${GUESSES[n.guess]}`}</p>
        <p class="small">그때 ${num(n.value, n.key)}${later ? ` → ${md(now.date)} ${num(now.last, n.key)} <span class="${dir(diff)}">${move(diff, now.unit)}</span>` : " · 다음 거래일부터 지금 값과 비교돼요"}</p>
      </article>`;
    }).join("") + `<p class="small">맞았는지보다, 그때 이유가 지금도 말이 되는지 읽어 보세요.</p>`;
  }

  function render() {
    const openDetails = [...document.querySelectorAll("details[open]")].map((d) => d.dataset.d);
    $("#app").innerHTML = `
      <header><p class="eyebrow">RAUMSTOCK · MORNING</p><h1>아침 10분 시황판</h1>
        <p class="small">① 숫자를 훑고 ② 눈에 띄는 하나에 내 생각을 적고 ③ 지난 기록을 다시 읽어요.</p></header>
      ${state === "loading" && !data ? `<p class="status" role="status">숫자를 받아 오는 중이에요…</p>` : ""}
      ${state === "error" ? `<div class="status" role="alert">${data ? "새 숫자를 못 받았어요. 지난번에 받은 값을 보여 드려요." : "숫자를 못 받았어요. 인터넷을 확인하고 다시 눌러 주세요."} <button class="link" data-act="load">다시 받기</button></div>` : ""}
      ${data ? `<p class="summary">${summary()}</p>${ORDER.map((k) => data.items.find((it) => it.key === k)).filter(Boolean).map(card).join("")}${data.items.length < ORDER.length ? `<p class="small">${ORDER.length - data.items.length}개는 지금 받지 못했어요.</p>` : ""}` : ""}
      <section><h2>내 기록</h2>${history()}</section>
      <p class="foot">출처: Yahoo Finance. 늦거나 틀릴 수 있어요. 기록은 이 기기에만 남아요.<br>보는 눈을 기르는 연습이에요. 투자 권유가 아니에요.</p>`;
    openDetails.forEach((k) => document.querySelector(`details[data-d="${k}"]`)?.setAttribute("open", ""));
  }

  async function load() {
    state = "loading";
    data ||= read(CACHE, null);
    render();
    try {
      const res = await fetch("api/brief", { signal: AbortSignal.timeout(15000) });
      const body = await res.json();
      if (!res.ok || !body.items?.length) throw new Error("empty");
      data = body; state = "ok"; write(CACHE, body);
    } catch { state = "error"; }
    render();
  }

  const acts = {
    load,
    pick: (k) => { picked = picked === k ? null : k; draft = { note: "", guess: null }; saveFailed = false; },
    guess: (k) => { draft.guess = Number(k); },
    save: () => {
      const it = data.items.find((x) => x.key === picked);
      if (!it) return;
      const next = [{ key: it.key, date: it.date, value: it.last, note: draft.note.trim(), guess: draft.guess }, ...notes].slice(0, 100);
      saveFailed = !write(NOTES, next);
      if (!saveFailed) { notes = next; picked = null; }
    },
    remove: (k) => {
      const i = Number(k);
      if (removing !== i) { removing = i; return; }
      notes.splice(i, 1); write(NOTES, notes); removing = null;
    },
  };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]");
    if (!b) return;
    if (b.dataset.act !== "remove") removing = null;
    acts[b.dataset.act](b.dataset.k);
    if (b.dataset.act !== "load") render();
  });
  document.addEventListener("input", (e) => { if (e.target.id === "note") draft.note = e.target.value; });
  load();
})();
