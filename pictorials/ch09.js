// ch09 的段落實物示意圖繪製函式（自 pictorials.js 依章拆出，函式內容未改）；共用配色與工具在 pictorials/shared.js。
// 章節頁經 section-diagrams.js 的 loadSectionDiagrams 只載入本章這一檔。
import {
  INK,
  INK_2,
  MUTED,
  LINE,
  TEAL,
  TEAL_L,
  TEAL_XL,
  BLUE,
  BLUE_L,
  BLUE_XL,
  AMBER,
  AMBER_L,
  RED,
  RED_D,
  SI,
  tools,
  PLASMA,
  VIOLET,
  GREEN,
  card,
  xmark,
  OXIDE,
  OXIDE_LINE,
  textW,
  POLY,
  POLY_LINE
} from './shared.js';
import { box, shape, dot, line, go, bad, good, rng, disc, axes, SLATE, WARM } from './scenes.js';

// ── 圖中小場景共用（4.5.0）：一格底板加 150 × 90 的剖面；暖底是問題、青底是對策、灰底是中性 ──
const PAPERS = { plain: ['#f1f5f9', '#cbd5e1'], bad: ['#fff4ea', '#f0c9a4'], good: ['#ecfbf7', '#a5dccf'] };
const pane = (x, y, w, tone, art) => box(PAPERS[tone], x, y, w, w * 0.6, 7, 1) + `<g transform="translate(${x} ${y}) scale(${+(w / 150).toFixed(4)})">${art}</g>`;
const cuDot = (x, y, r = 2.6) => dot('cu', x, y, r, 1.2);
const speck = (x, y, r = 3) => dot('dark', x, y, r, 0.8);
// 清洗噴嘴與鋪在表面的水；top 是晶圓表面的高度
const rinse = (cx, top, half) => shape('steel', `M${cx - 9} 5h18l-5 10h-8z`, 1) + `<path d="M${cx - 4} 15h8l12 ${top - 26}c6 5 ${half - 20} 5 ${half - 16} 6v5H${cx - half}v-5c4 -1 ${half - 22} -1 ${half - 16} -6z" fill="#a5dff0" opacity=".75"/>`;


// ch09 污染有哪幾種：晶圓表面上的四種污染，各配常見來源；下方是鈉離子在閘極氧化層內往矽介面方向移動，造成 Vt 漂移（技術審查修正）
function contaminants(spec, en, kit) {
  const { L, t, para, arrow, lead } = tools(spec, en, kit);
  const zones = [['particle', 'particleSrc'], ['metal', 'metalSrc'], ['organic', 'organicSrc'], ['oxide', 'oxideSrc']];
  const w = 152;
  let svg = `<rect x="16" y="78" width="608" height="34" fill="${SI}" stroke="${INK_2}"/>`;
  const art = [
    x => `<circle cx="${x + 76}" cy="66" r="12" fill="#94a3b8" stroke="${INK_2}"/><circle cx="${x + 106}" cy="73" r="5" fill="#94a3b8" stroke="${INK_2}"/>`,
    x => [[56, 76], [72, 80], [90, 75], [104, 82], [120, 77]].map(([dx, y]) => `<circle cx="${x + dx}" cy="${y}" r="3.6" fill="#fdba74" stroke="${WARM}"/>`).join(''),
    x => `<path d="M${x + 40} 78 C${x + 44} 66, ${x + 66} 64, ${x + 78} 70 S${x + 108} 64, ${x + 114} 78 Z" fill="#fde68a" stroke="#b45309"/>`,
    x => `<rect x="${x + 4}" y="73" width="${w - 8}" height="5" fill="${OXIDE}" stroke="${OXIDE_LINE}"/>`
  ];
  let bottom = 0;
  zones.forEach(([name, src], i) => {
    const x = 16 + i * w;
    if (i) svg += `<path d="M${x} 24 V128" stroke="${LINE}" stroke-dasharray="3 3"/>`;
    svg += art[i](x) + t(x + w / 2, 36, L(name), 12, INK, 'middle', 700);
    const s = para(x + w / 2, 132, L(src), w - 16, 10.5, INK_2);
    svg += s.svg; bottom = Math.max(bottom, 132 + s.height);
  });
  // 下方：鈉離子
  const y = bottom + 30;
  svg += `<path d="M16 ${y - 14} H624" stroke="${LINE}"/>` + t(320, y + 6, L('trouble'), 12, INK, 'middle', 700);
  const gy = y + 24;
  svg += `<rect x="150" y="${gy}" width="200" height="18" fill="${POLY}" stroke="${POLY_LINE}"/><rect x="110" y="${gy + 18}" width="280" height="30" fill="${OXIDE}" stroke="${OXIDE_LINE}"/><rect x="110" y="${gy + 48}" width="280" height="28" fill="${SI}" stroke="${INK_2}"/>`;
  [[170, 26], [236, 36], [300, 24], [340, 34]].forEach(([x, dy]) => {
    svg += `<circle cx="${x}" cy="${gy + dy}" r="5.5" fill="${AMBER_L}" stroke="${AMBER}"/><path d="M${x - 2.6} ${gy + dy} h5.2 M${x} ${gy + dy - 2.6} v5.2" stroke="${AMBER}" stroke-width="1.2"/>`
      // 往下（往矽介面）的箭頭較長、往上的較短（審查意見：要看出往矽介面方向移動）
      + arrow(x + 11, gy + dy, x + 11, gy + dy - 6, RED, 1.1) + arrow(x + 11, gy + dy, x + 11, gy + dy + 11, RED, 1.3);
  });
  svg += lead(400, gy + 10, 347, gy + 30);
  svg += lead(150, gy + 9, 96, gy + 9) + t(92, gy + 13, L('gate'), 11, '#9d174d', 'end', 600)
    + lead(110, gy + 33, 96, gy + 33) + t(92, gy + 37, L('gateOxide'), 11, BLUE, 'end', 600)
    + lead(110, gy + 62, 96, gy + 62) + t(92, gy + 66, L('si'), 10.5, INK_2, 'end', 600);
  const sodium = para(404, gy + 14, L('sodium'), 210, 11, AMBER, 'start', 700);
  const moves = para(404, gy + 14 + sodium.height, L('moves'), 210, 10.5, INK_2, 'start');
  // 結果：電流對閘極電壓的曲線整條平移；虛線是原本的曲線，帶正電的鈉離子靠近矽介面時往左移（以 NMOS 為例）
  const ay = gy + 14 + sodium.height + moves.height - 2, curve = dx => `M${430 + dx} ${ay + 50}C${444 + dx} ${ay + 49} ${450 + dx} ${ay + 40} ${456 + dx} ${ay + 26}S${466 + dx} ${ay + 8} ${478 + dx} ${ay + 6}`;
  svg += sodium.svg + moves.svg + axes(414, ay + 2, 122, 52) + line(curve(26), '#64748b', 1.6, '4 3') + line(curve(0), WARM, 2.4) + go(479, ay + 28, 460, ay + 28, WARM, 1.8)
    + t(546, ay + 32, L('drift'), 12, RED, 'start', 700);
  return { svg, height: Math.ceil(Math.max(gy + 82, ay + 60) + 4) };
}

// ch09 交叉污染：檢查畫在機台的 Load Port 上，晶圓盒放上去時系統比對等級，相符打綠勾、不符打紅叉；
// 兩區之間不畫實體門（技術審查修正）。下排四格是微量銅的去向：從晶圓盒掉到前段機台的承載台 → 之後每一片晶圓的背面都沾到 →
// 在矽中往上擴散到電晶體 → 接面漏電。銅一律畫成橘點
function crossContamination(spec, en, kit) {
  const { L, t, para, arrow, icon } = tools(spec, en, kit);
  const head = para(320, 20, `${L('classes')}${en ? ', ' : '，'}${L('colorTag')}`, 560, 11.5, INK, 'middle', 700);
  let svg = head.svg;
  const top = 20 + head.height + 4;
  const zone = (x, paper, stroke, key) => box([paper, stroke], x, top, 296, 150, 8, 1.2) + t(x + 148, top + 20, L(key), 12.5, stroke, 'middle', 800);
  svg += zone(16, TEAL_XL, TEAL, 'frontEnd') + zone(328, '#fff4ea', RED, 'copperProc');
  // 機台：左上角的色條是等級，裡面是承載台與正在處理的晶圓；左側是 Load Port 與晶圓盒
  const tool = (x, tag, film) => box(['#ffffff', INK_2], x, top + 34, 124, 88, 6, 1.4) + box([tag, ''], x + 10, top + 42, 40, 8, 2) + box('steel', x - 44, top + 112, 44, 6)
    + box('steel', x + 56, top + 100, 12, 14) + box('steel', x + 26, top + 94, 72, 8, 2) + disc(x + 62, top + 84, 42, film, 5);
  const carrier = (x, tag) => line(`M${x + 11} ${top + 75}h14M${x + 13} ${top + 75}v4M${x + 23} ${top + 75}v4`, INK_2, 1.8) + box('steel', x, top + 79, 36, 33, 4) + box([tag, ''], x, top + 79, 36, 8, 3) + [94, 100, 106].map(dy => line(`M${x + 6} ${top + dy}h24`, INK_2, 1.6)).join('');
  svg += tool(156, TEAL, 'si') + carrier(116, RED) + tool(470, RED, 'cu') + carrier(430, RED);
  svg += bad(134, top + 54, 12) + good(448, top + 54, 12);
  svg += para(64, top + 92, L('block'), 88, 11, RED, 'middle', 700).svg + t(218, top + 138, L('tool'), 11, INK_2) + t(448, top + 134, L('carrier'), 11, INK_2) + t(532, top + 138, L('tool'), 11, INK_2);
  let y = top + 150 + 24;
  svg += icon('network', 40, y - 14, 20, BLUE);
  const check = para(68, y, L('check'), 540, 11, INK, 'start', 600);
  // 補回原句的主語：銅製程使用的機台、晶圓盒，甚至鑷子和手套（審查意見）
  const sep = para(68, y + check.height, en ? `${L('tweezers')} ${L('copperUse')} are ${L('separate')}` : `${L('copperUse')}${L('tweezers')}，${L('separate')}`, 540, 10.5, INK_2, 'start');
  svg += check.svg + sep.svg;
  y += check.height + sep.height + 6;
  const pedestal = (cx, py, half) => box('steel', cx - 6, py + 6, 12, 14) + box('steel', cx - half, py, half * 2, 7, 2);
  const rim = (cx, cy, rx) => [-0.72, -0.38, 0, 0.38, 0.72].map(a => cuDot(cx + rx * a, cy + 6.5 + rx * 0.32 * Math.sqrt(1 - a * a), 2.5)).join('');
  const arts = [
    // 接觸過銅的晶圓盒放進前段機台，銅點落在承載台上
    () => box(['#ffffff', INK_2], 62, 8, 82, 74, 4, 1.4) + box([TEAL, ''], 68, 14, 26, 6, 1.5) + pedestal(103, 56, 32) + `<g transform="translate(6 38) scale(1.05)">${line('M12 0h16M14 0v5M26 0v5', SLATE, 2)}${box('steel', 0, 5, 40, 34, 4)}${box([RED, ''], 0, 5, 40, 7, 3)}${[19, 25, 31].map(v => line(`M7 ${v}h26`, INK_2, 1.8)).join('')}</g>`
      + line('M44 30C58 18 78 22 92 40', WARM, 1.8, '4 3') + go(89, 36, 95, 45, WARM, 1.8) + [[79, 53], [90, 53], [101, 53], [112, 53], [125, 53], [54, 20], [68, 27], [82, 28]].map(([a, b]) => cuDot(a, b, 3)).join(''),
    // 之後上同一個承載台的晶圓，背面都沾到銅
    () => pedestal(36, 58, 26) + [18, 27, 36, 45, 54].map(a => cuDot(a, 55, 3)).join('') + disc(36, 32, 28, 'si', 5) + go(62, 48, 80, 48, WARM, 2) + [[104, 18], [114, 42], [124, 66]].map(([a, b]) => disc(a, b, 21, 'si', 4) + rim(a, b, 21)).join(''),
    // 銅由晶背往上擴散，跑進表面的電晶體
    () => box('si', 8, 26, 134, 52) + [26, 66, 106].map(a => box('dopN', a - 8, 26, 10, 7, 0, 0.8) + box('dopN', a + 12, 26, 10, 7, 0, 0.8) + box('gate', a + 2, 13, 10, 13, 0, 1)).join('')
      + [14, 26, 38, 50, 62, 74, 86, 98, 110, 122, 134].map(a => cuDot(a, 78, 3)).join('') + [[22, 66], [46, 68], [70, 66], [94, 68], [118, 66], [34, 57], [82, 56], [58, 50], [108, 50], [74, 40], [42, 44], [116, 36], [82, 31]].map(([a, b]) => cuDot(a, b, 2.4)).join('')
      + [28, 64, 100, 130].map((a, k) => go(a, 72, a, [42, 36, 40, 46][k], WARM, 1.7)).join(''),
    // 電晶體接面裡有銅，關不掉的電流往下漏
    () => box('si', 8, 48, 134, 36) + shape('dopN', 'M14 48H56V56Q54 64 44 64H14Z', 1) + shape('dopN', 'M136 48H94V56Q96 64 106 64H136Z', 1) + box('ox', 56, 44, 38, 4, 0, 1) + box('gate', 56, 14, 38, 30) + [50, 94].map(a => box('nit', a, 18, 6, 30, 0, 1)).join('')
      + [[90, 54], [96, 62], [104, 67], [116, 66], [128, 67]].map(([a, b]) => cuDot(a, b, 3)).join('') + go(90, 57, 58, 57, WARM, 2.2) + go(110, 60, 110, 82, WARM, 2.2) + bad(20, 20, 9)
  ];
  const steps = [`${L('trace')}${en ? ' ' : ''}${L('carried')}`, L('everyWafer'), `${L('diffuses')}${en ? ', ' : '，'}${L('reach')}`, L('leakYield')];
  const bw = 134, gap = (608 - 4 * bw) / 3;
  let bottom = 0;
  steps.forEach((text, i) => {
    const x = 16 + i * (bw + gap), p = para(x + bw / 2, y + bw * 0.6 + 16, text, bw + 4, 11, i === 3 ? RED : INK, 'middle', i === 3 ? 700 : 400);
    svg += pane(x, y, bw, 'bad', arts[i]()) + p.svg;
    if (i < 3) svg += arrow(x + bw + 3, y + bw * 0.3, x + bw + gap - 3, y + bw * 0.3, RED, 1.8);
    let h = y + bw * 0.6 + 16 + p.height;
    if (i === 3) { const hard = para(x + bw / 2, h + 2, L('hardTrace'), bw + 4, 11, INK_2); svg += hard.svg; h += hard.height + 2; }
    bottom = Math.max(bottom, h);
  });
  return { svg, height: Math.ceil(bottom) };
}

// ch09 看不見的敵人：同一片晶圓的剖面一步一步多一層；每做完一個步驟表面都沾上微粒與金屬原子，清洗後才乾淨。
// 下面兩個放大的電晶體：和閘極一樣大的微粒擋住圖形、通道斷開；金屬原子混進閘極氧化層，電流漏掉。
// 正文沒有列出步驟名稱與順序，所以只標「步驟」與「清洗」，不標次數（技術審查修正）
function cleanEverywhere(spec, en, kit) {
  const { L, t, para, arrow } = tools(spec, en, kit);
  const h1 = para(320, 24, `${L('every')}${en ? ', ' : '、'}${L('before')}`, 560, 12, INK, 'middle', 800);
  let svg = h1.svg;
  const y = 24 + h1.height + 4, w = 88, gap = 16, films = ['ox', 'poly', 'nit'];
  for (let i = 0; i < 6; i++) {
    const x = 16 + i * (w + gap), n = (i >> 1) + 1, wet = i % 2, top = 60 - n * 9, r = rng(31 + i * 7);
    let art = box('si', 8, 60, 72, 12) + films.slice(0, n).map((m, k) => box(m, 8, 51 - k * 9, 72, 9, 0, 1)).join('');
    if (wet) art += rinse(44, top, 36);
    else art += [0, 1, 2, 3, 4].map(k => speck(15 + k * 14 + r() * 5, top - 2.6, 2 + r() * 1.4)).join('') + [0, 1, 2, 3].map(k => dot([WARM, ''], 20 + k * 15 + r() * 6, top - 1.5, 1.5)).join('');
    svg += box(PAPERS[wet ? 'good' : 'bad'], x, y, w, 80, 7, 1) + `<g transform="translate(${x} ${y + 2})">${art}</g>`
      + t(x + w / 2, y + 96, L(wet ? 'clean' : 'step'), 11.5, wet ? TEAL : INK_2, 'middle', 700);
    if (i < 5) svg += arrow(x + w + 2, y + 40, x + w + gap - 2, y + 40, MUTED, 1.6);
  }
  // 放大的電晶體：矽、源汲極、閘極氧化層與閘極
  const zy = y + 116, pw = 296, ph = 142;
  const fet = cx => box('si', cx - 116, 98, 232, 30) + shape('dopN', `M${cx - 104} 98H${cx - 34}V104Q${cx - 36} 116 ${cx - 50} 116H${cx - 104}Z`, 1) + shape('dopN', `M${cx + 104} 98H${cx + 34}V104Q${cx + 36} 116 ${cx + 50} 116H${cx + 104}Z`, 1);
  const panes = [
    cx => fet(cx) + line(`M${cx - 38} 98V46H${cx + 38}V98`, SLATE, 1.5, '4 3') + shape('poly', `M${cx + 24} 98L${cx + 27} 84L${cx + 23} 70L${cx + 29} 58L${cx + 38} 56V98Z`)
      + shape('dark', `M${cx - 12} 98L${cx - 27} 88L${cx - 30} 72L${cx - 21} 58L${cx - 4} 53L${cx + 11} 59L${cx + 18} 74L${cx + 14} 90L${cx + 4} 98Z`) + line(`M${cx - 19} 70L${cx - 10} 62L${cx - 1} 62`, '#94a3b8', 1.6)
      + go(cx - 82, 106, cx - 22, 106, WARM, 2) + bad(cx - 8, 110, 9),
    cx => fet(cx) + box('ox', cx - 38, 88, 76, 10) + box('poly', cx - 38, 44, 76, 44) + [-46, 38].map(d => box('nit', cx + d, 48, 8, 50, 0, 1)).join('')
      + [[-29, 93], [-17, 95], [-6, 91], [5, 95], [17, 92], [28, 94], [42, 106], [50, 110], [60, 105]].map(([dx, dy]) => dot(['#fdba74', WARM], cx + dx, dy, 3.2, 1.3)).join('')
      + go(cx - 11.5, 74, cx - 11.5, 108, WARM, 2) + go(cx + 11.5, 74, cx + 11.5, 108, WARM, 2)
  ];
  ['particle', 'metal'].forEach((key, i) => {
    const x = 16 + i * (pw + 16);
    svg += box(['#ffffff', LINE], x, zy, pw, ph, 8, 1) + t(x + pw / 2, zy + 24, L(key), 12.5, INK, 'middle', 800) + `<g transform="translate(${x} ${zy})">${panes[i](pw / 2)}</g>`;
  });
  // 兩種污染都通往同一個結果
  const ky = zy + ph;
  svg += line(`M${16 + pw / 2} ${ky + 2}V${ky + 14}H${328 + pw / 2}V${ky + 2}`, WARM, 1.6) + go(320, ky + 14, 320, ky + 28, WARM, 1.8) + t(320, ky + 44, L('kill'), 13, RED, 'middle', 800);
  return { svg, height: ky + 54 };
}

// ch09 Q-Time：取代分支方框，根、根的說明與三種狀態照搬。時間條由綠到黃到紅，直立的上限線是 Q-Time；
// 括號把綠段與黃段一起標成「在規定時間內」；上方三個表面小剖面：剛洗完 → 長出極薄原生氧化層、吸附少量污染物 → 更厚、更多。
// 技術審查修正：快到期仍在規定時間內；不標時間數值；氧化層和緩增厚
function qtimeBar(spec, en, kit) {
  const { L, t, para, arrow, lead } = tools(spec, en, kit);
  const r1 = para(320, 24, L('root'), 400, 12.5, INK, 'middle', 800), r2 = para(320, 24 + r1.height, L('rootN'), 400, 10.5, INK_2);
  let svg = r1.svg + r2.svg;
  const sy = 24 + r1.height + r2.height + 16, bx = 40, bw = 560, gEnd = 300, yEnd = 420, by = sy + 82;
  // 三個表面小剖面
  const surf = (cx, ox, dots) => `<rect x="${cx - 46}" y="${sy + 30}" width="92" height="22" fill="${SI}" stroke="${INK_2}"/>` + (ox ? `<rect x="${cx - 46}" y="${sy + 30 - ox}" width="92" height="${ox}" fill="${OXIDE}" stroke="${OXIDE_LINE}" stroke-width=".8"/>` : '')
    + dots.map(d => `<circle cx="${cx - 40 + d * 8}" cy="${sy + 30 - ox - 3}" r="2.4" fill="${INK_2}"/>`).join('');
  svg += surf(140, 0, []) + surf(360, 2.5, [3, 8]) + surf(530, 4.5, [1, 4, 6, 9, 11]);
  svg += para(140, sy + 8, L('fresh'), 190, 9.5, TEAL, 'middle', 700).svg
    + lead(486, sy + 28, 478, sy + 40) + t(476, sy + 44, L('oxide'), 9.5, AMBER, 'end', 700)
    + lead(538, sy + 21, 534, sy + 14) + t(530, sy + 10, L('contam'), 9.5, INK_2, 'middle', 700);
  // 時間條
  svg += `<rect x="${bx}" y="${by}" width="${gEnd - bx}" height="18" fill="#bbf7d0" stroke="${GREEN}"/><rect x="${gEnd}" y="${by}" width="${yEnd - gEnd}" height="18" fill="${AMBER_L}" stroke="${AMBER}"/><rect x="${yEnd}" y="${by}" width="${bx + bw - yEnd}" height="18" fill="#fecaca" stroke="${RED}"/>`
    + `<path d="M${yEnd} ${by - 14} V${by + 26}" stroke="${INK}" stroke-width="2"/>` + t(yEnd, by - 18, L('qt'), 11, INK, 'middle', 800)
    + arrow(bx + bw, by + 9, bx + bw + 14, by + 9, INK_2, 1.2) + `<path d="M${bx} ${by - 2} V${by + 28}" stroke="${INK}" stroke-width="1.6"/>` + t(bx - 2, by + 40, L('start'), 9.5, INK, 'start', 700)
    + `<path d="M${bx} ${by - 6} V${by - 10} H${yEnd - 4} V${by - 6}" fill="none" stroke="${GREEN}" stroke-width="1.4"/>` + t((bx + yEnd) / 2, by - 14, L('b1'), 10.5, GREEN, 'middle', 800);
  // 三種處理
  const ly = by + 30;
  svg += arrow(170, by + 18, 170, ly + 22, GREEN, 1.4) + para(170, ly + 36, L('l1'), 200, 10.5, INK, 'middle', 700).svg
    + t(360, ly + 6, L('b2'), 10.5, AMBER, 'middle', 800) + arrow(360, ly + 10, 360, ly + 22, AMBER, 1.3) + para(360, ly + 36, L('l2'), 110, 10.5, INK, 'middle', 700).svg
    + t(510, ly + 6, L('b3'), 10.5, RED, 'middle', 800) + arrow(510, ly + 10, 510, ly + 22, RED, 1.3);
  const hd = para(510, ly + 36, L('held'), 170, 10.5, INK, 'middle', 700), dc = para(510, ly + 36 + hd.height, L('decide'), 170, 10, INK_2), yy = ly + 36 + hd.height + dc.height + 4;
  svg += hd.svg + dc.svg + arrow(500, yy - 6, 462, yy + 6, RED, 1.2) + arrow(520, yy - 6, 558, yy + 6, RED, 1.2);
  const rc = para(452, yy + 20, L('reclean'), 100, 10, INK, 'middle', 700), ot = para(566, yy + 20, L('other'), 110, 10, INK, 'middle', 700);
  svg += rc.svg + ot.svg;
  return { svg, height: Math.ceil(yy + 20 + Math.max(rc.height, ot.height) + 2) };
}

// ch09 常見異常：五張卡片，每張是一個清洗異常的小圖、名稱與結果；版式沿用其他章的異常卡
function cleanDefects(spec, en, kit) {
  const { L, para, arrow } = tools(spec, en, kit);
  const w = 115.2, gap = 8;
  const surf = (x, y, a = 10, b = w - 10) => `<rect x="${x + a}" y="${y + 48}" width="${b - a}" height="16" fill="${SI}" stroke="${INK_2}"/>`;
  const dots = (x, y, list) => list.map(d => `<circle cx="${x + d}" cy="${y + 44.5}" r="3.2" fill="#94a3b8" stroke="${INK}" stroke-width=".7"/>`).join('');
  const art = [
    // 清洗後微粒反而增加：左邊少、右邊多
    (x, y) => surf(x, y, 8, 50) + surf(x, y, 66, w - 8) + dots(x, y, [24, 38]) + dots(x, y, [70, 77, 84, 91, 98, 105]) + arrow(x + 52, y + 30, x + 64, y + 30, TEAL, 1.4),
    // 水痕：俯視圓環，邊緣深、內部淡
    (x, y) => `<circle cx="${x + w / 2}" cy="${y + 40}" r="24" fill="#f1f5f9" stroke="#94a3b8" stroke-width="5"/><circle cx="${x + w / 2}" cy="${y + 40}" r="24" fill="none" stroke="${INK_2}" stroke-width=".8"/>`,
    // 金屬污染：表面嵌著比微粒小的金屬原子
    (x, y) => surf(x, y) + [22, 36, 50, 66, 80, 94].map((d, k) => `<circle cx="${x + d}" cy="${y + 48 + (k % 2) * 2}" r="2" fill="${BLUE}"/>`).join(''),
    // 薄膜被吃掉太多：薄膜頂面低於目標虛線
    (x, y) => surf(x, y) + `<rect x="${x + 10}" y="${y + 40}" width="${w - 20}" height="8" fill="${TEAL_L}" stroke="${TEAL}"/><path d="M${x + 6} ${y + 30} H${x + w - 6}" stroke="${INK_2}" stroke-dasharray="3 2"/>`,
    // 圖形倒塌：兩根細高結構頂端互相靠攏
    (x, y) => surf(x, y) + `<path d="M${x + 38} ${y + 48} L${x + 50} ${y + 14} L${x + w / 2} ${y + 14} L${x + 46} ${y + 48} Z M${x + w - 38} ${y + 48} L${x + w - 50} ${y + 14} L${x + w / 2} ${y + 14} L${x + w - 46} ${y + 48} Z" fill="${TEAL_L}" stroke="${TEAL}"/>`
  ];
  const cards = [['more', 'moreR'], ['water', 'waterR'], ['metal', 'metalR'], ['film', 'filmR'], ['collapse', 'collapseR']];
  const texts = cards.map(([a, b]) => [para(0, 0, L(a), w - 14, 11, INK, 'middle', 700), para(0, 0, L(b), w - 14, 10)]);
  const head = Math.max(...texts.map(([a]) => a.height)), cardH = 88 + head + Math.max(...texts.map(([, b]) => b.height)) + 6;
  let svg = '';
  cards.forEach(([a, b], i) => {
    const x = 16 + i * (w + gap);
    svg += card(x, 12, w, cardH, '#ffffff', LINE) + art[i](x, 16) + para(x + w / 2, 100, L(a), w - 14, 11, INK, 'middle', 700).svg + para(x + w / 2, 100 + head + 2, L(b), w - 14, 10, RED).svg;
  });
  return { svg, height: 12 + cardH + 8 };
}

// ch09 清洗與乾燥條例總覽：左欄照搬根、根的說明與四類條例（名稱與結果），每張各畫一個做法，乾式氣相化學清潔那張以暖色標出；
// 右邊在真空腔體裡展開四步：原生氧化層 → 通入 NF₃ / NH₃ → 轉成固態鹽類 → 升溫至 > 100°C 昇華抽走，露出乾淨矽面。
// 技術審查修正：前三格載台是冷色、第四格才加熱；不畫電漿輝光（正文是遠端自由基）；全程沒有液滴
function cleanClauses(spec, en, kit) {
  const { L, t, para, arrow } = tools(spec, en, kit);
  const lw = 278, aw = 96, hi = 3, tx = 16 + aw + 16, tw = lw - aw - 24;
  const r1 = para(16 + lw / 2, 30, L('root'), lw - 20, 12.5, INK, 'middle', 800), r2 = para(16 + lw / 2, 30 + r1.height, L('rootN'), lw - 20, 11, INK_2);
  let svg = card(16, 12, lw, r1.height + r2.height + 14, TEAL_XL, TEAL, 6) + r1.svg + r2.svg;
  let y = 12 + r1.height + r2.height + 14 + 8;
  const fin = (x, top, base, w = 8) => box('si', x, top, w, base - top, 0, 1.4);
  const arts = [
    // 整批晶圓立在化學槽裡
    () => shape('water', 'M14 26H136V80H14Z', 0.1) + [34, 52, 70, 88, 106].map(a => shape('si', `M${a} 22c7 0 9 12 9 26s-2 26 -9 26s-9 -12 -9 -26s2 -26 9 -26z`, 1.6)).join('') + '<path d="M14 40H136V80H14Z" fill="#a5dff0" opacity=".5"/>' + line('M10 14V84H140V14', SLATE, 3) + line('M14 40H136', '#0e7490', 1.6) + [[24, 62], [124, 56], [120, 70], [22, 74]].map(([a, b]) => dot(['#ffffff', '#0e7490'], a, b, 3)).join(''),
    // 單片旋轉，噴嘴在中央噴新鮮藥液
    () => box('steel', 68, 60, 14, 24, 0, 1.6) + disc(75, 52, 54, 'si', 6) + '<path d="M70 26h10v18c8 3 28 4 34 8c-6 9 -72 9 -78 0c6 -4 26 -5 34 -8z" fill="#a5dff0" opacity=".85"/>' + shape('steel', 'M62 6h26v10l-7 10h-12l-7 -10z', 1.6) + line('M22 76C40 86 60 87 64 86', TEAL, 2.6) + go(26, 78, 15, 69, TEAL, 2.6),
    // 鹽類層往上昇華
    () => box('si', 14, 56, 122, 26, 0, 1.6) + shape(['#f5f5f4', '#57534e'], 'M14 56V46L26 40L38 46L50 39L62 45L74 39L86 46L98 40L110 46L124 40L136 46V56Z', 1.6) + [30, 60, 90, 120].map((a, k) => dot(['#e7e5e4', '#57534e'], a, 28 - (k % 2) * 6, 4, 1.4) + go(a, 22 - (k % 2) * 6, a, 7 - (k % 2) * 2, WARM, 2)).join(''),
    // 左：晶圓慢慢離開水面，水膜被拉回去；右：細高結構直立在沒有液面的流體裡
    () => shape('water', 'M8 54H22C28 54 29 50 30 46H44C45 50 46 54 52 54H64V82H8Z', 1.4) + box('si', 30, 12, 14, 62, 0, 1.6) + go(56, 44, 56, 14, TEAL, 2.4) + box(['#ede9fe', '#6d28d9'], 78, 10, 64, 72, 4, 1.4) + box('si', 82, 70, 56, 9, 0, 1.2) + [88, 106, 124].map(a => fin(a, 28, 70)).join('')
  ];
  let hy = 0;
  for (let i = 1; i <= 4; i++) {
    const on = i === hi, a = para(0, 0, L(`b${i}`), tw, 11.5, INK, 'start', 700), b = para(0, 0, L(`l${i}`), tw, 11), h = Math.max(aw * 0.6, a.height + b.height + 2) + 8, ty = y + h / 2 - (a.height + b.height + 2) / 2 + 10.5;
    svg += card(16, y, lw, h, '#ffffff', on ? WARM : LINE, 8) + pane(20, y + (h - aw * 0.6) / 2, aw, on ? 'bad' : 'plain', arts[i - 1]())
      + para(tx, ty, L(`b${i}`), tw, 11.5, on ? RED : INK, 'start', 700).svg + para(tx, ty + a.height + 2, L(`l${i}`), tw, 11, INK_2, 'start').svg;
    if (on) hy = y + h / 2;
    y += h + 6;
  }
  const bottom = y - 6;
  // 右：真空腔體，厚壁加底部抽氣口；裡面兩列、每列兩步
  const rx = 322, rw = 302, ty = 12, cw = 120, cg = 26, x0 = rx + 13;
  const labs = [['native'], ['gas'], ['salt', 'formula'], ['heat', 'sub']];
  const textOf = (keys, cx, yy) => { let at = yy, out = ''; keys.forEach((k, j) => { const p = para(cx, at, L(k), cw + 14, 11, j ? INK_2 : INK, 'middle', j ? 600 : 700); out += p.svg; at += p.height; }); return { svg: out, height: at - yy }; };
  const rowH = [0, 1].map(r => cw * 0.6 + 16 + Math.max(...[0, 1].map(k => textOf(labs[r * 2 + k], 0, 0).height)));
  const slack = Math.max(12, (bottom - ty - 44 - rowH[0] - rowH[1]) / 2);
  const y1 = ty + 40, y2 = y1 + rowH[0] + slack, cb = Math.max(bottom, y2 + rowH[1] + 6);
  svg += box(['#e2e8f0', SLATE], rx, ty, rw, cb - ty, 12, 1.4) + box(['#ffffff', SLATE], rx + 6, ty + 6, rw - 12, cb - ty - 12, 8, 1)
    + line(`M${16 + lw} ${hy}H${rx}`, WARM, 1.6, '4 3') + t(rx + 16, ty + 26, L('vac'), 12, INK, 'start', 800);
  const dx = rx + rw - 32 - textW(L('noLiquid'), 11);
  svg += t(rx + rw - 16, ty + 26, L('noLiquid'), 11, RED, 'end', 700) + `<path d="M${dx} ${ty + 12} c-5 7 -7 10 -7 13 a7 7 0 0 0 14 0 c0 -3 -2 -6 -7 -13 z" fill="${BLUE_XL}" stroke="${BLUE}"/>` + xmark(dx, ty + 22, 7, RED);
  // 分子：氮在中央，三個氟較大、三個氫較小
  const mol = (x, yy, f) => [[-6, 4], [6, 4], [0, -7]].map(([a, b]) => dot(f ? ['#5eead4', TEAL] : ['#ffffff', SLATE], x + a, yy + b, f ? 4.6 : 2.8, 1.2)).join('') + dot(['#7dd3fc', BLUE], x, yy, 4.6, 1.2);
  const stage = hot => box(hot ? 'hot' : 'glass', 10, 74, 130, 10, 2) + box('si', 16, 50, 118, 24);
  const cells = [
    stage() + box('ox', 16, 40, 118, 10),
    stage() + box('ox', 16, 40, 118, 10) + mol(34, 16, true) + mol(62, 24, false) + mol(90, 15, true) + mol(118, 23, false) + [48, 76, 104].map(a => go(a, 22, a, 38, TEAL, 1.6)).join(''),
    stage() + shape(['#f5f5f4', '#57534e'], 'M16 50V31L25 26L35 32L46 25L57 31L69 25L80 31L92 25L103 32L114 26L125 31L134 28V50Z') + [[26, 40], [44, 38], [62, 42], [80, 39], [98, 42], [116, 38], [128, 43]].map(([a, b]) => shape(['#e7e5e4', '#57534e'], `M${a - 5} ${b}L${a} ${b - 5}L${a + 5} ${b}L${a} ${b + 5}Z`, 0.9)).join(''),
    stage(true) + line('M16 50H134', TEAL, 2.4) + [[28, 38], [54, 32], [82, 37], [112, 31]].map(([a, b]) => shape(['#e7e5e4', '#57534e'], `M${a - 5} ${b}L${a} ${b - 5}L${a + 5} ${b}L${a} ${b + 5}Z`, 0.9) + go(a, b - 8, a, b - 24, WARM, 1.8)).join('')
  ];
  cells.forEach((art, i) => {
    const x = x0 + (i % 2) * (cw + cg), yy = i < 2 ? y1 : y2;
    svg += pane(x, yy, cw, i === 3 ? 'good' : 'plain', art) + textOf(labs[i], x + cw / 2, yy + cw * 0.6 + 16).svg;
    if (!(i % 2)) svg += arrow(x + cw + 4, yy + cw * 0.3, x + cw + cg - 4, yy + cw * 0.3, WARM, 2);
  });
  // 換列：從第二步的右側繞到第三步上方
  const mx = y2 - slack / 2 - 1, ex = x0 + 2 * cw + cg;
  svg += line(`M${ex + 3} ${y1 + cw * 0.3}h6V${mx}H${x0 + cw / 2}V${y2 - 6}`, WARM, 2) + go(x0 + cw / 2, y2 - 9, x0 + cw / 2, y2 - 1, WARM, 2);
  return { svg, height: Math.ceil(Math.max(bottom, cb)) + 10 };
}

// ch09 定量物理定律：取代毛細力的分支方框，根、根的說明、水與超臨界二氧化碳兩支及結果照搬。
// 左：水只剩結構之間、液面低於頂端呈下凹的彎月面，兩根細高結構上半段被拉向彼此、頂端貼住；
// 右：超臨界二氧化碳均勻充滿結構之間與上方，沒有液面線，結構直立。技術審查修正：不放表面張力與深寬比的數字
function dryCollapse(spec, en, kit) {
  const { L, t, para, arrow, lead } = tools(spec, en, kit);
  const r1 = para(320, 24, L('root'), 440, 12.5, INK, 'middle', 800), r2 = para(320, 24 + r1.height, L('rootN'), 440, 10.5, INK_2);
  let svg = r1.svg + r2.svg;
  const top = 24 + r1.height + r2.height + 14, pw = 296, xs = [16, 328];
  const heads = [para(0, 0, L('b1'), pw - 24, 12, INK, 'middle', 800), para(0, 0, L('b2'), pw - 24, 12, INK, 'middle', 800)], hh = Math.max(...heads.map(p => p.height));
  const res = [para(0, 0, L('l1'), pw - 24, 11, RED, 'middle', 700), para(0, 0, L('l2'), pw - 24, 11, TEAL, 'middle', 700)], rh = Math.max(...res.map(p => p.height));
  const ch = 20 + hh + 150 + rh + 14;
  xs.forEach((x, i) => {
    const cx = x + pw / 2, base = top + 20 + hh + 130, H = 100;
    svg += card(x, top, pw, ch, '#ffffff', LINE) + para(cx, top + 22, L(i ? 'b2' : 'b1'), pw - 24, 12, i ? VIOLET : BLUE, 'middle', 800).svg
      + `<rect x="${x + 40}" y="${base}" width="${pw - 80}" height="14" fill="${SI}" stroke="${INK_2}"/>`;
    const p1 = cx - 34, p2 = cx + 34, pwid = 14;
    if (!i) {
      // 水：液面低於頂端，彎月面下凹；結構上半段彎向彼此，頂端貼住
      svg += `<path d="M${p1 + 10} ${base} V${base - 34} Q${cx} ${base - 18} ${p2 - 10} ${base - 34} V${base} Z" fill="${BLUE_L}" stroke="${BLUE}"/>`
        + `<path d="M${p1} ${base} C${p1} ${base - 50}, ${cx - 18} ${base - 70}, ${cx - 15} ${base - H} H${cx} C${cx - 4} ${base - 70}, ${p1 + pwid} ${base - 50}, ${p1 + pwid} ${base} Z" fill="${TEAL_L}" stroke="${TEAL}"/>`
        + `<path d="M${p2} ${base} C${p2} ${base - 50}, ${cx + 18} ${base - 70}, ${cx + 15} ${base - H} H${cx} C${cx + 4} ${base - 70}, ${p2 - pwid} ${base - 50}, ${p2 - pwid} ${base} Z" fill="${TEAL_L}" stroke="${TEAL}"/>`
        + arrow(p1 + 16, base - 28, p1 + 30, base - 28, RED, 1.5) + arrow(p2 - 16, base - 28, p2 - 30, base - 28, RED, 1.5)
        + lead(cx + 8, base - 25, cx + 46, base - 46) + t(cx + 48, base - 48, L('men'), 10, BLUE, 'start', 700);
    } else {
      // 超臨界：整個區域均勻淡色，沒有液面線；結構直立
      svg += `<rect x="${x + 40}" y="${base - H - 16}" width="${pw - 80}" height="${H + 16}" fill="${PLASMA}" fill-opacity=".8"/>`
        + [p1, p2 - pwid].map(px => `<rect x="${px}" y="${base - H}" width="${pwid}" height="${H}" fill="${TEAL_L}" stroke="${TEAL}"/>`).join('');
    }
    svg += para(cx, top + ch - rh - 4, L(i ? 'l2' : 'l1'), pw - 24, 11, i ? TEAL : RED, 'middle', 700).svg;
  });
  return { svg, height: top + ch + 8 };
}

// ch09 現場異常徵兆：取代三大異常分支方框，每一列由左往右是成因 → 看到的樣子 → 對策；名稱與對策照搬方框。
// 一：殘留液面的彎月面把相鄰鰭片拉在一起 → 俯視兩兩併攏 → 水膜被 IPA 蒸氣拉開，鰭片直立。二：裸矽上的水滴蒸發、溶氧把矽溶在邊緣 → 俯視的環 → 帶著整層水膜傳送。
// 三：導線與阻障層同時泡在藥液裡，電子流向阻障層、導線側溶解 → 交界處的鼠咬孔 → 唑類分子蓋住銅面。
// 技術審查修正：英文正文沒有「接觸孔邊緣」，畫成導線與阻障層交界；不放數字
function cleanFailures(spec, en, kit) {
  const { L, t, para, breakAt, arrow } = tools(spec, en, kit);
  const PORT = '#9d174d';
  const fin = (x, dx, top = 14) => shape('si', `M${x} 74C${x} 48 ${x + dx * 0.4} 34 ${x + dx} ${top}h9C${x + 9 + dx * 0.4} 34 ${x + 9} 48 ${x + 9} 74Z`);
  const ground = box('si', 6, 74, 138, 10);
  const ringMol = (x, y) => shape(['#99f6e4', TEAL], `M${x} ${y - 5}L${x + 4.8} ${y - 1.5}L${x + 3} ${y + 4}H${x - 3}L${x - 4.8} ${y - 1.5}Z`, 1.3) + line(`M${x} ${y + 4}v3`, TEAL, 1.3);
  const rows = [
    ['b1', 'l1', 'paired',
      () => ground + [[18, 48], [92, 122]].map(([a, b]) => `<path d="M${a + 7} 74V48Q${(a + b + 9) / 2} 64 ${b + 2} 48V74Z" fill="#a5dff0" stroke="#0e7490" stroke-width="1.3"/>` + fin(a, 6) + fin(b, -6) + go(a + 9, 34, a + 18, 34, WARM, 1.8) + go(b, 34, b - 9, 34, WARM, 1.8)).join(''),
      () => box('low', 8, 8, 134, 74, 3, 1) + [18, 50, 82, 114].map(x => box('si', x, 13, 9, 64, 0, 1.2) + box('si', x + 9.6, 13, 9, 64, 0, 1.2) + `<rect x="${x - 3}" y="10.5" width="24.6" height="69" rx="4" fill="none" stroke="${WARM}" stroke-width="1.4" stroke-dasharray="4 2.5"/>`).join(''),
      () => '<path d="M62 74C78 72 80 28 100 25H144V74Z" fill="#a5dff0" stroke="#0e7490" stroke-width="1.3"/>' + ground + [14, 40, 66, 92, 118].map(x => fin(x, 0, 34)).join('') + shape('steel', 'M24 4h16l6 10l-8 6l-12 -8z', 1.2) + [[44, 24], [52, 20], [56, 30], [66, 26]].map(([x, y]) => dot(['#c4b5fd', '#6d28d9'], x, y, 2.6, 1)).join('') + go(100, 13, 134, 13, TEAL, 2.2)],
    ['b2', 'l2', 'ring',
      () => box('si', 6, 60, 138, 24) + shape('water', 'M36 60C30 28 52 18 75 18S120 28 114 60Z', 1.5) + [[30, 1], [120, -1]].map(([x, s]) => shape(['#475569', INK], `M${x - 7 * s} 60Q${x + 2 * s} 50 ${x + 14 * s} 60Z`, 1)).join('') + [[22, 20, 42, 34], [128, 20, 108, 34]].map(([a, b, c, d]) => dot(['#bae6fd', BLUE], a - 3, b - 4, 3, 1.1) + dot(['#bae6fd', BLUE], a + 3, b - 4, 3, 1.1) + go(a, b + 1, c, d, BLUE, 1.7)).join('') + [62, 75, 88].map(x => go(x, 15, x, 4, SLATE, 1.5)).join(''),
      () => box('si', 8, 8, 134, 74, 3) + '<circle cx="75" cy="45" r="26" fill="#e8edf3" stroke="#475569" stroke-width="7"/><circle cx="75" cy="45" r="29.5" fill="none" stroke="#0f172a" stroke-width=".9"/>',
      () => shape('water', 'M8 54H42V82H8Z', 0.4) + line('M6 42V84H44V42', SLATE, 2.4) + line('M8 54H42', '#0e7490', 1.4) + box(['#ffffff', SLATE], 108, 40, 36, 44, 3, 1.6) + [[118, 52], [134, 58], [122, 70]].map(([x, y]) => dot(['#c7d2fe', '#4338ca'], x - 2.6, y, 2.6, 1) + dot(['#c7d2fe', '#4338ca'], x + 2.6, y, 2.6, 1)).join('')
        + box('dark', 54, 42, 48, 4, 1) + box('si', 50, 35, 50, 7) + shape('water', 'M50 35V30Q50 25 56 25H94Q100 25 100 30V35Z', 1.2) + line('M26 34C32 10 110 6 124 28', TEAL, 2.2, '5 3.5') + go(121, 24, 126, 34, TEAL, 2.2) + good(75, 66, 8)],
    ['b3', 'l3', 'mouse',
      () => box('ox', 6, 34, 138, 50) + shape('water', 'M6 34V14Q22 9 38 14T70 14T102 14T144 13V34Z', 1.2) + box('cu', 14, 34, 74, 42) + box([PORT, '#701a35'], 88, 34, 16, 42) + `<path d="M88 34h-10c-1 5 1 8 4 9s5 0 6 -1z" fill="#cfeefa" stroke="${WARM}" stroke-width="1.6"/>`
        + [[58, 26], [72, 22]].map(([x, y]) => dot('cu', x, y, 5, 1.2) + line(`M${x - 2.6} ${y}h5.2M${x} ${y - 2.6}v5.2`, RED, 1.3)).join('') + go(80, 33, 77, 24, WARM, 1.5) + go(52, 60, 96, 60, BLUE, 2) + [[36, 60], [44, 60]].map(([x, y]) => dot(['#e0f2fe', BLUE], x, y, 3.4, 1.1) + line(`M${x - 1.8} ${y}h3.6`, BLUE, 1.2)).join(''),
      () => box('ox', 6, 10, 138, 72) + box('cu', 48, 10, 74, 48, 0, 1) + line('M46 10V60H124V10', PORT, 4) + [0, 1, 2, 3].map(k => `<path d="M122 ${11.5 + k * 11.4}a5.3 5.3 0 0 0 0 10.6z" fill="#ffffff" stroke="${WARM}" stroke-width="1.6"/>`).join(''),
      () => box('ox', 6, 26, 138, 56) + shape('water', 'M6 26V10Q22 5 38 10T70 10T102 10T144 9V26Z', 0.5) + box('cu', 48, 26, 64, 42, 0, 1) + line('M46 26V70H114V26', PORT, 4) + line('M48 25.4H112', TEAL, 2.6) + [54, 66, 78, 90, 102].map(x => ringMol(x + 2, 16)).join('') + good(130, 54, 8)]
  ];
  const w = 150, xs = [16, 192, 368], th = w * 0.6;
  let svg = t(320, 24, L('root'), 13, INK, 'middle', 800), y = 34;
  rows.forEach(([b, l, see, ...arts], r) => {
    const lab = para(xs[1] + w / 2, y + 22 + th + 15, L(see), w + 16, 11, RED, 'middle', 700), leaf = breakAt(0, 0, L(l), '並控', 94, 11.5, INK, 'start', 700);
    if (r) svg += `<path d="M16 ${y} H624" stroke="${LINE}"/>`;
    svg += t(16, y + 16, L(b), 12, INK, 'start', 800) + lab.svg;
    arts.forEach((art, i) => { svg += pane(xs[i], y + 22, w, i === 2 ? 'good' : 'bad', art()); });
    const mid = y + 22 + th / 2;
    svg += arrow(xs[0] + w + 4, mid, xs[1] - 4, mid, RED, 2) + arrow(xs[1] + w + 4, mid, xs[2] - 4, mid, TEAL, 2)
      + breakAt(xs[2] + w + 10, mid - leaf.height / 2 + 11, L(l), '並控', 94, 11.5, TEAL, 'start', 700).svg;
    if (see === 'mouse') svg += t(xs[1] + 81, y + 22 + 38, L('lineL'), 11, RED_D, 'middle', 700) + t(xs[1] + 30, y + 22 + 77, L('barL'), 11, PORT, 'middle', 700) + line(`M${xs[1] + 34} ${y + 22 + 66}L${xs[1] + 44} ${y + 22 + 56}`, MUTED, 1);
    y += 22 + th + 15 + lab.height + 2;
  });
  return { svg, height: Math.ceil(y + 2) };
}

export const PICTORIALS = { contaminants, crossContamination, cleanEverywhere, qtimeBar, cleanDefects, cleanClauses, dryCollapse, cleanFailures };
export { contaminants, crossContamination, cleanEverywhere, qtimeBar, cleanDefects, cleanClauses, dryCollapse, cleanFailures };
