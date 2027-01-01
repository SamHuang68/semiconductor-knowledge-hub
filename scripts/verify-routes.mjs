/**
 * verify-routes.mjs
 *
 * 上線前把每一頁真的打開一次（3.5.5）。其他門禁多半讀原始碼，擋不住執行時才出現的錯誤。
 * 1. 逐頁打開：47 個路由 × 中英文。沒有程式錯誤、沒有本機檔案下載失敗、內容有出來；章節的互動模型與它的視窗都打得開。
 * 2. 換頁與位置：從連結進來由頁首開始；返回、重新整理、切換語言回到原處；大綱與直達模型落在頁首下方；模型在上方插入、手機轉向、改變內文寬度時段落不動。
 * 3. 側欄與按鍵換章、略過連結、視窗中的快捷鍵、斷線時的說明與重試、靜態頁進互動版的語言。
 *
 * 4. 術語表、實驗室、筆記、劃記、錯題與手機數據圖：4.x 改版時上線才發現的故障（4.2.1）。
 * 5. 學習流程：續讀位置、章末模擬器、搜尋工具、實驗室的停留位置與鍵盤焦點、OCAP 演練、匯入備份（4.3.0）。
 *
 * 用法：node scripts/build-site.mjs && node scripts/verify-routes.mjs [只跑名稱含這段文字的檢查]
 * 外部網址一律擋掉，不需要網路。GitHub 只跑 Chrome；改到捲動或位置時，本機再用 ENGINE=firefox 與 ENGINE=webkit 各跑一次，三種瀏覽器補捲動的時機不同。
 * WebKit 在「滾輪正好碰上模型插入」時約 7% 仍會推移，是瀏覽器本身沒有補位；3.5.4 是每次都推移。
 * 點擊與捲動用真的滑鼠：滑鼠停在頁面上時，Chrome 自己補的捲動會先到，由程式觸發點擊看不出錯誤。
 */
import { resolveBrowserLaunchOptions, resolvePlaywrightPackage } from './playwright-launch.mjs';
import { startStaticServer } from './static-server.mjs';
import { SOURCED_CHARTS } from '../sourced-charts.js';
import { CHAPTER_CATALOG } from '../data/chapters-data.js';
import { AsyncLocalStorage } from 'node:async_hooks';
import os from 'node:os';

const CHAPTERS = [...Array.from({ length: 25 }, (_, i) => `ch${String(i).padStart(2, '0')}`), 'app-glossary', 'app-jargon', 'app-reading'];
const ROUTES = ['home', ...Array.from({ length: 7 }, (_, i) => `part/part-${i}`), 'part/part-app', 'glossary', 'glossary/euv', 'explore', 'explore/journey/wafer', 'labs', 'labs/sim/signal_reading', 'labs/tools', 'labs/wrong-review', 'labs/topology', 'labs/notebook', ...CHAPTERS];
const PHONE = { width: 390, height: 844 };
const PHONE_WITH_BARS = { width: 390, height: 664 }; // 手機瀏覽器上下工具列都在時，實際看得到的範圍
const DESKTOP = { width: 1440, height: 900 };

const ENGINE = process.env.ENGINE || 'chromium';
const { server, rootUrl } = await startStaticServer();
const browser = await resolvePlaywrightPackage()[ENGINE].launch(ENGINE === 'chromium' ? resolveBrowserLaunchOptions() : {});

const opened = new AsyncLocalStorage(); // 這項檢查開過的分頁；做完就關，不然會一直在背景跑，越後面的檢查越慢
async function open({ lang = 'zh', viewport = DESKTOP, noAnchoring = false, touch = false, dense = false } = {}) {
  const context = await browser.newContext({ viewport, serviceWorkers: 'block', hasTouch: touch, ...(dense ? { deviceScaleFactor: 3, reducedMotion: 'reduce' } : {}), ...(touch && ENGINE !== 'firefox' ? { isMobile: true } : {}) });
  opened.getStore().push(context);
  await context.addInitScript(([key, value]) => {
    if (location.protocol === 'http:' && !localStorage.getItem(key)) localStorage.setItem(key, value);
  }, ['semi_preferred_lang', lang]);
  if (noAnchoring) await context.addInitScript(() => {
    const supports = CSS.supports.bind(CSS);
    CSS.supports = (...args) => !String(args[0]).includes('overflow-anchor') && supports(...args);
  });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  page.errors = [];
  await page.route('**/*', route => {
    const url = route.request().url();
    if (!url.startsWith(rootUrl)) return route.abort();
    // 重現 Safari 26 以前：瀏覽器不會自己補捲動位置
    if (noAnchoring && url.endsWith('/styles.css')) return route.fetch().then(async res => route.fulfill({ response: res, body: `${await res.text()}\n* { overflow-anchor: none !important; }` }));
    return route.continue();
  });
  page.on('pageerror', err => { if (!err.message.startsWith('ResizeObserver loop')) page.errors.push(`程式錯誤：${err.message}`); }); // 那是 Safari 的提醒，不是錯誤
  page.on('console', msg => {
    // 下載失敗由下面兩個事件判斷，主控台的這一種訊息分不出是不是被擋掉的外部網址
    if (msg.type() !== 'error' || /^Failed to load resource|Cross-Origin Request Blocked/.test(msg.text())) return;
    page.errors.push(`主控台錯誤：${msg.text().slice(0, 160)}`);
  });
  page.on('requestfailed', req => { if (req.url().startsWith(rootUrl) && !req.failure()?.errorText.includes('ABORTED')) page.errors.push(`下載失敗：${req.url()}`); });
  page.on('response', res => { if (res.url().startsWith(rootUrl) && res.status() >= 400) page.errors.push(`${res.status()} ${res.url()}`); });
  return page;
}

/** 重新載入並開到某一頁，等內容與字型就緒；只換 # 不會重新載入，所以每次換一個查詢字串 */
let visit = 0;
async function go(page, route) {
  await page.goto(`${rootUrl}?visit=${visit += 1}#${route}`);
  await ready(page);
}
async function ready(page) {
  await page.waitForFunction(() => {
    const panel = document.querySelector('.route-panel:not([hidden])');
    if (panel?.querySelector('[data-reload]')) return true; // 載入失敗的說明頁
    if (!panel || panel.innerText.trim().length < 120) return false;
    if (panel.id === 'route-explore' && !document.getElementById('explore-slot').childElementCount) return false; // 頁首先出現，內容晚一點才到
    // 換章時網址先變、畫面後變，要等標題的章號對上才是新的一章
    const chapter = location.hash.match(/^#ch(\d+)/)?.[1];
    return !chapter || (panel.querySelector('.further-reading') && Number(panel.querySelector('h1').textContent.match(/\d+/)[0]) === Number(chapter));
  });
  await page.evaluate(() => document.fonts.ready.then(() => 0));
  await settled(page);
}
/** 等頁面高度與捲動位置連續 0.8 秒不變；固定秒數在慢的機器上會量到一半的畫面 */
const settled = page => page.evaluate(async () => {
  let last = '';
  for (let i = 0, same = 0; i < 60 && same < 4; i += 1) {
    await new Promise(resolve => setTimeout(() => requestAnimationFrame(resolve), 200));
    const now = `${document.documentElement.scrollHeight} ${Math.round(window.scrollY)}`;
    same = now === last ? same + 1 : 0;
    last = now;
  }
});
const loadModel = page => page.waitForFunction(() => {
  const mount = document.querySelector('.engineering-object-mount');
  if (!mount?.querySelector('.eng-obj-card')) mount?.scrollIntoView({ block: 'center', behavior: 'instant' });
  return Boolean(mount?.querySelector('.eng-obj-card'));
}, null, { polling: 100 });
const scrollTo = async (page, y) => {
  await page.evaluate(top => window.scrollTo({ top, behavior: 'instant' }), y);
  await settled(page);
};
/** 章節：捲到互動模型後面第 nth 節，預設停在中段。不用固定的 px，不同系統的字型會讓同一個 px 落在不同段落 */
const readSection = async (page, nth, part = 0.4) => {
  await page.evaluate(([n, share]) => {
    const mount = document.querySelector('.engineering-object-mount');
    const tops = [...document.querySelectorAll('.toc-link')].map(link => document.getElementById(link.dataset.tocTarget))
      .filter(el => mount.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING).map(el => el.getBoundingClientRect().top + window.scrollY);
    window.scrollTo({ top: tops[n] + (tops[n + 1] - tops[n]) * share, behavior: 'instant' });
  }, [nth, part]);
  await settled(page);
};
/** 讀到互動模型裡面：模型頂端在視窗上緣外 500px，滑鼠停在頁面上 */
const intoModel = async (page, route) => {
  await go(page, route);
  await loadModel(page);
  await page.evaluate(() => window.scrollBy({ top: document.querySelector('.engineering-object-mount').getBoundingClientRect().top + 500, behavior: 'instant' }));
  await page.mouse.move(page.viewportSize().width / 2, 450);
  await settled(page);
};
const modelTop = page => page.evaluate(() => Math.round(document.querySelector('.engineering-object-mount').getBoundingClientRect().top));
const scrollY = page => page.evaluate(() => Math.round(window.scrollY));
/** 眼前讀到的是哪一段、在畫面哪個高度：用內容辨認，不看整頁的像素 */
const seen = page => page.evaluate(() => {
  const list = [...document.querySelectorAll('.route-panel:not([hidden]) :is(h1, h2, h3, p, li, td)')];
  const i = list.findIndex(el => { const r = el.getBoundingClientRect(); return el.getClientRects().length && !el.closest('.app-toc') && r.height > 4 && r.bottom > 110 && r.top < window.innerHeight; });
  return { text: list[i]?.textContent.replace(/\s+/g, ' ').trim().slice(0, 30), top: Math.round(list[i]?.getBoundingClientRect().top) };
});
const samePlace = (label, a, b, tolerance = 4) => (a.text === b.text && Math.abs(a.top - b.top) <= tolerance ? [] : [`${label}：原本看到「${a.text}」(${a.top}px)，回來看到「${b.text}」(${b.top}px)`]);

const checks = [];
const check = (name, run) => checks.push({ name, run });

// ── 1. 逐頁打開 ──────────────────────────────────────────────────────────────
const DIALOGS = ['.btn-open-lightbox', '.btn-open-calc', '.btn-open-quiz', '.btn-open-ocap'];
const GROUPS = 4;
for (const lang of ['zh', 'en']) {
  for (let g = 0; g < GROUPS; g += 1) {
    const routes = ROUTES.filter((_, i) => i % GROUPS === g);
    check(`逐頁打開（${lang}，第 ${g + 1}／${GROUPS} 組，${routes.length} 頁）：無程式錯誤、無檔案下載失敗、內容與模型都有出來`, async () => {
      const page = await open({ lang });
      const failures = [];
      for (const route of routes) {
        page.errors.length = 0;
        try {
          await go(page, route);
          const state = await page.evaluate(() => ({ missing: document.body.classList.contains('is-missing'), failed: Boolean(document.querySelector('[data-reload]')), h1: document.querySelector('.route-panel:not([hidden]) h1')?.textContent.trim() }));
          if (state.missing || state.failed || !state.h1) failures.push(`#${route} 沒有正常內容：${JSON.stringify(state)}`);
          if (CHAPTERS.includes(route)) {
            await loadModel(page);
            for (const selector of DIALOGS) {
              const button = page.locator(`.engineering-object-mount ${selector}`).first();
              if (!await button.count()) continue;
              await button.evaluate(el => el.click());
              await page.locator('dialog[open]').waitFor();
              await page.keyboard.press('Escape');
              await page.locator('dialog[open]').waitFor({ state: 'detached' });
            }
          }
        } catch (err) {
          failures.push(`#${route} ${err.message.split('\n')[0]}`);
        }
        failures.push(...page.errors.map(text => `#${route} ${text}`));
      }
      await page.context().close();
      return failures;
    });
  }
}

check('全站的搜尋、製程圖譜、行話字典與快捷鍵視窗打得開，而且有內容', async () => {
  const page = await open();
  await go(page, 'home');
  await page.keyboard.press('/');
  await page.keyboard.type('CMP');
  await page.locator('[data-search-target]').first().waitFor();
  await page.keyboard.press('Escape');
  await page.keyboard.press('m');
  await page.locator('.atlas-card').nth(11).waitFor();
  await page.keyboard.press('Escape');
  await page.keyboard.press('j');
  await page.waitForFunction(() => document.querySelector('.jargon-modal.is-open')?.innerText.length > 2000);
  await page.keyboard.press('Escape');
  await page.keyboard.press('?');
  await page.waitForFunction(() => [...document.querySelectorAll('.is-open')].some(el => el.innerText.length > 100));
  return page.errors;
});

// ── 2. 換頁與位置 ────────────────────────────────────────────────────────────
check('搜尋結果停在命中的那一段，收合的全文會展開；術語卡進術語總表；按返回回得到原來的章', async () => {
  const failures = [];
  for (const [lang, viewport] of [['zh', DESKTOP], ['en', DESKTOP], ['zh', PHONE], ['en', PHONE]]) {
    const page = await open({ lang, viewport });
    const say = text => failures.push(`${lang} ${viewport.width}：${text}`);
    await go(page, 'home');
    const search = async (keyword, selector) => {
      await page.keyboard.press('/');
      await page.locator('#searchModal.is-open input').fill(keyword);
      const result = page.locator(`#searchModal ${selector}`).first();
      const place = await result.getAttribute('data-search-place');
      await result.click();
      await page.locator('#searchModal.is-open').waitFor({ state: 'hidden' });
      await ready(page);
      await page.waitForFunction(() => !document.activeElement?.closest('#searchModal')); // 焦點回到內容區，「/」才會再打開搜尋
      return place;
    };
    // 第一筆在別章；第二筆就在同一章，網址不變也要移動。Fowler-Nordheim 在「展開本段全文」裡
    for (const [keyword, folded] of [['Fowler-Nordheim', true], ['HBM', false]]) {
      const id = await search(keyword, 'button.search-result-jump');
      const at = () => page.evaluate(id => {
        const heading = document.getElementById(id);
        const fold = [...document.querySelectorAll('.route-panel:not([hidden]) .section-fold')].find(el => heading.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING);
        return { gap: Math.round(heading.getBoundingClientRect().top - document.querySelector('.app-header').getBoundingClientRect().bottom), open: fold?.open };
      }, id);
      await page.waitForFunction(id => { const gap = document.getElementById(id)?.getBoundingClientRect().top - document.querySelector('.app-header').getBoundingClientRect().bottom; return gap > 0 && gap < 60; }, id, { timeout: 5000 }).catch(() => {});
      const { gap, open: isOpen } = await at();
      if (!(gap > 0 && gap < 60)) say(`搜尋「${keyword}」後，該節標題離頁首 ${gap}px`);
      if (folded && !isOpen) say(`搜尋「${keyword}」後，命中的文字還收合著`);
    }
    await search('KGD', '.search-term-item a');
    if (!page.url().endsWith('#glossary/known-good-die')) say(`術語卡到了 ${page.url().split('#')[1]}`);
    await page.goBack();
    await page.waitForFunction(() => location.hash === '#ch13', null, { timeout: 5000 }).catch(() => say('按返回沒有回到第 13 章'));
    if (page.errors.length) say(page.errors[0]);
  }
  return failures;
});

check('從章節中段點連結到首頁、分部與別章，一律由頁首開始', async () => {
  const page = await open();
  const failures = [];
  for (const route of ['home', 'part/part-1', 'explore', 'glossary', 'ch06']) {
    await go(page, 'ch04');
    await scrollTo(page, 6000);
    await page.evaluate(hash => { window.oldTitle = document.querySelector('.route-panel:not([hidden]) h1'); const link = document.createElement('a'); link.href = `#${hash}`; document.querySelector('.article-body').append(link); link.click(); }, route);
    await page.waitForFunction(() => !window.oldTitle.getClientRects().length); // 舊頁已經不在畫面上
    await ready(page);
    const y = await scrollY(page);
    if (y > 2) failures.push(`#ch04 → #${route} 停在 ${y}px`);
  }
  return failures;
});

for (const [label, viewport] of [['1440px', DESKTOP], ['390px', PHONE]]) {
  check(`${label}：點術語或搜尋結果後按返回，回到原來那一段`, async () => {
    const page = await open({ viewport });
    const failures = [];
    for (const [route, section] of [['ch04', 1], ['ch13', 0], ['ch21', 2]]) {
      await go(page, route);
      await readSection(page, section);
      const before = await seen(page);
      await page.evaluate(() => [...document.querySelectorAll('.article-body a[href^="#glossary/"]')].find(el => el.getClientRects().length).click());
      await page.waitForFunction(() => document.body.classList.contains('is-glossary'));
      await ready(page);
      await page.goBack();
      await ready(page);
      failures.push(...samePlace(`#${route} 術語`, before, await seen(page)));
    }
    await page.keyboard.press('/');
    await page.keyboard.type('CMP');
    await page.locator('.search-read-chapter-btn').first().waitFor();
    const before = await seen(page);
    await page.locator('.search-read-chapter-btn').first().evaluate(el => el.click());
    await page.waitForFunction(() => location.hash !== '#ch21');
    await ready(page);
    await page.goBack();
    await ready(page);
    // 搜尋視窗開著時正文窄 12px，換行不同，同一段的高度會差一點
    failures.push(...samePlace('#ch21 搜尋', before, await seen(page), 40));
    for (const route of ['ch05', 'ch12']) {
      await intoModel(page, route);
      await page.locator('.brand-cluster').click();
      await page.waitForFunction(() => document.body.classList.contains('is-home'));
      await ready(page);
      await page.mouse.move(viewport.width / 2, 450);
      await page.goBack();
      await ready(page);
      const top = await modelTop(page);
      if (Math.abs(top + 500) > 4) failures.push(`#${route} 讀到模型中間再返回：模型頂端由 -500 變 ${top}px`);
    }
    // 返回後按 Home 到得了頁首；再按「下一頁」與返回，仍在頁首
    await page.keyboard.press('Home');
    await settled(page);
    await page.goForward();
    await ready(page);
    await page.goBack();
    await ready(page);
    const y = await scrollY(page);
    if (y > 2) failures.push(`返回後按 Home，停在 ${y}px`);
    return failures;
  });

  check(`${label}：重新整理後停在原來那一段；切換語言後停在同一個小標`, async () => {
    const page = await open({ viewport });
    const failures = [];
    for (const [route, place] of [['ch04', 1], ['ch05', 2], ['glossary', 12000], ['home', 900], ['explore/pattern/expose', 600]]) {
      await go(page, route);
      await (route.startsWith('ch') ? readSection : scrollTo)(page, place);
      const before = await seen(page);
      await page.reload();
      await ready(page);
      failures.push(...samePlace(`#${route} 重新整理`, before, await seen(page)));
    }
    await intoModel(page, 'ch08');
    const nudge = setInterval(() => page.mouse.move(viewport.width / 2 + Date.now() % 2, 450).catch(() => {}), 60); // 載入時滑鼠還在動
    await page.reload();
    await ready(page);
    clearInterval(nudge);
    const top = await modelTop(page);
    if (Math.abs(top + 500) > 4) failures.push(`#ch08 讀到模型中間再重新整理：模型頂端由 -500 變 ${top}px`);
    // 剛捲完就重新整理，還沒等到捲動停止後的記錄
    await scrollTo(page, 9000);
    const block = await page.evaluate(() => { window.scrollBy({ top: 900, behavior: 'instant' }); return Math.round(window.scrollY); });
    await page.reload();
    await ready(page);
    if (Math.abs(await scrollY(page) - block) > 4) failures.push(`#ch08 捲到 ${block}px 馬上重新整理，回到 ${await scrollY(page)}px`);
    const heading = () => page.evaluate(() => {
      const list = [...document.querySelectorAll('.route-panel:not([hidden]) :is(h1, h2, h3)')].filter(el => !el.closest('.engineering-object-mount'));
      return list.findLastIndex(el => el.getBoundingClientRect().top <= document.querySelector('.app-header').getBoundingClientRect().bottom + 40);
    });
    const switchTo = async lang => {
      await page.evaluate(to => { window.oldTitle = document.querySelector('.route-panel:not([hidden]) h1'); }, lang);
      const button = page.locator(`.lang-btn[data-lang="${lang}"]`).first();
      if (await button.isVisible()) await button.click();
      else await button.evaluate(el => el.click()); // 手機的語言鍵在「更多」裡
      await page.waitForFunction(() => !window.oldTitle.isConnected);
      await ready(page);
    };
    await go(page, 'ch04');
    await switchTo('en');
    // 由英文換成較短的中文，而且停在該節快結束的地方：最容易落到下一節
    for (const [route, place] of [['ch04', 1], ['ch13', 2], ['ch16', 1], ['glossary', 9000]]) {
      await go(page, route);
      await (route.startsWith('ch') ? readSection : scrollTo)(page, place, 0.9);
      const before = await heading();
      await switchTo('zh');
      const after = await heading();
      if (before < 2 || after !== before) failures.push(`#${route} 切換語言：原本在第 ${before} 個小標，換完在第 ${after} 個`);
      await switchTo('en');
    }
    await intoModel(page, 'ch05');
    await switchTo('zh');
    const shown = await modelTop(page);
    if (shown > 120 || shown < -900) failures.push(`#ch05 讀到模型中間再切換語言：模型頂端由 -500 變 ${shown}px`);
    return failures;
  });

  check(`${label}：大綱跳轉停在該節標題，直達模型停在模型頂端`, async () => {
    const page = await open({ viewport });
    const failures = [];
    for (const route of ['ch04', 'ch05', 'ch13', 'ch16', 'ch20', 'ch22']) {
      await go(page, route);
      await page.evaluate(() => {
        const mount = document.querySelector('.engineering-object-mount');
        const link = [...document.querySelectorAll('.toc-link')].find(el => mount.compareDocumentPosition(document.getElementById(el.dataset.tocTarget)) & Node.DOCUMENT_POSITION_FOLLOWING);
        const heading = document.getElementById(link.dataset.tocTarget);
        link.click();
        window.probe = heading;
      });
      await page.waitForSelector('.eng-obj-card');
      await settled(page);
      const top = await page.evaluate(() => [window.probe.getBoundingClientRect().top, document.querySelector('.engineering-object-mount').offsetHeight].map(Math.round));
      if (top[0] < 50 || top[0] > 120 || top[1] < 500) failures.push(`#${route} 標題在 ${top[0]}px（模型高 ${top[1]}px）`);
    }
    await page.keyboard.press('/');
    await page.keyboard.type('CMP');
    await page.locator('.search-direct-model-btn').first().click();
    await page.waitForFunction(() => location.hash !== '#ch22');
    await ready(page);
    await page.waitForSelector('.eng-obj-card');
    await settled(page);
    let top = await modelTop(page);
    if (top < 50 || top > 120) failures.push(`直達微觀模型停在 ${top}px`);
    for (const route of ['ch05', 'ch12']) {
      await go(page, 'home');
      await page.keyboard.press('m');
      await page.locator(`.atlas-card[data-jump-ch="${route}"]`).first().click();
      await page.waitForFunction(id => location.hash === `#${id}`, route);
      await ready(page);
      await page.waitForSelector('.eng-obj-card');
      await settled(page);
      top = await modelTop(page);
      if (top < 50 || top > 120) failures.push(`製程圖譜到 #${route}，模型停在 ${top}px`);
    }
    return failures;
  });
}

for (const [engine, noAnchoring] of [['瀏覽器自己補位', false], ...(ENGINE === 'firefox' ? [] : [['瀏覽器不會補位（Safari 26 以前）', true]])]) check(`往回捲或停著時遇到模型插入，眼前的段落不動：${engine}`, async () => {
  const page = await open({ viewport: PHONE, noAnchoring });
  const failures = [];
  await page.mouse.move(195, 420);
  for (const route of ['ch04', 'ch13', 'ch16']) {
    // 先壓住模型的檔案，往回捲到它開始下載才放行，每次都測得到「讀到一半才插入」。
    // 放行後在原地上下來回捲：一直往上捲的話，慢的機器還沒插入，讀者就已經捲過模型，量到的不是眼前的段落
    let release;
    let asked = false;
    const held = new Promise(resolve => { release = resolve; });
    await page.route(`**/engineering/${route}.js`, async request => { asked = true; await held; await request.fallback(); });
    await go(page, route);
    const start = await page.evaluate(() => {
      const links = document.querySelectorAll('.toc-link');
      const link = links[links.length - 2];
      window.probe = document.getElementById(link.dataset.tocTarget);
      link.click();
      return document.querySelector('.engineering-object-mount').childElementCount;
    });
    await settled(page);
    const before = await page.evaluate(() => window.probe.getBoundingClientRect().top);
    let scrolled = 0;
    const wheel = async by => { scrolled += by; await page.mouse.wheel(0, by); await page.waitForTimeout(60); };
    const inserted = () => page.evaluate(() => Boolean(document.querySelector('.eng-obj-card')));
    for (let i = 0; i < 70 && !asked; i += 1) await wheel(-300);
    release();
    for (let i = 0; i < 150 && !await inserted(); i += 1) await wheel(i % 2 ? -300 : 300);
    const found = await inserted();
    for (let i = 0; i < 3; i += 1) await wheel(-300);
    await settled(page);
    const moved = Math.round(await page.evaluate(() => window.probe.getBoundingClientRect().top) - before + scrolled);
    if (start || !found) failures.push(`#${route} 沒有測到模型中途插入`);
    else if (Math.abs(moved) > 4) failures.push(`#${route} 段落被推走 ${moved}px`);
  }
  // 停著不動，模型的位置正好藏在頁首後面：瀏覽器會對準看不到的內容
  let release;
  const held = new Promise(resolve => { release = resolve; });
  await page.route('**/engineering/ch05.js', async request => { await held; await request.fallback(); });
  await go(page, 'ch05');
  await page.evaluate(() => window.scrollBy({ top: document.querySelector('.engineering-object-mount').getBoundingClientRect().top - document.querySelector('.app-header').getBoundingClientRect().bottom + 20, behavior: 'instant' }));
  await settled(page);
  const nextTop = () => page.evaluate(() => Math.round(document.querySelector('.engineering-object-mount').nextElementSibling.getBoundingClientRect().top));
  const before = await nextTop();
  release();
  await page.waitForSelector('.eng-obj-card');
  await settled(page);
  const after = await nextTop();
  if (Math.abs(after - before) > 4) failures.push(`#ch05 停著時段落被推走 ${after - before}px`);
  return failures;
});

// 滾輪捲動了、捲動事件還沒送出時插入，Safari 27 不會補位。上面那一項要碰運氣才遇得到；
// 這裡讓模型的檔案自己等到那個空檔才執行完，每次都測得到。另外兩種瀏覽器沒有這個空檔（3.10.1）
if (ENGINE === 'webkit') check('滾輪捲動了、捲動事件還沒送出就插入模型，眼前的段落不動（3.10.1）', async () => {
  const page = await open({ viewport: PHONE });
  const failures = [];
  // 等到滾輪事件的下一個工作：這時已經捲動，畫面還沒更新。中間不能讀捲動量或版面，一讀瀏覽器就會先選好段落
  const waitForGap = `
await new Promise(resolve => {
  let scrolled;
  window.addEventListener('scroll', () => { scrolled = true; }, { passive: true });
  window.addEventListener('wheel', () => {
    scrolled = false;
    setTimeout(() => { if (!scrolled) { window.gap = true; resolve(); } }, 0);
  }, { passive: true });
});`;
  await page.mouse.move(195, 420);
  for (const route of ['ch04', 'ch16']) {
    let release;
    const held = new Promise(resolve => { release = resolve; });
    await page.route(`**/engineering/${route}.js`, async request => {
      const response = await request.fetch();
      const body = await response.text() + waitForGap;
      await held;
      await request.fulfill({ response, body });
    });
    await go(page, route);
    await page.evaluate(() => {
      const link = [...document.querySelectorAll('.toc-link')].at(-2);
      window.probe = document.getElementById(link.dataset.tocTarget);
      window.gap = false;
      link.click();
    });
    await settled(page);
    const top = () => page.evaluate(() => window.probe.getBoundingClientRect().top);
    let scrolled = 0;
    const wheel = async by => { scrolled += by; await page.mouse.wheel(0, by); await page.waitForTimeout(150); };
    const before = await top();
    await wheel(-300); // 讀者自己捲過，網站就不再對準剛才跳去的小標
    release();
    await page.waitForTimeout(500);
    for (let n = 0; n < 40 && !await page.evaluate(() => window.gap); n += 1) await wheel(n % 2 ? -300 : 300);
    await page.waitForSelector('.eng-obj-card', { state: 'attached' });
    await settled(page);
    const moved = Math.round(await top() - before + scrolled);
    if (Math.abs(moved) > 4) failures.push(`#${route} 段落被推走 ${moved}px`);
  }
  return failures;
});

// 列印版面會展開收合的表格，瀏覽器在裡面補的捲動印完還留著，時有時無，所以印兩次。只有 Chromium 能在這裡真的列印
if (ENGINE === 'chromium') check('列印後，眼前的段落還在原處', async () => {
  const page = await open();
  const failures = [];
  for (const route of ['ch20', 'ch20']) {
    await go(page, route);
    await page.evaluate(() => {
      const links = document.querySelectorAll('.toc-link');
      const link = links[Math.floor(links.length * 0.8)];
      window.probe = document.getElementById(link.dataset.tocTarget);
      link.click();
    });
    await settled(page);
    const top = () => page.evaluate(() => Math.round(window.probe.getBoundingClientRect().top));
    const before = await top();
    await page.pdf();
    await settled(page);
    const after = await top();
    if (Math.abs(after - before) > 4) failures.push(`#${route} 段落移了 ${after - before}px`);
  }
  return failures;
});

const LANDSCAPE = { width: PHONE.height, height: PHONE.width };
// 眼前那一段要在轉向前就記好。上面那種等頁面停妥才轉的測法碰不到這兩個時機，忙的時候才偶爾遇到（3.10.2）
for (const when of ['記位置的計時器排在轉向之後才到', '停著時一直收到捲動事件（Safari 會抖動 1px）']) check(`手機轉橫再轉回來，眼前的段落還在原處：${when}`, async () => {
  const late = when.startsWith('記位置');
  const page = await open({ viewport: PHONE });
  await page.addInitScript(() => {
    const later = window.setTimeout;
    window.setTimeout = (run, ms, ...args) => {
      if (window.holding && ms === 200 && String(run).includes('savePlace')) { window.held = run; return later(() => {}, ms); }
      return later(run, ms, ...args);
    };
  });
  await go(page, 'ch21');
  await loadModel(page);
  await settled(page);
  if (!late) await page.evaluate(() => { window.shaking = setInterval(() => window.dispatchEvent(new Event('scroll')), 70); });
  await page.evaluate(() => {
    window.scrollBy({ top: document.querySelector('.engineering-object-mount').getBoundingClientRect().bottom + 2500, behavior: 'instant' });
    window.probe = [...document.querySelectorAll('.article-body :is(h2, h3, p, li)')].find(el => el.getClientRects().length && el.getBoundingClientRect().top >= 110);
  });
  await settled(page);
  const top = () => page.evaluate(() => Math.round(window.probe.getBoundingClientRect().top));
  const before = await top();
  if (late) await page.evaluate(() => {
    const width = window.innerWidth;
    let resized = false;
    window.holding = true;
    window.dispatchEvent(new Event('scroll'));
    window.addEventListener('resize', () => { resized = true; }, { once: true, capture: true });
    (function wait() {
      if (window.innerWidth === width) return setTimeout(wait, 0);
      window.holding = false;
      window.gap = !resized && Boolean(window.held);
      window.held?.();
    })();
  });
  await page.setViewportSize(LANDSCAPE);
  await page.evaluate(() => clearInterval(window.shaking));
  await settled(page);
  await page.setViewportSize(PHONE);
  await settled(page);
  const moved = await top() - before;
  if (late && ENGINE === 'webkit' && !await page.evaluate(() => window.gap)) return ['沒有測到計時器排在轉向之後']; // Chromium 沒有這個空檔，Firefox 偶爾才有
  return Math.abs(moved) > 4 ? [`段落移了 ${moved}px`] : [];
});

for (const [label, viewport, turned] of [['手機轉向', PHONE, LANDSCAPE], ['改變桌面視窗寬度', DESKTOP, { width: 1000, height: 900 }], ['展開左側章節欄', DESKTOP, null]]) check(`${label}後，眼前的段落還在原處`, async () => {
  const page = await open({ viewport });
  const failures = [];
  for (const route of ['ch05', 'ch13', 'ch16']) {
    await go(page, route);
    await loadModel(page);
    await settled(page);
    const start = await page.evaluate(() => {
      window.scrollBy({ top: document.querySelector('.engineering-object-mount').getBoundingClientRect().bottom + 900, behavior: 'instant' });
      window.probe = [...document.querySelectorAll('.article-body :is(h2, h3, p, li)')].find(el => el.getClientRects().length && el.getBoundingClientRect().top >= 110);
      return window.probe.getBoundingClientRect().top;
    });
    await settled(page);
    for (const [name, size] of [['改變', turned], ['恢復', viewport]]) {
      if (turned) await page.setViewportSize(size);
      else await page.locator('#sidebarRailToggle').click();
      await settled(page);
      const moved = Math.round(await page.evaluate(() => window.probe.getBoundingClientRect().top) - start);
      if (Math.abs(moved) > 120) failures.push(`#${route} ${name}寬度後段落移了 ${moved}px`);
    }
  }
  return failures;
});

check('手機轉橫看模型，分頁列還在畫面上，點分頁時不移動；放大模型後轉向再關閉，轉回來仍在原處', async () => {
  const page = await open({ viewport: PHONE });
  const failures = [];
  const at = selector => page.locator(selector).first().boundingBox();
  const seeModel = async (route, selector, top) => {
    await go(page, route);
    await loadModel(page);
    await page.evaluate(([target, y]) => {
      window.dispatchEvent(new WheelEvent('wheel')); // 讀者捲動時會有這個動作，記住位置的程式才會放手；沒有它，模型剛載入時會被拉回下方的段落
      window.scrollBy({ top: document.querySelector(target).getBoundingClientRect().top - y, behavior: 'instant' });
    }, [selector, top]);
    await settled(page);
  };
  for (const route of ['ch04', 'ch05']) {
    await seeModel(route, '.eng-obj-tab', 120);
    await page.setViewportSize(LANDSCAPE);
    await settled(page);
    for (let n = 1; n <= await page.locator('.eng-obj-tab[data-tab]').count(); n += 1) {
      const tab = `:nth-match(.eng-obj-tab[data-tab], ${n})`;
      const { x, y, width, height } = await at(tab);
      if (y < 60 || y + height > LANDSCAPE.height) { failures.push(`#${route} 轉橫後第 ${n} 個分頁在畫面外（${Math.round(y)}px）`); break; }
      if (n === 1 && Math.abs(y - 120) > 8) failures.push(`#${route} 轉橫後分頁列由 120px 跑到 ${Math.round(y)}px`); // 3.8.0 會掉到 349px，剛好還在畫面內
      await page.mouse.click(x + width / 2, y + height / 2);
      await settled(page);
      const moved = Math.round((await at(tab)).y - y);
      if (Math.abs(moved) > 4) failures.push(`#${route} 點第 ${n} 個分頁後移了 ${moved}px`);
    }
    await page.setViewportSize(PHONE);
  }
  const button = '[data-action="fullscreen"]';
  for (const route of ['ch13', 'ch20']) {
    await seeModel(route, button, 300);
    const { y } = await at(button);
    await page.locator(button).first().click();
    await page.locator('dialog[open]').waitFor();
    await page.setViewportSize(LANDSCAPE);
    await settled(page);
    await page.locator(`dialog[open] ${button}`).click();
    await settled(page);
    await page.setViewportSize(PHONE);
    await settled(page);
    const moved = Math.round((await at(button)).y - y);
    if (Math.abs(moved) > 4) failures.push(`#${route} 放大、轉向、關閉、轉回後移了 ${moved}px`);
  }
  return failures;
});

check('手機上附錄 B 一打開就是緊湊列表，不必等互動模型載入', async () => {
  const page = await open({ viewport: PHONE });
  await page.route('**/engineering/app-jargon.js', route => route.abort());
  await go(page, 'app-jargon');
  const display = await page.evaluate(() => getComputedStyle(document.querySelector('.table-compact .semi-table')).display);
  return display === 'block' ? [] : [`表格的 display 是 ${display}`];
});

check('首頁十二站：點站名或用方向鍵，完整說明都進到畫面裡（3.9.1）', async () => {
  const cases = [['zh', DESKTOP, false], ['en', DESKTOP, false], ['zh', PHONE_WITH_BARS, true], ['en', PHONE_WITH_BARS, true]];
  return (await Promise.all(cases.map(async ([lang, viewport, touch]) => {
    const page = await open({ lang, viewport, touch });
    const failures = [], texts = [];
    const stations = page.locator('.fab-station');
    const look = async how => {
      await settled(page);
      const at = await page.evaluate(() => {
        const top = document.querySelector('.app-header').getBoundingClientRect().bottom;
        return [['說明', '#fabFlowDetail'], ['站名', '.fab-station[aria-pressed="true"]']].map(([name, selector]) => {
          const box = document.querySelector(selector).getBoundingClientRect();
          return box.top >= top - 1 && box.bottom <= window.innerHeight + 1 ? '' : `${name}在 ${Math.round(box.top)}–${Math.round(box.bottom)}px，畫面是 ${Math.round(top)}–${window.innerHeight}px`;
        });
      });
      failures.push(...at.filter(Boolean).map(text => `${how}後，${text}`));
    };
    // 直接點座標：Playwright 的 tap 與 click 會先自己捲動，加上全站的平滑捲動，會和網站的捲動互搶
    // 上一站的捲動停了才量座標；Firefox 忙的時候會晚一點才送出點擊，收到了才讀說明
    const press = async n => {
      await settled(page);
      const [x, y] = await stations.nth(n).evaluate(async el => {
        const roll = document.querySelector('.fab-roll'), list = document.querySelector('.fab-flow-list');
        roll.scrollTo({ left: el.offsetLeft - 60, behavior: 'instant' });
        const below = list.getBoundingClientRect().bottom - window.innerHeight;
        if (below > 0) window.scrollBy({ top: below, behavior: 'instant' });
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        const box = el.getBoundingClientRect();
        window.clicked = false;
        window.addEventListener('click', () => { window.clicked = true; }, { once: true });
        return [box.left + box.width / 2, box.top + box.height / 2];
      });
      if (touch) await page.touchscreen.tap(x, y); else await page.mouse.click(x, y);
      await page.waitForFunction(() => window.clicked);
    };
    await go(page, 'home');
    await stations.first().waitFor();
    for (let n = 0; n < 12; n += 1) {
      await press(n);
      texts.push(await page.locator('#fabFlowDetail p').textContent());
      await page.waitForTimeout(250);
      if (!/[。.]$/.test(texts[n])) failures.push(`第 ${n + 1} 站的說明不是完整的句子`);
      if ([0, 2, 11].includes(n)) await look(`點第 ${n + 1} 站`); // 第 3 站的英文最長
    }
    if (new Set(texts).size !== 12) failures.push('有兩站的說明相同');
    if (!touch) {
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      await page.keyboard.press('ArrowLeft');
      await look('按方向鍵到第 11 站');
    }
    return failures.concat(page.errors).map(text => `${lang} ${viewport.width}px：${text}`);
  }))).flat();
});

check('「部」頁：每章都有自己的圖、圖文不重疊，圖下載不到時章名與連結照常可用（3.10.0）', async () => {
  const PARTS = ROUTES.filter(route => route.startsWith('part/'));
  const drawn = page => page.waitForFunction(() => [...document.querySelectorAll('.preview-scene')].every(el => el.querySelector(':scope > svg')));
  const cases = [['zh', DESKTOP, false], ['en', DESKTOP, false], ['zh', PHONE, true], ['en', PHONE, true]];
  const results = await Promise.all(cases.map(async ([lang, viewport, touch]) => {
    const page = await open({ lang, viewport, touch });
    const failures = [];
    for (const route of PARTS) {
      await go(page, route);
      await drawn(page).catch(() => {});
      failures.push(...(await page.evaluate(() => {
        const bad = [], art = new Set(), cards = [...document.querySelectorAll('.part-entry .chapter-preview')];
        for (const card of cards) {
          const id = card.getAttribute('href').slice(1), svg = card.querySelector('.preview-scene > svg');
          if (!svg) { bad.push(`${id} 沒有圖`); continue; }
          art.add(svg.innerHTML.replaceAll(`${id}-`, ''));
          const scene = svg.getBoundingClientRect(), box = card.getBoundingClientRect(), view = svg.viewBox.baseVal;
          if (scene.height < 90) bad.push(`${id} 的圖只有 ${Math.round(scene.height)}px 高`);
          if (scene.left < box.left - 1 || scene.right > box.right + 1 || scene.top < box.top - 1) bad.push(`${id} 的圖超出卡片`);
          // 比例不同時圖會縮小置中，圖裡的矽表面就接不上卡片的底帶
          if (Math.abs(scene.width / scene.height / (view.width / view.height) - 1) > 0.02) bad.push(`${id} 的圖和預留的位置比例不同`);
          const text = document.createRange();
          for (const el of card.querySelectorAll('.ds-kicker, strong, .chapter-preview-summary')) {
            text.selectNodeContents(el);
            if ([...text.getClientRects()].some(r => r.right > scene.left + 1 && r.left < scene.right - 1 && r.bottom > scene.top + 1)) bad.push(`${id} 的文字和圖重疊`);
          }
        }
        if (art.size !== cards.length) bad.push('有兩章用了同一張圖');
        if (document.documentElement.scrollWidth > window.innerWidth) bad.push('頁面可以左右捲動');
        return bad;
      })).map(text => `${route}：${text}`));
    }
    return failures.concat(page.errors).map(text => `${lang} ${viewport.width}px ${text}`);
  }));
  const offline = await open();
  await offline.route('**/chapter-openers.js*', route => route.abort());
  await go(offline, 'part/part-2');
  const left = await offline.evaluate(() => [document.querySelectorAll('.part-entry a.chapter-preview strong').length, Boolean(document.querySelector('[data-reload]'))]);
  if (left[0] !== 7 || left[1]) results.push([`圖下載不到時，第 2 部應該仍有 7 個章節連結，實際 ${left[0]} 個${left[1] ? '，而且變成載入失敗頁' : ''}`]);
  if (ENGINE === 'chromium') { // 只有 Chromium 量得到版面位移；系統設為減少動態效果時才會發生
    const still = await open();
    await still.emulateMedia({ reducedMotion: 'reduce' });
    await still.addInitScript(() => {
      window.layoutShift = 0;
      new PerformanceObserver(list => list.getEntries().forEach(entry => { window.layoutShift += entry.value; })).observe({ type: 'layout-shift', buffered: true });
    });
    await go(still, 'part/part-2');
    const shift = await still.evaluate(() => window.layoutShift);
    if (shift > 0.01) results.push([`直接打開「部」頁時版面跳動 ${shift.toFixed(3)}`]);
  }
  return results.flat();
});

// 4.5.0 重畫時有 8 個分頁的圖變高，下面 3.9.0 那項只抽 ch04、ch15；這裡中英文各量一次全部有滑桿的分頁。
// 4.9.0 直排後，跟著滑桿改變的那一段排在最前面（data-live），要跟滑桿同時看到；下面的圖例與說明可以捲動再看。
// TALL：4.4.0 就放不下、內容較多的分頁，記下目前較高的那個語言，只准變矮。多留 8px 給不同系統的字型
const TALL = { 'ch09 1': 724, 'ch21 2': 734 };
for (const lang of ['zh', 'en']) check(`手機上每個有滑桿的模型分頁，滑桿與整張圖同時看得到（${lang}，4.5.0）`, async () => {
  const page = await open({ lang, viewport: PHONE_WITH_BARS, touch: true });
  const failures = [];
  let seen = 0;
  for (const { id } of CHAPTER_CATALOG) {
    await go(page, id);
    await loadModel(page);
    const tabs = page.locator('.engineering-object-mount .eng-obj-tab:is([data-tab], [data-gen], [data-step])');
    const count = await tabs.count();
    for (let i = 0; i < Math.max(1, count); i += 1) {
      if (count) await tabs.nth(i).evaluate(el => el.click());
      const [reach, room, shown] = await page.evaluate(() => {
        const card = document.querySelector('.engineering-object-mount .eng-obj-card'), slider = card.querySelector('.eng-obj-controls input[type="range"]');
        const viewport = card.querySelector('.eng-obj-viewport'), svg = viewport.querySelector(':scope > svg[data-live]'), edge = (svg || viewport).getBoundingClientRect();
        const bottom = svg ? edge.top + edge.height * svg.dataset.live / svg.viewBox.baseVal.height : edge.bottom;
        return [slider ? Math.round(bottom - slider.getBoundingClientRect().top) : null, window.innerHeight - document.querySelector('.app-header').offsetHeight, document.documentElement.lang];
      });
      if (shown.startsWith('en') !== (lang === 'en')) return [`${id} 顯示的語言是 ${shown}`];
      if (reach === null) continue;
      seen += 1;
      const limit = Math.max(room, TALL[`${id} ${i}`] || 0) + 8;
      if (reach > limit) failures.push(`${id} 第 ${i + 1} 個分頁：滑桿到圖的底部 ${reach}px，上限 ${limit}px`);
    }
  }
  if (seen < 20) failures.push(`只量到 ${seen} 個有滑桿的分頁`);
  return failures.concat(page.errors);
});

check('手機拉滑桿時，圖或結果一直在畫面上（3.9.0）', async () => {
  const page = await open({ viewport: PHONE_WITH_BARS, touch: true });
  const failures = [];
  for (const id of ['ch04', 'ch15']) {
    await go(page, id);
    await loadModel(page);
    const model = await page.evaluate(() => {
      const card = document.querySelector('.engineering-object-mount .eng-obj-card');
      const box = selector => card.querySelector(selector).getBoundingClientRect();
      const slider = box('.eng-obj-controls input[type="range"]'), picture = box('.eng-obj-viewport');
      const header = document.querySelector('.app-header').offsetHeight;
      return { reach: Math.round(picture.bottom - slider.top), room: window.innerHeight - header, first: picture.top < box('.eng-diagram-toolbar').top, wide: slider.width / card.clientWidth, tall: slider.height };
    });
    if (model.reach > model.room) failures.push(`${id} 模型：滑桿到圖的底部 ${model.reach}px，畫面只有 ${model.room}px`);
    if (!model.first) failures.push(`${id} 模型：工具列又排到圖的前面`);
    if (model.wide < 0.7 || model.tall < 32) failures.push(`${id} 模型：滑桿太小（寬 ${Math.round(model.wide * 100)}%、高 ${model.tall}px）`);
  }
  // CH04 有曲線、CH12 沒有；每支滑桿都捲到按得到的位置，結果列要在畫面上，數值與結果卡相同
  for (const [id, hasPlot] of [['ch04', true], ['ch12', false]]) {
    await go(page, id);
    await loadModel(page);
    await page.locator('.engineering-object-mount .btn-open-calc').evaluate(el => el.click());
    await page.locator('.physics-calc-modal[open]').waitFor();
    failures.push(...(await page.evaluate(async plot => {
      const dialog = document.querySelector('.physics-calc-modal[open]'), body = dialog.querySelector('.calc-body'), out = [];
      const frame = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const hit = el => { const r = el.getBoundingClientRect(); return el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); };
      const count = body.querySelectorAll('.calc-slider').length;
      for (let i = 0; i < count; i += 1) {
        const slider = body.querySelectorAll('.calc-slider')[i];
        body.scrollTop += slider.getBoundingClientRect().bottom - body.getBoundingClientRect().bottom + 12;
        slider.value = slider.value === slider.max ? slider.min : slider.max;
        slider.dispatchEvent(new Event('input', { bubbles: true }));
        await frame();
        const live = [...dialog.querySelectorAll('.calc-live strong')], cards = [...dialog.querySelectorAll('.calc-output-card .output-num')];
        if (!hit(slider)) out.push(`${slider.id} 被蓋住`);
        if (!live.length || !live.every(hit)) out.push(`拉 ${slider.id} 時看不到結果列`);
        if (live.length !== cards.length || live.some((el, n) => !el.textContent.startsWith(cards[n].textContent))) out.push(`拉 ${slider.id} 後結果列與結果卡不同`);
        if (plot) {
          const curve = dialog.querySelector('.sensitivity-plot-container > svg').getBoundingClientRect(), frameBox = body.getBoundingClientRect();
          if (curve.top < frameBox.top - 1 || curve.bottom > frameBox.bottom + 1) out.push(`拉 ${slider.id} 時曲線不完整`);
        }
      }
      return out;
    }, hasPlot)).map(text => `${id} 計算器：${text}`));
    await page.keyboard.press('Escape');
  }
  return failures.concat(page.errors);
});

// 4.6.0：手機上章節圖切段改直排。字要完整落在剛好一段裡，不能被切掉、不見或變小；左右容許 1.5 單位，因為字框含筆畫外的留白
for (const lang of ['zh', 'en']) check(`手機的章節圖改成直排：每個字都完整、只出現一次、夠大，桌機不受影響（${lang}，4.6.0）`, async () => {
  const page = await open({ lang, viewport: PHONE_WITH_BARS, touch: true });
  const failures = [];
  let stacked = 0;
  for (const id of CHAPTERS) {
    await go(page, id);
    const found = await page.evaluate(() => [...document.querySelectorAll('.chapter-figure')].map(figure => {
      const name = figure.querySelector('.figure-caption').textContent, phone = figure.querySelector('.figure-phone'), svg = figure.querySelector('svg');
      if (!phone) return { name, bad: figure.dataset.phone && figure.dataset.phone !== 'none' ? ['指定了切法卻沒有切'] : [] };
      const scale = phone.getBoundingClientRect().width / phone.viewBox.baseVal.width, bad = [];
      if (figure.scrollWidth > figure.clientWidth + 1) bad.push('還是要左右滑');
      const words = cls => [...svg.querySelectorAll(`${cls} text`)].map(t => t.textContent).join('').replace(/\s+/g, '').split('').sort().join('');
      if (words('.wide-only') !== words('.phone-only')) bad.push('窄版與寬版的字不同');
      svg.style.cssText = 'width:640px!important;height:auto!important;position:absolute;--wide-only:none;--phone-only:inline'; // 原圖縮成 0，量座標時暫時還原
      const folded = el => el !== svg && (getComputedStyle(el).display === 'none' || folded(el.parentElement));
      const back = svg.getScreenCTM().inverse();
      const cells = [...phone.querySelectorAll('svg')].map(({ viewBox: { baseVal: v } }) => [v.x, v.y, v.x + v.width, v.y + v.height]);
      for (const text of svg.querySelectorAll('text')) {
        const box = text.getBBox();
        if (folded(text) || !text.getBoundingClientRect().width || !text.textContent.trim()) continue; // 收起來的那一份不量；getBBox（WebKit 連 getBoundingClientRect）仍會回報尺寸，不能只看尺寸
        const m = back.multiply(text.getScreenCTM());
        const xs = [m.a * box.x + m.c * box.y + m.e, m.a * (box.x + box.width) + m.c * (box.y + box.height) + m.e], ys = [m.b * box.x + m.d * box.y + m.f, m.b * (box.x + box.width) + m.d * (box.y + box.height) + m.f];
        const [l, r, t, b] = [Math.min(...xs), Math.max(...xs), Math.min(...ys) + 2, Math.max(...ys) - 3];
        const whole = cells.filter(c => l >= c[0] - 1.5 && r <= c[2] + 1.5 && t >= c[1] - 1 && b <= c[3] + 1).length;
        const px = parseFloat(getComputedStyle(text).fontSize) * Math.hypot(m.a, m.b) * scale;
        if (whole !== 1) bad.push(`「${text.textContent}」${whole ? '重複出現' : '被切掉或不見'}`);
        if (px < 11.2) bad.push(`「${text.textContent}」只有 ${px.toFixed(1)}px`);
      }
      svg.style.cssText = '';
      return { name, stacked: true, bad };
    }));
    stacked += found.filter(f => f.stacked).length;
    for (const { name, bad } of found) if (bad.length) failures.push(`${id}「${name}」：${bad.slice(0, 3).join('；')}`);
  }
  if (stacked < 160) failures.push(`改成直排的只有 ${stacked} 張`);
  const desk = await open({ lang });
  await go(desk, 'ch08');
  if (await desk.locator('.figure-phone:visible').count()) failures.push('桌機出現手機直排版');
  return failures.concat(page.errors, desk.errors);
});

// 4.9.0：互動模型在手機上分段直排。每個分頁、滑桿最小與最大時，寬版的字都要在，不出框、不變小，不用左右滑；按「看全圖」要回到原本的排法
// 英文那次用高密度螢幕加「減少動態效果」：字的外框與轉場都不同，曾經讓貼邊的字不見、重畫後圖形忽隱忽現
for (const lang of ['zh', 'en']) for (const [half, chapters] of [['前半', CHAPTER_CATALOG.slice(0, 14)], ['後半', CHAPTER_CATALOG.slice(14)]]) check(`手機的互動模型改成直排：字都在、夠大、不用左右滑，可以切回全圖（${lang} ${half}，4.9.0）`, async () => {
  const page = await open({ lang, viewport: PHONE_WITH_BARS, touch: true, dense: lang === 'en' });
  const failures = [];
  let stacked = 0;
  for (const { id } of chapters) {
    await go(page, id);
    await loadModel(page);
    const found = await page.evaluate(async () => {
      const card = document.querySelector('.engineering-object-mount .eng-obj-card'), out = [];
      const frame = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const tabs = () => [...card.querySelectorAll('.eng-obj-tab:is([data-tab], [data-gen], [data-step])')];
      // 同樣的標籤只算一次：預燒爐的窄版少畫幾顆晶片，每顆都寫 IC
      const letters = list => [...new Set(list.map(t => t.textContent.trim()))].join('').replace(/\s+/g, '').split('').sort().join('');
      let count = 0;
      for (let i = 0; i < Math.max(1, tabs().length); i += 1) {
        tabs()[i]?.click();
        const first = card.querySelector('.eng-obj-viewport').clientWidth; // 換分頁當下就要是最後的寬度，不能晚一格才變
        const ranges = () => [...card.querySelectorAll('input[type="range"]:not([data-diagram-input])')];
        for (const end of ranges().length ? ['min', 'max'] : ['']) {
          if (end) for (let k = 0; k < ranges().length; k += 1) { ranges()[k].value = ranges()[k][end]; ranges()[k].dispatchEvent(new Event('input', { bubbles: true })); }
          await frame();
          const viewport = card.querySelector('.eng-obj-viewport'), at = `第 ${i + 1} 個分頁${end ? `（滑桿 ${end}）` : ''}`;
          if (viewport.scrollWidth > viewport.clientWidth + 1) out.push(`${at}要左右滑`);
          if (first !== viewport.clientWidth) out.push(`${at}剛換過來時寬 ${first}px，之後才變 ${viewport.clientWidth}px`);
          if (viewport.dataset.view !== 'stack') { out.push(`${at}沒有直排`); continue; }
          count += 1;
          // 同樣的數值再畫一次，搬動與收起的圖形要一樣
          const layout = () => [...viewport.querySelectorAll(':scope > svg *')].map(el => `${el.style?.translate}${el.style?.display}`).join('|'), once = layout();
          if (end) {
            ranges()[0].dispatchEvent(new Event('input', { bubbles: true }));
            await frame();
            if (layout() !== once) out.push(`${at}再畫一次，圖形的位置不同`);
          }
          for (const svg of viewport.querySelectorAll(':scope > svg')) {
            const edge = svg.getBoundingClientRect(), texts = [...svg.querySelectorAll('text')].filter(t => t.textContent.trim());
            if (letters(texts.filter(t => t.closest('.wide-only'))) !== letters(texts.filter(t => t.closest('.phone-only')))) out.push(`${at}窄版與寬版的字不同`);
            for (const text of texts.filter(t => !t.closest('.wide-only'))) {
              const box = text.getBoundingClientRect(), m = text.getScreenCTM(), px = parseFloat(getComputedStyle(text).fontSize) * Math.hypot(m.a, m.b);
              if (!box.width) out.push(`${at}「${text.textContent.trim()}」不見了`);
              else if (box.left < edge.left - 1.5 || box.right > edge.right + 1.5 || box.top < edge.top - 3 || box.bottom > edge.bottom + 3) out.push(`${at}「${text.textContent.trim()}」出框`);
              else if (px < 11.2) out.push(`${at}「${text.textContent.trim()}」只有 ${px.toFixed(1)}px`);
            }
          }
        }
      }
      card.querySelector('[data-diagram-action="fit"]').click();
      await frame();
      if (card.querySelector('.eng-obj-viewport > svg[data-stacked], .stack-arrows, [data-unstacked-style]')) out.push('按「看全圖」後沒有還原');
      return { count, out };
    });
    stacked += found.count;
    for (const text of found.out.slice(0, 6)) failures.push(`${id} ${text}`);
  }
  if (stacked < 40) failures.push(`改成直排的只有 ${stacked} 個畫面`);
  return failures.concat(page.errors);
});

check('更窄的手機上，模型圖內的字仍不小於 11px；直排時複製的 SVG 和桌機比例相同（4.9.0）', async () => {
  const failures = [], copied = {};
  for (const [name, viewport] of [['桌機', DESKTOP], ['360px', { width: 360, height: 640 }], ['320px', { width: 320, height: 568 }]]) {
    const page = await open({ viewport, touch: viewport !== DESKTOP });
    for (const id of ['ch14', 'ch21']) {
      await go(page, id);
      await loadModel(page);
      const found = await page.evaluate(async phone => {
        const card = document.querySelector('.engineering-object-mount .eng-obj-card'), out = [], boxes = [];
        const wait = () => new Promise(resolve => setTimeout(resolve, 200));
        Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async code => { boxes.push(code.match(/viewBox="([^"]+)"/)[1]); } } });
        const tabs = () => [...card.querySelectorAll('.eng-obj-tab:is([data-tab], [data-gen], [data-step])')];
        for (let i = 0; i < tabs().length; i += 1) {
          tabs()[i].click();
          await wait();
          const viewport = card.querySelector('.eng-obj-viewport');
          if (phone) {
            if (viewport.dataset.view !== 'stack') out.push(`第 ${i + 1} 個分頁沒有直排`);
            const small = [...viewport.querySelectorAll('text')].filter(t => t.textContent.trim() && !t.closest('.wide-only')).map(t => { const m = t.getScreenCTM(); return parseFloat(getComputedStyle(t).fontSize) * Math.hypot(m.a, m.b); }).filter(px => px < 10.95);
            if (small.length) out.push(`第 ${i + 1} 個分頁有 ${small.length} 段字小於 11px，最小 ${Math.min(...small).toFixed(1)}px`);
            if (document.documentElement.scrollWidth > innerWidth + 1) out.push(`第 ${i + 1} 個分頁把整頁撐寬了`);
          }
          card.querySelector('[data-action="copy-svg"]').click();
          await wait();
        }
        return { out, boxes };
      }, viewport !== DESKTOP);
      failures.push(...found.out.map(text => `${name} ${id} ${text}`));
      copied[id] ||= found.boxes.join('；');
      if (!found.boxes.length || found.boxes.join('；') !== copied[id]) failures.push(`${name} ${id} 複製的 SVG 是 ${found.boxes.join('；') || '（無）'}，桌機是 ${copied[id]}`);
    }
    failures.push(...page.errors);
  }
  return failures;
});

check('手機打開靜態章節頁，圖也改成直排，不用左右滑（4.9.0）', async () => {
  const page = await open({ viewport: PHONE_WITH_BARS, touch: true });
  const failures = [];
  for (const path of ['zh/ch04/', 'en/ch12/', 'zh/app-jargon/']) {
    await page.goto(rootUrl + path);
    await page.locator('.figure-phone').first().waitFor();
    const [wide, all, over] = await page.evaluate(() => { const list = [...document.querySelectorAll('.chapter-figure')]; return [list.filter(f => f.scrollWidth > f.clientWidth + 4).length, list.length, document.documentElement.scrollWidth > window.innerWidth]; });
    if (wide > 1 || all < 4 || over) failures.push(`/${path}：${all} 張圖有 ${wide} 張要左右滑${over ? '，整頁會橫向捲動' : ''}`);
  }
  return failures.concat(page.errors);
});

// 4.7.0：4.6.0 切段時把 .wide-only 的連線留在最底層，橫放的手機與矮螢幕看橫排時，連線被卡片蓋住
check('橫放的手機看橫排圖，跨卡片的連線畫在卡片上面（4.7.0）', async () => {
  const page = await open({ viewport: PHONE, touch: true });
  await go(page, 'ch00');
  await page.setViewportSize({ width: 844, height: 390 }); // 先直放再轉橫：Firefox 的 screen 是整台電腦的螢幕，直接開橫的不會切段
  const failures = await page.locator('.chapter-figure.has-phone').evaluateAll(figures => {
    const figure = figures.find(f => f.querySelector('.figure-caption').textContent.includes('Lot 沿著 Route')), out = [];
    if (!figure) return ['找不到圖 0.6，或它沒有切段'];
    const [link] = figure.querySelectorAll('svg .wide-only'), card = figure.querySelector('svg rect');
    if (!link || !(card.compareDocumentPosition(link) & Node.DOCUMENT_POSITION_FOLLOWING)) out.push('連線畫在卡片底下');
    if (link && getComputedStyle(link).display === 'none') out.push('橫排時連線不見了');
    return out;
  });
  return failures.concat(page.errors);
});

check('手機的章節圖按「看整張」看得到整張，轉橫後變大，關閉後回到原處（3.9.0）', async () => {
  const page = await open({ viewport: PHONE_WITH_BARS, touch: true });
  // 點座標：Playwright 的 tap 忙的時候會自己把按鈕捲到畫面邊上，量到的就不是網站的位置
  const tapAt = async target => {
    const [x, y] = await target.evaluate(el => { const box = el.getBoundingClientRect(); return [box.left + box.width / 2, box.top + box.height / 2]; });
    await page.touchscreen.tap(x, y);
  };
  const failures = [];
  const shown = () => page.evaluate(() => {
    const frame = document.querySelector('.diagram-viewport').getBoundingClientRect(), svg = document.querySelector('.diagram-canvas svg').getBoundingClientRect();
    return { whole: svg.left >= frame.left - 1 && svg.right <= frame.right + 1 && svg.top >= frame.top - 1 && svg.bottom <= frame.bottom + 1, width: Math.round(svg.width), title: document.querySelector('#diagramTitle').textContent };
  });
  // 轉向後版面分幾次到位，WebKit 最慢；等圖的大小連續 0.8 秒不變
  const turned = () => page.evaluate(async () => {
    let last = '';
    for (let i = 0, same = 0; i < 30 && same < 4; i += 1) {
      await new Promise(resolve => setTimeout(resolve, 200));
      const { width, height } = document.querySelector('.diagram-canvas svg').getBoundingClientRect();
      const now = `${window.innerWidth} ${width} ${height}`;
      same = now === last ? same + 1 : 0;
      last = now;
    }
  });
  // CH12 六格流程圖；CH21 全站最高的一張
  for (const [id, pick] of [['ch12', figures => figures.findIndex(f => f.textContent.includes('GAA 六步'))], ['ch21', figures => { const tall = figures.map(f => f.querySelector('svg').viewBox.baseVal.height); return tall.indexOf(Math.max(...tall)); }]]) {
    await page.setViewportSize(PHONE_WITH_BARS);
    await go(page, id);
    const n = await page.evaluate(`(${pick})([...document.querySelectorAll('.chapter-figure')])`);
    const figure = page.locator('.chapter-figure').nth(n), button = figure.locator('.figure-open');
    const place = () => button.evaluate(el => Math.round(el.getBoundingClientRect().top));
    await button.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await settled(page);
    const before = await place();
    await tapAt(button);
    await page.locator('.diagram-dialog[open]').waitFor();
    await turned();
    const upright = await shown();
    if (!upright.whole || upright.width < 300) failures.push(`${id}：打開後沒有看到整張（寬 ${upright.width}px）`);
    if (upright.title !== await figure.locator('.figure-caption').textContent()) failures.push(`${id}：標題不是這張圖的圖說`);
    await page.setViewportSize({ width: 844, height: 390 });
    await turned();
    const sideways = await shown();
    if (!sideways.whole || (id === 'ch12' && sideways.width <= upright.width)) failures.push(`${id}：轉橫後沒有重新符合視窗（${upright.width} → ${sideways.width}px）`);
    await page.setViewportSize(PHONE_WITH_BARS);
    await turned();
    if (!(await shown()).whole) failures.push(`${id}：轉回直向後沒有看到整張`);
    await tapAt(page.locator('#diagramClose'));
    await settled(page);
    if (!await button.evaluate(el => el === document.activeElement)) failures.push(`${id}：關閉後焦點沒有回到按鈕`);
    const after = await place();
    if (Math.abs(after - before) > 4) failures.push(`${id}：關閉後頁面位置變了（按鈕由 ${before} 到 ${after}px）`);
  }
  await page.setViewportSize(DESKTOP);
  if (await page.locator('.figure-open').first().isVisible()) failures.push('桌機不該出現「看整張」');
  return failures.concat(page.errors);
});

check('手機打開章節目錄就看到目前這一章，不先叫出鍵盤；輸入欄都不小於 16px（3.9.0）', async () => {
  const page = await open({ viewport: PHONE_WITH_BARS, touch: true });
  const failures = [];
  for (const [route, wanted] of [['ch20', '.chapter-nav-link.is-active'], ['app-reading', '.chapter-nav-link.is-active'], ['home', 'a']]) {
    await go(page, route);
    await page.locator('#mobileToggleBtn').tap();
    await page.waitForTimeout(400);
    const at = await page.evaluate(selector => {
      const el = document.activeElement, r = el.getBoundingClientRect();
      return { ok: el.matches(`#appSidebar ${selector}`), visible: r.top >= document.querySelector('.app-header').offsetHeight && r.bottom <= window.innerHeight, name: el.id || el.className };
    }, wanted);
    if (!at.ok || !at.visible) failures.push(`#${route}：焦點在 ${at.name}，${at.visible ? '' : '不'}在畫面內`);
  }
  for (const [route, selector] of [['home', '#chapterFilter'], ['glossary', '#glossaryFilter'], ['explore', '#scenarioSelect'], ['explore', '#stepUrl']]) {
    await go(page, route);
    const size = await page.evaluate(target => parseFloat(getComputedStyle(document.querySelector(target)).fontSize), selector);
    if (size < 16) failures.push(`${selector} 只有 ${size}px，手機點進去會自動放大整頁`);
  }
  // 用滑鼠或鍵盤的窄視窗照舊先到篩選框
  const desk = await open({ viewport: PHONE_WITH_BARS });
  await go(desk, 'ch20');
  await desk.locator('#mobileToggleBtn').click();
  await desk.waitForTimeout(400);
  // Playwright 的 Firefox 沒有觸控時也回報觸控為主，這一項量不到
  if (await desk.evaluate(() => matchMedia('(pointer: fine)').matches && document.activeElement.id !== 'chapterFilter')) failures.push('用滑鼠打開目錄時，焦點沒有到篩選框');
  return failures.concat(page.errors);
});

// ── 3. 其他入口 ──────────────────────────────────────────────────────────────
check('側欄、下一章、製程圖譜與 [ ] 鍵都換到對的那一章，按返回回得來；手機的章節選單換頁後會收起', async () => {
  const page = await open();
  const failures = [];
  const arrive = async (label, route) => {
    await page.waitForFunction(id => location.hash === `#${id}`, route, { timeout: 5000 }).catch(() => {});
    await ready(page);
    const hash = await page.evaluate(() => location.hash);
    if (hash !== `#${route}`) failures.push(`${label}：到了 ${hash}，應為 #${route}`);
  };
  await go(page, 'ch04');
  await page.locator('#sidebarRailToggle').click();
  const steps = [
    ['側欄', 'ch07', () => page.locator('.chapter-nav-link[data-ch-id="ch07"]').click()],
    ['下一章', 'ch05', async () => { const card = page.locator('.page-nav-card[data-nav-target="ch05"]').last(); await card.scrollIntoViewIfNeeded(); await settled(page); await card.click(); }], // 剛跳到頁尾時上方還在載入，按下到放開之間卡片會被推走
    ['製程圖譜', 'ch06', async () => { await page.keyboard.press('m'); await page.locator('.atlas-card[data-jump-ch="ch06"]').first().click(); }],
    ['] 鍵', 'ch05', () => page.keyboard.press(']')],
    ['[ 鍵', 'ch03', () => page.keyboard.press('[')],
    ['連按三次 ]', 'ch07', async () => { for (let i = 0; i < 3; i += 1) { await page.keyboard.press(']'); await page.waitForTimeout(120); } }]
  ];
  for (const [label, route, act] of steps) {
    await act();
    await arrive(label, route);
    if (label.startsWith('連按')) break;
    await page.goBack();
    await arrive(`${label}後按返回`, 'ch04');
  }
  await page.setViewportSize(PHONE);
  for (const [selector, route] of [['.chapter-nav-link[data-ch-id="ch09"]', 'ch09'], ['a[href="#part/part-2"]', 'part/part-2'], ['a[href="#glossary"]', 'glossary']]) {
    await page.locator('#mobileToggleBtn').click();
    await page.locator(`#appSidebar ${selector}`).last().click();
    await arrive('手機選單', route);
    if (await page.evaluate(() => document.getElementById('appSidebar').classList.contains('is-open') || document.getElementById('mainContentArea').inert)) failures.push(`手機選單到 #${route} 後沒有收起`);
  }
  return failures;
});

check('略過連結把焦點移到主要內容，網址與頁面不變', async () => {
  const page = await open();
  await go(page, 'ch04');
  await page.evaluate(() => document.querySelector('.skip-link').focus());
  await page.waitForTimeout(300); // WebKit 晚一點才把焦點捲進畫面，馬上按會套到下一個焦點上
  await page.keyboard.press('Enter');
  await page.waitForTimeout(400);
  const state = await page.evaluate(() => [location.hash, document.activeElement.id, document.body.classList.contains('is-missing'), Math.round(window.scrollY)].join(' '));
  return state === '#ch04 mainContentArea false 0' ? [] : [`按下後變成 ${state}`];
});

check('照片、計算機、測驗與處置視窗開著時，快捷鍵不改後面的頁面；關閉後照常作用', async () => {
  const page = await open();
  await go(page, 'ch04');
  await loadModel(page);
  const state = () => page.evaluate(() => [location.hash, getComputedStyle(document.querySelector('.article-body p')).fontSize, document.querySelectorAll('.is-open').length, localStorage.getItem('semi_bookmarked_chapters')].join(' '));
  const failures = [];
  const before = await state();
  for (const selector of DIALOGS) {
    await page.locator(`.engineering-object-mount ${selector}`).first().evaluate(el => el.click());
    await page.locator('dialog[open]').waitFor();
    await page.evaluate(() => document.activeElement.blur());
    for (const key of ['+', '+', '-', 'm', 'j', 'b', '?', ']', 'Control+k']) await page.keyboard.press(key);
    await page.waitForTimeout(200);
    const after = await state();
    if (after !== before) failures.push(`${selector}：${before} → ${after}`);
    await page.keyboard.press('Escape');
  }
  await page.keyboard.press('+');
  if (await state() === before) failures.push('視窗關閉後，+ 沒有放大字級');
  return failures;
});

check('快測答錯後點段落連結：視窗全部關閉，停在那一段（從頁面與從放大的模型開啟）', async () => {
  const failures = [];
  for (const [label, viewport, lang, fullscreen] of [['桌面', DESKTOP, 'zh', false], ['手機英文', PHONE, 'en', false], ['桌面放大模型', DESKTOP, 'zh', true]]) {
    const page = await open({ viewport, lang });
    await go(page, 'ch04');
    await loadModel(page);
    await settled(page);
    if (fullscreen) await page.locator('.engineering-object-mount [data-action="fullscreen"]').first().click();
    await page.locator('.btn-open-quiz').first().click();
    const link = page.locator('.quiz-section-link');
    for (let i = 0; i < 4 && !await link.count(); i += 1) { // 選項每次重排，碰巧答對就換下一題
      if (i) await page.locator('.quiz-next-btn').click();
      await page.locator('.quiz-opt-btn').first().click();
      await page.locator('.quiz-submit-btn').click();
    }
    if (!await link.count()) { // 四題都碰巧答對的機會是 1/256
      await page.context().close();
      continue;
    }
    const name = await link.first().textContent();
    await link.first().click();
    await settled(page);
    const state = await page.evaluate(text => ({
      open: document.querySelectorAll('dialog[open]').length,
      top: Math.round(document.getElementById([...document.querySelectorAll('.toc-link')].find(item => item.textContent === text).dataset.tocTarget).getBoundingClientRect().top)
    }), name);
    if (state.open || state.top < 0 || state.top > 200) failures.push(`${label}「${name}」：還有 ${state.open} 個視窗開著，小標在 ${state.top}px`);
  }
  return failures;
});

check('下載失敗時說明原因並可重試，不留著上一章，也不說成找不到頁面', async () => {
  const page = await open();
  const failures = [];
  const title = () => page.evaluate(() => document.querySelector('.route-panel:not([hidden]) h1')?.textContent.trim());
  const retry = page.locator('.route-panel:not([hidden]) [data-reload]');
  const visitPage = async hash => {
    await page.evaluate(to => { window.oldTitle = document.querySelector('.route-panel:not([hidden]) h1'); location.hash = to; }, hash);
    await page.waitForFunction(() => /is-(failed|missing)/.test(document.body.className) && !window.oldTitle.isConnected, null, { timeout: 5000 }).catch(() => {}); // 沒換掉就由下面回報
  };
  await go(page, 'ch06');
  const blocked = new Set(['data/chapters/ch05.js', 'scenario-explorer.js', 'glossary-page.js']);
  await page.route(url => blocked.has(url.pathname.slice(1)), route => (blocked.has(new URL(route.request().url()).pathname.slice(1)) ? route.abort() : route.fallback()));
  await visitPage('ch05');
  if (!await retry.count()) return [`#ch05 顯示「${await title()}」，沒有重試按鈕`];
  // 再失敗一次：連得上就會重新載入整頁（Firefox 與 Safari 記得失敗的下載），檔案仍壞時停在說明頁，不會一直重新載入
  await go(page, 'ch06');
  for (const route of ['explore', 'glossary']) {
    const again = route === 'glossary' ? page.waitForEvent('load', { timeout: 8000 }).then(() => true, () => false) : null;
    await visitPage(route);
    if (again && !await again) failures.push('第二次下載失敗後，沒有重新載入整頁');
    await retry.waitFor({ timeout: 8000 }).catch(() => {});
    if (await page.evaluate(() => document.body.classList.contains('is-missing')) || !await retry.count()) failures.push(`#${route} 顯示「${await title()}」，沒有重試按鈕`);
  }
  // 還沒連上就按重試：頁面要留著
  await page.context().setOffline(true);
  await retry.click();
  await page.waitForFunction(() => /還沒連上/.test(document.querySelector('.route-panel:not([hidden]) [data-reload]')?.textContent), null, { timeout: 5000 }).catch(() => failures.push('斷線時按重試，沒有說明還沒連上'));
  await page.context().setOffline(false);
  // 連上後，按重試或再點同一頁都要好
  blocked.clear();
  await Promise.all([page.waitForEvent('load'), retry.click()]);
  await ready(page);
  if (await retry.count()) failures.push(`按重試後仍是「${await title()}」`);
  blocked.add('data/chapters/ch05.js');
  await visitPage('ch05');
  blocked.clear();
  await page.evaluate(() => { const link = document.createElement('a'); link.href = '#ch05'; document.querySelector('.route-panel:not([hidden])').append(link); link.click(); });
  await page.waitForFunction(() => !document.body.classList.contains('is-failed'), null, { timeout: 5000 }).catch(() => {});
  await ready(page);
  if (!/第 5 章/.test(await title())) failures.push(`連上後再點 #ch05，仍是「${await title()}」`);
  // 頁內的一塊下載失敗，也要說明。每一塊用新的分頁，Safari 會記得前面下載過的檔案
  for (const [name, route, file, act, box] of [
    ['互動模型', 'ch07', 'engineering/ch07.js', loadModel, '.engineering-object-mount'],
    ['延伸閱讀', 'ch07', 'further-reading.js', null, '.chapter-content'],
    ['搜尋', 'home', 'data/chapters/ch05.js', tab => tab.keyboard.press('/').then(() => tab.keyboard.type('CMP')), '#searchModal'],
    ['行話字典', 'home', 'data/glossary-data.js', tab => tab.keyboard.press('j'), '#jargonModal']
  ]) {
    const tab = await open();
    await tab.route(`${rootUrl}${file}`, request => request.abort());
    await tab.goto(`${rootUrl}#${route}`);
    await tab.locator(route === 'home' ? 'body.is-home' : '.engineering-object-mount').waitFor({ state: 'attached' });
    act?.(tab).catch(() => {});
    await tab.locator(`${box} .load-error [data-reload]`).first().waitFor({ state: 'attached', timeout: 8000 }).catch(() => failures.push(`${name}下載失敗時沒有說明`));
    await tab.context().close();
  }
  return failures;
});

check('從靜態頁進互動版沿用該頁語言', async () => {
  const failures = [];
  for (const [from, selector, lang] of [['en/ch04/', '.home-action.is-primary', 'en'], ['zh/ch04/', '.home-action.is-primary', 'zh-Hant'], ['en/', '.footer-links a[href$="#explore"]', 'en'], ['en/glossary/', '.brand-cluster', 'en']]) {
    const page = await open({ lang: '' });
    await page.goto(rootUrl + from);
    await page.locator(selector).first().click();
    await page.locator('.lang-btn').first().waitFor({ state: 'attached' });
    await ready(page);
    const got = await page.evaluate(() => document.documentElement.lang);
    if (got !== lang) failures.push(`/${from} → ${got}`);
    await page.context().close();
  }
  // 滑鼠中鍵開新分頁
  if (ENGINE !== 'webkit') {
    const page = await open({ lang: 'zh' });
    await page.goto(`${rootUrl}en/ch04/`);
    const [tab] = await Promise.all([page.context().waitForEvent('page'), page.locator('.home-action.is-primary').click({ button: 'middle' })]);
    await tab.waitForFunction(() => document.querySelector('.article-headline'));
    const got = await tab.evaluate(() => document.documentElement.lang);
    if (got !== 'en') failures.push(`/en/ch04/ 按中鍵 → ${got}`);
  }
  return failures;
});

// ── 4. 4.2.1：4.x 改版後上線才被發現的故障，上線前就要擋下 ─────────────────────
/** 讓某一章的插圖檔晚 0.8 秒到：這時章的代碼已經換了，畫面還是上一章 */
const slowChapter = (page, id) => page.route(`**/pictorials/${id}.js*`, async route => { await new Promise(resolve => setTimeout(resolve, 800)); await route.continue(); });
const stored = (page, key) => page.evaluate(name => JSON.parse(localStorage.getItem(name) || 'null'), key);

check('術語表：手機與桌機的工具列不佔掉畫面，直達術語時標題不被蓋住，收起的分類列不佔位置（4.2.1）', async () => {
  const failures = [];
  await Promise.all([['zh', PHONE], ['en', PHONE], ['zh', DESKTOP], ['en', DESKTOP], ['zh', { width: 900, height: 900 }]].map(async ([lang, viewport]) => {
    const page = await open({ lang, viewport });
    const say = text => failures.push(`${lang} ${viewport.width}：${text}`);
    const look = () => page.evaluate(() => {
      const tools = document.querySelector('.glossary-tools');
      const entry = [...document.querySelectorAll('.glossary-entry, .jargon-entry')].find(el => el.getClientRects().length && !el.hidden);
      return {
        share: tools.getBoundingClientRect().height / window.innerHeight,
        hidden: [...tools.querySelectorAll('[hidden]')].filter(el => el.getClientRects().length).map(el => el.className),
        gap: Math.round(document.querySelector('.is-targeted h2')?.getBoundingClientRect().top - tools.getBoundingClientRect().bottom),
        side: Math.round(entry.getBoundingClientRect().left),
        spill: document.documentElement.scrollWidth - window.innerWidth
      };
    });
    await go(page, 'glossary/known-good-die');
    const at = await look();
    if (!(at.gap >= 0 && at.gap < 60)) say(`#glossary/known-good-die 的標題離工具列 ${at.gap}px`);
    await page.locator('[data-glossary-tab="jargon"]').click();
    for (const [name, state] of [['術語', at], ['行話', await look()]]) {
      if (state.share > 0.2) say(`${name}的工具列佔畫面高度 ${Math.round(state.share * 100)}%`);
      if (state.hidden.length) say(`${name}收起的列還佔位置：${state.hidden}`);
      if (state.side < 12) say(`${name}的文字貼著左邊（${state.side}px）`);
      if (state.spill > 0) say(`${name}左右溢出 ${state.spill}px`);
    }
  }));
  return failures;
});

check('標題列在 1200–1440px 每種寬度都排得下，中英文都不左右溢出（4.2.1）', async () => {
  const failures = [];
  await Promise.all(['zh', 'en'].map(async lang => {
    const page = await open({ lang });
    await go(page, 'home');
    for (const width of [1200, 1280, 1340, 1361, 1366, 1390, 1409, 1420, 1421, 1440]) {
      await page.setViewportSize({ width, height: 768 });
      await page.waitForTimeout(150);
      const state = await page.evaluate(() => ({ spill: document.documentElement.scrollWidth - window.innerWidth, height: document.querySelector('.app-header').offsetHeight }));
      if (state.spill > 0) failures.push(`${lang} ${width}px：溢出 ${state.spill}px`);
      if (state.height > 66) failures.push(`${lang} ${width}px：標題列高 ${state.height}px`);
    }
  }));
  return failures;
});

check('手機的公開數據圖：整張都在畫面裡、文字不縮小，每一年都有長條（4.2.1）', async () => {
  const failures = [];
  await Promise.all(['zh', 'en'].map(async lang => {
    const page = await open({ lang, viewport: PHONE });
    for (const route of new Set(SOURCED_CHARTS.map(chart => chart.chapterId))) {
      await page.goto(`${rootUrl}?visit=${visit += 1}#${route}`);
      await page.locator('.sourced-chart').first().waitFor();
      await page.evaluate(() => document.fonts.ready.then(() => 0));
      failures.push(...await page.evaluate(([route, lang]) => [...document.querySelectorAll('.sourced-chart')].flatMap(figure => {
        const out = [];
        const say = text => out.push(`${lang} #${route} ${figure.id}：${text}`);
        const shown = [...figure.querySelectorAll('.sourced-plot svg')].filter(el => el.getClientRects().length);
        if (shown.length !== 1) return [`${lang} #${route} ${figure.id}：畫面上有 ${shown.length} 張圖`];
        const box = shown[0].getBoundingClientRect();
        const plot = figure.querySelector('.sourced-plot').getBoundingClientRect();
        if (box.right > Math.min(plot.right, window.innerWidth) + 1) say(`圖寬 ${Math.round(box.width)}px，畫面只看得到 ${Math.round(plot.width)}px`);
        // Firefox 把描邊和整個行高算進文字框；比對重疊時改用基線與字級算出的字身
        const texts = [...shown[0].querySelectorAll('text')].map(el => {
          const r = el.getBoundingClientRect();
          const m = el.getScreenCTM();
          const base = new DOMPoint(Number(el.getAttribute('x')), Number(el.getAttribute('y'))).matrixTransform(m).y;
          const size = Number(el.getAttribute('font-size')) * m.a;
          const edge = Number(el.getAttribute('stroke-width') || 0) * m.a / 2;
          return { el, r, ink: { left: r.left + edge, right: r.right - edge, top: base - size * 0.75, bottom: base + size * 0.2 } };
        });
        for (const { el, r } of texts) {
          const size = Number(el.getAttribute('font-size')) * box.width / shown[0].viewBox.baseVal.width;
          if (size < 11.5) say(`「${el.textContent}」只有 ${size.toFixed(1)}px`);
          if (r.left < box.left - 1 || r.right > box.right + 1 || r.bottom > box.bottom + 1) say(`「${el.textContent}」超出圖框`);
        }
        texts.forEach((a, i) => texts.slice(i + 1).forEach(b => {
          if (Math.min(a.ink.right, b.ink.right) - Math.max(a.ink.left, b.ink.left) > 1 && Math.min(a.ink.bottom, b.ink.bottom) - Math.max(a.ink.top, b.ink.top) > 1) say(`「${a.el.textContent}」與「${b.el.textContent}」重疊`);
        }));
        const rows = figure.querySelectorAll('tbody tr').length;
        const bars = [...shown[0].querySelectorAll('rect')].filter(el => el.querySelector('title') || el.parentElement.querySelector(':scope > title') && !el.closest('.sourced-gap-marker')).length;
        if (bars !== rows) say(`表格 ${rows} 列，圖上 ${bars} 根`);
        return out;
      }), [route, lang]));
    }
  }));
  return failures;
});

check('列印時逐年數值表是展開的，朗讀鈕與分頁鈕不印出來（4.2.1）', async () => {
  const failures = [];
  const page = await open();
  await page.goto(`${rootUrl}zh/ch01/`);
  await page.emulateMedia({ media: 'print' });
  const height = await page.evaluate(() => document.querySelector('.sourced-table-details tbody td').getBoundingClientRect().height);
  if (!height) failures.push('靜態頁 ch01 的逐年數值表沒有印出來');
  await page.emulateMedia({ media: 'screen' });
  await go(page, 'glossary');
  await page.emulateMedia({ media: 'print' });
  const left = await page.evaluate(() => [...document.querySelectorAll('.glossary-page button')].filter(el => el.getClientRects().length).length);
  if (left) failures.push(`術語表印出 ${left} 個按鈕`);
  return failures;
});

check('實驗室的滑桿按住可以一路拖到底，放開後仍在同一個滑桿上（4.2.1）', async () => {
  const page = await open();
  const failures = [];
  await go(page, 'labs');
  const ids = await page.evaluate(() => [...document.querySelectorAll('[data-select-sim]')].map(el => el.dataset.selectSim));
  let dragged = 0;
  for (const id of ids) {
    await page.evaluate(sim => { location.hash = sim === 'unit_converter' ? '#labs/unit' : `#labs/sim/${sim}`; }, id);
    await page.waitForFunction(sim => document.querySelector(`[data-sim-card="${sim}"].is-active`) && document.querySelector('.labs-stage-body').childElementCount, id);
    const slider = page.locator('.labs-stage-body input[type="range"][data-sim-field]').first();
    if (!await slider.count()) continue;
    dragged += 1;
    await slider.evaluate(el => { window.grabbed = el; el.scrollIntoView({ block: 'center', behavior: 'instant' }); });
    await slider.evaluate(async el => { // 等捲動停下來才按，不然會按到別的東西
      for (let last, same = 0; same < 5;) { await new Promise(requestAnimationFrame); const y = el.getBoundingClientRect().top; same = y === last ? same + 1 : 0; last = y; }
    });
    const box = await slider.boundingBox();
    const y = box.y + box.height / 2;
    await page.mouse.move(box.x + box.width * 0.2, y);
    await page.mouse.down();
    for (let i = 1; i <= 8; i += 1) await page.mouse.move(box.x + box.width * (0.2 + i * 0.075), y);
    await page.mouse.up();
    const got = await page.evaluate(() => {
      const el = document.querySelector('.labs-stage-body input[type="range"][data-sim-field]');
      return { at: (el.value - el.min) / (el.max - el.min), same: el === window.grabbed, focused: document.activeElement === el, step: el.step / (el.max - el.min) };
    });
    if (Math.abs(got.at - 0.8) > 0.05 + got.step) failures.push(`${id}：拖到 80% 的位置，滑桿停在 ${Math.round(got.at * 100)}%`);
    else if (!got.same) failures.push(`${id}：拖完後滑桿被換掉`);
    else if (!got.focused && ENGINE !== 'webkit') failures.push(`${id}：拖完後鍵盤焦點不在滑桿上`); // WebKit 用滑鼠點滑桿本來就不給焦點
  }
  if (dragged < 10) failures.push(`只找到 ${dragged} 個有滑桿的模擬器`);
  failures.push(...page.errors);
  return failures;
});

check('實驗室的兩個搜尋框：組字中輸入框不被換掉，結果跟著篩選，篩出來的卡片按得動（4.2.1）', async () => {
  const failures = [];
  for (const [route, input, cards] of [['labs', '#labsSimSearch', '.labs-sim-card'], ['labs/tools', '#labsToolsSearch', '.labs-tool-card']]) {
    const page = await open();
    await go(page, route);
    const all = await page.locator(cards).count();
    await page.locator(input).click();
    await page.evaluate(selector => { window.box = document.querySelector(selector); }, input);
    if (ENGINE === 'chromium') { // 只有 Chromium 能模擬輸入法組字
      const cdp = await page.context().newCDPSession(page);
      for (const text of ['ㄍ', 'ㄍㄨ', 'ㄍㄨㄤ']) await cdp.send('Input.imeSetComposition', { text, selectionStart: text.length, selectionEnd: text.length });
      await cdp.send('Input.insertText', { text: '微影' });
    } else await page.keyboard.insertText('微影');
    const got = await page.evaluate(([selector, card]) => ({ value: document.querySelector(selector).value, same: document.querySelector(selector) === window.box, count: document.querySelectorAll(card).length }), [input, cards]);
    if (got.value !== '微影') failures.push(`#${route} 組字後得到「${got.value}」`);
    if (!got.same) failures.push(`#${route} 組字中輸入框被換掉`);
    if (!(got.count > 0 && got.count < all)) failures.push(`#${route} 篩選後有 ${got.count}／${all} 張卡片`);
    if (!got.count) continue;
    if (route === 'labs') {
      await page.locator('[data-select-sim]').last().click();
      await page.waitForFunction(() => /^#labs\/(sim|unit)/.test(location.hash));
    } else {
      await page.locator('[data-open-modal^="quiz"]').first().click();
      await page.locator('dialog[open]').waitFor();
    }
    failures.push(...page.errors);
  }
  return failures;
});

const NOTES = 'semi_user_chapter_notes';
check('章節筆記：打完字立刻換章或關掉分頁都不會寫錯章、也不會不見；存不進去會說明（4.2.1）', async () => {
  const failures = [];
  const page = await open();
  const write = async text => {
    await page.locator('#toggleNoteDrawerBtn').click();
    await page.locator('#chapterNoteTextarea').fill(text);
  };
  await go(page, 'ch05');
  await slowChapter(page, 'ch12');
  await write('第五章的筆');
  await page.keyboard.type('記');
  await page.evaluate(() => { location.hash = '#ch12'; });
  await ready(page);
  let notes = await stored(page, NOTES) || {};
  if (notes.ch05?.text !== '第五章的筆記') failures.push(`換章後第 5 章的筆記是「${notes.ch05?.text}」`);
  if (notes.ch12) failures.push(`第 5 章的筆記寫到第 12 章：「${notes.ch12.text}」`);
  await go(page, 'ch07');
  await write('第七章的筆記');
  await page.reload();
  notes = await stored(page, NOTES) || {};
  if (notes.ch07?.text !== '第七章的筆記') failures.push('打完字馬上重新整理，筆記不見了');
  await go(page, 'ch08');
  await page.evaluate(() => { Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); }; });
  await write('存不進去的筆記');
  await page.waitForTimeout(400);
  const status = await page.locator('#chapterNoteStatus').textContent();
  if (!status.includes('沒有存成功')) failures.push(`存不進去時顯示「${status}」`);
  return failures;
});

check('筆記總覽：沒按儲存就篩選或移除劃記，打的字還在；清除後可以復原（4.2.1）', async () => {
  const failures = [];
  const page = await open();
  await go(page, 'home');
  await page.evaluate(key => localStorage.setItem(key, JSON.stringify({ ch05: { text: '原本的筆記', updatedAt: '' } })), NOTES);
  await go(page, 'labs/notebook');
  await page.locator('[data-note-input="ch05"]').fill('改過的筆記');
  await page.locator('[data-nb-color="cyan"]').click();
  const kept = await page.locator('[data-note-input="ch05"]').inputValue();
  if (kept !== '改過的筆記') failures.push(`篩選後筆記變回「${kept}」`);
  await page.locator('[data-note-clear="ch05"]').click();
  await page.locator('#labsNoteUndoBtn').click({ timeout: 3000 }).catch(() => failures.push('清除筆記後沒有復原'));
  const back = (await stored(page, NOTES))?.ch05?.text;
  if (back !== '改過的筆記') failures.push(`復原後是「${back}」`);
  return failures;
});

/** 在正文裡選取一段文字並按琥珀黃；回傳選到的位置（第幾個字） */
// 位置一律不算互動模型的字：模型捲到附近才載入，算進去的話位置會在途中改變
const highlight = async (page, pick) => {
  await page.evaluate(([from, to]) => {
    const walker = document.createTreeWalker(document.querySelector('.article-body'), NodeFilter.SHOW_TEXT, node => node.parentElement.closest('.engineering-object-mount') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT);
    let offset = 0;
    const range = document.createRange();
    for (let node; (node = walker.nextNode());) {
      const end = offset + node.nodeValue.length;
      if (from >= offset && from < end) range.setStart(node, from - offset);
      if (to > offset && to <= end) range.setEnd(node, to - offset);
      offset = end;
    }
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    range.startContainer.parentElement.scrollIntoView({ block: 'center', behavior: 'instant' });
  }, pick);
  await settled(page);
  await page.evaluate(() => document.dispatchEvent(new MouseEvent('mouseup', { bubbles: true })));
  await page.locator('#highlightToolbar:not([hidden]) [data-hl-color="amber"]').click();
};
const marked = page => page.evaluate(() => {
  const walker = document.createTreeWalker(document.querySelector('.article-body'), NodeFilter.SHOW_TEXT, node => node.parentElement.closest('.engineering-object-mount') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT);
  const spans = new Map();
  let offset = 0;
  for (let node; (node = walker.nextNode()); offset += node.nodeValue.length) {
    const id = node.parentElement.closest('mark.skh-hl')?.dataset.hlId;
    if (!id) continue;
    if (!spans.has(id)) spans.set(id, [offset, 0]);
    spans.get(id)[1] = offset + node.nodeValue.length;
  }
  return [...spans.values()].sort((a, b) => a[0] - b[0]).map(span => span.join('–'));
});
check('劃記：重複的詞、含數學式的句子與跨段長文，重新整理後都回到原來的位置（4.2.1）', async () => {
  const failures = [];
  for (const lang of ['zh', 'en']) {
    const page = await open({ lang });
    await go(page, 'ch07'); // 中英文都有重複的詞、數學式，和中間沒有圖隔開的相鄰長段落
    await page.evaluate(() => document.querySelectorAll('.article-body details').forEach(el => { el.open = true; })); // 含數學式的句子在收合的全文裡
    const picks = await page.evaluate(isEn => {
      const word = isEn ? 'resist' : '光阻';
      const body = document.querySelector('.article-body');
      const skip = '.engineering-object-mount, button, input, textarea, select, pre, svg, .callout-badge, .math, figure';
      const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT, node => node.parentElement.closest('.engineering-object-mount') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT);
      const words = [];
      const paragraphs = new Map();
      let offset = 0;
      for (let node; (node = walker.nextNode()); offset += node.nodeValue.length) {
        const p = node.parentElement.closest('p, li');
        if (p) { if (!paragraphs.has(p)) paragraphs.set(p, [offset, 0]); paragraphs.get(p)[1] = offset + node.nodeValue.length; }
        if (!node.parentElement.closest(skip)) { const at = node.nodeValue.indexOf(word); if (at >= 0) words.push([offset + at, offset + at + word.length]); }
      }
      const plain = [...paragraphs].filter(([p]) => p.matches('p') && !p.closest(skip) && p.getClientRects().length);
      const text = document.querySelector('.article-body').textContent;
      const edge = p => p.firstChild?.nodeType === 3 && p.lastChild?.nodeType === 3; // 頭尾是一般文字才選得到
      const math = plain.find(([p]) => p.querySelector('.math') && edge(p));
      // 跨段長文：從一段開始往下接相鄰的段落，至少兩段、合計超過 330 字
      let long = null;
      for (let i = 0; i < plain.length && !long; i++) {
        let size = plain[i][0].textContent.length;
        for (let n = i; edge(plain[n][0]) && plain[n + 1] && edge(plain[n + 1][0]) && plain[n + 1][0].previousElementSibling === plain[n][0] && !long; n++) {
          size += plain[n + 1][0].textContent.length;
          if (size > 330) long = [plain[i][1][0], plain[n + 1][1][1]];
        }
      }
      return { late: words[5], early: words[2], math: math?.[1], long, size: text.length };
    }, lang === 'en');
    // 先劃後面的、再劃前面的：還原順序與出現次數都會影響舊版
    for (const [name, pick] of Object.entries(picks)) {
      if (name === 'size') continue;
      if (!pick) { failures.push(`${lang}：第 7 章找不到「${name}」可以劃的地方，請換一章`); continue; }
      await highlight(page, pick);
    }
    const before = await marked(page);
    await page.reload();
    await ready(page);
    const after = await marked(page);
    if (before.length < 4 || before.join() !== after.join()) failures.push(`${lang}：劃在 ${before.join('、')}，重新整理後在 ${after.join('、')}`);
    failures.push(...page.errors);
  }
  return failures;
});

check('手機長按選字後，劃記工具列會出現且整個在畫面裡（4.2.1）', async () => {
  const page = await open({ viewport: PHONE, touch: true });
  await go(page, 'ch05');
  await page.evaluate(() => {
    const p = [...document.querySelectorAll('.article-body p')].find(el => el.firstChild?.nodeType === 3 && el.firstChild.length > 20);
    p.scrollIntoView({ block: 'center', behavior: 'instant' });
    window.target = p;
  });
  await settled(page);
  await page.evaluate(() => { // 觸控選字不會送出 mouseup，只有選取範圍改變
    window.target.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true }));
    getSelection().setBaseAndExtent(window.target.firstChild, 2, window.target.firstChild, 14);
  });
  const shown = await page.locator('#highlightToolbar:not([hidden])').waitFor({ timeout: 3000 }).then(() => true, () => false);
  if (!shown) return ['選字後工具列沒有出現'];
  const box = await page.locator('#highlightToolbar').boundingBox();
  return box.x < 0 || box.x + box.width > PHONE.width ? [`工具列在 ${Math.round(box.x)}–${Math.round(box.x + box.width)}px，超出畫面`] : [];
});

check('換章的空檔還在捲動時，沒讀過的下一章不會被記成已讀；讀到七成照常記（4.2.1）', async () => {
  const page = await open();
  await slowChapter(page, 'ch12'); // 不用下一章：下一章會先下載好，沒有空檔
  await go(page, 'ch05');
  await loadModel(page);
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await settled(page);
  await page.evaluate(() => { location.hash = '#ch12'; });
  for (let i = 0; i < 6; i += 1) {
    await page.evaluate(y => window.scrollBy({ top: y, behavior: 'instant' }), i % 2 ? 40 : -40);
    await page.waitForTimeout(80);
  }
  await ready(page);
  const read = await stored(page, 'semi_read_chapters') || [];
  const failures = [];
  if (read.includes('ch12')) failures.push('第 12 章一打開就是已讀');
  if (!read.includes('ch05')) failures.push('讀到底的第 5 章沒有記成已讀');
  return failures;
});

const QUIZ = 'semi_quiz_records';
check('錯題複習：答對後看得到解析，離開再回來才收走；快測做到一半關掉，答錯的題目也在（4.2.1）', async () => {
  const failures = [];
  const page = await open();
  await go(page, 'home');
  await page.evaluate(key => localStorage.setItem(key, JSON.stringify({ ch04: { bestScore: 3, total: 4, attempts: 1, lastAttemptAt: '', wrongIndices: [0] } })), QUIZ);
  await go(page, 'labs/wrong-review');
  const { answer, explanation } = await page.evaluate(async () => { const q = (await import('./data/quiz-data.js')).CONCEPT_QUIZZES.ch04[0]; return { answer: q.answer, explanation: q.explanationZh }; });
  await page.locator(`[data-wrong-pick="ch04:0:${answer}"]`).click();
  await page.locator('[data-wrong-check="ch04:0"]').click();
  await page.waitForTimeout(200);
  if (!(await page.locator('#labsTabPanel').innerText()).includes(explanation)) failures.push('答對後看不到解析');
  if ((await stored(page, QUIZ)).ch04.wrongIndices.length) failures.push('答對後沒有從錯題清單移除');
  await go(page, 'ch04');
  await loadModel(page);
  await page.locator('.btn-open-quiz').first().evaluate(el => el.click());
  const wrongText = await page.evaluate(async () => { const q = (await import('./data/quiz-data.js')).CONCEPT_QUIZZES.ch04[0]; return q.optionsZh[(q.answer + 1) % q.optionsZh.length]; });
  await page.locator('.quiz-opt-btn', { hasText: wrongText }).click();
  await page.locator('.quiz-submit-btn').click();
  await page.keyboard.press('Escape');
  const record = (await stored(page, QUIZ)).ch04;
  if (!record.wrongIndices.includes(0)) failures.push('快測答錯第 1 題後關掉，錯題清單裡沒有');
  if (record.attempts !== 1 || record.bestScore !== 3) failures.push(`沒做完的快測改了成績：${JSON.stringify(record)}`);
  await page.evaluate(() => { location.hash = '#labs/wrong-review'; });
  await page.locator('[data-wrong-key="ch04:0"]').waitFor({ timeout: 5000 }).catch(() => failures.push('錯題複習裡沒有第 1 題'));
  if (await page.locator('.labs-wrong-feedback').count()) failures.push('再次答錯的題目一打開就顯示上次的解析');
  return failures;
});

check('管制圖的界線標籤對準圖上的線（4.2.1）', async () => {
  const page = await open();
  await go(page, 'explore/quality/decision');
  return page.evaluate(() => {
    const charts = [...document.querySelectorAll('.signal-chart')].filter(el => el.getClientRects().length);
    if (!charts.length) return ['找不到管制圖'];
    return charts.flatMap(chart => {
      const box = chart.querySelector('svg').getBoundingClientRect();
      const labels = [...chart.querySelectorAll('.signal-axis span')].map(el => el.getBoundingClientRect());
      return labels.flatMap((r, i) => {
        const off = Math.round((r.top + r.height / 2 - box.top - box.height * (i + 1) / 4) * 10) / 10;
        return Math.abs(off) > 1.5 ? [`第 ${i + 1} 條線的標籤差 ${off}px`] : [];
      });
    });
  });
});

const headerBottom = page => page.evaluate(() => Math.round(document.querySelector('.app-header').getBoundingClientRect().bottom));
const topOf = (page, selector) => page.locator(selector).first().evaluate(el => Math.round(el.getBoundingClientRect().top));

check('首頁的繼續閱讀：寫出讀到哪一節，按下去就回到那一節，換語言也對得上（4.3.0）', async () => {
  const failures = [];
  for (const viewport of [DESKTOP, PHONE]) {
    const page = await open({ viewport });
    await go(page, 'ch04');
    await page.evaluate(() => {
      const heading = document.querySelectorAll('.article-body h2[id]')[4];
      window.scrollTo({ top: heading.getBoundingClientRect().top + window.scrollY + 200, behavior: 'instant' });
    });
    await page.waitForFunction(() => JSON.parse(localStorage.getItem('semi_last_read') || '{}').place);
    await page.waitForTimeout(600); // 上方的互動模型到位後會再對準一次
    const { place, pct } = (await stored(page, 'semi_last_read'));
    if (!(pct > 0 && pct <= 100)) failures.push(`${viewport.width}px 進度記成 ${pct}`);
    // 重新打開同一章、還沒開始讀就離開，不會忘記上次的位置
    await go(page, 'home');
    await page.evaluate(() => { window.scrollTo({ top: 900, behavior: 'instant' }); location.hash = '#ch04'; });
    await ready(page);
    await page.waitForTimeout(500);
    for (const lang of ['zh', 'en']) {
      await go(page, 'home');
      if (lang === 'en') await page.locator('.lang-btn[data-lang="en"]').evaluate(el => el.click()); // 手機的語言鍵在「更多」裡
      const bar = page.locator('#homeContinueBar');
      if (!(await bar.innerText()).includes(place[lang].text)) failures.push(`${viewport.width}px ${lang} 的續讀列沒有寫出「${place[lang].text}」`);
      if (await bar.locator('.home-continue-pill').count() !== 4) failures.push('續讀列少了統計數字');
      await bar.locator('.home-continue-cta').click();
      await page.waitForFunction(() => location.hash.startsWith('#ch04?place='));
      await ready(page);
      await page.waitForTimeout(600);
      const off = await page.evaluate(id => Math.round(document.getElementById(id).getBoundingClientRect().top), place[lang].id) - await headerBottom(page);
      if (off < 0 || off > 60) failures.push(`${viewport.width}px ${lang} 按繼續閱讀後，小標離頁首 ${off}px`);
    }
    failures.push(...page.errors);
  }
  return failures;
});

check('章末列出這一章的模擬器並打得開；沒有模擬器的章節不顯示（4.3.0）', async () => {
  const failures = [];
  const page = await open();
  await go(page, 'home');
  const sims = await page.evaluate(async () => (await import('./labs-catalog.js')).LABS_SIMULATORS.map(sim => ({ chapterId: sim.chapterId, route: sim.route, title: sim.titleZh })));
  for (const chapter of ['ch04', 'ch17', 'ch02']) {
    await go(page, chapter);
    const want = sims.filter(sim => sim.chapterId === chapter);
    const pager = page.locator('#chapterPagerEnd');
    await pager.evaluate(el => el.scrollIntoView({ behavior: 'instant', block: 'center' }));
    await page.waitForTimeout(600);
    const got = await page.locator('.chapter-sim-link').evaluateAll(links => links.map(a => a.getAttribute('href')));
    if (got.join() !== want.map(sim => sim.route).join()) failures.push(`${chapter} 章末列出 ${got.join() || '（無）'}，應為 ${want.map(sim => sim.route).join() || '（無）'}`);
    if (await page.locator('#chapterSims').isVisible() !== Boolean(want.length)) failures.push(`${chapter} 的模擬器區塊該${want.length ? '顯示' : '隱藏'}`);
    if (!got.length) continue;
    await page.locator('.chapter-sim-link').last().click();
    await page.locator('#labsActiveSimTitle').waitFor();
    if (await page.locator('#labsActiveSimTitle').innerText() !== want.at(-1).title) failures.push(`${chapter} 打開的不是「${want.at(-1).title}」`);
  }
  failures.push(...page.errors);
  return failures;
});

check('搜尋：查得到實驗室的入口與工具名稱，查名詞先到說明它的那一段（4.3.0）', async () => {
  const failures = [];
  const page = await open();
  await go(page, 'home');
  await page.keyboard.press('Control+k');
  const search = async text => {
    await page.locator('#searchModalInput').fill(text);
    await page.waitForTimeout(500);
    await page.locator('.search-result-jump').first().waitFor().catch(() => {}); // 第一次搜尋要先載入全站內容，網路慢時不只半秒；真的沒有結果由下面回報
    return page.evaluate(() => {
      const order = [...document.querySelectorAll('.search-result-jump')].filter(el => el.dataset.launchTool || el.dataset.searchTarget); // 術語定義永遠在最上面，不比
      return order.map(el => (el.dataset.launchTool ? `工具 ${el.dataset.launchTool}` : '章節'));
    });
  };
  for (const [text, key] of [['單位換算', 'unit'], ['筆記', 'page:#labs/notebook'], ['備份', 'page:#labs/notebook'], ['錯題', 'page:#labs/wrong-review'], ['labs', 'page:#labs'], ['實驗室', 'page:#labs']]) {
    const [first] = await search(text);
    if (first !== `工具 ${key}`) failures.push(`查「${text}」第一筆是「${first || '沒有結果'}」，應為 ${key}`);
  }
  await search('單位換算');
  for (const viewport of [DESKTOP, PHONE]) {
    await page.setViewportSize(viewport);
    const share = await page.locator('.search-tool-card').first().evaluate(card => card.firstElementChild.offsetWidth / card.offsetWidth);
    if (share < 0.5) failures.push(`${viewport.width}px 工具卡的文字只剩卡片寬的 ${Math.round(share * 100)}%，被按鈕擠扁`);
  }
  await page.setViewportSize(DESKTOP);
  const litho = await search('微影');
  if (litho.slice(0, litho.indexOf('章節')).length > 1) failures.push(`查章名「微影」時，工具在章節前排了 ${litho.indexOf('章節')} 個`);
  await search('錯題');
  await page.locator('.search-tool-launch').first().click();
  await page.waitForFunction(() => location.hash === '#labs/wrong-review').catch(() => failures.push('從搜尋打不開錯題複習'));
  failures.push(...page.errors);
  return failures;
});

check('實驗室的子頁：從別處進來停在自己的標題，頁內換分頁時畫面不動、焦點留在分頁上（4.3.0）', async () => {
  const failures = [];
  for (const viewport of [DESKTOP, PHONE]) {
    const page = await open({ viewport });
    for (const [route, selector] of [['labs/wrong-review', '#labsWrongHeading'], ['labs/tools', '.labs-toolbox-section'], ['labs/topology', '#labsTopoHeading'], ['labs/notebook', '#labsNbHeading'], ['labs/sim/signal_reading', '#labsSimStage']]) {
      await go(page, route);
      await page.waitForTimeout(300);
      const off = await topOf(page, selector) - await headerBottom(page);
      const atEnd = await page.evaluate(() => window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2);
      if (off < 0 || (off > 60 && !atEnd)) failures.push(`${viewport.width}px #${route} 的標題離頁首 ${off}px`);
    }
    await go(page, 'labs');
    if (await page.evaluate(() => window.scrollY) !== 0) failures.push(`${viewport.width}px #labs 沒有從頁首開始`);
    const tab = page.locator('[data-labs-tab="topology"]');
    await tab.scrollIntoViewIfNeeded();
    const before = await tab.evaluate(el => Math.round(el.getBoundingClientRect().top));
    await tab.focus();
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => location.hash === '#labs/topology');
    await page.waitForTimeout(400);
    const after = await tab.evaluate(el => Math.round(el.getBoundingClientRect().top));
    if (Math.abs(after - before) > 2) failures.push(`${viewport.width}px 換分頁後，分頁列移動 ${after - before}px`);
    if (!await tab.evaluate(el => el === document.activeElement)) failures.push(`${viewport.width}px 換分頁後焦點不在分頁上`);
    failures.push(...page.errors);
  }
  return failures;
});

check('只用鍵盤操作實驗室：選節點、選答案、關掉快測後，焦點都還在原處；選單裡按字母不會觸發快捷鍵（4.3.0）', async () => {
  const failures = [];
  const page = await open();
  await go(page, 'home');
  await page.evaluate(key => localStorage.setItem(key, JSON.stringify({ ch04: { bestScore: 3, total: 4, attempts: 1, lastAttemptAt: '', wrongIndices: [0, 1] } })), QUIZ);
  const press = async (selector, label, key = 'Enter') => {
    await page.locator(selector).focus();
    await page.keyboard.press(key);
    await page.waitForTimeout(250);
    if (!await page.evaluate(sel => document.activeElement?.matches(sel), selector)) failures.push(`${label}後焦點跑到 ${await page.evaluate(() => document.activeElement.id || document.activeElement.className || document.activeElement.tagName)}`);
  };
  await go(page, 'labs/topology');
  await press('[data-topo-node="ch12"]', '選知識拓撲的節點');
  await go(page, 'labs/wrong-review');
  await press('[data-wrong-pick="ch04:0:1"]', '選錯題的答案');
  await go(page, 'labs/tools');
  const opener = '[data-open-modal="quiz:ch04"]';
  await page.locator(opener).focus();
  await page.keyboard.press('Enter');
  await page.locator('.quiz-modal[open]').waitFor();
  for (let left = 4; left > 0; left -= 1) {
    await page.locator('.quiz-opt-btn').first().click();
    await page.locator('.quiz-submit-btn').click();
    await page.locator('.quiz-next-btn').click();
  }
  await page.locator('.quiz-modal').waitFor({ state: 'detached' });
  await page.waitForTimeout(200);
  if (!await page.evaluate(sel => document.activeElement?.matches(sel), opener)) failures.push('做完快測關掉視窗後，焦點沒有回到打開它的按鈕');
  await go(page, 'labs/notebook');
  await page.locator('#labsNbChapterFilter').focus();
  const hash = await page.evaluate(() => location.hash);
  for (const key of ['ArrowLeft', 'ArrowRight', 'm', 't', '/']) await page.keyboard.press(key);
  await page.waitForTimeout(200);
  if (await page.evaluate(() => location.hash) !== hash || await page.locator('dialog[open]').count()) failures.push('在下拉選單裡按鍵，觸發了全站快捷鍵');
  failures.push(...page.errors);
  return failures;
});

check('OCAP 演練：選項每次重排、正確答案不寫明，28 章都有自己的題目（4.3.0、4.4.0）', async () => {
  const failures = [];
  const page = await open();
  await go(page, 'labs/tools');
  const places = new Set();
  for (let round = 0; round < 12; round += 1) {
    await page.locator('[data-open-modal="ocap:ch04"]').click();
    await page.locator('.ocap-mode-tab[data-ocap-mode="drill"]').click();
    const choices = await page.locator('.ocap-drill-choice').evaluateAll(list => list.map(el => ({ idx: el.dataset.choiceIdx, text: el.innerText })));
    if (choices.some(item => /依 OCAP/.test(item.text))) failures.push('選項寫明了「依 OCAP」');
    if (choices.map(item => item.text.trim()[0]).join('') !== 'ABC') failures.push('選項的字母沒有照畫面順序');
    places.add(choices.findIndex(item => item.idx === '0'));
    await page.keyboard.press('Escape');
    await page.locator('.ocap-modal').waitFor({ state: 'detached' });
  }
  if (places.size < 2) failures.push('打開 12 次，正確答案都在同一個位置');
  const opened = new Set();
  const buttons = page.locator('[data-open-modal^="ocap:"]');
  for (let at = 0; at < await buttons.count(); at += 1) {
    const chapter = await buttons.nth(at).getAttribute('data-open-modal');
    await buttons.nth(at).click();
    const tab = page.locator('.ocap-mode-tab[data-ocap-mode="drill"]');
    const label = (await tab.innerText()).trim();
    if (label !== '實戰演練模式') failures.push(`${chapter} 的分頁寫「${label}」，應為「實戰演練模式」`);
    await tab.click();
    for (const text of await page.locator('.ocap-drill-choice[data-choice-idx="1"], .ocap-drill-choice[data-choice-idx="2"]').allInnerTexts()) opened.add(text.trim().slice(1).trim());
    await page.keyboard.press('Escape');
    await page.locator('.ocap-modal').waitFor({ state: 'detached' });
  }
  if (opened.size !== 56) failures.push(`28 章第一階段應有 56 個不同的錯誤選項，只看到 ${opened.size} 個`);
  // 每一階段都選對，才會得到「符合標準」
  await page.locator('[data-open-modal="ocap:ch06"]').click();
  await page.locator('.ocap-mode-tab[data-ocap-mode="drill"]').click();
  for (const right of ['0', '1', '2', '0']) {
    await page.locator(`.ocap-drill-choice[data-choice-idx="${right}"]`).click();
    if (!await page.locator('.ocap-drill-feedback.is-optimal').count()) failures.push(`選了正確答案（原編號 ${right}）卻判成偏差`);
    await page.locator('.ocap-drill-next-btn').click();
  }
  if (await page.locator('.ocap-drill-compare tr.is-optimal').count() !== 4) failures.push('四個階段都選對，結算表卻不是四個符合');
  failures.push(...page.errors);
  return [...new Set(failures)];
});

check('匯入備份：先比對再寫入，可以合併、取代或取消；內容不完整時說明原因並留著貼上的字（4.3.0）', async () => {
  const failures = [];
  const page = await open();
  await go(page, 'home');
  const note = text => ({ text, updatedAt: '2026-12-01T00:00:00.000Z' });
  const mine = { semi_read_chapters: ['ch01', 'ch02'], [NOTES]: { ch04: note('這台的筆記') } };
  const backup = JSON.stringify({ schema: 'skh-learning-backup-v1', exportedAt: '2026-12-20T00:00:00.000Z', data: { semi_read_chapters: ['ch02', 'ch03'], [NOTES]: { ch04: note('備份的筆記'), ch05: note('第五章') } } });
  const reset = () => page.evaluate(data => { for (const [key, value] of Object.entries(data)) localStorage.setItem(key, JSON.stringify(value)); }, mine);
  const paste = async text => {
    await reset();
    await go(page, 'labs/notebook');
    await page.locator('#labsImportJsonText').fill(text);
    await page.locator('#labsImportJsonBtn').click();
  };
  await paste(backup.slice(0, -20));
  const status = await page.locator('#labsBackupStatus').innerText();
  if (!/[\u4e00-\u9fff]/.test(status.replace('匯入失敗：', ''))) failures.push(`錯誤說明不是中文：${status}`);
  if (await page.locator('#labsImportJsonText').inputValue() !== backup.slice(0, -20)) failures.push('匯入失敗後，貼上的內容不見了');

  await paste(backup);
  const rows = await page.locator('#labsImportCompare tbody tr').evaluateAll(list => list.map(tr => [...tr.children].map(td => td.innerText).join(' ')));
  for (const want of ['已讀章節 2 2 3', '章節筆記 1 2 2']) if (!rows.includes(want)) failures.push(`比對表沒有「${want}」：${rows.slice(0, 5).join('｜')}`);
  if ((await stored(page, 'semi_read_chapters')).length !== 2) failures.push('還沒選做法就寫入了');
  await page.locator('#labsImportCancelBtn').click();
  if ((await stored(page, 'semi_read_chapters')).length !== 2 || await page.locator('#labsImportCompare').count()) failures.push('取消後仍有變動');

  await paste(backup);
  await page.locator('#labsImportMergeBtn').click();
  await page.locator('#labsBackupStatus.is-ok').waitFor();
  const merged = (await stored(page, NOTES)).ch04.text;
  if (!merged.includes('這台的筆記') || !merged.includes('備份的筆記')) failures.push(`合併後筆記少了一邊：${merged}`);
  if ((await stored(page, 'semi_read_chapters')).length !== 3) failures.push('合併後已讀章節不是 3 章');

  await paste(backup);
  await page.locator('#labsImportReplaceBtn').click();
  await page.locator('#labsBackupStatus.is-ok').waitFor();
  if ((await stored(page, NOTES)).ch04.text !== '備份的筆記') failures.push('取代後不是備份的筆記');
  failures.push(...page.errors);
  return failures;
});

const started = Date.now();
let failed = 0;
const queue = checks.filter(item => item.name.includes(process.argv[2] || ''));
const total = queue.length;
if (!total) throw new Error(`沒有名稱含「${process.argv[2]}」的檢查`);
await Promise.all(Array.from({ length: Math.min(7, os.availableParallelism()) }, async () => { // GitHub 只有 4 核心，同時開太多頁會逾時
  for (let item; (item = queue.shift());) {
    const from = Date.now();
    const contexts = [];
    const failures = await opened.run(contexts, item.run).catch(err => [err.message.split('\n')[0]]);
    await Promise.all(contexts.map(context => context.close()));
    if (failures.length) failed += 1;
    console.log(`[${failures.length ? 'FAIL' : 'PASS'}] ${item.name}（${Math.round((Date.now() - from) / 1000)} 秒）`);
    failures.slice(0, 12).forEach(text => console.log(`  -> ${text}`));
  }
}));
await browser.close();
server.close();
console.log(`${failed ? `[FAIL] ${failed} 項未通過` : `[PASS] ${ROUTES.length} 個路由，${total} 項檢查通過`}（${Math.round((Date.now() - started) / 1000)} 秒）`);
process.exit(failed ? 1 : 0);
