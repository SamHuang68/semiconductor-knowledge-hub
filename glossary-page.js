import { GLOSSARY_DATA, JARGON_DATA } from './data/glossary-data.js';
import { CHAPTER_CATALOG } from './data/chapters-data.js';
import { chapterIdsFromField, glossarySlug } from './glossary-links.js';
import { renderInlineMath } from './inline-math.js';
import { bindScrollFade, revealActiveTab } from './route-chrome.js';
import { ICON_NAMES, icon } from './icons.js';
import { getPreferredLang } from './extended-exploration.js';

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}

const catalog = new Map(CHAPTER_CATALOG.map(chapter => [chapter.id, chapter]));

function speechIcon() {
  if (ICON_NAMES.includes('volume')) return icon('volume');
  return '<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
}

function speakTerm(text, speakLang, btn) {
  if (!text) return;
  if (typeof window === 'undefined' || !window.speechSynthesis || typeof SpeechSynthesisUtterance === 'undefined') {
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = speakLang || 'en-US';
    utter.rate = 0.92;
    btn?.classList.add('is-speaking');
    const clear = () => btn?.classList.remove('is-speaking');
    utter.onend = clear;
    utter.onerror = clear;
    window.speechSynthesis.speak(utter);
  } catch {
    btn?.classList.remove('is-speaking');
  }
}

function chapterLinks(field, isEn) {
  return chapterIdsFromField(field).map(id => {
    const chapter = catalog.get(id);
    if (!chapter) return '';
    const label = isEn ? (chapter.fullTitleEn || chapter.fullTitle) : chapter.fullTitle;
    return `<a href="#${id}">${escapeHtml(label)}</a>`;
  }).filter(Boolean).join('');
}

/**
 * 取得術語英文名稱對應的 A-Z 首字母分組鍵（非英文字母歸入 #）。
 *
 * @param {string} termEn 英文術語名稱
 * @returns {string} A-Z 或 #
 */
function alphaKey(termEn) {
  const match = String(termEn || '').trim().match(/[A-Za-z]/);
  return match ? match[0].toUpperCase() : '#';
}

const JARGON_CATEGORIES = [
  { key: 'all', zh: '全部', en: 'All' },
  { key: 'wafer', zh: '晶圓與批次', en: 'Wafers & Lots' },
  { key: 'tool', zh: '機台', en: 'Tools' },
  { key: 'system', zh: '系統與流程', en: 'Systems & Flow' },
  { key: 'quality', zh: '品質與異常', en: 'Quality & Abnormalities' },
  { key: 'area', zh: '區域與人', en: 'Areas & People' }
];

function classifyJargonCategory(item) {
  const catZh = item.categoryZh || item.category || '';
  const catEn = (item.categoryEn || '').toLowerCase();
  if (catZh.includes('晶圓') || catEn.includes('wafer')) return 'wafer';
  if (catZh.includes('機台') || catEn.includes('tool')) return 'tool';
  if (catZh.includes('系統') || catEn.includes('system')) return 'system';
  if (catZh.includes('品質') || catEn.includes('quality')) return 'quality';
  return 'area';
}

export function renderGlossaryPage(lang, slug) {
  const isEn = lang === 'en';
  // 資料已依英文字母排序，同字母相鄰；分組後字母由 CSS 從 data-alpha 顯示
  const groups = new Map();
  for (const entry of GLOSSARY_DATA) {
    const id = glossarySlug(entry.en);
    const alpha = alphaKey(entry.en);
    const heading = isEn ? entry.en : (entry.zh && entry.zh !== '—' ? entry.zh : entry.en);
    const alt = isEn ? '' : entry.en;
    const desc = isEn ? (entry.descEn || entry.desc) : (entry.descZh || entry.desc);
    const links = chapterLinks(entry.chapter, isEn);
    const abbr = entry.abbr ? `<abbr>${escapeHtml(entry.abbr)}</abbr>` : '';
    const speakAria = isEn
      ? `Pronounce ${entry.en}`
      : (/[\p{Script=Han}]/u.test(heading) ? `朗讀「${heading}」英文發音` : '朗讀英文發音');
    const html = `<article class="glossary-entry" id="glossary-${id}" data-glossary-slug="${escapeHtml(id)}" data-alpha="${alpha}" data-search="${escapeHtml(`${isEn ? '' : entry.zh} ${entry.en} ${entry.abbr} ${desc}`.toLowerCase())}">
      <div class="glossary-term"><div class="jargon-entry-head"><h2>${escapeHtml(heading)} ${abbr}</h2><button type="button" class="btn-jargon-speech" data-speak-text="${escapeHtml(entry.en)}" data-speak-lang="en-US" aria-label="${escapeHtml(speakAria)}" title="${escapeHtml(speakAria)}">${speechIcon()}</button></div>
      ${!isEn && alt ? `<p class="glossary-alt" lang="en">${escapeHtml(alt)}</p>` : ''}</div>
      <div class="glossary-desc"><p>${renderInlineMath(escapeHtml(desc))}</p>
      ${links ? `<p class="glossary-back">${isEn ? 'In the chapters' : '回到章節'} ${links}</p>` : ''}</div>
    </article>`;
    groups.set(alpha, (groups.get(alpha) || '') + html);
  }
  const letters = [...groups.keys()].sort((a, b) => (a === '#' ? 1 : b === '#' ? -1 : a.localeCompare(b)));
  const entries = letters.map(letter => `<div class="glossary-group" data-alpha="${letter}">${groups.get(letter)}</div>`).join('');
  const alphaButtons = [
    `<button type="button" class="glossary-alpha-btn is-active" data-alpha="ALL" aria-pressed="true">${isEn ? 'All' : '全部'}</button>`,
    ...letters.map(letter => `<button type="button" class="glossary-alpha-btn" data-alpha="${letter}" aria-pressed="false">${letter}</button>`)
  ].join('');
  // 注意：static-pages.mjs 以非貪婪正規式移除 <div class="glossary-tools">...</div>，內部不可再放巢狀 <div> 或空容器。
  return `<article class="glossary-page" data-lang="${isEn ? 'en' : 'zh'}">
    <header class="glossary-head"><nav class="route-crumb" aria-label="${isEn ? 'Breadcrumb' : '路徑'}"><a href="#home">${isEn ? 'Home' : '首頁'}</a><span aria-current="page">${isEn ? 'Glossary' : '術語總表'}</span></nav>
    <p class="ds-kicker">${isEn ? 'Terms in this book' : '本書術語'}</p>
    <h1>${isEn ? 'Glossary' : '術語總表'}</h1>
    <p class="home-lead">${isEn
      ? `Core semiconductor manufacturing terms, abbreviations, and concise definitions from the ${GLOSSARY_DATA.length} entries in this book. Each entry links back to the chapter that introduces it.`
      : `這裡列出本書既有的 ${GLOSSARY_DATA.length} 條術語：台灣繁體中文配上英文術語。每一條都連回介紹它的章節。`}</p></header>
    <div class="glossary-tools"><nav class="glossary-mode-tabs" role="tablist" aria-label="${isEn ? 'Glossary view mode' : '術語與行話檢視切換'}"><button type="button" class="glossary-mode-tab is-active" role="tab" aria-selected="true" data-glossary-tab="glossary">${isEn ? `Glossary (${GLOSSARY_DATA.length})` : `術語總表（${GLOSSARY_DATA.length} 筆）`}</button><button type="button" class="glossary-mode-tab" role="tab" aria-selected="false" data-glossary-tab="jargon">${isEn ? `Fab Jargon (${JARGON_DATA.length})` : `現場行話（${JARGON_DATA.length} 筆）`}</button></nav><label class="glossary-filter">${isEn ? 'Filter terms' : '篩選術語'}
      <input id="glossaryFilter" type="search" autocomplete="off" placeholder="${isEn ? 'Filter by English term or abbreviation' : '中文、英文或縮寫'}">
    </label>
    <nav class="glossary-alpha-bar" aria-label="${isEn ? 'Jump to letter' : '依英文字母快速跳轉'}">${alphaButtons}</nav>
    <p id="glossaryCount" class="glossary-count" role="status"></p></div>
    <div id="glossaryList">${entries}</div>
  </article>`;
}

export function bindGlossaryPage(root, slug) {
  const pageEl = root.querySelector('.glossary-page');
  const isEn = pageEl ? pageEl.dataset.lang === 'en' : getPreferredLang() === 'en';
  const tools = root.querySelector('.glossary-tools');
  const input = root.querySelector('#glossaryFilter');
  const list = root.querySelector('#glossaryList');
  const count = root.querySelector('#glossaryCount');
  const alphaBar = root.querySelector('.glossary-alpha-bar');
  const modeTabs = [...root.querySelectorAll('.glossary-mode-tab')];
  const alphaBtns = alphaBar ? [...alphaBar.querySelectorAll('.glossary-alpha-btn')] : [];
  const entries = [...list.querySelectorAll('.glossary-entry')];
  const groups = [...list.querySelectorAll('.glossary-group')];
  const toolsBottom = () => tools.getBoundingClientRect().bottom;
  bindScrollFade(alphaBar);
  // 捲動位置與吸頂字母靠 --tools 避開工具列，換行或字級變大時高度會變，所以用量的
  const syncToolsHeight = () => pageEl.style.setProperty('--tools', `${Math.ceil(tools.getBoundingClientRect().height)}px`);

  // 動態注入行話分類列與行話列表容器，避免預渲染靜態頁出現巢狀或空 div
  const jargonCatsNav = document.createElement('nav');
  jargonCatsNav.id = 'glossaryJargonCats';
  jargonCatsNav.className = 'jargon-cat-pills';
  jargonCatsNav.setAttribute('aria-label', isEn ? 'Filter fab jargon by category' : '依現場行話分類篩選');
  jargonCatsNav.hidden = true;
  jargonCatsNav.innerHTML = JARGON_CATEGORIES.map((cat, idx) => {
    const label = isEn ? cat.en : cat.zh;
    const catCount = cat.key === 'all'
      ? JARGON_DATA.length
      : JARGON_DATA.filter(item => classifyJargonCategory(item) === cat.key).length;
    return `<button type="button" class="jargon-cat-pill${idx === 0 ? ' is-active' : ''}" data-jargon-cat="${cat.key}" aria-pressed="${idx === 0 ? 'true' : 'false'}">${escapeHtml(label)} (${catCount})</button>`;
  }).join('');
  if (count) tools.insertBefore(jargonCatsNav, count);
  else tools.append(jargonCatsNav);
  bindScrollFade(jargonCatsNav);
  syncToolsHeight();
  if (typeof ResizeObserver === 'function') new ResizeObserver(syncToolsHeight).observe(tools);

  const jargonList = document.createElement('div');
  jargonList.id = 'glossaryJargonList';
  jargonList.hidden = true;
  jargonList.innerHTML = JARGON_DATA.map(j => {
    const catKey = classifyJargonCategory(j);
    const catDisplay = isEn ? (j.categoryEn || 'Fab') : (j.categoryZh || j.category || '');
    const mainTerm = isEn ? (j.termEn || j.termZh || j.term) : (j.termZh || j.term || j.termEn);
    const altTerm = !isEn && j.termEn && j.termEn !== mainTerm ? j.termEn : '';
    const meaning = isEn ? (j.meaningEn || j.meaningZh) : (j.meaningZh || j.meaning);
    const example = isEn ? (j.exampleEn || j.exampleZh) : (j.exampleZh || j.example);
    const speakText = j.termEn || j.termZh || j.term || '';
    const speakLang = /[\p{Script=Han}]/u.test(speakText) ? 'zh-TW' : 'en-US';
    const speakAria = isEn
      ? `Pronounce ${speakText}`
      : (/[\p{Script=Han}]/u.test(mainTerm) ? `朗讀「${mainTerm}」` : `朗讀現場行話：${speakText}`);
    const searchStr = isEn
      ? `${j.termEn || ''} ${catDisplay} ${meaning || ''} ${example || ''}`
      : `${j.termZh || ''} ${j.termEn || ''} ${catDisplay} ${meaning || ''} ${example || ''}`;
    return `<article class="jargon-entry" data-cat-key="${catKey}" data-search="${escapeHtml(searchStr.toLowerCase())}">
      <div class="jargon-entry-head">
        <div>
          <span class="jargon-cat-pill is-static">${escapeHtml(catDisplay)}</span>
          <h2>${escapeHtml(mainTerm)}</h2>
          ${altTerm ? `<p class="glossary-alt" lang="en">${escapeHtml(altTerm)}</p>` : ''}
        </div>
        <button type="button" class="btn-jargon-speech" data-speak-text="${escapeHtml(speakText)}" data-speak-lang="${speakLang}" aria-label="${escapeHtml(speakAria)}" title="${escapeHtml(speakAria)}">${speechIcon()}</button>
      </div>
      <div class="glossary-desc">
        <p>${renderInlineMath(escapeHtml(meaning || ''))}</p>
        ${example ? `<p class="glossary-back">${isEn ? 'Fab Usage' : '現場例句'} <span>${renderInlineMath(escapeHtml(example))}</span></p>` : ''}
      </div>
    </article>`;
  }).join('');
  list.after(jargonList);

  const jargonEntries = [...jargonList.querySelectorAll('.jargon-entry')];
  const catButtons = [...jargonCatsNav.querySelectorAll('.jargon-cat-pill')];
  let activeTab = 'glossary';
  let activeJargonCat = 'all';

  const setActiveAlpha = activeKey => {
    alphaBtns.forEach(btn => {
      const on = btn.dataset.alpha === activeKey;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (on) revealActiveTab(alphaBar, btn);
    });
  };

  // 捲動時標出目前讀到的字母。剛點過字母時先不跟，等使用者自己捲動再跟：靠近頁尾的字母捲不到頂端，跟著算會標成前一個
  let pinned = Boolean(slug);
  const leave = new AbortController();
  const listen = (type, fn) => window.addEventListener(type, fn, { passive: true, signal: leave.signal });
  for (const type of ['wheel', 'touchmove', 'keydown', 'pointerdown']) listen(type, () => { pinned = false; });
  listen('scroll', () => {
    if (!list.isConnected) { leave.abort(); return; }
    if (activeTab !== 'glossary' || pinned || input.value.trim()) return;
    const line = toolsBottom() + 24;
    const key = groups.findLast(group => group.getBoundingClientRect().top <= line)?.dataset.alpha || 'ALL';
    if (!alphaBar.querySelector(`.is-active[data-alpha="${key}"]`)) setActiveAlpha(key);
  });

  const apply = () => {
    const query = input.value.trim().toLowerCase();
    if (activeTab === 'jargon') {
      let visibleJargon = 0;
      jargonEntries.forEach(entry => {
        const catOk = activeJargonCat === 'all' || entry.dataset.catKey === activeJargonCat;
        const textOk = !query || entry.dataset.search.includes(query);
        const show = catOk && textOk;
        entry.hidden = !show;
        if (show) visibleJargon += 1;
      });
      count.textContent = `${visibleJargon} / ${jargonEntries.length}`;
      return;
    }

    let visible = 0;
    const visibleAlphas = new Set();
    entries.forEach(entry => {
      const show = !query || entry.dataset.search.includes(query);
      entry.hidden = !show;
      if (show) {
        visible += 1;
        if (entry.dataset.alpha) visibleAlphas.add(entry.dataset.alpha);
      }
    });
    count.textContent = `${visible} / ${entries.length}`;
    alphaBtns.forEach(btn => {
      const key = btn.dataset.alpha;
      if (key === 'ALL') return;
      btn.classList.toggle('is-empty', !visibleAlphas.has(key));
    });
  };

  const setTab = nextTab => {
    activeTab = nextTab === 'jargon' ? 'jargon' : 'glossary';
    modeTabs.forEach(tabBtn => {
      const on = tabBtn.dataset.glossaryTab === activeTab;
      tabBtn.classList.toggle('is-active', on);
      tabBtn.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    const isJargon = activeTab === 'jargon';
    list.hidden = isJargon;
    if (alphaBar) alphaBar.hidden = isJargon;
    jargonCatsNav.hidden = !isJargon;
    jargonList.hidden = !isJargon;
    input.placeholder = isJargon
      ? (isEn ? 'Filter fab jargon, meaning, or usage' : '搜尋現場行話、含義或例句')
      : (isEn ? 'Filter by English term or abbreviation' : '中文、英文或縮寫');
    apply();
  };

  modeTabs.forEach(btn => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.glossaryTab;
      if (next && next !== activeTab) setTab(next);
    });
  });

  jargonCatsNav.addEventListener('click', event => {
    const btn = event.target.closest('.jargon-cat-pill');
    if (!btn || !jargonCatsNav.contains(btn)) return;
    activeJargonCat = btn.dataset.jargonCat || 'all';
    catButtons.forEach(pill => {
      const on = pill.dataset.jargonCat === activeJargonCat;
      pill.classList.toggle('is-active', on);
      pill.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    apply();
  });

  root.addEventListener('click', event => {
    const btn = event.target.closest('.btn-jargon-speech');
    if (!btn || !root.contains(btn)) return;
    event.stopPropagation();
    speakTerm(btn.dataset.speakText, btn.dataset.speakLang || 'en-US', btn);
  });

  if (alphaBar) {
    alphaBar.addEventListener('click', event => {
      const btn = event.target.closest('.glossary-alpha-btn');
      if (!btn || !alphaBar.contains(btn)) return;
      const key = btn.dataset.alpha;
      pinned = true;
      if (key === 'ALL') {
        if (input.value) {
          input.value = '';
          apply();
        }
        setActiveAlpha('ALL');
        list.scrollIntoView({ block: 'start' });
        return;
      }
      if (input.value && !entries.some(entry => !entry.hidden && entry.dataset.alpha === key)) {
        input.value = '';
        apply();
      }
      const firstMatch = entries.find(entry => !entry.hidden && entry.dataset.alpha === key);
      setActiveAlpha(key);
      if (firstMatch) {
        firstMatch.parentElement.scrollIntoView({ block: 'start' });
      }
    });
  }

  input.addEventListener('input', () => {
    apply();
    if (activeTab === 'glossary') {
      if (input.value.trim()) setActiveAlpha('');
      else setActiveAlpha('ALL');
      // 篩選框固定在頂端：在清單中段輸入時回到第一筆結果
      if (list.getBoundingClientRect().top < toolsBottom()) list.scrollIntoView({ block: 'start', behavior: 'instant' });
    } else if (jargonList.getBoundingClientRect().top < toolsBottom()) {
      jargonList.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  });

  apply();
  if (!slug) return;
  setTab('glossary');
  const target = root.querySelector(`#glossary-${CSS.escape(slug)}`);
  if (!target) return;
  target.hidden = false;
  target.classList.add('is-targeted');
  if (target.dataset.alpha) setActiveAlpha(target.dataset.alpha);
  target.scrollIntoView({ block: 'start' });
}
