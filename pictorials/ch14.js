// ch14 的段落實物示意圖繪製函式（自 pictorials.js 依章拆出，函式內容未改）；共用配色與工具在 pictorials/shared.js。
// 章節頁經 section-diagrams.js 的 loadSectionDiagrams 只載入本章這一檔。
import { box, shape, dot, line, go, axes, plot, heat, WARM } from './scenes.js';
import {
  INK, INK_2, MUTED, LINE, TEAL, TEAL_L, TEAL_XL, BLUE, BLUE_L, AMBER, RED, SI, LIGHT, tools, COPPER,
  card, tick, textW
} from './shared.js';


// 標準元件俯視：直的是閘極，橫的是金屬軌道，上下邊是電源軌；高度等於軌道數乘軌道間距（所有圖共用同一種畫法）。
// 有電源軌時上下各讓出一條給電源，訊號線置中（7.5T 才不會碰到上面的電源軌）；電源移到背面（rails = false）時每一條軌道都是訊號線
const stdCell = (x, bottom, w, n, tp, gates = 3, rails = true) => {
  const h = n * tp, gp = w / gates, count = rails ? Math.ceil(n) - 1 : n, first = rails ? (n - count + 1) / 2 : 0.5;
  return box(['#ffffff', '#334155'], x, bottom - h, w, h) + Array.from({ length: gates }, (_, i) => box('gate', x + gp * (i + 0.5) - gp * 0.16, bottom - h + 1, gp * 0.32, h - 2, 0, 0.8)).join('')
    + Array.from({ length: count }, (_, i) => box('cu', x + 3, bottom - (first + i) * tp - tp * 0.21, w - 6, tp * 0.42, 0.5, 0.7)).join('')
    + (!rails ? '' : [bottom - h, bottom].map(y => box(['#c2410c', '#7c2d12'], x - 2, y - tp * 0.32, w + 4, tp * 0.64, 0.5, 0.8)).join(''));
};

// ch14 名稱的由來：上排三格把「一個電晶體所占的面積」畫成長寬比約 1.41 的長方形；長寬乘以 0.7 後，兩個縮小的長方形轉 90 度並排，
// 剛好大致填滿原長方形（技術審查修正：正方形放不下兩個 0.7 倍的正方形）。中間是節點名稱的對數軸；
// 下方的圖共用同一條橫軸：青線是名稱，灰線是實際尺寸，早期重疊，後來實際尺寸變緩、兩線分開（4.5.0 取代五張文字卡；
// 分開的位置正文沒寫，只是示意，不標年代也不標節點）
// 手機另畫一份窄版（4.9.0）：同一個函式，只換位置：縮小的三格排成 A → B、往下是 C；下方的圖收成 344 寬，看得到兩線分開
function nodeShrink(spec, en, kit) {
  const wide = shrinkArt(spec, en, kit, false), slim = shrinkArt(spec, en, kit, true);
  return { svg: `<g class="wide-only">${wide.svg}</g><g class="phone-only" transform="translate(0 1000)">${slim.svg}</g>`, height: wide.height, phone: `0 1000 344 ${slim.height}` };
}
function shrinkArt(spec, en, kit, slim) {
  const { L, t, para, lines, breakAt, arrow, mark } = tools(spec, en, kit);
  const W = slim ? 108 : 120, H = W / 1.4118, k = 0.7;
  // 閘極的長寬都按外框比例，縮小時一起變成 0.7 倍（審查意見）
  const gate = (x, y, w, h, vertical) => (vertical ? box('dopN', x + w * 0.2, y + h * 0.1, w * 0.6, h * 0.8) + box('gate', x + w * 0.05, y + h * 0.4, w * 0.9, h * 0.2)
    : box('dopN', x + w * 0.1, y + h * 0.2, w * 0.8, h * 0.6) + box('gate', x + w * 0.4, y + h * 0.05, w * 0.2, h * 0.9));
  const cell = (x, y, w, h, vertical) => box('si', x, y, w, h) + gate(x, y, w, h, vertical);
  const ghost = (x, y) => `<rect x="${x}" y="${y}" width="${W}" height="${H.toFixed(1)}" fill="#ffffff" stroke="${MUTED}" stroke-dasharray="4 3"/>`;
  let svg = '';
  const top = slim ? 12 : 18, ax = slim ? 26 : 48, bx = slim ? 192 : 240, cx = slim ? 192 : 448;
  // A：原尺寸
  svg += mark(ax - (slim ? 16 : 30), top, 'A') + cell(ax, top + 10, W, H, false);
  // B：長和寬都乘以 0.7，左下對齊；差額虛線
  svg += mark(bx - (slim ? 16 : 12), top, 'B') + ghost(bx, top + 10) + cell(bx, top + 10 + H - H * k, W * k, H * k, false);
  const ty = top + H + (slim ? 28 : 30);
  const times = para(bx + W / 2 - (slim ? 8 : 0), ty, L('times07'), 190, 11.5, INK, 'middle', 700);
  const half = para(bx + W / 2 - (slim ? 8 : 0), ty + times.height, L('half'), 190, 11.5, TEAL, 'middle', 700);
  // C：原尺寸裡並排兩個縮小後轉 90 度的長方形
  const cy = slim ? ty + times.height + half.height + 26 : top;
  svg += mark(cx - (slim ? 16 : 12), cy, 'C') + ghost(cx, cy + 10) + cell(cx, cy + 10 + (H - W * k), H * k, W * k, true) + cell(cx + H * k, cy + 10 + (H - W * k), H * k, W * k, true)
    // 旋轉符號：C 格是 B 格縮小後的長方形轉 90 度
    + `<path d="M${cx + W + 22} ${cy + 44} a10 10 0 1 1 -8 -10" fill="none" stroke="${TEAL}" stroke-width="1.6"/><path d="M${cx + W + 14} ${cy + 34} l6 -4 l1 7 z" fill="${TEAL}"/>`;
  const twice = slim ? breakAt(cx - 24, cy + 48, L('twice'), '放進', 150, 11.5, INK, 'end', 700) : para(cx + W / 2, ty, L('twice'), 180, 11.5, INK, 'middle', 700);
  svg += times.svg + half.svg + twice.svg + (slim ? arrow(ax + W + 8, top + 48, bx - 8, top + 48, TEAL, 2) + arrow(bx + W / 2, cy - 18, bx + W / 2, cy + 4, TEAL, 2)
    : arrow(178, top + 52, 228, top + 52, TEAL, 2) + arrow(372, top + 52, 432, top + 52, TEAL, 2));
  const y = slim ? cy + 10 + H + 16 : ty + Math.max(times.height + half.height, twice.height) + 14;
  // 節點名稱放在由左往右遞減的對數軸上：主節點實心點、數字在上；半世代空心點、數字在下。
  // 每代 0.7 倍的主節點在對數軸上大致等距（技術審查修正：不畫色帶與分界）
  const x0 = slim ? 14 : 40, xw = slim ? 290 : 540, x1 = x0 + xw, right = slim ? 342 : 624, left = slim ? 2 : 16;
  const X = v => x0 + (Math.log(180) - Math.log(v)) / Math.log(60) * xw, at = f => x0 + f * xw, ya = y + 46, hw = textW(L('halfNode'), 11);
  svg += `<path d="M${left} ${y - 4} H${right}" stroke="${LINE}"/>` + t(left, y + 15, L('names'), 12, TEAL, 'start', 700)
    + `<circle cx="${(right - 10 - hw).toFixed(1)}" cy="${y + 11}" r="3.5" fill="#ffffff" stroke="${TEAL}" stroke-width="1.4"/>` + t(right, y + 15, L('halfNode'), 11, INK_2, 'end')
    + arrow(slim ? 4 : 26, ya, slim ? 334 : 604, ya, INK_2, 1.2);
  // 下方的圖：橫軸位置沿用 X，名稱線由左上到右下
  const c0 = ya + 34, ch = slim ? (en ? 236 : 196) : 160, N = x => c0 + ((x - x0) / xw) * ch, main = [180, 130, 90, 65, 45, 32, 22, 14, 10, 7, 5, 3], big = slim ? 3.6 : 4.5, small = slim ? 2.7 : 3.5;
  svg += main.map(v => `<path d="M${X(v).toFixed(1)} ${ya + 5} V${(N(X(v)) - 4).toFixed(1)}" stroke="#e2e8f0"/>`).join('');
  main.forEach(v => { svg += `<circle cx="${X(v).toFixed(1)}" cy="${ya}" r="${big}" fill="${TEAL}"/>` + t(X(v).toFixed(1), ya - 9, L(`n${v}`), 11, INK, 'middle', 600); });
  [40, 28, 20, 12].forEach(v => { svg += `<circle cx="${X(v).toFixed(1)}" cy="${ya}" r="${small}" fill="#ffffff" stroke="${TEAL}" stroke-width="1.4"/>` + t(X(v).toFixed(1), ya + 18, L(`h${v}`), 11, INK_2); });
  svg += t(X(3) + 10, ya - 9, L('nm'), 11, INK, 'start', 600);
  const xs = at(0.3556), ys = N(xs), ye = ys + 22, c1 = xs + xw * 0.1296, c2 = xs + xw * 0.2963;
  svg += `<path d="M${xs} ${ys} C${c1} ${ys + 18}, ${c2} ${ye - 2}, ${x1} ${ye} L${x1} ${N(x1)} Z" fill="#fff4ea"/>`
    + `<path d="M${x0 - 4} ${c0 - 5} L${xs - 4} ${ys - 5} C${c1} ${ys + 14}, ${c2} ${ye - 2}, ${x1} ${ye}" fill="none" stroke="#475569" stroke-width="3" stroke-linecap="round"/>`
    + `<path d="M${x0} ${c0} L${x1} ${N(x1)}" stroke="${TEAL}" stroke-width="3" stroke-linecap="round"/>` + `<path d="M${x1} ${N(x1)} l26 ${(26 * ch / xw).toFixed(1)}" stroke="${TEAL}" stroke-width="2.4" stroke-dasharray="4 4"/>`
    + main.map(v => `<circle cx="${X(v).toFixed(1)}" cy="${N(X(v)).toFixed(1)}" r="3" fill="#ffffff" stroke="${TEAL}" stroke-width="1.6"/>`).join('');
  // 字加白邊，淡格線不從字中間穿過
  const halo = text => text.replaceAll('<text ', '<text stroke="#ffffff" stroke-width="4" stroke-linejoin="round" paint-order="stroke" ');
  const put = (x, yy, w, anchor, rows) => rows.forEach(([text, size, c, wt]) => { const p = breakAt(x, yy, text, '或是', w, size, c, anchor, wt); svg += halo(p.svg); yy += p.height + 1; });
  // 早期：名稱和實際尺寸對得上（線的左下方）；每代 0.7 倍（線旁）；後來：結構變複雜、實際尺寸跟不上（灰線上方）；兩線之間：脫鉤
  put(left, slim ? N(en ? 160 : 176) + 20 : c0 + 72, slim ? (en ? 156 : 184) : en ? 210 : 190, 'start', [[L('agreed'), 12, INK, 700], [L('roughly'), 11, INK_2, 400], [L('shrink07'), 12, TEAL, 700]]);
  put(slim ? x1 + 18 : 610, slim ? ya + 34 : c0 - (en ? 3 : -3), slim ? 190 : en ? 226 : 250, 'end', [[L('complex'), 12, INK, 700], [L('cantKeep'), 11, INK_2, 400]]);
  svg += halo(t(slim ? x1 + 18 : 610, ye - 8, L('real'), 11.5, INK_2, 'end', 700));
  const gx = slim ? x1 - 17 : 528, apart = L('apart');
  svg += arrow(gx, (ye + N(gx)) / 2, gx, ye + 4, RED, 1.6) + arrow(gx, (ye + N(gx)) / 2, gx, N(gx) - 4, RED, 1.6)
    + (slim ? lines(gx - 8, ye + 20, en ? apart.replace('The two ', 'The two|').replace('gradually ', 'gradually|').split('|') : [apart.slice(0, 5), apart.slice(5)], 12, RED, 'end', 700) : para(gx - 8, ye + 19, apart, 116, 12, RED, 'end', 700)).svg;
  // 名稱線的末端：改用「埃」命名，同樣只是代號。「也有公司」是主語，並非整個產業都改用埃（審查意見）
  const ang = en ? `${L('someCos')} ${L('angstrom')}` : `${L('someCos')}${L('angstrom')}`;
  const a1 = para(0, 0, ang, 300, 12, INK, 'end', 700), a2 = para(0, 0, L('labelsOnly'), 300, 11), ay = N(x1) + (slim ? (en ? 36 : 30) : 24);
  put(slim ? 342 : 616, ay, 300, 'end', [[ang, 12, INK, 700], [L('labelsOnly'), 11, INK_2, 400]]);
  return { svg, height: Math.ceil(ay + a1.height + a2.height + 4) };
}

// ── F 批：正文數值校勘後補畫 ──

// ch14 真實微縮標尺與 DTCO／STCO 條例總覽（計畫 P051）：CPP 與第一層金屬最小節距的表列典型值畫在同一條從 0 nm 起的線性軸上，
// 虛線標出「3nm」這個節點名稱的位置，對照真正的節距。技術審查修正：兩組各用一色，第三段各照正文標籤（2nm/A14 與 1.4nm/A14 預估），
// 不暗示同一世代；預估值畫成空心虛線。圖中不放單一晶圓廠的製程名稱，世代只寫 2nm、1.4nm。3nm 與 2nm 的 CPP 相同，旁邊標出正文的說明。
// 數值文字加白邊，避免被格線穿過。下段保留被取代方框圖的軌道高度、DTCO 與 STCO。2.23.0 正文數值校勘核可後才畫
function cppScale(spec, en, kit) {
  const { L, t, para, lines } = tools(spec, en, kit);
  const halo = (x, y, text, size, fill, anchor, weight) => t(x, y, text, size, fill, anchor, weight).replace('<text ', '<text stroke="#ffffff" stroke-width="3" stroke-linejoin="round" paint-order="stroke" ');
  // 4.7.0：左欄是節距尺（名稱、說明、注記都在標題下，手機一眼看得到），右欄是軌道高度，兩欄都不寬於手機一段
  const y0 = 12, xl = 76, X = v => xl + v * 3.9, sep = en ? ': ' : '：', rx = 376, rw = 248;
  // 節距記號：兩端短豎線加一條連線，不用箭頭（小圖裡箭頭會疊在一起）
  const pitch = (x1, y1, x2, y2, c) => x1 === x2
    ? `<path d="M${x1 - 3} ${y1} h6 M${x1 - 3} ${y2} h6 M${x1} ${y1} V${y2}" stroke="${c}" stroke-width="1.2"/>`
    : `<path d="M${x1} ${y1 - 3} v6 M${x2} ${y1 - 3} v6 M${x1} ${y1} H${x2}" stroke="${c}" stroke-width="1.2"/>`;
  const minis = {
    // CPP：鰭上三支閘極，標出相鄰兩支的中心距（X 方向）
    gates: (x, y) => `<rect x="${x + 2}" y="${y + 18}" width="44" height="8" fill="${SI}" stroke="${INK_2}" stroke-width=".6"/>` + [8, 21, 34].map(d => `<rect x="${x + d}" y="${y + 9}" width="6" height="21" rx="1" fill="#94a3b8" stroke="${INK_2}"/>`).join('') + pitch(x + 11, y + 4, x + 24, y + 4, INK),
    // M1P：三條最底層金屬線，標出相鄰兩條的中心距（Y 方向）
    metal: (x, y) => [4, 15, 26].map(d => `<rect x="${x + 2}" y="${y + d}" width="36" height="5" rx="1" fill="${COPPER}" stroke="${WARM}"/>`).join('') + pitch(x + 44, y + 6.5, x + 44, y + 17.5, RED)
  };
  let svg = t(16, y0 + 12, L('metrics'), 12, INK, 'start', 800);
  let y = y0 + 26;
  const groups = [
    ['cpp', 'cppAbbr', 'cppItem', 'cppNote', '#94a3b8', INK_2, 'gates', [['g7', 54, 57, 'v7c'], ['g3', 45, 50, 'v3c'], ['g2', 45, 50, 'v3c']], true],
    ['m1p', 'm1pAbbr', 'm1pItem', 'm1pNote', COPPER, RED, 'metal', [['g7', 36, 40, 'v7m'], ['g3e', 23, 30, 'v3m'], ['g14', 20, 22, 'v14', true]]]
  ];
  const zones = [];
  groups.forEach(([n, ab, it, nt, f, s, mini, rows, stall]) => {
    svg += minis[mini](16, y) + t(72, y + 12, `${L(n)}${en ? ' (' : '（'}${L(ab)}${en ? ')' : '）'}`, 11.5, s, 'start', 800) + t(72, y + 27, L(it), 11, INK_2, 'start') + t(72, y + 42, L(nt), 11, s, 'start', 600);
    let ry = y + 64;
    const top = ry - 10;
    rows.forEach(([g, a, b, v, proj]) => {
      svg += t(xl - 10, ry + (proj ? 0 : 4), proj && en ? `${L(g)},` : L(g), 11, INK, 'end', 700) + (proj ? t(xl - (en ? 10 : 5), ry + 14, en ? L('proj') : `（${L('proj')}）`, 11, INK, 'end', 700) : '')
        + `<rect x="${X(a)}" y="${ry - 5}" width="${X(b) - X(a)}" height="10" rx="2" fill="${proj ? '#ffffff' : f}" stroke="${s}" stroke-width="${proj ? 1.4 : 1}"${proj ? ' stroke-dasharray="3 2"' : ''}/>`
        + halo(X(b) + 6, ry + 4, L(v), 11, INK_2, 'start', 600);
      ry += proj ? 26 : 20;
    });
    // 3nm 與 2nm 的 CPP 相同：左側括號加正文的說明
    if (stall) svg += `<path d="M${X(45) - 5} ${y + 79} h-4 V${y + 109} h4" fill="none" stroke="${s}" stroke-width="1.2"/>` + para(X(45) - 14, y + 91, L('stall'), 128, 11, s, 'end', 700).svg.replaceAll('<text ', '<text stroke="#ffffff" stroke-width="3" stroke-linejoin="round" paint-order="stroke" ');
    zones.push([top, ry - 10]);
    y = ry + 4;
  });
  // 刻度格線只畫在色條所在的兩區；軸每 10 nm 一格，只標正文出現過的數字
  const ay = y + 2, ticks = [0, 10, 20, 30, 40, 50, 60];
  const grid = zones.map(([a, b]) => ticks.map(v => `<path d="M${X(v)} ${a} V${b}" stroke="${LINE}" stroke-dasharray="2 3"/>`).join('')).join('');
  svg = grid + svg;
  svg += `<path d="M${X(0)} ${ay} H${X(60)}" stroke="${INK_2}"/>` + ticks.map(v => `<path d="M${X(v)} ${ay} v4" stroke="${INK_2}"/>`).join('')
    + [[0, 'a0'], [20, 'a20'], [40, 'a40']].map(([v, k]) => t(X(v), ay + 15, L(k), 9.5, MUTED, 'middle', 600)).join('') + t(X(60) + 8, ay + 4, L('nm'), 9.5, MUTED, 'start', 600);
  // 3nm 的位置：虛線穿過兩區色條直到軸上，下方寫這是商業命名
  svg += zones.map(([a, b]) => `<path d="M${X(3)} ${a} V${b}" stroke="${AMBER}" stroke-width="1.4" stroke-dasharray="4 3"/>`).join('') + `<path d="M${X(3)} ${zones[1][1]} V${ay}" stroke="${AMBER}" stroke-width="1.4" stroke-dasharray="4 3"/>`
    + `<path d="M${X(3)} ${ay + 1} l-4 7 h8 z" fill="${AMBER}"/>` + t(en ? xl + 6 : X(3) + 8, ay + 30, `${L('g3')}${sep}${L('myth')}`, 10, AMBER, 'start', 700);
  // 軌道高度：單元高度等於軌道數乘金屬節距；軌道數依 2.36.0 正文校勘 I11-1 分兩行（由 9T、7.5T/6T 縮減至 6T、5T）
  // 4.7.0：單元高度真的用「軌道數 × 表列 M1P 的中間值」畫，五個單元同一把尺（1 nm = 0.27 單位）：7nm 用 38 nm、3nm 用 26.5 nm。
  // 同樣 6T，3nm 只有 7nm 的七成高（虛線框是 7nm 的 6T）。2nm 的節距表中沒有，取 3nm 與 1.4nm 之間的 24 nm；28nm 也沒有，只畫頭尾、中間用折斷記號
  const S = 0.27, P7 = 38 * S, P3 = 26.5 * S, P2 = 24 * S, W7 = 48, W3 = 41; // 寬度也依表列 CPP（55.5、47.5 nm）的比例
  const cut = (text, marks) => marks.map(m => text.indexOf(m)).reduce((out, at, i, all) => [...out, text.slice(at, all[i + 1])], [text.slice(0, text.indexOf(marks[0]))]);
  const [t0, t9, t7] = cut(L('trackT'), ['9T', '7.5T']), [u0, u6, u5] = en ? cut(L('trackT2'), ['~6T', '5T']) : cut(L('trackT2'), ['6T', '5T']);
  const f1 = y0 + 165, tall = (x, h, floor) => pitch(x, floor - h, x, floor, INK_2), cap = (x, floor, text, w) => para(x, floor + 20, text.trim(), w, 11, INK, 'middle', 600);
  svg += t(rx, y0 + 12, L('track'), 12, INK, 'start', 800) + t(rx, y0 + 28, L('trackItem'), 11, INK_2, 'start') + t(rx, y0 + 44, L('trackNote'), 11, TEAL, 'start', 600);
  const x9 = rx + 46, x75 = rx + 140, x6 = rx + 210, h9 = 90;
  svg += stdCell(x9 - 29, f1, 58, 6, h9 / 6) + `<path d="M${x9 - 36} ${f1 - h9 / 2 + 7}l12 -9 12 9 12 -9 12 9 12 -9 12 9v-9l-12 -9 -12 9 -12 -9 -12 9 -12 -9 -12 9z" fill="#ffffff"/>` + line(`M${x9 - 36} ${f1 - h9 / 2 + 7}l12 -9 12 9 12 -9 12 9 12 -9 12 9m0 -9l-12 -9 -12 9 -12 -9 -12 9 -12 -9 -12 9`, '#334155', 1.2)
    + stdCell(x75 - W7 / 2, f1, W7, 7.5, P7) + tall(x75 + W7 / 2 + 8, 7.5 * P7, f1) + stdCell(x6 - W7 / 2, f1, W7, 6, P7) + tall(x6 + W7 / 2 + 8, 6 * P7, f1);
  const caps1 = [cap(x9, f1, t9, 90), cap((x75 + x6) / 2, f1, t7, 140)], f2 = f1 + 24 + Math.max(...caps1.map(c => c.height)) + 6 * P7;
  const x3 = rx + 94, x2 = rx + 191;
  // 背面供電：5T 那一格的電源軌移到單元背後
  svg += `<rect x="${x3 - W7 / 2}" y="${(f2 - 6 * P7).toFixed(1)}" width="${W7}" height="${(6 * P7).toFixed(1)}" fill="none" stroke="${MUTED}" stroke-dasharray="3 3"/>` + stdCell(x3 - W3 / 2, f2, W3, 6, P3) + tall(x3 + W3 / 2 + 11, 6 * P3, f2)
    + [0.25, 0.75].map(f => box(['#c2410c', '#7c2d12'], x2 - W3 / 2 - 14, f2 - 5 * P2 * f - 4, W3 + 28, 8, 1, 0.9)).join('') + stdCell(x2 - W3 / 2, f2, W3, 5, P2, 3, false) + tall(x2 + W3 / 2 + 21, 5 * P2, f2)
    + go(rx + 4, f2 - 18, rx + 52, f2 - 18, TEAL, 2);
  const caps2 = [cap(x3, f2, u6, 90), cap(x2, f2, u5, 112)];
  // 兩句話各依正文的順序輸出，讀出來是完整的句子
  svg += t(rx, y0 + 62, t0.trim(), 11, INK, 'start', 600) + caps1.map(c => c.svg).join('') + para(rx, f2 - 32, u0.trim(), 60, 11, INK, 'start', 600).svg + caps2.map(c => c.svg).join('');
  // 下段：DTCO 與 STCO 兩張卡。小標題由兩張卡的標籤組成（2.36.0 軌道數多一行標籤後，原本的 dtcoStco 標籤併入，畫面文字不變）
  const yd = Math.max(ay + 44, f2 + 20 + Math.max(...caps2.map(c => c.height)));
  svg += `<path d="M16 ${yd} H624" stroke="${LINE}"/>` + t(16, yd + 20, `${L('dtco')}${en ? '/' : '／'}${L('stco')}`, 12, INK, 'start', 800);
  const cy = yd + 30, cw = 300, tx = 104;
  // 斜看的板子：頂面往右後方退，前緣與右緣畫出厚度
  const slab = (m, side, x, yy, w, d, h) => shape(m, `M${x} ${yy}l${d} ${-d * 0.75}h${w}l${-d} ${d * 0.75}z`, 1) + shape(side, `M${x} ${yy}h${w}v${h}h${-w}zM${x + w} ${yy}l${d} ${-d * 0.75}v${h}l${-d} ${d * 0.75}z`, 1);
  const chiplet = (x, yy, f, d) => slab([f, INK_2], [d, INK_2], x, yy, 19, 12, 4);
  const PWR_C = ['#c2410c', '#7c2d12']; // 電源軌：與上面標準單元的電源軌同色
  const cardArt = [
    // DTCO：電源軌移到薄薄一層矽的下面，一根導孔由背面接到兩支閘極之間的源極；正面只剩訊號線（4.9.0 放大重畫，原本的電源軌沒有接到電晶體）
    (x, y) => `<g transform="translate(${x} ${y})">` + box('ox', 0, 48, 90, 15, 0, 0.8) + box('si', 0, 36, 90, 12) + [[0, 15], [36, 18], [75, 15]].map(([d, w]) => box('dopN', d, 36, w, 9)).join('')
      + [15, 54].map(d => box('hk', d, 33, 21, 3, 0, 0.8) + box('gate', d, 14, 21, 19)).join('') + [4, 80].map(d => box('cu', d, 8, 6, 28, 0, 0.9)).join('') + [0, 58].map(d => box('cu', d, 2, 32, 6, 1, 0.9)).join('')
      + box(PWR_C, 41.5, 45, 7, 18, 0, 0.9) + box(PWR_C, 0, 63, 90, 14, 1, 0.9) + '</g>',
    // STCO：上面一整塊大晶片超出單次曝光視場（虛線框，超出的部分橘色）；下面拆成小晶片，放在比視場還大的基底上，其中一顆疊在另一顆上面
    (x, y) => `<g transform="translate(${x} ${y})">` + slab(['#fdba74', WARM], ['#f4a261', WARM], 0, 20, 64, 26, 5) + shape(['#ccfbf1', ''], 'M12 17l16 -12h42l-16 12z', 0) + `<path d="M12 17l16 -12h42l-16 12z" fill="none" stroke="${INK}" stroke-width="1.5" stroke-dasharray="4 2.5"/>`
      + go(45, 29, 45, 42, TEAL, 2) + slab('si', ['#aab8c4', INK_2], 0, 71, 62, 28, 6) + chiplet(27, 57, BLUE_L, '#93c5e8') + chiplet(52, 57, TEAL_L, '#5eead4') + chiplet(8, 67, TEAL_L, '#5eead4') + chiplet(8, 61, TEAL_L, '#5eead4') + chiplet(35, 67, BLUE_L, '#93c5e8') + '</g>'
  ];
  // 字級 11；長句只在正文的詞界斷行：不把 3D 和 cell-level 拆開，也不把「15–25%」與「（858 mm²）」拆成兩行（2.37.7；4.9.0 併成同一個寫法）
  // I2：DTCO 卡加一句表格裡的「單世代可額外榨出 15–25% 等效面積微縮」；STCO 的說明後面補上單一曝光視場極限的 858 mm²（技術審查；
  // 密度待正文與工程物件統一後再放）。英文正文的 858 mm² 包在 code 標記裡，所以數字單獨成一個標籤，接在說明後面
  const reticle = en ? `${L('stcoNote')} (${L('reticleV')})` : `${L('stcoNote')}（${L('reticleV')}）`, gain = en ? `${L('dtcoGain')} ${L('perNode')}` : `${L('perNode')}${L('dtcoGain')}`;
  const split = (text, marks) => { const at = marks.map(m => text.indexOf(m)).filter(i => i > 0); return [0, ...at].map((c, i) => text.slice(c, at[i]).trim()); };
  const cards = [
    ['dtco', [[split(L('dtcoItem'), [' backside']), INK_2, 400], [split(L('dtcoNote'), [' via ', ' structural']), TEAL, 600], [split(gain, ['15–25%']), AMBER, 700]]],
    ['stco', [[split(L('stcoItem'), [' node-']), INK_2, 400], [split(reticle, en ? [' reticle'] : ['（']), TEAL, 600]]]
  ];
  const LH = 14.3, ch = Math.max(88, ...cards.map(([, parts]) => 30 + parts.reduce((sum, [rows]) => sum + rows.length * LH + 3, 0) + 2));
  cards.forEach(([k, parts], i) => {
    const x = 16 + i * (cw + 8), y0t = cy + (ch - parts.reduce((sum, [rows]) => sum + rows.length * LH + 3, 0) - 14) / 2 + 11;
    svg += card(x, cy, cw, ch) + cardArt[i](x + 7, cy + (ch - 77) / 2) + t(x + tx, y0t, L(k), 12, INK, 'start', 800);
    let ry = y0t + 17;
    parts.forEach(([rows, c, wt]) => { svg += lines(x + tx, ry, rows, 11, c, 'start', wt).svg; ry += rows.length * LH + 3; });
  });
  return { svg, height: cy + ch + 8 };
}

// ch14「3 奈米」裡沒有 3 奈米：左欄由上而下是新聞的說法與常見誤解、事實與結論；右邊是沿通道方向的剖面：矽基板、兩支完整的閘極與側壁、中間的源汲極與接觸窗。
// 相鄰閘極的中心距與 3 奈米短段按同一比例畫（每奈米 5 px），兩者從同一條中心線起算，上下對照。第二支閘極的中心在四十到五十奈米之間，
// 用兩條淡刻度表示，只標正文的「四、五十奈米」；閘極、側壁與接觸窗的寬度正文沒寫，只是示意（技術審查修正；4.5.0 補畫剖面）。
// 4.7.0：由三支閘極減為兩支、剖面收在 344 寬以內，手機一眼看得到 3 奈米與閘極間距的對照
function noThreeNm(spec, en, kit) {
  const { L, t, para, breakAt, arrow, dim } = tools(spec, en, kit);
  const s = 5, x0 = 284, x1 = x0 + 341, xc = [x0 + 58, x0 + 58 + 45 * s], mid = (xc[0] + xc[1]) / 2;
  // 剖面與尺寸
  const yd = 48, y3 = yd + 12;
  const none = breakAt(xc[0] + 26, y3 + 27, L('none'), '任何一個', 192, 11.5, RED, 'start', 700);
  const g0 = y3 + 27 + none.height + 6, si = g0 + 96, bottom = si + 34;
  let svg = t(mid, 20, L('gates'), 11, INK_2) + t(mid, 38, L('pitch'), 14, TEAL, 'middle', 800);
  svg += box('ox', x0, g0, x1 - x0, 96) + box('si', x0, si, x1 - x0, 34);
  const sd = (l, r) => shape('dopN', `M${l} ${si}H${r}V${si + 14}q0 8 -8 8H${l + 8}q-8 0 -8 -8Z`);
  svg += shape('dopN', `M${x0} ${si}H${xc[0] - 48}V${si + 14}q0 8 -8 8H${x0}Z`) + sd(xc[0] + 48, xc[1] - 48) + shape('dopN', `M${xc[1] + 48} ${si}H${x1}V${si + 22}H${xc[1] + 56}q-8 0 -8 -8Z`)
    + box('w', mid - 26, g0, 52, 96)
    + xc.map(c => box('nit', c - 46, g0 + 12, 12, 84) + box('nit', c + 34, g0 + 12, 12, 84) + box('hk', c - 34, g0 + 90, 68, 6) + box('gate', c - 34, g0 + 12, 68, 78)).join('');
  svg += xc.map(c => `<path d="M${c} ${yd - 6} V${g0 + 40}" stroke="${INK_2}" stroke-width="1.2" stroke-dasharray="4 3"/>`).join('');
  // 四十到五十奈米的範圍：第二支閘極中心兩側的淡刻度
  svg += `<path d="M${xc[1] - 5 * s} ${yd - 5} v10 M${xc[1] + 5 * s} ${yd - 5} v10 M${xc[1]} ${yd} H${xc[1] + 5 * s}" stroke="#5eb5a8" stroke-width="1.4"/>`
    + dim(xc[0], yd, xc[1], yd, TEAL).replace(/stroke-width="1\.1"/g, 'stroke-width="2"');
  // 同一比例的 3 奈米：緊貼在尺寸線下方，從同一條中心線起算
  svg += `<rect x="${xc[0]}" y="${y3}" width="${3 * s}" height="12" fill="${WARM}"/>` + t(xc[0] + 26, y3 + 11, L('three'), 13, RED, 'start', 800) + none.svg;
  // 左欄：新聞的說法 → 事實
  const tag = en ? `"${L('process')}"` : `「${L('process')}」`, tagW = textW(tag, 12) + 26, w = 232;
  const myth = para(16, 78, L('assume'), w, 11.5, INK_2, 'start'), yf = 78 + myth.height + 46;
  const fact = para(16, yf, en ? `${L('inFact')}: ${L('gen')}` : `${L('inFact')}：${L('gen')}`, w, 13, INK, 'start', 800);
  const end = para(16, yf + fact.height + 6, en ? `${L('name')}, ${L('notSize')}` : `${L('name')}，${L('notSize')}`, w, 13, INK, 'start', 800);
  svg += `<rect x="16" y="30" width="${tagW}" height="26" rx="13" fill="${LIGHT}" stroke="${INK_2}"/>` + t(16 + tagW / 2, 48, tag, 12, INK, 'middle', 700) + myth.svg
    + `<g class="wide-only">${arrow(24, 78 + myth.height, 24, yf - 20, TEAL, 1.8)}</g>` + fact.svg + end.svg;
  return { svg, height: Math.ceil(Math.max(bottom, yf + fact.height + end.height) + 12) };
}

// ch14 微縮不只靠製程：A 兩個標準元件閘極與軌道間距都相同，只差軌道數，右邊的虛線框是左邊的高度（DTCO）。
// B PDK 是晶圓廠交給設計者的一套資料：設計規則（線寬與間隔的尺寸）與電晶體的電性模型（電流對電壓曲線）；
// 設計者依照 PDK 設計，晶片才做得出來、符合預期（技術審查：兩筆提案合成一張；4.5.0 補畫閘極、電源軌與兩樣資料的內容）
function dtcoPdk(spec, en, kit) {
  const { L, t, para, arrow, mark, icon } = tools(spec, en, kit);
  const y0 = 12, tp = 13, cw = 96, lx = 40, rx = 180;
  const ta = para(48, y0 + 22, L('dtco'), 256, 12, INK, 'start', 700), tb = para(362, y0 + 22, L('pdk'), 250, 12, INK, 'start', 700);
  const top = y0 + 34 + Math.max(ta.height, tb.height), yb = top + 9 * tp + 4;
  // 高度尺寸線
  const tall = (x, n, c) => `<path d="M${x - 5} ${yb - n * tp}h10M${x - 5} ${yb}h10" stroke="${c}" stroke-width="1.5"/>` + arrow(x, yb - (n * tp) / 2, x, yb - n * tp + 1, c, 1.6) + arrow(x, yb - (n * tp) / 2, x, yb - 1, c, 1.6);
  let svg = mark(30, y0 + 18, 'A') + ta.svg + stdCell(lx + 12, yb, cw, 9, tp) + tall(lx, 9, INK_2)
    + `<rect x="${rx}" y="${yb - 9 * tp - 4}" width="${cw}" height="${3 * tp}" fill="${TEAL_XL}" stroke="${MUTED}" stroke-dasharray="4 3"/>` + go(rx + cw / 2, yb - 9 * tp + 2, rx + cw / 2, yb - 6 * tp - 9, TEAL, 2.2) + stdCell(rx, yb, cw, 6, tp) + tall(rx + cw + 14, 6, TEAL)
    + go(lx + cw + 17, yb - 40, rx - 6, yb - 40, TEAL, 2);
  const fewer = para(164, yb + 44, L('fewer'), 276, 11.5, INK, 'middle', 700), same = para(164, yb + 46 + fewer.height, L('notShrunk'), 276, 11, INK_2), small = para(164, yb + 50 + fewer.height + same.height, L('smaller'), 276, 12.5, TEAL, 'middle', 700);
  svg += t(lx + 12 + cw / 2, yb + 20, L('cells'), 11, INK_2) + t(rx + cw / 2, yb + 20, L('cells'), 11, INK_2) + fewer.svg + same.svg + small.svg;
  const bottomA = yb + 50 + fewer.height + same.height + small.height;
  // B：PDK 是一支大箭頭，裡面裝著兩樣資料
  const bx0 = 380, bx1 = 564, tw = 78, rl = para(0, 0, L('rules'), tw, 11), ml = para(0, 0, L('models'), tw, 11), bh = 74 + Math.max(rl.height, ml.height), cy = top + bh / 2;
  svg += mark(342, y0 + 18, 'B') + tb.svg + icon('fab', 336, cy - 26, 40, BLUE) + t(356, cy + 32, L('fab'), 11.5, INK, 'middle', 700) + icon('eda', 582, cy - 24, 36, TEAL)
    + (en ? t(620, cy + 32, L('designers'), 11.5, INK, 'end', 700) : t(600, cy + 32, L('designers'), 11.5, INK, 'middle', 700))
    + `<path d="M${bx0} ${top} H${bx1 - 14} L${bx1} ${cy} L${bx1 - 14} ${top + bh} H${bx0} Z" fill="${TEAL_XL}" stroke="${TEAL}" stroke-width="1.6"/>`;
  const tile = x => box(['#ffffff', '#5eb5a8'], x, top + 8, tw, 52, 3);
  const a = bx0 + 6, b = a + tw + 5;
  svg += tile(a) + tile(b)
    // 設計規則：三條線，標出線寬與間隔
    + [10, 33, 56].map(d => box('cu', a + d, top + 28, 12, 28)).join('') + `<path d="M${a + 33} ${top + 13}v11M${a + 45} ${top + 13}v11M${a + 56} ${top + 13}v11M${a + 26} ${top + 18}h38" stroke="${INK_2}" stroke-width="1.2"/><path d="M${a + 33} ${top + 18}l-5 -2.6v5.2zM${a + 56} ${top + 18}l5 -2.6v5.2z" fill="${INK_2}"/>`
    // 電性模型：不同閘極電壓下的電流曲線
    + axes(b + 10, top + 15, 56, 38) + [10, 21, 33].map((h, i) => plot(b + 10, top + 53 - h, 52, h, u => Math.min(1, 1 - (1 - Math.min(1, u / 0.45)) ** 2) * (0.92 + 0.08 * u), BLUE, 1.8)).join('')
    + para(a + tw / 2, top + 75, L('rules'), tw, 11, INK, 'middle', 600).svg + para(b + tw / 2, top + 75, L('models'), tw, 11, INK, 'middle', 600).svg;
  // 依照 PDK 設計，做出成品晶片
  const yf = top + bh + 26, follow = para(476, yf, L('follow'), 280, 12, INK, 'middle', 700), yo = yf + follow.height + 14;
  const p1 = para(0, 0, L('made'), 130, 11.5, TEAL, 'start', 700), p2 = para(0, 0, L('expected'), 130, 11.5, TEAL, 'start', 700);
  svg += follow.svg + go(396, yo - 10, 396, yo + 4, TEAL, 2)
    + Array.from({ length: 6 }, (_, i) => box('al', 366 + i * 10.4, yo + 8, 5, 64, 1, 0.9) + box('al', 362, yo + 13 + i * 9.4, 68, 5, 1, 0.9)).join('') + box('mold', 369, yo + 14, 54, 52, 2) + box('die', 382, yo + 27, 28, 26, 1)
    + tick(450, yo + 24, 1.3) + para(466, yo + 28, L('made'), 130, 11.5, TEAL, 'start', 700).svg + tick(450, yo + 32 + p1.height + 8, 1.3) + para(466, yo + 36 + p1.height + 8, L('expected'), 130, 11.5, TEAL, 'start', 700).svg;
  const H = Math.max(bottomA, yo + 80, yo + 36 + p1.height + 8 + p2.height) + 8;
  return { svg: card(16, y0, 296, H - y0) + card(328, y0, 296, H - y0) + svg, height: H + 8 };
}

// ch14 不能直接比：每顆晶片一樣大，點是電晶體；標牌上的尺規長短代表名稱裡的數字大小。左上：標牌一樣、疏密不同；
// 右上：數字較大的反而較密；下：同一塊標牌分出三個版本（正文列舉的三種）。沒有統一標準是標題的說明（4.5.0 取代分支圖）
function namesVsDensity(spec, en, kit) {
  const { L, t, para, icon } = tools(spec, en, kit);
  let svg = icon('ruler', 16, 11, 21, TEAL) + t(44, 27, L('root'), 14, INK, 'start', 700) + t(44, 44, L('note'), 11.5, INK_2, 'start');
  const chip = (x, y, s, n) => { const p = (s - 14) / n, d = p * 0.56; return box(['#ccfbf1', '#0f766e'], x, y, s, s, 3, 1.6) + `<path d="${Array.from({ length: n * n }, (_, i) => `M${(x + 7 + (i % n) * p + (p - d) / 2).toFixed(1)} ${(y + 7 + Math.floor(i / n) * p + (p - d) / 2).toFixed(1)}h${d.toFixed(1)}v${d.toFixed(1)}h-${d.toFixed(1)}z`).join('')}" fill="#115e59"/>`; };
  // 標牌：左邊有孔，裡面一把尺
  const plate = (cx, y, len) => shape(['#ffffff', '#334155'], `M${cx - 40} ${y + 13}l12 -13h68v26h-68z`, 1.4) + dot(['#e2e8f0', '#334155'], cx - 28, y + 13, 3, 1.2) + line(`M${cx - 18} ${y + 8}v10M${cx - 18} ${y + 13}h${len}v-5v10` + Array.from({ length: Math.round(len / 9) - 1 }, (_, i) => `M${cx - 9 + i * 9} ${y + 13}v-3.5`).join(''), '#075985', 1.6);
  const string = (cx, y) => line(`M${cx} ${y}v10`, '#334155', 1.4);
  const y0 = 58, pw = 298, tail = 34, ph = 44 + 26 + 10 + 96 + tail;
  svg += card(16, y0, pw, ph) + card(326, y0, pw, ph);
  const yp = y0 + 40, yc = yp + 36;
  [[16, 0], [326, 1]].forEach(([x, i]) => {
    const a = x + 84, b = x + 214;
    svg += (i ? t(a - 48, y0 + 24, L('b1'), 13, INK, 'start', 700) : t(x + pw / 2, y0 + 24, L('b0'), 13, INK, 'middle', 700))
      + plate(a, yp, 44) + plate(b, yp, i ? 18 : 44) + string(a, yp + 26) + string(b, yp + 26) + chip(a - 48, yc, 96, i ? 11 : 6) + chip(b - 48, yc, 96, i ? 6 : 11)
      + (i ? t(a - 48, yc + 117, L('l1'), 12.5, TEAL, 'start', 700) : t(x + pw / 2, yc + 117, L('l0'), 12.5, TEAL, 'middle', 700));
  });
  if (!en) svg += line(`M${16 + 84} ${y0 + 34}V${y0 + 20}H${16 + pw / 2 - 34}M${16 + 214} ${y0 + 34}V${y0 + 20}H${16 + pw / 2 + 34}`, '#94a3b8', 1.2);
  else svg += line(`M${16 + 84} ${y0 + 34}V${y0 + 20}H${16 + pw / 2 - 44}M${16 + 214} ${y0 + 34}V${y0 + 20}H${16 + pw / 2 + 44}`, '#94a3b8', 1.2);
  // 下排：一塊標牌、三個版本
  const y1 = y0 + ph + 12, ys = y1 + 20, xs = [264, 398, 532];
  const h1 = para(0, 0, L('b2'), 144, 13, INK, 'middle', 700).height, tail3 = para(96, 0, L('l2'), 144, 12.5, TEAL, 'middle', 700), high = 128;
  const hy = y1 + (high - h1 - 46 - tail3.height) / 2 + 12, py = hy + h1 - 4;
  svg += card(16, y1, 608, high) + para(96, hy, L('b2'), 144, 13, INK, 'middle', 700).svg + plate(96, py, 44) + para(96, py + 46, L('l2'), 144, 12.5, TEAL, 'middle', 700).svg
    + line(`M140 ${py + 13}H176V${ys - 8}H${xs[2]}M${xs.map(x => `${x} ${ys - 8}V${ys}`).join('M')}`, '#334155', 1.4);
  // 時速表、電池、一小疊硬幣：三個版本各自的長處
  const marks = [
    x => `<path d="M${x} ${ys + 56}a19 19 0 1 1 38 0z" fill="#ffffff" stroke="#334155" stroke-width="1.4"/>` + line(`M${x + 5} ${ys + 49}l4 2M${x + 11} ${ys + 42}l3 4M${x + 19} ${ys + 39.5}v4`, '#334155', 1.2) + line(`M${x + 19} ${ys + 54}L${x + 32} ${ys + 45}`, WARM, 2.6) + dot(['#334155', ''], x + 19, ys + 54, 2.6),
    x => box(['#ffffff', '#334155'], x + 7, ys + 22, 22, 36, 3, 1.6) + box(['#334155', ''], x + 14, ys + 18, 8, 4) + [27, 34.5, 42, 49.5].map(d => box(['#0f766e', ''], x + 10.5, ys + d, 15, 5.5)).join(''),
    x => [0, 1].map(k => shape(['#fde68a', '#92400e'], `M${x + 3} ${ys + 45 - k * 7}v7a15 5 0 0 0 30 0v-7z`, 1.2) + `<ellipse cx="${x + 18}" cy="${ys + 45 - k * 7}" rx="15" ry="5" fill="#fef3c7" stroke="#92400e" stroke-width="1.2"/>`).join('')
  ];
  ['fast', 'low', 'cheap'].forEach((k, i) => { svg += chip(xs[i] - 48, ys, 62, [8, 9, 9][i]) + marks[i](xs[i] + 22) + para(xs[i], ys + 82, L(k), 126, 12, INK, 'middle', 600).svg; });
  return { svg, height: y1 + high + 10 };
}

// ch14 成熟製程一樣重要：每一點配一張圖（4.5.0 取代兩欄條列）。左：疊高的光罩與設計檔、單顆成本要到大銷量才降得下來；
// 右：厚閘氧化層加長漂移區的高電壓電晶體、長期試驗一直通過、汽車與電源管理晶片
function nodeChoice(spec, en, kit) {
  const { L, t, para } = tools(spec, en, kit);
  const y0 = 12, lw = 280, rx = 312, rw = 312, rowR = 84, rowL = 126, H = 40 + rowR * 3 + 4;
  let svg = card(16, y0, lw, H) + card(rx, y0, rw, H) + t(16 + lw / 2, y0 + 26, L('adv'), 14, INK, 'middle', 700) + t(rx + rw / 2, y0 + 26, L('mature'), 14, TEAL, 'middle', 700);
  const text = (x, cy, w, k) => { const p = para(0, 0, L(k), w, 12, INK, 'start', 600); return para(x, cy - p.height / 2 + 12, L(k), w, 12, INK, 'start', 600).svg; };
  const at = (x, y, body) => `<g transform="translate(${x} ${y})">${body}</g>`;
  // 斜看的光罩：石英板加圖形區，一片疊一片
  const reticle = y => shape('glass', `M4 ${y}L30 ${y - 13}H88L62 ${y}Z`, 1.1) + shape('dark', `M21 ${y - 3}L34 ${y - 9.5}H71L58 ${y - 3}Z`, 0);
  const masks = Array.from({ length: 11 }, (_, i) => reticle(106 - i * 8.6)).join('') + box(['#ffffff', '#475569'], 92, 34, 40, 54, 2) + box(['#ffffff', '#475569'], 98, 41, 40, 54, 2) + box(['#ffffff', '#475569'], 104, 48, 40, 54, 2)
    + [[108, 53, 14, 10, 'die'], [125, 53, 15, 18, 'hbm'], [108, 66, 14, 20, 'cu'], [125, 74, 15, 8, 'die'], [108, 89, 32, 8, 'nit']].map(([x, y, w, h, m]) => box(m, x, y, w, h, 0, 0.8)).join('');
  // 單顆成本對產量：量小時很高，量大才降下來
  const chips = (x, y, n) => Array.from({ length: n }, (_, i) => box('die', x + (i % 5) * 9, y - Math.floor(i / 5) * 9, 7, 7, 1, 0.9)).join('');
  const cost = axes(20, 8, 118, 84) + plot(28, 14, 106, 72, u => Math.min(1, 0.1 + 0.9 * Math.exp(-4 * u)), '#334155', 2.4) + dot([WARM, '#ffffff'], 32, 24, 5) + dot(['#0f766e', '#ffffff'], 126, 78.5, 5)
    + chips(28, 97, 1) + chips(92, 115, 15) + [0, 1, 2, 3].map(k => `<ellipse cx="9" cy="${34 - k * 5}" rx="7.5" ry="3" fill="#fde68a" stroke="#92400e"/>`).join('') + `<ellipse cx="9" cy="86" rx="7.5" ry="3" fill="#fde68a" stroke="#92400e"/>`;
  svg += at(26, y0 + 40, masks) + text(178, y0 + 40 + 58, 104, 'a0') + `<path d="M26 ${y0 + 40 + rowL - 6} H${16 + lw - 10}" stroke="#e2e8f0"/>` + at(26, y0 + 44 + rowL, cost) + text(178, y0 + 44 + rowL + 54, 104, 'a1');
  // 高電壓電晶體：厚閘氧化層、長漂移區把高電壓撐住；旁邊是類比訊號的弦波
  const hv = box('si', 2, 34, 132, 36) + shape('dopN', 'M10 34H34V42a6 6 0 0 1 -6 6H16a6 6 0 0 1 -6 -6Z') + shape(['#dfe5ea', '#475569'], 'M58 34H130V52a6 6 0 0 1 -6 6H64a6 6 0 0 1 -6 -6Z') + shape('dopN', 'M106 34H128V42a5 5 0 0 1 -5 5H111a5 5 0 0 1 -5 -5Z')
    + shape('ox', 'M34 34V31H56L62 25H102V34Z') + shape('gate', 'M34 31V19H80V25H62L56 31Z') + box('al', 16, 14, 11, 20) + box('al', 112, 14, 11, 20) + `<path d="M121 1l-9 9h7l-5 8" fill="none" stroke="${WARM}" stroke-width="2" stroke-linejoin="round"/>` + line('M36 9c4 -9 8 -9 12 0s8 9 12 0s8 -9 12 0s8 9 12 0', BLUE, 2);
  // 長期驗證：一路測下來都通過，前面是盾牌
  const proven = line('M36 56H132', '#334155', 1.6) + `<path d="M137 56l-6 -3v6z" fill="#334155"/>` + [48, 66, 84, 102, 120].map(x => line(`M${x} 52v8`, '#334155', 1.4) + tick(x, 40, 1.1)).join('') + line('M38 24H132', TEAL, 2.4)
    + shape(['#ccfbf1', '#0f766e'], 'M18 10L34 16V34C34 48 27 57 18 62C9 57 2 48 2 34V16Z', 1.8) + tick(18, 36, 1.7, '#0f766e');
  // 汽車與電源管理晶片
  const car = shape('steel', 'M2 52V38q0 -5 5 -6l10 -3L28 17q2 -3 6 -3H54q4 0 6 3l10 12l10 3q5 1 5 6V52Z', 1.6) + shape(['#cfeefa', '#0e7490'], 'M23 29l8 -9q1 -1 3 -1H42V29ZM46 29V19H53q2 0 3 1l7 9Z', 1.2) + [22, 65].map(x => dot('dark', x, 53, 9) + dot('steel', x, 53, 4)).join('')
    + [0, 1, 2, 3].map(i => box('al', 96, 22 + i * 10, 42, 5, 0, 0.9)).join('') + box('mold', 102, 16, 30, 46, 2) + `<path d="M119 24l-8 14h7l-4 14l10 -17h-7z" fill="#fde68a"/>`;
  [hv, proven, car].forEach((body, i) => { const y = y0 + 40 + i * rowR; svg += at(rx + 12, y + 4, body) + text(rx + 164, y + 40, 138, `m${i}`) + (i < 2 ? `<path d="M${rx + 10} ${y + rowR - 5} H${rx + rw - 10}" stroke="#e2e8f0"/>` : ''); });
  return { svg, height: y0 + H + 10 };
}

// 定律圖的版面：每條定律一列，左欄是定律名稱與它的結論，右邊是一張大圖（434 寬）；與 ch12、ch13 同一個版面，
// 章節頁只載入本章一檔，所以各檔各放一份
function lawRows(tool, rootKey, rows) {
  const { L, t, para, breakAt, arrow } = tool;
  let svg = t(16, 26, L(rootKey), 14, INK, 'start', 700), y = 40;
  for (const [name, end, h, body] of rows) {
    const a = para(0, 0, L(name), 156, 12.5, INK, 'start', 700), b = para(0, 0, L(end), 156, 11.5, TEAL, 'start', 700);
    const ty = y + 12 + (h - a.height - b.height - 22) / 2 + 10;
    svg += `<path d="M16 ${y} H624" stroke="${LINE}"/>` + para(16, ty, L(name), 156, 12.5, INK, 'start', 700).svg + arrow(22, ty + a.height - 9, 22, ty + a.height + 7, TEAL, 1.6)
      + breakAt(16, ty + a.height + 22, L(end), 'AI 加速', 156, 11.5, TEAL, 'start', 700).svg + `<g transform="translate(190 ${y + 12})">${body}</g>`;
    y += h + 24;
  }
  return { svg, height: y };
}

// ch14 三條微縮定律：（一）標準元件的寬由閘極節距決定、高由軌道數決定，用同樣大小的一塊面積去數放得下幾個；
// （二）電晶體一代代變小，電池（電壓）起初跟著變小，後來卡住，功率密度就往上衝；一顆燙手的大核心改成許多核心加冷卻液；
// （三）整顆大晶片拆開，運算核心用先進節點、I/O 留在成熟節點，再放到同一片基底上（4.5.0 取代分支圖）
function nodeLaws(spec, en, kit) {
  const tool = tools(spec, en, kit), { L, t } = tool;
  const span = (x1, y1, x2, y2, c) => go((x1 + x2) / 2, (y1 + y2) / 2, x1, y1, c, 1.4) + go((x1 + x2) / 2, (y1 + y2) / 2, x2, y2, c, 1.4);
  // 一
  const cw = 90, gp = cw / 3, tile = (x, w, h) => { const nx = Math.floor(92 / w), ny = Math.floor(92 / h); return box(['#ffffff', '#334155'], x, 14, 92, 92, 0, 1.6) + Array.from({ length: nx * ny }, (_, i) => box('die', x + (i % nx) * w + 1.5, 14 + Math.floor(i / nx) * h + 1.5, w - 3, h - 3, 1, 0.9)).join(''); };
  const one = stdCell(38, 100, cw, 6, 12) + line(`M${38 + gp / 2} 12v10M${38 + gp * 1.5} 12v10`, '#334155', 1.3) + span(38 + gp / 2, 17, 38 + gp * 1.5, 17, '#334155') + t(38 + gp * 1.5 + 8, 21, L('cpp'), 12, INK, 'start', 700)
    + line('M20 28h10M20 100h10', '#334155', 1.3) + span(25, 28, 25, 100, '#334155') + t(38 + cw / 2, 122, L('height'), 11.5, INK_2, 'middle', 600) + line('M25 105V118H48', '#94a3b8', 1.2)
    + go(146, 60, 178, 60, TEAL, 2.2) + tile(192, 30.66, 30.66) + go(294, 60, 322, 60, TEAL, 2.2) + tile(332, 18.4, 18.4) + t(308, 124, L('density'), 11.5, INK_2, 'middle', 600);
  // 二
  const fet = (x, s) => box('si', x - 26 * s, 92 - 12 * s, 52 * s, 12 * s) + box('dopN', x - 24 * s, 92 - 12 * s, 14 * s, 6 * s, 0, 0.9) + box('dopN', x + 10 * s, 92 - 12 * s, 14 * s, 6 * s, 0, 0.9) + box('ox', x - 11 * s, 92 - 14.5 * s, 22 * s, 2.5 * s, 0, 0.7) + box('gate', x - 11 * s, 92 - 28 * s, 22 * s, 13.5 * s);
  const cell = (x, h) => box(['#ffffff', '#334155'], x - 8, 58 - h, 16, h, 2, 1.5) + box(['#334155', ''], x - 3, 55 - h, 6, 3) + box(['#7dd3fc', ''], x - 5.5, 60.5 - h, 11, h - 5);
  const xs = [34, 92, 142, 186];
  const two = xs.map((x, i) => fet(x, [1.1, 0.78, 0.55, 0.38][i]) + cell(x, [46, 32, 25, 25][i])).join('') + line('M34 104C80 104 100 104 132 104', '#0f766e', 2.4) + line('M132 104C180 104 206 104 212 70', WARM, 2.6) + `<path d="M213 60l-5.5 9.5l9 1.5z" fill="${WARM}"/>` + t(8, 122, L('power'), 11.5, INK_2, 'start', 600)
    + box('hot', 236, 34, 62, 62, 3, 1.6) + box(['#fdba74', WARM], 249, 47, 36, 36, 2) + heat(248, 28, 38, 18) + go(306, 65, 330, 65, TEAL, 2.2)
    + box(['#ffffff', '#334155'], 342, 34, 82, 62, 3, 1.4) + Array.from({ length: 8 }, (_, i) => box('die', 348 + (i % 4) * 18.5, 41 + Math.floor(i / 4) * 27, 14.5, 21, 1)).join('')
    + shape('water', 'M334 14H432V28H334Z') + go(346, 21, 372, 21, '#0e7490', 1.8) + go(394, 21, 420, 21, '#0e7490', 1.8) + line('M338 30.5H428', '#475569', 2);
  // 三
  const fine = (x, y, w, h, p) => `<path d="${Array.from({ length: Math.floor(w / p) * Math.floor(h / p) }, (_, i) => `M${(x + (i % Math.floor(w / p)) * p + p * 0.25).toFixed(1)} ${(y + Math.floor(i / Math.floor(w / p)) * p + p * 0.25).toFixed(1)}h${p * 0.5}v${p * 0.5}h${-p * 0.5}z`).join('')}" fill="#115e59"/>`;
  const io = (x, y, w, h, m) => box(m, x, y, w, h, 2) + [0, 1, 2].map(i => box(['#ffffff', '#475569'], x + 5, y + 6 + i * ((h - 8) / 3), w - 10, (h - 8) / 3 - 4, 0, 0.9)).join('');
  const three = box(['#ccfbf1', '#0f766e'], 6, 10, 132, 92, 2, 1.8) + fine(44, 17, 56, 78, 7) + io(12, 16, 26, 80, ['#99f6e4', '#0f766e']) + io(106, 16, 26, 80, ['#99f6e4', '#0f766e']) + go(148, 56, 182, 56, TEAL, 2.4)
    + box('board', 194, 4, 236, 104, 4) + box('si', 206, 12, 212, 88, 2) + io(216, 18, 34, 76, 'steel') + io(374, 18, 34, 76, 'steel') + [28, 40, 52, 64, 76, 88].map(y => line(`M250 ${y - 2}H276M348 ${y - 2}H374`, '#c2410c', 1.8)).join('') + box(['#ccfbf1', '#0f766e'], 276, 18, 72, 76, 2, 1.8) + fine(279, 22, 66, 70, 7)
    + t(233, 124, L('io'), 11.5, INK_2, 'middle', 600) + t(312, 124, L('compute'), 11.5, TEAL, 'middle', 700) + t(391, 124, L('io'), 11.5, INK_2, 'middle', 600);
  return lawRows(tool, 'root', [['b0', 'l0', 126, one], ['b1', 'l1', 124, two], ['b2', 'l2', 126, three]]);
}

// ── 小場景（4.5.0）：三大 DTCO 瓶頸與對策 ──
const PWR = '#dc2626', SIG = '#2563eb'; // 電源線紅、訊號線藍，與 ch12 背面供電同色
// 電晶體列：閘極之間的矽裡是源汲極（電源與訊號都接在這裡，不是接閘極）
const fets = (y, n = 5) => box('si', 4, y + 8, 142, 6) + Array.from({ length: n + 1 }, (_, i) => box('dopN', Math.max(4, 27 * i - 1), y + 8, i % n ? 15 : 10, 4.6, 0, 0.8)).join('') + Array.from({ length: n }, (_, i) => box('gate', 14 + i * 27, y, 12, 8)).join('');
// 矮單元：訊號線與粗電源線全擠在正面同幾層，走線被堵住；電源線又細又遠，電壓往下掉
const railJam = () => box(['#f8fafc', '#94a3b8'], 4, 4, 142, 60) + [[0, 0], [1, 1], [2, 0], [3, 1]].map(([r, o]) => Array.from({ length: 9 }, (_, i) => { const pw = (i + r) % 3 === 0; return box([pw ? PWR : SIG, ''], 7 + i * 15.4 + o * 1.5, 8 + r * 14, 12.5, 9, 1); }).join('')).join('') + fets(64) + box('si', 4, 78, 142, 8)
  + line('M66 4V20H81V34', WARM, 2.6) + dot(['#ffffff', WARM], 81, 40, 8.5, 1.8) + line('M77 36l8 8M85 36l-8 8', WARM, 2.2);
// 電源移到背面：正面只剩訊號線，留出走線空間；粗電源線在電晶體下方，短短一根就接上源極
const backRails = () => box(['#f8fafc', '#94a3b8'], 4, 4, 142, 42) + [0, 1, 2].map(r => Array.from({ length: 6 }, (_, i) => box([SIG, ''], 10 + i * 22.5 + (r % 2) * 6, 9 + r * 13, 12.5, 6, 1)).join('')).join('') + fets(46)
  + [33.5, 87.5, 114.5].map(x => box([PWR, '#7f1d1d'], x - 2.5, 58.6, 5, 10, 0, 0.8)).join('') + [6, 53, 100].map(x => box([PWR, '#7f1d1d'], x, 68, 44, 16, 1, 1)).join('');
// 導線：左邊是截面、右邊是沿著導線的剖面。銅外面要包一層擴散阻障，線一窄，阻障就吃掉大半截面，電子一路撞牆
const wireCut = (barrier, metal) => box('low', 4, 6, 46, 78) + box(barrier ? 'dark' : metal, 13, 18, 28, 54, 0, barrier ? 1.2 : 1.4) + (barrier ? box(metal, 21, 18, 12, 46, 0, 0.8) : '') + box('low', 58, 6, 88, 78) + box(barrier ? 'dark' : metal, 58, 22, 88, 46, 0, 1.2) + (barrier ? box(metal, 58, 35, 88, 20, 0, 0.8) : '');
const RU = ['#c3ccd6', '#334155'];
const scatterWire = () => wireCut(true, 'cu') + line('M62 45L72 37L84 53L95 37L107 53L118 37L129 51', '#075985', 1.8) + `<path d="M133 44l1 9l-7 -4z" fill="#075985"/>` + [[72, 37], [84, 53], [95, 37], [107, 53], [118, 37]].map(([x, y]) => dot([WARM, ''], x, y, 2.6)).join('') + dot(['#e0f2fe', '#075985'], 63, 45, 3.6);
// 釕、鉬不需要阻障層，整個溝槽都是金屬；電子平均自由程短，在金屬內部就一路轉向（小點），走不到側壁，線變窄也不太受側壁影響
const barrierlessWire = () => wireCut(false, RU) + [[64, 36, [-4, 3, -5, 2, 4, -4, 3, -2]], [68, 55, [4, -3, 3, -4, -1, 5, -3, 2]]].map(([x0, y, ds]) => {
  const pts = ds.map((d, i) => [x0 + 8 + i * 7.4 + (i % 3) * 0.8, y + d]), [ex, ey] = pts.at(-1);
  return line(`M${x0} ${y}L${pts.map(q => q.map(v => v.toFixed(1)).join(' ')).join('L')}`, '#075985', 1.8) + go(ex, ey, ex + 10, y, '#075985', 1.8) + pts.map(([a, b]) => dot(['#334155', ''], a, b, 1.7)).join('') + dot(['#e0f2fe', '#075985'], x0, y, 3.6);
}).join('');
// 光罩誤差放大：上面是光罩（右邊那條寬了一點點），中間是光強度與顯影門檻，下面是晶圓上的線
const glassMask = () => [[30, 14], [75, 14], [120, 17]].map(([c, w]) => box('dark', c - w / 2, 6, w, 7)).join('') + box('glass', 4, 3, 142, 3, 0, 0.8) + box([WARM, ''], 126.5, 6, 3, 7) + box([WARM, ''], 110.5, 6, 1.5, 7);
// EUV 光罩是反射式：多層膜把光反射回來，吸收層圖形在朝下的那一面；一道光打上去、再往下回到晶圓（4.7.0）
const euvMask = () => box('si', 4, 1, 142, 3, 0, 0.6) + [4, 6, 8].map((y, i) => box([i % 2 ? '#ffffff' : '#a5b4fc', '#6366f1'], 4, y, 142, 2, 0, 0.4)).join('') + [[30, 14], [75, 14], [120, 17]].map(([c, w]) => box('dark', c - w / 2, 10, w, 5)).join('') + box([WARM, ''], 126.5, 10, 3, 5) + box([WARM, ''], 110.5, 10, 1.5, 5)
  + line('M43 28L52.5 11', '#6d28d9', 2) + go(52.5, 11, 62, 28, '#6d28d9', 2);
const printing = (depth, widths, mask = glassMask) => mask()
  + line('M4 38H146', '#64748b', 1.2, '4 3') + line(Array.from({ length: 72 }, (_, i) => { const x = 4 + i * 2; const dip = Math.min(1, [30, 75, 120].reduce((m, c, k) => m + Math.exp(-(((x - c) / (k === 2 ? depth[2] : depth[1])) ** depth[3])), 0)); /* 三處相加：繞射後的光強度一定是平滑的，不會有尖角 */ return `${i ? 'L' : 'M'}${x} ${(24 + depth[0] * dip + depth[4]).toFixed(1)}`; }).join(''), '#075985', 2.2)
  + box('si', 4, 76, 142, 10) + [30, 75, 120].map((c, i) => box('res', c - widths[i] / 2, 62, widths[i], 14)).join('');
const maskErrorBig = () => printing([16, 11, 22, 2, 5], [16, 16, 34]) + line('M111 58v-3h18v3', '#64748b', 1, '2 2') + go(110, 69, 104, 69, WARM, 1.8) + go(130, 69, 136, 69, WARM, 1.8);
const highNaPrint = () => printing([22, 8.4, 9.4, 6, 7], [16, 16, 18], euvMask);

export const PICTORIALS = { railJam, backRails, scatterWire, barrierlessWire, maskErrorBig, highNaPrint, namesVsDensity, nodeChoice, nodeLaws, nodeShrink, cppScale, noThreeNm, dtcoPdk };
export { nodeShrink, cppScale, noThreeNm, dtcoPdk };
