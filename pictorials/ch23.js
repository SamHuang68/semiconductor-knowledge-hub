// ch23 的段落實物示意圖與小場景繪製函式；共用配色與工具在 pictorials/shared.js，小場景工具在 pictorials/scenes.js。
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
  AMBER,
  PINK,
  RED,
  LIGHT,
  tools,
  waferTop,
  VIOLET,
  GREEN,
  card,
  tick,
  seeded,
  BAD,
  BAD_S,
  toolBox
} from './shared.js';
import { box, shape, dot, line, go, bad, good, ring, wafer, foup, machine, axes, plot, SLATE, WARM } from './scenes.js';

// ── 小場景（4.5.0）：工廠系統。共用的小零件：鎖、沙漏、天車、警示燈塔 ──
const at23 = (x, y, s, svg) => `<g transform="translate(${x} ${y}) scale(${s})">${svg}</g>`;
const lock23 = (x, y, s = 1, c = WARM) => at23(x, y, s, line('M-5 -3v-5a5 5 0 0 1 10 0v5', c, 2.4) + box([c, '#ffffff'], -8, -3, 16, 12, 2, 1) + line('M0 1v4', '#ffffff', 2));
// 沙漏：f 是上半部剩下的比例；沙用完就全在下面
const glass23 = (x, y, h, f, c = WARM) => {
  const w = h * 0.32, m = y + h / 2, up = (h / 2 - 3) * f;
  return shape(['#ffffff', SLATE], `M${x - w} ${y + 2}H${x + w}L${x + 1.4} ${m}L${x + w} ${y + h - 2}H${x - w}L${x - 1.4} ${m}Z`, 1.5)
    + (f > 0.05 ? shape([c, ''], `M${x - w * f + 1} ${m - up}H${x + w * f - 1}L${x} ${m}Z`) : '') + (f < 0.95 ? shape([c, ''], `M${x - w + 2} ${y + h - 3}H${x + w - 2}L${x} ${y + h - 3 - (h / 2 - 5) * (1 - f)}Z`) : '')
    + line(`M${x - w - 2} ${y}H${x + w + 2}M${x - w - 2} ${y + h}H${x + w + 2}`, SLATE, 2.4);
};
// 天車：吊在軌道（y）下面，drop 是晶圓盒放下的距離
const oht23 = (x, y, drop = 0, m = 'steel', lamp = '') => box('dark', x - 11, y - 1, 22, 8, 2) + (drop ? line(`M${x - 6} ${y + 7}v${drop}M${x + 6} ${y + 7}v${drop}`, SLATE, 1.2) : '') + foup(x - 9, y + 7 + drop, 0.45, m) + (lamp ? dot([lamp, lamp], x, y + 3, 2, 0) : '');
const rail23 = (y, x1 = 6, x2 = 144) => line(`M${x1} ${y}H${x2}`, '#64748b', 3.4);
const sheet23 = (x, y, w, h, rows, c = SLATE) => box(['#ffffff', c], x, y, w, h, 2, 1.6) + rows.map((r, i) => line(`M${x + 6} ${y + 10 + (i * (h - 16)) / Math.max(1, rows.length - 1)}h${(w - 12) * r}`, c, 2)).join('');
const stop23 = (x, y, r = 9) => dot([WARM, '#ffffff'], x, y, r, 1.4) + box(['#ffffff', ''], x - r * 0.6, y - 2, r * 1.2, 4);

// 走錯站：途程上輪到第二站（虛線的位置），晶圓盒卻停在第四站的機台前
const wrongStation = () => line('M18 16H132', '#94a3b8', 2.4) + [18, 56, 94, 132].map((x, i) => dot(i === 0 ? [TEAL, TEAL] : ['#ffffff', i === 1 ? TEAL : '#94a3b8'], x, 16, i === 1 ? 7.5 : 6, 2.2)).join('') + dot([TEAL, TEAL], 56, 16, 3)
  + line('M56 26v12', TEAL, 1.8, '3 3') + `<path d="M42 46v28h28V46Z" fill="none" stroke="${TEAL}" stroke-width="1.8" stroke-dasharray="4 3"/>` + box('steel', 112, 36, 32, 44, 3) + box(['#ffffff', SLATE], 118, 42, 20, 14, 2) + foup(84, 48, 0.8) + ring(100, 64, 21);
// 不能進站：機台前的閘桿放下，晶圓盒停在外面
const trackInBlocked = () => machine(96, 20, 46, 58) + foup(10, 38, 1) + go(54, 60, 64, 60, SLATE, 2) + box('dark', 74, 34, 8, 46, 2) + shape(['#ffffff', WARM], 'M70 48h22v9H70Z', 1.6) + line('M74 57l6 -9M83 57l6 -9', WARM, 3) + stop23(78, 26, 10) + line('M6 82H144', '#94a3b8', 2.4);
// 沒通過驗證：驗證單上最後一項空著、沒有核可章
const toolUnqualified = () => machine(10, 26, 58, 52, '#94a3b8') + box('steel', 6, 78, 66, 5) + box(['#ffffff', SLATE], 84, 10, 54, 72, 3, 1.6) + box('dark', 102, 6, 18, 7, 2)
  + [24, 36].map(y => line(`M91 ${y}l3 3 5 -6`, GREEN, 2) + line(`M105 ${y}h26`, SLATE, 2)).join('') + `<circle cx="114" cy="61" r="13" fill="none" stroke="${WARM}" stroke-width="2" stroke-dasharray="4 3"/>` + line('M114 55v7M114 66v.1', WARM, 2.6);
// 不能做這個產品：機台的門關著，晶圓盒被請回去
const productRefused = () => box('steel', 74, 14, 68, 66, 3) + box(['#ffffff', SLATE], 84, 22, 48, 14, 2) + box('dark', 84, 42, 48, 34, 1) + [48, 54, 60, 66, 72].map(y => line(`M86 ${y}h44`, '#94a3b8', 1.4)).join('') + stop23(108, 58, 9)
  + foup(8, 40, 0.9) + line('M50 54h8a8 8 0 0 0 0 -30H40', TEAL, 2.4) + go(42, 24, 32, 24, TEAL, 2.4);
// 版本不對：核准的 Recipe 和機台上的那一份內容不同
const recipeMismatch = () => box([TEAL, TEAL], 14, 10, 46, 9, 2) + sheet23(14, 18, 46, 62, [1, 0.7, 0.9, 0.5, 0.8], TEAL) + box([WARM, WARM], 90, 10, 46, 9, 2) + sheet23(90, 18, 46, 62, [1, 0.7, 0.4, 0.9, 0.8], WARM)
  + line('M67 44h16M67 52h16M80 38l-10 20', WARM, 2.6) + ring(113, 55, 17);
// 不能開始：開始鍵被鎖住
const startLocked = () => box('steel', 22, 10, 106, 72, 5) + box(['#ffffff', SLATE], 32, 18, 54, 22, 2) + line('M38 25h28M38 32h18', '#94a3b8', 2) + dot(['#cbd5e1', '#94a3b8'], 104, 29, 6) + dot(['#e2e8f0', '#94a3b8'], 75, 60, 17, 2.4) + shape(['#cbd5e1', '#94a3b8'], 'M69 50v20l17 -10Z') + lock23(88, 66, 1.3);
// 等待時間用完：沙漏上半部已空，或晶圓盒掛上了 Hold 的吊牌
const qtimeSpent = () => glass23(36, 10, 70, 0, WARM) + foup(74, 28, 1.25) + line('M118 46c8 0 8 4 8 8', WARM, 1.8) + shape(['#ffffff', WARM], 'M120 54h12l4 5v20h-20V59Z', 1.8) + dot([WARM, WARM], 126, 60, 1.6, 0) + line('M121 67h10M121 73h7', WARM, 2);
// 不能繼續：整批鎖在貨架上，往下一站的路斷開
const lotHeld = () => box('steel', 10, 12, 62, 70, 2) + box(['#ffffff', SLATE], 15, 17, 52, 60, 1) + line('M15 70H67', SLATE, 3) + foup(22, 29, 0.95) + line('M22 52H60', WARM, 3, '5 2') + lock23(41, 54, 1.25)
  + go(78, 48, 92, 48, '#94a3b8', 2.4) + stop23(104, 48, 9) + line('M118 48h6', '#94a3b8', 2.4, '3 3') + machine(126, 34, 18, 44);
// 碰過銅的晶圓盒：盒上沾著銅原子
const copperCarrier = () => foup(48, 20, 1.35, 'cu') + [[34, 30], [28, 48], [36, 66], [116, 28], [124, 44], [112, 62], [20, 36], [132, 58]].map(([x, y], i) => dot('cu', x, y, i % 2 ? 3.2 : 4.2)).join('') + [[42, 38], [40, 58], [108, 40]].map(([x, y]) => dot('cu', x, y, 2.4)).join('');
// 不能放上前段機台：岔路上，銅盒只能走往後段
const frontEndRefuse = () => machine(98, 14, 44, 30, GREEN) + box('cu', 98, 54, 44, 28, 3) + box(['#ffffff', '#c2410c'], 105, 60, 30, 10, 2) + foup(8, 36, 0.85, 'cu') + line('M46 54H58L70 30H76', '#94a3b8', 2.6, '4 3') + stop23(82, 29, 9) + line('M58 54L68 68H84', TEAL, 2.6) + go(82, 68, 95, 68, TEAL, 2.6);

// 幫浦的振動感測器：訊號一天比一天大
const pumpVibration = () => box('steel', 12, 44, 46, 30, 6) + dot(['#ffffff', SLATE], 35, 59, 10, 2) + line('M35 51v16M27 59h16', SLATE, 2) + box('dark', 28, 28, 14, 16, 1) + line('M16 78h38', SLATE, 4) + dot('hot', 54, 46, 4) + line('M57 43C66 34 66 26 74 26', '#94a3b8', 1.8)
  + box(['#ffffff', SLATE], 74, 10, 68, 70, 3, 1.6) + line(`M78 45${Array.from({ length: 30 }, (_, i) => `L${80 + i * 2} ${(45 + (i % 2 ? 1 : -1) * (2 + i * i * 0.028)).toFixed(1)}`).join('')}`, BLUE, 1.6);
// 外推趨勢，在碰到上限之前就換掉零件，訊號回到低點
const swapBeforeLimit = () => axes(12, 10, 128, 68) + line('M12 24H138', WARM, 2, '6 4') + line('M18 68C40 66 52 60 66 48', BLUE, 2.8) + line('M66 48C80 38 86 32 92 24', BLUE, 2.2, '4 4') + line('M66 48V68', TEAL, 2.8) + line('M66 68C90 67 108 64 132 56', TEAL, 2.8) + dot(['#ffffff', TEAL], 66, 48, 4, 2.2) + dot(['#ffffff', WARM], 92, 24, 4, 2)
  + at23(112, 38, 0.95, shape('steel', 'M-3 -11h6l1 4 4 -1 3 5 -3 3 3 3 -3 5 -4 -1 -1 4h-6l-1 -4 -4 1 -3 -5 3 -3 -3 -3 3 -5 4 1Z') + dot(['#ffffff', SLATE], 0, 0, 3.4));
// 加工中的腔體：每個感測器都送出一條訊號
const chamberTraces = () => box('steel', 8, 12, 58, 70, 4) + box(['#ffffff', SLATE], 13, 17, 48, 60, 2) + shape(['#ede9fe', ''], 'M18 26h38l-4 26H22Z') + line('M20 24h34', SLATE, 3) + [27, 37, 47].map(x => go(x, 33, x, 50, VIOLET, 1.6)).join('') + box('si', 20, 53, 34, 4) + box('gate', 24, 58, 26, 8, 1) + line('M37 66v11', SLATE, 3)
  + [[26, 22, BLUE], [40, 45, VIOLET], [62, 68, WARM]].map(([y0, y1, c]) => dot([c, c], 66, y0, 2.8, 0) + line(`M69 ${y0}H76V${y1}H82`, c, 1.6)).join('')
  + [[22, 'q6 -10 12 0t12 0 12 0 12 0'], [45, 'h10v-9h22v9h16'], [68, 'l10 -3 8 2 10 -5 8 1 12 -4']].map(([y, d], i) => box(['#ffffff', '#94a3b8'], 82, y - 12, 60, 21, 2) + line(`M86 ${y + 3}${d}`, [BLUE, VIOLET, WARM][i], 1.8)).join('');
// 由加工數據推估整片晶圓的結果；實際量測只有少數幾點
const predictedMap = () => wafer(64, 46, 38, 9, (i, j) => { const d = Math.hypot(i - 4, j - 4); return d < 1.5 ? ['#5eead4', '#0f766e'] : d < 2.6 ? ['#99f6e4', '#0f766e'] : d < 3.6 ? ['#fde9cf', '#92400e'] : ['#fdba74', '#92400e']; })
  + [[64, 46], [47.5, 21], [89, 54.5]].map(([x, y]) => dot(['#ffffff', INK], x, y, 4, 2.4)).join('') + line('M112 14h28v62h-28Z', SLATE, 1.6) + ['#fdba74', '#fde9cf', '#99f6e4', '#5eead4'].map((c, i) => box([c, ''], 113, 15 + i * 15, 26, 15)).join('') + line('M106 45H102', '#94a3b8', 1.6);
const map23 = (cx, cy, r, n, hit) => wafer(cx, cy, r, n, (i, j) => (hit(i, j) ? 'hot' : ['#e2e8f0', '#94a3b8']));
// 一疊晶圓圖送進辨識模型
const mapsToModel = () => [[46, 34], [38, 42], [30, 50]].map(([x, y], k) => map23(x, y, 25, 7, k === 2 ? (i, j) => i + j === 7 || i + j === 6 && i > 3 : () => false)).join('') + go(66, 50, 80, 50, SLATE, 2.2)
  + (() => { const L = [[90, [24, 45, 66]], [114, [16, 36, 56, 76]], [138, [32, 58]]]; let o = ''; for (let k = 0; k < 2; k++) for (const a of L[k][1]) for (const b of L[k + 1][1]) o += line(`M${L[k][0]} ${a}L${L[k + 1][0]} ${b}`, '#94a3b8', 1); return o + L.map(([x, ys], k) => ys.map(y => dot(k === 1 ? 'hbm' : 'die', x, y, 5, 1.6)).join('')).join(''); })();
// 依型態分成環狀、刮痕、群聚三類
const patternsSorted = () => [[27, (i, j) => Math.max(Math.abs(i - 3), Math.abs(j - 3)) === 2], [75, (i, j) => i === j || i === j + 1 && j > 2], [123, (i, j) => i >= 1 && i <= 2 && j >= 3 && j <= 4 || i === 3 && j === 4]].map(([x, f]) => map23(x, 33, 20, 7, f) + line(`M${x - 21} 58v20h42V58`, TEAL, 2.6) + go(x, 56, x, 70, TEAL, 2)).join('');
// 現在的排隊順序：快到時限的那一批排在最後面
const queueAsIs = () => machine(104, 28, 38, 46) + [[74, 0.8], [42, 0.6], [10, 0.12]].map(([x, f]) => foup(x, 48, 0.62, f < 0.2 ? 'hot' : 'steel') + glass23(x + 12.4, 20, 22, f, f < 0.2 ? WARM : '#64748b')).join('') + line('M6 77H144', '#94a3b8', 3);
// 依即時狀態重排：最急的先做
const queueResorted = () => machine(104, 28, 38, 46) + [[74, 0.12], [42, 0.8], [10, 0.6]].map(([x, f]) => foup(x, 48, 0.62, f < 0.2 ? 'hot' : 'steel')).join('') + line('M22 44C28 14 72 12 84 34', TEAL, 2.6) + go(82, 32, 87, 43, TEAL, 2.6) + line('M6 77H144', '#94a3b8', 3);

// 利特爾法則：出口流量一樣，管線裡的晶圓盒多，走完全程就久；晶圓盒平均排在管線裡，箭頭從出口開始
const wipPipe = () => [[10, 58, 3], [50, 118, 6]].map(([y, w, n]) => { const f = 16.8, gap = (w - n * f) / (n + 1); return box(['#ffffff', SLATE], 6, y, w, 28, 5, 2) + Array.from({ length: n }, (_, i) => foup(+(6 + gap + i * (f + gap)).toFixed(2), y + 5.8, 0.42, 'die')).join('') + go(6 + w + 1, y + 14, 6 + w + 17, y + 14, TEAL, 3); }).join('')
  + line('M6 43v5M64 43v5M6 45.5H64', '#64748b', 1.6) + line('M6 82v5M124 82v5M6 84.5H124', WARM, 1.6);
// 等待時間：利用率越接近滿載越陡；變異小的那條比較晚才翹起來。曲線上標兩點，各自連到當時的隊伍：低負載只有一盒，接近滿載疊得和那一點一樣高
const queueCurve = () => { const wait = v => 75 - 61 * ((0.055 * v) / (1 - v) + 0.02), at = v => 16 + 110 * v, lo = 0.27, hi = 0.94;
  return axes(14, 10, 126, 66) + line('M126 10V76', '#64748b', 1.8, '4 3') + [[0.055, 0.945, WARM], [0.018, 0.98, TEAL]].map(([k, u, c]) => plot(16, 14, 110 * u, 61, t => (k * t * u) / (1 - t * u) + 0.02, c, 2.8)).join('')
    + foup(at(lo) - 6, 54, 0.3) + line(`M${at(lo)} 67V${wait(lo) - 4}`, '#64748b', 1.4, '1.5 2.5') + dot(['#ffffff', WARM], at(lo), wait(lo), 3, 1.8)
    + [0, 1, 2, 3].map(i => foup(80, 49 - i * 11.4, 0.28, 'hot')).join('') + line(`M94 ${wait(hi).toFixed(1)}H${at(hi) - 5}`, WARM, 1.4, '1.5 2.5') + dot(['#ffffff', WARM], at(hi), wait(hi), 3.4, 1.8); };
// OEE：總時間先扣停機、再扣變慢、最後扣不良，剩下的才有效
const oeeCuts = () => [[126, 0], [104, 126], [82, 104], [70, 82]].map(([w, prev], i) => { const y = 8 + i * 20; return (prev ? `<rect x="${12 + w}" y="${y}" width="${prev - w}" height="13" fill="#fff4ea" stroke="${WARM}" stroke-width="1.4" stroke-dasharray="3 2.5"/>` : '') + box(i === 3 ? [TEAL, TEAL] : i ? ['#99f6e4', TEAL] : 'steel', 12, y, w, 13, 1.5) + (prev ? line(`M${12 + w} ${y - 7}V${y}`, '#64748b', 1.4) : ''); }).join('');

// 爐管當機，洗好的晶圓一批批塞在前面等到超時
const tubeDown = (x, up) => box('steel', x, 14, 30, 64, 4) + box([up ? '#ffedd5' : '#cbd5e1', SLATE], x + 6, 24, 18, 46, 9) + [34, 42, 50, 58].map(y => line(`M${x + 10} ${y}h10`, SLATE, 2)).join('') + dot([up ? GREEN : WARM, '#ffffff'], x + 24, 12, 4.5, 1.4);
const wet23 = x => shape('steel', `M${x} 44h30v34h-30Z`) + shape('water', `M${x + 3} 50h24v25h-24Z`) + [8, 15, 22].map(d => line(`M${x + d} 46v24`, SLATE, 2)).join('');
const qtimePileup = () => wet23(6) + tubeDown(112, false) + [[40, 54], [57, 54], [74, 54], [91, 54], [48, 32], [65, 32], [82, 32]].map(([x, y]) => foup(x, y, 0.4, 'hot')).join('') + glass23(75, 6, 21, 0) + bad(127, 46) + line('M4 80H146', '#94a3b8', 2.4);
// 下游一停，就把上游清洗站的門關上，不再洗出新的晶圓
const upstreamGate = () => wet23(54) + tubeDown(112, false) + foup(6, 53, 0.58) + box('dark', 39, 34, 6, 45, 1) + shape(['#ffffff', WARM], 'M33 46h18v9H33Z', 1.6) + line('M37 55l6 -9M44 55l6 -9', WARM, 2.6) + stop23(42, 26, 9) + line('M112 24C100 8 74 6 58 17', TEAL, 2.2, '5 3') + go(61, 14.5, 53, 21, TEAL, 2.2) + line('M4 80H146', '#94a3b8', 2.4);
// 天車卡在 Load Port 上方，後面整排動不了
const vehicleJam = () => rail23(12) + [16, 42, 68].map(x => oht23(x, 14)).join('') + oht23(112, 14, 14, 'hot', '#f97316') + box('steel', 94, 62, 48, 20, 2) + box('dark', 100, 58, 24, 5, 1) + [[126, 30], [131, 38], [126, 46]].map(([x, y]) => line(`M${x} ${y}h9`, WARM, 2.2)).join('') + ring(112, 40, 18) + line('M8 46h50M8 52h36', WARM, 1.6, '4 3');
// 放不下去就改走岔道，先放進軌道旁的空中儲位
const bufferDetour = () => rail23(12) + line('M44 12C62 12 58 42 78 42H144', '#64748b', 3.4) + oht23(118, 14, 0, 'hot', '#f97316') + oht23(20, 14) + oht23(94, 44, 0, 'die') + line('M46 21C56 26 54 46 66 52', TEAL, 2.2) + go(62, 50, 74, 54, TEAL, 2.2)
  + box('steel', 74, 74, 68, 4) + line('M76 74V62M140 74V62', SLATE, 2) + foup(116, 57, 0.42) + good(26, 62);
// 帳上每一槽都對，實際上有一片斜插、跨了兩槽
const slantedSlot = () => box('steel', 8, 10, 62, 72, 4) + box(['#ffffff', SLATE], 14, 16, 56, 60, 1) + [24, 34, 44, 54, 64].map(y => line(`M14 ${y + 3}h5M65 ${y + 3}h5`, SLATE, 2)).join('') + [24, 64].map(y => line(`M18 ${y}H66`, '#64748b', 3.4)).join('') + line('M18 54L66 34', WARM, 3.8) + ring(42, 44, 18)
  + box(['#ffffff', SLATE], 88, 10, 52, 72, 3, 1.6) + [24, 34, 44, 54, 64].map(y => line(`M95 ${y}h22`, '#64748b', 2.4) + line(`M124 ${y}l3 3 5 -6`, GREEN, 2)).join('') + line('M76 41h7M76 47h7M82 37l-5 14', WARM, 2);
// 開門先用雷射掃過每個槽位；對不上，機械手臂就鎖住不伸進去
const robotLocked = () => box('steel', 8, 10, 48, 72, 4) + box(['#ffffff', SLATE], 14, 16, 42, 60, 1) + [24, 64].map(y => line(`M18 ${y}H52`, '#64748b', 3.4)).join('') + line('M18 54L52 38', WARM, 3.8) + box('dark', 62, 12, 10, 9, 1) + line('M67 21V80', '#dc2626', 2, '5 3') + line('M66 30H20M66 46H20M66 62H20', '#dc2626', 1, '3 3')
  // 手臂畫法同本章互鎖模型：底座、兩節臂、又薄又平的托片，停在雷射線外、正對著斜插的那一片
  + box('steel', 119, 58, 22, 24, 2) + [['M130 57L115 51.500', 8.4], ['M115 51.500L103 47', 7]].map(([d, w]) => line(d, SLATE, w) + line(d, '#cbd5e1', w - 2.4)).join('') + dot('steel', 130, 57, 5.4, 1.8) + dot('steel', 115, 51.5, 3.8, 1.6) + box('gate', 73, 44.5, 31, 3.6, 1) + dot('steel', 103, 47, 3.2, 1.4) + lock23(127, 24, 1.4);

// ch23 規模：斜看的廠區。每個小方塊是一台機台（數百台）、軌道上的小點是晶圓盒，琥珀色路線是其中一批反覆繞回同樣的區域；
// 中央是指揮的塔台。四個概數照正文寫在四角，用短引線指到圖上的對應物；只有 24 小時是正文原數
// narrow 是手機的窄版：同一座廠區從較高的角度看，寬度減半；上面兩個概數在廠區上方，下面兩個在下方
function fabScale(spec, en, kit) {
  const wide = fabFloor(spec, en, kit, false), slim = fabFloor(spec, en, kit, true);
  return { svg: `<g class="wide-only">${wide.svg}</g><g class="phone-only" transform="translate(0 1000)">${slim.svg}</g>`, height: wide.height, phone: `0 1000 344 ${Math.ceil(slim.height)}` };
}
function fabFloor(spec, en, kit, narrow) {
  const { L, t, para } = tools(spec, en, kit);
  const cx0 = narrow ? 172 : 320, a = narrow ? 6.9 : 10.6, b = narrow ? 6.1 : 5.9, N = 24, y0 = narrow ? (en ? 76 : 62) : 26, big = en ? 15 : 19;
  const P = (u, v, z = 0) => [cx0 + (u - v) * a, y0 + (u + v) * b - z];
  const pt = (u, v, z) => P(u, v, z).map(n => +n.toFixed(1)).join(' ');
  const quad = (...ps) => `M${ps.join('L')}Z`;
  // 地板；中央留十字走道，塔台立在中間
  let svg = `<path d="${quad(pt(-0.6, -0.6), pt(N + 0.6, -0.6), pt(N + 0.6, N + 0.6), pt(-0.6, N + 0.6))}" fill="#f1f5f9" stroke="${LINE}" stroke-width="1.4"/>`;
  // 機台：每區兩排、中間是軌道；同一面的方塊合成一條路徑，減少元素數
  let top = '', left = '', right = '';
  const w = 0.66, h = 4;
  for (let bay = 0; bay < 8; bay++) for (const row of [0, 2]) for (let k = 0; k < N; k++) {
    const u = k + 0.17, v = bay * 3 + row + 0.17;
    if (k === 11 || k === 12 || (k > 8 && k < 15 && bay > 2 && bay < 5)) continue;
    top += quad(pt(u, v, h), pt(u + w, v, h), pt(u + w, v + w, h), pt(u, v + w, h));
    left += quad(pt(u, v + w, h), pt(u + w, v + w, h), pt(u + w, v + w), pt(u, v + w));
    right += quad(pt(u + w, v, h), pt(u + w, v + w, h), pt(u + w, v + w), pt(u + w, v));
  }
  svg += `<path d="${left}" fill="#94a3b8"/><path d="${right}" fill="#7c8ba1"/><path d="${top}" fill="#e2e8f0" stroke="#64748b" stroke-width=".5"/>`;
  // 軌道與晶圓盒
  const z = 9, path = ps => ps.map(([u, v], i) => `${i ? 'L' : 'M'}${pt(u, v, z)}`).join('');
  const side = [11.6, 12.4], lane = [1.2, 1.8];
  svg += `<path d="${path([[side[0], 0.3], [side[0], 23.7]])}${path([[side[1], 0.3], [side[1], 23.7]])}${Array.from({ length: 8 }, (_, i) => lane.map(d => path([[0.3, i * 3 + d], [23.7, i * 3 + d]])).join('')).join('')}" fill="none" stroke="#5eada2" stroke-width="1"/>`;
  const box3 = (u, v, r = 2.6) => { const [x, y] = P(u, v, z); return `M${(x - r).toFixed(1)} ${(y - r + 1).toFixed(1)}h${2 * r}v${2 * r}h${-2 * r}Z`; };
  let lots = '';
  const rnd = seeded(11);
  for (let i = 0; i < 8; i++) for (const d of lane) for (let u = 0.8; u < 23; u += 1.5 + rnd() * 1.5) if (u < 9 || u > 15 || i < 3 || i > 4) lots += box3(u, i * 3 + d);
  svg += `<path d="${lots}" fill="${TEAL}"/>`;
  // 其中一批的路線：在幾個區之間來回，同一區進去不只一次
  const s0 = side[0], s1 = side[1], bv = (i, k) => i * 3 + lane[k];
  const route = [[s1, 0.6], [s1, bv(1, 0)], [21.5, bv(1, 0)], [21.5, bv(1, 1)], [s1, bv(1, 1)], [s1, bv(5, 0)], [20, bv(5, 0)], [20, bv(5, 1)], [s0, bv(5, 1)], [s0, bv(6, 0)], [2.5, bv(6, 0)], [2.5, bv(6, 1)], [s0, bv(6, 1)], [s0, bv(6, 0)], [s0, bv(2, 1)], [2, bv(2, 1)], [2, bv(2, 0)], [s0, bv(2, 0)], [s0, bv(1, 1)]];
  svg += `<path d="${path(route)}" fill="none" stroke="#ffffff" stroke-width="5" stroke-linejoin="round"/><path d="${path(route)}" fill="none" stroke="${RED}" stroke-width="2.6" stroke-linejoin="round"/>`;
  const steps = [[14.5, 3 + lane[0]], [17.5, 3 + lane[0]], [20.5, 3 + lane[0]], [18.5, 3 + lane[1]], [15.5, 3 + lane[1]], [15.5, 15 + lane[0]], [18.5, 15 + lane[0]], [17, 15 + lane[1]], [14, 15 + lane[1]], [9, 18 + lane[0]], [6, 18 + lane[0]], [3.5, 18 + lane[0]], [5, 18 + lane[1]], [8, 18 + lane[1]], [8.5, 6 + lane[1]], [5.5, 6 + lane[1]], [3, 6 + lane[1]], [4.5, 6 + lane[0]], [7.5, 6 + lane[0]]];
  svg += steps.map(([u, v]) => { const [x, y] = P(u, v, z); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="#ffffff" stroke="${RED}" stroke-width="1.6"/>`; }).join('');
  // 塔台：頂端有玻璃觀測室，看得到整個廠區
  const [tx, ty] = P(12, 12);
  svg += `<ellipse cx="${tx}" cy="${ty + 3}" rx="31" ry="16" fill="#ffffff" stroke="${INK_2}" stroke-width="1.4"/>`
    + `<path d="M${tx - 11} ${ty + 5} L${tx - 7} ${ty - 70} H${tx + 7} L${tx + 11} ${ty + 5} Z" fill="#e2e8f0" stroke="${INK_2}" stroke-width="1.6"/><path d="M${tx} ${ty + 5} V${ty - 70}" stroke="${INK_2}" stroke-width="1"/>`
    + `<path d="M${tx - 20} ${ty - 70} H${tx + 20} L${tx + 27} ${ty - 94} H${tx - 27} Z" fill="${BLUE_L}" stroke="${BLUE}" stroke-width="1.8" stroke-linejoin="round"/>` + [-13, 0, 13].map(d => `<path d="M${tx + d * 0.8} ${ty - 71} L${tx + d * 1.1} ${ty - 93}" stroke="${BLUE}" stroke-width="1.2"/>`).join('')
    + `<path d="M${tx - 30} ${ty - 95} H${tx + 30} V${ty - 100} H${tx - 30} Z M${tx} ${ty - 100} V${ty - 114}" fill="${INK_2}" stroke="${INK_2}" stroke-width="1.6"/><circle cx="${tx}" cy="${ty - 115}" r="2.6" fill="${RED}"/>`;
  // 四角：概數、說明與指到圖上的引線
  const bottom = y0 + 2 * N * b, label = (x, y, k, d, c, anchor, width) => { const p = para(x, y + big, L(k), width, big, c, anchor, 800); return p.svg + (d ? para(x, y + big + p.height - big * 0.3 + 6, L(d), width, 11.5, INK_2, anchor).svg : ''); };
  const lead = (x1, y1, u, v, zz, c) => { const [x, y] = P(u, v, zz); return `<path d="M${x1} ${y1} L${x.toFixed(1)} ${y.toFixed(1)}" stroke="${c}" stroke-width="1.4"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.6" fill="none" stroke="${c}" stroke-width="1.6"/>`; };
  const clock = (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="17" fill="#ffffff" stroke="${INK_2}" stroke-width="1.8"/><path d="M${cx} ${cy - 17} A17 17 0 0 0 ${cx} ${cy + 17} Z" fill="${INK_2}"/><path d="M${cx} ${cy} V${cy - 11} M${cx} ${cy} H${cx + 8}" stroke="${RED}" stroke-width="2.2" stroke-linecap="round"/>`; // 日夜各半的時鐘：不停運轉
  if (narrow) {
    svg += label(6, 4, 'lots', 'lotsD', TEAL, 'start', 130) + lead(36, en ? 65 : 52, 3.6, 13.2, z, TEAL);
    svg += label(338, 4, 'steps', 'stepsD', RED, 'end', 170) + lead(312, en ? 66 : 52, 21.5, 4.5, z, RED);
    svg += label(6, bottom - (en ? 22 : 30), 'tools', 'toolsD', INK_2, 'start', 140) + lead(46, bottom - (en ? 26 : 34), 3.5, 23.3, 2, INK_2);
    svg += clock(en ? 166 : 172, bottom + 27) + label(338, bottom + 20 - big * 0.65, 'hours', null, BLUE, 'end', 170);
    const yb = bottom + (en ? 66 : 54), rows = [['noOne', 13, INK, 800], ['systems', 12, BLUE, 700], ['like', 11.5, INK_2, 400]].map(([k, size, c, w]) => [L(k), size, c, w, para(0, 0, L(k), 300, size).height]), h = rows.reduce((n, r) => n + r[4] + 3, 13);
    let y = yb + 21;
    svg += card(6, yb, 332, h, LIGHT, LINE) + rows.map(([text, size, c, w, rowH]) => { const p = para(172, y, text, 300, size, c, 'middle', w); y += rowH + 3; return p.svg; }).join('');
    return { svg, height: yb + h + 4 };
  }
  svg += label(16, 12, 'lots', 'lotsD', TEAL, 'start', 170) + lead(en ? 108 : 88, 63, 3.6, 13.2, z, TEAL);
  svg += label(624, 12, 'steps', 'stepsD', RED, 'end', 200) + lead(560, en ? 78 : 58, 21.5, 4.5, z, RED);
  svg += label(16, bottom - (en ? 62 : 44), 'tools', 'toolsD', INK_2, 'start', en ? 175 : 200) + lead(92, bottom - (en ? 66 : 48), 3.5, 23.3, 2, INK_2);
  const cy = bottom - 14;
  svg += clock(en ? 446 : 456, cy) + label(624, cy - 7 - big * 0.65, 'hours', null, BLUE, 'end', 170);
  // 結論
  const yb = bottom + 24;
  svg += card(16, yb, 608, 68, LIGHT, LINE) + t(320, yb + 21, L('noOne'), 13.5, INK, 'middle', 800) + t(320, yb + 40, L('systems'), 12, BLUE, 'middle', 700) + t(320, yb + 57, L('like'), 11.5, INK_2);
  return { svg, height: yb + 80 };
}

// ch23 工廠裡的主要系統（4.7.0 改畫）：中間是 MES 帳本，上下各三格；每格畫這個系統動手的地方，文字緊接在自己的圖下面，都接到 MES。
// 虛線是系統之間的直接配合（Recipe 管理供應機台自動化、製程數據交給良率分析），不是全部只聽 MES
function fabSystemsHub(spec, en, kit) {
  const { L, para, lines, breakAt, arrow, t } = tools(spec, en, kit);
  const xs = [16, 222, 428], cw = 196, sw = 180, sh = 98, tw = 148, y0 = 12;
  // 名稱、比喻與工作；中文的工作每個標籤各自成段，英文接成一句。字寬收在 148 以內，手機上才能和圖並排
  const words = (x, y, [k, ...ds]) => {
    const p1 = para(x, y, L(k), tw, 12, INK, 'middle', 700), p2 = para(x, y + p1.height, L(k + 'A'), tw, 11, TEAL, 'middle', 700);
    let yy = y + p1.height + p2.height, o = p1.svg + p2.svg;
    for (const text of en ? [ds.map(d => L(k + d)).join(k === 'amhs' ? ' ' : ', ')] : ds.map(d => L(k + d))) { const p = breakAt(x, yy, text, ['下一批', '啟動', '分析良率'].filter(s => text.includes(s)), tw, 11, INK_2, 'middle', 400); o += p.svg; yy += p.height; }
    return { svg: o, height: yy - y };
  };
  const tops = [['amhs', 'D', 'D2'], ['disp', 'D'], ['eap', 'D', 'D2']], lows = [['yas', 'D'], ['pcs', 'D2'], ['rms', 'D']];
  // 每格的圖：180 × 98，地面在 y + 90
  const rail = (x, y) => `<path d="M${x + 4} ${y + 10} H${x + 176}" stroke="${MUTED}" stroke-width="4"/>`;
  const art = {
    // 倉儲在左，天車沿軌道把晶圓盒送往右邊的機台
    amhs: (x, y) => rail(x, y) + box('steel', x + 8, y + 24, 64, 66, 3) + [0, 1].flatMap(r => [0, 1].map(c => box(['#ffffff', SLATE], x + 13 + c * 28, y + 29 + r * 30, 26, 27, 1) + (r + c === 1 && r ? '' : foup(x + 15.5 + c * 28, y + 34 + r * 30, 0.52)))).join('')
      + box('dark', x + 88, y + 10, 26, 9, 2) + line(`M${x + 94} ${y + 19}v10M${x + 108} ${y + 19}v10`, SLATE, 1.4) + foup(x + 87, y + 28, 0.7) + arrow(x + 86, y + 66, x + 116, y + 66, TEAL, 2.2)
      + box('steel', x + 146, y + 30, 28, 60, 3) + box(['#ffffff', SLATE], x + 151, y + 37, 18, 16, 1) + box('dark', x + 122, y + 72, 24, 5, 1) + box('steel', x + 125, y + 77, 21, 13),
    // 號誌管著等待的隊伍，綠燈那一批先走
    disp: (x, y) => [0, 1, 2].map(i => foup(x + 6 + i * 38, y + 55, 0.9, i === 2 ? 'die' : 'steel')).join('') + box('dark', x + 128, y + 14, 22, 52, 5) + box('dark', x + 136, y + 66, 6, 24) + [['#64748b', 23], ['#64748b', 40], ['#4ade80', 57]].map(([c, d]) => dot([c, c], x + 139, y + d, 6.4, 0)).join('') + arrow(x + 150, y + 78, x + 175, y + 78, TEAL, 2.4),
    // 機台旁的翻譯盒：一頭是機台的線，兩個方向都有訊息
    eap: (x, y) => foup(x + 2, y + 62, 0.7) + box('steel', x + 31, y + 14, 84, 76, 4) + box(['#ffffff', SLATE], x + 39, y + 22, 68, 28, 2) + line(`M${x + 44} ${y + 42}l9 -9 9 6 11 -11 9 7 10 -5 9 6`, AMBER, 2) + box('dark', x + 37, y + 60, 30, 30, 1) + dot([GREEN, GREEN], x + 101, y + 74, 4.6, 0)
      + `<path d="M${x + 115} ${y + 40} H${x + 128} M${x + 115} ${y + 54} H${x + 128}" stroke="${BLUE}" stroke-width="2.2"/>` + box(['#e0f2fe', BLUE], x + 128, y + 26, 48, 42, 4, 1.8) + arrow(x + 135, y + 40, x + 169, y + 40, BLUE, 2) + arrow(x + 169, y + 54, x + 135, y + 54, BLUE, 2),
    // 壞晶粒聚在一處，再用長條找出最可疑的那一項
    yas: (x, y) => wafer(x + 46, y + 48, 38, 7, (i, j) => ((i === 4 && j > 1 && j < 5) || (i === 5 && j === 3) ? 'hot' : 'die')) + dot(['none', INK_2], x + 58, y + 49, 20, 3.4) + line(`M${x + 73} ${y + 64}L${x + 92} ${y + 83}`, INK_2, 6) + [30, 50, 40, 68, 22].map((h, i) => box(i === 3 ? 'hot' : ['#cbd5e1', MUTED], x + 104 + i * 15, y + 90 - h, 11, h)).join(''),
    // 量測站送出數據，管制圖上有一點超出界限
    pcs: (x, y) => box('steel', x + 4, y + 24, 54, 66, 4) + box(['#ffffff', SLATE], x + 11, y + 31, 40, 20, 2) + line(`M${x + 31} ${y + 51}v15`, BLUE, 2.2, '3 3') + `<ellipse cx="${x + 31}" cy="${y + 73}" rx="19" ry="5" fill="#c7d2dc" stroke="${SLATE}" stroke-width="1.2"/>` + box(['#ffffff', SLATE], x + 66, y + 8, 110, 82, 3) + [24, 76].map(d => line(`M${x + 72} ${y + d}H${x + 170}`, WARM, 1.8, '5 4')).join('') + line(`M${x + 72} ${y + 50}H${x + 170}`, MUTED, 1.2)
      + (() => { const v = [50, 44, 58, 47, 55, 41, 53, 16, 48].map((d, i) => [x + 77 + i * 11, y + d]); return line(`M${v.map(p => p.join(' ')).join('L')}`, BLUE, 2) + v.map(([a, b], i) => dot(i === 7 ? 'hot' : ['#ffffff', BLUE], a, b, i === 7 ? 4.8 : 3, 1.6)).join(''); })(),
    // 書架上抽出一本正確版本的 Recipe
    rms: (x, y) => box('steel', x + 6, y + 8, 106, 82, 2) + [0, 1].map(r => box(['#ffffff', SLATE], x + 11, y + 12 + r * 39, 96, 35) + Array.from({ length: 6 }, (_, i) => { const h = 29 - ((i * 5 + r * 3) % 4) * 3; return box(r === 0 && i === 4 ? 'die' : ['#e2e8f0', SLATE], x + 14 + i * 15, y + 47 + r * 39 - h, 12, h, 1); }).join('')).join('') + sheet23(x + 126, y + 24, 46, 66, [1, 0.7, 0.9, 0.5, 0.8], TEAL) + box([TEAL, TEAL], x + 126, y + 18, 46, 8, 1)
  };
  const row = (ks, y, h) => ks.map((k, i) => {
    const x = xs[i];
    return card(x, y, cw, h, '#ffffff', LINE, 6).replace('<rect', '<rect class="wide-only"') + card(x + 8, y + 8, sw, sh, LIGHT, LINE, 4) + `<path d="M${x + 10} ${y + 98} H${x + 186}" stroke="${MUTED}" stroke-width="2"/>` + art[k[0]](x + 8, y + 8) + words(x + cw / 2, y + sh + 24, k).svg;
  }).join('');
  const th = ks => Math.max(...ks.map(k => words(0, 0, k).height)), h1 = sh + 16 + th(tops) + 6, h2 = sh + 16 + th(lows) + 6;
  // MES 帳本：每批晶圓在哪裡、下一步是什麼
  const mx = 150, mw = 340, tx = mx + 76 + (mw - 84) / 2, ym = y0 + h1 + 26;
  const ms = en ? 12 : 13, mt = para(0, 0, L('mes'), 252, ms, INK, 'middle', 800), md = para(0, 0, `${L('mesD')}, ${L('mesD2')}`, 252, 11), mh = Math.max(80, 12 + mt.height + 16 + (en ? md.height : 28) + 6), my = ym + 23;
  let svg = row(tops, y0, h1) + card(mx, ym, mw, mh, TEAL_XL, TEAL) + box(['#ffffff', TEAL], mx + 10, ym + 10, 62, mh - 20, 2) + `<rect x="${mx + 10}" y="${ym + 10}" width="62" height="10" fill="${TEAL}"/>`
    + Array.from({ length: Math.floor((mh - 34) / 11) }, (_, i) => `<rect x="${mx + 15}" y="${ym + 25 + i * 11}" width="7" height="6" rx="1" fill="${i === 1 ? '#fdba74' : TEAL_L}" stroke="${i === 1 ? RED : TEAL}" stroke-width=".8"/><path d="M${mx + 27} ${ym + 28 + i * 11} h${22 - (i % 2) * 6} M${mx + 56} ${ym + 28 + i * 11} h10" stroke="${MUTED}" stroke-width="1.8"/>`).join('')
    + para(tx, my, L('mes'), 252, ms, INK, 'middle', 800).svg + t(tx, my + mt.height, L('mesA'), 11.5, TEAL, 'middle', 700) + (en ? para(tx, my + mt.height + 16, `${L('mesD')}, ${L('mesD2')}`, 252, 11).svg : lines(tx, my + mt.height + 16, [L('mesD'), L('mesD2')], 11).svg);
  const yc = ym + mh + 26;
  svg += row(lows, yc, h2);
  // 每個系統接到 MES；虛線是彼此之間的配合。手機改成直排，這些線不帶過去
  svg += `<g class="wide-only">${[170, 320, 470].map(x => `<path d="M${x} ${y0 + h1} V${ym} M${x} ${ym + mh} V${yc}" stroke="${TEAL}" stroke-width="2"/>` + [y0 + h1, ym, ym + mh, yc].map(y => `<circle cx="${x}" cy="${y}" r="3.2" fill="${TEAL}"/>`).join('')).join('')}`
    + `<path d="M556 ${yc} V${y0 + h1 + 8}" stroke="${MUTED}" stroke-width="1.8" stroke-dasharray="5 4"/>` + arrow(556, y0 + h1 + 9, 556, y0 + h1 + 1, MUTED, 1.8) + `<path d="M250 ${yc} V${yc - 13} H198 V${yc - 8}" fill="none" stroke="${MUTED}" stroke-width="1.8" stroke-dasharray="5 4"/>` + arrow(198, yc - 9, 198, yc - 1, MUTED, 1.8) + '</g>';
  const yn = yc + h2 + 20;
  svg += t(320, yn, L('notAll'), 12, INK_2, 'middle', 700);
  const pieces = (ks, y) => ks.map((k, i) => `${xs[i] + 8} ${y + 8} ${sw} ${sh} + ${xs[i] + 24} ${y + sh + 13} ${tw} ${(words(0, 0, k).height + 2).toFixed(1)}`).join(';');
  return { svg, height: yn + 12, phone: `${mx} ${ym} ${mw} ${mh.toFixed(1)};${pieces(tops, y0)};${pieces(lows, yc)};200 ${(yn - 13).toFixed(1)} 240 18` };
}

// ch23 一批晶圓到站：六格依序，每格上方標當時負責的系統（技術審查修正：一格可標兩個系統，角色與本段時序圖一致）。
// 4.7.0 改成兩欄三列的橫式格子：圖在左、字在右，手機上一格一列，高度約為原來的一半
function lotArrival(spec, en, kit) {
  const { L, t, para, arrow } = tools(spec, en, kit);
  const y0 = 12, cw = 296, gx = 16, S = 0.8, tw = 132;
  const sys = { amhs: TEAL, eq: INK_2, eap: BLUE, mes: PINK, fdc: AMBER };
  const tag = (x, y, keys) => { let xx = x, o = ''; keys.forEach(k => { const w = [...L(k)].reduce((s, ch) => s + (/[⺀-鿿]/.test(ch) ? 11 : /[A-Z]/.test(ch) ? 8 : /\s/.test(ch) ? 3.4 : 6.2), 0) + 9; o += `<rect x="${xx}" y="${y - 12.5}" width="${w}" height="17" rx="8.5" fill="#ffffff" stroke="${sys[k]}"/>` + t(xx + w / 2, y, L(k), 11, sys[k], 'middle', 700); xx += w + 2; }); return o; };
  const head = para(320, y0 + 14, L('example'), 600, 12.5, INK, 'middle', 700);
  let svg = head.svg;
  const qs = ['q1', 'q2', 'q3', 'q4', 'q5', 'q6'];
  const steps = [
    { sys: ['amhs', 'eq'], text: [['placedRead']] },
    { sys: ['mes', 'eap'], text: [] },
    { sys: ['mes', 'eap'], text: [['download'], ['trackIn', 'bold']] },
    { sys: ['eq', 'fdc'], text: [['start', 'bold'], ['toFdc']] },
    { sys: ['eap', 'mes'], text: [['trackOut', 'bold'], ['items'], ['record']] },
    { sys: ['mes', 'amhs'], text: [['next'], ['deliver'], ['stocker']] }
  ];
  const txt = k => k === 'placedRead' ? `${L('placed')}${en ? ', ' : '，'}${L('readId')}` : L(k);
  // 蝕刻腔體：上電極、電漿、晶圓座；on 時點亮電漿
  const etcher = (x, y, on) => box('steel', x, y, 70, 74, 4) + box(['#ffffff', SLATE], x + 6, y + 6, 58, 62, 2) + (on ? shape(['#ddd6fe', ''], `M${x + 12} ${y + 17}h46l-6 26h-34Z`) + [22, 35, 48].map(d => arrow(x + d, y + 24, x + d, y + 41, VIOLET, 1.8)).join('') : '') + `<path d="M${x + 13} ${y + 15} h44" stroke="${INK_2}" stroke-width="4"/>` + box('si', x + 16, y + 44, 38, 5) + box('gate', x + 20, y + 50, 30, 9, 1) + `<path d="M${x + 35} ${y + 59} v9" stroke="${INK_2}" stroke-width="4"/>`;
  // 每格的圖以 180 × 84 為準
  const art = [
    // 天車把晶圓盒降到 Load Port，掃描光束讀盒上的編號
    (x, y) => `<path d="M${x} ${y + 3} H${x + 180}" stroke="${MUTED}" stroke-width="4"/>` + box('dark', x + 24, y + 3, 40, 11, 2) + `<path d="M${x + 32} ${y + 14} v12 M${x + 56} ${y + 14} v12" stroke="${INK_2}" stroke-width="1.4"/>` + foup(x + 22, y + 24, 1.05) + box(['#ffffff', INK_2], x + 31, y + 33, 24, 12, 1) + [0, 3, 5, 8, 10, 13, 16, 18].map((k, i) => `<path d="M${x + 34 + k} ${y + 35.5} v7" stroke="${INK}" stroke-width="${i % 3 ? 1 : 2}"/>`).join('')
      + box('dark', x + 12, y + 67, 62, 6, 1) + box('steel', x + 12, y + 73, 62, 11, 1) + box('steel', x + 74, y + 18, 104, 66, 4) + box(['#ffffff', SLATE], x + 112, y + 27, 56, 26, 2) + box('dark', x + 74, y + 32, 14, 14, 2) + `<path d="M${x + 74} ${y + 36} L${x + 56} ${y + 34} V${y + 44} L${x + 74} ${y + 42} Z" fill="#fca5a5" stroke="#dc2626" stroke-width="1"/>`
      + [0, 3, 5, 8, 11, 14, 16, 20, 24, 27, 30, 33].map((k, i) => `<path d="M${x + 122 + k} ${y + 33} v13" stroke="${INK_2}" stroke-width="${i % 3 ? 1.2 : 2.4}"/>`).join(''),
    null,
    // 核准版本的 Recipe 送進蝕刻機
    (x, y) => box([PINK, PINK], x + 14, y + 8, 48, 9, 2) + sheet23(x + 14, y + 16, 48, 62, [1, 0.7, 0.9, 0.5, 0.8], PINK) + tick(x + 52, y + 66, 1.2) + arrow(x + 68, y + 46, x + 100, y + 46, BLUE, 2.4) + etcher(x + 106, y + 7, false),
    // 電漿點著，感測器訊號即時送出
    (x, y) => etcher(x + 4, y + 5, true) + `<path d="M${x + 76} ${y + 42} H${x + 92}" stroke="${AMBER}" stroke-width="2" stroke-dasharray="4 3"/>` + arrow(x + 90, y + 42, x + 98, y + 42, AMBER, 2) + box(['#ffffff', AMBER], x + 100, y + 6, 78, 72, 3, 1.6)
      + [20, 42, 62].map((d, i) => `<path d="M${x + 106} ${y + d + 4} ${['l12 -8 10 5 12 -10 12 7 10 -4 8 2', 'h14 v-10 h30 v10 h20', 'l14 -3 12 3 12 -6 14 2 12 -7'][i]}" fill="none" stroke="${AMBER}" stroke-width="2" stroke-linejoin="round"/>`).join(''),
    // 履歷頁：最下面一行是這一站剛寫進去的紀錄
    (x, y) => box(['#ffffff', PINK], x + 24, y + 4, 92, 76, 3, 1.8) + box([PINK, PINK], x + 24, y + 4, 92, 9, 2) + [22, 33, 44].map(d => [0, 24, 46, 66].map((dx, i) => `<path d="M${x + 32 + dx} ${y + d} h${[16, 14, 12, 14][i]}" stroke="${MUTED}" stroke-width="2.2"/>`).join('')).join('') + box(['#fce7f3', PINK], x + 28, y + 52, 84, 14, 1.5) + [0, 24, 46, 66].map((dx, i) => `<path d="M${x + 32 + dx} ${y + 59} h${[16, 14, 12, 14][i]}" stroke="${PINK}" stroke-width="2.8"/>`).join('')
      + box('dark', x + 126, y + 30, 34, 12, 3) + shape('steel', `M${x + 139} ${y + 30}v-14a4 4 0 0 1 8 0v14Z`) + box([PINK, PINK], x + 124, y + 42, 38, 5, 1) + arrow(x + 124, y + 58, x + 116, y + 59, PINK, 1.8),
    // 天車在岔路口：往下一台機台，或先進倉儲
    (x, y) => `<path d="M${x} ${y + 34} H${x + 46} C${x + 68} ${y + 34} ${x + 64} ${y + 8} ${x + 88} ${y + 8} H${x + 180} M${x + 46} ${y + 34} C${x + 68} ${y + 34} ${x + 66} ${y + 50} ${x + 88} ${y + 50} H${x + 112}" fill="none" stroke="${MUTED}" stroke-width="3.6"/>` + box('dark', x + 8, y + 34, 32, 9, 2) + foup(x + 9, y + 42, 0.76) + arrow(x + 86, y + 16, x + 108, y + 16, TEAL, 2) + arrow(x + 86, y + 58, x + 108, y + 58, TEAL, 2)
      + machine(x + 122, y + 16, 52, 24) + box('steel', x + 114, y + 48, 64, 36, 2) + [0, 1, 2].map(c => box(['#ffffff', SLATE], x + 118 + c * 19.5, y + 52, 17, 28, 1) + (c === 1 ? '' : foup(x + 119.5 + c * 19.5, y + 63, 0.36))).join('')
  ];
  // 六項核對：每一項畫出通過時的樣子（用詞與圖樣同防呆那張圖），文字在右；全部通過後才由下緣的勾放行，箭頭從那裡接到下一格
  const ok = [
    // 途程上輪到這一站，晶圓盒就在這一站
    line('M3 5H31', '#94a3b8', 2) + dot([TEAL, TEAL], 4, 5, 3.4, 1.4) + dot(['#ffffff', '#94a3b8'], 30, 5, 3.4, 1.6) + dot(['#ffffff', TEAL], 17, 5, 4.6, 2) + dot([TEAL, TEAL], 17, 5, 1.8, 0) + foup(6.6, 11.5, 0.52, 'die'),
    // 機台有這個產品的驗證單，上面蓋了章
    machine(0, 9, 22, 22, '#94a3b8') + box(['#ffffff', TEAL], 16, 6, 17, 25, 1.5, 1.6) + [11, 15].map(y => line(`M19.500 ${y}h10`, '#64748b', 1.5)).join('') + shape([TEAL, ''], 'M22 23l-1.500 7 4 -2 4 2 -1.500 -7Z') + dot([TEAL, '#ffffff'], 24.5, 22, 4, 1),
    // 綠燈亮著
    box('steel', 3, 11, 28, 20, 3) + box(['#ffffff', SLATE], 7, 15, 13, 8, 1) + line('M26 11V8', SLATE, 2) + dot(['#22c55e', GREEN], 26, 5, 4, 1.4) + line('M19 5h-3M20.500 0.500l-2 -1.500M33 5h2', GREEN, 1.6),
    // 盒上沒有掛 Hold 的吊牌（虛線是吊牌會掛的位置）
    foup(0, 5, 0.66, 'die') + line('M27 15c3 0 4 1 4 3M27.500 18h6l1.500 2.500V30h-7.500Z', '#64748b', 1.3, '2 2'),
    // 沙漏上半部還有沙
    glass23(17, 1, 30, 0.72, TEAL),
    // 晶圓盒與機台同一個等級
    foup(0, 13, 0.42, 'die') + line('M18.500 21h3.500M18.500 24.500h3.500', TEAL, 1.6) + box('die', 23.5, 4, 13, 27, 2) + box(['#ffffff', TEAL], 26, 8, 8, 7, 1)
  ];
  const cols = [[10, 90], [142, en ? 118 : 110]], qh = qs.map((q, i) => para(0, 0, L(q), cols[i % 2][1], 11).height), rowsB = [0, 2, 4].map(i => Math.max(33, qh[i], qh[i + 1]) + 6);
  const checks = (x, y0) => {
    const h = rowsB.reduce((a, b) => a + b, 10);
    let y = y0 + 6, o = `<rect x="${x + 6}" y="${y0.toFixed(1)}" width="${cw - 12}" height="${h}" rx="6" fill="#ecfbf7" stroke="#a5dccf"/>`;
    qs.forEach((q, i) => {
      const [dx, w] = cols[i % 2], rh = rowsB[i >> 1] - 6;
      o += at23(x + dx, +(y + rh / 2 - 16.5).toFixed(1), 1, ok[i]) + para(x + dx + 40, +(y + rh / 2 - qh[i] / 2 + 10.6).toFixed(1), L(q), w, 11, INK, 'start').svg;
      if (i % 2) y += rh + 6;
    });
    return o + good(x + cw / 2, +(y0 + h).toFixed(1), 10);
  };
  // 天車放盒那一格與六項核對同一列，列高較高，圖用原尺寸、字放圖下；其餘圖在左、字在右
  const width = i => (i ? tw : cw - 20);
  const textH = i => steps[i].text.reduce((h, [k]) => h + para(0, 0, txt(k), width(i), 11).height + 2, 0);
  const bodyH = i => (i === 1 ? rowsB.reduce((a, b) => a + b, 18) : i ? Math.max(84 * S, textH(i)) : 84 + 14 + textH(i));
  let y = y0 + 16 + head.height - 4, links = '';
  const phone = [`16 ${y0 + 1} 608 0`];
  for (const row of [[0, 1], [2, 3], [4, 5]]) {
    const rh = 42 + Math.max(...row.map(bodyH));
    row.forEach((i, c) => {
      const st = steps[i], x = 16 + c * (cw + gx), mid = y + 32 + (rh - 40) / 2, top = mid - bodyH(i) / 2;
      svg += card(x, y, cw, rh) + `<circle cx="${x + 13}" cy="${y + 16}" r="9" fill="${TEAL}"/>` + t(x + 13, y + 20, String.fromCharCode(65 + i), 11, '#ffffff', 'middle', 700) + tag(x + 24, y + 20, st.sys)
        + (i === 0 ? art[0](x + (cw - 180) / 2, top) : i === 1 ? checks(x, top) : at23(x + 8, (mid - 42 * S).toFixed(1), S, art[i](0, 0)));
      let yy = i === 0 ? top + 84 + 22 : mid - textH(i) / 2 + 11;
      st.text.forEach(([k, kind]) => {
        const p = i === 0 ? para(x + cw / 2, yy, txt(k), width(i), 11, INK_2) : para(x + 16 + 180 * S, yy, txt(k), width(i), 11, kind === 'bold' ? PINK : INK_2, 'start', kind === 'bold' ? 700 : 400);
        svg += p.svg; yy += p.height + 2;
      });
      phone.push(`${i ? 'v ' : ''}${x} ${y.toFixed(1)} ${cw} ${rh.toFixed(1)}`);
    });
    links += arrow(16 + cw + 2, y + rh / 2, 16 + cw + gx - 2, y + rh / 2, TEAL, 2);
    if (row[0] < 4) { const from = 16 + cw + gx + cw / 2, to = 16 + cw / 2, yb = y + rh; links += `<path d="M${from} ${yb} V${yb + 9} H${to} V${yb + 14}" fill="none" stroke="${TEAL}" stroke-width="1.8"/>` + arrow(to, yb + 11, to, yb + 21, TEAL, 1.8); }
    y += rh + 22;
  }
  const hw = en ? 292 : 178;
  phone[0] = `${320 - hw / 2} ${y0 + 2} ${hw} 18`;
  return { svg: svg + `<g class="wide-only">${links}</g>`, height: y - 10, phone: phone.join(';') };
}

// ch23 CIM 與 SEMI 標準各在哪一層（4.7.0 改畫）：左欄由上而下是 MES、EAP 與配方庫、機台，SEMI 通訊標準就是 EAP 與機台之間那條線；
// 右欄是派工與良率管理，以及它指揮的天車。軌道一路通到 Load Port 正上方，天車在那裡把晶圓盒垂直放下。兩欄之間的連線只在橫排時出現
function cimStack(spec, en, kit) {
  const { L, t, para, breakAt, arrow } = tools(spec, en, kit);
  const y0 = 12, y1 = 56, h1 = 92, y2 = y1 + h1 + 26, h2 = 88, y3 = y2 + h2 + (en ? 94 : 74), h3 = 132, xR = 352, wR = 276;
  let svg = t(16, y0 + 14, L('root'), en ? 13 : 14, INK, 'start', 700) + t(16, y0 + 31, L('rootN'), 11, INK_2, 'start');
  const words = (x, y, k, w, c, cut = []) => { const a = para(x, y, L(k), w, 12.5, c, 'start', 700); return a.svg + breakAt(x, y + a.height + 1, L(k + 'D'), cut, w, 11, INK_2, 'start', 400).svg; };
  const server = (x, y, w, h) => box('dark', x, y, w, h, 4) + box(['#ffffff', INK], x + 5, y + 5, w - 10, h - 22, 2) + `<path d="M${x + 7} ${y + h - 9} h${w - 26}" stroke="#94a3b8" stroke-width="2.4"/><circle cx="${x + w - 10}" cy="${y + h - 9}" r="2.6" fill="#4ade80"/>`;
  const knot = (x, y, c = TEAL) => `<circle cx="${x}" cy="${y}" r="3.4" fill="${c}"/>`;
  svg += [[12, y1, 328, h1], [12, y2, 328, h2], [12, y3, 328, h3], [xR, y1, wR, y2 + h2 - y1], [xR, y3, wR, 76]].map(([x, y, w, h]) => card(x, y, w, h, LIGHT, LINE, 8)).join('');
  // MES：畫面上是一條途程，已走過的站塗滿、目前這一站放大
  const mx = 214;
  svg += words(22, y1 + (en ? 24 : 40), 'mes', 184, TEAL) + server(mx, y1 + 10, 116, 72) + `<path d="M${mx + 17} ${y1 + 29} H${mx + 99}" stroke="#94a3b8" stroke-width="2"/>` + [17, 44, 72, 99].map((d, i) => `<circle cx="${mx + d}" cy="${y1 + 29}" r="${i === 2 ? 6.4 : 4.6}" fill="${i < 2 ? TEAL : '#ffffff'}" stroke="${i < 3 ? TEAL : MUTED}" stroke-width="2"/>`).join('') + [41, 49, 57].map((d, i) => `<path d="M${mx + 13} ${y1 + d} h${[84, 64, 74][i]}" stroke="#94a3b8" stroke-width="2.2"/>`).join('');
  // EAP 居中轉送；配方庫裡核准的那一本先校驗再送出
  const ex = 166, eb = y2 + 18, books = [38, 42, 40, 33, 42];
  svg += words(22, y2 + (en ? 20 : 30), 'eap', 136, BLUE, ['校驗']) + box(['#e0f2fe', BLUE], ex, eb, 72, 52, 5, 1.8) + arrow(ex + 10, eb + 18, ex + 62, eb + 18, BLUE, 2.2) + arrow(ex + 62, eb + 34, ex + 10, eb + 34, BLUE, 2.2)
    + box('steel', 268, y2 + 12, 64, 64, 3) + box(['#ffffff', SLATE], 273, y2 + 17, 54, 54, 1) + books.map((h, i) => box(i === 2 ? [TEAL_L, TEAL] : ['#e2e8f0', SLATE], 275.5 + i * 10, y2 + 68 - h, 8.6, h, 1)).join('') + arrow(266, eb + 30, ex + 75, eb + 30, TEAL, 2.4) + tick(ex + 86, eb + 17, 1.1);
  svg += `<path d="M226 ${y1 + 82} V${eb}" stroke="${TEAL}" stroke-width="2.4"/>` + knot(226, y1 + 82) + knot(226, eb);
  // 派工與良率管理：左邊的螢幕排出下一批，右邊的螢幕把晶圓圖和數據對起來
  const my = y2 + h2 - 120;
  svg += words(xR + 12, y1 + 24, 'rtd', wR - 24, BLUE, ['良率']) + server(xR + 12, my, 120, 100) + server(xR + 144, my, 120, 100)
    + [0, 1, 2].map(i => (i ? '' : box([TEAL_L, ''], xR + 21, my + 9, 102, 23, 2)) + foup(xR + 26, my + 10 + i * 23, 0.52, i ? 'steel' : 'die') + `<path d="M${xR + 55} ${my + 21 + i * 23} h${[56, 42, 48][i]}" stroke="${i ? '#94a3b8' : TEAL}" stroke-width="2.8"/>`).join('')
    + wafer(xR + 184, my + 44, 28, 7, (i, j) => (i > 3 && j < 3 ? 'hot' : 'die')) + [16, 26, 48, 21].map((h, i) => box(i === 2 ? 'hot' : ['#cbd5e1', MUTED], xR + 217 + i * 10, my + 72 - h, 7, h)).join('');
  // 機台：腔體、感測器畫面與狀態機；旁邊是 Load Port
  const ty = y3 + 122, tp = y3 + 30;
  svg += `<path d="M18 ${ty} H334" stroke="${MUTED}" stroke-width="2.4"/>` + box('steel', 22, tp, 264, ty - tp, 5) + box(['#ffffff', SLATE], 32, tp + 8, 96, ty - tp - 8, 3) + shape(['#ddd6fe', ''], `M43 ${tp + 22}h74l-9 33h-56Z`) + [60, 80, 100].map(x => arrow(x, tp + 28, x, tp + 50, VIOLET, 2)).join('') + `<path d="M45 ${tp + 19} H115" stroke="${INK_2}" stroke-width="5"/>` + box('si', 52, tp + 55, 56, 5) + box('gate', 58, tp + 61, 44, 10, 1) + `<path d="M80 ${tp + 71} V${ty}" stroke="${INK_2}" stroke-width="5"/>`
    + box(['#ffffff', SLATE], 138, tp + 14, 68, 40, 2) + `<path d="M144 ${tp + 42} l10 -11 9 6 12 -14 10 9 14 -6" fill="none" stroke="${AMBER}" stroke-width="2.2"/>` + box('dark', 286, y3 + 104, 50, 5, 1) + box('steel', 290, y3 + 109, 42, ty - y3 - 109, 1);
  // 狀態機：三個狀態依序切換
  const wx = 247, wy = tp + 48;
  svg += [0, 1, 2].map(i => { const at = (k, r) => { const q = -Math.PI / 2 + (k * 2 * Math.PI) / 3; return [wx + r * Math.cos(q), wy + r * Math.sin(q)]; }; const [ax, ay] = at(i + 0.27, 21), [bx, by] = at(i + 0.68, 21), [px, py] = at(i, 21); return arrow(+ax.toFixed(1), +ay.toFixed(1), +bx.toFixed(1), +by.toFixed(1), VIOLET, 1.8) + dot([i ? '#ffffff' : VIOLET, VIOLET], px, py, 6.5, 2); }).join('');
  // 天車：停在 Load Port 正上方垂直放下；其餘的在軌道上排隊跟進
  const ry = y3 + 13, vehicle = (x, drop) => at23(x, ry, 1.65, oht23(0, 0, drop));
  svg += `<path d="M294 ${ry} H336 M${xR + 6} ${ry} H${xR + wR - 6}" stroke="${MUTED}" stroke-width="5"/>` + vehicle(311, 13) + arrow(311, y3 + 78, 311, y3 + 101, TEAL, 2.4) + [424, 504, 584].map(x => vehicle(x, 0) + arrow(x - 24, ry + 27, x - 44, ry + 27, TEAL, 2.2)).join('');
  // 派工指令直接給天車；軌道與 MES 的連線跨過兩欄
  svg += `<path d="M${xR + 72} ${my + 100} V${y3 + 2}" stroke="${BLUE}" stroke-width="2.4"/>` + arrow(xR + 72, y3 - 4, xR + 72, y3 + 9, BLUE, 2.4) + knot(xR + 72, my + 100, BLUE)
    + `<g class="wide-only"><path d="M330 ${y1 + 46} H${xR}" stroke="${TEAL}" stroke-width="2.4"/>${knot(330, y1 + 46)}${knot(xR, y1 + 46)}<path d="M334 ${ry} H${xR + 8}" stroke="${MUTED}" stroke-width="5"/></g>`;
  // SEMI 標準：EAP 與機台之間的線，兩個方向都有訊息
  const c1 = ex + 18, c2 = ex + 54, mid = (y2 + h2 + y3) / 2;
  const env = (x, y) => box(['#ffffff', VIOLET], x - 12, y - 8.5, 24, 17, 1.5, 1.8) + `<path d="M${x - 12} ${y - 8.5} l12 10 12 -10" fill="none" stroke="${VIOLET}" stroke-width="1.8"/>`;
  svg += arrow(c1, eb + 52, c1, tp, VIOLET, 2.6) + arrow(c2, tp, c2, eb + 52, VIOLET, 2.6) + env(c1, mid - 10) + env(c2, mid + 12) + words(22, y2 + h2 + (en ? 21 : 33), 'semi', 144, VIOLET);
  return { svg, height: y3 + h3 + 12, phone: `11 ${y0} 330 ${y3 + h3 - y0 + 1};${xR - 1} ${y1 - 1} ${wR + 2} ${y3 + 77 - y1}` };
}


// ch23 履歷：左邊是晶圓履歷卡（五個欄位名，右邊的小圖是那一欄記的東西，不填值）；右邊與下方是正文舉的三種用途（並列，不編號）。
// 技術審查修正：良率異常畫成壞晶圓逐站比對、共同機台那一欄加紅框（同 ch16 共通性分析），不畫疊晶圓圖；
// 機台出問題畫成時間軸上經過該機台的一段批（同 ch18），不畫往外擴散的圈。
// 追溯鏈四格用同一個橘色標出同一顆晶片：封裝裡的晶片、晶圓上的那一格、晶圓盒裡的那一片、各站紀錄裡的那一筆，最後接到履歷卡
function waferHistory(spec, en, kit) {
  const { L, t, para, breakAt, arrow, icon } = tools(spec, en, kit);
  const y0 = 12, kx = 16, kw = 236;
  // 履歷卡
  const hp = para(0, 0, L('root'), kw - 70, 12, INK, 'start', 800), rn = para(0, 0, L('rootN'), kw - 70, 10, TEAL, 'start', 700);
  let svg = '', fy = y0 + 22 + Math.max(30, hp.height + rn.height + 6);
  const rows = ['f0', 'f1', 'f2', 'f3', 'f4'].map(k => { const p = para(0, 0, L(k), 134, 10); const r = { k, y: fy, h: Math.max(28, p.height + 6), th: p.height }; fy += r.h + 4; return r; });
  const kh = fy - y0 + 4;
  // 每一欄記的東西，畫在 64 × 24 的範圍
  const marks = [
    line('M4 12H60', '#94a3b8', 2) + [4, 18, 32, 46, 60].map((x, i) => dot([i < 4 ? TEAL : '#ffffff', TEAL], x, 12, i === 3 ? 5.6 : 4, 1.8)).join(''),
    // 多腔體機台：中央傳送腔，四個腔體裡標出用過的那一個
    [[13, 1], [39, 1], [13, 14], [39, 14]].map(([x, y], i) => box(i === 1 ? [TEAL_L, TEAL] : 'steel', x, y, 12, 9, 1.5, i === 1 ? 2 : 1.2)).join('') + box(['#ffffff', SLATE], 25, 3, 14, 18, 3, 1.4) + line('M32 17V8L36 6', SLATE, 2),
    [[34, 0.5, '#94a3b8'], [22, 2.5, TEAL]].map(([x, y, c]) => box(['#ffffff', c], x, y, 19, 21, 1.5, 1.6) + box([c, c], x, y, 19, 5, 1.5, 0) + [10, 14, 18].map((d, i) => line(`M${x + 4} ${y + d}h${[11, 7, 9][i]}`, c, 1.5)).join('')).join(''),
    dot(['#ffffff', TEAL], 32, 12, 11, 2) + line('M32 5V12L37.500 15', TEAL, 2.2),
    wafer(32, 12, 12, 7, (i, j) => (i + j < 4 ? 'res' : i + j > 9 ? 'hbm' : 'die'))
  ];
  svg += card(kx, y0, kw, kh, '#ffffff', TEAL) + waferTop(kx + 22, y0 + 24, 11, '#e2e8f0') + icon('books', kx + 38, y0 + 14, 20, TEAL)
    + para(kx + 64, y0 + 24, L('root'), kw - 70, 12, INK, 'start', 800).svg + para(kx + 64, y0 + 26 + hp.height, L('rootN'), kw - 70, 10, TEAL, 'start', 700).svg;
  svg += rows.map((r, i) => `<rect x="${kx + 8}" y="${r.y - 2}" width="${kw - 16}" height="${r.h}" rx="3" fill="${LIGHT}" stroke="${LINE}"/>` + para(kx + 14, +(r.y - 2 + r.h / 2 - r.th / 2 + 10.6).toFixed(1), L(r.k), 134, 10, INK_2, 'start').svg + at23(kx + 158, +(r.y - 2 + r.h / 2 - 12).toFixed(1), 1, marks[i])).join('');
  // 右上：用在很多地方
  const rx = 268, rw = 356;
  svg += t(rx, y0 + 12, L('many'), 11.5, INK, 'start', 800);
  // 良率異常 → 共通性分析：三片壞晶圓逐站比對，同一欄是同一台機台
  const p1y = y0 + 22, sym = (k, x, y, c) => k === 0 ? `<rect x="${x - 4}" y="${y - 4}" width="8" height="8" fill="none" stroke="${c}" stroke-width="1.3"/>` : k === 1 ? `<path d="M${x} ${y - 5} L${x + 5} ${y + 4} L${x - 5} ${y + 4} Z" fill="none" stroke="${c}" stroke-width="1.3"/>` : `<circle cx="${x}" cy="${y}" r="4.5" fill="none" stroke="${c}" stroke-width="1.3"/>`;
  const pat = [[0, 2, 1, 0, 2], [2, 0, 1, 2, 0], [0, 0, 1, 2, 2], [2, 0, 0, 1, 2]], SHC = [BLUE, VIOLET, PINK];
  const b0 = para(0, 0, L('b0'), 120, 11, AMBER, 'start', 800), l0 = para(0, 0, L('l0'), 120, 10.5, INK, 'start', 700), sh = para(0, 0, L('share'), 120, 10, INK_2, 'start');
  const p1h = Math.max(100, b0.height + l0.height + sh.height + 22);
  svg += card(rx, p1y, rw, p1h, '#ffffff', LINE, 6) + para(rx + 12, p1y + 18, L('b0'), 120, 11, AMBER, 'start', 800).svg
    + para(rx + 12, p1y + 22 + b0.height, L('l0'), 120, 10.5, INK, 'start', 700).svg + para(rx + 12, p1y + 26 + b0.height + l0.height, L('share'), 120, 10, INK_2, 'start').svg;
  const gx = rx + 168, gy = p1y + (p1h - 80) / 2 + 10;
  pat.forEach((row, r) => { svg += waferTop(gx, gy + r * 20, 7, r < 3 ? BAD : TEAL_L, r < 3 ? BAD_S : TEAL) + row.map((k, c) => `<rect x="${gx + 16 + c * 30}" y="${gy + r * 20 - 8}" width="26" height="16" rx="2" fill="${LIGHT}" stroke="${LINE}"/>` + sym(k, gx + 29 + c * 30, gy + r * 20, SHC[k])).join(''); });
  svg += `<rect x="${gx + 14 + 2 * 30}" y="${gy - 11}" width="30" height="62" rx="3" fill="none" stroke="${RED}" stroke-width="1.8"/>`;
  // 機台出問題 → 找出受影響的範圍：時間軸上經過這台機台的一段批
  const p2y = p1y + p1h + 8, b1 = para(0, 0, L('b1'), 120, 11, AMBER, 'start', 800), l1 = para(0, 0, L('l1'), 120, 10.5, INK, 'start', 700);
  const p2h = Math.max(84, y0 + kh - p2y, b1.height + l1.height + 22);
  svg += card(rx, p2y, rw, p2h, '#ffffff', LINE, 6) + para(rx + 12, p2y + 18, L('b1'), 120, 11, AMBER, 'start', 800).svg + para(rx + 12, p2y + 22 + b1.height, L('l1'), 120, 10.5, INK, 'start', 700).svg;
  const ty = p2y + p2h / 2 + 12, tx0 = rx + 146, LOT = 0.48, step = 21;
  svg += `<path d="M${tx0 + 17} ${ty} V${ty + 9} H${tx0 + 44}" fill="none" stroke="${RED}" stroke-width="1.6"/>` + toolBox(tx0, ty - 32, 34, 32, RED, '#fff1f2') + arrow(tx0 + 42, ty + 9, rx + rw - 8, ty + 9, MUTED, 1.6)
    + Array.from({ length: 7 }, (_, k) => foup(tx0 + 44 + k * step, ty - 13, LOT, k > 1 && k < 5 ? 'hot' : 'steel')).join('')
    + `<path d="M${tx0 + 42 + 2 * step} ${ty - 18} V${ty - 25} H${tx0 + 44 + 4 * step + 21} V${ty - 18}" fill="none" stroke="${RED}" stroke-width="1.8"/>`;
  // 下方：客戶回報問題，從一顆晶片一路往回追溯，最後一節接回履歷卡
  const p3y = Math.max(y0 + kh, p2y + p2h) + 14, b2 = para(0, 0, L('b2'), 200, 11, AMBER, 'start', 800);
  const nodes = ['c3', 'c2', 'c1', 'c0'], nw = 110, nx = i => 116 + i * 131, AH = 66;
  const nps = nodes.map(k => para(0, 0, L(k), nw - 8, 10.5, INK, 'middle', 700)), nh = Math.max(...nps.map(p => p.height)) + AH + 14;
  const l2 = para(0, 0, L('l2'), 96, 10, TEAL, 'start', 700);
  const p3h = Math.max(nh + b2.height + 24, l2.height + 50);
  svg += card(16, p3y, 608, p3h, '#ffffff', LINE, 6) + para(612, p3y + 18, L('b2'), 200, 11, AMBER, 'end', 800).svg + breakAt(26, p3y + 30 + b2.height, L('l2'), '晶圓', 82, 10, TEAL, 'start', 700).svg;
  const ny = p3y + b2.height + 14, HIT = 'hot';
  // 每格的圖以中心 x、上緣 y 為準，高 60
  const glyphs = [
    // 各站的紀錄沿途程串起來，中間那一筆就是要找的條件
    (x, y) => box(['#ffffff', TEAL], x - 40, y, 80, 60, 3, 1.8) + line(`M${x - 28} ${y + 9}V${y + 51}`, '#94a3b8', 2) + box(['#ffedd5', ''], x - 36, y + 23, 72, 14, 2) + [9, 30, 51].map((d, i) => dot([i === 1 ? '#fdba74' : TEAL, i === 1 ? WARM : TEAL], x - 28, y + d, i === 1 ? 5 : 3.6, 1.8) + line(`M${x - 17} ${y + d}h${[20, 24, 18][i]}m6 0h${[16, 14, 20][i]}`, i === 1 ? WARM : '#94a3b8', 2.6)).join(''),
    // 開著門的晶圓盒，其中一槽是這一片
    (x, y) => line(`M${x - 12} ${y + 1}h24M${x - 9} ${y + 1}v5M${x + 9} ${y + 1}v5`, SLATE, 2.4) + box('steel', x - 32, y + 6, 64, 54, 4, 1.8) + box(['#ffffff', SLATE], x - 26, y + 11, 52, 44, 1) + [16, 24.5, 33, 41.5, 50].map((d, i) => (i === 2 ? box(HIT, x - 24, y + d - 3, 48, 6, 1, 1.6) : box('si', x - 24, y + d - 1.6, 48, 3.2, 0.5, 0.8))).join(''),
    (x, y) => wafer(x, y + 30, 30, 7, (i, j) => (i === 4 && j === 2 ? HIT : ['#e2e8f0', '#94a3b8'])) + box(HIT, x - 30 + 4 * 60 / 7 + 0.3, y + 2 * 60 / 7 + 0.3, 8, 8, 0.5, 1.8),
    // 封裝好的晶片，掀開上蓋看得到裡面那一顆晶粒
    (x, y) => [-18, -9, 0, 9, 18].map(d => line(`M${x + d} ${y + 3}v7M${x + d} ${y + 50}v7M${x - 27} ${y + 30 + d}h7M${x + 20} ${y + 30 + d}h7`, '#64748b', 3)).join('') + box('dark', x - 23, y + 7, 46, 46, 3, 1.6) + box(HIT, x - 11, y + 19, 22, 22, 1.5, 1.8)
  ];
  nodes.forEach((k, i) => {
    const x = nx(i);
    svg += card(x, ny, nw, nh, i === 0 ? TEAL_XL : LIGHT, i === 0 ? TEAL : LINE, 6) + glyphs[i](x + nw / 2, ny + 6) + para(x + nw / 2, ny + AH + 14, L(k), nw - 8, 10.5, INK, 'middle', 700).svg;
    if (i < 3) svg += go(nx(i + 1) - 2, ny + 36, x + nw + 2, ny + 36, TEAL, 2.4);
  });
  const ux = nx(0) + nw / 2;
  svg += `<g class="wide-only">${line(`M${ux} ${ny}V${y0 + kh + 10}`, TEAL, 1.8, '4 3')}${go(ux, y0 + kh + 12, ux, y0 + kh + 1, TEAL, 1.8)}</g>`;
  // 手機：履歷卡、兩種用途，最後照追溯的方向排成兩列
  const cell = i => `${nx(i) - 0.5} ${ny - 0.5} ${nw + 1} ${nh + 1}`, bw = en ? 158 : 68;
  const phone = [`${kx} ${y0} ${kw} ${kh}`, `267 ${y0 - 2} ${en ? 113 : 71} 18`, `${rx + 6} ${p1y + 4} ${rw - 12} ${p1h - 8}`, `${rx + 6} ${p2y + 4} ${rw - 12} ${p2h - 8}`, `${613 - bw} ${p3y + 6} ${bw} 17 > 25 ${p3y + 19 + b2.height} ${en ? 74 : 60} 31`, `${cell(3)} > ${cell(2)}`, `v ${cell(1)} > ${cell(0)}`].join(';');
  return { svg, height: p3y + p3h + 12, phone };
}

export const PICTORIALS = {
  wrongStation, trackInBlocked, toolUnqualified, productRefused, recipeMismatch, startLocked, qtimeSpent, lotHeld, copperCarrier, frontEndRefuse, pumpVibration, swapBeforeLimit, chamberTraces, predictedMap, mapsToModel, patternsSorted, queueAsIs, queueResorted, wipPipe, queueCurve, oeeCuts, qtimePileup, upstreamGate, vehicleJam, bufferDetour, slantedSlot, robotLocked,
  fabSystemsHub, lotArrival, fabScale, waferHistory, cimStack
};
