import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { SCENARIOS } from '../data/scenario-paths.js';
import { loadAllChapters } from '../data/chapters-data.js';
const CHAPTERS_DATA = await loadAllChapters();
import { normalizeChapterHref, headingAnchorLabel, labelHeadingAnchorLinks } from '../chapter-links.js';

// 僅驗證本次新增導覽及舊連結相容契約，不啟動網站或外部服務。
assert.deepEqual(SCENARIOS.map(s => s.id), ['journey', 'pattern', 'quality', 'packaging', 'dispatch'], '五個情境入口必須保留');
const chapterIds = new Set(CHAPTERS_DATA.map(ch => ch.id));
for (const scenario of SCENARIOS) {
  assert.ok(scenario.boundary?.trim(), `${scenario.id} 必須說明教學邊界`);
  const ids = new Set(scenario.nodes.map(n => n.id));
  assert.equal(ids.size, scenario.nodes.length, `${scenario.id} 節點識別不可重複`);
  for (const node of scenario.nodes) {
    assert.ok(chapterIds.has(node.chapter), `${scenario.id}/${node.id} 的教材來源必須存在`);
    assert.ok(Array.isArray(node.next), `${scenario.id}/${node.id} 的分支必須是陣列`);
    for (const edge of node.next) {
      assert.ok(ids.has(edge.to), `${scenario.id}/${node.id} 的分支目的地必須存在`);
      assert.ok(edge.label?.trim(), `${scenario.id}/${node.id} 的分支必須有可讀說明`);
    }
  }
}

const quality = SCENARIOS.find(s => s.id === 'quality');
const qualityNodes = new Map(quality.nodes.map(n => [n.id, n]));
function canReach(from, to) {
  const pending = [from];
  const visited = new Set();
  while (pending.length) {
    const id = pending.pop();
    if (id === to) return true;
    if (visited.has(id)) continue;
    visited.add(id);
    pending.push(...qualityNodes.get(id).next.map(edge => edge.to));
  }
  return false;
}
assert.equal(quality.kind, 'branch', '品質情境必須提供判斷分支');
assert.deepEqual(qualityNodes.get('decision').next.map(edge => edge.to).sort(), ['hold', 'monitor'], '正常與異常兩條路徑皆須保留');
for (const id of qualityNodes.keys()) assert.ok(canReach('signal', id), `品質節點 ${id} 必須能由入口到達`);
for (const [from, to] of [['monitor', 'signal'], ['hold', 'release'], ['release', 'cause'], ['cause', 'release'], ['release', 'monitor']]) {
  assert.ok(canReach(from, to), `品質流程 ${from} 至 ${to} 必須可達`);
}
assert.deepEqual(qualityNodes.get('release').next.map(edge => edge.to).sort(), ['cause', 'monitor'], '放行評估須保留返回調查與核准後監控兩個選擇');

const packaging = SCENARIOS.find(s => s.id === 'packaging');
assert.equal(packaging.kind, 'compare', '封裝必須呈現結構比較');
assert.deepEqual(packaging.nodes.map(n => n.id), ['single', 'interposer', 'stack'], '三種封裝比較選項必須保留');
assert.ok(packaging.nodes.every(n => n.next.length === 0), '封裝比較不能建立先後流程');
assert.match(packaging.boundary, /並列選項.*並非先後步驟/, '比較應清楚揭露非時序性');

// 正常化換行後核對已讀取的基準來源，防止導覽改版刪減教材。
// 基準：中英雙語原生擴充版（包含 28 章中英完整教材與雙語字典）。
// 2.6.1：chapters-data.js 基準由 5a1d3e92… 更新。原基準內含 `$&` 替換毀損（ch08 中英、ch11 中英、ch20 英、ch21 英：
// 錨點複本與「現場異常徵兆」整段被插進表格儲存格）。還原只把錨點複本改回 `$&lt;`／`$&gt;` 並把該段移回「本章重點」前，
// 以正向模擬逐字元重現原檔證明無其他增刪；正文結構另由 verify-hub.js 檢查。
// 2.36.0：Sam 於 2026-11-08 對 F–K 正文校勘提案回覆「照建議核可」。fab-flow.js 佈植站把 LSA 歸到毫秒級、奈秒另稱「奈秒雷射退火」
// （summary／summaryZh／summaryEn 與 keyTool／keyToolZh／keyToolEn 共 6 處，G3-3d），基準由 5cbccd27… 更新；glossary-data.js 的 RTA 條目
// 同樣改寫（desc 三欄，G3-3c），Lot 條目改為「對濕氣敏感的站點會再充氮」「代工計價多以片為單位」（meaning 三欄，K9），基準由 0ee4bd99… 更新。
// 2.36.1：Sam 於 2026-11-08 對範圍外後續校勘提案（docs/…/text-corrections-followups-2026-11-08.md）回覆「照建議核可」：glossary-data.js 的
// Dishing 條目英文 `exactly 1–3 nm` 改 `within 1–3 nm`（descEn 一欄，C6），基準由 de80ce4e… 更新。
// 2.36.3：超純水 25°C 理論電阻率 18.24 改 18.18 MΩ·cm（Light & Licht 2005），UPW 條目 desc 三欄，基準由 8f5966d8… 更新；
// 把 18.18 換回 18.24 後雜湊等於舊基準，沒有其他差異。下方章節正文與檢索全文同理。
// 3.6.0：S-Connect 條目 desc 三欄由「純矽中介層」改為「局部矽橋」（清單 C6，Sam 2026-12-24「全部照建議」），其他條目未動，基準由 417d6a32… 更新。
// 3.9.1：fab-flow.js 第 10 站 summary／summaryZh 的簡體「与」改為「與」（Sam 2026-12-25「照草稿換」），其他一字未動，基準由 738e3c5b… 更新。 // zh-tw-guard:allow
// 4.2.0 (Phase 3)：glossary-data.js 依 2025–2026 前沿半導體製造四大缺口補齊 7 筆雙語術語（ADC、CFET、Forksheet FET、LSI、PFAS、POU Abatement、Silver Sintering，245 → 252 筆），
// 原有 245 筆條目與 43 筆行話完整保留，基準由 8e505a7a… 更新為 3b001b5c…。
// 4.2.2：glossary-data.js 只改 Forksheet FET 與 PFAS 兩筆的說明文字（desc 三欄），其餘 250 筆與行話未動，基準由 3b001b5c… 更新為 7a964397…。
// 4.9.2：glossary-data.js 只改「覆晶」說明的「凸塊條例涵蓋」為「凸塊種類涵蓋」（desc、descZh 兩欄），其他一字未動，基準由 7a964397… 更新為 5c5dd1b5…。
// 4.9.3：glossary-data.js 只改 LSI 說明的「亞微米級」為「次微米級」（desc、descZh 兩欄），其他一字未動，基準由 5c5dd1b5… 更新為 f8a8b427…。
// 4.9.5：glossary-data.js 只改 Rework 的「可 100% 挽救晶圓不報廢」為「通常可挽救晶圓，不必報廢」（meaning、meaningZh 兩欄），和附錄 B 正文一致；其他一字未動，基準由 f8a8b427… 更新為 e89b1f9f…。
// 4.9.6：fab-flow.js 只在微影站公式的焦深補上 ±（governingLaw 三欄，Sam 2027-01-02「補 3 處焦深」），其他一字未動，基準由 dc0dceeb… 更新為 5bac210b…。
const sourceHashes = {
  'fab-flow.js': '5bac210ba445f644983f4ba2301491ae52b90228b1211b69f36a17e75f212d63',
  'glossary-data.js': 'c6273806b554b66b0bafd0301cc42fde41b428413b3c407465219176c6f09e9b'
};
for (const [file, expected] of Object.entries(sourceHashes)) {
  const source = readFileSync(new URL(`../data/${file}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  assert.equal(createHash('sha256').update(source).digest('hex'), expected, `${file} 必須保留基準來源內容`);
}
const chapterDigest = createHash('sha256').update(CHAPTERS_DATA.map(c => JSON.stringify([c.id, c.contentHtml, c.contentHtmlEn])).join('\n')).digest('hex');
// 2.12.0：已核可 B7–B10、授權剩餘章節來源校勘及 Claude 局部審查修正基準；保留正文逐字差異證據，非回復拆檔前錯誤。
// 2.13.1：Sam 於 2026-11-02 核可 7 處中文正文錯字修正（ch07、ch08、ch10、ch18、ch21、ch22、app-jargon 各一處），基準由 4f4008f8… 更新；英文正文未動。
// 2.13.2：Sam 於 2026-11-02 核可還原數學式 TeX 反斜線（ch00、ch01、ch04、ch09、ch14、ch20、ch22 共 35 處，只補反斜線、Tab／Backspace 改回指令），基準由 814a3c5f… 更新。
// 2.15.1：Sam 於 2026-11-03 核可正文校勘 13 項：[!NOTE] 殘留中英各 6 處（名詞卡拆回獨立名詞卡框）、ch12 與 ch20 空標題移回內容、5 處錯字（ch05、ch07、ch08、ch20 兩處、ch22），基準由 2c5879f8… 更新。
// 2.23.0：Sam 於 2026-11-04 核可正文數值校勘 3 處：ch14 CPP 與最小金屬節距兩列、ch19 懸臂式探針卡節距，中英同步；CPP 列另補一句「3nm 之後 CPP 幾乎不再縮小」，基準由 52fcef2e… 更新。
// 2.23.1：Sam 於 2026-11-04 核可 ch14「定量物理定律與 3D 製程視窗」例題的 M1P 由 21 nm 改為 23 nm，單元高度隨之由 126 nm 改為 138 nm（中英同步），基準由 fe25d3aa… 更新。
// 2.34.2：Sam 於 2026-11-07 核可 ch16 正文晶圓圖 `<img>` 補上 SVG 實際寬高 `width="724" height="488"`（中英各一處，只加屬性，文字未動；移除這兩個屬性後雜湊等於 223b4cc9…），讓圖片下載前先預留版面，基準由 223b4cc9… 更新。
// 2.36.0：Sam 於 2026-11-08 對 F–K 正文校勘提案（docs/…/text-corrections-F-K-2026-11-07.md）回覆「照建議核可」：各項照「建議」欄改，
// 23 個章節檔中英同步（ch00–ch04、ch06–ch10、ch13–ch19、ch21–ch24、附錄 A、B）；建議不改的 7 項與另案 K12 未動。英文 H3-2a 第二處依原意寫成
// 「recessed within」（照字面會是不合文法的「recessed by within」）；英文 I11-1 的 `~` 放進 `<code>~6T</code>`（可見文字相同，
// 與同表 `<code>~90–100 MTr/mm² (7nm)</code>` 寫法一致，圖的標籤才比對得到）。基準由 500baef5… 更新。
// 2.36.1：Sam 於 2026-11-08 對範圍外後續校勘提案（docs/…/text-corrections-followups-2026-11-08.md）回覆「照建議核可」：ch03 英文背磨列子句順序（C3）、
// ch07 英文現場異常列名第二個 & 改 and（C4）、ch24 中文「是否提供與實際效果」兩處（C5）、附錄 A 英文 Dishing 的 exactly 改 within（C6），基準由 b5e82ef0… 更新。
// 2.36.3：ch01 定量表與附錄 A 的超純水電阻率 18.24 改 18.18 MΩ·cm（中英各一處），基準由 e012934c… 更新。
// 2.36.13：ch13 在「HBM」與「3D 記憶體與新興 NVM 條例總覽」之間新增 H2「嵌入式非揮發記憶體：讓邏輯晶片記住設定」
// （英文「Embedded NVM: How Logic Chips Remember Settings」，含一張比較表），延伸閱讀中英各補 5 筆來源；headings／headingsEn 各加一筆。
// 審查後同節中英各改 5 處用詞：記憶體修補的熔絲說明（不再說上一節 DRAM 備用電路用的就是 eFuse）、eFuse 表格改為電遷移、
// eMRAM／eRRAM 改「28 奈米及更先進製程」、反熔絲用途改「小型開機程式碼」、eFlash 約 28 奈米停止微縮處補 Eyes on Flash／IRDS 2023 行內來源。
// 只動這一節：刪掉新節與 5 筆來源後 ch13 等於 2.36.12，其餘 27 章檔案與 origin/main 相同，基準由 4b2a157b… 更新。
// 3.0.0：全站繁體中文統一（R2），將 data/chapters/ 與 data/search/ 中 29 個檔案的 3 組 callout-badge 字串統一為純繁體中文
// （📍 WAFER TRACK 晶圓站點 → 📍 晶圓站點軌跡、📖 GLOSSARY 核心名詞 → 📖 核心名詞解析、🔧 FAB KNOW-HOW 現場實務 → 🔧 現場實務經驗）；
// 已逐字比對 HEAD 與工作樹差異，確認其餘正文與英文 contentHtmlEn 完全未動、零內容刪減，基準由 10bceba9… 更新。
// 3.5.3：ch23 時序圖的畫圖屬性（data-mermaid）加上換行標記，中文 2 處、英文 8 處，讓圖變窄、字變大；頁面顯示的原始文字與其他正文未動
// （把標記換回原來的空格或刪除後，雜湊等於 2a7cac79…），基準由 2a7cac79… 更新。
// 3.6.0：內容勘誤清單 B3、C1–C8（Sam 2026-12-24「全部照建議」），改 ch04、ch08、ch09、ch12、ch13、ch21 與附錄 A 的中英對應句；
// 逐段與 3.5.5 比對，只有清單上的句子不同，其他章節檔案未動，基準由 852095ec… 更新。
// 4.2.0 (Phase 3)：於 14 章（ch01、ch04、ch06、ch07、ch08、ch09、ch12、ch13、ch15、ch16、ch17、ch20、ch21、ch23）既有 H2 節內新增 15 個 2025–2026 前沿製程雙語 H3 小節
// （AI 製造 ADC/VM/RTD、綠色晶圓廠 Scope 1/2/3 與 PFAS/POU、Forksheet/CFET、HBM4 Base Die、CoWoS-L LSI/Warpage、SiC/GaN 高溫佈植/CMP/銀燒結），
// 並將 app-glossary（附錄 A）同步為 252 筆；零既有正文與 H2 標題刪減，其餘 13 章完全未動，基準由 29688b9a… 更新為 0ca605bf…。
// 4.2.2：內容數字更正（Sam 2026-12-29「做第二批」），中英同步改 ch04（PFAS 法規現況）、ch06（POU 範圍）、ch09（PFAS）、ch12（Forksheet 內外牆）、
// ch13（HBM4 基礎晶粒依供應商分述）、ch20（SiC／GaN 接面溫度）、ch21（CoWoS-L 結構與翹曲限值）與附錄 A 的 Forksheet、PFAS 兩筆；
// 已逐段與 4.2.1 比對，只有這些段落不同，其餘 20 章未動，基準由 0ca605bf… 更新為 d4249340…。
// 4.3.0：4.2.0 新增的 15 個 H3 小節（Sam 2026-12-29「做第三批」）長段拆短並補來源，中英同步；ch04 的 PFAS 小節移到「微影的流程」一節最後，標題與錨點不變；
// ch01 更正「外購電力占比最大」只在廠區自身排放內成立，整條價值鏈是 Scope 3 最大。已逐段與 4.2.2 比對，只有這些段落不同，其餘 14 章未動，
// 基準由 d4249340… 更新為 d049f97b…。
// 4.9.2：正文用語更正（Sam 2027-01-01 核可清單第一、二組）：「條例／clauses」197 項與「在線」等 44 處，共 241 處，28 個章節檔；ch21 英文 four 改 six，和表格 3A–3F 六列一致。
// 已逐段與 4.9.1 比對：標籤、標題 id、連結與其他數字都相同，基準由 d049f97b… 更新為 ebae90e1…。
// 4.9.3：中英說法對齊 29 條、35 處（Sam 2027-01-01「全部照清單改」），改 ch00、ch04、ch09、ch10、ch12–ch18、ch20、ch21 與附錄 A、B；
// 已逐處與 4.9.2 比對：只有清單上的字不同，標籤、標題 id 與數字都相同。基準由 ebae90e1… 更新為 45850992…。
// 4.9.4：三段導言的行文（Sam 2027-01-02「3 處都改」），改 ch12 中英、ch16 英文、app-jargon 中文共 4 段；
// 已逐段與 4.9.3 比對：標籤、標題 id 與數字都相同。基準由 45850992… 更新為 5c49ecd7…。
// 4.9.5：圖面數值疑點清單第 8、12、14 項（Sam 2027-01-02「照建議改」）：ch18 PAT 界限中英 ±4σ 改 ±6σ、ch06 中文「含氫氟碳氣體」改「含氟氣體」、
// app-jargon 中文 Rework「可 100% 挽救晶圓不報廢」改「通常可挽救晶圓，不必報廢」，共 4 處；標籤與標題 id 未動。基準由 5c49ecd7… 更新為 82859c61…。
// 4.9.6：附錄 A 定律表的焦深公式補上 ±（app-glossary 中英各一處，Sam 2027-01-02「第 4 章以外的焦深算式也加 ±」），其他一字未動。基準由 473eedac… 更新為 e956bca3…。
assert.equal(chapterDigest, 'e956bca3bbf0760a8b5723cad7eb6e89a3f7c378b024614a718cf8d1272a9ac3', '章節正文必須與 4.9.6 基準一致');
// 3.8.0：檢索直接讀上面這份正文，不再另存 data/search/（28 份副本，2.36.1–3.6.0 改正文時要另外同步並另記一個雜湊基準），所以只剩這一個基準。
// 舊副本漏收的正文與檢索品質由 test-search-quality.mjs 檢查。
assert.ok(!existsSync(new URL('../data/search', import.meta.url)), '不可再另存一份檢索資料，搜尋請直接讀 data/chapters/');

const linkCases = [
  ['#node-00', '#ch00'],
  ['#node-24', '#ch24'],
  ['../../2-process-modules/04-lithography/README.md', '#ch04'],
  ['../19-wafer-test/README.md#wat', '#ch19'],
  ['../../3-integration/11-cmos-process-flow/', '#ch11'],
  ['../../2-process-modules/README.md', '#ch04'],
  ['../../6-beyond-the-fab/README.md', '#ch23'],
  ['../README.md', '#explore'],
  ['../../README.md', '#explore'],
  ['glossary.md', '#app-glossary'],
  ['../appendix/fab-jargon.md', '#app-jargon'],
  ['../appendix/README.md', '#app-glossary'],
  ['further-reading.md#網站', '#app-reading'],
  ['../../TRANSLATIONS.md', 'https://github.com/chenwei810/Semiconductor_Manufacturing_Introduction/blob/master/TRANSLATIONS.md'],
  ['https://github.com/chenwei810/Semiconductor_Manufacturing_Introduction/blob/main/TRANSLATIONS.md', 'https://github.com/chenwei810/Semiconductor_Manufacturing_Introduction/blob/master/TRANSLATIONS.md'],
  ['#ch18', '#ch18'],
  ['#常見異常', '#常見異常'],
  ['https://github.com/chenwei810/Semiconductor_Manufacturing_Introduction', 'https://github.com/chenwei810/Semiconductor_Manufacturing_Introduction'],
  ['https://example.org/04-lithography/README.md#段落', 'https://example.org/04-lithography/README.md#段落'],
  ['mailto:reader@example.org', 'mailto:reader@example.org']
];
for (const [input, expected] of linkCases) {
  assert.equal(normalizeChapterHref(input), expected, `章節連結契約不符：${input}`);
}
// 段落錨點「#」連結：可聚焦就不能 aria-hidden（Lighthouse aria-hidden-focus），須保留鍵盤可達並以標題命名。
// 正文雜湊鎖定，舊資料仍帶 aria-hidden，由瀏覽器端 labelHeadingAnchorLinks 補正；這裡確認 28 章每個錨點都在補正範圍內。
assert.equal(CHAPTERS_DATA.length, 28, '應涵蓋 ch00–ch24 與三篇附錄');
for (const chapter of CHAPTERS_DATA) {
  for (const html of [chapter.contentHtml, chapter.contentHtmlEn]) {
    const total = (html.match(/class="anchor-link"/g) || []).length;
    const covered = (html.match(/<h([1-6]) id="[^"]*" class="heading-anchor">(?:(?!<\/h\1>)[\s\S])*<a class="anchor-link" href="#[^"]*"[^>]*>#<\/a><\/h\1>/g) || []).length;
    assert.ok(total > 0, `${chapter.id} 應有段落錨點`);
    assert.equal(covered, total, `${chapter.id} 每個段落錨點都必須是 .heading-anchor 的直屬連結，才會被補正`);
  }
}
assert.equal(headingAnchorLabel(' 本章重點 ', 'zh'), '本段連結：本章重點');
assert.equal(headingAnchorLabel('Key  Takeaways', 'en'), 'Link to this section: Key Takeaways');
{
  const attrs = { class: 'anchor-link', href: '#key', 'aria-hidden': 'true' };
  const link = {
    removeAttribute: name => { delete attrs[name]; },
    setAttribute: (name, value) => { attrs[name] = value; }
  };
  const heading = {
    cloneNode: () => {
      const clone = { textContent: 'Key Takeaways#' };
      clone.querySelectorAll = () => [{ remove() { clone.textContent = 'Key Takeaways'; } }];
      return clone;
    }
  };
  link.parentElement = heading;
  const root = { querySelectorAll: sel => (sel === '.heading-anchor > a.anchor-link' ? [link] : []) };
  labelHeadingAnchorLinks(root, 'en');
  assert.equal(attrs['aria-hidden'], undefined, '補正後錨點不可再帶 aria-hidden');
  assert.equal(attrs['aria-label'], 'Link to this section: Key Takeaways', '補正後錨點須以標題文字命名');
  assert.equal(attrs.href, '#key', '補正不可改動錨點目標');
}
const appSource = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
assert.match(appSource, /labelHeadingAnchorLinks\(mainCanvasEl\.querySelector\('\.article-body'\), currentLang\)/, '章節渲染後必須補正段落錨點');
const generatorSource = readFileSync(new URL('./build-data.js', import.meta.url), 'utf8');
assert.doesNotMatch(generatorSource, /class="anchor-link"[^`]*aria-hidden/, '生成器不可再輸出 aria-hidden 的段落錨點');
assert.match(generatorSource, /class="anchor-link" href="#\$\{anchor\}" aria-label="\$\{anchorLabel\}"/, '生成器須輸出具名段落錨點');

console.log('導覽契約通過：五情境、教材引用、分支回路、封裝比較、來源保全、舊連結相容與段落錨點可及性。');
