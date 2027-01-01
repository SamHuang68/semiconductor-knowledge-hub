import { renderEngineeringCard, bindEngineeringEvent, registerEngineeringCleanup, disposeEngineeringObject } from '../engineering-object-controls.js';
import { svgTextLines, TEXTS } from './shared.js';
import { icon } from '../icons.js';
import { box, shape, dot, line, go, MAT, SLATE, TEAL, BLUE, VIOLET } from '../pictorials/scenes.js';

const n1 = v => +v.toFixed(1);
const label = (x, y, text, color = '#334155', attrs = '') => `<text x="${x}" y="${y}" fill="${color}" font-size="13" ${attrs}>${text}</text>`;
// 深溝剖面：三種沉積都用同一種畫法，比較得出薄膜長在哪裡
const trench = g => shape('si', `M${g.x0} ${g.top}H${g.l}V${g.bottom}H${g.r}V${g.top}H${g.x1}V${g.base}H${g.x0}Z`, 1.6);
// 一整片連續的薄膜：表面厚 t、開口唇部往內突出 lip、側壁上緣 s1 漸減到下緣 s2、溝底 b
const film = (g, m, { t, lip, s1, s2, b }) => {
  const side = s => { // s = 1 畫左半（由外往內），-1 畫右半的鏡像
    const X = s > 0 ? g.l : g.r, p = (dx, y) => `${n1(X + s * dx)} ${n1(y)}`;
    return [p(-t * 0.4, g.top - t), p(lip * 0.7, g.top - t), p(lip, g.top - t * 0.45), p(lip, g.top + t * 0.2), p(lip, g.top + t * 0.95), p(s1, g.top + t * 1.05), p(s1, g.top + t * 1.9), p(s2, g.bottom - b)];
  };
  const a = side(1), z = side(-1);
  return shape(m, `M${g.x0} ${n1(g.top - t)}L${a[0]}C${a[1]} ${a[2]} ${a[3]}C${a[4]} ${a[5]} ${a[6]}L${a[7]}L${z[7]}L${z[6]}C${z[5]} ${z[4]} ${z[3]}C${z[2]} ${z[1]} ${z[0]}L${g.x1} ${n1(g.top - t)}V${g.top}H${g.r}V${g.bottom}H${g.l}V${g.top}H${g.x0}Z`, 1.6);
};
const spot = (x, y, color = '#10192b') => dot([color, ''], x, y, 2.6);
// 原子層沉積的薄膜外緣：離原表面處處等距 d，凸角自然成圓角
const offset = (g, d) => `M${g.x0} ${n1(g.top - d)}H${g.l}${d ? `A${n1(d)} ${n1(d)} 0 0 1 ${n1(g.l + d)} ${g.top}` : ''}V${n1(g.bottom - d)}H${n1(g.r - d)}V${g.top}${d ? `A${n1(d)} ${n1(d)} 0 0 1 ${g.r} ${n1(g.top - d)}` : ''}H${g.x1}`;
// 表面活性位點：沿著膜面等距排開，[位置, 朝外的方向]
const sites = (g, d) => {
  const run = (from, to) => { const n = Math.max(2, Math.floor((to - from) / 14.5)); return Array.from({ length: n }, (_, i) => from + ((to - from) * (i + 0.5)) / n); };
  return [
    ...run(g.x0, g.l + 2).map(x => [x, g.top - d, 0, -1]), ...run(g.r - 2, g.x1).map(x => [x, g.top - d, 0, -1]),
    ...run(g.top + 2, g.bottom - d - 12).flatMap(y => [[g.l + d, y, 1, 0], [g.r - d, y, -1, 0]]),
    ...run(g.l + d + 12, g.r - d - 12).map(x => [x, g.bottom - d, 0, -1])
  ];
};
// 同一套畫法畫兩份：整張 800 寬的，和手機直排用的 400 寬版（座標不動，取 x 75–475 那一段，標示移進圖內）
const twoWidths = draw => `<g class="wide-only">${draw(false)}</g><g class="phone-only">${draw(true)}</g>`;
const PRE_A = MAT.hot, PRE_B = MAT.hbm, CH4 = ['#ffffff', '#64748b'];

export function renderDepositionMechanismObject(container, lang = 'zh') {
  const t = TEXTS[lang] || TEXTS.zh;
  let activeTab = 'ald'; // 'pvd' | 'cvd' | 'ald'
  let aldStep = 1; // 1 | 2 | 3 | 4
  let aldCycleCount = 0; // 這一輪之前已走完的循環；走到步驟 4 時，這一輪也算完成
  let isAutoPlaying = false;
  let timerId = null;
  let cvdTemp = 650;  // 520 ~ 820 °C
  let cvdPress = 1.5; // 0.2 ~ 5.0 Torr

  function update() {
    let controlsHtml = '';
    let viewportHtml = '';
    let dashboardHtml = '';
    let footerNote = '';
    let stepperBarHtml = '';

    // CVD Arrhenius 熱化學反應動力學計算
    const T_K = cvdTemp + 273.15;
    const kB = 8.617e-5; // eV/K
    const Ea = 1.35;     // 活化能 1.35 eV
    // 表面化學反應速率 ks (nm/min)
    const ks = 2.4e7 * Math.exp(-Ea / (kB * T_K));
    // 氣相質傳擴散通量 hg (nm/min)
    const hg = 36 * Math.pow(cvdPress, 0.65);
    // 總沉積速率 (阻抗串聯模型 R_dep = (ks * hg) / (ks + hg))
    const rDep = (ks * hg) / (ks + hg);
    
    // 動力學主導機制判定
    let regime = 'surface';
    let regimeLabel = t.ch05_regime_surface;
    let regimeColor = '#10b981';
    let stepCoverage = 88;
    let overhangPx = 8;
    let bottomThickPx = 13;

    if (ks >= hg) {
      regime = 'mass';
      regimeLabel = t.ch05_regime_mass;
      regimeColor = '#ef4444';
      stepCoverage = Math.max(38, Math.round(86 - (cvdTemp - 680) * 0.32 - (cvdPress * 3.5)));
      overhangPx = Math.min(26, Math.round(8 + (cvdTemp - 680) * 0.12 + cvdPress * 1.5));
      bottomThickPx = Math.max(4, Math.round(14 * (stepCoverage / 100)));
    } else {
      stepCoverage = Math.min(97, Math.round(92 - (cvdTemp - 520) * 0.04));
      overhangPx = 8;
      bottomThickPx = Math.round(14 * (stepCoverage / 100));
    }

    if (activeTab === 'pvd') {
      // 溝底厚度取表面的五分之一，落在 15–25% 之內；點線是繼續沉積後開口合起來、把空洞封在裡面的輪廓
      const draw = narrow => {
      const g = { x0: narrow ? 79 : 60, x1: narrow ? 471 : 490, l: 212, r: 338, top: 216, bottom: 552, base: 588 };
      const t0 = 36, closed = `M${g.x0} ${g.top - 66}H${g.l + 10}Q275 ${g.top - 62} 275 ${g.top - 8}Q272 ${g.top + 40} ${g.l + 11} ${g.top + 74}M${g.x1} ${g.top - 66}H${g.r - 10}Q275 ${g.top - 62} 275 ${g.top - 8}Q278 ${g.top + 40} ${g.r - 11} ${g.top + 74}`;
      const atom = (x1, y1, x2, y2, k) => {
        const a = Math.atan2(y2 - y1, x2 - x1), at = (d, s) => `${n1(x2 - d * Math.cos(a) + s * Math.sin(a))} ${n1(y2 - d * Math.sin(a) - s * Math.cos(a))}`;
        return `<path class="anim-data-flow" d="M${x1} ${y1}L${at(8, 0)}" fill="none" stroke="#c2410c" stroke-width="1.7" stroke-dasharray="6 6"/><path d="M${x2} ${y2}L${at(10, 4.4)}L${at(10, -4.4)}Z" fill="#c2410c"/>${dot('cu', x1 + (x2 - x1) * k, y1 + (y2 - y1) * k, 5.5)}`;
      };
      const ion = (x1, y1, x2, y2) => go(x1, y1, x2, y2, VIOLET, 2) + dot(['#ede9fe', VIOLET], x1, y1, 8, 1.6) + line(`M${x1 - 4} ${y1}h8m-4 -4v8`, VIOLET, 1.8);
      return `
          <!-- 靶材：離子打到的地方被挖出凹坑 -->
          ${shape('cu', `M${g.x0} 18H${g.x1}V52H444Q432 45 420 52H196Q184 45 172 52H${g.x0}Z`, 1.6)}
          ${label(275, 40, lang === 'en' ? 'Sputter target: Cu / Ti' : '金屬靶材（Cu / Ti）', '#0f172a', 'text-anchor="middle" font-weight="700"')}

          <!-- 帶正電的 Ar⁺ 往上撞擊靶材 -->
          ${ion(112, 100, 166, 56)}${narrow ? ion(459, 98, 437, 56) : ion(462, 104, 437, 56) + line('M474 104H512', VIOLET, 1.1)}
          ${label(narrow ? 471 : 518, narrow ? 128 : 108, lang === 'en' ? 'Ar⁺ bombardment' : 'Ar⁺ 離子轟擊', VIOLET, `font-weight="700"${narrow ? ' text-anchor="end"' : ''}`)}

          ${trench(g)}
          ${film(g, 'cu', { t: t0, lip: 32, s1: 7, s2: 4.5, b: t0 * 0.2 })}
          ${line(closed, '#334155', 1.4, '2 4')}

          <!-- 金屬原子直線飛行：斜飛的打在唇部，只有正對開口的到得了溝底 -->
          ${atom(192, 56, 303, 190, 0.32)}${atom(424, 56, 248, 190, 0.32)}${atom(256, 56, 256, 541, 0.16)}${atom(184, 56, 140, 176, 0.5)}
          ${line(narrow ? `M372 250L322 ${g.top - 4}` : `M512 172H352L326 ${g.top - 26}`, SLATE, 1.1)}${spot(narrow ? 322 : 326, g.top - (narrow ? 4 : 26))}
          ${label(narrow ? 406 : 518, narrow ? 267 : 176, lang === 'en' ? 'Aperture overhang' : '開口懸垂 (Overhang)', '#9a3412', `font-weight="700"${narrow ? ' text-anchor="middle"' : ''}`)}
          ${label(297, 390, svgTextLines(lang === 'en' ? 'Void\nrisk' : '空洞風險\n(Void)', 297, 390, 17), '#9a3412', 'text-anchor="middle" font-weight="700"')}
          ${line(`M${narrow ? 352 : 512} 548H322`, SLATE, 1.1)}${spot(322, 548)}
          ${narrow ? label(357, 535, svgTextLines(lang === 'en' ? 'Bottom coverage:\nonly 15-25%' : '孔底覆蓋率\n僅 15-25%', 357, 535, 17), '#9a3412', 'font-weight="700"')
            : label(518, 552, lang === 'en' ? 'Bottom coverage: only 15-25%' : '孔底覆蓋率僅 15-25%', '#9a3412', 'font-weight="700"')}
      `;
      };
      viewportHtml = `
        <svg viewBox="0 0 800 600" data-phone="75 12 400 582" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${lang === 'en' ? 'PVD Sputtering Mechanism' : 'PVD 物理氣相沉積濺鍍機制'}">
          ${twoWidths(draw)}
        </svg>
      `;
      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch05_metric_coverage}</div>
          <div class="eng-obj-metric-value" style="color: #ef4444;">15% - 25%</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Line-of-sight deposition leaves poor coverage at deep-hole bottoms" : "視線沉積導致深孔底部覆蓋嚴重不足"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch05_metric_rate}</div>
          <div class="eng-obj-metric-value">0.5 - 2.0 nm/s</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Fast deposition of conductive metals" : "高速金屬導體沉積"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch05_metric_temp}</div>
          <div class="eng-obj-metric-value">${lang === 'en' ? "Room temperature ~ 200°C" : "室溫 ~ 200°C"}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Low thermal budget" : "熱預算負擔低"}</div>
        </div>
      `;
      footerNote = t.ch05_pvd_desc;
    } else if (activeTab === 'cvd') {
      controlsHtml = `
        <div class="eng-obj-slider-panel">
          <div class="eng-obj-slider-item">
            <label for="ch05TempSlider">${t.ch05_temp_slider}</label>
            <input type="range" class="eng-obj-range-input" id="ch05TempSlider" min="520" max="820" step="10" value="${cvdTemp}">
            <span class="eng-obj-slider-val">${cvdTemp} °C</span>
          </div>
          <div class="eng-obj-slider-item">
            <label for="ch05PressSlider">${t.ch05_press_slider}</label>
            <input type="range" class="eng-obj-range-input" id="ch05PressSlider" min="0.2" max="5.0" step="0.1" value="${cvdPress.toFixed(1)}">
            <span class="eng-obj-slider-val">${cvdPress.toFixed(1)} Torr</span>
          </div>
          <div style="margin-left: auto; display: flex; align-items: center; gap: 8px;">
            <span style="font-size: 13px; color: #94a3b8; font-variant-numeric: tabular-nums;">R_dep: <strong style="color: #38bdf8; font-size: 13px;">${rDep.toFixed(1)} nm/min</strong></span>
            <span class="ch05-cvd-status" data-regime="${regime}" style="font-size: 11px; padding: 2px 7px; border-radius: 4px; background: rgba(15,23,42,0.6); border: 1px solid ${regimeColor}; color: ${regimeColor}; font-weight: 700;">
              ${lang === 'en' ? (regime === 'surface' ? '✓ SURFACE LIMITED' : '⚠ MASS TRANSPORT LIMITED') : (regime === 'surface' ? '✓ 表面反應受限' : '⚠ 質傳擴散受限')}
            </span>
          </div>
        </div>
      `;

      // 表面膜厚固定 t，溝底厚度等於階梯覆蓋率乘上 t；質傳受限時唇部加厚，開口漸漸合起來
      const draw = narrow => {
      const g = { x0: narrow ? 79 : 60, x1: narrow ? 471 : 490, l: 198, r: 352, top: 164, bottom: narrow ? 420 : 454, base: narrow ? 440 : 480 };
      const t0 = 34, cover = stepCoverage / 100, mass = regime === 'mass';
      const coat = { t: t0, b: t0 * cover, s1: t0 * (1 + cover) / 2, s2: t0 * cover, lip: Math.min(75, t0 * (1 + cover) / 2 + 2 + (overhangPx - 8) * 2.6) };
      const ink = mass ? '#9a3412' : '#115e59';
      // 前驅物分子與離開的副產物
      const mol = (x, y) => dot(['#93c5fd', '#1d4ed8'], x, y, 5.5) + dot(['#ffffff', '#1d4ed8'], x + 6, y - 5, 2.8, 1) + dot(['#ffffff', '#1d4ed8'], x - 6, y - 4, 2.8, 1);
      const byp = (x, y, dy) => go(x, y, x, y - dy, SLATE, 1.6) + dot(CH4, x - 3, y + 6, 3, 1.2) + dot(CH4, x + 3, y + 8, 3, 1.2);
      const above = [[92, 67], [136, 93], [178, 59], [222, 87], [262, 61], [306, 91], [348, 63], [392, 89], [436, 65], [narrow ? 458 : 466, 97]];
      const deep = y => y < g.top ? y : g.top + (y - g.top) * (g.bottom - g.top) / 290; // 窄版的溝較淺，溝內分子跟著等比上移
      const inside = mass ? [[275, 106]] : [[256, 146], [264, 194], [252, 246], [266, 298], [254, 346], [264, 391]];
      return `
          <!-- 氣體噴頭與擴散下來的前驅物 -->
          ${box(['#e0f2fe', '#075985'], g.x0, 8, g.x1 - g.x0, 30, 4, 1.6)}${Array.from({ length: 14 }, (_, i) => box('steel', narrow ? 89 + i * 27.92 : 74 + i * 30.3, 38, 9, 6, 0, 1)).join('')}
          ${label(275, 28, lang === 'en' ? 'Precursors: SiH₄ + O₂ / WF₆ + H₂' : '前驅反應氣體 (SiH₄ + O₂ / WF₆ + H₂)', '#0f172a', 'text-anchor="middle" font-weight="700"')}

          ${trench(g)}
          ${film(g, 'ox', coat)}
          <g class="anim-ion">${above.map(p => mol(...p)).join('')}</g>
          ${inside.map(([x, y]) => mol(x, deep(y))).join('')}
          ${mass
            ? go(275, 116, 275, 140, BLUE, 1.8) + byp(204, 114, 20) + byp(420, 118, 20)
            : go(246, deep(254), n1(g.l + (coat.s1 + coat.s2) / 2 + 2), deep(260), BLUE, 1.8) + go(264, deep(391) + 10, 264, n1(g.bottom - coat.b - 2), BLUE, 1.8) + byp(300, deep(389), 48) + byp(300, deep(298), 48) + byp(300, deep(200), 44) + byp(118, 118, 20)}

          <!-- 狀態：機制寫在氣體旁，覆蓋率指到溝底 -->
          ${label(narrow ? 79 : 518, narrow ? -26 : 76, lang === 'en' ? (regime === 'surface' ? 'Surface-limited: ks < hg' : 'Transport-limited: ks ≥ hg') : (regime === 'surface' ? '表面反應受限：ks < hg' : '質傳擴散受限：ks ≥ hg'), ink, 'font-weight="700"')}
          ${label(narrow ? 79 : 518, narrow ? -7 : 98, `R_dep = ${rDep.toFixed(1)} nm/min · Ea = 1.35 eV`)}
          ${line(`M${narrow ? 356 : 512} ${n1(g.bottom - coat.b / 2)}H336`, SLATE, 1.1)}${spot(336, g.bottom - coat.b / 2)}
          ${narrow ? label(361, 0, `${svgTextLines(lang === 'en' ? 'Step coverage:' : '階梯覆蓋率\nStep Coverage:', 361, g.bottom - (lang === 'en' ? 36 : 53), 17)} <tspan x="361" y="${n1(g.bottom - coat.b / 2 + 7)}" font-size="22">${stepCoverage}%</tspan>`, ink, 'font-weight="700"')
            : label(518, n1(g.bottom - coat.b / 2 + 4), `${lang === 'en' ? 'Step coverage:' : '階梯覆蓋率 Step Coverage:'} ${stepCoverage}%`, ink, 'font-weight="700"')}
          ${mass ? label(275, 316, svgTextLines(lang === 'en' ? 'Early\npinch-off:\nvoid risk' : '孔口早閉空洞\n(Void Risk)', 275, 316, 17), '#9a3412', 'text-anchor="middle" font-weight="700"') : ''}
      `;
      };
      viewportHtml = `
        <svg viewBox="0 0 800 488" data-phone="75 -40 400 482" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${lang === 'en' ? 'CVD Mechanism with Arrhenius Reaction Kinetics' : 'CVD 化學氣相沉積與阿瑞尼士反應動力學'}">
          ${twoWidths(draw)}
        </svg>
      `;
      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch05_step_coverage}</div>
          <div class="eng-obj-metric-value" style="color: ${regimeColor};">${stepCoverage}%</div>
          <div class="eng-obj-metric-note">${regime === 'surface' ? t.ch05_coverage_good : t.ch05_coverage_poor}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch05_rate_label}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">${rDep.toFixed(1)} nm/min</div>
          <div class="eng-obj-metric-note">Arrhenius ks: ${ks.toFixed(1)}${lang === 'en' ? " · Gas-phase hg:" : " · 氣相 hg:"} ${hg.toFixed(1)}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch05_regime_label}</div>
          <div class="eng-obj-metric-value" style="font-size: 15px; color: ${regimeColor};">${regimeLabel}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? (regime === 'surface' ? 'Activation-energy controlled; molecules have time to reach the bottom' : 'Rapid reaction is limited by gas diffusion; pinch-off can form voids') : (regime === 'surface' ? '活化能主導 · 分子有充沛時間擴散至孔底' : '反應極快受限於氣體擴散 · 易封孔形成空洞')}</div>
        </div>
      `;
      footerNote = lang === 'en' ? 'CVD uses precursor gas diffusion and thermal surface reactions. In this teaching model, the smaller rate in the series model controls the regime: ks < hg is surface-reaction limited; ks ≥ hg is mass-transport limited. Both temperature and pressure affect the result. Step coverage, overhang and pinch-off voids illustrate trends, not measured predictions for a material or process.' : t.ch05_cvd_desc;
    } else {
      // ALD 4-Step Self-Limiting Cycle
      const doneCycles = aldCycleCount + (aldStep === 4 ? 1 : 0);
      const thicknessNm = (doneCycles * 0.11).toFixed(2);
      const stepTitle = t[`ch05_step_${aldStep}`];

      // 每循環處處長一樣厚：畫面每循環 5 單位；超過 8 循環改為壓縮層距，開口才不會塞滿
      const draw = narrow => {
      const g = { x0: narrow ? 79 : 60, x1: narrow ? 471 : 490, l: 186, r: 364, top: 186, bottom: narrow ? 512 : 552, base: narrow ? 540 : 588 };
      const step = Math.min(5, 40 / aldCycleCount), grown = step * aldCycleCount;
      const on = sites(g, grown);
      const A = ([x, y, nx, ny]) => dot(PRE_A, x + nx * 5.5, y + ny * 5.5, 5, 1.2);
      const B = ([x, y, nx, ny]) => dot(PRE_B, x + nx * 13.5, y + ny * 13.5, 4, 1.2);
      const OH = ([x, y, nx, ny]) => line(`M${n1(x + nx * step)} ${n1(y + ny * step)}l${nx * 5} ${ny * 5}`, '#075985', 1.6) + dot(['#ffffff', '#075985'], x + nx * (step + 7), y + ny * (step + 7), 2.4, 1.2);
      const body = d => `${offset(g, d)}V${g.top}H${g.r}V${g.bottom}H${g.l}V${g.top}H${g.x0}Z`;
      const inner = grown + 22, mid = 275;
      // 膜愈厚，表面與溝底愈高，氣相分子跟著上移
      const deep = y => y < g.top ? y : g.top + (y - g.top) * (g.bottom - g.top) / 366; // 窄版的溝較淺，溝內分子跟著等比上移
      const lift = (x, y) => [x, deep(y) - (Math.abs(x - mid) < 20 && y > 160 ? grown * (y - 120) / 380 : grown * 0.4)];
      const low = narrow ? 5 : 0; // 窄版說明在正上方，膜長厚後箭頭才不會頂到字
      const gas = (m, r, list) => list.map(([x, y]) => dot(m, x, y, r, 1.2)).join('');
      const cloud = [[88, 106], [128, 128], [170, 100], [212, 124], [250, 98], [292, 122], [330, 98], [374, 126], [414, 102], [458, 124]].map(p => lift(...p));
      const shaft = [[mid - 8, 168], [mid + 12, 214], [mid - 12, 264], [mid + 10, 318], [mid - 8, 372], [mid + 12, 428], [mid - 4, 486]].map(p => lift(...p));
      const up = (x, y, h, color = SLATE) => go(x, y, x, y - h, color, 1.7);
      const scene = {
        1: () => on.map(A).join('') + `<g class="anim-ion">${gas(PRE_A, 5, cloud)}</g>` + gas(PRE_A, 5, shaft) + go(mid - 18, 118, mid - 18, 150, '#c2410c', 1.8),
        2: () => on.map(A).join('')
          + `<path class="anim-data-flow" d="M${mid - 14} 92V${g.bottom - inner - 22}Q${mid - 14} ${g.bottom - inner} ${mid} ${g.bottom - inner}T${mid + 14} ${g.bottom - inner - 22}V104" fill="none" stroke="#2563eb" stroke-width="2.2" stroke-dasharray="6 6"/><path d="M${mid + 14} 92l-5 12h10Z" fill="#2563eb"/>`
          + [[110, 132], [154, 116 + low], [396, 116 + low], [440, 132]].map(p => lift(...p)).map(([x, y]) => dot(PRE_A, x, y + 6, 5, 1.2) + up(x, y - 3, 26, '#c2410c')).join('') + gas(PRE_A, 5, [[mid + 14, 150], [mid + 14, 270], [mid + 14, deep(400)]]),
        3: () => on.map(A).join('') + on.map(B).join('') + `<g class="anim-ion">${gas(PRE_B, 4, cloud)}</g>` + gas(PRE_B, 4, shaft) + go(mid - 18, 118, mid - 18, 150, BLUE, 1.8),
        4: () => shape(['#ddd6fe', '#6d28d9'], `${offset(g, grown + step)}V${n1(g.top - grown)}H${g.r}A${n1(grown)} ${n1(grown)} 0 0 0 ${n1(g.r - grown)} ${g.top}V${n1(g.bottom - grown)}H${n1(g.l + grown)}V${g.top}A${n1(grown)} ${n1(grown)} 0 0 0 ${g.l} ${n1(g.top - grown)}H${g.x0}Z`, 1.4) + on.map(OH).join('')
          + [[mid, 506], [mid - 10, 436], [mid + 10, 366], [mid - 10, 296], [mid + 10, 226], [mid, 166], [110, 138], [154, 122 + low], [396, 122 + low], [440, 138]].map(p => lift(...p)).map(([x, y]) => dot(CH4, x, y + 5, 4.4, 1.5) + up(x, y - 3, 30)).join('')
      }[aldStep]();
      const [stepInk, stepDot] = { 1: ['#9a3412', PRE_A], 2: ['#1d4ed8', null], 3: ['#075985', PRE_B], 4: ['#334155', CH4] }[aldStep];
      const [say, why] = lang === 'en'
        ? { 1: ['A: self-limiting monolayer adsorption', 'Stops when surface sites saturate'], 2: ['N₂ purges unadsorbed molecules', 'Prevents early gas-phase reaction'], 3: ['Precursor B bonds to form film', 'Forms one Al-O atomic layer'], 4: ['Purge CH₄ byproducts', 'Restore hydroxyl sites; 1 cycle done'] }[aldStep]
        : { 1: ['前驅物 A 自限單分子吸附', '表面活性位點飽和後反應自動停止'], 2: ['N₂ 吹除未吸附多餘分子', '避免前驅物在氣相中提早反應'], 3: ['前驅物 B 化學鍵結成膜', '反應生成 Al-O 單一原子層'], 4: ['吹除反應副產物 (CH₄)', '恢復表面活性羥基，完成 1 循環'] }[aldStep];

      const rise = narrow ? 36 : 0, [sayX, sayY] = narrow ? [106, 47] : [532, 116], [cx, cy] = narrow ? [377, 340] : [532, 371]; // 窄版：說明改放標題下，等厚寫在右側的矽裡
      return `
          <!-- 步驟標題與四步進度 -->
          <rect x="${g.x0}" y="${16 - rise}" width="${g.x1 - g.x0}" height="34" rx="4" fill="#115e59" stroke="#134e4a"/>
          <text x="275" y="${38 - rise}" text-anchor="middle" fill="#ffffff" data-ink="light" font-size="13" font-weight="700">${stepTitle}</text>
          ${[1, 2, 3, 4].map(i => `<rect x="${g.x0 + (i - 1) * (narrow ? 99.5 : 109)}" y="${58 - rise}" width="${narrow ? 93.5 : 103}" height="8" rx="2" fill="${i === aldStep ? '#14b8a6' : '#e2e8f0'}" stroke="${i === aldStep ? '#0f766e' : '#94a3b8'}" stroke-width="1"/>`).join('')}

          ${trench(g)}
          <!-- 已完成的循環：表面、側壁、溝底一樣厚 -->
          ${grown ? shape('hk', body(grown), 1.6) : ''}
          ${aldCycleCount <= 10 ? Array.from({ length: aldCycleCount - 1 }, (_, i) => line(offset(g, step * (i + 1)), '#6d28d9', 0.7)).join('') : ''}
          ${scene}

          ${stepDot ? dot(stepDot, sayX - 14, sayY - 4, 6, 1.4) : line(`M${sayX - 21} ${sayY - 4}h14`, '#2563eb', 2.4, '5 3')}
          ${label(sayX, sayY, say, stepInk, 'font-weight="700"')}
          ${label(sayX, narrow ? sayY + 18 : 138, why)}
          <!-- 等厚：表面、側壁、溝底各指一處 -->
          ${line(narrow ? `M430 311V${n1(g.top - grown / 2)}M374 330H${n1(g.r - grown / 2)}M400 384L${n1(g.r - 6 - grown / 4)} ${n1(g.bottom - grown / 2)}`
            : `M524 352L${g.x1 - 26} ${n1(g.top - grown / 2)}M524 360H${n1(g.r - grown / 2)}M524 368L${n1(g.r - 6 - grown / 4)} ${n1(g.bottom - grown / 2)}`, TEAL, 1.1)}
          ${spot(narrow ? 430 : g.x1 - 26, g.top - grown / 2, TEAL)}${spot(g.r - grown / 2, narrow ? 330 : 360, TEAL)}${spot(g.r - 6 - grown / 4, g.bottom - grown / 2, TEAL)}
          <text fill="${narrow ? '#115e59' : '#0f766e'}" font-weight="700" font-size="${narrow ? 13 : 14}"><tspan x="${cx}" y="${cy}" font-size="${narrow ? 30 : 32}">100%</tspan> ${svgTextLines(lang === 'en' ? 'conformal\nstep coverage' : '完美保形\n階梯覆蓋', cx + (narrow ? 0 : 2), cy + (narrow ? 20 : 23), narrow ? 17 : 19)}</text>
      `;
      };
      viewportHtml = `
        <svg viewBox="0 0 800 600" data-phone="75 -26 400 568" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${lang === 'en' ? 'ALD 4-Step Cycle' : 'ALD 四步自限循環機制'}">
          ${twoWidths(draw)}
        </svg>
      `;

      stepperBarHtml = `
        <div class="eng-obj-stepper-bar">
          <div class="eng-obj-stepper-actions">
            <button type="button" class="eng-obj-btn eng-obj-btn-primary" id="aldNextBtn">${t.btn_next_step}</button>
            <button type="button" class="eng-obj-btn" id="aldPlayBtn">${isAutoPlaying ? icon('pause') + t.btn_pause : icon('play') + t.btn_auto_play}</button>
            <button type="button" class="eng-obj-btn" id="aldResetBtn">${t.btn_reset}</button>
          </div>
          <div class="eng-obj-stepper-info">
            <span>${t.ch05_ald_cycle_count} <strong>${doneCycles}</strong></span>
            <span>${t.ch05_ald_thickness} <strong>${thicknessNm} nm</strong></span>
            <span>${t.ch05_ald_conformality} <strong style="color: var(--semi-teal);">100%</strong></span>
          </div>
        </div>
      `;

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch05_metric_coverage}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-teal);">${lang === 'en' ? "100% conformal" : "100% 完美保形"}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Equal thickness on sidewalls, bottoms and corners" : "側壁、孔底、角落厚度完全等厚"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch05_metric_uniformity}</div>
          <div class="eng-obj-metric-value">${lang === 'en' ? '0.11 nm / cycle' : '0.11 nm／循環'}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Precise atomic monolayer growth control (GPC)" : "精確單原子分子層成長控制 (GPC)"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Key applications" : "主要關鍵應用"}</div>
          <div class="eng-obj-metric-value" style="font-size: 15px;">${lang === 'en' ? "HKMG gate dielectric" : "HKMG 閘極介電層"}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "High-aspect-ratio 3D NAND holes and DRAM capacitors" : "3D NAND 高深寬比穿孔、DRAM 電容"}</div>
        </div>
      `;

      footerNote = t.ch05_ald_desc;
    }

    renderEngineeringCard(container, `
      <section class="eng-obj-card" aria-labelledby="engObjCh05Title">
        <header class="eng-obj-header">
          <div class="eng-obj-badge-row">
            <span class="eng-obj-badge">${t.badge_prefix} · CH 05</span>
            <span class="eng-obj-status">${t.live_sim}</span>
          </div>
          <h2 class="eng-obj-title" id="engObjCh05Title">${t.ch05_title}</h2>
          <p class="eng-obj-subtitle">${t.ch05_sub}</p>
        </header>

        <div class="eng-obj-controls">
          <div class="eng-obj-tab-group" role="group" aria-label="${lang === 'en' ? 'Engineering views' : '工程圖視圖'}">
            <button type="button" class="eng-obj-tab ${activeTab === 'pvd' ? 'is-active' : ''}" data-tab="pvd" aria-pressed="${activeTab === 'pvd'}">${t.ch05_tab_pvd}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'cvd' ? 'is-active' : ''}" data-tab="cvd" aria-pressed="${activeTab === 'cvd'}">${t.ch05_tab_cvd}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'ald' ? 'is-active' : ''}" data-tab="ald" aria-pressed="${activeTab === 'ald'}">${t.ch05_tab_ald}</button>
          </div>
          ${controlsHtml}
        </div>

        <div class="eng-obj-viewport">
          ${viewportHtml}
        </div>

        ${stepperBarHtml}

        <div class="eng-obj-dashboard">
          ${dashboardHtml}
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Thin-Film & ECD Processes' : '六大薄膜與電鍍製程（薄膜關鍵）'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: var(--semi-teal);">${lang === 'en' ? 'Ox · CVD · ALD · iPVD · EPI · ECD' : 'Ox · CVD · ALD · iPVD · EPI · ECD'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'ISSG ox, FCVD gap-fill, 100% ALD, iPVD seed, SiGe SEG & ECD Cu superfill' : 'ISSG 氧化、FCVD 填孔、ALD 100% 保形、iPVD 晶種、SiGe 磊晶與 ECD 銅超填'}</div>
          </div>
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Deal-Grove, ALD & CEAC Superfill Law' : 'Deal-Grove 與超填定律（物理定律）'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #0284c7;">${lang === 'en' ? 'xo²+Axo=Bt · t_sat ∝ (L/d)² · CEAC' : 'xo²+Axo=Bt · t_sat ∝ (L/d)² · CEAC'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'Linear-parabolic oxidation, ALD (L/d)² dose & CEAC superfill' : '熱氧化線性拋物線律、ALD 深孔擴散平方律與曲率加速電鍍超填'}</div>
          </div>
                  <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Failure Diagnostics & OCAP' : '現場異常診斷與防呆（異常與 OCAP）'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #d97706;">${lang === 'en' ? 'Keyhole Seam · ALD Starve · Cu Void' : '鎖孔中縫空洞 · ALD 底部耗盡 · 銅電鍍空洞'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'Eliminates CVD keyhole seams, high-AR ALD starvation & ECD bottom voids' : '消除 CVD 懸垂夾斷中縫空洞、高深寬比 ALD 底部耗盡與電鍍超填充失效'}</div>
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
        if (timerId) clearInterval(timerId);
        isAutoPlaying = false;
        activeTab = btn.getAttribute('data-tab');
        update();
      });
    });

    const tempSlider = container.querySelector('#ch05TempSlider');
    if (tempSlider) {
      bindEngineeringEvent(tempSlider, 'input', (e) => {
        cvdTemp = parseInt(e.target.value, 10);
        update();
      });
    }

    const pressSlider = container.querySelector('#ch05PressSlider');
    if (pressSlider) {
      bindEngineeringEvent(pressSlider, 'input', (e) => {
        cvdPress = parseFloat(e.target.value);
        update();
      });
    }

    const nextBtn = container.querySelector('#aldNextBtn');
    if (nextBtn) {
      bindEngineeringEvent(nextBtn, 'click', () => {
        aldStep++;
        if (aldStep > 4) {
          aldStep = 1;
          aldCycleCount++;
        }
        update();
      });
    }

    const playBtn = container.querySelector('#aldPlayBtn');
    if (playBtn) {
      bindEngineeringEvent(playBtn, 'click', () => {
        isAutoPlaying = !isAutoPlaying;
        if (isAutoPlaying) {
          timerId = setInterval(() => {
            aldStep++;
            if (aldStep > 4) {
              aldStep = 1;
              aldCycleCount++;
              if (aldCycleCount >= 6) aldCycleCount = 0;
            }
            update();
          }, 850);
        } else {
          if (timerId) clearInterval(timerId);
        }
        update();
      });
    }

    const resetBtn = container.querySelector('#aldResetBtn');
    if (resetBtn) {
      bindEngineeringEvent(resetBtn, 'click', () => {
        if (timerId) clearInterval(timerId);
        isAutoPlaying = false;
        aldStep = 1;
        aldCycleCount = 0;
        update();
      });
    }
  }

  registerEngineeringCleanup(container, () => {
    if (timerId) clearInterval(timerId);
    timerId = null;
    isAutoPlaying = false;
  });
  update();
}

/**
 * ══════════════════════════════════════════════════════════════════════════════
 * 3. Ch 06 電漿蝕刻腔體結構與非等向性輪廓模型 (Plasma Etch & Profile Model)
 * ══════════════════════════════════════════════════════════════════════════════
 */
export { renderDepositionMechanismObject as render };
