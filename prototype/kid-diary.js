// 꼬마 탐험가 '한 줄 그림일기' — 어른용 투자 일기(diary.html)의 아이 버전
// 오늘 마음에 남은 것 · 그때 마음 · 한 줄을 남기고, 사흘 뒤 "그때 마음이 지금도 같아?"를 다시 봐요.
// 원칙: 점수 · 보상 · 순위 없음. 글은 선택이고 엄마 아빠가 같이 써 줘도 돼요. 저장은 이 기기에만(최근 20개). 설명은 docs/DIARY.md
window.RAUM_KID_DIARY = ({ $, show, home }) => {
  const KEY = "raum-kid-diary-v1", DAY = 864e5;
  const load = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v : []; } catch { return []; } };
  let list = load();
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(list.slice(0, 20))); } catch {} };
  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const WHAT = [["🍦", "가게 구경"], ["🪙", "동전 사고팔기"], ["💬", "친구 말 듣기"], ["📺", "영상 보기"], ["📖", "새 말 배우기"]];
  const FEEL = [["😄", "신나요"], ["😌", "편안해요"], ["😟", "걱정돼요"], ["🤔", "궁금해요"]];
  const fmt = (t) => new Date(t).toLocaleDateString("ko-KR", { month: "long", day: "numeric" });
  let st = { m: "menu" }, w = { what: null, feel: null, line: "" }; // menu | write

  function item(e, i) {
    const due = !e.back && Date.now() - e.t > 3 * DAY;
    return `<li>${WHAT[e.what][0]} ${fmt(e.t)} · ${FEEL[e.feel][0]} ${FEEL[e.feel][1]}${e.line ? `<br>“${esc(e.line)}”` : ""}
      ${e.back ? `<br><span class="small">다시 봤더니: ${e.back === "same" ? "마음이 같아요" : "마음이 달라졌어요"}</span>` : due ? `<div class="opts"><button data-act="diaryback" data-i="${i}" data-v="same">그때 마음이 지금도 같아요</button><button data-act="diaryback" data-i="${i}" data-v="diff">마음이 달라졌어요</button></div>` : ""}</li>`;
  }

  function menu() {
    return `
      <div class="banner"><span class="em">📓</span><div><b>한 줄 그림일기</b><small>오늘 내 마음을 남겨요</small></div></div>
      <div class="menu"><button class="big main" data-act="diarywrite"><span>✏️</span><div>오늘 일기 쓰기</div></button><button class="big" data-act="diaryhome"><span>⬅️</span><div>처음 화면으로</div></button></div>
      ${list.length ? `<div class="card"><h2>내 일기</h2><ul>${list.map(item).join("")}</ul><p class="small">이 기록은 이 기기에만 있어요.</p></div>` : `<div class="card"><p>아직 쓴 일기가 없어요. 오늘 있었던 일 하나만 골라 봐요.</p></div>`}
      <p class="note">엄마·아빠가 같이 써 줘도 좋아요. 어른용은 <a href="diary.html">투자 일기</a>예요.</p>`;
  }

  function write() {
    const ok = w.what !== null && w.feel !== null;
    return `
      <div class="banner"><span class="em">✏️</span><div><b>오늘 일기</b><small>고르고, 한 줄만 써 봐요</small></div></div>
      <div class="card"><h2>오늘 마음에 남은 건?</h2><div class="opts">${WHAT.map(([e, t], i) => `<button data-act="diarypick" data-k="what" data-v="${i}" class="${w.what === i ? "on" : ""}">${e} ${t}</button>`).join("")}</div>
        <h2>그때 마음은?</h2><div class="opts">${FEEL.map(([e, t], i) => `<button data-act="diarypick" data-k="feel" data-v="${i}" class="${w.feel === i ? "on" : ""}">${e} ${t}</button>`).join("")}</div>
        <h2>한 줄 쓰기 <span class="small">(안 써도 돼요)</span></h2><input type="text" id="diaryline" maxlength="60" placeholder="예: 값이 내려가서 조금 무서웠어요" value="${esc(w.line)}" style="width:100%;padding:12px;border-radius:14px;border:1px solid var(--line);font-size:1.05rem">
        <div class="menu" style="margin-top:12px"><button class="big main" data-act="diarysave" ${ok ? "" : "disabled"}><span>💾</span><div>일기 저장</div></button><button class="big" data-act="diarymenu"><span>⬅️</span><div>그만하기</div></button></div></div>`;
  }

  const render = () => { $("#main").innerHTML = { menu, write }[st.m](); };

  document.addEventListener("input", (e) => { if (e.target.id === "diaryline") w.line = e.target.value; });

  function act(a, d) {
    if (a === "diaryopen") { st = { m: "menu" }; return show(); }
    if (a === "diaryhome") { st = { m: "menu" }; return home(); }
    if (a === "diarymenu") { st = { m: "menu" }; render(); return scrollTo(0, 0); }
    if (a === "diarywrite") { w = { what: null, feel: null, line: "" }; st = { m: "write" }; render(); return scrollTo(0, 0); }
    if (a === "diarypick") { w[d.k] = +d.v; return render(); }
    if (a === "diarysave") {
      if (w.what === null || w.feel === null) return;
      list = [{ t: Date.now(), what: w.what, feel: w.feel, line: w.line.trim(), back: null }, ...list].slice(0, 20); keep();
      st = { m: "menu" }; render(); return scrollTo(0, 0);
    }
    if (a === "diaryback") { const e = list[+d.i]; if (e) { e.back = d.v; keep(); } return render(); }
  }
  return { render, act };
};
