// ch06 的段落實物示意圖繪製函式（自 pictorials.js 依章拆出，函式內容未改）；共用配色與工具在 pictorials/shared.js。
// 章節頁經 section-diagrams.js 的 loadSectionDiagrams 只載入本章這一檔。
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
  PINK,
  PINK_L,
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
  treeRow,
  lawColumns,
  ionGlyph,
  elecGlyph,
  thinArrow,
  holeShape
} from './shared.js';


// ch06 蝕刻在做什麼：三格剖面，光阻圖形經蝕刻轉印到底下的材料，最後拿掉光阻
function etchTransfer(spec, en, kit) {
  const { L, t, para, arrow, mark, lead } = tools(spec, en, kit);
  const w = 184, xs = [16, 228, 440];
  let svg = '';
  const base = x => `<rect x="${x + 8}" y="120" width="168" height="24" fill="${SI}" stroke="${INK_2}"/>`;
  const resist = x => `<rect x="${x + 8}" y="74" width="56" height="18" fill="${RESIST}" stroke="${AMBER}"/><rect x="${x + 120}" y="74" width="56" height="18" fill="${RESIST}" stroke="${AMBER}"/>`;
  // A：微影後，圖形只在光阻上
  let x = xs[0];
  svg += base(x) + `<rect x="${x + 8}" y="92" width="168" height="28" fill="${TEAL_L}" stroke="${TEAL}"/>` + resist(x)
    + lead(x + 36, 74, x + 36, 58) + t(x + 36, 52, L('resist'), 10.5, AMBER, 'middle', 600);
  // B：蝕刻中，開口下方的材料被去除，光阻下方受到保護
  x = xs[1];
  svg += base(x) + `<rect x="${x + 8}" y="92" width="56" height="28" fill="${TEAL_L}" stroke="${TEAL}"/><rect x="${x + 120}" y="92" width="56" height="28" fill="${TEAL_L}" stroke="${TEAL}"/>`
    + `<rect x="${x + 64}" y="92" width="56" height="28" fill="none" stroke="${RED}" stroke-dasharray="3 2"/>` + resist(x)
    + [76, 92, 108].map(dx => arrow(x + dx, 34, x + dx, 112, VIOLET, 1.4)).join('') + [24, 48, 136, 160].map(dx => arrow(x + dx, 34, x + dx, 68, VIOLET, 1.4)).join('');
  // C：拿掉光阻，圖形留在材料上
  x = xs[2];
  svg += base(x) + `<rect x="${x + 8}" y="92" width="56" height="28" fill="${TEAL_L}" stroke="${TEAL}"/><rect x="${x + 120}" y="92" width="56" height="28" fill="${TEAL_L}" stroke="${TEAL}"/>`;
  svg += arrow(204, 106, 224, 106) + arrow(416, 106, 436, 106);
  // 圖下文字
  const a = para(xs[0] + w / 2, 166, L('onlyResist'), w - 12, 11, INK);
  const covered = [para(xs[1] + 48, 166, L('covered'), 88, 10.5, INK, 'middle', 600), null];
  covered[1] = para(xs[1] + 48, 166 + covered[0].height, L('protected'), 88, 10.5, TEAL, 'middle', 600);
  const open = [para(xs[1] + 136, 166, L('uncovered'), 88, 10.5, INK, 'middle', 600), null];
  open[1] = para(xs[1] + 136, 166 + open[0].height, L('removed'), 88, 10.5, RED, 'middle', 600);
  const c = para(xs[2] + w / 2, 166, L('transfer'), w - 12, 11, INK);
  svg += a.svg + covered.map(p => p.svg).join('') + open.map(p => p.svg).join('') + c.svg
    // 引線終點落在受保護的材料與被去除的開口內，不指進基板（審查意見）
    + lead(xs[1] + 36, 150, xs[1] + 36, 106) + lead(xs[1] + 92, 150, xs[1] + 92, 106);
  const textBottom = 166 + Math.max(a.height, covered[0].height + covered[1].height, open[0].height + open[1].height, c.height);
  xs.forEach((px, i) => { svg = `<rect x="${px}" y="16" width="${w}" height="${textBottom - 4}" rx="8" fill="#ffffff" stroke="${LINE}"/>` + svg + mark(px + 2, 18, 'ABC'[i]); });
  const stencil = para(320, textBottom + 32, L('stencil'), 560, 11.5, AMBER, 'middle', 600);
  return { svg: svg + stencil.svg, height: Math.ceil(textBottom + 32 + stencil.height) };
}

// ch06 電漿：左邊真空腔體裡的電漿（離子、電子、活潑原子團），右邊放大一個溝槽：原子團負責化學反應、離子提供方向
function plasma(spec, en, kit) {
  const { L, t, para, arrow, lead } = tools(spec, en, kit);
  const ion = (x, y) => `<circle cx="${x}" cy="${y}" r="5.5" fill="${PINK_L}" stroke="${PINK}"/><path d="M${x - 3} ${y} h6 M${x} ${y - 3} v6" stroke="${PINK}" stroke-width="1.4"/>`;
  const electron = (x, y) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${BLUE}"/>`;
  const radical = (x, y) => `<circle cx="${x}" cy="${y}" r="4.5" fill="${TEAL_L}" stroke="${TEAL}"/><circle cx="${x + 3.5}" cy="${y - 3.5}" r="1.3" fill="${TEAL}"/>`;
  const head = para(184, 20, L('plasmaIs'), 340, 11.5, INK, 'middle', 700);
  const fourth = para(184, 20 + head.height, L('fourth'), 340, 10.5, VIOLET, 'middle', 600);
  let svg = head.svg + fourth.svg;
  const top = 20 + head.height + fourth.height + 18;
  // 真空腔體、上電極、電漿光暈、下電極與晶圓
  svg += `<rect x="24" y="${top}" width="220" height="150" rx="10" fill="${LIGHT}" stroke="${INK_2}" stroke-width="1.4"/>`
    + `<path d="M134 ${top - 16} V${top + 12}" stroke="${TEAL}" stroke-width="2"/>` + arrow(134, top - 10, 134, top + 10, TEAL, 2)
    + `<rect x="54" y="${top + 12}" width="160" height="8" fill="#cbd5e1" stroke="${INK_2}"/>`
    + `<rect x="50" y="${top + 26}" width="168" height="84" rx="30" fill="${PLASMA}" stroke="${VIOLET}" stroke-opacity=".4"/>`
    + `<rect x="84" y="${top + 114}" width="100" height="6" fill="#e2e8f0" stroke="${INK_2}"/><rect x="54" y="${top + 120}" width="160" height="10" fill="#cbd5e1" stroke="${INK_2}"/>`
    + [[72, 46], [118, 70], [168, 50], [194, 86], [98, 92]].map(([x, y]) => ion(x, top + y)).join('')
    + [[86, 62], [140, 44], [182, 70], [120, 98], [204, 58], [66, 84]].map(([x, y]) => electron(x, top + y)).join('')
    + [[100, 52], [152, 84], [174, 98], [130, 60], [80, 100], [196, 40], [62, 64], [146, 100]].map(([x, y]) => radical(x, top + y)).join('')
    // 電漿裡大部分仍是沒有帶電的氣體分子（審查意見：不要畫成全是帶電粒子）
    + [[88, 40], [160, 66], [112, 84], [184, 56], [70, 98], [206, 96], [138, 34]].map(([x, y]) => `<circle cx="${x}" cy="${top + y}" r="3.2" fill="#e2e8f0" stroke="${MUTED}"/><circle cx="${x + 5}" cy="${top + y}" r="3.2" fill="#e2e8f0" stroke="${MUTED}"/>`).join('');
  svg += para(146, top - 8, L('gasIn'), 120, 10.5, TEAL, 'start', 600).svg;
  // 射頻電力接到下電極
  const rfY = top + 172;
  svg += `<path d="M134 ${top + 130} V${rfY - 12}" stroke="${INK_2}" stroke-width="1.4"/><circle cx="134" cy="${rfY}" r="12" fill="#ffffff" stroke="${INK_2}" stroke-width="1.4"/><path d="M126 ${rfY} q4 -8 8 0 t8 0" fill="none" stroke="${INK_2}" stroke-width="1.4"/>`;
  const rf = para(152, rfY + 4, L('rf'), 190, 10.5, INK_2, 'start', 600);
  svg += rf.svg;
  // 右側標籤欄：真空腔體、微弱的光
  const vac = para(254, top + 14, L('vacuum'), 96, 10.5, INK_2, 'start', 600);
  const glow = para(254, top + 60, L('glow'), 96, 10.5, VIOLET, 'start', 600);
  svg += vac.svg + lead(244, top + 10, 252, top + 10) + glow.svg + lead(218, top + 56, 252, top + 56);
  // 圖例
  let ly = rfY + 4 + Math.max(rf.height, 20) + 12;
  [[ion, 'ions'], [electron, 'electrons'], [radical, 'radicals']].forEach(([glyph, key]) => {
    const p = para(48, ly, L(key), 290, 10.5, INK_2, 'start');
    svg += glyph(34, ly - 4) + p.svg; ly += p.height + 6;
  });
  // 右：放大的溝槽
  const zx = 366;
  svg += `<rect x="${zx}" y="${top - 30}" width="258" height="196" rx="8" fill="#ffffff" stroke="${LINE}"/>` + lead(184, top + 116, zx, top + 70);
  svg += para(zx + 129, top - 10, L('fastPrecise'), 230, 11.5, INK, 'middle', 700).svg;
  const my = top + 70;
  svg += `<path d="M${zx + 24} ${my} H${zx + 104} V${my + 56} H${zx + 152} V${my} H${zx + 232} V${my + 80} H${zx + 24} Z" fill="${TEAL_L}" stroke="${TEAL}"/>`
    + `<rect x="${zx + 24}" y="${my - 16}" width="80" height="16" fill="${RESIST}" stroke="${AMBER}"/><rect x="${zx + 152}" y="${my - 16}" width="80" height="16" fill="${RESIST}" stroke="${AMBER}"/>`
    + [116, 128, 140].map(dx => arrow(zx + dx, my - 40, zx + dx, my + 50, PINK, 1.4) + ion(zx + dx, my - 44)).join('')
    // 原子團集中在溝槽底部，避免讀成側壁也被橫向蝕刻（審查意見）
    + [[110, my + 50], [146, my + 46], [128, my + 52], [118, my + 44], [138, my + 50]].map(([dx, y]) => radical(zx + dx, y)).join('');
  const ionsDir = para(zx + 16, my - 56, L('ionsDirection'), 88, 10.5, PINK, 'start', 600);
  const react = para(zx + 129, my + 100, L('radicalsReact'), 230, 10.5, TEAL, 'middle', 600);
  svg += ionsDir.svg + react.svg + lead(zx + 128, my + 58, zx + 128, my + 88);
  // 放大框的高度包住底下的說明，框線不穿過文字（審查意見）
  const boxBottom = my + 100 + react.height;
  svg = svg.replace(`width="258" height="196"`, `width="258" height="${boxBottom - (top - 30)}"`);
  return { svg, height: Math.ceil(Math.max(ly, boxBottom + 4, top + 166) + 6) };
}

// ch06 蝕刻要看哪些指標：一個蝕刻到停止層的溝槽標出指標；CD 變化畫成同一個特徵的光阻開口寬與蝕刻後溝槽寬；
// 均勻度的小圖是蝕刻中途、還沒到停止層的兩個溝槽，深度不同（技術審查修正）
function etchMetrics(spec, en, kit) {
  const { L, t, para, dim, lead, mark, legend } = tools(spec, en, kit);
  let svg = `<rect x="30" y="170" width="360" height="20" fill="${SI}" stroke="${INK_2}"/><rect x="30" y="160" width="360" height="10" fill="${BLUE_L}" stroke="${BLUE}"/>`
    + `<path d="M30 100 H180 L192 160 H228 L240 100 H390 V160 H30 Z" fill="${TEAL_L}" stroke="${TEAL}"/>`
    + `<rect x="30" y="84" width="150" height="16" fill="${RESIST}" stroke="${AMBER}"/><rect x="240" y="84" width="150" height="16" fill="${RESIST}" stroke="${AMBER}"/>`
    // 光阻也被吃掉一些：虛線是蝕刻前的光阻厚度；停止層在溝底被吃掉一點（審查意見：原本像選擇比無限大）
    + `<rect x="30" y="76" width="150" height="8" fill="none" stroke="${AMBER}" stroke-dasharray="3 2"/><rect x="240" y="76" width="150" height="8" fill="none" stroke="${AMBER}" stroke-dasharray="3 2"/>`
    + `<path d="M192 160 V162.5 H228 V160" fill="#ffffff" stroke="${BLUE}"/>`
    // 輪廓：右壁虛線往外凸、左壁虛線往內縮
    + `<path d="M240 100 Q256 130 228 160" fill="none" stroke="${RED}" stroke-dasharray="3 2"/><path d="M180 100 Q202 128 192 160" fill="none" stroke="${RED}" stroke-dasharray="3 2"/>`;
  // 蝕刻率：溝槽深度
  svg += dim(166, 100, 166, 160, INK) + mark(150, 128, 'A');
  // CD 變化：微影後的光阻開口寬、蝕刻後的溝槽底寬；「蝕刻後」放在溝底右側，英文才不會壓到側壁（審查意見）
  svg += lead(180, 76, 180, 64) + lead(240, 76, 240, 64) + dim(180, 70, 240, 70, INK) + t(210, 62, L('afterLitho'), 10, INK_2)
    + dim(192, 140, 228, 140, RED) + t(252, 158, L('afterEtch'), 9.5, RED, 'start', 600) + mark(282, 66, 'E');
  // 選擇比：對光阻的選擇比與對下層材料的選擇比是兩個不同的數字
  const selResist = para(30, 50, L('selResist'), 140, 10, AMBER, 'start', 600);
  const target = para(342, 132, L('targetMat'), 84, 10.5, TEAL_D, 'middle', 600);
  svg += selResist.svg + target.svg + mark(292, 128, 'C') + `<circle cx="110" cy="165" r="2" fill="${BLUE}"/>` + lead(110, 166, 110, 198)
    + para(110, 212, `${L('notWanted')}${en ? ': ' : '：'}${L('selUnder')}`, 220, 10.5, BLUE, 'middle', 600).svg;
  svg += mark(258, 124, 'D');
  // 均勻度：晶圓中心與邊緣，蝕刻中途的深度不同
  const bx = 430;
  svg += `<rect x="${bx}" y="40" width="194" height="150" rx="8" fill="#ffffff" stroke="${LINE}"/>` + mark(bx + 2, 42, 'B')
    + waferTop(bx + 46, 112, 30, '#ffffff', INK_2) + `<circle cx="${bx + 46}" cy="112" r="3.5" fill="${TEAL}"/><circle cx="${bx + 68}" cy="96" r="3.5" fill="${TEAL}"/>`;
  const trench = (x, depth) => `<path d="M${x} 90 H${x + 14} V${90 + depth} H${x + 26} V90 H${x + 40} V146 H${x} Z" fill="${TEAL_L}" stroke="${TEAL}"/><rect x="${x}" y="146" width="40" height="8" fill="${BLUE_L}" stroke="${BLUE}"/><rect x="${x}" y="154" width="40" height="10" fill="${SI}" stroke="${INK_2}"/>`;
  svg += trench(bx + 96, 40) + trench(bx + 146, 24) + lead(bx + 50, 112, bx + 96, 124) + lead(bx + 72, 96, bx + 146, 104);
  return { svg: svg + legend([['A', 'rate'], ['B', 'uniformity'], ['C', 'selectivity'], ['D', 'profile'], ['E', 'cd']], 250), height: 262 };
}

// ch06 怎麼知道什麼時候該停：取代 A–E 流程方框，舊方框的八句全部保留。上排是同一個開口的三個時間點：
// A 蝕刻中；B 挖穿目標材料、碰到下一層，電漿光暈換色，一處還留著薄薄的殘留；C 過度蝕刻後清乾淨，下一層只被碰到一點。
// 右上是腔壁上的小窗與偵測器；下排是偵測器讀到的光強度：平段 → 斜坡 → 新的平段，終點偵測標在斜坡結束處，之後的陰影是過度蝕刻。
// 技術審查：不寫監測的是哪一種物種，曲線只畫成一種情形；挖太多的後果另畫一個下一層明顯凹陷的小剖面
function endpointTrace(spec, en, kit) {
  const { L, t, para, arrow, lead, mark } = tools(spec, en, kit);
  const w = 140, xs = [16, 170, 324], gy = 20, gh = 34, rt = 64, tm = rt + 10, nl = tm + 36, sb = nl + 14, o = 16;
  let svg = '';
  const bottoms = [];
  xs.forEach((x, i) => {
    const cx = x + w / 2, depth = i ? 36 : 18;
    svg += card(x, 12, w, sb + 18 - 12, '#ffffff', LINE)
      + `<rect x="${x + 8}" y="${gy}" width="${w - 16}" height="${gh}" rx="14" fill="${i ? BLUE_XL : PLASMA}" stroke="${i ? BLUE : VIOLET}" stroke-opacity=".45"/>`
      + `<rect x="${x + 6}" y="${tm}" width="${w - 12}" height="36" fill="${TEAL_L}" stroke="${TEAL}"/>`
      + `<rect x="${cx - o}" y="${tm - 0.5}" width="${2 * o}" height="${depth + 0.5}" fill="#ffffff"/>`
      + `<path d="${i ? `M${cx - o} ${tm} V${nl} M${cx + o} ${nl} V${tm}` : `M${cx - o} ${tm} V${tm + depth} H${cx + o} V${tm}`}" fill="none" stroke="${TEAL}"/>`
      + `<rect x="${x + 6}" y="${nl}" width="${w - 12}" height="14" fill="${BLUE_L}" stroke="${BLUE}"/><rect x="${x + 6}" y="${sb}" width="${w - 12}" height="10" fill="${SI}" stroke="${INK_2}"/>`
      + `<rect x="${x + 6}" y="${rt}" width="${cx - o - x - 6}" height="10" fill="${RESIST}" stroke="${AMBER}"/><rect x="${cx + o}" y="${rt}" width="${x + w - 6 - cx - o}" height="10" fill="${RESIST}" stroke="${AMBER}"/>`;
    // B：右半邊孔底還留著一層薄薄的目標材料；C：下一層只被碰到一點
    if (i === 1) svg += `<rect x="${cx + 1}" y="${nl - 3}" width="${o - 1}" height="3" fill="${TEAL_L}" stroke="${TEAL}" stroke-width=".8"/>`;
    if (i === 2) svg += `<rect x="${cx - o + 0.5}" y="${nl - 0.6}" width="${2 * o - 1}" height="3.1" fill="#ffffff"/><path d="M${cx - o} ${nl} V${nl + 2.5} H${cx + o} V${nl}" fill="none" stroke="${BLUE}"/>`;
    const stopY = i ? nl - 1 : tm + depth - 1;
    svg += [-8, 0, 8].map(d => thinArrow(cx + d, gy + gh + 3, cx + d, i === 1 && d > 0 ? nl - 4 : stopY, VIOLET)).join('') + mark(x + 2, 14, 'ABC'[i]);
    if (i === 0) svg += t(cx, gy + 21, L('plasma'), 10.5, VIOLET, 'middle', 700) + t(cx, tm + 30, L('target'), 9.5, TEAL_D, 'middle', 700) + t(cx, nl + 10.5, L('nextLayer'), 9, BLUE, 'middle', 700);
    if (i === 1) {
      const p = para(0, 0, L('chem'), w - 28, 10, BLUE, 'middle', 700);
      svg += para(cx, midY(gy + gh / 2, p.height, 10), L('chem'), w - 28, 10, BLUE, 'middle', 700).svg
        + lead(cx + o - 3, nl - 2, cx + o + 6, nl - 9) + t(cx + o + 8, nl - 8, L('residue'), 9.5, RED, 'start', 700);
    }
    if (i) {
      const a = para(cx, 158, L(i === 1 ? 'etchA' : 'oe'), w, 11, i === 1 ? INK : AMBER, 'middle', 700), b = para(cx, 158 + a.height + 1, L(i === 1 ? 'next' : 'clear'), w, 10.5, INK_2);
      svg += a.svg + b.svg;
      bottoms.push(158 + a.height + 1 + b.height);
    }
  });
  // 右上：腔壁上的小窗與偵測器，電漿的光穿過小窗
  svg += `<rect x="482" y="14" width="8" height="60" fill="#cbd5e1" stroke="${INK_2}"/><rect x="482" y="30" width="8" height="28" fill="${BLUE_XL}" stroke="${BLUE}"/>`
    + `<rect x="496" y="28" width="44" height="32" rx="4" fill="${INK_2}"/><ellipse cx="496" cy="44" rx="4" ry="10" fill="${BLUE_L}" stroke="${BLUE}"/><path d="M540 44 H556" stroke="${INK_2}" stroke-width="1.6"/>`
    + thinArrow(458, 30, 480, 38, BLUE, 1.2) + thinArrow(458, 44, 480, 48, BLUE, 1.2);
  const l1 = para(552, 92, L('light'), 140, 11, INK, 'middle', 700), l2 = para(552, 92 + l1.height, L('colorInt'), 140, 10.5, BLUE, 'middle', 600);
  const l3 = para(552, 92 + l1.height + l2.height + 6, L('watch'), 140, 10.5, INK_2);
  svg += l1.svg + l2.svg + l3.svg;
  bottoms.push(92 + l1.height + l2.height + 6 + l3.height);
  // 下排：偵測器讀到的光強度（橫軸是時間，只畫箭頭）
  const C0 = Math.max(...bottoms) + 12, ax = 64, ay = C0 + 116, hi = C0 + 36, lo = C0 + 74, sx = 250, xe = 300, oe = 362;
  svg += card(16, C0, 608, 128, LIGHT, LINE)
    + `<rect x="${xe}" y="${C0 + 12}" width="${oe - xe}" height="${ay - C0 - 12}" fill="${AMBER_XL}"/>`
    + arrow(ax, ay, ax, C0 + 12, INK_2, 1.1) + arrow(ax, ay, 474, ay, INK_2, 1.1)
    + `<rect x="${ax + 10}" y="${C0 + 13}" width="16" height="11" rx="2" fill="${INK_2}"/><ellipse cx="${ax + 10}" cy="${C0 + 18.5}" rx="2" ry="4" fill="${BLUE_L}" stroke="${BLUE}" stroke-width=".8"/>` + t(ax + 32, C0 + 22, L('intensity'), 10, MUTED, 'start', 600)
    + `<path d="M${xe} ${C0 + 12} V${ay}" stroke="${TEAL}" stroke-dasharray="4 3"/>`
    + `<path d="M${ax + 2} ${hi} H${sx} C${sx + 26} ${hi}, ${xe - 26} ${lo}, ${xe} ${lo} H466" fill="none" stroke="${TEAL}" stroke-width="2"/>`
    + t(xe - 6, C0 + 26, L('ep'), 11.5, TEAL, 'end', 800) + t((xe + oe) / 2, C0 + 56, L('oe'), 10.5, AMBER, 'middle', 700)
    + mark(150, hi, 'A') + mark(sx + 25, (hi + lo) / 2, 'B') + mark(331, lo, 'C');
  // 停得太早或挖得太久：紅色箭頭沿時間方向
  svg += arrow(xe - 4, C0 + 100, 110, C0 + 100, RED, 1.3) + para(200, C0 + 92, L('under'), 230, 10.5, RED, 'middle', 600).svg
    + arrow(oe + 4, C0 + 100, 484, C0 + 100, RED, 1.3);
  // 右：挖太多，下一層明顯凹陷
  const mx = 498, mc = mx + 54;
  svg += `<rect x="${mx}" y="${C0 + 16}" width="108" height="22" fill="${TEAL_L}" stroke="${TEAL}"/><rect x="${mc - 14}" y="${C0 + 15.5}" width="28" height="22.5" fill="#ffffff"/>`
    + `<rect x="${mx}" y="${C0 + 9}" width="${54 - 14}" height="7" fill="${RESIST}" stroke="${AMBER}"/><rect x="${mc + 14}" y="${C0 + 9}" width="${54 - 14}" height="7" fill="${RESIST}" stroke="${AMBER}"/>`
    + `<rect x="${mx}" y="${C0 + 38}" width="108" height="12" fill="${BLUE_L}" stroke="${BLUE}"/><rect x="${mx}" y="${C0 + 50}" width="108" height="8" fill="${SI}" stroke="${INK_2}"/>`
    + `<rect x="${mc - 13.5}" y="${C0 + 37.4}" width="27" height="8.6" fill="#ffffff"/><path d="M${mc - 14} ${C0 + 16} V${C0 + 38} M${mc + 14} ${C0 + 38} V${C0 + 16}" stroke="${TEAL}"/><path d="M${mc - 14} ${C0 + 38} V${C0 + 46} H${mc + 14} V${C0 + 38}" fill="none" stroke="${RED}" stroke-width="1.4"/>`
    + para(mc, C0 + 88, L('damage'), 120, 10.5, RED, 'middle', 600).svg;
  return { svg, height: C0 + 128 + 8 };
}

// ch06 越挖越深：取代分支方框（根、根的說明與三個分支照搬）。同一塊材料上三個深孔，深寬比約十五比一：
// A 帶小角度的離子斜的停在上段側壁、只有接近垂直的到得了孔底，等時間刻線越往下越密；B 下段變彎、扭曲（標寬與深的記號，不寫數字）；
// C 中段被挖得比較寬、孔底收窄
function harHoles(spec, en, kit) {
  const { L, para, arrow, dim, lead } = tools(spec, en, kit);
  const head = para(320, 24, L('deeper'), 400, 13, INK, 'middle', 800);
  const T = 24 + head.height + 46, D = 210, hw = 14, hx = [70, 270, 470], n = 42;
  let svg = head.svg + `<rect x="16" y="${T}" width="608" height="${D + 24}" fill="#dbe4ee" stroke="${INK_2}"/>`;
  const walls = (fn) => { const l = [], r = []; for (let k = 0; k <= n; k++) { const f = k / n, [c, half] = fn(f); l.push([c - half, T + f * D]); r.push([c + half, T + f * D]); } return [l, r]; };
  // A：直孔
  svg += holeShape(...walls(() => [hx[0] + hw / 2, hw / 2]));
  // B：下段左右彎
  svg += holeShape(...walls(f => [hx[1] + hw / 2 + (f < 0.5 ? 0 : 8 * Math.sin((f - 0.5) * Math.PI / 0.3)), hw / 2]));
  // C：中段鼓出、孔底收窄
  svg += holeShape(...walls(f => [hx[2] + hw / 2, (hw / 2 + 7 * Math.exp(-(((f - 0.38) / 0.13) ** 2))) * (f > 0.72 ? 1 - 0.45 * (f - 0.72) / 0.28 : 1)]));
  // 頂部遮罩
  svg += [[16, hx[0]], [hx[0] + hw, hx[1]], [hx[1] + hw, hx[2]], [hx[2] + hw, 624]].map(([a, b]) => `<rect x="${a}" y="${T - 9}" width="${b - a}" height="9" fill="${METAL_GATE}"/>`).join('');
  // A：離子從上方來，帶小角度的斜的打到上段側壁就停，只有接近垂直的到得了孔底
  const cx = hx[0] + hw / 2, m = T - 9;
  for (const [xe, deg] of [[-3, 7], [3, -7], [-1, 4], [2, -3], [0, 0], [-10, 8], [10, -8]]) {
    const a = deg * Math.PI / 180, x0 = cx + xe, wall = deg > 0 ? cx + hw / 2 : cx - hw / 2;
    const yEnd = Math.abs(xe) > hw / 2 ? m - 1 : deg ? Math.min(T + D - 3, m + (wall - x0) / Math.tan(a)) : T + D - 3;
    const xEnd = x0 + Math.tan(a) * (yEnd - m);
    svg += thinArrow(x0 - Math.tan(a) * 34, m - 34, xEnd, yEnd, VIOLET, 1)
      // 打到側壁的落點畫一個小點，看得出停在上段
      + (deg && Math.abs(xe) <= hw / 2 ? `<circle cx="${xEnd.toFixed(1)}" cy="${yEnd.toFixed(1)}" r="2.2" fill="${VIOLET}"/>` : '');
  }
  // 等時間刻線：深度和時間的平方根成正比，越往下越密；說明前放時鐘小圖示，表示每格時間相同（G2 審查修正）
  svg += Array.from({ length: 9 }, (_, k) => { const y = T + D * Math.sqrt((k + 1) / 9); return `<path d="M${hx[0] + hw + 3} ${y.toFixed(1)} h7" stroke="${RED}" stroke-width="1.3"/>`; }).join('');
  svg += lead(cx + hw / 2, T + 72, hx[0] + hw + 16, T + 60) + para(hx[0] + hw + 18, T + 56, L('ions'), 150, 10.5, VIOLET, 'start', 700).svg
    + kit.iconAt('clock', hx[0] + hw + 16, T + D - 51, 15, RED) + para(hx[0] + hw + 36, T + D - 40, L('slow'), 132, 11, RED, 'start', 700).svg;
  // B：寬與深的記號（不寫數字）
  const bx = hx[1];
  svg += `<path d="M${bx} ${T - 9} V${T - 24} M${bx + hw} ${T - 9} V${T - 24}" stroke="${MUTED}" stroke-dasharray="2 2"/>`
    + arrow(bx - 14, T - 19, bx, T - 19, INK, 1.1) + arrow(bx + hw + 14, T - 19, bx + hw, T - 19, INK, 1.1)
    + dim(bx - 20, T - 9, bx - 20, T + D, INK)
    + para(bx + hw + 16, T + 40, L('dozens'), 150, 10.5, INK, 'start', 700).svg
    + para(bx + hw + 24, T + D * 0.72, L('bend'), 140, 11, RED, 'start', 700).svg;
  svg += para(hx[2] + hw + 26, T + D * 0.36, L('wide'), 118, 11, RED, 'start', 700).svg;
  return { svg, height: T + D + 24 + 10 };
}

// ch06 常見異常：五張卡片，每張是一個蝕刻異常的小剖面、名稱與結果（可能原因留給下方表格）；版式沿用 ch05 的薄膜異常圖
function etchDefects(spec, en, kit) {
  const { L, t, para } = tools(spec, en, kit);
  const w = 115.2, gap = 8;
  // 共同的疊層：光阻（y+16）、目標材料（y+24 到 y+52）、下一層（到 y+64）、基板（到 y+74）
  const base = (x, y) => `<rect x="${x + 8}" y="${y + 24}" width="${w - 16}" height="28" fill="${TEAL_L}" stroke="${TEAL}"/><rect x="${x + 8}" y="${y + 16}" width="${w - 16}" height="8" fill="${RESIST}" stroke="${AMBER}"/>`;
  const under = (x, y) => `<rect x="${x + 8}" y="${y + 52}" width="${w - 16}" height="12" fill="${BLUE_L}" stroke="${BLUE}"/><rect x="${x + 8}" y="${y + 64}" width="${w - 16}" height="10" fill="${SI}" stroke="${INK_2}"/>`;
  const trench = (x0, wd, y, bot) => `<rect x="${x0}" y="${y + 15.5}" width="${wd}" height="${bot - y - 15.5}" fill="#ffffff"/><path d="M${x0} ${y + 24} V${bot} H${x0 + wd} V${y + 24}" fill="none" stroke="${TEAL}"/>`;
  const through = (x0, wd, y) => `<rect x="${x0}" y="${y + 15.5}" width="${wd}" height="${36.5}" fill="#ffffff"/><path d="M${x0} ${y + 24} V${y + 52} M${x0 + wd} ${y + 52} V${y + 24}" fill="none" stroke="${TEAL}"/>`;
  const art = [
    // 蝕刻不足：沒挖到底，孔底留著目標材料（紅虛線框）
    (x, y, c) => base(x, y) + trench(c - 13, 26, y, y + 42) + under(x, y) + `<rect x="${c - 13}" y="${y + 42}" width="26" height="10" fill="none" stroke="${RED}" stroke-dasharray="3 2" stroke-width="1.2"/>`,
    // 過度蝕刻：挖穿目標材料，又往下一層挖進去（紅線）
    (x, y, c) => base(x, y) + through(c - 13, 26, y) + under(x, y) + `<rect x="${c - 12.5}" y="${y + 51.4}" width="25" height="7.6" fill="#ffffff"/><path d="M${c - 13} ${y + 52} V${y + 59} H${c + 13} V${y + 52}" fill="none" stroke="${RED}" stroke-width="1.4"/>`,
    // CD 偏移：光阻被吃得變窄變圓，蝕刻出的線也變窄；虛線是原本的寬度
    (x, y, c) => under(x, y) + `<rect x="${c - 11}" y="${y + 24}" width="22" height="28" fill="${TEAL_L}" stroke="${TEAL}"/><path d="M${c - 11} ${y + 24} V${y + 20} Q${c - 11} ${y + 16} ${c - 7} ${y + 16} H${c + 7} Q${c + 11} ${y + 16} ${c + 11} ${y + 20} V${y + 24} Z" fill="${RESIST}" stroke="${AMBER}"/>`
      + `<rect x="${c - 18}" y="${y + 12}" width="36" height="40" fill="none" stroke="${INK_2}" stroke-dasharray="3 2"/>`,
    // 微粒：掉進開口的微粒擋住蝕刻，底下留著一塊材料
    (x, y, c) => base(x, y) + through(c - 13, 26, y) + under(x, y) + `<rect x="${c - 6}" y="${y + 40}" width="12" height="12" fill="${TEAL_L}" stroke="${TEAL}"/><circle cx="${c}" cy="${y + 34}" r="6" fill="${RED}"/>`,
    // 負載效應：圖形密的地方挖得淺，疏的地方挖得深
    (x, y, c) => base(x, y) + [x + 14, x + 28, x + 42].map(a => trench(a, 8, y, y + 36)).join('') + trench(x + 80, 8, y, y + 48) + under(x, y)
      + t(x + 32, y + 10, L('dense'), 10.5, INK_2, 'middle', 700) + t(x + 84, y + 10, L('sparse'), 10.5, INK_2, 'middle', 700)
  ];
  const cards = [['under', 'underR'], ['over', 'overR'], ['cd', 'cdR'], ['particle', 'particleR'], ['loading', 'loadingR']];
  const texts = cards.map(([a, b]) => [para(0, 0, L(a), w - 14, 11, INK, 'middle', 700), para(0, 0, L(b), w - 14, 10)]);
  const head = Math.max(...texts.map(([a]) => a.height)), cardH = 88 + head + Math.max(...texts.map(([, b]) => b.height)) + 6;
  let svg = '';
  cards.forEach(([a, b], i) => {
    const x = 16 + i * (w + gap);
    svg += card(x, 12, w, cardH, '#ffffff', LINE) + art[i](x, 16, x + w / 2) + para(x + w / 2, 100, L(a), w - 14, 11, INK, 'middle', 700).svg + para(x + w / 2, 100 + head + 2, L(b), w - 14, 10, RED).svg;
  });
  return { svg, height: 12 + cardH + 8 };
}

// ch06 電漿蝕刻條例總覽：上半照搬四類條例（名稱、應用與原本的圖示），波希法那張以琥珀色標出並拉虛線到下半；
// 下半是波希法的三步循環 A 等向性蝕刻 → B 沉積側壁保護膜 → C 底部離子破膜往下挖，再回到 A；右邊是多次循環後的直孔，
// 側壁留下一串向矽內凹的小弧（微扇形波紋）。技術審查修正：去掉 ①②③，不放產品名，A 的碗形略為側蝕到遮罩底下
function boschClauses(spec, en, kit) {
  const { L, t, para, lines, breakAt, arrow, lead, mark, icon } = tools(spec, en, kit);
  const rp = para(0, 0, L('root'), 250, 12, INK, 'middle', 800), rh = rp.height + 16;
  // 中文第一張的應用在「接觸孔」前斷行，英文 B 步驟在化學式之後斷行，不把詞或化學式拆開
  const leaf = (x, y, i) => breakAt(x, y, L(`l${i}`), i === 1 ? '接觸孔' : [], cw - 20, 10, INK_2, 'start');
  const stepText = (c, y, k) => {
    const s = L(k), cut = en && k === 'sB' ? s.indexOf(' polymer') : -1;
    return cut > 0 ? lines(c, y, [s.slice(0, cut), s.slice(cut + 1)], 10, INK, 'middle', 600) : para(c, y, s, pw + 22, 10, INK, 'middle', 600);
  };
  let svg = card(170, 12, 300, rh, TEAL_XL, TEAL, 6) + icon('etch', 180, 12 + rh / 2 - 9, 18, TEAL) + para(332, midY(12 + rh / 2, rp.height, 12), L('root'), 250, 12, INK, 'middle', 800).svg;
  const cw = 146, gap = 8, top = 12 + rh + 22, icons = ['plasma', 'snowflake', 'deep-hole', 'gaa'], pw = 112;
  const names = [1, 2, 3, 4].map(i => para(0, 0, L(`b${i}`), cw - 40, 11, INK, 'start', 700)), leaves = [1, 2, 3, 4].map(i => leaf(0, 0, i));
  const nh = Math.max(...names.map(p => p.height)), ch = 12 + Math.max(nh, 20) + 6 + Math.max(...leaves.map(p => p.height)) + 8;
  const xs = [0, 1, 2, 3].map(i => 16 + i * (cw + gap)), bosch = 2;
  const py = top + ch + 28;
  // 波希法那張卡往下拉兩條虛線到下半；虛線先畫，被卡片蓋住的部分不顯示
  svg += `<path d="M${xs[bosch] + 10} ${top + ch} L24 ${py} M${xs[bosch] + cw - 10} ${top + ch} L616 ${py}" fill="none" stroke="${AMBER}" stroke-dasharray="4 3"/>`;
  xs.forEach((x, i) => {
    const on = i === bosch;
    svg += `<path d="M320 ${12 + rh} V${top - 10} H${x + cw / 2} V${top}" fill="none" stroke="${TEAL}" stroke-width="1.3"/>`
      + card(x, top, cw, ch, on ? AMBER_XL : '#ffffff', on ? AMBER : LINE, 6) + icon(icons[i], x + 8, top + 9, 18, on ? AMBER : TEAL)
      + para(x + 32, top + 21, L(`b${i + 1}`), cw - 40, 11, on ? AMBER : INK, 'start', 700).svg
      + leaf(x + 10, top + 12 + Math.max(nh, 20) + 6 + 10, i + 1).svg;
  });
  // 下半：三步循環
  const y0 = py + 40, px = [36, 182, 328];
  const bowl = (c, d = 40) => `M${c - 17} ${y0 + 12} C${c - 17} ${y0 + d}, ${c + 17} ${y0 + d}, ${c + 17} ${y0 + 12}`;
  const film = (c, part) => {
    const all = part === 'all';
    const left = `M${all ? `${c - 54} ${y0 + 3.2} H${c - 12.6}` : `${c - 12.6} ${y0 + 4}`} V${y0 + 12.6} H${c - 15.8} C${c - 15.8} ${y0 + 24}, ${c - 13} ${y0 + 31}, ${c - 7} ${y0 + 33.5}`;
    const right = `M${all ? `${c + 54} ${y0 + 3.2} H${c + 12.6}` : `${c + 12.6} ${y0 + 4}`} V${y0 + 12.6} H${c + 15.8} C${c + 15.8} ${y0 + 24}, ${c + 13} ${y0 + 31}, ${c + 7} ${y0 + 33.5}`;
    return `<path d="${left} ${part === 'all' ? `Q${c} ${y0 + 36.5} ${c + 7} ${y0 + 33.5}` : ''} ${right}" fill="none" stroke="${VIOLET}" stroke-width="2.2"/>`;
  };
  let band = '';
  px.forEach((x, i) => {
    const c = x + pw / 2;
    band += `<rect x="${x}" y="${y0 + 12}" width="${pw}" height="50" fill="${SI}" stroke="${INK_2}"/>`
      + `<path d="${bowl(c)} V${y0 + 10.5} H${c - 17} Z" fill="#ffffff"/><path d="${bowl(c)}" fill="none" stroke="${INK_2}"/>`;
    if (i === 2) band += `<path d="M${c - 8} ${y0 + 32} Q${c} ${y0 + 46} ${c + 8} ${y0 + 32} Z" fill="#ffffff" stroke="${INK_2}"/><rect x="${c - 7}" y="${y0 + 30}" width="14" height="4" fill="#ffffff"/>`;
    band += `<rect x="${x}" y="${y0 + 4}" width="${pw / 2 - 12}" height="8" fill="#94a3b8" stroke="${INK_2}"/><rect x="${c + 12}" y="${y0 + 4}" width="${pw / 2 - 12}" height="8" fill="#94a3b8" stroke="${INK_2}"/>`;
    if (i === 0) band += [[c - 6, y0 + 22], [c + 7, y0 + 18], [c, y0 + 28], [c - 11, y0 + 15], [c + 12, y0 + 26], [c - 3, y0 - 4], [c + 9, y0 - 8]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="2.4" fill="${TEAL_L}" stroke="${TEAL}"/>`).join('');
    if (i === 1) band += film(c, 'all');
    if (i === 2) band += film(c, 'side') + [-4, 4].map(d => thinArrow(c + d, y0 - 16, c + d, y0 + 40, VIOLET, 1.2)).join('');
    band += mark(x + 2, y0 + 2, 'ABC'[i]) + stepText(c, y0 + 78, ['sA', 'sB', 'sC'][i]).svg;
    if (i < 2) band += arrow(x + pw + 4, y0 + 38, px[i + 1] - 4, y0 + 38, AMBER, 1.6);
  });
  const textH = Math.max(...['sA', 'sB', 'sC'].map(k => stepText(0, 0, k).height));
  const ly = y0 + 78 + textH + 6, ca = px[0] + pw / 2, cc = px[2] + pw / 2;
  band += `<path d="M${cc} ${ly} V${ly + 12} H${ca} V${ly + 4}" fill="none" stroke="${AMBER}" stroke-width="1.6"/>` + arrow(ca, ly + 6, ca, ly - 1, AMBER, 1.6)
    + `<rect x="${(ca + cc) / 2 - 46}" y="${ly + 4}" width="92" height="16" fill="#ffffff"/>` + t((ca + cc) / 2, ly + 16, L('step'), 11, AMBER, 'middle', 800);
  // 右：多次循環後的直孔，側壁一串向矽內凹的小弧
  const hc = 548, half = 11, s = 15, nS = 6, hy = y0 + 12, hb = hy + s * nS;
  let lw = `M${hc - half} ${hy}`, rw = `M${hc + half} ${hb}`;
  for (let k = 0; k < nS; k++) lw += ` Q${hc - half - 6} ${hy + k * s + s / 2} ${hc - half} ${hy + (k + 1) * s}`;
  for (let k = nS - 1; k >= 0; k--) rw += ` Q${hc + half + 6} ${hy + k * s + s / 2} ${hc + half} ${hy + k * s}`;
  band += `<rect x="${hc - 56}" y="${hy}" width="112" height="${s * nS + 18}" fill="${SI}" stroke="${INK_2}"/>`
    + `<path d="${lw} C${hc - half} ${hb + 12}, ${hc + half} ${hb + 12}, ${hc + half} ${hb} ${rw.replace(/^M[^Q]+/, '')} Z" fill="#ffffff"/>`
    + `<path d="${lw}" fill="none" stroke="${VIOLET}" stroke-width="1.6"/><path d="${rw}" fill="none" stroke="${VIOLET}" stroke-width="1.6"/><path d="M${hc - half} ${hb} C${hc - half} ${hb + 12}, ${hc + half} ${hb + 12}, ${hc + half} ${hb}" fill="none" stroke="${INK_2}"/><rect x="${hc - half + 0.8}" y="${hy - 1.5}" width="${2 * half - 1.6}" height="3" fill="#ffffff"/>`
    + `<rect x="${hc - 56}" y="${hy - 8}" width="${56 - half}" height="8" fill="#94a3b8" stroke="${INK_2}"/><rect x="${hc + half}" y="${hy - 8}" width="${56 - half}" height="8" fill="#94a3b8" stroke="${INK_2}"/>`;
  const sc = para(hc, hb + 40, L('scallop'), 150, 11, VIOLET, 'middle', 700), lim = para(hc, hb + 40 + sc.height, `${L('lt50')}${en ? ' ' : '，'}${L('why50')}`, 150, 10, INK_2);
  band += lead(hc - half - 5, hb - s * 1.5, hc - 30, hb + 27) + sc.svg + lim.svg;
  const bottom = Math.max(ly + 24, hb + 40 + sc.height + lim.height);
  svg += card(16, py, 608, bottom - py + 4, '#ffffff', AMBER) + t(32, py + 22, L('fast'), 12, AMBER, 'start', 800) + band;
  return { svg, height: bottom + 12 };
}

// ch06 定量物理定律：上半照搬三條定律與對策（樹狀三列），第三列原子層蝕刻以琥珀色標出並拉虛線到下半；
// 下半三格原子剖面，虛線是原本的表面：A 只通改質氣體，最上一排被改質、沒有原子離開；B 只用低能離子轟擊，也沒有原子離開；
// A、B 共用括號「均不蝕刻」；C 兩步交替，最上一排被剝掉。技術審查：不畫協同度百分比；Ar⁺ 待 Sam 決定，先只畫帶正電的離子符號
function etchLaws(spec, en, kit) {
  const { L, t, para, arrow, dim, lead } = tools(spec, en, kit);
  const tree = treeRow(L, para, arrow, 12, 'root', [['b1', 'l1'], ['b2', 'l2'], ['b3', 'l3']], 2);
  const py = tree.bottom + 26, pw = 184, xs = [26, 228, 430], ly = py + 66, sp = 15, r = 6;
  let svg = tree.zoom(py) + tree.svg;
  let band = '';
  const atom = (x, y, mod) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${SI}" stroke="${INK_2}"/>` + (mod ? `<circle cx="${x + 4.5}" cy="${y - 4.5}" r="2.6" fill="${TEAL_L}" stroke="${TEAL}"/>` : '');
  xs.forEach((x, i) => {
    const lx = x + pw / 2 - 3.5 * sp;
    band += `<path d="M${x + 14} ${ly - r - 3} H${x + pw - 14}" stroke="${INK_2}" stroke-dasharray="4 3"/>`;
    for (let row = 0; row < 4; row++) for (let col = 0; col < 8; col++) {
      if (i === 2 && row === 0) continue;
      band += atom(lx + col * sp, ly + row * sp, i === 0 && row === 0);
    }
    if (i === 0) band += [0, 1, 2, 3].map(k => `<circle cx="${lx + 10 + k * 30}" cy="${ly - 30 - (k % 2) * 6}" r="2.6" fill="${TEAL_L}" stroke="${TEAL}"/><circle cx="${lx + 15 + k * 30}" cy="${ly - 30 - (k % 2) * 6}" r="2.6" fill="${TEAL_L}" stroke="${TEAL}"/>`).join('');
    if (i === 1) band += [0, 1, 2].map(k => ionGlyph(lx + 18 + k * 42, ly - 36) + thinArrow(lx + 18 + k * 42, ly - 30, lx + 18 + k * 42, ly - r - 5, PINK, 1.1)).join('');
    if (i === 2) band += [[lx + 20, ly - 26], [lx + 62, ly - 34], [lx + 100, ly - 24]].map(([a, b]) => atom(a, b, true) + thinArrow(a, b - 8, a, b - 18, INK_2, 1)).join('')
      + dim(lx + 7 * sp + 14, ly - r - 3, lx + 7 * sp + 14, ly + sp - r - 1, RED);
  });
  const ty = ly + 3 * sp + 26;
  band += para(xs[0] + pw / 2, ty, L('modA'), pw - 10, 10.5, INK, 'middle', 600).svg;
  // B 的說明：文字、離子符號、文字（離子符號代替待決的 Ar⁺）
  // 兩段文字分別靠齊離子符號的左右兩側，間距固定，不受字寬估算誤差影響
  const s1 = L('ionB1'), s2 = L('ionB2'), gx = xs[1] + pw / 2 + (textW(s1, 10.5) - textW(s2, 10.5)) / 2 * (en ? 0.85 : 1);
  band += t(gx - 8, ty, s1, 10.5, INK, 'end', 600) + ionGlyph(gx, ty - 4, 4.5) + t(gx + 8, ty, s2, 10.5, INK, 'start', 600);
  // 括號放在 A 的說明之下：英文 A 會斷成兩行，括號跟著往下，不貼在字上
  const by = ty + para(0, 0, L('modA'), pw - 10, 10.5).height + 3;
  band += `<path d="M${xs[0] + 20} ${by - 6} V${by} H${xs[1] + pw - 20} V${by - 6}" fill="none" stroke="${RED}" stroke-width="1.3"/>`
    + (en ? t((xs[0] + xs[1] + pw) / 2, by + 18, L('none'), 11, RED, 'middle', 800) : xmark((xs[0] + xs[1] + pw) / 2 - 40, by + 14, 4, RED) + t((xs[0] + xs[1] + pw) / 2 - 30, by + 18, L('none'), 11, RED, 'start', 800));
  const alt = para(xs[2] + pw / 2, ty, L('alt'), pw - 10, 11, TEAL, 'middle', 800), per = para(xs[2] + pw / 2, ty + alt.height, L('perCycle'), pw - 10, 10.5, RED, 'middle', 700);
  band += alt.svg + per.svg;
  const bottom = Math.max(by + 24, ty + alt.height + per.height);
  svg += card(16, py, 608, bottom - py + 4, '#ffffff', AMBER) + band;
  return { svg, height: bottom + 12 };
}

// ch06 現場異常徵兆：取代三大異常分支方框，三欄各畫一個剖面；名稱與對策照搬方框。
// A 絕緣層底部充電：電子停在孔口光阻、孔底氧化層累積正電荷，離子在接近孔底時才被推向側邊，在導電層緊貼絕緣層處掏出水平凹槽；
// B 硬遮罩邊緣被削斜，離子小角度散射打到中上段側壁，鼓出成桶狀，孔底略偏（扭曲）；C 密集窄孔停在半途，孤立寬孔已打穿下層
function etchFailures(spec, en, kit) {
  const { L, t, para, lead } = tools(spec, en, kit);
  const cols = [['b1', 'l1'], ['b2', 'l2'], ['b3', 'l3']], bodyH = 200;
  const tree = lawColumns(L, para, 12, 'root', cols, bodyH, (i, x, y, cw) => {
    let out = '';
    if (i === 0) {
      const sx = x + 10, sw = 112, cx = sx + sw / 2, o = 11;
      out += `<rect x="${sx}" y="${y + 50}" width="${sw}" height="70" fill="${SI}" stroke="${INK_2}"/><rect x="${sx}" y="${y + 120}" width="${sw}" height="22" fill="${AMBER_XL}" stroke="${AMBER}"/>`
        + `<rect x="${cx - o}" y="${y + 48.5}" width="${2 * o}" height="71.5" fill="#ffffff"/><rect x="${cx + o - 0.5}" y="${y + 112}" width="10" height="8" fill="#ffffff"/>`
        + `<path d="M${cx - o} ${y + 50} V${y + 120} M${cx + o} ${y + 50} V${y + 112} H${cx + o + 9.5} V${y + 120}" fill="none" stroke="${INK_2}"/><path d="M${cx + o} ${y + 112} H${cx + o + 9.5} V${y + 120}" fill="none" stroke="${RED}" stroke-width="1.4"/>`
        + `<rect x="${sx}" y="${y + 34}" width="${cx - o - sx}" height="16" fill="${RESIST}" stroke="${AMBER}"/><rect x="${cx + o}" y="${y + 34}" width="${sx + sw - cx - o}" height="16" fill="${RESIST}" stroke="${AMBER}"/>`
        + [[cx - o - 3, y + 38], [cx - o - 3, y + 46], [cx + o + 3, y + 36], [cx + o + 3, y + 44]].map(([a, b]) => elecGlyph(a, b)).join('')
        + [cx - 6, cx + 2].map(a => ionGlyph(a, y + 116, 3.6)).join('')
        + `<path d="M${cx - 2} ${y + 14} V${y + 94} Q${cx - 2} ${y + 108} ${cx + 6} ${y + 112}" fill="none" stroke="${PINK}" stroke-width="1.3"/>` + thinArrow(cx + 4, y + 111, cx + o + 6, y + 115, PINK, 1.3)
        + t(sx + 2, y + 30, L('resist'), 9, AMBER, 'start', 700) + para(sx + 25, y + 80, L('cond'), 44, 9.5, INK, 'middle', 700).svg
        + t(cx, y + 135, L('oxide'), 9.5, AMBER, 'middle', 700)
        + lead(cx + o + 5, y + 40, x + 134, y + 34) + t(x + 136, y + 37, L('elec'), 9.5, BLUE, 'start', 700)
        + lead(cx + o + 9, y + 113, x + 134, y + 82) + para(x + 136, y + 84, L('notch'), 56, 9.5, RED, 'start', 700).svg
        + lead(cx + 4, y + 119, x + 134, y + 128) + para(x + 136, y + 128, L('plus'), 56, 9.5, PINK, 'start', 700).svg;
      return out;
    }
    if (i === 1) {
      const cx = x + 58, top = y + 56, D = 124, n = 31, l = [], r = [];
      for (let k = 0; k <= n; k++) {
        const f = k / n, half = 9 + 7 * Math.exp(-(((f - 0.32) / 0.15) ** 2)), off = f > 0.72 ? 7 * ((f - 0.72) / 0.28) ** 1.5 : 0;
        l.push([cx + off - half, top + f * D]); r.push([cx + off + half, top + f * D]);
      }
      out += `<rect x="${x + 8}" y="${top}" width="100" height="${D + 8}" fill="#dbe4ee" stroke="${INK_2}"/>` + holeShape(l, r)
        + `<path d="M${x + 8} ${top - 12} H${cx - 16} L${cx - 9} ${top} H${x + 8} Z M${x + 108} ${top - 12} H${cx + 16} L${cx + 9} ${top} H${x + 108} Z" fill="${METAL_GATE}"/>`
        + thinArrow(cx - 13, top - 30, cx - 13, top - 5, VIOLET, 1.1) + thinArrow(cx - 13, top - 5, cx + 15, top + 0.32 * D, VIOLET, 1.1)
        + thinArrow(cx + 13, top - 30, cx + 13, top - 5, VIOLET, 1.1) + thinArrow(cx + 13, top - 5, cx - 15, top + 0.32 * D, VIOLET, 1.1)
        + para(x + cw / 2, y + 14, L('facet'), cw - 16, 9.5, INK_2, 'middle', 600).svg
        + lead(cx + 17, top + 0.32 * D, x + 116, top + 0.32 * D - 4) + para(x + 118, top + 0.32 * D - 8, L('bow'), 72, 9.5, RED, 'start', 700).svg
        + lead(cx + 15, top + D - 4, x + 116, top + D - 10) + para(x + 118, top + D - 12, L('twist'), 72, 9.5, RED, 'start', 700).svg;
      return out;
    }
    // C：密集窄孔停在半途，孤立寬孔已打穿下層
    out += `<rect x="${x + 10}" y="${y + 44}" width="176" height="104" fill="#dbe4ee" stroke="${INK_2}"/><rect x="${x + 10}" y="${y + 148}" width="176" height="14" fill="${BLUE_L}" stroke="${BLUE}"/>`
      + [x + 26, x + 44, x + 62].map(a => `<rect x="${a}" y="${y + 43.5}" width="9" height="${48.5}" fill="#ffffff"/><path d="M${a} ${y + 44} V${y + 92} H${a + 9} V${y + 44}" fill="none" stroke="${INK_2}"/>`).join('')
      + `<rect x="${x + 128}" y="${y + 43.5}" width="30" height="104.5" fill="#ffffff"/><rect x="${x + 128.5}" y="${y + 147.4}" width="29" height="7.6" fill="#ffffff"/>`
      + `<path d="M${x + 128} ${y + 44} V${y + 148} M${x + 158} ${y + 148} V${y + 44}" fill="none" stroke="${INK_2}"/><path d="M${x + 128} ${y + 148} V${y + 155} H${x + 158} V${y + 148}" fill="none" stroke="${RED}" stroke-width="1.4"/>`
      + t(x + 48, y + 34, L('dense'), 10.5, INK, 'middle', 700) + t(x + 143, y + 34, L('iso'), 10.5, INK, 'middle', 700)
      + para(x + 48, y + 112, L('open'), 80, 9.5, RED, 'middle', 700).svg + para(x + 143, y + 176, L('punch'), 96, 9.5, RED, 'middle', 700).svg;
    return out;
  });
  return { svg: tree.svg, height: tree.bottom + 8 };
}

export const PICTORIALS = { etchTransfer, plasma, etchMetrics, endpointTrace, harHoles, etchDefects, boschClauses, etchLaws, etchFailures };
export { etchTransfer, plasma, etchMetrics, endpointTrace, harHoles, etchDefects, boschClauses, etchLaws, etchFailures };
