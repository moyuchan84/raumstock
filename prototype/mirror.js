// 내 투자 버릇 거울 — 하락 체험(drop.html)과 점검 카드(check.html)에 쌓인 내 기록을 모아 "이런 일이 있었어요"를 보여 줘요.
// 판정도, 점수도, 사라/말라는 말도 없어요. 사실 한 줄 뒤에 "스스로에게 물어볼 것" 하나만 붙여요. 설명은 docs/HABIT_MIRROR.md
(() => {
  const $ = (q) => document.querySelector(q);
  const R = window.RAUM_RISK;
  const CARDS = "raum.check.cards.v1", NOTE = "raum.mirror.note.v1";
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const SC = { basket: ["미국 큰 회사 500곳 모음", "느린 하락"], tech: ["스마트폰을 만드는 큰 기술 회사", "느린 하락"], video: ["화상 회의 서비스 회사", "빠른 하락"], cruise: ["크루즈 여행 회사", "빠른 하락"], insure: ["큰 보험 회사", "느린 하락"] };
  const WHY = { own: "내가 아는 회사라서", fund: "실적이 좋아지고 있어서", growth: "앞으로 클 것 같아서", cheap: "값이 많이 내려서", crowd: "남들이 사거나 뉴스에 나와서", tip: "누가 추천해서", gut: "그냥 감" };
  const DAY = 86400000;
  const median = (v) => { const a = v.slice().sort((x, y) => x - y), n = a.length; return n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2; };
  const pct = R.pct;

  // 사례마다 가장 최근 기록
  function lastBySc(all) { const m = new Map(); for (const r of all) m.set(r.sc, r); return [...m.values()]; }

  // 관찰 목록: { t: 제목, f: 사실(HTML), q: 되물을 것, a?: [링크 글, href] }
  function observe() {
    const drops = R.load(), cards = read(CARDS, []), out = [];
    const last = lastBySc(drops);

    if (last.length) {
      const sold = last.filter((r) => r.kind === "sold"), worried = last.filter((r) => r.kind === "worried"), calm = last.filter((r) => r.kind === "calm");
      out.push({ t: "연습에서의 내 마음", f: `해 본 ${last.length}가지 중 <b>팔아 버린 것 ${sold.length}</b> · 불안했던 것 ${worried.length} · 끝까지 괜찮았던 것 ${calm.length}이에요.${sold.length ? ` 팔았던 지점은 ${sold.map((r) => pct(r.tol)).join(", ")}였어요.` : ""}`,
        q: sold.length || worried.length ? "팔고 싶었던 그 순간, 내 머릿속에 가장 크게 떠오른 생각은 무엇이었나요? 그 생각은 '사실'이었나요, '걱정'이었나요?" : "끝까지 괜찮았다면, 그때 무엇이 나를 붙잡아 줬나요? 진짜 내 돈이어도 같을까요?" });
    }

    const fast = last.filter((r) => SC[r.sc]?.[1] === "빠른 하락"), slow = last.filter((r) => SC[r.sc]?.[1] === "느린 하락");
    if (fast.length && slow.length) {
      const f = median(fast.map((r) => r.tol)), s = median(slow.map((r) => r.tol));
      if (Math.abs(f - s) >= 0.1) out.push({ t: "빠르게 떨어질 때 vs 천천히 떨어질 때", f: `빠르게 떨어진 사례(2020년 같은)에서는 ${pct(f)}쯤, 천천히 떨어진 사례에서는 ${pct(s)}쯤에서 마음이 흔들렸어요. ${f > s ? "빠를 때 더 일찍" : "천천히 갈 때 더 일찍"} 흔들린 셈이에요.`,
        q: "실제로는 어느 쪽이 더 자주 오나요? 그리고 나는 어느 쪽을 더 견디기 어려워하나요?" });
    }

    for (const id of new Set(drops.map((r) => r.sc))) {
      const rs = drops.filter((r) => r.sc === id);
      if (rs.length >= 2) {
        const a = rs[0].tol, b = rs[rs.length - 1].tol;
        if (Math.abs(a - b) >= 0.1 && SC[id]) { out.push({ t: `같은 사례를 다시 해 봤어요 — ${SC[id][0]}`, f: `처음엔 ${pct(a)}에서, 다시 했을 땐 ${pct(b)}에서 흔들렸어요.`,
          q: "달라진 이유가 '결과를 이미 알아서'인가요, 아니면 '마음이 단단해져서'인가요? 실제 투자에서는 결과를 알 수 없어요." }); break; }
      }
    }

    if (cards.length) {
      const m = R.mine(), lc = cards[cards.length - 1];
      if (m && (lc.half === "wait" || lc.half === "hold") && m.tol > -0.3 && m.shaken * 2 >= m.n)
        out.push({ t: "말과 연습이 달라요", f: `가장 최근 점검 카드에서 반 토막이 돼도 "${lc.half === "wait" ? "기다릴 수 있다" : "버틸 것 같다"}"고 답했어요. 그런데 연습에서는 가운데 값 ${pct(m.tol)}에서 마음이 흔들렸어요.`,
          q: "둘 중 어느 쪽이 진짜 나에 가까운가요? 카드의 답을 고치거나, 넣는 금액을 줄여야 할까요?", a: ["점검 카드 다시 쓰기", "check.html"] });
      else if (m && (lc.half === "sell" || lc.half === "nosleep") && m.shaken === 0 && m.n >= 2)
        out.push({ t: "연습에서는 더 잘 버텼어요", f: `점검 카드에서는 반 토막이면 "${lc.half === "sell" ? "팔 것 같다" : "잠을 못 잘 것 같다"}"고 했지만, 연습 ${m.n}가지에서는 끝까지 괜찮았어요.`,
          q: "연습은 연습이라 마음이 덜 아팠을 수 있어요. 어느 쪽이 진짜 내 모습일까요?" });

      const weak = cards.filter((c) => (c.why || []).some((k) => ["crowd", "tip", "gut"].includes(k)));
      const cnt = {}; for (const c of cards) for (const k of c.why || []) cnt[k] = (cnt[k] || 0) + 1;
      const top = Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, n]) => `${WHY[k]} ${n}번`).join(" · ");
      out.push({ t: "내가 사려는 이유", f: `점검 카드 ${cards.length}장에서 많이 고른 이유는 ${top || "아직 없어요"}.${weak.length ? ` 그중 <b>${weak.length}장</b>은 '남들 · 추천 · 감'을 골랐어요.` : ""}`,
        q: weak.length ? "그 이유 말고, 내가 직접 확인한 사실(이익 · 빚 · 하는 일)은 하나라도 있었나요?" : "고른 이유를 뒷받침하는 숫자 하나를 회사 뜯어보기에서 찾아볼 수 있나요?", a: ["회사 뜯어보기", "company.html"] });

      const heard = cards.filter((c) => c.heard === "yes").length;
      if (heard) out.push({ t: "'무조건 오른대요' 말", f: `카드 ${cards.length}장 중 <b>${heard}장</b>에서 '무조건 오른다'는 말을 들었다고 했어요.`, q: "그 말을 한 사람은 내가 사고 나서 이득을 보나요, 손해를 보나요? 그 사람은 틀렸을 때 책임지나요?" });

      const risky = cards.filter((c) => c.money === "soon" || c.money === "loan").length;
      if (risky) out.push({ t: "돈의 성격", f: `카드 ${cards.length}장 중 <b>${risky}장</b>이 1년 안에 쓸 돈이거나 빌린 돈이 섞여 있었어요.`, q: "그 돈이 반으로 줄어든 날에도 쓸 일이 생기면 어떻게 하나요? 그때 팔아야 한다면 '기다림'은 선택이 아니에요." });

      const big = cards.filter((c) => c.share === "gt50" || c.share === "20to50").length;
      if (big) out.push({ t: "한 곳에 많이 넣었어요", f: `카드 ${cards.length}장 중 <b>${big}장</b>이 전체 자산의 20% 이상이었어요.`, q: "이 한 종목이 반 토막이 되면 내 전체 자산은 얼마나 줄어드나요? 그 숫자를 보고도 같은 금액을 넣을 건가요?" });

      const nolater = cards.filter((c) => !(c.later || []).length && !c.sign).length;
      if (nolater) out.push({ t: "다시 확인할 때를 정하지 않았어요", f: `카드 ${cards.length}장 중 <b>${nolater}장</b>은 언제 다시 볼지, 어떤 신호면 틀린 것인지 정해 두지 않았어요.`, q: "정해 두지 않으면 흔들릴 때 그 순간의 기분이 결정해요. 지금 기준 하나만 정해 볼까요?" });

      const noagainst = cards.filter((c) => !(c.against || "").trim()).length;
      if (noagainst) out.push({ t: "사지 말아야 할 이유", f: `카드 ${cards.length}장 중 <b>${noagainst}장</b>은 '사지 말아야 할 이유'를 쓰지 못했어요.`, q: "좋은 점만 보이는 건 정말 좋은 투자라서일까요, 아직 덜 알아봐서일까요?" });

      const old = cards.filter((c) => !c.back && Date.now() - c.t > 3 * DAY).length, changed = cards.filter((c) => c.back?.v === "이유가 달라졌어요").length;
      if (old || changed) out.push({ t: "돌아보기", f: `${old ? `사흘 넘게 지났는데 아직 돌아보지 않은 카드가 <b>${old}장</b>이에요. ` : ""}${changed ? `돌아본 카드 중 <b>${changed}장</b>은 "이유가 달라졌어요"라고 답했어요.` : ""}`,
        q: changed ? "산 이유가 달라졌는데 아직 들고 있다면, 지금 들고 있는 새로운 이유는 무엇인가요?" : "지금 그 카드를 열어 보면 산 이유가 아직도 맞나요?", a: ["점검 카드 보기", "check.html"] });
    }
    const sp = read("raum.spot.v1", {}), sr = Object.values(sp);
    if (sr.length >= 3) {
      const all = sr.reduce((a, x) => a + x.all, 0), hit = sr.reduce((a, x) => a + x.hit, 0), fa = sr.reduce((a, x) => a + x.fa, 0), miss = {};
      for (const x of sr) for (const k of x.missed || []) miss[k] = (miss[k] || 0) + 1;
      const top = Object.entries(miss).sort((a, b) => b[1] - a[1])[0], NAME = { sure: "확실 · 무조건", promise: "수익률 약속", rush: "재촉", proof: "수익 인증", secret: "비밀 · 내부 정보", pay: "돈부터 내라는 말", crowd: "다들 한다는 말", auth: "권위 빌리기", norisk: "위험 이야기 빼기" };
      out.push({ t: "위험한 말 알아보기", f: `감별 연습 ${sr.length}개에서 위험 신호 ${all}개 중 ${hit}개를 찾았어요.${top ? ` 가장 자주 놓친 건 <b>${NAME[top[0]]}</b>(${top[1]}번)이에요.` : ""}${fa >= 2 ? ` 괜찮은 문장을 의심한 것도 ${fa}번 있었어요.` : ""}`,
        q: top ? "그 말을 실제로 들으면 어떤 기분이 들 것 같나요? 그때 나를 붙잡아 줄 한마디를 미리 정해 둘까요?" : "실제 글에서는 신호가 더 교묘하게 섞여 있어요. 돈 이야기가 나오면 하루를 두고 다시 읽어 볼 수 있나요?", a: ["감별 연습 다시 하기", "spot.html"] });
    }
    const dy = read("raum.diary.v1", []);
    if (dy.length >= 3) {
      const fomo = dy.filter((e) => e.feel === "fomo").length, rev = dy.filter((e) => e.rev), ch = rev.filter((e) => e.rev.still === "changed").length, wait = dy.filter((e) => !e.rev && Date.now() - e.t > 3 * DAY).length;
      out.push({ t: "투자 일기", f: `일기 ${dy.length}개를 썼고 ${rev.length}개를 돌아봤어요.${fomo ? ` <b>${fomo}번</b>은 '뒤처질까 조급했어요'라고 적었어요.` : ""}${ch ? ` 돌아본 것 중 <b>${ch}개</b>는 이유가 달라졌어요.` : ""}${wait ? ` 사흘 넘게 돌아보지 않은 일기가 <b>${wait}개</b> 있어요.` : ""}`,
        q: fomo ? "조급했던 날 적은 이유는 조급하지 않았어도 같았을까요?" : ch ? "이유가 달라졌다면 처음 이유는 얼마나 단단했던 걸까요?" : "일기에 적은 이유 중 숫자나 근거로 확인할 수 있는 건 몇 개인가요?", a: ["투자 일기 보기", "diary.html"] });
    }
    return out;
  }

  function summary() {
    const last = lastBySc(R.load());
    if (!last.length) return "";
    const rows = last.slice().sort((a, b) => a.tol - b.tol).map((r) => `<tr><td>${esc(SC[r.sc]?.[0] ?? r.sc)}</td><td class="${r.tol < 0 ? "down" : ""}">${pct(r.tol)}</td><td>${{ sold: "팔았어요", worried: "불안했어요", calm: "괜찮았어요" }[r.kind] ?? ""}</td></tr>`).join("");
    return `<section class="card"><h2>연습 기록 한눈에</h2><table><thead><tr><th>사례</th><th>흔들린 지점</th><th>그때 마음</th></tr></thead><tbody>${rows}</tbody></table></section>`;
  }

  let wipe = false;
  function render() {
    const drops = R.load(), cards = read(CARDS, []), obs = observe(), note = read(NOTE, "");
    const none = !drops.length && !cards.length && !read("raum.diary.v1", []).length;
    $("#app").innerHTML = `
      <header><p class="eyebrow">RAUMSTOCK · MIRROR</p><h1>내 투자 버릇 거울</h1>
        <p class="small">내가 해 본 연습과 적어 둔 카드를 모아서, 어떤 버릇이 보이는지 비춰 줘요. 맞다 · 틀리다는 말은 하지 않아요. 보고 나서 스스로 답해 보세요.</p></header>
      ${none ? `<section class="card hot"><h2>아직 비출 기록이 없어요</h2><p class="small">거울은 내가 직접 한 기록이 있어야 보여 줘요. 둘 중 하나만 해도 시작할 수 있어요.</p>
        <a class="main" style="text-align:center;padding:12px;border-radius:12px;text-decoration:none" href="drop.html">얼마나 떨어져도 버틸까? 연습 ›</a>
        <a href="check.html">사기 전 5분 점검 ›</a></section>` : `
      <div class="note">연습 ${drops.length}번 · 점검 카드 ${cards.length}장을 모았어요. 기록은 이 기기에만 있어요.</div>
      ${summary()}
      ${obs.map((o) => `<section class="card"><h2>${o.t}</h2><p>${o.f}</p><div class="note"><b>스스로에게 물어볼 것</b><span>${o.q}</span></div>${o.a ? `<a href="${o.a[1]}">${o.a[0]} ›</a>` : ""}</section>`).join("")}
      ${obs.length ? "" : `<div class="note">아직 거울에 비칠 만큼의 기록이 쌓이지 않았어요. 연습이나 점검을 한두 번 더 해 보세요.</div>`}
      <section class="card"><h2>거울을 보고 알게 된 것 한 줄</h2><textarea id="note" maxlength="300" placeholder="예: 빨리 떨어질 때 나는 먼저 팔고 싶어져요">${esc(note)}</textarea><button data-act="saveNote" id="sn">적어 두기</button></section>
      <button class="link" data-act="wipe">${wipe ? "정말 지울까요? 한 번 더 누르면 모든 기록이 지워져요" : "내 기록 모두 지우기"}</button>`}
      <p class="foot">기록은 이 기기의 브라우저에만 남아요. 교육용이며 투자 권유가 아니에요.</p>`;
  }

  const ACT = {
    saveNote: () => { try { localStorage.setItem(NOTE, JSON.stringify(($("#note").value || "").trim())); $("#sn").textContent = "적어 뒀어요 ✓"; } catch { $("#sn").textContent = "저장할 수 없어요"; } },
    wipe: () => {
      if (!wipe) { wipe = true; return render(); }
      ["raum.risk.v1", CARDS, NOTE, "raum.spot.v1", "raum.diary.v1", "raum.check.draft.v1"].forEach((k) => { try { localStorage.removeItem(k); } catch {} });
      wipe = false; render();
    },
  };
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-act]"); if (b && ACT[b.dataset.act]) ACT[b.dataset.act](); });
  render();
})();
