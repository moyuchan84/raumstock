// 회사 뜯어보기 데이터: node scripts/fetch-companies.mjs → prototype/company-data.js
// 분기마다 한 번 다시 돌리면 돼요. 비공식 주소라 출시 전에는 허락된 데이터로 바꿔야 해요.
import { writeFileSync } from "node:fs";

export const LIST = ["005930.KS", "005380.KS", "035420.KS", "035720.KS", "004370.KS", "AAPL", "NFLX", "DIS", "MCD", "KO"];
const UA = { "User-Agent": "Mozilla/5.0" };
const FIELDS = { revenue: "OperatingRevenue", net: "NetIncomeCommonStockholders", assets: "TotalAssets", debt: "TotalLiabilitiesNetMinorityInterest" };

async function json(url, headers = UA) {
  const r = await fetch(url, { headers });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r.json();
}

async function financials(symbol) {
  const types = [...Object.values(FIELDS).map((f) => "annual" + f), "trailingNetIncomeCommonStockholders"].join(",");
  const j = await json(`https://query2.finance.yahoo.com/ws/fundamentals-timeseries/v1/finance/timeseries/${symbol}?type=${types}&period1=1577836800&period2=${Math.floor(Date.now() / 1000)}`);
  const rows = {};
  for (const r of j.timeseries.result) rows[r.meta.type[0]] = (r[r.meta.type[0]] || []).filter(Boolean);
  const byDate = {};
  for (const [key, f] of Object.entries(FIELDS))
    for (const x of rows["annual" + f] || []) (byDate[x.asOfDate] ||= { end: x.asOfDate })[key] = x.reportedValue.raw;
  const years = Object.values(byDate).filter((y) => Object.keys(FIELDS).every((k) => Number.isFinite(y[k]))).sort((a, b) => a.end.localeCompare(b.end)).slice(-4);
  const t = (rows.trailingNetIncomeCommonStockholders || []).at(-1);
  if (years.length < 3 || !t) throw new Error(`${symbol}: 자료 부족 (${years.length}년, 12개월 ${t ? "있음" : "없음"})`);
  return { years, recent: { end: t.asOfDate, net: t.reportedValue.raw } };
}

// 조각 수 = 시가총액 ÷ 주가. 한국은 네이버 증권(보통주), 미국은 Yahoo.
async function koreanShares(symbol) {
  const code = symbol.slice(0, 6);
  const j = await json(`https://m.stock.naver.com/api/stock/${code}/integration`);
  const text = j.totalInfos.find((x) => x.key === "시총").value; // 예: "1,043조 5,607억"
  const num = (re) => Number((text.match(re)?.[1] || "0").replaceAll(",", ""));
  const mcap = num(/([\d,]+)조/) * 1e12 + num(/([\d,]+)억/) * 1e8;
  const basic = await json(`https://m.stock.naver.com/api/stock/${code}/basic`);
  const price = Number(basic.closePrice.replaceAll(",", ""));
  return { shares: Math.round(mcap / price), price };
}

async function usQuotes(symbols) {
  const cookie = (await fetch("https://fc.yahoo.com", { headers: UA })).headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");
  const headers = { ...UA, Cookie: cookie };
  const crumb = await (await fetch("https://query1.finance.yahoo.com/v1/test/getcrumb", { headers })).text();
  const j = await json(`https://query1.finance.yahoo.com/v7/finance/quote?symbols=${symbols.join(",")}&crumb=${encodeURIComponent(crumb)}`, headers);
  return Object.fromEntries(j.quoteResponse.result.map((q) => [q.symbol, { shares: Math.round(q.marketCap / q.regularMarketPrice), price: q.regularMarketPrice }]));
}

const us = await usQuotes(LIST.filter((s) => !s.endsWith(".KS")));
const out = {};
for (const s of LIST) {
  const kr = s.endsWith(".KS");
  out[s] = { currency: kr ? "KRW" : "USD", ...(await financials(s)), ...(kr ? await koreanShares(s) : us[s]) };
  const last = out[s].years.at(-1);
  console.log(s, last.end, "매출", last.revenue, "순이익", last.net, "12개월", out[s].recent.end, out[s].recent.net, "PER", ((out[s].shares * out[s].price) / out[s].recent.net).toFixed(1));
}
const today = new Date().toISOString().slice(0, 10);
writeFileSync(new URL("../prototype/company-data.js", import.meta.url), `// scripts/fetch-companies.mjs가 만든 파일 (${today}). 직접 고치지 마세요.\nwindow.RAUM_COMPANY_DATA = ${JSON.stringify({ fetched: today, companies: out }, null, 1)};\n`);
