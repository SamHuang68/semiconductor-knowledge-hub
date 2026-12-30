import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { SECTION_DIAGRAMS } from '../data/section-diagrams.js';
import { headingPattern, insertSectionDiagrams, renderSectionDiagram } from '../section-diagrams.js';
import { ICON_NAMES } from '../icons.js';
import { PICTORIALS, PICTORIAL_COUNT } from '../pictorials.js';

const chapters = {};
for (const file of readdirSync(new URL('../data/chapters/', import.meta.url)).filter(f => f.endsWith('.js'))) {
  const { chapter } = await import(new URL(`../data/chapters/${file}`, import.meta.url));
  chapters[chapter.id] = chapter;
}

const LIMITS = { zh: { label: 12, note: 16, leaf: 16, item: 18, key: 6, layer: 14, layerNote: 18, caption: 30, pic: 30 }, en: { label: 34, note: 44, leaf: 46, item: 48, key: 16, layer: 30, layerNote: 40, caption: 80, pic: 72 } };
const COUNTS = { flow: ['steps', 3, 8], cycle: ['steps', 3, 6], stack: ['layers', 3, 7], compare: ['columns', 2, 3], branch: ['branches', 2, 5], pictorial: ['labels', 2, 40] };
// 常見簡體字：出現即視為誤用（本站中文一律臺灣繁體）
const SIMPLIFIED = /[这为们发会来时说对过进还从动点现质应产线业设计实关结图层压电热测体级]/; // zh-tw-guard:allow
// h2 文字解碼後再比對；規格中的標題存一般文字
const decode = text => text.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const headings = html => [...html.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/g)].map(m => decode(m[1].replace(/<[^>]+>/g, '').replace(/#$/, '').trim()));
// 規格中該語言的所有文字欄位（zh／en 與 *Zh／*En），標題錨點、圖型與手機切法除外
const ANCHOR_KEYS = new Set(['chapterId', 'headingZh', 'headingEn', 'type', 'sourceZh', 'sourceEn', 'phone', 'phoneEn']);
const specTexts = (node, lang, out = []) => {
  for (const [key, value] of Object.entries(node)) {
    if (ANCHOR_KEYS.has(key)) continue;
    if (value && typeof value === 'object') specTexts(value, lang, out);
    else if (typeof value === 'string' && (lang === 'zh' ? key === 'zh' || key.endsWith('Zh') : key === 'en' || key.endsWith('En'))) out.push(value);
  }
  return out;
};
// 圖中實際顯示的文字：去標籤、解碼、去空白（換行後各行相接）
const shownText = html => decode(html.replace(/<[^>]+>/g, '')).replace(/\s+/g, '');
const sectionText = (html, heading) => {
  const part = html.split(/(?=<h2\b)/).find(p => headings(p)[0]?.includes(heading)) || '';
  return part.replace(/<[^>]+>/g, ' ');
};

assert.equal(Object.keys(PICTORIALS).length, PICTORIAL_COUNT, '各章的繪製函式名稱不得重複');

const seen = new Set();
const scenes = new Map();
let pictorials = 0, fromFigure = 0;
for (const spec of SECTION_DIAGRAMS) {
  const id = `${spec.chapterId}「${spec.headingZh}」`;
  const chapter = chapters[spec.chapterId];
  assert.ok(chapter, `${id} 找不到章節`);
  assert.ok(!seen.has(`${spec.chapterId}#${spec.headingZh}`), `${id} 同一段只能有一張圖`);
  seen.add(`${spec.chapterId}#${spec.headingZh}`);

  // 標題錨點：中英文各對應唯一一個 h2
  for (const [html, heading, lang] of [[chapter.contentHtml, spec.headingZh, '中文'], [chapter.contentHtmlEn, spec.headingEn, '英文']]) {
    assert.equal(headings(html).filter(h => h.includes(heading)).length, 1, `${id} 的${lang}標題須對應唯一一個 h2`);
  }

  const [field, min, max] = COUNTS[spec.type] || [];
  assert.ok(field, `${id} 圖型 ${spec.type} 不存在`);
  assert.ok(spec[field].length >= min && spec[field].length <= max, `${id} ${field} 數量須介於 ${min}–${max}`);

  // 圖內文字：不帶數字、不超長、不用簡體字
  const zhNodes = [], enNodes = [];
  const add = (zh, en, kind) => { if (zh !== undefined) zhNodes.push([zh, kind]); if (en !== undefined) enNodes.push([en, kind]); };
  for (const n of spec.steps || []) { add(n.zh, n.en, 'label'); add(n.noteZh, n.noteEn, 'note'); }
  for (const n of spec.layers || []) { add(n.zh, n.en, 'layer'); add(n.noteZh, n.noteEn, 'layerNote'); }
  for (const c of spec.columns || []) { add(c.titleZh, c.titleEn, 'label'); for (const n of c.items) { add(n.keyZh, n.keyEn, 'key'); add(n.zh, n.en, 'item'); add(n.noteZh, n.noteEn, 'note'); } }
  if (spec.root) { add(spec.root.zh, spec.root.en, 'label'); add(spec.root.noteZh, spec.root.noteEn, 'note'); }
  for (const b of spec.branches || []) { add(b.zh, b.en, 'label'); add(b.leafZh, b.leafEn, 'leaf'); }
  add(spec.centerZh, spec.centerEn, 'note');
  add(spec.topZh, spec.topEn, 'note');
  for (const l of spec.labels || []) add(l.zh, l.en, 'pic');
  // 只有 sourcedNumbers 的實物示意可以放數字，且每個數字都要出現在該段正文（Sam 2026-11-03 核可）
  const digitsOk = (text, lang) => {
    if (!/\d/.test(text)) return true;
    if (!spec.sourcedNumbers) return false;
    const body = decode(sectionText(lang === 'zh' ? chapter.contentHtml : chapter.contentHtmlEn, lang === 'zh' ? spec.headingZh : spec.headingEn));
    return (text.match(/\d[\d.,]*/g) || []).every(token => body.includes(token));
  };
  for (const [text, kind] of zhNodes) {
    assert.ok(text && text.trim(), `${id} 有空白中文標籤`);
    assert.ok(digitsOk(text, 'zh'), `${id} 圖內文字不得帶數字（或數字不在該段正文）：${text}`);
    assert.doesNotMatch(text, SIMPLIFIED, `${id} 圖內文字含簡體字：${text}`);
    assert.ok([...text.replaceAll('\u200b', '')].length <= LIMITS.zh[kind], `${id} 中文${kind}過長：${text}`);
  }
  for (const [text, kind] of enNodes) {
    assert.ok(text && text.trim(), `${id} 有空白英文標籤`);
    assert.ok(digitsOk(text, 'en'), `${id} 圖內文字不得帶數字（或數字不在該段正文）：${text}`);
    assert.ok(text.length <= LIMITS.en[kind], `${id} 英文${kind}過長：${text}`);
  }
  assert.equal(zhNodes.length, enNodes.length, `${id} 中英文標籤數須一致`);

  // 實物示意的標籤：逐字出自該段正文（含說明框）；沿用被取代方框圖的標籤須標明 from: 'figure'
  if (spec.type === 'pictorial') {
    pictorials += 1;
    assert.ok(PICTORIALS[spec.draw], `${id} 繪製函式 ${spec.draw} 不存在`);
    assert.equal(new Set(spec.labels.map(l => l.key)).size, spec.labels.length, `${id} 標籤 key 重複`);
    if (spec.sourcedNumbers) assert.ok(spec.sourceZh && spec.sourceEn, `${id} 有數字的圖須寫明數值出處`);
    const zhBody = decode(sectionText(chapter.contentHtml, spec.headingZh)).replace(/\s+/g, '');
    const enBody = decode(sectionText(chapter.contentHtmlEn, spec.headingEn)).replace(/\s+/g, ' ').toLowerCase();
    for (const l of spec.labels) {
      if (l.from === 'figure') { fromFigure += 1; continue; }
      assert.ok(zhBody.includes(l.zh.replace(/\s+/g, '')), `${id} 中文標籤不在該段正文：${l.zh}`);
      assert.ok(enBody.includes(l.en.replace(/\s+/g, ' ').toLowerCase()), `${id} 英文標籤不在該段正文：${l.en}`);
    }
  }

  // 節點圖示：名稱須在 icons.js 註冊表內
  const iconsOf = node => Object.entries(node).flatMap(([key, value]) => (key === 'icon' ? [value] : value && typeof value === 'object' ? iconsOf(value) : []));
  // 小場景（4.5.0）：存在、不含文字（字都在規格裡）、不重複使用，而且畫了夠多東西
  for (const node of [...(spec.steps || []), ...(spec.branches || []), ...(spec.columns || [])]) for (const key of ['art', 'leafArt', 'titleArt']) {
    const name = node[key];
    if (!name) continue;
    assert.equal(typeof PICTORIALS[name], 'function', `${id} 找不到場景 ${name}`);
    assert.ok(!scenes.has(name), `${id} 場景 ${name} 已用在 ${scenes.get(name)}，不同的情形要畫不同的圖`);
    scenes.set(name, id);
    const art = PICTORIALS[name]();
    assert.doesNotMatch(art, /<text|NaN|undefined/, `${id} 場景 ${name} 不得含文字或無效座標`);
    assert.ok((art.match(/<(?:rect|path|circle|ellipse)\b/g) || []).length >= 4, `${id} 場景 ${name} 畫得太少，看不出是什麼`);
  }
  if (spec.tone) assert.ok(spec.type === 'branch' && ['risk', 'effect', 'test'].includes(spec.tone), `${id} tone 只用在分支圖，值為 risk、effect 或 test`);
  for (const name of iconsOf(spec)) assert.ok(ICON_NAMES.includes(name), `${id} 節點圖示不存在：${name}`);

  // 圖說：數字須出現在該段正文
  for (const [caption, html, heading, lang] of [[spec.captionZh, chapter.contentHtml, spec.headingZh, 'zh'], [spec.captionEn, chapter.contentHtmlEn, spec.headingEn, 'en']]) {
    assert.ok([...caption].length <= LIMITS[lang].caption, `${id} 圖說過長：${caption}`);
    if (lang === 'zh') assert.doesNotMatch(caption, SIMPLIFIED, `${id} 圖說含簡體字：${caption}`);
    const text = sectionText(html, heading);
    for (const token of caption.match(/\d[\d.,]*/g) || []) assert.ok(text.includes(token), `${id} 圖說數字「${token}」不在該段正文`);
  }

  for (const lang of ['zh', 'en']) {
    const figure = renderSectionDiagram(spec, lang, PICTORIALS);
    if (spec.sourcedNumbers) {
      assert.ok(figure.includes(lang === 'zh' ? '依正文數值繪製' : 'Drawn from values in the text'), `${id} 有數字的圖須用「依正文數值繪製」標章`);
      assert.ok(figure.includes(lang === 'zh' ? spec.sourceZh : spec.sourceEn), `${id} 圖說須寫明數值出處`);
    } else assert.ok(figure.includes(lang === 'zh' ? '示意 · 未按比例' : 'Schematic · not to scale'), `${id} 須標示示意、未按比例`);
    // 規格裡的每段文字都要畫進圖中：渲染器漏讀欄位或截字即失敗（2.10.0 曾漏畫 compare 與 cycle 的註記）
    // 圖內文字只在 SVG 內找、圖說只在 figcaption 內找，避免短標籤被圖說裡的同字誤判為已顯示
    // 節點圖示是巢狀 SVG（2.17.0），以最外層的 </svg> 切開圖與圖說
    const cut = figure.lastIndexOf('</svg>');
    const [svgPart, captionPart] = [figure.slice(0, cut), figure.slice(cut)];
    const caption = lang === 'zh' ? spec.captionZh : spec.captionEn;
    assert.ok(shownText(captionPart).includes(caption.replace(/\s+/g, '')), `${id} ${lang} 圖說沒有出現在 figcaption`);
    const shown = shownText(svgPart);
    assert.ok(!figure.includes('\u200b'), `${id} ${lang} 斷行標記不可輸出到圖中`); // 4.5.0：資料用 \u200b 指定中文斷點
    // 直式雙引號不單獨落在行首或行尾（2.19.0 曾把 "consuming" 的閉引號斷到下一行）
    assert.doesNotMatch(svgPart, /<text\b[^>]*>&quot;(?![A-Za-z0-9])|\s&quot;<\/text>/, `${id} ${lang} 雙引號被斷到行首或行尾`);
    for (const text of specTexts(spec, lang).filter(t => t !== caption)) assert.ok(shown.includes(text.replace(/[\s\u200b]+/g, '')), `${id} ${lang} 規格文字沒有出現在圖中：${text}`);
  }
}

// 插入：每張圖都緊接在對應 h2 之後，正文其餘內容不變
for (const [chapterId, chapter] of Object.entries(chapters)) {
  const specs = SECTION_DIAGRAMS.filter(s => s.chapterId === chapterId);
  for (const [html, lang] of [[chapter.contentHtml, 'zh'], [chapter.contentHtmlEn, 'en']]) {
    const out = insertSectionDiagrams(html, chapterId, lang, SECTION_DIAGRAMS, PICTORIALS);
    assert.equal((out.match(/class="chapter-figure"/g) || []).length - (html.match(/class="chapter-figure"/g) || []).length, specs.length, `${chapterId} ${lang} 插入圖數須等於規格數`);
    // 收合只加 details 外框、緊湊列表只加 class 與表格角色：拿掉這些之後須與原文相同，表格與文字一字不少
    const uncompact = s => s.replace(/<div class="table-container table-compact">([\s\S]*?<\/table>)<\/div>/g, (m, table) => `<div class="table-container">${table.replace(/ role="(?:table|rowgroup|row|columnheader|cell)"/g, '')}</div>`);
    const unfold = s => uncompact(s).replace(/<figure class="chapter-figure"[^>]*>[\s\S]*?<\/figure>/g, '')
      .replace(/<details class="table-fold"><summary>[^<]*<\/summary>([\s\S]*?<\/table><\/div>)<\/details>/g, '$1')
      .replace(/<details class="section-fold"><summary>[^<]*<\/summary>([\s\S]*?)<\/details>/g, '$1');
    assert.equal(unfold(out), unfold(html), `${chapterId} ${lang} 加圖後正文須一字不變`);
    // 緊湊列表：指定段落的每張表都要加 class，且每個表格元素都補上角色（改 display 後才不會丟掉表格語意）
    const sectionOf = heading => html.split(/(?=<h2\b)/).find(p => headings(p)[0]?.includes(heading)) || '';
    const compactWant = specs.filter(s => s.compactTables).reduce((sum, s) => sum + (sectionOf(lang === 'en' ? s.headingEn : s.headingZh).match(/<table\b/g) || []).length, 0);
    const compactOut = [...out.matchAll(/<div class="table-container table-compact">([\s\S]*?<\/table>)<\/div>/g)].map(m => m[1]);
    assert.equal(compactOut.length, compactWant, `${chapterId} ${lang} 緊湊列表的表格數須等於指定段落內的表格數`);
    for (const table of compactOut) {
      const count = re => (table.match(re) || []).length;
      assert.equal(count(/<table class="semi-table" role="table">/g), 1, `${chapterId} ${lang} 緊湊列表的 table 須有 role="table"`);
      assert.equal(count(/<(?:thead|tbody) role="rowgroup">/g), count(/<(?:thead|tbody)\b/g), `${chapterId} ${lang} 緊湊列表的 thead／tbody 須有 role="rowgroup"`);
      assert.equal(count(/<tr role="row">/g), count(/<tr\b/g), `${chapterId} ${lang} 緊湊列表的每一列須有 role="row"`);
      assert.equal(count(/<th role="columnheader">/g), count(/<th\b/g), `${chapterId} ${lang} 緊湊列表的表頭須有 role="columnheader"`);
      assert.equal(count(/<td role="cell">/g), count(/<td\b/g), `${chapterId} ${lang} 緊湊列表的每格須有 role="cell"`);
    }
    // 整段收合的規格不再另外收合表格
    const folds = specs.filter(s => !s.foldSection).reduce((sum, s) => sum + (s.foldTables === true ? 1 : s.foldTables ? s.foldTables.length : 0), 0);
    assert.equal((out.match(/<details class="table-fold">/g) || []).length, folds, `${chapterId} ${lang} 收合表格數須等於規格指定數`);
    for (const m of out.matchAll(/<details class="table-fold"><summary>([^<]*)<\/summary>/g)) assert.match(m[1], lang === 'en' ? /^Show full table \(\d+ rows × \d+ columns\)$/ : /^展開完整表格（\d+ 列 × \d+ 欄）$/, `${chapterId} ${lang} 收合標籤格式`);
    assert.equal((out.match(/<details class="section-fold">/g) || []).length, specs.filter(s => s.foldSection).length, `${chapterId} ${lang} 整段收合數須等於規格指定數`);
    for (const m of out.matchAll(/<details class="section-fold"><summary>([^<]*)<\/summary>/g)) assert.match(m[1], lang === 'en' ? /^Show full section \(\d+ (paragraph|list|table)s?(, \d+ (paragraph|list|table)s?)*\)$/ : /^展開本段全文（\d+ (段文字|組條列|張表格)(、\d+ (段文字|組條列|張表格))*）$/, `${chapterId} ${lang} 整段收合標籤格式`);
    // 只收合範本段落（h2 id 保留舊名：條例總覽、定量物理定律、現場異常徵兆），一般正文不得預設收合
    if (lang === 'zh') for (const spec of specs.filter(s => s.foldSection)) {
      const id = html.match(new RegExp(`<h2 id="([^"]+)"[^>]*>(?:(?!</h2>)[\\s\\S])*?${headingPattern(spec.headingZh)}`))?.[1] || '';
      assert.match(id, /條例總覽|定量物理定律|定量模型|現場異常徵兆/, `${chapterId}「${spec.headingZh}」不是範本段落，不可整段收合`);
    }
    for (const spec of specs) {
      const heading = headingPattern(lang === 'en' ? spec.headingEn : spec.headingZh);
      const at = out.search(new RegExp(`<h2\\b[^>]*>(?:(?!</h2>)[\\s\\S])*?${heading}(?:(?!</h2>)[\\s\\S])*?</h2><figure class="chapter-figure"[^>]*>`));
      assert.ok(at >= 0, `${chapterId} ${lang}「${heading}」的圖須緊接在標題之後`);
    }
  }
}

// 美元符號：插入內容含 `$&`、`$1` 時不得被當成替換樣式
const probe = insertSectionDiagrams('<h2 id="x">T</h2><p>a</p>', 'probe', 'zh', [{ chapterId: 'probe', headingZh: 'T', headingEn: 'T', type: 'flow', captionZh: 'US$1 與 $& 測試', captionEn: 'x', steps: [{ zh: '甲', en: 'a' }, { zh: '乙', en: 'b' }, { zh: '丙', en: 'c' }] }]);
assert.ok(probe.includes('US$1 與 $&amp; 測試') && !probe.includes('US<h2'), '插入內容中的 $ 符號須原樣保留');

// 緊湊列表只用在 Sam 2026-11-07 核可的附錄 B 五張行話表（2.35.0）；其他表格維持表格，擴大範圍須另行核可
const compactSpecs = SECTION_DIAGRAMS.filter(s => s.compactTables);
assert.deepEqual(compactSpecs.map(s => `${s.chapterId}／${s.headingZh}`), ['app-jargon／晶圓與批次', 'app-jargon／機台', 'app-jargon／系統與流程', 'app-jargon／品質與異常', 'app-jargon／區域與人'], '緊湊列表只限附錄 B 五個行話段落');
assert.ok(compactSpecs.every(s => !s.foldTables && !s.foldSection), '緊湊列表的段落不可同時收合');
for (const [html, lang] of [[chapters['app-jargon'].contentHtml, 'zh'], [chapters['app-jargon'].contentHtmlEn, 'en']]) {
  assert.equal((insertSectionDiagrams(html, 'app-jargon', lang, SECTION_DIAGRAMS, PICTORIALS).match(/<div class="table-container table-compact">/g) || []).length, 5, `附錄 B ${lang} 須有 5 張緊湊列表`);
}

const byType = SECTION_DIAGRAMS.reduce((m, s) => ({ ...m, [s.type]: (m[s.type] || 0) + 1 }), {});
console.log(`[PASS] ${SECTION_DIAGRAMS.length} 張段落示意圖（實物示意 ${pictorials} 張，其中 ${fromFigure} 個標籤沿用被取代的方框圖；${Object.entries(byType).map(([k, v]) => `${k} ${v}`).join('、') || '尚無'}）標題錨點、無數字標籤、長度、繁體與正文不變檢查通過`);
