/**
 * data/term-linker.js
 * 現場行話與工程術語反向雙向知識網 (Term Popover & Knowledge Graph)
 * 50 輪深度工程優化 Stage 14 (Rounds 66–70) · v4.0 Phase 2 修正
 *
 * 在正文與卡片中提供輕量即時迷你懸浮卡 (Mini-Glossary Popover)，
 * 支援名詞即時秒查、發音朗讀 (Web Speech API) 與跨章節導覽跳轉。
 */

import { GLOSSARY_DATA, JARGON_DATA } from './glossary-data.js';
import { chapterIdsFromField } from '../glossary-links.js';

/**
 * 轉義 HTML 特殊字元，防止 XSS 注入。
 *
 * @param {unknown} value
 * @returns {string}
 */
function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value).replace(/[&<>"']/g, ch => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[ch]));
}

// 建立快速查詢索引 (優先保留具章節關聯之 GLOSSARY_DATA，再補齊 JARGON_DATA)
const TERM_INDEX = new Map();

for (const item of GLOSSARY_DATA) {
  const entry = { ...item, type: 'glossary' };
  if (item.abbr) {
    TERM_INDEX.set(item.abbr.toUpperCase(), entry);
  }
  if (item.en) {
    TERM_INDEX.set(item.en.toUpperCase(), entry);
  }
  if (item.zh && item.zh !== '—') {
    TERM_INDEX.set(item.zh, entry);
  }
}

for (const item of JARGON_DATA) {
  const entry = {
    ...item,
    type: 'jargon',
    zh: item.termZh || item.term || '',
    en: item.termEn || '',
    descZh: item.meaningZh || item.meaning || '',
    descEn: item.meaningEn || ''
  };
  if (item.termZh && !TERM_INDEX.has(item.termZh)) {
    TERM_INDEX.set(item.termZh, entry);
  }
  if (item.termZh && !TERM_INDEX.has(item.termZh.toUpperCase())) {
    TERM_INDEX.set(item.termZh.toUpperCase(), entry);
  }
  if (item.termEn && !TERM_INDEX.has(item.termEn.toUpperCase())) {
    TERM_INDEX.set(item.termEn.toUpperCase(), entry);
  }
  if (item.term && !TERM_INDEX.has(item.term.toUpperCase())) {
    TERM_INDEX.set(item.term.toUpperCase(), entry);
  }
}

/**
 * 查詢術語詳細資訊。
 *
 * @param {string} term 術語名稱或縮寫
 * @returns {Record<string, any> | null}
 */
export function lookupTerm(term) {
  if (typeof term !== 'string' || !term.trim()) return null;
  const trimmed = term.trim();
  return TERM_INDEX.get(trimmed.toUpperCase()) || TERM_INDEX.get(trimmed) || null;
}

/**
 * 取得術語關聯章節清單（支援多章節欄位，例如 `"4、15"`）。
 *
 * @param {string} term 術語名稱或縮寫
 * @returns {string[]} 章節代碼陣列 (例如 `['ch04', 'ch15']`)
 */
export function getRelatedChaptersForTerm(term) {
  const item = lookupTerm(term);
  if (!item || !item.chapter) return [];
  return chapterIdsFromField(item.chapter);
}

/**
 * 渲染術語浮動卡片 HTML（全部樣式走 `--ds-*` token CSS 類別，並完成 HTML 跳脫與雙語隔離）。
 *
 * @param {Record<string, any>} info 術語資料
 * @param {'zh'|'en'} [lang='zh'] 語言
 * @returns {string} HTML 標記
 */
export function renderTermPopoverHtml(info, lang = 'zh') {
  if (!info || typeof info !== 'object') return '';
  const isEn = lang === 'en';
  const rawName = isEn
    ? (info.en || info.zh || '')
    : (info.zh && info.zh !== '—' ? info.zh : (info.en || ''));
  const rawSubname = !isEn && info.en && info.en !== rawName ? info.en : '';
  const rawDesc = isEn
    ? (info.descEn || info.meaningEn || info.descZh || info.meaningZh || '')
    : (info.descZh || info.meaningZh || info.descEn || info.meaningEn || '');

  const chapterIds = info.chapter ? chapterIdsFromField(info.chapter) : [];
  const chaptersHtml = chapterIds.length > 0
    ? `<div class="term-popover-chapters">${chapterIds.map(chId => {
      const label = `CH ${chId.slice(2)}`;
      return `<a href="#${escapeHtml(chId)}" class="term-popover-chip">${escapeHtml(label)}</a>`;
    }).join('')}</div>`
    : '';

  const headerTitle = isEn ? 'SEMICONDUCTOR GLOSSARY' : '半導體術語速覽';
  const speakLang = /[^\x00-\x7f]/.test(rawName) ? 'zh-TW' : 'en-US';
  const pronounceLabel = isEn ? 'Pronounce' : '朗讀';

  return `<div class="term-linker-popover term-popover-card" role="tooltip">
  <div class="term-popover-head">
    <div class="term-popover-titles">
      <div class="term-popover-title-row">
        <span class="term-popover-term">${escapeHtml(rawName)}</span>
        ${info.abbr ? `<span class="term-popover-abbr">${escapeHtml(info.abbr)}</span>` : ''}
      </div>
      ${rawSubname ? `<div class="term-popover-sub" lang="en">${escapeHtml(rawSubname)}</div>` : ''}
    </div>
    ${chaptersHtml}
  </div>
  <p class="term-popover-def">${escapeHtml(rawDesc)}</p>
  <div class="term-popover-foot">
    <span class="term-popover-kicker">${escapeHtml(headerTitle)}</span>
    <button type="button" class="term-pop-speak" data-text="${escapeHtml(rawName)}" data-speak-lang="${speakLang}">
      <svg class="ui-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>
      <span>${escapeHtml(pronounceLabel)}</span>
    </button>
  </div>
</div>`;
}
