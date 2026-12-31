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
  RED,
  tools,
  waferTop,
  GREEN,
  card,
  fullDies,
  MOLD
} from './shared.js';
import { SLATE, WARM, box, shape, dot, oval, line, go, good, ring, balls } from './scenes.js';

// ch20 覆晶：上段左右兩格是同一顆晶粒、同一片基板與電路板，只差在怎麼連接；橘色路徑都從晶粒內同一位置的電路出發、終點都在基板頂面，
// 打線要繞過晶粒邊緣，覆晶直直往下一顆凸塊就到；正下方是兩種做法的接點位置（俯視，同樣大小）。
// 下段左欄是三種覆晶凸塊的特寫與正文表格的接點間距（技術審查修正：微凸塊由晶粒焊墊往下依序為銅、鎳、錫銀焊帽，下方承接面不是有機基板），
// 右欄是三種底部填充。每一塊都不超過 296 寬，手機直接上下排（4.7.0）
function flipChipBumps(spec, en, kit) {
  const { L, t, para, lines, breakAt, lead } = tools(spec, en, kit);
  const PATH = '#ea580c', SOLDER = '#e2e8f0', W = 296, xs = [16, 328], y0 = 12, sep = en ? ': ' : '：';
  const sy = y0 + 104, die = x => x + 48; // 基板頂面；晶粒左緣，寬 136、高 34
  const chip = (x, y, face) => box('die', die(x), y, 136, 34) + box([MUTED, ''], die(x), face > 0 ? y : y + 30, 136, 4) + box([INK_2, INK], die(x) + 96, face > 0 ? y + 5 : y + 20, 18, 9);
  // 基板、錫球、電路板：兩格完全相同
  const base = x => box(SUBSTRATE, x + 16, sy, 208, 18) + t(x + 120, sy + 13, L('substrate'), 11, INK) + balls(x + 20, sy + 25, 200, 9, 7) + box(['#dcfce7', GREEN], x + 10, sy + 32, 220, 18) + t(x + 120, sy + 45, L('board'), 11, '#166534');
  const [a, b] = xs;
  // 左：打線
  const wire = (s, k) => `M${a + 116 + s * 62} ${sy - 41}C${a + 116 + s * 69} ${sy - 74 - k} ${a + 116 + s * 89} ${sy - 66 - k} ${a + 116 + s * 91} ${sy - 2}`;
  let svg = t(a + W / 2, y0 + 22, L('wb'), 14, INK, 'middle', 700) + t(b + W / 2, y0 + 22, L('fc'), 14, INK, 'middle', 700) + `<g transform="translate(28 0)">` + base(a)
    + box('al', die(a), sy - 4, 136, 4, 0, 0.6) + chip(a, sy - 38, 1) + [-62, 62].map(d => box('cu', a + 116 + d - 6, sy - 41, 12, 3, 0, 0.7)).join('') + [-91, 91].map(d => box('cu', a + 116 + d - 7, sy - 3, 14, 3, 0, 0.7)).join('')
    + line(wire(-1, 0), AMBER, 1.8) + line(`M${die(a) + 114} ${sy - 28}H${a + 178}V${sy - 41}`, PATH, 4) + line(wire(1, 0), PATH, 4) + '</g>' + base(b);
  // 右：覆晶，晶粒翻過來正面朝下，凸塊布滿整面直接焊到基板；底部填充補滿縫隙
  const gap = 15, dy = sy - gap - 34;
  svg += shape(['#fde68a', AMBER], `M${die(b) - 12} ${sy}L${die(b) - 1} ${dy + 26}H${die(b) + 137}L${die(b) + 148} ${sy}Z`, 1) + Array.from({ length: 9 }, (_, i) => `<rect x="${die(b) + 4 + i * 14.4}" y="${sy - gap}" width="11" height="${gap}" rx="4.5" fill="#e5e7eb" stroke="#6b7280"/>`).join('')
    + chip(b, dy, -1) + line(`M${die(b) + 110.3} ${dy + 28}V${sy - 1}`, PATH, 4)
    + lead(die(b) + 137, dy + 31, b + 206, dy + 10) + t(b + 210, dy + 12, L('faceDown'), 11.5, INK, 'start', 700) + lead(die(b) + 144, sy - 6, b + 214, sy - 12) + t(b + 218, sy - 8, L('underfill'), 11.5, AMBER, 'start', 700);
  // 接點位置：周邊一圈與布滿整面（俯視），兩張一樣大
  const yv = sy + 66, S = 66;
  svg += box('die', a + 14, yv, S, S) + Array.from({ length: 20 }, (_, i) => { const p = 4 + (i % 5) * 10.6, q = [[p, 4], [57, p], [61 - p, 57], [4, 61 - p]][Math.floor(i / 5)]; return box('cu', a + 14 + q[0], yv + q[1], 5.5, 5.5, 0, 0.7); }).join('')
    + box('die', b + 14, yv, S, S) + Array.from({ length: 49 }, (_, k) => dot('al', b + 21 + (k % 7) * 8.7, yv + 7 + Math.floor(k / 7) * 8.7, 3, 1)).join('');
  const tx = 92, tw = W - tx - 8;
  const row = (x, y, key, mark, color) => { const p = para(x + tx + 20, y, key, tw - 20, 11, color, 'start', 600); return { svg: mark(x + tx + 7, y - 4) + p.svg, height: p.height + 5 }; };
  const area = para(b + tx, yv + 10, L('area'), tw, 11, INK, 'start', 700);
  const short = row(b, yv + 15 + area.height, L('shorter'), (x, y) => line(`M${x - 7} ${y}h13`, PATH, 4), '#9a3412');
  const bump = row(b, yv + 15 + area.height + short.height, `${L('bumps')}${sep}${L('bumpsDo')}`, (x, y) => `<rect x="${x - 4}" y="${y - 6}" width="8" height="12" rx="3.5" fill="#e5e7eb" stroke="#6b7280"/>`, INK_2);
  const ball = row(a, yv + 10, `${L('balls')}${sep}${L('ballsDo')}`, (x, y) => dot('al', x, y, 6), INK_2);
  svg += area.svg + short.svg + bump.svg + ball.svg;
  const topH = Math.max(S + 12, 15 + area.height + short.height + bump.height) + yv - y0;
  svg = card(a, y0, W, topH) + card(b, y0, W, topH) + svg;

  // 下段左欄：三種凸塊特寫（大小只示意排序），圖在左、名稱在右
  const y1 = y0 + topH + 14, rows = [['c4', 'selfAlign'], ['pillar', 'noCollapse'], ['micro', 'tcb']];
  let y = y1 + 8, left = '';
  const pad = (cx, py, w = 26) => box('al', cx - w / 2, py, w, 3, 0, 0.7);
  rows.forEach(([k, d], i) => {
    // 英文的 C4 名稱六個字兩兩一行，「(C4 Bump)」不拆開；銅柱那一列的晶粒收窄，讓焊帽的標籤和右邊名稱隔開
    const name = ty => (en && !i ? lines(a + 146, ty, L(k).match(/\S+ \S+/g), 11, INK, 'start', 700) : para(a + 146, ty, L(k), W - 154, 11, INK, 'start', 700)), cx = a + [70, 44, 52][i], hw = i === 1 ? 35 : 43, n = name(0), m = breakAt(a + 146, 0, L(d), i === 2 ? '控制' : [], W - 154, 11, INK_2, 'start'), h = Math.max(74, n.height + m.height + 10), yb = y + (h - 64) / 2;
    if (i) left += `<path d="M${a + 10} ${y - 3}H${a + W - 10}" stroke="#e2e8f0"/>`;
    const die2 = () => box('die', cx - hw, yb, hw * 2, 15), sub2 = box(SUBSTRATE, cx - hw, yb + 49, hw * 2, 15);
    if (i === 0) left += die2() + sub2 + pad(cx, yb + 15) + pad(cx, yb + 46) + shape(['#e5e7eb', '#6b7280'], `M${cx - 12} ${yb + 18}C${cx - 25} ${yb + 24} ${cx - 25} ${yb + 40} ${cx - 12} ${yb + 46}H${cx + 12}C${cx + 25} ${yb + 40} ${cx + 25} ${yb + 24} ${cx + 12} ${yb + 18}Z`);
    if (i === 1) left += die2() + sub2 + pad(cx, yb + 15) + pad(cx, yb + 46) + box('cu', cx - 11, yb + 18, 22, 21) + shape('al', `M${cx - 11} ${yb + 39}h22v3q-11 7 -22 0z`) + lead(cx + 11, yb + 42, cx + 37, yb + 36) + para(cx + 39, yb + 26, L('cap'), 50, 11, INK_2, 'start').svg;
    if (i === 2) left += box('gate', cx - 43, yb - 3, 86, 8, 2) + [-24, 0, 24].map(q => go(cx + q, yb + 5, cx + q, yb + 13, WARM, 1.3)).join('') + box('die', cx - 43, yb + 13, 86, 12) + box('al', cx - 9, yb + 25, 18, 2, 0, 0.6) + box('cu', cx - 7, yb + 27, 14, 11, 0, 1) + box(['#94a3b8', INK_2], cx - 7, yb + 38, 14, 4, 0, 0.8) + shape('al', `M${cx - 7} ${yb + 42}h14v5q-7 4 -14 0z`, 1) + box('al', cx - 9, yb + 49, 18, 2, 0, 0.6) + box('die', cx - 43, yb + 51, 86, 13)
      + [['cu', 32, 25], ['ni', 40, 38], ['snag', 46, 51]].map(([s, q, ly]) => lead(cx + 7, yb + q, cx + 46, yb + ly) + t(cx + 48, yb + ly + 4, L(s), 11, INK_2, 'start')).join('');
    const ty = y + (h - n.height - m.height) / 2 + 10;
    left += name(ty).svg + breakAt(a + 146, ty + n.height, L(d), i === 2 ? '控制' : [], W - 154, 11, INK_2, 'start').svg;
    y += h + 6;
  });
  const bumpH = y - y1;
  // 間距尺：對數刻度；名稱與範圍寫在左欄，文字不碰刻度線
  const y2 = y1 + bumpH + 12, x0 = a + 122, X = v => x0 + (Math.log10(v / 8) / Math.log10(260 / 8)) * 164;
  const bars = [['barC4', 'r1', 130, 200, 'al'], ['barPillar', 'r2', 40, 100, 'cu'], ['barMicro', 'r3', 10, 55, 'die']], ye = y2 + 24 + 34 * 3;
  let scale = t(a + 10, y2 + 18, L('pitch'), 12, INK, 'start', 700) + [[10, 't10'], [100, 't100']].map(([v, k]) => `<path d="M${X(v)} ${y2 + 26}V${ye}" stroke="#94a3b8" stroke-dasharray="3 3"/>` + t(X(v), ye + 14, L(k), 11, INK_2, 'middle', 600)).join('') + line(`M${x0} ${ye}H${x0 + 164}`, INK_2, 1.2);
  bars.forEach(([n, r, v1, v2, m], i) => { const by = y2 + 28 + i * 34; scale += t(a + 10, by + 10, L(n), 11, INK, 'start', 700) + t(a + 10, by + 24, L(r), 11, INK_2, 'start') + box(m, X(v1), by + 5, X(v2) - X(v1), 16, 3); });
  const scaleH = ye + 22 - y2;

  // 下段右欄：三種底部填充，只示意做法。CUF 回焊後從晶粒邊緣點膠、靠毛細力流進縫隙；
  // NCF 熱壓鍵合前先貼膜，凸塊穿過膜接到下方；MUF 同一種封膠從晶粒上方繞過側面、流進縫隙，一次填滿。和左欄三種凸塊之間不畫對應
  const total = bumpH + 12 + scaleH, title = para(b + 10, y1 + 18, L('ufT'), W - 16, 12, INK, 'start', 700);
  const top3 = y1 + title.height + 12, rh = (total - (top3 - y1)) / 3, UF = '#fde68a';
  let right = title.svg;
  [['cuf', 'cufD', '點膠'], ['ncf', 'ncfD', ['預貼', '適合']], ['muf', 'mufD', '一次']].forEach(([k, d, cut], i) => {
    const ry = top3 + i * rh, cx = 0, gy = 0, bumps = (i === 2 ? [-32, -16, 0, 16, 32] : [-40, -20, 0, 20, 40]).map(q => `<rect x="${cx + q - 5}" y="${gy}" width="10" height="13" rx="4" fill="#e5e7eb" stroke="#6b7280"/>`).join('');
    right += `<path d="M${b + 10} ${ry}H${b + W - 10}" stroke="#e2e8f0"/><g transform="translate(${b + 82} ${(ry + rh / 2 + 7).toFixed(1)}) scale(1.15)">` + box(SUBSTRATE, cx - 62, gy + 13, 124, 15);
    if (i === 0) right += shape([UF, AMBER], `M${cx - 64} ${gy + 13}L${cx - 51} ${gy - 8}V${gy}H${cx + 4}Q${cx + 12} ${gy + 6} ${cx + 4} ${gy + 13}Z`, 1) + bumps + box('die', cx - 50, gy - 20, 100, 20) + shape([INK_2, INK], `M${cx - 63} ${gy - 36}h8v14l-3 6h-2l-3 -6z`, 1) + dot([UF, AMBER], cx - 59, gy - 11, 3, 1) + go(cx + 14, gy + 6.5, cx + 33, gy + 6.5, WARM, 2);
    if (i === 1) right += box([UF, AMBER], cx - 53, gy, 106, 13, 0, 1) + bumps + box('die', cx - 50, gy - 20, 100, 20) + box('gate', cx - 50, gy - 41, 100, 9, 2) + [-28, 0, 28].map(q => go(cx + q, gy - 32, cx + q, gy - 21, WARM, 1.6)).join('');
    if (i === 2) right += box([MOLD, INK_2], cx - 58, gy - 34, 116, 47) + bumps + box('die', cx - 44, gy - 20, 88, 20) + [-1, 1].map(s => line(`M${s * 12} -27H${s * 51}V6.5`, INK, 1.8) + go(s * 51, 6.5, s * 38, 6.5, INK, 1.8)).join('');
    right += '</g>';
    const s = `${L(k)}${sep}${L(d)}`, q = breakAt(b + 160, 0, s, cut, W - 168, 11, INK, 'start', 600);
    right += breakAt(b + 160, ry + (rh - q.height) / 2 + 11, s, cut, W - 168, 11, INK, 'start', 600).svg;
  });
  svg += card(a, y1, W, bumpH) + left + card(a, y2, W, scaleH) + scale + card(b, y1, W, total) + right;
  const cell = (x, yy, h) => `${x - 1} ${(yy - 1).toFixed(1)} ${W + 2} ${(h + 2).toFixed(1)}`;
  return { svg, height: y1 + total + 10, phone: [cell(a, y0, topH), cell(b, y0, topH), cell(a, y1, bumpH), cell(a, y2, scaleH), cell(b, y1, total)].join(';') };
}

// ch20 傳統與晶圓級封裝六大條例總覽：六格側剖面（技術審查修正：導線架無引腳封裝的晶粒放在中央裸露散熱墊上、細線打到周邊焊墊；
// 系統級封裝的共形屏蔽只罩住晶片區，天線放在屏蔽之外的模組邊緣）。4.7.0 放大到填滿格子，圈字母都放在封裝外面，用短引線指到構件。比例全為示意
function packageFamilies(spec, en, kit) {
  const { L, t, para, dim, lead } = tools(spec, en, kit);
  const cw = 196, gx = 10, y0 = 12, BOARD = ['#dcfce7', GREEN], BODY = ['#94a3b8', INK_2], ART = 104;
  const cells = [['leaded', ['gullWing', 'throughHole']], ['leadless', ['thermalPad', 'lands']], ['array', ['bga', 'lga']], ['wlcsp', ['rdl', 'ubm', 'oneToOne']], ['stacking', ['daf', 'pop']], ['sip', ['shield', 'antenna', 'bothSides']]];
  const th = Math.max(...cells.map(([k]) => para(0, 0, L(k), cw - 14, 11, INK, 'middle', 700).height));
  const labH = Math.max(...cells.map(([, ks]) => ks.reduce((h, k) => h + para(0, 0, L(k), cw - 28, 11, INK_2, 'start').height + 2, 0)));
  const rowH = [0, 1].map(r => 14 + th + ART + 6 + labH + 4 - (r ? 0 : 16)), rowY = [y0, y0 + rowH[0] + 12];
  const metal = d => `<path d="${d}" fill="none" stroke="#c2410c" stroke-width="5"/><path d="${d}" fill="none" stroke="#f4b183" stroke-width="3"/>`;
  const wire = d => line(d, AMBER, 1.5);
  // 小圖都畫在 180 × 104 的範圍
  const art = [
    // 鷗翼形：引腳從兩側伸出、往下彎、腳掌平貼電路板；穿孔插針：四支直腳穿過電路板的孔，在背面露出一截
    box(BOARD, 0, 80, 110, 9) + box(BODY, 24, 34, 62, 32, 2) + [1, -1].map(s => { const X = d => 55 + s * d; return metal(`M${X(16)} 50H${X(43)}V77.5H${X(53)}`); }).join('') + box('cu', 37, 53, 36, 4, 0, 0.8) + box('die', 41, 43, 28, 10, 0, 1) + wire('M43 43C40 35 32 38 30 48M67 43C70 35 78 38 80 48')
      + box(BOARD, 116, 80, 64, 9) + [126, 140, 154, 168].map(x => box(['#ffffff', GREEN], x - 4, 80, 8, 9, 0, 0.8)).join('') + [126, 140, 154, 168].map(x => metal(`M${x} 58V97`)).join('') + box(BODY, 118, 32, 58, 28, 2),
    // 無引腳：散熱墊與周邊焊墊的底面和封裝底面齊平
    box(BOARD, 0, 81, 180, 9) + box(BODY, 22, 24, 136, 52, 2) + [[56, 68], [23, 24], [133, 24]].map(([x, w]) => box('cu', x, 66, w, 10, 0, 1) + box('al', x + 2, 76, w - 4, 5, 0, 0.7)).join('') + box('die', 64, 50, 52, 16) + wire('M68 50C62 30 40 34 34 66M112 50C118 30 140 34 146 66'),
    // 錫球與平面觸點：同樣的晶粒與基板，差在底面
    [[2, 1], [94, 0]].map(([x, ball]) => box(BODY, x, 24, 84, 32, 2) + box('die', x + 18, 34, 48, 16) + balls(x + 20, 53, 44, 7, 2.4) + box(SUBSTRATE, x, 56, 84, 14) + line(`M${x + 1} 60.6H${x + 83}M${x + 1} 65.3H${x + 83}`, AMBER, 0.7) + (ball ? balls(x + 2, 76, 80, 5, 6.5) : [0, 1, 2, 3, 4, 5].map(i => box('cu', x + 5 + i * 13, 70, 9, 4, 0, 0.8)).join(''))).join(''),
    // 扇入型：晶粒焊墊往下接 RDL 銅線，橫移到 UBM，再接等距的錫球；封裝和晶粒一樣寬
    box('die', 22, 22, 128, 32) + box(SUBSTRATE, 22, 54, 128, 14) + [0, 1, 2, 3, 4].map(i => { const x = 34.8 + i * 25.6, p = [28, 54, 86, 118, 144][i]; return box('al', p - 4, 51, 8, 3, 0, 0.7) + line(`M${p} 54V61H${x}V67`, '#c2410c', 3.6).replaceAll('round', 'butt') + box('cu', Math.min(p, x) - 3, 59, Math.abs(p - x) + 6, 4.5, 0, 0.8) + dot('al', x, 79, 8.4) + shape('gate', `M${x - 9} 66H${x + 9}L${x + 6} 74H${x - 6}Z`, 1); }).join('')
      + `<rect x="18" y="18" width="136" height="73" fill="none" stroke="${INK}" stroke-dasharray="4 2.5"/>` + dim(22, 9, 150, 9, INK),
    // 左：晶粒一階一階錯開，露出左邊焊墊打線，中間夾間隔膠膜；右：兩個完整封裝上下疊，由外圈錫球相接
    box(SUBSTRATE, 0, 84, 98, 11) + [0, 1, 2, 3].map(i => { const x = 26 + i * 8, y = 78 - i * 16; return box('res', x, y, 46, 6, 0, 0.8) + box('die', x, y - 10, 46, 10, 0, 1) + wire(`M${x + 4} ${y - 10}C${x - 6} ${y - 22 - i * 3} ${17 - i * 4} ${y - 10} ${18 - i * 4} 84`); }).join('')
      + [[20, 24], [58, 18]].map(([y, h], i) => (i ? box(BODY, 124, 57, 40, 13, 1) + box('die', 130, 62, 28, 8, 0, 0.9) + box(SUBSTRATE, 108, 70, 72, 9) + balls(110, 84, 68, 6, 4.6) : box(BODY, 108, y, 72, h, 2) + box('die', 122, 34, 44, 10, 0, 0.9) + box(SUBSTRATE, 108, 44, 72, 9) + [115, 173].map(x => oval('al', x, 61.5, 6.6, 8.6)).join('')))
        .join(''),
    // 系統級封裝：正反兩面都有元件，一顆晶粒埋在基板裡；共形屏蔽罩住晶片區，天線在屏蔽外。背面的元件比錫球矮，錫球才焊得到電路板
    box(['#d5dde6', ''], 6, 20, 114, 34) + box('die', 14, 30, 36, 24) + box('hbm', 56, 34, 24, 20) + box('poly', 86, 38, 18, 16) + box('dark', 109, 45, 6, 9) + box(SUBSTRATE, 0, 54, 180, 16) + box('die', 74, 58, 40, 8, 0, 1) + line('M6 54V20H120V54', INK, 3) + box('cu', 134, 48, 34, 6, 0, 1) + [6, 11, 16].map(r => line(`M${151 - r} 41a${r} ${r} 0 0 1 ${2 * r} 0`, AMBER, 1.7)).join('')
      + box('die', 14, 70, 42, 8, 0, 1) + [70, 84, 98].map(x => box('dark', x, 70, 8, 7)).join('') + balls(118, 76, 60, 5, 5.2)
  ];
  // 圈字母的位置與引線終點，都相對於小圖原點
  const anchors = { gullWing: [8, 60, 5, 75], throughHole: [112, 98, 123, 94], thermalPad: [90, 98, 90, 71], lands: [9, 58, 23, 69], bga: [44, 96, 44, 82], lga: [142.5, 92, 142.5, 72], rdl: [172, 48, 146, 61], ubm: [172, 82, 144, 71], oneToOne: [86, 9], daf: [90, 72, 81, 65], pop: [144, 7, 144, 20], shield: [63, 7, 63, 18], antenna: [174, 28, 165, 50], bothSides: [35, 97, 35, 76] };
  let svg = '';
  cells.forEach(([name, ks], i) => {
    const x = 16 + (i % 3) * (cw + gx), r = Math.floor(i / 3), y = rowY[r], ax = x + 8, ay = y + 14 + th - (r ? 0 : 16);
    svg += card(x, y, cw, rowH[r]) + para(x + cw / 2, y + 20, L(name), cw - 14, 11, INK, 'middle', 700).svg + `<g transform="translate(${ax} ${ay})">${art[i]}</g>`;
    let yy = ay + ART + 14;
    ks.forEach((k, j) => {
      const p = para(x + 24, yy, L(k), cw - 28, 11, INK_2, 'start');
      const [dx, dy, tx, ty] = anchors[k], letter = String.fromCharCode(97 + j);
      if (tx !== undefined) svg += line(`M${ax + tx} ${ay + ty}L${ax + dx} ${ay + dy}`, INK_2, 1.1) + dot([INK_2, ''], ax + tx, ay + ty, 1.8);
      svg += [[x + 13, yy - 4], [ax + dx, ay + dy]].map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="7" fill="#ffffff" stroke="${TEAL}"/>` + t(cx, cy + 3.5, letter, 11, TEAL, 'middle', 700)).join('') + p.svg;
      yy += p.height + 2;
    });
  });
  return { svg, height: rowY[1] + rowH[1] + 8, phone: cells.map((_, i) => `${15 + (i % 3) * (cw + gx)} ${(rowY[Math.floor(i / 3)] - 1).toFixed(1)} ${cw + 2} ${(rowH[Math.floor(i / 3)] + 2).toFixed(1)}`).join(';') };
}

// ch20 常見異常：一張打線封裝剖面標出五種異常的位置（取代原本只列「異常→結果」的方框圖，結果沿用正文表格）；
// 沖線在剖面看不出側向彎曲，另畫俯視小圖；底部填充屬覆晶結構，另畫覆晶小圖（技術審查修正：空洞的結果是散熱變差與可靠度問題兩項）
function packageDefects(spec, en, kit) {
  const { L, t, para, breakAt, mark } = tools(spec, en, kit);
  const y0 = 12;
  let svg = card(16, y0, 356, 168);
  // 剖面：導線架或基板、晶粒、金屬線、封膠
  svg += `<rect x="32" y="${y0 + 34}" width="324" height="94" rx="3" fill="#cbd5e1" stroke="${INK_2}"/>`
    + box(SUBSTRATE, 27, y0 + 128, 334, 18);
  svg += `<path d="M130 ${y0 + 96} H256 V${y0 + 115} L249 ${y0 + 124} H130 Z" fill="${TEAL_L}" stroke="${TEAL}"/><path d="M251 ${y0 + 121} l-9 -5 l-6 3 M253 ${y0 + 117} l-7 -2" fill="none" stroke="${RED}" stroke-width="1.2"/><rect x="126" y="${y0 + 124}" width="134" height="4" fill="${MUTED}"/>`;
  svg += `<rect x="134" y="${y0 + 94}" width="8" height="2" fill="${AMBER}"/><rect x="244" y="${y0 + 94}" width="8" height="2" fill="${AMBER}"/><rect x="50" y="${y0 + 126}" width="12" height="2" fill="${AMBER}"/><rect x="322" y="${y0 + 126}" width="12" height="2" fill="${AMBER}"/>`;
  svg += `<path d="M138 ${y0 + 94} Q92 ${y0 + 48} 56 ${y0 + 126}" fill="none" stroke="${AMBER}" stroke-width="1.6"/><path d="M328 ${y0 + 126} Q292 ${y0 + 48} 254 ${y0 + 84} q-3 3 -6 1" fill="none" stroke="${AMBER}" stroke-width="1.6"/>`;
  svg += `<rect x="146" y="${y0 + 92}" width="66" height="3.2" fill="#ffffff" stroke="${RED}" stroke-width=".7"/>` + [[196, 52, 6], [214, 62, 4.5], [184, 64, 3.5], [228, 48, 3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y0 + y}" r="${r}" fill="#ffffff" stroke="${INK_2}" stroke-width=".8"/>`).join('');
  const pos = [['A', 268, 124], ['B', 238, 78], ['C', 86, 70], ['D', 170, 84], ['E', 246, 44]];
  svg += pos.map(([l, x, y]) => mark(x, y0 + y, l)).join('');
  // C：沖線俯視小圖；E：覆晶的底部填充小圖
  svg += card(388, y0, 236, 80) + card(388, y0 + 88, 236, 80);
  // C：封膠由上往下流，四條線都往下游彎；第二條彎得最多，碰到第三條（紅點）。細虛線是原本拉直的位置
  const wy = [30, 41, 53, 65], sag = [6, 17, 5, 5], x1 = 411, x2 = 469;
  svg += box('die', 464, y0 + 22, 28, 51) + wy.map(d => box('cu', 395, y0 + d - 2.5, 17, 5, 0, 0.7) + box('cu', 465.5, y0 + d - 2.5, 7, 5, 0, 0.7)).join('')
    + wy.map(d => line(`M${x1} ${y0 + d}H${x2}`, MUTED, 0.9, '2 2.5')).join('') + wy.map((d, i) => line(`M${x1} ${y0 + d}Q${(x1 + x2) / 2} ${y0 + d + 2 * sag[i]} ${x2} ${y0 + d}`, AMBER, 1.9)).join('')
    + [422, 434, 446, 458].map(x => go(x, y0 + 7, x, y0 + 25, BLUE, 2)).join('') + dot([WARM, '#ffffff'], (x1 + x2) / 2, y0 + 58, 4, 1.2) + mark(402, y0 + 13, 'C');
  svg += para(501, y0 + 30, L('sweepCause'), 118, 11, INK_2, 'start').svg;
  // E：晶粒與基板的縫隙放大；底部填充繞過凸塊，中間留下一個沒填滿的空洞
  const ey = y0 + 88;
  svg += shape([AMBER_L, AMBER], `M398 ${ey + 50}L411 ${ey + 25}H483L496 ${ey + 50}Z`, 0.9) + box(SUBSTRATE, 394, ey + 50, 106, 15) + [421, 447, 473].map(x => box('al', x - 5, ey + 33, 10, 17, 4, 1)).join('')
    + shape(['#ffffff', WARM], `M455 ${ey + 36.5}q4 -4 10 -1.5 3 5 0.5 11 -4 4 -9.5 1.5 -4.5 -4.5 -1 -11z`, 1.5) + box('die', 411, ey + 13, 72, 20) + mark(400, ey + 13, 'E');
  svg += breakAt(507, ey + 30, L('voidCause'), '沒有', 113, 11, INK_2, 'start').svg;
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
// 切單時錫球已經長好：左邊那一刀切完，整顆連基板分開；右邊的刀正切到封膠底，基板還連著（虛線是接下來要切的位置）。切割分成刀片與隱形切割兩格；晶背研磨不畫保護膠膜，以免跨段取材；第 9 步「檢查」正文沒有細節，只畫放大鏡下的成品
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
    { w: 194, blocks: [[0, 194, ['sing', 'singHow']]], art: () => [14, ...[0, 1, 2, 3, 4, 5].map(k => 62 + k * 14.4), 161].map(x => dot('al', x, 79, 5.4)).join('') + solid(4, 66, 20, 8, 22, SUB_3D) + solid(4, 38, 20, 28, 22, MOLD_3D) + solid(52, 66, 116, 8, 22, SUB_3D) + solid(52, 38, 92, 28, 22, MOLD_3D) + solid(152, 38, 16, 28, 22, MOLD_3D)
      + line('M66 35h40M72 31.5h52M12 35h8M174 31.5h7', '#ffffff', 2.2) + dot('steel', 148, 45, 21, 1.4) + dot('dark', 148, 45, 5) + line('M148 67V88', '#c2410c', 1.6, '4 3') },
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

// ch20 常見的封裝形式：上排斜看外形，下排看底面；前兩種上下同一個比例，晶圓級封裝太小，下排改畫放大圖並用細線標出是從晶圓哪一格拉出來的。導線架封裝的接腳在四周（上）或底部周圍（下）；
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
      const R = 82, cy = yTop - 2, ky = 0.42, cells = fullDies(0, 0, R, 7), pick = cells.find(d => d.i === 5 && d.j === 5) || cells[cells.length - 1];
      let grid = '', balls9 = '';
      cells.forEach(d => {
        const gone = d === pick, x = cx + d.x + 1, y = cy + (d.y + 1) * ky;
        grid += box(gone ? ['#ffffff', '#94a3b8'] : 'die', x, y, d.s - 2, (d.s - 2) * ky, 0, 0.8);
        if (!gone) for (let k = 0; k < 9; k++) balls9 += `M${(x + 4 + (k % 3) * 6.7).toFixed(1)} ${(y + 2 + Math.floor(k / 3) * 2.8).toFixed(1)}h.01`;
      });
      // 吸下來的這一顆放大成底面圖：兩條細線從晶圓上的空位拉到放大圖的上緣，晶圓上的格子仍是真實的相對大小
      const S = 62, x = cx - S / 2, y = yBot - S / 2 + 4, px = cx + pick.x + 1, pw = pick.s - 2, py = cy + (pick.y + pick.s - 1) * ky;
      return shape('si', `M${cx - R} ${cy}v6A${R} ${R * ky} 0 0 0 ${cx + R} ${cy + 6}v-6Z`) + `<ellipse cx="${cx}" cy="${cy}" rx="${R}" ry="${R * ky}" fill="#c7d2dc" stroke="#475569" stroke-width="1.2"/>` + grid + line(balls9, '#46566c', 2)
        + line(`M${px.toFixed(1)} ${py.toFixed(1)}L${x - 2} ${y - 5}M${(px + pw).toFixed(1)} ${py.toFixed(1)}L${x + S + 2} ${y - 5}`, TEAL, 1.1) + go(px + pw / 2 - 16, py + 27, px + pw / 2 - 34, y - 14, TEAL, 2)
        + box('die', x, y, S, S, 0, 1.4) + [...Array(9)].map((_, k) => dot('al', x + 11.5 + (k % 3) * 19.5, y + 11.5 + Math.floor(k / 3) * 19.5, 7.4, 1)).join('') + `<rect x="${x - 2.5}" y="${y - 2.5}" width="${S + 5}" height="${S + 5}" fill="none" stroke="${INK_2}" stroke-width="1.1" stroke-dasharray="4 2.5"/>`;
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

// ch20 為什麼要封裝：同一個封裝剖面上標出四個任務。電路板收到 340 寬以內，保護與散熱的說明放在兩側，
// 手機把這兩段說明並排放在房子上面，下面接連接與支撐（4.7.0）
function packageJobs(spec, en, kit) {
  const { L, t, para, breakAt, arrow, lead } = tools(spec, en, kit);
  const cx = 294, mt = 104, mb = 190, sb = 206, by = 215, bt = 224, bb = 244, left = 184, right = 404;
  let svg = para(320, 24, L('house'), 600, 14, INK, 'middle', 800).svg;
  // 剛切下來的晶粒：又小又脆弱
  svg += box('die', 210, 46, 46, 13) + [215, 224, 233, 242, 249].map(x => box('al', x - 2, 43, 4, 3, 0, 0.7)).join('') + line('M246 46l3 5 -3 3 2 5', RED, 1.6) + t(264, 57, L('fragile'), 12, INK_2, 'start', 700) + arrow(233, 65, 233, mt - 6, MUTED, 1.8);
  // 封裝剖面
  svg += box(['#d5dde6', INK_2], left, mt, right - left, mb - mt, 4, 1.6) + box(SUBSTRATE, 172, mb, 244, sb - mb) + box(['#dcfce7', GREEN], 152, bt, 336, bb - bt) + Array.from({ length: 10 }, (_, i) => dot('al', 184 + i * 22.5, by, 9)).join('')
    + box(['#94a3b8', ''], cx - 60, mb - 5, 120, 5) + box('die', cx - 58, mb - 37, 116, 32) + line(`M${cx - 52} ${mb - 33}H${cx + 52}`, '#0f766e', 2.4) + [-50, -38, 38, 50].map(d => box('al', cx + d - 3, mb - 40, 6, 3, 0, 0.8)).join('');
  const wire = (s, k, off) => `M${cx + s * (50 - k * 12)} ${mb - 40}C${cx + s * (58 + k * 2)} ${mb - 66 - k * 8} ${cx + s * (86 + off)} ${mb - 62 - k * 8} ${cx + s * (92 + off)} ${mb}`;
  svg += [wire(-1, 0, 0), wire(-1, 1, 14), wire(1, 1, 14)].map(d => line(d, '#c2410c', 1.8)).join('') + [cx - 92, cx - 106, cx + 106].map(x => box('cu', x - 5, mb - 1, 10, 3, 0, 0.6)).join('');
  // 連接：一條訊號從焊墊走到電路板
  svg += line(`${wire(1, 0, 0)}V${bt + 3}H412`, BLUE, 3.6) + t(cx, bb - 5, L('board'), 11.5, '#166534', 'middle', 700);
  svg += t(cx, mt + 18, L('pads'), 11.5, INK, 'middle', 700) + lead(cx + 18, mt + 23, cx + 46, mb - 43) + lead(cx - 18, mt + 23, cx - 46, mb - 43);
  // 散熱：往上從封膠、往下經錫球帶走
  const wave = (x, a, b) => { const q = (b - a) / 4, s = Math.sign(b - a); return line(`M${x} ${a}q5 ${q} 0 ${2 * q}q-5 ${q} 0 ${2 * q - s * 3}`, '#c2410c', 2.2) + `<path d="M${x} ${b + s * 3}l-5 ${-s * 8}h10z" fill="#c2410c"/>`; };
  svg += [336, 360, 384].map(x => wave(x, mt - 5, mt - 36)).join('') + [251.5, 274, 296.5, 319].map(x => wave(x, sb - 13, bt - 2)).join('');
  // 保護：水滴、灰塵、外力都停在封膠表面
  const drop = (x, y) => `<path d="M${x} ${y - 9}C${x + 3} ${y - 3} ${x + 6} ${y} ${x + 6} ${y + 3}a6 6 0 0 1 -12 0C${x - 6} ${y} ${x - 3} ${y - 3} ${x} ${y - 9}Z" fill="${BLUE_L}" stroke="${BLUE}" stroke-width="1.2"/>`;
  svg += drop(173, 116) + drop(159, 129) + [[174, 139, 3], [165, 146, 2.2], [176, 150, 2]].map(([x, y, r]) => dot(['#a8a29e', '#57534e'], x, y, r, 0.8)).join('') + arrow(152, 168, 181, 168, INK_2, 3.4) + line(`M${left} ${mt + 4}V${mb}`, BLUE, 4);
  svg += t(16, 90, L('protect'), 14, BLUE, 'start', 800) + para(16, 110, L('protectD'), 126, 11.5, INK_2, 'start').svg;
  svg += t(500, 90, L('heat'), 14, '#9a3412', 'start', 800) + para(500, 110, L('heatD'), 124, 11.5, INK_2, 'start').svg;
  svg += lead(397, by, 418, by) + t(421, by + 4, L('balls'), 11.5, INK, 'start', 700);
  // 下排：連接與支撐
  const y2 = 260, half = 299;
  const cT = para(136, y2 + 44, en ? `${L('connectD1')} ${L('connectD2')}` : `${L('connectD1')}，${L('connectD2')}`, half - 130, 11.5, INK_2, 'start');
  const sT = breakAt(462, y2 + 44, L('supportD'), '方便', 152, 11.5, INK_2, 'start');
  const h2 = Math.max(92, 44 + Math.max(cT.height, sT.height));
  svg += card(16, y2, half, h2) + card(325, y2, half, h2);
  // 連接：上圖右側的局部放大。訊號從晶粒頂面的小焊墊出發，經金屬線進基板、在基板裡橫移，從上方接進大錫球；錫球下緣留給電路板焊接
  const my = y2 + h2 / 2;
  svg += box(SUBSTRATE, 26, my - 5, 102, 15) + box('die', 34, my - 23, 42, 18) + box('al', 64, my - 26, 7, 3, 0, 0.8) + line(`M67.5 ${my - 26}C68 ${my - 43} 86 ${my - 43} 87 ${my - 5}V${my + 3}H110V${my + 13}`, BLUE, 3.4) + dot('al', 110, my + 22, 12, 1.4) + t(136, y2 + 24, L('connect'), 14, BLUE, 'start', 800) + cT.svg;
  svg += `<path d="M386 ${y2 + 7}v18l-9 9h26l-9 -9v-18" fill="#ffffff" stroke="${INK_2}" stroke-width="1.5" stroke-linejoin="round"/>` + box(['#46566c', INK], 344, my - 8, 92, 22, 2) + box(SUBSTRATE, 340, my + 14, 100, 8) + Array.from({ length: 7 }, (_, i) => dot('al', 351 + i * 13, my + 27, 5)).join('') + arrow(334, my + 20, 334, my - 14, TEAL, 2.4) + t(462, y2 + 24, L('support'), 14, TEAL, 'start', 800) + sT.svg;
  const side = en ? 84 : 56;
  return { svg, height: y2 + h2 + 10, phone: `170 10 300 20;14 76 132 ${side} + 498 76 128 ${side};149 38 341 208;15 ${y2 - 1} 301 ${h2 + 2};324 ${y2 - 1} 301 ${h2 + 2}` };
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
  + line('M112 57l7 -8 -1 -7 9 -9M38 57l-7 -8 1 -7 -9 -9', WARM, 2.4) + box(SUBSTRATE, 16, 62, 118, 8) + balls(20, 74, 110, 8, 4) + go(128, 30, 140, 15, WARM, 2.4) + go(22, 30, 10, 15, WARM, 2.4);
// 打線焊點剖面：金球壓在鋁墊上，兩種原子越過界面互相擴散
const goldBall = (dy = 0) => shape(['#fcd34d', '#92400e'], `M70 ${4 - dy / 2}V${20 + dy}C46 ${22 + dy} 34 ${32 + dy} 34 ${42 + dy}Q34 ${50 + dy} 44 ${50 + dy}H106Q116 ${50 + dy} 116 ${42 + dy}C116 ${32 + dy} 104 ${22 + dy} 80 ${20 + dy}V${4 - dy / 2}Z`);
const goldAluminumMix = () => goldBall() + box('si', 8, 72, 134, 14) + box('al', 14, 50, 122, 22) + box(['#e7c59a', '#92400e'], 40, 47, 70, 9, 0, 0.9) + [[48, 62], [66, 66], [86, 63], [102, 65]].map(([x, y]) => dot(['#fcd34d', '#92400e'], x, y, 2.6, 0.8)).join('') + [[52, 36], [70, 32], [84, 37], [98, 34]].map(([x, y]) => dot(['#f3f4f6', '#4b5563'], x, y, 2.6, 0.8)).join('')
  + go(58, 40, 58, 66, WARM, 2.4) + go(92, 64, 92, 40, SLATE, 1.8);
// 空位集成一排空洞，連成一線後整顆焊球脫落
const ballLiftOff = () => box('si', 8, 72, 134, 14) + box('al', 14, 54, 122, 18) + box(['#e7c59a', '#92400e'], 40, 52, 70, 7, 0, 0.9) + [46, 55, 64, 73, 82, 91, 100].map((x, i) => oval(['#ffffff', WARM], x + 2, 52.5, 4 + (i % 2), 2.8, 1.4)).join('') + `<g transform="rotate(-6 60 40)">${goldBall(-5)}</g>` + go(128, 44, 128, 20, WARM, 2.6);

export const PICTORIALS = { flipChipBumps, packageFamilies, packageDefects, packagingFlow, packageForms, packageJobs, bumpShearByDistance, cornerCrackUnderfill, capillaryStall, filmOrMoldFill, heatUnderMold, exposedDieCooling, cornerBumpSkew, cornerBumpTorn, wetPackageReflow, popcornBurst, goldAluminumMix, ballLiftOff };
export { flipChipBumps, packageFamilies, packageDefects, packagingFlow, packageForms, packageJobs };
