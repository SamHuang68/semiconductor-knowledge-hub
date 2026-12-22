/**
 * inline-math.js
 * 正文、術語與行話裡以單一「$」包住的 TeX 片段，在顯示時轉成可讀的數學式；資料本身不改（章節正文與檢索全文受雜湊基準鎖定）。
 * 不依賴任何套件，瀏覽器與 Node 共用：
 *   renderInlineMath(html)   HTML 字串 → 只轉文字節點裡的片段（含行內 <code>），標籤屬性與 <pre>／<script>／<style>／<svg>／<textarea> 內容不動
 *   inlineMathToText(text)   純文字（搜尋摘要）→ 去掉「$」、指令改成 Unicode，不含 HTML
 *   texToHtml(tex)／texToText(tex)  單一片段（不含「$」）
 *   formulaHtml(tex)         獨立一行的公式（物理速算器）：分數排成上下兩層，括號隨高度放大；以「,」或「;」加 \quad 隔開的多條公式各成一塊
 * 支援的 TeX 子集：上下標、希臘字母與常用運算子、\text／\mathrm、\frac（行內 a/b）、\sqrt、\left／\right、函數名、重音、間距。
 * 不認得的指令保留名稱（去掉反斜線），不拋錯。
 */

const SYMBOLS = {
  alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ϵ', varepsilon: 'ε', zeta: 'ζ', eta: 'η', theta: 'θ', vartheta: 'ϑ',
  iota: 'ι', kappa: 'κ', lambda: 'λ', mu: 'μ', nu: 'ν', xi: 'ξ', pi: 'π', rho: 'ρ', sigma: 'σ', tau: 'τ', upsilon: 'υ',
  phi: 'ϕ', varphi: 'φ', chi: 'χ', psi: 'ψ', omega: 'ω',
  Gamma: 'Γ', Delta: 'Δ', Theta: 'Θ', Lambda: 'Λ', Xi: 'Ξ', Pi: 'Π', Sigma: 'Σ', Phi: 'Φ', Psi: 'Ψ', Omega: 'Ω',
  approx: '≈', pm: '±', mp: '∓', cdot: '·', times: '×', div: '÷', ast: '∗', star: '⋆',
  ge: '≥', geq: '≥', le: '≤', leq: '≤', ne: '≠', neq: '≠', equiv: '≡', sim: '∼', simeq: '≃', cong: '≅', propto: '∝',
  gg: '≫', ll: '≪', in: '∈', notin: '∉', subset: '⊂', cup: '∪', cap: '∩', perp: '⊥', parallel: '∥', angle: '∠',
  to: '→', rightarrow: '→', leftarrow: '←', leftrightarrow: '↔', Rightarrow: '⇒', Leftarrow: '⇐', Leftrightarrow: '⇔',
  implies: '⟹', iff: '⟺', uparrow: '↑', downarrow: '↓', mapsto: '↦',
  infty: '∞', partial: '∂', nabla: '∇', hbar: 'ℏ', ell: 'ℓ', prime: '′', circ: '∘', degree: '°', bullet: '•',
  cdots: '⋯', ldots: '…', dots: '…', vdots: '⋮', forall: '∀', exists: '∃', neg: '¬', land: '∧', lor: '∨',
  sum: '∑', prod: '∏', int: '∫', oint: '∮', langle: '⟨', rangle: '⟩', lfloor: '⌊', rfloor: '⌋', lceil: '⌈', rceil: '⌉',
  vert: '|', Vert: '‖', mid: '|', AA: 'Å'
};
const FUNCTIONS = new Set(['exp', 'ln', 'log', 'lg', 'min', 'max', 'sin', 'cos', 'tan', 'cot', 'sinh', 'cosh', 'tanh', 'coth',
  'arcsin', 'arccos', 'arctan', 'lim', 'det', 'arg', 'sup', 'inf', 'Pr', 'erf', 'erfc', 'sgn', 'deg', 'mod', 'gcd']);
const SPACES = { ',': ' ', ':': ' ', ';': ' ', ' ': ' ', '!': '', quad: ' ', qquad: '  ', enspace: ' ', thinspace: ' ' };
const UPRIGHT = new Set(['text', 'textrm', 'textnormal', 'mathrm', 'operatorname', 'textit', 'mathit', 'mathsf', 'textsf', 'mathtt', 'texttt', 'mathcal', 'mathbb', 'mathfrak', 'mbox']);
const BOLD = new Set(['mathbf', 'textbf', 'boldsymbol', 'bm']);
const ACCENTS = { hat: '̂', widehat: '̂', bar: '̅', overline: '̅', tilde: '̃', widetilde: '̃', vec: '⃗', dot: '̇', ddot: '̈', check: '̌' };
// 只取內容、不加任何記號的分組指令（\underbrace 的說明文字由後面的下標顯示）
const PASS = new Set(['underbrace', 'overbrace', 'displaystyle', 'textstyle', 'scriptstyle', 'big', 'Big', 'bigg', 'Bigg', 'bigl', 'bigr', 'Bigl', 'Bigr', 'biggl', 'biggr', 'limits', 'nolimits']);
const ESCAPED = { '%': '%', _: '_', '&': '&', '$': '$', '#': '#', '{': '{', '}': '}', '|': '‖' };
const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '+': '⁺', '-': '⁻', '−': '⁻', '=': '⁼', '(': '⁽', ')': '⁾', n: 'ⁿ', i: 'ⁱ', T: 'ᵀ' };
const SUB = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉', '+': '₊', '-': '₋', '−': '₋', '=': '₌', '(': '₍', ')': '₎' };

const escapeHtml = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ENTITIES = { lt: '<', gt: '>', amp: '&', quot: '"', apos: "'", nbsp: ' ' };
export function decodeEntities(s) {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (all, name) => {
    if (name[0] === '#') return String.fromCodePoint(name[1] === 'x' || name[1] === 'X' ? parseInt(name.slice(2), 16) : Number(name.slice(1)));
    return ENTITIES[name.toLowerCase()] ?? all;
  });
}

// 每個節點同時產生 HTML 與純文字；純文字也用來判斷 \frac 的分子分母是否需要括號。
const node = (html, text) => ({ html, text });
const plain = t => node(escapeHtml(t), t);
const join = parts => node(parts.map(p => p.html).join(''), parts.map(p => p.text).join(''));
// 單一數字或單一符號（可帶上下標）才算簡單；「4B」「2kT」這類係數乘積要加括號，A²/4B 才不會被讀成 (A²/4)B
const isSimple = text => {
  const bare = text.replace(/[̀-ͯ⃗]/g, '');
  return /^[\p{L}\p{N}.,°′'∞]*$/u.test(bare) && !/[0-9.]\p{L}/u.test(bare);
};
// 分數後面緊接著乘上的項（括號、變數、希臘字母、函數、另一個分數）時，整個分數加括號：B/A(t+τ) 會被誤讀
const OPERATORS = new Set(['approx', 'pm', 'mp', 'cdot', 'times', 'div', 'ast', 'star', 'ge', 'geq', 'le', 'leq', 'ne', 'neq', 'equiv', 'sim', 'simeq',
  'cong', 'propto', 'gg', 'll', 'in', 'notin', 'subset', 'cup', 'cap', 'perp', 'parallel', 'to', 'rightarrow', 'leftarrow', 'leftrightarrow',
  'Rightarrow', 'Leftarrow', 'Leftrightarrow', 'implies', 'iff', 'mapsto', 'mid', 'vert', 'quad', 'qquad', 'right', 'end', 'xrightarrow', 'xleftarrow', 'cdots', 'ldots', 'dots']);
const wrapParens = n => (isSimple(n.text) ? n : join([plain('('), n, plain(')')]));
// 沒有對應 Unicode 字元的上下標寫成 ^x／_x（k_BT → k_B T）；open 表示後面緊接英數字時要補空白
const script = (chars, text, mark) => {
  const mapped = [...text].map(c => chars[c]);
  if (mapped.every(Boolean)) return { text: mapped.join(''), open: false };
  return isSimple(text) ? { text: `${mark}${text}`, open: true } : { text: `${mark}(${text})`, open: false };
};
// 只給讀屏念的文字（沿用 styles.css 的 .visually-hidden）：根號內容非簡單式時補上括號
const srOnly = t => `<span class="visually-hidden">${t}</span>`;
// 獨立公式裡不可拆成兩行的組合：函數名與括號、括號與次方
const keep = parts => { const all = join(parts); return node(`<span class="math-keep">${all.html}</span>`, all.text); };

class Parser {
  constructor(src, display = false) { this.src = src; this.i = 0; this.display = display; }
  peek() { return this.src[this.i]; }
  atRight() { return /^\\right(?![a-zA-Z])/.test(this.src.slice(this.i)); }
  // 解析到字串尾或遇到 stop（'}'、']'、'\\right'）為止
  parseSeq(stop) {
    const parts = [];
    while (this.i < this.src.length && this.peek() !== stop && !(stop === '\\right' && this.atRight())) {
      const atom = this.parseAtom();
      if (!atom) continue;
      if (parts.at(-1)?.open && /^[\p{L}\p{N}]/u.test(atom.text)) parts.push(node('', ' '));
      parts.push(atom);
    }
    return join(parts);
  }
  parseGroup() { // 目前在 '{'
    this.i++;
    const inner = this.parseSeq('}');
    if (this.peek() === '}') this.i++;
    return inner;
  }
  skipSpaces() { while (/\s/.test(this.peek() || '')) this.i++; }
  followedByFactor() {
    const rest = this.src.slice(this.i).trimStart();
    if (/^[(\[A-Za-z0-9]/.test(rest)) return true;
    const cmd = /^\\([a-zA-Z]+)/.exec(rest);
    return Boolean(cmd) && !OPERATORS.has(cmd[1]) && !(cmd[1] in SPACES);
  }
  parseArg() {
    this.skipSpaces();
    const c = this.peek();
    if (c === undefined) return plain('');
    if (c === '{') return this.parseGroup();
    return this.parseAtom(true) || plain('');
  }
  // \text 類指令的引數：照字面輸出，只處理跳脫字元與間距
  parseTextArg() {
    this.skipSpaces();
    if (this.peek() !== '{') return this.parseArg();
    this.i++;
    let depth = 0;
    let out = '';
    while (this.i < this.src.length) {
      const c = this.src[this.i++];
      if (c === '}' && depth === 0) break;
      if (c === '{') { depth++; continue; }
      if (c === '}') { depth--; continue; }
      if (c === '\\') {
        const next = this.src[this.i];
        if (next in ESCAPED || next === '\\') { out += next === '\\' ? ' ' : ESCAPED[next]; this.i++; continue; }
        if (next in SPACES) { out += SPACES[next] || ''; this.i++; continue; }
        const m = /^[a-zA-Z]+/.exec(this.src.slice(this.i));
        if (m) { this.i += m[0].length; out += SYMBOLS[m[0]] ?? m[0]; continue; }
        continue;
      }
      out += c === '~' ? ' ' : c;
    }
    return plain(out);
  }
  parseScript(mark) {
    this.skipSpaces();
    // ^\circ 與 ^{\circ} 是角度／溫度的度
    if (mark === '^' && /^(\\circ|\{\\circ\})/.test(this.src.slice(this.i))) {
      this.i += this.src[this.i] === '{' ? 7 : 5;
      return plain('°');
    }
    const arg = this.parseArg();
    const tag = mark === '^' ? 'sup' : 'sub';
    const { text, open } = script(mark === '^' ? SUP : SUB, arg.text, mark);
    return { html: `<${tag}>${arg.html}</${tag}>`, text, open };
  }
  parseAtom(single = false) {
    const c = this.src[this.i];
    if (c === '\\') return this.parseCommand();
    if (c === '{') return this.parseGroup();
    this.i++;
    if (c === '^' || c === '_') return this.parseScript(c);
    if (c === '}') return null; // 多出來的右括號
    if (c === '&') return null; // aligned／cases 的對齊記號
    if (c === '~') return plain(' ');
    if (/\s/.test(c)) {
      while (/\s/.test(this.peek() || '')) this.i++;
      return single ? this.parseAtom(true) : plain(' ');
    }
    if (c === '-') return plain('−');
    if (c === "'") return plain('′');
    if (/[A-Za-z]/.test(c)) {
      if (single) return node(`<var>${c}</var>`, c);
      let run = c;
      while (/[A-Za-z]/.test(this.peek() || '')) run += this.src[this.i++];
      return node(`<var>${run}</var>`, run);
    }
    return plain(c);
  }
  parseCommand() {
    this.i++; // 反斜線
    const ch = this.peek();
    if (ch === undefined) return plain('');
    if (ch === '\\') { this.i++; return node('<br>', '; '); }
    if (ch in SPACES) { this.i++; return plain(SPACES[ch]); }
    if (ch in ESCAPED) { this.i++; return plain(ESCAPED[ch]); }
    const m = /^[a-zA-Z]+/.exec(this.src.slice(this.i));
    if (!m) { this.i++; return plain(ch); }
    const name = m[0];
    this.i += name.length;
    if (this.display && name === 'Delta') this.skipSpaces(); // ΔV 的 Δ 緊貼後面的變數
    if (name in SYMBOLS) return plain(SYMBOLS[name]);
    if (name in SPACES) return plain(SPACES[name]);
    if (FUNCTIONS.has(name)) {
      const fn = node(`<span class="math-up">${name}</span>`, name);
      return this.display && /^\\left(?![a-zA-Z])/.test(this.src.slice(this.i)) ? keep([fn, this.parseCommand()]) : fn;
    }
    if (UPRIGHT.has(name)) {
      const arg = this.parseTextArg();
      return node(`<span class="math-up">${arg.html}</span>`, arg.text);
    }
    if (BOLD.has(name)) {
      const arg = this.parseArg();
      return node(`<b>${arg.html}</b>`, arg.text);
    }
    if (name in ACCENTS) {
      const arg = this.parseArg();
      return node(`${arg.html}${ACCENTS[name]}`, `${arg.text}${ACCENTS[name]}`);
    }
    if (PASS.has(name)) return this.peek() === '{' || /\s/.test(this.peek() || '') ? this.parseArg() : plain('');
    switch (name) {
      case 'frac': case 'dfrac': case 'tfrac': {
        const [top, bottom] = [this.parseArg(), this.parseArg()];
        const frac = join([wrapParens(top), plain('/'), wrapParens(bottom)]);
        if (this.display) return node(`<span class="math-frac"><span>${top.html}</span><span>${bottom.html}</span></span>`, frac.text);
        // 後面接乘項或上標（\frac{a}{b}^2 的指數作用在整個分數）時加括號
        const powered = this.src.slice(this.i).trimStart().startsWith('^');
        return powered || this.followedByFactor() ? join([plain('('), frac, plain(')')]) : frac;
      }
      case 'binom': {
        const n = this.parseArg();
        const k = this.parseArg();
        return join([plain('C('), n, plain(', '), k, plain(')')]);
      }
      case 'sqrt': {
        let index = null;
        if (this.peek() === '[') { this.i++; index = this.parseSeq(']'); this.i++; }
        const arg = this.parseArg();
        const simple = isSimple(arg.text);
        const radicand = simple ? arg.html : `${srOnly('(')}${arg.html}${srOnly(')')}`;
        const radical = node(`√<span class="math-radicand">${radicand}</span>`, simple ? `√${arg.text}` : `√(${arg.text})`);
        return index ? join([node(`<sup>${index.html}</sup>`, index.text), radical]) : radical;
      }
      case 'left': case 'right': case 'middle': {
        this.skipSpaces();
        if (this.peek() === '.') { this.i++; return plain(''); }
        const delimiter = this.parseAtom(true) || plain('');
        if (!this.display || name !== 'left') return delimiter;
        const inner = this.parseSeq('\\right');
        const close = this.atRight() ? this.parseCommand() : plain('');
        const pair = delimiter.text + close.text;
        const whole = join([delimiter, inner, close]);
        // 括號裡有上下兩層的分數時，括號改由樣式畫成同高
        if (!inner.html.includes('math-frac') || (pair !== '()' && pair !== '[]')) return whole;
        const fence = node(`<span class="math-fence${pair === '[]' ? ' is-square' : ''}">${inner.html.trim()}</span>`, whole.text);
        return this.peek() === '^' ? keep([fence, this.parseAtom()]) : fence;
      }
      case 'begin': case 'end': // aligned、cases 等環境只留內容，換行由 \\ 處理
        this.parseTextArg();
        return plain(name === 'end' ? '' : ' ');
      case 'xrightarrow': case 'xleftarrow': {
        const label = this.parseArg();
        return join([plain(name === 'xrightarrow' ? '→' : '←'), node(`<sup>${label.html}</sup>`, `(${label.text})`)]);
      }
      case 'not': {
        const arg = this.parseArg();
        return node(`${arg.html}̸`, `${arg.text}̸`);
      }
      default:
        return plain(name); // 不認得的指令：保留名稱
    }
  }
}

// 不含空白的短式（e^{-AD_0}、B/A）是單一記號，整段不換行；長式照常在空白處換行，320 px 也不會溢出
const TOKEN_MAX = 20;
export function texToHtml(tex) {
  const source = decodeEntities(tex);
  const { html, text } = new Parser(source).parseSeq();
  const token = !/\s|\\[,:; ]|\\q?quad/.test(source.trim()) && text.trim().length <= TOKEN_MAX;
  return `<span class="math${token ? ' math-token' : ''}">${html.trim()}</span>`;
}

export function formulaHtml(tex) {
  const parts = decodeEntities(tex).split(/\s*[,;]\s*\\quad\s*/).map(part => `<span class="math">${new Parser(part, true).parseSeq().html.trim()}</span>`);
  return `<div class="math-display" role="math" aria-label="${escapeHtml(texToText(tex))}">${parts.join('')}</div>`;
}

export function texToText(tex) {
  return new Parser(decodeEntities(tex)).parseSeq().text.replace(/\s+/g, ' ').trim();
}

/**
 * 找出一段文字（單一文字節點、未跨標籤）裡的數學片段。保守規則，避免把金額當成數學：
 * - 開頭「$」前面不是英數字或反斜線（排除 US$、\$），後面不是空白或「$」（排除「$ thousand」）；
 * - 結尾「$」是下一個未跳脫的「$」，前面不是空白，後面不是數字（排除「$5 to $10」這類）；
 * - 內容像數學：含反斜線、^、_、=，或是 16 字以內、只有英數字與運算符號的短式（$N$、$B/A$、$(x,y)$、$k &gt; 3.5$）。
 * 開頭配不到合格結尾時放棄這個「$」，從下一個「$」重新找。
 */
const OPEN_BAD_BEFORE = /[A-Za-z0-9\\]/;
const looksLikeMath = raw => {
  const text = decodeEntities(raw);
  if (/[\\^_=]/.test(text)) return true;
  return text.length <= 16 && /^[A-Za-z0-9\s+\-*/().,:;<>|'!]+$/.test(text) && !/[A-Za-z]{5,}/.test(text);
};
function replaceFragments(text, convert) {
  let out = '';
  let last = 0;
  let i = text.indexOf('$');
  while (i >= 0) {
    const prev = text[i - 1] || '';
    const next = text[i + 1] || '';
    if (!OPEN_BAD_BEFORE.test(prev) && next && !/[\s$]/.test(next)) {
      let j = i + 1;
      while ((j = text.indexOf('$', j)) >= 0 && text[j - 1] === '\\') j++;
      if (j < 0) break;
      const inner = text.slice(i + 1, j);
      if (!/\s/.test(text[j - 1]) && !/[0-9]/.test(text[j + 1] || '') && inner.length <= 600 && looksLikeMath(inner)) {
        out += text.slice(last, i) + convert(inner);
        last = j + 1;
        i = text.indexOf('$', last);
        continue;
      }
      i = j; // 這個開頭不成立；結尾的「$」本身可能是下一段的開頭
      continue;
    }
    i = text.indexOf('$', i + 1);
  }
  return out + text.slice(last);
}

export function inlineMathToText(text) {
  const source = String(text ?? '');
  return source.includes('$') ? replaceFragments(source, texToText) : source;
}

// 不轉換的元素：程式碼區塊與 Mermaid 原始碼（靜態頁放在 <pre>）、腳本、樣式與 SVG。
// 行內 <code> 照常轉換（正文用它標示製程名稱，裡面也有數學式）；<pre> 裡的 <code> 仍因 <pre> 不轉換。
const SKIP = new Set(['pre', 'script', 'style', 'textarea', 'svg', 'kbd', 'samp']);
const TOKEN = /<!--[\s\S]*?-->|<\/?([A-Za-z][\w:-]*)\b(?:[^>"']|"[^"]*"|'[^']*')*>/g;

export function renderInlineMath(html) {
  const source = String(html ?? '');
  if (!source.includes('$')) return source;
  let out = '';
  let last = 0;
  let skipDepth = 0;
  const text = chunk => (skipDepth || !chunk.includes('$') ? chunk : replaceFragments(chunk, texToHtml));
  for (const m of source.matchAll(TOKEN)) {
    out += text(source.slice(last, m.index)) + m[0];
    last = m.index + m[0].length;
    const name = (m[1] || '').toLowerCase();
    if (!SKIP.has(name) || m[0].endsWith('/>')) continue;
    if (m[0][1] === '/') skipDepth = Math.max(0, skipDepth - 1);
    else skipDepth++;
  }
  return out + text(source.slice(last));
}
