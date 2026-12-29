import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SCENARIOS } from '../data/scenario-paths.js';
import { GLOSSARY_DATA } from '../data/glossary-data.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

console.log('--- 1. 檢驗 5 大情境與所有節點雙語欄位完整度 ---');
for (const s of SCENARIOS) {
  assert.ok(s.titleEn && s.titleEn.trim(), `scenario ${s.id} 缺少 titleEn`);
  assert.ok(s.questionEn && s.questionEn.trim(), `scenario ${s.id} 缺少 questionEn`);
  assert.ok(s.introEn && s.introEn.trim(), `scenario ${s.id} 缺少 introEn`);
  assert.ok(s.boundaryEn && s.boundaryEn.trim(), `scenario ${s.id} 缺少 boundaryEn`);
  assert.ok(s.labelEn && s.labelEn.trim(), `scenario ${s.id} 缺少 labelEn`);
  for (const n of s.nodes) {
    assert.ok(n.titleEn && n.titleEn.trim(), `node ${s.id}/${n.id} 缺少 titleEn`);
    assert.ok(n.tagEn && n.tagEn.trim(), `node ${s.id}/${n.id} 缺少 tagEn`);
    assert.ok(n.detailEn && n.detailEn.trim(), `node ${s.id}/${n.id} 缺少 detailEn`);
    assert.ok(n.lookEn && n.lookEn.trim(), `node ${s.id}/${n.id} 缺少 lookEn`);
    assert.ok(n.resultEn && n.resultEn.trim(), `node ${s.id}/${n.id} 缺少 resultEn`);
  }
}
console.log('[PASS] 5 大情境與 24 個節點英文欄位完整度 100%');

console.log('--- 2. 檢驗 index.html 與 app.js I18N 標籤對齊 ---');
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const regex = /data-i18n(?:-placeholder|-title|-aria)?="([^"]+)"/g;
let match;
const tags = [];
while ((match = regex.exec(html)) !== null) {
  tags.push(match[1]);
}
for (const key of new Set(tags)) {
  assert.ok(app.includes(`${key}:`), `I18N 字典缺少註冊 key: ${key}`);
}
console.log(`[PASS] index.html 中所有 ${tags.length} 處 i18n 標記均在 I18N.zh 與 I18N.en 中完整註冊`);

console.log('--- 3. 檢驗語言偏好只經由共用 getPreferredLang() 讀取 ---');
// 發布範圍內的 JS 不可自行讀 semi_preferred_lang 或另訂預設值，否則首次造訪時各區塊語言會不一致。
const runtimeJs = execFileSync('git', ['ls-files', '*.js'], { cwd: ROOT, encoding: 'utf8' })
  .split('\n').filter(f => f && !f.startsWith('scripts/'));
const keyOwners = runtimeJs.filter(f => readFileSync(path.join(ROOT, f), 'utf8').includes('semi_preferred_lang'));
assert.deepEqual(keyOwners, ['extended-exploration.js'], `semi_preferred_lang 只能在 extended-exploration.js 定義，實際出現於：${keyOwners.join(', ')}`);
const keyUses = readFileSync(path.join(ROOT, 'extended-exploration.js'), 'utf8').split('semi_preferred_lang').length - 1;
assert.equal(keyUses, 1, `extended-exploration.js 只能在 LANG_STORAGE_KEY 定義處寫一次 semi_preferred_lang，實際 ${keyUses} 次`);
for (const f of runtimeJs) {
  const src = readFileSync(path.join(ROOT, f), 'utf8');
  const direct = src.match(/localStorage\.getItem\(\s*LANG_STORAGE_KEY\s*\)[^;\n]*/g) || [];
  const allowed = f === 'extended-exploration.js' ? ["localStorage.getItem(LANG_STORAGE_KEY) || 'zh'"] : [];
  assert.deepEqual(direct, allowed, `${f} 必須改用 getPreferredLang() 讀取語言偏好：${direct.join(' | ')}`);
}
const store = new Map();
globalThis.localStorage = { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)) };
const { getPreferredLang, LANG_STORAGE_KEY } = await import('../extended-exploration.js');
assert.equal(LANG_STORAGE_KEY, 'semi_preferred_lang', '語言偏好儲存鍵不可變更');
assert.equal(getPreferredLang(), 'zh', '首次造訪（未保存）必須預設繁體中文');
store.set(LANG_STORAGE_KEY, 'en');
assert.equal(getPreferredLang(), 'en', '已保存英文時須沿用');
store.set(LANG_STORAGE_KEY, 'zh');
assert.equal(getPreferredLang(), 'zh', '已保存中文時須沿用');
console.log(`[PASS] ${runtimeJs.length} 個發布 JS 中只有共用函式讀取語言偏好，未保存時預設 zh`);

console.log('--- 4. 檢驗圖例檢視視窗雙語文字（2.36.14） ---');
const HAN = /\p{Script=Han}/u;
const { LEGEND_TEXT, FIGURE_TEXT } = await import('../legend-viewer.js');
assert.deepEqual(Object.keys(FIGURE_TEXT.en).sort(), Object.keys(FIGURE_TEXT.zh).sort(), '章節圖檢視 zh／en 文字鍵必須一致');
for (const [key, text] of Object.entries(FIGURE_TEXT.en)) assert.ok(text.trim() && !HAN.test(text), `章節圖檢視英文 ${key} 空白或含中文：${text}`);
assert.deepEqual(Object.keys(LEGEND_TEXT.en).sort(), Object.keys(LEGEND_TEXT.zh).sort(), '圖例檢視 zh／en 文字鍵必須一致');
for (const [key, text] of Object.entries(LEGEND_TEXT.en)) {
  assert.ok(text.trim(), `圖例檢視英文 ${key} 不可為空`);
  assert.ok(!HAN.test(text), `圖例檢視英文 ${key} 含中文：${text}`);
}
assert.equal(LEGEND_TEXT.zh.launch, '放大檢視圖例 ↗', '中文按鈕文字不可變更');
assert.equal(LEGEND_TEXT.zh.close, '關閉圖例 ×', '中文關閉文字不可變更');
assert.equal(LEGEND_TEXT.zh.notes, '查看這張圖的解說與閱讀限制', '中文解說開關文字不可變更');
// 其餘程式碼（去掉註解與中文字典）不可再寫死中文：按鈕、標題、aria-label 都要從字典取
const legendSrc = readFileSync(path.join(ROOT, 'legend-viewer.js'), 'utf8');
const legendCode = legendSrc
  .replace(/\/\/.*$/gm, '')
  .replace(/\n  zh: \{[\s\S]*?\n  \},/g, ''); // 圖例與章節圖各一份中文字典
assert.ok(!HAN.test(legendCode), `legend-viewer.js 在中文字典以外仍有寫死的中文：${(legendCode.match(/.*\p{Script=Han}.*/u) || [''])[0].trim()}`);
assert.ok(/labelEn[\s\S]*titleEn[\s\S]*detailEn[\s\S]*boundaryEn/.test(legendSrc), '圖例檢視英文標題、解說與閱讀限制須取 *En 欄位');
assert.ok(/localizeDialog\(t\)/.test(legendSrc), '每次開啟都須依目前語言重設視窗文字，切換語言後不沿用舊語言');
console.log(`[PASS] 圖例檢視 ${Object.keys(LEGEND_TEXT.en).length} 則介面文字與無障礙名稱英文無中文，中文原文不變，開啟時依目前語言重設`);

console.log('--- 5. 檢驗 #explore 情境圖英文模式零漢字（2.37.2） ---');
const { waferArt, crossSection, packageArt, signalArt, journeyArt, dispatchArt, renderComparison } = await import('../scenario-diagrams.js');
const enSamples = [
  ['waferArt', waferArt(true)],
  ...[-1, 0, 1, 2, 3, 4, 5].map(i => [`crossSection(${i})`, crossSection(i, true)]),
  ...[0, 1, 2].map(i => [`packageArt(${i})`, packageArt(i, true)]),
  ...[0, 4].map(i => [`signalArt(${i})`, signalArt(i, true)]),
  ...[0, 1, 2, 3, 4].map(i => [`journeyArt(${i})`, journeyArt(i, true)])
];
const dispatchScenario = SCENARIOS.find(s => s.id === 'dispatch');
for (let i = 0; i < dispatchScenario.nodes.length; i++) {
  enSamples.push([`dispatchArt(${i})`, dispatchArt(dispatchScenario, i, true)]);
}
for (const sid of ['pattern', 'packaging']) {
  const sc = SCENARIOS.find(s => s.id === sid);
  enSamples.push([`renderComparison(${sid})`, renderComparison(sc, sc.nodes[0], true)]);
}
for (const [label, html] of enSamples) {
  assert.ok(!HAN.test(html), `scenario-diagrams.js 英文模式 ${label} 仍含漢字`);
}
console.log(`[PASS] scenario-diagrams.js 全部 ${enSamples.length} 組英文情境圖與對照表零漢字殘留`);

console.log('--- 6. 檢驗 signal-reading.js 與 scenario-practice.js 雙語模式純度 ---');
const { signalPreview, renderSignalLab } = await import('../signal-reading.js');
const { renderPractice } = await import('../scenario-practice.js');
store.set(LANG_STORAGE_KEY, 'en');
const signalEnHtml = signalPreview() + renderSignalLab();
assert.ok(!HAN.test(signalEnHtml), 'signal-reading.js 英文模式仍含漢字殘留');
for (const pid of ['pattern', 'quality', 'dispatch']) {
  const practiceEnHtml = renderPractice(pid);
  assert.ok(practiceEnHtml.trim(), `scenario-practice.js ${pid} 英文模式不可為空`);
  assert.ok(!HAN.test(practiceEnHtml), `scenario-practice.js (${pid}) 英文模式仍含漢字殘留`);
}
store.set(LANG_STORAGE_KEY, 'zh');
const signalZhHtml = signalPreview() + renderSignalLab();
assert.ok(signalZhHtml.includes('管制圖概念示意') && !/Upper Control Limit|Point 1\b|Teaching Example/i.test(signalZhHtml), 'signal-reading.js 中文模式不可殘留未翻譯英文介面字詞');
for (const pid of ['pattern', 'quality', 'dispatch']) {
  const practiceZhHtml = renderPractice(pid);
  assert.ok(practiceZhHtml.includes('試著判斷') && !/Concept Check|Reset Answer|Curriculum Source/i.test(practiceZhHtml), `scenario-practice.js (${pid}) 中文模式不可殘留未翻譯英文介面字詞`);
}
console.log('[PASS] signal-reading.js 與 scenario-practice.js 雙語切換各自零洩漏');

console.log('--- 7. 檢驗 index.html 預設繁中與介面純度（無殘留英文標籤） ---');
const staticHtml = html.replace(/<!-- shell-en:start -->[\s\S]*?<!-- shell-en:end -->/, '');
assert.match(staticHtml, /<html lang="zh-Hant">/, 'index.html 預設 lang 必須為 zh-Hant');
assert.match(staticHtml, /class="lang-btn is-active" data-lang="zh"/, 'index.html 預設啟用按鈕必須為 zh');
for (const banned of ['(Light Mode)', '(Litho Amber Mode)', '(Previous Chapter)', '(Next Chapter)', '(Global Search)', '(Shortcuts Help)', '(Close Modal)', '(Standby)', 'Language Switcher', 'Theme Switcher', 'Wafer Cross-Section Evolution']) {
  assert.ok(!staticHtml.includes(banned), `index.html 含未統一英文標籤：${banned}`);
}
const appNorm = app.replace(/\r\n/g, '\n');
const zhBlock = appNorm.match(/\n\s+zh: \{([\s\S]*?)\n\s+\},\n\s+en: \{/)?.[1] || '';
assert.ok(zhBlock, 'app.js 缺少 I18N.zh 區塊');
for (const banned of ['(Light Mode)', '(Litho Amber Mode)', '(Previous Chapter)', '(Next Chapter)', '(Global Search)', '(Shortcuts Help)', '(Close Modal)', '(Standby)']) {
  assert.ok(!zhBlock.includes(banned), `app.js I18N.zh 含冗餘英文尾巴：${banned}`);
}
console.log('[PASS] index.html 與 I18N.zh 預設繁體中文純度檢驗通過');

console.log('--- 8. 檢驗 28 篇工程物件中文模式純度與模板零洩漏 ---');
class MockElement {
  constructor(tag = 'div', ownerDocument = { activeElement: null }) {
    this.ownerDocument = ownerDocument;
    this.tagName = tag.toUpperCase();
    this.children = [];
    this._listeners = {};
    this._attrs = {};
    this._html = '';
  }
  setAttribute(k, v) { this._attrs[k] = String(v); }
  getAttribute(k) { return this._attrs[k] || null; }
  get id() { return this.getAttribute('id') || ''; }
  get dataset() {
    return Object.fromEntries(Object.entries(this._attrs)
      .filter(([name]) => name.startsWith('data-'))
      .map(([name, value]) => [name.slice(5).replace(/-([a-z])/g, (_, letter) => letter.toUpperCase()), value]));
  }
  focus() { this.ownerDocument.activeElement = this; }
  addEventListener(evt, fn) {
    if (!this._listeners[evt]) this._listeners[evt] = [];
    this._listeners[evt].push(fn);
  }
  removeEventListener(evt, fn) {
    this._listeners[evt] = (this._listeners[evt] || []).filter(entry => entry !== fn);
  }
  dispatchEvent(evt) {
    evt.target ||= this;
    evt.preventDefault ||= function () { this.defaultPrevented = true; };
    const list = [...(this._listeners[evt.type] || [])];
    for (const fn of list) fn(evt);
  }
  set innerHTML(val) {
    this._html = val;
    if (this.children.includes(this.ownerDocument.activeElement)) this.ownerDocument.activeElement = null;
    this.children = [];
    for (const m of val.matchAll(/<(button|input|rect|g|circle)\b([^>]*)>/gi)) {
      const element = new MockElement(m[1], this.ownerDocument);
      for (const attr of m[2].matchAll(/([\w:-]+)="([^"]*)"/g)) element.setAttribute(attr[1], attr[2]);
      element.className = element.getAttribute('class') || '';
      element.value = element.getAttribute('value') || '';
      if (element.getAttribute('id') || Object.keys(element._attrs).some(name => name.startsWith('data-'))) this.children.push(element);
    }
  }
  get innerHTML() { return this._html; }
  querySelectorAll(sel) {
    if (sel.startsWith('.')) return this.children.filter(element => element.className.split(/\s+/).includes(sel.slice(1)));
    if (sel.includes('[data-')) {
      const attrMatch = sel.match(/\[(data-[a-z-]+)(?:="([^"]*)")?\]/);
      if (attrMatch) {
        return this.children.filter(c => c.getAttribute(attrMatch[1]) !== null
          && (attrMatch[2] === undefined || c.getAttribute(attrMatch[1]) === attrMatch[2]));
      }
    }
    return [];
  }
  querySelector(sel) {
    if (sel.startsWith('#')) {
      const id = sel.slice(1);
      return this.children.find(c => c.getAttribute('id') === id) || null;
    }
    return this.querySelectorAll(sel)[0] || null;
  }
}

const { mountEngineeringObject } = await import('../engineering-objects.js');
const ENGINEERING_IDS = [
  ...Array.from({ length: 25 }, (_, i) => `ch${String(i).padStart(2, '0')}`),
  'app-glossary', 'app-jargon', 'app-reading'
];
const SWITCH_ATTRS = ['data-tab', 'data-mode', 'data-gen', 'data-spc-mode'];
const BANNED_ZH_REGRESSIONS = [
  '245 Terms', `${GLOSSARY_DATA.length} Terms`, 'ISO Class 1', 'Bottom CD:', 'Top CD:', 'Kelvin Contact Rc',
  'Comb-Serpentine', 'Pitch: 25', 'MURPHY:', 'GDPW:', 'Die A', 'Die B',
  'Anamorphic', 'Preston MRR', 'RF Bias', 'SNR示例', 'Die-to-Database概念示例', '>Bit 1<'
];
// 禁止在中文模式指標卡片數值中出現多字純英文短語（如 "Stitch Open · KGD Escape · Pad Oxide" 或 "245 Terms · 75+ Laws · 75 Failure Modes"）
const ENGLISH_METRIC_PHRASE_RE = /[A-Za-z]{3,}\s+[A-Za-z]{3,}/;
const ENGLISH_METRIC_WORD_RE = /\b(Terms|Laws|Failure|Modes|Stitch|Open|Escape|Oxide|Binned|dependent)\b/;

function stripCommentsAndBilingualParens(markup) {
  return markup
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<\/?tspan\b[^>]*>/g, '') // 3.5.4：圖內長標籤分行顯示，先併回同一段字再比對
    .replace(/([\p{Script=Han}])\s*[（(][A-Za-z0-9\s\-+.,·/:'"&%µΩσ=():]+?[）)]/gu, '$1');
}

function assertZhEngineeringSnapshot(id, stateLabel, snapHtml) {
  const ctx = `${id} (${stateLabel})`;
  assert.ok(!snapHtml.includes('${'), `${ctx} 出現未展開模板字串 "\${"`);
  assert.ok(!snapHtml.includes('undefined'), `${ctx} 出現 "undefined"`);
  assert.ok(!snapHtml.includes('[object Object]'), `${ctx} 出現 "[object Object]"`);

  for (const m of snapHtml.matchAll(/<div class="eng-obj-metric-value"[^>]*>([\s\S]*?)<\/div>/g)) {
    const val = m[1].replace(/<[^>]+>/g, '').trim();
    if (!HAN.test(val)) {
      assert.ok(
        !ENGLISH_METRIC_PHRASE_RE.test(val) && !ENGLISH_METRIC_WORD_RE.test(val),
        `${ctx} .eng-obj-metric-value 中文模式下含未翻譯純英文短語：${val}`
      );
    }
  }

  for (const m of snapHtml.matchAll(/<(svg|input)\b([^>]*)>/gi)) {
    const aria = m[2].match(/\baria-label=(?:"([^"]*)"|'([^']*)')/i);
    if (aria) {
      const labelText = aria[1] ?? aria[2] ?? '';
      assert.ok(HAN.test(labelText), `${ctx} <${m[1].toLowerCase()}> aria-label 缺少繁體中文：${labelText}`);
    }
  }

  const visibleNoParens = stripCommentsAndBilingualParens(snapHtml);
  for (const banned of BANNED_ZH_REGRESSIONS) {
    if (banned === 'Die A' || banned === 'Die B') {
      const tokenRe = new RegExp(`\\b${banned}\\b`);
      assert.ok(!tokenRe.test(visibleNoParens), `${ctx} 中文模式殘留已修復英文回歸：${banned}`);
    } else {
      assert.ok(!visibleNoParens.includes(banned), `${ctx} 中文模式殘留已修復英文回歸：${banned}`);
    }
  }
}

let snapshotCount = 0;
for (const id of ENGINEERING_IDS) {
  const host = new MockElement();
  const cleanup = await mountEngineeringObject(id, host, 'zh');
  assertZhEngineeringSnapshot(id, 'initial', host.innerHTML);
  snapshotCount++;

  const seenControls = new Set();
  const initialControls = [];
  for (const attr of SWITCH_ATTRS) {
    for (const child of host.children) {
      const val = child.getAttribute(attr);
      if (val !== null) {
        const key = `${attr}=${val}`;
        if (!seenControls.has(key)) {
          seenControls.add(key);
          initialControls.push([attr, val]);
        }
      }
    }
  }
  cleanup();

  const extraControls = [];
  for (const [attr, val] of initialControls) {
    const tabHost = new MockElement();
    const tabCleanup = await mountEngineeringObject(id, tabHost, 'zh');
    const btn = tabHost.children.find(c => c.getAttribute(attr) === val);
    assert.ok(btn, `${id} 找不到互動控制項 ${attr}="${val}"`);
    btn.dispatchEvent({ type: 'click' });
    assertZhEngineeringSnapshot(id, `${attr}=${val}`, tabHost.innerHTML);
    snapshotCount++;

    for (const subAttr of SWITCH_ATTRS) {
      for (const child of tabHost.children) {
        const subVal = child.getAttribute(subAttr);
        if (subVal !== null) {
          const key = `${subAttr}=${subVal}`;
          if (!seenControls.has(key)) {
            seenControls.add(key);
            extraControls.push([attr, val, subAttr, subVal]);
          }
        }
      }
    }
    tabCleanup();
  }

  for (const [parentAttr, parentVal, subAttr, subVal] of extraControls) {
    const subHost = new MockElement();
    const subCleanup = await mountEngineeringObject(id, subHost, 'zh');
    subHost.children.find(c => c.getAttribute(parentAttr) === parentVal)?.dispatchEvent({ type: 'click' });
    subHost.children.find(c => c.getAttribute(subAttr) === subVal)?.dispatchEvent({ type: 'click' });
    assertZhEngineeringSnapshot(id, `${parentAttr}=${parentVal} -> ${subAttr}=${subVal}`, subHost.innerHTML);
    snapshotCount++;
    subCleanup();
  }
}
console.log(`[PASS] 28 篇工程物件共 ${snapshotCount} 組中文渲染與分頁切換快照通過純度及零洩漏檢驗`);
