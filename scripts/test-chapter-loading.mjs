// 章節頁按需載入（2.36.9）：段落示意圖規格與實物示意繪製函式依章拆檔，章節頁只載入本章。
// 檢查：每章 loader 取得的規格與繪製函式和全部彙總（data/section-diagrams.js、pictorials.js）逐筆相同、插圖結果相同；
// 開站的靜態 import 不再帶入整包示意圖與情境探索模組；index.html 預載的檔案都存在。
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CHAPTER_CATALOG, loadChapterRecord } from '../data/chapters-data.js';
import { SECTION_DIAGRAMS } from '../data/section-diagrams.js';
import { PICTORIALS } from '../pictorials.js';
import { insertSectionDiagrams, loadSectionDiagrams, renderSectionDiagram } from '../section-diagrams.js';
import { openerArtHtml } from '../chapter-openers.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

// 1. 每章 loader 與彙總逐筆相同，且不多帶別章的繪製函式
// 凍結雜湊：依章節目錄順序、每章先中後英，串接按章載入的每張段落示意圖輸出（212 張規格 × 中英 = 424 張）。
// 值於 2.36.9 計算，與拆檔前 origin/main（002414e）的 pictorials.js、data/section-diagrams.js 輸出相同；
// 圖內容有意更動時才更新此值，並在修訂紀錄說明。
// 2.37.3：ch05 ALD 循環補上第二次吹淨（A、吹淨、B、吹淨四步），有意更新此值。
// 2.37.4：pictorials/shared.js 的 SI、COPPER 對齊 --ds-mat-si-fill／--ds-mat-cu-fill，ch24 NAND 分布圖補上橫軸（電荷）與縱軸（單元）名稱，有意更新此值。
// 2.37.7：ch00 前段卡片高度隨文字、ch02 光阻箭頭停在光阻頂面、RESIST／AL／OXIDE 對齊 --ds-mat-*、ch08 太凸銅墊空格改虛線預留、ch14「per node」小寫、ch19 ULK 標籤底色、ch13 NAND 氧化／氮化層色、ch02 閘極氧化層與 ch00 BEOL 銅線材料色、ch14 DTCO 說明斷行，有意更新此值。
// 2.37.8：ch06 蝕刻後標籤與 Resist 錯位、ch08 前批文字與退火後凸墊、ch14 黃框、ch10 介電／阻障／閘極材料色，有意更新此值。
// 2.37.9：源汲極改摻雜矽灰、STI／閘氧改氧化層色、鎢插塞獨立灰藍 token，有意更新此值。
// 3.5.0：ch12 閘極／源極／汲極、ch18 動態鐵籠、ch20 覆晶路徑、ch21 訊號路徑標籤改用對比足夠的文字色（逐張比對：424 張中 10 張有差異，全為文字顏色），有意更新此值。
// 3.5.2：ch05、ch06、ch09、ch10、ch16、ch18、ch21 疊在色塊上的標籤加深文字色，ch15 反射率標籤移離矽的邊線，ch20 圈字母底色改不透明
// （逐張比對：424 張中 22 張有差異，線條、形狀、文字內容與數值都相同），有意更新此值。
// 3.5.4：圖內最小字級提高到 11（桌機與手機畫面上都有 12px 以上），放大後會碰到的標籤、方塊與圖高跟著調整
// （492 張章節圖新舊逐張比對：文字內容與數值相同，沒有截斷、出框或互相重疊），有意更新此值。
// 3.6.0：內容勘誤清單 C3–C5：ch13 HBM4 頻寬標註、ch21 混合鍵合世代標註（逐張比對：424 張中 4 張有差異，即這兩張圖的中英文），有意更新此值。
// 3.9.0：外框的圖說多一個「看整張」按鈕。先確認每張剛好一個、名稱帶圖說，拿掉它再算，圖與圖說須與 3.6.0 完全相同，所以此值不變。
// 4.5.0：全部段落示意圖改為實物畫面重畫。中英文字逐張與 4.4.0 比對，字句與數值的差異列在 revision-history.md；另由六位沒參與繪圖的審查者逐張看過，有意更新此值。
// 4.6.0：加上手機直排的切法標記（data-phone、wide-only）。拿掉標記再算，圖與圖說須與 4.5.0 完全相同，所以此值不變。
// 4.7.0：第二輪重畫。中英文字逐張與 4.6.0 比對，字句差異列在 revision-history.md；桌機與手機畫面逐張看過，有意更新此值。
// 4.9.0：依逐張評審修正，並替仍要左右滑的圖補手機窄版。與 4.8.0 比對，字句不少，新增的字列在修訂紀錄；桌機與手機畫面逐張看過，有意更新此值。
// 4.9.1：只改圖上與圖說的中英用語，清單在修訂紀錄；改到的圖新舊對照看過，有意更新此值。
// 4.9.2：圖上引用正文的名稱跟著正文改（條例→類型等、在線→線上），其他字與線條不變，有意更新此值。
// 4.9.3：只改 ch21 一個英文標籤（bridge topology→interconnect structure），其他字與線條不變，有意更新此值。
const FROZEN_DIAGRAM_SHA256 = '4e000a4345c609547683c0ba917856df628622c3ed253e32c2bbf26a9f933258';
const diagramHash = createHash('sha256');
let renderCount = 0;
let specCount = 0;
// 本章用到的繪製函式：實物示意的 draw，加上小場景 art、leafArt、titleArt（4.5.0）
const drawsOf = specs => [...new Set(specs.flatMap(s => [s.draw, ...[...(s.steps || []), ...(s.branches || []), ...(s.columns || [])].flatMap(n => [n.art, n.leafArt, n.titleArt])]).filter(Boolean))];
for (const { id } of CHAPTER_CATALOG) {
  const { specs, pictorials } = await loadSectionDiagrams(id);
  const expected = SECTION_DIAGRAMS.filter(s => s.chapterId === id);
  assert.equal(JSON.stringify(specs), JSON.stringify(expected), `${id} 本章規格須與彙總相同`);
  const draws = drawsOf(specs);
  assert.deepEqual(Object.keys(pictorials).sort(), draws.sort(), `${id} 繪製函式須剛好是本章用到的`);
  for (const draw of draws) assert.equal(pictorials[draw], PICTORIALS[draw], `${id} ${draw} 須與彙總為同一函式`);
  const chapter = await loadChapterRecord(id);
  for (const [html, lang] of [[chapter.contentHtml, 'zh'], [chapter.contentHtmlEn, 'en']]) {
    for (const spec of specs) {
      const parts = renderSectionDiagram(spec, lang, pictorials).split(/<button type="button" class="figure-open" aria-haspopup="dialog" aria-label="(?:看整張：|See whole figure: )[^"]+">.*?<\/button>/);
      assert.equal(parts.length, 2, `${id} ${lang}「${spec.caption || spec.draw}」要剛好有一個看整張按鈕`);
      diagramHash.update(parts.join('').replace(/ data-phone="[^"]*"| class="wide-only"/g, ''));
      renderCount += 1;
    }
    assert.equal(insertSectionDiagrams(html, id, lang, specs, pictorials), insertSectionDiagrams(html, id, lang, SECTION_DIAGRAMS, PICTORIALS), `${id} ${lang} 按章載入的插圖結果須與彙總相同`);
  }
  specCount += specs.length;
}
assert.equal(specCount, SECTION_DIAGRAMS.length, '各章規格合計須等於彙總，不可有規格不屬於任何章節');
assert.equal(renderCount, 424, '中英段落示意圖合計須為 424 張');
assert.equal(diagramHash.digest('hex'), FROZEN_DIAGRAM_SHA256, '按章載入的段落示意圖中英輸出須與凍結雜湊（拆檔前 origin/main）相同');
assert.equal(Object.keys(PICTORIALS).length, drawsOf(SECTION_DIAGRAMS).length, '每個繪製函式都須有章節使用');

// 2. 靜態 import 圖：開站與章節正文首輪輸出不得帶入整包示意圖或情境探索模組
const STATIC_IMPORT = /(?:^|\n)\s*(?:import|export)\s+(?:[^'"`;]*?\s+from\s+)?['"](\.{1,2}\/[^'"]+)['"]/g;
function staticClosure(entry) {
  const seen = new Set();
  const stack = [entry];
  while (stack.length) {
    const rel = stack.pop();
    if (seen.has(rel)) continue;
    seen.add(rel);
    const source = readFileSync(path.join(ROOT, rel), 'utf8');
    for (const m of source.matchAll(STATIC_IMPORT)) stack.push(path.posix.normalize(path.posix.join(path.posix.dirname(rel), m[1])));
  }
  return seen;
}
const heavy = f => f === 'pictorials.js' || f.startsWith('pictorials/shared') || f === 'data/section-diagrams.js' || f === 'scenario-explorer.js' || f === 'chapter-openers.js';
for (const entry of ['app.js', 'section-diagrams.js']) {
  const leaked = [...staticClosure(entry)].filter(heavy);
  assert.deepEqual(leaked, [], `${entry} 的靜態 import 不可帶入 ${leaked.join('、')}`);
}

// 3. 章節資料與正文模組同時下載：模組請求須在等待章節資料之前發出
const appSource = readFileSync(path.join(ROOT, 'app.js'), 'utf8');
const loadStart = appSource.indexOf('async function loadChapter(');
const recordAwait = appSource.indexOf('await loadChapterRecord(chId)', loadStart);
for (const mod of ['chapter-figures.js', 'glossary-links.js', 'sourced-charts.js', 'section-diagrams.js', 'content-cards.js', 'chapter-openers.js', 'figure-phone.js']) {
  const at = appSource.indexOf(`import('./${mod}')`, loadStart);
  assert.ok(at > loadStart && at < recordAwait, `${mod} 須在等待章節資料前開始下載`);
}

// 4. index.html 預載清單的檔案都存在（以每個章節代入）
const html = readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const preload = html.match(/var files = chapter\s*\?\s*\[([\s\S]+?)\]\s*:\s*\/\^#explore[^?]+\?\s*\[([^\]]*)\]/);
assert.ok(preload, 'index.html 須有章節與情境路由的 modulepreload 清單');
const list = text => [...text.matchAll(/'([^']*)'(?:\s*\+\s*chapter\[1\]\s*\+\s*'([^']*)')?/g)].map(m => (m[2] === undefined ? [m[1]] : [m[1], m[2]]));
for (const { id } of CHAPTER_CATALOG) {
  assert.match(`#${id}`, /^#(ch(?:[01]\d|2[0-4])|app-glossary|app-jargon|app-reading)$/, `預載的章節網址規則須涵蓋 ${id}`);
  for (const parts of list(preload[1])) {
    const file = parts.length === 1 ? parts[0] : parts[0] + id + parts[1];
    assert.ok(existsSync(path.join(ROOT, file)), `預載檔案不存在：${file}`);
  }
}
for (const [file] of list(preload[2])) assert.ok(existsSync(path.join(ROOT, file)), `預載檔案不存在：${file}`);

// 5. 章節開頭的圖（3.7.0）：每章一張、互不相同；沒有算錯的座標、文字或外部檔案；漸層與裁切都在同一張圖裡定義
const openers = new Map();
for (const { id } of CHAPTER_CATALOG) {
  const [zh, en] = [openerArtHtml(id, false), openerArtHtml(id, true)];
  const drawing = zh.match(/<svg[\s\S]*<\/svg>/)[0];
  assert.ok(!openers.has(drawing), `${id} 與 ${openers.get(drawing)} 的開頭圖相同`);
  openers.set(drawing, id);
  assert.equal(en.match(/<svg[\s\S]*<\/svg>/)[0], drawing, `${id} 中英文須用同一張圖`);
  assert.doesNotMatch(drawing, /NaN|undefined|Infinity|<text|<image|href=/, `${id} 開頭圖有算錯的座標、文字或外部參照`);
  for (const [, ref] of drawing.matchAll(/url\(#([\w-]+)\)/g)) assert.ok(drawing.includes(` id="${ref}"`), `${id} 開頭圖用到沒有定義的 #${ref}`);
  assert.match(zh, /<p class="opener-note">(?:製程剖面|教學)示意，未按比例<\/p>/, `${id} 須註明是示意`);
  assert.match(en, /<p class="opener-note">[^<]*not to scale<\/p>/, `${id} 英文須註明是示意`);
}

console.log(`[PASS] ${CHAPTER_CATALOG.length} 章按需載入：${specCount} 張段落示意圖（中英 ${renderCount} 張輸出符合凍結雜湊）、${Object.keys(PICTORIALS).length} 個繪製函式與彙總逐筆相同，中英插圖結果相同；開站靜態 import 不含整包示意圖與情境探索模組；預載清單檔案皆存在`);
