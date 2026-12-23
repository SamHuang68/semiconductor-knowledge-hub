/**
 * verify-routes.mjs
 *
 * 上線前把每一頁真的打開一次（3.5.5）。其他門禁多半讀原始碼，擋不住執行時才出現的錯誤。
 * 1. 逐頁打開：41 個路由 × 中英文。沒有程式錯誤、沒有本機檔案下載失敗、內容有出來；章節的互動模型與它的視窗都打得開。
 * 2. 換頁與位置：從連結進來由頁首開始；返回、重新整理、切換語言回到原處；大綱與直達模型落在頁首下方；模型在上方插入、手機轉向、改變視窗寬度時段落不動。
 * 3. 略過連結、視窗中的快捷鍵、斷線時的說明與重試、靜態頁進互動版的語言。
 *
 * 用法：node scripts/build-site.mjs && node scripts/verify-routes.mjs [只跑名稱含這段文字的檢查]
 * 外部網址一律擋掉，不需要網路。
 */
import { resolveBrowserLaunchOptions, resolvePlaywrightPackage } from './playwright-launch.mjs';
import { startStaticServer } from './static-server.mjs';

const CHAPTERS = [...Array.from({ length: 25 }, (_, i) => `ch${String(i).padStart(2, '0')}`), 'app-glossary', 'app-jargon', 'app-reading'];
const ROUTES = ['home', ...Array.from({ length: 7 }, (_, i) => `part/part-${i}`), 'part/part-app', 'glossary', 'glossary/euv', 'explore', 'explore/journey/wafer', ...CHAPTERS];
const PHONE = { width: 390, height: 844 };
const DESKTOP = { width: 1440, height: 900 };

const { chromium } = resolvePlaywrightPackage();
const { server, rootUrl } = await startStaticServer();
const browser = await chromium.launch(resolveBrowserLaunchOptions());

async function open({ lang = 'zh', viewport = DESKTOP, noAnchoring = false } = {}) {
  const context = await browser.newContext({ viewport, reducedMotion: 'reduce', serviceWorkers: 'block' });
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
  page.on('pageerror', err => page.errors.push(`程式錯誤：${err.message}`));
  page.on('console', msg => {
    // 下載失敗由下面兩個事件判斷，主控台的這一種訊息分不出是不是被擋掉的外部網址
    if (msg.type() !== 'error' || msg.text().startsWith('Failed to load resource')) return;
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
    const heading = () => page.evaluate(() => {
      const list = [...document.querySelectorAll('.route-panel:not([hidden]) :is(h1, h2, h3)')].filter(el => !el.closest('.engineering-object-mount'));
      return list.findLastIndex(el => el.getBoundingClientRect().top <= document.querySelector('.app-header').getBoundingClientRect().bottom + 40);
    });
    const switchTo = async lang => {
      await page.evaluate(to => { window.oldTitle = document.querySelector('.route-panel:not([hidden]) h1'); document.querySelector(`.lang-btn[data-lang="${to}"]`).click(); }, lang);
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
    await page.locator('.search-direct-model-btn').first().evaluate(el => el.click());
    await page.waitForFunction(() => location.hash !== '#ch22');
    await ready(page);
    await page.waitForSelector('.eng-obj-card');
    await settled(page);
    const top = await page.evaluate(() => Math.round(document.querySelector('.engineering-object-mount').getBoundingClientRect().top));
    if (top < 50 || top > 120) failures.push(`直達微觀模型停在 ${top}px`);
    return failures;
  });
}

for (const [engine, noAnchoring] of [['瀏覽器自己補位', false], ['瀏覽器不會補位（Safari 26 以前）', true]]) check(`往回捲遇到模型插入，眼前的段落不動：${engine}`, async () => {
  const page = await open({ viewport: PHONE, noAnchoring });
  const failures = [];
  await page.mouse.move(195, 420);
  for (const route of ['ch04', 'ch13', 'ch16']) {
    // 先壓住模型的檔案，跳到後面的小標再放行，每次都測得到「讀到一半才插入」
    let release;
    const held = new Promise(resolve => { release = resolve; });
    await page.route(`**/engineering/${route}.js`, async request => { await held; await request.fallback(); });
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
    release();
    let ticks = 0;
    for (let after = 0; ticks < 70 && after < 3; ticks += 1) {
      await page.mouse.wheel(0, -300);
      await page.waitForTimeout(60);
      if (await page.evaluate(() => Boolean(document.querySelector('.eng-obj-card')))) after += 1;
    }
    await settled(page);
    const moved = Math.round(await page.evaluate(() => window.probe.getBoundingClientRect().top) - before - ticks * 300);
    if (start || ticks >= 70) failures.push(`#${route} 沒有測到模型中途插入`);
    else if (Math.abs(moved) > 4) failures.push(`#${route} 段落被推走 ${moved}px`);
  }
  return failures;
});

for (const [label, viewport, turned] of [['手機轉向', PHONE, { width: PHONE.height, height: PHONE.width }], ['改變桌面視窗寬度', DESKTOP, { width: 1000, height: 900 }]]) check(`${label}後，眼前的段落還在原處`, async () => {
  const page = await open({ viewport });
  const failures = [];
  for (const route of ['ch05', 'ch13', 'ch16']) {
    await go(page, route);
    await page.evaluate(() => document.querySelector('.engineering-object-mount').scrollIntoView());
    await page.waitForSelector('.eng-obj-card');
    await settled(page);
    const start = await page.evaluate(() => {
      window.scrollBy(0, document.querySelector('.engineering-object-mount').getBoundingClientRect().bottom + 900);
      window.probe = [...document.querySelectorAll('.article-body :is(h2, h3, p, li)')].find(el => el.getClientRects().length && el.getBoundingClientRect().top >= 110);
      return window.probe.getBoundingClientRect().top;
    });
    await settled(page);
    for (const [name, size] of [['改變', turned], ['恢復', viewport]]) {
      await page.setViewportSize(size);
      await settled(page);
      const moved = Math.round(await page.evaluate(() => window.probe.getBoundingClientRect().top) - start);
      if (Math.abs(moved) > 120) failures.push(`#${route} ${name}寬度後段落移了 ${moved}px`);
    }
  }
  return failures;
});

// ── 3. 其他入口 ──────────────────────────────────────────────────────────────
check('略過連結把焦點移到主要內容，網址與頁面不變', async () => {
  const page = await open();
  await go(page, 'ch04');
  await page.evaluate(() => document.querySelector('.skip-link').focus());
  await page.keyboard.press('Enter');
  await page.waitForTimeout(400);
  const state = await page.evaluate(() => [location.hash, document.activeElement.id, document.body.classList.contains('is-missing')].join(' '));
  return state === '#ch04 mainContentArea false' ? [] : [`按下後變成 ${state}`];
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

check('下載失敗時說明原因並可重試，不留著上一章，也不說成找不到頁面', async () => {
  const page = await open();
  const failures = [];
  await go(page, 'ch06');
  let blocked = true;
  await page.route(/\/(data\/chapters\/ch05|scenario-explorer|glossary-page)\.js$/, route => (blocked ? route.abort() : route.fallback()));
  for (const route of ['ch05', 'explore', 'glossary']) {
    await page.evaluate(hash => { window.oldTitle = document.querySelector('.route-panel:not([hidden]) h1'); location.hash = hash; }, route);
    await page.waitForFunction(() => !window.oldTitle.getClientRects().length, null, { timeout: 5000 }).catch(() => {}); // 沒換掉就由下面回報
    const state = await page.evaluate(() => ({ missing: document.body.classList.contains('is-missing'), retry: Boolean(document.querySelector('.route-panel:not([hidden]) [data-reload]')), h1: document.querySelector('.route-panel:not([hidden]) h1')?.textContent }));
    if (state.missing || !state.retry) failures.push(`#${route} 顯示「${state.h1}」，${state.retry ? '' : '沒有重試按鈕'}`);
  }
  blocked = false;
  await page.evaluate(() => { location.hash = 'ch05'; });
  await ready(page).catch(() => {});
  // 沒有重試按鈕，或第一次就成功，都由下面的標題判斷
  if (await page.locator('[data-reload]').count()) await Promise.all([page.waitForEvent('load'), page.locator('[data-reload]').first().click()]);
  await ready(page).catch(() => {});
  const h1 = await page.evaluate(() => document.querySelector('#route-dynamic h1').textContent);
  if (!h1.includes('第 5 章')) failures.push(`連線恢復後仍是「${h1}」`);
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
  return failures;
});

const started = Date.now();
let failed = 0;
const queue = checks.filter(item => item.name.includes(process.argv[2] || ''));
const total = queue.length;
await Promise.all(Array.from({ length: 7 }, async () => {
  for (let item; (item = queue.shift());) {
    const failures = await item.run().catch(err => [err.message.split('\n')[0]]);
    if (failures.length) failed += 1;
    console.log(`[${failures.length ? 'FAIL' : 'PASS'}] ${item.name}`);
    failures.slice(0, 12).forEach(text => console.log(`  -> ${text}`));
  }
}));
await browser.close();
server.close();
console.log(`${failed ? `[FAIL] ${failed} 項未通過` : `[PASS] ${ROUTES.length} 個路由，${total} 項檢查通過`}（${Math.round((Date.now() - started) / 1000)} 秒）`);
process.exit(failed ? 1 : 0);
