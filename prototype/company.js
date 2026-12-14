// 회사 뜯어보기: 뭘로 버나 → 얼마나 팔았나 → 얼마나 남겼나 → 빚 → 값 → 내 생각.
// 좋다/나쁘다 판정도, 사고팔라는 말도 하지 않아요. 설명은 docs/COMPANY.md
(() => {
  const D = window.RAUM_COMPANY_DATA;
  const NOTES = "raum.company.notes.v1";
  const INFO = {
    "005930.KS": { e: "📱", name: "삼성전자", one: "반도체 · 갤럭시 · TV와 가전", earns: ["컴퓨터와 서버에 들어가는 기억 장치(메모리 반도체)", "갤럭시 휴대폰과 태블릿", "TV, 냉장고, 세탁기"], watch: "반도체 값은 크게 오르내려요. 그래서 이익도 해마다 많이 달라져요.", pref: true },
    "005380.KS": { e: "🚗", name: "현대차", one: "자동차 만들어 팔기", earns: ["현대 · 제네시스 자동차 판매", "차를 살 때 돈을 빌려주고 받는 할부 이자"], watch: "환율, 다른 나라의 관세, 전기차 경쟁에 영향을 받아요. 할부로 빌려주는 사업 때문에 빚이 커 보여요.", pref: true },
    "035420.KS": { e: "🔎", name: "NAVER", one: "검색 · 쇼핑 · 웹툰", earns: ["검색하면 나오는 광고", "쇼핑에서 받는 수수료와 네이버페이", "웹툰, 클라우드"], watch: "AI 때문에 검색하는 방법이 바뀌면 광고 수입이 달라질 수 있어요." },
    "035720.KS": { e: "💬", name: "카카오", one: "카카오톡과 그 주변 서비스", earns: ["카카오톡 광고와 선물하기", "게임, 음악(멜론), 웹툰", "카카오페이, 택시 호출"], watch: "벌여 놓은 사업이 많아요. 어느 사업이 돈을 벌고 어느 사업이 쓰는지 나눠 봐야 해요." },
    "004370.KS": { e: "🍜", name: "농심", one: "라면과 과자", earns: ["신라면, 짜파게티 같은 라면", "새우깡 같은 과자와 생수", "우리나라와 해외 판매"], watch: "밀가루 같은 재료 값이 오르면 남는 돈이 줄어요. 해외에서 얼마나 팔리는지도 중요해요." },
    AAPL: { e: "🍎", name: "애플", one: "아이폰과 그 안의 서비스", earns: ["아이폰, 맥, 아이패드, 워치 판매", "앱스토어 수수료, 저장 공간 · 음악 구독료"], watch: "아이폰이 차지하는 몫이 커요. 나라 사이의 다툼과 법 규제도 살펴야 해요." },
    NFLX: { e: "🎬", name: "넷플릭스", one: "매달 내는 구독료", earns: ["매달 받는 구독료", "광고를 보는 대신 싸게 파는 요금제의 광고비"], watch: "볼거리를 계속 만들어야 해요. 사람들이 구독을 끊으면 바로 영향이 와요." },
    DIS: { e: "🏰", name: "디즈니", one: "영화 · 방송 · 놀이공원", earns: ["영화와 디즈니+ 구독료", "스포츠 방송(ESPN)", "놀이공원, 크루즈, 캐릭터 상품"], watch: "경기가 나빠지면 놀이공원에 덜 가요. 예전 TV 방송은 보는 사람이 줄고 있어요." },
    MCD: { e: "🍔", name: "맥도날드", one: "햄버거, 그리고 가게 빌려주기", earns: ["직접 운영하는 매장의 음식 판매", "가맹점 사장님에게 받는 건물 임대료와 이름 사용료"], watch: "햄버거 회사지만 임대료와 사용료가 큰 몫이에요. 재료 값과 인건비도 봐요." },
    KO: { e: "🥤", name: "코카콜라", one: "음료 원액 팔기", earns: ["음료 원액을 병에 담는 회사에 판매", "콜라, 스프라이트, 주스, 생수"], watch: "건강을 생각해 단 음료를 덜 마시는 흐름과 환율을 살펴요." },
  };
  const $ = (q) => document.querySelector(q);
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const read = () => { try { return JSON.parse(localStorage.getItem(NOTES)) ?? []; } catch { return []; } };
  const write = (v) => { try { localStorage.setItem(NOTES, JSON.stringify(v)); return true; } catch { return false; } };

  let notes = read(), draft = { note: "", worry: "" }, removing = null, saveFailed = false;
  const prices = {}; // symbol → { price, date, live }

  const comma = (v, d = 0) => v.toLocaleString("ko-KR", { minimumFractionDigits: d, maximumFractionDigits: d });
  function money(v, cur) {
    const sign = v < 0 ? "-" : "", a = Math.abs(v), unit = cur === "USD" ? " 달러" : "원";
    if (a >= 1e12) return `${sign}${comma(a / 1e12, a >= 1e14 ? 0 : 1)}조${unit}`;
    return `${sign}${comma(a / 1e8)}억${unit}`;
  }
  const price = (v, cur) => (cur === "USD" ? `${comma(v, 2)}달러` : `${comma(v)}원`);
  const md = (d) => `${Number(d.slice(5, 7))}월 ${Number(d.slice(8))}일`;
  const yearName = (end) => (end.slice(5, 7) === "12" ? `${end.slice(0, 4)}년` : `${end.slice(0, 4)}년 ${Number(end.slice(5, 7))}월까지`);
  const times = (a, b) => comma(a / b, 1);

  function bars(years, key, cur) {
    const max = Math.max(...years.map((y) => Math.abs(y[key])));
    return `<div class="bars">${years.map((y) => `<span class="yr">${yearName(y.end)}</span><span class="track"><i class="${y[key] < 0 ? "neg" : ""}" style="width:${Math.max(2, (Math.abs(y[key]) / max) * 100).toFixed(1)}%"></i></span><b>${y[key] < 0 ? "적자 " : ""}${money(Math.abs(y[key]), cur)}</b>`).join("")}</div>`;
  }

  const step = (n, title, body) => `<article class="card"><p class="eyebrow">${n}</p><h2>${title}</h2>${body}</article>`;

  function detail(s) {
    const i = INFO[s], c = D.companies[s], cur = c.currency;
    const first = c.years[0], last = c.years.at(-1);
    const margin = (last.net / last.revenue) * 100;
    const debt = (last.debt / last.assets) * 100;
    const p = prices[s] || { price: c.price, date: D.fetched, live: false };
    const mcap = p.price * c.shares;
    const per = c.recent.net > 0 ? mcap / c.recent.net : null;
    const lastPer = last.net > 0 ? mcap / last.net : null;
    const mine = notes.map((n, idx) => ({ ...n, idx })).filter((n) => n.s === s);
    return `
      <header><p class="eyebrow">RAUMSTOCK · COMPANY</p><h1>${i.e} ${i.name}</h1><p class="small">${i.one}</p></header>
      ${step("1", "뭘로 돈을 벌까?", `<ul>${i.earns.map((x) => `<li>${x}</li>`).join("")}</ul><p class="tip">${i.watch}</p>`)}
      ${step("2", "얼마나 팔았을까?", `<p class="what"><b>매출</b>: 1년 동안 판 돈 전부. 아직 아무것도 빼지 않았어요.</p>${bars(c.years, "revenue", cur)}<p>${yearName(first.end)}에서 ${yearName(last.end)}까지 <b>${times(last.revenue, first.revenue)}배</b>가 됐어요.</p>`)}
      ${step("3", "얼마나 남겼을까?", `<p class="what"><b>순이익</b>: 재료비, 월급, 이자, 세금까지 빼고 남은 돈.</p>${bars(c.years, "net", cur)}<p class="big">${margin >= 0 ? `100원어치 팔면 <b>${comma(margin, 1)}원</b> 남았어요` : `100원어치 팔 때마다 <b>${comma(-margin, 1)}원</b> 모자랐어요`}</p><p class="small">${yearName(last.end)} 기준. 업종마다 달라서, 비슷한 회사끼리 비교해야 해요.</p>`)}
      ${step("4", "빚은 얼마나 될까?", `<p class="what"><b>부채</b>: 나중에 갚거나 내줘야 하는 것. 아직 안 낸 재료 값도 들어가요.</p>
        <div class="split" aria-hidden="true"><i style="width:${Math.min(100, debt).toFixed(1)}%"></i></div>
        <p class="big">가진 것이 100이면 빚은 <b>${comma(debt)}</b></p>
        <p>${debt > 100 ? "가진 것보다 갚을 것이 많아요. 장부에 적힌 '내 몫'이 마이너스예요. 꾸준히 버는 회사가 일부러 그러기도 하지만, 왜 그런지 꼭 알아봐야 해요." : `나머지 <b>${comma(100 - debt)}</b>이 진짜 회사 몫(자본)이에요.`}</p>
        <p class="small">${yearName(last.end)} 말 · 가진 것 ${money(last.assets, cur)}, 빚 ${money(last.debt, cur)}</p>`)}
      ${step("5", "지금 값은?", `<p class="what"><b>회사 전체 값</b> = 주식 한 조각 값 × 조각 수</p>
        <p class="big"><b>${money(mcap, cur)}</b></p>
        <p class="small">한 조각 ${price(p.price, cur)} (${md(p.date)}${p.live ? "" : " 저장해 둔 값"})</p>
        ${per ? `<p>최근 12개월에 번 돈(${money(c.recent.net, cur)})의 <b>${comma(per, 1)}년 치</b> 값이에요. 이 숫자를 <b>PER</b>이라고 해요.</p>` : `<p>최근 12개월은 손해라서 몇 년 치인지(PER) 셀 수 없어요.</p>`}
        ${per && lastPer && (lastPer / per > 1.5 || per / lastPer > 1.5) ? `<p class="tip">${yearName(last.end)} 이익으로 나누면 <b>${comma(lastPer, 1)}년 치</b>예요. 그 뒤로 이익이 크게 달라졌어요. 어느 이익이 앞으로도 이어질지가 중요해요.</p>` : ""}
        <p class="small">숫자가 작다고 꼭 싼 것은 아니에요. 사람들이 앞으로 이익이 줄 거라고 볼 때도 작아져요.${i.pref ? " 이 회사는 우선주가 따로 있는데 여기서는 보통주만 세어서, 값과 PER이 실제보다 작게 나와요." : ""}</p>`)}
      <article class="card form"><p class="eyebrow">6</p><h2>내 생각 적기</h2>
        <label for="note">이 회사를 아이에게 한 줄로 설명한다면?</label>
        <input id="note" maxlength="100" value="${esc(draft.note)}" autocomplete="off" placeholder="예: 라면을 만들어 여러 나라에 파는 회사">
        <label for="worry">걱정되거나 더 궁금한 것은?</label>
        <input id="worry" maxlength="100" value="${esc(draft.worry)}" autocomplete="off" placeholder="예: 재료 값이 오르면?">
        ${saveFailed ? `<p class="up">이 브라우저에서는 저장이 막혀 있어요.</p>` : ""}
        <button class="main" data-act="save">기록하기</button></article>
      ${mine.map((n) => `<article class="note"><div class="row"><b>${md(n.date)}에 적은 것</b><button class="link" data-act="remove" data-k="${n.idx}">${removing === n.idx ? "한 번 더 누르면 지워요" : "지우기"}</button></div>
        ${n.note ? `<p>"${esc(n.note)}"</p>` : ""}${n.worry ? `<p>궁금한 것: ${esc(n.worry)}</p>` : ""}
        <p class="small">그때 한 조각 ${price(n.price, cur)} → 지금 ${price(p.price, cur)}</p></article>`).join("")}
      <a class="news" href="https://news.google.com/search?q=${encodeURIComponent(i.name + " 실적")}&hl=ko&gl=KR&ceid=KR:ko" target="_blank" rel="noopener">${i.name} 뉴스 찾아보기 ›</a>`;
  }

  function list() {
    return `
      <header><p class="eyebrow">RAUMSTOCK · COMPANY</p><h1>회사 뜯어보기</h1>
        <p class="small">아는 회사 하나를 골라 다섯 가지만 봐요. 뭘로 버는지, 얼마나 팔고 남기는지, 빚과 값.</p></header>
      ${Object.entries(INFO).map(([s, i]) => `<a class="pick" href="#${s}"><span>${i.e}</span><div><b>${i.name}</b><small>${i.one}${notes.some((n) => n.s === s) ? " · 기록 있음" : ""}</small></div><i aria-hidden="true">›</i></a>`).join("")}`;
  }

  const current = () => { const s = decodeURIComponent(location.hash.slice(1)); return INFO[s] && D.companies[s] ? s : null; };

  function render() {
    const s = current();
    $("#app").innerHTML = (s ? detail(s) : list()) +
      `<p class="foot">재무 숫자: Yahoo Finance · 조각 수: 네이버 증권, Yahoo Finance (${md(D.fetched)} 받음). 늦거나 틀릴 수 있어요.<br>회사를 알아보는 연습이에요. 투자 권유가 아니에요.</p>`;
    $(".back").textContent = s ? "‹ 회사 고르기" : "‹ 라움스톡 처음으로";
    $(".back").setAttribute("href", s ? "#" : "index.html");
  }

  async function loadPrice(s) {
    if (prices[s]) return;
    try {
      const res = await fetch(`api/price?s=${encodeURIComponent(s)}`, { signal: AbortSignal.timeout(10000) });
      const body = await res.json();
      if (!res.ok || !(body.price > 0)) throw new Error("no price");
      prices[s] = { price: body.price, date: body.date, live: true };
    } catch { return; } // 못 받으면 저장해 둔 값을 그대로 보여 줘요
    if (current() === s) render();
  }

  function open() {
    draft = { note: "", worry: "" }; removing = null; saveFailed = false;
    render();
    window.scrollTo(0, 0);
    if (current()) loadPrice(current());
  }

  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]");
    if (!b) return;
    if (b.dataset.act === "save") {
      const s = current(), c = D.companies[s];
      const note = draft.note.trim(), worry = draft.worry.trim();
      if (!note && !worry) return $("#note").focus();
      const p = prices[s] || { price: c.price, date: D.fetched };
      const next = [{ s, date: p.date, price: p.price, note, worry }, ...notes].slice(0, 100);
      saveFailed = !write(next);
      if (!saveFailed) { notes = next; draft = { note: "", worry: "" }; }
      removing = null;
    } else {
      const i = Number(b.dataset.k);
      if (removing !== i) removing = i;
      else { notes.splice(i, 1); write(notes); removing = null; }
    }
    render();
  });
  document.addEventListener("input", (e) => { if (e.target.id === "note" || e.target.id === "worry") draft[e.target.id] = e.target.value; });
  window.addEventListener("hashchange", open);
  open();
})();
