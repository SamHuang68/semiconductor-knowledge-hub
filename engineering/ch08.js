import { renderEngineeringCard, bindEngineeringEvent, registerEngineeringCleanup, disposeEngineeringObject } from '../engineering-object-controls.js';
import { PRESTON_KP, prestonRemovalRate, relativeVelocity } from '../data/curve-plotter.js';
import { esc, svgTextLines, TEXTS } from './shared.js';
import { INK, SLATE, TEAL, WARM, BLUE, box, shape, dot, line, go, rng } from '../pictorials/scenes.js';

const RISK = '#9a3412', GREY = '#334155', GOOD = '#115e59';
// 標籤：s 內的換行各成一行
const label = (x, y, s, color = INK, anchor = 'start', bold = false, gap = 17, size = 13) => `<text text-anchor="${anchor}" fill="${color}" font-size="${size}"${bold ? ' font-weight="700"' : ''}>${svgTextLines(s, x, y, gap)}</text>`;
// 引線：細線，末端的小圓點落在所指的東西上
const leader = (x1, y1, x2, y2) => line(`M${x1} ${y1}L${x2} ${y2}`, SLATE, 1) + dot([SLATE, ''], x2, y2, 2.4);
// 極座標（度，順時針）與沿圓周的順時針箭頭
const at = (r, deg) => [r * Math.cos(deg * Math.PI / 180), r * Math.sin(deg * Math.PI / 180)].map(v => +v.toFixed(1));
const spin = (r, from, to, color, sw = 2.4) => {
  const [x, y] = at(r, to), [a, b] = at(r, to - 540 / r);
  return line(`M${at(r, from)}A${r} ${r} 0 0 1 ${at(r, to - 300 / r)}`, color, sw) + go(a, b, x, y, color, sw);
};
// 研磨墊本體與裡面的氣孔（互不重疊，避開 clear 列出的箭頭位置）
const PAD = ['#e8e4dc', '#6b6257'];
const pores = (x, y, w, h, n, clear = []) => {
  const r = rng(12), spots = [];
  for (let i = 0; i < 2000 && spots.length < n; i++) {
    const p = [Math.round(x + r() * w), Math.round(y + r() * h)];
    if (clear.every(c => Math.abs(c - p[0]) > 14) && spots.every(q => Math.hypot(q[0] - p[0], (q[1] - p[1]) * 1.4) > 21)) spots.push(p);
  }
  return spots.map(([a, b], i) => `<ellipse cx="${a}" cy="${b}" rx="${4 + i % 3 * 1.4}" ry="${3 + i % 2}" fill="#ffffff" stroke="#a39a8c" stroke-width="0.9"/>`).join('');
};

export function renderCMPObject(container, lang = 'zh') {
  const t = TEXTS[lang] || TEXTS.zh;
  let activeTab = 'kinematics'; // 'kinematics' | 'micro' | 'defects'
  let pressure = 3.0; // psi (1.0 ~ 5.0)
  let speed = 90;     // RPM (40 ~ 120)

  function update() {
    let controlsHtml = '';
    let viewportHtml = '';
    let dashboardHtml = '';
    let footerNote = '';
    // 與本章速算器共用 Preston 算式（教學估算）
    const velocity = relativeVelocity(speed); // m/s
    const mrr = Math.round(prestonRemovalRate({ kp: PRESTON_KP, pressure, velocity }) / 10); // Å → nm

    if (activeTab === 'kinematics') {
      controlsHtml = `
        <div class="eng-obj-slider-panel">
          <div class="eng-obj-slider-item">
            <label for="ch08Pressure">${t.physics_slider_p}</label>
            <input type="range" class="eng-obj-range-input" id="ch08Pressure" min="1.0" max="6.0" step="0.2" value="${pressure}">
            <span class="eng-obj-slider-val">${pressure.toFixed(1)} psi</span>
          </div>
          <div class="eng-obj-slider-item">
            <label for="ch08Speed">${t.physics_slider_v}</label>
            <input type="range" class="eng-obj-range-input" id="ch08Speed" min="40" max="150" step="5" value="${speed}">
            <span class="eng-obj-slider-val">${speed} RPM</span>
          </div>
          <div style="font-size: 11.5px; color: #f59e0b; margin-left: auto;">
            ${lang === 'en' ? 'Preston MRR' : 'Preston 移除率（MRR）'} = <strong style="color: #38bdf8;">${mrr} nm/min</strong>
          </div>
        </div>
      `;
      // 比例：研磨墊 760 mm 畫成半徑 190，晶圓 300 mm 就是半徑 75；研磨頭中心離研磨墊中心 0.2 m（V 的教學假設）就是 100
      const padR = 190, waferR = 75, [headX, headY] = at(100, -28);
      const turn = `animation-duration: ${(12 * 90 / speed).toFixed(1)}s`; // 同向等速，轉速越高轉得越快
      const sweep = speed * 0.29, sweepW = (2.4 + (speed - 40) / 80).toFixed(1); // 大盤箭頭的弧長與轉速成正比，最長也不碰到修整盤
      const press = (pressure - 1) / 5;
      const film = (r, from, to) => `${at(r, from)}A${r} ${r} 0 0 1 ${at(r, to)}`;

      // narrow：手機直排用的 400 寬版。大盤一樣大，只把滴注臂截短、右側說明移到大盤上下方
      const platen = (narrow = false) => `
          <g transform="translate(${narrow ? '200, 253' : '308, 232'})">
            <!-- 1. 旋轉研磨大盤 (Polishing Pad, 直徑 760mm)：同心溝槽與徑向溝槽隨大盤轉動 -->
            <circle cx="0" cy="0" r="${padR}" fill="${PAD[0]}" stroke="${PAD[1]}" stroke-width="2"/>
            <g class="anim-rotate-pad" style="${turn}">
              ${[40, 65, 90, 115, 140, 165].map(r => `<circle cx="0" cy="0" r="${r}" fill="none" stroke="#c4bcae" stroke-width="1.2"/>`).join('')}
              ${[0, 45, 90, 135, 180, 225, 270, 315].map(a => line(`M${at(18, a)}L${at(padR - 4, a)}`, '#b3a999', a ? 1.3 : 2.6)).join('')}
            </g>

            <!-- 研磨液：滴下後被轉動的研磨墊帶進晶圓底下 -->
            <path d="M${film(152, -140, 20)}L${at(44, 20)}A44 44 0 0 0 ${at(44, -140)}A54 54 0 0 1 ${at(152, -140)}Z" fill="#cfeefa" fill-opacity="0.85"/>
            ${[[124, -128], [84, -122], [106, -108], [62, -96], [134, -100], [92, -84], [140, -76], [66, -66], [44, 4], [138, 12]].map(([r, a]) => dot([BLUE, ''], ...at(r, a), 2.2)).join('')}

            <!-- 4. 鑽石修整器 (Diamond Conditioner Disk) -->
            <g transform="translate(${at(126, 142)})">
              <circle cx="0" cy="0" r="48" fill="#e2e8f0" stroke="${SLATE}" stroke-width="1.8"/>
              ${Array.from({ length: 24 }, (_, i) => at(42, i * 15)).map(([x, y]) => shape(['#ffffff', SLATE], `M${x} ${y - 3}l2.8 3l-2.8 3l-2.8 -3Z`, 1)).join('')}
              ${label(0, lang === 'en' ? -11 : 5, lang === 'en' ? 'Diamond\nconditioner\ndisk' : '鑽石修整盤', INK, 'middle', true, 15, lang === 'en' ? 12.8 : 13)}
            </g>

            <!-- 2. 晶圓研磨頭 (Carrier Head, 倒扣 300mm 晶圓)：同心氣囊分區加壓，顏色越深壓力越大 -->
            <g transform="translate(${headX}, ${headY})">
              <circle cx="0" cy="0" r="${waferR + 8}" fill="#cbd5e1" stroke="${SLATE}" stroke-width="1.8"/>
              <circle cx="0" cy="0" r="${waferR}" fill="#ffffff" stroke="${SLATE}" stroke-width="1.4"/>
              <circle cx="0" cy="0" r="${waferR}" fill="${BLUE}" fill-opacity="${(0.08 + press * 0.34).toFixed(2)}"/>
              <g class="anim-rotate-head" style="${turn}">
                ${[58, 40, 21].map(r => `<circle cx="0" cy="0" r="${r}" fill="none" stroke="${BLUE}" stroke-width="1.5"/>`).join('')}
                ${[0, 90, 180, 270].map(a => dot(['#ffffff', BLUE], ...at(66.5, a), 3.6, 1.4)).join('')}
                <circle cx="0" cy="0" r="6" fill="${BLUE}"/>
              </g>
              ${spin(49, 190, 330, BLUE, 2.6)}
            </g>
            ${spin(178, 78 - sweep, 78 + sweep, TEAL, sweepW)}

            <!-- 3. 研磨液滴注臂 (Slurry Delivery Arm) -->
            <g transform="translate(-128, -118)">
              ${shape('steel', `M${narrow ? '-70 -17.3' : '-150 -36'}L34 7A9 9 0 0 1 30 25L${narrow ? '-70 0' : '-150 -20'}Z`, 1.5)}
              ${dot('water', 30, 16, 6, 1.5)}
            </g>
          </g>
          ${label(narrow ? 6 : 10, narrow ? 16 : 24, t.ch08_slurry_arm, INK)}
          ${narrow ? leader(22, 24, 22, 125) : leader(56, 32, 56, 84)}
          ${label(narrow ? 394 : 118, narrow ? 460 : 446, t.ch08_pad_label.replace('{rpm}', speed), INK, narrow ? 'end' : 'start')}
          ${label(narrow ? 6 : 82, narrow ? 434 : 394, lang === 'en' ? 'Deglaze /\nroughen' : '去除釉質 /\n粗糙化', GREY, narrow ? 'start' : 'end')}
          ${narrow ? leader(34, 419, 70, 361) : leader(88, 384, 178, 338)}

          <!-- 研磨頭與晶圓的說明 -->
          ${narrow ? label(372, 54, t.ch08_head_label, INK, 'end', true) : label(556, 132, t.ch08_head_label.replace(' (', '\n('), INK, 'start', true)}
          ${narrow ? leader(300, 60, 290, 126) : leader(550, 140, 472, 160)}
          ${label(narrow ? 394 : 556, narrow ? 35 : 196, lang === 'en' ? `300mm wafer${narrow ? ' ' : '\n'}(down-force P: ${pressure.toFixed(1)} psi)` : `300mm 晶圓${narrow ? ' ' : '\n'}(下向壓 P: ${pressure.toFixed(1)} psi)`, GREY, narrow ? 'end' : 'start')}
          ${narrow ? leader(387, 41, 341, 163) : leader(550, 204, 468, 192)}

          <!-- 速度與 Preston 標註 -->
          ${line(narrow ? 'M6 471H394' : 'M556 262H786', '#cbd5e1', 1.2)}
          ${label(narrow ? 6 : 556, narrow ? 493 : 296, lang === 'en' ? 'Preston equation' : 'Preston 方程', RISK, 'start', true, 17, 14)}
          ${label(narrow ? 133 : 556, narrow ? 493 : 322, 'MRR = Kp · P · V', INK, 'start', true)}
          ${label(narrow ? 394 : 556, narrow ? 494 : 350, `≈ ${mrr} nm/min`, BLUE, narrow ? 'end' : 'start', true, 17, 18)}`;

      viewportHtml = `
        <svg viewBox="0 0 800 452" xmlns="http://www.w3.org/2000/svg" data-phone="0 2 400 500" role="img" aria-label="${lang === 'en' ? 'CMP Tool Kinematics' : 'CMP 化學機械研磨運動學'}">
          <g class="wide-only">${platen()}</g><g class="phone-only" data-piece="0">${platen(true)}</g>
        </svg>
      `;

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch08_mrr_label}</div>
          <div class="eng-obj-metric-value">${mrr} nm/min</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? `Material removal rate (teaching value Kp = ${PRESTON_KP} Å/(min·psi·m/s))` : `材料移除速率（教學值 Kp = ${PRESTON_KP} Å/(min·psi·m/s)）`}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Contact pressure P (down-force)" : "接觸壓力 P (Down-Force)"}</div>
          <div class="eng-obj-metric-value">${pressure.toFixed(1)} psi</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Multi-zone air bladders control wafer flatness" : "多區氣囊分區調控晶圓平坦度"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Relative polishing speed V (platen speed)" : "相對研磨轉速 V (Platen Speed)"}</div>
          <div class="eng-obj-metric-value">${speed} RPM ≈ ${velocity.toFixed(2)} m/s</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Same-direction rotation keeps relative speed uniform across the wafer" : "同向旋轉確保全晶圓相對速度均勻"}</div>
        </div>
      `;

      footerNote = t.ch08_preston_note;
    } else if (activeTab === 'micro') {
      // 高點的銅面 y=196、低處 y=262。微峰間距 32：在高點上隔著磨粒頂到表面，經過低處時墊子只下彎一點，碰不到低處
      const high = 196, low = 262, width = 134;
      const crumb = (x, y, turn) => `<g transform="translate(${x}, ${y}) rotate(${turn})">${shape(['#bbf7d0', '#15803d'], 'M-6 2.5l2 -5h7l3 5Z', 1.1)}</g>`;
      // narrow：手機直排用的 400 寬版，只取一個高點和它兩側的低處
      const contact = (narrow = false) => {
        const L = narrow ? 2 : 20, R = narrow ? 398 : 650, highs = narrow ? [133] : [188, 508], lows = narrow ? [61, 339] : [98, 415];
        const spans = narrow ? [[-53, 133], [267, 453]] : [[20, 188], [322, 508]]; // 墊子跨過低處的範圍
        const debris = highs[0] + 158; // 高點右側的低處，碎屑往這裡帶走
        const padY = x => {
          const over = spans.find(([from, to]) => x > from && x < to);
          return 168 + (over ? 24 * Math.sin(Math.PI * (x - over[0]) / (over[1] - over[0])) : 0) + 15 * (0.5 - 0.5 * Math.cos(2 * Math.PI * (x - highs[0] - 2) / 32)) ** 1.6;
        };
        const contour = Array.from({ length: (R - L) / 3 + 1 }, (_, i) => L + i * 3).map(x => `L${x} ${padY(x).toFixed(1)}`).join('');
        const film = narrow ? `M2 ${low}H121L123 ${low - 7}H2ZM279 ${low}H398V${low - 7}H277Z` : `M20 ${low}H176L178 ${low - 7}H20ZM334 ${low}H496L494 ${low - 7}H332Z`;
        const loose = narrow ? [[28, 226], [96, 216], [70, 240], [384, 216]] : [[46, 232], [112, 240], [150, 222], [352, 212], [470, 216]];
        return `
          <!-- 研磨液填滿研磨墊與晶圓之間 -->
          ${box(['#cfeefa', ''], L, 120, R - L, low - 120)}

          <!-- 銅與底下的介電層：低處正下方是銅導線的溝槽 -->
          ${shape('cu', narrow ? `M2 ${low}H121L133 ${high}H267L279 ${low}H398V390H2Z` : `M20 ${low}H176L188 ${high}H322L334 ${low}H496L508 ${high}H650V390H20Z`, 1.8)}
          ${shape('ox', narrow ? 'M2 400V382H107V338H293V382H398V400Z' : 'M20 400V338H34V382H162V338H348V382H482V338H650V400Z', 1.4)}

          <!-- 表面水合鈍化層：低處完好；高點的膜被刮斷，露出底下的銅 -->
          ${shape(['#bbf7d0', '#15803d'], film, 1.3)}
          ${highs.flatMap(x => [[x + 1, 10], [x + 27, 15], [x + 60, 13], [x + 92, 14], [x + 122, 11]]).map(([x, w]) => shape(['#bbf7d0', '#15803d'], `M${x} ${high}l2 -5h${w - 5}l3 5Z`, 1.1)).join('')}

          <!-- 旋轉聚氨酯研磨墊 (Pad Asperities 微孔微突起)：正往右滑動 -->
          ${shape(PAD, `M${L} 20${contour}V20Z`, 1.8)}
          ${narrow ? pores(14, 78, 372, 70, 24, [167, 233]) : pores(34, 72, 600, 76, 40, highs.flatMap(x => [x + 34, x + 100]))}
          ${narrow ? label(200, 44, lang === 'en' ? "Polyurethane polishing pad asperities\npress down for abrasion" : "聚氨酯研磨墊粗糙微峰\n(Pad Asperities 下壓磨削)", INK, 'middle', true) : label(335, 48, lang === 'en' ? "Polyurethane polishing pad asperities press down for abrasion" : "聚氨酯研磨墊粗糙微峰 (Pad Asperities 下壓磨削)", INK, 'middle', true)}
          ${narrow ? go(150, 9, 250, 9, TEAL, 3) : go(666, 60, 744, 60, TEAL, 3)}

          <!-- 研磨液奈米磨粒 (CeO2 / SiO2 Abrasive Particles)：夾在微峰與高點之間的才磨得到；只有接觸點受力 -->
          ${highs.flatMap(x => [18, 50, 82, 114].map(d => x + d)).map(x => dot(['#bae6fd', BLUE], x, 189.6, 6, 1.6)).join('')}
          ${loose.map(([x, y]) => dot(['#bae6fd', BLUE], x, y, 6, 1.6)).join('')}
          ${highs.flatMap(x => [34, 100].map(d => go(x + d, 88, x + d, 152, SLATE, 2.6))).join('')}

          <!-- 刮下的碎屑隨研磨液帶走 -->
          ${[[debris, 238, 20], [debris + 32, 230, -24], [debris + 58, 236, 12]].map(p => crumb(...p)).join('')}
          ${narrow ? go(364, 236, 394, 236, '#0e7490', 2) : go(420, 234, 456, 234, '#0e7490', 2)}
          ${narrow ? dot(['#bae6fd', BLUE], lang === 'en' ? 96 : 108, 420, 6, 1.6) + label(lang === 'en' ? 110 : 122, 425, lang === 'en' ? "Nano-abrasives (SiO₂ / CeO₂)" : "奈米磨粒 (SiO₂ / CeO₂)", BLUE, 'start', true)
          : label(664, 176, lang === 'en' ? "Nano-abrasives\n(SiO₂ / CeO₂)" : "奈米磨粒\n(SiO₂ / CeO₂)", BLUE, 'start', true) + leader(660, 180, 622, 189.6)}

          ${label(highs[0] + width / 2, lang === 'en' ? 222 : 232, lang === 'en' ? "High spots\nunder pressure:\nmechanical\noxide removal" : "高點受壓：\n機械磨除氧化層", INK, 'middle', true)}
          ${lows.map(x => label(x, 300, lang === 'en' ? (narrow ? "Low areas:\nno pressure;\npassivation\nprotection" : "Low areas: no pressure;\npassivation protection") : "低處不承受壓力：\n鈍化保護", INK, 'middle', true)).join('')}`;
      };

      viewportHtml = `
        <svg viewBox="0 0 800 412" xmlns="http://www.w3.org/2000/svg" data-phone="0 0 400 434" role="img" aria-label="${lang === 'en' ? 'CMP Chemical Mechanical Mechanism' : 'CMP 化學機械協同作用機制'}">
          <g class="wide-only">${contact()}</g><g class="phone-only" data-piece="0">${contact(true)}</g>
        </svg>
      `;

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Chemical action" : "化學作用 (Chemical)"}</div>
          <div class="eng-obj-metric-value" style="font-size: 15px;">${lang === 'en' ? "Oxidation, passivation and softening" : "氧化鈍化軟化"}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Forms a porous hydrated CuO/Cu(OH)₂ film" : "生成疏鬆 CuO/Cu(OH)₂ 水合膜"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Mechanical action" : "機械作用 (Mechanical)"}</div>
          <div class="eng-obj-metric-value" style="font-size: 15px;">${lang === 'en' ? "Selective removal of high spots" : "高點選擇性磨除"}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Nano-abrasives rub away raised asperities" : "奈米磨粒擦碰刮除微峰凸起"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Global planarization capability" : "全域平坦化能力"}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-teal);">${lang === 'en' ? 'Planarization' : '全域平坦化'} &gt; 95%</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Sole focus safeguard for lithography depth of focus (DOF)" : "微影焦深 (DOF) 唯一定焦保障技術"}</div>
        </div>
      `;

      footerNote = t.ch08_micro_desc;
    } else {
      // Defects & Dummy Fill
      const top = 166, dish = 30; // 原本的平面與寬銅線中央的碟化深度（示意）
      // 右側上下兩格：同一塊版圖，填補前後；左半是密集銅線，右半原本沒有圖形
      const dense = y => [0, 1, 2, 3, 4, 5].map(i => box('cu', 436 + i * 27, y, 14, 62, 0, 1.4)).join('');
      const dummies = y => [0, 1, 2, 3, 4, 5].map(i => `<rect x="${612 + i * 27}" y="${y}" width="14" height="62" fill="#fbe3d0" stroke="${WARM}" stroke-width="1.3" stroke-dasharray="4 2.5"/>`).join('');

      viewportHtml = `
        <svg viewBox="0 0 800 402" xmlns="http://www.w3.org/2000/svg" data-phone="8 10 384 392; 408 10 384 392" role="img" aria-label="${lang === 'en' ? 'CMP Defects' : 'CMP 研磨異常缺陷'}">
          <!-- 1. 碟化 (Dishing)：有彈性的研磨墊壓進較軟的寬銅線，中央被磨得最多 -->
          ${label(200, 28, lang === 'en' ? "Wide-line dishing" : "寬導線碟化 (Dishing)", RISK, 'middle', true)}
          ${shape('ox', `M20 ${top}H104V300H296V${top}H380V344H20Z`, 1.6)}
          ${shape('cu', `M104 ${top}Q200 ${top + dish * 2} 296 ${top}V300H104Z`, 1.8)}
          ${shape(PAD, `M20 84H380V${top}H296Q200 ${top + dish * 2} 104 ${top}H20Z`, 1.8)}
          ${pores(34, 96, 332, 58, 24)}
          ${[80, 200, 320].map(x => go(x, 52, x, 82, SLATE, 2.6)).join('')}
          ${line(`M104 ${top}H296`, INK, 1.4, '5 4')}
          ${go(200, top, 200, top + dish, WARM, 2.2)}
          ${label(200, 374, lang === 'en' ? "Elastic pad bends down,\ndepressing the center" : "研磨墊彈性下彎造成中央凹陷", RISK, 'middle', true)}

          <!-- 2. 假圖形填補 (Dummy Metal Fill)：填補前密集區磨得較低，空曠區補上假圖形後表面一樣高 -->
          ${label(600, 28, lang === 'en' ? "Dummy metal fill" : "假圖形填補 (Dummy Metal Fill)", GOOD, 'middle', true)}
          ${shape('ox', 'M420 86H586C602 86 606 66 622 66H780V166H420Z', 1.6)}
          ${dense(86)}
          ${line('M420 66H616', INK, 1.4, '5 4')}
          ${go(508, 67, 508, 85, WARM, 2)}
          ${go(600, 178, 600, 216, TEAL, 3)}
          ${box('ox', 420, 232, 360, 112, 0, 1.6)}
          ${dense(232)}${dummies(232)}
          ${line('M420 232H780', TEAL, 2.6)}
          ${label(600, 374, lang === 'en' ? "Dummy fill balances pattern density\nSchematic; not a flatness guarantee" : "虛設填補平衡圖形密度 · 示意非平坦度保證", GOOD, 'middle', true)}
        </svg>
      `;

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Illustrative pattern density" : "圖形密度教學示例 (Pattern Density)"}</div>
          <div class="eng-obj-metric-value">35% ~ 50%</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Example only; apply the qualified process design rules." : "僅為示例；實際限制應依已驗證製程的設計規則。"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Maximum allowed dishing depth" : "最大允許碟化深度 (Dishing Spec)"}</div>
          <div class="eng-obj-metric-value">&lt; 15 nm</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Avoids poor upper-layer lithography focus and impedance variation" : "避免上層微影對焦不良與阻抗波動"}</div>
        </div>
      `;

      footerNote = t.ch08_defects_desc;
    }

    renderEngineeringCard(container, `
      <section class="eng-obj-card" aria-labelledby="engObjCh08Title">
        <header class="eng-obj-header">
          <div class="eng-obj-badge-row">
            <span class="eng-obj-badge">${t.badge_prefix} · CH 08</span>
            <span class="eng-obj-status">${t.live_sim}</span>
          </div>
          <h2 class="eng-obj-title" id="engObjCh08Title">${t.ch08_title}</h2>
          <p class="eng-obj-subtitle">${t.ch08_sub}</p>
        </header>

        <div class="eng-obj-controls">
          <div class="eng-obj-tab-group" role="group" aria-label="${lang === 'en' ? 'Engineering views' : '工程圖視圖'}">
            <button type="button" class="eng-obj-tab ${activeTab === 'kinematics' ? 'is-active' : ''}" data-tab="kinematics" aria-pressed="${activeTab === 'kinematics'}">${t.ch08_tab_kinematics}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'micro' ? 'is-active' : ''}" data-tab="micro" aria-pressed="${activeTab === 'micro'}">${t.ch08_tab_micro}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'defects' ? 'is-active' : ''}" data-tab="defects" aria-pressed="${activeTab === 'defects'}">${t.ch08_tab_defects}</button>
          </div>
          ${controlsHtml}
        </div>

        <div class="eng-obj-viewport">
          ${viewportHtml}
        </div>

        <div class="eng-obj-dashboard">
          ${dashboardHtml}
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'FEOL/BEOL & 3D Hybrid Bond CMP' : '全域與 3D 混合鍵合 CMP 條例'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: var(--semi-teal);">${lang === 'en' ? 'STI · RMG · 3-Step Cu · 3D Recess' : 'STI · RMG · 3-Step Cu · 3D Recess'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'STI ceria, RMG gate, 3-step Cu CMP & 3D SoIC 1–3nm Cu dishing control' : 'STI 氧化鈰、RMG 定高、雙鑲嵌銅三步研磨與 3D SoIC 1–3nm 銅碟化精控'}</div>
          </div>
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Preston & Hybrid Bond Thermal Law' : 'Preston 與混合鍵合熱膨脹律（物理定律）'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #0284c7;">${lang === 'en' ? 'MRR = Kp·P·V · Δh_Cu = Δα·H·ΔT' : 'MRR = Kp·P·V · Δh_Cu = Δα·H·ΔT'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'Preston pattern-density pressure & 1–3 nm Cu thermal bridging' : 'Preston 局部有效壓力與 3D 混合鍵合 1–3 nm 銅凹陷熱膨脹橋接'}</div>
          </div>
                  <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Failure Diagnostics & OCAP' : '現場異常診斷與防呆（異常與 OCAP）'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #d97706;">${lang === 'en' ? 'Cu dishing · Scratches · Recess (example: 1.5 nm)' : '銅碟化 · 刮痕 · 凹陷（示意：1.5 nm）'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'For dishing, review pattern density; for scratches, slurry particle control; for hybrid-bond recess, CMP endpoint control. Qualify actions for each process.' : '碟化應檢查圖形密度，刮痕應檢查研磨液粒子控制，混合鍵合凹陷應檢查 CMP 終點控制；改善措施須依各製程驗證。'}</div>
          </div>
        </div>

        <footer class="eng-obj-footer-note">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
          <div>${footerNote}</div>
        </footer>
      </section>
    `, t);

    // 綁定事件
    container.querySelectorAll('[data-tab]').forEach(btn => {
      bindEngineeringEvent(btn, 'click', () => {
        activeTab = btn.getAttribute('data-tab');
        update();
      });
    });

    const pSlider = container.querySelector('#ch08Pressure');
    if (pSlider) {
      bindEngineeringEvent(pSlider, 'input', (e) => {
        pressure = parseFloat(e.target.value);
        update();
      });
    }
    const sSlider = container.querySelector('#ch08Speed');
    if (sSlider) {
      bindEngineeringEvent(sSlider, 'input', (e) => {
        speed = parseInt(e.target.value, 10);
        update();
      });
    }
  }

  update();
}

/**
 * ══════════════════════════════════════════════════════════════════════════════
 * 7. Ch 10 金屬化雙鑲嵌與電遷移模型 (BEOL Dual Damascene & EM)
 * ══════════════════════════════════════════════════════════════════════════════
 */
export { renderCMPObject as render };
