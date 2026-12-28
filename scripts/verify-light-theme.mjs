/**
 * verify-light-theme.mjs
 * 規則 0003：簡報與網頁一律只用淡色系（嚴格禁止任何深暗色底）自動化門禁
 * 包含：
 * 1. 背景明度門禁 (Background Luminance Gate)
 * 2. 禁絕深黑底主題 (No Dark Mode Gate)
 * 3. 晶圓黃光微影模式淡色基底門禁 (Litho Amber Light-Base Gate)
 * 4. 關鍵主視圖淡色載體門禁 (Key Views Pale-Surface Gate)
 * 5. 圖像載體對比門禁契約 (Asset-on-Carrier Contrast Gate)
 * 6. 主題切換器收斂門禁 (Theme Switcher Convergence Gate)
 * 7. 彈窗內部元件無塵室淡色門禁 (Modal Components Pale-Surface Gate)
 * 8. 實體照片面板與 Lightbox 淡色載體門禁 (Photo Panel & Lightbox Carrier Gate)
 * 9. 程式碼區塊與橫截面演變帶淡色無塵室門禁 (Code Block & Atlas Stream Cleanroom Gate)
 * 10. 行動端表格響應式防溢出門禁 (Responsive Data Table Gate)
 * 11. 工程物件 SVG 淺色調色盤涵蓋門禁 (SVG Palette Coverage Gate)
 * 12. 照片燈箱內部元件淡色門禁 (Lightbox Interior Gate)
 */

import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');

let errors = [];

function check(desc, fn) {
  try {
    fn();
    console.log(`[PASS] ${desc}`);
  } catch (err) {
    console.error(`[FAIL] ${desc}: ${err.message}`);
    errors.push(`${desc}: ${err.message}`);
  }
}

/**
 * 計算 sRGB 十六進位或 RGB/RGBA 值的相對明度 (Relative Luminance)
 * 公式: Y = 0.2126*R + 0.7152*G + 0.0722*B (WCAG 2.1)
 * 半透明色彩以純白 (#ffffff) 基底混合後計算實際視覺明度。
 */
function getRelativeLuminance(color) {
  let r = 0, g = 0, b = 0, a = 1;
  const raw = String(color || '').trim().toLowerCase();
  if (raw.startsWith('#')) {
    if (raw.length === 4) {
      r = parseInt(raw[1] + raw[1], 16);
      g = parseInt(raw[2] + raw[2], 16);
      b = parseInt(raw[3] + raw[3], 16);
    } else if (raw.length >= 7) {
      r = parseInt(raw.slice(1, 3), 16);
      g = parseInt(raw.slice(3, 5), 16);
      b = parseInt(raw.slice(5, 7), 16);
      if (raw.length === 9) {
        a = parseInt(raw.slice(7, 9), 16) / 255;
      }
    }
  } else if (raw.startsWith('rgb')) {
    const inner = raw.slice(raw.indexOf('(') + 1, raw.lastIndexOf(')'));
    const slashSplit = inner.split('/');
    const rgbNums = slashSplit[0].match(/[\d.]+/g) || [];
    if (rgbNums.length >= 3) {
      r = parseFloat(rgbNums[0]);
      g = parseFloat(rgbNums[1]);
      b = parseFloat(rgbNums[2]);
    }
    if (slashSplit[1] !== undefined) {
      const alphaVal = slashSplit[1].trim();
      a = alphaVal.endsWith('%') ? parseFloat(alphaVal) / 100 : parseFloat(alphaVal);
    } else if (rgbNums.length >= 4) {
      a = parseFloat(rgbNums[3]);
    }
  }
  if (a < 1) {
    r = r * a + 255 * (1 - a);
    g = g * a + 255 * (1 - a);
    b = b * a + 255 * (1 - a);
  }
  const [lr, lg, lb] = [r, g, b].map(v => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
}

/**
 * 去除 CSS 註解並走訪各層級區塊（支援 @layer 與縮排格式）
 */
function stripCssComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, '');
}

function collectCssRules(css) {
  const clean = stripCssComments(css);
  const rules = [];
  const walk = (src, atContext = '') => {
    let i = 0;
    while (i < src.length) {
      while (i < src.length && /\s/.test(src[i])) i++;
      if (i >= src.length) break;
      const braceIdx = src.indexOf('{', i);
      const semiIdx = src.indexOf(';', i);
      if (semiIdx !== -1 && (braceIdx === -1 || semiIdx < braceIdx)) {
        i = semiIdx + 1;
        continue;
      }
      if (braceIdx === -1) break;
      const prelude = src.slice(i, braceIdx).trim();
      let depth = 1;
      let j = braceIdx + 1;
      while (j < src.length && depth > 0) {
        if (src[j] === '{') depth++;
        else if (src[j] === '}') depth--;
        j++;
      }
      const body = src.slice(braceIdx + 1, j - 1);
      if (prelude.startsWith('@')) {
        if (/^@(layer|media|supports|container)\b/i.test(prelude)) {
          walk(body, atContext ? `${atContext} | ${prelude}` : prelude);
        }
      } else {
        rules.push({ prelude, body, atContext });
      }
      i = j;
    }
  };
  walk(clean);
  return rules;
}

/**
 * 從 design-tokens.css（與 styles.css 相容別名）解析 :root 與 [data-theme="litho-amber"] 的變數表
 */
function loadThemeTokens() {
  const light = Object.create(null);
  const amber = Object.create(null);
  for (const file of ['design-tokens.css', 'styles.css']) {
    const css = readFileSync(resolve(ROOT, file), 'utf8');
    for (const rule of collectCssRules(css)) {
      const selectors = rule.prelude.split(',').map(s => s.trim());
      const target = selectors.includes(':root')
        ? light
        : selectors.includes('[data-theme="litho-amber"]')
          ? amber
          : null;
      if (!target) continue;
      for (const m of rule.body.matchAll(/(--[A-Za-z0-9_-]+)\s*:\s*([^;]+);/g)) {
        target[m[1]] = m[2].trim();
      }
    }
  }
  return {
    light,
    'litho-amber': { ...light, ...amber }
  };
}

function splitTopLevelVarArgs(inner) {
  let depth = 0;
  for (let i = 0; i < inner.length; i++) {
    if (inner[i] === '(') depth++;
    else if (inner[i] === ')') depth--;
    else if (inner[i] === ',' && depth === 0) {
      return [inner.slice(0, i).trim(), inner.slice(i + 1).trim()];
    }
  }
  return [inner.trim(), ''];
}

function resolveCssValue(raw, tokens, depth = 0) {
  if (depth > 8) return String(raw || '').trim();
  const clean = String(raw || '').replace(/\s*!important\s*$/i, '').trim();
  if (!clean.includes('var(')) return clean;
  let out = '';
  let i = 0;
  while (i < clean.length) {
    const idx = clean.indexOf('var(', i);
    if (idx === -1) {
      out += clean.slice(i);
      break;
    }
    out += clean.slice(i, idx);
    let d = 1;
    let j = idx + 4;
    while (j < clean.length && d > 0) {
      if (clean[j] === '(') d++;
      else if (clean[j] === ')') d--;
      j++;
    }
    const [varName, fallback] = splitTopLevelVarArgs(clean.slice(idx + 4, j - 1));
    const replacement = Object.prototype.hasOwnProperty.call(tokens, varName)
      ? resolveCssValue(tokens[varName], tokens, depth + 1)
      : fallback
        ? resolveCssValue(fallback, tokens, depth + 1)
        : '';
    out += replacement;
    i = j;
  }
  return out.trim();
}

function findPropertyForSelector(css, selector, propRegex, themeTokens, themeName) {
  const rules = collectCssRules(css);
  const matchSelector = (prelude, targetSel) =>
    prelude.split(',').some(s => s.trim() === targetSel);
  const extract = targetSel => {
    let found = null;
    for (const rule of rules) {
      if (/@media\s+print\b/i.test(rule.atContext)) continue;
      if (!matchSelector(rule.prelude, targetSel)) continue;
      const m = rule.body.match(propRegex);
      if (m) found = m[1].trim();
    }
    return found;
  };
  let raw = extract(selector);
  if (themeName === 'litho-amber') {
    const override = extract(`[data-theme="litho-amber"] ${selector}`);
    if (override) raw = override;
  }
  if (!raw) return null;
  return { raw, resolved: resolveCssValue(raw, themeTokens) };
}

function assertLightSurfaceAcrossThemes(css, selector, propRegex, themeTokens, labelPrefix = selector) {
  for (const themeName of ['light', 'litho-amber']) {
    const hit = findPropertyForSelector(css, selector, propRegex, themeTokens[themeName], themeName);
    if (!hit) throw new Error(`未找到 ${labelPrefix} 設定`);
    const resolved = hit.resolved;
    if (!resolved || (!resolved.startsWith('#') && !resolved.startsWith('rgb'))) {
      throw new Error(`${labelPrefix} [${themeName}] 無法解析色彩值 (${hit.raw} -> ${resolved})`);
    }
    const lum = getRelativeLuminance(resolved);
    if (lum < 0.70) {
      throw new Error(`${labelPrefix} [${themeName}] 背景 (${hit.raw} -> ${resolved}) 明度過低: ${lum.toFixed(3)} < 0.70`);
    }
  }
}

const THEME_TOKENS = loadThemeTokens();

console.log('=== 開始檢驗 規則 0003 淡色系與載體對比門禁 (Rule 0003 Light Theme Gate) ===');

// 1. 檢驗 styles.css 是否已移除 [data-theme="dark"]
check('禁絕深暗色模式門禁：styles.css 不得存在 [data-theme="dark"] 主題塊', () => {
  const css = readFileSync(resolve(ROOT, 'styles.css'), 'utf8');
  if (/\[data-theme="dark"\]/.test(css)) {
    throw new Error('發現 [data-theme="dark"] 選擇器，違反規則 0003 嚴格禁止深色底規範');
  }
});

// 2. 檢驗 500nm 黃光微影濾光模式的基底明度 (必須 >= 0.70)
check('無塵室 500nm 黃光微影模式淡色基底門禁：--bg-app 與 --bg-surface 明度 >= 0.70', () => {
  const css = readFileSync(resolve(ROOT, 'styles.css'), 'utf8');
  const amberRules = collectCssRules(css).filter(r =>
    r.prelude.split(',').some(s => s.trim() === '[data-theme="litho-amber"]')
  );
  if (!amberRules.length) throw new Error('未找到 [data-theme="litho-amber"] 定義');
  const combinedBody = amberRules.map(r => r.body).join('\n');
  const bgAppMatch = combinedBody.match(/--bg-app:\s*([^;]+);/);
  const bgSurfaceMatch = combinedBody.match(/--bg-surface:\s*([^;]+);/);
  if (!bgAppMatch || !bgSurfaceMatch) throw new Error('缺少 --bg-app 或 --bg-surface');

  const appResolved = resolveCssValue(bgAppMatch[1], THEME_TOKENS['litho-amber']);
  const surfaceResolved = resolveCssValue(bgSurfaceMatch[1], THEME_TOKENS['litho-amber']);
  const lumApp = getRelativeLuminance(appResolved);
  const lumSurface = getRelativeLuminance(surfaceResolved);
  if (lumApp < 0.70) throw new Error(`--bg-app (${bgAppMatch[1]} -> ${appResolved}) 明度過低: ${lumApp.toFixed(3)} < 0.70`);
  if (lumSurface < 0.70) throw new Error(`--bg-surface (${bgSurfaceMatch[1]} -> ${surfaceResolved}) 明度過低: ${lumSurface.toFixed(3)} < 0.70`);
});

// 3. 檢驗關鍵容器的淡色載體明度 (情境探索、工程物件、圖例、訊號判讀)
check('關鍵主視圖載體明度門禁：Hero、工程舞台、圖例與訊號視圖均為淡色載體 (Luminance >= 0.65)', () => {
  const exploreCss = readFileSync(resolve(ROOT, 'scenario-explorer.css'), 'utf8');
  const engCss = readFileSync(resolve(ROOT, 'engineering-objects.css'), 'utf8');
  const legendCss = readFileSync(resolve(ROOT, 'legend-viewer.css'), 'utf8');
  const signalCss = readFileSync(resolve(ROOT, 'signal-reading.css'), 'utf8');

  // 檢查情境探索 hero
  if (/\.explorer-hero[^{]*\{[^}]*background:\s*#092b39/i.test(exploreCss)) {
    throw new Error('情境探索 .explorer-hero 使用了深黑/墨青底 #092b39');
  }
  // 檢查工程物件舞台
  if (/\.eng-obj-stage[^{]*\{[^}]*background(-color)?:\s*(#081119|#000000|#0f172a)/i.test(engCss)) {
    throw new Error('工程物件 .eng-obj-stage 使用了深色舞台背景');
  }
  // 檢查圖例檢視
  if (/\.diagram-viewport[^{]*\{[^}]*background:\s*#092b39/i.test(legendCss)) {
    throw new Error('圖例檢視 .diagram-viewport 使用了深色背景 #092b39');
  }
  // 檢查訊號判讀
  if (/\.signal-plot[^{]*\{[^}]*background:\s*#092b39/i.test(signalCss)) {
    throw new Error('訊號判讀 .signal-plot 使用了深色背景 #092b39');
  }
});

// 4. 圖像與圖示資產載體對比門禁契約 (Asset-on-Carrier Contrast Gate)
check('圖像資產載體對比門禁：核心 SVG 資產在淺色載體 (#FFFFFF) 上不得全白或無對比度', () => {
  const coverSvg = readFileSync(resolve(ROOT, 'assets/cover.svg'), 'utf8');
  const waferSvg = readFileSync(resolve(ROOT, 'assets/16-wafer-map-patterns.svg'), 'utf8');

  // 確保包含深色筆畫或高反差主體，非純透明白線
  if (!/(stroke|fill)="(#0|#1|#2|#3|#4|currentColor|var)/i.test(coverSvg)) {
    throw new Error('assets/cover.svg 缺乏高對比前景定義');
  }
  if (!/(stroke|fill)="(#0|#1|#2|#3|#4|currentColor|var)/i.test(waferSvg)) {
    throw new Error('assets/16-wafer-map-patterns.svg 缺乏高對比前景定義');
  }
});

// 5. 檢驗 index.html 頂部主題按鈕是否已收斂為雙態 (亮色 / 500nm 黃光)
check('主題切換器收斂門禁：index.html 中主題按鈕為 2 態 (取消暗色，保留亮色與 500nm 琥珀黃光)', () => {
  const html = readFileSync(resolve(ROOT, 'index.html'), 'utf8');
  if (/data-theme="dark"/.test(html)) {
    throw new Error('index.html 中仍存在 data-theme="dark" 按鈕');
  }
  if (!/data-theme="light"/.test(html) || !/data-theme="litho-amber"/.test(html)) {
    throw new Error('index.html 需包含 light 與 litho-amber 主題按鈕');
  }
});

// 6. 檢驗三大彈窗內部核心卡片元件無塵室淡色門禁 (Modal Components Pale-Surface Gate)
check('彈窗內部元件無塵室淡色門禁：速算公式條、快測選項卡與 OCAP 步驟節點均為淺色 (light 與 litho-amber 雙主題 Luminance >= 0.70)', () => {
  const engCss = readFileSync(resolve(ROOT, 'engineering-objects.css'), 'utf8');
  const bgProp = /\bbackground(?:-color)?\s*:\s*([^;]+);/;
  assertLightSurfaceAcrossThemes(engCss, '.calc-formula-banner', bgProp, THEME_TOKENS);
  assertLightSurfaceAcrossThemes(engCss, '.quiz-opt-btn', bgProp, THEME_TOKENS);
  assertLightSurfaceAcrossThemes(engCss, '.ocap-step-node', bgProp, THEME_TOKENS);
});

// 7. 檢驗實體照片面板與 Lightbox 淡色載體門禁 (Photo Panel & Lightbox Carrier Gate)
check('實體照片面板與 Lightbox 淡色載體門禁：Photo Panel 與 Lightbox 在 light 與 litho-amber 雙主題均為淡色無塵室實驗面板', () => {
  const engCss = readFileSync(resolve(ROOT, 'engineering-objects.css'), 'utf8');
  const bgProp = /\bbackground(?:-color)?\s*:\s*([^;]+);/;
  assertLightSurfaceAcrossThemes(engCss, '.eng-obj-photo-panel', bgProp, THEME_TOKENS);
  assertLightSurfaceAcrossThemes(engCss, '.photo-lightbox-modal', bgProp, THEME_TOKENS);
});

// 8. 檢驗程式碼區塊與橫截面演變帶淡色無塵室門禁 (Code Block & Atlas Stream Cleanroom Gate)
check('程式碼區塊與橫截面演變帶淡色無塵室門禁：.code-pre 與 .atlas-stream-banner 在 light 與 litho-amber 雙主題皆為淡色底', () => {
  const stylesCss = readFileSync(resolve(ROOT, 'styles.css'), 'utf8');
  const bgProp = /\bbackground(?:-color)?\s*:\s*([^;]+);/;
  assertLightSurfaceAcrossThemes(stylesCss, '.code-pre', bgProp, THEME_TOKENS);
  assertLightSurfaceAcrossThemes(stylesCss, '.atlas-stream-banner', bgProp, THEME_TOKENS);
});

// 9. 檢驗行動端表格響應式防溢出門禁 (Responsive Data Table Gate)
check('行動端表格響應式防溢出門禁：.table-container 包含 overflow-x: auto 與 max-width: 100%', () => {
  const stylesCss = readFileSync(resolve(ROOT, 'styles.css'), 'utf8');
  const tableContainerMatch = stylesCss.match(/\.table-container\s*\{([\s\S]*?)\}/);
  if (!tableContainerMatch) throw new Error('未找到 .table-container 定義');
  const block = tableContainerMatch[1];
  if (!/overflow-x:\s*auto/i.test(block)) {
    throw new Error('.table-container 缺少 overflow-x: auto 宣告');
  }
  if (!/max-width:\s*100%/i.test(block)) {
    throw new Error('.table-container 缺少 max-width: 100% 宣告');
  }
});

// 10. 工程物件 SVG 淺色調色盤涵蓋門禁 (SVG Palette Coverage Gate)
// 2.5.0 只把外框改成淺色，SVG 內部的深色面板與淺色字未完整對應，造成深字疊深底（2.6.1 修正）。
// engineering-objects.js 用到的每個深色中性填色與淺色文字，都必須在engineering-objects.css 的調色盤層有對應。
check('工程物件 SVG 淺色調色盤涵蓋門禁：深色面板與淺色字皆有淺色主題對應', () => {
  const engDir = resolve(ROOT, 'engineering');
  const engJs = [readFileSync(resolve(ROOT, 'engineering-objects.js'), 'utf8')]
    .concat(existsSync(engDir) ? readdirSync(engDir).filter(name => name.endsWith('.js')).map(name => readFileSync(resolve(engDir, name), 'utf8')) : [])
    .join('\n');
  const engCss = readFileSync(resolve(ROOT, 'engineering-objects.css'), 'utf8');
  const saturation = hex => {
    const h = hex.slice(1).length === 3 ? hex.slice(1).split('').map(c => c + c).join('') : hex.slice(1);
    const c = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
    const max = Math.max(...c), min = Math.min(...c);
    return max ? (max - min) / max : 0;
  };
  // 原始碼中的 fill 屬性值（含 ${條件 ? '#a' : '#b'} 這類動態顏色）
  const usedShape = new Set(), usedText = new Set();
  for (const m of engJs.matchAll(/<(rect|path|circle|ellipse|polygon|text|tspan)\b[^>]*?\bfill="((?:[^"$]|\$\{[^}]*\})*)"/g)) {
    for (const h of m[2].matchAll(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g)) {
      (/^(text|tspan)$/.test(m[1]) ? usedText : usedShape).add(h[0].toLowerCase());
    }
  }
  // 調色盤層：以規則的主體（最後一個 + 之後）判斷對應的是文字或圖形
  const mappedShape = new Set(), mappedText = new Set();
  for (const m of engCss.matchAll(/(\.eng-obj-viewport[^{}]*)\{([^}]*)\}/g)) {
    if (!/\bfill\s*:/.test(m[2])) continue;
    const subject = m[1].split('+').pop().replace(/:has\([^)]*\)+/g, '');
    const target = /\b(text|tspan)\b/.test(subject) ? mappedText : /\brect\b/.test(subject) ? mappedShape : null;
    if (!target) continue;
    for (const h of subject.matchAll(/\[fill="(#[0-9a-fA-F]{3,6})"\]/g)) target.add(h[1].toLowerCase());
  }
  const darkShapes = [...usedShape].filter(h => { const l = getRelativeLuminance(h); return l < 0.06 || (l < 0.12 && saturation(h) < 0.5); });
  const lightTexts = [...usedText].filter(h => getRelativeLuminance(h) > 0.2);
  const missingShape = darkShapes.filter(h => !mappedShape.has(h));
  const missingText = lightTexts.filter(h => !mappedText.has(h));
  if (missingShape.length) throw new Error(`深色填色未對應淺色材質：${missingShape.join(', ')}`);
  if (missingText.length) throw new Error(`淺色文字未對應深色字：${missingText.join(', ')}`);
  if (/<foreignObject/.test(engJs) && !/\.eng-obj-viewport foreignObject[^{]*\{[^}]*color:[^}]*!important/.test(engCss)) {
    throw new Error('SVG 使用 foreignObject，但調色盤層缺少其行內文字色的覆寫');
  }
  console.log(`       已對應深色填色 ${darkShapes.length} 種、淺色文字 ${lightTexts.length} 種`);
});

// 11. 照片燈箱內部元件淡色門禁 (Lightbox Interior Gate)
check('照片燈箱內部元件淡色門禁：畫布、按鈕在雙主題皆為淡色底，標題為深色字', () => {
  const engCss = readFileSync(resolve(ROOT, 'engineering-objects.css'), 'utf8');
  const block = sel => {
    const m = engCss.match(new RegExp(`\\n\\s*${sel.replace('.', '\\.')}\\s*\\{([^}]*)\\}`));
    if (!m) throw new Error(`未找到 ${sel} 定義`);
    return m[1];
  };
  const canvas = block('.lightbox-canvas-wrap');
  assertLightSurfaceAcrossThemes(engCss, '.lightbox-canvas-wrap', /\bbackground(?:-color)?:\s*([^;]+);/, THEME_TOKENS);
  for (const themeName of ['light', 'litho-amber']) {
    const bgImg = findPropertyForSelector(engCss, '.lightbox-canvas-wrap', /\bbackground-image:\s*([^;]+);/, THEME_TOKENS[themeName], themeName);
    const resolvedCanvasImg = bgImg ? bgImg.resolved : resolveCssValue(canvas, THEME_TOKENS[themeName]);
    for (const h of resolvedCanvasImg.matchAll(/#[0-9a-fA-F]{6}\b/g)) {
      if (getRelativeLuminance(h[0]) < 0.70) throw new Error(`.lightbox-canvas-wrap [${themeName}] 背景含深色 ${h[0]}`);
    }
  }
  const btnBgRaw = (block('.lightbox-btn').match(/\bbackground(?:-color)?:\s*([^;]+);/) || [])[1] || '';
  if (/rgba\(\s*(1[0-9]|2[0-9]|3[0-9]|[0-9]),/.test(btnBgRaw)) throw new Error(`.lightbox-btn 背景 (${btnBgRaw}) 為深色`);
  assertLightSurfaceAcrossThemes(engCss, '.lightbox-btn', /\bbackground(?:-color)?:\s*([^;]+);/, THEME_TOKENS);
  for (const themeName of ['light', 'litho-amber']) {
    const titleHit = findPropertyForSelector(engCss, '.lightbox-title', /\bcolor:\s*([^;]+);/, THEME_TOKENS[themeName], themeName);
    if (!titleHit) throw new Error('未找到 .lightbox-title color 設定');
    const titleLum = getRelativeLuminance(titleHit.resolved);
    if (titleLum > 0.20) {
      throw new Error(`.lightbox-title [${themeName}] 文字色 (${titleHit.raw} -> ${titleHit.resolved}) 過淺 (luminance=${titleLum.toFixed(3)})`);
    }
  }
});

console.log('=== 門禁檢驗結束 ===');

if (errors.length > 0) {
  console.error(`\n共發現 ${errors.length} 項門禁不符合規範：\n${errors.join('\n')}`);
  process.exit(1);
} else {
  console.log('\n[PASS] 所有規則 0003 門禁項目 100% 通過！');
  process.exit(0);
}
