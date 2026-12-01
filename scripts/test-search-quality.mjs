import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadSearchIndex, searchEntries, cleanSearchText, withEllipsis } from '../data/search-index.js';
import { loadChapterRecord } from '../data/chapters-data.js';
import { inlineMathToText } from '../inline-math.js';
import { previewFromSnippet } from '../route-chrome.js';

// 檢索品質（2.36.6）：搜尋資料不留 Markdown 連結路徑與標記，也不留跨章共用的附加詞表
const entries = await loadSearchIndex();
const DUMP_SEQUENCES = [
  '4F2 VCT 3D DRAM IGZO eFlash SONOS',
  'HBM4 2048-bit Post-Dennard',
  'Fuchs-Sondheimer Mayadas-Shatzkes Elmore Delay',
  'Foundry 2.0 IDM 2.0 Silicon IP ISO 14644-1',
  'M0A M0B Barrierless Ruthenium Molybdenum Air-Gap COAG',
  'SCCO2 Pattern Collapse Deal-Grove',
  'Deal-Grove Langmuir Gordon Diffusion',
  'EELS Ellipsometry Psi',
  '8-Domain Master Clauses Lot State Machine'
];
for (const e of entries) {
  for (const field of ['title', 'titleEn', 'snippet', 'snippetEn', 'keywords']) {
    const text = e[field] || '';
    assert.ok(!text.includes(']('), `${e.chId}.${field} 還有 Markdown 連結語法「](」`);
    assert.ok(!text.includes('README.md'), `${e.chId}.${field} 還有上游教材的 README.md 路徑`);
    assert.ok(!/\[![A-Z]+\]/.test(text), `${e.chId}.${field} 還有名詞卡語法 [!…]`);
    assert.ok(!/(^|\s)(#{1,6}|-{3,})(\s|$)/.test(text), `${e.chId}.${field} 還有標題 # 或分隔線 ---`);
    for (const seq of DUMP_SEQUENCES) assert.ok(!text.includes(seq), `${e.chId}.${field} 還有共用附加詞表「${seq}…」`);
    if (field !== 'title' && field !== 'titleEn') assert.equal(cleanSearchText(text), text, `${e.chId}.${field} 應已是清理後的純文字`);
  }
}

// 每一筆命中都要有本章正文撐腰：章節標題或正文真的提到查詢詞
const htmlText = html => String(html || '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&');
const contentOf = new Map();
for (const e of entries) {
  const ch = await loadChapterRecord(e.chId);
  contentOf.set(e.chId, `${e.title} ${e.titleEn} ${htmlText(ch.contentHtml)} ${htmlText(ch.contentHtmlEn)}`.toLowerCase());
}
const QUERIES = ['可靠度', '電遷移', 'HBM', 'CMP', 'SONOS', 'Fowler-Nordheim', 'Kingman', 'OBIRCH', 'High-NA EUV', 'Siconi', 'UBER'];
for (const q of QUERIES) {
  for (const isEn of [false, true]) {
    const hits = searchEntries(entries, q, isEn);
    assert.ok(hits.length > 0, `「${q}」應該至少找到一章`);
    for (const hit of hits) {
      assert.ok(contentOf.get(hit.chId).includes(q.toLowerCase()), `「${q}」命中 ${hit.chId}，但該章正文沒有提到`);
      for (const s of [hit.snippet, hit.snippetEn]) assert.ok(!s.includes('](') && !s.includes('README.md'), `「${q}」${hit.chId} 摘要漏出連結路徑`);
    }
  }
}
const hbm = searchEntries(entries, 'HBM', false).map(h => h.chId);
assert.ok(!hbm.includes('ch10') && !hbm.includes('ch11'), `搜尋 HBM 不應命中 ch10／ch11：${hbm.join(', ')}`);
assert.deepEqual(searchEntries(entries, 'SONOS', false).map(h => h.chId), ['ch13'], '搜尋 SONOS 只該命中第 13 章');
// 2.36.13：第 13 章「嵌入式非揮發記憶體」一節，中英文搜尋都要找得到
for (const q of ['eFuse', 'antifuse', 'OTP', 'eMRAM']) {
  for (const isEn of [false, true]) {
    assert.ok(searchEntries(entries, q, isEn).some(h => h.chId === 'ch13'), `搜尋 ${q}（${isEn ? '英' : '中'}）應該找到第 13 章`);
  }
}
for (const q of ['eFuse', 'antifuse', 'OTP']) {
  for (const isEn of [false, true]) {
    assert.equal(searchEntries(entries, q, isEn)[0]?.chId, 'ch13', `搜尋 ${q}（${isEn ? '英' : '中'}）第一筆應該是第 13 章`);
  }
}
// 2.37.2：短 ASCII 查詢套用詞邊界，OTP 不可誤中僅含 footprint 的 ch12
for (const isEn of [false, true]) {
  const otpHits = searchEntries(entries, 'OTP', isEn).map(h => h.chId);
  assert.ok(!otpHits.includes('ch12'), `搜尋 OTP（${isEn ? '英' : '中'}）不應誤中含 footprint 的 ch12：${otpHits.join(', ')}`);
}

// 顯示前再清一次：摘要從連結中間截斷時，也不顯示路徑
assert.equal(cleanSearchText('見[第 22 章](../../5 backend/22 final test/README.md)。'), '見第 22 章。');
assert.equal(cleanSearchText('相關章節 ：[第 9 章 清洗與污染控制](../../2 process modules/09 cleaning/READM'), '相關章節 ：第 9 章 清洗與污染控制');
assert.equal(cleanSearchText('再把溝槽外多餘的銅去掉，見[第 10 章'), '再把溝槽外多餘的銅去掉，見第 10 章');
assert.equal(cleanSearchText('污染控制](../../2 process modules/09 cleaning/README.md) ｜ 目錄'), '污染控制 ｜ 目錄');
assert.equal(cleanSearchText('## 換材料 --- Term | GAA [!NOTE] 可擴展至 > 5.5×'), '換材料 Term GAA 可擴展至 > 5.5×');
assert.equal(cleanSearchText('![晶圓圖](../../../images/16 wafer map.svg) 群聚'), '晶圓圖 群聚');

// 刪節號（2.36.14）：摘要只在截斷處有單一「…」，畫面不再補「...」，任何位置都不出現連續兩個刪節號
const DOUBLE_ELLIPSIS = /(…|\.\.\.)\s*(…|\.\.\.)/;
const appSrc = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
assert.ok(!/escapeHtml\(snippet\)\s*\}(…|\.\.\.)/.test(appSrc), 'app.js 搜尋結果不可在摘要後再補刪節號');
let checked = 0, storedPath = 0;
const queries = [...QUERIES, ...entries.flatMap(e => [e.title, e.titleEn].filter(Boolean))];
for (const q of queries) {
  for (const isEn of [false, true]) {
    for (const hit of searchEntries(entries, q, isEn)) {
      for (const s of [hit.snippet, hit.snippetEn]) {
        const shown = inlineMathToText(s);
        assert.ok(!DOUBLE_ELLIPSIS.test(shown), `「${q}」${hit.chId} 摘要出現連續刪節號：${shown.slice(-40)}`);
        checked++;
      }
      const entry = entries.find(e => e.chId === hit.chId);
      if (hit.snippet === `${cleanSearchText(isEn ? entry.snippetEn : entry.snippet)}…`) storedPath++;
    }
  }
}
assert.ok(storedPath > 0, '應至少驗到一筆只命中標題、改用預存開頭摘要並補上「…」的結果');
assert.equal(withEllipsis('abc', { leading: true, trailing: true }), '…abc…');
assert.equal(withEllipsis('abc…', { trailing: true }), 'abc…', '原文已以「…」結尾時不可再補');
assert.equal(withEllipsis('abc...', { trailing: true }), 'abc...', '原文已以「...」結尾時不可再補');
assert.equal(withEllipsis('…abc', { leading: true }), '…abc');
assert.equal(withEllipsis('abc'), 'abc', '未截斷時不補刪節號');
assert.equal(withEllipsis('見[第 9 章](../../2 process/09 cleaning/READ', { trailing: true }), '見第 9 章…', '先清掉截斷的連結再補「…」');
const previews = [];
for (const e of entries) {
  for (const isEn of [false, true]) {
    const preview = previewFromSnippet(inlineMathToText(cleanSearchText(isEn ? e.snippetEn : e.snippet)), isEn, isEn ? e.titleEn : e.title);
    assert.ok(!DOUBLE_ELLIPSIS.test(preview), `${e.chId} 部分預覽出現連續刪節號：${preview}`);
    previews.push(preview);
  }
}
assert.ok(!DOUBLE_ELLIPSIS.test(previewFromSnippet(`${'甲'.repeat(60)}，${'乙'.repeat(30)}…${'丙'.repeat(40)}`, false)), '預覽截斷處原文已有「…」時不可再補');
console.log(`[PASS] 刪節號：${checked} 則搜尋摘要與 ${previews.length} 則部分預覽皆無連續刪節號，app.js 不再額外補「...」`);

console.log(`[PASS] 檢索品質：${entries.length} 筆搜尋資料無連結路徑、Markdown 標記與共用附加詞表；${QUERIES.length} 個查詢的命中皆有正文依據`);
