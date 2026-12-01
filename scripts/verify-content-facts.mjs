/**
 * verify-content-facts.mjs
 * 已知錯誤數值的回歸閘門：掃描發布範圍內的 HTML／JS／CSS（與 build-site.mjs 同一份 git ls-files 清單），
 * 出現已校正過的錯誤寫法就失敗。新增校勘時在 FACTS 加一筆 {pattern, reason, correct}。
 *
 * 用法：node scripts/verify-content-facts.mjs
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const EXCLUDE_DIRS = ['.github/', 'docs/', 'scripts/', 'node_modules/', '_site/'];

const FACTS = [
  {
    // 涵蓋「18.24 MΩ」「18.24 MOhm」與 TeX「18.24\ \text{M}」（JS 字串內為 18.24\\ \\text{M}）
    pattern: /18\.24[\s\\]*(?:MΩ|MOhm|M&Omega;|text\{M\})/g,
    reason: '25°C 超純水理論電阻率不是 18.24 MΩ·cm',
    correct: '18.18 MΩ·cm（25.00°C，電導率 0.05501 µS/cm；Light & Licht et al., Electrochem. Solid-State Lett. 8(1) E16, ECS 2004），常寫作 18.2 MΩ·cm'
  },
  {
    // fab-facilities-data.js 水阻率監控列不帶單位，額定值與上限都不能超過物理極限 18.2
    pattern: /id: 'resistivity'[^}]*?(?:normalVal|maxLimit): 18\.(?:2[1-9]|[3-9])/g,
    reason: '水阻率監控額定值或上限超過 25°C 物理極限',
    correct: 'normalVal 18.18、maxLimit 18.2'
  }
];

const files = execFileSync('git', ['-c', 'core.quotepath=false', 'ls-files', '-z'], { cwd: ROOT, encoding: 'utf8' })
  .split('\0')
  .filter(f => f && /\.(html|js|mjs|css)$/.test(f) && !EXCLUDE_DIRS.some(d => f.startsWith(d)));

const failures = [];
for (const f of files) {
  const source = readFileSync(path.join(ROOT, f), 'utf8');
  for (const fact of FACTS) {
    for (const m of source.matchAll(fact.pattern)) {
      const line = source.slice(0, m.index).split('\n').length;
      failures.push(`${f}:${line} 「${m[0]}」— ${fact.reason}；應為 ${fact.correct}`);
    }
  }
}

if (failures.length) {
  failures.forEach(x => console.error(`[FAIL] ${x}`));
  process.exit(1);
}
console.log(`[PASS] 內容事實檢查：${files.length} 個發布檔、${FACTS.length} 條已知錯誤皆未出現`);
