// ch19 的段落實物示意圖繪製函式（自 pictorials.js 依章拆出，函式內容未改）；共用配色與工具在 pictorials/shared.js。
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
  RED,
  SI,
  LIGHT,
  tools,
  waferTop,
  COPPER,
  AL,
  PLASMA,
  VIOLET,
  GREEN,
  SI_CH,
  METAL_GATE,
  DIE_C,
  ORANGE_L,
  card,
  tick,
  xmark,
  seeded,
  fullDies,
  glyph,
  textW,
  treeRow,
  BAD_S,
  barcode,
  mapWafer,
  dieAt,
  rot90,
  nozzle
} from './shared.js';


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

// ch19 晶圓測試、探針卡與 3D KGD 條例總覽：五欄側視示意。技術審查修正：不用欄距暗示節距，探針疏密只做定性示意；
// 每格只放一個節距與一個針數（取自正文表格）；懸臂式的節距在 2.23.0 正文校勘後補上，用正文原句標明是細節距產品的值；
// 內建自我測試畫成晶粒內的一塊電路區塊；不放 Cobra 等商用名稱
function probeCards(spec, en, kit) {
  const { L, t, para, lines, breakAt } = tools(spec, en, kit);
  const cw = 114, gap = (608 - 5 * cw) / 4, y0 = 12;
  const cols = [
    ['watCard', [['kelvin', INK, 600], ['pcm', TEAL, 600], ['pinsW', INK_2, 400]]],
    ['cantilever', [['scrub', INK, 600, '較大'], ['wbPad', TEAL, 600], ['pitchC', INK, 700, ['細節距', '≥']], ['pinsC', INK_2, 400]]],
    ['vertName', [['buckled', INK, 600], ['flipBump', TEAL, 600], ['pitchV', INK, 700], ['pinsV', INK_2, 400]]],
    ['memsName', [['memsNeedle', INK, 600], ['ubump', TEAL, 600], ['pitchM', INK, 700], ['pinsM', INK_2, 400]]],
    ['preBond', [['bondPad', INK, 600], ['noProbe', RED, 700], ['sacrificial', AMBER, 600], ['bist', TEAL, 600]]]
  ];
  const name = k => k === 'vertName' && en ? `${L('vertName')} / ${L('pogo')}` : L(k);
  const text = k => k === 'noProbe' ? (en ? `${L('noProbe')}: ${L('prohibited')}` : `${L('prohibited')}${L('noProbe')}`) : L(k);
  const head = (x, y, k) => k === 'vertName' ? breakAt(x, y, name(k), '彈簧', cw - 10, 11, INK, 'middle', 700) : para(x, y, name(k), cw - 10, 11, INK, 'middle', 700);
  const th = Math.max(...cols.map(([k]) => head(0, 0, k).height));
  const ya = y0 + 12 + th + 4;
  const bar = x => `<rect x="${x + 10}" y="${ya + 2}" width="94" height="10" rx="2" fill="${INK_2}"/>`;
  const wafer = x => `<rect x="${x + 6}" y="${ya + 80}" width="102" height="12" fill="${SI}" stroke="${INK_2}"/>`;
  const die = (x, x1, x2, y = ya + 66, h = 14) => `<rect x="${x + x1}" y="${y}" width="${x2 - x1}" height="${h}" fill="${DIE_C}" stroke="${INK_2}"/>`;
  const art = [
    // 切割道上的測試鍵和晶粒表面同高；兩組 Force/Sense 探針各落在一個測試鍵上
    x => bar(x) + wafer(x) + die(x, 8, 106) + `<path d="M${x + 48} ${ya + 66} v14 M${x + 66} ${ya + 66} v14" stroke="${MUTED}" stroke-dasharray="2 2"/>`
      + `<rect x="${x + 50}" y="${ya + 63}" width="6" height="3" fill="${COPPER}" stroke="${RED}" stroke-width=".5"/><rect x="${x + 58}" y="${ya + 63}" width="6" height="3" fill="${COPPER}" stroke="${RED}" stroke-width=".5"/>`
      + `<path d="M${x + 30} ${ya + 12} L${x + 52} ${ya + 63} M${x + 40} ${ya + 12} L${x + 54.5} ${ya + 63} M${x + 74} ${ya + 12} L${x + 59.5} ${ya + 63} M${x + 84} ${ya + 12} L${x + 62} ${ya + 63}" stroke="${INK}" stroke-width="1.2"/>`,
    x => bar(x) + wafer(x) + die(x, 22, 92) + `<path d="M${x + 12} ${ya + 12} h20 v12 h-20 z M${x + 82} ${ya + 12} h20 v12 h-20 z" fill="${AMBER_L}" stroke="${AMBER}"/>`
      + `<path d="M${x + 30} ${ya + 24} L${x + 42} ${ya + 58} L${x + 43} ${ya + 64} M${x + 84} ${ya + 24} L${x + 72} ${ya + 58} L${x + 71} ${ya + 64}" fill="none" stroke="${INK}" stroke-width="1.4"/>`
      + `<rect x="${x + 34}" y="${ya + 64}" width="14" height="3" fill="${AMBER_L}" stroke="${AMBER}" stroke-width=".6"/><rect x="${x + 66}" y="${ya + 64}" width="14" height="3" fill="${AMBER_L}" stroke="${AMBER}" stroke-width=".6"/><path d="M${x + 37} ${ya + 65.5} h9 M${x + 68} ${ya + 65.5} h9" stroke="${INK}" stroke-width="1.3"/>`,
    x => bar(x) + wafer(x) + die(x, 16, 98, ya + 70, 10) + `<rect x="${x + 14}" y="${ya + 22}" width="86" height="3" fill="${MUTED}"/><rect x="${x + 14}" y="${ya + 48}" width="86" height="3" fill="${MUTED}"/>`
      + [30, 44, 58, 72, 86].map(dx => `<path d="M${x + dx} ${ya + 12} V${ya + 22} C${x + dx + 5} ${ya + 32} ${x + dx - 5} ${ya + 38} ${x + dx} ${ya + 48} V${ya + 62}" fill="none" stroke="${INK}" stroke-width="1.3"/><circle cx="${x + dx}" cy="${ya + 66}" r="4" fill="#e2e8f0" stroke="${INK_2}"/>`).join(''),
    x => bar(x) + wafer(x) + die(x, 16, 98, ya + 70, 10) + `<rect x="${x + 18}" y="${ya + 30}" width="78" height="2.5" fill="${MUTED}"/>`
      + Array.from({ length: 10 }, (_, i) => { const dx = 25 + i * 7.2; return `<path d="M${x + dx} ${ya + 12} V${ya + 30} L${x + dx + 1.5} ${ya + 66}" fill="none" stroke="${INK}" stroke-width=".9"/><circle cx="${x + dx + 1.5}" cy="${ya + 68}" r="2" fill="#e2e8f0" stroke="${INK_2}" stroke-width=".7"/>`; }).join(''),
    x => bar(x) + wafer(x) + die(x, 8, 106, ya + 62, 18) + [26, 40, 54, 68].map(dx => `<rect x="${x + dx}" y="${ya + 62}" width="8" height="3" fill="${COPPER}" stroke="${RED}" stroke-width=".5"/>`).join('')
      + `<rect x="${x + 86}" y="${ya + 57}" width="14" height="5" fill="${AMBER_L}" stroke="${AMBER}"/><path d="M${x + 93} ${ya + 12} V${ya + 57}" stroke="${INK}" stroke-width="1.4"/>`
      + `<path d="M${x + 44} ${ya + 12} V${ya + 50}" stroke="${INK}" stroke-width="1.4"/><circle cx="${x + 44}" cy="${ya + 34}" r="9" fill="none" stroke="${RED}" stroke-width="2"/><path d="M${x + 37.6} ${ya + 40.4} L${x + 50.4} ${ya + 27.6}" stroke="${RED}" stroke-width="2"/>`
      + `<rect x="${x + 14}" y="${ya + 68}" width="40" height="9" rx="2" fill="${TEAL_L}" stroke="${TEAL}"/>`
  ];
  // 第五格的說明靠左，前面放與圖上構件同色的小圖示：銅墊、禁止下針、犧牲測試墊、內建自我測試
  const glyph = [
    (gx, gy) => `<rect x="${gx}" y="${gy - 6}" width="8" height="3" fill="${COPPER}" stroke="${RED}" stroke-width=".5"/>`,
    (gx, gy) => `<circle cx="${gx + 4}" cy="${gy - 4}" r="4" fill="none" stroke="${RED}" stroke-width="1.3"/><path d="M${gx + 1.2} ${gy - 1.2} L${gx + 6.8} ${gy - 6.8}" stroke="${RED}" stroke-width="1.3"/>`,
    (gx, gy) => `<rect x="${gx}" y="${gy - 7}" width="8" height="4" fill="${AMBER_L}" stroke="${AMBER}"/>`,
    (gx, gy) => `<rect x="${gx}" y="${gy - 8}" width="8" height="6" rx="1" fill="${TEAL_L}" stroke="${TEAL}"/>`
  ];
  // 帶千分位的針數不從逗號斷開：數字一行、pins 一行
  const row = (x, y, [k, c, w, at], i, col) => {
    const s = text(k), cut = s.includes(',') ? s.lastIndexOf(' ') : -1;
    if (cut > 0) return lines(x + cw / 2, y, [s.slice(0, cut), s.slice(cut + 1)], 10.5, c, 'middle', w);
    if (col === 4) return k === 'bondPad' ? breakAt(x + 18, y, s, '混合', cw - 22, 10.5, c, 'start', w) : para(x + 18, y, s, cw - 22, 10.5, c, 'start', w);
    return at ? breakAt(x + cw / 2, y, s, at, cw - 12, 10.5, c, 'middle', w) : para(x + cw / 2, y, s, cw - 12, 10.5, c, 'middle', w);
  };
  const texts = cols.map(([, rows], col) => rows.reduce((a, r, i) => a + row(0, 0, r, i, col).height + 3, 0));
  const cardH = ya + 100 + Math.max(...texts) - y0 + 2;
  let svg = '';
  cols.forEach(([nm, rows], col) => {
    const x = 16 + col * (cw + gap);
    svg += card(x, y0, cw, cardH) + head(x + cw / 2, y0 + 18, nm).svg + art[col](x);
    let yy = ya + 110;
    rows.forEach((r, i) => { const p = row(x, yy, r, i, col); svg += (col === 4 ? glyph[i](x + 7, yy) : '') + p.svg; yy += p.height + 3; });
  });
  return { svg, height: y0 + cardH + 8 };
}

// ch19 WAT：左邊小晶圓放大到切割道，道上排著正文舉例的四種測試鍵（不編號）；電晶體鍵四個焊墊各下一根探針，其餘兩墊兩針。
// 藍框的電晶體鍵對應第一列參數，琥珀框的其他測試鍵對應第二列（只按群組對應，不畫一對一連線）（技術審查修正）
function watKeys(spec, en, kit) {
  const { L, t, para, breakAt, arrow } = tools(spec, en, kit);
  const wx = 62, wy = 88, wr = 46;
  let svg = waferTop(wx, wy, wr, '#f1f5f9') + fullDies(wx, wy, wr, 6).map(d => `<rect x="${(d.x + 1.3).toFixed(1)}" y="${(d.y + 1.3).toFixed(1)}" width="${(d.s - 2.6).toFixed(1)}" height="${(d.s - 2.6).toFixed(1)}" fill="#e2e8f0" stroke="${MUTED}" stroke-width=".6"/>`).join('');
  const zx0 = 140, zx1 = 624, zt = 16, lt = 52, lb = 132, zb = 156, lc = 80;
  svg += `<rect x="${wx - 9}" y="${wy - 5}" width="18" height="10" fill="none" stroke="${AMBER}" stroke-dasharray="2 2"/><path d="M${wx + 9} ${wy - 5} L${zx0} ${zt} M${wx + 9} ${wy + 5} L${zx0} ${zb}" stroke="${AMBER}" stroke-dasharray="3 3"/>`;
  svg += `<rect x="${zx0}" y="${zt}" width="${zx1 - zx0}" height="${lt - zt}" fill="#e2e8f0" stroke="${MUTED}"/><rect x="${zx0}" y="${lb}" width="${zx1 - zx0}" height="${zb - lb}" fill="#e2e8f0" stroke="${MUTED}"/><rect x="${zx0}" y="${lt}" width="${zx1 - zx0}" height="${lb - lt}" fill="#f8fafc" stroke="${LINE}"/>`;
  svg += t(618, 40, L('dies'), 10.5, INK_2, 'end', 700) + t(618, 149, L('dies'), 10.5, INK_2, 'end', 700) + para(618, 88, L('scribe'), 64, 10.5, INK_2, 'end', 700).svg;
  const pad = (cx, cy) => `<rect x="${cx - 6}" y="${cy - 6}" width="12" height="12" fill="${AL}" stroke="${INK_2}" stroke-width=".8"/>`;
  const needle = (x0, cx, cy) => `<path d="M${x0} ${zt + 4} L${cx} ${cy}" stroke="${INK_2}" stroke-width="1.2"/><circle cx="${cx}" cy="${cy}" r="1.6" fill="${INK}"/>`;
  const kx = [198, 304, 410, 516], frame = (x, c) => `<rect x="${x - 44}" y="${lc - 22}" width="88" height="42" rx="5" fill="none" stroke="${c}" stroke-width="1.2" stroke-dasharray="4 2"/>`;
  // 電晶體鍵：主動區、閘極與四個焊墊，四根探針
  const k0 = kx[0], P0 = [[k0 - 30, lc - 12], [k0 - 30, lc + 12], [k0 + 30, lc - 12], [k0 + 30, lc + 12]];
  svg += frame(k0, BLUE) + `<rect x="${k0 - 10}" y="${lc - 8}" width="20" height="16" fill="#e2e8f0" stroke="${MUTED}"/><rect x="${k0 - 2}" y="${lc - 14}" width="4" height="28" fill="${METAL_GATE}"/>`
    + `<path d="M${k0 - 24} ${lc - 12} H${k0} V${lc - 14} M${k0 - 24} ${lc + 12} H${k0 - 6} V${lc + 8} M${k0 + 24} ${lc - 12} H${k0 + 6} V${lc - 8} M${k0 + 24} ${lc + 12} H${k0 + 10}" fill="none" stroke="${AL}" stroke-width="1.6"/>`
    + P0.map(([x, y]) => pad(x, y)).join('') + needle(k0 - 50, P0[0][0], P0[0][1]) + needle(k0 - 58, P0[1][0], P0[1][1]) + needle(k0 + 50, P0[2][0], P0[2][1]) + needle(k0 + 58, P0[3][0], P0[3][1]);
  // 電阻、電容、一長串的導通孔：兩個焊墊、兩根探針
  const two = x => pad(x - 30, lc) + pad(x + 30, lc) + needle(x - 46, x - 30, lc) + needle(x + 46, x + 30, lc);
  svg += frame(kx[1], AMBER) + `<path d="M${kx[1] - 24} ${lc} h6 v-8 h6 v16 h6 v-16 h6 v16 h6 v-16 h6 v8 h6" fill="none" stroke="${AMBER}" stroke-width="1.6"/>` + two(kx[1]);
  svg += frame(kx[2], AMBER) + `<path d="M${kx[2] - 24} ${lc} H${kx[2] - 12} M${kx[2] + 12} ${lc} H${kx[2] + 24}" stroke="${AL}" stroke-width="1.6"/><rect x="${kx[2] - 12}" y="${lc - 12}" width="22" height="22" fill="${BLUE_XL}" stroke="${BLUE}"/><rect x="${kx[2] - 10}" y="${lc - 10}" width="22" height="22" fill="${AMBER_XL}" stroke="${AMBER}" fill-opacity=".85"/>` + two(kx[2]);
  svg += frame(kx[3], AMBER) + [-18, -6, 6].map(d => `<rect x="${kx[3] + d - 4}" y="${lc - 3}" width="14" height="5" fill="${BLUE_L}" stroke="${BLUE}" stroke-width=".7"/>`).join('')
    + [-12, 0, 12].map(d => `<rect x="${kx[3] + d - 4}" y="${lc + 1}" width="14" height="5" fill="${AMBER_L}" stroke="${AMBER}" stroke-width=".7"/>`).join('')
    + [-14, -8, -2, 4, 10, 16].map(d => `<circle cx="${kx[3] + d}" cy="${lc + 1.5}" r="1.4" fill="${INK}"/>`).join('') + `<path d="M${kx[3] - 24} ${lc} H${kx[3] - 22} M${kx[3] + 24} ${lc} H${kx[3] + 22}" stroke="${AL}" stroke-width="1.6"/>` + two(kx[3]);
  ['kTr', 'kR', 'kC', 'kVia'].forEach((k, i) => { svg += para(kx[i], lc + 34, L(k), 96, 9.5, i ? AMBER : BLUE, 'middle', 700).svg; });
  svg += t(132, 30, L('probes'), 10.5, INK, 'end', 700) + `<path d="M135 26 L${k0 - 52} ${zt + 6}" stroke="${MUTED}" stroke-dasharray="2 2"/>`;
  // 測試鍵的括號與說明
  const yb = zb + 10;
  svg += `<path d="M${kx[0] - 44} ${yb} V${yb + 6} H${kx[3] + 44} V${yb}" fill="none" stroke="${INK_2}"/>`;
  const keys = para(357, yb + 22, L('keys'), 400, 11.5, INK, 'middle', 800), np = para(357, yb + 22 + keys.height, L('notProduct'), 440, 10, INK_2);
  svg += keys.svg + np.svg;
  // 下：參數、反映製程結果、出貨判定
  const y1 = yb + 22 + keys.height + np.height + 14;
  const p1 = para(36, y1 + 22, L('pTr'), 186, 10.5, BLUE, 'start', 700), p2 = para(36, y1 + 30 + p1.height, L('pRC'), 186, 10.5, AMBER, 'start', 700);
  const q1 = para(266, y1 + 22, L('reflect'), 172, 11, TEAL, 'start', 800), q2 = para(266, y1 + 26 + q1.height, en ? `${L('shift1')} ${L('shift2')}` : `${L('shift1')}${L('shift2')}`, 172, 10.5, INK_2, 'start');
  const g1 = breakAt(478, y1 + 56, L('gate'), '通常', 138, 10.5, RED, 'start', 700);
  const h = Math.max(30 + p1.height + p2.height, 26 + q1.height + q2.height, 64 + g1.height) + 8;
  svg += card(16, y1, 226, h, '#ffffff', LINE) + `<rect x="24" y="${y1 + 13}" width="8" height="8" fill="${BLUE_L}" stroke="${BLUE}"/><rect x="24" y="${y1 + 21 + p1.height}" width="8" height="8" fill="${AMBER_XL}" stroke="${AMBER}"/>` + p1.svg + p2.svg;
  svg += arrow(244, y1 + h / 2, 254, y1 + h / 2, MUTED, 1.4) + card(256, y1, 192, h, TEAL_XL, TEAL) + q1.svg + q2.svg;
  svg += arrow(450, y1 + h / 2, 462, y1 + h / 2, MUTED, 1.4) + card(464, y1, 160, h, '#fff1f2', RED) + waferTop(484, y1 + 26, 14, '#f1f5f9') + `<circle cx="${484 + 11}" cy="${y1 + 15}" r="6.5" fill="#ffffff" stroke="${RED}" stroke-width="1.6"/><path d="M${484 + 6.5} ${y1 + 15} h9" stroke="${RED}" stroke-width="1.8"/>`;
  svg += g1.svg;
  return { svg, height: y1 + h + 8 };
}

// ch19 晶圓圖交給封裝：A 電子晶圓圖與實體晶圓（晶粒全部同一種灰，看不出好壞）各有條碼與方向記號，一起送到封裝廠；
// 封裝廠裡先核對編號、再對方向，對齊後吸嘴只停在合格的位置上方。下方警示：晶圓圖轉了 90°，好壞排列刻意不對稱（技術審查修正）
function mapToPack(spec, en, kit) {
  const { L, t, para, breakAt, arrow, icon } = tools(spec, en, kit);
  const n = 7, BADS = new Set(['2,1', '1,2', '2,2', '3,2', '5,4']);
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
  // 對齊後挑晶粒：晶圓圖半透明疊在實體晶圓上，吸嘴只停在合格的位置
  const ox = 538, oy = top1 + 92, orr = 40;
  const good = dieAt(ox, oy, orr, n, '4,4');
  b += mapWafer(ox, oy, orr, n, BADS, 'gray') + mapWafer(ox, oy, orr, n, BADS, 'overlay') + nozzle(good.x + good.s / 2, good.y - 1, TEAL)
    + arrow(hx + 222, oy, ox - orr - 8, oy, MUTED, 1.4);
  const pk = para(ox, oy + orr + 20, L('pick'), 160, 10.5, INK, 'middle', 600), kg = breakAt(ox, oy + orr + 22 + pk.height, L('kgd'), '已知', 160, 10.5, TEAL, 'middle', 800);
  b += pk.svg + kg.svg;
  const bottom1 = Math.max(yy + 4 + c3.height, oy + orr + 22 + pk.height + kg.height, cy + 62 + m1.height + m2.height) + 8;
  svg += `<rect x="${hx}" y="${top1}" width="${624 - hx}" height="${bottom1 - top1}" rx="10" fill="none" stroke="${MUTED}" stroke-dasharray="6 4"/>` + icon('package', 600, top1 + 8, 18, MUTED) + b;
  // 下：如果對應錯了（晶圓圖轉了 90°）
  const wy0 = bottom1 + 16, wcy = wy0 + 92;
  let w = t(30, wy0 + 24, L('wrong'), 12.5, RED, 'start', 800) + t(30 + textW(L('wrong'), 12.5) + 14, wy0 + 24, L('onlyData'), 10.5, INK_2, 'start', 600);
  w += mapWafer(96, wcy, 40, n, BADS, 'map') + t(96, wcy + 58, L('mapT'), 10.5, BLUE, 'middle', 700);
  const RB = rot90(BADS, n), wx = 266;
  w += mapWafer(wx, wcy, 40, n, BADS, 'gray') + mapWafer(wx, wcy, 40, n, RB, 'overlay');
  w += `<path d="M${152} ${wcy} h40" stroke="${MUTED}" stroke-dasharray="3 3"/><path d="M${170} ${wcy - 10} a10 10 0 1 1 -6 18" fill="none" stroke="${RED}" stroke-width="1.4"/><path d="M${161} ${wcy + 14} l4 6 l3 -7 z" fill="${RED}"/>`;
  const wrongPick = dieAt(wx, wcy, 40, n, '2,2'), thrown = dieAt(wx, wcy, 40, n, '4,2');
  w += nozzle(wrongPick.x + wrongPick.s / 2, wrongPick.y - 1, RED) + `<rect x="${thrown.x - 1}" y="${thrown.y - 1}" width="${thrown.s + 2}" height="${thrown.s + 2}" fill="none" stroke="${RED}" stroke-width="1.6"/>`;
  const bd = para(380, wcy - 22, L('bad'), 236, 10.5, RED, 'start', 700), gd = para(380, wcy + 22, L('good'), 236, 10.5, RED, 'start', 700);
  w += `<path d="M${wrongPick.x + wrongPick.s / 2 + 6} ${wrongPick.y - 18} L376 ${wcy - 26}" stroke="${RED}" stroke-dasharray="2 2"/><path d="M${thrown.x + thrown.s + 2} ${thrown.y + thrown.s / 2} L376 ${wcy + 18}" stroke="${RED}" stroke-dasharray="2 2"/>` + bd.svg + gd.svg;
  const wb = wcy + 70;
  svg += card(16, wy0, 608, wb - wy0, '#fff1f2', RED) + w;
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
    cx => `<rect x="${cx - 42}" y="${ay + 62}" width="84" height="10" fill="${TEAL_XL}" stroke="${TEAL}"/><rect x="${cx - 30}" y="${ay + 52}" width="60" height="10" fill="${AL}" stroke="${INK_2}"/><rect x="${cx - 30}" y="${ay + 48}" width="60" height="4" fill="${AMBER_L}" stroke="${AMBER}" stroke-width=".6"/>`
      + `<path d="M${cx - 50} ${ay + 4} L${cx - 4} ${ay + 34}" stroke="${INK_2}" stroke-width="2.2" stroke-linecap="round"/><circle cx="${cx - 1}" cy="${ay + 38}" r="4" fill="${MUTED}"/>`
      + `<rect x="${cx + 20}" y="${ay + 2}" width="20" height="20" fill="${TEAL_L}" stroke="${TEAL}"/>` + xmark(cx + 30, ay + 12, 5, BAD_S),
    cx => `<rect x="${cx - 44}" y="${ay + 62}" width="88" height="10" fill="${TEAL_XL}" stroke="${TEAL}"/><path d="M${cx - 34} ${ay + 48} H${cx - 6} l3 3 l3 -3 h2 l3 4 l3 -4 h1 l3 12 l3 -12 h1 l3 3 l3 -3 H${cx + 34} V${ay + 62} H${cx - 34} Z" fill="${AL}" stroke="${INK_2}"/>`
      + `<ellipse cx="${cx + 13}" cy="${ay + 40}" rx="13" ry="8" fill="${AMBER_L}" stroke="${AMBER}"/><path d="M${cx + 13} ${ay + 32} C${cx + 14} ${ay + 14} ${cx + 30} ${ay + 6} ${cx + 44} ${ay + 4}" fill="none" stroke="${AMBER}" stroke-width="1.5"/>`
      + `<path d="M${cx - 40} ${ay + 4} L${cx - 12} ${ay + 44}" stroke="${MUTED}" stroke-width="1.6" stroke-dasharray="3 2" stroke-linecap="round"/>`,
    cx => [[cx - 50, 34], [cx + 10, 20]].map(([x, hgt], i) => `<rect x="${x}" y="${ay + 2}" width="40" height="28" rx="3" fill="${LIGHT}" stroke="${INK_2}"/><rect x="${x + 6}" y="${ay + 7}" width="18" height="10" rx="1.5" fill="#ffffff" stroke="${INK_2}" stroke-width=".7"/>`
      + `<rect x="${x + 10}" y="${ay + 72 - hgt}" width="20" height="${hgt}" fill="${i ? AMBER_L : TEAL_L}" stroke="${i ? AMBER : TEAL}"/>`).join('') + `<path d="M${cx - 54} ${ay + 72} H${cx + 54}" stroke="${INK_2}"/>`,
    cx => { const mx = cx - 10, my = ay + 38, rr = 30, nn = 7, B = new Set(['2,1', '1,2', '2,2', '3,2', '5,4']);
      const pickD = dieAt(mx, my, rr, nn, '2,2');
      return mapWafer(mx, my, rr, nn, B, 'gray') + mapWafer(mx, my, rr, nn, rot90(B, nn), 'overlay') + nozzle(pickD.x + pickD.s / 2, pickD.y - 1, RED)
        + `<path d="M${mx + rr + 4} ${my - 6} a9 9 0 1 1 -4 14" fill="none" stroke="${RED}" stroke-width="1.3"/><path d="M${mx + rr - 3} ${my + 6} l4 6 l3 -6 z" fill="${RED}"/>`
        + barcode(cx + 26, ay + 4, 18, 8, BLUE) + barcode(cx + 26, ay + 16, 18, 8, INK_2, true) + xmark(cx + 52, ay + 14, 3.5, RED); }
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

// ch19 定量物理定律：上半照搬被取代的分支方框圖，第二列 Holm 接觸與過壓行程展開成三格剖面（探針、氧化層、鋁墊、多孔 Low-k）。
// 虛線是第一次接觸時的探針，實線是下壓後的探針，用針身彎曲表示下壓超程的大小；OD 是晶圓台上升的行程，不是針插進焊墊的深度。
// 技術審查修正：太大時焊墊沒被壓穿，裂在下方的 Low-k；不畫只有中文有的「壓扁微凸塊」與只在數學式裡的電阻值。
// 主控另判：正文的 OD 數值出處待查（待決第 7 項），本圖不畫行程尺與數值
function overdriveLaw(spec, en, kit) {
  const { L, t, para, arrow } = tools(spec, en, kit);
  const tree = treeRow(L, para, arrow, 12, 'root', [['b0', 'l0'], ['b1', 'l1'], ['b2', 'l2']], 1);
  const py = tree.bottom + 26;
  let svg = tree.zoom(py) + tree.svg, band = '';
  band += arrow(34, py + 30, 34, py + 14, AMBER, 1.6) + t(44, py + 26, L('od'), 11.5, AMBER, 'start', 800);
  const cw = 190, x0 = 24, top = py + 40;
  // 探針卡固定的畫法（畫完後審查修正）：晶圓台上升 od，整個疊層一起往上，細虛線是第一次接觸時的焊墊表面；
  // 針長不變，針尖被頂起而向上彎、略往前刮；刺入深度 pen 明顯小於 od
  const cells = [['odLow', 6, 1, 1], ['scrub', 12, 5, 4], ['odHigh', 20, 10, 7]];
  const th = Math.max(...cells.map(([k]) => para(0, 0, L(k), cw - 30, 11, INK, 'middle', 700).height));
  const R = top + th + 72;
  const stack = (x, L0) => `<rect x="${x + 10}" y="${L0}" width="${cw - 20}" height="3" fill="${ORANGE_L}" stroke="${BAD_S}" stroke-width=".5"/><rect x="${x + 10}" y="${L0 + 3}" width="${cw - 20}" height="14" fill="${AL}" stroke="${INK_2}" stroke-width=".8"/>`
    + `<rect x="${x + 10}" y="${L0 + 17}" width="${cw - 20}" height="22" fill="${PLASMA}" stroke="${VIOLET}" stroke-width=".8"/>` + Array.from({ length: 14 }, (_, d) => `<circle cx="${x + 18 + d * 12.4}" cy="${L0 + 24 + (d % 2) * 8}" r="1.6" fill="#ffffff" stroke="${VIOLET}" stroke-width=".5"/>`).join('')
    + `<rect x="${x + 10}" y="${L0 + 39}" width="${cw - 20}" height="10" fill="${SI_CH}" stroke="${INK_2}" stroke-width=".8"/>`;
  let L00 = R;
  cells.forEach(([k, od, pen, scrub], i) => {
    const x = x0 + i * (cw + 11), cx = x + cw / 2, L0 = R - od;
    if (i === 0) L00 = L0;
    band += card(x, top, cw, 0, '#ffffff', LINE).replace('height="0"', 'height="__H__"');
    band += para(cx + (i === 1 ? 8 : 0), top + 20, L(k), cw - 30, 11, i === 2 ? RED : i === 1 ? GREEN : AMBER, 'middle', 700).svg + (i === 1 ? tick(cx + 8 - Math.min(textW(L(k), 11), cw - 30) / 2 - 10, top + 16, 0.9) : '');
    const bx = x + 24, by = top + th + 26, tx = x + 104, ex = tx + scrub, ey = L0 + pen;
    // 先畫第一次接觸的探針與原本的焊墊表面（虛線），再畫上移後的疊層蓋住；兩側露出的虛線標出原本的高度
    band += `<path d="M${bx} ${by} L${tx} ${R}" stroke="${MUTED}" stroke-width="1.6" stroke-dasharray="3 2" opacity=".8"/><path d="M${x + 4} ${R} H${x + cw - 4}" stroke="${MUTED}" stroke-dasharray="2 2"/>`;
    band += stack(x, L0);
    if (pen > 3) band += `<path d="M${ex - 4} ${L0} L${ex - 2} ${ey} L${ex + 2} ${ey} L${ex + 4} ${L0}" fill="#ffffff" stroke="${INK_2}" stroke-width=".6"/>`;
    const qx = bx + (tx - bx) * 0.62, qy = by + (R - by) * 0.62;
    band += `<path d="M${bx} ${by} Q${qx.toFixed(1)} ${qy.toFixed(1)} ${ex} ${ey}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`;
    // 晶圓台上升：箭頭長度等於這一格的下壓超程
    band += arrow(x + 22, R + 57, x + 22, L0 + 52, AMBER, 1.6);
    if (i === 0) band += `<path d="M${ex + 8} ${ey - 23} l6 -6 M${ex + 13} ${ey - 18} l6 -6" stroke="${RED}" stroke-width="1.6" stroke-linecap="round"/>` + para(x + 128, L0 - 36, L('falseFail'), 56, 10.5, RED, 'start', 700).svg;
    if (i === 2) band += [[-14, 30], [-4, 34], [8, 32], [18, 28]].map(([dx, dy]) => `<path d="M${ex} ${L0 + 17} L${ex + dx} ${L0 + dy} l${dx > 0 ? 3 : -3} 4" fill="none" stroke="${RED}" stroke-width="1.4"/>`).join('');
  });
  // 疊層名稱寫在第一格各層的右端；Low-k 的名稱加白底，寬度依字寬
  const fx = x0 + cw - 20, lw = textW(L('lowk'), 11) + 6;
  band += t(fx + (en ? 8 : 0), L00 - 4, L('oxide'), 9.5, BAD_S, 'end', 700) + t(fx, L00 + 13.5, L('pad'), 9.5, INK, 'end', 700)
    + `<rect x="${fx - lw + 2}" y="${L00 + 21}" width="${lw}" height="14" rx="2" fill="${PLASMA}" opacity=".95"/>` + t(fx, L00 + 31.5, L('lowk'), 9.5, VIOLET, 'end', 700);
  const labelsY = R + 62;
  const cup = para(x0 + 2 * (cw + 11) + 40, labelsY, L('cup'), cw - 50, 10, RED, 'start', 700);
  band += cup.svg;
  const cellH = Math.max(labelsY + cup.height - 6, R + 76) - top;
  band = band.split('__H__').join(String(cellH));
  const bottom = top + cellH + 12;
  svg += card(16, py, 608, bottom - py, '#ffffff', AMBER) + band;
  return { svg, height: bottom + 12 };
}

export const PICTORIALS = { watVsCp, probeCards, watKeys, mapToPack, probeProblems, overdriveLaw };
export { watVsCp, probeCards, watKeys, mapToPack, probeProblems, overdriveLaw };
