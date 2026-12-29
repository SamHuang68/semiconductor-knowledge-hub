/**
 * test-static-pages.mjs
 * 搜尋引擎靜態頁門禁：把 static-pages.mjs 產生到暫存目錄（不碰 _site），檢查頁數、單一 H1、標題不重複、
 * canonical 為不含「#」的絕對網址、hreflang 成對、禁用廠商名稱、相對連結與圖片可解析、sitemap 與 robots.txt。
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CHAPTER_CATALOG, loadAllChapters } from '../data/chapters-data.js';
import { replaceFigureComments } from '../chapter-figures.js';
import { figurePrefix } from '../chapter-links.js';
import { loadSectionDiagrams } from '../section-diagrams.js';
import { SOURCED_CHARTS } from '../sourced-charts.js';
import { writeStaticPages, SITE_ORIGIN } from './static-pages.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const OUT = mkdtempSync(path.join(os.tmpdir(), 'hub-static-'));
// 禁用的廠商名稱以 base64 存放，讓本儲存庫原始碼本身不出現這些字
const BANNED = ['ZW1lbW9yeQ==', 'c3lub3BzeXM='].map(b => Buffer.from(b, 'base64').toString());

try {
  const written = await writeStaticPages(OUT);
  const htmlFiles = written.filter(f => f.endsWith('.html'));
  const partIds = [...new Set(CHAPTER_CATALOG.map(c => c.partId))];
  assert.equal(CHAPTER_CATALOG.length, 28, '應有 ch00–ch24 與三篇附錄');
  const expected = [];
  for (const lang of ['zh', 'en']) {
    for (const slug of [...CHAPTER_CATALOG.map(c => c.id), ...partIds, 'glossary']) expected.push(`${lang}/${slug}/index.html`);
    expected.push(`${lang}/index.html`);
  }
  assert.deepEqual([...htmlFiles].sort(), expected.sort(), '靜態頁清單須為 28 章×2 語言＋各部總覽＋術語總表＋語言目錄');

  // 站台內可解析的檔案：本次產生的頁面＋儲存庫追蹤檔（build-site.mjs 另以實際 _site 再檢查一次）
  const tracked = new Set(execFileSync('git', ['-c', 'core.quotepath=false', 'ls-files', '-z'], { cwd: ROOT, encoding: 'utf8' }).split('\0').filter(Boolean));
  const generated = new Set(written);
  const exists = rel => generated.has(rel) || tracked.has(rel);

  const titles = new Map();
  let links = 0;
  for (const file of htmlFiles) {
    const html = readFileSync(path.join(OUT, file), 'utf8');
    const [lang, slug] = file.split('/');
    const pageUrl = `${SITE_ORIGIN}${file.replace(/index\.html$/, '')}`;
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, `${file} 須恰有一個 <h1>`);
    assert.match(html, new RegExp(`<html lang="${lang === 'zh' ? 'zh-Hant' : 'en'}">`), `${file} 的 <html lang> 不符`);
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
    assert.ok(title, `${file} 缺 <title>`);
    assert.ok(!titles.has(title), `${file} 標題與 ${titles.get(title)} 重複：${title}`);
    titles.set(title, file);
    const desc = (html.match(/<meta name="description" content="([^"]+)">/)?.[1] || '').replace(/&(?:quot|amp|lt|gt|#39);/g, '·'); // 一個字元編碼算一個字
    assert.ok(!/[←→]/.test(desc), `${file} 的描述抓到前後章導覽：${desc}`);
    assert.ok(html.includes('href="../../#labs"') || html.includes('href="../#labs"'), `${file} 頁尾缺互動實驗室入口`);
    assert.ok([...desc].length >= 20 && [...desc].length <= 160, `${file} 描述長度不合理（${[...desc].length}）`);
    const canonicals = [...html.matchAll(/<link rel="canonical" href="([^"]+)">/g)].map(m => m[1]);
    assert.deepEqual(canonicals, [pageUrl], `${file} canonical 須為自身絕對網址`);
    assert.ok(!canonicals[0].includes('#'), `${file} canonical 不可含 #`);
    const other = slug === 'index.html' ? '' : `${slug}/`;
    for (const [hl, l] of [['zh-Hant', 'zh'], ['en', 'en'], ['x-default', 'zh']]) {
      assert.ok(html.includes(`<link rel="alternate" hreflang="${hl}" href="${SITE_ORIGIN}${l}/${other}">`), `${file} 缺 hreflang ${hl}`);
    }
    assert.match(html, /<meta property="og:url" content="[^"#]+">/, `${file} 缺 og:url`);
    const ld = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    assert.ok(ld['@graph'].some(n => n['@type'] === 'BreadcrumbList'), `${file} JSON-LD 缺 BreadcrumbList`);
    if (CHAPTER_CATALOG.some(c => c.id === slug)) {
      assert.ok(ld['@graph'].some(n => n['@type'] === 'LearningResource'), `${file} JSON-LD 缺 LearningResource`);
      assert.ok(html.includes(`href="../../#${slug}"`), `${file} 缺互動版入口`);
    }
    for (const word of BANNED) assert.ok(!html.toLowerCase().includes(word), `${file} 含禁用廠商名稱`);
    assert.ok(!/aria-hidden="true">#</.test(html), `${file} 錨點不可 aria-hidden`);
    assert.ok(!/<!--/.test(html), `${file} 不應保留 HTML 註解（內含上游路徑）`);

    // 版面：body.static-page 並連結含其防溢出規則的 design-system.css、不用行內樣式；不可留下只有 JS 才會填入的掛載點或空容器
    assert.ok(html.includes('<body class="static-page">'), `${file} 缺 body.static-page`);
    assert.ok(html.includes(`<link rel="stylesheet" href="${slug === 'index.html' ? '../' : '../../'}design-system.css">`), `${file} 未連結 design-system.css（靜態頁版面規則所在）`);
    assert.ok(!/<main\b[^>]*\bstyle=/.test(html), `${file} <main> 不應有行內樣式`);
    assert.ok(!/mermaid-diagram|data-mermaid|\b(?:class|id)="[^"]*-mount\b|data-(?:chart|eng|figure|sourced)/.test(html), `${file} 含互動版專用的圖表掛載點`);
    const empty = html.match(/<(div|figure|section)\b[^>]*>\s*<\/\1>/);
    assert.ok(!empty, `${file} 含空容器：${empty?.[0]}`);
    assert.ok(!/<pre\b|sequenceDiagram/.test(html), `${file} 不可留下圖的原始碼`);
    assert.match(html, new RegExp(`<meta property="og:type" content="${slug === 'index.html' ? 'website' : 'article'}">`), `${file} og:type 不符`);

    // 相對連結與圖片：去掉 query／fragment 後須能在站台找到（目錄補 index.html）
    const localIds = new Set([...html.matchAll(/\bid="([^"]*)"/g)].map(m => m[1]));
    for (const m of html.matchAll(/\b(?:href|src)="([^"]*)"/g)) {
      const ref = m[1];
      if (/^(https?:|mailto:|data:|\/\/)/i.test(ref)) continue;
      links++;
      if (ref.startsWith('#')) {
        assert.ok(localIds.has(decodeURIComponent(ref.slice(1))) || localIds.has(ref.slice(1)), `${file} 段內錨點不存在：${ref}`);
        continue;
      }
      const clean = ref.split(/[?#]/)[0];
      let target = path.posix.normalize(path.posix.join(path.posix.dirname(file), clean));
      if (clean.endsWith('/') || clean === '') target = path.posix.join(target, 'index.html');
      assert.ok(!target.startsWith('..'), `${file} 連結超出站台根目錄：${ref}`);
      assert.ok(exists(target), `${file} 相對連結不存在：${ref} → ${target}`);
    }
  }

  // 章節頁的圖須與互動版同樣齊全；正文與表格不收合，也不留下沒有程式可用的按鈕
  let figures = 0;
  for (const chapter of await loadAllChapters()) {
    const { id } = chapter;
    const { specs } = await loadSectionDiagrams(id);
    const charts = SOURCED_CHARTS.filter(c => c.chapterId === id).length;
    for (const lang of ['zh', 'en']) {
      const file = `${lang}/${id}/index.html`;
      const html = readFileSync(path.join(OUT, file), 'utf8');
      const count = (cls, text = html) => text.split(`<figure class="${cls}`).length - 1;
      const inText = count('chapter-figure', replaceFigureComments(lang === 'en' ? chapter.contentHtmlEn : chapter.contentHtml, id)); // 正文裡標了「圖：」的位置
      assert.equal(count('chapter-figure'), specs.length + inText, `${file} 的示意圖張數與互動版不符`);
      assert.equal(count('sourced-chart'), charts, `${file} 的公開數據圖張數與互動版不符`);
      assert.ok(!/section-fold|table-fold/.test(html), `${file} 的正文或表格不可收合`);
      assert.ok(!/figure-open/.test(html), `${file} 不可有「看整張」按鈕（沒有程式會回應）`);
      assert.ok(html.includes(`--ds-fig-prefix: '${figurePrefix(id, lang === 'en')}'`), `${file} 缺圖號`);
      figures += specs.length + inText + charts;
    }
  }
  assert.ok(figures > 0, '章節頁應有圖');

  // 靜態頁沒有腳本，按鈕按了不會有反應（4.1.0 的朗讀鈕曾整批留在術語頁）
  for (const file of htmlFiles) {
    assert.ok(!/<button\b/.test(readFileSync(path.join(OUT, file), 'utf8')), `${file} 有按了沒反應的按鈕`);
  }

  // sitemap：XML 標籤成對、列出首頁與全部靜態頁，每個網址都有中英 hreflang
  const sitemap = readFileSync(path.join(OUT, 'sitemap.xml'), 'utf8');
  assert.match(sitemap, /^<\?xml version="1\.0" encoding="UTF-8"\?>\n<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9" xmlns:xhtml="http:\/\/www\.w3\.org\/1999\/xhtml">/);
  const stack = [];
  for (const m of sitemap.replace(/^<\?xml[^>]*\?>/, '').matchAll(/<(\/?)([a-zA-Z:]+)[^>]*?(\/?)>/g)) {
    if (m[3]) continue;
    if (m[1]) assert.equal(stack.pop(), m[2], `sitemap.xml 標籤不成對：</${m[2]}>`);
    else stack.push(m[2]);
  }
  assert.equal(stack.length, 0, 'sitemap.xml 有未關閉的標籤');
  assert.ok(!/&(?!amp;|lt;|gt;|quot;|apos;)/.test(sitemap), 'sitemap.xml 有未跳脫的 &');
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  const pageUrls = htmlFiles.map(f => `${SITE_ORIGIN}${f.replace(/index\.html$/, '')}`);
  assert.deepEqual([...locs].sort(), [SITE_ORIGIN, ...pageUrls].sort(), 'sitemap 須列出首頁與每個靜態頁');
  assert.equal((sitemap.match(/<xhtml:link /g) || []).length, pageUrls.length * 3, '每個靜態頁須有 zh-Hant、en、x-default 三個 alternate');

  // 靜態頁樣式須把 body 改回區塊流並讓寬內容在容器內捲動（styles.css 的 flex body 會讓置中的 <main> 被表格撐寬）
  const dsCss = readFileSync(path.join(ROOT, 'design-system.css'), 'utf8');
  for (const rule of [/body\.static-page \{ display: block; \}/, /\.static-page \.table-container,\s*\.static-page pre \{[^}]*overflow-x: auto/, /\.static-page img,[^{]*\{[^}]*max-width: 100%/, /\.static-page \.route-crumb > \* \{[^}]*overflow-wrap: anywhere/]) {
    assert.match(dsCss, rule, `design-system.css 缺靜態頁防溢出規則：${rule}`);
  }

  const robots = readFileSync(path.join(OUT, 'robots.txt'), 'utf8');
  assert.match(robots, /^User-agent: \*\nAllow: \//m);
  assert.ok(robots.includes(`Sitemap: ${SITE_ORIGIN}sitemap.xml`), 'robots.txt 須指向 sitemap');

  // 互動版 canonical 改指向對應靜態頁（不再是 # 網址）
  const app = readFileSync(path.join(ROOT, 'app.js'), 'utf8');
  assert.match(app, /path = `\$\{langDir\}\/\$\{id\}\/`;/, '互動版章節 canonical 須指向靜態頁');

  console.log(`[PASS] 靜態頁 ${htmlFiles.length} 頁（28 章×2＋${partIds.length} 部×2＋術語×2＋目錄×2）、sitemap ${locs.length} 個網址、${links} 個相對連結皆可解析；章節頁共 ${figures} 張圖`);
} finally {
  rmSync(OUT, { recursive: true, force: true });
}
