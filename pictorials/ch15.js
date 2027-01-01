// ch15 的段落實物示意圖繪製函式（自 pictorials.js 依章拆出，函式內容未改）；共用配色與工具在 pictorials/shared.js。
// 章節頁經 section-diagrams.js 的 loadSectionDiagrams 只載入本章這一檔。
import { box, shape, dot, oval, line, go, good as okMark, bad as noMark, ring, wafer, foup, rng, SLATE, WARM, VIOLET, TEAL as GO, BLUE as BEAM } from './scenes.js';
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
  textW,
  glyph,
  BAD,
  BAD_S,
  OXIDE,
  OXIDE_LINE
} from './shared.js';


// 掃描電子顯微鏡的鏡柱：上寬下窄，中間一圈電磁透鏡；x 是中線、y 是頂端
const semColumn = (x, y, k = 1) => shape('dark', `M${x - 13 * k} ${y}h${26 * k}v${12 * k}l${-7 * k} ${11 * k}h${-12 * k}l${-7 * k} ${-11 * k}Z`) + box('steel', x - 15 * k, y + 5 * k, 30 * k, 5 * k, 1.5, 1);
// 梯形的線條剖面（光阻或鰭）：x 是中線、yb 是底、w 是底寬、h 是高
const ridge = (m, x, yb, w, h, slope = 3) => shape(m, `M${x - w / 2} ${yb}l${slope} ${-h}h${w - 2 * slope}l${slope} ${h}Z`);
// 尺寸線：兩端箭頭
const span = (x1, y1, x2, y2, color = INK, sw = 1.3) => go((x1 + x2) / 2, (y1 + y2) / 2, x1, y1, color, sw) + go((x1 + x2) / 2, (y1 + y2) / 2, x2, y2, color, sw);

// ch15 工廠的眼睛：一條產線由左往右。晶圓離開製程腔體後停在量測鏡柱下，三個放大圖是正文列的三項確認；
// 讀值進到數據螢幕，再由數據扳動軌道的岔口：合格往上繼續走，不合格往下停在柵欄前
function fabEyes(spec, en, kit) {
  const { L, para, breakAt, mark } = tools(spec, en, kit);
  const yt = 104, sw = 474;
  let svg = line(`M22 ${yt}H${sw}`, '#94a3b8', 5) + line(`M${sw} ${yt}C500 ${yt} 500 62 528 62H616`, GO, 5) + line(`M${sw} ${yt}C500 ${yt} 500 142 528 142H594`, '#f0c9a4', 5);
  // A 製程腔體：噴頭、電漿與承座上的晶圓
  svg += box('steel', 28, 26, 100, 86, 6, 1.4) + box(['#ffffff', SLATE], 38, 36, 80, 62, 3) + box('gate', 48, 36, 60, 7) + `<path d="M46 47h64l6 34H40Z" fill="#ddd6fe" opacity=".75"/>`
    + [[54, 54], [70, 62], [88, 52], [102, 64], [60, 72], [82, 74], [96, 76]].map(([x, y]) => dot(['#a78bfa', ''], x, y, 2.2)).join('') + box('gate', 52, 90, 52, 8) + oval('si', 78, 88, 28, 5) + mark(28, 26, 'A');
  svg += para(78, 134, L('done'), 118, en ? 12 : 13, INK, 'middle', 700).svg;
  svg += oval('si', 162, yt - 5, 17, 5.5) + go(186, yt - 5, 208, yt - 5, GO, 2);
  // B 量測鏡柱與三個放大圖
  svg += semColumn(244, 20, 1.5) + line(`M244 56V${yt - 12}`, BEAM, 2, '4 3') + oval('si', 244, yt - 6, 28, 8) + mark(208, 28, 'B') + para(276, 40, L('check'), en ? 94 : 150, en ? 12 : 13, INK, 'start', 700).svg;
  const iw = 70, xi = [140, 220, 300], yi = 146, ih = 60;
  svg += `<path d="M218 ${yt} L${xi[0]} ${yi}M270 ${yt} L${xi[2] + iw} ${yi}" stroke="${TEAL}" stroke-dasharray="3 3"/>`;
  svg += xi.map(x => `<rect x="${x}" y="${yi}" width="${iw}" height="${ih}" rx="6" fill="#ffffff" stroke="${TEAL}" stroke-width="1.4"/>`).join('');
  svg += box('si', 148, 186, 54, 12) + box('ox', 148, 166, 54, 20) + span(175, 166, 175, 186, INK, 1.4);
  svg += box('si', 228, 186, 54, 12) + ridge('res', 255, 186, 30, 24) + line('M241 170v-13M269 170v-13', MUTED, 1, '2 2') + span(241, 158, 269, 158, INK, 1.4);
  svg += box('si', 308, 186, 54, 12) + [315, 329, 354].map(x => ridge('res', x, 186, 9, 18, 1.2)).join('') + dot('dark', 341.5, 181, 4.6) + `<circle cx="341.5" cy="180.5" r="9.5" fill="none" stroke="${WARM}" stroke-width="1.8"/>`;
  svg += ['thick', 'width', 'defect'].map((k, i) => para(xi[i] + iw / 2, yi + ih + 15, L(k), iw + 8, 11, INK_2).svg).join('');
  // C 數據螢幕：趨勢點落在上下界限之間，最新一點正要拿來判斷
  svg += go(374, yi + 30, 396, yi + 30, GO, 2);
  svg += box(['#ffffff', INK_2], 400, yi, 104, ih, 5, 1.6) + shape(['#cbd5e1', INK_2], 'M440 206h24l4 8h-32Z') + line(`M408 ${yi + 14}h88M408 ${yi + 46}h88`, '#94a3b8', 1.2, '4 3') + line(`M412 ${yi + 32}l14 -5 14 8 14 -6 14 4 16 -6`, BEAM, 1.6)
    + [[412, 32], [426, 27], [440, 35], [454, 29], [468, 33], [484, 27]].map(([x, y]) => dot([BEAM, ''], x, yi + y, 2.8)).join('') + mark(402, yi + 2, 'C');
  const c1 = para(452, yi + ih + 25, L('data'), 120, en ? 12 : 13, INK, 'middle', 700);
  const c2 = para(452, yi + ih + 25 + c1.height, L('basis'), 150, 11, INK_2);
  svg += c1.svg + c2.svg;
  // D 岔口：由數據扳動；上面放行、下面攔住
  svg += go(sw, yi - 4, sw, yt + 10, GO, 2) + dot(['#ffffff', INK_2], sw, yt, 6.5, 2) + line(`M${sw} ${yt}l13 -9`, INK_2, 3) + mark(sw - 2, 80, 'D');
  svg += oval('si', 560, 56, 17, 5.5) + go(584, 56, 612, 56, GO, 2.4) + okMark(560, 34, 9) + oval(['#fdba74', WARM], 552, 136, 17, 5.5)
    + line('M590 122v32M606 122v32', INK_2, 2.4) + [126, 138].map(y => box(['#ffffff', WARM], 584, y, 28, 7, 1.5, 1.4) + line(`M590 ${y + 7}l5 -7M600 ${y + 7}l5 -7`, WARM, 2.2)).join('') + noMark(552, 114, 9);
  svg += breakAt(570, 180, L('decide'), '能否', 104, en ? 12 : 13, INK, 'middle', 700).svg;
  return { svg, height: Math.ceil(yi + ih + 25 + c1.height + c2.height) };
}

// ch15 量測與檢測不一樣：量測得到一組數字（數值格只畫灰條，不放示範數字），檢測得到標出缺陷位置的分佈圖
// 4.9.0：兩種結果是這張圖的重點，放大到與上方的輸入一樣大；分佈圖與晶圓同一個比例，缺陷落在同一格
function metrologyVsInspection(spec, en, kit) {
  const { L, t, para, arrow, dim } = tools(spec, en, kit);
  const subL = para(168, 46, L('measures'), 280, 11, INK_2), subR = para(472, 46, L('searches'), 280, 11, INK_2);
  let svg = t(168, 26, L('metrology'), 14, INK, 'middle', 700) + t(472, 26, L('inspection'), 14, INK, 'middle', 700) + subL.svg + subR.svg;
  const y0 = 46 + Math.max(subL.height, subR.height) + 4;
  // 左：剖面上的膜厚與線寬；線寬標在線條中段
  const yf = y0 + 40, yb = yf + 18;
  svg += `<rect x="48" y="${yb}" width="240" height="24" fill="${SI}" stroke="${INK_2}"/><rect x="48" y="${yf}" width="240" height="18" fill="${OXIDE}" stroke="${OXIDE_LINE}"/><path d="M150 ${yf} L158 ${yf - 22} H190 L198 ${yf} Z" fill="${RESIST}" stroke="${AMBER}"/>`;
  svg += dim(70, yf, 70, yb) + t(78, yf + 13, L('thickness'), 11, INK, 'start', 600);
  svg += `<path d="M154 ${yf - 11} V${yf - 34} M194 ${yf - 11} V${yf - 34}" stroke="${MUTED}" stroke-dasharray="2 2"/>` + dim(154, yf - 30, 194, yf - 30) + t(174, yf - 36, L('lineWidth'), 11, INK, 'middle', 600);
  svg += arrow(168, y0 + 88, 168, y0 + 104);
  // 讀值表：每列先畫上圖同一個尺寸的小樣，再接名稱與數值格
  const yr = y0 + 108, icons = [
    y => box('si', 58, y + 26, 30, 6, 0, 1) + box('ox', 58, y + 9, 30, 17, 0, 1) + span(73, y + 9, 73, y + 26, INK, 1.2),
    y => box('si', 58, y + 26, 30, 6, 0, 1) + ridge('res', 73, y + 26, 22, 13, 3) + span(62, y + 7, 84, y + 7, INK, 1.2)
  ];
  svg += `<rect x="48" y="${yr}" width="240" height="80" rx="5" fill="#ffffff" stroke="${INK_2}" stroke-width="1.4"/><path d="M48 ${yr + 40} H288" stroke="${LINE}"/>`
    + ['thickness', 'lineWidth'].map((k, i) => icons[i](yr + i * 40) + t(98, yr + i * 40 + 24.5, L(k), 12, INK, 'start', 600) + `<rect x="192" y="${yr + i * 40 + 11}" width="84" height="18" rx="3" fill="${LINE}"/>`).join('');
  // 右：晶圓俯視圖上的三種缺陷，再變成只標位置的分佈圖
  const cx = 420, cy = y0 + 40, r = 40;
  const dies = fullDies(cx, cy, r, 7);
  const grid = (dx, dy) => dies.map(d => `<rect x="${d.x + 0.6 + dx}" y="${d.y + 0.6 + dy}" width="${d.s - 1.2}" height="${d.s - 1.2}" fill="#ffffff" stroke="${LINE}" stroke-width=".7"/>`).join('');
  svg += waferTop(cx, cy, r, '#f1f5f9') + grid(0, 0);
  const at = (i, j) => dies.find(d => d.i === i && d.j === j);
  const p = at(2, 2), q = at(4, 4);
  const pc = [p.x + p.s / 2, p.y + p.s / 2], qc = [q.x + q.s / 2, q.y + q.s / 2];
  const scratch = (ox, oy, k) => `M${ox + 6 * k} ${oy - 26 * k} q${12 * k} ${2 * k} ${18 * k} ${16 * k}`;
  svg += `<circle cx="${pc[0]}" cy="${pc[1]}" r="2.6" fill="${INK}"/><path d="${scratch(cx, cy, 1)}" fill="none" stroke="${INK}" stroke-width="1.6"/><path d="M${q.x + 2} ${q.y + q.s / 2} l2 -3 l2 5 l2 -5 l2 5 l2 -3" fill="none" stroke="${RED}" stroke-width="1.2"/>`;
  const leg = [[0, `<circle cx="490" cy="${y0 + 13}" r="2.6" fill="${INK}"/>`, 'particles'], [24, `<path d="M484 ${y0 + 41} q5 -6 12 -3" fill="none" stroke="${INK}" stroke-width="1.6"/>`, 'scratches'], [48, `<path d="M484 ${y0 + 61} l2 -3 l2 5 l2 -5 l2 5 l2 -3" fill="none" stroke="${RED}" stroke-width="1.2"/>`, 'pattern']];
  svg += leg.map(([dy, glyph, k]) => glyph + t(504, y0 + 17 + dy, L(k), 11, INK, 'start')).join('');
  svg += arrow(472, y0 + 88, 472, y0 + 104);
  const mcx = 472, mcy = y0 + 148;
  const mark = (x, y) => `<circle cx="${mcx + x - cx}" cy="${mcy + y - cy}" r="4.2" fill="${RED}" stroke="#ffffff" stroke-width="1"/>`;
  svg += waferTop(mcx, mcy, r, '#ffffff') + grid(mcx - cx, mcy - cy) + mark(...pc) + mark(cx + 16.5, cy - 21) + mark(...qc);
  const resL = para(168, y0 + 208, L('numbers'), 280, 11.5, INK, 'middle', 700), resR = para(472, y0 + 208, L('map'), 280, 11.5, INK, 'middle', 700);
  svg += resL.svg + resR.svg + `<path d="M320 14 V${y0 + 212}" stroke="${LINE}"/>`;
  const yn = y0 + 208 + Math.max(resL.height, resR.height) + 12;
  // 英文這句太長，折成兩行，手機才放得進一段
  const loose = para(320, yn, en ? `${L('loosely')} ${L('callBoth')}` : `${L('loosely')}${L('callBoth')}`, 300, 11, MUTED);
  svg += loose.svg;
  return { svg, height: yn + loose.height - 4 };
}

// ch15 常見的量測：五種量測各畫原理小圖（技術審查修正：膜厚畫表面與介面兩道反射光；線寬的雙箭頭畫在線條中段；
// OCD 只畫一道斜入射光與主反射光，旁邊是無刻度的光譜小曲線，虛線模型輪廓疊在實際形狀上；四根探針不畫接法）
function fiveMeasurements(spec, en, kit) {
  const { L, t, para, breakAt, arrow, dim, lead } = tools(spec, en, kit);
  const cw = 114, gap = (608 - 5 * cw) / 4, y0 = 12;
  const cols = [['thickness', 'thickHow', 'thickWhen'], ['cd', 'cdHow', 'cdWhen'], ['profile', 'ocdHow', 'ocdWhen'], ['overlay', 'ovlHow', 'ovlWhen'], ['sheet', 'sheetHow', 'sheetWhen']];
  const th = Math.max(...cols.map(([k]) => para(0, 0, L(k), cw - 10, 11.5, INK, 'middle', 700).height));
  const hh = Math.max(...cols.map(([, k]) => para(0, 0, L(k), cw - 12, 10.5).height));
  const wh = Math.max(...cols.map(([, , k]) => para(0, 0, L(k), cw - 16, 10).height));
  const ya = y0 + 12 + th + 4, yh = ya + 94, cardH = yh + hh + wh + 28 - y0;
  const yl = yh + hh + 8, yc = yl + 6;
  const sub = (x, y) => `<rect x="${x + 8}" y="${y}" width="98" height="16" fill="${SI}" stroke="${INK_2}"/>`;
  const art = [
    x => { // 膜厚：入射光在薄膜表面與薄膜／基板介面各反射一道；反射角等於入射角，兩道反射光平行進入偵測器
      const yf = ya + 44, yb = ya + 62;
      return sub(x, yb) + `<rect x="${x + 8}" y="${yf}" width="98" height="18" fill="${OXIDE}" stroke="${OXIDE_LINE}"/>`
        + `<circle cx="${x + 16}" cy="${ya + 8}" r="5" fill="${AMBER_L}" stroke="${AMBER}"/><rect x="${x + 64}" y="${ya + 2}" width="30" height="11" rx="2" fill="${INK_2}"/>`
        + `<path d="M${x + 20} ${ya + 12} L${x + 46} ${yf} L${x + 54} ${yb} L${x + 62} ${yf}" fill="none" stroke="${BLUE}" stroke-width="1.3"/>`
        + arrow(x + 46, yf, x + 71.2, ya + 13, BLUE, 1.3) + arrow(x + 62, yf, x + 87.2, ya + 13, BLUE, 1.3);
    },
    x => { // 線寬：電子束從正上方往下
      const yt = ya + 40, yb = ya + 62, ym = (yt + yb) / 2;
      return sub(x, yb) + `<path d="M${x + 20} ${yb} L${x + 28} ${yt} H${x + 54} L${x + 62} ${yb} Z" fill="${RESIST}" stroke="${AMBER}"/>`
        + `<path d="M${x + 31} ${ya} H${x + 51} L${x + 46} ${ya + 20} H${x + 36} Z" fill="${INK_2}"/><path d="M${x + 41} ${ya + 20} V${yt}" stroke="${BLUE}" stroke-width="1.3" stroke-dasharray="3 2"/>`
        + dim(x + 24, ym, x + 58, ym, INK) + t(x + 57, ya + 13, L('cdSem'), 10, INK_2, 'start', 600);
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
    x => { // 對準：上面是俯視的兩個方框記號，外框在下層、內框在上層，左右間隙不相等就是偏移；下面是同一對記號的剖面（4.5.0）
      const cx = x + 57, cy = ya + 23, gapBar = (x1, x2) => `<path d="M${x1} ${cy} H${x2} M${x1} ${cy - 4} v8 M${x2} ${cy - 4} v8" stroke="${RED}" stroke-width="1.4"/>`;
      return `<rect x="${cx - 22}" y="${cy - 22}" width="44" height="44" fill="#ffffff" stroke="${MUTED}" stroke-width="5"/><rect x="${cx - 6}" y="${cy - 9}" width="20" height="18" fill="#ffffff" stroke="${TEAL}" stroke-width="4"/>`
        + gapBar(cx - 19, cx - 8) + gapBar(cx + 16, cx + 19)
        + `<rect x="${x + 8}" y="${ya + 68}" width="98" height="10" fill="${SI}" stroke="${INK_2}"/><rect x="${x + 8}" y="${ya + 58}" width="98" height="10" fill="${OXIDE}" stroke="${OXIDE_LINE}"/><rect x="${cx - 8}" y="${ya + 69}" width="16" height="5" fill="${INK_2}"/><rect x="${cx - 4}" y="${ya + 54}" width="16" height="5" fill="${TEAL}"/>`
        + `<path d="M${cx} ${ya + 51} V${ya + 78} M${cx + 4} ${ya + 51} V${ya + 68}" stroke="${RED}" stroke-width="1" stroke-dasharray="2 1.5"/>`;
    },
    x => { // 片電阻：四根探針排成一列接觸表面
      const yf = ya + 48, yb = ya + 62;
      return sub(x, yb) + `<rect x="${x + 8}" y="${yf}" width="98" height="14" fill="${AL}" stroke="${INK_2}"/><rect x="${x + 28}" y="${ya + 6}" width="58" height="12" rx="3" fill="${INK_2}"/>`
        + [39, 51, 63, 75].map(dx => `<path d="M${x + dx} ${ya + 18} V${yf}" stroke="${INK}" stroke-width="1.6"/>`).join('');
    }
  ];
  let svg = '';
  // 4.7.0：何時量直接放進每張卡片，手機兩張並排時也看得出是哪一種量測的時機
  cols.forEach(([k, how, when], i) => {
    const x = 16 + i * (cw + gap);
    svg += card(x, y0, cw, cardH) + para(x + cw / 2, y0 + 18, L(k), cw - 10, 11.5, INK, 'middle', 700).svg + art[i](x) + breakAt(x + cw / 2, yh, L(how), { thickHow: '分析', ocdHow: '搭配', sheetHow: '接觸' }[how], cw - 12, 11).svg
      + t(x + cw / 2, yl, L('timing'), 10.5, MUTED, 'middle', 600)
      + `<rect x="${x + 4}" y="${yc}" width="${cw - 8}" height="${wh + 10}" rx="6" fill="${TEAL_XL}" stroke="${TEAL}" stroke-opacity=".4"/>`
      + para(x + cw / 2, yc + 17 + (wh - para(0, 0, L(when), cw - 16, 10).height) / 2, L(when), cw - 16, 10, TEAL, 'middle', 600).svg;
  });
  // I2：卡片下方加一條窄帶：很多量測放在晶粒之間的切割道上（技術審查：不畫光點，不放只有中文有的「不會碰到電路」）
  // 晶圓、放大圖與四個標籤收在 330 寬以內；結論在右欄，用同一個小方塊接回「量測圖形」
  const y1 = y0 + cardH + 34, yb = y1 + 20, wx = 62, wy = yb + 52, wr = 42;
  svg += `<path class="wide-only" d="M16 ${y1 - 18} H624" stroke="${LINE}"/>` + waferTop(wx, wy, wr, '#f1f5f9')
    + fullDies(wx, wy, wr, 8).map(d => `<rect x="${(d.x + 0.6).toFixed(1)}" y="${(d.y + 0.6).toFixed(1)}" width="${(d.s - 1.2).toFixed(1)}" height="${(d.s - 1.2).toFixed(1)}" fill="#ffffff" stroke="${LINE}" stroke-width=".7"/>`).join('')
    + `<circle cx="${wx}" cy="${wy}" r="9" fill="none" stroke="${TEAL}" stroke-width="1.6"/>`;
  const zx = 130, zw = 212, zh = 104, lane = 14, dw = (zw - lane) / 2, dh2 = (zh - lane) / 2;
  svg += `<path d="M${wx + 7} ${wy - 6} L${zx} ${yb} M${wx + 7} ${wy + 6} L${zx} ${yb + zh}" stroke="${TEAL}" stroke-dasharray="3 3"/><rect x="${zx}" y="${yb}" width="${zw}" height="${zh}" fill="${LIGHT}" stroke="${TEAL}" stroke-width="1.4"/>`;
  [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([i, j]) => {
    const x = zx + i * (dw + lane), y = yb + j * (dh2 + lane);
    svg += `<rect x="${x}" y="${y}" width="${dw}" height="${dh2}" fill="#e2e8f0" stroke="${INK_2}" stroke-width=".8"/>`;
    for (let k = 1; k < 5; k++) svg += `<path d="M${x + 6} ${y + k * 9} h${dw * 0.42} v4 h${dw * 0.4}" fill="none" stroke="${MUTED}" stroke-width=".8"/>`;
  });
  const pattern = (x, y, k = 1) => `<rect x="${x - 4.5 * k}" y="${y - 4.5 * k}" width="${9 * k}" height="${9 * k}" fill="${TEAL_L}" stroke="${TEAL}" stroke-width="1.3"/>`;
  svg += [[zx + 42, yb + zh / 2], [zx + zw - 42, yb + zh / 2], [zx + zw / 2, yb + zh - 18]].map(([x, y]) => pattern(x, y)).join('');
  // 「晶粒」指到左上那顆晶粒的外框，「電路」指到同一顆晶粒裡的線路（畫完後審查修正：原本分貼兩顆晶粒，像兩種東西）
  svg += lead(zx + 10, y1 + 2, zx + 6, yb + 6) + t(zx, y1, L('dies'), 10.5, INK, 'start', 700)
    + lead(zx + 50, y1 + 2, zx + 44, yb + 18) + t(zx + 40, y1, L('circuits'), 10.5, INK, 'start', 700)
    + lead(zx + zw / 2, y1 + 2, zx + zw / 2, yb + 10) + t(zx + zw / 2 - 6, y1, L('scribe'), 10.5, INK, 'start', 700)
    + lead(zx + zw / 2, yb + zh - 13, zx + zw / 2, yb + zh + 8) + t(zx + zw / 2, yb + zh + 20, L('patterns'), 10.5, TEAL, 'middle', 700);
  const nr = para(392, yb + 34, L('notReal'), 228, 12, INK, 'start', 700), ys = yb + 34 + nr.height + 16;
  svg += nr.svg + pattern(399, ys - 4, 1.5) + t(414, ys, L('stable'), 11.5, TEAL, 'start', 700);
  return { svg, height: yb + zh + 30 };
}

// ch15 抽樣：部分批次 → 每批中的部分晶圓 → 每片晶圓上的部分位置（技術審查修正：晶圓盒側剖面裡晶圓水平疊放，
// 放大線從有量測記號的那一盒拉出；量測點由中心分散到邊緣）。
// 下段（4.5.0）把兩份條列改成兩條產線：同樣十一批、異常從同一批開始（虛線）。量得少，等到很後面才量到，橘色的批很多；
// 量得多，下一次量測就抓到，但量測機台前排起隊來。原有句子各自放在對應的位置。
// 4.7.0：上段三張卡片縮到 156 寬，產線收在 330 寬以內，抽樣比例與排隊放右欄；只給桌面看的卡片外框與放大線標 wide-only
function samplingLevels(spec, en, kit) {
  const { L, t, para, lines, icon } = tools(spec, en, kit);
  const y0 = 12, ph = 114, cw = 156, wide = body => `<g class="wide-only">${body}</g>`;
  let svg = [16, 242, 468].map(x => card(x, y0, cw, ph)).join('');
  // 一批就是一個晶圓盒：提把加三片晶圓；上段與下段的產線用同一種畫法（4.9.0）
  const carrier = (m, x, y, w, h) => { const c = x + w / 2; return box(m, x, y, w, h, 3, 1.2) + line(`M${c - 3.5} ${y - 3.5}h7M${c - 2.5} ${y - 3.5}v3M${c + 2.5} ${y - 3.5}v3`, m[1], 1.1) + line([0.3, 0.525, 0.75].map(k => `M${x + 5} ${y + h * k}h${w - 10}`).join(''), m[1], 1.3); };
  // ① 一排晶圓盒，兩盒有量測記號
  const fx = i => 23.5 + i * 24, on = i => i === 1 || i === 5;
  svg += line(`M21 ${y0 + 68}H167`, LINE, 2.4);
  [0, 1, 2, 3, 4, 5].forEach(i => {
    svg += carrier(on(i) ? [TEAL_L, TEAL] : ['#ffffff', MUTED], fx(i), y0 + 41, 21, 25.5);
    if (on(i)) svg += icon('microscope', fx(i) + 2.5, y0 + 14, 16, TEAL);
  });
  // ② 有記號那一盒的側剖面：晶圓水平放在一格格槽裡，少數幾片被量
  const bx = 264, by = y0 + 14;
  svg += wide(`<path d="M${fx(5) + 22} ${y0 + 42} L${bx} ${by} M${fx(5) + 22} ${y0 + 66} L${bx} ${by + 64}" stroke="${TEAL}" stroke-dasharray="3 3"/>`);
  svg += `<rect x="${bx}" y="${by}" width="112" height="64" rx="4" fill="${TEAL_XL}" stroke="${TEAL}" stroke-width="1.5"/>`;
  const picked = [2, 6];
  for (let k = 0; k < 9; k++) {
    const yy = by + 7 + k * 6.2;
    svg += `<path d="M${bx + 4} ${yy} h4 M${bx + 104} ${yy} h4" stroke="${MUTED}"/><rect x="${bx + 9}" y="${yy - 1.4}" width="94" height="2.8" rx="1" fill="${picked.includes(k) ? TEAL : DIE_C}"/>`;
  }
  // ③ 被量的那一片晶圓上，少數量測點由中心分散到邊緣
  const wy = by + 7 + 6 * 6.2, cx = 546, cy = y0 + 46;
  svg += wide(`<path d="M${bx + 103} ${wy} L${cx - 30} ${cy - 16} M${bx + 103} ${wy} L${cx - 30} ${cy + 16}" stroke="${TEAL}" stroke-dasharray="3 3"/>`);
  svg += waferTop(cx, cy, 34, '#ffffff', TEAL) + [[0, 0], [-14, -9], [16, -14], [-20, 14], [23, 15]].map(([dx, dy]) => `<circle cx="${cx + dx}" cy="${cy + dy}" r="3.6" fill="${TEAL_L}" stroke="${TEAL}" stroke-width="1.4"/>`).join('');
  svg += [['someLots', 94], ['someWafers', 320], ['someSites', 546]].map(([k, x]) => t(x, y0 + 101, L(k), en ? 11.5 : 12, INK, 'middle', 700)).join('');
  // 下段：兩條產線，左邊是批，右欄是抽樣比例
  const y1 = y0 + ph + 28, rx = 392, rw = 222;
  svg += t(16, y1, L('tradeOff'), 12.5, INK, 'start', 700) + t(rx, y1, L('rates'), 12, INK_2, 'start', 700);
  const n = 11, X = i => 26 + i * 29, start = 3;
  const lot = (i, y, hot) => carrier(hot ? [BAD, BAD_S] : ['#ffffff', MUTED], X(i), y, 23, 20);
  // gauged：有量測的批；第一個落在異常之後的就是發現點
  const track = (y, gauged) => {
    const caught = gauged.find(i => i >= start), yl = y + 50;
    let o = line(`M20 ${yl + 23}H345`, LINE, 2.4) + `<path d="M${X(start) - 3} ${y + 26}V${yl + 27}" stroke="${BAD_S}" stroke-width="1.4" stroke-dasharray="3 3"/>`;
    for (let i = 0; i < n; i++) {
      o += lot(i, yl, i >= start && i <= caught);
      if (gauged.includes(i)) o += icon('microscope', X(i) + 3.5, yl - 23, 16, i === caught ? BAD_S : TEAL);
    }
    return { svg: o + `<path d="M${X(start)} ${yl + 27}v5H${X(caught) + 23}v-5" fill="none" stroke="${BAD_S}" stroke-width="1.6"/>`, yl, from: X(start), to: X(caught) + 23 };
  };
  const rate = (y, head, notes) => { const a = para(rx, y, L(head), rw, 12, TEAL, 'start', 700), y2 = y + a.height + 2; const b = notes.length > 1 && !en ? lines(rx, y2, [`${notes[0]}、`, `${notes[1]}、`, notes[2]], 11, INK_2, 'start') : para(rx, y2, notes.join(', '), rw, 11, INK_2, 'start'); return { svg: a.svg + b.svg, bottom: y2 + b.height }; };
  // 量得越少：速度快，但發現得晚
  const ya = y1 + 12, A = track(ya, [1, 10]), ra = rate(ya + 20, 'lower', [L('stable')]);
  const la = para(A.from, A.yl + 47, L('lessLate'), A.to - A.from, 11, RED, 'start', 700), lb = para(A.from, A.yl + 47 + la.height, L('lessLots'), 220, 11, RED, 'start', 700);
  const ha = A.yl + 47 + la.height + lb.height - ya + 2;
  svg += wide(card(16, ya, 608, ha)) + t(26, ya + 20, L('lessName'), 13, INK, 'start', 700) + A.svg + la.svg + lb.svg
    + ra.svg + go(rx, ra.bottom + 10, rx + 150, ra.bottom + 10, GO, 3) + t(rx, ra.bottom + 31, L('lessFast'), 11, GO, 'start', 700)
    + para(26, A.yl + 47, L('lessRisk'), 86, 11, RED, 'start', 700).svg;
  // 量得越多：馬上抓到，但量測機台前排隊
  const yb = ya + ha + 12, B = track(yb, [0, 2, 4, 6, 8, 10]), rb = rate(yb + 20, 'higher', [L('newProducts'), L('freshTools'), L('recentProblems')]);
  const early = para(B.from, B.yl + 47, L('moreEarly'), 225, 11, GO, 'start', 700);
  const qx = rx, qy = rb.bottom + 2;
  const queue = box('steel', qx + 92, qy, 34, 34, 3) + box(['#ffffff', SLATE], qx + 97, qy + 5, 24, 13, 1.5, 1) + icon('microscope', qx + 101, qy + 4, 15, TEAL) + [0, 1, 2, 3].map(i => foup(qx + i * 22, qy + 14, 0.5)).join('');
  const cost = para(rx, qy + 52, L('moreCost'), rw, 11, RED, 'start', 700), slow = para(rx, qy + 54 + cost.height, L('moreSlow'), rw, 11, RED, 'start', 700);
  const hb = Math.max(B.yl + 47 + early.height, qy + 54 + cost.height + slow.height) - yb + 2;
  svg += wide(card(16, yb, 608, hb)) + t(26, yb + 20, L('moreName'), 13, INK, 'start', 700) + B.svg + early.svg + queue + cost.svg + slow.svg + rb.svg;
  return { svg, height: yb + hb + 10 };
}

// ch15 破壞性分析：切開晶圓 → 用電子顯微鏡觀察剖面 → 每一層的厚度和形狀（只畫「切開」，不畫特定切割方法；剖面的立體結構只畫溝槽一種）
// 4.9.0：② 的半片晶圓斜看，切面朝前，上面就是 ③ 的溝槽與三層膜（同一個函式縮小畫），虛線框標出 ③ 放大的地方
function crossSectionAnalysis(spec, en, kit) {
  const { L, t, para, arrow } = tools(spec, en, kit);
  const y0 = 12, ph = 164, pw = 184, gap = (608 - 3 * pw) / 2;
  const px = i => 16 + i * (pw + gap);
  let svg = '';
  [0, 1, 2].forEach(i => { svg += card(px(i), y0, pw, ph); if (i < 2) svg += arrow(px(i) + pw + 3, y0 + 62, px(i + 1) - 3, y0 + 62); });
  // ① 晶圓沿紅線切開，右半片移開
  const cx = px(0) + 88, cy = y0 + 62, r = 44;
  svg += `<path d="M${cx - 3} ${cy - r} A${r} ${r} 0 0 0 ${cx - 3} ${cy + r} Z" fill="${SI}" stroke="${INK_2}"/><path d="M${cx + 9} ${cy - r - 4} A${r} ${r} 0 0 1 ${cx + 9} ${cy + r - 4} Z" fill="${SI}" stroke="${INK_2}"/>`
    + `<path d="M${cx + 3} ${cy - r - 10} V${cy + r + 6}" stroke="#dc2626" stroke-width="1.6" stroke-dasharray="4 3"/>`;
  // 剖面：溝槽與三層順著表面長的薄膜（粗線條先畫，再用基板蓋住下半，露出來的就是每一層）；左上角是 (0, 0)，寬 164、高 86
  const profile = sw => {
    const ys = 24, tl = 54, tr = 110, yb = 60, surface = `M0 ${ys} H${tl} V${yb} H${tr} V${ys} H164`;
    return [[48, AMBER_L], [32, AL], [16, OXIDE]].map(([w, c]) => `<path d="${surface}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="miter"/>`).join('')
      + `<path d="${surface} V86 H0 Z" fill="${SI}"/>` + [0, 8, 16, 24].map(d => `<path d="M0 ${ys - d} H${tl + d} V${yb - d} H${tr - d} V${ys - d} H164" fill="none" stroke="${INK_2}" stroke-width="${d ? sw * 0.7 : sw}"/>`).join('');
  };
  // ② 半片晶圓斜看：切開的那一面朝前（紅虛線框），電子束打在切面的溝槽上
  const k = 0.42, tw = 164 * k, th = 86 * k, sx = px(1) + 20, sy = y0 + 37, sw = tw * 2, sh = th + 7, ex = sx + tw * 1.5, ey = sy + 15;
  svg += `<path d="M${sx} ${sy} A${sw / 2} 27 0 0 1 ${sx + sw} ${sy} Z" fill="${AMBER_L}" stroke="${INK_2}"/>`
    + [0, 1].map(i => `<path d="M${sx + (i * 164 + 78) * k} ${sy} v-22.5 h${8 * k} v22.5" fill="#ffffff" stroke="${INK_2}" stroke-width=".8"/>`).join('') + `<rect x="${sx}" y="${sy + th - 1}" width="${sw}" height="${sh - th + 1}" fill="${SI}"/>`
    + [0, 1].map(i => `<g transform="translate(${sx + i * tw} ${sy}) scale(${k})">${profile(1.8)}</g>`).join('')
    + `<rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" fill="none" stroke="#dc2626" stroke-width="1.6" stroke-dasharray="4 3"/>`
    + `<rect x="${sx + tw + 2}" y="${sy + 2}" width="${tw - 4.5}" height="${th}" fill="none" stroke="${TEAL}" stroke-width="1.6"/>`
    + line(`M${ex - 38} ${ey + 42}L${ex - 3} ${ey + 5}`, BLUE, 1.8, '3 2') + `<g transform="translate(${ex - 38} ${ey + 42}) rotate(-137) scale(1.1)">${semColumn(0, -23)}</g>`;
  // ③ 同一個剖面放大；虛線從 ② 的框拉過來
  const x0 = px(2) + 10, ys = y0 + 24;
  svg += `<path class="wide-only" d="M${sx + sw - 2.5} ${sy + 2} L${x0} ${ys} M${sx + sw - 2.5} ${sy + th + 2} L${x0} ${ys + 86}" stroke="${TEAL}" stroke-dasharray="3 3"/>`
    + `<g transform="translate(${x0} ${ys})">${profile(1)}</g><rect x="${x0}" y="${ys}" width="164" height="86" fill="none" stroke="${TEAL}" stroke-width="1.6"/>`
    + `<path d="M${x0 + 18} ${ys} v24 ${[0, 8, 16, 24].map(d => `M${x0 + 14} ${ys + d} h8`).join(' ')}" stroke="${INK}" stroke-width="1.1"/>`;
  svg += [[0, 'cutOpen'], [1, 'examined'], [2, 'eachLayer']].map(([i, k]) => para(px(i) + pw / 2, y0 + 140, L(k), pw - 16, 11, INK, 'middle', 700).svg).join('');
  // 下方提示列：會破壞晶圓 → 主要用在製程開發和故障分析
  const y1 = y0 + ph + 30;
  svg += `<circle cx="34" cy="${y1 - 4}" r="12" fill="#e2e8f0" stroke="${RED}"/><path d="M28 ${y1 - 15} l5 7 l-4 4 l6 6 l-2 7" fill="none" stroke="${RED}" stroke-width="1.6"/>`;
  const des = para(54, y1, L('destroys'), 230, 11.5, RED, 'start', 700);
  // 英文折成兩行，箭頭接在較長的那一行後面
  const dw = en ? 118 : Math.min(230, [...L('destroys')].reduce((w, ch) => w + (/[\u2E80-\u9FFF\uFF00-\uFFEF]/.test(ch) ? 1.02 : 0.56), 0) * 11.5), ax = 54 + dw + 14;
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

// ch15 條例總覽（4.5.0）：五類方法各畫出「怎麼看、看到什麼」。左欄三類在晶圓廠、右欄兩類在封裝；每格左右各畫一種儀器，說明文字照舊
function fabPackageEyes(spec, en, kit) {
  const { L, para } = tools(spec, en, kit);
  const cw = 296, xs = [16, 328], y0 = 12, pw = 272, lh = 92;
  const rowsL = [['cd', 'cdD'], ['film', 'filmD'], ['defect', 'defectD']], rowsR = [['sound', 'soundD'], ['ir', 'irD']];
  const words = ([a, b], x, y) => { const p = para(x, y, L(a), pw, en ? 12 : 13, INK, 'start', 700), q = para(x, y + p.height + 1, L(b), pw, 11, INK_2, 'start'); return { svg: p.svg + q.svg, h: p.height + q.height + 1 }; };
  const th = Math.max(...[...rowsL, ...rowsR].map(r => words(r, 0, 0).h)), top = y0 + 38;
  const pitch = lh + th + 26, total = pitch * 3 - 6, rh = (total - 20 - 2 * (th + 14)) / 2;
  const pane = (x, y, h) => `<rect x="${x}" y="${y}" width="${pw}" height="${h}" rx="7" fill="#f1f5f9" stroke="${LINE}"/><path d="M${x + pw / 2} ${y + 10} V${y + h - 10}" stroke="${LINE}"/>`;
  const at = (x, y, art) => `<g transform="translate(${x} ${y})">${art}</g>`;
  // 每格半邊 136 寬；座標以半邊的左上角為準
  const left = [
    // CD-SEM：電子束掃過線條，邊緣訊號最強；光學散射儀：斜射光打在週期線條上，得到一條光譜
    [box('si', 10, 74, 116, 10) + [32, 68, 104].map(x => ridge('res', x, 74, 22, 22)).join('') + semColumn(68, 5) + line('M68 28v21', BEAM, 1.8, '3 2') + line('M14 44h5l3 -10 3 10h14l3 -10 3 10M91 44l3 -10 3 10h14l3 -10 3 10h5', WARM, 1.5) + span(58, 66, 78, 66, INK, 1.1),
      box('si', 10, 74, 116, 10) + [22, 38, 54, 70, 86, 102].map(x => ridge('res', x, 74, 9, 20, 1)).join('') + box(['#fde68a', '#b45309'], 8, 8, 20, 12, 2) + go(27, 21, 55, 50, BEAM, 2) + go(63, 50, 84, 25, BEAM, 2) + box('dark', 78, 10, 18, 14, 2) + box(['#ffffff', SLATE], 100, 8, 30, 26, 2) + line('M104 28c3 -14 6 -14 8 -4s4 6 6 -4 4 -6 8 -6', BEAM, 1.6)],
    // 橢偏儀：偏振光經薄膜反射後變成橢圓；疊對靶標：上下兩層的光柵錯開一點
    [box('si', 10, 72, 116, 12) + box('ox', 10, 60, 116, 12) + go(22, 16, 60, 58, BEAM, 2) + go(74, 58, 112, 16, BEAM, 2) + line('M33 38l14 -8', VIOLET, 2.2) + `<ellipse cx="94" cy="35" rx="9" ry="4.5" transform="rotate(40 94 35)" fill="#ffffff" stroke="${VIOLET}" stroke-width="2"/>` + span(68, 60, 68, 72, INK, 1),
      box(['#ffffff', SLATE], 32, 6, 72, 72, 3) + [[38, 12, 0], [70, 12, 1], [38, 44, 1], [70, 44, 0]].map(([x, y, v]) => [0, 1, 2].map(k => (v ? box('gate', x + 2 + k * 9, y, 5, 11, 0, 0.8) + box('die', x + 5 + k * 9, y + 15, 5, 11, 0, 0.8) : box('gate', x, y + 2 + k * 9, 11, 5, 0, 0.8) + box('die', x + 15, y + 5 + k * 9, 11, 5, 0, 0.8))).join('')).join('')],
    // 暗場：平滑表面把光反射走，微粒才有散射光進到偵測器；電壓對比：底部沒接通的接觸孔在電子束下明暗不同
    [box('si', 10, 74, 116, 10) + dot('dark', 68, 69.5, 4.5) + go(12, 34, 58, 66, BEAM, 2) + go(76, 68, 124, 38, '#94a3b8', 1.6) + [[60, 60, 52, 30], [68, 59, 68, 28], [76, 60, 84, 30]].map(a => go(...a, WARM, 1.7)).join('') + box('dark', 46, 8, 44, 14, 3),
      box('ox', 10, 40, 116, 32) + box('si', 10, 72, 116, 12) + [26, 54, 82, 110].map((x, i) => shape(i === 2 ? 'dark' : 'cu', `M${x - 7} 40h14l-2 ${i === 2 ? 22 : 32}h-10Z`)).join('') + [26, 54, 110].map(x => [-4, 0, 4].map(d => line(`M${x + d} 34l${d * 0.6} -9`, BEAM, 1.4)).join('')).join('') + semColumn(82, 4, 0.8) + line('M82 23v14', BEAM, 1.8, '3 2') + ring(82, 63, 11)]
  ];
  const right = [
    // 超音波：接合良好處聲波穿過，空洞處反射；X 光斷層：凸塊一顆顆看得見，其中一顆有裂縫
    [box('water', 8, 26, 120, 34) + box('si', 8, 60, 120, 24) + box('si', 8, 84, 120, 24) + line('M8 84h120', INK_2, 1.6) + oval(['#ffffff', WARM], 94, 84, 17, 4.5, 1.6) + [40, 94].map(x => box('dark', x - 13, 14, 26, 18, 3) + line(`M${x} 13v-7`, SLATE, 2)).join('') + go(34, 35, 34, 104, BEAM, 2) + go(46, 82, 46, 62, BEAM, 1.1) + go(86, 35, 86, 78, BEAM, 2) + go(101, 78, 101, 34, WARM, 2),
      `<path d="M18 54L112 14V108Z" fill="#ddd6fe" opacity=".55"/>` + shape('dark', 'M4 44h12l5 10 -5 10h-12Z') + box('steel', 112, 10, 10, 102, 2) + `<g transform="rotate(-14 66 62)">` + box('hbm', 46, 38, 44, 12) + box('hbm', 46, 72, 44, 12) + [54, 68, 82].map(x => oval('al', x, 61, 5.5, 11)).join('') + line('M62 60l4 3 3 -4 5 3', WARM, 2) + '</g>' + line('M42 106c14 10 36 10 48 0', GO, 2) + `<path d="M94 102l-9 1 6 7z" fill="${GO}"/>`],
    // 紅外線穿透矽，看見上下兩片的對準記號；迴焊加熱時封裝翹起，格線條紋跟著彎
    [box(['#dde5ec', '#475569'], 8, 30, 120, 22) + box(['#dde5ec', '#475569'], 8, 52, 120, 22) + [36, 100].map(x => box('cu', x - 11, 45, 6, 7, 0, 0.9) + box('cu', x + 5, 45, 6, 7, 0, 0.9) + box('w', x - 3, 52, 6, 7, 0, 0.9)).join('') + [36, 100].map(x => box('dark', x - 12, 96, 24, 16, 2) + `<path d="M${x - 9} 94L${x - 11} 30h22L${x + 9} 94Z" fill="#93c5fd" opacity=".4"/>` + go(x, 94, x, 63, BEAM, 1.8)).join('') + [36, 100].map(x => box('steel', x - 12, 8, 24, 12, 2)).join(''),
      [0, 1, 2, 3, 4].map(i => line(`M${14 + i * 6} ${14 + i * 5}Q68 ${30 + i * 5} ${122 - i * 6} ${14 + i * 5}`, i % 2 ? '#94a3b8' : SLATE, 1.6)).join('') + shape('board', 'M12 62Q68 88 124 62V70Q68 96 12 70Z') + shape('mold', 'M34 58Q68 72 102 58V70Q68 84 34 70Z') + [18, 32, 46, 60, 76, 90, 104, 118].map(x => dot('al', x, 74 + 13 * (1 - ((x - 68) / 56) ** 2), 3.6, 1)).join('') + box('gate', 12, 106, 112, 6, 2) + [28, 54, 82, 108].map(x => line(`M${x} 103c-3 -3 3 -5 0 -9`, WARM, 1.8)).join('') + line('M12 60v-9M124 60v-9', WARM, 1.2) + go(12, 60, 12, 48, WARM, 1.6) + go(124, 60, 124, 48, WARM, 1.6)]
  ];
  let svg = xs.map((x, i) => card(x, y0, cw, 38 + total) + para(x + cw / 2, y0 + 24, L(['fabT', 'pkgT'][i]), cw - 16, 14, TEAL, 'middle', 700).svg).join('');
  rowsL.forEach((r, i) => { const x = xs[0] + 12, y = top + i * pitch; svg += pane(x, y, lh) + at(x, y, left[i][0]) + at(x + 136, y, left[i][1]) + words(r, x, y + lh + 16).svg; });
  rowsR.forEach((r, i) => { const x = xs[1] + 12, y = top + i * (rh + th + 34); svg += pane(x, y, rh) + right[i].map((art, j) => at(x + j * 136, +(y + rh / 2 - 60).toFixed(1), art)).join('') + words(r, x, y + rh + 16).svg; });
  return { svg, height: y0 + 38 + total + 12 };
}

// 定律圖的版面：每條定律一列，左欄是定律名稱與它的結論，右邊是機制（434 寬）；與 ch12、ch13、ch14 同一個版面，
// 章節頁只載入本章一檔，所以各檔各放一份
function lawRows(tool, rootKey, rows) {
  const { L, t, para, breakAt, arrow } = tool;
  let svg = t(16, 26, L(rootKey), 14, INK, 'start', 700), y = 40;
  for (const [name, end, h, body] of rows) {
    const a = para(0, 0, L(name), 156, 12.5, INK, 'start', 700), b = para(0, 0, L(end), 156, 11.5, TEAL, 'start', 700);
    const ty = y + 12 + (h - a.height - b.height - 22) / 2 + 10;
    svg += `<path d="M16 ${y} H624" stroke="${LINE}"/>` + para(16, ty, L(name), 156, 12.5, INK, 'start', 700).svg + arrow(22, ty + a.height - 9, 22, ty + a.height + 7, TEAL, 1.6)
      + breakAt(16, ty + a.height + 22, L(end), '超音波', 156, 11.5, TEAL, 'start', 700).svg + `<g transform="translate(190 ${y + 12})">${body}</g>`;
    y += h + 24;
  }
  return { svg, height: y };
}

// ch15 三條量測定律（4.7.0 三條都畫出機制，取代文字方塊）：（一）直線偏振光打在薄膜上，反射後變成橢圓偏振；量到的點和模型曲線疊合，形貌送到蝕刻、微影機台。
// （二）左：微粒直徑縮小一半（虛線圈是原本大小），進到斜上方鏡頭的散射光只剩一絲；右：超音波在接合良好處穿過，遇到空洞幾乎全部彈回。
// （三）兩條虛線是規格上下限；機台雜訊太寬會吃掉製程視窗，夠窄才量得準
function metrologyLaws(spec, en, kit) {
  const tool = tools(spec, en, kit), { L, t, para, lead } = tool;
  // 一、光路：入射角與反射角相同
  const light = box('si', 0, 92, 196, 18) + box('ox', 0, 70, 196, 22) + box(['#fde68a', '#b45309'], 2, 2, 30, 17, 3) + box('dark', 164, 2, 30, 17, 3)
    + go(26, 20, 96, 69, BEAM, 2.4) + go(100, 69, 170, 21, WARM, 2.4) + line('M31 53L52 23', VIOLET, 2.6) + `<path d="M29.5 55.5l1 -7 5 3.6zM53.5 20.5l-1 7 -5 -3.6z" fill="${VIOLET}"/>`
    + `<ellipse cx="135" cy="45" rx="17" ry="8" transform="rotate(55 135 45)" fill="#ffffff" fill-opacity=".85" stroke="${VIOLET}" stroke-width="2.6"/>` + span(20, 70, 20, 92, INK, 1.2);
  const fit = u => 0.42 + 0.36 * Math.sin(u * 7.4 + 0.5) * (1 - u * 0.45);
  const curve = `M${Array.from({ length: 41 }, (_, i) => `${(224 + i * 2.35).toFixed(1)} ${(92 - 78 * fit(i / 40)).toFixed(1)}`).join('L')}`;
  const spectrum = box(['#ffffff', SLATE], 216, 4, 110, 104, 4, 1.4) + line('M224 12V98H318', '#94a3b8', 1.3) + line(curve, WARM, 2.2)
    + Array.from({ length: 11 }, (_, i) => dot(['#ffffff', BEAM], 226 + i * 9, 92 - 78 * fit((2 + i * 9) / 94), 3, 1.6)).join('');
  // 機台收到形貌後調整配方：旋鈕被轉動
  const chamber = box('steel', 356, 20, 78, 88, 4, 1.4) + box(['#ffffff', SLATE], 364, 28, 62, 40, 3) + box('gate', 372, 28, 46, 6) + `<path d="M374 35h42l5 20h-52z" fill="#ddd6fe"/>` + box('gate', 376, 60, 38, 6) + oval('si', 395, 58.5, 19, 3.4)
    + dot(['#ffffff', SLATE], 395, 90, 11, 1.6) + line('M395 90l6 -7', INK, 2.4) + `<path d="M380 84a16 16 0 0 1 24 -7" fill="none" stroke="${GO}" stroke-width="2"/><path d="M409 81l-8 -.6 4.6 -6.4z" fill="${GO}"/>`;
  const one = light + spectrum + chamber + go(199, 56, 214, 56, GO, 2) + go(330, 56, 353, 56, GO, 2);
  // 二、兩顆微粒：同一道入射光；散射光束的寬窄代表光強
  const field = (y, r, strong) => {
    const px = 58, py = y + 84 - r, lx = 104, ly = y + 16;
    return box('si', 0, y + 84, 138, 10) + go(4, y + 50, px - r - 4, py - 1, BEAM, 2.2) + line(`M${px + r + 4} ${py - 1}L132 ${y + 52}`, '#94a3b8', 1.4) + `<path d="M137 ${y + 49.5}l-8 -.4 4 6.6z" fill="#94a3b8"/>`
      + (strong ? shape(['#fdba74', WARM], `M${px + 2} ${py - r}L${lx - 14} ${ly - 1}L${lx + 10} ${ly + 13}L${px + r} ${py - 3}Z`, 1.2) : line(`M${px + 3} ${py - r + 1}L${lx - 4} ${ly + 8}`, WARM, 0.9))
      + `<ellipse cx="${lx}" cy="${ly}" rx="22" ry="6" transform="rotate(32 ${lx} ${ly})" fill="#e6f4fb" stroke="#3b82f6" stroke-width="1.6"/>`
      + (strong ? '' : `<circle cx="${px}" cy="${y + 72}" r="12" fill="none" stroke="${SLATE}" stroke-width="1.2" stroke-dasharray="3 2.5"/>`) + dot('dark', px, py, r, 1.2);
  };
  // 超音波：探頭、水、上下兩片矽；空洞幾乎全反射，回來的箭頭和射入的一樣粗
  const x0 = 160, wd = 274, xg = 218, xv = 314, head = para(x0, 12, L('csam'), wd, 12, AMBER, 'start', 700), yw = head.height + 26, ys = yw + 26, yi = ys + 42, ye = yi + 38;
  const probe = x => line(`M${x} ${yw - 14}v-8`, SLATE, 3) + box('dark', x - 22, yw - 14, 44, 18, 3);
  const csam = head.svg + box('water', x0, yw, wd, 26) + box('si', x0, ys, wd, 42) + box('si', x0, yi, wd, 38) + line(`M${x0} ${yi}H${x0 + wd}`, INK, 1.6) + t(x0 + 8, ys + 25, L('si'), 11, INK, 'start', 700) + t(x0 + 8, yi + 23, L('si'), 11, INK, 'start', 700)
    + probe(xg) + probe(xv) + go(xg - 7, yw + 7, xg - 7, ye - 4, BEAM, 3) + go(xg + 9, yi - 2, xg + 9, yi - 20, BEAM, 0.9)
    + oval(['#ffffff', WARM], xv, yi, 30, 6, 1.8) + go(xv - 13, yw + 7, xv - 13, yi - 7, BEAM, 3) + go(xv + 13, yi - 7, xv + 13, yw + 7, WARM, 3)
    + t(xv + 27, ys + (en ? 17 : 35), `${L('v')}${L('pct')}`, 14, '#7c2d12', 'start', 800) + t(xv + 27, ys + (en ? 32 : 18), L('refl'), 11.5, '#7c2d12', 'start', 700)
    + lead(xv, yi + 7, xv, ye + 6) + t(xv, ye + 18, L('bondVoid'), 11.5, INK, 'middle', 700) + t(xv, ye + 32, L('void'), 11, INK_2);
  const h2 = Math.max(200, ye + 36), two = field(0, 12, true) + field(h2 - 96, 6, false) + csam;
  // 三、規格上下限之間的製程視窗與機台雜訊
  const bellAt = (c, half, h, b) => `M${Array.from({ length: 41 }, (_, i) => `${(c - half + (half * i) / 20).toFixed(1)} ${(b - h * Math.exp(-(((i - 20) / 9) ** 2))).toFixed(1)}`).join('L')}Z`;
  const win = (x, half, ok) => `<rect x="${x + 14}" y="22" width="140" height="66" fill="#ccfbf1"/>` + line(`M${x + 14} 18V94M${x + 154} 18V94`, GO, 1.8, '4 3') + shape(['#fdba74', WARM], bellAt(x + 84, half, ok ? 58 : 50, 88), 1.6) + line(`M${x + 7} 88H${x + 161}`, SLATE, 1.6)
    + t(x + 84, 12, L('window'), 11.5, TEAL, 'middle', 700) + (ok ? okMark(x + 134, 40, 9) : noMark(x + 134, 40, 9));
  const three = win(0, 62, false) + t(84, 106, L('noise'), 11.5, RED, 'middle', 700) + win(262, 13, true) + t(346, 106, L('noise'), 11.5, RED, 'middle', 700);
  return lawRows(tool, 'root', [['b0', 'l0', 112, one], ['b1', 'l1', h2, two], ['b2', 'l2', 110, three]]);
}

// ── 小場景（4.5.0）：量測機台自身的異常與對策 ──
const lineBase = () => box('si', 8, 72, 134, 12) + box('ox', 8, 64, 134, 8);
// 帶負電的電子：圈內一條橫線
const electron = (x, y, r = 4) => dot(['#ede9fe', VIOLET], x, y, r, 1.2) + line(`M${x - r * 0.5} ${y}h${r}`, VIOLET, 1.3);
// 光阻萎縮與充電：虛線是原本的寬度，電子束照過後變細；絕緣層表面積了負電荷，電子軌跡被推歪
const beamShrink = () => lineBase() + semColumn(75, 5) + [-5, 0, 5].map(d => line(`M${75 + d * 0.5} 28L${75 + d} 38`, BEAM, 2)).join('')
  + line('M56 64l3 -28h32l3 28', '#b45309', 1.4, '3 2.5') + ridge('res', 75, 64, 24, 24) + go(46, 52, 60, 52, WARM, 2) + go(104, 52, 90, 52, WARM, 2)
  + [18, 30, 42, 108, 120, 132].map(x => electron(x, 60)).join('') + line('M82 38C98 34 100 20 122 22', VIOLET, 1.6, '3 2') + `<path d="M128 23l-8 -4 1 7z" fill="${VIOLET}"/>` + line('M68 38C52 34 50 20 28 22', VIOLET, 1.6, '3 2') + `<path d="M22 23l8 -4 -1 7z" fill="${VIOLET}"/>`;
// 低能量電子束加補償：線條幾乎不變；量到的寬度兩端各補回一小段，才是原本的寬度
const beamOffset = () => lineBase() + semColumn(75, 3, 0.8) + line('M75 22v14', BEAM, 1.2, '2.5 2.5') + line('M56 64l3 -28h32l3 28', '#b45309', 1.4, '3 2.5') + ridge('res', 75, 64, 33, 27)
  + line('M59 52v-4M91 52v-4', INK, 1) + box(['#475569', ''], 61, 50, 28, 6) + box([GO, ''], 55, 50, 6, 6) + box([GO, ''], 89, 50, 6, 6) + go(36, 53, 53, 53, GO, 2) + go(114, 53, 97, 53, GO, 2) + okMark(128, 20);
// 參數耦合：厚膜配窄線、薄膜配寬線，兩種結構反射出幾乎重疊的光譜
const spectrumFrame = box(['#ffffff', SLATE], 40, 6, 70, 32, 2);
const coupledStack = (x, film, w) => box('si', x, 76, 50, 8) + box('ox', x, 76 - film, 50, film) + ridge('res', x + 25, 76 - film, w, 14, 2);
const twinSpectra = () => coupledStack(10, 14, 14) + coupledStack(90, 6, 26) + spectrumFrame + line('M45 32c6 -26 12 -26 18 -8s10 4 14 -6 10 -10 28 -6', BEAM, 2) + line('M45 30c6 -26 13 -24 19 -7s10 4 14 -5 10 -11 27 -7', WARM, 2, '4 3')
  + go(30, 46, 40, 40, BEAM, 1.8) + go(120, 52, 110, 40, WARM, 1.8) + noMark(75, 60);
// 前饋鎖定：前一站先單獨量出膜厚，帶到這一站鎖住，只剩線寬要解
const padlock = (x, y, c = GO) => line(`M${x - 4.5} ${y}v-4a4.5 4.5 0 0 1 9 0v4`, c, 2) + box([c, ''], x - 7, y, 14, 11, 2) + dot(['#ffffff', ''], x, y + 5.5, 1.8);
const lockedFilm = () => box('si', 6, 74, 46, 10) + box('ox', 6, 60, 46, 14) + go(12, 34, 25, 57, BEAM, 1.8) + go(33, 57, 46, 34, BEAM, 1.8) + span(16, 60, 16, 74, INK, 1) + go(57, 67, 76, 67, GO, 2.6)
  + box('si', 82, 74, 62, 10) + box('ox', 82, 60, 62, 14) + ridge('res', 113, 60, 24, 18) + padlock(93, 62) + box(['#ffffff', SLATE], 82, 6, 62, 28, 2) + line('M87 28c6 -24 12 -22 17 -7s9 3 13 -5 8 -9 22 -5', BEAM, 2);
// 假警報與盲區：粗糙的金屬晶粒散射出一大片假訊號；超音波在倒角邊緣繞射，邊緣下方照不到
const bondEdge = shape('si', 'M84 48h42q8 0 10 6q-2 6 -10 6H84Z') + shape('si', 'M84 60h42q8 0 10 6q-2 6 -10 6H84Z');
const probeHead = x => box('dark', x - 9, 12, 18, 11, 2) + line(`M${x} 12V5`, SLATE, 2.4);
const nuisanceMap = () => { const r = rng(11); return wafer(39, 45, 33) + line('M20 30l12 8 14 -10 14 12M12 52l16 -6 10 14 16 -8 14 4M32 38l-4 8M54 40l0 12M26 70l12 -10 12 10', '#94a3b8', 1)
  + Array.from({ length: 46 }, () => { const a = r() * 6.3, d = Math.sqrt(r()) * 28; return dot([WARM, ''], 39 + d * Math.cos(a), 45 + d * Math.sin(a), 1.8); }).join('') + bondEdge + probeHead(118)
  + `<path d="M124 60h14v14h-14z" fill="${WARM}" opacity=".28"/>` + go(110, 26, 110, 57, BEAM, 1.8) + go(124, 26, 134, 48, BEAM, 1.8) + go(136, 50, 146, 34, WARM, 1.6) + ring(130, 62, 13); };
// 偏振濾波加自適應閾值：只剩真正的缺陷；邊緣改用紅外線穿透矽補看
const filteredMap = () => wafer(31, 34, 26) + [[24, 24], [42, 42]].map(([x, y]) => dot([WARM, ''], x, y, 2.6) + `<circle cx="${x}" cy="${y}" r="5.6" fill="none" stroke="${GO}" stroke-width="1.6"/>`).join('')
  + box('glass', 60, 12, 8, 46, 2) + [18, 25, 32, 39, 46, 53].map(y => line(`M62 ${y}h4`, BEAM, 1.4)).join('') + line('M8 82l6 -3 5 4 6 -5 5 3 4 -14 4 14 6 -3 6 4 6 -4 5 3 7 -1', SLATE, 1.5) + line('M8 73h60', GO, 1.6, '4 3')
  + bondEdge + shape('dark', 'M118 6h18v10l-5 5h-8l-5 -5Z') + [122, 132].map(x => go(x, 25, x, 71, BEAM, 1.6)).join('') + okMark(96, 24);

export const PICTORIALS = { beamShrink, beamOffset, twinSpectra, lockedFilm, nuisanceMap, filteredMap, fabEyes, fabPackageEyes, metrologyVsInspection, fiveMeasurements, samplingLevels, crossSectionAnalysis, metrologyPitfalls, metrologyLaws };
export { fabEyes, fabPackageEyes, metrologyVsInspection, fiveMeasurements, samplingLevels, crossSectionAnalysis, metrologyPitfalls, metrologyLaws };
