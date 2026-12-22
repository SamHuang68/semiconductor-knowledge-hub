/**
 * data/curve-plotter.js
 * 物理速算器 2D 靈敏度曲線繪圖儀 (Parametric Sensitivity Curve Plotter)
 * 50 輪深度工程優化 Stage 9 (Rounds 41–45)
 * 
 * 支援純前端輕量 SVG 座標繪圖，隨變數滑桿即時計算二維物理響應曲線，
 * 並繪製當前作業點 (Operating Point Cursor) 與無塵室高對比網格。
 */

/**
 * 逃逸 HTML 特殊字符
 * @param {string} str
 * @returns {string}
 */
function escapeXml(str) {
  if (typeof str !== 'string') return String(str || '');
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/**
 * 物理曲線定義與動態求值
 */
/**
 * CH10 teaching ratio, not a calibrated lifetime prediction.
 * Fixed reference: Jref = 2 MA/cm², Tref = 105°C; n = 2, Ea = 0.9 eV.
 * Inputs follow the calculator's positive-current and temperature ranges.
 */
export function relativeEmLifetime(currentJ, tempC) {
  const kB = 8.617e-5; // eV/K
  const referenceJ = 2;
  const referenceT = 105 + 273.15; // K, fixed as the operating temperature varies
  const temperature = tempC + 273.15;
  return Math.pow(referenceJ / currentJ, 2)
    * Math.exp((0.9 / kB) * (1 / temperature - 1 / referenceT));
}

/** CH17: normal-distribution teaching estimate, not calibrated defect data.
 * erfc approximation evaluates the small tail directly to avoid 1-CDF cancellation.
 * Independent reference cases cover central, offset and six-sigma tails.
 */
function normalTail(z) {
  if (z === 0) return 0.5;
  const x = Math.abs(z) / Math.SQRT2;
  const t = 1 / (1 + 0.5 * x);
  const erfc = t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
  return z > 0 ? 0.5 * erfc : 1 - 0.5 * erfc;
}

export function normalDefectPpm(p) {
  if (![p.usl, p.lsl, p.mean, p.sigma].every(Number.isFinite) || p.sigma <= 0 || p.usl <= p.lsl) return NaN;
  const below = normalTail((p.mean - p.lsl) / p.sigma);
  const above = normalTail((p.usl - p.mean) / p.sigma);
  return Math.max(0, Math.min(1, below + above)) * 1e6;
}

/*
 * CH04–CH08、CH21：結果卡（calculators-data.js）與曲線共用同一組算式。
 * 刻意不設預設值：參數名稱對不上時算不出數值，關卡會直接擋下，不會靜默畫出另一套數字。
 */
/** CH04 Rayleigh 焦深 (nm)。 */
export const depthOfFocus = p => p.k2 * (p.wavelength / (p.na * p.na));

/** CH05 Arrhenius 沉積速率 (nm/min)；temp 為 °C。 */
export function depositionRate(p) {
  const kB = 8.617333262e-5; // eV / K
  return p.a * Math.exp(-p.ea / (kB * (p.temp + 273.15)));
}

/** CH06 ARDE：深孔底部相對於表面的蝕刻率 (R/R₀)。 */
export const ardeLagFactor = p => 1 / (1 + p.beta * p.ar);

/** CH07 高斯教學近似：Rp、ΔRp (nm) 與峰值濃度 (cm⁻³)。 */
export function implantProfile(p) {
  let rpCoeff = 3.5, deltaCoeff = 1.2;
  if (p.ion === 1) { rpCoeff = 3.8; deltaCoeff = 1.5; }
  else if (p.ion === 3) { rpCoeff = 0.8; deltaCoeff = 0.3; }
  const Rp = rpCoeff * Math.pow(p.energy, 0.75); // nm
  const deltaRp = deltaCoeff * Math.pow(p.energy, 0.65); // nm
  const peakC = p.dose / (Math.sqrt(2 * Math.PI) * deltaRp * 1e-7);
  return { Rp, deltaRp, peakC };
}

/** CH08 Preston 移除率 (Å/min)。 */
export const prestonRemovalRate = p => p.kp * p.pressure * p.velocity;

/** CH21 面互連密度 (接點 / mm²)；pitch 為 µm。 */
export function interconnectDensity(p) {
  const pitchMm = p.pitch / 1000;
  return 1 / (pitchMm * pitchMm);
}

export const SENSITIVITY_CURVE_MODELS = {
  // Ch 04: Rayleigh 光學微影焦深 (DOF vs NA)
  ch04: {
    xLabelZh: '數值孔徑 (NA)',
    xLabelEn: 'Numerical Aperture (NA)',
    yLabelZh: '焦深 DOF (nm)',
    yLabelEn: 'Depth of Focus DOF (nm)',
    xMin: 0.25,
    xMax: 1.35,
    compute: (x, p) => depthOfFocus({ ...p, na: x }),
    getCurrentX: p => p.na
  },

  // Ch 05: Arrhenius 化學反應速率 (Rate vs Temperature)
  ch05: {
    xLabelZh: '沉積溫度 T (°C)',
    xLabelEn: 'Deposition Temperature T (°C)',
    yLabelZh: '沉積速率 (nm/min)',
    yLabelEn: 'Deposition Rate (nm/min)',
    xMin: 200,
    xMax: 900,
    logY: true, // 滑桿範圍內速率跨多個數量級，線性縱軸會把工作點壓在底部
    compute: (x, p) => depositionRate({ ...p, temp: x }),
    getCurrentX: p => p.temp
  },

  // Ch 06: ARDE 蝕刻寬深比延遲 (Etch Rate vs Aspect Ratio)
  ch06: {
    xLabelZh: '深寬比 (Aspect Ratio)',
    xLabelEn: 'Aspect Ratio (Depth/CD)',
    yLabelZh: '蝕刻率延遲係數 (R/R₀)',
    yLabelEn: 'Normalized Etch Rate (R/R₀)',
    xMin: 1,
    xMax: 60,
    compute: (x, p) => ardeLagFactor({ ...p, ar: x }),
    getCurrentX: p => p.ar
  },

  // Ch 07: LSS 高斯離子佈植縱深濃度 (Concentration vs Depth)
  ch07: {
    xLabelZh: '晶圓深度 x (nm)',
    xLabelEn: 'Wafer Depth x (nm)',
    yLabelZh: '摻雜濃度 C(x) (cm⁻³)',
    yLabelEn: 'Concentration C(x) (cm⁻³)',
    xMin: 0,
    xMax: 400, // 滑桿範圍內最深的硼 200 keV：Rp + 4ΔRp ≈ 390 nm
    compute: (x, p) => {
      const { Rp, deltaRp, peakC } = implantProfile(p);
      return peakC * Math.exp(-0.5 * ((x - Rp) / deltaRp) ** 2);
    },
    getCurrentX: p => implantProfile(p).Rp
  },

  // Ch 08: Preston CMP 研磨移除率 (Removal Rate vs Pressure)
  ch08: {
    xLabelZh: '下壓力 Pressure (psi)',
    xLabelEn: 'Down Force Pressure (psi)',
    yLabelZh: '研磨速率 RR (nm/min)',
    yLabelEn: 'Removal Rate RR (nm/min)',
    xMin: 0.5,
    xMax: 5.0,
    compute: (x, p) => prestonRemovalRate({ ...p, pressure: x }) / 10, // Å → nm
    getCurrentX: p => p.pressure
  },

  // Ch 10: Black 電遷移 MTTF 曲線 (MTTF vs Current Density)
  ch10: {
    xLabelZh: '電流密度 J (MA/cm²)',
    xLabelEn: 'Current Density J (MA/cm²)',
    yLabelZh: '相對模型壽命 L/Lref',
    yLabelEn: 'Relative modeled lifetime L/Lref',
    xMin: 0.5,
    xMax: 5.0,
    compute: (x, p) => relativeEmLifetime(x, p.tempC ?? 105),
    getCurrentX: p => p.currentJ ?? 2.0
  },

  // Ch 14: Relative dynamic power density teaching model, matching the calculator.
  // x = voltage ratio; kappa and fScale remain the current dimension/frequency ratios.
  // Uncalibrated: excludes leakage and does not predict TDP or cooling limits.
  ch14: {
    xLabelZh: '電壓比例 (V/Vref)',
    xLabelEn: 'Voltage ratio (V/Vref)',
    yLabelZh: '相對動態功耗密度',
    yLabelEn: 'Relative dynamic power density',
    xMin: 0.70,
    xMax: 1.0,
    compute: (x, p) => {
      const kappa = p.kappa ?? 0.70;
      // Same evaluation order as calculate(), including two-decimal boundary rounding.
      const powerDyn = kappa * (x * x) * (p.fScale ?? 1.15);
      return powerDyn / (kappa * kappa);
    },
    getCurrentX: p => p.vScale ?? 0.95
  },

  // Ch 16: Uncalibrated negative-binomial teaching curve; same inputs as the calculator.
  ch16: {
    xLabelZh: '缺陷密度 D (defects/cm²)',
    xLabelEn: 'Defect Density D (defects/cm²)',
    yLabelZh: '負二項模型良率 (%)',
    yLabelEn: 'Negative-binomial model yield (%)',
    xMin: 0.01,
    xMax: 0.50,
    compute: (x, p) => {
      const area = (p.area ?? 100) / 100; // mm² to cm², matching calculate().
      const alpha = p.clusterAlpha ?? 2.0;
      return Math.pow(1 + (x * area) / alpha, -alpha) * 100;
    },
    getCurrentX: p => p.d0 ?? 0.08
  },

  // Ch17: process-value normal density using the calculator's mean/sigma.
  ch17: {
    xLabelZh: '製程量測值 x (nm)',
    xLabelEn: 'Process Measurement x (nm)',
    yLabelZh: '常態密度 f(x) (1/nm)',
    yLabelEn: 'Normal Density f(x) (1/nm)',
    getRange: p => {
      const low = Math.min(p.lsl, p.mean - 4 * p.sigma);
      const high = Math.max(p.usl, p.mean + 4 * p.sigma);
      const padding = (high - low) * 0.05;
      return { xMin: low - padding, xMax: high + padding };
    },
    compute: (x, p) => Math.exp(-0.5 * ((x - p.mean) / p.sigma) ** 2) / (p.sigma * Math.sqrt(2 * Math.PI)),
    getCurrentX: p => p.mean
  },

  // Ch 21: 先進封裝 3D 互連密度 (Density vs Pitch)
  ch21: {
    xLabelZh: '凸塊間距 Pitch (µm)',
    xLabelEn: 'Interconnect Pitch (µm)',
    yLabelZh: '互連密度 (I/O / mm²)',
    yLabelEn: 'Interconnect Density (I/O / mm²)',
    xMin: 0.5,
    xMax: 150,
    logY: true, // 44 至 4×10⁶，線性縱軸看不出 10 µm 以上的差異
    compute: x => interconnectDensity({ pitch: x }),
    getCurrentX: p => p.pitch
  },

  // Ch 22: Weibull 浴缸故障率曲線 (Hazard Rate vs Lifetime)
  ch22: {
    xLabelZh: '時間 t（任意尺度）',
    xLabelEn: 'Time t (Arbitrary Scale)',
    yLabelZh: '失效強度（任意尺度）',
    yLabelEn: 'Hazard (Arbitrary Scale)',
    xMin: 0.1,
    xMax: 10,
    compute: x => {
      // 浴缸曲線合成：早期失效 (t^-0.6) + 隨機失效 (常數 0.2) + 磨損失效 (t^2.5 * 0.01)
      return (0.3 / Math.pow(x, 0.6)) + 0.15 + (0.012 * Math.pow(x, 2.4));
    },
    getCurrentX: p => p.testHours || 2.5
  }
};

/**
 * 繪製二維靈敏度曲線 SVG
 * @param {string} chId 章節模組 ID (例如 'ch04')
 * @param {Record<string, number>} params 目前滑桿參數鍵值
 * @param {'zh'|'en'} lang 介面語系
 * @param {number} [width=520] SVG 寬度；小於 520 時以窄版繪製，圖內字級加大
 * @param {number} [height=220] SVG 高度
 * @returns {string} 完整的 SVG 標記字串
 */
export function renderSensitivityPlot(chId, params = {}, lang = 'zh', width = 520, height = 210) {
  const model = SENSITIVITY_CURVE_MODELS[chId];
  if (!model) return '';
  if (chId === 'ch17' && !Number.isFinite(normalDefectPpm(params))) return `<p class="sensitivity-plot-invalid" role="status">${lang === 'en' ? 'Invalid example: require USL > LSL and positive standard deviation.' : '示例無效：須 USL > LSL 且標準差為正。'}</p>`;

  const compact = width < 520;
  const tickSize = compact ? 12 : 10;
  const labelSize = compact ? 12 : 11;
  const yLabelX = compact ? 12 : 16;
  const padLeft = 65;
  const padRight = compact ? 16 : 30;
  const padTop = 32;
  const padBottom = 42;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const { compute, getCurrentX } = model;
  const { xMin, xMax } = chId === 'ch17' ? model.getRange(params) : model;
  const xLabel = lang === 'en' ? model.xLabelEn : model.xLabelZh;
  const yLabel = lang === 'en' ? model.yLabelEn : model.yLabelZh;

  // 取樣計算 Y 範圍；200 段約每 2 px 一點，陡降的曲線與窄峰才不會被折線削平
  const steps = chId === 'ch17' ? Math.min(2400, Math.max(100, Math.ceil((xMax - xMin) / (params.sigma / 8)))) : 200;
  const pts = [];
  let yMin = Infinity;
  let yMax = -Infinity;

  for (let i = 0; i <= steps; i++) {
    const x = xMin + (i / steps) * (xMax - xMin);
    const y = compute(x, params);
    if (!Number.isNaN(y) && Number.isFinite(y)) {
      pts.push({ x, y });
      if (y < yMin) yMin = y;
      if (y > yMax) yMax = y;
    }
  }

  if (pts.length < 2) return '';

  // 目前工作點也納入取樣，標記必定落在曲線上，峰值（CH07、CH17）不會被漏掉
  const curX = Math.max(xMin, Math.min(xMax, getCurrentX(params)));
  const curY = compute(curX, params);
  pts.push({ x: curX, y: curY });
  pts.sort((a, b) => a.x - b.x);
  yMin = Math.min(yMin, curY);
  yMax = Math.max(yMax, curY);

  // 防止 yMin == yMax
  if (yMax <= yMin) {
    yMax = yMin + 1;
  }
  const scaleY = model.logY ? Math.log10 : y => y;
  const yRange = scaleY(yMax) - scaleY(yMin);
  const yDispMin = model.logY ? scaleY(yMin) - yRange * 0.05 : Math.max(0, yMin - yRange * 0.05);
  const yDispMax = scaleY(yMax) + yRange * 0.08;

  // 轉換成 SVG 座標
  const toSvgX = x => padLeft + ((x - xMin) / (xMax - xMin)) * plotW;
  const toSvgY = y => padTop + plotH - ((scaleY(y) - yDispMin) / (yDispMax - yDispMin)) * plotH;

  const pathD = pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${toSvgX(p.x).toFixed(1)} ${toSvgY(p.y).toFixed(1)}`).join(' ');

  // 當前操作點座標
  const curSvgX = toSvgX(curX);
  const curSvgY = toSvgY(curY);

  // CH17 only: specification boundaries; the orange marker is the current mean.
  const specLines = chId === 'ch17' ? ['lsl', 'usl'].map(id => {
    const x = toSvgX(params[id]).toFixed(1);
    const text = `${id.toUpperCase()} ${params[id]}`;
    const textX = id === 'lsl' ? x : Math.min(x, width + 10 - text.length * tickSize * 0.6).toFixed(1); // 窄版時不超出右緣
    return `<line data-spec-limit="${id}" x1="${x}" x2="${x}" y1="${padTop}" y2="${padTop + plotH}" stroke="#0f766e" stroke-width="1.5" stroke-dasharray="5,3"/><text x="${textX}" y="${padTop - 8}" text-anchor="${id === 'lsl' ? 'end' : 'start'}" font-size="${tickSize}" fill="#0f766e">${text}</text>`;
  }).join('') : '';

  // 百萬以上改用科學記號（工作點與結果卡同寫法，例如 1.31e+20），其餘維持原格式
  const sciAxis = yDispMax >= 1e6;
  const axisText = v => {
    if (sciAxis) return v === 0 ? '0' : v.toExponential(1).replace('e+', 'e');
    return v >= 1000 ? (v / 1000).toFixed(1) + 'k' : v.toFixed(v < 10 ? 2 : 0);
  };
  const curYText = curY >= 1e6 || (curY > 0 && curY < 0.01) ? curY.toExponential(2)
    : curY >= 1000 ? (curY / 1000).toFixed(1) + 'k' : curY.toFixed(2);

  // 網格線：線性縱軸取 5 等分，對數縱軸取整數次方
  const yTicks = [];
  if (model.logY) {
    const first = Math.ceil(yDispMin);
    const last = Math.floor(yDispMax);
    const step = Math.max(1, Math.ceil((last - first) / 5));
    for (let e = first; e <= last; e += step) yTicks.push({ y: 10 ** e, label: `10<tspan dy="-4" font-size="${tickSize - 2}">${e}</tspan>` });
  } else {
    for (let g = 0; g <= 4; g++) {
      const y = yDispMin + (g / 4) * (yDispMax - yDispMin);
      yTicks.push({ y, label: escapeXml(axisText(y)) });
    }
  }
  const gridLines = [];
  for (const { y, label } of yTicks) {
    const yPos = toSvgY(y);
    gridLines.push(`
      <line x1="${padLeft}" y1="${yPos.toFixed(1)}" x2="${width - padRight}" y2="${yPos.toFixed(1)}" stroke="#e2e8f0" stroke-dasharray="3,3" />
      <text x="${padLeft - 8}" y="${(yPos + 4).toFixed(1)}" text-anchor="end" font-size="${tickSize}" fill="#64748b" font-family="monospace">${label}</text>
    `);
  }

  // X 軸刻度標籤 (5 個點)
  const xTicks = [];
  for (let t = 0; t <= 4; t++) {
    const xVal = xMin + (t / 4) * (xMax - xMin);
    const xPos = toSvgX(xVal);
    const xText = xVal >= 100 ? xVal.toFixed(0) : xVal.toFixed(xVal < 2 ? 2 : 1);
    xTicks.push(`
      <line x1="${xPos.toFixed(1)}" y1="${padTop + plotH}" x2="${xPos.toFixed(1)}" y2="${padTop + plotH + 5}" stroke="#94a3b8" />
      <text x="${xPos.toFixed(1)}" y="${padTop + plotH + 18}" text-anchor="middle" font-size="${tickSize}" fill="#64748b" font-family="monospace">${escapeXml(xText)}</text>
    `);
  }

  return `
    <div class="sensitivity-plot-container" style="margin: 16px 0; background: #ffffff; border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
      <div style="display: flex; ${chId === 'ch17' || compact ? 'flex-wrap: wrap; gap: 8px;' : ''} justify-content: space-between; align-items: center; margin-bottom: 6px; padding: 0 4px;">
        <span style="font-size: 11px; font-weight: 700; color: #0369a1; text-transform: uppercase; letter-spacing: 0.05em; display: inline-flex; align-items: center; gap: 4px;">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
          ${chId === 'ch17' ? (lang === 'en' ? 'Normal Distribution Teaching Model' : '常態分布教學模型') : (chId === 'ch22' ? (lang === 'en' ? 'Independent Bathtub Illustration' : '獨立浴缸曲線示意') : (lang === 'en' ? 'Live Sensitivity Curve & Operating Point' : '即時參數敏感度曲線與工作點'))}
        </span>
        <span style="font-size: 11px; color: #64748b; font-family: monospace;">
          ${chId === 'ch17' ? (lang === 'en' ? 'Mean / Density:' : '均值／密度：') : (chId === 'ch22' ? (lang === 'en' ? 'Example Marker:' : '示例標記：') : (lang === 'en' ? 'Current Op Point:' : '目前工作點：'))}
          <strong style="color: #c2410c;">X=${curX.toFixed(2)}, Y=${curYText}</strong>
        </span>
      </div>
      <svg viewBox="0 0 ${width} ${height}" width="100%" height="${height}" style="overflow: visible; display: block;" role="img" aria-label="${escapeXml(yLabel)} vs ${escapeXml(xLabel)}">
        <!-- 背景與邊框 -->
        <rect x="${padLeft}" y="${padTop}" width="${plotW}" height="${plotH}" fill="#f8fafc" rx="4" />
        
        <!-- 網格線 -->
        ${gridLines.join('')}
        ${xTicks.join('')}

        <!-- 座標軸外框 -->
        <line x1="${padLeft}" y1="${padTop + plotH}" x2="${width - padRight}" y2="${padTop + plotH}" stroke="#94a3b8" stroke-width="1.5" />
        <line x1="${padLeft}" y1="${padTop}" x2="${padLeft}" y2="${padTop + plotH}" stroke="#94a3b8" stroke-width="1.5" />

        ${specLines}
        ${model.logY ? `<text x="${padLeft}" y="${padTop - 8}" text-anchor="middle" font-size="${tickSize}" fill="#64748b">${lang === 'en' ? 'Log scale' : '對數刻度'}</text>` : ''}
        <!-- 曲線繪製 -->
        <path d="${pathD}" fill="none" stroke="#0284c7" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />

        <!-- 當前工作點交叉輔助線 -->
        <line x1="${padLeft}" y1="${curSvgY.toFixed(1)}" x2="${curSvgX.toFixed(1)}" y2="${curSvgY.toFixed(1)}" stroke="#ea580c" stroke-width="1" stroke-dasharray="2,2" opacity="0.8" />
        <line x1="${curSvgX.toFixed(1)}" y1="${padTop + plotH}" x2="${curSvgX.toFixed(1)}" y2="${curSvgY.toFixed(1)}" stroke="#ea580c" stroke-width="1" stroke-dasharray="2,2" opacity="0.8" />

        <!-- 當前工作點圓點 -->
        <circle ${chId === 'ch17' ? 'data-mean-marker="true"' : ''} cx="${curSvgX.toFixed(1)}" cy="${curSvgY.toFixed(1)}" r="5.5" fill="#ea580c" stroke="#ffffff" stroke-width="2" />
        <circle cx="${curSvgX.toFixed(1)}" cy="${curSvgY.toFixed(1)}" r="9" fill="none" stroke="#ea580c" stroke-width="1.5" opacity="0.4" />

        <!-- 軸標籤 -->
        <text x="${(padLeft + plotW / 2).toFixed(1)}" y="${height - 6}" text-anchor="middle" font-size="${labelSize}" font-weight="600" fill="#334155">${escapeXml(xLabel)}</text>
        <text x="${yLabelX}" y="${(padTop + plotH / 2).toFixed(1)}" text-anchor="middle" font-size="${labelSize}" font-weight="600" fill="#334155" transform="rotate(-90 ${yLabelX} ${(padTop + plotH / 2).toFixed(1)})">${escapeXml(yLabel)}</text>
      </svg>
      ${chId === 'ch22' ? `<p class="sensitivity-plot-note" style="font-size:12px;color:#475569;margin:8px 0 0;">${lang === 'en' ? 'Uncalibrated shape only. The marker is illustrative; neither axis is measured hours or FIT. This plot is independent of the AF calculator sliders.' : '僅示意未校準的形狀。標記為示例，兩軸不是實測小時或 FIT；此圖獨立於 AF 計算器滑桿。'}</p>` : ''}
    </div>
  `;
}
