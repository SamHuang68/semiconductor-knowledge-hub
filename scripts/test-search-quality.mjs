import assert from 'node:assert/strict';
import { loadSearchIndex, searchEntries, cleanSearchText } from '../data/search-index.js';
import { loadChapterRecord } from '../data/chapters-data.js';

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
for (const q of ['eFuse', 'antifuse']) {
  for (const isEn of [false, true]) {
    assert.equal(searchEntries(entries, q, isEn)[0]?.chId, 'ch13', `搜尋 ${q}（${isEn ? '英' : '中'}）第一筆應該是第 13 章`);
  }
}

// 顯示前再清一次：摘要從連結中間截斷時，也不顯示路徑
assert.equal(cleanSearchText('見[第 22 章](../../5 backend/22 final test/README.md)。'), '見第 22 章。');
assert.equal(cleanSearchText('相關章節 ：[第 9 章 清洗與污染控制](../../2 process modules/09 cleaning/READM'), '相關章節 ：第 9 章 清洗與污染控制');
assert.equal(cleanSearchText('再把溝槽外多餘的銅去掉，見[第 10 章'), '再把溝槽外多餘的銅去掉，見第 10 章');
assert.equal(cleanSearchText('污染控制](../../2 process modules/09 cleaning/README.md) ｜ 目錄'), '污染控制 ｜ 目錄');
assert.equal(cleanSearchText('## 換材料 --- Term | GAA [!NOTE] 可擴展至 > 5.5×'), '換材料 Term GAA 可擴展至 > 5.5×');
assert.equal(cleanSearchText('![晶圓圖](../../../images/16 wafer map.svg) 群聚'), '晶圓圖 群聚');

console.log(`[PASS] 檢索品質：${entries.length} 筆搜尋資料無連結路徑、Markdown 標記與共用附加詞表；${QUERIES.length} 個查詢的命中皆有正文依據`);
