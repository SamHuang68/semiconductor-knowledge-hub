/**
 * test-inline-math.mjs
 * 行內數學式（inline-math.js）門禁：
 * 1. 單元案例：上下標（含巢狀大括號）、希臘字母與運算子、\text／\mathrm、\frac、\sqrt、\left／\right、函數名、\hat、間距、
 *    不認得的指令、HTML 實體不重複跳脫；金額的「$」不轉換；屬性、<pre>／<script> 與 Mermaid 原始碼不轉換，行內 <code> 照常轉換；
 *    純文字的上下標底線形式、分數的指數、根號的讀屏括號、短式不換行。
 * 2. 全部章節（中英）照互動版正文的組裝順序、靜態頁、術語總表與行話卡片逐一輸出，文字（含行內 <code>）中不得殘留含反斜線或 ^／_ 的「$…$」，
 *    圖表裡的 US$ 金額保持原樣。
 * 3. 印出各來源轉換的片段數。
 * 4. 物理速算器的 28 條公式（formulaHtml）：不得殘留 TeX 記號，每個 \frac 都排成上下兩層。
 */
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { renderInlineMath, inlineMathToText, texToHtml, texToText, formulaHtml } from '../inline-math.js';
import { PHYSICS_CALCULATORS } from '../data/calculators-data.js';
import { CHAPTER_CATALOG, loadAllChapters } from '../data/chapters-data.js';
import { GLOSSARY_DATA, JARGON_DATA } from '../data/glossary-data.js';
import { replaceFigureComments } from '../chapter-figures.js';
import { insertSourcedCharts } from '../sourced-charts.js';
import { insertSectionDiagrams, loadSectionDiagrams } from '../section-diagrams.js';
import { cardify } from '../content-cards.js';
import { renderGlossaryPage } from '../glossary-page.js';
import { buildStaticPages } from './static-pages.mjs';

const inner = html => html.replace(/^<span class="math(?: math-token)?">|<\/span>$/g, '');
const unit = (tex, expected) => assert.equal(inner(texToHtml(tex)), expected, `TeX：${tex}`);
const text = (tex, expected) => assert.equal(texToText(tex), expected, `純文字：${tex}`);

// 1a. 上下標
unit('E_a', '<var>E</var><sub><var>a</var></sub>');
unit('V_{dd}^2', '<var>V</var><sub><var>dd</var></sub><sup>2</sup>');
unit('e^{-A D_0}', '<var>e</var><sup>−<var>A</var> <var>D</var><sub>0</sub></sup>');
unit('x_{\\text{eff}_{n}}', '<var>x</var><sub><span class="math-up">eff</span><sub><var>n</var></sub></sub>');
unit('T^2', '<var>T</var><sup>2</sup>');
unit('350^\\circ\\text{C}', '350°<span class="math-up">C</span>');
// 1b. 希臘字母與運算子
const symbols = {
  sigma: 'σ', lambda: 'λ', mu: 'μ', Delta: 'Δ', alpha: 'α', Omega: 'Ω', gamma: 'γ', theta: 'θ', beta: 'β', xi: 'ξ', rho: 'ρ', chi: 'χ',
  approx: '≈', pm: '±', cdot: '·', ge: '≥', le: '≤', rightarrow: '→', to: '→', propto: '∝', times: '×', gg: '≫', sim: '∼',
  circ: '∘', in: '∈', cdots: '⋯', prod: '∏', langle: '⟨', rangle: '⟩'
};
for (const [name, char] of Object.entries(symbols)) unit(`\\${name}`, char);
// 1c. 直立文字、函數名
unit('0.2\\text{-}0.4\\text{ eV}', '0.2<span class="math-up">-</span>0.4<span class="math-up"> eV</span>');
unit('\\text{good\\_die}', '<span class="math-up">good_die</span>');
unit('L\\,\\mathrm{d}i', '<var>L</var> <span class="math-up">d</span><var>i</var>');
for (const fn of ['exp', 'min', 'max', 'cos']) unit(`\\${fn}`, `<span class="math-up">${fn}</span>`);
// 1d. 分數：簡單的寫成 a/b，複合的加括號
unit('\\frac{\\lambda}{\\text{NA}}', 'λ/<span class="math-up">NA</span>');
text('R = k_1\\frac{\\lambda}{\\text{NA}}', 'R = k₁λ/NA');
text('Y = \\left(\\frac{1-e^{-AD_0}}{AD_0}\\right)^2', 'Y = ((1−e^(−AD₀))/AD₀)²');
text('\\frac{a+b}{c d}', '(a+b)/(c d)');
text('t \\ll \\frac{A^2}{4B}', 't ≪ A²/(4B)');
text('x \\approx \\frac{B}{A}(t+\\tau)', 'x ≈ (B/A)(t+τ)');
text('\\frac{1}{k}\\sum_{j} x', '(1/k)∑_j x');
// 指數作用在整個分數
text('\\frac{a}{b}^2', '(a/b)²');
unit('\\frac{a}{b}^2', '(<var>a</var>/<var>b</var>)<sup>2</sup>');
text('\\frac{a}{b} = c', 'a/b = c');
// 1e. 根號、\left／\right、重音、間距、環境
unit('\\sqrt{WL}', '√<span class="math-radicand"><var>WL</var></span>');
text('1/\\sqrt{N}', '1/√N');
text('\\sqrt{a+b}', '√(a+b)');
// 非簡單的根號內容：畫面只有上劃線，讀屏另念括號
unit('\\sqrt{a+b}', '√<span class="math-radicand"><span class="visually-hidden">(</span><var>a</var>+<var>b</var><span class="visually-hidden">)</span></span>');
text('\\left[ x \\right.', '[ x');
unit('\\hat{y}', '<var>y</var>̂');
text('\\langle x \\rangle', '⟨ x ⟩');
text('10^{-9}\\ \\Omega', '10⁻⁹ Ω');
text('a\\quad b\\!c', 'a bc');
text('\\chi^2_{0.1,2}=4.605', 'χ²_0.1,2=4.605');
// 沒有 Unicode 下標字元時保留「_」，後面緊接英數字時補空白（與 ^ 一致）
text('k_BT', 'k_B T');
text('E_a', 'E_a');
text('E_a/k_BT', 'E_a/k_B T');
text('V_{th}', 'V_th');
text('e^{ab}c', 'e^ab c');
text('R_c', 'R_c');
text('\\begin{aligned} a &= b \\\\ c &= d \\end{aligned}', 'a = b ; c = d');
// 1e-2. 獨立一行的公式：分數上下兩層、括號與次方不拆行、ΔV 緊貼、多條公式分塊
assert.equal(formulaHtml('\\left(\\frac{a}{b}\\right)^2, \\quad \\Delta V'),
  '<div class="math-display" role="math" aria-label="(a/b)², Δ V"><span class="math"><span class="math-keep"><span class="math-fence"><span class="math-frac"><span><var>a</var></span><span><var>b</var></span></span></span><sup>2</sup></span></span><span class="math">Δ<var>V</var></span></div>');
for (const [id, { formulaLatex }] of Object.entries(PHYSICS_CALCULATORS)) {
  const html = formulaHtml(formulaLatex);
  const count = (source, pattern) => (source.match(pattern) || []).length;
  assert.ok(!/[\\{}$^]/.test(html.replace(/ aria-label="[^"]*"/, '').replace(/<[^>]*>/g, '')), `速算器 ${id} 的公式殘留 TeX 記號`);
  assert.equal(count(html, /class="math-frac"/g), count(formulaLatex, /\\frac/g), `速算器 ${id} 的分數未全部排成上下兩層`);
}
// 1f. 不認得的指令保留名稱，不拋錯；不完整輸入也不拋錯
text('\\foo{x}', 'foox');
text('\\frac{a', 'a/');
text('x^', 'x');
// 1g. HTML 實體：來源已是 HTML，輸出不得重複跳脫；原始 < 與 & 要跳脫
assert.equal(renderInlineMath('在 $V_g &lt; 0$ 區段'), '在 <span class="math"><var>V</var><sub><var>g</var></sub> &lt; 0</span> 區段');
assert.equal(renderInlineMath('$k &gt; 3.5$'), '<span class="math"><var>k</var> &gt; 3.5</span>');
assert.ok(!renderInlineMath('$a &amp; b = c$').includes('&amp;amp;'), '&amp; 不得重複跳脫');
assert.equal(inner(texToHtml('a<b')), '<var>a</var>&lt;<var>b</var>');
// 1h. 金額不轉換
const currency = [
  'Revenue (US$ billion)', '營收（US$ thousand）', 'All numbers are in 1000 US$.', 'US$1,000 per wafer',
  '固定教學晶圓成本假設 $12,000 / Model loss metric: $', 'costs $5 to $10 each', '$ thousand', 'Costs assume a fixed $12,000 wafer; the loss metric is $3.2M',
  'US$1 與 $&amp; 測試', 'price $1.5$2'
];
assert.equal(renderInlineMath('$A$ and $5 fee'), '<span class="math math-token"><var>A</var></span> and $5 fee');
assert.equal(inlineMathToText('$A$ and $5 fee'), 'A and $5 fee');
for (const s of currency) {
  assert.equal(renderInlineMath(s), s, `金額不可轉換：${s}`);
  assert.equal(inlineMathToText(s), s, `金額不可轉換（純文字）：${s}`);
}
// 1i. 只轉文字節點：屬性、<pre>（含其中的 <code>）／<script>／<style>／<svg>、Mermaid 原始碼與註解不動；行內 <code> 照常轉換
const untouched = [
  '<pre><code>$x^2$</code></pre>', '<pre class="mermaid">A[$a_b$] --> B</pre>', '<svg><text>$a_b$</text></svg>', '<script>let s = "$a_b$";</script>', '<style>/* $a_b$ */</style>',
  '<div class="mermaid-diagram" data-mermaid="graph LR; A[$a_b$]"></div>', '<a title="$x^2$" href="#x">y</a>', '<!-- $a_b$ -->'
];
for (const s of untouched) assert.equal(renderInlineMath(s), s, `不可轉換：${s}`);
assert.equal(renderInlineMath('<td title="$T^2$">$T^2$</td>'), '<td title="$T^2$"><span class="math math-token"><var>T</var><sup>2</sup></span></td>');
assert.equal(renderInlineMath('<code>ultra-low-$R_c$ contact</code> 與 $b_c$'),
  '<code>ultra-low-<span class="math math-token"><var>R</var><sub><var>c</var></sub></span> contact</code> 與 <span class="math math-token"><var>b</var><sub><var>c</var></sub></span>');
assert.equal(renderInlineMath('<code>US$ 5 與 $5 to $10</code>'), '<code>US$ 5 與 $5 to $10</code>', '行內 <code> 沿用同一套保守分隔規則');
// 1i-2. 不換行：不含空白的短式整段標 math-token；長式不標，可在空白處換行
assert.ok(texToHtml('e^{-AD_0}').startsWith('<span class="math math-token">'));
assert.ok(texToHtml('Y = Y_1 \\times Y_2').startsWith('<span class="math">'));
assert.ok(texToHtml('L\\,\\mathrm{d}i').startsWith('<span class="math">'));
assert.ok(texToHtml('\\text{verylongsubscriptlabel}_{abc}').startsWith('<span class="math">'), '超過 20 字的式子不得整段不換行');
const css = await readFile(new URL('../design-system.css', import.meta.url), 'utf8');
assert.match(css, /\.math :is\(sub, sup\) \{[^}]*white-space: nowrap/, '上下標內容不可換行');
assert.match(css, /\.math\.math-token \{[^}]*white-space: nowrap/, '單一記號的短式不可換行');
// 1j. 分隔規則：同一文字節點；短式要像數學
assert.equal(renderInlineMath('$a <b>b</b> c$'), '$a <b>b</b> c$', '不跨標籤配對');
assert.equal(renderInlineMath('$N$ 與 $B/A$'), '<span class="math math-token"><var>N</var></span> 與 <span class="math math-token"><var>B</var>/<var>A</var></span>');
assert.equal(inlineMathToText('Stacking $N=12$ dies at $98\\%$ yield, $\\$5$ cost'), 'Stacking N=12 dies at 98% yield, $5 cost');
assert.equal(inlineMathToText('… $MTTF \\propto J^{-n}\\exp(E_a/k_BT)$'), '… MTTF ∝ J⁻ⁿexp(E_a/k_B T)');
assert.equal(inlineMathToText('$T^2$ 與 $> 1.5\\text{ nm}$'), 'T² 與 > 1.5 nm');
console.log('[PASS] 行內數學式單元案例：上下標、符號、直立文字、分數、根號、重音、間距、未知指令、實體、金額與不轉換區塊');

// 2. 全站輸出
const escapeHtml = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// 行內 <code> 的文字也要檢查（ch07 英文、ch17 中文的製程名稱裡有數學式）；<pre> 連同其中的 <code> 整段略過
const SKIPPED = /<(pre|script|style|svg|textarea)\b[\s\S]*?<\/\1>/g;
const textNodes = html => html.replace(SKIPPED, '\u0000').replace(/<!--[\s\S]*?-->/g, '\u0000').split(/<[^>]*>|\u0000/);
const LEFTOVER = /\$(?!\s)[^$]*?(?:\\[A-Za-z]|[\^_])[^$]*?\$/;
const mathCount = html => (html.match(/<span class="math(?: math-token)?">/g) || []).length;
const counts = {};
const failures = [];
function check(label, group, before, after) {
  counts[group] = (counts[group] || 0) + mathCount(after);
  for (const node of textNodes(after)) {
    const m = node.match(LEFTOVER);
    if (m) failures.push(`${label}：${m[0].slice(0, 80)}`);
  }
  const usd = s => (s.match(/US\$/g) || []).length;
  assert.equal(usd(after), usd(before), `${label} 的 US$ 金額數量須不變`);
}

const chapters = await loadAllChapters();
let usdChecked = 0;
for (const chapter of chapters) {
  const { specs, pictorials } = await loadSectionDiagrams(chapter.id);
  for (const lang of ['zh', 'en']) {
    const source = lang === 'en' ? (chapter.contentHtmlEn || chapter.contentHtml) : chapter.contentHtml;
    // 與 app.js loadChapter 相同的組裝順序，最後才轉數學式
    const body = cardify(insertSectionDiagrams(insertSourcedCharts(replaceFigureComments(source, chapter.id), chapter.id, lang), chapter.id, lang, specs, pictorials));
    const rendered = renderInlineMath(body);
    check(`互動版 ${chapter.id}（${lang}）`, '互動版章節', body, rendered);
    usdChecked += (rendered.match(/US\$/g) || []).length;
    for (const phrase of ['US$ billion', 'US$ thousand', '1000 US$']) {
      if (body.includes(phrase)) assert.ok(rendered.includes(phrase), `${chapter.id}（${lang}）圖表單位「${phrase}」須保持原樣`);
    }
  }
}
assert.ok(usdChecked > 0, '須實際檢查到圖表裡的 US$ 金額');
assert.equal(chapters.length, CHAPTER_CATALOG.length);

for (const page of await buildStaticPages()) {
  const body = page.html.slice(page.html.indexOf('<main'));
  check(`靜態頁 ${page.lang}/${page.slug}`, page.slug === 'glossary' ? '靜態頁術語總表' : '靜態頁', body, body);
  const description = page.html.match(/<meta name="description" content="([^"]*)"/)[1];
  assert.ok(!/\$[^$]*[\\^_][^$]*\$/.test(description), `靜態頁 ${page.lang}/${page.slug} 的描述不得殘留 TeX`);
}
for (const lang of ['zh', 'en']) {
  const html = renderGlossaryPage(lang);
  check(`術語總表（${lang}）`, '互動版術語總表', html, html);
}
for (const lang of ['zh', 'en']) {
  const isEn = lang === 'en';
  // 與 app.js renderJargonList 相同：術語說明與行話意義、例句都先跳脫再轉數學式
  const fields = [
    ...GLOSSARY_DATA.map(g => (isEn ? (g.descEn || g.desc) : (g.descZh || g.desc))),
    ...JARGON_DATA.flatMap(j => [isEn ? (j.meaningEn || j.meaningZh) : (j.meaningZh || j.meaning), isEn ? (j.exampleEn || j.exampleZh) : (j.exampleZh || j.example)])
  ].filter(Boolean);
  for (const field of fields) {
    const before = escapeHtml(field);
    check(`術語與行話卡片（${lang}）`, '術語與行話卡片', before, renderInlineMath(before));
  }
}

assert.deepEqual(failures, [], `仍有未轉換的數學片段：\n${failures.join('\n')}`);
console.log(`[PASS] 全站文字無殘留 TeX 片段，圖表 US$ 金額 ${usdChecked} 處保持原樣；轉換片段數：${Object.entries(counts).map(([k, v]) => `${k} ${v}`).join('、')}`);
