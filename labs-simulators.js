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

function svgBox(innerSvg, label, viewBox = '0 0 560 230') {
  return `
    <div class="labs-svg-scroll">
      <svg class="labs-sim-svg" viewBox="${viewBox}" role="img" aria-label="${esc(label)}">
        ${innerSvg}
      </svg>
    </div>
  `;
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
    const px = 55 + m * 220;
    const py = 185 - Math.min(1, r / rMax) * 140;
    pts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
  }
  const cdRatio = Math.min(1.5, Math.max(0.5, prof.actualCdNm / prof.targetCdNm));
  const halfW = 36 * cdRatio;
  const inset = Math.max(2, (90 - prof.sidewallAngleDeg) * 1.4);
  const cx = 435;
  const svg = svgBox(`
    <rect x="0" y="0" width="560" height="230" fill="var(--ds-paper)" rx="6"/>
    <line x1="55" y1="185" x2="275" y2="185" stroke="var(--ds-paper-border)" stroke-width="1.5"/>
    <line x1="55" y1="45" x2="55" y2="185" stroke="var(--ds-paper-border)" stroke-width="1.5"/>
    <polyline points="${pts.join(' ')}" fill="none" stroke="var(--ds-silicon)" stroke-width="2.5"/>
    <text x="165" y="25" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">${isEn ? 'Mack-4 Dissolution R(M)' : 'Mack-4 顯影速率曲線 R(M)'}</text>
    <text x="165" y="210" text-anchor="middle" font-size="12" fill="var(--ds-paper-slate)">${mor ? (isEn ? 'Cross-linked fraction M (0=Dark, 1=Exposed)' : '交聯比例 M（0=未曝光，1=全曝光）') : (isEn ? 'Inhibitor M (0=Exposed, 1=Dark)' : '抑制劑濃度 M（0=全曝光，1=未曝光）')}</text>
    <text x="435" y="25" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">${isEn ? 'Resist Profile' : '光阻線條剖面'}</text>
    <rect x="335" y="168" width="200" height="22" fill="var(--ds-mat-si-fill)" stroke="var(--ds-mat-si-line)" stroke-width="1.2"/>
    <polygon points="${(cx - halfW).toFixed(1)},168 ${(cx - halfW + inset).toFixed(1)},72 ${(cx + halfW - inset).toFixed(1)},72 ${(cx + halfW).toFixed(1)},168" fill="var(--ds-mat-resist-fill)" stroke="var(--ds-mat-resist-line)" stroke-width="2"/>
    <text x="435" y="128" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">${prof.actualCdNm} nm</text>
    <text x="435" y="210" text-anchor="middle" font-size="12" fill="var(--ds-paper-slate)">${isEn ? `Angle ${prof.sidewallAngleDeg}°` : `側壁角 ${prof.sidewallAngleDeg}°`}</text>
  `, isEn ? 'Mack-4 dissolution curve and resist profile' : 'Mack-4 顯影速率曲線與光阻剖面');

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

  const maskShapesSvg = (showOpc ? c.maskShapes : c.maskShapes.slice(0, 1)).map(sh => {
    const isAux = sh.fill !== '#0284c7';
    const fill = isAux ? 'var(--ds-accent)' : 'var(--ds-silicon)';
    if (sh.type === 'rect') {
      return `<rect x="${sh.x}" y="${sh.y}" width="${sh.w}" height="${sh.h}" fill="${fill}" rx="1.5"/>`;
    }
    if (sh.type === 'polygon') {
      return `<polygon points="${sh.points}" fill="${fill}"/>`;
    }
    return '';
  }).join('');

  const uncompensatedWafer = c.id === 'line_end'
    ? 'M 40,54 C 40,46 60,46 60,54 L 60,116 C 60,122 40,122 40,116 Z'
    : c.id === 'corner_serif'
      ? 'M 38,42 Q 62,40 80,45 Q 83,56 76,68 Q 62,72 58,82 Q 56,95 54,102 Q 44,104 38,100 Z'
      : 'M 52,32 L 64,32 L 64,128 L 52,128 Z';

  const svg = svgBox(`
    <defs>
      <marker id="labsOpcArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="var(--ds-silicon)"/>
      </marker>
    </defs>
    <rect x="0" y="0" width="560" height="230" fill="var(--ds-paper)" rx="6"/>
    <g transform="translate(24, 14)">
      <rect x="0" y="0" width="200" height="202" fill="var(--ds-surface-2)" stroke="var(--ds-line)" stroke-width="1.5" rx="6"/>
      <text x="100" y="24" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">${isEn ? (showOpc ? 'OPC Photomask' : 'Raw Photomask') : (showOpc ? '補償後光罩圖形' : '原始未修正光罩')}</text>
      <g transform="translate(42, 34)">
        ${maskShapesSvg}
      </g>
    </g>
    <g transform="translate(238, 112)">
      <line x1="0" y1="0" x2="78" y2="0" stroke="var(--ds-silicon)" stroke-width="2.5" marker-end="url(#labsOpcArrow)"/>
      <text x="39" y="-12" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-silicon-ink)">193i / EUV</text>
    </g>
    <g transform="translate(336, 14)">
      <rect x="0" y="0" width="200" height="202" fill="var(--ds-surface-2)" stroke="var(--ds-line)" stroke-width="1.5" rx="6"/>
      <text x="100" y="24" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">${isEn ? (showOpc ? 'Wafer Target Image' : 'Diffraction Pullback') : (showOpc ? '晶圓目標成像' : '繞射失真成像')}</text>
      <g transform="translate(42, 34)">
        <path d="${showOpc ? c.waferImageD : uncompensatedWafer}" fill="${showOpc ? 'var(--ds-wafer)' : 'var(--ds-metal)'}" fill-opacity="0.82" stroke="var(--ds-paper-ink)" stroke-width="1.5"/>
      </g>
    </g>
  `, isEn ? c.titleEn : c.titleZh, '0 0 560 230');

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
  const pts = [];
  for (let t = 0; t <= maxT; t += 10) {
    const val = OXIDATION_KINETICS_DATA.calculateDealGroveThickness(s.tempC, t, s.ambientId, s.orientation, 2.0).thicknessNm;
    const x = 60 + (t / maxT) * 460;
    const y = 185 - (val / maxThick) * 140;
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  const curX = 60 + (s.timeMin / maxT) * 460;
  const curY = 185 - (res.thicknessNm / maxThick) * 140;

  const svg = svgBox(`
    <rect x="0" y="0" width="560" height="230" fill="var(--ds-paper)" rx="6"/>
    <line x1="60" y1="185" x2="520" y2="185" stroke="var(--ds-paper-border)" stroke-width="1.5"/>
    <line x1="60" y1="45" x2="60" y2="185" stroke="var(--ds-paper-border)" stroke-width="1.5"/>
    <polyline points="${pts.join(' ')}" fill="none" stroke="var(--ds-silicon)" stroke-width="2.5"/>
    <circle cx="${curX.toFixed(1)}" cy="${curY.toFixed(1)}" r="6" fill="var(--ds-accent)" stroke="var(--ds-paper-ink)" stroke-width="1.5"/>
    <text x="290" y="25" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">${isEn ? 'Deal-Grove Oxide Thickness vs. Time' : 'Deal-Grove 氧化層厚度對時間生長曲線'}</text>
    <text x="290" y="212" text-anchor="middle" font-size="12" fill="var(--ds-paper-slate)">${isEn ? 'Time (0 – 240 min)' : '氧化時間（0 – 240 分鐘）'}</text>
    <text x="52" y="52" text-anchor="end" font-size="12" fill="var(--ds-paper-slate)">${Math.round(maxThick)} nm</text>
  `, isEn ? 'Deal-Grove oxidation curve' : 'Deal-Grove 熱氧化生長曲線');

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

  // Curvature schematic: tensile -> concave (bowl up), compressive -> convex (dome up)
  const bowPx = Math.max(-34, Math.min(34, (stress.totalStressMpa / 1200) * 34));
  const cy = 120;
  const ctrlY = cy + bowPx;
  const gRatio = Math.min(1, risk.energyReleaseRateG / Math.max(0.1, risk.gcCritical));

  const svg = svgBox(`
    <rect x="0" y="0" width="560" height="230" fill="var(--ds-paper)" rx="6"/>
    <text x="155" y="26" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">${isEn ? 'Wafer Curvature Schematic' : '晶圓應力翹曲示意'}</text>
    <path d="M 45,${cy} Q 155,${ctrlY.toFixed(1)} 265,${cy}" fill="none" stroke="var(--ds-mat-si-line)" stroke-width="10" stroke-linecap="round"/>
    <path d="M 45,${cy - 7} Q 155,${(ctrlY - 7).toFixed(1)} 265,${cy - 7}" fill="none" stroke="var(--ds-silicon)" stroke-width="4" stroke-linecap="round"/>
    <text x="155" y="196" text-anchor="middle" font-size="13" font-weight="600" fill="var(--ds-paper-slate)">${esc(mapEnum(ENUMS.filmStressType, stress.stressType, isEn))}</text>
    <text x="420" y="26" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">${isEn ? 'Griffith G / Gc Ratio' : '能量釋放率比值 G / Gc'}</text>
    <rect x="330" y="88" width="180" height="28" fill="var(--ds-surface-2)" stroke="var(--ds-line)" stroke-width="1.5" rx="4"/>
    <rect x="332" y="90" width="${Math.max(4, Math.round(176 * gRatio))}" height="24" fill="${gRatio >= 1 ? 'var(--ds-status-err)' : 'var(--ds-wafer)'}" rx="3"/>
    <text x="420" y="146" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">${(gRatio * 100).toFixed(0)}% ${isEn ? 'of Critical Gc' : '臨界剝落能量'}</text>
    <text x="420" y="196" text-anchor="middle" font-size="12" fill="var(--ds-paper-slate)">${esc(mapEnum(ENUMS.filmRisk, risk.riskLevel, isEn))}</text>
  `, isEn ? 'Wafer stress curvature and Griffith delamination check' : '薄膜應力彎曲與脫層安全指標');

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
  const p1x = 45 + (iedf.energyPeaks[0] / maxE) * 230;
  const p2x = 45 + (iedf.energyPeaks[1] / maxE) * 230;
  const topW = 48;
  const bowW = Math.min(82, topW * (harc.bowCdNm / 60));
  const botW = Math.max(18, topW * (harc.bottomCdNm / 60));
  const cx = 430;

  const svg = svgBox(`
    <rect x="0" y="0" width="560" height="230" fill="var(--ds-paper)" rx="6"/>
    <text x="160" y="25" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">${isEn ? 'Bimodal IEDF Energy Spectrum' : '離子能量雙峰分佈 (IEDF)'}</text>
    <line x1="45" y1="185" x2="275" y2="185" stroke="var(--ds-paper-border)" stroke-width="1.5"/>
    <path d="M 45,185 L ${Math.max(45, p1x - 16).toFixed(1)},185 L ${p1x.toFixed(1)},64 L ${((p1x + p2x) / 2).toFixed(1)},162 L ${p2x.toFixed(1)},64 L ${Math.min(275, p2x + 16).toFixed(1)},185 L 275,185" fill="var(--ds-surface-tint)" stroke="var(--ds-silicon)" stroke-width="2.2"/>
    <text x="160" y="210" text-anchor="middle" font-size="12" fill="var(--ds-paper-slate)">ΔE = ${iedf.deltaE} eV</text>
    <text x="430" y="25" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">${isEn ? `HARC Profile (AR ${s.aspectRatio}:1)` : `深孔輪廓（深寬比 ${s.aspectRatio}:1）`}</text>
    <rect x="340" y="48" width="180" height="138" fill="var(--ds-mat-oxide-fill)" stroke="var(--ds-mat-oxide-line)" stroke-width="1.5"/>
    <path d="M ${cx - topW / 2},48 Q ${cx - bowW / 2},105 ${cx - botW / 2},186 L ${cx + botW / 2},186 Q ${cx + bowW / 2},105 ${cx + topW / 2},48 Z" fill="var(--ds-paper)" stroke="var(--ds-paper-ink)" stroke-width="1.5"/>
    <text x="430" y="210" text-anchor="middle" font-size="12" fill="var(--ds-paper-slate)">${isEn ? `Bow ${harc.bowCdNm} / Bot ${harc.bottomCdNm} nm` : `弓寬 ${harc.bowCdNm} / 底寬 ${harc.bottomCdNm} nm`}</text>
  `, isEn ? 'IEDF spectrum and HARC trench profile' : 'IEDF 能譜與深孔蝕刻輪廓');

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
  const points = IMPLANT_PROFILE_DATA.calculateImplantProfile(s.dopantId, s.energyKeV, dose, s.hasPai, maxDepth);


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

  const polyPts = points.map(pt => {
    const x = 60 + (pt.depthNm / maxDepth) * 460;
    const normLog = Math.max(0, Math.min(1, (pt.concentrationLog10 - 14) / 8));
    const y = 185 - normLog * 140;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');
  const xjX = 60 + ((xj || 0) / maxDepth) * 460;
  const xjMark = xj === null ? '' : `
    <line x1="${xjX.toFixed(1)}" y1="45" x2="${xjX.toFixed(1)}" y2="185" stroke="var(--ds-accent)" stroke-width="2" stroke-dasharray="5 4"/>
    <text x="${(xjX > 430 ? xjX - 6 : xjX + 6).toFixed(1)}" y="62" text-anchor="${xjX > 430 ? 'end' : 'start'}" font-size="12" font-weight="700" fill="var(--ds-amber-rule)">Xj=${xj}nm</text>`;

  const svg = svgBox(`
    <rect x="0" y="0" width="560" height="230" fill="var(--ds-paper)" rx="6"/>
    <line x1="60" y1="185" x2="520" y2="185" stroke="var(--ds-paper-border)" stroke-width="1.5"/>
    <line x1="60" y1="45" x2="60" y2="185" stroke="var(--ds-paper-border)" stroke-width="1.5"/>
    <polyline points="${polyPts}" fill="none" stroke="var(--ds-silicon)" stroke-width="2.5"/>
    ${xjMark}
    <text x="290" y="25" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">${isEn ? 'Log10 Dopant Concentration vs. Silicon Depth' : '摻雜濃度對數隨矽深度分佈曲線'}</text>
    <text x="290" y="212" text-anchor="middle" font-size="12" fill="var(--ds-paper-slate)">${isEn ? `Depth into Silicon (0 – ${maxDepth} nm)` : `矽晶圓深度（0 – ${maxDepth} nm）`}</text>
  `, isEn ? 'Ion implantation depth profile' : '離子佈植深度濃度曲線');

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
  const dishPx = Math.min(26, topo.dishingNm * 0.28);
  const eroPx = Math.min(20, topo.erosionNm * 0.25);
  const tracePts = [];
  for (let t = 0; t <= 120; t += 6) {
    const tr = CMP_MECHANICS_DATA.simulateEddyCurrentTrace(film.initialNm, t, mrr.mrrNmMin);
    const x = 315 + (t / 120) * 215;
    const y = 185 - traceLevel(tr) * 135;
    tracePts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  const side = `var(--ds-mat-${oxide ? 'si' : 'oxide'}`;
  const fillMat = `var(--ds-mat-${oxide ? 'oxide' : 'cu'}`;
  const dotX = 315 + (s.polishTimeSec / 120) * 215;
  const dotY = 185 - traceLevel(epd) * 135;

  const svg = svgBox(`
    <rect x="0" y="0" width="560" height="230" fill="var(--ds-paper)" rx="6"/>
    <text x="145" y="25" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">${oxide ? (isEn ? 'STI Trench Dishing Profile' : 'STI 溝槽碟化剖面') : (isEn ? 'Dishing & Erosion Profile' : '銅線碟化與介電侵蝕剖面')}</text>
    <rect x="30" y="80" width="55" height="95" fill="${side}-fill)" stroke="${side}-line)" stroke-width="1.5"/>
    <rect x="205" y="80" width="55" height="95" fill="${side}-fill)" stroke="${side}-line)" stroke-width="1.5"/>
    <path d="M 85,${(80 + eroPx).toFixed(1)} Q 145,${(80 + eroPx + dishPx).toFixed(1)} 205,${(80 + eroPx).toFixed(1)} L 205,175 L 85,175 Z" fill="${fillMat}-fill)" stroke="${fillMat}-line)" stroke-width="1.5"/>
    <text x="145" y="210" text-anchor="middle" font-size="12" fill="var(--ds-paper-slate)">${isEn ? `Dishing ${topo.dishingNm} nm` : `碟化深度 ${topo.dishingNm} nm`}</text>
    <text x="422" y="25" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">${film.eddy ? (isEn ? 'Eddy Current EPD Trace' : '渦電流終點偵測波形') : (isEn ? `Film Remaining (${film.initialNm} nm at start)` : `殘餘膜厚（起始 ${film.initialNm} nm）`)}</text>
    <line x1="315" y1="185" x2="530" y2="185" stroke="var(--ds-paper-border)" stroke-width="1.5"/>
    <line x1="315" y1="50" x2="315" y2="185" stroke="var(--ds-paper-border)" stroke-width="1.5"/>
    <polyline points="${tracePts.join(' ')}" fill="none" stroke="var(--ds-wafer)" stroke-width="2.5"/>
    <circle cx="${dotX.toFixed(1)}" cy="${dotY.toFixed(1)}" r="5.5" fill="var(--ds-accent)" stroke="var(--ds-paper-ink)" stroke-width="1.5"/>
    <text x="422" y="210" text-anchor="middle" font-size="12" fill="var(--ds-paper-slate)">${isEn ? 'Polish Time (0–120 s)' : '研磨時間（0–120 秒）'}</text>
  `, isEn ? 'CMP dishing profile and endpoint trace' : 'CMP 碟化剖面與終點波形');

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

  const bars = CONTAMINATION_MONITOR_DATA.metalsTxrfSpec.map((spec, idx) => {
    const valE9 = s.metals[spec.element];
    const limitE9 = spec.specThreshold / 1e9;
    const x = 62 + idx * 78;
    const h = Math.min(130, (valE9 / 6.0) * 130);
    const limY = 185 - Math.min(130, (limitE9 / 6.0) * 130);
    const over = valE9 > limitE9;
    return `
      <rect x="${x}" y="${(185 - h).toFixed(1)}" width="38" height="${h.toFixed(1)}" fill="${over ? 'var(--ds-status-err)' : 'var(--ds-silicon)'}" rx="3"/>
      <line x1="${x - 6}" y1="${limY.toFixed(1)}" x2="${x + 44}" y2="${limY.toFixed(1)}" stroke="var(--ds-accent)" stroke-width="2" stroke-dasharray="4 3"/>
      <text x="${x + 19}" y="206" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">${esc(spec.element)}</text>
    `;
  }).join('');

  const svg = svgBox(`
    <rect x="0" y="0" width="560" height="230" fill="var(--ds-paper)" rx="6"/>
    <text x="280" y="25" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">${isEn ? 'TXRF Surface Metals vs. Spec Limits (×10⁹ atoms/cm²)' : 'TXRF 表面金屬離子濃度與規格上限對照（×10⁹ atoms/cm²）'}</text>
    <line x1="45" y1="185" x2="530" y2="185" stroke="var(--ds-paper-border)" stroke-width="1.5"/>
    ${bars}
  `, isEn ? 'TXRF surface metal concentration bar chart' : 'TXRF 表面金屬離子濃度條狀圖');

  return `${controls}${kpis}${svg}`;
}

// ---------------------------------------------------------------------------
// 10. Process Stack Visualizer
// ---------------------------------------------------------------------------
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

  const totalH = step.layers.reduce((acc, l) => acc + l.height, 0) || 1;
  let curY = 48;
  const drawableH = 148;
  const layerRects = step.layers.map(layer => {
    const h = Math.max(24, (layer.height / totalH) * drawableH);
    const y = curY;
    curY += h;
    const label = isEn ? layer.nameEn : layer.nameZh;
    return `
      <rect x="65" y="${y.toFixed(1)}" width="430" height="${h.toFixed(1)}" fill="${esc(layer.color)}" stroke="${esc(layer.stroke)}" stroke-width="1.5" rx="3"/>
      <text x="280" y="${(y + h / 2 + 5).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">${esc(label)}</text>
    `;
  }).join('');

  const svg = svgBox(`
    <rect x="0" y="0" width="560" height="230" fill="var(--ds-paper)" rx="6"/>
    <text x="280" y="25" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">${esc(isEn ? `Step ${step.stepNum}/${arch.steps.length}: ${step.nameEn}` : `第 ${step.stepNum}/${arch.steps.length} 步：${step.nameZh}`)}</text>
    ${layerRects}
  `, isEn ? step.nameEn : step.nameZh);

  const info = kpiGridHtml([
    { label: isEn ? 'Module Operation' : '製程動作類型', value: mapEnum(ENUMS.stackAction, step.action, isEn), note: isEn ? arch.titleEn : arch.titleZh, tone: 'accent' },
    { label: isEn ? 'Physical Stack Description' : '微觀結構與物理解析', value: isEn ? step.nameEn : step.nameZh, note: isEn ? step.descriptionEn : step.descriptionZh }
  ]);

  return `${controls}${svg}${info}`;
}

// ---------------------------------------------------------------------------
// 11. 16 Wafer Defect Patterns
// ---------------------------------------------------------------------------
function renderDefectSvgDots(id) {
  const cx = 140;
  const cy = 115;
  const R = 82;
  const pts = [];
  if (id === 'ring') {
    for (let a = 0; a < 24; a++) {
      const th = (a / 24) * Math.PI * 2;
      pts.push([cx + 52 * Math.cos(th), cy + 52 * Math.sin(th)]);
    }
  } else if (id === 'donut') {
    for (let a = 0; a < 28; a++) {
      const th = (a / 28) * Math.PI * 2;
      pts.push([cx + 40 * Math.cos(th), cy + 40 * Math.sin(th)]);
      pts.push([cx + 60 * Math.cos(th + 0.1), cy + 60 * Math.sin(th + 0.1)]);
    }
  } else if (id === 'scratch') {
    for (let i = -10; i <= 10; i++) pts.push([cx + i * 5.2, cy - 18 + i * i * 0.35]);
  } else if (id === 'edge_ring' || id === 'edge_exclusion') {
    for (let a = 0; a < 30; a++) {
      const th = (a / 30) * Math.PI * 2;
      pts.push([cx + 73 * Math.cos(th), cy + 73 * Math.sin(th)]);
    }
  } else if (id === 'center') {
    for (let r = 0; r <= 24; r += 8) {
      for (let a = 0; a < Math.max(1, r); a++) {
        const th = (a / Math.max(1, r)) * Math.PI * 2;
        pts.push([cx + r * Math.cos(th), cy + r * Math.sin(th)]);
      }
    }
  } else if (id === 'cluster' || id === 'hotspot') {
    for (let i = 0; i < 16; i++) {
      pts.push([cx + 32 + Math.cos(i * 1.7) * 18, cy - 22 + Math.sin(i * 2.1) * 16]);
    }
  } else if (id === 'repeat_die' || id === 'grid_shot') {
    for (let gx = -54; gx <= 54; gx += 27) {
      for (let gy = -54; gy <= 54; gy += 27) {
        if (gx * gx + gy * gy < R * R - 100) pts.push([cx + gx, cy + gy]);
      }
    }
  } else if (id === 'radial' || id === 'streak') {
    for (let k = 0; k < 6; k++) {
      const th = (k / 6) * Math.PI * 2 + (id === 'streak' ? 0.3 : 0);
      for (let r = 20; r <= 72; r += 13) pts.push([cx + r * Math.cos(th), cy + r * Math.sin(th)]);
    }
  } else if (id === 'slip_line') {
    for (let i = -8; i <= 8; i++) {
      pts.push([cx + i * 7, cy + i * 7]);
      pts.push([cx + 22 + i * 5, cy - 18 + i * 5]);
    }
  } else if (id === 'checkerboard') {
    for (let gx = -56; gx <= 56; gx += 16) {
      for (let gy = -56; gy <= 56; gy += 16) {
        if (((gx + gy) / 16) % 2 === 0 && gx * gx + gy * gy < (R - 8) * (R - 8)) pts.push([cx + gx, cy + gy]);
      }
    }
  } else {
    for (let i = 1; i <= 26; i++) {
      const th = i * 2.39996;
      const r = Math.sqrt(i / 26) * (R - 10);
      pts.push([cx + r * Math.cos(th), cy + r * Math.sin(th)]);
    }
  }
  return pts.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.4" fill="${id === 'haze' ? 'var(--ds-accent)' : 'var(--ds-status-err)'}" fill-opacity="0.88"/>`).join('');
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
          <span class="labs-pattern-name">${esc(isEn ? p.nameEn : p.nameZh)}</span>
          <span class="labs-pattern-cat">${esc(isEn ? p.categoryEn : p.categoryZh)}</span>
        </button>
      `).join('')}
    </div>
  `;

  const svg = svgBox(`
    <rect x="0" y="0" width="560" height="230" fill="var(--ds-paper)" rx="6"/>
    <circle cx="130" cy="112" r="82" fill="var(--ds-surface-2)" stroke="var(--ds-paper-border)" stroke-width="2"/>
    <path d="M 124 193 L 130 185 L 136 193" fill="none" stroke="var(--ds-paper-ink)" stroke-width="1.5"/>
    <g transform="translate(-10, -3)">${renderDefectSvgDots(current.id)}</g>
    <text x="130" y="216" text-anchor="middle" font-size="12" font-weight="600" fill="var(--ds-paper-slate)">${isEn ? '300mm Synthetic Wafer Map' : '300mm 晶圓缺陷空間分佈'}</text>
    <text x="246" y="44" font-size="14" font-weight="700" fill="var(--ds-paper-ink)">${esc(fitSvgText(fullName, 29))}</text>
    <text x="246" y="72" font-size="13" font-weight="600" fill="var(--ds-silicon-ink)">${esc(fitSvgText(fullCat, 31))}</text>
    <text x="246" y="102" font-size="13" fill="var(--ds-paper-slate)">${esc(fitSvgText(shortSpc, 31))}</text>
    <text x="246" y="134" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">${isEn ? 'Suspect Tools:' : '優先排查機台：'}</text>
    <text x="246" y="158" font-size="12" fill="var(--ds-paper-slate)">${esc(fitSvgText(modules[0] || '', 34))}</text>
    <text x="246" y="180" font-size="12" fill="var(--ds-paper-slate)">${esc(fitSvgText(modules[1] || '', 34))}</text>
    <text x="246" y="202" font-size="12" fill="var(--ds-paper-slate)">${esc(fitSvgText(modules[2] || '', 34))}</text>
  `, fullName);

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
  const linePts = [];
  const bars = pareto.rows.map((r, idx) => {
    const x = 52 + idx * 60;
    const h = Math.max(6, (r.count / maxCount) * 128);
    const cumY = 180 - (r.cumPct / 100) * 128;
    linePts.push(`${x + 20},${cumY.toFixed(1)}`);
    return `
      <rect x="${x}" y="${(180 - h).toFixed(1)}" width="36" height="${h.toFixed(1)}" fill="${r.isVitalFew ? 'var(--ds-silicon)' : 'var(--ds-line)'}" rx="2"/>
      <text x="${x + 18}" y="200" text-anchor="middle" font-size="12" fill="var(--ds-paper-ink)">#${r.rank}</text>
    `;
  }).join('');
  const y80 = 180 - 0.8 * 128;

  const svg = svgBox(`
    <rect x="0" y="0" width="560" height="230" fill="var(--ds-paper)" rx="6"/>
    <text x="280" y="24" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">${isEn ? 'Defect Pareto Combo Chart (Vital Few <= 80%)' : '缺陷柏拉圖與 80/20 關鍵累積曲線'}</text>
    <line x1="42" y1="180" x2="532" y2="180" stroke="var(--ds-paper-border)" stroke-width="1.5"/>
    <line x1="42" y1="${y80.toFixed(1)}" x2="532" y2="${y80.toFixed(1)}" stroke="var(--ds-accent)" stroke-width="1.5" stroke-dasharray="5 4"/>
    ${bars}
    <polyline points="${linePts.join(' ')}" fill="none" stroke="var(--ds-accent)" stroke-width="2.5"/>
    <text x="526" y="${(y80 - 6).toFixed(1)}" text-anchor="end" font-size="12" font-weight="700" fill="var(--ds-amber-rule)">80%</text>
  `, isEn ? 'Defect Pareto chart' : '缺陷柏拉圖複合圖');

  return `${controls}${kpis}${svg}`;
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

  const dots = pts.map(pt => {
    const sx = 130 + pt.x * 0.56;
    const sy = 115 + pt.y * 0.56;
    const ratio = (pt.val - p.lsl) / Math.max(1e-6, p.usl - p.lsl);
    const fill = pt.isOos ? 'var(--ds-status-err)' : ratio > 0.72 ? 'var(--ds-accent)' : ratio < 0.28 ? 'var(--ds-wafer)' : 'var(--ds-silicon)';
    return `<circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="5" fill="${fill}" stroke="var(--ds-paper)" stroke-width="1"/>`;
  }).join('');

  const span = Math.max(1e-6, p.usl - p.lsl);
  const bx = v => Math.max(290, Math.min(525, 295 + ((Number(v) - p.lsl) / span) * 220));
  const minX = bx(stats.min), q1X = bx(stats.q1), medX = bx(stats.median), q3X = bx(stats.q3), maxX = bx(stats.max);

  const svg = svgBox(`
    <rect x="0" y="0" width="560" height="230" fill="var(--ds-paper)" rx="6"/>
    <text x="130" y="24" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">${isEn ? '49-Point Wafer Heatmap' : '49 點晶圓電性熱圖'}</text>
    <circle cx="130" cy="115" r="82" fill="var(--ds-surface-2)" stroke="var(--ds-paper-border)" stroke-width="1.8"/>
    ${dots}
    <text x="405" y="24" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">${isEn ? 'WAT Spec Boxplot' : '電性規格箱型分佈圖'}</text>
    <line x1="295" y1="68" x2="295" y2="164" stroke="var(--ds-status-err)" stroke-width="1.5" stroke-dasharray="4 3"/>
    <line x1="515" y1="68" x2="515" y2="164" stroke="var(--ds-status-err)" stroke-width="1.5" stroke-dasharray="4 3"/>
    <line x1="${minX.toFixed(1)}" y1="115" x2="${maxX.toFixed(1)}" y2="115" stroke="var(--ds-paper-ink)" stroke-width="2"/>
    <rect x="${q1X.toFixed(1)}" y="92" width="${Math.max(6, q3X - q1X).toFixed(1)}" height="46" fill="var(--ds-surface-tint)" stroke="var(--ds-silicon)" stroke-width="2" rx="3"/>
    <line x1="${medX.toFixed(1)}" y1="92" x2="${medX.toFixed(1)}" y2="138" stroke="var(--ds-accent)" stroke-width="3"/>
    <text x="295" y="186" text-anchor="middle" font-size="12" fill="var(--ds-status-err-ink)">LSL ${p.lsl}</text>
    <text x="515" y="186" text-anchor="middle" font-size="12" fill="var(--ds-status-err-ink)">USL ${p.usl}</text>
  `, isEn ? 'WAT heatmap and boxplot' : 'WAT 晶圓熱圖與箱型圖');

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

  const maxYrs = Math.max(20, Math.min(40, res.projectedLifeYears * 1.2));
  const barW = Math.min(420, (res.projectedLifeYears / maxYrs) * 420);
  const thrX = 65 + (10 / maxYrs) * 420;

  const svg = svgBox(`
    <rect x="0" y="0" width="560" height="230" fill="var(--ds-paper)" rx="6"/>
    <text x="280" y="28" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">${isEn ? 'Projected Field Lifetime vs. 10-Year Teaching Gate' : '正常操作壽命外推與 10 年教學門檻'}</text>
    <rect x="65" y="88" width="420" height="42" fill="var(--ds-surface-2)" stroke="var(--ds-line)" stroke-width="1.5" rx="4"/>
    <rect x="67" y="90" width="${Math.max(8, barW).toFixed(1)}" height="38" fill="${res.passes10YearRequirement ? 'var(--ds-wafer)' : 'var(--ds-status-err)'}" rx="3"/>
    <line x1="${thrX.toFixed(1)}" y1="68" x2="${thrX.toFixed(1)}" y2="152" stroke="var(--ds-accent)" stroke-width="2.5" stroke-dasharray="5 3"/>
    <text x="${thrX.toFixed(1)}" y="58" text-anchor="middle" font-size="12" font-weight="700" fill="var(--ds-amber-rule)">${isEn ? '10 yr Gate' : '10 年門檻'}</text>
    <text x="280" y="180" text-anchor="middle" font-size="14" font-weight="700" fill="var(--ds-paper-ink)">${res.projectedLifeYears} ${isEn ? 'Years Projected' : '年預估壽命'}</text>
  `, isEn ? 'Projected lifetime chart' : '可靠度壽命外推比較圖');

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

  const mCost = Number(res.monolithic.totalCost);
  const cCost = Number(res.chiplet.totalCost);
  const maxC = Math.max(100, mCost, cCost);
  const mH = (mCost / maxC) * 125;
  const cH = (cCost / maxC) * 125;

  const svg = svgBox(`
    <rect x="0" y="0" width="560" height="230" fill="var(--ds-paper)" rx="6"/>
    <text x="280" y="25" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">${isEn ? 'Total Module Cost: Monolithic vs. Chiplet STCO' : '單晶片與小晶片異質整合單位總成本比較'}</text>
    <line x1="70" y1="180" x2="490" y2="180" stroke="var(--ds-paper-border)" stroke-width="1.5"/>
    <rect x="145" y="${(180 - mH).toFixed(1)}" width="90" height="${mH.toFixed(1)}" fill="var(--ds-slate)" rx="4"/>
    <text x="190" y="${(172 - mH).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">$${res.monolithic.totalCost}</text>
    <text x="190" y="205" text-anchor="middle" font-size="13" font-weight="600" fill="var(--ds-paper-slate)">${isEn ? 'Monolithic SoC' : '單晶片 SoC'}</text>
    <rect x="325" y="${(180 - cH).toFixed(1)}" width="90" height="${cH.toFixed(1)}" fill="var(--ds-silicon)" rx="4"/>
    <text x="370" y="${(172 - cH).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-silicon-ink)">$${res.chiplet.totalCost}</text>
    <text x="370" y="205" text-anchor="middle" font-size="13" font-weight="600" fill="var(--ds-paper-slate)">${isEn ? `Chiplet (${s.computeChiplets}+1)` : `小晶片 (${s.computeChiplets}+1)`}</text>
  `, isEn ? 'STCO monolithic vs chiplet cost comparison' : 'STCO 單晶片與小晶片成本比較圖');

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
  const yMid = 122 + bend;
  const gaugePct = Math.min(1, Math.abs(res.warpageUm) / (limit * 1.6));

  const svg = svgBox(`
    <rect x="0" y="0" width="560" height="230" fill="var(--ds-paper)" rx="6"/>
    <text x="165" y="25" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">${isEn ? 'Bent Package Cross-Section' : '封裝體熱應力翹曲示意'}</text>
    <path d="M 45,122 Q 165,${yMid.toFixed(1)} 285,122" fill="none" stroke="var(--ds-silicon)" stroke-width="12" stroke-linecap="round"/>
    <path d="M 75,112 Q 165,${(yMid - 10).toFixed(1)} 255,112" fill="none" stroke="var(--ds-mat-si-line)" stroke-width="7" stroke-linecap="round"/>
    <text x="165" y="198" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">${esc(shapeText)} (${res.warpageUm} µm)</text>
    <text x="430" y="25" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">${isEn ? `Deflection vs. ${limit} µm Limit` : `翹曲量對 ${limit} µm 上限`}</text>
    <rect x="340" y="96" width="180" height="26" fill="var(--ds-surface-2)" stroke="var(--ds-line)" stroke-width="1.5" rx="4"/>
    <rect x="342" y="98" width="${Math.max(6, Math.round(176 * gaugePct))}" height="22" fill="${res.isReflowRisk ? 'var(--ds-status-err)' : 'var(--ds-wafer)'}" rx="3"/>
    <line x1="452.5" y1="80" x2="452.5" y2="138" stroke="var(--ds-accent)" stroke-width="2" stroke-dasharray="4 3"/>
    <text x="452" y="156" text-anchor="middle" font-size="12" font-weight="700" fill="var(--ds-amber-rule)">${limit} µm</text>
  `, isEn ? 'Package warpage cross-section' : '封裝熱翹曲剖面與上限指標');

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
        const span = Math.max(1e-5, pt.maxLimit - pt.minLimit);
        const pct = Math.max(5, Math.min(100, ((pt.currentVal - pt.minLimit) / span) * 100));
        return `
          <div class="labs-telemetry-card ${pt.isAlarm ? 'is-alarm' : ''}">
            <div class="labs-telemetry-head">
              <strong>${esc(isEn ? pt.nameEn : pt.nameZh)}</strong>
              <span class="labs-status-badge is-${esc(pt.status)}">${esc(mapEnum(ENUMS.facilityPoint, pt.status, isEn))}</span>
            </div>
            <div class="labs-telemetry-val">${esc(pt.currentVal)} <small>${esc(pt.unit)}</small></div>
            <div class="labs-meter-track"><div class="labs-meter-fill ${pt.isAlarm ? 'is-alarm' : ''}" style="width: ${pct.toFixed(1)}%"></div></div>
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

  return `${controls}${table}${batchCards}`;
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

  const maxCt = Math.max(5, ...res.curvePoints.map(pt => pt.totalCycleTimeHr));
  const poly = res.curvePoints.map(pt => {
    const x = 60 + ((pt.u - 0.1) / 0.86) * 460;
    const y = 185 - Math.min(1, pt.totalCycleTimeHr / maxCt) * 140;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');
  const curX = 60 + ((res.utilization - 0.1) / 0.86) * 460;
  const curY = 185 - Math.min(1, res.totalCycleTimeHr / maxCt) * 140;

  const svg = svgBox(`
    <rect x="0" y="0" width="560" height="230" fill="var(--ds-paper)" rx="6"/>
    <text x="290" y="25" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">${isEn ? 'Kingman Hockey-Stick Cycle Time Curve' : 'Kingman 稼動率與週期時間曲棍球棒曲線'}</text>
    <line x1="60" y1="185" x2="520" y2="185" stroke="var(--ds-paper-border)" stroke-width="1.5"/>
    <line x1="60" y1="45" x2="60" y2="185" stroke="var(--ds-paper-border)" stroke-width="1.5"/>
    <polyline points="${poly}" fill="none" stroke="var(--ds-silicon)" stroke-width="2.5"/>
    <circle cx="${curX.toFixed(1)}" cy="${curY.toFixed(1)}" r="6" fill="var(--ds-accent)" stroke="var(--ds-paper-ink)" stroke-width="1.5"/>
    <text x="290" y="212" text-anchor="middle" font-size="12" fill="var(--ds-paper-slate)">${isEn ? 'Tool Utilization (10% – 96%)' : '機台稼動率（10% – 96%）'}</text>
  `, isEn ? 'Kingman queueing cycle time curve' : 'Kingman 排隊理論週期曲線');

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

  const snH = Math.max(22, Math.min(64, (cons.residualSolderUm / Math.max(1, s.bumpHeightUm)) * 64));
  const cu6H = Math.max(22, Math.min(48, (imc.cu6sn5Um / Math.max(1, s.bumpHeightUm)) * 60));
  const cu3H = Math.max(14, Math.min(28, (imc.cu3snUm / Math.max(1, s.bumpHeightUm)) * 42));
  const imcH = cu6H + cu3H;

  const stackSvg = solderless ? `
    <rect x="75" y="50" width="140" height="66" fill="var(--ds-mat-cu-fill)" stroke="var(--ds-mat-cu-line)" stroke-width="1.5"/>
    <rect x="75" y="116" width="140" height="66" fill="var(--ds-mat-cu-fill)" stroke="var(--ds-mat-cu-line)" stroke-width="1.5"/>
    <text x="145" y="88" text-anchor="middle" font-size="12" font-weight="700" fill="var(--ds-paper-ink)">${isEn ? 'Top Cu pad' : '上晶片銅墊'}</text>
    <text x="145" y="154" text-anchor="middle" font-size="12" font-weight="700" fill="var(--ds-paper-ink)">${isEn ? 'Bottom Cu pad' : '下晶片銅墊'}</text>
    <text x="145" y="206" text-anchor="middle" font-size="12" fill="var(--ds-paper-slate)">${isEn ? 'Bonded face to face, no solder' : '面對面直接鍵合，沒有錫'}</text>` : `
    <rect x="75" y="42" width="140" height="${snH.toFixed(1)}" fill="var(--ds-slate)" fill-opacity="0.22" stroke="var(--ds-paper-border)" stroke-width="1.5"/>
    <text x="145" y="${(42 + snH / 2 + 4).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="600" fill="var(--ds-paper-ink)">Sn-Ag (${cons.residualSolderUm} µm)</text>
    <rect x="75" y="${(42 + snH).toFixed(1)}" width="140" height="${cu6H.toFixed(1)}" fill="var(--ds-amber-tint)" stroke="var(--ds-accent)" stroke-width="1.5"/>
    <text x="145" y="${(42 + snH + cu6H / 2 + 4).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="600" fill="var(--ds-paper-ink)">${phaseA}</text>
    <rect x="75" y="${(42 + snH + cu6H).toFixed(1)}" width="140" height="${cu3H.toFixed(1)}" fill="var(--ds-surface-tint)" stroke="var(--ds-silicon)" stroke-width="1.5"/>
    <rect x="75" y="${(42 + snH + imcH).toFixed(1)}" width="140" height="28" fill="var(--ds-mat-cu-fill)" stroke="var(--ds-mat-cu-line)" stroke-width="1.5"/>
    <text x="145" y="${(42 + snH + imcH + 18).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="700" fill="var(--ds-paper-ink)">Cu Pillar</text>`;

  const curvePts = [];
  const maxImc = Math.max(3, IMC_GROWTH_DATA.calculateImcThickness(s.tempC, 1000, s.metallurgyId, s.initialImcUm).imcThicknessUm);
  for (let hr = 0; hr <= 1000; hr += 50) {
    const val = IMC_GROWTH_DATA.calculateImcThickness(s.tempC, hr, s.metallurgyId, s.initialImcUm).imcThicknessUm;
    const x = 315 + (hr / 1000) * 215;
    const y = 192 - (val / maxImc) * 134;
    curvePts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }

  const svg = svgBox(`
    <rect x="0" y="0" width="560" height="240" fill="var(--ds-paper)" rx="6"/>
    <text x="145" y="24" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">${solderless ? (isEn ? 'Cu-Cu Direct Bond' : '銅對銅直接鍵合') : (isEn ? 'Micro-Bump IMC Stack' : '微凸塊 IMC 層疊結構')}</text>
    ${stackSvg}
    <text x="422" y="24" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ds-paper-ink)">${isEn ? '√t IMC Growth Curve' : '√t 介金屬化合物生長曲線'}</text>
    <line x1="315" y1="192" x2="530" y2="192" stroke="var(--ds-paper-border)" stroke-width="1.5"/>
    <line x1="315" y1="58" x2="315" y2="192" stroke="var(--ds-paper-border)" stroke-width="1.5"/>
    <polyline points="${curvePts.join(' ')}" fill="none" stroke="var(--ds-silicon)" stroke-width="2.5"/>
    <text x="422" y="218" text-anchor="middle" font-size="12" fill="var(--ds-paper-slate)">${isEn ? 'Aging Time (0–1000 hr)' : '老化時間（0–1000 小時）'}</text>
  `, isEn ? 'IMC micro-bump cross-section and growth curve' : '微凸塊 IMC 剖面與生長曲線', '0 0 560 240');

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
