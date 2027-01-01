/**
 * verify-svg-contrast.mjs
 * 規則 0003 渲染層門禁：實際渲染 _site/ 裡每一張帶文字的圖，逐字量測文字與底色的對比、畫面上的字級、有沒有跑出圖框、互相重疊或被後面的圖形蓋住，並檢查模型的大面積深色填色。
 * 涵蓋章節圖、28 個工程物件的每個分頁與每個按鈕、滑桿兩端、情境探索、首頁、各篇、術語表與全景圖；
 * 中英文都量，琥珀主題只重量顏色真的不同的畫面。verify-light-theme.mjs 的靜態檢查看不到相鄰結構、透明度與重疊。
 *
 * 量法：同一張圖拍兩次，一次把字全部改成洋紅、一次把字藏起來。兩張不同的像素就是筆畫的位置，
 * 藏字那張在這些位置的顏色就是筆畫底下真正的底色。只看外框會漏掉「一半的字跑出色塊」，也會誤判圓圈裡的字母。
 *
 * 用法：node scripts/verify-svg-contrast.mjs [--dir <已建置的網站>] [--only <畫面名稱片段>] [--no-states] [--shots <目錄>] [--report <檔案>]
 * 字級（3.5.4）：圖會跟著欄寬縮小，字也跟著縮小，所以量的是畫面上的大小。手機、平板、窄視窗與桌機各量每張圖、模型每個分頁與情境探索每一步，窄視窗再展開章節目錄量一次，模型用打開時的預設畫面；量對比的每個畫面也一起量。
 * 判準：圖內文字 ≥ 12px（模型整張放得下時 ≥ 11.4px，見 engineering-diagram-reader.js）；一般文字 ≥ 4.5:1、大字 ≥ 3:1，未達標的筆畫不得超過 10%；不透明且明度 < 0.12 的填色不得覆蓋模型 6% 以上的圖面。
 */
import assert from 'node:assert/strict';
import http from 'node:http';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveBrowserLaunchOptions, resolvePlaywrightPackage } from './playwright-launch.mjs';

const arg = name => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : null; };
const siteDir = path.resolve(arg('--dir') || fileURLToPath(new URL('../_site', import.meta.url)));
const only = arg('--only');
const withStates = !process.argv.includes('--no-states');
const shotDir = arg('--shots');
const reportFile = arg('--report');
const MAX_LOW_SHARE = 0.1;
const MIN_PX = 12, MIN_MODEL_PX = 11.4;
const WIDTHS = [390, 768, 1200, 1440]; // 手機、平板、窄視窗、桌機
const OPEN_NAV_WIDTH = 1200; // 這個寬度另外展開章節目錄再量一次：內文變窄，視窗寬度不變
const BROWSERS = 4, PAGES_EACH = 4; // 截圖在同一個瀏覽器裡會排隊，分成幾個瀏覽器才真的平行
assert.ok(existsSync(path.join(siteDir, 'index.html')), `找不到已建置的網站（${siteDir}），請先執行 node scripts/build-site.mjs`);
if (shotDir) await mkdir(shotDir, { recursive: true });

const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.json': 'application/json' };
const server = http.createServer(async (req, res) => {
  try {
    const rel = decodeURIComponent(new URL(req.url, 'http://localhost').pathname).replace(/^\/+/, '') || 'index.html';
    const file = path.resolve(siteDir, rel);
    if (!file.startsWith(siteDir + path.sep)) { res.writeHead(403); res.end(); return; }
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
    res.end(body);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}/`;

const { chromium } = resolvePlaywrightPackage();
const browsers = await Promise.all(Array.from({ length: BROWSERS }, () => chromium.launch(resolveBrowserLaunchOptions())));
const pageErrors = new Set();
const results = [];
const sizeFails = new Set();
let sizedViews = 0;
const seen = new Set(); // 內容與顏色都相同的圖只量一次（同一張圖會出現在多個情境，琥珀主題也多半不變色）

// 手機瀏覽器的捲軸不佔寬度，量手機寬度時也要拿掉，不然圖會比實際窄 15px
const PROBE_CSS = `
  @media (max-width: 500px) { ::-webkit-scrollbar { display: none; } }
  *, *::before, *::after { animation: none !important; transition: none !important; }
  .app-header, .back-to-top, .app-sidebar { visibility: hidden !important; }
  svg[data-probe="mask"] :is(text, tspan) { fill: #ff00ff !important; fill-opacity: 1 !important; stroke: none !important; }
  svg[data-probe="mask"] foreignObject * { color: #ff00ff !important; }
  svg[data-probe="hide"] :is(text, tspan, foreignObject *) { visibility: hidden !important; }`;

async function openPage(browser, lang, theme) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce', serviceWorkers: 'block' });
  await context.addInitScript(([lang, theme, css]) => {
    if (location.protocol === 'about:') return;
    localStorage.setItem('semi_preferred_lang', lang);
    localStorage.setItem('semi_preferred_theme', theme);
    // 控制項的識別：編號或資料屬性，不含會隨選取改變的樣式名稱
    window.controlKey = el => el.id || Object.entries(el.dataset).filter(([k]) => k !== 'probeControl').map(([k, v]) => `${k}=${v}`).join(' ') || el.getAttribute('class');
    addEventListener('DOMContentLoaded', () => document.head.append(Object.assign(document.createElement('style'), { textContent: css })));
  }, [lang, theme, PROBE_CSS]);
  const page = await context.newPage();
  page.setDefaultTimeout(30000);
  page.on('pageerror', e => pageErrors.add(e.message));
  return page;
}

// 頁面內：列出圖裡每一段看得到的文字（直接擁有文字節點的元素才算，外層 text 的顏色可能被 tspan 蓋掉）
function collect(svg) {
  const parse = c => { const m = c && c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(',').map(Number); return [p[0], p[1], p[2], p[3] ?? 1]; };
  const alphaOf = el => { let a = 1; for (let n = el; n && n !== svg.parentElement; n = n.parentElement) a *= Number(getComputedStyle(n).opacity); return a; };
  const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const box = svg.getBoundingClientRect();
  if (box.width < 40 || box.height < 20) return null;
  const scaleOf = el => { const m = (el instanceof SVGGraphicsElement ? el : svg).getScreenCTM(); return Math.hypot(m.a, m.b); };
  const texts = [], covered = [];
  // 直排版與寬版只顯示一種；Chromium 對 display:none 群組裡的 SVG 字仍回報 checkVisibility() 為真，要另外看有沒有尺寸
  const shown = el => el.checkVisibility({ checkVisibilityCSS: true }) && (el.getBoundingClientRect().width > 0 || el.getBoundingClientRect().height > 0);
  const solids = [...svg.querySelectorAll('rect, path, circle, ellipse, polygon')].filter(el => !el.closest('defs, clipPath, mask, marker, pattern') && shown(el)).flatMap(el => {
    const cs = getComputedStyle(el), fill = parse(cs.fill);
    return fill && alphaOf(el) * Number(cs.fillOpacity) * fill[3] >= 0.5 ? [{ el, r: el.getBoundingClientRect(), m: el.getScreenCTM().inverse() }] : [];
  });
  for (const el of svg.querySelectorAll('text, tspan, foreignObject *')) {
    const own = [...el.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim());
    if (!own.length || !shown(el)) continue;
    const cs = getComputedStyle(el), isHtml = !(el instanceof SVGElement), fill = parse(isHtml ? cs.color : cs.fill);
    if (!fill) continue;
    const alpha = alphaOf(el) * (isHtml ? 1 : Number(cs.fillOpacity)) * fill[3];
    if (alpha < 0.05) continue;
    const halo = !isHtml && cs.paintOrder.startsWith('stroke') && parseFloat(cs.strokeWidth) >= 2 ? parse(cs.stroke) : null;
    const range = document.createRange();
    range.setStartBefore(own[0]); range.setEndAfter(own.at(-1));
    const r = range.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) continue;
    // 後畫的不透明圖形蓋住字：沿著字的中線每 3px 取一點
    const y = r.top + r.height * 0.55;
    const over = solids.filter(s => s.r.left < r.right && s.r.right > r.left && s.r.top < y && s.r.bottom > y && el.compareDocumentPosition(s.el) & Node.DOCUMENT_POSITION_FOLLOWING);
    let hidden = 0;
    for (let x = r.left + 1; over.length && x < r.right - 1; x += 3) if (over.some(s => s.el.isPointInFill(new DOMPoint(x, y).matrixTransform(s.m)))) hidden += 3;
    if (hidden >= 4) covered.push(`${own.map(n => n.textContent).join('').trim().slice(0, 40)}」有 ${hidden}px`);
    texts.push({ text: own.map(n => n.textContent).join('').trim().replace(/\s+/g, ' ').slice(0, 40), fill: fill.slice(0, 3), alpha, halo: halo && halo.slice(0, 3), px: parseFloat(cs.fontSize) * scaleOf(el), bold: Number(cs.fontWeight) >= 700, x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height });
  }
  const outside = texts.filter(t => t.x < -1 || t.y < -2 || t.x + t.w > box.width + 1 || t.y + t.h > box.height + 2).map(t => t.text);
  // 兩段字疊在一起：左右、上下都重疊超過字高的三成（同一行相接、上下行的行距重疊不算）
  const clash = [];
  texts.forEach((a, i) => texts.slice(i + 1).forEach(b => {
    const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y), size = Math.min(a.px, b.px);
    if (w > size * 0.3 && h > size * 0.5) clash.push(`${a.text}」與「${b.text}`);
  }));
  const darkShapes = [], paints = [];
  for (const el of svg.querySelectorAll('*')) {
    const cs = getComputedStyle(el);
    paints.push(cs.fill + cs.stroke + cs.opacity + cs.color);
    if (!el.matches('rect, path, circle, ellipse, polygon') || !svg.closest('.eng-obj-viewport')) continue;
    const fill = parse(cs.fill);
    if (!fill || !shown(el)) continue;
    const r = el.getBoundingClientRect(), frac = (r.width * r.height) / (box.width * box.height);
    if (alphaOf(el) * Number(cs.fillOpacity) * fill[3] >= 0.5 && lum(fill) < 0.12 && frac >= 0.06) darkShapes.push({ fill: el.getAttribute('fill'), frac: +frac.toFixed(3) });
  }
  // 圖底的顏色：往外找到第一個不透明的底為止
  let paper = '';
  for (let n = svg; n && !/^rgb\(/.test(paper.split('|').at(-1)); n = n.parentElement) paper += `|${getComputedStyle(n).backgroundColor}`;
  return { texts, outside, covered, clash, darkShapes, signature: `${Math.round(box.width)}|${paper}|${svg.outerHTML}|${paints.join()}` };
}

// 頁面內：比對兩張截圖，算出每段文字未達標的筆畫比例與最差的底色
async function compare({ mask, hide, texts }) {
  const load = async b64 => {
    const img = new Image();
    img.src = 'data:image/png;base64,' + b64;
    await img.decode();
    const c = Object.assign(document.createElement('canvas'), { width: img.naturalWidth, height: img.naturalHeight });
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, 0, 0);
    return { w: c.width, h: c.height, d: g.getImageData(0, 0, c.width, c.height).data };
  };
  const [A, B] = [await load(mask), await load(hide)];
  const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  return texts.map(t => {
    const need = t.px >= 24 || (t.px >= 18.66 && t.bold) ? 3 : 4.5;
    const ratioOn = bg => { const a = lum(t.fill.map((v, j) => v * t.alpha + bg[j] * (1 - t.alpha))), b = lum(bg); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); };
    if (t.halo) { const r = ratioOn(t.halo); return { need, strokes: 1, low: r < need ? 1 : 0, worst: r, bg: t.halo }; }
    const x0 = Math.max(0, Math.floor(t.x)), y0 = Math.max(0, Math.floor(t.y)), x1 = Math.min(A.w, Math.ceil(t.x + t.w)), y1 = Math.min(A.h, Math.ceil(t.y + t.h));
    const found = [];
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const k = (y * A.w + x) * 4;
      if (Math.max(Math.abs(A.d[k] - B.d[k]), Math.abs(A.d[k + 1] - B.d[k + 1]), Math.abs(A.d[k + 2] - B.d[k + 2])) >= 64 * t.alpha) found.push([B.d[k], B.d[k + 1], B.d[k + 2]]);
    }
    if (!found.length) return { need, strokes: 0, low: 1, worst: 1, bg: null };
    const rated = found.map(bg => [ratioOn(bg), bg]).sort((a, b) => a[0] - b[0]);
    // 最差的底色取第 5 百分位，避免單一反鋸齒像素
    const worst = rated[Math.floor(rated.length * 0.05)];
    return { need, strokes: found.length, low: rated.filter(r => r[0] < need).length / found.length, worst: worst[0], bg: worst[1] };
  });
}

// 字級與出框：每張圖只報最小的一段字
function checkSize(meta, view) {
  const min = view.includes(' 模型 ') ? MIN_MODEL_PX : MIN_PX;
  const t = meta.texts.reduce((a, b) => b.px < a.px ? b : a);
  if (t.px < min - 0.05) sizeFails.add(`${view}「${t.text}」只有 ${t.px.toFixed(1)}px，不得小於 ${min}px`);
  for (const text of meta.outside) sizeFails.add(`${view}「${text}」跑出圖框`);
  for (const pair of meta.clash) sizeFails.add(`${view}「${pair}」疊在一起`);
  for (const text of meta.covered) sizeFails.add(`${view}「${text} 被後面的圖形蓋住`);
}

// 只量字級，不拍圖
async function checkSizes(page, scope, view) {
  const metas = await Promise.all((await page.$$(`${scope} svg`)).map(async svg => await svg.evaluate(s => s.checkVisibility() && !s.parentElement.closest('svg')) ? svg.evaluate(collect) : null));
  for (const meta of metas) if (meta?.texts.length) { checkSize(meta, view); sizedViews++; }
}

// 模型的圖與照片不得超出卡片，超出的部分會被切掉
async function checkCut(page, view) {
  const cut = await page.$$eval('.eng-obj-card :is(.eng-obj-viewport, .photo-img-wrap)', els => els.filter(e => e.checkVisibility()).map(e => [e.matches('.photo-img-wrap') ? '照片' : '圖', Math.round(e.getBoundingClientRect().right - e.closest('.eng-obj-card').getBoundingClientRect().right)]).filter(([, over]) => over > 1));
  for (const [what, over] of cut) sizeFails.add(`${view} 的${what}被切掉 ${over}px`);
}

async function measure(page, svg, view) {
  const meta = await svg.evaluate(collect);
  if (!meta || !meta.texts.length || seen.has(meta.signature)) return;
  seen.add(meta.signature);
  checkSize(meta, view);
  const shot = async probe => { await svg.evaluate((s, probe) => { s.dataset.probe = probe; }, probe); return (await svg.screenshot()).toString('base64'); };
  // 上方晚到的內容會把圖往下推，兩張就對不齊、量不到筆畫；拍照前後位置不同就重拍
  const place = () => svg.evaluate(s => { const r = s.getBoundingClientRect(); return [r.left + scrollX, r.top + scrollY, r.width, r.height].map(Math.round).join(); });
  let mask, hide, still = false;
  for (let tries = 0; !still && tries < 5; tries++) {
    const before = await place();
    mask = await shot('mask');
    hide = await shot('hide');
    still = before === await place();
  }
  if (!still) sizeFails.add(`${view} 一直在移動，沒辦法量測`);
  await svg.evaluate(s => { delete s.dataset.probe; });
  if (shotDir) await writeFile(path.join(shotDir, `${view}.png`.replace(/[^\p{L}\p{N}.@#=-]+/gu, '_')), await svg.screenshot());
  const rated = await page.evaluate(compare, { mask, hide, texts: meta.texts });
  const fails = meta.texts.flatMap((t, k) => rated[k].low > MAX_LOW_SHARE ? [{ text: t.text, ratio: +rated[k].worst.toFixed(2), need: rated[k].need, share: +rated[k].low.toFixed(2), strokes: rated[k].strokes, fill: t.fill.join(), bg: rated[k].bg?.join() ?? '' }] : []);
  results.push({ view, texts: meta.texts.length, fails, darkShapes: meta.darkShapes });
}

async function measureAll(page, scope, view, exclude) {
  const all = await page.$$(`${scope} svg`);
  let n = 0;
  for (const svg of all) {
    const usable = await svg.evaluate((s, exclude) => !(exclude && s.closest(exclude)) && !s.parentElement.closest('svg') && s.checkVisibility() && !!s.querySelector('text, foreignObject'), exclude);
    if (usable) await measure(page, svg, `${view}${exclude ? ` 圖 ${++n}` : ''}`);
  }
}

// 模型的操作：不列名單，直接找看得到的按鈕、可用鍵盤操作的圖形與滑桿，新增控制項時才不會漏量。
// 檢視切換、工具列、看照片與閱讀輔助不改變圖面；自動播放的每一格與「下一步」相同。
const SKIP = '[data-tab], .view-toggle-btn, .tool-cluster-btn, .eng-obj-hud-btn, .eng-obj-viewport, [data-diagram-action], [data-diagram-index], [data-diagram-input], .diagram-reader-tools *, #aldPlayBtn, .btn-open-lightbox';
async function nextControl(card, done) {
  return card.evaluate((card, { skip, done }) => {
    const list = [...card.querySelectorAll('input[type="range"], select, button, [role="button"], [tabindex="0"]')].filter(e => !e.matches(skip) && e.checkVisibility() && !e.disabled);
    list.sort((a, b) => b.matches('input') - a.matches('input'));
    const el = list.find(e => !done.includes(controlKey(e)));
    if (!el) return null;
    card.querySelectorAll('[data-probe-control]').forEach(e => e.removeAttribute('data-probe-control'));
    el.setAttribute('data-probe-control', '');
    return { key: controlKey(el), range: el.matches('input[type="range"]') ? { id: el.id, min: el.min, max: el.max, value: el.value } : null, repeat: /next/i.test(`${el.id} ${el.dataset.action || ''}`) ? 6 : 1 };
  }, { skip: SKIP, done });
}

async function measureStates(page, card, view) {
  const done = [];
  for (let c; (c = await nextControl(card, done)); done.push(c.key)) {
    if (c.range) {
      for (const value of [c.range.min, c.range.max, c.range.value]) {
        await card.evaluate((card, { id, value }) => {
          const el = card.querySelector(`#${id}`);
          el.value = value;
          el.dispatchEvent(new Event('input', { bubbles: true }));
          el.dispatchEvent(new Event('change', { bubbles: true }));
        }, { id: c.range.id, value });
        await measureAll(page, '.eng-obj-card .eng-obj-viewport', `${view}@${c.range.id}=${value}`);
      }
      continue;
    }
    for (let r = 1; r <= c.repeat; r++) {
      const hit = await card.evaluate((card, key) => {
        const el = card.querySelector('[data-probe-control]') || [...card.querySelectorAll('button, [role="button"], [tabindex="0"]')].find(e => controlKey(e) === key);
        el?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        return !!el;
      }, c.key);
      if (!hit) break;
      await measureAll(page, '.eng-obj-card .eng-obj-viewport', `${view}@${c.key.slice(0, 40)}#${r}`);
    }
  }
  return done;
}

async function openChapter(page, id) {
  await page.goto(`${base}#${id}`);
  await page.waitForSelector(`.chapter-nav-link.is-active[data-ch-id="${id}"]`, { state: 'attached' });
  // 模型捲到附近才載入（0896238）
  await page.waitForFunction(() => {
    const card = document.querySelector('.engineering-object-mount .eng-obj-card');
    if (!card) document.querySelector('.engineering-object-mount')?.scrollIntoView({ block: 'center', behavior: 'instant' });
    return !!card;
  }, null, { polling: 100 });
  await page.evaluate(async () => { document.querySelectorAll('details').forEach(d => { d.open = true; }); await document.fonts.ready; });
  await page.waitForTimeout(150);
}

async function* modelTabs(page) {
  const card = page.locator('.eng-obj-card');
  const tabs = await card.locator('.eng-obj-tab[data-tab]').evaluateAll(els => els.map(e => e.dataset.tab));
  for (const tab of tabs.length ? tabs : ['default']) {
    if (tab !== 'default') await card.locator(`.eng-obj-tab[data-tab="${tab}"]`).first().click();
    yield [card, tab];
  }
}

// 情境探索：從第一頁沿著連結走完每一頁；?via 只改返回連結，圖相同
async function eachScenario(page, visit, withVia = true) {
  await page.goto(`${base}#explore`);
  await page.locator('.diagram-launch').first().waitFor();
  const links = () => page.$$eval('a[href^="#explore/"]', as => as.map(a => a.getAttribute('href'))).then(all => all.filter(h => withVia || !h.includes('?')));
  const queue = await links(), visited = new Set();
  while (queue.length) {
    const hash = queue.shift();
    if (visited.has(hash)) continue;
    visited.add(hash);
    await page.evaluate(h => { location.hash = h; }, hash);
    await page.waitForTimeout(120);
    queue.push(...(await links()).filter(h => !visited.has(h)));
    await visit(hash);
  }
  assert.ok(visited.size >= (withVia ? 100 : 20), `情境探索只走到 ${visited.size} 頁`);
}

const page0 = await openPage(browsers[0], 'zh', 'light');
await page0.goto(base);
const ids = await page0.evaluate(async () => (await import('./data/chapters-data.js')).CHAPTER_CATALOG.map(c => c.id));
await page0.context().close();

const jobs = [], controls = new Map();
for (const [mode, lang, theme] of [['中文', 'zh', 'light'], ['英文', 'en', 'light'], ['琥珀', 'zh', 'litho-amber']]) {
  for (const id of ids) jobs.push([`${mode} ${id}`, async page => {
    await openChapter(page, id);
    await measureAll(page, '#route-dynamic', `${mode} ${id}`, '.eng-obj-card');
    await page.locator('.eng-obj-card [data-view-mode="schematic"]').click();
    for await (const [card, tab] of modelTabs(page)) {
      const view = `${mode} ${id} 模型 ${tab}`;
      await measureAll(page, '.eng-obj-card .eng-obj-viewport', view);
      if (withStates && theme === 'light') controls.set(view, await measureStates(page, card, view));
    }
  }]);
  // 手機上圖和模型改成直排（4.6.0、4.9.0），字的底色跟寬版不同，對比要另外量
  if (theme === 'light') for (const id of ids) jobs.push([`${mode} ${id}（手機）`, async page => {
    await page.setViewportSize({ width: 390, height: 1000 });
    await openChapter(page, id);
    await measureAll(page, '#route-dynamic', `${mode} ${id}（手機）`, '.eng-obj-card');
    for await (const [card, tab] of modelTabs(page)) {
      const view = `${mode} ${id} 模型 ${tab}（手機）`;
      await measureAll(page, '.eng-obj-card .eng-obj-viewport', view);
      if (withStates) controls.set(view, await measureStates(page, card, view));
    }
  }]);
  jobs.push([`${mode} 情境探索`, page => eachScenario(page, hash => measureAll(page, '.route-panel:not([hidden])', `${mode} ${hash}`))]);
  if (theme === 'light') for (const [width, openNav] of [...WIDTHS.map(w => [w, false]), [OPEN_NAV_WIDTH, true]]) {
    const at = `（${width}px 寬${openNav ? '、目錄展開' : ''}）`;
    // 七章共用一個分頁，省下重複載入
    for (let i = 0; i < ids.length; i += 7) jobs.push([`${mode} ${ids.slice(i, i + 7).join(' ')}${at}`, async page => {
      await page.setViewportSize({ width, height: 1000 });
      if (openNav) await page.addInitScript(() => { if (location.protocol !== 'about:') localStorage.setItem('skh-sidebar', 'open'); });
      for (const id of ids.slice(i, i + 7)) {
        await page.goto('about:blank');
        await openChapter(page, id);
        assert.equal(await page.evaluate(() => document.documentElement.dataset.sidebar), openNav ? 'open' : 'rail', '章節目錄的狀態不對');
        await checkSizes(page, '#route-dynamic figure', `${mode} ${id}${at}`);
        for await (const [, tab] of modelTabs(page)) {
          await checkSizes(page, '.eng-obj-card .eng-obj-viewport', `${mode} ${id} 模型 ${tab}${at}`);
          await checkCut(page, `${mode} ${id} 模型 ${tab}${at}`);
        }
      }
    }]);
    if (!openNav) jobs.push([`${mode} 情境探索（${width}px 寬）`, async page => {
      await page.setViewportSize({ width, height: 1000 });
      await eachScenario(page, hash => checkSizes(page, '.route-panel:not([hidden])', `${mode} ${hash}（${width}px 寬）`), false);
    }]);
  }
  jobs.push([`${mode} 首頁與各篇`, async page => {
    for (const hash of ['#home', ...[0, 1, 2, 3, 4, 5, 6, 'app'].map(id => `#part/part-${id}`), '#glossary']) {
      await page.goto('about:blank');
      await page.goto(base + hash);
      await page.waitForTimeout(900);
      await measureAll(page, 'main', `${mode} ${hash}`);
    }
    await page.evaluate(() => document.getElementById('openAtlasBtn').click());
    for (let i = 1; i <= 12; i++) {
      await page.locator(`#atlasRail [data-step-num="${String(i).padStart(2, '0')}"]`).click();
      await page.waitForTimeout(120);
      await measureAll(page, '#atlasModal', `${mode} 全景圖 ${i}`);
    }
  }]);
}

// 最久的先跑（情境探索要逐頁走，其次是首頁與各篇），總時間才不會被最後一個拖長
const weight = name => name.includes('情境') ? 0 : name.includes('首頁') || name.includes('px 寬') ? 1 : 2;
const failedJobs = [], queue = jobs.filter(([name]) => !only || name.includes(only)).sort((a, b) => weight(a[0]) - weight(b[0]));
const modeOf = name => ({ 中文: ['zh', 'light'], 英文: ['en', 'light'], 琥珀: ['zh', 'litho-amber'] })[name.slice(0, 2)];
try {
  await Promise.all(browsers.flatMap(b => Array(PAGES_EACH).fill(b)).map(async browser => {
    for (let job; (job = queue.shift());) {
      const page = await openPage(browser, ...modeOf(job[0]));
      await job[1](page).catch(e => failedJobs.push(`${job[0]}：${e.message.split('\n')[0]}`));
      await page.context().close();
    }
  }));
} finally {
  await Promise.all(browsers.map(b => b.close()));
  server.close();
}

const texts = results.reduce((n, v) => n + v.texts, 0);
const fails = results.flatMap(v => v.fails.map(f => ({ view: v.view, ...f })));
const dark = results.flatMap(v => v.darkShapes.map(s => ({ view: v.view, ...s })));
if (reportFile) await writeFile(reportFile, JSON.stringify({ views: results.length, texts, contrastFails: fails, largeDarkShapes: dark, sizeFails: [...sizeFails], failedJobs, pageErrors: [...pageErrors], controls: Object.fromEntries(controls) }, null, 1));
for (const f of fails) console.error(`[FAIL] ${f.view}「${f.text}」對比 ${f.ratio}:1 < ${f.need}:1（${Math.round(f.share * 100)}% 的筆畫）`);
for (const d of dark) console.error(`[FAIL] ${d.view} 深色填色 ${d.fill} 覆蓋 ${(d.frac * 100).toFixed(1)}% 圖面`);
for (const t of sizeFails) console.error(`[FAIL] ${t}`);
for (const j of failedJobs) console.error(`[FAIL] 沒量完：${j}`);
for (const e of pageErrors) console.error(`[FAIL] 頁面錯誤：${e}`);
console.log(`量測 ${results.length} 個不同的畫面（${withStates ? '含' : '不含'}互動狀態）、${texts} 段文字；${WIDTHS.join('、')}px 寬與目錄展開時另量 ${sizedViews} 張圖的字級`);
if (fails.length || dark.length || sizeFails.size || failedJobs.length || pageErrors.size || !results.length) {
  console.error(`=== 圖內文字對比門禁失敗：對比 ${fails.length}、深色填色 ${dark.length}、字級與出框 ${sizeFails.size}、沒量完 ${failedJobs.length}、頁面錯誤 ${pageErrors.size} ===`);
  process.exitCode = 1;
} else {
  console.log('[PASS] 圖內文字全部達 WCAG AA、各種寬度都看得清楚且在圖框內，模型無大面積深色填色');
}
