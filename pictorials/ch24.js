// ch24 的段落實物示意圖與小場景繪製函式；共用配色與工具在 pictorials/shared.js，小場景工具在 pictorials/scenes.js。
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
  RED,
  SI,
  LIGHT,
  tools,
  COPPER,
  GREEN,
  METAL_GATE,
  card,
  tick,
  bell,
  chipBox
} from './shared.js';
import { box, shape, dot, line, go, bad, good, ring, heat, SLATE, WARM, VIOLET } from './scenes.js';

// ── 小場景（4.5.0）：軟硬體協同。共用的小零件：記憶單元、時脈、感測燈、溫度計 ──
const at24 = (x, y, s, svg) => `<g transform="translate(${x} ${y}) scale(${s})">${svg}</g>`;
// 記憶單元畫成小杯子，水位是電荷；f 是剩下的比例
const cup24 = (x, y, w, h, f, c = ['#99f6e4', TEAL], low = false) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#ffffff"/>` + (f > 0 ? `<rect x="${x}" y="${(y + h * (1 - f)).toFixed(1)}" width="${w}" height="${(h * f).toFixed(1)}" rx="${f > 0.85 ? 2 : 0}" fill="${c[0]}"/>` : '') + `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="none" stroke="${low ? WARM : c[1]}" stroke-width="1.3"/>`;
// 時脈：ps 是每個半週期的寬度
const clock24 = (x, y, h, ps, c = SLATE, sw = 2.4) => { let up = false, xx = x, d = `M${x} ${y + h}`; ps.forEach(p => { up = !up; d += `V${up ? y : y + h}H${(xx += p)}`; }); return line(d, c, sw); };
const thermo24 = (x, y, h, f, c) => box(['#ffffff', SLATE], x - 3.5, y, 7, h - 5, 3.5) + dot([c, SLATE], x, y + h - 6, 6) + line(`M${x} ${y + h - 8}V${y + 4 + (1 - f) * (h - 18)}`, c, 3.4);
const dip24 = (x, y, w) => `M${x} ${y}H${x + w * 0.3}C${x + w * 0.36} ${y} ${x + w * 0.37} ${y + 24} ${x + w * 0.43} ${y + 24}C${x + w * 0.5} ${y + 24} ${x + w * 0.5} ${y - 3} ${x + w * 0.6} ${y - 3}C${x + w * 0.67} ${y - 3} ${x + w * 0.67} ${y + 1} ${x + w * 0.76} ${y + 1}H${x + w}`;

// 電壓瞬間掉到下限以下，資料比時脈邊緣晚到
const droopMiss = () => line(dip24(8, 14, 134), WARM, 2.8) + line('M8 30H142', '#64748b', 1.6, '5 3') + clock24(8, 48, 12, [30, 30, 30, 30, 14]) + line('M68 44V84', SLATE, 1.8, '3 3') + line('M8 82H82l6 -12H136', BLUE, 2.8) + line('M8 70H82l6 12H136', BLUE, 2.8) + bad(112, 76, 7);
// 偵測到壓降就把這一個時脈週期拉長，資料趕得上
const stretchPeriod = () => line(dip24(8, 14, 134), WARM, 2.8) + line('M8 30H142', '#64748b', 1.6, '5 3') + clock24(8, 48, 12, [30, 60, 24, 20]) + go(68, 54, 42, 54, TEAL, 1.8) + go(68, 54, 94, 54, TEAL, 1.8) + line('M98 44V84', SLATE, 1.8, '3 3') + line('M8 82H78l6 -12H136', BLUE, 2.8) + line('M8 70H78l6 12H136', BLUE, 2.8) + good(112, 76, 7);
const alu24 = (x, y, s = 1, m = 'steel') => at24(x, y, s, shape(m, 'M0 0H22L27 9L32 0H54L44 28H10Z', 1.6) + line('M22 15h10M27 10v10', SLATE, 2.4));
const bits24 = (x, y, on, wrong = -1) => on.map((v, i) => box(i === wrong ? 'hot' : v ? ['#0f766e', '#0f766e'] : ['#ffffff', TEAL], x + i * 9, y, 7, 9, 1)).join('');
// 加法器算錯了，旁邊的警示燈卻沒亮。兩個輸入與輸出照平常的寫法由高位排到低位，只有中間那一位和正確的和不同
const SUM24 = [1, 0, 1, 1, 1];
const wrongSum = () => bits24(14, 8, [1, 1, 0, 1]) + bits24(62, 8, [0, 1, 1, 0]) + line('M32 18v9M80 18v9', SLATE, 2) + alu24(29, 28, 1) + go(56, 58, 56, 68, SLATE, 2) + bits24(29, 73, SUM24.slice(0, 2)) + bits24(52, 73, [1], 0) + bits24(66, 73, SUM24.slice(3)) + ring(55.5, 77.5, 7.6)
  + line('M112 60v-18a10 10 0 0 1 20 0v18Z', '#94a3b8', 2.4) + shape(['#e2e8f0', '#94a3b8'], 'M112 60V42a10 10 0 0 1 20 0v18Z') + box('steel', 107, 60, 30, 6, 1);
// 旁路用餘數再驗一次：算出的和與旁路的結果都送進比較器，兩邊不一致就舉旗
const residueCheck = () => alu24(8, 10, 0.95) + alu24(78, 12, 0.62, ['#ccfbf1', TEAL]) + line('M18 4v6M50 4v6M88 6v6M102 6v6', SLATE, 2) + go(34, 38, 34, 50, SLATE, 2) + bits24(12, 52, SUM24, 2) + line('M34 62v12H54', SLATE, 2) + line('M95 30v14H74v4', TEAL, 2) + go(74, 46, 74, 58, TEAL, 2) + go(54, 74, 60, 74, SLATE, 2) + shape(['#ffffff', TEAL], 'M74 58l15 15 -15 15 -15 -15Z', 2) + line('M68 70h12M68 76h12M77 66l-6 14', WARM, 2)
  + go(90, 73, 108, 73, WARM, 2.2) + line('M116 84V40', SLATE, 2.4) + shape([WARM, WARM], 'M117 40h24l-7 8 7 8h-24Z');
const bell24 = (c, w, h, base) => `M${c - w} ${base}C${c - w / 2} ${base} ${c - w / 3} ${base - h} ${c} ${base - h}S${c + w / 2} ${base} ${c + w} ${base}`;
// 同一頁一直讀，相鄰頁的電荷分布往右漂過讀取電壓
const readDisturb = () => [0, 1, 2].map(r => box(r === 1 ? 'res' : 'steel', 30, 8 + r * 11, 82, 8, 1) + [0, 1, 2, 3, 4, 5].map(c => box(r === 1 ? ['#ffffff', '#b45309'] : ['#fdba74', WARM], 35 + c * 13, 9.5 + r * 11, 8, 5, 1, 1)).join('')).join('') + [0, 1, 2].map(i => go(8 + i * 7, 23, 14 + i * 7, 23, '#b45309', 1.8)).join('') + go(120, 20, 120, 11, WARM, 1.8) + go(120, 26, 120, 35, WARM, 1.8)
  + line('M8 82H142', SLATE, 1.8) + line(bell24(40, 26, 32, 82), '#94a3b8', 2, '4 3') + `<path d="${bell24(56, 30, 30, 82)}" fill="#fdba74" fill-opacity=".55" stroke="${WARM}" stroke-width="2.4"/>` + `<path d="${bell24(112, 24, 32, 82)}" fill="#bae6fd" stroke="${BLUE}" stroke-width="2"/>` + line('M74 44V86', TEAL, 2.4, '4 3') + go(38, 46, 54, 46, WARM, 2);
// 還讀得出來時就在背景整塊搬走：兩塊存的是同一份資料，舊區塊裡該空的單元被讀取干擾慢慢充進電荷（橘色），新區塊重寫後又乾淨了
const DATA24 = [1, 0, 1, 0, 0, 1, 1, 1, 0, 0, 1, 0];
const blockCopy = () => [[8, true], [92, false]].map(([x, old]) => box('steel', x, 10, 50, 70, 3) + DATA24.map((v, i) => { const hurt = old && !v; return cup24(x + 5 + (i % 3) * 14.5, 15 + Math.floor(i / 3) * 16, 11, 13, v ? 0.92 : hurt ? 0.36 : 0, hurt ? ['#fdba74', WARM] : ['#99f6e4', TEAL], hurt); }).join('')).join('') + [27, 45, 63].map(y => go(63, y, 87, y, TEAL, 2.4)).join('');

// ch24 ECC：兩種粒子打翻同一個位元（軟錯誤）；體質較弱的單元只畫成陣列中較淡的一格、不加箭頭，和軟錯誤分開標（技術審查修正）。
// 中段是八格資料加五格檢查位元：依本章 2^r ≥ k＋r＋1，八格資料要更正一個錯需要四格，再加一格整體同位才能偵測兩個錯；
// 右段兩種結果都保留檢查位元，上面那列把錯的位元改回來，下面兩個錯只能偵測。下方是晶片內部與系統層級的 ECC 兩件事
function eccSoftErrors(spec, en, kit) {
  const { L, t, para, breakAt, arrow } = tools(spec, en, kit);
  const y0 = 12, cell = (x, y, kind) => `<rect x="${x}" y="${y}" width="16" height="12" rx="2" fill="${kind === 'flip' ? '#fdba74' : kind === 'weak' ? '#ccfbf1' : TEAL_L}" stroke="${kind === 'flip' ? RED : kind === 'weak' ? MUTED : TEAL}" stroke-width="${kind === 'flip' ? 2 : 1}"${kind === 'weak' ? ' stroke-dasharray="2 2"' : ''}/>`;
  let svg = `<rect x="26" y="${y0 + 58}" width="196" height="104" rx="6" fill="${LIGHT}" stroke="${INK_2}" stroke-width="1.4"/>`;
  for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) svg += cell(42 + c * 21, y0 + 70 + r * 18, r === 1 && c === 5 ? 'flip' : r === 3 && c === 1 ? 'weak' : '');
  const fx = 42 + 5 * 21 + 8, fy = y0 + 70 + 18 + 6;
  // 宇宙射線的粒子從上方射入；封裝材料的放射性物質從封裝內部發出
  svg += arrow(fx + 34, y0 + 28, fx + 3, fy - 7, RED, 2) + `<circle cx="${fx - 46}" cy="${y0 + 151}" r="6" fill="${AMBER_L}" stroke="${AMBER}"/>` + [0, 120, 240].map(a => `<path d="M${fx - 46} ${y0 + 151} l${(8 * Math.cos((a - 90) * Math.PI / 180)).toFixed(1)} ${(8 * Math.sin((a - 90) * Math.PI / 180)).toFixed(1)}" stroke="${AMBER}" stroke-width="2.6"/>`).join('')
    + arrow(fx - 39, y0 + 145, fx - 5, fy + 7, AMBER, 2);
  svg += para(fx + 40, y0 + 22, L('cosmic'), 110, 11, RED, 'start', 600).svg + para(26, y0 + 180, L('radio'), 196, 11, AMBER, 'start', 600).svg;
  svg += para(26, y0 + 22, L('flip'), 160, 11, RED, 'start', 700).svg + t(fx - 24, y0 + 50, L('soft'), 11.5, RED, 'end', 800) + `<path d="M${fx - 20} ${y0 + 47} L${fx - 5} ${fy - 8}" stroke="${RED}" stroke-width="1.2" stroke-dasharray="3 2"/>`;
  const yw = y0 + 180 + para(0, 0, L('radio'), 196, 11).height + 5;
  const weak = para(47, yw + 4, L('weak'), 176, 11, INK_2, 'start');
  svg += cell(26, yw - 6, 'weak') + weak.svg;
  // 資料與檢查位元：bad 是出錯的格，fixed 是剛改回來的格
  const P = 11.6, word = (x, y, bad = [], fixed = []) => Array.from({ length: 13 }, (_, i) => { const b = bad.includes(i), f = fixed.includes(i), k = i > 7; return `<rect x="${(x + i * P + (k ? 4 : 0)).toFixed(1)}" y="${y}" width="9.6" height="12" rx="1.5" fill="${b ? '#fdba74' : f ? '#5eead4' : k ? AMBER_L : TEAL_L}" stroke="${b ? RED : k ? AMBER : TEAL}" stroke-width="${b || f ? 2 : 1}"/>`; }).join('');
  const mx = 238, rx = 446, y1 = y0 + 62, y2 = y0 + 136, my = (y1 + y2) / 2 + 8, WW = 13 * P + 2;
  svg += word(mx, my) + `<path d="M${mx} ${my - 5} v-4 h${(8 * P - 2).toFixed(1)} v4 M${(mx + 8 * P + 4).toFixed(1)} ${my - 5} v-4 h${(5 * P - 2).toFixed(1)} v4" fill="none" stroke="${MUTED}" stroke-width="1.2"/>`
    + t(mx + 4 * P, my - 14, L('data'), 11.5, TEAL, 'middle', 700) + t(mx + 10.5 * P + 4, my - 14, L('check'), 11.5, AMBER, 'middle', 700) + arrow(mx + WW + 6, my + 3, rx - 10, y1 + 18, TEAL, 1.8) + arrow(mx + WW + 6, my + 9, rx - 10, y2 + 8, AMBER, 1.8);
  // 上：一格錯，靠檢查位元找到並改回來
  const e = rx + 3 * P + 4.8;
  svg += word(rx, y1 - 6, [3]) + arrow(e, y1 + 8, e, y1 + 19, GREEN, 2) + word(rx, y1 + 21, [], [3]) + tick(rx + WW + 14, y1 + 27, 1.1) + para(rx, y1 + 50, L('correct'), 178, 11, '#115e59', 'start', 600).svg;
  // 下：兩格錯，知道有錯但改不回來
  svg += word(rx, y2 + 4, [3, 6]) + `<path d="M${rx + WW + 6} ${y2 + 17} l8 -14 l8 14 z" fill="#fef3c7" stroke="${AMBER}" stroke-width="1.4" stroke-linejoin="round"/><path d="M${rx + WW + 14} ${y2 + 8} v4 M${rx + WW + 14} ${y2 + 14.5} v.4" stroke="${AMBER}" stroke-width="1.8" stroke-linecap="round"/>`
    + para(rx, y2 + 34, L('tooMany'), 178, 11, AMBER, 'start', 600).svg;
  // 下方：晶片內部的 ECC（晶粒裡的一小塊）與系統層級的 ECC（模組上多出來的檢查顆粒）是兩件事
  const yb = Math.max(yw + 4 + weak.height, y2 + 34 + para(0, 0, L('tooMany'), 178, 11).height) + 22, hb = 62;
  svg += `<path d="M16 ${yb - 14} H624" stroke="${LINE}"/>`;
  svg += box('dark', 26, yb, 82, hb, 4) + [8, 21, 34, 47].map(d => `<path d="M26 ${yb + d + 3} h-7 M108 ${yb + d + 3} h7" stroke="${MUTED}" stroke-width="3"/>`).join('') + box('hbm', 35, yb + 8, 64, hb - 16, 1.5) + Array.from({ length: 8 }, (_, i) => box('die', 39 + (i % 4) * 11, yb + 12 + (i >> 2) * 19, 9, 16, 1)).join('') + box('res', 85, yb + 12, 11, 35, 1);
  svg += box('board', 382, yb + 10, 152, 40, 2) + Array.from({ length: 9 }, (_, i) => box(i === 8 ? 'res' : 'dark', 387 + i * 16.2, yb + 16, 13, 21, 1)).join('') + `<path d="${Array.from({ length: 22 }, (_, i) => `M${388 + i * 6.6} ${yb + 44} v6`).join('')}" stroke="${AMBER}" stroke-width="2.6"/>`;
  const side = (x, k, w) => { const at = y => breakAt(x, y, L(k), '晶片', w, 11, INK, 'start', 700); return at(yb + hb / 2 - at(0).height / 2 + 10).svg; };
  svg += side(126, 'onDie', 108) + side(544, 'sysEcc', 80) + `<path d="M298 ${yb + 18} h22 M298 ${yb + 27} h22 M317 ${yb + 11} l-15 23" stroke="${INK_2}" stroke-width="2.4" stroke-linecap="round"/>` + para(309, yb + 50, L('differ'), 130, 11, INK_2, 'middle', 600).svg;
  return { svg, height: yb + hb + 14 };
}

// ch24 Row Hammer：A 字元線一直收到存取脈衝，擾動（紫色，和模型同色）從這一列往上下兩列傳出去，相鄰列的電荷水位往下掉；從 A 分出兩條：B 相鄰列的資料翻轉（安全問題）、
// C DRAM 和記憶體控制器偵測後刷新相鄰列，把水位補滿。技術審查修正：刷新救不回已翻轉的位元，所以 C 裡沒有翻轉格；不寫 0、1，不標次數
function rowHammer(spec, en, kit) {
  const { L, t, para, breakAt, arrow, mark, icon } = tools(spec, en, kit);
  const y0 = 12, ax = 16, aw = 262, CW = 18, CH = 21, AMB = ['#fde68a', AMBER];
  // 五列單元：中間是一直被存取的列，gap 是它和上下兩列之間多留的空隙；near 是相鄰列剩下的水位（各格不同），flip 是已翻轉的格
  const grid = (x, y, near, flip = () => false, CH = 21, gap = 0) => Array.from({ length: 5 }, (_, r) => {
    const ch = CH - 4, top = +(y + r * CH + (r > 1 ? gap : 0) + (r > 2 ? gap : 0)).toFixed(1), mid = +(top + ch / 2).toFixed(1), hot = r === 2, side = r === 1 || r === 3;
    return `<path d="M${x - 8} ${mid} H${x + 8 * CW}" stroke="${hot ? AMBER : '#94a3b8'}" stroke-width="${hot ? 2.4 : 1.2}"/>` + Array.from({ length: 8 }, (_, c) => (flip(r, c) ? cup24(x + c * CW, top, 14, ch, 0.12, ['#fdba74', RED], true) : cup24(x + c * CW, top, 14, ch, hot ? 0.92 : side ? near((r * 5 + c * 3) % 7) : 0.92, hot ? AMB : [TEAL_L, TEAL], side && near(0) < 0.9))).join('');
  }).join('');
  const drained = k => [0.62, 0.45, 0.56, 0.38, 0.5, 0.66, 0.42][k];
  let svg = '';
  // B：水位掉得太低，讀出來就變成另一個值
  const bx = 306, bw = 318, tx = bx + 188, tw = bw - 194;
  const fp = para(0, 0, L('flip'), tw, 11.5, RED, 'start', 700), sp = para(0, 0, L('security'), tw - 28, 11, INK, 'start', 700), atp = breakAt(0, 0, L('attack'), '修改', tw, 11, INK_2, 'start', 400);
  const bh = Math.max(20 + 5 * CH, 24 + fp.height + Math.max(30, sp.height + 14) + atp.height + 4);
  svg += card(bx, y0, bw, bh, '#ffffff', RED) + mark(bx + 16, y0 + 18, 'B') + grid(bx + 36, y0 + (bh - 5 * CH + 4) / 2, drained, (r, c) => r === 1 && c === 5) + ring(bx + 36 + 5 * CW + 7, +(y0 + (bh - 5 * CH + 4) / 2 + CH + 8.5).toFixed(1), 14);
  let ty = y0 + 22; svg += para(tx, ty, L('flip'), tw, 11.5, RED, 'start', 700).svg; ty += fp.height + 2;
  svg += icon('lock', tx - 3, ty - 6, 22, RED) + `<path d="M${tx + 5} ${ty + 4} l4 4 l-3 3 l5 5" fill="none" stroke="#ffffff" stroke-width="2.2"/><path d="M${tx + 5} ${ty + 4} l4 4 l-3 3 l5 5" fill="none" stroke="${RED}" stroke-width="1.2"/>` + para(tx + 26, ty + 9, L('security'), tw - 28, 11, INK, 'start', 700).svg;
  ty += Math.max(30, sp.height + 14);
  svg += breakAt(tx, ty, L('attack'), '修改', tw, 11, INK_2, 'start', 400).svg;
  // C：偵測到就把相鄰兩列多刷新一次，水位補滿
  const cy0 = y0 + bh + 12, wp = para(0, 0, L('who'), tw, 11, INK, 'start', 700), dfp = para(0, 0, L('defend'), tw, 11, TEAL, 'start', 700);
  const chh = Math.max(20 + 5 * CH, 52 + wp.height + dfp.height + 8), cg = cy0 + (chh - 5 * CH + 4) / 2;
  svg += card(bx, cy0, bw, chh, '#ffffff', TEAL) + mark(bx + 16, cy0 + 18, 'C') + grid(bx + 36, cg, () => 0.92) + [1, 3].map(r => icon('cycle', bx + 8, +(cg + r * CH - 1).toFixed(1), 17, TEAL)).join('')
    + [1, 3].flatMap(r => [0, 2, 4, 6].map(c => arrow(bx + 43 + c * CW, cg + r * CH + 14, bx + 43 + c * CW, cg + r * CH + 4, '#115e59', 1.6))).join('');
  const block = (chh - (30 + wp.height + dfp.height)) / 2;
  svg += chipBox(tx, cy0 + block + 2, 30, 17, BLUE) + `<path d="M${tx + 32} ${cy0 + block + 10} h8" stroke="${INK_2}" stroke-width="1.8"/>` + chipBox(tx + 42, cy0 + block + 2, 30, 17, INK_2) + para(tx, cy0 + block + 38, L('who'), tw, 11, INK, 'start', 700).svg + para(tx, cy0 + block + 40 + wp.height, L('defend'), tw, 11, TEAL, 'start', 700).svg;
  // A：脈衝一個接一個進入中間那條字元線，擾動從這一列往上下兩列傳，箭頭畫在列與列之間的空隙。單元畫得比右邊高，讓水位看得清楚；左格與右邊兩格等高
  const hp = para(0, 0, L('hammer'), aw - 24, 11.5, AMBER, 'start', 700), dp = para(0, 0, L('disturb'), aw - 24, 11, INK_2, 'start'), ah = cy0 + chh - y0, GAP = 17, HA = Math.min(32, (ah - 62 - hp.height - dp.height - 2 * GAP) / 5), gx = ax + 102, gy = y0 + 42, hy = +(gy + 2.5 * HA + GAP - 2).toFixed(1), foot = gy + 5 * HA + 2 * GAP;
  svg += card(ax, y0, aw, ah, '#ffffff', AMBER) + mark(ax + 16, y0 + 18, 'A') + t(ax + 32, y0 + 22, L('name'), 13, INK, 'start', 800)
    + `<g transform="translate(${ax + 136} ${y0 + 5}) rotate(28)"><rect x="0" y="0" width="17" height="9" rx="2" fill="${MUTED}" stroke="${INK_2}"/><path d="M8.5 9 V25" stroke="${INK_2}" stroke-width="2.6" stroke-linecap="round"/></g>`
    + grid(gx, gy, drained, undefined, HA, GAP) + `<path d="M${ax + 10} ${hy + 8} ${[0, 1, 2, 3, 4].map(() => 'h5 v-17 h6 v17').join(' ')} h4" fill="none" stroke="${AMBER}" stroke-width="2.2" stroke-linejoin="round"/>` + arrow(gx - 23, hy, gx - 6, hy, AMBER, 2.4);
  svg += [0, 1, 2, 3, 4, 5, 6, 7].map(c => { const x = gx + c * CW + 7, up = gy + 2 * HA + GAP, dn = up + HA - 4; return go(x, up - 2, x, up - GAP - 1, VIOLET, 2) + go(x, dn + 2, x, dn + GAP + 1, VIOLET, 2); }).join('');
  svg += para(ax + 12, foot + 13, L('hammer'), aw - 24, 11.5, AMBER, 'start', 700).svg + para(ax + 12, foot + 15 + hp.height, L('disturb'), aw - 24, 11, INK_2, 'start').svg;
  // A 分出 B、C
  const am = y0 + ah / 2, to = (y, c) => `<path d="M${ax + aw} ${am} C${ax + aw + 18} ${am}, ${bx - 20} ${y}, ${bx - 7} ${y}" fill="none" stroke="${c}" stroke-width="1.8"/>` + arrow(bx - 9, y, bx - 1, y, c, 1.8);
  svg += to(y0 + bh / 2, RED) + to(cy0 + chh / 2, TEAL);
  return { svg, height: Math.max(y0 + ah, cy0 + chh) + 12 };
}

// ch24 每一顆晶片都不一樣：鐘形分佈轉成直的，從快、中、慢各挑一顆，每一顆橫著走完四步：
// 測試機把它的特性燒進熔絲（斷開的位置各不相同）→ 韌體開機讀出來 → 調到不同的電壓和頻率。取代原本四個方框的流程圖，字都保留
function chipTuning(spec, en, kit) {
  const { L, t, para, arrow } = tools(spec, en, kit);
  const cols = [[16, 146, 's0', 'n0'], [178, 146, 's1', 'n1'], [336, 134, 's2', null], [472, 152, 's3', 'n3']];
  const heads = cols.map(([, w, a, b]) => [para(0, 0, L(a), w - 26, 12.5, INK, 'start', 700), b ? para(0, 0, L(b), w - 4, 11) : null]);
  const hh = Math.max(...heads.map(([a]) => a.height)), nh = Math.max(...heads.map(([, b]) => (b ? b.height : 0)));
  let svg = cols.map(([x, w, a, b], i) => `<circle cx="${x + 9}" cy="23" r="9" fill="${TEAL}"/>` + t(x + 9, 27, 'ABCD'[i], 11, '#ffffff', 'middle', 700) + para(x + 24, 27, L(a), w - 26, 12.5, INK, 'start', 700).svg + (b ? para(x + 2, 27 + hh, L(b), w - 4, 11, INK_2, 'start').svg : '')).join('');
  const top = 27 + hh + nh + 6, RH = 76, C = [['#bae6fd', BLUE], [TEAL_L, TEAL], ['#fde68a', AMBER]];
  // 每列一顆晶片
  svg += [0, 1, 2].map(r => `<rect x="66" y="${top + r * RH + 3}" width="558" height="${RH - 8}" rx="8" fill="${LIGHT}" stroke="${LINE}"/>`).join('');
  // 直的鐘形：往上速度較快，往右顆數較多
  const ay0 = top + 2, ay1 = top + 3 * RH - 4, mid = (ay0 + ay1) / 2, bw = 42, bellX = y => 22 + bw * Math.exp(-(((y - mid) / 58) ** 2));
  const pts = Array.from({ length: 45 }, (_, i) => { const y = ay0 + 8 + ((ay1 - ay0 - 16) * i) / 44; return `${bellX(y).toFixed(1)} ${y.toFixed(1)}`; });
  svg += `<path d="M22 ${ay0 + 8} L${pts.join('L')} L22 ${ay1 - 8} Z" fill="#e2e8f0" stroke="${INK_2}" stroke-width="1.6"/>` + arrow(22, ay1, 22, ay0 - 4, INK_2, 1.6) + t(28, ay0 + 5, L('speed'), 11, INK_2, 'start', 600);
  const fuse = (x, y, blown) => blown.map((b, i) => `<path d="M${x + i * 14} ${y} v7 ${b ? 'm0 12 v7' : 'v19'}" stroke="${INK_2}" stroke-width="2" fill="none"/>` + (b ? `<path d="M${x + i * 14} ${y + 7} l-3 3 M${x + i * 14} ${y + 19} l3 -3" stroke="${RED}" stroke-width="2" stroke-linecap="round"/>` : `<rect x="${x + i * 14 - 3}" y="${y + 8}" width="6" height="10" rx="2" fill="#f4b183" stroke="${RED}"/>`)).join('') + `<path d="M${x - 5} ${y} h${blown.length * 14 - 4} M${x - 5} ${y + 26} h${blown.length * 14 - 4}" stroke="${INK_2}" stroke-width="2.4"/>`;
  const slider = (x, y, f, c) => `<path d="M${x} ${y} h64" stroke="#94a3b8" stroke-width="4" stroke-linecap="round"/><path d="M${x} ${y} h${(64 * f).toFixed(1)}" stroke="${c[1]}" stroke-width="4" stroke-linecap="round"/><circle cx="${(x + 64 * f).toFixed(1)}" cy="${y}" r="7" fill="#ffffff" stroke="${c[1]}" stroke-width="2.4"/>`;
  const codes = [[1, 0, 1, 1, 0, 0], [0, 1, 1, 0, 1, 0], [0, 0, 0, 1, 0, 1]], set = [[0.22, 0.85], [0.5, 0.55], [0.85, 0.25]];
  [0, 1, 2].forEach(r => {
    const c = C[r], y = top + r * RH + RH / 2 - 1, py = mid + (r - 1) * RH * 0.98;
    // 分佈上挑出的一顆，連到這一列的晶片
    svg += `<path d="M${bellX(py).toFixed(1)} ${py.toFixed(1)} L100 ${y}" stroke="${c[1]}" stroke-width="1.6" stroke-dasharray="4 3"/><circle cx="${bellX(py).toFixed(1)}" cy="${py.toFixed(1)}" r="5.5" fill="${c[0]}" stroke="${c[1]}" stroke-width="2"/>`
      + [-14, -5, 4, 13].map(d => `<path d="M100 ${y + d} h-5 M142 ${y + d} h5 M${121 + d} ${y - 20} v-5 M${121 + d} ${y + 20} v5" stroke="${MUTED}" stroke-width="2.4"/>`).join('') + box(c, 100, y - 20, 42, 40, 3, 1.8) + box(['#ffffff', c[1]], 111, y - 9, 20, 18, 1.5, 1.6);
    // 測試機的探針把值燒進熔絲
    svg += arrow(154, y, 172, y, TEAL, 2) + box(['#ffffff', SLATE], 186, y - 27, 122, 54, 4, 1.4) + fuse(200, y - 4, codes[r]) + `<path d="M${200 + codes[r].lastIndexOf(1) * 14} ${y - 8} l-4 -8 h8 Z" fill="${INK_2}"/><rect x="194" y="${y - 23}" width="82" height="7" rx="2" fill="${MUTED}"/>` + `<path d="M284 ${y - 13} h16 M284 ${y - 4} h16 M284 ${y + 5} h16 M284 ${y + 14} h16" stroke="#94a3b8" stroke-width="2"/>`;
    // 韌體讀回同一組值
    svg += arrow(314, y, 340, y, TEAL, 2) + chipBox(352, y - 21, 88, 42, INK_2) + box(['#ffffff', '#ffffff'], 360, y - 14, 72, 28, 2) + codes[r].map((b, i) => box(b ? [c[1], c[1]] : ['#ffffff', c[1]], 365 + i * 10.5, y - 9, 8, 9, 1)).join('') + `<path d="M365 ${y + 8} h40" stroke="${MUTED}" stroke-width="2"/>`;
    // 每顆晶片的設定都不同
    svg += arrow(446, y, 466, y, TEAL, 2) + t(478, y - 9, L('volt'), 11, INK_2, 'start', 600) + t(478, y + 18, L('freq'), 11, INK_2, 'start', 600) + slider(544, y - 13, set[r][0], c) + slider(544, y + 14, set[r][1], c);
  });
  return { svg, height: top + 3 * RH + 10 };
}

// ch24 六個協同設計主題：每格上圖下文，依記憶體、電壓時序、堆疊熱三組排列。取代原本三欄長短不一的條列，標題與說明都保留
function coDesignTiles(spec, en, kit) {
  const { L, t, para, arrow } = tools(spec, en, kit);
  const cw = 196, gx = 10, x0 = i => 16 + i * (cw + gx);
  const pics = [
    // 同一個記憶單元，溫度高的那邊漏得快，刷新也排得更密
    () => thermo24(12, 7, 32, 0.3, BLUE) + thermo24(12, 50, 32, 0.95, WARM) + cup24(28, 12, 18, 24, 0.8) + cup24(28, 52, 18, 24, 0.35, ['#99f6e4', TEAL], true) + go(37, 38, 37, 44, BLUE, 1.6) + go(33, 78, 33, 86, WARM, 2) + go(42, 78, 42, 86, WARM, 2)
      + [[14, 44, 2, BLUE], [54, 22, 4, WARM]].map(([y, p, n, c]) => line(`M58 ${y}v24H144`, SLATE, 1.6) + Array.from({ length: n }, (_, i) => line(`M${60 + i * p} ${y + 2}L${60 + i * p + p - 2} ${y + 17}`, c, 2.2) + (i < n - 1 ? line(`M${60 + i * p + p - 2} ${y + 17}L${60 + (i + 1) * p} ${y + 2}`, TEAL, 2.6) : '')).join('')).join(''),
    // 粒子打翻一個位元；巡檢逐列掃過，遇到就改回來
    () => [0, 1, 2, 3].flatMap(r => Array.from({ length: 8 }, (_, c) => box(r === 2 && c === 5 ? 'hot' : 'die', 14 + c * 13, 18 + r * 16, 10, 12, 1.5))).join('') + go(128, 6, 92, 45, WARM, 2.4) + ring(84, 56, 11) + line('M10 32.500H120V48H10Z', TEAL, 2) + go(132, 34, 132, 72, TEAL, 2.6),
    // 耗損平均：把寫入分散到比較新的區塊，各區塊的磨損拉齊
    () => { const h = [48, 14, 40, 20, 30], m = 30; return h.map((v, i) => box('steel', 10 + i * 27, 26, 20, 54, 1.5) + box(v > m ? 'hot' : 'die', 10 + i * 27, 80 - v, 20, v, 1)).join('') + line('M6 50H144', TEAL, 2, '5 3') + line('M20 22C24 6 42 6 46 14', TEAL, 2.2) + go(45, 13, 47, 22, TEAL, 2.2) + line('M74 22C78 6 96 6 100 14', TEAL, 2.2) + go(99, 13, 101, 22, TEAL, 2.2); },
    // 慢的晶片給高一點的電壓、快的給低一點，並用監測器盯著路徑
    () => [[10, 0.3, 'hbm'], [84, 0.8, 'res']].map(([x, f, m], i) => [6, 16, 26].map(d => line(`M${x - 3} ${14 + d}h4M${x + 32} ${14 + d}h4`, '#64748b', 2)).join('') + box(m, x, 12, 34, 34, 2, 1.6) + [0, 1, 2, 3].map(k => line(`M${x + 6 + k * 7} 17v5${(k + i) % 2 ? 'm0 6v5' : 'v11'}`, SLATE, 2)).join('') + line(`M${x + 6} 40h22`, '#64748b', 1.6) + line(`M${x + 50} 76V14`, '#94a3b8', 3.4) + line(`M${x + 50} 76V${(76 - 62 * f).toFixed(1)}`, i ? '#b45309' : BLUE, 3.4) + dot(['#ffffff', i ? '#b45309' : BLUE], x + 50, 76 - 62 * f, 5.5, 2.2) + line(`M${x} 66h8l4 -8 6 16 5 -12 3 4h8`, TEAL, 2)).join(''),
    // 核心分批喚醒：電流一階一階上去，電壓只小幅下降；真的掉下去時把時脈拉長
    () => Array.from({ length: 4 }, (_, i) => box(i < 3 ? 'die' : 'steel', 8 + (i % 2) * 17, 12 + (i >> 1) * 17, 14, 14, 1.5)).join('') + line('M50 42V32H72V24H94V16H142', '#64748b', 2.6) + line('M8 54H50C54 54 54 60 58 60S64 55 72 55 76 61 80 61 86 55 94 55 98 61 102 61 108 55 116 55H142', WARM, 2.6) + clock24(8, 70, 12, [18, 18, 18, 34, 34, 12], TEAL, 2.6),
    // 堆疊裡疊在熱源上的那顆最熱，工作移到旁邊沒被蓋住的小晶片
    () => box('board', 6, 74, 138, 9, 1) + box('steel', 12, 62, 126, 10, 1) + box('hot', 18, 44, 48, 16, 1) + box('hot', 18, 28, 48, 14, 1) + box('hbm', 18, 16, 48, 10, 1) + heat(26, 13, 32, 8) + box('die', 88, 44, 44, 16, 1) + [24, 36, 48].map(x => box(['#ffffff', WARM], x, 48, 8, 8, 1)).join('') + box(['#ffffff', TEAL], 106, 48, 8, 8, 1) + line('M58 36C74 14 104 16 109 32', TEAL, 2.4) + go(108.5, 31, 110, 43, TEAL, 2.4)
  ];
  const groups = [[0, ['g0'], [0, 1, 2]], [1, ['g1'], [3, 4]], [1, ['g2'], [5]]];
  const words = i => [para(0, 0, L('t' + i), cw - 16, 12, INK, 'middle', 700), para(0, 0, L('n' + i), cw - 16, 11)];
  const rowH = [[0, 1, 2], [3, 4, 5]].map(ids => [Math.max(...ids.map(i => words(i)[0].height)), Math.max(...ids.map(i => words(i)[1].height))]);
  const PH = 106, HD = 24, ys = [12, 0];
  ys[1] = ys[0] + HD + PH + 26 + rowH[0][0] + rowH[0][1] + 12;
  let svg = '';
  groups.forEach(([r, [g], ids]) => {
    const y = ys[r], c0 = ids[0] % 3, w = ids.length * cw + (ids.length - 1) * gx, h = HD + PH + 26 + rowH[r][0] + rowH[r][1];
    svg += card(x0(c0), y, w, h, '#ffffff', LINE) + `<path d="M${x0(c0)} ${y + HD} V${y + 8} a8 8 0 0 1 8 -8 h${w - 16} a8 8 0 0 1 8 8 V${y + HD} Z" fill="#ccfbf1" stroke="${TEAL}"/>` + t(x0(c0) + w / 2, y + 16.5, L(g), en ? 12 : 12.5, '#115e59', 'middle', 800);
    ids.forEach((i, k) => {
      const x = x0(c0 + k), s = 1.12, ax = x + (cw - 150 * s) / 2;
      svg += at24(+ax.toFixed(1), y + HD + 5, s, pics[i]()) + para(x + cw / 2, y + HD + PH + 18, L('t' + i), cw - 16, 12, INK, 'middle', 700).svg + para(x + cw / 2, y + HD + PH + 20 + words(i)[0].height, L('n' + i), cw - 16, 11, INK_2).svg
        + (k ? `<path d="M${x - gx / 2} ${y + HD + 10} V${y + h - 10}" stroke="${LINE}"/>` : '');
    });
  });
  return { svg, height: ys[1] + HD + PH + 26 + rowH[1][0] + rowH[1][1] + 12 };
}


// ch24 Errata 與晶片改版：字母改版與數字改版各改到哪幾層。光罩畫成同樣大小，只差張數（技術審查修正）；
// 剖面裡電晶體是基板上的薄層，上面疊六層金屬，紅框是要重做的層。數字改版：備用閘（紅虛線）的接點先前就用通孔一路拉到上層，
// 四周留氧化層、不碰其他導線；只在最上兩層加一段新導線（紅色實心）接進電路（4.7.0 重畫，原本的直線穿過別的導線，看起來像短路）
function steppingLayers(spec, en, kit) {
  const { L, t, para, lead } = tools(spec, en, kit);
  const y0 = 12, HOT = '#dc2626', SW = 190, LH = 16, TH = 24, SH = 16;
  // 剖面：左緣 X、元件層上緣 dev；metal 為 false 時只有做好的電晶體，金屬層的位置是虛線空框
  const section = (X, dev, letter, metal = true) => {
    const layer = k => dev - (k + 1) * LH; // k 是第幾層金屬，由下往上
    // 導線：通孔在下、導線在上；chg 是要重做的層
    const wire = (dx, w, k, chg) => `<rect x="${X + dx}" y="${layer(k) + 3}" width="${w}" height="6" fill="${chg ? '#fecaca' : COPPER}" stroke="${chg ? HOT : RED}" stroke-width=".7"/>`;
    const via = (dx, k, chg) => `<rect x="${X + dx - 2}" y="${layer(k) + 9}" width="4" height="${k ? 10 : 16}" fill="${chg ? '#fecaca' : COPPER}" stroke="${chg ? HOT : RED}" stroke-width=".7"/>`;
    let o = `<rect x="${X}" y="${dev + TH}" width="${SW}" height="${SH}" fill="${SI}" stroke="${INK_2}"/><rect x="${X}" y="${dev}" width="${SW}" height="${TH}" fill="${TEAL_L}" stroke="${TEAL}"/>`;
    // 電晶體：基板表面的源極與汲極，中間是閘極
    const gate = dx => `<path d="M${X + dx - 13} ${dev + TH} v-6 h8 v6 Z M${X + dx + 5} ${dev + TH} v-6 h8 v6 Z" fill="#84919e" stroke="${INK_2}" stroke-width=".7"/><rect x="${X + dx - 5}" y="${dev + 9}" width="10" height="${TH - 10}" fill="#94a3b8" stroke="${METAL_GATE}"/>`;
    o += [20, 56, 92, 128, 168].map(gate).join('');
    if (!metal) return o + `<rect x="${X}" y="${layer(5)}" width="${SW}" height="${6 * LH}" fill="#ffffff" stroke="${MUTED}" stroke-width="1.6" stroke-dasharray="6 5"/>`;
    for (let k = 0; k < 6; k++) o += `<rect x="${X}" y="${layer(k)}" width="${SW}" height="${LH}" fill="#f1f5f9" stroke="#94a3b8" stroke-width=".7"/>`;
    // 三組接好的電路；字母改版那邊五顆都有接線，數字改版那邊 56、128 是備用閘
    const columns = [[20, [[6, 32], [12, 16], [8, 26]]], [92, [[74, 34], [84, 16], [76, 30]]], [168, [[150, 34], [160, 16], [152, 32]]]].concat(letter ? [[56, [[46, 20], [50, 12], [46, 20]]], [128, [[118, 20], [122, 12], [118, 20]]]] : []);
    for (let k = 0; k < 6; k++) { const chg = letter ? k < 4 : k > 3; o += columns.map(([dx, w]) => via(dx, k, chg) + wire(...w[k % 3], k, chg)).join(''); }
    // 要重做的層用一個紅框圈起來：字母改版從電晶體到下面幾層金屬，數字改版只有最上兩層
    if (!letter) {
      o += [0, 1, 2, 3].map(k => via(128, k) + wire(123, 10, k)).join('');
      o += [56, 128].map(dx => `<rect x="${X + dx - 17}" y="${dev + 2}" width="34" height="${TH}" rx="2" fill="none" stroke="${HOT}" stroke-width="1.8" stroke-dasharray="4 2"/>`).join('');
      // 新加的一段：從備用閘的接點往上兩層，再接到左邊那條導線的右端
      o += `<path d="M${X + 126} ${layer(3) + 3} V${layer(4) + 9} h-3 v-6 h3 V${layer(5) + 9} H${X + 106} v-6 h27 v6 h-3 V${layer(4) + 3} h3 v6 h-3 V${layer(3) + 3} Z" fill="${HOT}"/>`;
    }
    const top = letter ? layer(3) : layer(5), end = letter ? dev + TH : layer(3);
    return o + `<rect x="${X}" y="${top}" width="${SW}" height="${end - top}" fill="none" stroke="${HOT}" stroke-width="2.4"/>`;
  };
  const panel = (x, kind) => {
    const letter = kind === 'letter', X = x + 12;
    const title = para(x + 148, y0 + 20, L(letter ? 'letter' : 'number'), 280, 12.5, INK, 'middle', 700);
    const sy = y0 + 18 + title.height, dev = sy + 6 * LH;
    let o = title.svg + section(X, dev, letter);
    // 光罩：同樣大小，下層那疊張數多
    const deck = (dx, dy, n, red) => Array.from({ length: n }, (_, i) => `<rect x="${x + dx + i * 2}" y="${dy - i * 3.4}" width="42" height="24" rx="1.5" fill="${red(i) ? '#fee2e2' : '#ffffff'}" stroke="${red(i) ? HOT : INK_2}" stroke-width=".9"/>`).join('');
    o += lead(X + SW + 3, dev + 10, x + 222, dev + 14) + lead(X + SW + 3, sy + 14, x + 230, sy + 22) + deck(224, dev + 10, 10, () => letter) + deck(232, sy + 20, 4, i => letter ? i < 2 : i >= 2);
    return { svg: o, y: dev + TH + SH };
  };
  const a = panel(16, 'letter'), b = panel(328, 'number');
  const ly = a.y + 19;
  // 左：字母改變；右：數字改變（各自的說明，正文原句）
  const block = (cx, rows) => { let yy = ly, o = ''; rows.forEach(([text, size, color, weight]) => { const p = para(cx, yy, text, 280, size, color, 'middle', weight); o += p.svg; yy += p.height + 2; }); return { svg: o, y: yy }; };
  const lb = block(164, [[L('letterDo'), 11, INK, 600], [L('remade'), 11.5, HOT, 700]]);
  const rb = block(476, [[L('numberDo'), 11, INK, 600], [L('fewMasks'), 11.5, HOT, 700], [L('connect'), 11, INK_2, 400], [L('save'), 11, GREEN, 700]]);
  const pH = Math.max(lb.y, rb.y) - y0 - 4;
  let svg = card(16, y0, 296, pH) + card(328, y0, 296, pH) + a.svg + b.svg + lb.svg + rb.svg;
  // 層與光罩的名稱：放在兩張卡片下方，兩個一組，中間留空隙，手機切成兩列
  let y = y0 + pH + 22;
  const legend = [[24, TEAL_L, TEAL, 'transistors', ''], [172, COPPER, RED, 'metal', ''], [336, '#ffffff', INK_2, 'masks', ''], [484, 'none', HOT, 'spare', ' stroke-dasharray="3 2"']];
  const lg = legend.map(([, , , k]) => para(0, 0, L(k), 118, 11, INK_2, 'start', 600).height);
  svg += legend.map(([x, f, s, k, dash]) => `<rect x="${x}" y="${y - 10}" width="16" height="12" rx="2" fill="${f}" stroke="${s}"${dash}/>` + para(x + 22, y, L(k), 118, 11, INK_2, 'start', 600).svg).join('');
  const phone = [`15 ${y0 - 1} 298 ${pH + 2}`, `327 ${y0 - 1} 298 ${pH + 2}`, ...[22, 334].map(x => `${x} ${y - 12} 290 ${Math.max(...lg) + 2}`)];
  y += Math.max(...lg) + 6;
  const most = para(24, y, en ? `${L('transMasks')} ${L('mostMasks')}, ${L('longest')}` : `${L('transMasks')}${L('mostMasks')}，${L('longest')}`, en ? 330 : 590, 11, INK_2, 'start');
  svg += most.svg;
  phone.push(`${en ? 22 : 16} ${y - 12} ${en ? 334 : 290} ${Math.round(most.height + 2)}`);
  // 下方：同一片晶圓的三個時刻（剖面和右邊那張卡片相同）。停下時電晶體已經做好、還沒有金屬層；
  // 修正版光罩一到就從第一層金屬往上做，做完時每一層都有，改過的只有最上兩層
  y += most.height + 8;
  svg += `<path class="wide-only" d="M16 ${y - 8} H624" stroke="${LINE}"/>`;
  const K = 0.68, W3 = SW * K, H3 = (6 * LH + TH + SH) * K, at = i => 110 + i * 210, mid = y + 3 * LH * K, slab = i => `<g transform="translate(${(at(i) - W3 / 2).toFixed(1)} ${y}) scale(${K})">${section(0, 6 * LH, false, i > 1)}</g>`;
  svg += slab(0) + dot([HOT, '#ffffff'], at(0), mid, 17, 1.4) + box(['#ffffff', ''], at(0) - 10, mid - 3.5, 20, 7)
    + slab(1) + [0, 1].map(i => box(['#fee2e2', HOT], at(1) - 34 + i * 3, y + 14 - i * 5, 66, 11, 1.5, 1.4)).join('') + [-20, 0, 20].map(d => go(at(1) + d, y + 31, at(1) + d, y + 57, TEAL, 2.2)).join('')
    + slab(2) + `<g class="wide-only">${go(at(0) + W3 / 2 + 14, mid, at(1) - W3 / 2 - 14, mid, TEAL, 2.6)}</g>` + go(at(1) + W3 / 2 + 10, mid, at(2) - W3 / 2 - 10, mid, TEAL, 2.6);
  const ty = y + H3 + 16, park = para(at(0), ty, L('park'), 186, 11, INK, 'middle', 600), arrive = para((at(1) + at(2)) / 2, ty, L('arrive'), 330, 11, INK, 'middle', 600);
  svg += park.svg + arrive.svg;
  const last = H3 + 16 + Math.max(park.height, arrive.height);
  phone.push(...[[17, 186], [at(1) - W3 / 2 - 4, 210 + W3 + 8]].map(([x, w], i) => `${i ? `v@${((347 - w) / 2 + W3 / 2 + 5.5).toFixed(1)} ` : ''}${x.toFixed(1)} ${y - 2} ${w.toFixed(1)} ${(H3 + 6 + (i ? arrive : park).height + 6).toFixed(1)}`));
  y += last + 12;
  svg += t(320, y, L('vary'), 11, MUTED, 'middle');
  phone.push(`170 ${y - 12} 300 16`);
  return { svg, height: y + 10, phone: phone.join(';') };
}

// ch24 DRAM 刷新：左邊是 1T1C 單元（畫法同本章 Row Hammer 模型：字元線接閘極，電容內的水位代表電荷，旁邊的小箭頭是漏電）與記憶體控制器；
// 讀出、寫回兩個方向的箭頭畫在位元線與電容之間的那條線旁。右邊上下兩條電荷—時間示意（不加刻度）：
// 常溫一條、高溫一條（漏得更快、刷新更密），兩條同一個時間比例、都不碰到淡紅底帶。技術審查修正：刷新是分散進行的，
// 所以「刷新期間記憶體無法正常存取」寫在控制器旁，不畫成對齊鋸齒的灰塊；兩條分開畫，不疊在同一組座標。
// 上條的曲線上方有三個電容，水位就是正下方曲線的高度：滿、漏到快不夠、刷新後補滿。右邊兩條各寬 336，手機上排成一欄（4.7.0）
function dramRefresh(spec, en, kit) {
  const { L, t, para, arrow, icon } = tools(spec, en, kit);
  const y0 = 12, lx = 16, lw = 240, wx = lx + 14, ww = lw - 28;
  // 1T1C：位元線、字元線、開關與電容
  const bx = lx + 24, wy = y0 + 18, cy = y0 + 56, cx = bx + 82, cw = 58, ct = cy + 20, chh = 78, lv = ct + chh * 0.32, gx = bx + 62, mx = cx + cw / 2;
  let svg = `<path d="M${bx} ${y0 + 8} V${ct + chh}" stroke="${AMBER}" stroke-width="3"/><path d="M${bx - 12} ${wy} H${lx + lw - 14}" stroke="${BLUE}" stroke-width="3"/>`;
  svg += `<rect x="${cx}" y="${lv}" width="${cw}" height="${ct + chh - lv}" fill="${BLUE_L}"/><path d="M${cx} ${ct} V${ct + chh} H${cx + cw} V${ct}" fill="none" stroke="${BLUE}" stroke-width="2.4"/>`
    + `<path d="M${cx + 2} ${ct + chh * 0.08} H${cx + cw - 2}" stroke="${BLUE}" stroke-width="1.2" stroke-dasharray="4 3"/>` + go(cx + 12, ct + chh * 0.11, cx + 12, lv, WARM, 1.8)
    + `<path d="M${mx} ${ct + chh} v7 M${mx - 11} ${ct + chh + 7} h22 M${mx - 6.5} ${ct + chh + 11} h13" stroke="${INK_2}" stroke-width="1.6"/>`;
  // 閘極接字元線；通道左接位元線、右接電容，電線伸進電荷裡
  svg += line(`M${bx} ${cy}H${mx}V${lv + 14}`, INK_2, 2) + line(`M${gx - 13} ${cy}H${gx + 13}`, INK_2, 5.4) + line(`M${gx} ${wy}V${cy - 9}M${gx - 13} ${cy - 9}H${gx + 13}`, BLUE, 3) + dot([INK_2, INK_2], bx, cy, 3.6, 0) + dot([INK_2, INK_2], mx, lv + 14, 3.2, 0);
  svg += go(gx - 18, cy - 11, bx + 7, cy - 11, TEAL, 2.4) + go(bx + 7, cy + 11, gx - 18, cy + 11, TEAL, 2.4);
  svg += [0.5, 0.68, 0.86].map(k => go(cx - 4, ct + chh * k, cx - 26, ct + chh * k, WARM, 1.8)).join('') + t(cx + cw + 8, ct + chh * 0.6, L('cap'), 11.5, BLUE, 'start', 700);
  const s0 = para(lx + lw / 2, ct + chh + 28, L('s0'), lw - 16, 11.5, INK, 'middle', 700);
  svg += s0.svg;
  // 記憶體控制器：讀出每一列資料、寫回補充電荷；刷新期間記憶體無法正常存取。兩個箭頭和上面電路旁的那一對相同
  const ky = ct + chh + 32 + s0.height, kx = lx + lw - 58, sx = wx + 26, sw = ww - 22;
  svg += `<path d="M${lx + 10} ${ky - 11} H${lx + lw - 10}" stroke="${LINE}"/>` + chipBox(kx, ky, 42, 24, INK_2) + t(wx, ky + 16, L('ctrl'), 11.5, INK, 'start', 700);
  let yy = ky + 44;
  const s2 = para(sx, yy, L('s2'), sw, 11, TEAL, 'start', 700), n2 = para(sx, yy + s2.height, L('n2'), sw, 11, INK_2, 'start');
  svg += go(wx + 19, yy - 4, wx, yy - 4, TEAL, 2.4) + s2.svg + n2.svg;
  yy += s2.height + n2.height + 7;
  const s3 = para(sx, yy, L('s3'), sw, 11, TEAL, 'start', 700);
  svg += go(wx, yy - 4, wx + 19, yy - 4, TEAL, 2.4) + s3.svg;
  yy += s3.height + 7;
  const na = para(wx, yy, L('noAccess'), ww, 11, RED, 'start', 600);
  svg += na.svg;
  const lh = Math.max(yy + na.height - y0, 338);
  svg = card(lx, y0, lw, lh, LIGHT, LINE) + svg;
  // 右：兩條電荷—時間示意，鋸齒的下降段是漏電、垂直回升是刷新
  const ax = 284, ar = 620, x0 = ax + 6, CUP = 40;
  const strip = (head, full, P) => {
    const top = head + 12, low = full + 42, band = low + 9, base = band + 21, at = x => full + (low - full) * (((x - x0) / P) % 1);
    let o = `<rect x="${ax + 2}" y="${band}" width="${ar - ax - 10}" height="15" fill="#fee2e2"/>`
      + arrow(ax, base, ax, top, INK_2, 1.2) + arrow(ax, base, ar, base, INK_2, 1.2) + t(ax + 8, top + 7, L('charge'), 11, INK_2, 'start', 600) + t(ar, base + 15, L('time'), 11, INK_2, 'end', 600);
    let x = x0, d = `M${x} ${full}`;
    const jumps = [];
    while (x + P <= ar - 8) { d += ` L${x + P} ${low} M${x + P} ${full}`; jumps.push(x + P); x += P; }
    if (x < ar - 9) d += ` L${ar - 8} ${at(ar - 8).toFixed(1)}`;
    o += `<path d="${d}" fill="none" stroke="${BLUE}" stroke-width="2.4"/>` + jumps.map(j => `<path d="M${j} ${low} V${full}" stroke="${TEAL}" stroke-width="3.4"/>`).join('');
    return { o, head, top, full, low, band, base, jumps, at };
  };
  const a = strip(y0 + 12, y0 + 108, 140), b = strip(y0 + 218, y0 + 245, 70);
  svg += a.o + b.o;
  // 上條：同一個電容的三個時刻，用虛線對到曲線上的同一點
  const j0 = a.jumps[0], ty = a.head + 32, cup = (x, sick) => { const k = 0.92 - 0.62 * ((a.at(x) - a.full) / (a.low - a.full)); return `<path d="M${x} ${ty + CUP + 2} V${(a.at(x) - 4).toFixed(1)}" stroke="${MUTED}" stroke-width="1.2" stroke-dasharray="2 2"/><circle cx="${x}" cy="${a.at(x).toFixed(1)}" r="3.6" fill="#ffffff" stroke="${sick ? WARM : BLUE}" stroke-width="1.8"/>` + cup24(x - 16, ty, 32, CUP, k, [BLUE_L, BLUE], sick); };
  svg += t(ax + 8, a.head, L('s1'), 11, BLUE, 'start', 700) + cup(x0 + 22) + cup(j0 - 30, true) + cup(j0 + 30) + [0.6, 0.85].map(k => go(j0 - 48, ty + CUP * k, j0 - 61, ty + CUP * k, WARM, 1.5)).join('')
    + go(j0 - 12, ty + 20, j0 + 12, ty + 20, TEAL, 3) + icon('cycle', j0 - 9, a.head - 13, 18, TEAL) + t(j0 + 14, a.head, L('center'), 11.5, TEAL, 'start', 800) + `<path d="M${j0} ${ty + 28} V${a.full - 5}" stroke="${TEAL}" stroke-width="1.4" stroke-dasharray="2 2"/>`;
  svg += t(j0 + 14, a.head + 14, L('lost'), 11, TEAL, 'start', 700); // 刷新的目的，接在「定期刷新」下面；不放進淡紅底帶，免得被讀成底帶的名稱
  // 下條：高溫時漏得更快，刷新更密
  svg += icon('thermometer', ax + 4, b.head - 14, 18, RED) + t(ax + 26, b.head, L('n1'), 11, RED, 'start', 700)
    + t(ax + 8, b.base + 15, L('more'), 11, TEAL, 'start', 700);
  // 控制器發出刷新：虛線接到上條的第一次刷新；手機改直排，這條跨欄的線不帶過去
  svg += `<g class="wide-only"><path d="M${kx + 48} ${ky + 12} H${ax - 14} V${y0 - 7} H${j0} V${y0 - 4}" fill="none" stroke="${TEAL}" stroke-width="1.4" stroke-dasharray="4 3"/>` + arrow(j0, y0 - 6, j0, y0 - 0.5, TEAL, 1.4) + '</g>';
  // 手機：單元與控制器一段，下面兩條座標同寬對齊
  const phone = [`${lx - 1} ${y0 - 1} ${lw + 2} ${lh + 2}`, ...[a, b].map((k, i) => `${i ? '' : 'v'}${ax - 4} ${k.head - 15} ${ar - ax + 5} ${k.base - k.head + 35}`)].join(';');
  return { svg, height: Math.max(y0 + lh, b.base + 20) + 12, phone };
}

// ch24 NAND：四列電荷狀態分布（SLC、MLC、TLC、QLC 分別是 2、4、8、16 個鐘形，圖內不寫峰數），四列共用同寬的電荷範圍（虛線），
// 越往下峰越窄、峰間空隙越窄；右邊是可抹寫次數（逐列變短的長條）與 ECC（資料格後接越來越多的檢查位元，沿用 ECC 圖配色）。都只是示意。
// 左右各自成一塊、列名各寫一次：手機上下排時，右塊的長條仍看得出是哪一種（4.7.0）
function nandStates(spec, en, kit) {
  const { L, t, para, arrow } = tools(spec, en, kit);
  const y0 = 12, px0 = 80, px1 = 354, nx = 384, bx = 422, ex = 524;
  const heads = [[16, 's0', 96, INK, 'start'], [en ? 238 : 234, 's1', en ? 200 : 190, INK, 'middle'], [bx, 's3', 92, TEAL, 'start'], [ex, 'n3', 100, AMBER, 'start']];
  const at = ([x, k, w, c, a]) => para(x, y0 + 12, L(k), w, 11, c, a, 700);
  const hh = Math.max(...heads.map(h => at(h).height));
  let svg = heads.map(h => at(h).svg).join('');
  const r0 = y0 + hh + 14, rh = 56, PK = 34;
  svg += arrow(26, r0 + 4, 26, r0 + 4 * rh - 10, INK, 2);
  svg += `<path d="M${px0} ${r0 - 2} V${r0 + 4 * rh - 6} M${px1} ${r0 - 2} V${r0 + 4 * rh - 6}" stroke="${MUTED}" stroke-dasharray="3 3"/>`;
  const rows = [['slc', 2, 1], ['mlc', 4, 2], ['tlc', 8, 4], ['qlc', 16, 6]], bars = [78, 54, 32, 14];
  let gapQ = null;
  rows.forEach(([k, n, e], i) => {
    const base = r0 + i * rh + 42, pitch = (px1 - px0) / n, hw = pitch * 0.36;
    const c0 = px0 + pitch * 0.5, c1 = c0 + pitch;
    svg += `<rect x="${(c0 + hw).toFixed(1)}" y="${base - PK - 2}" width="${(c1 - hw - c0 - hw).toFixed(1)}" height="${PK + 2}" fill="${AMBER_L}" opacity=".8"/>`;
    svg += Array.from({ length: n }, (_, j) => `<path d="${bell(px0 + pitch * (j + 0.5), hw, PK, base)}" fill="${BLUE_L}" stroke="${BLUE}" stroke-width=".9"/>`).join('') + `<path d="M${px0} ${base} H${px1}" stroke="${INK_2}"/>`;
    svg += t(px0 - 10, base - 10, L(k), 12, INK, 'end', 800) + t(nx, base - 10, L(k), 12, INK, 'start', 800);
    svg += `<rect x="${bx}" y="${base - 22}" width="${bars[i]}" height="16" rx="2" fill="${TEAL_L}" stroke="${TEAL}"/>`;
    svg += `<rect x="${ex}" y="${base - 22}" width="26" height="16" rx="2" fill="${TEAL_L}" stroke="${TEAL}"/>` + Array.from({ length: e }, (_, j) => `<rect x="${ex + 30 + j * 11}" y="${base - 22}" width="8.5" height="16" rx="1" fill="${AMBER_L}" stroke="${AMBER}" stroke-width=".9"/>`).join('');
    if (i === 3) gapQ = [(c0 + c1) / 2, base];
  });
  // 2.37.4：補上座標軸：橫軸是電荷（越往右存的電荷越多），縱軸是單元數；只標名稱，不放刻度數字
  const lastBase = r0 + 3 * rh + 42;
  svg += arrow(px1 - 12, lastBase + 12, px1, lastBase + 12, MUTED, 1.2) + t(px1 - 16, lastBase + 16, L('xq'), 11, MUTED, 'end', 700);
  svg += arrow(px0, r0 + 42, px0, r0 + 2, MUTED, 1.2) + t(px0 + 6, r0 + 8, L('yc'), 11, MUTED, 'start', 700);
  svg += `<path d="M${gapQ[0]} ${gapQ[1] + 2} V${gapQ[1] + 12} H${gapQ[0] + 8}" fill="none" stroke="${AMBER}" stroke-width="1.4"/>` + t(gapQ[0] + 12, gapQ[1] + 16, L('s2'), 11, AMBER, 'start', 700);
  return { svg, height: lastBase + 32, phone: `15 ${y0} 343 ${lastBase + 8};v382 ${y0} 242 ${lastBase - y0 + 4}` };
}

// ch24 三個定量模型：左邊把模型畫出來，右邊列核心關係、假設與工程意義。取代原本三欄的條列加小縮圖，字都保留（4.7.0）。
// 壓降：電流一跳，電感項造成瞬間下陷，之後仍比原本低一截的是電阻項，和電路上的元件同色；
// 熱：曲線是發熱、直線是散熱，低溫交點兩側都會回來，高溫交點以上功率的斜率較大，溫度一路往上；
// ECC：一個碼字裡錯幾個位元的分布，超過更正能力 t 的就是錯誤尾
function layerModels(spec, en, kit) {
  const { L, t, para, arrow } = tools(spec, en, kit);
  const PW = 316, PH = 156, tx = 348, tw = 270, HOT = WARM;
  const ax = (x, y, w, h) => line(`M${x} ${y}V${y + h}H${x + w}`, SLATE, 1.6) + `<path d="M${x} ${y - 3}l-3 6h6zM${x + w + 3} ${y + h}l-6 -3v6z" fill="${SLATE}"/>`;
  const fn = (x, y, w, h, f, c, sw, a = 0, b = 1) => line(Array.from({ length: 49 }, (_, i) => { const u = a + ((b - a) * i) / 48; return `${i ? 'L' : 'M'}${(x + w * u).toFixed(1)} ${(y + h - h * f(u)).toFixed(1)}`; }).join(''), c, sw);
  const pics = [
    y => {
      const cy = y + 32, X0 = 72, X1 = 304, step = 126, v0 = y + 96, v1 = y + 112, vd = y + 142;
      // 電源 → 電阻 → 電感 → 晶片，去耦電容接在晶片旁
      let o = dot(['#ffffff', SLATE], 34, cy, 9, 2) + line(`M30 ${cy}h8M34 ${cy - 4}v8`, SLATE, 1.8) + line(`M43 ${cy}H66`, SLATE, 2) + line(`M66 ${cy}l4 -7 7 14 7 -14 7 14 7 -14 4 7`, '#92400e', 2.6) + line(`M102 ${cy}H138`, SLATE, 2)
        + line(`M138 ${cy}` + 'c0 -13 12 -13 12 0'.repeat(4), VIOLET, 2.6) + line(`M186 ${cy}H262M224 ${cy}v8M224 ${cy + 13}v7M217 ${cy + 20}h14`, SLATE, 2) + line(`M215 ${cy + 8}h18M215 ${cy + 13}h18`, SLATE, 2.6)
        + box('die', 262, cy - 16, 36, 32, 2, 1.6) + [-9, 0, 9].map(d => line(`M298 ${cy + d}h6`, SLATE, 2)).join('');
      o += t(84, cy - 13, L('res'), 11, '#92400e', 'middle', 700) + t(162, cy - 13, L('ind'), 11, VIOLET, 'middle', 700) + t(208, cy + 17, L('decap'), 11, SLATE, 'end', 600);
      // 電流跳一階；電壓跟著下陷。下陷分成兩塊顏色：紫是電感造成的瞬間部分，琥珀是電阻造成、一直都在的部分
      o += line(`M${X0} ${y + 82}H${step}V${y + 66}H${X1}`, SLATE, 2.4) + t(X0 - 6, y + 84, L('current'), 11, SLATE, 'end', 600);
      const dip = `C${step + 7} ${v0} ${step + 8} ${vd} ${step + 17} ${vd}C${step + 28} ${vd} ${step + 28} ${v1 - 3} ${step + 40} ${v1 - 3}C${step + 48} ${v1 - 3} ${step + 48} ${v1} ${step + 58} ${v1}`;
      o += `<rect x="${step + 5}" y="${v0}" width="${X1 - step - 5}" height="${v1 - v0}" fill="#fde68a"/><path d="M${step + 5.5} ${v1}C${step + 9} ${vd - 6} ${step + 11} ${vd} ${step + 17} ${vd}C${step + 26} ${vd} ${step + 27} ${v1 + 8} ${step + 31} ${v1}Z" fill="#c4b5fd"/>`
        + line(`M${X0} ${v0}H${X1}`, '#64748b', 1.4, '4 3') + line(`M${X0} ${v0}H${step}${dip}H${X1}`, HOT, 2.8) + go(step - 5, v0 + 20, step - 5, v0 + 1, HOT, 1.4) + go(step - 5, vd - 20, step - 5, vd - 1, HOT, 1.4) + line(`M${step - 9} ${vd}H${step + 12}`, HOT, 1.2) + t(step - 14, v0 + 28, L('droop'), 11, '#9a3412', 'end', 700)
        + t(step + 74, v0 + 12, L('res'), 11, '#92400e', 'start', 700) + t(step + 38, vd - 4, L('ind'), 11, VIOLET, 'start', 700);
      return o;
    },
    y => {
      // 左：功率隨頻率快速上升
      const a0 = y + 24, ah = 104;
      let o = ax(32, a0, 82, ah) + fn(34, a0, 74, ah, u => 0.05 + 0.85 * u ** 3, HOT, 2.8) + t(36, a0 - 6, L('power'), 11, '#9a3412', 'start', 700) + t(114, a0 + ah + 16, L('freq'), 11, SLATE, 'end', 600);
      // 右：兩線相交於 x = 0.3 與 0.8；中間散熱較大會降回左交點，超過右交點就一路往上
      const X = 146, W = 168, P = u => 0.193 + 0.01098 * Math.exp(5 * u), at = u => [X + W * u, a0 + ah - ah * P(u)], [sx, sy] = at(0.3), [ux, uy] = at(0.8);
      o += `<path d="M${ux.toFixed(1)} ${a0}H${X + W}V${a0 + ah}H${ux.toFixed(1)}Z" fill="#ffe4cc"/>` + line(`M${sx.toFixed(1)} ${sy.toFixed(1)}V${a0 + ah}M${ux.toFixed(1)} ${uy.toFixed(1)}V${a0 + ah}`, '#94a3b8', 1.2, '3 3')
        + ax(X, a0, W, ah) + fn(X, a0, W, ah, u => 1.1 * (u - 0.08), BLUE, 2.6, 0.08, 0.95) + fn(X, a0, W, ah, P, HOT, 2.8, 0, 0.855) + dot([TEAL, TEAL], sx, sy, 5) + ring(ux, uy, 8);
      // 溫度軸上的箭頭：往穩定交點靠攏、超過右交點則遠離
      const ay = a0 + ah - 8;
      o += go(X + 8, ay, sx - 6, ay, TEAL, 2) + go(ux - 10, ay, sx + 6, ay, TEAL, 2) + go(ux + 5, ay, X + W - 3, ay, HOT, 2.2);
      return o + t(ux - 12, a0 + 8, L('heat'), 11, BLUE, 'end', 700) + t(sx - 34, sy - 14, L('power'), 11, '#9a3412', 'start', 700) + t(X + W + 2, a0 + ah + 16, L('temp'), 11, SLATE, 'end', 600);
    },
    y => {
      // 上：一個碼字，8 個資料位元加 4 個檢查位元（2^4 ≥ 8 + 4 + 1，與旁邊的漢明界一致）；下：錯幾個位元的分布
      const cx = 44, P = 20, b0 = y + 60, bh = 72;
      let o = Array.from({ length: 12 }, (_, i) => box(i < 8 ? 'die' : 'res', cx + i * P + (i > 7 ? 5 : 0), y + 24, 16, 14, 1.5)).join('') + t(cx + 4 * P - 2, y + 18, L('data'), 11, TEAL, 'middle', 700) + t(cx + 10.5 * P + 3, y + 18, L('check'), 11, '#92400e', 'middle', 700);
      o += ax(cx - 8, b0, 270, bh) + [0.62, 0.96, 0.78, 0.5, 0.29, 0.16, 0.08].map((v, i) => box(i < 4 ? 'hbm' : 'hot', cx + 4 + i * 36, b0 + bh - v * (bh - 14), 24, v * (bh - 14), 1.5)).join('');
      const lx = cx + 4 + 4 * 36 - 6;
      return o + line(`M${lx} ${b0 + 2}V${b0 + bh}`, TEAL, 2.4, '5 3') + t(lx - 5, b0 + 4, L('t'), 13, TEAL, 'end', 800) + go(lx + 6, b0 + 26, lx + 60, b0 + 26, HOT, 2.2) + t(lx + 6, b0 + 16, L('tail'), 11, '#9a3412', 'start', 700) + t(cx + 262, b0 + bh + 16, L('errs'), 11, SLATE, 'end', 600);
    }
  ];
  const rows = [['a', 'relation', 'limit', 'implication'], ['b', 'relation', 'assumes', 'implication'], ['c', 'relation', 'assumes', 'implication']];
  let y = 12, svg = '';
  const phone = [];
  rows.forEach(([id, ...keys], i) => {
    const kw = en ? 80 : 58, title = para(0, 0, L(id), tw, 13, TEAL, 'start', 700), text = keys.map((_, k) => para(0, 0, L(id + k), tw - kw, 11.5, INK, 'start', 600));
    const all = title.height + 10 + text.reduce((s, p) => s + p.height + 12, -12), h = Math.max(PH, all + 20);
    svg += card(16, y, 608, h) + `<rect x="17" y="${y + 1}" width="${PW - 1}" height="${h - 2}" rx="7" fill="${LIGHT}"/>` + pics[i](y + (h - PH) / 2);
    let yy = y + (h - all) / 2 + 11;
    svg += para(tx, yy, L(id), tw, 13, TEAL, 'start', 700).svg;
    yy += title.height + 8;
    keys.forEach((k, j) => {
      svg += `<path d="M${tx} ${(yy - 14).toFixed(1)} H${tx + tw - 6}" stroke="#e2e8f0"/>` + t(tx, +yy.toFixed(1), L(k), 11, INK_2, 'start', 600) + para(tx + kw, +yy.toFixed(1), L(id + j), tw - kw, 11.5, INK, 'start', 600).svg;
      yy += text[j].height + 12;
    });
    phone.push(`19 ${Math.round(y + (h - PH) / 2) + 3} ${PW - 5} ${PH - 6}`, `${tx - 4} ${Math.round(y + (h - all) / 2 - 4)} ${tw + 4} ${Math.round(all + 6)}`);
    y += h + 12;
  });
  return { svg, height: y, phone: phone.join(';') };
}

export const PICTORIALS = {
  droopMiss, stretchPeriod, wrongSum, residueCheck, readDisturb, blockCopy,
  eccSoftErrors, steppingLayers, dramRefresh, rowHammer, nandStates, chipTuning, coDesignTiles, layerModels
};
