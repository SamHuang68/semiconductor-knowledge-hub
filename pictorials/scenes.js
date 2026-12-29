// 小場景工具（4.5.0）：分支、流程、循環與並排圖的每一格都畫出實物或機制，不再只是方框加字。
// 一個場景固定畫在 150 × 90 的範圍內，由 section-diagrams.js 縮放擺放；場景裡不放文字，字都在規格裡。
// 場景是 pictorials/<章節>.js 的繪製函式，規格以 art／leafArt／titleArt 指名；材料色與 design-tokens.css 的 --ds-mat-* 一致。
export const ART_W = 150;
export const ART_H = 90;

// 材料：[填色, 線色]
export const MAT = {
  si: ['#c7d2dc', '#475569'], ox: ['#dbeafe', '#3b82f6'], nit: ['#bbf7d0', '#15803d'], poly: ['#fbcfe8', '#be185d'],
  hk: ['#c4b5fd', '#6d28d9'], gate: ['#94a3b8', '#1e293b'], cu: ['#f4b183', '#c2410c'], al: ['#e5e7eb', '#6b7280'],
  res: ['#fde68a', '#b45309'], epi: ['#a7c4dd', '#1e3a5f'], dopN: ['#84919e', '#334155'], dopP: ['#b7ada6', '#57534e'],
  w: ['#6e879c', '#1e3a4f'], mold: ['#33415a', '#0f172a'], board: ['#bfe3cf', '#166534'], die: ['#99f6e4', '#0f766e'],
  hbm: ['#bae6fd', '#075985'], water: ['#cfeefa', '#0e7490'], air: ['#ffffff', '#94a3b8'], steel: ['#e2e8f0', '#475569'],
  dark: ['#46566c', '#0f172a'], low: ['#e8eef7', '#7f9cc4'], hot: ['#fdba74', '#c2410c'], glass: ['#e6f4fb', '#3b82f6']
};
export const INK = '#0f172a', SLATE = '#46566c', TEAL = '#0f766e', WARM = '#c2410c', BLUE = '#075985', VIOLET = '#6d28d9', GREEN = '#15803d';

const n1 = v => (typeof v === 'number' ? +v.toFixed(1) : v);
// 方塊、路徑、圓、橢圓：第一個參數是材料名或 [填色, 線色]；線寬預設 1.2
const paint = (m, sw = 1.2) => { const [f, s] = Array.isArray(m) ? m : MAT[m]; return `fill="${f || 'none'}"${s ? ` stroke="${s}" stroke-width="${sw}"` : ''}`; };
export const box = (m, x, y, w, h, rx = 0, sw) => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}"${rx ? ` rx="${rx}"` : ''} ${paint(m, sw)}/>`;
export const shape = (m, d, sw) => `<path d="${d}" stroke-linejoin="round" ${paint(m, sw)}/>`;
export const dot = (m, cx, cy, r, sw) => `<circle cx="${n1(cx)}" cy="${n1(cy)}" r="${r}" ${paint(m, sw)}/>`;
export const oval = (m, cx, cy, rx, ry, sw) => `<ellipse cx="${n1(cx)}" cy="${n1(cy)}" rx="${rx}" ry="${ry}" ${paint(m, sw)}/>`;
export const line = (d, color = SLATE, sw = 1.4, dash = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
// 箭頭：直線加實心三角
export const go = (x1, y1, x2, y2, color = TEAL, sw = 1.8) => {
  const a = Math.atan2(y2 - y1, x2 - x1), h = 4.2 + sw * 1.3;
  const at = (d, s) => `${n1(x2 - d * Math.cos(a) + s * Math.sin(a))} ${n1(y2 - d * Math.sin(a) - s * Math.cos(a))}`;
  return line(`M${n1(x1)} ${n1(y1)}L${at(h * 0.8, 0)}`, color, sw) + `<path d="M${n1(x2)} ${n1(y2)}L${at(h, h * 0.48)}L${at(h, -h * 0.48)}Z" fill="${color}"/>`;
};
// 判定記號：壞（叉）、好（勾），白底圓，放在角落或缺陷旁
export const bad = (x, y, r = 8) => dot(['#ffffff', WARM], x, y, r, 1.4) + line(`M${x - r * 0.4} ${y - r * 0.4}l${r * 0.8} ${r * 0.8}m0 ${-r * 0.8}l${-r * 0.8} ${r * 0.8}`, WARM, 1.8);
export const good = (x, y, r = 8) => dot(['#ffffff', GREEN], x, y, r, 1.4) + line(`M${x - r * 0.45} ${y}l${r * 0.35} ${r * 0.38}l${r * 0.6} ${-r * 0.75}`, GREEN, 1.8);
// 放大鏡圈出重點
export const ring = (cx, cy, r, color = WARM) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${color}" stroke-width="1.6" stroke-dasharray="4 2.5"/>`;
// 固定種子的亂數：同一個場景每次畫出來都一樣
export const rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// 斜看的晶圓片：厚度與缺口；ry 約為 rx 的三成
export const disc = (cx, cy, rx, m = 'si', thick = 5) => {
  const ry = n1(rx * 0.32);
  return shape(m, `M${cx - rx} ${cy}V${cy + thick}A${rx} ${ry} 0 0 0 ${cx + rx} ${cy + thick}V${cy}Z`) + oval(m, cx, cy, rx, ry) + `<ellipse cx="${n1(cx - rx * 0.2)}" cy="${n1(cy - ry * 0.25)}" rx="${n1(rx * 0.5)}" ry="${n1(ry * 0.4)}" fill="#ffffff" opacity=".45"/>`;
};
// 俯視晶圓，下方缺口；dies 給每列格數就畫晶粒，mark(i, j) 回傳材料名可標出特定晶粒
export const wafer = (cx, cy, r, dies = 0, mark = () => 'die') => {
  let out = shape('si', `M${cx - 3} ${n1(cy + Math.sqrt(r * r - 9))}A${r} ${r} 0 1 1 ${cx + 3} ${n1(cy + Math.sqrt(r * r - 9))}L${cx} ${cy + r - 4}Z`);
  const s = (2 * r) / dies;
  for (let i = 0; i < dies; i++) for (let j = 0; j < dies; j++) {
    const x = cx - r + i * s, y = cy - r + j * s;
    if ([[x, y], [x + s, y], [x, y + s], [x + s, y + s]].every(([a, b]) => Math.hypot(a - cx, b - cy) < r - 1.5)) out += box(mark(i, j), x + 0.8, y + 0.8, s - 1.6, s - 1.6, 0, 0.7);
  }
  return out;
};
// 晶圓盒（FOUP）：提把、門縫與裡面的晶圓
export const foup = (x, y, s = 1, m = 'steel') => `<g transform="translate(${x} ${y}) scale(${s})">${line('M12 0h16M14 0v5M26 0v5', SLATE, 2)}${box(m, 0, 5, 40, 34, 4)}${[13, 19, 25, 31].map(v => line(`M7 ${v}h26`, '#0f766e', 2)).join('')}</g>`;
// 機台：觀察窗與警示燈；燈色表示狀態
export const machine = (x, y, w, h, lamp = GREEN, m = 'steel') => box(m, x, y, w, h, 3) + box(['#ffffff', SLATE], x + w * 0.16, y + h * 0.2, w * 0.68, h * 0.34, 2) + line(`M${x + w - 7} ${y}v-6`, SLATE, 1.6) + dot([lamp, lamp], x + w - 7, y - 8, 3.2, 0);
// 一列圓凸塊；裸晶與封裝底下的錫球都用它
export const balls = (x, y, w, n, r = 3, m = 'al') => Array.from({ length: n }, (_, i) => dot(m, x + (w * (i + 0.5)) / n, y, r, 1)).join('');
// 疊起來的裸晶，由下往上
export const stack = (x, y, w, h, n, m = 'hbm', gap = 3) => Array.from({ length: n }, (_, i) => box(m, x, y - (i + 1) * h - i * gap, w, h, 1)).join('');
// 小圖表的座標軸（無刻度、無數字）
export const axes = (x, y, w, h) => line(`M${x} ${y}V${y + h}H${x + w}`, SLATE, 1.4) + `<path d="M${x} ${y - 3}l-2.6 5h5.2zM${x + w + 3} ${y + h}l-5 -2.6v5.2z" fill="${SLATE}"/>`;
// 依函式畫曲線：fn(0…1) 回傳 0…1，畫在 x,y,w,h 的框裡
export const plot = (x, y, w, h, fn, color = BLUE, sw = 2, dash = '') => line(Array.from({ length: 41 }, (_, i) => `${i ? 'L' : 'M'}${n1(x + (w * i) / 40)} ${n1(y + h - h * fn(i / 40))}`).join(''), color, sw, dash);
// 熱：三道往上的波紋
export const heat = (x, y, w = 24, h = 16, color = WARM) => [0, 0.5, 1].map(k => { const a = x + w * k; return line(`M${n1(a)} ${y}c${-h * 0.3} ${-h * 0.35} ${h * 0.3} ${-h * 0.6} 0 ${-h}`, color, 1.8); }).join('');
