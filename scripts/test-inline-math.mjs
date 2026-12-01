/**
 * test-inline-math.mjs
 * 行內數學式（inline-math.js）門禁：
 * 1. 單元案例：上下標（含巢狀大括號）、希臘字母與運算子、\text／\mathrm、\frac、\sqrt、\left／\right、函數名、\hat、間距、
 *    不認得的指令、HTML 實體不重複跳脫；金額的「$」不轉換；屬性、<code>／<pre>／<script> 與 Mermaid 原始碼不轉換。
 * 2. 全部章節（中英）照互動版正文的組裝順序、靜態頁、術語總表與行話卡片逐一輸出，文字中不得殘留含反斜線或 ^／_ 的「$…$」，
 *    圖表裡的 US$ 金額保持原樣。
 * 3. 印出各來源轉換的片段數。
 */
import assert from 'node:assert/strict';
import { renderInlineMath, inlineMathToText, texToHtml, texToText } from '../inline-math.js';
import { CHAPTER_CATALOG, loadAllChapters } from '../data/chapters-data.js';
import { GLOSSARY_DATA, JARGON_DATA } from '../data/glossary-data.js';
import { replaceFigureComments } from '../chapter-figures.js';
import { insertSourcedCharts } from '../sourced-charts.js';
import { insertSectionDiagrams, loadSectionDiagrams } from '../section-diagrams.js';
import { cardify } from '../content-cards.js';
import { renderGlossaryPage } from '../glossary-page.js';
import { buildStaticPages } from './static-pages.mjs';

const inner = html => html.replace(/^<span class="math">|<\/span>$/g, '');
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
text('\\frac{1}{k}\\sum_{j} x', '(1/k)∑j x');
// 1e. 根號、\left／\right、重音、間距、環境
unit('\\sqrt{WL}', '√<span class="math-radicand"><var>WL</var></span>');
text('1/\\sqrt{N}', '1/√N');
text('\\sqrt{a+b}', '√(a+b)');
text('\\left[ x \\right.', '[ x');
unit('\\hat{y}', '<var>y</var>̂');
text('\\langle x \\rangle', '⟨ x ⟩');
text('10^{-9}\\ \\Omega', '10⁻⁹ Ω');
text('a\\quad b\\!c', 'a bc');
text('\\chi^2_{0.1,2}=4.605', 'χ²0.1,2=4.605');
text('\\begin{aligned} a &= b \\\\ c &= d \\end{aligned}', 'a = b ; c = d');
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
for (const s of currency) {
  assert.equal(renderInlineMath(s), s, `金額不可轉換：${s}`);
  assert.equal(inlineMathToText(s), s, `金額不可轉換（純文字）：${s}`);
}
// 1i. 只轉文字節點：屬性、<code>／<pre>／<script>／<style>、Mermaid 原始碼與註解不動
const untouched = [
  '<code>$x^2$</code>', '<pre class="mermaid">A[$a_b$] --> B</pre>', '<script>let s = "$a_b$";</script>', '<style>/* $a_b$ */</style>',
  '<div class="mermaid-diagram" data-mermaid="graph LR; A[$a_b$]"></div>', '<a title="$x^2$" href="#x">y</a>', '<!-- $a_b$ -->'
];
for (const s of untouched) assert.equal(renderInlineMath(s), s, `不可轉換：${s}`);
assert.equal(renderInlineMath('<td title="$T^2$">$T^2$</td>'), '<td title="$T^2$"><span class="math"><var>T</var><sup>2</sup></span></td>');
assert.equal(renderInlineMath('<code>$a$</code> 與 $b_c$'), '<code>$a$</code> 與 <span class="math"><var>b</var><sub><var>c</var></sub></span>');
// 1j. 分隔規則：同一文字節點；短式要像數學
assert.equal(renderInlineMath('$a <b>b</b> c$'), '$a <b>b</b> c$', '不跨標籤配對');
assert.equal(renderInlineMath('$N$ 與 $B/A$'), '<span class="math"><var>N</var></span> 與 <span class="math"><var>B</var>/<var>A</var></span>');
assert.equal(inlineMathToText('Stacking $N=12$ dies at $98\\%$ yield, $\\$5$ cost'), 'Stacking N=12 dies at 98% yield, $5 cost');
assert.equal(inlineMathToText('… $MTTF \\propto J^{-n}\\exp(E_a/k_BT)$'), '… MTTF ∝ J⁻ⁿexp(Ea/kBT)');
assert.equal(inlineMathToText('$T^2$ 與 $> 1.5\\text{ nm}$'), 'T² 與 > 1.5 nm');
console.log('[PASS] 行內數學式單元案例：上下標、符號、直立文字、分數、根號、重音、間距、未知指令、實體、金額與不轉換區塊');

// 2. 全站輸出
const escapeHtml = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const SKIPPED = /<(code|pre|script|style|svg|textarea)\b[\s\S]*?<\/\1>/g;
const textNodes = html => html.replace(SKIPPED, '\u0000').replace(/<!--[\s\S]*?-->/g, '\u0000').split(/<[^>]*>|\u0000/);
const LEFTOVER = /\$(?!\s)[^$]*?(?:\\[A-Za-z]|[\^_])[^$]*?\$/;
const mathCount = html => (html.match(/<span class="math">/g) || []).length;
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
