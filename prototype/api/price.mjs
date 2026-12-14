// 회사 뜯어보기의 지금 주가. /api/price?s=005930.KS — 정해 둔 회사만 받아요. 비밀 키 없음.
const ALLOWED = new Set(["005930.KS", "005380.KS", "035420.KS", "035720.KS", "004370.KS", "AAPL", "NFLX", "DIS", "MCD", "KO"]);

export default async function handler(req, res) {
  const s = new URL(req.url, "http://x").searchParams.get("s");
  const send = (code, body, cache = "no-store") => {
    res.statusCode = code;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", cache);
    res.end(JSON.stringify(body));
  };
  if (!ALLOWED.has(s)) return send(400, { error: "unknown symbol" });
  try {
    const r = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${s}?range=5d&interval=1d`, { headers: { "User-Agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error(`${s} ${r.status}`);
    const { meta } = (await r.json()).chart.result[0];
    const price = meta.regularMarketPrice;
    if (!(price > 0)) throw new Error(`${s} no price`);
    const date = new Date((meta.regularMarketTime + meta.gmtoffset) * 1000).toISOString().slice(0, 10);
    send(200, { symbol: s, price, date }, "public, s-maxage=1800, stale-while-revalidate=3600");
  } catch (e) {
    console.error("price:", e.message);
    send(502, { error: "unavailable" });
  }
}
