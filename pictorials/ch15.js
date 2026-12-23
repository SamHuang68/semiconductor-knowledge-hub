// ch15 的段落實物示意圖繪製函式（自 pictorials.js 依章拆出，函式內容未改）；共用配色與工具在 pictorials/shared.js。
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
  BLUE_XL,
  AMBER,
  AMBER_L,
  RED,
  SI,
  LIGHT,
  RESIST,
  tools,
  waferTop,
  AL,
  DIE_C,
  card,
  tick,
  fullDies,
  glyph,
  treeRow,
  BAD,
  BAD_S
} from './shared.js';


// ch15 量測與檢測不一樣：量測得到一組數字（數值格只畫灰條，不放示範數字），檢測得到標出缺陷位置的分佈圖
function metrologyVsInspection(spec, en, kit) {
  const { L, t, para, arrow, dim } = tools(spec, en, kit);
  const subL = para(168, 46, L('measures'), 280, 11, INK_2), subR = para(472, 46, L('searches'), 280, 11, INK_2);
  let svg = t(168, 26, L('metrology'), 14, INK, 'middle', 700) + t(472, 26, L('inspection'), 14, INK, 'middle', 700) + subL.svg + subR.svg;
  const y0 = 46 + Math.max(subL.height, subR.height) + 4;
  // 左：剖面上的膜厚與線寬；線寬標在線條中段
  const yf = y0 + 40, yb = yf + 18;
  svg += `<rect x="48" y="${yb}" width="240" height="24" fill="${SI}" stroke="${INK_2}"/><rect x="48" y="${yf}" width="240" height="18" fill="${TEAL_L}" stroke="${TEAL}"/><path d="M150 ${yf} L158 ${yf - 22} H190 L198 ${yf} Z" fill="${RESIST}" stroke="${AMBER}"/>`;
  svg += dim(70, yf, 70, yb) + t(78, yf + 13, L('thickness'), 11, INK, 'start', 600);
  svg += `<path d="M154 ${yf - 11} V${yf - 34} M194 ${yf - 11} V${yf - 34}" stroke="${MUTED}" stroke-dasharray="2 2"/>` + dim(154, yf - 30, 194, yf - 30) + t(174, yf - 36, L('lineWidth'), 11, INK, 'middle', 600);
  svg += arrow(168, y0 + 88, 168, y0 + 104);
  svg += `<rect x="78" y="${y0 + 108}" width="180" height="50" rx="4" fill="#ffffff" stroke="${INK_2}"/><path d="M78 ${y0 + 133} H258 M168 ${y0 + 108} V${y0 + 158}" stroke="${LINE}"/>`
    + t(90, y0 + 125, L('thickness'), 10.5, INK, 'start') + t(90, y0 + 150, L('lineWidth'), 10.5, INK, 'start')
    + `<rect x="176" y="${y0 + 117}" width="72" height="8" rx="2" fill="${LINE}"/><rect x="176" y="${y0 + 142}" width="72" height="8" rx="2" fill="${LINE}"/>`;
  // 右：晶圓俯視圖上的三種缺陷，再變成只標位置的分佈圖
  const cx = 420, cy = y0 + 40, r = 40;
  const dies = fullDies(cx, cy, r, 7);
  svg += waferTop(cx, cy, r, '#f1f5f9') + dies.map(d => `<rect x="${d.x + 0.6}" y="${d.y + 0.6}" width="${d.s - 1.2}" height="${d.s - 1.2}" fill="#ffffff" stroke="${LINE}" stroke-width=".7"/>`).join('');
  const at = (i, j) => dies.find(d => d.i === i && d.j === j);
  const p = at(2, 2), q = at(4, 4);
  const pc = [p.x + p.s / 2, p.y + p.s / 2], qc = [q.x + q.s / 2, q.y + q.s / 2];
  const scratch = (ox, oy, k) => `M${ox + 6 * k} ${oy - 26 * k} q${12 * k} ${2 * k} ${18 * k} ${16 * k}`;
  svg += `<circle cx="${pc[0]}" cy="${pc[1]}" r="2.6" fill="${INK}"/><path d="${scratch(cx, cy, 1)}" fill="none" stroke="${INK}" stroke-width="1.6"/><path d="M${q.x + 2} ${q.y + q.s / 2} l2 -3 l2 5 l2 -5 l2 5 l2 -3" fill="none" stroke="${RED}" stroke-width="1.2"/>`;
  const leg = [[0, `<circle cx="490" cy="${y0 + 13}" r="2.6" fill="${INK}"/>`, 'particles'], [24, `<path d="M484 ${y0 + 41} q5 -6 12 -3" fill="none" stroke="${INK}" stroke-width="1.6"/>`, 'scratches'], [48, `<path d="M484 ${y0 + 61} l2 -3 l2 5 l2 -5 l2 5 l2 -3" fill="none" stroke="${RED}" stroke-width="1.2"/>`, 'pattern']];
  svg += leg.map(([dy, glyph, k]) => glyph + t(504, y0 + 17 + dy, L(k), 11, INK, 'start')).join('');
  svg += arrow(472, y0 + 88, 472, y0 + 104);
  const mcx = 472, mcy = y0 + 132, k = 24 / r;
  const mark = (x, y) => `<circle cx="${mcx + (x - cx) * k}" cy="${mcy + (y - cy) * k}" r="2.4" fill="${RED}"/>`;
  svg += waferTop(mcx, mcy, 24, '#ffffff') + mark(...pc) + mark(cx + 15, cy - 18) + mark(...qc);
  const resL = para(168, y0 + 178, L('numbers'), 280, 11.5, INK, 'middle', 700), resR = para(472, y0 + 178, L('map'), 280, 11.5, INK, 'middle', 700);
  svg += resL.svg + resR.svg + `<path d="M320 14 V${y0 + 182}" stroke="${LINE}"/>`;
  const yn = y0 + 178 + Math.max(resL.height, resR.height) + 12;
  svg += t(320, yn, en ? `${L('loosely')} ${L('callBoth')}` : `${L('loosely')}${L('callBoth')}`, 11, MUTED);
  return { svg, height: yn + 10 };
}

// ch15 常見的量測：五種量測各畫原理小圖（技術審查修正：膜厚畫表面與介面兩道反射光；線寬的雙箭頭畫在線條中段；
// OCD 只畫一道斜入射光與主反射光，旁邊是無刻度的光譜小曲線，虛線模型輪廓疊在實際形狀上；四根探針不畫接法）
function fiveMeasurements(spec, en, kit) {
  const { L, t, para, arrow, dim, lead } = tools(spec, en, kit);
  const cw = 114, gap = (608 - 5 * cw) / 4, y0 = 12;
  const cols = [['thickness', 'thickHow', 'thickWhen'], ['cd', 'cdHow', 'cdWhen'], ['profile', 'ocdHow', 'ocdWhen'], ['overlay', 'ovlHow', 'ovlWhen'], ['sheet', 'sheetHow', 'sheetWhen']];
  const th = Math.max(...cols.map(([k]) => para(0, 0, L(k), cw - 10, 11.5, INK, 'middle', 700).height));
  const hh = Math.max(...cols.map(([, k]) => para(0, 0, L(k), cw - 12, 10.5).height));
  const wh = Math.max(...cols.map(([, , k]) => para(0, 0, L(k), cw - 16, 10).height));
  const ya = y0 + 12 + th + 4, yh = ya + 94, cardH = yh + hh - y0 - 2;
  const sub = (x, y) => `<rect x="${x + 8}" y="${y}" width="98" height="16" fill="${SI}" stroke="${INK_2}"/>`;
  const art = [
    x => { // 膜厚：入射光在薄膜表面與薄膜／基板介面各反射一道；反射角等於入射角，兩道反射光平行進入偵測器
      const yf = ya + 44, yb = ya + 62;
      return sub(x, yb) + `<rect x="${x + 8}" y="${yf}" width="98" height="18" fill="${TEAL_L}" stroke="${TEAL}"/>`
        + `<circle cx="${x + 16}" cy="${ya + 8}" r="5" fill="${AMBER_L}" stroke="${AMBER}"/><rect x="${x + 64}" y="${ya + 2}" width="30" height="11" rx="2" fill="${INK_2}"/>`
        + `<path d="M${x + 20} ${ya + 12} L${x + 46} ${yf} L${x + 54} ${yb} L${x + 62} ${yf}" fill="none" stroke="${BLUE}" stroke-width="1.3"/>`
        + arrow(x + 46, yf, x + 71.2, ya + 13, BLUE, 1.3) + arrow(x + 62, yf, x + 87.2, ya + 13, BLUE, 1.3);
    },
    x => { // 線寬：電子束從正上方往下
      const yt = ya + 40, yb = ya + 62, ym = (yt + yb) / 2;
      return sub(x, yb) + `<path d="M${x + 36} ${yb} L${x + 44} ${yt} H${x + 70} L${x + 78} ${yb} Z" fill="${RESIST}" stroke="${AMBER}"/>`
        + `<path d="M${x + 47} ${ya} H${x + 67} L${x + 62} ${ya + 20} H${x + 52} Z" fill="${INK_2}"/><path d="M${x + 57} ${ya + 20} V${yt}" stroke="${BLUE}" stroke-width="1.3" stroke-dasharray="3 2"/>`
        + dim(x + 40, ym, x + 74, ym, INK) + t(x + 72, ya + 12, L('cdSem'), 10, INK_2, 'start', 600);
    },
    x => { // 立體輪廓：週期排列的線條
      const yt = ya + 48, yb = ya + 62;
      let o = sub(x, yb) + [30, 50, 70].map(dx => `<path d="M${x + dx - 6} ${yb} L${x + dx - 4} ${yt} H${x + dx + 4} L${x + dx + 6} ${yb} Z" fill="${RESIST}" stroke="${AMBER}"/>`).join('');
      o += `<path d="M${x + 43} ${yb + 2} L${x + 45} ${yt - 3} H${x + 55} L${x + 57} ${yb + 2}" fill="none" stroke="${INK}" stroke-dasharray="2 1.5"/>`;
      o += `<path d="M${x + 22} ${ya + 2} L${x + 50} ${yt - 2}" stroke="${BLUE}" stroke-width="1.3"/>` + arrow(x + 50, yt - 2, x + 71, ya + 13, BLUE, 1.3) + `<rect x="${x + 61}" y="${ya + 1}" width="20" height="11" rx="2" fill="${INK_2}"/>`;
      o += arrow(x + 81, ya + 8, x + 89, ya + 16, INK_2, 1) + `<rect x="${x + 84}" y="${ya + 16}" width="26" height="14" rx="2" fill="#ffffff" stroke="${LINE}"/><path d="M${x + 86} ${ya + 27} q4 -9 7 -2 t7 -2 t6 -4" fill="none" stroke="${BLUE}" stroke-width="1.1"/>`
        + `<path d="M${x + 90} ${ya + 30} L${x + 56} ${ya + 45}" stroke="${INK}" stroke-width=".9" stroke-dasharray="2 1.5"/>`;
      return o + t(x + 84, ya + 44, L('ocd'), 10, INK_2, 'start', 600);
    },
    x => { // 對準：俯視兩個同心方框記號，外框是下層、內框是上層，內框略為偏心
      const cx = x + 57, cy = ya + 38;
      return `<rect x="${cx - 28}" y="${cy - 28}" width="56" height="56" fill="none" stroke="${INK_2}" stroke-width="5" stroke-opacity=".5"/><rect x="${cx - 8}" y="${cy - 9}" width="26" height="26" fill="none" stroke="${TEAL}" stroke-width="5"/>`;
    },
    x => { // 片電阻：四根探針排成一列接觸表面
      const yf = ya + 48, yb = ya + 62;
      return sub(x, yb) + `<rect x="${x + 8}" y="${yf}" width="98" height="14" fill="${AL}" stroke="${INK_2}"/><rect x="${x + 28}" y="${ya + 6}" width="58" height="12" rx="3" fill="${INK_2}"/>`
        + [39, 51, 63, 75].map(dx => `<path d="M${x + dx} ${ya + 18} V${yf}" stroke="${INK}" stroke-width="1.6"/>`).join('');
    }
  ];
  let svg = '';
  const yl = y0 + cardH + 20, yc = yl + 10;
  cols.forEach(([k, how, when], i) => {
    const x = 16 + i * (cw + gap);
    svg += card(x, y0, cw, cardH) + para(x + cw / 2, y0 + 18, L(k), cw - 10, 11.5, INK, 'middle', 700).svg + art[i](x) + para(x + cw / 2, yh, L(how), cw - 12, 10.5).svg
      + `<rect x="${x + 4}" y="${yc}" width="${cw - 8}" height="${wh + 10}" rx="6" fill="${TEAL_XL}" stroke="${TEAL}" stroke-opacity=".4"/>`
      + para(x + cw / 2, yc + 14 + (wh - para(0, 0, L(when), cw - 16, 10).height) / 2, L(when), cw - 16, 10, TEAL, 'middle', 600).svg;
  });
  svg += t(320, yl, L('timing'), 10.5, MUTED, 'middle', 600);
  // I2：常見時機下方加一條窄帶：很多量測放在晶粒之間的切割道上（技術審查：不畫光點，不放只有中文有的「不會碰到電路」）
  const y1 = yc + wh + 34, yb = y1 + 22, wx = 64, wy = yb + 52, wr = 44;
  svg += `<path d="M16 ${y1 - 14} H624" stroke="${LINE}"/>` + waferTop(wx, wy, wr, '#f1f5f9')
    + fullDies(wx, wy, wr, 8).map(d => `<rect x="${(d.x + 0.6).toFixed(1)}" y="${(d.y + 0.6).toFixed(1)}" width="${(d.s - 1.2).toFixed(1)}" height="${(d.s - 1.2).toFixed(1)}" fill="#ffffff" stroke="${LINE}" stroke-width=".7"/>`).join('')
    + `<circle cx="${wx}" cy="${wy}" r="9" fill="none" stroke="${TEAL}" stroke-width="1.6"/>`;
  const zx = 150, zw = 236, zh = 104, lane = 14, dw = (zw - lane) / 2, dh2 = (zh - lane) / 2;
  svg += `<path d="M${wx + 7} ${wy - 6} L${zx} ${yb} M${wx + 7} ${wy + 6} L${zx} ${yb + zh}" stroke="${TEAL}" stroke-dasharray="3 3"/><rect x="${zx}" y="${yb}" width="${zw}" height="${zh}" fill="${LIGHT}" stroke="${TEAL}" stroke-width="1.4"/>`;
  [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([i, j]) => {
    const x = zx + i * (dw + lane), y = yb + j * (dh2 + lane);
    svg += `<rect x="${x}" y="${y}" width="${dw}" height="${dh2}" fill="#e2e8f0" stroke="${INK_2}" stroke-width=".8"/>`;
    for (let k = 1; k < 5; k++) svg += `<path d="M${x + 6} ${y + k * 9} h${dw * 0.42} v4 h${dw * 0.4}" fill="none" stroke="${MUTED}" stroke-width=".8"/>`;
  });
  const pats = [[zx + 46, yb + zh / 2], [zx + zw - 46, yb + zh / 2], [zx + zw / 2, yb + zh - 18]];
  svg += pats.map(([x, y]) => `<rect x="${x - 4.5}" y="${y - 4.5}" width="9" height="9" fill="${TEAL_L}" stroke="${TEAL}" stroke-width="1.3"/>`).join('');
  // 「晶粒」指到左上那顆晶粒的外框，「電路」指到同一顆晶粒裡的線路（畫完後審查修正：原本分貼兩顆晶粒，像兩種東西）
  svg += lead(zx + 14, y1 + 2, zx + 6, yb + 6) + t(zx + 14, y1, L('dies'), 10.5, INK, 'start', 700)
    + lead(zx + 82, y1 + 2, zx + 70, yb + 18) + t(zx + 82, y1, L('circuits'), 10.5, INK, 'start', 700)
    + lead(zx + zw, yb + zh / 2, 408, yb + zh / 2) + t(412, yb + zh / 2 + 4, L('scribe'), 10.5, INK, 'start', 700)
    + lead(zx + zw / 2, yb + zh - 13, zx + zw / 2, yb + zh + 8) + t(zx + zw / 2, yb + zh + 20, L('patterns'), 10.5, TEAL, 'middle', 700);
  const nr = para(404, y1, L('notReal'), 220, 11, INK, 'start', 700), st = para(404, yb + 84, L('stable'), 220, 10.5, TEAL, 'start', 700);
  svg += nr.svg + st.svg;
  return { svg, height: yb + zh + 30 };
}

// ch15 抽樣：部分批次 → 每批中的部分晶圓 → 每片晶圓上的部分位置（技術審查修正：晶圓盒側剖面裡晶圓水平疊放，
// 放大線從有量測記號的那一盒拉出；量測點由中心分散到邊緣）。中段是抽樣比例的高低；下段保留被取代的對照圖：量得少與量得多各自的代價
function samplingLevels(spec, en, kit) {
  const { L, t, para, lines, icon } = tools(spec, en, kit);
  const y0 = 12, ph = 120;
  let svg = card(16, y0, 196, ph) + card(228, y0, 180, ph) + card(424, y0, 200, ph);
  // ① 一排晶圓盒，兩盒有量測記號
  const fx = i => 30 + i * 29, on = i => i === 1 || i === 5;
  [0, 1, 2, 3, 4, 5].forEach(i => {
    const c = on(i) ? TEAL : MUTED;
    svg += `<rect x="${fx(i)}" y="${y0 + 38}" width="24" height="28" rx="4" fill="${on(i) ? TEAL_XL : LIGHT}" stroke="${c}" stroke-width="${on(i) ? 1.5 : 1}"/><path d="M${fx(i) + 7} ${y0 + 38} V${y0 + 33} H${fx(i) + 17} V${y0 + 38}" fill="none" stroke="${c}"/>`;
    if (on(i)) svg += icon('microscope', fx(i) + 4, y0 + 14, 16, TEAL);
  });
  // ② 有記號那一盒的側剖面：晶圓水平放在一格格槽裡，少數幾片被量
  const bx = 262, by = y0 + 16;
  svg += `<path d="M${fx(5) + 24} ${y0 + 38} L${bx} ${by} M${fx(5) + 24} ${y0 + 66} L${bx} ${by + 64}" stroke="${TEAL}" stroke-dasharray="3 3"/>`;
  svg += `<rect x="${bx}" y="${by}" width="112" height="64" rx="4" fill="${TEAL_XL}" stroke="${TEAL}" stroke-width="1.5"/>`;
  const picked = [2, 6];
  for (let k = 0; k < 9; k++) {
    const yy = by + 7 + k * 6.2;
    svg += `<path d="M${bx + 4} ${yy} h4 M${bx + 104} ${yy} h4" stroke="${MUTED}"/><rect x="${bx + 9}" y="${yy - 1.4}" width="94" height="2.8" rx="1" fill="${picked.includes(k) ? TEAL : DIE_C}"/>`;
  }
  // ③ 被量的那一片晶圓上，少數量測點由中心分散到邊緣
  const wy = by + 7 + 6 * 6.2, cx = 524, cy = y0 + 50;
  svg += `<path d="M${bx + 103} ${wy} L${cx - 30} ${cy - 16} M${bx + 103} ${wy} L${cx - 30} ${cy + 16}" stroke="${TEAL}" stroke-dasharray="3 3"/>`;
  svg += waferTop(cx, cy, 34, '#ffffff', TEAL) + [[0, 0], [-14, -9], [16, -14], [-20, 14], [23, 15]].map(([dx, dy]) => `<circle cx="${cx + dx}" cy="${cy + dy}" r="3.6" fill="${TEAL_L}" stroke="${TEAL}" stroke-width="1.4"/>`).join('');
  svg += para(114, y0 + 92, L('someLots'), 180, 12, INK, 'middle', 700).svg + para(318, y0 + 98, L('someWafers'), 164, 12, INK, 'middle', 700).svg + para(524, y0 + 102, L('someSites'), 184, 12, INK, 'middle', 700).svg;
  // 中段：抽樣比例，點越密代表量得越多
  const y1 = y0 + ph + 26;
  svg += t(320, y1, L('rates'), 12, INK, 'middle', 700);
  let x = 190, s = 20;
  while (x <= 440) { svg += `<circle cx="${x}" cy="${y1 + 16}" r="2.6" fill="${TEAL}"/>`; x += s; s = Math.max(4.5, s * 0.84); }
  const lowA = para(16, y1 + 4, L('lower'), 150, 11.5, INK, 'start', 700), lowB = para(16, y1 + 4 + lowA.height + 2, L('stable'), 150, 10.5, INK_2, 'start');
  const hiA = para(624, y1 + 4, L('higher'), 176, 11.5, INK, 'end', 700);
  const hiB = en ? para(624, y1 + 4 + hiA.height + 2, `${L('newProducts')}, ${L('freshTools')}, ${L('recentProblems')}`, 176, 10.5, INK_2, 'end')
    : lines(624, y1 + 4 + hiA.height + 2, [`${L('newProducts')}、${L('freshTools')}、`, L('recentProblems')], 10.5, INK_2, 'end');
  svg += lowA.svg + lowB.svg + hiA.svg + hiB.svg;
  // 下段：量得少與量得多各自的代價（被取代的對照圖內容，改用正文原句）
  const y2 = y1 + 4 + Math.max(lowA.height + lowB.height, hiA.height + hiB.height) + 26;
  svg += t(320, y2, L('tradeOff'), 12, INK, 'middle', 700);
  const good = (x0, y) => tick(x0 + 5, y - 3, 0.9);
  const bad = (x0, y) => `<circle cx="${x0 + 5}" cy="${y - 4}" r="5" fill="#fff1f2" stroke="${RED}"/><path d="M${x0 + 2.5} ${y - 4} h5" stroke="${RED}" stroke-width="1.6"/>`;
  const side = (x0, name, items) => {
    let yy = y2 + 44, out = '';
    for (const [k, kind] of items) { const p = para(x0 + 30, yy, L(k), 250, 10.5, INK, 'start'); out += (kind ? good : bad)(x0 + 14, yy) + p.svg; yy += p.height + 6; }
    return { svg: t(x0 + 148, y2 + 28, L(name), 12, TEAL, 'middle', 700) + out, h: yy - y2 - 4 };
  };
  const less = side(16, 'lessName', [['lessFast', 1], ['lessRisk', 0], ['lessLate', 0], ['lessLots', 0]]);
  const more = side(328, 'moreName', [['moreEarly', 1], ['moreCost', 0], ['moreSlow', 0]]);
  const ch = Math.max(less.h, more.h);
  svg += card(16, y2 + 8, 296, ch) + card(328, y2 + 8, 296, ch) + less.svg + more.svg;
  return { svg, height: y2 + 8 + ch + 8 };
}

// ch15 破壞性分析：切開晶圓 → 用電子顯微鏡觀察剖面 → 每一層的厚度和形狀（只畫「切開」，不畫特定切割方法；剖面的立體結構只畫溝槽一種）
function crossSectionAnalysis(spec, en, kit) {
  const { L, t, para, arrow } = tools(spec, en, kit);
  const y0 = 12, ph = 152, pw = 184, gap = (608 - 3 * pw) / 2;
  const px = i => 16 + i * (pw + gap);
  let svg = '';
  [0, 1, 2].forEach(i => { svg += card(px(i), y0, pw, ph); if (i < 2) svg += arrow(px(i) + pw + 3, y0 + 54, px(i + 1) - 3, y0 + 54); });
  // ① 晶圓沿紅線切開，右半片移開
  const cx = px(0) + 88, cy = y0 + 54, r = 38;
  svg += `<path d="M${cx - 3} ${cy - r} A${r} ${r} 0 0 0 ${cx - 3} ${cy + r} Z" fill="#e2e8f0" stroke="${INK_2}"/><path d="M${cx + 9} ${cy - r - 4} A${r} ${r} 0 0 1 ${cx + 9} ${cy + r - 4} Z" fill="#e2e8f0" stroke="${INK_2}"/>`
    + `<path d="M${cx + 3} ${cy - r - 10} V${cy + r + 6}" stroke="#dc2626" stroke-width="1.6" stroke-dasharray="4 3"/>`;
  // ② 半片晶圓的側面：切開的那一面朝右，電子顯微鏡的鏡柱對著切面
  const sx = px(1) + 14, cutX = sx + 86;
  svg += `<rect x="${sx}" y="${y0 + 62}" width="86" height="22" fill="#e2e8f0" stroke="${INK_2}"/>` + [0, 1, 2].map(k => `<rect x="${sx}" y="${y0 + 58 - k * 4}" width="86" height="4" fill="${[TEAL_L, AL, AMBER_L][k]}" stroke="${INK_2}" stroke-width=".5"/>`).join('')
    + `<path d="M${cutX} ${y0 + 46} V${y0 + 90}" stroke="#dc2626" stroke-width="1.6" stroke-dasharray="4 3"/>`
    + `<rect x="${cutX + 44}" y="${y0 + 43}" width="34" height="26" rx="3" fill="${INK_2}"/><path d="M${cutX + 44} ${y0 + 45} V${y0 + 67} L${cutX + 30} ${y0 + 60} V${y0 + 52} Z" fill="${INK_2}"/><path d="M${cutX + 30} ${y0 + 56} H${cutX + 3}" stroke="${BLUE}" stroke-width="1.4" stroke-dasharray="3 2"/>`;
  // ③ 剖面：溝槽與三層順著表面長的薄膜（粗線條先畫，再用基板蓋住下半，露出來的就是每一層）
  const x0 = px(2) + 10, x1 = px(2) + pw - 10, ys = y0 + 50, tl = px(2) + 64, tr = px(2) + 120, ybot = ys + 36;
  const surface = `M${x0} ${ys} H${tl} V${ybot} H${tr} V${ys} H${x1}`;
  svg += [[48, AMBER_L], [32, AL], [16, TEAL_L]].map(([w, c]) => `<path d="${surface}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="miter"/>`).join('');
  svg += `<path d="${surface} V${y0 + 112} H${x0} Z" fill="${SI}" stroke="${INK_2}"/>` + [8, 16, 24].map(d => `<path d="M${x0} ${ys - d} H${tl + d} V${ybot - d} H${tr - d} V${ys - d} H${x1}" fill="none" stroke="${INK_2}" stroke-width=".6"/>`).join('');
  svg += `<path d="M${x0 + 18} ${ys} V${ys - 24} M${x0 + 14} ${ys} h8 M${x0 + 14} ${ys - 8} h8 M${x0 + 14} ${ys - 16} h8 M${x0 + 14} ${ys - 24} h8" stroke="${INK}" stroke-width="1.1"/>`;
  svg += [[0, 'cutOpen'], [1, 'examined'], [2, 'eachLayer']].map(([i, k]) => para(px(i) + pw / 2, y0 + 128, L(k), pw - 16, 11, INK, 'middle', 700).svg).join('');
  // 下方提示列：會破壞晶圓 → 主要用在製程開發和故障分析
  const y1 = y0 + ph + 30;
  svg += `<circle cx="34" cy="${y1 - 4}" r="12" fill="#e2e8f0" stroke="${RED}"/><path d="M28 ${y1 - 15} l5 7 l-4 4 l6 6 l-2 7" fill="none" stroke="${RED}" stroke-width="1.6"/>`;
  const des = para(54, y1, L('destroys'), 230, 11.5, RED, 'start', 700);
  const dw = Math.min(230, [...L('destroys')].reduce((w, ch) => w + (/[\u2E80-\u9FFF\uFF00-\uFFEF]/.test(ch) ? 1.02 : 0.56), 0) * 11.5), ax = 54 + dw + 14;
  svg += des.svg + arrow(ax, y1 - 4, ax + 30, y1 - 4) + t(ax + 40, y1, L('mainly'), 11, INK_2, 'start');
  const tagY = y1 + 12;
  svg += [[ax + 40, 'dev'], [ax + 186, 'fa']].map(([x, k]) => `<rect x="${x}" y="${tagY}" width="138" height="24" rx="12" fill="${TEAL_XL}" stroke="${TEAL}"/>` + t(x + 69, tagY + 16, L(k), 11, TEAL, 'middle', 700)).join('');
  return { svg, height: Math.max(tagY + 24, y1 + des.height) + 10 };
}

// ch15 量測常見的陷阱：四格並列（不是步驟，不加字母），標題與說明照表格；被漏掉的異常晶圓用橘色（技術審查）
function metrologyPitfalls(spec, en, kit) {
  const { L, t, para, icon } = tools(spec, en, kit);
  const cw = 146, gap = (608 - 4 * cw) / 3, y0 = 12;
  const cols = [['wrong', 'wrongD'], ['toolDiff', 'toolDiffD'], ['effect', 'effectD'], ['sampling', 'samplingD']];
  const th = Math.max(...cols.map(([k]) => para(0, 0, L(k), cw - 14, 11.5, INK, 'middle', 700).height));
  const dh = Math.max(...cols.map(([, k]) => para(0, 0, L(k), cw - 14, 10.5).height));
  const ya = y0 + 12 + th, ah = 96, yd = ya + ah + 12;
  const H = yd - y0 + dh + 2;
  const art = [
    x => { // 量到錯的位置：三條線，中間那條是目標；十字準星落在旁邊的間隔
      let o = [30, 64, 98].map(d => `<rect x="${x + d}" y="${ya + 16}" width="18" height="64" rx="2" fill="${RESIST}" stroke="${AMBER}"/>`).join('');
      o += `<rect x="${x + 59}" y="${ya + 10}" width="28" height="76" rx="4" fill="none" stroke="${TEAL}" stroke-width="1.4" stroke-dasharray="4 3"/>`;
      const cx = x + 94, cy = ya + 48;
      return o + `<circle cx="${cx}" cy="${cy}" r="11" fill="none" stroke="${RED}" stroke-width="1.6"/><path d="M${cx - 16} ${cy} H${cx + 16} M${cx} ${cy - 16} V${cy + 16}" stroke="${RED}" stroke-width="1.3"/>`;
    },
    x => { // 機台之間有差異：同一片晶圓接到兩台機台，讀值長短不同
      const cx = x + 32, cy = ya + 48;
      let o = waferTop(cx, cy, 20, '#e2e8f0') + `<path d="M${cx + 20} ${cy - 4} L${x + 76} ${ya + 26} M${cx + 20} ${cy + 4} L${x + 76} ${ya + 70}" stroke="${MUTED}" stroke-dasharray="3 2"/>`;
      [[ya + 12, 44], [ya + 56, 26]].forEach(([y, w]) => {
        o += `<rect x="${x + 76}" y="${y}" width="58" height="30" rx="4" fill="${INK_2}"/><rect x="${x + 81}" y="${y + 6}" width="48" height="12" rx="2" fill="#ffffff"/><rect x="${x + 83}" y="${y + 8.5}" width="${w}" height="7" rx="1.5" fill="${TEAL}"/>`;
      });
      return o;
    },
    x => { // 量測本身造成影響：電子束照在光阻線上，虛線是原本的輪廓、實線是照射後略為收縮
      const cx = x + 73, yt = ya + 52, yb = ya + 80;
      return `<path d="M${cx - 12} ${ya + 2} H${cx + 12} L${cx + 6} ${ya + 22} H${cx - 6} Z" fill="${INK_2}"/>`
        + [-6, 0, 6].map(d => `<path d="M${cx + d * 0.4} ${ya + 22} L${cx + d} ${yt - 8}" stroke="${BLUE}" stroke-width="1.2" stroke-dasharray="3 2"/>`).join('')
        + `<rect x="${x + 16}" y="${yb}" width="${cw - 32}" height="12" fill="${SI}" stroke="${INK_2}"/>`
        + `<path d="M${cx - 22} ${yb} L${cx - 17} ${yt - 6} H${cx + 17} L${cx + 22} ${yb} Z" fill="none" stroke="${AMBER}" stroke-width="1.2" stroke-dasharray="3 2"/>`
        + `<path d="M${cx - 18} ${yb} L${cx - 14} ${yt} H${cx + 14} L${cx + 18} ${yb} Z" fill="${RESIST}" stroke="${AMBER}"/>`;
    },
    x => { // 抽樣漏掉異常：一排晶圓，被量的兩片打勾，異常那片（橘）沒有被量
      let o = '';
      [0, 1, 2, 3, 4, 5].forEach(i => {
        const cx = x + 20 + i * 21.2, cy = ya + 58, bad = i === 3, on = i === 1 || i === 4;
        o += `<circle cx="${cx}" cy="${cy}" r="9" fill="${bad ? BAD : '#e2e8f0'}" stroke="${bad ? BAD_S : INK_2}" stroke-width="${bad ? 1.6 : 1}"/>`;
        if (on) o += icon('microscope', cx - 8, ya + 14, 16, TEAL) + tick(cx, cy + 22, 0.9);
      });
      return o;
    }
  ];
  let svg = '';
  cols.forEach(([k, d], i) => {
    const x = 16 + i * (cw + gap);
    svg += card(x, y0, cw, H) + para(x + cw / 2, y0 + 20, L(k), cw - 14, 11.5, INK, 'middle', 700).svg + art[i](x) + para(x + cw / 2, yd + 4, L(d), cw - 14, 10.5).svg;
  });
  return { svg, height: y0 + H + 10 };
}

// ch15 定量物理定律：上半照搬三條定律（樹狀三列），第二列瑞利散射與聲阻抗反射以琥珀色標出並拉虛線到下半。
// 下半是超音波掃描的剖面：探頭與晶圓之間是傳遞聲波的液體（淺藍，不標字）；兩片矽在中間鍵合，右邊介面有一個扁平的空氣氣泡。
// 接合良好處聲波大多往下穿透、只有很弱的回波；遇到氣泡幾乎全部反射，下方沒有穿透（技術審查修正：刪公式框，反射率用正文的 99.99%）
function metrologyLaws(spec, en, kit) {
  const { L, t, para, arrow, lead } = tools(spec, en, kit);
  const tree = treeRow(L, para, arrow, 12, 'root', [['b0', 'l0'], ['b1', 'l1'], ['b2', 'l2']], 1);
  const py = tree.bottom + 26, xg = 196, xv = 432;
  let svg = tree.zoom(py) + tree.svg, band = '';
  const yw = py + 76, ys = yw + 22, yi = ys + 40, ye = yi + 40;
  band += t(32, py + 22, L('csam'), 12, AMBER, 'start', 800);
  band += `<rect x="40" y="${yw}" width="560" height="${ys - yw}" fill="${BLUE_XL}"/>`
    + `<rect x="40" y="${ys}" width="560" height="${yi - ys}" fill="${SI}" stroke="${INK_2}"/><rect x="40" y="${yi}" width="560" height="${ye - yi}" fill="${SI}" stroke="${INK_2}"/>`
    + `<path d="M40 ${yi} H600" stroke="${INK}" stroke-width="1.2"/>`
    + t(52, ys + 24, L('si'), 11, INK, 'start', 700) + t(52, yi + 24, L('si'), 11, INK, 'start', 700);
  // 探頭與往下的脈衝
  [xg, xv].forEach(x => {
    band += `<path d="M${x} ${py + 50} V${py + 58}" stroke="${INK_2}" stroke-width="1.4"/><rect x="${x - 24}" y="${py + 58}" width="48" height="18" rx="3" fill="${INK_2}"/>`
      + [0, 1].map(k => `<path d="M${x - 14 + k * 4} ${yw + 6 + k * 6} q${14 - k * 4} 5 ${28 - k * 8} 0" fill="none" stroke="${BLUE}" stroke-width="1.1"/>`).join('');
  });
  // 接合良好：長箭頭往下穿過介面，介面只有一道很細的回波
  band += arrow(xg - 9, yw + 4, xg - 9, ye - 4, BLUE, 2) + arrow(xg + 9, yi - 2, xg + 9, yi - 20, BLUE, 1);
  // 氣泡：往下的聲波停在氣泡，粗箭頭往上反射；氣泡下方沒有穿透
  band += `<ellipse cx="${xv}" cy="${yi}" rx="30" ry="5" fill="#ffffff" stroke="${INK_2}" stroke-width="1.2"/>`
    + arrow(xv - 12, yw + 4, xv - 12, yi - 6, BLUE, 1.6) + `<path d="M${xv + 10} ${yi - 6} V${yw + 16}" stroke="${RED}" stroke-width="3.4"/><path d="M${xv + 10} ${yw + 3} l-7 13 h14 z" fill="${RED}"/>`;
  const refl = en ? `${L('v')}${L('pct')} ${L('refl')}` : `${L('refl')} ${L('v')}${L('pct')}`;
  band += t(xv + 22, ys + 24, refl, 11.5, RED, 'start', 800);
  band += lead(xv + 30, yi + 2, xv + 58, ye + 16) + t(xv + 60, ye + 20, L('bondVoid'), 11, INK, 'start', 700) + t(xv + 60, ye + 34, L('void'), 10.5, INK_2, 'start');
  const bottom = ye + 46;
  svg += card(16, py, 608, bottom - py, '#ffffff', AMBER) + band;
  return { svg, height: bottom + 12 };
}

export const PICTORIALS = { metrologyVsInspection, fiveMeasurements, samplingLevels, crossSectionAnalysis, metrologyPitfalls, metrologyLaws };
export { metrologyVsInspection, fiveMeasurements, samplingLevels, crossSectionAnalysis, metrologyPitfalls, metrologyLaws };
