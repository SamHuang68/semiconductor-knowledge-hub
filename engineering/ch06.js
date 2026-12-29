import { renderEngineeringCard, bindEngineeringEvent, registerEngineeringCleanup, disposeEngineeringObject } from '../engineering-object-controls.js';
import { esc, svgTextLines, TEXTS } from './shared.js';
import { INK, SLATE, TEAL, WARM, BLUE, VIOLET, box, shape, dot, line, go, rng } from '../pictorials/scenes.js';

const RISK = '#9a3412', GREY = '#334155';
// 標籤：s 內的換行各成一行
const label = (x, y, s, color = INK, anchor = 'start', bold = false, gap = 17) => `<text text-anchor="${anchor}" fill="${color}" font-size="13"${bold ? ' font-weight="700"' : ''}>${svgTextLines(s, x, y, gap)}</text>`;
// 引線：細線，末端的小圓點落在所指的東西上
const leader = (x1, y1, x2, y2) => line(`M${x1} ${y1}L${x2} ${y2}`, SLATE, 1) + dot([SLATE, ''], x2, y2, 2.4);
const breakParen = s => s.replace(/ ?([(（])/, '\n$1');

// 粒子：離子（紫，正號）、電子（藍，負號）、自由基（青，不帶電）
const ion = (x, y) => dot([VIOLET, ''], x, y, 5.6) + line(`M${x - 2.8} ${y}h5.6M${x} ${y - 2.8}v5.6`, '#ffffff', 1.4);
const electron = (x, y) => dot([BLUE, ''], x, y, 3.8) + line(`M${x - 1.9} ${y}h3.8`, '#ffffff', 1.2);
const radical = (x, y) => dot(['#ccfbf1', TEAL], x, y, 4.6, 1.5);
// 揮發產物 SiF₄：一個矽接四個氟
const product = (x, y) => [[-4.8, -4.8], [4.8, -4.8], [-4.8, 4.8], [4.8, 4.8]].map(([a, b]) => dot(['#ccfbf1', TEAL], x + a, y + b, 3.2, 1.1)).join('') + dot('si', x, y, 4.4, 1.2);

// 電漿裡的粒子位置：固定種子、彼此不重疊；功率升高只會多出粒子，原來的不動
const PLASMA_SPOTS = (() => {
  const r = rng(20), spots = [];
  for (let i = 0; i < 9000 && spots.length < 150; i++) {
    const x = Math.round(244 + r() * 312), y = Math.round(150 + r() * 212);
    if (spots.every(([a, b]) => Math.hypot(a - x, b - y) > 15)) spots.push([x, y]);
  }
  return spots;
})();

export function renderPlasmaEtchObject(container, lang = 'zh') {
  const t = TEXTS[lang] || TEXTS.zh;
  let activeTab = 'chamber'; // 'chamber' | 'profile' | 'anomalies'
  let rfSourcePower = 800; // 200 ~ 1500 W (ICP Coil: Controls Plasma Density)
  let rfBiasPower = 250;   // 0 ~ 600 W (Chuck Bias: Controls Ion Kinetic Energy)
  let chamberPressure = 15; // 2 ~ 80 mTorr (Pressure: Mean free path & collisions)

  function update() {
    let controlsHtml = '';
    let viewportHtml = '';
    let dashboardHtml = '';
    let footerNote = '';

    if (activeTab === 'chamber') {
      const biasVoltage = rfBiasPower === 0 ? 0 : Math.round(50 + 26 * Math.sqrt(rfBiasPower));
      const ionFlux = ((rfSourcePower / 1000) * 1.5).toFixed(2);
      // 鞘層厚度依 Child-Langmuir 的 Vdc^(3/4) 變化；偏壓為零時仍有一層很薄的鞘層
      const sheathThickness = Math.round(12 + 0.4 * biasVoltage ** 0.75);

      controlsHtml = `
        <div class="eng-obj-slider-cluster">
          <div class="eng-obj-slider-unit">
            <div class="eng-obj-slider-header">
              <span class="eng-obj-slider-label">${t.ch06_rf_source_label}</span>
              <span class="eng-obj-slider-val" id="rfSourceVal">${rfSourcePower} W</span>
            </div>
            <input type="range" class="eng-obj-slider" id="rfSourceSlider" min="200" max="1500" step="50" value="${rfSourcePower}" aria-label="${lang === 'en' ? 'RF Source Power' : 'RF 電漿源功率'}">
          </div>
          <div class="eng-obj-slider-unit">
            <div class="eng-obj-slider-header">
              <span class="eng-obj-slider-label">${t.ch06_rf_bias_label}</span>
              <span class="eng-obj-slider-val" id="rfBiasVal">${rfBiasPower} W</span>
            </div>
            <input type="range" class="eng-obj-slider" id="rfBiasSlider" min="0" max="600" step="10" value="${rfBiasPower}" aria-label="${lang === 'en' ? 'RF Bias Power' : 'RF 偏壓功率'}">
          </div>
        </div>
      `;

      const waferTop = 384, sheathTop = waferTop - sheathThickness;
      const drive = rfSourcePower / 1500;
      const ionCount = Math.round(ionFlux * 15); // 離子與電子一樣多，數量跟著離子密度
      const spots = kind => PLASMA_SPOTS.filter(([, y], i) => i % 3 === kind && y < sheathTop - 9);
      const hits = 4 + Math.round(ionFlux * 3); // 落到晶圓上的離子
      const [showerName, showerGas] = breakParen(t.ch06_showerhead).split('\n');
      const [glowName, glowParts] = breakParen(t.ch06_plasma_glow).split('\n');

      viewportHtml = `
        <svg viewBox="0 18 800 525" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${lang === 'en' ? 'ICP Plasma Chamber Live Engine' : 'ICP 電漿腔體即時動態模擬'}">
          <!-- 腔體外壁；右下是抽氣口 -->
          ${shape('al', 'M196 84H212V477H388V493H196ZM604 84H588V477H574V493H604ZM412 477H538V493H412Z')}
          ${go(556, 468, 556, 522, SLATE, 2)}

          <!-- 高密度電漿輝光區 (Plasma Glow Discharge) -->
          <path class="anim-plasma" d="M258 136H542Q574 136 574 168V${sheathTop - 24}Q574 ${sheathTop} 550 ${sheathTop}H250Q226 ${sheathTop} 226 ${sheathTop - 24}V168Q226 136 258 136Z" fill="#c4b5fd" fill-opacity="${(0.12 + drive * 0.42).toFixed(2)}"/>

          ${box('glass', 196, 64, 408, 20, 2, 1.6)}

          <!-- 氣體噴淋板 (Showerhead)：介電窗下方的進氣夾層與小孔 -->
          ${box(['#cfeefa', ''], 212, 84, 376, 14)}
          ${box('glass', 212, 98, 376, 12)}
          ${Array.from({ length: 13 }, (_, i) => 232 + i * 28).map(x => box(['#cfeefa', ''], x - 3, 97, 6, 14) + go(x, 112, x, 130, BLUE, 1.3)).join('')}
          ${box('al', 587, 84, 44, 14)}
          ${go(652, 91, 606, 91, BLUE, 1.8)}
          ${label(660, 80, showerName, INK, 'start', true)}
          ${label(660, 97, lang === 'en' ? showerGas.replace('HBr', '\nHBr') : showerGas.replace('Cl₂、', 'Cl₂、\n'), GREY)}

          <!-- ICP 高頻感應線圈 (13.56 MHz Coil)：左右兩側的電流方向相反 -->
          ${line('M172 40H254', SLATE, 1.6)}
          ${dot(['#ffffff', SLATE], 158, 40, 15, 1.6)}${line('M148 40c3.4 -10 6.6 -10 10 0s6.6 10 10 0', VIOLET, 1.8)}
          ${[44, 78, 112, 146].flatMap(d => [400 - d, 400 + d]).map(x => dot('cu', x, 46, 11, 1.8) + (x < 400 ? line(`M${x - 4} 42l8 8m0 -8l-8 8`, WARM, 1.6) : dot([WARM, ''], x, 46, 3))).join('')}
          ${label(136, 37, lang === 'en' ? 'ICP RF Source Coil' : 'ICP 高頻感應線圈', RISK, 'end', true)}
          ${label(136, 54, `13.56 MHz (${rfSourcePower} W)`, GREY, 'end')}

          <!-- 線圈的磁場穿過介電窗，把能量送進電漿；功率越高線越深 -->
          <g opacity="${(0.35 + drive * 0.6).toFixed(2)}">
            ${[305, 495].map(x => line(`M${x - 34} 52V84C${x - 34} 178 ${x + 34} 178 ${x + 34} 84V52M${x - 74} 58V84C${x - 74} 246 ${x + 74} 246 ${x + 74} 84V58`, VIOLET, 1.5, '5 4')).join('')}
          </g>

          <!-- 電漿裡的離子、電子與自由基 -->
          ${spots(0).slice(0, ionCount).map(p => ion(...p)).join('')}
          ${spots(1).slice(0, ionCount).map(p => electron(...p)).join('')}
          ${spots(2).slice(0, Math.round(12 + ionFlux * 9)).map(p => radical(...p)).join('')}
          ${label(14, 180, glowName.replace('Plasma Glow', '\nPlasma Glow') + '\n' + glowParts, INK, 'start', true)}
          ${leader(134, 176, 232, 176)}
          ${ion(20, 234)}
          ${label(32, 239, `${lang === 'en' ? 'Ion density:' : '離子密度:'}\n${ionFlux} × 10¹¹ cm⁻³`, VIOLET)}
          ${radical(20, 280)}
          ${label(32, 285, `${lang === 'en' ? 'Radicals:' : '自由基:'} F*, Cl*`, '#115e59')}

          <!-- 電漿鞘層 (Plasma Sheath - 暗區電壓降)：偏壓越高，鞘層越厚、離子加速越久 -->
          <rect x="240" y="${sheathTop}" width="320" height="${sheathThickness}" fill="#e2e8f0"/>
          ${line(`M240 ${sheathTop}H560`, SLATE, 1.2, '5 4')}
          ${Array.from({ length: hits }, (_, i) => 262 + (276 * (i + 0.5)) / hits).map(x => go(x, sheathTop, x, waferTop - 1, VIOLET, 1.3 + (rfBiasPower / 600) * 1.6)).join('')}
          ${label(626, 322, t.ch06_sheath.replace(/ ?([(（])/, '\n$1').replace('space ', 'space\n') + `\n(-Vdc: ${biasVoltage} V)`, INK)}
          ${leader(620, 336, 551, waferTop - sheathThickness / 2)}

          <!-- 300mm 晶圓、背面氦氣溝槽與靜電吸盤 (ESC) -->
          ${box('si', 252, waferTop, 296, 9, 1, 1.4)}
          ${label(148, 393, lang === 'en' ? '300mm wafer' : '300mm 晶圓', INK, 'end', true)}
          ${leader(154, 389, 256, 389)}
          ${box('water', 252, 393, 296, 6, 0, 0.8)}
          ${shape('al', `M245 464V399${Array.from({ length: 11 }, (_, i) => `H${258 + i * 27}V393h14V399`).join('')}H555V464Z`)}
          ${box('w', 268, 404, 124, 4, 0, 0.8)}${box('w', 408, 404, 124, 4, 0, 0.8)}
          ${label(400, 427, lang === 'en' ? t.ch06_esc.replace(' + ', '\n+ ') : t.ch06_esc, INK, 'middle', true, 15)}
          ${label(400, lang === 'en' ? 457 : 448, lang === 'en' ? 'Backside He cooling (10 Torr, 25°C)' : 'He 背面氦氣冷卻 (10 Torr, 25°C)', GREY, 'middle')}

          <!-- 下方 RF 偏壓產生器 (RF Bias Generator) -->
          ${box('al', 393, 464, 14, 37)}
          ${dot(['#ffffff', SLATE], 400, 517, 17, 1.6)}${line('M389 517c3.7 -11 7.3 -11 11 0s7.3 11 11 0', VIOLET, 1.8)}
          ${label(426, 522, lang === 'en' ? `RF Bias (${rfBiasPower} W)` : `射頻偏壓（${rfBiasPower} W）`, INK, 'start', true)}
        </svg>
      `;

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? 'RF Source Power' : 'RF 電漿源功率'} (${rfSourcePower} W)</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">${ionFlux} × 10¹¹ cm⁻³</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Direct control of plasma ions (Ion Density)" : "直接調控電漿離子密度 (Ion Density)"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Self-bias (-Vdc)" : "自偏壓 Self-Bias (-Vdc)"}</div>
          <div class="eng-obj-metric-value" style="color: #f59e0b;">-${biasVoltage} V</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Vertical positive-ion impact energy" : "垂直加速正離子之轟擊動能"} (${biasVoltage} eV)</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Dual-frequency RF architecture" : "RF 雙頻解耦架構"}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-teal);">${lang === 'en' ? "Independent control" : "獨立解耦"}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "High frequency generates ions; low frequency controls energy for rate and selectivity" : "高頻產離子 · 低頻拉動能 · 兼顧速率與選擇比"}</div>
        </div>
      `;

      footerNote = t.ch06_etch_footer;
    } else if (activeTab === 'profile') {
      const biasVoltage = rfBiasPower === 0 ? 0 : Math.round(50 + 26 * Math.sqrt(rfBiasPower));
      const mfp = Math.round(500 / chamberPressure); // µm
      // 異向性因子 A = 1 - R_L / R_V
      const rawAnisotropy = 1 - (chamberPressure / 80) * 0.7 + (biasVoltage / 700) * 0.45;
      const anisotropy = Math.max(0.15, Math.min(0.99, rawAnisotropy));
      const profileAngle = (72.0 + anisotropy * 17.8).toFixed(1); // 72.0° ~ 89.8°
      const undercutNm = Math.max(0, Math.round((1 - anisotropy) * 55)); // 0 ~ 45 nm

      controlsHtml = `
        <div class="eng-obj-slider-cluster">
          <div class="eng-obj-slider-unit">
            <div class="eng-obj-slider-header">
              <span class="eng-obj-slider-label">${t.ch06_rf_bias_label}</span>
              <span class="eng-obj-slider-val" id="biasPowerVal">${rfBiasPower} W</span>
            </div>
            <input type="range" class="eng-obj-slider" id="biasPowerSlider" min="0" max="600" step="10" value="${rfBiasPower}" aria-label="${lang === 'en' ? 'RF Bias Power' : 'RF 偏壓功率'}">
          </div>
          <div class="eng-obj-slider-unit">
            <div class="eng-obj-slider-header">
              <span class="eng-obj-slider-label">${t.ch06_pressure_label}</span>
              <span class="eng-obj-slider-val" id="pressureVal">${chamberPressure} mTorr</span>
            </div>
            <input type="range" class="eng-obj-slider" id="pressureSlider" min="2" max="80" step="1" value="${chamberPressure}" aria-label="${lang === 'en' ? 'Chamber Pressure' : '腔體壓力'}">
          </div>
        </div>
      `;

      // 溝槽截面：依側壁傾角與側蝕量計算，圖上的角度就是印出的角度
      const top = 118, floor = 448, mouthL = 320, mouthR = 480;
      const cut = undercutNm; // 1 nm 畫 1 單位，從光阻正下方往外吃
      const lean = (floor - top) * Math.tan((90 - parseFloat(profileAngle)) * Math.PI / 180);
      const bend = Math.min(18, cut);
      const wallX = y => cut - lean * (y - top) / (floor - top); // 側壁相對光阻邊緣往外的距離
      const wall = (edge, out) => `${edge + out * cut} ${top}L${edge + out * wallX(floor)} ${floor}`;
      const protectedWall = anisotropy > 0.65;
      const film = (edge, out) => shape(['#bbf7d0', '#15803d'], `M${wall(edge, out)}h${-out * 7}L${edge + out * (cut - 7)} ${top}Z`, 1.3);
      // 離子：氣壓越高、碰撞越多，方向越散；箭頭停在底部或先碰到的側壁
      const spread = Math.max(0, chamberPressure - 15) / 65 * 0.18;
      const ionWidth = 1.5 + (biasVoltage / 700) * 1.9;
      const ions = [-48, -16, 16, 48].map((dx, k) => {
        const slope = [-1, 0.6, -0.5, 0.9][k] * spread;
        let x = 400 + dx, y = 42;
        while (y < floor - 2 && (y < top || Math.abs(x + slope - 400) < 80 + wallX(y) - (protectedWall ? 8 : 1))) { x += slope; y += 1; }
        return go(400 + dx, 42, x, y, VIOLET, ionWidth);
      }).join('');
      const deg = parseFloat(profileAngle) * Math.PI / 180, cornerX = mouthR + wallX(floor);
      const arcR = 40, upright = parseFloat(profileAngle) >= 88;

      viewportHtml = `
        <svg viewBox="0 0 800 520" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${lang === 'en' ? 'Anisotropic Etch Profile Live Engine' : '非等向性蝕刻輪廓即時動態模擬'}">
          <!-- 矽基底與動態輪廓溝槽 -->
          ${shape('si', `M60 ${top}H${mouthL - cut}L${wall(mouthL, -1)}H${cornerX}L${mouthR + cut} ${top}H740V506H60Z`, 1.6)}

          <!-- 側壁鈍化聚合物膜 (Passivation Film, 如 CFx) -->
          ${protectedWall ? `
            ${film(mouthL, -1)}${film(mouthR, 1)}
            ${label(210, 236, lang === 'en' ? 'CFx sidewall\npassivation' : '側壁 CFx 鈍化膜', '#115e59', 'middle', true)}
            ${leader(264, 232, mouthL - wallX(232) + 3.5, 232)}
          ` : `
            ${label(174, 172, lang === 'en' ? 'Weak\npassivation:\nundercut' : '鈍化不足 (底切)', RISK, 'middle', true)}
            ${go(232, 168, mouthL - wallX(160) - 5, 160, WARM, 1.6)}
          `}

          <!-- 光阻遮罩 (Photoresist Mask) -->
          ${box('res', 60, 70, mouthL - 60, 48)}${box('res', mouthR, 70, 740 - mouthR, 48)}
          ${[190, 610].map(x => label(x, lang === 'en' ? 91 : 99, lang === 'en' ? 'Photoresist\nmask (PR)' : '光阻遮罩 (PR)', INK, 'middle', true)).join('')}

          <!-- 垂直高能離子轟擊 (打擊底部) -->
          ${label(400, 24, lang === 'en' ? 'Vertical ion impact (Ar⁺, CF₃⁺)' : '垂直離子轟擊 (Ar⁺, CF₃⁺)', VIOLET, 'middle', true)}
          ${ions}

          <!-- 自由基飄進溝槽，落在底部反應；揮發產物從溝槽離開 -->
          ${[[288, 50], [316, 38], [338, 60], [368, 104], [367, 176], [369, 262], [366, 350], [368, 442], [400, 442]].map(p => radical(...p)).join('')}
          ${label(272, 54, lang === 'en' ? 'Radicals' : '自由基', '#115e59', 'end', true)}
          ${[[432, 418], [433, 318], [431, 214], [434, 112], [462, 56], [500, 46]].map(p => product(...p)).join('')}
          ${[[432, 400, 432, 340], [433, 300, 433, 236], [432, 196, 432, 134]].map(p => go(...p, TEAL, 1.5)).join('')}
          ${label(518, 50, lang === 'en' ? 'Product desorption (SiF₄ ↑)' : '反應脫附 (SiF₄ ↑)', '#115e59', 'start', true)}

          <!-- 垂直度與角度標註：底面延長線與側壁的夾角 -->
          ${line(`M${cornerX} ${floor}h66`, SLATE, 1.2, '4 3')}
          ${line(`M${cornerX + arcR} ${floor}A${arcR} ${arcR} 0 0 0 ${(cornerX + arcR * Math.cos(deg)).toFixed(1)} ${(floor - arcR * Math.sin(deg)).toFixed(1)}`, upright ? TEAL : WARM, 1.8)}
          ${label(cornerX + 46, floor - 18, `${profileAngle}°`, upright ? '#115e59' : RISK, 'start', true)}
        </svg>
      `;

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch06_sidewall_angle}</div>
          <div class="eng-obj-metric-value" style="color: ${parseFloat(profileAngle) >= 88 ? 'var(--semi-teal)' : '#f59e0b'};">${profileAngle}°</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? (parseFloat(profileAngle) >= 88 ? 'Highly anisotropic (vertical)' : 'Isotropic diffusion increases lateral etching') : (parseFloat(profileAngle) >= 88 ? '高度非等向性 (Vertical)' : '等向性擴散側蝕增加')}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch06_anisotropy_label}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">${anisotropy.toFixed(2)}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Mean free path λ_mfp:" : "平均自由程 λ_mfp:"} ~${mfp} µm</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch06_undercut_depth}</div>
          <div class="eng-obj-metric-value" style="color: ${undercutNm > 15 ? '#ef4444' : '#10b981'};">${undercutNm} nm</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? (undercutNm === 0 ? 'Protected sidewalls; zero undercut' : 'High pressure causes lateral erosion') : (undercutNm === 0 ? '完美側壁零掏空保護' : '氣壓過高導致橫向侵蝕')}</div>
        </div>
      `;

      footerNote = lang === 'en' ? 'Anisotropic etching combines ion bombardment to break the bottom lattice, radical reactions to form volatile products, and sidewall passivation to prevent lateral undercut. Together, these mechanisms produce straight nanoscale trenches with aspect ratios above 20:1.' : '非等向性蝕刻的核心在於「物理離子轟擊打碎底部晶格 + 化學自由基結合揮發 + 側壁鈍化膜保護免於橫向掏空」，三位一體實現深寬比超過 20:1 的筆直奈米溝槽。';
    } else {
      // 異常與微負載效應 (Anomalies & RIE Lag)
      // 四格同尺寸：同一條溝槽，差別只在側壁、光阻邊緣與挖得多深
      const top = 112, floor = 352, base = 392;
      const films = (l, r, y1, y2) => box(['#bbf7d0', '#15803d'], l, y1, 6, y2 - y1, 0, 1.2) + box(['#bbf7d0', '#15803d'], r - 6, y1, 6, y2 - y1, 0, 1.2);
      const masks = (x0, l, r, x1) => box('res', x0, top - 30, l - x0, 30) + box('res', r, top - 30, x1 - r, 30);
      const heads = [t.ch06_profile_ideal.replace(' Anisotropic ', '\nAnisotropic '), t.ch06_profile_undercut, t.ch06_profile_bowing.replace('(Ion scattering from', '(Ion scattering\nfrom'), t.ch06_profile_lag].map(s => s.replace(/ ?([(（])/, '\n$1'));

      viewportHtml = `
        <svg viewBox="0 0 800 436" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${lang === 'en' ? 'Etch Anomalies' : '蝕刻異常缺陷示意'}">
          <!-- 1. 正常垂直 (Ideal)：兩側都有鈍化膜，離子直直打到底 -->
          <g transform="translate(14, 0)">
            ${label(85, 24, heads[0], '#115e59', 'middle', true)}
            ${shape('si', `M0 ${top}H52V${floor}H118V${top}H170V${base}H0Z`, 1.6)}
            ${films(52, 118, top, floor)}${masks(0, 52, 118, 170)}
            ${[72, 85, 98].map(x => go(x, 84, x, floor - 2, VIOLET, 1.8)).join('')}
          </g>

          <!-- 2. 底切掏空 (Undercut)：緊貼光阻下方沒有鈍化膜，自由基從那裡往旁邊吃 -->
          <g transform="translate(204, 0)">
            ${label(85, 24, heads[1], RISK, 'middle', true)}
            ${shape('si', `M0 ${top}H22C24 ${top + 52} 50 ${top + 66} 52 ${top + 118}V${floor}H118V${top + 118}C120 ${top + 66} 146 ${top + 52} 148 ${top}H170V${base}H0Z`, 1.6)}
            ${films(52, 118, top + 118, floor)}${masks(0, 52, 118, 170)}
            ${go(70, top + 34, 34, top + 26, WARM, 2)}${go(100, top + 34, 136, top + 26, WARM, 2)}
            ${[[72, 96], [97, 100], [78, top + 35], [92, top + 35], [44, top + 12], [126, top + 12], [48, top + 45], [122, top + 45]].map(p => radical(...p)).join('')}
          </g>

          <!-- 3. 側壁鼓出 (Bowing)：光阻邊緣磨斜，離子彈向對面側壁的中段 -->
          <g transform="translate(394, 0)">
            ${label(85, 24, heads[2], RISK, 'middle', true)}
            ${shape('si', `M0 ${top}H52C52 ${top + 42} 30 ${top + 60} 30 ${top + 108}S52 ${top + 176} 52 ${floor}H118C118 ${top + 210} 140 ${top + 160} 140 ${top + 108}S118 ${top + 42} 118 ${top}H170V${base}H0Z`, 1.6)}
            ${shape('res', `M0 ${top - 30}H36L52 ${top}H0ZM170 ${top - 30}H134L118 ${top}H170Z`)}
            ${line(`M44 68V${top - 15}M126 68V${top - 15}`, VIOLET, 2)}
            ${go(44, top - 15, 138, top + 100, VIOLET, 2)}${go(126, top - 15, 32, top + 100, VIOLET, 2)}
          </g>

          <!-- 4. RIE 延遲 (RIE Lag)：同一段時間，自由基進不了窄孔，窄孔挖得淺 -->
          <g transform="translate(584, 0)">
            ${label(101, 24, heads[3], RISK, 'middle', true)}
            ${shape('si', `M0 ${top}H24V${floor}H98V${top}H138V${top + 138}H158V${top}H202V${base}H0Z`, 1.6)}
            ${box('res', 0, top - 30, 24, 30)}${box('res', 98, top - 30, 40, 30)}${box('res', 158, top - 30, 44, 30)}
            ${[[40, 96], [74, 104], [52, 138], [82, 160], [38, 182], [66, 206], [46, 240], [80, 262], [36, 292], [62, 318], [40, 345], [82, 345], [148, 104], [138, 74], [160, 72], [148, 58]].map(p => radical(...p)).join('')}
            ${line(`M98 ${floor}H190`, SLATE, 1.2, '4 3')}
            ${go(148, top + 142, 148, floor - 2, WARM, 1.6)}
            ${label(54, 412, lang === 'en' ? 'Wide trench:\ndeep' : '寬槽深', '#115e59', 'middle', true)}
            ${label(lang === 'en' ? 156 : 148, 412, lang === 'en' ? 'Narrow trench:\nshallow' : '窄孔淺', RISK, 'middle', true)}
          </g>
        </svg>
      `;
      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Root cause of RIE lag" : "RIE Lag 根本成因"}</div>
          <div class="eng-obj-metric-value" style="font-size: 15px;">${lang === 'en' ? "Knudsen diffusion limit" : "Knudsen 分子擴散受限"}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Narrow, high-aspect-ratio holes sharply reduce neutral-gas exchange" : "窄高深寬比孔徑使中性氣體交換速率驟降"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Endpoint detection (EPD)" : "終點偵測技術 (EPD)"}</div>
          <div class="eng-obj-metric-value">${lang === 'en' ? "Optical emission spectroscopy (OES)" : "OES 光發射光譜"}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Detect abrupt changes at reaction-specific wavelengths to stop etching precisely" : "監控特定反應波長突變精準停止蝕刻"}</div>
        </div>
      `;
      footerNote = lang === 'en' ? 'On the same wafer, wide openings etch faster than small, high-aspect-ratio holes. This is RIE lag. Over-etch and endpoint detection (EPD) are used to ensure that all holes are fully opened.' : '在同片晶圓上，大面積開口蝕刻速度快、深寬比大的微小穿孔蝕刻速度慢，稱為 RIE 延遲 (RIE Lag)；需仰賴過蝕刻 (Over-Etch) 與終點偵測 (EPD) 確保所有孔洞完全貫穿。';
    }

    renderEngineeringCard(container, `
      <section class="eng-obj-card" aria-labelledby="engObjCh06Title">
        <header class="eng-obj-header">
          <div class="eng-obj-badge-row">
            <span class="eng-obj-badge">${t.badge_prefix} · CH 06</span>
            <span class="eng-obj-status">${t.live_sim}</span>
          </div>
          <h2 class="eng-obj-title" id="engObjCh06Title">${t.ch06_title}</h2>
          <p class="eng-obj-subtitle">${t.ch06_sub}</p>
        </header>

        <div class="eng-obj-controls">
          <div class="eng-obj-tab-group" role="group" aria-label="${lang === 'en' ? 'Engineering views' : '工程圖視圖'}">
            <button type="button" class="eng-obj-tab ${activeTab === 'chamber' ? 'is-active' : ''}" data-tab="chamber" aria-pressed="${activeTab === 'chamber'}">${t.ch06_tab_chamber}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'profile' ? 'is-active' : ''}" data-tab="profile" aria-pressed="${activeTab === 'profile'}">${t.ch06_tab_profile}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'anomalies' ? 'is-active' : ''}" data-tab="anomalies" aria-pressed="${activeTab === 'anomalies'}">${t.ch06_tab_anomalies}</button>
          </div>
          ${controlsHtml}
        </div>

        <div class="eng-obj-viewport">
          ${viewportHtml}
        </div>

        <div class="eng-obj-dashboard">
          ${dashboardHtml}
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Plasma & 3D Etch Clauses' : '電漿與 3D 蝕刻條例（蝕刻關鍵）'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: var(--semi-teal);">${lang === 'en' ? 'CCP/ICP · Cryo-HAR · Bosch · ALE' : 'CCP/ICP · Cryo-HAR · Bosch · ALE'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'CCP/ICP RIE, 3D NAND Cryo-HAR, 3D TSV Bosch DRIE & GAA ALE release' : 'CCP/ICP 雙頻解耦、3D NAND 極低溫深孔、3D TSV 波希蝕刻與 GAA ALE'}</div>
          </div>
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Sheath, ARDE & ALE Synergy Law' : '鞘層準直與原子層協同律（物理定律）'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #0284c7;">${lang === 'en' ? 'd_sh ∝ Vdc^(3/4) · Synergy S > 95%' : 'd_sh ∝ Vdc^(3/4) · Synergy S > 95%'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'Child-Langmuir sheath, Knudsen ARDE lag & ALE synergy > 95%' : 'Child-Langmuir 電漿鞘層準直、ARDE 克努森衰減與 ALE 自限協同'}</div>
          </div>
                  <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Failure Diagnostics & OCAP' : '現場異常診斷與防呆（異常與 OCAP）'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #d97706;">${lang === 'en' ? 'Foot Notch · 3D Bowing · RIE Lag' : '底部切角 · 3D 深孔鼓出 · RIE 延遲效應'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'Suppresses charging foot-notching, high-AR bowing & RIE Lag via pulsed/ALE' : '以脈衝電漿消除底部充電切角、超低溫冷凍抑制深孔鼓出與 ALE 克服延遲'}</div>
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

    // 綁定連續物理滑桿事件
    if (activeTab === 'chamber') {
      const srcSlider = container.querySelector('#rfSourceSlider');
      const biasSlider = container.querySelector('#rfBiasSlider');
      if (srcSlider) {
        bindEngineeringEvent(srcSlider, 'input', e => {
          rfSourcePower = Number(e.target.value);
          update();
        });
      }
      if (biasSlider) {
        bindEngineeringEvent(biasSlider, 'input', e => {
          rfBiasPower = Number(e.target.value);
          update();
        });
      }
    } else if (activeTab === 'profile') {
      const biasSlider = container.querySelector('#biasPowerSlider');
      const pressSlider = container.querySelector('#pressureSlider');
      if (biasSlider) {
        bindEngineeringEvent(biasSlider, 'input', e => {
          rfBiasPower = Number(e.target.value);
          update();
        });
      }
      if (pressSlider) {
        bindEngineeringEvent(pressSlider, 'input', e => {
          chamberPressure = Number(e.target.value);
          update();
        });
      }
    }
  }

  update();
}

/**
 * ══════════════════════════════════════════════════════════════════════════════
 * 4. Ch 12 電晶體架構演進立體等角模型 (Planar -> FinFET -> GAA Nanosheet)
 * ══════════════════════════════════════════════════════════════════════════════
 */
export { renderPlasmaEtchObject as render };
