import { icon } from './icons.js';
// 小場景工具（4.5.0）：材料色、方塊、箭頭、晶圓、晶圓盒等；scenes.js 不匯入任何檔案，不會形成循環
import { MAT, SLATE, TEAL, WARM, BLUE, VIOLET, box, shape, dot, oval, line, go, bad, good, disc, wafer, foup, balls, heat } from './pictorials/scenes.js';

export const esc = text => String(text).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const L = (en, zh, enText) => (en ? enText : zh);

// 文字與箭頭小工具：箭頭頭直接畫成三角形，不依賴 <defs>，複製單張 SVG 時也完整
// 圖內文字下限（3.5.4）：較小的字級一律提高到 11，手機以 700px 寬顯示時才有 12px
const MIN_TEXT = 11;
const tx = (x, y, label, size = 12, fill = '#0f172a', anchor = 'middle') => `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${fill}" font-size="${Math.max(size, MIN_TEXT)}">${esc(label)}</text>`;
function arrow(x1, y1, x2, y2, color = '#0f766e', width = 1.5) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = 6;
  const p = (r, s) => `${(x2 - h * Math.cos(a + s * r)).toFixed(1)} ${(y2 - h * Math.sin(a + s * r)).toFixed(1)}`;
  return `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${color}" stroke-width="${width}" fill="none"/><path d="M${x2} ${y2} L${p(0.45, 1)} L${p(0.45, -1)} Z" fill="${color}"/>`;
}

// sourced：圖內有出自正文的數字時（第 2 階段起，Sam 2026-11-03 核可），改用「依正文數值繪製」標章並寫明數值出處
// phone：手機切段的個別指定（見 figure-phone.js），不給就由程式依圖內空隙判斷
export function frame(caption, en, body, height = 232, key = '', sourced = null, phone = '') {
  const badge = sourced ? L(en, '依正文數值繪製', 'Drawn from values in the text') : L(en, '示意 · 未按比例', 'Schematic · not to scale');
  const source = sourced ? (en ? sourced.en : sourced.zh) : L(en, '沒有量測值。名稱取自本章，不另編數字。', 'No measured values. Names come from this chapter. No added numbers.');
  return `<figure class="chapter-figure"${key ? ` data-figure="${key}"` : ''}${phone ? ` data-phone="${esc(phone)}"` : ''}><svg viewBox="0 0 640 ${height}" role="img" aria-label="${esc(`${caption}. ${badge}. ${source}`)}">${body}</svg><figcaption><button type="button" class="figure-open" aria-haspopup="dialog" aria-label="${esc(L(en, `看整張：${caption}`, `See whole figure: ${caption}`))}">${icon('expand')}<span>${L(en, '看整張', 'See whole figure')}</span></button><span class="illus-badge">${esc(badge)}</span><span class="figure-caption">${esc(caption)}</span><span class="figure-source">${esc(source)}</span></figcaption></figure>`;
}

// 把畫在 (0,0) 的小場景搬到定位
const at = (x, y, art, k = 1) => `<g transform="translate(${x} ${y})${k === 1 ? '' : ` scale(${k})`}">${art}</g>`;
// 斜看的晶圓表面（晶粒排成格子），與 disc 的橢圓比例相同
const flatWafer = (cx, cy, r, dies, mark) => `<g transform="translate(${cx} ${cy}) scale(1 .32)">${wafer(0, 0, r, dies, mark)}</g>`;

function flow(labels) {
  const gap = 14;
  const width = (608 - gap * (labels.length - 1)) / labels.length;
  return labels.map((label, index) => {
    const x = 16 + index * (width + gap);
    const arrow = index < labels.length - 1
      ? `<path d="M${x + width + 1} 78 h${gap - 2}" stroke="#0f766e" stroke-width="1.5"/>`
      : '';
    return `<rect x="${x}" y="48" width="${width}" height="58" rx="4" fill="#f8fafc" stroke="#334155"/><text x="${x + width / 2}" y="81" text-anchor="middle" fill="#0f172a" font-size="12">${esc(label)}</text>${arrow}`;
  }).join('');
}

// 晶片的一生（4.5.0 改畫）：原本是六個空方框，封裝之後的測試也不見了。改成八站、兩列，同一片晶圓一路變成晶片；
// 站名用正文的旅程地圖，原有六個名稱都保留，投片與前段製程用「晶圓廠」框在一起。螢幕上的紅色那一層就是光罩上的鉻圖形
function life(en) {
  // 同一層圖形：設計螢幕與光罩共用
  const gateLayer = 'M12 6V54M36 6V30H54V54M78 6V54';
  const strokes = (d, w, fill, edge) => line(d, edge, w + 1.6).replaceAll('round', 'butt') + line(d, fill, w).replaceAll('round', 'butt');
  const arts = [
    // 設計：螢幕上的佈局，多層疊在一起
    box('steel', 6, 0, 120, 74, 4) + box(['#ffffff', SLATE], 13, 6, 106, 61, 1) + line('M54 74h24l3 12h-30z', SLATE, 1.2) + line('M44 87h44', SLATE, 2.6)
      + at(21, 7, box(MAT.epi, 4, 14, 82, 12, 0, 0.8) + box(MAT.epi, 4, 36, 82, 12, 0, 0.8) + strokes(gateLayer, 7, ...MAT.poly) + [10, 47].map(y => box(MAT.cu, 0, y - 2.5, 90, 5, 0, 0.8)).join('') + [[12, 10], [78, 10], [54, 47]].map(([x, y]) => box(MAT.dark, x - 2, y - 2, 4, 4, 0, 0)).join('')),
    // 光罩：斜看的玻璃板，鉻圖形與螢幕上的那一層相同
    shape(MAT.glass, 'M4 76V82H96L130 18V12Z') + `<g transform="matrix(1 0 -.53 1 0 0)">${shape(MAT.glass, 'M44.3 12H136.4V76H44.3Z')}${line('M48 15.5H132.7V72.5H48Z', MAT.dark[1], 4).replaceAll('round', 'miter')}${at(45.5, 13.5, strokes(gateLayer, 7, ...MAT.dark))}</g>`,
    // 投片：空白晶圓放進晶圓盒
    disc(36, 50, 34, 'si', 4) + go(74, 50, 88, 50, TEAL, 2.2) + foup(90, 22, 1.02),
    // 前段製程：同一片晶圓，上面疊了好幾層、分成一顆顆晶粒；放大圈是電晶體與金屬導線的剖面
    disc(54, 66, 50, 'si', 6) + disc(54, 63, 50, 'ox', 2) + disc(54, 60, 50, 'cu', 2) + flatWafer(54, 57, 50, 8)
      + line('M66 50L86 42', SLATE, 1, '2 2') + `<clipPath id="life-lens"><circle cx="106" cy="30" r="25"/></clipPath><g clip-path="url(#life-lens)">${box(MAT.low, 80, 4, 52, 40, 0, 0)}${box(MAT.si, 78, 43, 56, 14, 0, 1)}${[92, 106, 120].map(x => box(MAT.gate, x - 3, 37, 6, 6, 0, 0.8) + box(MAT.w, x + 5.5, 31, 2.6, 12, 0, 0.5)).join('')}${[86, 97, 109, 121].map(x => box(MAT.cu, x, 25, 6.5, 6, 0, 0.8)).join('')}${[99, 111].map(x => box(MAT.cu, x, 18, 3, 7, 0, 0.8)).join('')}${box(MAT.cu, 88, 9, 34, 9, 0, 0.8)}</g>` + dot(['none', SLATE], 106, 30, 25, 1.6),
    // 晶圓測試：探針落在一顆晶粒上；測過不合格的晶粒塗成橘色
    disc(65, 72, 56, 'si', 6) + flatWafer(65, 72, 56, 7, (i, j) => ([[1, 2], [4, 1], [5, 4], [2, 5]].some(([a, b]) => a === i && b === j) ? 'hot' : 'die'))
      + box('steel', 52, -4, 26, 10, 2) + oval('board', 65, 11, 42, 6) + [-14, -7, 0, 7, 14].map(d => line(`M${65 + d * 1.5} 15L${65 + d * 0.4} 70`, SLATE, 1.3)).join(''),
    // 封裝：鑽石刀沿切割道切開，一顆晶粒封進膠體，底下是錫球
    line('M0 62H60', BLUE, 2.4) + [0, 21.5, 43].map(x => box('die', x, 46, 17, 14, 0, 1)).join('') + dot('steel', 19.2, 26, 22, 1.4) + line(Array.from({ length: 24 }, (_, i) => { const a = (i * Math.PI) / 12; return `M${(19.2 + 22 * Math.cos(a)).toFixed(1)} ${(26 + 22 * Math.sin(a)).toFixed(1)}L${(19.2 + 25 * Math.cos(a)).toFixed(1)} ${(26 + 25 * Math.sin(a)).toFixed(1)}`; }).join(''), SLATE, 1.4) + dot('dark', 19.2, 26, 5)
      + go(62, 54, 74, 54, TEAL, 2) + shape('mold', 'M84 28H122L126 52H80Z') + box('die', 92, 42, 22, 8, 0, 1) + line('M95 42C90 30 85 40 84 51M111 42C116 30 121 40 122 51', MAT.cu[0], 1.5) + box('board', 77, 52, 52, 7) + balls(79, 63.5, 48, 6, 3.6),
    // 最終測試：封裝好的晶片壓進測試座再測一次
    box('dark', 46, -2, 38, 14, 2) + go(65, 14, 65, 26, TEAL, 2.2) + box('mold', 38, 30, 54, 12, 1) + box('board', 36, 42, 58, 5) + balls(40, 51, 50, 7, 3.4) + shape('steel', 'M18 36H30V57H100V36H112V72H18Z') + [0, 1, 2, 3, 4, 5, 6].map(i => line(`M${43.6 + i * 7.15} 55V72`, WARM, 1.4)).join('') + box('board', 4, 72, 122, 9) + good(112, 14, 10),
    // 出貨
    box(['#ffffff', SLATE], 2, 14, 82, 52, 2, 1.6) + shape(['#ffffff', SLATE], 'M84 28H106L120 46V66H84Z', 1.6) + shape(MAT.glass, 'M91 34H104L112 46H91Z', 1) + line('M-2 66H124', SLATE, 2) + [22, 100].map(x => dot('dark', x, 69, 10) + dot('steel', x, 69, 4)).join('')
      + [0, 1, 2, 3].map(i => line(`M${31 + i * 8} 20v6M${31 + i * 8} 50v6M23 ${27 + i * 7.5}h6M57 ${27 + i * 7.5}h6`, SLATE, 1.8)).join('') + box('mold', 28, 24, 30, 28, 2)
  ];
  const names = en ? ['Design', 'Mask making', 'Wafer start', 'Front end', 'Wafer test', 'Package', 'Final test', 'Ship'] : ['設計', '光罩製作', '投片', '前段製程', '晶圓測試', '封裝', '最終測試', '出貨'];
  const cx = i => 88 + (i % 4) * 155, top = i => (i < 4 ? 38 : 194);
  return `<rect x="322" y="8" width="312" height="148" rx="8" fill="#eff6fb" stroke="#bcd3e4"/>` + tb(334, 27, L(en, '晶圓廠', 'Fab'), 12.5, BLUE, 'start')
    + arts.map((art, i) => at(cx(i) - 65, top(i) - (i === 4 ? 6 : 0), art) + tb(cx(i), top(i) + 106, names[i], 13)).join('')
    + [0, 1, 2, 4, 5, 6].map(i => arrow(cx(i) + 70, top(i) + 50, cx(i) + 84, top(i) + 50, TEAL, 2)).join('')
    // 第一列走完，回到第二列的開頭
    + `<path d="M${cx(3)} 156V170H${cx(4)}V180" fill="none" stroke="${TEAL}" stroke-width="2"/><path d="M${cx(4)} 187l-5 -8h10z" fill="${TEAL}"/>`;
}

// 晶圓、晶粒與晶片（2.24.0 改畫，4.5.0 把右半畫清楚）：兩片同樣是 300 mm 的晶圓，左邊排大晶粒、右邊排小晶粒，切割道一樣寬，
// 所以小晶粒那片的切割道占比較大；邊緣被切到的格子塗淺灰。右片框出一顆晶粒，用放大線連到大圖，再往下變成封裝後的晶片（剖開一半膠體）。
// 技術審查修正：顆數只在中間寫一次正文的範圍，不分配給左右兩片；切割道加粗一整條貫穿的橫線；只畫一個缺口
function waferDieChip(en) {
  // 晶粒格以晶圓的圓形裁切，邊緣被切到的格子只留在晶圓內
  const diced = (cx, cy, r, n) => {
    const street = 2, s = (2 * r) / n, id = `wdc-clip-${n}`;
    let out = `<clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath><circle cx="${cx}" cy="${cy}" r="${r}" fill="#e2e8f0" stroke="#334155" stroke-width="1.4"/><g clip-path="url(#${id})">`;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const x = cx - r + i * s, y = cy - r + j * s, corners = [[x, y], [x + s, y], [x, y + s], [x + s, y + s]].map(([px, py]) => Math.hypot(px - cx, py - cy) <= r - 1);
      if (!corners.some(Boolean)) continue;
      const full = corners.every(Boolean);
      out += `<rect x="${(x + street / 2).toFixed(1)}" y="${(y + street / 2).toFixed(1)}" width="${(s - street).toFixed(1)}" height="${(s - street).toFixed(1)}" fill="${full ? '#99f6e4' : '#cbd5e1'}" stroke="${full ? '#0f766e' : '#94a3b8'}" stroke-width=".5"/>`;
    }
    return out + `</g><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#334155" stroke-width="1.4"/><path d="M${cx - 4} ${cy + r - 0.5} l4 -5 4 5" fill="#ffffff" stroke="#334155"/>`;
  };
  // 左片約幾十顆、右片約數百顆（F1 審查修正：原本左片只有 4 顆，低於正文的「幾十顆」）
  const r = 76, c1 = 92, c2 = 262, cy = 104, s2 = (2 * r) / 18, sy = cy;
  // 右片框出的那一顆，與放大後的晶粒
  const px = c2 - r + 13 * s2, py = cy - r + 5 * s2, dx = 420, dy = 14, D = 104;
  const pads = Array.from({ length: 9 }, (_, i) => dx + 10 + i * 10.5).map(x => box(MAT.al, x - 2.5, dy + 3, 5, 5, 0, 0.7) + box(MAT.al, x - 2.5, dy + D - 8, 5, 5, 0, 0.7)).join('');
  const block = (x, y, w, h, fill) => box([fill, '#0f766e'], dx + x, dy + y, w, h, 0, 0.8);
  // 晶粒表面的電路區塊：整齊的陣列、不規則的邏輯區與大塊電路
  const circuit = block(12, 14, 36, 44, '#ccfbf1') + Array.from({ length: 6 }, (_, i) => line(`M${dx + 12} ${dy + 20.3 + i * 6.3}h36`, '#0f766e', 0.6)).join('') + line(`M${dx + 24} ${dy + 14}v44M${dx + 36} ${dy + 14}v44`, '#0f766e', 0.6)
    + block(54, 14, 38, 20, '#5eead4') + block(54, 40, 17, 18, '#ccfbf1') + block(75, 40, 17, 18, '#ccfbf1') + block(12, 64, 22, 26, '#5eead4') + block(40, 64, 52, 26, '#ccfbf1')
    + line(`M${dx + 46} ${dy + 70}h16v14h12v-14h12M${dx + 46} ${dy + 77}h10v8M${dx + 80} ${dy + 84}h8`, '#0f766e', 1.2);
  // 封裝後的晶片：左半剖開看到晶粒與凸塊，右半是完整的膠體
  const kx = 374, ky = 164, cut = kx + 140;
  const chip = balls(kx + 6, ky + 71, 238, 13, 7) + box('board', kx, ky + 52, 250, 13) + balls(kx + 62, ky + 47.5, 126, 12, 4.2) + box('die', kx + 58, ky + 22, 134, 21)
    + line(`M${kx + 20} ${ky + 52}V${ky + 4}H${cut - 4}`, SLATE, 1.2, '4 3')
    + shape('mold', `M${cut} ${ky}H${kx + 236}V${ky + 52}H${cut + 4}l-7 -13l9 -13l-9 -13z`);
  return diced(c1, cy, r, 8) + diced(c2, cy, r, 18)
    // 放大線：先畫，再畫框，線才不會蓋住框
    + line(`M${px + s2} ${py}L${dx} ${dy}M${px + s2} ${py + s2}L${dx} ${dy + D}`, SLATE, 1, '3 3') + box(['none', '#0f172a'], px, py, s2, s2, 0, 2)
    // 右片：一整條貫穿晶圓的橫向切割道加粗，名稱寫在線的右端
    + `<path d="M${c2 - r} ${sy} H${c2 + r + 8}" stroke="#9a3412" stroke-width="2.2"/>` + line(`M${c2 + r + 8} ${sy}V${sy + 20}`, '#9a3412', 1.2) + tx(c2 + r + 1, sy + 34, L(en, '切割道', 'Scribe lines'), 12, '#9a3412', 'start')
    + tx(c1, cy + r + 20, L(en, '300 mm 晶圓', '300 mm wafer'), 12, '#0f172a') + tx(c2, cy + r + 20, L(en, '300 mm 晶圓', '300 mm wafer'), 12, '#0f172a')
    // 顆數範圍只寫一次，用一個跨兩片的括號，不分配給左右任何一片
    + `<path d="M${c1 - r} ${cy + r + 30} v5 H${c2 + r} v-5" fill="none" stroke="#0f766e" stroke-width="1.2"/>`
    + (en ? tx((c1 + c2) / 2, cy + r + 52, 'Anything from a few dozen to tens of thousands', 12, '#0f766e') + tx((c1 + c2) / 2, cy + r + 68, 'of dies, depending on the die size', 12, '#0f766e')
      : tx((c1 + c2) / 2, cy + r + 54, '幾十顆到上萬顆晶粒', 13, '#0f766e') + tx((c1 + c2) / 2, cy + r + 72, '數量取決於晶粒的大小', 12, '#334155'))
    // 右側：放大的一顆晶粒 → 封裝起來就是晶片
    + box('die', dx, dy, D, D, 0, 1.6) + circuit + pads + tb(dx + D + 14, dy + D / 2 + 4, L(en, '晶粒（Die）', 'Die'), 13, '#0f172a', 'start')
    + arrow(dx + D / 2, dy + D + 8, dx + D / 2, ky - 8, TEAL, 2.4) + chip
    + tb(kx + 125, ky + 98, L(en, '封裝後的晶片', 'Packaged chip'), 13);
}

// 多行標籤：第一行是層名，其餘是說明（章節圖不帶斷行工具，各語言分行寫好）
const lines = (x, y, rows, first = '#0f766e') => rows.map((row, i) => tx(x, y + i * 14, row, i === 0 ? 12.5 : 10.5, i === 0 ? first : '#334155', 'start')).join('');

// 晶圓廠三層剖面（2.18.0 改畫，A 批）：上層風扇把空氣經天花板濾網送進中層無塵室，下層管線穿過有孔地板接到機台。
// 「其他空間都在服務它」由上層與下層各一個箭頭指向中層，不用跨三層的括號（技術審查修正：括號會把無塵室也框進「其他空間」）
function fabSection(en) {
  const fan = (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="13" fill="#ffffff" stroke="#075985" stroke-width="1.3"/><path d="M${cx} ${cy} q-2 -10 6 -10 M${cx} ${cy} q10 -2 10 6 M${cx} ${cy} q2 10 -6 10 M${cx} ${cy} q-10 2 -10 -6" fill="none" stroke="#075985" stroke-width="1.3"/>`;
  const tool = x => `<rect x="${x}" y="130" width="52" height="54" rx="4" fill="#f8fafc" stroke="#334155" stroke-width="1.3"/><rect x="${x + 8}" y="138" width="22" height="14" rx="1" fill="#e0f2fe" stroke="#075985"/>`;
  return `<rect x="20" y="16" width="460" height="246" rx="4" fill="#ffffff" stroke="#334155" stroke-width="1.6"/>`
    // 上層：空調與過濾
    + `<rect x="20" y="16" width="460" height="76" rx="4" fill="#e0f2fe" stroke="none"/>` + [230, 300, 370, 440].map(x => fan(x, 52)).join('')
    + lines(32, 36, en ? ['Top level', 'Air-handling and', 'filtration system that', 'sends clean air downward'] : ['上層', '空調與過濾系統', '把乾淨的空氣送下來'])
    // 天花板濾網
    + `<rect x="20" y="92" width="460" height="8" fill="#ffffff" stroke="#0f766e"/>${Array.from({ length: 45 }, (_, i) => `<path d="M${26 + i * 10} 92 v8" stroke="#0f766e" stroke-width=".8"/>`).join('')}`
    + tx(176, 89, L(en, '濾網', 'Filters'), 10, '#0f766e', 'start')
    // 中層：無塵室，空氣一路往下吹
    + `<rect x="20" y="100" width="460" height="84" fill="#f0fdfa" stroke="none"/>` + tool(214) + tool(294) + tool(374)
    + `<rect x="268" y="166" width="26" height="4" fill="#cbd5e1" stroke="#334155"/><rect x="270" y="148" width="22" height="18" rx="2" fill="#99f6e4" stroke="#334155"/><path d="M291 150 v14" stroke="#0f766e" stroke-width="2"/>`
    + [200, 280, 360, 440].map(x => arrow(x, 104, x, 124, '#5eead4', 1.4)).join('') + [230, 300, 370, 440].map(x => arrow(x, 66, x, 88, '#075985', 1.4)).join('')
    + lines(32, 120, en ? ['Middle level', 'The cleanroom, where', 'the tools and wafers are'] : ['中層', '無塵室', '機台和晶圓都在這裡'])
    // 有孔的地板
    + `<path d="M20 187 H480" stroke="#64748b" stroke-width="6" stroke-dasharray="6 4"/>`
    // 下層：管線、真空幫浦、化學品供應
    + `<rect x="20" y="190" width="460" height="72" rx="4" fill="#f1f5f9" stroke="none"/>`
    + `<path d="M190 212 H470 M190 224 H470" stroke="#92400e" stroke-width="3" stroke-linecap="round"/>` + [240, 320, 400].map(x => `<path d="M${x} 212 V184" stroke="#92400e" stroke-width="2.4"/>`).join('')
    + `<circle cx="214" cy="244" r="11" fill="#ffffff" stroke="#334155" stroke-width="1.3"/><path d="M214 244 l7 -4 M214 244 l-7 -4 M214 244 v8" stroke="#334155" stroke-width="1.3"/><path d="M214 233 V224" stroke="#334155" stroke-width="1.6"/>`
    + `<rect x="430" y="230" width="18" height="26" rx="4" fill="#fef3c7" stroke="#92400e"/><rect x="452" y="230" width="18" height="26" rx="4" fill="#fef3c7" stroke="#92400e"/><path d="M439 230 V224 M461 230 V224" stroke="#92400e" stroke-width="1.6"/>`
    + lines(32, 208, en ? ['Bottom level', 'Piping, vacuum pumps and', 'chemical supply equipment', 'that support the tools above'] : ['下層', '管線、真空幫浦', '和化學品供應設備', '支援上面的機台'])
    // 其他空間都在服務中層的無塵室
    + `<path d="M484 54 C 520 54, 524 132, 488 138" fill="none" stroke="#9d174d" stroke-width="1.6"/><path d="M488 138 l7 -5 l1 8 z" fill="#9d174d"/>`
    + `<path d="M484 226 C 520 226, 524 150, 488 146" fill="none" stroke="#9d174d" stroke-width="1.6"/><path d="M488 146 l8 -2 l-3 7 z" fill="#9d174d"/>`
    + lines(526, 132, en ? ['Everything else', 'is there to serve it'] : ['其他空間', '都在「服務」它'], '#9d174d');
}

// 天車、倉儲與 Load Port 在同一張圖（2.18.0 改畫，A 批）：天車在天花板軌道上，把 FOUP 放到機台前方的 Load Port；
// FOUP 內晶圓水平疊放，前門朝向機台；重量照正文寫成「裝滿的 FOUP」（技術審查修正）。
// 圖內有正文的重量與片數，所以用「依正文數值繪製」標章（MATCHERS 第四欄）
function oht(en) {
  const foup = (x, y, door = true) => `<rect x="${x}" y="${y}" width="44" height="36" rx="4" fill="#f8fafc" stroke="#334155" stroke-width="1.4"/><path d="M${x + 12} ${y} v-5 h20 v5" fill="none" stroke="#334155" stroke-width="1.4"/>`
    + [8, 15, 22, 29].map(dy => `<path d="M${x + 5} ${y + dy} h${door ? 31 : 34}" stroke="#0f766e" stroke-width="1.6"/>`).join('')
    + (door ? `<path d="M${x + 42} ${y + 3} v30" stroke="#0f766e" stroke-width="3.5"/>` : '');
  return `<path d="M60 34 H604" stroke="#334155" stroke-width="5" stroke-linecap="round"/>${[150, 300, 450, 590].map(x => `<path d="M${x} 16 V31" stroke="#94a3b8" stroke-width="1.5"/>`).join('')}`
    // 倉儲：多格儲位，暫放等待中的 FOUP
    + `<rect x="20" y="40" width="114" height="180" rx="4" fill="#f1f5f9" stroke="#334155" stroke-width="1.4"/>` + [84, 128, 172].map(y => `<path d="M24 ${y} H130" stroke="#94a3b8"/>`).join('') + `<path d="M77 44 V216" stroke="#94a3b8"/>`
    + [[28, 46], [80, 90], [28, 134], [80, 178], [28, 178]].map(([x, y]) => foup(x, y, false)).join('')
    + `<path d="M77 34 V40" stroke="#334155" stroke-width="2"/>`
    + lines(20, 238, en ? ['Stocker', 'Temporarily stores', 'FOUPs that are waiting'] : ['倉儲（Stocker）', '暫時存放還在', '等待的 FOUP'])
    // 天車在軌道上，吊帶把 FOUP 往下放到 Load Port
    + `<rect x="396" y="36" width="64" height="24" rx="4" fill="#bae6fd" stroke="#075985" stroke-width="1.4"/><path d="M410 60 V92 M446 60 V92" stroke="#334155" stroke-width="1.2"/><rect x="404" y="90" width="48" height="6" rx="1" fill="#075985"/>`
    + foup(406, 100) + arrow(468, 106, 468, 160, '#075985', 1.4)
    // 另一台天車吊著 FOUP 沿軌道行駛中（4.5.0 補，中段原本空白）
    + `<rect x="196" y="36" width="64" height="24" rx="4" fill="#bae6fd" stroke="#075985" stroke-width="1.4"/><rect x="204" y="62" width="48" height="6" rx="1" fill="#075985"/><path d="M212 60 V62 M244 60 V62" stroke="#334155" stroke-width="1.2"/>` + foup(206, 73) + arrow(270, 48, 316, 48, '#075985', 1.8)
    + (en ? ['Overhead hoist', 'transport (OHT)'] : ['天車（OHT）']).map((row, i) => tx(476, 54 + i * 14, row, 12.5, '#0f766e', 'start')).join('')
    + (en ? ['Vehicles that run on', 'rails in the ceiling'] : ['在天花板的軌道', '上行駛']).map((row, i) => tx(476, (en ? 84 : 70) + i * 14, row, 10.5, '#334155', 'start')).join('')
    // 機台與 Load Port：FOUP 前門朝向機台
    + `<rect x="486" y="118" width="134" height="104" rx="6" fill="#f8fafc" stroke="#334155" stroke-width="1.4"/><rect x="500" y="130" width="40" height="24" rx="2" fill="#e0f2fe" stroke="#075985"/><path d="M486 160 h-8" stroke="#334155"/>` + tx(553, 202, L(en, '機台', 'Tool'), 12, '#334155')
    + `<rect x="396" y="172" width="90" height="8" rx="1" fill="#cbd5e1" stroke="#334155"/><path d="M402 180 V222 M478 180 V222" stroke="#334155" stroke-width="1.4"/>`
    + `<rect x="406" y="136" width="44" height="36" rx="4" fill="none" stroke="#0f766e" stroke-width="1.2" stroke-dasharray="4 3"/>`
    + lines(250, 196, en ? ['Load port', 'The platform at the', 'front of a tool'] : ['Load Port', '機台前方放 FOUP', '的平台'])
    + `<path d="M330 192 L394 177" stroke="#94a3b8" stroke-dasharray="2 2"/>`
    + (en ? ['A full FOUP weighs', 'about eight kilograms,', 'holding up to 25 wafers'] : ['裝滿的 FOUP', '大約有八公斤重，', '一盒最多 25 片']).map((row, i) => tx(326, 132 + i * 14, row, 10.5, '#334155', 'end')).join('')
    + `<path d="M332 128 H402" stroke="#94a3b8" stroke-dasharray="2 2"/>`;
}

// MOSFET（4.5.0 改畫）：關與開各畫一個同樣大小的剖面，編號只標在左邊；底下各配一座水閘門，水源、閘門、出水口與源極、閘極、汲極上下對齊。
// 源汲極自對準閘極；閘極氧化層是閘極與矽之間的薄層；通道是閘極下方、源極與汲極之間的矽表面，導通後才有一層很薄的載子
function mosfet(en) {
  const s = 146, w = 294;
  const section = (x, on) => {
    const c = x + w / 2, g = c - 52;
    // 閘極引線上的開關：打開＝拿掉電壓，閉合＝加上電壓
    const lead = line(`M${c} 92V72M${c} 50V40`, on ? TEAL : SLATE, 2) + (on ? line(`M${c} 72V50`, TEAL, 2.6) : line(`M${c} 72L${c + 15} 53`, SLATE, 2.2)) + [50, 72].map(y => dot([on ? TEAL : '#ffffff', on ? TEAL : SLATE], c, y, 3.2, 1.6)).join('') + line(`M${c - 12} 39h24`, on ? TEAL : SLATE, 3);
    let out = lead + box('si', x, s, w, 72) + box('dopN', x + 14, s, g - x - 14, 32) + box('dopN', g + 104, s, g - x - 14, 32)
      + box(on ? [MAT.gate[0], TEAL] : 'gate', g, 92, 104, 44, 0, on ? 2 : 1.2) + box('ox', g, 136, 104, 10);
    const carrier = (cx, cy) => dot(['#0369a1', '#ffffff'], cx, cy, 3.6, 1);
    if (on) out += box(['#7dd3fc', '#0369a1'], g, s, 104, 9, 0, 1) + [-92, -76, -60, -36, -12, 12, 36, 60, 76, 92].map(d => carrier(c + d, s + 5)).join('') + arrow(c - 44, s + 22, c + 44, s + 22, '#075985', 2);
    else out += box(['none', '#075985'], g, s, 104, 10).replace('/>', ' stroke-dasharray="3 2"/>') + [7, 16, 25].map(d => carrier(g - 6, s + d)).join('') + line(`M${g + 1} ${s + 1}v30`, WARM, 2.6);
    return out;
  };
  // 水閘門：水源在左、出水口在右；閘門放下時水被擋住，拉起時水從底下流過
  const sluice = (x, on) => {
    const c = x + w / 2, f = 318, lv = 270, up = on ? 26 : 0;
    const water = on ? `M${x + 14} ${lv}H${c - 6}V${f - 26}H${c + 6}C${c + 30} ${f - 22} ${c + 40} ${f - 18} ${x + w - 14} ${f - 18}V${f}H${x + 14}Z` : `M${x + 14} ${lv}H${c - 6}V${f}H${x + 14}Z`;
    return `<path d="${water}" fill="${MAT.water[0]}"/>` + line(on ? `M${x + 14} ${lv}H${c - 6}M${c + 6} ${f - 26}C${c + 30} ${f - 22} ${c + 40} ${f - 18} ${x + w - 14} ${f - 18}` : `M${x + 14} ${lv}H${c - 6}`, MAT.water[1], 1.6)
      + line(`M${x + 14} ${lv - 12}V${f}H${x + w - 14}`, SLATE, 2.4) + line(`M${c - 9} 240V${f - 30}M${c + 9} 240V${f - 30}M${c - 14} 240h28`, SLATE, 2) + box('dark', c - 6, 256 - up, 12, f - 256, 0) + line(`M${c} ${256 - up}V${238 - up / 2}`, SLATE, 2)
      + (on ? go(c + 34, f - 9, c + 84, f - 9, MAT.water[1], 2) + go(c - 84, f - 24, c - 34, f - 14, MAT.water[1], 2) : '');
  };
  const a = 16, b = 330, ca = a + w / 2, cb = b + w / 2;
  return tb(ca, 20, L(en, '關 · 拿掉電壓，閘門關閉', 'Off · voltage removed'), 13, '#334155') + tb(cb, 20, L(en, '開 · 閘極電壓超過臨界電壓（Vt）', 'On · above threshold voltage (Vt)'), 13, '#0f766e')
    + section(a, false) + section(b, true) + sluice(a, false) + sluice(b, true)
    + tb(ca, 119, L(en, '③ 閘極', '③ Gate'), 13) + tx(a + 44, s + 20, L(en, '① 源極', '① Source'), 12) + tx(a + w - 50, s + 20, L(en, '② 汲極', '② Drain'), 12)
    + line(`M${ca + 53} 141L${ca + 66} 126`, '#334155', 1.2) + tx(ca + 69, 125, L(en, '④ 閘極氧化層', '④ Gate oxide'), 12, '#0f172a', 'start')
    + line(`M${ca} ${s + 6}V${s + 27}`, '#075985', 1.2) + tx(ca, s + 41, L(en, '⑤ 通道', '⑤ Channel'), 12, '#075985') + tx(a + w - 26, s + 62, L(en, '矽', 'Silicon'), 12, '#334155')
    + tx(cb, s + 41, L(en, '載子', 'Carriers'), 12, '#075985') + tx(a + w - 66, 300, L(en, '水閘門', 'Water gate'), 12, '#0e7490');
}

// 長晶（2.25.0 改畫，第 3 階段 F 批）：同一個坩堝畫成四格，依正文的四個步驟：加熱熔化 → 晶種接觸液面 → 一邊旋轉一邊往上拉 → 拉出整根晶棒。
// 圖說來自正文註解（坩堝、熔融矽、晶種、旋轉上拉的晶棒），不改。技術審查修正：拉晶時晶棒底部貼著液面；整根提出後坩堝底還剩一些熔融的矽；
// 頸部、肩部不標；溫度、直徑、長度與重量照正文寫，不畫尺寸線，所以用「依正文數值繪製」標章（MATCHERS 第四欄）
function cz(en) {
  const base = 196, rim = 140, X = i => 16 + i * 154, C = i => X(i) + 72;
  const crucible = (cx, surface) => `<rect x="${cx - 45}" y="${surface}" width="90" height="${base - surface - 1}" fill="#fdba74"/><path d="M${cx - 46} ${rim} V${base} H${cx + 46} V${rim}" fill="none" stroke="#334155" stroke-width="2"/>`;
  const rod = (cx, y) => `<path d="M${cx} 12 V${y}" stroke="#334155" stroke-width="1.6"/>`;
  const seed = (cx, y) => `<rect x="${cx - 5}" y="${y}" width="10" height="10" fill="#99f6e4" stroke="#0f766e"/>`;
  // 晶棒：晶種 → 細頸 → 肩部 → 圓柱；tail 為 true 時尾端收成錐形
  const ingot = (cx, y, body, tail) => seed(cx, y) + `<path d="M${cx - 1.5} ${y + 10} V${y + 20} L${cx - 17} ${y + 36} V${y + 36 + body}${tail ? ` L${cx} ${y + 52 + body} L${cx + 17} ${y + 36 + body}` : ` H${cx + 17}`} V${y + 36} L${cx + 1.5} ${y + 20} V${y + 10} Z" fill="#cbd5e1" stroke="#334155"/>`;
  const under = (cx, y, rows, color = '#334155', size = 10.5) => rows.map((row, i) => tx(cx, y + i * 14, row, size, color)).join('');
  let svg = '';
  // 加熱到 1,400 °C 以上熔化：坩堝兩側畫加熱線圈
  svg += crucible(C(0), 156) + [-54, 54].map(dx => `<path d="M${C(0) + dx} 146 ${[0, 1, 2, 3, 4, 5].map(k => `l${k % 2 ? 5 : -5} 7`).join(' ')}" fill="none" stroke="#9a3412" stroke-width="1.5"/>`).join('')
    + tx(C(0), 112, L(en, '1,400 °C 以上', 'Above 1,400 °C'), 12, '#9a3412') + [-14, 0, 14].map(dx => `<path d="M${C(0) + dx} 134 q-3 -4 0 -8 q3 -4 0 -8" fill="none" stroke="#9a3412" stroke-width="1.1"/>`).join('')
    + tx(C(0), 182, L(en, '熔化的矽', 'Molten silicon'), 10.5, '#0f172a') + tx(C(0), 214, L(en, '石英坩堝', 'Quartz crucible'), 11, '#334155')
    // 摻雜框：英文照正文補上 small amounts（F2 審查修正）
    + `<rect x="${X(0) + 6}" y="226" width="132" height="${en ? 66 : 52}" rx="6" fill="#f0fdfa" stroke="#0f766e"/>`
    + under(C(0), 242, en ? ['Small amounts of', 'boron or phosphorus'] : ['加入少量硼或磷'], '#0f766e', 10) + under(C(0), en ? 272 : 258, en ? ['Boron → P-type', 'Phosphorus → N-type'] : ['硼 → P 型', '磷 → N 型'], '#0f172a', 10.5);
  // 晶種輕輕接觸熔化的矽（F2 審查修正：英文「Seed crystal」寫成同一行，不拆成標題加註解）
  svg += crucible(C(1), 156) + rod(C(1), 146) + seed(C(1), 146) + `<path d="M${C(1) + 7} 150 L${C(1) + 14} 132" stroke="#64748b" stroke-dasharray="2 2"/>`
    + tx(C(1) + 8, 126, L(en, '晶種', 'Seed crystal'), en ? 10.5 : 12, '#0f766e', 'start') + under(C(1), 214, en ? ['Gently touches', 'the molten silicon'] : ['輕輕接觸熔化的矽']);
  // 一邊旋轉、一邊非常緩慢地往上拉：晶棒底部貼著液面
  svg += crucible(C(2), 166) + rod(C(2), 70) + ingot(C(2), 70, 60, false)
    + `<path d="M${C(2) - 24} 100 a24 7 0 0 0 48 0" fill="none" stroke="#0f766e" stroke-width="1.5"/><path d="M${C(2) + 24} 100 l-2 -6 l-4 5 z" fill="#0f766e"/>` + arrow(C(2) + 36, 132, C(2) + 36, 72, '#0f766e', 2)
    + under(C(2), 214, en ? ['Rotated and pulled', 'upward very slowly'] : ['一邊旋轉、一邊', '非常緩慢地往上拉']);
  // 最後拉出一根圓柱狀的單晶晶棒；坩堝底還剩一些熔融的矽
  // 晶棒尾端要高過坩堝口，才看得出整根已經提出（F2 審查修正）
  svg += crucible(C(3), 188) + rod(C(3), 16) + ingot(C(3), 16, 66, true)
    + under(C(3), 214, en ? ['Cylindrical', 'single-crystal ingot'] : ['圓柱狀的單晶晶棒'], '#0f172a', 11)
    + under(C(3), en ? 248 : 236, en ? ['A 300 mm ingot:', 'about two meters long,', 'several hundred kilograms'] : ['300 mm 晶棒', '長達兩公尺左右', '重達數百公斤'], '#334155', 10);
  // 步驟之間的箭頭
  svg += [0, 1, 2].map(i => arrow(C(i) + 60, 176, C(i + 1) - 54, 176, '#0f766e', 1.5)).join('');
  return svg;
}

// 粗體文字（章節圖用）
const tb = (x, y, label, size = 12, fill = '#0f172a', anchor = 'middle') => `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${fill}" font-size="${Math.max(size, MIN_TEXT)}" font-weight="700">${esc(label)}</text>`;
// 多行置中文字（章節圖用）
const rowsAt = (x, y, rows, size = 10.5, fill = '#334155', anchor = 'middle', gap = 13) => rows.map((row, i) => tx(x, y + i * gap, row, size, fill, anchor)).join('');

// 攝影與微影（2.26.0 改畫，第 3 階段 G 批）：上列是攝影（光源 → 底片 → 鏡頭 → 相紙），下列是微影（光源 → 光罩 → 鏡頭 → 光阻）。
// 技術審查修正：「光 → 底片 → 鏡頭 → 相紙」是暗房放相的順序，不畫成相機外框、也不畫收斂；下列鏡頭之後光束收斂到光阻，
// 光罩上的圖形畫得比光阻上的大（縮小投影）；括號框住下列的光路，標「曝光機就像相機」。圖說來自正文註解，沒有改
function photoVsLitho(en) {
  const cx = [150, 270, 390, 520], y1 = 66, y2 = 184;
  const sun = (x, y) => `<circle cx="${x}" cy="${y}" r="9" fill="#fde68a" stroke="#92400e"/>` + Array.from({ length: 8 }, (_, k) => { const a = (k * Math.PI) / 4; return `<path d="M${(x + 12 * Math.cos(a)).toFixed(1)} ${(y + 12 * Math.sin(a)).toFixed(1)} L${(x + 17 * Math.cos(a)).toFixed(1)} ${(y + 17 * Math.sin(a)).toFixed(1)}" stroke="#92400e" stroke-width="1.4"/>`; }).join('');
  const lens = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="24" fill="#e0f2fe" stroke="#075985" stroke-width="1.4"/>`;
  const film = (x, y) => `<rect x="${x - 22}" y="${y - 16}" width="44" height="32" rx="2" fill="#475569"/>` + [-16, -6, 4, 14].map(d => `<rect x="${x + d}" y="${y - 14}" width="4" height="3" fill="#ffffff"/><rect x="${x + d}" y="${y + 11}" width="4" height="3" fill="#ffffff"/>`).join('') + `<rect x="${x - 12}" y="${y - 8}" width="24" height="16" fill="#cbd5e1"/>`;
  const paper = (x, y) => `<path d="M${x - 17} ${y - 20} H${x + 9} L${x + 17} ${y - 12} V${y + 20} H${x - 17} Z" fill="#ffffff" stroke="#334155"/><path d="M${x + 9} ${y - 20} V${y - 12} H${x + 17}" fill="none" stroke="#334155"/><rect x="${x - 11}" y="${y - 6}" width="22" height="16" fill="#cbd5e1"/>`;
  const bars = (x, y, w, h, c) => [0.1, 0.45, 0.8].map(f => `<rect x="${(x + f * w - w * 0.05).toFixed(1)}" y="${y}" width="${(w * 0.1).toFixed(1)}" height="${h}" fill="${c}"/>`).join('');
  let svg = tb(24, y1 + 5, L(en, '攝影', 'Photography'), 13, '#0f172a', 'start') + tb(24, y2 + 5, L(en, '微影', 'Lithography'), 13, '#0f766e', 'start')
    + rowsAt(24, y2 + 24, en ? ['Lithography uses', 'the same order'] : ['微影用同一順序'], 10, '#334155', 'start');
  // 上列：攝影，只用箭頭連起四件
  svg += sun(cx[0], y1) + film(cx[1], y1) + lens(cx[2], y1) + paper(cx[3], y1)
    + [0, 1, 2].map(i => arrow(cx[i] + 26, y1, cx[i + 1] - 28, y1, '#334155', 1.3)).join('')
    + [L(en, '光源', 'Light'), L(en, '底片', 'Film negative'), L(en, '鏡頭', 'Lens'), L(en, '相紙', 'Photo paper')].map((s, i) => tx(cx[i], y1 + 42, s, 11.5, '#0f172a')).join('');
  // 下列：微影；鏡頭之後光束收斂，光阻上的圖形比光罩上的小
  svg += sun(cx[0], y2) + `<rect x="${cx[1] - 22}" y="${y2 - 22}" width="44" height="44" rx="2" fill="#f1f5f9" stroke="#334155"/>` + bars(cx[1] - 16, y2 - 16, 32, 32, '#334155') + lens(cx[2], y2)
    + `<path d="M${cx[2] + 6} ${y2 - 20} L${cx[3] - 6} ${y2 - 9} V${y2 + 9} L${cx[2] + 6} ${y2 + 20} Z" fill="#fde68a" fill-opacity=".45"/>`
    + `<rect x="${cx[3] - 6}" y="${y2 - 30}" width="6" height="60" fill="#fde68a" stroke="#92400e"/><rect x="${cx[3]}" y="${y2 - 30}" width="12" height="60" fill="#c7d2dc" stroke="#334155"/>` + `<g transform="rotate(90 ${cx[3] - 3} ${y2})">${bars(cx[3] - 12, y2 - 2, 18, 4, '#92400e')}</g>`
    + [0, 1].map(i => arrow(cx[i] + 26, y2, cx[i + 1] - 28, y2, '#0f766e', 1.3)).join('')
    + [L(en, '光源', 'Light'), L(en, '光罩', 'Mask'), L(en, '鏡頭', 'Lens'), L(en, '光阻', 'Photoresist')].map((s, i) => tx(cx[i], y2 + 46, s, 11.5, '#0f172a')).join('')
    + tx(cx[3] + 18, y2 + 4, L(en, '晶圓', 'Wafer'), 10, '#334155', 'start');
  // 兩列之間：光罩就像底片、光阻就像相紙
  svg += `<path d="M${cx[1]} ${y1 + 50} V${y2 - 28} M${cx[3]} ${y1 + 50} V${y2 - 34}" stroke="#64748b" stroke-dasharray="3 3"/>`
    + rowsAt(cx[1] + 8, y1 + 68, en ? ['The mask is like', 'the film negative'] : ['光罩就像底片'], 10.5, '#0f766e', 'start')
    + rowsAt(cx[3] - 8, y1 + 68, en ? ['The photoresist is', 'like photo paper'] : ['光阻就像相紙'], 10.5, '#0f766e', 'end');
  // 下列光路的括號：曝光機就像相機；光阻：照到光的地方會起化學變化
  const by = y2 + 58;
  svg += `<path d="M${cx[0] - 24} ${by} v6 H${cx[2] + 24} v-6" fill="none" stroke="#0f766e" stroke-width="1.3"/>`
    + `<rect x="${(cx[0] + cx[2]) / 2 - 84}" y="${by + 12}" width="20" height="13" rx="2" fill="#ffffff" stroke="#0f766e"/><circle cx="${(cx[0] + cx[2]) / 2 - 74}" cy="${by + 18.5}" r="4" fill="none" stroke="#0f766e"/><rect x="${(cx[0] + cx[2]) / 2 - 80}" y="${by + 9}" width="7" height="3" fill="#0f766e"/>`
    + tb((cx[0] + cx[2]) / 2 - 58, by + 23, L(en, '曝光機就像相機', 'The scanner is like the camera'), 11.5, '#0f766e', 'start')
    + tx((cx[0] + cx[2]) / 2, by + 40, L(en, '把光罩上的圖形縮小投影到晶圓上', 'projecting a reduced image of the mask onto the wafer'), 10.5, '#334155')
    + `<path d="M${(cx[0] + cx[2]) / 2 + (en ? 146 : 90)} ${by + 36} H${(cx[2] + cx[3]) / 2 - 4} V${y2 + 10}" fill="none" stroke="#64748b" stroke-dasharray="2 2"/>`
    + rowsAt(cx[3], by + 2, en ? ['Changing chemically', 'wherever light hits it'] : ['照到光的地方', '會起化學變化'], 10.5, '#92400e');
  // 整張上移，去掉頂端的空白
  return at(0, -26, svg);
}

// 微影流程（2.26.0 改畫，第 3 階段 G 批）：上帶是正文的七個步驟，括號標出塗佈到顯影由同一組機台連著曝光機做；
// 檢查不合格就重工回到塗佈，一旦進入蝕刻就無法重來；下帶保留塗佈、曝光、顯影三格剖面，以圈字母對到上帶。
// 技術審查修正：拿掉貼在光阻上的光罩條（看起來像一比一接觸曝光），改成鏡頭把光收斂到受光區；拿掉 ①②③ 編號。圖說來自正文註解，沒有改
function lithoFlow(en) {
  const w = 80, gap = 8, xs = Array.from({ length: 7 }, (_, i) => 16 + i * (w + gap)), c = i => xs[i] + w / 2, top = 40;
  const names = en ? [['Surface prep'], ['Resist coat'], ['Soft bake'], ['Align and', 'expose'], ['Post-exposure', 'bake'], ['Develop'], ['Inspect (ADI)']] : [['表面處理'], ['塗佈光阻'], ['軟烤'], ['對準與曝光'], ['曝後烤'], ['顯影'], ['檢查（ADI）']];
  const wafer = (x, y) => `<rect x="${x - 18}" y="${y}" width="36" height="5" rx="1" fill="#c7d2dc" stroke="#334155" stroke-width=".8"/>`;
  const heat = (x, y) => `<rect x="${x - 20}" y="${y + 5}" width="40" height="4" fill="#9a3412"/>` + [-10, 0, 10].map(d => `<path d="M${x + d} ${y - 2} q-2 -3 0 -6 q2 -3 0 -6" fill="none" stroke="#9a3412" stroke-width=".9"/>`).join('');
  const icons = [
    (x, y) => wafer(x, y + 16) + [-12, -4, 4, 12, -8, 8].map((d, k) => `<circle cx="${x + d}" cy="${y + (k > 3 ? 4 : 10)}" r="1.4" fill="#64748b"/>`).join(''),
    (x, y) => wafer(x, y + 11) + `<rect x="${x - 18}" y="${y + 8}" width="36" height="3" fill="#fde68a"/><path d="M${x} ${y - 2} c-3 4 -3 7 0 7 s3 -3 0 -7" fill="#fde68a" stroke="#92400e" stroke-width=".8"/><path d="M${x - 14} ${y + 18.5} a14 4 0 0 0 28 0" fill="none" stroke="#0f766e" stroke-width="1.4"/><path d="M${x + 15} ${y + 15.5} l-5 2.5 4.5 3 z" fill="#0f766e"/>`,
    (x, y) => wafer(x, y + 10) + heat(x, y + 10),
    (x, y) => wafer(x, y + 16) + `<rect x="${x - 18}" y="${y + 13}" width="36" height="3" fill="#fde68a"/>` + [-6, 0, 6].map(d => arrow(x + d, y, x + d, y + 11, '#d97706', 1.2)).join(''),
    (x, y) => wafer(x, y + 10) + heat(x, y + 10),
    (x, y) => wafer(x, y + 16) + `<rect x="${x - 6}" y="${y}" width="12" height="5" fill="#334155"/>` + [-6, 0, 6].map(d => `<circle cx="${x + d}" cy="${y + 10}" r="1.3" fill="#075985"/>`).join(''),
    (x, y) => wafer(x, y + 16) + `<circle cx="${x + 2}" cy="${y + 6}" r="6" fill="none" stroke="#0f766e" stroke-width="1.6"/><path d="M${x + 6} ${y + 10} l5 5" stroke="#0f766e" stroke-width="2"/>`
  ];
  const mk = (x, y, letter) => `<circle cx="${x}" cy="${y}" r="8" fill="#ffffff" stroke="#0f766e"/><text x="${x}" y="${y + 3.5}" text-anchor="middle" fill="#0f766e" font-size="11" font-weight="700">${letter}</text>`;
  let svg = '';
  // 括號：塗佈到顯影由同一組機台連著曝光機
  svg += `<path d="M${xs[1]} 33 v-5 H${xs[5] + w} v5" fill="none" stroke="#0f766e" stroke-width="1.3"/>`
    + rowsAt(c(3), en ? 12 : 22, en ? ['The track, which handles coating and developing,', 'is connected directly to the scanner'] : ['負責塗佈和顯影的機台會和曝光機直接相連'], 10.5, '#0f766e');
  xs.forEach((x, i) => {
    svg += `<rect x="${x}" y="${top}" width="${w}" height="58" rx="6" fill="#f8fafc" stroke="#334155"/>` + icons[i](c(i), top + 6)
      + rowsAt(c(i), top + 42, names[i], 10, '#0f172a', 'middle', 11);
    if (i < 6) svg += `<path d="M${x + w} ${top + 29} h${gap}" stroke="#0f766e" stroke-width="1.4"/>`;
  });
  svg += mk(xs[1] + 11, top + 11, 'A') + mk(xs[3] + 11, top + 11, 'B') + mk(xs[5] + 11, top + 11, 'C');
  // 重工：檢查不合格，回到塗佈；出口：蝕刻
  svg += `<path d="M${c(6) - 14} ${top + 58} V${top + 72} H${c(1)} V${top + 60}" fill="none" stroke="#9a3412" stroke-width="1.5"/>` + arrow(c(1), top + 66, c(1), top + 59, '#9a3412', 1.5)
    // 重工：說明靠左貼著迴圈，第三行補正文的理由「底下的材料還沒被動過」（G1 審查修正）；蝕刻出口往下移，讓出空間
    + tb(c(1) + 8, top + 88, 'Rework', 11.5, '#9a3412', 'start') + tx(c(1) + 8, top + 102, L(en, '把光阻全部去掉，重新塗佈、曝光', 'Strip off all the photoresist and coat and expose the wafer again'), 10.5, '#9a3412', 'start')
    + tx(c(1) + 8, top + 115, L(en, '底下的材料還沒被動過', 'The material underneath has not been touched'), 10, '#64748b', 'start')
    + `<path d="M${c(6) + 16} ${top + 58} V${top + 120}" stroke="#64748b" stroke-width="1.4"/>` + arrow(c(6) + 16, top + 112, c(6) + 16, top + 121, '#64748b', 1.4)
    + `<rect x="${xs[6] + 8}" y="${top + 122}" width="${w - 8}" height="22" rx="4" fill="#e2e8f0" stroke="#64748b"/>` + tx(c(6) + 4, top + 137, L(en, '蝕刻', 'Etching'), 10.5, '#334155')
    + rowsAt(xs[6] + (en ? 5 : 2), top + 134, en ? ['Once the wafer goes through etching, the wrong pattern is', 'permanently carved into the material'] : ['一旦進入蝕刻，錯誤的圖形就會永久刻進材料裡'], 10, '#64748b', 'end');
  // 下帶：塗佈、曝光、顯影三格剖面，以圈字母對到上帶
  const sy = top + 188, pw = 150; // 4.5.0：往下移，鏡頭才不會壓到上面「一旦進入蝕刻」那句
  const panel = (i, stage, letter) => {
    const x = c(i) - pw / 2;
    let out = `<rect x="${x}" y="${sy + 26}" width="${pw}" height="26" fill="#c7d2dc" stroke="#334155"/>` + mk(x - 2, sy - 8, letter);
    if (stage === 'develop') out += `<rect x="${x}" y="${sy}" width="56" height="26" fill="#fde68a" stroke="#92400e"/><rect x="${x + 94}" y="${sy}" width="56" height="26" fill="#fde68a" stroke="#92400e"/>`;
    else out += `<rect x="${x}" y="${sy}" width="${pw}" height="26" fill="#fde68a" stroke="#92400e"/>`;
    if (stage === 'coat') out += tx(x + 75, sy + 17, L(en, '光阻', 'Resist'), 11) + tx(x + 75, sy + 44, L(en, '底下的材料', 'Material underneath'), 11);
    if (stage === 'expose') out += `<rect x="${x + 56}" y="${sy}" width="38" height="26" fill="#fef3c7" stroke="#92400e" stroke-dasharray="3 2"/><path d="M${x + 40} ${sy - 24} L${x + 56} ${sy} H${x + 94} L${x + 110} ${sy - 24} Z" fill="#fde68a" fill-opacity=".5"/>`
      + `<ellipse cx="${x + 75}" cy="${sy - 26}" rx="36" ry="5" fill="#e0f2fe" stroke="#075985"/>` + rowsAt(x + 75, sy + 68, en ? ['Exposed areas', 'change chemically'] : ['照到光的地方', '會起化學變化'], 10, '#92400e', 'middle', 12);
    if (stage === 'develop') out += rowsAt(x + 75, sy + 68, en ? ['Developer', 'dissolves part'] : ['顯影液溶掉一部分'], 10.5, '#92400e', 'middle', 12);
    return out;
  };
  svg += panel(1, 'coat', 'A') + panel(3, 'expose', 'B') + panel(5, 'develop', 'C')
    + `<text x="320" y="${sy + 104}" text-anchor="middle" fill="#334155" font-size="12">${L(en, '光阻開口時，下方薄膜仍在', 'Resist opens; the film underneath remains')}</text>`;
  return svg;
}

// 四種沉積（4.5.0 改畫）：方法是並列的選項，不是先後步驟，各自一張卡，不畫連接線。每張都畫出原子怎麼變成薄膜：
// 熱氧化的氧穿過氧化層、在介面吃掉矽（虛線是原本的矽表面，氧化層約一半往下長）；CVD 兩種氣體在表面結合、副產物離開；
// PVD 離子撞上靶材、撞出的原子飛下來；ALD 前一種已鋪滿一層，第二種一個位置接一個
function deposition(en) {
  const CARD = 148;
  const card = (i, name, note, art) => { const x = 12 + i * 156; return `<rect x="${x}" y="10" width="${CARD}" height="216" rx="8" fill="#f8fafc" stroke="#cbd5e1"/>${tb(x + CARD / 2, 32, name, 14)}${at(x, 0, art)}${tb(x + CARD / 2, 214, note, en ? 11.5 : 12.5, '#334155')}`; };
  const OXY = ['#60a5fa', '#1d4ed8'], GAS_A = MAT.nit, GAS_B = ['#ddd6fe', VIOLET], ATOM = MAT.cu;
  const pair = (x, y) => dot(OXY, x - 4, y, 4.6, 1) + dot(OXY, x + 4, y, 4.6, 1);
  const base = (y = 150) => box('si', 14, y, 120, 180 - y);
  // 沉積在表面的一排原子：接受量不滿一格的位置留給正在落下的原子
  const row = (m, y, r, n, skip = []) => Array.from({ length: n }, (_, i) => (skip.includes(i) ? '' : dot(m, 14 + (120 / n) * (i + 0.5), y, r, 1))).join('');
  const thermal = base(150) + box('ox', 14, 120, 120, 36) + line('M8 137H140', '#0f172a', 1.4, '5 3')
    + pair(34, 58) + pair(76, 48) + pair(116, 60) + pair(56, 84) + pair(98, 86) + go(34, 66, 34, 108, BLUE, 1.8) + go(116, 68, 116, 108, BLUE, 1.8)
    + go(76, 60, 76, 150, BLUE, 1.8) + dot(OXY, 62, 151, 4, 1) + dot(OXY, 90, 151, 4, 1) + heat(56, 194, 36, 9);
  const cvd = base() + box('nit', 14, 138, 120, 12)
    + [[30, 52], [58, 64], [26, 88]].map(([x, y]) => dot(GAS_A, x, y, 6, 1.2)).join('') + [[48, 84], [84, 50], [76, 84]].map(([x, y]) => dot(GAS_B, x, y, 4.4, 1.2)).join('')
    + go(28, 98, 38, 122, '#15803d', 1.8) + go(50, 92, 48, 118, VIOLET, 1.8) + dot(GAS_A, 42, 132, 6, 1.2) + dot(GAS_B, 51.5, 130, 4.4, 1.2) + dot(GAS_A, 78, 132, 6, 1.2) + dot(GAS_B, 87.5, 130, 4.4, 1.2)
    + [[108, 118], [114, 100], [122, 82]].map(([x, y]) => dot(['#ffffff', '#64748b'], x, y, 3.4, 1.4)).join('') + go(112, 72, 122, 48, '#64748b', 1.8);
  const pvd = box(MAT.cu, 14, 44, 120, 14) + base() + box(MAT.cu, 14, 139, 120, 11)
    // 離子由下往上撞擊靶材，撞出原子
    + go(20, 98, 36, 64, VIOLET, 1.8) + dot(['#ddd6fe', VIOLET], 17, 104, 4.4, 1.2) + go(128, 98, 112, 64, VIOLET, 1.8) + dot(['#ddd6fe', VIOLET], 131, 104, 4.4, 1.2)
    + [[46, 66, 38, 130], [66, 66, 64, 130], [84, 66, 88, 130], [102, 66, 112, 130]].map(([a, b, c, d]) => go(a, b, c, d, WARM, 1.6) + [0.3, 0.62].map(k => dot(ATOM, a + (c - a) * k, b + (d - b) * k, 4.6, 1.2)).join('')).join('');
  const ald = base() + row(GAS_A, 143.5, 6, 10) + row(GAS_B, 132.5, 5, 10) + row(GAS_A, 121.5, 6, 10)
    // 第二種一個位置接一個：左邊已接上，右邊正在落下
    + row(GAS_B, 110.5, 5, 10, [6, 7, 8, 9]) + [[6, 84], [7, 70], [8, 56], [9, 68]].map(([i, y]) => { const x = 14 + 12 * (i + 0.5); return dot(GAS_B, x, y, 5, 1.2) + go(x, y + 8, x, 109, VIOLET, 1.5); }).join('');
  return card(0, L(en, '熱氧化', 'Thermal oxidation'), L(en, '吃掉一部分矽', 'Consumes some silicon'), thermal)
    + card(1, 'CVD', L(en, '氣體反應', 'Gas reaction'), cvd) + card(2, 'PVD', L(en, '靶材濺出', 'Target atoms'), pvd) + card(3, 'ALD', L(en, '一層一層', 'One layer at a time'), ald);
}

function etch(en) {
  // 光阻兩塊中間留一個開口；只有開口下方的材料被蝕刻，兩邊都蝕到底層。
  // 等向：往各方向速度差不多，側向也蝕掉約一個深度，延伸到光阻底下；非等向：直壁、寬度等於開口
  const stack = x => `<rect x="${x}" y="170" width="260" height="24" fill="#c7d2dc" stroke="#334155"/><rect x="${x}" y="130" width="260" height="40" fill="#57bdb3" stroke="#0f766e"/>`;
  const resist = x => `<rect x="${x}" y="108" width="105" height="22" fill="#fde68a" stroke="#92400e"/><rect x="${x + 155}" y="108" width="105" height="22" fill="#fde68a" stroke="#92400e"/>`;
  const wet = 20, dry = 360;
  return tx(wet + 130, 26, L(en, '濕蝕刻 · 等向', 'Wet etching · isotropic'), 14)
    + `<rect x="${wet}" y="46" width="260" height="62" fill="#e0f2fe"/><rect x="${wet + 105}" y="108" width="50" height="22" fill="#e0f2fe"/>` + tx(wet + 130, 70, L(en, '化學溶液', 'Chemical solution'), 12, '#075985')
    + stack(wet) + `<path d="M${wet + 65} 130 Q${wet + 65} 170 ${wet + 105} 170 L${wet + 155} 170 Q${wet + 195} 170 ${wet + 195} 130 Z" fill="#e0f2fe" stroke="#0f766e"/>` + resist(wet)
    + arrow(wet + 130, 148, wet + 130, 164, '#075985', 1.2) + arrow(wet + 130, 148, wet + 92, 148, '#075985', 1.2) + arrow(wet + 130, 148, wet + 168, 148, '#075985', 1.2)
    + `<path d="M${wet + 74} 136 L${wet + 40} 214" stroke="#334155"/>` + tx(wet + 40, 228, L(en, '側蝕', 'Undercut'), 12, '#0f172a')
    + tx(dry + 130, 26, L(en, '乾蝕刻 · 非等向', 'Dry etching · anisotropic'), 14)
    + `<rect x="${dry + 40}" y="42" width="180" height="26" rx="13" fill="#ede9fe" stroke="#5b21b6"/>` + tx(dry + 130, 60, L(en, '電漿', 'Plasma'), 12, '#5b21b6')
    + stack(dry) + `<rect x="${dry + 105}" y="130" width="50" height="40" fill="#f8fafc" stroke="#0f766e"/>` + resist(dry)
    + [115, 130, 145].map(dx => arrow(dry + dx, 74, dry + dx, 160, '#5b21b6', 1.4)).join('') + [40, 220].map(dx => arrow(dry + dx, 74, dry + dx, 104, '#5b21b6', 1.4)).join('')
    + `<path d="M${dry + 156} 150 L${dry + 214} 214" stroke="#334155"/>` + tx(dry + 214, 228, L(en, '筆直的側壁', 'Straight sidewalls'), 12)
    + tx(wet + 40, 124, L(en, '光阻', 'Resist'), 11, '#0f172a') + tx(dry + 52, 124, L(en, '光阻', 'Resist'), 11, '#0f172a');
}

// 佈植機（2.27.0 改畫，第 3 階段 G 批）：離子源 → 質量分析磁鐵 → 加速 → 掃描 → 晶圓。磁鐵裡畫三條曲率不同的軌跡，
// 只有中間那一條穿過狹縫；加速段是一排電極環；掃描段把離子束掃成扇形；晶圓側放大圈畫光阻擋住離子、只有開口內的離子進到矽裡。
// 技術審查：標籤用正文完整詞（英文不用縮寫），不標角度、不標輕重。圖說來自正文註解，沒有改
function implanter(en) {
  const PINK = '#9d174d', BLUE = '#075985', INK = '#0f172a', INK2 = '#334155', MUTED = '#64748b';
  let svg = '';
  // 磁鐵：三條軌跡從同一點進入，路徑長度相同、半徑不同，轉彎的程度不同
  const E = [118, 160], phi = -35 * Math.PI / 180, S = 110 * 35 * Math.PI / 180;
  const track = R => {
    const c = [E[0] + R * Math.cos(phi + Math.PI / 2), E[1] + R * Math.sin(phi + Math.PI / 2)], d = S / R, pts = [];
    for (let k = 0; k <= 16; k++) { const a = phi - Math.PI / 2 + (d * k) / 16; pts.push([c[0] + R * Math.cos(a), c[1] + R * Math.sin(a)]); }
    return { pts, heading: phi + d };
  };
  const cm = [E[0] + 110 * Math.cos(phi + Math.PI / 2), E[1] + 110 * Math.sin(phi + Math.PI / 2)];
  const arcPts = (R, a0, a1) => Array.from({ length: 13 }, (_, k) => { const a = a0 + ((a1 - a0) * k) / 12; return [cm[0] + R * Math.cos(a), cm[1] + R * Math.sin(a)]; });
  // 磁場區的出口邊界放在中間那條軌跡轉完的位置：三條軌跡在磁場裡一路轉彎，出了磁場才走直線（G2 審查修正）
  const a0 = phi - Math.PI / 2 - 0.06, a1 = phi - Math.PI / 2 + 35 * Math.PI / 180;
  const band = [...arcPts(136, a0, a1), ...arcPts(84, a1, a0)];
  svg += `<path d="${band.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')} Z" fill="#e0f2fe" stroke="${BLUE}" stroke-width="1.2"/>`;
  const slitX = 232;
  [[168, '#94a3b8'], [110, PINK], [76, '#94a3b8']].forEach(([R, color], i) => {
    const { pts, heading } = track(R), [ex, ey] = pts[pts.length - 1];
    const stopY = ey + (slitX - 4 - ex) * Math.tan(heading);
    const endX = i === 1 ? slitX + 4 : slitX - 4;
    const line = `${pts.map(([x, y], k) => `${k ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')} L${endX} ${(i === 1 ? ey : stopY).toFixed(1)}`;
    svg += `<path d="${line}" fill="none" stroke="${color}" stroke-width="${i === 1 ? 2.2 : 1.5}"${i === 1 ? '' : ' stroke-dasharray="4 2"'}/>`;
    if (i !== 1) svg += `<path d="M${slitX - 9} ${(stopY - 4).toFixed(1)} l5 4 -5 4" fill="none" stroke="#9a3412" stroke-width="1.4"/>`;
  });
  const by = track(110).pts[16][1];
  // 狹縫：只有中間那一條穿過
  svg += `<rect x="${slitX - 4}" y="${by - 46}" width="8" height="${46 - 5}" fill="#475569"/><rect x="${slitX - 4}" y="${by + 5}" width="8" height="40" fill="#475569"/>`;
  // 離子源（斜放，出口對準磁鐵入口）與氣瓶
  const sc = [E[0] - 56 * Math.cos(phi), E[1] - 56 * Math.sin(phi)];
  svg += `<g transform="rotate(-35 ${sc[0].toFixed(1)} ${sc[1].toFixed(1)})"><rect x="${(sc[0] - 28).toFixed(1)}" y="${(sc[1] - 18).toFixed(1)}" width="56" height="36" rx="6" fill="#e2e8f0" stroke="${INK2}"/></g>`
    + `<path d="M${(E[0] - 30 * Math.cos(phi)).toFixed(1)} ${(E[1] - 30 * Math.sin(phi)).toFixed(1)} L${E[0]} ${E[1]}" stroke="${PINK}" stroke-width="2.2"/>`
    + `<rect x="26" y="96" width="16" height="36" rx="5" fill="#cbd5e1" stroke="${INK2}"/><rect x="30" y="90" width="8" height="6" fill="${INK2}"/><path d="M34 132 V150 L48 ${(sc[1] - 6).toFixed(1)}" fill="none" stroke="${INK2}" stroke-width="1.3"/>`;
  // 加速：一排電極環；掃描：一對偏轉板把離子束掃成扇形；晶圓側面
  svg += `<path d="M${slitX + 4} ${by} H372" stroke="${PINK}" stroke-width="2.2"/>` + [262, 282, 302, 322].map(x => `<ellipse cx="${x}" cy="${by}" rx="4" ry="18" fill="none" stroke="${BLUE}" stroke-width="2"/>`).join('')
    + arrow(258, by - 26, 330, by - 26, BLUE, 1.2)
    + `<rect x="372" y="${by - 16}" width="26" height="5" fill="#475569"/><rect x="372" y="${by + 11}" width="26" height="5" fill="#475569"/>`
    + `<path d="M398 ${by} L516 ${by - 70} V${by + 70} Z" fill="${PINK}" fill-opacity=".1"/>` + [-70, -35, 0, 35, 70].map(d => `<path d="M398 ${by} L516 ${by + d}" stroke="${PINK}" stroke-width="1" stroke-dasharray="3 3"/>`).join('')
    + `<rect x="516" y="${by - 72}" width="7" height="144" fill="#c7d2dc" stroke="${INK2}"/>`;
  // 放大圈：光阻擋住離子，只有開口內的離子進到矽裡（離子由左往右，與上面的離子束同方向）
  const zc = [580, by - 10], zr = 36;
  svg += `<path d="M523 ${by - 30} L${zc[0] - zr + 2} ${zc[1] - 14} M523 ${by - 12} L${zc[0] - zr + 2} ${zc[1] + 14}" stroke="${MUTED}" stroke-dasharray="2 2"/>`
    + `<circle cx="${zc[0]}" cy="${zc[1]}" r="${zr}" fill="#ffffff" stroke="${MUTED}"/>`
    + `<rect x="${zc[0] + 10}" y="${zc[1] - 24}" width="16" height="48" fill="#c7d2dc"/><rect x="${zc[0]}" y="${zc[1] - 24}" width="10" height="18" fill="#fde68a" stroke="#92400e"/><rect x="${zc[0]}" y="${zc[1] + 6}" width="10" height="18" fill="#fde68a" stroke="#92400e"/>`
    + `<rect x="${zc[0] + 10}" y="${zc[1] - 6}" width="9" height="12" fill="${PINK}" fill-opacity=".45"/>`
    + [-18, -11, 0, 12, 19].map(d => arrow(zc[0] - 26, zc[1] + d, Math.abs(d) < 6 ? zc[0] + 16 : zc[0] + 5, zc[1] + d, PINK, 1.1)).join('');
  // 文字：各段名稱與正文的說明
  const ny = 252;
  svg += rowsAt(48, 68, en ? ['A gas containing boron,', 'phosphorus or arsenic'] : ['含有硼、磷或砷的氣體'], 10, INK2, 'start')
    + tx(126, 104, L(en, '磁場', 'magnetic field'), 10, BLUE, 'middle')
    + tb(72, ny, L(en, '離子源', 'Ion source'), 11.5, INK) + tb(170, ny, L(en, '質量分析', 'Mass analysis'), 11.5, INK) + tb(292, ny, L(en, '加速', 'Acceleration'), 11.5, INK)
    + tb(420, ny, L(en, '掃描', 'Scanning'), 11.5, INK) + tb(556, ny, L(en, '晶圓', 'Wafer'), 11.5, INK)
    + rowsAt(170, ny + 16, en ? ['Ions of different masses', 'bend by different amounts'] : ['不同重量的離子', '轉彎的程度不同'], 10, INK2)
    + rowsAt(292, ny + 16, en ? ['electric field'] : ['電場'], 10, BLUE)
    + rowsAt(420, ny + 16, en ? ['swept evenly across', 'the whole wafer'] : ['均勻地掃過整片晶圓'], 10, INK2)
    + `<path d="M${slitX} ${by + 46} V${by + 56}" stroke="${MUTED}" stroke-dasharray="2 2"/>` + rowsAt(slitX, by + 68, en ? ['only the wanted', 'species gets through'] : ['只有需要的那一種', '離子能通過'], 10, PINK)
    + rowsAt(556, ny + 16, en ? ['Wherever photoresist covers', 'the wafer, it stops the ions,', 'so only the areas opened in', 'the resist get implanted'] : ['晶圓上有光阻覆蓋的地方，', '離子會被光阻擋住，', '只有光阻開口的區域會被佈植'], 10, INK2)
    + tx(zc[0], zc[1] - zr - 6, L(en, '光阻', 'photoresist'), 9.5, '#92400e', 'middle');
  // 整張上移，去掉頂端的空白
  return `<g transform="translate(0 -34)">${svg}</g>`;
}

// CMP 機台（2.28.0 改畫，第 3 階段 H 批）：側視圖。研磨墊貼在旋轉平台上，研磨頭偏離平台轉軸、把晶圓正面朝下壓在墊上，
// 下壓箭頭以研磨頭中心線左右對稱、長短不同（不同區域的壓力）；研磨液從研磨頭上游滴到墊面；修整器在另一側壓在墊上，底面是鑽石顆粒。
// 技術審查：只畫機台、不畫放大格（圖說只列機台零件）；研磨頭與修整器的轉動正文沒寫，不畫。圖說來自正文註解，沒有改
function cmpTool(en) {
  const INK2 = '#334155', BLUE = '#075985', MUTED = '#64748b';
  let svg = '';
  // 平台與研磨墊、轉軸與旋轉箭頭
  svg += `<rect x="70" y="148" width="460" height="22" rx="3" fill="#94a3b8" stroke="${INK2}"/><rect x="70" y="140" width="460" height="8" fill="#e2e8f0" stroke="${INK2}"/>`
    + `<rect x="292" y="170" width="16" height="40" fill="#cbd5e1" stroke="${INK2}"/>`
    + `<path d="M268 192 A32 8 0 1 0 332 192" fill="none" stroke="#0f766e" stroke-width="1.5"/>` + arrow(274, 196, 268, 192, '#0f766e', 1.5)
    // 研磨液：噴嘴在研磨頭上游，液滴落在墊面，墊面帶著研磨液流向研磨頭
    + `<path d="M410 52 H370 V96" fill="none" stroke="${INK2}" stroke-width="4"/><path d="M366 96 h8 l-2 6 h-4 z" fill="${INK2}"/>`
    + [110, 124].map(y => `<path d="M370 ${y} c-3 4 -3 7 0 7 s3 -3 0 -7" fill="#bae6fd" stroke="${BLUE}"/>`).join('')
    + `<path d="M300 139 H384" stroke="#7dd3fc" stroke-width="2.5"/>` + arrow(350, 132, 306, 132, BLUE, 1.2)
    // 研磨頭：偏離平台轉軸，在轉軸與墊緣之間；晶圓正面朝下，壓在墊上
    + `<rect x="232" y="48" width="16" height="40" fill="#cbd5e1" stroke="${INK2}"/><rect x="186" y="88" width="108" height="44" rx="6" fill="#bae6fd" stroke="${BLUE}"/>`
    + `<rect x="194" y="132" width="92" height="7" fill="#c7d2dc" stroke="${INK2}"/>` + Array.from({ length: 11 }, (_, i) => `<path d="M${198 + i * 8} 139 v-2" stroke="#0f766e" stroke-width="1.4"/>`).join('')
    + [[204, 18], [222, 26], [240, 32], [258, 26], [276, 18]].map(([x, l]) => arrow(x, 96, x, 96 + l, BLUE, 1.6)).join('')
    // 修整器：較小的圓盤，另一側壓在墊上，底面是鑽石顆粒
    + `<path d="M500 52 H458 V118" fill="none" stroke="${INK2}" stroke-width="4"/><rect x="430" y="118" width="56" height="14" rx="3" fill="#e2e8f0" stroke="${INK2}"/>`
    + Array.from({ length: 7 }, (_, i) => `<path d="M${435 + i * 7.5} 132 l3 6 3 -6 z" fill="#475569"/>`).join('');
  // 文字
  svg += tx(240, 40, L(en, '研磨頭', 'Polishing head'), 11.5, '#0f172a')
    + `<path d="M186 110 L150 96" stroke="${MUTED}" stroke-dasharray="2 2"/>` + rowsAt(148, 86, en ? ['pressure on', 'different zones'] : ['不同區域的壓力'], 10, BLUE, 'end')
    + `<path d="M196 136 L150 124" stroke="${MUTED}" stroke-dasharray="2 2"/>` + rowsAt(148, en ? 117 : 122, en ? ['wafer', 'face down'] : ['晶圓正面朝下'], 10, INK2, 'end')
    + tx(364, 80, L(en, '研磨液（Slurry）', 'Slurry'), 11, BLUE, 'end')
    + tx(500, 44, L(en, '修整器', 'Conditioner'), 11.5, '#0f172a', 'start') + `<path d="M488 136 L540 124" stroke="${MUTED}" stroke-dasharray="2 2"/>` + tx(542, 126, L(en, '鑽石顆粒', 'diamond grit'), 10, INK2, 'start')
    + `<path d="M100 144 L${en ? '86 131' : '70 122'}" stroke="${MUTED}" stroke-dasharray="2 2"/>` + tx(en ? 84 : 66, en ? 128 : 118, L(en, '研磨墊', 'Polishing pad'), 10.5, INK2, 'end')
    + tx(342, 212, L(en, '旋轉平台', 'rotating platen'), 10.5, '#0f766e', 'start');
  return svg;
}

function dishing(en) {
  // 虛線是周圍表面的高度。碟化：一條較寬的金屬導線中間被磨得凹下去；侵蝕：導線密集的整個區域一起比周圍低。
  // 導線周圍是絕緣層（氧化矽淺藍），底下才是矽，與本章其他 CMP 圖相同（4.5.0 修正：原本畫成矽的灰藍）
  const d = 16, e = 336, W = 288, top = 100, bottom = 178;
  const under = x => box('si', x, bottom, W, 18);
  const level = x => line(`M${x - 8} ${top}H${x + W + 8}`, '#0f172a', 1.4, '5 4');
  const dish = under(d) + box('ox', d, top, W, bottom - top) + `<path d="M${d + 68} ${top - 1.5}H${d + 220}V${top + 60}H${d + 68}Z" fill="#ffffff"/>` + shape('cu', `M${d + 68} ${top}Q${d + W / 2} ${top + 46} ${d + 220} ${top}V${top + 60}H${d + 68}Z`) + level(d)
    + tb(d + W / 2, 30, L(en, '碟化 Dishing', 'Dishing'), 14) + tx(d + W / 2, 58, L(en, '像一個盤子', 'Like a dish'), 12.5) + arrow(d + W / 2, 66, d + W / 2, top + 20, WARM, 1.8)
    + tx(d + W / 2, 216, L(en, '較寬的金屬導線', 'A wide metal line'), 12.5, '#9a3412');
  const wires = Array.from({ length: 9 }, (_, i) => box('cu', e + 74 + i * 16, top + 18, 9, 42)).join('');
  const erosion = under(e) + shape('ox', `M${e} ${top}H${e + 58}Q${e + 64} ${top + 18} ${e + 72} ${top + 18}H${e + 216}Q${e + 224} ${top + 18} ${e + 230} ${top}H${e + W}V${bottom}H${e}Z`) + wires + level(e)
    + tb(e + W / 2, 30, L(en, '侵蝕 Erosion', 'Erosion'), 14) + tx(e + W / 2, 58, L(en, '導線密集的整個區域', 'A whole area of dense lines'), 12.5)
    + line(`M${e + 62} 88q0 -10 10 -10H${e + W / 2 - 6}l6 -8 6 8H${e + 216}q10 0 10 10`, SLATE, 1.4) + [-44, 0, 44].map(k => arrow(e + W / 2 + k, 86, e + W / 2 + k, top + 15, WARM, 1.8)).join('')
    + tx(e + W / 2, 216, L(en, '比周圍低', 'Lower than its surroundings'), 12.5, '#9a3412');
  return dish + erosion + `<text x="320" y="244" text-anchor="middle" fill="#334155" font-size="12">${L(en, '形狀對照，沒有深度數值', 'Shape comparison, no depth values')}</text>`;
}

// 清洗機台（2.28.0 改畫，第 3 階段 H 批）：左邊批次式濕式清洗槽，一排化學槽與清水槽交替（清水最淡），晶舟裝著直立的整批晶圓，
// 正被吊入第一個化學槽、整片浸在液面下；右邊單片式清洗機，晶圓水平放在旋轉夾頭上，噴嘴噴出扇形藥液，外圍是防濺杯。
// 技術審查：「洗車的流水線」只寫成文字，不畫車；標籤用正文原詞。圖說來自正文註解，沒有改
function clean(en) {
  const INK2 = '#334155', BLUE = '#075985', TEAL = '#0f766e';
  const tank = (x, liquid, label) => `<rect x="${x}" y="96" width="62" height="106" fill="#ffffff" stroke="${BLUE}"/><rect x="${x + 1}" y="106" width="60" height="95" fill="${liquid}"/><path d="M${x + 1} 106 h60" stroke="${BLUE}" stroke-width=".8"/>${rowsAt(x + 31, 219, [label], 10, INK2)}`;
  let svg = tb(160, 26, L(en, '批次式濕式清洗槽', 'Batch wet benches'), 12.5, '#0f172a')
    + tank(20, '#93c5fd', L(en, '化學槽', 'chemical tank')) + tank(92, '#eff6ff', L(en, '清水槽', 'rinse tank')) + tank(164, '#93c5fd', L(en, '化學槽', 'chemical tank')) + tank(236, '#eff6ff', L(en, '清水槽', 'rinse tank'))
    // 晶舟：直立的整批晶圓，整片浸在第一槽的液面下，吊架往上連到吊臂
    + `<path d="M51 52 V112" stroke="${INK2}" stroke-width="2"/><path d="M28 112 H74" stroke="${INK2}" stroke-width="2"/>`
    + line('M30 112V186M72 112V186', INK2, 2) + Array.from({ length: 6 }, (_, i) => oval('si', 36 + i * 6, 150, 4.4, 32, 1)).join('') + `<path d="M28 187 H74" stroke="${INK2}" stroke-width="3"/>`
    + arrow(90, 66, 290, 66, TEAL) + rowsAt(190, 84, en ? ['like a car wash line'] : ['像洗車的流水線'], 10, TEAL)
    + rowsAt(58, 50, en ? ['A whole batch of wafers'] : ['整批晶圓'], 10, INK2, 'start') + `<path d="M62 54 L64 118" stroke="#64748b" stroke-dasharray="2 2"/>`;
  // 單片式：旋轉夾頭、轉軸與旋轉箭頭，噴嘴的扇形噴灑，外圍防濺杯
  svg += tb(500, 26, L(en, '單片式清洗機', 'Single-wafer cleaners'), 12.5, '#0f172a')
    + `<path d="M412 118 V160 H588 V118" fill="none" stroke="#94a3b8" stroke-width="3"/>` + [[424, 118], [417, 126], [576, 118], [583, 126]].map(([x, y]) => dot(['#7dd3fc', BLUE], x, y, 2.2, 0.8)).join('')
    + `<rect x="430" y="128" width="140" height="5" fill="#c7d2dc" stroke="${INK2}"/><rect x="484" y="133" width="32" height="8" fill="#cbd5e1" stroke="${INK2}"/><rect x="494" y="141" width="12" height="38" fill="#94a3b8" stroke="${INK2}"/>`
    + `<path d="M470 168 A30 6 0 1 0 530 168" fill="none" stroke="${TEAL}" stroke-width="1.5"/>` + arrow(524, 172, 530, 168, TEAL, 1.5)
    + `<path d="M486 54 h28 v14 h-28 z" fill="#cbd5e1" stroke="${INK2}"/><path d="M500 68 L456 126 H544 Z" fill="#bae6fd" fill-opacity=".55"/>`
    + rowsAt(500, 196, en ? ['one wafer at a time'] : ['一次處理一片晶圓'], 10.5, INK2)
    + rowsAt(500, 211, en ? ['spraying chemicals while the wafer spins'] : ['一邊旋轉一邊噴灑化學品'], 10.5, INK2)
    + rowsAt(500, 226, en ? ['avoid cross-contamination between wafers'] : ['避免晶圓之間互相污染'], 10.5, TEAL);
  return svg;
}

// 多層金屬導線（2.29.0 改畫，第 3 階段 H 批）：底部矽基板上一排電晶體，鎢灰細柱接到第一層金屬；絕緣層只當底色。
// 由下往上三帶：下層兩列最窄最密、中層兩列較寬（中段斷開記號表示省略的層）、上層兩列最寬最厚；
// 每兩列相鄰金屬之間都有導通孔，粗細跟著層放大，兩端都落在金屬上。右側大括號：帶名、描述詞、比喻（圖示內無字）與功能句。
// 「下層細密」「上層粗寬 · 導通孔相連」改用正文原句與「導通孔」標籤（技術審查修正）。圖說來自正文註解，沒有改
function metalStack(en) {
  const CU = '#f4b183', CU_LINE = '#c2410c', INK2 = '#334155', MUTED = '#64748b', AMBER = '#92400e', TEAL = '#0f766e';
  const X0 = 70, X1 = 400;
  const k = (n, a, p) => Array.from({ length: n }, (_, i) => a + i * p);
  // 由下往上六列：[頂邊 y, 高, 寬, 左緣位置]
  const rows = [[240, 7, 8, k(20, 76, 16)], [220, 7, 8, k(20, 76, 16)], [188, 12, 18, k(10, 71, 32)], [146, 12, 18, k(10, 71, 32)], [106, 18, 44, k(5, 82, 64)], [62, 24, 84, k(3, 86, 112)]];
  const vw = [4, 6, 6, 10, 14], every = [2, 1, 1, 1, 1];
  let vias = '', wires = '';
  const viaAt = [];
  rows.forEach(([y, h, w, xs], i) => {
    wires += xs.map(x => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${CU}" stroke="${CU_LINE}" stroke-width=".8"/>`).join('');
    if (!i) return;
    const [ly, , lw, lxs] = rows[i - 1], v = vw[i - 1];
    xs.forEach((u, j) => {
      if (j % every[i - 1]) return;
      const c = u + w / 2;
      const m = lxs.map(l => [Math.max(u, l), Math.min(u + w, l + lw)]).filter(([a, b]) => b - a >= v).map(([a, b]) => (a + b) / 2).sort((a, b) => Math.abs(a - c) - Math.abs(b - c))[0];
      if (m === undefined) return;
      viaAt.push([i, m, y + h, ly]);
      vias += `<rect x="${m - v / 2}" y="${y + h}" width="${v}" height="${ly - y - h}" fill="${CU}" stroke="${CU_LINE}" stroke-width=".8"/>`;
    });
  });
  // 相鄰兩列至少要有一根導通孔（審查發現原本只找下排中心，邊緣剛好對齊時整排都被略過）
  for (let i = 1; i < rows.length; i++) if (!viaAt.some(([r]) => r === i)) throw new Error(`metalStack 第 ${i} 與第 ${i + 1} 列之間沒有導通孔`);
  let svg = `<rect x="${X0}" y="54" width="${X1 - X0}" height="208" fill="#dbeafe"/>` + vias + wires;
  // 中層中段的斷開記號：上下兩條波浪線之間留白，表示中間還有省略的層
  const wave = y => `M${X0 - 6} ${y} ` + 'q6 -4 12 0 t12 0 '.repeat(14).trim();
  svg += `<rect x="${X0 - 6}" y="167" width="${X1 - X0 + 6}" height="10" fill="#ffffff"/><path d="${wave(166)}" fill="none" stroke="${MUTED}"/><path d="${wave(178)}" fill="none" stroke="${MUTED}"/>`;
  // 矽基板與電晶體：每個閘極兩側各一根鎢灰細柱，接到第一列金屬（不標字）
  svg += `<rect x="${X0}" y="262" width="${X1 - X0}" height="18" fill="#c7d2dc" stroke="${INK2}"/>`
    + k(20, 80, 16).map(c => `<rect x="${c - 1.5}" y="247" width="3" height="15" fill="#6e879c" stroke="${INK2}" stroke-width=".4"/>`).join('')
    + k(10, 88, 32).map(c => `<rect x="${c - 4}" y="255" width="8" height="7" fill="#94a3b8" stroke="#1e293b" stroke-width=".7"/>`).join('');
  // 左側標籤：電晶體、導通孔（只指金屬層之間的柱子）
  const v4 = viaAt.find(([i]) => i === 5);
  svg += tx(62, 262, L(en, '電晶體', 'Transistors'), 10.5, INK2, 'end') + `<path d="M64 258 L84 258" stroke="${MUTED}" stroke-dasharray="2 2"/>`
    + tx(62, 102, L(en, '導通孔', 'Vias'), 10.5, INK2, 'end') + `<path d="M64 98 L${v4[1] - 8} 98" stroke="${MUTED}" stroke-dasharray="2 2"/>`;
  // 右側大括號與說明：帶名、描述詞、比喻圖示與比喻、功能句
  const brace = (y1, y2) => { const m = (y1 + y2) / 2; return `<path d="M${X1 + 6} ${y1} q6 0 6 6 V${m - 5} q0 5 6 5 q-6 0 -6 5 V${y2 - 6} q0 6 -6 6" fill="none" stroke="${INK2}" stroke-width="1.2"/>`; };
  const icons = [
    (x, y) => `<rect x="${x}" y="${y}" width="40" height="14" rx="2" fill="#475569"/><path d="M${x + 3} ${y + 5} h34 M${x + 3} ${y + 9} h34" stroke="#ffffff" stroke-width="1" stroke-dasharray="4 3"/>`,
    (x, y) => `<rect x="${x + 4}" y="${y + 2}" width="32" height="10" rx="2" fill="#94a3b8"/><path d="M${x + 7} ${y + 7} h26" stroke="#ffffff" stroke-width="1" stroke-dasharray="3 3"/>`,
    (x, y) => `<rect x="${x + 4}" y="${y}" width="13" height="14" fill="#cbd5e1" stroke="${INK2}" stroke-width=".6"/><rect x="${x + 23}" y="${y}" width="13" height="14" fill="#cbd5e1" stroke="${INK2}" stroke-width=".6"/><path d="M${x + 20} ${y + 1} v12" stroke="#94a3b8" stroke-width="3"/>`
  ];
  const groups = en
    ? [['Upper layers', 'The thickest and widest', 'like highways', ['carrying signals over long', 'distances and delivering power']], ['Middle layers', 'Wider', 'like city streets', ['connecting different', 'circuit blocks']], ['Lower layers', 'Narrow and dense', 'like alleys', ['connecting nearby transistors']]]
    : [['上層', '最粗最寬', '像高速公路', ['負責長距離傳送訊號和供應電源']], ['中層', '較寬', '像市區道路', ['連接不同的電路區塊']], ['下層', '又細又密', '像巷弄', ['負責連接鄰近的電晶體']]];
  const bands = [[62, 124], [146, 200], [220, 247]];
  let prev = 40;
  groups.forEach(([name, desc, like, fn], i) => {
    const h = 14 + 14 + 18 + fn.length * 13;
    const top = Math.max((bands[i][0] + bands[i][1]) / 2 - h / 2, prev + 6);
    prev = top + h;
    const x = X1 + 22;
    svg += brace(...bands[i]) + tx(x, top + 11, name, 11.5, '#0f172a', 'start').replace('<text ', '<text font-weight="700" ')
      + tx(x, top + 25, desc, 10.5, AMBER, 'start').replace('<text ', '<text font-weight="700" ')
      + icons[i](x, top + 31) + tx(x + 46, top + 42, like, 10.5, TEAL, 'start')
      + fn.map((line, j) => tx(x, top + 58 + j * 13, line, 10, INK2, 'start')).join('');
  });
  return `<g transform="translate(0 -40)">${svg}</g>`;
}

// 雙大馬士革七步剖面（2.19.0 改畫，B 批）：每格底部都是下層銅導線與其上的薄覆蓋層；②的導通孔打穿覆蓋層、露出下層銅；
// ③的阻障層與晶種層包覆孔與溝的側壁及底部；⑥之後阻障層只留在開口內，表面只剩絕緣層與銅。導通孔在下、溝槽在上（技術審查修正）
function damascene(en) {
  const CU = '#f4b183', CU_LINE = '#c2410c', DIEL = '#dbeafe', DIEL_LINE = '#3b82f6', CAP = '#bbf7d0', CAP_LINE = '#15803d', LINER = '#9d174d', SEED = '#b45309';
  const steps = [
    [L(en, '① 鋪絕緣層', '① Deposit'), L(en, '', 'dielectric')],
    [L(en, '② 挖出導通孔', '② Etch vias'), L(en, '和溝槽', 'and trenches')],
    [L(en, '③ 鋪阻障層', '③ Barrier and'), L(en, '與晶種層', 'seed layers')],
    [L(en, '④ 電鍍銅', '④ Copper'), L(en, '', 'plating')],
    [L(en, '⑤ 退火', '⑤ Anneal'), ''],
    [L(en, '⑥ 銅 CMP', '⑥ Copper CMP'), ''],
    [L(en, '⑦ 鋪覆蓋層', '⑦ Cap layer'), '']
  ];
  const w = 140, xs = [16, 172, 328, 484, 94, 250, 406];
  // 剖面比標題低 8px，英文兩行標題才不會壓到 ④⑤ 表面多出來的銅
  const panel = (i, x, top) => {
    const y = top + 8;
    // 開口：上面是寬的溝槽，下面是窄的導通孔，往下穿過覆蓋層接到下層銅
    const hole = `M${x + 30} ${y + 34} V${y + 56} H${x + 60} V${y + 80} H${x + 80} V${y + 56} H${x + 110} V${y + 34}`;
    let out = `<rect x="${x}" y="${top}" width="${w}" height="126" rx="6" fill="#ffffff" stroke="#cbd5e1"/>`
      + tx(x + w / 2, top + 16, steps[i][0], 11) + (steps[i][1] ? tx(x + w / 2, top + 29, steps[i][1], 11) : '')
      + `<rect x="${x + 10}" y="${y + 80}" width="120" height="28" fill="${DIEL}" stroke="${DIEL_LINE}"/><rect x="${x + 40}" y="${y + 80}" width="60" height="18" fill="${CU}" stroke="${CU_LINE}"/>`
      + `<rect x="${x + 10}" y="${y + 76}" width="120" height="4" fill="${CAP}" stroke="${CAP_LINE}" stroke-width=".8"/>`
      + `<rect x="${x + 10}" y="${y + 34}" width="120" height="42" fill="${DIEL}" stroke="${DIEL_LINE}"/>`;
    if (i >= 1) out += `<path d="${hole} Z" fill="#ffffff"/><path d="${hole}" fill="none" stroke="${DIEL_LINE}"/>`;
    if (i >= 3) out += `<path d="${hole} Z" fill="${CU}"/>`;
    if (i === 3 || i === 4) out += `<rect x="${x + 10}" y="${y + 26}" width="120" height="8" fill="${CU}" stroke="${CU_LINE}"/>`;
    // 阻障層與晶種層都長在開口內側：貼著絕緣層的是阻障層，再往內才是晶種層（審查意見：原本畫成阻障、晶種、阻障三明治）
    // inside(d) 是與壁面平行、往開口內縮 d 的線；③～⑤ 連表面一起包住，⑥ 之後只留在開口內。晶種層電鍍後與銅融為一體，只在 ③ 畫出
    const inside = (d, surface) => surface
      ? `M${x + 10} ${y + 34 - d} H${x + 30 + d} V${y + 56 - d} H${x + 60 + d} V${y + 80 - d} H${x + 80 - d} V${y + 56 - d} H${x + 110 - d} V${y + 34 - d} H${x + 130}`
      : `M${x + 30 + d} ${y + 34} V${y + 56 - d} H${x + 60 + d} V${y + 80 - d} H${x + 80 - d} V${y + 56 - d} H${x + 110 - d} V${y + 34}`;
    if (i >= 2) out += `<path d="${inside(1.2, i <= 4)}" fill="none" stroke="${LINER}" stroke-width="2.4"/>`;
    if (i === 2) out += `<path d="${inside(3.2, true)}" fill="none" stroke="${SEED}" stroke-width="1.6"/>`;
    // 下層銅導線也有自己的阻障層（它是上一輪做好的同一種結構）
    out += `<path d="M${x + 40} ${y + 80} V${y + 98} H${x + 100} V${y + 80}" fill="none" stroke="${LINER}" stroke-width="1.6"/>`;
    if (i === 4) out += [18, 28, 112, 122].map(dx => `<path d="M${x + dx} ${y + 24} q-4 -4 0 -8 q4 -4 0 -8" fill="none" stroke="#92400e" stroke-width="1.3"/>`).join('');
    if (i === 6) out += `<rect x="${x + 10}" y="${y + 30}" width="120" height="4" fill="${CAP}" stroke="${CAP_LINE}" stroke-width=".8"/>`;
    if (i === 1) out += tx(x + 70, y + 49, L(en, '溝槽', 'Trench'), 9.5, '#334155') + tx(x + (en ? 101 : 108), y + 70, L(en, '導通孔', 'Via'), 11, '#334155') + `<path d="M${x + 89} ${y + 67} H${x + 82}" stroke="#64748b"/>`;
    return out;
  };
  let svg = xs.map((x, i) => panel(i, x, i < 4 ? 12 : 154)).join('');
  [0, 1, 2].forEach(i => { svg += arrow(xs[i] + w + 1, 78, xs[i + 1] - 1, 78); });
  svg += `<path d="M554 140 V146 H164 V152" fill="none" stroke="#0f766e" stroke-width="1.5"/><path d="M164 153 l-4 -6 h8 z" fill="#0f766e"/>`;
  [4, 5].forEach(i => { svg += arrow(xs[i] + w + 1, 220, xs[i + 1] - 1, 220); });
  // ⑦ 做完回到 ①：每一層金屬都重複這個流程（審查意見：提案的循環箭頭）
  svg += `<path d="M476 281 V290 H8 V75 H12" fill="none" stroke="#0f766e" stroke-width="1.5"/><path d="M15 75 l-6 -4 v8 z" fill="#0f766e"/>`
    + tx(250, 304, L(en, '每一層金屬都重複這個流程', 'Every metal layer repeats this flow'), 10.5, '#0f766e');
  const key = (x, fill, stroke, label) => `<rect x="${x}" y="314" width="12" height="12" fill="${fill}" stroke="${stroke}"/>` + tx(x + 16, 324, label, 10.5, '#334155', 'start');
  const half = (x, label) => `<rect x="${x}" y="314" width="6" height="12" fill="${LINER}"/><rect x="${x + 6}" y="314" width="6" height="12" fill="${SEED}"/>` + tx(x + 16, 324, label, 10.5, '#334155', 'start');
  return svg + key(40, CU, CU_LINE, L(en, '銅', 'Copper')) + key(130, DIEL, DIEL_LINE, L(en, '絕緣層', 'Dielectric'))
    + half(240, L(en, '阻障層、晶種層', 'Barrier, seed')) + key(420, CAP, CAP_LINE, L(en, '覆蓋層', 'Cap layer'));
}

// 平面 CMOS 的 FEOL 七步剖面（2.20.0 改畫，C 批）：左邊 NMOS（P 井、N 型源汲極）、右邊 PMOS（N 井、P 型源汲極），與第 2 章圖的左右配置相同。
// 深度固定：淺摻雜 < 源汲極接面 < STI < 井；④⑥ 以光阻遮住 PMOS 區、只佈植 NMOS 區，PMOS 區另做一次；矽化物只在源汲極與閘極頂面（技術審查修正）
function feol(en) {
  const N = '#bae6fd', N_LINE = '#075985', P = '#fce7f3', P_LINE = '#9d174d', OX = '#dbeafe', OX_LINE = '#3b82f6', GATE = '#94a3b8', GATE_LINE = '#1e293b', SPACER = '#bbf7d0', SPACER_LINE = '#15803d', SIL = '#334155', SI = '#c7d2dc', SDN = '#3b82f6', SDN_LINE = '#1e3a8a', SDP = '#db2777', SDP_LINE = '#831843'; // 4.5.0：源汲極用較深的 N 型藍、P 型紅，不再和閘極同為灰色
  const steps = [
    L(en, '① 隔離', '① Isolation'), L(en, '② 做出井', '② Wells'), L(en, '③ 做閘極', '③ Gate'), L(en, '④ 淺摻雜', '④ Light doping'),
    L(en, '⑤ 側壁間隔物', '⑤ Sidewall spacers'), L(en, '⑥ 源極與汲極', '⑥ Source and drain'), L(en, '⑦ 金屬矽化物', '⑦ Silicide')
  ];
  const w = 140, xs = [16, 172, 328, 484, 94, 250, 406];
  const panel = (i, x, top) => {
    // 剖面往下移，④⑥ 的佈植箭頭才不會壓到標題
    const y = top + 10, s = y + 40;
    // 兩個主動區的中心：左 x+42、右 x+98（中間 STI 在 x+66～x+74，右邊 STI 在 x+122）
    const gl = x + 42, gr = x + 98;
    let out = `<rect x="${x}" y="${top}" width="${w}" height="126" rx="6" fill="#ffffff" stroke="#cbd5e1"/>` + tx(x + w / 2, top + 16, steps[i], 11);
    out += `<rect x="${x + 10}" y="${s}" width="120" height="60" fill="${SI}" stroke="#334155"/>`;
    // ② 起：左 P 井、右 N 井，比 STI 深
    if (i >= 1) out += `<rect x="${x + 10}" y="${s}" width="61" height="44" fill="${P}" stroke="${P_LINE}" stroke-width=".8"/><rect x="${x + 71}" y="${s}" width="59" height="44" fill="${N}" stroke="${N_LINE}" stroke-width=".8"/>`;
    // ④ 起：淺摻雜（只延伸到閘極邊緣）；④ 當下只有 NMOS 區做了，PMOS 區被光阻遮住
    const ldd = (g, f, l) => `<rect x="${g - 19}" y="${s}" width="9" height="4" fill="${f}" stroke="${l}" stroke-width=".6"/><rect x="${g + 10}" y="${s}" width="9" height="4" fill="${f}" stroke="${l}" stroke-width=".6"/>`;
    if (i >= 3) out += ldd(gl, SDN, SDN_LINE);
    if (i >= 4) out += ldd(gr, SDP, SDP_LINE);
    // ⑥ 起：源汲極（較深），從 STI 到側壁間隔物外緣
    const sd = (g, f, l) => `<rect x="${g - 24}" y="${s}" width="10" height="10" fill="${f}" stroke="${l}" stroke-width=".7"/><rect x="${g + 14}" y="${s}" width="10" height="10" fill="${f}" stroke="${l}" stroke-width=".7"/>`;
    if (i >= 5) out += sd(gl, SDN, SDN_LINE);
    if (i >= 6) out += sd(gr, SDP, SDP_LINE);
    // STI：三道淺溝槽填氧化矽，表面磨平
    out += [x + 10, x + 66, x + 122].map(sx => `<rect x="${sx}" y="${s}" width="8" height="22" fill="${OX}" stroke="${OX_LINE}"/>`).join('');
    // ③ 起：閘極絕緣層與閘極
    if (i >= 2) out += [gl, gr].map(g => `<rect x="${g - 10}" y="${s - 2}" width="20" height="2" fill="${OX}" stroke="${OX_LINE}" stroke-width=".5"/><rect x="${g - 10}" y="${s - 16}" width="20" height="14" fill="${GATE}" stroke="${GATE_LINE}"/>`).join('');
    // ⑤ 起：側壁間隔物
    if (i >= 4) out += [gl, gr].map(g => `<rect x="${g - 14}" y="${s - 16}" width="4" height="16" fill="${SPACER}" stroke="${SPACER_LINE}" stroke-width=".6"/><rect x="${g + 10}" y="${s - 16}" width="4" height="16" fill="${SPACER}" stroke="${SPACER_LINE}" stroke-width=".6"/>`).join('');
    // ⑦：矽化物只在源汲極與閘極頂面
    if (i === 6) out += [gl, gr].map(g => `<rect x="${g - 24}" y="${s - 2}" width="10" height="2" fill="${SIL}"/><rect x="${g + 14}" y="${s - 2}" width="10" height="2" fill="${SIL}"/><rect x="${g - 10}" y="${s - 18}" width="20" height="2" fill="${SIL}"/>`).join('');
    // ④⑥：光阻遮住 PMOS 區，箭頭只打進 NMOS 區
    if (i === 3 || i === 5) {
      out += `<rect x="${x + 71}" y="${s - 24}" width="59" height="24" fill="#fde68a" stroke="${GATE_LINE}"/>` + tx(x + 100, s - 9, L(en, '光阻', 'Resist'), 9, '#0f172a');
      out += [24, 36, 48, 60].map(dx => arrow(x + dx, s - 27, x + dx, s - (dx > 30 && dx < 54 ? 18 : 2), '#9a3412', i === 3 ? 1 : 1.8)).join('');
    }
    // ⑥ 佈植後整片晶圓退火活化：記號與「退火」放在剖面下方，橫跨整格
    if (i === 5) out += (en ? [6, 13] : [20, 28]).map(dx => `<path d="M${x + dx} ${top + 124} q-3 -3 0 -6 q3 -3 0 -6" fill="none" stroke="#92400e" stroke-width="1.2"/>`).join('') + tx(x + (en ? 19 : 36), top + 122, L(en, '接著退火活化', 'then anneal to activate'), 9, '#92400e', 'start');
    if (i === 1) out += tx(x + 40, s + 56, L(en, 'P 井', 'P-well'), 9.5, P_LINE) + tx(x + 100, s + 56, L(en, 'N 井', 'N-well'), 9.5, N_LINE);
    if (i === 2) out += tx(gl, s + 56, 'NMOS', 9.5, '#0f172a') + tx(gr, s + 56, 'PMOS', 9.5, '#0f172a');
    return out;
  };
  let svg = xs.map((x, i) => panel(i, x, i < 4 ? 12 : 154)).join('');
  [0, 1, 2].forEach(i => { svg += arrow(xs[i] + w + 1, 78, xs[i + 1] - 1, 78); });
  svg += `<path d="M554 140 V146 H164 V152" fill="none" stroke="#0f766e" stroke-width="1.5"/><path d="M164 153 l-4 -6 h8 z" fill="#0f766e"/>`;
  [4, 5].forEach(i => { svg += arrow(xs[i] + w + 1, 220, xs[i + 1] - 1, 220); });
  const key = (x, fill, stroke, label) => `<rect x="${x}" y="296" width="12" height="12" fill="${fill}" stroke="${stroke}"/>` + tx(x + 16, 306, label, 10.5, '#334155', 'start');
  // N 型、P 型各兩種深淺：淺的是井，深的是源極與汲極
  const both = (x, light, dark, stroke, label) => `<rect x="${x}" y="296" width="9" height="12" fill="${light}" stroke="${stroke}"/><rect x="${x + 9}" y="296" width="9" height="12" fill="${dark}" stroke="${stroke}"/>` + tx(x + 23, 306, label, 10.5, '#334155', 'start');
  return svg + both(16, N, SDN, N_LINE, L(en, 'N 型', 'N-type')) + both(94, P, SDP, P_LINE, L(en, 'P 型', 'P-type')) + key(172, OX, OX_LINE, L(en, '氧化矽', 'Silicon oxide'))
    + key(286, GATE, GATE_LINE, L(en, '閘極', 'Gate')) + key(362, SPACER, '#334155', 'Spacer') + key(448, SIL, SIL, L(en, '金屬矽化物', 'Silicide'))
    + tx(320, 330, L(en, '④⑥ 先以光阻遮住 PMOS 區、只佈植 NMOS 區；PMOS 區再另做一次', '④⑥ Resist covers PMOS while NMOS is implanted; PMOS is done separately'), 10.5, '#334155');
}

// 平面、FinFET、GAA（4.5.0 改畫成立體剖切圖）：同一個比例、同一條基準線，前方那一面都是切過閘極中央的剖面，往右後方看得到通道從閘極背面伸出來。
// 閘極包覆通道的面用青色粗線標出，數得出一面、三面、四面；通道與基板同為矽，所以同色，平面電晶體的通道只是矽最上面薄薄一層（虛線以上）。
// 平面與 FinFET 的主動區由淺溝槽隔離夾住；GAA 三片奈米片懸空，閘極填滿片間，前後兩端由矽塊撐住；基板凸起的矽墩頂面低於隔離層頂面，
// 閘極底下全是隔離層（技術審查修正：舊圖的閘極直接壓在基板上；畫完後審查又指出矽墩頂與隔離層齊平）
function devices(en) {
  const KX = 0.6, KY = -0.36, D = 104, GD = 24, W = 124, base = 242, floor = 192;
  // 長方塊：前面在深度 d0，往右後方延伸到 d1；頂面加亮、側面加深，看得出立體
  const block = (m, x, y, w, h, d0, d1) => {
    const p = (px, py, d) => `${(px + KX * d).toFixed(1)} ${(py + KY * d).toFixed(1)}`, [fill, edge] = MAT[m];
    const face = (pts, over) => `<path d="M${pts.join('L')}Z" fill="${fill}"/><path d="M${pts.join('L')}Z" fill="${over}" stroke="${edge}" stroke-width="1" stroke-linejoin="round"/>`;
    return face([p(x, y, d0), p(x, y, d1), p(x + w, y, d1), p(x + w, y, d0)], 'rgba(255,255,255,.45)') + face([p(x + w, y, d0), p(x + w, y, d1), p(x + w, y + h, d1), p(x + w, y + h, d0)], 'rgba(15,23,42,.14)')
      + face([p(x, y, d0), p(x + w, y, d0), p(x + w, y + h, d0), p(x, y + h, d0)], 'none');
  };
  const wrap = d => line(d, TEAL, 4).replaceAll('round', 'miter').replace('stroke-linecap="miter"', 'stroke-linecap="square"');
  const press = (x1, y1, x2, y2) => go(x1, y1, x2, y2, '#0f172a', 1.3);
  const x0 = i => 14 + i * 212;
  const ground = x => block('si', x, floor + 24, W, base - floor - 24, 0, D) + block('ox', x, floor, W, 24, 0, D);

  // 平面：主動區與隔離層齊平，閘極從上方蓋過去
  const a = x0(0), ac = a + W / 2;
  const strip = `<path d="M${ac - 27} ${floor}L${(ac - 27 + KX * D).toFixed(1)} ${(floor + KY * D).toFixed(1)}H${(ac + 27 + KX * D).toFixed(1)}L${ac + 27} ${floor}Z" fill="#dfe6ec" stroke="${MAT.si[1]}"/>`;
  const planar = ground(a) + strip + box('si', ac - 27, floor, 54, 26, 0, 1) + `<rect x="${ac - 26}" y="${floor + 23}" width="52" height="4" fill="${MAT.si[0]}"/>` + line(`M${ac - 26} ${floor + 9}H${ac + 26}`, SLATE, 1.2, '3 2')
    + block('gate', ac - 40, floor - 36, 80, 36, 0, GD) + press(ac, floor - 26, ac, floor - 5) + wrap(`M${ac - 27} ${floor}H${ac + 27}`);
  // FinFET：鰭由基板穿過隔離層長出，閘極跨在鰭上，兩腳落在隔離層上
  const b = x0(1), bc = b + W / 2, ft = floor - 66;
  const fin = ground(b) + block('si', bc - 9, ft, 18, floor - ft, GD, D) + box('si', bc - 9, floor, 18, 26, 0, 1) + block('gate', bc - 27, ft - 18, 54, floor - ft + 18, 0, GD)
    + `<path d="M${bc - 9} ${floor + 26}V${ft}H${bc + 9}V${floor + 26}Z" fill="${MAT.si[0]}"/>` + line(`M${bc - 9} ${floor}V${floor + 24}M${bc + 9} ${floor}V${floor + 24}`, MAT.si[1], 1)
    + press(bc - 25, floor - 32, bc - 12, floor - 32) + press(bc + 25, floor - 32, bc + 12, floor - 32) + press(bc, ft - 16, bc, ft - 4) + wrap(`M${bc - 9} ${floor}V${ft}H${bc + 9}V${floor}`)
    + line(`M${bc + KX * D} ${ft + KY * D - 6}V${ft + KY * D - 18}`, SLATE, 1.2) + tb(bc + KX * D, ft + KY * D - 23, L(en, '鰭', 'Fin'), 12.5);
  // GAA：三片奈米片懸空，閘極四面包住；片的後端接在矽塊上
  const c = x0(2), cc = c + W / 2, sheets = [floor - 26, floor - 52, floor - 78];
  const gaa = ground(c) + block('si', cc - 26, floor - 84, 52, 84, D - 30, D) + sheets.map(y => block('si', cc - 24, y, 48, 9, GD, D - 30)).join('')
    + box('si', cc - 26, floor + 8, 52, 18, 0, 1) + `<rect x="${cc - 25}" y="${floor + 22}" width="50" height="4.6" fill="${MAT.si[0]}"/>` + block('gate', cc - 40, floor - 94, 80, 94, 0, GD)
    + sheets.map(y => box('si', cc - 24, y, 48, 9, 0, 0) + wrap(`M${cc - 24} ${y}H${cc + 24}V${y + 9}H${cc - 24}Z`)).join('')
    + press(cc, floor - 92, cc, floor - 82) + press(cc - 38, floor - 73.5, cc - 27, floor - 73.5) + press(cc + 38, floor - 73.5, cc + 27, floor - 73.5) + press(cc, floor - 54.5, cc, floor - 65);
  const title = (i, s) => tb(x0(i) + W / 2 + 14, 26, s, 13.5);
  const legend = box('gate', 128, 264, 15, 12) + tx(149, 274, L(en, '閘極', 'Gate'), 12.5, '#0f172a', 'start') + box('si', 212, 264, 15, 12) + tx(233, 274, L(en, '通道', 'Channel'), 12.5, '#0f172a', 'start')
    + line('M320 270H340', TEAL, 4) + tx(348, 274, L(en, '閘極包覆通道的面', 'Sides of the channel the gate wraps'), 12.5, '#0f766e', 'start');
  return title(0, L(en, '平面 · 上方', 'Planar · from above')) + title(1, L(en, 'FinFET · 三面', 'FinFET · three sides')) + title(2, L(en, 'GAA · 四面', 'GAA · four sides')) + planar + fin + gaa + legend;
}

// DRAM 單元（4.5.0 改畫）：電容是全圖最高的東西，高約為寬的二十倍（正文：高度為寬度數十倍），放大圈剖開看內電極、薄薄的高介電層與外電極，電荷存在內電極。
// 字元線埋在矽表面以下的溝槽裡（上有絕緣蓋），兩側摻雜區；一側經接觸接到較低的位元線，另一側經接觸窗接到電容。
// 電荷從摻雜區慢慢漏進基板。右側電路與左側同一種零件用同一種顏色
function dram(en) {
  const top = 238, CAP = MAT.hbm, charge = (x, y, r = 3.6) => dot(['#0369a1', '#ffffff'], x, y, r, 1);
  const cell = box('si', 16, top, 396, 74) + box('ox', 16, top, 34, 46) + box('ox', 286, top, 40, 46)
    + box('dopN', 100, top, 62, 20) + box('dopN', 202, top, 84, 20)
    + box('ox', 160, top, 44, 64) + box('w', 166, top + 26, 32, 32) + box('nit', 166, top, 32, 26)
    + box('w', 122, 208, 18, 30) + box('cu', 26, 192, 158, 16) + box('w', 229, 218, 18, 20);
  // 電容塔：外電極、介電層、內電極；底部只有內電極往下接到接觸窗
  const tower = box('gate', 231.5, 14, 13, 200) + box('hk', 233.6, 14, 8.8, 202, 0, 0.6) + box(CAP, 235.4, 14, 5.2, 205, 0, 0.8);
  // 放大圈
  const lx = 342, ly = 96, R = 66;
  const lens = `<clipPath id="dram-lens"><circle cx="${lx}" cy="${ly}" r="${R}"/></clipPath><g clip-path="url(#dram-lens)">${box(MAT.ox, lx - R, ly - R, 2 * R, 2 * R, 0, 0)}${box('gate', lx - 42, ly - R - 4, 84, 2 * R + 8)}${box('hk', lx - 27, ly - R - 4, 54, 2 * R + 8)}${box(CAP, lx - 19, ly - R - 4, 38, 2 * R + 8)}${[-54, -36, -18, 0, 18, 36, 54].map((dy, i) => charge(lx - 8 + (i % 2) * 6, ly + dy, 4.6) + charge(lx + 9 - (i % 2) * 4, ly + dy + 8, 4.6)).join('')}</g>`
    + dot(['none', SLATE], lx, ly, R, 1.8) + box(['none', SLATE], 227, 78, 22, 26, 2, 1.4) + line(`M249 78L${lx - 50} ${ly - 43}M249 104L${lx - 50} ${ly + 43}`, SLATE, 1, '3 3');
  const leak = [[256, 268], [262, 279], [256, 290]].map(([x, y]) => charge(x, y)).join('') + go(272, 262, 272, 304, WARM, 2);
  const labels = tb(218, 66, L(en, '電容', 'Capacitor'), 14, BLUE, 'end') + tx(218, 85, L(en, '細長圓柱', 'Slender cylinder'), 12.5, '#334155', 'end')
    + tb(26, 183, L(en, '位元線', 'Bit line'), 12.5, '#9a3412', 'start') + tx(144, 292, L(en, '埋入式字元線', 'Buried word line'), 12, '#0f172a', 'end') + line('M147 288L170 282', '#0f172a', 1.2)
    + tx(282, 302, L(en, '慢慢漏水', 'Slowly leaks'), 12, '#9a3412', 'start') + tb(182, 330, L(en, '電晶體 · 開關', 'Transistor · switch'), 12.5);
  // 右側 1T1C 電路：電晶體是開關，電容存放電荷
  const circuit = `<rect x="432" y="14" width="196" height="298" rx="8" fill="#f8fafc" stroke="#cbd5e1"/>` + line('M470 52V286', '#c2410c', 4) + tb(470, 40, L(en, '位元線', 'Bit line'), 12.5, '#9a3412')
    + line('M470 150H500M552 150H588V188', SLATE, 2) + box('dopN', 500, 144, 52, 12, 1) + line('M508 136H544', MAT.w[1], 4) + line('M526 136V104M492 104H616', MAT.w[1], 3) + tb(556, 92, L(en, '字元線', 'Word line'), 12.5, MAT.w[1]) + tx(526, 176, L(en, '開關', 'Switch'), 12.5)
    + box(CAP, 566, 188, 44, 14) + box('hk', 566, 202, 44, 5) + box('gate', 566, 207, 44, 8) + [574, 583, 592, 601].map(x => charge(x, 195)).join('') + line('M588 215V236M574 236H602M579 242H597M584 248H592', SLATE, 2)
    + tx(574, 276, L(en, '存放電荷', 'Stores charge'), 12.5, BLUE);
  return cell + tower + lens + leak + labels + circuit;
}

// 3D NAND 五步剖面：交替堆疊 → 通道孔 → 孔壁儲存層與通道 → 邊緣階梯 → 氮化層換成金屬字元線後才接接觸窗。
// 4.5.0：前四格略縮、第五格加寬，每個階面夠寬，看得出每根接觸窗落在自己那一層金屬上；儲存層與通道各有色塊說明
function nand(en) {
  const layers = 16, lh = 8.5, top = 60, bottom = top + layers * lh, HOLE = 22;
  const STORE = ['#fde68a', '#b45309'], CHANNEL = ['#57bdb3', '#0f766e'];
  const panel = (x, W, step, title, opts) => {
    let out = (en ? tx : tb)(x + W / 2, 26, title, 11.5); // 英文標題較長，用一般字重才不會與隔壁相連
    for (let k = 0; k < layers; k++) {
      const y = top + k * lh, pair = Math.floor((layers - 1 - k) / 2); // 由下往上第幾對
      const right = opts.stair ? x + W - pair * step : x + W;
      out += box(k % 2 === 1 ? (opts.metal ? MAT.cu : MAT.nit) : MAT.ox, x, y, right - x, lh, 0, 0.7); // 最上層是氧化層
    }
    out += `<path d="M${x + 4} ${top - 9} l6 -4 l6 4 l6 -4 M${x + 4} ${top - 4} l6 -4 l6 4 l6 -4" fill="none" stroke="#475569"/>`;
    if (opts.hole) {
      const hx = x + (opts.metal ? 36 : 22), h = bottom - top;
      out += box(['#ffffff', '#475569'], hx, top, HOLE, h, 0, 1);
      if (opts.fill) out += [hx, hx + HOLE - 5].map(v => box(STORE, v, top, 5, h, 0, 0.7)).join('') + [hx + 5, hx + HOLE - 9].map(v => box(CHANNEL, v, top, 4, h, 0, 0.7)).join('');
    }
    // 每一階接到該階的字元線（穿過上面同一對的氧化層）
    if (opts.contacts) for (let p = 0; p < 8; p++) { const c = x + W - p * step - step / 2; out += box(MAT.w, c - 2.5, top - 16, 5, 16 + (15 - 2 * p) * lh, 0, 0.8) + box(MAT.w, c - 5, top - 20, 10, 5, 0, 0.8); }
    return out;
  };
  const swatch = (x, y, fill, label) => `<rect x="${x}" y="${y - 9}" width="11" height="10" fill="${fill}" stroke="#475569" stroke-width="0.7"/>${tx(x + 15, y, label, 11.5, '#334155', 'start')}`;
  const x = i => 8 + i * 106, W = 94, y1 = bottom + 18, y2 = bottom + 35;
  return panel(x(0), W, 0, L(en, '① 堆疊', '① Stack'), {}) + panel(x(1), W, 0, L(en, '② 通道孔', '② Channel hole'), { hole: true })
    + panel(x(2), W, 0, L(en, '③ 儲存層與通道', '③ Storage & channel'), { hole: true, fill: true })
    + panel(x(3), W, 6, L(en, '④ 階梯', '④ Staircase'), { hole: true, fill: true, stair: true })
    + panel(436, 196, 15.5, L(en, '⑤ 字元線置換', '⑤ Word line replacement'), { hole: true, fill: true, stair: true, metal: true, contacts: true })
    + [0, 1, 2, 3].map(i => arrow(x(i) + W + 1, top + 68, x(i + 1) - (i === 3 ? -3 : 1), top + 68, TEAL, 2)).join('')
    + swatch(x(0), y1, MAT.ox[0], L(en, '氧化層', 'Oxide')) + swatch(x(0), y2, MAT.nit[0], L(en, '氮化層', 'Nitride')) + tx(x(0), y2 + 18, L(en, '數百層', 'Hundreds of layers'), 11.5, '#334155', 'start')
    + swatch(x(2), y1, STORE[0], L(en, '儲存層', 'Storage layer')) + swatch(x(2), y2, CHANNEL[0], L(en, '通道', 'Channel'))
    + swatch(444, y1, MAT.cu[0], L(en, '金屬字元線', 'Metal word lines')) + swatch(444, y2, MAT.w[0], L(en, '每一階接上接觸窗', 'Contacts on each step'));
}

// 閘極間距與金屬間距（2.31.0 改畫）：從上方看，直立的閘極（淺藍）上方交疊水平的金屬導線（銅色）。閘極中心到中心是閘極間距（CPP），
// 金屬中心到中心是最小金屬間距（MMP），約為閘極間距的五到七成；右邊放大一對金屬線：線寬加間隔是 Pitch，Pitch 的一半是半間距。
// 舊圖的「金屬間距」改用正文的「最小金屬間距（MMP）」；不放數字，也不畫 CD、密度與 SRAM（技術審查修正）
function pitch(en) {
  const GATE = '#94a3b8', GATE_S = '#1e293b', CU = '#f4b183', CU_S = '#c2410c', INK = '#0f172a', INK_2 = '#334155', MUTED = '#64748b', TEAL = '#0f766e';
  const gx = [52, 107, 162, 217, 272], gw = 18, my = [74, 104, 134, 164], mh = 13;
  const dim = (x1, y1, x2, y2, c = INK_2) => arrow((x1 + x2) / 2, (y1 + y2) / 2, x1, y1, c, 1.1) + arrow((x1 + x2) / 2, (y1 + y2) / 2, x2, y2, c, 1.1);
  const bold = (x, y, s, size = 12, fill = INK, anchor = 'middle') => `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${fill}" font-size="${Math.max(size, MIN_TEXT)}" font-weight="700">${esc(s)}</text>`;
  let s = gx.map(x => `<rect x="${x - gw / 2}" y="46" width="${gw}" height="160" fill="${GATE}" stroke="${GATE_S}"/>`).join('')
    + my.map(y => `<rect x="34" y="${y - mh / 2}" width="256" height="${mh}" rx="1.5" fill="${CU}" stroke="${CU_S}"/>`).join('');
  // 閘極間距：兩根閘極的中心線
  s += `<path d="M52 30 V46 M107 30 V46" stroke="${MUTED}" stroke-dasharray="2 2"/>` + dim(52, 36, 107, 36, TEAL) + bold(30, 22, L(en, '閘極間距（CPP）', 'Contacted poly pitch (CPP)'), 12, TEAL, 'start');
  // 最小金屬間距：兩條金屬線的中心線
  s += `<path d="M290 134 H310 M290 164 H310" stroke="${MUTED}" stroke-dasharray="2 2"/>` + dim(304, 134, 304, 164, CU_S)
    + bold(316, 146, L(en, '最小金屬間距', 'Minimum metal pitch'), 12, CU_S, 'start') + bold(316, 162, L(en, '（MMP）', '(MMP)'), 12, CU_S, 'start');
  // 放大一對金屬線
  s += `<rect x="252" y="58" width="44" height="62" fill="none" stroke="${MUTED}" stroke-dasharray="3 2"/><path d="M296 58 L452 40 M296 120 L452 120" stroke="${MUTED}" stroke-dasharray="3 2"/>`
    + `<rect x="452" y="30" width="172" height="176" rx="6" fill="#ffffff" stroke="#cbd5e1"/>`
    + bold(538, 52, L(en, 'Pitch ＝ 線寬 ＋ 間隔', 'Pitch = line + space'), 12);
  s += `<rect x="494" y="68" width="66" height="26" rx="2" fill="${CU}" stroke="${CU_S}"/><rect x="494" y="128" width="66" height="26" rx="2" fill="${CU}" stroke="${CU_S}"/>`
    + `<path d="M560 68 H576 M560 94 H576 M560 128 H576 M484 68 H494 M484 128 H494" stroke="${MUTED}" stroke-dasharray="2 2"/>`
    + dim(570, 68, 570, 94) + tx(580, 85, L(en, '線寬', 'Line'), 11.5, INK, 'start') + dim(570, 94, 570, 128) + tx(580, 115, L(en, '間隔', 'Space'), 11.5, INK, 'start')
    + dim(484, 68, 484, 128, TEAL) + `<text x="474" y="98" text-anchor="middle" fill="${TEAL}" font-size="12" font-weight="700" transform="rotate(-90 474 98)">Pitch</text>`;
  s += en ? tx(538, 182, 'Half of the pitch is', 10.5, INK_2) + tx(538, 196, 'called the half pitch', 10.5, INK_2) : tx(538, 188, 'Pitch 的一半稱為半間距', 11, INK_2);
  return s;
}

// 缺陷檢測（4.5.0 改畫成兩列）：上列掃描整片 → 比對相鄰晶粒 → 標出差異的位置（還不知道種類，用同一種叉號）；
// 下列複檢：電子顯微鏡的鏡筒垂直對準其中一個叉號拍近照，三張近照看得出是微粒、刮傷還是橋接，最後的分佈圖用同樣三種小記號標出位置和種類
function inspect(en) {
  const pts = [[-20, -14], [18, 12], [-6, 26], [23, -24]], kind = [0, 1, 2, 0];
  const dies = (cx, cy, r) => wafer(cx, cy, r, 7, () => 'low');
  // 三種缺陷的小記號：微粒是圓點，刮傷是斜線，橋接是兩條線中間連起來
  const glyph = [(x, y) => dot('dark', x, y, 4.4, 1), (x, y) => line(`M${x - 6} ${y + 5}L${x + 6} ${y - 5}`, WARM, 2.6), (x, y) => line(`M${x - 4} ${y - 6}v12M${x + 4} ${y - 6}v12M${x - 4} ${y}h8`, VIOLET, 2.2)];
  const cross = (x, y) => line(`M${x - 4} ${y - 4}l8 8m0 -8l-8 8`, WARM, 2.2);
  const pattern = (x, y, s) => box(['#ffffff', SLATE], x, y, s, s, 0, 1.4) + [0.12, 0.34, 0.56, 0.78].map(k => box(MAT.cu, x + s * k, y + s * 0.1, s * 0.1, s * 0.8, 0, 0.9)).join('');
  const D = 58, dy = 66;
  const row1 = tb(92, 24, L(en, '① 掃描', '① Scan'), 13.5) + dies(92, 100, 56) + line('M66 72H118V86H66V100H118V114H66V128H94', '#7dd3fc', 8) + line('M66 72H118V86H66V100H118V114H66V128H94', BLUE, 1.6) + dot([BLUE, '#ffffff'], 96, 128, 5, 1.4)
    + tx(92, 178, L(en, '光學或電子束', 'Light or electron beam'), 12, '#334155') + arrow(156, 100, 186, 100, TEAL, 2)
    + tb(302, 24, L(en, '② 比對相鄰晶粒', '② Compare neighbors'), 13.5) + [198, 273, 348].map(x => pattern(x, dy + 5, D)).join('') + dot('dark', 306, dy + 38, 5.5) + dot(['none', WARM], 306, dy + 38, 13, 2)
    + tx(302, 178, L(en, '每顆晶粒應該長得一模一樣', 'Every die should look the same'), 12, '#334155') + arrow(418, 100, 448, 100, TEAL, 2)
    + tb(518, 24, L(en, '③ 標出差異', '③ Mark differences'), 13.5) + dies(518, 100, 56) + pts.map(([x, y]) => cross(518 + x, 100 + y)).join('') + tx(518, 178, L(en, '差異的位置', 'Where they differ'), 12, '#334155');
  // 上列走完，回到下列的電子顯微鏡
  const turn = `<path d="M580 100H614V194H80V214" fill="none" stroke="${TEAL}" stroke-width="2"/><path d="M80 221l-5 -8h10z" fill="${TEAL}"/>`;
  const sem = box('steel', 62, 224, 36, 34, 3) + shape('steel', 'M66 258H94L86 278H74Z') + line('M62 236H98M62 246H98', SLATE, 1.2) + disc(80, 316, 62, 'si', 5) + `<g transform="translate(80 316) scale(1 .32)">${wafer(0, 0, 62, 7, () => 'low')}</g>`
    + [[-34, -6], [36, 5], [-16, 11]].map(([x, y]) => line(`M${80 + x - 5} ${316 + y - 2.5}l10 5m0 -5l-10 5`, WARM, 2)).join('') + line('M75 313.5l10 5m0 -5l-10 5', WARM, 2.4) + shape(['#ede9fe', VIOLET], 'M76 279H84L81 314H79Z', 1.2);
  const S = 78, sx = i => 184 + i * 92, sy = 230;
  const shot = i => {
    const x = sx(i), art = [
      dot('dark', x + 44, sy + 42, 15) + dot(['#94a3b8', '#94a3b8'], x + 39, sy + 37, 3.4, 0),
      shape(['#ffffff', WARM], `M${x + 4} ${sy + 64}L${x + 68} ${sy + 10}L${x + 74} ${sy + 17}L${x + 9} ${sy + 71}Z`, 1.6),
      box(MAT.cu, x + S * 0.34 + 6, sy + 32, S * 0.22 - 4, 12, 0, 0) + line(`M${x + S * 0.44} ${sy + 32}H${x + S * 0.56}M${x + S * 0.44} ${sy + 44}H${x + S * 0.56}`, MAT.cu[1], 1) + dot(['none', VIOLET], x + S * 0.5, sy + 38, 15, 2)
    ][i];
    const name = [L(en, '微粒', 'Particle'), L(en, '刮傷', 'Scratch'), L(en, '橋接', 'Bridge')][i];
    return pattern(x, sy, S) + art + glyph[i](x + (en ? 10 : 20), sy + S + 17) + tb(x + (en ? 48 : 46), sy + S + 21, name, 12.5);
  };
  const row2 = tb(sx(1) + S / 2, 218, L(en, '④ 複檢', '④ Review'), 13.5) + sem + tx(80, 354, L(en, '電子顯微鏡', 'Electron microscope'), 12, '#334155') + arrow(148, sy + 39, 176, sy + 39, TEAL, 2) + [0, 1, 2].map(shot).join('')
    + arrow(sx(2) + S + 8, sy + 39, sx(2) + S + 36, sy + 39, TEAL, 2) + dies(556, 274, 58) + pts.map(([x, y], i) => glyph[kind[i]](556 + x * 1.05, 274 + y)).join('') + tx(556, 354, L(en, '缺陷分佈圖', 'Defect map'), 12, '#334155');
  return row1 + turn + row2;
}

// 同一組缺陷點分別落在大晶粒與小晶粒的格子上；只計完整落在晶圓內的晶粒，含點的晶粒上色
// 點都離大、小晶粒的格線至少 8 單位，不會看起來同時碰到好幾顆
const YIELD_DEFECTS = [[-60, -20], [-20, -58], [20, -22], [60, -18], [-62, 20], [-18, 22], [60, 22], [-22, 60], [22, 58], [18, -62]];
export function dieHits(dieSize, radius = 90) {
  const cols = Math.floor((radius * 2) / dieSize);
  const start = -cols * dieSize / 2;
  const dies = [];
  for (let r = 0; r < cols; r++) for (let c = 0; c < cols; c++) {
    const x = start + c * dieSize, y = start + r * dieSize;
    const inside = [[x, y], [x + dieSize, y], [x, y + dieSize], [x + dieSize, y + dieSize]].every(([px, py]) => Math.hypot(px, py) <= radius);
    if (!inside) continue;
    const hit = YIELD_DEFECTS.some(([px, py]) => px >= x && px < x + dieSize && py >= y && py < y + dieSize);
    dies.push({ x, y, hit });
  }
  return dies;
}
function yieldMap(en) {
  const side = (cx, dieSize, label) => {
    const dies = dieHits(dieSize);
    const cells = dies.map(d => `<rect x="${cx + d.x}" y="${120 + d.y}" width="${dieSize - 2}" height="${dieSize - 2}" fill="${d.hit ? '#fdba74' : '#99f6e4'}" stroke="#0f766e" stroke-width="0.8"/>`).join('');
    const dots = YIELD_DEFECTS.map(([x, y]) => `<circle cx="${cx + x}" cy="${120 + y}" r="3" fill="#0f172a"/>`).join('');
    return `<circle cx="${cx}" cy="120" r="90" fill="#f8fafc" stroke="#334155"/>${cells}${dots}${tx(cx, 228, label, 13)}`;
  };
  return `<g data-hits-large="${dieHits(40).filter(d => d.hit).length}/${dieHits(40).length}" data-hits-small="${dieHits(20).filter(d => d.hit).length}/${dieHits(20).length}">`
    + side(170, 40, L(en, '大晶粒', 'Large dies')) + side(470, 20, L(en, '小晶粒', 'Small dies'))
    + tx(320, 22, L(en, '同一批缺陷位置 · 不是實際良率', 'Same defect sites · not a measured yield'), 12, '#334155')
    + `<circle cx="282" cy="118" r="5" fill="#fdba74" stroke="#0f766e"/>${tx(292, 122, L(en, '被打中', 'Hit'), 11, '#334155', 'start')}<circle cx="282" cy="138" r="3" fill="#0f172a"/>${tx(292, 142, L(en, '缺陷', 'Defect'), 11, '#334155', 'start')}</g>`;
}

function spc(en) {
  // 三張同尺寸小管制圖：規格界限在最外側，所有點都在規格內；分別示範超出管制界限、同一側、一路往上
  const chart = (x, title, pts, extra) => {
    const px = i => x + 14 + i * 22;
    const line = pts.map((y, i) => `${i ? 'L' : 'M'}${px(i)} ${y}`).join(' ');
    return `<rect x="${x}" y="40" width="196" height="132" fill="#ffffff" stroke="#e2e8f0"/><path d="M${x} 48 H${x + 196} M${x} 164 H${x + 196}" stroke="#94a3b8" stroke-width="1.5"/><path d="M${x} 70 H${x + 196} M${x} 142 H${x + 196}" stroke="#b45309" stroke-dasharray="4 3"/><path d="M${x} 106 H${x + 196}" stroke="#0f766e"/><path d="${line}" fill="none" stroke="#075985" stroke-width="1.5"/>${pts.map((y, i) => `<circle cx="${px(i)}" cy="${y}" r="2.6" fill="#075985"/>`).join('')}${extra(px)}${tx(x + 98, 192, title, 10.5, '#0f172a')}`;
  };
  return `<path d="M24 22 h18" stroke="#0f766e"/>${tx(46, 26, L(en, '中心線', 'Center line'), 11, '#0f766e', 'start')}<path d="M150 22 h18" stroke="#b45309" stroke-dasharray="4 3"/>${tx(172, 26, L(en, '管制界限', 'Control limits'), 11, '#b45309', 'start')}<path d="M290 22 h18" stroke="#94a3b8" stroke-width="1.5"/>${tx(312, 26, L(en, '規格', 'Spec'), 11, '#475569', 'start')}`
    + chart(16, L(en, '有一點超出管制界限', 'One point beyond the control limits'), [104, 112, 98, 108, 60, 102, 110, 100, 106], px => `<circle cx="${px(4)}" cy="60" r="7" fill="none" stroke="#dc2626" stroke-width="1.5"/>`)
    + chart(222, L(en, '連續好幾點落在同一側', 'Several in a row on one side'), [110, 102, 92, 96, 88, 94, 90, 86, 92], px => `<path d="M${px(1) - 4} 80 V76 H${px(8) + 4} V80" fill="none" stroke="#dc2626" stroke-width="1.2"/>`)
    + chart(428, L(en, '連續好幾點一路往上', 'Several in a row rising'), [134, 128, 122, 116, 110, 102, 96, 88, 80], px => arrow(px(1), 150, px(8), 92, '#dc2626', 1.2))
    + tx(320, 222, L(en, '即使每一點都還在規格內，只要「形狀」不對，就值得注意', 'Even when every point is within spec, the wrong shape is worth noticing'), 11.5, '#334155');
}

// 晶圓針測（4.5.0 改畫）：測試機在上，經探針卡往下接觸晶圓，探針剛好只落在一顆晶粒上；晶圓放在針測機的載台上。
// 測完一顆，載台先下降、往旁邊移一顆、再上升（右側三段箭頭），下一顆就到了探針底下。右下的晶圓圖依同樣順序逐顆填上 Bin 的顏色，粗框是正在測的那一顆
function cp(en) {
  const cx = 214, wy = 176, dw = 26, FAIL = MAT.hot, OTHER = ['#c4b5fd', VIOLET];
  // 晶圓側面：左邊已經測過，中間正在測，右邊還沒測
  const side = [MAT.die, MAT.die, MAT.die, OTHER, ['#ffffff', '#0f172a'], MAT.low, MAT.low, MAT.low, MAT.low].map((m, i) => box(m, cx + (i - 4.5) * dw + 1, wy - 7, dw - 2, 8, 0, i === 4 ? 1.8 : 0.9)).join('');
  let out = `<rect x="94" y="12" width="240" height="44" rx="5" fill="#f1f5f9" stroke="${SLATE}" stroke-width="1.4"/>` + [0, 1, 2].map(i => line(`M108 ${24 + i * 9}h34`, SLATE, 2)).join('') + dot(['#15803d', '#15803d'], 318, 24, 3.4, 0) + tb(cx + 6, 40, L(en, '測試機', 'Tester'), 14)
    + box('dark', cx - 7, 56, 14, 38, 0) + arrow(cx - 20, 60, cx - 20, 90, BLUE, 2) + tx(cx - 30, 79, L(en, '測試訊號', 'Test signals'), 12, BLUE, 'end') + arrow(cx + 20, 90, cx + 20, 60, TEAL, 2) + tx(cx + 30, 79, L(en, '晶粒的反應', 'Die response'), 12, TEAL, 'start')
    + box('steel', cx - 44, 94, 88, 8) + box('board', cx - 110, 102, 220, 11, 2) + tb(cx - 118, 112, L(en, '探針卡', 'Probe card'), 12.5, '#0f172a', 'end')
    + [-3, -2, -1, 0, 1, 2, 3].map(k => line(`M${cx + k * 11} 113L${cx + k * 7} 146L${(cx + k * 3.1).toFixed(1)} ${wy - 8}`, '#334155', 1.5)).join('')
    + box('si', cx - 4.5 * dw - 6, wy, 9 * dw + 12, 8) + side + tx(cx + 4.5 * dw + 14, wy + 4, L(en, '晶圓', 'Wafer'), 12.5, '#0f172a', 'start')
    // 載台、升降軸與底座
    + box('steel', cx - 104, wy + 8, 208, 16) + box('gate', cx - 16, wy + 24, 32, 26) + `<rect x="${cx - 150}" y="${wy + 50}" width="300" height="56" rx="5" fill="#f1f5f9" stroke="${SLATE}" stroke-width="1.4"/>` + tb(cx, wy + 84, L(en, '針測機', 'Prober'), 14)
    // 載台的三段動作：下降、移一顆、上升
    + go(cx + 142, wy + 14, cx + 142, wy + 40, WARM, 2.2) + go(cx + 142, wy + 40, cx + 116, wy + 40, WARM, 2.2) + go(cx + 116, wy + 40, cx + 116, wy + 14, WARM, 2.2)
    + tx(cx, 308, L(en, '移動晶圓，讓探針落在焊墊上', 'Moves the wafer so the probes land on the pads'), 12, '#334155');
  // 放大圈：探針尖壓在晶粒的焊墊上
  const px = 528, py = 78, R = 62;
  out += line(`M${cx + 14} ${wy - 14}L${px - R - 2} ${py + 14}`, SLATE, 1, '3 3') + `<clipPath id="cp-lens"><circle cx="${px}" cy="${py}" r="${R}"/></clipPath><g clip-path="url(#cp-lens)">${box(['#ffffff', '#ffffff'], px - R, py - R, 2 * R, 2 * R)}${box('si', px - R, py + 34, 2 * R, 40)}${box('die', px - R, py + 22, 2 * R, 14)}${[-38, 0, 38].map(d => box('al', px + d - 12, py + 16, 24, 7) + shape(['#94a3b8', '#334155'], `M${px + d - 26} ${py - R}h9L${px + d + 2} ${py + 15}h-4z`)).join('')}</g>` + dot(['none', SLATE], px, py, R, 1.8)
    + tb(px, 160, L(en, '焊墊', 'Pads'), 12.5, '#334155');
  // 晶圓圖：逐列來回測，測過的依結果上色
  const n = 9, now = [5, 4], done = (i, j) => j < now[1] || (j === now[1] && i < now[0]);
  const bins = (i, j) => (i === now[0] && j === now[1] ? ['#ffffff', '#0f172a'] : !done(i, j) ? 'low' : (i * 7 + j * 5) % 11 === 3 ? FAIL : (i * 3 + j * 8) % 13 === 5 ? OTHER : 'die');
  const s = (2 * R) / n;
  out += wafer(px, 240, R, n, bins) + box(['none', '#0f172a'], px - R + now[0] * s, 240 - R + now[1] * s, s, s, 0, 2.2) + tb(px, 322, L(en, '晶圓圖', 'Wafer map'), 12.5, '#334155');
  return out;
}

// 打線封裝（4.5.0 改畫）：晶粒正面朝上，用黏晶材料貼在導線架或基板上；每個焊墊上有一顆球形接點，金屬線拉起一個弧，
// 另一端壓扁接在基板的接點上。封膠把晶粒和導線包起來，只在基板上面，不會跑到底下
function wirebond(en) {
  const top = 176, dieTop = 104;
  // side：左 1、右 -1；d 是焊墊到晶粒中線的距離。兩條線一高一低，全程不相碰
  const X = (side, d) => 320 - side * d;
  const bond = (side, pad, loop, lead) => {
    const p = X(side, pad), l = X(side, lead), d = `M${p} ${dieTop - 10}C${loop.map(([k, y]) => `${X(side, k)} ${y}`).join(' ')}`;
    return line(d, MAT.cu[1], 3.6) + line(d, MAT.cu[0], 1.8) + oval('cu', p, dieTop - 8, 7, 4.6) + shape('cu', `M${l + side * 5} ${top - 8}L${l - side * 14} ${top - 4}H${l + side * 8}Z`);
  };
  const high = [[70, 30], [106, 26], [144, 58], [180, 88], [206, 146], [240, top - 5]], low = [[100, 60], [120, 52], [140, 74], [162, 98], [166, 152], [200, top - 5]];
  return box('board', 40, top, 560, 28) + tb(320, top + 19, L(en, '導線架或基板', 'Lead frame or substrate'), 13)
    + [66, 106, 498, 538].map(x => box('cu', x - 2, top - 4, 34, 6)).join('') + box('res', 196, top - 8, 248, 8) + box('die', 204, dieTop, 232, top - 8 - dieTop) + box(['#5eead4', '#0f766e'], 204, dieTop, 232, 7) + tb(320, 142, L(en, '晶粒', 'Die'), 14)
    + [220, 250, 390, 420].map(x => box('al', x - 9, dieTop - 4, 18, 5)).join('')
    + `<path d="M56 ${top}L70 34H570L584 ${top}Z" fill="#46566c" fill-opacity=".2" stroke="#33415a" stroke-width="2" stroke-linejoin="round"/>`
    // 內側焊墊接外側接點、線弧較高，兩條線不會碰在一起
    + [1, -1].map(k => bond(k, 70, high, 238) + bond(k, 100, low, 198)).join('')
    + tb(320, 66, L(en, '封膠', 'Mold'), 14) + line('M452 45L486 20', '#9a3412', 1.4) + tb(490, 20, L(en, '金屬線', 'Wires'), 13, '#9a3412', 'start');
}

// 覆晶（4.5.0 改畫）：左邊晶粒原本正面朝上，電路層（深青色）與凸塊在上面；翻過來之後電路層朝下，凸塊直接焊在基板上。
// 底部填充填滿晶粒與基板之間的空隙，兩側往上爬成斜坡；凸塊與錫球都是銲錫，同一種灰色，錫球大得多、在封裝底部
function flipchip(en) {
  const dieArt = (x, y, w, h, n, r) => box('die', x, y, w, h) + box([TEAL, '#115e59'], x, y - 6, w, 7) + Array.from({ length: n }, (_, i) => x + (w * (i + 0.5)) / n).map(c => dot('al', c, y - 6 - r * 0.8, r, 1.4) + box(MAT.cu, c - r * 0.8, y - 8.5, r * 1.6, 3.5, 0, 0.8)).join('');
  const sub = 178, dieY = 100, x = 236, w = 260;
  const bumps = Array.from({ length: 7 }, (_, i) => x + (w * (i + 0.5)) / 7);
  return dieArt(10, 146, 122, 30, 5, 8)
    // 翻轉：弧形箭頭與轉到一半的晶粒
    + line('M76 112C84 40 184 22 300 62', TEAL, 2.4) + `<path d="M309 66l-10.5 .5 4 -9z" fill="${TEAL}"/>` + `<g opacity=".55">${`<g transform="translate(166 60) rotate(108)">${dieArt(-30, -5, 60, 14, 4, 4)}</g>`}</g>`
    + box('board', 196, sub, 340, 28) + tb(366, sub + 19, L(en, '基板', 'Substrate'), 13) + Array.from({ length: 10 }, (_, i) => dot('al', 216 + i * 33.3, sub + 38, 11, 1.4)).join('')
    // 底部填充：先畫，晶粒與凸塊蓋在上面
    + shape('res', `M${x - 26} ${sub}C${x - 12} ${sub - 8} ${x - 4} ${sub - 34} ${x - 2} ${dieY + 24}H${x + w + 2}C${x + w + 4} ${sub - 34} ${x + w + 12} ${sub - 8} ${x + w + 26} ${sub}Z`)
    + box('die', x, dieY, w, 46) + box([TEAL, '#115e59'], x, dieY + 42, w, 8) + bumps.map(c => box(MAT.cu, c - 10, dieY + 50, 20, 4, 0, 0.8) + box(MAT.cu, c - 10, sub - 4, 20, 4, 0, 0.8) + oval('al', c, (dieY + 54 + sub - 4) / 2, 13, 11)).join('')
    + tb(x + w / 2, dieY + 27, L(en, '翻轉的晶粒', 'Flipped die'), 14)
    + line(`M${bumps[0] - 13} 164H${x - 38}`, '#334155', 1.3) + tb(x - 42, 168, L(en, '凸塊', 'Bumps'), 13, '#334155', 'end')
    + line(`M${x + w + 13} 166L${x + w + 52} 150`, '#9a3412', 1.3) + tb(x + w + 56, 152, L(en, '底部填充', 'Underfill'), 13, '#9a3412', 'start')
    + line(`M528 ${sub + 38}H548`, '#334155', 1.3) + tb(552, sub + 42, L(en, '錫球', 'Solder balls'), 13, '#334155', 'start');
}

// 2.5D 封裝（2.37.4 重畫，4.5.0 補上中介層的細密導線）：HBM 是 DRAM 晶粒堆疊坐在底部邏輯晶粒上，處理器與 HBM 以微凸塊接到矽中介層；
// 中介層最上面一層有好幾條細線，從處理器底下連到 HBM 底下（藍色方塊是正在傳的資料），下方的矽由 TSV 穿過，每根 TSV 對準一顆 C4 凸塊接到基板
function cowos(en) {
  const row = (xs, y, r) => xs.map(x => dot('al', x, y, r, 1)).join('');
  const span = (n, a, b) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1));
  const PX = 66, PW = 224, HX = 336, HW = 112, tsv = span(12, 66, 478);
  const pBumps = span(18, PX + 9, PX + PW - 9), hBumps = span(9, HX + 8, HX + HW - 8);
  // 細線：由外往內一條比一條短，兩端各接到一顆微凸塊
  const nets = [0, 1, 2, 3, 4].map(k => [pBumps[13 + k], hBumps[4 - k], 130 + (4 - k) * 3.4]);
  const top = 126;
  return box('board', 20, 194, 504, 26) + tb(272, 212, L(en, '基板', 'Substrate'), 13) + row(span(14, 42, 502), 229, 8.5)
    + box('si', 44, top + 22, 456, 26) + box('ox', 44, top, 456, 22) + tsv.map(x => box(MAT.cu, x - 3, top + 22, 6, 26, 0, 0.9)).join('') + row(tsv, 184, 9)
    + nets.map(([a, b, y]) => line(`M${a} ${top}V${y}H${b}V${top}`, MAT.cu[1], 1.7)).join('') + nets.map(([a, b, y], k) => box([BLUE, '#ffffff'], a + (b - a) * [0.35, 0.72, 0.3, 0.66, 0.42][k], y - 2.6, 10, 5.2, 1, 0.8)).join('')
    + row(pBumps, 120, 4.6) + row(hBumps, 120, 4.6)
    + box('die', PX, 34, PW, 81) + tb(PX + PW / 2, 80, L(en, '處理器', 'Processor'), 15)
    + box('steel', HX, 97, HW, 18) + [0, 1, 2, 3].map(k => box('hbm', HX + 4, 34 + k * 15.6, HW - 8, 13)).join('') + span(5, HX + 22, HX + HW - 22).map(x => line(`M${x} 34V115`, MAT.cu[1], 2)).join('') + [1, 2, 3, 4].map(k => row(span(5, HX + 22, HX + HW - 22), 32.7 + k * 15.6, 2.4)).join('')
    + tb(HX + HW + 12, 54, 'HBM', 15, BLUE, 'start') + tx(HX + HW + 12, 73, L(en, 'DRAM 堆疊＋base die', 'DRAM stack + base die'), 12, '#334155', 'start')
    + line('M503 127H508V173H503', SLATE, 1.4) + line(`M${HX + HW - 3} 120H532M509 137H532M482 156H532M488 184H532`, SLATE, 1, '2 2') + [[124, L(en, '微凸塊', 'Micro-bumps')], [142, L(en, '中介層', 'Interposer')], [160, 'TSV'], [188, 'C4']].map(([y, s], i) => (i === 1 ? tb : tx)(537, y, s, 12.5, '#0f172a', 'start')).join('')
    + tx(272, 252, L(en, '基板底面：錫球', 'Substrate underside: solder balls'), 12, '#334155');
}

// 浴缸曲線與預燒（4.5.0 改畫）：失效率一開始掉得最快，接著很長一段低而平，最後越升越快（修正：原圖起點與終點都是平的）。
// 早期失效那一段對應下方的預燒爐：體質不好的晶片在工廠裡就壞掉、被篩掉，通過的才出貨，客戶拿到時已在穩定期
function bathtub(en) {
  const x0 = 56, x1 = 612, y0 = 214, z1 = 194, z2 = 436;
  const f = x => 18 + 158 * Math.exp(-(x - x0 - 6) / 34) + (x > z2 - 40 ? 150 * ((x - z2 + 40) / (x1 - 10 - z2 + 40)) ** 2.5 : 0);
  const curve = (a, b) => Array.from({ length: 61 }, (_, i) => { const x = a + ((b - a) * i) / 60; return `${i ? 'L' : 'M'}${x.toFixed(1)} ${(y0 - f(x)).toFixed(1)}`; }).join('');
  const zone = (a, b, fill) => `<rect x="${a}" y="30" width="${b - a}" height="${y0 - 30}" fill="${fill}"/>`;
  const chip = (x, y, m = 'mold') => line(`M${x + 3} ${y}v-3M${x + 9} ${y}v-3M${x + 15} ${y}v-3M${x + 3} ${y + 12}v3M${x + 9} ${y + 12}v3M${x + 15} ${y + 12}v3`, SLATE, 1.4) + box(m, x, y, 18, 12, 1);
  const chart = zone(x0, z1, '#fff1e6') + zone(z1, z2, '#ecfdf7') + zone(z2, x1, '#fff1e6') + line(`M${z1} 30V${y0}M${z2} 30V${y0}`, SLATE, 1.2, '4 3')
    + line(`M${x0} ${y0}V26M${x0} ${y0}H${x1 + 6}`, SLATE, 1.8) + `<path d="M${x0} 18l-4.5 9h9z M${x1 + 16} ${y0}l-9 -4.500v9z" fill="${SLATE}"/>`
    + line(curve(x0 + 6, z1), WARM, 3.2) + line(curve(z1, z2), TEAL, 3.2) + line(curve(z2, x1 - 10), WARM, 3.2)
    + tb(x0 + 12, 22, L(en, '失效率', 'Failure rate'), 12.5, '#334155', 'start') + tb(x1 + 14, y0 + 20, L(en, '時間', 'Time'), 12.5, '#334155', 'end')
    + tb(140, 58, L(en, '早期失效', 'Early'), 14, '#9a3412') + tb((z1 + z2) / 2, 58, L(en, '穩定', 'Stable'), 14, '#0f766e') + tb((z2 + x1) / 2 - 20, 58, L(en, '老化', 'Wear-out'), 14, '#9a3412');
  // 預燒爐：板子上的晶片在高溫與較高電壓下運作，壞掉的掉進收集盒，其餘出貨
  const oven = line(`M${x0} ${y0 + 6}V${y0 + 16}H${z1}V${y0 + 6}`, WARM, 1.8) + box('steel', x0, 236, z1 - x0, 82, 4) + box(['#fff7ed', SLATE], x0 + 10, 246, z1 - x0 - 34, 62, 2) + heat(x0 + 22, 267, 72, 12) + box('board', x0 + 16, 291, 92, 6) + chip(x0 + 20, 276) + chip(x0 + 42, 276, MAT.hot) + chip(x0 + 64, 276) + chip(x0 + 86, 276) + [256, 270].map((y, i) => dot([i ? '#ffffff' : WARM, SLATE], z1 - 12, y, 4, 1.2)).join('')
    + tb((x0 + z1) / 2, 333, L(en, '預燒', 'Burn-in'), 13);
  const out = go(z1 + 6, 258, z1 + 60, 258, TEAL, 2.4) + go(z1 + 6, 292, z1 + 36, 303, WARM, 2.4) + shape('steel', `M${z1 + 42} 294H${z1 + 98}L${z1 + 92} 318H${z1 + 48}Z`) + chip(z1 + 50, 284, MAT.hot) + chip(z1 + 73, 286, MAT.hot) + shape('steel', `M${z1 + 42} 298H${z1 + 98}L${z1 + 92} 318H${z1 + 48}Z`) + tx(z1 + 70, 333, L(en, '被篩掉', 'Screened out'), 12, '#9a3412')
    + [0, 1, 2, 3].map(i => chip(z1 + 70 + i * 24, 253)).join('') + go(z1 + 172, 258, z1 + 206, 258, TEAL, 2.4) + shape(['#ffffff', SLATE], `M${z1 + 214} 246h34v26h-34zM${z1 + 214} 246l6 -8h34l-6 8M${z1 + 248} 272l6 -8v-26`, 1.6) + tx(z1 + 260, 263, L(en, '出貨', 'Shipment'), 12, TEAL, 'start');
  return chart + oven + out + tx(x1 + 14, 312, L(en, '曲線只有形狀，沒有失效率數字', 'Shape only, no failure-rate numbers'), 12, '#334155', 'end');
}

// 異常之後（4.5.0 改畫）：原本是七個方框。改畫一條批貨動線：機台亮起警報（A），閘門放下、可疑的批貨不能再往前（B），
// 括號往回框出異常期間經過這台機台的批貨（C），轉轍器（D）把它們送往三個去處：放行接著往前走、重工去光阻重塗後回到機台前、報廢進回收箱。
// 工程變更另外審查，用虛線框單獨放在線外。圖內文字不帶數字
function ocap(en) {
  const y = 158, SUSPECT = ['#ffedd5', WARM];
  const rail = d => line(d, '#334155', 7).replaceAll('round', 'butt') + line(d, '#ffffff', 4).replaceAll('round', 'butt') + line(d, '#94a3b8', 4, '2 7').replaceAll('round', 'butt');
  const mark = (cx, letter) => dot(['#ffffff', TEAL], cx, 18, 9, 1.6) + tb(cx, 22, letter, 12, TEAL);
  const head = (cx, letter, label, fill) => mark(cx, letter) + tb(cx, 45, label, 13.5, fill);
  // 動線：主線、三條去路
  const tracks = rail(`M8 ${y}H432`) + rail(`M452 ${y}H548`) + rail(`M442 ${y}V84H618`) + rail(`M442 ${y}V256H42V${y + 4}`) + `<path d="M632 84l-13 -8v16z" fill="${TEAL}"/>` + `<path d="M42 ${y + 6}l-8 13h16z" fill="${TEAL}"/>`;
  const tool = `<rect x="76" y="92" width="84" height="74" rx="4" fill="#e2e8f0" stroke="${SLATE}" stroke-width="1.6"/>` + box(['#ffffff', SLATE], 86, 102, 64, 28, 2) + disc(118, 118, 24, 'si', 3) + box('dark', 88, 140, 60, 26, 2)
    + line('M118 92V80', SLATE, 3) + dot([WARM, '#7c2d12'], 118, 73, 7.5, 1.4) + [-150, -90, -30, 180, 0].map(a => { const r = (a * Math.PI) / 180; return line(`M${(118 + 11 * Math.cos(r)).toFixed(1)} ${(73 + 11 * Math.sin(r)).toFixed(1)}L${(118 + 17 * Math.cos(r)).toFixed(1)} ${(73 + 17 * Math.sin(r)).toFixed(1)}`, WARM, 2); }).join('');
  const lots = foup(18, y - 43, 1.02) + [180, 230, 280].map(x => foup(x, y - 43, 1.02, SUSPECT)).join('');
  const scope = line(`M174 98V88H326V98`, BLUE, 2) + dot(['#ffffff', BLUE], 250, 72, 9, 2.4) + line('M257 79L265 87', BLUE, 3.4);
  // 閘門放下，斜紋板落到軌道上
  const barrier = line(`M344 72V${y + 6}M384 72V${y + 6}`, SLATE, 5) + box('dark', 338, 66, 52, 10, 2) + `<clipPath id="ocap-gate"><rect x="347" y="112" width="34" height="${y - 109}"/></clipPath>` + box([WARM, '#7c2d12'], 347, 112, 34, y - 109, 0, 1.4) + `<g clip-path="url(#ocap-gate)">${[0, 1, 2, 3, 4].map(i => line(`M338 ${126 + i * 16}L390 ${100 + i * 16}`, '#ffffff', 5)).join('')}</g>` + go(364, 80, 364, 107, WARM, 2.4);
  const turnout = dot(['#ffffff', TEAL], 442, y, 16, 2.4) + go(442, y, 442, y - 13, TEAL, 2) + go(442, y, 455, y, TEAL, 2) + go(442, y, 442, y + 13, TEAL, 2);
  const ends = foup(504, 41, 1.02) + good(558, 62, 9) + tb(604, 66, L(en, '放行', 'Release'), 13.5, TEAL)
    // 重工：去掉光阻，再重新塗佈
    + box(['#ffffff', SLATE], 252, 212, 104, 62, 6) + box('si', 264, 252, 80, 12) + box('res', 264, 244, 22, 8) + shape('res', 'M296 238l20 -5 2 8 -20 5z') + shape('res', 'M322 226l16 -7 3 7 -16 7z') + go(306, 246, 322, 218, WARM, 1.8)
    + box(['#ffffff', SLATE], 118, 212, 104, 62, 6) + box('si', 130, 250, 80, 9) + box('res', 130, 244, 80, 6) + shape('dark', 'M164 217h12v7l-3 5h-6l-3 -5z') + shape('res', 'M170 231c-3 4 -3 8 0 8s3 -4 0 -8z') + line('M152 264a18 4 0 0 0 36 0', TEAL, 2) + `<path d="M190 261l-7 2 5 4z" fill="${TEAL}"/>`
    + tb(237, 292, L(en, '重工', 'Rework'), 13.5, '#334155')
    // 報廢：回收箱與破片
    + shape('si', 'M560 142a22 22 0 0 1 22 -20l-3 14 6 8z') + shape('si', 'M588 121a22 22 0 0 1 21 22h-14l-8 -8z') + shape('dark', `M548 144H620L612 192H556Z`) + line('M568 152l3 32M584 152v32M600 152l-3 32', '#94a3b8', 2) + tb(584, 211, L(en, '報廢', 'Scrap'), 13.5, '#9a3412');
  const aside = `<rect x="${en ? 128 : 166}" y="304" width="${en ? 384 : 308}" height="32" rx="6" fill="#ffffff" stroke="#64748b" stroke-dasharray="5 4"/>` + at(en ? 140 : 178, 309, box(['#ffffff', SLATE], 0, 0, 17, 22, 1) + line('M4 6h9M4 11h9M4 16h5', SLATE, 1.4)) + tx(en ? 332 : 334, 325, L(en, '工程變更另外審查，不在這條處置線上', 'An engineering change is reviewed apart from this line'), 12, '#334155');
  return tracks + lots + tool + scope + barrier + turnout + ends + aside + head(118, 'A', L(en, '異常訊號', 'Signal'), '#9a3412') + head(250, 'C', L(en, '找出範圍', 'Scope'), BLUE) + head(364, 'B', L(en, '先 Hold', 'Hold'), '#9a3412') + head(442, 'D', L(en, '判定', 'Decide'), TEAL);
}

// 晶圓到站之後（4.5.0 改畫）：原本是五個方框。同一個晶圓盒從左走到右：天車把它放到 Load Port；讀取標籤、對照這批貨的路徑（圈起來的是現在該到的站）；
// 條件都符合，防呆的門才打開；晶圓在腔體裡加工；最後在這批貨的履歷上多寫一行
function fabSystems(en) {
  const cx = i => 66 + i * 127, floor = 158;
  const port = x => box('steel', x - 30, 124, 60, 7, 1) + line(`M${x - 24} 131V${floor}M${x + 24} 131V${floor}`, SLATE, 2.2);
  const a = cx(0), b = cx(1), c = cx(2), d = cx(3), e = cx(4);
  const arrive = line(`M${a - 58} 22H${a + 58}`, SLATE, 6) + box('hbm', a - 26, 25, 52, 18, 3) + line(`M${a - 11} 43V68M${a + 11} 43V68`, SLATE, 1.6) + box('dark', a - 17, 66, 34, 5, 1) + foup(a - 20, 71, 1) + go(a + 34, 74, a + 34, 114, BLUE, 2.2) + port(a);
  // 路徑：走過的站塗滿，現在這一站圈起來，後面還沒到
  const route = `<rect x="${b - 50}" y="18" width="100" height="30" rx="6" fill="#ffffff" stroke="${SLATE}" stroke-width="1.4"/>` + line(`M${b - 38} 33H${b + 38}`, '#94a3b8', 2) + [-38, -19, 0].map(k => dot([TEAL, TEAL], b + k, 33, 4.5, 0)).join('') + dot(['#ffffff', WARM], b + 19, 33, 7.5, 2.4) + dot([WARM, WARM], b + 19, 33, 3, 0) + dot(['#ffffff', '#94a3b8'], b + 38, 33, 4.5, 1.8)
    + foup(b - 32, 84, 1) + port(b - 12) + box(['#ffffff', SLATE], b - 4, 108, 11, 9, 0, 1) + line(`M${b - 2} 110v5M${b + 1} 110v5M${b + 4} 110v5`, SLATE, 1.2) + shape(['#dbeafe', BLUE], `M${b + 7} 112.500L${b + 32} 96V112Z`, 1) + shape('dark', `M${b + 32} 90h16v16h-5l3 16h-9l-3 -16h-2z`) + line(`M${b + 38} 88C${b + 38} 72 ${b + 19} 72 ${b + 19} 50`, BLUE, 1.6, '4 3') + `<path d="M${b + 19} 43l-4.5 8h9z" fill="${BLUE}"/>`;
  const gate = line(`M${c - 36} 46V${floor}M${c + 36} 46V${floor}`, SLATE, 7) + box('dark', c - 43, 36, 86, 12, 2) + box('steel', c - 32, 48, 64, 34, 1) + line(`M${c - 32} 60h64M${c - 32} 71h64`, SLATE, 1.2) + go(c, 78, c, 56, TEAL, 2.4) + good(c, 26, 11) + foup(c - 20, 92, 1) + box('steel', c - 30, 132, 60, 7, 1) + [-20, 20].map(k => dot('dark', c + k, 146, 7) + dot('steel', c + k, 146, 2.5)).join('') + go(c - 74, 114, c - 42, 114, TEAL, 2.4);
  const chamber = `<rect x="${d - 50}" y="30" width="100" height="${floor - 30}" rx="6" fill="#e2e8f0" stroke="${SLATE}" stroke-width="1.8"/>` + `<rect x="${d - 40}" y="42" width="80" height="88" rx="4" fill="#ffffff" stroke="${SLATE}" stroke-width="1.4"/>` + box('dark', d - 28, 42, 56, 10) + `<path d="M${d - 28} 56H${d + 28}L${d + 34} 98H${d - 34}Z" fill="#ede9fe"/>` + [-20, -7, 7, 20].map(k => go(d + k, 58, d + k, 92, VIOLET, 1.8)).join('') + disc(d, 104, 34, 'si', 4) + box('gate', d - 8, 119, 16, 11) + dot(['#15803d', '#ffffff'], d + 40, 144, 5, 1.2) + line(`M${d - 40} 144h50`, SLATE, 2);
  const history = `<rect x="${e - 42}" y="28" width="84" height="${floor - 28}" rx="4" fill="#ffffff" stroke="${SLATE}" stroke-width="1.8"/>` + box('dark', e - 16, 22, 32, 12, 3) + [54, 70, 86].map(y => dot([TEAL, TEAL], e - 30, y, 3.6, 0) + line(`M${e - 20} ${y}h50`, '#94a3b8', 3)).join('') + `<rect x="${e - 38}" y="97" width="76" height="20" rx="2" fill="#ccfbf1"/>` + dot([TEAL, TEAL], e - 30, 107, 4.4, 0) + line(`M${e - 20} 107h34`, TEAL, 3.6) + shape('dark', `M${e + 15} 108l3 -10 24 -26 8 7 -24 26z`) + line(`M${e - 20} 134h50`, '#e2e8f0', 3);
  const names = en ? ['Arrive', 'Route', 'Interlock', 'Run', 'History'] : ['到站', '核對路徑', '防呆允許', '機台加工', '寫入履歷'];
  return line(`M6 ${floor}H634`, '#94a3b8', 2) + arrive + route + gate + chamber + history + go(cx(0) + 44, 142, cx(1) - 50, 142, TEAL, 2.4) + go(cx(2) + 44, 114, cx(3) - 53, 114, TEAL, 2.4) + go(cx(3) + 53, 114, cx(4) - 45, 114, TEAL, 2.4)
    + names.map((s, i) => tb(cx(i), 181, s, 13.5)).join('') + `<text x="320" y="212" text-anchor="middle" fill="#334155" font-size="12">${L(en, '只有先後，沒有節拍或等待時間', 'Order only, no takt time or queue time')}</text>`;
}

// 製程留下的三種硬體事實（4.5.0 改畫）：電容像水桶，電荷從底下漏掉、水位下降；反覆存取中間那一列（脈衝），上下兩列的電荷被拉走、有一格翻轉；
// 資料旁邊多存幾格檢查碼（紫色），翻轉的那一格經過訂正才讀出。圖內文字不帶數字
function firmware(en) {
  const panel = (x, title, inner, label) => `<rect x="${x}" y="8" width="200" height="246" rx="8" fill="#f8fafc" stroke="#cbd5e1"/>` + tb(x + 100, 32, title, 14.5) + at(x, 0, inner) + (label ? tb(x + 100, 240, label, 13, '#334155') : '');
  const q = (x, y, r = 3.6) => dot(['#0369a1', '#ffffff'], x, y, r, 1);
  const dram = box('si', 16, 170, 168, 44) + box('dopN', 34, 170, 38, 13) + box('dopN', 104, 170, 74, 13) + box('ox', 72, 166, 32, 4) + box('gate', 72, 148, 32, 18) + line('M88 148V132', MAT.gate[1], 2)
    + box('w', 47, 118, 12, 52) + box('cu', 16, 106, 60, 12) + box('w', 140, 150, 12, 20)
    // 電容：外電極、介電層、內部的電荷；虛線是原本的水位
    + `<path d="M112 46V152H180V46H173V145H119V46Z" fill="${MAT.gate[0]}" stroke="${MAT.gate[1]}" stroke-width="1.2" stroke-linejoin="round"/>` + `<path d="M119 46V145H173V46H169V141H123V46Z" fill="${MAT.hk[0]}" stroke="${MAT.hk[1]}" stroke-width=".8"/>`
    + box(['#bae6fd', ''], 123, 98, 46, 43, 0, 0) + line('M123 98H169', '#075985', 1.6) + line('M123 58H169', '#075985', 1.4, '4 3') + go(146, 62, 146, 94, WARM, 2.4)
    + [[118, 108], [130, 112], [143, 107], [151, 117], [121, 122], [136, 125], [149, 131], [126, 134]].map(([x, y]) => q(x + 12, y)).join('')
    + [[120, 190], [134, 194], [148, 190], [127, 204], [142, 205]].map(([x, y]) => q(x + 10, y, 3)).join('') + go(170, 186, 170, 211, WARM, 2.2);
  const CX = i => 30 + i * 35;
  const rowOf = (y, m) => box(m, 10, y + 10, 180, 8, 0, 1);
  const cell = (x, y, n, m = MAT.hbm) => box(m, x - 13, y, 26, 28, 2, 1.4) + [[-5, 9], [5, 9], [-5, 19], [5, 19]].slice(0, n).map(([a, b]) => q(x + a, y + b, 3.4)).join('');
  const hammer = rowOf(58, 'w') + rowOf(178, 'w') + [0, 1, 2, 3, 4].map(i => cell(CX(i), 58, [4, 3, 0, 4, 3][i], i === 2 ? MAT.hot : MAT.hbm) + cell(CX(i), 178, [3, 4, 3, 1, 4][i])).join('')
    + `<rect x="6" y="110" width="188" height="42" rx="4" fill="#ede9fe" stroke="${VIOLET}" stroke-width="1.6"/>` + line('M14 142H24V120H36V142H48V120H60V142H72V120H84V142H96V120H108V142H120V120H132V142H144V120H156V142H168V120H180V142H186', VIOLET, 2.4)
    + [[1, 92], [2, 90], [4, 92]].map(([i, y]) => go(CX(i), y, CX(i), 107, WARM, 2)).join('') + [[0, 174], [2, 174], [3, 174]].map(([i, y]) => go(CX(i), y, CX(i), 155, WARM, 2)).join('') + [[1, 98], [2, 97], [4, 98], [0, 165], [2, 165], [3, 165]].map(([i, y]) => q(CX(i) + 8, y, 3)).join('');
  const CHECK = ['#ddd6fe', VIOLET], cells = (y, flipped) => Array.from({ length: 8 }, (_, i) => box(i > 5 ? CHECK : i === 3 && flipped ? MAT.hot : MAT.die, 14 + i * 21.5 + (i > 5 ? 3 : 0), y, 19, 26, 2, 1.4) + ((i === 3 ? flipped : (i * 5) % 3 === 1) ? dot([SLATE, SLATE], 23.5 + i * 21.5 + (i > 5 ? 3 : 0), y + 13, 4.2, 0) : dot(['#ffffff', SLATE], 23.5 + i * 21.5 + (i > 5 ? 3 : 0), y + 13, 4.2, 1.4))).join('');
  const X3 = 23.5 + 3 * 21.5;
  const ecc = tb(100, 62, L(en, '資料與檢查碼', 'Data and checks'), 13, '#334155') + cells(74, true) + bad(X3 + 12, 74, 7) + line(`M${X3} 104V114`, WARM, 2) + [0, 1, 2, 4, 5, 6, 7].map(i => line(`M${23.5 + i * 21.5 + (i > 5 ? 3 : 0)} 104V114`, SLATE, 1.6)).join('')
    // 訂正：用檢查碼找出翻掉的那一格，翻回來
    + box(['#ccfbf1', TEAL], 12, 116, 176, 42, 6, 1.8) + dot('hot', 62, 137, 8, 1.4) + `<path d="M76 128C92 118 110 120 122 128" fill="none" stroke="${TEAL}" stroke-width="2.4"/><path d="M129 134l-10.5 -2 6 -8z" fill="${TEAL}"/>` + good(140, 138, 9)
    + go(100, 160, 100, 180, TEAL, 2.4) + cells(186, false) + box(['none', '#15803d'], X3 - 12.5, 183, 25, 32, 3, 2.4);
  return panel(12, 'DRAM', dram, L(en, '電荷會漏', 'Charge leaks')) + panel(220, L(en, '鄰近列', 'Neighbors'), hammer, L(en, '中間列被存取', 'Middle row accessed')) + panel(428, 'ECC', ecc, L(en, '訂正後再讀出', 'Corrected read'));
}

const SUPPLEMENTS = {
  ch18: {
    zh: '異常之後：先擋下、找出範圍，再放行、重工或報廢',
    en: 'After an abnormality: hold, find the scope, then release, rework, or scrap',
    draw: ocap,
    height: 344
  },
  ch23: {
    zh: '晶圓到站之後：核對路徑、防呆允許、機台加工、寫入履歷',
    en: 'After a wafer arrives: check the route, pass the interlock, run the tool, write the history',
    draw: fabSystems,
    height: 226
  },
  ch24: {
    zh: '製程留下的三種硬體事實：電荷會漏、鄰近列受擾、錯誤要訂正',
    en: 'Three hardware facts the process leaves behind: charge leaks, neighbor rows are disturbed, errors are corrected',
    draw: firmware,
    height: 262
  }
};

// 依序比對，先命中者勝。「晶粒」是很多圖說都會出現的字（缺陷檢測、良率、打線、覆晶），
// 所以 waferDieChip 放在最後，只在沒有更具體的規則命中時才使用（2.14.0 修正）。第三欄是圖高。
const MATCHERS = [
  [/一生|life of a chip/i, life, 312],
  [/剖面示意|cross-section of a fab/i, fabSection, 276],
  [/天車|OHT|FOUP/i, oht, 282, { zh: '重量與片數出自本段正文；其餘為示意。', en: 'The weight and wafer count come from this section. Everything else is schematic.' }],
  [/MOSFET/i, mosfet, 328],
  [/CZ|長晶|crystal growth/i, cz, 300, { zh: '溫度、晶棒直徑、長度與重量出自本段正文；坩堝與晶棒的大小只是示意。', en: 'The temperature and the ingot diameter, length and weight come from this section. Crucible and ingot sizes are schematic.' }],
  [/攝影|photography compared/i, photoVsLitho, 268],
  [/微影流程|lithography flow/i, lithoFlow, 342],
  [/沉積|deposition methods/i, deposition, 236],
  [/等向|isotropic/i, etch, 240],
  [/佈植機|implanter/i, implanter, 284],
  [/Dishing|Erosion|碟/i, dishing, 256],
  [/CMP 機台|CMP tool/i, cmpTool, 232],
  [/清洗|wet bench/i, clean, 240],
  [/多層金屬|multilevel metal/i, metalStack, 252],
  [/大馬士革|damascene/i, damascene, 336],
  [/FEOL/i, feol, 340],
  [/FinFET|GAA/i, devices, 292],
  [/DRAM/i, dram, 338],
  [/NAND/i, nand, 262],
  [/間距|pitch/i, pitch, 218],
  [/缺陷檢測|defect inspection/i, inspect, 366],
  [/良率|yield difference/i, yieldMap, 240],
  [/管制圖|control chart/i, spc],
  [/CP 測試|CP test/i, cp, 330],
  [/打線|wire-bonded/i, wirebond, 216],
  [/覆晶|flip-chip/i, flipchip, 244],
  [/2\.5D|HBM/i, cowos, 256],
  [/浴缸|bathtub/i, bathtub, 338],
  [/晶粒|die and chip/i, waferDieChip, 272, { zh: '晶圓直徑與顆數範圍出自本段正文；格子數只是示意，不代表顆數。', en: 'The wafer diameter and the die-count range come from this section. The grid is schematic and does not show the real count.' }]
];

// 手機切段的個別指定（語法見 figure-phone.js）：以繪圖函式名稱為鍵，[中文, 英文]，英文不給就與中文相同；沒列的由程式判斷
const PHONE = {
  devices: ['53 3 75 27;13 146 189 97;256 3 93 27;225 50 189 193;477 3 75 27;437 69 189 174;127 260 132 17 + 319 260 130 17', '20 3 141 27;13 146 189 97;232 3 140 27;225 50 189 193;458 3 113 27;437 69 189 174;127 260 155 17;319 260 235 17'],
  dram: ['none'],
  nand: ['7 12 306.5 186;v 327 12 307 186;7 201 52 52 + 219 201 52 34 + 443 201 109 34', '7 12 317 186;v 327 12 307 186;7 201 55 34 + 219 201 87 34 + 443 201 135 34;7 236 103 17'],
  pitch: ['none'],
  inspect: ['28 8 126.5 174;v 197 8 210 174;v 454 8 124 174 > 17 223 126 135;v 183 202 265 131;v 497 214 118 144', '28 8 126.5 174;v 197 8 210 174;v 454 8 125.5 174 > 17 223 126 135;v 183 202 265 131;v 497 214 118 144'],
  ocap: ['none'],
  yieldMap: ['232 8 176 17;274 108 53 37;80 29.5 180 202;380 29.5 180 202', '203 8 234 17;274 108 54 37;80 29.5 180 202;380 29.5 180 202'],
  spc: ['22 14 316 16;16.8 40.8 194.4 154;222.8 40.8 194.4 154;428.8 40.8 194.4 154;169 209 302 17', 'none'],
  cp: ['57 12 315 300;465 15 126 150;465 177 126 150', 'none'],
  life: ['28 36 122 112 > 181 48 129 100;v 322 7 313 147.5;30 174 117 128 > 173.5 174 136 128;v 336 190 125 112 > 485 190 129 112'],
  waferDieChip: ['none'],
  fabSection: ['none'],
  oht: ['none'],
  mosfet: ['15 6 296 314;329 6 296 314'],
  cz: ['', '20 10 325 284;346 10 273 270'],
  photoVsLitho: ['24 10 342 194;v 372 10 246 194;417 207 157 29;170 225 186 37', '24 10 342 194;v 372 10 246 194;417 207 157 29;130 225 281 37'],
  lithoFlow: ['none'],
  implanter: ['none'],
  wirebond: ['none'],
  flipchip: ['none'],
  cowos: ['none'],
  bathtub: ['none'],
  cmpTool: ['none'],
  dishing: ['8 12 304 206;326 12 306 206;214 229 212 20'],
  clean: ['18 10 282 214;410 10 180 220', '13 10 288 214;388 10 224 220'],
  metalStack: ['none'],
  damascene: ['16.5 12 295 126;v 328.5 12 295 126;v 94.5 155 295 124.5;v 406.5 155 139 124.5;160 293 180 17;38 311 58 16 + 128 311 69 16 + 238 311 96 16 + 418 311 69 16'],
  feol: ['16.5 12 295 126;v 328.5 12 295 126;v 94.5 155 295 124.5;v 406.5 155 139 124.5;15 292 60 18 + 93 292 60 18 + 171 292 84 18;285 292 44 18 + 361 292 54 18 + 447 292 74 18;149 316 342 18', 'none']
};

export function figureForCaption(caption) {
  const en = !/[\u4e00-\u9fff]/.test(caption);
  const draw = MATCHERS.find(([pattern]) => pattern.test(caption));
  const phone = PHONE[draw?.[1].name];
  const body = draw ? draw[1](en) : flow(caption.split(/→|->|、|，|,/).map(part => part.trim()).filter(Boolean).slice(0, 6));
  return frame(caption, en, body, draw?.[2], draw ? draw[1].name : 'flow', draw?.[3] || null, (en && phone?.[1]) || phone?.[0]);
}

// 時序圖（3.13.0）：正文的時序圖原始碼（sequenceDiagram，data-mermaid 屬性）在站內直接畫成圖，互動版與靜態頁共用。
// 只認得 participant 與 ->>、-->>（虛線）兩種訊息；遇到別的寫法就不畫，原始文字照舊顯示。
const SEQUENCES = {
  ch23: { zh: '一批晶圓從到站到離站，機台與各系統依序傳遞的訊息', en: 'Messages between the tool and the fab systems, from the arrival of a lot to its departure' }
};
const ACTOR_COLORS = ['#0f766e', '#334155', '#075985', '#9d174d', '#92400e'];
function sequence(source, caption, en) {
  const actors = [], messages = [];
  const lines = text => text.split(/<br\s*\/?>/);
  for (const line of source.split('\n').slice(1).map(l => l.trim()).filter(Boolean)) {
    const actor = line.match(/^participant (\w+) as (.+)$/);
    const message = line.match(/^(\w+)(--?)>>(\w+): (.+)$/);
    if (actor) actors.push({ id: actor[1], name: lines(actor[2]) });
    else if (message) messages.push({ from: actors.findIndex(a => a.id === message[1]), to: actors.findIndex(a => a.id === message[3]), dashed: message[2] === '--', text: lines(message[4]) });
    else return '';
  }
  if (!/^sequenceDiagram\s/.test(source) || messages.some(m => m.from < 0 || m.to < 0)) return '';

  // 相鄰兩條線的間距依中間那幾句話的長度分配，合計固定，整張圖維持 640 寬
  const SIZE = 12, LH = 15, HALF = 53;
  const width = text => Math.max(...text.map(t => [...t].reduce((w, ch) => w + (ch > '⺀' ? 12 : 6.6), 0)));
  const gaps = actors.slice(1).map((_, i) => Math.max(HALF * 2 + 8, ...messages.filter(m => Math.min(m.from, m.to) === i && Math.abs(m.from - m.to) === 1).map(m => width(m.text) + 14)));
  actors.forEach(a => { if (width(a.name) > HALF * 2 - 12) a.name = a.name.flatMap(t => t.split(' ')); }); // 名稱太長就在空格換行，不貼到框邊
  const scale = (640 - 2 * (HALF + 4)) / gaps.reduce((a, b) => a + b, 0);
  const xs = gaps.reduce((list, gap) => [...list, list.at(-1) + gap * scale], [HALF + 4]);

  let y = 52, body = '';
  for (const { from, to, dashed, text } of messages) {
    const [x1, x2] = [xs[from], xs[to]], mid = (x1 + x2) / 2, w = width(text) + 6;
    y += 12;
    if (Math.abs(from - to) > 1) body += `<rect x="${(mid - w / 2).toFixed(1)}" y="${y - 1}" width="${w.toFixed(1)}" height="${text.length * LH + 1}" fill="#ffffff"/>`;
    text.forEach((t, i) => { body += tx(mid.toFixed(1), y + 11 + i * LH, t, SIZE); });
    y += text.length * LH + 7;
    const line = arrow(+x1.toFixed(1), y, +(x2 - Math.sign(x2 - x1)).toFixed(1), y, ACTOR_COLORS[from % ACTOR_COLORS.length]);
    body += dashed ? line.replace('fill="none"', 'fill="none" stroke-dasharray="5 4"') : line;
  }
  const end = y + 16;
  const rails = actors.map(({ name }, i) => {
    const color = ACTOR_COLORS[i % ACTOR_COLORS.length], x = xs[i];
    return `<path d="M${x.toFixed(1)} 48 V${end}" stroke="#94a3b8" stroke-width="1"/><rect x="${(x - HALF).toFixed(1)}" y="8" width="${HALF * 2}" height="40" rx="6" fill="#f8fafc" stroke="${color}" stroke-width="1.5"/>`
      + name.map((t, k) => tx(x.toFixed(1), 32.5 + (k - (name.length - 1) / 2) * LH, t, SIZE, color).replace('<text', '<text font-weight="600"')).join('');
  }).join('');
  // 圖裡的訊息不全在正文中，讀屏軟體要唸得到
  const plain = text => text.join(en ? ' ' : '').replace(/\s+/g, ' ');
  const spoken = messages.map(m => (en ? `${plain(actors[m.from].name)} to ${plain(actors[m.to].name)}: ${plain(m.text)}.` : `${plain(actors[m.from].name)}到${plain(actors[m.to].name)}：${plain(m.text)}。`)).join(en ? ' ' : '');
  return frame(caption, en, rails + body, end + 4, 'sequence').replace(/(role="img" aria-label="[^"]*)/, (_, label) => `${label} ${esc(spoken)}`);
}
const unescape = text => text.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
function drawSequences(html, chapterId) {
  return html.replace(/<div class="mermaid-diagram" data-mermaid="([^"]*)"><pre\b[\s\S]*?<\/pre><\/div>/g, (original, source) => {
    const caption = SEQUENCES[chapterId], en = !/[\u4e00-\u9fff]/.test(source);
    return (caption && sequence(unescape(source), en ? caption.en : caption.zh, en)) || original;
  });
}

export function replaceFigureComments(html, chapterId = '') {
  let count = 0;
  const swap = (_, kind, body) => {
    count += 1;
    return figureForCaption(body.trim());
  };
  let next = String(html)
    .replace(/<p class="semi-p">\s*<!--\s*(圖：|Figure:)\s*([\s\S]*?)-->\s*<\/p>/g, swap)
    .replace(/<!--\s*(圖：|Figure:)\s*([\s\S]*?)-->/g, swap);
  const supplement = SUPPLEMENTS[chapterId];
  if (count === 0 && supplement) {
    const en = !/[\u4e00-\u9fff]/.test(next.slice(0, 800));
    const figure = frame(en ? supplement.en : supplement.zh, en, supplement.draw(en), supplement.height, supplement.draw.name, null, PHONE[supplement.draw.name]?.[0]);
    const h1 = next.indexOf('</h1>');
    const h2 = next.indexOf('</h2>');
    const cut = h1 >= 0 ? h1 + 5 : (h2 >= 0 ? h2 + 5 : -1);
    next = cut >= 0 ? next.slice(0, cut) + figure + next.slice(cut) : figure + next;
  }
  return drawSequences(next, chapterId);
}
