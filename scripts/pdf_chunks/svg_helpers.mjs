// Shared compact SVG generator helpers (< 2KB each) for Khairul's Mental Ability PDF extraction

export const svgWrap = (w, h, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="sans-serif">${body}</svg>`;

// 1. NxN or RxC grid of cells (with optional cell labels & shaded cell indices)
export function gridSvg(rows, cols, labels = [], shaded = []) {
  const cw = 32;
  const ch = 26;
  const w = cols * cw + 8;
  const h = rows * ch + 8;
  let cells = "";
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      const x = 4 + c * cw;
      const y = 4 + r * ch;
      const isShaded = shaded.includes(idx);
      const lbl = labels[idx] !== undefined && labels[idx] !== null ? String(labels[idx]) : "";
      cells += `<rect x="${x}" y="${y}" width="${cw}" height="${ch}" fill="${isShaded ? "#cbd5e1" : "#fff"}" stroke="#334155" stroke-width="1.3"/>`;
      if (lbl) {
        cells += `<text x="${x + cw / 2}" y="${y + 17}" text-anchor="middle" font-size="11" font-weight="700" fill="${lbl === "?" ? "#FF6A00" : "#0f172a"}">${lbl}</text>`;
      }
    }
  }
  return svgWrap(w, h, cells);
}

// 2. Three triangles with top/left/right/center numbers (Logical number in figure)
export function trianglesRowSvg(tris) {
  const step = 92;
  const w = tris.length * step + 10;
  let body = "";
  tris.forEach(([top, left, right, center], i) => {
    const ox = 8 + i * step;
    body += `<polygon points="${ox + 42},16 ${ox + 10},74 ${ox + 74},74" fill="#fff" stroke="#334155" stroke-width="1.6"/>`;
    if (top !== undefined && top !== null)
      body += `<text x="${ox + 42}" y="12" text-anchor="middle" font-size="11" font-weight="700" fill="${top === "?" ? "#FF6A00" : "#0f172a"}">${top}</text>`;
    if (left !== undefined && left !== null)
      body += `<text x="${ox + 4}" y="76" text-anchor="middle" font-size="11" font-weight="700" fill="${left === "?" ? "#FF6A00" : "#0f172a"}">${left}</text>`;
    if (right !== undefined && right !== null)
      body += `<text x="${ox + 80}" y="76" text-anchor="middle" font-size="11" font-weight="700" fill="${right === "?" ? "#FF6A00" : "#0f172a"}">${right}</text>`;
    if (center !== undefined && center !== null)
      body += `<text x="${ox + 42}" y="58" text-anchor="middle" font-size="12" font-weight="800" fill="${center === "?" ? "#FF6A00" : "#0f172a"}">${center}</text>`;
  });
  return svgWrap(w, 86, body);
}

// 3. Y-branch figure (2 top arms + 1 bottom stem or inverse)
export function yFiguresRowSvg(items, inverted = false) {
  const step = 92;
  const w = items.length * step + 8;
  let body = "";
  items.forEach(([a, b, c], i) => {
    const ox = 6 + i * step;
    if (!inverted) {
      // top-left a, top-right b, bottom c
      body += `<line x1="${ox + 22}" y1="22" x2="${ox + 44}" y2="44" stroke="#334155" stroke-width="1.6"/>`;
      body += `<line x1="${ox + 66}" y1="22" x2="${ox + 44}" y2="44" stroke="#334155" stroke-width="1.6"/>`;
      body += `<line x1="${ox + 44}" y1="44" x2="${ox + 44}" y2="68" stroke="#334155" stroke-width="1.6"/>`;
      body += `<text x="${ox + 18}" y="18" text-anchor="middle" font-size="12" font-weight="700" fill="${a === "?" ? "#FF6A00" : "#0f172a"}">${a}</text>`;
      body += `<text x="${ox + 70}" y="18" text-anchor="middle" font-size="12" font-weight="700" fill="${b === "?" ? "#FF6A00" : "#0f172a"}">${b}</text>`;
      body += `<text x="${ox + 44}" y="82" text-anchor="middle" font-size="12" font-weight="800" fill="${c === "?" ? "#FF6A00" : "#0f172a"}">${c}</text>`;
    } else {
      // top a, bottom-left b, bottom-right c
      body += `<line x1="${ox + 44}" y1="20" x2="${ox + 44}" y2="44" stroke="#334155" stroke-width="1.6"/>`;
      body += `<line x1="${ox + 44}" y1="44" x2="${ox + 22}" y2="66" stroke="#334155" stroke-width="1.6"/>`;
      body += `<line x1="${ox + 44}" y1="44" x2="${ox + 66}" y2="66" stroke="#334155" stroke-width="1.6"/>`;
      body += `<text x="${ox + 44}" y="16" text-anchor="middle" font-size="12" font-weight="800" fill="${a === "?" ? "#FF6A00" : "#0f172a"}">${a}</text>`;
      body += `<text x="${ox + 16}" y="80" text-anchor="middle" font-size="12" font-weight="700" fill="${b === "?" ? "#FF6A00" : "#0f172a"}">${b}</text>`;
      body += `<text x="${ox + 72}" y="80" text-anchor="middle" font-size="12" font-weight="700" fill="${c === "?" ? "#FF6A00" : "#0f172a"}">${c}</text>`;
    }
  });
  return svgWrap(w, 88, body);
}

// 4. Circles with inner center & 4 outer numbers [top, right, bottom, left, center]
export function circleCrossRowSvg(items) {
  const step = 98;
  const w = items.length * step + 8;
  let body = "";
  items.forEach(([top, right, bot, left, center], i) => {
    const cx = 52 + i * step;
    const cy = 46;
    body += `<circle cx="${cx}" cy="${cy}" r="14" fill="#fff" stroke="#334155" stroke-width="1.5"/>`;
    body += `<text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="12" font-weight="800" fill="${center === "?" ? "#FF6A00" : "#0f172a"}">${center}</text>`;
    body += `<text x="${cx}" y="16" text-anchor="middle" font-size="11" font-weight="700" fill="${top === "?" ? "#FF6A00" : "#0f172a"}">${top}</text>`;
    body += `<text x="${cx + 28}" y="${cy + 4}" text-anchor="middle" font-size="11" font-weight="700" fill="${right === "?" ? "#FF6A00" : "#0f172a"}">${right}</text>`;
    body += `<text x="${cx}" y="80" text-anchor="middle" font-size="11" font-weight="700" fill="${bot === "?" ? "#FF6A00" : "#0f172a"}">${bot}</text>`;
    body += `<text x="${cx - 28}" y="${cy + 4}" text-anchor="middle" font-size="11" font-weight="700" fill="${left === "?" ? "#FF6A00" : "#0f172a"}">${left}</text>`;
  });
  return svgWrap(w, 90, body);
}

// 5. Circle divided into 3 sectors (top-left, top-right, bottom)
export function circleTriRowSvg(items) {
  const step = 88;
  const w = items.length * step + 8;
  let body = "";
  items.forEach(([tl, tr, bot], i) => {
    const cx = 48 + i * step;
    const cy = 44;
    body += `<circle cx="${cx}" cy="${cy}" r="34" fill="#fff" stroke="#334155" stroke-width="1.6"/>`;
    body += `<line x1="${cx - 34}" y1="${cy + 4}" x2="${cx + 34}" y2="${cy + 4}" stroke="#334155" stroke-width="1.4"/>`;
    body += `<line x1="${cx}" y1="${cy - 34}" x2="${cx}" y2="${cy + 4}" stroke="#334155" stroke-width="1.4"/>`;
    body += `<text x="${cx - 14}" y="${cy - 8}" text-anchor="middle" font-size="11" font-weight="700" fill="${tl === "?" ? "#FF6A00" : "#0f172a"}">${tl}</text>`;
    body += `<text x="${cx + 14}" y="${cy - 8}" text-anchor="middle" font-size="11" font-weight="700" fill="${tr === "?" ? "#FF6A00" : "#0f172a"}">${tr}</text>`;
    body += `<text x="${cx}" y="${cy + 22}" text-anchor="middle" font-size="12" font-weight="800" fill="${bot === "?" ? "#FF6A00" : "#0f172a"}">${bot}</text>`;
  });
  return svgWrap(w, 88, body);
}

// 6. Circle divided into 4 quadrants [tl, tr, bl, br]
export function circleQuadRowSvg(items) {
  const step = 92;
  const w = items.length * step + 8;
  let body = "";
  items.forEach(([tl, tr, bl, br], i) => {
    const cx = 50 + i * step;
    const cy = 44;
    body += `<circle cx="${cx}" cy="${cy}" r="36" fill="#fff" stroke="#334155" stroke-width="1.6"/>`;
    body += `<line x1="${cx - 36}" y1="${cy}" x2="${cx + 36}" y2="${cy}" stroke="#334155" stroke-width="1.3"/>`;
    body += `<line x1="${cx}" y1="${cy - 36}" x2="${cx}" y2="${cy + 36}" stroke="#334155" stroke-width="1.3"/>`;
    body += `<text x="${cx - 15}" y="${cy - 10}" text-anchor="middle" font-size="11" font-weight="700" fill="${tl === "?" ? "#FF6A00" : "#0f172a"}">${tl}</text>`;
    body += `<text x="${cx + 15}" y="${cy - 10}" text-anchor="middle" font-size="11" font-weight="700" fill="${tr === "?" ? "#FF6A00" : "#0f172a"}">${tr}</text>`;
    body += `<text x="${cx - 15}" y="${cy + 18}" text-anchor="middle" font-size="11" font-weight="700" fill="${bl === "?" ? "#FF6A00" : "#0f172a"}">${bl}</text>`;
    body += `<text x="${cx + 15}" y="${cy + 18}" text-anchor="middle" font-size="11" font-weight="700" fill="${br === "?" ? "#FF6A00" : "#0f172a"}">${br}</text>`;
  });
  return svgWrap(w, 88, body);
}

// 7. V-shape figure row: [topLeft, topRight, insideBottom]
export function vFiguresRowSvg(items) {
  const step = 94;
  const w = items.length * step + 8;
  let body = "";
  items.forEach(([l, r, mid], i) => {
    const ox = 10 + i * step;
    body += `<polyline points="${ox + 14},18 ${ox + 42},74 ${ox + 70},18" fill="none" stroke="#334155" stroke-width="1.8"/>`;
    body += `<circle cx="${ox + 42}" cy="48" r="14" fill="#fff" stroke="#334155" stroke-width="1.4"/>`;
    body += `<text x="${ox + 12}" y="14" text-anchor="middle" font-size="11" font-weight="700" fill="${l === "?" ? "#FF6A00" : "#0f172a"}">${l}</text>`;
    body += `<text x="${ox + 72}" y="14" text-anchor="middle" font-size="11" font-weight="700" fill="${r === "?" ? "#FF6A00" : "#0f172a"}">${r}</text>`;
    body += `<text x="${ox + 42}" y="52" text-anchor="middle" font-size="11" font-weight="800" fill="${mid === "?" ? "#FF6A00" : "#0f172a"}">${mid}</text>`;
  });
  return svgWrap(w, 84, body);
}

// 8. Analog clock SVG at hour:minute (0..12, 0..60)
export function clockSvg(hour, minute, label = "") {
  const cx = 50;
  const cy = 48;
  const r = 38;
  const mDeg = minute * 6;
  const hDeg = (hour % 12) * 30 + minute * 0.5;
  const rad = (deg) => ((deg - 90) * Math.PI) / 180;
  const hx = cx + 21 * Math.cos(rad(hDeg));
  const hy = cy + 21 * Math.sin(rad(hDeg));
  const mx = cx + 30 * Math.cos(rad(mDeg));
  const my = cy + 30 * Math.sin(rad(mDeg));
  let ticks = "";
  for (let i = 1; i <= 12; i++) {
    const tx = cx + 31 * Math.cos(rad(i * 30));
    const ty = cy + 31 * Math.sin(rad(i * 30)) + 3;
    if (i % 3 === 0) {
      ticks += `<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="middle" font-size="9" font-weight="700" fill="#475569">${i}</text>`;
    } else {
      const x1 = cx + 34 * Math.cos(rad(i * 30));
      const y1 = cy + 34 * Math.sin(rad(i * 30));
      const x2 = cx + 37 * Math.cos(rad(i * 30));
      const y2 = cy + 37 * Math.sin(rad(i * 30));
      ticks += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#64748b" stroke-width="1.2"/>`;
    }
  }
  const extra = label ? `<text x="50" y="98" text-anchor="middle" font-size="10" font-weight="700" fill="#FF6A00">${label}</text>` : "";
  return svgWrap(
    100,
    label ? 104 : 96,
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff" stroke="#334155" stroke-width="2"/>${ticks}<line x1="${cx}" y1="${cy}" x2="${hx.toFixed(1)}" y2="${hy.toFixed(1)}" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/><line x1="${cx}" y1="${cy}" x2="${mx.toFixed(1)}" y2="${my.toFixed(1)}" stroke="#FF6A00" stroke-width="1.8" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="2.5" fill="#0f172a"/>${extra}`
  );
}

// 9. Venn diagram option SVGs for common patterns
export function vennOptionSvg(pattern) {
  // patterns: 'concentric' (A inside B inside C), 'two_inside' (A, B disjoint inside C),
  // 'two_overlap_inside' (A, B overlap inside C), 'chain' (3 chain circles), 'all_overlap' (3 mutual overlap),
  // 'all_disjoint' (3 separate), 'one_in_one_out' (A inside B, C separate), 'two_overlap_one_out' (A-B overlap, C separate),
  // 'in_and_cross' (A inside B, C overlaps both)
  const w = 96;
  const h = 76;
  let body = "";
  switch (pattern) {
    case "concentric":
      body = `<circle cx="48" cy="38" r="32" fill="none" stroke="#334155" stroke-width="1.6"/><circle cx="48" cy="38" r="21" fill="none" stroke="#334155" stroke-width="1.6"/><circle cx="48" cy="38" r="10" fill="none" stroke="#FF6A00" stroke-width="1.6"/>`;
      break;
    case "two_inside":
      body = `<circle cx="48" cy="38" r="32" fill="none" stroke="#334155" stroke-width="1.6"/><circle cx="34" cy="38" r="11" fill="none" stroke="#334155" stroke-width="1.6"/><circle cx="62" cy="38" r="11" fill="none" stroke="#334155" stroke-width="1.6"/>`;
      break;
    case "two_overlap_inside":
      body = `<circle cx="48" cy="38" r="32" fill="none" stroke="#334155" stroke-width="1.6"/><circle cx="40" cy="38" r="13" fill="none" stroke="#334155" stroke-width="1.6"/><circle cx="56" cy="38" r="13" fill="none" stroke="#334155" stroke-width="1.6"/>`;
      break;
    case "all_overlap":
      body = `<circle cx="48" cy="28" r="18" fill="none" stroke="#334155" stroke-width="1.6"/><circle cx="37" cy="46" r="18" fill="none" stroke="#334155" stroke-width="1.6"/><circle cx="59" cy="46" r="18" fill="none" stroke="#334155" stroke-width="1.6"/>`;
      break;
    case "chain":
      body = `<circle cx="24" cy="38" r="16" fill="none" stroke="#334155" stroke-width="1.6"/><circle cx="48" cy="38" r="16" fill="none" stroke="#FF6A00" stroke-width="1.6"/><circle cx="72" cy="38" r="16" fill="none" stroke="#334155" stroke-width="1.6"/>`;
      break;
    case "all_disjoint":
      body = `<circle cx="22" cy="48" r="13" fill="none" stroke="#334155" stroke-width="1.6"/><circle cx="48" cy="22" r="13" fill="none" stroke="#334155" stroke-width="1.6"/><circle cx="74" cy="48" r="13" fill="none" stroke="#334155" stroke-width="1.6"/>`;
      break;
    case "one_in_one_out":
      body = `<circle cx="32" cy="38" r="24" fill="none" stroke="#334155" stroke-width="1.6"/><circle cx="32" cy="38" r="12" fill="none" stroke="#334155" stroke-width="1.6"/><circle cx="76" cy="38" r="14" fill="none" stroke="#334155" stroke-width="1.6"/>`;
      break;
    case "two_overlap_one_out":
      body = `<circle cx="26" cy="38" r="16" fill="none" stroke="#334155" stroke-width="1.6"/><circle cx="46" cy="38" r="16" fill="none" stroke="#334155" stroke-width="1.6"/><circle cx="78" cy="38" r="13" fill="none" stroke="#334155" stroke-width="1.6"/>`;
      break;
    case "in_and_cross":
      body = `<circle cx="36" cy="38" r="22" fill="none" stroke="#334155" stroke-width="1.6"/><circle cx="36" cy="38" r="11" fill="none" stroke="#334155" stroke-width="1.6"/><circle cx="62" cy="38" r="18" fill="none" stroke="#FF6A00" stroke-width="1.6"/>`;
      break;
  }
  return svgWrap(w, h, body);
}

// 10. Dice views row SVG: each item is [top, frontLeft, frontRight]
export function diceRowSvg(views) {
  const step = 82;
  const w = views.length * step + 10;
  let body = "";
  views.forEach(([t, l, r], i) => {
    const ox = 10 + i * step;
    // Isometric cube wireframe
    body += `<polygon points="${ox + 34},8 ${ox + 64},22 ${ox + 34},36 ${ox + 4},22" fill="#fff" stroke="#334155" stroke-width="1.5"/>`;
    body += `<polygon points="${ox + 4},22 ${ox + 34},36 ${ox + 34},70 ${ox + 4},56" fill="#f8fafc" stroke="#334155" stroke-width="1.5"/>`;
    body += `<polygon points="${ox + 64},22 ${ox + 34},36 ${ox + 34},70 ${ox + 64},56" fill="#f1f5f9" stroke="#334155" stroke-width="1.5"/>`;
    body += `<text x="${ox + 34}" y="26" text-anchor="middle" font-size="13" font-weight="800" fill="#0f172a">${t}</text>`;
    body += `<text x="${ox + 19}" y="50" text-anchor="middle" font-size="13" font-weight="700" fill="#0f172a">${l}</text>`;
    body += `<text x="${ox + 49}" y="50" text-anchor="middle" font-size="13" font-weight="700" fill="#0f172a">${r}</text>`;
  });
  return svgWrap(w, 78, body);
}

// 11. Balance lever SVG: [leftWeight, leftDist, rightWeight, rightDist]
export function leverSvg(lw, ld, rw, rd) {
  return svgWrap(
    250,
    84,
    `<line x1="20" y1="36" x2="230" y2="36" stroke="#334155" stroke-width="3"/>
    <polygon points="125,38 113,62 137,62" fill="#e2e8f0" stroke="#334155" stroke-width="1.6"/>
    <rect x="20" y="10" width="44" height="24" rx="4" fill="#fff" stroke="#334155" stroke-width="1.5"/>
    <rect x="186" y="10" width="44" height="24" rx="4" fill="#fff" stroke="#334155" stroke-width="1.5"/>
    <text x="42" y="26" text-anchor="middle" font-size="11" font-weight="800" fill="${lw === "?" ? "#FF6A00" : "#0f172a"}">${lw}</text>
    <text x="208" y="26" text-anchor="middle" font-size="11" font-weight="800" fill="${rw === "?" ? "#FF6A00" : "#0f172a"}">${rw}</text>
    <text x="76" y="54" text-anchor="middle" font-size="11" font-weight="700" fill="#475569">${ld}</text>
    <text x="174" y="54" text-anchor="middle" font-size="11" font-weight="700" fill="#475569">${rd}</text>`
  );
}

// 12. Mirrored / Inverted word SVG using CSS/SVG transform
export function reflectedWordSvg(word, mode = "mirror") {
  const w = Math.max(90, word.length * 14 + 20);
  const tx =
    mode === "mirror"
      ? `translate(${w},0) scale(-1,1)`
      : `translate(0,40) scale(1,-1)`;
  return svgWrap(
    w,
    40,
    `<g transform="${tx}"><text x="${w / 2}" y="27" text-anchor="middle" font-size="18" font-weight="800" letter-spacing="1.5" fill="#0f172a">${word}</text></g>`
  );
}

// 13. Right triangle / Pythagoras path SVG
export function rightTriangleSvg(baseLbl, perpLbl, hypLbl) {
  return svgWrap(
    180,
    115,
    `<polygon points="28,92 140,92 140,20" fill="#f8fafc" stroke="#334155" stroke-width="2"/>
    <rect x="130" y="82" width="10" height="10" fill="none" stroke="#64748b" stroke-width="1.2"/>
    <text x="84" y="108" text-anchor="middle" font-size="11" font-weight="700" fill="#0f172a">${baseLbl}</text>
    <text x="160" y="60" text-anchor="middle" font-size="11" font-weight="700" fill="#0f172a">${perpLbl}</text>
    <text x="72" y="50" text-anchor="middle" font-size="11" font-weight="800" fill="#FF6A00">${hypLbl}</text>`
  );
}

// 14. Polygon / Triangle counting SVGs
export function triangleSplitSvg(verticalLines = 1, horizontalCuts = 0) {
  const w = 130;
  const h = 104;
  const apex = [65, 10];
  const bl = [15, 94];
  const br = [115, 94];
  let lines = "";
  for (let i = 1; i <= verticalLines; i++) {
    const x = bl[0] + ((br[0] - bl[0]) * i) / (verticalLines + 1);
    lines += `<line x1="${apex[0]}" y1="${apex[1]}" x2="${x.toFixed(1)}" y2="${bl[1]}" stroke="#334155" stroke-width="1.5"/>`;
  }
  for (let j = 1; j <= horizontalCuts; j++) {
    const ratio = j / (horizontalCuts + 1);
    const y = apex[1] + (bl[1] - apex[1]) * ratio;
    const x1 = apex[0] - (apex[0] - bl[0]) * ratio;
    const x2 = apex[0] + (br[0] - apex[0]) * ratio;
    lines += `<line x1="${x1.toFixed(1)}" y1="${y.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#334155" stroke-width="1.5"/>`;
  }
  return svgWrap(w, h, `<polygon points="65,10 15,94 115,94" fill="#fff" stroke="#334155" stroke-width="2"/>${lines}`);
}

export function squareDiagonalsSvg(cols = 1, withPlus = true, withX = true) {
  const size = 72;
  const w = cols * size + 16;
  const h = size + 16;
  let body = "";
  for (let c = 0; c < cols; c++) {
    const x = 8 + c * size;
    const y = 8;
    body += `<rect x="${x}" y="${y}" width="${size}" height="${size}" fill="#fff" stroke="#334155" stroke-width="1.8"/>`;
    if (withX) {
      body += `<line x1="${x}" y1="${y}" x2="${x + size}" y2="${y + size}" stroke="#334155" stroke-width="1.4"/>`;
      body += `<line x1="${x + size}" y1="${y}" x2="${x}" y2="${y + size}" stroke="#334155" stroke-width="1.4"/>`;
    }
    if (withPlus) {
      body += `<line x1="${x + size / 2}" y1="${y}" x2="${x + size / 2}" y2="${y + size}" stroke="#334155" stroke-width="1.3"/>`;
      body += `<line x1="${x}" y1="${y + size / 2}" x2="${x + size}" y2="${y + size / 2}" stroke="#334155" stroke-width="1.3"/>`;
    }
  }
  return svgWrap(w, h, body);
}
