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
    correct: '18.18 MΩ·cm（25.00°C，電導率 0.05501 µS/cm；Light & Licht et al., Electrochem. Solid-State Lett. 8(1) E16 (2005)），常寫作 18.2 MΩ·cm'
  },
  {
    // fab-facilities-data.js 水阻率監控列不帶單位，額定值與上限都不能超過物理極限 18.2
    pattern: /id: 'resistivity'[^}]*?(?:normalVal|maxLimit): 18\.(?:2[1-9]|[3-9])/g,
    reason: '水阻率監控額定值或上限超過 25°C 物理極限',
    correct: 'normalVal 18.18、maxLimit 18.2'
  },
  {
    // 3.9.1：製程全景圖第 10 站混進簡體字；原本只有章節圖的字有查（test-section-diagrams.mjs）。只列臺灣正體不會用到的字
    pattern: /[与悬万个么从体众听声应当点党对尔录时显术条来极构标样检楼气洁测涨渐满灯炉烧热独献现环监盖矿码竞简类级纯线组细终经结给统继续维缘网联脉节虽视观计认让议记许论设证译试该详语误说请读调质费转软载较输边达过运还这进远连适选释钨铁铜错镜长门闭问间阳阶际险隐难页项顺须预题额风驱验齐图层压电为们发会动产业实关]/g, // zh-tw-guard:allow
    reason: '簡體字，本站中文一律臺灣正體',
    correct: '對應的正體字'
  },
  // 3.6.0：內容更正清單（2026-12-24 核可）裡改掉的舊寫法
  {
    // 只看這張照片的說明；「數百億顆電晶體」在其他章是正確的數量級
    pattern: /"scale(?:Zh|En)": "[^"\n]*(?:億電晶體|billions? transistors|billions of transistors)/gi,
    reason: '照片來源沒有寫電晶體數量，不能當成照片裡看得到的事實（A8）',
    correct: '依 data/real-photos.js 現行文字'
  },
  {
    pattern: /行錘/g,
    reason: 'Row Hammer 誤譯；列（row）不是行（E3）',
    correct: '列錘（Row Hammer）'
  },
  {
    pattern: /A14 \/ Intel 14A/g,
    reason: '台積電表示 A14 不採用 High-NA，不能和 Intel 14A 並列（C1）',
    correct: 'Intel 14A 等 1.4nm 級'
  },
  {
    pattern: /20A \/ 18A/g,
    reason: 'Intel 20A 已於 2024 年取消量產（C2）',
    correct: 'Intel 18A；20A 於 2024 年取消量產'
  },
  {
    pattern: /(?:Hybrid Bonding|混合鍵合) HBM4\+/g,
    reason: 'HBM4 仍以微凸塊為主，混合鍵合是後續世代的規劃（C4、C5）',
    correct: '混合鍵合，後續世代 HBM'
  },
  {
    // 題庫：D4 是真因、D5 是永久對策；PFC 不用「半衰期」；活化率與 IR Drop 沒有百分之百
    pattern: /D5（根本原因|D5 (?:\(Root Cause|experimentally|identifies)|大氣半衰期|100% (?:電性活化|dopant electrical activation)|徹底消除正面的電源/g,
    reason: '隨堂快測的錯誤或沒有來源的說法（E1、E7–E9）',
    correct: 'data/quiz-data.js 現行文字'
  },
  {
    // 3.6.1：13.5nm 光在一大氣壓空氣中的穿透深度；連續 9 點同側是 Nelson 規則 2，兩側合計 2×0.5^9 ≈ 0.4%
    pattern: /穿透深度僅有微米級|gases within micrometers|WECO (?:規則|Rule) 2|(?:機率低於|one side is <)\s?0\.2%|客戶提供 IC 設計光罩|沸點高達數百度|如熱載子衰退、氧化層擊穿|access of victim wordlines/g,
    reason: '隨堂快測的錯誤數值、規則編號或說法',
    correct: '約 0.1 毫米；Nelson 規則 2（WECO 規則 4 是連續 8 點）、約 0.4%；客戶提供設計資料；CuCl 沸點約 1,490°C；NBTI 受熱活化；反覆存取的是相鄰列'
  },
  // 4.2.2：第二批內容更正裡改掉的舊寫法
  { pattern: /AMD 14 nm HBM|HBM stack from an AMD Radeon RX Vega 64 \(14 nm\)/g, reason: '14 nm 是繪圖晶片 Vega10 的製程，來源沒有寫 HBM 晶粒的製程', correct: 'Radeon RX Vega 64 所用 HBM 堆疊的晶粒，製程與製造商未說明' },
  { pattern: /JEDEC 85 (?:µm|μm)|85 µm (?:Limit|上限)/g, reason: 'JEDEC 沒有 85 µm 這條翹曲上限', correct: 'JEITA ED-7306 依焊球間距訂上限（1.0 mm 為 220 µm、0.4 mm 為 100 µm）' },
  { pattern: /不含長鏈全氟碳的<strong>無 PFAS|short-chain degradable anions/g, reason: '短鏈全氟碳依 OECD 2021 定義仍是 PFAS', correct: '陰離子不含全氟甲基與全氟亞甲基碳' },
  { pattern: /歐美法規管制而加速無氟替代|EU\/US phase-out pressure/g, reason: '歐盟全面限制案尚未生效，美國聯邦目前是申報義務', correct: '附日期的法規現況（見第 4 章）' },
  { pattern: /TSV 矽柱|vertical silicon vias, and embedded/g, reason: 'CoWoS-L 的垂直導通是穿過模塑料的銅導通孔', correct: 'TIV（Through Interposer Via）' },
  { pattern: /(?:Smile|笑臉)[^\n]{0,6}(?:凸|\(Convex\))|(?:Cry|哭臉)[^\n]{0,6}(?:凹|\(Concave\))/g, reason: '笑臉是中央下凹（concave），哭臉是中央拱起（convex）', correct: 'Smile／Concave、Cry／Convex' },
  // 4.9.5：圖面數值疑點清單裡改掉的舊寫法
  { pattern: /\\pm 4\\+sigma|含氫氟碳氣體（如 HF|可 100% 挽救晶圓|與氟化物反應生成硫酸銨|Nelson Rule 8 \((?!8 points in a row)|with zero silicon loss|H-containing fluorocarbon/g, reason: '界限、氣體分類、重工效果、微霧成因或 Nelson 規則 8 的錯誤說法', correct: 'PAT 為 ±6σ（AEC-Q001）；含氟氣體；通常可挽救；二氧化硫或硫酸根與氨；規則 8 是連續 8 點都在 ±1σ 外' },
  // 4.9.6：焦深是以最佳焦面為中心、上下各一段，全站公式都要寫 ±
  { pattern: /DoF\}?\s*=\s*k(?:[_₂2]|<sub>)/gi, reason: '焦深公式漏掉 ±', correct: 'DOF = ±k₂·λ/NA²' }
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
