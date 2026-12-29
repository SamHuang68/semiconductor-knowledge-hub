// ch20 的段落實物示意圖繪製函式；共用配色與工具在 pictorials/shared.js。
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
  waferTop,
  COPPER,
  AL,
  GREEN,
  card,
  fullDies,
  MOLD
} from './shared.js';
import { SLATE, WARM, box, shape, dot, oval, line, go, good, ring, balls } from './scenes.js';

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
  yr = Math.max(yr + short.height, yv + 50) + 4;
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

// 有機基板：淺黃底、褐線，與本章的封裝剖面一致
const SUBSTRATE = [AMBER_XL, AMBER];
// 斜看的方塊：正面 w × h，往右後方退 d；三個面各一色
const solid = (x, y, w, h, d, [front, top, side, stroke], opacity = 1) => {
  const dy = -d * 0.55, o = opacity < 1 ? ` fill-opacity="${opacity}"` : '';
  const face = (fill, p) => `<path d="${p}" fill="${fill}"${o} stroke="${stroke}" stroke-width="1.1" stroke-linejoin="round"/>`;
  return face(top, `M${x} ${y}l${d} ${dy}h${w}l${-d} ${-dy}Z`) + face(side, `M${x + w} ${y}l${d} ${dy}v${h}l${-d} ${-dy}Z`) + face(front, `M${x} ${y}h${w}v${h}h${-w}Z`);
};
const DIE_3D = ['#99f6e4', '#ccfbf1', '#5eead4', '#0f766e'], SUB_3D = ['#fde9b8', '#fef7dc', '#f3d58c', '#92400e'], MOLD_3D = ['#46566c', '#64748b', '#33415a', '#0f172a'];

// ch20 傳統封裝的流程：九步依序。從黏晶到檢查，同一顆晶粒、同一片基板維持同樣大小，讀者看得到它接上金線、包進封膠、印字、長出錫球；
// 切割分成刀片與隱形切割兩格；晶背研磨不畫保護膠膜，以免跨段取材；第 9 步「檢查」正文沒有細節，只畫放大鏡下的成品
function packagingFlow(spec, en, kit) {
  const { L, para, breakAt, arrow } = tools(spec, en, kit);
  const aH = 84, CUT = { dicingHow: '鑽石刀', attachHow: '只挑出', stealthSplit: '讓' };
  // 封裝本體：基板正面左上角在 (x, y)，寬 92、退 22
  const sub = (x, y) => solid(x, y, 92, 8, 22, SUB_3D), chip = (x, y) => solid(x + 28, y - 13, 42, 10, 13, DIE_3D);
  const wires = (x, y) => [0, 1, 2].map(k => { const a = x + 36 + k * 4, b = y - 13.5 - k * 2.2; return `M${a} ${b}C${a - 4} ${b - 15} ${x + 12 + k * 4} ${b - 12} ${x + 9 + k * 5} ${y - 2 - k * 2.7}`; }).map(d => line(d, '#c2410c', 1.4)).join('')
    + [0, 1, 2].map(k => { const a = x + 70 + k * 4, b = y - 13.5 - k * 2.2; return line(`M${a} ${b}C${a + 6} ${b - 15} ${x + 86 + k * 4} ${b - 12} ${x + 87 + k * 5} ${y - 2 - k * 2.7}`, '#c2410c', 1.4); }).join('');
  const body = (x, y, o = 1) => solid(x, y - 28, 92, 28, 22, MOLD_3D, o);
  // 印在頂面的型號與批號：只畫線條，不寫字
  const print = (x, y) => line(`M${x + 14} ${y - 31}h40M${x + 20} ${y - 34.5}h52`, '#ffffff', 2.2);
  const whole = (x, y) => [0, 1, 2, 3, 4, 5].map(k => dot('al', x + 10 + k * 14.4, y + 13, 5.4)).join('') + sub(x, y) + body(x, y) + print(x, y);
  const saw = (cx, cy, r) => dot('steel', cx, cy, r, 1.4) + dot('dark', cx, cy, r * 0.28) + line(`M${cx + r * 0.75} ${cy - r * 1.05}a${r * 1.3} ${r * 1.3} 0 0 1 ${r * 0.55} ${r * 0.7}`, INK_2, 1.4);
  const tape = (x, w) => box([BLUE_L, BLUE], x, 74, w, 4, 0, 0.9);
  const tiles = (x, xs, w) => xs.map(d => box('si', x + d, 54, w, 20) + box('die', x + d, 54, w, 5)).join('');
  const cells = [
    { w: 150, blocks: [[0, 150, ['backgrind', 'backgrindHow']]], art: () => `<rect x="15" y="40" width="120" height="16" fill="#ffffff" stroke="${MUTED}" stroke-dasharray="4 3"/>` + box('si', 15, 56, 120, 16) + box('die', 15, 72, 120, 6)
      + box('gate', 40, 18, 70, 12, 2) + [44, 56, 68, 80, 92].map(x => box('res', x, 30, 9, 8)).join('') + line('M75 4V18', INK_2, 5) + line('M92 9a18 5 0 0 1 -34 0', INK_2, 1.5) + `<path d="M58 9l-2 6 6 -2z" fill="${INK_2}"/>` + arrow(124, 26, 124, 38, INK_2, 1.6) },
    { w: 280, blocks: [[0, 140, ['dicing', 'dicingHow']], [140, 140, ['stealth', 'stealthHow', 'stealthSplit']]], art: () => tape(10, 120) + tiles(0, [14, 74], 52) + saw(70, 44, 26)
      + `<path d="M140 0V${aH + 8}" stroke="${LINE}"/>` + tape(150, 120) + box('si', 154, 54, 112, 20) + box('die', 154, 54, 53, 5) + box('die', 213, 54, 53, 5) + `<path d="M196 6L209 65h2L224 6Z" fill="${BLUE_L}" fill-opacity=".7" stroke="${BLUE}"/>` + line('M210 60v11', '#c2410c', 3, '2.5 3') + arrow(196, 85, 154, 85, BLUE, 1.6) + arrow(224, 85, 266, 85, BLUE, 1.6) },
    { w: 150, blocks: [[0, 150, ['attach', 'attachHow']]], art: () => waferTop(24, 22, 21, '#f8fafc') + fullDies(24, 22, 21, 6).map(d => box(d.i === 2 && d.j === 2 || d.i === 4 && d.j === 3 ? 'hot' : 'die', d.x + 0.6, d.y + 0.6, d.s - 1.2, d.s - 1.2, 0, 0.6)).join('')
      + sub(20, 70) + solid(52, 32, 42, 10, 13, DIE_3D) + `<path d="M75 -2V18l-6 8h22l-6 -8V-2" fill="#ffffff" stroke="${INK_2}" stroke-width="1.3" stroke-linejoin="round"/>` + arrow(62, 45, 62, 58, TEAL, 1.8) + arrow(85, 45, 85, 58, TEAL, 1.8) },
    { w: 194, blocks: [[0, 194, ['wire', 'wireHow']]], art: () => sub(40, 70) + chip(40, 70) + wires(40, 70) },
    { w: 194, blocks: [[0, 194, ['mold', 'moldHow']]], art: () => sub(40, 70) + chip(40, 70) + wires(40, 70) + body(40, 70, 0.62) },
    { w: 194, blocks: [[0, 194, ['mark', 'markHow']]], art: () => sub(40, 70) + body(40, 70) + print(40, 70) + box('steel', 112, 0, 24, 11, 2) + line('M122 11L113 35', '#c2410c', 2.4) + dot(['#fdba74', '#c2410c'], 113, 35.5, 3) },
    { w: 194, blocks: [[0, 194, ['ball', 'ballHow']]], art: () => [0, 1, 2, 3, 4, 5].map(k => dot('al', 20 + k * 14.4, 77, 5.4)).join('') + sub(10, 64) + body(10, 64) + print(10, 64)
      + ['M143 62h-6v13h-6M175 62h6v13h5', 'M182 55h4v13h3'].map(d => line(d, '#6b7280', 5) + line(d, '#e5e7eb', 2.8)).join('') + solid(143, 48, 32, 20, 11, MOLD_3D) },
    { w: 194, blocks: [[0, 194, ['sing', 'singHow']]], art: () => solid(8, 66, 156, 8, 22, SUB_3D) + [[8, 22], [38, 92], [138, 26]].map(([x, w]) => solid(x, 38, w, 28, 22, MOLD_3D)).join('') + line('M52 35h40M58 31.5h52M12 35h10M144 35h14', '#ffffff', 2.2)
      + [34, 134].map(x => line(`M${x} 82V38l22 -12`, '#c2410c', 1.6, '4 3')).join('') + dot('steel', 134, 34, 20, 1.4) + dot('dark', 134, 34, 5) },
    { w: 194, blocks: [[0, 194, ['inspect']]], art: () => line('M148 64L172 88', INK_2, 8) + `<ellipse cx="97" cy="40" rx="78" ry="44" fill="#f0fdfa" stroke="${INK_2}" stroke-width="4"/>` + whole(40, 55) }
  ];
  const style = [[13, INK, 700], [11, INK_2, 400]];
  const block = (cx, w, keys) => { let yy = 0, out = ''; keys.forEach((k, i) => { const [s, c, wt] = style[i ? 1 : 0]; const p = CUT[k] ? breakAt(cx, yy, L(k), CUT[k], w - 12, s, c, 'middle', wt) : para(cx, yy, L(k), w - 12, s, c, 'middle', wt); out += p.svg; yy += p.height + (i ? 3 : 1); }); return { out, h: yy }; };
  let svg = '', y = 12;
  [cells.slice(0, 3), cells.slice(3, 6), cells.slice(6)].forEach((row, r) => {
    const gx = (608 - row.reduce((a, c) => a + c.w, 0)) / 2, bl = row.map(c => c.blocks.map(([bx, bw, keys]) => ({ bx, ...block(bx + bw / 2, bw, keys) })));
    const h = 14 + aH + 24 + Math.max(...bl.flat().map(b => b.h)) - 4;
    let x = 16;
    row.forEach((c, i) => {
      svg += card(x, y, c.w, h) + `<g transform="translate(${x} ${y + 14})">${c.art()}</g>` + bl[i].map(b => `<g transform="translate(${x} ${y + 14 + aH + 24})">${b.out}</g>`).join('');
      if (i < 2) svg += arrow(x + c.w + 1, y + 58, x + c.w + gx - 1, y + 58, TEAL, 2);
      x += c.w + gx;
    });
    if (r < 2) {
      const from = 624 - row[2].w / 2, to = 16 + [cells[3], cells[6]][r].w / 2, yb = y + h;
      svg += `<path d="M${from} ${yb} V${yb + 12} H${to} V${yb + 18}" fill="none" stroke="${TEAL}" stroke-width="2"/>` + arrow(to, yb + 15, to, yb + 25, TEAL, 2);
    }
    y += h + 26;
  });
  return { svg, height: y - 14 };
}

// ch20 常見的封裝形式：三種封裝用同一個比例，上排斜看外形，下排看底面。導線架封裝的接腳在四周（上）或底部周圍（下）；
// BGA 的錫球布滿整個底面；晶圓級封裝先在整片晶圓上長好錫球再切開，切下來就和晶粒一樣大
function packageForms(spec, en, kit) {
  const { L, t, para, arrow } = tools(spec, en, kit);
  const cw = 196, y0 = 12, yTop = y0 + 90, yBot = y0 + 208;
  // 斜看的封裝：頂面、正面與右側面
  const block = (cx, cy, w, h, [front, top, side, stroke]) => { const k = w * 0.4, v = w * 0.42, x = cx - w / 2 - k / 2, y = cy + v / 2; const f = (c, p) => `<path d="${p}" fill="${c}" stroke="${stroke}" stroke-width="1.1" stroke-linejoin="round"/>`; return { x, y, k, v, svg: f(top, `M${x} ${y}l${k} ${-v}h${w}l${-k} ${v}Z`) + f(side, `M${x + w} ${y}l${k} ${-v}v${h}l${-k} ${v}Z`) + f(front, `M${x} ${y}h${w}v${h}h${-w}Z`) }; };
  const pin = d => line(d, '#6b7280', 4.4) + line(d, '#e5e7eb', 2.4);
  const art = [
    cx => {
      const b = block(cx, yTop - 4, 74, 12, MOLD_3D), n = [0, 1, 2, 3, 4, 5, 6], X = 74;
      const back = n.map(i => { const px = b.x + b.k + 6 + i * 10.2; return pin(`M${px + 1} ${b.y - b.v + 5}l3 -7h0l4 -5`); }).join('');
      const left = n.map(i => { const f = 0.08 + i * 0.14; return pin(`M${(b.x + b.k * f).toFixed(1)} ${(b.y + 6 - b.v * f).toFixed(1)}h-7v7h-7`); }).join('');
      const right = n.map(i => { const f = 0.94 - i * 0.14; return pin(`M${(b.x + X + b.k * f).toFixed(1)} ${(b.y + 6 - b.v * f).toFixed(1)}h7v7h7`); }).join('');
      const front = n.map(i => { const px = b.x + 6 + i * 10.2; return pin(`M${px} ${b.y + 7}l-1.5 6l-4 6`); }).join('');
      const s = 74, x = cx - s / 2, y = yBot - s / 2;
      const under = box(['#46566c', '#0f172a'], x, y, s, s, 2) + box('al', cx - 17, yBot - 17, 34, 34, 0, 1) + [0, 1, 2, 3, 4, 5].flatMap(i => { const d = 9 + i * 10; return [[x + d, y], [x + d, y + s - 10], [x, y + d], [x + s - 10, y + d]].map(([a, c], k) => box('al', a, c, k < 2 ? 6 : 10, k < 2 ? 10 : 6, 0, 0.8)); }).join('');
      return back + left + b.svg + right + front + line(`M${b.x + 26} ${b.y - 14}h32M${b.x + 32} ${b.y - 20}h22`, '#ffffff', 2) + dot(['#ffffff', ''], b.x + 9, b.y - 5, 2) + under;
    },
    cx => {
      const w = 108, b = block(cx, yTop + 2, w, 7, SUB_3D);
      const mold = block(cx + 1, yTop - 8, 84, 9, MOLD_3D);
      const s = 108, x = cx - s / 2, y = yBot - s / 2, n = 10, p = (s - 10) / n;
      return [...Array(9)].map((_, i) => dot('al', b.x + 8 + i * 11.5, b.y + 11, 4.6, 0.9)).join('') + [...Array(5)].map((_, i) => dot('al', b.x + w + 6 + i * 8, b.y + 8 - i * 8.6, 4, 0.9)).join('') + b.svg + mold.svg + line(`M${mold.x + 30} ${mold.y - 15}h36M${mold.x + 36} ${mold.y - 21}h26`, '#ffffff', 2)
        + box(['#fde9b8', '#92400e'], x, y, s, s, 2) + [...Array(n * n)].map((_, i) => dot('al', x + 5 + p * (i % n + 0.5), y + 5 + p * (Math.floor(i / n) + 0.5), 3.7, 0.8)).join('');
    },
    cx => {
      const R = 82, s = 23, cy = yTop - 2, ky = 0.42, cells = fullDies(0, 0, R, 7), pick = cells.find(d => d.i === 5 && d.j === 5) || cells[cells.length - 1];
      let grid = '', balls9 = '';
      cells.forEach(d => {
        const gone = d === pick, x = cx + d.x + 1, y = cy + (d.y + 1) * ky;
        grid += box(gone ? ['#ffffff', '#94a3b8'] : 'die', x, y, d.s - 2, (d.s - 2) * ky, 0, 0.8);
        if (!gone) for (let k = 0; k < 9; k++) balls9 += `M${(x + 4 + (k % 3) * 6.7).toFixed(1)} ${(y + 2 + Math.floor(k / 3) * 2.8).toFixed(1)}h.01`;
      });
      const x = cx - s / 2, y = yBot - s / 2 - 6;
      return shape('si', `M${cx - R} ${cy}v6A${R} ${R * ky} 0 0 0 ${cx + R} ${cy + 6}v-6Z`) + `<ellipse cx="${cx}" cy="${cy}" rx="${R}" ry="${R * ky}" fill="#c7d2dc" stroke="#475569" stroke-width="1.2"/>` + grid + line(balls9, '#46566c', 2)
        + arrow(cx + pick.x + s / 2, cy + (pick.y + s) * ky + 6, cx + 6, y - 18, TEAL, 2)
        + `<rect x="${x - 5}" y="${y - 5}" width="${s + 10}" height="${s + 10}" fill="none" stroke="${INK_2}" stroke-dasharray="3 2"/>` + box('die', x, y, s, s, 0, 1.2) + [...Array(9)].map((_, k) => dot('al', x + 4 + (k % 3) * 7.5, y + 4 + Math.floor(k / 3) * 7.5, 2.8, 0.8)).join('');
    }
  ];
  const rows = i => [[`v${i}0`, 0], [`v${i}1`, 0], [`v${i}2`, 1]].map(([k, use]) => ({ use, p: para(0, 0, L(k), cw - 38, 12, INK, 'start', 600).height + (use ? 15 : 0), k }));
  const all = [0, 1, 2].map(rows), rh = [0, 1, 2].map(k => Math.max(...all.map(r => r[k].p)) + 12);
  const yt = yBot + 66, height = yt + rh.reduce((a, b) => a + b, 0) + 2;
  let svg = '';
  [0, 1, 2].forEach(i => {
    const x = 16 + i * 206, cx = x + cw / 2;
    svg += card(x, y0, cw, height - y0) + para(cx, y0 + 24, L(`t${i}`), cw - 12, 14, TEAL, 'middle', 700).svg + art[i](cx);
    let y = yt;
    all[i].forEach(({ k, use, p }, n) => {
      svg += `<path d="M${x + 12} ${y} H${x + cw - 12}" stroke="${LINE}"/><circle cx="${x + 17}" cy="${y + (use ? 14 : 14)}" r="2.6" fill="${TEAL}"/>` + (use ? t(x + 27, y + 17, L('use'), 11, INK_2, 'start', 600) : '') + para(x + 27, y + 18 + (use ? 15 : 0), L(k), cw - 38, 12, INK, 'start', 600).svg;
      y += rh[n];
    });
  });
  return { svg, height: height + 10 };
}

// ch20 為什麼要封裝：中間是封裝剖面（封膠包住晶粒、基板、錫球、電路板），四個任務直接畫在它身上。
// 保護：水氣、灰塵與外力停在封膠表面；連接：藍線從晶粒焊墊經金線、基板、錫球走到電路板；散熱同時往上（穿過外殼）與往下（經錫球進電路板）；
// 支撐：整顆封裝可以用吸嘴拿起來搬運和組裝（技術審查修正）
function packageJobs(spec, en, kit) {
  const { L, t, para, breakAt, arrow, lead } = tools(spec, en, kit);
  const cx = 320, mt = 112, mb = 192, sb = 208, by = 217, bt = 226, bb = 244;
  let svg = para(cx, 26, L('house'), 600, 14, INK, 'middle', 800).svg;
  // 剛切下來的晶粒：又小又脆弱
  svg += box('die', 196, 50, 46, 12) + [201, 210, 219, 228, 235].map(x => box('al', x - 2, 47, 4, 3, 0, 0.7)).join('') + line('M232 50l3 5 -3 3 2 4', RED, 1.6) + t(250, 60, L('fragile'), 12, INK_2, 'start', 700) + arrow(219, 68, 219, mt - 6, MUTED, 1.8);
  // 封裝剖面
  svg += box(['#d5dde6', INK_2], 184, mt, 272, mb - mt, 4, 1.6) + box(SUBSTRATE, 170, mb, 300, sb - mb) + box(['#dcfce7', GREEN], 136, bt, 368, bb - bt) + Array.from({ length: 12 }, (_, i) => dot('al', 188 + i * 24, by, 9)).join('')
    + box(['#94a3b8', ''], 258, mb - 5, 124, 5) + box('die', 260, mb - 35, 120, 30) + line(`M266 ${mb - 31}H374`, '#0f766e', 2.4) + [268, 280, 360, 372].map(x => box('al', x - 3, mb - 38, 6, 3, 0, 0.8)).join('');
  const wire = (s, k, off) => `M${cx + s * (52 - k * 12)} ${mb - 38}C${cx + s * (62 + k * 2)} ${mb - 66 - k * 8} ${cx + s * (104 + off)} ${mb - 62 - k * 8} ${cx + s * (112 + off)} ${mb}`;
  svg += [wire(-1, 0, 0), wire(-1, 1, 12), wire(1, 1, 12)].map(d => line(d, '#c2410c', 1.8)).join('') + [208, 196, 444].map(x => box('cu', x - 5, mb - 1, 10, 3, 0, 0.6)).join('');
  // 連接：一條訊號從焊墊走到電路板
  svg += line(`${wire(1, 0, 0)}V${sb - 6}H428V${bt + 3}H466`, BLUE, 3.6) + t(cx, bb - 5, L('board'), 11.5, '#166534', 'middle', 700);
  svg += t(cx, mt + 18, L('pads'), 11.5, INK, 'middle', 700) + lead(cx + 20, mt + 23, 370, mb - 41) + lead(cx - 20, mt + 23, 270, mb - 41);
  // 散熱
  const wave = (x, a, b) => { const q = (b - a) / 4, s = Math.sign(b - a); return line(`M${x} ${a}q5 ${q} 0 ${2 * q}q-5 ${q} 0 ${2 * q - s * 3}`, '#c2410c', 2.2) + `<path d="M${x} ${b + s * 3}l-5 ${-s * 8}h10z" fill="#c2410c"/>`; };
  svg += [380, 404, 428].map(x => wave(x, mt - 5, mt - 34)).join('') + [284, 308, 332, 356].map(x => wave(x, sb - 13, bt - 2)).join('');
  // 保護：水滴、灰塵、外力都停在封膠表面
  const drop = (x, y) => `<path d="M${x} ${y - 9}C${x + 3} ${y - 3} ${x + 6} ${y} ${x + 6} ${y + 3}a6 6 0 0 1 -12 0C${x - 6} ${y} ${x - 3} ${y - 3} ${x} ${y - 9}Z" fill="${BLUE_L}" stroke="${BLUE}" stroke-width="1.2"/>`;
  svg += drop(171, 124) + drop(155, 136) + [[172, 146, 3], [163, 152, 2.2], [174, 156, 2]].map(([x, y, r]) => dot(['#a8a29e', '#57534e'], x, y, r, 0.8)).join('') + arrow(142, 174, 181, 174, INK_2, 3.4) + line(`M184 ${mt + 4}V${mb}`, BLUE, 4);
  const pr = para(16, 118, L('protectD'), en ? 116 : 118, 11.5, INK_2, 'start');
  svg += t(16, 98, L('protect'), 14, BLUE, 'start', 800) + pr.svg;
  svg += t(500, 88, L('heat'), 14, '#9a3412', 'start', 800) + para(500, 108, L('heatD'), 124, 11.5, INK_2, 'start').svg;
  svg += t(516, by + 4, L('balls'), 11.5, INK, 'start', 700) + lead(464, by, 512, by);
  // 下排：連接與支撐
  const y2 = 262, half = 299;
  const cT = para(136, y2 + 44, en ? `${L('connectD1')} ${L('connectD2')}` : `${L('connectD1')}，${L('connectD2')}`, half - 130, 11.5, INK_2, 'start');
  const sT = breakAt(462, y2 + 44, L('supportD'), '方便', 152, 11.5, INK_2, 'start');
  const h2 = Math.max(92, 44 + Math.max(cT.height, sT.height));
  svg += card(16, y2, half, h2) + card(325, y2, half, h2);
  const my = y2 + h2 / 2;
  svg += box('die', 28, my - 20, 38, 16) + box('al', 44, my - 4, 6, 3, 0, 0.8) + line(`M47 ${my}V${my + 20}H100V${my + 15}`, BLUE, 3) + dot('al', 100, my + 2, 14, 1.4) + t(136, y2 + 24, L('connect'), 14, BLUE, 'start', 800) + cT.svg;
  svg += `<path d="M386 ${y2 + 7}v18l-9 9h26l-9 -9v-18" fill="#ffffff" stroke="${INK_2}" stroke-width="1.5" stroke-linejoin="round"/>` + box(['#46566c', INK], 344, my - 8, 92, 22, 2) + box(SUBSTRATE, 340, my + 14, 100, 8) + Array.from({ length: 7 }, (_, i) => dot('al', 351 + i * 13, my + 27, 5)).join('') + arrow(334, my + 20, 334, my - 14, TEAL, 2.4) + t(462, y2 + 24, L('support'), 14, TEAL, 'start', 800) + sT.svg;
  return { svg, height: y2 + h2 + 10 };
}

// ── 小場景：封裝的熱、濕氣與應力 ──
// 被剪歪的凸塊：上緣跟著晶粒、下緣跟著基板，skew 是上下錯開的距離
const skewBump = (x, yTop, h, skew, m = 'al', r = 5) => shape(m, `M${x - r} ${yTop}H${x + r}C${x + r + 5} ${yTop + h * 0.35} ${x + r + 5 + skew} ${yTop + h * 0.65} ${x + r + skew} ${yTop + h}H${x - r + skew}C${x - r - 5 + skew} ${yTop + h * 0.65} ${x - r - 5} ${yTop + h * 0.35} ${x - r} ${yTop}Z`, 1);
const tear = (x, y) => `<path d="M${x} ${y - 6}C${x + 2.4} ${y - 2} ${x + 4} ${y} ${x + 4} ${y + 2}a4 4 0 0 1 -8 0C${x - 4} ${y} ${x - 2.4} ${y - 2} ${x} ${y - 6}Z" fill="#bae6fd" stroke="#075985" stroke-width="1"/>`;
// 焊球熱疲勞：受熱後基板比晶粒脹得多，離中心越遠，凸塊被拉得越歪
const bumpShearByDistance = () => box('die', 24, 20, 102, 18) + [-2, -1, 0, 1, 2].map(k => skewBump(75 + k * 22, 38, 18, k * 5, Math.abs(k) === 2 ? 'hot' : 'al', 4)).join('') + box(SUBSTRATE, 6, 56, 138, 14) + go(62, 11, 46, 11, SLATE, 1.6) + go(88, 11, 104, 11, SLATE, 1.6) + go(58, 80, 10, 80, WARM, 2.8) + go(92, 80, 140, 80, WARM, 2.8) + line('M75 14V78', SLATE, 1, '3 3');
// 左角沒有填膠，凸塊先裂；右邊灌了填膠，把凸塊包住一起受力
const cornerCrackUnderfill = () => shape('res', 'M86 38H128L142 58H86Z') + [-2, -1, 0, 1, 2].map(k => skewBump(75 + k * 22, 38, 20, k < 0 ? k * 5 : k * 1.5, k === -2 ? 'hot' : 'al', 4.4)).join('') + box('die', 22, 18, 106, 20) + box(SUBSTRATE, 6, 58, 138, 16) + line('M15 50l6 -3 4 4 5 -4 5 2', WARM, 2.6) + ring(26, 48, 16) + good(130, 14);
// 毛細流動：同樣時間，寬縫已流到底，窄縫只走了一小段
const capillaryStall = () => [[10, 16, 116, 1], [58, 7, 44, 0]].map(([y, g, front, ok]) => shape('res', `M14 ${y + 14 + g}V${y + 8}Q20 ${y + 10} 22 ${y + 14}H${front}q${ok ? 7 : 4} ${g / 2} 0 ${g}Z`, 1) + [36, 56, 76, 96, 116].map(x => box('al', x - 3.5, y + 14, 7, g, 3, 0.8)).join('') + box('die', 22, y, 104, 14) + box(SUBSTRATE, 8, y + 14 + g, 134, 8) + (ok ? go(100, y + 14 + g / 2, 134, y + 14 + g / 2, TEAL, 2) : line(`M${front + 10} ${y + 10}v${g + 9}`, WARM, 2.6))).join('');
// 先貼膜：膜已經在晶粒上，熱壓一次接好；模壓底填：封膠同時灌進縫隙、包住晶粒
const filmOrMoldFill = () => box('gate', 10, 4, 54, 9, 2) + go(18, 16, 18, 26, TEAL, 1.8) + go(56, 16, 56, 26, TEAL, 1.8) + box('die', 12, 30, 50, 14) + box('res', 12, 44, 50, 9) + [20, 31, 43, 54].map(x => box('al', x - 3, 44, 6, 11, 2, 0.8)).join('') + box(SUBSTRATE, 6, 66, 62, 10) + [20, 31, 43, 54].map(x => box('cu', x - 4, 63, 8, 3, 0, 0.7)).join('')
  + line('M75 6V84', '#a5dccf', 1.2, '3 3') + box(['#94a3b8', '#334155'], 84, 26, 60, 40, 2) + box('die', 92, 38, 44, 14) + [99, 109, 119, 129].map(x => box('al', x - 3, 52, 6, 14, 2, 0.8)).join('') + box(SUBSTRATE, 82, 66, 64, 10) + go(143, 14, 128, 34, TEAL, 2.2) + go(146, 59, 134, 59, TEAL, 2.2);
// 熱阻網路：晶粒的熱被厚封膠擋住，只有一點點出得去
const heatUnderMold = () => box(['#94a3b8', '#334155'], 18, 26, 114, 40, 3) + box('hot', 48, 50, 54, 16) + box(SUBSTRATE, 8, 66, 134, 10) + balls(12, 80, 126, 9, 4) + [56, 69, 82, 95].map(x => go(x, 47, x, 36, WARM, 2.4)).join('') + line('M46 31H104', WARM, 3) + line('M75 22c-3 -3 3 -5 0 -9', WARM, 1.6);
// 裸晶直露：晶背貼銦片，上面是均溫板與鰭片，熱直接往上走
const exposedDieCooling = () => [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => box('steel', 25 + i * 12, 14, 4.5, 18)).join('') + box('cu', 18, 32, 114, 14, 3) + box(['#cfeefa', '#0e7490'], 25, 36, 100, 6, 3) + box('al', 46, 46, 58, 5) + box('hot', 48, 51, 54, 15) + box(SUBSTRATE, 8, 66, 134, 10) + balls(12, 80, 126, 9, 4) + [57, 75, 93].map(x => go(x, 60, x, 5, WARM, 2.6)).join('');
// 封裝角落的特寫：晶粒底面是低介電層，最外側的凸塊被剪得最歪
const cornerBumpSkew = () => box('die', 8, 8, 96, 26) + box('low', 8, 34, 96, 8) + [24, 54, 84].map((x, i) => skewBump(x, 42, 24, 4 + i * 6, i === 2 ? 'hot' : 'al', 7)).join('') + box(SUBSTRATE, 8, 66, 134, 14) + go(128, 21, 98, 21, WARM, 2.8) + go(106, 86, 138, 86, WARM, 2.4);
// 同一個角落：裂紋穿過最外側凸塊的頸部，上方低介電層被撕開
const cornerBumpTorn = () => box('die', 8, 8, 96, 26) + shape('low', 'M8 34H62l6 3 8 -1 8 3 10 -2 10 1V42H8Z') + shape(['#ffffff', WARM], 'M60 34H104V36.5l-9 -1 -9 2.4 -9 -2 -8 1.6Z', 1.4) + [24, 54].map((x, i) => skewBump(x, 42, 24, 4 + i * 6, 'al', 7)).join('')
  + shape('hot', 'M77 42H91C94 45 95 47 95.5 49L88 53 82 49 73 53C72 49 74 45 77 42Z') + shape('hot', 'M78 61l6 -4 6 4 8 -4C102 60 106 63 103 66H89C84 65 80 63 78 61Z') + box(SUBSTRATE, 8, 66, 134, 14) + ring(88, 48, 23) + go(128, 21, 114, 21, WARM, 2.4) + go(114, 86, 138, 86, WARM, 2.4);
// 吸了濕氣的封裝，進入迴焊爐加熱
const wetPackageReflow = () => box('steel', 6, 78, 138, 6, 3) + [14, 42, 70, 98, 126].map(x => box(['#fdba74', WARM], x, 6, 16, 7, 2)).join('') + [22, 50, 78, 106, 134].map(x => line(`M${x} 17c-4 4 4 7 0 11`, WARM, 1.8)).join('') + box(['#94a3b8', '#334155'], 26, 34, 98, 28, 3) + box('die', 52, 47, 46, 12) + box(SUBSTRATE, 20, 62, 110, 8) + balls(24, 74, 102, 8, 4) + [[36, 44], [44, 54], [58, 40], [74, 42], [92, 40], [108, 45], [113, 55]].map(([x, y]) => tear(x, y)).join('') + go(6, 52, 20, 52, BLUE, 1.8);
// 水氣瞬間汽化：封裝鼓起、介面脫開、裂到外面
const popcornBurst = () => shape(['#94a3b8', '#334155'], 'M22 62V44Q26 34 46 26Q75 14 104 26Q124 34 128 44V62Z') + shape(['#ffffff', WARM], 'M36 60Q75 14 114 60Z', 1.6) + box('die', 52, 48, 46, 12) + line('M62 40c-4 -4 4 -6 0 -10M75 38c-4 -4 4 -6 0 -11M88 40c-4 -4 4 -6 0 -10', '#0e7490', 1.8)
  + line('M112 57l7 -8 -1 -7 9 -9M38 57l-7 -8 1 -7 -9 -9', WARM, 2.4) + box(SUBSTRATE, 16, 62, 118, 8) + balls(20, 76, 110, 8, 4) + go(128, 30, 140, 15, WARM, 2.4) + go(22, 30, 10, 15, WARM, 2.4);
// 打線焊點剖面：金球壓在鋁墊上，兩種原子越過界面互相擴散
const goldBall = (dy = 0) => shape(['#fcd34d', '#92400e'], `M70 ${4 - dy / 2}V${20 + dy}C46 ${22 + dy} 34 ${32 + dy} 34 ${42 + dy}Q34 ${50 + dy} 44 ${50 + dy}H106Q116 ${50 + dy} 116 ${42 + dy}C116 ${32 + dy} 104 ${22 + dy} 80 ${20 + dy}V${4 - dy / 2}Z`);
const goldAluminumMix = () => goldBall() + box('si', 8, 72, 134, 14) + box('al', 14, 50, 122, 22) + box(['#e7c59a', '#92400e'], 40, 47, 70, 9, 0, 0.9) + [[48, 62], [66, 66], [86, 63], [102, 65]].map(([x, y]) => dot(['#fcd34d', '#92400e'], x, y, 2.6, 0.8)).join('') + [[52, 36], [70, 32], [84, 37], [98, 34]].map(([x, y]) => dot(['#f3f4f6', '#4b5563'], x, y, 2.6, 0.8)).join('')
  + go(58, 40, 58, 66, WARM, 2.4) + go(92, 64, 92, 40, SLATE, 1.8);
// 空位集成一排空洞，連成一線後整顆焊球脫落
const ballLiftOff = () => box('si', 8, 72, 134, 14) + box('al', 14, 54, 122, 18) + box(['#e7c59a', '#92400e'], 40, 52, 70, 7, 0, 0.9) + [46, 55, 64, 73, 82, 91, 100].map((x, i) => oval(['#ffffff', WARM], x + 2, 52.5, 4 + (i % 2), 2.8, 1.4)).join('') + `<g transform="rotate(-6 60 40)">${goldBall(-5)}</g>` + go(128, 44, 128, 20, WARM, 2.6);

export const PICTORIALS = { flipChipBumps, packageFamilies, packageDefects, packagingFlow, packageForms, packageJobs, bumpShearByDistance, cornerCrackUnderfill, capillaryStall, filmOrMoldFill, heatUnderMold, exposedDieCooling, cornerBumpSkew, cornerBumpTorn, wetPackageReflow, popcornBurst, goldAluminumMix, ballLiftOff };
export { flipChipBumps, packageFamilies, packageDefects, packagingFlow, packageForms, packageJobs };
