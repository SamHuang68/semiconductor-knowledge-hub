// ch06 的段落實物示意圖繪製函式（自 pictorials.js 依章拆出）；共用配色與工具在 pictorials/shared.js。
// 章節頁經 section-diagrams.js 的 loadSectionDiagrams 只載入本章這一檔。
import { box, shape, dot, line, go, good, bad, ring, disc, WARM, SLATE, VIOLET as ION } from './scenes.js';
import {
  INK,
  INK_2,
  MUTED,
  LINE,
  TEAL,
  TEAL_D,
  TEAL_L,
  TEAL_XL,
  BLUE,
  BLUE_L,
  BLUE_XL,
  AMBER,
  AMBER_XL,
  RED,
  SI,
  LIGHT,
  RESIST,
  tools,
  waferTop,
  PLASMA,
  VIOLET,
  METAL_GATE,
  card,
  xmark,
  glyph,
  textW,
  midY,
  lawColumns,
  elecGlyph,
  thinArrow,
  holeShape,
  defectSheet
} from './shared.js';

// 本章的正離子一律畫成紫色，和離子的箭頭同色（4.7.0）
const ionGlyph = (x, y, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffffff" stroke="${VIOLET}" stroke-width="1.2"/><path d="M${x - r * 0.55} ${y} h${r * 1.1} M${x} ${y - r * 0.55} v${r * 1.1}" stroke="${VIOLET}" stroke-width="1.4"/>`;
// 樹狀圖的長連線只在寬版畫；手機直排時會切成線頭（4.7.0）
const wideBranches = svg => svg.replace(/<path (d="M320 [^"]*" fill="none" stroke="#0f766e" stroke-width="1.3")/g, '<path class="wide-only" $1');


// ch06 蝕刻在做什麼：三格剖面，光阻圖形經蝕刻轉印到底下的材料，最後拿掉光阻
function etchTransfer(spec, en, kit) {
  const { L, t, para, breakAt, arrow, mark, lead } = tools(spec, en, kit);
  const w = 184, xs = [16, 228, 440];
  let svg = '';
  const base = x => `<rect x="${x + 8}" y="120" width="168" height="24" fill="${SI}" stroke="${INK_2}"/>`;
  const resist = x => `<rect x="${x + 8}" y="74" width="56" height="18" fill="${RESIST}" stroke="${AMBER}"/><rect x="${x + 120}" y="74" width="56" height="18" fill="${RESIST}" stroke="${AMBER}"/>`;
  // A：微影後，圖形只在光阻上
  let x = xs[0];
  svg += base(x) + `<rect x="${x + 8}" y="92" width="168" height="28" fill="${TEAL_L}" stroke="${TEAL}"/>` + resist(x)
    + lead(x + 36, 74, x + 36, 62) + t(x + 36, 57, L('resist'), 11, AMBER, 'middle', 600);
  // B：蝕刻中，開口下方的材料被去除，光阻下方受到保護
  x = xs[1];
  svg += base(x) + `<rect x="${x + 8}" y="92" width="56" height="28" fill="${TEAL_L}" stroke="${TEAL}"/><rect x="${x + 120}" y="92" width="56" height="28" fill="${TEAL_L}" stroke="${TEAL}"/>`
    + `<rect x="${x + 64}" y="92" width="56" height="28" fill="none" stroke="${RED}" stroke-dasharray="3 2"/>` + resist(x)
    + [76, 92, 108].map(dx => arrow(x + dx, 34, x + dx, 112, VIOLET, 1.4)).join('') + [24, 48, 136, 160].map(dx => arrow(x + dx, 34, x + dx, 68, VIOLET, 1.4)).join('');
  // C：拿掉光阻，圖形留在材料上
  x = xs[2];
  svg += base(x) + `<rect x="${x + 8}" y="92" width="56" height="28" fill="${TEAL_L}" stroke="${TEAL}"/><rect x="${x + 120}" y="92" width="56" height="28" fill="${TEAL_L}" stroke="${TEAL}"/>`;
  // 橫向箭頭只在寬版出現；手機直排時由排版自己畫往下的箭頭
  svg += `<g class="wide-only">${arrow(204, 106, 224, 106)}${arrow(416, 106, 436, 106)}</g>`;
  // 圖下文字
  const a = breakAt(xs[0] + w / 2, 166, L('onlyResist'), '電路圖形', w - 12, 11, INK);
  const covered = [breakAt(xs[1] + 48, 166, L('covered'), '蓋住', 88, 11, INK, 'middle', 600), null];
  covered[1] = para(xs[1] + 48, 166 + covered[0].height, L('protected'), 88, 11, TEAL, 'middle', 600);
  const open = [breakAt(xs[1] + 136, 166, L('uncovered'), '蓋住', 88, 11, INK, 'middle', 600), null];
  open[1] = para(xs[1] + 136, 166 + open[0].height, L('removed'), 88, 11, RED, 'middle', 600);
  const c = para(xs[2] + w / 2, 166, L('transfer'), w - 12, 11, INK);
  svg += a.svg + covered.map(p => p.svg).join('') + open.map(p => p.svg).join('') + c.svg
    // 引線終點落在受保護的材料與被去除的開口內，不指進基板（審查意見）
    + lead(xs[1] + 36, 150, xs[1] + 36, 106) + lead(xs[1] + 92, 150, xs[1] + 92, 106);
  const textBottom = 166 + Math.max(a.height, covered[0].height + covered[1].height, open[0].height + open[1].height, c.height);
  // 外框也只在寬版畫：手機上每格只留圖與字，下半不會空一截
  xs.forEach((px, i) => { svg = `<rect class="wide-only" x="${px}" y="16" width="${w}" height="${(textBottom - 18).toFixed(1)}" rx="8" fill="#ffffff" stroke="${LINE}"/>` + svg + mark(px + 2, 18, 'ABC'[i]); });
  const stencil = para(320, textBottom + 20, L('stencil'), 560, 12, AMBER, 'middle', 600);
  return { svg: svg + stencil.svg, height: Math.ceil(textBottom + 20 + stencil.height) };
}

// ch06 電漿：左邊真空腔體裡的電漿（離子、電子、活潑原子團），右邊放大一個溝槽：原子團負責化學反應、離子提供方向
function plasma(spec, en, kit) {
  const { L, para, breakAt, arrow, lead } = tools(spec, en, kit);
  const electron = (x, y) => elecGlyph(x, y, 3.4); // 和圖 6.11、章節模型同一個記號：圓裡一個負號
  const radical = (x, y) => `<circle cx="${x}" cy="${y}" r="4.5" fill="${TEAL_L}" stroke="${TEAL}"/><circle cx="${x + 3.5}" cy="${y - 3.5}" r="1.3" fill="${TEAL}"/>`;
  const head = para(184, 20, L('plasmaIs'), 340, 11.5, INK, 'middle', 700);
  const fourth = para(184, 20 + head.height, L('fourth'), 340, 11, VIOLET, 'middle', 600);
  let svg = head.svg + fourth.svg;
  const top = 20 + head.height + fourth.height + 18;
  // 真空腔體、上電極、電漿光暈、下電極與晶圓
  svg += `<rect x="24" y="${top}" width="220" height="150" rx="10" fill="${LIGHT}" stroke="${INK_2}" stroke-width="1.4"/>`
    + `<path d="M134 ${top - 16} V${top + 12}" stroke="${TEAL}" stroke-width="2"/>` + arrow(134, top - 10, 134, top + 10, TEAL, 2)
    + `<rect x="54" y="${top + 12}" width="160" height="8" fill="#cbd5e1" stroke="${INK_2}"/>`
    + `<rect x="50" y="${top + 26}" width="168" height="84" rx="30" fill="${PLASMA}" stroke="${VIOLET}" stroke-opacity=".4"/>`
    + `<rect x="84" y="${top + 114}" width="100" height="6" fill="${SI}" stroke="${INK_2}"/><rect x="54" y="${top + 120}" width="160" height="10" fill="#cbd5e1" stroke="${INK_2}"/>`
    + [[72, 46], [118, 70], [168, 50], [194, 86], [98, 92]].map(([x, y]) => ionGlyph(x, top + y, 5.5)).join('')
    + [[86, 62], [140, 44], [182, 70], [120, 98], [204, 58], [66, 84]].map(([x, y]) => electron(x, top + y)).join('')
    + [[100, 52], [152, 84], [174, 98], [130, 60], [80, 100], [196, 40], [62, 64], [146, 100]].map(([x, y]) => radical(x, top + y)).join('')
    // 電漿裡大部分仍是沒有帶電的氣體分子（審查意見：不要畫成全是帶電粒子）
    + [[88, 40], [160, 66], [112, 84], [184, 56], [112, 34], [207, 75], [138, 34]].map(([x, y]) => `<circle cx="${x}" cy="${top + y}" r="3.2" fill="#e2e8f0" stroke="${MUTED}"/><circle cx="${x + 5}" cy="${top + y}" r="3.2" fill="#e2e8f0" stroke="${MUTED}"/>`).join('');
  svg += para(146, top - 8, L('gasIn'), 120, 11, TEAL, 'start', 600).svg;
  // 射頻電力接到下電極
  const rfY = top + 172;
  svg += `<path d="M134 ${top + 130} V${rfY - 12}" stroke="${INK_2}" stroke-width="1.4"/><circle cx="134" cy="${rfY}" r="12" fill="#ffffff" stroke="${INK_2}" stroke-width="1.4"/><path d="M126 ${rfY} q4 -8 8 0 t8 0" fill="none" stroke="${INK_2}" stroke-width="1.4"/>`;
  const rf = para(152, rfY + 4, L('rf'), 190, 11, INK_2, 'start', 600);
  svg += rf.svg;
  // 右側標籤欄：真空腔體、微弱的光
  const vac = para(254, top + 14, L('vacuum'), 96, 11, INK_2, 'start', 600);
  const glow = breakAt(254, top + 60, L('glow'), '微弱', 108, 11, VIOLET, 'start', 600);
  svg += vac.svg + lead(244, top + 10, 252, top + 10) + glow.svg + lead(218, top + 56, 252, top + 56);
  // 圖例
  let ly = rfY + 4 + Math.max(rf.height, 20) + 12;
  [[(x, y) => ionGlyph(x, y, 5.5), 'ions'], [electron, 'electrons'], [radical, 'radicals']].forEach(([glyph, key]) => {
    const p = para(48, ly, L(key), 290, 11, INK_2, 'start');
    svg += glyph(34, ly - 4) + p.svg; ly += p.height + 6;
  });
  // 右：放大的溝槽。晶圓上的虛線圈和放大框是同一種虛線，手機上兩格分開時仍看得出是同一處；長引線只在寬版畫
  const zx = 366, zy = top - 30, react = para(zx + 129, 0, L('radicalsReact'), 230, 11, TEAL, 'middle', 600);
  const boxBottom = Math.max(ly - 6, top + 200), my = top + 76, ry = boxBottom - react.height + 2, deep = ry - 26 - 26 - my;
  svg += `<path class="wide-only" d="M166 ${top + 117}L${zx} ${top + 132}" stroke="${VIOLET}" stroke-dasharray="4 3"/>` + ring(157, top + 117, 9, VIOLET)
    + `<rect x="${zx}" y="${zy}" width="258" height="${(boxBottom - zy).toFixed(1)}" rx="8" fill="#ffffff" stroke="${VIOLET}" stroke-width="1.6" stroke-dasharray="4 2.5"/>`
    + para(zx + 129, top - 10, L('fastPrecise'), 230, 12, INK, 'middle', 700).svg;
  const b = my + deep;
  svg += `<path d="M${zx + 24} ${my} H${zx + 98} V${b} H${zx + 160} V${my} H${zx + 234} V${b + 26} H${zx + 24} Z" fill="${TEAL_L}" stroke="${TEAL}"/>`
    + `<rect x="${zx + 24}" y="${my - 16}" width="74" height="16" fill="${RESIST}" stroke="${AMBER}"/><rect x="${zx + 160}" y="${my - 16}" width="74" height="16" fill="${RESIST}" stroke="${AMBER}"/>`
    + [112, 129, 146].map(dx => go(zx + dx, my - 38, zx + dx, b - 2, VIOLET, 1.8) + ionGlyph(zx + dx, my - 44, 5.5)).join('')
    // 原子團集中在溝槽底部，避免讀成側壁也被橫向蝕刻（審查意見）；排在三支箭頭之間，不蓋住箭頭尖端
    + [104, 120.5, 137.5, 154].map(dx => radical(zx + dx, b - 5.5)).join('');
  svg += para(zx + 14, my - 50, L('ionsDirection'), 86, 11, VIOLET, 'start', 600).svg + para(zx + 129, ry, L('radicalsReact'), 230, 11, TEAL, 'middle', 600).svg + lead(zx + 129, b + 2, zx + 129, ry - 14);
  return { svg, height: Math.ceil(boxBottom + 8) };
}

// ch06 蝕刻要看哪些指標：指標名稱直接寫在它量的地方（4.5.0，取代原本的圈字母與下方圖例）
// 左邊是一個溝槽的剖面，標籤貼在右側，整塊不超過手機寬；右邊是均勻度：晶圓中心與兩側邊緣，正下方就是那一點挖出來的深度
function etchMetrics(spec, en, kit) {
  const { L, t, para, dim, lead } = tools(spec, en, kit);
  const x0 = 16, x1 = 246, lx = 262, a0 = 99, a1 = 163, b0 = 113, b1 = 149, rs = 84, tm = 104, nl = 190, si = 214;
  const name = (x, y, key, anchor = 'start') => t(x, y, L(key), 13, TEAL_D, anchor, 800);
  let svg = box('si', x0, si, x1 - x0, 18) + shape('hbm', `M${x0} ${nl} H${b0} V${nl + 11} H${b1} V${nl} H${x1} V${si} H${x0} Z`)
    + `<path d="M${x0} ${tm} H${a0} L${b0} ${nl} H${x0} Z M${a1} ${tm} H${x1} V${nl} H${b1} Z" fill="${TEAL_L}" stroke="${TEAL}"/>`
    + box('res', x0, rs, a0 - x0, 20) + box('res', a1, rs, x1 - a1, 20)
    // 兩支往下的短箭頭是「不該少卻少掉的厚度」：上面是光阻，下面是溝底的下層材料；虛線是原來的表面
    + `<path d="M${x0} ${rs} V68 H${a0} V${rs} M${a1} ${rs} V68 H${x1} V${rs}" fill="none" stroke="${AMBER}" stroke-dasharray="3 2"/><path d="M${b0} ${nl} H${b1}" stroke="${BLUE}" stroke-dasharray="3 2"/>`
    + go(232, 68, 232, rs, AMBER, 1.6) + go(57, 68, 57, rs, AMBER, 1.6) + go(131, nl, 131, nl + 11, BLUE, 1.6)
    // 輪廓：虛線是側壁往外凸的樣子
    + `<path d="M${a1} ${tm} Q180 144 ${b1} ${nl} M${a0} ${tm} Q82 144 ${b0} ${nl}" fill="none" stroke="${RED}" stroke-width="1.4" stroke-dasharray="4 2.5"/>`;
  // 蝕刻率：挖了多深
  svg += dim(131, tm + 1, 131, nl - 2, INK) + lead(82, 128, 129, 128) + name(80, 132, 'rate', 'end') + name(186, 132, 'profile') + para(22, en ? 170 : 180, L('targetMat'), 72, 11, TEAL_D, 'start', 600).svg;
  // CD 變化：開口寬與溝底寬往上投影，兩條尺寸線上下對照；投影線走在開口的空白處
  svg += lead(a0, 66, a0, 28) + lead(a1, 66, a1, 28) + lead(b0, nl - 2, b0, 48) + lead(b1, nl - 2, b1, 48)
    + dim(a0, 34, a1, 34, INK) + dim(b0, 54, b1, 54, RED) + t(a1 + 7, 38, L('afterLitho'), 11, INK_2, 'start') + t(a1 + 7, 58, L('afterEtch'), 11, RED, 'start', 600)
    + `<path d="M${lx + 2} 30 h5 v28 h-5" fill="none" stroke="${TEAL}" stroke-width="1.4"/>` + name(lx + 13, 49, 'cd');
  // 選擇比：對光阻與對下層材料是兩個不同的數字，中間的字各指一邊
  const sr = para(lx, 81, L('selResist'), 96, 11, AMBER, 'start', 600), uy = si + 36;
  svg += lead(x1 + 2, 77, lx - 3, 77) + sr.svg + go(lx + 8, 128, lx + 8, 81 + sr.height - 4, TEAL, 1.6) + name(lx, 145, 'selectivity') + go(lx + 8, 153, lx + 8, uy - 15, TEAL, 1.6)
    + `<path d="M131 ${nl + 14} V${uy - 4} H141" fill="none" stroke="${MUTED}" stroke-dasharray="2 2"/>`
    + (en ? t(145, uy, `${L('notWanted')}:`, 11, BLUE, 'start', 600) + t(145, uy + 14.3, L('selUnder'), 11, BLUE, 'start', 600) : t(145, uy, `${L('notWanted')}：${L('selUnder')}`, 11, BLUE, 'start', 600));
  // 均勻度：同一片晶圓，三個點各往下對到自己的溝；中心挖得深、邊緣挖得淺
  const bottom = uy + (en ? 24 : 10);
  svg += card(380, 12, 244, bottom - 12, LIGHT) + name(502, 32, 'uniformity', 'middle') + disc(502, 76, 108, 'si', 5);
  [[418, 46, 0], [502, 78, 1], [586, 46, 0]].forEach(([x, d]) => {
    const y = 140, e = y + 82;
    svg += box('si', x - 32, e + 9, 64, 11) + box('hbm', x - 32, e, 64, 9) + `<path d="M${x - 32} ${y} H${x - 11} V${y + d} H${x + 11} V${y} H${x + 32} V${e} H${x - 32} Z" fill="${TEAL_L}" stroke="${TEAL}"/>`
      + lead(x, 80, x, 118) + go(x, 118, x, y + d - 3, INK_2, 1.8) + `<circle cx="${x}" cy="76" r="4" fill="${TEAL}"/>`;
  });
  return { svg, height: Math.ceil(bottom + 8) };
}

// ch06 怎麼知道什麼時候該停：取代 A–E 流程方框，舊方框的八句全部保留。上排三格版面相同：電漿、腔壁上的小窗與偵測器、同一個開口。
// A 蝕刻中，光又強又是紫色；B 挖穿目標材料、碰到下一層，光變少也換了顏色，溝底還有幾塊殘留；C 過度蝕刻後清乾淨，光只剩一道，下一層只被碰到一點。
// 下排是偵測器讀到的光強度，時間軸兩端各畫停錯的結果：左邊挖不夠、右邊挖太多。
// 技術審查：不寫監測的是哪一種物種，曲線只畫成一種情形
function endpointTrace(spec, en, kit) {
  const { L, t, para, arrow, lead, mark } = tools(spec, en, kit);
  const w = 158, xs = [16, 182, 348], pt = 46, rt = 100, tm = rt + 11, nl = tm + 38, sb = nl + 17, o = 24;
  // 同一個開口的剖面：w 寬、o 半開口、cx 開口中心、d 挖進目標材料的深度、dig 挖進下一層的深度
  const cut = (x, y, W, cx, half, h, d, dig, line2 = BLUE) => box('res', x, y - 11, cx - half - x, 11) + box('res', cx + half, y - 11, x + W - cx - half, 11)
    + `<path d="M${x} ${y} H${cx - half} V${y + d} ${d < h ? `H${cx + half}` : `V${y + h} H${x} Z M${cx + half} ${y + h}`} V${y} H${x + W} V${y + h} H${d < h ? x : cx + half} Z" fill="${TEAL_L}" stroke="${TEAL}"/>`
    + shape('hbm', `M${x} ${y + h} ${dig ? `H${cx - half} V${y + h + dig} H${cx + half} V${y + h}` : ''} H${x + W} V${y + h + 17} H${x} Z`) + (dig ? `<path d="M${cx - half} ${y + h} V${y + h + dig} H${cx + half} V${y + h}" fill="none" stroke="${line2}" stroke-width="1.6"/>` : '')
    + box('si', x, y + h + 17, W, 9);
  let svg = '';
  const bottoms = [];
  // 每格的光：顏色與道數；從電漿水平穿過小窗
  const rays = [[VIOLET, [56, 63, 70, 77], 2.4], [BLUE, [60, 73], 2], [BLUE, [66.5], 1.5]];
  xs.forEach((x, i) => {
    const cx = x + 57;
    svg += card(x, 12, w, sb + 9 + 8 - 12, '#ffffff', LINE)
      + `<rect x="${x + 8}" y="${pt}" width="98" height="41" rx="18" fill="${i ? BLUE_XL : PLASMA}" stroke="${i ? BLUE : VIOLET}" stroke-width="1.3"/>`
      // 腔壁、小窗、偵測器
      + box('steel', x + 122, pt - 2, 7, 45) + box(['#ffffff', BLUE], x + 122, pt + 5, 7, 31) + box('dark', x + 136, pt + 5, 14, 31, 2)
      + rays[i][1].map((y, k) => `<circle cx="${x + 22 + ((k * 37 + i * 19) % 50)}" cy="${y}" r="3" fill="${rays[i][0]}"/>` + go(x + 90, y, x + 135, y, rays[i][0], rays[i][2])).join('')
      + cut(x + 8, tm, w - 16, cx, o, 38, i ? 38 : 20, i === 2 ? 3.5 : 0);
    // B：溝底幾塊目標材料還沒清掉，旁邊已經露出下一層
    if (i === 1) svg += [[-19, 11], [3, 8], [15, 8]].map(([d, b]) => `<path d="M${cx + d} ${nl} q1 -7 ${b / 2} -7 q${b / 2 - 1} 0 ${b / 2} 7 Z" fill="${TEAL_L}" stroke="${RED}" stroke-width="1.2"/>`).join('');
    svg += [-13, 0, 13].map(d => go(cx + d, pt + 44, cx + d, i === 1 ? nl - 9 : (i ? nl + 1 : tm + 18), VIOLET, 1.5)).join('') + mark(x + 14, 28, 'ABC'[i]);
    if (i === 0) svg += t(x + 28, 32, L('plasma'), 11, VIOLET, 'start', 700) + para(x + 116, tm + (en ? 16 : 22), L('target'), 62, 11, TEAL_D, 'middle', 700).svg + t(x + w / 2, nl + 12.5, L('nextLayer'), 11, BLUE, 'middle', 700);
    if (i === 1) {
      const p = para(0, 0, L('chem'), en ? 118 : 126, 11, BLUE, 'start', 700);
      svg += para(x + 28, p.height > 15 ? 25 : 32, L('chem'), en ? 118 : 126, 11, BLUE, 'start', 700).svg + lead(cx + 23, nl - 4, x + 94, nl - 13) + t(x + 96, nl - 13, L('residue'), 11, RED, 'start', 700);
    }
    if (i) {
      const ty = sb + 34, a = para(x + w / 2, ty, L(i === 1 ? 'etchA' : 'oe'), w, 12, i === 1 ? INK : AMBER, 'middle', 700), b = para(x + w / 2, ty + a.height, L(i === 1 ? 'next' : 'clear'), w - 8, 11, INK_2);
      svg += a.svg + b.svg;
      bottoms.push(ty + a.height + b.height);
    }
  });
  // 右：偵測器看到什麼
  const l1 = para(569, 58, L('light'), 110, 12, INK, 'middle', 700), l2 = para(569, 58 + l1.height, L('colorInt'), 110, 11, BLUE, 'middle', 600), l3y = 58 + l1.height + l2.height + 10;
  svg += l1.svg + l2.svg + para(569, l3y, L('watch'), 104, 11, INK_2).svg;
  // 下排中間：偵測器讀到的光強度（橫軸是時間，只畫箭頭）
  const C0 = Math.ceil(Math.max(...bottoms)) + 4, ax = 164, ay = C0 + 118, hi = C0 + 48, lo = C0 + 84, sx = 282, xe = 340, oe = 404;
  svg += card(148, C0, 344, 128, LIGHT, LINE)
    + `<rect x="${xe}" y="${C0 + 12}" width="${oe - xe}" height="${ay - C0 - 12}" fill="${AMBER_XL}"/>`
    + arrow(ax, ay, ax, C0 + 12, INK_2, 1.1) + arrow(ax, ay, 480, ay, INK_2, 1.1)
    + box('dark', ax + 11, C0 + 13, 16, 11, 2) + `<ellipse cx="${ax + 11}" cy="${C0 + 18.5}" rx="2" ry="4" fill="${BLUE_L}" stroke="${BLUE}" stroke-width=".8"/>` + t(ax + 32, C0 + 22, L('intensity'), 11, INK_2, 'start', 600)
    + `<path d="M${xe} ${C0 + 12} V${ay}" stroke="${TEAL}" stroke-dasharray="4 3"/>`
    + `<path d="M${ax + 2} ${hi} H${sx} C${sx + 26} ${hi}, ${xe - 26} ${lo}, ${xe} ${lo} H470" fill="none" stroke="${TEAL}" stroke-width="2.6"/>`
    + para(xe - 6, C0 + (en ? 20 : 26), L('ep'), 70, 12, TEAL, 'end', 800).svg + t((xe + oe) / 2, C0 + 60, L('oe'), 11, AMBER, 'middle', 700)
    + mark(222, hi, 'A') + mark(sx + 29, (hi + lo) / 2, 'B') + mark((xe + oe) / 2, lo, 'C');
  // 停得太早或挖得太久：紅色箭頭沿時間往兩端，端點就是那個結果的剖面
  svg += go(xe - 6, C0 + 105, 176, C0 + 105, RED, 1.8) + go(oe + 6, C0 + 105, 474, C0 + 105, RED, 1.8);
  const small = (x, d, dig) => cut(x, C0 + 27, 120, x + 60, 17, 28, d, dig, RED);
  svg += small(16, 19, 0) + `<rect x="59" y="${C0 + 46}" width="34" height="9" fill="none" stroke="${RED}" stroke-width="1.5" stroke-dasharray="3 2"/>` + small(504, 28, 11)
    + para(76, C0 + 98, L('under'), 122, 11, RED, 'middle', 600).svg + para(564, C0 + 98, L('damage'), 122, 11, RED, 'middle', 600).svg;
  return { svg, height: C0 + 128 + 8 };
}

// ch06 越挖越深：取代分支方框（根、根的說明與三個分支照搬）。三塊各有一個深孔，深寬比約十二比一，虛線是該有的直壁：
// A 帶小角度的離子斜的停在上段側壁、只有接近垂直的到得了孔底，等時間刻線越往下越密；B 下段變彎、扭曲（標寬與深的記號，不寫數字）；
// C 中段被挖得比較寬、孔底收窄。三塊之間留空，手機上可以分開排
function harHoles(spec, en, kit) {
  const { L, para, breakAt, arrow, dim } = tools(spec, en, kit);
  const head = para(320, 24, L('deeper'), 400, 13, INK, 'middle', 800);
  const T = 24 + head.height + 42, D = 200, W = 164, hw = 16, bx = [16, 238, 460], hx = [66, 82, 74], n = 42;
  let svg = head.svg;
  const walls = fn => { const l = [], r = []; for (let k = 0; k <= n; k++) { const f = k / n, [c, half] = fn(f); l.push([c - half, T + f * D]); r.push([c + half, T + f * D]); } return [l, r]; };
  const shapes = [() => [0, hw / 2], f => [f < 0.5 ? 0 : 10 * Math.sin((f - 0.5) * Math.PI / 0.3), hw / 2], f => [0, (hw / 2 + 11 * Math.exp(-(((f - 0.38) / 0.13) ** 2))) * (f > 0.72 ? 1 - 0.45 * (f - 0.72) / 0.28 : 1)]];
  bx.forEach((x, i) => {
    const c = x + hx[i] + hw / 2;
    svg += box(['#dbe4ee', INK_2], x, T, W, D + 20) + holeShape(...walls(f => { const [off, half] = shapes[i](f); return [c + off, half]; }))
      + (i ? `<path d="M${c - hw / 2} ${T + 2} V${T + D} M${c + hw / 2} ${T + 2} V${T + D}" stroke="${MUTED}" stroke-dasharray="3 3"/>` : '')
      + [[x, hx[i]], [c + hw / 2, W - hx[i] - hw]].map(([a, b]) => box('gate', a, T - 10, b, 10)).join('');
  });
  // A：離子從上方來，帶小角度的斜的打到上段側壁就停，只有接近垂直的到得了孔底
  const cx = bx[0] + hx[0] + hw / 2, m = T - 10;
  for (const [xe, deg] of [[-4, 8], [4, -8], [-1, 4], [2, -3.4], [0, 0], [-12, 9], [12, -9]]) {
    const a = deg * Math.PI / 180, x0 = cx + xe, wall = deg > 0 ? cx + hw / 2 : cx - hw / 2, inside = Math.abs(xe) <= hw / 2;
    const yEnd = !inside ? m - 1 : deg ? Math.min(T + D - 3, m + (wall - x0) / Math.tan(a)) : T + D - 3, xEnd = x0 + Math.tan(a) * (yEnd - m);
    svg += thinArrow(x0 - Math.tan(a) * 34, m - 34, xEnd, yEnd, VIOLET, 1.3)
      // 打到側壁的落點畫一個小點，看得出停在上段
      + (deg && inside ? `<circle cx="${xEnd.toFixed(1)}" cy="${yEnd.toFixed(1)}" r="2.8" fill="${VIOLET}"/>` : '');
  }
  // 等時間刻線：深度和時間的平方根成正比，越往下越密；說明前放時鐘小圖示，表示每格時間相同（G2 審查修正）
  const kx = cx + hw / 2 + 4;
  svg += Array.from({ length: 9 }, (_, k) => { const y = T + D * Math.sqrt((k + 1) / 9); return `<path d="M${kx} ${y.toFixed(1)} h9" stroke="${RED}" stroke-width="1.6"/>`; }).join('')
    + kit.iconAt('clock', kx + 16, T + D - 62, 15, RED) + breakAt(kx + 16, T + D - 32, L('slow'), '變慢', 54, 11, RED, 'start', 700).svg;
  // B：寬與深的記號（不寫數字）
  const h2 = bx[1] + hx[1];
  svg += `<path d="M${h2} ${T - 12} V${T - 26} M${h2 + hw} ${T - 12} V${T - 26}" stroke="${MUTED}" stroke-dasharray="2 2"/>`
    + arrow(h2 - 16, T - 21, h2, T - 21, INK, 1.2) + arrow(h2 + hw + 16, T - 21, h2 + hw, T - 21, INK, 1.2) + dim(h2 - 15, T, h2 - 15, T + D, INK)
    + para(bx[1] + 6, T + 40, L('dozens'), 58, 11, INK, 'start', 700).svg;
  // 每塊底下寫它的毛病
  const ty = T + D + 40, texts = [['ions', VIOLET], ['bend', RED], ['wide', RED]].map(([k, c], i) => para(bx[i] + W / 2, ty, L(k), W, 12, c, 'middle', 700));
  svg += texts.map(p => p.svg).join('');
  return { svg, height: Math.ceil(ty + Math.max(...texts.map(p => p.height)) + 2) };
}

// ch06 常見異常：五張卡片，每張是一個蝕刻異常的小剖面、名稱與結果（可能原因留給下方表格）；版式沿用 ch05 的薄膜異常圖
const FILM = [TEAL_L, TEAL], BLUE_SET = [BLUE_L, BLUE]; // 目標材料、下一層
function etchDefects(spec, en, kit) {
  const T = tools(spec, en, kit), { L, t } = T;
  // 共同的疊層：光阻、目標材料、下一層、基板；開口是 [左緣, 寬, 底]
  const next = box(BLUE_SET, 10, 58, 130, 13) + box('si', 10, 71, 130, 13);
  // 目標材料畫成一整塊：沿孔壁與孔底連續描邊，淺孔底下剩的材料和兩旁相連，中間沒有界線；挖穿的孔才把它分成兩塊
  const stackOf = cuts => {
    const xs = [10, ...cuts.flatMap(([x, w]) => [x, x + w]), 140];
    let out = next, from = 10, d = 'M10 58V26';
    for (const [x, w, b] of cuts) {
      if (b < 58) d += `H${x}V${b}H${x + w}V26`;
      else { out += shape(FILM, `${d}H${x}V58H${from}Z`); from = x + w; d = `M${from} 58V26`; }
    }
    out += shape(FILM, `${d}H140V58H${from}Z`);
    for (let i = 0; i < xs.length; i += 2) out += box('res', xs[i], 14, xs[i + 1] - xs[i], 12);
    return out;
  };
  return defectSheet(T, [['under', 'underR'], ['over', 'overR'], ['cd', 'cdR'], ['particle', 'particleR'], ['loading', 'loadingR']], [
    // 正常：挖穿目標材料，剛好停在下一層
    stackOf([[56, 38, 58]]) + [66, 75, 84].map(x => go(x, 6, x, 54, ION, 1.8)).join(''),
    // 蝕刻不足：孔底還留著目標材料
    stackOf([[56, 38, 47]]) + [66, 75, 84].map(x => go(x, 6, x, 43, ION, 1.8)).join('') + `<rect x="53" y="44" width="44" height="17" rx="3" fill="none" stroke="${WARM}" stroke-width="1.8" stroke-dasharray="4 2.5"/>`,
    // 過度蝕刻：又往下一層挖進去
    stackOf([[56, 38, 58]]) + box(['#ffffff', ''], 56, 57, 38, 9) + line('M56 58V66H94V58', WARM, 2.4) + [66, 75, 84].map(x => go(x, 6, x, 63, ION, 1.8)).join(''),
    // CD 偏移：光阻被吃窄，線也跟著變窄；虛線是原本的寬度
    next + box(FILM, 63, 26, 24, 32) + shape('res', 'M63 26V20Q63 14 69 14H81Q87 14 87 20V26Z') + line('M50 58V10H100V58', SLATE, 1.4, '4 3') + go(36, 40, 60, 40, WARM, 2) + go(114, 40, 90, 40, WARM, 2),
    // 微粒：擋住蝕刻，底下留著一柱材料
    stackOf([[50, 50, 58]]) + box(FILM, 66, 40, 18, 18) + dot([WARM, '#7c2d12'], 75, 31, 10) + [56, 94].map(x => go(x, 6, x, 54, ION, 1.8)).join(''),
    // 負載效應：密的地方挖得淺，疏的地方挖得深；孔底各描一段紅線，兩邊高低一眼可比
    '<g transform="translate(0 4)">' + stackOf([[18, 10, 42], [36, 10, 42], [54, 10, 42], [104, 18, 58]]) + line('M18 42H28M36 42H46M54 42H64M104 58H122', WARM, 2.4) + '</g>' + t(41, 13, L('dense'), 11, INK_2, 'middle', 700) + t(113, 13, L('sparse'), 11, INK_2, 'middle', 700)
  ]);
}

// ch06 條例總覽：上半四類蝕刻各畫出它挖出來的形狀（4.5.0 換掉圖示卡片），波希法那張往下展開成三步循環與側壁波紋
function boschClauses(spec, en, kit) {
  const { L, t, para, lines, breakAt, arrow, lead, mark } = tools(spec, en, kit);
  const rp = para(0, 0, L('root'), 400, 13, INK, 'middle', 800), rh = rp.height + 14;
  const cw = 146, gap = 8, top = 12 + rh + 20, pw = 96, aw = cw - 12, ah = (aw * 90) / 150;
  // 中文第一張的應用在「接觸孔」前斷行，英文 B 步驟在化學式前後斷行，不把詞或化學式拆開
  const leaf = (x, y, i) => breakAt(x, y, L(`l${i}`), i === 1 ? '接觸孔' : [], cw - 16, 11, INK_2, 'middle');
  const stepText = (c, y, k) => {
    const s = L(k), cut = en && k === 'sB' ? [s.indexOf(' ('), s.indexOf(' passivation')] : [];
    return cut.length ? lines(c, y, [s.slice(0, cut[0]), s.slice(cut[0] + 1, cut[1]), s.slice(cut[1] + 1)], 11, INK, 'middle', 600) : breakAt(c, y, s, k === 'sC' ? '破膜' : [], pw + 22, 11, INK, 'middle', 600);
  };
  let svg = card(200, 12, 240, rh, TEAL_XL, TEAL, 6) + para(320, 12 + rh / 2 + 4.5, L('root'), 400, 13, INK, 'middle', 800).svg;
  const names = [1, 2, 3, 4].map(i => para(0, 0, L(`b${i}`), cw - 14, 11.5, INK, 'middle', 700)), leaves = [1, 2, 3, 4].map(i => leaf(0, 0, i));
  const nh = Math.max(...names.map(p => p.height)), ch = 6 + ah + 18 + nh + 4 + Math.max(...leaves.map(p => p.height)) + 4;
  const xs = [0, 1, 2, 3].map(i => 16 + i * (cw + gap)), bosch = 2, art = [rieProfile, cryoHole, scallopVia, sheetRelease];
  const py = top + ch + 26;
  // 波希法那張卡往下拉兩條虛線到下半；虛線先畫，被卡片蓋住的部分不顯示
  svg += `<path class="wide-only" d="M${xs[bosch] + 10} ${top + ch} L24 ${py} M${xs[bosch] + cw - 10} ${top + ch} L616 ${py}" fill="none" stroke="${AMBER}" stroke-dasharray="4 3"/>`;
  xs.forEach((x, i) => {
    const on = i === bosch;
    svg += `<path d="M320 ${12 + rh} V${top - 9} H${x + cw / 2} V${top}" fill="none" stroke="${TEAL}" stroke-width="1.3"/>`
      + card(x, top, cw, ch, on ? '#fffbeb' : '#ffffff', on ? AMBER : LINE, 6) + `<rect x="${x + 6}" y="${top + 6}" width="${aw}" height="${ah}" rx="5" fill="#f1f5f9"/>`
      + `<g transform="translate(${x + 6} ${top + 6}) scale(${(aw / 150).toFixed(4)})">${art[i]()}</g>`
      + para(x + cw / 2, top + ah + 22, L(`b${i + 1}`), cw - 14, 11.5, on ? AMBER : INK, 'middle', 700).svg
      + leaf(x + cw / 2, top + ah + 24 + nh + 2, i + 1).svg;
  });
  // 下半：三步循環；三格靠近，連同回頭線寬度不超過 344，手機上整個循環是一塊
  // 三格是同一個孔：上面一圈是上一輪留下的扇形，下面一圈是這一輪；每輪挖出一個圓弧，重複下去就是右邊的長孔
  const y0 = py + 40, px = [40, 158, 276], hw = pw / 2, blockH = 78;
  const R = 20, m = 15, half1 = Math.sqrt(R * R - m * m), Rf = R - 1.5, mf = Math.sqrt(Rf * Rf - half1 * half1); // 圓半徑、開口半寬；保護膜是同一條曲線往孔內縮 1.5
  const yT = y0 + 12, yC = yT + 2 * half1, yB = yC + half1, n = v => v.toFixed(1); // 矽表面、兩圈相接的尖角、第二圈的圓心
  // 孔壁：由左上往下繞到右上；step C 的孔底再往下陷一點
  const cavity = (c, dug) => `M${c - m} ${yT} A${R} ${R} 0 0 0 ${c - m} ${n(yC)} ` + (dug ? `A${R} ${R} 0 0 0 ${c - 8} ${n(yB + Math.sqrt(R * R - 64))} Q${c} ${n(yB + R + 7)} ${c + 8} ${n(yB + Math.sqrt(R * R - 64))} A${R} ${R} 0 0 0 ${c + m} ${n(yC)}` : `A${R} ${R} 0 1 0 ${c + m} ${n(yC)}`) + ` A${R} ${R} 0 0 0 ${c + m} ${yT}`;
  // 保護膜：old 只剩上一圈側壁；all 連遮罩、側壁、孔底全部蓋住；side 是孔底與遮罩頂面被離子打掉之後
  const film = (c, part) => {
    const wall = `V${yT} L${n(c - mf)} ${yT} A${Rf} ${Rf} 0 0 0 ${n(c - mf)} ${n(yC)}`, back = `A${Rf} ${Rf} 0 0 0 ${n(c + mf)} ${yT} L${c + m - 1.5} ${yT} V`;
    const open = n(yB + Math.sqrt(Rf * Rf - 81));
    const d = part === 'all' ? `M${c - hw} ${y0 + 2.5} H${c - m + 1.5} ${wall} A${Rf} ${Rf} 0 1 0 ${n(c + mf)} ${n(yC)} ${back}${y0 + 2.5} H${c + hw}`
      : part === 'old' ? `M${c - m + 1.5} ${y0 + 4} ${wall} M${n(c + mf)} ${n(yC)} ${back}${y0 + 4}`
        : `M${c - m + 1.5} ${y0 + 4} ${wall} A${Rf} ${Rf} 0 0 0 ${c - 9} ${open} M${c + 9} ${open} A${Rf} ${Rf} 0 0 0 ${n(c + mf)} ${n(yC)} ${back}${y0 + 4}`;
    return `<path d="${d}" fill="none" stroke="${VIOLET}" stroke-width="2.2" stroke-linejoin="round"/>`;
  };
  let band = '';
  px.forEach((x, i) => {
    const c = x + pw / 2;
    band += `<rect x="${x}" y="${yT}" width="${pw}" height="${blockH}" fill="${SI}" stroke="${INK_2}"/>`
      + `<path d="${cavity(c, i === 2)} V${y0 + 10} H${c - m} Z" fill="#ffffff"/><path d="${cavity(c, i === 2)}" fill="none" stroke="${INK_2}"/>`
      + `<rect x="${x}" y="${y0 + 4}" width="${pw / 2 - m}" height="8" fill="#94a3b8" stroke="${INK_2}"/><rect x="${c + m}" y="${y0 + 4}" width="${pw / 2 - m}" height="8" fill="#94a3b8" stroke="${INK_2}"/>`
      + film(c, ['old', 'all', 'side'][i]);
    // 等向性蝕刻：碎片往左、右、下都在挖
    if (i === 0) band += [[-R + 1, 0], [R - 1, 0], [0, R - 1]].map(([a, b]) => thinArrow(c + a * 0.3, yB + b * 0.3, c + a, yB + b, TEAL, 1.4)).join('')
      + [[-9, yB - 9], [9, yB - 9], [-10, yB + 10], [10, yB + 10], [0, yB], [-5, yT + 9], [6, yT + 15], [-3, y0 - 5], [7, y0 - 10]].map(([a, b]) => `<circle cx="${c + a}" cy="${n(b)}" r="2.6" fill="${TEAL_L}" stroke="${TEAL}"/>`).join('');
    if (i === 2) band += [-4.5, 4.5].map(d => thinArrow(c + d, y0 - 16, c + d, yB + R + 0.5, VIOLET, 1.3)).join('');
    band += mark(x + 2, y0 + 2, 'ABC'[i]) + stepText(c, yT + blockH + 17, ['sA', 'sB', 'sC'][i]).svg;
    if (i < 2) band += go(x + pw + 3, y0 + 52, px[i + 1] - 2, y0 + 52, AMBER, 1.8);
  });
  const textH = Math.max(...['sA', 'sB', 'sC'].map(k => stepText(0, 0, k).height));
  const ly = yT + blockH + 17 + textH + 3, ca = px[0] + pw / 2, cc = px[2] + pw / 2;
  band += `<path d="M${cc} ${ly} V${ly + 12} H${ca} V${ly + 4}" fill="none" stroke="${AMBER}" stroke-width="1.6"/>` + arrow(ca, ly + 6, ca, ly - 1, AMBER, 1.6)
    + `<rect x="${(ca + cc) / 2 - 46}" y="${ly + 4}" width="92" height="16" fill="#ffffff"/>` + t((ca + cc) / 2, ly + 16, L('step'), 11, AMBER, 'middle', 800);
  // 右：多次循環後的直孔，側壁一串向矽內凹的小弧
  const hc = 506, half = 15, s = 17, nS = 6, hy = y0 + 12, hb = hy + s * nS;
  let lw = `M${hc - half} ${hy}`, rw = `M${hc + half} ${hb}`;
  for (let k = 0; k < nS; k++) lw += ` Q${hc - half - 8} ${hy + k * s + s / 2} ${hc - half} ${hy + (k + 1) * s}`;
  for (let k = nS - 1; k >= 0; k--) rw += ` Q${hc + half + 8} ${hy + k * s + s / 2} ${hc + half} ${hy + k * s}`;
  band += `<rect x="${hc - 76}" y="${hy}" width="152" height="${s * nS + 18}" fill="${SI}" stroke="${INK_2}"/>`
    + `<path d="${lw} C${hc - half} ${hb + 12}, ${hc + half} ${hb + 12}, ${hc + half} ${hb} ${rw.replace(/^M[^Q]+/, '')} Z" fill="#ffffff"/>`
    + `<path d="${lw}" fill="none" stroke="${VIOLET}" stroke-width="1.6"/><path d="${rw}" fill="none" stroke="${VIOLET}" stroke-width="1.6"/><path d="M${hc - half} ${hb} C${hc - half} ${hb + 12}, ${hc + half} ${hb + 12}, ${hc + half} ${hb}" fill="none" stroke="${INK_2}"/><rect x="${hc - half + 0.8}" y="${hy - 1.5}" width="${2 * half - 1.6}" height="3" fill="#ffffff"/>`
    + `<rect x="${hc - 76}" y="${hy - 8}" width="${76 - half}" height="8" fill="#94a3b8" stroke="${INK_2}"/><rect x="${hc + half}" y="${hy - 8}" width="${76 - half}" height="8" fill="#94a3b8" stroke="${INK_2}"/>`;
  const sc = para(hc, hb + 40, L('scallop'), 200, 12, VIOLET, 'middle', 700), lim = para(hc, hb + 40 + sc.height, `${L('lt50')}${en ? ' ' : '，'}${L('why50')}`, 200, 11, INK_2);
  band += lead(hc - half - 6, hb - s * 1.5, hc - 40, hb + 27) + sc.svg + lim.svg;
  const bottom = Math.max(ly + 24, hb + 40 + sc.height + lim.height);
  svg += card(16, py, 608, bottom - py + 4, '#ffffff', AMBER) + t(32, py + 22, L('fast'), 12, AMBER, 'start', 800) + band;
  return { svg: wideBranches(svg), height: bottom + 12 };
}

// ch06 定量物理定律：三條定律各畫出它的現象（4.5.0，前兩條原本只有方框）。
// 上排：低偏壓鞘層薄、離子斜著進來打到側壁，高偏壓鞘層厚、離子直射孔底；寬孔先到停止層等待，窄孔口擠滿自由基、還沒挖到底。下排：原子層蝕刻的自限循環
function etchLaws(spec, en, kit) {
  const { L, t, para, dim, icon } = tools(spec, en, kit);
  const rh = 30, top = 12 + rh + 20, cw = 300, dh = 176, xs = [16, 324];
  const cardH = 30 + dh + 30, ay = top + cardH + 12;
  let svg = card(170, 12, 300, rh, TEAL_XL, TEAL, 6) + t(320, 31.5, L('root'), 13, INK, 'middle', 800)
    + `<path d="M320 ${12 + rh} V${ay} M${xs[0] + cw / 2} ${top} V${top - 10} H${xs[1] + cw / 2} V${top}" fill="none" stroke="${TEAL}" stroke-width="1.3"/>`;
  const frame2 = (x, y, w, h, b, l) => card(x, y, w, h) + `<rect x="${x + 1}" y="${y + h - 29}" width="${w - 2}" height="28" rx="7" fill="#ecfbf7"/>`
    + t(x + w / 2, y + 20, L(b), 12.5, INK, 'middle', 800) + t(x + w / 2, y + h - 10.5, L(l), 11.5, TEAL, 'middle', 700);
  // ── 鞘層與離子入射角 ──
  svg += frame2(xs[0], top, cw, cardH, 'b1', 'l1');
  const y0 = top + 30;
  [0, 1].forEach(i => {
    const x = xs[0] + 12 + i * 142, w = 134, c = x + w / 2, edge = y0 + (i ? 16 : 40), film = y0 + 72, floor = film + 66, half = 9;
    svg += `<rect x="${x}" y="${y0 + 2}" width="${w}" height="${edge - y0 - 2}" rx="5" fill="${PLASMA}"/>` + `<path d="M${x + 3} ${edge} H${x + w - 3}" stroke="${VIOLET}" stroke-width="1.6" stroke-dasharray="5 3"/>`
      + shape(['#dbe4ee', INK_2], `M${x} ${film} H${c - half} V${floor} H${c + half} V${film} H${x + w} V${floor + 9} H${x} Z`) + box('gate', x, film - 8, w / 2 - half, 8) + box('gate', c + half, film - 8, w / 2 - half, 8)
      + box('steel', x, floor + 9, w, 7) + line(`M${c} ${floor + 16} v5`, SLATE, 1.6);
    // 偏壓：電極下方的波形，左小右大
    svg += box(['#ffffff', SLATE], c - 26, floor + 21, 52, 16, 4) + line(Array.from({ length: 33 }, (_, k) => `${k ? 'L' : 'M'}${(c - 20 + k * 1.25).toFixed(1)} ${(floor + 29 - (i ? 5.6 : 1.8) * Math.sin(k * Math.PI / 5.33)).toFixed(1)}`).join(''), i ? TEAL : WARM, 1.6);
    if (i) svg += [-4, 4].map(d => ionGlyph(c + d * 1.4, edge + 7, 4.4) + thinArrow(c + d, edge + 13, c + d, floor - 2, VIOLET, 1.4)).join('') + good(c + 30, floor - 8);
    else svg += [[-22, half - 0.5, film + 20], [22, -half + 0.5, film + 26]].map(([d, hx, hy]) => { const sx = c + d, sy = edge + 6; return ionGlyph(sx, sy, 4.4) + thinArrow(sx + (hx - d) * 0.13, sy + (hy - sy) * 0.13, c + hx, hy, VIOLET, 1.4); }).join('')
      + `<path d="M${c + half} ${film + 8} q9 14 0 28 M${c - half} ${film + 12} q-9 14 0 28" fill="none" stroke="${WARM}" stroke-width="1.8" stroke-dasharray="3 2"/>` + bad(c + 30, film + 24);
  });
  // ── 深寬比相依蝕刻：寬孔等在停止層上，窄孔還沒到 ──
  svg += frame2(xs[1], top, cw, cardH, 'b2', 'l2');
  {
    const x = xs[1] + 14, w = cw - 28, film = y0 + 46, esl = y0 + 140, wide = [x + 40, x + 104], thin = [x + 184, x + 198], stopAt = film + 54;
    svg += shape(['#dbe4ee', INK_2], `M${x} ${film} H${wide[0]} V${esl} H${wide[1]} V${film} H${thin[0]} V${stopAt} H${thin[1]} V${film} H${x + w} V${esl} H${x} Z`)
      + [[x, wide[0] - x], [wide[1], thin[0] - wide[1]], [thin[1], x + w - thin[1]]].map(([a, b]) => box('gate', a, film - 9, b, 9)).join('')
      + box('nit', x, esl, w, 10) + box('si', x, esl + 10, w, 18)
      + `<path d="M${thin[0]} ${stopAt} V${esl} M${thin[1]} ${stopAt} V${esl}" stroke="${WARM}" stroke-width="1.3" stroke-dasharray="3 2.5"/>` + thinArrow((thin[0] + thin[1]) / 2, stopAt + 5, (thin[0] + thin[1]) / 2, esl - 4, WARM, 1.4);
    const rad = (a, b) => `<circle cx="${a}" cy="${b}" r="3" fill="${TEAL_L}" stroke="${TEAL}"/>`;
    // 自由基：寬孔裡一路到底；窄孔口擠成一堆，只有少數進得去
    svg += [[8, -30], [22, -22], [38, -33], [54, -20], [14, 12], [44, 8], [30, 30], [10, 46], [52, 40], [24, 66], [44, 80]].map(([a, b]) => rad(wide[0] + a, film + b)).join('')
      + [[-22, -20], [-12, -28], [-4, -18], [7, -26], [14, -18], [25, -27], [34, -19], [-14, -14], [3, -13], [22, -14], [5, 4], [9, 24]].map(([a, b]) => rad(thin[0] + a, film + b)).join('')
      + thinArrow(wide[0] + 32, film - 14, wide[0] + 32, film + 18, TEAL, 1.6)
      + `<rect x="${wide[0] + 6}" y="${esl - 22}" width="19" height="19" rx="4" fill="#ffffff"/>` + icon('clock', wide[0] + 7, esl - 21, 17, TEAL);
  }
  // ── 原子層蝕刻 ──
  const pw = 184, ax = [8, 180], ly = ay + 74, sp = 15, r = 6;
  let band = '';
  const atom = (x, y, mod) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${SI}" stroke="${INK_2}"/>` + (mod ? `<circle cx="${x + 4.5}" cy="${y - 4.5}" r="2.6" fill="${TEAL_L}" stroke="${TEAL}"/>` : '');
  ax.forEach((x, i) => {
    const lx = x + pw / 2 - 3.5 * sp;
    band += `<path d="M${x + 14} ${ly - r - 3} H${x + pw - 14}" stroke="${INK_2}" stroke-dasharray="4 3"/>`;
    for (let row = 0; row < 4; row++) for (let col = 0; col < 8; col++) band += atom(lx + col * sp, ly + row * sp, i === 0 && row === 0);
    // 單做其中一步，原子一顆都沒少：各打一個叉
    band += bad(lx + 7 * sp + 20, ly + 1.5 * sp);
    if (i === 0) band += [0, 1, 2, 3].map(k => `<circle cx="${lx + 10 + k * 30}" cy="${ly - 26 - (k % 2) * 6}" r="2.6" fill="${TEAL_L}" stroke="${TEAL}"/><circle cx="${lx + 15 + k * 30}" cy="${ly - 26 - (k % 2) * 6}" r="2.6" fill="${TEAL_L}" stroke="${TEAL}"/>`).join('');
    if (i === 1) band += [0, 1, 2].map(k => ionGlyph(lx + 18 + k * 42, ly - 34) + thinArrow(lx + 18 + k * 42, ly - 28, lx + 18 + k * 42, ly - r - 5, VIOLET, 1.4)).join('');
  });
  // 兩步交替：同一塊晶體先蓋上一層改質氣體，再用低能離子把改質過的那一層打掉；回頭箭頭是下一個循環
  const ls = [384, 506], end = 5 * sp, gas = (x, y) => [0, 5].map(d => `<circle cx="${x + d}" cy="${y}" r="2.6" fill="${TEAL_L}" stroke="${TEAL}"/>`).join('');
  ls.forEach((lx, i) => {
    band += `<path d="M${lx - 12} ${ly - r - 3} H${lx + end + (i ? 24 : 12)}" stroke="${INK_2}" stroke-dasharray="4 3"/>`;
    for (let row = 0; row < 4; row++) for (let col = 0; col < 6; col++) if (row || !i || col < 2) band += atom(lx + col * sp, ly + row * sp, !row);
    if (!i) band += [0, 1, 2].map(k => gas(lx + 5 + k * 30, ly - 26 - (k % 2) * 6)).join('');
    else band += [0, 1].map(k => ionGlyph(lx + k * sp, ly - 36, 5) + thinArrow(lx + k * sp, ly - 30, lx + k * sp, ly - r - 1, VIOLET, 1.4)).join('')
      + [[2, 17], [3, 29], [4, 18], [5, 28]].map(([k, up]) => atom(lx + k * sp + 3, ly - up, true) + thinArrow(lx + k * sp + 3, ly - up - 8, lx + k * sp + 3, ly - up - 17, INK_2, 1)).join('')
      + dim(lx + end + 18, ly - r - 3, lx + end + 18, ly + sp - r - 1, RED);
  });
  const mid = (ls[0] + ls[1] + end) / 2, back = ly + 3 * sp + r + 4;
  band += go(ls[0] + end + 15, ly + 1.5 * sp, ls[1] - 13, ly + 1.5 * sp, TEAL, 2)
    + line(`M${ls[1] + end / 2} ${back}V${back + 9}H${ls[0] + end / 2}V${back + 6}`, TEAL, 1.8) + go(ls[0] + end / 2, back + 8, ls[0] + end / 2, back - 1, TEAL, 1.8);
  const ty = ly + 3 * sp + 26;
  band += para(ax[0] + pw / 2, ty, L('modA'), pw - 10, 11, INK, 'middle', 600).svg;
  // B 的說明：文字、離子符號、文字（離子符號代替待決的 Ar⁺）
  // 兩段文字分別靠齊離子符號的左右兩側，間距固定，不受字寬估算誤差影響
  const s1 = L('ionB1'), s2 = L('ionB2'), gx = ax[1] + pw / 2 + (textW(s1, 11) - textW(s2, 11)) / 2 * (en ? 0.85 : 1);
  band += t(gx - 8, ty, s1, 11, INK, 'end', 600) + ionGlyph(gx, ty - 4, 4.5) + t(gx + 8, ty, s2, 11, INK, 'start', 600);
  // 括號放在 A 的說明之下：英文 A 會斷成兩行，括號跟著往下，不貼在字上
  const by = ty + para(0, 0, L('modA'), pw - 10, 11).height + 3;
  band += `<path d="M${ax[0] + 20} ${by - 6} V${by} H${ax[1] + pw - 20} V${by - 6}" fill="none" stroke="${RED}" stroke-width="1.3"/>`
    // 英文整句已經是否定句（Neither…nor…），前面再放叉會變成雙重否定，只有中文「均不蝕刻」帶叉
    + (en ? t((ax[0] + ax[1] + pw) / 2, by + 18, L('none'), 11, RED, 'middle', 800) : xmark((ax[0] + ax[1] + pw) / 2 - 40, by + 14, 4, RED) + t((ax[0] + ax[1] + pw) / 2 - 30, by + 18, L('none'), 11, RED, 'start', 800));
  const alt = para(mid, ty + 11, L('alt'), pw - 10, 11, TEAL, 'middle', 800), per = para(mid, ty + 11 + alt.height, L('perCycle'), pw - 10, 11, RED, 'middle', 700);
  band += alt.svg + per.svg;
  const bottom = Math.max(by + 24, ty + 11 + alt.height + per.height - 8) + 34;
  svg += frame2(16, ay, 608, bottom - ay, 'b3', 'l3') + band;
  return { svg: wideBranches(svg), height: bottom + 12 };
}

// ch06 現場異常：每欄上半是失效的剖面，下半是同一個剖面用了對策之後（4.5.0 補上對策圖）
function etchFailures(spec, en, kit) {
  const { L, t, para, lead, icon } = tools(spec, en, kit);
  const FILM = ['#dbe4ee', INK_2], fixY = 208, bodyH = fixY + 92;
  const cols = [['b1', 'l1'], ['b2', 'l2'], ['b3', 'l3']];
  const tree = lawColumns(L, para, 12, 'root', cols, bodyH, (i, x, y, cw) => {
    const f = y + fixY;
    let out = `<rect x="${x + 1}" y="${f}" width="${cw - 2}" height="${bodyH - fixY}" fill="#ecfbf7"/><path d="M${x + cw / 2 - 9} ${f - 6} h18 l-9 11 z" fill="${TEAL}"/>`;
    if (i === 0) {
      // 電子被孔口光阻攔下，溝底只剩正電荷，把後來的離子推向兩側壁腳
      const sx = x + 10, sw = 114, cx = sx + sw / 2, o = 14;
      out += [-1, 1].map(s => shape('si', `M${cx + s * sw / 2} ${y + 50} H${cx + s * o} V${y + 104} Q${cx + s * (o + 1)} ${y + 113} ${cx + s * (o + 14)} ${y + 117} V${y + 120} H${cx + s * sw / 2} Z`)
        + `<path d="M${cx + s * o} ${y + 104} Q${cx + s * (o + 1)} ${y + 113} ${cx + s * (o + 14)} ${y + 117} V${y + 120}" fill="none" stroke="${RED}" stroke-width="1.8"/>`
        + box('res', s < 0 ? sx : cx + o, y + 34, sw / 2 - o, 16)
        + `<path d="M${cx + s * 5} ${y + 12} V${y + 88} Q${cx + s * 5} ${y + 104} ${cx + s * 13} ${y + 109}" fill="none" stroke="${VIOLET}" stroke-width="1.3"/>` + thinArrow(cx + s * 12, y + 108.4, cx + s * (o + 9), y + 114.6, VIOLET, 1.3)).join('')
        + box('ox', sx, y + 120, sw, 22)
        + [[-1, 38], [-1, 46], [1, 38], [1, 46]].map(([s, b]) => elecGlyph(cx + s * (o - 3.6), y + b)).join('')
        + [-9, 0, 9].map(a => ionGlyph(cx + a, y + 115.6, 3.6)).join('')
        + t(sx + 2, y + 30, L('resist'), 11, AMBER, 'start', 700) + para(sx + 22, y + (en ? 76 : 80), L('cond'), 42, 11, INK, 'middle', 700).svg
        + t(cx, y + 135, L('oxide'), 11, BLUE, 'middle', 700)
        + lead(cx + o + 1, y + 39, x + 136, y + 34) + t(x + 138, y + 37, L('elec'), 11, BLUE, 'start', 700)
        + lead(cx + o + 15, y + 115, x + 136, y + 82) + para(x + 138, y + (en ? 72 : 80), L('notch'), 56, 11, RED, 'start', 700).svg
        + lead(cx + 12, y + 118, x + 136, y + 128) + para(x + 138, y + 131, L('plus'), 56, 11, VIOLET, 'start', 700).svg;
      // 對策：射頻一開一關；關掉的空檔電子進到溝底，把正電荷中和掉，壁腳保持垂直
      const w = 13, bx = x + 14, by = f + 62, on = f + 26, c2 = x + 146;
      out += line(`M${bx} ${f + 14} V${by + 8} H${bx + 76}`, SLATE, 1.3)
        + line(`M${bx + 4} ${by} V${on} h${w} V${by} h${w} V${on} h${w} V${by} h${w} V${on} h${w} V${by} h4`, VIOLET, 2)
        + [0, 1].map(k => elecGlyph(bx + 4 + w * (1.5 + 2 * k), by - 12) + elecGlyph(bx + 4 + w * (1.5 + 2 * k), by - 23)).join('')
        + go(bx + 82, f + 46, c2 - 31, f + 46, TEAL, 1.8)
        + [-1, 1].map(s => shape('si', `M${c2 + s * 9} ${f + 22} H${c2 + s * 26} V${f + 66} H${c2 + s * 9} Z`) + box('res', s < 0 ? c2 - 26 : c2 + 9, f + 13, 17, 9)).join('') + box('ox', c2 - 26, f + 66, 52, 12)
        + elecGlyph(c2 - 4, f + 30) + elecGlyph(c2 + 4, f + 44) + [-4.4, 4.4].map(d => ionGlyph(c2 + d, f + 61, 3.4)).join('') + good(c2 + 37, f + 20);
      return out;
    }
    if (i === 1) {
      const cx = x + 58, top = y + 64, D = 124, n = 31, l = [], r = [];
      for (let k = 0; k <= n; k++) {
        const g = k / n, half = 9 + 7 * Math.exp(-(((g - 0.32) / 0.15) ** 2)), off = g > 0.72 ? 7 * ((g - 0.72) / 0.28) ** 1.5 : 0;
        l.push([cx + off - half, top + g * D]); r.push([cx + off + half, top + g * D]);
      }
      out += box(FILM, x + 8, top, 100, D + 8) + holeShape(l, r)
        + `<path d="M${x + 8} ${top - 12} H${cx - 16} L${cx - 9} ${top} H${x + 8} Z M${x + 108} ${top - 12} H${cx + 16} L${cx + 9} ${top} H${x + 108} Z" fill="${METAL_GATE}"/>`
        + thinArrow(cx - 13, top - 30, cx - 13, top - 5, VIOLET, 1.1) + thinArrow(cx - 13, top - 5, cx + 15, top + 0.32 * D, VIOLET, 1.1)
        + thinArrow(cx + 13, top - 30, cx + 13, top - 5, VIOLET, 1.1) + thinArrow(cx + 13, top - 5, cx - 15, top + 0.32 * D, VIOLET, 1.1)
        + para(x + cw / 2, y + 13, L('facet'), cw - 16, 11, INK_2, 'middle', 600).svg
        + lead(cx + 17, top + 0.32 * D, x + 116, top + 0.32 * D - 4) + para(x + 118, top + 0.32 * D - 8, L('bow'), 72, 11, RED, 'start', 700).svg
        + lead(cx + 15, top + D - 4, x + 116, top + D - 10) + para(x + 118, top + D - 12, L('twist'), 72, 11, RED, 'start', 700).svg;
      // 對策：晶圓放在冰冷的吸盤上，遮罩邊緣不再傾斜，離子直達孔底，孔從頭到尾一樣寬
      const a = x + 28, w = 140, holes = [a + 38, a + 70, a + 102];
      out += shape(FILM, `M${a} ${f + 24} ${holes.map(h => `H${h - 5} V${f + 62} H${h + 5} V${f + 24}`).join(' ')} H${a + w} V${f + 68} H${a} Z`)
        + [[a, 33], [holes[0] + 5, 22], [holes[1] + 5, 22], [holes[2] + 5, 33]].map(([u, v]) => box([METAL_GATE, null], u, f + 13, v, 11)).join('')
        + holes.map(h => thinArrow(h, f + 8, h, f + 60, VIOLET, 1.3)).join('')
        + box('water', a - 8, f + 68, w + 16, 18, 3) + [0, 1, 2, 3].map(k => icon('snowflake', a + 10 + k * 36, f + 71, 12, BLUE)).join('') + good(x + 182, f + 16);
      return out;
    }
    // 密集窄孔停在半途，孤立寬孔已打穿下層
    out += shape(FILM, `M${x + 10} ${y + 44} ${[26, 44, 62].map(d => `H${x + d} V${y + 92} H${x + d + 9} V${y + 44}`).join(' ')} H${x + 128} V${y + 148} H${x + 10} Z M${x + 158} ${y + 44} H${x + 186} V${y + 148} H${x + 158} Z`)
      + shape('hbm', `M${x + 10} ${y + 148} H${x + 128} V${y + 156} H${x + 158} V${y + 148} H${x + 186} V${y + 164} H${x + 10} Z`)
      + `<path d="M${x + 128} ${y + 148} V${y + 156} H${x + 158} V${y + 148}" fill="none" stroke="${RED}" stroke-width="1.8"/>` + [26, 44, 62].map(d => `<path d="M${x + d} ${y + 92} h9" stroke="${RED}" stroke-width="1.8"/>`).join('')
      + t(x + 48, y + 34, L('dense'), 11, INK, 'middle', 700) + t(x + 143, y + 34, L('iso'), 11, INK, 'middle', 700)
      + para(x + 48, y + 112, L('open'), 80, 11, RED, 'middle', 700).svg + para(x + 143, y + 180, L('punch'), 100, 11, RED, 'middle', 700).svg;
    // 對策：寬孔兩旁補上虛設圖形（虛線），底下加停止層；寬孔、窄孔都停在同一個面上
    const holes = [[20, 8], [34, 8], [48, 8], [104, 28]], dummies = [[66, 8], [84, 8], [144, 8], [162, 8]], e = f + 62;
    out += shape(FILM, `M${x + 10} ${f + 16} ${[...holes, ...dummies].sort((p, q) => p[0] - q[0]).map(([d, w]) => `H${x + d} V${e} H${x + d + w} V${f + 16}`).join(' ')} H${x + 186} V${e} H${x + 10} Z`)
      + dummies.map(([d, w]) => `<rect x="${x + d}" y="${f + 16}" width="${w}" height="${e - f - 16}" fill="#ffffff" stroke="${TEAL}" stroke-width="1.4" stroke-dasharray="3 2"/>`).join('')
      + box('nit', x + 10, e, 176, 8) + box('hbm', x + 10, e + 8, 176, 12) + good(x + 118, f + 46);
    return out;
  });
  return { svg: wideBranches(tree.svg), height: tree.bottom + 8 };
}

// 深度箭頭：從開口指到溝底
const arrow2 = (x1, y1, x2, y2) => go(x1, y1, x2, y2, INK_2, 1.2);
// ── 小場景（4.5.0）：四類蝕刻挖出來的形狀 ──
// 活性離子蝕刻：左邊立起的鰭片，右邊介電質裡的雙鑲嵌溝槽（上寬下窄，落在下層銅線上）
const rieProfile = () => shape('si', 'M8 84V66H16V34H25V66H34V34H43V66H52V34H61V66H69V84Z') + [16, 34, 52].map(x => box('nit', x, 27, 9, 7)).join('')
  + [12, 29.5, 47.5, 65].map(x => go(x, 8, x, 61, VIOLET, 1.4)).join('')
  + shape('ox', 'M80 34H94V54H106V74H120V54H132V34H145V84H80Z') + box('cu', 98, 74, 30, 10) + box('res', 80, 26, 14, 8) + box('res', 132, 26, 13, 8)
  + [100, 113, 126].map((x, i) => go(x, 8, x, i === 1 ? 70 : 50, VIOLET, 1.4)).join('');
// 極低溫高深寬比蝕刻：冰冷吸盤上的多層堆疊，細孔筆直挖到底
const cryoHole = () => Array.from({ length: 11 }, (_, i) => box(i % 2 ? 'nit' : 'ox', 12, 18 + i * 4.6, 126, 4.6, 0, 0.7)).join('') + box('gate', 12, 9, 126, 9)
  + [40, 72, 104].map(x => box(['#ffffff', null], x, 8, 7, 59) + line(`M${x} 9V67H${x + 7}V9`, SLATE, 1.1) + go(x + 3.5, 3, x + 3.5, 64, VIOLET, 1.3)).join('')
  + box('water', 6, 71, 138, 14, 3) + [28, 75, 122].map(x => line(`M${x} 73.5v9M${x - 4} 75.8l8 4.4M${x + 4} 75.8l-8 4.4`, BLUE, 1.2)).join('');
// 波希法：矽裡的深孔，側壁是一圈圈小弧；三個孔同時挖，遮罩各開一個口
const scallopVia = () => {
  const hole = (x, w, m) => {
    let d = `M${x} 17V18`; // 開口不封口：孔口沒有薄膜，離子直接進去
    for (let k = 0; k < 6; k++) d += `Q${x - 4} ${22.5 + k * 9} ${x} ${27 + k * 9}`;
    d += `Q${x} 79 ${x + w / 2} 79Q${x + w} 79 ${x + w} 72`;
    for (let k = 5; k >= 0; k--) d += `Q${x + w + 4} ${22.5 + k * 9} ${x + w} ${18 + k * 9}`;
    return shape(m, d + 'V17');
  };
  return box('si', 10, 18, 130, 67) + [34, 67, 100].map(x => hole(x, 16, ['#ffffff', VIOLET])).join('')
    + [[10, 24], [50, 17], [83, 17], [116, 24]].map(([x, w]) => box('gate', x, 11, w, 7)).join('') + [42, 75, 108].map(x => go(x, 3, x, 68, VIOLET, 1.4)).join('');
};
// 選擇性釋放：左邊矽與矽鍺交疊，右邊只把矽鍺掏空，留下懸空的矽片與兩側的內間隔壁
const sheetRelease = () => {
  const cell = (x, released) => box('si', x, 72, 58, 12) + [0, 1, 2].map(i => {
    const y = 58 - i * 18;
    return (released ? '' : box('epi', x + 14, y, 30, 14)) + box('nit', x + 9, y, 5, 14) + box('nit', x + 44, y, 5, 14) + box('si', x + 9, y - 6, 40, 6);
  }).join('') + box('dopN', x, 14, 9, 58) + box('dopN', x + 49, 14, 9, 58);
  const gas = (x, y) => dot(['#99f6e4', '#0f766e'], x, y, 2.4, 1);
  return cell(6, false) + go(68, 48, 82, 48, '#0f766e', 2.2) + cell(86, true) + [[106, 64], [116, 67], [124, 62], [109, 47], [121, 48], [115, 29], [104, 30], [98, 8], [112, 5], [126, 8]].map(([x, y]) => gas(x, y)).join('');
};
// ── 小場景（4.5.0）：蝕刻之後，同一片晶圓的三個狀態 ──
// 三條蝕刻好的線；三格共用，讀者看到的是同一個剖面
const etchedLines = () => box('si', 8, 74, 134, 11) + [[8, 20], [46, 22], [84, 22], [122, 20]].map(([x, w]) => box('die', x, 50, w, 24)).join('');
// 去光阻：上方是氧電漿，光阻變薄（虛線是原來的高度），燒成氣體飄走
const ashStrip = () => `<rect x="8" y="5" width="134" height="16" rx="8" fill="#ede9fe" stroke="${VIOLET}" stroke-width="1.2"/>` + [20, 38, 56, 75, 94, 112, 130].map((x, i) => dot([i % 2 ? '#ffffff' : VIOLET, VIOLET], x, 13 + (i % 3 - 1) * 2.5, 2, 1)).join('')
  + etchedLines() + [[8, 20], [46, 22], [84, 22], [122, 20]].map(([x, w]) => line(`M${x} 50V36H${x + w}V50`, '#b45309', 1.2, '3 2') + box('res', x, 44, w, 6)).join('')
  + [37, 75, 113].map(x => go(x, 23, x, 40, VIOLET, 1.6)).join('')
  + [[57, 34], [18, 34], [95, 34], [132, 34]].map(([x, y], i) => dot(['#fde68a', '#b45309'], x - 3, y - 3, 1.8, 1) + dot(['#fde68a', '#b45309'], x + 4, y - 7 - (i % 2) * 2, 1.4, 1)).join('');
// 清洗：噴嘴的水流過線與溝，把殘留物往外帶走
const rinseLines = () => shape('water', 'M8 44C34 44 46 42 58 22L64 22C70 42 100 43 142 43V74H8Z') + etchedLines() + shape('steel', 'M50 5H72L66 19H56Z') + line('M61 2v4', SLATE, 3)
  + [[34, 65], [74, 60]].map(([x, y]) => dot(['#c2410c', '#7c2d12'], x, y, 3, 1)).join('') + [[110, 36], [128, 30]].map(([x, y]) => dot(['#c2410c', '#7c2d12'], x, y, 3, 1)).join('')
  + line('M37 60C40 50 44 46 54 45', BLUE, 1.6) + go(54, 45, 62, 44.6, BLUE, 1.6) + go(116, 35, 124, 32, BLUE, 1.6) + go(133, 28, 142, 22, BLUE, 1.6);
// 蝕刻後檢查：電子束掃過一條線，量它的寬度；另一處溝底的缺陷被圈出來
const aeiCheck = () => etchedLines() + shape('steel', 'M45 4H69V17L61 25H53L45 17Z') + line('M57 26V48', BLUE, 1.4, '3 2')
  + line('M46 47V32M68 47V32', '#0f172a', 1, '2 2') + go(57, 37, 46, 37, '#0f172a', 1.2) + go(57, 37, 68, 37, '#0f172a', 1.2)
  + shape(['#fdba74', WARM], 'M109 74q-1 -7 4 -8q3 -3 6 1q4 3 1 7Z') + ring(114, 68, 13) + line('M123 58l8 -9', WARM, 2.4);

export const PICTORIALS = { ashStrip, rinseLines, aeiCheck, etchTransfer, plasma, etchMetrics, endpointTrace, harHoles, etchDefects, boschClauses, etchLaws, etchFailures };
export { etchTransfer, plasma, etchMetrics, endpointTrace, harHoles, etchDefects, boschClauses, etchLaws, etchFailures };
