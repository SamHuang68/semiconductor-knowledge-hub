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
let aligned = {};     // 對準當下的捲動量與頁面高度
let reading = null;   // 停止捲動時，閱讀線下方第一段的開頭（或模型的分頁列）與當時的捲動量；改變寬度、列印、模型插入時用
let seenY = window.scrollY; // 最近一次捲動事件時的捲動量；和現在不同，表示捲了但事件還沒送出
let turning = 0;      // 寬度剛改變，等瀏覽器補完自己的捲動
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
  let i = window.scrollY < 1 ? -1 : list.length - 1; // -1 是頁首；較舊的瀏覽器沒有 findLastIndex
  while (i >= 0 && !(list[i].getClientRects().length && list[i].getBoundingClientRect().top <= line)) i -= 1;
  return i < 0 ? { i } : { i, offset: Math.round(-list[i].getBoundingClientRect().top), open: Boolean(list[i].closest('details[open]')) };
}

function currentBlock() {
  const line = readingLine();
  const el = window.scrollY >= 1 && [...document.querySelectorAll('.route-panel:not([hidden]) :is(h1, h2, h3, h4, p, li, tr, summary, .eng-obj-tab)')]
    // 大綱固定在畫面上、收合區塊裡的文字看不見，都不能拿來對準
    .find(item => item.getClientRects().length && item.getBoundingClientRect().top >= line && !item.closest('.app-toc, details:not([open]) > :not(summary)'));
  return el ? { el, offset: -el.getBoundingClientRect().top, y: window.scrollY } : null;
}

function align() {
  if (!target) return;
  const list = target.el ? [] : anchors();
  const el = target.el || list[target.i];
  if (el?.isConnected) { // 沒有就是在頁尾的延伸閱讀裡，還沒接上
    if (target.open) for (let box = el.closest('details'); box; box = box.parentElement.closest('details')) box.open = true;
    target.open = false; // 只展開一次，之後讀者可以自己收合
    const empty = el.matches('.engineering-object-mount') && !el.firstElementChild; // 讀到模型裡面：先到模型的位置，它才會載入
    const top = el.getBoundingClientRect().top;
    let offset = empty ? Math.min(0, target.offset) : target.offset;
    // 換語言後同一節可能變短：不超過下一個小標，才會停在同一節
    const next = list.slice(target.i + 1).find(item => item.getClientRects().length);
    if (next) offset = Math.min(offset, next.getBoundingClientRect().top - top - readingLine() - 1);
    window.scrollTo({ top: window.scrollY + top + offset, behavior: 'instant' });
    target.reached = !empty;
  }
  aligned = { y: window.scrollY, height: document.documentElement.scrollHeight };
}

// 對準期間不要用 overflow-anchor 關掉瀏覽器的補位：放手時才打開，那一刻插入的模型就沒有人補
function aim(place) {
  target = place;
  align();
}

/** 把目前位置寫進這筆瀏覽紀錄；還沒走到原處以前不覆寫 */
export function savePlace() {
  if (window.location.hash !== shownHash || (target && !target.reached) || document.querySelector('dialog[open]')) return; // 模型放大時不在頁面裡，量不到位置
  try { history.replaceState({ ...history.state, place: currentPlace() }, ''); } catch { /* Safari 限制 10 秒內 100 次，少記一次無妨 */ }
}

let watcher = null;
/** 停止捲動時告訴章節頁讀到哪個小標（h2／h3 的 id；頁首是空字串），首頁的「繼續閱讀」用它回到原處 */
export function watchHeading(fn) { watcher = fn; }

function currentHeading() {
  if (window.scrollY < 1) return '';
  const line = readingLine();
  const passed = [...document.querySelectorAll('.route-panel:not([hidden]) .article-body :is(h2, h3)[id]')]
    .filter(el => el.getClientRects().length && el.getBoundingClientRect().top <= line);
  return passed[passed.length - 1]?.id || '';
}

/** 開始換頁：新內容出來以前不記位置 */
export function leavePage() {
  shownHash = null;
  target = null;
  reading = null;
}

/** 內容換好了：這筆紀錄有位置就回到原處，沒有就由頁首開始；keepOwn 表示這一頁自己決定位置（術語、情境節點） */
export function enterPage(keepOwn = false) {
  shownHash = window.location.hash;
  const place = history.state?.place;
  if (!place && keepOwn) return;
  window.scrollTo({ top: 0, behavior: 'instant' });
  if (place?.i >= 0) aim({ ...place });
}

/** 跳到頁內的小標 */
export function jumpTo(el) {
  reading = null; // 跳轉前讀到的位置作廢：視窗關閉、捲軸回來時內文寬度會變，不能再對準它
  el.scrollIntoView({ behavior: 'instant', block: 'start' });
  aim({ el, offset: -el.getBoundingClientRect().top });
}

/**
 * 互動模型插入前呼叫。模型在眼前段落的上方時，頁面長多少就跟著捲多少。
 * 瀏覽器內建捲動錨定時交給它；Safari 27 以前沒有，由這裡補。
 * 模型的高度分幾次到位，間隔隨機器忙碌而變，所以不設時限；只有已經讀過模型的人才補，正在看或操作模型時不動畫面。
 * 傳回 insert(render)：插入模型要經過它。
 */
export function holdPlace(container) {
  const next = container.nextElementSibling;
  if (!next) return render => render();
  const home = container.parentElement;
  const at = () => next.getBoundingClientRect().top + window.scrollY;
  let before = at();
  // 模型一插入就先對準，不等畫面更新：滾輪可能搶在更新前讓上面放手，這時瀏覽器和這裡都不會再補。
  // 停著不動、模型的位置又藏在頁首後面時，瀏覽器會對準看不到的內容，眼前這一段就被推走，也由這裡對準
  new MutationObserver((records, observer) => {
    observer.disconnect();
    if (target) align();
    else if (reading?.y === window.scrollY && container.compareDocumentPosition(reading.el) === Node.DOCUMENT_POSITION_FOLLOWING) aim(reading);
    else return;
    before = at();
  }).observe(container, { childList: true });
  // 剛捲動、捲動事件還沒送出時，Safari 27 還沒選好要對準的段落，這時插入的高度不會補；少補多少，這裡補多少
  const insert = render => {
    const top = next.getBoundingClientRect().top;
    const missed = window.scrollY !== seenY && !target && top < readingLine();
    render();
    if (!missed) return;
    window.scrollBy({ top: next.getBoundingClientRect().top - top, behavior: 'instant' });
    before = at();
  };
  if (CSS.supports('overflow-anchor', 'auto')) return insert;
  // 版面算完、畫出來以前執行，看不到跳動
  new ResizeObserver((entries, observer) => {
    if (!home.getClientRects().length) return observer.disconnect(); // 已經換頁
    if (container.parentElement !== home) return; // 模型搬進全螢幕視窗，關閉後會放回來
    const shift = at() - before;
    const passed = before - window.scrollY < readingLine();
    before += shift;
    if (shift && passed && !target) window.scrollBy({ top: shift, behavior: 'instant' });
  }).observe(home);
  return insert;
}

history.scrollRestoration = 'manual';
window.addEventListener('scroll', () => {
  const jitter = Math.abs(window.scrollY - seenY) < 2;
  seenY = window.scrollY;
  if (target && !turning && Math.abs(window.scrollY - aligned.y) > 24) {
    // 頁面高度變了，是瀏覽器替插入的內容補的捲動；高度沒變才是使用者捲的
    if (document.documentElement.scrollHeight === aligned.height) target = null;
    else align();
  }
  if (jitter && saveTimer) return; // Safari 停著時偶爾來回抖 1px，一直重新計時就永遠記不到眼前那一段
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    saveTimer = 0;
    if (canvas.clientWidth !== width) return; // 已經轉向，但還沒輪到 keepOnWidth：照新版面挑會挑到別段，留著轉向前記的
    savePlace();
    if (window.location.hash === shownHash && (!target || target.reached)) watcher?.(currentHeading());
    if (!target || (target.reached && target !== reading)) reading = currentBlock();
  }, 200);
}, { passive: true });
// 使用者一有動作就放手：轉向後點模型的分頁，內容高度改變時不能再把畫面拉去對準別的段落。
// 在放大的模型視窗裡操作不算，關掉後還要回到原來那一段
for (const type of ['pointerdown', 'keydown', 'wheel']) {
  window.addEventListener(type, () => { if (target?.reached && !document.querySelector('dialog[open]')) target = null; }, { capture: true, passive: true });
}
document.addEventListener('click', savePlace, true);
window.addEventListener('beforeunload', savePlace); // 捲動一停就重新整理，還沒等到上面的 200 毫秒
window.addEventListener('popstate', () => { if (window.location.hash === shownHash && history.state) enterPage(); }); // 一次退兩筆回到同一頁，網址沒變就不會換頁
window.addEventListener('beforeprint', () => { if (reading) target = target || reading; }); // 列印時會展開收合的表格
window.addEventListener('afterprint', align); // 列印版面裡瀏覽器也會補捲動，印完馬上對準，才不會被當成使用者捲動

// 手機轉向、改變視窗寬度、展開左側章節欄時，內文重新斷行，長度差好幾千 px：讓眼前那一段的開頭留在原處。
// 只看內文欄的寬度，鍵盤、網址列與雙指縮放不算
const canvas = document.getElementById('mainContentArea');
let width = canvas.clientWidth;
function keepOnWidth() {
  if (canvas.clientWidth === width) return;
  width = canvas.clientWidth;
  if (!target && !reading) return;
  if (!target || target.reached) target = reading || target;
  // 瀏覽器在寬度改變的當下已排好一次自己的補位，等它做完再對準；這兩格裡的捲動不是使用者捲的
  cancelAnimationFrame(turning);
  turning = requestAnimationFrame(() => {
    turning = requestAnimationFrame(() => {
      turning = 0;
      align();
    });
  });
}
window.addEventListener('resize', keepOnWidth);
new ResizeObserver(() => { keepOnWidth(); align(); }).observe(canvas);
