// ch00 的段落實物示意圖繪製函式（自 pictorials.js 依章拆出，函式內容未改）；共用配色與工具在 pictorials/shared.js。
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
  BLUE_XL,
  AMBER,
  AMBER_L,
  AMBER_XL,
  PINK,
  PINK_L,
  RED,
  SI,
  LIGHT,
  tools,
  factory,
  waferTop,
  METAL_GATE,
  COPPER,
  DIE_C,
  card,
  fullDies,
  GLYPHS,
  glyph,
  headline
} from './shared.js';


// ch00 誰負責什麼：設計、製造、封測三段；IDM 括號只跨設計與製造，供應商只供應製造段（技術審查修正）
function industryMap(spec, en, kit) {
  const { L, t, para, arrow, icon } = tools(spec, en, kit);
  let svg = '';
  const idmName = para(216, 20, L('idm'), 400, 12.5, INK, 'middle', 700);
  const idmDesc = para(216, 20 + idmName.height + 2, L('idmDoes'), 400, 11, INK_2);
  const yb = 20 + idmName.height + idmDesc.height + 4;
  svg += idmName.svg + idmDesc.svg + `<path d="M18 ${yb + 9} V${yb} H414 V${yb + 9}" fill="none" stroke="${PINK}" stroke-width="1.6"/>`;
  const yz = yb + 18;
  const zones = [[16, 'zoneDesign'], [224, 'zoneMake'], [432, 'zoneTest']];
  // 各段名稱與說明，先算高度再畫底框
  const fabless = [para(112, yz + 122, L('fabless'), 176, 11.5, INK, 'middle', 700)];
  fabless.push(para(112, yz + 122 + fabless[0].height + 2, L('fablessDoes'), 176, 10.5));
  const foundry = [para(270, yz + 122, L('foundry'), 96, 11.5, INK, 'middle', 700)];
  foundry.push(para(270, yz + 122 + foundry[0].height + 2, L('foundryDoes'), 96, 10.5));
  const idmFab = [para(370, yz + 122, L('idmShort'), 96, 11.5, INK, 'middle', 700)];
  idmFab.push(para(370, yz + 122 + idmFab[0].height + 2, L('idmMakes'), 84, 10.5));
  const osat = [para(528, yz + 122, L('osat'), 176, 11.5, INK, 'middle', 700)];
  osat.push(para(528, yz + 122 + osat[0].height + 2, L('osatDoes'), 176, 10.5));
  const textH = Math.max(...[fabless, foundry, idmFab, osat].map(([a, b]) => a.height + b.height + 2));
  const zoneBottom = yz + 112 + textH + 12;
  zones.forEach(([x, key]) => {
    svg += `<rect x="${x}" y="${yz}" width="192" height="${zoneBottom - yz}" rx="8" fill="${LIGHT}" stroke="${LINE}"/>` + t(x + 96, yz + 20, L(key), 12.5, TEAL, 'middle', 700);
  });
  // 設計：電腦上畫電路，旁邊一座打叉的小廠房（沒有自己的工廠）
  svg += `<rect x="74" y="${yz + 36}" width="76" height="50" rx="4" fill="${BLUE_XL}" stroke="${BLUE}" stroke-width="1.3"/><path d="M104 ${yz + 86} v8 M94 ${yz + 95} h20" stroke="${BLUE}" stroke-width="1.3"/>`
    + `<path d="M84 ${yz + 50} h20 v14 h16 M108 ${yz + 46} h30 M88 ${yz + 74} h44 M124 ${yz + 56} v18" fill="none" stroke="${TEAL}" stroke-width="1.4"/>`
    + factory(160, yz + 66, 30, 24, '#ffffff', MUTED) + `<path d="M158 ${yz + 64} l34 28 M192 ${yz + 64} l-34 28" stroke="${RED}" stroke-width="1.8"/>`;
  // IDM 也自己設計：括號下的設計段放一個 IDM 小標記，避免讀成「IDM＝設計公司＋代工廠」（審查意見）
  svg += `<rect x="24" y="${yz + 34}" width="40" height="18" rx="9" fill="${PINK_L}" stroke="${PINK}"/>` + t(44, yz + 47, L('idmShort'), 10, PINK, 'middle', 700);
  // 製造：代工廠與 IDM 都有晶圓廠
  svg += factory(240, yz + 40, 60, 48, BLUE_XL, BLUE) + waferTop(296, yz + 86, 11, TEAL_XL, TEAL)
    + factory(340, yz + 40, 60, 48, PINK_L, PINK) + waferTop(396, yz + 86, 11, TEAL_XL, TEAL)
    + arrow(152, yz + 60, 236, yz + 60, TEAL, 1.6);
  // 兩座廠房的晶圓都送往封測：從兩座廠房下方匯合後指向封測段（審查意見：原本只從 IDM 出發）
  svg += `<path d="M262 ${yz + 89} V${yz + 104} H420 V${yz + 64} M362 ${yz + 89} V${yz + 104}" fill="none" stroke="${TEAL}" stroke-width="1.6"/>`;
  // 封測：晶圓 → 切開的晶粒 → 封裝後的晶片
  svg += waferTop(470, yz + 64, 18, '#e2e8f0', INK_2) + [-8, 0, 8].flatMap(dx => [-8, 0, 8].map(dy => `<rect x="${466 + dx - 3}" y="${yz + 60 + dy - 3}" width="6" height="6" fill="${TEAL_L}" stroke="${TEAL}" stroke-width=".6"/>`)).join('')
    + arrow(492, yz + 64, 506, yz + 64, TEAL, 1.3)
    + `<rect x="511" y="${yz + 57}" width="14" height="14" fill="${TEAL_L}" stroke="${TEAL}"/>` + arrow(530, yz + 64, 544, yz + 64, TEAL, 1.3)
    + `<rect x="550" y="${yz + 52}" width="40" height="24" rx="3" fill="#334155"/>${[556, 564, 572, 580].map(x => `<path d="M${x} ${yz + 76} v6 M${x} ${yz + 52} v-6" stroke="${INK_2}" stroke-width="1.6"/>`).join('')}`
    + arrow(420, yz + 64, 448, yz + 64, TEAL, 1.6);
  svg += [fabless, foundry, idmFab, osat].map(([a, b]) => a.svg + b.svg).join('');
  // 設備與材料供應商：箭頭只指向製造段的兩座廠房
  const ys = zoneBottom + 30;
  const supplier = para(30, ys + 20, L('suppliers'), 196, 12, INK, 'start', 700);
  const supplies = para(30, ys + 20 + supplier.height, L('supplies'), 196, 10.5, INK_2, 'start');
  const bandH = Math.max(52, 20 + supplier.height + supplies.height);
  svg += `<rect x="16" y="${ys}" width="608" height="${bandH}" rx="8" fill="${AMBER_XL}" stroke="${AMBER}"/>` + supplier.svg + supplies.svg
    + ['furnace', 'drop', 'gas-cylinder', 'wafer'].map((name, i) => icon(name, 250 + i * 32, ys + bandH / 2 - 11, 22, AMBER)).join('')
    + arrow(270, ys - 2, 270, zoneBottom + 4, AMBER, 1.5) + arrow(370, ys - 2, 370, zoneBottom + 4, AMBER, 1.5);
  return { svg, height: Math.ceil(ys + bandH + 14) };
}

// ch00 一片晶圓的旅程：三張數據卡。數量沿用正文的文字說法，不換成阿拉伯數字；月份畫成沒有數字的月曆
function scaleTiles(spec, en, kit) {
  const { L, para, icon } = tools(spec, en, kit);
  const y0 = 12, cw = 196, gap = 10, bs = en ? 15 : 18;
  const cards = [['transistor', 'chipLead', 'transistors', 'unitTr'], ['route', 'waferLead', 'steps', 'unitSt'], ['calendar', null, 'months', 'usable']];
  const parts = cards.map(([ic, lead, big, tail]) => ({ ic, lead, big, tail, lp: lead ? para(0, 0, L(lead), cw - 60, 10.5) : { height: 0 }, bp: para(0, 0, L(big), cw - 28, bs), tp: para(0, 0, L(tail), cw - 28, 11) }));
  const top = Math.max(38, ...parts.map(p => p.lp.height + 14));
  const h = Math.max(...parts.map(p => top + 10 + p.bp.height + p.tp.height)) + 12;
  let svg = '';
  parts.forEach(({ ic, lead, big, tail, bp }, i) => {
    const x = 16 + i * (cw + gap), by = y0 + top + 10 + bs;
    svg += card(x, y0, cw, h, TEAL_XL, TEAL) + (GLYPHS[ic] ? glyph : icon)(ic, x + 12, y0 + 10, 26, TEAL);
    if (lead) svg += para(x + 46, y0 + 24, L(lead), cw - 60, 10.5, INK_2, 'start', 600).svg;
    svg += para(x + 14, by, L(big), cw - 28, bs, TEAL, 'start', 800).svg + para(x + 14, by + bp.height - bs * 1.3 + 18, L(tail), cw - 28, 11, INK, 'start', 600).svg;
  });
  return { svg, height: y0 + h + 8 };
}

// ch00 前段與後段：上排是最常見的分法，前段＝晶圓製造、後段＝封裝與測試；下排把前段的晶圓放大成剖面，
// 說明晶圓廠內部的另一種用法（FEOL 做電晶體、BEOL 做金屬導線）。技術審查修正：後段只畫到「可以焊到電路板上的晶片」，
// 焊上電路板不算後段的一步；接觸窗畫成細柱但不標、不畫 MOL；不寫章號。取代原本的兩欄方框圖，八項資訊都保留
function frontBack(spec, en, kit) {
  const { L, t, para, arrow, icon } = tools(spec, en, kit);
  const y0 = 12, y1 = y0 + 18;
  const fn = para(114, y1 + 50, L('feNote'), 176, 10.5, INK, 'start', 600);
  const mt = para(114, y1 + 56 + fn.height, L('most'), 176, 10.5, TEAL, 'start', 700);
  const mo = para(134, y1 + 64 + fn.height + mt.height, L('months'), 156, 10.5, TEAL, 'start', 600);
  // 卡片高度跟著左欄文字走，英文換行變多時不會讓最後一行壓到框線
  const ph = Math.max(132, 64 + fn.height + mt.height + mo.height + 14);
  const head = (x, y, k, sub, c) => headline(kit, x, y, L(k), L(sub), c);
  let svg = t(16, y0 + 8, L('common'), 10.5, MUTED, 'start', 700);
  // 左：前段，一片晶圓與花費的時間
  const wx = 66, wy = y1 + 82;
  svg += card(16, y1, 284, ph, '#ffffff', BLUE) + head(30, y1 + 22, 'fe', 'feSub', BLUE)
    + waferTop(wx, wy, 34, '#f8fafc') + fullDies(wx, wy, 30, 6).map(c => `<rect x="${c.x + 0.8}" y="${c.y + 0.8}" width="${c.s - 1.6}" height="${c.s - 1.6}" fill="${BLUE_L}" stroke="${BLUE}" stroke-width=".5"/>`).join('');
  svg += fn.svg + mt.svg + icon('clock', 114, y1 + 52 + fn.height + mt.height, 16, TEAL) + mo.svg;
  // 右：後段，測試 → 切割 → 封裝 → 可以焊到電路板上的晶片
  const rx = 316, sy = y1 + 46;
  svg += card(rx, y1, 308, ph, '#ffffff', AMBER) + head(rx + 14, y1 + 22, 'be', 'beSub', AMBER);
  const steps = [
    x => `<rect x="${x + 4}" y="${sy}" width="40" height="6" rx="1" fill="${INK_2}"/>` + [14, 24, 34].map(d => `<path d="M${x + d} ${sy + 6} l-3 16" stroke="${INK}" stroke-width="1.2"/>`).join('') + `<ellipse cx="${x + 24}" cy="${sy + 26}" rx="22" ry="5" fill="#f8fafc" stroke="${INK_2}"/>`,
    x => `<ellipse cx="${x + 24}" cy="${sy + 26}" rx="22" ry="5" fill="#f8fafc" stroke="${INK_2}"/><path d="M${x + 24} ${sy + 22} v9" stroke="${RED}" stroke-width="1.6"/><circle cx="${x + 24}" cy="${sy + 11}" r="11" fill="#cbd5e1" stroke="${INK_2}"/><circle cx="${x + 24}" cy="${sy + 11}" r="3" fill="#ffffff" stroke="${INK_2}"/>`,
    x => `<rect x="${x + 4}" y="${sy + 22}" width="40" height="6" fill="${SI}" stroke="${INK_2}"/><rect x="${x + 14}" y="${sy + 16}" width="20" height="6" fill="${DIE_C}" stroke="${INK_2}"/><path d="M${x + 8} ${sy + 22} V${sy + 10} H${x + 40} V${sy + 22}" fill="none" stroke="${INK_2}"/>`,
    x => `<rect x="${x + 6}" y="${sy + 6}" width="36" height="24" rx="2" fill="#475569"/>` + [12, 20, 28, 36].map(d => `<path d="M${x + d} ${sy + 30} v4 M${x + d} ${sy + 6} v-4" stroke="${INK_2}" stroke-width="1.4"/>`).join('')
  ];
  ['test', 'cut', 'pack'].forEach((k, i) => { const x = rx + 14 + i * 64; svg += steps[i](x) + t(x + 24, sy + 52, L(k), 10.5, INK, 'middle', 600) + arrow(x + 50, sy + 18, x + 62, sy + 18, AMBER, 1.3); });
  svg += steps[3](rx + 206) + para(rx + 232, sy + 52, L('chip'), 100, 10, INK, 'middle', 600).svg;
  // 放大框：從前段的晶圓拉出剖面，說明晶圓廠內部的 FEOL／BEOL
  const y2 = y1 + ph + 26, zh2 = 124;
  svg += `<path d="M${wx - 24} ${wy + 24} L16 ${y2} M${wx + 24} ${wy + 24} L132 ${y2}" stroke="${MUTED}" stroke-dasharray="3 3"/>`
    + `<rect x="16" y="${y2}" width="608" height="${zh2}" rx="8" fill="${TEAL_XL}" stroke="${TEAL}" stroke-dasharray="5 3"/>` + t(28, y2 + 18, L('inside'), 11, TEAL, 'start', 700);
  const cs = 40, ce = 380, sb = y2 + 112;
  svg += `<rect x="${cs}" y="${sb - 18}" width="${ce - cs}" height="18" fill="${SI}" stroke="${INK_2}"/>`;
  const gates = [70, 130, 190, 250, 310];
  svg += gates.map(g => `<rect x="${g - 14}" y="${sb - 18}" width="8" height="5" fill="${TEAL_L}"/><rect x="${g + 6}" y="${sb - 18}" width="8" height="5" fill="${TEAL_L}"/><rect x="${g - 6}" y="${sb - 30}" width="12" height="12" fill="${METAL_GATE}"/>`).join('');
  svg += gates.map(g => `<path d="M${g - 10} ${sb - 18} V${sb - 42} M${g} ${sb - 30} V${sb - 42} M${g + 10} ${sb - 18} V${sb - 42}" stroke="${INK_2}" stroke-width="1.2"/>`).join('');
  const metal = (y, h, segs) => segs.map(([a, b]) => `<rect x="${a}" y="${y}" width="${b - a}" height="${h}" fill="${COPPER}" stroke="${RED}" stroke-width=".6"/>`).join('');
  // 第一層金屬：每顆電晶體的源極、閘極、汲極各接一小段，彼此分開；第二、三層才把不同電晶體的節點連起來（F1 審查修正：原本三根接觸連在同一段，等於短路）
  svg += metal(sb - 46, 4, gates.flatMap(g => [[g - 13, g - 7], [g - 3, g + 3], [g + 7, g + 13]])) + metal(sb - 60, 6, [[74, 136], [194, 256], [294, 372]]) + metal(sb - 80, 9, [[52, 210], [222, 376]]);
  svg += [[78, sb - 54, 8], [128, sb - 54, 8], [198, sb - 54, 8], [248, sb - 54, 8], [298, sb - 54, 8], [102, sb - 71, 11], [224, sb - 71, 11], [338, sb - 71, 11]].map(([x, y, h]) => `<rect x="${x}" y="${y}" width="4" height="${h}" fill="${AMBER}"/>`).join('');
  const bk = (y1b, y2b) => `<path d="M392 ${y1b} h8 V${y2b} h-8" fill="none" stroke="${TEAL}" stroke-width="1.4"/>`;
  svg += bk(sb - 80, sb - 46) + bk(sb - 31, sb) + t(410, sb - 66, L('beol'), 11, INK, 'start', 700) + t(410, sb - 52, L('beolD'), 10, INK_2, 'start') + t(410, sb - 17, L('feol'), 11, INK, 'start', 700) + t(410, sb - 3, L('feolD'), 10, INK_2, 'start');
  svg += t(320, y2 + zh2 + 20, L('ctx'), 10.5, INK_2, 'middle', 600);
  return { svg, height: y2 + zh2 + 30 };
}

// ch00 工廠裡的三個基本單位：Lot 是一盒晶圓、Route 是一條路線、Recipe 是某一站機台用的參數；比喻小圖各放在自己那一格下方。
// 技術審查修正：晶圓盒內晶圓分格平放、彼此不接觸；Recipe 畫成機台的參數畫面而不是手轉旋鈕，參數不填數值
function threeUnits(spec, en, kit) {
  const { L, t, para, breakAt, arrow } = tools(spec, en, kit);
  const y0 = 12, cw = 192, gap = 16, xs = [16, 16 + cw + gap, 16 + 2 * (cw + gap)];
  const cols = [['lot', 'lotDef', 'eggs'], ['route', 'routeDef', 'steps'], ['recipe', 'recipeDef', 'oven']];
  const def = (x, y, d, fill) => d === 'routeDef' ? breakAt(x, y, L(d), '的所有', cw - 24, 10, fill, 'start') : para(x, y, L(d), cw - 24, 10, fill, 'start');
  const defH = Math.max(...cols.map(([, d]) => def(0, 0, d).height));
  const anaH = Math.max(...cols.map(([, , a]) => para(0, 0, L(a), cw - 54, 10).height));
  const dy = y0 + 40 + defH, ay = dy + 104, h = ay - y0 + Math.max(24, anaH + 8) + 8;
  let svg = '';
  cols.forEach(([n, d], i) => { const x = xs[i]; svg += card(x, y0, cw, h) + t(x + 12, y0 + 20, L(n), 12.5, TEAL, 'start', 800) + def(x + 12, y0 + 38, d, INK_2).svg; });
  // Lot：密封晶圓盒，晶圓水平分格、彼此不接觸
  let x = xs[0];
  svg += `<rect x="${x + 22}" y="${dy + 8}" width="66" height="80" rx="6" fill="${TEAL_XL}" stroke="${INK_2}" stroke-width="2"/><path d="M${x + 42} ${dy + 8} v-6 h26 v6" fill="none" stroke="${INK_2}" stroke-width="1.6"/>`
    + Array.from({ length: 7 }, (_, k) => `<path d="M${x + 28} ${dy + 18 + k * 10} h-2 M${x + 84} ${dy + 18 + k * 10} h2" stroke="${INK_2}"/><path d="M${x + 31} ${dy + 18 + k * 10} h48" stroke="${TEAL}" stroke-width="2"/>`).join('');
  svg += t(x + 100, dy + 34, L('carrier'), 10.5, INK, 'start', 600) + `<path d="M${x + 98} ${dy + 30} L${x + 88} ${dy + 34}" stroke="${MUTED}" stroke-dasharray="2 2"/>` + para(x + 100, dy + 56, L('max'), cw - 104, 11, TEAL, 'start', 800).svg;
  svg += arrow(xs[0] + cw + 2, dy + 22, xs[1] + 12, dy + 22, TEAL, 1.4);
  // Route：一條路線上的步驟方塊，晶圓盒沿著箭頭前進；最後一格放大到右邊的 Recipe
  x = xs[1];
  const box = (bx, by, hi) => `<rect x="${bx}" y="${by}" width="24" height="16" rx="3" fill="${hi ? TEAL_L : '#ffffff'}" stroke="${hi ? TEAL : INK_2}" stroke-width="${hi ? 1.6 : 1}"/>`;
  const r1 = [x + 14, x + 58, x + 102, x + 146];
  svg += r1.map((bx, k) => box(bx, dy + 14, false) + (k < 3 ? arrow(bx + 26, dy + 22, bx + 42, dy + 22, INK_2, 1.1) : '')).join('')
    + `<path d="M${r1[3] + 12} ${dy + 32} V${dy + 60}" stroke="${INK_2}" stroke-width="1.1"/>` + arrow(r1[3] + 12, dy + 52, r1[3] + 12, dy + 62, INK_2, 1.1)
    + box(r1[3], dy + 64, true) + arrow(r1[3] - 2, dy + 72, r1[2] + 28, dy + 72, INK_2, 1.1) + box(r1[2], dy + 64, false) + arrow(r1[2] - 2, dy + 72, r1[1] + 28, dy + 72, INK_2, 1.1) + box(r1[1], dy + 64, false)
    + `<rect x="${r1[3] - 18}" y="${dy + 36}" width="22" height="24" rx="3" fill="${TEAL_XL}" stroke="${INK_2}" stroke-width="1.4"/>` + [43, 49, 55].map(y => `<path d="M${r1[3] - 14} ${dy + y - 2} h14" stroke="${TEAL}" stroke-width="1.6"/>`).join('');
  svg += `<path d="M${r1[3] + 24} ${dy + 64} L${xs[2] + 14} ${dy + 10} M${r1[3] + 24} ${dy + 80} L${xs[2] + 14} ${dy + 90}" stroke="${TEAL}" stroke-dasharray="3 3"/>`;
  // Recipe：機台的參數畫面，三個參數只留空格
  x = xs[2];
  svg += `<rect x="${x + 14}" y="${dy + 4}" width="${cw - 28}" height="90" rx="6" fill="#ffffff" stroke="${INK_2}" stroke-width="1.4"/><rect x="${x + 14}" y="${dy + 4}" width="${cw - 28}" height="12" rx="6" fill="${INK_2}"/>`
    + ['temp', 'time', 'gas'].map((k, j) => t(x + 24, dy + 38 + j * 22, L(k), 10.5, INK, 'start', 600) + `<rect x="${x + cw - 78}" y="${dy + 27 + j * 22}" width="56" height="15" rx="2" fill="${TEAL_XL}" stroke="${TEAL}"/>`).join('');
  // 比喻小圖：一盒雞蛋、食譜的步驟清單、烤箱的溫度與時間設定
  const glyphs = [
    gx => `<rect x="${gx}" y="${ay}" width="30" height="18" rx="3" fill="#ffffff" stroke="${MUTED}"/>` + [0, 1, 2].flatMap(c => [0, 1].map(r => `<ellipse cx="${gx + 6 + c * 9}" cy="${ay + 5 + r * 8}" rx="3.4" ry="3" fill="#fef3c7" stroke="${MUTED}" stroke-width=".7"/>`)).join(''),
    gx => `<rect x="${gx + 4}" y="${ay - 2}" width="22" height="22" rx="2" fill="#ffffff" stroke="${MUTED}"/>` + [0, 1, 2].map(r => `<path d="M${gx + 8} ${ay + 4 + r * 6} h3 M${gx + 13} ${ay + 4 + r * 6} h9" stroke="${MUTED}" stroke-width="1.2"/>`).join(''),
    gx => `<rect x="${gx}" y="${ay - 2}" width="30" height="22" rx="3" fill="#ffffff" stroke="${MUTED}"/><rect x="${gx + 4}" y="${ay + 6}" width="16" height="10" rx="1" fill="#fef3c7" stroke="${MUTED}" stroke-width=".7"/><circle cx="${gx + 25}" cy="${ay + 7}" r="2.4" fill="none" stroke="${MUTED}"/><circle cx="${gx + 25}" cy="${ay + 14}" r="2.4" fill="none" stroke="${MUTED}"/>`
  ];
  cols.forEach(([, , a], i) => { svg += glyphs[i](xs[i] + 12) + para(xs[i] + 50, ay + 10, L(a), cw - 54, 10, MUTED, 'start', 600).svg; });
  return { svg, height: y0 + h + 8 };
}

export const PICTORIALS = { industryMap, scaleTiles, frontBack, threeUnits };
export { industryMap, scaleTiles, frontBack, threeUnits };
