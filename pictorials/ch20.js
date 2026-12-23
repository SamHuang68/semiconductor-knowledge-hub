// ch20 的段落實物示意圖繪製函式（自 pictorials.js 依章拆出，函式內容未改）；共用配色與工具在 pictorials/shared.js。
// 章節頁經 section-diagrams.js 的 loadSectionDiagrams 只載入本章這一檔。
import {
  INK,
  INK_2,
  MUTED,
  LINE,
  TEAL,
  TEAL_L,
  BLUE,
  BLUE_L,
  AMBER,
  AMBER_L,
  AMBER_XL,
  PINK,
  PINK_L,
  RED,
  SI,
  tools,
  COPPER,
  AL,
  GREEN,
  hatched,
  SOLDER_D,
  card,
  HOT,
  MOLD,
  BOARD
} from './shared.js';


// ch20 傳統封裝的流程：九步依序，每格一張小圖（第 9 步「檢查」正文沒有細節，只放圖示；晶背研磨不畫保護膠膜，以免跨段取材）
function packagingFlow(spec, en, kit) {
  const { L, t, para, breakAt, arrow, icon } = tools(spec, en, kit);
  const cw = 194, gx = (608 - 3 * cw) / 2, aw = 78, tw = cw - aw - 10, y0 = 12, gy = 24;
  const steps = [['backgrind', 'backgrindHow'], ['dicing', 'dicingHow', 'stealth', 'stealthHow', 'stealthSplit'], ['attach', 'attachHow'], ['wire', 'wireHow'], ['mold', 'moldHow'], ['mark', 'markHow'], ['ball', 'ballHow'], ['sing', 'singHow'], ['inspect']];
  const style = [[11.5, INK, 700], [10, INK_2, 400], [10.5, TEAL, 700], [10, INK_2, 400], [10, INK_2, 400]];
  const ZH_BREAK = { dicingHow: '鑽石刀', attachHow: '只挑出' };
  const block = (x, y, keys) => { let yy = y, out = ''; keys.forEach((k, i) => { const [s, c, w] = style[i]; if (i === 2) yy += 4; const p = ZH_BREAK[k] ? breakAt(x, yy, L(k), ZH_BREAK[k], tw, s, c, 'start', w) : para(x, yy, L(k), tw, s, c, 'start', w); out += p.svg; yy += p.height + (i === 0 ? 1 : 0); }); return { svg: out, h: yy - y }; };
  const pkgBody = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${INK_2}"/>`;
  const art = [
    (ax, ay) => `<rect x="${ax + 4}" y="${ay + 18}" width="62" height="12" fill="none" stroke="${MUTED}" stroke-dasharray="3 2"/><rect x="${ax + 4}" y="${ay + 30}" width="62" height="12" fill="#e2e8f0" stroke="${INK_2}"/>`
      + [10, 22, 34, 46, 58].map(d => `<rect x="${ax + d - 3}" y="${ay + 42}" width="7" height="2.5" fill="${TEAL}"/>`).join('') + hatched(ax + 14, ay + 2, 42, 10, '#cbd5e1', INK_2) + arrow(ax + 35, ay + 12, ax + 35, ay + 20, INK_2, 1.3),
    // 左：刀片沿切割道切開；右：隱形切割，雷射聚焦在晶圓內部打出改質層，再把膠膜往兩邊撐開
    (ax, ay) => `<rect x="${ax + 2}" y="${ay + 28}" width="30" height="9" fill="#e2e8f0" stroke="${INK_2}"/><path d="M${ax + 17} ${ay + 28} v9" stroke="#ffffff" stroke-width="2"/><rect x="${ax}" y="${ay + 37}" width="34" height="3" fill="${BLUE_L}" stroke="${BLUE}" stroke-width=".7"/>`
      + `<circle cx="${ax + 17}" cy="${ay + 17}" r="9" fill="#e2e8f0" stroke="${INK_2}" stroke-width="1.2"/><circle cx="${ax + 17}" cy="${ay + 17}" r="1.8" fill="${INK_2}"/>`
      + `<rect x="${ax + 40}" y="${ay + 28}" width="30" height="9" fill="#e2e8f0" stroke="${INK_2}"/><path d="M${ax + 49} ${ay + 6} L${ax + 55} ${ay + 32} L${ax + 61} ${ay + 6}" fill="${PINK_L}" fill-opacity=".7" stroke="#dc2626" stroke-width=".9"/><path d="M${ax + 55} ${ay + 30} v5" stroke="#dc2626" stroke-width="1.8" stroke-dasharray="1.5 1"/>`
      + `<rect x="${ax + 38}" y="${ay + 37}" width="34" height="3" fill="${BLUE_L}" stroke="${BLUE}" stroke-width=".7"/>` + arrow(ax + 51, ay + 46, ax + 40, ay + 46, BLUE, 1.1) + arrow(ax + 59, ay + 46, ax + 70, ay + 46, BLUE, 1.1),
    (ax, ay) => `<circle cx="${ax + 16}" cy="${ay + 22}" r="15" fill="#ffffff" stroke="${INK_2}"/>` + [[-7, -7], [0, -7], [7, -7], [-7, 0], [0, 0], [7, 0], [-7, 7], [0, 7], [7, 7]].map(([dx, dy], i) => `<rect x="${ax + 13 + dx}" y="${ay + 19 + dy}" width="6" height="6" fill="${i === 4 ? '#fecaca' : TEAL_L}" stroke="${i === 4 ? RED : TEAL}" stroke-width=".6"/>`).join('')
      + arrow(ax + 33, ay + 24, ax + 44, ay + 30, INK_2, 1.2) + `<rect x="${ax + 38}" y="${ay + 40}" width="32" height="6" fill="${SI}" stroke="${INK_2}"/><rect x="${ax + 46}" y="${ay + 32}" width="16" height="8" fill="${TEAL_L}" stroke="${TEAL}"/>`,
    (ax, ay) => `<rect x="${ax + 2}" y="${ay + 40}" width="66" height="8" fill="${SI}" stroke="${INK_2}"/><rect x="${ax + 20}" y="${ay + 28}" width="30" height="12" fill="${TEAL_L}" stroke="${TEAL}"/><path d="M${ax + 23} ${ay + 28} q-10 -14 -17 12 M${ax + 47} ${ay + 28} q10 -14 17 12" fill="none" stroke="${AMBER}" stroke-width="1.4"/>`,
    (ax, ay) => `<rect x="${ax + 2}" y="${ay + 40}" width="66" height="8" fill="${SI}" stroke="${INK_2}"/><rect x="${ax + 2}" y="${ay + 14}" width="66" height="26" rx="2" fill="${INK_2}"/><rect x="${ax + 20}" y="${ay + 28}" width="30" height="12" fill="none" stroke="${TEAL_L}" stroke-dasharray="2 2"/>`,
    (ax, ay) => pkgBody(ax + 8, ay + 22, 54, 26) + `<rect x="${ax + 14}" y="${ay + 29}" width="26" height="3" fill="#ffffff"/><rect x="${ax + 14}" y="${ay + 37}" width="18" height="3" fill="#ffffff"/><path d="M${ax + 56} ${ay + 2} L${ax + 42} ${ay + 30}" stroke="#dc2626" stroke-width="1.6"/>`,
    (ax, ay) => pkgBody(ax + 2, ay + 20, 30, 14) + [8, 17, 26].map(d => `<circle cx="${ax + d}" cy="${ay + 37.5}" r="3.4" fill="#e2e8f0" stroke="${INK_2}"/>`).join('')
      + pkgBody(ax + 42, ay + 20, 24, 14) + `<path d="M${ax + 42} ${ay + 27} h-4 v10 h-3 M${ax + 66} ${ay + 27} h4 v10 h3" fill="none" stroke="${AMBER}" stroke-width="2"/>`,
    (ax, ay) => `<rect x="${ax + 2}" y="${ay + 34}" width="66" height="8" fill="${SI}" stroke="${INK_2}"/>` + [4, 26, 48].map(d => pkgBody(ax + d + 1, ay + 22, 18, 12)).join('') + `<path d="M${ax + 24.5} ${ay + 16} V${ay + 46} M${ax + 46.5} ${ay + 16} V${ay + 46}" stroke="#dc2626" stroke-width="1.3" stroke-dasharray="3 2"/>`,
    (ax, ay) => pkgBody(ax + 8, ay + 30, 30, 14) + icon('search', ax + 30, ay + 2, 32, TEAL)
  ];
  const rows = [0, 1, 2].map(r => steps.slice(r * 3, r * 3 + 3));
  const rowH = rows.map(row => Math.max(62, ...row.map(keys => block(0, 0, keys).h + 18)));
  let svg = '', y = y0;
  rows.forEach((row, r) => {
    row.forEach((keys, c) => {
      const x = 16 + c * (cw + gx), i = r * 3 + c;
      const b = block(x + aw + 4, y + 18, keys);
      svg += card(x, y, cw, rowH[r]) + art[i](x + 4, y + (rowH[r] - 50) / 2 - 2) + b.svg;
      if (c < 2) svg += arrow(x + cw + 1, y + rowH[r] / 2, x + cw + gx - 1, y + rowH[r] / 2);
    });
    if (r < 2) {
      const from = 16 + 2 * (cw + gx) + cw / 2, to = 16 + cw / 2, yb = y + rowH[r];
      svg += `<path d="M${from} ${yb} V${yb + gy / 2} H${to} V${yb + gy - 3}" fill="none" stroke="${TEAL}" stroke-width="1.5"/>` + arrow(to, yb + gy - 8, to, yb + gy - 1);
    }
    y += rowH[r] + gy;
  });
  return { svg, height: y - gy + 8 };
}

// ch20 覆晶：上段是打線與覆晶的連接路徑與接點位置（橘色路徑都從晶粒內同一位置的電路出發、終點都在基板頂面）；
// 下段是三種覆晶凸塊的特寫與正文表格的接點間距（技術審查修正：微凸塊由晶粒焊墊往下依序為銅、鎳、錫銀焊帽，下方承接面不是有機基板；間距色條錯開兩列，顯示 40–55 µm 重疊）
function flipChipBumps(spec, en, kit) {
  const { L, t, para, lead } = tools(spec, en, kit);
  const y0 = 12, PATH = '#ea580c', SOLDER = '#e2e8f0';
  let svg = t(164, y0 + 22, L('wb'), 13, INK, 'middle', 700) + t(476, y0 + 22, L('fc'), 13, INK, 'middle', 700);
  // 左：打線，焊墊在晶粒周邊，金屬線拱到基板
  const ys = y0 + 40;
  svg += `<rect x="34" y="${ys + 66}" width="196" height="16" fill="${SI}" stroke="${INK_2}"/>` + t(132, ys + 78, L('substrate'), 10, INK, 'middle')
    + `<rect x="80" y="${ys + 34}" width="104" height="30" fill="${TEAL_L}" stroke="${TEAL}"/><rect x="80" y="${ys + 34}" width="104" height="2.5" fill="${MUTED}"/><rect x="80" y="${ys + 64}" width="104" height="2" fill="${AL}"/><rect x="146" y="${ys + 37}" width="16" height="7" fill="${INK_2}"/>`
    + `<rect x="82" y="${ys + 32}" width="8" height="2" fill="${AMBER}"/><rect x="174" y="${ys + 32}" width="8" height="2" fill="${AMBER}"/><rect x="40" y="${ys + 64}" width="10" height="2" fill="${AMBER}"/><rect x="214" y="${ys + 64}" width="10" height="2" fill="${AMBER}"/>`
    + `<path d="M86 ${ys + 32} Q60 ${ys + 4} 45 ${ys + 64} M178 ${ys + 32} Q204 ${ys + 4} 219 ${ys + 64}" fill="none" stroke="${AMBER}" stroke-width="1.6"/>`
    + `<path d="M162 ${ys + 40} H178 V${ys + 33} Q204 ${ys + 4} 219 ${ys + 64} V${ys + 66}" fill="none" stroke="${PATH}" stroke-width="3" stroke-opacity=".8"/>`;
  // 右：覆晶，晶粒翻過來正面朝下，凸塊布滿整面直接焊到基板，基板底部再以錫球接電路板
  svg += `<rect x="338" y="${ys + 72}" width="180" height="10" fill="#dcfce7" stroke="${GREEN}"/><rect x="346" y="${ys + 44}" width="164" height="16" fill="${SI}" stroke="${INK_2}"/>`
    + [0, 1, 2, 3, 4, 5, 6].map(i => `<circle cx="${358 + i * 23.3}" cy="${ys + 66}" r="5.2" fill="${SOLDER}" stroke="${INK_2}"/>`).join('')
    + `<path d="M372 ${ys + 44} L378 ${ys + 32} H478 L484 ${ys + 44} Z" fill="${AMBER_L}" stroke="${AMBER}" stroke-width=".8"/>`
    + Array.from({ length: 9 }, (_, i) => `<rect x="${382 + i * 11}" y="${ys + 32}" width="7" height="12" rx="3" fill="${BLUE_L}" stroke="${BLUE}" stroke-width=".8"/>`).join('')
    + `<rect x="378" y="${ys + 8}" width="100" height="24" fill="${TEAL_L}" stroke="${TEAL}"/><rect x="378" y="${ys + 30}" width="100" height="2" fill="${MUTED}"/><rect x="454" y="${ys + 20}" width="16" height="9" fill="${INK_2}"/>`
    + `<path d="M462 ${ys + 24} V${ys + 44}" fill="none" stroke="${PATH}" stroke-width="3" stroke-opacity=".8"/>`;
  svg += lead(476, ys + 31, 524, ys + 13) + t(528, ys + 16, L('faceDown'), 10, INK, 'start', 600) + lead(482, ys + 40, 524, ys + 32) + t(528, ys + 36, L('underfill'), 10, AMBER, 'start', 600)
    + lead(510, ys + 52, 524, ys + 54) + t(528, ys + 57, L('substrate'), 10, INK, 'start') + lead(518, ys + 77, 524, ys + 77) + t(528, ys + 80, L('board'), 10, GREEN, 'start');
  // 接點位置：周邊一圈與布滿整面（俯視）
  const yv = ys + 96;
  svg += `<rect x="48" y="${yv}" width="40" height="40" fill="${TEAL_L}" stroke="${TEAL}"/>` + [0, 1, 2, 3, 4].flatMap(i => [[52 + i * 7.4, yv + 3], [52 + i * 7.4, yv + 33], [51, yv + 4 + i * 7.4], [81, yv + 4 + i * 7.4]]).map(([x, y]) => `<rect x="${x}" y="${y}" width="4" height="4" fill="${AMBER}"/>`).join('');
  svg += `<rect x="348" y="${yv}" width="40" height="40" fill="${TEAL_L}" stroke="${TEAL}"/>` + Array.from({ length: 25 }, (_, k) => `<circle cx="${354 + (k % 5) * 7}" cy="${yv + 6 + Math.floor(k / 5) * 7}" r="2.2" fill="${BLUE}"/>`).join('');
  const area = para(400, yv + 14, L('area'), 212, 10.5, INK, 'start', 600);
  let yr = yv + 14 + area.height + 4;
  const short = para(424, yr, L('shorter'), 188, 10.5, '#9a3412', 'start', 700);
  svg += area.svg + `<path d="M400 ${yr - 4} h18" stroke="${PATH}" stroke-width="3" stroke-opacity=".8"/>` + short.svg;
  yr = Math.max(yr + short.height, yv + 46) + 4;
  const bumpLine = para(362, yr, `${L('bumps')}${en ? ': ' : '：'}${L('bumpsDo')}`, 250, 10, BLUE, 'start'), ballLine = para(362, yr + bumpLine.height + 2, `${L('balls')}${en ? ': ' : '：'}${L('ballsDo')}`, 250, 10, INK_2, 'start');
  svg += `<rect x="349" y="${yr - 9}" width="6" height="10" rx="2.5" fill="${BLUE_L}" stroke="${BLUE}" stroke-width=".8"/><circle cx="352" cy="${yr + bumpLine.height - 2}" r="4.2" fill="${SOLDER}" stroke="${INK_2}"/>` + bumpLine.svg + ballLine.svg;
  const topH = yr + bumpLine.height + ballLine.height + 2 - y0;
  svg = card(16, y0, 296, topH) + card(328, y0, 296, topH) + svg;
  // 下段：三種凸塊特寫（大小只示意排序）
  const y1 = y0 + topH + 16, bw = 196;
  const cells = [[16, 'c4', 'selfAlign'], [222, 'pillar', 'noCollapse'], [428, 'micro', 'tcb']];
  const th = Math.max(...cells.map(([, a, b]) => para(0, 0, L(a), bw - 16, 10.5, INK, 'middle', 700).height + para(0, 0, L(b), bw - 16, 10, INK_2).height));
  const ch = 106 + th + 4;
  const swatch = [[SOLDER, INK_2], [COPPER, RED], [TEAL_L, TEAL]];
  cells.forEach(([x, a, b], i) => {
    svg += card(x, y1, bw, ch) + `<rect x="${x + 10}" y="${y1 + 10}" width="22" height="9" rx="2" fill="${swatch[i][0]}" stroke="${swatch[i][1]}"/>`;
    const cx = x + bw / 2, yb = y1 + 22;
    const top = (w = 100) => `<rect x="${cx - w / 2}" y="${yb}" width="${w}" height="20" fill="${TEAL_L}" stroke="${TEAL}"/><rect x="${cx - 12}" y="${yb + 20}" width="24" height="3" fill="${AL}" stroke="${INK_2}" stroke-width=".6"/>`;
    if (i === 0) svg += top() + `<ellipse cx="${cx}" cy="${yb + 36}" rx="17" ry="13" fill="${SOLDER}" stroke="${INK_2}"/><rect x="${cx - 14}" y="${yb + 49}" width="28" height="3" fill="${AL}" stroke="${INK_2}" stroke-width=".6"/><rect x="${cx - 58}" y="${yb + 52}" width="116" height="16" fill="${SI}" stroke="${INK_2}"/>`;
    if (i === 1) svg += '<g transform="translate(-14 0)">' + top() + `<rect x="${cx - 10}" y="${yb + 23}" width="20" height="20" fill="${COPPER}" stroke="${RED}" stroke-width=".8"/><path d="M${cx - 10} ${yb + 43} h20 v3 q-10 4 -20 0 z" fill="${SOLDER}" stroke="${INK_2}"/><rect x="${cx - 12}" y="${yb + 49}" width="24" height="3" fill="${AL}" stroke="${INK_2}" stroke-width=".6"/><rect x="${cx - 58}" y="${yb + 52}" width="116" height="16" fill="${SI}" stroke="${INK_2}"/>`
      + lead(cx + 10, yb + 45, cx + 60, yb + 36) + para(cx + 62, yb + 27, L('cap'), 49, 11, INK_2, 'start').svg + '</g>';
    if (i === 2) svg += `<rect x="${cx - 44}" y="${yb - 14}" width="88" height="9" rx="2" fill="${MUTED}"/>` + [-20, 0, 20].map(d => `<path d="M${cx + d} ${yb - 4} v3" stroke="${RED}" stroke-width="1.4"/>`).join('')
      + `<rect x="${cx - 44}" y="${yb}" width="88" height="18" fill="${TEAL_L}" stroke="${TEAL}"/><rect x="${cx - 8}" y="${yb + 18}" width="16" height="2" fill="${AL}"/><rect x="${cx - 6}" y="${yb + 20}" width="12" height="9" fill="${COPPER}" stroke="${RED}" stroke-width=".6"/><rect x="${cx - 6}" y="${yb + 29}" width="12" height="3" fill="#94a3b8"/><rect x="${cx - 6}" y="${yb + 32}" width="12" height="6" rx="2" fill="${SOLDER}" stroke="${INK_2}" stroke-width=".6"/><rect x="${cx - 8}" y="${yb + 38}" width="16" height="2" fill="${AL}"/><rect x="${cx - 44}" y="${yb + 40}" width="88" height="18" fill="${TEAL_L}" stroke="${TEAL}"/>`
      + [['cu', 24.5, 20], ['ni', 30.5, 31], ['snag', 35, 42]].map(([k, dy, ly]) => lead(cx + 6, yb + dy, cx + 50, yb + ly - 3) + t(cx + 53, yb + ly, L(k), 9.5, INK_2, 'start')).join('');
    const p1 = para(cx, y1 + 106, L(a), bw - 16, 10.5, INK, 'middle', 700);
    svg += p1.svg + para(cx, y1 + 106 + p1.height, L(b), bw - 16, 10, INK_2).svg;
  });
  // 間距尺：對數刻度，三種範圍錯開兩列
  const y2 = y1 + ch + 26, X = v => 150 + (Math.log10(v) - Math.log10(8)) / (Math.log10(260) - Math.log10(8)) * 466;
  svg += t(16, y2 + 18, L('pitch'), 11, INK, 'start', 700);
  svg += [[10, 't10'], [100, 't100']].map(([v, k]) => `<path d="M${X(v)} ${y2 - 6} V${y2 + 62}" stroke="${LINE}" stroke-dasharray="3 3"/>` + t(X(v), y2 + 76, L(k), 9.5, MUTED, 'middle', 600)).join('') + `<path d="M150 ${y2 + 62} H616" stroke="${INK_2}"/>`;
  const bar = (v1, v2, y, fill, stroke, k, above) => `<rect x="${X(v1)}" y="${y}" width="${X(v2) - X(v1)}" height="12" rx="3" fill="${fill}" stroke="${stroke}"/>` + t((X(v1) + X(v2)) / 2, above ? y - 4 : y + 24, L(k), 9.5, INK_2);
  svg += bar(130, 200, y2 + 14, SOLDER, INK_2, 'r1', true) + bar(40, 100, y2 + 14, COPPER, RED, 'r2', true) + bar(10, 55, y2 + 30, TEAL_L, TEAL, 'r3');
  // 色條旁直接寫凸塊名稱，不必靠卡片角落的色塊對應
  svg += t(X(130) - 4, y2 + 24, L('barC4'), 9.5, INK, 'end', 700) + t(X(40) - 4, y2 + 24, L('barPillar'), 9.5, INK, 'end', 700) + t(X(55) + 4, y2 + 40, L('barMicro'), 9.5, INK, 'start', 700);
  // 最下列：三種底部填充做法各畫一格，只示意做法（2.33.0 併入）。CUF 回焊後從晶粒邊緣點膠、靠毛細力流進縫隙；
  // NCF 熱壓鍵合前先在凸塊面貼膜，凸塊穿過膜接到下方；MUF 同一種封膠同時包住晶粒外部與縫隙。和上方三種凸塊之間不畫對應
  const y3 = y2 + 100, uy = y3 + 12;
  svg += t(16, y3, L('ufT'), 11, INK, 'start', 700);
  const UF = AMBER_L, dieU = (cx, y) => `<rect x="${cx - 50}" y="${y}" width="100" height="18" fill="${TEAL_L}" stroke="${TEAL}"/>`;
  const subU = (cx, y) => `<rect x="${cx - 70}" y="${y}" width="140" height="14" fill="${SI}" stroke="${INK_2}"/>`;
  const bumpsU = (cx, y) => [-36, -18, 0, 18, 36].map(d => `<rect x="${cx + d - 4}" y="${y}" width="8" height="10" rx="3" fill="${SOLDER}" stroke="${INK_2}" stroke-width=".8"/>`).join('');
  const texts = [['cuf', 'cufD'], ['ncf', 'ncfD'], ['muf', 'mufD']].map(([a, b]) => (en ? `${L(a)}: ${L(b)}` : `${L(a)}：${L(b)}`));
  const tH = Math.max(...texts.map(s => para(0, 0, s, bw - 20, 10).height)), uh = 84 + tH;
  [16, 222, 428].forEach((x, i) => {
    const cx = x + bw / 2, dy = uy + 28, gy0 = dy + 18, sy = gy0 + 10;
    svg += card(x, uy, bw, uh);
    if (i === 0) svg += `<path d="M${cx - 50} ${gy0 - 6} L${cx - 50} ${sy} L${cx - 61} ${sy} Z" fill="${UF}" stroke="${AMBER}" stroke-width=".8"/><rect x="${cx - 50}" y="${gy0}" width="54" height="10" fill="${UF}"/>`
      + subU(cx, sy) + bumpsU(cx, gy0) + dieU(cx, dy) + `<path d="M${cx - 62} ${dy - 18} V${dy + 2}" stroke="${INK_2}" stroke-width="3" stroke-linecap="round"/><circle cx="${cx - 62}" cy="${dy + 6}" r="2.6" fill="${UF}" stroke="${AMBER}"/>`
      + `<path d="M${cx + 5} ${gy0 + 5} h4" stroke="${AMBER}" stroke-width="1.4"/><path d="M${cx + 9} ${gy0 + 2} l4 3 l-4 3 z" fill="${AMBER}"/>`;
    if (i === 1) svg += subU(cx, sy) + `<rect x="${cx - 50}" y="${gy0}" width="100" height="10" fill="${UF}" stroke="${AMBER}" stroke-width=".8"/>` + bumpsU(cx, gy0) + dieU(cx, dy)
      + `<rect x="${cx - 44}" y="${dy - 14}" width="88" height="9" rx="2" fill="${MUTED}"/>` + [-20, 0, 20].map(d => `<path d="M${cx + d} ${dy - 4} v3" stroke="${RED}" stroke-width="1.4"/>`).join('');
    if (i === 2) svg += subU(cx, sy) + `<path d="M${cx - 62} ${sy} V${dy - 8} H${cx + 62} V${sy} Z" fill="${MOLD}" stroke="${INK_2}"/>` + bumpsU(cx, gy0) + dieU(cx, dy)
      + `<path d="M${cx + 82} ${gy0 + 5} h-12" stroke="${INK_2}" stroke-width="1.4"/><path d="M${cx + 70} ${gy0 + 2} l-5 3 l5 3 z" fill="${INK_2}"/>`;
    svg += tools(spec, en, kit).breakAt(cx, sy + 32, texts[i], ['靠', '適合', []][i], bw - 20, 10, i === 2 ? INK_2 : AMBER, 'middle', 600).svg;
  });
  return { svg, height: uy + uh + 8 };
}

// ch20 傳統與晶圓級封裝六大條例總覽：六格側剖面（技術審查修正：導線架無引腳封裝的晶粒放在中央裸露散熱墊上、細線打到周邊焊墊；
// 系統級封裝的共形屏蔽只罩住晶片區，天線放在屏蔽之外的模組邊緣）。比例全為示意
function packageFamilies(spec, en, kit) {
  const { L, t, para, dim, lead } = tools(spec, en, kit);
  const cw = 196, gx = 10, y0 = 12, MOLD = INK_2, PCB = '#dcfce7';
  const cells = [['leaded', ['gullWing', 'throughHole']], ['leadless', ['thermalPad', 'lands']], ['array', ['bga', 'lga']], ['wlcsp', ['rdl', 'ubm', 'oneToOne']], ['stacking', ['daf', 'pop']], ['sip', ['shield', 'antenna', 'bothSides']]];
  const th = Math.max(...cells.map(([k]) => para(0, 0, L(k), cw - 14, 11, INK, 'middle', 700).height));
  const labH = Math.max(...cells.map(([, ks]) => ks.reduce((h, k) => h + para(0, 0, L(k), cw - 28, 11, INK_2, 'start').height + 2, 0)));
  const chh = 12 + th + 84 + labH + 10;
  const ball = (x, y, r = 3.6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#e2e8f0" stroke="${INK_2}"/>`;
  const art = [
    (ax, ay) => `<rect x="${ax}" y="${ay + 64}" width="118" height="6" fill="${PCB}" stroke="${GREEN}"/><rect x="${ax + 26}" y="${ay + 34}" width="66" height="22" rx="2" fill="${MOLD}"/><rect x="${ax + 46}" y="${ay + 42}" width="26" height="7" fill="none" stroke="${TEAL_L}" stroke-dasharray="2 2"/>`
      + `<path d="M${ax + 26} ${ay + 46} h-7 v17 h-9 M${ax + 92} ${ay + 46} h7 v17 h9" fill="none" stroke="${AMBER}" stroke-width="2.2"/>`
      + `<rect x="${ax + 130}" y="${ay + 30}" width="44" height="16" rx="2" fill="${MOLD}"/><rect x="${ax + 124}" y="${ay + 64}" width="56" height="6" fill="${PCB}" stroke="${GREEN}"/>` + [136, 147, 158, 169].map(d => `<path d="M${ax + d} ${ay + 46} V${ay + 76}" stroke="${AMBER}" stroke-width="2"/>`).join(''),
    (ax, ay) => `<rect x="${ax}" y="${ay + 64}" width="180" height="6" fill="${PCB}" stroke="${GREEN}"/><rect x="${ax + 30}" y="${ay + 38}" width="120" height="24" rx="2" fill="${MOLD}"/>`
      + `<rect x="${ax + 62}" y="${ay + 56}" width="56" height="6" fill="${COPPER}" stroke="${RED}" stroke-width=".7"/><rect x="${ax + 30}" y="${ay + 57}" width="14" height="5" fill="${COPPER}" stroke="${RED}" stroke-width=".7"/><rect x="${ax + 136}" y="${ay + 57}" width="14" height="5" fill="${COPPER}" stroke="${RED}" stroke-width=".7"/>`
      + `<rect x="${ax + 70}" y="${ay + 48}" width="40" height="8" fill="${TEAL_L}" stroke="${TEAL}"/><path d="M${ax + 72} ${ay + 48} q-16 -8 -35 9 M${ax + 108} ${ay + 48} q16 -8 35 9" fill="none" stroke="${AMBER_L}" stroke-width="1.2"/>`,
    (ax, ay) => `<rect x="${ax + 18}" y="${ay + 44}" width="144" height="10" fill="${AMBER_XL}" stroke="${AMBER}"/><path d="M${ax + 18} ${ay + 47.5} h144 M${ax + 18} ${ay + 51} h144" stroke="${AMBER}" stroke-width=".5"/><rect x="${ax + 60}" y="${ay + 30}" width="60" height="12" fill="${TEAL_L}" stroke="${TEAL}"/>`
      + Array.from({ length: 8 }, (_, i) => `<circle cx="${ax + 64 + i * 7.4}" cy="${ay + 43}" r="1.5" fill="${BLUE}"/>`).join('') + [28, 41, 54, 67, 80].map(d => ball(ax + d, ay + 58.5)).join('')
      + `<path d="M${ax + 90} ${ay + 26} V${ay + 66}" stroke="${MUTED}" stroke-dasharray="3 2"/>` + [98, 111, 124, 137, 150].map(d => `<rect x="${ax + d - 4}" y="${ay + 54}" width="8" height="3" fill="${COPPER}" stroke="${RED}" stroke-width=".6"/>`).join(''),
    (ax, ay) => `<rect x="${ax + 40}" y="${ay + 28}" width="100" height="20" fill="${TEAL_L}" stroke="${TEAL}"/><rect x="${ax + 40}" y="${ay + 48}" width="100" height="4" fill="${AMBER_L}" stroke="${AMBER}" stroke-width=".7"/>`
      + [52, 72, 92, 112, 128].map(d => `<rect x="${ax + d - 4}" y="${ay + 52}" width="8" height="2" fill="${MUTED}"/>` + ball(ax + d, ay + 58.5, 4.2)).join('')
      + `<rect x="${ax + 38}" y="${ay + 24}" width="104" height="40" fill="none" stroke="${INK}" stroke-dasharray="3 2"/>` + dim(ax + 40, ay + 16, ax + 140, ay + 16, INK),
    (ax, ay) => `<rect x="${ax + 2}" y="${ay + 62}" width="88" height="8" fill="${AMBER_XL}" stroke="${AMBER}"/>` + [0, 1, 2, 3].map(i => `<rect x="${ax + 10 + i * 8}" y="${ay + 56 - i * 10}" width="54" height="5" fill="${TEAL_L}" stroke="${TEAL}" stroke-width=".7"/><rect x="${ax + 10 + i * 8}" y="${ay + 61 - i * 10}" width="54" height="${i ? 5 : 1}" fill="${AMBER_L}"/><path d="M${ax + 12 + i * 8} ${ay + 56 - i * 10} q-${6 + i * 4} -2 -${8 + i * 6} ${6 + i * 10}" fill="none" stroke="${AMBER}" stroke-width=".9"/>`).join('')
      + `<rect x="${ax + 104}" y="${ay + 46}" width="72" height="14" rx="2" fill="${MOLD}"/><rect x="${ax + 104}" y="${ay + 20}" width="72" height="14" rx="2" fill="${MOLD}"/>` + [110, 170].map(d => ball(ax + d, ay + 40, 4)).join('') + [114, 130, 146, 162].map(d => ball(ax + d, ay + 63.5, 3.2)).join(''),
    (ax, ay) => `<rect x="${ax + 8}" y="${ay + 40}" width="164" height="8" fill="${AMBER_XL}" stroke="${AMBER}"/><rect x="${ax + 100}" y="${ay + 42}" width="18" height="4" fill="${TEAL_L}" stroke="${TEAL}" stroke-width=".7"/><rect x="${ax + 13}" y="${ay + 20}" width="111" height="20" fill="#94a3b8" fill-opacity=".45"/><rect x="${ax + 18}" y="${ay + 26}" width="32" height="14" fill="${TEAL_L}" stroke="${TEAL}"/><rect x="${ax + 54}" y="${ay + 28}" width="24" height="12" fill="${BLUE_L}" stroke="${BLUE}"/><rect x="${ax + 82}" y="${ay + 30}" width="20" height="10" fill="${PINK_L}" stroke="${PINK}"/>`
      + [106, 114].map(d => `<rect x="${ax + d}" y="${ay + 34}" width="5" height="6" fill="${INK_2}"/>`).join('') + `<path d="M${ax + 13} ${ay + 40} V${ay + 20} H${ax + 124} V${ay + 40}" fill="none" stroke="${INK}" stroke-width="1.8"/>`
      + `<rect x="${ax + 136}" y="${ay + 34}" width="32" height="6" fill="${COPPER}" stroke="${RED}" stroke-width=".7"/><path d="M${ax + 146} ${ay + 26} a6 6 0 0 1 12 0 M${ax + 142} ${ay + 22} a10 10 0 0 1 20 0" fill="none" stroke="${AMBER}" stroke-width="1.2"/>`
      + `<rect x="${ax + 30}" y="${ay + 48}" width="30" height="9" fill="${TEAL_L}" stroke="${TEAL}"/>` + [70, 80, 90].map(d => `<rect x="${ax + d}" y="${ay + 48}" width="5" height="6" fill="${INK_2}"/>`).join('')
  ];
  // 圖上的位置：每個標籤的引線終點（相對於小圖原點）
  // 圈字母位置（相對於小圖原點）；第三、四個數是引線指到的構件位置，沒有就不畫引線
  const anchors = { gullWing: [12, 60], throughHole: [158, 72], thermalPad: [90, 62], lands: [36, 62], bga: [20, 74, 28, 61], lga: [160, 68, 150, 57], rdl: [158, 44, 141, 50], ubm: [158, 64, 132, 53], oneToOne: [90, 14], daf: [26, 54], pop: [140, 40], shield: [68, 20], antenna: [152, 34], bothSides: [45, 57] };
  let svg = '';
  cells.forEach(([name, ks], i) => {
    const x = 16 + (i % 3) * (cw + gx), y = y0 + Math.floor(i / 3) * (chh + 12), ax = x + 8, ay = y + 8 + th;
    svg += card(x, y, cw, chh) + para(x + cw / 2, y + 20, L(name), cw - 14, 11, INK, 'middle', 700).svg + art[i](ax, ay);
    let yy = ay + 92;
    ks.forEach((k, j) => {
      const p = para(x + 24, yy, L(k), cw - 28, 11, INK_2, 'start');
      const [dx, dy, tx, ty] = anchors[k];
      if (tx !== undefined) svg += lead(ax + tx, ay + ty, ax + dx, ay + dy);
      svg += `<circle cx="${x + 13}" cy="${yy - 4}" r="7" fill="#ffffff" stroke="${TEAL}"/>` + t(x + 13, yy - 0.5, String.fromCharCode(97 + j), 11, TEAL, 'middle', 700)
        + `<circle cx="${ax + dx}" cy="${ay + dy}" r="7" fill="#ffffff" stroke="${TEAL}"/>` + t(ax + dx, ay + dy + 3.5, String.fromCharCode(97 + j), 11, TEAL, 'middle', 700) + p.svg;
      yy += p.height + 2;
    });
  });
  return { svg, height: y0 + 2 * chh + 12 + 8 };
}

// ch20 常見異常：一張打線封裝剖面標出五種異常的位置（取代原本只列「異常→結果」的方框圖，結果沿用正文表格）；
// 沖線在剖面看不出側向彎曲，另畫俯視小圖；底部填充屬覆晶結構，另畫覆晶小圖（技術審查修正：空洞的結果是散熱變差與可靠度問題兩項）
function packageDefects(spec, en, kit) {
  const { L, t, para, mark } = tools(spec, en, kit);
  const y0 = 12;
  let svg = card(16, y0, 356, 168);
  // 剖面：導線架或基板、晶粒、金屬線、封膠
  svg += `<rect x="32" y="${y0 + 34}" width="324" height="94" rx="3" fill="#cbd5e1" stroke="${INK_2}"/><rect x="36" y="${y0 + 128}" width="316" height="18" fill="${SI}" stroke="${INK_2}"/>`;
  svg += `<path d="M130 ${y0 + 96} H256 V${y0 + 115} L249 ${y0 + 124} H130 Z" fill="${TEAL_L}" stroke="${TEAL}"/><path d="M251 ${y0 + 121} l-9 -5 l-6 3 M253 ${y0 + 117} l-7 -2" fill="none" stroke="${RED}" stroke-width="1.2"/><rect x="126" y="${y0 + 124}" width="134" height="4" fill="${MUTED}"/>`;
  svg += `<rect x="134" y="${y0 + 94}" width="8" height="2" fill="${AMBER}"/><rect x="244" y="${y0 + 94}" width="8" height="2" fill="${AMBER}"/><rect x="50" y="${y0 + 126}" width="12" height="2" fill="${AMBER}"/><rect x="322" y="${y0 + 126}" width="12" height="2" fill="${AMBER}"/>`;
  svg += `<path d="M138 ${y0 + 94} Q92 ${y0 + 48} 56 ${y0 + 126}" fill="none" stroke="${AMBER}" stroke-width="1.6"/><path d="M328 ${y0 + 126} Q292 ${y0 + 48} 254 ${y0 + 84} q-3 3 -6 1" fill="none" stroke="${AMBER}" stroke-width="1.6"/>`;
  svg += `<rect x="146" y="${y0 + 92}" width="66" height="3.2" fill="#ffffff" stroke="${RED}" stroke-width=".7"/>` + [[196, 52, 6], [214, 62, 4.5], [184, 64, 3.5], [228, 48, 3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y0 + y}" r="${r}" fill="#ffffff" stroke="${INK_2}" stroke-width=".8"/>`).join('');
  const pos = [['A', 268, 124], ['B', 238, 78], ['C', 86, 70], ['D', 170, 84], ['E', 246, 44]];
  svg += pos.map(([l, x, y]) => mark(x, y0 + y, l)).join('');
  // C：沖線俯視小圖；E：覆晶的底部填充小圖
  svg += card(388, y0, 236, 80) + card(388, y0 + 88, 236, 80);
  svg += `<rect x="440" y="${y0 + 22}" width="34" height="36" fill="${TEAL_L}" stroke="${TEAL}"/>` + [26, 34, 42, 50].map(d => `<rect x="398" y="${y0 + d - 1}" width="12" height="3" fill="${AMBER}"/>`).join('')
    + `<path d="M440 ${y0 + 26} H410 M440 ${y0 + 34} Q424 ${y0 + 40} 410 ${y0 + 34} M440 ${y0 + 42} Q426 ${y0 + 41} 410 ${y0 + 42} M440 ${y0 + 50} H410" fill="none" stroke="${AMBER}" stroke-width="1.3"/>`
    + `<circle cx="424" cy="${y0 + 39.5}" r="3" fill="none" stroke="${RED}" stroke-width="1.4"/>` + mark(400, y0 + 13, 'C') + `<path d="M426 ${y0 + 12} q6 8 0 14" fill="none" stroke="${BLUE}" stroke-width="1.4"/><path d="M423 ${y0 + 24} l3 3 l3 -4" fill="none" stroke="${BLUE}" stroke-width="1.4"/>`;
  svg += para(484, y0 + 26, L('sweepCause'), 132, 10, INK_2, 'start').svg;
  const fy = y0 + 104;
  svg += `<rect x="404" y="${fy + 34}" width="76" height="10" fill="${SI}" stroke="${INK_2}"/><path d="M402 ${fy + 34} L408 ${fy + 26} H476 L482 ${fy + 34} Z" fill="${AMBER_L}" stroke="${AMBER}" stroke-width=".8"/>`
    + [414, 424, 434, 444, 454, 464].map(x => `<rect x="${x - 2}" y="${fy + 26}" width="5" height="8" rx="2" fill="${BLUE_L}" stroke="${BLUE}" stroke-width=".6"/>`).join('')
    + `<rect x="408" y="${fy + 10}" width="68" height="16" fill="${TEAL_L}" stroke="${TEAL}"/><ellipse cx="448" cy="${fy + 30}" rx="5" ry="3" fill="#ffffff" stroke="${INK_2}" stroke-width=".8"/>` + mark(400, fy - 3, 'E');
  svg += para(492, fy + 14, L('voidCause'), 124, 10, INK_2, 'start').svg;
  // 下方：五種異常的名稱與結果
  const y1 = y0 + 188, w = 608 / 5;
  const items = [['A', 'chipping', 'chipRes'], ['B', 'nonStick', 'open'], ['C', 'sweep', 'short'], ['D', 'delam', 'reliab'], ['E', 'voids', 'voidRes']];
  let hMax = 0;
  items.forEach(([l, a, b], i) => {
    const x = 16 + i * w;
    const n = para(x + 22, y1, L(a), w - 26, 11, INK, 'start', 700), r = para(x + 22, y1 + n.height + 2, L(b), w - 26, 10.5, RED, 'start');
    svg += mark(x + 9, y1 - 4, l) + n.svg + r.svg;
    hMax = Math.max(hMax, n.height + r.height + 2);
  });
  return { svg, height: y1 + hMax + 4 };
}

// ch20 為什麼要封裝：中間是一顆封裝的剖面（封膠包住晶粒、基板、錫球、電路板），上方是剛切下來、又小又脆弱的晶粒；
// 四個任務固定在 640 寬的四角，不另做手機版面。散熱同時畫向上（穿過外殼）與向下（經錫球進電路板）（技術審查修正）
function packageJobs(spec, en, kit) {
  const { L, t, para, arrow, lead } = tools(spec, en, kit);
  let svg = para(320, 24, L('house'), 560, 12.5, INK, 'middle', 800).svg;
  // 中：剛切下來的晶粒 → 封裝剖面
  const cx = 320, dy = 50;
  const bx = cx - 66;
  svg += `<rect x="${bx}" y="${dy}" width="32" height="10" fill="${TEAL_L}" stroke="${TEAL}"/>` + [4, 12, 20, 28].map(d => `<rect x="${bx + d - 2}" y="${dy - 2}" width="4" height="2" fill="${AL}"/>`).join('') + `<path d="M${bx + 26} ${dy} l3 5 l-2 5" fill="none" stroke="${RED}" stroke-width="1"/>`
    + para(bx + 40, dy + 9, L('fragile'), 120, 10, INK_2, 'start', 600).svg + arrow(bx + 16, dy + 14, cx - 22, dy + 42, MUTED, 1.4);
  const mt = dy + 46, mb = mt + 44, sb = mb + 12, bt = sb + 14;
  svg += `<rect x="${cx - 62}" y="${mt}" width="124" height="${mb - mt}" rx="3" fill="${MOLD}" stroke="${INK_2}"/><rect x="${cx - 30}" y="${mb - 14}" width="60" height="14" fill="${TEAL_L}" stroke="${TEAL}"/>` + [-1, 1].map(s => `<rect x="${cx + s * 25 - 2}" y="${mb - 15}" width="4" height="2" fill="${AL}"/><path d="M${cx + s * 25} ${mb - 15} Q${cx + s * 40} ${mb - 30} ${cx + s * 50} ${mb - 1}" fill="none" stroke="${AMBER}" stroke-width="1.3"/>`).join('')
    + `<rect x="${cx - 70}" y="${mb}" width="140" height="${sb - mb}" fill="${SI}" stroke="${INK_2}"/>` + Array.from({ length: 7 }, (_, i) => `<circle cx="${cx - 54 + i * 18}" cy="${sb + 6}" r="5.5" fill="${SOLDER_D}" stroke="${INK_2}"/>`).join('')
    + `<rect x="${cx - 78}" y="${bt - 1}" width="156" height="13" fill="${BOARD}" stroke="${GREEN}"/>` + t(cx, bt + 9, L('board'), 8.5, GREEN, 'middle', 700);
  // 散熱：向上穿過外殼、向下經錫球進電路板
  const wave = (x, y1, y2) => `<path d="M${x} ${y1} q4 ${(y2 - y1) / 4} 0 ${(y2 - y1) / 2} q-4 ${(y2 - y1) / 4} 0 ${(y2 - y1) / 2}" fill="none" stroke="${HOT}" stroke-width="1.6"/>` + `<path d="M${x - 4} ${y2 + (y2 < y1 ? 5 : -5)} L${x} ${y2} L${x + 4} ${y2 + (y2 < y1 ? 5 : -5)}" fill="none" stroke="${HOT}" stroke-width="1.6"/>`;
  svg += wave(cx - 40, mt - 2, mt - 22) + wave(cx + 40, mt - 2, mt - 22) + wave(cx - 45, sb + 1, bt + 9) + wave(cx + 45, sb + 1, bt + 9);
  // 四角的任務卡
  const box = (x, y, k, d, extra) => {
    const head = t(x + 12, y + 22, L(k), 12, INK, 'start', 800), body = para(x + 12, y + 40, L(d), 196, 10.5, INK_2, 'start');
    const ex = extra ? extra(x, y + 44 + body.height) : { svg: '', height: 0 };
    return { svg: head + body.svg + ex.svg, height: 44 + body.height + ex.height };
  };
  const pr = box(16, 40, 'protect', 'protectD'), ht = box(404, 40, 'heat', 'heatD');
  const y2 = Math.max(pr.height, ht.height) + 52;
  const cnBody = para(28, y2 + 40, en ? `${L('connectD1')} ${L('connectD2')}` : `${L('connectD1')}，${L('connectD2')}`, 196, 10.5, INK_2, 'start');
  // 小圖：晶粒上微小的焊墊 → 電路板能焊接的錫球
  const iy = y2 + 44 + cnBody.height + 6;
  const conn = { svg: t(28, y2 + 22, L('connect'), 12, INK, 'start', 800) + cnBody.svg
    + `<rect x="34" y="${iy}" width="34" height="10" fill="${TEAL_L}" stroke="${TEAL}"/><rect x="48" y="${iy + 10}" width="6" height="2" fill="${AMBER}"/>` + arrow(76, iy + 8, 104, iy + 8, AMBER, 1.3)
    + `<circle cx="120" cy="${iy + 8}" r="7" fill="${SOLDER_D}" stroke="${INK_2}"/>` + t(51, iy + 28, L('pads'), 9.5, INK_2, 'middle', 600) + t(120, iy + 28, L('balls'), 9.5, INK_2, 'middle', 600), height: 44 + cnBody.height + 42 };
  const sp = box(404, y2, 'support', 'supportD');
  const hTop = Math.max(pr.height, ht.height) + 4, hBot = Math.max(conn.height, sp.height) + 4;
  svg += card(16, 40, 220, hTop, '#ffffff', BLUE) + pr.svg + card(404, 40, 220, hTop, '#ffffff', HOT) + ht.svg;
  svg += card(16, y2, 220, hBot, '#ffffff', AMBER) + conn.svg + card(404, y2, 220, hBot, '#ffffff', GREEN) + sp.svg;
  // 保護：濕氣、灰塵、外力被擋在封膠外；連接：微小的焊墊轉接成錫球
  svg += [[cx - 76, mt + 8], [cx - 70, mt + 24]].map(([x, y]) => `<path d="M${x} ${y} q-3 5 0 7 q3 -2 0 -7" fill="${BLUE_L}" stroke="${BLUE}" stroke-width=".8"/>`).join('') + `<circle cx="${cx - 74}" cy="${mt + 38}" r="1.8" fill="${MUTED}"/>`
    + `<path d="M${cx - 66} ${mt + 14} l-6 -4 M${cx - 66} ${mt + 30} l-6 4" stroke="${BLUE}" stroke-width="1.2"/>` + lead(236, 60, cx - 74, mt + 6);
  svg += lead(236, y2 + 20, cx - 54, sb + 8) + lead(404, 60, cx + 42, mt - 20) + lead(404, y2 + 20, cx + 72, mb + 6);
  const bottom = Math.max(y2 + hBot, bt + 16);

  return { svg, height: bottom + 8 };
}

export const PICTORIALS = { packagingFlow, flipChipBumps, packageFamilies, packageDefects, packageJobs };
export { packagingFlow, flipChipBumps, packageFamilies, packageDefects, packageJobs };
