import { renderEngineeringCard, bindEngineeringEvent, registerEngineeringCleanup, disposeEngineeringObject } from '../engineering-object-controls.js';
import { esc, svgTextLines, TEXTS } from './shared.js';

export function renderTransistor3DObject(container, lang = 'zh') {
  const t = TEXTS[lang] || TEXTS.zh;
  let activeGen = 'finfet'; // 'planar' | 'finfet' | 'gaa'
  let finHeight = 45; // nm (30 ~ 65 nm)
  let finWidth = 6; // nm (4 ~ 12 nm)
  let nsWidth = 35; // nm (20 ~ 55 nm)
  let nsLayers = 3; // 2 ~ 4 layers

  function update() {
    let viewportHtml = '';
    let dashboardHtml = '';
    let footerNote = '';
    let controlsHtml = '';

    // 物理量計算
    let weffNm = 100;
    let ssMvDec = 92.0;
    let ionRatio = 1.0;
    const tNs = 5; // 奈米片厚度 5nm

    if (activeGen === 'planar') {
      weffNm = 100;
      ssMvDec = 92.5;
      ionRatio = 1.0;
    } else if (activeGen === 'finfet') {
      weffNm = 2 * finHeight + finWidth;
      // 隨鰭片變薄，靜電控制更強，SS 更低
      ssMvDec = 62.0 + 1.1 * (finWidth - 4) + 0.08 * (65 - finHeight);
      ionRatio = (weffNm / 100) * Math.pow(85 / ssMvDec, 1.1);
      controlsHtml = `
        <div class="ch12-geometry-controls" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 12px; margin-top: 10px; padding: 12px; background: rgba(15, 23, 42, 0.6); border-radius: 8px; border: 1px solid rgba(56, 189, 248, 0.2);">
          <div>
            <div style="display: flex; justify-content: space-between; font-size: 11px; margin-bottom: 4px;">
              <span style="color: #94a3b8; font-weight: 600;">${t.ch12_fin_height_slider}</span>
              <span style="color: #38bdf8; font-weight: 750; font-family: monospace;">${finHeight} nm</span>
            </div>
            <input type="range" id="ch12FinHeightSlider" min="30" max="65" step="1" value="${finHeight}" style="width: 100%; accent-color: #0ea5e9; cursor: pointer;">
            <div style="display: flex; justify-content: space-between; font-size: 9px; color: #64748b; margin-top: 2px;">
              <span>${lang === 'en' ? `30 nm (height example)` : `30 nm（高度例值）`}</span>
              <span>${lang === 'en' ? `45 nm (default height)` : `45 nm（預設高度）`}</span>
              <span>${lang === 'en' ? `65 nm (height example)` : `65 nm（高度例值）`}</span>
            </div>
          </div>
          <div>
            <div style="display: flex; justify-content: space-between; font-size: 11px; margin-bottom: 4px;">
              <span style="color: #94a3b8; font-weight: 600;">${t.ch12_fin_width_slider}</span>
              <span style="color: #10b981; font-weight: 750; font-family: monospace;">${finWidth} nm</span>
            </div>
            <input type="range" id="ch12FinWidthSlider" min="4" max="12" step="1" value="${finWidth}" style="width: 100%; accent-color: #10b981; cursor: pointer;">
            <div style="display: flex; justify-content: space-between; font-size: 9px; color: #64748b; margin-top: 2px;">
              <span>${lang === 'en' ? `4 nm (width example)` : `4 nm（寬度例值）`}</span>
              <span>${lang === 'en' ? `6 nm (illustrative 3nm node)` : `6 nm（3nm 節點例示）`}</span>
              <span>${lang === 'en' ? `12 nm (illustrative 16nm node)` : `12 nm（16nm 節點例示）`}</span>
            </div>
          </div>
        </div>
      `;
    } else {
      // GAA
      weffNm = nsLayers * (2 * nsWidth + 2 * tNs);
      ssMvDec = 60.5 + 35.0 / nsWidth;
      ionRatio = (weffNm / 100) * Math.pow(85 / ssMvDec, 1.25);
      controlsHtml = `
        <div class="ch12-geometry-controls" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 12px; margin-top: 10px; padding: 12px; background: rgba(15, 23, 42, 0.6); border-radius: 8px; border: 1px solid rgba(56, 189, 248, 0.2);">
          <div>
            <div style="display: flex; justify-content: space-between; font-size: 11px; margin-bottom: 4px;">
              <span style="color: #94a3b8; font-weight: 600;">${t.ch12_ns_width_slider}</span>
              <span style="color: #38bdf8; font-weight: 750; font-family: monospace;">${nsWidth} nm</span>
            </div>
            <input type="range" id="ch12NsWidthSlider" min="20" max="55" step="1" value="${nsWidth}" style="width: 100%; accent-color: #0ea5e9; cursor: pointer;">
            <div style="display: flex; justify-content: space-between; font-size: 9px; color: #64748b; margin-top: 2px;">
              <span>${lang === 'en' ? `20 nm (narrow-sheet example)` : `20 nm（窄片例值）`}</span>
              <span>${lang === 'en' ? `35 nm (default sheet width)` : `35 nm（預設片寬）`}</span>
              <span>${lang === 'en' ? `55 nm (wide-sheet example)` : `55 nm（寬片例值）`}</span>
            </div>
          </div>
          <div>
            <div style="display: flex; justify-content: space-between; font-size: 11px; margin-bottom: 4px;">
              <span style="color: #94a3b8; font-weight: 600;">${t.ch12_ns_layers_slider}</span>
              <span style="color: #f59e0b; font-weight: 750; font-family: monospace;">${lang === 'en' ? `${nsLayers} sheets` : `${nsLayers} 層`}</span>
            </div>
            <input type="range" id="ch12NsLayersSlider" min="2" max="4" step="1" value="${nsLayers}" style="width: 100%; accent-color: #f59e0b; cursor: pointer;">
            <div style="display: flex; justify-content: space-between; font-size: 9px; color: #64748b; margin-top: 2px;">
              <span>${lang === 'en' ? `2 sheets (example)` : `2 層（例示）`}</span>
              <span>${lang === 'en' ? `3 sheets (A16/N2 teaching example)` : `3 層（A16/N2 教學例示）`}</span>
              <span>${lang === 'en' ? `4 sheets (example)` : `4 層（例示）`}</span>
            </div>
          </div>
        </div>
      `;
    }

    if (activeGen === 'planar') {
      viewportHtml = `
        <svg viewBox="0 0 800 440" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${lang === 'en' ? `Planar MOSFET cutaway schematic; not to scale` : `平面 MOSFET 立體剖面示意；非按比例`}">
          <g transform="translate(180, 80)">
            <!-- 3D 等角投影基底 (Silicon Substrate Base) -->
            <polygon points="220,40 380,120 180,220 20,140" fill="#334155" stroke="#475569" stroke-width="1.2"/>
            <polygon points="20,140 180,220 180,260 20,180" fill="#1e293b" stroke="#334155"/>
            <polygon points="180,220 380,120 380,160 180,260" fill="#0f172a" stroke="#334155"/>

            <!-- 源極 (Source N+) 與汲極 (Drain N+) -->
            <polygon points="60,120 120,150 90,165 30,135" fill="#f59e0b"/>
            <text x="50" y="145" fill="#09131b" font-size="10.5" font-weight="700">${lang === 'en' ? 'Source (N⁺)' : '源極 (N⁺)'}</text>

            <polygon points="280,100 340,130 310,145 250,115" fill="#f59e0b"/>
            <text x="310" y="125" fill="#09131b" font-size="10.5" font-weight="700">${lang === 'en' ? 'Drain (N⁺)' : '汲極 (N⁺)'}</text>

            <!-- 2D 通道 (Channel - 僅限表面單一平面薄層) -->
            <polygon points="140,110 240,160 210,175 110,125" fill="#0284c7" opacity="0.85"/>
            <path d="M 175,168 L 175,154" fill="none" stroke="#0284c7" stroke-width="1"/>
            <text x="175" y="180" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="700">${lang === 'en' ? `2D surface channel (top-gate control)` : `2D 表面通道（單面控制）`}</text>

            <!-- 閘極氧化層與金屬閘極 (Gate Electrode) -->
            <polygon points="175,70 235,100 175,130 115,100" fill="#64748b" stroke="#94a3b8"/>
            <polygon points="115,100 175,130 175,145 115,115" fill="#475569" stroke="#64748b"/>
            <polygon points="175,130 235,100 235,115 175,145" fill="#334155" stroke="#64748b"/>
            <text x="175" y="95" text-anchor="middle" fill="#ffffff" font-size="11.5" font-weight="700">${lang === 'en' ? `Gate` : `閘極`}</text>

            <!-- 漏電路徑標註 -->
            <path d="M 100,165 Q 180,210 260,135" fill="none" stroke="#ef4444" stroke-width="2" stroke-dasharray="3 3"/>
            <text x="180" y="205" text-anchor="middle" fill="#ef4444" font-size="11" font-weight="700">${lang === 'en' ? `Short-channel leakage schematic` : `短通道漏電示意`}</text>

            <!-- 物理標籤浮水印 -->
            <rect x="230" y="20" width="180" height="42" rx="4" fill="#0f172a" opacity="0.85" stroke="#ef4444" stroke-width="1"/>
            <text x="320" y="38" text-anchor="middle" fill="#f87171" font-size="10.5" font-weight="750">SS = ln(10)·(kT/q)·(1+Cd/Cox)</text>
            <text x="320" y="52" text-anchor="middle" fill="#cbd5e1" font-size="9.5">${lang === 'en' ? `SS ≈ ${ssMvDec.toFixed(1)} mV/dec (teaching value)` : `SS ≈ ${ssMvDec.toFixed(1)} mV/dec（教學例值）`}</text>
          </g>
        </svg>
      `;
      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch12_gate_wrap}</div>
          <div class="eng-obj-metric-value">${lang === 'en' ? `1 control face (top gate)` : `1 面控制（頂閘極）`}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? `Gate covers the channel top surface; geometry schematic` : `閘極覆蓋通道頂面；本圖為幾何示意`}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch12_ss_calc_label}</div>
          <div class="eng-obj-metric-value" style="color: #ef4444; font-family: monospace;">${ssMvDec.toFixed(1)} mV/dec</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? `Teaching SS value; off-state leakage and standby power are not calculated` : `SS 為教學例值；未計算關態漏電或待機功耗`}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch12_weff_label}</div>
          <div class="eng-obj-metric-value">${lang === 'en' ? `${weffNm} nm (teaching baseline 1.0x)` : `${weffNm} nm（教學基準 1.0x）`}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? `Fixed reference geometry, not an equal-footprint device comparison` : `固定基準幾何，不代表等面積器件比較`}</div>
        </div>
      `;
      footerNote = t.ch12_planar_desc;
    } else if (activeGen === 'finfet') {
      // 2.37.5：鰭片與矽基底同一材料、連續一體，穿過 STI，只有上部 H_fin 露出 STI 表面；閘極與 high-k 只包覆露出段。
      // 2.37.4：依 H_fin、W_fin 等比例（同一 nm→px 比例）畫出高窄鰭片，沿源極→汲極方向延伸；閘極跨過鰭片中段，
      // 包覆頂面與兩側面（Tri-Gate），閘極端面畫出鰭片截面外的 high-k 倒 U 形。等角投影，視點在 +x、+y、+z 方向。
      const k = 2.2; // px / nm（高與寬同一比例）
      const H = finHeight * k, W = finWidth * k, g = 12, hk = 3.5, base = 22;
      const ox = 250, oy = 262;
      // 二等角投影：x（源極→汲極）往右下、y（鰭寬方向）往左下、z 往上
      const Q = (x, y, z) => [ox + x * 0.94 - y * 0.6, oy + x * 0.25 + y * 0.45 - z];
      const P = (x, y, z) => Q(x, y, z).map(v => v.toFixed(1)).join(',');
      const poly = (pts, fill, stroke, extra = '') => `<polygon points="${pts.join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="1.2" stroke-linejoin="round"${extra}/>`;
      const box = (x0, x1, y0, y1, z0, z1, c) => poly([P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)], c.front, c.line)
        + poly([P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1)], c.side, c.line)
        + poly([P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], c.top, c.line);
      const SI = { top: '#dbe3ea', front: '#c7d2dc', side: '#b4c1cd', line: '#475569' };
      const EPI = { top: '#c2d6e8', front: '#a7c4dd', side: '#90b2cf', line: '#1e3a5f' };
      const OX = { top: '#eaf2fe', front: '#dbeafe', side: '#c8dcf8', line: '#3b82f6' };
      const MG = { top: '#b4bfcd', front: '#94a3b8', side: '#8392a7', line: '#1e293b' };
      const L = 300, g0 = 120, g1 = 180;
      const zTop = base + H;
      const lab = (pt, dx, dy, text, fill, anchor = 'start', end = null) => {
        const [x, y] = Q(...pt);
        return `<path d="M${x.toFixed(1)},${y.toFixed(1)} L${(x + dx).toFixed(1)},${(y + dy).toFixed(1)}" stroke="#64748b" stroke-width="1" stroke-dasharray="3 3"/><text x="${(x + dx + (anchor === 'end' ? -4 : 4)).toFixed(1)}" y="${(y + dy + 4).toFixed(1)}" text-anchor="${anchor}" fill="${fill}" font-size="12" font-weight="700">${text}</text>`;
      };
      viewportHtml = `
        <svg viewBox="0 0 800 440" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${lang === 'en' ? `FinFET (Tri-Gate) isometric schematic: tall narrow fin from source to drain, gate wrapping top and both sidewalls; fin height and width drawn to the same scale` : `FinFET（Tri-Gate）等角示意：高窄鰭片由源極延伸到汲極，閘極包覆頂面與兩側壁；鰭高與鰭寬同比例繪製`}">
          <text x="24" y="28" fill="#0f172a" font-size="13" font-weight="700">${lang === 'en' ? `Tri-Gate wrap (H_fin=${finHeight}nm, W_fin=${finWidth}nm, H:W = ${(finHeight / finWidth).toFixed(1)} : 1)` : `Tri-Gate 三面包覆（H_fin=${finHeight}nm，W_fin=${finWidth}nm，高寬比 ${(finHeight / finWidth).toFixed(1)} : 1）`}</text>
          <text x="24" y="46" fill="#475569" font-size="11.5">${lang === 'en' ? 'The Si fin is continuous with the substrate and passes through STI; only H_fin protrudes. Gate length is schematic.' : '鰭片與矽基底連續一體，穿過 STI，只有 H_fin 露出表面；閘極長度為示意。'}</text>
          <!-- 矽基底：寬板在 STI 底部；鰭片同色、從基底頂面連續向上穿過 STI -->
          ${box(-30, L + 30, -80, 80, -26, 0, SI)}
          <!-- 遠側 STI（鰭片槽的遠壁） -->
          ${box(-30, L + 30, -80, -W / 2, 0, base, OX)}
          <!-- 穿過 STI 的連續矽鰭（z = 0 → STI 表面），兩側由 STI 填滿 -->
          ${box(0, L, -W / 2, W / 2, 0, base, SI)}
          <!-- 近側 STI -->
          ${box(-30, L + 30, W / 2, 80, 0, base, OX)}
          <!-- 露出段：源極磊晶、通道矽、汲極磊晶（皆在 STI 表面之上） -->
          ${box(0, 70, -W / 2, W / 2, base, zTop, EPI)}
          ${box(70, g0, -W / 2, W / 2, base, zTop, SI)}
          ${box(g1, 230, -W / 2, W / 2, base, zTop, SI)}
          ${box(230, L, -W / 2, W / 2, base, zTop, EPI)}
          <!-- 閘極與 high-k 只包覆露出段（從 STI 表面起算） -->
          ${box(g0, g1, -W / 2 - g, W / 2 + g, base, zTop + g, MG)}
          ${poly([P(g1, -W / 2 - hk, base), P(g1, -W / 2 - hk, zTop + hk), P(g1, W / 2 + hk, zTop + hk), P(g1, W / 2 + hk, base), P(g1, W / 2, base), P(g1, W / 2, zTop), P(g1, -W / 2, zTop), P(g1, -W / 2, base)], '#c4b5fd', '#6d28d9')}
          <!-- 標籤 -->
          ${lab([0, W / 2, zTop - 20], -46, -10, lang === 'en' ? 'Source (epi)' : '源極（磊晶）', '#1e3a5f', 'end')}
          ${lab([L, 0, zTop], 30, -26, lang === 'en' ? 'Drain (epi)' : '汲極（磊晶）', '#1e3a5f')}
          ${lab([150, -W / 2 - g, zTop + g], -30, -36, lang === 'en' ? 'Gate (metal) wraps top + 2 sidewalls' : '閘極（金屬）包覆頂面與兩側壁', '#0f172a', 'end')}
          ${lab([g1, 0, zTop + hk / 2], 46, -44, lang === 'en' ? 'High-k dielectric' : 'High-k 介電層', '#6d28d9')}
          ${lab([L + 20, -60, base], 26, -14, 'STI (SiO₂)', '#1d4ed8')}
          ${lab([L + 20, 60, -13], 26, 18, lang === 'en' ? 'Si substrate' : '矽基底', '#334155')}
          <text x="400" y="420" text-anchor="middle" fill="#0f766e" font-size="11.5" font-weight="750">
            ${lang === 'en' ? `Effective gate width W_eff = 2·H_fin + W_fin = 2×${finHeight} + ${finWidth} = ${weffNm} nm` : `有效閘極寬度 W_eff = 2·H_fin + W_fin = 2×${finHeight} + ${finWidth} = ${weffNm} nm`}
          </text>
        </svg>
      `;
      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch12_weff_label}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark); font-family: monospace;">
            ${weffNm} nm (${ionRatio.toFixed(2)}x Ion)
          </div>
          <div class="eng-obj-metric-note">${lang === 'en' ? `Weff = 2·H_fin + W_fin; Ion ratio is an uncalibrated teaching model` : `Weff = 2·H_fin + W_fin；Ion 比值為未校準教學模型`}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch12_ss_calc_label}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-teal); font-family: monospace;">
            ${ssMvDec.toFixed(1)} mV/dec
          </div>
          <div class="eng-obj-metric-note">${lang === 'en' ? `Three-sided gate control; 10x leakage improvement is an original teaching example, not calculated here` : `三面閘極控制；10 倍漏電改善為原教學例示，非本模型輸出`}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch12_node_span}</div>
          <div class="eng-obj-metric-value">${lang === 'en' ? `16nm ~ 3nm (illustrative node names)` : `16nm ~ 3nm（節點名稱例示）`}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? `TSMC / Intel / Samsung examples; physical dimensions are not node names` : `台積電 / Intel / 三星架構例示；尺寸不等同節點名稱`}</div>
        </div>
      `;
      footerNote = t.ch12_finfet_desc;
    } else {
      // 3D GAA Nanosheet
      const nsScaleW = (nsWidth / 35);
      const nsVisualW = Math.round(30 * nsScaleW);

      viewportHtml = `
        <svg viewBox="0 0 800 440" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${lang === 'en' ? `GAA nanosheet cutaway schematic; not to scale` : `GAA 奈米片等角剖面示意；非按比例`}">
          <g transform="translate(180, 80)">
            <!-- 3D 矽基底 (Substrate) -->
            <polygon points="220,50 380,130 180,230 20,150" fill="#334155" stroke="#475569" stroke-width="1.2"/>
            <polygon points="20,150 180,230 180,270 20,190" fill="#1e293b" stroke="#334155"/>
            <polygon points="180,230 380,130 380,170 180,270" fill="#0f172a" stroke="#334155"/>

            <!-- 垂直堆疊的 N 層水平奈米片通道 (Stacked Nanosheets: 厚 5nm, 寬 W_ns) -->
            ${Array.from({ length: nsLayers }, (_, idx) => {
              const yOffset = 70 + idx * 24;
              return `
                <g>
                  <polygon points="90,${yOffset} ${310 + nsVisualW},${yOffset - 30} ${330 + nsVisualW},${yOffset - 20} 110,${yOffset + 10}" fill="#38bdf8"/>
                  <text x="75" y="${yOffset + 8}" fill="#38bdf8" font-size="9" font-weight="700">${lang === 'en' ? `Sheet ${nsLayers - idx}` : `第 ${nsLayers - idx} 層`}</text>
                </g>
              `;
            }).join('')}

            <!-- 閘極金屬 360° 全方位穿插環繞包覆 (Gate-All-Around) -->
            <path d="M 180,30 L 240,60 L 240,165 L 180,135 Z" fill="#64748b" opacity="0.8" stroke="#38bdf8" stroke-width="1.2"/>
            <!-- 穿插在奈米片間隙中的閘極金屬 -->
            ${Array.from({ length: nsLayers }, (_, idx) => {
              const yRect = 75 + idx * 24;
              return `<rect x="195" y="${yRect}" width="30" height="7" fill="#10b981" opacity="0.9"/>`;
            }).join('')}

            <text x="210" y="20" text-anchor="middle" fill="#10b981" font-size="12" font-weight="750">
              ${lang === 'en' ? `GAA 360° wrap (${nsLayers} sheets, width ${nsWidth}nm)` : `GAA 360° 包覆（${nsLayers} 層，寬 ${nsWidth}nm）`}
            </text>
            <text x="355" y="45" fill="#38bdf8" font-size="11" font-weight="700">
              W_eff = ${nsLayers}×(2×${nsWidth}+10) = ${weffNm} nm
            </text>

            <!-- 次世代背面供電網路 (BSPDN) -->
            <path d="M 100,240 L 100,275 M 260,190 L 260,275" stroke="#f59e0b" stroke-width="3"/>
            <path d="M 100,275 L 100,238 M 260,275 L 260,188" stroke="#fde047" stroke-width="2" stroke-dasharray="5 5" class="anim-data-flow"/>
            <text x="180" y="260" text-anchor="middle" fill="#f59e0b" font-size="11.5" font-weight="700">${lang === 'en' ? `Backside power concept (BSPDN / SuperPower Rail)` : `背面供電概念（BSPDN / SuperPower Rail）`}</text>
            <text x="180" y="278" text-anchor="middle" fill="#94a3b8" font-size="10.5">${lang === 'en' ? `Backside power can free frontside routing; implementation varies` : `背面供電可釋放正面繞線資源；實際架構依製程而異`}</text>
          </g>
        </svg>
      `;
      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch12_weff_label}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark); font-family: monospace;">
            ${weffNm} nm (${ionRatio.toFixed(2)}x Ion)
          </div>
          <div class="eng-obj-metric-note">${lang === 'en' ? `Weff = N·(2W_ns + 2T_ns); Ion ratio is an uncalibrated teaching model` : `Weff = N·(2W_ns + 2T_ns)；Ion 比值為未校準教學模型`}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch12_ss_calc_label}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-teal); font-family: monospace;">
            ${ssMvDec.toFixed(1)} mV/dec
          </div>
          <div class="eng-obj-metric-note">${lang === 'en' ? `60 mV/dec is the original teaching reference; this model neither calculates nor guarantees zero leakage` : `60 mV/dec 為原教學參考值；本模型不計算或保證零漏電`}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch12_node_span}</div>
          <div class="eng-obj-metric-value">2nm (N2 / A16 / 18A)</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? `Backside power is an integration option, not required for every GAA device` : `背面供電是可搭配的整合選項，非所有 GAA 的必備結構`}</div>
        </div>
      `;
      footerNote = t.ch12_gaa_desc;
    }

    renderEngineeringCard(container, `
      <section class="eng-obj-card" aria-labelledby="engObjCh12Title">
        <header class="eng-obj-header">
          <div class="eng-obj-badge-row">
            <span class="eng-obj-badge">${t.badge_prefix} · CH 12</span>
            <span class="eng-obj-status">${t.live_sim}</span>
          </div>
          <h2 class="eng-obj-title" id="engObjCh12Title">${t.ch12_title}</h2>
          <p class="eng-obj-subtitle">${t.ch12_sub}</p>
        </header>

        <div class="eng-obj-controls">
          <div class="eng-obj-tab-group" role="group" aria-label="${lang === 'en' ? 'Engineering views' : '工程圖視圖'}">
            <button type="button" class="eng-obj-tab ${activeGen === 'planar' ? 'is-active' : ''}" data-gen="planar" aria-pressed="${activeGen === 'planar'}">${t.ch12_tab_planar}</button>
            <button type="button" class="eng-obj-tab ${activeGen === 'finfet' ? 'is-active' : ''}" data-gen="finfet" aria-pressed="${activeGen === 'finfet'}">${t.ch12_tab_finfet}</button>
            <button type="button" class="eng-obj-tab ${activeGen === 'gaa' ? 'is-active' : ''}" data-gen="gaa" aria-pressed="${activeGen === 'gaa'}">${t.ch12_tab_gaa}</button>
          </div>
          ${controlsHtml}
        </div>

        <div class="eng-obj-viewport">
          ${viewportHtml}
        </div>

        <div class="eng-obj-dashboard">
          ${dashboardHtml}
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'BSPDN & 3D Device Clauses' : '背面供電與單石 3D 電晶體條例'}</div>
            <div class="eng-obj-metric-value" style="font-size: 13.5px; color: var(--semi-teal);">PowerVia · SPR · BSPDN · CFET</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'Intel PowerVia (nTSV), TSMC SPR (A16), Samsung BSPDN, 3D CFET' : '含 Intel PowerVia (nTSV)、TSMC SPR、Samsung BSPDN、CFET 垂直堆疊'}</div>
          </div>
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? `Natural-length and effective-width concepts` : `自然長度與有效通道寬度概念`}</div>
            <div class="eng-obj-metric-value" style="font-size: 13.5px; color: #0284c7;">${lang === 'en' ? 'λ_GAA < λ_Fin < λ_Planar · Weff = 2N(W+T)' : 'λ_GAA < λ_Fin < λ_Planar · Weff = 2N(W+T)'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? `Lg ≥ 5λN is a teaching guideline; λN and DIBL are not calculated; N-sheet geometry sets Weff` : `Lg ≥ 5λN 為教學準則；本圖未計算 λN 或 DIBL，N 層幾何用於 Weff`}</div>
          </div>
                  <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Failure Diagnostics & OCAP' : '現場異常診斷與防呆（異常與 OCAP）'}</div>
            <div class="eng-obj-metric-value" style="font-size: 13.5px; color: #d97706;">${lang === 'en' ? 'Dry SiGe Release · BDI · nTSV Overlay' : '乾式 SiGe 釋放 · 底部介電隔離（BDI）· 背面 nTSV 對準'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? `Review sheet stiction, bottom leakage and backside overlay; qualify dry release, BDI and alignment measures` : `檢查奈米片沾黏、底部漏電及背面對準；乾式釋放、BDI 與對準改善須依製程驗證`}</div>
          </div>
        </div>

        <footer class="eng-obj-footer-note">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
          <div>${footerNote}</div>
        </footer>
      </section>
    `, t);

    // 綁定事件
    container.querySelectorAll('[data-gen]').forEach(btn => {
      bindEngineeringEvent(btn, 'click', () => {
        activeGen = btn.getAttribute('data-gen');
        update();
      });
    });

    const finHSlider = container.querySelector('#ch12FinHeightSlider');
    if (finHSlider) {
      bindEngineeringEvent(finHSlider, 'input', e => {
        finHeight = parseInt(e.target.value, 10);
        update();
      });
    }

    const finWSlider = container.querySelector('#ch12FinWidthSlider');
    if (finWSlider) {
      bindEngineeringEvent(finWSlider, 'input', e => {
        finWidth = parseInt(e.target.value, 10);
        update();
      });
    }

    const nsWSlider = container.querySelector('#ch12NsWidthSlider');
    if (nsWSlider) {
      bindEngineeringEvent(nsWSlider, 'input', e => {
        nsWidth = parseInt(e.target.value, 10);
        update();
      });
    }

    const nsLSlider = container.querySelector('#ch12NsLayersSlider');
    if (nsLSlider) {
      bindEngineeringEvent(nsLSlider, 'input', e => {
        nsLayers = parseInt(e.target.value, 10);
        update();
      });
    }
  }

  update();
}

/**
 * ══════════════════════════════════════════════════════════════════════════════
 * 5. Ch 07 離子佈植機光路偏轉與晶格退火活化模型 (Ion Implantation & Anneal)
 * ══════════════════════════════════════════════════════════════════════════════
 */
export { renderTransistor3DObject as render };
