/**
 * heading-font-chars.mjs
 * 標題字型是 Noto Serif TC（SIL OFL 1.1）900 字重的子集，只含標題會用到的字，分成兩檔：
 *   heading-serif.woff2           全站共用（首頁、各部名稱、情境探索、術語總表、彈窗標題），由 heading-chars.txt 列字
 *   heading-serif-chapters.woff2  章節標題與節標題多出來的字，只有章節頁會下載，由 heading-chars-chapters.txt 列字
 * 標題文字改了卻沒重做子集，缺的字會掉到系統字型，同一行出現兩種字；本腳本列出需要的字並檢查有沒有漏。
 *
 * 用法：node scripts/heading-font-chars.mjs --write   重寫兩份字表（之後依下列指令重做字型）
 *       node scripts/heading-font-chars.mjs --check   標題文字超出現有子集就以非零狀態結束
 * 重做字型（需要 fontTools 與 brotli）：
 *       fonttools varLib.instancer NotoSerifTC-VF.ttf wght=900 -o heading-900.ttf
 *       pyftsubset heading-900.ttf --text-file=assets/fonts/heading-chars.txt --layout-features=kern,palt --flavor=woff2 --output-file=assets/fonts/heading-serif.woff2
 *       第二檔把 heading-chars.txt 與 heading-serif.woff2 換成 heading-chars-chapters.txt 與 heading-serif-chapters.woff2
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { readI18n } from './sync-static-shell.mjs';
import { CHAPTER_CATALOG, loadChapterRecord } from '../data/chapters-data.js';
import { FAB_FLOW_NODES } from '../data/fab-flow.js';
import { SCENARIOS } from '../data/scenario-paths.js';
import { EXERCISES } from '../scenario-practice.js';
import { PHYSICS_CALCULATORS } from '../data/calculators-data.js';
import { OCAP_TREES } from '../data/ocap-data.js';
import { REAL_PHOTOS_DATA } from '../data/real-photos.js';

const listFile = name => fileURLToPath(new URL(`../assets/fonts/${name}`, import.meta.url));
const FILE = listFile('heading-chars.txt');
const CHAPTER_FILE = listFile('heading-chars-chapters.txt');
const { zh } = readI18n();
// 直接寫在頁面程式裡的標題（scenario-explorer、scenario-diagrams、signal-reading、extended-exploration、hub-visuals、glossary-page、legend-viewer、404.html），改字時這裡要一起改
const pageHeadings = [
  '今天想弄懂什麼？', '圖是入口，教材是底稿', '把這一站串起來',
  '：前後有何不同？', '三種封裝結構，一起看', '如果量測曲線變成這樣？',
  '十二個教學站點', '潔淨室等級', '參考影像', '術語總表', '・', '這本書裡沒有這個頁面'
];
const headings = [
  zh.explore_hero_h1, zh.atlas_title, zh.jargon_title, zh.search_modal_title, zh.shortcuts_modal_title,
  zh.brand_title, zh.brand_short, zh.home_h1, zh.home_parts_title, zh.home_ask_title, zh.fab_flow_title,
  ...FAB_FLOW_NODES.map(node => node.nameZh),
  ...CHAPTER_CATALOG.map(chapter => chapter.part),
  ...SCENARIOS.flatMap(scenario => [scenario.question, scenario.label, ...scenario.nodes.map(node => node.title)]),
  ...Object.values(EXERCISES).map(exercise => exercise.zh.title),
  ...pageHeadings
];
const ascii = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('');
const need = [...new Set(headings.join('').replace(/<[^>]+>/g, '') + ascii + '，。、？！：；（）「」　·–—’…')].sort().join('');

const records = await Promise.all(CHAPTER_CATALOG.map(chapter => loadChapterRecord(chapter.id)));
const chapterHeadings = records.flatMap(record => [record.fullTitle, ...record.headings.map(heading => heading.text)]).join('') + '可核對的來源觀念隨堂快測'
  + [PHYSICS_CALCULATORS, OCAP_TREES, REAL_PHOTOS_DATA].flatMap(data => Object.values(data).map(item => item.titleZh)).join('');
const needChapters = [...new Set(chapterHeadings)].filter(ch => !need.includes(ch)).sort().join('');

if (process.argv[2] === '--write') {
  writeFileSync(FILE, need);
  writeFileSync(CHAPTER_FILE, needChapters);
  console.log(`[DONE] 標題字表 ${[...need].length} 字，章節頁另加 ${[...needChapters].length} 字`);
} else if (process.argv[2] === '--check') {
  const have = new Set(readFileSync(FILE, 'utf8'));
  const haveChapters = new Set(readFileSync(CHAPTER_FILE, 'utf8'));
  const missing = [...need].filter(ch => !have.has(ch)).concat([...needChapters].filter(ch => !haveChapters.has(ch)));
  if (missing.length) { console.error(`[FAIL] 標題字型缺字：${missing.join('')}，請依本檔開頭的指令重做子集`); process.exit(1); }
  console.log(`[PASS] 標題字型子集涵蓋目前所有標題用字（共用 ${have.size} 字、章節頁 ${haveChapters.size} 字）`);
} else { console.error('用法：--write 或 --check'); process.exit(2); }
