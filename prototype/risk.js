// 하락 체험(drop.html)의 결과를 이 기기에만 저장하고, 점검표(check.html)가 읽어 가요.
// 한 기록 = { t: 시각, sc: 사례 id, amount: 연습 금액, tol: 마음이 흔들린 하락폭(−0.32 = −32%), kind: "sold" | "worried" | "calm" }
//   sold = 그 지점에서 팔았어요 · worried = 그 지점에서 불안하다고 했어요 · calm = 끝까지 불안하지 않았고 tol은 가장 낮았던 지점이에요
window.RAUM_RISK = (() => {
  const KEY = "raum.risk.v1";
  const load = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v : []; } catch { return []; } };
  const add = (rec) => { try { localStorage.setItem(KEY, JSON.stringify([...load(), rec].slice(-30))); } catch {} };
  // 사례마다 가장 최근 기록만 모아 가운데 값. 연습이 없으면 null
  function mine() {
    const last = new Map();
    for (const r of load()) last.set(r.sc, r);
    const list = [...last.values()];
    if (!list.length) return null;
    const v = list.map((r) => r.tol).sort((a, b) => a - b);
    const mid = v.length % 2 ? v[(v.length - 1) / 2] : (v[v.length / 2 - 1] + v[v.length / 2]) / 2;
    return { tol: mid, n: list.length, shaken: list.filter((r) => r.kind !== "calm").length };
  }
  const pct = (v) => `${v >= 0 ? "+" : "−"}${Math.abs(Math.round(v * 100))}%`;
  return { load, add, mine, pct };
})();
