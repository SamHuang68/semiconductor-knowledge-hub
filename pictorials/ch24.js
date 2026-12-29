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
import { box, shape, dot, line, go, bad, good, ring, axes, plot, heat, SLATE, WARM } from './scenes.js';

// ── 小場景（4.5.0）：軟硬體協同。共用的小零件：記憶單元、時脈、感測燈、溫度計 ──
const at24 = (x, y, s, svg) => `<g transform="translate(${x} ${y}) scale(${s})">${svg}</g>`;
// 記憶單元畫成小杯子，水位是電荷；f 是剩下的比例
const cup24 = (x, y, w, h, f, c = ['#99f6e4', TEAL], low = false) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#ffffff"/>` + (f > 0 ? `<rect x="${x}" y="${(y + h * (1 - f)).toFixed(1)}" width="${w}" height="${(h * f).toFixed(1)}" rx="${f > 0.85 ? 2 : 0}" fill="${c[0]}"/>` : '') + `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="none" stroke="${low ? WARM : c[1]}" stroke-width="1.3"/>`;
// 時脈：ps 是每個半週期的寬度
const clock24 = (x, y, h, ps, c = SLATE, sw = 2.4) => { let up = false, xx = x, d = `M${x} ${y + h}`; ps.forEach(p => { up = !up; d += `V${up ? y : y + h}H${(xx += p)}`; }); return line(d, c, sw); };
const thermo24 = (x, y, h, f, c) => box(['#ffffff', SLATE], x - 3.5, y, 7, h - 5, 3.5) + dot([c, SLATE], x, y + h - 6, 6) + line(`M${x} ${y + h - 8}V${y + 4 + (1 - f) * (h - 18)}`, c, 3.4);
const dip24 = (x, y, w) => `M${x} ${y}H${x + w * 0.3}C${x + w * 0.36} ${y} ${x + w * 0.37} ${y + 24} ${x + w * 0.43} ${y + 24}C${x + w * 0.5} ${y + 24} ${x + w * 0.5} ${y - 3} ${x + w * 0.6} ${y - 3}C${x + w * 0.67} ${y - 3} ${x + w * 0.67} ${y + 1} ${x + w * 0.76} ${y + 1}H${x + w}`;

// 供電網路：電阻與電感串在電源和晶片之間；電流一跳，電壓先往下掉一段（電感項），穩定後仍比原本低一點（電阻項）
const pdnDroop = () => dot(['#ffffff', SLATE], 14, 22, 7, 2) + line('M11 22h6M14 19v6', SLATE, 1.8) + line('M21 22H30l3 -6 5 12 5 -12 5 12 5 -12 3 6h7', SLATE, 2) + line('M63 22c0 -9 9 -9 9 0c0 -9 9 -9 9 0c0 -9 9 -9 9 0h22', SLATE, 2) + line('M101 22v7M95 29h12M95 33h12M101 33v7M96 40h10', SLATE, 2)
  + box('die', 114, 10, 26, 24, 2) + [15, 22, 29].map(y => line(`M110 ${y}h4M140 ${y}h4`, SLATE, 1.6)).join('') + line('M62 46V84', '#94a3b8', 1.4, '3 3') + line('M10 60H62V48H140', '#64748b', 2.2) + line('M10 66H140', '#94a3b8', 1.2, '4 3') + line('M10 66H62C68 66 69 84 76 84C83 84 84 68 92 68C99 68 99 72 107 72H140', WARM, 2.8);
// 左：功耗隨頻率快速上升；右：發熱（彎的）與散熱（直的）兩條線相交，超過第二個交點就壓不住
const powerHeat = () => axes(10, 12, 50, 66) + plot(12, 16, 46, 60, t => 0.06 + 0.9 * t ** 3, WARM, 2.8) + axes(82, 12, 56, 66) + line('M84 74L136 22', BLUE, 2.6) + line('M84 62C104 58 118 50 126 32C129 26 131 20 132 14', WARM, 2.8) + dot(['#ffffff', TEAL], 99, 58.5, 4, 2.4) + ring(127, 31, 7);
// 資料加檢查位元；一次錯幾個位元的機率往右遞減，超過可更正的上限就是錯誤尾
const errorTail = () => Array.from({ length: 13 }, (_, i) => box(i < 8 ? 'die' : 'res', 10 + i * 10, 8, 8, 9, 1)).join('') + axes(12, 26, 124, 54) + [0.62, 0.96, 0.78, 0.5, 0.29, 0.16, 0.08].map((v, i) => box(i < 4 ? 'hbm' : 'hot', 17 + i * 16, 79 - v * 48, 11, v * 48, 1)).join('') + line('M79.5 24V80', TEAL, 2.2, '4 3') + go(84, 34, 112, 34, WARM, 2);

// 電壓瞬間掉到下限以下，資料比時脈邊緣晚到
const droopMiss = () => line(dip24(8, 14, 134), WARM, 2.8) + line('M8 30H142', '#64748b', 1.6, '5 3') + clock24(8, 48, 12, [30, 30, 30, 30, 14]) + line('M68 44V84', SLATE, 1.8, '3 3') + line('M8 82H82l6 -12H136', BLUE, 2.8) + line('M8 70H82l6 12H136', BLUE, 2.8) + bad(112, 76, 7);
// 偵測到壓降就把這一個時脈週期拉長，資料趕得上
const stretchPeriod = () => line(dip24(8, 14, 134), WARM, 2.8) + line('M8 30H142', '#64748b', 1.6, '5 3') + clock24(8, 48, 12, [30, 60, 24, 20]) + go(68, 54, 42, 54, TEAL, 1.8) + go(68, 54, 94, 54, TEAL, 1.8) + line('M98 44V84', SLATE, 1.8, '3 3') + line('M8 82H78l6 -12H136', BLUE, 2.8) + line('M8 70H78l6 12H136', BLUE, 2.8) + good(112, 76, 7);
const alu24 = (x, y, s = 1, m = 'steel') => at24(x, y, s, shape(m, 'M0 0H22L27 9L32 0H54L44 28H10Z', 1.6) + line('M22 15h10M27 10v10', SLATE, 2.4));
const bits24 = (x, y, on, wrong = -1) => on.map((v, i) => box(i === wrong ? 'hot' : v ? ['#0f766e', '#0f766e'] : ['#ffffff', TEAL], x + i * 9, y, 7, 9, 1)).join('');
// 加法器算錯了，旁邊的警示燈卻沒亮
const wrongSum = () => bits24(14, 8, [1, 0, 1, 1]) + bits24(62, 8, [0, 1, 1, 0]) + line('M32 18v9M80 18v9', SLATE, 2) + alu24(29, 28, 1) + go(56, 58, 56, 68, SLATE, 2) + bits24(34, 70, [1, 1, 0, 0, 1], 2) + ring(55.5, 74.5, 10)
  + line('M112 60v-18a10 10 0 0 1 20 0v18Z', '#94a3b8', 2.4) + shape(['#e2e8f0', '#94a3b8'], 'M112 60V44a10 10 0 0 1 20 0v16Z') + box('steel', 107, 60, 30, 6, 1);
// 旁路用餘數再驗一次，兩邊不一致就舉旗
const residueCheck = () => alu24(8, 10, 0.95) + alu24(78, 12, 0.62, ['#ccfbf1', TEAL]) + line('M34 4v6M52 4v6M88 6v6M102 6v6', SLATE, 2) + go(34, 38, 34, 50, SLATE, 2) + bits24(12, 52, [1, 1, 0, 0, 1], 2) + line('M34 62v12H54', SLATE, 2) + line('M95 31v26H82', TEAL, 2) + go(54, 74, 60, 74, SLATE, 2) + shape(['#ffffff', TEAL], 'M74 58l15 15 -15 15 -15 -15Z', 2) + line('M68 70h12M68 76h12M77 66l-6 14', WARM, 2)
  + go(90, 73, 108, 73, WARM, 2.2) + line('M116 84V40', SLATE, 2.4) + shape([WARM, WARM], 'M117 40h24l-7 8 7 8h-24Z');
const bell24 = (c, w, h, base) => `M${c - w} ${base}C${c - w / 2} ${base} ${c - w / 3} ${base - h} ${c} ${base - h}S${c + w / 2} ${base} ${c + w} ${base}`;
// 同一頁一直讀，相鄰頁的電荷分布往右漂過讀取電壓
const readDisturb = () => [0, 1, 2].map(r => box(r === 1 ? 'res' : 'steel', 30, 8 + r * 11, 82, 8, 1) + [0, 1, 2, 3, 4, 5].map(c => box(r === 1 ? ['#ffffff', '#b45309'] : ['#fdba74', WARM], 35 + c * 13, 9.5 + r * 11, 8, 5, 1, 1)).join('')).join('') + [0, 1, 2].map(i => go(8 + i * 7, 23, 14 + i * 7, 23, '#b45309', 1.8)).join('') + go(120, 20, 120, 11, WARM, 1.8) + go(120, 26, 120, 35, WARM, 1.8)
  + line('M8 82H142', SLATE, 1.8) + line(bell24(40, 26, 32, 82), '#94a3b8', 2, '4 3') + `<path d="${bell24(56, 30, 30, 82)}" fill="#fdba74" fill-opacity=".55" stroke="${WARM}" stroke-width="2.4"/>` + `<path d="${bell24(112, 24, 32, 82)}" fill="#bae6fd" stroke="${BLUE}" stroke-width="2"/>` + line('M74 44V86', TEAL, 2.4, '4 3') + go(38, 46, 54, 46, WARM, 2);
// 還讀得出來時就在背景整塊搬走，新區塊裡電荷重新寫滿
const blockCopy = () => [[8, true], [92, false]].map(([x, old]) => box('steel', x, 10, 50, 70, 3) + [0, 1, 2, 3].flatMap(r => [0, 1, 2].map(c => cup24(x + 5 + c * 14.5, 15 + r * 16, 11, 13, old ? [0.45, 0.6, 0.35, 0.55][(r * 2 + c) % 4] : 0.92, ['#99f6e4', TEAL], old))).join('')).join('') + [27, 45, 63].map(y => go(63, y, 87, y, TEAL, 2.4)).join('');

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

// ch24 Row Hammer：A 字元線一直收到存取脈衝，上下相鄰列的電荷水位往下掉；從 A 分出兩條：B 相鄰列的資料翻轉（安全問題）、
// C DRAM 和記憶體控制器偵測後刷新相鄰列，把水位補滿。技術審查修正：刷新救不回已翻轉的位元，所以 C 裡沒有翻轉格；不寫 0、1，不標次數
function rowHammer(spec, en, kit) {
  const { L, t, para, breakAt, arrow, mark, icon } = tools(spec, en, kit);
  const y0 = 12, ax = 16, aw = 262, CW = 18, CH = 19, AMB = ['#fde68a', AMBER];
  // 五列單元：中間是一直被存取的列；near 是相鄰列剩下的水位（各格不同），flip 是已翻轉的格
  const grid = (x, y, near, flip = () => false, CH = 19) => Array.from({ length: 5 }, (_, r) => {
    const ch = CH - 4, mid = +(y + r * CH + ch / 2).toFixed(1), hot = r === 2, side = r === 1 || r === 3;
    return `<path d="M${x - 8} ${mid} H${x + 8 * CW}" stroke="${hot ? AMBER : '#94a3b8'}" stroke-width="${hot ? 2.4 : 1.2}"/>` + Array.from({ length: 8 }, (_, c) => (flip(r, c) ? cup24(x + c * CW, y + r * CH, 14, ch, 0.12, ['#fdba74', RED], true) : cup24(x + c * CW, y + r * CH, 14, ch, hot ? 0.92 : side ? near((r * 5 + c * 3) % 7) : 0.92, hot ? AMB : [TEAL_L, TEAL], side && near(0) < 0.9))).join('');
  }).join('');
  const drained = k => [0.62, 0.45, 0.56, 0.38, 0.5, 0.66, 0.42][k];
  let svg = '';
  // B：水位掉得太低，讀出來就變成另一個值
  const bx = 306, bw = 318, tx = bx + 188, tw = bw - 194;
  const fp = para(0, 0, L('flip'), tw, 11.5, RED, 'start', 700), sp = para(0, 0, L('security'), tw - 28, 11, INK, 'start', 700), atp = breakAt(0, 0, L('attack'), '修改', tw, 11, INK_2, 'start', 400);
  const bh = Math.max(20 + 5 * CH, 24 + fp.height + Math.max(30, sp.height + 14) + atp.height + 4);
  svg += card(bx, y0, bw, bh, '#ffffff', RED) + mark(bx + 16, y0 + 18, 'B') + grid(bx + 36, y0 + (bh - 5 * CH + 4) / 2, drained, (r, c) => r === 1 && c === 5) + ring(bx + 36 + 5 * CW + 7, +(y0 + (bh - 5 * CH + 4) / 2 + CH + 7.5).toFixed(1), 13);
  let ty = y0 + 22; svg += para(tx, ty, L('flip'), tw, 11.5, RED, 'start', 700).svg; ty += fp.height + 2;
  svg += icon('lock', tx - 3, ty - 6, 22, RED) + `<path d="M${tx + 5} ${ty + 4} l4 4 l-3 3 l5 5" fill="none" stroke="#ffffff" stroke-width="2.2"/><path d="M${tx + 5} ${ty + 4} l4 4 l-3 3 l5 5" fill="none" stroke="${RED}" stroke-width="1.2"/>` + para(tx + 26, ty + 9, L('security'), tw - 28, 11, INK, 'start', 700).svg;
  ty += Math.max(30, sp.height + 14);
  svg += breakAt(tx, ty, L('attack'), '修改', tw, 11, INK_2, 'start', 400).svg;
  // C：偵測到就把相鄰兩列多刷新一次，水位補滿
  const cy0 = y0 + bh + 12, wp = para(0, 0, L('who'), tw, 11, INK, 'start', 700), dfp = para(0, 0, L('defend'), tw, 11, TEAL, 'start', 700);
  const chh = Math.max(20 + 5 * CH, 52 + wp.height + dfp.height + 8), cg = cy0 + (chh - 5 * CH + 4) / 2;
  svg += card(bx, cy0, bw, chh, '#ffffff', TEAL) + mark(bx + 16, cy0 + 18, 'C') + grid(bx + 36, cg, () => 0.92) + [1, 3].map(r => icon('cycle', bx + 8, +(cg + r * CH - 1).toFixed(1), 17, TEAL)).join('')
    + [1, 3].flatMap(r => [0, 2, 4, 6].map(c => arrow(bx + 43 + c * CW, cg + r * CH + 13, bx + 43 + c * CW, cg + r * CH + 4, '#115e59', 1.6))).join('');
  const block = (chh - (30 + wp.height + dfp.height)) / 2;
  svg += chipBox(tx, cy0 + block + 2, 30, 17, BLUE) + `<path d="M${tx + 32} ${cy0 + block + 10} h8" stroke="${INK_2}" stroke-width="1.8"/>` + chipBox(tx + 42, cy0 + block + 2, 30, 17, INK_2) + para(tx, cy0 + block + 38, L('who'), tw, 11, INK, 'start', 700).svg + para(tx, cy0 + block + 40 + wp.height, L('defend'), tw, 11, TEAL, 'start', 700).svg;
  // A：脈衝一個接一個進入中間那條字元線，上下相鄰列往被存取的列漏電。單元畫得比右邊高，讓水位看得清楚；左格與右邊兩格等高
  const hp = para(0, 0, L('hammer'), aw - 24, 11.5, AMBER, 'start', 700), dp = para(0, 0, L('disturb'), aw - 24, 11, INK_2, 'start'), ah = cy0 + chh - y0, HA = Math.min(32, (ah - 64 - hp.height - dp.height) / 5), gx = ax + 102, gy = y0 + 42, hy = gy + 2.5 * HA - 2;
  svg += card(ax, y0, aw, ah, '#ffffff', AMBER) + mark(ax + 16, y0 + 18, 'A') + t(ax + 32, y0 + 22, L('name'), 13, INK, 'start', 800)
    + `<g transform="translate(${ax + 136} ${y0 + 5}) rotate(28)"><rect x="0" y="0" width="17" height="9" rx="2" fill="${MUTED}" stroke="${INK_2}"/><path d="M8.5 9 V25" stroke="${INK_2}" stroke-width="2.6" stroke-linecap="round"/></g>`
    + grid(gx, gy, drained, undefined, HA) + `<path d="M${ax + 10} ${hy + 8} ${[0, 1, 2, 3, 4].map(() => 'h5 v-17 h6 v17').join(' ')} h4" fill="none" stroke="${AMBER}" stroke-width="2.2" stroke-linejoin="round"/>` + arrow(gx - 23, hy, gx - 6, hy, AMBER, 2.4);
  svg += [1, 3, 5, 7].map(c => { const x = gx + c * CW - 2; return arrow(x, gy + 2 * HA - 12, x, gy + 2 * HA + 3, RED, 1.8) + arrow(x, gy + 3 * HA + 8, x, gy + 3 * HA - 7, RED, 1.8); }).join('');
  svg += para(ax + 12, gy + 5 * HA + 15, L('hammer'), aw - 24, 11.5, AMBER, 'start', 700).svg + para(ax + 12, gy + 5 * HA + 17 + hp.height, L('disturb'), aw - 24, 11, INK_2, 'start').svg;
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
    () => thermo24(12, 10, 38, 0.3, BLUE) + thermo24(12, 48, 38, 0.95, WARM) + cup24(28, 12, 18, 24, 0.8) + cup24(28, 52, 18, 24, 0.35, ['#99f6e4', TEAL], true) + go(37, 38, 37, 44, BLUE, 1.6) + go(33, 78, 33, 86, WARM, 2) + go(42, 78, 42, 86, WARM, 2)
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
// 剖面裡電晶體是基板上的薄層，上面疊多層金屬。取代原本兩欄的方框圖，八項說明都改用正文原句保留
function steppingLayers(spec, en, kit) {
  const { L, t, para, arrow, lead } = tools(spec, en, kit);
  const y0 = 12, HOT = '#dc2626';
  const panel = (x, kind) => {
    const letter = kind === 'letter';
    const title = para(x + 148, y0 + 20, L(letter ? 'letter' : 'number'), 280, 12, INK, 'middle', 700);
    const sy = y0 + 20 + title.height + 8;
    let o = title.svg;
    // 剖面：基板、電晶體薄層、六層金屬
    o += `<rect x="${x + 14}" y="${sy + 66}" width="150" height="16" fill="${SI}" stroke="${INK_2}"/>`;
    o += `<rect x="${x + 14}" y="${sy + 58}" width="150" height="8" fill="${TEAL_L}" stroke="${letter ? HOT : TEAL}" stroke-width="${letter ? 2 : 1}"/>` + [30, 62, 94, 126].map(dx => `<rect x="${x + dx}" y="${sy + 55}" width="8" height="3" fill="${METAL_GATE}"/>`).join('');
    for (let k = 0; k < 6; k++) {
      const yk = sy + 48 - k * 9, red = letter ? k < 4 : k >= 4;
      o += `<rect x="${x + 14}" y="${yk}" width="150" height="9" fill="#f1f5f9" stroke="${INK_2}" stroke-width=".5"/>` + [24, 56, 92, 128].map(dx => `<rect x="${x + dx + (k % 2) * 8}" y="${yk + 3}" width="${20 - (k % 3) * 4}" height="3" fill="${red ? '#fecaca' : COPPER}" stroke="${red ? HOT : RED}" stroke-width=".4"/>`).join('');
      if (red) o += `<rect x="${x + 14}" y="${yk}" width="150" height="9" fill="none" stroke="${HOT}" stroke-width="1.4"/>`;
    }
    if (!letter) {
      // 備用的邏輯閘（虛線）預先做在電晶體層；新的金屬連線（紅色虛線）只在上層，經由通孔接下去
      o += [44, 112].map(dx => `<rect x="${x + dx}" y="${sy + 58}" width="12" height="8" fill="none" stroke="${HOT}" stroke-dasharray="2 1.5"/>`).join('') + `<path d="M${x + 118} ${sy + 58} V${sy + 21}" stroke="${COPPER}" stroke-width="2.4"/><path d="M${x + 118} ${sy + 21} V${sy + 8} H${x + 150}" fill="none" stroke="${HOT}" stroke-width="1.6" stroke-dasharray="4 2"/>`;
    }
    // 光罩：同樣大小，下層那疊張數多
    const deck = (dx, dy, n, red) => Array.from({ length: n }, (_, i) => `<rect x="${x + dx + i * 2}" y="${dy - i * 3}" width="34" height="20" rx="1.5" fill="${red(i) ? '#fee2e2' : '#ffffff'}" stroke="${red(i) ? HOT : INK_2}" stroke-width=".9"/>`).join('');
    o += deck(196, sy + 66, 10, () => letter) + deck(246, sy + 34, 4, i => letter ? i < 2 : i >= 2);
    o += lead(x + 166, sy + 62, x + 194, sy + 70) + lead(x + 166, sy + 26, x + 244, sy + 40);
    return { svg: o, sy };
  };
  const a = panel(16, 'letter'), b = panel(328, 'number');
  const sy = a.sy, ly = sy + 104;
  // 左：字母改變；右：數字改變（各自的說明，正文原句）
  const block = (cx, rows) => { let yy = ly, o = ''; rows.forEach(([text, size, color, weight]) => { const p = para(cx, yy, text, 280, size, color, 'middle', weight); o += p.svg; yy += p.height + 2; }); return { svg: o, y: yy }; };
  const lb = block(164, [[L('letterDo'), 10.5, INK, 600], [L('remade'), 10.5, HOT, 700]]);
  const rb = block(476, [[L('numberDo'), 10.5, INK, 600], [L('fewMasks'), 10.5, HOT, 700], [L('connect'), 10.5, INK_2, 400], [L('save'), 10.5, GREEN, 700]]);
  const pH = Math.max(lb.y, rb.y) - y0 + 4;
  let svg = card(16, y0, 296, pH) + card(328, y0, 296, pH) + a.svg + b.svg + lb.svg + rb.svg;
  // 層與光罩的名稱：放在兩張卡片下方一列，以色塊對應
  let y = y0 + pH + 22;
  const legend = [[TEAL_L, TEAL, 'transistors', ''], ['#f1f5f9', INK_2, 'metal', ''], ['#ffffff', INK_2, 'masks', ''], ['none', HOT, 'spare', ' stroke-dasharray="2 1.5"']];
  const lg = legend.map(([, , k]) => para(0, 0, L(k), 124, 10.5, INK_2, 'start', 600).height);
  svg += legend.map(([f, s, k, dash], i) => `<rect x="${24 + i * 152}" y="${y - 10}" width="16" height="12" rx="2" fill="${f}" stroke="${s}"${dash}/>` + para(46 + i * 152, y, L(k), 124, 10.5, INK_2, 'start', 600).svg).join('');
  y += Math.max(...lg) - 13.65;
  const most = para(24, y + 20, en ? `${L('transMasks')} ${L('mostMasks')}, ${L('longest')}` : `${L('transMasks')}${L('mostMasks')}，${L('longest')}`, 590, 10.5, INK_2, 'start');
  svg += most.svg;
  // 下方時間軸：晶圓先停在金屬層之前，修正版光罩一到就繼續生產
  y += 20 + most.height + 22;
  svg += `<path d="M16 ${y - 14} H624" stroke="${LINE}"/>`;
  svg += [0, 1, 2].map(i => `<ellipse cx="${40 + i * 12}" cy="${y + 14}" rx="12" ry="5" fill="#e2e8f0" stroke="${INK_2}"/>`).join('') + `<path d="M${88} ${y} V${y + 28}" stroke="${HOT}" stroke-width="2.4"/>`;
  const park = para(100, y + 6, L('park'), 200, 10.5, INK, 'start', 600);
  svg += park.svg + `<rect x="318" y="${y}" width="30" height="18" rx="1.5" fill="#fee2e2" stroke="${HOT}"/>` + arrow(352, y + 9, 376, y + 9);
  const arrive = para(384, y + 6, L('arrive'), 236, 10.5, INK, 'start', 600);
  svg += arrive.svg;
  y += Math.max(park.height, arrive.height, 28) + 14;
  svg += t(320, y, L('vary'), 10.5, MUTED, 'middle');
  return { svg, height: y + 10 };
}

// ch24 DRAM 刷新：左邊是 1T1C 單元（電容內的水位代表電荷）與記憶體控制器；右邊上下兩條電荷—時間示意（不加刻度）：
// 常溫一條、高溫一條（漏得更快、刷新更密），兩條都不碰到淡紅底帶。技術審查修正：刷新是分散進行的，
// 所以「刷新期間記憶體無法正常存取」寫在控制器旁，不畫成對齊鋸齒的灰塊；兩條分開畫，不疊在同一組座標
function dramRefresh(spec, en, kit) {
  const { L, t, para, arrow, icon } = tools(spec, en, kit);
  const y0 = 12, lx = 16, lw = 180;
  // 1T1C：位元線、字元線、開關與電容
  const bx = lx + 20, cy = y0 + 54;
  let svg = `<path d="M${bx} ${y0 + 14} V${y0 + 108}" stroke="${AMBER}" stroke-width="2"/><path d="M${bx - 10} ${y0 + 24} H${lx + lw - 16}" stroke="${BLUE}" stroke-width="2"/>`
    + `<path d="M${bx} ${cy} H${bx + 22} M${bx + 54} ${cy} H${bx + 72} V${cy + 16}" fill="none" stroke="${INK_2}" stroke-width="1.5"/><rect x="${bx + 22}" y="${cy - 10}" width="32" height="20" rx="3" fill="${BLUE_L}" stroke="${BLUE}"/><path d="M${bx + 38} ${cy - 10} V${y0 + 24}" stroke="${BLUE}" stroke-width="1.5"/>`;
  const cx = bx + 58, ct = cy + 16, chh = 46;
  svg += `<rect x="${cx}" y="${ct + chh * 0.32}" width="28" height="${chh * 0.68}" fill="${BLUE_L}"/><path d="M${cx} ${ct} V${ct + chh} H${cx + 28} V${ct}" fill="none" stroke="${BLUE}" stroke-width="1.6"/>`
    + `<path d="M${cx + 4} ${ct + chh * 0.32} h20" stroke="${BLUE}" stroke-dasharray="2 2"/><path d="M${cx + 14} ${ct + chh} v6 M${cx + 6} ${ct + chh + 6} h16 M${cx + 9} ${ct + chh + 9} h10" stroke="${INK_2}" stroke-width="1.2"/>`
    + t(cx + 34, ct + 20, L('cap'), 10.5, BLUE, 'start', 700);
  const s0 = para(lx + lw / 2, ct + chh + 28, L('s0'), lw - 16, 10.5, INK, 'middle', 700);
  svg += s0.svg;
  // 記憶體控制器：讀出每一列資料、寫回補充電荷；刷新期間記憶體無法正常存取
  const ky = ct + chh + 34 + s0.height;
  const cp = para(lx + 12, ky + 42, L('ctrl'), lw - 24, 10.5, INK, 'start', 700);
  svg += chipBox(lx + 20, ky, 40, 24, INK_2) + cp.svg;
  let yy = ky + 42 + cp.height + 6;
  const s2 = para(lx + 12, yy + 10, L('s2'), lw - 24, 10.5, TEAL, 'start', 700);
  yy += 10 + s2.height;
  const n2 = para(lx + 12, yy + 1, L('n2'), lw - 24, 10, INK_2, 'start');
  yy += 1 + n2.height;
  svg += s2.svg + n2.svg + arrow(lx + 24, yy - 6, lx + 24, yy + 6, TEAL, 1.2);
  const s3 = para(lx + 12, yy + 18, L('s3'), lw - 24, 10.5, TEAL, 'start', 700);
  yy += 18 + s3.height;
  const na = para(lx + 12, yy + 10, L('noAccess'), lw - 24, 10, RED, 'start', 600);
  svg += s3.svg + na.svg;
  const lh = yy + 10 + na.height - y0;
  svg = card(lx, y0, lw, lh, LIGHT, LINE) + svg;
  // 右：兩條電荷—時間示意，鋸齒的下降段是漏電、垂直回升是刷新
  const ax = 214, ar = 616, sh = 104;
  const strip = (k, P) => {
    const top = y0 + 44 + k * (sh + 34), full = top + 14, low = top + 48, band = top + 62, base = top + 78;
    let o = `<rect x="${ax + 2}" y="${band}" width="${ar - ax - 6}" height="12" fill="#fee2e2"/>`
      + arrow(ax, base, ax, top, INK_2, 1.1) + arrow(ax, base, ar, base, INK_2, 1.1) + t(ax + 8, top + 6, L('charge'), 10, INK_2, 'start', 600) + t(ar, base + 14, L('time'), 10, INK_2, 'end', 600);
    let x = ax + 6, d = `M${x} ${full}`;
    const jumps = [];
    while (x + P <= ar - 8) { d += ` L${x + P} ${low} M${x + P} ${full}`; jumps.push(x + P); x += P; }
    d += ` L${ar - 8} ${(full + (low - full) * (ar - 8 - x) / P).toFixed(1)}`;
    o += `<path d="${d}" fill="none" stroke="${BLUE}" stroke-width="1.6"/>` + jumps.map(j => `<path d="M${j} ${low} V${full}" stroke="${TEAL}" stroke-width="2.4"/>`).join('');
    return { o, top, full, low, band, base, jumps };
  };
  const a = strip(0, 92), b = strip(1, 52);
  svg += a.o + b.o;
  // 上條：慢慢漏電、定期刷新；淡紅底帶代表電荷不足
  const j0 = a.jumps[0];
  svg += t(ax + 10, a.top - 10, L('s1'), 10.5, BLUE, 'start', 700) + `<path d="M${ax + 70} ${a.top - 6} L${ax + 62} ${a.full + 20}" stroke="${MUTED}" stroke-dasharray="2 2"/>`;
  svg += icon('cycle', j0 + 44, a.top - 24, 18, TEAL) + t(j0 + 66, a.top - 10, L('center'), 11, TEAL, 'start', 800) + `<path d="M${j0 + 54} ${a.top - 4} L${j0 + 3} ${a.full + 4}" stroke="${TEAL}" stroke-dasharray="2 2"/>`;
  svg += t(ax + 10, a.band - 3, L('lost'), 9.5, RED, 'start', 700);
  // 下條：高溫時漏得更快，刷新更密
  svg += icon('thermometer', ax + 6, b.top - 26, 18, RED) + t(ax + 28, b.top - 12, L('n1'), 10.5, RED, 'start', 700)
    + t(ax + 10, b.base + 16, L('more'), 10.5, TEAL, 'start', 700);
  // 控制器發出刷新：虛線接到上條的第一次刷新
  svg += `<path d="M${lx + 62} ${ky + 12} H${ax - 14} V${a.top - 36} H${j0 + 53} V${a.top - 30}" fill="none" stroke="${TEAL}" stroke-width="1.2" stroke-dasharray="4 3"/>` + arrow(j0 + 53, a.top - 32, j0 + 53, a.top - 25, TEAL, 1.2);
  const H = Math.max(lh, b.base + 22 - y0);
  return { svg, height: y0 + H + 12 };
}

// ch24 NAND：四列電荷狀態分布（SLC、MLC、TLC、QLC 分別是 2、4、8、16 個鐘形，圖內不寫峰數），四列共用同寬的電壓範圍（虛線），
// 越往下峰越窄、峰間空隙越窄；右邊是可抹寫次數（逐列變短的長條）與 ECC（資料格後接越來越多的檢查位元，沿用 ECC 圖配色）。都只是示意
function nandStates(spec, en, kit) {
  const { L, t, para, arrow } = tools(spec, en, kit);
  const y0 = 12, px0 = 136, px1 = 432, bx = 452, ex = 548;
  const hs = [para(0, 0, L('s1'), 260, 10.5, INK, 'middle', 700), para(0, 0, L('s3'), 88, 10, TEAL, 'start', 700), para(0, 0, L('n3'), 76, 10, AMBER, 'start', 700), para(0, 0, L('s0'), 100, 10.5, INK, 'start', 700)];
  const hh = Math.max(...hs.map(p => p.height));
  let svg = para((px0 + px1) / 2, y0 + 12, L('s1'), 260, 10.5, INK, 'middle', 700).svg + para(bx, y0 + 12, L('s3'), 88, 10, TEAL, 'start', 700).svg
    + para(ex, y0 + 12, L('n3'), 76, 10, AMBER, 'start', 700).svg + para(16, y0 + 12, L('s0'), 100, 10.5, INK, 'start', 700).svg;
  const r0 = y0 + hh + 18, rh = 50;
  svg += arrow(36, r0, 36, r0 + 4 * rh - 8, INK, 1.6);
  svg += `<path d="M${px0} ${r0 - 4} V${r0 + 4 * rh} M${px1} ${r0 - 4} V${r0 + 4 * rh}" stroke="${MUTED}" stroke-dasharray="3 3"/>`;
  const rows = [['slc', 2, 1], ['mlc', 4, 2], ['tlc', 8, 4], ['qlc', 16, 6]], bars = [78, 54, 32, 14];
  let gapQ = null;
  rows.forEach(([k, n, e], i) => {
    const base = r0 + i * rh + 38, pitch = (px1 - px0) / n, hw = pitch * 0.36;
    const c0 = px0 + pitch * 0.5, c1 = c0 + pitch;
    svg += `<rect x="${(c0 + hw).toFixed(1)}" y="${base - 30}" width="${(c1 - hw - c0 - hw).toFixed(1)}" height="30" fill="${AMBER_L}" opacity=".7"/>`;
    svg += Array.from({ length: n }, (_, j) => `<path d="${bell(px0 + pitch * (j + 0.5), hw, 28, base)}" fill="${BLUE_L}" stroke="${BLUE}" stroke-width=".9"/>`).join('') + `<path d="M${px0} ${base} H${px1}" stroke="${INK_2}"/>`;
    svg += t(px0 - 14, base - 10, L(k), 11.5, INK, 'end', 800);
    svg += `<rect x="${bx}" y="${base - 20}" width="${bars[i]}" height="12" rx="2" fill="${TEAL_L}" stroke="${TEAL}"/>`;
    svg += `<rect x="${ex}" y="${base - 20}" width="22" height="12" rx="2" fill="${TEAL_L}" stroke="${TEAL}"/>` + Array.from({ length: e }, (_, j) => `<rect x="${ex + 25 + j * 8}" y="${base - 20}" width="6" height="12" rx="1" fill="${AMBER_L}" stroke="${AMBER}" stroke-width=".8"/>`).join('');
    if (i === 3) gapQ = [(c0 + c1) / 2, base - 30];
  });
  // 2.37.4：補上座標軸：橫軸是電荷（越往右存的電荷越多），縱軸是單元數；只標名稱，不放刻度數字
  const lastBase = r0 + 3 * rh + 38;
  svg += arrow(px1 - 10, lastBase + 9, px1 + 2, lastBase + 9, MUTED, 1.1) + t(px1 - 14, lastBase + 13, L('xq'), 10, MUTED, 'end', 700);
  svg += arrow(px0, r0 + 38, px0, r0 + 4, MUTED, 1.1) + t(px0 + 5, r0 + 8, L('yc'), 10, MUTED, 'start', 700);
  const yb = r0 + 4 * rh + 6, gp = para(0, 0, L('s2'), 200, 10.5, AMBER, 'start', 700);
  svg += `<path d="M${gapQ[0]} ${gapQ[1] + 30} L${gapQ[0] + 30} ${yb + 4}" stroke="${AMBER}" stroke-dasharray="2 2"/>` + para(gapQ[0] + 34, yb + 12, L('s2'), 200, 10.5, AMBER, 'start', 700).svg;
  return { svg, height: yb + 12 + gp.height + 6 };
}

export const PICTORIALS = {
  pdnDroop, powerHeat, errorTail, droopMiss, stretchPeriod, wrongSum, residueCheck, readDisturb, blockCopy,
  eccSoftErrors, steppingLayers, dramRefresh, rowHammer, nandStates, chipTuning, coDesignTiles
};
