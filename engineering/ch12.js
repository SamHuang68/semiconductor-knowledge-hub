import { renderEngineeringCard, bindEngineeringEvent, registerEngineeringCleanup, disposeEngineeringObject } from '../engineering-object-controls.js';
import { esc, svgTextLines, TEXTS } from './shared.js';

// 三種結構共用的等角畫法與閘極剖面（4.5.0）。材料色與 design-tokens.css 的 --ds-mat-* 一致。
// 二等角投影：x（源極→汲極）往右下、y（通道寬度方向）往左下、z 往上；視點在 +x、+y、+z 方向，所以每塊畫前、右、上三面。
const SI = { top: '#dbe3ea', front: '#c7d2dc', side: '#b4c1cd', line: '#475569' };
const EPI = { top: '#c2d6e8', front: '#a7c4dd', side: '#90b2cf', line: '#1e3a5f' };
const OX = { top: '#eaf2fe', front: '#dbeafe', side: '#c8dcf8', line: '#3b82f6' };
const MG = { top: '#b4bfcd', front: '#94a3b8', side: '#8392a7', line: '#1e293b' };
const NPLUS = { top: '#9aa6b1', front: '#84919e', side: '#74818e', line: '#334155' };
const CU = { top: '#f8c9a4', front: '#f4b183', side: '#e89f6d', line: '#c2410c' };
const HK = ['#c4b5fd', '#6d28d9'], TEAL = '#0f766e';

function isoView(ox, oy, s = 1) {
  const Q = (x, y, z) => [ox + (x * 0.94 - y * 0.6) * s, oy + (x * 0.25 + y * 0.45 - z) * s];
  const P = (x, y, z) => Q(x, y, z).map(v => v.toFixed(1)).join(',');
  const poly = (pts, fill, stroke, extra = '') => `<polygon points="${pts.join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="1.2" stroke-linejoin="round"${extra}/>`;
  const box = (x0, x1, y0, y1, z0, z1, c) => poly([P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)], c.front, c.line)
    + poly([P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1)], c.side, c.line)
    + poly([P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], c.top, c.line);
  const lab = (pt, dx, dy, text, fill, anchor = 'start') => {
    const [x, y] = Q(...pt);
    const lines = text.split('\n'), n = lines.length - 1;
    const tx = +(x + dx + (anchor === 'end' ? -4 : anchor === 'middle' ? 0 : 4)).toFixed(1);
    const ty = +(y + dy + (anchor === 'middle' ? (dy < 0 ? -5 - 16 * n : 15) : 4 - 8 * n)).toFixed(1);
    return `<path d="M${x.toFixed(1)},${y.toFixed(1)} L${(x + dx).toFixed(1)},${(y + dy).toFixed(1)}" stroke="#64748b" stroke-width="1" stroke-dasharray="3 3"/><text x="${tx}" y="${ty}" text-anchor="${anchor}" fill="${fill}" font-size="13" font-weight="700">${n ? svgTextLines(text, tx, ty, 16) : text}</text>`;
  };
  return { Q, P, poly, box, lab };
}

// 右側的閘極剖面：垂直電流方向切開，三種結構用同一個比例（2 px / nm）。青綠粗線是閘極管得到的通道表面，總長就是 W_eff。
const NM = 2, CX = 675;
const flat = (m, x, y, w, h, rx = 0) => `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}"${rx ? ` rx="${rx}"` : ''} fill="${m.front || m[0]}" stroke="${m.line || m[1]}" stroke-width="1.2"/>`;
const control = d => `<path d="${d}" fill="none" stroke="${TEAL}" stroke-width="3" stroke-linejoin="round"/>`;
const note = (x, y, text, fill = '#334155', extra = '') => `<text x="${x}" y="${y}" fill="${fill}" font-size="13"${extra}>${text}</text>`;
const mid = ' text-anchor="middle"', bold = ' font-weight="700"';
const sectionFrame = (caption, body, top = 78, bottom = 410) => `<path d="M560,${top - 14} V${bottom}" stroke="#cbd5e1" stroke-width="1"/>${note(CX, top, caption, TEAL, mid + bold)}${body}`;
// 窄版的剖面在物件下方，用橫線分開
const slimFrame = (caption, body, top) => `<path d="M4,${top - 21} H396" stroke="#cbd5e1" stroke-width="1"/>${note(200, top, caption, TEAL, mid + bold)}${body}`;
const lines = (x, y, text, fill, extra = '') => note(x, y, svgTextLines(text, x, y, 16), fill, extra);
// 手機直排（4.9.0）：每個 draw 用同一套畫法再畫一張 400 寬的窄版，只換位置與物件長度；live 是會跟著滑桿改變的高度，其後是固定說明
const views = draw => `<g class="wide-only">${draw(false)}</g><g class="phone-only">${draw(true)}</g>`;
const phoneRows = (tall, live) => live ? `0 0 400 ${live}; =; 0 ${live} 400 ${tall - live}` : `0 0 400 ${tall}`;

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
        <div class="ch12-geometry-controls">
          <div>
            <div style="display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 4px;">
              <span style="color: #94a3b8; font-weight: 600;">${t.ch12_fin_height_slider}</span>
              <span style="color: #38bdf8; font-weight: 750; font-variant-numeric: tabular-nums;">${finHeight} nm</span>
            </div>
            <input type="range" id="ch12FinHeightSlider" min="30" max="65" step="1" value="${finHeight}" style="width: 100%; accent-color: #0ea5e9; cursor: pointer;">
            <div style="display: flex; justify-content: space-between; font-size: 11px; color: #64748b; margin-top: 2px;">
              <span>${lang === 'en' ? `30 nm (height example)` : `30 nm（高度例值）`}</span>
              <span>${lang === 'en' ? `45 nm (default height)` : `45 nm（預設高度）`}</span>
              <span>${lang === 'en' ? `65 nm (height example)` : `65 nm（高度例值）`}</span>
            </div>
          </div>
          <div>
            <div style="display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 4px;">
              <span style="color: #94a3b8; font-weight: 600;">${t.ch12_fin_width_slider}</span>
              <span style="color: #10b981; font-weight: 750; font-variant-numeric: tabular-nums;">${finWidth} nm</span>
            </div>
            <input type="range" id="ch12FinWidthSlider" min="4" max="12" step="1" value="${finWidth}" style="width: 100%; accent-color: #10b981; cursor: pointer;">
            <div style="display: flex; justify-content: space-between; font-size: 11px; color: #64748b; margin-top: 2px;">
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
        <div class="ch12-geometry-controls">
          <div>
            <div style="display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 4px;">
              <span style="color: #94a3b8; font-weight: 600;">${t.ch12_ns_width_slider}</span>
              <span style="color: #38bdf8; font-weight: 750; font-variant-numeric: tabular-nums;">${nsWidth} nm</span>
            </div>
            <input type="range" id="ch12NsWidthSlider" min="20" max="55" step="1" value="${nsWidth}" style="width: 100%; accent-color: #0ea5e9; cursor: pointer;">
            <div style="display: flex; justify-content: space-between; font-size: 11px; color: #64748b; margin-top: 2px;">
              <span>${lang === 'en' ? `20 nm (narrow-sheet example)` : `20 nm（窄片例值）`}</span>
              <span>${lang === 'en' ? `35 nm (default sheet width)` : `35 nm（預設片寬）`}</span>
              <span>${lang === 'en' ? `55 nm (wide-sheet example)` : `55 nm（寬片例值）`}</span>
            </div>
          </div>
          <div>
            <div style="display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 4px;">
              <span style="color: #94a3b8; font-weight: 600;">${t.ch12_ns_layers_slider}</span>
              <span style="color: #f59e0b; font-weight: 750; font-variant-numeric: tabular-nums;">${lang === 'en' ? `${nsLayers} sheets` : `${nsLayers} 層`}</span>
            </div>
            <input type="range" id="ch12NsLayersSlider" min="2" max="4" step="1" value="${nsLayers}" style="width: 100%; accent-color: #f59e0b; cursor: pointer;">
            <div style="display: flex; justify-content: space-between; font-size: 11px; color: #64748b; margin-top: 2px;">
              <span>${lang === 'en' ? `2 sheets (example)` : `2 層（例示）`}</span>
              <span>${lang === 'en' ? `3 sheets (A16/N2 teaching example)` : `3 層（A16/N2 教學例示）`}</span>
              <span>${lang === 'en' ? `4 sheets (example)` : `4 層（例示）`}</span>
            </div>
          </div>
        </div>
      `;
    }

    if (activeGen === 'planar') {
      // 4.5.0：前面是切開的剖面。源極、汲極貼齊閘極兩緣，通道在氧化層正下方把兩者接起來；漏電走通道下方較深處。
      const draw = slim => {
      const { P, poly, box, lab } = slim ? isoView(55, 106, 0.89) : isoView(92, 162, 1.08);
      const at = (wide, narrow) => slim ? narrow : wide, en = lang === 'en', cx = at(CX, 200);
      const L = 350, D = 85, g0 = 115, g1 = 235, sub = 108, xj = 40;
      const well = (x0, x1, inner) => { // 前切面上的接面：靠通道一側的下角是圓的
        const s = inner > x0 ? 1 : -1, outer = inner > x0 ? x0 : x1;
        return `<path d="M${P(outer, D, 0)} L${P(inner, D, 0)} L${P(inner, D, -xj + 14)} Q${P(inner, D, -xj)} ${P(inner - 14 * s, D, -xj)} L${P(outer, D, -xj)} Z" fill="${NPLUS.front}" stroke="${NPLUS.line}" stroke-width="1.2" stroke-linejoin="round"/>`;
      };
      // 漏電路徑（三次貝茲）拆成兩段，中間留空給通道的引線
      const leak = (a, b) => {
        const p = [[g0, -26], [g0 + 22, -78], [g1 - 22, -78], [g1, -28]];
        const curve = t => [0, 1].map(i => (1 - t) ** 3 * p[0][i] + 3 * (1 - t) ** 2 * t * p[1][i] + 3 * (1 - t) * t * t * p[2][i] + t ** 3 * p[3][i]);
        const pts = Array.from({ length: 13 }, (_, i) => curve(a + (b - a) * i / 12));
        return `<path d="M${pts.map(([x, z]) => P(x, D, z)).join(' L')}" fill="none" stroke="#c2410c" stroke-width="2" class="anim-data-flow"/>`;
      };
      const y0 = at(196, 428); // 剖面的矽表面
      return `
          <!-- 矽基底與兩側 N⁺ 區 -->
          ${box(0, L, -D, D, -sub, 0, SI)}
          ${poly([P(0, -D, 0), P(g0, -D, 0), P(g0, D, 0), P(0, D, 0)], NPLUS.top, NPLUS.line)}
          ${poly([P(g1, -D, 0), P(L, -D, 0), P(L, D, 0), P(g1, D, 0)], NPLUS.top, NPLUS.line)}
          ${poly([P(L, -D, -xj), P(L, D, -xj), P(L, D, 0), P(L, -D, 0)], NPLUS.side, NPLUS.line)}
          ${well(0, g0, g0)}
          ${well(g1, L, g1)}
          <!-- 2D 通道（表面薄層） -->
          ${poly([P(g0, D, -8), P(g1, D, -8), P(g1, D, 0), P(g0, D, 0)], '#38bdf8', '#075985')}
          <!-- 閘極絕緣層與閘極 -->
          ${box(g0, g1, -D, D, 0, 8, OX)}
          ${box(g0, g1, -D, D, 8, 62, MG)}
          <!-- 閘極只從上方控制通道 -->
          ${[140, 175, 210].map(x => `<path d="M${P(x, D, 40)} L${P(x, D, 20)}" stroke="#ffffff" stroke-width="2.4"/><polygon points="${P(x - 6, D, 24)} ${P(x + 6, D, 24)} ${P(x, D, 12)}" fill="#ffffff"/>`).join('')}
          <!-- 漏電路徑：通道下方較深處 -->
          ${leak(0, 0.2)}${leak(0.27, 0.95)}
          <polygon points="${P(g1 + 2, D, -20)} ${P(g1 - 9, D, -31)} ${P(g1 + 3, D, -35)}" fill="#c2410c"/>
          ${en ? lines(at(262, 214), at(342, 253), 'Short-channel\nleakage schematic', '#9a3412', mid + bold) : note(at(252, 187), at(350, 257), '短通道漏電示意', '#9a3412', mid + bold)}
          <!-- 標籤 -->
          ${lab([20, 10, 0], at(8, 4), -52, en ? 'Source (N⁺)' : '源極 (N⁺)', '#334155', 'middle')}
          ${lab([175, -30, 62], 0, at(-62, -52), en ? 'Gate' : '閘極', '#0f172a', 'middle')}
          ${lab([g1, -50, 4], at(34, 26), at(-64, -73), en ? 'Gate insulator' : '閘極絕緣層', '#1d4ed8')}
          ${lab([300, -30, 0], at(34, 24), at(-40, -52), en ? 'Drain (N⁺)' : '汲極 (N⁺)', '#334155', at('start', 'middle'))}
          ${lab([L, 20, -80], at(24, 20), at(30, 42), en ? 'Si substrate' : '矽基底', '#334155', at('start', 'middle'))}
          ${lab([128, D, -5], 0, at(132, 113), en ? '2D surface channel\n(top-gate control)' : '2D 表面通道（單面控制）', '#075985', 'middle')}
          <!-- 閘極剖面 -->
          ${(slim ? slimFrame : sectionFrame)(lang === 'en' ? 'Section: 1 control face' : '剖面：1 面控制（頂閘極）', `
            ${flat(SI, cx - 105, y0, 210, 62)}
            ${flat(OX, cx - 105, y0 - 7, 210, 7)}
            ${flat(MG, cx - 105, y0 - 62, 210, 55)}
            ${control(`M${cx - weffNm * NM / 2},${y0} h${weffNm * NM}`)}
            ${note(cx, y0 - 30, lang === 'en' ? 'Gate' : '閘極', '#0f172a', mid + bold)}
            ${note(cx, y0 + 34, lang === 'en' ? 'Channel' : '通道', '#0f172a', mid + bold)}
            <path d="M${cx - weffNm * NM / 2},${y0 + 72} v10 m0,-5 h${weffNm * NM} m0,-5 v10" fill="none" stroke="${TEAL}" stroke-width="1.2"/>
            ${note(cx, y0 + 100, `W_eff = ${weffNm} nm`, TEAL, mid + bold)}
          `, at(78, 348))}
          ${note(cx, at(344, 556), 'SS = ln(10)·(kT/q)·(1+Cd/Cox)', '#9a3412', mid + bold)}
          ${note(cx, at(364, 576), lang === 'en' ? `SS ≈ ${ssMvDec.toFixed(1)} mV/dec (teaching value)` : `SS ≈ ${ssMvDec.toFixed(1)} mV/dec（教學例值）`, '#334155', mid)}
      `;
      };
      viewportHtml = `
        <svg viewBox="0 0 800 430" data-phone="${phoneRows(586)}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${lang === 'en' ? `Planar MOSFET cutaway schematic; not to scale` : `平面 MOSFET 立體剖面示意；非按比例`}">
          ${views(draw)}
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
          <div class="eng-obj-metric-value" style="color: #ef4444;">${ssMvDec.toFixed(1)} mV/dec</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? `Teaching SS value; off-state leakage and standby power are not calculated` : `SS 為教學例值；未計算關態漏電或待機功耗`}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch12_weff_label}</div>
          <div class="eng-obj-metric-value">${lang === 'en' ? `${weffNm} nm (teaching baseline 1.0x)` : `${weffNm} nm（教學基準 1.0x）`}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? `Fixed reference geometry, not an equal-footprint device comparison` : `固定基準幾何，不代表等面積元件比較`}</div>
        </div>
      `;
      footerNote = t.ch12_planar_desc;
    } else if (activeGen === 'finfet') {
      // 2.37.5：鰭片與矽基底同一材料、連續一體，穿過 STI，只有上部 H_fin 露出 STI 表面；閘極與 high-k 只包覆露出段。
      // 2.37.4：依 H_fin、W_fin 等比例（同一 nm→px 比例）畫出高窄鰭片，沿源極→汲極方向延伸；閘極跨過鰭片中段，
      // 包覆頂面與兩側面（Tri-Gate），閘極端面畫出鰭片截面外的 high-k 倒 U 形。
      const k = NM; // px / nm（高與寬同一比例，也和右側剖面相同）
      const H = finHeight * k, W = finWidth * k, g = 12, hk = 3.5, base = 16;
      const en = lang === 'en', zTop = base + H, live = en ? 380 : 366; // live：窄版裡會跟著滑桿改變的高度
      const draw = slim => {
      const at = (wide, narrow) => slim ? narrow : wide;
      const { P, poly, box, lab } = slim ? isoView(37, 240) : isoView(98, 236);
      // yb：基底半寬；e：基底與 STI 比鰭片多出的長度；epi：源極、汲極磊晶的長度
      const [L, g0, g1, yb, e, epi] = at([300, 120, 180, 72, 30, 70], [190, 71, 119, 36, 12, 44]);
      // 右側剖面：鰭片寬高用 NM 比例，STI 表面在 y0
      const cx = at(CX, 304), y0 = at(298, 242), wing = at(100, 41), sh = finHeight * NM, sw = finWidth * NM / 2;
      return `
          ${note(at(24, 6), at(24, 18), en ? `Tri-Gate wrap (H_fin=${finHeight}nm, W_fin=${finWidth}nm, H:W = ${(finHeight / finWidth).toFixed(1)} : 1)` : `Tri-Gate 三面包覆（H_fin=${finHeight}nm，W_fin=${finWidth}nm，高寬比 ${(finHeight / finWidth).toFixed(1)} : 1）`, '#0f172a', bold)}
          ${slim ? lines(6, live + 16, en ? 'The Si fin is continuous with the substrate and passes\nthrough STI; only H_fin protrudes. Gate length is\nschematic.' : '鰭片與矽基底連續一體，穿過 STI，\n只有 H_fin 露出表面；閘極長度為示意。', '#475569')
            : note(24, 42, en ? 'The Si fin is continuous with the substrate and passes through STI; only H_fin protrudes. Gate length is schematic.' : '鰭片與矽基底連續一體，穿過 STI，只有 H_fin 露出表面；閘極長度為示意。', '#475569')}
          <!-- 矽基底：寬板在 STI 底部；鰭片同色、從基底頂面連續向上穿過 STI -->
          ${box(-e, L + e, -yb, yb, -22, 0, SI)}
          <!-- 遠側 STI（鰭片槽的遠壁） -->
          ${box(-e, L + e, -yb, -W / 2, 0, base, OX)}
          <!-- 穿過 STI 的連續矽鰭（z = 0 → STI 表面），兩側由 STI 填滿 -->
          ${box(-e, L + e, -W / 2, W / 2, 0, base, SI)}
          <!-- 近側 STI -->
          ${box(-e, L + e, W / 2, yb, 0, base, OX)}
          <!-- 露出段：源極磊晶、通道矽、汲極磊晶（皆在 STI 表面之上） -->
          ${box(0, epi, -W / 2, W / 2, base, zTop, EPI)}
          ${box(epi, g0, -W / 2, W / 2, base, zTop, SI)}
          ${box(g1, L - epi, -W / 2, W / 2, base, zTop, SI)}
          ${box(L - epi, L, -W / 2, W / 2, base, zTop, EPI)}
          <!-- 閘極與 high-k 只包覆露出段（從 STI 表面起算） -->
          ${box(g0, g1, -W / 2 - g, W / 2 + g, base, zTop + g, MG)}
          ${poly([P(g1, -W / 2 - hk, base), P(g1, -W / 2 - hk, zTop + hk), P(g1, W / 2 + hk, zTop + hk), P(g1, W / 2 + hk, base), P(g1, W / 2, base), P(g1, W / 2, zTop), P(g1, -W / 2, zTop), P(g1, -W / 2, base)], ...HK)}
          <!-- 標籤 -->
          ${lab([at(12, 8), 0, zTop], 0, at(-26, -10), en ? 'Source (epi)' : '源極（磊晶）', '#1e3a5f', 'middle')}
          ${lab([L - at(0, 16), 0, zTop], at(24, 6), at(-26, -14), en ? 'Drain (epi)' : '汲極（磊晶）', '#1e3a5f', at('start', 'middle'))}
          ${lab([at(150, 95), -W / 2 - g / 2, zTop + g], 0, at(-22, -30), en ? 'Gate (metal) wraps\ntop + 2 sidewalls' : '閘極（金屬）\n包覆頂面與兩側壁', '#0f172a', 'middle')}
          ${lab([g1, 0, zTop + hk / 2], at(50, 22), at(-34, -32), `High-k${at(' ', '\n')}${en ? 'dielectric' : '介電層'}`, '#6d28d9')}
          ${lab([L + at(20, 12), at(-54, -28), at(base, 8)], at(26, 15.6), at(-14, 39.3), 'STI (SiO₂)', '#1d4ed8')}
          ${lab([L + e, at(48, -10), -11], at(26, 26), at(10, 31), en ? 'Si substrate' : '矽基底', '#334155')}
          <!-- 閘極剖面：青綠線走過頂面與兩側壁，總長就是 W_eff -->
          ${(slim ? (cap, body) => lines(326, 38, cap, TEAL, mid + bold) + body : sectionFrame)(en ? `Section: three-sided${at(' ', '\n')}gate control` : '剖面：三面閘極控制', `
            ${flat(MG, cx - sw - 25, y0 - sh - 18, 2 * sw + 50, sh + 18)}
            ${flat(HK, cx - sw - 4, y0 - sh - 4, 2 * sw + 8, sh + 4)}
            ${flat(OX, cx - wing, y0, 2 * wing, 30)}
            <path d="M${cx - wing},${y0 + 56} V${y0 + 30} H${cx - sw} V${y0 - sh} H${cx + sw} V${y0 + 30} H${cx + wing} V${y0 + 56} Z" fill="${SI.front}" stroke="${SI.line}" stroke-width="1.2"/>
            ${control(`M${cx - sw},${y0} V${y0 - sh} H${cx + sw} V${y0}`)}
            <path d="M${cx + sw + 30},${y0 - sh} h10 m-5,0 V${y0} m-5,0 h10" fill="none" stroke="${TEAL}" stroke-width="1.2"/>
            ${note(cx + sw + 44, y0 - sh / 2 + 4, 'H_fin', TEAL, bold)}
            <path d="M${cx - sw},${y0 - sh - 32} v10 m0,-5 H${cx + sw} m0,-5 v10" fill="none" stroke="${TEAL}" stroke-width="1.2"/>
            ${note(cx, y0 - sh - 39, 'W_fin', TEAL, mid + bold)}
            ${note(cx - at(60, 27), y0 + 20, 'STI', '#1d4ed8', mid + bold)}
          `, 70, 364)}
          ${slim && en ? lines(200, 356, `Effective channel width W_eff = 2·H_fin + W_fin\n= 2×${finHeight} + ${finWidth} = ${weffNm} nm`, TEAL, mid + bold)
            : note(at(400, 200), at(391, 358), `${en ? 'Effective channel width' : '有效通道寬度'} W_eff = 2·H_fin + W_fin = 2×${finHeight} + ${finWidth} = ${weffNm} nm`, TEAL, ' text-anchor="middle" font-weight="750"')}
      `;
      };
      viewportHtml = `
        <svg viewBox="0 0 800 400" data-phone="${phoneRows(live + (en ? 56 : 40), live)}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${lang === 'en' ? `FinFET (Tri-Gate) isometric schematic: tall narrow fin from source to drain, gate wrapping top and both sidewalls; fin height and width drawn to the same scale` : `FinFET（Tri-Gate）等角示意：高窄鰭片由源極延伸到汲極，閘極包覆頂面與兩側壁；鰭高與鰭寬同比例繪製`}">
          ${views(draw)}
        </svg>
      `;
      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch12_weff_label}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">
            ${weffNm} nm (${ionRatio.toFixed(2)}x Ion)
          </div>
          <div class="eng-obj-metric-note">${lang === 'en' ? `Weff = 2·H_fin + W_fin; Ion ratio is an uncalibrated teaching model` : `Weff = 2·H_fin + W_fin；Ion 比值為未校準教學模型`}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch12_ss_calc_label}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-teal);">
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
      // 4.5.0：前面是切開的剖面。N 片矽奈米片連接源極與汲極磊晶，中段被閘極四面包住；片寬 W_ns 跟著滑桿往後加寬，前切面不動。
      // 閘極與源／汲極之間的間隔物省略不畫，才看得到穿過去的奈米片。
      const k = 1.75, F = 66, m = 14, T = tNs * k, gap = 10 * k, pitch = T + gap, hk = 3;
      const back = F - 2 * m - nsWidth * k, sy0 = F - m - nsWidth * k, sy1 = F - m;
      const top = nsLayers * pitch + gap;
      const en = lang === 'en', live = 428; // live：窄版裡會跟著滑桿改變的高度
      const draw = slim => {
      const at = (wide, narrow) => slim ? narrow : wide;
      const { P, poly, box, lab } = slim ? isoView(37, 275, 0.82) : isoView(76, 214, 1.05);
      const [L, g0, g1, d0] = at([360, 118, 188, 285], [330, 112, 180, 262]);
      const layers = Array.from({ length: nsLayers }, (_, i) => gap + i * pitch); // 由下往上
      const sheets = (x0, x1) => layers.map(z => box(x0, x1, sy0, sy1, z, z + T, SI)).join('');
      const ringAt = z => poly([P(g1, sy0 - hk, z - hk), P(g1, sy1 + hk, z - hk), P(g1, sy1 + hk, z + T + hk), P(g1, sy0 - hk, z + T + hk)], ...HK);
      // 右側剖面：片寬、片厚用 NM 比例
      const sx = at(648, 270), y0 = at(310, 130), sw = nsWidth * NM, st = tNs * NM, sp = at(30, 22), sTop = y0 - nsLayers * sp - at(18, 14);
      const sheetY = i => y0 - at(18, 12) - st - i * sp;
      const hkY = sheetY(Math.min(nsLayers, 3) - 1) + st / 2; // 窄版 high-k 的引線高度，四層時避開標題
      return `
          ${note(at(24, 6), at(24, 18), en ? `GAA 360° wrap (${nsLayers} sheets, width ${nsWidth}nm)` : `GAA 360° 包覆（${nsLayers} 層，寬 ${nsWidth}nm）`, '#0f172a', bold)}
          <!-- 背面：介電層與埋在裡面的寬電源軌，再往上是磨薄的矽 -->
          ${box(0, L, -84, F, -64, -24, OX)}
          ${poly([P(0, F, -60), P(L, F, -60), P(L, F, -34), P(0, F, -34)], CU.front, CU.line)}
          ${poly([P(L, F - 60, -60), P(L, F, -60), P(L, F, -34), P(L, F - 60, -34)], CU.side, CU.line)}
          ${box(0, L, -84, F, -24, 0, SI)}
          <!-- 源極、左側露出的奈米片、閘極 -->
          ${box(0, 86, back, F, 0, top, EPI)}
          ${sheets(86, g0)}
          ${box(g0, g1, back, F, 0, 5, OX)}
          ${box(g0, g1, back, F, 5, top, MG)}
          <!-- 閘極端面：每片奈米片外圍一圈 high-k，片與片之間是閘極金屬 -->
          ${layers.map(ringAt).join('')}
          ${sheets(g1, d0)}
          ${box(d0, L, back, F, 0, top, EPI)}
          <!-- 背面接點：由電源軌穿過薄矽，接到源極底部 -->
          ${poly([P(28, F, -34), P(58, F, -34), P(58, F, 0), P(28, F, 0)], CU.front, CU.line)}
          <path d="M${P(L - 6, F, -47)} L${P(43, F, -47)} L${P(43, F, 22)}" fill="none" stroke="#9a3412" stroke-width="2" class="anim-data-flow"/>
          <polygon points="${P(35, F, 20)} ${P(51, F, 20)} ${P(43, F, 36)}" fill="#9a3412"/>
          <!-- 標籤 -->
          ${lab([30, back + 20, top], 0, at(-24, -14), lang === 'en' ? 'Source (epi)' : '源極（磊晶）', '#1e3a5f', 'middle')}
          ${lab([at(150, 146), back + 16, top], 14, -30, lang === 'en' ? 'Gate (metal)' : '閘極（金屬）', '#0f172a')}
          ${lab([L - 30, back + 16, top], 14, -28, lang === 'en' ? 'Drain (epi)' : '汲極（磊晶）', '#1e3a5f')}
          ${lines(at(24, 6), at(384, 406), en ? 'Backside power concept\n(BSPDN / SuperPower Rail)' : '背面供電概念\n（BSPDN / SuperPower Rail）', '#9a3412', bold)}
          ${slim && en ? lines(6, live + 16, 'Backside power can free frontside routing;\nimplementation varies', '#475569') : note(at(412, 6), at(412, live + 16), en ? 'Backside power can free frontside routing; implementation varies' : '背面供電可釋放正面繞線資源；實際架構依製程而異', '#475569')}
          <!-- 閘極剖面：每一片四面都在閘極控制下 -->
          ${(slim ? (cap, body) => note(6, 44, cap, TEAL, bold) + body : sectionFrame)(en ? 'Section: gate on all 4 sides' : '剖面：閘極從四面包住通道', `
            ${flat(MG, sx - sw / 2 - 16, sTop, sw + 32, y0 - sTop)}
            ${layers.map((_, i) => `${flat(HK, sx - sw / 2 - 4, sheetY(i) - 4, sw + 8, st + 8)}${flat(SI, sx - sw / 2, sheetY(i), sw, st)}${control(`M${sx - sw / 2},${sheetY(i)} h${sw} v${st} h${-sw} Z`)}
              <text x="${sx + sw / 2 + 24}" y="${sheetY(i) + 10}" fill="#334155" font-size="13" font-weight="700">${lang === 'en' ? `Sheet ${i + 1}` : `第 ${i + 1} 層`}</text>`).join('')}
            ${slim ? `<path d="M${sx - sw / 2 - 3},${hkY} H${en ? 118 : 98}" stroke="#6d28d9" stroke-width="1"/>${note(6, hkY + 4, en ? 'High-k dielectric' : 'High-k 介電層', '#6d28d9', bold)}`
              : `<path d="M${sx - sw / 2 + 8},${sheetY(nsLayers - 1) - 3} V${sTop - 14}" stroke="#6d28d9" stroke-width="1"/>${note(sx, sTop - 19, en ? 'High-k dielectric' : 'High-k 介電層', '#6d28d9', mid + bold)}`}
            <path d="M${sx - sw / 2},${y0 + 8} v10 m0,-5 h${sw} m0,-5 v10" fill="none" stroke="${TEAL}" stroke-width="1.2"/>
            ${slim ? note(sx + sw / 2 + 24, y0 + 18, 'W_ns', TEAL, bold) : note(sx, y0 + 34, 'W_ns', TEAL, mid + bold)}
          `, 72, 388)}
          ${slim ? lines(6, 111, `W_eff = ${nsLayers}×(2×${nsWidth}+10)\n= ${weffNm} nm`, TEAL, bold) : note(CX, 378, `W_eff = ${nsLayers}×(2×${nsWidth}+10) = ${weffNm} nm`, TEAL, mid + bold)}
      `;
      };
      viewportHtml = `
        <svg viewBox="0 0 800 424" data-phone="${phoneRows(live + (en ? 40 : 24), live)}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${lang === 'en' ? `GAA nanosheet cutaway schematic; not to scale` : `GAA 奈米片等角剖面示意；非按比例`}">
          ${views(draw)}
        </svg>
      `;
      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch12_weff_label}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">
            ${weffNm} nm (${ionRatio.toFixed(2)}x Ion)
          </div>
          <div class="eng-obj-metric-note">${lang === 'en' ? `Weff = N·(2W_ns + 2T_ns); Ion ratio is an uncalibrated teaching model` : `Weff = N·(2W_ns + 2T_ns)；Ion 比值為未校準教學模型`}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch12_ss_calc_label}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-teal);">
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
            <div class="eng-obj-metric-label">${lang === 'en' ? 'BSPDN & Monolithic 3D Transistors' : '背面供電與單石 3D 電晶體'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: var(--semi-teal);">PowerVia · SPR · BSPDN · CFET</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'Intel PowerVia (nTSV), TSMC SPR (A16), Samsung BSPDN, 3D CFET' : '含 Intel PowerVia (nTSV)、TSMC SPR、Samsung BSPDN、CFET 垂直堆疊'}</div>
          </div>
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? `Natural-length and effective-width concepts` : `自然長度與有效通道寬度概念`}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #0284c7;">${lang === 'en' ? 'λ_GAA < λ_Fin < λ_Planar · Weff = 2N(W+T)' : 'λ_GAA < λ_Fin < λ_Planar · Weff = 2N(W+T)'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? `Lg ≥ 5λN is a teaching guideline; λN and DIBL are not calculated; N-sheet geometry sets Weff` : `Lg ≥ 5λN 為教學準則；本圖未計算 λN 或 DIBL，N 層幾何用於 Weff`}</div>
          </div>
                  <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Failure Diagnostics & OCAP' : '現場異常診斷與防呆（異常與 OCAP）'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #d97706;">${lang === 'en' ? 'Dry SiGe Release · BDI · nTSV Overlay' : '乾式 SiGe 釋放 · 底部介電隔離（BDI）· 背面 nTSV 對準'}</div>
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
