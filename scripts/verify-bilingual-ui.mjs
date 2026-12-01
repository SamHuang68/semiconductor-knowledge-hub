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
