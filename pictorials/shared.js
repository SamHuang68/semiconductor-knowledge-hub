// 段落實物示意圖（視覺升級第 2 階段）：把方框加字換成畫出實物或機制的圖。
// 每張圖一個繪製函式，經 section-diagrams.js 的 pictorial 圖型呼叫；圖內文字一律取自規格的 labels，
// 標籤須逐字出自該段正文，或沿用既有圖已用的標籤（from: 'figure'），由 scripts/test-section-diagrams.mjs 檢查。
// 只有規格標明 sourcedNumbers 的圖可以放數字，且數字須出現在該段正文（Sam 2026-11-03 核可，改用「依正文數值繪製」標章）。
// 本檔是各章繪製函式共用的配色與工具；繪製函式依章放在 pictorials/<章節>.js（2.36.9 拆檔，函式內容未改），章節頁只載入本章那一檔。
const INK = '#0f172a';
const INK_2 = '#334155';
const MUTED = '#64748b';
const LINE = '#cbd5e1';
const TEAL = '#0f766e';
const TEAL_L = '#99f6e4';
const TEAL_XL = '#f0fdfa';
const BLUE = '#075985';
const BLUE_L = '#bae6fd';
const BLUE_XL = '#e0f2fe';
const AMBER = '#92400e';
const AMBER_L = '#fde68a';
const AMBER_XL = '#fef3c7';
const PINK = '#9d174d';
const PINK_L = '#fce7f3';
const RED = '#9a3412';
// 疊在同色系淺色塊上的文字用：線條色 TEAL、RED 直接當文字疊上去，對比不到 4.5（3.5.2）
const TEAL_D = '#115e59', RED_D = '#7c2d12';
const SI = '#c7d2dc'; // 2.37.4 對齊 --ds-mat-si-fill
const LIGHT = '#f8fafc';
const RESIST = '#fde68a'; // 2.37.7 對齊 --ds-mat-resist-fill（琥珀色，與銅的橘色分開）

// 共用工具：標籤取用、單行與多行文字、箭頭
// 圖內文字下限（3.5.4）：各圖傳入較小的字級一律提高到 11，手機以 700px 寬顯示時才有 12px
const MIN_TEXT = 11;
function tools(spec, en, kit) {
  const L = key => {
    const label = spec.labels.find(item => item.key === key);
    if (!label) throw new Error(`${spec.draw} 缺少標籤 ${key}`);
    return en ? label.en : label.zh;
  };
  const t = (x, y, text, size = 12, fill = INK, anchor = 'middle', weight = 400) => `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${fill}" font-size="${Math.max(size, MIN_TEXT)}"${weight > 400 ? ` font-weight="${weight}"` : ''}>${kit.esc(text)}</text>`;
  // 依寬度斷行；y 是第一行基線，回傳圖與實際高度
  const para = (x, y, text, width, wanted = 11, fill = INK_2, anchor = 'middle', weight = 400) => {
    const size = Math.max(wanted, MIN_TEXT);
    const lines = kit.wrap(text, width, size, en, 8);
    const lh = size * 1.3;
    return { svg: lines.map((line, i) => t(x, y + i * lh, line, size, fill, anchor, weight)).join(''), height: lines.length * lh };
  };
  const arrow = (x1, y1, x2, y2, color = TEAL, width = 1.5) => {
    const a = Math.atan2(y2 - y1, x2 - x1), h = 6;
    const p = s => `${(x2 - h * Math.cos(a + s * 0.45)).toFixed(1)} ${(y2 - h * Math.sin(a + s * 0.45)).toFixed(1)}`;
    return `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${color}" stroke-width="${width}" fill="none"/><path d="M${x2} ${y2} L${p(1)} L${p(-1)} Z" fill="${color}"/>`;
  };
  // 步驟或圖例用的圈字母（圖內不用阿拉伯數字當序號）
  const mark = (x, y, letter) => `<circle cx="${x}" cy="${y}" r="9" fill="#ffffff" stroke="${TEAL}"/><text x="${x}" y="${y + 3.6}" text-anchor="middle" fill="${TEAL}" font-size="11" font-weight="700">${letter}</text>`;
  // 尺寸線：兩端都有箭頭；引線：虛線
  const dim = (x1, y1, x2, y2, color = INK_2) => arrow((x1 + x2) / 2, (y1 + y2) / 2, x1, y1, color, 1.1) + arrow((x1 + x2) / 2, (y1 + y2) / 2, x2, y2, color, 1.1);
  const lead = (x1, y1, x2, y2) => `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${MUTED}" stroke-dasharray="2 2"/>`;
  // 圈字母圖例排成一列，只放名稱：各指標的說明已在圖下方的條列卡片，圖內不再重複（B 批的指標圖共用）
  const legend = (rows, y) => rows.map(([letter, name], i) => {
    const x = 16 + i * (608 / rows.length);
    return mark(x + 9, y - 4, letter) + t(x + 22, y, L(name), 12, INK, 'start', 700);
  }).join('');
  // 指定斷行：每個元素一行，用於中文需要在標點處斷行、避免把詞拆開的地方（2.21.0）
  const lines = (x, y, rows, size = 11, fill = INK_2, anchor = 'middle', weight = 400) => ({ svg: rows.map((row, i) => t(x, y + i * size * 1.3, row, size, fill, anchor, weight)).join(''), height: rows.length * size * 1.3 });
  // 英文照寬度斷行；中文在指定的字前斷行，at 可以是一個字串或依序的多個字串（2.23.0 起可多個）
  const breakAt = (x, y, text, at, width, size, fill, anchor, weight) => {
    const cuts = en ? [] : [].concat(at).map(a => text.indexOf(a));
    return cuts.length && cuts.every((c, j) => c > (j ? cuts[j - 1] : 0)) ? lines(x, y, [0, ...cuts].map((c, j, a) => text.slice(c, a[j + 1])), size, fill, anchor, weight) : para(x, y, text, width, size, fill, anchor, weight);
  };
  return { L, t, para, lines, breakAt, arrow, mark, dim, lead, legend, icon: kit.iconAt };
}

// 鋸齒屋頂的廠房
const factory = (x, y, w, h, fill, stroke) => `<path d="M${x} ${y + h} V${y + h * 0.42} l${w / 3} ${-h * 0.3} v${h * 0.3} l${w / 3} ${-h * 0.3} v${h * 0.3} l${w / 3} ${-h * 0.3} V${y + h} Z" fill="${fill}" stroke="${stroke}" stroke-width="1.3" stroke-linejoin="round"/>`;
// 俯視晶圓：圓與底部缺口
const waferTop = (cx, cy, r, fill = '#e2e8f0', stroke = INK_2) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${stroke}"/><path d="M${cx - 3} ${cy + r - 0.5} l3 -3.5 3 3.5" fill="#ffffff" stroke="${stroke}"/>`;

// 晶格點：在多邊形內放旋轉過的格點（多晶的每顆小晶粒方向不同）
function latticeIn(poly, angle, step, color) {
  const xs = poly.map(p => p[0]), ys = poly.map(p => p[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const inside = (x, y) => {
    let hit = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i], [xj, yj] = poly[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  };
  const near = (x, y) => poly.some((p, i) => {
    const q = poly[(i + 1) % poly.length];
    const dx = q[0] - p[0], dy = q[1] - p[1];
    const u = Math.max(0, Math.min(1, ((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(x - (p[0] + u * dx), y - (p[1] + u * dy)) < 3;
  });
  const c = Math.cos(angle), s = Math.sin(angle);
  let out = '';
  for (let i = -12; i <= 12; i++) for (let j = -12; j <= 12; j++) {
    const x = cx + (i * c - j * s) * step, y = cy + (i * s + j * c) * step;
    if (inside(x, y) && !near(x, y)) out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.7" fill="${color}"/>`;
  }
  return out;
}

// ── B 批（2.19.0，ch04–ch10 製程模組）──
const COPPER = '#f4b183'; // 2.37.4 對齊 --ds-mat-cu-fill
const AL = '#e5e7eb'; // 2.37.7 對齊 --ds-mat-al-fill（銀灰）
const PLASMA = '#ede9fe';
const VIOLET = '#5b21b6';
const GREEN = '#15803d';
// 和銅同框的圖，光阻畫成淺底加斜線，避免看成銅（審查意見：RESIST 與 COPPER 幾乎同色）
const hatched = (x, y, w, h, fill, stroke) => {
  let d = '';
  // 斜線從底邊往右上畫，碰到右邊界就停，不超出方框
  for (let s = 2; s < w; s += 7) { const e = Math.min(h, w - s); d += `M${x + s} ${y + h} l${e} ${-e} `; }
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}"/><path d="${d.trim()}" stroke="${stroke}" stroke-width=".8"/>`;
};
const hatchedResist = (x, y, w, h) => hatched(x, y, w, h, AMBER_XL, AMBER);

// 起伏的表面：在幾個圖形位置疊加平滑的山丘，回傳折線點（ch08 共用）
const hills = (x0, x1, base, height, centers, spread) => {
  const pts = [];
  for (let x = x0; x <= x1; x += 4) pts.push([x, base - height * Math.max(...centers.map(c => Math.exp(-(((x - c) / spread) ** 2))))]);
  return pts;
};
const curve = pts => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y.toFixed(1)}`).join(' ');

// ── C 批（2.20.0，ch11–ch14 整合與先進元件）──
const SI_CH = '#e2e8f0';
const METAL_GATE = '#475569';
const METAL_GATE_LINE = '#1e293b';
const HIGHK = '#c4b5fd', HIGHK_LINE = '#6d28d9'; // 2.37.9 對齊 --ds-mat-highk-*
const POLY = '#fbcfe8', POLY_LINE = '#be185d'; // 2.37.9 對齊 --ds-mat-poly-*
const EPI = '#a7c4dd', EPI_LINE = '#1e3a5f'; // 2.37.9 對齊 --ds-mat-epi-*
const DOPED_N = '#84919e', DOPED_N_LINE = '#334155'; // 2.37.9 n+ S/D：比基板深的灰，不用氧化層藍
const DOPED_P = '#b7ada6', DOPED_P_LINE = '#57534e'; // 2.37.9 p+ S/D：暖灰，區隔 n+ 與多晶矽粉
const W = '#6e879c', W_LINE = '#1e3a4f'; // 2.37.9 鎢插塞：灰藍，與 metal-gate #94a3b8、鋁分開
const W_PLUG = W; // 2.37.9 由 metal-gate 色改為鎢 token

// ── D 批（ch15–ch21）：量測與檢測、製程控制、異常處理、晶圓測試、封裝與先進封裝 ──
const DIE_C = '#cbd5e1';
const ORANGE_L = '#fdba74';
const SOLDER_D = '#e2e8f0';
const card = (x, y, w, h, fill = '#ffffff', stroke = LINE, rx = 8) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}"/>`;
const tick = (x, y, s = 1, color = GREEN) => `<path d="M${x - 5 * s} ${y} l${3.5 * s} ${3.5 * s} l${6.5 * s} ${-7 * s}" fill="none" stroke="${color}" stroke-width="${1.8 * s}" stroke-linecap="round" stroke-linejoin="round"/>`;
const xmark = (x, y, s = 4.5, color = RED) => `<path d="M${x - s} ${y - s} L${x + s} ${y + s} M${x + s} ${y - s} L${x - s} ${y + s}" stroke="${color}" stroke-width="2" stroke-linecap="round"/>`;
// 固定種子的亂數：缺陷點每次畫出來都一樣
const seeded = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
// 俯視晶圓上完整落在圓內的晶粒格
const fullDies = (cx, cy, r, n) => {
  const s = 2 * r / n, cells = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const x = cx - r + i * s, y = cy - r + j * s;
    if ([[x, y], [x + s, y], [x, y + s], [x + s, y + s]].every(([px, py]) => Math.hypot(px - cx, py - cy) <= r - 1)) cells.push({ x, y, s, i, j });
  }
  return cells;
};

// ── E 批（ch22–ch24 與附錄）：最終測試與可靠度、工廠系統、記憶體與韌體、現場行話 ──

// 圖示庫沒有的小圖：扳手、上升曲線、日、月、燈塔、汽車、素面晶圓、沒有數字的月曆。畫法同 icons.js 的 iconAt（24 格、線寬 1.75）（2.22.0）
const GLYPHS = {
  wrench: '<path d="M4.5 19.5 12.5 11.5" stroke-width="2.8"/><path d="M21 8A5 5 0 1 1 16 3M21 8h-2.8M16 3v2.8"/>',
  rise: '<path d="M4 4v16h16"/><path d="M7 16c4-1 6-4 11-9"/><path d="M14.5 6.5 18 7l-.5 3.5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/>',
  moon: '<path d="M15.5 4.2a8 8 0 1 0 4.3 12.6 6.5 6.5 0 0 1-4.3-12.6z"/>',
  tower: '<rect x="8.5" y="2.5" width="7" height="5" rx="1"/><rect x="8.5" y="7.5" width="7" height="5" rx="1"/><rect x="8.5" y="12.5" width="7" height="5" rx="1"/><path d="M12 17.5V21M8 21h8"/>',
  car: '<path d="M3 16.5V12.5L5.8 7.5h12.4L21 12.5v4z"/><path d="M3 12.5h18"/><circle cx="7.5" cy="17" r="2" fill="#ffffff"/><circle cx="16.5" cy="17" r="2" fill="#ffffff"/>',
  blank: '<path d="M10.7 20.9A9 9 0 1 1 13.3 20.9L12 19.3z" fill="#cbd5e1"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4M7 13.5h2M11 13.5h2M15 13.5h2M7 17h2M11 17h2"/>'
};
const glyph = (name, x, y, size, color) => `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${GLYPHS[name]}</svg>`;

// ── 第 3 階段 F 批：ch00–ch01（每筆提案先經動筆前技術審查，再依修正指示畫）──

// 文字寬度估計（中文全形一字寬、其他約 0.56 字寬），用來排膠囊與圖例的位置
const textW = (s, size) => [...s].reduce((w, ch) => w + (/[⺀-鿿＀-￯]/.test(ch) ? 1 : 0.56), 0) * size;
// 粗體標題後面接一段一般字重的副標，副標用 tspan 接在同一行
const headline = (kit, x, y, title, sub, c) => `<text x="${x}" y="${y}" text-anchor="start" fill="${c}" font-size="13" font-weight="800">${kit.esc(title)}<tspan dx="8" fill="${INK_2}" font-size="11" font-weight="600">${kit.esc(sub)}</tspan></text>`;

// ── 第 3 階段 F2（2.25.0，ch02–ch03）──
// 文字置中：para 的 y 是第一行基線，依總高度往上推，讓多行文字在 cy 附近垂直置中
const midY = (cy, height, size) => cy - height / 2 + size;

// ── 第 3 階段 G1（2.26.0，ch04–ch05）──
// 三欄定律圖共用：上方是根節點，往下接三欄；每欄上方是分支名、中間由 body 畫、下方是結論（照搬被取代的分支方框）
function lawColumns(L, para, y0, rootKey, cols, bodyH, body) {
  const cw = 196, gap = 10, xs = [0, 1, 2].map(i => 16 + i * (cw + gap));
  const rp = para(0, 0, L(rootKey), 260, 12, INK, 'middle', 800), rh = rp.height + 16;
  let svg = card(180, y0, 280, rh, TEAL_XL, TEAL, 6) + para(320, y0 + 8 + 12, L(rootKey), 260, 12, INK, 'middle', 800).svg;
  const top = y0 + rh + 22;
  const heads = cols.map(([b]) => para(0, 0, L(b), cw - 20, 11.5, INK, 'middle', 700)), hh = Math.max(...heads.map(h => h.height)) + 14;
  const leaves = cols.map(([, l]) => para(0, 0, L(l), cw - 20, 11)), lh = Math.max(...leaves.map(h => h.height)) + 14;
  const ch = hh + bodyH + lh;
  xs.forEach((x, i) => {
    svg += `<path d="M320 ${y0 + rh} V${y0 + rh + 10} H${x + cw / 2} V${top}" fill="none" stroke="${TEAL}" stroke-width="1.3"/>`
      + card(x, top, cw, ch, '#ffffff', LINE) + `<path d="M${x + 1} ${top + hh} H${x + cw - 1}" stroke="${LINE}"/><rect x="${x + 1}" y="${top + hh + bodyH}" width="${cw - 2}" height="${lh - 1}" rx="7" fill="${LIGHT}"/>`
      + para(x + cw / 2, midY(top + hh / 2, heads[i].height, 11.5), L(cols[i][0]), cw - 20, 11.5, AMBER, 'middle', 700).svg
      + para(x + cw / 2, midY(top + hh + bodyH + lh / 2, leaves[i].height, 11), L(cols[i][1]), cw - 20, 11, INK_2).svg
      + body(i, x, top + hh, cw);
  });
  return { svg, bottom: top + ch };
}

// ── G2 批（2.27.0，第 3 階段 ch06–ch07）──
// 帶正電的離子（圈內加號）、帶負電的電子（圈內減號）：符號用線條畫，不用文字
const ionGlyph = (x, y, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${PINK_L}" stroke="${PINK}"/><path d="M${x - r * 0.55} ${y} h${r * 1.1} M${x} ${y - r * 0.55} v${r * 1.1}" stroke="${PINK}" stroke-width="1.3"/>`;
const elecGlyph = (x, y, r = 3.6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${BLUE_XL}" stroke="${BLUE}"/><path d="M${x - r * 0.55} ${y} h${r * 1.1}" stroke="${BLUE}" stroke-width="1.2"/>`;
// 細箭頭（箭頭小一號），用在離子軌跡
const thinArrow = (x1, y1, x2, y2, color, width = 1.1, h = 4.5) => {
  const a = Math.atan2(y2 - y1, x2 - x1), p = s => `${(x2 - h * Math.cos(a + s * 0.5)).toFixed(1)} ${(y2 - h * Math.sin(a + s * 0.5)).toFixed(1)}`;
  return `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${color}" stroke-width="${width}" fill="none"/><path d="M${x2} ${y2} L${p(1)} L${p(-1)} Z" fill="${color}"/>`;
};
// 深孔：左右兩壁的點（由上往下），白底填滿、只描兩壁與孔底，孔口不描
const holeShape = (left, right, stroke = INK_2, width = 1) => {
  // 白色填色在孔口往上多蓋 1.5，蓋掉底板的上邊框，孔口不留細線（G2 審查修正）
  const lift = ([x, y]) => [x, y - 1.5];
  const pts = [lift(left[0]), ...left, ...right.slice().reverse(), lift(right[0])].map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  const wall = [...left, ...right.slice().reverse()].map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  return `<path d="${pts} Z" fill="#ffffff"/><path d="${wall}" fill="none" stroke="${stroke}" stroke-width="${width}"/>`;
};
// 顏色內插：熱（橘）到冷（淡藍），用在熱預算與背面退火的溫度色帶
const mixColor = (a, b, f) => {
  const pa = a.match(/\w\w/g).map(h => parseInt(h, 16)), pb = b.match(/\w\w/g).map(h => parseInt(h, 16));
  return '#' + pa.map((v, i) => Math.round(v + (pb[i] - v) * Math.max(0, Math.min(1, f))).toString(16).padStart(2, '0')).join('');
};
const COLD = '#e0f2fe', HOT = '#f97316';

// ── H1 批（2.28.0，第 3 階段 ch08–ch09）──
const DIEL_C = '#dbeafe', BARRIER = '#475569', OXIDE = '#dbeafe', OXIDE_LINE = '#3b82f6'; // 2.37.8：介電質對齊 oxide token、阻障層對齊 metal-gate
// 要被磨掉的多餘部分：同一種紅色斜線（四欄、各圖共用）
const excessHatch = (x, y, w, h) => {
  let d = '';
  for (let s = 3; s < w + h; s += 6) {
    const [x1, y1] = s <= w ? [x + s, y + h] : [x + w, y + h - (s - w)], [x2, y2] = s >= h ? [x + s - h, y] : [x, y + h - s];
    d += `M${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)} `;
  }
  return `<path d="${d.trim()}" stroke="${RED}" stroke-opacity=".6" stroke-width=".9"/>`;
};

// ── H2 批（2.29.0，第 3 階段 ch10–ch11）──
const PASSIV = '#ede9fe', SPACER_C = '#bbf7d0', SILICIDE = '#334155', LOWK = '#dbeafe', NITRIDE = '#bbf7d0', NITRIDE_LINE = '#15803d'; // 2.37.8 spacer/low-k 對齊 nitride／oxide token
// 一排導線剖面（由下往上），相鄰兩排之間自動加導通孔：導通孔放在上下兩條導線重疊區的中點，整根落在兩條導線的範圍內；
// 相鄰兩列至少要有一根，否則丟出錯誤（審查發現原本只找下排中心，邊緣剛好對齊時整排都被略過）
// rows：[{ y（頂邊）, h, w, xs }]；every：每幾條上排導線放一根；vw：各層之間導通孔的寬度
const wireStack = (rows, vw, every = 1, fill = COPPER, stroke = RED) => {
  let vias = '', wires = '';
  const viaXs = [];
  rows.forEach((r, i) => {
    wires += r.xs.map(x => `<rect x="${x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="${fill}" stroke="${stroke}" stroke-width=".8"/>`).join('');
    if (!i) return;
    const lo = rows[i - 1], w = vw[i - 1], got = [];
    r.xs.forEach((u, k) => {
      if (k % (every[i - 1] || 1)) return;
      const c = u + r.w / 2;
      const best = lo.xs.map(l => [Math.max(u, l), Math.min(u + r.w, l + lo.w)]).filter(([a, b]) => b - a >= w).map(([a, b]) => (a + b) / 2).sort((a, b) => Math.abs(a - c) - Math.abs(b - c))[0];
      if (best === undefined) return;
      got.push(best);
      vias += `<rect x="${best - w / 2}" y="${r.y + r.h}" width="${w}" height="${lo.y - r.y - r.h}" fill="${fill}" stroke="${stroke}" stroke-width=".8"/>`;
    });
    if (!got.length) throw new Error(`wireStack 第 ${i} 與第 ${i + 1} 列之間沒有導通孔`);
    viaXs.push(got);
  });
  return { svg: vias + wires, viaXs };
};

// ── I1 批（2.30.0，第 3 階段 ch12–ch13）──
// 高斯分佈的鐘形：中心 c、半寬 w、高 h，底在 base
// 斜線鋪滿整個方框：45 度斜線依方框裁切，高而窄的方框左上半也有線（I1 審查修正；共用的 hatched 只從底邊起畫）
const hatchFill = (x, y, w, h, fill, stroke) => {
  let d = '';
  for (let k = -h + 3; k < w; k += 7) {
    const t0 = Math.max(0, -k), t1 = Math.min(h, w - k);
    if (t1 > t0) d += `M${(x + k + t0).toFixed(1)} ${(y + h - t0).toFixed(1)} L${(x + k + t1).toFixed(1)} ${(y + h - t1).toFixed(1)} `;
  }
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}"/><path d="${d.trim()}" stroke="${stroke}" stroke-width=".8"/>`;
};
const bell = (c, w, h, base) => `M${c - w} ${base} C ${c - w / 2} ${base}, ${c - w / 3} ${base - h}, ${c} ${base - h} S ${c + w / 2} ${base}, ${c + w} ${base}`;

// ── I2 批（2.31.0，第 3 階段 ch14–ch16）──
// ch16 的好晶粒青色、壞晶粒橘色（與 ch16 良率內文圖同色系）
const BAD = ORANGE_L, BAD_S = '#c2410c';

// ── J1 批（2.32.0，第 3 階段 ch17–ch18）──
// 每筆提案先經動筆前技術審查（審查者 A），主控逐條對照正文查證後畫；舊方框圖的文字以 from:'figure' 原樣保留

// 小人像：只畫頭與肩，不畫臉
const person = (x, y, s, fill, stroke) => `<circle cx="${x}" cy="${y}" r="${4.4 * s}" fill="${fill}" stroke="${stroke}"/><path d="M${x - 7.5 * s} ${y + 16 * s} q0 -9.5 ${7.5 * s} -9.5 q${7.5 * s} 0 ${7.5 * s} 9.5 z" fill="${fill}" stroke="${stroke}" stroke-linejoin="round"/>`;
// 旋鈕：deg 為指針角度（0 指向正上方，順時針為正）
const knob = (x, y, r, deg, stroke, fill = '#ffffff') => {
  const a = (deg - 90) * Math.PI / 180;
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="1.4"/><path d="M${x} ${y} L${(x + Math.cos(a) * (r - 2.5)).toFixed(1)} ${(y + Math.sin(a) * (r - 2.5)).toFixed(1)}" stroke="${stroke}" stroke-width="2.2" stroke-linecap="round"/>`;
};
// 旗子：x、y 是旗桿底部
const flag = (x, y, color, h = 22) => `<path d="M${x} ${y} v${-h}" stroke="${INK_2}" stroke-width="1.3"/><path d="M${x} ${y - h} h14 l-4 5 l4 5 h-14 z" fill="${color}" stroke="${color}" stroke-linejoin="round"/>`;
// 柵欄：兩根立柱加兩條紅白橫桿
const fence = (x, y, color = RED) => `<path d="M${x} ${y - 15} v30 M${x + 14} ${y - 15} v30" stroke="${INK_2}" stroke-width="1.6"/>`
  + [y - 11, y - 1].map(yy => `<rect x="${x - 4}" y="${yy}" width="22" height="6" rx="1.5" fill="#ffffff" stroke="${color}"/><path d="M${x + 1} ${yy + 6} l5 -6 M${x + 9} ${yy + 6} l5 -6" stroke="${color}" stroke-width="2"/>`).join('');
// 晶圓批（晶圓盒圖示）：x、y 是中心
const lotAt = (icon, x, y, color = INK_2, size = 22) => icon('foup', x - size / 2, y - size / 2, size, color);
// 電話聽筒（通知誰）；畫完後審查修正：鈴鐺容易讀成發出警報
const phoneIcon = (x, y, color) => `<path d="M${x + 4.5} ${y + 3} c-2.2 0 -3.2 2.4 -2.4 5.4 c1.8 5.8 6 10 11.8 11.8 c3 .8 5.4 -.2 5.4 -2.4 l-.8 -3.2 l-4.2 -1.2 l-2 2 c-2.8 -1.2 -5 -3.4 -6.2 -6.2 l2 -2 l-1.2 -4.2 z" fill="none" stroke="${color}" stroke-width="1.6" stroke-linejoin="round"/>`;
// 條件卡：三條滑桿，各組的旋鈕位置不同（畫完後審查修正：三格原本用同一個圖示，只靠顏色區分）
const condCard = (x, y, color, pos) => pos.map((f, i) => `<path d="M${x + 12 + i * 8} ${y - 7} V${y + 7}" stroke="${color}" stroke-width="1.2"/><circle cx="${x + 12 + i * 8}" cy="${(y + 7 - 14 * f).toFixed(1)}" r="2.6" fill="#ffffff" stroke="${color}" stroke-width="1.4"/>`).join('');

// ── J2 批（2.33.0，第 3 階段 ch19–ch21）──
// 動筆前技術審查（審查者 B）的修正指示經主控逐條查證後畫；舊方框圖的文字以 from:'figure' 原樣保留
const MOLD = '#94a3b8', BOARD = '#dcfce7';
// 條碼標籤：只畫線條，不寫字（晶圓編號不放任何文字或數字）
const barcode = (x, y, w = 22, h = 10, c = INK_2, alt = false) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" fill="#ffffff" stroke="${c}" stroke-width=".8"/>`
  + (alt ? [3, 4, 8, 10, 13, 14, 18] : [3, 5, 6, 9, 11, 12, 15, 17, 19]).filter(d => d < w - 2).map((d, i) => `<path d="M${x + d} ${y + 2} v${h - 4}" stroke="${c}" stroke-width="${(alt ? i % 2 : i % 3) ? 0.8 : 1.5}"/>`).join('');
// 晶圓圖（俯視）：gray 是實體晶圓（看不出好壞）；map 是電子資料（青色合格、橘色不良）；overlay 只畫半透明的格子，疊在實體晶圓上
const dieKey = d => `${d.i},${d.j}`;
const mapWafer = (cx, cy, r, n, bad, mode) => {
  let o = mode === 'overlay' ? '' : waferTop(cx, cy, r, mode === 'gray' ? '#f1f5f9' : '#ffffff', mode === 'gray' ? INK_2 : TEAL);
  for (const d of fullDies(cx, cy, r, n)) {
    const isBad = bad.has(dieKey(d)), gray = mode === 'gray';
    o += `<rect x="${(d.x + 0.9).toFixed(1)}" y="${(d.y + 0.9).toFixed(1)}" width="${(d.s - 1.8).toFixed(1)}" height="${(d.s - 1.8).toFixed(1)}" fill="${gray ? '#e2e8f0' : isBad ? BAD : TEAL_L}" stroke="${gray ? MUTED : isBad ? BAD_S : TEAL}" stroke-width=".6"${mode === 'overlay' ? ' fill-opacity=".6" stroke-opacity=".8"' : ''}/>`;
  }
  return o;
};
const dieAt = (cx, cy, r, n, key) => fullDies(cx, cy, r, n).find(d => dieKey(d) === key);
// 晶圓圖順時針轉 90° 後，壞晶粒所在的位置
const rot90 = (set, n) => new Set([...set].map(k => { const [i, j] = k.split(',').map(Number); return `${n - 1 - j},${i}`; }));
// 取放吸嘴：從上方吸起晶粒（不是夾爪），x、y 是吸嘴口
const nozzle = (x, y, c = INK_2) => `<path d="M${x - 3} ${y - 26} V${y - 7} l-4 6 h14 l-4 -6 V${y - 26}" fill="#ffffff" stroke="${c}" stroke-width="1.3" stroke-linejoin="round"/>`;

// ── K1 批（2.34.0，第 3 階段 ch22–ch24 與附錄 B）──
// 動筆前技術審查（審查者 A、B）的修正指示經主控逐條查證後畫；舊方框圖的文字以 from:'figure' 原樣保留
// 記憶單元格：沿用 eccSoftErrors 的配色；aggr 是被反覆存取的列，weak 是電荷正在流失，flip 是已翻轉（白底紅框，不寫 0、1）
const memCell = (x, y, kind, w = 15, h = 11) => {
  const f = { aggr: AMBER_L, weak: '#ccfbf1', flip: '#ffffff' }[kind] || TEAL_L, s = { aggr: AMBER, weak: MUTED, flip: RED }[kind] || TEAL;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${f}" stroke="${s}" stroke-width="${kind === 'flip' ? 1.8 : 0.8}"${kind === 'weak' ? ' stroke-dasharray="2 2"' : ''}/>`;
};
// 五列八行的記憶單元：中間一列是被存取的列；kinds(r, c) 回傳每一格的樣式
const memGrid = (x, y, kinds) => Array.from({ length: 5 }, (_, r) => Array.from({ length: 8 }, (_, c) => memCell(x + c * 18, y + r * 14, kinds(r, c))).join('')).join('');
// 晶片：深色方塊加兩側接腳
const chipBox = (x, y, w, h, fill = INK_2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${fill}"/>`
  + Array.from({ length: Math.max(2, Math.floor(w / 8)) }, (_, k) => { const px = x + 4 + k * ((w - 8) / Math.max(1, Math.floor(w / 8) - 1)); return `<path d="M${px.toFixed(1)} ${y - 3} v3 M${px.toFixed(1)} ${y + h} v3" stroke="${MUTED}" stroke-width="1.4"/>`; }).join('');
// 通用機台：機殼、觀察窗與前方的晶圓盒埠（不代表特定機種）
const toolBox = (x, y, w = 40, h = 30, c = INK_2, fill = LIGHT) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${fill}" stroke="${c}" stroke-width="1.3"/><rect x="${x + 6}" y="${y + 6}" width="${w - 12}" height="${h * 0.38}" rx="2" fill="${BLUE_XL}" stroke="${c}" stroke-width=".8"/><path d="M${x + 6} ${y + h - 6} h${w - 12}" stroke="${c}" stroke-width="2"/>`;

// ── 4.8.0：常見異常對照與展開式案例列 ──
const PAPER_OK = ['#ecfbf7', '#a5dccf'], PAPER_BAD = ['#fff4ea', '#f0c9a4'], PAPER_PLAIN = ['#f1f5f9', '#cbd5e1'];
const paperCard = (x, y, w, h, [fill, stroke], sw = 1) => `<rect x="${x}" y="${y.toFixed(1)}" width="${w}" height="${h.toFixed(1)}" rx="8" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const scene = (x, y, w, art) => `<g transform="translate(${x} ${y.toFixed(1)}) scale(${(w / 150).toFixed(4)})">${art}</g>`;
// 五種常見異常：第一格是正常的樣子（只打勾），後五格用同一個結構只改壞掉的地方。cards 是 [名稱, 結果]，arts 第一張是正常
function defectSheet({ L, para }, cards, arts) {
  const w = 190, gap = 19, th = 114, y0 = 12;
  const texts = cards.map(([a, b]) => [para(0, 0, L(a), w - 16, 13.2, INK, 'middle', 700), para(0, 0, L(b), w - 16, 13.2)]);
  const tall = row => Math.max(...texts.slice(row ? 2 : 0, row ? 5 : 2).map(([a, b]) => a.height + b.height));
  const hs = [0, 1].map(row => th + tall(row) + 14), ys = [y0, y0 + hs[0] + 14];
  let svg = '';
  const phone = [];
  arts.forEach((art, i) => {
    const row = i < 3 ? 0 : 1, x = 16 + (i % 3) * (w + gap), y = ys[row];
    svg += paperCard(x, y, w, hs[row], i ? PAPER_BAD : PAPER_OK) + scene(x, y, w, art);
    if (i) {
      const [a, b] = texts[i - 1], ty = y + th + 15;
      svg += para(x + w / 2, ty, L(cards[i - 1][0]), w - 16, 13.2, INK, 'middle', 700).svg + para(x + w / 2, ty + a.height, L(cards[i - 1][1]), w - 16, 13.2, RED).svg;
    } else svg += tick(x + w / 2, y + th + (hs[0] - th) / 2 - 3, 2.4);
    phone.push(`${x} ${y.toFixed(1)} ${w} ${hs[row].toFixed(1)} .84`);
  });
  return { svg, height: Math.ceil(ys[1] + hs[1] + 12), phone: [0, 2, 4].map(i => `${phone[i]} + ${phone[i + 1]}`).join(';') };
}
// 展開式案例列：每個分支一張卡片，上面是場景與名稱、下面是結論；his 裡的分支用琥珀色框，由虛線展開成下方的面板
// rows 是 [名稱, 結論, 場景]；bad 為真時場景底色表示異常
function caseRow({ L, para, lines, mark }, rootKey, rows, his, { bad = false, note = '', letters = false } = {}) {
  const n = rows.length, w = n > 3 ? 143 : 190, gap = (608 - n * w) / (n - 1), k = n > 3 ? 1.1 : 0.84, th = w * 0.6, size = n > 3 ? 12 : 13.2;
  // 標籤裡的零寬空格是指定的斷行處
  const label = (x, ty, text, fill, weight) => (text.includes('\u200b') ? lines(x, ty, text.split('\u200b'), size, fill, 'middle', weight) : para(x, ty, text, w - 14, size, fill, 'middle', weight));
  const head = para(18, 26, L(rootKey), 560, 14, INK, 'start', 700), sub = note ? para(18, 26 + head.height, L(note), 560, 11, INK_2, 'start') : { svg: '', height: 0 };
  const y = 18 + head.height + sub.height + 4;
  const texts = rows.map(([b, l]) => [label(0, 0, L(b), INK, 700), label(0, 0, L(l), INK, 700)]);
  const h1 = Math.max(...texts.map(([a]) => a.height)) + 12, h2 = Math.max(...texts.map(([, b]) => b.height)) + 24, h = th + h1 + h2;
  const xs = rows.map((_, i) => +(16 + i * (w + gap)).toFixed(1));
  let svg = head.svg + sub.svg;
  rows.forEach(([b, l, art], i) => {
    const x = xs[i], cx = x + w / 2, on = his.includes(i), ly = y + th + h1, [a, c] = texts[i];
    svg += paperCard(x, y, w, h, on ? [AMBER_XL, AMBER] : bad ? PAPER_BAD : PAPER_PLAIN, on ? 1.8 : 1) + scene(x, y, w, art)
      + label(cx, midY(y + th + h1 / 2, a.height, size), L(b), on ? AMBER : INK, 700).svg
      + `<path d="M${x + 1} ${ly.toFixed(1)}H${x + w - 1}V${(y + h - 8).toFixed(1)}a7 7 0 0 1 -7 7H${x + 8}a7 7 0 0 1 -7 -7Z" fill="${PAPER_OK[0]}"/><path d="M${cx} ${(ly + 7).toFixed(1)}l-7 -8h14z" fill="${TEAL}"/>`
      + label(cx, midY(ly + h2 / 2 + 4, c.height, size), L(l), TEAL_D, 700).svg
      + (letters && on ? mark(x + 14, y + 14, 'AB'[his.indexOf(i)]) : '');
  });
  const bottom = y + h, cell = i => `${xs[i]} ${y.toFixed(1)} ${w} ${h.toFixed(1)}`;
  const zoom = py => his.length > 1 ? '' : `<path d="M${xs[his[0]] + 8} ${bottom} L24 ${py} M${xs[his[0]] + w - 8} ${bottom} L616 ${py}" fill="none" stroke="${AMBER}" stroke-dasharray="4 3"/>`;
  // 手機：沒有展開的先兩張一列，要展開的放最後，下面接它的面板
  const pair = list => list.map(i => `${cell(i)} ${k}`).join(' + '), rest = rows.map((_, i) => i).filter(i => !his.includes(i));
  const order = [`14 10 330 ${Math.round(head.height + sub.height + 4)}`, ...(n > 3 ? [pair(rest.slice(0, 2)), pair([...rest.slice(2), ...his])] : [pair(rest), pair(his)])];
  return { svg, bottom, zoom, phone: order.join(';') };
}

export {
  INK,
  INK_2,
  MUTED,
  LINE,
  TEAL,
  TEAL_L,
  TEAL_XL,
  BLUE,
  BLUE_L,
  BLUE_XL,
  AMBER,
  AMBER_L,
  AMBER_XL,
  PINK,
  PINK_L,
  RED,
  TEAL_D,
  RED_D,
  SI,
  LIGHT,
  RESIST,
  tools,
  factory,
  waferTop,
  latticeIn,
  COPPER,
  AL,
  PLASMA,
  VIOLET,
  GREEN,
  hatched,
  hatchedResist,
  hills,
  curve,
  SI_CH,
  METAL_GATE,
  METAL_GATE_LINE,
  HIGHK,
  HIGHK_LINE,
  POLY,
  POLY_LINE,
  EPI,
  EPI_LINE,
  DOPED_N,
  DOPED_N_LINE,
  DOPED_P,
  DOPED_P_LINE,
  W,
  W_LINE,
  W_PLUG,
  DIE_C,
  ORANGE_L,
  SOLDER_D,
  card,
  tick,
  xmark,
  seeded,
  fullDies,
  GLYPHS,
  glyph,
  textW,
  headline,
  midY,
  lawColumns,
  ionGlyph,
  elecGlyph,
  thinArrow,
  holeShape,
  mixColor,
  COLD,
  HOT,
  DIEL_C,
  BARRIER,
  OXIDE,
  OXIDE_LINE,
  excessHatch,
  PASSIV,
  SPACER_C,
  SILICIDE,
  LOWK,
  NITRIDE,
  NITRIDE_LINE,
  wireStack,
  hatchFill,
  bell,
  BAD,
  BAD_S,
  person,
  knob,
  flag,
  fence,
  lotAt,
  phoneIcon,
  condCard,
  defectSheet,
  caseRow,
  MOLD,
  BOARD,
  barcode,
  dieKey,
  mapWafer,
  dieAt,
  rot90,
  nozzle,
  memCell,
  memGrid,
  chipBox,
  toolBox
};
