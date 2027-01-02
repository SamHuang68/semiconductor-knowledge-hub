import { getScenario } from './data/scenario-paths.js';
import { getPreferredLang } from './extended-exploration.js';
import { getSignalPractice, recordSignalPractice } from './learning-state.js';

// 人工編排的教學示例；數值只決定圖形座標，不是量測資料或 SPC 判定器。
const EXAMPLES = [
  {
    id: 'baseline',
    values: [48, 54, 46, 52, 47, 55, 49, 53, 45, 51, 46, 52],
    titleZh: '基準波動',
    titleEn: 'Baseline Variation',
    noteZh: '對照中心線上下的交錯波動；此例沒有單點越界，不代表產品合格或免除其他規則檢查。',
    noteEn: 'Alternating variation around the centerline. No single point exceeds control limits here, which does not certify product conformance or waive other control rules.'
  },
  {
    id: 'single',
    values: [48, 54, 46, 52, 47, 55, 49, 91, 45, 51, 46, 52],
    titleZh: '單點越界',
    titleEn: 'Single Point Out of Control',
    noteZh: '第 8 點超出上管制界限。這是製程訊號，不能據此判定產品超規，也不能直接認定根因。',
    noteEn: 'Point 8 exceeds the upper control limit. This is an in-line process signal—it does not establish product nonconformance or directly identify the root cause.'
  },
  {
    id: 'shift',
    values: [48, 54, 46, 58, 62, 57, 64, 61, 66, 63, 59, 65],
    titleZh: '連續偏移',
    titleEn: 'Consecutive Run Shift',
    noteZh: '第 4 點起連續位於中心線上方，且都在管制界限內。點數只供觀察型態，異常判定仍依適用規則。',
    noteEn: 'Points from #4 onward remain consecutively above the centerline while staying inside control limits. Point counts illustrate pattern recognition; actual excursions follow applicable rules.'
  }
];

const UI = {
  zh: {
    aboveUcl: '超出上管制界限',
    belowLcl: '低於下管制界限',
    aboveCl: '界限內，中心線上方',
    belowCl: '界限內，中心線下方',
    onCl: '位於中心線',
    ucl: '上管制界限',
    cl: '中心線',
    lcl: '下管制界限',
    ptFirst: '第 1 點',
    ptOrder: '量測順序 →',
    ptLast: '第 12 點',
    aboveWord: '上',
    belowWord: '下',
    oocTitle: points => `第 ${points.join('、')} 點越過管制界限`,
    oocText: '先核對量測有效性，再依既定異常規則與 OCAP 處理。後續點回到界限內，也不會自動解除先前的警訊。',
    runTitle: (run, dir) => `末段連續 ${run} 點在中心線${dir}方`,
    runText: '目前沒有單點越界，但同側型態值得對照適用的連續點規則。這裡只描述看見的型態，不設定通用異常門檻。',
    firstPtTitle: '目前只看到第 1 點',
    inLimitTitle: '目前顯示的點都在管制界限內',
    inLimitText: '資料還要連同量測條件與其他適用規則判讀；單憑這張教學圖，不能證明製程穩定或產品合格。',
    chartAria: (title, count, obsTitle) => `${title}，顯示前 ${count} 點。${obsTitle}。本圖未繪出規格界限。`,
    previewLabel: (title, count) => `教學示例：${title} · 前 ${count} 點`,
    currentPt: (count, pos) => `目前第 ${count} 點：${pos}`,
    kicker: '換個訊號 · 看出判讀差別',
    heading: '如果量測曲線變成這樣？',
    backDetail: '返回解說 ↑',
    intro: '選一種教學示例，再逐點展開，觀察新資料如何改變你看到的型態。',
    groupAria: '選擇訊號示例',
    plotTitle: '管制圖概念示意',
    plotSubtitle: '人工示例，無實際單位',
    legendKey: '圓點：已顯示資料　×：超出管制界限',
    obsKicker: '只根據目前顯示的點',
    countPrefix: '顯示到第 ',
    countSuffix: ' 點，共 12 點',
    sliderAria: count => `已顯示前 ${count} 點，共 12 點`,
    btnStart: '從第 1 點開始',
    btnPrev: '← 前一點',
    btnNext: '下一點 →',
    dataSummary: '查看目前各點的相對位置',
    tableCaption: '僅列已顯示資料，不提供實際量測值',
    colOrder: '量測順序',
    colPos: '相對位置',
    pointRow: i => `第 ${i} 點`,
    noteSummary: '查看這組完整示例的解說',
    pathsHeading: '帶著觀察，回到處理流程',
    pathsDesc: '圖形描述與處理權責分開：先判讀規則，再選符合實際條件的路徑。',
    pathsNavAria: '訊號判讀後的閱讀路徑',
    normalPrefix: '未觸發時：',
    excursionPrefix: '符合異常規則時：',
    boundary: '本圖只畫管制界限，沒有規格界限，不能判定產品超規。示例不代表即時量測；異常規則、OCAP 與放行依現場權責執行。',
    sourceLink: '教材依據：第 17 章・製程管制與 SPC ↗',
    practiceBadge: (count, total) => `已演練 ${count}/${total} 種訊號`
  },
  en: {
    aboveUcl: 'Above Upper Control Limit',
    belowLcl: 'Below Lower Control Limit',
    aboveCl: 'Within limits, above centerline',
    belowCl: 'Within limits, below centerline',
    onCl: 'On centerline',
    ucl: 'Upper Control Limit',
    cl: 'Centerline',
    lcl: 'Lower Control Limit',
    ptFirst: 'Point 1',
    ptOrder: 'Measurement Order →',
    ptLast: 'Point 12',
    aboveWord: 'above',
    belowWord: 'below',
    oocTitle: points => `Point${points.length > 1 ? 's' : ''} ${points.join(', ')} exceeded control limits`,
    oocText: 'Verify metrology validity first, then follow established excursion rules and OCAP. Later points returning inside limits do not clear prior alarms automatically.',
    runTitle: (run, dir) => `Last ${run} consecutive points ${dir} centerline`,
    runText: 'No single point exceeds limits yet, but same-side runs warrant checking applicable run rules. This only describes the observed pattern without setting a universal threshold.',
    firstPtTitle: 'Only Point 1 is shown',
    inLimitTitle: 'All displayed points are within control limits',
    inLimitText: 'Readings must be interpreted alongside metrology conditions and all applicable rules; this teaching chart alone cannot prove process stability or product conformance.',
    chartAria: (title, count, obsTitle) => `${title}, showing first ${count} points. ${obsTitle}. Specification limits are not drawn.`,
    previewLabel: (title, count) => `Teaching Example: ${title} · First ${count} pts`,
    currentPt: (count, pos) => `Current Point ${count}: ${pos}`,
    kicker: 'Compare Signals · See Diagnostic Differences',
    heading: 'What if the measurement trace looks like this?',
    backDetail: 'Back to Explanation ↑',
    intro: 'Select a teaching example and step through each point to see how new data alters the observed pattern.',
    groupAria: 'Select signal example',
    plotTitle: 'Control Chart Concept',
    plotSubtitle: 'Illustrative data, no physical units',
    legendKey: 'Dot: displayed data · ×: out of control limits',
    obsKicker: 'Based solely on currently displayed points',
    countPrefix: 'Showing up to point ',
    countSuffix: ' of 12',
    sliderAria: count => `Showing first ${count} of 12 points`,
    btnStart: 'Start from Point 1',
    btnPrev: '← Previous',
    btnNext: 'Next Point →',
    dataSummary: 'Inspect relative position of displayed points',
    tableCaption: 'Lists displayed points only; no actual metrology values',
    colOrder: 'Order',
    colPos: 'Relative Position',
    pointRow: i => `Point ${i}`,
    noteSummary: 'View full notes for this example',
    pathsHeading: 'Bring your observation back to the workflow',
    pathsDesc: 'Separate pattern description from disposition authority: check the rules first, then choose the matching path.',
    pathsNavAria: 'Follow-up workflow paths after signal reading',
    normalPrefix: 'When not triggered: ',
    excursionPrefix: 'When excursion rule matches: ',
    boundary: 'This chart draws only control limits, not specification limits, and cannot judge product conformance. Examples are not live metrology; rules, OCAP, and disposition follow site authority.',
    sourceLink: 'Curriculum Source: Chapter 17 · Process Control & SPC ↗',
    practiceBadge: (count, total) => `Practiced ${count}/${total} signals`
  }
};

// example 是使用者選過的示例；還沒選之前照流程步驟給預設：暫停圈定與追查根因時已有異常，顯示越界示例
const state = { example: null, step: null, count: 12, open: false };
export const setSignalStep = id => { state.step = id; };
const resolveLang = lang => (lang === 'en' || lang === 'zh' ? lang : getPreferredLang());
const isEnLang = lang => resolveLang(lang) === 'en';
const t = lang => (isEnLang(lang) ? UI.en : UI.zh);
const currentId = () => state.example ?? (['hold', 'cause'].includes(state.step) ? 'single' : 'baseline');
const current = () => EXAMPLES.find(example => example.id === currentId());
const exampleTitle = (ex, lang) => (isEnLang(lang) ? ex.titleEn : ex.titleZh);
const exampleNote = (ex, lang) => (isEnLang(lang) ? ex.noteEn : ex.noteZh);
const values = () => current().values.slice(0, state.count);
const side = value => Math.sign(value - 50);

function position(value, lang) {
  const dict = t(lang);
  return value > 80 ? dict.aboveUcl : value < 20 ? dict.belowLcl : value > 50 ? dict.aboveCl : value < 50 ? dict.belowCl : dict.onCl;
}

function observation(lang) {
  const dict = t(lang);
  const shown = values();
  const outside = shown.flatMap((value, i) => (value > 80 || value < 20 ? [i + 1] : []));
  let run = 1;
  while (run < shown.length && side(shown.at(-run - 1)) === side(shown.at(-1))) run++;
  if (outside.length) return { title: dict.oocTitle(outside), text: dict.oocText, marked: outside };
  if (run >= 2 && side(shown.at(-1))) {
    const dir = shown.at(-1) > 50 ? dict.aboveWord : dict.belowWord;
    return { title: dict.runTitle(run, dir), text: dict.runText, marked: [] };
  }
  return {
    title: state.count === 1 ? dict.firstPtTitle : dict.inLimitTitle,
    text: dict.inLimitText,
    marked: []
  };
}

function chart(lang) {
  const dict = t(lang);
  const shown = values();
  const result = observation(lang);
  // 圖會隨欄寬拉長，座標用百分比，點和叉的大小用像素，任何寬度都不會被壓扁
  const x = index => `${((12 + index * 52) / 5.96).toFixed(3)}%`;
  const y = value => `${((220 - value * 2) / 2.4).toFixed(3)}%`;
  const rule = (at, cls) => `<line x1="0" x2="100%" y1="${at}" y2="${at}" class="${cls}"/>`;
  return `<div class="signal-chart"><div class="signal-axis" aria-hidden="true"><span>${dict.ucl}</span><span>${dict.cl}</span><span>${dict.lcl}</span></div><svg role="img" aria-label="${dict.chartAria(exampleTitle(current(), lang), state.count, result.title)}">${rule('25%', 'signal-limit')}${rule('75%', 'signal-limit')}${rule('50%', 'signal-center')}${shown.slice(1).map((value, i) => `<line x1="${x(i)}" y1="${y(shown[i])}" x2="${x(i + 1)}" y2="${y(value)}" class="signal-trace"/>`).join('')}${shown.map((value, i) => `<circle cx="${x(i)}" cy="${y(value)}" r="${i === shown.length - 1 ? 6 : 4}" class="signal-point ${result.marked.includes(i + 1) ? 'is-outside' : ''}"/>`).join('')}${result.marked.map(point => `<path d="M-5 -5l10 10m0-10-10 10" class="signal-cross" style="transform:translate(${x(point - 1)}, ${y(shown[point - 1])})"/>`).join('')}</svg></div><div class="signal-order"><span>${dict.ptFirst}</span><span>${dict.ptOrder}</span><span>${dict.ptLast}</span></div>`;
}

export const signalIsOpen = () => state.open;
export function signalPreview(lang) {
  return `<div id="qualityPreview" class="signal-preview">${chart(lang)}<p>${t(lang).previewLabel(exampleTitle(current(), lang), state.count)}</p></div>`;
}

function reading(lang) {
  const dict = t(lang);
  const result = observation(lang);
  return `<strong>${result.title}</strong><p>${result.text}</p><p class="signal-last">${dict.currentPt(state.count, position(values().at(-1), lang))}</p>`;
}

function practicedCount() {
  const { completedExamples } = getSignalPractice();
  const validIds = new Set(EXAMPLES.map(item => item.id));
  return completedExamples.filter(id => validIds.has(id)).length;
}

function practiceBadgeText(lang) {
  return t(lang).practiceBadge(practicedCount(), EXAMPLES.length);
}

export function renderSignalLab(lang) {
  const activeLang = resolveLang(lang);
  const isEn = isEnLang(activeLang);
  const dict = t(activeLang);
  const quality = getScenario('quality');
  const destination = id => {
    const node = quality.nodes.find(item => item.id === id);
    return isEn ? (node?.titleEn || node?.title || '') : (node?.title || '');
  };
  return `<section id="signalLab" class="signal-lab" data-lang="${activeLang}" ${state.open ? '' : 'hidden'} aria-labelledby="signalTitle">
    <div class="signal-heading"><div><p class="explorer-kicker">${dict.kicker}</p><h3 id="signalTitle" tabindex="-1">${dict.heading}</h3><span class="signal-practice-badge" role="status">${practiceBadgeText(activeLang)}</span></div><button type="button" data-explorer-view="detail">${dict.backDetail}</button></div>
    <p class="signal-intro">${dict.intro}</p>
    <div class="signal-examples" role="group" aria-label="${dict.groupAria}">${EXAMPLES.map(example => `<button type="button" data-signal-example="${example.id}" aria-pressed="${currentId() === example.id}">${exampleTitle(example, activeLang)}</button>`).join('')}</div>
    <div class="signal-workspace"><div class="signal-plot"><div class="signal-plot-label"><strong>${dict.plotTitle}</strong><span>${dict.plotSubtitle}</span></div><div id="signalChart">${chart(activeLang)}</div><p class="signal-key">${dict.legendKey}</p></div>
    <div class="signal-reading"><p class="explorer-kicker">${dict.obsKicker}</p><div id="signalObservation" role="status" aria-live="polite">${reading(activeLang)}</div></div></div>
    <div class="signal-controls"><label for="signalCount">${dict.countPrefix}<output id="signalCountValue" for="signalCount">${state.count}</output>${dict.countSuffix}</label><input id="signalCount" type="range" min="1" max="12" step="1" value="${state.count}" aria-valuetext="${dict.sliderAria(state.count)}"><div class="signal-actions"><button type="button" id="signalStart">${dict.btnStart}</button><button type="button" id="signalPrevious" ${state.count === 1 ? 'disabled' : ''}>${dict.btnPrev}</button><button type="button" id="signalNext" ${state.count === 12 ? 'disabled' : ''}>${dict.btnNext}</button></div></div>
    <details class="signal-data"><summary>${dict.dataSummary}</summary><table><caption>${dict.tableCaption}</caption><thead><tr><th scope="col">${dict.colOrder}</th><th scope="col">${dict.colPos}</th></tr></thead><tbody id="signalRows">${rows(activeLang)}</tbody></table></details>
    <details class="signal-explanation"><summary>${dict.noteSummary}</summary><p id="signalExampleNote">${exampleNote(current(), activeLang)}</p></details>
    <div class="signal-paths"><h4>${dict.pathsHeading}</h4><p>${dict.pathsDesc}</p><nav aria-label="${dict.pathsNavAria}"><a href="#explore/quality/decision">${destination('decision')} →</a><a href="#explore/quality/monitor">${dict.normalPrefix}${destination('monitor')} →</a><a href="#explore/quality/hold">${dict.excursionPrefix}${destination('hold')} →</a></nav></div>
    <p class="signal-boundary">${dict.boundary}</p><a class="signal-source" href="#ch17?from=quality%2Fdecision">${dict.sourceLink}</a>
  </section>`;
}

function rows(lang) {
  const dict = t(lang);
  return values().map((value, i) => `<tr><th scope="row">${dict.pointRow(i + 1)}</th><td>${position(value, lang)}</td></tr>`).join('');
}

function bindSignalLabControls(container, lang) {
  const getLang = () => (lang === 'en' || lang === 'zh' ? lang : container.querySelector('#signalLab')?.dataset.lang);
  const refreshBadge = () => {
    const badge = container.querySelector('.signal-practice-badge');
    if (badge) badge.textContent = practiceBadgeText(getLang());
  };
  const markPracticed = exampleId => {
    recordSignalPractice(exampleId);
    refreshBadge();
  };
  const update = () => {
    state.example = currentId(); // 操作過就固定，換步驟不再改
    const activeLang = getLang();
    const dict = t(activeLang);
    container.querySelector('#signalChart').innerHTML = chart(activeLang);
    const previewEl = container.querySelector('#qualityPreview');
    if (previewEl) previewEl.outerHTML = signalPreview(activeLang);
    container.querySelector('#signalObservation').innerHTML = reading(activeLang);
    container.querySelector('#signalCountValue').textContent = state.count;
    const slider = container.querySelector('#signalCount');
    slider.value = state.count;
    slider.setAttribute('aria-valuetext', dict.sliderAria(state.count));
    container.querySelector('#signalPrevious').disabled = state.count === 1;
    container.querySelector('#signalNext').disabled = state.count === 12;
    container.querySelector('#signalRows').innerHTML = rows(activeLang);
    container.querySelector('#signalExampleNote').textContent = exampleNote(current(), activeLang);
    container.querySelectorAll('[data-signal-example]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.signalExample === currentId())));
    refreshBadge();
  };
  container.querySelectorAll('[data-signal-example]').forEach(button => button.addEventListener('click', () => {
    state.example = button.dataset.signalExample;
    state.count = 12;
    recordSignalPractice(state.example);
    update();
  }));
  container.querySelector('#signalCount')?.addEventListener('input', event => {
    state.count = Number(event.target.value);
    if (state.count === 12) recordSignalPractice(currentId());
    update();
  });
  container.querySelector('#signalStart')?.addEventListener('click', () => { state.count = 1; update(); });
  container.querySelector('#signalPrevious')?.addEventListener('click', () => { state.count = Math.max(1, state.count - 1); update(); });
  container.querySelector('#signalNext')?.addEventListener('click', () => {
    state.count = Math.min(12, state.count + 1);
    if (state.count === 12) recordSignalPractice(currentId());
    update();
  });
  const expDetails = container.querySelector('.signal-explanation');
  expDetails?.addEventListener('toggle', () => {
    if (expDetails.open) markPracticed(currentId());
  });
}

export function bindSignalLab(container, revealLab, lang) {
  const toggle = container.querySelector('.signal-toggle');
  if (!toggle) return;
  toggle.addEventListener('click', () => {
    state.open = !state.open;
    toggle.setAttribute('aria-expanded', String(state.open));
    container.querySelector('#signalLab').hidden = !state.open;
    if (state.open) revealLab?.();
  });
  bindSignalLabControls(container, lang);
}

/**
 * Mount the SPC Signal Reading Lab directly inside a standalone container (e.g. `#labs`).
 *
 * @param {HTMLElement} container
 * @param {'zh' | 'en'} [lang]
 */
export function mountSignalReadingLab(container, lang) {
  if (!container) return;
  const activeLang = resolveLang(lang);
  const prevOpen = state.open;
  state.open = true;
  state.step = null;
  container.innerHTML = renderSignalLab(activeLang);
  state.open = prevOpen;
  const lab = container.querySelector('#signalLab');
  if (lab) {
    lab.hidden = false;
    lab.querySelector('[data-explorer-view="detail"]')?.remove();
  }
  bindSignalLabControls(container, activeLang);
}
