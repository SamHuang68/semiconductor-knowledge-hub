// ch03 的段落實物示意圖繪製函式（自 pictorials.js 依章拆出，函式內容未改）；共用配色與工具在 pictorials/shared.js。
// 章節頁經 section-diagrams.js 的 loadSectionDiagrams 只載入本章這一檔。
import {
  INK,
  INK_2,
  MUTED,
  LINE,
  TEAL,
  TEAL_XL,
  BLUE,
  BLUE_L,
  BLUE_XL,
  AMBER,
  AMBER_L,
  AMBER_XL,
  RED,
  SI,
  LIGHT,
  tools,
  waferTop,
  latticeIn,
  card,
  textW,
  midY,
  treeRow
} from './shared.js';


// ch03 從沙子到高純度多晶矽：上排沿用原本的純化步驟；下排是多晶與單晶的原子排列（一段一張圖，取代原本的流程方框）
// 2.25.0（第 3 階段 F 批）：A–D 文字不動，各加一張小圖；A 加上冶金級的純度、E 加上電子級的純度，改用「依正文數值繪製」。
// 技術審查修正：A 的電弧爐不畫氧氣；B 的氯化氫從下方進、含氯化合物從上方出；C 的雜質從塔頂與塔底兩處排出；D 是受熱表面上越積越厚的矽
function sandToPoly(spec, en, kit) {
  const { L, t, para, arrow, mark } = tools(spec, en, kit);
  let svg = '';
  const steps = [['metallurgical', 'metallurgicalNote'], ['hcl', 'hclNote'], ['distill', 'distillNote'], ['decompose', 'decomposeNote']];
  const w = 136, gap = (608 - 4 * w) / 3, art = 50;
  const chips = steps.map(([a, b], i) => {
    const x = 16 + i * (w + gap);
    const head = para(x + w / 2, 0, L(a), w - 16, 11.5, INK, 'middle', 700);
    const note = para(x + w / 2, 0, L(b), w - 16, 10.5, INK_2);
    return { x, a, b, h: 18 + art + head.height + note.height + (i === 0 ? 26 : 0) };
  });
  const rowH = Math.ceil(Math.max(...chips.map(c => c.h)));
  const icons = [
    // A 電弧爐：爐體裝著石英砂與碳，三根電極往下放電
    cx => `<path d="M${cx - 28} ${44} h56 l-7 24 h-42 z" fill="#e2e8f0" stroke="${INK_2}"/><path d="M${cx - 25} ${54} h50 l-4 13 h-42 z" fill="${AMBER_L}"/>`
      + [-12, 0, 12].map(dx => `<rect x="${cx + dx - 2.5}" y="${26}" width="5" height="24" fill="${INK_2}"/><path d="M${cx + dx} ${50} l-3 4 4 1 -3 4" fill="none" stroke="${RED}" stroke-width="1.2"/>`).join(''),
    // B 反應器：氯化氫從下方進，含氯化合物從上方出
    cx => `<rect x="${cx - 16}" y="${32}" width="32" height="34" rx="5" fill="#ffffff" stroke="${BLUE}" stroke-width="1.3"/><path d="M${cx - 13} ${56} h26 v7 h-26 z" fill="${SI}"/>`
      + [[-5, 50], [4, 44], [-2, 38]].map(([dx, y]) => `<circle cx="${cx + dx}" cy="${y}" r="2" fill="none" stroke="${BLUE}"/>`).join('') + arrow(cx - 26, 72, cx - 16, 62, BLUE, 1.3) + arrow(cx + 6, 32, cx + 18, 22, BLUE, 1.3),
    // C 蒸餾塔：含氯化合物從左側進料；雜質從塔頂與塔底排出（紅色，箭頭端畫出雜質小點），純化後的部分從右側取出（F2 審查修正：補上進料、分出雜質與產物）
    cx => `<rect x="${cx - 9}" y="${24}" width="18" height="46" rx="3" fill="#ffffff" stroke="${AMBER}" stroke-width="1.3"/>` + [32, 40, 48, 56, 64].map(y => `<path d="M${cx - 9} ${y} h18" stroke="${AMBER}" stroke-width=".7"/>`).join('')
      + arrow(cx - 30, 47, cx - 10, 47, INK_2, 1.3) + arrow(cx + 9, 47, cx + 26, 47, TEAL, 1.3)
      + arrow(cx + 9, 27, cx + 24, 27, RED, 1.3) + arrow(cx + 9, 67, cx + 24, 67, RED, 1.3)
      + [[29, 25], [32, 29], [29, 65], [32, 69]].map(([dx, y]) => `<circle cx="${cx + dx}" cy="${y}" r="1.5" fill="${RED}"/>`).join(''),
    // D 高溫分解：受熱的矽棒表面越積越厚
    cx => `<path d="M${cx - 30} ${72} V${34} a30 14 0 0 1 60 0 V${72}" fill="none" stroke="${MUTED}" stroke-dasharray="3 2"/><path d="M${cx - 12} ${70} V${36} H${cx + 12} V${70}" fill="none" stroke="${SI}" stroke-width="11" stroke-linejoin="round"/>`
      + `<path d="M${cx - 12} ${70} V${36} H${cx + 12} V${70}" fill="none" stroke="${RED}" stroke-width="2.4" stroke-linejoin="round"/>` + [-22, 22].map(dx => `<path d="M${cx + dx} ${62} q-2 -4 0 -8 q2 -4 0 -8" fill="none" stroke="${RED}" stroke-width=".9"/>`).join('')
  ];
  chips.forEach((c, i) => {
    const tone = [TEAL_XL, BLUE_XL, AMBER_XL, '#f1f5f9'][i];
    const stroke = [TEAL, BLUE, AMBER, INK_2][i];
    svg += `<rect x="${c.x}" y="20" width="${w}" height="${rowH}" rx="6" fill="${tone}" stroke="${stroke}" stroke-width="1.2"/>` + icons[i](c.x + w / 2);
    const head = para(c.x + w / 2, 20 + 18 + art, L(c.a), w - 16, 11.5, INK, 'middle', 700);
    const note = para(c.x + w / 2, 20 + 18 + art + head.height, L(c.b), w - 16, 10.5, INK_2);
    svg += head.svg + note.svg + mark(c.x + 2, 22, 'ABCD'[i]);
    if (i === 0) {
      const pw = textW(L('mgPurity'), 10.5) + 16, py = 20 + 18 + art + head.height + note.height - 4;
      svg += `<rect x="${c.x + (w - pw) / 2}" y="${py}" width="${pw}" height="18" rx="9" fill="${TEAL}"/>` + t(c.x + w / 2, py + 13, L('mgPurity'), 10.5, '#ffffff', 'middle', 700);
    }
    if (i < 3) svg += arrow(c.x + w + 2, 20 + rowH / 2, c.x + w + gap - 2, 20 + rowH / 2);
  });
  // 下排：右邊是電子級多晶矽（接在高溫分解之後），左邊是長晶後的單晶矽
  const top = 20 + rowH + 34;
  svg += arrow(16 + 3 * (w + gap) + w / 2, 20 + rowH + 2, 16 + 3 * (w + gap) + w / 2, top - 2);
  // 電子級多晶矽的純度放在 E 的副標下方；F 留同樣的高度，兩格的原子排列圖才對齊（2.25.0）
  const panel = (x, letter, title, note, grains, labels, badge = []) => {
    let out = `<rect x="${x}" y="${top}" width="294" height="0" rx="8" fill="#ffffff" stroke="${LINE}"/>`;
    const head = para(x + 147, top + 20, L(title), 270, 12, INK, 'middle', 700);
    const sub = para(x + 147, top + 20 + head.height, L(note), 270, 10.5, INK_2);
    out += head.svg + sub.svg;
    let y = top + 22 + head.height + sub.height;
    if (badge.length) {
      const pw = Math.max(...badge.map(b => textW(b, 11))) + 24;
      out += `<rect x="${x + 147 - pw / 2}" y="${y + 2}" width="${pw}" height="${8 + badge.length * 15}" rx="9" fill="${TEAL}"/>` + badge.map((b, i) => t(x + 147, y + 16 + i * 15, b, 11, '#ffffff', 'middle', 700)).join('');
    }
    y += 40;
    const box = { x: x + 14, y: y + 4, w: 132, h: 74 };
    out += `<rect x="${box.x}" y="${box.y}" width="${box.w}" height="${box.h}" fill="${LIGHT}" stroke="${INK_2}"/>`;
    for (const [poly, angle] of grains) {
      const abs = poly.map(([px, py]) => [box.x + px * box.w, box.y + py * box.h]);
      out += latticeIn(abs, angle, 9, BLUE);
      if (grains.length > 1) out += `<path d="M${abs.map(p => p.join(' ')).join(' L')} Z" fill="none" stroke="${RED}" stroke-width="1.1"/>`;
    }
    let ly = box.y + 12;
    labels.forEach(([key, size, fill, weight]) => { const p = para(x + 156, ly, L(key), 124, size, fill, 'start', weight); out += p.svg; ly += p.height + 4; });
    const bottom = Math.max(box.y + box.h, ly - 4) + 12;
    out = out.replace('height="0"', `height="${bottom - top}"`);
    return { svg: out + mark(x + 2, top + 2, letter), bottom };
  };
  const poly = panel(330, 'E', 'eg', 'egNote', [
    [[[0, 0], [0.38, 0], [0.32, 0.48], [0, 0.56]], 0], [[[0.38, 0], [1, 0], [1, 0.4], [0.62, 0.54], [0.32, 0.48]], 0.6],
    [[[0, 0.56], [0.32, 0.48], [0.42, 1], [0, 1]], -0.45], [[[0.32, 0.48], [0.62, 0.54], [0.72, 1], [0.42, 1]], 1.05], [[[0.62, 0.54], [1, 0.4], [1, 1], [0.72, 1]], 0.25]
  ], [['poly', 12, RED, 700], ['grains', 10.5, INK_2, 400]], [L('purity'), en ? `(${L('nines')})` : `（${L('nines')}）`]);
  const single = panel(16, 'F', 'growth', 'growthNote', [[[[0, 0], [1, 0], [1, 1], [0, 1]], 0]], [['single', 12, BLUE, 700], ['aligned', 10.5, INK_2, 400], ['waferSingle', 10.5, MUTED, 400]]);
  svg += poly.svg + single.svg;
  const mid = top + 40;
  svg += arrow(328, mid, 312, mid);
  return { svg, height: Math.ceil(Math.max(poly.bottom, single.bottom) + 10) };
}

// ch03 從晶棒到晶圓：六格小圖，標籤沿用原本流程方框；折成兩列，第二列由右往左
function ingotToWafer(spec, en, kit) {
  const { L, t, para, breakAt, arrow, mark, dim } = tools(spec, en, kit);
  const w = 186, gap = (608 - 3 * w) / 2;
  const art = [
    // 晶棒整形：切掉頭尾（虛線）、側面刻出晶格方向記號
    (x, y) => `<path d="M${x + 30} ${y + 30} l14 -6 v40 l-14 -6 z" fill="#e2e8f0" stroke="${MUTED}" stroke-dasharray="3 2"/><path d="M${x + 156} ${y + 30} l-14 -6 v40 l14 -6 z" fill="#e2e8f0" stroke="${MUTED}" stroke-dasharray="3 2"/>`
      + `<rect x="${x + 44}" y="${y + 24}" width="98" height="40" fill="${SI}" stroke="${INK_2}"/><ellipse cx="${x + 44}" cy="${y + 44}" rx="6" ry="20" fill="#cbd5e1" stroke="${INK_2}"/>`
      + `<path d="M${x + 52} ${y + 27} H${x + 136}" stroke="${BLUE}" stroke-width="2.2"/><path d="M${x + 44} ${y + 14} v60 M${x + 142} ${y + 14} v60" stroke="${RED}" stroke-width="1.2" stroke-dasharray="4 3"/>`,
    // 切片：多條平行線鋸同時穿過晶棒
    (x, y) => `<rect x="${x + 26}" y="${y + 26}" width="96" height="38" fill="${SI}" stroke="${INK_2}"/><ellipse cx="${x + 26}" cy="${y + 45}" rx="6" ry="19" fill="#cbd5e1" stroke="${INK_2}"/>`
      + Array.from({ length: 8 }, (_, i) => `<path d="M${x + 36 + i * 11} ${y + 14} V${y + 76}" stroke="${INK_2}" stroke-width="1"/>`).join('')
      + [0, 1, 2].map(i => `<ellipse cx="${x + 138 + i * 12}" cy="${y + 45}" rx="4" ry="19" fill="#e2e8f0" stroke="${INK_2}"/>`).join(''),
    // 研磨與倒角：表面磨平，直角邊緣磨成圓弧
    (x, y) => `<path d="M${x + 24} ${y + 32} H${x + 146} a12 12 0 0 1 0 24 H${x + 24} l4 -6 -4 -6 4 -6 -4 -6 z" fill="${SI}" stroke="${INK_2}"/><path d="M${x + 146} ${y + 32} h12 v24 h-12" fill="none" stroke="${RED}" stroke-dasharray="3 2"/>`
      + [60, 100].map(dx => `<path d="M${x + dx} ${y + 14} v12 M${x + dx - 4} ${y + 22} l4 4 4 -4 M${x + dx} ${y + 74} v-12 M${x + dx - 4} ${y + 66} l4 -4 4 4" fill="none" stroke="${TEAL}" stroke-width="1.3"/>`).join(''),
    // 蝕刻：左半是留下的表面損傷層（鋸齒），右半已被化學液去除
    (x, y) => `<path d="M${x + 24} ${y + 64} V${y + 40} ${Array.from({ length: 8 }, (_, i) => `L${x + 30 + i * 8} ${y + (i % 2 ? 40 : 33)}`).join(' ')} L${x + 92} ${y + 40} H${x + 162} V${y + 64} z" fill="${SI}" stroke="${INK_2}"/>`
      + [40, 60, 80].map(dx => `<path d="M${x + dx} ${y + 12} c-4 6 -4 9 0 9 s4 -3 0 -9" fill="${BLUE_L}" stroke="${BLUE}"/>`).join('')
      + `<path d="M${x + 92} ${y + 40} H${x + 162}" stroke="${TEAL}" stroke-width="2"/>`,
    // 拋光：表面像鏡子一樣平滑、反光
    (x, y) => `<ellipse cx="${x + 93}" cy="${y + 46}" rx="66" ry="22" fill="#e2e8f0" stroke="${INK_2}"/><path d="M${x + 60} ${y + 52} l18 -14 M${x + 74} ${y + 56} l22 -18 M${x + 98} ${y + 54} l12 -10" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round"/>`,
    // 清洗與檢驗：放大鏡檢查，合格打勾
    (x, y) => waferTop(x + 72, y + 44, 30, '#e2e8f0', INK_2) + `<circle cx="${x + 92}" cy="${y + 36}" r="15" fill="#ffffff" fill-opacity=".6" stroke="${TEAL}" stroke-width="2"/><path d="M${x + 103} ${y + 47} l14 14" stroke="${TEAL}" stroke-width="3" stroke-linecap="round"/>`
      + `<circle cx="${x + 138}" cy="${y + 22}" r="11" fill="${TEAL}"/><path d="M${x + 133} ${y + 22} l4 4 7 -8" fill="none" stroke="#ffffff" stroke-width="2"/>`
  ];
  const keys = [['shape', 'shapeNote'], ['slice', 'sliceNote'], ['lap', 'lapNote'], ['etch', 'etchNote'], ['polish', 'polishNote'], ['clean', 'cleanNote']];
  const textH = keys.map(([a, b]) => para(0, 0, L(a), w - 16, 12, INK, 'middle', 700).height + para(0, 0, L(b), w - 16, 10.5).height);
  const rowH = [0, 1].map(r => 90 + Math.max(...textH.slice(r * 3, r * 3 + 3)) + 12);
  let svg = '';
  keys.forEach(([a, b], i) => {
    const row = Math.floor(i / 3), col = row === 0 ? i : 2 - (i % 3);
    const x = 16 + col * (w + gap), y = 20 + (row ? rowH[0] + 30 : 0);
    svg += `<rect x="${x}" y="${y}" width="${w}" height="${rowH[row]}" rx="8" fill="#ffffff" stroke="${LINE}"/>` + art[i](x, y);
    const head = para(x + w / 2, y + 100, L(a), w - 16, 12, INK, 'middle', 700);
    svg += head.svg + para(x + w / 2, y + 100 + head.height, L(b), w - 16, 10.5).svg + mark(x + 2, y + 2, 'ABCDEF'[i]);
    if (i === 2) svg += arrow(x + w / 2, y + rowH[0] + 2, x + w / 2, y + rowH[0] + 28);
    else if (i < 5) svg += row === 0 ? arrow(x + w + 2, y + 46, x + w + gap - 2, y + 46) : arrow(x - 2, y + 46, x - gap + 2, y + 46);
  });
  // 2.25.0（第 3 階段 F 批）：第三列畫出成品晶圓上的 Notch、Wafer ID 與邊緣剖面。
  // 技術審查修正：Notch 與 F 格的晶圓同在下方；厚度只寫正文的「大約是 775 微米」，剖面不按比例
  const B = Math.ceil(20 + rowH[0] + 30 + rowH[1] + 18), cx = 82, cy = B + 64, r = 46;
  let band = card(16, B, 608, 132, '#ffffff', LINE) + waferTop(cx, cy, r, '#e2e8f0', INK_2);
  // 機台先找到 Notch，再把晶圓轉到固定方向：繞晶圓上緣的旋轉箭頭
  const R = r + 8, ang = d => d * Math.PI / 180, P = d => [cx + R * Math.cos(ang(d)), cy + R * Math.sin(ang(d))];
  const [sx, sy] = P(-150), [ex, ey] = P(-40);
  band += `<path d="M${sx.toFixed(1)} ${sy.toFixed(1)} A${R} ${R} 0 0 1 ${ex.toFixed(1)} ${ey.toFixed(1)}" fill="none" stroke="${TEAL}" stroke-width="1.6"/>` + arrow(ex - 6 * Math.sin(ang(40)), ey - 6 * Math.cos(ang(40)), ex, ey, TEAL, 1.6);
  // 兩個標籤接回正文原句：英文用正文的 and，整句與正文相同；中文在「把晶圓」前斷行（F2 審查修正）
  band += breakAt(150, B + 24, en ? `${L('find')} and ${L('rotate')}` : `${L('find')}，${L('rotate')}`, '把晶圓', 230, 10.5, INK, 'start', 600).svg;
  // Wafer ID：雷射刻在晶圓上的一組點陣編號
  band += Array.from({ length: 16 }, (_, k) => `<circle cx="${cx - 26 + (k % 8) * 2.4}" cy="${cy + 28 + Math.floor(k / 8) * 2.6}" r=".8" fill="${INK_2}"/>`).join('')
    + `<path d="M${cx - 22} ${cy + 33} L${cx - 40} ${B + 114}" stroke="${MUTED}" stroke-dasharray="2 2"/>` + t(24, B + 125, L('waferId'), 10.5, INK, 'start', 700);
  // Notch 放大圈：晶圓在邊緣線上方，V 形缺口往上凹
  const zx = 176, zy = B + 98, id = `notch-zoom-${en ? 'en' : 'zh'}`;
  band += `<clipPath id="${id}"><circle cx="${zx}" cy="${zy}" r="18"/></clipPath><g clip-path="url(#${id})"><rect x="${zx - 18}" y="${zy - 18}" width="36" height="36" fill="#ffffff"/>`
    + `<path d="M${zx - 18} ${zy - 18} H${zx + 18} V${zy + 4} H${zx + 6} L${zx} ${zy - 7} L${zx - 6} ${zy + 4} H${zx - 18} Z" fill="#e2e8f0" stroke="${INK_2}"/></g><circle cx="${zx}" cy="${zy}" r="18" fill="none" stroke="${TEAL}" stroke-width="1.6"/>`
    + `<path d="M${cx + 3} ${cy + r} L${zx - 18} ${zy + 2}" stroke="${MUTED}" stroke-dasharray="2 2"/>`
    + t(zx + 26, zy - 2, L('notch'), 11.5, TEAL, 'start', 800) + t(zx + 26, zy + 13, L('vNotch'), 10.5, INK_2, 'start', 600);
  // 邊緣剖面：左端是磨圓的邊緣，右端是斷開的示意線；厚度用尺寸線標示
  const ey0 = B + 52, ey1 = B + 78, ex0 = 452;
  band += `<path d="M${ex0} ${ey0} H600 l-4 6 4 7 -4 7 4 6 H${ex0} a13 13 0 0 1 0 -26 Z" fill="${SI}" stroke="${INK_2}"/><path d="M${ex0} ${ey1} a13 13 0 0 1 0 -26" fill="none" stroke="${TEAL}" stroke-width="2.2"/>`
    + t(432, ey0 - 12, L('round'), 10.5, TEAL, 'start', 700) + dim(480, ey0, 480, ey1, INK) + t(480, ey1 + 20, L('thick'), 10.5, INK, 'middle', 700);
  return { svg: svg + band, height: B + 140 };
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

// ch03 特殊晶圓：拋光、磊晶、SOI 三種剖面，未按比例但保留相對厚薄；磊晶層與基板同為單晶矽，用同色系加交界線（技術審查修正）
function specialWafers(spec, en, kit) {
  const { L, t, para, breakAt, arrow } = tools(spec, en, kit);
  let svg = '';
  const cols = [16, 224, 432];
  const top = 30, blockW = 96;
  // 引線：從層的右緣拉到右側，標籤上下錯開，避免薄層的標籤擠在一起
  const lead = (xr, yLayer, yLabel, key) => { const p = para(xr + 18, yLabel + 4, L(key), 66, 10.5, INK_2, 'start'); return `<path d="M${xr} ${yLayer} H${xr + 8} V${yLabel} H${xr + 14}" fill="none" stroke="${MUTED}" stroke-dasharray="2 2"/>${p.svg}`; };
  // 拋光晶圓：一整塊單晶矽
  let x = cols[0] + 8;
  svg += `<rect x="${x}" y="${top + 26}" width="${blockW}" height="56" fill="${SI}" stroke="${INK_2}"/>`;
  // 磊晶晶圓：同樣的拋光晶圓，表面再長一層薄的單晶矽
  x = cols[1] + 8;
  svg += `<rect x="${x}" y="${top + 34}" width="${blockW}" height="48" fill="${SI}" stroke="${INK_2}"/><rect x="${x}" y="${top + 26}" width="${blockW}" height="8" fill="#c7d7e2" stroke="${INK_2}"/><path d="M${x} ${top + 34} h${blockW}" stroke="${TEAL}" stroke-width="1.4" stroke-dasharray="4 2"/>`
    + lead(x + blockW, top + 30, top + 22, 'epiLayer');
  // SOI：薄矽／絕緣層／矽（支撐基板最厚）
  x = cols[2] + 8;
  svg += `<rect x="${x}" y="${top + 42}" width="${blockW}" height="40" fill="${SI}" stroke="${INK_2}"/><rect x="${x}" y="${top + 34}" width="${blockW}" height="8" fill="${AMBER_XL}" stroke="${AMBER}"/><rect x="${x}" y="${top + 26}" width="${blockW}" height="8" fill="${SI}" stroke="${INK_2}"/>`
    + lead(x + blockW, top + 30, top + 6, 'thinSi') + lead(x + blockW, top + 38, top + 40, 'insulator') + lead(x + blockW, top + 62, top + 74, 'siBase');
  const texts = [['polished', []], ['epi', ['epiNote']], ['soi', ['soiNote', 'soiLeak', 'soiUse']]];
  let bottom = 0;
  texts.forEach(([title, notes], i) => {
    let y = top + 108;
    const head = para(cols[i] + 96, y, L(title), 180, 12.5, INK, 'middle', 700);
    svg += head.svg; y += head.height + 2;
    for (const key of notes) { const p = para(cols[i] + 96, y, L(key), 180, 11, INK_2); svg += p.svg; y += p.height + 1; }
    bottom = Math.max(bottom, y);
  });
  // 2.25.0（第 3 階段 F 批）：下方加「工廠裡很多晶圓不是產品」。批次式機台的晶舟裡，產品晶圓連成一組，空位用擋片補滿；
  // 控片拿去量測台檢查機台狀態。用過的控片和擋片從晶舟送去研磨，成為再生晶圓，再回到晶舟
  // （F2 審查修正：原本只有控片走到研磨，迴圈也沒有回到控片與擋片）
  const B = Math.ceil(bottom + 14), bx0 = 204, bx1 = 252, sy = j => B + 48 + j * 8;
  svg += card(16, B, 608, 200, LIGHT, LINE) + t(28, B + 20, L('notProduct'), 12, INK, 'start', 800)
    + `<rect x="${bx0 - 6}" y="${B + 40}" width="${bx1 - bx0 + 12}" height="5" fill="${INK_2}"/><rect x="${bx0 - 6}" y="${sy(12) + 6}" width="${bx1 - bx0 + 12}" height="5" fill="${INK_2}"/>`
    + `<path d="M${bx0 - 3} ${B + 45} V${sy(12) + 6} M${bx1 + 3} ${B + 45} V${sy(12) + 6}" stroke="${INK_2}" stroke-width="2"/>`
    + Array.from({ length: 13 }, (_, j) => `<path d="M${bx0} ${sy(j)} H${bx1}" stroke="${j < 2 || j > 9 ? '#94a3b8' : j === 2 ? BLUE : TEAL}" stroke-width="3" stroke-linecap="round"/>`).join('');
  const bracket = (j0, j1, key, color) => { const m = (sy(j0) + sy(j1)) / 2; return `<path d="M${bx0 - 10} ${sy(j0) - 2} h-4 V${sy(j1) + 2} h4" fill="none" stroke="${color}" stroke-width="1.3"/>` + t(bx0 - 20, m + 4, L(key), 10.5, color, 'end', 700); };
  svg += bracket(0, 1, 'dummy', MUTED) + bracket(3, 9, 'product', TEAL) + bracket(10, 12, 'dummy', MUTED);
  const f1 = breakAt(262, B + 92, en ? L('full1') : `${L('full1')}，`, '放滿', 124, 10.5, INK_2, 'start', 400);
  svg += f1.svg + para(262, B + 92 + f1.height, L('full2'), 124, 10.5, INK_2, 'start').svg;
  // 控片：從晶舟拿去量測台
  svg += arrow(bx1 + 6, sy(2), 414, sy(2), BLUE, 1.4) + t(262, sy(2) - 6, L('monitor'), 10.5, BLUE, 'start', 700)
    + `<rect x="420" y="${B + 44}" width="70" height="42" rx="4" fill="#ffffff" stroke="${INK_2}"/><rect x="436" y="${B + 50}" width="12" height="10" fill="${INK_2}"/><path d="M442 ${B + 60} V${B + 72}" stroke="${BLUE}" stroke-dasharray="2 2"/>`
    + `<path d="M428 ${B + 74} H458" stroke="${BLUE}" stroke-width="3" stroke-linecap="round"/><circle cx="474" cy="${B + 62}" r="9" fill="#ffffff" stroke="${TEAL}" stroke-width="1.4"/><path d="M474 ${B + 62} l5 -5" stroke="${TEAL}" stroke-width="1.6" stroke-linecap="round"/>`;
  const ck = para(455, B + 102, L('check'), 130, 10.5, INK, 'middle', 700);
  svg += ck.svg + para(455, B + 102 + ck.height, L('measure'), 130, 10, INK_2).svg;
  // 用過的控片和擋片：從晶舟底部沿下緣送到右側研磨；再生晶圓沿上緣回到晶舟頂部
  svg += `<circle cx="580" cy="${B + 70}" r="20" fill="#e2e8f0" stroke="${INK_2}"/><circle cx="586" cy="${B + 64}" r="8" fill="#ffffff" stroke="${INK_2}"/><path d="M566 ${B + 82} a16 16 0 0 0 22 4" fill="none" stroke="${TEAL}" stroke-width="1.4"/><path d="M588 ${B + 86} l-6 -1 3 5 z" fill="${TEAL}"/>`
    + breakAt(578, B + 108, L('reclaim'), '回收', 70, 10, INK_2, 'middle', 400).svg
    + `<path d="M228 ${sy(12) + 11} V${B + 176} H616 V${B + 70} H608" fill="none" stroke="${MUTED}" stroke-width="1.3"/>` + arrow(610, B + 70, 602, B + 70, MUTED, 1.3)
    + t(420, B + 192, L('used'), 10.5, INK_2, 'middle', 600)
    + `<path d="M580 ${B + 49} V${B + 30} H228 V${B + 34}" fill="none" stroke="${TEAL}" stroke-width="1.3"/>` + arrow(228, B + 31, 228, B + 39, TEAL, 1.3)
    + t(404, B + 25, L('reclaimed'), 10.5, TEAL, 'middle', 800);
  return { svg, height: B + 208 };
}

// ch03 定量物理定律：第一列照搬原本的分支圖；第二列把「Scheil 摻質偏析」那一支展開成三根晶棒，
// 顏色越深表示摻質越濃，依 Scheil 式 C/C(頭端) = (1 − fs)^(k0 − 1) 計算，畫到晶棒約九成處；每根以自己的頭端為基準
function scheilIngots(spec, en, kit) {
  const { L, t, para, arrow } = tools(spec, en, kit);
  const tree = treeRow(L, para, arrow, 12, 'root', [['b1', 'l1'], ['b2', 'l2'], ['b3', 'l3']], 1);
  const py = tree.bottom + 18, x0 = 170, len = 280, ih = 22, ys = [0, 1, 2].map(i => py + 52 + i * 36), ph = ys[2] + ih + 16 - py;
  const rows = [['boron', 'vB', 0.8], ['phos', 'vP', 0.35], ['arsenic', 'vAs', 0.3]];
  const lo = [186, 230, 253], hi = [7, 89, 133], mix = u => `rgb(${lo.map((c, j) => Math.round(c + (hi[j] - c) * u)).join(',')})`;
  const shade = (k0, fs) => mix(Math.min(1, Math.log10(Math.pow(1 - fs, k0 - 1)) / Math.log10(5)));
  const id = `scheil-${en ? 'en' : 'zh'}`;
  let svg = tree.zoom(py) + tree.svg + `<defs>${rows.map(([, , k0], i) => `<linearGradient id="${id}-${i}" x1="0" x2="1">${[0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9].map(fs => `<stop offset="${(fs / 0.9).toFixed(3)}" stop-color="${shade(k0, fs)}"/>`).join('')}</linearGradient>`).join('')}</defs>`
    + card(16, py, 608, ph, '#ffffff', AMBER) + t(30, py + 20, L('b2'), 12, AMBER, 'start', 800)
    + t(104, py + 40, L('coef'), 10.5, MUTED, 'start', 700) + t(x0 + len, py + 40, L('tail'), 10.5, INK_2, 'middle', 700);
  // 圖例：顏色越深表示摻質越濃（F2 審查修正：避免把深淺讀成電阻率）
  const kx = 300 + textW(L('dopant'), 10.5) + 8;
  svg += `<defs><linearGradient id="${id}-key" x1="0" x2="1"><stop offset="0" stop-color="${mix(0)}"/><stop offset="1" stop-color="${mix(1)}"/></linearGradient></defs>`
    + t(300, py + 40, L('dopant'), 10.5, MUTED, 'start', 700) + `<rect x="${kx}" y="${py + 31}" width="56" height="10" fill="url(#${id}-key)" stroke="${INK_2}" stroke-width=".6"/>`;
  rows.forEach(([n, v, k0], i) => {
    const y = ys[i];
    svg += t(30, y + 15, L(n), 11.5, INK, 'start', 700) + t(104, y + 15, L(v), 11, INK_2, 'start', 600)
      + `<path d="M${x0} ${y} L${x0 - 14} ${y + ih / 2 - 3} h-8 v6 h8 L${x0} ${y + ih} Z" fill="${shade(k0, 0)}" stroke="${INK_2}"/>`
      + `<rect x="${x0}" y="${y}" width="${len}" height="${ih}" fill="url(#${id}-${i})" stroke="${INK_2}"/><ellipse cx="${x0 + len}" cy="${y + ih / 2}" rx="4" ry="${ih / 2}" fill="${shade(k0, 0.9)}" stroke="${INK_2}"/>`;
  });
  svg += para(468, ys[0] + 15, L('flat'), 150, 10.5, INK, 'start', 600).svg;
  const rp = para(0, 0, L('rich'), 136, 10.5), rm = (ys[1] + ys[2] + ih) / 2;
  svg += `<path d="M460 ${ys[1]} h6 V${ys[2] + ih} h-6" fill="none" stroke="${BLUE}" stroke-width="1.4"/>` + para(476, midY(rm, rp.height, 10.5), L('rich'), 136, 10.5, BLUE, 'start', 700).svg;
  return { svg, height: py + ph + 8 };
}

export const PICTORIALS = { sandToPoly, ingotToWafer, waferSizes, specialWafers, scheilIngots };
export { sandToPoly, ingotToWafer, waferSizes, specialWafers, scheilIngots };
