/**
 * reading-place.js
 * 閱讀位置：從連結進來由頁首開始；返回、重新整理、切換語言、手機轉向時回到原處；互動模型在上方插入時，眼前的段落不動。
 *
 * 位置寫在該筆瀏覽紀錄裡（history.state.place），記的是「第幾個小標＋離它多遠」，不記整頁的像素：
 * 互動模型載入前後，同一段落的像素位置差兩千到五千 px；中英文每一頁的小標數量與次序相同，切換語言也對得上。
 */
const ANCHORS = 'h1, h2, h3, h4, summary, .engineering-object-mount';

let shownHash = null; // 目前畫面屬於哪個網址；換頁途中是 null，免得把舊頁的位置記到新網址
let target = null;    // 剛要去的位置；字型、圖面、延伸閱讀、互動模型陸續到位時要重新對準，使用者一捲動就放手
let alignedY = 0;     // 對準後的捲動量
let reading = null;   // 閱讀線下方第一段的開頭，改變視窗寬度時用
let saveTimer;

function anchors() {
  const panel = document.querySelector('.route-panel:not([hidden])');
  return panel ? [...panel.querySelectorAll(ANCHORS)].filter(el => !el.parentElement.closest('.engineering-object-mount, .app-toc')) : [];
}

// 大綱跳轉後小標停在頁首下方 24px，留一點餘裕才算「已經讀到它」
const readingLine = () => document.querySelector('.app-header').getBoundingClientRect().bottom + 40;

function currentPlace() {
  const line = readingLine();
  const list = anchors();
  const i = list.findLastIndex(el => el.getClientRects().length && el.getBoundingClientRect().top <= line);
  if (i < 0 || window.scrollY < 1) return null;
  return { i, offset: Math.round(-list[i].getBoundingClientRect().top), open: Boolean(list[i].closest('details[open]')) };
}

function currentBlock() {
  const line = readingLine();
  const el = window.scrollY >= 1 && [...document.querySelectorAll('.route-panel:not([hidden]) :is(h1, h2, h3, h4, p, li, tr, summary)')]
    .find(item => item.getClientRects().length && item.getBoundingClientRect().top >= line && !item.closest('.app-toc')); // 大綱固定在畫面上，不能拿來對準
  return el ? { el, offset: -el.getBoundingClientRect().top } : null;
}

function align() {
  if (!target) return;
  const list = target.el ? [] : anchors();
  const el = target.el || list[target.i];
  if (el?.isConnected) { // 沒有就是在頁尾的延伸閱讀裡，還沒接上
    if (target.open) for (let box = el.closest('details'); box; box = box.parentElement.closest('details')) box.open = true;
    const empty = el.matches('.engineering-object-mount') && !el.firstElementChild; // 讀到模型裡面：先到模型的位置，它才會載入
    const top = el.getBoundingClientRect().top;
    let offset = empty ? Math.min(0, target.offset) : target.offset;
    // 換語言後同一節可能變短：不超過下一個小標，才會停在同一節
    const next = list.slice(target.i + 1).find(item => item.getClientRects().length);
    if (next) offset = Math.min(offset, next.getBoundingClientRect().top - top - readingLine() - 1);
    window.scrollTo({ top: window.scrollY + top + offset, behavior: 'instant' });
    target.reached = !empty;
  }
  alignedY = window.scrollY;
}

// Firefox 內建的補位會先送出捲動事件，才輪到這裡對準，看起來像使用者捲動，所以對準期間把它關掉。
// 只寫在 html：Chrome 與 Safari 不理會這裡的設定，它們不需要關；改寫在 body 會讓 Safari 之後補不回來
function setTarget(place) {
  target = place;
  document.documentElement.style.overflowAnchor = place ? 'none' : '';
}

function aim(place) {
  setTarget(place);
  align();
}

/** 把目前位置寫進這筆瀏覽紀錄；還沒走到原處以前不覆寫 */
export function savePlace() {
  if (window.location.hash === shownHash && (!target || target.reached)) history.replaceState({ ...history.state, place: currentPlace() }, '');
}

/** 開始換頁：新內容出來以前不記位置 */
export function leavePage() {
  shownHash = null;
  setTarget(null);
  reading = null;
}

/** 內容換好了：這筆紀錄有位置就回到原處，沒有就由頁首開始；keepOwn 表示這一頁自己決定位置（術語、情境節點） */
export function enterPage(keepOwn = false) {
  shownHash = window.location.hash;
  const place = history.state?.place;
  if (!place && keepOwn) return;
  window.scrollTo({ top: 0, behavior: 'instant' });
  if (place) aim({ ...place });
}

/** 跳到頁內的小標 */
export function jumpTo(el) {
  el.scrollIntoView({ behavior: 'instant', block: 'start' });
  aim({ el, offset: -el.getBoundingClientRect().top });
}

/**
 * 互動模型插入前呼叫。模型在眼前段落的上方時，頁面長多少就跟著捲多少。
 * 瀏覽器內建捲動錨定時交給它；Safari 27 以前沒有，由這裡補。
 * 模型的高度分幾次到位，間隔隨機器忙碌而變，所以不設時限；只有已經讀過模型的人才補，正在看或操作模型時不動畫面。
 */
export function holdPlace(container) {
  const next = container.nextElementSibling;
  if (!next || CSS.supports('overflow-anchor', 'auto')) return;
  const at = () => next.getBoundingClientRect().top + window.scrollY;
  let before = at();
  // 版面算完、畫出來以前執行，看不到跳動
  new ResizeObserver((entries, observer) => {
    if (!container.getClientRects().length) return observer.disconnect(); // 已經換頁
    const shift = at() - before;
    const passed = before - window.scrollY < readingLine();
    before += shift;
    if (shift && passed && !target) window.scrollBy({ top: shift, behavior: 'instant' });
  }).observe(container.parentElement);
}

history.scrollRestoration = 'manual';
new ResizeObserver(align).observe(document.getElementById('mainContentArea'));
window.addEventListener('scroll', () => {
  if (target && !turning && Math.abs(window.scrollY - alignedY) > 24) setTarget(null); // 轉向時頁首高度會變，瀏覽器自己補的十幾 px 不算使用者捲動
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    savePlace();
    if (!target) reading = currentBlock();
  }, 200);
}, { passive: true });
document.addEventListener('click', savePlace, true);

// 手機轉向或改變視窗寬度時整頁重新斷行，長度差好幾千 px：讓眼前那一段的開頭留在原處。
// 只看版面寬度，鍵盤、網址列與雙指縮放不算
let width = document.documentElement.clientWidth;
let turning = 0;
window.addEventListener('resize', () => {
  if (document.documentElement.clientWidth === width) return;
  width = document.documentElement.clientWidth;
  if (!target && !reading) return;
  setTarget(target || reading);
  // 瀏覽器在轉向當下已排好一次自己的補位，等它做完再對準；這兩格裡的捲動不是使用者捲的
  cancelAnimationFrame(turning);
  turning = requestAnimationFrame(() => {
    turning = requestAnimationFrame(() => {
      turning = 0;
      align();
    });
  });
});
