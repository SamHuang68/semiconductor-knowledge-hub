// 段落流程圖與結構圖：依 data/section-diagrams.js 的規格，在指定 h2 標題後插入示意圖。
// 沿用 chapter-figures.js 的外框與圖說（示意、未按比例、名稱取自本章、不另編數字），正文文字不刪減。
import { esc, frame } from './chapter-figures.js';
import { iconAt } from './icons.js';

// 章節頁只載入本章的規格與繪製函式（2.36.9 拆檔；全部章節合計約 1.2 MB，原本每章都整包載入）。
// 兩檔同時下載；沒有實物示意的章節，其 pictorials 檔是空的 PICTORIALS。
export async function loadSectionDiagrams(chapterId) {
  const [{ SECTION_DIAGRAMS }, { PICTORIALS }] = await Promise.all([
    import(`./data/section-diagrams/${chapterId}.js`),
    import(`./pictorials/${chapterId}.js`)
  ]);
  return { specs: SECTION_DIAGRAMS, pictorials: PICTORIALS };
}

const INK = '#0f172a';
const INK_2 = '#334155';
const LINE = '#0f766e';
const TONES = [
  { fill: '#f0fdfa', stroke: '#0f766e' },
  { fill: '#e0f2fe', stroke: '#075985' },
  { fill: '#fef3c7', stroke: '#92400e' },
  { fill: '#f1f5f9', stroke: '#334155' },
  { fill: '#fce7f3', stroke: '#9d174d' },
  { fill: '#ede9fe', stroke: '#5b21b6' },
  { fill: '#ecfccb', stroke: '#3f6212' }
];

const pick = (node, en) => (en ? node.en : node.zh);

// 估算字寬：中日韓文字與全形標點以一個字寬計，拉丁字母與數字約半個字寬
const charWidth = ch => (/[⺀-鿿豈-﫿＀-￯　-〿]/.test(ch) ? 1.02 : /\s/.test(ch) ? 0.3 : 0.56);
const textWidth = (text, size) => [...text].reduce((w, ch) => w + charWidth(ch), 0) * size;

// 斷行單位：每個中文字一單位；連續的英文字母、數字與連字號視為一個字，不從中間拆開；
// 逗號、頓號等標點黏在前一個單位上，不出現在行首；直式雙引號跟著緊鄰的字，例如 "consuming" 不拆成三段（2.19.0）
// 左括號與左引號黏在後一個單位上，不留在行尾，例如 "(CPO)" 不拆成 "(" 與 "CPO)"（2.21.0）
const tokens = text => (String(text).match(/"?[A-Za-z0-9][A-Za-z0-9.\-/+%'’"]*|\s+|./gu) || []).reduce((units, unit) => {
  if (units.length && /^[、，。；：！？）」』,.;:!?)]$/.test(unit)) units[units.length - 1] += unit;
  else if (units.length && /^[（「『(]$/.test(units[units.length - 1]) && !/^\s+$/.test(unit)) units[units.length - 1] += unit;
  else units.push(unit);
  return units;
}, []);

function greedy(units, width, size) {
  const lines = [];
  let line = '';
  for (const unit of units) {
    const next = line + unit;
    if (line.trim() && textWidth(next.trimEnd(), size) > width) {
      lines.push(line.trim());
      line = unit.trimStart();
    } else line = next;
  }
  if (line.trim()) lines.push(line.trim());
  return lines;
}

// 依可用寬度切行；行數確定後縮小行寬重排，讓各行長度接近，避免最後一行只剩一兩個字
// 超過 maxLines 時以省略號收尾（各圖型以 boxHeight 預留足夠行數，正常不會截斷）
function wrap(text, width, size, en, maxLines = 2) {
  const units = tokens(text);
  let lines = greedy(units, width, size);
  if (lines.length > 1) {
    let lo = width / lines.length, hi = width;
    for (let i = 0; i < 12; i++) {
      const mid = (lo + hi) / 2;
      if (greedy(units, mid, size).length <= lines.length) hi = mid; else lo = mid;
    }
    lines = greedy(units, hi, size);
  }
  if (lines.length > maxLines) {
    lines.length = maxLines;
    lines[maxLines - 1] = lines[maxLines - 1].replace(/.$/u, '…');
  }
  return lines;
}

function textBlock(x, cy, lines, size, color, weight = 400) {
  const lh = size * 1.25;
  const top = cy - ((lines.length - 1) * lh) / 2 + size * 0.35;
  return lines.map((line, i) => `<text x="${x}" y="${top + i * lh}" text-anchor="middle" fill="${color}" font-size="${size}"${weight > 400 ? ` font-weight="${weight}"` : ''}>${esc(line)}</text>`).join('');
}

const MAX_LINES = 4;

// ── 有小場景的版面（4.5.0）──
// 分支、流程、循環與並排圖的每一格都可以指定一個場景（art、leafArt、titleArt），畫出現象或機制；沒有場景時放大該格圖示，也沒有圖示就只排文字。
// 場景的顏色有意義：暖色底是問題或後果，青色底是對策或正常狀態，灰底是中性。場景一律 150 × 90，見 pictorials/scenes.js。
const PAPER = {
  plain: { fill: '#f1f5f9', line: '#cbd5e1', ink: '#334155' },
  bad: { fill: '#fff4ea', line: '#f0c9a4', ink: '#9a3412' },
  good: { fill: '#ecfbf7', line: '#a5dccf', ink: '#0f766e' }
};
const ART_W = 150, ART_H = 90;
const artH = w => (w * ART_H) / ART_W;
const markAt = (x, y, i) => `<circle cx="${x}" cy="${y}" r="9.5" fill="${LINE}"/><text x="${x}" y="${y + 4}" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="700">${stepMark(i)}</text>`;
// 步驟編號用圈字母，避免圖內出現阿拉伯數字（既有圖規範：圖內文字不帶數字）
const stepMark = i => 'ABCDEFGH'[i];

const noteOf = (node, en) => (node.noteZh ? pick({ zh: node.noteZh, en: node.noteEn }, en) : '');
// 一格場景：底板加場景；沒有場景就把圖示放大置中
function tile(x, y, w, tone, art, icon, draw) {
  const h = artH(w), paper = PAPER[tone], k = w / ART_W;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${paper.fill}" stroke="${paper.line}"/>`
    + (art ? `<g class="scene" transform="translate(${x} ${y}) scale(${+k.toFixed(4)})">${draw(art)}</g>`
      : icon ? iconAt(icon, x + w / 2 - h * 0.26, y + h * 0.24, h * 0.52, paper.ink) : '');
}
// 中文剛好兩行時優先斷在頓號、逗號後面，不把詞拆開；兩段都放得下才用
// 文字裡的 \u200b 是資料指定的斷點，避免拆開「電漿」「閘極」這類詞；放得下一行就不斷，標記不會輸出
function split(marked, w, size, en) {
  const parts = marked.split('\u200b'), text = parts.join('');
  const rows = wrap(text, w, size, en, MAX_LINES);
  if (rows.length > 1 && parts.length > 1 && parts.every(part => textWidth(part, size) <= w)) return parts;
  if (en || rows.length !== 2) return rows;
  const cuts = [...text.matchAll(/[、，；／]/g)].map(m => m.index + 1).map(k => [text.slice(0, k), text.slice(k)]).filter(parts => parts.every(part => part && textWidth(part, size) <= w));
  const uneven = parts => Math.abs(textWidth(parts[0], size) - textWidth(parts[1], size));
  return cuts.length ? cuts.sort((p, q) => uneven(p) - uneven(q))[0] : rows;
}
// 標題加補充：由上往下排，回傳圖與高度；anchor 為 start 時 x 是左緣
function caption(x, y, w, node, en, { size = labelSize(en), color = INK, anchor = 'middle', key = '' } = {}) {
  const rows = [
    ...(key ? wrap(key, w, 11, en, 2).map(text => [text, 11, INK_2, 600]) : []),
    ...split(pick(node, en), w, size, en).map(text => [text, size, color, 700]),
    ...(noteOf(node, en) ? split(noteOf(node, en), w, 11, en).map(text => [text, 11, INK_2, 400]) : [])
  ];
  let at = y;
  const svg = rows.map(([text, px, fill, weight]) => {
    at += px * 1.28;
    return `<text x="${x}" y="${(at - px * 0.26).toFixed(1)}" text-anchor="${anchor}" fill="${fill}" font-size="${px}"${weight > 400 ? ` font-weight="${weight}"` : ''}>${esc(text)}</text>`;
  }).join('');
  return { svg, height: at - y };
}
const labelSize = en => (en ? 12 : 13);

// 箭頭：直線加實心三角，方向由兩端點決定
function link(x1, y1, x2, y2, color = LINE) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const at = (len, side) => `${(x2 - len * Math.cos(a) + side * Math.sin(a)).toFixed(1)} ${(y2 - len * Math.sin(a) - side * Math.cos(a)).toFixed(1)}`;
  return `<path d="M${x1} ${y1} L${at(6, 0)}" stroke="${color}" stroke-width="2" fill="none"/><path d="M${x2} ${y2} L${at(8, 4.5)} L${at(8, -4.5)} Z" fill="${color}"/>`;
}

// 線性流程：3–4 步單列，5–8 步折成兩列；兩列都由左往右讀
function flow(spec, en, draw) {
  const steps = spec.steps;
  const perRow = steps.length <= 4 ? steps.length : Math.ceil(steps.length / 2);
  const gap = 28;
  const w = Math.min(176, (608 - gap * (perRow - 1)) / perRow), th = artH(w);
  const left = (640 - perRow * w - (perRow - 1) * gap) / 2;
  let svg = '', y = 14;
  for (let start = 0; start < steps.length; start += perRow) {
    const row = steps.slice(start, start + perRow);
    let tall = 0;
    row.forEach((step, k) => {
      const i = start + k, x = left + k * (w + gap);
      const text = caption(x + w / 2, y + th + 6, w + 8, step, en);
      svg += tile(x, y, w, step.tone || 'plain', step.art, step.icon, draw) + markAt(x + 4, y + 4, i) + text.svg;
      if (k < row.length - 1) svg += link(x + w + 4, y + th / 2, x + w + gap - 4, y + th / 2);
      tall = Math.max(tall, text.height);
    });
    const end = y + th + 6 + tall;
    if (start + perRow < steps.length) {
      // 換列：從這列最後一格右側往下，沿兩列之間走回下一列開頭
      const x = left + perRow * w + (perRow - 1) * gap, mid = end + 12, to = left + w / 2;
      svg += `<path d="M${x + 4} ${y + th / 2} H${Math.min(632, x + 14)} V${mid} H${to} V${mid + 8}" fill="none" stroke="${LINE}" stroke-width="2" stroke-linejoin="round"/>` + link(to, mid + 6, to, mid + 18);
      y = end + 34;
    } else y = end;
  }
  return { svg, height: y + 14 };
}

// 循環：場景排成環，實線弧與箭頭順時針，最後一步接回第一步
function cycle(spec, en, draw) {
  const steps = spec.steps, n = steps.length;
  const w = 124, th = artH(w), cx = 320, rx = 228;
  const texts = steps.map(step => caption(0, 0, w + 30, step, en).height);
  const h = th + 6 + Math.max(...texts);
  const angle = i => -Math.PI / 2 + (i * 2 * Math.PI) / n;
  // 同側上下相鄰、水平距離不足的節點不可重疊：依節點高度放大縱向半徑
  let ry = 96;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const k = Math.abs(Math.sin(angle(i)) - Math.sin(angle(j)));
    if (k > 0 && rx * Math.abs(Math.cos(angle(i)) - Math.cos(angle(j))) < w + 34) ry = Math.max(ry, (h + 40) / k);
  }
  // 中心文字放在第一格說明與最下面一格之間，兩邊都要留空
  const below = th / 2 + 6 + texts[0];
  if (spec.centerZh) ry = Math.max(ry, n % 2 ? below + 28 : (below + 56 + th / 2) / 2);
  const cy = 14 + th / 2 + ry, centerY = n % 2 ? Math.max(cy, cy - ry + below + 28) : cy + (below - th / 2) / 2;
  const at = a => [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
  let svg = `<ellipse class="wide-only" cx="${cx}" cy="${cy.toFixed(1)}" rx="${rx}" ry="${ry.toFixed(1)}" fill="none" stroke="#7cc7bb" stroke-width="2.4"/>`;
  const pads = [], cells = [];
  let bottom = 0;
  steps.forEach((step, i) => {
    const [x, y] = at(angle(i)), text = caption(x, y + th / 2 + 6, w + 30, step, en);
    // 文字底下墊白，環線不穿過字
    pads.push([x - w / 2 - 14, y - th / 2 - 14, x + w / 2 + 14, y + th / 2 + text.height + 18]);
    svg += `<rect x="${(x - w / 2 - 5).toFixed(1)}" y="${(y - th / 2 - 5).toFixed(1)}" width="${w + 10}" height="${(th + 14 + text.height).toFixed(1)}" rx="8" fill="#ffffff"/>`;
    svg += tile(+(x - w / 2).toFixed(1), +(y - th / 2).toFixed(1), w, step.tone || 'plain', step.art, step.icon, draw) + text.svg + markAt(+(x - w / 2 + 4).toFixed(1), +(y - th / 2 + 4).toFixed(1), i);
    cells.push([x - w / 2 - 13, y - th / 2 - 4, w + 26, th + 12 + text.height].map(Math.round).join(' '));
    bottom = Math.max(bottom, y + th / 2 + 6 + text.height);
  });
  // 箭頭放在相鄰兩格之間看得見的弧線中段，不壓到場景與文字
  for (let i = 0; i < n; i++) {
    const open = Array.from({ length: 99 }, (_, k) => angle(i + (k + 1) / 100)).filter(b => { const [x, y] = at(b); return !pads.some(([l, t, rr, bb]) => x > l && x < rr && y > t && y < bb); });
    const a = open.length ? open[Math.floor(open.length / 2)] : angle(i + 0.5), [x, y] = at(a);
    const turn = Math.atan2(ry * Math.cos(a), -rx * Math.sin(a)) * 180 / Math.PI;
    svg += `<path class="wide-only" d="M6 0 L-5 -6 L-5 6 Z" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn.toFixed(1)})" fill="${LINE}"/>`;
  }
  if (spec.centerZh) svg += textBlock(cx, centerY, wrap(pick({ zh: spec.centerZh, en: spec.centerEn }, en), 200, 14, en, 2), 14, LINE, 700);
  // 手機：一列兩格，照順序讀，最後一列接回第一列
  const rows = Array.from({ length: Math.ceil(n / 2) }, (_, i) => (i ? 'v' : '') + cells.slice(i * 2, i * 2 + 2).join(' > '));
  const middle = spec.centerZh ? [`${cx - 105} ${Math.round(centerY - 20)} 210 40`] : [];
  return { svg, height: Math.ceil(bottom + 14), phone: `loop;${[...rows, ...middle].join(';')}` };
}

// 層疊結構：由上到下畫出層次，右側可加註每層作用
function stack(spec, en) {
  const layers = spec.layers;
  const h = Math.min(40, Math.floor(196 / layers.length));
  let svg = '';
  layers.forEach((layer, i) => {
    const y = 24 + i * (h + 4);
    const tone = TONES[i % TONES.length];
    svg += `<rect x="40" y="${y}" width="260" height="${h}" rx="3" fill="${tone.fill}" stroke="${tone.stroke}" stroke-width="1.2"/>`;
    svg += textBlock(170, y + h / 2, wrap(pick(layer, en), 248, 12.5, en, 1), 12.5, INK, 600);
    if (layer.noteZh) {
      svg += `<path d="M304 ${y + h / 2} H330" stroke="${tone.stroke}" stroke-dasharray="3 3"/>`;
      const lines = wrap(pick({ zh: layer.noteZh, en: layer.noteEn }, en), 284, 11.5, en, 2);
      const top = y + h / 2 - ((lines.length - 1) * 13) / 2 + 4;
      svg += lines.map((line, k) => `<text x="338" y="${top + k * 13}" fill="${INK_2}" font-size="11.5">${esc(line)}</text>`).join('');
    }
  });
  if (spec.topZh) svg += `<text x="40" y="16" fill="${INK_2}" font-size="11">${esc(pick({ zh: spec.topZh, en: spec.topEn }, en))}</text>`;
  return { svg, height: 24 + layers.length * (h + 4) + 16 };
}

// 並排比較：二到三欄，欄頂可放一個場景（titleArt），下面是標題與逐列對齊的要點；要點可帶列標題（key）、補充（note）與圖示
function compare(spec, en, draw) {
  const cols = spec.columns, gap = 20;
  const w = (608 - gap * (cols.length - 1)) / cols.length;
  const hasArt = cols.some(c => c.titleArt);
  const aw = Math.min(w - 20, 190), ah = hasArt ? artH(aw) + 10 : 0;
  const indent = item => (item.icon ? 38 : 24);
  const title = c => wrap(pick({ zh: c.titleZh, en: c.titleEn }, en), w - 16 - (c.icon && !hasArt ? 26 : 0), 14, en, 2);
  const titleH = Math.max(...cols.map(c => title(c).length)) * 18 + 16;
  const textOf = item => caption(0, 0, w - indent(item) - 8, item, en, { size: en ? 11.5 : 12.5, anchor: 'start', key: item.keyZh ? pick({ zh: item.keyZh, en: item.keyEn }, en) : '' });
  // 同一列的要點等高，取各欄該列所需高度的最大值
  const rows = Array.from({ length: Math.max(...cols.map(c => c.items.length)) }, (_, k) => Math.max(34, ...cols.map(c => (c.items[k] ? textOf(c.items[k]).height + 14 : 0))));
  const height = 12 + 10 + ah + titleH + rows.reduce((sum, h) => sum + h, 0) + 8 + 12;
  let svg = '';
  cols.forEach((col, ci) => {
    const x = 16 + ci * (w + gap), mid = x + w / 2;
    svg += `<rect x="${x}" y="12" width="${w}" height="${height - 24}" rx="10" fill="#ffffff" stroke="#cbd5e1"/>`;
    if (hasArt) svg += tile(mid - aw / 2, 22, aw, col.tone || 'plain', col.titleArt, col.icon, draw);
    const lines = title(col), ty = 22 + ah + titleH / 2 - 2;
    if (col.icon && !hasArt) {
      const tw = Math.max(...lines.map(text => textWidth(text, 14)));
      svg += iconAt(col.icon, mid - tw / 2 - 26, ty - 10, 20, LINE) + textBlock(mid + 2, ty, lines, 14, LINE, 700);
    } else svg += textBlock(mid, ty, lines, 14, LINE, 700);
    let y = 22 + ah + titleH;
    col.items.forEach((item, k) => {
      const text = textOf(item), top = y + (rows[k] - text.height) / 2;
      svg += `<path d="M${x + 10} ${y} H${x + w - 10}" stroke="#e2e8f0"/>`
        + (item.icon ? iconAt(item.icon, x + 10, y + rows[k] / 2 - 10, 20, LINE) : `<circle cx="${x + 14}" cy="${(y + rows[k] / 2).toFixed(1)}" r="2.6" fill="${LINE}"/>`)
        + `<g transform="translate(${x + indent(item)} ${top.toFixed(1)})">${text.svg}</g>`;
      y += rows[k];
    });
  });
  return { svg, height };
}

// 分支：每一種情形是一對卡片，前一張是情形、後一張是它的對策或結果，整張卡片用同一個底色，場景佔滿卡片（4.8.0 放大；原本場景只有 126 寬，中間留白）
// 二到四種情形排成直欄，上面是情形、下面是對策；五種時排成橫列，左右對照
// tone 決定顏色：risk 前面是問題、後面是對策；effect 後面是後果；test 前面是試驗、後面是它攔下的失效；不寫就是中性
const SIDES = { risk: ['bad', 'good'], effect: ['plain', 'bad'], test: ['good', 'bad'], plain: ['plain', 'good'] };
const panel = (x, y, w, h, tone) => `<rect x="${x}" y="${y}" width="${w}" height="${h.toFixed(1)}" rx="8" fill="${PAPER[tone].fill}" stroke="${PAPER[tone].line}"/>`;
const sceneAt = (x, y, w, art, draw) => `<g class="scene" transform="translate(${x} ${y}) scale(${+(w / ART_W).toFixed(4)})">${draw(art)}</g>`;
function branch(spec, en, draw) {
  const items = spec.branches, n = items.length, toneOf = (item, side) => (side && item.leafTone) || SIDES[spec.tone || 'plain'][side]; // leafTone：同一張圖裡結果好壞不同時，個別指定後一張的底色
  const sides = item => [[item, item.art], [{ zh: item.leafZh, en: item.leafEn }, item.leafArt]];
  const root = spec.root, rootText = caption(root.icon ? 44 : 18, 0, 560, root, en, { size: en ? 13 : 14, anchor: 'start' });
  const phone = [`14 10 330 ${Math.round(rootText.height + 4)}`];
  let svg = (root.icon ? iconAt(root.icon, 16, 11, 21, LINE) : '') + `<g transform="translate(0 12)">${rootText.svg}</g>`;
  let y = 12 + rootText.height + 10;
  if (n > 4) {
    const w = 288, gap = 32, aw = 138, th = artH(aw);
    items.forEach(item => {
      const texts = sides(item).map(([node], k) => caption(0, 0, w - aw - 24, node, en, { anchor: 'start', color: PAPER[toneOf(item, k)].ink }));
      const h = Math.max(th, ...texts.map(text => text.height + 12)), mid = y + h / 2;
      sides(item).forEach(([, art], k) => {
        const x = 16 + k * (w + gap);
        svg += panel(x, y, w, h, toneOf(item, k)) + sceneAt(x, +(mid - th / 2).toFixed(1), aw, art, draw) + `<g transform="translate(${x + aw + 9} ${(mid - texts[k].height / 2).toFixed(1)})">${texts[k].svg}</g>`;
        phone.push(`${k ? 'v' : ''}${x} ${Math.round(y)} ${w} ${Math.round(h)}`);
      });
      svg += link(16 + w + 6, mid, 16 + w + gap - 6, mid);
      y += h + 10;
    });
    return { svg, height: y + 4, phone: phone.join(';') };
  }
  // 手機每一種情形排成一列、左右對照：縮放到兩張剛好放得下，字級先放大補回來
  const w = n > 3 ? 143 : 190, gap = (608 - n * w) / (n - 1), k = n > 3 ? 1.1 : 0.84, th = artH(w), size = n > 3 ? labelSize(en) : 13.2;
  const textOf = (item, side) => caption(0, 0, w - 14, sides(item)[side][0], en, { size, color: PAPER[toneOf(item, side)].ink });
  const heights = [0, 1].map(side => th + 12 + Math.max(...items.map(item => textOf(item, side).height)));
  const tops = [y, y + heights[0] + 26];
  items.forEach((item, i) => {
    const x = +(16 + i * (w + gap)).toFixed(1);
    sides(item).forEach(([, art], side) => {
      const text = textOf(item, side), room = heights[side] - th - 4;
      svg += panel(x, +tops[side].toFixed(1), w, heights[side], toneOf(item, side)) + sceneAt(x, +tops[side].toFixed(1), w, art, draw)
        + `<g transform="translate(${x + w / 2} ${(tops[side] + th + (room - text.height) / 2).toFixed(1)})">${text.svg}</g>`;
    });
    svg += link(x + w / 2, tops[0] + heights[0] + 4, x + w / 2, tops[1] - 4);
    phone.push([0, 1].map(side => `${x} ${tops[side].toFixed(1)} ${w} ${heights[side].toFixed(1)} ${k}`).join(' > '));
  });
  return { svg, height: tops[1] + heights[1] + 12, phone: phone.join(';') };
}

// 實物示意（第 2 階段）：繪製函式在 pictorials/<章節>.js，由呼叫端傳入；斷行與圖示工具由 renderSectionDiagram 傳入
const pictorial = (spec, en, draw) => draw(spec.draw);

const TEMPLATES = { flow, cycle, stack, compare, branch, pictorial };

export function renderSectionDiagram(spec, lang, pictorials = {}) {
  const en = lang === 'en';
  const draw = name => pictorials[name](spec, en, { wrap, esc, iconAt });
  const { svg, height, phone } = TEMPLATES[spec.type](spec, en, draw);
  const sourced = spec.sourcedNumbers ? { zh: spec.sourceZh, en: spec.sourceEn } : null;
  return frame(en ? spec.captionEn : spec.captionZh, en, svg, Math.ceil(height), '', sourced, (en && spec.phoneEn) || spec.phone || phone);
}

const escapeRegExp = text => String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// 規格的標題存一般文字；正文 HTML 的 & < > 有的寫成實體、有的是字面字元，兩種都接受
export const headingPattern = text => escapeRegExp(text).replace(/&/g, '(?:&amp;|&)').replace(/</g, '(?:&lt;|<)').replace(/>/g, '(?:&gt;|>)');

// 圖已涵蓋的長表格收進「展開完整表格」：表格本身一字不變，只外加 details 外框
// foldTables 為 true 時收合該段所有表格；為陣列時只收合段內第幾張（由 0 起算），短表照舊顯示
const TABLE = /<div class="table-container"><table\b[\s\S]*?<\/table><\/div>/g;
export function foldTables(section, which, en) {
  let n = -1;
  return section.replace(TABLE, table => {
    n += 1;
    if (which !== true && !which.includes(n)) return table;
    const rows = (table.match(/<tbody>[\s\S]*<\/tbody>/)?.[0].match(/<tr\b/g) || []).length;
    const cols = (table.match(/<thead>[\s\S]*?<\/thead>/)?.[0].match(/<th\b/g) || []).length;
    const label = en ? `Show full table (${rows} rows × ${cols} columns)` : `展開完整表格（${rows} 列 × ${cols} 欄）`;
    return `<details class="table-fold"><summary>${label}</summary>${table}</details>`;
  });
}

// 範本段落（條例總覽、定量物理定律、現場異常徵兆）整段收進「展開本段全文」：段首圖照常顯示，
// 文字與表格一字不變，只外加 details 外框；段尾的分隔線留在外面。整段收合時不再另外收合表格，點一次就全部展開
// （2.15.0，Sam 2026-11-03 核可「把範本段落預設收合」）
export function foldSection(body, en) {
  const tail = body.match(/\s*(?:<hr\b[^>]*>\s*)?$/)[0];
  const inner = body.slice(0, body.length - tail.length);
  if (!inner.trim()) return body;
  const count = re => (inner.match(re) || []).length;
  const parts = [[count(/<p\b/g), '段文字', 'paragraph'], [count(/<(?:ul|ol)\b/g), '組條列', 'list'], [count(/<table\b/g), '張表格', 'table']].filter(([n]) => n);
  const label = en
    ? `Show full section (${parts.map(([n, , w]) => `${n} ${w}${n > 1 ? 's' : ''}`).join(', ')})`
    : `展開本段全文（${parts.map(([n, w]) => `${n} ${w}`).join('、')}）`;
  return `<details class="section-fold"><summary>${label}</summary>${inner}</details>${tail}`;
}

// 附錄 B 行話表在手機寬改排成緊湊列表（2.35.0，Sam 2026-11-07 核可「只改行話表」；版面在 design-system.css）。
// 外框加 table-compact，表格元素補上 ARIA 角色：改了 display 之後，部分瀏覽器（如 Safari）會丟掉表格語意。文字一字不改
export function compactTables(section) {
  return section.replace(TABLE, table => table
    .replace('<div class="table-container">', '<div class="table-container table-compact">')
    .replace('<table class="semi-table">', '<table class="semi-table" role="table">')
    .replace(/<(thead|tbody)>/g, '<$1 role="rowgroup">')
    .replace(/<tr>/g, '<tr role="row">')
    .replace(/<th>/g, '<th role="columnheader">')
    .replace(/<td>/g, '<td role="cell">'));
}

// 以函式型 replacer 插入，避免輸出內容中的 `$&`、`$1` 被當成替換樣式（見 8D 陷阱 0028）
// specs 與 pictorials 由 loadSectionDiagrams 取得（檢查腳本傳入 data/section-diagrams.js 與 pictorials.js 的全部彙總）
export function insertSectionDiagrams(html, chapterId, lang, specs, pictorials = {}) {
  let next = String(html);
  const en = lang === 'en';
  for (const spec of specs) {
    if (spec.chapterId !== chapterId) continue;
    const heading = headingPattern(en ? spec.headingEn : spec.headingZh);
    // 限定在單一 h2 內比對，避免標題文字先出現在正文時跨段插錯位置；第二組為該段正文（到下一個 h2 為止）
    const pattern = new RegExp(`(<h2\\b[^>]*>(?:(?!</h2>)[\\s\\S])*?${heading}(?:(?!</h2>)[\\s\\S])*?</h2>)((?:(?!<h2\\b)[\\s\\S])*)`);
    const fold = body => (spec.foldSection ? foldSection(body, en) : spec.foldTables ? foldTables(body, spec.foldTables, en) : spec.compactTables ? compactTables(body) : body);
    next = next.replace(pattern, (match, h2, body) => h2 + renderSectionDiagram(spec, lang, pictorials) + fold(body));
  }
  return next;
}
