import { renderEngineeringCard, bindEngineeringEvent, registerEngineeringCleanup, disposeEngineeringObject } from '../engineering-object-controls.js';
import { svgTextLines, TEXTS } from './shared.js';
import { box, shape, dot, oval, line, go, MAT, SLATE, TEAL, WARM, VIOLET } from '../pictorials/scenes.js';

const n1 = v => +v.toFixed(1);
const label = (x, y, text, color = '#334155', attrs = '') => `<text x="${n1(x)}" y="${y}" fill="${color}" font-size="13" ${attrs}>${text}</text>`;
// 光：淡藍的光束範圍與藍色光線；鉻：光罩上不透光的圖形
// 多行字：手機窄版把右側標籤折成幾行
const rows = (x, y, text, gap = 16) => text.includes('\n') ? svgTextLines(text, x, y, gap) : text;
const beam = d => `<path d="${d}" fill="#60a5fa" fill-opacity="0.24"/>`;
const RAY = '#2563eb', CHROME = ['#253247', '#0f172a'], LENS = ['#dbeefb', '#3b82f6'];

export function renderLithoOpticalObject(container, lang = 'zh') {
  const t = TEXTS[lang] || TEXTS.zh;
  let activeTab = 'path'; // 'path' | 'pr' | 'scan'
  let activeOpticalMode = 'imm'; // 'dry' | 'imm' | 'euv' | 'high_na'
  let activePRMode = 'pos'; // 'pos' | 'neg' | 'car'
  let customK1 = 0.28;
  let customNA = 1.35;

  // 光學參數設定
  const OPTICAL_PRESETS = {
    dry: { lambda: 193, na: 0.93, k1: 0.35, k2: 0.50, r: '72.6 nm', dof: '111.6 nm', scale: '4 : 1' },
    imm: { lambda: 193, na: 1.35, k1: 0.28, k2: 0.50, r: '40.0 nm', dof: '52.9 nm', scale: '4 : 1' },
    euv: { lambda: 13.5, na: 0.33, k1: 0.32, k2: 0.50, r: '13.1 nm', dof: '62.0 nm', scale: '4 : 1' },
    high_na: { lambda: 13.5, na: 0.55, k1: 0.32, k2: 0.50, r: '7.9 nm', dof: '22.3 nm', scale: lang === 'en' ? '8 : 4 (Anamorphic)' : '8 : 4（非等比例縮放）' }
  };

  function update() {
    const cur = OPTICAL_PRESETS[activeOpticalMode];
    const isEUV = activeOpticalMode === 'euv' || activeOpticalMode === 'high_na';
    const isImm = activeOpticalMode === 'imm';
    const beamColor = isEUV ? '#38bdf8' : '#71ece3';
    const beamCore = isEUV ? '#e0f2fe' : '#ccfbf1';

    // 即時物理推算
    const calcR = ((customK1 * cur.lambda) / customNA).toFixed(1);
    const calcDOF = ((0.50 * cur.lambda) / (customNA * customNA)).toFixed(1);
    const apertureGap = Math.max(16, Math.min(60, Math.round(customNA * 28)));

    let controlsHtml = '';
    let viewportHtml = '';
    let dashboardHtml = '';
    let footerNote = '';

    if (activeTab === 'path') {
      controlsHtml = `
        <div class="eng-obj-tab-group" role="group" aria-label="${lang === 'en' ? 'Optical mode' : '光學模式'}">
          <button type="button" class="eng-obj-tab ${activeOpticalMode === 'dry' ? 'is-active' : ''}" data-mode="dry" aria-pressed="${activeOpticalMode === 'dry'}">${t.ch04_mode_dry}</button>
          <button type="button" class="eng-obj-tab ${activeOpticalMode === 'imm' ? 'is-active' : ''}" data-mode="imm" aria-pressed="${activeOpticalMode === 'imm'}">${t.ch04_mode_imm}</button>
          <button type="button" class="eng-obj-tab ${activeOpticalMode === 'euv' ? 'is-active' : ''}" data-mode="euv" aria-pressed="${activeOpticalMode === 'euv'}">${t.ch04_mode_euv}</button>
          <button type="button" class="eng-obj-tab ${activeOpticalMode === 'high_na' ? 'is-active' : ''}" data-mode="high_na" aria-pressed="${activeOpticalMode === 'high_na'}">${t.ch04_mode_high_na}</button>
        </div>
        <div class="eng-obj-slider-panel">
          <div class="eng-obj-slider-item">
            <label for="ch04K1">${t.physics_slider_k1}</label>
            <input type="range" class="eng-obj-range-input" id="ch04K1" min="0.25" max="0.55" step="0.01" value="${customK1}">
            <span class="eng-obj-slider-val">${customK1.toFixed(2)}</span>
          </div>
          <div class="eng-obj-slider-item">
            <label for="ch04NA">${t.physics_slider_na}</label>
            <input type="range" class="eng-obj-range-input" id="ch04NA" min="${isEUV ? '0.25' : '0.70'}" max="${isEUV ? '0.75' : isImm ? '1.35' : '0.93'}" step="0.01" value="${customNA}">
            <span class="eng-obj-slider-val">${customNA.toFixed(2)}</span>
          </div>
          <div style="font-size: 11.5px; color: #94a3b8; margin-left: auto;">
            λ = <strong style="color: #38bdf8;">${cur.lambda} nm</strong>
          </div>
        </div>
      `;

      // 折射式光路（乾式與浸潤式）。畫面上晶圓端 1 單位等於 10 nm，光罩端的圖形是晶圓端的 4 倍寬，
      // 所以線寬隨 R、焦深括號隨 DOF、最後的會聚角隨 NA 一起變；水層夾在末片鏡頭與光阻之間，兩面都貼住。
      // narrow：手機直排的 400 寬版，光路高度相同，只收窄光罩、晶圓與鏡筒的外緣，標籤折行放在右側。
      const drawOptics = (narrow = false) => {
      const cx = narrow ? 136 : 392, foc = 384, gapH = 26, lx = narrow ? 273 : cx + 188, wrap = (wide, thin) => narrow ? thin : wide;
      const [mask, barrel, resist] = narrow ? [128, 130, 130] : [172, 142, 158], mid = narrow ? 200 : cx, stop = narrow ? 122 : 128, edge = d => narrow ? lx - 4 : cx + d;
      const unit = narrow ? 12.5 : 10; // 窄版 1 單位等於 12.5 nm：最粗的線（151.6 nm）放大 4 倍後仍在光罩板內
      const w = calcR / unit, field = 2.5 * w, mField = field * 4;
      const sin = Math.min(0.95, customNA / (isImm ? 1.44 : 1)), reach = gapH * sin / Math.sqrt(1 - sin * sin);
      const exit = reach + field, spread = Math.max(exit, apertureGap + 26, 6 * w + 4), flat = foc - gapH, brk = narrow ? 275 : cx + 217, half = narrow ? 196 : lang === 'en' ? 212 : 172;
      const bars = (y, h, k, m) => [-2, 0, 2].map(i => box(m, cx + (i - 0.5) * w * k, y, w * k, h, 0, 0.8)).join('');
      const lens = (y, r, thick) => shape(LENS, `M${cx - r} ${y}Q${cx} ${y - thick * 2} ${cx + r} ${y}Q${cx} ${y + thick * 2} ${cx - r} ${y}Z`, 1.4);
      const both = f => f(1) + f(-1);
      return `
          <!-- 1. 光源 -->
          <rect x="${cx - 112}" y="16" width="224" height="34" rx="5" fill="#eff6ff" stroke="#2563eb" stroke-width="1.6"/>
          <text x="${cx}" y="38" text-anchor="middle" fill="#0f172a" font-size="13" font-weight="700">${lang === 'en' ? 'ArF excimer laser' : 'ArF 準分子雷射'} (${cur.lambda} nm)</text>

          <!-- 2. 照明光瞳：環形開口，中央不透光 -->
          ${beam(`M${cx - 26} 50H${cx + 26}L${cx + 74} 92H${cx - 74}Z`)}
          <line x1="${cx}" y1="52" x2="${cx}" y2="80" stroke="${RAY}" stroke-width="2" class="anim-beam"/>
          ${oval('dark', cx, 92, 96, 10)}${oval(['#dbeafe', '#1e293b'], cx, 92, 74, 7)}${oval('dark', cx, 92, 34, 3.2)}
          ${line(`M${cx + 98} 92H${edge(182)}`, SLATE, 1.1)}${label(lx, 96, rows(lx, 88, wrap(t.ch04_illuminator, t.ch04_illuminator.replace(/ ?([(（])/, '\n$1'))))}
          ${both(s => beam(`M${cx + s * 36} 96H${cx + s * 70}L${n1(cx + s * (mField + 8))} 136H${cx + s * 6}Z`))}

          <!-- 3. 光罩：石英板，鉻圖形在朝向鏡頭的那一面 -->
          ${box('glass', cx - mask, 136, mask * 2, 15, 2)}${bars(151, 6, 4, CHROME)}
          ${line(`M${cx + mask + 1} 143H${edge(182)}`, SLATE, 1.1)}
          <text x="${lx}" y="140" fill="#0f172a" font-size="13" font-weight="700"><tspan x="${lx}">${wrap(t.ch04_reticle, t.ch04_reticle.replace(/ ?([(（])/, ` </tspan><tspan x="${lx}" dy="16">$1`))} </tspan><tspan x="${lx}" dy="${wrap(18, 16)}">[${lang === 'en' ? '4× reduction' : '4× 縮小'}]</tspan></text>

          <!-- 4. 縮小投影物鏡；末片是平底，直接面對晶圓 -->
          <rect x="${cx - barrel}" y="190" width="${barrel * 2}" height="${flat - 200}" rx="10" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.4"/>
          ${isImm ? shape(MAT.water, `M${cx - 104} ${flat}Q${cx - 112} ${foc - 8} ${cx - 126} ${foc}H${cx + 126}Q${cx + 112} ${foc - 8} ${cx + 104} ${flat}Z`, 1.4) : ''}
          ${lens(216, 122, 13)}${lens(300, 108, 11)}
          ${shape(LENS, `M${cx - 110} ${flat}V${flat - 10}Q${cx} ${flat - 48} ${cx + 110} ${flat - 10}V${flat}Z`, 1.4)}
          ${beam(`M${n1(cx - mField - 8)} 157H${n1(cx + mField + 8)}L${cx + 112} 216L${n1(cx + apertureGap)} 258L${n1(cx + spread)} 300L${n1(cx + exit)} ${flat - 14}V${flat}L${n1(cx + field)} ${foc}H${n1(cx - field)}L${n1(cx - exit)} ${flat}V${flat - 14}L${n1(cx - spread)} 300L${n1(cx - apertureGap)} 258L${cx - 112} 216Z`)}
          <!-- 視場兩端的主光線在光闌中心交叉，所以晶圓上的像左右相反、只有四分之一寬；到晶圓前的會聚角就是 NA -->
          ${both(s => line(`M${n1(cx + s * 8 * w)} 157L${n1(cx + s * 7 * w)} 216L${cx} 258L${n1(cx - s * 6 * w)} 300L${n1(cx - s * 2 * w)} ${flat - 12}V${foc}`, RAY, 1.4))}
          ${both(s => line(`M${n1(cx + s * reach)} ${flat}L${cx} ${foc}`, RAY, 1.4))}
          ${box('dark', cx - stop, 253, n1(stop - apertureGap), 10, 1)}${box('dark', n1(cx + apertureGap), 253, n1(stop - apertureGap), 10, 1)}
          ${line(`M${cx + stop + 1} 258H${edge(182)}`, SLATE, 1.1)}${label(lx, 262, rows(lx, 262, lang === 'en' ? `NA Aperture Stop${wrap(' ', '\n')}(${customNA.toFixed(2)})` : `數值孔徑光闌${wrap('', '\n')}（NA = ${customNA.toFixed(2)}）`), '#075985')}
          ${narrow ? label(lx, 206, rows(lx, 206, lang === 'en' ? t.ch04_proj_lens.replace(' Column (', '\nColumn\n(') : t.ch04_proj_lens.replace('（', '\n（'), 15))
            : `<text x="${cx - 172}" y="238" text-anchor="end" fill="#334155" font-size="13"><tspan x="${cx - 172}">${t.ch04_proj_lens.replace(/ ?([(（])/, ` </tspan><tspan x="${cx - 172}" dy="17">$1`)}</tspan></text>`}
          ${line(narrow ? `M${cx + barrel + 1} 202H${edge(0)}` : `M${cx - 166} 242H${cx - 144}`, SLATE, 1.1)}

          <!-- 5. 浸潤水層：上面貼住鏡頭、下面貼住光阻 -->
          ${isImm ? `${line(`M${cx + 108} ${foc - 23}H${edge(182)}`, '#0e7490', 1.1)}${label(lx, foc - 19, narrow ? svgTextLines(lang === 'en' ? t.ch04_imm_water.replace('Water ', 'Water\n').replace(' (', '\n(') : t.ch04_imm_water.replace('（', '\n（'), lx, foc - (lang === 'en' ? 49 : 34), 15) : svgTextLines(t.ch04_imm_water.replace('Water ', 'Water\n'), lx, lang === 'en' ? foc - 35 : foc - 19, 16), '#075985', 'font-weight="700"')}` : ''}

          <!-- 6. 光阻、晶圓與載台；光阻裡三條線是光罩圖形的四分之一 -->
          ${box('res', cx - resist, foc, resist * 2, 12)}${bars(foc, 12, 1, ['#92400e', ''])}
          ${box('si', cx - resist, foc + 12, resist * 2, 11)}
          ${box('steel', mid - half, foc + 23, half * 2, 34, 4)}
          ${label(mid, foc + 45, `${t.ch04_wafer_stage} [R = ${calcR} nm]`, '#0f172a', 'text-anchor="middle" font-weight="700"')}
          <!-- 焦深：以光阻中央為準上下各 DOF，與線寬同一比例 -->
          ${line(`M${cx + resist + 2} ${foc + 6}H${brk + 1}`, TEAL, 1.1, '3 3')}
          ${line(`M${brk} ${n1(foc + 6 - calcDOF / unit)}h12m-6 0V${n1(foc + 6 + calcDOF / unit)}m-6 0h12`, TEAL, 1.6)}
          ${label(brk + 19, foc + 11, rows(brk + 19, foc + 2, lang === 'en' ? `Focus DOF:${wrap(' ', '\n')}±${calcDOF} nm` : `焦深範圍：${wrap('', '\n')}±${calcDOF} nm`, 15), '#115e59', 'font-weight="700"')}`;
      };
      viewportHtml = `
        <svg viewBox="0 0 800 460" xmlns="http://www.w3.org/2000/svg" data-phone="0 10 400 436" role="img" aria-label="${lang === 'en' ? 'Scanner Optical Path 4x Reduction' : '曝光機 4:1 投影縮放光路示意'}" data-optics="refractive">
          <g class="wide-only">${drawOptics()}</g><g class="phone-only" data-piece="0">${drawOptics(true)}</g>
        </svg>
      `;

      if (isEUV) {
        const en = lang === 'en';
        const scaleLabel = activeOpticalMode === 'high_na' ? '4× / 8×' : '4× / 4×';
        // 2.37.4：EUV 全反射光路。Sn 液滴＋CO₂ 驅動雷射產生電漿 → 收集鏡 → 中間焦點 → 照明反射鏡 → 反射式光罩（主光線約 6° 斜入射）
        // → 投影反射鏡 → 晶圓。鏡面方向由入射、出射光線的角平分線計算，確保畫出的反射幾何正確；沒有透射式透鏡或透射式光罩。
        const mirror = (P, A, B, len = 46) => {
          const u = (Q) => { const dx = Q[0] - P[0], dy = Q[1] - P[1], d = Math.hypot(dx, dy); return [dx / d, dy / d]; };
          const a = u(A), b = u(B);
          let nx = a[0] + b[0], ny = a[1] + b[1];
          const nd = Math.hypot(nx, ny); nx /= nd; ny /= nd;
          const tx = -ny, ty = nx, h = len / 2;
          const seg = (off, w, c) => `<path d="M${(P[0] - tx * h - nx * off).toFixed(1)},${(P[1] - ty * h - ny * off).toFixed(1)} L${(P[0] + tx * h - nx * off).toFixed(1)},${(P[1] + ty * h - ny * off).toFixed(1)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
          return seg(5, 7, '#94a3b8') + seg(1.2, 2.4, '#0369a1');
        };
        const ray = (pts) => `<path d="M${pts.map(q => q.join(',')).join(' L')}" fill="none" stroke="${RAY}" stroke-width="2" stroke-linejoin="round"/>`;
        // narrow：手機直排的 400 寬版。同一套反射幾何，光源在左、光罩在上、晶圓在右下，折線收窄；說明文字移到最下方。
        const drawEuv = (narrow = false) => {
        const key = narrow ? 'P' : '';
        const arrowAt = (A, B) => { const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2; return `<path d="M${A[0]},${A[1]} L${mx.toFixed(1)},${my.toFixed(1)}" fill="none" stroke="${RAY}" stroke-width="2" marker-end="url(#ch04EuvArrow${key})"/>`; };
        const [PL, IF, I1, I2, MK, P1, P2, P3, P4, WF] = narrow
          ? [[84, 276], [140, 276], [180, 382], [144, 196], [160, 58], [175, 180], [197, 106], [206, 428], [318, 380], [318, 452]]
          : [[118, 300], [240, 300], [330, 388], [430, 252], [446, 92], [463, 262], [488, 172], [508, 340], [664, 278], [664, 386]];
        const [sx, sy] = PL, [mx, my] = MK, [fx, fy] = WF; // 光源、光罩、晶圓三組零件跟著各自的中心走
        const [noteX, noteY] = narrow ? [246, 160] : [606, 146], wf = narrow ? 60 : 80, dofX = fx + (narrow ? 67 : 85), T = (x, y, text, color = '#0f172a', attrs = 'font-weight="700"') => `<text x="${x}" y="${y}" fill="${color}" font-size="13" ${attrs}>${text}</text>`;
        const path = [IF, I1, I2, MK, P1, P2, P3, P4, WF];
        // 末片反射鏡是以 P3 與晶圓焦點為兩焦點的橢圓弧，P3 發散的光反射後全部收到晶圓上一點；光錐以鉛直線為軸，半角就是 asin(NA)，
        // 所以 NA 越大，鏡面越寬、光錐越開。焦深帶與括號以光阻為中心、上下各 DOF，畫面 1 單位等於 4 nm
        const gap = [P3[0] - WF[0], P3[1] - WF[1]], D = Math.hypot(...gap), C = Math.hypot(P4[0] - WF[0], P4[1] - WF[1]) + Math.hypot(P4[0] - P3[0], P4[1] - P3[1]);
        const onMirror = (a, off = 0) => { const ux = Math.sin(a), uy = -Math.cos(a), r = (C * C - D * D) / (2 * (C - ux * gap[0] - uy * gap[1])) + off; return [n1(WF[0] + ux * r), n1(WF[1] + uy * r)]; };
        const cone = Math.asin(customNA), arc = (a, off) => Array.from({ length: 25 }, (_, i) => onMirror(-a + (2 * a * i) / 24, off).join(' ')).join('L');
        const dofH = calcDOF / 4, dofY = WF[1] + 3.5;
        const laser0 = narrow ? 4 : 30, laserY = sy + (narrow ? 168 : 98), plasma = narrow ? [50, 360] : [112, 350];
        return `
            <defs><marker id="ch04EuvArrow${key}" viewBox="0 0 8 8" markerWidth="5.5" markerHeight="5.5" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="${RAY}"/></marker><marker id="ch04LaserArrow${key}" viewBox="0 0 8 8" markerWidth="5" markerHeight="5" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="#b45309"/></marker></defs>
            ${narrow ? '' : '<rect x="24" y="20" width="752" height="420" rx="12" fill="#ffffff" stroke="#94a3b8" stroke-width="1.4"/>'}
            <text x="${narrow ? 4 : 45}" y="${narrow ? 15 : 49}" fill="#0f172a" font-size="14" font-weight="700">${en ? 'Vacuum · all-reflective optics' : '真空環境・全反射式光學'}</text>
            ${narrow ? '' : `<text x="45" y="${en ? 65 : 69}" fill="#475569" font-size="13">${en ? 'Simplified path; mirror count, angles and<tspan x="45" dy="15">sizes are not to scale</tspan>' : '簡化光路；鏡面數量、角度與尺寸非按比例'}</text>`}
            <!-- 光源：Sn 液滴產生器、CO₂ 驅動雷射、電漿、收集鏡 -->
            <rect x="${sx - 14}" y="${sy - 150}" width="28" height="22" rx="3" fill="#e2e8f0" stroke="#64748b"/>
            ${T(narrow ? sx : sx + 22, narrow ? sy - 157 : sy - 138, en ? 'Sn droplets' : 'Sn 液滴', '#0f172a', `font-weight="700"${narrow ? ' text-anchor="middle"' : ''}`)}
            ${[-110, -86, -62, -38].map(d => `<circle cx="${sx}" cy="${sy + d}" r="3" fill="#e5e7eb" stroke="#6b7280" stroke-width="1.4"/>`).join('')}
            <path d="M${laser0},${sy} L${sx - 12},${sy}" fill="none" stroke="#b45309" stroke-width="2.5" marker-end="url(#ch04LaserArrow${key})"/>
            <path d="M${laser0 + 6},${sy + 4} L${laser0 + 6},${laserY - 14}" stroke="#b45309" stroke-width="1" stroke-dasharray="3 3"/>
            <text x="${laser0}" y="${laserY}" fill="#b45309" font-size="13" font-weight="700" text-anchor="start">${rows(laser0, laserY, en ? `CO₂ drive laser${narrow ? '\n' : ' '}(through collector center)` : `CO₂ 驅動雷射${narrow ? '\n' : ''}（穿過收集鏡中心）`)}</text>
            <path d="M${sx - 34},${sy - 64} Q${sx - 78},${sy} ${sx - 34},${sy + 64}" fill="none" stroke="#94a3b8" stroke-width="8" stroke-linecap="round"/>
            <path d="M${sx - 30},${sy - 64} Q${sx - 73},${sy} ${sx - 30},${sy + 64}" fill="none" stroke="#0369a1" stroke-width="2.4"/>
            ${ray([PL, [sx - 54, sy - 38], IF])}${ray([PL, [sx - 54, sy + 38], IF])}
            <circle cx="${sx}" cy="${sy}" r="9" fill="#f59e0b" opacity="0.35"/><circle cx="${sx}" cy="${sy}" r="5" fill="#f59e0b"/>
            ${narrow ? line(`M${sx - 9} ${sy + 10}L58 ${plasma[1] - 13}`, SLATE, 1) : ''}
            ${T(...plasma, en ? 'Sn plasma' : 'Sn 電漿')}
            ${T(plasma[0], plasma[1] + 16, `λ = ${cur.lambda} nm`, '#1d4ed8', '')}
            <text x="${narrow ? 4 : 40}" y="${sy - (en ? 89 : 74)}" fill="#0f172a" font-size="13" font-weight="700">${en ? `Collector<tspan x="${narrow ? 4 : 40}" dy="15">mirror</tspan>` : '收集鏡'}</text>
            <circle cx="${IF[0]}" cy="${IF[1]}" r="3.5" fill="#075985"/>
            ${narrow ? (en ? T(74, 325, rows(74, 325, 'Intermediate\nfocus', 15), '#0f172a', '') : T(151, 318, '中間焦點', '#0f172a', 'text-anchor="end"')) : T(IF[0] + 10, IF[1] - 10, en ? 'Intermediate focus' : '中間焦點', '#0f172a', 'text-anchor="start"')}
            <!-- 照明、光罩、投影、晶圓 -->
            <rect x="${fx - wf - (narrow ? 8 : 12)}" y="${n1(dofY - dofH)}" width="${narrow ? 135 : 184}" height="${n1(2 * dofH)}" fill="#99f6e4" fill-opacity="0.45"/>
            ${beam(`M${P3.join(' ')}L${arc(cone, 0)}Z`)}<path d="M${WF.join(' ')}L${arc(cone, 0)}Z" fill="#60a5fa" fill-opacity="0.42"/>
            ${line(`M${onMirror(-cone).join(' ')}L${WF.join(' ')}L${onMirror(cone).join(' ')}`, RAY, 1.6)}
            ${ray(path)}
            ${arrowAt(IF, I1)}${arrowAt(I1, I2)}${arrowAt(I2, MK)}${arrowAt(MK, P1)}${arrowAt(P1, P2)}${arrowAt(P2, P3)}${arrowAt(P3, P4)}${arrowAt(P4, WF)}
            ${mirror(I1, IF, I2, narrow ? 34 : 46)}${mirror(I2, I1, MK, 30)}
            ${narrow ? (en ? T(111, 405, rows(111, 405, 'Illuminator\nmirrors', 15)) : T(184, 405, '照明反射鏡', '#0f172a', 'font-weight="700" text-anchor="end"')) : T(I1[0] + 24, I1[1] + 20, en ? 'Illuminator mirrors' : '照明反射鏡')}
            <rect x="${mx - 54}" y="${my - 30}" width="112" height="18" fill="#e2e8f0" stroke="#64748b"/>
            <path d="${[-10, -7, -4].map(d => `M${mx - 54},${my + d} L${mx + 58},${my + d}`).join(' ')}" stroke="#0369a1" stroke-width="1.6"/>
            ${[-44, -26, 24, 42].map(d => `<rect x="${mx + d}" y="${my - 3}" width="8" height="5" fill="${CHROME[0]}"/>`).join('')}
            <path d="M${mx},${my} L${mx},${my + 60}" stroke="#64748b" stroke-width="1" stroke-dasharray="3 3"/>
            <text x="${mx - (narrow ? 16 : 14)}" y="${my + 42}" text-anchor="end" fill="#92400e" font-size="13" font-weight="700">≈6°</text>
            ${narrow ? T(224, 40, en ? 'Reflective mask' : '反射式光罩') + T(224, 56, rows(224, 56, en ? 'Mo/Si multilayer + absorber\noblique incidence,\nchief ray ≈6°' : 'Mo/Si 多層膜＋吸收層\n斜入射，主光線約 6°', 15), '#475569', '')
              : T(516, 70, en ? 'Reflective mask' : '反射式光罩') + T(516, 86, en ? 'Mo/Si multilayer + absorber' : 'Mo/Si 多層膜＋吸收層', '#475569', '') + T(516, 101, en ? 'oblique incidence, chief ray ≈6°' : '斜入射，主光線約 6°', '#475569', '')}
            ${mirror(P1, MK, P2, 30)}${mirror(P2, P1, P3, narrow ? 38 : 46)}${mirror(P3, P2, P4, narrow ? 28 : 34)}
            ${line(`M${arc(cone + 0.04, 5)}`, '#94a3b8', 7)}${line(`M${arc(cone + 0.04, 1.2)}`, '#0369a1', 2.4)}
            ${T(noteX, noteY, en ? 'Projection mirrors' : '投影反射鏡組')}
            ${T(noteX, noteY + 22, `NA = ${customNA.toFixed(2)}`, '#475569', '')}
            ${T(noteX, noteY + 40, scaleLabel, '#0f766e')}
            ${T(noteX, noteY + 58, en ? 'demag. (x / y)' : '縮小倍率 (x / y)', '#475569', '')}
            ${box('res', fx - wf, fy, wf * 2, 7)}${box('si', fx - wf, fy + 7, wf * 2, 7)}
            <rect x="${narrow ? fx - 64 : 574}" y="${fy + 14}" width="${narrow ? 128 : 172}" height="26" rx="4" fill="#e2e8f0" stroke="#64748b"/>
            <!-- 焦深括號 -->
            ${line(`M${dofX} ${n1(dofY - dofH)}h${narrow ? 12 : 14}m-${narrow ? 6 : 7} 0V${n1(dofY + dofH)}m-${narrow ? 6 : 7} 0h${narrow ? 12 : 14}`, TEAL, 2)}
            <text x="${narrow ? 398 : 756}" y="${n1(dofY - dofH - 7)}" text-anchor="${narrow ? 'end' : 'middle'}" fill="#115e59" font-size="13" font-weight="700">DOF</text>
            <text x="${narrow ? fx : 660}" y="${fy + 32}" text-anchor="middle" fill="#0f172a" font-size="13" font-weight="700">${en ? 'Resist / wafer stage' : '光阻／晶圓載台'}</text>
            ${narrow ? T(noteX, noteY + 82, svgTextLines(`R = ${calcR} nm ·\nDOF = ±${calcDOF} nm`, noteX, noteY + 82, 17), '#0f172a', '')
              : `${T(45, en ? 98 : 92, `R = ${calcR} nm · DOF = ±${calcDOF} nm`, '#0f172a', '')}
            ${T(45, en ? 114 : 110, noLens, '#475569', '')}`}`;
        };
        const noLens = en ? 'No transmissive lens, transmissive mask or immersion water' : '無透射式透鏡、無透射式光罩、無浸潤水層';
        viewportHtml = `
          <svg viewBox="0 0 800 460" xmlns="http://www.w3.org/2000/svg" data-phone="0 0 400 496; =; 0 500 400 38" role="img" aria-label="${en ? 'Reflective EUV optical path: tin plasma source, collector, illuminator mirrors, reflective mask at about 6 degrees, projection mirrors, wafer' : 'EUV 反射式光路：錫電漿光源、收集鏡、照明反射鏡、約 6° 斜入射的反射式光罩、投影反射鏡、晶圓'}" data-optics="reflective">
            <g class="wide-only">${drawEuv()}</g><g class="phone-only" data-piece="0">${drawEuv(true)}</g>
            <g class="phone-only" data-piece="1">${label(4, 514, en ? 'Simplified path; mirror count, angles and sizes are not to scale' : '簡化光路；鏡面數量、角度與尺寸非按比例', '#475569')}${label(4, 532, noLens, '#475569')}</g>
          </svg>`;
      }

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch04_metric_res}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-teal);">${calcR} nm</div>
          <div class="eng-obj-metric-note">R = k₁·(λ/NA) · k₁=${customK1.toFixed(2)}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch04_metric_dof}</div>
          <div class="eng-obj-metric-value">±${calcDOF} nm</div>
          <div class="eng-obj-metric-note">DOF = ±0.5·(λ/NA²)</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch04_metric_na}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">${customNA.toFixed(2)}</div>
          <div class="eng-obj-metric-note">${isImm ? (lang === 'en' ? 'Immersion Water (n=1.44)' : '浸潤式超純水層（n=1.44）') : (isEUV ? (lang === 'en' ? 'Mo/Si Reflective Optics' : 'Mo/Si 多層膜反射光學') : (lang === 'en' ? 'Standard Dry Air Lens' : '標準乾式空氣透鏡'))}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch04_metric_scale}</div>
          <div class="eng-obj-metric-value">${cur.scale}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? 'Reticle to Wafer Magnification' : '光罩對晶圓投影縮小倍率'}</div>
        </div>
      `;

      footerNote = t.ch04_formula_note;
    } else if (activeTab === 'pr') {
      controlsHtml = `
        <div class="eng-obj-tab-group" role="group" aria-label="${lang === 'en' ? 'Photoresist type' : '光阻類型'}">
          <button type="button" class="eng-obj-tab ${activePRMode === 'pos' ? 'is-active' : ''}" data-prmode="pos" aria-pressed="${activePRMode === 'pos'}">${t.ch04_pr_pos}</button>
          <button type="button" class="eng-obj-tab ${activePRMode === 'neg' ? 'is-active' : ''}" data-prmode="neg" aria-pressed="${activePRMode === 'neg'}">${t.ch04_pr_neg}</button>
          <button type="button" class="eng-obj-tab ${activePRMode === 'car' ? 'is-active' : ''}" data-prmode="car" aria-pressed="${activePRMode === 'car'}">${t.ch04_pr_car}</button>
        </div>
      `;

      const isPos = activePRMode === 'pos';
      const isCar = activePRMode === 'car';

      // 化學增幅光阻的去保護區溶於 TMAH，和正光阻一樣是照光區被溶掉
      const opens = isPos || isCar;
      const [UNEXP, EXP, NET] = [MAT.res, ['#bfdbfe', '#1d4ed8'], ['#99f6e4', '#0f766e']];
      const changed = opens ? EXP : NET;
      // narrow：手機直排的版本。三張卡片上下疊，標題與說明放左欄、實物放右欄；光罩與噴嘴往光阻靠近 m，省下高度。
      const drawSteps = (narrow = false) => {
      const m = narrow ? 66 : 0, key = narrow ? 'P' : '', bh = narrow ? 32 : 42, at = (x, y, text, gap = 16) => svgTextLines(text, x, y, gap);
      const top = 236, thick = 66, L = 91, W = 64; // 卡片內座標：光阻頂面、厚度、開口左緣與寬度
      // 高分子鏈：未照光是長鏈；照光後正光阻斷成短鏈、負光阻之間長出交聯
      const chain = (x, y, len, color, breaks) => line(Array.from({ length: Math.round(len / 9) }, (_, i) => `${i && !(breaks && i % 2 === 0) ? '' : `M${n1(x + i * 9)} ${y}`}q2.25 -4 4.5 0t4.5 0`).join(''), color, 1.2);
      const chainY = [248, 262, 276, 290];
      const sideChains = chainY.map((y, i) => chain(20 + (i % 2) * 3, y, 63, '#b45309') + chain(161 + (i % 2) * 3, y, 63, '#b45309')).join('');
      const acids = [[102, 256], [122, 249], [141, 260], [110, 278], [131, 284], [146, 292]];
      const inside = (wide, baked) => {
        const x = 123 - wide / 2, len = wide - 8, ink = opens ? '#1d4ed8' : '#0f766e';
        const chains = chainY.map((y, i) => chain(x + 4, y, len, ink, opens && (baked || !isCar))).join('');
        const links = !opens ? chainY.slice(1).flatMap((y, i) => (baked ? [0, 1, 2, 3, 4] : [0, 2, 4]).map(k => line(`M${n1(x + 9 + k * (len - 10) / 4)} ${y - 13}V${y - 1}`, ink, 1.5))).join('') : '';
        const h = isCar ? acids.map(([ax, ay]) => dot(['#ede9fe', VIOLET], ax, ay, 3.6, 1.4)).join('') : '';
        return box(changed, x, top, wide, thick) + chains + links + h;
      };
      const base = (y => `${box('si', 12, y, 222, bh)}${label(123, y + (narrow ? 21 : 26), lang === 'en' ? 'Si substrate' : '矽基板', '#0f172a', 'text-anchor="middle"')}`)(top + thick);
      const chuck = box('steel', 40, top + thick + bh, 166, 14, 2) + box('steel', 108, top + thick + bh + 14, 30, narrow ? 12 : 22);
      const card = (x, title, color, body) => `<g transform="translate(${x}, 12)">${box(['#ffffff', '#94a3b8'], 0, 0, 246, 392, 8)}<text x="123" y="28" text-anchor="middle" fill="${color}" font-size="13.5" font-weight="700">${title}</text>${body}</g>`;
      const note = text => narrow ? '' : label(123, 50, text, '#334155', 'text-anchor="middle"');
      const drop = (x, y, h) => `<path d="M${x} ${y}V${y + h}" stroke="${MAT.water[1]}" stroke-width="1.6" stroke-linecap="round"/>`;

      const exposeName = lang === 'en' ? (isCar ? 'PAG\ngenerates H⁺' : (isPos ? 'Exposed area\nchanges\nchemically' : 'Cross-linking')) : (isCar ? 'PAG 產酸 H⁺' : (isPos ? '照光區化學\n性質改變' : '交聯聚合'));
      const bakeName = lang === 'en' ? (isCar ? '1 H⁺ catalyzes\n100+ bonds' : (isPos ? 'Solubility-\nmultiplied\nregion' : 'Insoluble\ncross-linked\nregion')) : (isCar ? '1 個 H⁺\n催化 100+ 鍵' : (isPos ? '溶解度\n倍增區' : '耐溶\n交聯區'));
      const exposeEnd = lang === 'en' ? -46 : isCar ? -56 : isPos ? -69 : -82; // 窄版引線從說明文字的右端開始
      const bakeLines = bakeName.split('\n').length;

      // 步驟 1：光從石英板上方照下來，只有鉻的開口讓光到達光阻
      const expose = `
        ${[24, 57, 189, 222].map(x => go(x, 66 + m, x, 88 + m, RAY, 1.8)).join('')}
        ${label(123, 58 + m, lang === 'en' ? 'Mask opening' : '光罩開口', '#334155', 'text-anchor="middle"')}
        ${beam(`M${L} ${66 + m}H${L + W}V${top}H${L}Z`)}
        ${box('glass', 12, 92 + m, 222, 16, 1)}${box(CHROME, 12, 108 + m, L - 12, 8)}${box(CHROME, L + W, 108 + m, 234 - L - W, 8)}
        <g class="anim-beam" stroke="${RAY}" stroke-width="1.8">${[107, 123, 139].map(x => `<line x1="${x}" y1="${(x === 123 ? 68 : 66) + m}" x2="${x}" y2="${top - 10}"/>`).join('')}</g>
        ${[107, 123, 139].map(x => `<path d="M${x} ${top - 1}l-4.5 -10h9Z" fill="${RAY}"/>`).join('')}
        ${box(UNEXP, 12, top, 222, thick)}${sideChains}${inside(W, false)}
        ${line(narrow ? `M${exposeEnd} 212H78L${L + 10} ${top + 12}` : `M${L - 14} ${148 + exposeName.split('\n').length * 16}L${L + 10} ${top + 12}`, SLATE, 1.1)}
        <text x="${narrow ? -140 : 10}" y="${narrow ? 207 : 152}" fill="#0f172a" font-size="13" font-weight="700">${narrow ? at(-140, exposeName.includes('\n') ? 207 : 216, exposeName) : svgTextLines(exposeName, 10, 152, 16)}</text>
        ${base}${chuck}`;

      // 步驟 2：熱板從底下加熱（晶圓略為架高）；放大圈看照光區邊界上的化學變化
      const zoomX = narrow ? -74 : 72, zoomY = narrow ? 308 : 122, R = 54;
      const nameY = narrow ? 212 - (bakeLines - 1) * 16 : 112;
      const zoom = `<g clip-path="url(#ch04PebZoom${key})">
          ${box([UNEXP[0], ''], zoomX - R, zoomY - R, 30, R * 2)}${box([changed[0], ''], zoomX - R + 30, zoomY - R, R * 2, R * 2)}
          ${line(`M${zoomX - R + 30} ${zoomY - R}v${R * 2}`, changed[1], 1.4, '4 3')}
          ${[-34, -12, 12, 34].map((dy, i) => line(`M${zoomX - R} ${zoomY + dy}q6 -9 12 0t12 0t12 0${opens ? 'M' + (zoomX - 10) + ' ' + (zoomY + dy) : ''}q6 -9 12 0t12 0${opens ? 'M' + (zoomX + 24) + ' ' + (zoomY + dy) : ''}q6 -9 12 0t12 0t12 0`, i < 0 ? '' : changed[1], 1.8)).join('')}
          ${!opens ? [[-14, -34], [10, -34], [32, -34], [-4, -12], [20, -12], [-14, 12], [10, 12], [32, 12]].map(([dx, dy]) => line(`M${zoomX + dx} ${zoomY + dy - 2}v24`, changed[1], 2.2)).join('') : ''}
          ${isCar ? `${line(`M${zoomX - 6} ${zoomY + 26}Q${zoomX - 16} ${zoomY + 8} ${zoomX - 2} ${zoomY - 2}T${zoomX + 14} ${zoomY - 26}T${zoomX + 34} ${zoomY - 6}`, VIOLET, 1.8, '4 3')}
            ${[[-13, 12], [6, -13], [20, -32], [36, -13]].map(([dx, dy]) => dot(['#ffffff', VIOLET], zoomX + dx, zoomY + dy, 4, 1.6)).join('')}
            ${dot(['#6d28d9', '#4c1d95'], zoomX - 5, zoomY + 28, 8)}${line(`M${zoomX - 9} ${zoomY + 28}h8m-4 -4v8`, '#ffffff', 1.8)}` : ''}
        </g>`;
      const link = line(narrow ? `M${L - 5} ${top + 9}L${zoomX + 25} ${zoomY - 48}M${L - 7} ${top + 25}L${zoomX + 46} ${zoomY + 28}` : `M${L - 10} ${top + 8}L${zoomX - 50} ${zoomY + 20}M${L + 6} ${top + 10}L${zoomX + 48} ${zoomY + 25}`, narrow ? '#334155' : '#94a3b8', 1, '4 3');
      const bake = `
        <defs><clipPath id="ch04PebZoom${key}"><circle cx="${zoomX}" cy="${zoomY}" r="${R}"/></clipPath></defs>
        ${note(lang === 'en' ? (isCar ? 'Acid-catalyzed chain reaction' : 'Uniform thermal diffusion') : (isCar ? '酸催化連鎖放大反應' : '熱致化學均勻擴散'))}
        ${narrow ? '' : link}
        ${zoom}${dot(['none', '#334155'], zoomX, zoomY, R, 1.6)}
        <text x="140" y="${nameY}" fill="#0f172a" font-size="13" font-weight="700">${svgTextLines(bakeName, 140, nameY, 16)}</text>
        ${line(`M160 ${nameY + 8 + (bakeLines - 1) * 16}L140 ${top - 2}`, SLATE, 1.1)}
        ${box(UNEXP, 12, top, 222, thick)}${sideChains}${inside(W + 8, true)}
        ${line(`M${L} ${top}v${thick}M${L + W} ${top}v${thick}`, '#0f172a', 1.1, '3 3')}
        ${narrow ? link : ''}${dot(['none', '#334155'], L - 2, top + 17, 9, 1.4)}
        ${base}
        ${box('hot', 12, top + thick + bh + 20, 222, 18, 3)}
        <g class="anim-heat">${[42, 82, 123, 164, 204].map(x => line(`M${x} ${top + thick + bh + 17}q-3 -3.5 0 -7t0 -7`, WARM, 1.8)).join('')}</g>`;

      // 步驟 3：顯影液鋪滿表面，溶掉可溶的部分並帶走
      const drop0 = narrow ? 48 : 0; // 噴嘴往下移的量
      const kept = opens ? box(UNEXP, 12, top, L - 12, thick) + box(UNEXP, L + W, top, 234 - L - W, thick) + sideChains : box(NET, L, top, W, thick);
      const gone = opens ? [[108, 262], [138, 252], [120, 226], [146, 214], [98, 212]] : [[34, 262], [58, 244], [30, 226], [188, 258], [214, 240], [196, 218], [76, 214]];
      const develop = `
        ${note(lang === 'en' ? (opens ? 'Exposed dissolves · opening' : 'Unexposed dissolves · island') : (opens ? '光照區溶解 · 留下開口' : '未照光區溶解 · 留下立柱'))}
        ${shape('steel', `M112 ${64 + drop0}H134V${104 + drop0}L128 ${114 + drop0}H118L112 ${104 + drop0}Z`)}
        ${shape(MAT.water, `M119 ${114 + drop0}H127V196Q176 197 226 203Q238 206 238 214V${top + thick}H8V214Q8 206 20 203Q70 197 119 196Z`, 1.4)}
        <g class="anim-liquid-flow">${narrow ? drop(123, 172, 14) : drop(123, 124, 14) + drop(123, 150, 14)}</g>
        ${kept}
        ${gone.map(([x, y]) => line(`M${x - 6} ${y}q3 -5 6 0t6 0`, opens ? '#1d4ed8' : '#b45309', 1.8)).join('')}
        ${opens ? go(152, 212, 196, 210, TEAL, 1.8) + go(94, 212, 50, 210, TEAL, 1.8) : go(204, 212, 232, 210, TEAL, 1.8) + go(42, 212, 14, 210, TEAL, 1.8)}
        ${label(123, opens ? 288 : 274, svgTextLines(lang === 'en' ? (opens ? 'Opening' : 'Island') : (opens ? '開口區' : '保留\n立柱'), 123, opens ? 288 : lang === 'en' ? 274 : 266, 17).replace(narrow ? '> <' : '', narrow ? '><' : ''), '#0f172a', `text-anchor="middle" font-weight="700"`)}
        ${base}${chuck}`;

      const en = lang === 'en', names = narrow
        ? [en ? '1. Exposure' : '1. 曝光照射', en ? '2. PEB (~110°C)' : '2. 曝後烘烤\n（PEB ~110°C）', en ? '3. Develop\n(TMAH 2.38%)' : '3. 顯影洗淨\n（TMAH 2.38%）']
        : [en ? '1. Exposure' : '1. 曝光照射', en ? '2. PEB (~110°C)' : '2. 曝後烘烤（PEB ~110°C）', en ? '3. Develop (TMAH 2.38%)' : '3. 顯影洗淨（TMAH 2.38%）'];
      if (!narrow) return card(16, names[0], '#1d4ed8', expose) + card(277, names[1], '#9a3412', bake) + card(538, names[2], '#115e59', develop);
      const bakeNote = en ? (isCar ? 'Acid-catalyzed\nchain reaction' : 'Uniform thermal\ndiffusion') : (isCar ? '酸催化連鎖\n放大反應' : '熱致化學均勻擴散');
      const developNote = en ? (opens ? 'Exposed dissolves ·\nopening' : 'Unexposed\ndissolves · island') : (opens ? '光照區溶解 ·\n留下開口' : '未照光區溶解 ·\n留下立柱');
      // 每張卡片：高度、實物往上移多少、左欄說明的位置
      return [[0, 268, 106, names[0], '#1d4ed8', expose, '', 0], [274, 224, 158, names[1], '#9a3412', bake, bakeNote, en ? 44 : 60], [504, 262, 102, names[2], '#115e59', develop, developNote, 66]]
        .map(([y, h, up, name, color, body, text, ty]) => `<g transform="translate(2, ${y + 2})">${box(['#ffffff', '#94a3b8'], 0, 0, 396, h, 8)}<text x="12" y="24" fill="${color}" font-size="13.5" font-weight="700">${at(12, 24, name, 17)}</text>${text ? label(12, ty, at(12, ty, text)) : ''}<g transform="translate(152, ${-up})">${body}</g></g>`).join('');
      };

      viewportHtml = `
        <svg viewBox="0 0 800 416" xmlns="http://www.w3.org/2000/svg" data-phone="0 0 400 770" role="img" aria-label="${lang === 'en' ? 'Photoresist Mechanism' : '光阻光化學反應機制'}">
          <g class="wide-only">${drawSteps()}</g><g class="phone-only" data-piece="0">${drawSteps(true)}</g>
        </svg>
      `;

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Developer" : "顯影液規格"}</div>
          <div class="eng-obj-metric-value">2.38% TMAH</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Strong alkaline aqueous tetramethylammonium hydroxide" : "氫氧化四甲基銨強鹼水溶液"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Contrast (γ)" : "對比度（γ）"}</div>
          <div class="eng-obj-metric-value">&gt; 12.0</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Key metric for steep sidewall profiles" : "高陡直度側壁輪廓必備指標"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Line edge / width roughness (LER / LWR)" : "線邊／線寬粗糙度（LER / LWR）"}</div>
          <div class="eng-obj-metric-value">&lt; 1.2 nm</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Affected by acid diffusion length and photon shot noise" : "受酸擴散長度與光子散粒噪聲影響"}</div>
        </div>
      `;

      footerNote = lang === 'en' ? "Chemically amplified resist (CAR) uses a small amount of photoacid generator (PAG) to trigger chain deprotection reactions during post-exposure bake, increasing photon sensitivity by hundreds of times. It is a key technique for addressing limited EUV source power below 7nm." : '化學增幅型抗蝕劑 (CAR) 透過微量 PAG 光酸產生劑引發後烘烤連鎖脫保護反應，將光量子靈敏度提升數百倍，是 7nm 以下極紫外光 (EUV) 微影克服光源功率不足的關鍵技術。';
    } else {
      // Step-and-Scan Slit
      controlsHtml = '';
      // 畫面 1.25 單位等於 1 mm，縱深壓成 0.42 倍：晶圓直徑 300 mm、曝光區 33 × 26 mm、光罩圖形是它的 4 倍，
      // 所以光罩走過的距離與速度箭頭都是晶圓的 4 倍。狹縫固定在光軸上，動的是上下兩個載台。
      const en = lang === 'en';
      // narrow：手機直排的 400 寬版，比例尺由 1.25 縮成 1.1，標籤移到各載台上下的空白處。
      const drawScan = (narrow = false) => {
      const cx = narrow ? 200 : 330, K = 0.42, u = narrow ? 1.1 : 1.25, key = narrow ? 'P' : '', cls = narrow ? '-p' : '';
      const fw = 33 * u, fh = 26 * u * K, rw = fw * 4, rh = fh * 4, slit = 8 * u;
      const ry = narrow ? 110 : 104, ly = narrow ? 222 : 218, wy = narrow ? 340 : 352, RX = 150 * u, RY = RX * K, plate = 152 * u;
      const shift = fw * 0.16; // 靜止畫面停在掃過三分之二的位置
      const cols = [-4, -3, -2, -1, 0, 1, 2, 3, 4], rowsAt = [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6];
      const fields = rowsAt.flatMap(r => cols.map(c => [c, r])).filter(([c, r]) => [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]].some(([a, b]) => Math.hypot((c + a) * fw / RX, (r + b) * fh / RY) < 0.9));
      const DONE = ['#93c5fd', '#1d4ed8'], NEXT = ['#fef3c7', '#b45309'];
      const art = [[0.06, 0.12, 0.3, 0.32], [0.42, 0.12, 0.5, 0.12], [0.42, 0.34, 0.5, 0.1], [0.06, 0.58, 0.14, 0.3], [0.26, 0.58, 0.1, 0.3], [0.42, 0.56, 0.24, 0.32], [0.72, 0.56, 0.2, 0.32]]
        .map(([a, b, c, d]) => box(CHROME, cx + (a - 0.5) * rw, ry + (b - 0.5) * rh, c * rw, d * rh, 0, 0)).join('');
      const isDone = (c, r) => c > 0 || (c === 0 && r < 0); // 一欄一欄步進，已曝完的留在右邊
      return `
          <defs>
            <clipPath id="ch04ScanDone${key}"><rect x="${cx - slit / 2}" y="${wy - RY}" width="${RX}" height="${RY * 2}"/></clipPath>
            <clipPath id="ch04ScanEdge${key}"><ellipse cx="${cx}" cy="${wy}" rx="${RX - 4}" ry="${n1(RY - 2)}"/></clipPath>
          </defs>
          <style>
            @media (prefers-reduced-motion: no-preference) {
              .ch04-reticle${cls} { animation: ch04Reticle${key} 7s linear infinite; }
              .ch04-wafer${cls} { animation: ch04Wafer${key} 7s linear infinite; }
              .ch04-done${cls} { animation: ch04Done${key} 7s linear infinite; }
            }
            @keyframes ch04Reticle${key} { 0%, 4% { transform: translateX(${n1(rw / 2 + slit * 2)}px); } 70%, 82% { transform: translateX(${n1(-rw / 2 - slit * 2)}px); } 98%, 100% { transform: translateX(${n1(rw / 2 + slit * 2)}px); } }
            @keyframes ch04Wafer${key} { 0%, 4% { transform: translateX(${n1(-(rw / 2 + slit * 2) / 4)}px); } 70%, 82% { transform: translateX(${n1((rw / 2 + slit * 2) / 4)}px); } 98%, 100% { transform: translateX(${n1(-(rw / 2 + slit * 2) / 4)}px); } }
            @keyframes ch04Done${key} { 0%, 82% { opacity: 1; } 86%, 100% { opacity: 0; } }
          </style>

          <!-- 光從上方穿過固定的狹縫 -->
          ${beam(`M${cx - slit * 2} 14H${cx + slit * 2}V${ry - rh / 2}H${cx - slit * 2}Z`)}
          ${[-10, 10].map(dx => go(cx + dx, 18, cx + dx, 50, RAY, 1.8)).join('')}

          <!-- 光罩台：往左掃，速度 4v -->
          <g class="ch04-reticle${cls}" transform="translate(${n1(-shift * 4)} 0)">
            ${box('steel', cx - plate / 2 - 16, ry - 20, 26, 48, 3)}${box('steel', cx + plate / 2 - 10, ry - 20, 26, 48, 3)}
            ${box('glass', cx - plate / 2, ry - rh / 2 - 12, plate, rh + 24, 2)}${box(['#cbe5f6', '#3b82f6'], cx - plate / 2, ry + rh / 2 + 12, plate, 6, 1)}
            ${box(['#ffffff', '#64748b'], cx - rw / 2, ry - rh / 2, rw, rh)}${art}
          </g>
          <rect x="${cx - slit * 2}" y="${ry - rh / 2 - 3}" width="${slit * 4}" height="${n1(rh + 6)}" fill="#60a5fa" fill-opacity="0.45" stroke="#1d4ed8" stroke-width="2"/>

          <!-- 狹縫的光經物鏡縮成四分之一 -->
          ${beam(`M${cx - slit * 2} ${ry + rh / 2 + 25}H${cx + slit * 2}L${cx + 44} ${ly}L${cx + slit / 2} ${wy - fh / 2}V${n1(wy + fh / 2)}H${cx - slit / 2}V${wy - fh / 2}L${cx - 44} ${ly}Z`)}
          ${shape(LENS, `M${cx - 62} ${ly}Q${cx} ${ly - 28} ${cx + 62} ${ly}Q${cx} ${ly + 28} ${cx - 62} ${ly}Z`, 1.4)}
          ${box('dark', cx - 82, ly - 7, 20, 14, 2)}${box('dark', cx + 62, ly - 7, 20, 14, 2)}
          ${line(`M${cx - slit * 2} ${ry + rh / 2 + 25}L${cx - 34} ${ly - 4}M${cx + slit * 2} ${ry + rh / 2 + 25}L${cx + 34} ${ly - 4}M${cx - 34} ${ly + 6}L${cx + slit / 2} ${wy - fh / 2}M${cx + 34} ${ly + 6}L${cx - slit / 2} ${wy - fh / 2}`, RAY, 1.2)}

          <!-- 晶圓台：往右掃，速度 v；一次曝一個曝光區，再步進到下一個 -->
          <g class="ch04-wafer${cls}" transform="translate(${n1(shift)} 0)">
            ${shape('si', `M${cx - RX} ${wy}V${wy + 8}A${RX} ${n1(RY)} 0 0 0 ${cx + RX} ${wy + 8}V${wy}Z`)}${oval('si', cx, wy, RX, n1(RY))}
            <g clip-path="url(#ch04ScanEdge${key})">${fields.map(([c, r]) => box(isDone(c, r) ? DONE : NEXT, cx + (c - 0.5) * fw + 1, wy + (r - 0.5) * fh + 0.8, fw - 2, fh - 1.6, 0, 0.8)).join('')}</g>
          </g>
          <g clip-path="url(#ch04ScanDone${key})"><g class="ch04-done${cls}"><g class="ch04-wafer${cls}" transform="translate(${n1(shift)} 0)">${box(DONE, cx - fw / 2 + 1, wy - fh / 2 + 0.8, fw - 2, fh - 1.6, 0, 0.8)}</g></g></g>
          ${beam(`M${cx - 44} ${ly}L${cx - slit / 2} ${wy - fh / 2}V${n1(wy + fh / 2)}H${cx + slit / 2}V${wy - fh / 2}L${cx + 44} ${ly}Z`)}
          <rect x="${cx - slit / 2}" y="${n1(wy - fh / 2 - 1)}" width="${slit}" height="${n1(fh + 2)}" fill="#60a5fa" fill-opacity="0.6" stroke="#1d4ed8" stroke-width="1.8"/>

          <!-- 速度箭頭按比例：光罩 120，晶圓 30 -->
          ${narrow ? line(`M${cx - 18} ${n1(ry - rh / 2 - 4)}L${cx - 40} 46`, SLATE, 1.1) + label(cx - 44, 46, en ? 'Slit' : '狹縫', '#1d4ed8', 'font-weight="700" text-anchor="end"')
            : line(`M${cx + 21} ${ry - rh / 2 - 1}L${cx + 40} 40`, SLATE, 1.1) + label(cx + 44, 38, en ? 'Slit' : '狹縫', '#1d4ed8', 'font-weight="700"')}
          ${label(narrow ? 230 : 556, narrow ? 32 : 92, rows(230, 18, en ? `Reticle stage ·${narrow ? '\n' : ' '}speed: 4v ← scan` : '光罩台 · 速度：4v ← 掃描'), '#0f172a', 'font-weight="700"')}
          ${narrow ? go(350, 50, 230, 50, TEAL, 3) : go(680, 110, 560, 110, TEAL, 3)}
          ${label(cx + (narrow ? 92 : 100), ly + 5, rows(cx + 92, ly - 16, en ? (narrow ? '4:1 counter-\nscanning\nprojection' : '4:1 counter-scanning projection') : '4:1 反向同步投影'), '#1d4ed8')}
          ${narrow ? label(396, wy - 78, en ? 'Exposure field 1x' : '曝光區 1x', '#1d4ed8', 'font-weight="700" text-anchor="end"') + line(`M350 ${wy - 74}L322 ${wy - 25}`, SLATE, 1.1) + dot(['#10192b', ''], 322, wy - 24, 2.6)
            : label(556, 300, en ? 'Exposure field 1x' : '曝光區 1x', '#1d4ed8', 'font-weight="700"') + line('M550 296H512L470 324', SLATE, 1.1) + dot(['#10192b', ''], 469, 325, 2.6)}
          ${narrow ? label(cx, 440, en ? 'Wafer stage · speed: v → step-and-scan' : '晶圓台 · 速度：v → 步進掃描', '#0f172a', 'font-weight="700" text-anchor="middle"') + go(185, 454, 215, 454, TEAL, 3)
            : label(556, 362, en ? svgTextLines('Wafer stage · speed: v →\nstep-and-scan', 556, 362, 17) : '晶圓台 · 速度：v → 步進掃描', '#0f172a', 'font-weight="700"') + go(560, en ? 397 : 380, 590, en ? 397 : 380, TEAL, 3)}`;
      };
      viewportHtml = `
        <svg viewBox="0 0 800 452" xmlns="http://www.w3.org/2000/svg" data-phone="0 4 400 460" role="img" aria-label="${en ? 'Step and Scan' : '步進掃描同步曝光示意'}">
          <g class="wide-only">${drawScan()}</g><g class="phone-only" data-piece="0">${drawScan(true)}</g>
        </svg>
      `;
      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Scan field size" : "掃描視場"}</div>
          <div class="eng-obj-metric-value">26 × 33 mm</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Maximum standard exposure area per scan" : "單次掃描最大標準曝光面積"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Overlay accuracy" : "套準精度（Overlay）"}</div>
          <div class="eng-obj-metric-value">&lt; 1.5 nm</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Real-time dual-stage interferometer feedback correction" : "雙載台干涉儀即時回饋校正"}</div>
        </div>
      `;
      footerNote = lang === 'en' ? "Step-and-scan moves the reticle and wafer stages in opposite directions at a precise 4:1 speed ratio. Exposure uses a narrow central slit with favorable aberration performance, substantially reducing distortion at the edges of a large lens field." : '步進掃描 (Step-and-Scan) 讓光罩台與晶圓台以 4:1 的精確速度比反向高速動態掃描，僅透過狹窄的光學最佳像差中心狹縫 (Slit) 進行曝光，大幅降低大面積透鏡邊緣畸變。';
    }

    renderEngineeringCard(container, `
      <section class="eng-obj-card" aria-labelledby="engObjCh04Title">
        <header class="eng-obj-header">
          <div class="eng-obj-badge-row">
            <span class="eng-obj-badge">${t.badge_prefix} · CH 04</span>
            <span class="eng-obj-status">${t.live_sim}</span>
          </div>
          <h2 class="eng-obj-title" id="engObjCh04Title">${t.ch04_title}</h2>
          <p class="eng-obj-subtitle">${t.ch04_sub}</p>
        </header>
        
        <div class="eng-obj-controls">
          <div class="eng-obj-tab-group" role="group" aria-label="${lang === 'en' ? 'Engineering views' : '工程圖視圖'}">
            <button type="button" class="eng-obj-tab ${activeTab === 'path' ? 'is-active' : ''}" data-tab="path" aria-pressed="${activeTab === 'path'}">${t.ch04_tab_path}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'pr' ? 'is-active' : ''}" data-tab="pr" aria-pressed="${activeTab === 'pr'}">${t.ch04_tab_pr}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'scan' ? 'is-active' : ''}" data-tab="scan" aria-pressed="${activeTab === 'scan'}">${t.ch04_tab_scan}</button>
          </div>
          ${controlsHtml}
        </div>

        <div class="eng-obj-viewport">
          ${viewportHtml}
        </div>

        <div class="eng-obj-dashboard">
          ${dashboardHtml}
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Lithography Generations' : '微影波長與曝光世代'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: var(--semi-teal);">${lang === 'en' ? 'i-line · 193i · EUV · High-NA' : 'i-line · 193i · EUV · High-NA'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? '365nm RDL, 193i+SAQP, 0.33 NA EUV & 0.55 NA High-NA anamorphic (4×/8×)' : '365nm 封裝 RDL、193i+SAQP、0.33 NA EUV 與 0.55 NA High-NA (4×/8×)'}</div>
          </div>
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Rayleigh DOF & Shot-Noise Law' : '瑞利焦深與散粒雜訊律'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #0284c7;">${lang === 'en' ? 'HP = k1·λ/NA · DOF = ±k2·λ/NA² · EPE' : 'HP = k1·λ/NA · DOF = ±k2·λ/NA² · EPE'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? '0.55 High-NA 8nm limit, 91.8 eV shot noise & EPE < Pitch/4' : '0.55 High-NA 解析度 8nm、91.8 eV 光子散粒雜訊與 EPE < P/4'}</div>
          </div>
                  <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Failure Diagnostics & OCAP' : '現場異常診斷與防呆'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #d97706;">${lang === 'en' ? 'Stochastic Bridge · Chuck Spot · CPE' : '隨機橋接 · 吸盤熱點失焦 · 高階疊對漂移（CPE）'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'Mitigates EUV stochastic bridges, chuck focus hotspots & CPE overlay drift' : '防範 EUV 光子散粒隨機微橋接、吸盤顆粒失焦熱點與高階疊對畸變重工'}</div>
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
    container.querySelectorAll('[data-mode]').forEach(btn => {
      bindEngineeringEvent(btn, 'click', () => {
        activeOpticalMode = btn.getAttribute('data-mode');
        const p = OPTICAL_PRESETS[activeOpticalMode];
        if (p) {
          customK1 = p.k1;
          customNA = p.na;
        }
        update();
      });
    });
    container.querySelectorAll('[data-prmode]').forEach(btn => {
      bindEngineeringEvent(btn, 'click', () => {
        activePRMode = btn.getAttribute('data-prmode');
        update();
      });
    });

    const k1Slider = container.querySelector('#ch04K1');
    if (k1Slider) {
      bindEngineeringEvent(k1Slider, 'input', (e) => {
        customK1 = parseFloat(e.target.value);
        update();
      });
    }
    const naSlider = container.querySelector('#ch04NA');
    if (naSlider) {
      bindEngineeringEvent(naSlider, 'input', (e) => {
        customNA = parseFloat(e.target.value);
        update();
      });
    }
  }

  update();
}

/**
 * ══════════════════════════════════════════════════════════════════════════════
 * 2. Ch 05 薄膜沉積機制對比與 ALD 自限模型 (Thin Films & ALD Model)
 * ══════════════════════════════════════════════════════════════════════════════
 */
export { renderLithoOpticalObject as render };
