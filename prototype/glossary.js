// 어른용 화면 속 용어 풀이 — 어려운 낱말에 점선 밑줄을 긋고, 누르면 한 줄 풀이가 떠요. 어른용 도구 화면들이 함께 써요(설명은 docs/GLOSSARY.md).
// 낱말 목록은 window.RAUM_GLOSS로도 열려 있어서 words.html(투자 말 사전)이 같은 목록을 써요. 교육용 설명이고 투자 권유가 아니에요.
(() => {
  // [이름, [본문에서 찾을 말들], 한 줄 풀이]
  const G = [
    ["주식", ["주식"], "회사를 잘게 쪼갠 한 조각이에요. 조각을 가지면 그 회사의 주인 중 한 명이 돼요."],
    ["매수 · 사기", ["매수"], "주식을 사는 것이에요. 증권 앱의 '사기' 버튼이에요."],
    ["매도 · 팔기", ["매도"], "가진 주식을 파는 것이에요. 증권 앱의 '팔기' 버튼이에요."],
    ["호가창", ["호가창"], "'이 값에 팔겠다', '이 값에 사겠다'는 사람들이 줄을 서 있는 표예요."],
    ["호가", ["호가"], "사고팔겠다고 부른 값이에요. 가장 싸게 파는 값과 가장 비싸게 사는 값이 지금 바로 거래할 수 있는 값이에요."],
    ["잔량", ["잔량"], "그 값에 사거나 팔겠다고 기다리는 주식 수예요."],
    ["지정가", ["지정가"], "내가 정한 값에만 거래하는 주문이에요. 값이 안 맞으면 기다려요."],
    ["시장가", ["시장가"], "값은 따지지 않고 지금 나와 있는 값으로 바로 거래하는 주문이에요. 빠르지만 값이 불리해질 수 있어요."],
    ["체결", ["체결"], "주문이 실제 거래로 이루어진 것이에요."],
    ["미체결", ["미체결"], "주문을 걸어 두었지만 아직 거래가 안 된 상태예요. 취소하기 전까지 남아 있어요."],
    ["현재가", ["현재가"], "방금 마지막으로 거래된 값이에요. 내가 지금 사거나 팔 수 있는 값과는 다를 수 있어요."],
    ["전일 종가", ["전일 종가", "전일종가"], "어제 장이 끝났을 때의 값이에요. 오늘 오르내림을 재는 기준선이에요."],
    ["등락률", ["등락률"], "기준(보통 어제 종가)보다 몇 % 올랐는지 · 내렸는지예요."],
    ["거래량", ["거래량"], "정해진 기간 동안 주인이 바뀐 주식 수예요. 적으면 원하는 값에 사고팔기 어려울 수 있어요."],
    ["평균단가", ["평균단가"], "여러 번에 나눠 샀을 때 평균 얼마에 샀는지예요."],
    ["평가손익", ["평가손익"], "아직 팔지 않은 상태에서 현재가로 계산한 이익 · 손실이에요. 팔기 전에는 확정이 아니에요."],
    ["실현손익", ["실현손익"], "실제로 팔아서 확정된 이익 · 손실이에요."],
    ["예수금", ["예수금", "주문가능금액"], "증권 계좌에 들어 있는 돈이에요. 걸어 둔 주문에 묶인 돈은 주문가능금액에서 빠져요."],
    ["시가총액", ["시가총액"], "주식 한 조각의 값 × 전체 조각 수예요. 시장이 그 회사에 매긴 몸값이에요."],
    ["배당", ["배당"], "회사가 번 돈의 일부를 주주에게 나눠 주는 것이에요. 주기와 액수는 회사마다 달라요."],
    ["매출", ["매출"], "물건이나 서비스를 팔아 들어온 돈 전체예요. 쓴 돈을 빼기 전의 금액이에요."],
    ["영업이익", ["영업이익"], "매출에서 물건을 만들고 팔고 운영하는 데 든 돈을 뺀 이익이에요. 본업이 얼마나 남는지 보여 줘요."],
    ["순이익", ["순이익", "당기순이익"], "세금과 이자까지 모두 빼고 최종적으로 남은 이익이에요."],
    ["부채비율", ["부채비율"], "자기 돈 대비 빚이 얼마인지 보는 비율이에요. 높을수록 빚 부담이 커요."],
    ["EPS", ["EPS"], "주식 한 조각이 1년에 번 이익이에요(순이익 ÷ 주식 수)."],
    ["PER", ["PER"], "주가가 한 조각의 1년 이익의 몇 배인지예요. 높으면 이익에 비해 비싸게 평가받는다는 뜻이지만, 좋고 나쁨을 가르는 기준은 아니에요."],
    ["PBR", ["PBR"], "주가가 한 조각당 순자산(회사가 가진 것 − 빚)의 몇 배인지예요."],
    ["분산투자", ["분산투자", "나눠 담기"], "한곳에 몰지 않고 여러 곳에 나눠 담는 것이에요. 한 곳이 크게 내려도 충격이 줄어요."],
    ["복리", ["복리"], "이익에 다시 이익이 붙는 계산이에요. 기간이 길수록 눈덩이처럼 커지지만, 손실에도 똑같이 적용돼요."],
    ["변동성", ["변동성"], "값이 오르내리는 폭이에요. 클수록 마음이 흔들리기 쉬워요."],
    ["낙폭", ["낙폭"], "높았던 값에서 얼마나 떨어졌는지예요. −30%는 고점의 70%가 됐다는 뜻이에요."],
    ["ETF", ["ETF"], "여러 종목을 묶어 놓고, 그 묶음 자체를 주식처럼 사고파는 상품이에요."],
    ["코스피", ["코스피", "KOSPI"], "한국 거래소에 상장된 큰 회사들의 평균적인 움직임을 보여 주는 지수예요."],
    ["코스닥", ["코스닥", "KOSDAQ"], "규모가 작고 성장 중인 회사가 많은 한국 시장과 그 지수예요."],
    ["나스닥", ["나스닥", "NASDAQ"], "미국의 기술 회사가 많은 시장과 그 지수예요."],
    ["S&P 500", ["S&P 500", "S&P500"], "미국 대표 회사 500곳의 움직임을 보여 주는 지수예요."],
    ["지수", ["지수"], "여러 종목의 움직임을 하나의 숫자로 묶어 보여 주는 값이에요."],
    ["금리", ["금리"], "돈을 빌리는 값(이자율)이에요. 금리가 오르면 대출 부담이 커지고, 주식 같은 위험 자산에는 불리하게 작용하기도 해요."],
    ["환율", ["환율"], "다른 나라 돈과 바꾸는 비율이에요. 해외 주식은 환율에 따라 내 원화 수익이 달라져요."],
    ["물가 · 인플레이션", ["인플레이션", "물가"], "물건 값이 전반적으로 오르는 것이에요. 같은 돈으로 살 수 있는 물건이 줄어들어요."],
    ["상한가", ["상한가"], "하루에 오를 수 있는 최대 폭(한국은 전일 종가의 +30%)까지 오른 값이에요."],
    ["하한가", ["하한가"], "하루에 내릴 수 있는 최대 폭(−30%)까지 내린 값이에요."],
    ["신용거래", ["신용거래", "신용 매수"], "증권사에서 돈을 빌려 주식을 사는 것이에요. 이익도 손실도 커지고 이자가 붙어요."],
    ["레버리지", ["레버리지"], "빌린 돈이나 파생상품으로 내 돈보다 크게 투자하는 것이에요. 손실도 같은 비율로 커져요."],
    ["손절", ["손절"], "더 내려 손실이 커지기 전에 손해를 보고 파는 것이에요."],
    ["물타기", ["물타기"], "값이 내렸을 때 더 사서 평균단가를 낮추는 것이에요. 이유가 같다면 위험도 같이 늘어나요."],
    ["리딩방", ["리딩방"], "'이 종목 사라'고 알려 주는 유료 · 무료 채팅방이에요. 사기와 불법 영업이 많아 조심해야 해요."],
    ["원금보장", ["원금보장", "원금 보장"], "투자한 돈은 잃지 않는다는 약속이에요. 주식에서는 지킬 수 없는 말이라 의심해야 해요."],
    ["공시", ["공시"], "회사가 투자자에게 알려야 하는 중요한 정보를 공개하는 제도예요. DART 같은 곳에서 볼 수 있어요."],
  ];
  window.RAUM_GLOSS = G;

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const root = document.querySelector("#app");
  if (!root) return; // words.html 같은 곳은 목록만 쓰고 밑줄은 긋지 않아요

  const css = document.createElement("style");
  css.textContent = `.gl{border-bottom:1.5px dotted #8c99b8;cursor:help;border-radius:2px}.gl:hover,.gl:focus-visible{background:rgba(255,200,61,.14);outline:0}
  #glpop{position:fixed;left:0;right:0;bottom:0;z-index:50;display:none;padding:0 12px calc(12px + env(safe-area-inset-bottom))}
  #glpop.on{display:block}#glpop>div{max-width:520px;margin:0 auto;padding:14px 16px;border-radius:16px;background:#19233b;color:#e9eefb;border:1px solid #ffc83d;box-shadow:0 8px 30px rgba(0,0,0,.5);font:15px/1.55 "Pretendard Variable",Pretendard,-apple-system,"Malgun Gothic",sans-serif;word-break:keep-all}
  #glpop b{display:block;margin-bottom:2px}#glpop small{display:block;margin-top:6px;color:#8c99b8}#glpop button{margin-top:8px;min-height:40px;padding:6px 14px;border-radius:10px;border:1px solid #243150;background:#121a2e;color:#e9eefb;font:inherit;cursor:pointer}`;
  document.head.appendChild(css);
  const pop = document.createElement("div");
  pop.id = "glpop"; pop.setAttribute("role", "dialog"); pop.setAttribute("aria-live", "polite");
  document.body.appendChild(pop);

  // 가장 긴 말부터 찾도록 정렬한 하나의 정규식
  const map = new Map();
  G.forEach((g, i) => g[1].forEach((a) => map.set(a, i)));
  const keys = [...map.keys()].sort((a, b) => b.length - a.length);
  const re = new RegExp(keys.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"), "g");
  const SKIP = "button,a,input,textarea,select,label,h1,h2,h3,.eyebrow,.gl,script,style,svg,.chart,table,.foot";

  let busy = false;
  const mark = () => {
    busy = true;
    try {
      const used = new Set(root.querySelectorAll(".gl")); // 이미 칠한 칸은 건드리지 않고
      const seen = new Set([...used].map((e) => e.dataset.g));
      const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (!n.nodeValue.trim() || n.parentElement.closest(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
      const nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
      for (const n of nodes) {
        const txt = n.nodeValue; re.lastIndex = 0;
        let m, last = 0, frag = null;
        while ((m = re.exec(txt))) {
          const gi = map.get(m[0]);
          if (seen.has(String(gi))) continue; // 화면 전체에서 낱말마다 처음 한 번만
          // 한글 낱말의 일부(예: '분산'이 '분산되어')는 피하고 앞뒤가 낱말 경계일 때만
          const pre = txt[m.index - 1], post = txt[m.index + m[0].length];
          if (/[A-Za-z0-9]/.test(m[0][0]) && /[A-Za-z0-9]/.test(pre || "")) continue;
          if (/[A-Za-z0-9]/.test(m[0].slice(-1)) && /[A-Za-z0-9]/.test(post || "")) continue;
          seen.add(String(gi));
          frag ||= document.createDocumentFragment();
          frag.append(txt.slice(last, m.index));
          const s = document.createElement("span");
          s.className = "gl"; s.dataset.g = gi; s.tabIndex = 0; s.setAttribute("role", "button"); s.textContent = m[0];
          frag.append(s); last = m.index + m[0].length;
        }
        if (frag) { frag.append(txt.slice(last)); n.replaceWith(frag); }
      }
    } finally { busy = false; }
  };

  const open = (el) => {
    const g = G[+el.dataset.g];
    pop.innerHTML = `<div><b>${esc(g[0])}</b>${esc(g[2])}<small>교육용 설명이에요. 투자 권유가 아니에요.</small><button type="button">닫기</button></div>`;
    pop.classList.add("on");
    pop.querySelector("button").focus({ preventScroll: true });
  };
  const close = () => pop.classList.remove("on");
  document.addEventListener("click", (e) => {
    const t = e.target.closest(".gl");
    if (t) { e.preventDefault(); return open(t); }
    if (e.target.closest("#glpop button") || !e.target.closest("#glpop")) close();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
    else if ((e.key === "Enter" || e.key === " ") && e.target.classList?.contains("gl")) { e.preventDefault(); open(e.target); }
  });

  let t = 0;
  const obs = new MutationObserver(() => { if (busy) return; clearTimeout(t); t = setTimeout(() => { mark(); obs.takeRecords(); }, 60); });
  obs.observe(root, { childList: true, subtree: true });
  mark(); obs.takeRecords();
})();
