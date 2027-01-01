// app-glossary 的段落實物示意圖（4.5.0）：把兩張純文字並排卡改成圖鑑，每個縮寫、每種異常各配一張小圖。
// 章節頁經 section-diagrams.js 的 loadSectionDiagrams 只載入本章這一檔。小圖畫在固定範圍內，由下面兩個版面函式擺放。
import { box, shape, dot, oval, line, go, ring, wafer, axes, plot, balls, WARM, SLATE, BLUE, VIOLET, TEAL } from './scenes.js';
import { INK, INK_2, LINE, tools, card } from './shared.js';

const at = (x, y, svg) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">${svg}</g>`;

// ── 八大領域的縮寫圖鑑：每張小圖 92 × 42 ──
const TERMS = {
  // 拉晶：晶棒由熔湯中往上提
  CZ: () => shape('steel', 'M24 24V34q0 7 7 7H61q7 0 7 -7V24') + shape('hot', 'M27 27H65V33q0 5 -5 5H32q-5 0 -5 -5Z') + shape('si', 'M44.5 6h3l2 5c5 2 7 4 7 7v10c-4 2.5 -17 2.5 -21 0v-10c0 -3 2 -5 7 -7Z') + line('M46 1v5', SLATE, 1.6) + go(76, 26, 76, 8, TEAL, 1.8),
  // 絕緣層上矽：薄矽層、埋入氧化層、矽基板
  SOI: () => box('si', 10, 24, 72, 16) + box('ox', 10, 15, 72, 9) + box('si', 10, 8, 72, 7),
  // 環繞閘極：三片奈米片都被閘極包住
  GAA: () => box('gate', 24, 3, 44, 34) + [8, 18, 28].map(y => box('hk', 32, y - 2, 28, 8.4, 2, 1) + box('si', 34, y, 24, 4.4, 0, 1)).join('') + box('ox', 10, 37, 72, 4),
  // 互補式堆疊：n 型在上、p 型在下，共用一根閘極
  CFET: () => box('gate', 26, 2, 40, 36) + [[5, 'dopN'], [12, 'dopN'], [23, 'dopP'], [30, 'dopP']].map(([y, m]) => box(m, 14, y, 64, 4.6, 0, 1)).join('') + line('M20 19.5H72', '#ffffff', 1.6, '3 2') + line('M12 41H80', SLATE, 1.6),
  // 極紫外光：由反射鏡一路反射到晶圓
  EUV: () => line('M8 14L34 32L56 7L68 34', VIOLET, 2.2) + shape('dark', 'M26 34L44 34L42 38H28Z') + shape('dark', 'M46 6L66 6L64 2H48Z') + dot([VIOLET, VIOLET], 8, 14, 3) + box('res', 54, 34, 32, 3, 0, 0.8) + box('si', 54, 37, 32, 4, 0, 0.8),
  // 自對準四重圖形化：一條變四條
  SAQP: () => [22, 62].map(x => box('res', x, 3, 10, 12)).join('') + go(47, 6, 47, 21, TEAL, 1.8) + [0, 1, 2, 3, 4, 5, 6, 7].map(k => box('si', 11 + k * 9.4, 25, 4.4, 11, 0, 1)).join('') + box('si', 8, 36, 76, 5),
  // 原子層沉積：溝槽內外一樣厚的薄膜
  ALD: () => shape('si', 'M10 12H32V34H42V12H52V34H62V12H82V41H10Z') + shape('hk', 'M10 8H36V30H38V8H56V30H58V8H82V12H62V34H52V12H42V34H32V12H10Z', 0.9) + [18, 28, 47, 68, 76].map((x, i) => dot('hk', x, 2.6 + (i % 2), 1.6, 0.8)).join(''),
  // 電鍍：銅由溝底往上長滿
  ECD: () => box('water', 6, 4, 80, 37, 3) + shape('ox', 'M16 18H32V34H40V18H52V34H60V18H76V39H16Z') + box('cu', 32, 25, 8, 9) + box('cu', 52, 25, 8, 9) + [[36, 8, 21], [56, 8, 21]].map(([x, a, b]) => go(x, a, x, b, WARM, 1.4)).join('') + [[24, 11], [46, 9], [68, 12]].map(([x, y]) => dot(['#f4b183', WARM], x, y, 2.2, 0.9)).join(''),
  // 活性離子蝕刻：離子垂直往下
  RIE: () => shape('si', 'M10 16H38V35H54V16H82V41H10Z') + box('res', 10, 10, 28, 6) + box('res', 54, 10, 28, 6) + [42, 46, 50].map(x => go(x, 2, x, 32, VIOLET, 1.4)).join(''),
  // 原子層蝕刻：每次只揭走最上面一層
  ALE: () => [0, 1].flatMap(r => Array.from({ length: 8 }, (_, i) => dot('si', 15 + i * 9, 38 - r * 9, 4, 1))).join('') + [15, 33, 51, 69].map((x, i) => dot('si', x + 4, 17 - (i % 2) * 3, 4, 1) + dot(['#99f6e4', TEAL], x + 7, 13 - (i % 2) * 3, 1.9, 0.8) + go(x + 4, 11 - (i % 2) * 3, x + 4, 1.5, TEAL, 1.2)).join('') + line('M8 23H84', SLATE, 1, '3 2'),
  // 快速熱退火：燈光由上照熱整片晶圓
  RTA: () => [16, 31, 46, 61, 76].map(x => dot(['#fef3c7', '#92400e'], x, 7, 5, 1.1) + go(x, 14, x, 27, WARM, 1.5)).join('') + box(['#fdba74', WARM], 10, 30, 72, 7),
  // 化學機械平坦化：拋光頭壓著晶圓在墊子上轉
  CMP: () => box('dark', 42, 0.8, 8, 7) + box('steel', 24, 7, 44, 11, 3) + box('si', 27, 18, 38, 3.6, 0, 1) + box(['#e2e8f0', SLATE], 8, 22, 76, 7, 2) + box('steel', 8, 29, 76, 7, 2) + [14, 20].map(x => oval('water', x, 19, 2.4, 2.4, 1)).join('') + line('M12 10q-3 3 0 6', '#0e7490', 1.6) + line('M34 40q12 3 24 0', TEAL, 1.6) + go(56, 40.6, 62, 38.4, TEAL, 1.6),
  // 雙鑲嵌銅：溝槽與下方的導通孔一次填滿
  DD: () => box('ox', 14, 2, 64, 39) + shape('cu', 'M26 4H66V18H52V31H40V18H26Z') + box('cu', 22, 31, 48, 8),
  // 超低介電常數：導線之間是多孔介電質
  ULK: () => box('ox', 10, 4, 72, 34) + [18, 42, 66].map(x => box('cu', x, 9, 9, 24)).join('') + [[33, 12], [36, 22], [32, 30], [57, 11], [60, 20], [56, 28], [14, 35], [80 - 2, 14], [35, 35.4], [58, 35.4]].map(([x, y]) => dot(['#ffffff', '#3b82f6'], x, y, 2.2, 0.9)).join(''),
  // 背面供電：訊號線在上、粗的電源線在背面，導通孔由背面往上接到閘極之間的源極／汲極
  BSPDN: () => box('ox', 14, 1, 64, 14) + [18, 30, 42, 54, 66].map(x => box('cu', x, 4, 7, 5, 0, 0.9)).join('') + box('si', 14, 15, 64, 9) + [24, 42, 60].map(x => box('gate', x, 11, 7, 5, 0, 0.9)).join('') + [31, 49].map(x => box('dopN', x, 15, 11, 4, 0, 1)).join('') + box('ox', 14, 24, 64, 17) + [36.5, 54.5].map(x => box('cu', x - 7, 30, 14, 9) + box('cu', x - 2.5, 19, 5, 11, 0, 1)).join('') + go(6, 38, 6, 20, WARM, 1.8),
  // 動態隨機存取記憶體：一個電晶體加一個細高的電容，左邊接位元線
  DRAM: () => box('si', 10, 31, 72, 10) + box('dopN', 16, 31, 14, 5, 0, 1) + box('dopN', 44, 31, 14, 5, 0, 1) + box('poly', 31, 23, 12, 7) + shape('ox', 'M47 31V3H61V31Z') + shape(['#bae6fd', BLUE], 'M50 28V5H58V28Z') + line('M54 5V26', BLUE, 1.6) + box('cu', 20, 15, 5, 16, 0, 1) + box('cu', 12, 9, 22, 6, 0, 1),
  // 三維 NAND：一層層字元線，垂直通道孔貫穿，邊緣成階梯
  NAND: () => Array.from({ length: 7 }, (_, i) => box(i % 2 ? 'ox' : 'w', 12, 36 - i * 5, 66 - Math.floor(i / 2) * 6, 5, 0, 0.8)).join('') + [20, 31, 42].map(x => box('poly', x, 4, 5, 37, 1, 1)).join(''),
  // 高頻寬記憶體：多層裸晶以穿矽孔相接
  HBM: () => [0, 1, 2, 3].map(i => box('hbm', 20, 4 + i * 7, 52, 5.4, 0, 1)).join('') + box('si', 14, 32, 64, 5.4, 0, 1) + [28, 37, 46, 55, 64].map(x => line(`M${x} 5V36`, WARM, 1.5)).join('') + balls(16, 39.4, 60, 9, 1.7),
  // 晶片與記憶體並排在中介層上，再接到基板
  CoWoS: () => box('die', 32, 8, 26, 12) + [[8, 0], [63, 0]].map(([x]) => [0, 1, 2].map(i => box('hbm', x, 8 + i * 4.2, 20, 3.4, 0, 0.9)).join('')).join('') + balls(8, 22, 76, 15, 1.2) + box('si', 5, 23.6, 82, 5) + balls(8, 30.6, 76, 10, 1.6) + box('board', 2, 32.6, 88, 5.4) + balls(4, 40, 84, 8, 1.9),
  // 小晶片之間的標準連線
  UCIe: () => box('die', 6, 8, 28, 24, 2) + box('hbm', 58, 8, 28, 24, 2) + [12, 17, 22, 27].map((y, i) => (i % 2 ? go(57, y, 35, y, BLUE, 1.5) : go(35, y, 57, y, TEAL, 1.5))).join('') + box('si', 2, 34, 88, 6),
  // 製造執行系統：螢幕上看得到每一批在哪裡
  MES: () => box('dark', 16, 1, 60, 30, 3) + box(['#ffffff', null], 19, 4, 54, 24) + [8, 14, 20].map((y, i) => box('steel', 22, y, 6, 4, 1, 0.8) + line(`M31 ${y + 2}H${[62, 50, 68][i]}`, [TEAL, WARM, TEAL][i], 2.4)).join('') + shape('steel', 'M40 31H52L54 38H38Z') + line('M30 39.4H62', SLATE, 2),
  // 光學量測：斜射光照週期性線條，反射光進偵測器
  OCD: () => box('si', 10, 34, 72, 7) + Array.from({ length: 9 }, (_, i) => box('si', 24 + i * 5.2, 27, 2.6, 7, 0, 0.9)).join('') + box('dark', 6, 3, 14, 8, 2) + line('M16 11L46 26', BLUE, 2) + go(46, 26, 74, 12, BLUE, 2) + box('steel', 72, 2, 14, 10, 2),
  // 超音波掃描：探頭在水中掃過封裝，空洞反射
  CSAM: () => box('water', 6, 6, 80, 35, 2) + shape('steel', 'M38 1H50V11L46 15H42L38 11Z') + [0, 1].map(i => line(`M${40 - i * 2} ${18 + i * 4}q4 ${2 + i} ${8 + i * 4} 0`, BLUE, 1.5)).join('') + box('mold', 16, 27, 60, 6) + box('board', 12, 33, 68, 5) + oval(['#ffffff', WARM], 44, 30, 7, 1.9),
  // 穿透電子顯微鏡：電子束穿過薄片，看見一根根原子柱
  STEM: () => shape('steel', 'M40 0.8H52L49 8H43Z') + line('M46 8V17', BLUE, 2) + `<rect x="18" y="17" width="56" height="24" rx="2" fill="#0f172a"/>` + [0, 1, 2].flatMap(r => Array.from({ length: 8 }, (_, i) => dot(['#e0f2fe', null], 22.5 + i * 6.7, 21.5 + r * 7.4, 2.1))).join(''),
  // 先進製程控制：量測結果回頭調整機台
  APC: () => box('steel', 8, 12, 24, 22, 2) + dot('air', 20, 21, 6, 1.4) + line('M20 21l3.6 -3.6', TEAL, 2) + go(35, 20, 57, 20, SLATE, 1.6) + box(['#ffffff', SLATE], 60, 12, 26, 22, 2) + line('M63 28l5 -6 5 4 5 -7 5 3', BLUE, 1.7) + line('M73 37V40.4H20V37', TEAL, 1.8) + go(20, 40, 20, 34.6, TEAL, 1.8),
  // 異常處置計畫：一點超出界限，照步驟分流
  OCAP: () => line('M6 9H40M6 33H40', WARM, 1.2, '4 2.5') + line('M8 22l7 -4 6 6 7 -5 7 -15', SLATE, 1.5) + dot([WARM, WARM], 35, 4, 2.8) + go(43, 20, 52, 20, TEAL, 1.6) + box('steel', 54, 15, 14, 10, 2) + line('M68 20H73M73 8V34M73 8H77M73 34H77', SLATE, 1.4) + box(['#ccfbf1', TEAL], 77, 3, 12, 10, 2) + box(['#ffedd5', WARM], 77, 29, 12, 10, 2),
  // 高溫工作壽命試驗：晶片在烤箱裡通電老化
  HTOL: () => box('steel', 12, 1.5, 68, 39, 3) + box(['#fff4ea', WARM], 17, 6, 54, 30, 2) + [14, 24].map(y => line(`M20 ${y + 4.4}H68`, '#166534', 1.8) + [24, 35, 46, 57].map(x => box('mold', x, y, 7, 4, 0.6, 0.6)).join('')).join('') + [27, 44, 61].map(x => line(`M${x} 35c-2 -1.6 2 -3 0 -4.8`, WARM, 1.4)).join('') + dot([TEAL, null], 75.6, 10, 2)
};

// 八大領域：每列一個領域，左邊名稱、右邊是它的代表縮寫，縮寫寫在自己的小圖下面
function termPlate(spec, en, kit) {
  const { L, t, para, breakAt } = tools(spec, en, kit);
  const groups = [['g1', ['d1', 'd2', 'd3']], ['g2', ['d4', 'd5', 'd8']], ['g3', ['d6', 'd7']]];
  const draws = { d1: ['CZ', 'SOI', 'GAA', 'CFET'], d2: ['EUV', 'SAQP', 'ALD', 'ECD'], d3: ['RIE', 'ALE', 'RTA', 'CMP'], d4: ['DD', 'ULK', 'BSPDN'], d5: ['DRAM', 'NAND', 'HBM'], d8: ['CoWoS', 'UCIe', 'MES'], d6: ['OCD', 'CSAM', 'STEM'], d7: ['APC', 'OCAP', 'HTOL'] };
  const x0 = 200, w = 424, rh = 68;
  let y = 12, svg = '';
  groups.forEach(([g, rows]) => {
    const h = 26 + rows.length * rh;
    svg += card(16, y, 608, h, '#ffffff', LINE) + `<path d="M17 ${y + 26} H623" stroke="${LINE}"/>` + t(28, y + 18, L(g), 13, TEAL, 'start', 800);
    rows.forEach((d, r) => {
      const top = y + 26 + r * rh, n = draws[d].length, step = w / n, label = ty => breakAt(28, ty, L(d), { d6: '無損', d7: '異常' }[d] || [], 160, 12, INK, 'start', 700);
      svg += (r ? `<path d="M28 ${top} H612" stroke="#e2e8f0"/>` : '') + label(top + rh / 2 - label(0).height / 2 + 12).svg;
      draws[d].forEach((k, i) => { const c = x0 + step * (i + 0.5); svg += at(c - 46, top + 6, TERMS[k]()) + t(c, top + 61, L(k), 11, INK_2, 'middle', 700); });
    });
    y += h + 8;
  });
  return { svg, height: y + 4 };
}

// ── 定律與異常：左邊小圖 100 × 56，右邊小圖 88 × 46 ──
const LAWS = [
  // 解析度與焦深：光錐在光阻上聚焦，橫向量線寬、縱向量焦深
  () => oval('glass', 50, 6, 30, 4.6) + shape(['#e0f2fe', null], 'M22 9L42 40H58L78 9Z') + line('M22 9L42 40M78 9L58 40', BLUE, 1.2) + box('res', 14, 36, 26, 9) + box('res', 60, 36, 26, 9) + box('si', 10, 45, 80, 8) + go(50, 41, 41, 41, INK, 1.1) + go(50, 41, 59, 41, INK, 1.1) + line('M86 26H96M86 48H96', TEAL, 1.2) + go(91, 37, 91, 26.6, TEAL, 1.3) + go(91, 37, 91, 47.4, TEAL, 1.3),
  // 氣體分子在深孔裡一路碰壁；研磨墊加壓又滑動
  () => shape('si', 'M4 10H16V48H26V10H40V54H4Z') + line('M21 2L16.8 13L25.4 23L16.8 33L25 41', VIOLET, 1.4) + dot([VIOLET, null], 21, 2.6, 2) + dot([VIOLET, null], 25, 41, 2) + box('steel', 54, 20, 36, 10, 2) + box(['#e2e8f0', SLATE], 50, 32, 46, 6, 1) + box('steel', 50, 38, 46, 8, 1) + go(72, 3, 72, 17, WARM, 2.6) + go(60, 52, 88, 52, TEAL, 2.2),
  // 次臨界擺幅：斜率再陡也越不過虛線；兩個同尺寸元件的曲線仍有偏差
  () => axes(10, 6, 80, 44) + line('M24 48L44 10', WARM, 1.4, '4 2.5') + [0, 9].map(d => line(`M${28 + d} 48L${49 + d} 18Q${54 + d} 12 ${84} ${10 + d * 0.4}`, d ? '#64748b' : BLUE, 2)).join('') + go(57, 32, 49, 32, SLATE, 1.1) + go(41, 32, 47, 32, SLATE, 1.1),
  // 電容裡的電荷慢慢漏掉；兩種材料膨脹不同就翹
  () => axes(6, 6, 42, 42) + plot(8, 10, 36, 36, u => Math.exp(-2.4 * u), BLUE, 2) + line('M8 38H46', WARM, 1.2, '3 2') + shape('mold', 'M56 26Q76 12 96 26V32Q76 18 56 32Z') + shape('board', 'M56 32Q76 18 96 32V38Q76 24 56 38Z') + [62, 76, 90].map((x, i) => line(`M${x} ${[17, 12, 17][i]}c-1.8 -1.8 1.8 -3.4 0 -5.6`, WARM, 1.5)).join(''),
  // 良率隨缺陷密度下降；忽高忽低的量測值用平滑線追蹤
  () => axes(6, 6, 38, 42) + plot(8, 9, 32, 36, u => 1 / (1 + 1.6 * u) ** 2, TEAL, 2) + axes(56, 6, 38, 42) + [[60, 30], [65, 20], [70, 34], [75, 17], [80, 28], [85, 15], [90, 24]].map(([x, y]) => dot('air', x, y, 1.9, 1)).join('') + line('M59 29C66 26 70 27 76 24S86 21 92 20', BLUE, 2),
  // 浴缸曲線：早期失效、穩定期、磨耗期
  () => axes(8, 5, 84, 45) + line('M12 10C16 36 24 38 34 38H64C76 38 82 32 88 11', TEAL, 2.4)
];
const FAILS = [
  // 兩條光阻線中間多出一座細橋
  () => box('si', 6, 3, 76, 40) + [16, 36, 56].map(x => box('res', x, 3, 13, 40)).join('') + shape('res', 'M48 19Q52.5 22 57 19V27Q52.5 24 48 27Z') + ring(52.5, 23, 9.5),
  // 吸盤上的微粒把晶圓頂起，局部離開焦平面
  () => box('steel', 6, 34, 76, 9) + shape('si', 'M6 28C28 28 32 18 44 18S60 28 82 28V33C60 33 56 23 44 23S28 33 6 33Z') + dot([WARM, '#7c2d12'], 44, 29, 4) + line('M6 25.6H82', BLUE, 1.2, '4 2.5') + [18, 44, 70].map(x => go(x, 2, x, x === 44 ? 15 : 24, BLUE, 1.4)).join(''),
  // 開口先封住，孔內留下空洞
  () => shape('ox', 'M8 10H30V42H8ZM58 10H80V42H58Z') + shape('w', 'M8 4H80V10H58V42H30V10H8Z') + shape(['#ffffff', WARM], 'M44 13C48 18 49 30 44 38C39 30 40 18 44 13Z'),
  // 閘極底部兩側被橫向挖空
  () => box('ox', 8, 34, 72, 8) + shape('poly', 'M28 12H60V24Q59 31 52 32V34H36V32Q29 31 28 24Z') + box('res', 28, 5, 32, 7) + go(20, 6, 20, 28, VIOLET, 1.4) + go(68, 6, 68, 28, VIOLET, 1.4) + line('M28 24Q29 31 36 32M60 24Q59 31 52 32', WARM, 2),
  // 寬銅線中間被磨凹
  () => box('ox', 6, 12, 76, 30) + shape('cu', 'M20 12Q44 27 68 12V34H20Z') + line('M6 12H82', WARM, 1.4, '4 2.5') + go(44, 3, 44, 17, WARM, 1.6),
  // 通道太短，汲極的空乏區伸到源極，閘極關不住漏電
  () => box('si', 6, 16, 76, 26) + shape(['#ffedd5', WARM], 'M52 16H78V34Q54 38 40 28Q34 22 34 16Z', 1) + shape('dopN', 'M8 16H32V24q0 4 -4 4H12q-4 0 -4 -4Z') + shape('dopN', 'M56 16H80V24q0 4 -4 4H60q-4 0 -4 -4Z') + box('ox', 32, 13, 24, 3, 0, 1) + box('poly', 32, 3, 24, 10) + go(33, 25, 54, 25, WARM, 2),
  // 懸空的奈米片彎下來黏在一起
  () => [8, 72].map(x => box('dopN', x, 3, 9, 34)).join('') + box('si', 4, 37, 80, 5) + line('M17 8H72', '#475569', 4.6) + line('M17 8H72', '#c7d2dc', 3) + line('M17 19C32 19 34 23.4 44.5 23.4S58 19 72 19', '#475569', 4.6) + line('M17 19C32 19 34 23.4 44.5 23.4S58 19 72 19', '#c7d2dc', 3) + line('M17 30C32 30 34 27 44.5 27S58 30 72 30', '#475569', 4.6) + line('M17 30C32 30 34 27 44.5 27S58 30 72 30', '#c7d2dc', 3) + ring(44.5, 25, 8.5),
  // 同一個位元的保持時間在長短之間跳動
  () => axes(6, 5, 74, 37) + line('M9 12H22V31H31V12H44V31H60V12H68V31H78', BLUE, 2) + [[26.5, 31], [52, 31], [73, 31]].map(([x, y]) => dot([WARM, null], x, y, 2.6)).join('') + line('M8 24H80', WARM, 1.2, '4 2.5'),
  // 封裝中間下凹或上凸，邊緣或中央的錫球懸空
  () => shape('mold', 'M6 8Q24 17 42 8V13Q24 22 6 13Z', 0.9) + shape('board', 'M6 13Q24 22 42 13V17Q24 26 6 17Z', 0.9) + shape('mold', 'M48 16Q66 7 84 16V21Q66 12 48 21Z', 0.9) + shape('board', 'M48 21Q66 12 84 21V25Q66 16 48 25Z', 0.9)
    + [[10, 21], [17, 24], [24, 25.4], [31, 24], [38, 21]].map(([x, y]) => dot('al', x, y, 2.5, 0.9)).join('') + [[52, 27.2], [59, 24.4], [66, 23.2], [73, 24.4], [80, 27.2]].map(([x, y]) => dot('al', x, y, 2.5, 0.9)).join('') + box('board', 4, 33, 80, 6) + [9, 39].map(x => line(`M${x} 24.6v7`, WARM, 1.4, '2 1.6')).join('') + line('M66 26.6v5.6', WARM, 1.4, '2 1.6'),
  // 晶圓圖上的一圈壞晶粒
  () => wafer(44, 23, 21, 9, (i, j) => (Math.hypot(i - 4, j - 4) > 3 ? 'hot' : 'die')),
  // 頻頻手動調整，結果越擺越大
  () => axes(6, 5, 76, 37) + line('M8 14H80M8 33H80', WARM, 1.1, '4 2.5') + line('M10 24L20 22L29 26L38 19.6L47 29.6L56 14.6L65 35L74 9', BLUE, 1.8) + [[56, 14.6], [65, 35], [74, 9]].map(([x, y]) => dot([WARM, null], x, y, 2.6)).join(''),
  // 有缺陷的晶片通過關卡混了出去
  () => [8, 21].map(x => box('die', x, 26, 9, 9, 1)).join('') + box(['#fdba74', WARM], 57, 26, 9, 9, 1) + box('die', 71, 26, 9, 9, 1) + line('M59.5 28.5l4 4m0 -4l-4 4', '#7c2d12', 1.6) + line('M4 38H84', SLATE, 2) + line('M38 37V7M48 37V7', SLATE, 2.4) + line('M36 7H50', SLATE, 3) + go(33, 30.5, 54, 30.5, WARM, 1.8) + line('M40 12h6', TEAL, 2.4),
  // 沙漏流完了，一批批晶圓盒還堵在機台前
  () => [4, 20].map(x => box('steel', x, 26, 13, 13, 2) + [30, 34].map(y => line(`M${x + 3} ${y}h7`, TEAL, 1.6)).join('')).join('') + box('dark', 37, 10, 20, 29, 2) + box('hot', 41, 15, 12, 12, 1) + line('M2 41H58', SLATE, 1.6)
    + line('M66 6H82M66 38H82', SLATE, 2.2) + shape('air', 'M68 7H80C80 15 75 19 75 22S80 29 80 37H68C68 29 73 25 73 22S68 15 68 7Z') + shape(['#fdba74', WARM], 'M69 36.4C69 31 72 29 74 28C76 29 79 31 79 36.4Z', 0.9)
];

// 定律與異常：一列一個領域，左邊是它的定律、右邊是失守時看到的異常，每種異常各有一張小圖
function lawToFailure(spec, en, kit) {
  const { L, t, para, breakAt } = tools(spec, en, kit);
  const fails = [['f1a', 'f1b'], ['f2a', 'f2b', 'f2c'], ['f3a', 'f3b'], ['f4a', 'f4b'], ['f5a', 'f5b'], ['f6a', 'f6b']];
  const rx = 330, rw = 286;
  const cell = i => rw / fails[i].length, tall = i => Math.max(...fails[i].map(k => para(0, 0, L(k), cell(i) - 8, 11).height));
  const rows = fails.map((_, i) => 58 + tall(i) + 4), total = rows.reduce((a, b) => a + b, 0), top = 44;
  let svg = `<rect x="16" y="12" width="272" height="${total + 38}" rx="8" fill="#ffffff" stroke="${LINE}"/><rect x="322" y="12" width="302" height="${total + 38}" rx="8" fill="#fff9f3" stroke="#f0c9a4"/>`
    + t(152, 33, L('tl'), 13, TEAL, 'middle', 800) + t(473, 33, L('tr'), 13, '#9a3412', 'middle', 800);
  let y = top, n = 0;
  fails.forEach((ks, i) => {
    const h = rows[i], mid = y + h / 2, a = para(0, 0, L(`d${i + 1}`), 152, 12, INK, 'start', 700), note = ty => breakAt(132, ty, L(`n${i + 1}`), i === 5 ? '利特爾' : [], 152, 11, INK_2, 'start'), b = note(0), ty = mid - (a.height + b.height) / 2 + 12;
    svg += `<path d="M26 ${y} H278" stroke="#e2e8f0"/><path d="M332 ${y} H614" stroke="#f3dcc6"/>` + at(24, mid - 28, LAWS[i]())
      + para(132, ty, L(`d${i + 1}`), 152, 12, INK, 'start', 700).svg + note(ty + a.height).svg + go(293, mid, 317, mid, TEAL, 2);
    ks.forEach((k, j) => { const c = rx + cell(i) * (j + 0.5); svg += at(c - 44, y + 7, FAILS[n++]()) + para(c, y + 66, L(k), cell(i) - 8, 11, INK_2, 'middle', 700).svg; });
    y += h;
  });
  return { svg, height: top + total + 14 };
}

export const PICTORIALS = { termPlate, lawToFailure };
