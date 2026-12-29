import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadSearchIndex, searchEntries, findTerms, queryTerms, termPattern, textMatcher, cleanSearchText, withEllipsis } from '../data/search-index.js';
import { CHAPTER_CATALOG, loadChapterRecord } from '../data/chapters-data.js';
import { GLOSSARY_DATA } from '../data/glossary-data.js';
import { chapterIdsFromField } from '../glossary-links.js';
import { inlineMathToText } from '../inline-math.js';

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
  // 3.8.0：檢索直接讀正文，中英文各依小標切段；段數要相同，英文介面才對得到同一段
  assert.equal(e.zh.length, e.en.length, `${e.chId} 中英文的段落數不同`);
  const texts = ['zh', 'en'].flatMap(lang => e[lang].flatMap((s, i) => [[`${lang}[${i}].heading`, s.heading], [`${lang}[${i}].text`, s.text]]));
  for (const [field, text] of [['title', e.title], ['titleEn', e.titleEn], ...texts]) {
    assert.ok(!text.includes(']('), `${e.chId}.${field} 還有 Markdown 連結語法「](」`);
    assert.ok(!text.includes('README.md'), `${e.chId}.${field} 還有上游教材的 README.md 路徑`);
    assert.ok(!/\$|\\[a-z]/i.test(text), `${e.chId}.${field} 還有沒轉換的公式語法：${text.match(/.{0,20}(?:\$|\\[a-z]).{0,20}/i)?.[0]}`);
    assert.ok(!/\[![A-Z]+\]/.test(text), `${e.chId}.${field} 還有名詞卡語法 [!…]`);
    assert.ok(!/(^|\s)(#{1,6}|-{3,})(\s|$)/.test(text), `${e.chId}.${field} 還有標題 # 或分隔線 ---`);
    for (const seq of DUMP_SEQUENCES) assert.ok(!text.includes(seq), `${e.chId}.${field} 還有共用附加詞表「${seq}…」`);
    if (!field.startsWith('title')) assert.equal(cleanSearchText(text), text, `${e.chId}.${field} 應已是清理後的純文字`);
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
      assert.ok(!hit.snippet.includes('](') && !hit.snippet.includes('README.md'), `「${q}」${hit.chId} 摘要漏出連結路徑`);
    }
  }
}
const hbm = searchEntries(entries, 'HBM', false).map(h => h.chId);
// 3.8.0：第 11 章正文有一句「…或 HBM 垂直鍵合」，舊的檢索副本漏收，才會寫成不該命中；第 10 章正文沒有，照舊不可命中
assert.ok(!hbm.includes('ch10'), `搜尋 HBM 不應命中 ch10：${hbm.join(', ')}`);
assert.ok(['ch13', 'ch21'].includes(hbm[0]) && hbm.indexOf('ch11') > 5, `搜尋 HBM 應以第 13、21 章為先，只提到一次的 ch11 排在後面：${hbm.join(', ')}`);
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

// 4.3.0：查名詞要先到說明它的那一段，不是標題剛好有這個詞的延伸小節
for (const [q, isEn, chId, sectionId] of [
  ['光阻', false, 'ch04', '微影的三個主角'], ['Photoresist', true, 'ch04', 'the-three-key-players'],
  ['超純水', false, 'ch01', '工廠的血液廠務系統'], ['浸潤式微影', false, 'ch04', '怎麼印得更小'],
  ['翹曲', false, 'ch21', '多材料異質整合的翹曲warpage風險與抑制'], ['銀燒結', false, 'ch20', '寬能隙功率封裝的銀燒結silver-sintering互連']
]) {
  const [first] = searchEntries(entries, q, isEn);
  assert.equal(`${first.chId}/${first.sectionId}`, `${chId}/${sectionId}`, `搜尋「${q}」應先到說明它的段落`);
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
let checked = 0, fromStart = 0;
const queries = [...QUERIES, ...entries.flatMap(e => [e.title, e.titleEn])];
for (const q of queries) {
  for (const isEn of [false, true]) {
    for (const hit of searchEntries(entries, q, isEn)) {
      const shown = inlineMathToText(hit.snippet);
      assert.ok(!DOUBLE_ELLIPSIS.test(shown), `「${q}」${hit.chId} 摘要出現連續刪節號：${shown.slice(-40)}`);
      checked++;
      if (!new RegExp(hit.mark, 'i').test(hit.snippet)) fromStart++;
    }
  }
}
assert.ok(fromStart > 0, '應至少驗到一筆只命中標題、改用該段開頭當摘要的結果');
assert.equal(withEllipsis('abc', { leading: true, trailing: true }), '…abc…');
assert.equal(withEllipsis('abc…', { trailing: true }), 'abc…', '原文已以「…」結尾時不可再補');
assert.equal(withEllipsis('abc...', { trailing: true }), 'abc...', '原文已以「...」結尾時不可再補');
assert.equal(withEllipsis('…abc', { leading: true }), '…abc');
assert.equal(withEllipsis('abc'), 'abc', '未截斷時不補刪節號');
assert.equal(withEllipsis('見[第 9 章](../../2 process/09 cleaning/READ', { trailing: true }), '見第 9 章…', '先清掉截斷的連結再補「…」');
// 部分頁的章節簡介存在目錄裡（3.8.0，部分頁不必下載整章）：必須是該章正文的原句，截斷時只有單一「…」
let leads = 0;
for (const { id, lead, leadEn } of CHAPTER_CATALOG) {
  const e = entries.find(item => item.chId === id);
  for (const [text, sections] of [[lead, e.zh], [leadEn, e.en]]) {
    const plain = s => inlineMathToText(s).replace(/\s+/g, '');
    assert.ok(text?.length > 8 && text.length <= 111, `${id} 的章節簡介長度不對：${text}`);
    assert.ok(!DOUBLE_ELLIPSIS.test(text), `${id} 部分預覽出現連續刪節號：${text}`);
    assert.ok(plain(sections.map(s => `${s.heading} ${s.text}`).join(' ')).includes(plain(text.replace(/…$/, ''))), `${id} 的章節簡介和正文不同，請一起改：${text}`);
    leads++;
  }
  // 3.10.0：第 7、23、24 章的英文簡介曾斷在句子中間（adding impurities to）。沒有「…」時，正文到這裡要正好是一句或一段的結尾
  const record = await loadChapterRecord(id);
  for (const [text, html] of [[lead, record.contentHtml], [leadEn, record.contentHtmlEn]]) {
    const body = html.replace(/<\/?(?:strong|em|a|span|code)\b[^>]*>/g, '').replace(/<[^>]+>/g, '¶').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ');
    const at = body.indexOf(text);
    assert.ok(text.endsWith('…') || (at >= 0 && (/[.。」"]$/.test(text) || /^[¶.。]/.test(body.slice(at + text.length)))), `${id} 的章節簡介斷在句子中間：${text}`);
  }
}
console.log(`[PASS] 刪節號：${checked} 則搜尋摘要與 ${leads} 則部分預覽皆無連續刪節號，app.js 不再額外補「...」`);

console.log(`[PASS] 檢索品質：${entries.length} 筆搜尋資料無連結路徑、Markdown 標記與共用附加詞表；${QUERIES.length} 個查詢的命中皆有正文依據`);

// 3.8.0：正文裡的小標、縮寫與術語表的每個詞，都要搜尋得到
const ids = (q, isEn) => searchEntries(entries, q, isEn).filter(h => !h.partial).map(h => h.chId);
let headings = 0;
const abbreviations = new Set();
for (const e of entries) {
  for (const [isEn, sections] of [[false, e.zh], [true, e.en]]) {
    for (const s of sections) {
      if (s.heading) { assert.ok(ids(s.heading, isEn).includes(e.chId), `用小標「${s.heading}」找不到 ${e.chId}`); headings++; }
      for (const word of s.text.match(/(?<![A-Za-z0-9])[A-Z][A-Z0-9]+(?![A-Za-z0-9])/g) || []) abbreviations.add(word);
    }
  }
}
for (const word of abbreviations) for (const isEn of [false, true]) assert.ok(ids(word, isEn).length, `正文有「${word}」，搜尋（${isEn ? '英' : '中'}）卻找不到`);
for (const item of GLOSSARY_DATA) {
  for (const [name, isEn] of [[item.zh, false], [item.en, true], [item.abbr, false], [item.abbr, true]]) {
    if (!name || name === '—') continue;
    assert.ok(ids(name, isEn).length, `術語「${name}」搜尋（${isEn ? '英' : '中'}）找不到任何一章`);
    assert.ok(findTerms(name).includes(item), `查「${name}」應該列出這個術語的定義`);
    assert.ok(textMatcher(name)([item.zh, item.en, item.abbr]), `行話字典查「${name}」找不到這個術語`);
  }
}
console.log(`[PASS] 找得到：${headings} 個小標、${abbreviations.size} 個英文縮寫、${GLOSSARY_DATA.length} 筆術語的中英名稱與縮寫`);

// 寫法不同也要是同一個結果
for (const [isEn, ...forms] of [[true, 'cleanroom', 'clean-room'], [false, '離子佈植', '離子布植', '離子植入', '離子注入'], [false, 'EUV 光源', 'EUV光源', 'euv 光源'], [false, '微影', '光刻'], [false, 'SiO2', 'SiO₂', 'sio2'], [true, 'CO2', 'CO₂'], [false, '清洗 銅', '清洗　銅', '清洗、銅']]) {
  const [first, ...rest] = forms.map(q => searchEntries(entries, q, isEn).map(h => h.chId).join());
  assert.ok(first, `「${forms[0]}」應該找得到`);
  rest.forEach((got, i) => assert.equal(got, first, `「${forms[i + 1]}」和「${forms[0]}」的結果應該相同`));
}
// 分開寫的英文是兩個詞，可以多找到兩詞分開出現的章，但連寫找得到的一章都不能少，第一筆也要相同
for (const [joined, apart] of [['cleanroom', 'clean room'], ['photoresist', 'photo resist'], ['gate-all-around', 'gate all around'], ['burn-in', 'burn in']]) {
  const want = ids(joined, true);
  const got = ids(apart, true);
  assert.equal(got[0], want[0], `「${apart}」的第一筆應該和「${joined}」相同`);
  for (const id of want) assert.ok(got.includes(id), `「${joined}」找得到 ${id}，「${apart}」卻找不到`);
}
assert.ok(ids('HfO2', false).length && ids('H2O', true).length, '正文寫成下標的化學式，用一般數字也要查得到');
// 「由 < 0.5 Ω 飆升至 > 5 Ω」的小於不是 HTML 標籤，後面的字不可被吃掉（舊檢索副本漏了這些字）
assert.match(entries.find(e => e.chId === 'ch19').zh.map(s => s.text).join(' '), /接觸電阻 R_c 由 < 0\.5 Ω 飆升至 > 5 Ω/);
assert.deepEqual(queryTerms('無塵室等級').terms, ['無塵室', '等級']);
assert.ok(!new RegExp(termPattern('TEM'), 'i').test('System temperature') && new RegExp(termPattern('TEM'), 'i').test('(TEMs)'), '四字以內的縮寫只認整個字與複數');
assert.equal(ids('lith', true)[0], 'ch04', '還沒打完的字也要找得到');
const some = searchEntries(entries, 'quantum banana', true);
assert.ok(some.length && some.every(h => h.partial), '沒有一章同時包含時，列出部分符合並註明');
assert.deepEqual([searchEntries(entries, 'zzqq', false), searchEntries(entries, '？！', false), searchEntries(entries, '-', false), findTerms('-')], [[], [], [], []]);
const inDictionary = q => GLOSSARY_DATA.filter(g => textMatcher(q)([g.zh, g.en, g.abbr, g.descZh, g.descEn])).map(g => g.en);
assert.ok(inDictionary('clean room').includes('Cleanroom') && inDictionary('微影 顯影').length && !inDictionary('zzqq').length);
assert.ok(!inDictionary('TEM').some(name => /system/i.test(name)), '行話字典查 TEM 不可列出 System');
assert.ok(!new RegExp(termPattern('burn-in'), 'i').test('burning') && new RegExp(termPattern('burn-in'), 'i').test('a burn in test'), '連字號詞的短尾只認整個字');
assert.deepEqual(queryTerms('in-situ clean of the wafer').terms, ['in-situ', 'clean', 'wafer'], '連字號裡的 in 不是可略過的字');

// 每一筆的落點都是該章真的有的小標；標示用的比對式不可帶擷取群組（畫面靠奇偶位置標示）；
// 英文介面查中文詞也只顯示英文段落；中文介面查到只在英文正文出現的詞時，照舊顯示那一段英文
for (const q of ['清洗 銅', 'HBM', '電遷移', 'copper diffusion', 'gate-all-around', '帶電粒子']) {
  for (const isEn of [false, true]) {
    for (const hit of searchEntries(entries, q, isEn)) {
      const e = entries.find(item => item.chId === hit.chId);
      const at = hit.sectionId ? (isEn ? e.en : e.zh).findIndex(s => s.id === hit.sectionId) : 0;
      const section = (isEn ? e.en : e.zh)[at];
      assert.equal(hit.heading, hit.sectionId ? section?.heading : '');
      assert.deepEqual([hit.title, hit.part], isEn ? [e.titleEn, e.partEn] : [e.title, e.part]);
      const shown = hit.snippet.replace(/^…|…$/g, '');
      assert.ok(section.text.includes(shown) || (!isEn && e.en[at].text.includes(shown)), `「${q}」${hit.chId} 的摘要不是這一段${isEn ? '英文' : ''}正文`);
      assert.equal(new RegExp(`${hit.mark}|`).exec('').length, 1, `「${q}」的標示比對式有擷取群組`);
    }
  }
}

// 固定題目：預期的章在改版以前就寫好，不因結果調整。第一筆對的題數不可低於 3.8.0
const QUESTIONS = [
  ['一般提問（2026-12-23 健檢）', null, 23, '微影=4；良率怎麼算=16；EUV=4；EUV 光源=4；光刻=4；離子布植=7；先進封裝 CoWoS=21；Q-time=9；黃光=4；WAT=19；KGD=19,21；晶圓怎麼做=3；CMP 是什麼=8；lithography=4；lithograpy=4；gate all around=12；clean room=1；EUV light source=4；Cpk=17；burn in=22；CMP dishing=8；what is yield=16；wafer probe=19；photo resist=4'],
  ['中文', false, 24, '蝕刻速率=6；離子植入能量=7；銅電鍍=10；電遷移=22,10；浴缸曲線=22；無塵室等級=1；晶圓缺口=3；打線接合=20；覆晶封裝=20,21；3D NAND 堆疊=13；光阻塗佈=4；原子層沉積=5；管制圖=17；機台當機怎麼辦=18,23；FinFET GAA 差異=12；奈米節點是什麼意思=14；探針卡=19；微塵 污染=9；row hammer=24；缺陷密度=16；研磨液=8；閘極氧化層=2,5,11；臨界電壓=2；MES 派工=23；工程變更通知=18；靜電放電=22；TSV 矽穿孔=21'],
  ['英文', true, 22, 'plasma etch=6；ion implant dose=7；electromigration=22,10；bathtub curve=22；wire bonding=20；control chart=17；probe card=19；wafer map=16,19；high k metal gate=12,11；copper interconnect=10；hybrid bonding=21；how is a wafer made=3；immersion lithography=4；ESD=22；SPC=17；overlay=4,15；scanning electron microscope=15；engineering change=18；yield loss=16；voltage droop=24；HBM stack=13,21；post CMP clean=8,9']
];
const chapterOf = s => (/^\d/.test(s) ? `ch${s.padStart(2, '0')}` : s);
for (const [name, lang, atLeast, list] of QUESTIONS) {
  const wrong = list.split('；').map(line => line.split('=')).filter(([q, want]) => {
    const isEn = lang ?? !/\p{Script=Han}/u.test(q);
    return !want.split(',').map(chapterOf).includes(searchEntries(entries, q, isEn)[0]?.chId);
  }).map(([q]) => q);
  const total = list.split('；').length;
  assert.ok(total - wrong.length >= atLeast, `${name}題第一筆對 ${total - wrong.length}/${total}，低於 ${atLeast}：${wrong.join('、')}`);
  console.log(`[PASS] ${name}題：第一筆對 ${total - wrong.length}/${total}${wrong.length ? `（沒對：${wrong.join('、')}）` : ''}`);
}
const lists = [['zh', false, 210], ['abbr', false, 85], ['en', true, 237], ['abbr', true, 83]];
for (const [key, isEn, atLeast] of lists) {
  const items = GLOSSARY_DATA.filter(item => item[key] && item[key] !== '—' && chapterIdsFromField(item.chapter).length);
  const ok = items.filter(item => chapterIdsFromField(item.chapter).includes(searchEntries(entries, item[key], isEn)[0]?.chId)).length;
  assert.ok(ok >= atLeast, `術語 ${key}（${isEn ? '英' : '中'}）第一筆落在主要章節 ${ok}/${items.length}，低於 ${atLeast}`);
  console.log(`[PASS] 術語 ${key}（${isEn ? '英' : '中'}）：第一筆是術語表寫的主要章節 ${ok}/${items.length}`);
}
