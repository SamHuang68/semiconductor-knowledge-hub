/**
 * labs-page.js
 * Renders and binds the `#labs` Semiconductor Engineering Workbench:
 * - Tab `simulators`: 21 interactive engineering simulators + Unit Converter + SPC Signal Lab
 * - Tab `tools` (+ `#labs/wrong-review`): 28-chapter tools, 8-Domain Mastery, Wrong-Question Review
 * - Tab `topology`: 28-node interactive Knowledge Topology DAG SVG
 * - Tab `notebook`: Notes & 3-color highlights overview, Markdown export, and JSON backup/restore
 */

import { CHAPTER_CATALOG, loadChapterRecord } from './data/chapters-data.js';
import { PHYSICS_CALCULATORS } from './data/calculators-data.js';
import { OCAP_TREES } from './data/ocap-data.js';
import { CONCEPT_QUIZZES, DOMAIN_MASTERY_CATEGORIES } from './data/quiz-data.js';
import { CHAPTER_DEPENDENCIES } from './data/learning-topology-data.js';
import {
  HIGHLIGHT_COLORS,
  getAllChapterNotes,
  saveChapterNote,
  clearChapterNote,
  getAllHighlights,
  removeHighlight,
  exportNotebookToMarkdown
} from './data/notebook-manager.js';
import {
  LEARNING_STATE_EVENT,
  getReadChapters,
  getExploredModels,
  getLastRead,
  getQuizRecords,
  getWrongQuestions,
  clearWrongQuestion,
  getOcapDrills,
  getSignalPractice,
  getLearningSummary,
  exportAllLearningData,
  importAllLearningData,
  previewLearningBackup
} from './learning-state.js';
import { LABS_CATEGORIES, LABS_SIMULATORS, getSimulatorMeta } from './labs-catalog.js';
import { mountSimulator } from './labs-simulators.js';
import { getPreferredLang } from './extended-exploration.js';
import { breadcrumbHtml, bindScrollFade, revealActiveTab } from './route-chrome.js';
import { icon } from './icons.js';

const esc = str => String(str ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

const CHAPTER_MAP = new Map(CHAPTER_CATALOG.map(ch => [ch.id, ch]));

const LABS_UI = {
  zh: {
    crumbHome: '首頁',
    crumbLabs: '互動實驗室',
    kicker: '半導體工程實戰實驗室',
    title: '半導體製造互動實驗室與學習總覽',
    lead: '整合 21 座互動工程模擬器與單位換算、28 章物理速算與 OCAP 演練、知識拓撲技能樹與研習筆記備份。',
    statSims: '互動模擬器',
    statTools: '章節工具箱',
    statMastery: '快測掌握度',
    statNotes: '筆記與劃記',
    tabSimulators: '互動工程模擬器',
    tabTools: '28 章工具與錯題複習',
    tabTopology: '知識拓撲技能樹',
    tabNotebook: '研習筆記與備份',
    simFilterPlaceholder: '搜尋模擬器名稱或關鍵字...',
    simChapterPrefix: '對應教材',
    simLaunch: '載入模擬器',
    simActive: '操作中',
    simStageTitle: '即時參數控制與視覺化舞台',
    toolsSubToolbox: '28 章工程工具箱',
    toolsSubWrong: '錯題複習模式',
    toolsFilterPlaceholder: '篩選章節編號或標題...',
    btnCalc: '物理速算器',
    btnOcap: 'OCAP 決策樹',
    btnQuiz: '隨堂快測',
    quizBestLabel: '快測最高分',
    quizNotTaken: '尚未測驗',
    ocapDrillLabel: 'OCAP 演練',
    signalCardTitle: 'SPC 管制圖訊號判讀實驗室',
    signalCardDesc: '透過基準波動、單點越界與連續同側偏移示例，逐點練習管制圖判讀與現場處理邊界。',
    signalCardBtn: '前往訊號判讀實驗室',
    domainHeading: '八大工程領域快測掌握度',
    wrongHeading: '跨章節錯題複習模式',
    wrongEmpty: '目前沒有待複習的錯題！完成各章隨堂快測後，答錯題目會自動集中於此供複習與跳轉課文。',
    wrongAnswerBtn: '確認答案',
    wrongCorrectMsg: '回答正確！此題已從待複習錯題清單移除。',
    wrongRetryMsg: '答案仍有誤，請對照下方物理解析或回到課文段落再確認一次。',
    wrongReadSection: '回到課文對應段落 →',
    wrongReadChapter: '回到本章課文 →',
    topoHeading: '28 章半導體知識拓撲技能樹',
    topoDesc: '點擊任一節點可檢視先修與後續延伸章節、學習掌握狀態，並直接開啟閱讀或隨堂快測。',
    topoLegendUnread: '尚未開始',
    topoLegendProgress: '探索／學習中',
    topoLegendRead: '已讀完成',
    topoLegendMastered: '已精熟（已讀＋快測 ≥ 75%）',
    topoPrereqs: '前置先修章節',
    topoSuccessors: '後續延伸章節',
    topoNone: '無（起點／終點章節）',
    topoReadBtn: '閱讀本章',
    nbHeading: '章節研習筆記與三色螢光標記總覽',
    nbFilterChapter: '依章節篩選',
    nbAllChapters: '全部章節',
    nbAllColors: '全部色彩',
    nbExportMd: '匯出 Markdown 筆記',
    nbNotesTitle: '章節筆記便簽',
    nbNotesEmpty: '尚無章節筆記。可在任一章節工具列點擊「本章筆記」開始撰寫。',
    nbSaveBtn: '儲存',
    nbClearBtn: '清除',
    nbSavedOk: '已儲存筆記',
    nbSaveFail: '沒有存成功：瀏覽器的儲存空間已滿或被停用。請先複製這段文字。',
    nbCleared: '已清除筆記：',
    nbUndo: '復原',
    nbHighlightsTitle: '正文三色無塵室劃記摘錄',
    nbHighlightsEmpty: '尚無劃記摘錄。在章節正文選取文字即可加上琥珀黃、天青或合格綠螢光標記。',
    nbDeleteHl: '移除劃記',
    nbBackupTitle: '學習紀錄與筆記統一備份（JSON）',
    nbBackupDesc: '匯出或還原全站 11 項本地學習紀錄（已讀章節、書籤、模型探索、快測成績、錯題、OCAP 演練、筆記與劃記）。',
    nbExportJson: '匯出 JSON 備份',
    nbImportFile: '從 JSON 檔案匯入還原',
    nbImportPaste: '或貼上 JSON 備份內容並匯入',
    nbImportBtn: '比對這份備份',
    nbImportOk: '已用備份取代這台裝置的紀錄。',
    nbMergeOk: '已合併兩邊的紀錄。',
    nbCompareTitle: '匯入前先比對',
    nbCompareDate: day => `備份日期：${day}`,
    nbCompareCols: ['項目', '這台裝置', '備份檔', '合併後'],
    nbCompareRows: { read: '已讀章節', bookmarks: '收藏章節', models: '已探索模型', notes: '章節筆記', highlights: '螢光劃記', quizzes: '快測紀錄', drills: 'OCAP 演練', worksheets: '8D 草稿' },
    nbCompareHelp: '合併會保留兩邊的紀錄；同一章的筆記不同時，兩份都留下，新的在前。取代會用備份檔的內容蓋掉這台裝置的同名項目，不能復原。',
    nbCompareMissing: names => `備份檔沒有這幾項，兩種做法都不會更動：${names.join('、')}。`,
    nbCompareLimit: '螢光劃記最多保留 200 筆，合併時先保留這台裝置的。',
    nbMergeBtn: '合併（建議）',
    nbReplaceBtn: '用備份取代',
    nbCancelBtn: '取消',
    nbImportErr: '匯入失敗：'
  },
  en: {
    crumbHome: 'Home',
    crumbLabs: 'Engineering Labs',
    kicker: 'Semiconductor Engineering Workbench',
    title: 'Interactive Engineering Labs & Learning Hub',
    lead: 'Unifies 21 interactive engineering simulators, 28 chapter physics calculators & OCAP drills, the knowledge topology skill tree, and study notebook backup.',
    statSims: 'Simulators',
    statTools: 'Chapter Toolkits',
    statMastery: 'Quiz Mastery',
    statNotes: 'Notes & Highlights',
    tabSimulators: 'Interactive Simulators',
    tabTools: '28-Ch Tools & Wrong Review',
    tabTopology: 'Knowledge Topology Tree',
    tabNotebook: 'Notebook & JSON Backup',
    simFilterPlaceholder: 'Search simulator name or keyword...',
    simChapterPrefix: 'Source Chapter',
    simLaunch: 'Load Simulator',
    simActive: 'Active',
    simStageTitle: 'Interactive Parameter Controls & Visualization Stage',
    toolsSubToolbox: '28-Chapter Toolkit',
    toolsSubWrong: 'Wrong-Question Review',
    toolsFilterPlaceholder: 'Filter chapter ID or title...',
    btnCalc: 'Physics Sandbox',
    btnOcap: 'OCAP & Drill',
    btnQuiz: 'Quick Quiz',
    quizBestLabel: 'Best Quiz',
    quizNotTaken: 'Not attempted',
    ocapDrillLabel: 'OCAP Drill',
    signalCardTitle: 'SPC Control Chart Signal Reading Lab',
    signalCardDesc: 'Step through baseline variation, out-of-control excursions, and consecutive run shifts to practice signal recognition.',
    signalCardBtn: 'Open Signal Reading Lab',
    domainHeading: '8-Domain Engineering Mastery',
    wrongHeading: 'Cross-Chapter Wrong-Question Review',
    wrongEmpty: 'No pending wrong questions! Missed items from any chapter quiz will appear here with direct section links.',
    wrongAnswerBtn: 'Check Answer',
    wrongCorrectMsg: 'Correct! This question has been cleared from your review list.',
    wrongRetryMsg: 'Not quite right. Review the physics explanation or revisit the source section below.',
    wrongReadSection: 'Jump to Source Section →',
    wrongReadChapter: 'Open Source Chapter →',
    topoHeading: '28-Chapter Semiconductor Knowledge Topology Tree',
    topoDesc: 'Select any node to inspect prerequisite and successor dependencies, live mastery status, and jump straight to reading or quizzing.',
    topoLegendUnread: 'Unread',
    topoLegendProgress: 'In Progress',
    topoLegendRead: 'Read Complete',
    topoLegendMastered: 'Mastered (Read + Quiz >= 75%)',
    topoPrereqs: 'Prerequisites',
    topoSuccessors: 'Next Chapters',
    topoNone: 'None (Root / Terminal)',
    topoReadBtn: 'Read Chapter',
    nbHeading: 'Chapter Study Notes & 3-Color Highlights Overview',
    nbFilterChapter: 'Filter by Chapter',
    nbAllChapters: 'All Chapters',
    nbAllColors: 'All Colors',
    nbExportMd: 'Export Markdown Notes',
    nbNotesTitle: 'Chapter Notes',
    nbNotesEmpty: 'No chapter notes yet. Open any chapter and click "Chapter Notes" in the toolbar to start writing.',
    nbSaveBtn: 'Save',
    nbClearBtn: 'Clear',
    nbSavedOk: 'Note saved',
    nbSaveFail: 'Not saved: browser storage is full or disabled. Copy this text first.',
    nbCleared: 'Note cleared: ',
    nbUndo: 'Undo',
    nbHighlightsTitle: '3-Color Cleanroom Highlights',
    nbHighlightsEmpty: 'No highlights saved yet. Select text inside any chapter article body to apply Amber, Cyan, or Emerald highlights.',
    nbDeleteHl: 'Remove Highlight',
    nbBackupTitle: 'Unified Learning State & Notes Backup (JSON)',
    nbBackupDesc: 'Export or restore all 11 local learning records (read progress, bookmarks, explored models, quiz scores, wrong items, OCAP drills, notes, and highlights).',
    nbExportJson: 'Export JSON Backup',
    nbImportFile: 'Restore from JSON File',
    nbImportPaste: 'Or paste JSON backup text to import',
    nbImportBtn: 'Compare This Backup',
    nbImportOk: 'The records on this device were replaced with the backup.',
    nbMergeOk: 'Records from both sides were merged.',
    nbCompareTitle: 'Compare Before Importing',
    nbCompareDate: day => `Backup date: ${day}`,
    nbCompareCols: ['Item', 'This device', 'Backup', 'After merging'],
    nbCompareRows: { read: 'Read chapters', bookmarks: 'Bookmarks', models: 'Explored models', notes: 'Chapter notes', highlights: 'Highlights', quizzes: 'Quiz records', drills: 'OCAP drills', worksheets: '8D drafts' },
    nbCompareHelp: 'Merging keeps the records from both sides. If a chapter has two different notes, both are kept, newest first. Replacing overwrites the same items on this device and cannot be undone.',
    nbCompareMissing: names => `Not in the backup, so left unchanged either way: ${names.join(', ')}.`,
    nbCompareLimit: 'At most 200 highlights are kept. When merging, the ones on this device come first.',
    nbMergeBtn: 'Merge (Recommended)',
    nbReplaceBtn: 'Replace with Backup',
    nbCancelBtn: 'Cancel',
    nbImportErr: 'Import failed: '
  }
};

// Local UI state within `#labs` session
const UI_STATE = {
  category: 'all',
  simQuery: '',
  selectedSimId: 'unit_converter',
  toolsSubMode: 'toolbox', // 'toolbox' | 'wrong-review'
  toolsQuery: '',
  topoSelectedId: 'ch00',
  nbChapterFilter: 'all',
  nbColorFilter: 'all',
  clearedNote: null, // { chId, text }，剛清除的筆記，可以復原
  backupStatus: null, // { tone: 'is-ok' | 'is-err', text: string } | null
  importDraft: '', // 貼上的備份內容；內容有誤時留著，讓讀者補齊
  pendingImport: '', // 等讀者選「合併」或「取代」的備份內容
  wrongSelectedOptions: new Map(), // `${chId}:${qIdx}` -> idx
  wrongFeedback: new Map() // `${chId}:${qIdx}` -> { correct }
};

let activeTeardown = null;
// 在頁內換分頁時，網址改變會讓整頁重畫一次：畫面留在原處，焦點回到剛按的按鈕。null 表示從別處進來
let inPageTrail = null;

// 各子路由進來時停在哪裡；不在表內的由頁首開始
const LANDINGS = {
  tools: '.labs-toolbox-section',
  'wrong-review': '#labsWrongHeading',
  topology: '#labsTopoHeading',
  notebook: '#labsNbHeading'
};

function parseOpts(opts) {
  let subRoute = '';
  let lang = getPreferredLang();

  if (typeof opts === 'string') {
    subRoute = opts.replace(/^#?labs\/?/i, '');
  } else if (opts && typeof opts === 'object') {
    if (opts.lang === 'zh' || opts.lang === 'en') lang = opts.lang;
    if (typeof opts.subRoute === 'string') subRoute = opts.subRoute.replace(/^#?labs\/?/i, '');
    else if (typeof opts.route === 'string') subRoute = opts.route.replace(/^#?labs\/?/i, '');
    else if (typeof opts.tab === 'string') subRoute = opts.tab;
    if (typeof opts.simId === 'string' && opts.simId) {
      subRoute = `sim/${opts.simId}`;
    }
  } else if (typeof window !== 'undefined' && window.location?.hash) {
    subRoute = window.location.hash.split('?')[0].replace(/^#?labs\/?/i, '');
  }

  const clean = subRoute.replace(/^\/+|\/+$/g, '');
  let tab = 'simulators';
  let simId = UI_STATE.selectedSimId;
  let toolsMode = UI_STATE.toolsSubMode;
  let landing = LANDINGS[clean] || '';

  if (clean === 'unit') {
    tab = 'simulators';
    simId = 'unit_converter';
    landing = '#labsSimStage';
  } else if (clean.startsWith('sim/')) {
    const candidate = clean.slice(4);
    if (getSimulatorMeta(candidate)) {
      simId = candidate;
      landing = '#labsSimStage';
    }
    tab = 'simulators';
  } else if (clean === 'simulators' || clean === '') {
    tab = 'simulators';
  } else if (clean === 'tools') {
    tab = 'tools';
    toolsMode = 'toolbox';
  } else if (clean === 'wrong-review') {
    tab = 'tools';
    toolsMode = 'wrong-review';
  } else if (clean === 'topology') {
    tab = 'topology';
  } else if (clean === 'notebook') {
    tab = 'notebook';
  }

  UI_STATE.selectedSimId = simId;
  UI_STATE.toolsSubMode = toolsMode;

  return { tab, simId, toolsMode, lang, isEn: lang === 'en', landing };
}

function chapterShortLabel(chId, isEn) {
  const ch = CHAPTER_MAP.get(chId);
  if (!ch) return chId.toUpperCase();
  if (chId.startsWith('ch')) {
    const n = chId.slice(2);
    return isEn ? `CH ${n}: ${ch.shortTitleEn}` : `CH ${n} · ${ch.shortTitle}`;
  }
  return isEn ? ch.shortTitleEn : ch.shortTitle;
}

function chapterCode(chId) {
  if (chId.startsWith('ch')) return `CH ${chId.slice(2)}`;
  if (chId === 'app-glossary') return 'APP A';
  if (chId === 'app-jargon') return 'APP B';
  if (chId === 'app-reading') return 'APP C';
  return chId.toUpperCase();
}

// ---------------------------------------------------------------------------
// Tab 1: Interactive Simulators
// ---------------------------------------------------------------------------
// 篩選時卡片排在操作台前面：操作台很高，結果放在下面會在畫面外
const isFilteringSims = () => Boolean(UI_STATE.simQuery.trim()) || UI_STATE.category !== 'all';

// 搜尋時只重畫卡片區：重建整頁會換掉搜尋框，注音、拼音組字到一半就中斷
function simCardsHtml({ isEn, simId }, t) {
  const activeSim = getSimulatorMeta(simId) || LABS_SIMULATORS[0];
  const query = UI_STATE.simQuery.trim().toLowerCase();

  const filtered = LABS_SIMULATORS.filter(sim => {
    if (UI_STATE.category !== 'all' && sim.category !== UI_STATE.category) return false;
    if (!query) return true;
    const hay = `${sim.id} ${sim.titleZh} ${sim.titleEn} ${sim.summaryZh} ${sim.summaryEn} ${sim.keywordsZh} ${sim.keywordsEn} ${sim.chapterId}`.toLowerCase();
    return hay.includes(query);
  });

  const cards = filtered.map(sim => {
    const isActive = sim.id === activeSim.id;
    const cat = LABS_CATEGORIES.find(c => c.id === sim.category);
    return `
      <article class="labs-sim-card ${isActive ? 'is-active' : ''}" data-sim-card="${esc(sim.id)}">
        <div class="labs-sim-card-top">
          <span class="labs-sim-icon">${icon(sim.icon)}</span>
          <span class="labs-cat-badge">${esc(cat ? (isEn ? cat.nameEn : cat.nameZh) : sim.category)}</span>
          <a class="labs-ch-chip" href="#${esc(sim.chapterId)}">${esc(chapterCode(sim.chapterId))}</a>
        </div>
        <h3>${esc(isEn ? sim.titleEn : sim.titleZh)}</h3>
        <p>${esc(isEn ? sim.summaryEn : sim.summaryZh)}</p>
        <div class="labs-sim-card-actions">
          <button type="button" class="labs-launch-btn ${isActive ? 'is-active' : ''}" data-select-sim="${esc(sim.id)}">
            ${esc(isActive ? t.simActive : t.simLaunch)}
          </button>
        </div>
      </article>
    `;
  }).join('');

  return cards || `<p class="labs-empty-msg">${isEn ? 'No simulators match your filter.' : '找不到符合條件的工程模擬器。'}</p>`;
}

function renderSimulatorsTab(state, t) {
  const { isEn, simId } = state;
  const activeSim = getSimulatorMeta(simId) || LABS_SIMULATORS[0];

  const catPills = LABS_CATEGORIES.map(cat => `
    <button type="button" class="labs-filter-pill ${UI_STATE.category === cat.id ? 'is-active' : ''}" data-labs-cat="${esc(cat.id)}" aria-pressed="${UI_STATE.category === cat.id}">
      ${esc(isEn ? cat.nameEn : cat.nameZh)}
    </button>
  `).join('');

  const gridHtml = `
      <div class="labs-card-grid" id="labsSimGrid">
        ${simCardsHtml(state, t)}
      </div>`;

  return `
    <section class="labs-simulators-section" aria-label="${esc(t.tabSimulators)}">
      <div class="labs-filter-bar">
        <div class="labs-cat-pills" role="group" aria-label="${isEn ? 'Simulator Categories' : '模擬器分類篩選'}">
          ${catPills}
        </div>
        <input type="search" id="labsSimSearch" class="labs-search-input" value="${esc(UI_STATE.simQuery)}" placeholder="${esc(t.simFilterPlaceholder)}" aria-label="${esc(t.simFilterPlaceholder)}">
      </div>

      ${isFilteringSims() ? gridHtml : ''}
      <section class="labs-sim-stage" id="labsSimStage" aria-labelledby="labsActiveSimTitle">
        <div class="labs-stage-header">
          <div>
            <p class="ds-kicker">${esc(t.simStageTitle)}</p>
            <h2 id="labsActiveSimTitle">${esc(isEn ? activeSim.titleEn : activeSim.titleZh)}</h2>
            <p class="labs-stage-summary">${esc(isEn ? activeSim.summaryEn : activeSim.summaryZh)}</p>
            ${activeSim.assumptionZh ? `<p class="labs-stage-assumption">${isEn ? '<strong>Teaching model, not calibrated to production data.</strong>' : '<strong>教學模型，未以產線資料校準。</strong>'}${esc(isEn ? ` ${activeSim.assumptionEn}` : activeSim.assumptionZh)}</p>` : ''}
          </div>
          <a class="labs-source-link" href="#${esc(activeSim.chapterId)}">${esc(t.simChapterPrefix)} · ${esc(chapterShortLabel(activeSim.chapterId, isEn))} →</a>
        </div>
        <div class="labs-stage-body" id="labsStageBody"></div>
      </section>
      ${isFilteringSims() ? '' : gridHtml}
    </section>
  `;
}

// ---------------------------------------------------------------------------
// Tab 2: 28-Chapter Tools, 8-Domain Mastery & Wrong-Question Review
// ---------------------------------------------------------------------------
// 28 章工具卡。與模擬器一樣，搜尋時只重畫這一區
function toolCardsHtml(isEn, t) {
  const quizRecords = getQuizRecords();
  const ocapDrills = getOcapDrills();
  const query = UI_STATE.toolsQuery.trim().toLowerCase();

  const filteredChapters = CHAPTER_CATALOG.filter(ch => {
    if (!query) return true;
    const hay = `${ch.id} ${ch.shortTitle} ${ch.shortTitleEn} ${ch.fullTitle} ${ch.fullTitleEn}`.toLowerCase();
    return hay.includes(query);
  });

  return filteredChapters.map(ch => {
    const chId = ch.id;
    const hasCalc = Boolean(PHYSICS_CALCULATORS[chId]);
    const hasOcap = Boolean(OCAP_TREES[chId]);
    const hasQuiz = Boolean(CONCEPT_QUIZZES[chId]);
    const rec = quizRecords[chId];
    const drill = ocapDrills[chId];
    const qTotal = (CONCEPT_QUIZZES[chId] || []).length;
    const quizBadge = rec?.attempts
      ? `${t.quizBestLabel}: ${rec.bestScore}/${rec.total || qTotal}`
      : `${t.quizBestLabel}: ${t.quizNotTaken}`;
    const drillBadge = drill
      ? `${t.ocapDrillLabel}: ${drill.bestScore}% (${drill.completed}×)`
      : '';

    return `
      <article class="labs-tool-card">
        <div class="labs-tool-head">
          <a class="labs-ch-chip" href="#${esc(chId)}">${esc(chapterCode(chId))}</a>
          <span class="labs-tool-score">${esc(quizBadge)}</span>
          ${drillBadge ? `<span class="labs-tool-drill">${esc(drillBadge)}</span>` : ''}
        </div>
        <h3>${esc(isEn ? ch.shortTitleEn : ch.shortTitle)}</h3>
        <div class="labs-tool-actions">
          ${hasCalc ? `<button type="button" class="labs-btn" data-open-modal="calc:${esc(chId)}">${icon('calculator')}<span>${esc(t.btnCalc)}</span></button>` : ''}
          ${hasOcap ? `<button type="button" class="labs-btn" data-open-modal="ocap:${esc(chId)}">${icon('decision')}<span>${esc(t.btnOcap)}</span></button>` : ''}
          ${hasQuiz ? `<button type="button" class="labs-btn" data-open-modal="quiz:${esc(chId)}">${icon('practice')}<span>${esc(t.btnQuiz)}</span></button>` : ''}
        </div>
      </article>
    `;
  }).join('');
}

function renderToolsTab(state, t) {
  const { isEn, toolsMode } = state;
  const quizRecords = getQuizRecords();
  // 這次答對的題目已從清單移除，但卡片留到離開這一頁，讀者才看得到解析
  const solved = [...UI_STATE.wrongFeedback].filter(([, feedback]) => feedback.correct).map(([key]) => {
    const [chId, idx] = key.split(':');
    return { chId, qIdx: Number(idx) };
  });
  const order = ({ chId, qIdx }) => CHAPTER_CATALOG.findIndex(ch => ch.id === chId) * 100 + qIdx;
  const wrongList = [...getWrongQuestions(), ...solved].sort((a, b) => order(a) - order(b));
  const signalPrac = getSignalPractice();

  // 8-Domain Mastery Grid
  const domainCards = Object.values(DOMAIN_MASTERY_CATEGORIES).map(dom => {
    let totalQ = 0;
    let bestCorrect = 0;
    let attempted = 0;
    for (const chId of dom.chapters) {
      const qList = CONCEPT_QUIZZES[chId] || [];
      totalQ += qList.length;
      const rec = quizRecords[chId];
      if (rec) {
        bestCorrect += Math.min(qList.length, rec.bestScore);
        if (rec.attempts > 0) attempted += 1;
      }
    }
    const pct = totalQ > 0 ? Math.round((bestCorrect / totalQ) * 100) : 0;
    return `
      <div class="labs-domain-card">
        <div class="labs-domain-head">
          <strong>${esc(isEn ? dom.nameEn : dom.nameZh)}</strong>
          <span class="labs-domain-pct">${pct}%</span>
        </div>
        <div class="labs-meter-track"><div class="labs-meter-fill" style="width: ${pct}%"></div></div>
        <div class="labs-domain-meta">${bestCorrect} / ${totalQ} ${isEn ? 'questions' : '題'} · ${attempted}/${dom.chapters.length} ${isEn ? 'modules' : '章節'}</div>
      </div>
    `;
  }).join('');

  // Wrong-Question Review Cards
  const wrongCards = wrongList.map(({ chId, qIdx }) => {
    const q = CONCEPT_QUIZZES[chId]?.[qIdx];
    if (!q) return '';
    const key = `${chId}:${qIdx}`;
    const qText = isEn ? q.questionEn : q.questionZh;
    const opts = isEn ? q.optionsEn : q.optionsZh;
    const expText = isEn ? q.explanationEn : q.explanationZh;
    const secName = isEn ? (q.sectionEn || '') : (q.sectionZh || '');
    const selectedOpt = UI_STATE.wrongSelectedOptions.get(key);
    const feedback = UI_STATE.wrongFeedback.get(key);

    return `
      <article class="labs-wrong-card" data-wrong-key="${esc(key)}">
        <div class="labs-wrong-head">
          <span class="labs-ch-chip">${esc(chapterShortLabel(chId, isEn))}</span>
          <span class="labs-wrong-qnum">${isEn ? `Q${qIdx + 1}` : `第 ${qIdx + 1} 題`}</span>
        </div>
        <h3 class="labs-wrong-question">${esc(qText)}</h3>
        <div class="labs-wrong-options">
          ${opts.map((optText, idx) => `
            <button type="button" class="labs-wrong-opt ${selectedOpt === idx ? 'is-selected' : ''}" data-wrong-pick="${esc(key)}:${idx}"${feedback?.correct ? ' disabled' : ''}>
              <span class="labs-opt-letter">${String.fromCharCode(65 + idx)}.</span>
              <span>${esc(optText)}</span>
            </button>
          `).join('')}
        </div>
        <div class="labs-wrong-actions">
          <button type="button" class="labs-btn is-primary" data-wrong-check="${esc(key)}" ${selectedOpt === undefined || feedback?.correct ? 'disabled' : ''}>
            ${esc(t.wrongAnswerBtn)}
          </button>
          <a class="labs-source-link" href="#${esc(chId)}" data-wrong-section-link="${esc(key)}" data-ch-id="${esc(chId)}" data-section-name="${esc(secName)}">
            ${esc(secName ? `${t.wrongReadSection} (${secName})` : t.wrongReadChapter)}
          </a>
        </div>
        ${feedback ? `
          <div class="labs-wrong-feedback ${feedback.correct ? 'is-ok' : 'is-err'}">
            <strong>${esc(feedback.correct ? t.wrongCorrectMsg : t.wrongRetryMsg)}</strong>
            <p>${esc(expText)}</p>
          </div>
        ` : ''}
      </article>
    `;
  }).filter(Boolean).join('');

  const domainSection = `
      <section class="labs-domain-section" aria-labelledby="labsDomainHeading">
        <h2 id="labsDomainHeading">${esc(t.domainHeading)}</h2>
        <div class="labs-domain-grid">${domainCards}</div>
      </section>`;

  return `
    <section class="labs-tools-section" aria-label="${esc(t.tabTools)}">
      <div class="labs-submode-bar">
        <div class="labs-toggle-group" role="tablist">
          <button type="button" role="tab" class="labs-pill ${toolsMode === 'toolbox' ? 'is-active' : ''}" data-tools-mode="toolbox" aria-selected="${toolsMode === 'toolbox'}">${esc(t.toolsSubToolbox)} (28)</button>
          <button type="button" role="tab" class="labs-pill ${toolsMode === 'wrong-review' ? 'is-active' : ''}" data-tools-mode="wrong-review" aria-selected="${toolsMode === 'wrong-review'}">${icon('review')}<span>${esc(t.toolsSubWrong)} (${wrongList.length})</span></button>
        </div>
        <div class="labs-signal-launcher-pill">
          <span>${esc(t.signalCardTitle)} · ${signalPrac.completedExamples.length}/3</span>
          <a class="labs-btn" href="#labs/sim/signal_reading">${icon('control-limit')}<span>${esc(t.signalCardBtn)}</span></a>
        </div>
      </div>

      ${toolsMode === 'wrong-review' ? '' : domainSection}
      ${toolsMode === 'wrong-review' ? `
        <section class="labs-wrong-section" aria-labelledby="labsWrongHeading">
          <h2 id="labsWrongHeading">${esc(t.wrongHeading)} (${wrongList.length})</h2>
          ${wrongCards ? `<div class="labs-wrong-list">${wrongCards}</div>` : `<div class="labs-empty-card"><p>${esc(t.wrongEmpty)}</p></div>`}
        </section>
        ${domainSection}
      ` : `
        <section class="labs-toolbox-section" aria-label="${esc(t.toolsSubToolbox)}">
          <div class="labs-filter-bar">
            <input type="search" id="labsToolsSearch" class="labs-search-input" value="${esc(UI_STATE.toolsQuery)}" placeholder="${esc(t.toolsFilterPlaceholder)}" aria-label="${esc(t.toolsFilterPlaceholder)}">
          </div>
          <div class="labs-tools-grid" id="labsToolsGrid">${toolCardsHtml(isEn, t)}</div>
        </section>
      `}
    </section>
  `;
}

// ---------------------------------------------------------------------------
// Tab 3: Knowledge Topology Skill Tree (28-Node Layered DAG SVG)
// ---------------------------------------------------------------------------
const TOPO_COLUMNS = [
  ['ch00', 'ch01', 'ch02', 'ch03', 'app-glossary', 'app-jargon'],
  ['ch04', 'ch05', 'ch06', 'ch07', 'ch08', 'ch09', 'ch10'],
  ['ch11', 'ch12', 'ch13', 'ch14', 'ch15', 'ch16', 'ch17', 'ch19'],
  ['ch18', 'ch20', 'ch21', 'ch22', 'ch23', 'ch24', 'app-reading']
];

const TOPO_STAGE_TITLES = [
  { zh: '基礎與場域', en: 'Foundations' },
  { zh: '核心製程模組', en: 'Process Modules' },
  { zh: '整合與量測良率', en: 'Integration & Yield' },
  { zh: '系統、封裝與延伸', en: 'Systems & Packaging' }
];

// 前置與後續在資料裡各記一份，兩份不完全相同：任一邊記到就算有關係，連線、下方清單與手機卡片都讀這一份
const TOPO_EDGES = Object.keys(CHAPTER_DEPENDENCIES).flatMap(from => Object.keys(CHAPTER_DEPENDENCIES)
  .filter(to => CHAPTER_DEPENDENCIES[from].successors.includes(to) || CHAPTER_DEPENDENCIES[to].prereqs.includes(from))
  .map(to => [from, to]));

function topoLearningPath(chId) {
  return {
    prerequisites: TOPO_EDGES.filter(([, to]) => to === chId).map(([from]) => from),
    successors: TOPO_EDGES.filter(([from]) => from === chId).map(([, to]) => to)
  };
}

function computeNodePositions(nodeH) {
  const pos = {};
  const colX = [36, 316, 596, 876];
  const nodeW = 196;
  TOPO_COLUMNS.forEach((col, cIdx) => {
    const startY = 74;
    const availH = 580;
    const step = availH / col.length;
    col.forEach((id, rIdx) => {
      const y = startY + rIdx * step + (step - nodeH) / 2;
      pos[id] = { x: colX[cIdx], y: Math.round(y), w: nodeW, h: nodeH, col: cIdx };
    });
  });
  return pos;
}

// 英文章名要折成兩行，卡片高一點
const NODE_POS_ZH = computeNodePositions(48);
const NODE_POS_EN = computeNodePositions(56);

// 手機放不下四欄，改成四段直排的卡片
const TOPO_PHONE = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(max-width: 640px)') : null;

const TOPO_FILL = {
  unread: 'var(--ds-surface)',
  in_progress: 'var(--ds-amber-tint)',
  read: 'var(--ds-surface-tint)',
  mastered: 'var(--ds-status-ok-bg)'
};

const TOPO_STROKE = {
  unread: 'var(--ds-line)',
  in_progress: 'var(--ds-accent)',
  read: 'var(--ds-silicon)',
  mastered: 'var(--ds-status-ok-border)'
};

// 卡片上一行已經是 APP A，章名不再重複「附錄 A」
function topoCardTitle(chId, isEn) {
  const ch = CHAPTER_MAP.get(chId);
  const title = (isEn ? ch?.shortTitleEn : ch?.shortTitle) || chId;
  return title.replace(/^(?:附錄|Appendix) [A-Z](?:　|: )/, '');
}

// 一行放得下就一行；放不下在最後一個放得下的空格折成兩行，不截字
function topoTitleLines(title, isEn) {
  const MAX_CHARS = 24; // 13px 半粗英文在 172 寬的卡片裡
  if (!isEn || title.length <= MAX_CHARS) return [title];
  const cut = title.lastIndexOf(' ', MAX_CHARS);
  return cut > 0 ? [title.slice(0, cut), title.slice(cut + 1)] : [title];
}

function renderTopologyCards(isEn, t, selectedId, selDeps, statusOf) {
  const relation = chId => {
    if (chId === selectedId) return 'is-selected';
    if (selDeps.prerequisites.includes(chId)) return 'is-prereq';
    return selDeps.successors.includes(chId) ? 'is-successor' : '';
  };
  return `
      <div class="labs-topo-cards">
        <div class="labs-topo-relations">
          <span class="is-prereq">${esc(t.topoPrereqs)}</span>
          <span class="is-successor">${esc(t.topoSuccessors)}</span>
        </div>
        ${TOPO_COLUMNS.map((col, idx) => `
          <section>
            <h3>${esc(isEn ? TOPO_STAGE_TITLES[idx].en : TOPO_STAGE_TITLES[idx].zh)}</h3>
            <div class="labs-topo-card-grid">
              ${col.map(chId => {
                const status = statusOf(chId);
                return `<button type="button" class="labs-topo-node labs-topo-card ${relation(chId)}" data-topo-node="${esc(chId)}" aria-label="${esc(chapterShortLabel(chId, isEn))}" style="background:${TOPO_FILL[status]};border-color:${TOPO_STROKE[status]}"><b>${esc(chapterCode(chId))}</b><span>${esc(topoCardTitle(chId, isEn))}</span></button>`;
              }).join('')}
            </div>
          </section>
        `).join('')}
      </div>`;
}

function getNodeStatus(chId, readSet, exploredSet, quizRecords, lastReadId) {
  const isRead = readSet.has(chId);
  const rec = quizRecords[chId];
  if (isRead && rec && rec.total > 0 && (rec.bestScore / rec.total) >= 0.75) {
    return 'mastered';
  }
  if (isRead) return 'read';
  if (exploredSet.has(chId) || (rec && rec.attempts > 0) || lastReadId === chId) {
    return 'in_progress';
  }
  return 'unread';
}

function renderTopologyTab(state, t) {
  const { isEn } = state;
  const readSet = new Set(getReadChapters());
  const exploredSet = new Set(getExploredModels());
  const quizRecords = getQuizRecords();
  const lastReadId = getLastRead()?.id || '';
  const selectedId = CHAPTER_DEPENDENCIES[UI_STATE.topoSelectedId] ? UI_STATE.topoSelectedId : 'ch00';
  const selDeps = topoLearningPath(selectedId);

  const NODE_POS = isEn ? NODE_POS_EN : NODE_POS_ZH;
  const statusOf = chId => getNodeStatus(chId, readSet, exploredSet, quizRecords, lastReadId);

  const stageHeaders = TOPO_STAGE_TITLES.map((st, idx) => {
    const x = [36, 316, 596, 876][idx] + 98;
    return `<text x="${x}" y="38" text-anchor="middle" font-size="14" font-weight="700" fill="var(--ds-paper-ink)">${esc(isEn ? st.en : st.zh)}</text>`;
  }).join('');

  // Edges：跨欄的線從中間各欄兩張卡片之間的空隙穿過去，不從卡片後面經過；
  // 選取的章節，前置一律從左邊進來（虛線）、後續一律從右邊出去（實線），最後才畫，不會被別的線蓋住
  const usedGaps = new Set();
  const throughGap = (col, wanted) => {
    const step = 580 / TOPO_COLUMNS[col].length;
    const best = TOPO_COLUMNS[col].map((_, i) => 74 + i * step)
      .filter(y => !usedGaps.has(`${col}:${Math.round(y)}`))
      .sort((a, b) => Math.abs(a - wanted) - Math.abs(b - wanted))[0];
    usedGaps.add(`${col}:${Math.round(best)}`);
    return Math.round(best);
  };
  const curve = (x1, y1, x2, y2) => `C ${(x1 + x2) / 2},${y1} ${(x1 + x2) / 2},${y2} ${x2},${y2}`;
  const plainEdges = [];
  const activeEdges = [];
  for (const [preId, chId] of TOPO_EDGES) {
    const from = NODE_POS[preId];
    const to = NODE_POS[chId];
    if (!from || !to) continue;
    const isNext = preId === selectedId;
    const isHighlighted = isNext || chId === selectedId;
    const y1 = from.y + from.h / 2;
    const y2 = to.y + to.h / 2;
    let d;
    if (from.col === to.col) {
      const reach = 22 + 5 * Math.min(4, Math.abs(TOPO_COLUMNS[from.col].indexOf(preId) - TOPO_COLUMNS[from.col].indexOf(chId)));
      const x = isNext ? from.x + from.w : from.x;
      const laneX = isNext ? x + reach : x - reach;
      d = `M ${x},${y1} C ${laneX},${y1} ${laneX},${y2} ${x},${y2}`;
    } else {
      let x = from.x + from.w;
      let y = y1;
      d = `M ${x},${y1}`;
      for (let col = from.col + 1; col < to.col; col++) {
        const card = NODE_POS[TOPO_COLUMNS[col][0]];
        const gapY = throughGap(col, y1 + (y2 - y1) * (card.x + card.w / 2 - x) / (to.x - x));
        d += ` ${curve(x, y, card.x, gapY)} H ${card.x + card.w}`;
        x = card.x + card.w;
        y = gapY;
      }
      d += ` ${curve(x, y, to.x, y2)}`;
    }
    (isHighlighted ? activeEdges : plainEdges).push(`<path d="${d}" fill="none" stroke="${isHighlighted ? 'var(--ds-accent)' : 'var(--ds-line)'}" stroke-width="${isHighlighted ? '2.5' : '1.4'}" stroke-opacity="${isHighlighted ? '1' : '0.75'}"${isHighlighted && !isNext ? ' stroke-dasharray="7 4"' : ''} marker-end="url(#${isHighlighted ? 'labsTopoArrowActive' : 'labsTopoArrow'})"/>`);
  }

  // Nodes
  const nodesSvg = Object.keys(NODE_POS).map(chId => {
    const p = NODE_POS[chId];
    const status = statusOf(chId);
    const isSel = chId === selectedId;
    // 與手機卡片同一套框：前置是虛線框，後續是雙線框
    const frame = (inset, extra = '') => `<rect x="${p.x + inset}" y="${p.y + inset}" width="${p.w - inset * 2}" height="${p.h - inset * 2}" rx="${6 - inset}" fill="none" stroke="var(--ds-silicon-ink)" ${extra}/>`;
    const relation = isSel ? '' : selDeps.prerequisites.includes(chId) ? frame(0, 'stroke-width="2.4" stroke-dasharray="6 4"')
      : selDeps.successors.includes(chId) ? frame(0, 'stroke-width="1.6"') + frame(3.5, 'stroke-width="1.6"') : '';
    const lines = topoTitleLines(topoCardTitle(chId, isEn), isEn);
    // 兩行章名佔滿卡片，一行的留在卡片中間
    const codeY = p.y + (lines.length > 1 ? 16 : p.h / 2 - 4);
    const titleY = codeY + (lines.length > 1 ? 16 : 19);
    return `
      <g class="labs-topo-node ${isSel ? 'is-selected' : ''}" data-topo-node="${esc(chId)}" tabindex="0" role="button" aria-label="${esc(chapterShortLabel(chId, isEn))}">
        <rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="6" fill="${TOPO_FILL[status]}" stroke="${isSel ? 'var(--ds-ink)' : TOPO_STROKE[status]}" stroke-width="${isSel ? '2.5' : '1.5'}"/>${relation}
        <text x="${p.x + 12}" y="${codeY}" font-size="12" font-weight="700" fill="var(--ds-silicon-ink)">${esc(chapterCode(chId))}</text>
        ${lines.map((line, i) => `<text x="${p.x + 12}" y="${titleY + i * 15}" font-size="13" font-weight="600" fill="var(--ds-paper-ink)">${esc(line)}</text>`).join('')}
      </g>
    `;
  }).join('');

  const selCh = CHAPTER_MAP.get(selectedId);
  const selStatus = statusOf(selectedId);
  const selQuiz = quizRecords[selectedId];
  const statusLabelMap = {
    unread: t.topoLegendUnread,
    in_progress: t.topoLegendProgress,
    read: t.topoLegendRead,
    mastered: t.topoLegendMastered
  };

  return `
    <section class="labs-topology-section" aria-labelledby="labsTopoHeading">
      <div class="labs-topo-header">
        <div>
          <h2 id="labsTopoHeading">${esc(t.topoHeading)}</h2>
          <p>${esc(t.topoDesc)}</p>
        </div>
        <div class="labs-topo-legend" aria-label="${isEn ? 'Node Status Legend' : '節點狀態圖例'}">
          <span class="labs-legend-item is-unread">${esc(t.topoLegendUnread)}</span>
          <span class="labs-legend-item is-in_progress">${esc(t.topoLegendProgress)}</span>
          <span class="labs-legend-item is-read">${esc(t.topoLegendRead)}</span>
          <span class="labs-legend-item is-mastered">${esc(t.topoLegendMastered)}</span>
        </div>
      </div>

      ${TOPO_PHONE?.matches ? renderTopologyCards(isEn, t, selectedId, selDeps, statusOf) : `<div class="labs-topo-relations" style="margin-bottom:10px">
          <span style="border:2.4px dashed var(--ds-silicon-ink);padding:5.6px 12.6px">${esc(t.topoPrereqs)}</span>
          <span style="border:5px double var(--ds-silicon-ink)">${esc(t.topoSuccessors)}</span>
        </div><div class="labs-topology-scroll">
        <svg class="labs-topology-svg" viewBox="0 0 1120 680" role="img" aria-label="${esc(t.topoHeading)}">
          <defs>
            <marker id="labsTopoArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="var(--ds-line)"/>
            </marker>
            <marker id="labsTopoArrowActive" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="var(--ds-accent)"/>
            </marker>
          </defs>
          <rect x="0" y="0" width="1120" height="680" fill="var(--ds-paper)" rx="8"/>
          ${stageHeaders}
          ${plainEdges.join('')}${activeEdges.join('')}
          ${nodesSvg}
        </svg>
      </div>`}

      <aside class="labs-topo-inspector" id="labsTopoInspector" aria-live="polite">
        <div class="labs-topo-insp-head">
          <div>
            <span class="labs-ch-chip">${esc(chapterCode(selectedId))}</span>
            <span class="labs-status-badge is-${esc(selStatus)}">${esc(statusLabelMap[selStatus])}</span>
            <h3>${esc(isEn ? (selCh?.fullTitleEn || selectedId) : (selCh?.fullTitle || selectedId))}</h3>
          </div>
          <div class="labs-topo-insp-actions">
            <a class="labs-btn is-primary" href="#${esc(selectedId)}">${esc(t.topoReadBtn)}</a>
            ${CONCEPT_QUIZZES[selectedId] ? `<button type="button" class="labs-btn" data-open-modal="quiz:${esc(selectedId)}">${icon('practice')}<span>${esc(t.btnQuiz)}</span></button>` : ''}
            ${PHYSICS_CALCULATORS[selectedId] ? `<button type="button" class="labs-btn" data-open-modal="calc:${esc(selectedId)}">${icon('calculator')}<span>${esc(t.btnCalc)}</span></button>` : ''}
            ${OCAP_TREES[selectedId] ? `<button type="button" class="labs-btn" data-open-modal="ocap:${esc(selectedId)}">${icon('decision')}<span>${esc(t.btnOcap)}</span></button>` : ''}
          </div>
        </div>
        <p class="labs-topo-quiz-meta">
          ${selQuiz?.attempts ? `${esc(t.quizBestLabel)}: ${selQuiz.bestScore}/${selQuiz.total}` : `${esc(t.quizBestLabel)}: ${esc(t.quizNotTaken)}`}
        </p>
        <div class="labs-topo-deps-grid">
          <div>
            <strong>${esc(t.topoPrereqs)}</strong>
            <div class="labs-topo-chip-row">
              ${selDeps.prerequisites.length
                ? selDeps.prerequisites.map(id => `<button type="button" class="labs-topo-dep-btn" data-topo-select="${esc(id)}">${esc(chapterShortLabel(id, isEn))}</button>`).join('')
                : `<span class="labs-muted-text">${esc(t.topoNone)}</span>`}
            </div>
          </div>
          <div>
            <strong>${esc(t.topoSuccessors)}</strong>
            <div class="labs-topo-chip-row">
              ${selDeps.successors.length
                ? selDeps.successors.map(id => `<button type="button" class="labs-topo-dep-btn" data-topo-select="${esc(id)}">${esc(chapterShortLabel(id, isEn))}</button>`).join('')
                : `<span class="labs-muted-text">${esc(t.topoNone)}</span>`}
            </div>
          </div>
        </div>
      </aside>
    </section>
  `;
}

// ---------------------------------------------------------------------------
// Tab 4: Study Notes, 3-Color Highlights & Unified JSON Backup
// ---------------------------------------------------------------------------
function comparePanelHtml(isEn, t) {
  const preview = UI_STATE.pendingImport && previewLearningBackup(UI_STATE.pendingImport);
  if (!preview?.ok) return '';
  const { exportedAt, current, backup, merged, missing } = preview;
  return `
        <div class="labs-import-compare" id="labsImportCompare" role="group" aria-labelledby="labsCompareHeading" tabindex="-1">
          <h4 id="labsCompareHeading">${esc(t.nbCompareTitle)}</h4>
          ${exportedAt ? `<p>${esc(t.nbCompareDate(exportedAt.slice(0, 10)))}</p>` : ''}
          <table>
            <thead><tr>${t.nbCompareCols.map(col => `<th scope="col">${esc(col)}</th>`).join('')}</tr></thead>
            <tbody>${Object.entries(t.nbCompareRows).map(([key, name]) => `<tr><th scope="row">${esc(name)}</th><td>${current[key]}</td><td>${backup[key]}</td><td>${merged[key]}</td></tr>`).join('')}</tbody>
          </table>
          <p>${esc(t.nbCompareHelp)}</p>
          ${missing.length ? `<p>${esc(t.nbCompareMissing(missing.map(name => (isEn ? name.en : name.zh))))}</p>` : ''}
          ${merged.highlights >= 200 ? `<p>${esc(t.nbCompareLimit)}</p>` : ''}
          <div class="labs-backup-actions">
            <button type="button" class="labs-btn is-primary" id="labsImportMergeBtn">${esc(t.nbMergeBtn)}</button>
            <button type="button" class="labs-btn" id="labsImportReplaceBtn">${esc(t.nbReplaceBtn)}</button>
            <button type="button" class="labs-btn" id="labsImportCancelBtn">${esc(t.nbCancelBtn)}</button>
          </div>
        </div>`;
}

function renderNotebookTab(state, t) {
  const { isEn } = state;
  const allNotes = getAllChapterNotes();
  const allHls = getAllHighlights();
  const chFilter = UI_STATE.nbChapterFilter;
  const colFilter = UI_STATE.nbColorFilter;

  const noteEntries = Object.entries(allNotes)
    .filter(([chId, entry]) => entry?.text?.trim() && (chFilter === 'all' || chFilter === chId));
  const filteredHls = allHls.filter(hl => {
    if (chFilter !== 'all' && hl.chId !== chFilter) return false;
    if (colFilter !== 'all' && hl.color !== colFilter) return false;
    return true;
  });

  const colorCounts = {
    amber: allHls.filter(h => h.color === 'amber').length,
    cyan: allHls.filter(h => h.color === 'cyan').length,
    emerald: allHls.filter(h => h.color === 'emerald').length
  };

  const chapterOpts = [
    `<option value="all" ${chFilter === 'all' ? 'selected' : ''}>${esc(t.nbAllChapters)}</option>`,
    ...CHAPTER_CATALOG.map(ch => `<option value="${esc(ch.id)}" ${chFilter === ch.id ? 'selected' : ''}>${esc(chapterShortLabel(ch.id, isEn))}</option>`)
  ].join('');

  return `
    <section class="labs-notebook-section" aria-labelledby="labsNbHeading">
      <div class="labs-nb-topbar">
        <div>
          <h2 id="labsNbHeading">${esc(t.nbHeading)}</h2>
          <div class="labs-nb-counts">
            <span>${esc(t.nbNotesTitle)}: <strong>${Object.keys(allNotes).length}</strong></span>
            <span>${esc(isEn ? HIGHLIGHT_COLORS.amber.nameEn : HIGHLIGHT_COLORS.amber.nameZh)}: <strong>${colorCounts.amber}</strong></span>
            <span>${esc(isEn ? HIGHLIGHT_COLORS.cyan.nameEn : HIGHLIGHT_COLORS.cyan.nameZh)}: <strong>${colorCounts.cyan}</strong></span>
            <span>${esc(isEn ? HIGHLIGHT_COLORS.emerald.nameEn : HIGHLIGHT_COLORS.emerald.nameZh)}: <strong>${colorCounts.emerald}</strong></span>
          </div>
        </div>
        <button type="button" class="labs-btn is-primary" id="labsExportMdBtn">
          ${icon('download')}<span>${esc(t.nbExportMd)}</span>
        </button>
      </div>

      <div class="labs-nb-filters">
        <label class="labs-nb-select-label">
          <span>${esc(t.nbFilterChapter)}</span>
          <select id="labsNbChapterFilter" class="labs-select">${chapterOpts}</select>
        </label>
        <div class="labs-toggle-group" role="group">
          <button type="button" class="labs-pill ${colFilter === 'all' ? 'is-active' : ''}" data-nb-color="all">${esc(t.nbAllColors)}</button>
          ${Object.values(HIGHLIGHT_COLORS).map(c => `
            <button type="button" class="labs-pill ${colFilter === c.id ? 'is-active' : ''}" data-nb-color="${esc(c.id)}">${esc(isEn ? c.nameEn : c.nameZh)}</button>
          `).join('')}
        </div>
      </div>

      <div class="labs-nb-columns">
        <section class="labs-nb-panel" aria-labelledby="labsNbNotesHeading">
          <h3 id="labsNbNotesHeading">${esc(t.nbNotesTitle)}</h3>
          ${UI_STATE.clearedNote ? `<p class="labs-note-undo" role="status">${esc(t.nbCleared)}${esc(chapterShortLabel(UI_STATE.clearedNote.chId, isEn))} <button type="button" class="labs-btn" id="labsNoteUndoBtn">${esc(t.nbUndo)}</button></p>` : ''}
          ${noteEntries.length ? noteEntries.map(([chId, entry]) => `
            <article class="labs-note-card" data-note-card="${esc(chId)}">
              <div class="labs-note-card-head">
                <a class="labs-ch-chip" href="#${esc(chId)}">${esc(chapterShortLabel(chId, isEn))}</a>
                ${entry.updatedAt ? `<span class="labs-muted-text">${esc(entry.updatedAt.slice(0, 10))}</span>` : ''}
              </div>
              <textarea class="labs-note-textarea" rows="3" data-note-input="${esc(chId)}" aria-label="${esc(chapterShortLabel(chId, isEn))}">${esc(entry.text)}</textarea>
              <div class="labs-note-card-actions">
                <button type="button" class="labs-btn" data-note-save="${esc(chId)}">${esc(t.nbSaveBtn)}</button>
                <button type="button" class="labs-btn" data-note-clear="${esc(chId)}">${esc(t.nbClearBtn)}</button>
                <span class="labs-backup-status" data-note-status="${esc(chId)}" role="status"></span>
              </div>
            </article>
          `).join('') : `<p class="labs-empty-msg">${esc(t.nbNotesEmpty)}</p>`}
        </section>

        <section class="labs-nb-panel" aria-labelledby="labsNbHlHeading">
          <h3 id="labsNbHlHeading">${esc(t.nbHighlightsTitle)}</h3>
          ${filteredHls.length ? filteredHls.map(hl => {
            const c = HIGHLIGHT_COLORS[hl.color] || HIGHLIGHT_COLORS.amber;
            const href = hl.sectionId ? `#${hl.chId}?place=${encodeURIComponent(hl.sectionId)}` : `#${hl.chId}`;
            return `
              <article class="labs-hl-card">
                <div class="labs-hl-head">
                  <span class="labs-hl-dot is-${esc(c.id)}">${esc(isEn ? c.nameEn : c.nameZh)}</span>
                  <a class="labs-ch-chip" href="${esc(href)}">${esc(chapterShortLabel(hl.chId, isEn))}</a>
                </div>
                <blockquote class="labs-hl-quote is-${esc(c.id)}">${esc(hl.text)}</blockquote>
                <div class="labs-hl-actions">
                  <button type="button" class="labs-btn" data-hl-remove="${esc(hl.id)}">${esc(t.nbDeleteHl)}</button>
                </div>
              </article>
            `;
          }).join('') : `<p class="labs-empty-msg">${esc(t.nbHighlightsEmpty)}</p>`}
        </section>
      </div>

      <section class="labs-backup-panel" aria-labelledby="labsBackupHeading">
        <h3 id="labsBackupHeading">${esc(t.nbBackupTitle)}</h3>
        <p>${esc(t.nbBackupDesc)}</p>
        <div class="labs-backup-actions">
          <button type="button" class="labs-btn is-primary" id="labsExportJsonBtn">${icon('download')}<span>${esc(t.nbExportJson)}</span></button>
          <label class="labs-btn labs-file-label">
            ${icon('upload')}<span>${esc(t.nbImportFile)}</span>
            <input type="file" id="labsImportFileInput" accept=".json,application/json" hidden>
          </label>
        </div>
        <div class="labs-backup-paste">
          <label for="labsImportJsonText">${esc(t.nbImportPaste)}</label>
          <textarea id="labsImportJsonText" class="labs-note-textarea" rows="3" placeholder="{&quot;schema&quot;:&quot;skh-learning-backup-v1&quot;,...}">${esc(UI_STATE.importDraft)}</textarea>
          <div class="labs-backup-paste-row">
            <button type="button" class="labs-btn" id="labsImportJsonBtn">${icon('upload')}<span>${esc(t.nbImportBtn)}</span></button>
            <span id="labsBackupStatus" class="labs-backup-status${UI_STATE.backupStatus ? ` ${esc(UI_STATE.backupStatus.tone)}` : ''}" role="status" aria-live="polite">${UI_STATE.backupStatus ? esc(UI_STATE.backupStatus.text) : ''}</span>
          </div>
        </div>
        ${comparePanelHtml(isEn, t)}
      </section>
    </section>
  `;
}

// ---------------------------------------------------------------------------
// Main Page Shell Render & Bind
// ---------------------------------------------------------------------------
export function renderLabsPage(opts = {}) {
  const state = parseOpts(opts);
  const t = LABS_UI[state.isEn ? 'en' : 'zh'];
  const summary = getLearningSummary();

  const headerHtml = `
    <div class="labs-workbench" id="labsWorkbench">
      <header class="labs-header">
        ${breadcrumbHtml({
          isEn: state.isEn,
          items: [
            { href: '#home', label: t.crumbHome },
            { label: t.crumbLabs, current: true }
          ]
        })}
        <p class="ds-kicker">${esc(t.kicker)}</p>
        <h1>${esc(t.title)}</h1>
        <p class="labs-lead">${esc(t.lead)}</p>
        <div class="labs-summary-strip" id="labsSummaryStrip">
          <span><strong>${LABS_SIMULATORS.length}</strong> ${esc(t.statSims)}</span>
          <span><strong>28</strong> ${esc(t.statTools)}</span>
          <span><strong>${summary.quizCorrectTotal}/${summary.quizQuestionsTotal}</strong> ${esc(t.statMastery)}</span>
          <span><strong>${summary.notesCount + summary.highlightsCount}</strong> ${esc(t.statNotes)}</span>
        </div>
      </header>

      <nav class="labs-tab-bar" role="tablist" aria-label="${esc(t.crumbLabs)}">
        <button type="button" role="tab" class="labs-tab-btn ${state.tab === 'simulators' ? 'is-active' : ''}" data-labs-tab="simulators" aria-selected="${state.tab === 'simulators'}">
          ${icon('flask')}<span>${esc(t.tabSimulators)}</span>
        </button>
        <button type="button" role="tab" class="labs-tab-btn ${state.tab === 'tools' ? 'is-active' : ''}" data-labs-tab="tools" aria-selected="${state.tab === 'tools'}">
          ${icon('calculator')}<span>${esc(t.tabTools)}</span>
        </button>
        <button type="button" role="tab" class="labs-tab-btn ${state.tab === 'topology' ? 'is-active' : ''}" data-labs-tab="topology" aria-selected="${state.tab === 'topology'}">
          ${icon('network')}<span>${esc(t.tabTopology)}</span>
        </button>
        <button type="button" role="tab" class="labs-tab-btn ${state.tab === 'notebook' ? 'is-active' : ''}" data-labs-tab="notebook" aria-selected="${state.tab === 'notebook'}">
          ${icon('notebook')}<span>${esc(t.tabNotebook)}</span>
        </button>
      </nav>

      <div class="labs-tab-panel" id="labsTabPanel">
        ${state.tab === 'simulators' ? renderSimulatorsTab(state, t)
          : state.tab === 'tools' ? renderToolsTab(state, t)
          : state.tab === 'topology' ? renderTopologyTab(state, t)
          : renderNotebookTab(state, t)}
      </div>
    </div>
  `;

  return headerHtml;
}

function downloadFile(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function bindLabsPage(root, opts = {}) {
  if (!root) return () => {};
  if (typeof activeTeardown === 'function') {
    activeTeardown();
    activeTeardown = null;
  }

  let currentState = parseOpts(opts);
  const cleanups = [];
  let suppressNextStateRefresh = false;

  const runLocalMutation = fn => {
    suppressNextStateRefresh = true;
    try {
      return fn();
    } finally {
      queueMicrotask(() => {
        suppressNextStateRefresh = false;
      });
    }
  };

  const updateHashSilentlyOrRoute = (targetHash, trail) => {
    if (typeof window !== 'undefined' && window.location) {
      if (window.location.hash !== targetHash) {
        inPageTrail = trail;
        window.location.hash = targetHash;
      }
    }
  };

  // 重畫會換掉所有按鈕，焦點跟著消失。先記下焦點元素和外層的識別，重畫後由內往外找回第一個還能用的
  const trailOf = el => {
    const trail = [];
    for (let node = el; node && node !== root && root.contains(node); node = node.parentElement) {
      const attr = node.id ? node.getAttributeNode('id') : [...node.attributes].find(({ name }) => name.startsWith('data-'));
      if (attr) trail.push(`[${attr.name}="${CSS.escape(attr.value)}"]`);
    }
    return trail;
  };
  const focusTrail = trail => {
    for (const selector of trail) {
      const el = root.querySelector(selector);
      if (!el || el.disabled) continue;
      if (el.tabIndex < 0) el.tabIndex = -1;
      el.focus({ preventScroll: true });
      if (document.activeElement === el) return;
    }
  };
  const land = selector => {
    const el = selector && root.querySelector(selector);
    if (el) el.scrollIntoView({ behavior: 'instant', block: 'start' });
    else window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const refreshView = (nextOpts = null) => {
    if (!root.isConnected) return;
    const trail = trailOf(document.activeElement);
    const topoLeft = root.querySelector('.labs-topology-scroll')?.scrollLeft;
    if (nextOpts) currentState = parseOpts(nextOpts);
    root.innerHTML = renderLabsPage({
      subRoute: currentState.tab === 'tools' && UI_STATE.toolsSubMode === 'wrong-review'
        ? 'wrong-review'
        : currentState.tab === 'simulators'
          ? `sim/${UI_STATE.selectedSimId}`
          : currentState.tab,
      lang: getPreferredLang()
    });
    attachInnerHandlers();
    const topo = root.querySelector('.labs-topology-scroll');
    if (topo && topoLeft) topo.scrollLeft = topoLeft; // 手機上點了右側的節點，圖不能跳回最左邊
    focusTrail(trail);
  };

  const resolveWrongSectionLinks = () => {
    const links = [...root.querySelectorAll('[data-wrong-section-link]')];
    if (!links.length) return;
    const uniqueChIds = [...new Set(links.map(a => a.dataset.chId).filter(Boolean))];
    Promise.all(uniqueChIds.map(id => loadChapterRecord(id).catch(() => null))).then(records => {
      if (!root.isConnected) return;
      const byId = new Map();
      records.forEach(rec => { if (rec) byId.set(rec.id, rec); });
      const isEn = getPreferredLang() === 'en';
      for (const a of links) {
        const chId = a.dataset.chId;
        const secName = (a.dataset.sectionName || '').trim();
        if (!chId || !secName) {
          a.setAttribute('href', `#${chId}`);
          continue;
        }
        const rec = byId.get(chId);
        const list = (isEn ? rec?.headingsEn : rec?.headings) || rec?.headings || [];
        const match = list.find(h => h.text === secName) || list.find(h => h.text.trim().toLowerCase() === secName.toLowerCase());
        a.setAttribute('href', match?.id ? `#${chId}?place=${encodeURIComponent(match.id)}` : `#${chId}`);
      }
    });
  };

  const attachInnerHandlers = () => {
    const lang = getPreferredLang();
    const isEn = lang === 'en';
    const t = LABS_UI[isEn ? 'en' : 'zh'];

    const tabBar = root.querySelector('.labs-tab-bar');
    if (tabBar) {
      const stopFade = bindScrollFade(tabBar);
      cleanups.push(stopFade);
      revealActiveTab(tabBar, tabBar.querySelector('.labs-tab-btn.is-active'), false);
    }

    root.querySelectorAll('[data-labs-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.labsTab;
        if (!tab) return;
        UI_STATE.backupStatus = null;
        UI_STATE.pendingImport = '';
        const targetHash = tab === 'simulators' ? '#labs/simulators' : `#labs/${tab}`;
        currentState.tab = tab;
        if (tab === 'tools') UI_STATE.toolsSubMode = 'toolbox';
        updateHashSilentlyOrRoute(targetHash, trailOf(btn));
        refreshView({ subRoute: tab, lang });
      });
    });

    // Tab 1: Simulators
    if (currentState.tab === 'simulators') {
      const stage = root.querySelector('#labsSimStage');
      if (stage) {
        mountSimulator(stage, currentState.simId, lang);
      }

      root.querySelectorAll('[data-labs-cat]').forEach(btn => {
        btn.addEventListener('click', () => {
          UI_STATE.category = btn.dataset.labsCat || 'all';
          refreshView();
        });
      });

      const simSearch = root.querySelector('#labsSimSearch');
      const simGrid = root.querySelector('#labsSimGrid');
      simSearch?.addEventListener('input', () => {
        UI_STATE.simQuery = simSearch.value;
        simGrid.innerHTML = simCardsHtml(currentState, t);
        stage[isFilteringSims() ? 'before' : 'after'](simGrid);
      });

      simGrid?.addEventListener('click', event => {
        const simId = event.target.closest('[data-select-sim]')?.dataset.selectSim;
        if (!simId) return;
        UI_STATE.selectedSimId = simId;
        const targetHash = simId === 'unit_converter' ? '#labs/unit' : `#labs/sim/${simId}`;
        updateHashSilentlyOrRoute(targetHash, ['#labsSimStage']);
        refreshView({ subRoute: simId === 'unit_converter' ? 'unit' : `sim/${simId}`, lang });
        focusTrail(['#labsSimStage']);
        land('#labsSimStage');
      });
    }

    // Tab 2: Tools & Wrong Review
    if (currentState.tab === 'tools') {
      root.querySelectorAll('[data-tools-mode]').forEach(btn => {
        btn.addEventListener('click', () => {
          const mode = btn.dataset.toolsMode === 'wrong-review' ? 'wrong-review' : 'toolbox';
          UI_STATE.toolsSubMode = mode;
          updateHashSilentlyOrRoute(mode === 'wrong-review' ? '#labs/wrong-review' : '#labs/tools', trailOf(btn));
          refreshView({ subRoute: mode === 'wrong-review' ? 'wrong-review' : 'tools', lang });
        });
      });

      const toolsSearch = root.querySelector('#labsToolsSearch');
      toolsSearch?.addEventListener('input', () => {
        UI_STATE.toolsQuery = toolsSearch.value;
        root.querySelector('#labsToolsGrid').innerHTML = toolCardsHtml(isEn, t);
      });

      root.querySelectorAll('[data-wrong-pick]').forEach(btn => {
        btn.addEventListener('click', () => {
          const parts = btn.dataset.wrongPick.split(':');
          const optIdx = Number(parts.pop());
          const key = parts.join(':');
          UI_STATE.wrongSelectedOptions.set(key, optIdx);
          refreshView();
        });
      });

      root.querySelectorAll('[data-wrong-check]').forEach(btn => {
        btn.addEventListener('click', () => {
          const key = btn.dataset.wrongCheck;
          const [chId, rawIdx] = key.split(':');
          const qIdx = Number(rawIdx);
          const q = CONCEPT_QUIZZES[chId]?.[qIdx];
          const picked = UI_STATE.wrongSelectedOptions.get(key);
          if (!q || picked === undefined) return;
          const isCorrect = picked === q.answer;
          if (isCorrect) {
            UI_STATE.wrongFeedback.set(key, { correct: true });
            runLocalMutation(() => clearWrongQuestion(chId, qIdx));
          } else {
            UI_STATE.wrongFeedback.set(key, { correct: false });
          }
          refreshView();
        });
      });

      resolveWrongSectionLinks();
    }

    // Tab 3: Topology
    if (currentState.tab === 'topology') {
      const selectTopo = id => {
        if (!id || !CHAPTER_DEPENDENCIES[id]) return;
        UI_STATE.topoSelectedId = id;
        refreshView();
      };
      root.querySelectorAll('[data-topo-node]').forEach(el => {
        el.addEventListener('click', () => selectTopo(el.dataset.topoNode));
        el.addEventListener('keydown', e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            selectTopo(el.dataset.topoNode);
          }
        });
      });
      root.querySelectorAll('[data-topo-select]').forEach(el => {
        el.addEventListener('click', () => selectTopo(el.dataset.topoSelect));
      });
    }

    // Tab 4: Notebook & JSON Backup
    if (currentState.tab === 'notebook') {
      // 邊打邊存：篩選、移除劃記或切換分頁都會重畫這一頁，沒存的字會不見
      const saveNote = chId => {
        const ta = root.querySelector(`[data-note-input="${CSS.escape(chId)}"]`);
        const statusEl = root.querySelector(`[data-note-status="${CSS.escape(chId)}"]`);
        if (!ta || !statusEl) return;
        const { ok } = runLocalMutation(() => saveChapterNote(chId, ta.value));
        statusEl.className = `labs-backup-status ${ok ? 'is-ok' : 'is-err'}`;
        statusEl.textContent = ok ? t.nbSavedOk : t.nbSaveFail;
      };
      root.querySelectorAll('[data-note-input]').forEach(ta => {
        ta.addEventListener('input', () => saveNote(ta.dataset.noteInput));
      });
      root.querySelector('#labsNoteUndoBtn')?.addEventListener('click', () => {
        const { chId, text } = UI_STATE.clearedNote;
        const { ok } = runLocalMutation(() => saveChapterNote(chId, text));
        if (ok) UI_STATE.clearedNote = null;
        refreshView();
      });
      root.querySelector('#labsNbChapterFilter')?.addEventListener('change', e => {
        UI_STATE.nbChapterFilter = e.target.value || 'all';
        UI_STATE.backupStatus = null;
        refreshView();
      });
      root.querySelectorAll('[data-nb-color]').forEach(btn => {
        btn.addEventListener('click', () => {
          UI_STATE.nbColorFilter = btn.dataset.nbColor || 'all';
          UI_STATE.backupStatus = null;
          refreshView();
        });
      });
      root.querySelectorAll('[data-note-save]').forEach(btn => {
        btn.addEventListener('click', () => {
          UI_STATE.backupStatus = null;
          saveNote(btn.dataset.noteSave);
        });
      });
      root.querySelectorAll('[data-note-clear]').forEach(btn => {
        btn.addEventListener('click', () => {
          UI_STATE.backupStatus = null;
          const chId = btn.dataset.noteClear;
          const text = getAllChapterNotes()[chId]?.text;
          const { ok } = runLocalMutation(() => clearChapterNote(chId));
          if (ok && text) UI_STATE.clearedNote = { chId, text };
          refreshView();
        });
      });
      root.querySelectorAll('[data-hl-remove]').forEach(btn => {
        btn.addEventListener('click', () => {
          UI_STATE.backupStatus = null;
          runLocalMutation(() => removeHighlight(btn.dataset.hlRemove));
          refreshView();
        });
      });
      root.querySelector('#labsExportMdBtn')?.addEventListener('click', () => {
        const md = exportNotebookToMarkdown(lang);
        downloadFile(`skh-notes-${new Date().toISOString().slice(0, 10)}.md`, md, 'text/markdown;charset=utf-8');
      });
      root.querySelector('#labsExportJsonBtn')?.addEventListener('click', () => {
        const json = exportAllLearningData();
        downloadFile(`skh-learning-backup-${new Date().toISOString().slice(0, 10)}.json`, json, 'application/json;charset=utf-8');
      });

      const errorText = res => `${t.nbImportErr}${isEn ? res.error : res.errorZh}`;
      // 先比對、不寫入；選了合併或取代才匯入
      const compareImport = jsonText => {
        const res = previewLearningBackup(jsonText);
        UI_STATE.pendingImport = res.ok ? jsonText : '';
        UI_STATE.backupStatus = res.ok ? null : { tone: 'is-err', text: errorText(res) };
        refreshView();
        if (!res.ok) return;
        const panel = root.querySelector('#labsImportCompare');
        panel.focus({ preventScroll: true });
        panel.scrollIntoView({ behavior: 'instant', block: 'nearest' });
      };
      const finishImport = status => {
        UI_STATE.backupStatus = status;
        UI_STATE.pendingImport = '';
        if (status?.tone !== 'is-err') UI_STATE.importDraft = '';
        refreshView();
        focusTrail(['#labsImportJsonBtn']);
      };
      const applyImport = mode => {
        const res = runLocalMutation(() => importAllLearningData(UI_STATE.pendingImport, { mode }));
        finishImport(res.ok
          ? { tone: 'is-ok', text: mode === 'merge' ? t.nbMergeOk : t.nbImportOk }
          : { tone: 'is-err', text: errorText(res) });
      };

      const importText = root.querySelector('#labsImportJsonText');
      importText?.addEventListener('input', () => { UI_STATE.importDraft = importText.value; });
      root.querySelector('#labsImportJsonBtn')?.addEventListener('click', () => compareImport(importText?.value || ''));
      root.querySelector('#labsImportMergeBtn')?.addEventListener('click', () => applyImport('merge'));
      root.querySelector('#labsImportReplaceBtn')?.addEventListener('click', () => applyImport('replace'));
      root.querySelector('#labsImportCancelBtn')?.addEventListener('click', () => finishImport(null));
      root.querySelector('#labsImportFileInput')?.addEventListener('change', async e => {
        const file = e.target.files?.[0];
        if (!file) return;
        compareImport(await file.text());
      });
    }

    // Shared Modal Launchers (Tools & Topology Inspector)
    root.querySelector('#labsTabPanel')?.addEventListener('click', async event => {
      const [kind, chId] = (event.target.closest('[data-open-modal]')?.dataset.openModal || '').split(':');
      if (!kind || !chId) return;
      const mod = await import('./engineering-object-controls.js');
      if (kind === 'calc') mod.openPhysicsCalculator(chId, lang, document);
      else if (kind === 'ocap') mod.openOcapModal(chId, lang, document);
      else if (kind === 'quiz') mod.openQuizModal(chId, lang, document);
    });
  };

  attachInnerHandlers();
  const arrivalTrail = inPageTrail;
  inPageTrail = null;
  if (arrivalTrail) focusTrail(arrivalTrail);
  if (!arrivalTrail || currentState.landing === '#labsSimStage') land(currentState.landing);

  const updateSummaryStripInPlace = () => {
    const strip = root.querySelector('#labsSummaryStrip');
    if (!strip) return;
    const isEn = getPreferredLang() === 'en';
    const t = LABS_UI[isEn ? 'en' : 'zh'];
    const summary = getLearningSummary();
    strip.innerHTML = `
      <span><strong>${LABS_SIMULATORS.length}</strong> ${esc(t.statSims)}</span>
      <span><strong>28</strong> ${esc(t.statTools)}</span>
      <span><strong>${summary.quizCorrectTotal}/${summary.quizQuestionsTotal}</strong> ${esc(t.statMastery)}</span>
      <span><strong>${summary.notesCount + summary.highlightsCount}</strong> ${esc(t.statNotes)}</span>
    `;
  };

  // Listen to global learning-state mutations without leaking duplicate listeners
  let internalRefreshPending = false;
  const onStateChanged = event => {
    if (!root.isConnected) {
      teardown();
      return;
    }
    if (event?.detail?.source === 'signalPractice' && currentState.tab === 'simulators' && currentState.simId === 'signal_reading') {
      updateSummaryStripInPlace();
      const badge = root.querySelector('#labsSignalBadge');
      if (badge) {
        const isEn = getPreferredLang() === 'en';
        const prac = getSignalPractice();
        badge.textContent = isEn
          ? `Practiced ${prac.completedExamples.length}/3 signals`
          : `已演練 ${prac.completedExamples.length}/3 種訊號`;
      }
      return;
    }
    if (suppressNextStateRefresh || internalRefreshPending) return;
    internalRefreshPending = true;
    queueMicrotask(() => {
      internalRefreshPending = false;
      if (root.isConnected) refreshView();
    });
  };

  // 轉向或縮放跨過手機寬度時，知識拓撲換一種排法
  const onPhoneChange = () => {
    if (currentState.tab === 'topology') refreshView();
  };

  if (typeof window !== 'undefined') {
    window.addEventListener(LEARNING_STATE_EVENT, onStateChanged);
    TOPO_PHONE?.addEventListener('change', onPhoneChange);
  }

  const teardown = () => {
    // 離開就清掉作答：同一題再答錯時，不能一打開就顯示上次的選項與解析。切換語言時保留。
    if (getPreferredLang() === currentState.lang) {
      UI_STATE.wrongSelectedOptions.clear();
      UI_STATE.wrongFeedback.clear();
      UI_STATE.clearedNote = null;
      UI_STATE.pendingImport = '';
    }
    while (cleanups.length) {
      const fn = cleanups.pop();
      try { fn?.(); } catch {}
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener(LEARNING_STATE_EVENT, onStateChanged);
      TOPO_PHONE?.removeEventListener('change', onPhoneChange);
    }
    if (activeTeardown === teardown) activeTeardown = null;
  };

  activeTeardown = teardown;
  return teardown;
}
