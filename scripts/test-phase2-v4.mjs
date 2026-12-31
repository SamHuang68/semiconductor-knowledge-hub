/**
 * test-phase2-v4.mjs
 *
 * Semiconductor Knowledge Hub v4.0 Phase 2 (Batch 2) 靜態契約與 Playwright 黑盒回歸測試：
 * 1. 靜態 CSS 與模組契約（R4 / R2 / R3）：
 *    - `labs.css` 與 `home.css` 完整包入 `@layer`，`labs.css` 零 `!important`、零深色模式、僅採 Track B 標題（700）
 *    - `data/term-linker.js`：`meaningZh`/`meaningEn` 索引正確、多章節 `chapterIdsFromField` 不截斷、雙語懸浮卡零硬編碼色碼
 *    - `data/notebook-manager.js`：`getChapterNote` 回傳字串、空白筆記不產生空標題、`QuotaExceededError` 安全
 *    - `learning-state.js`：`skh-learning-backup-v1` 匯出不含 `semi_preferred_lang`、匯入阻擋原型污染與無效格式
 * 2. `#labs` 總覽、四處入口與 21 互動模組（R1 / R4，中英雙語 + 雙主題）：
 *    - Header / Sidebar Rail / Sidebar Panel / Home CTA / Footer 皆可達 `#labs`
 *    - 1280×800 頁首維持單列 <= 64px、1440×900 首屏 `#fabFlowDetail` 不溢位
 *    - 21 座模擬器（19 領域模擬器 + 單位換算器 + SPC 訊號實驗室）皆可切換、調整參數、輸出無 `NaN`/`undefined`/`[object Object]`、無未在地化枚舉、SVG `<text>` >= 12px、無水平溢位
 *    - `#labs/tools` 索引 28 章速算器 / OCAP / 快測與 8 大領域掌握度；`#labs/topology` 渲染 28 可點擊節點與即時狀態
 * 3. `#searchModal` 工具整合與 `inert` 安全啟動（R1）
 * 4. 行話語音朗讀與 `#glossary`「現場行話（43 筆）」分頁（R2）
 * 5. 學習狀態統一持久化、>= 70% 已讀門檻、筆記抽屜、安全跨標籤三色螢光、術語懸浮卡、錯題複習、`#homeContinueBar` 4 指標與 JSON 備份（R2 / R3）
 * 6. OCAP 實戰演練模式（View + Drill Mode、4 階段風險儀表、結算持久化與客製化 8D 報告）（R3 / R4）
 *
 * 用法：node scripts/build-site.mjs && node scripts/test-phase2-v4.mjs
 */

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveBrowserLaunchOptions, resolvePlaywrightPackage } from './playwright-launch.mjs';
import { startStaticServer } from './static-server.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');

const HAN_RE = /\p{Script=Han}/u;

// ---------------------------------------------------------------------------
// A. 靜態 CSS 與模組單元契約檢查
// ---------------------------------------------------------------------------
function stripCssComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' '));
}

function parseTopLevelCss(css) {
  const clean = stripCssComments(css);
  const items = [];
  let i = 0;
  while (i < clean.length) {
    while (i < clean.length && /\s/.test(clean[i])) i++;
    if (i >= clean.length) break;
    const braceIdx = clean.indexOf('{', i);
    const semiIdx = clean.indexOf(';', i);
    if (semiIdx !== -1 && (braceIdx === -1 || semiIdx < braceIdx)) {
      items.push({ type: 'statement', header: clean.slice(i, semiIdx + 1).trim() });
      i = semiIdx + 1;
      continue;
    }
    if (braceIdx === -1) {
      items.push({ type: 'trailing', header: clean.slice(i).trim() });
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

async function runStaticAndModuleChecks() {
  const failures = [];

  // 1. labs.css 與 home.css CSS 門禁
  for (const file of ['labs.css', 'home.css']) {
    const raw = readFileSync(resolve(ROOT, file), 'utf8').replace(/\r\n/g, '\n');
    const clean = stripCssComments(raw);
    if (/!important\b/i.test(clean)) {
      failures.push(`${file} 不得包含 !important`);
    }
    if (/\[data-theme\s*=\s*["']dark["']\]/i.test(clean)) {
      failures.push(`${file} 不可定義 dark 主題`);
    }
    const top = parseTopLevelCss(raw);
    let layerCount = 0;
    for (const item of top) {
      if (item.type === 'block' && /^@layer\s+(tokens|base|components|pages|utilities)\b/i.test(item.header)) {
        layerCount++;
      } else if (item.type === 'statement' && /^@(layer|charset|import)\b/i.test(item.header)) {
        // allowed
      } else {
        failures.push(`${file} 出現未包入 @layer 的頂層內容: "${item.header.slice(0, 60)}"`);
      }
    }
    if (layerCount === 0) failures.push(`${file} 缺少 @layer 區塊`);
  }

  const labsCssClean = stripCssComments(readFileSync(resolve(ROOT, 'labs.css'), 'utf8'));
  if (/--ds-font-heading|SKH Heading|font-weight\s*:\s*900\b/i.test(labsCssClean)) {
    failures.push('labs.css 不得使用 SKH Heading 或 font-weight: 900（須全數採用 Track B 700）');
  }

  // 2. term-linker.js / notebook-manager.js / learning-state.js 單元契約（使用隔離記憶體 localStorage）
  const mem = new Map();
  globalThis.localStorage = {
    getItem: k => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => mem.set(k, String(v)),
    removeItem: k => mem.delete(k),
    clear: () => mem.clear()
  };

  const termLinker = await import('../data/term-linker.js');
  const jargonInfo = termLinker.lookupTerm('投片（Wafer Start）');
  if (!jargonInfo || !jargonInfo.meaningZh || !jargonInfo.meaningEn || !jargonInfo.descZh || !jargonInfo.descEn) {
    failures.push('term-linker.js lookupTerm("投片（Wafer Start）") 缺少 meaningZh/meaningEn 或 descZh/descEn');
  }
  const multiCh = termLinker.getRelatedChaptersForTerm('Alignment Mark');
  if (!Array.isArray(multiCh) || multiCh.length < 2) {
    failures.push(`term-linker.js getRelatedChaptersForTerm("Alignment Mark") 應解析多章節（實測 ${JSON.stringify(multiCh)}）`);
  }
  const popZh = termLinker.renderTermPopoverHtml(jargonInfo, 'zh');
  const popEn = termLinker.renderTermPopoverHtml(jargonInfo, 'en');
  if (!popZh.includes('半導體術語速覽') || !popEn.includes('SEMICONDUCTOR GLOSSARY')) {
    failures.push('term-linker.js renderTermPopoverHtml 標題雙語未正確本地化');
  }
  if (/#ffffff|#0284c7|#1e293b/i.test(popZh + popEn)) {
    failures.push('term-linker.js renderTermPopoverHtml 仍殘留硬編碼 hex 色碼');
  }
  if (HAN_RE.test(popEn)) {
    failures.push('term-linker.js renderTermPopoverHtml(en) 出現漢字殘留');
  }

  const nb = await import('../data/notebook-manager.js');
  mem.clear();
  nb.saveChapterNote('ch04', '  Cleanroom test note  ');
  const noteVal = nb.getChapterNote('ch04');
  if (typeof noteVal !== 'string' || noteVal !== 'Cleanroom test note') {
    failures.push(`notebook-manager.js getChapterNote 應回傳純字串，實測 ${JSON.stringify(noteVal)}`);
  }
  mem.clear();
  mem.set('semi_user_chapter_notes', '{}');
  const emptyMd = nb.exportNotebookToMarkdown('zh');
  if (emptyMd.includes('## 章節實務研習筆記')) {
    failures.push('notebook-manager.js 空白筆記不應輸出章節標題');
  }

  const ls = await import('../learning-state.js');
  mem.clear();
  mem.set('semi_preferred_lang', 'en');
  ls.markChapterRead('ch04');
  ls.recordQuizResult('ch04', { score: 3, total: 4, wrongIndices: [1] });
  const backupJson = ls.exportAllLearningData();
  const parsed = JSON.parse(backupJson);
  if (parsed.schema !== 'skh-learning-backup-v1' || !parsed.data || 'semi_preferred_lang' in parsed.data) {
    failures.push('learning-state.js exportAllLearningData schema 異常或意外包含 semi_preferred_lang');
  }
  const badSchemaRes = ls.importAllLearningData(JSON.stringify({ schema: 'wrong', data: {} }));
  const protoRes = ls.importAllLearningData('{"schema":"skh-learning-backup-v1","data":{"__proto__":{"polluted":true}}}');
  if (badSchemaRes.ok || protoRes.ok) {
    failures.push('learning-state.js importAllLearningData 未阻擋無效 schema 或原型污染');
  }
  mem.clear();
  const restoreRes = ls.importAllLearningData(backupJson);
  if (!restoreRes.ok || !ls.isChapterRead('ch04') || ls.getQuizRecords().ch04?.bestScore !== 3) {
    failures.push('learning-state.js importAllLearningData 還原資料失敗');
  }

  // 3. signal_reading 獨立英文渲染在 semi_preferred_lang === 'zh' 時不得夾雜漢字
  mem.set('semi_preferred_lang', 'zh');
  const { renderSimulatorBody } = await import('../labs-simulators.js');
  const { renderSignalLab } = await import('../signal-reading.js');
  const sigEnHtml = renderSimulatorBody('signal_reading', 'en') + renderSignalLab('en');
  if (HAN_RE.test(sigEnHtml)) {
    failures.push('renderSimulatorBody("signal_reading", "en") / renderSignalLab("en") 在 zh 環境下殘留漢字');
  }

  return failures;
}

// ---------------------------------------------------------------------------
// 瀏覽器測試輔助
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

async function openIsolatedContext(browser, rootUrl, { lang = 'zh', theme = 'light', viewport = { width: 1440, height: 900 }, seedStorage = {} } = {}) {
  const context = await browser.newContext({ viewport, reducedMotion: 'reduce', serviceWorkers: 'block' });
  await context.addInitScript(([l, th, seed]) => {
    if (location.protocol !== 'http:') return;
    localStorage.setItem('semi_preferred_lang', l);
    localStorage.setItem('semi_preferred_theme', th);
    for (const [k, v] of Object.entries(seed)) {
      localStorage.setItem(k, v);
    }
    // Stub Web Speech API so speech buttons are observable deterministically
    window.__SKH_SPOKEN = [];
    window.SpeechSynthesisUtterance = function (text) {
      this.text = text;
      this.lang = 'en-US';
      this.rate = 1;
      this.onend = null;
      this.onerror = null;
    };
    try {
      Object.defineProperty(window, 'speechSynthesis', {
        configurable: true,
        value: {
          cancel() {},
          speak(utt) {
            window.__SKH_SPOKEN.push({ text: utt.text, lang: utt.lang });
            setTimeout(() => utt.onend?.(), 10);
          }
        }
      });
    } catch {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel = () => {};
        window.speechSynthesis.speak = utt => {
          window.__SKH_SPOKEN.push({ text: utt.text, lang: utt.lang });
          setTimeout(() => utt.onend?.(), 10);
        };
      }
    }
  }, [lang, theme, seedStorage]);

  const page = await context.newPage();
  page.setDefaultTimeout(15000);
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
    runtimeErrors.push(`console.error: ${text.slice(0, 180)}`);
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

async function waitLabsReady(page) {
  await page.waitForFunction(() => Boolean(document.querySelector('#labsWorkbench')));
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(80);
}

async function waitChapterReady(page, chId) {
  await page.waitForFunction(id => {
    const active = document.querySelector(`.chapter-nav-link.is-active[data-ch-id="${id}"]`);
    const body = document.getElementById(`body-${id}`);
    return Boolean(active && body && body.innerText.trim().length > 100);
  }, chId);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(100);
}

async function checkVisibleEnPurity(page, scopeSelector = 'body') {
  return page.evaluate(sel => {
    const root = document.querySelector(sel);
    if (!root) return [`找不到元素 ${sel}`];
    const hanRe = /\p{Script=Han}/u;
    const leaks = [];
    const isVisible = el => {
      if (!el || el.nodeType !== 1) return false;
      if (el.closest('[hidden], [aria-hidden="true"], template, script, style')) return false;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return false;
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    };
    const isExempt = el => Boolean(
      el.closest('.lang-btn[data-lang="zh"]') ||
      el.closest('a[lang="zh-Hant"], a[hreflang="zh-Hant"]') ||
      el.closest('.article-body .callout-glossary')
    );

    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let tn;
    while ((tn = walker.nextNode())) {
      const txt = (tn.nodeValue || '').trim();
      if (!txt || !hanRe.test(txt)) continue;
      const el = tn.parentElement;
      if (!isVisible(el) || isExempt(el)) continue;
      leaks.push(`EN 殘留漢字: "${txt.slice(0, 80)}"`);
    }
    root.querySelectorAll('svg').forEach(svg => {
      if (!isVisible(svg) || isExempt(svg)) return;
      svg.querySelectorAll('text, tspan').forEach(tNode => {
        const txt = (tNode.textContent || '').trim();
        if (txt && hanRe.test(txt)) leaks.push(`EN SVG 殘留漢字: "${txt.slice(0, 80)}"`);
      });
    });
    return [...new Set(leaks)];
  }, scopeSelector);
}

async function checkLabsStageIntegrity(page, simId, lang) {
  return page.evaluate(({ id, currentLang }) => {
    const errs = [];
    const stage = document.getElementById('labsStageBody');
    if (!stage) return [`${id}: 缺少 #labsStageBody`];

    const rawText = stage.innerText || '';
    if (/\bNaN\b/.test(rawText)) errs.push(`${id}: 輸出出現 NaN`);
    if (/\bundefined\b/.test(rawText)) errs.push(`${id}: 輸出出現 undefined`);
    if (/\[object Object\]/.test(rawText)) errs.push(`${id}: 輸出出現 [object Object]`);

    if (document.documentElement.scrollWidth > window.innerWidth + 1) {
      errs.push(`${id}: 發生水平溢位 (${document.documentElement.scrollWidth} > ${window.innerWidth})`);
    }

    // 檢查未在地化的原始資料枚舉（不論中英文皆不可原樣印出）
    const leakedRawEnums = [
      'NORMAL_STEADY',
      'CRITICAL_ALARM',
      'behind_schedule',
      'on_track',
      'ahead_of_schedule',
      'Smile (凸)',
      'Cry (凹)',
      'Flat (平坦)'
    ];
    for (const bad of leakedRawEnums) {
      if (rawText.includes(bad)) {
        errs.push(`${id} (${currentLang}): 未在地化原始枚舉 "${bad}"`);
      }
    }

    if (currentLang === 'zh') {
      const zhBanned = [
        'Nominal Steady',
        'Critical Alarm',
        'Negligible',
        'Moderate Risk',
        'Critical Void Risk',
        'Linear (Reaction-Limited)',
        'Parabolic (Diffusion-Limited)',
        'Behind Schedule',
        'On Track',
        'Nelson Rule'
      ];
      for (const bad of zhBanned) {
        if (rawText.includes(bad)) {
          errs.push(`${id} (zh): 中文模式漏出未翻譯英文枚舉 "${bad}"`);
        }
      }
    }

    // 檢查所有可見 SVG 的螢幕實際字級 >= 12px
    stage.querySelectorAll('svg').forEach((svg, sIdx) => {
      const rect = svg.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      svg.querySelectorAll('text, tspan').forEach(node => {
        const txt = (node.textContent || '').trim();
        if (!txt) return;
        const cs = getComputedStyle(node);
        if (cs.display === 'none' || cs.visibility === 'hidden') return;
        const m = node.getScreenCTM?.();
        const scale = m ? Math.hypot(m.a, m.b) : 1;
        const screenPx = parseFloat(cs.fontSize) * scale;
        if (screenPx < 11.95) {
          errs.push(`${id} SVG#${sIdx} 文字 "${txt.slice(0, 24)}" 螢幕字級 ${screenPx.toFixed(1)}px < 12px`);
        }
      });
    });

    return errs;
  }, { id: simId, currentLang: lang });
}

// ---------------------------------------------------------------------------
// 主測試流程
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

  // A. 靜態門禁與模組單元契約
  const staticFailures = await runStaticAndModuleChecks();
  record('A. 靜態 CSS @layer/0 !important 與 term-linker/notebook/learning-state 契約', staticFailures);

  const { chromium } = resolvePlaywrightPackage();
  const { server, rootUrl } = await startStaticServer();
  const browser = await chromium.launch(resolveBrowserLaunchOptions());

  try {
    // B. #labs 導覽入口、頁首單列與首屏幾何（ZH & EN）
    for (const lang of ['zh', 'en']) {
      const { context, page, runtimeErrors } = await openIsolatedContext(browser, rootUrl, { lang, viewport: { width: 1440, height: 900 } });
      const failures = [];
      try {
        await page.goto(`${rootUrl}#home`, { waitUntil: 'networkidle' });
        await page.waitForFunction(() => Boolean(document.querySelector('#home-fab-flow .fab-station')));

        const homeChecks = await page.evaluate(() => {
          const errs = [];
          const selectors = [
            ['Header nav', '.header-nav a[data-route-link="labs"][href="#labs"]'],
            ['Sidebar rail', 'a.sidebar-rail-btn[data-route-link="labs"][href="#labs"]'],
            ['Sidebar panel', '#sidebarPanel a[data-route-link="labs"][href="#labs"]'],
            ['Home CTA', '.home-actions a[data-route-link="labs"][href="#labs"]'],
            ['Footer', '.footer-links a[data-route-link="labs"][href="#labs"]']
          ];
          for (const [label, sel] of selectors) {
            if (!document.querySelector(sel)) errs.push(`缺少 #labs 入口 (${label})`);
          }
          const detail = document.getElementById('fabFlowDetail');
          if (!detail || detail.getBoundingClientRect().bottom > 900.5) {
            errs.push(`1440×900 首屏 #fabFlowDetail 超出底線 (${Math.round(detail?.getBoundingClientRect().bottom || 0)}px)`);
          }
          return errs;
        });
        failures.push(...homeChecks);

        // 1280×800 頁首單列高度 <= 64px
        await page.setViewportSize({ width: 1280, height: 800 });
        await page.waitForTimeout(80);
        const headerH = await page.evaluate(() => document.querySelector('.app-header')?.getBoundingClientRect().height || 0);
        if (headerH > 64.5 || headerH <= 0) {
          failures.push(`1280×800 .app-header 高度異常: ${Math.round(headerH)}px`);
        }

        // 點擊 Home CTA 進入 #labs
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.locator('.home-actions a[data-route-link="labs"]').click();
        await waitLabsReady(page);

        const labsShell = await page.evaluate(() => {
          const errs = [];
          const h1 = document.querySelector('#labsWorkbench h1');
          if (!h1) errs.push('缺少 #labsWorkbench h1');
          else {
            const cs = getComputedStyle(h1);
            if (Number(cs.fontWeight) === 900 || /SKH Heading/i.test(cs.fontFamily)) {
              errs.push(`#labs h1 誤用 900/SKH Heading (weight=${cs.fontWeight}, family=${cs.fontFamily})`);
            }
          }
          const tabs = [...document.querySelectorAll('.labs-tab-btn')].map(b => b.dataset.labsTab);
          if (tabs.join(',') !== 'simulators,tools,topology,notebook') {
            errs.push(`#labs 分頁列異常: ${tabs.join(',')}`);
          }
          if (document.documentElement.scrollWidth > window.innerWidth + 1) {
            errs.push(`#labs 1440px 水平溢位`);
          }
          return errs;
        });
        failures.push(...labsShell);

        if (lang === 'en') {
          failures.push(...(await checkVisibleEnPurity(page, '#labsWorkbench')));
        }
      } finally {
        failures.push(...runtimeErrors);
        await context.close();
      }
      record(`B. #labs 五處入口、1280 頁首與總覽 (${lang.toUpperCase()})`, failures);
    }

    // C. 全數 21 互動工程模擬器（R1 + R4）：分類篩選、全部 21 模組載入＋互動＋無錯＋SVG>=12px、雙主題淡色確認
    {
      const { LABS_SIMULATORS } = await import('../labs-catalog.js');
      const failures = [];
      const { context, page, runtimeErrors } = await openIsolatedContext(browser, rootUrl, { lang: 'zh', viewport: { width: 1440, height: 900 } });
      try {
        await page.goto(`${rootUrl}#labs`, { waitUntil: 'networkidle' });
        await waitLabsReady(page);

        if (LABS_SIMULATORS.length !== 21) {
          failures.push(`LABS_SIMULATORS 應為 21 筆，實際 ${LABS_SIMULATORS.length}`);
        }

        // 測試分類篩選膠囊
        const allCardsCount = await page.locator('#labsSimGrid .labs-sim-card').count();
        if (allCardsCount !== 21) failures.push(`#labsSimGrid 應呈現 21 張模擬器卡片，實際 ${allCardsCount}`);
        await page.locator('[data-labs-cat="litho"]').click();
        const lithoCount = await page.locator('#labsSimGrid .labs-sim-card').count();
        if (lithoCount < 2 || lithoCount >= 21) failures.push(`微影分類篩選結果異常: ${lithoCount}`);
        await page.locator('[data-labs-cat="all"]').click();

        // 逐一載入並操作全部 21 個模擬器模組
        for (const sim of LABS_SIMULATORS) {
          await page.locator(`[data-select-sim="${sim.id}"]`).click();
          await page.waitForFunction(id => {
            const btn = document.querySelector(`[data-select-sim="${id}"]`);
            return Boolean(btn?.classList.contains('is-active') && document.querySelector('#labsStageBody'));
          }, sim.id);

          failures.push(...(await checkLabsStageIntegrity(page, sim.id, 'zh')));

          // 實際操作每個模擬器控制項（驗證互動重算後仍無錯、無 NaN）
          if (sim.id === 'signal_reading') {
            await page.locator('#labsStageBody [data-signal-example="single"]').click();
            await page.locator('#labsStageBody #signalPrevious').click();
            await page.locator('#labsStageBody #signalNext').click();
            const badgeTxt = await page.locator('#labsSignalBadge').innerText();
            if (!/2\/3|3\/3/.test(badgeTxt)) failures.push(`signal_reading 點擊範例後練習徽章未更新: "${badgeTxt}"`);
          } else {
            const mutated = await page.evaluate(() => {
              const body = document.getElementById('labsStageBody');
              if (!body) return false;
              const select = body.querySelector('select[data-sim-field]');
              if (select && select.options.length > 1) {
                select.selectedIndex = (select.selectedIndex + 1) % select.options.length;
                select.dispatchEvent(new Event('change', { bubbles: true }));
                return true;
              }
              const range = body.querySelector('input[type="range"][data-sim-field]');
              if (range) {
                const max = Number(range.max);
                const min = Number(range.min);
                const cur = Number(range.value);
                range.value = String(cur === max ? min : max);
                range.dispatchEvent(new Event('input', { bubbles: true }));
                return true;
              }
              const simSet = body.querySelector('[data-sim-set]:not(.is-active)');
              if (simSet) {
                simSet.click();
                return true;
              }
              const actionBtn = body.querySelector('[data-sim-action]:not(:disabled)');
              if (actionBtn) {
                actionBtn.click();
                return true;
              }
              return false;
            });
            if (!mutated) failures.push(`${sim.id}: 找不到可互動控制項`);
            failures.push(...(await checkLabsStageIntegrity(page, `${sim.id}(mutated)`, 'zh')));
          }
        }

        // 390×844 行動端無水平溢位與 SVG >= 12px 抽驗
        await page.setViewportSize({ width: 390, height: 844 });
        for (const id of ['litho_kinetics', 'opc_demo', 'defect_patterns', 'wat_parametric', 'imc_growth']) {
          await page.goto(`${rootUrl}#labs/sim/${id}`, { waitUntil: 'networkidle' });
          await waitLabsReady(page);
          failures.push(...(await checkLabsStageIntegrity(page, `${id}@390px`, 'zh')));
        }

        // 回歸測試 1：defect_patterns 全部 16 種圖譜 SVG 文字不得超出容器/viewBox 邊界
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.goto(`${rootUrl}#labs/sim/defect_patterns`, { waitUntil: 'networkidle' });
        await waitLabsReady(page);
        const tileCount = await page.locator('#labsStageBody .labs-pattern-tile').count();
        if (tileCount !== 16) {
          failures.push(`defect_patterns 應有 16 張圖譜按鈕，實測 ${tileCount}`);
        }
        for (let idx = 0; idx < tileCount; idx++) {
          await page.locator('#labsStageBody .labs-pattern-tile').nth(idx).click();
          const clipErrs = await page.evaluate(tileIdx => {
            const svg = document.querySelector('#labsStageBody .labs-svg-scroll svg'); // 第一個 svg 是按鈕上的小圖
            if (!svg) return [`defect_patterns[${tileIdx}] 缺少 svg`];
            const sr = svg.getBoundingClientRect();
            const errs = [];
            svg.querySelectorAll('text, tspan').forEach(node => {
              if (!(node.textContent || '').trim()) return;
              const r = node.getBoundingClientRect();
              if (r.width <= 0 || r.height <= 0) return;
              if (r.left < sr.left - 1 || r.right > sr.right + 1 || r.top < sr.top - 1 || r.bottom > sr.bottom + 1) {
                errs.push(`defect_patterns[${tileIdx}] SVG 文字 "${node.textContent.trim().slice(0, 24)}" 裁切超出邊界`);
              }
            });
            return errs;
          }, idx);
          failures.push(...clipErrs);
        }

        // 回歸測試 2：imc_growth 極端老化條件 (bumpHeightUm=5, tempC=250, agingHours=1000) SVG 文字零重疊
        await page.goto(`${rootUrl}#labs/sim/imc_growth`, { waitUntil: 'networkidle' });
        await waitLabsReady(page);
        await page.evaluate(() => {
          const setRange = (id, val) => {
            const el = document.getElementById(id);
            if (!el) return;
            el.value = String(val);
            el.dispatchEvent(new Event('input', { bubbles: true }));
          };
          setRange('simCtrl_bumpHeightUm', 5);
          setRange('simCtrl_tempC', 250);
          setRange('simCtrl_agingHours', 1000);
        });
        const imcOverlapErrs = await page.evaluate(() => {
          const svg = document.querySelector('#labsStageBody svg');
          if (!svg) return ['imc_growth 缺少 svg'];
          const rects = [];
          svg.querySelectorAll('text').forEach(t => {
            const txt = (t.textContent || '').trim();
            if (!txt) return;
            const r = t.getBoundingClientRect();
            if (r.width > 0 && r.height > 0) rects.push({ txt, r });
          });
          const errs = [];
          for (let i = 0; i < rects.length; i++) {
            for (let j = i + 1; j < rects.length; j++) {
              const a = rects[i].r;
              const b = rects[j].r;
              const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left);
              const oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
              if (ox > 1 && oy > 1) {
                errs.push(`imc_growth 極端條件文字重疊: "${rects[i].txt}" 與 "${rects[j].txt}" (${Math.round(ox)}×${Math.round(oy)}px)`);
              }
            }
          }
          return errs;
        });
        failures.push(...imcOverlapErrs);

        // 回歸測試 3：unit_converter 輸入數字時保留 #simCtrl_value 焦點並即時更新 KPI
        await page.goto(`${rootUrl}#labs/unit`, { waitUntil: 'networkidle' });
        await waitLabsReady(page);
        const beforeUnitKpi = await page.locator('#unitConverterResults .labs-kpi-value').first().innerText();
        await page.locator('#simCtrl_value').focus();
        await page.keyboard.press('Control+a');
        await page.keyboard.type('2500');
        const unitCheck = await page.evaluate(() => ({
          activeId: document.activeElement?.id || '',
          kpi: document.querySelector('#unitConverterResults .labs-kpi-value')?.textContent?.trim() || ''
        }));
        if (unitCheck.activeId !== 'simCtrl_value' || !unitCheck.kpi || unitCheck.kpi === beforeUnitKpi.trim() || /NaN/i.test(unitCheck.kpi)) {
          failures.push(`unit_converter 輸入 2500 後焦點或 KPI 異常: before=${beforeUnitKpi.trim()}, after=${JSON.stringify(unitCheck)}`);
        }

        // 回歸測試 4：signal_reading 展開 <details class="signal-explanation"> 後觸發練習仍維持展開
        await page.goto(`${rootUrl}#labs/sim/signal_reading`, { waitUntil: 'networkidle' });
        await waitLabsReady(page);
        await page.locator('#labsStageBody details.signal-explanation > summary').click();
        await page.locator('#labsStageBody [data-signal-example="single"]').click();
        const sigDetailsOpen = await page.evaluate(() => Boolean(document.querySelector('#labsStageBody details.signal-explanation')?.open));
        if (!sigDetailsOpen) {
          failures.push('signal_reading 觸發訊號練習後 <details class="signal-explanation"> 意外收合');
        }
      } finally {
        failures.push(...runtimeErrors);
        await context.close();
      }

      // 英文模式 + litho-amber 主題抽驗代表性模組與所有枚舉轉換器
      const enMods = [
        'unit_converter', 'opc_demo', 'oxidation_kinetics', 'film_stress',
        'contamination_monitor', 'defect_patterns', 'wat_parametric', 'wlr_reliability',
        'warpage_sim', 'fab_facilities', 'fab_dispatching', 'imc_growth', 'signal_reading'
      ];
      const enCtx = await openIsolatedContext(browser, rootUrl, { lang: 'en', theme: 'litho-amber', viewport: { width: 1440, height: 900 } });
      try {
        for (const id of enMods) {
          await enCtx.page.goto(`${rootUrl}#labs/sim/${id}`, { waitUntil: 'networkidle' });
          await waitLabsReady(enCtx.page);
          failures.push(...(await checkLabsStageIntegrity(enCtx.page, id, 'en')));
          failures.push(...(await checkVisibleEnPurity(enCtx.page, '#labsWorkbench')));
        }
        const bgColor = await enCtx.page.evaluate(() => getComputedStyle(document.querySelector('#labsSimStage')).backgroundColor);
        const lum = getRelativeLuminanceFromCss(bgColor);
        if (lum === null || lum < 0.70) {
          failures.push(`litho-amber 主題 #labsSimStage 背景明度 < 0.70: ${bgColor}`);
        }
      } finally {
        failures.push(...enCtx.runtimeErrors);
        await enCtx.context.close();
      }

      record('C. 全數 21 個 #labs 模擬器互動、雙語枚舉純度、SVG 字級與雙主題淡色', failures);
    }

    // D. #labs/tools（28 速算 / OCAP / 快測、8 大領域）與 #labs/topology（28 節點 DAG）
    {
      const failures = [];
      const { context, page, runtimeErrors } = await openIsolatedContext(browser, rootUrl, { lang: 'zh', viewport: { width: 1440, height: 900 } });
      try {
        await page.goto(`${rootUrl}#labs/tools`, { waitUntil: 'networkidle' });
        await waitLabsReady(page);
        const counts = await page.evaluate(() => ({
          tools: document.querySelectorAll('.labs-tool-card').length,
          calcs: document.querySelectorAll('[data-open-modal^="calc:"]').length,
          ocaps: document.querySelectorAll('[data-open-modal^="ocap:"]').length,
          quizzes: document.querySelectorAll('[data-open-modal^="quiz:"]').length,
          domains: document.querySelectorAll('.labs-domain-card').length
        }));
        if (counts.tools !== 28 || counts.calcs !== 28 || counts.ocaps !== 28 || counts.quizzes !== 28) {
          failures.push(`#labs/tools 應索引 28 章三合一工具，實測 ${JSON.stringify(counts)}`);
        }
        if (counts.domains !== 8) {
          failures.push(`8 大領域掌握度應為 8 張卡，實測 ${counts.domains}`);
        }

        // 從工具箱啟動 CH04 速算器
        await page.locator('[data-open-modal="calc:ch04"]').click();
        await page.locator('.physics-calc-modal[open]').waitFor();
        await page.keyboard.press('Escape');
        await page.locator('.physics-calc-modal[open]').waitFor({ state: 'detached' });

        // 切換至知識拓撲技能樹
        await page.locator('[data-labs-tab="topology"]').click();
        await page.waitForFunction(() => document.querySelectorAll('.labs-topo-node').length === 28);
        const topoSvgErrs = await page.evaluate(() => {
          const errs = [];
          document.querySelectorAll('.labs-topology-svg text').forEach(node => {
            const m = node.getScreenCTM?.();
            const px = parseFloat(getComputedStyle(node).fontSize) * (m ? Math.hypot(m.a, m.b) : 1);
            if (px < 11.95) errs.push(`Topology SVG 文字 "${node.textContent}" 字級 ${px.toFixed(1)}px < 12px`);
          });
          return errs;
        });
        failures.push(...topoSvgErrs);

        await page.locator('[data-topo-node="ch04"]').click();
        const inspText = await page.locator('#labsTopoInspector').innerText();
        if (!inspText.includes('CH 04')) failures.push(`點擊 ch04 拓撲節點後 #labsTopoInspector 未更新: "${inspText}"`);
      } finally {
        failures.push(...runtimeErrors);
        await context.close();
      }
      record('D. #labs/tools 28 章工具箱、8 大領域掌握與 #labs/topology 28 節點技能樹', failures);
    }

    // E. 全域搜尋（#searchModal）工具整合與 inert 安全啟動
    {
      const failures = [];
      const { context, page, runtimeErrors } = await openIsolatedContext(browser, rootUrl, { lang: 'zh', viewport: { width: 1440, height: 900 } });
      try {
        await page.goto(`${rootUrl}#home`, { waitUntil: 'networkidle' });
        await page.waitForFunction(() => Boolean(document.querySelector('#home-fab-flow .fab-station')));

        // 1. 搜尋 Kingman -> 透過工具卡直接開啟 #labs/sim/queueing_sim
        await page.keyboard.press('/');
        await page.locator('#searchModal.is-open input').fill('Kingman');
        const simLaunchBtn = page.locator('#searchResultsList [data-launch-tool="sim:queueing_sim"]');
        await simLaunchBtn.waitFor();
        await simLaunchBtn.click();
        await page.locator('#searchModal.is-open').waitFor({ state: 'hidden' });
        await waitLabsReady(page);
        if (!page.url().includes('#labs/sim/queueing_sim')) {
          failures.push(`點擊搜尋工具卡後應導向 #labs/sim/queueing_sim，實際 ${page.url()}`);
        }

        // 2. 搜尋並透過鍵盤選中物理速算器 -> 驗證 inert 已解除且 <dialog open> 正常開啟不卡死
        await page.keyboard.press('/');
        await page.locator('#searchModal.is-open input').fill('Rayleigh');
        const calcBtn = page.locator('#searchResultsList [data-launch-tool="calc:ch04"]');
        await calcBtn.waitFor();
        await calcBtn.focus();
        await page.keyboard.press('Enter');
        await page.locator('#searchModal.is-open').waitFor({ state: 'hidden' });
        await page.locator('.physics-calc-modal[open]').waitFor();

        const inertBlocked = await page.evaluate(() => Boolean(document.querySelector('.app-container')?.inert));
        if (inertBlocked) failures.push('從 #searchModal 啟動 <dialog> 後 .app-container 仍處於 inert 鎖定狀態');
        await page.keyboard.press('Escape');
        await page.locator('.physics-calc-modal[open]').waitFor({ state: 'detached' });
      } finally {
        failures.push(...runtimeErrors);
        await context.close();
      }
      record('E. #searchModal 工具檢索與 inert 安全直達啟動', failures);
    }

    // F. 行話語音朗讀修復與 #glossary「現場行話（43 筆）」分頁（ZH & EN）
    for (const lang of ['zh', 'en']) {
      const failures = [];
      const { context, page, runtimeErrors } = await openIsolatedContext(browser, rootUrl, { lang, viewport: { width: 1440, height: 900 } });
      try {
        await page.goto(`${rootUrl}#home`, { waitUntil: 'networkidle' });
        await page.keyboard.press('j');
        await page.locator('#jargonModal.is-open .btn-jargon-speech').first().waitFor();
        await page.locator('#jargonModal.is-open .btn-jargon-speech').first().click();
        const modalSpoken = await page.evaluate(() => window.__SKH_SPOKEN.length);
        if (modalSpoken < 1) failures.push('#jargonModal 點擊 .btn-jargon-speech 未觸發語音朗讀');
        await page.keyboard.press('Escape');

        await page.goto(`${rootUrl}#glossary`, { waitUntil: 'networkidle' });
        await page.locator('.glossary-mode-tab[data-glossary-tab="jargon"]').click();
        await page.waitForFunction(() => !document.getElementById('glossaryJargonList')?.hidden);

        const jargonCheck = await page.evaluate(() => {
          const errs = [];
          const cards = document.querySelectorAll('#glossaryJargonList .jargon-entry');
          const pills = document.querySelectorAll('#glossaryJargonCats .jargon-cat-pill');
          if (cards.length !== 43) errs.push(`#glossary 現場行話筆數應為 43，實際 ${cards.length}`);
          if (pills.length !== 6) errs.push(`行話分類篩選應為 6 顆（全部 + 5 類），實際 ${pills.length}`);
          return errs;
        });
        failures.push(...jargonCheck);

        // 篩選測試 + 語音測試
        await page.locator('#glossaryJargonCats [data-jargon-cat="quality"]').click();
        const catCountText = await page.locator('#glossaryCount').innerText();
        if (!/\/\s*43/.test(catCountText) || /^43\s*\//.test(catCountText)) {
          failures.push(`分類篩選後 #glossaryCount 異常: "${catCountText}"`);
        }
        await page.locator('#glossaryJargonList .jargon-entry:not([hidden]) .btn-jargon-speech').first().click();
        const spokenAfter = await page.evaluate(() => window.__SKH_SPOKEN.length);
        if (spokenAfter <= modalSpoken) failures.push('#glossary 行話分頁點擊 .btn-jargon-speech 未觸發語音');

        if (lang === 'en') {
          failures.push(...(await checkVisibleEnPurity(page, '#route-dynamic')));
        }

        // 深連結 #glossary/extreme-ultraviolet 應切回 Glossary 分頁並定位
        await page.goto(`${rootUrl}#glossary/extreme-ultraviolet`, { waitUntil: 'networkidle' });
        const deepOk = await page.evaluate(() => {
          const tab = document.querySelector('.glossary-mode-tab[data-glossary-tab="glossary"]');
          return Boolean(tab?.classList.contains('is-active') && document.querySelector('#glossary-extreme-ultraviolet.is-targeted'));
        });
        if (!deepOk) failures.push('#glossary/extreme-ultraviolet 深連結未切換至術語總表並標記目標條目');
      } finally {
        failures.push(...runtimeErrors);
        await context.close();
      }
      record(`F. #jargonModal 語音與 #glossary 現場行話 43 筆分頁 (${lang.toUpperCase()})`, failures);
    }

    // G. 學習狀態持久化：>=70% 已讀、筆記抽屜、安全跨標籤三色螢光、術語懸浮卡、錯題複習、練習紀錄與 JSON 備份 + #homeContinueBar
    {
      const failures = [];
      const { context, page, runtimeErrors } = await openIsolatedContext(browser, rootUrl, {
        lang: 'zh',
        viewport: { width: 1440, height: 900 },
        seedStorage: {
          // 驗證無標題條目（app-glossary index 0）在錯題複習能退回 #app-glossary 而不壞掉
          semi_quiz_records: JSON.stringify({
            'app-glossary': { bestScore: 3, total: 4, attempts: 1, lastAttemptAt: new Date().toISOString(), wrongIndices: [0] }
          })
        }
      });
      try {
        // 1. 進入 #ch04 不得立刻標為已讀
        await page.goto(`${rootUrl}#ch04`, { waitUntil: 'networkidle' });
        await waitChapterReady(page, 'ch04');
        const initialRead = await page.evaluate(() => ({
          readList: JSON.parse(localStorage.getItem('semi_read_chapters') || '[]'),
          lastRead: JSON.parse(localStorage.getItem('semi_last_read') || 'null'),
          btnPressed: document.getElementById('toggleReadBtn')?.getAttribute('aria-pressed')
        }));
        if (initialRead.readList.includes('ch04') || initialRead.btnPressed !== 'false') {
          failures.push(`剛進入 #ch04 不應立即標記已讀 (${JSON.stringify(initialRead)})`);
        }
        if (initialRead.lastRead?.id !== 'ch04') {
          failures.push(`進入 #ch04 應記錄 semi_last_read=ch04 (${JSON.stringify(initialRead.lastRead)})`);
        }

        // 2. 捲動 >= 75% 自動標記已讀，並測試手動切換
        await page.evaluate(() => {
          const scrollable = document.documentElement.scrollHeight - window.innerHeight;
          window.scrollTo({ top: Math.round(scrollable * 0.78), behavior: 'instant' });
          window.dispatchEvent(new Event('scroll'));
        });
        await page.waitForFunction(() => JSON.parse(localStorage.getItem('semi_read_chapters') || '[]').includes('ch04'));
        if ((await page.locator('#toggleReadBtn').getAttribute('aria-pressed')) !== 'true') {
          failures.push('捲動 >= 70% 後 #toggleReadBtn 狀態未切換為已讀');
        }
        await page.locator('#toggleReadBtn').click();
        if (await page.evaluate(() => JSON.parse(localStorage.getItem('semi_read_chapters') || '[]').includes('ch04'))) {
          failures.push('手動點擊 #toggleReadBtn 應取消已讀');
        }
        await page.locator('#toggleReadBtn').click();

        // 3. 章節筆記抽屜自動儲存
        await page.locator('#toggleNoteDrawerBtn').click();
        await page.locator('#chapterNoteDrawer:not([hidden])').waitFor();
        await page.locator('#chapterNoteTextarea').fill('EUV 13.5 nm stochastic note');
        await page.waitForFunction(() => {
          const raw = JSON.parse(localStorage.getItem('semi_user_chapter_notes') || '{}');
          return raw.ch04?.text === 'EUV 13.5 nm stochastic note';
        });
        await page.locator('#closeNoteDrawerBtn').click();

        // 4. 安全跨標籤螢光劃記（故意跨 <strong> 或 <a> 標籤選取）＋ 重載恢復
        const hlSelected = await page.evaluate(() => {
          const body = document.getElementById('body-ch04');
          const pWithInline = [...body.querySelectorAll('p')].find(
            p => !p.closest('.callout, .chapter-key-takeaways, .further-reading, .engineering-object-mount') &&
              p.querySelector('strong, a.glossary-term') &&
              (p.innerText || '').trim().length > 20
          );
          if (!pWithInline) return false;
          const inlineChild = pWithInline.querySelector('strong, a.glossary-term');
          const textNodes = [];
          const w = document.createTreeWalker(pWithInline, NodeFilter.SHOW_TEXT);
          let n;
          while ((n = w.nextNode())) if (n.nodeValue.trim().length > 2) textNodes.push(n);
          const startNode = textNodes.find(tn => !inlineChild.contains(tn)) || textNodes[0];
          const endNode = textNodes.find(tn => inlineChild.contains(tn)) || textNodes[textNodes.length - 1];
          if (!startNode || !endNode) return false;
          const range = document.createRange();
          const sel = window.getSelection();
          if (startNode.compareDocumentPosition(endNode) & Node.DOCUMENT_POSITION_FOLLOWING) {
            range.setStart(startNode, 0);
            range.setEnd(endNode, Math.min(4, endNode.nodeValue.length));
          } else {
            range.setStart(endNode, 0);
            range.setEnd(startNode, Math.min(6, startNode.nodeValue.length));
          }
          if (range.toString().trim().length < 2) return false;
          pWithInline.scrollIntoView({ block: 'center', behavior: 'instant' });
          sel.removeAllRanges();
          sel.addRange(range);
          document.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
          return true;
        });
        if (!hlSelected) failures.push('#body-ch04 找不到可跨標籤選取的正文段落');
        else {
          await page.locator('#highlightToolbar:not([hidden])').waitFor();
          await page.locator('#highlightToolbar [data-hl-color="cyan"]').click();
          const markCount = await page.locator('#body-ch04 mark.skh-hl-cyan').count();
          if (markCount === 0) failures.push('跨標籤螢光劃記後未產生 mark.skh-hl-cyan');

          await page.reload({ waitUntil: 'networkidle' });
          await waitChapterReady(page, 'ch04');
          const rehydrated = await page.locator('#body-ch04 mark.skh-hl-cyan').count();
          if (rehydrated === 0) failures.push('重新整理後三色螢光劃記未恢復顯示');
        }

        // 5. 術語懸浮卡（term-linker.js）：含鍵盤 focusin 捲動到視窗外詞條後的留存與 Esc 關閉
        const firstTerm = page.locator('#body-ch04 a.glossary-term').first();
        if (await firstTerm.count()) {
          await firstTerm.scrollIntoViewIfNeeded();
          await firstTerm.hover();
          await page.locator('.term-linker-popover').waitFor();
          const popDef = await page.locator('.term-linker-popover .term-popover-def').innerText();
          if (!popDef.trim()) failures.push('.term-linker-popover 定義內容為空');
          await page.keyboard.press('Escape');

          // 回歸測試 5：鍵盤 .focus() 捲動到視窗外 .glossary-term，等待捲動穩定 450ms 後懸浮卡仍保留顯示，再按 Esc 關閉
          await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
          await page.waitForTimeout(80);
          const offscreenFocused = await page.evaluate(() => {
            const terms = [...document.querySelectorAll('#body-ch04 a.glossary-term')];
            const offscreen = terms.find(el => {
              const r = el.getBoundingClientRect();
              return r.top > window.innerHeight + 120;
            }) || terms.at(-1);
            if (!offscreen) return false;
            offscreen.focus();
            return true;
          });
          if (!offscreenFocused) {
            failures.push('#body-ch04 找不到可測試鍵盤 focusin 的詞條連結');
          } else {
            await page.waitForTimeout(450);
            await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
            const popRetained = await page.evaluate(() => {
              const host = document.getElementById('termLinkerHost');
              return Boolean(host && !host.hidden && host.querySelector('.term-linker-popover'));
            });
            if (!popRetained) {
              failures.push('鍵盤 focusin 捲動至視窗外詞條穩定後，#termLinkerHost .term-linker-popover 未保留顯示');
            }
            await page.keyboard.press('Escape');
            const popDismissed = await page.evaluate(() => Boolean(document.getElementById('termLinkerHost')?.hidden));
            if (!popDismissed) {
              failures.push('按 Escape 後 #termLinkerHost 未關閉 (hidden !== true)');
            }
          }
        } else {
          failures.push('#body-ch04 找不到 .glossary-term 供懸浮卡測試');
        }

        // 6. CH04 快測故意錯一題 -> 持久化 -> #labs/wrong-review 驗證 -> 答對清除
        await page.evaluate(() => {
          document.querySelector('.engineering-object-mount')?.scrollIntoView({ block: 'center', behavior: 'instant' });
        });
        await page.locator('.engineering-object-mount .btn-open-quiz').waitFor();
        await page.locator('.engineering-object-mount .btn-open-quiz').click();
        await page.locator('.quiz-modal[open]').waitFor();

        for (let q = 0; q < 4; q++) {
          const optBtns = page.locator('.quiz-modal[open] .quiz-opt-btn');
          // 第一題隨意選 0（再依實際答對數或記錄確認），若要穩定製造錯題：從 QUIZ_DATA 讀答案決定
          const pickIdx = await page.evaluate(async qIdx => {
            const { CONCEPT_QUIZZES } = await import('./data/quiz-data.js');
            const targetAnswerText = CONCEPT_QUIZZES.ch04[qIdx].optionsZh[CONCEPT_QUIZZES.ch04[qIdx].answer];
            const buttons = [...document.querySelectorAll('.quiz-modal[open] .quiz-opt-btn')];
            if (qIdx === 0) {
              return buttons.findIndex(b => !b.innerText.includes(targetAnswerText));
            }
            return buttons.findIndex(b => b.innerText.includes(targetAnswerText));
          }, q);
          await optBtns.nth(Math.max(0, pickIdx)).click();
          await page.locator('.quiz-modal[open] .quiz-submit-btn').click();
          await page.locator('.quiz-modal[open] .quiz-next-btn').click();
        }
        await page.locator('.quiz-modal[open]').waitFor({ state: 'detached' });

        await page.goto(`${rootUrl}#labs/wrong-review`, { waitUntil: 'networkidle' });
        await waitLabsReady(page);
        await page.locator('[data-wrong-key="ch04:0"]').waitFor();
        await page.locator('[data-wrong-key="app-glossary:0"]').waitFor();

        // 驗證無 section 名稱的 app-glossary 錯題連結不會帶空 place=
        const appGlossaryHref = await page.locator('[data-wrong-section-link="app-glossary:0"]').getAttribute('href');
        if (appGlossaryHref !== '#app-glossary') {
          failures.push(`無段落名稱的錯題連結應為 #app-glossary，實測 ${appGlossaryHref}`);
        }
        // 驗證 ch04 錯題連結成功導向且無 404
        const ch04Href = await page.locator('[data-wrong-section-link="ch04:0"]').getAttribute('href');
        await page.locator('[data-wrong-section-link="ch04:0"]').click();
        await waitChapterReady(page, 'ch04');
        if (!page.url().includes('#ch04')) {
          failures.push(`錯題課文連結 (${ch04Href}) 跳轉異常: ${page.url()}`);
        }

        // 回 #labs/wrong-review 答對 ch04:0 -> 從清單移除
        await page.goto(`${rootUrl}#labs/wrong-review`, { waitUntil: 'networkidle' });
        await waitLabsReady(page);
        const correctOptIdx = await page.evaluate(async () => {
          const { CONCEPT_QUIZZES } = await import('./data/quiz-data.js');
          return CONCEPT_QUIZZES.ch04[0].answer;
        });
        await page.locator(`[data-wrong-pick="ch04:0:${correctOptIdx}"]`).click();
        await page.locator('[data-wrong-check="ch04:0"]').click();
        await page.waitForFunction(() => {
          const rec = JSON.parse(localStorage.getItem('semi_quiz_records') || '{}').ch04;
          return rec && !rec.wrongIndices.includes(0);
        });

        // 7. scenario-practice 與 signal-reading 持久化
        await page.goto(`${rootUrl}#explore/quality/decision`, { waitUntil: 'networkidle' });
        await page.locator('.practice-choice').first().waitFor();
        await page.locator('.practice-choice').nth(1).click();
        await page.locator('.signal-toggle').click();
        await page.locator('[data-signal-example="shift"]').click();
        await page.reload({ waitUntil: 'networkidle' });
        await page.locator('.practice-choice').nth(1).waitFor();
        const practicePressed = await page.locator('.practice-choice').nth(1).getAttribute('aria-pressed');
        const sigStored = await page.evaluate(() => JSON.parse(localStorage.getItem('semi_signal_practice') || '{}'));
        if (practicePressed !== 'true' || !sigStored.completedExamples?.includes('shift')) {
          failures.push('scenario-practice 或 signal-reading 練習狀態在 reload 後未持久化');
        }

        // 8. 統一 JSON 備份匯出/清空/匯入還原，並驗證 #homeContinueBar 四指標與 Set 同步
        await page.goto(`${rootUrl}#labs/notebook`, { waitUntil: 'networkidle' });
        await waitLabsReady(page);
        const exportedJson = await page.evaluate(async () => {
          const { exportAllLearningData } = await import('./learning-state.js');
          return exportAllLearningData();
        });
        await page.evaluate(() => {
          const lang = localStorage.getItem('semi_preferred_lang');
          const th = localStorage.getItem('semi_preferred_theme');
          localStorage.clear();
          if (lang) localStorage.setItem('semi_preferred_lang', lang);
          if (th) localStorage.setItem('semi_preferred_theme', th);
        });
        await page.locator('#labsImportJsonText').fill(exportedJson);
        await page.locator('#labsImportJsonBtn').click();
        await page.locator('#labsImportReplaceBtn').click(); // 4.3.0：先比對，再選合併或取代
        const backupStatusOk = await page.waitForFunction(
          () => Boolean(document.querySelector('#labsBackupStatus.is-ok')),
          null,
          { timeout: 3000 }
        ).then(() => true).catch(() => false);
        if (!backupStatusOk) {
          failures.push('JSON 備份匯入後 #labsBackupStatus.is-ok 未保留顯示（疑遭 onStateChanged microtask 重繪覆寫）');
        }

        // 回到 #home 確認 #homeContinueBar 顯示 4 項指標與 ch04
        await page.goto(`${rootUrl}#home`, { waitUntil: 'networkidle' });
        const barCheck = await page.evaluate(() => {
          const bar = document.getElementById('homeContinueBar');
          if (!bar || bar.hidden) return { ok: false, reason: '#homeContinueBar 未顯示' };
          const pills = [...bar.querySelectorAll('.home-continue-pill')].map(p => p.innerText.trim());
          return {
            ok: pills.length === 4 && bar.innerText.includes('CH 04'),
            pills,
            text: bar.innerText
          };
        });
        if (!barCheck.ok) {
          failures.push(`JSON 還原後 #homeContinueBar 未正確同步 4 指標: ${JSON.stringify(barCheck)}`);
        }

        // 切換 EN 與窄螢幕（390×844 / 320×568）檢查 #homeContinueBar 純度與無溢位
        await page.locator('.lang-btn[data-lang="en"]').click();
        await page.waitForFunction(() => document.documentElement.lang === 'en');
        for (const vp of [{ width: 390, height: 844 }, { width: 320, height: 568 }]) {
          await page.setViewportSize(vp);
          await page.waitForTimeout(80);
          const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
          if (overflow) failures.push(`EN #homeContinueBar @ ${vp.width}px 水平溢位`);
          failures.push(...(await checkVisibleEnPurity(page, '#homeContinueBar')));
        }
      } finally {
        failures.push(...runtimeErrors);
        await context.close();
      }
      record('G. 統一持久化、70% 已讀門檻、筆記/劃記、術語懸浮、錯題複習與 JSON 備份', failures);
    }

    // H. OCAP 實戰演練模式（View + Drill Mode，ZH & EN）
    for (const lang of ['zh', 'en']) {
      const failures = [];
      const { context, page, runtimeErrors } = await openIsolatedContext(browser, rootUrl, { lang, viewport: { width: 1440, height: 900 } });
      try {
        await page.goto(`${rootUrl}#ch18`, { waitUntil: 'networkidle' });
        await waitChapterReady(page, 'ch18');
        await page.evaluate(() => {
          document.querySelector('.engineering-object-mount')?.scrollIntoView({ block: 'center', behavior: 'instant' });
        });
        await page.locator('.engineering-object-mount .btn-open-ocap').waitFor();
        await page.locator('.engineering-object-mount .btn-open-ocap').click();
        await page.locator('.ocap-modal[open]').waitFor();

        // 預設必為標準檢視模式且保留 .btn-print-8d
        const viewOk = await page.evaluate(() => {
          const viewBtn = document.querySelector('.ocap-mode-tab[data-ocap-mode="view"]');
          const printBtn = document.querySelector('.ocap-modal .btn-print-8d');
          return Boolean(viewBtn?.classList.contains('is-active') && printBtn);
        });
        if (!viewOk) failures.push('OCAP 預設未保持標準檢視模式或遺失 .btn-print-8d');

        // 切換到實戰演練模式並走完 4 階段
        await page.locator('.ocap-mode-tab[data-ocap-mode="drill"]').click();
        await page.locator('.ocap-drill-banner').waitFor();

        for (let stage = 0; stage < 4; stage++) {
          const choice = page.locator('.ocap-drill-choice').nth(stage % 3);
          await choice.click();
          await page.locator('.ocap-drill-feedback').waitFor();
          await page.locator('.ocap-drill-next-btn').click();
        }

        await page.locator('.ocap-drill-debrief').waitFor();
        const drillSaved = await page.evaluate(() => JSON.parse(localStorage.getItem('semi_ocap_drills') || '{}').ch18);
        if (!drillSaved || drillSaved.completed < 1) {
          failures.push(`OCAP 演練結算後未持久化 semi_ocap_drills: ${JSON.stringify(drillSaved)}`);
        }

        // 產出客製化 8D 報告並驗證 .btn-close-8d 與純度
        await page.locator('.btn-generate-drill-8d').click();
        await page.locator('.ocap-8d-panel:not([hidden])').waitFor();
        if (lang === 'en') {
          failures.push(...(await checkVisibleEnPurity(page, '.ocap-modal')));
        } else {
          const drillTxt = await page.locator('.ocap-modal').innerText();
          for (const bad of ['DRILL DEBRIEF', 'Scrap Risk', 'Downtime Risk', 'Standard View']) {
            if (drillTxt.includes(bad)) failures.push(`OCAP 中文演練模式漏出英文 "${bad}"`);
          }
        }
        await page.locator('.ocap-8d-panel .btn-close-8d').click();
        await page.keyboard.press('Escape');
        await page.locator('.ocap-modal[open]').waitFor({ state: 'detached' });
      } finally {
        failures.push(...runtimeErrors);
        await context.close();
      }
      record(`H. OCAP 實戰演練模式 4 階段決策、風險儀表與客製化 8D (${lang.toUpperCase()})`, failures);
    }
  } finally {
    await browser.close();
    server.close();
  }

  console.log('\n============================================================');
  console.log(`Phase 2 回歸測試總結：${summaryRows.filter(r => r.ok).length} / ${summaryRows.length} 項群組通過`);
  if (allFailures.length > 0) {
    console.error(`總計 ${allFailures.length} 項失敗，請修復後重跑！`);
    process.exit(1);
  }
  console.log('[PASS] Phase 2 全部自動化驗收與回歸測試通過！');
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
