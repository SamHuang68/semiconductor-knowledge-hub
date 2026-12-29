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

// 利特爾法則：出口流量一樣，管線裡的晶圓盒多，走完全程就久
const wipPipe = () => [[10, 74, 3], [50, 134, 6]].map(([y, w, n]) => box(['#ffffff', SLATE], 6, y, w - 16, 28, 5, 2) + Array.from({ length: n }, (_, i) => foup(10 + i * ((w - 22) / n), y + 5, 0.44, 'die')).join('')).join('') + go(62, 24, 76, 24, TEAL, 3) + go(122, 64, 136, 64, TEAL, 3)
  + line('M6 43v5M58 43v5M6 45.5H58', '#64748b', 1.6) + line('M6 82v5M118 82v5M6 84.5H118', WARM, 1.6);
// 等待時間：利用率越接近滿載越陡；變異小的那條比較晚才翹起來
const queueCurve = () => axes(14, 10, 126, 66) + line('M126 10V76', '#64748b', 1.8, '4 3') + [[0.055, 0.945, WARM], [0.018, 0.98, TEAL]].map(([k, u, c]) => plot(16, 14, 110 * u, 61, t => (k * t * u) / (1 - t * u) + 0.02, c, 2.8)).join('')
  + foup(24, 52, 0.32) + [54, 69, 84].map(x => foup(x, 28, 0.32, 'hot')).join('');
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
  + box('steel', 112, 60, 28, 22, 3) + line('M126 60V44L104 44', SLATE, 6) + dot('steel', 126, 44, 6, 2) + shape('gate', 'M106 40H92l-10 -3v4l6 3 -6 3v4l10 -3h14Z') + lock23(127, 22, 1.4);

// ch23 規模：斜看的廠區。每個小方塊是一台機台（數百台）、軌道上的小點是晶圓盒，琥珀色路線是其中一批反覆繞回同樣的區域；
// 中央是指揮的塔台。四個概數照正文寫在四角，用短引線指到圖上的對應物；只有 24 小時是正文原數
function fabScale(spec, en, kit) {
  const { L, t, para, arrow } = tools(spec, en, kit);
  const a = 10.6, b = 5.9, N = 24, y0 = 26, big = en ? 15 : 19;
  const P = (u, v, z = 0) => [320 + (u - v) * a, y0 + (u + v) * b - z];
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
  svg += label(16, 12, 'lots', 'lotsD', TEAL, 'start', 170) + lead(en ? 108 : 88, 63, 3.6, 13.2, z, TEAL);
  svg += label(624, 12, 'steps', 'stepsD', RED, 'end', 200) + lead(560, en ? 78 : 58, 21.5, 4.5, z, RED);
  svg += label(16, bottom - (en ? 62 : 44), 'tools', 'toolsD', INK_2, 'start', en ? 175 : 200) + lead(92, bottom - (en ? 66 : 48), 3.5, 23.3, 2, INK_2);
  // 日夜各半的時鐘：不停運轉
  const cx = en ? 446 : 456, cy = bottom - 14;
  svg += `<circle cx="${cx}" cy="${cy}" r="17" fill="#ffffff" stroke="${INK_2}" stroke-width="1.8"/><path d="M${cx} ${cy - 17} A17 17 0 0 0 ${cx} ${cy + 17} Z" fill="${INK_2}"/><path d="M${cx} ${cy} V${cy - 11} M${cx} ${cy} H${cx + 8}" stroke="${RED}" stroke-width="2.2" stroke-linecap="round"/>` + label(624, cy - 7 - big * 0.65, 'hours', null, BLUE, 'end', 170);
  // 結論
  const yb = bottom + 24;
  svg += card(16, yb, 608, 68, LIGHT, LINE) + t(320, yb + 21, L('noOne'), 13.5, INK, 'middle', 800) + t(320, yb + 40, L('systems'), 12, BLUE, 'middle', 700) + t(320, yb + 57, L('like'), 11.5, INK_2);
  return { svg, height: yb + 80 };
}

// ch23 工廠裡的主要系統：中間的橫條是 MES 帳本，上下兩側是同一條走道上的實景，六個系統各自畫在它動手的位置，
// 都接到 MES；虛線是系統之間的直接配合（Recipe 管理供應機台自動化、製程數據交給良率分析），不是全部只聽 MES
function fabSystemsHub(spec, en, kit) {
  const { L, t, para, lines, arrow } = tools(spec, en, kit);
  const xs = [16, 222, 428], cw = 196, ah = 92;
  // 名稱、比喻與工作；中文的工作每個標籤各自成段，英文接成一句
  const words = (x, y, [k, ...ds], sep = ', ') => {
    const p1 = para(x, y, L(k), cw, 12, INK, 'middle', 700), p2 = para(x, y + p1.height, L(k + 'A'), cw, 11, TEAL, 'middle', 700);
    let yy = y + p1.height + p2.height, o = p1.svg + p2.svg;
    for (const text of en ? [ds.map(d => L(k + d)).join(sep)] : ds.map(d => L(k + d))) { const p = para(x, yy, text, cw - 4, 11, INK_2); o += p.svg; yy += p.height; }
    return { svg: o, height: yy - y };
  };
  const tops = [['amhs', 'D', 'D2'], ['disp', 'D'], ['eap', 'D', 'D2']], lows = [['yas', 'D'], ['pcs', 'D2'], ['rms', 'D']];
  const put = (ks, y) => ks.map((k, i) => words(xs[i] + cw / 2, y, k, k[0] === 'amhs' ? ' ' : ', '));
  const th = Math.max(...put(tops, 0).map(p => p.height));
  // 上排文字靠下對齊，貼著它說明的實景
  const ya = 12 + th + 4, ym = ya + ah + 16;
  let svg = tops.map((k, i) => { const h = words(0, 0, k, k[0] === 'amhs' ? ' ' : ', ').height; return words(xs[i] + cw / 2, 24 + th - h, k, k[0] === 'amhs' ? ' ' : ', ').svg; }).join('');
  const floor = y => `<path d="M16 ${y} H624" stroke="${MUTED}" stroke-width="2.4"/>`;
  // 上排實景：天車軌道一路從倉儲走到機台
  svg += card(16, ya, 608, ah, LIGHT, LINE, 6) + floor(ya + ah - 6) + `<path d="M26 ${ya + 12} H614" stroke="${MUTED}" stroke-width="4"/>`;
  const by = ya + ah - 7;
  svg += box('steel', 28, by - 60, 76, 60, 3) + [0, 1].flatMap(r => [0, 1, 2].map(c => box(['#ffffff', SLATE], 33 + c * 23, by - 56 + r * 28, 20, 25, 1) + ((r + c) % 4 === 3 ? '' : foup(35 + c * 23, by - 50 + r * 28, 0.42)))).join('')
    + oht23(146, ya + 14, 12) + arrow(164, ya + 26, 196, ya + 26, TEAL, 2);
  // 派工：號誌管著等待的隊伍，決定下一批是誰
  svg += [0, 1, 2].map(i => foup(236 + i * 33, by - 29, 0.72, i === 2 ? 'die' : 'steel')).join('') + box('dark', 344, by - 60, 17, 40, 4) + box('dark', 350, by - 20, 5, 20) + [['#64748b', 53], ['#64748b', 41], ['#4ade80', 29]].map(([c, d]) => dot([c, c], 352.5, by - d, 4.6, 0)).join('') + arrow(338, by - 38, 306 + 24, by - 38, TEAL, 1.6) + arrow(368, by - 12, 420, by - 12, TEAL, 2.2);
  // 機台自動化：機台旁的翻譯盒，一頭是機台的線、一頭是 MES 的線
  svg += foup(434, by - 27, 0.66) + box('steel', 462, by - 62, 82, 62, 4) + box(['#ffffff', SLATE], 470, by - 55, 66, 22, 2) + `<path d="M474 ${by - 40} l9 -6 8 4 10 -8 9 5 10 -3 10 4" fill="none" stroke="${AMBER}" stroke-width="1.8"/>` + box('dark', 470, by - 24, 26, 24, 1) + dot([GREEN, GREEN], 532, by - 14, 4, 0)
    + box(['#e0f2fe', BLUE], 572, by - 50, 44, 34, 4) + `<path d="M544 ${by - 38} H572 M544 ${by - 28} H572" stroke="${BLUE}" stroke-width="2"/>` + arrow(582, by - 39, 606, by - 39, BLUE, 1.8) + arrow(606, by - 27, 582, by - 27, BLUE, 1.8);
  // MES 帳本：每批晶圓在哪裡、下一步是什麼
  const mt = para(0, 0, L('mes'), 330, 13.5, INK, 'middle', 800), md = para(0, 0, en ? `${L('mesD')}, ${L('mesD2')}` : L('mesD'), en ? 330 : 360, 11);
  const mh = Math.max(74, 14 + mt.height + 16 + md.height + (en ? 0 : 14) + 4), mx = 118, mw = 404;
  svg += card(mx, ym, mw, mh, TEAL_XL, TEAL) + box(['#ffffff', TEAL], mx + 10, ym + 10, 62, mh - 20, 2) + `<rect x="${mx + 10}" y="${ym + 10}" width="62" height="10" fill="${TEAL}"/>`
    + Array.from({ length: Math.floor((mh - 34) / 11) }, (_, i) => `<rect x="${mx + 15}" y="${ym + 25 + i * 11}" width="7" height="6" rx="1" fill="${i === 1 ? '#fdba74' : TEAL_L}" stroke="${i === 1 ? RED : TEAL}" stroke-width=".8"/><path d="M${mx + 27} ${ym + 28 + i * 11} h${22 - (i % 2) * 6} M${mx + 56} ${ym + 28 + i * 11} h10" stroke="${MUTED}" stroke-width="1.8"/>`).join('');
  const mc = mx + 72 + (mw - 72) / 2, y1 = ym + 24;
  svg += para(mc, y1, L('mes'), 318, 13.5, INK, 'middle', 800).svg + t(mc, y1 + mt.height, L('mesA'), 11.5, TEAL, 'middle', 700)
    + (en ? para(mc, y1 + mt.height + 16, `${L('mesD')}, ${L('mesD2')}`, 316, 11).svg : lines(mc, y1 + mt.height + 16, [L('mesD'), L('mesD2')], 11).svg);
  // 下排實景，由左到右：晶圓圖偵查、量測站與管制圖、Recipe 書架
  const yc = ym + mh + 16, cb = yc + ah - 7;
  svg += card(16, yc, 608, ah, LIGHT, LINE, 6) + floor(yc + ah - 6);
  const odd = (i, j) => ((i === 4 && j > 1 && j < 5) || (i === 5 && j === 3) ? 'hot' : 'die');
  svg += [0, 1, 2].map(k => wafer(48 + k * 13, yc + 40 + k * 3, 27, k === 2 ? 7 : 0, odd)).join('') + `<circle cx="84" cy="${yc + 45}" r="16" fill="none" stroke="${INK_2}" stroke-width="3"/><path d="M95.5 ${yc + 57} L112 ${yc + 76}" stroke="${INK_2}" stroke-width="5" stroke-linecap="round"/>`
    + [30, 48, 38, 60, 22].map((h, i) => `<rect x="${132 + i * 14}" y="${cb - h}" width="9" height="${h}" fill="${i === 3 ? '#fdba74' : '#cbd5e1'}" stroke="${i === 3 ? RED : MUTED}"/>`).join('');
  svg += box('steel', 234, cb - 54, 50, 54, 4) + box(['#ffffff', SLATE], 241, cb - 47, 36, 18, 2) + `<path d="M259 ${cb - 29} v10" stroke="${BLUE}" stroke-width="2" stroke-dasharray="3 2"/>` + `<ellipse cx="259" cy="${cb - 14}" rx="17" ry="4.5" fill="#c7d2dc" stroke="${SLATE}"/>`
    + box(['#ffffff', SLATE], 296, yc + 8, 116, 70, 3) + [20, 66].map(d => `<path d="M302 ${yc + d} H406" stroke="${RED}" stroke-width="1.6" stroke-dasharray="5 3"/>`).join('') + `<path d="M302 ${yc + 43} H406" stroke="${MUTED}" stroke-width="1.2"/>`
    + (() => { const v = [43, 38, 50, 41, 47, 35, 45, 14, 42]; return `<path d="M${v.map((d, i) => `${306 + i * 12} ${yc + d}`).join('L')}" fill="none" stroke="${BLUE}" stroke-width="1.8"/>` + v.map((d, i) => `<circle cx="${306 + i * 12}" cy="${yc + d}" r="${d < 20 ? 4 : 2.6}" fill="${d < 20 ? '#fdba74' : '#ffffff'}" stroke="${d < 20 ? RED : BLUE}" stroke-width="1.6"/>`).join(''); })();
  svg += box('steel', 440, yc + 8, 92, 78, 2) + [0, 1].map(r => box(['#ffffff', SLATE], 445, yc + 12 + r * 37, 82, 33) + Array.from({ length: 6 }, (_, i) => { const h = 26 - ((i * 5 + r * 3) % 4) * 3, on = r === 0 && i === 4; return box(on ? [TEAL_L, TEAL] : ['#e2e8f0', SLATE], 448 + i * 12.5, yc + 45 + r * 37 - h, 10, h, 1); }).join('')).join('')
    + sheet23(552, yc + 26, 40, 52, [1, 0.7, 0.9, 0.5], TEAL) + box([TEAL, TEAL], 552, yc + 20, 40, 7, 1);
  // 每個系統接到 MES；虛線是彼此之間的配合
  const drops = [170, 320, 470];
  svg += drops.map(x => `<path d="M${x} ${ya + ah} V${ym} M${x} ${ym + mh} V${yc}" stroke="${TEAL}" stroke-width="2"/>` + [ya + ah, ym, ym + mh, yc].map(y => `<circle cx="${x}" cy="${y}" r="3.2" fill="${TEAL}"/>`).join('')).join('');
  svg += `<path d="M572 ${yc + 18} V${ym + mh / 2} V${by - 9}" fill="none" stroke="${MUTED}" stroke-width="1.8" stroke-dasharray="5 4"/>` + arrow(572, by - 8, 572, by - 15, MUTED, 1.8)
    + `<path d="M232 ${yc + 28} H212" stroke="${MUTED}" stroke-width="1.8" stroke-dasharray="5 4"/>` + arrow(212, yc + 28, 204, yc + 28, MUTED, 1.8);
  const yl = yc + ah + 18, lh = Math.max(...put(lows, 0).map(p => p.height));
  svg += put(lows, yl).map(p => p.svg).join('');
  const yn = yl + lh + 12;
  svg += t(320, yn, L('notAll'), 12, INK_2, 'middle', 700);
  return { svg, height: yn + 12 };
}

// ch23 一批晶圓到站：六格依序，每格上方標當時負責的系統（技術審查修正：一格可標兩個系統，角色與本段時序圖一致）
function lotArrival(spec, en, kit) {
  const { L, t, para, arrow } = tools(spec, en, kit);
  const y0 = 12, cw = 196, gx = 10;
  const sys = { amhs: TEAL, eq: INK_2, eap: BLUE, mes: PINK, fdc: AMBER };
  const tag = (x, y, keys) => { let xx = x, o = ''; keys.forEach(k => { const w = [...L(k)].reduce((s, ch) => s + (/[⺀-鿿]/.test(ch) ? 11 : /[A-Z]/.test(ch) ? 8 : /\s/.test(ch) ? 3.4 : 6.2), 0) + 9; o += `<rect x="${xx}" y="${y - 12.5}" width="${w}" height="17" rx="8.5" fill="#ffffff" stroke="${sys[k]}"/>` + t(xx + w / 2, y, L(k), 11, sys[k], 'middle', 700); xx += w + 2; }); return o; };
  const head = para(320, y0 + 14, L('example'), 600, 12.5, INK, 'middle', 700);
  let svg = head.svg;
  const qs = ['q1', 'q2', 'q3', 'q4', 'q5', 'q6'];
  const steps = [
    { sys: ['amhs', 'eq'], text: [['placedRead']] },
    { sys: ['mes', 'eap'], text: qs.map(q => [q, 'check']) },
    { sys: ['mes', 'eap'], text: [['download'], ['trackIn', 'bold']] },
    { sys: ['eq', 'fdc'], text: [['start', 'bold'], ['toFdc']] },
    { sys: ['eap', 'mes'], text: [['trackOut', 'bold'], ['items'], ['record']] },
    { sys: ['mes', 'amhs'], text: [['next'], ['deliver'], ['stocker']] }
  ];
  const txt = k => k === 'placedRead' ? `${L('placed')}${en ? ', ' : '，'}${L('readId')}` : L(k);
  const textH = st => st.text.reduce((h, [k, kind]) => h + para(0, 0, txt(k), kind === 'check' ? cw - 34 : cw - 16, 11).height + (kind === 'check' ? 4 : 2), 0);
  // 蝕刻腔體：上電極、電漿、晶圓座；on 時點亮電漿
  const etcher = (x, y, on) => box('steel', x, y, 70, 74, 4) + box(['#ffffff', SLATE], x + 6, y + 6, 58, 62, 2) + (on ? shape(['#ddd6fe', ''], `M${x + 12} ${y + 17}h46l-6 26h-34Z`) + [22, 35, 48].map(d => arrow(x + d, y + 24, x + d, y + 41, VIOLET, 1.8)).join('') : '') + `<path d="M${x + 13} ${y + 15} h44" stroke="${INK_2}" stroke-width="4"/>` + box('si', x + 16, y + 44, 38, 5) + box('gate', x + 20, y + 50, 30, 9, 1) + `<path d="M${x + 35} ${y + 59} v9" stroke="${INK_2}" stroke-width="4"/>`;
  // 每格的圖以 180 × 84 為準
  const art = [
    // 天車把晶圓盒降到 Load Port，掃描光束讀盒上的編號
    (x, y) => `<path d="M${x} ${y + 3} H${x + 180}" stroke="${MUTED}" stroke-width="4"/>` + box('dark', x + 24, y + 3, 40, 11, 2) + `<path d="M${x + 32} ${y + 14} v12 M${x + 56} ${y + 14} v12" stroke="${INK_2}" stroke-width="1.4"/>` + foup(x + 22, y + 24, 1.05) + box(['#ffffff', INK_2], x + 31, y + 33, 24, 12, 1) + [0, 3, 5, 8, 10, 13, 16, 18].map((k, i) => `<path d="M${x + 34 + k} ${y + 35.5} v7" stroke="${INK}" stroke-width="${i % 3 ? 1 : 2}"/>`).join('')
      + box('dark', x + 12, y + 67, 62, 6, 1) + box('steel', x + 12, y + 73, 62, 11, 1) + box('steel', x + 74, y + 18, 104, 66, 4) + box(['#ffffff', SLATE], x + 112, y + 27, 56, 26, 2) + box('dark', x + 74, y + 32, 14, 14, 2) + `<path d="M${x + 74} ${y + 36} L${x + 56} ${y + 34} V${y + 44} L${x + 74} ${y + 42} Z" fill="#fca5a5" stroke="#dc2626" stroke-width="1"/>`
      + [0, 3, 5, 8, 11, 14, 16, 20, 24, 27, 30, 33].map((k, i) => `<path d="M${x + 122 + k} ${y + 33} v13" stroke="${INK_2}" stroke-width="${i % 3 ? 1.2 : 2.4}"/>`).join(''),
    () => '',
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
  const AH = 88;
  let y = y0 + 16 + head.height + 6;
  [steps.slice(0, 3), steps.slice(3)].forEach((row, r) => {
    const rh = Math.max(...row.map((st, c) => 40 + (r === 0 && c === 1 ? 0 : AH + 12) + textH(st)));
    row.forEach((st, c) => {
      const i = r * 3 + c, x = 16 + c * (cw + gx), check = i === 1;
      // 圖與文字一起在標籤列以下的空間置中，不把空白全留在最下面
      const slack = Math.max(0, rh - 40 - (check ? 0 : AH + 12) - textH(st)) / 2;
      svg += card(x, y, cw, rh) + `<circle cx="${x + 13}" cy="${y + 16}" r="9" fill="${TEAL}"/>` + t(x + 13, y + 20, String.fromCharCode(65 + i), 11, '#ffffff', 'middle', 700) + tag(x + 24, y + 20, st.sys) + art[i](x + 8, y + 32 + slack);
      let yy = y + 32 + slack + (check ? 14 : AH + 16);
      st.text.forEach(([k, kind]) => {
        const p = kind === 'check' ? para(x + 28, yy, L(k), cw - 34, 11, INK, 'start') : para(x + cw / 2, yy, txt(k), cw - 16, 11, kind === 'bold' ? PINK : INK_2, 'middle', kind === 'bold' ? 700 : 400);
        svg += (kind === 'check' ? tick(x + 15, yy - 3.5, 0.85) : '') + p.svg; yy += p.height + (kind === 'check' ? 4 : 2);
      });
      if (c < 2) svg += arrow(x + cw + 1, y + rh / 2, x + cw + gx - 1, y + rh / 2, TEAL, 2);
    });
    if (r === 0) { const from = 16 + 2 * (cw + gx) + cw / 2, to = 16 + cw / 2, yb = y + rh; svg += `<path d="M${from} ${yb} V${yb + 9} H${to} V${yb + 14}" fill="none" stroke="${TEAL}" stroke-width="1.8"/>` + arrow(to, yb + 11, to, yb + 21, TEAL, 1.8); }
    y += rh + 22;
  });
  return { svg, height: y - 10 };
}

// ch23 CIM 與 SEMI 標準各在哪一層：上層是 MES 與派工／良率管理的伺服器，中層是 EAP 與配方庫，下層是機台與天車；
// SEMI 通訊標準就是 EAP 與機台之間那條線。取代原本四列文字的分支圖，名稱與職責都保留
function cimStack(spec, en, kit) {
  const { L, t, para, breakAt, arrow } = tools(spec, en, kit);
  const y0 = 12, tx = 16, tw = 168, rx = 470, rw = 154;
  let svg = t(tx, y0 + 14, L('root'), en ? 13 : 14, INK, 'start', 700) + t(tx, y0 + 31, L('rootN'), 11, INK_2, 'start');
  const words = (x, y, k, w, c) => { const a = para(x, y, L(k), w, 12.5, c, 'start', 700); return a.svg + breakAt(x, y + a.height + 1, L(k + 'D'), k === 'rtd' ? '良率' : [], w, 11, INK_2, 'start', 400).svg; };
  // 三層底板
  const rows = [[y0 + 46, 88], [y0 + 154, 72], [y0 + 302, 96]];
  svg += rows.map(([y, h]) => card(tx - 4, y, 616, h, LIGHT, LINE, 8)).join('');
  const [ya, yb, yc] = rows.map(r => r[0]);
  const server = (x, y, w, h) => box('dark', x, y, w, h, 4) + box(['#ffffff', INK], x + 5, y + 5, w - 10, h - 22, 2) + `<path d="M${x + 7} ${y + h - 9} h${w - 26}" stroke="#94a3b8" stroke-width="2.4"/><circle cx="${x + w - 10}" cy="${y + h - 9}" r="2.6" fill="#4ade80"/>`;
  // MES：畫面上是一條途程，已走過的站打勾、目前這一站放大
  const mx = 208;
  svg += server(mx, ya + 10, 112, 68) + `<path d="M${mx + 16} ${ya + 27} H${mx + 96}" stroke="#94a3b8" stroke-width="2"/>` + [16, 43, 70, 96].map((d, i) => `<circle cx="${mx + d}" cy="${ya + 27}" r="${i === 2 ? 6 : 4.4}" fill="${i < 2 ? TEAL : '#ffffff'}" stroke="${i < 3 ? TEAL : MUTED}" stroke-width="2"/>`).join('') + [38, 46, 54].map((d, i) => `<path d="M${mx + 12} ${ya + d} h${[80, 62, 72][i]}" stroke="#94a3b8" stroke-width="2.2"/>`).join('');
  // 派工與良率管理：左半是排好的隊伍，右半是晶圓圖對應的分析
  svg += server(352, ya + 10, 106, 68) + [0, 1, 2].map(i => foup(361 + i * 0, ya + 17 + i * 15, 0.3, i ? 'steel' : 'hot') + `<path d="M378 ${ya + 25 + i * 15} h${18 - i * 4}" stroke="#94a3b8" stroke-width="2.2"/>`).join('') + wafer(428, ya + 38, 19, 6, (i, j) => (i > 2 && j < 3 ? 'hot' : 'die'));
  svg += words(tx + 6, ya + (en ? 24 : 30), 'mes', tw, TEAL) + words(rx, ya + (en ? 18 : 24), 'rtd', rw - 6, BLUE);
  // EAP 與配方庫
  svg += box(['#e0f2fe', BLUE], mx, yb + 13, 112, 46, 5, 1.8) + arrow(mx + 18, yb + 29, mx + 94, yb + 29, BLUE, 2) + arrow(mx + 94, yb + 43, mx + 18, yb + 43, BLUE, 2)
    + box('steel', 352, yb + 8, 76, 56, 3) + box(['#ffffff', SLATE], 357, yb + 13, 66, 46, 1) + Array.from({ length: 5 }, (_, i) => box(i === 2 ? [TEAL_L, TEAL] : ['#e2e8f0', SLATE], 361 + i * 12, yb + 56 - [34, 38, 36, 30, 38][i], 10, [34, 38, 36, 30, 38][i], 1)).join('') + arrow(350, yb + 36, 323, yb + 36, TEAL, 2.2) + tick(337, yb + 25, 1)
    + words(tx + 6, yb + (en ? 20 : 28), 'eap', tw, BLUE);
  // 機台與 Load Port；天車在旁邊的軌道上
  const ty = yc + 86;
  svg += `<path d="M${tx + 4} ${ty + 2} H616" stroke="${MUTED}" stroke-width="2.4"/>` + box('steel', 40, yc + 16, 280, 70, 5) + box(['#ffffff', SLATE], 50, yc + 23, 92, 63, 3) + shape(['#ddd6fe', ''], `M60 ${yc + 34}h72l-9 26h-54Z`) + [76, 96, 116].map(x => arrow(x, yc + 40, x, yc + 57, VIOLET, 1.8)).join('') + `<path d="M62 ${yc + 32} H130" stroke="${INK_2}" stroke-width="4"/>` + box('si', 70, yc + 61, 52, 5) + box('gate', 76, yc + 67, 40, 9, 1) + `<path d="M96 ${yc + 76} v10" stroke="${INK_2}" stroke-width="4"/>`
    + box(['#ffffff', SLATE], 156, yc + 28, 72, 34, 2) + `<path d="M162 ${yc + 51} l10 -9 10 5 12 -11 10 7 14 -5" fill="none" stroke="${AMBER}" stroke-width="2"/>` + box('dark', 320, yc + 60, 38, 5, 1) + box('steel', 322, yc + 65, 32, 21, 1) + foup(323, yc + 32, 0.74);
  // 機台的狀態機：三個狀態依序切換
  const wx = 281, wy = yc + 52;
  svg += [0, 1, 2].map(i => { const at = (k, r) => { const q = -Math.PI / 2 + (k * 2 * Math.PI) / 3; return [wx + r * Math.cos(q), wy + r * Math.sin(q)]; }; const [ax, ay] = at(i + 0.27, 17), [bx, by] = at(i + 0.68, 17), [px, py] = at(i, 17); return arrow(+ax.toFixed(1), +ay.toFixed(1), +bx.toFixed(1), +by.toFixed(1), VIOLET, 1.6) + dot([i ? '#ffffff' : VIOLET, VIOLET], px, py, 5.5, 1.8); }).join('');
  svg += `<path d="M330 ${yc + 10} H616" stroke="${MUTED}" stroke-width="4"/>` + oht23(446, yc + 12, 10) + oht23(536, yc + 12, 0) + oht23(588, yc + 12, 0) + arrow(428, yc + 40, 364, yc + 48, TEAL, 2.2);
  // MES 與 EAP 的連線、派工指令直接給天車
  svg += `<path d="M${mx + 56} ${ya + 78} V${yb + 13}" stroke="${TEAL}" stroke-width="2.4"/>` + [ya + 78, yb + 13].map(y => `<circle cx="${mx + 56}" cy="${y}" r="3.4" fill="${TEAL}"/>`).join('') + `<path d="M320 ${ya + 44} H352" stroke="${TEAL}" stroke-width="2.4"/>` + [320, 352].map(x => `<circle cx="${x}" cy="${ya + 44}" r="3.4" fill="${TEAL}"/>`).join('')
    + `<path d="M446 ${ya + 78} V${yc}" stroke="${BLUE}" stroke-width="2.2"/>` + arrow(446, yc - 4, 446, yc + 8, BLUE, 2.2);
  // SEMI 標準：EAP 與機台之間的線，兩個方向都有訊息
  const cx1 = mx + 40, cx2 = mx + 72, s1 = yb + 59, s2 = yc + 16, mid = (yb + 72 + yc) / 2;
  const env = (x, y) => box(['#ffffff', VIOLET], x - 10, y - 7, 20, 14, 1.5, 1.6) + `<path d="M${x - 10} ${y - 7} l10 8 10 -8" fill="none" stroke="${VIOLET}" stroke-width="1.6"/>`;
  svg += arrow(cx1, s1, cx1, s2, VIOLET, 2.4) + arrow(cx2, s2, cx2, s1, VIOLET, 2.4) + env(cx1, mid - 4) + env(cx2, mid + 6);
  svg += words(tx + 6, yb + 72 + (en ? 18 : 34), 'semi', tw, VIOLET);
  return { svg, height: yc + 96 + 12 };
}


// ch23 履歷：左邊是晶圓履歷卡（只放五個欄位名，不填值）；右邊與下方是正文舉的三種用途（並列，不編號）。
// 技術審查修正：良率異常畫成壞晶圓逐站比對、共同機台那一欄加紅框（同 ch16 共通性分析），不畫疊晶圓圖；
// 機台出問題畫成時間軸上經過該機台的一段批（同 ch18），不畫往外擴散的圈；追溯鏈由晶片一路往回接到履歷卡
function waferHistory(spec, en, kit) {
  const { L, t, para, breakAt, arrow, icon } = tools(spec, en, kit);
  const y0 = 12, kx = 16, kw = 236;
  // 履歷卡
  const hp = para(0, 0, L('root'), kw - 70, 12, INK, 'start', 800), rn = para(0, 0, L('rootN'), kw - 70, 10, TEAL, 'start', 700);
  let svg = '', fy = y0 + 22 + Math.max(30, hp.height + rn.height + 6);
  const rows = ['f0', 'f1', 'f2', 'f3', 'f4'].map(k => { const p = para(0, 0, L(k), 128, 10); const r = { k, y: fy, h: Math.max(18, p.height + 6) }; fy += r.h + 4; return r; });
  const kh = fy - y0 + 6;
  svg += card(kx, y0, kw, kh, '#ffffff', TEAL) + waferTop(kx + 22, y0 + 24, 11, '#e2e8f0') + icon('books', kx + 38, y0 + 14, 20, TEAL)
    + para(kx + 64, y0 + 24, L('root'), kw - 70, 12, INK, 'start', 800).svg + para(kx + 64, y0 + 26 + hp.height, L('rootN'), kw - 70, 10, TEAL, 'start', 700).svg;
  svg += rows.map(r => `<rect x="${kx + 8}" y="${r.y - 2}" width="${kw - 16}" height="${r.h}" rx="3" fill="${LIGHT}" stroke="${LINE}"/>` + para(kx + 14, r.y + 10, L(r.k), 128, 10, INK_2, 'start').svg
    + `<rect x="${kx + 152}" y="${r.y + r.h / 2 - 5}" width="66" height="7" rx="2" fill="#e2e8f0"/>`).join('');
  // 右上：用在很多地方
  const rx = 268, rw = 356;
  svg += t(rx, y0 + 12, L('many'), 11.5, INK, 'start', 800);
  // 良率異常 → 共通性分析：三片壞晶圓逐站比對，同一欄是同一台機台
  const p1y = y0 + 22, shape = (k, x, y, c) => k === 0 ? `<rect x="${x - 4}" y="${y - 4}" width="8" height="8" fill="none" stroke="${c}" stroke-width="1.3"/>` : k === 1 ? `<path d="M${x} ${y - 5} L${x + 5} ${y + 4} L${x - 5} ${y + 4} Z" fill="none" stroke="${c}" stroke-width="1.3"/>` : `<circle cx="${x}" cy="${y}" r="4.5" fill="none" stroke="${c}" stroke-width="1.3"/>`;
  const pat = [[0, 2, 1, 0, 2], [2, 0, 1, 2, 0], [0, 0, 1, 2, 2], [2, 0, 0, 1, 2]], SHC = [BLUE, VIOLET, PINK];
  const b0 = para(0, 0, L('b0'), 120, 11, AMBER, 'start', 800), l0 = para(0, 0, L('l0'), 120, 10.5, INK, 'start', 700), sh = para(0, 0, L('share'), 120, 10, INK_2, 'start');
  const p1h = Math.max(96, b0.height + l0.height + sh.height + 22);
  svg += card(rx, p1y, rw, p1h, '#ffffff', LINE, 6) + para(rx + 12, p1y + 18, L('b0'), 120, 11, AMBER, 'start', 800).svg
    + para(rx + 12, p1y + 22 + b0.height, L('l0'), 120, 10.5, INK, 'start', 700).svg + para(rx + 12, p1y + 26 + b0.height + l0.height, L('share'), 120, 10, INK_2, 'start').svg;
  const gx = rx + 168, gy = p1y + (p1h - 80) / 2 + 10;
  pat.forEach((row, r) => { svg += waferTop(gx, gy + r * 20, 7, r < 3 ? BAD : TEAL_L, r < 3 ? BAD_S : TEAL) + row.map((k, c) => `<rect x="${gx + 16 + c * 30}" y="${gy + r * 20 - 8}" width="26" height="16" rx="2" fill="${LIGHT}" stroke="${LINE}"/>` + shape(k, gx + 29 + c * 30, gy + r * 20, SHC[k])).join(''); });
  svg += `<rect x="${gx + 14 + 2 * 30}" y="${gy - 11}" width="30" height="62" rx="3" fill="none" stroke="${RED}" stroke-width="1.8"/>`;
  // 機台出問題 → 找出受影響的範圍：時間軸上經過這台機台的一段批
  const p2y = p1y + p1h + 8, b1 = para(0, 0, L('b1'), 120, 11, AMBER, 'start', 800), l1 = para(0, 0, L('l1'), 120, 10.5, INK, 'start', 700);
  const p2h = Math.max(66, b1.height + l1.height + 22);
  svg += card(rx, p2y, rw, p2h, '#ffffff', LINE, 6) + para(rx + 12, p2y + 18, L('b1'), 120, 11, AMBER, 'start', 800).svg + para(rx + 12, p2y + 22 + b1.height, L('l1'), 120, 10.5, INK, 'start', 700).svg;
  const ty = p2y + p2h / 2 + 4, tx0 = rx + 150;
  svg += toolBox(tx0, ty - 26, 34, 26, RED, '#fff1f2') + `<path d="M${tx0 + 17} ${ty} V${ty + 10} H${tx0 + 40}" fill="none" stroke="${RED}" stroke-width="1.3"/>` + arrow(tx0 + 40, ty + 10, rx + rw - 10, ty + 10, MUTED, 1.2)
    + Array.from({ length: 8 }, (_, k) => icon('foup', tx0 + 44 + k * 19, ty - 10, 16, k >= 3 && k <= 5 ? RED : MUTED)).join('')
    + `<path d="M${tx0 + 44 + 3 * 19 - 2} ${ty - 14} V${ty - 19} H${tx0 + 44 + 5 * 19 + 18} V${ty - 14}" fill="none" stroke="${RED}" stroke-width="1.6"/>`;
  // 下方：客戶回報問題，從一顆晶片一路往回追溯，最後一節接回履歷卡
  const p3y = Math.max(y0 + kh, p2y + p2h) + 12, b2 = para(0, 0, L('b2'), 200, 11, AMBER, 'start', 800);
  const nodes = ['c3', 'c2', 'c1', 'c0'], nw = 116, nx = i => 120 + i * 128;
  const nps = nodes.map(k => para(0, 0, L(k), nw - 12, 10.5, INK, 'middle', 700)), nh = Math.max(...nps.map(p => p.height)) + 34;
  const l2 = para(0, 0, L('l2'), 96, 10, TEAL, 'start', 700);
  const p3h = Math.max(nh + b2.height + 26, l2.height + 50);
  svg += card(16, p3y, 608, p3h, '#ffffff', LINE, 6) + para(612, p3y + 18, L('b2'), 200, 11, AMBER, 'end', 800).svg + breakAt(28, p3y + 30 + b2.height, L('l2'), '晶圓', 82, 10, TEAL, 'start', 700).svg;
  const ny = p3y + b2.height + 16;
  const glyphs = [(x, y) => icon('books', x - 9, y, 18, TEAL), (x, y) => icon('foup', x - 9, y, 18, INK_2), (x, y) => waferTop(x, y + 9, 9, '#e2e8f0'), (x, y) => `<rect x="${x - 7}" y="${y + 2}" width="14" height="14" rx="2" fill="${INK_2}"/>`];
  nodes.forEach((k, i) => {
    const x = nx(i);
    svg += card(x, ny, nw, nh, i === 0 ? TEAL_XL : LIGHT, i === 0 ? TEAL : LINE, 6) + glyphs[i](x + nw / 2, ny + 5) + para(x + nw / 2, ny + 38, L(k), nw - 12, 10.5, INK, 'middle', 700).svg;
    if (i < 3) svg += arrow(nx(i + 1) - 2, ny + nh / 2, x + nw + 2, ny + nh / 2, TEAL, 1.4);
  });
  svg += `<path d="M${nx(0) + nw / 2} ${ny} V${y0 + kh + 4}" stroke="${TEAL}" stroke-dasharray="4 3" stroke-width="1.3"/>` + arrow(nx(0) + nw / 2, y0 + kh + 12, nx(0) + nw / 2, y0 + kh + 2, TEAL, 1.3);
  return { svg, height: p3y + p3h + 12 };
}

export const PICTORIALS = {
  wrongStation, trackInBlocked, toolUnqualified, productRefused, recipeMismatch, startLocked, qtimeSpent, lotHeld, copperCarrier, frontEndRefuse, pumpVibration, swapBeforeLimit, chamberTraces, predictedMap, mapsToModel, patternsSorted, queueAsIs, queueResorted, wipPipe, queueCurve, oeeCuts, qtimePileup, upstreamGate, vehicleJam, bufferDetour, slantedSlot, robotLocked,
  fabSystemsHub, lotArrival, fabScale, waferHistory, cimStack
};
