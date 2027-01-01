/**
 * labs-simulators.js
 * Renders interactive controls, KPI readouts, and cleanroom light-theme SVG visualizations
 * for all 21 `#labs` engineering modules (19 domain simulators + unit converter + SPC signal lab).
 */

import { UNIT_DIMENSIONS, convertSemiconductorUnit } from './data/unit-converter-data.js';
import { LITHO_KINETICS_DATA } from './data/litho-kinetics-data.js';
import { OPC_CASES } from './data/opc-demonstrator-data.js';
import { OXIDATION_KINETICS_DATA } from './data/oxidation-kinetics-data.js';
import { FILM_STRESS_DATA } from './data/film-stress-data.js';
import { PLASMA_SHEATH_DATA } from './data/plasma-sheath-data.js';
import { IMPLANT_PROFILE_DATA } from './data/implant-profile-data.js';
import { CMP_MECHANICS_DATA } from './data/cmp-mechanics-data.js';
import { CONTAMINATION_MONITOR_DATA } from './data/contamination-monitor-data.js';
import { PROCESS_STACK_ARCHITECTURES } from './data/process-stack-data.js';
import { DEFECT_PATTERNS_DATA, getDefectPattern } from './data/defect-patterns-data.js';
import { SAMPLE_DEFECT_CATEGORIES, computeParetoAnalysis, calculateCommonalityPValue } from './data/defect-pareto-data.js';
import { WAT_PARAMETERS, generateWaferMapPoints, computeWatStats } from './data/wat-parametric-data.js';
import { WLR_MODELS, calculateReliabilityAcceleration } from './data/wlr-reliability-data.js';
import { calculateStcoEconomics } from './data/stco-economics-data.js';
import { PACKAGING_MATERIALS, PACKAGING_ARCHITECTURES, calculatePackageWarpage } from './data/warpage-simulator-data.js';
import { FAB_FACILITIES_SYSTEMS, getFacilitiesTelemetrySnapshot } from './data/fab-facilities-data.js';
import { FAB_DISPATCHING_DATA } from './data/fab-dispatching-data.js';
import { calculateKingmanQueueing } from './data/queueing-simulator-data.js';
import { IMC_GROWTH_DATA } from './data/imc-growth-data.js';
import { signalPreview, renderSignalLab, bindSignalLab, signalIsOpen, mountSignalReadingLab } from './signal-reading.js';
import { getSignalPractice, recordSignalPractice } from './learning-state.js';
import { getPreferredLang } from './extended-exploration.js';
import { icon } from './icons.js';
import { waferPathWithNotch } from './scenario-diagrams.js';

const esc = str => String(str ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

// ---------------------------------------------------------------------------
// Explicit Bilingual Enum & Status Localization Dictionaries
// ---------------------------------------------------------------------------
const ENUMS = {
  warpageShape: {
    smile: { zh: '笑臉（Smile，邊緣翹起、中央下凹）', en: 'Smile (Concave, Edges Up)' },
    cry: { zh: '哭臉（Cry，中央拱起）', en: 'Cry (Convex, Center Up)' },
    flat: { zh: '平坦（無顯著翹曲）', en: 'Flat (Minimal Bow)' }
  },
  facilityOverall: {
    NORMAL_STEADY: { zh: '系統穩態正常', en: 'Nominal Steady' },
    CRITICAL_ALARM: { zh: '關鍵異常警報', en: 'Critical Alarm' }
  },
  facilityPoint: {
    nominal: { zh: '正常', en: 'Nominal' },
    warning: { zh: '預警', en: 'Warning' },
    alarm: { zh: '警報', en: 'Alarm' }
  },
  amcRisk: {
    safe: { zh: '安全可控', en: 'Safe' },
    warning: { zh: '注意預警', en: 'Warning' },
    critical: { zh: '高風險異常', en: 'Critical' }
  },
  filmStressType: {
    compressive: { zh: '壓應力（凸彎）', en: 'Compressive' },
    tensile: { zh: '張應力（凹彎）', en: 'Tensile' },
    neutral: { zh: '中性應力', en: 'Neutral' }
  },
  filmRisk: {
    low: { zh: '安全（低風險）', en: 'Safe (Low Risk)' },
    moderate: { zh: '中度風險', en: 'Moderate Risk' },
    high: { zh: '高風險警戒', en: 'High Risk' },
    critical: { zh: '脫層裂解風險', en: 'Critical (Delamination)' }
  },
  oxidationRegime: {
    linear: { zh: '線性反應控制區', en: 'Linear (Reaction-Limited)' },
    transition: { zh: '過渡混合控制區', en: 'Transition Regime' },
    parabolic: { zh: '拋物線擴散控制區', en: 'Parabolic (Diffusion-Limited)' }
  },
  dispatchStatus: {
    behind_schedule: { zh: '進度落後（急件）', en: 'Behind Schedule' },
    on_track: { zh: '進度正常', en: 'On Track' },
    ahead_of_schedule: { zh: '進度超前', en: 'Ahead of Schedule' }
  },
  imcVoidRisk: {
    negligible: { zh: '極低（可忽略）', en: 'Negligible' },
    moderate: { zh: '中度孔洞風險', en: 'Moderate Risk' },
    critical: { zh: '嚴重柯肯達爾孔洞', en: 'Critical Void Risk' }
  },
  stackAction: {
    substrate: { zh: '基底製備', en: 'Substrate Prep' },
    etch_cmp: { zh: '蝕刻與研磨', en: 'Etch & CMP' },
    implant: { zh: '離子佈植', en: 'Ion Implant' },
    deposition_etch: { zh: '薄膜沉積與蝕刻', en: 'Deposition & Etch' },
    epi_implant: { zh: '磊晶與重摻雜', en: 'Epi & Implant' },
    cmp_contact: { zh: '接觸孔與研磨', en: 'Contact & CMP' },
    damascene: { zh: '雙鑲嵌導線', en: 'Dual-Damascene' },
    sadp_etch: { zh: '多重圖案化蝕刻', en: 'SADP Fin Etch' },
    tri_gate_wrap: { zh: '三面閘極環繞', en: 'Tri-Gate Wrap' },
    superlattice_epi: { zh: '超晶格磊晶', en: 'Superlattice Epi' },
    nanosheet_release: { zh: '奈米片蝕刻釋放', en: 'Nanosheet Release' },
    gaa_wrap: { zh: '全環繞閘極填充', en: 'GAA Metal Wrap' }
  },
  spcRuleZh: {
    'Nelson Rule 2 (9 points on one side)': 'Nelson 規則 2（連續 9 點同側偏移）',
    'Nelson Rule 3 (6 consecutive increasing/decreasing)': 'Nelson 規則 3（連續 6 點單調趨勢）',
    'Nelson Rule 1 (1 point > 3 sigma)': 'Nelson 規則 1（單點越過 3σ 界限）',
    'Nelson Rule 5 (2 out of 3 > 2 sigma)': 'Nelson 規則 5（3 點中 2 點越過 2σ）',
    'Nelson Rule 1 (Severe Excursion)': 'Nelson 規則 1（嚴重單點異常）',
    'Nelson Rule 1 (Out of Control)': 'Nelson 規則 1（製程失控）',
    'Nelson Rule 8 (Non-random periodic)': 'Nelson 規則 8（非隨機週期重複）',
    'Nelson Rule 4 (14 points alternating up/down)': 'Nelson 規則 4（連續 14 點上下交替）',
    'Nelson Rule 6 (4 of 5 > 1 sigma)': 'Nelson 規則 6（5 點中 4 點越過 1σ）',
    'Nelson Rule 1 (Catastrophic Stress)': 'Nelson 規則 1（災難性熱應力突波）',
    'Nelson Rule 7 (15 points within 1 sigma)': 'Nelson 規則 7（連續 15 點集中 1σ 內）',
    'Nelson Rule 2 (Process Drift)': 'Nelson 規則 2（製程均值漂移）',
    'Nelson Rule 3 (Trend Excursion)': 'Nelson 規則 3（連續趨勢異常）',
    'Nelson Rule 8 (Spatial Periodicity)': 'Nelson 規則 8（空間週期異常）',
    'Nelson Rule 1 (Localized Pinch/Bridge)': 'Nelson 規則 1（局部斷線／橋接異常）',
    'Nelson Rule 8 (Multi-Patterning Split)': 'Nelson 規則 8（多重曝光奇偶分裂）'
  }
};

function mapEnum(dict, key, isEn) {
  const entry = dict[key];
  if (!entry) return String(key ?? '');
  return isEn ? entry.en : entry.zh;
}

// Persistent per-simulator state during session
const SIM_STATE = {
  unit_converter: { dimId: 'length_film', fromUnit: 'angstrom', toUnit: 'nm', value: 150 },
  litho_kinetics: { resistId: 'arfi_car_pos', tempC: 115, timeSec: 60, dose: 26, devTimeSec: 60 },
  opc_demo: { caseId: 'line_end', showOpc: true },
  oxidation_kinetics: { ambientId: 'dry_o2', orientation: '(100)', tempC: 1000, timeMin: 45, targetNm: 25 },
  film_stress: { filmId: 'si3n4_sin', thicknessNm: 180, tDepC: 450, tMeasureC: 25 },
  plasma_sheath: { gasId: 'c4f8', teEv: 3.2, neLog: 11.0, biasV: 600, freqMHz: 2.0, aspectRatio: 40, ionTilt: 1.2 },
  implant_profile: { dopantId: 'boron_b11', energyKeV: 35, doseLog: 14.5, hasPai: true, rtaTempC: 1020, rtaTimeSec: 2 },
  cmp_mechanics: { slurryId: 'cu_bulk_slurry', pressurePsi: 3.0, velocityMps: 1.4, lineWidthUm: 10, patternDensity: 0.5, overpolishPct: 20, polishTimeSec: 45 },
  contamination_monitor: {
    categoryId: 'cat_b_bases',
    concentrationPpb: 0.8,
    exposureHours: 3.0,
    metals: { Fe: 0.6, Cu: 0.4, Ni: 0.3, Cr: 0.8, Ca: 2.2, Na: 1.5 }
  },
  process_stack: { archId: 'planar_mosfet', stepIdx: 0 },
  defect_patterns: { selectedId: 'ring', categoryFilter: 'all' },
  defect_pareto: { multiplier: 1.0, totalLots: 120, badLots: 12, toolProcessedLots: 28, toolBadLots: 10 },
  wat_parametric: { paramId: 'vth_nmos', radialGradient: 0.08 },
  wlr_reliability: { modelId: 'tddb', testHours: 100, stressV: 1.8, stressTempC: 150, useV: 0.75, useTempC: 55, stressJ: 5, useJ: 1 },
  stco_economics: { socAreaMm2: 620, defectDensity: 0.08, waferCostLead: 20000, computeChiplets: 4, bondingYield: 0.985, pkgSubstrateCost: 65 },
  warpage_sim: { archId: 'cowos_s', tempC: 260, refTempC: 150 },
  fab_facilities: { systemId: 'upw', alarmMode: false },
  fab_dispatching: { currentTimeHr: 102, qTimeElapsedHr: 4.8, maxCapacityWafers: 100 },
  queueing_sim: { utilization: 0.82, processTimeHr: 1.2, ca: 1.0, ce: 0.5, tools: 1 },
  imc_growth: { metallurgyId: 'cu_sn_standard', tempC: 150, agingHours: 500, initialImcUm: 0.8, bumpHeightUm: 12 }
};

function formatSci(val) {
  if (!Number.isFinite(val)) return '—';
  if (val === 0) return '0';
  const abs = Math.abs(val);
  if (abs >= 1e5 || abs < 1e-3) return val.toExponential(3);
  if (abs >= 100) return val.toFixed(2);
  if (abs >= 1) return val.toFixed(4).replace(/\.?0+$/, '');
  return val.toFixed(6).replace(/\.?0+$/, '');
}

function sliderHtml(id, label, min, max, step, val, unit = '') {
  return `
    <div class="labs-control-item">
      <div class="labs-control-head">
        <label for="simCtrl_${esc(id)}">${esc(label)}</label>
        <output for="simCtrl_${esc(id)}" class="labs-control-val">${esc(val)}${unit ? ` ${esc(unit)}` : ''}</output>
      </div>
      <input type="range" id="simCtrl_${esc(id)}" data-sim-field="${esc(id)}" min="${min}" max="${max}" step="${step}" value="${val}">
    </div>
  `;
}

function selectHtml(id, label, options, currentVal) {
  return `
    <div class="labs-control-item">
      <div class="labs-control-head">
        <label for="simCtrl_${esc(id)}">${esc(label)}</label>
      </div>
      <select id="simCtrl_${esc(id)}" data-sim-field="${esc(id)}" class="labs-select">
        ${options.map(opt => `<option value="${esc(opt.value)}" ${String(opt.value) === String(currentVal) ? 'selected' : ''}>${esc(opt.label)}</option>`).join('')}
      </select>
    </div>
  `;
}

function kpiGridHtml(items) {
  return `
    <div class="labs-kpi-grid">
      ${items.map(item => `
        <div class="labs-kpi-card ${item.tone ? `is-${item.tone}` : ''}">
          <span class="labs-kpi-label">${esc(item.label)}</span>
          <strong class="labs-kpi-value">${esc(item.value)}</strong>
          ${item.note ? `<span class="labs-kpi-note">${esc(item.note)}</span>` : ''}
        </div>
      `).join('')}
    </div>
  `;
}

/** 圖框：整張圖對螢幕閱讀器是一張圖；標題是會換行的 HTML 文字，圖裡的字不必遷就它 */
function figureBox(label, body, title = '') {
  return `
    <div class="labs-svg-scroll" role="img" aria-label="${esc(label)}">
      ${title ? `<p class="labs-fig-title">${title}</p>` : ''}${body}
    </div>
  `;
}

const panelSvg = (x0, h, inner) => `<svg class="labs-sim-svg" viewBox="${x0} 0 280 ${h}">${inner}</svg>`;

/** 兩格圖：左格座標 x 0–280、右格 x 280–560，寬畫面並排，手機上下疊 */
function panelPair(label, left, right, h = 230) {
  return figureBox(label, `<div class="labs-fig-pair">${panelSvg(0, h, left)}${panelSvg(280, h, right)}</div>`);
}

/** 單張圖表：draw(w) 依圖寬排版，560 給寬畫面，300 給手機，由 labs.css 決定顯示哪一張；after 接在圖下面 */
function chartBox(label, title, draw, { wideH = 190, narrowH = 190, after = '' } = {}) {
  return figureBox(label, `<svg class="labs-sim-svg is-wide" viewBox="0 34 560 ${wideH}">${draw(560)}</svg><svg class="labs-sim-svg is-narrow" viewBox="0 34 300 ${narrowH}">${draw(300)}</svg>${after}`, title);
}

/** 圖表的橫軸與縱軸 */
const axes = (x0, x1) => `
    <line x1="${x0}" y1="185" x2="${x1}" y2="185" stroke="var(--ds-paper-border)" stroke-width="1.5"/>
    <line x1="${x0}" y1="45" x2="${x0}" y2="185" stroke="var(--ds-paper-border)" stroke-width="1.5"/>`;

/** 兩端帶箭頭的尺寸線（水平或垂直） */
function dimLine(x1, y1, x2, y2, color = 'var(--ds-paper-ink)') {
  const flat = y1 === y2;
  const [a, b] = flat ? [Math.min(x1, x2), Math.max(x1, x2)] : [Math.min(y1, y2), Math.max(y1, y2)];
  const n = Math.min(5, (b - a) / 3);
  const f = v => v.toFixed(1);
  const d = flat
    ? `M${f(a)} ${f(y1)}H${f(b)}M${f(a + n)} ${f(y1 - 3)}L${f(a)} ${f(y1)}L${f(a + n)} ${f(y1 + 3)}M${f(b - n)} ${f(y1 - 3)}L${f(b)} ${f(y1)}L${f(b - n)} ${f(y1 + 3)}`
    : `M${f(x1)} ${f(a)}V${f(b)}M${f(x1 - 3)} ${f(a + n)}L${f(x1)} ${f(a)}L${f(x1 + 3)} ${f(a + n)}M${f(x1 - 3)} ${f(b - n)}L${f(x1)} ${f(b)}L${f(x1 + 3)} ${f(b - n)}`;
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="1.5"/>`;
}

/** 帶實心箭頭的直線：離子、氣體與受力 */
function arrowLine(x1, y1, x2, y2, color, width = 1.8, head = 8) {
  const a = Math.atan2(y2 - y1, x2 - x1), p = (d, t) => `${(x2 - head * Math.cos(a + d) * t).toFixed(1)} ${(y2 - head * Math.sin(a + d) * t).toFixed(1)}`;
  return `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${p(0, 0.8)}" stroke="${color}" stroke-width="${width}"/><path d="M${x2.toFixed(1)} ${y2.toFixed(1)}L${p(0.45, 1)}L${p(-0.45, 1)}Z" fill="${color}"/>`;
}

// ---------------------------------------------------------------------------
// 1. Unit Converter
// ---------------------------------------------------------------------------
function renderUnitConverterOutputs(isEn) {
  const s = SIM_STATE.unit_converter;
  const dim = UNIT_DIMENSIONS[s.dimId] || UNIT_DIMENSIONS.length_film;
  const unitKeys = Object.keys(dim.units);
  if (!dim.units[s.fromUnit]) s.fromUnit = unitKeys[0];
  if (!dim.units[s.toUnit]) s.toUnit = unitKeys[Math.min(1, unitKeys.length - 1)];

  const numVal = Number.isFinite(Number(s.value)) ? Number(s.value) : 0;
  const result = convertSemiconductorUnit(dim.id, s.fromUnit, s.toUnit, numVal);

  const kpis = kpiGridHtml([
    {
      label: isEn ? 'Converted Result' : '精確換算結果',
      value: formatSci(result),
      note: isEn ? dim.units[s.toUnit].nameEn : dim.units[s.toUnit].nameZh,
      tone: 'accent'
    },
    {
      label: isEn ? 'Reference Base Unit' : '量綱基準單位',
      value: dim.baseUnit,
      note: isEn ? dim.nameEn : dim.nameZh
    }
  ]);

  const matrix = `
    <div class="table-container">
      <table class="semi-table">
        <thead>
          <tr>
            <th>${isEn ? 'Unit' : '單位名稱'}</th>
            <th>${isEn ? 'Equivalent Value' : '等效數值'}</th>
            <th>${isEn ? 'Factor to Base' : '基準換算係數'}</th>
          </tr>
        </thead>
        <tbody>
          ${unitKeys.map(k => {
            const eq = convertSemiconductorUnit(dim.id, s.fromUnit, k, numVal);
            return `<tr>
              <td>${esc(isEn ? dim.units[k].nameEn : dim.units[k].nameZh)}</td>
              <td><code>${esc(formatSci(eq))}</code></td>
              <td><code>${esc(formatSci(dim.units[k].toBase))}</code></td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;

  return `${kpis}${matrix}`;
}

function renderUnitConverter(isEn) {
  const s = SIM_STATE.unit_converter;
  const dim = UNIT_DIMENSIONS[s.dimId] || UNIT_DIMENSIONS.length_film;
  const unitKeys = Object.keys(dim.units);
  if (!dim.units[s.fromUnit]) s.fromUnit = unitKeys[0];
  if (!dim.units[s.toUnit]) s.toUnit = unitKeys[Math.min(1, unitKeys.length - 1)];

  const numVal = Number.isFinite(Number(s.value)) ? Number(s.value) : 0;
  const dimOptions = Object.values(UNIT_DIMENSIONS).map(d => ({
    value: d.id,
    label: isEn ? d.nameEn : d.nameZh
  }));
  const unitOptions = unitKeys.map(k => ({
    value: k,
    label: isEn ? dim.units[k].nameEn : dim.units[k].nameZh
  }));

  const controls = `
    <div class="labs-controls-grid">
      ${selectHtml('dimId', isEn ? 'Physical Dimension' : '工程量綱分類', dimOptions, dim.id)}
      <div class="labs-control-item">
        <div class="labs-control-head">
          <label for="simCtrl_value">${isEn ? 'Input Value' : '輸入數值'}</label>
        </div>
        <input type="number" id="simCtrl_value" data-sim-field="value" class="labs-number-input" step="any" value="${esc(numVal)}">
      </div>
      ${selectHtml('fromUnit', isEn ? 'From Unit' : '來源單位', unitOptions, s.fromUnit)}
      ${selectHtml('toUnit', isEn ? 'Target Unit' : '目標單位', unitOptions, s.toUnit)}
    </div>
    <div class="labs-inline-actions">
      <button type="button" class="labs-btn" data-sim-action="swapUnits">${icon('cycle')}<span>${isEn ? 'Swap Units' : '互換來源與目標單位'}</span></button>
    </div>
  `;

  return `${controls}<div class="labs-output-stage" id="unitConverterResults">${renderUnitConverterOutputs(isEn)}</div>`;
}

// ---------------------------------------------------------------------------
// 2. Lithography PEB & Mack-4 Kinetics
// ---------------------------------------------------------------------------
function renderLithoKinetics(isEn) {
  const s = SIM_STATE.litho_kinetics;
  const peb = LITHO_KINETICS_DATA.calculatePebDiffusion(s.tempC, s.timeSec, s.resistId);
  const prof = LITHO_KINETICS_DATA.evaluateResistProfile(s.dose, s.tempC, s.devTimeSec, s.resistId, s.timeSec);
  const model = LITHO_KINETICS_DATA.resistModels.find(m => m.id === s.resistId) || LITHO_KINETICS_DATA.resistModels[0];
  // 金屬氧化物光阻沒有光酸：烘烤造成的是縮合交聯與等效模糊，曝光處留下
  const mor = Boolean(model.negative);

  const controls = `
    <div class="labs-controls-grid">
      ${selectHtml('resistId', isEn ? 'Photoresist System' : '光阻化學模型', LITHO_KINETICS_DATA.resistModels.map(m => ({ value: m.id, label: isEn ? m.name.en : m.name.zh })), s.resistId)}
      ${sliderHtml('tempC', isEn ? 'PEB Temperature' : '曝後烤溫度 (PEB)', 100, 130, 1, s.tempC, '°C')}
      ${sliderHtml('timeSec', isEn ? 'PEB Bake Time' : '曝後烤時間', 30, 120, 5, s.timeSec, isEn ? 's' : '秒')}
      ${sliderHtml('dose', isEn ? 'Exposure Dose' : '曝光劑量', 15, 60, 1, s.dose, 'mJ/cm²')}
      ${sliderHtml('devTimeSec', isEn ? 'Development Time' : '顯影時間', 30, 90, 5, s.devTimeSec, isEn ? 's' : '秒')}
    </div>
  `;

  const kpis = kpiGridHtml([
    { label: mor ? (isEn ? 'Equivalent Blur Length' : '等效模糊長度 (σ)') : (isEn ? 'Acid Diffusion Length' : '光酸擴散長度 (σ)'), value: `${peb.diffusionLengthNm} nm`, note: `${mor ? (isEn ? 'Cross-linked' : '縮合交聯比例') : (isEn ? 'Deblock' : '脫保護率')}: ${(peb.deblockFraction * 100).toFixed(1)}%` },
    { label: isEn ? 'Printed CD (Target)' : '實得線寬 (目標)', value: `${prof.actualCdNm} nm`, note: `${isEn ? 'Target' : '目標'}: ${prof.targetCdNm} nm (${prof.cdBiasNm >= 0 ? '+' : ''}${prof.cdBiasNm} nm)`, tone: Math.abs(prof.cdBiasNm) > 3 ? 'warn' : 'ok' },
    { label: isEn ? 'Sidewall Angle' : '光阻側壁傾角', value: `${prof.sidewallAngleDeg}°`, note: `${isEn ? 'Contrast γ' : '對比度 γ'}: ${model.contrastGamma}`, tone: prof.sidewallAngleDeg >= 87 ? 'ok' : 'warn' }
  ]);

  // Build Mack-4 curve R(M) + sidewall cross-section SVG
  const pts = [];
  const rMax = model.mack4.rMax;
  for (let i = 0; i <= 20; i++) {
    const m = i / 20;
    const r = LITHO_KINETICS_DATA.calculateMack4Rate(m, s.resistId).rateNmS;
    const px = 35 + m * 220;
    const py = 185 - Math.min(1, r / rMax) * 140;
    pts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
  }
  // 線寬和目標虛線框同一個比例；線太細時兩面側壁先碰頭，光阻頂端跟著變矮
  const cx = 420, half = 34, halfW = half * prof.actualCdNm / prof.targetCdNm;
  const lean = Math.max(2, (90 - prof.sidewallAngleDeg) * 1.4);
  const inset = Math.min(lean, halfW - 0.8);
  const topY = 150 - 88 * inset / lean;
  const footX = cx - halfW;
  const angleX = Math.min(footX - 8, cx - half - 7); // 角度字放在目標虛線框外
  const wall = Math.atan2(88, lean), arc = Math.min(17, halfW);
  const svg = panelPair(isEn ? 'Mack-4 dissolution curve and resist profile' : 'Mack-4 顯影速率曲線與光阻剖面', `
    <line x1="35" y1="185" x2="255" y2="185" stroke="var(--ds-paper-border)" stroke-width="1.5"/>
    <line x1="35" y1="45" x2="35" y2="185" stroke="var(--ds-paper-border)" stroke-width="1.5"/>
    <polyline points="${pts.join(' ')}" fill="none" stroke="var(--ds-silicon)" stroke-width="2.5"/>
    <text x="142" y="25" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">${isEn ? 'Mack-4 Dissolution R(M)' : 'Mack-4 顯影速率曲線 R(M)'}</text>
    <text x="142" y="210" text-anchor="middle" font-size="12" fill="var(--ds-paper-slate)">${mor ? (isEn ? 'Cross-linked fraction M (0=Dark, 1=Exposed)' : '交聯比例 M（0=未曝光，1=全曝光）') : (isEn ? 'Inhibitor M (0=Exposed, 1=Dark)' : '抑制劑濃度 M（0=全曝光，1=未曝光）')}</text>
  `, `
    <text x="420" y="25" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">${isEn ? 'Resist Profile' : '光阻線條剖面'}</text>
    <text x="420" y="52" text-anchor="middle" font-size="12" fill="var(--ds-wafer)">${isEn ? 'Target' : '目標'} ${prof.targetCdNm} nm</text>
    <rect x="310" y="150" width="220" height="24" fill="var(--ds-mat-si-fill)" stroke="var(--ds-mat-si-line)" stroke-width="1.2"/>
    <polygon points="${footX.toFixed(1)},150 ${(footX + inset).toFixed(1)},${topY.toFixed(1)} ${(cx + halfW - inset).toFixed(1)},${topY.toFixed(1)} ${(cx + halfW).toFixed(1)},150" fill="var(--ds-mat-resist-fill)" stroke="var(--ds-mat-resist-line)" stroke-width="2"/>
    <rect x="${cx - half}" y="59" width="${2 * half}" height="91" fill="none" stroke="var(--ds-wafer)" stroke-width="1.6" stroke-dasharray="5 4"/>
    <path d="M${(footX + arc).toFixed(1)} 149A${arc.toFixed(1)} ${arc.toFixed(1)} 0 0 0 ${(footX + arc * Math.cos(wall)).toFixed(1)} ${(150 - arc * Math.sin(wall)).toFixed(1)}M${(footX + arc * 0.65).toFixed(1)} ${(150 - arc * 0.7).toFixed(1)}L${(angleX + 3).toFixed(1)} 126" fill="none" stroke="var(--ds-paper-ink)" stroke-width="1.5"/>
    <text x="${angleX.toFixed(1)}" y="126" text-anchor="end" font-size="12" fill="var(--ds-paper-slate)">${isEn ? `Angle ${prof.sidewallAngleDeg}°` : `側壁角 ${prof.sidewallAngleDeg}°`}</text>
    <path d="M${footX.toFixed(1)} 178V194M${(cx + halfW).toFixed(1)} 178V194" stroke="var(--ds-paper-ink)" stroke-width="1"/>${dimLine(footX, 187, cx + halfW, 187)}
    <text x="420" y="212" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">${prof.actualCdNm} nm</text>
  `);

  return `${controls}${kpis}${svg}`;
}

// ---------------------------------------------------------------------------
// 3. OPC Demonstrator (Custom Cleanroom Light-Theme SVG, >=13px text)
// ---------------------------------------------------------------------------
function renderOpcDemo(isEn) {
  const s = SIM_STATE.opc_demo;
  const c = OPC_CASES[s.caseId] || OPC_CASES.line_end;
  const showOpc = Boolean(s.showOpc);

  const controls = `
    <div class="labs-controls-grid">
      ${selectHtml('caseId', isEn ? 'OPC Compensation Case' : '光學鄰近修正案例', Object.values(OPC_CASES).map(item => ({ value: item.id, label: isEn ? item.titleEn : item.titleZh })), c.id)}
      <div class="labs-control-item">
        <div class="labs-control-head">
          <label>${isEn ? 'Photomask Mode' : '光罩補償模式'}</label>
        </div>
        <div class="labs-toggle-group" role="group">
          <button type="button" class="labs-pill ${showOpc ? 'is-active' : ''}" data-sim-set="showOpc:true">${isEn ? 'With OPC Correction' : '啟用 OPC 補償'}</button>
          <button type="button" class="labs-pill ${!showOpc ? 'is-active' : ''}" data-sim-set="showOpc:false">${isEn ? 'Raw Uncorrected Mask' : '原始未修正光罩'}</button>
        </div>
      </div>
    </div>
  `;

  // 光罩、目標與印出的形狀用同一套座標（以圖中央為準），兩格的虛線都是目標
  const box = (x, y, w, h, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" ${o}/>`;
  const aid = 'fill="var(--ds-accent)" stroke="var(--ds-paper-ink)" stroke-width="1"';
  const isL = c.id === 'corner_serif';
  const thin = c.id === 'sraf_assist';
  const target = isL ? 'M86 62H196V106H130V204H86Z' : thin ? 'M130 54H150V212H130Z' : 'M122 62H158V204H122Z';
  const printed = isL
    ? (showOpc ? 'M95 63H187Q195 63 195 71V97Q195 105 187 105H137Q131 105 131 111V195Q131 203 123 203H95Q87 203 87 195V71Q87 63 95 63Z'
      : 'M112 68H166Q188 68 188 84T166 101H152Q128 101 127 126V174Q127 194 109 194T91 174V92Q91 68 112 68Z')
    : thin ? (showOpc ? 'M131 60Q131 55 140 55T149 60V206Q149 211 140 211T131 206Z' : 'M135 68Q135 62 140 62T145 68V198Q145 204 140 204T135 198Z')
      : (showOpc ? 'M123 74Q123 64 140 64T157 74V192Q157 202 140 202T123 192Z' : 'M125 96Q125 82 140 82T155 96V170Q155 184 140 184T125 170Z');
  const main = `<path d="${target}" fill="var(--ds-silicon)"/>`;
  const mask = !showOpc ? main
    : isL ? `<path d="M86 62H196V106H138V98H122V114H130V204H86Z" fill="var(--ds-silicon)"/>${box(122, 98, 16, 16, 'fill="none" stroke="var(--ds-accent)" stroke-width="1.6" stroke-dasharray="3 2"')}${[[80, 56], [190, 56], [190, 100], [80, 198], [124, 198]].map(([x, y]) => box(x, y, 12, 12, aid)).join('')}`
      : thin ? main + box(100, 54, 7, 158, aid) + box(173, 54, 7, 158, aid)
        : main + box(113, 54, 54, 14, aid) + box(113, 198, 54, 14, aid);
  const frame = title => `<rect x="14" y="8" width="252" height="214" fill="var(--ds-paper-surface)" stroke="var(--ds-paper-border)" stroke-width="1.5" rx="6"/><text x="140" y="32" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">${title}</text>`;
  const outline = `<path d="${target}" fill="none" stroke="var(--ds-paper-ink)" stroke-width="1.5" stroke-dasharray="5 4"/>`;

  const svg = figureBox(isEn ? c.titleEn : c.titleZh, `<div class="labs-fig-pair has-arrow">${panelSvg(0, 230, `
      ${frame(isEn ? (showOpc ? 'OPC Photomask' : 'Raw Photomask') : (showOpc ? '補償後光罩圖形' : '原始未修正光罩'))}${mask}${showOpc ? outline : ''}
    `)}<div class="labs-fig-arrow"><span>193i / EUV</span><svg viewBox="0 0 60 16" width="60" height="16"><path d="M2 8H48" stroke="var(--ds-silicon)" stroke-width="3"/><path d="M58 8L46 2V14Z" fill="var(--ds-silicon)"/></svg></div>${panelSvg(0, 230, `
      ${frame(isEn ? (showOpc ? 'Wafer Target Image' : 'Diffraction Pullback') : (showOpc ? '晶圓目標成像' : '繞射失真成像'))}
      <path d="${target}" fill="#fdba74"/><path d="${printed}" fill="${showOpc ? 'var(--ds-mat-wafer-fill)' : 'var(--ds-mat-metal-gate-fill)'}" stroke="var(--ds-paper-ink)" stroke-width="1.5"/>${outline}
    `)}</div>`);

  const cards = kpiGridHtml([
    { label: isEn ? 'Optical Distortion Mechanism' : '繞射失真物理成因', value: isEn ? 'Sub-wavelength Diffraction' : '次波長光學繞射退化', note: isEn ? c.distortionDescEn : c.distortionDescZh, tone: 'warn' },
    { label: isEn ? 'Reticle Compensation Strategy' : '光罩補償與解方', value: showOpc ? (isEn ? 'OPC Active' : 'OPC 補償生效') : (isEn ? 'Uncorrected' : '未補償對照'), note: isEn ? c.solutionEn : c.solutionZh, tone: showOpc ? 'ok' : 'warn' }
  ]);

  return `${controls}${svg}${cards}`;
}

// ---------------------------------------------------------------------------
// 4. Oxidation Kinetics (Deal-Grove)
// ---------------------------------------------------------------------------
function renderOxidationKinetics(isEn) {
  const s = SIM_STATE.oxidation_kinetics;
  const res = OXIDATION_KINETICS_DATA.calculateDealGroveThickness(s.tempC, s.timeMin, s.ambientId, s.orientation, 2.0);
  const solver = OXIDATION_KINETICS_DATA.getOxidationTimeForTarget(s.targetNm, s.tempC, s.ambientId, s.orientation);
  const rates = OXIDATION_KINETICS_DATA.getRateConstants(s.tempC, s.ambientId, s.orientation);

  const controls = `
    <div class="labs-controls-grid">
      ${selectHtml('ambientId', isEn ? 'Oxidation Ambient' : '氧化環境氣氛', OXIDATION_KINETICS_DATA.ambients.map(a => ({ value: a.id, label: isEn ? a.name.en : a.name.zh })), s.ambientId)}
      ${selectHtml('orientation', isEn ? 'Wafer Orientation' : '晶圓晶面方向', [{ value: '(100)', label: '(100)' }, { value: '(111)', label: '(111)' }], s.orientation)}
      ${sliderHtml('tempC', isEn ? 'Furnace Temperature' : '爐管溫度', 800, 1200, 10, s.tempC, '°C')}
      ${sliderHtml('timeMin', isEn ? 'Oxidation Duration' : '氧化時間', 5, 240, 5, s.timeMin, isEn ? 'min' : '分鐘')}
      ${sliderHtml('targetNm', isEn ? 'Target Thickness Solver' : '目標膜厚反推', 5, 300, 5, s.targetNm, 'nm')}
    </div>
  `;

  const kpis = kpiGridHtml([
    { label: isEn ? 'Grown Oxide Thickness' : '生成氧化層厚度', value: `${res.thicknessNm} nm`, note: mapEnum(ENUMS.oxidationRegime, res.regime, isEn), tone: 'accent' },
    { label: isEn ? `Time for ${s.targetNm} nm` : `達到 ${s.targetNm} nm 所需時間`, value: `${solver.requiredTimeMin} ${isEn ? 'min' : '分鐘'}`, note: `B = ${rates.B_um2_hr.toFixed(4)} µm²/hr` },
    { label: isEn ? 'Linear Rate (B/A)' : '線性反應常數 (B/A)', value: `${rates.BA_um_hr.toFixed(3)} µm/hr`, note: `${isEn ? 'Crystal Plane' : '晶面'}: ${s.orientation}` }
  ]);

  const maxT = 240;
  const maxThick = Math.max(50, OXIDATION_KINETICS_DATA.calculateDealGroveThickness(s.tempC, maxT, s.ambientId, s.orientation, 2.0).thicknessNm);

  const svg = chartBox(isEn ? 'Deal-Grove oxidation curve' : 'Deal-Grove 熱氧化生長曲線', isEn ? 'Deal-Grove Oxide Thickness vs. Time' : 'Deal-Grove 氧化層厚度對時間生長曲線', w => {
    const wide = w > 300, x0 = wide ? 224 : 60, x1 = w - 14;
    const grown = t => OXIDATION_KINETICS_DATA.calculateDealGroveThickness(s.tempC, t, s.ambientId, s.orientation, 2.0).thicknessNm;
    const at = (t, nm) => [(x0 + (t / maxT) * (x1 - x0)).toFixed(1), (185 - (nm / maxThick) * 140).toFixed(1)];
    // 一開始長得最快，前 30 分鐘每分鐘取一點
    const pts = [];
    for (let t = 0; t <= maxT; t += t < 30 ? 1 : 5) pts.push(at(t, grown(t)).join(','));
    const [curX, curY] = at(s.timeMin, res.thicknessNm);
    // 目標膜厚：從縱軸讀到曲線，再往下讀出所需時間；超出圖的範圍就不畫
    const [aimX, aimY] = at(solver.requiredTimeMin, s.targetNm);
    const aim = s.targetNm <= maxThick && solver.requiredTimeMin <= maxT ? `<path d="M${x0} ${aimY}H${aimX}V185" fill="none" stroke="var(--ds-wafer)" stroke-width="1.6" stroke-dasharray="5 4"/><circle cx="${aimX}" cy="${aimY}" r="5" fill="var(--ds-paper)" stroke="var(--ds-wafer)" stroke-width="2.2"/>` : '';
    // 左邊的剖面隨膜厚長高：氧化層的 0.44 在原本的矽表面（虛線）以下，其餘往上長；氧化劑要穿過氧化層才到得了介面
    const oxPx = Math.max(1.5, (res.thicknessNm / maxThick) * 118), surf = 124, oxTop = surf - oxPx * 0.56, oxBot = surf + oxPx * 0.44;
    const section = `
    <rect x="16" y="${oxBot.toFixed(1)}" width="120" height="${(204 - oxBot).toFixed(1)}" fill="var(--ds-mat-si-fill)" stroke="var(--ds-mat-si-line)" stroke-width="1.5"/>
    <rect x="16" y="${oxTop.toFixed(1)}" width="120" height="${oxPx.toFixed(1)}" fill="var(--ds-mat-oxide-fill)" stroke="var(--ds-mat-oxide-line)" stroke-width="1.5"/>
    <path d="M8 ${surf}H144" stroke="var(--ds-paper-ink)" stroke-width="1.3" stroke-dasharray="5 3"/>
    ${[40, 76, 112].map(x => arrowLine(x, 40, x, oxBot - 1, 'var(--ds-mat-oxide-line)', 2)).join('')}
    <text x="76" y="196" text-anchor="middle" font-size="12" font-weight="700" fill="var(--ds-paper-ink)">Si</text><text x="150" y="${((oxTop + surf) / 2 + 1).toFixed(1)}" font-size="12" font-weight="700" fill="var(--ds-paper-ink)">SiO₂</text>`;
    // 手機：剖面放在曲線上方
    return `${wide ? section : `<g transform="translate(66 0)">${section}</g><g transform="translate(0 184)">`}${axes(x0, x1)}
    ${aim}
    <polyline points="${pts.join(' ')}" fill="none" stroke="var(--ds-silicon)" stroke-width="2.5"/>
    <circle cx="${curX}" cy="${curY}" r="6" fill="var(--ds-accent)" stroke="var(--ds-paper-ink)" stroke-width="1.5"/>
    <text x="${(x0 + x1) / 2}" y="212" text-anchor="middle" font-size="12" fill="var(--ds-paper-slate)">${isEn ? 'Time (0 – 240 min)' : '氧化時間（0 – 240 分鐘）'}</text>
    <text x="${x0 - 6}" y="52" text-anchor="end" font-size="12" fill="var(--ds-paper-slate)">${Math.round(maxThick)} nm</text>${wide ? '' : '</g>'}`;
  }, { narrowH: 374 });

  return `${controls}${kpis}${svg}`;
}

// ---------------------------------------------------------------------------
// 5. Film Stress & Delamination
// ---------------------------------------------------------------------------
function renderFilmStress(isEn) {
  const s = SIM_STATE.film_stress;
  const stress = FILM_STRESS_DATA.calculateCompositeStress(s.filmId, s.thicknessNm, s.tDepC, s.tMeasureC);
  const risk = FILM_STRESS_DATA.evaluateDelaminationRisk(s.filmId, s.thicknessNm, s.tDepC, s.tMeasureC);

  const controls = `
    <div class="labs-controls-grid">
      ${selectHtml('filmId', isEn ? 'Deposited Film' : '沉積薄膜材料', FILM_STRESS_DATA.films.map(f => ({ value: f.id, label: isEn ? f.name.en : f.name.zh })), s.filmId)}
      ${sliderHtml('thicknessNm', isEn ? 'Film Thickness' : '薄膜厚度', 20, 1000, 10, s.thicknessNm, 'nm')}
      ${sliderHtml('tDepC', isEn ? 'Deposition Temp' : '沉積製程溫度', 200, 650, 10, s.tDepC, '°C')}
      ${sliderHtml('tMeasureC', isEn ? 'Ambient Temp' : '量測環境溫度', 20, 100, 5, s.tMeasureC, '°C')}
    </div>
  `;

  const kpis = kpiGridHtml([
    { label: isEn ? 'Total Composite Stress' : '總合薄膜應力', value: `${stress.totalStressMpa} MPa`, note: mapEnum(ENUMS.filmStressType, stress.stressType, isEn), tone: 'accent' },
    { label: isEn ? 'Intrinsic / Thermal Split' : '本質應力 ／ 熱失配應力', value: `${stress.intrinsicStressMpa} / ${stress.thermalStressMpa} MPa`, note: `G = ${risk.energyReleaseRateG} J/m² (Gc = ${risk.gcCritical})` },
    { label: isEn ? 'Adhesion Safety Factor' : '界面抗剝落安全係數', value: `${risk.safetyFactor}×`, note: mapEnum(ENUMS.filmRisk, risk.riskLevel, isEn), tone: risk.riskLevel === 'critical' || risk.riskLevel === 'high' ? 'err' : 'ok' }
  ]);

  // 彎多少看應力 × 膜厚（Stoney）；用平方根壓縮，薄膜的小彎曲也看得見。1.3e6 MPa·nm 約是滑桿能調出的最大值
  const bowPx = Math.sign(stress.totalStressMpa) * 52 * Math.sqrt(Math.min(1, Math.abs(stress.totalStressMpa * s.thicknessNm) / 1.3e6));
  const filmPx = 3 + (9 * (s.thicknessNm - 20)) / 980;
  // low-k 用比 SiO2 更淡的底，和製程堆疊圖相同
  const filmMat = {
    teos_oxide: ['var(--ds-mat-oxide-fill)', 'var(--ds-mat-oxide-line)'],
    si3n4_sin: ['var(--ds-mat-nitride-fill)', 'var(--ds-mat-nitride-line)'],
    ti_tin_barrier: ['var(--ds-mat-metal-gate-fill)', 'var(--ds-mat-metal-gate-line)'],
    cu_seed_metal: ['var(--ds-mat-cu-fill)', 'var(--ds-mat-cu-line)'],
    low_k_dielectric: ['var(--ds-paper-surface)', 'var(--ds-mat-oxide-line)']
  }[s.filmId] || ['var(--ds-mat-oxide-fill)', 'var(--ds-mat-oxide-line)'];
  const paint = ([fill, line]) => `fill="${fill}" stroke="${line}" stroke-width="1.5" stroke-linejoin="round"`;
  const siMat = ['var(--ds-mat-si-fill)', 'var(--ds-mat-si-line)'];
  // 晶圓兩端固定在 y 112，中央往下（張應力）或往上（壓應力）；膜貼在晶圓上表面
  const faceY = x => 112 + (bowPx / 2) * (1 - ((x - 140) / 118) ** 2);
  const band = (up, down, mat) => {
    const xs = Array.from({ length: 25 }, (_, i) => 22 + (236 * i) / 24);
    const edge = (list, off) => list.map(x => `${x.toFixed(1)},${(faceY(x) + off).toFixed(1)}`).join(' ');
    return `<polygon points="${edge(xs, up)} ${edge([...xs].reverse(), down)}" ${paint(mat)}/>`;
  };
  // 張應力：膜往中間收；壓應力：膜往外撐
  const pull = stress.totalStressMpa >= 0;
  const force = [-1, 1].map(k => {
    const [far, near] = [140 + k * 110, 140 + k * 66], off = -filmPx - 9;
    const [a, b] = pull ? [far, near] : [near, far];
    return arrowLine(a, faceY(a) + off, b, faceY(b) + off, 'var(--ds-mat-cu-line)', 2.6, 11);
  }).join('');
  const rawRatio = risk.energyReleaseRateG / Math.max(0.1, risk.gcCritical);
  const gRatio = Math.min(1, rawRatio);

  // 右格上方：膜的自由邊。能量不夠時平貼；接近臨界值邊緣開始離開；到 1 整片翹起，裂口敞開
  const peeled = gRatio >= 1, liftL = peeled ? 104 : Math.max(0, gRatio - 0.4) * 60, liftH = peeled ? 34 : Math.max(0, gRatio - 0.4) * 9;
  const tipX = 500 - liftL, siTop = 92;
  const flap = off => `${tipX.toFixed(1)} ${siTop + off}Q${(tipX + liftL * 0.55).toFixed(1)} ${siTop + off} ${(500 - liftH * 0.2).toFixed(1)} ${(siTop + off - liftH).toFixed(1)}`;
  const edgeArt = `<rect x="330" y="${siTop}" width="180" height="22" ${paint(siMat)}/>
    <path d="M330 ${siTop}V${(siTop - filmPx).toFixed(1)}L${flap(-filmPx)}L${(500 - liftH * 0.2).toFixed(1)} ${(siTop - liftH).toFixed(1)}Q${(tipX + liftL * 0.55).toFixed(1)} ${siTop} ${tipX.toFixed(1)} ${siTop}Z" ${paint(filmMat)}/>
    ${liftL > 0 ? `<path d="M${flap(0)}M${tipX.toFixed(1)} ${siTop}H500" fill="none" stroke="var(--ds-status-err)" stroke-width="${peeled ? 2.6 : 2}"/>` : ''}`;

  const svg = panelPair(isEn ? 'Wafer stress curvature and Griffith delamination check' : '薄膜應力彎曲與脫層安全指標', `
    <text x="140" y="26" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">${isEn ? 'Wafer Curvature Schematic' : '晶圓應力翹曲示意'}</text>
    ${band(0, 20, siMat)}${band(-filmPx, 0, filmMat)}${force}
    <text x="140" y="196" text-anchor="middle" font-size="13" font-weight="600" fill="var(--ds-paper-slate)">${esc(mapEnum(ENUMS.filmStressType, stress.stressType, isEn))}</text>
  `, `
    <text x="420" y="26" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">${isEn ? 'Griffith G / Gc Ratio' : '能量釋放率比值 G / Gc'}</text>
    ${edgeArt}
    <rect x="330" y="128" width="180" height="24" fill="var(--ds-surface-2)" stroke="var(--ds-line)" stroke-width="1.5" rx="4"/>
    <rect x="332" y="130" width="${Math.max(4, Math.round(176 * gRatio))}" height="20" fill="${gRatio >= 1 ? 'var(--ds-status-err)' : 'var(--ds-wafer)'}" rx="3"/>
    <text x="420" y="173" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">${(gRatio * 100).toFixed(0)}% ${isEn ? 'of Critical Gc' : '臨界剝落能量'}</text>
    <text x="420" y="196" text-anchor="middle" font-size="12" fill="var(--ds-paper-slate)">${esc(mapEnum(ENUMS.filmRisk, risk.riskLevel, isEn))}</text>
  `);

  return `${controls}${kpis}${svg}`;
}

// ---------------------------------------------------------------------------
// 6. Plasma Sheath & HARC Etch
// ---------------------------------------------------------------------------
function renderPlasmaSheath(isEn) {
  const s = SIM_STATE.plasma_sheath;
  const neCm3 = Math.pow(10, s.neLog);
  const sheath = PLASMA_SHEATH_DATA.calculateSheathProperties(s.teEv, neCm3, s.biasV, s.gasId);
  const iedf = PLASMA_SHEATH_DATA.generateIedfSpectrum(s.biasV, s.freqMHz, s.gasId);
  const harc = PLASMA_SHEATH_DATA.simulateHarcProfile(s.aspectRatio, s.biasV, s.ionTilt);

  const controls = `
    <div class="labs-controls-grid">
      ${selectHtml('gasId', isEn ? 'Etch Gas Species' : '蝕刻製程氣體', PLASMA_SHEATH_DATA.gases.map(g => ({ value: g.id, label: isEn ? g.name.en : g.name.zh })), s.gasId)}
      ${sliderHtml('teEv', isEn ? 'Electron Temp (Te)' : '電子溫度 (Te)', 1.5, 6.0, 0.1, s.teEv, 'eV')}
      ${sliderHtml('neLog', isEn ? 'Log10 Plasma Density' : '電漿密度對數 log10(ne)', 10.0, 12.0, 0.1, s.neLog, 'cm⁻³')}
      ${sliderHtml('biasV', isEn ? 'RF Bias Voltage' : 'RF 偏壓電壓', 100, 1500, 50, s.biasV, 'V')}
      ${selectHtml('freqMHz', isEn ? 'Bias Frequency' : '偏壓頻率', [0.4, 2.0, 13.56].map(f => ({ value: f, label: `${f} MHz` })), s.freqMHz)}
      ${sliderHtml('aspectRatio', isEn ? 'Aspect Ratio (HARC)' : '蝕刻深寬比 (AR)', 10, 60, 2, s.aspectRatio, ':1')}
      ${sliderHtml('ionTilt', isEn ? 'Ion Angular Tilt' : '離子入射散角', 0.5, 3.0, 0.1, s.ionTilt, '°')}
    </div>
  `;

  const kpis = kpiGridHtml([
    { label: isEn ? 'Bohm Velocity / Sheath' : '玻姆速度 ／ 鞘層厚度', value: `${sheath.bohmVelocityMS} m/s · ${sheath.sheathThicknessMm} mm`, note: `λD = ${sheath.debyeLengthUm} µm` },
    { label: isEn ? 'IEDF Bimodal Peaks' : 'IEDF 雙峰能量分裂', value: `${iedf.energyPeaks[0]}–${iedf.energyPeaks[1]} eV`, note: `ΔE = ${iedf.deltaE} eV (${isEn ? 'Mean' : '均值'} ${iedf.meanEnergyEv} eV)`, tone: 'accent' },
    { label: isEn ? 'HARC Bow / Bottom CD' : '深孔側壁弓形 ／ 底部 CD', value: `${harc.bowCdNm} / ${harc.bottomCdNm} nm`, note: `${isEn ? 'ARDE Etch Ratio' : 'ARDE 蝕刻速率比'}: ${harc.ardeEtchRateRatio}`, tone: harc.bowCdNm > 72 ? 'warn' : 'ok' }
  ]);

  const maxE = Math.max(1600, iedf.energyPeaks[1] * 1.15);
  const p1x = 30 + (iedf.energyPeaks[0] / maxE) * 230;
  const p2x = 30 + (iedf.energyPeaks[1] / maxE) * 230;
  // 孔口 60 nm（資料檔的名目值）、弓寬、底寬用同一個奈米比例；深度隨深寬比加深但沒有按比例，兩側邊上畫斷開記號。最寬處在深度的上三分之一
  const cx = 420, top = 62, bot = 112 + ((s.aspectRatio - 10) / 50) * 74, deep = bot - top, bowY = top + deep / 3;
  const half = nm => nm * 0.8 / 2;
  const [tw, bw, mw] = [half(60), half(harc.bowCdNm), half(harc.bottomCdNm)];
  // 半邊側壁的兩段曲線（孔口到最寬處、最寬處到孔底），控制點隨深度縮放，淺孔才不會打結
  const wall = [[[tw, top], [tw, top + 0.03 * deep], [bw, bowY - 0.24 * deep], [bw, bowY]], [[bw, bowY], [bw, bowY + 0.26 * deep], [mw, bowY + 0.34 * deep], [mw, bot]]];
  const onWall = (seg, t) => [0, 1].map(k => seg.reduce((sum, pt, i) => sum + pt[k] * [1, 3, 3, 1][i] * t ** i * (1 - t) ** (3 - i), 0));
  const pt = (k, [dx, y]) => `${(cx + k * dx).toFixed(1)},${y.toFixed(1)}`;
  const hole = `M${pt(-1, [tw, 50])}V${top}${wall.map(([, b, c, d]) => `C${pt(-1, b)} ${pt(-1, c)} ${pt(-1, d)}`).join('')}L${pt(1, [mw, bot])}${[...wall].reverse().map(([a, b, c]) => `C${pt(1, c)} ${pt(1, b)} ${pt(1, a)}`).join('')}V50`;
  // 斷開記號畫在氧化層兩側的邊上
  const cutY = top + deep * 0.6;
  const breaks = [-1, 1].map(k => `<path d="M${pt(k, [92, cutY + 6])}L${pt(k, [108, cutY])}L${pt(k, [108, cutY - 7])}L${pt(k, [92, cutY - 1])}Z" fill="var(--ds-paper)"/><path d="M${pt(k, [92, cutY + 6])}L${pt(k, [108, cutY])}M${pt(k, [92, cutY - 1])}L${pt(k, [108, cutY - 7])}" stroke="var(--ds-paper-ink)" stroke-width="1.4"/>`).join('');
  // 散角愈大，斜著進來的離子愈早撞上側壁；接近垂直的才到得了孔底
  const hitY = top + deep * (0.78 - 0.2 * (s.ionTilt - 0.5));
  const hitX = wall.flatMap(seg => Array.from({ length: 41 }, (_, i) => onWall(seg, i / 40))).reduce((best, q) => Math.abs(q[1] - hitY) < Math.abs(best[1] - hitY) ? q : best)[0];
  // 斜的那一條要先穿過遮罩開口，不能從光阻裡面穿過去
  const slantX = Math.min(-3, tw - 5 - ((hitX - tw + 5) / Math.max(1, hitY - top)) * (top - 32));
  const ion = (x1, y1, x2, y2) => arrowLine(x1, y1, x2, y2, 'var(--ds-mat-highk-line)');

  const svg = panelPair(isEn ? 'IEDF spectrum and HARC trench profile' : 'IEDF 能譜與深孔蝕刻輪廓', `
    <text x="145" y="25" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">${isEn ? 'Bimodal IEDF Energy Spectrum' : '離子能量雙峰分佈 (IEDF)'}</text>
    <line x1="30" y1="185" x2="260" y2="185" stroke="var(--ds-paper-border)" stroke-width="1.5"/>
    <path d="M 30,185 L ${Math.max(30, p1x - 16).toFixed(1)},185 L ${p1x.toFixed(1)},64 L ${((p1x + p2x) / 2).toFixed(1)},162 L ${p2x.toFixed(1)},64 L ${Math.min(260, p2x + 16).toFixed(1)},185 L 260,185" fill="var(--ds-surface-tint)" stroke="var(--ds-silicon)" stroke-width="2.2"/>
    <text x="145" y="210" text-anchor="middle" font-size="12" fill="var(--ds-paper-slate)">ΔE = ${iedf.deltaE} eV</text>
  `, `
    <text x="420" y="25" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">${isEn ? `HARC Profile (AR ${s.aspectRatio}:1)` : `深孔輪廓（深寬比 ${s.aspectRatio}:1）`}</text>
    <rect x="320" y="${top}" width="200" height="132" fill="var(--ds-mat-oxide-fill)" stroke="var(--ds-mat-oxide-line)" stroke-width="1.5"/>
    <path d="M320 50H${cx - tw}V${top}H320ZM${cx + tw} 50H520V${top}H${cx + tw}Z" fill="var(--ds-mat-resist-fill)" stroke="var(--ds-mat-resist-line)" stroke-width="1.5"/>
    <path d="${hole}" fill="var(--ds-paper)" stroke="var(--ds-paper-ink)" stroke-width="1.5"/>${breaks}
    ${dimLine(cx - bw, bowY, cx + bw, bowY)}${dimLine(cx - mw, bot - 7, cx + mw, bot - 7)}
    ${ion(cx + slantX - 6, 32, cx - mw / 3, bot - 12)}${ion(cx + slantX, 32, cx + hitX - 1, hitY)}${ion(cx - 62, 32, cx - 62, 49)}
    <text x="420" y="212" text-anchor="middle" font-size="12" fill="var(--ds-paper-slate)">${isEn ? `Bow ${harc.bowCdNm} / Bot ${harc.bottomCdNm} nm` : `弓寬 ${harc.bowCdNm} / 底寬 ${harc.bottomCdNm} nm`}</text>
  `);

  return `${controls}${kpis}${svg}`;
}

// ---------------------------------------------------------------------------
// 7. Implant Profile & RTA Anneal
// ---------------------------------------------------------------------------
function renderImplantProfile(isEn) {
  const s = SIM_STATE.implant_profile;
  const dose = Math.pow(10, s.doseLog);
  const range = IMPLANT_PROFILE_DATA.calculateRangeParameters(s.dopantId, s.energyKeV);
  const rta = IMPLANT_PROFILE_DATA.simulateRtaAnnealDiffusion(s.dopantId, s.energyKeV, dose, s.rtaTempC, s.rtaTimeSec, s.hasPai);
  const xj = rta.junctionDepthXjNm; // 鍺與矽同族，不形成接面時為 null
  const maxDepth = Math.max(250, Math.ceil(Math.max(range.rpNm + 4 * range.deltaRpNm, (xj || 0) * 1.1) / 50) * 50);
  const peak = IMPLANT_PROFILE_DATA.calculatePeakConcentration(dose, range.deltaRpNm);
  const controls = `
    <div class="labs-controls-grid">
      ${selectHtml('dopantId', isEn ? 'Dopant Ion Species' : '離子佈植摻雜元素', IMPLANT_PROFILE_DATA.dopants.map(d => ({ value: d.id, label: isEn ? d.name.en : d.name.zh })), s.dopantId)}
      ${sliderHtml('energyKeV', isEn ? 'Beam Energy' : '離子束加速能量', 5, 180, 5, s.energyKeV, 'keV')}
      ${sliderHtml('doseLog', isEn ? 'Log10 Dose' : '劑量對數 log10(Dose)', 13.5, 15.5, 0.1, s.doseLog, 'ions/cm²')}
      ${sliderHtml('rtaTempC', isEn ? 'RTA Spike Temp' : 'RTA 尖峰退火溫度', 950, 1100, 10, s.rtaTempC, '°C')}
      ${sliderHtml('rtaTimeSec', isEn ? 'RTA Dwell Time' : 'RTA 高溫時間', 1, 10, 1, s.rtaTimeSec, isEn ? 's' : '秒')}
      <div class="labs-control-item">
        <div class="labs-control-head"><label>${isEn ? 'Pre-Amorphization (PAI)' : 'Ge 預非晶化處理 (PAI)'}</label></div>
        <div class="labs-toggle-group">
          <button type="button" class="labs-pill ${s.hasPai ? 'is-active' : ''}" data-sim-set="hasPai:true">${isEn ? 'PAI Enabled' : '已執行 PAI'}</button>
          <button type="button" class="labs-pill ${!s.hasPai ? 'is-active' : ''}" data-sim-set="hasPai:false">${isEn ? 'No PAI' : '未執行 PAI'}</button>
        </div>
      </div>
    </div>
  `;

  const kpis = kpiGridHtml([
    { label: isEn ? 'Projected Range (Rp ± ΔRp)' : '投影射程 (Rp ± ΔRp)', value: `${range.rpNm} ± ${range.deltaRpNm} nm`, note: `${isEn ? 'Peak' : '峰值濃度'}: 10^${peak.peakConcentrationLog10} cm⁻³`, tone: 'accent' },
    { label: isEn ? 'Post-RTA Junction (Xj)' : '退火後接面深度 (Xj)', value: xj === null ? (isEn ? 'No junction' : '不形成接面') : `${xj} nm`, note: xj === null ? (isEn ? 'Ge is isovalent with Si: it amorphizes, it does not dope' : '鍺與矽同族，只用來預非晶化，不提供載子') : `σ_post = ${rta.stragglePostAnnealNm} nm · ${isEn ? 'background' : '基底濃度'} 10^17 cm⁻³` },
    { label: isEn ? 'Channeling Control' : '通道效應抑制狀態', value: s.hasPai ? (isEn ? 'Suppressed' : '已抑制') : (isEn ? 'Tail Present' : '具拖尾效應'), note: s.hasPai ? (isEn ? 'PAI active' : '已先非晶化矽晶格') : (isEn ? 'Channeling tail active' : '沿晶軸產生深層拖尾'), tone: s.hasPai ? 'ok' : 'warn' }
  ]);

  const svg = chartBox(isEn ? 'Ion implantation depth profile' : '離子佈植深度濃度曲線', isEn ? 'Log10 Dopant Concentration vs. Silicon Depth' : '摻雜濃度對數隨矽深度分佈曲線', w => {
    const wide = w > 300, x0 = wide ? 92 : 78, x1 = wide ? 520 : 292;
    const depth = nm => x0 + (nm / maxDepth) * (x1 - x0);
    const level = log => 185 - Math.max(0, Math.min(1, (log - 14) / 8)) * 140;
    // 和 Xj 用同一個函式算；低於縱軸最小值（10^14）就停，不沿著橫軸走
    const curve = sigma => {
      const pts = [];
      for (let i = 0; i <= 240; i++) {
        const nm = (i / 240) * maxDepth, log = Math.log10(IMPLANT_PROFILE_DATA.concentrationAt(nm, range.rpNm, sigma, dose, s.hasPai));
        if (log >= 14) pts.push(`${depth(nm).toFixed(1)},${level(log).toFixed(1)}`);
      }
      return pts.join(' ');
    };
    const bgY = level(17), xjX = depth(xj || 0);
    // 退火後曲線降到基底濃度的地方就是接面，從交點往下讀深度
    const xjMark = xj === null ? '' : `
    <line x1="${xjX.toFixed(1)}" y1="${bgY}" x2="${xjX.toFixed(1)}" y2="190" stroke="var(--ds-accent)" stroke-width="2" stroke-dasharray="5 4"/>
    <circle cx="${xjX.toFixed(1)}" cy="${bgY}" r="5.5" fill="var(--ds-accent)" stroke="var(--ds-paper-ink)" stroke-width="1.5"/>
    <text x="${Math.max(x0 + 40, Math.min(x1 - 36, xjX)).toFixed(1)}" y="203" text-anchor="middle" font-size="12" font-weight="700" fill="var(--ds-amber-rule)">Xj=${xj}nm</text>`;
    const before = 'fill="none" stroke="var(--ds-paper-border)" stroke-width="1.8" stroke-dasharray="6 4"', after = 'fill="none" stroke="var(--ds-silicon)" stroke-width="2.5"';
    const key = [[isEn ? 'After implant' : '佈植後', before], ...(xj === null ? [] : [[isEn ? 'After RTA' : '退火後', after]])];
    const keyW = isEn ? 118 : 88, keyX = Math.max(x0 + 6, (x0 + x1 - key.length * keyW) / 2);
    return `${axes(x0, x1)}
    ${key.map(([name, line], i) => `<path d="M${keyX + i * keyW} 45h26" ${line}/><text x="${keyX + i * keyW + 32}" y="49" font-size="12" fill="var(--ds-paper-slate)">${name}</text>`).join('')}
    ${xj === null ? '' : `<path d="M${x0} ${bgY}H${x1}" stroke="var(--ds-paper-border)" stroke-width="1.2"/><text x="${x0 - 6}" y="${bgY + 4}" text-anchor="end" font-size="12" fill="var(--ds-paper-slate)">10^17 cm⁻³</text>`}
    <polyline points="${curve(range.deltaRpNm)}" ${before}/>
    ${xj === null ? '' : `<polyline points="${curve(rta.stragglePostAnnealNm)}" ${after}/>`}
    ${xjMark}
    <text x="${(x0 + x1) / 2}" y="220" text-anchor="middle" font-size="12" fill="var(--ds-paper-slate)">${isEn ? `Depth into Silicon (0 – ${maxDepth} nm)` : `矽晶圓深度（0 – ${maxDepth} nm）`}</text>`;
  });

  return `${controls}${kpis}${svg}`;
}

// ---------------------------------------------------------------------------
// 8. CMP Mechanics & Eddy Current EPD
// ---------------------------------------------------------------------------
function renderCmpMechanics(isEn) {
  const s = SIM_STATE.cmp_mechanics;
  const mrr = CMP_MECHANICS_DATA.calculateMrr(s.pressurePsi, s.velocityMps, s.slurryId);
  const topo = CMP_MECHANICS_DATA.evaluateDishingErosion(s.lineWidthUm, s.patternDensity, s.overpolishPct);
  const { film } = CMP_MECHANICS_DATA.slurryModels.find(m => m.id === s.slurryId) || CMP_MECHANICS_DATA.slurryModels[0];
  const epd = CMP_MECHANICS_DATA.simulateEddyCurrentTrace(film.initialNm, s.polishTimeSec, mrr.mrrNmMin);
  const oxide = film.id === 'oxide';
  const filmName = { cu: ['銅膜', 'copper'], barrier: ['阻擋層', 'barrier'], oxide: ['氧化層', 'oxide'] }[film.id][isEn ? 1 : 0];
  const eddyText = isEn ? 'Eddy Current EPD' : '渦電流終點訊號';
  const cleared = isEn ? `${filmName[0].toUpperCase()}${filmName.slice(1)} cleared (endpoint)` : `${filmName}已磨除（抵達終點）`;
  const remaining = isEn ? `Remaining ${filmName} ${epd.remainingCuNm} nm` : `殘餘${filmName} ${epd.remainingCuNm} nm`;

  const controls = `
    <div class="labs-controls-grid">
      ${selectHtml('slurryId', isEn ? 'Slurry Chemistry' : '研磨液化學配方', CMP_MECHANICS_DATA.slurryModels.map(m => ({ value: m.id, label: isEn ? m.name.en : m.name.zh })), s.slurryId)}
      ${sliderHtml('pressurePsi', isEn ? 'Downforce Pressure' : '下壓力 (P)', 1.0, 5.0, 0.2, s.pressurePsi, 'psi')}
      ${sliderHtml('velocityMps', isEn ? 'Platen Velocity' : '研磨盤相對線速 (V)', 0.5, 2.5, 0.1, s.velocityMps, 'm/s')}
      ${sliderHtml('lineWidthUm', oxide ? (isEn ? 'Trench Width' : '溝槽寬度') : (isEn ? 'Copper Line Width' : '銅導線寬度'), 0.2, 100, 1, s.lineWidthUm, 'µm')}
      ${sliderHtml('patternDensity', oxide ? (isEn ? 'Active Area Density' : '主動區密度') : (isEn ? 'Metal Pattern Density' : '圖形金屬密度'), 0.1, 0.9, 0.05, s.patternDensity, '')}
      ${sliderHtml('overpolishPct', isEn ? 'Overpolish Ratio' : '過度研磨比例', 0, 50, 5, s.overpolishPct, '%')}
      ${sliderHtml('polishTimeSec', isEn ? 'Elapsed Polish Time' : '經過研磨時間', 0, 120, 3, s.polishTimeSec, isEn ? 's' : '秒')}
    </div>
  `;

  const kpis = kpiGridHtml([
    { label: isEn ? 'Removal Rate (MRR)' : '材料移除率 (MRR)', value: `${mrr.mrrNmMin} nm/min`, note: `${isEn ? 'Mech' : '機械'}: ${mrr.mechanicalComponent} / ${isEn ? 'Chem' : '化學'}: ${mrr.chemicalComponent}` },
    { label: oxide ? (isEn ? 'Trench Dishing / Nitride Erosion' : '溝槽碟化 ／ 氮化矽侵蝕') : (isEn ? 'Dishing / Erosion' : '銅碟化 ／ 介電侵蝕'), value: `${topo.dishingNm} / ${topo.erosionNm} nm`, note: `${isEn ? 'Step Height' : '總段差'}: ${topo.totalStepHeightNm} nm`, tone: topo.totalStepHeightNm > 80 ? 'warn' : 'ok' },
    film.eddy
      ? { label: eddyText, value: `${epd.eddySensorMv} mV`, note: epd.isCleared ? cleared : remaining, tone: epd.isCleared ? 'ok' : 'accent' }
      : { label: isEn ? 'Film Remaining' : '殘餘膜厚', value: `${epd.remainingCuNm} nm`, note: `${epd.isCleared ? cleared : remaining} · ${isEn ? 'optical or friction endpoint, not eddy current' : '終點看光學或摩擦訊號，不用渦電流'}`, tone: epd.isCleared ? 'ok' : 'accent' }
  ]);

  // 銅畫渦電流電壓；阻擋層與氧化層量不到，改畫殘餘膜厚
  const traceLevel = tr => film.eddy ? tr.eddySensorMv / 5000 : tr.remainingCuNm / film.initialNm;
  // 碟化與侵蝕用同一個比例，兩個箭頭才能互相比；滑桿最大值（238.5 nm）剛好畫得下
  const [dishPx, eroPx] = [topo.dishingNm * 0.2, topo.erosionNm * 0.2];
  const tracePts = [];
  // 磨穿的那一刻訊號直接掉到底，補上這個時間點，才不會被畫成斜坡
  const clearSec = (film.initialNm / mrr.mrrNmMin) * 60;
  const times = [...Array.from({ length: 21 }, (_, i) => i * 6), ...(clearSec < 120 ? [clearSec - 0.01, clearSec + 0.01] : [])].sort((a, b) => a - b);
  for (const t of times) {
    const tr = CMP_MECHANICS_DATA.simulateEddyCurrentTrace(film.initialNm, t, mrr.mrrNmMin);
    const x = 315 + (t / 120) * 215;
    const y = 185 - traceLevel(tr) * 135;
    tracePts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  const mat = (name, d) => `<path d="${d}" fill="var(--ds-mat-${name}-fill)" stroke="var(--ds-mat-${name}-line)" stroke-width="1.3"/>`;
  const dotX = 315 + (s.polishTimeSec / 120) * 215;
  const dotY = 185 - traceLevel(epd) * 135;

  // 左邊一條寬線（或寬溝槽）看碟化，右邊密集區看侵蝕：線和線間材料一起低於周圍；虛線是研磨前設計的平面
  const Y = 76, floor = 154, pitch = 17, n = 6, x0 = 144, x1 = x0 + n * pitch;
  const share = oxide ? 1 - s.patternDensity : s.patternDensity; // 右邊陣列裡填充材料（銅或溝槽氧化層）所占寬度
  const base = oxide ? 'si' : 'oxide', fillName = oxide ? 'oxide' : 'cu';
  // 膜還蓋著整片晶圓時表面是平的，碟化與侵蝕還沒發生：只用虛線標出磨穿後的樣子
  const open = epd.isCleared, eroY = Y + eroPx, drop = (open ? eroY : Y).toFixed(1);
  const slope = y => `H134C139 ${Y} 139 ${y} ${x0} ${y}H${x1}C${x1 + 5} ${y} ${x1 + 5} ${Y} ${x1 + 10} ${Y}H272`;
  const dish = 'M34 ' + `${Y}Q75 ${(Y + 2 * dishPx).toFixed(1)} 116 ${Y}`;
  // 寬溝槽從底材挖掉，碟化的凹陷才是空的
  const field = `V${Y}${slope(drop)}`;
  const fills = Array.from({ length: n }, (_, i) => [x0 + pitch * (i + 0.5 - share / 2), pitch * share]);
  const barrier = film.id === 'barrier', leftPx = open ? 0 : Math.max(2.5, (epd.remainingCuNm / film.initialNm) * (barrier ? 12 : 34));
  // 還沒磨完的膜：銅與氧化層是連續的一層；阻擋層只剩在線與線之間的介電層上，並貼著溝槽側壁
  const gaps = [[14, 34], [116, fills[0][0]], ...fills.slice(0, -1).map(([x, w], i) => [x + w, fills[i + 1][0]]), [fills[n - 1][0] + fills[n - 1][1], 272]];
  const cover = open ? '' : barrier
    ? gaps.map(([a, b]) => mat('metal-gate', `M${a.toFixed(1)} ${Y}V${(Y - leftPx).toFixed(1)}H${b.toFixed(1)}V${Y}Z`)).join('')
    : mat(fillName, `M14 ${Y}V${(Y - leftPx).toFixed(1)}H272V${Y}H${(fills[n - 1][0] + fills[n - 1][1]).toFixed(1)}V${floor}${fills.slice().reverse().map(([x, w], i, all) => `H${x.toFixed(1)}V${Y}${all[i + 1] ? `H${(all[i + 1][0] + all[i + 1][1]).toFixed(1)}V${floor}` : ''}`).join('')}H116V${floor}H34V${Y}Z`);
  const liner = barrier ? `<path d="M34 ${Y}V${floor}H116V${Y}${fills.map(([x, w]) => `M${x.toFixed(1)} ${drop}V${floor}h${w.toFixed(1)}V${drop}`).join('')}" fill="none" stroke="var(--ds-mat-metal-gate-line)" stroke-width="1.8"/>` : '';
  const expected = open ? '' : `<path d="${dish}M134 ${Y}${slope(eroY.toFixed(1)).slice(4)}" fill="none" stroke="var(--ds-paper-ink)" stroke-width="1.2" stroke-dasharray="2.5 2.5"/>`;
  const profile = `
    ${mat(base, `M14 ${Y}H34V${floor}H116${field}V180H14Z`)}${oxide ? mat('nitride', `M14 ${Y}H34V100H14ZM116 100${field}V100Z`) : ''}
    ${open || barrier ? fills.map(([x, w]) => mat(fillName, `M${x.toFixed(1)} ${drop}h${w.toFixed(1)}V${floor}h${(-w).toFixed(1)}Z`)).join('') + mat(fillName, `${open ? dish : `M34 ${Y}H116`}V${floor}H34Z`) : ''}
    ${cover}${liner}${expected}
    <path d="M14 ${Y}H272" stroke="var(--ds-paper-ink)" stroke-width="1.3" stroke-dasharray="5 4"/>
    ${dishPx > 5 ? dimLine(75, Y, 75, Y + dishPx) : ''}${eroPx > 5 ? dimLine(x1 + 16, Y, x1 + 16, eroY) + `<path d="M${x1} ${eroY.toFixed(1)}h20" stroke="var(--ds-paper-ink)" stroke-width="1"/>` : ''}`;

  const svg = panelPair(isEn ? 'CMP dishing profile and endpoint trace' : 'CMP 碟化剖面與終點波形', `
    <text x="140" y="25" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">${oxide ? (isEn ? 'STI Trench Dishing Profile' : 'STI 溝槽碟化剖面') : (isEn ? 'Dishing & Erosion Profile' : '銅線碟化與介電侵蝕剖面')}</text>
    ${profile}
    <text x="75" y="205" text-anchor="middle" font-size="12" fill="var(--ds-paper-slate)">${isEn ? `Dishing ${topo.dishingNm} nm` : `碟化深度 ${topo.dishingNm} nm`}</text>
    <text x="202" y="205" text-anchor="middle" font-size="12" fill="var(--ds-paper-slate)">${isEn ? 'Erosion' : '侵蝕'} ${topo.erosionNm} nm</text>
  `, `
    <text x="422" y="25" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">${film.eddy ? (isEn ? 'Eddy Current EPD Trace' : '渦電流終點偵測波形') : (isEn ? `Film Remaining (${film.initialNm} nm at start)` : `殘餘膜厚（起始 ${film.initialNm} nm）`)}</text>
    <line x1="315" y1="185" x2="530" y2="185" stroke="var(--ds-paper-border)" stroke-width="1.5"/>
    <line x1="315" y1="50" x2="315" y2="185" stroke="var(--ds-paper-border)" stroke-width="1.5"/>
    <polyline points="${tracePts.join(' ')}" fill="none" stroke="var(--ds-wafer)" stroke-width="2.5"/>
    <circle cx="${dotX.toFixed(1)}" cy="${dotY.toFixed(1)}" r="5.5" fill="var(--ds-accent)" stroke="var(--ds-paper-ink)" stroke-width="1.5"/>
    <text x="422" y="210" text-anchor="middle" font-size="12" fill="var(--ds-paper-slate)">${isEn ? 'Polish Time (0–120 s)' : '研磨時間（0–120 秒）'}</text>
  `);

  return `${controls}${kpis}${svg}`;
}

// ---------------------------------------------------------------------------
// 9. Contamination Monitor (AMC & TXRF)
// ---------------------------------------------------------------------------
function renderContaminationMonitor(isEn) {
  const s = SIM_STATE.contamination_monitor;
  const amcRisk = CONTAMINATION_MONITOR_DATA.evaluateAmcRisk(s.categoryId, s.concentrationPpb, s.exposureHours);
  const cat = CONTAMINATION_MONITOR_DATA.amcCategories.find(c => c.id === s.categoryId) || CONTAMINATION_MONITOR_DATA.amcCategories[0];

  const readingsAtoms = {};
  for (const spec of CONTAMINATION_MONITOR_DATA.metalsTxrfSpec) {
    readingsAtoms[spec.element] = (s.metals[spec.element] || 0) * 1e9;
  }
  const txrf = CONTAMINATION_MONITOR_DATA.evaluateTxrfSurfaceMetals(readingsAtoms);

  const controls = `
    <div class="labs-controls-grid">
      ${selectHtml('categoryId', isEn ? 'AMC Category (SEMI F21)' : '氣態微污染類別 (SEMI F21)', CONTAMINATION_MONITOR_DATA.amcCategories.map(c => ({ value: c.id, label: isEn ? c.name.en : c.name.zh })), s.categoryId)}
      ${sliderHtml('concentrationPpb', isEn ? 'Air Concentration' : '無塵室空氣濃度', 0.01, 6.0, 0.05, s.concentrationPpb, 'ppb')}
      ${sliderHtml('exposureHours', isEn ? 'Queue Exposure Time' : '暴露等待時間', 0.5, 12.0, 0.5, s.exposureHours, isEn ? 'hr' : '小時')}
      ${CONTAMINATION_MONITOR_DATA.metalsTxrfSpec.map(m => sliderHtml(`metal_${m.element}`, `${isEn ? m.name.en : m.name.zh} (×10⁹)`, 0.1, 6.0, 0.1, s.metals[m.element], 'at/cm²')).join('')}
    </div>
  `;

  const kpis = kpiGridHtml([
    { label: isEn ? 'AMC Risk Grade' : 'AMC 微污染風險等級', value: mapEnum(ENUMS.amcRisk, amcRisk.riskLevel, isEn), note: `${isEn ? 'Defect Prob.' : '缺陷機率'}: ${(amcRisk.defectProbability * 100).toFixed(1)}%`, tone: amcRisk.riskLevel === 'critical' ? 'err' : amcRisk.riskLevel === 'warning' ? 'warn' : 'ok' },
    { label: isEn ? 'TXRF Surface Metals' : 'TXRF 表面金屬檢驗', value: txrf.pass ? (isEn ? 'Pass' : '全數合格') : (isEn ? 'Fail' : '超標異常'), note: txrf.outOfSpecElements.length ? `${isEn ? 'Out of Spec' : '超標元素'}: ${txrf.outOfSpecElements.join(', ')}` : `${isEn ? 'Max Ratio' : '最高比值'}: ${txrf.worstRatio}×`, tone: txrf.pass ? 'ok' : 'err' },
    { label: isEn ? 'Containment & Mitigation' : '防堵與濾網處置建議', value: isEn ? cat.name.en : cat.name.zh, note: isEn ? amcRisk.recommendedAction.en : amcRisk.recommendedAction.zh }
  ]);

  const svg = chartBox(isEn ? 'TXRF surface metal concentration bar chart' : 'TXRF 表面金屬離子濃度條狀圖', isEn ? 'TXRF Surface Metals vs. Spec Limits (×10⁹ atoms/cm²)' : 'TXRF 表面金屬離子濃度與規格上限對照（×10⁹ atoms/cm²）', w => {
    const specs = CONTAMINATION_MONITOR_DATA.metalsTxrfSpec;
    const x0 = w > 300 ? 45 : 14, x1 = w - x0 + 15, gap = (x1 - x0 - 12) / specs.length, bw = Math.min(38, gap * 0.56);
    return `<line x1="${x0}" y1="185" x2="${Math.min(x1, w - 8)}" y2="185" stroke="var(--ds-paper-border)" stroke-width="1.5"/>${specs.map((spec, idx) => {
      const valE9 = s.metals[spec.element];
      const limitE9 = spec.specThreshold / 1e9;
      const mid = x0 + gap * (idx + 0.5) + 2;
      const h = Math.min(130, (valE9 / 6.0) * 130);
      const limY = 185 - Math.min(130, (limitE9 / 6.0) * 130);
      const over = valE9 > limitE9;
      return `
      <rect x="${(mid - bw / 2).toFixed(1)}" y="${(185 - h).toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" fill="${over ? 'var(--ds-status-err)' : 'var(--ds-silicon)'}" rx="3"/>
      <line x1="${(mid - bw / 2 - 6).toFixed(1)}" y1="${limY.toFixed(1)}" x2="${(mid + bw / 2 + 6).toFixed(1)}" y2="${limY.toFixed(1)}" stroke="var(--ds-accent)" stroke-width="2" stroke-dasharray="4 3"/>
      <text x="${mid.toFixed(1)}" y="206" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">${esc(spec.element)}</text>`;
    }).join('')}`;
  });

  return `${controls}${kpis}${svg}`;
}

// ---------------------------------------------------------------------------
// 10. Process Stack Visualizer
// ---------------------------------------------------------------------------
/**
 * 同一個元件剖面，一步一步往上長；位置每一步都不動，這一步新加的部分用粗黑線描邊。
 * name(i) 是資料檔裡這一步第 i 層的名稱。手機把名稱列在剖面下方，直線指到對應的材料；
 * 寬畫面（side）把名稱放在右側同一個高度，從那一層最右邊看得見的地方拉水平線，不必穿過整個元件。
 */
function stackSection(archId, stepNum, name, isEn, side = false) {
  const at = n => stepNum >= n;
  const m = (key, d, isNew = false, o = '') => `<path d="${d}" fill="var(--ds-mat-${key}-fill)" stroke="${isNew ? 'var(--ds-paper-ink)' : `var(--ds-mat-${key}-line)`}" stroke-width="${isNew ? 2.4 : 1.2}" stroke-linejoin="round" ${o}/>`;
  const box = (key, x, y, w, h, isNew) => m(key, `M${x} ${y}h${w}v${h}h${-w}Z`, isNew);
  // [x, y, 名稱, 水平線的高度]；名稱由上往下排，間距至少 17
  const sideTags = list => {
    const rows = list.map(([x, y, i, at = y]) => ({ x, y, at, text: typeof i === 'number' ? name(i) : i })).sort((a, b) => a.at - b.at);
    rows.forEach((r, k) => { r.ty = Math.max(r.at, k ? rows[k - 1].ty + 17 : 0); });
    return rows.map(({ x, y, at, ty, text }) => `<path d="M${x} ${y}${at === y ? '' : `L${x + Math.abs(at - y)} ${at}`}H296L304 ${ty}" fill="none" stroke="var(--ds-paper-ink)" stroke-width="1.1"/><circle cx="${x}" cy="${y}" r="2.6" fill="var(--ds-paper-ink)" stroke="var(--ds-paper)" stroke-width="1"/><text x="308" y="${ty + 4}" font-size="11.5" font-weight="700" fill="var(--ds-paper-ink)">${text}</text>`).join('');
  };
  // 由左到右的名稱從最下面一列往上排，直線就不會穿過別的名稱
  const tags = (list, sideList) => side ? sideTags(sideList) : list.sort((a, b) => a[0] - b[0]).map(([x, y, i], k, all) => {
    const row = 206 + (all.length - 1 - k) * 17, text = typeof i === 'number' ? name(i) : i;
    return `<path d="M${x} ${y}V${row - 4}H${x + 5}" fill="none" stroke="var(--ds-paper-ink)" stroke-width="1.1"/><circle cx="${x}" cy="${y}" r="2.6" fill="var(--ds-paper-ink)" stroke="var(--ds-paper)" stroke-width="1"/><text x="${x + 8}" y="${row}" font-size="12" font-weight="700" fill="var(--ds-paper-ink)">${text}</text>`;
  }).join('');

  if (archId === 'finfet') {
    const fins = [84, 143, 202], wrap = fins.map(x => `V${150 - 8}H${x - 4}V92a4 4 0 0 1 4 -4h14a4 4 0 0 1 4 4V${150 - 8}`).join('');
    const body = m('si', `M10 184V150${fins.map(x => `H${x}V92H${x + 14}V150`).join('')}H290V184Z`, !at(2));
    return at(2)
      ? body + `<path d="M10 150V142${fins.map(x => `H${x}M${x + 14} 142`).join('')}" fill="none"/>` + [[10, 84], [98, 143], [157, 202], [216, 290]].map(([a, b]) => box('oxide', a, 142, b - a, 8)).join('')
        + m('metal-gate', 'M50 142V60H250V142Z', true) + m('highk', `M50 142${wrap}V142H250V138H${fins[2] + 22}V92a8 8 0 0 0 -8 -8h-14a8 8 0 0 0 -8 8V138H${fins[1] + 22}V92a8 8 0 0 0 -8 -8h-14a8 8 0 0 0 -8 8V138H${fins[0] + 22}V92a8 8 0 0 0 -8 -8h-14a8 8 0 0 0 -8 8V138H50Z`, false, 'fill-rule="evenodd"')
        + fins.map(x => m('si', `M${x} 142V92H${x + 14}V142`)).join('') + tags([[70, 100, 0], [150, 116, 1]], [[246, 76, 0], [212, 116, 1]])
      : body + tags([[91, 116, 0], [200, 168, 1]], [[212, 116, 0], [282, 168, 1]]);
  }

  if (archId === 'gaa_nanosheet') {
    // 左：沿通道方向；右：垂直通道方向切開。兩邊的三片高度相同。之後要拿掉的 SiGe 畫斜線（同第 12 章），留下的源汲極磊晶不畫
    const sheets = [80, 106, 132], base = box('si', 10, 158, 280, 26) + [[99, '沿通道', 'Along channel'], [244, '垂直通道', 'Across channel']].map(([x, zh, en]) => `<text x="${x}" y="48" text-anchor="middle" font-size="12" fill="var(--ds-paper-slate)">${isEn ? en : zh}</text>`).join('');
    const sige = (x, y, w) => box('epi', x, y, w, 13, true) + `<path d="${Array.from({ length: Math.floor((w - 6) / 10) }, (_, i) => `M${x + 3 + i * 10} ${y + 11}l8 -9`).join('')}" stroke="var(--ds-mat-epi-line)" stroke-width="1"/>`;
    if (!at(2)) return base + sheets.map(y => sige(24, y + 13, 150) + sige(216, y + 13, 56) + box('si', 24, y, 150, 13, true) + box('si', 216, y, 56, 13, true)).join('') + tags([[60, 112, 0], [110, 125.5, 1]], [[266, 112, 0], [266, 125.5, 1]]);
    const ends = [24, 148].map(x => box('epi', x, 74, 26, 84) + `<text x="${x + 13}" y="121" text-anchor="middle" font-size="12" font-weight="700" fill="var(--ds-paper-ink)">S/D</text>`).join('');
    // 內間隔層擋在閘極和源汲極之間；high-k 貼著間隔層與奈米片，金屬填在中間
    const spacers = [50, 140].map(x => box('nitride', x, 62, 8, 18) + sheets.map(y => box('nitride', x, y + 13, 8, 13)).join('')).join('');
    const gap = y => `<path d="M62 ${y + 17}h74v5h-74Z" fill="var(--ds-mat-metal-gate-fill)" stroke="var(--ds-paper-ink)" stroke-width="1.2"/>`;
    const metal = at(3) ? box('highk', 58, 62, 82, 96) + box('metal-gate', 62, 62, 74, 14, true) + sheets.map(gap).join('') + box('metal-gate', 202, 62, 84, 96, true) + box('highk', 202, 154, 84, 4) : '';
    const ring = at(3) ? sheets.map(y => `<rect x="212" y="${y - 4}" width="64" height="21" rx="6" fill="var(--ds-mat-highk-fill)" stroke="var(--ds-mat-highk-line)" stroke-width="1.2"/>`).join('') : '';
    const spacerTag = [54, 151.5, isEn ? 'Inner spacers' : '內間隔層'];
    return base + metal + ends + spacers + ring + sheets.map(y => box('si', 50, y, 98, 13, !at(3)) + `<rect x="216" y="${y}" width="56" height="13" rx="3" fill="var(--ds-mat-si-fill)" stroke="${at(3) ? 'var(--ds-mat-si-line)' : 'var(--ds-paper-ink)'}" stroke-width="${at(3) ? 1.2 : 2.4}"/>`).join('')
      + tags(at(3) ? [spacerTag, [72, 69, 0], [100, 138.5, 1]] : [spacerTag, [86, 138.5, 0]], [[144, 151.5, spacerTag[2], 194], ...(at(3) ? [[280, 69, 0], [266, 138.5, 1]] : [[266, 138.5, 0]])]);
  }

  // 平面電晶體：基底、隔離溝槽、井區、閘極、間隔層、源汲極磊晶、接觸、第一層銅
  const on = n => stepNum === n;
  let g = box('si', 10, 130, 280, 54, on(1));
  if (at(3)) g += `<path d="M62 130H238V166Q238 176 228 176H72Q62 176 62 166Z" fill="var(--ds-mat-doped-p-fill)" fill-opacity="0.55" stroke="${on(3) ? 'var(--ds-paper-ink)' : 'var(--ds-mat-doped-p-line)'}" stroke-width="${on(3) ? 2.4 : 1}"/>`;
  if (at(7)) g += box('oxide', 10, 60, 280, 70, on(7));
  if (at(2)) g += [34, 238].map(x => m('oxide', `M${x} 130H${x + 28}L${x + 25} 168H${x + 3}Z`, on(2))).join('');
  if (at(6)) g += m('epi', 'M62 124H112V130L120 141L112 154H64Z', on(6)) + m('epi', 'M238 124H188V130L180 141L188 154H236Z', on(6));
  if (at(4)) g += box('metal-gate', 124, 86, 52, 40, on(4)) + box('highk', 124, 126, 52, 4, on(4));
  if (at(5)) g += m('nitride', 'M124 88C115 94 111 112 111 130H124Z', on(5)) + m('nitride', 'M176 88C185 94 189 112 189 130H176Z', on(5));
  if (at(7)) g += [[83, 124], [143, 86], [203, 124]].map(([x, y]) => box('w', x, 60, 14, y - 60, on(7))).join('');
  // low-k 用比 SiO2 更淡的底，與下面的接觸介電層分開
  if (at(8)) g += `<rect x="10" y="30" width="280" height="30" fill="var(--ds-paper-surface)" stroke="var(--ds-mat-oxide-line)" stroke-width="1.2"/>` + [68, 128, 188].map(x => box('cu', x, 36, 44, 24, true)).join('');
  return g + tags([
    [[150, 164, 0]],
    [[48, 150, 1], [150, 146, 0]],
    [[48, 150, 1], [150, 150, 0]],
    [[134, 128, 1], [150, 106, 2], [184, 160, 0]],
    [[118, 116, 1], [150, 106, 2], [184, 160, 0]],
    [[78, 140, 1], [150, 106, 2], [184, 180, 0]],
    [[22, 96, 0], [90, 96, 1]],
    [[22, 96, 2], [74, 48, 0], [120, 48, 1]]
  ][stepNum - 1], [
    [[282, 158, 0]],
    [[256, 146, 1], [222, 172, 0]],
    [[256, 146, 1], [222, 172, 0]],
    [[172, 128, 1, 118], [170, 100, 2], [222, 172, 0]],
    [[184, 118, 1], [168, 96, 2], [222, 172, 0]],
    [[230, 128, 1, 120], [168, 96, 2], [282, 180, 0]],
    [[282, 76, 0], [212, 100, 1]],
    [[282, 96, 2], [226, 44, 0], [282, 56, 1, 62]]
  ][stepNum - 1]);
}

function renderProcessStack(isEn) {
  const s = SIM_STATE.process_stack;
  const arch = PROCESS_STACK_ARCHITECTURES[s.archId] || PROCESS_STACK_ARCHITECTURES.planar_mosfet;
  const maxIdx = arch.steps.length - 1;
  if (s.stepIdx > maxIdx) s.stepIdx = 0;
  const step = arch.steps[s.stepIdx];

  const archBtns = Object.entries(PROCESS_STACK_ARCHITECTURES).map(([id, a]) => `
    <button type="button" class="labs-pill ${s.archId === id ? 'is-active' : ''}" data-sim-set="archId:${id};stepIdx:0">${esc(isEn ? a.titleEn.split('(')[0].trim() : a.titleZh.split('(')[0].trim())}</button>
  `).join('');

  const stepPills = arch.steps.map((st, idx) => `
    <button type="button" class="labs-step-pill ${idx === s.stepIdx ? 'is-active' : ''}" data-sim-set="stepIdx:${idx}">${idx + 1}</button>
  `).join('');

  const controls = `
    <div class="labs-stack-toolbar">
      <div class="labs-toggle-group" role="group" aria-label="${isEn ? 'Transistor Architecture' : '電晶體世代架構'}">${archBtns}</div>
      <div class="labs-inline-actions">
        <button type="button" class="labs-btn" data-sim-action="stackPrev" ${s.stepIdx === 0 ? 'disabled' : ''}>${icon('arrow-left')}<span>${isEn ? 'Prev Step' : '上一步'}</span></button>
        <div class="labs-step-pills">${stepPills}</div>
        <button type="button" class="labs-btn" data-sim-action="stackNext" ${s.stepIdx >= maxIdx ? 'disabled' : ''}><span>${isEn ? 'Next Step' : '下一步'}</span>${icon('arrow-right')}</button>
      </div>
    </div>
  `;

  const name = i => esc(isEn ? step.layers[i].nameEn : step.layers[i].nameZh);
  const svg = figureBox(isEn ? step.nameEn : step.nameZh, `<svg class="labs-sim-svg is-wide" viewBox="0 22 496 184">${stackSection(s.archId, step.stepNum, name, isEn, true)}</svg><svg class="labs-sim-svg is-narrow is-section" viewBox="0 22 300 224">${stackSection(s.archId, step.stepNum, name, isEn)}</svg>`,
    esc(isEn ? `Step ${step.stepNum}/${arch.steps.length}: ${step.nameEn}` : `第 ${step.stepNum}/${arch.steps.length} 步：${step.nameZh}`));

  const info = kpiGridHtml([
    { label: isEn ? 'Module Operation' : '製程動作類型', value: mapEnum(ENUMS.stackAction, step.action, isEn), note: isEn ? arch.titleEn : arch.titleZh, tone: 'accent' },
    { label: isEn ? 'Physical Stack Description' : '微觀結構與物理解析', value: isEn ? step.nameEn : step.nameZh, note: isEn ? step.descriptionEn : step.descriptionZh }
  ]);

  return `${controls}${svg}${info}`;
}

// ---------------------------------------------------------------------------
// 11. 16 Wafer Defect Patterns
// ---------------------------------------------------------------------------
const DEFECT_MAP = { cx: 140, cy: 108, r: 84, die: 12, field: 36 }; // 一個曝光場 3 × 3 顆晶粒

/** 晶圓底圖：晶粒格與曝光場邊界，只畫在晶圓範圍內 */
function defectWaferBase() {
  const { cx, cy, r, die, field } = DEFECT_MAP;
  const lines = (step, from) => {
    let d = '';
    for (let a = from; a < r; a += step) for (const v of a ? [a, -a] : [0]) {
      const h = Math.sqrt((r - 2) ** 2 - v * v).toFixed(1);
      d += `M${cx + v} ${cy - h}v${2 * h}M${cx - h} ${cy + v}h${2 * h}`;
    }
    return d;
  };
  return `<path d="${waferPathWithNotch(cx, cy, r, 6, 8)}" fill="var(--ds-surface-2)" stroke="var(--ds-paper-border)" stroke-width="2" stroke-linejoin="round"/>
    <path d="${lines(die, die / 2)}" stroke="var(--ds-paper-line)" stroke-width="0.8" fill="none"/><path d="${lines(field, field / 2)}" stroke="var(--ds-paper-muted)" stroke-width="1" fill="none"/>`;
}

/** grow：縮圖用較大的點，縮小後仍看得見 */
function renderDefectSvgDots(id, grow = 1) {
  const { cx, cy, r: R, die, field } = DEFECT_MAP;
  const color = id === 'haze' ? 'var(--ds-accent)' : 'var(--ds-status-err)';
  const pts = [];
  const shapes = [];
  const polar = (r, th, size) => pts.push([cx + r * Math.cos(th), cy + r * Math.sin(th), size]);
  // 固定種子的亂數：每次畫出來都一樣
  let seed = 41;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  // 走過每一顆完整晶粒，(col, row) 以中央晶粒為 (0, 0)
  const eachDie = fn => {
    for (let row = -6; row <= 6; row++) for (let col = -6; col <= 6; col++) {
      if (Math.hypot((Math.abs(col) + 0.5) * die, (Math.abs(row) + 0.5) * die) < R - 3) fn(col, row, cx + col * die, cy + row * die);
    }
  };
  const dieMark = (x, y) => shapes.push(`<rect x="${x - die / 2 + 1}" y="${y - die / 2 + 1}" width="${die - 2}" height="${die - 2}" fill="${color}"/>`);

  if (id === 'ring') {
    for (let a = 0; a < 24; a++) polar(52, (a / 24) * Math.PI * 2);
  } else if (id === 'donut') {
    for (let a = 0; a < 28; a++) {
      const th = (a / 28) * Math.PI * 2;
      polar(40, th);
      polar(60, th + 0.1);
    }
  } else if (id === 'scratch') {
    for (let i = -10; i <= 10; i++) pts.push([cx + i * 5.2, cy - 18 + i * i * 0.35]);
  } else if (id === 'edge_ring') {
    // 晶圓邊緣內側一整圈均勻的帶
    for (let a = 0; a < 52; a++) polar(a % 2 ? 77 : 71, (a / 52) * Math.PI * 2, 2.8);
  } else if (id === 'edge_exclusion') {
    // 膜從邊緣脆裂：碎片在邊上，屑往內掉
    [0.15, 0.95, 1.9, 2.75, 3.6, 4.35, 5.3].forEach((th, k) => {
      const p = (r, d) => `${(cx + r * Math.cos(th + d)).toFixed(1)},${(cy + r * Math.sin(th + d)).toFixed(1)}`;
      const w = 0.1 + (k % 3) * 0.035;
      shapes.push(`<polygon points="${p(83, -w)} ${p(83, w)} ${p(74, w * 0.7)} ${p(70 - (k % 2) * 6, w * 0.1)} ${p(75, -w * 0.5)}" fill="${color}"/>`);
      for (let i = 0; i < 3; i++) polar(62 - i * 9 - (k % 2) * 4, th + (rnd() - 0.5) * 0.36, 2.2 - i * 0.4);
    });
  } else if (id === 'center') {
    for (let r = 0; r <= 24; r += 8) {
      for (let a = 0; a < Math.max(1, r); a++) polar(r, (a / Math.max(1, r)) * Math.PI * 2);
    }
  } else if (id === 'cluster') {
    // 不規則的一團，中間密、外圍散
    for (let i = 0; i < 40; i++) {
      const r = 26 * rnd() ** 1.4, th = rnd() * Math.PI * 2;
      pts.push([cx + 34 + r * Math.cos(th) * 1.2, cy - 26 + r * Math.sin(th) * 0.8, 1.6 + rnd() * 2]);
    }
  } else if (id === 'hotspot') {
    // 版圖上的弱點：很多晶粒都在同一個角落出一小點
    eachDie((col, row, x, y) => { if (rnd() < 0.62) pts.push([x + 3, y - 3, 1.9]); });
  } else if (id === 'repeat_die') {
    // 光罩上的缺陷：每個曝光場都是同一顆晶粒
    eachDie((col, row, x, y) => { if (((col - 1) % 3 + 3) % 3 === 0 && ((row + 1) % 3 + 3) % 3 === 0) dieMark(x, y); });
  } else if (id === 'grid_shot') {
    // 沿曝光場邊界排列
    for (const b of [-54, -18, 18, 54]) for (let a = -72; a <= 72; a += 9) {
      if (Math.hypot(a, b) < R - 5) pts.push([cx + a, cy + b, 2.3], [cx + b, cy + a, 2.3]);
    }
  } else if (id === 'radial') {
    for (let k = 0; k < 9; k++) for (let r = 10; r <= 76; r += 6) polar(r, (k / 9) * Math.PI * 2 + 0.2, 2.3);
  } else if (id === 'streak') {
    // 從一側流過來的幾條平行流痕
    for (let k = 0; k < 4; k++) for (let i = 0; i <= 24 - k * 2; i++) {
      const x = -76 + i * 5.4, y = -34 + k * 15 + 0.0045 * (x + 76) ** 2;
      if (Math.hypot(x, y) < R - 6) pts.push([cx + x, cy + y, 2.4]);
    }
  } else if (id === 'slip_line') {
    // 滑移從邊緣的三個支撐點開始往內長，只沿 <110>（缺口朝下時是水平與垂直），兩個方向在支撐點附近交叉成十字
    const edge = v => Math.sqrt((R - 1.5) ** 2 - v * v), lines = [];
    for (const k of [-1, 1]) {
      [[26, 34], [32, 46], [38, 40], [44, 28]].forEach(([y, len]) => lines.push(`M${cx + k * edge(y)} ${cy + y}h${-k * len}`));
      [[56, 30], [62, 46], [68, 36]].forEach(([x, len]) => lines.push(`M${cx + k * x} ${cy + edge(x)}v${-len}`));
    }
    [[-9, 30], [-3, 44], [3, 38], [9, 26]].forEach(([x, len]) => lines.push(`M${cx + x} ${cy - edge(x)}v${len}`));
    [-72, -66].forEach(y => lines.push(`M${cx - 24} ${cy + y}h48`));
    shapes.push(`<path d="${lines.join('').replace(/\d+\.\d+/g, v => Number(v).toFixed(1))}" fill="none" stroke="${color}" stroke-width="${1.8 * grow}"/>`);
  } else if (id === 'haze') {
    // 微霧是一層表面膜：幾片不規則的淡色霧斑，裡面布滿極細的結晶點
    const clouds = [[-24, -26, 40, 27], [30, 8, 34, 38], [-30, 38, 30, 22]];
    for (const [x, y, rx, ry] of clouds) {
      const rim = Array.from({ length: 14 }, (_, i) => { const th = (i / 14) * Math.PI * 2, k = 0.84 + 0.3 * rnd(); return [cx + x + rx * k * Math.cos(th), cy + y + ry * k * Math.sin(th)]; });
      const mid = i => { const [a, b] = [rim[i % 14], rim[(i + 1) % 14]]; return `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`; };
      shapes.push(`<path d="M${mid(13)}${rim.map(([a, b], i) => `Q${a.toFixed(1)} ${b.toFixed(1)} ${mid(i)}`).join('')}Z" fill="${color}" fill-opacity="0.24"/>`);
      for (let i = 0; i < 90; i++) { const r = 0.88 * Math.sqrt(rnd()), th = rnd() * Math.PI * 2; pts.push([cx + x + rx * r * Math.cos(th), cy + y + ry * r * Math.sin(th), 0.9]); }
    }
  } else if (id === 'checkerboard') {
    eachDie((col, row, x, y) => { if ((col + row) % 2 === 0) dieMark(x, y); });
  } else {
    for (let i = 1; i <= 26; i++) polar(Math.sqrt(i / 26) * (R - 10), i * 2.39996);
  }
  return shapes.join('') + pts.map(([x, y, size = 3.4]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(size * grow).toFixed(1)}" fill="${color}" fill-opacity="0.88"/>`).join('');
}

function fitSvgText(str, maxWeighted = 30) {
  const s = String(str ?? '').trim();
  let weight = 0;
  let out = '';
  for (const ch of s) {
    const w = /[^\x00-\x7f]/.test(ch) ? 1.75 : (/[A-ZMW@]/.test(ch) ? 1.15 : 0.95);
    if (weight + w > maxWeighted) return `${out.trimEnd()}…`;
    weight += w;
    out += ch;
  }
  return out;
}

// 手機三欄很窄，過長的英文字在詞素之間斷行並自動加連字號
const softBreak = name => esc(name).replace(/(Crystallo)(?=graphic)|(Checker)(?=board)/g, '$&&shy;');

function renderDefectPatterns(isEn) {
  const s = SIM_STATE.defect_patterns;
  const current = getDefectPattern(s.selectedId) || DEFECT_PATTERNS_DATA[0];
  const spcText = isEn ? current.spcRule : (ENUMS.spcRuleZh[current.spcRule] || current.spcRule);
  const fullName = isEn ? current.nameEn : current.nameZh;
  const fullCat = isEn ? current.categoryEn : current.categoryZh;
  const modules = isEn ? current.suspectModulesEn : current.suspectModulesZh;
  const shortSpc = isEn ? current.spcRule.split('(')[0].trim() : spcText.split('（')[0].trim();

  const tiles = `
    <div class="labs-pattern-grid" role="group" aria-label="${isEn ? '16 Defect Patterns' : '16 種晶圓缺陷圖譜'}">
      ${DEFECT_PATTERNS_DATA.map(p => `
        <button type="button" class="labs-pattern-tile ${p.id === current.id ? 'is-active' : ''}" data-sim-set="selectedId:${p.id}">
          <svg class="labs-pattern-thumb" viewBox="53 21 174 174" aria-hidden="true" focusable="false"><path d="${waferPathWithNotch(DEFECT_MAP.cx, DEFECT_MAP.cy, DEFECT_MAP.r, 9, 11)}" fill="var(--ds-surface-2)" stroke="var(--ds-paper-border)" stroke-width="3" stroke-linejoin="round"/>${renderDefectSvgDots(p.id, 1.5)}</svg>
          <span class="labs-pattern-name">${softBreak(isEn ? p.nameEn : p.nameZh)}</span>
          <span class="labs-pattern-cat">${esc(isEn ? p.categoryEn : p.categoryZh)}</span>
        </button>
      `).join('')}
    </div>
  `;

  const svg = panelPair(fullName, `
    ${defectWaferBase()}${renderDefectSvgDots(current.id)}
    <text x="140" y="216" text-anchor="middle" font-size="12" font-weight="600" fill="var(--ds-paper-slate)">${isEn ? '300mm Synthetic Wafer Map' : '300mm 晶圓缺陷空間分佈'}</text>
  `, `
    <text x="288" y="44" font-size="14" font-weight="700" fill="var(--ds-paper-ink)">${esc(fitSvgText(fullName, 34))}</text>
    <text x="288" y="72" font-size="13" font-weight="600" fill="var(--ds-silicon-ink)">${esc(fitSvgText(fullCat, 31))}</text>
    <text x="288" y="102" font-size="13" fill="var(--ds-paper-slate)">${esc(fitSvgText(shortSpc, 31))}</text>
    <text x="288" y="134" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">${isEn ? 'Suspect Tools:' : '優先排查機台：'}</text>
    <text x="288" y="158" font-size="12" fill="var(--ds-paper-slate)">${esc(fitSvgText(modules[0] || '', 42))}</text>
    <text x="288" y="180" font-size="12" fill="var(--ds-paper-slate)">${esc(fitSvgText(modules[1] || '', 42))}</text>
    <text x="288" y="202" font-size="12" fill="var(--ds-paper-slate)">${esc(fitSvgText(modules[2] || '', 42))}</text>
  `);

  const details = kpiGridHtml([
    { label: isEn ? 'Suspect Modules & SPC Rule' : '嫌疑製程機台與 SPC 判異規則', value: spcText, note: modules.join(' · ') },
    { label: isEn ? 'Physical Root Cause' : '物理失效根因', value: fullCat, note: isEn ? current.physicalRootCauseEn : current.physicalRootCauseZh, tone: 'warn' },
    { label: isEn ? 'Containment & OCAP Action' : '現場防堵與處置指引', value: fullName, note: isEn ? current.containmentEn : current.containmentZh, tone: 'ok' }
  ]);

  return `${tiles}${svg}${details}`;
}

// ---------------------------------------------------------------------------
// 12. Defect Pareto & Commonality
// ---------------------------------------------------------------------------
function renderDefectPareto(isEn) {
  const s = SIM_STATE.defect_pareto;
  const scaled = SAMPLE_DEFECT_CATEGORIES.map((item, idx) => ({
    ...item,
    count: Math.max(1, Math.round(item.count * (idx === 0 ? s.multiplier : 1)))
  }));
  const pareto = computeParetoAnalysis(scaled);
  const safeBad = Math.min(s.totalLots, Math.max(1, s.badLots));
  const safeTool = Math.min(s.totalLots, Math.max(1, s.toolProcessedLots));
  const safeToolBad = Math.min(safeBad, Math.min(safeTool, s.toolBadLots));
  const comm = calculateCommonalityPValue(s.totalLots, safeBad, safeTool, safeToolBad);

  const controls = `
    <div class="labs-controls-grid">
      ${sliderHtml('multiplier', isEn ? 'Top Defect Count Multiplier' : '第一大缺陷計數倍率', 0.3, 2.0, 0.1, s.multiplier, '×')}
      ${sliderHtml('totalLots', isEn ? 'Total Fab Lots (N)' : '總生產批次數 (N)', 40, 200, 5, s.totalLots, '')}
      ${sliderHtml('badLots', isEn ? 'Excursion Lots (K)' : '異常批次數 (K)', 2, 40, 1, safeBad, '')}
      ${sliderHtml('toolProcessedLots', isEn ? 'Suspect Tool Lots (n)' : '嫌疑機台經過批數 (n)', 5, 60, 1, safeTool, '')}
      ${sliderHtml('toolBadLots', isEn ? 'Tool & Excursion Overlap (k)' : '嫌疑機台異常重疊數 (k)', 1, 30, 1, safeToolBad, '')}
    </div>
  `;

  const kpis = kpiGridHtml([
    { label: isEn ? 'Total Defects / Vital Few' : '總缺陷數 ／ 關鍵少數項目', value: `${pareto.totalDefects} · ${pareto.vitalCount} ${isEn ? 'items' : '項'}`, note: `${isEn ? 'Top Driver' : '首要殺手'}: ${isEn ? pareto.rows[0].nameEn : pareto.rows[0].nameZh}` },
    { label: isEn ? 'Hypergeometric p-Value' : '超幾何共性檢定 p-Value', value: String(comm.pValue), note: `${isEn ? 'Odds Ratio' : '勝算比'}: ${comm.oddsRatio}`, tone: comm.isStatisticallySignificant ? 'err' : 'ok' },
    { label: isEn ? 'Commonality Verdict' : '機台共性判定結論', value: comm.isStatisticallySignificant ? (isEn ? 'Significant (p < 0.01)' : '顯著機台共性異常') : (isEn ? 'Not Significant' : '無顯著機台集中'), note: comm.isStatisticallySignificant ? (isEn ? 'Lock suspect chamber immediately' : '建議立即鎖定該嫌疑機台排查') : (isEn ? 'Check upstream process steps' : '建議往上游共用站點擴大追蹤'), tone: comm.isStatisticallySignificant ? 'err' : 'ok' }
  ]);

  const maxCount = Math.max(1, pareto.rows[0].count);
  const y80 = 185 - 0.8 * 132;

  const svg = chartBox(isEn ? 'Defect Pareto chart' : '缺陷柏拉圖複合圖', isEn ? 'Defect Pareto Combo Chart (Vital Few <= 80%)' : '缺陷柏拉圖與 80/20 關鍵累積曲線', w => {
    const x0 = w > 300 ? 42 : 8, x1 = w - (w > 300 ? 28 : 8), gap = (x1 - x0 - 10) / pareto.rows.length, bw = gap * 0.6;
    const linePts = [];
    const bars = pareto.rows.map((r, idx) => {
      const mid = x0 + 5 + gap * (idx + 0.5);
      const h = Math.max(6, (r.count / maxCount) * 132);
      linePts.push(`${mid.toFixed(1)},${(185 - (r.cumPct / 100) * 132).toFixed(1)}`);
      return `
      <rect x="${(mid - bw / 2).toFixed(1)}" y="${(185 - h).toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" fill="${r.isVitalFew ? 'var(--ds-silicon)' : 'var(--ds-line)'}" rx="2"/>
      <text x="${mid.toFixed(1)}" y="205" text-anchor="middle" font-size="12" fill="var(--ds-paper-ink)">#${r.rank}</text>`;
    }).join('');
    return `
    <line x1="${x0}" y1="185" x2="${x1}" y2="185" stroke="var(--ds-paper-border)" stroke-width="1.5"/>
    <line x1="${x0}" y1="${y80.toFixed(1)}" x2="${x1}" y2="${y80.toFixed(1)}" stroke="var(--ds-accent)" stroke-width="1.5" stroke-dasharray="5 4"/>
    ${bars}
    <polyline points="${linePts.join(' ')}" fill="none" stroke="var(--ds-accent)" stroke-width="2.5"/>
    <text x="${x1 - 4}" y="${(y80 + 16).toFixed(1)}" text-anchor="end" font-size="12" font-weight="700" fill="var(--ds-amber-rule)">80%</text>`;
  }, { after: `<ul class="labs-pareto-names">${pareto.rows.map(r => `<li${r.isVitalFew ? ' class="is-vital"' : ''}><b>#${r.rank}</b> ${esc(isEn ? r.nameEn : r.nameZh)}</li>`).join('')}</ul>` });

  // 批次圖：每個方塊是一批，先分成走過嫌疑機台的 n 批與其餘 N − n 批，異常批填暖色。異常集中在哪一邊，p-Value 就由此而來。
  // 滑桿可以調出不可能的組合（其餘批數比剩下的異常批還少），畫的時候以實際方塊數為限
  const restLots = s.totalLots - safeTool, restBad = safeBad - safeToolBad;
  const warm = 'var(--ds-mat-cu-line)';
  const lotGroup = (x, y, cols, cell, total, bad) => Array.from({ length: total }, (_, i) => `<rect x="${(x + (i % cols) * cell).toFixed(1)}" y="${(y + Math.floor(i / cols) * cell).toFixed(1)}" width="${cell - 2.5}" height="${cell - 2.5}" rx="1.5" fill="${i < bad ? 'var(--ds-mat-cu-line)' : 'var(--ds-mat-si-fill)'}" stroke="${i < bad ? 'var(--ds-status-err-dark)' : 'var(--ds-mat-si-line)'}" stroke-width="0.8"/>`).join('');
  const lotRow = (x, y, title, total, bad, sym) => `<text x="${x}" y="${y}" font-size="12.5" font-weight="700" fill="var(--ds-paper-ink)">${title} = ${total}</text><text x="${x}" y="${y + 17}" font-size="12.5" font-weight="700" fill="${warm}">${sym} = ${bad}</text>`;
  const toolTitle = isEn ? 'Suspect Tool Lots (n)' : '嫌疑機台經過批數 (n)';
  const cell = 12.8, narrowRows = [safeTool, restLots].map(v => Math.ceil(v / 22) * cell);
  const wideRows = Math.max(Math.ceil(safeTool / 10), Math.ceil(restLots / 24)) * cell;
  const lotMap = figureBox(isEn ? 'Hypergeometric p-Value' : '超幾何共性檢定 p-Value', `
    <svg class="labs-sim-svg is-wide" viewBox="0 0 560 ${(54 + wideRows).toFixed(0)}">
      ${lotRow(42, 14, toolTitle, safeTool, safeToolBad, 'k')}${lotGroup(42, 42, 10, cell, safeTool, safeToolBad)}
      <path d="M209 4V${(40 + wideRows).toFixed(0)}" stroke="var(--ds-paper-line)" stroke-width="1.5"/>
      ${lotRow(228, 14, 'N − n', restLots, restBad, 'K − k')}${lotGroup(228, 42, 24, cell, restLots, restBad)}
    </svg>
    <svg class="labs-sim-svg is-narrow" viewBox="0 0 300 ${(94 + narrowRows[0] + narrowRows[1]).toFixed(0)}">
      ${lotRow(10, 14, toolTitle, safeTool, safeToolBad, 'k')}${lotGroup(10, 40, 22, cell, safeTool, safeToolBad)}
      ${lotRow(10, 62 + narrowRows[0], 'N − n', restLots, restBad, 'K − k')}${lotGroup(10, 88 + narrowRows[0], 22, cell, restLots, restBad)}
    </svg>`, `${isEn ? 'Hypergeometric p-Value' : '超幾何共性檢定 p-Value'}: ${comm.pValue}`);

  return `${controls}${kpis}${svg}${lotMap}`;
}

// ---------------------------------------------------------------------------
// 13. WAT Parametric Heatmap & Boxplot
// ---------------------------------------------------------------------------
function renderWatParametric(isEn) {
  const s = SIM_STATE.wat_parametric;
  const p = WAT_PARAMETERS[s.paramId] || WAT_PARAMETERS.vth_nmos;
  const pts = generateWaferMapPoints(p.id, s.radialGradient);
  const stats = computeWatStats(pts.map(pt => pt.val), p.lsl, p.usl);

  const controls = `
    <div class="labs-controls-grid">
      ${selectHtml('paramId', isEn ? 'WAT Electrical Parameter' : 'WAT 電性量測參數', Object.values(WAT_PARAMETERS).map(item => ({ value: item.id, label: isEn ? item.nameEn : item.nameZh })), p.id)}
      ${sliderHtml('radialGradient', isEn ? 'Radial Edge Drift' : '晶圓徑向邊緣偏移梯度', 0.0, 0.25, 0.01, s.radialGradient, '')}
    </div>
  `;

  const kpis = kpiGridHtml([
    { label: isEn ? 'Process Capability (Cpk)' : '製程能力指標 (Cpk)', value: stats.cpk, note: stats.isCpkCapable ? (isEn ? 'Capable (Cpk >= 1.33)' : '製程穩定合格 (≥ 1.33)') : (isEn ? 'Marginal / At Risk' : '能力邊際警戒 (< 1.33)'), tone: stats.isCpkCapable ? 'ok' : 'warn' },
    { label: isEn ? 'Mean / Median' : '樣本平均值 ／ 中位數', value: `${stats.mean} / ${stats.median} ${p.unit}`, note: `LSL: ${p.lsl} · USL: ${p.usl} ${p.unit}` },
    { label: isEn ? 'OOS Sites (49 pts)' : '超規點數（共 49 點）', value: String(pts.filter(pt => pt.isOos).length), note: isEn ? p.descEn : p.descZh, tone: pts.some(pt => pt.isOos) ? 'err' : 'ok' }
  ]);

  // 顏色表示落在規格的哪裡：偏 LSL 為藍、正中央最淡、偏 USL 為琥珀；靠近中央分得細，邊緣漂移才看得出來。紅色只留給超規
  const bands = [[0, '#075985'], [0.25, '#3d8bbd'], [0.36, '#8fc1e0'], [0.43, '#cfe5f4'], [0.48, '#f8fafc'], [0.52, '#fdebc8'], [0.57, '#f8c97c'], [0.64, '#e39a35'], [0.75, '#a8510c']];
  const siteFill = (ratio, oos) => oos ? 'var(--ds-status-err)' : bands.filter(([from]) => ratio >= from).pop()?.[1] || bands[0][1];
  const dots = pts.map(pt => {
    const ratio = (pt.val - p.lsl) / Math.max(1e-6, p.usl - p.lsl);
    return `<circle cx="${(140 + pt.x * 0.52).toFixed(1)}" cy="${(118 + pt.y * 0.52).toFixed(1)}" r="7.4" fill="${siteFill(ratio, pt.isOos)}" stroke="var(--ds-paper-muted)" stroke-width="0.9"/>`;
  }).join('');

  const span = Math.max(1e-6, p.usl - p.lsl);
  const bx = v => Math.max(306, Math.min(528, 315 + ((Number(v) - p.lsl) / span) * 204));
  const minX = bx(stats.min), q1X = bx(stats.q1), medX = bx(stats.median), q3X = bx(stats.q3), maxX = bx(stats.max);
  // 色條和箱型圖共用橫軸：箱子正下方的顏色就是左圖那些點的顏色
  const strip = bands.map(([from, fill], i) => `<rect x="${(315 + from * 204).toFixed(1)}" y="144" width="${(((bands[i + 1]?.[0] ?? 1) - from) * 204).toFixed(1)}" height="15" fill="${fill}"/>`).join('')
    + `<path d="M303 144h12v15h-12ZM519 144h12v15h-12Z" fill="var(--ds-status-err)"/><rect x="303" y="144" width="228" height="15" fill="none" stroke="var(--ds-paper-muted)" stroke-width="0.9"/>`;

  const svg = panelPair(isEn ? 'WAT heatmap and boxplot' : 'WAT 晶圓熱圖與箱型圖', `
    <text x="140" y="24" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">${isEn ? '49-Point Wafer Heatmap' : '49 點晶圓電性熱圖'}</text>
    <path d="${waferPathWithNotch(140, 118, 84, 6, 8)}" fill="var(--ds-surface-2)" stroke="var(--ds-paper-border)" stroke-width="1.8"/>
    ${dots}
  `, `
    <text x="417" y="24" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">${isEn ? 'WAT Spec Boxplot' : '電性規格箱型分佈圖'}</text>
    ${strip}<line x1="315" y1="52" x2="315" y2="166" stroke="var(--ds-status-err)" stroke-width="1.5" stroke-dasharray="4 3"/>
    <line x1="519" y1="52" x2="519" y2="166" stroke="var(--ds-status-err)" stroke-width="1.5" stroke-dasharray="4 3"/>
    <line x1="${minX.toFixed(1)}" y1="95" x2="${maxX.toFixed(1)}" y2="95" stroke="var(--ds-paper-ink)" stroke-width="2"/>
    <rect x="${q1X.toFixed(1)}" y="68" width="${Math.max(6, q3X - q1X).toFixed(1)}" height="54" fill="var(--ds-surface-tint)" stroke="var(--ds-silicon)" stroke-width="2" rx="3"/>
    <line x1="${medX.toFixed(1)}" y1="68" x2="${medX.toFixed(1)}" y2="122" stroke="var(--ds-accent)" stroke-width="3"/>
    <text x="315" y="186" text-anchor="middle" font-size="12" fill="var(--ds-status-err-ink)">LSL ${p.lsl}</text>
    <text x="519" y="186" text-anchor="middle" font-size="12" fill="var(--ds-status-err-ink)">USL ${p.usl}</text>
  `);

  return `${controls}${kpis}${svg}`;
}

// ---------------------------------------------------------------------------
// 14. WLR Reliability Acceleration
// ---------------------------------------------------------------------------
function renderWlrReliability(isEn) {
  const s = SIM_STATE.wlr_reliability;
  const m = WLR_MODELS[s.modelId] || WLR_MODELS.tddb;
  const em = s.modelId === 'em'; // 電遷移由電流密度加速，其餘機制由電壓加速
  const res = calculateReliabilityAcceleration(s);

  const controls = `
    <div class="labs-controls-grid">
      ${selectHtml('modelId', isEn ? 'Degradation Mechanism' : '可靠度失效物理機制', Object.values(WLR_MODELS).map(mod => ({ value: mod.id, label: isEn ? mod.nameEn : mod.nameZh })), s.modelId)}
      ${sliderHtml('testHours', isEn ? 'Time to Failure Under Stress' : '加速條件下的失效時間', 10, 1000, 10, s.testHours, isEn ? 'hr' : '小時')}
      ${em
        ? sliderHtml('stressJ', isEn ? 'Stress Current Density' : '加速電流密度', 1, 20, 0.5, s.stressJ, 'MA/cm²')
        : sliderHtml('stressV', isEn ? 'Stress Voltage' : '加速應力電壓', 0.9, 2.5, 0.05, s.stressV, 'V')}
      ${sliderHtml('stressTempC', isEn ? 'Stress Temperature' : '加速應力溫度', 85, 200, 5, s.stressTempC, '°C')}
      ${em
        ? sliderHtml('useJ', isEn ? 'Nominal Use Current Density' : '正常操作電流密度', 0.1, 3, 0.1, s.useJ, 'MA/cm²')
        : sliderHtml('useV', isEn ? 'Nominal Use Voltage' : '正常操作電壓', 0.6, 1.0, 0.05, s.useV, 'V')}
      ${sliderHtml('useTempC', isEn ? 'Nominal Use Temp' : '正常操作溫度', 25, 85, 5, s.useTempC, '°C')}
    </div>
  `;

  const kpis = kpiGridHtml([
    { label: isEn ? 'Total Acceleration Factor' : '總加速因子 (Total AF)', value: `${res.totalAF}×`, note: `${isEn ? 'Thermal' : '熱加速'}: ${res.thermalAF}× · ${em ? (isEn ? 'Current density' : '電流密度') : (isEn ? 'Voltage' : '電壓')}: ${res.stressAF}×` },
    { label: isEn ? 'Projected Use Lifetime' : '外推正常使用壽命', value: `${res.projectedLifeYears} ${isEn ? 'yrs' : '年'}`, note: res.passes10YearRequirement ? (isEn ? 'Above the 10-year teaching gate' : '高於 10 年教學門檻') : (isEn ? 'Below the 10-year teaching gate' : '低於 10 年教學門檻'), tone: res.passes10YearRequirement ? 'ok' : 'err' },
    { label: isEn ? 'Mechanism Physics' : '物理衰退機制說明', value: `Ea = ${m.activationEnergyEa} eV`, note: isEn ? m.descriptionEn : m.descriptionZh }
  ]);

  // 壽命橫跨好幾個數量級，用對數刻度：10 年門檻和這次的結果都落在真正的位置；超出刻度時在端點畫箭頭
  const years = res.projectedLifeYears;
  const svg = chartBox(isEn ? 'Projected lifetime chart' : '可靠度壽命外推比較圖', isEn ? 'Projected Field Lifetime vs. 10-Year Teaching Gate' : '正常操作壽命外推與 10 年教學門檻', w => {
    const x0 = w > 300 ? 50 : 20, x1 = w - x0 - 10;
    const at = v => x0 + ((Math.log10(Math.min(1e4, Math.max(0.1, v))) + 1) / 5) * (x1 - x0);
    const tone = res.passes10YearRequirement ? 'var(--ds-wafer)' : 'var(--ds-status-err)';
    const gate = at(10).toFixed(1);
    return `
    <text x="${gate}" y="50" text-anchor="middle" font-size="12" font-weight="700" fill="var(--ds-amber-rule)">${isEn ? '10 yr Gate' : '10 年門檻'}</text>
    <rect x="${x0}" y="68" width="${x1 - x0}" height="38" fill="var(--ds-surface-2)" stroke="var(--ds-line)" stroke-width="1.5" rx="3"/>
    <rect x="${x0}" y="70" width="${Math.max(4, at(years) - x0).toFixed(1)}" height="34" fill="${tone}"/>${years > 1e4 ? `<path d="M${x1} 70L${x1 + 9} 87L${x1} 104Z" fill="${tone}"/>` : ''}
    <line x1="${gate}" y1="56" x2="${gate}" y2="112" stroke="var(--ds-accent)" stroke-width="2.5" stroke-dasharray="5 3"/>
    ${[0.1, 1, 10, 100, 1000, 10000].map(v => `<path d="M${at(v).toFixed(1)} 112V119" stroke="var(--ds-paper-border)" stroke-width="1.5"/><text x="${at(v).toFixed(1)}" y="134" text-anchor="middle" font-size="12" fill="var(--ds-paper-slate)">${v.toLocaleString('en-US')}</text>`).join('')}
    <text x="${w / 2}" y="158" text-anchor="middle" font-size="12" fill="var(--ds-paper-slate)">${isEn ? 'Years (log scale)' : '年（對數刻度）'}</text>
    <text x="${w / 2}" y="194" text-anchor="middle" font-size="14" font-weight="700" fill="var(--ds-paper-ink)">${res.projectedLifeYears} ${isEn ? 'Years Projected' : '年預估壽命'}</text>`;
  });

  return `${controls}${kpis}${svg}`;
}

// ---------------------------------------------------------------------------
// 15. STCO Chiplet Economics
// ---------------------------------------------------------------------------
function renderStcoEconomics(isEn) {
  const s = SIM_STATE.stco_economics;
  const res = calculateStcoEconomics(s);

  const controls = `
    <div class="labs-controls-grid">
      ${sliderHtml('socAreaMm2', isEn ? 'Monolithic SoC Area' : '單晶片總面積', 150, 900, 10, s.socAreaMm2, 'mm²')}
      ${sliderHtml('defectDensity', isEn ? 'Defect Density (D0)' : '晶圓缺陷密度 (D0)', 0.02, 0.25, 0.01, s.defectDensity, '/cm²')}
      ${sliderHtml('waferCostLead', isEn ? 'Leading Wafer Cost' : '先進製程晶圓單價', 10000, 30000, 500, s.waferCostLead, 'USD')}
      ${sliderHtml('computeChiplets', isEn ? 'Compute Chiplets (N)' : '算力小晶片拆解數', 2, 8, 1, s.computeChiplets, isEn ? 'dies' : '顆')}
      ${sliderHtml('bondingYield', isEn ? 'Per-Die Bonding Yield' : '單顆鍵合良率', 0.95, 0.999, 0.001, s.bondingYield, '')}
      ${sliderHtml('pkgSubstrateCost', isEn ? '2.5D Interposer & Substrate' : '先進封裝與載板成本', 20, 120, 5, s.pkgSubstrateCost, 'USD')}
    </div>
  `;

  const kpis = kpiGridHtml([
    { label: isEn ? 'Monolithic SoC Cost' : '單晶片總成本', value: `$${res.monolithic.totalCost}`, note: `GDPW: ${res.monolithic.gdpw} · ${isEn ? 'Yield' : '良率'}: ${res.monolithic.yieldPct}%` },
    { label: isEn ? 'Chiplet STCO Cost' : '小晶片架構總成本', value: `$${res.chiplet.totalCost}`, note: `${isEn ? 'Composite Yield' : '複合良率'}: ${res.chiplet.compositeYieldPct}%`, tone: 'accent' },
    { label: isEn ? 'Cost Advantage' : '小晶片成本損益比較', value: `${res.comparison.isBeneficial ? '-' : '+'}$${Math.abs(Number(res.comparison.savingsAmount)).toFixed(1)} (${res.comparison.savingsPct}%)`, note: res.comparison.isBeneficial ? (isEn ? 'Chiplet STCO wins economically' : '小晶片拆解更具成本優勢') : (isEn ? 'Monolithic remains cheaper' : '單晶片架構成本較低'), tone: res.comparison.isBeneficial ? 'ok' : 'warn' }
  ]);

  // 晶圓上同一塊 60 × 60 mm：缺陷數 = D0 × 36 cm²，位置兩邊完全相同；被打中的晶粒整顆報廢。
  // 晶粒面積照模型的數值切，邊長照比例，右邊與下邊放不下的晶粒由外框裁掉
  const SPOTS = [[21, 41], [43, 16], [32, 8], [9, 12], [35, 33], [12, 54], [55, 30], [46, 46], [18, 27]];
  const defects = SPOTS.slice(0, Math.max(1, Math.min(SPOTS.length, Math.round(s.defectDensity * 36))));
  const waferPatch = (x, y, size, areaMm2) => {
    const d = Math.sqrt(areaMm2), n = Math.ceil(60 / d), gap = 0.7;
    const cells = Array.from({ length: n * n }, (_, i) => {
      const [cx, cy] = [(i % n) * d, Math.floor(i / n) * d];
      const hit = defects.some(([u, v]) => u >= cx && u < cx + d && v >= cy && v < cy + d);
      return `<rect x="${(cx + gap / 2).toFixed(2)}" y="${(cy + gap / 2).toFixed(2)}" width="${(d - gap).toFixed(2)}" height="${(d - gap).toFixed(2)}" rx="0.6" fill="${hit ? '#fdba74' : '#99f6e4'}" stroke="${hit ? '#c2410c' : '#0f766e'}" stroke-width="0.6"/>`;
    }).join('');
    return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 60 60"><rect width="60" height="60" fill="var(--ds-mat-si-fill)"/>${cells}${defects.map(([u, v]) => `<circle cx="${u}" cy="${v}" r="1.25" fill="var(--ds-paper-ink)" stroke="var(--ds-paper)" stroke-width="0.4"/>`).join('')}<rect x="0.4" y="0.4" width="59.2" height="59.2" fill="none" stroke="var(--ds-mat-si-line)" stroke-width="0.8"/></svg>`;
  };

  const mCost = Number(res.monolithic.totalCost);
  const cCost = Number(res.chiplet.totalCost);
  const maxC = Math.max(100, mCost, cCost);
  const mH = (mCost / maxC) * 125;
  const cH = (cCost / maxC) * 125;

  const svg = chartBox(isEn ? 'STCO monolithic vs chiplet cost comparison' : 'STCO 單晶片與小晶片成本比較圖', isEn ? 'Total Module Cost: Monolithic vs. Chiplet STCO' : '單晶片與小晶片異質整合單位總成本比較', w => {
    // 手機把晶圓片放在長條上面，寬畫面放在旁邊；base 是長條的底線
    const wide = w > 300, base = wide ? 185 : 318, size = wide ? 124 : 128;
    const col = (cx, h, fill, cost, ink, name, dieArea) => {
      const px = wide ? cx - 122 : cx - size / 2, py = wide ? 61 : 40, bx = wide ? cx + 14 : cx - 45;
      return `${waferPatch(px, py, size, dieArea)}
    <rect x="${bx}" y="${(base - h).toFixed(1)}" width="90" height="${h.toFixed(1)}" fill="${fill}" rx="4"/>
    <text x="${bx + 45}" y="${(base - 8 - h).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="700" fill="${ink}">$${cost}</text>
    <text x="${cx}" y="${base + 23}" text-anchor="middle" font-size="13" font-weight="600" fill="var(--ds-paper-slate)">${name}</text>`;
    };
    const [a, b, x0] = wide ? [150, 420, 20] : [76, 224, 8];
    return `
    <line x1="${x0}" y1="${base}" x2="${w - x0}" y2="${base}" stroke="var(--ds-paper-border)" stroke-width="1.5"/>
    ${col(a, mH, 'var(--ds-slate)', res.monolithic.totalCost, 'var(--ds-paper-ink)', isEn ? 'Monolithic SoC' : '單晶片 SoC', s.socAreaMm2)}
    ${col(b, cH, 'var(--ds-silicon)', res.chiplet.totalCost, 'var(--ds-silicon-ink)', isEn ? `Chiplet (${s.computeChiplets}+1)` : `小晶片 (${s.computeChiplets}+1)`, Number(res.chiplet.eachComputeArea))}`;
  }, { narrowH: 318 });

  return `${controls}${kpis}${svg}`;
}

// ---------------------------------------------------------------------------
// 16. Packaging Warpage Simulator
// ---------------------------------------------------------------------------
function renderWarpageSim(isEn) {
  const s = SIM_STATE.warpage_sim;
  const res = calculatePackageWarpage(s.archId, s.tempC, s.refTempC);
  const arch = PACKAGING_ARCHITECTURES[s.archId] || PACKAGING_ARCHITECTURES.cowos_s;
  const limit = arch.warpageLimitUm;
  const shapeText = mapEnum(ENUMS.warpageShape, res.shape, isEn);

  const controls = `
    <div class="labs-controls-grid">
      ${selectHtml('archId', isEn ? 'Package Architecture' : '先進封裝結構', Object.values(PACKAGING_ARCHITECTURES).map(a => ({ value: a.id, label: isEn ? a.nameEn : a.nameZh })), s.archId)}
      ${sliderHtml('tempC', isEn ? 'Process / Reflow Temp' : '製程／迴焊溫度', 25, 260, 5, s.tempC, '°C')}
      ${sliderHtml('refTempC', isEn ? 'Zero-Stress Cure Temp' : '固化零應力參考溫度', 120, 180, 5, s.refTempC, '°C')}
    </div>
  `;

  const kpis = kpiGridHtml([
    { label: isEn ? 'Warpage Deflection' : '封裝翹曲高度差', value: `${res.warpageUm} µm`, note: shapeText, tone: res.isReflowRisk ? 'err' : 'ok' },
    { label: isEn ? `JEITA ED-7306 Limit ${limit} µm` : `JEITA ED-7306 上限 ${limit} µm`, value: res.isReflowRisk ? (isEn ? 'Above the Limit' : '超出上限') : (isEn ? 'Within the Limit' : '在上限以內'), note: `${isEn ? 'Assumed ball pitch' : '假設焊球間距'}: ${arch.ballPitchMm} mm · ${isEn ? 'Curvature R' : '曲率半徑'}: ${Number.isFinite(res.curvatureRadiusM) ? `${res.curvatureRadiusM} m` : (isEn ? 'Flat' : '無窮大')}`, tone: res.isReflowRisk ? 'err' : 'ok' },
    { label: isEn ? 'Material CTE Pair' : '頂層 ／ 基板熱膨脹係數', value: `${PACKAGING_MATERIALS[arch.topMaterial].cte} vs ${PACKAGING_MATERIALS[arch.baseMaterial].cte} ppm/K`, note: `${isEn ? 'Package Span' : '封裝尺寸'}: ${arch.packageSizeMm} mm` }
  ]);

  const bend = Math.max(-36, Math.min(36, (res.warpageUm / limit) * 24));
  // 刻度到上限的 1.6 倍；超出時在右端畫箭頭（和可靠度壽命圖相同）
  const gaugePct = Math.min(1, Math.abs(res.warpageUm) / (limit * 1.6));
  const gaugeTone = res.isReflowRisk ? 'var(--ds-status-err)' : 'var(--ds-wafer)';
  // 每一層都沿同一條彎曲線平行偏移；offset 0 是最下層板子的頂面，兩端在高度 112，中央差 bend / 2
  const yAt = x => 112 + (bend / 2) * (1 - ((x - 140) / 120) ** 2);
  const slab = (x0, x1, up, down, fill, line) => {
    const xs = Array.from({ length: 13 }, (_, i) => x0 + ((x1 - x0) * i) / 12);
    const edge = (list, off) => list.map(x => `${x.toFixed(1)},${(yAt(x) + off).toFixed(1)}`).join(' ');
    return `<polygon points="${edge(xs, up)} ${edge([...xs].reverse(), down)}" fill="${fill}" stroke="${line}" stroke-width="1.5" stroke-linejoin="round"/>`;
  };
  const balls = (n, x0, x1, off, r) => Array.from({ length: n }, (_, i) => { const x = x0 + ((x1 - x0) * i) / (n - 1); return `<circle cx="${x.toFixed(1)}" cy="${(yAt(x) + off).toFixed(1)}" r="${r}" fill="var(--ds-mat-al-fill)" stroke="var(--ds-mat-al-line)" stroke-width="1.3"/>`; }).join('');
  // 沿彎曲線排一列直立的銅柱（矽穿孔、封膠導通孔、玻璃通孔）
  const posts = (xs, up, down, w) => xs.map(x => `<rect x="${(x - w / 2).toFixed(1)}" y="${(yAt(x) + up).toFixed(1)}" width="${w}" height="${down - up}" fill="var(--ds-mat-cu-fill)" stroke="var(--ds-mat-cu-line)" stroke-width="1"/>`).join('');
  const span = (n, a, b) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1));
  const die = ['#99f6e4', '#0f766e'], hbm = ['#bae6fd', '#075985'], board = ['#e2e8f0', '#334155'];
  const [art, ballY] = {
    // 晶粒與兩側記憶體 → 微凸塊 → 矽中介層（直線是矽穿孔）→ 較大的凸塊 → 有機載板 → 焊球
    cowos_s: [balls(17, 44, 236, -26, 2.7) + [[38, 74], [206, 242]].map(([a, b]) => [0, 1, 2, 3].map(k => slab(a, b, -34.5 - k * 5.5, -29 - k * 5.5, ...hbm)).join('')).join('') + slab(82, 198, -51, -29, ...die)
      + slab(32, 248, -23, -9, 'var(--ds-mat-si-fill)', 'var(--ds-mat-si-line)') + posts(span(17, 44, 236), -23, -9, 2.4) + balls(11, 42, 238, -4.5, 4.4) + slab(20, 260, 0, 13, ...board), 19],
    // 晶粒直接埋進封膠，銅柱從旁邊穿過封膠；下面只有薄薄的重佈線層，沒有載板。記憶體封裝疊在上面
    info_pop: [slab(34, 246, -52, -40, ...hbm) + balls(4, 44, 80, -35, 4.6) + balls(4, 200, 236, -35, 4.6) + slab(24, 256, -30, 0, '#94a3b8', '#334155') + posts([...span(4, 44, 80), ...span(4, 200, 236)], -30, 0, 7) + slab(94, 186, -25, 0, ...die)
      + slab(24, 256, 0, 10, '#fef3c7', '#b45309') + `<path d="${[[34, 74], [82, 128], [136, 178], [186, 246]].map(([a, b]) => span(5, a, b).map((x, i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${(yAt(x) + 5).toFixed(1)}`).join('')).join('')}" fill="none" stroke="var(--ds-mat-cu-line)" stroke-width="2.4"/>`, 16],
    // 銅柱凸塊把晶粒接到玻璃核心基板，玻璃通孔（銅）上下貫穿
    glass_tgv: [slab(62, 218, -32, -9, ...die) + posts(span(11, 72, 208), -9, 0, 6) + slab(20, 260, 0, 20, '#e6f4fb', 'var(--ds-mat-oxide-line)') + posts(span(11, 34, 246), 0, 20, 5), 26]
  }[arch.id] || [slab(48, 232, -27, 0, ...die) + slab(20, 260, 0, 15, ...board), 21];
  const refY = 112 + ballY + 6, lift = bend / 2;
  const rise = Math.abs(lift) < 4 ? '' : lift < 0
    ? dimLine(140, refY, 140, refY + lift, 'var(--ds-mat-cu-line)')
    : `<path d="M140 ${(refY + lift).toFixed(1)}H272" stroke="var(--ds-mat-cu-line)" stroke-width="1"/>${dimLine(268, refY, 268, refY + lift, 'var(--ds-mat-cu-line)')}`;

  const svg = panelPair(isEn ? 'Package warpage cross-section' : '封裝熱翹曲剖面與上限指標', `
    <text x="140" y="25" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">${isEn ? 'Bent Package Cross-Section' : '封裝體熱應力翹曲示意'}</text>
    ${balls(9, 32, 248, ballY, 6)}${art}
    <path d="M10 ${refY}H274" stroke="var(--ds-paper-border)" stroke-width="1.4" stroke-dasharray="5 4"/>${rise}
    <text x="140" y="192" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">${esc(shapeText)}</text>
    <text x="140" y="212" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">(${res.warpageUm} µm)</text>
  `, `
    <text x="430" y="25" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">${isEn ? `Deflection vs. ${limit} µm Limit` : `翹曲量對 ${limit} µm 上限`}</text>
    <rect x="340" y="78" width="180" height="38" fill="var(--ds-surface-2)" stroke="var(--ds-line)" stroke-width="1.5" rx="4"/>
    ${res.warpageUm === 0 ? '' : `<rect x="342" y="80" width="${Math.max(2, 176 * gaugePct).toFixed(1)}" height="34" fill="${gaugeTone}" rx="3"/>`}${Math.abs(res.warpageUm) > limit * 1.6 ? `<path d="M520 78L532 97L520 116Z" fill="${gaugeTone}"/>` : ''}
    <line x1="452" y1="58" x2="452" y2="136" stroke="var(--ds-accent)" stroke-width="2.5" stroke-dasharray="5 3"/>
    <text x="452" y="155" text-anchor="middle" font-size="12" font-weight="700" fill="var(--ds-amber-rule)">${limit} µm</text>
  `);

  return `${controls}${kpis}${svg}`;
}

// ---------------------------------------------------------------------------
// 17. Fab Facilities Telemetry
// ---------------------------------------------------------------------------
function renderFabFacilities(isEn) {
  const s = SIM_STATE.fab_facilities;
  const snap = getFacilitiesTelemetrySnapshot(s.systemId, s.alarmMode);

  const controls = `
    <div class="labs-stack-toolbar">
      <div class="labs-toggle-group" role="group">
        ${Object.values(FAB_FACILITIES_SYSTEMS).map(sys => `
          <button type="button" class="labs-pill ${s.systemId === sys.id ? 'is-active' : ''}" data-sim-set="systemId:${sys.id}">${esc(isEn ? sys.nameEn.split('(')[0].trim() : sys.nameZh.split('(')[0].trim())}</button>
        `).join('')}
      </div>
      <div class="labs-toggle-group">
        <button type="button" class="labs-pill ${!s.alarmMode ? 'is-active' : ''}" data-sim-set="alarmMode:false">${isEn ? 'Nominal Steady' : '正常穩態運轉'}</button>
        <button type="button" class="labs-pill ${s.alarmMode ? 'is-active' : ''}" data-sim-set="alarmMode:true">${isEn ? 'Inject Excursion (Teaching Example)' : '注入異常（教學示例）'}</button>
      </div>
    </div>
  `;

  const kpis = kpiGridHtml([
    { label: isEn ? 'Subsystem Status' : '子系統即時狀態', value: mapEnum(ENUMS.facilityOverall, snap.overallStatus, isEn), note: isEn ? snap.systemNameEn : snap.systemNameZh, tone: s.alarmMode ? 'err' : 'ok' }
  ]);

  const rows = `
    <div class="labs-telemetry-grid">
      ${snap.telemetry.map(pt => {
        // 暖色是不能進入的一側：下限在左、上限在右；讀值標記落在哪一段，就看得出離界限多遠
        const [from, to] = { low: [22, 100], high: [0, 78], both: [18, 82] }[pt.badWhen];
        const at = from + ((pt.currentVal - pt.minLimit) / Math.max(1e-5, pt.maxLimit - pt.minLimit)) * (to - from);
        const mark = Math.max(from ? 5 : 1.5, Math.min(to < 100 ? 95 : 98.5, at));
        return `
          <div class="labs-telemetry-card ${pt.isAlarm ? 'is-alarm' : ''}">
            <div class="labs-telemetry-head">
              <strong>${esc(isEn ? pt.nameEn : pt.nameZh)}</strong>
              <span class="labs-status-badge is-${esc(pt.status)}">${esc(mapEnum(ENUMS.facilityPoint, pt.status, isEn))}</span>
            </div>
            <div class="labs-telemetry-val">${esc(pt.currentVal)} <small>${esc(pt.unit)}</small></div>
            <div class="labs-meter-track" aria-hidden="true"><div class="labs-meter-fill" style="left: ${from}%; width: ${to - from}%"></div>${[from, to].filter(v => v > 0 && v < 100).map(v => `<span class="labs-meter-limit" style="left: ${v}%"></span>`).join('')}<span class="labs-meter-mark ${pt.isAlarm ? 'is-alarm' : ''}" style="left: ${mark.toFixed(1)}%"></span></div>
            <div class="labs-telemetry-limits">${isEn ? 'Control Limit' : '管制界限'}: ${{ low: `≥ ${pt.minLimit}`, high: `≤ ${pt.maxLimit}`, both: `${pt.minLimit} – ${pt.maxLimit}` }[pt.badWhen]} ${esc(pt.unit)}</div>
          </div>
        `;
      }).join('')}
    </div>
  `;

  return `${controls}${kpis}${rows}`;
}

// ---------------------------------------------------------------------------
// 18. Fab Dispatching & Furnace Batching
// ---------------------------------------------------------------------------
function renderFabDispatching(isEn) {
  const s = SIM_STATE.fab_dispatching;
  const lots = [
    { lotId: 'LOT-A104', recipeId: 'OX-1050-DRY', waferCount: 25, dueDateHr: 120, processTimeHr: 2.5, remainingWorkHr: 14, qTimeElapsedHr: s.qTimeElapsedHr, qTimeLimitHr: 6.0, waitTimeHr: 5.2 },
    { lotId: 'LOT-B209', recipeId: 'OX-1050-DRY', waferCount: 25, dueDateHr: 112, processTimeHr: 2.5, remainingWorkHr: 16, qTimeElapsedHr: 1.5, qTimeLimitHr: 6.0, waitTimeHr: 3.1 },
    { lotId: 'LOT-C312', recipeId: 'OX-1050-DRY', waferCount: 25, dueDateHr: 130, processTimeHr: 2.5, remainingWorkHr: 18, qTimeElapsedHr: 0.8, qTimeLimitHr: 6.0, waitTimeHr: 2.0 },
    { lotId: 'LOT-D418', recipeId: 'OX-1050-DRY', waferCount: 25, dueDateHr: 125, processTimeHr: 2.5, remainingWorkHr: 12, qTimeElapsedHr: 2.0, qTimeLimitHr: 6.0, waitTimeHr: 1.4 },
    { lotId: 'LOT-E522', recipeId: 'NIT-780-LP', waferCount: 25, dueDateHr: 118, processTimeHr: 3.0, remainingWorkHr: 15, qTimeElapsedHr: 1.0, qTimeLimitHr: 8.0, waitTimeHr: 4.5 },
    { lotId: 'LOT-F601', recipeId: 'NIT-780-LP', waferCount: 25, dueDateHr: 140, processTimeHr: 3.0, remainingWorkHr: 20, qTimeElapsedHr: 0.4, qTimeLimitHr: 8.0, waitTimeHr: 1.2 }
  ];

  const queue = FAB_DISPATCHING_DATA.prioritizeLotQueue(lots, s.currentTimeHr);
  const batches = FAB_DISPATCHING_DATA.optimizeFurnaceBatch(lots, s.maxCapacityWafers);
  const lotMap = new Map(lots.map(l => [l.lotId, l]));

  const controls = `
    <div class="labs-controls-grid">
      ${sliderHtml('currentTimeHr', isEn ? 'Fab Clock (Current Hr)' : '廠內模擬時鐘', 90, 120, 1, s.currentTimeHr, isEn ? 'hr' : '小時')}
      ${sliderHtml('qTimeElapsedHr', isEn ? 'LOT-A104 Q-Time Elapsed' : 'LOT-A104 已等待時間', 0, 6.0, 0.2, s.qTimeElapsedHr, isEn ? 'hr (Limit 6h)' : '小時 (上限 6h)')}
      ${sliderHtml('maxCapacityWafers', isEn ? 'Furnace Batch Capacity' : '爐管最大裝載片數', 50, 150, 25, s.maxCapacityWafers, isEn ? 'wafers' : '片')}
    </div>
  `;

  const table = `
    <div class="table-container">
      <table class="semi-table">
        <thead>
          <tr>
            <th>${isEn ? 'Rank' : '派工順位'}</th>
            <th>${isEn ? 'Lot ID' : '批次編號'}</th>
            <th>${isEn ? 'CR Ratio' : '臨界比率 (CR)'}</th>
            <th>${isEn ? 'Schedule Status' : '交期狀態'}</th>
            <th>${isEn ? 'Q-Time Alert' : 'Q-Time 搶佔狀態'}</th>
          </tr>
        </thead>
        <tbody>
          ${queue.map(item => {
            const raw = lotMap.get(item.lotId);
            const cr = FAB_DISPATCHING_DATA.calculateCriticalRatio(raw.dueDateHr, s.currentTimeHr, raw.remainingWorkHr);
            return `<tr>
              <td><strong>#${item.dispatchRank}</strong></td>
              <td><code>${esc(item.lotId)}</code></td>
              <td>${cr.crValue}</td>
              <td>${esc(mapEnum(ENUMS.dispatchStatus, cr.status, isEn))}</td>
              <td>${item.isQTimeEmergency ? `<span class="labs-status-badge is-alarm">${isEn ? 'Emergency Q-Time Preempt' : 'Q-Time 緊急插隊'}</span>` : `<span class="labs-status-badge is-nominal">${isEn ? 'Standard Queue' : '一般排程'}</span>`}</td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;

  const batchCards = kpiGridHtml([
    ...batches.formedBatches.map(b => ({
      label: `${isEn ? 'Furnace Batch' : '爐管組批'}: ${b.recipeId}`,
      value: `${b.totalWafers} ${isEn ? 'wafers' : '片'}`,
      note: b.lots.join(' + '),
      tone: 'ok'
    })),
    {
      label: isEn ? 'Unassigned Waiting Lots' : '等待下輪組批',
      value: batches.unassignedLots.length ? batches.unassignedLots.join(', ') : (isEn ? 'None' : '無剩餘批次'),
      note: isEn ? `Capacity: ${s.maxCapacityWafers} wafers` : `爐管容量上限：${s.maxCapacityWafers} 片`,
      tone: batches.unassignedLots.length ? 'warn' : 'ok'
    }
  ]);

  // 直立爐：晶圓水平疊在晶舟上，一格是一批 25 片（格內的橫線只示意疊放）；同配方才能同爐，配方不同就得另開一爐。晶舟的格數就是最大裝載量
  const slotH = 25, slots = Math.round(s.maxCapacityWafers / 25), full = 150; // full：最高的晶舟（150 片）
  const RECIPE = { 'OX-1050-DRY': ['var(--ds-mat-oxide-fill)', 'var(--ds-mat-oxide-line)'], 'NIT-780-LP': ['var(--ds-mat-nitride-fill)', 'var(--ds-mat-nitride-line)'] };
  const wafers = (x, y, w, line) => `<path d="${Array.from({ length: 7 }, (_, i) => `M${x} ${y + 2.5 + i * 3}h${w}`).join('')}" stroke="${line}" stroke-width="0.9"/>`;
  const furnace = (x, y, batch) => {
    const [fill, line] = RECIPE[batch.recipeId], bx = x + 16, bw = 48, top = y + 22;
    return `<text x="${x}" y="${y - 8}" font-size="12.5" font-weight="700" fill="var(--ds-paper-ink)">${esc(batch.recipeId)}</text>
      ${[0, 1].map(k => Array.from({ length: 7 }, (_, i) => `<circle cx="${x + 2 + k * 76}" cy="${y + 21 + i * 25}" r="3.6" fill="#fdba74" stroke="#c2410c" stroke-width="1.2"/>`).join('')).join('')}
      <path d="M${x + 9} ${y + 188}V${y + 18}a31 16 0 0 1 62 0V${y + 188}" fill="var(--ds-paper)" stroke="var(--ds-paper-border)" stroke-width="1.8"/>
      ${Array.from({ length: slots }, (_, i) => {
        const sy = top + i * slotH, lot = batch.lots[i];
        return lot
          ? `<rect x="${bx}" y="${sy}" width="${bw}" height="${slotH - 2}" fill="${fill}"/>${wafers(bx, sy, bw, line)}<rect x="${bx}" y="${sy}" width="${bw}" height="${slotH - 2}" fill="none" stroke="${line}" stroke-width="1.3"/><path d="M${bx + bw} ${sy + slotH / 2 - 1}H${x + 85}" stroke="var(--ds-paper-ink)" stroke-width="1"/><text x="${x + 87}" y="${sy + slotH / 2 + 3}" font-size="12" font-weight="600" fill="var(--ds-paper-ink)">${esc(lot)}</text>`
          : `<rect x="${bx}" y="${sy}" width="${bw}" height="${slotH - 2}" fill="none" stroke="var(--ds-paper-border)" stroke-width="1.2" stroke-dasharray="3 2.5"/>`;
      }).join('')}
      <path d="M${bx} ${top + slots * slotH}h${bw}v3h-${bw}Z" fill="var(--ds-mat-si-fill)" stroke="var(--ds-mat-si-line)" stroke-width="1.2"/><rect x="${bx + 12}" y="${top + slots * slotH + 3}" width="${bw - 24}" height="${full - slots * slotH + 13}" fill="var(--ds-mat-al-fill)" stroke="var(--ds-mat-al-line)" stroke-width="1.2"/>
      <rect x="${x + 3}" y="${y + 188}" width="74" height="8" rx="2" fill="var(--ds-mat-al-fill)" stroke="var(--ds-mat-al-line)" stroke-width="1.3"/>`;
  };
  // 沒裝進爐子的批次留在晶圓盒（FOUP）裡，顏色仍是它的配方
  const foup = (x, y, lotId) => {
    const [fill, line] = RECIPE[lotMap.get(lotId).recipeId];
    return `<path d="M${x + 14} ${y - 6}h26v6h-26Z" fill="var(--ds-mat-al-fill)" stroke="var(--ds-mat-al-line)" stroke-width="1.2"/><rect x="${x}" y="${y}" width="54" height="42" rx="4" fill="var(--ds-paper)" stroke="var(--ds-paper-border)" stroke-width="1.8"/><rect x="${x + 7}" y="${y + 9}" width="40" height="${slotH - 2}" fill="${fill}"/>${wafers(x + 7, y + 9, 40, line)}<text x="${x + 27}" y="${y + 58}" text-anchor="middle" font-size="12" font-weight="600" fill="var(--ds-paper-ink)">${esc(lotId)}</text>`;
  };
  const waiting = batches.unassignedLots;
  const waitTitle = waiting.length ? (isEn ? 'Unassigned Waiting Lots' : '等待下輪組批') : '';
  const tubes = (xs, y) => batches.formedBatches.map((b, i) => furnace(xs[i], y, b)).join('');
  const loadMap = figureBox(isEn ? 'Furnace Batch' : '爐管組批', `
    <svg class="labs-sim-svg is-wide" viewBox="0 0 560 226">${tubes(waiting.length ? [24, 206] : [90, 310], 24)}
      ${waiting.length ? `<text x="392" y="16" font-size="12.5" font-weight="700" fill="var(--ds-paper-ink)">${waitTitle}</text>${waiting.map((id, i) => foup(400 + i * 76, 62, id)).join('')}` : ''}</svg>
    <svg class="labs-sim-svg is-narrow" viewBox="0 0 300 ${waiting.length ? 330 : 226}">${tubes([7, 156], 24)}
      ${waiting.length ? `<text x="10" y="246" font-size="12.5" font-weight="700" fill="var(--ds-paper-ink)">${waitTitle}</text>${waiting.map((id, i) => foup(24 + i * 90, 264, id)).join('')}` : ''}</svg>`, isEn ? 'Furnace Batch' : '爐管組批');

  return `${controls}${table}${loadMap}${batchCards}`;
}

// ---------------------------------------------------------------------------
// 19. Kingman VUT Queueing Simulator
// ---------------------------------------------------------------------------
function renderQueueingSim(isEn) {
  const s = SIM_STATE.queueing_sim;
  const res = calculateKingmanQueueing(s);

  const controls = `
    <div class="labs-controls-grid">
      ${sliderHtml('utilization', isEn ? 'Tool Utilization (u)' : '機台稼動率 (u)', 0.10, 0.95, 0.01, s.utilization, '')}
      ${sliderHtml('processTimeHr', isEn ? 'Raw Process Time (t0)' : '單批加工時間 (t0)', 0.5, 4.0, 0.1, s.processTimeHr, isEn ? 'hr' : '小時')}
      ${sliderHtml('ca', isEn ? 'Arrival Variability (Ca)' : '到料變異係數 (Ca)', 0.2, 1.5, 0.1, s.ca, '')}
      ${sliderHtml('ce', isEn ? 'Service Variability (Ce)' : '加工變異係數 (Ce)', 0.2, 1.5, 0.1, s.ce, '')}
      ${sliderHtml('tools', isEn ? 'Parallel Tools (m)' : '並聯的同型機台數 (m)', 1, 10, 1, s.tools, isEn ? (s.tools > 1 ? 'tools' : 'tool') : '台')}
    </div>
  `;

  const kpis = kpiGridHtml([
    { label: isEn ? 'Queue Wait Time (CTq)' : '排隊等待時間 (CTq)', value: `${res.queueTimeHr} ${isEn ? 'hr' : '小時'}`, note: `V = ${res.vFactor}`, tone: res.isBottleneckSaturated ? 'err' : 'accent' },
    { label: isEn ? 'Total Cycle Time (CT)' : '總生產週期 (CT)', value: `${res.totalCycleTimeHr} ${isEn ? 'hr' : '小時'}`, note: res.isBottleneckSaturated ? (isEn ? 'Bottleneck Saturated (u >= 0.88)' : '機台飽和瓶頸（稼動率 ≥ 88%）') : (isEn ? 'Stable Operating Region' : '穩定排程區間'), tone: res.isBottleneckSaturated ? 'err' : 'ok' },
    { label: isEn ? 'Line WIP (Little’s Law)' : '在製品庫存 (WIP)', value: `${res.totalWipLots} ${isEn ? 'lots' : '批'}`, note: `WIP = TH × CT · TH = ${res.throughputLotsDay} ${isEn ? 'lots/day' : '批/日'}` }
  ]);

  // 曲線和目前位置用同一個函式算，取樣夠細，圓點一定落在線上
  const cycle = u => calculateKingmanQueueing({ ...s, utilization: u }).totalCycleTimeHr;
  const curve = Array.from({ length: 173 }, (_, i) => { const u = Number((0.1 + i * 0.005).toFixed(3)); return [u, cycle(u)]; });
  const maxCt = Math.max(5, ...curve.map(([, ct]) => ct));

  const svg = chartBox(isEn ? 'Kingman queueing cycle time curve' : 'Kingman 排隊理論週期曲線', isEn ? 'Kingman Hockey-Stick Cycle Time Curve' : 'Kingman 稼動率與週期時間曲棍球棒曲線', w => {
    const x0 = w > 300 ? 60 : 20, x1 = w - x0 + (w > 300 ? 20 : 6);
    const at = (u, ct) => [(x0 + ((u - 0.1) / 0.86) * (x1 - x0)).toFixed(1), (185 - Math.min(1, ct / maxCt) * 140).toFixed(1)];
    const [curX, curY] = at(res.utilization, cycle(res.utilization));
    return `${axes(x0, x1)}
    <polyline points="${curve.map(pt => at(...pt).join(',')).join(' ')}" fill="none" stroke="var(--ds-silicon)" stroke-width="2.5"/>
    <circle cx="${curX}" cy="${curY}" r="6" fill="var(--ds-accent)" stroke="var(--ds-paper-ink)" stroke-width="1.5"/>
    <text x="${(x0 + x1) / 2}" y="212" text-anchor="middle" font-size="12" fill="var(--ds-paper-slate)">${isEn ? 'Tool Utilization (10% – 96%)' : '機台稼動率（10% – 96%）'}</text>`;
  });

  return `${controls}${kpis}${svg}`;
}

// ---------------------------------------------------------------------------
// 20. IMC Growth & Kirkendall Void Simulator
// ---------------------------------------------------------------------------
function renderImcGrowth(isEn) {
  const s = SIM_STATE.imc_growth;
  const imc = IMC_GROWTH_DATA.calculateImcThickness(s.tempC, s.agingHours, s.metallurgyId, s.initialImcUm);
  const cons = IMC_GROWTH_DATA.evaluateMicrobumpConsumption(s.bumpHeightUm, imc.imcThicknessUm);
  const voidRisk = IMC_GROWTH_DATA.evaluateKirkendallVoidRisk(s.agingHours, s.tempC, s.metallurgyId);
  const met = IMC_GROWTH_DATA.metallurgies.find(m => m.id === s.metallurgyId) || IMC_GROWTH_DATA.metallurgies[0];
  const solderless = met.kirkendallVoidPropensity === 'none'; // 銅對銅直接鍵合：沒有錫，也就沒有 IMC
  const [phaseA, phaseB] = met.phases;

  const controls = `
    <div class="labs-controls-grid">
      ${selectHtml('metallurgyId', isEn ? 'Bump Metallurgy' : '微凸塊金屬系統', IMC_GROWTH_DATA.metallurgies.map(m => ({ value: m.id, label: isEn ? m.name.en : m.name.zh })), s.metallurgyId)}
      ${sliderHtml('tempC', isEn ? 'HTS Aging Temp' : '高溫老化溫度', 100, 250, 5, s.tempC, '°C')}
      ${sliderHtml('agingHours', isEn ? 'Aging Duration' : '高溫老化時數', 1, 1000, 10, s.agingHours, isEn ? 'hr' : '小時')}
      ${solderless ? '' : sliderHtml('initialImcUm', isEn ? 'As-Reflowed IMC' : '初始迴焊 IMC 厚度', 0.2, 2.0, 0.1, s.initialImcUm, 'µm')}
      ${solderless ? '' : sliderHtml('bumpHeightUm', isEn ? 'Micro-Bump Height' : '微凸塊錫柱總高度', 5, 30, 1, s.bumpHeightUm, 'µm')}
    </div>
  `;

  const kpis = kpiGridHtml([
    { label: isEn ? 'Total IMC Thickness' : '介金屬化合物總厚', value: `${imc.imcThicknessUm} µm`, note: solderless ? (isEn ? 'Solder-free: no intermetallic forms' : '沒有錫，不會長出介金屬化合物') : `${phaseA}: ${imc.cu6sn5Um} µm · ${phaseB}: ${imc.cu3snUm} µm`, tone: 'accent' },
    solderless ? { label: isEn ? 'Solder Consumption' : '純錫耗盡比例', value: isEn ? 'Not applicable' : '不適用', note: isEn ? 'Copper bonds directly to copper' : '銅與銅直接鍵合，沒有錫可消耗', tone: 'ok' } : { label: isEn ? 'Solder Consumption' : '純錫耗盡比例', value: `${cons.consumptionPercentage}%`, note: cons.isFullyConsumed ? (isEn ? 'Fully Consumed (Brittle)' : '純錫已耗盡（脆裂風險）') : `${isEn ? 'Residual Sn' : '殘餘錫厚'}: ${cons.residualSolderUm} µm`, tone: cons.isFullyConsumed ? 'err' : 'ok' },
    { label: isEn ? 'Kirkendall Void Risk' : '柯肯達爾孔洞風險', value: mapEnum(ENUMS.imcVoidRisk, voidRisk.voidDensityRisk, isEn), note: `${isEn ? 'Shear Retention' : '剪力強度保留率'}: ${voidRisk.shearStrengthRetentionPercent}%`, tone: voidRisk.voidDensityRisk === 'critical' ? 'err' : voidRisk.voidDensityRisk === 'moderate' ? 'warn' : 'ok' }
  ]);

  // 凸塊總高固定：IMC 吃掉多少錫，錫層就薄多少；錫耗盡時整段都是 IMC，錫的數值留在旁邊
  const bumpPx = 132, topY = 40, cuY = topY + bumpPx;
  const ni = phaseB?.startsWith('Ni'), niPx = ni ? 8 : 0;
  const snH = cons.residualSolderUm > 0 ? Math.min(bumpPx - 22, Math.max(12, (cons.residualSolderUm / Math.max(1, s.bumpHeightUm)) * bumpPx)) : 0;
  const imcPx = bumpPx - snH - niPx;
  const cu3H = Math.max(6, Math.min(imcPx - 10, imcPx * imc.cu3snUm / Math.max(0.01, imc.cu3snUm + imc.cu6sn5Um)));
  const yA = topY + snH, yB = cuY - niPx - cu3H;
  const scallop = Math.min(8, (yB - yA) * 0.7);
  const holes = { moderate: 5, critical: 10 }[voidRisk.voidDensityRisk] || 0;
  const joint = (y, h, fill, line) => `<rect x="24" y="${y.toFixed(1)}" width="116" height="${h.toFixed(1)}" fill="${fill}" stroke="${line}" stroke-width="1.5"/>`;
  // 名稱由上往下排，間距至少 18，引線短而不交叉
  const tags = solderless ? [] : [[snH ? topY + snH / 2 : topY + 6, `Sn-Ag (${cons.residualSolderUm} µm)`, !snH], [(yA + yB) / 2 + (snH ? scallop / 2 : 0), phaseA], [yB + cu3H / 2, phaseB], ...(ni ? [[cuY - 4, 'Ni']] : []), ...(holes ? [[cuY, isEn ? 'Voids' : '孔洞', false, 'var(--ds-mat-cu-line)']] : []), [cuY + 24, 'Cu Pillar']];
  const tagY = tags.map(([y]) => y);
  for (let i = tagY.length - 2; i >= 0; i--) tagY[i] = Math.min(tagY[i], tagY[i + 1] - 18);

  const stackSvg = solderless ? `
    <rect x="70" y="50" width="140" height="66" fill="var(--ds-mat-cu-fill)" stroke="var(--ds-mat-cu-line)" stroke-width="1.5"/>
    <rect x="70" y="116" width="140" height="66" fill="var(--ds-mat-cu-fill)" stroke="var(--ds-mat-cu-line)" stroke-width="1.5"/>
    <text x="140" y="88" text-anchor="middle" font-size="12" font-weight="700" fill="var(--ds-paper-ink)">${isEn ? 'Top Cu pad' : '上晶片銅墊'}</text>
    <text x="140" y="154" text-anchor="middle" font-size="12" font-weight="700" fill="var(--ds-paper-ink)">${isEn ? 'Bottom Cu pad' : '下晶片銅墊'}</text>
    <text x="140" y="206" text-anchor="middle" font-size="12" fill="var(--ds-paper-slate)">${isEn ? 'Bonded face to face, no solder' : '面對面直接鍵合，沒有錫'}</text>` : `
    ${snH ? joint(topY, yB - topY, 'var(--ds-mat-al-fill)', 'var(--ds-mat-al-line)') : ''}
    <path d="M24 ${yB.toFixed(1)}V${(yA + (snH ? scallop : 0)).toFixed(1)}${snH ? 'q14.5 '.concat((-1.6 * scallop).toFixed(1), ' 29 0').repeat(4) : 'H140'}V${yB.toFixed(1)}Z" fill="#ecd9cd" stroke="#8a5a3c" stroke-width="1.5" stroke-linejoin="round"/>
    ${joint(yB, cu3H, '#e6b08d', '#9a3412')}${ni ? joint(cuY - niPx, niPx, 'var(--ds-mat-metal-gate-fill)', 'var(--ds-mat-metal-gate-line)') : ''}
    ${joint(cuY, 46, 'var(--ds-mat-cu-fill)', 'var(--ds-mat-cu-line)')}
    ${Array.from({ length: holes }, (_, i) => `<ellipse cx="${(24 + 116 * (i + 0.5) / holes).toFixed(1)}" cy="${cuY - 1}" rx="${holes > 5 ? 4.6 : 3.4}" ry="${holes > 5 ? 3 : 2.4}" fill="var(--ds-paper)" stroke="var(--ds-mat-cu-line)" stroke-width="1.4"/>`).join('')}
    ${tags.map(([y, name, gone, tone], i) => `${gone ? '' : `<path d="M136 ${y.toFixed(1)}L156 ${tagY[i].toFixed(1)}" stroke="${tone || 'var(--ds-paper-slate)'}" stroke-width="1.2"/>`}<text x="160" y="${(tagY[i] + 4).toFixed(1)}" font-size="12" font-weight="600" fill="${tone || 'var(--ds-paper-ink)'}">${name}</text>`).join('')}`;

  const curvePts = [];
  const maxImc = Math.max(3, IMC_GROWTH_DATA.calculateImcThickness(s.tempC, 1000, s.metallurgyId, s.initialImcUm).imcThicknessUm);
  const imcAt = (hr, um) => [(315 + (hr / 1000) * 215).toFixed(1), (192 - (um / maxImc) * 134).toFixed(1)];
  // √t 一開始最陡，前 50 小時取密一點
  for (const hr of [0, 1, 3, 6, 10, 16, 24, 35, ...Array.from({ length: 20 }, (_, i) => (i + 1) * 50)]) {
    curvePts.push(imcAt(hr, IMC_GROWTH_DATA.calculateImcThickness(s.tempC, hr, s.metallurgyId, s.initialImcUm).imcThicknessUm).join(','));
  }
  const [nowX, nowY] = imcAt(s.agingHours, imc.imcThicknessUm);

  const svg = panelPair(isEn ? 'IMC micro-bump cross-section and growth curve' : '微凸塊 IMC 剖面與生長曲線', `
    <text x="140" y="24" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">${solderless ? (isEn ? 'Cu-Cu Direct Bond' : '銅對銅直接鍵合') : (isEn ? 'Micro-Bump IMC Stack' : '微凸塊 IMC 層疊結構')}</text>
    ${stackSvg}
  `, `
    <text x="422" y="24" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">${isEn ? '√t IMC Growth Curve' : '√t 介金屬化合物生長曲線'}</text>
    <line x1="315" y1="192" x2="530" y2="192" stroke="var(--ds-paper-border)" stroke-width="1.5"/>
    <line x1="315" y1="58" x2="315" y2="192" stroke="var(--ds-paper-border)" stroke-width="1.5"/>
    <path d="M315 ${nowY}H${nowX}V192" fill="none" stroke="var(--ds-accent)" stroke-width="1.5" stroke-dasharray="4 3"/>
    <polyline points="${curvePts.join(' ')}" fill="none" stroke="var(--ds-silicon)" stroke-width="2.5"/>
    <circle cx="${nowX}" cy="${nowY}" r="6" fill="var(--ds-accent)" stroke="var(--ds-paper-ink)" stroke-width="1.5"/>
    <text x="422" y="218" text-anchor="middle" font-size="12" fill="var(--ds-paper-slate)">${isEn ? 'Aging Time (0–1000 hr)' : '老化時間（0–1000 小時）'}</text>
  `);

  return `${controls}${kpis}${svg}`;
}

// ---------------------------------------------------------------------------
// 21. Signal Reading Lab Integration
// ---------------------------------------------------------------------------
function renderSignalReadingWrapper(isEn) {
  const prac = getSignalPractice();
  const badgeText = isEn
    ? `Practiced ${prac.completedExamples.length}/3 signals`
    : `已演練 ${prac.completedExamples.length}/3 種訊號`;
  return `
    <div class="labs-signal-host" id="labsSignalHost">
      <div class="labs-signal-head">
        <span class="signal-practice-badge" id="labsSignalBadge">${esc(badgeText)}</span>
      </div>
      <div id="labsSignalMount"></div>
    </div>
  `;
}

// ---------------------------------------------------------------------------
// Public Renderer & Binder
// ---------------------------------------------------------------------------
const RENDERERS = {
  unit_converter: renderUnitConverter,
  litho_kinetics: renderLithoKinetics,
  opc_demo: renderOpcDemo,
  oxidation_kinetics: renderOxidationKinetics,
  film_stress: renderFilmStress,
  plasma_sheath: renderPlasmaSheath,
  implant_profile: renderImplantProfile,
  cmp_mechanics: renderCmpMechanics,
  contamination_monitor: renderContaminationMonitor,
  process_stack: renderProcessStack,
  defect_patterns: renderDefectPatterns,
  defect_pareto: renderDefectPareto,
  wat_parametric: renderWatParametric,
  wlr_reliability: renderWlrReliability,
  stco_economics: renderStcoEconomics,
  warpage_sim: renderWarpageSim,
  fab_facilities: renderFabFacilities,
  fab_dispatching: renderFabDispatching,
  queueing_sim: renderQueueingSim,
  imc_growth: renderImcGrowth,
  signal_reading: renderSignalReadingWrapper
};

export function renderSimulatorBody(simId, lang = getPreferredLang()) {
  const isEn = lang === 'en';
  const fn = RENDERERS[simId] || RENDERERS.unit_converter;
  return fn(isEn);
}

// 只更新有變的節點。整段重建會把拖曳中的滑桿換掉（一格就斷），也會讓正在輸入的欄位與鍵盤焦點消失。
function morphChildren(from, to) {
  const current = [...from.childNodes];
  const next = [...to.childNodes];
  next.forEach((node, idx) => {
    const old = current[idx];
    if (!old) from.append(node);
    else if (old.nodeName !== node.nodeName) old.replaceWith(node);
    else if (old.nodeType !== Node.ELEMENT_NODE) {
      if (old.nodeValue !== node.nodeValue) old.nodeValue = node.nodeValue;
    } else if (!old.isEqualNode(node)) {
      for (const { name } of [...old.attributes]) if (!node.hasAttribute(name)) old.removeAttribute(name);
      for (const { name, value } of node.attributes) if (old.getAttribute(name) !== value) old.setAttribute(name, value);
      morphChildren(old, node);
      // 使用者正在操作的欄位以畫面上的值為準
      if (old.matches('input, select') && old !== document.activeElement && old.value !== node.value) old.value = node.value;
    }
  });
  current.slice(next.length).forEach(node => node.remove());
}

export function mountSimulator(container, simId, lang = getPreferredLang()) {
  if (!container) return;
  const isEn = lang === 'en';
  const bodyEl = container.querySelector('.labs-stage-body') || container;

  if (simId === 'signal_reading') {
    bodyEl.innerHTML = renderSimulatorBody(simId, lang);
    const host = bodyEl.querySelector('#labsSignalHost');
    const mountEl = bodyEl.querySelector('#labsSignalMount');
    if (host && mountEl) {
      if (typeof mountSignalReadingLab === 'function') {
        mountSignalReadingLab(mountEl);
      } else {
        mountEl.innerHTML = `<div hidden>${signalPreview()}</div>${renderSignalLab()}`;
        bindSignalLab(mountEl, () => {});
      }
      const syncBadge = () => {
        const badge = host.querySelector('#labsSignalBadge');
        if (badge) {
          const prac = getSignalPractice();
          badge.textContent = isEn
            ? `Practiced ${prac.completedExamples.length}/3 signals`
            : `已演練 ${prac.completedExamples.length}/3 種訊號`;
        }
      };
      if (!getSignalPractice().completedExamples.length) {
        recordSignalPractice('baseline');
      }
      syncBadge();
    }
    return;
  }

  const paint = () => {
    const tpl = document.createElement('template');
    tpl.innerHTML = renderSimulatorBody(simId, lang);
    morphChildren(bodyEl, tpl.content);
  };
  paint();

  const state = SIM_STATE[simId];
  if (!state) return;

  // 節點會沿用，事件只在外層綁一次
  const onField = event => {
    const input = event.target.closest('[data-sim-field]');
    if (!input || (input.tagName === 'SELECT') !== (event.type === 'change')) return;
    const field = input.dataset.simField;
    if (!field) return;
    if (field.startsWith('metal_') && state.metals) {
      state.metals[field.slice(6)] = parseFloat(input.value);
    } else if (input.type === 'range' || input.type === 'number') {
      const parsed = parseFloat(input.value);
      state[field] = Number.isFinite(parsed) ? parsed : 0;
    } else {
      state[field] = input.value;
    }
    paint();
  };
  bodyEl.oninput = onField;
  bodyEl.onchange = onField;

  bodyEl.onclick = event => {
    const btn = event.target.closest('[data-sim-set], [data-sim-action]');
    if (!btn) return;
    for (const pair of (btn.dataset.simSet || '').split(';').filter(Boolean)) {
      const [k, rawVal] = pair.split(':');
      if (rawVal === 'true') state[k] = true;
      else if (rawVal === 'false') state[k] = false;
      else if (/^-?\d+(\.\d+)?$/.test(rawVal)) state[k] = Number(rawVal);
      else state[k] = rawVal;
    }
    const act = btn.dataset.simAction;
    if (act === 'swapUnits' && simId === 'unit_converter') {
      const tmp = state.fromUnit;
      state.fromUnit = state.toUnit;
      state.toUnit = tmp;
    } else if (act === 'stackPrev' && simId === 'process_stack') {
      state.stepIdx = Math.max(0, state.stepIdx - 1);
    } else if (act === 'stackNext' && simId === 'process_stack') {
      const arch = PROCESS_STACK_ARCHITECTURES[state.archId];
      state.stepIdx = Math.min((arch?.steps.length || 1) - 1, state.stepIdx + 1);
    }
    paint();
  };
}
