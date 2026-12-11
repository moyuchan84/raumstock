// 아침 시황판의 숫자를 받아 오는 함수. Vercel에서는 /api/brief, 로컬에서는 scripts/serve.mjs가 불러요.
// 비밀 키가 없어요. 출처: Yahoo Finance chart API (프로토타입용 — data/SOURCES.md 참고)
const SYMBOLS = { kospi: "^KS11", sp500: "^GSPC", nasdaq: "^IXIC", usdkrw: "KRW=X", us10y: "^TNX", oil: "CL=F", vix: "^VIX" };
const POINT = new Set(["us10y"]); // 금리는 몇 %가 아니라 몇 %포인트 움직였는지 봐요

const day = (sec, offset) => new Date((sec + offset) * 1000).toISOString().slice(0, 10);

// Yahoo 응답 → 마지막으로 '끝난' 날의 값, 그 전날과의 차이, 평소 하루 움직임
export function summarize(key, result, now = Date.now() / 1000) {
  const { meta, timestamp = [] } = result;
  const closes = result.indicators.quote[0].close;
  let rows = timestamp.map((t, i) => [day(t, meta.gmtoffset), closes[i]]).filter(([, v]) => Number.isFinite(v) && v > 0);
  const session = meta.currentTradingPeriod?.regular;
  if (session && now < session.end) rows = rows.filter(([d]) => d < day(session.start, meta.gmtoffset)); // 아직 안 끝난 날은 빼요
  if (rows.length < 30) throw new Error("not enough data");
  const change = (a, b) => (POINT.has(key) ? b - a : (b / a - 1) * 100);
  const moves = rows.slice(1).map((r, i) => Math.abs(change(rows[i][1], r[1]))).sort((a, b) => a - b);
  const [date, last] = rows.at(-1);
  return {
    key, date, last, unit: POINT.has(key) ? "point" : "percent",
    change: change(rows.at(-2)[1], last),
    typical: moves[Math.floor(moves.length / 2)], // 지난 1년 하루 움직임의 가운데 값
    spark: rows.slice(-22).map(([, v]) => Number(v.toFixed(2))),
  };
}

async function one(key) {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(SYMBOLS[key])}?range=1y&interval=1d`;
  const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`${key} ${res.status}`);
  return summarize(key, (await res.json()).chart.result[0]);
}

export default async function handler(req, res) {
  const settled = await Promise.allSettled(Object.keys(SYMBOLS).map(one));
  const items = settled.filter((s) => s.status === "fulfilled").map((s) => s.value);
  settled.filter((s) => s.status === "rejected").forEach((s) => console.error("brief:", s.reason?.message));
  res.statusCode = items.length ? 200 : 502;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  // 다 받았을 때만 30분 동안 저장해 둬요
  res.setHeader("Cache-Control", items.length === Object.keys(SYMBOLS).length ? "public, s-maxage=1800, stale-while-revalidate=3600" : "no-store");
  res.end(JSON.stringify({ fetched: new Date().toISOString(), items }));
}
