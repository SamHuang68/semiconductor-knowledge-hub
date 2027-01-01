import { renderEngineeringCard, bindEngineeringEvent, registerEngineeringCleanup, disposeEngineeringObject } from '../engineering-object-controls.js';
import { esc, svgTextLines, TEXTS } from './shared.js';
import { MAT, INK, SLATE, TEAL, WARM, BLUE, box, shape, dot, oval, line, go, balls, rng } from '../pictorials/scenes.js';

// 圖中文字：T 單行；TL 依 \n 分行，仍是同一段文字
const INK2 = '#334155', TEAL_D = '#115e59', RUST = '#9a3412';
const attrs = (c, a, w, z) => `fill="${c}" font-size="${z}" font-weight="${w}"${a === 'start' ? '' : ` text-anchor="${a}"`}`;
const T = (x, y, s, c = INK2, a = 'start', w = 500, z = 13) => `<text x="${x}" y="${y}" ${attrs(c, a, w, z)}>${s}</text>`;
const TL = (x, y, s, c = INK2, a = 'start', w = 500, z = 13, gap = 18) => `<text ${attrs(c, a, w, z)}>${svgTextLines(s, x, y, gap)}</text>`;
// 靠右對齊的分行字：拿掉行尾空白，右緣才齊
const TR = (x, y, s, c, w = 700, z = 13, gap = 17) => TL(x, y, s, c, 'end', w, z, gap).replaceAll('</tspan> ', '</tspan>');
// 手機直排用的 400 寬版（narrow）：同一段圖換位置與大小；寬版原樣輸出
const spot = (narrow, dx, dy, s, art) => narrow ? `<g transform="translate(${dx} ${dy}) scale(${s})">${art}</g>` : art;
const PANEL = (y, h) => `<rect x="12" y="${y}" width="776" height="${h}" rx="8" fill="#ffffff" stroke="#cbd5e1"/>`;

// 時間軸節點裡的小圖：沙堆、晶圓、電晶體、探針、封裝、手機；畫在以 0,0 為中心、半徑 17 的圓內
const NODE_ART = [
  () => shape('ox', 'M-13 8Q-7 -1 0 -9Q7 -1 13 8Z', 1) + [[-4, 3], [3, -1], [5, 5], [-1, -4]].map(([x, y]) => dot(['#3b82f6', ''], x, y, 1.1)).join(''),
  () => oval('si', 0, 2.5, 13, 5, 1) + oval('si', 0, 0, 13, 5, 1) + line('M-7 -1.5Q-2 -3.4 4 -2.6', '#ffffff', 1.4),
  () => box('si', -12, 4, 24, 7, 0, 1) + box('gate', -4.5, -8, 9, 12, 0, 1) + box('hk', -5.5, 2, 11, 2.4, 0, 0.6) + box('w', -11, -4, 4, 8, 0, 0.8) + box('w', 7, -4, 4, 8, 0, 0.8),
  () => box('steel', -9, -12, 18, 6, 1, 1) + [-6, 0, 6].map(x => line(`M${x} -6V5`, MAT.w[1], 1.3)).join('') + box('die', -12, 6, 24, 5, 0, 1),
  () => box('hbm', -11, -8, 5.5, 9, 0, 0.8) + box('die', -4, -8, 8, 9, 0, 0.8) + box('hbm', 5.5, -8, 5.5, 9, 0, 0.8) + box('board', -13, 2, 26, 4, 0, 0.8) + balls(-12, 9, 24, 6, 1.8),
  () => box('steel', -7, -13, 14, 26, 2.5, 1.2) + box(['#ffffff', MAT.steel[1]], -5, -10, 10, 18, 0, 0.8) + line('M-2 10.5h4', SLATE, 1.2)
];

// 金屬層：由下往上十二層，間距逐漸加寬。單數層看到導線的斷面，雙數層看到沿著紙面走的長導線；導孔只落在上下都有導線的位置
const METALS = [[7, 5, 9, 16], [7, 5, 0, 16], [7, 5, 9, 16], [7, 5, 0, 16], [11, 7, 18, 32], [11, 7, 0, 32], [11, 7, 18, 32], [11, 7, 0, 32], [14, 8, 38, 64], [14, 8, 0, 64], [18, 8, 84, 128], [14, 0, 0, 128]];
function metalStack(x0, w, bottom) {
  const rand = rng(41), at = p => Array.from({ length: Math.floor((w - 35) / p) + 1 }, (_, j) => x0 + 35 + p * j).filter(x => x < x0 + w - 6);
  let y = bottom, out = '';
  METALS.forEach(([h, via, mw, pitch], i) => {
    const top = y - h, sw = pitch > 32 ? 1 : 0.7;
    if (mw) out += at(pitch).map(x => { const a = Math.max(x0, x - mw / 2), b = Math.min(x0 + w, x + mw / 2); return box('cu', a, top, b - a, h, 0, sw); }).join('');
    else {
      // 長導線在兩個導線位置的正中間切開，切口不會碰到導孔
      const cuts = at(pitch).map(x => x + pitch / 2).filter(x => x < x0 + w - pitch && rand() < (pitch > 32 ? 0.3 : 0.16));
      let from = x0;
      for (const cut of [...cuts, x0 + w]) { const last = cut === x0 + w; out += box('cu', from, top, cut - (last ? 0 : 3) - from, h, 0, sw); from = cut + 3; }
    }
    const next = METALS[i + 1];
    if (next) {
      const vw = Math.min(pitch * 0.4, 14), wide = Math.max(pitch, next[3]);
      out += line(`M${x0} ${top - 0.5}H${x0 + w}`, MAT.nit[1], 0.5);
      out += at(wide).filter(() => rand() < (wide > 32 ? 0.75 : 0.42)).map(x => box('cu', x - vw / 2, top - via, vw, via, 0, sw)).join('');
    }
    y = top - via;
  });
  return out;
}

// 前段：環繞閘極電晶體排成一列，中間以淺溝槽隔開；鎢接觸由源汲極與閘極接到第一層金屬
function deviceRow(x0, w, y) {
  const n = Math.round((w - 54) / 64) + 1, gates = Array.from({ length: n }, (_, k) => x0 + 35 + 64 * k), gaps = [2, 5];
  let out = box('ox', x0, y - 68, w, 68, 0, 0.8) + box('si', x0, y, w, 42, 0, 1);
  const epi = (a, b) => shape('epi', `M${a} ${y + 5}V${y - 30}Q${a} ${y - 36} ${a + 6} ${y - 36}H${b - 6}Q${b} ${y - 36} ${b} ${y - 30}V${y + 5}Q${(a + b) / 2} ${y + 12} ${a} ${y + 5}Z`, 1);
  out += epi(x0 + 1, gates[0] - 15);
  gates.slice(0, -1).forEach((x, k) => {
    const c = x + 32;
    if (gaps.includes(k)) out += box('ox', c - 14, y, 28, 26, 0, 1);
    else out += epi(x + 15, x + 49) + box('w', c - 5, y - 68, 10, 32, 0, 0.8);
  });
  gates.forEach((x, k) => {
    out += box('nit', x - 15, y - 46, 30, 46, 0, 0.8) + box('gate', x - 11, y - 46, 22, 46, 0, 0.8);
    out += [36, 25, 14].map(d => box(MAT.hk, x - 11, y - d - 1.5, 22, 8, 0, 0.6) + box('si', x - 15, y - d, 30, 5, 0, 0.6)).join('');
    if (k % 3 !== 1) out += box('w', x - 4, y - 68, 8, 22, 0, 0.8);
  });
  return out;
}

// 俯視的晶粒陣列：wafer map 與斜看的晶圓共用同一份好壞分布
const BAD_DIES = ['1,3', '3,7', '8,2', '6,8', '7,8', '0,5', '9,6', '4,0'];
function waferDies(cx, cy, r, n, paint) {
  const s = (2 * r) / n, out = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const x = cx - r + i * s, y = cy - r + j * s;
    if ([[x, y], [x + s, y], [x, y + s], [x + s, y + s]].every(([a, b]) => Math.hypot(a - cx, b - cy) < r - 1)) out.push(box(paint(i, j), x + 1, y + 1, s - 2, s - 2, 0, 0.8));
  }
  return shape('si', `M${cx - 4} ${cy + r}A${r} ${r} 0 1 1 ${cx + 4} ${cy + r}L${cx} ${cy + r - 5}Z`, 1.4) + out.join('');
}

// 窄版各站的高度（zh、en）
const STAGE_H = [[572, 584], [530, 548], [450, 486], [592, 592], [368, 352], [446, 446]];
const STAGES = [
  // 1 石英砂經西門子反應器還原成高純度多晶矽
  (tx, narrow) => {
    const rand = rng(17);
    const crystal = (x, y, w, h, tilt) => `<g transform="translate(${x} ${y}) rotate(${tilt})">${shape(['#f1f8fd', MAT.ox[1]], `M${-w / 2} 0V${-h + w * 0.7}L0 ${-h}L${w / 2} ${-h + w * 0.7}V0Z`, 1.2)}${shape('ox', `M${w * 0.12} 0V${-h + w * 0.62}L0 ${-h}L${w / 2} ${-h + w * 0.7}V0Z`, 1)}</g>`;
    const chunk = (x, y, s, r) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${shape('si', 'M-20 6L-14 -11L3 -16L19 -7L21 8L6 16L-12 14Z', 1.2)}${shape(['#e8edf2', MAT.si[1]], 'M-14 -11L3 -16L19 -7L4 -2Z', 0.9)}${shape(['#a9b8c6', MAT.si[1]], 'M4 -2L19 -7L21 8L6 16Z', 0.9)}</g>`;
    const rod = x => line(`M${x} 352V212Q${x} 192 ${x + 18} 192Q${x + 36} 192 ${x + 36} 212V352`, MAT.si[1], 17) + line(`M${x} 352V212Q${x} 192 ${x + 18} 192Q${x + 36} 192 ${x + 36} 212V352`, MAT.si[0], 14.6) + line(`M${x} 352V212Q${x} 192 ${x + 18} 192Q${x + 36} 192 ${x + 36} 212V352`, '#fb923c', 4);
    const put = (...a) => spot(narrow, ...a);
    return put(-26, -117, 0.92, shape('ox', 'M36 372Q70 318 132 306Q196 314 236 372Z', 1.4)
      + Array.from({ length: 70 }, () => { const u = rand() * 2 - 1, v = rand(); return dot(['#ffffff', MAT.ox[1]], 136 + u * 88 * (1 - v * 0.65), 366 - v * 50, 1.6 + rand() * 1.8, 0.7); }).join('')
      + crystal(110, 330, 30, 106, -16) + crystal(166, 334, 26, 84, 18) + crystal(136, 336, 38, 138, 2) + crystal(84, 350, 20, 56, -32) + crystal(192, 352, 18, 50, 34))
      + (narrow ? go(185, 150, 207, 150, TEAL, 2.4) : go(246, 292, 286, 292, TEAL, 2.4))
      // 鐘罩反應器：通電加熱的矽棒上長出多晶矽，氣體由底盤進出
      + put(-60, -117, 0.92, shape(['#f8fafc', SLATE], 'M306 356V222Q306 146 392 146Q478 146 478 222V356Z', 2) + rod(334) + rod(414)
        + box('steel', 292, 354, 200, 18, 2, 1.4) + go(392, 404, 392, 380, BLUE, 2) + go(462, 380, 462, 404, SLATE, 2) + go(322, 380, 322, 404, SLATE, 2))
      + (narrow ? go(301, tx(290, 306), 301, tx(314, 328), TEAL, 2.4) : go(500, 292, 540, 292, TEAL, 2.4))
      + put(-697, tx(29, 41), 1.35, chunk(584, 352, 1.25, 8) + chunk(640, 354, 1.3, -14) + chunk(700, 352, 1.35, 24) + chunk(746, 358, 0.95, -6) + chunk(612, 316, 1.15, -30) + chunk(670, 316, 1.35, 10) + chunk(722, 322, 1, 40) + chunk(644, 282, 1.05, 18) + chunk(690, 284, 0.95, -20))
      + T(narrow ? 99 : 136, narrow ? 278 : 398, tx('石英原料 (SiO₂)', 'Quartz feedstock (SiO₂)'), INK, 'middle', 700)
      + TL(narrow ? 301 : 392, narrow ? 278 : 426, tx('西門子高溫氣相還原法', `Siemens high-temperature ${narrow ? '\n' : ''}vapor reduction`), INK2, 'middle')
      + T(narrow ? 200 : 660, narrow ? tx(346, 358) : 200, '99.999999999%', TEAL, 'middle', 800, 26) + T(narrow ? 200 : 660, narrow ? tx(370, 382) : 226, tx('11N 純度產品示例', '11N product example'), INK2, 'middle')
      + T(narrow ? 200 : 660, narrow ? tx(558, 570) : 398, tx('提純後電子級多晶矽', 'Purified polysilicon (EGS)'), INK, 'middle', 700);
  },
  // 2 柴氏拉晶、線鋸切片、拋光成晶圓
  (tx, narrow) => {
    const put = (...a) => spot(narrow, ...a);
    const ingot = shape('si', 'M116 236Q116 206 143 190L146 172H152L155 190Q182 206 182 236V330H116Z', 1.4) + shape(['#e8edf2', ''], 'M126 236Q127 214 143 199L146 198V330H126Z') + box(['#a9b8c6', ''], 168, 236, 9, 94) + line('M116 330V236Q116 206 143 190L146 172H152L155 190Q182 206 182 236V330', MAT.si[1], 1.4);
    const slices = [500, 514, 528].map(x => oval('si', x, 270, 7, 58, 1.3) + `<ellipse cx="${x - 1.5}" cy="262" rx="2.4" ry="36" fill="#ffffff" opacity=".6"/>`).join('');
    return put(-44, -102, 0.92, line('M149 128V160', SLATE, 2) + box('steel', 143, 156, 12, 18, 2, 1.2)
      + `<g class="anim-crystal-pull">${ingot}</g>`
      // 坩堝、熔融矽與兩側加熱器；熔湯畫在晶棒前面，晶棒上下移動時下緣不外露
      + shape(['#fdba74', WARM], 'M84 318H214V350Q214 382 149 384Q84 382 84 350Z', 1.2) + `<path d="M116 318q33 9 66 0" fill="none" stroke="${WARM}" stroke-width="1.4"/>`
      + line('M80 296V352Q80 390 149 390Q218 390 218 352V296', MAT.ox[1], 5) + line('M80 296V352Q80 390 149 390Q218 390 218 352V296', MAT.ox[0], 3)
      + [54, 232].map(x => box('hot', x, 292, 12, 84, 2, 1.2)).join(''))
      + (narrow ? go(183, 139, 201, 139, TEAL, 2.4) : go(248, 262, 296, 262, TEAL, 2.4))
      // 橫放的晶棒被一排細線切成薄片
      + put(-55, -88, 0.84, shape('si', 'M324 212H470V328H324A14 58 0 0 1 324 212Z', 1.4) + box(['#e8edf2', ''], 322, 226, 147, 18) + box(['#a9b8c6', ''], 324, 304, 145, 14) + shape(['', MAT.si[1]], 'M324 212H470V328H324A14 58 0 0 1 324 212Z', 1.4) + oval('si', 470, 270, 14, 58, 1.4)
        + [388, 402, 416, 430, 444, 458].map(x => line(`M${x} 184V356`, MAT.w[1], 1.6)).join('') + box('steel', 380, 170, 86, 16, 8, 1.2) + box('steel', 380, 354, 86, 16, 8, 1.2)
        + slices) + (narrow ? go(300, 238, 300, 276, TEAL, 2.4) : go(552, 262, 584, 262, TEAL, 2.4))
      + put(-898, tx(-66, -48), 1.6, shape('si', 'M592 262V270A94 40 0 0 0 780 270V262Z', 1.6) + oval('si', 686, 262, 94, 40, 1.6) + shape(['#e8edf2', ''], 'M612 248Q650 226 706 226L640 296Q606 284 612 248Z') + shape(['#ffffff', MAT.si[1]], 'M681 302L686 296L691 302Z', 1.2))
      + TL(narrow ? 93 : 149, narrow ? 282 : 418, tx('300mm 單晶矽棒 (Ingot)', '300mm single-crystal\nsilicon ingot'), INK, 'middle', 700)
      + TL(narrow ? 200 : 686, narrow ? tx(456, 474) : 348, tx('300mm 雙面拋光裸晶圓\n(Prime Wafer)', '300mm double-side-polished\nprime wafer'), INK, 'middle', 700)
      + TL(narrow ? 200 : 686, narrow ? tx(497, 515) : 390, tx('775 µm厚度示例\n· 粗糙度 < 0.1 nm宣稱未確認', '775 µm example\n· roughness < 0.1 nm unverified'), INK2, 'middle');
  },
  // 3 同一片矽上連續往上蓋：矽基板、電晶體、鎢接觸、十二層銅線
  (tx, narrow) => {
    const X = narrow ? 8 : 28, W = narrow ? 374 : 566, R = X + W + (narrow ? 4 : 10), hook = narrow ? 6 : 8, dy = narrow ? -56 : 0;
    const bracket = (a, b, c) => line(`M${R} ${a}H${R + hook}V${b}H${R}${narrow ? '' : `M612 ${(a + b) / 2}H620`}`, c, 1.6);
    return (narrow ? `<g transform="translate(0 ${dy})">` : '') + box(['#e8eef7', '#7f9cc4'], X, 112, W, 202, 0, 0.8) + metalStack(X, W, 314) + deviceRow(X, W, 382)
      + bracket(110, 314, WARM) + bracket(318, 424, '#1e3a5f') + (narrow ? '</g>' : '')
      + (narrow ? TR(392, 24, tx('BEOL示例：12~15層雙鑲嵌銅線\n（Low-k隔離）', 'BEOL example: 12~15 Cu layers\n(Low-k isolation)'), RUST, 700, 14, 18) + TR(392, 390, tx('FEOL示例：數百億顆FinFET／GAA開關', 'FEOL example: tens of billions\nof FinFET / GAA switches'), '#1e3a5f', 700, 14, 18)
        : TL(630, 196, tx('BEOL示例：\n12~15層雙鑲嵌銅線\n（Low-k隔離）', 'BEOL example:\n12~15 Cu layers\n(Low-k isolation)'), RUST, 'start', 700, 14, 20) + TL(630, 356, tx('FEOL示例：\n數百億顆FinFET／\nGAA開關', 'FEOL example: tens\nof billions of FinFET\n/ GAA switches'), '#1e3a5f', 'start', 700, 14, 20))
      + (narrow ? TL(200, tx(420, 438), tx('示例：50+道光罩、上千道沉積／微影／蝕刻／\n佈植／CMP工步；依產品而異', 'Example: 50+ masks and thousands of \ndeposition/litho/etch/implant/CMP steps; \nproduct-dependent'), INK2, 'middle')
        : T(400, 443, tx('示例：50+道光罩、上千道沉積／微影／蝕刻／佈植／CMP工步；依產品而異', 'Example: 50+ masks and thousands of deposition/litho/etch/implant/CMP steps; product-dependent'), INK2, 'middle'));
  },
  // 4 探針卡壓在晶圓的一顆晶粒上，結果變成晶圓圖
  (tx, narrow) => {
    const n = 10, paint = (i, j) => BAD_DIES.includes(`${i},${j}`) ? 'hot' : 'die';
    const pcb = cy => shape('board', `M60 ${cy}V${cy + 12}A150 30 0 0 0 360 ${cy + 12}V${cy}Z`, 1.4) + oval('board', 210, cy, 150, 30, 1.4) + oval('steel', 210, cy, 54, 11, 1.2) + Array.from({ length: 18 }, (_, k) => { const a = (k / 18) * Math.PI * 2; return oval('al', 210 + 128 * Math.cos(a), cy + 25 * Math.sin(a), 5, 2.2, 0.8); }).join('');
    const pins = Array.from({ length: 9 }, (_, k) => 198 + k * 3);
    return `<g transform="translate(${narrow ? '-10 -122' : '0 -24'})">` + shape('steel', 'M30 352V376A180 50 0 0 0 390 376V352Z', 1.4) + oval('steel', 210, 352, 180, 50, 1.4)
      + shape('si', 'M48 344V350A162 44 0 0 0 372 350V344Z', 1.2) + `<g transform="translate(210 344) scale(1 .272)">${waferDies(0, 0, 162, n, (i, j) => i === 5 && j === 4 ? ['#ffffff', TEAL] : paint(i, j)).replace(/stroke-width="0.8"/g, 'stroke-width="1.1" vector-effect="non-scaling-stroke"')}</g>`
      + '<g transform="translate(16 0)">' + shape('steel', 'M164 224V262H256V224Z', 1.4) + box(['#cbd5e1', SLATE], 176, 262, 68, 10, 1, 1.2) + pcb(196)
      + pins.map(x => line(`M${x} 272V340`, MAT.w[1], 1.3)).join('') + '</g>'
      + T(226, 144, tx('垂直探針卡 (Vertical Probe Card)', 'Vertical Probe Card'), INK, 'middle', 700)
      + go(298, 246, 298, 290, TEAL, 2.4) + (narrow ? '' : go(406, 300, 492, 300, TEAL, 2.4))
      + spot(narrow, -351, 298, 1, line('M416 270h9v-16h10v16h10v-16h10v16h16v-16h9', BLUE, 1.8))
      + '</g>' + (narrow ? go(40, 458, 140, 458, TEAL, 2.4) : '') + spot(narrow, -291, 236, 0.88, waferDies(640, 262, 124, n, paint))
      + T(narrow ? 200 : 210, narrow ? 322 : 424, tx('CP 高頻針測 (Touchdown)', 'CP high-frequency probing (Touchdown)'), INK, 'middle', 700)
      + T(narrow ? 200 : 210, narrow ? 341 : 443, tx('示例：百萬條測試向量分選', 'Example: millions of test vectors'), INK2, 'middle')
      + (narrow ? TL(20, 494, tx('電子晶圓圖 \n(Wafer Bin Map)', 'Wafer Bin Map'), INK, 'start', 700) : T(640, 424, tx('電子晶圓圖 (Wafer Bin Map)', 'Wafer Bin Map'), INK, 'middle', 700));
  },
  // 5 2.5D 封裝剖面：晶粒並排在有矽穿孔的中介層上，再接到載板與錫球
  (tx, narrow) => {
    // 左右位置：記憶體、運算晶粒、中介層、載板；窄版各自收窄，厚度與接點間距不變
    const [H1, H2, HW, DX, DW, IX, IW, BX, BW] = narrow ? [24, 272, 94, 130, 130, 18, 354, 8, 374] : [56, 428, 116, 186, 228, 44, 512, 28, 544];
    const hbm = x => box('hbm', x, 262, HW, 16, 0, 1.2) + Array.from({ length: 8 }, (_, i) => box('hbm', x, 262 - (i + 1) * 11, HW, 9.4, 0, 1)).join('') + Array.from({ length: 9 }, (_, i) => line(`M${x + (HW - 80) / 2 + i * 10} 175V262`, BLUE, 0.9)).join('');
    const rdl = [[H1 + 4, H2 + HW - 4, 290], [H1 + 4, H1 + HW - 4, 295], [DX + 10, DX + DW - 10, 295], [H2 + 4, H2 + HW - 4, 295]], tsv = narrow ? 11 : 16, vias = narrow ? 7 : 10;
    const mid = DX + DW / 2, y = 428;
    return `<g transform="translate(0 ${narrow ? -106 : 20})">` + box(['#dbe3ec', '#94a3b8'], IX, 174, IW, 110, 2, 1.2)
      + hbm(H1) + hbm(H2) + box('die', DX, 174, DW, 104, 0, 1.4)
      + [H1, H2].map(x => balls(x, 281.5, HW, narrow ? 11 : 14, 2.8)).join('') + balls(DX, 281.5, DW, narrow ? 15 : 26, 2.8)
      + box('si', IX, 285, IW, 36, 0, 1.4) + rdl.map(([a, b, y]) => line(`M${a} ${y}H${b}`, MAT.cu[1], 1.4)).join('')
      + Array.from({ length: tsv }, (_, i) => box('cu', IX + 13 + i * (narrow ? 32.2 : 32), 299, 6, 22, 0, 0.8)).join('') + balls(IX, 328, IW, tsv, 6.5)
      + box('board', BX, 335, BW, 40, 2, 1.4) + [345, 355, 365].map(y => line(`M${BX + 12} ${y}H${BX + BW - 12}`, MAT.cu[1], 1.4)).join('') + Array.from({ length: vias }, (_, i) => line(`M${BX + (narrow ? 31 : 36) + i * 52} 335V375`, MAT.cu[1], 2)).join('')
      + balls(BX, 385, BW, narrow ? 9 : 13, 10)
      + T(mid, narrow ? 212 : 220, 'Logic SoC / GPU', INK, 'middle', 800, narrow ? 14 : 15) + TL(mid, narrow ? 234 : 242, tx('3nm運算晶粒示例', `3nm compute-die ${narrow ? '\n' : ''}example`), INK2, 'middle')
      + [H1, H2].map(x => T(x + HW / 2, 142, 'HBM3e', BLUE, 'middle', 800, 15) + T(x + HW / 2, 162, tx('3D 堆疊記憶體', '3D-stacked memory'), INK2, 'middle')).join('')
      + (narrow ? line('M374 303H391V414M49.4 376V414', SLATE, 1.2) : line('M558 303H592', SLATE, 1.2) + line('M574 355H592', SLATE, 1.2))
      + (narrow ? TR(394, y, tx('矽中介層\n(Silicon Interposer\nwith TSV 矽穿孔)', 'Silicon interposer\nwith TSVs'), INK, 700, 13, 18) : TL(598, tx(290, 299), tx('矽中介層\n(Silicon Interposer\nwith TSV 矽穿孔)', 'Silicon interposer\nwith TSVs'), INK, 'start', 700))
      + TL(narrow ? 6 : 598, narrow ? y : 359, tx('ABF 有機載板 (Substrate)\n+ BGA 錫球陣列', 'ABF organic substrate\n+ BGA solder-ball array'), INK2, 'start', 600) + '</g>';
  },
  // 6 封裝晶片焊上主機板，主機板裝進手機；封裝畫成泛用的單晶粒覆晶，不沿用上一站的 2.5D 結構
  (tx, narrow) => {
    const put = (...a) => spot(narrow, ...a);
    const passives = [[270, 200], [270, 214], [270, 228], [300, 320], [314, 320], [328, 320], [470, 196], [484, 196], [498, 196], [430, 330], [444, 330], [458, 330], [472, 330]].map(([x, y]) => box('al', x, y, 9, 6, 1, 0.8)).join('');
    const board = 'M262 176H524V292H486V346H262Z', side = narrow ? 'start' : 'middle';
    return put(-16, -198, 1, shape(['#dbe3ec', '#64748b'], 'M36 214H206V288H36Z', 1.4) + box('die', 72, 244, 98, 34, 0, 1.4) + balls(72, 283, 98, 12, 3.6) + box('board', 26, 288, 190, 18, 1, 1.4) + line('M36 294H206M36 300H206', MAT.cu[1], 1.2) + balls(26, 313, 190, 9, 7.2))
      + (narrow ? go(105, 130, 105, 166, TEAL, 2.4) : go(226, 262, 254, 262, TEAL, 2.4))
      + put(-226, 18, 0.9, shape('board', board, 1.8) + [[282, 190, 512], [282, 250, 334], [404, 262, 512], [282, 338, 476]].map(([a, y, b]) => line(`M${a} ${y}H${b}`, MAT.board[1], 1, '')).join('')
        + box(['#dbe3ec', '#475569'], 334, 206, 76, 76, 3, 1.8) + box('die', 352, 224, 40, 40, 1, 1.2) + dot([SLATE, ''], 341, 213, 2.2)
        + box('dark', 430, 210, 58, 34, 2, 1) + box('dark', 284, 262, 34, 40, 2, 1) + box('dark', 354, 302, 46, 26, 2, 1) + box('steel', 430, 262, 44, 48, 2, 1) + passives
        + dot(['#ffffff', MAT.board[1]], 272, 186, 4, 1.2) + dot(['#ffffff', MAT.board[1]], 514, 282, 4, 1.2) + dot(['#ffffff', MAT.board[1]], 272, 336, 4, 1.2))
      + (narrow ? go(236, 316, 258, 316, TEAL, 2.4) : go(536, 262, 572, 262, TEAL, 2.4))
      // 手機：背蓋打開，上半是主機板、下半是電池
      + put(-246, 40, 0.86, box(['#f8fafc', INK], 592, 124, 150, 278, 20, 2.4) + box(['#ffffff', '#94a3b8'], 600, 132, 134, 262, 14, 1)
        + `<g transform="translate(486 73) scale(.46)">${shape('board', board, 3)}${box(['#dbe3ec', '#475569'], 334, 206, 76, 76, 3, 3)}${box('die', 352, 224, 40, 40, 1, 2)}${box('dark', 430, 210, 58, 34, 2, 1.5)}${box('dark', 284, 262, 34, 40, 2, 1.5)}${box('dark', 354, 302, 46, 26, 2, 1.5)}${box('steel', 430, 262, 44, 48, 2, 1.5)}</g>`
        + box('steel', 612, 246, 110, 122, 6, 1.4) + line('M650 378h34', SLATE, 2) + line('M660 254v-10h14v10', SLATE, 1.4))
      + T(narrow ? 214 : 121, narrow ? 52 : 344, tx('封裝晶片', 'Packaged IC'), INK, side, 800, 15) + T(narrow ? 214 : 121, narrow ? 74 : 364, tx('泛用封裝晶片示意', 'Package illustration'), INK2, side) + TL(narrow ? 214 : 121, narrow ? 94 : 384, tx('示例：數百億電晶體', 'Example: tens of billions\nof transistors'), INK2, side)
      + TL(narrow ? 128 : 392, narrow ? 354 : 372, tx('高密度旗艦手機主機板\n(HDI / Substrate-Like PCB)', 'Flagship phone mainboard\n(HDI / Substrate-Like PCB)'), INK, 'middle', 700)
      + TL(narrow ? 200 : 400, narrow ? 418 : 443, tx(`數百萬協作工時為教學示例；${narrow ? '\n' : ''}實際時程依產品與供應鏈而異`, `Millions of work hours are illustrative; ${narrow ? '\n' : ''}actual time depends on product and supply chain`), INK2, 'middle');
  }
];

// 製造邊界：由下往上是同一塊矽的連續剖面（前段、中間段、後段），最上方是封測廠把這顆晶粒翻面封裝後的樣子
// narrow：手機直排用的 400 寬版。剖面只取右半（完整的一顆電晶體）並放大，四段說明排在右側，引線照原來的位置接
function boundarySection(tx, narrow = false) {
  const X = narrow ? 396 : 248, R = 552, W = R - X, k = 1.26;
  const at = narrow ? (x, y) => [12 + (x - X) * k, 4 + (y - 8) * k] : (x, y) => [x, y];
  // 每個區段：標題、說明、環境或用途、右側條列（由上往下排）、條列對應的位置（窄版字較靠近，另給一點以免引線交叉）；順序與剖面高低一致，引線不交叉
  const zones = [
    { y: 8, h: 112, c: '#1e3a5f', t: tx('4. OSAT 封測廠', '4. OSAT Assembly/Test'), s: tx('封裝與最終測試', 'Packaging and final test'), n: tx('實體防護與互連', 'Protection and interconnect'),
      list: [[tx('• 晶圓薄化 (Grinding)', '• Wafer grinding'), 498, 28, [512, 25]], [tx('• 晶粒切割 (Dicing)', '• Die singulation'), 516, 40, [521, 34]], [tx('• 膠體封裝 (Molding)', '• Encapsulation (Molding)'), 536, 52, [532, 55]], [tx('• 覆晶 / 2.5D FOCoS', '• Flip chip / 2.5D FOCoS'), 508, 57], [tx('• FT 最終測試分選', '• FT final test and sorting'), 533, 99]] },
    { y: 120, h: 118, c: WARM, t: tx('3. BEOL 後段', '3. BEOL Back End'), s: tx('多層銅導線網路', 'Multilayer Cu wiring'), n: tx('訊號與供電網路', 'Signal and power networks'),
      list: [[tx('• 示例：12~15層銅線', '• Example: 12~15 Cu layers'), 538, 138], [tx('• 銅電鍍超填 (Superfill)', '• Cu plating (Superfill)'), 530, 172], [tx('• 雙鑲嵌製程', '• Dual damascene'), 472, 188], [tx('• Low-k 超低介電質', '• Ultra-low-k dielectric'), 545, 211], [tx('• 熱預算示例 &lt; 400°C', '• Budget example &lt; 400°C')]] },
    { y: 238, h: 100, c: MAT.w[1], t: tx('2. MOL 中間段', '2. MOL Middle End'), s: tx('奈米接觸插塞', 'Nanoscale contact plugs'), n: tx('電氣橋樑節點', 'Electrical bridge'),
      list: [[tx('• 鎢 CMP 平坦化', '• Tungsten CMP'), 520, 241], [tx('• 連接閘極與 M1', '• Connect gates to M1'), 468, 246], [tx('• CVD 鎢金屬 (W) 填充', '• CVD tungsten (W) fill'), 517, 272, [517, 285]], [tx('• 接觸孔微影與蝕刻', '• Contact litho and etch'), 522, 306], [tx('• 自對準矽化物 (NiSi)', '• Self-aligned silicide (NiSi)'), 531, 361]] },
    { y: 338, h: 112, c: '#475569', t: tx('1. FEOL 前段', '1. FEOL Front End'), s: tx('電晶體開關製造', 'Transistor fabrication'), n: tx('潔淨環境示意', 'Cleanroom illustration'),
      list: [[tx('• 閘極氧化層 (HfO₂)', '• Gate oxide (HfO₂)'), 475, 376], [tx('• 矽鍺/碳源極磊晶', '• SiGe/carbon source epitaxy'), 533, 377, [518, 388]], [tx('• STI 淺溝槽隔離', '• STI isolation'), 545, 398, [545.5, 406]], [tx('• 井區離子佈植', '• Well implantation'), 528, 424], [tx('• 退火示例 &gt; 1000°C', '• Anneal example &gt; 1000°C')]] }
  ];
  const metal = (...a) => box('cu', ...a, 0, 1);
  // 雙鑲嵌：導線與下方導孔一次填滿，中間沒有界線
  const dual = (x, w, y, h, vias, vh, vw) => shape('cu', `M${x} ${y}H${x + w}V${y + h}${[...vias].reverse().map(v => `H${v + vw / 2}V${y + h + vh}H${v - vw / 2}V${y + h}`).join('')}H${x}Z`, 1);
  // 電晶體：源汲極磊晶、矽化物、間隙壁、U 形高介電層與金屬閘極、鎢插塞；g 是閘極中心
  const S = 378; // 矽表面
  const fet = g => [-1, 1].map(d => {
    const a = g + d * 46;
    return shape('epi', `M${a - 22} ${S - 6}Q${a - 22} ${S - 12} ${a - 16} ${S - 12}H${a + 16}Q${a + 22} ${S - 12} ${a + 22} ${S - 6}V${S + 8}Q${a} ${S + 22} ${a - 22} ${S + 8}Z`, 1.1)
      + box(['#dbe3ec', '#475569'], a - 17, S - 15, 34, 5, 1, 1);
  }).join('') + box('nit', g - 23, S - 40, 46, 40, 0, 1) + box('hk', g - 17, S - 40, 34, 40, 0, 1) + box('gate', g - 12, S - 40, 24, 35, 0, 1)
    + [-46, 46].map(d => shape('w', `M${g + d - 9} 238H${g + d + 9}L${g + d + 6} ${S - 15}H${g + d - 6}Z`, 1)).join('') + shape('w', `M${g - 8} 238H${g + 8}L${g + 6} ${S - 40}H${g - 6}Z`, 1);
  const N = 328, P = 470;
  let out = '';
  // 矽、井區、溝槽
  out += box('si', X, S, W, 72, 0, 1.3)
    + (narrow ? '' : shape(['#ddd6d0', '#78716c'], `M${X + 14} ${S}V430Q${X + 14} 440 ${X + 24} 440H389Q399 440 399 430V${S}Z`, 1)) + shape(['#b4c2cd', '#475569'], `M399 ${S}V430Q399 440 409 440H${R - 24}Q${R - 14} 440 ${R - 14} 430V${S}Z`, 1)
    + box('ox', X, 238, W, S - 238, 0, 1)
    + [[X, 14], [387, 24], [R - 14, 14]].map(([x, w]) => shape('ox', `M${x} ${S}H${x + w}V${S + 34}H${x}Z`, 1)).join('')
    + (narrow ? '' : fet(N)) + fet(P);
  // 銅與低介電常數層；波浪缺口表示中間省略的層
  out += box(['#e8eef7', '#7f9cc4'], X, 124, W, 114, 0, 1) + [224, 195, 166].map(y => line(`M${X} ${y}H${R}`, MAT.nit[1], 0.9)).join('');
  out += [N - 46, N, N + 46, P - 46, P, P + 46].map(x => metal(x - 13, 224, 26, 14)).join('');
  out += dual(262, 60, 195, 15, [N - 46], 14, 12) + dual(334, 96, 195, 15, [N + 46, P - 46], 14, 12) + dual(444, 92, 195, 15, [P, P + 46], 14, 12);
  out += dual(258, 128, 166, 15, [N - 46, N + 46], 14, 14) + dual(402, 134, 166, 15, [P], 14, 14);
  out += box('cu', 262, 129, 176, 17, 0, 1) + box('cu', 456, 129, 84, 17, 0, 1);
  out += shape(['#ffffff', ''], `M${X - 2} 159q19 -7 38 0t38 0t38 0t38 0t38 0t38 0t38 0t42 0V151q-23 7 -42 0t-38 0t-38 0t-38 0t-38 0t-38 0t-38 0t-38 0Z`) + [159, 151].map(y => line(`M${X} ${y}q19 -7 38 0t38 0t38 0t38 0t38 0t38 0t38 0t38 0`, '#94a3b8', 1)).join('');
  // 封裝：兩顆薄化晶粒翻面、凸塊朝下接在重佈線層上，封膠包住，錫球壓在測試座的探針上
  const L = narrow ? 404 : 260, dies = narrow ? [[412, 48, 6], [468, 54, 7]] : [[278, 114, 14], [408, 114, 14]], sock = narrow ? 398 : 254, pins = narrow ? 8 : 15, pitch = narrow ? 19 : 19.47;
  out += shape(['#dbe3ec', '#64748b'], `M${L + 8} 15H532Q540 15 540 23V63H${L}V23Q${L} 15 ${L + 8} 15Z`, 1.2)
    + dies.map(([x, w, n]) => box('die', x, 24, w, 25, 0, 1.4) + balls(x, 53, w, n, 2.6)).join('')
    + box('nit', L, 57, 540 - L, 7, 0, 1) + line(narrow ? 'M414 60.5H456M470 60.5H526' : 'M276 60.5H380M396 60.5H410M424 60.5H526', MAT.cu[1], 1.4) + balls(L, 68.5, 540 - L, narrow ? 7 : 14, 4)
    + box('board', sock, 73, 546 - sock, 12, 1, 1.2) + balls(sock, 90, 546 - sock, pins, 5) + Array.from({ length: pins }, (_, i) => line(`M${(narrow ? 407.25 : 263.7) + i * (narrow ? 18.5 : pitch)} 95v3l-3 2 6 3 -3 2v3`, MAT.w[1], 1.2)).join('')
    + box('steel', X, 108, W, 7, 1, 1.2);
  if (narrow) {
    const [ox, oy] = at(0, 0);
    out = `<clipPath id="ch00BoundaryCut"><rect x="${X - 1}" y="8" width="${W + 2}" height="444"/></clipPath><g transform="translate(${ox.toFixed(2)} ${oy.toFixed(2)}) scale(${k})" clip-path="url(#ch00BoundaryCut)">${out}</g>`;
    // 剖面左緣是切口，補一條邊線
    out += line(`M12 ${at(0, 124)[1]}V${at(0, 450)[1]}`, SLATE, 1.4);
  }
  // 下三段都在這顆晶粒裡：左側括線往上接到晶粒
  const y = v => at(0, v)[1];
  out += narrow ? line(`M9 ${y(448)}H4V${y(36)}H9M4 ${y(120)}H9`, TEAL, 1.8) + go(9, y(36), at(411, 0)[0], y(36), TEAL, 1.8)
    : line(`M240 448H232V36H244`, TEAL, 1.8) + go(244, 36, 274, 36, TEAL, 1.8) + line('M232 120H240', TEAL, 1.8);
  // 區段界線與文字
  const tL = narrow ? 224 : 588;
  zones.forEach((z, k) => {
    if (k) out += narrow ? line(`M${at(R, 0)[0] + 4} ${y(z.y)}L${tL - 6} ${y(z.y) + [0, 0, -5, 4][k]}H398`, '#94a3b8', 1.2, '5 4') : line(`M12 ${z.y}H224M${R + 6} ${z.y}H788`, '#94a3b8', 1.2, '5 4');
    const mid = y(z.y + z.h / 2), step = narrow ? 15.8 : 18, top = narrow ? mid - 3 : mid - 2 * step + 5;
    out += narrow ? box([z.c, ''], tL, top - 60, 4, 45, 2) + T(tL + 8, top - 49, z.t, INK, 'start', 800, 14) + T(tL + 8, top - 33, z.s, INK2, 'start', 700) + T(tL + 8, top - 17, z.n, '#475569')
      : box([z.c, ''], 14, z.y + 12, 5, z.h - 24, 2) + T(28, mid - 16, z.t, INK, 'start', 800, 15) + T(28, mid + 6, z.s, INK2, 'start', 700) + T(28, mid + 26, z.n, '#475569');
    z.list.forEach(([s, fx, fy, near], i) => {
      const ly = top + i * step;
      if (fx) { const [px, py] = at(...(narrow && near || [fx, fy])); out += line(`M${tL - 4} ${ly - 5}H${tL - (narrow ? 9 : 16)}L${px} ${py}`, '#64748b', 1) + dot([SLATE, '#ffffff'], px, py, 3, 1.2); }
      out += T(tL, ly, s, INK2);
    });
  });
  return out;
}

// 單位換算：晶圓盒、晶圓、曝光場、晶粒逐級放大；曝光場與晶粒依同一比例畫（26 × 33 mm 裡放得下 6 顆 10 × 10 mm 的晶粒）
// narrow：手機直排用的 400 寬版，順著放大的方向繞一圈：晶圓盒 → 晶圓，往下到曝光場，再往左到晶粒；標題與數字放在上下兩側，不壓到放大線
function unitZoom(tx, narrow = false) {
  let out = narrow ? '' : PANEL(6, 316);
  // 放大線：小框的兩角接到大圖的兩角
  const zoom = ([a, b], [c, d], [e, f], [g, h]) => shape([TEAL, ''], `M${a} ${b}L${e} ${f}L${g} ${h}L${c} ${d}Z`).replace('/>', ' opacity=".12"/>') + line(`M${a} ${b}L${e} ${f}M${c} ${d}L${g} ${h}`, TEAL, 1.1, '4 3');
  // 晶圓盒：25 片，抽出其中一片
  const up = narrow ? 18 : 0, slot = i => 98 + up + i * 6;
  out += spot(narrow, 0, up, 1, line('M66 72V62Q66 56 72 56H128Q134 56 134 62V72', SLATE, 5) + box('steel', 26, 72, 148, 184, 8, 1.8) + box(['#ffffff', '#94a3b8'], 38, 88, 124, 160, 3, 1.2))
    + Array.from({ length: 25 }, (_, i) => line(`M44 ${slot(i)}H156`, i === 9 ? TEAL : '#64748b', i === 9 ? 3 : 2)).join('');
  // 晶圓：曝光場 26 × 33 mm，完全落在晶圓內的有 64 個
  const cx = narrow ? 302 : 304, cy = 164 + up, k = 88 / 150, fw = 26 * k, fh = 33 * k;
  out += zoom([156, slot(9) - 1.5], [156, slot(9) + 1.5], [narrow ? 236 : 244, cy - 64], [narrow ? 236 : 244, cy + 64]);
  out += shape('si', `M${cx - 4} ${cy + 88}A88 88 0 1 1 ${cx + 4} ${cy + 88}L${cx} ${cy + 83}Z`, 1.6);
  for (let i = -6; i < 6; i++) for (let j = -5; j < 5; j++) {
    const x = cx + i * fw, y = cy + j * fh;
    if ([[x, y], [x + fw, y], [x, y + fh], [x + fw, y + fh]].every(([a, b]) => Math.hypot(a - cx, b - cy) < 87)) out += box(i === 1 && j === -1 ? ['#5eead4', TEAL] : ['#eef2f6', '#64748b'], x, y, fw, fh, 0, i === 1 && j === -1 ? 1.8 : 0.8);
  }
  // 曝光場：1 mm = 4.9
  const m = narrow ? 5.2 : 4.9, sw = 26 * m, sh = 33 * m, ds = 10 * m, sx = narrow ? cx - sw / 2 : 442, sy = narrow ? 302 : 82;
  out += (narrow ? zoom([cx + fw, cy], [cx + 2 * fw, cy], [sx, sy], [sx + sw, sy]) : zoom([cx + 2 * fw, cy - fh], [cx + 2 * fw, cy], [sx, sy], [sx, sy + sh])) + box(['#ffffff', SLATE], sx, sy, sw, sh, 0, 1.8);
  const gx = (sw - 2 * ds) / 3, gy = (sh - 3 * ds) / 4, die = (x, y, s, rich) => {
    // 晶粒平面：外圈銲墊、快取陣列與運算核心；rich 時畫細節
    const u = s / 100, b = (mm, x1, y1, w, h) => box(mm, x + x1 * u, y + y1 * u, w * u, h * u, 0, rich ? 1 : 0.6);
    let d = box('die', x, y, s, s, 0, rich ? 1.8 : 1) + [[10, 10], [55, 10], [10, 62], [55, 62]].map(([a, c]) => b(['#5eead4', TEAL], a, c, 35, 28)).join('') + b('hbm', 10, 42, 80, 16);
    if (rich) {
      d += Array.from({ length: 13 }, (_, i) => b('al', 6 + i * 7, 2.5, 4, 4) + b('al', 6 + i * 7, 93.5, 4, 4)).join('') + Array.from({ length: 12 }, (_, i) => b('al', 2.5, 9.5 + i * 7, 4, 4) + b('al', 93.5, 9.5 + i * 7, 4, 4)).join('');
      d += Array.from({ length: 15 }, (_, i) => line(`M${x + (15 + i * 5) * u} ${y + 42 * u}v${16 * u}`, BLUE, 0.7)).join('') + line(`M${x + 10 * u} ${y + 50 * u}h${80 * u}`, BLUE, 0.7);
      d += [[10, 10], [55, 10], [10, 62], [55, 62]].map(([a, c]) => line(`M${x + (a + 17.5) * u} ${y + c * u}v${28 * u}M${x + a * u} ${y + (c + 14) * u}h${35 * u}`, TEAL, 0.7)).join('');
    }
    return d;
  };
  const dieAt = (i, j) => [sx + gx + i * (ds + gx), sy + gy + j * (ds + gy)];
  for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) out += die(...dieAt(i, j), ds, false);
  const [ax, ay] = dieAt(narrow ? 0 : 1, 1), D = narrow ? 172 : 148, dx = narrow ? 14 : 624, dy = narrow ? 302 : 90;
  out += box(['', TEAL], ax, ay, ds, ds, 0, 2.4) + (narrow ? zoom([ax, ay], [ax, ay + ds], [dx + D, dy], [dx + D, dy + D]) : zoom([ax + ds, ay], [ax + ds, ay + ds], [dx, dy], [dx, dy + D])) + die(dx, dy, D, true);
  // 標題與數字
  [[100, tx('1 批（Lot）', '1 Lot (batch)'), tx('25 片晶圓', '25 wafers'), tx('裝載於單一 FOUP 氣密盒', 'Loaded in one airtight FOUP')],
    [narrow ? 300 : cx, tx('1 片晶圓（Wafer）', '1 Wafer'), '300 mm', tx('12吋級 · 約707 cm²', '12-inch class · ≈707 cm²')],
    [narrow ? 300 : sx + sw / 2, tx('1 次曝光場（Shot）', '1 Shot (exposure field)'), '26 × 33 mm', tx('曝光場示例；依機型而異', 'Example field; tool-dependent')],
    [dx + D / 2, tx('1 顆晶粒（Die）', '1 Die'), '100 mm²', tx('示例：150億電晶體', 'E.g. 15 billion transistors')]].forEach(([x, a, b, c], i) => {
    const [y1, y2, y3] = !narrow ? [34, 284, 306] : i < 2 ? [18, 40, 59] : [496, 518, 537];
    out += T(x, y1, a, INK, 'middle', 800, 14) + T(x, y2, b, TEAL, 'middle', 800, 18) + T(x, y3, c, INK2, 'middle');
  });
  if (narrow) {
    const y = tx(596, 632);
    return out + box(['#f0fdfa', '#99d5cd'], 4, 550, 392, tx(30, 64), 6, 1)
      + TL(200, 570, tx('尺度示例：1批（25片）→數萬顆晶粒→數百兆個電晶體', 'Scale example: 1 lot (25 wafers) → \ntens of thousands of dies → \nhundreds of trillions of transistors'), TEAL_D, 'middle', 700, 14)
      + TL(8, y + 4, tx('每一片晶圓都有獨立雷射刻號 (Wafer ID)，\n在工廠 MES 系統中享有獨立數位履歷', 'Each laser-marked Wafer ID has its own digital \nhistory in the fab MES'), INK2)
      + TL(8, y + 45, tx('微粒造成的損害取決於粒徑、位置與製程，\n不能由單一微粒推定報廢數', 'Particle damage depends on size, location and \nprocess; one particle does not determine scrap count'), INK2)
      + TL(8, y + 86, tx('統計管制用於管理缺陷風險，不代表已達成零缺陷', 'Statistical control manages defect risk; \nit does not establish zero defects'), INK2);
  }
  return out + box(['#f0fdfa', '#99d5cd'], 12, 332, 776, 34, 6, 1)
    + T(400, 354, tx('尺度示例：1批（25片）→數萬顆晶粒→數百兆個電晶體', 'Scale example: 1 lot (25 wafers) → tens of thousands of dies → hundreds of trillions of transistors'), TEAL_D, 'middle', 700, tx(15, 14))
    + T(400, 390, tx('每一片晶圓都有獨立雷射刻號 (Wafer ID)，在工廠 MES 系統中享有獨立數位履歷', 'Each laser-marked Wafer ID has its own digital history in the fab MES'), INK2, 'middle')
    + T(400, 413, tx('微粒造成的損害取決於粒徑、位置與製程，不能由單一微粒推定報廢數', 'Particle damage depends on size, location and process; one particle does not determine scrap count'), INK2, 'middle')
    + T(400, 436, tx('統計管制用於管理缺陷風險，不代表已達成零缺陷', 'Statistical control manages defect risk; it does not establish zero defects'), INK2, 'middle');
}

export function renderChipJourneyObject(container, lang = 'zh') {
  const t = TEXTS[lang] || TEXTS.zh;
  const tx = (zh, en) => lang === 'en' ? en : zh;
  let activeTab = 'timeline'; // 'timeline' | 'boundary' | 'hierarchy'
  let activeStage = 2; // 0: 沙子, 1: 晶圓, 2: 前段製造, 3: 測試, 4: 先進封裝, 5: 智慧手機

  function update() {
    let viewportHtml = '';
    let dashboardHtml = '';
    let footerNote = '';

    if (activeTab === 'timeline') {
      const stages = [
        { label: lang === 'zh' ? '1. 矽石沙石' : '1. Silica Sand', sub: lang === 'en' ? 'Quartz feedstock' : '石英原料' },
        { label: lang === 'zh' ? '2. 晶棒切片' : '2. Ingot / Slicing', sub: lang === 'en' ? '300mm Wafer' : '300 mm 晶圓' },
        { label: lang === 'zh' ? '3. 晶圓前段' : '3. Front-End Fab', sub: lang === 'en' ? 'Example: 1500 steps' : '示例：1500工步' },
        { label: lang === 'zh' ? '4. 晶圓測試' : '4. Wafer Test', sub: lang === 'en' ? "WAT + CP probing" : "WAT + CP 針測" },
        { label: lang === 'zh' ? '5. 先進封裝' : '5. Packaging', sub: '2.5D CoWoS' },
        { label: lang === 'zh' ? '6. 系統整合' : '6. System Assembly', sub: lang === 'en' ? "Flagship smartphone" : "智慧手機旗艦機" }
      ];

      const stageH = STAGE_H[activeStage][lang === 'en' ? 1 : 0], now = 70 + activeStage * 132;
      const rail = (a, b) => `<line x1="${a}" y1="28" x2="${b}" y2="28" stroke="#cbd5e1" stroke-width="3"/>` + (now > a ? `<line x1="${a}" y1="28" x2="${Math.min(b, now)}" y2="28" stroke="${TEAL}" stroke-width="3"/>` : '');
      viewportHtml = `
        <svg viewBox="0 0 800 456" xmlns="http://www.w3.org/2000/svg" data-phone="2 4 397 86; 398 4 397 86; 0 500 400 ${stageH}" role="img" aria-label="${lang === 'en' ? 'Chip Life Journey Macro Timeline' : '晶片一生製造全景時間軸'}">
          <!-- 上方：可點選的時間軸，走過的路段為青色 -->
          <g class="wide-only">${rail(70, 730)}</g>
          <!-- 手機直排：六個節點分成兩列，連線各畫一段 -->
          <g class="phone-only">${rail(70, 398)}</g><g class="phone-only">${rail(398, 730)}</g>
          ${stages.map((st, idx) => {
            const isCur = idx === activeStage;
            const isPast = idx < activeStage;
            return `
              <g class="journey-node" data-stage="${idx}" role="button" tabindex="0" aria-pressed="${isCur}" aria-label="${esc(st.label)}" style="cursor: pointer;" transform="translate(${70 + idx * 132}, 28)">
                <circle cx="0" cy="0" r="21" fill="${isCur ? '#f0fdfa' : '#ffffff'}" stroke="${isCur || isPast ? TEAL : '#94a3b8'}" stroke-width="${isCur ? 3.5 : 1.8}"/>
                ${NODE_ART[idx]()}
                <text x="0" y="40" text-anchor="middle" fill="${isCur ? TEAL : INK2}" font-size="13" font-weight="${isCur ? '800' : '600'}">${st.label}</text>
                <text x="0" y="56" text-anchor="middle" fill="#475569" font-size="13">${st.sub}</text>
              </g>
            `;
          }).join('')}
          <!-- 下方：這一站做出來的東西 -->
          <g class="wide-only">${PANEL(96, 354)}${STAGES[activeStage](tx)}</g>
          <g class="phone-only" transform="translate(0 500)"><rect x="2" y="2" width="396" height="${stageH - 4}" rx="8" fill="#ffffff" stroke="#cbd5e1"/>${STAGES[activeStage](tx, true)}</g>
        </svg>
      `;

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch00_metric_total_time}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">${lang === 'en' ? "90 ~ 120 days (example)" : "90 ~ 120天（示例）"}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Example: front end 70 days + assembly/test 30 days; product-dependent" : "示例：前段70天＋封測30天；實際週期依產品而異"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch00_metric_clean_class}</div>
          <div class="eng-obj-metric-value">${lang === 'en' ? "Site-specific class" : "等級依場域而定"}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Actual class is site-specific; no verified operating-room comparison" : "實際等級依場域規格；未核實手術室比較倍率"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch00_metric_die_count}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-teal);">${lang === 'en' ? "500 ~ 1,200 dies (example)" : "500 ~ 1,200顆（示例）"}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Depends on die area and yield" : "依晶片面積與良率 (Yield) 決定"}</div>
        </div>
      `;

      footerNote = t.ch00_timeline_desc;
    } else if (activeTab === 'boundary') {
      viewportHtml = `
        <svg viewBox="0 0 800 456" xmlns="http://www.w3.org/2000/svg" data-phone="0 0 400 564" role="img" aria-label="${lang === 'en' ? 'FEOL vs BEOL vs OSAT Boundaries' : '前段、中段、後段與封測邊界'}">
          <g class="wide-only">${boundarySection(tx)}</g><g class="phone-only" data-piece="0">${boundarySection(tx, true)}</g>
        </svg>
      `;

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Front-/back-end thermal budget" : "前段與後段熱預算"}</div>
          <div class="eng-obj-metric-value">&lt; 400 °C (BEOL)</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Illustrates Cu/Low-k thermal-budget concerns; actual limit is process-specific" : "用於說明Cu／Low-k熱預算限制；實際規格依流程而異"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Wafer mask count" : "晶圓光罩層數"}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">${lang === 'en' ? "50 ~ 80+ masks (example)" : "50 ~ 80+道（示例）"}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "EUV + DUV multiple patterning" : "EUV + DUV 多重圖形化"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Industry specialization" : "產業分工模式"}</div>
          <div class="eng-obj-metric-value">Fabless + Foundry + OSAT</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "TSMC foundry + outsourced assembly/test" : "台積電晶圓專工 + 封測專業代工"}</div>
        </div>
      `;

      footerNote = t.ch00_boundary_desc;
    } else {
      // hierarchy 模式
      viewportHtml = `
        <svg viewBox="0 0 800 456" xmlns="http://www.w3.org/2000/svg" data-phone="0 0 400 ${tx(690, 746)}" role="img" aria-label="${lang === 'en' ? 'Lot, Wafer, Reticle Shot, Die Hierarchy' : '批號、晶圓、曝光場與晶粒階層'}">
          <g class="wide-only">${unitZoom(tx)}</g><g class="phone-only">${unitZoom(tx, true)}</g>
        </svg>
      `;

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Standard lot size" : "標準批次大小"}</div>
          <div class="eng-obj-metric-value">${lang === 'en' ? "25 × 300mm wafers" : "25 片 300mm 晶圓"}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "1 fully loaded FOUP" : "滿載 1 個 FOUP 晶圓盒"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Reticle field size" : "曝光場尺寸"}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">26 mm × 33 mm</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Example: 60~80 shots; depends on field layout" : "示例：60~80次Shot；依曝光場排版而異"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Flagship chip transistor count" : "旗艦晶片電晶體數量"}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-teal);">${lang === 'en' ? "&gt; 15 billion (example)" : "&gt; 150億顆（示例）"}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "150~290 MTr/mm² is illustrative, not a guarantee for every product" : "150~290 MTr/mm²為密度示例，非所有產品保證"}</div>
        </div>
      `;

      footerNote = t.ch00_hierarchy_desc;
    }

    renderEngineeringCard(container, `
      <section class="eng-obj-card" aria-labelledby="engObjCh00Title">
        <header class="eng-obj-header">
          <div class="eng-obj-badge-row">
            <span class="eng-obj-badge">${t.badge_prefix} · CH 00</span>
            <span class="eng-obj-status">${t.live_sim}</span>
          </div>
          <h2 class="eng-obj-title" id="engObjCh00Title">${t.ch00_title}</h2>
          <p class="eng-obj-subtitle">${t.ch00_sub}</p>
        </header>

        <div class="eng-obj-controls">
          <div class="eng-obj-tab-group" role="group" aria-label="${lang === 'en' ? 'Chip journey views' : '晶片旅程視圖'}">
            <button type="button" class="eng-obj-tab ${activeTab === 'timeline' ? 'is-active' : ''}" data-tab="timeline" aria-pressed="${activeTab === 'timeline'}">${t.ch00_tab_timeline}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'boundary' ? 'is-active' : ''}" data-tab="boundary" aria-pressed="${activeTab === 'boundary'}">${t.ch00_tab_boundary}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'hierarchy' ? 'is-active' : ''}" data-tab="hierarchy" aria-pressed="${activeTab === 'hierarchy'}">${t.ch00_tab_hierarchy}</button>
          </div>
        </div>

        <div class="eng-obj-viewport">
          ${viewportHtml}
        </div>

        <div class="eng-obj-dashboard">
          ${dashboardHtml}
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Value Chain & Foundry 2.0' : '價值鏈與 Foundry 2.0'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: var(--semi-teal);">${lang === 'en' ? 'EDA/IP · Fabless · Foundry 2.0 · OSAT' : 'EDA/IP · Fabless · Foundry 2.0 · OSAT'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'EDA/IP, Fabless, Foundry 2.0 (FEOL/BEOL + 2.5D/3D + KGD), IDM 2.0 & OSAT' : 'EDA/IP、無廠設計、Foundry 2.0 (前段+2.5D/3D封裝+KGD)、IDM 2.0 與 OSAT'}</div>
          </div>
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Area & 3D Yield Teaching Approximations' : '面積與3D良率教學近似'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #0284c7;">${lang === 'en' ? 'GDPW ≈ πR²/A · Y_3D = (∏Y_KGD)·Y_bond^(N-1)' : 'GDPW ≈ πR²/A · Y_3D = (∏Y_KGD)·Y_bond^(N-1)'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? '858 mm² field example. GDPW above uses area only; the calculator adds perimeter loss. 3D yield assumes simplified factors, not calibrated performance.' : '858 mm²曝光場示例；上式GDPW僅取面積比，計算器另計周界損失。3D良率為簡化因子假設，未經實測校準。'}</div>
          </div>
                  <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Failure Diagnostics & OCAP' : '現場異常診斷與防呆'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #d97706;">${lang === 'en' ? 'Stitch Open · KGD Escape · Pad Oxide' : '拼接開路 · 已知良品（KGD）逃逸 · 墊氧化層損傷'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'Illustrative failure mechanisms for investigation; prevention requires process-specific verification.' : '異常機制僅供教學與調查；預防效果須依實際流程驗證。'}</div>
          </div>
        </div>

        <footer class="eng-obj-footer-note">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
          <div>${footerNote}</div>
        </footer>
      </section>
    `, t);

    container.querySelectorAll('[data-tab]').forEach(btn => {
      bindEngineeringEvent(btn, 'click', () => {
        const restoreFocus = btn === btn.ownerDocument.activeElement;
        activeTab = btn.getAttribute('data-tab');
        update();
        if (restoreFocus) container.querySelector(`[data-tab="${activeTab}"]`)?.focus();
      });
    });

    container.querySelectorAll('.journey-node').forEach(node => {
      const selectStage = () => {
        const restoreFocus = node === node.ownerDocument.activeElement;
        activeStage = parseInt(node.getAttribute('data-stage'), 10);
        update();
        if (restoreFocus) container.querySelector(`[data-stage="${activeStage}"]`)?.focus();
      };
      bindEngineeringEvent(node, 'click', selectStage);
      bindEngineeringEvent(node, 'keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          selectStage();
        }
      });
    });
  }

  update();
}

/**
 * ══════════════════════════════════════════════════════════════════════════════
 * 22. Ch 14 製程節點微縮標尺對比、Dennard 縮放終結與密度模型 (Process Nodes & Scaling)
 * ══════════════════════════════════════════════════════════════════════════════
 */
export { renderChipJourneyObject as render };
