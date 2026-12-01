// 行動版頁首與可捲動分頁列（2.36.11）：640px 以下頁首單列、次要控制項收進可及的「更多」面板、
// 音效按鈕在窄螢幕不再是空白膠囊、橫向捲動分頁列有邊緣淡出提示。靜態檢查加上 bindScrollFade 的行為測試。
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bindScrollFade, revealActiveTab } from '../route-chrome.js';

const read = file => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const html = read('index.html');
const app = read('app.js');
const styles = read('styles.css');
const engCss = read('engineering-objects.css');
const engControls = read('engineering-object-controls.js');

// 1. 640px 以下頁首單列且高度固定（≤ 64px），寬版維持原排版
const compact = styles.match(/@media \(max-width: 640px\) \{([\s\S]*?)\n\}/);
assert.ok(compact, 'styles.css 缺少 640px 以下的頁首規則');
const block = compact[1];
const height = Number((block.match(/--header-height:\s*(\d+)px/) || [])[1]);
assert.ok(height > 0 && height <= 64, `640px 以下頁首高度應 ≤ 64px，實際 ${height}`);
assert.match(block, /\.app-header \{[^}]*height: var\(--header-height\);[^}]*flex-wrap: nowrap;/, '640px 以下頁首須固定高度且不換行');
assert.match(block, /\.header-more-panel \{ display: none; \}/, '640px 以下面板預設收合');
assert.match(block, /\.app-header\.is-more-open \.header-more-panel \{[^}]*position: absolute;/, '展開的面板須疊在內容上，不推動版面');
assert.match(block, /\.brand-text \.brand-title \{ display: none; \}/, '640px 以下改顯示短站名');
assert.match(block, /\.brand-text \.brand-title-short \{[^}]*display: block;/, '640px 以下須顯示短站名');
assert.doesNotMatch(block, /text-overflow: ellipsis/, '短站名不可截成省略號片段');
assert.match(styles, /\n\.header-more-panel \{\n  display: contents;\n\}/, '寬版面板須為 display: contents，排版與原本相同');
assert.match(styles, /\n\.header-actions \.header-more-btn \{\n  display: none;\n\}/, '寬版不顯示「更多」按鈕');
assert.match(styles, /\n\.header-more-panel \.header-more-ext,\n[^{]*\{\n  display: none;\n\}/, '寬版不顯示面板內的外部連結副本');
// 面板內文字標籤須壓過 860px 以下藏文字的規則：特異性至少相同，且寫在其後
const hideLabels = '.header-actions .tool-btn span:not(.kbd-badge):not(.sound-icon) {';
const showLabels = '.header-actions .header-more-panel .tool-btn span:not(.kbd-badge) { display: inline; }';
assert.ok(block.includes(showLabels), '面板內的全景圖、字典與外部連結須恢復文字標籤，且選擇器帶 .header-actions 以壓過藏文字規則');
assert.ok(styles.indexOf(hideLabels) > 0 && styles.indexOf(showLabels) > styles.indexOf(hideLabels), '恢復文字標籤的規則須寫在藏文字規則之後');
assert.match(block, /\.header-more-panel \.header-more-ext \{ display: inline-flex; \}/, '640px 以下面板內須顯示外部連結');
// 面板底色須為不透明：亮色、黃光用 --bg-surface，深色用 --chrome-bg，三者都須是 6 位實色
assert.match(block, /\.app-header\.is-more-open \.header-more-panel \{[^}]*background: var\(--chrome-bg, var\(--bg-surface\)\);/, '面板底色須用 --chrome-bg／--bg-surface，不可沿用半透明頁首底色');
const designCss = read('design-system.css');
const opaque = /^#[0-9a-f]{6}$/i;
const rootSurface = styles.match(/:root \{[\s\S]*?--bg-surface: ([^;]+);/)?.[1];
const amberSurface = styles.match(/\[data-theme="litho-amber"\] \{[\s\S]*?--bg-surface: ([^;]+);/)?.[1];
const darkChrome = designCss.match(/html\[data-color-scheme="dark"\] \{[\s\S]*?--chrome-bg: ([^;]+);/)?.[1];
for (const [theme, value] of [['亮色', rootSurface], ['黃光', amberSurface], ['深色', darkChrome]]) {
  assert.match(value || '', opaque, `${theme}主題的面板底色須為不透明實色，實際 ${value}`);
}

// 2. 「更多」按鈕與面板：aria-expanded／aria-controls、雙語名稱；所有控制項都還在
const moreBtn = html.match(/<button[^>]*id="headerMoreBtn"[^>]*>/)?.[0] || '';
assert.match(moreBtn, /aria-expanded="false"/, '「更多」按鈕須有 aria-expanded');
assert.match(moreBtn, /aria-controls="headerMorePanel"/, '「更多」按鈕須以 aria-controls 指向面板');
assert.match(moreBtn, /data-i18n-aria="header_more_aria"/, '「更多」按鈕的名稱須隨語言切換');
const panelStart = html.indexOf('id="headerMorePanel"');
const searchAt = html.indexOf('id="openSearchBtn"');
assert.ok(panelStart > 0 && searchAt > panelStart, '面板須在檢索按鈕之前');
const panel = html.slice(panelStart, searchAt);
for (const control of ['class="lang-switch-cluster"', 'class="theme-switch-cluster"', 'id="soundToggleBtn"', 'data-route-link="home" data-i18n="nav_home"', 'data-route-link="explore"', 'id="openAtlasBtn"', 'id="openJargonBtn"']) {
  assert.ok(panel.includes(control), `面板缺少控制項 ${control}`);
}
const header = html.slice(html.indexOf('<header class="app-header">'), html.indexOf('</header>'));
for (const id of ['mobileToggleBtn', 'openSearchBtn', 'openShortcutsBtn']) assert.ok(header.includes(`id="${id}"`), `頁首缺少 #${id}`);
assert.equal((header.match(/class="tool-btn ext-hub-btn"/g) || []).length, 2, '頁首須保留兩個外部入口');
// 外部入口在 860px 以下隱藏，面板內須有同網址、同標籤、同 target／rel 的連結，手機才能進入
const panelLinks = [...panel.matchAll(/<a href="([^"]+)" class="tool-btn header-more-ext"[^>]*>\s*<span>([^<]+)<\/span>/g)];
for (const ext of header.matchAll(/<a href="([^"]+)" class="tool-btn ext-hub-btn"([^>]*)>\s*<span>([^<]+)<\/span>/g)) {
  const [, href, attrs, label] = ext;
  const copy = panelLinks.find(m => m[1] === href);
  assert.ok(copy, `面板缺少外部連結 ${href}`);
  assert.equal(copy[2], label, `面板內 ${href} 的標籤須與頁首相同`);
  assert.match(attrs, /target="_blank" rel="noopener"/);
  assert.match(copy[0], /target="_blank" rel="noopener"/, `面板內 ${href} 須保留 target 與 rel`);
}
assert.equal(panelLinks.length, 2, '面板須有兩個外部連結');
assert.ok(header.indexOf('id="mobileToggleBtn"') < panelStart, '選單按鈕須留在面板外');
for (const key of ['brand_short', 'header_more_aria']) {
  assert.equal((app.match(new RegExp(`\\n\\s+${key}: '`, 'g')) || []).length, 2, `I18N 的 zh 與 en 都須有 ${key}`);
}
assert.match(app, /headerMoreBtn\.setAttribute\('aria-expanded', next \? 'true' : 'false'\)/, '開合時須同步 aria-expanded');
assert.match(app, /if \(next\) headerMorePanel\.querySelector\('button, a\[href\]'\)\?\.focus\(\);/, '開啟時焦點須移入面板');
assert.match(app, /if \(headerEl\?\.classList\.contains\('is-more-open'\)\) \{\s*setHeaderMore\(false, true\);/, 'Esc 須關閉面板並把焦點還給按鈕');
assert.match(app, /if \(to && !headerMorePanel\.contains\(to\) && !headerMoreBtn\.contains\(to\)\) setHeaderMore\(false\);/, '焦點移到面板與按鈕以外時須關閉面板');
assert.match(app, /headerMorePanel\?\.addEventListener\('focusout', closeHeaderMoreOnFocusLeave\);/, '面板須監聽 focusout');
assert.match(app, /headerMoreBtn\?\.addEventListener\('focusout', closeHeaderMoreOnFocusLeave\);/, '「更多」按鈕須監聽 focusout');

// 3. 音效按鈕：圖示不被窄螢幕規則藏掉，且中英文都有無障礙名稱
assert.match(html, /<span id="soundIcon" class="sound-icon" aria-hidden="true">/, '音效圖示須標記 class 並對輔助技術隱藏（名稱由 aria-label 提供）');
assert.match(styles, /\.header-actions \.tool-btn span:not\(\.kbd-badge\):not\(\.sound-icon\) \{\n\s+display: none;/, '窄螢幕藏文字標籤的規則不可藏掉音效圖示');
for (const key of ['sound_on_aria', 'sound_off_aria']) {
  assert.equal((app.match(new RegExp(`\\n\\s+${key}: '`, 'g')) || []).length, 2, `I18N 的 zh 與 en 都須有 ${key}`);
}
assert.match(app, /soundToggleBtn\.setAttribute\('aria-label', enabled \? t\.sound_on_aria : t\.sound_off_aria\)/, '音效按鈕須依語言設定 aria-label');
assert.match(app, /function applyLanguageUI\(\) \{[\s\S]*?syncSoundButton\(\);/, '語言切換時須同步音效按鈕名稱');

// 4. 可橫向捲動分頁列：遮罩樣式、捲動吸附、綁定位置
for (const selector of ['[data-fade-start] {', '[data-fade-end] {', '[data-fade-start][data-fade-end] {']) {
  assert.ok(styles.includes(selector), `styles.css 缺少 ${selector}`);
}
assert.match(engCss, /\.eng-obj-view-toggle \{[^}]*overflow-x: auto;[^}]*scroll-snap-type: x proximity;/, '工程物件視圖切換列須可橫向捲動並吸附');
assert.match(styles, /\.jargon-tabs \{[^}]*scroll-snap-type: x proximity;/, '行話字典分頁列須吸附');
assert.match(engControls, /bindScrollFade\(viewToggleRow\)/, '工程物件視圖切換列須綁定邊緣淡出');
assert.match(engControls, /revealActiveTab\(viewToggleRow, btn\)/, '切換視圖時須把目前分頁捲入可視範圍');
assert.match(engControls, /state\.stopScrollFade\?\.\(\);\n\s+disposeDiagramReading\(state\);/, '卸載工程物件時須停止監聽');
assert.match(app, /bindScrollFade\(document\.querySelector\('\.jargon-tabs'\)\)/, '行話字典分頁列須綁定邊緣淡出');

// 5. bindScrollFade 行為：只有該方向還有內容時才標記
function fakeRow({ scrollWidth, clientWidth, scrollLeft = 0 }) {
  const attrs = new Set();
  const listeners = {};
  return {
    scrollWidth, clientWidth, scrollLeft,
    toggleAttribute(name, on) { if (on) attrs.add(name); else attrs.delete(name); },
    hasAttribute: name => attrs.has(name),
    addEventListener(type, fn) { listeners[type] = fn; },
    removeEventListener(type) { delete listeners[type]; },
    fire(type) { listeners[type]?.(); },
    listeners
  };
}
const fits = fakeRow({ scrollWidth: 300, clientWidth: 300 });
bindScrollFade(fits);
assert.ok(!fits.hasAttribute('data-fade-start') && !fits.hasAttribute('data-fade-end'), '放得下時不顯示遮罩');
const row = fakeRow({ scrollWidth: 400, clientWidth: 240 });
const stop = bindScrollFade(row);
assert.ok(!row.hasAttribute('data-fade-start') && row.hasAttribute('data-fade-end'), '在最左側時只有右側遮罩');
row.scrollLeft = 80; row.fire('scroll');
assert.ok(row.hasAttribute('data-fade-start') && row.hasAttribute('data-fade-end'), '捲到中間時兩側都有遮罩');
row.scrollLeft = 160; row.fire('scroll');
assert.ok(row.hasAttribute('data-fade-start') && !row.hasAttribute('data-fade-end'), '捲到最右側時只有左側遮罩');
row.toggleAttribute('data-fade-start', false); stop.update();
assert.ok(row.hasAttribute('data-fade-start'), 'update() 可在外部改動 DOM 後重新標記');
stop();
assert.equal(row.listeners.scroll, undefined, '停止後不再監聽捲動');
assert.equal(typeof bindScrollFade(null), 'function', '沒有分頁列時回傳空操作');
assert.doesNotThrow(() => revealActiveTab(null, null), '沒有分頁列時不丟錯');

console.log('行動版頁首與分頁列檢查通過：640px 以下單列頁首、可及的「更多」面板、音效按鈕雙語名稱、分頁列邊緣淡出。');
