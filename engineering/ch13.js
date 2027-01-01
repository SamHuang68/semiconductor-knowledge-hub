import { renderEngineeringCard, bindEngineeringEvent, registerEngineeringCleanup, disposeEngineeringObject } from '../engineering-object-controls.js';
import { esc, svgTextLines, TEXTS } from './shared.js';

// 圖面小工具（4.5.0）：材料色與 design-tokens.css 的 --ds-mat-* 一致，[填色, 線色]
const M = {
  si: ['#c7d2dc', '#475569'], ox: ['#dbeafe', '#3b82f6'], nit: ['#bbf7d0', '#15803d'], poly: ['#fbcfe8', '#be185d'], hk: ['#c4b5fd', '#6d28d9'],
  tin: ['#94a3b8', '#1e293b'], cu: ['#f4b183', '#c2410c'], w: ['#6e879c', '#1e3a4f'], np: ['#84919e', '#334155'], solder: ['#e5e7eb', '#6b7280'],
  hbm: ['#bae6fd', '#075985'], die: ['#99f6e4', '#0f766e'], air: ['#ffffff', '#94a3b8']
};
const n1 = v => +(+v).toFixed(1);
const rc = (m, x, y, w, h, rx = 0, sw = 1.2) => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}"${rx ? ` rx="${rx}"` : ''} fill="${M[m][0]}" stroke="${M[m][1]}" stroke-width="${sw}"/>`;
const tx = (x, y, text, fill = '#334155', anchor = 'start', weight = 400) => `<text x="${n1(x)}" y="${n1(y)}" text-anchor="${anchor}" fill="${fill}" font-size="13" font-weight="${weight}">${text}</text>`;
const lead = d => `<path d="${d}" fill="none" stroke="#64748b" stroke-width="1" stroke-dasharray="3 3"/>`;
const ruler = (d, c = '#0f766e') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="1.2"/>`;

export function renderMemoryTechObject(container, lang = 'zh') {
  const t = TEXTS[lang] || TEXTS.zh;
  let activeTab = 'dram'; // 'dram' | 'nand' | 'hbm'
  let dramAR = 55;        // 35 ~ 75 (:1)
  let dramTemp = 85;      // 25 ~ 105 (°C)
  let nandLayers = 232;   // 128 ~ 320 (tiers)

  function update() {
    let controlsHtml = '';
    let viewportHtml = '';
    let dashboardHtml = '';
    let footerNote = '';

    // DRAM 1T1C 動力學計算 (Capacitance & Retention Decay Law)
    // 圓柱電容直徑 D = 18nm, 等效氧化層厚度 EOT = 0.45nm (ZAZ: ZrO2/Al2O3/ZrO2, k_eff ~ 36)
    // C_cell 隨深寬比線性增長: C_cell = (10.5 + 0.29 * dramAR) fF
    const cCell = 10.5 + 0.29 * dramAR; // fF
    // 接面與介電質漏電隨溫度指數暴增: 每 10.5°C 漏電倍增 (SRH generation & Poole-Frenkel conduction)
    const iLeak = 0.6 * Math.pow(2, (dramTemp - 25) / 10.5); // fA
    // 固定漏電近似：初始 1.1 V，允許下降 0.40 V 至感測下限 0.7 V。
    // 電荷保持時間 t_ret = C_cell × ΔV / I_leak；秒換算為毫秒。
    const tRet = (cCell * 0.40 / iLeak) * 1000; // ms
    // 教學例採 64/32 ms 刷新視窗；不是單次刷新命令的平均間隔。實際條件依料號規格。
    const refreshWindowMs = dramTemp > 85 ? 32 : 64; // ms
    // 保持裕度 (Retention Safety Margin)
    const retMargin = (tRet / refreshWindowMs).toFixed(1);

    // 3D NAND 高深寬比 HAR 穿孔與多層階梯物理
    // 氧化層-鎢閘極雙層厚度 t_tier = 38nm
    const stackH = (nandLayers * 0.038).toFixed(2); // um
    const harAR = Math.round((nandLayers * 38) / 95); // :1 (孔徑 95nm)
    const decks = nandLayers <= 160 ? 1 : (nandLayers <= 280 ? 2 : 3);
    const dieCapacity = Math.round(nandLayers * 4.41); // Gb (TLC)

    if (activeTab === 'dram') {
      controlsHtml = `
        <div class="eng-obj-slider-panel">
          <div class="eng-obj-slider-item">
            <label for="ch13ArSlider">${t.ch13_ar_slider}</label>
            <input type="range" class="eng-obj-range-input" id="ch13ArSlider" min="35" max="75" step="1" value="${dramAR}">
            <span class="eng-obj-slider-val">${dramAR}:1</span>
          </div>
          <div class="eng-obj-slider-item">
            <label for="ch13TempSlider">${t.ch13_temp_slider}</label>
            <input type="range" class="eng-obj-range-input" id="ch13TempSlider" min="25" max="105" step="5" value="${dramTemp}">
            <span class="eng-obj-slider-val">${dramTemp}°C</span>
          </div>
          <div style="margin-left: auto; display: flex; align-items: center; gap: 8px;">
            <span style="font-size: 13px; color: #94a3b8; font-variant-numeric: tabular-nums;">${t.ch13_cap_val}: <strong style="color: #38bdf8; font-size: 13px;">${cCell.toFixed(1)} fF</strong></span>
            <span class="ch13-status-badge" data-low="${tRet < refreshWindowMs}" style="font-size: 11px; padding: 2px 7px; border-radius: 4px; background: rgba(15,23,42,0.6); border: 1px solid var(--border-subtle); color: ${tRet < refreshWindowMs ? '#ef4444' : '#10b981'}; font-weight: 700;">
              ${t.ch13_tret_val}: ${tRet.toFixed(0)} ms (${lang === 'en' ? `${retMargin}× margin` : `${retMargin}× 裕度`})
            </span>
          </div>
        </div>
      `;

      // 4.5.0：沿著位元線方向切開的六個記憶胞，C3 是主角，其餘淡化。每兩個電容共用一個位元線接點。
      // 電容寬度固定，高度與深寬比成正比；圓點是存著的電荷，到刷新視窗結束時漏掉幾顆就有幾顆是空心。
      // narrow：手機直排的 400 寬版。剖面整組縮成 0.84 倍（字不縮），放電圖移到剖面下方；X、Y 把剖面座標換成畫面座標。
      const drawDram = (narrow = false) => {
      const S = narrow ? 0.84 : 1, X = x => narrow ? x * S - 10.3 : x, Y = y => narrow ? y * S - 33 : y;
      const capH = dramAR * (narrow ? 2.3 : 2.75), cw = 44, cBot = 288, cTop = cBot - capH, siTop = 348, siBot = narrow ? 430 : 436;
      const caps = [0, 1, 2, 3, 4, 5].map(i => 56 + i * 78), me = 2;
      const vEnd = Math.max(0, 1.1 - (iLeak * refreshWindowMs) / (cCell * 1000)); // 刷新視窗結束時的電壓
      const DOTS = Math.round(cCell * 1.1 / 2), rows = Math.ceil(DOTS / 2); // 一顆圓點約 2 fC：電容越高，存的電荷越多
      const kept = Math.round(DOTS * vEnd / 1.1);
      const escaping = 1 + Math.round((dramTemp - 25) / 20); // 漏電隨溫度增加，漏到基底的電荷跟著變多
      const deep = narrow ? 68 : 76; // 漏電流進基底的深度；窄版基底較薄，圓點仍要留在矽裡
      const cap = (x, i) => `
        ${rc('tin', x - cw / 2, cTop, cw, capH, 5)}
        ${rc('hk', x - cw / 2 + 7, cTop + 7, cw - 14, capH - 7)}
        ${rc('tin', x - cw / 2 + 12, cTop + 12, cw - 24, capH - 12)}
        ${i === me ? Array.from({ length: DOTS }, (_, k) => {
          const left = k % 2 === 0, y = cBot - 12 - Math.floor(k / 2) * (capH - 40) / (rows - 0.4), on = k < kept;
          return `<circle cx="${n1(x + (left ? -5 : 5))}" cy="${n1(y - (left ? 0 : 5))}" r="3.4" fill="${on ? '#99f6e4' : 'none'}" stroke="${on ? '#0f766e' : '#ffffff'}" stroke-width="1.2"/>`;
        }).join('') : ''}`;
      const pair = i => { // 一段主動區：左接點、字元線、位元線接點、字元線、右接點
        const a = caps[i], b = caps[i + 1], c = (a + b) / 2;
        return `
        <path d="M${a - 19},${siTop} H${b + 19} V${siTop + 66} H${a - 19} Z" fill="${M.si[0]}" stroke="none"/>
        ${[[a - 19, 32], [c - 11, 22], [b - 13, 32]].map(([x, w]) => rc('np', x, siTop, w, 22)).join('')}`;
      };
      const wl = x => `<path d="M${x - 9},${siTop} V${siTop + 58} Q${x - 9},${siTop + 66} ${x},${siTop + 66} Q${x + 9},${siTop + 66} ${x + 9},${siTop + 58} V${siTop} Z" fill="${M.ox[0]}" stroke="${M.ox[1]}" stroke-width="1.2"/>${rc('w', x - 6, siTop + 18, 12, 44, 3)}`;
      const trench = [caps[0] - 27, ...[1, 3].map(i => (caps[i] + caps[i + 1]) / 2), caps[5] + 27];
      const sn = x => `<rect x="${x - 10}" y="319" width="20" height="${siTop - 319}" fill="#ffffff"/>${rc('w', x - 6, cBot, 12, siTop - cBot)}`;
      const blc = x => rc('w', x - 6, 335, 12, siTop - 335);
      const cells = keep => `
        ${[0, 2, 4].map(i => caps[i] + 39).filter((_, i) => keep(i * 2) || keep(i * 2 + 1)).map(blc).join('')}
        ${caps.map((x, i) => keep(i) ? cap(x, i) + sn(x) + wl(x + (i % 2 ? -20 : 20)) : '').join('')}`;
      const fx = caps[me];
      // 右側放電圖：X 0 ~ 128 ms、Y 0 ~ 1.2 V
      const [gx, gy, gw, gh, nx] = narrow ? [54, 377, 170, 82, 246] : [592, 70, 180, 156, 530];
      const px = ms => n1(gx + ms / 128 * gw), py = v => n1(gy + gh - v / 1.2 * gh);
      const zero = Math.min(128, 1.1 * cCell * 1000 / iLeak); // 電壓降到 0 的時間
      const low = retMargin < 2.0, ink = tRet < refreshWindowMs ? '#c2410c' : '#0f766e';

      const say = (zh, en) => svgTextLines(lang === 'en' ? en : zh, nx, narrow ? 440 : 274, 17);
      return `
          ${tx(narrow ? 6 : 20, narrow ? 15 : 23, lang === 'en' ? `DRAM cylinder capacitors (AR ${dramAR}:1 · C = ${cCell.toFixed(1)} fF)` : `DRAM 圓柱立體電容（深寬比 ${dramAR}:1 · C = ${cCell.toFixed(1)} fF）`, '#0f172a', 'start', 700)}
          ${tx(narrow ? 6 : 20, narrow ? 32 : 41, lang === 'en' ? `TiN + 2nm ZrO₂/Al₂O₃/ZrO₂ high-k · Leakage ${iLeak.toFixed(1)} fA @ ${dramTemp}°C` : `TiN 電極 + 2nm ZrO₂/Al₂O₃/ZrO₂ 高介電質 · 漏電 ${iLeak.toFixed(1)} fA @ ${dramTemp}°C`, '#475569')}

          ${narrow ? `<g transform="translate(${X(0)} ${Y(0)}) scale(${S})">` : ''}<!-- 矽基底、隔離溝槽、主動區 -->
          <rect x="17" y="${siTop}" width="468" height="${siBot - siTop}" fill="${M.si[0]}"/>
          ${trench.map((x, i) => i === 0 ? `<rect x="17" y="${siTop}" width="20" height="60" fill="${M.ox[0]}" stroke="${M.ox[1]}" stroke-width="1.2"/>` : i === 3 ? `<rect x="465" y="${siTop}" width="20" height="60" fill="${M.ox[0]}" stroke="${M.ox[1]}" stroke-width="1.2"/>` : rc('ox', x - 20, siTop, 40, 60)).join('')}
          ${[0, 2, 4].map(pair).join('')}
          <rect x="17" y="${siTop}" width="468" height="${siBot - siTop}" fill="none" stroke="${M.si[1]}" stroke-width="1.2"/>
          <!-- 位元線：水平走過整排記憶胞，從電容接點後方通過；接點兩側留白，表示不相接 -->
          ${rc('w', 17, 322, 468, 13)}
          ${caps.map(x => `<rect x="${x - 10}" y="319" width="20" height="${siTop - 319}" fill="#ffffff"/>`).join('')}
          <g opacity="0.42">${cells(i => i !== me)}</g>
          ${cells(i => i === me)}
          <!-- 外層電極連成一片，六個電容共用 -->
          ${rc('tin', 17, cTop - 8, 468, 8)}
          ${caps.map((x, i) => narrow ? '' : tx(x - 18, 315, `C${i + 1}`, i === me ? '#0f172a' : '#475569', 'middle', 700)).join('')}

          <!-- 漏電：電荷從接面流進基底，溫度越高越多 -->
          <path d="M${fx - 12},${siTop + 24} C${fx - 12},${siTop + 46} ${fx - 8},${siTop + deep - 16} ${fx - 6},${siTop + deep}" fill="none" stroke="#c2410c" stroke-width="${n1(1.2 + escaping * 0.35)}" class="anim-data-flow"/>
          ${Array.from({ length: escaping }, (_, k) => `<circle cx="${n1(fx - 14 + (k % 3) * 9 - Math.floor(k / 3) * 3)}" cy="${n1(siTop + deep - 2 + Math.floor(k / 3) * 9)}" r="3.2" fill="#fdba74" stroke="#c2410c" stroke-width="1.2"/>`).join('')}

          <!-- 尺寸與層別 -->
          ${ruler(`M${fx - cw / 2 - 12},${cTop} h8 m-4,0 V${cBot} m-4,0 h8`)}
          ${ruler(`M${fx - cw / 2},${cBot + 3} v7 m0,-3.5 H${fx + cw / 2} m0,-3.5 v7`)}${narrow ? '</g>' : ''}
          ${narrow ? caps.map((x, i) => tx(X(x - 20), Y(315), `C${i + 1}`, i === me ? '#0f172a' : '#475569', 'middle', 700)).join('') : ''}
          ${tx(X(fx - cw / 2 - 14), Y(cTop + capH / 2), 'H', '#0f766e', 'end', 700)}
          ${tx(X(fx + cw / 2 + 5), Y(cBot + 13), 'D', '#0f766e', 'start', 700)}
          ${lead(`M${n1(X(fx - 18.5))},${n1(Y(cTop + 5))} L${n1(X(fx) - 30)},${n1(Y(cTop) - 14)}`)}${tx(X(fx) - 32, Y(cTop) - 16, 'TiN', '#334155', 'middle', 700)}
          ${lead(`M${n1(X(fx))},${n1(Y(cTop + 10))} V${n1(Y(cTop) - 14)}`)}${tx(X(fx), Y(cTop) - 16, 'ZAZ', '#6d28d9', 'middle', 700)}
          ${lead(`M${n1(X(fx + 5))},${n1(Y(cTop + 20))} L${n1(X(fx) + 30)},${n1(Y(cTop) - 14)}`)}${tx(X(fx) + 34, Y(cTop) - 16, 'TiN', '#334155', 'middle', 700)}
          ${lead(`M${n1(X(fx + 9))},${n1(Y(cBot - 13))} H${n1(X(fx + 27))}`)}${tx(X(fx + 29), Y(cBot - 9), 'Q', '#0f766e', 'start', 800)}
          ${lead(`M${n1(X(fx + 20))},${n1(Y(siTop + 56))} V${n1(Y(siBot) + (narrow ? 4 : 7))}`)}${tx(X(fx + 20), Y(siBot) + (narrow ? 17 : 20), lang === 'en' ? `Buried word-line (bWL)` : `埋入式字元線（bWL）`, '#1e3a4f', 'middle', 700)}
          ${lead(narrow ? `M388,${n1(Y(329))} V${n1(Y(siBot) + 4)}` : `M486,328.5 H506`)}${narrow ? `<circle cx="388" cy="${n1(Y(329))}" r="2.6" fill="#0f172a"/>` : ''}${tx(narrow ? 398 : 510, narrow ? Y(siBot) + 17 : 333, lang === 'en' ? `Bit-line (BL)` : `位元線（BL）`, '#1e3a4f', narrow ? 'end' : 'start', 700)}

          <!-- 右側：固定漏電放電曲線 -->
          ${tx(nx, narrow ? 379 : 23, lang === 'en' ? `Constant-leakage V(t)` : `固定漏電放電曲線 V(t)`, '#0f172a', 'start', 700)}
          ${tx(nx, narrow ? 397 : 41, narrow ? svgTextLines(`t_ret = ${tRet.toFixed(0)} ms ·\ntREFW = ${refreshWindowMs} ms`, nx, 397, 17) : `t_ret = ${tRet.toFixed(0)} ms · tREFW = ${refreshWindowMs} ms`, '#475569')}
          <rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" fill="#ffffff"/>
          <rect x="${gx}" y="${py(0.7)}" width="${gw}" height="${n1(gy + gh - py(0.7))}" fill="#fff1e6"/>
          <path d="M${gx},${py(0.7)} H${gx + gw}" stroke="#c2410c" stroke-width="1.2" stroke-dasharray="4 3"/>
          <path d="M${px(refreshWindowMs)},${gy} V${gy + gh + 6}" stroke="#46566c" stroke-width="1.2" stroke-dasharray="4 3"/>
          <path d="M${gx},${py(1.1)} L${px(zero)},${py(1.1 - iLeak * zero / (cCell * 1000))}${zero < 128 ? ` H${gx + gw}` : ''}" fill="none" stroke="#075985" stroke-width="2.4"/>
          <path d="M${gx},${gy - 8} V${gy + gh} H${gx + gw + 8}" fill="none" stroke="#5b6b80" stroke-width="1.5"/>
          <path d="M${gx - 3.5},${gy - 6} L${gx},${gy - 14} L${gx + 3.5},${gy - 6} Z M${gx + gw + 6},${gy + gh - 3.5} L${gx + gw + 14},${gy + gh} L${gx + gw + 6},${gy + gh + 3.5} Z" fill="#5b6b80"/>
          <circle cx="${px(refreshWindowMs)}" cy="${py(vEnd)}" r="4.5" fill="#ffffff" stroke="${ink}" stroke-width="2.4"/>
          ${tx(gx - 6, py(1.1) + (narrow ? -3 : 4), '1.1V', '#075985', 'end', 700)}${tx(gx - 6, py(1.1) + (narrow ? 11 : 20), '(VDD)', '#075985', 'end')}
          ${tx(gx - 6, py(0.7) - 2, 'V_min', '#9a3412', 'end', 700)}${tx(gx - 6, py(0.7) + 14, '=0.7V', '#9a3412', 'end', 700)}
          ${tx(px(refreshWindowMs), gy + gh + 21, 'tREFW', '#334155', 'middle', 700)}
          ${tx(gx + gw + 8, gy + gh + 18, 't', '#334155', 'end', 700)}
          <text x="${nx}" y="${narrow ? 440 : 274}" fill="${low ? '#9a3412' : '#0f766e'}" font-size="13" font-weight="700">${low ? say('模型裕度較低，\n須查核實際記憶體規格', 'Low model margin;\ncheck device specs') : say('模型保持時間大於\n參考刷新視窗', narrow ? 'Model retention\nexceeds reference\nwindow' : 'Model retention exceeds\nreference window')}</text>`;
      };
      // 讀取動作：手機版放在會跟著滑桿改變的部分之後
      const reading = (x, y, zh, en) => `<text x="${x}" y="${y}" fill="#475569" font-size="13">${svgTextLines(lang === 'en' ? en : zh, x, y, 18)}</text>`;

      viewportHtml = `
        <svg viewBox="0 0 800 466" xmlns="http://www.w3.org/2000/svg" data-phone="0 0 400 484; =; 0 500 400 ${lang === 'en' ? 58 : 40}" role="img" aria-label="${lang === 'en' ? 'DRAM 1T1C High-Aspect Capacitor Structure and Discharge Kinetics' : 'DRAM 1T1C 高深寬比電容結構與放電保持動力學'}">
          <g class="wide-only">${drawDram()}</g><g class="phone-only" data-piece="0">${drawDram(true)}</g>

          <g class="wide-only">${reading(510, 366, '字元線控制存取電晶體，\n使儲存電容與位元線連接。\n感測放大器讀取微小電壓差。', 'The word-line controls the access transistor,\nconnecting the cell capacitor to the bit-line.\nThe sense amplifier reads the small\nvoltage difference.')}</g>
          <g class="phone-only" data-piece="1">${reading(6, 514, '字元線控制存取電晶體，使儲存電容與位元線連接。\n感測放大器讀取微小電壓差。', 'The word-line controls the access transistor,\nconnecting the cell capacitor to the bit-line.\nThe sense amplifier reads the small voltage difference.')}</g>
        </svg>
      `;

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch13_metric_dram_ar}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">${dramAR}:1 (${cCell.toFixed(1)} fF)</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? `ZAZ high-k ~ 36 · Stored charge ${(cCell * 1.1).toFixed(1)} fC` : `ZAZ 高介電常數 k ~ 36 · 儲存電荷 ${(cCell * 1.1).toFixed(1)} fC`}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch13_metric_retention}</div>
          <div class="eng-obj-metric-value" style="color: ${dramTemp > 85 ? '#f59e0b' : '#38bdf8'};">${refreshWindowMs} ms ${dramTemp > 85 ? (lang === 'en' ? '(2× refresh rate)' : '(2× 雙頻)') : ''}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? `Constant leakage ${iLeak.toFixed(1)} fA · Retention ${tRet.toFixed(0)} ms` : `固定漏電 ${iLeak.toFixed(1)} fA · 保持時間 ${tRet.toFixed(0)} ms`}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? 'Model retention margin' : '模型保持裕度'}</div>
          <div class="eng-obj-metric-value" style="color: ${retMargin >= 2.0 ? 'var(--semi-teal)' : '#ef4444'};">${lang === 'en' ? `${retMargin}× Margin` : `${retMargin}× 裕度`}</div>
          <div class="eng-obj-metric-note">${retMargin >= 2.0 ? (lang === 'en' ? 'Higher model margin; not a data-reliability guarantee' : '較高模型裕度；不代表資料可靠度保證') : (lang === 'en' ? 'Lower model margin; check the actual device conditions' : '較低模型裕度；須查核實際料號條件')}</div>
        </div>
      `;

      footerNote = t.ch13_dram_desc;
      footerNote += lang === 'en' ? ' This example compares retention with 64/32 ms refresh windows. tREFI is the average interval between refresh commands and is a different quantity. Actual refresh conditions depend on the memory part and temperature specification. <a href="https://assets.micron.com/adobe/assets/urn:aaid:aem:5ea148c8-e3fe-489e-8489-99b1b9cdcd3c/renditions/original/as/ddr5-new-features-white-paper.pdf" target="_blank" rel="noopener noreferrer">Refresh commands and tREFI definition (Micron, p. 2)</a>.' : ' 本例以 64/32 ms 刷新視窗比較保持時間；tREFI 則是刷新命令的平均間隔，兩者不同。實際刷新條件依記憶體料號與溫度規格。<a href="https://assets.micron.com/adobe/assets/urn:aaid:aem:5ea148c8-e3fe-489e-8489-99b1b9cdcd3c/renditions/original/as/ddr5-new-features-white-paper.pdf" target="_blank" rel="noopener noreferrer">刷新命令與 tREFI 定義（Micron，第 2 頁）</a>。';
    } else if (activeTab === 'nand') {
      controlsHtml = `
        <div class="eng-obj-slider-panel">
          <div class="eng-obj-slider-item">
            <label for="ch13NandSlider">${t.ch13_layers_slider}</label>
            <input type="range" class="eng-obj-range-input" id="ch13NandSlider" min="128" max="320" step="8" value="${nandLayers}">
            <span class="eng-obj-slider-val">${nandLayers} ${lang === 'en' ? 'layers' : '層'}</span>
          </div>
          <div style="margin-left: auto; display: flex; align-items: center; gap: 8px;">
            <span style="font-size: 13px; color: #94a3b8; font-variant-numeric: tabular-nums;">${lang === 'en' ? `Total stack height:` : `總堆疊厚度:`} <strong style="color: #38bdf8; font-size: 13px;">${stackH} µm</strong></span>
            <span class="ch13-status-badge" style="font-size: 11px; padding: 2px 7px; border-radius: 4px; background: rgba(15,23,42,0.6); border: 1px solid var(--border-subtle); color: #fbbf24; font-weight: 700;">
              ${lang === 'en' ? `HAR hole aspect ratio:` : `HAR 孔深寬比:`} ${harAR}:1 (${lang === 'en' ? `${decks} Deck${decks > 1 ? 's' : ''}` : `${decks} 疊層`})
            </span>
          </div>
        </div>
      `;

      // 4.5.0：陣列與階梯是同一疊字元線的同一張剖面。每一條畫出來的字元線代表 18 層，堆疊高度與層數成正比。
      // narrow：手機直排的 400 寬版。陣列與階梯佔滿整個寬度，俯視小圖與說明移到下方。
      const tiers = Math.round(nandLayers / 18), wH = 9;
      const drawNand = (narrow = false) => {
      const pitch = narrow ? 14 : 15.4;
      const [base, xL, xA, xR, stairW] = narrow ? [338, 16, 194, 396, 190] : [356, 176, 452, 774, 270], stepW = stairW / tiers;
      const holes = narrow ? [44, 104, 164] : [212, 314, 416];
      const top = base - tiers * pitch;
      const wy = i => base - (i + 1) * pitch + 1; // 第 i 條字元線（由下往上）的頂面
      const wEnd = i => xA + stairW - i * stepW; // 上層最短，每一階都露出來
      // Deck 接合面：把堆疊分成 decks 段，每段的孔分開蝕刻，接合處略有偏移
      const joints = Array.from({ length: decks - 1 }, (_, i) => Math.round(tiers * (i + 1) / decks));
      const seg = [0, ...joints, tiers];
      const hole = (cx, y0, y1) => { // 孔壁往內：ONO、多晶矽通道、中空
        const w = [22, 16, 11];
        return rc('nit', cx - w[0], y1, w[0] * 2, y0 - y1) + rc('poly', cx - w[1], y1, w[1] * 2, y0 - y1) + rc('air', cx - w[2], y1, w[2] * 2, y0 - y1);
      };
      const [ix, iy] = narrow ? [54, 416] : [84, decks > 1 ? 318 : 272]; // 俯視小圖中心
      const deckName = lang === 'en' ? `Deck joint\n(${decks}-Stack)` : `Deck 拼接介面\n(${decks}-Stack)`;

      return `
          ${tx(narrow ? 4 : (xL + xA) / 2, narrow ? 15 : 26, lang === 'en' ? `${nandLayers} alternating tiers · ${stackH} µm total` : `${nandLayers} 層交替堆疊 · 總厚度 ${stackH} µm`, '#0f172a', narrow ? 'start' : 'middle', 700)}
          ${tx(xR, narrow ? 33 : 26, lang === 'en' ? `Word-line staircase (${nandLayers} tiers)` : `字元線階梯狀引出（${nandLayers} 層階梯）`, '#0f172a', 'end', 700)}

          <!-- 介電質填滿整個剖面，鎢字元線一路從陣列延伸到階梯 -->
          ${rc('ox', xL, top - 12, xR - xL, base - top + 12)}
          ${Array.from({ length: tiers }, (_, i) => rc('w', xL, wy(i), wEnd(i) - xL, wH, 0, 1)).join('')}
          <!-- 接觸插塞：每一階各落一支 -->
          ${Array.from({ length: tiers }, (_, i) => rc('cu', wEnd(i) - stepW / 2 - 3, top - 24, 6, wy(i) - top + 24, 0, 1)).join('')}
          <!-- 通道孔：每一段 deck 各自挖，再接起來 -->
          ${holes.map(cx => seg.slice(0, -1).map((s, d) => hole(cx + (d % 2 ? 5 : 0), base - s * pitch, d === decks - 1 ? top - 12 : base - seg[d + 1] * pitch)).join('')).join('')}
          ${rc('si', xL, base, xR - xL, 14)}
          ${joints.map(j => `<path d="M${xL - (narrow ? 12 : 8)},${n1(base - j * pitch)} H${xA + 6}" stroke="#c2410c" stroke-width="1.8" stroke-dasharray="6 4"/>`).join('')}
          ${decks > 1 && narrow ? `<path d="M4,74 V${n1(base - joints[0] * pitch)}" stroke="#c2410c" stroke-width="1.4"/>${tx(4, 48, svgTextLines(deckName, 4, 48, 16), '#9a3412', 'start', 700)}` : ''}
          ${decks > 1 && !narrow ? `<text x="${xL - 12}" y="${n1(base - joints[0] * pitch - (decks > 2 ? pitch * tiers / 6 : 0) + 4)}" text-anchor="end" fill="#9a3412" font-size="13" font-weight="700">${svgTextLines(deckName, xL - 12, n1(base - joints[0] * pitch - (decks > 2 ? pitch * tiers / 6 : 0) - 4), 17)}</text>` : ''}

          <!-- 俯視：一個孔的同心圓構造 -->
          <g transform="translate(${ix}, ${iy})">
            ${rc('w', -46, -46, 92, 92, 4)}
            ${[['nit', 36], ['poly', 26], ['air', 17]].map(([m, r]) => `<circle r="${r}" fill="${M[m][0]}" stroke="${M[m][1]}" stroke-width="1.4"/>`).join('')}
          </g>
          ${lead(narrow ? `M${holes[0] - 6},${iy - 31} V${base - 10}` : `M${ix + 31},${iy + 6} H${212 - 22}`)}

          ${lead(narrow ? `M${ix + 28},${iy - 14} H${ix + 56}` : `M${ix - 22},${iy + 23} V${iy + 58}`)}${tx(narrow ? ix + 59 : ix - 22, narrow ? iy - 10 : iy + 71, 'ONO', '#166534', narrow ? 'start' : 'middle', 700)}
          ${lead(narrow ? `M${ix + 18},${iy + 12} H${ix + 56}` : `M${ix + 14},${iy + 17} L${ix + 24},${iy + 58}`)}${tx(narrow ? ix + 59 : ix + 26, narrow ? iy + 16 : iy + 71, lang === 'en' ? 'poly-Si' : '多晶矽', '#be185d', narrow ? 'start' : 'middle', 700)}

          ${tx(narrow ? 4 : (xL + xA) / 2, narrow ? 482 : 392, lang === 'en' ? `HAR channel holes (AR ${harAR}:1 · diameter 95nm)` : `HAR 垂直通道孔 (深寬比 ${harAR}:1 · 直徑 95nm)`, '#0f172a', narrow ? 'start' : 'middle', 700)}
          ${tx(narrow ? 4 : (xL + xA) / 2, narrow ? 500 : 410, lang === 'en' ? `Charge-trap layer (CTF: ONO) + hollow poly-Si channel` : `電荷陷阱層 (CTF: ONO) + 多晶矽中空通道`, '#475569', narrow ? 'start' : 'middle')}
          ${tx(xR, narrow ? 372 : 392, lang === 'en' ? (narrow ? svgTextLines('Lithographic trimming\nforms the staircase', xR, 372, 17).replace('> <', '><') : `Lithographic trimming forms the staircase`) : `微影「修切 (Trim)」工藝製成微型階梯`, '#0f172a', 'end', 700)}
          ${tx(xR, narrow ? (lang === 'en' ? 408 : 391) : 410, lang === 'en' ? `TLC die capacity: ${(dieCapacity / 1000).toFixed(2)} Tb (${dieCapacity} Gb)` : `單顆晶粒 TLC 裸晶容量: ${(dieCapacity / 1000).toFixed(2)} Tb (${dieCapacity} Gb)`, '#475569', 'end')}`;
      };
      viewportHtml = `
        <svg viewBox="0 0 800 424" xmlns="http://www.w3.org/2000/svg" data-phone="0 0 400 506" role="img" aria-label="${lang === 'en' ? '3D NAND Flash High Aspect Ratio Architecture and Multi-Deck Staircase' : '3D NAND 高深寬比通道孔與多階字元線階梯架構'}">
          <g class="wide-only">${drawNand()}</g><g class="phone-only" data-piece="0">${drawNand(true)}</g>
        </svg>
      `;

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch13_metric_nand_layers}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">${lang === 'en' ? `${nandLayers} layers (${stackH} µm)` : `${nandLayers} 層 (${stackH} µm)`}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? `${decks}-deck aligned stack (${decks} decks)` : `${decks} 層多階對準堆疊（${decks} 疊架構）`}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? `HAR hole aspect ratio` : `HAR 深孔高寬比`}</div>
          <div class="eng-obj-metric-value" style="color: #fbbf24;">${lang === 'en' ? `${harAR}:1 Aspect Ratio` : `${harAR}:1 深寬比`}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? `Low-temperature plasma rapidly etches through micrometers of alternating dielectrics` : `低溫電漿極速穿透多微米交替介電層`}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? `Storage capacity per die` : `單顆裸晶儲存容量`}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-teal);">${lang === 'en' ? `${(dieCapacity / 1000).toFixed(2)} Tb / Die` : `${(dieCapacity / 1000).toFixed(2)} Tb／裸晶`}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? `TLC (3-bit/cell) stores data in 8 threshold-voltage levels` : `TLC (3-bit/cell) 8階電壓臨界量化儲存`}</div>
        </div>
      `;

      footerNote = t.ch13_nand_desc;
    } else if (activeTab === 'hbm') {
      // 4.5.0：HBM 堆疊與處理器並排在同一片中介層上。銅 TSV 對齊貫穿每顆晶粒，資料由基底晶粒經中介層的平行導線送到處理器。
      // narrow：手機直排的 400 寬版。晶粒名稱寫進晶粒左半，TSV 收在右半，處理器仍在同一片中介層上。
      const drawHbm = (narrow = false) => {
      const [sx, sw, t0, gapT] = narrow ? [14, 240, 149, 12] : [268, 210, 289, 21], tsv = Array.from({ length: 9 }, (_, i) => t0 + i * gapT);
      const dieY = i => narrow ? 24 + i * 60 : 40 + i * 48, dieH = narrow ? 42 : 32; // i = 0 在最上面
      const baseY = dieY(4), baseH = 46, ipY = narrow ? 328 : 292, ipH = 66, half = narrow ? 9 : 8, cuW = narrow ? 5 : 6;
      const bumps = (xs, y, r = 5) => xs.map(x => `<ellipse cx="${x}" cy="${y}" rx="${r + 1}" ry="${half}" fill="${M.solder[0]}" stroke="${M.solder[1]}" stroke-width="1.2"/>`).join('');
      const [px, pw, pitch] = narrow ? [268, 128, 8.5] : [582, 186, 13], lanes = 8;
      // 每條導線兩端都落在凸塊正下方：HBM 側由右往左、處理器側由左往右，一條套一條不交叉
      const pBump = Array.from({ length: 13 }, (_, i) => n1(px + pitch + 1 + i * pitch)), phy = i => tsv[8 - i], rx = pBump;
      const lane = i => `M${phy(i)},${ipY} V${ipY + 9 + i * 7} H${rx[i]} V${ipY}`;
      const dieName = i => lang === 'en' ? `DRAM core die #${i + 1}\n(~30 µm thinning)` : `DRAM 核心晶粒 #${i + 1}\n（~30 µm 超薄削磨）`;
      return `
          <!-- 中介層：下方用錫球接到載板 -->
          ${narrow ? rc('si', 14, ipY, 384, ipH, 2) : rc('si', 236, ipY, 548, ipH, 2)}
          ${Array.from({ length: 13 }, (_, i) => `<circle cx="${narrow ? 26 + i * 30 : 258 + i * 42}" cy="${ipY + ipH + 8}" r="8" fill="${M.solder[0]}" stroke="${M.solder[1]}" stroke-width="1.2"/>`).join('')}
          <!-- 底層邏輯控制晶粒 -->
          ${rc('die', sx, baseY, sw, baseH, 2)}
          ${tsv.map(x => rc('cu', x - cuW / 2, baseY, cuW, baseH, 0, 1)).join('')}
          <!-- 四顆 DRAM 核心晶粒：TSV 與微凸塊上下對齊 -->
          ${[0, 1, 2, 3].map(i => `${rc('hbm', sx, dieY(i), sw, dieH, 2)}${tsv.map(x => rc('cu', x - cuW / 2, dieY(i), cuW, dieH, 0, 1)).join('')}${bumps(tsv, dieY(i) + dieH + half, 4)}`).join('')}
          ${bumps(tsv, ipY - half, 4)}
          <!-- 處理器：主動面朝下，厚度與 HBM 堆疊相近 -->
          ${rc('die', px, dieY(0), pw, baseY + baseH - dieY(0), 2)}
          <rect x="${px + 1}" y="${dieY(0) + 1}" width="${pw - 2}" height="${baseY + baseH - dieY(0) - 16}" fill="#ccfbf1"/>
          ${bumps(pBump, ipY - half, narrow ? 2.6 : 3)}
          ${tx(px + pw / 2, 158, lang === 'en' ? 'Processor' : '處理器', '#0f172a', 'middle', 700)}
          <!-- 平行導線：底線是銅，流動的虛線是資料 -->
          ${Array.from({ length: lanes }, (_, i) => `<path d="${lane(i)}" fill="none" stroke="#f4b183" stroke-width="4"/><path d="${lane(i)}" fill="none" stroke="#9a3412" stroke-width="1.6" class="anim-data-flow"/>`).join('')}
          <!-- 標籤都在左側，不蓋住 TSV -->
          ${[0, 1, 2, 3].map(i => narrow ? tx(sx + 6, dieY(i) + 18, svgTextLines(dieName(i), sx + 6, dieY(i) + 18, 16), '#075985', 'start', 700) : `${lead(`M${sx},${dieY(i) + 16} H250`)}<text x="246" y="${dieY(i) + 14}" text-anchor="end" fill="#075985" font-size="13" font-weight="700">${svgTextLines(dieName(i), 246, dieY(i) + 13, 16)}</text>`).join('')}
          ${narrow ? tx(sx + 6, baseY + 20, svgTextLines(lang === 'en' ? 'Base logic die /\nbuffer die' : '底層邏輯控制晶粒\n（Base Die）', sx + 6, baseY + 20, 16), '#115e59', 'start', 700) : lead(`M${sx},${baseY + 14} H250`)
            + tx(246, baseY + 18, lang === 'en' ? `Base logic die / buffer die` : `底層邏輯控制晶粒（Base Die）`, '#0f766e', 'end', 700)}
          ${narrow ? lead(`M${sx},${baseY + 14} H6 V430`) + tx(4, 443, svgTextLines(lang === 'en' ? 'BIST self-test, repair circuits and 1024-bit PHY' : '內建 BIST 自我檢測、修復電路與 1024-bit PHY 介面', 4, 443, 17), '#475569') : `${lead(`M${sx},${baseY + 34} H60 V276`)}<text x="24" y="290" fill="#475569" font-size="13">${lang === 'en' ? svgTextLines('BIST self-test, repair circuits\nand 1024-bit PHY', 24, 290, 17) : svgTextLines('內建 BIST 自我檢測、\n修復電路與 1024-bit PHY 介面', 24, 290, 17)}</text>`}
          ${narrow ? '' : lead(`M236,${ipY + 50} H220`)}${tx(narrow ? 22 : 216, narrow ? ipY + 38 : ipY + 54, lang === 'en' ? 'Interposer' : '中介層', '#334155', narrow ? 'start' : 'end', 700)}
          ${narrow ? lead(`M${tsv[4]},${dieY(0)} V16`) : lead(`M${tsv[8]},54 L${sx + sw + 18},54`)}${tx(narrow ? tsv[4] : sx + sw + 22, narrow ? 13 : 58, 'TSV', '#9a3412', narrow ? 'middle' : 'start', 700)}
          ${lead(narrow ? `M${tsv[0] - 5},${dieY(1) - 9} H${sx + (lang === 'en' ? 84 : 50)}` : `M${tsv[8] + 5},${dieY(1) - 8} L${sx + sw + 18},${dieY(1) - 8}`)}${tx(narrow ? sx + 6 : sx + sw + 22, dieY(1) - (narrow ? 4.5 : 3), lang === 'en' ? 'Micro-bump' : '微凸塊', '#475569', 'start', 700)}
          ${tx(narrow ? 14 : 268, narrow ? 424 : 404, `1024-bit ${lang === 'en' ? 'Ultra-wide parallel bus' : '超寬並行總線'}`, '#9a3412', 'start', 700)}
          ${tx(px + pw, narrow ? 424 : 404, '&gt; 1.2 TB/s', '#0f766e', 'end', 700)}`;
      };
      viewportHtml = `
        <svg viewBox="0 0 800 424" xmlns="http://www.w3.org/2000/svg" data-phone="0 0 400 450" role="img" aria-label="${lang === 'en' ? 'HBM 3D TSV High-Bandwidth Stacking' : 'HBM 3D TSV 高頻寬立體堆疊架構'}">
          <g class="wide-only">${drawHbm()}</g><g class="phone-only" data-piece="0">${drawHbm(true)}</g>
        </svg>
      `;

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch13_metric_hbm_bw}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">&gt; 1.2 TB/s</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? `HBM3e provides high memory bandwidth for AI GPUs` : `HBM3e 提供 AI GPU 充足記憶體頻寬`}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? `Bus width` : `匯流排位元寬度`}</div>
          <div class="eng-obj-metric-value">1024-bit</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? `Greater parallelism than conventional DDR5 (32-bit/ch)` : `傳統 DDR5 (32-bit/ch) 難以企及之平行度`}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? `Die thickness (thinning)` : `裸晶薄化厚度`}</div>
          <div class="eng-obj-metric-value">~ 30 µm</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? `Precision back-grinding and micro-bump thermocompression bonding (TCB)` : `精密背磨與微凸塊熱壓鍵合 (TCB)`}</div>
        </div>
      `;

      footerNote = t.ch13_hbm_desc;
    }

    renderEngineeringCard(container, `
      <section class="eng-obj-card" aria-labelledby="engObjCh13Title">
        <header class="eng-obj-header">
          <div class="eng-obj-badge-row">
            <span class="eng-obj-badge">${t.badge_prefix} · CH 13</span>
            <span class="eng-obj-status">${t.live_sim}</span>
          </div>
          <h2 class="eng-obj-title" id="engObjCh13Title">${t.ch13_title}</h2>
          <p class="eng-obj-subtitle">${t.ch13_sub}</p>
        </header>

        <div class="eng-obj-controls">
          <div class="eng-obj-tab-group" role="group" aria-label="${lang === 'en' ? 'Engineering views' : '工程圖視圖'}">
            <button type="button" class="eng-obj-tab ${activeTab === 'dram' ? 'is-active' : ''}" data-tab="dram" aria-pressed="${activeTab === 'dram'}">${t.ch13_tab_dram}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'nand' ? 'is-active' : ''}" data-tab="nand" aria-pressed="${activeTab === 'nand'}">${t.ch13_tab_nand}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'hbm' ? 'is-active' : ''}" data-tab="hbm" aria-pressed="${activeTab === 'hbm'}">${t.ch13_tab_hbm}</button>
          </div>
          ${controlsHtml}
        </div>

        <div class="eng-obj-viewport">
          ${viewportHtml}
        </div>

        <div class="eng-obj-dashboard">
          ${dashboardHtml}
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Memory & Emerging NVM Clauses' : '記憶體全譜系（記憶體譜系）'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: var(--semi-teal);">${lang === 'en' ? 'DRAM 4F² · CBA · HBM · MRAM/FeRAM' : 'DRAM 4F² · CBA · HBM · MRAM/FeRAM'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'DRAM 4F² VCT/3D, 3D NAND CBA, HBM MR-MUF/TC-NCF & MRAM/RRAM/FeRAM' : 'DRAM 4F² VCT/3D、3D NAND CBA、HBM MR-MUF/TC-NCF 與 MRAM/RRAM/FeRAM'}</div>
          </div>
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Charge-Sharing & F-N Tunneling Law' : 'DRAM 電荷分配與 F-N 穿隧律（物理定律）'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #0284c7;">${lang === 'en' ? 'ΔV_BL = Vdd/[2(1+C_BL/C_s)] · BW = N·R/8' : 'ΔV_BL = Vdd/[2(1+C_BL/C_s)] · BW = N·R/8'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'DRAM 50:1 capacitor, 3D NAND F-N tunneling & HBM4 2048-bit BW' : 'DRAM 50:1 高深寬比電容、3D NAND F-N 穿隧與 HBM4 2048-bit 頻寬'}</div>
          </div>
                  <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Failure & OCAP Teaching Topics' : '失效與 OCAP 教學議題'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #d97706;">${lang === 'en' ? 'DRAM VRT · WL Mo Void · HBM MR-MUF' : 'DRAM 可變保持時間（VRT）· 字元線鉬空洞 · HBM 模塑底填（MR-MUF）'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'Topics: DRAM VRT and On-Die ECC; word-line fill and fluorine-free Mo; HBM bridges and MR-MUF. No claim of eliminating failures.' : '議題：DRAM VRT 與 On-Die ECC、字元線填孔與無氟鉬、HBM 橋接與 MR-MUF；不宣稱能消除失效。'}</div>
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

    const arSlider = container.querySelector('#ch13ArSlider');
    if (arSlider) {
      bindEngineeringEvent(arSlider, 'input', (e) => {
        dramAR = parseInt(e.target.value, 10);
        update();
      });
    }

    const tempSlider = container.querySelector('#ch13TempSlider');
    if (tempSlider) {
      bindEngineeringEvent(tempSlider, 'input', (e) => {
        dramTemp = parseInt(e.target.value, 10);
        update();
      });
    }

    const nandSlider = container.querySelector('#ch13NandSlider');
    if (nandSlider) {
      bindEngineeringEvent(nandSlider, 'input', (e) => {
        nandLayers = parseInt(e.target.value, 10);
        update();
      });
    }
  }

  update();
}

/**
 * ══════════════════════════════════════════════════════════════════════════════
 * 13. Ch 15 CD-SEM 臨界尺寸掃描電鏡、光學明暗場缺陷與橢偏儀薄膜量測模型 (Metrology & Inspection)
 * ══════════════════════════════════════════════════════════════════════════════
 */
export { renderMemoryTechObject as render };
