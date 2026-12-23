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
  AMBER_XL,
  RED,
  RED_D,
  SI,
  LIGHT,
  tools,
  COPPER,
  PLASMA,
  VIOLET,
  GREEN,
  card,
  xmark,
  lawColumns,
  thinArrow,
  DIEL_C,
  BARRIER,
  OXIDE,
  OXIDE_LINE
} from './shared.js';


// ch09 污染有哪幾種：晶圓表面上的四種污染，各配常見來源；下方是鈉離子在閘極氧化層內往矽介面方向移動，造成 Vt 漂移（技術審查修正）
function contaminants(spec, en, kit) {
  const { L, t, para, arrow, lead } = tools(spec, en, kit);
  const zones = [['particle', 'particleSrc'], ['metal', 'metalSrc'], ['organic', 'organicSrc'], ['oxide', 'oxideSrc']];
  const w = 152;
  let svg = `<rect x="16" y="78" width="608" height="34" fill="${SI}" stroke="${INK_2}"/>`;
  const art = [
    x => `<circle cx="${x + 76}" cy="66" r="12" fill="#94a3b8" stroke="${INK_2}"/><circle cx="${x + 106}" cy="73" r="5" fill="#94a3b8" stroke="${INK_2}"/>`,
    x => [[56, 76], [72, 80], [90, 75], [104, 82], [120, 77]].map(([dx, y]) => `<circle cx="${x + dx}" cy="${y}" r="3.6" fill="${AMBER_L}" stroke="${AMBER}"/>`).join(''),
    x => `<path d="M${x + 40} 78 C${x + 44} 66, ${x + 66} 64, ${x + 78} 70 S${x + 108} 64, ${x + 114} 78 Z" fill="#d9f99d" stroke="#3f6212"/>`,
    x => `<rect x="${x + 4}" y="73" width="${w - 8}" height="5" fill="${TEAL_L}" stroke="${TEAL}"/>`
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
  svg += `<rect x="150" y="${gy}" width="200" height="18" fill="${AMBER_L}" stroke="${AMBER}"/><rect x="110" y="${gy + 18}" width="280" height="30" fill="${TEAL_XL}" stroke="${TEAL}"/><rect x="110" y="${gy + 48}" width="280" height="28" fill="#e2e8f0" stroke="${INK_2}"/>`;
  [[170, 26], [236, 36], [300, 24], [340, 34]].forEach(([x, dy]) => {
    svg += `<circle cx="${x}" cy="${gy + dy}" r="5.5" fill="${AMBER_L}" stroke="${AMBER}"/><path d="M${x - 2.6} ${gy + dy} h5.2 M${x} ${gy + dy - 2.6} v5.2" stroke="${AMBER}" stroke-width="1.2"/>`
      // 往下（往矽介面）的箭頭較長、往上的較短（審查意見：要看出往矽介面方向移動）
      + arrow(x + 11, gy + dy, x + 11, gy + dy - 6, RED, 1.1) + arrow(x + 11, gy + dy, x + 11, gy + dy + 11, RED, 1.3);
  });
  svg += lead(400, gy + 10, 347, gy + 30);
  svg += lead(150, gy + 9, 96, gy + 9) + t(92, gy + 13, L('gate'), 10.5, AMBER, 'end', 600)
    + lead(110, gy + 33, 96, gy + 33) + t(92, gy + 37, L('gateOxide'), 10.5, TEAL, 'end', 600)
    + lead(110, gy + 62, 96, gy + 62) + t(92, gy + 66, L('si'), 10.5, INK_2, 'end', 600);
  const sodium = para(404, gy + 14, L('sodium'), 210, 11, AMBER, 'start', 700);
  const moves = para(404, gy + 14 + sodium.height, L('moves'), 210, 10.5, INK_2, 'start');
  const drift = para(404, gy + 18 + sodium.height + moves.height, L('drift'), 210, 11.5, RED, 'start', 700);
  svg += sodium.svg + moves.svg + drift.svg;
  return { svg, height: Math.ceil(Math.max(gy + 82, gy + 18 + sodium.height + moves.height + drift.height) + 6) };
}

// ch09 交叉污染：檢查畫在機台的 Load Port 上，晶圓盒放上去時系統比對等級，相符打綠勾、不符打紅叉；
// 兩區之間不畫實體門（技術審查修正）。下排沿用原本的流程：微量銅如何擴大成良率損失
function crossContamination(spec, en, kit) {
  const { L, t, para, arrow, icon } = tools(spec, en, kit);
  const head = para(320, 20, `${L('classes')}${en ? ', ' : '，'}${L('colorTag')}`, 560, 11.5, INK, 'middle', 700);
  let svg = head.svg;
  const top = 20 + head.height + 8;
  const zone = (x, fill, stroke, key) => `<rect x="${x}" y="${top}" width="296" height="154" rx="8" fill="${fill}" stroke="${stroke}"/>` + t(x + 148, top + 20, L(key), 12, stroke, 'middle', 700);
  svg += zone(16, TEAL_XL, TEAL, 'frontEnd') + zone(328, AMBER_XL, AMBER, 'copperProc');
  // 機台、Load Port 與晶圓盒；晶圓盒上的色條代表污染等級
  const tool = (x, tag) => `<rect x="${x}" y="${top + 46}" width="110" height="80" rx="6" fill="#ffffff" stroke="${INK_2}" stroke-width="1.3"/><rect x="${x + 10}" y="${top + 56}" width="40" height="8" rx="2" fill="${tag}"/>`
    + `<rect x="${x - 40}" y="${top + 112}" width="40" height="5" fill="#cbd5e1" stroke="${INK_2}"/>`;
  const carrier = (x, tag) => `<rect x="${x}" y="${top + 84}" width="34" height="28" rx="4" fill="#ffffff" stroke="${INK_2}" stroke-width="1.3"/><rect x="${x}" y="${top + 84}" width="34" height="7" rx="2" fill="${tag}"/>` + [98, 104].map(dy => `<path d="M${x + 5} ${top + dy} h24" stroke="${MUTED}"/>`).join('');
  svg += tool(150, TEAL) + carrier(113, AMBER) + tool(462, AMBER) + carrier(425, AMBER);
  // 比對結果：不符禁止進機台、相符打勾
  svg += `<circle cx="130" cy="${top + 62}" r="12" fill="#ffffff" stroke="${RED}" stroke-width="1.6"/><path d="M124 ${top + 56} l12 12 M136 ${top + 56} l-12 12" stroke="${RED}" stroke-width="2"/>`
    + `<circle cx="442" cy="${top + 62}" r="12" fill="#ffffff" stroke="${GREEN}" stroke-width="1.6"/>` + icon('check', 432, top + 52, 20, GREEN);
  const block = para(84, top + 132, L('block'), 150, 10.5, RED, 'middle', 700);
  svg += block.svg + t(205, top + 144, L('tool'), 10.5, INK_2) + t(442, top + 136, L('carrier'), 10.5, INK_2) + t(517, top + 144, L('tool'), 10.5, INK_2);
  let y = top + 154 + 22;
  svg += icon('network', 40, y - 14, 20, BLUE);
  const check = para(68, y, L('check'), 540, 11, INK, 'start', 600);
  // 補回原句的主語：銅製程使用的機台、晶圓盒，甚至鑷子和手套（審查意見）
  const sep = para(68, y + check.height, en ? `${L('tweezers')} ${L('copperUse')} are ${L('separate')}` : `${L('copperUse')}${L('tweezers')}，${L('separate')}`, 540, 10.5, INK_2, 'start');
  svg += check.svg + sep.svg;
  y += check.height + sep.height + 22;
  // 下排：微量銅如何擴大成良率損失
  const steps = [`${L('trace')}${en ? ' ' : ''}${L('carried')}`, L('everyWafer'), `${L('diffuses')}${en ? ', ' : '，'}${L('reach')}`, L('leakYield')];
  const bw = 140, gap = (608 - 4 * bw) / 3;
  const ps = steps.map(text => para(0, 0, text, bw - 16, 10.5, INK).height);
  const bh = Math.max(...ps) + 20;
  steps.forEach((text, i) => {
    const x = 16 + i * (bw + gap);
    // 文字在方框內垂直置中
    svg += `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="6" fill="${i === 3 ? '#fff1f2' : LIGHT}" stroke="${i === 3 ? RED : LINE}"/>` + para(x + bw / 2, y + (bh - ps[i]) / 2 + 10, text, bw - 16, 10.5, i === 3 ? RED : INK, 'middle', i === 3 ? 700 : 400).svg;
    if (i < 3) svg += arrow(x + bw + 2, y + bh / 2, x + bw + gap - 2, y + bh / 2);
  });
  const hard = para(16 + 3 * (bw + gap) + bw / 2, y + bh + 16, L('hardTrace'), bw + 20, 10.5, MUTED);
  return { svg: svg + hard.svg, height: Math.ceil(y + bh + 16 + hard.height) };
}

// ch09 看不見的敵人：一條製程帶，相同的灰色方塊只標「步驟」，方塊之間插入清洗的水滴；左下放大晶圓表面的一顆微粒與幾個金屬原子。
// 技術審查修正：正文沒有列出步驟名稱與順序，方塊不畫成特定製程；不標次數
function cleanEverywhere(spec, en, kit) {
  const { L, t, para, arrow, icon } = tools(spec, en, kit);
  const h1 = para(320, 24, `${L('every')}${en ? ', ' : '、'}${L('before')}`, 560, 12, INK, 'middle', 800);
  let svg = h1.svg;
  const y = 24 + h1.height + 12, bw = 64, gap = 45, xs = Array.from({ length: 6 }, (_, i) => 26 + i * (bw + gap));
  xs.forEach((x, i) => {
    svg += `<rect x="${x}" y="${y}" width="${bw}" height="34" rx="6" fill="#e2e8f0" stroke="${INK_2}"/>` + t(x + bw / 2, y + 21, L('step'), 10.5, INK_2, 'middle', 700);
    if (i < 5) svg += `<path d="M${x + bw} ${y + 17} H${x + bw + gap}" stroke="${MUTED}" stroke-width="1.2"/>` + icon('drop', x + bw + gap / 2 - 9, y + 8, 18, BLUE) + t(x + bw + gap / 2, y + 46, L('clean'), 9.5, BLUE, 'middle', 700);
  });
  // 放大：晶圓表面的一顆微粒與幾個金屬原子，足以讓電晶體失效
  const zy = y + 70;
  svg += `<rect x="40" y="${zy + 40}" width="240" height="22" fill="${SI}" stroke="${INK_2}"/><circle cx="110" cy="${zy + 30}" r="10" fill="#94a3b8" stroke="${INK}"/>`
    + [[170, 37], [186, 36.5], [202, 37.5], [178, 38]].map(([a, b]) => `<circle cx="${a}" cy="${zy + b}" r="2.6" fill="${BLUE}"/>`).join('')
    + t(110, zy + 12, L('particle'), 10.5, INK, 'middle', 700) + t(186, zy + 24, L('metal'), 10.5, BLUE, 'middle', 700)
    + arrow(296, zy + 44, 360, zy + 44, RED, 1.8) + icon('transistor', 368, zy + 24, 38, RED) + xmark(404, zy + 58, 5, RED)
    + t(420, zy + 49, L('kill'), 11, RED, 'start', 800);
  return { svg, height: zy + 74 };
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

// ch09 清洗與乾燥條例總覽：左欄照搬根、根的說明與四類條例（名稱與結果），乾式氣相化學清潔那張以琥珀色標出；
// 右邊在真空腔體裡展開四個小剖面：原生氧化層 → 通入 NF₃ / NH₃ → 轉成固態鹽類 → 升溫至 > 100°C 昇華抽走，露出乾淨矽面。
// 技術審查修正：前三格載台是冷色、第四格才加熱；不畫電漿輝光（正文是遠端自由基）；全程沒有液滴
function cleanClauses(spec, en, kit) {
  const { L, t, para, arrow, lead } = tools(spec, en, kit);
  const lw = 224, hi = 3;
  const r1 = para(16 + lw / 2, 30, L('root'), lw - 20, 12, INK, 'middle', 800), r2 = para(16 + lw / 2, 30 + r1.height, L('rootN'), lw - 20, 10, INK_2);
  let svg = card(16, 12, lw, r1.height + r2.height + 16, TEAL_XL, TEAL, 6) + r1.svg + r2.svg;
  let y = 12 + r1.height + r2.height + 16 + 10;
  const cardsY = [];
  for (let i = 1; i <= 4; i++) {
    const on = i === hi, a = para(0, 0, L(`b${i}`), lw - 20, 11, INK, 'middle', 700), b = para(0, 0, L(`l${i}`), lw - 20, 10), h = a.height + b.height + 12;
    svg += card(16, y, lw, h, on ? AMBER_XL : '#ffffff', on ? AMBER : LINE, 6) + para(16 + lw / 2, y + 16, L(`b${i}`), lw - 20, 11, on ? AMBER : INK, 'middle', 700).svg + para(16 + lw / 2, y + 16 + a.height, L(`l${i}`), lw - 20, 10, INK_2).svg;
    cardsY.push([y, h]);
    y += h + 6;
  }
  const leftBottom = y - 6;
  // 右：真空腔體裡的四個小剖面
  const rx = 262, rw = 362, [hy, hh] = cardsY[hi - 1], ty = 22, sw = 66, g = 22, xs = [0, 1, 2, 3].map(i => rx + 14 + i * (sw + g)), sy = ty + 60;
  // 從乾式氣相化學清潔那張卡轉折連到右邊的腔體
  svg += `<path d="M${16 + lw} ${hy + hh / 2} H${rx - 11} V${ty + 100} H${rx}" fill="none" stroke="${AMBER}" stroke-dasharray="4 3"/>` + `<rect x="${rx}" y="${ty}" width="${rw}" height="168" rx="10" fill="#ffffff" stroke="${AMBER}"/>` + t(rx + 12, ty + 18, L('vac'), 10.5, AMBER, 'start', 800);
  xs.forEach((x, i) => {
    const hot = i === 3;
    svg += `<rect x="${x - 2}" y="${sy + 30}" width="${sw + 4}" height="8" fill="${hot ? '#fdba74' : BLUE_L}" stroke="${hot ? RED : BLUE}" stroke-width=".8"/><rect x="${x}" y="${sy + 12}" width="${sw}" height="18" fill="${SI}" stroke="${INK_2}"/>`;
    if (i < 2) svg += `<rect x="${x}" y="${sy + 7}" width="${sw}" height="5" fill="${OXIDE}" stroke="${OXIDE_LINE}" stroke-width=".8"/>`;
    if (i === 1) svg += [8, 26, 44, 62].map(d => `<circle cx="${x + d}" cy="${sy - 12 + (d % 3) * 3}" r="2.4" fill="${TEAL_L}" stroke="${TEAL}"/><circle cx="${x + d + 4}" cy="${sy - 12 + (d % 3) * 3}" r="2.4" fill="${BLUE_L}" stroke="${BLUE}"/>`).join('');
    if (i === 2) svg += `<rect x="${x}" y="${sy}" width="${sw}" height="12" fill="#f5f5f4" stroke="${INK_2}" stroke-width=".8"/>` + Array.from({ length: 8 }, (_, k) => `<circle cx="${x + 5 + k * 8}" cy="${sy + 6 + (k % 2) * 2 - 1}" r="2" fill="#d6d3d1" stroke="${MUTED}" stroke-width=".5"/>`).join('');
    if (hot) svg += [10, 30, 50, 66].map((d, k) => `<circle cx="${x + d}" cy="${sy - 4 - k * 5}" r="2.2" fill="#d6d3d1" stroke="${MUTED}" stroke-width=".6"/>` + thinArrow(x + d, sy - 8 - k * 5, x + d, sy - 18 - k * 5, MUTED, 1)).join('')
      + Array.from({ length: 4 }, (_, k) => `<path d="M${x + 10 + k * 18} ${sy + 44} q3 4 0 8" fill="none" stroke="${RED}" stroke-width="1.2"/>`).join('');
    if (i < 3) svg += arrow(x + sw + 3, sy + 20, x + sw + g - 3, sy + 20, AMBER, 1.5);
  });
  const lab = [['native'], ['gas'], ['salt', 'formula'], ['heat', 'sub']];
  xs.forEach((x, i) => { let yy = sy + 66; lab[i].forEach((k, j) => { const p = para(x + sw / 2, yy, L(k), sw + 26, 9.5, j ? INK_2 : INK, 'middle', j ? 600 : 700); svg += p.svg; yy += p.height; }); });
  // 沒有液滴：劃掉的水滴
  const dx = rx + 160, dyy = ty + 18;
  svg += `<path d="M${dx} ${dyy - 12} c-5 7 -7 10 -7 13 a7 7 0 0 0 14 0 c0 -3 -2 -6 -7 -13 z" fill="${BLUE_XL}" stroke="${BLUE}"/>` + xmark(dx, dyy - 3, 7, RED) + t(dx + 14, dyy + 1, L('noLiquid'), 9.5, RED, 'start', 700);
  return { svg, height: Math.max(leftBottom, ty + 168) + 10 };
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

// ch09 現場異常徵兆：取代三大異常分支方框，三欄各畫一個外觀；名稱與對策照搬方框。
// A 俯視鰭片兩兩頂端併攏（間距窄寬交替）；B 俯視的咖啡環狀殘留物；C 剖面銅色導線外包阻障層，靠近交界處的導線側出現一排半圓孔洞。
// 技術審查修正：英文正文沒有「接觸孔邊緣」，畫成導線與阻障層交界；不指明哪一種金屬是陽極；不放數字
function cleanFailures(spec, en, kit) {
  const { L, t, para, lead } = tools(spec, en, kit);
  const cols = [['b1', 'l1'], ['b2', 'l2'], ['b3', 'l3']], bodyH = 172;
  const tree = lawColumns(L, para, 12, 'root', cols, bodyH, (i, x, y, cw) => {
    let out = '';
    if (i === 0) {
      // 俯視：鰭片兩兩頂端併攏
      out += `<rect x="${x + 22}" y="${y + 20}" width="${cw - 44}" height="92" rx="4" fill="#f1f5f9" stroke="${LINE}"/>`;
      // 兩兩併在一起：同一對之間幾乎沒有間隙，對與對之間的間距變寬（窄、寬交替）
      for (let k = 0; k < 4; k++) { const fx = x + 36 + k * 34; out += `<rect x="${fx}" y="${y + 26}" width="9" height="80" fill="${TEAL_L}" stroke="${TEAL}"/><rect x="${fx + 10}" y="${y + 26}" width="9" height="80" fill="${TEAL_L}" stroke="${TEAL}"/><rect x="${fx - 2}" y="${y + 23}" width="23" height="86" rx="4" fill="none" stroke="${RED}" stroke-dasharray="3 2"/>`; }
      out += para(x + cw / 2, y + 132, L('paired'), cw - 20, 10, RED, 'middle', 700).svg;
      return out;
    }
    if (i === 1) {
      out += `<rect x="${x + 22}" y="${y + 20}" width="${cw - 44}" height="92" rx="4" fill="#f1f5f9" stroke="${LINE}"/><circle cx="${x + cw / 2}" cy="${y + 66}" r="32" fill="#f8fafc" stroke="#94a3b8" stroke-width="7"/><circle cx="${x + cw / 2}" cy="${y + 66}" r="35.5" fill="none" stroke="${INK_2}" stroke-width=".8"/>`
        + para(x + cw / 2, y + 132, L('ring'), cw - 20, 10, RED, 'middle', 700).svg;
      return out;
    }
    // 剖面：導線外包阻障層，靠近交界處的導線側一排半圓孔洞
    const lx = x + 58, lw2 = 80, ly = y + 34, lh = 62;
    out += `<rect x="${x + 18}" y="${y + 22}" width="${cw - 36}" height="86" fill="${DIEL_C}" stroke="${INK_2}"/><rect x="${lx - 3}" y="${ly}" width="${lw2 + 6}" height="${lh + 3}" fill="${BARRIER}"/><rect x="${lx}" y="${ly}" width="${lw2}" height="${lh}" fill="${COPPER}"/>`
      + [0, 1, 2, 3].map(k => `<path d="M${lx + lw2} ${ly + 12 + k * 13} a5 5 0 0 0 0 10 Z" fill="#ffffff" stroke="${RED}" stroke-width="1"/>`).join('')
      + t(lx + lw2 / 2 - 6, ly + lh / 2 + 4, L('lineL'), 9.5, RED_D, 'middle', 700) + lead(lx - 3, ly + 50, x + 26, y + 120) + t(x + 22, y + 130, L('barL'), 9.5, BARRIER, 'start', 700)
      + para(x + cw - 20, y + 130, L('mouse'), 110, 9.5, RED, 'end', 700).svg + lead(lx + lw2 - 4, ly + 47, x + cw - 40, y + 118);
    return out;
  });
  return { svg: tree.svg, height: tree.bottom + 8 };
}

export const PICTORIALS = { contaminants, crossContamination, cleanEverywhere, qtimeBar, cleanDefects, cleanClauses, dryCollapse, cleanFailures };
export { contaminants, crossContamination, cleanEverywhere, qtimeBar, cleanDefects, cleanClauses, dryCollapse, cleanFailures };
