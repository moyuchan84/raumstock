// 라움스톡 일러스트 (인라인 SVG): 네이비 바탕 + 골드 선 + 아이보리. 캐릭터나 만화풍 그림은 쓰지 않아요.
window.RAUM_ART = (() => {
  const svg = (vb, body, cls = "") => `<svg viewBox="${vb}" class="art ${cls}" aria-hidden="true">${body}</svg>`;

  // 라움스톡 엠블럼: 네이비 원판 + 골드 테두리 + 시장 흐름 선. mood: happy | ok | worried | scared | proud
  // 캐릭터 대신 쓰는 표시예요. 선의 모양이 시장 분위기를 알려 줘요.
  let markNo = 0;
  function guide(mood = "ok") {
    const k = `rm${++markNo}`;
    const LINE = {
      happy: "M31 76 L48 62 L60 69 L87 44", proud: "M31 76 L48 62 L60 69 L87 44", ok: "M31 68 L47 57 L61 66 L87 53",
      worried: "M31 52 L48 63 L61 57 L87 72", scared: "M31 44 L47 60 L58 52 L87 78",
    };
    const d = LINE[mood] || LINE.ok, [ex, ey] = d.split("L").pop().trim().split(" ").map(Number);
    const ticks = Array.from({ length: 48 }, (_, i) => {
      const a = (i / 48) * Math.PI * 2, r = i % 4 ? 47.5 : 46;
      return `M${(60 + Math.cos(a) * r).toFixed(1)} ${(60 + Math.sin(a) * r).toFixed(1)}L${(60 + Math.cos(a) * 49.5).toFixed(1)} ${(60 + Math.sin(a) * 49.5).toFixed(1)}`;
    }).join("");
    return svg("0 0 120 120", `
      <defs>
        <radialGradient id="${k}b" cx=".38" cy=".3" r=".85"><stop offset="0" stop-color="#31426b"/><stop offset="1" stop-color="#121a2e"/></radialGradient>
        <linearGradient id="${k}g" x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fbeab4"/><stop offset=".5" stop-color="#d9ad4c"/><stop offset="1" stop-color="#97701f"/></linearGradient>
        <linearGradient id="${k}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6c371" stop-opacity=".38"/><stop offset="1" stop-color="#e6c371" stop-opacity="0"/></linearGradient>
      </defs>
      <circle cx="60" cy="60" r="56" fill="url(#${k}b)"/>
      <circle cx="60" cy="60" r="54" fill="none" stroke="url(#${k}g)" stroke-width="2.4"/>
      <path d="${ticks}" stroke="url(#${k}g)" stroke-width="1" opacity=".55"/>
      <circle cx="60" cy="60" r="40" fill="none" stroke="#e6c371" stroke-width=".8" opacity=".35"/>
      <path d="${d} L87 84 L31 84 Z" fill="url(#${k}a)"/>
      <path d="${d}" fill="none" stroke="url(#${k}g)" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="${ex}" cy="${ey}" r="4.6" fill="#fff6d8" stroke="url(#${k}g)" stroke-width="2"/>
      ${mood === "proud" ? `<path d="M60 22 l3 7.6 7.6 3 -7.6 3 -3 7.6 -3 -7.6 -7.6 -3 7.6 -3 Z" fill="url(#${k}g)"/>` : ""}`, `guide guide-${mood}`);
  }

  // 선 그림에 함께 쓰는 색
  const GOLD = "#d9ad4c", IVORY = "#f6efdc", NAVY = "#131c33", NAVY2 = "#223153", UP = "#e0646a", DOWN = "#5b8fe8";
  const L = `fill="none" stroke="${GOLD}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
  const F = `fill="${NAVY2}" stroke="${GOLD}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
  const label = (x, y, text, size = 11, color = IVORY) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="700" fill="${color}">${text}</text>`;
  // icons.js의 아이콘을 SVG 안에 넣어요
  const icon = (name, x, y, size, color) => window.RAUM_ICONS.svg(name).replace("<svg ", `<svg x="${x}" y="${y}" width="${size}" height="${size}" style="color:${color};width:${size}px;height:${size}px" `);

  // 시장의 4계절 바퀴 — current: spring|summer|autumn|winter (지금 계절만 골드로 채워요)
  function seasonWheel(current) {
    const Q = [
      { id: "spring", name: "봄", tag: "금융장세", icon: "sprout", a0: -90 },
      { id: "summer", name: "여름", tag: "실적장세", icon: "sun", a0: 0 },
      { id: "autumn", name: "가을", tag: "역금융장세", icon: "tree", a0: 90 },
      { id: "winter", name: "겨울", tag: "역실적장세", icon: "snow", a0: 180 },
    ];
    const cx = 100, cy = 100, r = 90;
    const pt = (deg, rr) => [cx + rr * Math.cos((deg * Math.PI) / 180), cy + rr * Math.sin((deg * Math.PI) / 180)];
    const parts = Q.map((q) => {
      const [x1, y1] = pt(q.a0, r), [x2, y2] = pt(q.a0 + 90, r);
      const [lx, ly] = pt(q.a0 + 45, 53);
      const on = q.id === current, ink = on ? NAVY : IVORY;
      return `<g class="wq ${on ? "on" : ""}">
        <path d="M${cx} ${cy} L${x1} ${y1} A${r} ${r} 0 0 1 ${x2} ${y2} Z" fill="${on ? GOLD : NAVY}" stroke="${GOLD}" stroke-width="1.200" stroke-linejoin="round"/>
        ${icon(q.icon, lx - 10, ly - 25, 20, on ? NAVY : GOLD)}
        ${label(lx, ly + 10, q.name, 14, ink)}${label(lx, ly + 24, q.tag, 10, ink)}</g>`;
    }).join("");
    return svg("0 0 200 200", `<circle cx="${cx}" cy="${cy}" r="96" fill="none" stroke="${GOLD}" stroke-width="1" opacity=".45"/>${parts}
      <circle cx="${cx}" cy="${cy}" r="11" fill="${NAVY2}" stroke="${GOLD}" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="3.500" fill="${GOLD}"/>`, "wheel");
  }

  // 배우기 카드용 작은 그림들
  const candle = (x, top, h, color) => `<path d="M${x + 4} ${top - 6}v${h + 12}" stroke="${color}" stroke-width="1.500"/><rect x="${x}" y="${top}" width="8" height="${h}" rx="1.500" fill="${color}"/>`;
  const lessons = {
    stock: () => svg("0 0 120 90", `
      <path d="M26 38h68v40H26z" ${F}/><path d="M31 16h58l9 22H22z" ${F}/>
      <path d="M22 38a9.500 8 0 0 0 19 0a9.500 8 0 0 0 19 0a9.500 8 0 0 0 19 0a9.500 8 0 0 0 19 0" ${L}/>
      <rect x="35" y="54" width="23" height="15" rx="2" ${L}/><rect x="68" y="54" width="17" height="24" rx="2" ${L}/><path d="M12 78h96" ${L}/>`),
    fin: () => svg("0 0 120 90", `
      <rect x="28" y="8" width="64" height="74" rx="6" ${F}/><path d="M40 22h40M40 32h26M40 70h40" ${L}/>
      <path d="M43 54h8v16h-8z" fill="${GOLD}" opacity=".55"/><path d="M56 46h8v24h-8z" fill="${GOLD}" opacity=".75"/><path d="M69 40h8v30h-8z" fill="${GOLD}"/>`),
    rate: () => svg("0 0 120 90", `
      <path d="M50 80L60 60l10 20z" ${F}/><path d="M42 80h36" ${L}/>
      <g transform="rotate(-11 60 56)"><path d="M10 58h100" ${L}/>
      <rect x="12" y="32" width="34" height="23" rx="5" ${F}/><rect x="74" y="32" width="34" height="23" rx="5" ${F}/>
      ${label(29, 48, "금리")}${label(91, 48, "채권")}</g>`),
    spread: () => svg("0 0 120 90", [8, 46, 84].map((x) => `<path d="M${x} 46h28l-4 30h-20z" ${F}/><path d="M${x + 5} 46q9-24 18 0M${x + 3} 58h22" ${L}/>
      <circle cx="${x + 10}" cy="40" r="4.500" fill="${GOLD}"/><circle cx="${x + 19}" cy="41" r="3.500" fill="${IVORY}"/>`).join("")),
    mix: () => {
      let a = -Math.PI / 2;
      const arcs = [[0.4, GOLD], [0.3, IVORY], [0.15, "#7f95c4"], [0.15, "#8d7438"]].map(([p, c]) => {
        const a2 = a + p * Math.PI * 2;
        const d = `M${60 + 32 * Math.cos(a)} ${45 + 32 * Math.sin(a)} A32 32 0 0 1 ${60 + 32 * Math.cos(a2)} ${45 + 32 * Math.sin(a2)}`;
        a = a2;
        return `<path d="${d}" fill="none" stroke="${c}" stroke-width="13"/>`;
      }).join("");
      return svg("0 0 120 90", `${arcs}<circle cx="60" cy="45" r="19" ${L} opacity=".5"/>`);
    },
    season: () => seasonWheel(null),
    seed: () => svg("0 0 120 90", `
      ${[72, 63, 54].map((y) => `<ellipse cx="40" cy="${y}" rx="22" ry="7" ${F}/>`).join("")}
      <path d="M84 78V44" ${L}/><path d="M84 54C84 41 76 35 65 35c0 13 8 19 19 19zM84 46c0-15 8-23 23-23 0 15-8 23-23 23z" ${F}/><path d="M12 80h96" ${L}/>`),
    margin: () => svg("0 0 120 90", `
      <path d="M12 78h96" ${L}/>${candle(20, 20, 20, UP)}${candle(38, 30, 18, DOWN)}${candle(56, 46, 20, DOWN)}
      <path d="M12 58h96" stroke="${GOLD}" stroke-width="1.500" stroke-dasharray="4 4" fill="none"/>
      <path d="M91 20l17 30H74z" ${F}/><path d="M91 31v9M91 45h.01" ${L}/>`),
  };

  return { guide, seasonWheel, lessons };
})();
