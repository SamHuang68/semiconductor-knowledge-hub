import { icon } from './icons.js';
import { CHAPTER_ICONS } from './data/icon-map.js';

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}

function withoutTitle(raw, title) {
  const wanted = String(title || '').replace(/\s+/g, '');
  if (!wanted) return raw;
  let index = 0;
  let seen = 0;
  while (index < raw.length && seen < wanted.length) {
    if (/\s/.test(raw[index])) {
      index += 1;
      continue;
    }
    if (raw[index] !== wanted[seen]) return raw;
    index += 1;
    seen += 1;
  }
  return seen === wanted.length ? raw.slice(index).trim() : raw;
}

export function previewFromSnippet(snippet, isEn, title = '') {
  const text = String(snippet || '').replace(/\s+/g, ' ').trim();
  if (!text) return '';
  const marked = isEn
    ? text.match(/This chapter:\s*(.+?)(?:\s+Next stop\b|$)/i)
    : text.match(/本章：\s*(.+?)(?:\s+下一站|$)/);
  const source = (marked ? marked[1] : text.split(/[。.]/)[0]).replace(/\s+/g, ' ').trim();
  const raw = marked ? source : withoutTitle(source, title);
  if (!raw || raw.length <= 110) return raw;
  const slice = raw.slice(0, 110);
  const pivot = Math.max(slice.lastIndexOf('，'), slice.lastIndexOf(','), slice.lastIndexOf(' '));
  // 截斷處原文已有刪節號時不再重複補「…」。
  return `${(pivot > 40 ? slice.slice(0, pivot) : slice).trim().replace(/(…|\.\.\.)$/, '')}…`;
}

export function breadcrumbHtml({ isEn, items }) {
  const parts = items.map(item => (
    item.current || !item.href
      ? `<span aria-current="page">${escapeHtml(item.label)}</span>`
      : `<a href="${escapeHtml(item.href)}">${escapeHtml(item.label)}</a>`
  )).join('');
  return `<nav class="route-crumb" aria-label="${isEn ? 'Breadcrumb' : '路徑'}">${parts}</nav>`;
}

export function chapterNavTarget(href, dataNavTarget) {
  const explicit = typeof dataNavTarget === 'string' ? dataNavTarget.trim() : '';
  if (explicit && explicit !== 'null') return explicit;
  const raw = String(href || '');
  if (!raw.startsWith('#')) return '';
  const id = raw.slice(1);
  if (!id || id === 'null') return '';
  try { return decodeURIComponent(id); } catch { return id; }
}

export function chapterPagerHtml({ isEn, prev, next, compact }) {
  const link = (chapter, dir) => {
    if (!chapter) return '';
    const label = dir === 'prev' ? (isEn ? 'Previous chapter' : '上一章') : (isEn ? 'Next chapter' : '下一章');
    const id = escapeHtml(chapter.id);
    const titleText = compact
      ? (isEn
        ? (chapter.shortTitleEn || chapter.shortTitle || chapter.title || chapter.fullTitleEn || chapter.fullTitle || '')
        : (chapter.shortTitle || chapter.title || chapter.fullTitle || ''))
      : (chapter.title || (isEn ? (chapter.fullTitleEn || chapter.fullTitle) : chapter.fullTitle) || chapter.shortTitle || '');
    // 箭頭與章節圖示都是裝飾，方向與章名仍由文字說明
    const arrow = icon(dir === 'prev' ? 'arrow-left' : 'arrow-right', 'nav-arrow');
    const chapterIcon = CHAPTER_ICONS[chapter.id] ? icon(CHAPTER_ICONS[chapter.id], 'nav-chapter-icon') : '';
    return `<a class="page-nav-card" href="#${id}" data-nav-target="${id}"><span class="nav-direction">${dir === 'prev' ? arrow : ''}${label}${dir === 'next' ? arrow : ''}</span><span class="nav-title">${chapterIcon}${escapeHtml(titleText)}</span></a>`;
  };
  const prevHtml = link(prev, 'prev');
  const nextHtml = link(next, 'next');
  if (!prevHtml && !nextHtml) return '';
  const id = compact ? '' : ' id="chapterPagerEnd"';
  const label = compact
    ? (isEn ? 'Previous and next chapter, top of the page' : '頁首的上一章與下一章')
    : (isEn ? 'Previous and next chapter, end of the page' : '頁尾的上一章與下一章');
  return `<nav class="chapter-pagination${compact ? ' is-compact' : ''}"${id} aria-label="${label}">${prevHtml}${nextHtml}</nav>`;
}

export function notFoundHtml(isEn) {
  return `<article class="not-found">
    ${breadcrumbHtml({
      isEn,
      items: [
        { href: '#home', label: isEn ? 'Home' : '首頁' },
        { label: isEn ? 'Page not found' : '找不到頁面', current: true }
      ]
    })}
    <p class="ds-kicker">404</p>
    <h1>${isEn ? 'This page is not in the book' : '這本書裡沒有這個頁面'}</h1>
    <p class="home-lead">${isEn
      ? 'The address does not match a chapter, a part, the glossary, or a scenario. The chapters themselves are unchanged.'
      : '這個網址對不上任何章節、分部、術語或情境。教材本身沒有缺頁。'}</p>
    <div class="home-actions">
      <a class="home-action is-primary" href="#home">${isEn ? 'Back to the home page' : '回到首頁'}</a>
      <a class="home-action" href="#explore">${isEn ? 'Open the scenario map' : '進入情境探索'}</a>
      <a class="home-action" href="#glossary">${isEn ? 'Open the glossary' : '查術語'}</a>
    </div>
  </article>`;
}

/** 下載失敗的說明與重試；inline 用在頁內的一塊（互動模型、搜尋結果、行話字典） */
export function loadErrorHtml(isEn, inline = false) {
  const hint = isEn ? 'The download failed. Check your network connection, then try again.' : '下載沒有完成。請檢查網路連線，再試一次。';
  const retry = `<button type="button" class="home-action is-primary" data-reload>${isEn ? 'Try again' : '再試一次'}</button>`;
  if (inline) return `<div class="load-error" role="status"><p>${hint}</p>${retry}</div>`;
  return `<article class="not-found">
    <h1>${isEn ? 'This page did not load' : '這一頁沒有載入'}</h1>
    <p class="home-lead">${hint}</p>
    <div class="home-actions">${retry}<a class="home-action" href="#home">${isEn ? 'Back to the home page' : '回到首頁'}</a></div>
  </article>`;
}

export function readingProgressText({ isEn, percent, place, total, active }) {
  if (!active) return isEn ? 'Not reading a chapter' : '尚未閱讀章節';
  return isEn
    // 2.37.4：全書篇數含第 0 章與 3 篇附錄，補上組成，避免「第 6 篇，共 28 篇」與「25 章」看起來對不上
    ? `This chapter ${percent}%. ${place} of ${total} in this book (${total - 3} chapters from 0, plus 3 appendices).`
    : `本章 ${percent}%。全書第 ${place} 篇，共 ${total} 篇（第 0 章起 ${total - 3} 章＋3 篇附錄）。`;
}

// 可橫向捲動的分頁列（2.36.11）：該方向還有內容時才標上 data-fade-start／data-fade-end，由 CSS 畫出邊緣淡出遮罩；
// 捲動與尺寸改變時更新。回傳停止監聽的函式，其 update 屬性可在外部改動 DOM 後重新計算。
export function bindScrollFade(row) {
  if (!row) return Object.assign(() => {}, { update() {} });
  const update = () => {
    const max = row.scrollWidth - row.clientWidth;
    row.toggleAttribute('data-fade-start', max > 1 && row.scrollLeft > 1);
    row.toggleAttribute('data-fade-end', max > 1 && row.scrollLeft < max - 1);
  };
  row.addEventListener('scroll', update, { passive: true });
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(update) : null;
  observer?.observe(row);
  update();
  return Object.assign(() => {
    row.removeEventListener('scroll', update);
    observer?.disconnect();
  }, { update });
}

// 把目前選取的分頁水平捲入可視範圍，只動分頁列本身、不捲動頁面；偏好減少動態時直接跳到位置。
export function revealActiveTab(row, tab, smooth = true) {
  if (!row || !tab || !(row.scrollWidth > row.clientWidth)) return;
  const box = row.getBoundingClientRect();
  const item = tab.getBoundingClientRect();
  if (item.left >= box.left && item.right <= box.right) return;
  const reduce = !smooth || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  row.scrollBy({ left: item.left - box.left - (box.width - item.width) / 2, behavior: reduce ? 'auto' : 'smooth' });
}
