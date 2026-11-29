// 라움스톡 일러스트 (인라인 SVG). 아트 바이블(docs/ART_AND_RELEASE.md) 스타일:
// 굵고 둥근 남색 외곽선, 단색 오프셋 그림자, 팔레트 하늘·해바라기·민트·분홍.
// Gemini로 만든 정식 그림이 나오면 같은 이름으로 교체할 수 있게 함수 단위로 나눠 둡니다.
window.RAUM_ART = (() => {
  const INK = "#16223d";
  const S = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
  const svg = (vb, body, cls = "") => `<svg viewBox="${vb}" class="art ${cls}" aria-hidden="true">${body}</svg>`;

  // 안내자 부엉이 "라우" — mood: happy | ok | worried | scared | proud
  // 외곽선 없이 면과 빛으로 그려요. 한 화면에 여러 마리가 나와도 겹치지 않게 그라데이션 id에 번호를 붙여요.
  let owlNo = 0;
  function owl(mood = "ok") {
    const k = `rau${++owlNo}`, u = (n) => `url(#${k}${n})`;
    const grad = (type, n, attr, stops) => `<${type}Gradient id="${k}${n}" ${attr}>${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("")}</${type}Gradient>`;
    const line = (d, color, w, extra = "") => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
    const both = (s) => `${s}<g transform="matrix(-1 0 0 1 120 0)">${s}</g>`; // 왼쪽만 그리고 오른쪽은 뒤집어요
    const DARK = "#2a1a12";

    // 눈: r = 눈 크기, p = 눈동자 크기, lid = 위 눈꺼풀이 덮는 정도
    const eye = (x, r, p, lid) => {
      const y = 48, top = y - r + lid;
      return `<clipPath id="${k}e${x}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath>
        <circle cx="${x}" cy="${y}" r="${r + 1.5}" fill="#5a3a26"/>
        <circle cx="${x}" cy="${y}" r="${r}" fill="${u("iris")}"/>
        <circle cx="${x}" cy="${y + .4}" r="${p}" fill="#1b100b"/>
        <circle cx="${x + p * .5}" cy="${y - p * .5}" r="${Math.max(1.1, p * .34)}" fill="#fff"/>
        <circle cx="${x - p * .55}" cy="${y + p * .6}" r=".7" fill="#fff" opacity=".7"/>
        ${lid ? `<g clip-path="url(#${k}e${x})"><path d="M${x - r - 1} ${y - r - 1} H${x + r + 1} V${top} Q${x} ${top - 2.4} ${x - r - 1} ${top} Z" fill="#c9a079"/>${line(`M${x - r - 1} ${top} Q${x} ${top - 2.4} ${x + r + 1} ${top}`, DARK, 1.5)}</g>` : ""}`;
    };
    // 웃는 눈
    const smile = (x) => line(`M${x - 8} 50 Q${x} 40.500 ${x + 8} 50`, DARK, 2.8) + line(`M${x - 6.500} 52.500 Q${x} 49 ${x + 6.500} 52.500`, "#b98d66", 1, 'opacity=".6"');
    const pair = (r, p, lid) => eye(45, r, p, lid) + eye(75, r, p, lid);
    const eyes = {
      happy: smile(45) + smile(75),
      proud: smile(45) + smile(75),
      ok: pair(8.6, 4.9, 2.6),
      worried: pair(8.4, 4.4, 3.4) + both(line("M35 39.500 Q43 38 51 33.500", "#4a2e1e", 2.4)),
      scared: pair(9.4, 2.8, 0) + both(line("M35 36 Q43 30.500 52 33", "#4a2e1e", 2.4)),
    }[mood] || pair(8.6, 4.9, 2.6);

    // 가슴 깃털: 작은 V 무늬를 어긋나게
    const chest = [[84, [50, 60, 70]], [91, [45, 55, 65, 75]], [98, [50, 60, 70]]]
      .map(([y, xs]) => xs.map((x) => line(`M${x - 3} ${y} Q${x} ${y + 3.600} ${x + 3} ${y}`, "#b88a5c", 1.2, 'opacity=".65"')).join("")).join("");

    return svg("0 0 120 120", `
      <defs>
        ${grad("linear", "body", 'x1="0" y1="0" x2="0" y2="1"', [[0, "#8a5c40"], [.55, "#6b432e"], [1, "#442a1d"]])}
        ${grad("linear", "wing", 'x1="0" y1="0" x2="0" y2="1"', [[0, "#6f4631"], [1, "#2f1c13"]])}
        ${grad("radial", "face", 'cx=".5" cy=".42" r=".62"', [[0, "#fffaf0"], [.7, "#f3e2c6"], [1, "#d9bb94"]])}
        ${grad("linear", "belly", 'x1="0" y1="0" x2="0" y2="1"', [[0, "#f6e6cb"], [1, "#d3b087"]])}
        ${grad("radial", "iris", 'cx=".5" cy=".65" r=".6"', [[0, "#ffd36b"], [.6, "#d98a1f"], [1, "#7a4210"]])}
        ${grad("linear", "gold", 'x1="0" y1="0" x2="1" y2="1"', [[0, "#fff0b8"], [.45, "#d9a93f"], [1, "#8c6218"]])}
        ${grad("linear", "beak", 'x1="0" y1="0" x2="0" y2="1"', [[0, "#f2c45a"], [1, "#a96a17"]])}
        ${grad("linear", "scarf", 'x1="0" y1="0" x2="0" y2="1"', [[0, "#23806a"], [1, "#0d4739"]])}
        ${grad("radial", "shade", 'cx=".5" cy=".5" r=".5"', [[0, "#16223d"], [1, "#16223d00"]])}
      </defs>
      <ellipse cx="60" cy="113.500" rx="36" ry="5" fill="${u("shade")}" opacity=".4"/>
      ${both(`<path d="M30 36 C23 24 21 13 23 5 C31 11 42 17 51 22 Z" fill="${u("wing")}"/>${line("M26 11 C30 18 36 24 42 27", "#c39370", 1.3, 'opacity=".75"')}`)}
      <path d="M60 15 C87 15 99 36 99 62 C99 91 83 109 60 109 C37 109 21 91 21 62 C21 36 33 15 60 15 Z" fill="${u("body")}"/>
      <path d="M60 71 C76 71 83 84 81 95 C78 104 70 108 60 108 C50 108 42 104 39 95 C37 84 44 71 60 71 Z" fill="${u("belly")}"/>
      ${chest}
      ${both(`<path d="M26 56 C16 70 18 93 38 105 C43 92 40 70 26 56 Z" fill="${u("wing")}"/>${line("M26 70 C25 82 29 92 36 100 M31 69 C33 79 35 87 38 93", "#a97a58", 1, 'opacity=".6"')}`)}
      <path d="M60 33 C53 25 31 27 29 47 C28 62 43 73 60 77 C77 73 92 62 91 47 C89 27 67 25 60 33 Z" fill="${u("face")}" stroke="#a87b54" stroke-width="1.4"/>
      ${line("M60 33 V24 M54 27 L50 21.500 M66 27 L70 21.500", "#d3ac85", 1.2, 'opacity=".7"')}
      ${eyes}
      <path d="M55.500 56 Q60 53.500 64.500 56 Q63.500 63 60 67.500 Q56.500 63 55.500 56 Z" fill="${u("beak")}"/>
      ${mood === "scared" ? '<ellipse cx="60" cy="67.500" rx="2.800" ry="3" fill="#4a2410"/>' : ""}
      ${line("M60 56 V61", "#ffe7a6", 1, 'opacity=".8"')}
      <path d="M31 68 Q60 86 89 68 L91 76 Q60 96 29 76 Z" fill="${u("scarf")}"/>
      <path d="M76 80 L87 77 L91 99 L84 97 L80 101 Z" fill="${u("scarf")}"/>
      ${line("M32 71 Q60 89 88 71", "#6fc3a8", .9, 'opacity=".55"')}
      ${line("M55 83 Q53 87 56 89", u("gold"), 1.2)}
      <circle cx="60" cy="95" r="8.600" fill="${u("gold")}"/><circle cx="60" cy="95" r="6.300" fill="#fffdf6"/>
      ${line("M60 95 V90.800 M60 95 L63.200 96.600", "#3a2a18", 1.3)}
      <circle cx="60" cy="95" r="1" fill="#8c6218"/><circle cx="60" cy="86.200" r="1.800" fill="${u("gold")}"/>
      ${both(line("M48 108 q-1 3 -4 4.500 M50 108.500 v4.500 M52 108 q1 3 4 4.500", "#b77a22", 2.4))}
      ${mood === "proud" ? both('<path d="M15 27 l1.800 5 5 1.800 -5 1.800 -1.800 5 -1.800 -5 -5 -1.800 5 -1.800 Z" fill="#e5ad2f"/>') : ""}
      ${mood === "scared" ? '<path d="M95 34 q6 8 2.500 11 q-3.500 2.500 -6 -1 q-1.500 -3.500 3.500 -10 Z" fill="#8cc7f2"/>' : ""}`, `owl owl-${mood}`);
  }

  // 돼지저금통 열기구 (3D가 안 될 때 대신 보여주는 그림)
  function balloon() {
    return svg("0 0 160 170", `
      <ellipse cx="84" cy="164" rx="34" ry="4" fill="${INK}" opacity=".15"/>
      <path d="M50 36 L40 10 L66 26 Z" fill="#ff9bb3" ${S}/><path d="M110 36 L120 10 L94 26 Z" fill="#ff9bb3" ${S}/>
      <ellipse cx="80" cy="62" rx="58" ry="50" fill="#ff9bb3" ${S}/>
      <path d="M40 40 q16 -16 36 -18" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/>
      <rect x="68" y="12" width="24" height="7" rx="3" fill="${INK}"/>
      <ellipse cx="80" cy="72" rx="18" ry="13" fill="#ff7f9f" ${S}/>
      <ellipse cx="74" cy="72" rx="3" ry="4.5" fill="${INK}"/><ellipse cx="86" cy="72" rx="3" ry="4.5" fill="${INK}"/>
      <circle cx="58" cy="54" r="4.5" fill="${INK}"/><circle cx="102" cy="54" r="4.5" fill="${INK}"/>
      <ellipse cx="48" cy="70" rx="7" ry="4" fill="#ff7f9f" opacity=".8"/><ellipse cx="112" cy="70" rx="7" ry="4" fill="#ff7f9f" opacity=".8"/>
      <path d="M50 102 L64 132 M110 102 L96 132 M70 110 L70 132 M90 110 L90 132" ${S}/>
      <rect x="60" y="130" width="40" height="26" rx="5" fill="#c98b4f" ${S}/>
      <path d="M60 140 h40" ${S}/>
      <circle cx="134" cy="112" r="9" fill="#ffc83d" ${S}/><path d="M134 107 v10" ${S}/>`, "balloon");
  }

  // 시장의 4계절 바퀴 — current: spring|summer|autumn|winter
  function seasonWheel(current) {
    const Q = [
      { id: "spring", name: "봄", tag: "금융장세", fill: "#ffc2d4", icon: "🌸", a0: -90 },
      { id: "summer", name: "여름", tag: "실적장세", fill: "#ffe08a", icon: "☀️", a0: 0 },
      { id: "autumn", name: "가을", tag: "역금융장세", fill: "#ffb27a", icon: "🍂", a0: 90 },
      { id: "winter", name: "겨울", tag: "역실적장세", fill: "#bcd7f5", icon: "❄️", a0: 180 },
    ];
    const cx = 100, cy = 100, r = 84;
    const pt = (deg, rr) => [cx + rr * Math.cos((deg * Math.PI) / 180), cy + rr * Math.sin((deg * Math.PI) / 180)];
    const parts = Q.map((q) => {
      const [x1, y1] = pt(q.a0, r), [x2, y2] = pt(q.a0 + 90, r);
      const [lx, ly] = pt(q.a0 + 45, 52);
      const on = q.id === current;
      return `<g class="wq ${on ? "on" : ""}">
        <path d="M${cx} ${cy} L${x1} ${y1} A${r} ${r} 0 0 1 ${x2} ${y2} Z" fill="${q.fill}" ${S} ${on ? "" : 'opacity=".55"'}/>
        <text x="${lx}" y="${ly - 6}" text-anchor="middle" font-size="20">${q.icon}</text>
        <text x="${lx}" y="${ly + 14}" text-anchor="middle" font-size="13" font-weight="700" fill="${INK}">${q.name}</text>
        <text x="${lx}" y="${ly + 28}" text-anchor="middle" font-size="9.5" fill="${INK}">${q.tag}</text></g>`;
    }).join("");
    const cur = Q.find((q) => q.id === current);
    const needle = cur ? (() => { const [nx, ny] = pt(cur.a0 + 45, 30); return `<path d="M${cx} ${cy} L${nx} ${ny}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`; })() : "";
    return svg("0 0 200 200", `${parts}
      <path d="M${cx + 92} ${cy - 30} a96 96 0 0 1 0 60" fill="none" ${S} marker-end="url(#wa)"/>
      <defs><marker id="wa" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="${INK}"/></marker></defs>
      ${needle}<circle cx="${cx}" cy="${cy}" r="10" fill="#ffc83d" ${S}/>`, "wheel");
  }

  // 배우기 카드용 작은 그림들
  const lessons = {
    stock: () => svg("0 0 120 90", `
      <rect x="22" y="22" width="76" height="58" rx="4" fill="#e6f0fa" ${S}/>
      <path d="M16 24 L60 6 L104 24 Z" fill="#ff8a5b" ${S}/>
      <rect x="34" y="34" width="14" height="14" fill="#fff" ${S}/><rect x="72" y="34" width="14" height="14" fill="#fff" ${S}/>
      <rect x="52" y="54" width="16" height="26" fill="#ffc83d" ${S}/>
      <path d="M98 50 l14 -6 l2 22 l-16 4 z" fill="#ffc83d" ${S}/>`),
    fin: () => svg("0 0 120 90", `
      <path d="M14 30 h92 l-8 -18 h-76 z" fill="#ffc83d" ${S}/>
      <path d="M30 12 v18 M46 12 v18 M62 12 v18 M78 12 v18 M94 12 v18" stroke="#fff" stroke-width="5"/>
      <path d="M14 30 h92 l-8 -18 h-76 z" fill="none" ${S}/>
      <rect x="20" y="30" width="80" height="50" fill="#fff" ${S}/>
      <rect x="20" y="58" width="80" height="22" fill="#4fb3a1" ${S}/>
      <path d="M42 38 h10 l-2 18 h-6 z" fill="#ffe08a" ${S}/>
      <rect x="66" y="40" width="6" height="14" fill="#ff8a5b" ${S}/><rect x="76" y="34" width="6" height="20" fill="#d33131" ${S}/><rect x="86" y="44" width="6" height="10" fill="#2360c4" ${S}/>`),
    rate: () => svg("0 0 120 90", `
      <path d="M50 80 L60 60 L70 80 Z" fill="#a98bff" ${S}/>
      <g transform="rotate(-14 60 58)"><rect x="12" y="54" width="96" height="8" rx="4" fill="#c98b4f" ${S}/>
      <rect x="16" y="30" width="26" height="24" rx="4" fill="#d33131" ${S}/><rect x="78" y="34" width="26" height="20" rx="4" fill="#4fb3a1" ${S}/></g>
      <text x="29" y="54" text-anchor="middle" font-size="11" font-weight="700" fill="#fff" transform="rotate(-14 60 58)">금리</text>
      <text x="91" y="56" text-anchor="middle" font-size="11" font-weight="700" fill="#fff" transform="rotate(-14 60 58)">채권</text>`),
    spread: () => svg("0 0 120 90", `
      ${[18, 60, 102].map((x, i) => `<ellipse cx="${x}" cy="42" rx="7" ry="9" fill="#fff" ${S}/><ellipse cx="${x + 8}" cy="44" rx="6" ry="8" fill="#ffe08a" ${S}/>
        <path d="M${x - 16} 48 h36 l-5 26 h-26 z" fill="${["#ff8a5b", "#ffc83d", "#4fb3a1"][i]}" ${S}/><path d="M${x - 10} 48 q12 -26 26 0" fill="none" ${S}/>`).join("")}`),
    mix: () => {
      const parts = [[0.4, "#ff8a5b"], [0.3, "#4fb3a1"], [0.15, "#ffc83d"], [0.15, "#a98bff"]];
      let a = -Math.PI / 2;
      const arcs = parts.map(([p, c]) => {
        const a2 = a + p * Math.PI * 2;
        const d = `M60 45 L${60 + 36 * Math.cos(a)} ${45 + 36 * Math.sin(a)} A36 36 0 ${p > 0.5 ? 1 : 0} 1 ${60 + 36 * Math.cos(a2)} ${45 + 36 * Math.sin(a2)} Z`;
        a = a2;
        return `<path d="${d}" fill="${c}" ${S}/>`;
      }).join("");
      return svg("0 0 120 90", `${arcs}<circle cx="60" cy="45" r="13" fill="#fff" ${S}/>`);
    },
    season: () => seasonWheel(null),
    seed: () => svg("0 0 120 90", `
      <ellipse cx="58" cy="54" rx="38" ry="28" fill="#ff9bb3" ${S}/>
      <path d="M30 34 l-4 -14 l14 8" fill="#ff9bb3" ${S}/>
      <rect x="48" y="25" width="18" height="5" rx="2" fill="#16223d"/>
      <ellipse cx="92" cy="56" rx="9" ry="8" fill="#ff7f9f" ${S}/>
      <circle cx="74" cy="46" r="3.5" fill="#16223d"/>
      <path d="M34 80 v6 M50 82 v6 M66 82 v6 M82 80 v6" ${S}/>
      <circle cx="57" cy="10" r="9" fill="#ffc83d" ${S}/><path d="M57 5 v10" ${S}/>`),
    margin: () => svg("0 0 120 90", `
      <ellipse cx="46" cy="32" rx="26" ry="22" fill="#ff9bb3" ${S}/>
      <path d="M30 50 l8 14 M62 50 l-8 14" ${S}/><rect x="34" y="62" width="24" height="14" rx="3" fill="#c98b4f" ${S}/>
      <path d="M58 70 C78 70 80 60 92 62" fill="none" ${S} stroke-dasharray="4 5"/>
      <path d="M86 58 h22 l6 26 h-34 z" fill="#56627c" ${S}/>
      <text x="97" y="78" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">빚</text>`),
  };

  return { owl, balloon, seasonWheel, lessons };
})();
