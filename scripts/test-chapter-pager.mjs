import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chapterNavTarget, chapterPagerHtml } from '../route-chrome.js';

const pager = chapterPagerHtml({
  isEn: false,
  prev: { id: 'ch03', title: '從沙子到晶圓' },
  next: { id: 'ch05', title: '薄膜 "如何" 鋪上 <材料>' },
  compact: false
});

for (const id of ['ch03', 'ch05']) {
  assert.match(pager, new RegExp(`href="#${id}" data-nav-target="${id}"`), `${id} 的上一章／下一章必須同時有 href 與 data-nav-target`);
}
assert.doesNotMatch(pager, /#null|data-nav-target="null"|data-nav-target=""/, '分頁卡不得導向 #null');
assert.match(pager, /薄膜 &quot;如何&quot; 鋪上 &lt;材料&gt;/, '標題裡的引號與角括號必須跳脫，且不能吃掉目標屬性');

const top = chapterPagerHtml({
  isEn: true,
  prev: null,
  next: { id: 'ch01', title: 'How a Fab Works' },
  compact: true
});
assert.match(top, /href="#ch01" data-nav-target="ch01"/);
assert.doesNotMatch(top, /Previous chapter/, '沒有上一章時不應畫出空卡');

assert.equal(chapterNavTarget('#ch05', 'ch05'), 'ch05');
assert.equal(chapterNavTarget('#ch05', null), 'ch05', '只有 href 時也必須走到章節，而不是 #null');
assert.equal(chapterNavTarget('#ch05', ''), 'ch05');
assert.equal(chapterNavTarget('#ch05', 'null'), 'ch05', '字面 null 不得當成章節 id');
assert.equal(chapterNavTarget('', null), '', '沒有目標時不得寫入 hash');

console.log('[PASS] 上一章／下一章卡片的 href 與 data-nav-target 對到章節，不會導向 #null');

// 章節版面位移（CLS）防回歸：首輪輸出就要有閱讀進度文字，正文插入到閱讀工具列／目錄就位之間不可有 await，
// 目錄在就位前不顯示，避免先畫一版再被推開。
const appSource = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
assert.match(appSource, /id="readingMeter">\$\{escapeHtml\(readingProgressText\(/, '閱讀進度文字必須在章節首輪 HTML 內輸出，不可留空等 await 後才填');
const renderStart = appSource.indexOf('routeDynamicEl.innerHTML = `');
const layoutCall = appSource.indexOf('applyChapterSampleLayout(routeDynamicEl)', renderStart);
assert.ok(renderStart > 0 && layoutCall > renderStart, '找不到章節渲染與閱讀工具列排版');
assert.doesNotMatch(appSource.slice(renderStart, layoutCall), /\bawait\b/, '章節正文插入後到閱讀工具列／目錄就位前不可 await，否則會先畫出未排版的一版');
const designCss = readFileSync(new URL('../design-system.css', import.meta.url), 'utf8');
assert.match(designCss, /html\.boot-dynamic \.app-toc,\s*body\.is-chapter:not\(\.is-chapter-sample\) \.app-toc \{\s*display: none;/, '章節目錄就位前必須隱藏');
console.log('[PASS] 章節首輪輸出含閱讀進度文字，閱讀工具列與目錄同批就位');
