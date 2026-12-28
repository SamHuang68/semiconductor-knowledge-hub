/**
 * test-phase1-v4.mjs
 *
 * Semiconductor Knowledge Hub v4.0 Phase 1 (Batch 1) 黑盒驗收與靜態 CSS 門禁：
 * 1. 靜態 CSS 檢查（10 份樣式表）：
 *    - `design-tokens.css` 宣告 `@layer tokens, base, components, pages, utilities;` 且全站 10 份 CSS 皆完整包入 `@layer`（零未分層規則）
 *    - `chapter.css` 不得出現 `-webkit-text-stroke`
 *    - `!important` 總數 <= 45，且每處皆具說明註解或屬於明確允許類別；`scenario-explorer.css` 除 `[hidden]` / `prefers-reduced-motion` / `@media print` 外不得殘留 `!important`
 *    - `SKH Heading` / `font-weight: 900` 不得套用於禁止元素（`.fab-station b`、`.headline-number`、`.part-card-chapters b`、`.scenario-number`、`.chapter-key-takeaways li::before`、`.part-entry h1`、`.is-glossary h1`、`#route-explore h1`、`.home-ask-list strong` 等）
 * 2. Playwright 無頭瀏覽器驗收（雙語 `zh` / `en`、雙主題 `light` / `litho-amber`）：
 *    - 1440×900 首頁首屏：Hero、`#home-fab-flow`、`.fab-flow-svg`、`.fab-flow-list`、`#fabFlowDetail` 全在 900px 視窗內；`.home-wafer > svg` 存在且無 `<text>`；點擊第 4 站不跳動捲動（`scrollY === 0`）；`.home-ask` 無黃底（`light` 明度 >= 0.90）；5 列情境皆具方向箭頭；`.home-toc` 具階段分群與 1px 細框
 *    - 接續上次閱讀列（`#homeContinueBar`）：無紀錄時隱藏；造訪 `#ch04` 回首頁後顯示、含 CH 04 連結、點擊續讀回 `#ch04`；390×844 與 320×568 零水平溢位，且 `en` 模式 `.toc-stage-header` 與 `#homeContinueBar` 零漢字
 *    - 章節頁（`#ch18`、`#ch24`、`#ch04`）：768×1024（600–899px 帶）`.opener-art` 可見；1440×900 / 768×1024 / 390×844 `.article-headline` 字級 >= 26px；英文目錄 `.toc-link.is-active` 具左側指示條且無 `-webkit-text-stroke`；重點／術語／實務盒具 1px 細框／強調線而正文 `<p>` 維持去框化
 *    - 分部頁（`#part/part-2`）：`.chapter-preview-list[data-count="7"]` 具間距與 1px 細框，第 5–7 張卡同列均分寬度（無單張滿寬孤卡）
 *    - `litho-amber` 主題切換一致性：切換後 `--opener-paper`、`--opener-panel`、`--opener-home-wafer-stroke` 於 `#ch04` 開場 SVG 與 `.home-wafer svg` 即時更新且維持淡色（明度 >= 0.70）
 *
 * 用法：node scripts/build-site.mjs && node scripts/test-phase1-v4.mjs
 */
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveBrowserLaunchOptions, resolvePlaywrightPackage } from './playwright-launch.mjs';
import { startStaticServer } from './static-server.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');

const CSS_FILES = [
  'design-tokens.css',
  'styles.css',
  'design-system.css',
  'home.css',
  'chapter.css',
  'scenario-explorer.css',
  'engineering-objects.css',
  'legend-viewer.css',
  'signal-reading.css',
  'print.css'
];

const REQUIRED_LAYERED_FILES = new Set([
  'design-tokens.css',
  'styles.css',
  'design-system.css',
  'home.css',
  'chapter.css',
  'scenario-explorer.css',
  'engineering-objects.css'
]);

const FORBIDDEN_900_SELECTORS = [
  '.fab-station b',
  '.headline-number',
  '.part-card-chapters b',
  '.scenario-number',
  '.chapter-key-takeaways li::before',
  '.glossary-group::before',
  '.part-entry h1',
  '.is-glossary h1',
  '.site-404 h1',
  '.site-404 .ds-kicker',
  '#route-explore h1',
  '#route-home h3',
  '#route-explore h3',
  '.home-ask-list strong',
  '.atlas-title',
  '.footer-brand-name',
  '.diagram-header h2',
  '.calc-title',
  '.ocap-title',
  '#chapterPagerEnd .nav-title',
  '#explore-slot .fab-flow-strip span'
];

const IMPORTANT_CEILING = 45;

// ---------------------------------------------------------------------------
// 靜態 CSS 解析與門禁輔助工具
// ---------------------------------------------------------------------------
function stripCommentsPreserveLines(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, match => match.replace(/[^\n]/g, ' '));
}

function parseTopLevelStatements(css) {
  const clean = stripCommentsPreserveLines(css);
  const items = [];
  let i = 0;
  while (i < clean.length) {
    while (i < clean.length && /\s/.test(clean[i])) i++;
    if (i >= clean.length) break;
    const braceIdx = clean.indexOf('{', i);
    const semiIdx = clean.indexOf(';', i);
    if (semiIdx !== -1 && (braceIdx === -1 || semiIdx < braceIdx)) {
      items.push({ type: 'statement', header: clean.slice(i, semiIdx + 1).trim(), body: '' });
      i = semiIdx + 1;
      continue;
    }
    if (braceIdx === -1) {
      const tail = clean.slice(i).trim();
      if (tail) items.push({ type: 'trailing', header: tail, body: '' });
      break;
    }
    const header = clean.slice(i, braceIdx).trim();
    let depth = 1;
    let j = braceIdx + 1;
    while (j < clean.length && depth > 0) {
      if (clean[j] === '{') depth++;
      else if (clean[j] === '}') depth--;
      j++;
    }
    items.push({ type: 'block', header, body: clean.slice(braceIdx + 1, j - 1) });
    i = j;
  }
  return items;
}

function collectCssRulesWithContext(css) {
  const clean = stripCommentsPreserveLines(css);
  const rules = [];
  const walk = (src, atContext = '') => {
    let i = 0;
    while (i < src.length) {
      while (i < src.length && /\s/.test(src[i])) i++;
      if (i >= src.length) break;
      const braceIdx = src.indexOf('{', i);
      const semiIdx = src.indexOf(';', i);
      if (semiIdx !== -1 && (braceIdx === -1 || semiIdx < braceIdx)) {
        i = semiIdx + 1;
        continue;
      }
      if (braceIdx === -1) break;
      const prelude = src.slice(i, braceIdx).trim();
      let depth = 1;
      let j = braceIdx + 1;
      while (j < src.length && depth > 0) {
        if (src[j] === '{') depth++;
        else if (src[j] === '}') depth--;
        j++;
      }
      const body = src.slice(braceIdx + 1, j - 1);
      if (prelude.startsWith('@')) {
        if (/^@(layer|media|supports|container)\b/i.test(prelude)) {
          walk(body, atContext ? `${atContext} | ${prelude}` : prelude);
        }
      } else {
        rules.push({ prelude, body, atContext });
      }
      i = j;
    }
  };
  walk(clean);
  return rules;
}

function scanImportantOccurrences(file, rawCss) {
  const normalized = rawCss.replace(/\r\n/g, '\n');
  const lines = normalized.split('\n');
  const occurrences = [];

  let inComment = false;
  const contextStack = [];
  let pendingPrelude = '';

  const currentContext = () => contextStack.join(' | ');

  for (let idx = 0; idx < lines.length; idx++) {
    const rawLine = lines[idx];
    let codeChars = '';
    let hasInlineComment = false;
    let i = 0;

    while (i < rawLine.length) {
      if (inComment) {
        const end = rawLine.indexOf('*/', i);
        if (end === -1) {
          hasInlineComment = true;
          break;
        }
        hasInlineComment = true;
        inComment = false;
        i = end + 2;
      } else {
        const start = rawLine.indexOf('/*', i);
        if (start === -1) {
          codeChars += rawLine.slice(i);
          break;
        }
        codeChars += rawLine.slice(i, start);
        hasInlineComment = true;
        inComment = true;
        i = start + 2;
      }
    }

    const prevLine = idx > 0 ? lines[idx - 1].trim() : '';
    const hasPrevLineComment = /\/\*[\s\S]*\*\/\s*$/.test(prevLine) || /\*\/\s*$/.test(prevLine);

    if (/!important\b/i.test(codeChars)) {
      const countInLine = (codeChars.match(/!important\b/gi) || []).length;
      const ctxBefore = currentContext();
      const selectorText = pendingPrelude.trim();
      const fullCtx = [ctxBefore, selectorText, codeChars.trim()].filter(Boolean).join(' | ');
      for (let k = 0; k < countInLine; k++) {
        occurrences.push({
          file,
          line: idx + 1,
          text: codeChars.trim(),
          context: fullCtx,
          hasComment: hasInlineComment || hasPrevLineComment
        });
      }
    }

    // 追蹤目前所在的大括號選擇器／@規則層級
    for (let c = 0; c < codeChars.length; c++) {
      const ch = codeChars[c];
      if (ch === '{') {
        contextStack.push(pendingPrelude.trim());
        pendingPrelude = '';
      } else if (ch === '}') {
        contextStack.pop();
        pendingPrelude = '';
      } else if (ch === ';') {
        pendingPrelude = '';
      } else {
        pendingPrelude += ch;
      }
    }
  }

  return occurrences;
}

function isAllowlistedImportant(occ) {
  const ctx = occ.context;
  if (occ.file === 'print.css') return true;
  if (/@media\s+print\b/i.test(ctx)) return true;
  if (/prefers-reduced-motion\s*:\s*reduce/i.test(ctx)) return true;
  if (/\[hidden\]|:not\(\[open\]\)/i.test(ctx)) return true;
  if (/\[style\*=|\.ch01-|\.ch05-|\.ch09-|\.ch12-|\.ch13-|\.ch19-|foreignObject|\.eng-obj-metric-value|\.eng-obj-card\.is-fullscreen|accent-color/i.test(ctx)) {
    return true;
  }
  return false;
}

function isScenarioExplorerAllowlistedImportant(occ) {
  const ctx = occ.context;
  return (
    /\[hidden\]/i.test(ctx) ||
    /prefers-reduced-motion\s*:\s*reduce/i.test(ctx) ||
    /@media\s+print\b/i.test(ctx)
  );
}

function selectorMatchesForbidden(selector, forbidden) {
  const normSel = selector.replace(/\s+/g, ' ').trim();
  const normForb = forbidden.replace(/\s+/g, ' ').trim();
  if (normSel === normForb) return true;
  if (normSel.endsWith(` ${normForb}`) || normSel.endsWith(`>${normForb}`) || normSel.endsWith(`> ${normForb}`)) {
    return true;
  }
  // 處理 :is(...) 包裹禁止選擇器的情況，但排除 #route-home h1 等合法標題
  if (normSel.includes(normForb)) {
    const escaped = normForb.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const tokenRe = new RegExp(`(?:^|[\\s,(])${escaped}(?:$|[\\s,):])`);
    if (tokenRe.test(normSel)) return true;
  }
  return false;
}

function runStaticCssChecks() {
  const failures = [];
  const cssContents = Object.create(null);
  for (const file of CSS_FILES) {
    cssContents[file] = readFileSync(resolve(ROOT, file), 'utf8').replace(/\r\n/g, '\n');
  }

  // 1. @layer cascade 檢查
  const tokensClean = stripCommentsPreserveLines(cssContents['design-tokens.css']);
  const layerDeclMatch = tokensClean.match(/@layer\s+tokens\s*,\s*base\s*,\s*components\s*,\s*pages\s*,\s*utilities\s*;/);
  if (!layerDeclMatch) {
    failures.push('design-tokens.css 缺少 canonical `@layer tokens, base, components, pages, utilities;` 宣告');
  }

  for (const file of CSS_FILES) {
    const topLevel = parseTopLevelStatements(cssContents[file]);
    let layerBlockCount = 0;
    for (const item of topLevel) {
      if (item.type === 'statement') {
        if (!/^@(layer|charset|import)\b/i.test(item.header)) {
          failures.push(`${file}: 頂層出現未預期敘述 "${item.header.slice(0, 60)}"`);
        }
        continue;
      }
      if (item.type === 'trailing') {
        failures.push(`${file}: 頂層出現未閉合尾段 "${item.header.slice(0, 60)}"`);
        continue;
      }
      if (/^@layer\s+(tokens|base|components|pages|utilities)\b/i.test(item.header)) {
        layerBlockCount++;
      } else if (/^@font-face\b/i.test(item.header) && file === 'design-tokens.css') {
        // design-tokens.css 允許頂層 @font-face
      } else {
        failures.push(`${file}: 出現未包入 @layer 的頂層區塊 "${item.header.slice(0, 60)}"`);
      }
    }
    if (REQUIRED_LAYERED_FILES.has(file) && layerBlockCount === 0) {
      failures.push(`${file}: 必須至少包含一個 @layer { ... } 區塊`);
    }
  }

  // 2. chapter.css 禁止 -webkit-text-stroke
  const chapterClean = stripCommentsPreserveLines(cssContents['chapter.css']);
  if (/-webkit-text-stroke/i.test(chapterClean)) {
    failures.push('chapter.css 仍存在 -webkit-text-stroke');
  }

  // 3. !important 總數上限、註解／白名單與 scenario-explorer.css 檢查
  const allImportants = [];
  for (const file of CSS_FILES) {
    const occs = scanImportantOccurrences(file, cssContents[file]);
    allImportants.push(...occs);
    for (const occ of occs) {
      if (!occ.hasComment && !isAllowlistedImportant(occ)) {
        failures.push(`${file}:${occ.line} 的 !important 缺少說明註解且不在允許清單: "${occ.text}"`);
      }
      if (file === 'scenario-explorer.css' && !isScenarioExplorerAllowlistedImportant(occ)) {
        failures.push(`scenario-explorer.css:${occ.line} 出現非 [hidden]/reduced-motion/print 的 !important: "${occ.text}"`);
      }
    }
  }
  if (allImportants.length > IMPORTANT_CEILING) {
    failures.push(`全站 !important 總數為 ${allImportants.length}，超過上限 ${IMPORTANT_CEILING}`);
  }

  // 4. SKH Heading / font-weight: 900 禁用清單檢查
  for (const file of CSS_FILES) {
    for (const rule of collectCssRulesWithContext(cssContents[file])) {
      const sets900 = /(?:^|[;\s])font-weight\s*:\s*900\b|(?:^|[;\s])font\s*:\s*900\b/i.test(rule.body);
      const setsHeading = /--ds-font-heading|\bSKH Heading\b/i.test(rule.body);
      if (!sets900 && !setsHeading) continue;
      for (const sel of rule.prelude.split(',').map(s => s.trim()).filter(Boolean)) {
        for (const forbidden of FORBIDDEN_900_SELECTORS) {
          if (selectorMatchesForbidden(sel, forbidden)) {
            failures.push(`${file}: 選擇器 "${sel}" 誤用 SKH Heading 或 font-weight: 900（命中禁用目標 ${forbidden}）`);
          }
        }
      }
    }
  }

  return { failures, importantCount: allImportants.length };
}

// ---------------------------------------------------------------------------
// 瀏覽器輔助工具
// ---------------------------------------------------------------------------
function getRelativeLuminanceFromCss(colorStr) {
  const m = String(colorStr || '').match(/rgba?\(([^)]+)\)/i);
  if (!m) return null;
  const nums = m[1].split(/[,\s/]+/).filter(Boolean).map(Number);
  if (nums.length < 3 || nums.slice(0, 3).some(Number.isNaN)) return null;
  let [r, g, b] = nums;
  const a = nums.length >= 4 && !Number.isNaN(nums[3]) ? nums[3] : 1;
  if (a < 1) {
    r = r * a + 255 * (1 - a);
    g = g * a + 255 * (1 - a);
    b = b * a + 255 * (1 - a);
  }
  const [lr, lg, lb] = [r, g, b].map(v => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
}

async function openIsolatedContext(browser, rootUrl, { lang = 'zh', viewport = { width: 1440, height: 900 }, seedStorage = {} } = {}) {
  const context = await browser.newContext({ viewport, reducedMotion: 'reduce', serviceWorkers: 'block' });
  await context.addInitScript(([l, seed]) => {
    if (location.protocol !== 'http:') return;
    localStorage.setItem('semi_preferred_lang', l);
    for (const [k, v] of Object.entries(seed)) {
      localStorage.setItem(k, v);
    }
  }, [lang, seedStorage]);

  const page = await context.newPage();
  page.setDefaultTimeout(12000);
  const runtimeErrors = [];

  await page.route('**/*', route => {
    const url = route.request().url();
    if (url.startsWith(rootUrl) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
    return route.abort();
  });
  page.on('pageerror', err => runtimeErrors.push(`pageerror: ${err.message}`));
  page.on('console', msg => {
    if (msg.type() !== 'error') return;
    const text = msg.text();
    const loc = msg.location()?.url || '';
    if (/net::ERR_FAILED/i.test(text) && loc && !loc.startsWith(rootUrl)) return;
    runtimeErrors.push(`console.error: ${text.slice(0, 160)}`);
  });
  page.on('requestfailed', req => {
    if (req.url().startsWith(rootUrl) && !req.failure()?.errorText.includes('ABORTED')) {
      runtimeErrors.push(`requestfailed: ${req.url()}`);
    }
  });
  page.on('response', res => {
    if (res.url().startsWith(rootUrl) && res.status() >= 400) {
      runtimeErrors.push(`HTTP ${res.status()}: ${res.url()}`);
    }
  });

  return { context, page, runtimeErrors };
}

async function waitRouteReady(page, routeHash) {
  await page.waitForFunction(expectedHash => {
    const panel = document.querySelector('.route-panel:not([hidden])');
    if (!panel || panel.innerText.trim().length < 100) return false;
    if (expectedHash === '#home') return Boolean(document.querySelector('#home-fab-flow .fab-station'));
    if (expectedHash.startsWith('#part/')) {
      const scenes = [...document.querySelectorAll('.part-entry .preview-scene')];
      return scenes.length > 0 && scenes.every(el => el.querySelector(':scope > svg'));
    }
    if (expectedHash === '#explore') return Boolean(document.querySelector('#explore-slot .scenario-choice'));
    if (expectedHash === '#glossary') return Boolean(document.querySelector('#glossaryList .glossary-entry'));
    const ch = expectedHash.match(/^#(ch\d+)/)?.[1];
    if (ch) {
      const active = document.querySelector(`.chapter-nav-link.is-active[data-ch-id="${ch}"]`);
      return Boolean(active && panel.querySelector('.article-headline') && panel.querySelector('#chapterPagerEnd .nav-title'));
    }
    return true;
  }, routeHash);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(120);
}

// ---------------------------------------------------------------------------
// 主驗收流程
// ---------------------------------------------------------------------------
async function main() {
  const summaryRows = [];
  const allFailures = [];
  const record = (name, failures, detail = '') => {
    const ok = failures.length === 0;
    summaryRows.push({ name, ok, count: failures.length, detail });
    if (!ok) allFailures.push(...failures.map(f => `[${name}] ${f}`));
    console.log(`[${ok ? 'PASS' : 'FAIL'}] ${name}${detail ? ` (${detail})` : ''}${ok ? '' : ` — ${failures.length} 項問題`}`);
    for (const msg of failures) console.error(`  -> ${msg}`);
  };

  // A. 靜態 CSS 門禁
  const staticRes = runStaticCssChecks();
  record('靜態 CSS @layer、!important 上限與字重門禁', staticRes.failures, `!important 總數: ${staticRes.importantCount}/${IMPORTANT_CEILING}`);

  // B. 瀏覽器端到端驗收
  const { chromium } = resolvePlaywrightPackage();
  const { server, rootUrl } = await startStaticServer();
  const browser = await chromium.launch(resolveBrowserLaunchOptions());

  try {
    // 1. 首頁 1440×900 首屏預算、建築級晶圓 SVG、點擊站點不跳捲動、.home-ask 去黃底與 5 情境箭頭（ZH & EN）
    for (const lang of ['zh', 'en']) {
      const { context, page, runtimeErrors } = await openIsolatedContext(browser, rootUrl, { lang, viewport: { width: 1440, height: 900 } });
      const failures = [];
      try {
        await page.goto(`${rootUrl}#home`, { waitUntil: 'networkidle' });
        await waitRouteReady(page, '#home');

        const probe = await page.evaluate(() => {
          const out = [];
          const bar = document.getElementById('homeContinueBar');
          if (bar && !bar.hidden && getComputedStyle(bar).display !== 'none') {
            out.push('無閱讀紀錄時 #homeContinueBar 應該維持隱藏');
          }

          const foldSelectors = [
            ['.home-hero-copy', '#route-home .home-hero-copy'],
            ['#home-fab-flow', '#home-fab-flow'],
            ['.fab-roll svg', '.fab-roll svg'],
            ['.fab-flow-list', '.fab-flow-list'],
            ['#fabFlowDetail', '#fabFlowDetail']
          ];
          for (const [label, sel] of foldSelectors) {
            const el = document.querySelector(sel);
            if (!el) { out.push(`缺少首屏元素 ${label}`); continue; }
            const r = el.getBoundingClientRect();
            if (r.width <= 0 || r.height <= 0) out.push(`${label} 未渲染寬高`);
            if (r.bottom > 900.5) out.push(`${label} 超出 1440×900 首屏 (bottom=${Math.round(r.bottom)}px > 900px)`);
          }

          const waferSvg = document.querySelector('.home-wafer > svg');
          if (!waferSvg) {
            out.push('缺少 .home-wafer > svg');
          } else {
            const wr = waferSvg.getBoundingClientRect();
            if (wr.width <= 0 || wr.height <= 0) out.push('.home-wafer > svg 尺寸為 0');
            if (waferSvg.querySelectorAll('text, tspan').length > 0) out.push('.home-wafer > svg 不得包含 <text> 或 <tspan>');
          }

          const askEl = document.querySelector('.home-ask');
          const askBg = askEl ? getComputedStyle(askEl).backgroundColor : '';
          const askRows = [...document.querySelectorAll('.home-ask-list a')];
          if (askRows.length !== 5) {
            out.push(`.home-ask-list a 數量應為 5，實際 ${askRows.length}`);
          } else {
            askRows.forEach((a, idx) => {
              const arrow = a.querySelector('.home-ask-arrow, svg');
              const txt = (a.innerText || '').trim();
              const hasArrowEl = Boolean(arrow && arrow.getBoundingClientRect().width > 0);
              const hasArrowChar = /[→↗›»]$/.test(txt);
              if (!hasArrowEl && !hasArrowChar) {
                out.push(`.home-ask-list 第 ${idx + 1} 列缺少方向箭頭`);
              }
            });
          }

          const stageGroups = document.querySelectorAll('.home-toc .toc-stage-group');
          const stageHeaders = document.querySelectorAll('.home-toc .toc-stage-header');
          if (stageGroups.length < 4 || stageHeaders.length < 4) {
            out.push(`.home-toc 應具 4 組製程階段分群（實測群組 ${stageGroups.length}、標題 ${stageHeaders.length}）`);
          }
          const partCards = [...document.querySelectorAll('#home-slot .part-card')];
          if (partCards.length < 8) out.push(`#home-slot .part-card 數量不足 (${partCards.length})`);
          for (const card of partCards) {
            const cs = getComputedStyle(card);
            const hasBorder = ['borderTopWidth', 'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth']
              .every(prop => parseFloat(cs[prop]) >= 1);
            if (!hasBorder) {
              out.push(`.part-card "${card.querySelector('strong')?.textContent?.trim()}" 缺少 1px 外框`);
              break;
            }
          }

          return { out, askBg, detailBefore: document.querySelector('#fabFlowDetail')?.innerText?.trim() || '' };
        });

        failures.push(...probe.out);
        const askLum = getRelativeLuminanceFromCss(probe.askBg);
        if (askLum === null || askLum < 0.90) {
          failures.push(`.home-ask 淡色背景明度應 >= 0.90（無黃底），實際 ${probe.askBg} (lum=${askLum?.toFixed(3)})`);
        }

        // 點擊第 4 站：更新詳情且不跳捲動
        await page.locator('#home-fab-flow .fab-station').nth(3).click();
        await page.waitForTimeout(100);
        const afterClick = await page.evaluate(() => ({
          scrollY: Math.round(window.scrollY),
          detailText: document.querySelector('#fabFlowDetail')?.innerText?.trim() || ''
        }));
        if (afterClick.scrollY !== 0) {
          failures.push(`點擊第 4 站後頁面捲動跳動至 scrollY=${afterClick.scrollY}px`);
        }
        if (!afterClick.detailText || afterClick.detailText === probe.detailBefore) {
          failures.push('點擊第 4 站後 #fabFlowDetail 未更新');
        }
      } finally {
        failures.push(...runtimeErrors);
        await context.close();
      }
      record(`首頁首屏、晶圓 SVG、站點點擊不跳捲與 .home-ask (${lang.toUpperCase()})`, failures);
    }

    // 2. 接續上次閱讀列（#homeContinueBar）：#ch04 寫入紀錄 -> 回首頁顯示 -> 點擊續讀 -> 390×844 & 320×568 無溢位 + EN 無漢字
    for (const lang of ['zh', 'en']) {
      const { context, page, runtimeErrors } = await openIsolatedContext(browser, rootUrl, { lang, viewport: { width: 1440, height: 900 } });
      const failures = [];
      try {
        await page.goto(`${rootUrl}#ch04`, { waitUntil: 'networkidle' });
        await waitRouteReady(page, '#ch04');

        await page.goto(`${rootUrl}#home`, { waitUntil: 'networkidle' });
        await waitRouteReady(page, '#home');

        const barInfo = await page.evaluate(() => {
          const bar = document.getElementById('homeContinueBar');
          if (!bar || bar.hidden || getComputedStyle(bar).display === 'none') {
            return { visible: false };
          }
          const rect = bar.getBoundingClientRect();
          const link = bar.querySelector('a[href="#ch04"]');
          return {
            visible: rect.width > 0 && rect.height > 0,
            text: bar.innerText.trim(),
            hasCh04Link: Boolean(link)
          };
        });

        if (!barInfo.visible) failures.push('造訪 #ch04 並返回 #home 後，#homeContinueBar 未顯示');
        else if (!barInfo.hasCh04Link) failures.push(`#homeContinueBar 缺少指向 #ch04 的連結（內容：${barInfo.text}）`);

        if (barInfo.visible && barInfo.hasCh04Link) {
          await page.locator('#homeContinueBar a[href="#ch04"]').click();
          await waitRouteReady(page, '#ch04');
          if (!page.url().includes('#ch04')) {
            failures.push(`點擊續讀連結後應導向 #ch04，實際為 ${page.url()}`);
          }
        }

        // 窄螢幕溢位與英文純度
        await page.goto(`${rootUrl}#home`, { waitUntil: 'networkidle' });
        await waitRouteReady(page, '#home');
        for (const vp of [{ width: 390, height: 844 }, { width: 320, height: 568 }]) {
          await page.setViewportSize(vp);
          await page.waitForTimeout(100);
          const narrowCheck = await page.evaluate(currentLang => {
            const errs = [];
            if (document.documentElement.scrollWidth > window.innerWidth + 1) {
              errs.push(`scrollWidth=${document.documentElement.scrollWidth} > innerWidth=${window.innerWidth}`);
            }
            const bar = document.getElementById('homeContinueBar');
            if (!bar || bar.hidden || getComputedStyle(bar).display === 'none') {
              errs.push('#homeContinueBar 在窄螢幕未顯示');
            } else if (bar.getBoundingClientRect().right > window.innerWidth + 1) {
              errs.push(`#homeContinueBar 超出右緣 (${Math.round(bar.getBoundingClientRect().right)} > ${window.innerWidth})`);
            }
            if (currentLang === 'en') {
              const hanRe = /\p{Script=Han}/u;
              if (bar && hanRe.test(bar.innerText)) errs.push(`EN #homeContinueBar 含中文字元: "${bar.innerText.trim()}"`);
              document.querySelectorAll('.toc-stage-header').forEach((hdr, i) => {
                if (hanRe.test(hdr.innerText)) errs.push(`EN .toc-stage-header[${i}] 含中文字元: "${hdr.innerText.trim()}"`);
              });
            }
            return errs;
          }, lang);
          for (const e of narrowCheck) failures.push(`${vp.width}×${vp.height}: ${e}`);
        }
      } finally {
        failures.push(...runtimeErrors);
        await context.close();
      }
      record(`接續閱讀列與窄螢幕防溢位 / 雙語純度 (${lang.toUpperCase()})`, failures);
    }

    // 3. 章節頁（#ch18, #ch24, #ch04）：768×1024 .opener-art 可見、h1 >= 26px、H1 > H2、開場 SVG 與標題零重疊、EN 目錄無 stroke 有左條、框線規則
    for (const lang of ['zh', 'en']) {
      const { context, page, runtimeErrors } = await openIsolatedContext(browser, rootUrl, { lang, viewport: { width: 768, height: 1024 } });
      const failures = [];
      try {
        for (const vp of [
          { width: 768, height: 1024 },
          { width: 1024, height: 768 },
          { width: 1280, height: 800 },
          { width: 1440, height: 900 },
          { width: 390, height: 844 }
        ]) {
          await page.setViewportSize(vp);
          const routesToCheck = (vp.width >= 1024) ? ['ch04', 'ch18', 'ch24'] : ['ch18', 'ch24'];
          for (const ch of routesToCheck) {
            await page.goto(`${rootUrl}#${ch}`, { waitUntil: 'networkidle' });
            await waitRouteReady(page, `#${ch}`);
            const chCheck = await page.evaluate(({ w, route }) => {
              const errs = [];
              const h1 = document.querySelector('.article-headline');
              const h1Size = h1 ? parseFloat(getComputedStyle(h1).fontSize) : 0;
              if ((route === 'ch18' || route === 'ch24') && h1Size < 26) {
                errs.push(`#${route} @ ${w}px .article-headline 字級 ${h1Size}px < 26px`);
              }
              if (w === 768 && (route === 'ch18' || route === 'ch24')) {
                const openerArt = document.querySelector('.opener-art');
                const svg = openerArt?.querySelector('svg');
                const r = openerArt?.getBoundingClientRect();
                if (!openerArt || getComputedStyle(openerArt).display === 'none' || !r || r.width <= 0 || r.height <= 0) {
                  errs.push(`#${route} @ 768×1024 .opener-art 不可見`);
                } else if (!svg || svg.getBoundingClientRect().width <= 0 || svg.getBoundingClientRect().height <= 0) {
                  errs.push(`#${route} @ 768×1024 .opener-art > svg 尺寸無效`);
                }
              }
              // Challenger 回歸：桌機／平板 (768/1024/1280/1440) 下 #ch18, #ch24 必須嚴格滿足 H1 > H2
              if (w >= 768 && (route === 'ch18' || route === 'ch24')) {
                const h2Sizes = [...document.querySelectorAll('.section-main > h2')]
                  .filter(el => el.getBoundingClientRect().height > 0)
                  .map(el => parseFloat(getComputedStyle(el).fontSize));
                if (!h2Sizes.length) {
                  errs.push(`#${route} @ ${w}px 缺少 .section-main > h2`);
                } else {
                  const maxH2 = Math.max(...h2Sizes);
                  if (!(h1Size > maxH2)) {
                    errs.push(`#${route} @ ${w}px H1(${h1Size}px) 未嚴格大於 H2(${maxH2}px)`);
                  }
                }
              }
              // Challenger 回歸：1024/1280/1440 下 .headline-title 文字不得與 .opener-art > svg 子圖形重疊
              if (w >= 1024) {
                const titleEl = document.querySelector('.article-headline .headline-title');
                const openerSvg = document.querySelector('.opener-art > svg');
                if (titleEl && openerSvg && getComputedStyle(document.querySelector('.opener-art')).display !== 'none') {
                  const textRects = [];
                  const walker = document.createTreeWalker(titleEl, NodeFilter.SHOW_TEXT);
                  let tn;
                  while ((tn = walker.nextNode())) {
                    if (!tn.nodeValue || !tn.nodeValue.trim()) continue;
                    const range = document.createRange();
                    range.selectNodeContents(tn);
                    for (const rect of range.getClientRects()) {
                      if (rect.width > 0.5 && rect.height > 0.5) textRects.push(rect);
                    }
                  }
                  const shapeRects = [...openerSvg.querySelectorAll('rect, circle, ellipse, polygon, path')]
                    .filter(el => {
                      if (el.closest('defs, clipPath, mask, pattern')) return false;
                      const cs = getComputedStyle(el);
                      return cs.display !== 'none' && cs.visibility !== 'hidden' && Number(cs.opacity) > 0;
                    })
                    .map(el => el.getBoundingClientRect())
                    .filter(r => r.width > 0.5 && r.height > 0.5);
                  let overlapped = false;
                  for (const t of textRects) {
                    for (const s of shapeRects) {
                      const ox = Math.min(t.right, s.right) - Math.max(t.left, s.left);
                      const oy = Math.min(t.bottom, s.bottom) - Math.max(t.top, s.top);
                      if (ox > 1 && oy > 1) {
                        errs.push(`#${route} @ ${w}px .headline-title 與 .opener-art > svg 子圖形重疊 (overlap=${Math.round(ox)}×${Math.round(oy)}px)`);
                        overlapped = true;
                        break;
                      }
                    }
                    if (overlapped) break;
                  }
                }
              }
              return errs;
            }, { w: vp.width, route: ch });
            failures.push(...chCheck);
          }
        }

        // 1440×900 檢查 callout 1px 細框／強調線 vs 正文 <p> 去框化，以及 EN TOC 左指示條（先捲動至第一節 h2 越過閱讀線）
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.goto(`${rootUrl}#ch04`, { waitUntil: 'networkidle' });
        await waitRouteReady(page, '#ch04');
        await page.evaluate(() => {
          const firstLink = document.querySelector('.toc-link');
          const target = firstLink
            ? document.getElementById(firstLink.getAttribute('data-toc-target'))
            : document.querySelector('.section-main > h2, .article-body h2');
          if (target) {
            const top = target.getBoundingClientRect().top + window.scrollY;
            const readingLine = Math.max(100, window.innerHeight * 0.3);
            window.scrollTo({ top: Math.max(0, top - readingLine + 24), behavior: 'instant' });
            window.dispatchEvent(new Event('scroll'));
          }
        });
        await page.waitForFunction(() => Boolean(document.querySelector('.toc-link.is-active')), null, { timeout: 5000 }).catch(() => {});

        const boxAndToc = await page.evaluate(currentLang => {
          const errs = [];
          const hasVisibleBorder = el => {
            const cs = getComputedStyle(el);
            return [
              ['borderTopWidth', 'borderTopColor'],
              ['borderRightWidth', 'borderRightColor'],
              ['borderBottomWidth', 'borderBottomColor'],
              ['borderLeftWidth', 'borderLeftColor']
            ].some(([wProp, cProp]) => parseFloat(cs[wProp]) >= 1 && cs[cProp] !== 'rgba(0, 0, 0, 0)' && cs[cProp] !== 'transparent');
          };

          for (const sel of ['.chapter-key-takeaways', '.article-body .callout-glossary', '.article-body .callout-knowhow']) {
            const el = document.querySelector(sel);
            if (el && !hasVisibleBorder(el)) {
              errs.push(`${sel} 缺少 1px 細框或強調線`);
            }
          }

          const bodyPs = [...document.querySelectorAll('.article-body p.semi-p')].filter(
            p => !p.closest('.callout, .chapter-key-takeaways, .further-reading')
          );
          if (!bodyPs.length) errs.push('未找到正文段落 p.semi-p');
          for (const p of bodyPs.slice(0, 5)) {
            if (hasVisibleBorder(p)) {
              errs.push('正文段落 p.semi-p 不應帶有可見外框');
              break;
            }
          }

          if (currentLang === 'en') {
            const activeToc = document.querySelector('.toc-link.is-active');
            if (!activeToc) {
              errs.push('EN #ch04 缺少 .toc-link.is-active');
            } else {
              const cs = getComputedStyle(activeToc);
              if (parseFloat(cs.borderLeftWidth) < 2) {
                errs.push(`EN .toc-link.is-active 缺少左側指示條 (borderLeftWidth=${cs.borderLeftWidth})`);
              }
              const strokeW = parseFloat(cs.webkitTextStrokeWidth || '0');
              if (strokeW > 0) {
                errs.push(`EN .toc-link.is-active 不得有 -webkit-text-stroke (${cs.webkitTextStrokeWidth})`);
              }
            }
          }
          return errs;
        }, lang);
        failures.push(...boxAndToc);
      } finally {
        failures.push(...runtimeErrors);
        await context.close();
      }
      record(`章節頁開場圖、字級 >= 26px、EN 目錄與去框正文 (${lang.toUpperCase()})`, failures);
    }

    // 4. 分部頁（#part/part-2）：具間距 1px 卡片網格與第 5–7 張卡均分列寬
    for (const lang of ['zh', 'en']) {
      const { context, page, runtimeErrors } = await openIsolatedContext(browser, rootUrl, { lang, viewport: { width: 1440, height: 900 } });
      const failures = [];
      try {
        await page.goto(`${rootUrl}#part/part-2`, { waitUntil: 'networkidle' });
        await waitRouteReady(page, '#part/part-2');

        const partCheck = await page.evaluate(() => {
          const errs = [];
          const list = document.querySelector('.part-entry .chapter-preview-list[data-count="7"]');
          if (!list) return ['缺少 .chapter-preview-list[data-count="7"]'];
          const listCs = getComputedStyle(list);
          const rowGap = parseFloat(listCs.rowGap || '0');
          const colGap = parseFloat(listCs.columnGap || '0');
          if (!(rowGap > 0 && colGap > 0)) {
            errs.push(`7 章卡片網格缺少間距 (rowGap=${rowGap}, columnGap=${colGap})`);
          }
          const cards = [...list.querySelectorAll('.chapter-preview')];
          if (cards.length !== 7) return [`#part/part-2 應有 7 張卡片，實際 ${cards.length}`];

          for (let i = 0; i < cards.length; i++) {
            const cs = getComputedStyle(cards[i]);
            const bordered = ['borderTopWidth', 'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth']
              .every(p => parseFloat(cs[p]) >= 1);
            if (!bordered) {
              errs.push(`第 ${i + 1} 張卡片缺少 1px 外框`);
              break;
            }
          }

          const listWidth = list.getBoundingClientRect().width;
          const tailRects = cards.slice(4, 7).map(c => c.getBoundingClientRect());
          const tailWidths = tailRects.map(r => r.width);
          const widthSpread = Math.max(...tailWidths) - Math.min(...tailWidths);
          if (widthSpread > 4) {
            errs.push(`第 5–7 張卡片寬度未均分 (${tailWidths.map(w => Math.round(w)).join(', ')})`);
          }
          if (Math.max(...tailWidths) > listWidth * 0.45) {
            errs.push(`第 5–7 張出現滿寬孤卡 (maxWidth=${Math.round(Math.max(...tailWidths))}, listWidth=${Math.round(listWidth)})`);
          }
          if (Math.abs(tailRects[0].top - tailRects[1].top) > 3 || Math.abs(tailRects[1].top - tailRects[2].top) > 3) {
            errs.push('第 5–7 張卡片未排在同一橫列');
          }
          return errs;
        });
        failures.push(...partCheck);
      } finally {
        failures.push(...runtimeErrors);
        await context.close();
      }
      record(`分部頁 #part/part-2 1px 間距卡片與 7 章均分平衡 (${lang.toUpperCase()})`, failures);
    }

    // 4B. #part/part-3 (data-count="4") EN 卡片標題行數門禁（1280×800 & 1440×900 <= 2 行；390×844 <= 3 行）
    {
      const { context, page, runtimeErrors } = await openIsolatedContext(browser, rootUrl, { lang: 'en', viewport: { width: 1280, height: 800 } });
      const failures = [];
      try {
        for (const [vp, maxLines] of [
          [{ width: 1280, height: 800 }, 2],
          [{ width: 1440, height: 900 }, 2],
          [{ width: 390, height: 844 }, 3]
        ]) {
          await page.setViewportSize(vp);
          await page.goto(`${rootUrl}#part/part-3`, { waitUntil: 'networkidle' });
          await waitRouteReady(page, '#part/part-3');
          const part3Check = await page.evaluate(({ w, limit }) => {
            const errs = [];
            const list = document.querySelector('.part-entry .chapter-preview-list[data-count="4"]');
            if (!list) return [`@ ${w}px 缺少 .chapter-preview-list[data-count="4"]`];
            const countTextLines = el => {
              const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
              const bands = [];
              let tn;
              while ((tn = walker.nextNode())) {
                if (!tn.nodeValue || !tn.nodeValue.trim()) continue;
                const range = document.createRange();
                range.selectNodeContents(tn);
                for (const rect of range.getClientRects()) {
                  if (rect.width < 0.5 || rect.height < 0.5) continue;
                  const midY = (rect.top + rect.bottom) / 2;
                  let matched = null;
                  for (const band of bands) {
                    if (Math.abs(band.midY - midY) <= Math.max(6, Math.min(band.height, rect.height) * 0.55)) {
                      matched = band;
                      break;
                    }
                  }
                  if (!matched) bands.push({ midY, height: rect.height });
                }
              }
              return bands.length;
            };
            const titles = [...list.querySelectorAll('.chapter-preview strong')];
            if (titles.length !== 4) errs.push(`@ ${w}px #part/part-3 應有 4 張卡片，實際 ${titles.length}`);
            for (const titleEl of titles) {
              const lines = countTextLines(titleEl);
              if (lines > limit) {
                errs.push(`@ ${w}px .chapter-preview strong 行數=${lines} > ${limit} ("${titleEl.innerText.trim().slice(0, 48)}")`);
              }
            }
            return errs;
          }, { w: vp.width, limit: maxLines });
          failures.push(...part3Check);
        }
      } finally {
        failures.push(...runtimeErrors);
        await context.close();
      }
      record('分部頁 #part/part-3 EN 卡片標題行數門禁 (1280/1440/390)', failures);
    }

    // 5. 執行期 900 字重禁用檢驗 + litho-amber 全站主題切換一致性（含 SVG 開場圖與晶圓）
    for (const lang of ['zh', 'en']) {
      const { context, page, runtimeErrors } = await openIsolatedContext(browser, rootUrl, { lang, viewport: { width: 1440, height: 900 } });
      const failures = [];
      try {
        // 5A. 執行期禁用 900 / SKH Heading 元素掃描
        const auditRoutes = [
          ['#home', ['.fab-station b', '.part-card-chapters b', '#route-home h3', '.home-ask-list strong', '.footer-brand-name']],
          ['#explore', ['.scenario-number', '#route-explore h1', '#route-explore h3', '#explore-slot .fab-flow-strip span']],
          ['#part/part-2', ['.part-entry h1']],
          ['#glossary', ['.is-glossary .glossary-page h1', '.glossary-group::before']],
          ['#ch04', ['.headline-number', '.chapter-key-takeaways li::before', '#chapterPagerEnd .nav-title']]
        ];
        for (const [hash, selectors] of auditRoutes) {
          await page.goto(`${rootUrl}${hash}`, { waitUntil: 'networkidle' });
          await waitRouteReady(page, hash);
          const fontAudit = await page.evaluate(sels => {
            const errs = [];
            for (const sel of sels) {
              const [baseSel, pseudo] = sel.split('::');
              const els = document.querySelectorAll(baseSel);
              if (!els.length) continue;
              for (const el of els) {
                const cs = pseudo ? getComputedStyle(el, `::${pseudo}`) : getComputedStyle(el);
                const fw = Number(cs.fontWeight);
                const leadFont = cs.fontFamily.split(',')[0].replace(/["']/g, '').trim();
                if (fw >= 900) {
                  errs.push(`${sel} 的 fontWeight=${fw}（禁止 >= 900）`);
                  break;
                }
                if (/^SKH Heading/i.test(leadFont)) {
                  errs.push(`${sel} 仍使用 SKH Heading (${leadFont})`);
                  break;
                }
              }
            }
            return errs;
          }, selectors);
          for (const e of fontAudit) failures.push(`${hash}: ${e}`);
        }

        // 5B. light vs litho-amber 主題切換驗證
        await page.goto(`${rootUrl}#home`, { waitUntil: 'networkidle' });
        await waitRouteReady(page, '#home');
        const lightHomeSnapshot = await page.evaluate(() => {
          const rootCs = getComputedStyle(document.documentElement);
          const waferShapes = [...document.querySelectorAll('.home-wafer > svg :is(circle, path, rect, line)')]
            .map(el => {
              const cs = getComputedStyle(el);
              return `${cs.stroke}|${cs.fill}`;
            });
          return {
            paper: rootCs.getPropertyValue('--opener-paper').trim(),
            panel: rootCs.getPropertyValue('--opener-panel').trim(),
            waferStrokeToken: rootCs.getPropertyValue('--opener-home-wafer-stroke').trim(),
            waferShapePaints: waferShapes
          };
        });

        await page.locator('#headerSettingsBtn').click();
        await page.locator('#headerSettingsPanel .theme-btn[data-theme="litho-amber"]').click();
        await page.waitForFunction(() => document.documentElement.getAttribute('data-theme') === 'litho-amber');
        await page.waitForTimeout(80);

        const amberHomeCheck = await page.evaluate(lightSnap => {
          const errs = [];
          const rootCs = getComputedStyle(document.documentElement);
          const waferStrokeToken = rootCs.getPropertyValue('--opener-home-wafer-stroke').trim();
          const waferSvg = document.querySelector('.home-wafer > svg');
          const waferShapePaints = waferSvg
            ? [...waferSvg.querySelectorAll(':is(circle, path, rect, line)')].map(el => {
              const cs = getComputedStyle(el);
              return `${cs.stroke}|${cs.fill}`;
            })
            : [];

          if (!waferStrokeToken) errs.push('litho-amber 缺少 --opener-home-wafer-stroke token');
          else if (waferStrokeToken === lightSnap.waferStrokeToken) {
            errs.push(`切換 litho-amber 後 --opener-home-wafer-stroke 未更新 (${waferStrokeToken})`);
          }
          if (!waferSvg || !/--opener-home-wafer-/.test(waferSvg.innerHTML)) {
            errs.push('.home-wafer > svg 未使用 --opener-home-wafer-* token');
          }
          const paintChanged = waferShapePaints.some((val, idx) => val !== lightSnap.waferShapePaints[idx]);
          if (!paintChanged) {
            errs.push('.home-wafer svg 圖形計算色未隨 litho-amber 更新');
          }

          return {
            errs,
            surfaces: [
              ['body', getComputedStyle(document.body).backgroundColor],
              ['.home-ask', getComputedStyle(document.querySelector('.home-ask')).backgroundColor],
              ['.part-card', getComputedStyle(document.querySelector('#home-slot .part-card')).backgroundColor]
            ]
          };
        }, lightHomeSnapshot);

        failures.push(...amberHomeCheck.surfaces.flatMap(([lbl, bg]) => {
          const lum = getRelativeLuminanceFromCss(bg);
          return lum === null || lum < 0.70 ? [`litho-amber #home ${lbl} 明度過低 (${bg}, lum=${lum?.toFixed(3)})`] : [];
        }));
        failures.push(...amberHomeCheck.errs);

        // #ch04 在 litho-amber 下驗證 --opener-paper / --opener-panel 與開場 SVG 更新
        await page.goto(`${rootUrl}#ch04`, { waitUntil: 'networkidle' });
        await waitRouteReady(page, '#ch04');

        const amberCh04Check = await page.evaluate(lightSnap => {
          const errs = [];
          const rootCs = getComputedStyle(document.documentElement);
          const paper = rootCs.getPropertyValue('--opener-paper').trim();
          const panel = rootCs.getPropertyValue('--opener-panel').trim();

          if (!paper || paper === lightSnap.paper) {
            errs.push(`litho-amber #ch04 --opener-paper 未更新 (light=${lightSnap.paper}, amber=${paper})`);
          }
          if (!panel || panel === lightSnap.panel) {
            errs.push(`litho-amber #ch04 --opener-panel 未更新 (light=${lightSnap.panel}, amber=${panel})`);
          }

          const openerSvg = document.querySelector('.opener-art > svg');
          if (!openerSvg) {
            errs.push('litho-amber #ch04 缺少 .opener-art > svg');
          } else {
            const usesOpenerToken = /var\(--opener-/.test(openerSvg.innerHTML);
            if (!usesOpenerToken) errs.push('#ch04 開場 SVG 未使用 var(--opener-*) 主題色票');
            const themedNodes = [...openerSvg.querySelectorAll('[fill*="var(--opener-"], [stroke*="var(--opener-"]')];
            if (!themedNodes.length) {
              errs.push('#ch04 開場 SVG 找不到套用 var(--opener-*) 的元素');
            }
          }

          const surfaceColors = [
            ['.chapter-key-takeaways', document.querySelector('.chapter-key-takeaways')],
            ['.article-body .callout-glossary', document.querySelector('.article-body .callout-glossary')],
            ['.article-body .callout-knowhow', document.querySelector('.article-body .callout-knowhow')]
          ]
            .filter(([, el]) => Boolean(el))
            .map(([lbl, el]) => [lbl, getComputedStyle(el).backgroundColor]);

          return { errs, surfaceColors };
        }, lightHomeSnapshot);

        failures.push(...amberCh04Check.errs);
        failures.push(...amberCh04Check.surfaceColors.flatMap(([lbl, bg]) => {
          const lum = getRelativeLuminanceFromCss(bg);
          return lum === null || lum < 0.70 ? [`litho-amber #ch04 ${lbl} 明度過低 (${bg}, lum=${lum?.toFixed(3)})`] : [];
        }));
      } finally {
        failures.push(...runtimeErrors);
        await context.close();
      }
      record(`字重禁令與 litho-amber 雙主題一致性 (${lang.toUpperCase()})`, failures);
    }
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }

  console.log('\n=== v4.0 Phase 1 驗收總結 ===');
  for (const row of summaryRows) {
    console.log(`- [${row.ok ? 'PASS' : 'FAIL'}] ${row.name}${row.detail ? ` (${row.detail})` : ''}`);
  }

  if (allFailures.length > 0) {
    console.error(`\n共發現 ${allFailures.length} 項驗收失敗。`);
    process.exit(1);
  }
  console.log('\n[PASS] v4.0 Phase 1 靜態與瀏覽器驗收門禁 100% 通過！');
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
