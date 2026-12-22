/**
 * verify-zh-purity-and-layout.mjs
 *
 * 黑盒無頭瀏覽器驗收門禁（R1 / R2 / R3）：
 * 1. 啟動內嵌 Node HTTP 靜態伺服器，同時掛載 _site/ 於：
 *    - 根路徑 /
 *    - GitHub Pages 子路徑 /semiconductor-knowledge-hub/
 * 2. 走訪所有代表性路由、5 大情境與深連結、工程物件互動、彈窗、靜態頁與 404 頁。
 * 3. 檢查零 console error、零 pageerror、零本機 HTTP 404/失敗請求。
 * 4. 檢查預設繁體中文（zh-Hant）之可見文字語言純度，攔截未統一之英文介面與無意義夾雜。
 * 5. 檢查桌機（1440×900）、平板（768×1024）、行動（390×844）版面：
 *    無水平溢位、無文字截斷、無相鄰元素重疊、行動版頁首高度 ≤ 64px 且「更多」面板正常展開。
 *
 * 用法：node scripts/verify-zh-purity-and-layout.mjs
 * （可選環境變數 PLAYWRIGHT_PACKAGE 指定 playwright / playwright-core 路徑）
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import http from 'node:http';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SITE_DIR = path.join(ROOT, '_site');
const SUBPATH_PREFIX = '/semiconductor-knowledge-hub/';

const MIME_TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.json': 'application/json',
  '.xml': 'application/xml',
  '.txt': 'text/plain',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2'
};

function resolvePlaywrightPackage() {
  const require = createRequire(import.meta.url);
  const candidates = [];
  if (process.env.PLAYWRIGHT_PACKAGE) candidates.push(process.env.PLAYWRIGHT_PACKAGE);
  candidates.push('playwright', 'playwright-core');

  try {
    const globalRoot = execFileSync('npm', ['root', '-g'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    if (globalRoot) {
      candidates.push(path.join(globalRoot, 'playwright'), path.join(globalRoot, 'playwright-core'));
    }
  } catch { /* ignore */ }

  const localAppData = process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local');
  const npxDir = path.join(localAppData, 'npm-cache', '_npx');
  if (existsSync(npxDir)) {
    try {
      for (const entry of readdirSync(npxDir)) {
        candidates.push(
          path.join(npxDir, entry, 'node_modules', 'playwright'),
          path.join(npxDir, entry, 'node_modules', 'playwright-core')
        );
      }
    } catch { /* ignore */ }
  }

  for (const candidate of candidates) {
    try {
      return require(candidate);
    } catch { /* try next */ }
  }
  throw new Error('找不到 playwright 或 playwright-core 套件；請安裝或設定 PLAYWRIGHT_PACKAGE 環境變數');
}

function resolveBrowserLaunchOptions() {
  const localAppData = process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local');
  const msPlaywrightDir = path.join(localAppData, 'ms-playwright');
  const exeCandidates = [
    path.join(msPlaywrightDir, 'chromium-1234', 'chrome-win64', 'chrome.exe')
  ];

  if (existsSync(msPlaywrightDir)) {
    try {
      const dirs = readdirSync(msPlaywrightDir)
        .filter(name => /^chromium-\d+$/.test(name))
        .sort((a, b) => Number(b.split('-')[1]) - Number(a.split('-')[1]));
      for (const dir of dirs) {
        exeCandidates.push(path.join(msPlaywrightDir, dir, 'chrome-win64', 'chrome.exe'));
      }
    } catch { /* ignore */ }
  }

  exeCandidates.push(
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  );

  for (const exe of exeCandidates) {
    if (existsSync(exe)) {
      return { executablePath: exe, headless: true };
    }
  }
  return { channel: 'msedge', headless: true };
}

async function startStaticServer() {
  if (!existsSync(SITE_DIR) || !existsSync(path.join(SITE_DIR, 'index.html'))) {
    throw new Error(`找不到已建置的 _site/ 產物（${SITE_DIR}）。請先執行 node scripts/build-site.mjs`);
  }

  const server = http.createServer(async (req, res) => {
    try {
      const urlObj = new URL(req.url, 'http://127.0.0.1');
      let pathname = decodeURIComponent(urlObj.pathname);

      if (pathname === '/semiconductor-knowledge-hub') {
        res.writeHead(302, { Location: SUBPATH_PREFIX });
        res.end();
        return;
      }
      if (pathname.startsWith(SUBPATH_PREFIX)) {
        pathname = '/' + pathname.slice(SUBPATH_PREFIX.length);
      }

      const rel = pathname.replace(/^\/+/, '');
      let target = path.resolve(SITE_DIR, rel || 'index.html');
      const siteRoot = path.resolve(SITE_DIR);
      if (target !== siteRoot && !target.startsWith(siteRoot + path.sep)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }

      let found = false;
      try {
        const info = await stat(target);
        if (info.isDirectory()) {
          target = path.join(target, 'index.html');
          const indexInfo = await stat(target);
          found = indexInfo.isFile();
        } else if (info.isFile()) {
          found = true;
        }
      } catch {
        found = false;
      }

      if (!found) {
        const notFoundPage = path.join(SITE_DIR, '404.html');
        if (existsSync(notFoundPage) && (!path.extname(target) || path.extname(target) === '.html')) {
          res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end(await readFile(notFoundPage));
          return;
        }
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not Found');
        return;
      }

      const ext = path.extname(target).toLowerCase();
      const mime = MIME_TYPES[ext] || 'application/octet-stream';
      const isText = mime.startsWith('text/') || mime.includes('javascript') || mime.includes('json') || mime.includes('xml') || mime.includes('svg');
      res.writeHead(200, { 'Content-Type': isText ? `${mime}; charset=utf-8` : mime });
      res.end(await readFile(target));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(String(err?.message || err));
    }
  });

  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  return {
    server,
    rootUrl: `http://127.0.0.1:${port}/`,
    subpathUrl: `http://127.0.0.1:${port}${SUBPATH_PREFIX}`
  };
}

// ---------------------------------------------------------------------------
// 預設繁體中文模式之語言純度掃描規則（R2，依 SPEC.md §1.3 & §3）
// ---------------------------------------------------------------------------
const BANNED_EXACT_PHRASES = [
  { pattern: /\bParts\b/, reason: '未中文化介面字詞 Parts' },
  { pattern: /\bFab flow\b/i, reason: '未中文化介面字詞 Fab flow' },
  { pattern: /\bIllustrative\b/, reason: '未中文化示意標籤 Illustrative' },
  { pattern: /\bPHYSICS SANDBOX\b/, reason: '未中文化標籤 PHYSICS SANDBOX' },
  { pattern: /\bCONCEPT QUICK-QUIZ\b/, reason: '未中文化標籤 CONCEPT QUICK-QUIZ' },
  { pattern: /\bOCAP STANDARD PROCEDURE\b/, reason: '未中文化標籤 OCAP STANDARD PROCEDURE' },
  { pattern: /\bSTAGE\s*0\d\b/, reason: '未中文化步驟標籤 STAGE 0x' },
  { pattern: /\bSTEP\s*0\d\b/, reason: '未中文化步驟標籤 STEP 0x' },
  { pattern: /\bHOTSPOT\s*#\d+/i, reason: '未中文化熱點標籤 HOTSPOT #' },
  { pattern: /\bMicroscopic Hotspots\b/i, reason: '未中文化無障礙標籤 Microscopic Hotspots' },
  { pattern: /\bLanguage Switcher\b/i, reason: '未中文化無障礙標籤 Language Switcher' },
  { pattern: /\bTheme Switcher\b/i, reason: '未中文化無障礙標籤 Theme Switcher' },
  { pattern: /\(\s*Light Mode\s*\)/i, reason: '冗餘括號英文 (Light Mode)' },
  { pattern: /\(\s*Litho Amber Mode\s*\)/i, reason: '冗餘括號英文 (Litho Amber Mode)' },
  { pattern: /\(\s*Previous Chapter\s*\)/i, reason: '冗餘括號英文 (Previous Chapter)' },
  { pattern: /\(\s*Next Chapter\s*\)/i, reason: '冗餘括號英文 (Next Chapter)' },
  { pattern: /\(\s*Global Search\s*\)/i, reason: '冗餘括號英文 (Global Search)' },
  { pattern: /\(\s*Shortcuts Help\s*\)/i, reason: '冗餘括號英文 (Shortcuts Help)' },
  { pattern: /\(\s*Close Modal\s*\)/i, reason: '冗餘括號英文 (Close Modal)' },
  { pattern: /\(\s*Standby\s*\)/i, reason: '冗餘括號英文 (Standby)' },
  { pattern: /\bWAFER TRACK\b/, reason: '未統一英文徽章 WAFER TRACK' },
  { pattern: /\bFAB KNOW-HOW\b/, reason: '未統一英文徽章 FAB KNOW-HOW' },
  { pattern: /\bGLOSSARY\s*核心名詞/, reason: '中英混雜徽章 GLOSSARY 核心名詞' },
  { pattern: /\bWafer Cross-Section Evolution\b/i, reason: '冗餘英文標題 Wafer Cross-Section Evolution' },
  { pattern: /\bTRIGGER SIGNAL\b/, reason: '未中文化警報標籤 TRIGGER SIGNAL' },
  { pattern: /\bCONTAINMENT ACTION\b/, reason: '未中文化防堵標籤 CONTAINMENT ACTION' },
  { pattern: /\bLevel\s*\(Max\s*\d+\)/i, reason: '未中文化預設鈕 Level (Max N)' },
  { pattern: /\bSmall Die\s*\(/i, reason: '未中文化預設鈕 Small Die' },
  { pattern: /\bLarge AI Die\s*\(/i, reason: '未中文化預設鈕 Large AI Die' },
  { pattern: /\bparticles\/m[³3]\b/i, reason: '未中文化計算器單位 particles/m³' },
  { pattern: /\b\d+(?:\.\d+)?\s+(?:dies|cycles|days|hours)\b/, reason: '未中文化計算器數值單位 (dies/cycles/days/hours)' },
  { pattern: /\[急件\s*Hot\s*Lot\]/i, reason: '中英夾雜標記 [急件 Hot Lot]' },
  { pattern: /\bProcess Object\b/i, reason: '未中文化標籤 Process Object' },
  { pattern: /\bLIVE SIMULATION\b/, reason: '未中文化標籤 LIVE SIMULATION' },
  { pattern: /\bParameter Inputs\b/i, reason: '未中文化標題 Parameter Inputs' },
  { pattern: /\bReal-Time Derived Outputs\b/i, reason: '未中文化標題 Real-Time Derived Outputs' },
  { pattern: /\bRoot Cause Analysis\b/i, reason: '未中文化標題 Root Cause Analysis' },
  { pattern: /\bWafer Lot Disposition\b/i, reason: '未中文化標題 Wafer Lot Disposition' },
  { pattern: /\bLong-Term Prevention\b/i, reason: '未中文化標題 Long-Term Prevention' },
  { pattern: /\bThis address does not match\b/i, reason: '404 頁殘留英文重複段落' },
  { pattern: /\(\s*(?:STS Multiplex PECVD|Cluster Tool|Showerhead|Heated RF Chuck|Vacuum Transfer Arm|Reactive-Ion Etching RIE|Plasma Glow Discharge|ESC with He Cooling|Throttle Valve\s*&\s*Turbo|Pad Diamond Conditioner|Diamond Conditioner|Polyurethane Pad|Slurry Dispense Arm|Quartz Process Tube|SiC Cantilever Boat|5-Zone Heating Coils|Semiconductor Probe Card|Vertical MEMS Probes|MLC Space Transformer|Optical Alignment Fiducials|Optical Ellipsometer|Polarizer Arm|Analyzer Detector|Vacuum Wafer Chuck|Coater-Developer Track|Central Transfer Core|Loadlock Air-lock|Independent Process Modules|Atomic Mirror Surface|Chamfered Bevel Edge|Orientation Notch)\s*\)/i, reason: '實體照片／熱點殘留冗餘英文括號譯名' }
];

// 允許出現在繁中模式下之英文片段（品牌外部連結、化學式、標準代號、期刊書名引用、括號雙語術語等）
const ALLOWED_ENGLISH_SENTENCE_WHITELIST = [
  /chenwei810\/Semiconductor_Manufacturing_Introduction/i,
  /Creative Commons|CC BY-NC-SA/i,
  /Semiconductor Manufacturing/i,
  /NVM Hub|Portal/i,
  /GitHub|Wikipedia|Wikimedia|NIST|IEEE|SEMI\b|JEDEC|ISO\s+\d+|AEC-Q\d+|ASME|ASTM/i,
  /\b(?:Press|University|Publishing|Handbook|Principles|Fundamentals|Introduction to|VLSI Technology|Silicon Processing|Microchip Fabrication|Lithography|Cleanroom|Metrology|Packaging)\b/i,
  /Peter van Zant|Stephen A\. Campbell|James D\. Plummer|S\. M\. Sze|Chris Mack|Richard C\. Jaeger|Gary S\. May|Stanley Wolf|John H\. Lau/i,
  /ASML|TSMC|Applied Materials|Lam Research|Tokyo Electron|KLA|Zeiss|Carl Zeiss/i,
  /\b(?:EUV|DUV|High-NA|CMP|CMOS|FinFET|GAA|DRAM|NAND|HBM|TSV|FOUP|AMHS|MES|SECS\/GEM|OCAP|SPC|WAT|CP|KGD|CD-SEM|ALD|CVD|PVD|RIE|CoWoS|SoIC|InFO)\b/,
  /Ctrl\+K|Esc|A-\s*A\s*A\+/i,
  /High-NA EUV|13\.5\s*nm|0\.55\s*NA/i,
  /https?:\/\//i
];

// 檢查跨多字的非術語純英文句子（連續 5 個以上英文單字且含常見英文功能詞 is/are/the/for/with/to/of/in/and/that/this/not/can/from）
const PROSE_ENGLISH_RE = /\b[A-Za-z][A-Za-z-]{1,}\s+(?:is|are|was|were|the|a|an|for|with|to|of|in|and|or|that|this|not|can|will|from|into|by|on|at|as)\s+[A-Za-z][A-Za-z-]*(?:\s+[A-Za-z][A-Za-z-]*){2,}/g;

function stripParentheticalBilingual(text) {
  // 移除標準「中文（English Term）」或「中文 (English Term)」括號對照，以及書名《...》，避免誤判雙語術語對照
  return text
    .replace(/《[^》]+》/g, '《書名》')
    .replace(/([\u3400-\u9fffA-Za-z0-9])\s*[（(][A-Za-z0-9\s\-+.,·/:'"&%µΩσ=()]+?[）)]/g, '$1');
}

function isAllowedContext(snippet, meta = {}) {
  if (meta.isCitationArea) return true;
  if (ALLOWED_ENGLISH_SENTENCE_WHITELIST.some(re => re.test(snippet))) return true;
  return false;
}

function auditZhTextSample(text, meta = {}) {
  const findings = [];
  if (!text || !text.trim()) return findings;
  const cleaned = text.replace(/\s+/g, ' ').trim();

  for (const rule of BANNED_EXACT_PHRASES) {
    if (rule.pattern.test(cleaned)) {
      findings.push(`${rule.reason}: "${cleaned.slice(0, 120)}"`);
    }
  }

  const stripped = stripParentheticalBilingual(cleaned);
  for (const match of stripped.matchAll(PROSE_ENGLISH_RE)) {
    const phrase = match[0];
    const idx = match.index ?? 0;
    const context = stripped.slice(Math.max(0, idx - 30), Math.min(stripped.length, idx + phrase.length + 30));
    if (!isAllowedContext(context, meta)) {
      findings.push(`疑有未翻譯英文長句 "${phrase}"（上下文: "${context.trim()}"）`);
    }
  }

  return findings;
}

async function collectVisibleTextAndAudit(page, label) {
  const payload = await page.evaluate(() => {
    const isVisible = el => {
      if (!el || el.nodeType !== 1) return false;
      if (el.closest('[hidden], [aria-hidden="true"], template, script, style')) return false;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return false;
      const rect = el.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0;
    };

    const items = [];
    const bodyText = document.body?.innerText || '';
    items.push({ kind: 'body', text: bodyText, isCitationArea: false });

    const readingHeading = document.getElementById('延伸閱讀');
    const isInReadingList = el => {
      if (!readingHeading) return false;
      const list = el.closest('ul, ol');
      return Boolean(list && readingHeading.nextElementSibling === list);
    };

    // 獨立抽取引用/延伸閱讀區以外之段落與標題，以區分書目出處與介面/正文
    document.querySelectorAll('h1, h2, h3, h4, button, a, summary, label, figcaption, th, caption, [role="status"], [role="tab"], [data-i18n], .ds-kicker, .callout-badge, .eng-obj-badge, .eng-obj-metric-card, .calc-badge, .quiz-badge, .ocap-badge, .atlas-telemetry, .atlas-stream-title').forEach(el => {
      if (!isVisible(el)) return;
      // 語系按鈕 "EN" 本身允許
      if (el.matches('.lang-btn[data-lang="en"]')) return;
      if (el.closest('.further-reading, .reading-references, #app-reading, .photo-source-note, .eng-reference-note') || isInReadingList(el)) return;
      const t = (el.innerText || el.textContent || '').trim();
      if (t) items.push({ kind: el.tagName.toLowerCase(), text: t, isCitationArea: false });
      for (const attr of ['aria-label', 'title', 'placeholder']) {
        const val = el.getAttribute(attr);
        if (val && val.trim()) {
          items.push({ kind: `${el.tagName.toLowerCase()}[${attr}]`, text: val.trim(), isCitationArea: false });
        }
      }
    });

    // 檢查可視 SVG <text> 與 <svg aria-label>
    document.querySelectorAll('svg').forEach(svg => {
      if (!isVisible(svg)) return;
      const aria = svg.getAttribute('aria-label');
      if (aria && aria.trim()) items.push({ kind: 'svg[aria-label]', text: aria.trim(), isCitationArea: false });
      svg.querySelectorAll('text, tspan').forEach(tNode => {
        const cs = getComputedStyle(tNode);
        if (cs.display === 'none' || cs.visibility === 'hidden') return;
        const txt = (tNode.textContent || '').trim();
        if (txt) items.push({ kind: 'svg-text', text: txt, isCitationArea: false });
      });
    });

    return {
      langAttr: document.documentElement.lang,
      items
    };
  });

  const issues = [];
  if (payload.langAttr !== 'zh-Hant') {
    issues.push(`${label}: <html lang> 應為 "zh-Hant"，實際為 "${payload.langAttr}"`);
  }

  // 對非引用區做細部檢查；body 全文只做精確禁用詞掃描（避免引用書目區觸發長句誤報），細項已覆蓋互動元件與正文容器
  const bodyItem = payload.items[0];
  if (bodyItem) {
    const bodyClean = bodyItem.text.replace(/\s+/g, ' ').trim();
    for (const rule of BANNED_EXACT_PHRASES) {
      if (rule.pattern.test(bodyClean)) {
        const m = bodyClean.match(rule.pattern);
        const pos = m?.index ?? 0;
        const snippet = bodyClean.slice(Math.max(0, pos - 24), Math.min(bodyClean.length, pos + 60));
        issues.push(`${label} [body]: ${rule.reason} -> "...${snippet}..."`);
      }
    }
  }

  // 對元件文字與正文段落（排除參考文獻區）進行長句 + 禁用詞檢查
  const proseFindings = await page.evaluate(() => {
    const blocks = [];
    const readingHeading = document.getElementById('延伸閱讀');
    document.querySelectorAll('main p, main li, main dt, main dd, main td, dialog p, dialog h2, dialog h3, dialog h4, dialog span, dialog button').forEach(el => {
      if (el.closest('[hidden], [aria-hidden="true"], .further-reading, .reading-references, .source-links-card, .photo-source-note, .eng-reference-note, .glossary-alt, pre, code')) return;
      if (readingHeading && el.closest('ul, ol') && readingHeading.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING) {
        const nextH2 = readingHeading.nextElementSibling;
        if (nextH2 && (nextH2 === el.closest('ul, ol') || nextH2.contains(el))) return;
      }
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden') return;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      // 附錄閱讀指南書目與附錄 A/B 術語表英文專有名詞欄豁免英文長詞組誤報（禁用 UI 字詞仍於上方 body 掃描攔截）
      if (location.hash.startsWith('#app-reading') || ((location.hash === '#app-glossary' || location.hash === '#app-jargon') && el.closest('td'))) return;
      const txt = (el.innerText || '').trim();
      if (txt) blocks.push(txt);
    });
    return blocks;
  });

  const seen = new Set();
  for (const item of payload.items.slice(1)) {
    for (const f of auditZhTextSample(item.text, { isCitationArea: item.isCitationArea })) {
      const msg = `${label} [${item.kind}]: ${f}`;
      if (!seen.has(msg)) { seen.add(msg); issues.push(msg); }
    }
  }
  for (const text of proseFindings) {
    for (const f of auditZhTextSample(text, { isCitationArea: false })) {
      const msg = `${label} [prose]: ${f}`;
      if (!seen.has(msg)) { seen.add(msg); issues.push(msg); }
    }
  }

  return issues;
}

// ---------------------------------------------------------------------------
// 英文模式（en）雙語純度審計：禁止任何未豁免中文漢字（\p{Script=Han}）漏出
// ---------------------------------------------------------------------------
async function collectVisibleEnTextAndAudit(page, label) {
  const payload = await page.evaluate(() => {
    const isVisible = el => {
      if (!el || el.nodeType !== 1) return false;
      if (el.closest('[hidden], [aria-hidden="true"], template, script, style')) return false;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return false;
      const rect = el.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0;
    };

    const isAppendixBilingualTableCell = el => {
      const hash = location.hash.split('?')[0];
      const isAppTableRoute = hash === '#app-glossary' || hash === '#app-jargon' ||
        /\/en\/app-(?:glossary|jargon)(?:\/|$)/.test(location.pathname);
      return isAppTableRoute && Boolean(el.closest('.article-body table.semi-table td'));
    };

    const isExemptNode = el => {
      if (!el) return false;
      if (el.closest('.lang-btn[data-lang="zh"]')) return true;
      if (el.closest('a[lang="zh-Hant"], a[hreflang="zh-Hant"]')) return true;
      if (el.closest('.article-body .callout-glossary')) return true;
      if (isAppendixBilingualTableCell(el)) return true;
      return false;
    };

    const leaks = [];
    const hanRe = /\p{Script=Han}/u;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const txt = (node.nodeValue || '').trim();
      if (!txt || !hanRe.test(txt)) continue;
      const el = node.parentElement;
      if (!isVisible(el) || isExemptNode(el)) continue;
      const tag = el.tagName.toLowerCase();
      const cls = el.className ? '.' + String(el.className).trim().split(/\s+/).slice(0, 2).join('.') : '';
      leaks.push(`text(${tag}${cls}): "${txt.slice(0, 100)}"`);
    }

    document.querySelectorAll('*').forEach(el => {
      if (!isVisible(el) || isExemptNode(el)) return;
      for (const attr of ['aria-label', 'title', 'placeholder', 'alt']) {
        const val = el.getAttribute(attr);
        if (val && hanRe.test(val)) {
          const tag = el.tagName.toLowerCase();
          leaks.push(`attr(${tag}[${attr}]): "${val.slice(0, 100)}"`);
        }
      }
    });

    document.querySelectorAll('svg').forEach(svg => {
      if (!isVisible(svg) || isExemptNode(svg)) return;
      const aria = svg.getAttribute('aria-label');
      if (aria && hanRe.test(aria)) {
        leaks.push(`svg[aria-label]: "${aria.slice(0, 100)}"`);
      }
      svg.querySelectorAll('text, tspan').forEach(tNode => {
        const cs = getComputedStyle(tNode);
        if (cs.display === 'none' || cs.visibility === 'hidden') return;
        const txt = (tNode.textContent || '').trim();
        if (txt && hanRe.test(txt)) {
          leaks.push(`svg-text: "${txt.slice(0, 100)}"`);
        }
      });
    });

    return {
      langAttr: document.documentElement.lang,
      leaks
    };
  });

  const issues = [];
  if (payload.langAttr !== 'en') {
    issues.push(`${label}: <html lang> 應為 "en"，實際為 "${payload.langAttr}"`);
  }
  const seen = new Set();
  for (const leak of payload.leaks) {
    const msg = `${label}: EN 模式殘留中文字元 -> ${leak}`;
    if (!seen.has(msg)) { seen.add(msg); issues.push(msg); }
  }
  return issues;
}

// ---------------------------------------------------------------------------
// 全 28 章繁中實體照片圖說與微觀熱點純度掃描
// ---------------------------------------------------------------------------
const ALL_CHAPTER_IDS = [
  'ch00', 'ch01', 'ch02', 'ch03', 'ch04', 'ch05', 'ch06', 'ch07', 'ch08', 'ch09',
  'ch10', 'ch11', 'ch12', 'ch13', 'ch14', 'ch15', 'ch16', 'ch17', 'ch18', 'ch19',
  'ch20', 'ch21', 'ch22', 'ch23', 'ch24', 'app-glossary', 'app-jargon', 'app-reading'
];

// 3.5.1：視窗開著時，在右緣的遮罩上滾動，背後的頁面不得移動，頁首也要留在頂端。
// 原生視窗在 Chromium 本來就擋得住滾輪，在 Firefox 與 WebKit 擋不住，所以也要確認頁面確實鎖住
async function pageScrollsBehind(page) {
  const { width, height } = page.viewportSize();
  const before = await page.evaluate(() => window.scrollY);
  await page.mouse.move(width - 4, height / 2);
  await page.mouse.wheel(0, 400);
  await page.waitForTimeout(150);
  return page.evaluate(y => window.scrollY !== y || getComputedStyle(document.body).overflowY !== 'hidden'
    || Math.round(document.querySelector('.app-header').getBoundingClientRect().top) !== 0, before);
}

/**
 * 捲到指定章節的互動模型並等它掛好。
 * 章節換好後會再回到頁首一次；只捲一次可能剛好被蓋掉，模型離視窗太遠就不會載入，因此持續捲到模型出現為止。
 */
async function showEngineeringModel(page, chId) {
  await page.locator(`.chapter-nav-link.is-active[data-ch-id="${chId}"]`).waitFor({ state: 'attached' });
  await page.waitForFunction(() => {
    const card = document.querySelector('.engineering-object-mount .eng-obj-card');
    if (!card) document.querySelector('.engineering-object-mount')?.scrollIntoView({ behavior: 'instant', block: 'center' });
    return Boolean(card);
  }, null, { polling: 100 });
}

async function auditAll28ChaptersZhPhotosAndHotspots(page, baseUrl, mountName) {
  const failures = [];
  for (const chId of ALL_CHAPTER_IDS) {
    await page.goto(`${baseUrl}#${chId}`, { waitUntil: 'networkidle' });
    await page.locator(`.chapter-nav-link.is-active[data-ch-id="${chId}"]`).waitFor({ state: 'attached' });
    await page.locator('.article-headline, #route-dynamic h1').first().waitFor();
    await showEngineeringModel(page, chId);
    const photoPanel = page.locator('.eng-obj-photo-panel');
    await photoPanel.waitFor();

    const panelTexts = await photoPanel.evaluate(panel => {
      const list = [];
      for (const sel of ['.photo-category-badge', '.photo-scale-badge', '.photo-title', '.photo-caption', '.photo-metrology-hud', '.photo-match-note']) {
        const el = panel.querySelector(sel);
        if (el && el.innerText.trim()) list.push({ kind: sel, text: el.innerText.trim() });
      }
      panel.querySelectorAll('.photo-hotspot-pin').forEach((pin, idx) => {
        const aria = pin.getAttribute('aria-label') || '';
        if (aria.trim()) list.push({ kind: `hotspot-pin[${idx}]`, text: aria.trim() });
      });
      return list;
    });

    for (const item of panelTexts) {
      for (const f of auditZhTextSample(item.text, { isCitationArea: false })) {
        failures.push(`${mountName} #${chId} [${item.kind}]: ${f}`);
      }
    }

    const pinCount = await photoPanel.locator('.photo-hotspot-pin').count();
    if (pinCount === 0) {
      failures.push(`${mountName} #${chId}: 實體照片缺少微觀熱點標記 (.photo-hotspot-pin)`);
    }
    for (let i = 0; i < pinCount; i++) {
      await photoPanel.locator('.photo-hotspot-pin').nth(i).click();
      const tipText = await photoPanel.locator('.photo-hotspot-tooltip').evaluate(el => (el.innerText || '').trim());
      if (!tipText) {
        failures.push(`${mountName} #${chId} hotspot #${i + 1}: 點擊後未渲染提示內容`);
      } else {
        for (const f of auditZhTextSample(tipText, { isCitationArea: false })) {
          failures.push(`${mountName} #${chId} [hotspot #${i + 1}]: ${f}`);
        }
      }
    }
  }
  return failures;
}

// ---------------------------------------------------------------------------
// 多視窗排版幾何與定量行數品質檢查（1440×900 / 1280×800 / 1024×768 / 768×1024 / 390×844 / 320×568）
// ---------------------------------------------------------------------------
async function checkLayoutGeometry(page, label, viewport, options = {}) {
  const { routeKey = '' } = options;
  const report = await page.evaluate(({ width, routeKey }) => {
    const failures = [];
    const docScrollW = document.documentElement.scrollWidth;
    const winW = window.innerWidth;
    if (docScrollW > winW + 1) {
      const culprits = [...document.querySelectorAll('body *')]
        .filter(el => {
          const cs = getComputedStyle(el);
          if (cs.display === 'none' || cs.visibility === 'hidden') return false;
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.right > winW + 1;
        })
        .slice(0, 6)
        .map(el => `${el.tagName.toLowerCase()}.${String(el.className || '').replace(/\s+/g, '.')}(right=${Math.round(el.getBoundingClientRect().right)})`);
      failures.push(`水平溢位 scrollWidth=${docScrollW} > innerWidth=${winW} [${culprits.join(', ')}]`);
    }

    const header = document.querySelector('.app-header');
    if (header) {
      const hRect = header.getBoundingClientRect();
      if (hRect.height > 64.5) {
        failures.push(`頁首高度 ${Math.round(hRect.height)}px > 64px`);
      }

      // 檢查短站名與頁首可見控制項是否有文字截斷
      const brandShort = header.querySelector('.brand-title-short');
      if (brandShort && getComputedStyle(brandShort).display !== 'none') {
        if (brandShort.scrollWidth > brandShort.clientWidth + 1) {
          failures.push(`.brand-title-short 文字截斷 (scrollWidth=${brandShort.scrollWidth} > clientWidth=${brandShort.clientWidth})`);
        }
      }
      const brandTitle = header.querySelector('.brand-title');
      if (brandTitle && getComputedStyle(brandTitle).display !== 'none') {
        if (brandTitle.scrollWidth > brandTitle.clientWidth + 1) {
          failures.push(`.brand-title 文字截斷 (scrollWidth=${brandTitle.scrollWidth} > clientWidth=${brandTitle.clientWidth})`);
        }
      }

      // 檢查頁首直屬可見按鈕/連結彼此不重疊（排除收合時隱藏元素）
      const headerItems = [...header.querySelectorAll('a, button')].filter(el => {
        if (el.closest('[hidden], .header-more-panel:not(.is-force)')) {
          const panel = el.closest('.header-more-panel');
          if (panel && getComputedStyle(panel).display === 'none') return false;
        }
        const cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden') return false;
        const r = el.getBoundingClientRect();
        return r.width > 2 && r.height > 2;
      });

      for (let i = 0; i < headerItems.length; i++) {
        const a = headerItems[i].getBoundingClientRect();
        if (headerItems[i].scrollWidth > headerItems[i].clientWidth + 2 && getComputedStyle(headerItems[i]).overflowX !== 'auto') {
          failures.push(`頁首按鈕文字溢位/截斷: "${headerItems[i].innerText.trim()}" (scrollW=${headerItems[i].scrollWidth}, clientW=${headerItems[i].clientWidth})`);
        }
        for (let j = i + 1; j < headerItems.length; j++) {
          if (headerItems[i].contains(headerItems[j]) || headerItems[j].contains(headerItems[i])) continue;
          const b = headerItems[j].getBoundingClientRect();
          const overlapX = Math.min(a.right, b.right) - Math.max(a.left, b.left);
          const overlapY = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          if (overlapX > 2 && overlapY > 2) {
            failures.push(`頁首元素重疊: "${headerItems[i].innerText.trim() || headerItems[i].id}" 與 "${headerItems[j].innerText.trim() || headerItems[j].id}"`);
          }
        }
      }
    }

    // 檢查卡片/節點群組的同列相鄰元素不重疊
    const checkSiblingOverlap = (selector, groupName) => {
      const cards = [...document.querySelectorAll(selector)].filter(el => {
        if (el.closest('[hidden]')) return false;
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      });
      for (let i = 0; i < cards.length; i++) {
        const a = cards[i].getBoundingClientRect();
        for (let j = i + 1; j < cards.length; j++) {
          const b = cards[j].getBoundingClientRect();
          const overlapX = Math.min(a.right, b.right) - Math.max(a.left, b.left);
          const overlapY = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          if (overlapX > 3 && overlapY > 3) {
            failures.push(`${groupName} 卡片重疊 (index ${i} & ${j})`);
          }
        }
      }
    };
    checkSiblingOverlap('#home-slot .part-card', '首頁分部卡片');
    checkSiblingOverlap('#home-fab-flow .fab-station', '首頁 12 站按鈕');
    checkSiblingOverlap('.scenario-nav .scenario-choice', '情境選擇卡片');

    // 以 Range.getClientRects() 垂直帶狀分群精確計算元素內實際文字行數
    const countTextLines = el => {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const bands = [];
      let textNode;
      while ((textNode = walker.nextNode())) {
        if (!textNode.nodeValue || !textNode.nodeValue.trim()) continue;
        const p = textNode.parentElement;
        if (!p || p.closest('.anchor-link, .visually-hidden, svg')) continue;
        const cs = getComputedStyle(p);
        if (cs.display === 'none' || cs.visibility === 'hidden') continue;
        const range = document.createRange();
        range.selectNodeContents(textNode);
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
          if (!matched) {
            bands.push({ midY, height: rect.height });
          }
        }
      }
      return bands.length;
    };

    const assertLineBounds = (selector, maxLines, exactLines = null) => {
      const els = [...document.querySelectorAll(selector)].filter(el => {
        if (el.closest('[hidden]')) return false;
        const cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden') return false;
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      });
      for (const el of els) {
        const lines = countTextLines(el);
        const textPreview = (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 48);
        if (exactLines !== null && lines !== exactLines) {
          failures.push(`行數契約不符 ${selector}: 預期=${exactLines} 行, 實測=${lines} 行 ("${textPreview}")`);
        } else if (maxLines !== null && lines > maxLines) {
          failures.push(`行數超限 ${selector}: 上限=${maxLines} 行, 實測=${lines} 行 ("${textPreview}")`);
        }
      }
    };

    if (routeKey === '#home') {
      assertLineBounds('#fabFlowTitle', 1, 1);
      assertLineBounds('#homePartsTitle', 1, 1);
      if (width >= 390) {
        assertLineBounds('.home-hero h1', 2);
        assertLineBounds('.fab-station > span', 2);
        assertLineBounds('.part-card strong', width >= 768 ? 1 : 2, width >= 768 ? 1 : null);
      }
    } else if (routeKey === '#explore' || routeKey.startsWith('#explore/')) {
      assertLineBounds('.scenario-choice strong', 2);
      assertLineBounds('.flow-node strong', 2);
    } else if (routeKey === '#part/part-2') {
      assertLineBounds('.chapter-preview strong', width >= 768 ? 2 : 3);
    } else if (/^#(ch04|ch18|ch24)$/.test(routeKey)) {
      // 3.3.0：章號獨立成一行（Sam 2026-12-22 同意章節頁改版），標題本身的行數上限不變
      assertLineBounds('.article-headline .headline-number', 1, 1);
      assertLineBounds('.article-headline .headline-title', width >= 768 ? 2 : 3);
      assertLineBounds('.article-body h2', 2);
      assertLineBounds('.chapter-pagination.is-compact .nav-title', width >= 768 ? 1 : 2, width >= 768 ? 1 : null);
      assertLineBounds('#chapterPagerEnd .nav-title', width >= 1280 ? 2 : 3);
      // 3.3.0：本章重點與旁註在寬螢幕排在正文右側，不得與正文重疊；手機寬則先於正文
      const keys = document.querySelector('.chapter-key-takeaways')?.getBoundingClientRect();
      const main = document.querySelector('.section-main')?.getBoundingClientRect();
      if (!keys || !main) failures.push('章節頁缺少本章重點或第一節正文');
      else if (width >= 1280 ? keys.left < main.right : keys.bottom > main.top) failures.push(`本章重點與正文重疊 (重點 ${Math.round(keys.left)},${Math.round(keys.bottom)}；正文 ${Math.round(main.right)},${Math.round(main.top)})`);
    }

    return failures;
  }, { width: viewport.width, routeKey });

  return report.map(err => `${label} [${viewport.width}×${viewport.height}]: ${err}`);
}

// ---------------------------------------------------------------------------
// 主驗收流程
// ---------------------------------------------------------------------------
async function main() {
  assert.ok(
    auditZhTextSample('Click here for more information about water pressure').length > 0,
    'ALLOWED_ENGLISH_SENTENCE_WHITELIST 邊界失效：純英文長句未被 PROSE_ENGLISH_RE 攔截'
  );
  const { chromium } = resolvePlaywrightPackage();
  const launchOpts = resolveBrowserLaunchOptions();
  const { server, rootUrl, subpathUrl } = await startStaticServer();
  const browser = await chromium.launch(launchOpts);

  const allFailures = [];
  const summaryRows = [];

  const record = (name, failures) => {
    const ok = failures.length === 0;
    summaryRows.push({ name, ok, count: failures.length });
    if (!ok) allFailures.push(...failures);
    console.log(`[${ok ? 'PASS' : 'FAIL'}] ${name}${ok ? '' : ` (${failures.length} 項問題)`}`);
    for (const msg of failures) console.error(`  -> ${msg}`);
  };

  try {
    // =========================================================================
    // 1. 語言預設與切換契約 + 完整互動與語言純度走訪（同時測 / 與 /semiconductor-knowledge-hub/）
    // =========================================================================
    for (const [mountName, baseUrl] of [['根路徑 /', rootUrl], ['GitHub Pages 子路徑 /semiconductor-knowledge-hub/', subpathUrl]]) {
      const context = await browser.newContext({
        viewport: { width: 1440, height: 900 },
        reducedMotion: 'reduce'
      });
      const page = await context.newPage();
      page.setDefaultTimeout(10000);

      const consoleErrors = [];
      const pageErrors = [];
      const failedRequests = [];
      const httpFailures = [];
      let allowExpected404Doc = false;

      await page.route('**/*', route => {
        const reqUrl = route.request().url();
        if (reqUrl.startsWith(rootUrl) || reqUrl.startsWith('data:') || reqUrl.startsWith('blob:')) {
          return route.continue();
        }
        // 離線黑盒測試不發出任何對外網路請求
        return route.abort();
      });

      page.on('console', msg => {
        if (msg.type() === 'error') {
          const text = msg.text();
          if (allowExpected404Doc && /status of 404/i.test(text)) return;
          const locUrl = msg.location()?.url || '';
          if (/net::ERR_FAILED/i.test(text) && locUrl && !locUrl.startsWith(rootUrl)) return;
          consoleErrors.push(text);
        }
      });
      page.on('pageerror', err => pageErrors.push(err.message));
      page.on('requestfailed', req => {
        const reqUrl = req.url();
        if (reqUrl.startsWith(rootUrl)) {
          failedRequests.push(`${req.failure()?.errorText || 'failed'} -> ${reqUrl}`);
        }
      });
      page.on('response', res => {
        const resUrl = res.url();
        if (!resUrl.startsWith(rootUrl)) return;
        const status = res.status();
        if (allowExpected404Doc && status === 404 && res.request().resourceType() === 'document') return;
        if (status >= 400) {
          httpFailures.push(`HTTP ${status} -> ${resUrl}`);
        }
      });

      const resetCollectors = () => {
        consoleErrors.length = 0;
        pageErrors.length = 0;
        failedRequests.length = 0;
        httpFailures.length = 0;
      };
      const drainRuntimeFailures = stepLabel => {
        const f = [];
        for (const e of consoleErrors) f.push(`${stepLabel} console.error: ${e}`);
        for (const e of pageErrors) f.push(`${stepLabel} pageerror: ${e}`);
        for (const e of failedRequests) f.push(`${stepLabel} requestfailed: ${e}`);
        for (const e of httpFailures) f.push(`${stepLabel} httpError: ${e}`);
        resetCollectors();
        return f;
      };

      try {
        // 1A. 首次載入預設繁中 & 語系切換測試
        await page.goto(`${baseUrl}#home`, { waitUntil: 'networkidle' });
        await page.locator('#home-fab-flow .fab-station').first().waitFor();

        const langCheckFailures = [];
        const zhActive = await page.locator('.lang-btn[data-lang="zh"]').evaluate(el => ({
          isActive: el.classList.contains('is-active'),
          pressed: el.getAttribute('aria-pressed')
        }));
        if (!zhActive.isActive || zhActive.pressed !== 'true') {
          langCheckFailures.push(`${mountName} 首次載入預設語系按鈕非 zh (${JSON.stringify(zhActive)})`);
        }
        const brandZh = await page.locator('.brand-title').innerText();
        if (!/半導體/.test(brandZh)) {
          langCheckFailures.push(`${mountName} 預設中文品牌名稱應含中文，實際: "${brandZh}"`);
        }

        // 切換 EN -> 驗證無錯且切換為英文 -> 切回 zh -> 恢復繁體中文
        await page.locator('.lang-btn[data-lang="en"]').click();
        await page.waitForFunction(() => document.documentElement.lang === 'en');
        const brandEn = await page.locator('.brand-title').innerText();
        if (!/Semiconductor Knowledge Hub/i.test(brandEn)) {
          langCheckFailures.push(`${mountName} 切換 EN 後品牌名稱異常: "${brandEn}"`);
        }
        await page.locator('.lang-btn[data-lang="zh"]').click();
        await page.waitForFunction(() => document.documentElement.lang === 'zh-Hant');

        langCheckFailures.push(...(await auditZhTextSample(await page.locator('.brand-title').innerText(), {})).map(x => `${mountName} brand: ${x}`));
        langCheckFailures.push(...drainRuntimeFailures(`${mountName} 語系切換`));
        record(`${mountName} 預設繁體中文與雙語切換`, langCheckFailures);

        // 1B. #home（含 12 站導覽切換、分部卡片、#part/part-0、#glossary）
        const homeFailures = [];
        const stationCount = await page.locator('#home-fab-flow .fab-station').count();
        if (stationCount !== 12) homeFailures.push(`${mountName} #home-fab-flow 站數應為 12，實際 ${stationCount}`);
        await page.locator('#home-fab-flow .fab-station').nth(2).click();
        const detailLink = await page.locator('#fabFlowDetail a').getAttribute('href');
        if (detailLink !== '#ch04') homeFailures.push(`${mountName} 第 3 站應連到 #ch04，實際 ${detailLink}`);
        const partCount = await page.locator('#home-slot .part-card').count();
        if (partCount < 8) homeFailures.push(`${mountName} 首頁分部卡片應 >= 8，實際 ${partCount}`);
        homeFailures.push(...(await collectVisibleTextAndAudit(page, `${mountName} #home`)));
        homeFailures.push(...(await checkLayoutGeometry(page, `${mountName} #home`, { width: 1440, height: 900 })));
        await page.locator('#headerSettingsBtn').click();
        homeFailures.push(...(await collectVisibleTextAndAudit(page, `${mountName} #headerSettingsPanel`)));
        await page.keyboard.press('Escape');

        for (const subRoute of ['#part/part-0', '#glossary']) {
          await page.goto(`${baseUrl}${subRoute}`, { waitUntil: 'networkidle' });
          await page.locator('#route-dynamic h1').waitFor();
          homeFailures.push(...(await collectVisibleTextAndAudit(page, `${mountName} ${subRoute}`)));
          homeFailures.push(...(await checkLayoutGeometry(page, `${mountName} ${subRoute}`, { width: 1440, height: 900 })));
        }
        homeFailures.push(...drainRuntimeFailures(`${mountName} 首頁與總覽`));
        record(`${mountName} #home / #part/part-0 / #glossary`, homeFailures);

        // 1C. #explore 與 5 大情境深連結 + 圖例檢視 + 訊號實驗室 + 概念判斷練習
        const exploreFailures = [];
        const scenarioDeepLinks = [
          ['#explore', '#scenarioHeading'],
          ['#explore/journey/wafer', '#detailTitle'],
          ['#explore/pattern/expose', '#detailTitle'],
          ['#explore/quality/decision', '#detailTitle'],
          ['#explore/packaging/stack', '#detailTitle'],
          ['#explore/dispatch/recipe', '#detailTitle']
        ];
        for (const [hash, waitSel] of scenarioDeepLinks) {
          await page.goto(`${baseUrl}${hash}`, { waitUntil: 'networkidle' });
          await page.locator(waitSel).waitFor();
          exploreFailures.push(...(await collectVisibleTextAndAudit(page, `${mountName} ${hash}`)));
          exploreFailures.push(...(await checkLayoutGeometry(page, `${mountName} ${hash}`, { width: 1440, height: 900 })));
        }

        // 操作品質訊號實驗室與概念練習
        // 3.4.0：點流程圖的站點後，畫面須停在該站解說，焦點也須在標題上（3.3.0 以前因判斷條件找錯外框而失效）
        await page.goto(`${baseUrl}#explore/pattern/film`, { waitUntil: 'networkidle' });
        // 3.5.0：滑過主要動作時底色不得變淺而看不見白字（3.4.6 對比只有 1.17）
        await page.locator('.step-next').first().hover();
        await page.waitForTimeout(250);
        const hoverContrast = await page.locator('.step-next').first().evaluate(el => {
          const luminance = color => color.match(/[\d.]+/g).slice(0, 3).map(v => v / 255)
            .map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
            .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
          const [light, dark] = [getComputedStyle(el).color, getComputedStyle(el).backgroundColor].map(luminance).sort((a, b) => b - a);
          return (light + 0.05) / (dark + 0.05);
        });
        if (hoverContrast < 4.5) exploreFailures.push(`${mountName} #explore 滑過「下一站」時文字對比不足：${hoverContrast.toFixed(2)}`);
        await page.locator('.flow-node[href="#explore/pattern/clean"]').click();
        const revealed = await page.waitForFunction(() => {
          const title = document.querySelector('#detailTitle');
          const rect = title?.getBoundingClientRect();
          return location.hash === '#explore/pattern/clean' && document.activeElement === title && rect.top >= 0 && rect.bottom <= innerHeight;
        }, null, { timeout: 5000 }).catch(() => null);
        if (!revealed) exploreFailures.push(`${mountName} #explore 點站點後未捲到該站解說或焦點遺失`);

        await page.goto(`${baseUrl}#explore/quality/decision`, { waitUntil: 'networkidle' });
        await page.locator('.signal-toggle').click();
        await page.locator('#signalLab:not([hidden])').waitFor();
        await page.locator('[data-signal-example="single"]').click();
        await page.locator('#signalPrevious').click();
        await page.locator('#signalNext').click();
        exploreFailures.push(...(await collectVisibleTextAndAudit(page, `${mountName} 訊號判讀實驗室`)));

        await page.locator('.practice-choice').first().click();
        await page.locator('.practice-feedback strong').waitFor();
        exploreFailures.push(...(await collectVisibleTextAndAudit(page, `${mountName} 概念判斷練習`)));

        // 操作圖例檢視彈窗
        await page.locator('.diagram-launch').click();
        await page.locator('.diagram-dialog[open]').waitFor();
        exploreFailures.push(...(await collectVisibleTextAndAudit(page, `${mountName} 圖例檢視燈箱`)));
        if (await pageScrollsBehind(page)) exploreFailures.push(`${mountName} #explore 圖例檢視開著時背後的頁面仍可捲動`);
        await page.locator('#diagramClose').click();

        exploreFailures.push(...drainRuntimeFailures(`${mountName} #explore`));
        record(`${mountName} #explore 5 情境、訊號實驗室、練習與圖例檢視`, exploreFailures);

        // 1D. 代表章節與附錄（含 Engineering Object、沙盒、快測、OCAP + 8D、照片燈箱）
        const chapterRoutes = ['#ch00', '#ch04', '#ch12', '#ch13', '#ch16', '#ch21', '#app-glossary', '#app-jargon', '#app-reading'];
        const chapterFailures = [];
        for (const hash of chapterRoutes) {
          await page.goto(`${baseUrl}${hash}`, { waitUntil: 'networkidle' });
          await page.locator('.article-headline, #route-dynamic h1').first().waitFor();
          await showEngineeringModel(page, hash.slice(1));
          chapterFailures.push(...(await collectVisibleTextAndAudit(page, `${mountName} ${hash}`)));
          chapterFailures.push(...(await checkLayoutGeometry(page, `${mountName} ${hash}`, { width: 1440, height: 900 })));
        }

        // 在 #ch04 測試全部互動控制與子彈窗
        await page.goto(`${baseUrl}#ch04`, { waitUntil: 'networkidle' });
        await showEngineeringModel(page, 'ch04');
        // 3.5.0：捲到互動模型時，大綱仍須標出目前位置（模型自己的小標題不在大綱裡）
        await page.locator('.eng-obj-card h3').first().evaluate(el => window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 60, behavior: 'instant' }));
        await page.waitForTimeout(300); // 等捲動處理完，否則看到的是上一段留下的標記
        if (await page.locator('.toc-link.is-active').count() !== 1) chapterFailures.push(`${mountName} #ch04 捲到互動模型時大綱沒有標出目前位置`);
        for (const mode of ['schematic', 'photo', 'overlay', 'split']) {
          const btn = page.locator(`.eng-obj-card [data-view-mode="${mode}"]`);
          if (await btn.count()) {
            await btn.click();
            chapterFailures.push(...(await collectVisibleTextAndAudit(page, `${mountName} #ch04 mode=${mode}`)));
          }
          // 3.5.0：疊合檢視的標註須落在照片的正確位置且全部看得到（3.4.6 依外框定位，最多偏離照片寬高的 25%）
          if (mode === 'overlay') {
            const drift = await page.evaluate(() => {
              const image = document.querySelector('.photo-img-wrap img');
              const frame = image.getBoundingClientRect();
              const scale = Math.min(frame.width / image.naturalWidth, frame.height / image.naturalHeight);
              const [width, height] = [image.naturalWidth * scale, image.naturalHeight * scale];
              return Math.max(...[...document.querySelectorAll('.photo-hotspot-pin')].map(pin => {
                const box = pin.getBoundingClientRect();
                return Math.hypot((box.left + box.right) / 2 - (frame.right - width + width * parseFloat(pin.style.left) / 100),
                  (box.top + box.bottom) / 2 - (frame.top + (frame.height - height) / 2 + height * parseFloat(pin.style.top) / 100));
              }));
            });
            if (!(drift < 2)) chapterFailures.push(`${mountName} #ch04 疊合檢視的標註偏離照片 ${drift}px`);
          }
        }

        // 3.5.0：全螢幕模型上再開視窗，按一次 Esc 只關最上層
        await page.locator('.eng-obj-card [data-action="fullscreen"]').click();
        await page.locator('.btn-open-calc').click();
        const layers = [];
        for (let press = 0; press < 2; press += 1) {
          await page.keyboard.press('Escape');
          await page.waitForTimeout(100);
          layers.push(await page.locator('dialog[open]').count());
        }
        if (layers.join() !== '1,0') chapterFailures.push(`${mountName} #ch04 Esc 沒有逐層關閉：${layers.join()}`);

        // 物理沙盒
        await page.locator('.btn-open-calc').click();
        await page.locator('.physics-calc-modal[open] .math-frac').first().waitFor(); // 3.4.1：公式須排版，不得顯示 LaTeX 原始碼
        if (await page.locator('.calc-preset-btn').count()) {
          await page.locator('.calc-preset-btn').first().click();
        }
        chapterFailures.push(...(await collectVisibleTextAndAudit(page, `${mountName} #ch04 物理沙盒`)));
        // 3.4.3：用真實滑鼠拖曳，重畫時不得換掉正在拖的滑桿；手機上圖內文字須依實際寬度繪製，不得跟著縮小
        const calcSlider = page.locator('#param-wavelength');
        await calcSlider.scrollIntoViewIfNeeded();
        const track = await calcSlider.boundingBox();
        const dragValues = new Set();
        await page.mouse.move(track.x + track.width * 0.2, track.y + track.height / 2);
        await page.mouse.down();
        for (const part of [0.4, 0.6, 0.8]) {
          await page.mouse.move(track.x + track.width * part, track.y + track.height / 2, { steps: 3 });
          dragValues.add(await page.locator('#val-wavelength').innerText());
        }
        await page.mouse.up();
        if (dragValues.size < 3) chapterFailures.push(`${mountName} #ch04 物理沙盒 滑桿無法連續拖曳：${[...dragValues].join('、')}`);
        await page.setViewportSize({ width: 390, height: 844 });
        const readable = await page.waitForFunction(() => {
          const svg = document.querySelector('.physics-calc-modal[open] .sensitivity-plot-container > svg');
          const smallest = Math.min(...[...svg.querySelectorAll('text')].map(text => Number(text.getAttribute('font-size'))));
          return smallest * svg.getScreenCTM().a >= 11.5;
        }, null, { timeout: 5000 }).then(() => true, () => false);
        if (!readable) chapterFailures.push(`${mountName} #ch04 物理沙盒 手機寬度時圖內文字小於 12px`);
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.locator('.calc-close-btn').click();

        // 隨堂快測
        await page.locator('.btn-open-quiz').click();
        await page.locator('.quiz-modal[open]').waitFor();
        await page.locator('.quiz-opt-btn').first().click();
        // 3.4.6：選答與提交都會重建內容，鍵盤焦點不得掉到視窗外
        const quizFocus = () => page.evaluate(() => document.activeElement.closest('.quiz-modal') ? document.activeElement.dataset.idx ?? '視窗' : '視窗外');
        const focusAfterPick = await quizFocus();
        await page.locator('.quiz-submit-btn').click();
        const focusAfterSubmit = await quizFocus();
        if (focusAfterPick !== '0' || focusAfterSubmit !== '視窗') {
          chapterFailures.push(`${mountName} #ch04 隨堂快測 鍵盤焦點不正確：選答後 ${focusAfterPick}，提交後 ${focusAfterSubmit}`);
        }
        chapterFailures.push(...(await collectVisibleTextAndAudit(page, `${mountName} #ch04 隨堂快測`)));
        await page.locator('.quiz-close-btn').click();

        // OCAP 與 .btn-print-8d 報告表
        await page.locator('.btn-open-ocap').click();
        await page.locator('.ocap-modal[open]').waitFor();
        chapterFailures.push(...(await collectVisibleTextAndAudit(page, `${mountName} #ch04 OCAP 彈窗`)));
        const btn8d = page.locator('.ocap-modal .btn-print-8d');
        if ((await btn8d.count()) === 0) {
          chapterFailures.push(`${mountName} #ch04 OCAP 缺少 .btn-print-8d 按鈕`);
        } else {
          await btn8d.click();
          await page.waitForTimeout(200);
          // 檢查 8D 互動是否渲染出新視窗/面板/內容或無 JS 錯誤
          const has8dDialogOrPanel = await page.evaluate(() => {
            const dialogs = [...document.querySelectorAll('dialog[open]')];
            return dialogs.some(d => /8D/i.test(d.textContent || '')) || Boolean(document.querySelector('.eight-d-modal[open], .eight-d-panel, #eightDModal.is-open'));
          });
          if (!has8dDialogOrPanel) {
            chapterFailures.push(`${mountName} #ch04 點擊 .btn-print-8d 後未開啟 8D 報告檢視介面`);
          } else {
            chapterFailures.push(...(await collectVisibleTextAndAudit(page, `${mountName} #ch04 8D 異常報告`)));
            // 3.5.0：按收合後報告必須真的收起，再按一次可重新展開
            const report8d = page.locator('.ocap-8d-panel');
            await page.locator('.btn-close-8d').click();
            const collapsed = !(await report8d.isVisible());
            await btn8d.click();
            if (!collapsed || !(await report8d.isVisible())) chapterFailures.push(`${mountName} #ch04 8D 異常報告 收合或重新展開無效`);
            // 3.5.0：列印時要印出 8D 報告本身（3.4.6 印出的是章節頁，沒有報告）
            await page.emulateMedia({ media: 'print' });
            const printed = [await report8d.isVisible(), await page.locator('.app-container').isVisible()];
            await page.emulateMedia({ media: 'screen' });
            if (printed.join() !== 'true,false') chapterFailures.push(`${mountName} #ch04 8D 異常報告 列印內容不正確（報告、章節頁）：${printed.join()}`);
            // 關閉可能額外開啟的 8D dialog
            await page.keyboard.press('Escape');
            await page.waitForTimeout(100);
          }
        }
        if (await page.locator('.ocap-modal[open]').count()) {
          await page.locator('.ocap-close-btn').click();
        }

        // 實體照片高解析燈箱
        await page.locator('.btn-open-lightbox').click();
        await page.locator('.photo-lightbox-modal[open]').waitFor();
        chapterFailures.push(...(await collectVisibleTextAndAudit(page, `${mountName} #ch04 實體照片燈箱`)));
        // 3.4.4：照片拖出範圍仍跟著滑鼠、放開就停；換張後按 Esc，頁面與記憶體都不得留下已關閉的視窗
        const photoArea = await page.locator('.lightbox-viewport').boundingBox();
        // 3.5.0：觸控拖曳靠 pointer 事件，照片區須關掉瀏覽器自己的捲動，手指才拖得動
        if (await page.locator('.lightbox-viewport').evaluate(area => getComputedStyle(area).touchAction) !== 'none') chapterFailures.push(`${mountName} #ch04 實體照片燈箱 觸控無法拖曳`);
        const photoShift = () => page.locator('.lightbox-transform-layer').evaluate(layer => new DOMMatrix(layer.style.transform).e);
        const [photoX, photoY] = [photoArea.x + photoArea.width / 2, photoArea.y + 8];
        await page.mouse.move(photoX, photoY);
        await page.mouse.down();
        await page.mouse.move(3, 3, { steps: 4 });
        // 3.4.5：拖到標題列不得選取文字，否則下一次拖曳會變成拖走文字；按下照片後鍵盤焦點要回到視窗，方向鍵才能用
        const [pickedText, photoFocused] = await page.evaluate(() => {
          const selection = window.getSelection();
          return [selection.rangeCount ? selection.getRangeAt(0).toString().trim() : '', document.activeElement.matches('.photo-lightbox-modal')];
        });
        if (pickedText || !photoFocused) {
          chapterFailures.push(`${mountName} #ch04 實體照片燈箱 拖曳時選取了「${pickedText.slice(0, 20)}」，焦點在視窗：${photoFocused}`);
        }
        await page.mouse.up();
        const firstShift = await photoShift();
        await page.mouse.move(photoX, photoY, { steps: 4 });
        await page.mouse.down();
        await page.mouse.move(photoX + 40, 2, { steps: 4 });
        await page.mouse.up();
        const secondShift = await photoShift();
        await page.mouse.move(photoX - 60, photoY, { steps: 4 });
        const finalShift = await photoShift();
        if (firstShift >= 0 || secondShift !== firstShift + 40 || finalShift !== secondShift) {
          chapterFailures.push(`${mountName} #ch04 實體照片燈箱 拖曳不正確：${firstShift} → ${secondShift} → ${finalShift}`);
        }
        await page.locator('.lb-next').click();
        // 3.4.6：換張會重建內容，按鈕與方向鍵都要能連續使用
        const photoSteps = [];
        for (const key of ['ArrowRight', 'ArrowRight', 'ArrowLeft', 'Enter']) {
          await page.keyboard.press(key);
          photoSteps.push(await page.locator('.lightbox-badge').innerText());
        }
        if (photoSteps.join() !== 'CH06,CH07,CH06,CH07') {
          chapterFailures.push(`${mountName} #ch04 實體照片燈箱 連續按鍵換張不正確：${photoSteps.join()}`);
        }
        await page.evaluate(() => { window.closedPhoto = new WeakRef(document.querySelector('.photo-lightbox-modal')); });
        await page.keyboard.press('Escape');
        // 瀏覽器會暫時記住最後操作的視窗，所以再開關一次，確認前一個已釋放
        await page.locator('.btn-open-lightbox').click();
        await page.locator('.photo-lightbox-modal[open]').waitFor();
        await page.keyboard.press('Escape');
        let photoKept = true;
        for (let i = 0; i < 10 && photoKept; i += 1) {
          await page.waitForTimeout(100);
          await page.requestGC();
          photoKept = await page.evaluate(() => Boolean(window.closedPhoto.deref()));
        }
        if (photoKept) chapterFailures.push(`${mountName} #ch04 實體照片燈箱 關閉後仍留在記憶體`);
        // 瀏覽器自行關閉（例如手機返回鍵）時，四種彈窗都須從頁面移除
        const stuckModals = await page.evaluate(async () => {
          const modals = await import('./engineering-object-controls.js');
          const stuck = [];
          for (const open of ['openPhysicsCalculator', 'openQuizModal', 'openOcapModal', 'openPhotoLightbox']) {
            modals[open]('ch04', 'zh', document);
            const dialog = document.querySelector('dialog[open]');
            dialog.close();
            await new Promise(resolve => setTimeout(resolve, 50));
            if (dialog.isConnected) stuck.push(open);
          }
          return stuck;
        });
        if (stuckModals.length) chapterFailures.push(`${mountName} #ch04 關閉後仍留在頁面：${stuckModals.join('、')}`);
        const scrollsBehind = [];
        await page.evaluate(() => window.scrollTo({ top: 900, behavior: 'instant' }));
        for (const opener of ['#openAtlasBtn', '#openJargonBtn', '#openSearchBtn', '#openShortcutsBtn', '[data-action="fullscreen"]', '.btn-open-calc', '.btn-open-quiz', '.btn-open-ocap', '.btn-open-lightbox']) {
          await page.locator(opener).first().evaluate(button => button.click());
          await page.locator('dialog[open], .atlas-modal.is-open, .jargon-modal.is-open').waitFor();
          if (await pageScrollsBehind(page)) scrollsBehind.push(opener);
          await page.keyboard.press('Escape');
          await page.waitForFunction(() => !document.querySelector('dialog[open], .atlas-modal.is-open, .jargon-modal.is-open'));
        }
        if (scrollsBehind.length) chapterFailures.push(`${mountName} #ch04 視窗開著時背後的頁面仍可捲動：${scrollsBehind.join('、')}`);
        await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
        await pageScrollsBehind(page);
        if (!(await page.evaluate(() => window.scrollY))) chapterFailures.push(`${mountName} #ch04 視窗全部關閉後頁面無法捲動`);

        chapterFailures.push(...drainRuntimeFailures(`${mountName} 章節與工程物件`));
        record(`${mountName} 9 篇代表章節與工程互動彈窗（含 8D）`, chapterFailures);

        // 1E. 全域彈窗（#atlasModal AMHS、#jargonModal、#searchModal）
        const modalFailures = [];
        await page.locator('#openAtlasBtn').click();
        await page.locator('#atlasModal.is-open').waitFor();
        await page.locator('#toggleQtimeBtn').click();
        await page.locator('#startOhtSimBtn').click();
        await page.waitForTimeout(150);
        modalFailures.push(...(await collectVisibleTextAndAudit(page, `${mountName} #atlasModal`)));
        await page.locator('#startOhtSimBtn').click();
        // 3.4.0：矮螢幕（橫放手機、又窄又矮）選站點後卡片須捲到清單頂端，捲清單時目前這一站須跟著換
        for (const size of [{ width: 667, height: 375 }, { width: 390, height: 540 }]) {
          await page.setViewportSize(size);
          await page.locator('#atlasRail [data-step-num="08"]').click();
          const atStation = num => page.waitForFunction(n => {
            const list = document.querySelector('#atlasGrid').getBoundingClientRect();
            const card = document.querySelector('#atlasGrid .is-active-step');
            const offset = card.getBoundingClientRect().top - list.top;
            return card.dataset.stepNum === n && Math.abs(offset) <= 2 && list.top < innerHeight - 60;
          }, num, { timeout: 5000 }).then(() => true, () => false);
          const picked = await atStation('08');
          await page.locator('#atlasGrid').evaluate(list => { list.scrollTop = list.querySelector('[data-step-num="05"]').offsetTop - list.offsetTop; });
          if (!picked || !(await atStation('05'))) modalFailures.push(`${mountName} #atlasModal ${size.width}×${size.height} 選站點或捲動清單後，卡片與目前這一站不一致`);
        }
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.locator('#closeAtlasBtn').click();

        await page.locator('#openJargonBtn').click();
        await page.locator('#jargonModal.is-open').waitFor();
        await page.locator('#jargonSearchInput').fill('CMP');
        await page.waitForTimeout(100);
        modalFailures.push(...(await collectVisibleTextAndAudit(page, `${mountName} #jargonModal`)));
        await page.locator('#closeJargonBtn').click();

        await page.locator('#openSearchBtn').click();
        await page.locator('#searchModal.is-open').waitFor();
        await page.locator('#searchModalInput').fill('微影');
        await page.locator('[data-search-target]').first().waitFor();
        modalFailures.push(...(await collectVisibleTextAndAudit(page, `${mountName} #searchModal`)));
        await page.locator('#closeSearchBtn').click();

        modalFailures.push(...drainRuntimeFailures(`${mountName} 全域彈窗`));
        record(`${mountName} #atlasModal / #jargonModal / #searchModal`, modalFailures);

        // 1F. 靜態預渲染頁與 404（淺層 + 深層 /zh/nonexistent/）
        const staticFailures = [];
        await page.goto(`${baseUrl}zh/ch04/index.html`, { waitUntil: 'networkidle' });
        await page.locator('h1').waitFor();
        staticFailures.push(...(await collectVisibleTextAndAudit(page, `${mountName} zh/ch04/index.html`)));
        staticFailures.push(...(await checkLayoutGeometry(page, `${mountName} zh/ch04/index.html`, { width: 1440, height: 900 })));
        staticFailures.push(...drainRuntimeFailures(`${mountName} zh/ch04/index.html`));

        allowExpected404Doc = true;
        for (const missingPath of ['nonexistent-page.html', 'zh/nonexistent/']) {
          await page.goto(`${baseUrl}${missingPath}`, { waitUntil: 'networkidle' });
          await page.locator('.not-found h1').waitFor();
          const cssLoaded = await page.evaluate(() => {
            const h1 = document.querySelector('.not-found h1');
            return Boolean(h1 && document.styleSheets.length > 0 && getComputedStyle(document.body).margin === '0px');
          });
          if (!cssLoaded) {
            staticFailures.push(`${mountName} ${missingPath}: 404.html 樣式表未正確載入`);
          }
          staticFailures.push(...(await collectVisibleTextAndAudit(page, `${mountName} 404 (${missingPath})`)));
          staticFailures.push(...drainRuntimeFailures(`${mountName} 404 (${missingPath})`));
        }
        allowExpected404Doc = false;

        if (mountName === '根路徑 /') {
          const notFoundHtml = await readFile(path.join(SITE_DIR, '404.html'), 'utf8');
          const checkPage = await context.newPage();
          checkPage.setDefaultTimeout(10000);
          await checkPage.route('**/*', route => {
            const reqUrl = route.request().url();
            if (reqUrl.startsWith(rootUrl) || reqUrl.startsWith('data:') || reqUrl.startsWith('blob:')) {
              return route.continue();
            }
            return route.abort();
          });
          await checkPage.route(`${rootUrl}semiconductor-knowledge-hub`, route => route.fulfill({
            status: 404,
            contentType: 'text/html; charset=utf-8',
            body: notFoundHtml
          }));
          try {
            await checkPage.goto(`${rootUrl}semiconductor-knowledge-hub`, { waitUntil: 'networkidle' });
            await checkPage.locator('.not-found h1').waitFor();
            const probe404 = await checkPage.evaluate(() => ({
              siteRoot: window.__SITE_ROOT,
              homeHref: document.querySelector('[data-site-link="index.html#home"]')?.getAttribute('href') || null,
              cssLoaded: document.styleSheets.length > 0 && getComputedStyle(document.body).margin === '0px'
            }));
            if (probe404.siteRoot !== '/semiconductor-knowledge-hub/') {
              staticFailures.push(`404 (/semiconductor-knowledge-hub 無斜線): window.__SITE_ROOT 應為 '/semiconductor-knowledge-hub/'，實際為 ${JSON.stringify(probe404.siteRoot)}`);
            }
            if (probe404.homeHref !== '/semiconductor-knowledge-hub/index.html#home') {
              staticFailures.push(`404 (/semiconductor-knowledge-hub 無斜線): [data-site-link] href 應為 '/semiconductor-knowledge-hub/index.html#home'，實際為 ${JSON.stringify(probe404.homeHref)}`);
            }
            if (!probe404.cssLoaded) {
              staticFailures.push('404 (/semiconductor-knowledge-hub 無斜線): 樣式表未正確載入');
            }
          } finally {
            await checkPage.close();
          }
        }

        record(`${mountName} 靜態頁 zh/ch04 與深/淺層 404.html`, staticFailures);

        // 1G. 全 28 章 ZH 實體照片圖說與微觀熱點純度掃描（於根路徑執行一次）
        if (mountName === '根路徑 /') {
          const zhPhotoFailures = await auditAll28ChaptersZhPhotosAndHotspots(page, baseUrl, mountName);
          zhPhotoFailures.push(...drainRuntimeFailures(`${mountName} 全 28 章 ZH 熱點與圖說`));
          record('全 28 章 ZH 實體照片圖說與微觀熱點純度', zhPhotoFailures);
        }
      } finally {
        await context.close();
      }
    }

    // =========================================================================
    // 1H. 完整 EN 模式雙語純度審計（路由、工程物件四視圖、沙盒/快測/OCAP/8D、燈箱熱點、全域彈窗、靜態頁、404）
    // =========================================================================
    {
      const enFailures = [];
      const enContext = await browser.newContext({
        viewport: { width: 1440, height: 900 },
        reducedMotion: 'reduce'
      });
      const enPage = await enContext.newPage();
      enPage.setDefaultTimeout(10000);

      const enConsoleErrors = [];
      const enPageErrors = [];
      const enFailedReqs = [];
      const enHttpErrors = [];
      let enAllow404 = false;

      await enPage.route('**/*', route => {
        const reqUrl = route.request().url();
        if (reqUrl.startsWith(rootUrl) || reqUrl.startsWith('data:') || reqUrl.startsWith('blob:')) {
          return route.continue();
        }
        return route.abort();
      });
      enPage.on('console', msg => {
        if (msg.type() === 'error') {
          const text = msg.text();
          if (enAllow404 && /status of 404/i.test(text)) return;
          const locUrl = msg.location()?.url || '';
          if (/net::ERR_FAILED/i.test(text) && locUrl && !locUrl.startsWith(rootUrl)) return;
          enConsoleErrors.push(text);
        }
      });
      enPage.on('pageerror', err => enPageErrors.push(err.message));
      enPage.on('requestfailed', req => {
        if (req.url().startsWith(rootUrl)) enFailedReqs.push(`${req.failure()?.errorText || 'failed'} -> ${req.url()}`);
      });
      enPage.on('response', res => {
        if (!res.url().startsWith(rootUrl)) return;
        const status = res.status();
        if (enAllow404 && status === 404 && res.request().resourceType() === 'document') return;
        if (status >= 400) enHttpErrors.push(`HTTP ${status} -> ${res.url()}`);
      });

      const drainEnRuntime = stepLabel => {
        const f = [];
        for (const e of enConsoleErrors) f.push(`${stepLabel} console.error: ${e}`);
        for (const e of enPageErrors) f.push(`${stepLabel} pageerror: ${e}`);
        for (const e of enFailedReqs) f.push(`${stepLabel} requestfailed: ${e}`);
        for (const e of enHttpErrors) f.push(`${stepLabel} httpError: ${e}`);
        enConsoleErrors.length = 0;
        enPageErrors.length = 0;
        enFailedReqs.length = 0;
        enHttpErrors.length = 0;
        return f;
      };

      try {
        await enPage.goto(`${rootUrl}#home`, { waitUntil: 'networkidle' });
        await enPage.locator('#home-fab-flow .fab-station').first().waitFor();
        await enPage.locator('.lang-btn[data-lang="en"]').click();
        await enPage.waitForFunction(() => document.documentElement.lang === 'en');

        for (const [hash, waitSel] of [
          ['#home', '#home-slot .part-card'],
          ['#explore', '#scenarioHeading'],
          ['#explore/quality/decision', '#detailTitle'],
          ['#part/part-0', '.chapter-preview'],
          ['#part/part-2', '.chapter-preview'],
          ['#glossary', '#glossaryList .glossary-entry']
        ]) {
          await enPage.goto(`${rootUrl}${hash}`, { waitUntil: 'networkidle' });
          await enPage.locator(waitSel).first().waitFor();
          enFailures.push(...(await collectVisibleEnTextAndAudit(enPage, `EN ${hash}`)));
        }

        // EN #explore/quality/decision 訊號實驗室、練習與圖例檢視
        await enPage.goto(`${rootUrl}#explore/quality/decision`, { waitUntil: 'networkidle' });
        await enPage.locator('#detailTitle').waitFor();
        await enPage.locator('.signal-toggle').click();
        await enPage.locator('#signalLab:not([hidden])').waitFor();
        enFailures.push(...(await collectVisibleEnTextAndAudit(enPage, 'EN 訊號判讀實驗室')));
        await enPage.locator('.practice-choice').first().click();
        await enPage.locator('.practice-feedback strong').waitFor();
        enFailures.push(...(await collectVisibleEnTextAndAudit(enPage, 'EN 概念判斷練習')));
        await enPage.locator('.diagram-launch').click();
        await enPage.locator('.diagram-dialog[open]').waitFor();
        enFailures.push(...(await collectVisibleEnTextAndAudit(enPage, 'EN 圖例檢視燈箱')));
        await enPage.locator('#diagramClose').click();

        // EN 代表章節與附錄
        const enChapters = ['#ch00', '#ch04', '#ch12', '#ch13', '#ch16', '#ch18', '#ch21', '#ch24', '#app-glossary', '#app-jargon', '#app-reading'];
        for (const hash of enChapters) {
          const chId = hash.slice(1);
          await enPage.goto(`${rootUrl}${hash}`, { waitUntil: 'networkidle' });
          await enPage.locator(`.chapter-nav-link.is-active[data-ch-id="${chId}"]`).waitFor({ state: 'attached' });
          await enPage.locator('.article-headline, #route-dynamic h1').first().waitFor();
          await showEngineeringModel(enPage, chId);
          enFailures.push(...(await collectVisibleEnTextAndAudit(enPage, `EN ${hash}`)));
        }

        // EN #ch04 工程物件四視圖、熱點、物理沙盒、隨堂快測、OCAP + 8D、照片燈箱 + 熱點
        await enPage.goto(`${rootUrl}#ch04`, { waitUntil: 'networkidle' });
        await showEngineeringModel(enPage, 'ch04');
        for (const mode of ['schematic', 'photo', 'overlay', 'split']) {
          const btn = enPage.locator(`.eng-obj-card [data-view-mode="${mode}"]`);
          if (await btn.count()) {
            await btn.click();
            enFailures.push(...(await collectVisibleEnTextAndAudit(enPage, `EN #ch04 mode=${mode}`)));
          }
        }

        const ch04Pins = await enPage.locator('.eng-obj-photo-panel .photo-hotspot-pin').count();
        for (let i = 0; i < ch04Pins; i++) {
          await enPage.locator('.eng-obj-photo-panel .photo-hotspot-pin').nth(i).click();
          enFailures.push(...(await collectVisibleEnTextAndAudit(enPage, `EN #ch04 photo-hotspot #${i + 1}`)));
        }

        await enPage.locator('.btn-open-calc').click();
        await enPage.locator('.physics-calc-modal[open] .math-frac').first().waitFor();
        if (await enPage.locator('.calc-preset-btn').count()) {
          await enPage.locator('.calc-preset-btn').first().click();
        }
        enFailures.push(...(await collectVisibleEnTextAndAudit(enPage, 'EN #ch04 物理沙盒')));
        await enPage.locator('.calc-close-btn').click();

        await enPage.locator('.btn-open-quiz').click();
        await enPage.locator('.quiz-modal[open]').waitFor();
        await enPage.locator('.quiz-opt-btn').first().click();
        await enPage.locator('.quiz-submit-btn').click();
        enFailures.push(...(await collectVisibleEnTextAndAudit(enPage, 'EN #ch04 隨堂快測')));
        await enPage.locator('.quiz-close-btn').click();

        await enPage.locator('.btn-open-ocap').click();
        await enPage.locator('.ocap-modal[open]').waitFor();
        enFailures.push(...(await collectVisibleEnTextAndAudit(enPage, 'EN #ch04 OCAP 彈窗')));
        await enPage.locator('.ocap-modal .btn-print-8d').click();
        await enPage.locator('.ocap-8d-panel').waitFor();
        enFailures.push(...(await collectVisibleEnTextAndAudit(enPage, 'EN #ch04 8D 異常報告')));
        await enPage.locator('.ocap-close-btn').click();

        await enPage.locator('.btn-open-lightbox').click();
        await enPage.locator('.photo-lightbox-modal[open]').waitFor();
        const lbPins = await enPage.locator('.photo-lightbox-modal .photo-hotspot-pin').count();
        for (let i = 0; i < lbPins; i++) {
          await enPage.locator('.photo-lightbox-modal .photo-hotspot-pin').nth(i).click();
          enFailures.push(...(await collectVisibleEnTextAndAudit(enPage, `EN #ch04 燈箱熱點 #${i + 1}`)));
        }
        enFailures.push(...(await collectVisibleEnTextAndAudit(enPage, 'EN #ch04 實體照片燈箱')));
        await enPage.keyboard.press('Escape');

        // EN 全域彈窗（#atlasModal, #jargonModal, #searchModal, #shortcutsModal）
        await enPage.locator('#openAtlasBtn').click();
        await enPage.locator('#atlasModal.is-open').waitFor();
        await enPage.locator('#toggleQtimeBtn').click();
        await enPage.locator('#startOhtSimBtn').click();
        await enPage.waitForTimeout(150);
        enFailures.push(...(await collectVisibleEnTextAndAudit(enPage, 'EN #atlasModal')));
        await enPage.locator('#startOhtSimBtn').click();
        await enPage.locator('#closeAtlasBtn').click();

        await enPage.locator('#openJargonBtn').click();
        await enPage.locator('#jargonModal.is-open').waitFor();
        await enPage.locator('#jargonSearchInput').fill('CMP');
        await enPage.waitForTimeout(100);
        enFailures.push(...(await collectVisibleEnTextAndAudit(enPage, 'EN #jargonModal (query=CMP)')));
        await enPage.locator('#jargonSearchInput').fill('');
        await enPage.locator('#jargonModal [data-tab="jargon"]').click();
        await enPage.waitForTimeout(100);
        enFailures.push(...(await collectVisibleEnTextAndAudit(enPage, 'EN #jargonModal (tab=jargon)')));
        await enPage.locator('#closeJargonBtn').click();

        await enPage.locator('#openSearchBtn').click();
        await enPage.locator('#searchModal.is-open').waitFor();
        for (const q of ['lithography', '可靠度', '電遷移']) {
          await enPage.locator('#searchModalInput').fill(q);
          await enPage.locator('[data-search-target]').first().waitFor();
          const hitCount = await enPage.locator('#searchResultsList [data-search-target]').count();
          if (hitCount === 0) {
            enFailures.push(`EN #searchModal 搜尋 "${q}" 應回傳命中結果`);
          }
          enFailures.push(...(await collectVisibleEnTextAndAudit(enPage, `EN #searchModal (query="${q}")`)));
        }
        await enPage.locator('#closeSearchBtn').click();

        // 3.2.0：主題、音效、快捷鍵與外部連結收在「設定」選單，展開後文字仍須受檢
        await enPage.locator('#headerSettingsBtn').click();
        enFailures.push(...(await collectVisibleEnTextAndAudit(enPage, 'EN #headerSettingsPanel')));
        await enPage.locator('#openShortcutsBtn').click();
        await enPage.locator('#shortcutsModal.is-open').waitFor();
        enFailures.push(...(await collectVisibleEnTextAndAudit(enPage, 'EN #shortcutsModal')));
        await enPage.locator('#closeShortcutsBtn').click();

        // EN 靜態頁 en/ch04/index.html, en/glossary/index.html 與 EN 404.html
        for (const staticEnPath of ['en/ch04/index.html', 'en/glossary/index.html']) {
          await enPage.goto(`${rootUrl}${staticEnPath}`, { waitUntil: 'networkidle' });
          await enPage.locator('h1').first().waitFor();
          enFailures.push(...(await collectVisibleEnTextAndAudit(enPage, `EN ${staticEnPath}`)));
        }

        enAllow404 = true;
        await enPage.goto(`${rootUrl}en/nonexistent/`, { waitUntil: 'networkidle' });
        await enPage.locator('.not-found h1').waitFor();
        enFailures.push(...(await collectVisibleEnTextAndAudit(enPage, 'EN 404 (en/nonexistent/)')));
        enAllow404 = false;

        enFailures.push(...drainEnRuntime('EN 全站純度審計'));
      } finally {
        await enContext.close();
      }
      record('EN 模式全站雙語純度審計（零未豁免漢字漏出）', enFailures);
    }

    // =========================================================================
    // 2. 響應式多尺寸版面與定量行數驗收（1440×900 / 1280×800 / 768×1024 / 390×844 + 1024×768 & 320×568，ZH + EN）
    // =========================================================================
    const viewports = [
      { name: 'Desktop-1440', width: 1440, height: 900, full: true },
      { name: 'Desktop-1280', width: 1280, height: 800, full: true },
      { name: 'Tablet-1024', width: 1024, height: 768, full: false },
      { name: 'Tablet-768', width: 768, height: 1024, full: true },
      { name: 'Mobile-390', width: 390, height: 844, full: true },
      { name: 'Mobile-320', width: 320, height: 568, full: false }
    ];
    for (const langMode of ['zh', 'en']) {
      for (const vp of viewports) {
        const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, reducedMotion: 'reduce' });
        if (langMode === 'en') {
          await context.addInitScript(() => {
            try { localStorage.setItem('semi_preferred_lang', 'en'); } catch {}
          });
        }
        const page = await context.newPage();
        page.setDefaultTimeout(10000);
        const vpFailures = [];

        await page.route('**/*', route => {
          const reqUrl = route.request().url();
          if (reqUrl.startsWith(rootUrl) || reqUrl.startsWith('data:') || reqUrl.startsWith('blob:')) return route.continue();
          return route.abort();
        });
        page.on('pageerror', err => vpFailures.push(`${langMode.toUpperCase()} ${vp.name} pageerror: ${err.message}`));
        page.on('console', msg => { if (msg.type() === 'error') vpFailures.push(`${langMode.toUpperCase()} ${vp.name} console.error: ${msg.text()}`); });

        try {
          const routeChecks = vp.full
            ? [
                ['#home', '#home-slot .part-card'],
                ['#explore', '.scenario-choice strong'],
                ['#explore/quality/decision', '.flow-node strong'],
                ['#explore/journey/wafer', '.flow-node strong'],
                ['#part/part-2', '.chapter-preview strong'],
                ['#ch04', '.chapter-nav-link.is-active[data-ch-id="ch04"]'],
                ['#ch18', '.chapter-nav-link.is-active[data-ch-id="ch18"]'],
                ['#ch24', '.chapter-nav-link.is-active[data-ch-id="ch24"]'],
                ['#glossary', '#glossaryList .glossary-entry']
              ]
            : [['#home', '#home-slot .part-card']];

          for (const [routeHash, waitSel] of routeChecks) {
            await page.goto(`${subpathUrl}${routeHash}`, { waitUntil: 'networkidle' });
            await page.locator(waitSel).first().waitFor({ state: waitSel.includes('chapter-nav-link') ? 'attached' : 'visible' });
            if (/^#ch\d+$/.test(routeHash)) {
              await page.locator('#chapterPagerEnd .nav-title').first().waitFor();
            }
            vpFailures.push(...(await checkLayoutGeometry(page, `${langMode.toUpperCase()} ${vp.name} ${routeHash}`, vp, { routeKey: routeHash })));

            // Gate 2 回歸：390×844 下驗證 #ch18 / #ch24 預設標題層級 (h1 > h2 > [h3 >] body) 與調至最大字級 22px 後 h2 仍 <= 2 行且無水平溢位
            if (vp.width === 390 && (routeHash === '#ch18' || routeHash === '#ch24')) {
              const hierarchy = await page.evaluate(() => {
                const h1El = document.querySelector('.article-headline');
                const h2Els = [...document.querySelectorAll('.article-body h2')];
                const h3Els = [...document.querySelectorAll('.article-body > h3, .section-main > h3')].filter(el => el.getBoundingClientRect().height > 0);
                const bodyEl = document.querySelector('.article-body p.semi-p');
                return {
                  h1: h1El ? parseFloat(getComputedStyle(h1El).fontSize) : 0,
                  h2: h2Els.length ? Math.min(...h2Els.map(e => parseFloat(getComputedStyle(e).fontSize))) : 0,
                  h3: h3Els.length ? Math.max(...h3Els.map(e => parseFloat(getComputedStyle(e).fontSize))) : null,
                  body: bodyEl ? parseFloat(getComputedStyle(bodyEl).fontSize) : 0
                };
              });
              if (!(hierarchy.h1 > hierarchy.h2 && hierarchy.h2 > hierarchy.body)) {
                vpFailures.push(`${langMode.toUpperCase()} ${vp.name} ${routeHash}: 標題字級層級失效 (h1=${hierarchy.h1}, h2=${hierarchy.h2}, body=${hierarchy.body})`);
              }
              if (hierarchy.h3 !== null && !(hierarchy.h2 > hierarchy.h3 && hierarchy.h3 > hierarchy.body)) {
                vpFailures.push(`${langMode.toUpperCase()} ${vp.name} ${routeHash}: h3 字級層級失效 (h2=${hierarchy.h2}, h3=${hierarchy.h3}, body=${hierarchy.body})`);
              }

              for (let step = 0; step < 8; step++) {
                const cur = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--article-font-size').trim());
                if (cur === '22px') break;
                await page.locator('#fontSizeIncBtn').click();
              }
              const maxFontSize = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--article-font-size').trim());
              if (maxFontSize !== '22px') {
                vpFailures.push(`${langMode.toUpperCase()} ${vp.name} ${routeHash}: 點擊 #fontSizeIncBtn 後 --article-font-size 應達 22px，實際為 ${JSON.stringify(maxFontSize)}`);
              }
              vpFailures.push(...(await checkLayoutGeometry(page, `${langMode.toUpperCase()} ${vp.name} ${routeHash} (A+ 22px)`, vp, { routeKey: routeHash })));
              await page.locator('#fontSizeResetBtn').click();
            }
          }

          if (vp.full && (vp.width === 1440 || vp.width === 390)) {
            const staticPath = langMode === 'en' ? 'en/ch04/index.html' : 'zh/ch04/index.html';
            await page.goto(`${subpathUrl}${staticPath}`, { waitUntil: 'networkidle' });
            await page.locator('h1').first().waitFor();
            vpFailures.push(...(await checkLayoutGeometry(page, `${langMode.toUpperCase()} ${vp.name} ${staticPath}`, vp)));
          }

          if (vp.width === 390 || vp.width === 1024) {
            await page.goto(`${subpathUrl}#home`, { waitUntil: 'networkidle' });
            await page.locator('#headerMoreBtn').click();
            await page.locator('.app-header.is-more-open').waitFor();
            const panelVisible = await page.locator('#headerMorePanel').isVisible();
            if (!panelVisible) {
              vpFailures.push(`${langMode.toUpperCase()} ${vp.name}: 點擊 #headerMoreBtn 後 #headerMorePanel 未顯示`);
            }
            const overflowAfterMore = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
            if (overflowAfterMore) {
              vpFailures.push(`${langMode.toUpperCase()} ${vp.name}: 展開 #headerMorePanel 後造成水平溢位`);
            }
            await page.keyboard.press('Escape');
            await page.waitForTimeout(100);
            if (await page.locator('#headerMorePanel').isVisible()) {
              vpFailures.push(`${langMode.toUpperCase()} ${vp.name}: 按 Esc 後 #headerMorePanel 未關閉`);
            }
          }
        } finally {
          await context.close();
        }
        record(`響應式版面與行數驗收 (${langMode.toUpperCase()} ${vp.name} ${vp.width}×${vp.height})`, vpFailures);
      }
    }

    // 2B. 視窗縮放回歸檢查：1024×900 (rail mode) -> 768×1024 後點擊 #mobileToggleBtn 側欄抽屜可及性
    {
      const resizeFailures = [];
      const context = await browser.newContext({ viewport: { width: 1024, height: 900 }, reducedMotion: 'reduce' });
      const page = await context.newPage();
      page.setDefaultTimeout(10000);
      await page.route('**/*', route => {
        const reqUrl = route.request().url();
        if (reqUrl.startsWith(rootUrl) || reqUrl.startsWith('data:') || reqUrl.startsWith('blob:')) return route.continue();
        return route.abort();
      });
      page.on('pageerror', err => resizeFailures.push(`Resize pageerror: ${err.message}`));
      page.on('console', msg => { if (msg.type() === 'error') resizeFailures.push(`Resize console.error: ${msg.text()}`); });

      try {
        await page.goto(`${subpathUrl}#home`, { waitUntil: 'networkidle' });
        await page.locator('.route-panel:not([hidden]) h1').first().waitFor();
        await page.setViewportSize({ width: 768, height: 1024 });
        await page.waitForTimeout(100);
        await page.evaluate(() => window.scrollTo({ top: 400, behavior: 'instant' }));
        await page.locator('#mobileToggleBtn').click();
        await page.waitForTimeout(100);
        const drawerState = await page.evaluate(() => {
          const sidebar = document.getElementById('appSidebar');
          const panel = document.getElementById('sidebarPanel');
          return {
            isOpen: Boolean(sidebar?.classList.contains('is-open')),
            inert: Boolean(panel?.inert),
            ariaHidden: panel?.getAttribute('aria-hidden') ?? null,
            activeId: document.activeElement?.id || null
          };
        });
        if (!drawerState.isOpen) {
          resizeFailures.push('1024×900 -> 768×1024 點擊 #mobileToggleBtn 後 #appSidebar 缺少 .is-open');
        }
        if (drawerState.inert !== false) {
          resizeFailures.push(`1024×900 -> 768×1024 點擊 #mobileToggleBtn 後 #sidebarPanel.inert 應為 false，實際為 ${drawerState.inert}`);
        }
        if (drawerState.ariaHidden === 'true') {
          resizeFailures.push('1024×900 -> 768×1024 點擊 #mobileToggleBtn 後 #sidebarPanel[aria-hidden] 仍為 true');
        }
        if (await pageScrollsBehind(page)) resizeFailures.push('768×1024 章節目錄開著時背後的頁面仍可捲動');
        if (drawerState.activeId !== 'chapterFilter') {
          resizeFailures.push(`1024×900 -> 768×1024 點擊 #mobileToggleBtn 後焦點應移至 #chapterFilter，實際為 ${JSON.stringify(drawerState.activeId)}`);
        }

        await page.setViewportSize({ width: 1024, height: 900 });
        await page.waitForTimeout(100);
        const restoredState = await page.evaluate(() => {
          const sidebar = document.getElementById('appSidebar');
          const backdrop = document.getElementById('sidebarBackdrop') || document.querySelector('.sidebar-backdrop');
          const hit = document.elementFromPoint(512, 450);
          return {
            sidebarOpen: Boolean(sidebar?.classList.contains('is-open')),
            backdropActive: Boolean(backdrop?.classList.contains('is-active')),
            hitIsBackdrop: Boolean(hit?.classList?.contains('sidebar-backdrop') || hit?.id === 'sidebarBackdrop')
          };
        });
        if (restoredState.sidebarOpen) {
          resizeFailures.push('1024×900 -> 768×1024 -> 1024×900 還原桌機視窗後 #appSidebar 仍殘留 .is-open');
        }
        if (restoredState.backdropActive) {
          resizeFailures.push('1024×900 -> 768×1024 -> 1024×900 還原桌機視窗後 #sidebarBackdrop 仍殘留 .is-active');
        }
        if (restoredState.hitIsBackdrop) {
          resizeFailures.push('1024×900 -> 768×1024 -> 1024×900 還原桌機視窗後 document.elementFromPoint(512, 450) 仍被 .sidebar-backdrop 遮擋');
        }
      } finally {
        await context.close();
      }
      record('響應式縮放抽屜可及性回歸 (1024×900 -> 768×1024 -> 1024×900)', resizeFailures);
    }
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }

  console.log('\n=== 繁體中文純度與無頭瀏覽器驗收摘要 ===');
  for (const row of summaryRows) {
    console.log(`- [${row.ok ? 'PASS' : 'FAIL'}] ${row.name}${row.ok ? '' : ` (${row.count})`}`);
  }

  if (allFailures.length > 0) {
    console.error(`\n共發現 ${allFailures.length} 項驗收失敗：`);
    for (const msg of allFailures.slice(0, 80)) {
      console.error(`  * ${msg}`);
    }
    if (allFailures.length > 80) {
      console.error(`  ...其餘 ${allFailures.length - 80} 項已省略`);
    }
    process.exit(1);
  }
  console.log('\n[PASS] 全站無頭瀏覽器渲染、靜態路徑、繁中語言純度與多尺寸排版全數通過。');
}

main().catch(err => {
  console.error('[FATAL]', err);
  process.exit(1);
});
