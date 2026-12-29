import { renderEngineeringCard, bindEngineeringEvent, registerEngineeringCleanup, disposeEngineeringObject } from '../engineering-object-controls.js';
import { implantProfile } from '../data/curve-plotter.js';
import { esc, svgTextLines, TEXTS } from './shared.js';
import { INK, SLATE, TEAL, WARM, BLUE, VIOLET, box, shape, dot, line, go, rng } from '../pictorials/scenes.js';

const RISK = '#9a3412', GREY = '#334155', GOOD = '#115e59';
// 標籤：s 內的換行各成一行
const label = (x, y, s, color = INK, anchor = 'start', bold = false, gap = 17) => `<text text-anchor="${anchor}" fill="${color}" font-size="13"${bold ? ' font-weight="700"' : ''}>${svgTextLines(s, x, y, gap)}</text>`;
// 引線：細線，末端的小圓點落在所指的東西上
const leader = (x1, y1, x2, y2) => line(`M${x1} ${y1}L${x2} ${y2}`, SLATE, 1) + dot([SLATE, ''], x2, y2, 2.4);
const n1 = v => +v.toFixed(1);

// 三種摻質：m/z、束流線色、同位素記號
const BEAMS = { b: [11, '#0369a1', '¹¹B⁺'], p: [31, '#92400e', '³¹P⁺'], as: [75, '#0f766e', '⁷⁵As⁺'] };

// 90° 分析磁鐵：圓心在入口面與出口面的交點。磁場調到讓選中的離子剛好走半徑 100 的四分之一圓；
// 其他離子依 r = mv/qB（同樣的取出電壓下 r 與質量平方根成正比）轉得太急或太緩，打到磁鐵腔壁或狹縫板。
const MAG = { x: 214, y: 212, r: 100, inner: 26, outer: 176, slit: 246 };
function ionTrack(mass, selected) {
  const r = MAG.r * Math.sqrt(mass / selected);
  let d = `M${MAG.x} ${MAG.y - MAG.r}`, x = 0, y = -MAG.r;
  for (let a = 0.02; a < Math.PI; a += 0.02) {
    const nx = r * Math.sin(a), ny = r - MAG.r - r * Math.cos(a), far = Math.hypot(nx, ny);
    if (nx < 0 || ny > 0 || far < MAG.inner || far > MAG.outer) {
      if (ny > 0) { // 走出磁鐵後不再轉彎，直直打在狹縫板上
        const reach = x + (MAG.slit - MAG.y - y) * Math.cos(a) / Math.sin(a);
        return [`${d}L${n1(MAG.x + reach)} ${MAG.slit}`, MAG.x + reach, MAG.slit];
      }
      break;
    }
    x = nx; y = ny;
    d += `L${n1(MAG.x + x)} ${n1(MAG.y + y)}`;
  }
  return [d, MAG.x + x, MAG.y + y];
}

// 佈植損傷層與復原後的晶格共用同一組格位：原子數相同，只有位置不同
const LATTICE = { cols: 9, rows: 12, damaged: 5, gap: 30 };
const DOPANT_SITES = [[1, 1], [4, 0], [6, 2], [2, 3], [7, 4]];
const isDopant = (c, r) => DOPANT_SITES.some(([a, b]) => a === c && b === r);
const JUMBLE = (() => {
  const r = rng(77), spots = [];
  for (let row = 0; row < LATTICE.damaged; row++) for (let col = 0; col < LATTICE.cols; col++) {
    let best = null;
    for (let i = 0; i < 400 && !best; i++) {
      const x = col * LATTICE.gap + (r() - 0.5) * 54, y = row * LATTICE.gap + (r() - 0.5) * 50;
      if (x > -9 && x < 249 && y > -8 && y < 126 && spots.every(p => Math.hypot(p[0] - x, p[1] - y) > 17.5)) best = [x, y, isDopant(col, row)];
    }
    spots.push(best || [col * LATTICE.gap, row * LATTICE.gap, isDopant(col, row)]);
  }
  return spots;
})();

// 通道效應：同一種晶格，左邊正對離子束，右邊整片轉 7°（示意尺寸：欄距 32、列距 24、深 420）
const TILT = 7 * Math.PI / 180, CRYSTAL = { w: 192, h: 420, top: 104, col: 32, row: 24 };
const surfaceAt = (x, tilt) => CRYSTAL.top + (x - CRYSTAL.w / 2) * Math.tan(tilt);
const latticeAtoms = tilt => {
  const out = [];
  for (let c = -5; c < 12; c++) for (let r = -2; r < 20; r++) {
    const u = 16 + c * CRYSTAL.col - CRYSTAL.w / 2, v = 10 + r * CRYSTAL.row;
    const x = CRYSTAL.w / 2 + u * Math.cos(tilt) - v * Math.sin(tilt), y = CRYSTAL.top + u * Math.sin(tilt) + v * Math.cos(tilt);
    if (x > 6 && x < CRYSTAL.w - 6 && y > surfaceAt(x, tilt) + 8 && y < CRYSTAL.top + CRYSTAL.h - 7) out.push([x, y]);
  }
  return out;
};
// 離子垂直射入：碰到原子就往旁邊偏折，每次碰撞都損失能量，走完 length 就停；回傳折線與停下的位置
function ionPath(atoms, x, length, from = 62) {
  const bends = [46, 34, 52, 30, 44].map(a => a * Math.PI / 180);
  let y = from, dx = 0, dy = 1, last = null, hits = 0, d = `M${x} ${y}`, left = length + (CRYSTAL.top - from);
  for (; left > 0; left -= 1) {
    x += dx; y += dy;
    const hit = atoms.find(a => a !== last && Math.hypot(a[0] - x, a[1] - y) < 8.5);
    if (hit) {
      const a = bends[hits++ % bends.length];
      dx = (x >= hit[0] ? 1 : -1) * Math.sin(a); dy = Math.cos(a);
      last = hit; left -= 12;
      d += `L${n1(x)} ${n1(y)}`;
    }
  }
  return [`${d}L${n1(x)} ${n1(y)}`, x, y];
}

export function renderIonImplantObject(container, lang = 'zh') {
  const t = TEXTS[lang] || TEXTS.zh;
  let activeTab = 'beamline'; // 'beamline' | 'anneal' | 'channeling'
  let activeSpecies = 'b'; // 'b' | 'p' | 'as'
  let energyKeV = 40; // 10 ~ 150 keV
  let doseExponent = 15.0; // 13.0 ~ 16.0 (Φ = 10^doseExponent cm^-2)

  const SPECIES_CONFIG = {
    b: { name: (lang === 'en' ? "¹¹B⁺ (boron)" : "¹¹B⁺ (硼)"), mass: 11, color: '#38bdf8', ion: 1 },
    p: { name: (lang === 'en' ? "³¹P⁺ (Phosphorus)" : "³¹P⁺ (磷)"), mass: 31, color: '#f59e0b', ion: 2 },
    as: { name: (lang === 'en' ? "⁷⁵As⁺ (Arsenic)" : "⁷⁵As⁺ (砷)"), mass: 75, color: '#10b981', ion: 3 }
  };

  function update() {
    let controlsHtml = '';
    let viewportHtml = '';
    let dashboardHtml = '';
    let footerNote = '';
    const cur = SPECIES_CONFIG[activeSpecies];

    // 與本章速算器共用 implantProfile（教學估算）；圖上的深度取整數
    const doseVal = Math.pow(10, doseExponent); // cm^-2
    const profile = implantProfile({ ion: cur.ion, energy: energyKeV, dose: doseVal });
    const rp = Math.round(profile.Rp); // nm
    const deltaRp = Math.round(profile.deltaRp); // nm
    const cMax = profile.peakC; // C_max = Φ / (sqrt(2*pi) * ΔRp * 1e-7)
    const cMaxExp = Math.floor(Math.log10(cMax));
    const cMaxMantissa = (cMax / Math.pow(10, cMaxExp)).toFixed(2);
    const doseStr = doseExponent % 1 === 0 ? `1.0 × 10¹⁵` : `${Math.pow(10, doseExponent - Math.floor(doseExponent)).toFixed(1)} × 10${Math.floor(doseExponent)}`;
    const doseFormatted = `${Math.pow(10, doseExponent - Math.floor(doseExponent)).toFixed(1)} × 10${Math.floor(doseExponent)} cm⁻²`;

    if (activeTab === 'beamline') {
      controlsHtml = `
        <div style="display:flex; flex-direction:column; gap:12px; width:100%;">
          <div class="eng-obj-tab-group" role="group" aria-label="${lang === 'en' ? 'Ion species' : '離子種類'}">
            <button type="button" class="eng-obj-tab ${activeSpecies === 'b' ? 'is-active' : ''}" data-species="b" aria-pressed="${activeSpecies === 'b'}">${t.ch07_species_b}</button>
            <button type="button" class="eng-obj-tab ${activeSpecies === 'p' ? 'is-active' : ''}" data-species="p" aria-pressed="${activeSpecies === 'p'}">${t.ch07_species_p}</button>
            <button type="button" class="eng-obj-tab ${activeSpecies === 'as' ? 'is-active' : ''}" data-species="as" aria-pressed="${activeSpecies === 'as'}">${t.ch07_species_as}</button>
          </div>
          <div class="eng-obj-slider-cluster">
            <div class="eng-obj-slider-unit">
              <div class="eng-obj-slider-header">
                <span class="eng-obj-slider-label">${t.ch07_energy_slider}</span>
                <span class="eng-obj-slider-val" id="energyVal">${energyKeV} keV</span>
              </div>
              <input type="range" class="eng-obj-slider" id="energySlider" min="10" max="150" step="5" value="${energyKeV}" aria-label="${lang === 'en' ? "Beam Energy" : "佈植能量"}">
            </div>
            <div class="eng-obj-slider-unit">
              <div class="eng-obj-slider-header">
                <span class="eng-obj-slider-label">${t.ch07_dose_slider}</span>
                <span class="eng-obj-slider-val" id="doseVal">10^${doseExponent.toFixed(1)} cm⁻²</span>
              </div>
              <input type="range" class="eng-obj-slider" id="doseSlider" min="13.0" max="16.0" step="0.2" value="${doseExponent}" aria-label="${lang === 'en' ? "Implant Dose" : "佈植劑量"}">
            </div>
          </div>
        </div>
      `;

      // 晶圓剖面與 LSS 高斯曲線共用同一把深度尺（往下為深）
      const maxDepth = Math.max(320, Math.ceil((rp + 3 * deltaRp) / 40) * 40); // nm；高能量的硼射程超過 320 nm 時放寬座標軸
      const surfaceY = 322, depthH = 200, siX = 470, siW = 130, curveX = 606, curveW = 96;
      const depthY = nm => surfaceY + (nm / maxDepth) * depthH;
      const relative = nm => Math.exp(-0.5 * ((nm - rp) / deltaRp) ** 2);
      const gaussianPath = Array.from({ length: 81 }, (_, i) => `${i ? 'L' : 'M'}${n1(curveX + relative((i / 80) * maxDepth) * curveW)} ${n1(surfaceY + (i / 80) * depthH)}`).join('');
      // 摻質：位置取自同一個高斯分佈，顆數跟著劑量的常用對數增加
      const draw = rng(41), dopants = [];
      for (let i = 0; i < 12 + Math.round((doseExponent - 13) * 26); i++) {
        const z = Math.sqrt(-2 * Math.log(draw())) * Math.cos(2 * Math.PI * draw()), x = siX + 6 + draw() * (siW - 12);
        dopants.push([x, Math.min(surfaceY + depthH - 4, Math.max(surfaceY + 3.5, depthY(rp + z * deltaRp)))]);
      }
      const beamX = MAG.x + MAG.r;
      const [curMass, beamColor] = BEAMS[activeSpecies];
      const finalWidth = 2.5 + (energyKeV / 150) * 2;

      viewportHtml = `
        <svg viewBox="0 24 800 525" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${lang === 'en' ? "Ion Implanter Beamline Live Engine" : "離子佈植束流路徑教學模型"}">
          <!-- 1. 離子源 (Ion Source)：電弧放電的電漿，離子從右側開縫被電極拉出來 -->
          ${shape('al', 'M20 66H150V102H140V76H30V148H140V122H150V158H20Z')}
          <ellipse class="anim-plasma" cx="84" cy="112" rx="46" ry="28" fill="#ddd6fe"/>
          ${line('M44 96c-8 4 -8 8 0 8s8 8 0 8s-8 8 0 8M44 96H24M44 128V120M44 128H24', WARM, 1.8)}
          ${[[70, 100], [92, 96], [82, 116], [106, 110], [68, 128], [98, 128], [122, 112]].map(([x, y]) => dot([VIOLET, ''], x, y, 4.4) + line(`M${x - 2.2} ${y}h4.4M${x} ${y - 2.2}v4.4`, '#ffffff', 1.1)).join('')}
          ${box('steel', 164, 72, 9, 32)}${box('steel', 164, 120, 9, 32)}
          ${label(85, 54, lang === 'en' ? "Ion source" : "離子源室", INK, 'middle', true)}
          ${label(85, 178, lang === 'en' ? "Arc-discharge plasma" : "電弧放電電漿", GREY, 'middle')}

          <!-- 2. 90° 質量分析磁鐵 (Mass Analyzer Magnet)：圓點是穿出紙面的磁場，把往右的正離子往下彎 -->
          ${shape('steel', `M${MAG.x} ${MAG.y - MAG.outer}A${MAG.outer} ${MAG.outer} 0 0 1 ${MAG.x + MAG.outer} ${MAG.y}H${MAG.x + MAG.inner}A${MAG.inner} ${MAG.inner} 0 0 0 ${MAG.x} ${MAG.y - MAG.inner}Z`, 1.8)}
          ${[[236, 60], [272, 70], [306, 92], [336, 122], [360, 156], [370, 194], [236, 152], [268, 176], [298, 128], [330, 170], [262, 132]].map(([x, y]) => dot(['#ffffff', SLATE], x, y, 5, 1) + dot([SLATE, ''], x, y, 1.6)).join('')}
          ${label(404, 92, lang === 'en' ? "90° analyzer magnet" : "90° 分析磁鐵", INK, 'start', true)}
          ${label(404, 110, 'r = mv / qB', GREY)}
          ${leader(398, 88, 344, 100)}

          <!-- 3. 質量分析狹縫 (Resolving Slit)：在磁鐵出口之後，只有選中的離子對準開口 -->
          ${box('w', 214, MAG.slit, beamX - 9 - 214, 10)}${box('w', beamX + 9, MAG.slit, 408 - beamX - 9, 10)}
          ${label(424, 256, lang === 'en' ? `Mass-resolving slit: ${cur.name}` : `狹縫質量分離：${cur.name}`, INK, 'start', true)}
          ${leader(418, 251, 400, 251)}

          <!-- 磁場內偏轉離子軌跡 (B vs P vs As) -->
          ${Object.entries(BEAMS).filter(([k]) => k !== activeSpecies).map(([, [mass, color, name]]) => { // 沒被選中的離子：打在腔壁或狹縫板上就結束
            const [d, x, y] = ionTrack(mass, curMass);
            return line(d, color, 1.6, '4 3') + line(`M${n1(x - 4)} ${n1(y - 4)}l8 8m0 -8l-8 8`, color, 2)
              + (y === MAG.slit ? label(n1(x), 275, name, color, 'middle') : x > beamX ? label(n1(x) + 9, n1(y) + 5, name, color) : label(n1(x) - 14, n1(y) + 5, name, color, 'end'));
          }).join('')}
          ${line(`M150 112H${MAG.x}`, beamColor, 3)}
          <path d="${ionTrack(curMass, curMass)[0]}V286" fill="none" stroke="${beamColor}" stroke-width="3" class="anim-beam"/>

          <!-- 4. 線性加速管 (Post-Acceleration Column)：一疊環形電極，越往下離子越快 -->
          ${[0, 1, 2, 3, 4].map(i => (i < 4 ? box(['#ffffff', SLATE], beamX - 40, 296 + i * 20, 10, 13, 0, 1) + box(['#ffffff', SLATE], beamX + 30, 296 + i * 20, 10, 13, 0, 1) : '') + box('w', beamX - 50, 289 + i * 20, 38, 7, 1) + box('w', beamX + 12, 289 + i * 20, 38, 7, 1)).join('')}
          ${line(`M${beamX} 286V376`, beamColor, finalWidth)}
          ${label(250, 324, lang === 'en' ? "Acceleration column" : "高壓加速管", INK, 'end', true)}
          ${label(250, 341, lang === 'en' ? `+${energyKeV} kV electrode` : `+${energyKeV} kV 加速極板`, GREY, 'end')}

          <!-- 掃描極板：讓離子束來回掃過整片晶圓 -->
          ${line(`M${beamX} 412L${beamX - 54} 491M${beamX} 412L${beamX + 54} 478`, beamColor, 1.2, '4 3')}
          ${go(beamX, 376, beamX, 482, beamColor, finalWidth)}
          ${box('al', beamX - 24, 392, 8, 34, 1)}${box('al', beamX + 16, 392, 8, 34, 1)}
          ${label(250, 414, lang === 'en' ? 'Scanning' : '掃描', INK, 'end', true)}

          <!-- 5. 晶圓：相對離子束傾斜 7° -->
          <g transform="translate(${beamX} 486) rotate(-7)">${box('si', -76, 0, 152, 9, 1, 1.4)}${box('al', -60, 9, 120, 14, 2)}</g>
          ${line(`M${beamX - 76} 486H${beamX + 76}`, SLATE, 1, '3 3')}
          ${label(224, 508, lang === 'en' ? "7° tilt:\nteaching example" : "7° 傾角：教學示例", RISK, 'end', true)}

          <!-- 終端晶圓剖面放大與 LSS 高斯深度分佈圖 -->
          <circle cx="${beamX + 34}" cy="484" r="9" fill="none" stroke="${SLATE}" stroke-width="1.4"/>
          ${line(`M${beamX + 40} 477L${siX} ${surfaceY}M${beamX + 42} 489L${siX} ${surfaceY + depthH}`, SLATE, 1)}
          ${label(siX, 292, lang === 'en' ? "Wafer section: LSS model" : "晶圓橫截面 LSS 分佈", INK, 'start', true)}
          ${box('si', siX, surfaceY, siW, depthH, 0, 1.6)}
          ${dopants.map(([x, y]) => dot([beamColor, ''], x, y, 2.8)).join('')}
          <path d="${gaussianPath}L${curveX} ${surfaceY + depthH}V${surfaceY}Z" fill="${beamColor}" opacity="0.16"/>
          ${line(gaussianPath, beamColor, 2.2)}
          ${line(`M${curveX} ${surfaceY}V${surfaceY + depthH}`, SLATE, 1.4)}
          ${line(`M${siX} ${n1(depthY(rp))}H${curveX + curveW + 6}`, INK, 1.3, '3 3')}
          ${label(curveX + curveW + 11, n1(depthY(rp)) + 4.5, `Rp: ${rp} nm`, INK, 'start', true)}
          ${label(siX - 8, surfaceY + 5, lang === 'en' ? "Surface 0" : "表面 0", GREY, 'end')}
          ${label(siX + siW / 2, surfaceY + depthH + 18, `${maxDepth}nm`, GREY, 'middle')}
        </svg>
      `;

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch07_range_label}</div>
          <div class="eng-obj-metric-value" style="color: ${cur.color};">${rp} nm</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? `Teaching range estimate (E = ${energyKeV} keV)` : `教學射程估計 (E = ${energyKeV} keV)`}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch07_straggle}</div>
          <div class="eng-obj-metric-value">±${deltaRp} nm</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Gaussian standard deviation (ΔRp)" : "縱向高斯標準差 (Straggle ΔRp)"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch07_peak_conc}</div>
          <div class="eng-obj-metric-value" style="color: ${cMaxExp >= 20 ? '#ef4444' : 'var(--semi-teal)'}; font-size:16px;">${cMaxMantissa} × 10${String(cMaxExp).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])} cm⁻³</div>
          <div class="eng-obj-metric-note">${cMaxExp >= 20 ? (lang === 'en' ? 'High-concentration model regime; activation requires process validation.' : '高濃度模型區間；活化須依製程驗證。') : (lang === 'en' ? 'Lower-concentration model regime; activation is not guaranteed.' : '較低濃度模型區間；不保證完全活化。')}</div>
        </div>
      `;

      footerNote = t.ch07_lss_desc;
    } else if (activeTab === 'anneal') {
      const { cols, rows, damaged, gap } = LATTICE;
      const atom = (x, y) => dot('si', x, y, 7.2, 1.3);
      const wide = (cols - 1) * gap, tall = (rows - 1) * gap, topY = 108, seam = topY + (damaged - 0.5) * gap;
      // 完整晶格：鍵結線加原子，從第 from 列畫到最底
      const crystal = from => line(Array.from({ length: cols }, (_, c) => `M${c * gap} ${from * gap - (from ? 12 : 0)}V${tall}`).join('') + Array.from({ length: rows - from }, (_, r) => `M0 ${(from + r) * gap}H${wide}`).join(''), SLATE, 1.2)
        + Array.from({ length: (rows - from) * cols }, (_, i) => [i % cols, from + Math.floor(i / cols)]).filter(([c, r]) => !isDopant(c, r)).map(([c, r]) => atom(c * gap, r * gap)).join('');

      viewportHtml = `
        <svg viewBox="0 0 800 512" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${lang === 'en' ? "Lattice Anneal & Activation" : "晶格退火與活化示意"}">
          <!-- 左側：佈植後晶格損傷 (As-Implanted) -->
          ${label(262, 26, lang === 'en' ? "1. As-implanted damage example" : "1. 佈植後損傷示例 (As-Implanted)", RISK, 'middle', true)}
          ${label(262, 45, lang === 'en' ? "Lattice damage; inactive dopants" : "晶格損傷 · 未活化摻質示意", GREY, 'middle')}
          <rect x="124" y="${topY - 18}" width="276" height="${seam - topY + 18}" fill="#ffedd5"/>
          ${line(`M124 ${seam}H400`, WARM, 1.4, '5 4')}
          <g transform="translate(142, ${topY})">
            ${crystal(damaged)}
            ${JUMBLE.map(([x, y, d]) => d ? dot(['#fdba74', WARM], x, y, 8, 1.8) : atom(x, y)).join('')}
          </g>
          ${label(114, 150, lang === 'en' ? "Damaged layer:\nvacancies /\ninterstitials" : "損傷層示意\n（空位與\n間隙原子）", RISK, 'end', true)}
          ${label(114, 350, lang === 'en' ? "Crystalline\nSi substrate" : "完整單晶矽底層\n(Substrate)", INK, 'end', true)}

          <!-- 右側：RTA 高溫退火後 (Post-Anneal 1050°C) -->
          ${label(600, 26, lang === 'en' ? "2. RTA example: 1050°C, 3 s" : "2. RTA 活化示例 (1050°C 3s)", GOOD, 'middle', true)}
          ${label(600, 45, lang === 'en' ? "Regrowth; activation example: >95%" : "再結晶 · 活化率示例 >95%", GREY, 'middle')}
          <!-- 熱脈衝指示 -->
          <g class="anim-heat">${[0, 1, 2, 3, 4].map(i => line(`M${500 + i * 50} 84c-5 -5 5 -10 0 -16s5 -8 0 -12`, WARM, 2.2)).join('')}</g>
          ${go(410, 270, 446, 270, SLATE, 3)}
          <g transform="translate(480, ${topY})">
            ${crystal(0)}
            ${DOPANT_SITES.map(([c, r]) => dot(['#99f6e4', TEAL], c * gap, r * gap, 8.4, 2)).join('')}
            <!-- 每個就位的摻質放出一個自由載子 -->
            ${DOPANT_SITES.map(([c, r]) => `<g class="anim-electron">${dot([BLUE, ''], c * gap + 15, r * gap - 15, 4)}</g>`).join('')}
          </g>
          <!-- 再結晶：從下方完整晶格往上長 -->
          ${line(`M456 ${seam}H744`, TEAL, 1.4, '5 4')}
          ${[461, 739].map(x => go(x, seam - 4, x, topY - 8, TEAL, 2.4)).join('')}
          ${dot(['#99f6e4', TEAL], lang === 'en' ? 508 : 486, 476, 8.4, 2)}${dot([BLUE, ''], lang === 'en' ? 521 : 499, 465, 4)}
          ${label(lang === 'en' ? 534 : 512, 481, lang === 'en' ? "Substitutional dopants\nprovide free carriers" : "摻質進入矽晶格格位提供自由載子", GOOD, 'start', true)}
        </svg>
      `;

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Illustrative activation" : "電性活化率示例 (Activation)"}</div>
          <div class="eng-obj-metric-value" style="color: #10b981;">&gt; 95%</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Teaching example, not a guaranteed activation rate." : "教學示例，非活化率保證。"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Illustrative thermal budget" : "熱預算示例 (Thermal Budget)"}</div>
          <div class="eng-obj-metric-value">${lang === 'en' ? "1050°C · 1-3 s" : "1050°C · 1-3 秒"}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Anneal conditions must balance activation and diffusion." : "退火條件須兼顧活化與擴散控制。"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Illustrative junction depth (Xj)" : "接面深度示例 (Junction Depth Xj)"}</div>
          <div class="eng-obj-metric-value">&lt; 20 nm</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "LSA teaching example; actual junction depth requires validation." : "雷射尖峰退火 (LSA) 教學示例；實際接面深度須驗證。"}</div>
        </div>
      `;

      footerNote = t.ch07_anneal_desc;
    } else {
      // Channeling
      controlsHtml = '';
      const { w, h, top } = CRYSTAL, bottom = top + h;
      const bell = d => Math.exp(-0.5 * ((d - 104) / 34) ** 2);
      const tail = d => d < 90 ? 0 : 0.42 * Math.min(1, (d - 90) / 80) ** 1.5 * Math.exp(-(d - 90) / 170);
      const points = (fn, from = 0) => Array.from({ length: 67 }, (_, i) => from + (h - from) * i / 66).map(d => `${n1(fn(d) * 112)} ${n1(top + d)}`);
      const curve = fn => `M${points(fn).join('L')}`, withTail = d => bell(d) + tail(d);
      const panel = (x0, tilt, starts) => {
        const atoms = latticeAtoms(tilt), paths = starts.map(([x, length]) => ionPath(atoms, x, length));
        return `<g transform="translate(${x0}, 0)">
            ${shape(['#eef2f6', SLATE], `M0 ${n1(surfaceAt(0, tilt))}L${w} ${n1(surfaceAt(w, tilt))}V${bottom}H0Z`, 1.6)}
            ${atoms.map(([x, y]) => dot('si', x, y, 5.6, 1.2)).join('')}
            ${paths.map(([d, x, y], i) => go(starts[i][0], 50, starts[i][0], 70, VIOLET, 1.8) + line(d, VIOLET, 1.8) + dot([VIOLET, '#ffffff'], x, y, 5, 1.2)).join('')}
          </g>`;
      };
      const graph = (x0, body) => `<g transform="translate(${x0}, 0)">
            ${body}
            ${go(0, top, 132, top, SLATE, 1.4)}${go(0, top, 0, bottom + 6, SLATE, 1.4)}
            ${label(132, top - 10, lang === 'en' ? 'Concentration' : '濃度', GREY, 'end')}
            ${label(10, bottom + 2, lang === 'en' ? 'Depth' : '深度', GREY)}
          </g>`;

      viewportHtml = `
        <svg viewBox="0 0 800 556" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${lang === 'en' ? "Channeling Effect" : "通道效應示意"}">
          <!-- 0° 垂直入射：通道效應 (嚴重尾端)；離子沿著原子欄之間的空隙滑到深處 -->
          ${label(204, 26, lang === 'en' ? "0° incidence: channeling example" : "0° 垂直入射：通道效應示例", RISK, 'middle', true)}
          ${panel(28, 0, [[32, 404], [64, 318], [85, 210], [128, 372], [160, 262]])}
          ${graph(238, `<path d="M${points(withTail, 90).concat(points(bell, 90).reverse()).join('L')}Z" fill="#fdba74"/>
            ${line(curve(bell), SLATE, 1.4, '4 3')}${line(curve(withTail), WARM, 2.4)}`)}
          ${label(286, 366, lang === 'en' ? "Reduced\nnuclear\nscattering\ncan produce\ndeeper tails" : "核散射減少\n可能造成\n較深尾端", RISK, 'start', true)}

          <!-- 7° 傾角入射：隨機核碰撞 (受控高斯輪廓) -->
          ${label(600, 26, lang === 'en' ? "Example: 7° tilt + 27° twist" : "示例：7° 傾角 + 27° 旋轉", GOOD, 'middle', true)}
          ${panel(424, TILT, [[20, 176], [54, 120], [100, 186], [132, 150]])}
          ${graph(634, `<path d="${curve(bell)}L0 ${bottom}V${top}Z" fill="#99f6e4" fill-opacity="0.6"/>${line(curve(bell), TEAL, 2.4)}`)}
          <!-- 晶圓表面的垂直線與離子束相差 7° -->
          ${line(`M584 ${n1(surfaceAt(160, TILT))}V44`, VIOLET, 1.3, '4 3')}
          ${line(`M584 ${n1(surfaceAt(160, TILT))}L${n1(584 + 68 * Math.sin(TILT))} ${n1(surfaceAt(160, TILT) - 68 * Math.cos(TILT))}`, SLATE, 1.3)}
          ${label(600, 62, '7°', INK, 'start', true)}
          ${label(652, 326, lang === 'en' ? "Misalignment\ncan reduce\nchanneling" : "偏離晶軸可\n降低通道效應", GOOD, 'start', true)}
          <!-- 俯視：晶圓缺口再轉 27°，讓離子束也避開平面方向的通道 -->
          <g transform="translate(706, 424)">
            <g transform="rotate(27)">${shape('si', 'M-6 45.6A46 46 0 1 1 6 45.6L0 37Z', 1.6)}${line('M0 -38V32M-38 0H38', '#7b8ea3', 1.2)}</g>
            ${line('M0 0V58', VIOLET, 1.3, '4 3')}
            ${line(`M0 54A54 54 0 0 1 ${n1(-54 * Math.sin(27 * Math.PI / 180))} ${n1(54 * Math.cos(27 * Math.PI / 180))}`, TEAL, 1.8)}
            ${label(-20, 72, '27°', INK, 'middle', true)}
          </g>
        </svg>
      `;

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Illustrative wafer tilt" : "晶圓傾角示例 (Tilt)"}</div>
          <div class="eng-obj-metric-value">7°</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Tilt can reduce alignment with <110> channels." : "傾角可降低沿 &lt;110&gt; 晶軸的通道效應。"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Illustrative wafer twist" : "晶圓旋轉角示例 (Twist)"}</div>
          <div class="eng-obj-metric-value">22° ~ 27°</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Select twist for the crystal orientation and process." : "旋轉角須依晶向與製程選擇。"}</div>
        </div>
      `;

      footerNote = t.ch07_channeling_desc;
    }

    renderEngineeringCard(container, `
      <section class="eng-obj-card" aria-labelledby="engObjCh07Title">
        <header class="eng-obj-header">
          <div class="eng-obj-badge-row">
            <span class="eng-obj-badge">${t.badge_prefix} · CH 07</span>
            <span class="eng-obj-status">${t.live_sim}</span>
          </div>
          <h2 class="eng-obj-title" id="engObjCh07Title">${t.ch07_title}</h2>
          <p class="eng-obj-subtitle">${t.ch07_sub}</p>
        </header>

        <div class="eng-obj-controls">
          <div class="eng-obj-tab-group" role="group" aria-label="${lang === 'en' ? 'Engineering views' : '工程圖視圖'}">
            <button type="button" class="eng-obj-tab ${activeTab === 'beamline' ? 'is-active' : ''}" data-tab="beamline" aria-pressed="${activeTab === 'beamline'}">${t.ch07_tab_beamline}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'anneal' ? 'is-active' : ''}" data-tab="anneal" aria-pressed="${activeTab === 'anneal'}">${t.ch07_tab_anneal}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'channeling' ? 'is-active' : ''}" data-tab="channeling" aria-pressed="${activeTab === 'channeling'}">${t.ch07_tab_channeling}</button>
          </div>
          ${controlsHtml}
        </div>

        <div class="eng-obj-viewport">
          ${viewportHtml}
        </div>

        <div class="eng-obj-dashboard">
          ${dashboardHtml}
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Implant & Ultra-Fast Anneal Clauses' : '佈植與超高速退火條例（佈植與退火）'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: var(--semi-teal);">${lang === 'en' ? 'MC/HC/MeV · PLAD · RTA · FLA/LSA' : 'MC/HC/MeV · PLAD · RTA · FLA/LSA'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? "7° tilt example, Cryo/PLAD 3D doping, spike RTA and ms/ns anneal to limit diffusion." : "7° 傾角示例、Cryo/PLAD 3D 摻雜、Spike RTA 與限制擴散的毫秒／奈秒退火。"}</div>
          </div>
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'LSS Range & Thermal Depth Law' : '高斯射程與熱穿透深度律（物理定律）'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #0284c7;">${lang === 'en' ? 'L_diff = 2√(Dt) · L_th = 2√(α·t_p)' : 'L_diff = 2√(Dt) · L_th = 2√(α·t_p)'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? "Teaching overview: Gaussian range, FLA/LSA to limit diffusion and an illustrative 4 µm thermal depth." : "教學概覽：高斯射程、限制擴散的 FLA/LSA 與 4 µm 熱穿透深度示例。"}</div>
          </div>
                  <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Failure Diagnostics & OCAP' : '現場異常診斷與防呆（異常與 OCAP）'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #d97706;">${lang === 'en' ? 'Channeling Tail · TED · Crust Pop' : '通道效應長尾 · 瞬態增強擴散（TED）· 光阻硬殼爆裂'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? "Review channeling tails, TED and resist crust damage. A 7° tilt/PAI or anneal strategy requires process-specific validation." : "檢查通道效應長尾、TED 與光阻硬殼損傷；7° 傾角／PAI 或退火策略須依製程驗證。"}</div>
          </div>
        </div>

        <footer class="eng-obj-footer-note">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
          <div>${footerNote}</div>
        </footer>
      </section>
    `, t);

    // 綁定頁籤切換事件
    container.querySelectorAll('[data-tab]').forEach(btn => {
      bindEngineeringEvent(btn, 'click', () => {
        activeTab = btn.getAttribute('data-tab');
        update();
      });
    });

    // 綁定離子種類切換事件
    container.querySelectorAll('[data-species]').forEach(btn => {
      bindEngineeringEvent(btn, 'click', () => {
        activeSpecies = btn.getAttribute('data-species');
        update();
      });
    });

    // 綁定滑桿事件
    if (activeTab === 'beamline') {
      const eSlider = container.querySelector('#energySlider');
      const dSlider = container.querySelector('#doseSlider');
      if (eSlider) {
        bindEngineeringEvent(eSlider, 'input', e => {
          energyKeV = Number(e.target.value);
          update();
        });
      }
      if (dSlider) {
        bindEngineeringEvent(dSlider, 'input', e => {
          doseExponent = Number(e.target.value);
          update();
        });
      }
    }
  }

  update();
}

/**
 * ══════════════════════════════════════════════════════════════════════════════
 * 6. Ch 08 CMP 化學機械研磨運動學與微觀平坦化模型 (CMP Kinematics & Planarization)
 * ══════════════════════════════════════════════════════════════════════════════
 */
export { renderIonImplantObject as render };
