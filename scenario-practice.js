import { getPreferredLang } from './extended-exploration.js';
import { getScenarioPractice, saveScenarioPractice, clearScenarioPractice } from './learning-state.js';

// 題目只整理既有教材；不把概念判斷當作生產處置或放行授權。
export const EXERCISES = {
  pattern: {
    node: 'expose',
    chapter: 'ch04',
    answer: 0,
    zh: {
      source: '第 4 章：微影',
      title: '顯影完成，圖形在哪一層？',
      question: '在這張簡化剖面圖中，曝光與顯影已完成，但還沒有進行蝕刻。哪一項描述正確？',
      choices: [
        ['光阻已形成開口，下方目標薄膜仍未被蝕刻。', '微影先在光阻上定義圖形；接下來的蝕刻才把圖形轉移到目標材料。'],
        ['下方薄膜已被挖出電路圖形。', '這把微影和蝕刻混在一起了。顯影去除部分光阻，不等於完成目標薄膜的蝕刻。'],
        ['光阻已經全部移除。', '這一步仍需要有圖形的光阻作為暫時遮罩；去光阻安排在後續加工之後。']
      ],
      boundary: '只對照此頁的簡化蝕刻路徑，不涵蓋所有光阻種類、硬遮罩或其他圖形化流程。'
    },
    en: {
      source: 'Chapter 4: Lithography',
      title: 'After development, which layer holds the pattern?',
      question: 'In this simplified cross-section, exposure and development have finished, but etching has not started yet. Which description is accurate?',
      choices: [
        ['Openings are formed in the photoresist; the target film underneath is still unetched.', 'Lithography defines the pattern in photoresist first; the subsequent etch transfers that pattern into the target material.'],
        ['The circuit trenches are already carved into the target film underneath.', 'This confuses lithography with etching. Developing away photoresist does not etch the underlying target layer.'],
        ['All photoresist has already been stripped away.', 'The patterned photoresist is still needed here as a temporary mask; resist stripping occurs after etching.']
      ],
      boundary: 'Covers only the simplified etch path shown here; excludes specific resist chemistries, hardmasks, or multi-patterning flows.'
    }
  },
  quality: {
    node: 'decision',
    chapter: 'ch17',
    answer: 1,
    zh: {
      source: '第 17 章：SPC 與製程管制',
      title: '仍在規格內，可以忽略警訊嗎？',
      question: '假設量測資料已確認有效，某一點超出既定管制界限，但仍在產品規格內。哪一項理解正確？',
      choices: [
        ['產品還在規格內，所以可以忽略這個訊號。', '管制界限用來及早發現製程異常。仍在規格內，不能抵銷已出現的管制警訊。'],
        ['須依既定異常處理規則追查，但不能單憑它認定產品已超規。', '超出管制界限（OOC）與超出規格界限（OOS）意義不同，後續檢查與處置須依適用的 OCAP 和現場權責執行。'],
        ['已經證明整批產品不合格，應直接報廢。', '這個訊號不足以證明整批產品超規，也不足以決定報廢。仍須確認影響範圍、取得證據並依權責判定處置。']
      ],
      boundary: '本題練習區分管制界限（OOC）與規格界限（OOS），不提供實際界限數值、停機條件或放行授權。'
    },
    en: {
      source: 'Chapter 17: Process Control & SPC',
      title: 'Still within spec—can the alarm be ignored?',
      question: 'Assuming metrology data is validated, one point falls outside control limits while remaining inside product specification limits. Which interpretation is correct?',
      choices: [
        ['Since the product is still within specification, the signal can be ignored.', 'Control limits exist to catch process shifts early. Remaining within spec does not cancel an active control alarm.'],
        ['Investigate per the excursion procedure, without concluding from this alone that the product is out of spec.', 'Out-of-Control (OOC) differs from Out-of-Spec (OOS); follow-up checks and lot disposition must follow the applicable OCAP and authority.'],
        ['The entire lot is proven nonconforming and should be scrapped immediately.', 'An OOC signal alone neither proves lot-wide nonconformance nor justifies scrapping. Scope, evidence, and authorized review are required.']
      ],
      boundary: 'This exercise practices distinguishing OOC from OOS and does not provide actual limits, shutdown triggers, or release authority.'
    }
  },
  dispatch: {
    node: 'recipe',
    chapter: 'ch23',
    answer: 2,
    zh: {
      source: '第 23 章：MES 與晶圓廠自動化',
      title: '晶圓到了機台，就能加工嗎？',
      question: '晶圓盒已送達指定機台，但系統顯示配方（Recipe）版本不符。依教材的防呆概念，哪一項理解正確？',
      choices: [
        ['只要送到正確機台，就可以開始加工。', '搬運位置正確只是其中一項條件。產品、站點、機台狀態、鎖批（Hold）與配方版本等檢查仍各自有作用。'],
        ['先做完再補履歷，就能避免延誤。', '履歷記錄不能補救使用錯誤配方的風險，也不能取代加工前的防呆檢查。'],
        ['版本不符時不應直接開始；須依規範釐清並完成必要確認。', '配方版本核對是加工前的防呆規則。到站、通過檢查與正式加工，是不同的狀態。']
      ],
      boundary: '本題練習理解系統角色與防呆，不提供修改配方、解除鎖批或核准例外的方法。'
    },
    en: {
      source: 'Chapter 23: Fab Systems & Automation',
      title: 'The FOUP arrived at the tool—can processing start?',
      question: 'The carrier has arrived at the assigned tool, but the system flags a recipe version mismatch. Per poka-yoke principles, which action is correct?',
      choices: [
        ['Start processing immediately as long as it reached the right tool.', 'Physical arrival is only one prerequisite. Product, operation, tool state, lot hold, and recipe revision checks each serve a distinct gate.'],
        ['Run the lot first and backfill the genealogy log afterward to save cycle time.', 'Audit logs cannot undo the damage of running an incorrect recipe and never substitute for pre-run poka-yoke interlocks.'],
        ['Do not start while mismatched; clarify and complete required verification per procedure.', 'Recipe revision verification is a mandatory pre-process interlock. Arrival, gate clearance, and active processing are separate states.']
      ],
      boundary: 'This exercise illustrates system gating and poka-yoke concepts; it does not cover modifying recipes, releasing holds, or approving exceptions.'
    }
  }
};

const UI = {
  zh: {
    kicker: '03 / 試著判斷',
    correct: '判斷正確',
    incorrect: '再想一想',
    reset: '重新作答',
    diagramLink: '對照流程圖 →',
    sourcePrefix: '閱讀依據：'
  },
  en: {
    kicker: '03 / Concept Check',
    correct: 'Correct Reasoning',
    incorrect: 'Reconsider',
    reset: 'Reset Answer',
    diagramLink: 'Compare Flow Diagram →',
    sourcePrefix: 'Curriculum Source: '
  }
};

const responses = new Map();
const isEnLang = () => getPreferredLang() === 'en';
export const hasPractice = id => Boolean(EXERCISES[id]);

function hasStorage() {
  try {
    return typeof globalThis !== 'undefined' && Boolean(globalThis.localStorage);
  } catch {
    return false;
  }
}

function getSavedSelection(id) {
  if (hasStorage()) {
    const saved = getScenarioPractice()[id];
    if (saved && Number.isInteger(saved.selected) && saved.selected >= 0) {
      return saved.selected;
    }
    responses.delete(id);
    return undefined;
  }
  return responses.get(id);
}

function feedback(id, selected) {
  if (selected === undefined) return '';
  const isEn = isEnLang();
  const base = EXERCISES[id];
  const copy = isEn ? base.en : base.zh;
  const dict = isEn ? UI.en : UI.zh;
  return `<strong>${selected === base.answer ? dict.correct : dict.incorrect}</strong><p>${copy.choices[selected][1]}</p>`;
}

export function renderPractice(id) {
  const base = EXERCISES[id];
  if (!base) return '';
  const isEn = isEnLang();
  const copy = isEn ? base.en : base.zh;
  const dict = isEn ? UI.en : UI.zh;
  const selected = getSavedSelection(id);
  return `<section class="practice-panel" aria-labelledby="practiceTitle">
    <p class="explorer-kicker">${dict.kicker}</p><h3 id="practiceTitle" tabindex="-1">${copy.title}</h3>
    <p id="practiceQuestion">${copy.question}</p>
    <div class="practice-choices" role="group" aria-labelledby="practiceQuestion">${copy.choices.map((choice, i) => `<button type="button" class="practice-choice" data-answer="${i}" aria-pressed="${selected === i}"><span aria-hidden="true">${String.fromCharCode(65 + i)}</span><span>${choice[0]}</span></button>`).join('')}</div>
    <div class="practice-feedback" role="status" aria-live="polite" aria-atomic="true">${feedback(id, selected)}</div>
    <div class="practice-actions"><button type="button" class="practice-reset" ${selected === undefined ? 'hidden' : ''}>${dict.reset}</button><a href="#explore/${id}/${base.node}" class="practice-diagram">${dict.diagramLink}</a><a href="#${base.chapter}?from=${id}%2F${base.node}">${dict.sourcePrefix}${copy.source} ↗</a></div>
    <p class="practice-boundary">${copy.boundary}</p>
  </section>`;
}

export function bindPractice(container, id) {
  const panel = container.querySelector('.practice-panel');
  if (!panel) return;
  const choices = [...panel.querySelectorAll('[data-answer]')];
  const reset = panel.querySelector('.practice-reset');
  choices.forEach((button, i) => button.addEventListener('click', () => {
    const res = saveScenarioPractice(id, i, i === EXERCISES[id].answer);
    if (!res.ok) responses.set(id, i);
    choices.forEach((choice, index) => choice.setAttribute('aria-pressed', String(index === i)));
    panel.querySelector('.practice-feedback').innerHTML = feedback(id, i);
    reset.hidden = false;
  }));
  reset.addEventListener('click', () => {
    responses.delete(id);
    clearScenarioPractice(id);
    choices.forEach(choice => choice.setAttribute('aria-pressed', 'false'));
    panel.querySelector('.practice-feedback').textContent = '';
    reset.hidden = true;
    choices[0].focus();
  });
}
