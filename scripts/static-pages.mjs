/**
 * static-pages.mjs
 * 建置時產生可被搜尋引擎索引的靜態頁（zh／en 各一份）：28 章與附錄、各部總覽、術語總表、語言目錄，
 * 以及 sitemap.xml 與 robots.txt。內容全部取自既有資料（data/chapters、PART_LEADS、glossary-page.js），
 * 不另建資料來源；互動功能仍在單頁應用（index.html#chNN）。設計說明見 docs/seo-static-pages-design.md。
 *
 * 用法：import { writeStaticPages } from './static-pages.mjs'; writeStaticPages(outDir) → 產生檔案的相對路徑清單
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { CHAPTER_CATALOG, loadAllChapters } from '../data/chapters-data.js';
import { LANG_STORAGE_KEY } from '../extended-exploration.js';
import { normalizeChapterHref, headingAnchorLabel, figurePrefix } from '../chapter-links.js';
import { replaceFigureComments } from '../chapter-figures.js';
import { insertSourcedCharts } from '../sourced-charts.js';
import { insertSectionDiagrams, loadSectionDiagrams } from '../section-diagrams.js';
import { cardify } from '../content-cards.js';
import { renderGlossaryPage } from '../glossary-page.js';
import { renderInlineMath, inlineMathToText } from '../inline-math.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
export const SITE_ORIGIN = 'https://samhuang68.github.io/semiconductor-knowledge-hub/';
const HERO_IMAGE = `${SITE_ORIGIN}assets/photos/og-amis-cleanroom-1200x630.jpg`;
const SITE_NAME = { zh: '半導體製造知識中心', en: 'Semiconductor Knowledge Hub' };
export const LANGS = ['zh', 'en'];
const HTML_LANG = { zh: 'zh-Hant', en: 'en' };
const OG_LOCALE = { zh: 'zh_TW', en: 'en_US' };

// 各部導言只在 app.js 定義一次；這裡讀同一份，避免兩處文字分歧。
function readPartLeads() {
  const source = readFileSync(path.join(ROOT, 'app.js'), 'utf8');
  const match = source.match(/const PART_LEADS = (\{[\s\S]*?\n {2}\});/);
  if (!match) throw new Error('app.js 找不到 PART_LEADS');
  return Function(`"use strict"; return (${match[1]});`)();
}

const T = {
  zh: {
    home: '首頁', contents: '目錄', glossary: '術語總表', explore: '情境探索', breadcrumb: '路徑', prev: '上一章', next: '下一章',
    interactive: '開啟互動版（含互動模型、測驗、速算器與實驗室）', labs: '互動實驗室', other: 'English', partKicker: '教材分部',
    contentsLead: '半導體製造概論的全部章節與附錄。每一頁都可直接閱讀，章節附示意圖與公開數據圖；互動模型、測驗與學習進度在互動版。',
    attribution: '本專案基於開源教材 <a href="https://github.com/chenwei810/Semiconductor_Manufacturing_Introduction" rel="noopener">chenwei810/Semiconductor_Manufacturing_Introduction</a>（採 <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh-hant" rel="noopener">CC BY-NC-SA 4.0</a> 授權）重製與架構升級。',
    staticNote: '這是靜態閱讀版。'
  },
  en: {
    home: 'Home', contents: 'Contents', glossary: 'Glossary', explore: 'Scenario Map', breadcrumb: 'Breadcrumb', prev: 'Previous chapter', next: 'Next chapter',
    interactive: 'Open the interactive version (interactive models, quizzes, calculators and labs)', labs: 'Labs', other: '繁體中文', partKicker: 'Curriculum part',
    contentsLead: 'Every chapter and appendix of the introduction to semiconductor manufacturing. Each page reads on its own, and chapters include diagrams and published data charts; interactive models, quizzes and progress tracking are in the interactive version.',
    attribution: 'Adapted from the open textbook <a href="https://github.com/chenwei810/Semiconductor_Manufacturing_Introduction" rel="noopener">chenwei810/Semiconductor_Manufacturing_Introduction</a>, licensed under <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" rel="noopener">CC BY-NC-SA 4.0</a>.',
    staticNote: 'This is the static reading version.'
  }
};

const escapeHtml = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const plainText = html => html.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
function clip(text, max = 150) {
  const chars = [...text];
  return chars.length <= max ? text : `${chars.slice(0, max - 1).join('').trim()}…`;
}

// 頁面網址：<lang>/<slug>/；slug 為章節 id、partId、glossary，語言目錄為空字串
const pagePath = (lang, slug) => (slug ? `${lang}/${slug}/` : `${lang}/`);
const absUrl = (lang, slug) => `${SITE_ORIGIN}${pagePath(lang, slug)}`;
// 從 <lang>/<slug>/index.html 回到站台根目錄的相對前綴
const rootPrefix = slug => (slug ? '../../' : '../');

const chapterIds = new Set(CHAPTER_CATALOG.map(c => c.id));

// 正文連結改寫：段內錨點保留；章節路由改指向同語言靜態頁；其餘路由（情境探索等）交給互動版；相對資產補上根前綴。
function rewriteLinks(html, slug, localIds) {
  const root = rootPrefix(slug);
  return html
    .replace(/\b(href|src)="([^"]*)"/g, (all, attr, raw) => {
      const value = attr === 'href' ? normalizeChapterHref(raw) : raw;
      if (/^(https?:|mailto:|data:|\/\/)/i.test(value)) return `${attr}="${value}"`;
      if (value.startsWith('#')) {
        const target = value.slice(1);
        if (localIds.has(target)) return `${attr}="${value}"`;
        const route = target.split('?')[0];
        if (chapterIds.has(route)) return `${attr}="${slug ? '../' : ''}${route}/"`;
        if (route === 'home') return `${attr}="${root}"`;
        if (route === 'glossary') return `${attr}="${slug ? '../' : ''}glossary/"`;
        return `${attr}="${root}${value}"`;
      }
      return `${attr}="${root}${value.replace(/^\.\//, '')}"`;
    });
}

// 標題旁的「#」錨點：舊資料帶 aria-hidden，靜態頁沒有瀏覽器補正，於建置時改為具名連結（與 labelHeadingAnchorLinks 同規則）。
function labelAnchors(html, lang) {
  return html.replace(/(<h([1-6]) id="[^"]*" class="heading-anchor">)([\s\S]*?)<a class="anchor-link" href="(#[^"]*)" aria-hidden="true">#<\/a>(<\/h\2>)/g,
    (all, open, level, text, href, close) => `${open}${text}<a class="anchor-link" href="${href}" aria-label="${escapeHtml(headingAnchorLabel(plainText(text), lang))}">#</a>${close}`);
}

// 圖、公開數據圖與說明卡片用互動版 app.js 的同一串函式、同樣順序，建置時就寫進頁面。
// 靜態頁的正文與表格照舊全部展開，不套用互動版的收合。
// 「看整張」按鈕與 data-figure 標記只有互動版的程式會用，這裡拿掉；data-phone 留給 figure-phone.js 在手機上改成直排
function chapterBody(chapter, lang, { specs, pictorials }) {
  let html = lang === 'en' ? (chapter.contentHtmlEn || chapter.contentHtml) : chapter.contentHtml;
  const open = specs.map(spec => ({ ...spec, foldSection: false, foldTables: false }));
  html = cardify(insertSectionDiagrams(insertSourcedCharts(replaceFigureComments(html, chapter.id), chapter.id, lang), chapter.id, lang, open, pictorials));
  html = html.replace(/<button type="button" class="figure-open"[\s\S]*?<\/button>/g, '').replace(/<figure class="chapter-figure"([^>]*)>/g, (all, attrs) => `<figure class="chapter-figure"${attrs.match(/ data-phone="[^"]*"/)?.[0] || ''}>`);
  html = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<p class="semi-p"><\/p>\n?/g, '');
  html = html.replace(/<h1\b[\s\S]*?<\/h1>\n?/, ''); // 頁面自己的 <h1> 取代正文標題，維持每頁一個 H1
  html = labelAnchors(html, lang);
  const localIds = new Set([...html.matchAll(/\bid="([^"]*)"/g)].map(m => m[1]));
  return renderInlineMath(rewriteLinks(html, chapter.id, localIds));
}

// 描述：第一個小節後第一段夠長、且不以冒號結尾（引出表格或清單的引導句）的段落；
// 全是引導句時（如附錄 C）取第一段並把冒號改成句號，再不行才用標題
function chapterDescription(chapter, lang) {
  const html = lang === 'en' ? (chapter.contentHtmlEn || chapter.contentHtml) : chapter.contentHtml;
  const at = Math.max(0, html.indexOf('<h2'));
  // 章末的前後章導覽（← 上一章 ｜ 下一章 →）不是內容，不能當描述
  const paragraphs = part => [...part.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)].map(m => inlineMathToText(plainText(m[1]))).filter(text => [...text].length >= 30 && !/[←→]/.test(text));
  const long = [...paragraphs(html.slice(at)), ...paragraphs(html.slice(0, at))];
  const text = long.find(t => !/[：:]$/.test(t)) || long[0]?.replace(/：$/, '。').replace(/:$/, '.');
  if (text) return clip(text);
  return lang === 'en' ? chapter.fullTitleEn : chapter.fullTitle;
}

function page({ lang, slug, title, description, h1, crumbs, body, interactiveHash, jsonLdType = 'WebPage', ogType = 'article', extraHead = '' }) {
  const t = T[lang];
  const siteName = SITE_NAME[lang] || SITE_NAME.zh;
  const root = rootPrefix(slug);
  const other = lang === 'zh' ? 'en' : 'zh';
  const canonical = absUrl(lang, slug);
  const crumbHtml = `<nav class="route-crumb" aria-label="${t.breadcrumb}">${crumbs.map((c, i) => (i === crumbs.length - 1
    ? `<span aria-current="page">${escapeHtml(c.name)}</span>`
    : `<a href="${c.href}">${escapeHtml(c.name)}</a>`)).join('')}</nav>`;
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': jsonLdType, name: h1, description, url: canonical, inLanguage: HTML_LANG[lang], image: HERO_IMAGE,
        isAccessibleForFree: true, license: 'https://creativecommons.org/licenses/by-nc-sa/4.0/',
        ...(jsonLdType === 'LearningResource' ? { learningResourceType: 'lesson' } : {}),
        provider: { '@type': 'Organization', name: siteName, url: SITE_ORIGIN }
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: c.abs }))
      }
    ]
  };
  return `<!DOCTYPE html>
<html lang="${HTML_LANG[lang]}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <meta name="robots" content="index,follow">
  <link rel="canonical" href="${canonical}">
  <link rel="alternate" hreflang="zh-Hant" href="${absUrl('zh', slug)}">
  <link rel="alternate" hreflang="en" href="${absUrl('en', slug)}">
  <link rel="alternate" hreflang="x-default" href="${absUrl('zh', slug)}">
  <meta property="og:type" content="${ogType}">
  <meta property="og:site_name" content="${siteName}">
  <meta property="og:locale" content="${OG_LOCALE[lang]}">
  <meta property="og:locale:alternate" content="${OG_LOCALE[other]}">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${HERO_IMAGE}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" type="image/svg+xml" href="${root}assets/cover.svg">
  <link rel="stylesheet" href="${root}design-tokens.css">
  <link rel="stylesheet" href="${root}styles.css">
  <link rel="stylesheet" href="${root}design-system.css">
  <script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>${extraHead}
</head>
<body class="static-page">
  <header class="app-header">
    <a class="brand-cluster" href="${root}"><span class="brand-title">${siteName}</span></a>
  </header>
  <main class="main-canvas">
    <article>
      ${crumbHtml}
      <p class="home-actions"><a class="home-action is-primary" href="${root}${interactiveHash}">${t.interactive}</a> <a class="home-action" href="${rootPrefix(slug)}${pagePath(other, slug)}" hreflang="${HTML_LANG[other]}" lang="${HTML_LANG[other]}">${t.other}</a></p>
      ${body(h1)}
    </article>
  </main>
  <footer class="app-footer"><div class="footer-inner"><div class="footer-top"><a class="footer-brand" href="${root}"><span class="footer-brand-name">${siteName}</span></a><div class="footer-links"><a href="${root}">${t.home}</a><a href="${root}#explore">${t.explore}</a><a href="${root}#labs">${t.labs}</a><a href="${slug === 'glossary' ? './' : `${slug ? '../' : ''}glossary/`}">${t.glossary}</a><a href="${rootPrefix(slug)}${pagePath(other, slug)}" hreflang="${HTML_LANG[other]}" lang="${HTML_LANG[other]}">${t.other}</a><a href="https://hub.samhuang68.org/" target="_blank" rel="noopener">NVM Hub ↗</a><a href="https://samhuang68.github.io/" target="_blank" rel="noopener">Portal ↗</a></div></div><p class="footer-attribution">${t.staticNote} ${t.attribution}</p></div></footer>
  <script>
    // 從這一頁進互動版時沿用這一頁的語言
    function keepLang(e) {
      var link = e.target.closest('a[href="${root}"], a[href^="${root}#"]');
      if (link) try { localStorage.setItem('${LANG_STORAGE_KEY}', '${lang}'); } catch (err) {}
    }
    document.addEventListener('click', keepLang);
    document.addEventListener('auxclick', keepLang); // 滑鼠中鍵開新分頁
  </script>
</body>
</html>
`;
}

function partGroups() {
  const groups = [];
  for (const chapter of CHAPTER_CATALOG) {
    const last = groups[groups.length - 1];
    if (!last || last.partId !== chapter.partId) groups.push({ partId: chapter.partId, part: chapter.part, partEn: chapter.partEn, chapters: [chapter] });
    else last.chapters.push(chapter);
  }
  return groups;
}

const chapterTitle = (c, lang) => (lang === 'en' ? (c.fullTitleEn || c.fullTitle) : c.fullTitle);
const partName = (g, lang) => (lang === 'en' ? (g.partEn || g.part) : g.part);

export async function buildStaticPages() {
  const chapters = await loadAllChapters();
  const byId = new Map(chapters.map(c => [c.id, c]));
  const diagrams = new Map(await Promise.all(chapters.map(async c => [c.id, await loadSectionDiagrams(c.id)])));
  const leads = readPartLeads();
  const groups = partGroups();
  const pages = []; // { lang, slug, html }

  for (const lang of LANGS) {
    const t = T[lang];
    const siteName = SITE_NAME[lang] || SITE_NAME.zh;
    const homeCrumb = { name: t.home, href: rootPrefix('x'), abs: SITE_ORIGIN };
    const contentsCrumb = { name: t.contents, href: '../', abs: absUrl(lang, '') };
    const descOf = id => chapterDescription(byId.get(id), lang);
    const previewList = list => `<ol class="chapter-preview-list">${list.map(c => `<li><a class="chapter-preview" href="../${c.id}/"><strong>${escapeHtml(chapterTitle(c, lang))}</strong><span class="chapter-preview-summary">${escapeHtml(descOf(c.id))}</span></a></li>`).join('')}</ol>`;

    // 章節與附錄
    CHAPTER_CATALOG.forEach((meta, index) => {
      const chapter = byId.get(meta.id);
      const group = groups.find(g => g.partId === meta.partId);
      const h1 = chapterTitle(chapter, lang);
      const prev = CHAPTER_CATALOG[index - 1];
      const next = CHAPTER_CATALOG[index + 1];
      const navCard = (c, label) => `<a class="page-nav-card" href="../${c.id}/" rel="${label === t.prev ? 'prev' : 'next'}"><span class="nav-direction">${label}</span><span class="nav-title">${escapeHtml(chapterTitle(c, lang))}</span></a>`;
      pages.push({
        lang, slug: meta.id,
        html: page({
          lang, slug: meta.id, jsonLdType: 'LearningResource',
          title: `${h1} · ${siteName}`,
          description: chapterDescription(chapter, lang),
          h1,
          crumbs: [homeCrumb, contentsCrumb, { name: partName(group, lang), href: `../${group.partId}/`, abs: absUrl(lang, group.partId) }, { name: h1, abs: absUrl(lang, meta.id) }],
          interactiveHash: `#${meta.id}`,
          body: heading => `<header class="article-header"><p class="article-part-label">${escapeHtml(partName(group, lang))}</p><h1 class="article-headline">${escapeHtml(heading)}</h1></header>
      <div class="article-body" style="--ds-fig-prefix: '${figurePrefix(meta.id, lang === 'en')}'">
${chapterBody(chapter, lang, diagrams.get(meta.id))}
      </div>
      <nav class="chapter-pagination" aria-label="${t.prev} / ${t.next}">${prev ? navCard(prev, t.prev) : ''}${next ? navCard(next, t.next) : ''}</nav>
      <script type="module">
        // 手機上把圖分段直排，與互動版相同；沒有程式時仍可左右滑動看整張
        import { arrangeFigures } from '../../figure-phone.js';
        arrangeFigures(document.querySelector('.article-body'));
      </script>`
        })
      });
    });

    // 各部總覽
    for (const group of groups) {
      const name = partName(group, lang);
      const lead = leads[group.partId]?.[lang === 'en' ? 1 : 0] || '';
      pages.push({
        lang, slug: group.partId,
        html: page({
          lang, slug: group.partId, title: `${name} · ${siteName}`, description: clip(lead || name), h1: name,
          crumbs: [homeCrumb, contentsCrumb, { name, abs: absUrl(lang, group.partId) }],
          interactiveHash: `#part/${group.partId}`,
          body: heading => `<p class="ds-kicker">${t.partKicker}</p><h1>${escapeHtml(heading)}</h1><p class="home-lead">${escapeHtml(lead)}</p>${previewList(group.chapters)}`
        })
      });
    }

    // 術語總表：沿用互動版的 renderGlossaryPage，移除需要 JS 的工具列（篩選、字母跳轉、筆數）、朗讀鈕與自帶的麵包屑
    const glossaryHtml = renderGlossaryPage(lang)
      .replace(/<nav class="route-crumb"[\s\S]*?<\/nav>/, '')
      .replace(/<div class="glossary-tools">[\s\S]*?<\/div>/, '')
      .replace(/<button\b[^>]*class="btn-jargon-speech"[\s\S]*?<\/button>/g, '')
      .replace(/ data-search="[^"]*"/g, '');
    const glossaryLead = plainText(glossaryHtml.match(/<p class="home-lead">([\s\S]*?)<\/p>/)[1]);
    pages.push({
      lang, slug: 'glossary',
      html: page({
        lang, slug: 'glossary', title: `${t.glossary} · ${siteName}`, description: clip(glossaryLead), h1: t.glossary,
        crumbs: [homeCrumb, contentsCrumb, { name: t.glossary, abs: absUrl(lang, 'glossary') }],
        interactiveHash: '#glossary',
        body: () => rewriteLinks(glossaryHtml, 'glossary', new Set([...glossaryHtml.matchAll(/\bid="([^"]*)"/g)].map(m => m[1])))
      })
    });

    // 語言目錄：連到所有分部、章節與術語總表，讓爬蟲與讀者都能從一頁走到全部內容
    pages.push({
      lang, slug: '',
      html: page({
        lang, slug: '', ogType: 'website', title: `${t.contents} · ${siteName}`, description: clip(t.contentsLead), h1: t.contents,
        crumbs: [{ ...homeCrumb, href: '../' }, { name: t.contents, abs: absUrl(lang, '') }],
        interactiveHash: '#home',
        body: heading => `<h1>${escapeHtml(heading)}</h1><p class="home-lead">${escapeHtml(t.contentsLead)}</p>
      ${groups.map(g => `<section><h2><a href="${g.partId}/">${escapeHtml(partName(g, lang))}</a></h2><ol>${g.chapters.map(c => `<li><a href="${c.id}/">${escapeHtml(chapterTitle(c, lang))}</a></li>`).join('')}</ol></section>`).join('\n      ')}
      <p><a href="glossary/">${t.glossary}</a></p>`
      })
    });
  }
  return pages;
}

// lastmod：取最近一次提交日期（YYYY-MM-DD）；沒有 git 時略過，不編造日期（2.37.6）
function lastModified() {
  try {
    const day = execFileSync('git', ['log', '-1', '--format=%cs'], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    return /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : '';
  } catch { return ''; }
}

export function sitemapXml(pages) {
  const day = lastModified();
  const mod = day ? `\n    <lastmod>${day}</lastmod>` : '';
  const slugs = [...new Set(pages.map(p => p.slug))];
  const alt = slug => LANGS.map(l => `\n    <xhtml:link rel="alternate" hreflang="${HTML_LANG[l]}" href="${absUrl(l, slug)}"/>`).join('')
    + `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${absUrl('zh', slug)}"/>`;
  const urls = [`  <url>\n    <loc>${SITE_ORIGIN}</loc>${mod}\n  </url>`];
  for (const slug of slugs) for (const lang of LANGS) urls.push(`  <url>\n    <loc>${absUrl(lang, slug)}</loc>${mod}${alt(slug)}\n  </url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`;
}

export const robotsTxt = () => `User-agent: *\nAllow: /\n\nSitemap: ${SITE_ORIGIN}sitemap.xml\n`;

// 寫入 outDir，回傳產生檔案的相對路徑（posix）
export async function writeStaticPages(outDir) {
  const pages = await buildStaticPages();
  const written = [];
  const write = (rel, content) => {
    mkdirSync(path.dirname(path.join(outDir, rel)), { recursive: true });
    writeFileSync(path.join(outDir, rel), content);
    written.push(rel);
  };
  for (const p of pages) write(`${pagePath(p.lang, p.slug)}index.html`, p.html);
  write('sitemap.xml', sitemapXml(pages));
  write('robots.txt', robotsTxt());
  return written;
}
