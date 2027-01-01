// ch03 的段落實物示意圖繪製函式（自 pictorials.js 依章拆出，函式內容未改）；共用配色與工具在 pictorials/shared.js。
// 章節頁經 section-diagrams.js 的 loadSectionDiagrams 只載入本章這一檔。
import { box, shape, dot, oval, line, go, good, ring, wafer, disc, stack, balls, WARM, SLATE, VIOLET, TEAL as GO } from './scenes.js';
import {
  INK,
  INK_2,
  MUTED,
  LINE,
  TEAL,
  TEAL_XL,
  BLUE,
  BLUE_L,
  RED,
  SI,
  LIGHT,
  tools,
  waferTop,
  latticeIn,
  card,
  textW,
  midY,
  lawColumns
} from './shared.js';


// ch03 從沙子到高純度多晶矽：上排是四個純化步驟的設備剖面，下排是多晶與單晶的原子排列（一段一張圖，取代原本的流程方框）
// 技術審查修正：A 的電弧爐不畫氧氣；B 的氯化氫從下方進、含氯化合物從上方出；C 的雜質從塔頂與塔底兩處排出；D 是受熱表面上越積越厚的矽
// 4.5.0：卡片底色一律白色，顏色只留給材料（矽灰、熔融與受熱橘、雜質紅、產物青）；設備放大；純度標籤移到文字欄，不壓到原子圖
function sandToPoly(spec, en, kit) {
  const { L, t, para, breakAt, arrow, mark } = tools(spec, en, kit);
  let svg = '';
  const steps = [['metallurgical', 'metallurgicalNote'], ['hcl', 'hclNote'], ['distill', 'distillNote'], ['decompose', 'decomposeNote']];
  const w = 136, gap = (608 - 4 * w) / 3, art = 100, top = 16;
  const texts = steps.map(([a, b]) => [para(0, 0, L(a), w - 12, 12, INK, 'middle', 700).height, para(0, 0, L(b), w - 12, 11).height]);
  const headH = Math.max(...texts.map(([a]) => a)), noteH = Math.max(texts[0][1] + 28, ...texts.slice(1).map(([, b]) => b));
  const rowH = Math.ceil(art + 20 + headH + noteH + 4);
  const icons = [
    // A 電弧爐：三根石墨電極伸進爐料，石英砂（白）與碳（黑）浮在熔融的矽上，電極尖端放電
    (cx, y) => shape(['#e2e8f0', INK_2], `M${cx - 50} ${y + 42}h8l8 42h68l8 -42h8l-10 52h-80z`) + shape('hot', `M${cx - 39.5} ${y + 58}h79l-5 26h-69z`)
      + [-32, -21, -10, 1, 12, 23, 33].map((d, i) => dot(i % 2 ? 'dark' : ['#ffffff', INK_2], cx + d, y + 53 + (i % 3) * 2, 4.2, 1)).join('')
      + [-24, 0, 24].map(d => box('dark', cx + d - 5, y + 2, 10, 44) + line(`M${cx + d} ${y + 47}l-4 6h6l-4 8`, RED, 1.8)).join(''),
    // B 反應器：下方通入氯化氫，矽塊被氣體托起反應，含氯化合物的氣體從上方離開
    (cx, y) => box(['#ffffff', INK_2], cx - 26, y + 14, 52, 74, 8, 1.6) + line(`M${cx - 26} ${y + 78}h52`, INK_2, 1.4, '3 3')
      + [[-15, 70], [-2, 71], [12, 69], [-8, 60], [6, 59], [18, 59], [-18, 58], [1, 49]].map(([dx, dy]) => shape('si', `M${cx + dx - 5} ${y + dy + 3}l2 -7 6 -1 3 5 -3 5z`, 1)).join('')
      + [[-12, 45], [12, 40], [-3, 34], [8, 26], [-13, 25]].map(([dx, dy]) => dot(['#ffffff', BLUE], cx + dx, y + dy, 2.8, 1.3)).join('')
      + go(cx - 50, y + 83, cx - 27, y + 83, BLUE, 2) + go(cx + 14, y + 14, cx + 38, y + 3, BLUE, 2),
    // C 蒸餾塔：左側進料，層板上氣液反覆交換；雜質從塔頂與塔底排出（紅點），純化後的部分從中段取出
    (cx, y) => box(['#ffffff', INK_2], cx - 16, y + 3, 32, 88, 9, 1.6) + [16, 28, 40, 52, 64, 76].map((d, i) => line(i % 2 ? `M${cx - 16} ${y + d}h23` : `M${cx + 16} ${y + d}h-23`, INK_2, 1.4)).join('')
      + [22, 34, 58, 70].map((d, i) => dot(['#ffffff', BLUE], cx + (i % 2 ? 6 : -6), y + d, 2.2, 1.1)).join('')
      + go(cx - 48, y + 46, cx - 17, y + 46, BLUE, 2) + go(cx + 16, y + 46, cx + 48, y + 46, TEAL, 2.2) + go(cx + 16, y + 11, cx + 40, y + 11, RED, 1.8) + go(cx + 16, y + 84, cx + 40, y + 84, RED, 1.8)
      + [[45, 8], [50, 13], [45, 81], [50, 86]].map(([dx, dy]) => dot([RED, RED], cx + dx, y + dy, 2, 0)).join(''),
    // D 高溫分解：鐘罩裡的倒 U 形矽棒通電受熱（中心橘線），外層的矽越積越厚
    (cx, y) => shape(['#ffffff', INK_2], `M${cx - 42} ${y + 86}V${y + 38}a42 36 0 0 1 84 0V${y + 86}z`, 1.6) + box(['#cbd5e1', INK_2], cx - 48, y + 86, 96, 7, 2)
      + [[19, INK_2], [16.6, SI], [8, '#e8eef3'], [3, '#f97316']].map(([sw, c]) => `<path d="M${cx - 18} ${y + 86}V${y + 28}H${cx + 18}V${y + 86}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round"/>`).join('')
      + [-36, 36].map(d => line(`M${cx + d} ${y + 74}q-4 -6 0 -12t0 -12`, RED, 1.6)).join('') + line(`M${cx} ${y + 74}q-4 -6 0 -12t0 -12`, RED, 1.6)
  ];
  steps.forEach(([a, b], i) => {
    const x = 16 + i * (w + gap), mid = x + w / 2;
    svg += card(x, top, w, rowH, '#ffffff', LINE) + icons[i](mid, top + 8);
    const head = para(mid, top + art + 20, L(a), w - 12, 12, INK, 'middle', 700), note = para(mid, top + art + 20 + headH, L(b), w - 12, 11);
    svg += head.svg + note.svg + mark(x + 2, top + 2, 'ABCD'[i]);
    if (i === 0) {
      const pw = textW(L('mgPurity'), 11) + 18, py = top + art + 14 + headH + texts[0][1];
      svg += `<rect x="${mid - pw / 2}" y="${py}" width="${pw}" height="19" rx="9.5" fill="${TEAL}"/>` + t(mid, py + 13.5, L('mgPurity'), 11, '#ffffff', 'middle', 700);
    }
    // 手機在 B、C 之間換列，那支箭頭只留在橫排
    if (i < 3) { const a = arrow(x + w + 2, top + 58, x + w + gap - 2, top + 58, TEAL, 1.8); svg += i === 1 ? `<g class="wide-only">${a}</g>` : a; }
  });
  // 下排：右邊是電子級多晶矽（接在高溫分解之後），左邊是長晶後的單晶矽；左圖右文，兩格同高
  const y0 = top + rowH + 30, pw = 294, lw = 150, tw = pw - lw - 36;
  const poly = [['poly', 12, RED, 700], ['grains', 11, INK_2, 400]], single = [['single', 12, TEAL, 700], ['aligned', 11, INK_2, 400], ['waferSingle', 11, INK_2, 400]];
  // 原子圖至少和右欄文字一樣高
  const colH = list => list.reduce((sum, [key, size, , weight]) => sum + para(0, 0, L(key), tw, size, INK, 'start', weight).height + 4, 0);
  const lh = Math.max(120, colH(single), colH(poly) + 47);
  const headOf = (title, note) => para(0, 0, L(title), pw - 28, 12.5, INK, 'middle', 700).height + para(0, 0, L(note), pw - 24, 11).height;
  const hh = Math.max(headOf('eg', 'egNote'), headOf('growth', 'growthNote')), ph = hh + lh + 30;
  svg += arrow(16 + 3 * (w + gap) + w / 2, top + rowH + 2, 16 + 3 * (w + gap) + w / 2, y0 - 2, TEAL, 1.8);
  const panel = (x, letter, title, note, grains, labels, badge) => {
    const head = para(x + pw / 2, y0 + 20, L(title), pw - 28, 12.5, INK, 'middle', 700), sub = para(x + pw / 2, y0 + 20 + head.height, L(note), pw - 24, 11);
    const bx = x + 14, by = y0 + hh + 16, tx = bx + lw + 12;
    let out = card(x, y0, pw, ph, '#ffffff', LINE) + head.svg + sub.svg + `<rect x="${bx}" y="${by}" width="${lw}" height="${lh}" fill="#eef2f6" stroke="${INK_2}"/>`;
    for (const [poly, angle] of grains) {
      const abs = poly.map(([px, py]) => [bx + px * lw, by + py * lh]);
      out += latticeIn(abs, angle, 11.3, INK_2).replaceAll('r="1.7"', 'r="2.7"');
      if (grains.length > 1) out += `<path d="M${abs.map(p => p.join(' ')).join(' L')} Z" fill="none" stroke="${RED}" stroke-width="1.6"/>`;
    }
    let ly = by + 11;
    if (badge.length) {
      const bw = Math.max(...badge.map(b => textW(b, 11))) + 14;
      out += `<rect x="${tx - 2}" y="${by}" width="${Math.min(bw, tw + 8)}" height="${8 + badge.length * 15}" rx="8" fill="${TEAL}"/>` + badge.map((b, i) => t(tx - 2 + Math.min(bw, tw + 8) / 2, by + 15 + i * 15, b, 11, '#ffffff', 'middle', 700)).join('');
      ly = by + 28 + badge.length * 15;
    }
    labels.forEach(([key, size, fill, weight]) => { const p = breakAt(tx, ly, L(key), key === 'grains' ? '的小晶粒' : [], tw, size, fill, 'start', weight); out += p.svg; ly += p.height + 4; });
    return out + mark(x + 2, y0 + 2, letter);
  };
  svg += panel(330, 'E', 'eg', 'egNote', [
    [[[0, 0], [0.38, 0], [0.32, 0.48], [0, 0.56]], 0], [[[0.38, 0], [1, 0], [1, 0.4], [0.62, 0.54], [0.32, 0.48]], 0.6],
    [[[0, 0.56], [0.32, 0.48], [0.42, 1], [0, 1]], -0.45], [[[0.32, 0.48], [0.62, 0.54], [0.72, 1], [0.42, 1]], 1.05], [[[0.62, 0.54], [1, 0.4], [1, 1], [0.72, 1]], 0.25]
  ], poly, [L('purity'), en ? `(${L('nines')})` : `（${L('nines')}）`]);
  svg += panel(16, 'F', 'growth', 'growthNote', [[[[0, 0], [1, 0], [1, 1], [0, 1]], 0]], single, []);
  svg += `<g class="wide-only">${arrow(328, y0 + hh + 16 + lh / 2, 312, y0 + hh + 16 + lh / 2, TEAL, 1.8)}</g>`;
  return { svg, height: Math.ceil(y0 + ph + 10) };
}

// ch03 從晶棒到晶圓：六格小圖，標籤沿用原本流程方框；折成兩列，第二列由右往左
// 4.7.0：每格 155 寬、格距拉開，手機三列 A>B、C>D、E>F
function ingotToWafer(spec, en, kit) {
  const { L, t, para, breakAt, arrow, mark, dim } = tools(spec, en, kit);
  const w = 155, gap = (608 - 3 * w) / 2;
  const art = [
    // 晶棒整形：切掉頭尾（虛線）、側面刻出晶格方向記號
    (x, y) => `<path d="M${x + 30} ${y + 30} l14 -6 v40 l-14 -6 z" fill="#e2e8f0" stroke="${MUTED}" stroke-dasharray="3 2"/><path d="M${x + 156} ${y + 30} l-14 -6 v40 l14 -6 z" fill="#e2e8f0" stroke="${MUTED}" stroke-dasharray="3 2"/>`
      + `<rect x="${x + 44}" y="${y + 24}" width="98" height="40" fill="${SI}" stroke="${INK_2}"/><ellipse cx="${x + 44}" cy="${y + 44}" rx="6" ry="20" fill="#cbd5e1" stroke="${INK_2}"/>`
      + `<path d="M${x + 52} ${y + 27} H${x + 136}" stroke="${BLUE}" stroke-width="2.2"/><path d="M${x + 44} ${y + 14} v60 M${x + 142} ${y + 14} v60" stroke="${RED}" stroke-width="1.2" stroke-dasharray="4 3"/>`,
    // 切片：整根晶棒往下壓進一整片平行的切割線；每條切縫都從底邊往上開、深度相同，切割線（端面看是黑點）在切縫頂端，上面還連在一起
    (x, y) => { const n = 11, a = x + 38, st = 10, top = y + 30, end = y + 74, cut = y + 50;
      return `<path d="M${a - 8} ${top}H${a + n * st + 6}V${end}${Array.from({ length: n }, (_, i) => n - 1 - i).map(i => `H${a + i * st + 6.6}V${cut}a1.6 1.6 0 0 0 -3.2 0V${end}`).join('')}H${a - 8}z" fill="${SI}" stroke="${INK_2}" stroke-linejoin="round"/>`
        + Array.from({ length: n }, (_, i) => dot(['#0f172a', ''], a + i * st + 5, cut - 0.4, 2.3)).join('') + go(x + 93, y + 4, x + 93, y + 25, TEAL, 3); },
    // 研磨與倒角：表面磨平，直角邊緣磨成圓弧
    (x, y) => `<path d="M${x + 24} ${y + 32} H${x + 146} a12 12 0 0 1 0 24 H${x + 24} l4 -6 -4 -6 4 -6 -4 -6 z" fill="${SI}" stroke="${INK_2}"/><path d="M${x + 146} ${y + 32} h12 v24 h-12" fill="none" stroke="${RED}" stroke-dasharray="3 2"/>`
      + [60, 100].map(dx => `<path d="M${x + dx} ${y + 14} v12 M${x + dx - 4} ${y + 22} l4 4 4 -4 M${x + dx} ${y + 74} v-12 M${x + dx - 4} ${y + 66} l4 -4 4 4" fill="none" stroke="${TEAL}" stroke-width="1.3"/>`).join(''),
    // 蝕刻：左半是留下的表面損傷層（鋸齒），右半已被化學液去除
    (x, y) => `<path d="M${x + 24} ${y + 64} V${y + 40} ${Array.from({ length: 8 }, (_, i) => `L${x + 30 + i * 8} ${y + (i % 2 ? 40 : 33)}`).join(' ')} L${x + 92} ${y + 40} H${x + 162} V${y + 64} z" fill="${SI}" stroke="${INK_2}"/>`
      + [52, 70, 88].map(dx => `<path d="M${x + dx} ${y + 12} c-4 6 -4 9 0 9 s4 -3 0 -9" fill="${BLUE_L}" stroke="${BLUE}"/>`).join('')
      + `<path d="M${x + 92} ${y + 40} H${x + 162}" stroke="${TEAL}" stroke-width="2"/>`,
    // 拋光：墊子壓在晶圓上旋轉、往左磨；磨過的右邊像鏡子一樣平滑、反光，左邊還沒磨到
    (x, y) => `<path d="M${x + 24} ${y + 78}V${y + 53}${Array.from({ length: 6 }, (_, i) => `q3 ${i % 2 ? 2.4 : -2.4} 6 0`).join('')}H${x + 162}V${y + 78}z" fill="${SI}" stroke="${INK_2}" stroke-linejoin="round"/>`
      + box('steel', x + 58, y + 34, 52, 10, 2) + box(['#cbd5e1', SLATE], x + 60, y + 44, 48, 8, 1) + line(`M${x + 84} ${y + 34}V${y + 12}`, SLATE, 5)
      + line(`M${x + 72} ${y + 17}a14 6 0 1 0 24 0`, TEAL, 2) + `<path d="M${x + 98} ${y + 12}l1.6 8 -7.4 -2.6z" fill="${TEAL}"/>` + go(x + 54, y + 39, x + 32, y + 39, TEAL, 2.2)
      + line(`M${x + 111} ${y + 53}H${x + 162}`, TEAL, 2.8) + line(`M${x + 118} ${y + 72}l11 -11M${x + 128} ${y + 73}l12 -12M${x + 143} ${y + 72}l11 -11`, '#ffffff', 2.8),
    // 清洗與檢驗：放大鏡檢查，合格打勾
    (x, y) => waferTop(x + 72, y + 44, 30, '#e2e8f0', INK_2) + `<circle cx="${x + 92}" cy="${y + 36}" r="15" fill="#ffffff" fill-opacity=".6" stroke="${TEAL}" stroke-width="2"/><path d="M${x + 103} ${y + 47} l14 14" stroke="${TEAL}" stroke-width="3" stroke-linecap="round"/>`
      + `<circle cx="${x + 138}" cy="${y + 22}" r="11" fill="${TEAL}"/><path d="M${x + 133} ${y + 22} l4 4 7 -8" fill="none" stroke="#ffffff" stroke-width="2"/>`
  ];
  const keys = [['shape', 'shapeNote'], ['slice', 'sliceNote'], ['lap', 'lapNote'], ['etch', 'etchNote'], ['polish', 'polishNote'], ['clean', 'cleanNote']];
  const textH = keys.map(([a, b]) => para(0, 0, L(a), w - 16, 12, INK, 'middle', 700).height + para(0, 0, L(b), w - 10, 11).height);
  const rowH = [0, 1].map(r => 96 + Math.max(...textH.slice(r * 3, r * 3 + 3)) + 12);
  let svg = '';
  keys.forEach(([a, b], i) => {
    const row = Math.floor(i / 3), col = row === 0 ? i : 2 - (i % 3);
    const x = 16 + col * (w + gap), y = 20 + (row ? rowH[0] + 30 : 0);
    svg += `<rect x="${x}" y="${y}" width="${w}" height="${rowH[row]}" rx="8" fill="#ffffff" stroke="${LINE}"/>` + art[i](x - 15.5, y + 4);
    const head = para(x + w / 2, y + 106, L(a), w - 16, 12, INK, 'middle', 700);
    svg += head.svg + para(x + w / 2, y + 106 + head.height, L(b), w - 10, 11).svg + mark(x + 13, y + 13, 'ABCDEF'[i]);
    if (i === 2) svg += arrow(x + w / 2, y + rowH[0] + 4, x + w / 2, y + rowH[0] + 26, TEAL, 2);
    else if (i < 5) svg += row === 0 ? arrow(x + w + 16, y + 50, x + w + gap - 16, y + 50, TEAL, 2) : arrow(x - 16, y + 50, x - gap + 16, y + 50, TEAL, 2);
  });
  // 2.25.0（第 3 階段 F 批）：第三列畫出成品晶圓上的 Notch、Wafer ID 與邊緣剖面。
  // 技術審查修正：Notch 與 F 格的晶圓同在下方；厚度只寫正文的「大約是 775 微米」，剖面不按比例
  // 4.9.0：同一片晶圓畫兩次：先是 Notch 在別的方向，順時針轉到固定不動的感測器上方；第二片已經對準
  const B = Math.ceil(20 + rowH[0] + 30 + rowH[1] + 18), r = 36, c1 = 64, cx = 194, cy = B + 86;
  // Wafer ID：雷射刻在晶圓上的一組點陣編號，和 Notch 的相對位置固定，跟著晶圓一起轉
  const face = waferTop(0, 0, r, '#e2e8f0', INK_2) + Array.from({ length: 16 }, (_, k) => `<circle cx="${-23 + (k % 8) * 2.3}" cy="${20 + Math.floor(k / 8) * 2.6}" r=".9" fill="${INK_2}"/>`).join('');
  const turned = (x, deg) => `<g transform="translate(${x} ${cy})${deg ? ` rotate(${deg})` : ''}">${face}</g>`;
  // 感測器在晶圓邊緣下方，兩次都在同一個位置；對準 Notch 時亮起
  const sensor = (x, on) => box('dark', x - 9, cy + r + 2, 18, 9, 2) + dot([on ? '#5eead4' : '#94a3b8', ''], x, cy + r + 6.5, 2.6);
  const ang = d => d * Math.PI / 180, P = d => [c1 + (r + 7) * Math.cos(ang(d)), cy + (r + 7) * Math.sin(ang(d))].map(v => +v.toFixed(1));
  const [sx, sy] = P(-26), [ex, ey] = P(58), [hx, hy] = P(68);
  let band = card(16, B, 608, 142, '#ffffff', LINE) + turned(c1, -120) + sensor(c1, false) + line(`M${sx} ${sy}A${r + 7} ${r + 7} 0 0 1 ${ex} ${ey}`, TEAL, 2.4) + go(ex, ey, hx, hy, TEAL, 2.4)
    + go(c1 + r + 16, cy - 8, cx - r - 8, cy - 8, TEAL, 2) + turned(cx, 0) + sensor(cx, true);
  // 兩個標籤接回正文原句：英文用正文的 and，整句與正文相同；中文在「把晶圓」前斷行（F2 審查修正）
  band += breakAt(28, B + 22, en ? `${L('find')} and ${L('rotate')}` : `${L('find')}，${L('rotate')}`, '把晶圓', 316, 10.5, INK, 'start', 600).svg;
  band += `<path d="M${cx - 25} ${cy + 23} L${cx - 38} ${cy + 32}" stroke="${MUTED}" stroke-dasharray="2 2"/>` + t(cx - 40, cy + 40, L('waferId'), 10.5, INK, 'end', 700);
  // Notch 放大圈：晶圓在邊緣線上方，V 形缺口往上凹
  const zx = 262, zy = cy + 8, zr = 20, id = `notch-zoom-${en ? 'en' : 'zh'}`;
  band += `<clipPath id="${id}"><circle cx="${zx}" cy="${zy}" r="${zr}"/></clipPath><g clip-path="url(#${id})"><rect x="${zx - zr}" y="${zy - zr}" width="${2 * zr}" height="${2 * zr}" fill="#ffffff"/>`
    + `<path d="M${zx - zr} ${zy - zr} H${zx + zr} V${zy + 6} H${zx + 8} L${zx} ${zy - 7} L${zx - 8} ${zy + 6} H${zx - zr} Z" fill="#e2e8f0" stroke="${INK_2}"/></g><circle cx="${zx}" cy="${zy}" r="${zr}" fill="none" stroke="${TEAL}" stroke-width="1.6"/>`
    + `<path d="M${cx + 4} ${cy + r - 1} L${zx - zr + 2} ${zy + 9}" stroke="${MUTED}" stroke-dasharray="2 2"/>`
    + t(zx + zr + 6, zy - 2, L('notch'), 11.5, TEAL, 'start', 800) + para(zx + zr + 6, zy + 13, L('vNotch'), 60, 10.5, INK_2, 'start', 600).svg;
  // 邊緣剖面：左端是磨圓的邊緣，右端是斷開的示意線；厚度用尺寸線標示
  const ey0 = B + 54, ey1 = B + 88, ex0 = 424, er = (ey1 - ey0) / 2;
  band += `<path d="M${ex0} ${ey0} H606 l-4 8 4 9 -4 9 4 8 H${ex0} a${er} ${er} 0 0 1 0 -${2 * er} Z" fill="${SI}" stroke="${INK_2}"/><path d="M${ex0} ${ey1} a${er} ${er} 0 0 1 0 -${2 * er}" fill="none" stroke="${TEAL}" stroke-width="2.6"/>`
    + t(ex0 - er, ey0 - 14, L('round'), 11.5, TEAL, 'start', 700) + dim(500, ey0, 500, ey1, INK) + t(500, ey1 + 22, L('thick'), 11.5, INK, 'middle', 700);
  return { svg: svg + band, height: B + 150 };
}

// ch03 晶圓尺寸：四個圓的直徑依正文數值按同一比例（300 mm 畫成 150px），底部對齊；450 mm 用虛線
function waferSizes(spec, en, kit) {
  const { L, t, para, arrow } = tools(spec, en, kit);
  const k = 0.5, gap = 18, base = 268;
  const sizes = [['d150', 'n150', 150], ['d200', 'n200', 200], ['d300', 'n300', 300], ['d450', null, 450]];
  let x = 18, svg = '';
  const centers = sizes.map(([, , d]) => { const r = (d * k) / 2; const c = x + r; x += d * k + gap; return [c, base - r, r]; });
  sizes.forEach(([dk, nk, d], i) => {
    const [cx, cy, r] = centers[i];
    if (d === 450) {
      svg += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${MUTED}" stroke-width="1.5" stroke-dasharray="7 5"/>`;
      svg += t(cx, cy - 18, L(dk), 13, MUTED, 'middle', 700);
      const studied = para(cx, cy + 4, L('studied'), 170, 10.5, INK_2);
      svg += studied.svg + para(cx, cy + 6 + studied.height, L('tooCostly'), 170, 10.5, MUTED).svg;
    } else {
      svg += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${['#e2e8f0', '#dbeafe', TEAL_XL][i]}" stroke="${[INK_2, BLUE, TEAL][i]}" stroke-width="1.5"/>`;
      svg += t(cx, cy - 2, L(dk), 12.5, INK, 'middle', 700) + t(cx, cy + 15, L(nk), 11.5, INK_2);
    }
  });
  // 200 mm 與 300 mm 之間：面積是 2.25 倍
  const [c2, y2, r2] = centers[1], [c3, y3, r3] = centers[2];
  svg += `<path d="M${c2} ${y2 - r2 - 4} C ${c2} ${y3 - r3 - 40}, ${c3} ${y3 - r3 - 40}, ${c3} ${y3 - r3 - 6}" fill="none" stroke="${TEAL}" stroke-width="1.5"/>` + arrow(c3, y3 - r3 - 14, c3, y3 - r3 - 4, TEAL, 1.5);
  const apex = (y2 - r2 - 4 + 6 * (y3 - r3 - 40) + y3 - r3 - 6) / 8;
  const areaLines = para(0, 0, L('area'), 250, 11.5).height / (11.5 * 1.3);
  const area = para((c2 + c3) / 2, apex - 10 - (areaLines - 1) * 11.5 * 1.3, L('area'), 250, 11.5, TEAL, 'middle', 600);
  svg += area.svg;
  return { svg, height: base + 16 };
}

// ch03 特殊晶圓：上方是整片晶圓，框線往下放大晶圓最上面的一小塊；磊晶層延續同一組原子排列，SOI 的絕緣層是沒有晶格的氧化層
// （4.5.0：層名直接寫在層裡，不再拉引線；標題對齊自己的剖面；各層厚薄未按比例，底部鋸齒表示往下還有）
// 4.7.0：每個剖面 162 寬，手機上前兩種並排；下半分成兩張卡，左邊說為什麼要放滿，右邊的回收迴圈整圈放在 344 寬以內
function specialWafers(spec, en, kit) {
  const { L, t, para, breakAt, arrow } = tools(spec, en, kit);
  let svg = '';
  const cols = [16, 239, 462], sw = 162, zy = 66, base = 132;
  // 原子：步距固定，跨層時落在同一組直行上，才看得出晶格有沒有延續
  const rows = (x, y0, n, color, nx = 5) => Array.from({ length: n * nx }, (_, k) => dot([color, color], x + 9 + (k % nx) * 12, y0 + Math.floor(k / nx) * 12, 2.7, 0)).join('');
  const layer = (m, x, y, h) => box(m, x, y, sw, h);
  // 層名寫在原子右邊的空白處；上下置中
  const name = (x, y, h, key) => { const p = para(0, 0, L(key), 90, 11), n = Math.round(p.height / 14.3); return para(x + 68, y + h / 2 - ((n - 1) * 14.3) / 2 + 4, L(key), 90, 11, INK, 'start', 600).svg; };
  const slab = (x, y) => shape('si', `M${x} ${y}h${sw}V${zy + base}${Array.from({ length: 8 }, (_, k) => `l${-sw / 16} ${k % 2 ? 5 : -5}l${-sw / 16} ${k % 2 ? -5 : 5}`).join('')}z`);
  const body = [
    x => slab(x, zy) + rows(x, zy + 11, 9, INK_2, 13),
    x => slab(x, zy + 53) + rows(x, zy + 59, 5, INK_2, 13) + layer('epi', x, zy, 53) + rows(x, zy + 11, 4, '#1e3a5f') + name(x, zy, 53, 'epiLayer'),
    x => slab(x, zy + 68) + rows(x, zy + 79, 4, INK_2) + name(x, zy + 68, 54, 'siBase') + layer('ox', x, zy + 34, 34)
      + [[8, 8], [19, 19], [29, 7], [38, 22], [48, 10], [58, 20], [12, 27], [49, 28], [27, 28]].map(([a, b]) => dot(['#3b82f6', '#3b82f6'], x + a, zy + 34 + b, 2.4, 0)).join('') + name(x, zy + 34, 34, 'insulator')
      + layer('si', x, zy, 34) + rows(x, zy + 11, 2, INK_2) + name(x, zy, 34, 'thinSi')
  ];
  const texts = [['polished', []], ['epi', ['epiNote']], ['soi', ['soiNote', 'soiLeak', 'soiUse']]];
  let bottom = 0;
  cols.forEach((x, i) => {
    const m = x + sw / 2;
    // 整片晶圓與放大框
    svg += disc(m, 26, 72, 'si', 5) + `<path d="M${m - 8} 43L${x} ${zy}M${m + 8} 43L${x + sw} ${zy}" stroke="${MUTED}" stroke-dasharray="3 2.5"/>` + box(['#ffffff', TEAL], m - 8, 34, 16, 10, 1, 1.8) + body[i](x);
    const [title, notes] = texts[i], head = para(m, zy + base + 26, L(title), sw, 12.5, INK, 'middle', 700);
    let y = zy + base + 28 + head.height;
    svg += head.svg;
    for (const key of notes) { const p = para(m, y, L(key), sw, 11, INK_2); svg += p.svg; y += p.height + 1; }
    bottom = Math.max(bottom, y);
  });
  // 晶舟：一組晶圓插在架子上，13 片由上到下是兩片擋片、一片控片、七片產品、三片擋片
  const slot = j => (j < 2 || j > 9 ? '#94a3b8' : j === 2 ? BLUE : TEAL);
  const boat = (x, y, w) => box(['#475569', ''], x - 6, y - 12, w + 12, 5) + box(['#475569', ''], x - 6, y + 12 * 9 + 8, w + 12, 5) + line(`M${x - 3} ${y - 7}V${y + 116}M${x + w + 3} ${y - 7}V${y + 116}`, INK_2, 2)
    + Array.from({ length: 13 }, (_, j) => line(`M${x} ${y + j * 9}H${x + w}`, slot(j), 4)).join('');
  // 左卡：批次式機台要放滿，溫度和氣流才會均勻：爐管裡每一片旁邊的加熱與氣流都一樣
  const B = Math.ceil(bottom + 12), fx = 142, fy = B + 74;
  svg += t(28, B + 21, L('notProduct'), 12, INK, 'start', 800) + shape(['#ffffff', SLATE], `M${fx - 48} ${fy + 126}V${fy - 14}a48 20 0 0 1 96 0V${fy + 126}Z`, 1.5) + boat(fx - 27, fy, 54)
    + [-64, 64].map(d => box('steel', fx + d - 8, fy - 22, 16, 148, 2) + Array.from({ length: 7 }, (_, i) => dot('hot', fx + d, fy - 12 + i * 21, 4.4)).join('')).join('') + [-39, 39].map(d => [0, 1, 2].map(i => go(fx + d, fy + 110 - i * 40, fx + d, fy + 82 - i * 40, BLUE, 1.8)).join('')).join('');
  const f1 = breakAt(fx, fy + 150, en ? L('full1') : `${L('full1')}，`, [], 226, 11, INK, 'middle', 600), f2 = para(fx, fy + 150 + f1.height, L('full2'), 226, 11, INK, 'middle', 600);
  svg += f1.svg + f2.svg;
  // 右卡：控片從晶舟拿去檢查機台；用過的控片和擋片送去研磨，成為再生晶圓，沿左緣繞回晶舟的擋片位置
  // （F2 審查修正：原本只有控片走到研磨，迴圈也沒有回到控片與擋片）
  const RX = 281, bx = 408, bw = 48, by = B + 62, sy = j => by + j * 9, tx0 = 558, gx = 534;
  svg += boat(bx, by, bw);
  const bracket = (j0, j1, key, color) => { const p = breakAt(0, 0, L(key), '（', 92, 11), m = midY((sy(j0) + sy(j1)) / 2, p.height, 11); return line(`M${bx - 10} ${sy(j0) - 2}h-4V${sy(j1) + 2}h4`, color, 1.4) + breakAt(bx - 19, m, L(key), '（', 92, 11, color, 'end', 700).svg; };
  svg += bracket(0, 1, 'dummy', INK_2) + bracket(3, 9, 'product', TEAL) + bracket(10, 12, 'dummy', INK_2);
  // 量測台：鏡頭往下照著控片，旁邊是讀數
  svg += t(468, sy(2) - 27, L('monitor'), 11, BLUE, 'start', 700) + go(bx + bw + 8, sy(2), tx0 - 44, sy(2), BLUE, 2) + box(['#ffffff', INK_2], tx0 - 40, sy(2) - 20, 80, 52, 4, 1.4) + box('dark', tx0 - 22, sy(2) - 14, 14, 12) + line(`M${tx0 - 15} ${sy(2) - 1}V${sy(2) + 16}`, VIOLET, 1.8, '2 2.5') + line(`M${tx0 - 31} ${sy(2) + 20}H${tx0 + 1}`, BLUE, 4)
    + dot(['#ffffff', TEAL], tx0 + 21, sy(2) + 3, 11, 1.6) + line(`M${tx0 + 21} ${sy(2) + 3}l6 -6`, TEAL, 1.8);
  const cy = sy(2) + 48, ck = para(tx0, cy, L('check'), 128, 11, INK, 'middle', 700), ms = para(tx0, cy + ck.height, L('measure'), 128, 11), gy = Math.max(by + 170, cy + ck.height + ms.height + 32);
  // 研磨：晶圓壓在轉動的磨盤上
  const rc = breakAt(0, 0, L('reclaim'), '回收', 92, 11), loopY = gy + 42;
  svg += ck.svg + ms.svg + go(gx, cy + ck.height + ms.height - 6, gx, gy - 26, SLATE, 1.8) + dot('steel', gx, gy, 22, 1.5) + dot('si', gx + 7, gy - 6, 9, 1.4) + line(`M${gx - 15} ${gy + 6}a16 16 0 0 0 24 8`, TEAL, 1.8) + `<path d="M${gx + 14} ${gy + 9}l-7 .5 4.5 6z" fill="${TEAL}"/>`
    + breakAt(gx + 28, midY(gy, rc.height, 11), L('reclaim'), '回收', 62, 11, INK_2, 'start', 400).svg;
  svg += line(`M${bx + bw / 2} ${by + 124}V${gy}H${gx - 34}`, SLATE, 1.8) + go(gx - 38, gy, gx - 25, gy, SLATE, 1.8);
  const us = para(0, 0, L('used'), 112, 11);
  svg += para(bx + bw / 2 - 8, midY(gy - 4, us.height, 11), L('used'), 112, 11, INK_2, 'end', 600).svg;
  const lx = RX + 9, ty = B + 24;
  svg += line(`M${gx} ${gy + 24}V${loopY + 8}H${lx}V${ty}H${bx + bw / 2}V${by - 26}`, TEAL, 1.8) + go(bx + bw / 2, by - 28, bx + bw / 2, by - 14, TEAL, 1.8) + t(lx + 8, loopY + 2, L('reclaimed'), 11, TEAL, 'start', 800);
  const end = Math.max(loopY + 18, fy + 150 + f1.height + f2.height);
  const cards = card(16, B, 252, end - B, LIGHT, LINE) + card(RX, B, 342, end - B, LIGHT, LINE);
  return { svg: cards + svg, height: Math.ceil(end + 8) };
}

// ch03 定量物理定律：三欄各畫一個機制。左：拉速與溫梯的比值高，晶棒裡聚集空位（空洞）；比值低，聚集自間隙（差排環）。
// 中：三根晶棒直立，頭端在上、尾部在下，顏色越深表示摻質越濃，依 Scheil 式 C/C(頭端) = (1 − fs)^(k0 − 1) 計算，畫到晶棒約九成處，每根以自己的頭端為基準。
// 右：上圖是起伏的晶圓表面在曝光狹縫下離開焦深範圍，下圖是薄化後一邊厚一邊薄的晶圓，鍵合面夾住氣泡（起伏與厚薄差都誇大）
function scheilIngots(spec, en, kit) {
  const { L, t, para, breakAt, dim } = tools(spec, en, kit);
  const rows = [['boron', 'vB', 0.8], ['phos', 'vP', 0.35], ['arsenic', 'vAs', 0.3]];
  const lo = [186, 230, 253], hi = [7, 89, 133], mix = u => `rgb(${lo.map((c, j) => Math.round(c + (hi[j] - c) * u)).join(',')})`;
  const shade = (k0, fs) => mix(Math.min(1, Math.log10(Math.pow(1 - fs, k0 - 1)) / Math.log10(5)));
  const id = `scheil-${en ? 'en' : 'zh'}`;
  const defs = `<defs>${rows.map(([, , k0], i) => `<linearGradient id="${id}-${i}" x1="0" x2="0" y1="0" y2="1">${[0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9].map(fs => `<stop offset="${(fs / 0.9).toFixed(3)}" stop-color="${shade(k0, fs)}"/>`).join('')}</linearGradient>`).join('')}`
    + `<linearGradient id="${id}-key" x1="0" x2="1"><stop offset="0" stop-color="${mix(0)}"/><stop offset="1" stop-color="${mix(1)}"/></linearGradient></defs>`;
  const bodyH = 286;
  const tree = lawColumns(L, para, 12, 'root', [['b1', 'l1'], ['b2', 'l2'], ['b3', 'l3']], bodyH, (i, x, y, cw) => {
    if (i === 0) {
      // 同一個熔湯高度；左邊拉得快、右邊拉得慢
      const pull = (cx, len, defects, key, color) => {
        const rod = line(`M${cx} ${y + 14}v36`, SLATE, 2.4) + shape('si', `M${cx - 4} ${y + 44}h8l3 12c12 4 17 9 17 18V${y + 196}h-48V${y + 74}c0 -9 5 -14 17 -18z`);
        const melt = shape('steel', `M${cx - 40} ${y + 184}v26a10 10 0 0 0 10 10h60a10 10 0 0 0 10 -10v-26h-6v24a6 6 0 0 1 -6 6h-56a6 6 0 0 1 -6 -6v-24z`) + shape('hot', `M${cx - 34} ${y + 192}h68v16a6 6 0 0 1 -6 6h-56a6 6 0 0 1 -6 -6z`);
        return melt + rod + line(`M${cx - 24} ${y + 193}q24 9 48 0`, WARM, 2) + defects + go(cx + 36, y + 72 + len, cx + 36, y + 72, color, 3) + t(cx + 37, y + 88 + len, L('ratio'), 11, INK, 'middle', 700)
          + para(cx, y + 242, L(key), 92, 11, color, 'middle', 700).svg;
      };
      const vac = [[-9, 92, 6], [9, 108, 5], [-6, 126, 7], [11, 142, 6], [-11, 158, 5], [5, 172, 6]].map(([a, b, r]) => shape(['#ffffff', WARM], `M${x + 46 + a} ${y + b - r}l${r} ${r}l${-r} ${r}l${-r} ${-r}z`)).join('');
      const loops = [[-10, 94, 20], [9, 112, -30], [-6, 130, 40], [10, 150, 10], [-9, 168, -20]].map(([a, b, r]) => `<ellipse cx="${x + 142 + a}" cy="${y + b}" rx="7.5" ry="3.6" transform="rotate(${r} ${x + 142 + a} ${y + b})" fill="none" stroke="${BLUE}" stroke-width="2.2"/>`).join('');
      return pull(x + 46, 80, vac, 'vacancy', RED) + pull(x + 142, 26, loops, 'interstitial', BLUE);
    }
    if (i === 1) {
      const top = y + 64, len = 138, w = 34;
      let out = t(x + cw / 2, y + 18, L('coef'), 11, INK_2, 'middle', 700);
      rows.forEach(([n, v, k0], k) => {
        const cx = x + [49, 106, 169][k];
        out += t(cx, y + 35, L(n), 11.5, INK, 'middle', 700) + t(cx, y + 50, L(v), 11.5, INK, 'middle', 600)
          + `<path d="M${cx - 3} ${top - 6}h6v5q${w / 2 - 3} 3 ${w / 2 - 3} 13h${-w}q0 -10 ${w / 2 - 3} -13z" fill="${shade(k0, 0)}" stroke="${INK_2}"/>`
          + `<rect x="${cx - w / 2}" y="${top + 12}" width="${w}" height="${len - 12}" fill="url(#${id}-${k})" stroke="${INK_2}"/><ellipse cx="${cx}" cy="${top + len}" rx="${w / 2}" ry="4.5" fill="${shade(k0, 0.9)}" stroke="${INK_2}"/>`;
      });
      out += t(x + 6, top + len + 3, L('tail'), 11, INK_2, 'start', 700);
      const ty = top + len + 26;
      out += breakAt(x + 8, ty, L('flat'), ['電阻率', '相對'], 74, 11, INK, 'start', 600).svg + line(`M${x + 90} ${ty - 15}v4h96v-4`, BLUE, 1.4) + para(x + 90, ty + 3, L('rich'), 100, 11, BLUE, 'start', 700).svg;
      const kw = textW(L('dopant'), 11) + 6, kx = x + (cw - kw - 60) / 2;
      return out + t(kx, y + bodyH - 6, L('dopant'), 11, INK_2, 'start', 700) + `<rect x="${kx + kw}" y="${y + bodyH - 15}" width="60" height="10" fill="url(#${id}-key)" stroke="${INK_2}" stroke-width=".6"/>`;
    }
    // SFQR：EUV 只能用反射鏡（與第 4 章同一個畫法），光由左下的小鏡送到上方的凹面鏡，再收斂到焦深範圍（虛線之間）；表面凸起的地方跑出範圍
    const cx = x + cw / 2, fy = y + 94;
    let out = t(x + 12, y + 20, L('sfqr'), 12, INK, 'start', 800)
      + `<path d="M${cx - 34} ${y + 24}L${cx - 10} ${fy + 5}H${cx + 10}L${cx + 34} ${y + 24}z" fill="#dbeafe" fill-opacity=".8"/><path d="M${cx - 56} ${y + 58}L${cx - 34} ${y + 24}H${cx + 34}Z" fill="#dbeafe" fill-opacity=".8"/>` + line(`M${cx - 40} ${y + 26}Q${cx} ${y + 8} ${cx + 40} ${y + 26}`, SLATE, 4) + line(`M${cx - 66} ${y + 56}Q${cx - 57} ${y + 64} ${cx - 45} ${y + 60}`, SLATE, 4)
      + `<rect x="${x + 10}" y="${fy}" width="${cw - 20}" height="16" fill="#ecfbf7"/>`
      + shape('si', `M${x + 10} ${fy + 8}q14 -3 26 1t24 -2q14 0 20 -4t18 -6q12 2 22 10t24 2q18 -4 32 0H${x + cw - 10}V${fy + 40}H${x + 10}z`)
      + line(`M${x + 10} ${fy}h${cw - 20}M${x + 10} ${fy + 16}h${cw - 20}`, TEAL, 1.4, '5 3') + line(`M${cx - 17} ${fy + 4}q10 -7 17 -7q9 2 16 7`, WARM, 3);
    // 薄化後的晶圓厚薄不均（左側量到最厚、中間量到最薄），貼上去時薄的地方留下氣泡
    const by = y + 190, xm = x + 134, x1 = x + 26, x2 = x + cw - 14;
    out += line(`M${x + 12} ${y + 152}h${cw - 24}`, LINE, 1) + t(x + 12, by - 14, L('ttv'), 12, INK, 'start', 800)
      + box('steel', x1, by + 48, x2 - x1, 24) + shape('si', `M${x1} ${by}H${x2}V${by + 48}H${xm + 40}Q${xm + 24} ${by + 24} ${xm} ${by + 24}T${xm - 40} ${by + 48}H${x1}z`)
      + shape(['#ffffff', WARM], `M${xm + 40} ${by + 48}Q${xm + 24} ${by + 24} ${xm} ${by + 24}T${xm - 40} ${by + 48}z`, 1.8)
      + dim(x + 16, by, x + 16, by + 48, INK) + dim(xm, by, xm, by + 23, INK);
    return out;
  });
  return { svg: defs + tree.svg, height: tree.bottom + 8 };
}

// ── 小場景（4.5.0）：基板異常與對策 ──
// COP：矽單晶裡的八面體空洞，拋光後露出表面成為小坑
const copVoid = () => box('si', 8, 30, 134, 52) + line('M8 30H142', '#475569', 1.8)
  + [[40, 58, 8], [66, 70, 6], [112, 62, 8], [24, 74, 5], [88, 50, 6]].map(([x, y, r]) => shape(['#ffffff', WARM], `M${x} ${y - r}L${x + r} ${y}L${x} ${y + r}L${x - r} ${y}Z`)).join('')
  + shape(['#fff4ea', WARM], 'M66 30L75 42L84 30') + line('M66 30h18', '#fff4ea', 2.4) + ring(75, 35, 15);
// 長晶：晶棒從熔湯拉出，兩側加熱器維持固液界面的溫度梯度
const pullRate = () => shape('steel', 'M34 52V70a14 14 0 0 0 14 14H102a14 14 0 0 0 14 -14V52') + shape('hot', 'M39 58H111V69a10 10 0 0 1 -10 10H49a10 10 0 0 1 -10 -10Z')
  + shape('si', 'M72 14h6l3 8c9 3 12 6 12 12V57c-6 4 -30 4 -36 0V34c0 -6 3 -9 12 -12Z') + line('M75 4v10', SLATE, 2) + line('M57 57c6 4 30 4 36 0', WARM, 2)
  + [24, 122].map(x => box(['#fdba74', WARM], x, 52, 6, 26, 2)).join('') + go(108, 44, 108, 16, GO, 2.4);
// 熱滑移：每個支撐點附近都出現互相垂直的滑移線。滑移跟著晶體走，不朝圓心：(100) 晶圓上只有兩個 ⟨110⟩ 方向，與缺口的軸線平行或垂直，三處都相同
const slipLines = () => {
  const cx = 75, cy = 44, r = 38.8, half = d => Math.sqrt(r * r - d * d);
  // 從晶圓邊緣往內畫，不超出圓外
  const h = (y, x, side) => `M${(cx + side * half(y - cy)).toFixed(1)} ${y}H${x}`, v = (x, y, side) => `M${x} ${(cy + side * half(x - cx)).toFixed(1)}V${y}`;
  return wafer(cx, cy, 40) + line(['', [-1, 1].map(k => [55, 61, 67].map(y => h(y, cx + k * (y === 61 ? 11 : 16), k)).join('') + [30, 24, 18].map(d => v(cx + k * d, d === 24 ? 45 : 50, 1)).join('')).join(''), [69, 75, 81].map(x => v(x, x === 75 ? 33 : 28, -1)).join(''), 'M61 13H89M58 19H92M61 25H89'].join(''), WARM, 1.8)
    + [[38, 60], [112, 60], [75, 8]].map(([x, y]) => dot('dark', x, y, 3.8)).join('');
};
// 環形支撐舟：整圈接觸，重量分散
const ringBoat = () => box('steel', 10, 6, 8, 78, 2) + box('steel', 132, 6, 8, 78, 2)
  + [20, 44, 68].map(y => shape('w', `M18 ${y + 6}H132V${y + 10}H18Z`) + oval(['#6e879c', '#1e3a4f'], 75, y + 5, 52, 9) + disc(75, y, 47, 'si', 3)).join('');
// 背磨後的次表面微裂紋：砂輪磨過，裂紋往矽內部延伸
const grindCrack = () => box('si', 8, 40, 134, 42) + line('M8 40l6 -2 6 3 7 -3 6 2 7 -2 6 3 7 -2 6 2 7 -3 6 2 7 -2 6 3 7 -3 6 2 7 -2 6 3 7 -3 6 2 7 -2 6 2', '#475569', 1.6)
  + box('gate', 60, 12, 74, 16, 3) + [66, 82, 98, 114].map(x => box('res', x, 28, 12, 8, 1)).join('') + line('M97 4v8', SLATE, 4) + go(56, 18, 34, 18, SLATE, 2)
  + line('M30 40l5 11 -4 8 6 12M72 40l-4 9 5 9 -3 7M110 40l4 13 -5 7 7 14', WARM, 2);
// 應力釋放：磨除損傷層、表面平滑，背後貼著載片支撐
const stressRelief = () => box('glass', 8, 62, 134, 20) + box('res', 8, 56, 134, 6) + box('si', 8, 36, 134, 20) + line('M8 36H142', GO, 2.4)
  + line('M8 28H142', '#94a3b8', 1.2, '4 3') + box('steel', 42, 8, 66, 10, 3) + box('water', 42, 18, 66, 7) + line('M75 0v8', SLATE, 4) + good(128, 18);

// ── 小場景（4.5.0）：五類基板（左）與代表應用（右）──
const atoms = (x, y, nx, ny, step, color, r = 1.9) => Array.from({ length: nx * ny }, (_, k) => dot([color, color], x + (k % nx) * step, y + Math.floor(k / nx) * step, r, 0)).join('');
// 柴氏長晶：從石英坩堝的熔湯拉出晶棒；右邊是切成晶圓後再長一層磊晶，原子沿同一組直行往上接
const czEpiWafer = () => shape('glass', 'M8 44V68a13 13 0 0 0 13 13H47a13 13 0 0 0 13 -13V44h-4V67a10 10 0 0 1 -10 10H22a10 10 0 0 1 -10 -10V44z') + shape('hot', 'M12 54H56V67a10 10 0 0 1 -10 10H22a10 10 0 0 1 -10 -10z')
  + shape('si', 'M31 10h6l2 7c7 2 11 5 11 11V56q-16 5 -32 0V28c0 -6 4 -9 11 -11z') + line('M34 4v6', SLATE, 2.2) + line('M18 56q16 5 32 0', WARM, 2)
  + box('si', 74, 34, 68, 47) + box('epi', 74, 9, 68, 25) + atoms(80, 16, 6, 2, 11.2, '#1e3a5f') + atoms(80, 40.5, 6, 4, 11.2, '#475569');
// 同一片矽上：左邊是三片鰭包著閘極的邏輯電晶體，右邊是立體堆疊、通道孔直穿的記憶體
const logicMemory = () => box('si', 8, 68, 134, 15) + [18, 34, 50].map(x => box('si', x, 34, 8, 34, 1)).join('') + box('ox', 8, 56, 60, 12) + [18, 34, 50].map(x => box('si', x, 50, 8, 19, 0, 0)).join('')
  + shape('gate', 'M10 56V24H66V56H59V33H49V56H43V33H33V56H27V33H17V56z') + [18, 34, 50].map(x => line(`M${x} 56V34h8V56`, '#6d28d9', 1.8)).join('')
  + Array.from({ length: 9 }, (_, i) => box(i % 2 ? 'gate' : 'ox', 78, 62 - i * 6, 64 - i * 3, 6, 0, 0.9)).join('') + [84, 96, 108].map(x => box('poly', x, 11, 5.5, 57, 1)).join('');
// 浮區法：沒有坩堝，感應線圈只熔化一小段，上段多晶、下段長成單晶，熔區往上移
const floatZone = () => box('steel', 56, 4, 38, 6, 1) + box('steel', 56, 80, 38, 6, 1) + line('M44 45A31 9 0 0 1 106 45', '#c2410c', 5) + line('M44 45A31 9 0 0 1 106 45', '#f4b183', 2.6)
  + box('si', 59, 10, 32, 27) + line('M59 20l10 4 8 -8 14 5M69 24l-3 13M77 16l3 -6M80 28l11 -4M69 24l11 4 -2 9', '#475569', 1.1) + box('si', 59, 55, 32, 25) + atoms(66, 60.5, 3, 3, 9, '#475569')
  + shape('hot', 'M59 37Q67 46 59 55H91Q83 46 91 37z') + line('M44 45A31 9 0 0 0 106 45', '#c2410c', 6) + line('M44 45A31 9 0 0 0 106 45', '#f4b183', 3.4) + go(124, 62, 124, 28, GO, 2.4);
// 高壓功率元件（三支腳的封裝）與毫米波天線陣列
const powerMmwave = () => [24, 36, 48].map(x => box('al', x - 2.5, 50, 5, 33)).join('') + box('al', 12, 6, 48, 16, 2) + dot(['#ffffff', '#6b7280'], 36, 13, 4) + box('mold', 12, 18, 48, 36, 2) + shape(['#fdba74', WARM], 'M39 22L28 38h7l-3 12 12 -17h-7z')
  + shape('board', 'M78 56H130L142 82H90z') + [0, 1, 2].flatMap(i => [0, 1].map(j => shape('cu', `M${88 + i * 15 + j * 5.5} ${60 + j * 11}h10l3 7h-10z`))).join('')
  + [14, 24, 34].map(r => line(`M${110 - r} ${48 - r * 0.35}A${r} ${r} 0 0 1 ${110 + r} ${48 - r * 0.35}`, '#075985', 2)).join('');
// SOI：薄矽、氧化層、厚的矽基底，三片疊在一起拆開看
const soiLayers = () => disc(75, 58, 58, 'si', 10) + disc(75, 39, 58, 'ox', 6) + disc(75, 22, 58, 'si', 2.5);
// 同一層絕緣層上：低功耗電晶體、射頻開關與天線、在矽波導裡走的光
const soiUses = () => box('si', 8, 64, 134, 18) + box('ox', 8, 52, 134, 12)
  + box('dopN', 14, 45, 11, 7) + box('si', 25, 45, 12, 7) + box('dopN', 37, 45, 11, 7) + box('hk', 25, 42.5, 12, 2.5, 0, 0.8) + box('gate', 25, 30, 12, 12.5)
  + line('M60 46h8', SLATE, 2.4) + line('M69 46l12 -9', SLATE, 2.4) + dot(['#ffffff', SLATE], 69, 46, 2.4, 1.6) + dot(['#ffffff', SLATE], 83, 46, 2.4, 1.6) + line('M85 46h5V14M90 24l-8 -11M90 24l8 -11M82 13h16', SLATE, 2.2)
  + box('si', 104, 40, 38, 12) + line('M106 46q3 -7 6 0t6 0 6 0 6 0', '#075985', 2.2) + go(128, 46, 140, 46, '#075985', 2);
// 寬能隙：六角晶格的碳化矽基板，上面長氮化鎵
const hexGan = () => {
  const r = 8.4, hex = (x, y) => `M${x} ${y - r}l${(r * 0.866).toFixed(1)} ${r / 2}v${r}l${(-r * 0.866).toFixed(1)} ${r / 2}l${(-r * 0.866).toFixed(1)} ${-r / 2}v${-r}z`;
  let d = '';
  for (let j = 0; j < 3; j++) for (let i = 0; i < (j % 2 ? 8 : 9); i++) d += hex(16.8 + (j % 2 ? 7.3 : 0) + i * 14.55, 45.5 + j * 12.6);
  return box(['#eef2f6', SLATE], 8, 34, 134, 48) + line(d, SLATE, 1.1) + box('epi', 8, 14, 134, 20) + atoms(16, 20.5, 12, 1, 10.7, '#1e3a5f') + atoms(21.3, 28, 11, 1, 10.7, '#1e3a5f');
};
// 電動車的逆變器、小型電源供應器、雷射把光送進光纖
const evPowerOptic = () => shape('steel', 'M8 40c0 -8 5 -10 12 -11l10 -13h28l13 13c9 1 13 4 13 11v5H8z') + shape('glass', 'M24 29l8 -9h11v9zM47 20h9l9 9h-18z') + dot('dark', 24, 45, 7) + dot('dark', 68, 45, 7) + dot('al', 24, 45, 2.8) + dot('al', 68, 45, 2.8)
  + shape(['#fdba74', WARM], 'M47 30l-7 9h5l-2 7 8 -10h-5z') + box('mold', 98, 14, 32, 30, 4) + line('M106 14V6M122 14V6', SLATE, 3) + line('M114 44v7h26', SLATE, 2.4) + dot(['#5eead4', '#5eead4'], 114, 29, 3, 0)
  + box('al', 14, 60, 34, 20, 3) + box('dark', 48, 65, 7, 10) + line('M55 70H84', '#075985', 2.6) + box('steel', 84, 63, 11, 14, 1) + line('M95 70c14 0 14 -8 26 -8s12 12 19 12', '#075985', 3.4) + line('M95 70c14 0 14 -8 26 -8s12 12 19 12', '#cfeefa', 1.6);
// 載片：磨薄的矽晶圓帶著直通的銅導柱，用一層膠貼在厚玻璃上
const carrierBond = () => box('glass', 8, 46, 134, 36) + line('M20 74l14 -20M30 76l8 -12M108 74l14 -20', '#93c5fd', 2) + box('res', 8, 39, 134, 7) + box('si', 8, 25, 134, 14) + [19, 41, 63, 87, 109, 131].map(x => box('cu', x - 3, 25, 6, 14, 0, 1) + dot('al', x, 20, 4.6)).join('');
// 記憶體疊在邏輯旁邊、共用中介層；電從基板下方往上送進邏輯晶粒
const hbmBackside = () => box('board', 8, 72, 134, 10) + balls(12, 68.5, 126, 12, 3.2) + box('si', 10, 57, 130, 8) + balls(16, 54, 40, 6, 2.2) + balls(68, 54, 68, 9, 2.2) + stack(16, 51.5, 40, 6.4, 6, 'hbm', 1) + [24, 36, 48].map(x => line(`M${x} 51V8`, '#c2410c', 1.8)).join('')
  + box('die', 68, 34, 68, 17.5) + [82, 102, 122].map(x => go(x, 84, x, 41, '#6d28d9', 2.2)).join('');

export const PICTORIALS = { czEpiWafer, logicMemory, floatZone, powerMmwave, soiLayers, soiUses, hexGan, evPowerOptic, carrierBond, hbmBackside, copVoid, pullRate, slipLines, ringBoat, grindCrack, stressRelief, sandToPoly, ingotToWafer, waferSizes, specialWafers, scheilIngots };
export { sandToPoly, ingotToWafer, waferSizes, specialWafers, scheilIngots };
