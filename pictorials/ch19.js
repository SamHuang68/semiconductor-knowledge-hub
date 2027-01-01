// ch19 的段落實物示意圖繪製函式；共用配色與工具在 pictorials/shared.js。
// 章節頁經 section-diagrams.js 的 loadSectionDiagrams 只載入本章這一檔。
import {
  INK,
  INK_2,
  MUTED,
  LINE,
  TEAL,
  TEAL_L,
  TEAL_XL,
  BLUE,
  BLUE_L,
  AMBER,
  AMBER_L,
  RED,
  LIGHT,
  tools,
  waferTop,
  AL,
  VIOLET,
  GREEN,
  ORANGE_L,
  card,
  tick,
  xmark,
  seeded,
  fullDies,
  textW,
  BAD_S,
  barcode,
  mapWafer,
  dieAt,
  rot90,
  nozzle
} from './shared.js';
import { SLATE, WARM, box, shape, dot, line, go, bad, good, wafer } from './scenes.js';

// ch19 測試也是成本：同一片晶圓畫兩次，晶粒格與缺陷點座標完全相同（固定種子產生）。WAT 只量切割道上的測試鍵，缺陷點不落在測試鍵上；
// CP 每顆都測，含缺陷點的晶粒標成橘色（技術審查修正：缺陷點夠多，讓 CP 的壞晶粒比例明顯偏高；不標良率數字）
function watVsCp(spec, en, kit) {
  const { L, t, para } = tools(spec, en, kit);
  const y0 = 12, r = 84, cy = y0 + 30 + r, xs = [170, 470], n = 8;
  let svg = para(xs[0], y0 + 16, L('passAll'), 280, 12.5, GREEN, 'middle', 700).svg + para(xs[1], y0 + 16, L('cpPoor'), 280, 12.5, RED, 'middle', 700).svg;
  const dies = fullDies(0, 0, r, n);
  const rnd = seeded(20261104);
  const pts = Array.from({ length: 24 }, () => { const d = dies[Math.floor(rnd() * dies.length)]; return [d.x + 4 + rnd() * (d.s - 8), d.y + 4 + rnd() * (d.s - 8), d]; });
  const hit = new Set(pts.map(p => p[2]));
  xs.forEach((cx, k) => {
    svg += waferTop(cx, cy, r, k ? '#f1f5f9' : '#94a3b8');
    svg += dies.map(d => `<rect x="${cx + d.x + (k ? 1 : 2.2)}" y="${cy + d.y + (k ? 1 : 2.2)}" width="${d.s - (k ? 2 : 4.4)}" height="${d.s - (k ? 2 : 4.4)}" fill="${k ? (hit.has(d) ? ORANGE_L : TEAL_L) : '#ffffff'}" stroke="${k ? (hit.has(d) ? RED : TEAL) : LINE}" stroke-width=".8"/>`).join('');
    svg += pts.map(([x, y]) => `<circle cx="${cx + x}" cy="${cy + y}" r="2.3" fill="${INK}"/>`).join('');
  });
  // WAT 的測試鍵在切割道交叉處，全部合格
  const s = 2 * r / n;
  svg += [[2, 2], [6, 2], [4, 4], [2, 6], [6, 6]].map(([i, j]) => { const x = xs[0] - r + i * s, y = cy - r + j * s; return `<rect x="${x - 3.5}" y="${y - 3.5}" width="7" height="7" fill="${GREEN}"/>`; }).join('');
  let yy = cy + r + 22;
  const keys = para(xs[0] - 128, yy, L('fewKeys'), 250, 10.5, INK, 'start'), rand = para(xs[0] - 128, yy + keys.height + 4, L('random'), 250, 10.5, INK, 'start');
  svg += `<rect x="${xs[0] - 146}" y="${yy - 9}" width="7" height="7" fill="${GREEN}"/>` + keys.svg + `<circle cx="${xs[0] - 142.5}" cy="${yy + keys.height}" r="2.6" fill="${INK}"/>` + rand.svg;
  yy += keys.height + rand.height + 28;
  svg += `<path d="M16 ${yy - 18} H624" stroke="${LINE}"/>`;
  const h1 = para(xs[0], yy, en ? `${L('wat')}: ${L('health')}` : L('health'), 270, 11, INK, 'middle', 700), h2 = para(xs[1], yy, en ? `${L('cp')}: ${L('exam')}` : L('exam'), 270, 11, INK, 'middle', 700);
  const yb = yy + Math.max(h1.height, h2.height) + 10;
  svg += h1.svg + h2.svg + `<path d="M${xs[0]} ${yb - 6} V${yb} H${xs[1]} V${yb - 6}" fill="none" stroke="${TEAL}" stroke-width="1.4"/>` + t(320, yb + 18, L('both'), 12, TEAL, 'middle', 700);
  return { svg, height: yb + 26 };
}

// 晶圓圖轉錯方向（交給封裝、常見異常兩圖共用）：實體晶圓缺口朝下，晶粒畫真實的好壞；
// 晶圓圖是疊在上面的一張透明片，缺口轉到左側，只帶著「判為不良」的叉號。於是壞的沒被標、好的被打叉
const MAP_BADS = new Set(['4,1', '3,2', '4,2', '5,2', '1,4']);
const realWafer = (cx, cy, r, dies, bad) => waferTop(cx, cy, r, '#f1f5f9') + dies.map(d => box(bad.has(`${d.i},${d.j}`) ? 'hot' : 'die', cx + d.x + 0.9, cy + d.y + 0.9, d.s - 1.8, d.s - 1.8, 0, 0.8)).join('');
const turnedSheet = (cx, cy, r, dies, marks) => `<path d="M${cx - r} ${cy - 5}l7 5 -7 5A${r} ${r} 0 1 0 ${cx - r} ${cy - 5}Z" fill="${BLUE}" fill-opacity=".07" stroke="${BLUE}" stroke-width="1.5" stroke-dasharray="5 3"/><path d="M${cx - r - 1} ${cy - 5.5}l8 5.5 -8 5.5z" fill="${BLUE}"/>`
  + dies.filter(d => marks.has(`${d.i},${d.j}`)).map(d => xmark(cx + d.x + d.s / 2, cy + d.y + d.s / 2, d.s * 0.27, INK)).join('');

// ch19 晶圓圖交給封裝：A 電子晶圓圖與實體晶圓（晶粒全部同一種灰，看不出好壞）各有條碼與方向記號，一起送到封裝廠；
// 封裝廠裡先核對編號、再對方向，對齊後吸嘴只停在合格的位置上方。下方警示：晶圓圖轉了 90°，好壞排列刻意不對稱（技術審查修正）
function mapToPack(spec, en, kit) {
  const { L, t, para, breakAt, arrow } = tools(spec, en, kit);
  const n = 7, BADS = MAP_BADS;
  let svg = t(16, 28, L('after'), 13, INK, 'start', 800);
  const tr = para(16, 46, L('travel'), 200, 10.5, INK_2, 'start');
  svg += tr.svg;
  const cy = 64 + tr.height + 34, r = 34;
  // 電子資料：晶圓圖畫在一張資料卡上
  svg += `<path d="M20 ${cy - 44} H92 l12 12 V${cy + 44} H20 Z" fill="#ffffff" stroke="${BLUE}" stroke-width="1.2"/><path d="M92 ${cy - 44} v12 h12" fill="none" stroke="${BLUE}" stroke-width="1.2"/>`
    + mapWafer(62, cy + 2, r - 4, n, BADS, 'map') + barcode(70, cy - 40, 20, 9, BLUE);
  svg += mapWafer(166, cy + 2, r, n, BADS, 'gray') + barcode(182, cy - 40, 20, 9);
  const m1 = para(62, cy + 62, L('mapT'), 96, 10.5, BLUE, 'middle', 700), m2 = para(62, cy + 62 + m1.height, L('data'), 96, 10, BLUE);
  const ph = para(166, cy + 62, L('phys'), 100, 10.5, INK, 'middle', 700);
  svg += m1.svg + m2.svg + ph.svg;
  // 封裝廠
  const hx = 228, top1 = 12;
  svg += `<rect x="14" y="${cy - 50}" width="196" height="96" rx="8" fill="none" stroke="${BLUE_L}" stroke-width="1.4"/>` + arrow(211, cy + 2, hx + 8, cy + 2, MUTED, 1.6);
  let b = t(hx + 14, top1 + 22, L('house'), 12.5, INK, 'start', 800);
  // 核對一：編號相同
  const bx = hx + 14;
  b += barcode(bx, top1 + 38, 22, 10, BLUE) + `<path d="M${bx + 28} ${top1 + 41} h8 M${bx + 28} ${top1 + 45} h8" stroke="${INK_2}" stroke-width="1.4"/>` + barcode(bx + 42, top1 + 38, 22, 10) + tick(bx + 78, top1 + 44, 0.9);
  const c1 = para(bx, top1 + 68, en ? `${L('id1')} ${L('id2')}` : `${L('id1')}${L('id2')}`, 196, 10.5, INK, 'start', 600);
  b += c1.svg;
  // 核對二：方向記號對齊
  let yy = top1 + 68 + c1.height + 8;
  b += waferTop(bx + 11, yy + 10, 10, '#ffffff', BLUE) + `<path d="M${bx + 28} ${yy + 8} h8 M${bx + 28} ${yy + 12} h8" stroke="${INK_2}" stroke-width="1.4"/>` + waferTop(bx + 53, yy + 10, 10, '#f1f5f9', INK_2) + tick(bx + 78, yy + 10, 0.9);
  const c2 = para(bx, yy + 34, L('mark'), 196, 10.5, INK, 'start', 600);
  yy += 34 + c2.height;
  const c3 = para(bx, yy + 4, L('every'), 196, 10.5, TEAL, 'start', 700);
  b += c2.svg + c3.svg;
  // 對齊後挑晶粒：晶圓圖半透明疊在實體晶圓上，吸嘴只從合格的位置吸起一顆（原位留空），送去封裝；不良的留在晶圓上。畫法和下方出錯的那一列對照
  const ox = 478, oy = top1 + 92, orr = 44, mid = 524;
  const site = dieAt(ox, oy, orr, n, '5,3'), nx = 548;
  b += mapWafer(ox, oy, orr, n, BADS, 'gray') + mapWafer(ox, oy, orr, n, BADS, 'overlay') + box(['#ffffff', TEAL], site.x + 0.9, site.y + 0.9, site.s - 1.8, site.s - 1.8, 0, 1.6)
    + line(`M${(site.x + site.s + 1).toFixed(1)} ${oy}H${nx - 9}`, TEAL, 1.6, '3 2.5') + nozzle(nx, oy - 8, INK_2) + box('die', nx - 7, oy - 7, 14, 14, 0, 1.2) + go(nx + 11, oy, nx + 25, oy, TEAL, 1.8)
    + [0, 1, 2, 3].map(k => line(`M${nx + 35 + k * 8} ${oy + 12}v6`, INK_2, 2)).join('') + box('mold', nx + 28, oy - 11, 38, 23, 2) + box('die', nx + 40, oy - 6.5, 14, 14, 0, 1.2)
    + arrow(en ? 408 : 390, oy, ox - orr - 6, oy, MUTED, 1.4);
  const pk = para(mid, oy + orr + 20, L('pick'), 160, 10.5, INK, 'middle', 600), kg = breakAt(mid, oy + orr + 22 + pk.height, L('kgd'), '已知', 160, 10.5, TEAL, 'middle', 800);
  b += pk.svg + kg.svg;
  const bottom1 = Math.max(yy + 4 + c3.height, oy + orr + 22 + pk.height + kg.height, cy + 62 + m1.height + m2.height) + 8;
  svg += `<rect x="${hx}" y="${top1}" width="${624 - hx}" height="${bottom1 - top1}" rx="10" fill="none" stroke="${MUTED}" stroke-dasharray="6 4"/>` + b;
  // 下：如果對應錯了。晶圓圖順時針轉了 90°（缺口由下轉到左），疊在沒有轉的實體晶圓上；
  // 右側兩列是結果：沒被打叉的壞晶粒（橘）被吸起來封裝，被打叉的好晶粒（青）掉進廢料桶
  const wy0 = bottom1 + 16, wcy = wy0 + 98, wr = 52, wx = 230, dies = fullDies(0, 0, wr, n), RB = rot90(BADS, n);
  const cell = key => dies.find(d => `${d.i},${d.j}` === key), wrongPick = cell('5,2'), thrown = cell('5,4');
  let w = t(30, wy0 + 24, L('wrong'), 12.5, RED, 'start', 800) + t(30 + textW(L('wrong'), 12.5) + 14, wy0 + 24, L('onlyData'), 10.5, INK_2, 'start', 600);
  w += mapWafer(84, wcy, 40, n, BADS, 'map') + fullDies(84, wcy, 40, n).filter(d => BADS.has(`${d.i},${d.j}`)).map(d => xmark(d.x + d.s / 2, d.y + d.s / 2, 2.9, INK)).join('') + t(84, wcy + 64, L('mapT'), 10.5, BLUE, 'middle', 700);
  // 轉了四分之一圈：從下方的缺口轉到左側
  w += `<path d="M80 ${wcy + 47}A47 47 0 0 1 ${37.4} ${wcy + 8}" fill="none" stroke="${RED}" stroke-width="2"/><path d="M36.6 ${wcy + 1}l-3.6 9h8.6z" fill="${RED}"/>` + go(134, wcy, 158, wcy, RED, 2);
  w += realWafer(wx, wcy, wr, dies, BADS) + turnedSheet(wx, wcy, wr + 7, dies, RB);
  const out = (d, y) => { const x = wx + d.x, y0 = wcy + d.y; return `<rect x="${(x - 0.6).toFixed(1)}" y="${(y0 - 0.6).toFixed(1)}" width="${(d.s + 1.2).toFixed(1)}" height="${(d.s + 1.2).toFixed(1)}" fill="none" stroke="${RED}" stroke-width="2.2"/>`; };
  w += out(wrongPick) + out(thrown);
  const y1 = wcy - 24, y2 = wcy + 36, ax = 326;
  // 上列：吸嘴吸著壞晶粒，放進封裝
  let ends = nozzle(ax, y1 - 7, INK_2) + box('hot', ax - 7, y1 - 6, 14, 14, 0, 1.2) + go(ax + 16, y1 + 1, ax + 38, y1 + 1, RED, 1.8)
    + [0, 1, 2, 3].map(k => line(`M${ax + 52 + k * 9} ${y1 + 13}v6`, INK_2, 2)).join('') + box('mold', ax + 44, y1 - 10, 43, 23, 2) + box('hot', ax + 58.5, y1 - 5.5, 14, 14, 0, 1.2);
  // 下列：好晶粒被打叉，掉進廢料桶
  ends += box('die', ax - 7, y2 - 6, 14, 14, 0, 1.2) + xmark(ax, y2 + 1, 4, INK) + go(ax + 16, y2 + 1, ax + 38, y2 + 1, RED, 1.8)
    + box('die', ax + 58.5, y2 - 13, 14, 14, 0, 1.2) + xmark(ax + 65.5, y2 - 6, 4, INK) + shape('steel', `M${ax + 46} ${y2 - 4}H${ax + 85}L${ax + 80} ${y2 + 20}H${ax + 51}Z`) + line(`M${ax + 42} ${y2 - 4}H${ax + 89}M${ax + 59} ${y2 + 2}l1.4 13M${ax + 72} ${y2 + 2}l-1.4 13`, SLATE, 2);
  const tx = ax + 100, bd = para(0, 0, L('bad'), 186, 11.5, RED, 'start', 700), gd = para(0, 0, L('good'), 186, 11.5, RED, 'start', 700);
  ends += para(tx, y1 + 13 - bd.height / 2, L('bad'), 186, 11.5, RED, 'start', 700).svg + para(tx, y2 + 13 - gd.height / 2, L('good'), 186, 11.5, RED, 'start', 700).svg;
  const wb = wcy + 78, tie = (d, y) => `<path class="wide-only" d="M${(wx + d.x + d.s + 1).toFixed(1)} ${(wcy + d.y + d.s / 2).toFixed(1)} L${ax - 12} ${y}" stroke="${RED}" stroke-width="1.4" stroke-dasharray="3 2.5"/>`;
  svg += card(16, wy0, 608, wb - wy0, '#fff4ea', RED) + w + tie(wrongPick, y1 + 1) + tie(thrown, y2 + 1) + ends;
  return { svg, height: wb + 10 };
}

// ch19 常見異常：表格四列畫成四格，每格「異常 → 小圖 → 可能原因（小字）與結果（粗字）」，原因與結果逐字取自表格。
// 技術審查修正：針痕過深不畫焊墊下方的裂紋（本段沒寫）；打線的球落在同一個受損焊墊的針痕上；晶圓圖錯置沿用晶圓圖與吸嘴圖示
function probeProblems(spec, en, kit) {
  const { L, t, para, breakAt } = tools(spec, en, kit);
  let svg = t(16, 26, L('root'), 13, INK, 'start', 800);
  const cw = 146, gap = 8, y0 = 38;
  let ay = 0;
  const art = [
    // 接觸不良：針有壓到焊墊，但針尖與表面之間夾著碎屑；右上是因此被打叉的好晶粒（青）
    cx => `<rect x="${cx - 46}" y="${ay + 62}" width="92" height="10" fill="${TEAL_XL}" stroke="${TEAL}"/>` + box('al', cx - 34, ay + 51, 68, 11) + box('hot', cx - 34, ay + 47, 68, 4, 0, 0.8)
      + shape('dark', `M${cx - 50} ${ay + 5}L${cx - 43} ${ay - 2}L${cx - 6} ${ay + 26}Q${cx - 2} ${ay + 30} ${cx - 3} ${ay + 37}Q${cx - 6} ${ay + 42} ${cx - 10} ${ay + 37}L${cx - 13} ${ay + 31}Z`)
      + shape(['#d9b38c', '#7c2d12'], `M${cx - 16} ${ay + 33}l4 2 3 -2 3 4 4 -2 4 1 -1 4 3 3 -4 4H${cx - 14}l-4 -3 3 -4z`, 1) + [[-11, 41], [-4, 43], [0, 39]].map(([d, e]) => dot(['#fff4ea', '#7c2d12'], cx + d, ay + e, 1.4, 0.7)).join('') + [[-24, 45.6], [14, 45.4], [21, 46]].map(([d, e]) => dot(['#d9b38c', '#7c2d12'], cx + d, ay + e, 1.9, 0.8)).join('')
      + box('die', cx + 17, ay - 1, 26, 26, 0, 1) + xmark(cx + 30, ay + 12, 6.5, BAD_S),
    cx => `<rect x="${cx - 44}" y="${ay + 62}" width="88" height="10" fill="${TEAL_XL}" stroke="${TEAL}"/><path d="M${cx - 34} ${ay + 48} H${cx - 6} l3 3 l3 -3 h2 l3 4 l3 -4 h1 l3 12 l3 -12 h1 l3 3 l3 -3 H${cx + 34} V${ay + 62} H${cx - 34} Z" fill="${AL}" stroke="${INK_2}"/>`
      + `<ellipse cx="${cx + 13}" cy="${ay + 40}" rx="13" ry="8" fill="${AMBER_L}" stroke="${AMBER}"/><path d="M${cx + 13} ${ay + 32} C${cx + 14} ${ay + 14} ${cx + 30} ${ay + 6} ${cx + 44} ${ay + 4}" fill="none" stroke="${AMBER}" stroke-width="1.5"/>`
      + `<path d="M${cx - 40} ${ay + 4} L${cx - 12} ${ay + 44}" stroke="${MUTED}" stroke-width="1.6" stroke-dasharray="3 2" stroke-linecap="round"/>`,
    // 機台差異：同一片晶圓（輪廓、缺口、晶粒格都一樣）在兩台測，右邊那台多判了好幾顆不良
    cx => [[cx - 30, ['5,3']], [cx + 30, ['5,3', '1,4', '2,2', '3,5', '4,1', '5,5', '6,4']]].map(([x, list]) => `<rect x="${x - 20}" y="${ay - 2}" width="40" height="27" rx="3" fill="${LIGHT}" stroke="${INK_2}"/><rect x="${x - 14}" y="${ay + 3}" width="18" height="10" rx="1.5" fill="#ffffff" stroke="${INK_2}" stroke-width=".7"/>`
      + mapWafer(x, ay + 50, 22, 8, new Set(list), 'map')).join(''),
    // 晶圓圖錯置：同「交給封裝」的畫法，晶粒放大成四格一列。透明片的缺口在左，壞的（橘）沒被打叉，被吸走
    cx => { const mx = cx - 27, my = ay + 38, rr = 30, s = 12.6, grid = [];
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i % 3 || j % 3)) grid.push({ i, j, s, x: (i - 2) * s, y: (j - 2) * s });
      const real = new Set(['2,0', '2,1', '3,1']), px = mx + s, py = my - s, qx = cx + 40, qy = ay + 54;
      return realWafer(mx, my, rr, grid, real) + turnedSheet(mx, my, rr + 5, grid, rot90(real, 4)) + box(['#ffffff', RED], px + 0.9, py + 0.9, s - 1.8, s - 1.8, 0, 1.2)
        + go(px + s + 1, py + 8, qx - 10, qy + 5, RED, 1.6) + nozzle(qx, qy, INK_2) + box('hot', qx - 6.5, qy + 1, 13, 13, 0, 1.2)
        + barcode(cx + 26, ay + 1, 18, 8, BLUE) + barcode(cx + 26, ay + 13, 18, 8, INK_2, true) + xmark(cx + 53, ay + 11, 3.5, RED); }
  ];
  const parts = [0, 1, 2, 3].map(i => {
    const nm = para(0, 0, L(`n${i}`), cw - 16, 11, INK, 'middle', 700), cs = para(0, 0, L(`c${i}`), cw - 16, 10, INK_2), rs = para(0, 0, L(`r${i}`), cw - 16, 10.5, RED, 'middle', 700);
    return { nm, cs, rs };
  });
  const nmH = Math.max(...parts.map(p => p.nm.height)), csH = Math.max(...parts.map(p => p.cs.height));
  ay = y0 + 20 + nmH;
  const yc = ay + 72 + 18, ch = yc - y0 + csH + 6 + Math.max(...parts.map(p => p.rs.height)) - 6;
  parts.forEach(({ nm }, i) => {
    const x = 16 + i * (cw + gap), cx = x + cw / 2;
    svg += card(x, y0, cw, ch, '#ffffff', LINE) + para(cx, y0 + 20, L(`n${i}`), cw - 16, 11, INK, 'middle', 700).svg;
    svg += art[i](cx);
    svg += breakAt(cx, yc, L(`c${i}`), i === 2 ? '探針卡' : [], cw - 16, 10, INK_2, 'middle').svg + para(cx, yc + csH + 6, L(`r${i}`), cw - 16, 10.5, RED, 'middle', 700).svg;
  });
  return { svg, height: y0 + ch + 10 };
}

// 探針：由上往下收細的針身，針尖落在 (x, y)
const needleAt = (x, y, h, w = 14) => shape('dark', `M${x - w / 2} ${y - h}H${x + w / 2}L${x + 2} ${y - 5}Q${x} ${y} ${x - 2} ${y - 5}Z`);

// ch19 兩種晶圓測試：同一塊晶圓斜看兩次，差別只在探針落在哪裡。WAT 的幾根針落在切割道的測試鍵上，晶粒不測（灰色）；
// CP 的探針卡對準一顆晶粒的整圈焊墊，測過的晶粒逐顆標出好壞，還沒輪到的是灰色
function watOrCp(spec, en, kit) {
  const { L, t, para } = tools(spec, en, kit);
  const pw = 294, W = 214, D = 150, kx = 0.3, ky = 0.56, y0 = 12, oy = y0 + 172;
  const dw = 52, dd = 56, us = [7, 81, 155], vs = [6, 88];
  const rows = [0, 1, 2].map(k => [0, 1].map(i => para(0, 0, L(`v${i}${k}`), pw - 28, 13, INK, 'start', 700).height));
  const rowH = rows.map(r => Math.max(...r) + 24);
  const height = oy + 26 + rowH.reduce((a, b) => a + b, 0) + 14;
  let svg = '';
  [16, 330].forEach((x, i) => {
    const ox = x + (pw - W - D * kx) / 2;
    const at = (u, v) => [ox + u + v * kx, oy - v * ky];
    const tile = (u, v, w, d, m, sw = 1) => shape(m, `M${[[u, v], [u + w, v], [u + w, v + d], [u, v + d]].map(p => at(...p).map(n => n.toFixed(1)).join(' ')).join('L')}Z`, sw);
    svg += card(x, y0, pw, height - y0 - 12) + t(x + 14, y0 + 24, L(`t${i}`), 16, TEAL, 'start', 800);
    // 晶圓的一塊：上表面、前緣與右側的厚度
    const [rx, ry] = at(W, D);
    svg += box(['#aebdca', '#475569'], ox, oy, W, 8) + shape(['#94a3b8', '#475569'], `M${ox + W} ${oy}L${rx.toFixed(1)} ${ry.toFixed(1)}v8L${ox + W} ${oy + 8}Z`) + tile(0, 0, W, D, ['#dfe6ec', '#475569']);
    const state = i ? [['good', 'bad', 'good'], ['good', 'now', 'wait']] : [['wait', 'wait', 'wait'], ['wait', 'wait', 'wait']];
    [1, 0].forEach(r => us.forEach((u, k) => {
      const s = state[r][k], [cx, cy] = at(u + dw / 2, vs[r] + dd / 2);
      svg += tile(u, vs[r], dw, dd, { good: 'die', bad: 'hot', now: ['#ffffff', TEAL], wait: ['#f8fafc', '#94a3b8'] }[s], s === 'now' ? 2 : 1);
      if (s === 'good') svg += tick(cx, cy, 1.3);
      if (s === 'bad') svg += xmark(cx, cy, 5.5);
    }));
    if (i === 0) {
      // 測試鍵：切割道裡的四個焊墊與中間的待測結構；旁邊兩組是同一條切割道上的其他測試鍵
      const key = (u, on) => [0, 14, 42, 56].map(k => tile(u + k, 69, 10, 12, on ? 'cu' : ['#e5e7eb', '#94a3b8'], 0.9)).join('') + tile(u + 26, 70, 14, 10, on ? 'poly' : ['#eef2f6', '#94a3b8'], 0.9);
      svg += key(2, false) + key(146, false) + tile(70, 63, 74, 24, ['#fff7ed', '#c2410c'], 1.6) + key(74, true);
      [0, 14, 42, 56].forEach((k, n) => { const [px, py] = at(79 + k, 75); svg += line(`M${(x + pw / 2 - 21 + n * 14).toFixed(1)} ${y0 + 36}L${px.toFixed(1)} ${(py - 1).toFixed(1)}`, '#0f172a', 1.8); });
      svg += box('dark', x + pw / 2 - 34, y0 + 20, 68, 16, 3);
    } else {
      const u0 = us[1], pads = v => [0, 1, 2, 3, 4].map(k => [u0 + 4 + k * 9.4, v]);
      const back = pads(vs[1] + 47), front = pads(vs[1] + 4), cardY = y0 + 36;
      const pin = ([u, v], dx) => { const [px, py] = at(u + 3, v + 2.5); return line(`M${(px + dx).toFixed(1)} ${cardY}V${(py - 12).toFixed(1)}L${px.toFixed(1)} ${py.toFixed(1)}`, '#0f172a', 1.4); };
      svg += [...back, ...front].map(([u, v]) => tile(u, v, 6.5, 5, 'al', 0.8)).join('');
      svg += back.map(p => pin(p, 4)).join('') + front.map(p => pin(p, -4)).join('') + box('dark', x + pw / 2 - 62, y0 + 20, 124, 16, 3);
    }
    let y = oy + 26;
    [0, 1, 2].forEach(k => {
      svg += `<path d="M${x + 12} ${y} H${x + pw - 12}" stroke="${LINE}"/>` + t(x + 14, y + 15, L(`k${k}`), 11, INK_2, 'start', 600) + para(x + 14, y + 31, L(`v${i}${k}`), pw - 28, 13, INK, 'start', 700).svg;
      y += rowH[k];
    });
  });
  return { svg, height };
}

// ch19 WAT：晶圓上框出的一小段放大成切割道，道上排著正文舉例的四種測試鍵（不編號）；電晶體鍵四個焊墊各下一根探針，其餘兩墊兩針。
// 藍色名稱的電晶體鍵對應第一列參數，琥珀色名稱的其他測試鍵對應第二列（只按群組對應，不畫一對一連線）（技術審查修正）。
// 4.5.0：放大條占圖高約三分之二，閘極、蛇形電阻、上下極板與導通孔鏈看得清楚；偏移的三項各配一個小剖面
function watKeys(spec, en, kit) {
  const { L, t, para, breakAt, arrow } = tools(spec, en, kit);
  const wx = 60, wy = 58, wr = 46, zt = 124, lt = 154, lb = 266, zb = 288, lc = 200;
  const keys = para(134, 34, L('keys'), 470, 14, INK, 'start', 800);
  let svg = waferTop(wx, wy, wr, '#f1f5f9') + fullDies(wx, wy, wr, 6).map(d => `<rect x="${(d.x + 1.3).toFixed(1)}" y="${(d.y + 1.3).toFixed(1)}" width="${(d.s - 2.6).toFixed(1)}" height="${(d.s - 2.6).toFixed(1)}" fill="#e2e8f0" stroke="${MUTED}" stroke-width=".6"/>`).join('');
  svg += `<path class="wide-only" d="M${wx - 12} ${wy + 6} L16 ${zt} M${wx + 12} ${wy + 6} L624 ${zt}" fill="none" stroke="${AMBER}" stroke-dasharray="4 3"/><rect x="${wx - 12}" y="${wy - 6}" width="24" height="12" fill="none" stroke="${AMBER}" stroke-width="1.6"/>`
    + keys.svg + para(134, 38 + keys.height, L('notProduct'), 470, 11.5, INK_2, 'start').svg;
  svg += box(['#e2e8f0', MUTED], 16, zt, 608, lt - zt) + box(['#e2e8f0', MUTED], 16, lb, 608, zb - lb) + box(['#ffffff', LINE], 16, lt, 608, lb - lt);
  // 上排的「晶粒」標在左半段：手機切成左右兩段後，兩段都有名稱
  svg += t(236, zt + 19, L('dies'), 11.5, INK_2, 'middle', 700) + t(616, zb - 7, L('dies'), 11.5, INK_2, 'end', 700) + para(618, lc, L('scribe'), 44, 11, INK_2, 'end', 700).svg;
  const pad = (x, y) => box('al', x - 9, y - 9, 18, 18, 0, 1) + line(`M${x - 3} ${y + 1}h6`, MUTED, 2);
  // 金屬連線：粗灰線描邊
  const wire = d => line(d, '#6b7280', 5.6) + line(d, '#e5e7eb', 3.6);
  const needle = (x0, x, y) => line(`M${x0} ${zt - 6}L${x} ${y}`, INK, 1.8) + dot([INK, ''], x, y, 2.2);
  const kx = [92, 236, 378, 518];
  // 電晶體鍵：主動區中間橫跨閘極；源極、汲極、閘極與基板各接一個焊墊
  const k0 = kx[0], P = [[k0 - 46, lc - 22], [k0 + 46, lc - 22], [k0 - 46, lc + 22], [k0 + 46, lc + 22]];
  svg += wire(`M${k0} ${lc - 22}H${k0 - 46}`) + wire(`M${k0 - 16} ${lc + 6}V${lc + 22}H${k0 - 46}`) + wire(`M${k0 + 16} ${lc + 6}V${lc + 22}H${k0 + 46}`) + wire(`M${k0 + 24} ${lc - 22}H${k0 + 46}`)
    + box('dopN', k0 - 26, lc - 11, 52, 24) + box('poly', k0 - 4.5, lc - 28, 9, 48) + [-16, 16].map(d => box('w', k0 + d - 3, lc - 1, 6, 6, 0, 0.8)).join('') + box('w', k0 - 3, lc - 25, 6, 6, 0, 0.8) + box('dopP', k0 + 14, lc - 27, 11, 10)
    + P.map(p => pad(...p)).join('') + [[-66, 0], [66, 1], [-76, 2], [76, 3]].map(([d, i]) => needle(k0 + d, ...P[i])).join('');
  // 其他三種：兩個焊墊、兩根探針
  const two = (x, body) => wire(`M${x - 50} ${lc}H${x - 36}`) + wire(`M${x + 50} ${lc}H${x + 36}`) + body + pad(x - 50, lc) + pad(x + 50, lc) + needle(x - 62, x - 50, lc) + needle(x + 62, x + 50, lc);
  const snake = `M${kx[1] - 38} ${lc}h4v-24h9v48h9v-48h9v48h9v-48h9v48h9v-48h9v24h4`;
  svg += two(kx[1], line(snake, '#be185d', 5) + line(snake, '#fbcfe8', 3));
  svg += two(kx[2], box('poly', kx[2] - 34, lc - 26, 56, 46) + box('ox', kx[2] - 28, lc - 21, 56, 44) + box('al', kx[2] - 20, lc - 16, 54, 34));
  // 一長串的導通孔：上下兩層短導線以導通孔交替相接，折成三排
  const rowsV = [-22, 0, 22], seg = (x, y, up) => box(up ? 'al' : 'cu', x, y - 4, 16, 8, 1, 0.9);
  let chain = '';
  rowsV.forEach((dy, r) => { for (let k = 0; k < 6; k++) chain += seg(kx[3] - 36 + k * 11.2, lc + dy, k % 2 === 0); if (r < 2) chain += box('cu', kx[3] + (r ? -36 : 28), lc + dy - 4, 8, 30, 1, 0.9); });
  rowsV.forEach(dy => { for (let k = 0; k < 7; k++) chain += dot('w', kx[3] - 33.4 + k * 11.2, lc + dy, 2.1, 0.6); });
  svg += wire(`M${kx[3] - 50} ${lc}H${kx[3] - 43}V${lc - 22}H${kx[3] - 34}`) + wire(`M${kx[3] + 50} ${lc}H${kx[3] + 43}V${lc + 22}H${kx[3] + 32}`) + chain + pad(kx[3] - 50, lc) + pad(kx[3] + 50, lc) + needle(kx[3] - 62, kx[3] - 50, lc) + needle(kx[3] + 62, kx[3] + 50, lc);
  ['kTr', 'kR', 'kC', 'kVia'].forEach((k, i) => { svg += para(kx[i], lc + 54, L(k), 152, 12, i ? AMBER : BLUE, 'middle', 700).svg; });
  svg += t(k0, zt + 19, L('probes'), 12, INK, 'middle', 700) + `<path d="M${k0 + textW(L('probes'), 12) / 2 + 4} ${zt + 15} H${k0 + 57}" stroke="${INK_2}"/>`;
  // 下：參數 → 反映製程結果 → 出貨判定
  const y1 = zb + 14, cols = [[16, 204], [234, 220], [468, 156]];
  const pH = ['pTr', 'pRC'].map(k => para(0, 0, L(k), 176, 11, BLUE, 'start', 700).height);
  const q1 = para(246, y1 + 20, L('reflect'), 196, 11.5, TEAL, 'start', 800), iy = y1 + 18 + q1.height;
  const q2 = para(246, iy + 44, en ? `${L('shift1')} ${L('shift2')}` : `${L('shift1')}${L('shift2')}`, 200, 11, INK_2, 'start');
  const gateRow = y => breakAt(478, y, L('gate'), '通常', 140, 11, RED, 'start', 700), g1 = gateRow(0);
  const h = Math.max(28 + pH[0] + pH[1], iy + 44 + q2.height - y1, 58 + g1.height) + 2, py = y1 + (h - pH[0] - pH[1] - 10) / 2 + 11;
  const p1 = para(36, py, L('pTr'), 176, 11, BLUE, 'start', 700), p2 = para(36, py + 10 + pH[0], L('pRC'), 176, 11, AMBER, 'start', 700);
  svg += card(cols[0][0], y1, cols[0][1], h) + box([BLUE_L, BLUE], 24, py - 8.5, 8, 8) + box([AMBER_L, AMBER], 24, py + 1.5 + pH[0], 8, 8) + p1.svg + p2.svg;
  svg += arrow(221, y1 + h / 2, 232, y1 + h / 2, MUTED, 1.4) + card(cols[1][0], y1, cols[1][1], h, TEAL_XL, TEAL) + q1.svg + q2.svg;
  // 線寬（虛線是目標、實際偏窄）、膜厚（目標與實際）、摻雜濃度（點的疏密）
  const ic = [252, 318, 384], ib = iy + 26;
  svg += [0, 1, 2].map(k => box('si', ic[k], ib - 6, 46, 7)).join('') + box('poly', ic[0] + 17, ib - 22, 10, 16) + line(`M${ic[0] + 12} ${ib - 6}V${ib - 24}H${ic[0] + 33}V${ib - 6}`, INK_2, 1, '2 2')
    + box('ox', ic[1], ib - 15, 46, 9) + line(`M${ic[1]} ${ib - 22}H${ic[1] + 46}`, INK_2, 1, '2 2')
    + box('si', ic[2], ib - 22, 46, 23) + [[4, 5], [12, 5], [20, 5], [8, 11], [16, 11], [4, 17], [12, 17], [28, 6], [38, 11], [30, 17]].map(([a, b]) => dot([VIOLET, ''], ic[2] + 2 + a, ib - 22 + b, 1.7)).join('');
  const gy = y1 + (h - 46 - g1.height) / 2 + 16; // 第三格的圖與文字一起上下置中
  svg += arrow(455, y1 + h / 2, 466, y1 + h / 2, MUTED, 1.4) + card(cols[2][0], y1, cols[2][1], h, '#fff4ea', RED) + waferTop(494, gy, 16, '#f1f5f9') + fullDies(494, gy, 16, 5).map(d => box(['#e2e8f0', MUTED], d.x + 0.6, d.y + 0.6, d.s - 1.2, d.s - 1.2, 0, 0.5)).join('')
    + go(516, gy, 540, gy, RED, 1.8) + bad(554, gy, 10) + gateRow(gy + 32).svg;
  return { svg, height: y1 + h + 10 };
}

// ch19 晶圓測試、探針卡與 3D KGD 條例總覽：五張側剖面，探針疏密只做定性示意；
// 每格只放一個節距與一個針數（取自正文表格）；懸臂式的節距用正文原句標明是細節距產品的值；
// 內建自我測試畫成晶粒內的一塊電路區塊；不放 Cobra 等商用名稱。
// 4.5.0：針尖與焊墊放大；懸臂式改成從環氧樹脂環水平伸出、近乎平躺的長針（正文「水平傾斜鎢合金／鈹銅探針」），焊墊上留下拉長的針跡
// 4.7.0：每格改成左圖右字，兩欄三列；各格圖同一比例，微機電探針的間距直接比得出比垂直式密。第五種的說明另放一格，手機一格一列
function probeCards(spec, en, kit) {
  const { L, t, para, breakAt } = tools(spec, en, kit);
  const cols = [
    ['watCard', [['kelvin', INK, 600], ['pcm', TEAL, 600], ['pinsW', INK_2, 400]]],
    ['cantilever', [['scrub', INK, 600, '（'], ['wbPad', TEAL, 600, '（'], ['pitchC', INK, 700, ['細節距', '適用節距']], ['pinsC', INK_2, 400]]],
    ['vertName', [['buckled', INK, 600], ['flipBump', TEAL, 600], ['pitchV', INK, 700], ['pinsV', INK_2, 400]]],
    ['memsName', [['memsNeedle', INK, 600], ['ubump', TEAL, 600], ['pitchM', INK, 700], ['pinsM', INK_2, 400]]],
    ['preBond', [['bondPad', INK, 600], ['noProbe', RED, 700], ['sacrificial', AMBER, 600], ['bist', TEAL, 600]]]
  ];
  const name = k => k === 'vertName' && en ? `${L('vertName')} / ${L('pogo')}` : L(k);
  const text = k => k === 'noProbe' ? (en ? `${L('noProbe')}: ${L('prohibited')}` : `${L('prohibited')}${L('noProbe')}`) : L(k);
  const board = (x, w) => box('dark', x, 4, w, 11, 2);
  const probe = (d, sw = 2) => line(d, INK, sw);
  const chip = (x, w, y) => box('si', x, y, w, 118 - y) + box('die', x, y - 7, w, 7);
  // 前四格的畫布寬 180，第五格寬 283，高 122
  const art = [
    // 兩邊是晶粒，中間凹下的是切割道；每個測試鍵焊墊各接一對針（粗的通電流、細的量電壓）
    () => box('si', 0, 92, 180, 26) + box('die', 0, 80, 52, 12) + box('die', 128, 80, 52, 12) + box('ox', 52, 86, 76, 6) + box('cu', 58, 82, 26, 6) + box('cu', 96, 82, 26, 6) + line('M84 88.5h12', '#be185d', 3) + board(16, 148)
      + probe('M34 15L66 81', 2.8) + probe('M58 15L76 81', 1.3) + probe('M122 15L104 81', 1.3) + probe('M146 15L114 81', 2.8),
    // 環氧樹脂環夾住針身；針幾乎水平伸進來，只有針尖往下彎，落在晶粒周邊的焊墊
    () => chip(46, 88, 96) + box('al', 50, 82, 30, 7) + box('al', 100, 82, 30, 7) + [[1, 0], [-1, 180]].map(([d, o]) => shape(['#ffffff', '#6b7280'], `M${o + d * 55} 81.6l${d * 2} 4h${d * 16}l${d * 2} -4Z`, 1) + shape('al', `M${o + d * 75} 82l${d * 0.8} -4 ${d * 3} 1 ${d * 1} 3Z`, 1)).join('')
      + board(0, 62) + board(118, 62) + probe('M9 15V46L74 62L71 84', 2.4) + probe('M171 15V46L106 62L109 84', 2.4) + box('res', 3, 15, 32, 38, 2) + box('res', 145, 15, 32, 38, 2),
    () => chip(12, 156, 106) + board(6, 168) + [30, 60, 90, 120, 150].map(x => dot('al', x, 92, 7.4) + probe(`M${x} 15V28C${x + 11} 42 ${x + 11} 56 ${x} 68V84.6`, 2.2)).join('') + box('steel', 6, 24, 168, 5) + box('steel', 6, 66, 168, 5),
    () => chip(8, 164, 106) + board(4, 172) + box('steel', 4, 44, 172, 5) + Array.from({ length: 15 }, (_, i) => { const x = 20 + i * 10; return box('cu', x - 2.4, 93, 4.8, 6, 0, 0.7) + dot('al', x, 91.4, 2.7, 0.7) + probe(`M${x - 3} 15V46L${x} 88.6`, 1.3); }).join(''),
    // 銅墊與介電質齊平，不准下針；只有旁邊的犧牲測試墊可以扎；晶粒內有自我測試電路
    () => box('si', 20, 88, 243, 30) + box('ox', 20, 76, 243, 12) + Array.from({ length: 11 }, (_, i) => box('cu', 32 + i * 14, 76, 8, 9, 0, 0.8)).join('') + box('res', 206, 70, 42, 8) + box('die', 34, 94, 96, 18, 3) + line('M42 100h20v6h14v-6h18v6h26', TEAL, 1.6)
      + board(14, 255) + probe('M227 15V64', 1.2) + needleAt(227, 71, 40, 8) + needleAt(104, 58, 28, 8) + probe('M104 15V32', 1.2) + `<circle cx="104" cy="42" r="15" fill="none" stroke="${RED}" stroke-width="2.4"/><path d="M93.4 52.6L114.6 31.4" stroke="${RED}" stroke-width="2.4"/>`
  ];
  // 第五格的說明前面放與圖上構件同色的小圖示：銅墊、禁止下針、犧牲測試墊、內建自我測試
  const glyphs = [
    (x, y) => box('cu', x, y - 8, 8, 7, 0, 0.8),
    (x, y) => `<circle cx="${x + 4}" cy="${y - 4}" r="4.4" fill="none" stroke="${RED}" stroke-width="1.4"/><path d="M${x + 1} ${y - 1} L${x + 7} ${y - 7}" stroke="${RED}" stroke-width="1.4"/>`,
    (x, y) => box('res', x - 1, y - 7, 10, 5),
    (x, y) => box('die', x - 1, y - 8, 10, 7, 1)
  ];
  let svg = '', y = 12;
  const phone = []; // 手機照閱讀順序一格一列
  const cw = 299, k = 0.83, aw = 180 * k, tw = cw - aw - 24;
  const cells = [0, 1, 2, 3].map(i => {
    const rows = cols[i][1];
    let out = '', yy = 0;
    rows.forEach(([key, c, wt, cut]) => { const p = cut ? breakAt(0, yy, text(key), cut, tw, 11, c, 'start', wt) : para(0, yy, text(key), tw, 11, c, 'start', wt); out += p.svg; yy += p.height + 5; });
    return { out, h: yy - 5 };
  });
  [[0, 1], [2, 3]].forEach(group => {
    const ch = 28 + Math.max(122 * k, ...group.map(i => cells[i].h)) + 4;
    group.forEach((i, n) => {
      const x = 16 + n * (cw + 10), { out, h } = cells[i];
      svg += card(x, y, cw, ch) + t(x + 12, y + 20, name(cols[i][0]), 12.5, INK, 'start', 800) + `<g transform="translate(${x + 8} ${y + 26}) scale(${k})">${art[i]()}</g><g transform="translate(${(x + aw + 14).toFixed(1)} ${(y + 28 + Math.max(0, (122 * k - h) / 2) + 8).toFixed(1)})">${out}</g>`;
    });
    group.forEach((_, n) => { phone.push([15 + n * (cw + 10), y - 1, cw + 2, Math.ceil(ch) + 2].join(' ')); });
    y += Math.ceil(ch) + 10;
  });
  // 第五種：左格是圖，右格是圖上四個構件的說明
  const items = cols[4][1], hs = items.map(([key, c, wt]) => para(0, 0, text(key), cw - 44, 11.5, c, 'start', wt).height), ch = 28 + 122 * 0.98 + 2;
  let at = y + (ch - hs.reduce((a, b) => a + b, 0) - 3 * 12) / 2 + 11;
  svg += card(16, y, cw, ch) + t(28, y + 20, name(cols[4][0]), 12.5, INK, 'start', 800) + `<g transform="translate(26.8 ${y + 26}) scale(.98)">${art[4]()}</g>` + card(16 + cw + 10, y, cw, ch, LIGHT);
  items.forEach(([key, c, wt], n) => { svg += glyphs[n](341, at) + para(360, at, text(key), cw - 44, 11.5, c, 'start', wt).svg; at += hs[n] + 12; });
  phone.push(`15 ${y - 1} ${cw + 2} ${Math.ceil(ch) + 2}`, `${15 + cw + 10} ${y - 1} ${cw + 2} ${Math.ceil(ch) + 2}`);
  return { svg, height: y + ch + 12, phone: phone.join(';') };
}

// ch19 定量物理定律：上排三格各畫一條定律，中間那格（探針接觸）往下展開成三種下壓超程的剖面。
// 虛線是第一次接觸時的探針，實線是下壓後的探針，用針身彎曲表示下壓超程的大小；OD 是晶圓台上升的行程，不是針插進焊墊的深度。
// 技術審查修正：太大時焊墊沒被壓穿，裂在下方的 Low-k；不畫只有中文有的「壓扁微凸塊」與只在數學式裡的電阻值；
// 正文的 OD 數值出處待查（待決第 7 項），本圖不畫行程尺與數值。4.5.0：樹狀方框改成三格小圖，Low-k 不再用高介電質的紫色
function overdriveLaw(spec, en, kit) {
  const { L, t, para, arrow } = tools(spec, en, kit);
  let svg = t(16, 27, L('root'), 14, INK, 'start', 800);
  const y0 = 38, cw = 196, xs = [16, 222, 428], aH = 98;
  const heads = ['b0', 'b1', 'b2'].map(k => para(cw / 2, 0, L(k), cw - 12, 12, INK, 'middle', 700)), hh = Math.max(...heads.map(p => p.height));
  const leaves = ['l0', 'l1', 'l2'].map(k => para(cw / 2, 0, L(k), cw - 12, 11, INK_2)), lh = Math.max(...leaves.map(p => p.height));
  const ch = 10 + hh + aH + 18 + lh;
  const art = [
    // 開爾文四線：外側兩針送電流（粗），內側兩針接電壓表（細），電壓表幾乎不吸電流。電流繞一圈：左針下、結構內往右、右針回來，四個箭頭同一個方向
    () => box('ox', 14, 82, 168, 12) + box('w', 26, 76, 144, 8) + [34, 68, 128, 162].map(x => box('al', x - 7, 70, 14, 6, 0, 0.9)).join('')
      + line('M34 68V12H88M108 12H162V68', '#c2410c', 2.6) + line('M68 68V46H86M110 46H128V68', '#075985', 1.5) + line('M41 80H155', '#c2410c', 1.8, '5 3') + `<path d="M160 80l-8 -4v8z" fill="#c2410c"/><path d="M34 47l-5.5 -10h11zM162 31l-5.5 10h11z" fill="#c2410c"/>`
      + dot(['#ffffff', '#c2410c'], 98, 12, 10, 1.6) + go(106, 12, 91, 12, '#c2410c', 1.6) + dot(['#ffffff', '#075985'], 98, 46, 12, 1.6) + line('M91 51a9 9 0 0 1 14 0M98 52l5 -9', '#075985', 1.6),
    // Holm 接觸：電流擠過針尖刮破氧化層的一小點
    () => box('al', 14, 66, 168, 28) + box('hot', 14, 60, 168, 6) + shape('dark', 'M70 4H126L107 64Q98 76 89 64Z') + [[-34, 0], [-20, 6], [0, 8], [20, 6], [34, 0]].map(([d, e]) => line(`M${98 + d * 0.5} 10C${98 + d * 0.4} 40 ${98 + d * 0.12} 52 ${98 + d * 0.1} 66C${98 + d * 0.2} 76 ${98 + d} ${78 + e} ${98 + d * 1.6} ${82 + e}`, '#fdba74', 1.6)).join('')
      + go(150, 18, 150, 48, INK_2, 2) + go(46, 18, 46, 48, INK_2, 2),
    // 測試逃逸：篩網擋下大部分壞晶粒，漏掉的一顆掉進下方昂貴的模組，整組報廢
    () => [[24, 'die'], [50, 'hot'], [76, 'die'], [118, 'die'], [146, 'hot']].map(([x, m]) => box(m, x, m === 'hot' ? 30 : 6, 16, 12, 1)).join('') + line('M14 44H96M112 44H182', INK_2, 3, '7 5') + line('M14 38V50M182 38V50', INK_2, 2.4)
      + box('hot', 96, 50, 16, 12, 1) + go(104, 6, 104, 46, '#c2410c', 1.8) + box(['#fef3c7', '#92400e'], 20, 86, 156, 8) + [28, 62, 130].map(x => box('die', x, 72, 28, 14, 1)).join('') + line('M96 86V72H124V86', '#c2410c', 1.4, '3 2') + go(104, 63, 108, 80, '#c2410c', 1.8)
  ];
  const py = y0 + ch + 24;
  svg += `<path d="M${xs[1] + 12} ${y0 + ch} L24 ${py} M${xs[1] + cw - 12} ${y0 + ch} L616 ${py}" stroke="${AMBER}" stroke-dasharray="4 3"/>`;
  xs.forEach((x, i) => {
    svg += card(x, y0, cw, ch, '#ffffff', i === 1 ? AMBER : LINE) + `<g transform="translate(${x} ${y0 + 20})">${heads[i].svg}</g><g transform="translate(${x} ${y0 + 8 + hh})">${art[i]()}</g><g transform="translate(${x} ${y0 + 8 + hh + aH + 18})">${leaves[i].svg}</g>`;
  });
  // 下：同一根針、同一疊層，三種下壓超程。晶圓台上升 od，整個疊層一起往上；細虛線是第一次接觸時的焊墊表面
  // 晶圓台上升的箭頭畫在疊層左邊，三格都只留針尖與疊層，手機上下排時才比得出差別
  const w = 190, x0 = 24, top = py + 38, R = top + 120;
  let band = arrow(34, py + 30, 34, py + 12, AMBER, 1.8) + t(46, py + 26, L('od'), 12.5, AMBER, 'start', 800);
  const cells = [['odLow', 6, 1, 1], ['scrub', 16, 8, 7], ['odHigh', 28, 14, 11]];
  const lowW = textW(L('lowk'), 11);
  const cup = para(x0 + 2 * (w + 11) + 28, R + 56, L('cup'), w - 36, 11, RED, 'start', 700);
  const cellH = Math.max(R + 52 + cup.height, R + 70) - top;
  cells.forEach(([k, od, pen, scrub], i) => {
    const x = x0 + i * (w + 11), cx = x + w / 2, S = R - od, by = top + 38, bx = x + 20, tx = x + 96, ex = tx + scrub, ey = S + pen;
    const color = i === 1 ? GREEN : RED;
    band += card(x, top, w, cellH) + para(cx + (i === 1 ? 8 : 0), top + 20, L(k), w - 24, 12, color, 'middle', 700).svg + (i === 1 ? tick(cx + 8 - textW(L(k), 12) / 2 - 10, top + 16, 0.9) : '');
    band += `<path d="M${bx} ${by} L${tx} ${R}" stroke="${MUTED}" stroke-width="1.8" stroke-dasharray="3 2"/><path d="M${x + 4} ${R} H${x + w - 4}" stroke="${MUTED}" stroke-dasharray="2 2"/>`;
    band += box('si', x + 24, S + 54, w - 34, 14) + box('low', x + 24, S + 24, w - 34, 30) + box('al', x + 24, S + 4, w - 34, 20) + box('hot', x + 24, S, w - 34, 4, 0, 0.8);
    // 第一格上排讓給文字，下排孔隙照畫，標「多孔」的這一層才看得到孔
    band += Array.from({ length: 26 }, (_, n) => [x + 32 + (n % 13) * 12.6 + (n > 12 ? 5 : 0), S + 32 + (n > 12 ? 13 : 0)]).filter(([px, y]) => px < x + w - 14 && (i || y > S + 40 || px < x + w - 24 - lowW)).map(([px, y]) => dot(['#ffffff', '#5b7aa8'], px, y, 2.2, 0.8)).join('');
    if (pen > 3) band += shape(['#ffffff', INK_2], `M${tx - 3} ${S - 0.6}L${tx + 1} ${ey}H${ex + 2}L${ex + 5} ${S - 0.6}`, 0.8) + shape('al', `M${ex + 5} ${S}l2 -4.5 5 1 4 3.5Z`, 0.8);
    band += line(`M${bx} ${by}Q${bx + (tx - bx) * 0.62} ${(by + (R - by) * 0.68).toFixed(1)} ${ex} ${ey}`, INK, 3.4) + box('steel', x + 10, by - 10, 22, 12, 2);
    band += arrow(x + 13, R + 62, x + 13, S + 40, AMBER, 1.8);
    if (i === 0) {
      // 針尖沒碰到鋁：放大看，氧化層完整隔在中間
      const lx = x + 146, ly = top + 64;
      band += line(`M${ex + 2} ${ey - 5}L${lx - 23} ${ly + 10}`, RED, 1.2) + dot(['#ffffff', RED], lx, ly, 25, 1.6) + shape('al', `M${lx - 22.6} ${ly + 11}H${lx + 22.6}A25 25 0 0 1 ${lx - 22.6} ${ly + 11}Z`, 0.8) + shape('hot', `M${lx - 24.4} ${ly + 4}H${lx + 24.4}L${lx + 22.6} ${ly + 11}H${lx - 22.6}Z`, 0.8)
        + shape('dark', `M${lx - 17} ${ly - 17}L${lx - 9} ${ly - 22}L${lx + 5} ${ly}Q${lx + 3} ${ly + 5} ${lx - 2} ${ly + 2}Z`, 0.8) + para(lx, top + 35, L('falseFail'), 86, 11, RED, 'middle', 700).svg;
    }
    if (i === 2) band += line(`M${ex} ${S + 24}l-8 8 2 8 -10 9M${ex} ${S + 24}l1 12 -4 7 3 9M${ex + 1} ${S + 24}l10 8 -1 7 9 9M${ex + 1} ${S + 24}l18 4 7 8M${ex} ${S + 24}l-18 4 -8 6`, '#c2410c', 2);
  });
  const S0 = R - 6, fx = x0 + w - 14;
  band += t(fx, S0 - 5, L('oxide'), 11, BAD_S, 'end', 700) + t(fx, S0 + 18, L('pad'), 11, INK, 'end', 700) + t(fx, S0 + 36, L('lowk'), 11, BLUE, 'end', 700) + cup.svg;
  const bottom = top + cellH + 10;
  svg += card(16, py, 608, bottom - py, '#ffffff', AMBER) + band;
  return { svg, height: bottom + 12 };
}

// ── 現場異常：左邊是針測當下的狀況，右邊是它造成的後果 ──
const PAD_STACK = (pores = true) => box('si', 8, 76, 134, 10) + box('low', 8, 48, 134, 28) + (pores ? Array.from({ length: 30 }, (_, i) => dot(['#ffffff', '#5b7aa8'], 15 + (i % 10) * 13 + (i > 9 && i < 20 ? 6 : 0), 54 + Math.floor(i / 10) * 8, 2, 0.8)).join('') : '');
// 針尖沾黏氧化鋁碎屑，和鋁墊之間隔了一層：針身裡的電流到碎屑前就停住，只有細細一絲漏得過去
const probeDebris = () => box('si', 8, 76, 134, 10) + box('al', 26, 62, 98, 14) + [[34, 60, 3], [112, 59, 3.4], [102, 61, 2]].map(([x, y, r]) => dot(['#d9b38c', '#7c2d12'], x, y, r, 0.9)).join('')
  + shape('dark', 'M61 4H89L80 46Q75 54 70 46Z') + shape(['#d9b38c', '#7c2d12'], 'M66 32l5 5 -1 6 4 5 6 -2 1 -7 5 -4 5 7 -2 6 4 5 -5 7 -9 2 -9 -1 -8 1 -5 -6 3 -6 -3 -6 5 -4z') + [[70, 52], [78, 56], [85, 50], [66, 49]].map(([x, y]) => dot(['#fff4ea', '#7c2d12'], x, y, 1.6, 0.7)).join('')
  + line('M66 8C68 20 69 26 70 31M75 8V32M84 8C82 20 81 26 80 30', '#fdba74', 2.2) + line('M75 36V72', WARM, 1.3, '3 2');
// 健康的晶粒（內部線路完整）被判成壞的；晶圓圖上同一個測試位置固定出現叉號
const goodDieRejected = () => wafer(43, 45, 38, 7) + [[1, 3], [3, 1], [3, 3], [5, 3], [3, 5]].map(([i, j]) => { const s = 76 / 7, x = 5 + (i + 0.5) * s, y = 7 + (j + 0.5) * s; return line(`M${x - 3} ${y - 3}l6 6m0 -6l-6 6`, WARM, 2); }).join('')
  + box('die', 92, 22, 46, 46, 2, 1.6) + line('M98 32h14v10h-14zM118 28h14M118 34h14M98 50h10v12M114 48h18v14h-18z', '#0f766e', 1.4) + line('M59 40L92 24M59 50L92 66', SLATE, 1, '3 2') + bad(134, 24, 11);
// 下壓太多：針身彎了，針尖把鋁墊頂到只剩薄薄一層
const probeTooDeep = () => PAD_STACK() + shape('al', 'M22 48V32H59q4 -8 8 -3l3 12q5 5 10 0l3 -12q4 -5 8 3H128V48Z') + shape('dark', 'M72 41Q75 45 78 41C79 32 95 22 88 6H72C78 20 72 32 72 41Z') + box('steel', 62, 3, 36, 8, 2) + go(116, 4, 116, 26, WARM, 3) + go(34, 4, 34, 26, WARM, 3);
// 同一個剖面：焊墊被刮穿，下方多孔的低介電質裂成蛛網狀
const padCrater = () => PAD_STACK(false) + [15, 28, 41, 109, 122, 135].flatMap(x => [54, 62, 70].map(y => dot(['#ffffff', '#5b7aa8'], x + (y === 62 && x < 135 ? 4 : 0), y, 2, 0.8))).join('')
  + shape('al', 'M22 48V32H56q5 -10 10 -4l5 20Z') + shape('al', 'M128 48V32H94q-5 -10 -10 -4l-5 20Z') + shape(['#fff4ea', WARM], 'M69 48h12l5 11 -11 7 -11 -7z') + line('M64 59l-13 4 -9 -3M86 59l12 5 11 -4M75 66l-3 9M68 62l-13 12M82 62l14 12M55 62l-3 12M94 62l5 13M60 52l-14 -1M90 52l14 -1', WARM, 1.8)
  + shape('dark', 'M66 4H84L77 18Q75 22 73 18Z') + go(96, 22, 96, 6, SLATE, 1.6);
// 一張探針卡同時扎好幾顆晶粒，電流都從同一條電源來
const probeManyDies = () => box('dark', 10, 20, 130, 10, 2) + line('M75 4V20', WARM, 5) + line('M22 25H128', '#fdba74', 2.4) + [0, 1, 2, 3].map(i => { const x = 13 + i * 32; return box('die', x, 62, 28, 14, 1) + [4, 14, 24].map(d => line(`M${x + d} 30V61`, INK, 1.4)).join('') + go(x + 9, 34, x + 9, 56, WARM, 2); }).join('') + box('si', 8, 76, 134, 8);
// 電源往下塌（虛線是該有的準位），時脈邊緣跟著晚到，好晶粒因此被判不及格
const supplySag = () => line('M10 16H140', SLATE, 1.2, '4 3') + line('M10 16H40C48 16 50 34 62 34S84 30 94 24S112 16 140 16', WARM, 2.6) + line('M10 60V46H34V60H58V46H82V60H106V46H130V60H140', SLATE, 1.2, '3 2.5') + line('M10 60V46H34V60H66V46H90V60H118V46H140', WARM, 2.2) + go(58, 53, 66, 53, WARM, 1.4)
  + [0, 1, 2, 3].map(i => box('die', 20 + i * 30, 70, 20, 14, 1) + line(`M${26 + i * 30} 73l8 8m0 -8l-8 8`, WARM, 2)).join('');

export const PICTORIALS = { watVsCp, mapToPack, probeProblems, watOrCp, probeCards, watKeys, overdriveLaw, probeDebris, goodDieRejected, probeTooDeep, padCrater, probeManyDies, supplySag };
export { watVsCp, mapToPack, probeProblems, watOrCp, probeCards, watKeys, overdriveLaw };
