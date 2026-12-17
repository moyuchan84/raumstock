// 큰 움직임, 이유 읽는 법: AI가 이유를 지어내지 않고, 사람이 쓴 지난 사례와 '이유 카드'로 연습해요.
// 뉴스 해설은 나중에 붙인 설명일 수 있다는 걸 알려 주는 게 목적이에요. 설명은 docs/NEWS_WHY.md
(() => {
  const KEY = "raum.newsday.v1";
  const CASES = [
    { t: "2008년 9월, 큰 투자은행이 무너졌어요", what: "미국의 큰 투자은행 리먼브라더스가 파산을 신청하자 세계 주가가 크게 떨어지고, 은행끼리도 돈을 빌려주지 않으려 했어요.",
      news: "\"금융 시스템이 흔들린다\"", ask: "리먼 이전에도 집값 하락과 부실 대출 이야기는 계속 나왔어요. 그때는 왜 이렇게까지 떨어지지 않았을까요?", later: "각국이 돈을 풀고 은행을 도운 뒤에야 불안이 가라앉기 시작했어요. 바닥이 어디였는지는 지나고 나서야 알 수 있었어요." },
    { t: "2020년 3월, 코로나로 모든 게 한꺼번에 떨어졌어요", what: "감염병이 퍼지며 세계 주가가 몇 주 만에 크게 떨어지고, 공포지수(VIX)가 아주 높이 치솟았어요.",
      news: "\"코로나 확산 공포\"", ask: "안전하다고 알려진 자산도 같이 팔린 날이 있었어요. 이유가 '공포' 하나뿐이었을까요, 현금이 급히 필요한 사람이 많았던 걸까요?", later: "각국이 금리를 내리고 돈을 푼다고 발표한 뒤 주가는 빠르게 돌아왔어요. 실제 경제 숫자는 그 뒤에도 한참 나빴어요." },
    { t: "2022년, 금리를 올리자 기술주가 힘들었어요", what: "물가가 크게 오르자 미국이 금리를 여러 번 올렸고, 나스닥 같은 기술주 점수가 한 해 동안 크게 내려갔어요.",
      news: "\"금리 인상 때문에 성장주 약세\"", ask: "같은 해에 오른 종목도 있었어요. '금리 때문'이라는 말이 모든 종목에 똑같이 맞았을까요?", later: "그 이유가 맞았는지, 다른 이유가 겹쳤는지는 지금도 전문가들이 다르게 말해요." },
    { t: "2024년 8월, 하루 만에 아시아 주가가 크게 떨어졌어요", what: "일본 주가가 하루에 10% 넘게 빠지고 한국 주가도 크게 내려갔다가, 다음 날 크게 되돌려졌어요.",
      news: "\"일본 금리 인상과 엔화 강세, 미국 경기 걱정\"", ask: "이유가 세 가지로 나열됐어요. 그중 몇 퍼센트가 어느 이유 때문인지 누가 말할 수 있을까요?", later: "다음 날 되돌려진 걸 보면 '이유'만큼 '서둘러 판 사람들'의 움직임이 컸다는 설명도 나왔어요." },
  ];
  const SENSE = [
    ["이유는 나중에 붙어요", "값이 먼저 움직이고, 뉴스는 그다음에 \"왜냐하면\"을 붙여요. 같은 날 오른 이유와 내린 이유가 정반대로 쓰이기도 해요."],
    ["이유는 보통 여러 개예요", "\"금리 때문\"처럼 하나로 말하면 이해하긴 쉬워요. 하지만 실제로는 여러 이유와 사람들의 심리가 겹쳐요."],
    ["아는 이유는 이미 값에 들어가 있어요", "모두가 아는 소식은 보통 값에 먼저 반영돼요. 뉴스를 본 뒤 움직여도 늦을 때가 많아요."],
  ];
  const SEARCH = (q) => "https://search.naver.com/search.naver?where=news&query=" + encodeURIComponent(q);
  const $ = (q) => document.querySelector(q);
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
  const write = (v) => { try { localStorage.setItem(KEY, JSON.stringify(v)); return true; } catch { return false; } };
  let cards = read(), removing = null, failed = false;

  function caseCard(c) {
    return `<details class="card"><summary><b>${c.t}</b></summary>
      <p>${c.what}</p>
      <p class="small">뉴스가 말한 이유: ${c.news}</p>
      <p class="note">함께 생각해요 · ${c.ask}</p>
      <p class="small">나중에 보니 · ${c.later}</p></details>`;
  }
  function cardRow(c, i) {
    const del = removing === i ? `<button class="link" data-d="${i}">정말 지울까요? 한 번 더 누르면 지워져요</button>` : `<button class="link" data-d="${i}">지우기</button>`;
    return `<article class="card"><div class="row"><b>${esc(c.what)}</b><span class="small">${esc(c.date)}</span></div>
      <p class="small">뉴스가 말한 이유 · ${esc(c.news)}</p>
      <p class="small">다르게 볼 수 있는 이유 · ${esc(c.other || "아직 못 적었어요")}</p>
      <p class="small">아직 모르는 것 · ${esc(c.unknown || "아직 못 적었어요")}</p>${del}</article>`;
  }
  function render() {
    $("#app").innerHTML = `
      <header><p class="eyebrow">큰 움직임, 이유 읽는 법</p><h1>값이 크게 움직인 날, 이유는 믿어도 될까요?</h1>
        <p class="small">AI가 이유를 대신 말해 주지 않아요. 지난 사례와 '이유 카드'로 뉴스의 설명을 한 걸음 떨어져 읽는 연습을 해요.</p></header>
      <section class="card"><h2>먼저 알아 둘 세 가지</h2>${SENSE.map((s) => `<div class="note"><b>${s[0]}</b><p>${s[1]}</p></div>`).join("")}</section>
      <section><h2>지난 큰 움직임 네 번</h2>${CASES.map(caseCard).join("")}</section>
      <section class="card"><h2>이유 카드 만들기</h2>
        <p class="small">시황판에서 크게 움직인 숫자 하나를 골라, 뉴스가 한 말과 내 생각을 나란히 적어 보세요. 정답은 없어요.
          <a href="brief.html">오늘 시황판 보기</a></p>
        <label>무엇이 움직였나요?<input id="what" maxlength="40" placeholder="예: 코스피가 크게 내렸어요"></label>
        <label>뉴스가 말한 이유<input id="news" maxlength="80" placeholder="뉴스 제목에서 본 이유"></label>
        <label>다르게 볼 수 있는 이유<input id="other" maxlength="80" placeholder="다른 이유도 있을까요?"></label>
        <label>아직 모르는 것<input id="unknown" maxlength="80" placeholder="이 이유로 알 수 없는 것"></label>
        <a id="find" class="link" target="_blank" rel="noopener">이 움직임으로 뉴스 검색해 보기</a>
        <button class="main" id="save">카드 저장하기</button>
        ${failed ? `<p class="small">이 기기에 저장하지 못했어요. 저장 공간을 확인해 주세요.</p>` : ""}
      </section>
      ${cards.length ? `<section><h2>내 이유 카드</h2>${cards.map(cardRow).join("")}</section>` : ""}
      <p class="foot">교육용 · 투자 권유 아님 · 사례는 큰 흐름만 적었어요. 숫자와 날짜는 직접 확인해 보세요. 카드는 이 기기에만 저장돼요.</p>`;
    const sync = () => { const w = ($("#what").value || "").trim(); const f = $("#find"); f.href = SEARCH(w || "증시 급락 이유"); $("#save").disabled = !($("#what").value.trim() && $("#news").value.trim()); };
    ["what", "news", "other", "unknown"].forEach((id) => $("#" + id).addEventListener("input", sync)); sync();
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.id === "save") {
      const g = (id) => $("#" + id).value.trim(), d = new Date();
      cards = [{ what: g("what"), news: g("news"), other: g("other"), unknown: g("unknown"), date: `${d.getMonth() + 1}월 ${d.getDate()}일` }, ...cards].slice(0, 30);
      failed = !write(cards); render();
    } else if (b.dataset.d !== undefined) {
      const i = Number(b.dataset.d);
      if (removing === i) { cards.splice(i, 1); removing = null; write(cards); } else removing = i;
      render();
    }
  });
  render();
})();
