/**
 * sync-static-shell.mjs
 * index.html 的靜態文字（帶 data-i18n* 的元素）預設寫成英文，與站台預設語言（en）一致。
 * 原本靜態文字是中文，載入後 app.js 才換成英文，標題與按鈕寬度改變造成首頁版面位移（CLS）。
 * 英文來源只有 app.js 的 I18N.en 一份；本腳本把它寫進 index.html，或檢查兩者是否一致。
 *
 * 用法：node scripts/sync-static-shell.mjs --write   重寫 index.html
 *       node scripts/sync-static-shell.mjs --check   不一致就以非零狀態結束（npm run verify 會呼叫）
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = new URL('..', import.meta.url);
const INDEX = fileURLToPath(new URL('index.html', ROOT));

export function readI18n() {
  const source = readFileSync(fileURLToPath(new URL('app.js', ROOT)), 'utf8');
  const start = source.indexOf('const I18N = {');
  const end = source.indexOf('\n  };', start);
  if (start < 0 || end < 0) throw new Error('app.js 找不到 I18N');
  return Function(`"use strict"; return (${source.slice(start + 'const I18N = '.length, end + 5).replace(/;\s*$/, '')})`)();
}

const ATTRS = { 'data-i18n-title': 'title', 'data-i18n-aria': 'aria-label', 'data-i18n-placeholder': 'placeholder', 'data-i18n-alt': 'alt' };
const escAttr = v => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const VOID = new Set(['input', 'img', 'br', 'hr', 'meta', 'link']);

function setAttr(tag, name, value) {
  const re = new RegExp(`(\\s${name}=)("[^"]*")`);
  if (re.test(tag)) return tag.replace(re, (_, a) => `${a}"${escAttr(value)}"`);
  return tag.replace(/(\s*\/?>)$/, ` ${name}="${escAttr(value)}"$1`);
}

// 找到與 openEnd 位置開始的元素相配的結尾標籤位置
function closeIndex(html, name, from) {
  const re = new RegExp(`<(/?)${name}(?=[\\s>/])[^>]*>`, 'gi');
  re.lastIndex = from;
  let depth = 1;
  for (let m; (m = re.exec(html));) {
    depth += m[1] ? -1 : 1;
    if (depth === 0) return m.index;
  }
  return -1;
}

export function renderShell(html, en) {
  let out = '';
  let pos = 0;
  const open = /<([a-zA-Z][\w-]*)(\s[^<>]*?data-i18n[^<>]*?)>/g;
  for (let m; (m = open.exec(html));) {
    const [full, name] = m;
    let tag = full;
    for (const [dataAttr, attr] of Object.entries(ATTRS)) {
      const key = tag.match(new RegExp(`\\s${dataAttr}="([^"]+)"`))?.[1];
      if (key && en[key] !== undefined) tag = setAttr(tag, attr, en[key]);
    }
    const key = tag.match(/\sdata-i18n="([^"]+)"/)?.[1];
    out += html.slice(pos, m.index);
    if (key && en[key] !== undefined && !VOID.has(name.toLowerCase())) {
      const innerStart = m.index + full.length;
      const innerEnd = closeIndex(html, name, innerStart);
      if (innerEnd < 0) throw new Error(`找不到 </${name}>（data-i18n="${key}"）`);
      out += tag + en[key];
      pos = innerEnd;
      open.lastIndex = innerEnd;
    } else {
      out += tag;
      pos = m.index + full.length;
    }
  }
  return out + html.slice(pos);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const mode = process.argv[2];
  const html = readFileSync(INDEX, 'utf8');
  const next = renderShell(html, readI18n().en);
  if (mode === '--write') {
    writeFileSync(INDEX, next);
    console.log(next === html ? '[PASS] index.html 靜態文字已是英文預設' : '[DONE] 已把 index.html 靜態文字改寫為 I18N.en');
  } else if (mode === '--check') {
    if (next !== html) { console.error('[FAIL] index.html 靜態文字與 app.js I18N.en 不一致，請執行 node scripts/sync-static-shell.mjs --write'); process.exit(1); }
    console.log('[PASS] index.html 靜態文字與 I18N.en 一致（預設英文，首頁不因語言換字而位移）');
  } else { console.error('用法：--write 或 --check'); process.exit(2); }
}
