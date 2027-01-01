// ch22 的段落實物示意圖繪製函式（自 pictorials.js 依章拆出，函式內容未改）；共用配色與工具在 pictorials/shared.js。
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
  BLUE_XL,
  AMBER,
  AMBER_XL,
  PINK,
  PINK_L,
  RED,
  SI,
  LIGHT,
  tools,
  AL,
  GREEN,
  card,
  chipBox
} from './shared.js';
import { box, shape, dot, line, go, good, bad, ring, disc, wafer, balls, axes, plot, heat, WARM, SLATE, VIOLET } from './scenes.js';

// ── 小場景（4.5.0）：最終測試與可靠度。共用的小零件：溫度計、雪花、水滴、火花、封裝好的晶片、烘箱 ──
const thermo22 = (x, y, h, f, c) => box(['#ffffff', SLATE], x - 3.5, y, 7, h - 5, 3.5) + dot([c, SLATE], x, y + h - 6, 6) + line(`M${x} ${y + h - 8}V${y + 4 + (1 - f) * (h - 18)}`, c, 3.4);
const flake22 = (x, y, r) => [0, 60, 120].map(a => { const c = r * Math.cos(a * Math.PI / 180), s = r * Math.sin(a * Math.PI / 180); return line(`M${(x - c).toFixed(1)} ${(y - s).toFixed(1)}L${(x + c).toFixed(1)} ${(y + s).toFixed(1)}`, BLUE, 1.8); }).join('');
const drop22 = (x, y, r = 4) => shape('water', `M${x} ${y - r * 1.6}C${x + r * 0.5} ${y - r * 0.7} ${x + r} ${y - r * 0.3} ${x + r} ${y + r * 0.2}A${r} ${r} 0 0 1 ${x - r} ${y + r * 0.2}C${x - r} ${y - r * 0.3} ${x - r * 0.5} ${y - r * 0.7} ${x} ${y - r * 1.6}Z`);
const spark22 = d => line(d, '#ffffff', 5) + line(d, WARM, 2.2);
const pkg22 = (x, y, w = 24, h = 9, n = 4, m = 'mold') => balls(x, y + h + 2, w, n, 2.2) + box(m, x, y, w, h, 1.5);
// 測試座（4.9.0）：壓頭由上往下直接壓在封裝上，錫球落在座內的接觸針上，針再接到下面的測試板；cx 是中心，全高 53
const socket22 = (cx, y) => shape('steel', `M${cx - 31} ${y + 17}h7v18h48v-18h7v29h-62Z`) + box('board', cx - 35, y + 46, 70, 7, 1) + [0, 1, 2, 3, 4].map(i => line(`M${cx - 16 + i * 8} ${y + 27}v9`, '#92400e', 2.2)).join('')
  + pkg22(cx - 20, y + 9, 40, 13, 5) + box('steel', cx - 17, y, 34, 9, 2);

// 晶圓測試：壞晶粒已標出，吸嘴只取好的
const diesPicked = () => wafer(58, 48, 37, 7, (i, j) => (['1,4', '3,1', '5,3', '4,5'].includes(`${i},${j}`) ? 'hot' : 'die')) + go(99, 48, 111, 48)
  + line('M129 5v8', SLATE, 5) + shape('steel', 'M124 13h10l4 8h-18Z') + box('die', 119, 21, 20, 12, 1) + [40, 55, 70].map(y => box('die', 119, y, 20, 10, 1)).join('');
// 封裝造成的傷：右邊的打線從焊墊翹起，晶粒邊角因封裝應力裂開；基板兩端受力彎曲
const packHurts = () => balls(18, 77, 114, 8, 4) + box('board', 14, 64, 122, 9) + box(['#e2e8f0', SLATE], 22, 22, 106, 42, 3) + box('die', 50, 48, 50, 16)
  + [32, 118].map(x => box('cu', x - 6, 61, 12, 4)).join('') + box('cu', 53, 45, 8, 3) + box('cu', 88, 45, 8, 3)
  + line('M57 45C54 30 36 32 32 61', '#92400e', 2.2) + line('M89 35C98 26 114 32 118 61', WARM, 2.6) + ring(91, 40, 11)
  + line('M50 52l7 3 -2 5 8 4', WARM, 2) + go(10, 34, 10, 56, WARM) + go(140, 34, 140, 56, WARM);
// 最終測試：封裝好的晶片壓進測試座，高溫與低溫各測一次
const hotColdSocket = () => thermo22(28, 22, 46, 0.85, WARM) + thermo22(122, 22, 46, 0.25, BLUE) + flake22(137, 20, 7) + heat(9, 34, 9, 16)
  + line('M75 4v14', SLATE, 6) + box('steel', 58, 18, 34, 9, 2) + box('mold', 55, 28, 40, 13, 2) + [60, 67, 74, 81, 88].map(x => line(`M${x + 1} 42v14`, '#92400e', 2)).join('')
  + shape('steel', 'M44 40h8v8h46v-8h8v20h-62Z') + box('board', 40, 62, 70, 8, 1) + line('M75 70v11h36', SLATE, 2) + box(['#ffffff', SLATE], 112, 73, 30, 13, 2) + line('M116 80h5l2 -4 4 7 3 -5h7', GREEN, 1.6);
// 出貨：裝滿的托盤蓋好，裝箱送出
const trayOut = () => shape('steel', 'M20 26h72v50h-72Z') + [0, 1, 2].flatMap(r => [0, 1, 2, 3].map(c => box(['#ffffff', '#94a3b8'], 24 + c * 17, 30 + r * 15, 13, 11, 1) + box('mold', 26 + c * 17, 32 + r * 15, 9, 7, 1))).join('')
  + go(96, 51, 108, 51, TEAL, 2.4) + shape(['#fde9cf', '#92400e'], 'M112 40l8 -8h24v36l-8 8h-24Z') + line('M112 40h24v36M136 40l8 -8', '#92400e', 1.4) + line('M124 40v36M124 40l8 -8', '#92400e', 1.4) + good(124, 60, 7);

// 預燒：晶片插在板上通電，放進高溫的箱子
const burnInRack = () => box(['#fff1e6', WARM], 10, 8, 112, 74, 6, 2) + [30, 58].map(y => box('board', 20, y + 8, 92, 5, 1) + [26, 48, 70, 92].map(x => box('mold', x, y, 14, 8, 1)).join('')).join('')
  + heat(28, 27, 74, 13) + line('M112 41h22v24M112 69h22', GREEN, 2) + shape(['#ffffff', GREEN], 'M127 62h14v8a7 7 0 0 1 -14 0Z') + line('M130 62v-5M138 62v-5', GREEN, 2.2);
// 早夭：閘極氧化層上的針孔，電流從這裡穿過去
const oxidePinhole = () => box('si', 8, 54, 134, 30) + box('ox', 8, 42, 134, 12) + box('poly', 24, 14, 102, 28) + shape(['#ffffff', WARM], 'M70 42h10l-2 12h-6Z') + line('M75 26v18l-3 4 6 4 -3 4v14', WARM, 2.6)
  + `<path d="M75 78l-5 -9h10Z" fill="${WARM}"/>` + line('M62 58l-6 5M88 58l6 5M61 49h-7M89 49h7', WARM, 1.8) + ring(75, 48, 18);
// 溫度循環：吊籃在熱室和冷室之間來回
const hotColdLift = () => box(['#fff1e6', WARM], 8, 8, 62, 74, 6, 2) + box(['#e6f4fb', BLUE], 80, 8, 62, 74, 6, 2) + heat(24, 74, 30, 14) + flake22(97, 69, 7) + flake22(125, 69, 7)
  + thermo22(20, 14, 32, 0.9, WARM) + thermo22(131, 14, 32, 0.2, BLUE)
  + pkg22(36, 24, 26, 10) + pkg22(88, 24, 26, 10) + go(56, 46, 94, 46, BLUE, 2.4) + go(94, 55, 56, 55, WARM, 2.4);
// 焊球疲勞：矽晶粒幾乎不脹、基板脹得多，焊球被來回剪切而裂開
const bumpShear = () => box('die', 26, 14, 98, 18) + box('board', 10, 62, 130, 16) + [0, 1, 2, 3, 4].map(i => { const x = 36 + i * 19.5, s = (i - 2) * 3; return shape('al', `M${x - 7} 32h14C${x + 11} 42 ${x + 11 + s} 52 ${x + 7 + s} 62h-14C${x - 11 + s} 52 ${x - 11} 42 ${x - 7} 32Z`); }).join('')
  + line('M27 37l6 3 5 -3 6 4', WARM, 2.4) + line('M107 41l6 -4 5 3 7 -3', WARM, 2.4) + go(62, 23, 48, 23, SLATE) + go(88, 23, 102, 23, SLATE) + go(58, 70, 20, 70, WARM, 2.6) + go(92, 70, 130, 70, WARM, 2.6);
// 高溫、高濕、加壓：密閉壓力艙裡有水氣，樣品接著偏壓
const pressureChamber = () => box(['#e6f4fb', SLATE], 14, 18, 104, 64, 16, 3) + line('M88 18v-4', SLATE, 3) + dot(['#ffffff', SLATE], 88, 9, 6.5, 1.8) + line('M88 9l4 -2.5', WARM, 2)
  + pkg22(46, 50, 38, 13, 5) + box('board', 34, 67, 62, 5, 1) + line('M96 69h36M96 72h26v6h10', GREEN, 1.8) + line('M132 62v12M137 65v6', GREEN, 2) + [[32, 38], [50, 32], [70, 40], [92, 34], [104, 50], [28, 56]].map(([x, y]) => drop22(x, y, 4.2)).join('');
// 樹枝狀結晶：水膜下的離子一路長成樹枝，把相鄰兩個焊墊接起來；左邊焊墊被蝕出缺口
const dendriteBridge = () => box('si', 8, 66, 134, 18) + box('ox', 8, 58, 134, 8) + shape('water', 'M20 58C22 22 128 22 130 58Z') + shape('cu', 'M12 40h26l-4 5 5 5 -4 4 3 4H12Z') + box('cu', 104, 40, 34, 18)
  + line('M104 49H80l-10 -5 -14 3 -14 2M88 49l-9 -9 -8 -1M80 49l-10 6 -9 -1M70 44l-7 -8 -7 1M56 47l-7 -6', WARM, 2.2) + ring(66, 47, 17);
// 吸了濕氣的封裝送進迴焊爐：兩個封裝都坐在輸送帶上，爐體左側留出入口，帶子直接穿過去
const wetReflow = () => shape(['#fff1e6', ''], 'M58 68.5V15q0 -5 5 -5h74q5 0 5 5V68.5Z') + line('M58 45V15q0 -5 5 -5h74q5 0 5 5V67', WARM, 2) + [70, 92, 114].map(x => heat(x, 34, 14, 14)).join('') + line('M8 70H142', SLATE, 3) + [20, 42, 64, 86, 108, 130].map(x => dot('steel', x, 77, 5)).join('')
  + pkg22(12, 52.3, 36, 12, 5) + pkg22(90, 52.3, 36, 12, 5) + [[16, 24], [30, 18], [44, 26]].map(([x, y]) => drop22(x, y, 4.4)).join('') + go(23, 33, 23, 49, BLUE) + go(38, 33, 38, 49, BLUE) + go(56, 58.3, 84, 58.3, SLATE, 1.8);
// 爆米花：水氣瞬間汽化，把封膠從晶粒上頂開、裂到外面；基板跟著翹
const popcornBulge = () => shape('board', 'M12 62Q75 76 138 62v9Q75 85 12 71Z') + shape(['#94a3b8', '#334155'], 'M20 63V38C44 34 50 12 75 12S106 34 130 38V63Q75 76 20 63Z') + shape(['#ffffff', WARM], 'M42 50C52 24 98 24 108 50Z') + box('die', 46, 50, 58, 13)
  + line('M106 48l8 -5 3 -6 9 -4', '#ffffff', 5) + line('M106 48l8 -5 3 -6 10 -5', WARM, 2.4) + go(75, 46, 75, 33, WARM) + go(60, 47, 55, 39, WARM) + go(90, 47, 95, 39, WARM);
// 晶圓級測試：探針直接扎在晶圓的測試結構上，量電性隨時間的變化
const waferLevelProbe = () => box('hot', 8, 70, 88, 12, 3) + disc(52, 60, 42, 'si', 5) + [38, 46, 54, 62].map(x => box('cu', x, 57, 5, 4, 0, 0.8)).join('') + line('M41 57L26 34M64 57L82 34', SLATE, 2.6) + box('steel', 14, 26, 24, 9, 2) + box('steel', 70, 26, 24, 9, 2)
  + line('M94 30h8', SLATE, 1.8) + box(['#ffffff', SLATE], 102, 14, 42, 34, 3) + axes(109, 21, 28, 20) + line('M111 38c8 -2 14 -6 24 -14', WARM, 2);
// 電晶體漂移（曲線右移）與銅線裡的空洞
const driftAndVoid = () => axes(12, 12, 52, 62) + line('M16 70C28 69 32 60 36 20', '#64748b', 2.2, '4 3') + line('M28 70C44 69 49 60 53 20', WARM, 2.6) + go(37, 40, 47, 40, WARM)
  + box('low', 78, 10, 64, 72) + box('cu', 84, 16, 52, 16) + box('cu', 103, 32, 14, 26) + box('cu', 84, 58, 52, 16) + shape(['#ffffff', WARM], 'M102.5 32h15v7c-3 5 -5 1 -8 5 -3 3 -5 -1 -7 -4Z') + ring(110, 38, 14);

// 浴缸曲線：前段下降、中段平、後段上升
const bathtub22 = () => axes(16, 12, 118, 66) + shape(['#fde7d3', ''], 'M18 77V18C24 48 34 58 48 59V77Z') + shape(['#fde7d3', ''], 'M102 77V59C116 57 124 42 130 18V77Z') + line('M18 18C24 48 34 59 50 59H100C116 58 124 42 130 18', BLUE, 3) + line('M48 24V77M102 24V77', '#94a3b8', 1.4, '4 3');
// 形狀參數不同，失效率隨時間下降、持平或上升：三條各自的曲線
const threeShapes = () => [7, 55, 103].map(x => axes(x, 12, 36, 64)).join('') + line('M12 18C16 48 24 60 41 63', WARM, 2.8) + line('M60 46H89', SLATE, 2.8) + line('M108 65C126 62 134 48 138 18', BLUE, 2.8);
// 加速推算：高溫高濕的應力點量得到，沿直線外推到使用條件（橫軸是溫度的倒數，右邊較冷）
const stressExtrap = () => axes(16, 10, 122, 66) + line('M24 68L60 50', BLUE, 2.8) + line('M60 50L122 19', BLUE, 2.4, '5 4') + [[26, 67], [37, 60], [48, 57], [59, 50]].map(([x, y]) => dot('hot', x, y, 3.6)).join('') + dot(['#ffffff', TEAL], 122, 19, 5, 2.4)
  + heat(24, 40, 18, 14) + drop22(54, 36, 4.6) + line('M122 27V76', '#94a3b8', 1.4, '3 3');
// 不同失效機制的斜率不同：同一個使用溫度推出的壽命差很多，不能共用加速因子
const slopesDiffer = () => axes(16, 10, 122, 66) + line('M26 66L120 16', BLUE, 2.8) + line('M26 58L120 46', VIOLET, 2.8) + [[26, 66], [40, 58.5], [54, 51]].map(([x, y]) => dot(['#bae6fd', BLUE], x, y, 3.4)).join('') + [[30, 57.5], [70, 52.4], [86, 50.3]].map(([x, y]) => box(['#ddd6fe', VIOLET], x - 3, y - 3, 6, 6, 1)).join('')
  + line('M120 12V76', '#94a3b8', 1.4, '3 3') + go(131, 31, 131, 17, WARM, 2) + go(131, 31, 131, 45, WARM, 2) + line('M78 17h16M78 24h16M91 11l-10 19', WARM, 2.4);
// 電晶體老化：閘極絕緣層與矽的界面出現陷阱，Vt 的漂移先快後慢
const trapDrift = () => box('si', 8, 56, 58, 24) + box('dopN', 8, 56, 14, 12) + box('dopN', 52, 56, 14, 12) + box('ox', 20, 48, 34, 8) + box('poly', 20, 22, 34, 26) + [25, 33, 41, 49].map(x => dot(['#ffffff', WARM], x, 56, 3, 1.8)).join('') + line('M37 22V10', SLATE, 2) + line('M31 10h12', SLATE, 2.4)
  + axes(82, 14, 54, 62) + plot(84, 24, 48, 50, t => 0.12 + 0.86 * t ** 0.32, WARM, 2.8);
// 設計時先留裕度：路徑延遲加上老化會變長的一段，仍在時脈邊緣之前
const agingMargin = () => line('M10 34V14H60V34H112V14H140', SLATE, 2.4) + line('M112 8V82', TEAL, 2, '4 3') + box('steel', 10, 48, 62, 16, 2) + box('hot', 72, 48, 18, 16) + box(['#ccfbf1', TEAL], 90, 48, 22, 16) + line('M93 63l12 -14M99 63l11 -13', TEAL, 1.4)
  + go(101, 74, 90, 74, TEAL, 2) + go(101, 74, 112, 74, TEAL, 2) + good(130, 56);

// 逃逸：出廠時測試通過的晶片，裝到客戶端不久就燒毀
const escapeBurn = () => line('M35 3v9', SLATE, 5) + `<g transform="translate(5 10) scale(.86)">${socket22(35, 0)}</g>` + good(35, 72) + go(68, 46, 81, 46, SLATE, 2.2)
  + box('board', 84, 62, 58, 9, 1) + [90, 134].map(x => box('cu', x - 3, 54, 6, 8)).join('') + pkg22(94, 44, 36, 14, 5) + line('M112 44l-4 5 6 3 -4 6', WARM, 2.6) + heat(101, 38, 22, 20, '#64748b') + shape('hot', 'M112 41c-7 -5 -2 -10 0 -15 3 5 8 9 0 15Z');
// 預燒箱與實際系統測試：弱的晶片在工廠裡就壞掉
const caughtInHouse = () => box(['#fff1e6', WARM], 8, 10, 62, 50, 5, 2) + box('board', 14, 44, 50, 5, 1) + [17, 34, 51].map((x, i) => box(i === 1 ? 'hot' : 'mold', x, 34, 11, 10, 1)).join('') + heat(20, 30, 38, 11) + line('M39 49v18', WARM, 2, '3 2.5') + shape(['#ffffff', WARM], 'M26 68h26l-3 16h-20Z') + bad(39, 76, 6)
  + go(74, 36, 84, 36, TEAL, 2.2) + box('board', 88, 50, 54, 8, 1) + box('mold', 94, 38, 20, 12, 1) + [120, 126, 132].map(x => box('hbm', x, 36, 4, 14, 0.5)).join('') + box(['#ffffff', SLATE], 98, 10, 36, 20, 2) + line('M103 17h20M103 23h13', TEAL, 2) + line('M116 30v8', SLATE, 1.6) + good(115, 73);
// 老化時序違例：同一條路徑一年比一年慢，最後超過時脈邊緣
const lateEdge = () => line('M10 28V12H58V28H106V12H140', SLATE, 2.4) + line('M106 6V84', SLATE, 2, '4 3') + box('steel', 10, 38, 70, 11, 2) + box('steel', 10, 53, 70, 11, 2) + box('hot', 80, 53, 16, 11) + box('steel', 10, 68, 70, 11, 2) + box('hot', 80, 68, 42, 11) + bad(134, 73);
// 監測到變慢就調整電壓，同一條路徑縮回時脈邊緣之內；界面的氘原子讓老化變慢
const monitorAvs = () => line('M106 6V84', SLATE, 2, '4 3') + box('steel', 10, 68, 70, 11, 2) + box('hot', 80, 68, 14, 11) + go(124, 73, 98, 73, TEAL, 2.4)
  + box('si', 10, 36, 52, 18) + box('ox', 20, 30, 32, 6) + box('poly', 20, 12, 32, 18) + [24, 32, 40, 48].map(x => dot(['#0f766e', '#ffffff'], x, 36, 3.2, 1)).join('') + line('M70 48H82V20H98', TEAL, 3) + go(90, 44, 90, 25, TEAL, 2)
  + dot(['#ffffff', SLATE], 126, 32, 14, 2) + line('M116 37a11 11 0 0 1 20 0', '#94a3b8', 2) + line('M126 38l6 -9', TEAL, 2.4);
// 靜電損傷與防護（4.9.0 重畫）：兩格用同一個吸嘴、同一顆站在工作台上的晶片，只差有沒有電荷。圓形放大圖是接腳後面那個保護二極體的剖面
const nozzle22 = (x = 50) => line(`M${x} 3v11`, SLATE, 6) + shape('steel', `M${x - 11} 14h22v9l6 11h-34l6 -11Z`);
const leadChip = () => line('M4 82.5H146', '#94a3b8', 3) + [[38, -5], [45, -5], [55, 5], [62, 5]].map(([x, d]) => line(`M${x} 66v13h${d}`, '#64748b', 2.6)).join('') + box('mold', 31, 50, 38, 17, 2);
// 二極體：矽裡的 n+ 區接著金屬焊墊；hit 時接面被放電熔出一個小點
const diode22 = (cx, cy, r, hit) => { const id = `diode22-${hit ? 'hit' : 'ok'}`, k = r / 24, at = (x, y, w, h, m) => box(m, cx + x * k, cy + y * k, w * k, h * k, 0, 0.9);
  return `<clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath>` + dot(['#ffffff', ''], cx, cy, r) + `<g clip-path="url(#${id})">${at(-26, -4, 52, 32, 'si')}${at(-16, -4, 24, 13, 'dopN')}${at(-26, -10, 15, 6, 'ox')}${at(3, -10, 25, 6, 'ox')}${at(-11, -10, 14, 6, 'al')}${at(-26, -17, 40, 7, 'al')}${hit ? shape('hot', `M${cx + 3 * k} ${cy + 1 * k}l${4 * k} ${3 * k} ${5 * k} ${-1 * k} ${1 * k} ${6 * k} ${4 * k} ${4 * k} ${-6 * k} ${2 * k} ${-3 * k} ${5 * k} ${-4 * k} ${-5 * k} ${-6 * k} ${-1 * k} ${3 * k} ${-6 * k}Z`, 1.4) : ''}</g>` + `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${hit ? WARM : TEAL}" stroke-width="2"/>`; };
// 帶電的吸嘴靠近接腳，瞬間放電；外表看不出來，裡面的接面已經熔傷
const pickSpark = () => nozzle22() + [[43, 21], [57, 21], [43, 29.5], [57, 29.5]].map(([x, y]) => line(`M${x - 2.6} ${y}h5.2M${x} ${y - 2.6}v5.2`, WARM, 1.8)).join('')
  + leadChip() + spark22('M69 37l9 4 -5 7 8 5 -7 7 5 6 -9 7') + line('M83 42l5 -3M85 53l6 0', WARM, 1.8) + line('M71 77L103 62', SLATE, 1.2, '3 2.5') + diode22(121, 42, 25, true);
// 吸嘴接地、離子風機吹走電荷，晶片接腳有靜電防護：同一個接面完好
const groundIonizer = () => nozzle22() + line('M39 19H16v36', GREEN, 2.4) + line('M6 55h20M10 60h12M14 65h4', GREEN, 2.4)
  + leadChip() + shape(['#ccfbf1', TEAL], 'M50 52l6 2.2v3.6c0 3.6 -3.4 5.4 -6 6.4 -2.6 -1 -6 -2.8 -6 -6.4v-3.6Z') + line('M69 77L108 67', SLATE, 1.2, '3 2.5') + diode22(124, 62, 17, false)
  + box('steel', 112, 6, 31, 31, 4) + dot(['#ffffff', SLATE], 127.5, 21.5, 11.5) + line('M127.5 12v19M119.3 16.8l16.4 9.4M119.3 26.2l16.4 -9.4', SLATE, 2) + go(107, 21, 92, 26, '#64748b', 1.6) + [[100, 13], [88, 17], [78, 26], [90, 36], [77, 41], [101, 33]].map(([x, y], i) => dot([i % 2 ? '#ddd6fe' : '#bae6fd', i % 2 ? VIOLET : BLUE], x, y, 3)).join('');

// ch22 最終測試：進料 → 分類機把晶片放進測試座 → 測試機做功能和電性測試（高溫、低溫各一次）→ 依速度或功耗分級；
// 有些產品另做系統級測試。取代原本三個方框的流程圖，三步順序保留
// 4.9.0：主角改成測試座。分類機的手臂先把晶片壓進高溫的測試座、再壓進低溫的測試座，兩塊測試板都接到同一台測試機；
// 每個出料盒前面的指針盤表示這一級實際跑多快
function finalTest(spec, en, kit) {
  const { L, t, para, breakAt, arrow, icon } = tools(spec, en, kit);
  const chip = (x, y) => box('mold', x, y, 14, 9, 1.5), rail = 46;
  // ① 進料盤上的封裝好的晶片
  let svg = box([LIGHT, INK_2], 16, 82, 62, 48, 3) + [0, 1, 2].flatMap(j => [0, 1].map(i => box('mold', 23 + i * 26, 88 + j * 13, 22, 9, 1.5))).join('')
    + para(47, 148, L('packaged'), 78, 11, INK_2).svg + arrow(82, 106, 99, 106, TEAL, 2);
  // ② 分類機的軌道橫跨整條動線；晶片不經過測試機（技術審查後修正），測完再依結果放進出料盒
  const carrier = x => box(['#64748b', INK_2], x - 12, rail - 6, 24, 12, 2);
  svg += `<path d="M112 ${rail} H506" stroke="${INK_2}" stroke-width="5" stroke-linecap="round"/>` + go(164, 35, 228, 35, TEAL, 1.8) + `<g class="wide-only">${go(260, 35, 439, 35, TEAL, 1.8)}</g>`;
  const station = (cx, hot) => box(hot ? ['#fff1e6', WARM] : ['#e6f4fb', BLUE], cx - 44, 60, 88, 74, 5, 2) + line(`M${cx} ${rail + 6}V72`, SLATE, 6) + socket22(cx, 72) + carrier(cx)
    + (hot ? icon('thermometer', cx - 42, 63, 21, RED) + heat(cx + 23, 82, 14, 14) : icon('snowflake', cx - 41, 64, 19, BLUE) + icon('snowflake', cx + 22, 64, 19, BLUE));
  svg += station(148, true) + station(244, false) + t(196, 24, L('handler'), 12, INK, 'middle', 700) + t(196, 162, L('socket'), 11.5, AMBER, 'middle', 700) + para(196, 177, L('temps'), 190, 11, INK_2).svg;
  // ③ 測試機以纜線連到兩塊測試板，測試結果以虛線回報給分類機
  svg += line('M148 125V143H332V122M244 125V143', INK_2, 2) + box([LIGHT, INK_2], 303, 72, 58, 50, 4, 1.4) + box([BLUE_XL, BLUE], 309, 78, 46, 26, 2) + icon('tester', 321, 80, 22, BLUE) + line('M310 113h20M342 113h11', SLATE, 2)
    + line(`M332 72V${rail + 4}`, BLUE, 1.4, '2 3') + t(332, 24, L('tester'), 12, INK, 'middle', 700) + para(332, 162, L('tests'), 84, 11, BLUE, 'middle', 600).svg;
  // ④ 依速度或功耗分級，放進不同的出料盒；指針由右（快）到左（慢）
  const bins = [[392, TEAL_L, TEAL, 55], [436, BLUE_L, BLUE, 0], [480, AMBER_XL, AMBER, -55]];
  svg += line(`M455 ${rail + 6}V64`, SLATE, 4) + box(['#64748b', INK_2], 448, 62, 14, 5, 1) + chip(448, 67) + carrier(455)
    + bins.map(([x, f, c, deg], i) => { const a = (deg - 90) * Math.PI / 180, cx = x + 19, cy = 122; return [[5, 86], [19, 86], [12, 77]].slice(0, 3 - i).map(([dx, y]) => chip(x + (i === 2 ? 12 : dx), y)).join('') + box([f, c], x, 94, 38, 36, 2, 1.4)
      + `<path d="M${cx - 14} ${cy}a14 14 0 0 1 28 0z" fill="#ffffff" stroke="${c}" stroke-width="1.4"/>` + line(`M${cx} ${cy - 1}L${(cx + Math.cos(a) * 10).toFixed(1)} ${(cy - 1 + Math.sin(a) * 10).toFixed(1)}`, INK, 2.2); }).join('');
  const sp = para(455, 151, L('speedPower'), en ? 146 : 156, 11, INK_2), sold = para(455, 153 + sp.height, L('sold'), 156, 11, TEAL, 'middle', 700);
  svg += t(455, 24, L('binning'), 12, INK, 'middle', 700) + sp.svg + sold.svg;
  // 系統級測試：從分級之後另外拉出（不是只有某一級要做），放進接近真實產品的環境，執行實際的軟體
  svg += line('M411 130V135H532M455 130V135M499 130V135M532 135V112H537', MUTED, 1.4, '4 2.5') + `<path d="M544 112l-8 -4.5v9z" fill="${MUTED}"/>` + box([PINK_L, PINK], 546, 86, 78, 44, 3) + box('board', 550, 116, 28, 6, 1) + pkg22(552, 102, 24, 10, 4)
    + box(['#ffffff', PINK], 582, 92, 38, 30, 2) + [0, 1, 2].map(k => line(`M587 ${100 + k * 7}h${27 - k * 7}`, PINK, 1.6)).join('')
    + breakAt(585, 66, L('slt'), '（', 80, 11, PINK, 'middle', 700).svg + para(585, 151, L('sltDo'), 80, 11, INK_2).svg;
  const mid = 188 + (en ? 14 : 0), end = Math.ceil(155 + sp.height + sold.height);
  return { svg, height: Math.max(mid, end) + 6, phone: `14 80 66 ${en ? 86 : 72};v 100 10 276 ${mid - 10};v 376 10 250 ${end - 10}` };
}

// ch22 晶片怎麼老化：四種機制各畫一格小剖面，取代原本四分支的方框圖（四個機制名稱與結果都保留，改用正文原句）
function agingMechanisms(spec, en, kit) {
  const { L, t, para, lines, arrow, icon } = tools(spec, en, kit);
  const y0 = 12, cw = 146, gap = (608 - 4 * cw) / 3;
  let svg = `<rect class="wide-only" x="16" y="${y0}" width="608" height="30" rx="6" fill="${AMBER_XL}" stroke="${AMBER}"/><rect class="phone-only" x="149" y="${y0}" width="341" height="30" rx="6" fill="${AMBER_XL}" stroke="${AMBER}"/>` + t(320, y0 + 20, L('stress'), 12, AMBER, 'middle', 700);
  const top = y0 + 44, ah = 124;
  // 英文的接法照正文：電遷移與熱載子用逗號，介電層崩潰直接接成一句；中文每個標籤一行，長句在逗號後斷開，不把詞拆開
  const cells = [['em', ['emDo1', 'emDo2'], ', '], ['tddb', ['tddbDo1', 'tddbDo2'], ' '], ['hci', ['hciDo1', 'hciDo2'], ', '], ['bti', ['btiDo'], ' ']];
  const desc = (x, y, ks, sep) => en ? para(x, y, ks.map(L).join(sep), cw - 14, 11, INK_2) : lines(x, y, ks.flatMap(k => L(k).split(k === 'hciDo1' ? /(?=撞進)/ : /(?<=，)/)), 11, INK_2, 'middle');
  const th = Math.max(...cells.map(([k]) => para(0, 0, L(k), cw - 12, 11, INK, 'middle', 700).height));
  const dh = Math.max(...cells.map(([, ks, sep]) => desc(0, 0, ks, sep).height));
  // 4.9.0：四格都放大到卡片寬，每格用橘紅色標出受傷的位置。畫在 146 寬的方格裡
  const art = [
    // 電遷移：電子沿導線流動，把金屬原子一路推向下游；上游端留下空洞而斷線，下游端堆起來（箭頭標明是電子，審查意見）
    () => t(73, 20, L('electrons'), 11, BLUE, 'middle', 700) + go(14, 30, 132, 30, BLUE, 2) + box('low', 5, 40, 136, 70, 0, 1) + shape('cu', 'M5 62H98C104 62 102 47 115 47S126 62 132 62H141V98H5Z', 1.4)
      + shape(['#ffffff', RED], 'M30 62H52l3 8 -5 7 6 8 -4 13H28l4 -10 -6 -9 6 -8Z', 1.6) + [[64, 71], [68, 88], [87, 79], [98, 92], [109, 73], [107, 57], [119, 55], [122, 67], [120, 84], [133, 74], [133, 90]].map(([a, b]) => dot(['#ffffff', RED], a, b, 3.8, 1.4)).join('')
      + [[69, 71, 81], [73, 88, 86], [92, 79, 104]].map(([a, b, c]) => go(a, b, c, b, RED, 1.5)).join(''),
    // 介電層崩潰：電場由閘極垂直穿過薄絕緣層，箭頭只到絕緣層底面；裡面的缺陷連成一條貫穿的擊穿路徑
    () => t(73, 20, L('field'), 11, '#1d4ed8', 'middle', 700) + box('si', 8, 88, 130, 26) + box('ox', 16, 56, 114, 32) + box('poly', 16, 28, 114, 28)
      + [28, 45, 101, 118].map(d => go(d, 58, d, 86, '#1d4ed8', 1.6)).join('') + line('M74 57L70 64 78 71 71 79 74 87', RED, 2.6) + [[70, 64], [78, 71], [71, 79]].map(([a, b]) => dot('hot', a, b, 4, 1.4)).join(''),
    // 熱載子效應：電子沿通道加速，在汲極附近有高能量的電子撞進閘極絕緣層
    () => box('si', 8, 72, 130, 38) + [12, 100].map(d => box('dopN', d, 72, 34, 20, 2)).join('') + box('ox', 40, 55, 66, 17) + box('poly', 40, 22, 66, 33)
      + [52, 65, 80].map((d, i) => dot(['#38bdf8', BLUE], d, 79, 2.8 + i * 0.7, 1.2)).join('') + go(50, 91, 94, 91, BLUE, 1.8) + go(85, 76, 95, 65.5, RED, 2.2) + [[97, 62], [87, 61]].map(([a, b]) => dot('hot', a, b, 3.6, 1.4)).join(''),
    // 偏壓溫度不穩定：高溫加上閘極電壓，通道與絕緣層的界面長出陷阱（與圖 22.7 同一種橘圈），Vt 隨時間漂移（無刻度，兩軸標 Vt 與時間）
    () => box('si', 8, 54, 130, 24) + [12, 104].map(d => box('dopN', d, 54, 30, 13, 2)).join('') + box('ox', 38, 45, 70, 9) + box('poly', 38, 18, 70, 27) + line('M73 18V9M66 9h14', SLATE, 2.2) + icon('thermometer', 9, 16, 24, RED)
      + [48, 58, 68, 78, 88, 98].map(d => dot(['#ffffff', WARM], d, 54, 3.6, 1.9)).join('') + axes(34, 88, 72, 32) + plot(35, 90, 66, 29, u => 0.1 + 0.88 * u ** 0.32, WARM, 2.6) + t(28, 97, L('vt'), 11, INK_2, 'end', 700) + t(140, 124, L('time'), 11, INK_2, 'end', 600)
  ];
  cells.forEach(([k, ks, sep], i) => {
    const x = 16 + i * (cw + gap);
    svg += card(x, top, cw, 34 + th + ah + dh) + para(x + cw / 2, top + 20, L(k), cw - 12, 11, INK, 'middle', 700).svg + `<g transform="translate(${x} ${(top + 8 + th).toFixed(1)})">${art[i]()}</g>` + desc(x + cw / 2, top + 25 + th + ah, ks, sep).svg;
    svg += `<path d="M${x + cw / 2} ${y0 + 30} V${top}" stroke="${AMBER}" stroke-dasharray="3 2"/>`;
  });
  const ch = 34 + th + ah + dh, cell = i => `${(16 + i * (cw + gap)).toFixed(1)} ${top + 1} ${cw} ${ch.toFixed(1)}`;
  return { svg, height: Math.ceil(top + ch + 8), phone: `148 12 343 29.2;${cell(0)} + ${cell(1)};${cell(2)} + ${cell(3)}` };
}

// ch22 可靠度：上層照搬舊流程三步；下層是正文表格的四種常見測試，各畫做法（表格照常顯示，卡片不接到推算壽命）。
// 技術審查修正：溫度循環畫成梯形（高低溫各停留一段），HAST 同時畫高溫、高濕、加壓，ESD 畫測試設備的放電尖端而不是手指
function accelTests(spec, en, kit) {
  const { L, t, para, breakAt, arrow, icon } = tools(spec, en, kit);
  const y0 = 12, bw = 230;
  // 左格：同樣的晶片放進加熱箱，溫度、電壓、濕度都比平常高
  const hp = para(0, 0, L('s0'), bw - 16, 11.5, INK, 'middle', 800), np0 = para(0, 0, L('n0'), bw - 16, 11);
  const bh = 150, cx = 16 + bw / 2, ch0 = bh - 34 - hp.height - np0.height, yc = y0 + ch0 - 18;
  const chips = (x, y, n, gap, m) => Array.from({ length: n }, (_, i) => box(m, x + i * gap, y, 14, 9, 1.5)).join('');
  let svg = card(16, y0, bw, bh, AMBER_XL, AMBER, 6) + box(['#fff1e6', WARM], 52, y0 + 12, 152, ch0, 5, 2) + box('board', 68, yc, 120, 7, 1)
    + [0, 1, 2, 3].map(i => box('mold', 74 + i * 28.5, yc - 13, 22, 13, 1.5)).join('') + heat(86, yc + 24, 86, 11)
    + icon('thermometer', 58, y0 + 16, 20, RED) + drop22(180, y0 + 26, 4.5) + drop22(192, y0 + 34, 3.6) + drop22(168, y0 + 32, 3.2)
    + line(`M188 ${yc + 3}H222V${y0 + 34}`, SLATE, 2) + shape(['#fdba74', WARM], `M224 ${y0 + 12}l-9 12h6l-3 11 11 -14h-6l4 -9Z`)
    + para(cx, y0 + ch0 + 30, L('s0'), bw - 16, 11.5, INK, 'middle', 800).svg + para(cx, y0 + ch0 + 31 + hp.height, L('n0'), bw - 16, 11, INK_2).svg;
  // 右圖：兩組同樣的晶片、同一把時間尺。加速那組很快就壞；每一顆的時間乘上同一個倍率，就是正常使用下的壽命
  const gx = 284, T0 = gx + 54, yA = y0 + 32, yB = y0 + 114, early = [30, 41, 51, 60], K = 4.5, dead = (x, y) => box(['#ffedd5', WARM], x - 5.5, y - 12, 11, 11, 1.5) + line(`M${x - 2.6} ${y - 9.1}l5.2 5.2m0 -5.2l-5.2 5.2`, WARM, 1.6);
  const far = early.map(v => T0 + v * K), near = early.map(v => T0 + v), mid = (near[1] + near[2]) / 2, midB = (far[1] + far[2]) / 2;
  const row = (y, hotBox) => box(hotBox ? ['#fff1e6', WARM] : ['#ffffff', SLATE], gx + 2, y - 26, 46, 34, 4, 1.6) + chips(gx + 9, y - 21, 2, 18, 'mold') + chips(gx + 9, y - 6, 2, 18, 'mold') + go(T0 - 2, y, gx + 340, y, SLATE, 1.6);
  svg += row(yA, true) + row(yB, false) + near.map(x => dead(x, yA)).join('') + far.map(x => dead(x, yB)).join('')
    + near.map((x, i) => line(`M${x.toFixed(1)} ${yA + 3}L${far[i].toFixed(1)} ${yB - 15}`, '#7fb8b2', 1.1, '3 3')).join('') + go(mid, yA + 4, midB, yB - 15, TEAL, 2.4)
    + t(near[3] + 14, yA - 7, L('s1'), 12, RED, 'start', 800) + para(gx + 342, yA + 22, L('s2'), 126, 11.5, TEAL, 'end', 800).svg
    + line(`M${T0} ${yB + 6}v10M${far[0].toFixed(1)} ${yB + 6}v10M${T0} ${yB + 11}H${far[0].toFixed(1)}`, BLUE, 1.6) + para(T0, yB + 30, L('n2'), 220, 11.5, BLUE, 'start', 800).svg;
  // 前三種是加速老化，用括線接到「加速測試」；靜電放電測試不用來推算壽命，隔著虛線另放一格，不接到上面
  const y1 = y0 + bh + 30, cy0 = y1 + 14, cw = 142, ph = 74, xOf = i => (i < 3 ? 16 + i * 148 : 482);
  svg += t(16, y1, L('common'), 11.5, INK, 'start', 800)
    + `<path class="wide-only" d="M190 ${y0 + bh} V${y1 + 4} M${xOf(0) + cw / 2} ${cy0} V${y1 + 4} H${xOf(2) + cw / 2} V${cy0} M${xOf(1) + cw / 2} ${y1 + 4} V${cy0}" fill="none" stroke="${AMBER}" stroke-width="1.6"/>`;
  const pics = [
    // HTOL：加熱箱內的晶片接上電源，旁邊是時鐘（不寫時數）
    (x, y) => `<rect x="${x + 14}" y="${y + 8}" width="84" height="56" rx="6" fill="#fff7ed" stroke="${RED}" stroke-width="1.4"/>` + icon('thermometer', x + 18, y + 12, 16, RED)
      + chipBox(x + 44, y + 30, 30, 16) + `<path d="M${x + 74} ${y + 38} H${x + 112}" stroke="${GREEN}" stroke-width="1.6"/>`
      + `<path d="M${x + 116} ${y + 31} A7 7 0 1 0 ${x + 124} ${y + 31}" fill="none" stroke="${GREEN}" stroke-width="1.6"/><path d="M${x + 120} ${y + 26} v8" stroke="${GREEN}" stroke-width="1.6"/>`
      + icon('clock', x + 110, y + 46, 18, BLUE),
    // 溫度循環：梯形溫度曲線，高溫段紅、低溫段藍；下方封裝受熱膨脹、受冷收縮
    (x, y) => {
      const hi = y + 14, lo = y + 38, P = [[x + 10, lo], [x + 22, lo], [x + 34, hi], [x + 56, hi], [x + 68, lo], [x + 90, lo], [x + 102, hi], [x + 124, hi], [x + 136, lo]];
      let o = `<path d="M${P.map(p => p.join(' ')).join(' L')}" fill="none" stroke="${INK_2}" stroke-width="1.2"/>`;
      o += [[2, 3], [6, 7]].map(([a, b]) => `<path d="M${P[a].join(' ')} L${P[b].join(' ')}" stroke="${RED}" stroke-width="3"/>`).join('') + [[0, 1], [4, 5]].map(([a, b]) => `<path d="M${P[a].join(' ')} L${P[b].join(' ')}" stroke="${BLUE}" stroke-width="3"/>`).join('');
      o += icon('thermometer', x + 37, y + 18, 15, RED) + icon('snowflake', x + 71, y + 18, 15, BLUE);
      const py = y + 54;
      o += `<rect x="${x + 50}" y="${py}" width="46" height="10" rx="1.5" fill="${SI}" stroke="${INK_2}"/><rect x="${x + 62}" y="${py - 5}" width="22" height="5" fill="${TEAL_L}" stroke="${TEAL}" stroke-width=".8"/>`
        + arrow(x + 46, py + 3, x + 30, py + 3, RED, 1.3) + arrow(x + 100, py + 3, x + 116, py + 3, RED, 1.3) + arrow(x + 28, py + 10, x + 44, py + 10, BLUE, 1.3) + arrow(x + 118, py + 10, x + 102, py + 10, BLUE, 1.3);
      return o;
    },
    // HAST：密閉加壓箱（厚框與螺栓）、壓力錶、水滴與溫度計同時出現
    (x, y) => `<rect x="${x + 18}" y="${y + 16}" width="92" height="52" rx="8" fill="${BLUE_XL}" stroke="${INK_2}" stroke-width="2.6"/>`
      + [[x + 24, y + 22], [x + 104, y + 22], [x + 24, y + 62], [x + 104, y + 62]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="1.8" fill="${INK_2}"/>`).join('')
      + `<path d="M${x + 92} ${y + 16} v-4" stroke="${INK_2}" stroke-width="2"/><circle cx="${x + 92}" cy="${y + 4}" r="8" fill="#ffffff" stroke="${INK_2}" stroke-width="1.4"/><path d="M${x + 92} ${y + 4} l5 -4" stroke="${RED}" stroke-width="1.6"/>`
      + icon('drop', x + 28, y + 24, 14, BLUE) + icon('drop', x + 84, y + 44, 14, BLUE) + icon('thermometer', x + 28, y + 46, 15, RED) + chipBox(x + 50, y + 38, 28, 13),
    // ESD：測試設備的放電尖端碰到晶片接腳，冒出火花
    (x, y) => `<rect x="${x + 8}" y="${y + 22}" width="50" height="22" rx="4" fill="${LIGHT}" stroke="${INK_2}" stroke-width="1.3"/><path d="M${x + 58} ${y + 27} L${x + 82} ${y + 33} L${x + 58} ${y + 39} Z" fill="${AL}" stroke="${INK_2}"/>`
      + `<path d="M${x + 22} ${y + 44} C${x + 22} ${y + 62} ${x + 40} ${y + 66} ${x + 56} ${y + 66}" fill="none" stroke="${INK_2}" stroke-width="1.6"/>`
      + `<rect x="${x + 102}" y="${y + 18}" width="34" height="34" rx="2" fill="${INK_2}"/>` + [24, 31, 38, 45].map(d => `<rect x="${x + 96}" y="${y + d - 1}" width="6" height="3" fill="${AL}" stroke="${MUTED}" stroke-width=".5"/>`).join('')
      + `<path d="M${x + 83} ${y + 33} l4 -5 l2 6 l4 -5 l2 4" fill="none" stroke="${AMBER}" stroke-width="1.8" stroke-linejoin="round"/>` + [[x + 88, y + 22], [x + 92, y + 42], [x + 84, y + 44]].map(([a, b]) => `<path d="M${a - 3} ${b} h6 M${a} ${b - 3} v6" stroke="${AMBER}" stroke-width="1.3"/>`).join('')
  ];
  const keys = [['htol', 'htolDo'], ['tc', 'tcDo'], ['hast', 'hastDo'], ['esd', 'esdDo']];
  const CUT = { htolDo: '運作' }, doP = (x, y, k, c = INK_2) => breakAt(x, y, L(k), CUT[k] || [], cw - 16, 10, c, 'middle', 400);
  const np = keys.map(([a, b]) => [para(0, 0, L(a), cw - 16, 11, INK, 'middle', 800), doP(0, 0, b)]);
  const nh = Math.max(...np.map(([a]) => a.height)), dh = Math.max(...np.map(([, b]) => b.height));
  const ch = ph + 22 + nh + dh + 6;
  keys.forEach(([a, b], i) => {
    const x = xOf(i);
    svg += card(x, cy0, cw, ch, '#ffffff', LINE, 6) + pics[i](x, cy0 + 4)
      + para(x + cw / 2, cy0 + ph + 20 + nh - np[i][0].height, L(a), cw - 16, 11, INK, 'middle', 800).svg + doP(x + cw / 2, cy0 + ph + 24 + nh, b).svg;
  });
  svg += `<path d="M468 ${y1 - 8} V${cy0 + ch}" stroke="${MUTED}" stroke-width="1.4" stroke-dasharray="5 4"/>`;
  const f = n => +n.toFixed(1), cell = i => `${i === 3 ? 467.5 : xOf(i)} ${f(cy0 - 0.8)} ${i === 3 ? 157.5 : cw} ${f(ch + 1.6)}`;
  return { svg, height: cy0 + ch + 12, phone: `15 ${y0 - 1} ${bw + 2} ${f(bh + 2)};v ${gx} ${y0 + 2} 344 ${f(bh + 2)};15 ${f(y1 - 13)} 160 17;${cell(0)} + ${cell(1)};${cell(2)} + ${cell(3)}` };
}

export const PICTORIALS = {
  diesPicked, packHurts, hotColdSocket, trayOut, burnInRack, oxidePinhole, hotColdLift, bumpShear, pressureChamber, dendriteBridge, wetReflow, popcornBulge, waferLevelProbe, driftAndVoid, bathtub22, threeShapes, stressExtrap, slopesDiffer, trapDrift, agingMargin, escapeBurn, caughtInHouse, lateEdge, monitorAvs, pickSpark, groundIonizer,
  finalTest, agingMechanisms, accelTests
};
