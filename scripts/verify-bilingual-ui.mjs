import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SCENARIOS } from '../data/scenario-paths.js';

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
  const allowed = f === 'extended-exploration.js' ? ["localStorage.getItem(LANG_STORAGE_KEY) || 'en'"] : [];
  assert.deepEqual(direct, allowed, `${f} 必須改用 getPreferredLang() 讀取語言偏好：${direct.join(' | ')}`);
}
const store = new Map();
globalThis.localStorage = { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)) };
const { getPreferredLang, LANG_STORAGE_KEY } = await import('../extended-exploration.js');
assert.equal(LANG_STORAGE_KEY, 'semi_preferred_lang', '語言偏好儲存鍵不可變更');
assert.equal(getPreferredLang(), 'en', '首次造訪（未保存）必須預設英文');
store.set(LANG_STORAGE_KEY, 'zh');
assert.equal(getPreferredLang(), 'zh', '已保存中文時須沿用');
console.log(`[PASS] ${runtimeJs.length} 個發布 JS 中只有共用函式讀取語言偏好，未保存時預設 en`);

console.log('--- 4. 檢驗圖例檢視視窗雙語文字（2.36.14） ---');
const HAN = /\p{Script=Han}/u;
const { LEGEND_TEXT } = await import('../legend-viewer.js');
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
  .replace(/\n  zh: \{[\s\S]*?\n  \},/, '');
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
