import { renderEngineeringCard, bindEngineeringEvent, registerEngineeringCleanup, disposeEngineeringObject } from '../engineering-object-controls.js';
import { esc, svgTextLines, TEXTS } from './shared.js';
import { box, shape, dot, line, go, rng } from '../pictorials/scenes.js';

// === 圖面 ===
// 圖內文字：800 寬的圖一律 13 以上；顏色直接用淺色圖面的文字色
const INK = '#0f172a', SLATE = '#334155', TEAL = '#0f766e', WARM = '#9a3412', BLUE = '#075985', LIGHT = '#0284c7', ION = '#6d28d9';
const tx = (x, y, text, { fill = SLATE, size = 13, weight = 400, anchor = 'start' } = {}) => `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${fill}" font-size="${size}" font-weight="${weight}">${text}</text>`;
const lines = (x, y, text, opts, gap = 17) => tx(x, y, svgTextLines(text, x, y, gap), opts);
const frame = h => box(['#ffffff', '#cbd5e1'], 8, 8, 784, h - 16, 8);
// 分頁各用自己的 svg id：換分頁時整張圖換新，不沿用上一張圖留下的節點
// phone：手機直排時的高度；draw(true) 用同一套畫法畫 400 寬的窄版，只換位置與斷行
const svgOpen = (id, h, label, phone, draw) => `<svg id="${id}" viewBox="0 0 800 ${h}" data-phone="0 0 400 ${phone}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}"><g class="wide-only">${frame(h)}${draw(false)}</g><g class="phone-only" data-piece="0">${draw(true)}</g></svg>`;

// 雙束 FIB：左邊是機台裡兩支束柱與傾斜的樣品，右邊四格是同一塊剖面依序的樣子。
// 樣品傾斜 52°，表面正對離子束，離子束才能沿著薄片的側面往下削；電子束從斜上方看同一個側面。
function drawFib(l, narrow) {
  // 窄版：機台在上（電子束柱拉近一些），四格步驟縮小排成兩列放在下面
  const at = (wide, slim) => (narrow ? slim : wide);
  const PX = at(152, 155), PY = at(318, 234), COL = at(78, 34); // 兩束交會點，也就是薄片所在
  const column = (color, coil) => shape('steel', 'M-30 0H30V62L12 92H-12L-30 62Z') + box(coil, -22, 14, 12, 16, 2) + box(coil, 10, 14, 12, 16, 2) + box(coil, -20, 44, 10, 12, 2) + box(coil, 10, 44, 10, 12, 2) + line('M0 6V92', color, 2.4);
  // 每格剖面的原點在左上；矽面在 y=92，薄片在 x=95–105，缺陷藏在薄片裡
  const S = 92, W = 200, H = 178;
  const cap = shape('w', `M94 ${S - 11}H106V${S}H94Z`);
  const flaw = `<path d="M97 ${S + 26}l3 -5l3 5l-3 5z" fill="#c2410c"/>`;
  const trench = `M22 ${S}V${S + 14}H40V${S + 30}H58V${S + 48}H76V${S + 66}H94V${S}`;
  const mirror = `M106 ${S}V${S + 66}H124V${S + 48}H142V${S + 30}H160V${S + 14}H178V${S}`;
  const solid = top => shape('si', `M0 ${S}${top}H${W}V${H}H0Z`);
  const dug = solid(`H22V${S + 14}H40V${S + 30}H58V${S + 48}H76V${S + 66}H94V${S}H106V${S + 66}H124V${S + 48}H142V${S + 30}H160V${S + 14}H178V${S}`);
  // 薄片底部已切斷，兩側的坑連通
  const freed = solid(`H22V${S + 14}H40V${S + 30}H58V${S + 48}H76V${S + 66}H124V${S + 48}H142V${S + 30}H160V${S + 14}H178V${S}`);
  const lamella = dy => `<g transform="translate(0 ${dy})">${box('si', 94, S, 12, 58)}${cap}${flaw}</g>`;
  const needle = dy => `<g transform="translate(0 ${dy})">${shape('w', `M108 ${S - 9}L190 ${S - 29}L192 ${S - 18}L110 ${S - 4}Z`)}${dot('w', 107, S - 6, 4, 1)}</g>`;
  const ions = xs => xs.map(([x, y]) => go(x, 8, x, y, ION, 2)).join('');
  const X1 = at(362, 4), X2 = at(586, 210), Y1 = at(18, 344), Y2 = at(244, 558), CW = at(200, 186), M = CW / 2;
  const cell = (x, y, body, caption) => `<g transform="translate(${x} ${y})"><rect width="${CW}" height="${y === Y2 ? at(212, 202) : at(202, 192)}" rx="5" fill="#f8fafc" stroke="#cbd5e1"/><g transform="translate(${at(6, 4)} 2) scale(${at('.94', '.89')})">${body}</g>${caption}</g>`;
  return `
    <!-- 樣品台與樣品：表面垂直於離子束 -->
    <g transform="translate(${PX} ${PY}) rotate(52)">
      ${box('dark', -78, 34, 156, 16, 3)}${box('steel', -12, 50, 24, 22, 2)}
      ${box('si', -66, 0, 132, 34, 1)}${box('dopN', -22.5, 0, 17, 17)}${box('dopN', 5.5, 0, 17, 17)}${box('w', -4.2, -5.5, 8.4, 7, 0, 1)}
    </g>
    <!-- 電子束垂直往下，離子束從右上 52° 進來，兩束交在薄片上 -->
    <g transform="translate(${PX} ${COL})">${column(LIGHT, ['#bae6fd', BLUE])}</g>
    ${line(`M${PX} ${COL + 92}V${PY - 10}`, LIGHT, 2, '5 3')}
    <g transform="translate(${PX} ${PY}) rotate(52)"><g transform="translate(0 -202)">${column(ION, ['#c4b5fd', ION])}</g>${line('M0 -110V-14', ION, 3)}<path d="M0 -7l-5 -11h10z" fill="${ION}"/></g>
    ${tx(PX, COL - at(16, 14), l('SEM 電子束柱 (監控)', 'SEM column (monitoring)'), { fill: BLUE, weight: 700, anchor: 'middle' })}
    ${tx(PX + 188, PY - 18, l('Ga⁺ FIB 離子柱', 'Ga⁺ FIB column'), { fill: ION, weight: 700, anchor: 'end' })}
    <!-- 交會點：薄片與兩側的坑，四格步驟畫的就是這裡 -->
    <circle cx="${PX}" cy="${PY}" r="33" fill="none" stroke="#94a3b8" stroke-width="1.6"/>

    ${cell(X1, Y1, solid(`H94V${S}H106`) + flaw + line(`M94 ${S}V${S + 58}H106V${S}`, '#64748b', 1, '3 3') + cap + [88, 100, 112].map(x => go(x, 34, x, S - 14, ION, 1.4)).join(''),
      tx(M, at(160, 151), l('失效晶粒基底', 'Defective die area'), { fill: INK, anchor: 'middle' }) + tx(M, at(189, 180), l('Pt 保護帽層', 'Pt protective cap'), { fill: INK, weight: 750, anchor: 'middle' }))}
    <!-- 電子束（虛線）與離子束夾 52°，與機台相同 -->
    ${cell(X2, Y1, dug + cap + flaw + ions([[85, S + 60], [115, S + 60], [67, S + 42], [133, S + 42]]) + line(`M6 65L92 ${S + 40}`, LIGHT, 1.8, '5 3'),
      tx(M, at(189, 180), l('離子掏空深坑', 'Ion-milled trench'), { fill: ION, weight: 700, anchor: 'middle' }))}
    ${cell(X1, Y2, freed + lamella(0) + needle(0),
      lines(M, at(186, 177), l('奈米機械手臂（微針提取）', 'Micromanipulator\n(Omniprobe lift-out)'), { fill: INK, weight: 700, anchor: 'middle' }))}
    ${cell(X2, Y2, freed + lamella(-62) + needle(-62) + go(82, S + 30, 82, S - 12, TEAL, 2.4),
      lines(M, at(186, 177), l('TEM 薄片\n（TEM Lamella，< 25nm）', 'TEM Lamella (< 25nm)'), { fill: BLUE, weight: 700, anchor: 'middle' }))}
    <!-- 先後順序 -->
    ${go(X1 + CW + 3, Y1 + 100, X2 - 2, Y1 + 100, '#64748b', 2.4)}${go(X1 + CW + 3, Y2 + 100, X2 - 2, Y2 + 100, '#64748b', 2.4)}
    ${line(`M${X2 + M} ${Y2 - 21}V${Y2 - 12}H${X1 + M}`, '#64748b', 2.4)}<path d="M${X1 + M} ${Y2 - 1}l-5 -9h10z" fill="#64748b"/>`;
}

// HR-TEM：矽沿 <110> 看是成對的「啞鈴」原子柱，一格寬 a/√2、高 a；60 單位 = 1 nm，1.5 nm 的 HfO₂ 就是 90 單位
function drawTem(l, narrow) {
  // 窄版：原子尺度不變，只取較窄的一塊影像，標籤仍在影像右邊；「|」只在窄版斷行
  const at = (wide, slim) => (narrow ? slim : wide), say = (y, text, opts) => { const s = text.replace(/ ?\|/g, narrow ? '\n' : m => m.slice(0, -1)); return s.includes('\n') ? lines(LX + 6, y, s, opts, at(17, 16)) : tx(LX + 6, y, s, opts); };
  const NM = 60, A = 0.543 * NM, B = A / Math.SQRT2, X0 = at(24, 4), X1 = at(556, 270), LX = X1 + at(22, 16), G1 = at(300, 158), G2 = at(262, 120), MX = LX + at(94, 58), YT = 132, YB = YT + 1.5 * NM, YE = 444, HOLE = at(452, 202), GA = at('ch16TemGrainA', 'ch16TemGrainAN'), GB = at('ch16TemGrainB', 'ch16TemGrainBN');
  const r1 = rng(7), r2 = rng(31);
  // 原子柱用圓頭短線一次畫完，幾百個點只占一個節點
  const dots = pts => pts.map(([x, y]) => `M${x.toFixed(1)} ${y.toFixed(1)}h.01`).join('');
  const si = [];
  for (let r = 0, y = YB + 14; y < YE - 4; r++, y += A / 2) for (let x = X0 + 8 + (r % 2) * B / 2; x < X1 - 4; x += B) si.push([x, y - 4.1], [x, y + 4.1]);
  // 挑右下角一對來放大
  const [px, py] = si.map(([x, y]) => [x, y + 4.1]).filter((_, i) => i % 2 === 0).sort((a, b) => Math.hypot(a[0] - X1 + 30, a[1] - 396) - Math.hypot(b[0] - X1 + 30, b[1] - 396))[0];
  // 氧化鉿：非晶，重原子排列不規則；針孔附近沒有
  const hole = y => HOLE + 7 * Math.sin((y - YT) / 15) + 3 * Math.sin((y - YT) / 6);
  const hf = [];
  for (let y = YT + 9; y < YB - 4; y += 11.5) for (let x = X0 + 8; x < X1 - 5; x += 12.5) {
    const p = [x + (r1() - 0.5) * 8, y + (r1() - 0.5) * 7];
    if (Math.abs(p[0] - hole(p[1])) > 14) hf.push(p);
  }
  // 閘極金屬：兩顆晶粒，原子面方向不同
  const fringe = (a, b, k) => Array.from({ length: Math.ceil((b - a + 130) / 11) }, (_, i) => `M${(a - 65 + i * 11).toFixed(1)} 24l${k} ${YT - 24}`).join('');
  const side = s => Array.from({ length: 16 }, (_, i) => { const y = YT + i * 6; return `${(hole(y) + s * (7 + r2() * 3)).toFixed(1)} ${y}`; });
  return `
    <defs><clipPath id="${GA}"><path d="M${X0} 24H${G1}L${G2} ${YT}H${X0}Z"/></clipPath><clipPath id="${GB}"><path d="M${G1} 24H${X1}V${YT}H${G2}Z"/></clipPath></defs>
    <rect x="${X0}" y="24" width="${X1 - X0}" height="${YT - 24}" fill="#a3b0bf"/>
    <g clip-path="url(#${GA})"><path d="${fringe(X0, G1, -48)}" stroke="#8391a4" stroke-width="4" fill="none"/></g>
    <g clip-path="url(#${GB})"><path d="${fringe(G2, X1, 34)}" stroke="#8391a4" stroke-width="4" fill="none"/></g>
    ${line(`M${G1} 24L${G2} ${YT}`, '#5b6b7e', 1.6)}
    <rect x="${X0}" y="${YT}" width="${X1 - X0}" height="${YB - YT}" fill="#ddd6f3"/>
    <path d="${dots(hf)}" stroke="#7c6bb0" stroke-width="7.4" stroke-linecap="round" fill="none"/>
    <rect x="${X0}" y="${YB}" width="${X1 - X0}" height="${YE - YB}" fill="#eef2f5"/>
    <path d="${dots(si)}" stroke="#66788c" stroke-width="6.6" stroke-linecap="round" fill="none"/>
    <!-- 針孔：一條彎曲的通道從金屬穿過介電層到矽 -->
    <path d="M${side(-1).join('L')}L${side(1).reverse().join('L')}Z" fill="#fdba74" stroke="#c2410c" stroke-width="1.6" stroke-linejoin="round"/>
    <ellipse cx="${HOLE + 2}" cy="${(YT + YB) / 2}" rx="36" ry="60" fill="none" stroke="#c2410c" stroke-width="2.4" stroke-dasharray="7 4"/>
    <rect x="${X0}" y="24" width="${X1 - X0}" height="${YE - 24}" fill="none" stroke="#475569" stroke-width="1.6"/>

    <!-- 標籤都在影像外面 -->
    ${line(`M${X1} 72H${LX}`, '#94a3b8', 1.2)}
    ${say(76, l('閘極', 'Gate'), { fill: INK, weight: 700 })}
    ${line(`M${HOLE + 30} 144L${HOLE + at(78, 50)} 112H${LX}`, '#c2410c', 1.4)}
    ${say(116, l('針孔示意', 'Pinhole |illustration'), { fill: WARM, weight: 800 })}
    ${say(at(134, l(134, 150)), l('機制未確認', 'Mechanism |unconfirmed'), { fill: WARM })}
    ${line(`M${LX - at(14, 11)} ${YT + 1}H${LX - 6}V${YB - 1}H${LX - at(14, 11)}M${LX - 6} ${YB - 28}H${LX}`, ION, 1.8)}
    ${say(YB - at(32, l(32, 34)), l('High-k 閘極|介電層\n(1.5nm HfO₂)', 'High-k gate |dielectric\n(1.5nm HfO₂)'), { fill: ION, weight: 700 })}
    ${line(`M${X1} 330H${LX}`, '#94a3b8', 1.2)}
    ${say(at(326, 319), l('單晶矽基底|原子柱陣列\n<110>', 'Single-crystal |Si lattice\ncolumns <110>'), { fill: INK })}
    <!-- 放大一對原子柱 -->
    <circle cx="${MX}" cy="396" r="34" fill="#eef2f5" stroke="#475569" stroke-width="1.6"/>
    <path d="M${MX} 383h.01M${MX} 409h.01" stroke="#66788c" stroke-width="21" stroke-linecap="round"/>
    ${line(`M${(px + 10).toFixed(1)} ${py.toFixed(1)}L${MX - 35} ${(py > 396 ? 398 : 394)}`, '#94a3b8', 1.2)}<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="10" fill="none" stroke="${TEAL}" stroke-width="2"/>`;
}

export function renderYieldFailureAnalysisObject(container, lang = 'zh') {
  const t = TEXTS[lang] || TEXTS.zh;
  const l = (zh, en) => (lang === 'en' ? en : zh);
  let activeTab = 'wafermap'; // 'wafermap' | 'fib' | 'tem'
  let activePattern = 'ring'; // 'ring' | 'edge' | 'scratch' | 'cluster' | 'random'
  let dieArea = 160;          // 50 ~ 800 mm²
  let defectDensity = 0.08;   // 0.02 ~ 0.40 defects/cm²

  function update() {
    let controlsHtml = '';
    let viewportHtml = '';
    let dashboardHtml = '';
    let footerNote = '';

    // 半導體良率物理計算 (Murphy & Poisson Models for 300mm Wafer)
    const R_eff = 147; // 300mm wafer with 3mm edge exclusion
    const waferArea = Math.PI * (R_eff ** 2); // ~67,887 mm²
    // Gross Dies per Wafer (GDPW raw theoretical)
    const N_gross = Math.max(12, Math.floor(waferArea / dieArea - (2 * Math.PI * R_eff) / Math.sqrt(2 * dieArea)));
    
    // 缺陷期望值 lambda = (A * D0) / 100
    const lambda = (dieArea * defectDensity) / 100;
    const yieldPoisson = Math.exp(-lambda);
    const yieldMurphy = lambda === 0 ? 1 : Math.pow((1 - Math.exp(-lambda)) / lambda, 2);
    const yieldPct = (yieldMurphy * 100).toFixed(1);
    const poissonPct = (yieldPoisson * 100).toFixed(1);

    // 合格良品數 GDPW
    const N_good = Math.max(0, Math.floor(N_gross * yieldMurphy));
    const waferCost = 12000; // USD
    const dieCost = N_good > 0 ? (waferCost / N_good).toFixed(2) : '9999';
    const costLoss = N_good > 0 ? Math.round((N_gross - N_good) * (waferCost / N_good)) : waferCost;

    if (activeTab === 'wafermap') {
      controlsHtml = `
        <div class="eng-obj-slider-panel">
          <div class="eng-obj-slider-item">
            <label for="ch16AreaSlider">${t.ch16_area_slider}</label>
            <input type="range" class="eng-obj-range-input" id="ch16AreaSlider" min="50" max="800" step="10" value="${dieArea}">
            <span class="eng-obj-slider-val">${dieArea} mm²</span>
          </div>
          <div class="eng-obj-slider-item">
            <label for="ch16DefectSlider">${t.ch16_defect_slider}</label>
            <input type="range" class="eng-obj-range-input" id="ch16DefectSlider" min="0.02" max="0.40" step="0.01" value="${defectDensity.toFixed(2)}">
            <span class="eng-obj-slider-val">${defectDensity.toFixed(2)} /cm²</span>
          </div>
          <div style="margin-left: auto; display: flex; align-items: center; gap: 8px;">
            <span style="font-size: 13px; color: #94a3b8; font-variant-numeric: tabular-nums;">${lang === 'en' ? 'Murphy:' : 'Murphy 模型：'} <strong style="color: ${yieldMurphy >= 0.85 ? '#10b981' : (yieldMurphy >= 0.7 ? '#f59e0b' : '#ef4444')}; font-size: 13px;">${yieldPct}%</strong></span>
            <span style="font-size: 11px; padding: 2px 7px; border-radius: 4px; background: #ffffff; border: 1px solid var(--border-subtle); color: #38bdf8; font-weight: 700;">
              ${lang === 'en' ? 'GDPW:' : '每片總晶粒數（GDPW）：'} ${N_good} / ${N_gross}
            </span>
          </div>
        </div>
      `;

      // 2.37.3：依 dieArea 與 300mm 晶圓按比例排出晶粒網格（晶圓半徑 170 px = 150 mm，邊緣排除 3 mm）
      const dies = [];
      const pxPerMm = 170 / 150;
      const pitch = Math.sqrt(dieArea) * pxPerMm;
      const dieSize = Math.max(2, pitch - 1);
      const rLimit = 147 * pxPerMm;
      const k = pxPerMm; // 圖樣區域以 mm 定義後換成 px
      const half = Math.ceil(rLimit / pitch) + 1;
      for (let j = -half; j < half; j++) {
        for (let i = -half; i < half; i++) {
          const x0 = i * pitch, y0 = j * pitch;
          const corners = [[x0, y0], [x0 + pitch, y0], [x0, y0 + pitch], [x0 + pitch, y0 + pitch]];
          if (!corners.every(([cx, cy]) => Math.hypot(cx, cy) <= rLimit)) continue;
          // 2.37.4：缺口周圍同樣留 3 mm 排除區，晶粒不得壓到缺口
          const notchKeepX = (6 + 3 * pxPerMm), notchKeepY = 170 - 9 - 3 * pxPerMm;
          if (x0 < notchKeepX && x0 + pitch > -notchKeepX && y0 + pitch > notchKeepY) continue;
          const x = x0 + pitch / 2, y = y0 + pitch / 2;
          const dist = Math.sqrt(x * x + y * y);
          let isDefect = false;
          if (activePattern === 'ring') {
            isDefect = dist >= 60 * k && dist <= 100 * k;
          } else if (activePattern === 'edge') {
            isDefect = dist >= 118 * k;
          } else if (activePattern === 'scratch') {
            isDefect = Math.abs(y - x * 0.75) < 16 * k && x >= -80 * k && x <= 90 * k;
          } else if (activePattern === 'cluster') {
            isDefect = Math.sqrt((x + 45 * k) ** 2 + (y - 40 * k) ** 2) < 46 * k;
          } else if (activePattern === 'random') {
            const hash = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453;
            const pseudoRand = hash - Math.floor(hash);
            isDefect = pseudoRand < (1 - yieldMurphy);
          }
          if (!isDefect && activePattern !== 'random') {
            const bgHash = Math.cos(i * 34.567 + j * 91.123) * 23421.123;
            const bgRand = bgHash - Math.floor(bgHash);
            if (bgRand < (defectDensity * 0.28)) isDefect = true;
          }
          dies.push({ x: x + 180, y: y + 180, isDefect });
        }
      }
      // 晶圓外形：缺口切入晶圓邊緣（不是外掛標記）
      const notchHalf = 6, notchDepth = 9;
      const notchY = 180 + Math.sqrt(170 * 170 - notchHalf * notchHalf);
      const waferPath = `M ${180 - notchHalf},${notchY.toFixed(2)} A 170 170 0 1 1 ${180 + notchHalf},${notchY.toFixed(2)} L 180,${(350 - notchDepth).toFixed(2)} Z`;

      // 英文第一行比手機直排的寬度還長，直排時多斷一行
      const dieNote = lang === 'en' ? `die ${dieArea} mm² · ${dies.length} whole dies drawn to scale` : `晶粒 ${dieArea} mm² · 按比例畫出 ${dies.length} 顆完整晶粒`;
      const caption = rows => rows.map((row, i) => `<text x="180" y="${368 + i * 16}" text-anchor="middle" fill="#64748b" font-size="13">${row}</text>`).join('');

      let patternName = '';
      let patternCause = '';
      let patternAction = '';
      if (activePattern === 'ring') {
        patternName = lang === 'zh' ? '環狀圖樣示例' : 'Ring-pattern example';
        patternCause = lang === 'zh' ? '可能與 CMP 分區壓力、研磨液分佈或光阻旋塗乾燥不均有關。' : 'Possible CMP zone-pressure or slurry variation; uneven resist spin coating/drying.';
        patternAction = lang === 'zh' ? '教學排查：依適用 SOP 檢視調節器切削深度與分區壓力。' : 'Teaching check: conditioner depth and zone pressure, following the applicable SOP.';
      } else if (activePattern === 'edge') {
        patternName = lang === 'zh' ? '邊緣圖樣示例' : 'Edge-pattern example';
        patternCause = lang === 'zh' ? '可能與 EBR 噴嘴偏移或電漿聚焦環磨耗有關。' : 'Possible EBR nozzle misalignment or plasma focus-ring wear.';
        patternAction = lang === 'zh' ? '教學排查：依適用 SOP 檢視聚焦環與 EBR 對位。' : 'Teaching check: focus ring and EBR alignment under the applicable SOP.';
      } else if (activePattern === 'scratch') {
        patternName = lang === 'zh' ? '刮痕圖樣示例' : 'Scratch-pattern example';
        patternCause = lang === 'zh' ? '可能與機械手接觸面微粒或 FOUP 導軌接觸有關。' : 'Possible handler-contact particles or FOUP guide contact.';
        patternAction = lang === 'zh' ? '教學排查：依適用 SOP 檢視搬送軌跡與接觸墊。' : 'Teaching check: transfer path and contact pads under the applicable SOP.';
      } else if (activePattern === 'cluster') {
        patternName = lang === 'zh' ? '群聚圖樣示例' : 'Cluster-pattern example';
        patternCause = lang === 'zh' ? '可能與腔體剝落微粒或噴嘴冷凝液滴有關。' : 'Possible chamber flaking or nozzle-condensate droplets.';
        patternAction = lang === 'zh' ? '教學排查：依適用 SOP 檢視乾式清機與濕式 PM 條件。' : 'Teaching check: dry-clean and wet-PM criteria under the applicable SOP.';
      } else if (activePattern === 'random') {
        patternName = lang === 'zh' ? '隨機圖樣示例' : 'Random-pattern example';
        patternCause = lang === 'zh' ? '可能與空氣微粒、微量不純物或微放電有關。' : 'Possible airborne particles, trace impurities or micro-arcing.';
        patternAction = lang === 'zh' ? '教學排查：依適用 SOP 檢視空氣與藥液過濾。' : 'Teaching check: air and chemical filtration under the applicable SOP.';
      }


      viewportHtml = `
        <!-- 手機直排：晶圓圖與良率算式跟著滑桿變，放在「=」之前；圖樣按鈕與說明卡接在下面 -->
        <svg viewBox="0 0 800 420" data-phone="40 38 400 ${lang === 'en' ? 397 : 381}; 450 316 316 66; =; 450 46 316 84; 450 132 316 88; 450 224 316 88" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${lang === 'en' ? "Five wafer-pattern examples with separate analytical yield models" : "五種晶圓圖樣示例與獨立解析良率模型"}">
          <!-- 左側：300mm 晶圓圖繪製區 -->
          <g transform="translate(60, 30)">
            <!-- 晶圓邊界圓形 (Notch 缺口位於下方) -->
            <path d="${waferPath}" fill="#c7d2dc" stroke="#475569" stroke-width="1.8" stroke-linejoin="round"/>
            <!-- 2.37.4：3 mm 邊緣排除線（虛線）；所有晶粒都在線內 -->
            <circle cx="180" cy="180" r="${rLimit.toFixed(2)}" fill="none" stroke="#9a3412" stroke-width="1.2" stroke-dasharray="4 3"/>
            ${lang === 'en' ? `<g class="wide-only">${caption(['300 mm wafer, notch at bottom · dashed line = 3 mm edge exclusion', dieNote])}</g><g class="phone-only">${caption(['300 mm wafer, notch at bottom ·', 'dashed line = 3 mm edge exclusion', dieNote])}</g>` : caption(['300 mm 晶圓，缺口朝下 · 虛線為 3 mm 邊緣排除', dieNote])}

            <!-- 動態晶粒陣列 (Die Grid) -->
            ${dies.map(d => `
              <rect x="${(d.x - dieSize / 2).toFixed(2)}" y="${(d.y - dieSize / 2).toFixed(2)}" width="${dieSize.toFixed(2)}" height="${dieSize.toFixed(2)}" rx="0.5"
                    fill="${d.isDefect ? '#dc2626' : '#99f6e4'}"
                    stroke="${d.isDefect ? '#7f1d1d' : '#0f766e'}" stroke-width="0.6"/>
            `).join('')}
          </g>

          <!-- 右側：缺陷特徵診斷與良率模型面板 -->
          <g transform="translate(436, 30)">
            <rect x="0" y="0" width="344" height="360" rx="8" fill="#0f172a" stroke="#334155" stroke-width="1.5"/>
            <text x="20" y="32" fill="#38bdf8" font-size="13" font-weight="750">${patternName}</text>

            <!-- 模式選擇按鈕 (5 大模式) -->
            <g transform="translate(18, 48)">
              <text x="0" y="14" fill="#94a3b8" font-size="13">${lang === 'en' ? "Select pattern:" : "切換圖樣類型："}</text>
              <g transform="translate(0, 24)">
                ${[
                  { id: 'ring', label: lang === 'en' ? 'RING' : '環狀', aria: lang === 'en' ? 'Ring defect pattern' : '環狀缺陷圖樣' },
                  { id: 'edge', label: lang === 'en' ? 'EDGE' : '邊緣', aria: lang === 'en' ? 'Edge defect pattern' : '邊緣缺陷圖樣' },
                  { id: 'scratch', label: lang === 'en' ? 'SCRATCH' : '刮痕', aria: lang === 'en' ? 'Scratch defect pattern' : '刮痕缺陷圖樣' },
                  { id: 'cluster', label: lang === 'en' ? 'CLUSTER' : '群聚', aria: lang === 'en' ? 'Cluster defect pattern' : '群聚缺陷圖樣' },
                  { id: 'random', label: lang === 'en' ? 'RANDOM' : '隨機', aria: lang === 'en' ? 'Random defect pattern' : '隨機缺陷圖樣' }
                ].map((p, idx) => [p, ...(lang === 'en' ? [[0, 46], [48, 50], [100, 70], [172, 66], [240, 68]][idx] : [idx * 62, 58])]).map(([p, x, w]) => `
                  <rect x="${x}" y="0" width="${w}" height="24" rx="3"
                        fill="${activePattern === p.id ? '#0284c7' : '#1e293b'}"
                        stroke="${activePattern === p.id ? '#38bdf8' : '#475569'}"
                        style="cursor: pointer;" data-pattern="${p.id}" role="button" tabindex="0" aria-pressed="${activePattern === p.id}" aria-label="${esc(p.aria)}"/>
                  <text x="${x + w / 2}" y="16" text-anchor="middle"
                        fill="${activePattern === p.id ? '#ffffff' : '#94a3b8'}"
                        font-size="13" font-weight="700" style="pointer-events: none;">${p.label}</text>
                `).join('')}
              </g>
            </g>

            <!-- 診斷說明卡片 -->
            <g transform="translate(18, 104)">
              <rect x="0" y="0" width="308" height="84" rx="4" fill="#1e293b" stroke="#f59e0b" stroke-width="1"/>
              <text x="12" y="20" fill="#fbbf24" font-size="13" font-weight="750">${lang === 'en' ? "Possible contributors:" : "可能原因（教學）："}</text>
              <foreignObject x="12" y="26" width="284" height="54">
                <div xmlns="http://www.w3.org/1999/xhtml" style="font-size: 13px; color: #cbd5e1; line-height: 1.35;">
                  ${patternCause}
                </div>
              </foreignObject>
            </g>

            <g transform="translate(18, 196)">
              <rect x="0" y="0" width="308" height="84" rx="4" fill="#1e293b" stroke="#10b981" stroke-width="1"/>
              <text x="12" y="20" fill="#34d399" font-size="13" font-weight="750">${lang === 'en' ? "Teaching checks (SOP):" : "教學排查（依 SOP）："}</text>
              <foreignObject x="12" y="26" width="284" height="54">
                <div xmlns="http://www.w3.org/1999/xhtml" style="font-size: 13px; color: #cbd5e1; line-height: 1.35;">
                  ${patternAction}
                </div>
              </foreignObject>
            </g>

            <!-- 數學良率模型即時公式標註 -->
            <g transform="translate(18, 288)">
              <rect x="0" y="0" width="308" height="62" rx="4" fill="#111827" stroke="#38bdf8" stroke-dasharray="3 2" stroke-width="1"/>
              <text x="12" y="18" fill="#38bdf8" font-size="13">${lang === 'en' ? 'MURPHY: Y = [(1 - exp(-λ))/λ]²' : 'Murphy 良率模型：Y = [(1 - exp(-λ))/λ]²'}</text>
              <text x="12" y="36" fill="#94a3b8" font-size="13">λ = (A · D₀)/100 = ${(lambda).toFixed(3)} · Poisson Y = ${poissonPct}%</text>
              <text x="12" y="54" fill="#cbd5e1" font-size="13">${lang === 'en' ? "Model loss metric:" : "模型損耗指標："} <tspan fill="#ef4444" font-weight="700">$${costLoss.toLocaleString()} USD</tspan></text>
            </g>
          </g>
        </svg>
      `;

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch16_murphy_yield}</div>
          <div class="eng-obj-metric-value" style="color: ${yieldMurphy >= 0.85 ? 'var(--semi-teal)' : (yieldMurphy >= 0.7 ? '#f59e0b' : '#ef4444')};">
            ${yieldPct}% <span style="font-size: 11.5px; color: #94a3b8; font-weight: normal;">${lang === 'en' ? `(Poisson: ${poissonPct}%)` : `（Poisson 模型：${poissonPct}%）`}</span>
          </div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Analytical Murphy model; not calculated from the colored die count." : "解析 Murphy 模型；不是由圖中紅色晶粒計數得到。"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch16_gdpw_label}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">${N_good} <span style="font-size: 12px; color: #64748b; font-weight: normal;">/ ${N_gross} ${lang === 'en' ? 'Dies' : '顆晶粒'}</span></div>
          <div class="eng-obj-metric-note">${lang === 'en' ? `Analytical estimate for a 300mm wafer (Gross Dies: ${N_gross})` : `300mm 晶圓解析估算（總晶粒數：${N_gross} 顆）`}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch16_die_cost}</div>
          <div class="eng-obj-metric-value" style="color: #0ea5e9;">$${dieCost} USD</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Fixed teaching wafer-cost assumption" : "固定教學晶圓成本假設"} $12,000 / ${lang === 'en' ? "Model loss metric:" : "模型損耗指標："} $${costLoss.toLocaleString()}</div>
        </div>
      `;

      footerNote = t.ch16_wafermap_desc;
    } else if (activeTab === 'fib') {
      viewportHtml = svgOpen('ch16Fib', 472, l('雙束 FIB 製備教學示意，非按比例', 'Dual-beam FIB preparation teaching schematic, not to scale'), 764, narrow => drawFib(l, narrow));

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch16_metric_lamella}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">&lt; 25 nm</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "200kV is an illustrative value; transmission conditions are uncalibrated." : "200kV 為教學例值；透射條件未校準。"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Positioning precision example" : "定位精度例值"}</div>
          <div class="eng-obj-metric-value">± 5 nm</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Unverified precision example, not guaranteed defect targeting." : "未核實精度示例，不保證命中特定缺陷。"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Preparation-time example" : "製備時間例值"}</div>
          <div class="eng-obj-metric-value">${lang === 'en' ? "&lt; 1.5 hours" : "&lt; 1.5 小時"}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "In-situ lift-out example; preparation time is not a guaranteed cycle time." : "原位提取示例；製備時間不是保證週期。"}</div>
        </div>
      `;

      footerNote = t.ch16_fib_desc;
    } else if (activeTab === 'tem') {
      viewportHtml = svgOpen('ch16Tem', 468, l('HR-TEM 晶格與針孔教學示意；機制未確認', 'HR-TEM lattice and pinhole teaching schematic; mechanism unconfirmed'), 450, narrow => drawTem(l, narrow));

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch16_metric_tem_res}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-teal);">${lang === 'en' ? "&lt; 0.05 nm (sub-angstrom)" : "&lt; 0.05 nm (次埃級)"}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Cs-corrected TEM example; performance is unverified." : "球差校正 TEM 示例；性能未核實。"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Acceleration-voltage example" : "加速電壓例值"}</div>
          <div class="eng-obj-metric-value">200 ~ 300 kV</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Voltage alone does not establish the achieved image resolution." : "單憑電壓不能確定實際成像解析度。"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Possible mechanism example" : "可能機制示例"}</div>
          <div class="eng-obj-metric-value" style="color: #ef4444;">${lang === 'en' ? "TDDB example — unconfirmed" : "TDDB 示例—未確認"}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "The schematic cannot establish TDDB or excessive local field; independent evidence is required." : "示意圖不能證實 TDDB 或局部電場過高，仍需獨立證據。"}</div>
        </div>
      `;

      footerNote = t.ch16_tem_desc;
    }

    renderEngineeringCard(container, `
      <section class="eng-obj-card" aria-labelledby="engObjCh16Title">
        <header class="eng-obj-header">
          <div class="eng-obj-badge-row">
            <span class="eng-obj-badge">${t.badge_prefix} · CH 16</span>
            <span class="eng-obj-status">${t.live_sim}</span>
          </div>
          <h2 class="eng-obj-title" id="engObjCh16Title">${t.ch16_title}</h2>
          <p class="eng-obj-subtitle">${t.ch16_sub}</p>
        </header>

        <div class="eng-obj-controls">
          <div class="eng-obj-tab-group" role="group" aria-label="${lang === 'en' ? 'Engineering views' : '工程圖視圖'}">
            <button type="button" class="eng-obj-tab ${activeTab === 'wafermap' ? 'is-active' : ''}" data-tab="wafermap" aria-pressed="${activeTab === 'wafermap'}">${t.ch16_tab_wafermap}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'fib' ? 'is-active' : ''}" data-tab="fib" aria-pressed="${activeTab === 'fib'}">${t.ch16_tab_fib}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'tem' ? 'is-active' : ''}" data-tab="tem" aria-pressed="${activeTab === 'tem'}">${t.ch16_tab_tem}</button>
          </div>
          ${controlsHtml}
        </div>

        <div class="eng-obj-viewport">
          ${viewportHtml}
        </div>

        <div class="eng-obj-dashboard">
          ${dashboardHtml}
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Yield, EFA & PFA Clauses' : '良率模型與 EFA/PFA 分析條例'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: var(--semi-teal);">${lang === 'en' ? 'Neg-Binomial · LIT/OBIRCH · STEM' : 'Neg-Binomial · LIT/OBIRCH · STEM'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'Negative Binomial yield, 3D Lock-in Thermography/OBIRCH & PFIB + STEM/EELS' : '負二項式群聚良率模型、3D 鎖相熱成像/OBIRCH 定位與 Xe⁺ PFIB + STEM/EELS'}</div>
          </div>
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Negative Binomial & 3D LIT Phase Law' : '負二項良率與 3D 鎖相熱成像律（物理定律）'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #0284c7;">${lang === 'en' ? 'Y_NB = (1+A·D0/α)^(-α) · Δφ = z√(πf/α_th)' : 'Y_NB = (1+A·D0/α)^(-α) · Δφ = z√(πf/α_th)'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'Clustered yield model, 1/x³ critical area & 3D LIT z-depth law' : '叢集缺陷良率模型、1/x³ 關鍵面積致死率與 3D LIT 非破壞性深度定位'}</div>
          </div>
                  <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Failure Diagnostics & OCAP' : '現場異常診斷與防呆（異常與 OCAP）'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #d97706;">${lang === 'en' ? 'Ring/Bullseye · Slot ANOVA · LIT/OBIRCH' : '環狀／靶心指紋 · 槽位變異數分析 · 鎖相熱定位（LIT/OBIRCH）'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'Decodes wafer-map signatures, single-chamber ANOVA & non-destructive LIT/EMMI' : 'AI 解碼晶圓圖空間指紋、單腔體 ANOVA 抓出隱藏異常並堅持非破壞性熱定位優先'}</div>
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
        activeTab = btn.getAttribute('data-tab');
        update();
      });
    });

    container.querySelectorAll('[data-pattern]').forEach(btn => {
      const selectPattern = () => {
        const restoreFocus = btn === btn.ownerDocument.activeElement;
        activePattern = btn.getAttribute('data-pattern');
        update();
        if (restoreFocus) container.querySelector(`[data-pattern="${activePattern}"]`)?.focus();
      };
      bindEngineeringEvent(btn, 'click', selectPattern);
      bindEngineeringEvent(btn, 'keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          selectPattern();
        }
      });
    });

    const areaSlider = container.querySelector('#ch16AreaSlider');
    if (areaSlider) {
      bindEngineeringEvent(areaSlider, 'input', (e) => {
        dieArea = parseInt(e.target.value, 10);
        update();
      });
    }

    const defectSlider = container.querySelector('#ch16DefectSlider');
    if (defectSlider) {
      bindEngineeringEvent(defectSlider, 'input', (e) => {
        defectDensity = parseFloat(e.target.value);
        update();
      });
    }
  }

  update();
}

/**
 * ══════════════════════════════════════════════════════════════════════════════
 * 15. Ch 17 統計製程控制 (SPC)、Cpk 常態分佈與 R2R 閉環模型 (Process Control)
 * ══════════════════════════════════════════════════════════════════════════════
 */
export { renderYieldFailureAnalysisObject as render };
