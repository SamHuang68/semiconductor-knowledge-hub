/**
 * heading-font-chars.mjs
 * 標題字型 assets/fonts/heading-serif.woff2 是 Noto Serif TC（SIL OFL 1.1）900 字重的子集，只含標題會用到的字。
 * 標題文字改了卻沒重做子集，缺的字會掉到系統字型，同一行出現兩種字；本腳本列出需要的字並檢查有沒有漏。
 *
 * 用法：node scripts/heading-font-chars.mjs --write   重寫 assets/fonts/heading-chars.txt（之後依下列指令重做字型）
 *       node scripts/heading-font-chars.mjs --check   標題文字超出現有子集就以非零狀態結束
 * 重做字型（需要 fontTools 與 brotli）：
 *       fonttools varLib.instancer NotoSerifTC-VF.ttf wght=900 -o heading-900.ttf
 *       pyftsubset heading-900.ttf --text-file=assets/fonts/heading-chars.txt --layout-features=kern,palt --flavor=woff2 --output-file=assets/fonts/heading-serif.woff2
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { readI18n } from './sync-static-shell.mjs';
import { CHAPTER_CATALOG } from '../data/chapters-data.js';
import { FAB_FLOW_NODES } from '../data/fab-flow.js';
import { SCENARIOS } from '../data/scenario-paths.js';

const FILE = fileURLToPath(new URL('../assets/fonts/heading-chars.txt', import.meta.url));
const { zh } = readI18n();
const headings = [
  zh.brand_title, zh.brand_short, zh.home_h1, zh.home_parts_title, zh.home_ask_title, zh.fab_flow_title,
  ...FAB_FLOW_NODES.map(node => node.nameZh),
  ...CHAPTER_CATALOG.map(chapter => chapter.part),
  ...SCENARIOS.map(scenario => scenario.question)
];
const ascii = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('');
const need = [...new Set(headings.join('').replace(/<[^>]+>/g, '') + ascii + '，。、？！：；（）「」　·–—’…')].sort().join('');

if (process.argv[2] === '--write') {
  writeFileSync(FILE, need);
  console.log(`[DONE] 標題字表 ${[...need].length} 字`);
} else if (process.argv[2] === '--check') {
  const have = new Set(readFileSync(FILE, 'utf8'));
  const missing = [...need].filter(ch => !have.has(ch));
  if (missing.length) { console.error(`[FAIL] 標題字型缺字：${missing.join('')}，請依本檔開頭的指令重做子集`); process.exit(1); }
  console.log(`[PASS] 標題字型子集涵蓋目前所有標題用字（${have.size} 字）`);
} else { console.error('用法：--write 或 --check'); process.exit(2); }
