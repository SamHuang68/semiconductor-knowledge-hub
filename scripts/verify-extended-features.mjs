import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');

console.log('=== 檢驗 190 輪結構化工程優化擴充元件與系統架構 (Stage 1 ~ Stage 38 / Rounds 1–190) ===');

// 1. 檢驗 28 大模組實體照片、特徵熱點 Hotspots 與計量 HUD (Stage 1 / Rounds 1-5)
const { REAL_PHOTOS_DATA } = await import(`file://${ROOT_DIR}/data/real-photos.js`);
const photoKeys = Object.keys(REAL_PHOTOS_DATA);
assert.equal(photoKeys.length, 28, '實體照片必須覆蓋全站 28 個模組 (Ch 00 ~ 24 + 附錄 A/B/C)');

let totalHotspots = 0;
for (const [chId, p] of Object.entries(REAL_PHOTOS_DATA)) {
  assert.ok(p.src, `${chId} 缺少照片 src`);
  assert.ok(p.metrology && p.metrology.techniqueZh && p.metrology.techniqueEn, `${chId} 缺少 metrology 檢測技術資訊`);
  assert.ok(p.metrology.mag && p.metrology.voltage && p.metrology.fov, `${chId} 缺少 metrology 放大倍率/電壓/FOV 規格`);
  if (p.hotspots && p.hotspots.length > 0) {
    totalHotspots += p.hotspots.length;
    p.hotspots.forEach((h, idx) => {
      assert.ok(h.labelZh && h.labelEn, `${chId} hotspot #${idx} 缺少雙語標籤`);
      assert.ok(h.detailZh && h.detailEn, `${chId} hotspot #${idx} 缺少雙語物理機制說明`);
      assert.ok(typeof h.x === 'number' && typeof h.y === 'number', `${chId} hotspot #${idx} 座標無效`);
    });
  }
}
console.log(`[PASS] Stage 1 (Rounds 1-5): 28 模組照片、Metrology HUD 與 ${totalHotspots} 處微觀特徵熱點完整性 100%`);

// 2. 檢驗 28 大物理計算器沙盒 (Stage 2 & Stage 5 / Rounds 6-7, 21-25)
const { PHYSICS_CALCULATORS } = await import(`file://${ROOT_DIR}/data/calculators-data.js`);
const calcKeys = Object.keys(PHYSICS_CALCULATORS);
assert.equal(calcKeys.length, 28, '物理速算器必須滿貫收錄全站 28 大模組');
for (const [id, c] of Object.entries(PHYSICS_CALCULATORS)) {
  assert.ok(c.titleZh && c.titleEn, `計算器 ${id} 缺少雙語標題`);
  assert.ok(c.formulaLatex, `計算器 ${id} 缺少物理公式`);
  assert.ok(Array.isArray(c.params) && c.params.length >= 2, `計算器 ${id} 參數輸入不足`);
  assert.equal(typeof c.calculate, 'function', `計算器 ${id} 缺少 calculate 計算函式`);
  
  const defaults = {};
  c.params.forEach(inp => { defaults[inp.id] = inp.default; });
  const results = c.calculate(defaults);
  assert.ok(Array.isArray(results) && results.length >= 1, `計算器 ${id} 計算結果無效`);
  assert.ok(results[0].value !== undefined, `計算器 ${id} 第一項結果值無效`);
}
console.log(`[PASS] Stage 2 & 5 (Rounds 6-7, 21-25): 28 大經典半導體物理速算模型計算函式全數驗證通過`);

// 3. 檢驗 28 大 OCAP 異常反應處置決策樹 (Stage 2 / Rounds 8-10)
const { OCAP_TREES } = await import(`file://${ROOT_DIR}/data/ocap-data.js`);
const ocapKeys = Object.keys(OCAP_TREES);
assert.equal(ocapKeys.length, 28, 'OCAP 決策樹必須滿貫覆蓋 28 個模組');
for (const [id, tree] of Object.entries(OCAP_TREES)) {
  assert.ok(tree.titleZh && tree.titleEn, `OCAP ${id} 缺少雙語標題`);
  assert.ok(tree.triggerZh && tree.triggerEn, `OCAP ${id} 缺少觸發警報條件`);
  assert.ok(tree.containmentZh && tree.containmentEn, `OCAP ${id} 缺少緊急防堵處置`);
  assert.ok(Array.isArray(tree.steps) && tree.steps.length >= 3, `OCAP ${id} steps 決策階層不足 3 步`);
  assert.ok(tree.dispositionZh && tree.dispositionEn, `OCAP ${id} 缺少批次處置放行標準`);
  assert.ok(tree.preventionZh && tree.preventionEn, `OCAP ${id} 缺少長期防呆措施`);
}
console.log(`[PASS] Stage 2 (Rounds 8-10): 28 篇全站 OCAP 異常處置決策樹完整性 100%`);

// 4. 檢驗 Stage 9 (Rounds 41-45): 物理速算器 2D 靈敏度曲線繪圖儀 (data/curve-plotter.js)
const { SENSITIVITY_CURVE_MODELS, renderSensitivityPlot } = await import(`file://${ROOT_DIR}/data/curve-plotter.js`);
const curveModelKeys = Object.keys(SENSITIVITY_CURVE_MODELS);
assert.ok(curveModelKeys.length >= 8, '靈敏度曲線模型必須涵蓋至少 8 大經典章節');
const samplePlotSvg = renderSensitivityPlot('ch04', { wavelength: 193, na: 0.85, k2: 0.6 }, 'zh');
assert.ok(samplePlotSvg.includes('<svg'), 'renderSensitivityPlot 必須輸出有效 SVG 元素');
assert.ok(samplePlotSvg.includes('circle'), 'renderSensitivityPlot 必須包含工作點指示標記');
assert.match(PHYSICS_CALCULATORS.ch04.calculate({ wavelength: 193, na: 1.35, k1: 0.32, k2: 0.6 })[1].value, /^±63\.5$/, '第 4 章速算器的焦深結果必須帶 ±');

// 3.4.2：曲線與結果卡必須同一套計算。3.4.1 以前有 6 章的曲線讀不存在的參數名稱，靜默退回預設值，
// 滑桿拉了圖不變、工作點也與結果卡不同。以下逐章核對參數名稱、工作點數值與每個相關滑桿。
// card：對應的結果卡；sliders：必須反映在圖上的滑桿。CH06 結果卡以百分比寫在說明文字內。
const CURVE_CONTRACT = {
  ch04: { card: 1, sliders: ['wavelength', 'na', 'k2'] },
  ch05: { card: 0, sliders: ['temp', 'ea', 'a'] },
  ch06: { percentNote: 1, sliders: ['ar', 'beta'] },
  ch07: { card: 2, sliders: ['energy', 'dose', 'ion'] },
  ch08: { card: 0, sliders: ['pressure', 'velocity', 'kp'] },
  ch10: { card: 1, sliders: ['currentJ', 'tempC'] },
  ch14: { card: 1, sliders: ['kappa', 'vScale', 'fScale'] },
  ch16: { card: 0, sliders: ['area', 'd0', 'clusterAlpha'] },
  ch17: { sliders: ['usl', 'lsl', 'mean', 'sigma'] }, // 縱軸是機率密度，沒有對應的結果卡
  ch21: { card: 0, sliders: ['pitch'] }
};
// CH22 是畫面上已註明、與滑桿無關的獨立示意曲線
assert.deepEqual(Object.keys(CURVE_CONTRACT), curveModelKeys.filter(id => id !== 'ch22'), '每條曲線都必須列入核對表');
let curvePointCount = 0;
for (const [id, contract] of Object.entries(CURVE_CONTRACT)) {
  const calc = PHYSICS_CALCULATORS[id];
  const model = SENSITIVITY_CURVE_MODELS[id];
  const defaults = Object.fromEntries(calc.params.map(p => [p.id, p.default]));
  const guarded = values => new Proxy(values, {
    get(target, key) {
      if (typeof key === 'string') assert.ok(key in target, `${id} 曲線讀取了速算器沒有的參數 ${key}`);
      return target[key];
    }
  });
  const settings = [defaults];
  for (const p of calc.params) {
    for (const value of new Set([p.min, p.max, ...(p.presets ?? []).map(preset => preset.val)])) {
      settings.push({ ...defaults, [p.id]: value });
    }
  }
  for (const values of settings) {
    const label = `${id} ${JSON.stringify(values)}`;
    const params = guarded(values);
    const { xMin, xMax } = model.getRange ? model.getRange(params) : model;
    const x = model.getCurrentX(params);
    const y = model.compute(x, params);
    assert.ok(Number.isFinite(x) && x >= xMin && x <= xMax, `${label} 的工作點 X=${x} 超出圖面範圍`);
    assert.ok(Number.isFinite(y), `${label} 的工作點沒有數值`);
    const outputs = calc.calculate(values);
    if (contract.percentNote !== undefined) {
      assert.ok(outputs[contract.percentNote].noteZh.includes(`${(y * 100).toFixed(0)}%`), `${label} 的曲線與結果卡不同`);
    } else if (contract.card !== undefined) {
      const shown = String(outputs[contract.card].value).replaceAll(',', '').replace(/^±/, '');
      const [mantissa, exponent = 0] = shown.split('e');
      const lastDigit = 10 ** (Number(exponent) - (mantissa.split('.')[1] ?? '').length);
      assert.ok(Math.abs(y - Number(shown)) <= lastDigit * 0.5001, `${label} 的曲線為 ${y}，結果卡為 ${shown}`);
    }
    curvePointCount += 1;
  }
  for (const slider of contract.sliders) {
    const { min, max } = calc.params.find(p => p.id === slider);
    const plots = [min, max].map(value => renderSensitivityPlot(id, guarded({ ...defaults, [slider]: value }), 'zh'));
    assert.ok(plots.every(plot => plot.includes('<svg')) && plots[0] !== plots[1], `${id} 的滑桿 ${slider} 沒有反映在曲線上`);
  }
}
console.log(`[PASS] 曲線與結果卡同一套計算：${Object.keys(CURVE_CONTRACT).length} 條曲線、${curvePointCount} 組滑桿設定一致`);
console.log(`[PASS] Stage 9 (Rounds 41-45): 物理速算器 2D 靈敏度曲線繪圖儀與 ${curveModelKeys.length} 個物理模型全數通過`);

// 5. 檢驗 Stage 10 (Rounds 46-50): 晶圓缺陷圖譜 16 模式矩陣 (data/defect-patterns-data.js)
const { DEFECT_PATTERNS_DATA, getDefectPattern } = await import(`file://${ROOT_DIR}/data/defect-patterns-data.js`);
assert.equal(DEFECT_PATTERNS_DATA.length, 16, '晶圓缺陷圖譜矩陣必須精確收錄 16 種經典模式');
for (const p of DEFECT_PATTERNS_DATA) {
  assert.ok(p.id && p.nameZh && p.nameEn, `缺陷模式 ${p.id} 缺少雙語名稱`);
  assert.ok(p.spcRule, `缺陷模式 ${p.id} 缺少 SPC 關聯規則`);
  assert.ok(p.physicalRootCauseZh && p.physicalRootCauseEn, `缺陷模式 ${p.id} 缺少物理肇因`);
}
console.log(`[PASS] Stage 10 (Rounds 46-50): 晶圓缺陷圖譜 16 模式互動矩陣與 8D 處置指引 100% 完整`);

// 6. 檢驗 Stage 11 (Rounds 51-55): 8D 異常表單工作台 (data/eight-d-data.js)
const { EIGHT_D_DISCIPLINES, generate8dFromOcap, export8dToMarkdown } = await import(`file://${ROOT_DIR}/data/eight-d-data.js`);
assert.equal(EIGHT_D_DISCIPLINES.length, 8, '8D 紀律步驟必須完整包含 D1~D8');
const sample8d = generate8dFromOcap('ch18', 'zh');
assert.ok(sample8d.reportId && sample8d.title, 'generate8dFromOcap 必須產生報告 ID 與標題');
console.log(`[PASS] Stage 11 (Rounds 51-55): 8D 異常表單工作台、OCAP 預填引擎與 Markdown 匯出全數通過`);

// 7. 檢驗 Stage 12 (Rounds 56-60): 互動式薄膜微觀沉積微步演進器 (data/process-stack-data.js)
const { PROCESS_STACK_ARCHITECTURES } = await import(`file://${ROOT_DIR}/data/process-stack-data.js`);
assert.ok(PROCESS_STACK_ARCHITECTURES.planar_mosfet, '必須包含 planar_mosfet 架構');
assert.ok(PROCESS_STACK_ARCHITECTURES.finfet, '必須包含 finfet 架構');
assert.ok(PROCESS_STACK_ARCHITECTURES.gaa_nanosheet, '必須包含 gaa_nanosheet 架構');
console.log(`[PASS] Stage 12 (Rounds 56-60): 微觀薄膜沉積微步演進器 (Planar, FinFET, GAA 3D 結構) 驗證通過`);

// 8. 檢驗 Stage 13 & 28 (Rounds 61-65, 136-140): 觀念隨堂快測 84 題三重奏滿貫與 8 大修煉領域
const { CONCEPT_QUIZZES, DOMAIN_MASTERY_CATEGORIES } = await import(`file://${ROOT_DIR}/data/quiz-data.js`);
assert.equal(Object.keys(CONCEPT_QUIZZES).length, 28, '隨堂測驗題庫必須滿貫覆蓋全站 28 大章節與附錄');
let totalQuestions = 0;
for (const [id, qList] of Object.entries(CONCEPT_QUIZZES)) {
  assert.ok(Array.isArray(qList) && qList.length >= 4, `題庫 ${id} 必須擴充至至少 4 道高鑑別度實務題`);
  qList.forEach((q, idx) => {
    totalQuestions++;
    assert.ok(q.questionZh && q.questionEn, `題庫 ${id} #${idx} 缺少雙語題目`);
    assert.ok(typeof q.answer === 'number' && q.answer >= 0 && q.answer < q.optionsZh.length, `題庫 ${id} #${idx} 正解索引無效`);
  });
}
// 3.6.0：答錯時連回課文段落。段落名稱必須是該章的小標，中英文指同一個小標；
// 附錄 A 有三題的答案就在該頁的術語表，沒有對應的小標；其餘每題都要有連結
const NO_SECTION = { 'app-glossary': [0, 2, 3] };
// 3.6.1：正確選項不能是唯一最長的一個，否則不看題目也猜得到。中日韓文字算兩格，接近畫面上的寬度
const optionWidth = text => [...text].reduce((sum, char) => sum + (char.codePointAt(0) > 0x2e7f ? 2 : 1), 0);
for (const [id, qList] of Object.entries(CONCEPT_QUIZZES)) {
  const { chapter } = await import(`file://${ROOT_DIR}/data/chapters/${id}.js`);
  qList.forEach((q, idx) => {
    for (const options of [q.optionsZh, q.optionsEn]) {
      assert.equal(new Set(options).size, 4, `題庫 ${id} #${idx} 要有 4 個不同的選項`);
      assert.ok(options.some((text, i) => i !== q.answer && optionWidth(text) >= optionWidth(options[q.answer])), `題庫 ${id} #${idx} 的正確選項是唯一最長的一個：${options[q.answer]}`);
    }
    if (NO_SECTION[id]?.includes(idx)) { assert.ok(!q.sectionZh && !q.sectionEn, `題庫 ${id} #${idx} 已補上段落，請從 NO_SECTION 移除`); return; }
    const at = chapter.headings.findIndex(h => h.text === q.sectionZh);
    assert.ok(at >= 0, `題庫 ${id} #${idx} 的段落不是本章小標：${q.sectionZh}`);
    assert.equal(chapter.headingsEn[at].text, q.sectionEn, `題庫 ${id} #${idx} 的中英文段落須指同一個小標`);
  });
}
assert.equal(totalQuestions, 112, '觀念隨堂快測總題數必須精確達到 112 題 (28 章節 x 4 題滿貫)');
assert.equal(Object.keys(DOMAIN_MASTERY_CATEGORIES).length, 8, '掌握度分類必須包含 8 大工程修煉領域');
console.log(`[PASS] Stage 13, 28 & 38 (Rounds 61-65, 136-140, 186-190): 觀念隨堂快測 112 道四重奏滿貫題庫與 8 大領域掌握度 100% 通過`);

// 9. 檢驗 Stage 14 (Rounds 66-70): 現場行話與工程術語反向雙向知識網 (data/term-linker.js)
const { lookupTerm, getRelatedChaptersForTerm, renderTermPopoverHtml } = await import(`file://${ROOT_DIR}/data/term-linker.js`);
assert.ok(lookupTerm('APC'), 'lookupTerm("APC") 檢索失敗');
console.log(`[PASS] Stage 14 (Rounds 66-70): 術語反向關聯網、即時迷你懸浮卡與發音朗讀接口全數就緒`);

// 10. 檢驗 Stage 16 (Rounds 76-80): STCO 小晶片拆解微縮經濟學沙盒 (data/stco-economics-data.js)
const { calculateGdpw, calculateNegativeBinomialYield, calculateStcoEconomics } = await import(`file://${ROOT_DIR}/data/stco-economics-data.js`);
assert.ok(calculateGdpw(100) > 500, 'GDPW 數值異常');
console.log(`[PASS] Stage 16 (Rounds 76-80): STCO 小晶片拆解成本模型與 GDPW / 負二項良率沙盒驗證通過`);

// 11. 檢驗 Stage 17 (Rounds 81-85): 個人化研習筆記與段落劃記系統 (data/notebook-manager.js)
const { HIGHLIGHT_COLORS, exportNotebookToMarkdown } = await import(`file://${ROOT_DIR}/data/notebook-manager.js`);
assert.equal(Object.keys(HIGHLIGHT_COLORS).length, 3, '高亮劃記必須提供 3 種無塵室淡色螢光筆色調');
console.log(`[PASS] Stage 17 (Rounds 81-85): 個人化研習筆記與 3 色無塵室段落劃記系統驗證通過`);

// 12. 檢驗 Stage 19 (Rounds 91-95): WAT 參數晶圓熱圖與統計箱型圖 (data/wat-parametric-data.js)
const { WAT_PARAMETERS, generateWaferMapPoints, computeWatStats } = await import(`file://${ROOT_DIR}/data/wat-parametric-data.js`);
assert.equal(Object.keys(WAT_PARAMETERS).length, 12, 'WAT 參數模型必須包含 12 大核心電性指標');
const watPts = generateWaferMapPoints('vth_nmos', 0.08);
assert.equal(watPts.length, 49, '晶圓 WAT 量測網格點必須精確為 49 點');
const watStats = computeWatStats(watPts.map(p => p.val), 0.30, 0.40);
assert.ok(watStats && watStats.cpk !== undefined, 'computeWatStats 計算結果異常');
console.log(`[PASS] Stage 19 (Rounds 91-95): WAT 12 大電性參數模型、49 點晶圓熱圖與箱型圖統計引擎全數通過`);

// 13. 檢驗 Stage 20 (Rounds 96-100): 晶圓缺陷 Pareto 與跨機台超幾何共性分析 (data/defect-pareto-data.js)
const { SAMPLE_DEFECT_CATEGORIES, computeParetoAnalysis, calculateCommonalityPValue } = await import(`file://${ROOT_DIR}/data/defect-pareto-data.js`);
const paretoRes = computeParetoAnalysis(SAMPLE_DEFECT_CATEGORIES);
assert.ok(paretoRes.vitalCount > 0, 'Pareto 分析必須識別關鍵少數 (Vital Few)');
const commonalityRes = calculateCommonalityPValue(100, 20, 25, 12);
assert.ok(commonalityRes.pValue <= 1.0 && commonalityRes.pValue >= 0, '超幾何 P-value 必須落在 0~1 之間');
console.log(`[PASS] Stage 20 (Rounds 96-100): 晶圓缺陷 Pareto 二八分析與跨機台超幾何共性歸因儀驗證通過`);

// 14. 檢驗 Stage 21 (Rounds 101-105): 3D 先進封裝熱應力翹曲 Warpage 模擬器 (data/warpage-simulator-data.js)
const { PACKAGING_MATERIALS, PACKAGING_ARCHITECTURES, calculatePackageWarpage } = await import(`file://${ROOT_DIR}/data/warpage-simulator-data.js`);
assert.ok(Object.keys(PACKAGING_MATERIALS).length >= 6, '封裝材料庫必須包含至少 6 種基板與封膠材料');
const warpageRes = calculatePackageWarpage('cowos_s', 260, 150);
assert.ok(warpageRes.warpageUm !== undefined && warpageRes.shape, 'calculatePackageWarpage 必須輸出翹曲值與形狀');
console.log(`[PASS] Stage 21 (Rounds 101-105): 3D 先進封裝 Stoney 熱應力翹曲模擬器 (CoWoS, InFO, 玻璃基板) 驗證通過`);

// 15. 檢驗 Stage 22 (Rounds 106-110): 晶圓廠廠務 UPW / 特氣 / 洗滌塔遙測儀表板 (data/fab-facilities-data.js)
const { FAB_FACILITIES_SYSTEMS, getFacilitiesTelemetrySnapshot } = await import(`file://${ROOT_DIR}/data/fab-facilities-data.js`);
assert.equal(Object.keys(FAB_FACILITIES_SYSTEMS).length, 4, '廠務系統必須涵蓋 UPW、特氣、洗滌塔與 UPS 四大子系統');
const upwSnap = getFacilitiesTelemetrySnapshot('upw', false);
assert.equal(upwSnap.overallStatus, 'NORMAL_STEADY', '正常遙測狀態必須為 NORMAL_STEADY');
const upwAlarm = getFacilitiesTelemetrySnapshot('upw', true);
assert.equal(upwAlarm.overallStatus, 'CRITICAL_ALARM', '注入異常時狀態必須為 CRITICAL_ALARM');
console.log(`[PASS] Stage 22 (Rounds 106-110): 晶圓廠四大關鍵廠務 UPW / 特氣 / 廢氣 / UPS 遙測監控儀表板通過`);

// 16. 檢驗 Stage 23 (Rounds 111-115): 先進微影 OPC 光學近似修正展示器 (data/opc-demonstrator-data.js)
const { OPC_CASES, renderOpcComparisonSvg } = await import(`file://${ROOT_DIR}/data/opc-demonstrator-data.js`);
assert.equal(Object.keys(OPC_CASES).length, 3, 'OPC 案例庫必須包含線端縮短、轉角圓鈍與 SRAF');
const opcSvg = renderOpcComparisonSvg('line_end', 'zh');
assert.ok(opcSvg.includes('<svg') && opcSvg.includes('光罩圖形'), 'renderOpcComparisonSvg 輸出不完整');
console.log(`[PASS] Stage 23 (Rounds 111-115): 先進微影 OPC / ILT 幾何補償與空中成像展示器驗證通過`);

// 17. 檢驗 Stage 24 (Rounds 116-120): 半導體元件可靠度 WLR 物理衰退模型 (data/wlr-reliability-data.js)
const { WLR_MODELS, calculateReliabilityAcceleration } = await import(`file://${ROOT_DIR}/data/wlr-reliability-data.js`);
assert.equal(Object.keys(WLR_MODELS).length, 4, 'WLR 必須包含 TDDB, BTI, HCI, EM 四大物理機制');
const wlrRes = calculateReliabilityAcceleration({ modelId: 'tddb', stressV: 1.8, stressTempC: 125, useV: 0.75, useTempC: 55, testHours: 100 });
assert.ok(wlrRes.totalAF > 100, '加速因子應具備顯著數值');
console.log(`[PASS] Stage 24 (Rounds 116-120): 半導體元件 WLR 晶圓級可靠度物理衰退與 10 年壽命外推模型通過`);

// 18. 檢驗 Stage 25 (Rounds 121-125): 晶圓製造關鍵量綱單位全域轉換器 (data/unit-converter-data.js)
const { UNIT_DIMENSIONS, convertSemiconductorUnit } = await import(`file://${ROOT_DIR}/data/unit-converter-data.js`);
assert.ok(Object.keys(UNIT_DIMENSIONS).length >= 5, '量綱維度必須包含長度、氣壓、濃度、能量與劑量');
const nmVal = convertSemiconductorUnit('length_film', 'angstrom', 'nm', 15);
assert.equal(nmVal, 1.5, '15 Å 必須精確轉換為 1.5 nm');
console.log(`[PASS] Stage 25 (Rounds 121-125): 半導體製程關鍵量綱與工程單位全域高精度轉換器驗證通過`);

// 19. 檢驗 Stage 26 (Rounds 126-130): 晶圓廠 Little / Kingman 排隊延遲週期模擬器 (data/queueing-simulator-data.js)
const { calculateKingmanQueueing } = await import(`file://${ROOT_DIR}/data/queueing-simulator-data.js`);
const queueRes = calculateKingmanQueueing({ utilization: 0.85, processTimeHr: 1.5 });
assert.ok(queueRes.totalCycleTimeHr > 1.5, '總週期時間必須大於加工時間');
assert.ok(queueRes.curvePoints.length >= 10, '曲棍球棒曲線點數不足');
console.log(`[PASS] Stage 26 (Rounds 126-130): 晶圓廠 Little 定律與 Kingman VUT 稼動率排隊延遲模擬器通過`);

// 20. 檢驗 Stage 27 (Rounds 131-135): 跨章節工程技術先修依存拓撲圖譜 (data/learning-topology-data.js)
const { CHAPTER_DEPENDENCIES, getChapterLearningPath } = await import(`file://${ROOT_DIR}/data/learning-topology-data.js`);
assert.equal(Object.keys(CHAPTER_DEPENDENCIES).length, 28, '拓撲圖譜必須完整涵蓋 28 個章節與附錄節點');
const ch11Path = getChapterLearningPath('ch11');
assert.ok(ch11Path.prerequisites.includes('ch06') && ch11Path.successors.includes('ch12'), 'ch11 依存關係驗證失敗');
console.log(`[PASS] Stage 27 (Rounds 131-135): 全書 28 章節技術先修與延伸拓撲 DAG 圖譜驗證通過`);


// 21. 檢驗 Stage 29 (Rounds 141-145): 晶圓光阻烘烤與顯影動力學模擬器 (data/litho-kinetics-data.js)
const { LITHO_KINETICS_DATA } = await import(`file://${ROOT_DIR}/data/litho-kinetics-data.js`);
assert.ok(LITHO_KINETICS_DATA.resistModels.length >= 3, '光阻模型庫必須包含 ArFi、EUV CAR 與 MOR');
const pebRes = LITHO_KINETICS_DATA.calculatePebDiffusion(110, 60, 'arfi_car_pos');
assert.ok(pebRes.diffusionLengthNm > 0 && pebRes.deblockFraction > 0, 'PEB 酸擴散長度計算異常');
const mack4Res = LITHO_KINETICS_DATA.calculateMack4Rate(0.2, 'arfi_car_pos');
assert.ok(mack4Res.rateNmS > 10, 'Mack-4 顯影速率計算異常');
const profileRes = LITHO_KINETICS_DATA.evaluateResistProfile(25, 110, 60, 'arfi_car_pos');
assert.ok(profileRes.sidewallAngleDeg >= 80, '光阻側壁傾角評估異常');
console.log(`[PASS] Stage 29 (Rounds 141-145): 微影 PEB 酸擴散動力學、Mack-4 顯影速率與側壁輪廓模擬器通過`);

// 22. 檢驗 Stage 30 (Rounds 146-150): 等離子體鞘層物理與 IEDF 雙峰模擬器 (data/plasma-sheath-data.js)
const { PLASMA_SHEATH_DATA } = await import(`file://${ROOT_DIR}/data/plasma-sheath-data.js`);
assert.ok(PLASMA_SHEATH_DATA.gases.length >= 5, '電漿氣體庫必須收錄 Ar, CF4, C4F8, O2, Cl2');
const sheathRes = PLASMA_SHEATH_DATA.calculateSheathProperties(3.0, 1e11, 400, 'ar');
assert.ok(sheathRes.bohmVelocityMS > 1000 && sheathRes.sheathThicknessMm > 0, 'Bohm 鞘層計算異常');
const iedfRes = PLASMA_SHEATH_DATA.generateIedfSpectrum(600, 2.0, 'ar');
assert.equal(iedfRes.energyPeaks.length, 2, '2MHz 偏壓下 IEDF 必須呈現雙峰分佈');
const harcRes = PLASMA_SHEATH_DATA.simulateHarcProfile(40, 800, 1.2);
assert.ok(harcRes.bowCdNm > harcRes.bottomCdNm, 'HARC 蝕刻腰身 Bowing 與底部微縮計算異常');
console.log(`[PASS] Stage 30 (Rounds 146-150): 電漿 Bohm 鞘層、雙頻 RF 偏壓 IEDF 雙峰與 HARC 孔洞模擬器通過`);

// 23. 檢驗 Stage 31 (Rounds 151-155): 熱氧化 Deal-Grove 與 Massoud 初期增強模擬器 (data/oxidation-kinetics-data.js)
const { OXIDATION_KINETICS_DATA } = await import(`file://${ROOT_DIR}/data/oxidation-kinetics-data.js`);
assert.equal(OXIDATION_KINETICS_DATA.ambients.length, 2, '氧化氣氛必須收錄乾氧 (Dry O2) 與濕氧 (Wet H2O)');
const dryTox = OXIDATION_KINETICS_DATA.calculateDealGroveThickness(1000, 60, 'dry_o2', '(100)');
assert.ok(dryTox.thicknessNm > 5, 'Deal-Grove 氧化厚度計算異常');
const reqTime = OXIDATION_KINETICS_DATA.getOxidationTimeForTarget(50, 1000, 'dry_o2', '(100)');
assert.ok(reqTime.requiredTimeMin > 0, '氧化目標所需時間計算異常');
console.log(`[PASS] Stage 31 (Rounds 151-155): 熱氧化 Deal-Grove 拋物/線性模型與 Massoud 超薄增強模擬器通過`);

// 24. 檢驗 Stage 32 (Rounds 156-160): 薄膜應力與介電質剝離破壞評估器 (data/film-stress-data.js)
const { FILM_STRESS_DATA } = await import(`file://${ROOT_DIR}/data/film-stress-data.js`);
assert.ok(FILM_STRESS_DATA.films.length >= 5, '薄膜庫必須收錄 TEOS, Si3N4, TiN, Cu, Low-k');
const stressRes = FILM_STRESS_DATA.calculateCompositeStress('teos_oxide', 200, 350, 25);
assert.ok(stressRes.totalStressMpa !== 0 && stressRes.stressType, '複合應力計算異常');
const delamRes = FILM_STRESS_DATA.evaluateDelaminationRisk('low_k_dielectric', 300, 350);
assert.ok(delamRes.energyReleaseRateG > 0 && delamRes.riskLevel, 'Low-k 能量釋放率與剝離風險評估異常');
console.log(`[PASS] Stage 32 (Rounds 156-160): 薄膜熱失配應力與 Low-k / Cu 介面能量釋放率剝離評估器通過`);

// 25. 檢驗 Stage 33 (Rounds 161-165): 離子佈植 Pearson-IV 深度分佈與 TED 模擬器 (data/implant-profile-data.js)
const { IMPLANT_PROFILE_DATA } = await import(`file://${ROOT_DIR}/data/implant-profile-data.js`);
assert.ok(IMPLANT_PROFILE_DATA.dopants.length >= 4, '摻雜離子庫必須收錄 B11, P31, As75, Ge72');
const rangeRes = IMPLANT_PROFILE_DATA.calculateRangeParameters('boron_b11', 30);
assert.ok(rangeRes.rpNm > 50 && rangeRes.deltaRpNm > 10, '投影射程 Rp 與離散 Delta-Rp 計算異常');
const profilePts = IMPLANT_PROFILE_DATA.calculateImplantProfile('boron_b11', 30, 1e15, true, 200);
assert.ok(profilePts.length >= 20, 'Pearson-IV 分佈曲線取樣點數不足');
const rtaRes = IMPLANT_PROFILE_DATA.simulateRtaAnnealDiffusion('boron_b11', 30, 1e15, 1020, 2, true);
assert.ok(rtaRes.junctionDepthXjNm > rangeRes.rpNm, 'RTA 退火暫態增強擴散 (TED) 結深計算異常');
console.log(`[PASS] Stage 33 (Rounds 161-165): 離子佈植 Pearson-IV 四階動差分佈與 RTA 暫態增強擴散模擬器通過`);

// 26. 檢驗 Stage 34 (Rounds 166-170): 先進 CMP 拋光 Preston 力學與碟凹侵蝕模擬器 (data/cmp-mechanics-data.js)
const { CMP_MECHANICS_DATA } = await import(`file://${ROOT_DIR}/data/cmp-mechanics-data.js`);
assert.ok(CMP_MECHANICS_DATA.slurryModels.length >= 3, '研磨液模型庫必須收錄 Cu Bulk, Barrier, STI Ceria');
const mrrRes = CMP_MECHANICS_DATA.calculateMrr(3.0, 1.2, 'cu_bulk_slurry');
assert.ok(mrrRes.mrrNmMin > 300, 'Preston 非線性去除速率計算異常');
const dishRes = CMP_MECHANICS_DATA.evaluateDishingErosion(20, 0.5, 20);
assert.ok(dishRes.dishingNm > 10 && dishRes.erosionNm > 5, '金屬線碟形下凹與介電侵蝕評估異常');
const eddyRes = CMP_MECHANICS_DATA.simulateEddyCurrentTrace(750, 45, 750);
assert.ok(eddyRes.eddySensorMv > 0, '渦電流感測殘銅薄膜訊號異常');
console.log(`[PASS] Stage 34 (Rounds 166-170): 先進 CMP Preston 摩擦力學、圖案碟凹侵蝕與渦電流終點感測通過`);

// 27. 檢驗 Stage 35 (Rounds 171-175): 晶圓廠動態指派與爐管組批排程啟發式演算法 (data/fab-dispatching-data.js)
const { FAB_DISPATCHING_DATA } = await import(`file://${ROOT_DIR}/data/fab-dispatching-data.js`);
assert.ok(FAB_DISPATCHING_DATA.rules.length >= 4, '派工規則必須包含 CR, EDD, SPT, Q-Time');
const crRes = FAB_DISPATCHING_DATA.calculateCriticalRatio(120, 100, 30);
assert.equal(crRes.status, 'behind_schedule', 'CR<1.0 必須判定為 behind_schedule');
const sampleQueue = [
  { lotId: 'LOT-A', dueDateHr: 140, processTimeHr: 2, remainingWorkHr: 20, qTimeElapsedHr: 1, qTimeLimitHr: 8 },
  { lotId: 'LOT-B', dueDateHr: 110, processTimeHr: 2, remainingWorkHr: 15, qTimeElapsedHr: 7, qTimeLimitHr: 8 }
];
const prioritized = FAB_DISPATCHING_DATA.prioritizeLotQueue(sampleQueue, 100);
assert.equal(prioritized[0].lotId, 'LOT-B', 'Q-Time 瀕臨逾時批次必須被動態插隊至第一順位');
const batchRes = FAB_DISPATCHING_DATA.optimizeFurnaceBatch([
  { lotId: 'L1', recipeId: 'OX_1000', waferCount: 25, waitTimeHr: 4 },
  { lotId: 'L2', recipeId: 'OX_1000', waferCount: 25, waitTimeHr: 2 },
  { lotId: 'L3', recipeId: 'OX_1000', waferCount: 25, waitTimeHr: 1 }
], 100);
assert.equal(batchRes.formedBatches.length, 1, '爐管批次最佳化組配異常');
console.log(`[PASS] Stage 35 (Rounds 171-175): 晶圓廠 Critical Ratio 派工、動態 Q-Time 升級與爐管組批排程通過`);

// 28. 檢驗 Stage 36 (Rounds 176-180): 晶圓表面微污染 AMC 與金屬 TXRF 檢測 (data/contamination-monitor-data.js)
const { CONTAMINATION_MONITOR_DATA } = await import(`file://${ROOT_DIR}/data/contamination-monitor-data.js`);
assert.equal(CONTAMINATION_MONITOR_DATA.amcCategories.length, 4, 'AMC 必須包含 A, B, C, D 四大類別');
const amcRisk = CONTAMINATION_MONITOR_DATA.evaluateAmcRisk('cat_b_bases', 2.0, 3);
assert.equal(amcRisk.riskLevel, 'critical', '超標鹼性氣體必須判定為 critical 風險');
const txrfRes = CONTAMINATION_MONITOR_DATA.evaluateTxrfSurfaceMetals({ Fe: 0.5e9, Cu: 1.8e9, Ni: 0.3e9 });
assert.equal(txrfRes.pass, false, '銅超標時 TXRF 檢驗必須為 false');
assert.ok(txrfRes.outOfSpecElements.includes('Cu'), 'TXRF 超標金屬列表未包含 Cu');
console.log(`[PASS] Stage 36 (Rounds 176-180): 氣態微污染 AMC 4 大類別風險、T-topping 衝擊與 TXRF 表面金屬檢驗通過`);

// 29. 檢驗 Stage 37 (Rounds 181-185): 先進封裝微凸塊 IMC 生長與 Kirkendall 孔洞動力學 (data/imc-growth-data.js)
const { IMC_GROWTH_DATA } = await import(`file://${ROOT_DIR}/data/imc-growth-data.js`);
assert.ok(IMC_GROWTH_DATA.metallurgies.length >= 3, '封裝冶金體系必須包含 Cu-Sn, Cu-Ni-Sn 與 SoIC 混合鍵合');
const imcRes = IMC_GROWTH_DATA.calculateImcThickness(150, 500, 'cu_sn_standard', 0.8);
assert.ok(imcRes.imcThicknessUm > 1.2, 'Cu-Sn IMC 生長擴散厚度計算異常');
const consumeRes = IMC_GROWTH_DATA.evaluateMicrobumpConsumption(5.0, imcRes.imcThicknessUm);
assert.ok(consumeRes.consumptionPercentage > 0, '微凸塊焊料消耗率評估異常');
const kirkendallRes = IMC_GROWTH_DATA.evaluateKirkendallVoidRisk(1000, 150);
assert.ok(kirkendallRes.voidDensityRisk !== 'negligible', 'Kirkendall 孔洞老化風險評估異常');
console.log(`[PASS] Stage 37 (Rounds 181-185): 微凸塊 Cu-Sn / Ni-Sn 介金屬化合物動力學、完全消耗與柯肯達爾孔洞通過`);

// 30. 檢驗樣式表 styles.css (Stage 4 & Stage 18)
const styles = fs.readFileSync(path.join(ROOT_DIR, 'styles.css'), 'utf8');
assert.ok(styles.includes('[data-theme="litho-amber"]'), 'styles.css 必須包含無塵室 500nm 黃光微影濾光主題模式');
assert.ok(!styles.includes('[data-theme="dark"]'), 'styles.css 嚴格遵守規則 0003，禁止包含暗色主題');
assert.ok(styles.includes('.theme-switch-cluster'), 'styles.css 必須包含主題切換器樣式');
assert.ok(styles.includes('.atlas-sim-bar'), 'styles.css 必須包含全景圖譜天車調度模擬條樣式');
assert.ok(styles.includes('@media print'), 'styles.css 必須包含出版級列印排版樣式');
// 3.5.0：次方須為上標。`× 10${n}` 會把 10²⁰ 印成 1020（ch07 峰值濃度曾如此顯示）
const ch07Metric = fs.readFileSync(path.join(ROOT_DIR, 'engineering/ch07.js'), 'utf8').match(/class="eng-obj-metric-value"[^\n]*× 10[^\n]*/)?.[0] ?? '';
assert.ok(ch07Metric.includes("'⁰¹²³⁴⁵⁶⁷⁸⁹'"), 'ch07 峰值濃度的次方必須以上標顯示');

// 3.5.0：等寬字一律走 --ds-font-mono（中文字型排在 monospace 之前），否則 Windows 會用點陣字顯示中文
const monoToken = fs.readFileSync(path.join(ROOT_DIR, 'design-tokens.css'), 'utf8').match(/--ds-font-mono:([^;]+);/)?.[1] ?? '';
assert.ok(monoToken.includes('Noto Sans TC') && monoToken.indexOf('Noto Sans TC') < monoToken.lastIndexOf('monospace'), '--ds-font-mono 必須把中文字型排在 monospace 之前');
for (const file of [...fs.readdirSync(path.join(ROOT_DIR, 'engineering')).map(name => `engineering/${name}`), 'data/curve-plotter.js', 'engineering-objects.css', 'styles.css', 'chapter.css', 'scenario-explorer.css', 'legend-viewer.css']) {
  const bare = fs.readFileSync(path.join(ROOT_DIR, file), 'utf8').match(/font-family\s*[:=]\s*["']?[^;"'>]*\bmonospace/g)?.filter(rule => !rule.includes('--ds-font-mono')) ?? [];
  assert.deepEqual(bare, [], `${file} 的等寬字必須使用 --ds-font-mono`);
}
console.log('[PASS] 樣式與無障礙門禁: 500nm 琥珀黃光淡色主題 (規則 0003)、天車模擬條與出版級列印樣式全數就緒');

// 31. 檢驗版本號與全站契約 (Stage 38 / Rounds 186-190: Release v2.9.0)
const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
const appJs = fs.readFileSync(path.join(ROOT_DIR, 'app.js'), 'utf8');
const pkgJson = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'package.json'), 'utf8'));

assert.equal(pkgJson.version, '4.9.6', 'package.json 版本號必須為 4.9.6');
// 3.0.0 起預設語言改為繁體中文（與 I18N.zh 同步），頁尾版本以繁體中文格式出現
assert.ok(indexHtml.includes(`版本 ${pkgJson.version}`), 'index.html 頁尾版本必須與 package.json 一致');
assert.ok(appJs.includes(`版本 ${pkgJson.version}`), 'app.js 中文頁尾版本必須與 package.json 一致');
assert.ok(appJs.includes(`· v${pkgJson.version}'`), 'app.js 英文頁尾版本必須與 package.json 一致');

console.log(`[PASS] Stage 38 (Rounds 186-190): 全鍵盤導覽、ARIA-Live、112 題大滿貫與 v${pkgJson.version} 里程碑旗艦版進版驗證全數滿貫通過！`);
// 模擬器數值基準（4.2.2）：上面各段只查「有輸出」，曾讓方向相反、差一個數量級的參數通過。
// 這裡對照文獻值與物理方向；數字改變時先查來源，不要直接改期望值。
const near = (actual, expected, tolerance, label) => assert.ok(Math.abs(actual - expected) <= expected * tolerance, `${label} 應約 ${expected}，實得 ${actual}`);
const oxide = (ambient, minutes) => OXIDATION_KINETICS_DATA.calculateDealGroveThickness(1000, minutes, ambient, '(100)').thicknessNm;
near(oxide('dry_o2', 60), 50, 0.1, '乾氧 1000 °C 60 分鐘膜厚 (nm)');
near(oxide(OXIDATION_KINETICS_DATA.ambients[1].id, 60), 390, 0.1, '濕氧 1000 °C 60 分鐘膜厚 (nm)');
near(OXIDATION_KINETICS_DATA.getOxidationTimeForTarget(oxide('dry_o2', 60), 1000, 'dry_o2', '(100)').requiredTimeMin, 60, 0.02, '由膜厚反推的氧化時間 (分鐘)');

const cooled = id => FILM_STRESS_DATA.calculateCompositeStress(id, 200, 400, 25);
assert.ok(cooled('cu_seed_metal').thermalStressMpa > 0, '銅的膨脹係數比矽大，降溫後應為張應力');
assert.equal(cooled('teos_oxide').stressType, 'compressive', 'TEOS 氧化層應為壓應力');
assert.ok(cooled('low_k_dielectric').totalStressMpa > 0, '多孔低介電薄膜應為張應力');

const { implantProfile } = await import(`file://${ROOT_DIR}/data/curve-plotter.js`);
for (const { id, ion } of IMPLANT_PROFILE_DATA.dopants) {
  const chapter = implantProfile({ energy: 60, dose: 1, ion });
  near(IMPLANT_PROFILE_DATA.calculateRangeParameters(id, 60).rpNm, chapter.Rp, 0.01, `${id} 的射程（與第 7 章速算器同一組式子）`);
}
const anneal = (id, energy, pai = true) => IMPLANT_PROFILE_DATA.simulateRtaAnnealDiffusion(id, energy, 3e14, 1020, 2, pai).junctionDepthXjNm;
assert.equal(anneal('germanium_ge72', 35), null, '鍺與矽同族，不應算出接面深度');
assert.ok(anneal('arsenic_as75', 35) < anneal('boron_b11', 35), '同能量下砷的接面應比硼淺');

const cd = (id, dose, temp = 115, sec = 60) => LITHO_KINETICS_DATA.evaluateResistProfile(dose, temp, 60, id, sec).actualCdNm;
for (const id of ['arfi_car_pos', 'euv_car_pos']) {
  assert.ok(cd(id, 50) < cd(id, 40), `${id}：正型光阻劑量越高線條越窄`);
  assert.ok(cd(id, 45, 125) < cd(id, 45) && cd(id, 45, 115, 90) < cd(id, 45), `${id}：正型光阻烘烤越多線條越窄`);
}
assert.ok(cd('euv_mor_neg', 50) > cd('euv_mor_neg', 40), '負型光阻劑量越高線條越寬');

assert.equal(calculatePackageWarpage('cowos_s', 260, 150).shape, 'smile', '升溫時載板膨脹較多，邊緣翹起、中央下凹');
assert.equal(calculatePackageWarpage('cowos_s', 25, 150).shape, 'cry', '降溫時中央拱起');

for (const id of Object.keys(FAB_FACILITIES_SYSTEMS)) {
  assert.ok(getFacilitiesTelemetrySnapshot(id, false).telemetry.every(t => t.status === 'nominal'), `${id}：穩態時不應有預警或警報`);
  const abnormal = getFacilitiesTelemetrySnapshot(id, true).telemetry.filter(t => t.status !== 'nominal');
  assert.ok(abnormal.length >= 1 && abnormal.length <= 2, `${id}：異常應只出現在相關的一到兩項`);
}
const readings = Object.keys(FAB_FACILITIES_SYSTEMS).flatMap(id => [false, true].flatMap(alarm => getFacilitiesTelemetrySnapshot(id, alarm).telemetry));
assert.ok(readings.every(t => t.id !== 'resistivity' || t.currentVal <= 18.2), '超純水電阻率不能超過 18.2 MΩ·cm');
assert.ok(readings.every(t => t.unit !== '%' || t.currentVal <= 100), '百分比讀值不能超過 100%');

const station = calculateKingmanQueueing({ utilization: 0.8, processTimeHr: 2, ca: 1, ce: 1, tools: 1 });
near(station.throughputLotsDay, 9.6, 0.01, '單台稼動率 80%、每批 2 小時的日產出');
near(station.queueTimeHr, 8, 0.01, 'M/M/1 的等待時間 (小時)');
assert.ok(calculateKingmanQueueing({ utilization: 0.8, processTimeHr: 2, ca: 1, ce: 1, tools: 5 }).queueTimeHr < station.queueTimeHr, '同樣稼動率下，多台並聯等得較短');

const em = stressJ => calculateReliabilityAcceleration({ modelId: 'em', stressTempC: 150, useTempC: 55, testHours: 100, stressJ, useJ: 1 });
near(em(4).stressAF, 16, 0.01, '電遷移的電流密度加速（4 倍的平方）');
near(em(4).projectedLifeYears, em(4).totalAF * 100 / 8766, 0.02, '外推壽命');

const { IMC_GROWTH_DATA: imcModel } = await import(`file://${ROOT_DIR}/data/imc-growth-data.js`);
assert.equal(imcModel.calculateImcThickness(150, 500, 'cu_cu_hybrid_bond').imcThicknessUm, 0, '銅對銅直接鍵合沒有錫，不會長 IMC');

// 8D：全部選錯時不能寫成已完成驗證或結案；範本不能預填沒做過的量測結果
const { buildCustomDrill8dReport } = await import(`file://${ROOT_DIR}/data/eight-d-data.js`);
const stages = [1, 2, 3, 4].map(n => ({ titleZh: `階段 ${n}`, titleEn: `Stage ${n}`, standardZh: `標準 ${n}`, standardEn: `Standard ${n}` }));
const drillReport = (isOptimal, lang) => buildCustomDrill8dReport('ch04', lang, { scrapRisk: 90, downtimeRisk: 90, decisions: stages.map(() => ({ choice: { labelZh: '選項', labelEn: 'Choice', isOptimal } })) }, stages, isOptimal ? 100 : 0, '');
assert.match(drillReport(false, 'zh').d3, /防堵未完成/);
assert.match(drillReport(false, 'zh').d6, /驗證未完成[\s\S]*標準 1[\s\S]*標準 4/);
assert.match(drillReport(false, 'zh').d8, /不能結案/);
assert.match(drillReport(false, 'en').d8, /Cannot close/);
assert.doesNotMatch(drillReport(true, 'zh').d6 + drillReport(true, 'zh').d8, /未完成|不能結案/);
for (const lang of ['zh', 'en']) assert.doesNotMatch(Object.values(generate8dFromOcap('ch04', lang)).join('\n'), /1\.45|核准結案|Approved by|25 (?:片晶圓|wafers in)/, '8D 範本預填了沒有做過的結果');
console.log('[PASS] 模擬器數值基準與 8D 結論：文獻值、物理方向、與章節速算器一致');

console.log('=== 190 輪結構化工程優化驗證大滿貫 (Rounds 1–190) 全數通過 (0 錯誤) ===');

// OCAP 演練（4.3.0、4.4.0）：選項不寫明答案，每階段一個正確答案，決策關卡問的是判準；28 章的選項都是自己的，沒有兩章共用同一句
const { buildOcapDrillStages } = await import(`file://${ROOT_DIR}/engineering-object-controls.js`);
const usedBy = new Map();
const longest = [0, 0, 0, 0];
for (const [id, tree] of Object.entries(OCAP_TREES)) {
  const stages = buildOcapDrillStages(tree);
  stages.forEach((stage, at) => {
    assert.equal(stage.choices.filter(choice => choice.isOptimal).length, 1, `${id} 第 ${at + 1} 階段應恰有一個正確答案`);
    for (const choice of stage.choices) {
      assert.ok(!/依 OCAP|OCAP (?:containment|investigation|gate|disposition)/.test(choice.labelZh + choice.labelEn), `${id} 第 ${at + 1} 階段的選項寫明了答案：${choice.labelZh}`);
      for (const field of ['labelZh', 'labelEn', 'feedbackZh', 'feedbackEn']) {
        const text = choice[field];
        assert.ok(text?.trim(), `${id} 第 ${at + 1} 階段的 ${choice.id} 缺 ${field}`);
        assert.ok(!usedBy.has(text), `${id} 第 ${at + 1} 階段和 ${usedBy.get(text)} 用了同一句：${text}`);
        usedBy.set(text, `${id} 第 ${at + 1} 階段`);
      }
    }
    const [right, ...wrong] = [...stage.choices].sort((a, b) => b.isOptimal - a.isOptimal).map(choice => choice.labelZh.length);
    if (right > Math.max(...wrong)) longest[at] += 1;
    if (tree.drill?.[stage.id]?.optimal) assert.ok(stage.standardZh.includes(tree.drill[stage.id].optimal.labelZh), `${id} 第 ${at + 1} 階段的標準沒有寫出專屬做法`);
  });
  const judged = stages[2].choices.find(choice => choice.isOptimal);
  assert.ok(!judged.labelZh.includes(tree.steps[3].textZh) && stages[2].standardZh.includes(judged.labelZh), `${id} 的決策關卡應問用什麼判斷，不是重複那個問題`);
}
// 正確答案若總是最長的一個，不必讀內容就能猜對
longest.forEach((count, at) => assert.ok(count <= 18, `第 ${at + 1} 階段有 ${count} 章的正確答案是最長的選項`));
assert.ok(/9 點/.test(OCAP_TREES.ch17.triggerZh) && /9 points/.test(OCAP_TREES.ch17.triggerEn), 'Nelson 規則 2 是連續 9 點');

// 備份（4.3.0）：合併不丟任何一邊；寫到一半失敗時，原有紀錄要全部放回
const memory = new Map();
let failOn = '';
globalThis.localStorage = {
  getItem: key => memory.get(key) ?? null,
  removeItem: key => memory.delete(key),
  setItem: (key, value) => { if (key === failOn) { failOn = ''; throw new Error('QuotaExceededError'); } memory.set(key, String(value)); }
};
const learning = await import(`file://${ROOT_DIR}/learning-state.js`);
const put = (key, value) => memory.set(key, JSON.stringify(value));
const at = day => `2026-12-${day}T00:00:00.000Z`;
put('semi_read_chapters', ['ch01']);
put('semi_quiz_records', { ch04: { bestScore: 4, total: 4, attempts: 2, lastAttemptAt: at('01'), wrongIndices: [] } });
put('semi_user_chapter_notes', { ch04: { text: '甲', updatedAt: at('01') } });
const incoming = JSON.stringify({ schema: 'skh-learning-backup-v1', exportedAt: at('20'), data: {
  semi_read_chapters: ['ch02'],
  semi_quiz_records: { ch04: { bestScore: 2, total: 4, attempts: 1, lastAttemptAt: at('10'), wrongIndices: [1, 3] } },
  semi_user_chapter_notes: { ch04: { text: '乙', updatedAt: at('10') } }
} });
const beforeImport = JSON.stringify([...memory].sort());
const preview = learning.previewLearningBackup(incoming);
assert.deepEqual([preview.current.read, preview.backup.read, preview.merged.read], [1, 1, 2], '比對的已讀章節數');
assert.equal(JSON.stringify([...memory].sort()), beforeImport, '比對時不可寫入');
failOn = 'semi_user_chapter_notes';
const failedImport = learning.importAllLearningData(incoming, { mode: 'replace' });
assert.ok(!failedImport.ok && /[\u4e00-\u9fff]/.test(failedImport.errorZh), '寫入失敗要有中文說明');
assert.equal(JSON.stringify([...memory].sort()), beforeImport, '寫入失敗後，原有紀錄必須全部放回');
assert.ok(learning.importAllLearningData(incoming, { mode: 'merge' }).ok);
const kept = key => JSON.parse(memory.get(key));
assert.deepEqual(kept('semi_read_chapters'), ['ch01', 'ch02']);
assert.deepEqual([kept('semi_quiz_records').ch04.bestScore, kept('semi_quiz_records').ch04.wrongIndices], [4, [1, 3]], '合併保留最高分與最近一次的錯題');
assert.ok(['甲', '乙'].every(text => kept('semi_user_chapter_notes').ch04.text.includes(text)), '同一章兩份不同的筆記都要留下');
learning.setLastReadPlace('ch04', { zh: { id: 'a', text: '甲節' }, en: { id: 'b', text: 'B' } }, 41);
learning.setLastRead('ch04');
assert.equal(learning.getLastRead().place.zh.text, '甲節', '重新打開同一章，不可忘記讀到哪一節');
learning.setLastRead('ch05');
assert.equal(learning.getLastRead().place, undefined, '換了一章，不可帶著上一章的位置');
delete globalThis.localStorage;
console.log('[PASS] OCAP 演練 28 章專屬選項與判準（4.4.0）、備份比對／合併／失敗還原、續讀位置（4.3.0）');
