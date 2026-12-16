// 투자 일기 — 사거나 팔거나 지켜본 날 '이유'를 한두 줄 적어 두고, 사흘 뒤 "그때 이유가 지금도 맞나요?"에 답해요.
// 점수 · 판정 없음. 기록은 이 기기에만 저장(raum.diary.v1). 설명은 docs/DIARY.md
(() => {
  const $ = (q) => document.querySelector(q);
  const KEY = "raum.diary.v1", DAY = 864e5, WAIT = 3 * DAY, MAX = 100;
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const read = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v : []; } catch { return []; } };
  const write = (v) => { try { localStorage.setItem(KEY, JSON.stringify(v.slice(0, MAX))); return true; } catch { return false; } };
  const ACT = { buy: "샀어요", sell: "팔았어요", hold: "그대로 뒀어요", watch: "지켜봤어요" };
  const FEEL = { calm: "차분했어요", excited: "들떴어요", worry: "불안했어요", fomo: "뒤처질까 조급했어요" };
  const STILL = { yes: "아직 맞아요", changed: "이유가 달라졌어요", unsure: "잘 모르겠어요" };
  const ASK = { yes: "그 이유가 아직 맞는 건 어떤 근거 때문인가요?", changed: "이유가 달라졌다면, 지금 들고 있는(또는 하려는) 새로운 이유는 무엇인가요?", unsure: "무엇을 알면 정할 수 있을까요? 언제까지 알아볼까요?" };
  const fmt = (t) => new Date(t).toLocaleDateString("ko-KR", { month: "long", day: "numeric" });

  let S = { what: "", act: "", why: "", feel: "" }, rv = null /* 돌아보는 중인 일기 id */, rs = { still: "", note: "" }, del = null, msg = "";

  const seg = (name, map, cur) => `<div class="seg">${Object.entries(map).map(([k, v]) => `<button type="button" data-a="set" data-n="${name}" data-v="${k}" class="${cur === k ? "on" : ""}">${v}</button>`).join("")}</div>`;

  function entry(e) {
    const due = !e.rev && Date.now() - e.t > WAIT;
    const open = rv === e.id;
    return `<article class="ent ${due ? "due" : ""}">
      <div class="meta">${fmt(e.t)} · <span class="tag">${ACT[e.act]}</span><span class="tag">${FEEL[e.feel]}</span></div>
      <b>${esc(e.what)}</b>
      <div class="why">${esc(e.why)}</div>
      ${e.rev ? `<div class="note"><b>${fmt(e.rev.t)}에 돌아봤어요: ${STILL[e.rev.still]}</b>${e.rev.note ? `<span>${esc(e.rev.note)}</span>` : ""}<span class="small">${ASK[e.rev.still]}</span></div>`
        : open ? `<div class="card"><b>그때 적은 이유가 지금도 맞나요?</b>${seg("still", STILL, rs.still)}
            <textarea id="rn" maxlength="200" placeholder="한 줄 메모 (선택)">${esc(rs.note)}</textarea>
            <div class="seg"><button class="main" data-a="saverev" data-id="${e.id}" ${rs.still ? "" : "disabled"}>돌아보기 저장</button><button data-a="cancelrev">닫기</button></div></div>`
        : `<div class="row"><button class="${due ? "main" : ""}" data-a="rev" data-id="${e.id}">${due ? "사흘 지났어요 · 돌아보기" : "미리 돌아보기"}</button><button class="link" data-a="del" data-id="${e.id}">${del === e.id ? "정말 지울까요? 한 번 더 누르세요" : "지우기"}</button></div>`}
      ${e.rev ? `<button class="link" data-a="del" data-id="${e.id}">${del === e.id ? "정말 지울까요? 한 번 더 누르세요" : "지우기"}</button>` : ""}
    </article>`;
  }

  function render() {
    const list = read(), ok = S.what.trim() && S.act && S.why.trim() && S.feel;
    const dueN = list.filter((e) => !e.rev && Date.now() - e.t > WAIT).length;
    $("#app").innerHTML = `
      <header><p class="eyebrow">RAUMSTOCK · DIARY</p><h1>투자 일기</h1>
        <p class="small">사거나, 팔거나, 그냥 지켜본 날 <b>이유를 한두 줄</b> 적어 두세요. 며칠 뒤에 "그때 이유가 지금도 맞나?"를 스스로 물어봐요. 맞다 · 틀리다는 말은 하지 않아요. 연습으로 해도 괜찮아요.</p></header>
      ${dueN ? `<div class="note"><b>돌아볼 일기가 ${dueN}개 있어요.</b>아래 노란 테두리 일기를 열어 보세요.</div>` : ""}
      <section class="card"><h2>오늘 일기 쓰기</h2>
        <label class="lab">무엇에 대한 일기인가요?<input type="text" id="what" maxlength="40" placeholder="예: 삼성전자, 미국 지수 ETF, 연습용 종목" value="${esc(S.what)}"></label>
        <div><b>오늘 한 일</b>${seg("act", ACT, S.act)}</div>
        <label class="lab">그 이유는? (내 말로)<textarea id="why" maxlength="300" placeholder="예: 새 제품이 잘 팔린다는 기사를 읽고, 3년은 들고 갈 생각으로 샀어요.">${esc(S.why)}</textarea></label>
        <div><b>그때 마음은?</b>${seg("feel", FEEL, S.feel)}</div>
        <button class="main" data-a="save" ${ok ? "" : "disabled"}>일기 저장</button>
        ${msg ? `<p class="small">${esc(msg)}</p>` : `<p class="small">이유가 '남들이 다 해서'나 '그냥'이어도 그대로 적어 보세요. 솔직한 기록이 가장 쓸모 있어요.</p>`}</section>
      ${list.length ? `<section class="stack"><h2>내 일기 ${list.length}개</h2>${list.map(entry).join("")}</section>` : `<div class="note">아직 쓴 일기가 없어요. 첫 일기를 써 보세요. 진짜 거래가 아니어도 돼요.</div>`}
      <p class="small">버릇이 궁금하면 <a href="mirror.html">내 투자 버릇 거울</a>이, 사기 전에 더 꼼꼼히 보려면 <a href="check.html">사기 전 5분 점검</a>이 도와줘요.</p>
      <p class="foot">기록은 이 기기의 브라우저에만 남아요(최대 ${MAX}개). 교육용이며 투자 권유가 아니에요.</p>`;
  }

  document.addEventListener("input", (e) => {
    const t = e.target;
    if (t.id === "what") S.what = t.value; else if (t.id === "why") S.why = t.value; else if (t.id === "rn") { rs.note = t.value; return; } else return;
    const b = document.querySelector('[data-a="save"]'); if (b) b.disabled = !(S.what.trim() && S.act && S.why.trim() && S.feel);
  });
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-a]"); if (!b) return;
    const a = b.dataset.a;
    if (a === "set") { if (b.dataset.n === "still") rs.still = b.dataset.v; else S[b.dataset.n] = b.dataset.v; }
    else if (a === "save") {
      const list = read();
      if (write([{ id: Date.now().toString(36), t: Date.now(), what: S.what.trim(), act: S.act, why: S.why.trim(), feel: S.feel, rev: null }, ...list])) { S = { what: "", act: "", why: "", feel: "" }; msg = "저장했어요. 사흘 뒤에 돌아보기를 열어 보세요."; } else msg = "저장할 수 없어요. 브라우저 저장 공간을 확인해 주세요.";
    }
    else if (a === "rev") { rv = b.dataset.id; rs = { still: "", note: "" }; msg = ""; }
    else if (a === "cancelrev") rv = null;
    else if (a === "saverev") {
      const list = read(), x = list.find((y) => y.id === b.dataset.id);
      if (x && rs.still) { x.rev = { t: Date.now(), still: rs.still, note: (rs.note || "").trim() }; write(list); rv = null; }
    }
    else if (a === "del") {
      if (del !== b.dataset.id) del = b.dataset.id; else { write(read().filter((y) => y.id !== b.dataset.id)); del = null; }
    }
    if (a !== "del" || del === null) { /* 지우기 확인 상태는 다른 곳을 누르면 풀려요 */ }
    if (a !== "del") del = null;
    const y = scrollY; render(); scrollTo(0, y);
  });
  render();
})();
