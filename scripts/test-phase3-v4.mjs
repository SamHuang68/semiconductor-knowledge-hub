/**
 * test-phase3-v4.mjs
 *
 * Semiconductor Knowledge Hub v4.0 Phase 3 (Batch 3) 黑盒驗收與契約測試：
 * - R1: `sourced-charts.js` 全站 17 張公開數據圖（含 ch22 Teradyne 與 ch23 Cadence）全面出版級 SVG 化、
 *       無舊版 CSS 長條/缺口退回、保留原始數據表、年份缺口標記精確、零禁用廠商名稱
 * - R2: `data/real-photos.js` 與 `assets/photos/*.jpg` 28 筆全數去重與換血、具合法授權與 `diagramReference`、
 *       檔案實體存在且 JPEG SOF 像素寬高與宣告相符
 * - R3: 14 個目標章節 2025–2026 前沿半導體製造四大缺口雙語補完、全站 28 章中英標題數 1:1 對齊、
 *       `GLOSSARY_DATA` 252 筆與附錄 A、`app.js`、`index.html`、`engineering/app-glossary.js` 六軸雷達總和同步
 * - R4: `further-reading.js` 將 ch06、ch07、ch08、ch10 從 ch05 拆分，各自具備 2 筆互異且含 Google Books ISBN 連結之專屬書目
 *
 * 用法：node scripts/test-phase3-v4.mjs
 */

import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SOURCED_CHARTS, insertSourcedCharts } from '../sourced-charts.js';
import { REAL_PHOTOS_DATA } from '../data/real-photos.js';
import { loadAllChapters } from '../data/chapters-data.js';
import { GLOSSARY_DATA } from '../data/glossary-data.js';
import { renderFurtherReading } from '../further-reading.js';
import { renderGlossaryGalaxyObject } from '../engineering/app-glossary.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const HAN_RE = /\p{Script=Han}/u;
const FORBIDDEN_VENDORS = ['ZW1lbW9yeQ==', 'c3lub3BzeXM='].map(b => Buffer.from(b, 'base64').toString());

function jpegSize(buf) {
  if (buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let i = 2;
  while (i + 9 < buf.length) {
    if (buf[i] !== 0xff) { i++; continue; }
    const marker = buf[i + 1];
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd8) || marker === 0xff) {
      i += marker === 0xff ? 1 : 2;
      continue;
    }
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return { width: buf.readUInt16BE(i + 7), height: buf.readUInt16BE(i + 5) };
    }
    i += 2 + buf.readUInt16BE(i + 2);
  }
  return null;
}

const summaryRows = [];
function record(name, failures, detail = '') {
  const ok = failures.length === 0;
  summaryRows.push({ name, ok, failures, detail });
  console.log(`[${ok ? 'PASS' : 'FAIL'}] ${name}${detail ? ` (${detail})` : ''}${ok ? '' : ` — ${failures.length} 項問題`}`);
  for (const msg of failures) console.error(`  -> ${msg}`);
}

const chapters = await loadAllChapters();
const chById = Object.fromEntries(chapters.map(c => [c.id, c]));

// ---------------------------------------------------------------------------
// R1: sourced-charts.js 17/17 出版級 SVG 化 + ch22/ch23 擴充
// ---------------------------------------------------------------------------
{
  const failures = [];
  if (SOURCED_CHARTS.length !== 17) {
    failures.push(`SOURCED_CHARTS 應為 17 張（15 既有 + ch22 + ch23），實得 ${SOURCED_CHARTS.length}`);
  }
  const ids = new Set(SOURCED_CHARTS.map(c => c.id));
  for (const reqId of ['teradyne-rd-expense', 'cadence-rd-expense', 'semi-wafer-shipments', 'tsmc-ppe-purchases', 'wsts-worldwide-billings', 'wsts-region-billings']) {
    if (!ids.has(reqId)) failures.push(`缺少公開數據圖 ${reqId}`);
  }

  const expectedGaps = {
    'asml-rd-expense': ['2015–2018'],
    'amat-rd-expense': ['2017–2018'],
    'axcelis-rd-expense': ['2014'],
    'kla-rd-expense': ['2017–2018'],
    'entg-rd-expense': ['2023–2024'],
    'amkor-rd-expense': ['2016–2017'],
    'teradyne-rd-expense': ['2016–2017']
  };

  for (const chart of SOURCED_CHARTS) {
    const ch = chById[chart.chapterId];
    if (!ch) {
      failures.push(`${chart.id}: 找不到章節 ${chart.chapterId}`);
      continue;
    }
    for (const [lang, key] of [['zh', 'contentHtml'], ['en', 'contentHtmlEn']]) {
      const rendered = insertSourcedCharts(ch[key], chart.chapterId, lang);
      const marker = `id="chart-${chart.id}"`;
      const idx = rendered.indexOf(marker);
      if (idx < 0) {
        failures.push(`${chart.id} (${lang}): 未能插入章節 ${chart.chapterId}`);
        continue;
      }
      const open = rendered.lastIndexOf('<figure', idx);
      const close = rendered.indexOf('</figure>', idx);
      const fig = rendered.slice(open, close + '</figure>'.length);

      if (!fig.includes('<svg class="sourced-svg-chart"')) failures.push(`${chart.id} (${lang}): 缺少 <svg class="sourced-svg-chart"`);
      if (!fig.includes('role="img"') || !/aria-label="[^"]+"/.test(fig)) failures.push(`${chart.id} (${lang}): SVG 缺少 role="img" 或 aria-label`);
      if (!fig.includes('<details class="sourced-table-details"')) failures.push(`${chart.id} (${lang}): 缺少收合原始數據表 <details class="sourced-table-details">`);
      if (/<div class="sourced-plot"[^>]*aria-hidden="true"/.test(fig)) failures.push(`${chart.id} (${lang}): .sourced-plot 不可帶 aria-hidden="true"`);
      if (/\bclass="sourced-bar(?:-year|-row|-track|-fill)?\b/.test(fig) || /\bclass="sourced-gap"/.test(fig)) {
        failures.push(`${chart.id} (${lang}): 殘留舊版 CSS bar/gap fallback`);
      }
      if (/\bdata-(?:chart|eng|figure|sourced)=/.test(fig)) {
        failures.push(`${chart.id} (${lang}): 出現禁用之 data-(chart|eng|figure|sourced) 屬性`);
      }
      for (const bad of FORBIDDEN_VENDORS) {
        if (fig.toLowerCase().includes(bad)) failures.push(`${chart.id} (${lang}): 出現禁用廠商名稱`);
      }
      const actualGaps = [...fig.matchAll(/class="sourced-gap-marker" data-gap="(\d{4}(?:–\d{4})?)"/g)].map(m => m[1]);
      const expGaps = expectedGaps[chart.id] || [];
      if (JSON.stringify(actualGaps) !== JSON.stringify(expGaps)) {
        failures.push(`${chart.id} (${lang}): 缺口標記不符，預期 ${JSON.stringify(expGaps)}，實得 ${JSON.stringify(actualGaps)}`);
      }
    }
  }
  record('R1. sourced-charts.js 17/17 出版級 SVG 化與 ch22/ch23 擴充', failures, `${SOURCED_CHARTS.length} 張圖表`);
}

// ---------------------------------------------------------------------------
// R2: data/real-photos.js 實拍照片換血、去重、diagramReference 與 JPEG 實體檢查
// ---------------------------------------------------------------------------
{
  const failures = [];
  const expectedIds = [
    ...Array.from({ length: 25 }, (_, i) => `ch${String(i).padStart(2, '0')}`),
    'app-glossary', 'app-jargon', 'app-reading'
  ];
  const actualIds = Object.keys(REAL_PHOTOS_DATA);
  if (actualIds.length !== 28) failures.push(`REAL_PHOTOS_DATA 應有 28 筆，實得 ${actualIds.length}`);

  const seenUrls = new Map();
  const seenHashes = new Map();

  for (const id of expectedIds) {
    const p = REAL_PHOTOS_DATA[id];
    if (!p) { failures.push(`缺少 ${id}`); continue; }

    // diagramReference check
    const dr = p.diagramReference;
    if (!dr || !dr.noteZh?.trim() || !dr.noteEn?.trim() || !Array.isArray(dr.links) || dr.links.length === 0) {
      failures.push(`${id}: 缺少完整 diagramReference (noteZh/noteEn/links)`);
    } else {
      if (HAN_RE.test(dr.noteEn)) failures.push(`${id}: diagramReference.noteEn 含漢字`);
      for (const lk of dr.links) {
        if (!lk.label?.trim() || !/^https?:\/\//.test(lk.url || '')) {
          failures.push(`${id}: diagramReference link 格式不合法 (${JSON.stringify(lk)})`);
        }
      }
    }

    // unique reference.sourceUrl
    const srcUrl = p.reference?.sourceUrl || '';
    if (!srcUrl) {
      failures.push(`${id}: 缺少 reference.sourceUrl`);
    } else if (seenUrls.has(srcUrl)) {
      failures.push(`${id}: reference.sourceUrl 與 ${seenUrls.get(srcUrl)} 重複 (${srcUrl})`);
    } else {
      seenUrls.set(srcUrl, id);
    }

    // file exists, JPEG dimension match, unique SHA-256
    const absPath = resolve(ROOT, p.src);
    if (!existsSync(absPath)) {
      failures.push(`${id}: 照片檔案不存在 (${p.src})`);
      continue;
    }
    const buf = readFileSync(absPath);
    const dim = jpegSize(buf);
    if (!dim || dim.width !== p.width || dim.height !== p.height) {
      failures.push(`${id}: 檔案尺寸 ${dim ? `${dim.width}x${dim.height}` : '無效 JPEG'} 與宣告 ${p.width}x${p.height} 不符`);
    }
    const digest = createHash('sha256').update(buf).digest('hex');
    if (seenHashes.has(digest)) {
      failures.push(`${id}: 照片檔案雜湊與 ${seenHashes.get(digest)} 重複 (${p.src})`);
    } else {
      seenHashes.set(digest, id);
    }
  }

  // 確認 5 項主題換血與 2 組去重已套用正確資產
  const retiredUrlFragments = {
    ch13: '4-fach-NAND',
    ch21: 'Quilt_Packaging',
    ch23: 'File:Semiconductor_clean_room.jpg',
    ch14: 'MA-150_steppers',
    ch24: '80286',
    ch12: 'Intel_Celeron_D320',
    'app-reading': 'Silicon_Photonics_300mm_wafer'
  };
  for (const [id, frag] of Object.entries(retiredUrlFragments)) {
    if ((REAL_PHOTOS_DATA[id]?.reference?.sourceUrl || '').includes(frag)) {
      failures.push(`${id}: 仍使用舊版應替換或去重來源 (${frag})`);
    }
  }
  record('R2. data/real-photos.js 28 筆去重、換血、diagramReference 與 JPEG 尺寸驗證', failures, `${seenUrls.size} 筆不重複來源 / ${seenHashes.size} 筆不重複檔案`);
}

// ---------------------------------------------------------------------------
// R3: 14 章 2025–2026 前沿製造四大缺口雙語補完、標題對齊與 252 術語同步
// ---------------------------------------------------------------------------
{
  const failures = [];
  const frontierChecks = [
    { id: 'ch01', zh: ['Scope 1', 'Scope 2', 'Scope 3', '超純水', '回收'], en: ['Scope 1', 'Scope 2', 'Scope 3', 'UPW', 'reclamation'] },
    { id: 'ch04', zh: ['PFAS', 'PAG', '界面活性劑'], en: ['PFAS', 'PAG', 'surfactant'] },
    { id: 'ch06', zh: ['POU', 'NF3', 'SF6', 'PFAS'], en: ['POU', 'NF3', 'SF6', 'PFAS'] },
    { id: 'ch07', zh: ['SiC', 'GaN', '高溫離子佈植', '碳保護膜'], en: ['SiC', 'GaN', 'hot implant', 'carbon cap'] },
    { id: 'ch08', zh: ['SiC', 'CMP', '莫氏硬度'], en: ['SiC', 'CMP', 'Mohs'] },
    { id: 'ch09', zh: ['PFAS', '界面活性劑', '超純水'], en: ['PFAS', 'surfactant', 'UPW'] },
    { id: 'ch12', zh: ['Forksheet', 'CFET', '熱預算'], en: ['Forksheet', 'CFET', 'thermal budget'] },
    { id: 'ch13', zh: ['HBM4', '2048-bit', 'Base Die', '熱密度'], en: ['HBM4', '2048-bit', 'base die', 'thermal density'] },
    { id: 'ch15', zh: ['ADC', '自動缺陷分類'], en: ['ADC', 'Automatic Defect Classification'] },
    { id: 'ch16', zh: ['AI', '跨機台', '根因'], en: ['AI', 'cross-tool', 'root-cause'] },
    { id: 'ch17', zh: ['Virtual Metrology', '漂移', '重訓'], en: ['Virtual Metrology', 'drift', 'retraining'] },
    { id: 'ch20', zh: ['銀燒結', 'SiC', '961'], en: ['Silver Sintering', 'SiC', '961'] },
    { id: 'ch21', zh: ['CoWoS-L', 'LSI', '翹曲'], en: ['CoWoS-L', 'LSI', 'warpage'] },
    { id: 'ch23', zh: ['ADC', 'VM', 'RTD', '閉環'], en: ['ADC', 'VM', 'RTD', 'closed-loop'] }
  ];

  const stripTags = html => html.replace(/<[^>]+>/g, '');
  for (const chk of frontierChecks) {
    const ch = chById[chk.id];
    if (!ch) { failures.push(`缺少章節 ${chk.id}`); continue; }
    const zhPlain = stripTags(ch.contentHtml);
    const enPlain = stripTags(ch.contentHtmlEn).toLowerCase();
    for (const kw of chk.zh) {
      if (!zhPlain.includes(kw)) failures.push(`${chk.id} (zh) 缺少前沿關鍵字 "${kw}"`);
    }
    for (const kw of chk.en) {
      if (!enPlain.includes(kw.toLowerCase())) failures.push(`${chk.id} (en) 缺少前沿關鍵字 "${kw}"`);
    }
    // 檢查新增的 h3 在英文版沒有殘留漢字
    const h3EnBlocks = [...ch.contentHtmlEn.matchAll(/<h3\b[^>]*>[\s\S]*?(?=<h[23]\b|<hr\b|$)/g)].map(m => m[0]);
    for (const block of h3EnBlocks) {
      const stripped = block.replace(/<div class="callout callout-glossary"[\s\S]*?<\/div><\/div>/g, '');
      if (HAN_RE.test(stripped)) {
        failures.push(`${chk.id} (en) 新增 <h3> 段落含漢字洩漏：${stripped.match(/.*\p{Script=Han}.*/u)?.[0]?.slice(0, 60)}`);
      }
    }
  }

  // 全站 28 章中英標題數（h1 + h2 + h3）必須 1:1 對齊，且無禁用廠商
  for (const ch of chapters) {
    const zhHeadings = [...ch.contentHtml.matchAll(/<h([1-3])\b[^>]*>/g)].map(m => m[1]);
    const enHeadings = [...ch.contentHtmlEn.matchAll(/<h([1-3])\b[^>]*>/g)].map(m => m[1]);
    if (zhHeadings.join(',') !== enHeadings.join(',')) {
      failures.push(`${ch.id}: 中英文標題層級序列不一致 (zh=${zhHeadings.join(',')} vs en=${enHeadings.join(',')})`);
    }
    for (const bad of FORBIDDEN_VENDORS) {
      if (ch.contentHtml.toLowerCase().includes(bad) || ch.contentHtmlEn.toLowerCase().includes(bad)) {
        failures.push(`${ch.id}: 含禁用廠商名稱`);
      }
    }
  }

  // Glossary 252 同步檢查
  const expectedTerms = [
    { abbr: 'ADC', en: 'Automatic Defect Classification' },
    { abbr: 'CFET', en: 'Complementary FET' },
    { abbr: 'Forksheet', en: 'Forksheet FET' },
    { abbr: 'LSI', en: 'Local Silicon Interconnect' },
    { abbr: 'PFAS', en: 'Per- and Polyfluoroalkyl Substances' },
    { abbr: 'POU Abatement', en: 'Point-of-Use Abatement' },
    { abbr: '', en: 'Silver Sintering' }
  ];
  if (GLOSSARY_DATA.length !== 252) {
    failures.push(`GLOSSARY_DATA.length 應為 252，實得 ${GLOSSARY_DATA.length}`);
  }
  for (const term of expectedTerms) {
    const hit = GLOSSARY_DATA.find(g => g.en === term.en && g.abbr === term.abbr);
    if (!hit) failures.push(`GLOSSARY_DATA 缺少 Phase 3 新術語 ${term.en} (${term.abbr})`);
  }

  const appG = chById['app-glossary'];
  const zhRows = (appG.contentHtml.split('<tbody>')[1]?.split('</tbody>')[0]?.match(/<tr>/g) || []).length;
  const enRows = (appG.contentHtmlEn.split('<tbody>')[1]?.split('</tbody>')[0]?.match(/<tr>/g) || []).length;
  if (zhRows !== 252 || enRows !== 252) {
    failures.push(`app-glossary.js 術語表列數須為 252（實得 zh=${zhRows}, en=${enRows}）`);
  }
  if (!appG.contentHtml.includes('252 筆中英術語') || !appG.contentHtmlEn.includes('252 bilingual terms')) {
    failures.push('app-glossary.js 內文術語總數未同步為 252');
  }

  // engineering/app-glossary.js 雷達圖 6 軸總和須等於 252
  const engHost = { innerHTML: '', querySelectorAll: () => [], querySelector: () => null };
  renderGlossaryGalaxyObject(engHost, 'zh');
  const axisCounts = [...engHost.innerHTML.matchAll(/\((\d+)\s*詞\)/g)].map(m => Number(m[1]));
  // 4.9.0 起桌機寬版與手機直排各畫一份：六個軸一組，每一組各自加總都要是 252，兩份的數字也要相同
  const radarSum = axisCounts.slice(0, 6).reduce((a, b) => a + b, 0);
  const sameInBoth = axisCounts.every((n, i) => n === axisCounts[i % 6]);
  if (!axisCounts.length || axisCounts.length % 6 || axisCounts.length > 12 || radarSum !== 252 || !sameInBoth) {
    failures.push(`engineering/app-glossary.js 雷達圖 6 軸加總應為 252，實得 ${JSON.stringify(axisCounts)} = ${radarSum}`);
  }
  if (!engHost.innerHTML.includes('252 條') || !engHost.innerHTML.includes('252 筆術語')) {
    failures.push('engineering/app-glossary.js 儀表卡片未同步顯示 252');
  }

  record('R3. 14 章前沿內容雙語補完、標題對齊與 252 術語全站同步', failures, `14 章補完 / 252 術語 / 雷達總和 ${radarSum}`);
}

// ---------------------------------------------------------------------------
// R4: further-reading.js ch06/ch07/ch08/ch10 專屬書目拆分
// ---------------------------------------------------------------------------
{
  const failures = [];
  const extractIsbns = html => [...html.matchAll(/https:\/\/books\.google\.com\/books\?vid=ISBN(\d+)/g)].map(m => m[1]);
  const ch05Isbns = new Set(extractIsbns(renderFurtherReading('ch05', 'zh')));
  const allSplitIsbns = new Set();

  for (const chId of ['ch06', 'ch07', 'ch08', 'ch10']) {
    const zhHtml = renderFurtherReading(chId, 'zh');
    const enHtml = renderFurtherReading(chId, 'en');
    const isbnsZh = extractIsbns(zhHtml);
    const isbnsEn = extractIsbns(enHtml);
    if (isbnsZh.length !== 2 || isbnsEn.length !== 2) {
      failures.push(`${chId}: 專屬參考書目應為 2 筆 Google Books ISBN，實得 zh=${isbnsZh.length}, en=${isbnsEn.length}`);
    }
    if (JSON.stringify(isbnsZh) !== JSON.stringify(isbnsEn)) {
      failures.push(`${chId}: 中英文書目 ISBN 不一致`);
    }
    for (const isbn of isbnsZh) {
      if (ch05Isbns.has(isbn)) failures.push(`${chId}: 仍與 ch05 共用 ISBN ${isbn}`);
      if (allSplitIsbns.has(isbn)) failures.push(`${chId}: ISBN ${isbn} 與其他拆分模組重複`);
      allSplitIsbns.add(isbn);
    }
    if (HAN_RE.test(enHtml)) failures.push(`${chId} (en): further-reading 輸出含漢字`);
  }
  record('R4. further-reading.js ch06/ch07/ch08/ch10 專屬書目拆分', failures, `${allSplitIsbns.size} 筆互異專屬 ISBN`);
}

const totalFail = summaryRows.filter(r => !r.ok).length;
console.log(`\n=== Phase 3 驗收總結：${summaryRows.length - totalFail}/${summaryRows.length} 通過 ===`);
if (totalFail > 0) process.exit(1);
