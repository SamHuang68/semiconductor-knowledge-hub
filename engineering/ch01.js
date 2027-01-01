import { renderEngineeringCard, bindEngineeringEvent, registerEngineeringCleanup, disposeEngineeringObject } from '../engineering-object-controls.js';
import { esc, svgTextLines, TEXTS } from './shared.js';
import { MAT, SLATE, TEAL, WARM, BLUE, VIOLET, box, shape, dot, oval, line, go, rng } from '../pictorials/scenes.js';

// 圖中文字：T 單行；TL 依 \n 分行，仍是同一段文字
const INK = '#0f172a', INK2 = '#334155', AIR = '#0e7490', RUST = '#9a3412', GAS = '#ea580c';
const attrs = (c, a, w, z) => `fill="${c}" font-size="${z}" font-weight="${w}"${a === 'start' ? '' : ` text-anchor="${a}"`}`;
const T = (x, y, s, c = INK2, a = 'start', w = 500, z = 13) => `<text x="${x}" y="${y}" ${attrs(c, a, w, z)}>${s}</text>`;
const TL = (x, y, s, c = INK2, a = 'start', w = 500, z = 13, gap = 17) => `<text ${attrs(c, a, w, z)}>${svgTextLines(s, x, y, gap)}</text>`;
// 靠右對齊的分行字：拿掉行尾空白，右緣才齊
const TR = (x, y, s, c, w = 700, z = 13, gap = 17) => TL(x, y, s, c, 'end', w, z, gap).replaceAll('</tspan> ', '</tspan>');
const PANEL = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#ffffff" stroke="#cbd5e1"/>`;
const fall = body => `<g class="anim-liquid-flow">${body}</g>`;
// 沿折線或曲線走的箭頭：路徑加上終點方向的箭頭尖
const flow = (d, x, y, angle, color = AIR, sw = 1.8, dash = '') => line(d, color, sw, dash) + `<path d="M8 0L-1 -4.2V4.2Z" transform="translate(${x} ${y}) rotate(${angle})" fill="${color}"/>`;

// 穿連身無塵衣的操作人員，站在 y = 0，高約 148
const operator = x => `<g transform="translate(${x} 0)">`
  + shape(['#ffffff', SLATE], 'M-17 -86L-21 -8H-3L0 -58L3 -8H21L17 -86Z', 1.6) + shape(['#dbe3ec', SLATE], 'M-22 -9H-2V0H-25Q-26 -7 -22 -9ZM22 -9H2V0H25Q26 -7 22 -9Z', 1.4)
  + shape(['#ffffff', SLATE], 'M-13 -119Q-25 -117 -28 -104L-34 -68L-25 -65L-18 -92L-19 -64H19L18 -92L25 -65L34 -68L28 -104Q25 -117 13 -119Z', 1.6) + line('M0 -117V-64M-19 -64Q0 -58 19 -64', SLATE, 1.1)
  + shape(['#ffffff', SLATE], 'M-17 -117Q-20 -148 0 -149Q20 -148 17 -117Q0 -109 -17 -117Z', 1.6) + shape(['#ffffff', '#64748b'], 'M-10 -134H10V-121Q0 -115 -10 -121Z', 1) + box(['#bae6fd', BLUE], -10.5, -136, 21, 8, 3, 1.1)
  + dot(['#5eead4', TEAL], -30, -65, 4, 1.2) + dot(['#5eead4', TEAL], 30, -65, 4, 1.2) + '</g>';

// 開蓋可見 25 片晶圓的晶圓盒側面；頂部提把供天車夾爪抓取。out 那一片已被手臂取出；圖太小時減少片數 n 以免糊成一塊
const pod = (x, y, w, h, out = -1, n = 25) => box('steel', x + w / 2 - 7, y - 10, 14, 11, 0, 1.4) + box('steel', x + w / 2 - w / 4, y - 16, w / 2, 7, 2, 1.4) + box(['#eef4f8', SLATE], x, y, w, h, 6, 1.8)
  + Array.from({ length: n }, (_, i) => i === out ? '' : line(`M${x + 9} ${(y + 8 + (i * (h - 16)) / (n - 1)).toFixed(1)}H${x + w - 7}`, '#0f766e', 1.5)).join('');

// 漩渦：微粒捲進去繞圈、出不來；side 1 順時針、-1 逆時針，都從頂端切入
const eddy = (cx, cy, r, side) => {
  const at = t => [cx + side * Math.sin(t) * r * (1 - t / 15), cy - Math.cos(t) * r * (1 - t / 15)], end = 9.6, [x, y] = at(end), [px, py] = at(end - 0.25);
  return flow(Array.from({ length: 49 }, (_, i) => `${i ? 'L' : 'M'}${at((end * i) / 48).map(n => n.toFixed(1)).join(' ')}`).join(''), x, y, (Math.atan2(y - py, x - px) * 180) / Math.PI, WARM, 1.6)
    + [1.3, 3.3, 5.6, 7.6].map(t => dot([GAS, WARM], ...at(t), 3, 0.8)).join('');
};

// narrow：手機直排用的 400 寬版。同一個房間左右收窄，取樣的一立方公尺與隨滑桿變動的數字移到房間下方
function cleanroom(tx, { isoClass, laminarVelocity: v, ach, residenceTime, deltaP, count, low }, narrow = false) {
  const len = v * 68, rand = rng(23);
  // 外殼 X0–X1、室內 L–R、夾道中心；D 是窄版把天花板往下移的量，讓出上方兩行字
  const [X0, X1, L, R, chase] = narrow ? [3, 397, 34, 366, 18.5] : [16, 784, 58, 742, 37], D = narrow ? 18 : 0, top = narrow ? 33 : 10, base = narrow ? 372 : 380, W = R - L, far = X0 + X1 - chase;
  // 箭頭長度與風速成正比；空氣一律同色，暖色只留給微粒與漩渦
  const down = (x, y, l = len, w = 1.8) => go(x, y, x, y + l, AIR, w);
  const bend = (a, b, y = 158) => flow(`M${a} ${134 + D}C${a + (b > a ? 4 : -6)} ${(b > a ? 152 : 150) + D} ${b} ${y + D} ${b} ${186 + D}V318`, b, 320, 90, AIR, 1.6);
  let out = box(['#eaf5fa', ''], X0, top, X1 - X0, base - top) + box(['#ffffff', ''], L, 78 + D, W, 254 - D);
  // 靜壓箱、風機濾網機組、打摺濾網
  const fans = narrow ? 6 : 12, fw = W / fans, pleats = narrow ? 35 : 72, pw = W / pleats / 2;
  out += Array.from({ length: fans }, (_, i) => { const x = L + i * fw, y = 53 + D; return box('steel', x + 1, 42 + D, fw - 2, 22, 2, 1.2) + oval(['#ffffff', SLATE], x + fw / 2, y, 15, 6.5, 1) + line(`M${x + fw / 2 - 13.5} ${y}Q${x + fw / 2 - 6.5} ${y - 6} ${x + fw / 2} ${y}T${x + fw / 2 + 13.5} ${y}`, SLATE, 1.6); }).join('');
  out += box(['#dbeafe', '#3b82f6'], L, 65 + D, W, 12, 0, 1) + line(`M${L} ${76 + D}${`l${pw} -10l${pw} 10`.repeat(pleats)}`, '#3b82f6', 0.9);
  // 外殼、回風夾道、高架地板與地板下回風層
  out += line(`M${L} ${78 + D}V332M${R} ${78 + D}V332`, SLATE, 2) + box(['', SLATE], X0, top, X1 - X0, base - top, 3, 2.2);
  out += box(['#cbd5e1', SLATE], L, 332, W, 14, 0, 1.2) + Array.from({ length: narrow ? 16 : 34 }, (_, i) => box(['#ffffff', '#64748b'], L + (narrow ? 11 : 5) + i * 20, 332, 10, 14, 0, 0.8)).join('');
  (narrow ? [116, 200, 284] : [150, 270, 390, 510, 630]).forEach(x => { out += line(`M${x} 346V${base}`, SLATE, 3); });
  // 閉合回路：地板下往兩側、沿夾道往上、回到靜壓箱
  out += (narrow ? [[190, 126], [106, 38], [210, 274], [294, 362]] : [[375, 290], [255, 170], [135, 60], [425, 495], [525, 615], [645, 738]]).map(([a, b]) => go(a, narrow ? 359 : 363, b, narrow ? 359 : 363, AIR, 2.2)).join('');
  out += [chase, far].map(x => go(x, 350, x, narrow ? 298 : 292, AIR, 2.2) + go(x, narrow ? 126 : 118, x, 62 + D, AIR, 2.2)).join('');
  const turn = narrow ? 24 : 29;
  out += flow(`M${chase} ${46 + D}V${32 + D}Q${chase} ${24 + D} ${chase + 9} ${24 + D}H${chase + turn}`, chase + turn, 24 + D, 0, AIR, 2.2) + flow(`M${far} ${46 + D}V${32 + D}Q${far} ${24 + D} ${far - 9} ${24 + D}H${far - turn}`, far - turn, 24 + D, 180, AIR, 2.2);
  // 第一排：整面均勻往下
  out += fall(Array.from({ length: narrow ? 12 : 24 }, (_, i) => down(narrow ? 48 + i * 27.6 : 72 + i * 28.5, 82 + D)).join(''));
  // 遇到機台與人往兩側繞開；窄版低風速時裝載埠上方留給漩渦
  out += (narrow ? [[50, 43], ...(low ? [] : [[222, 233]])] : [[108, 88], [82, 72, 160], [318, 344], [340, 362], [362, 380]]).map(p => bend(...p)).join('');
  // 機台與裝載埠
  const [tL, tW, tT] = narrow ? [52, 112, 162] : [104, 164, 142], tR = tL + tW, c = tL + tW / 2, wT = narrow ? 200 : 180, wH = narrow ? 46 : 52;
  out += box('steel', tL, tT, tW, 332 - tT, 4, 1.8) + line(`M${tL + 14} ${tT}v-12`, SLATE, 2) + box(['#5eead4', TEAL], tL + 10, tT - 24, 8, 13, 2, 1.1)
    + box(['#ffffff', SLATE], tL + (narrow ? 11 : 16), wT, tW - (narrow ? 22 : 32), wH, 3, 1.4) + oval('si', c, wT + 34, narrow ? 34 : 40, narrow ? 7 : 8, 1.2) + shape('steel', `M${c - 14} ${wT}H${c + 14}L${c + 8} ${wT + 14}H${c - 8}Z`, 1.2) + line(`M${c} ${wT + 16}V${wT + 26}`, VIOLET, 2)
    + box('steel', tR, 286, 58, 8, 1, 1.4) + line(`M${tR + 44} 294V332`, SLATE, 3) + box('steel', tR, 236, 6, 50, 0, 1.2) + pod(tR + 12, 246, 42, 40, -1, 7)
    + go(tR + 9.5, 232, tR + 9.5, 282, TEAL, 1.5);
  out += narrow
    ? TL(c, tx(186, 178), tx('微影 / 蝕刻機台', 'Lithography /\nEtch Tool'), INK, 'middle', 700, 13, 15) + TR(tR - 6, 263, tx('裝載埠\n（Load Port）', 'Load Port'), INK, 700, 13, 16) + TR(tR - 6, tx(296, 280), tx('微正壓 N₂\n氣幕保護', 'Positive-pressure\nN₂ curtain'), INK2, 500, 13, 16)
    : T(c, 166, tx('微影 / 蝕刻機台', 'Lithography / Etch Tool'), INK, 'middle', 700)
      + T(262, 260, tx('裝載埠（Load Port）', 'Load Port'), INK, 'end', 700) + TL(262, 278, tx('微正壓 N₂ 氣幕保護', 'Positive-pressure\nN₂ curtain'), INK2, 'end');
  // 人與發出的微粒：風速夠時順著氣流落進地板孔；風速過低時一部分捲進漩渦、留在室內
  const M = narrow ? 278 : 476, fallX = narrow ? [44, 60, 76] : [54, 74, 94];
  if (!low && !narrow) out += flow('M426 134C422 152 412 160 412 184V318', 412, 320, 90, AIR, 1.6);
  out += `<g transform="translate(${M} 332)">${operator(0)}</g>`;
  const f = narrow ? 0.76 : 1, px = d => M + (d <= 34 ? d : 34 + (d - 34) * f);
  const trails = [`M${M + 24} 196C${px(50)} 206 ${px(54)} 240 ${px(54)} 318`, `M${M + 34} 226C${px(70)} 238 ${px(74)} 268 ${px(74)} 318`, `M${M + 32} 258C${px(82)} 262 ${px(94)} 284 ${px(94)} 318`];
  if (low) {
    const [lx, ly, lr, rx, ry, rr] = narrow ? [222, 203, 20, 343.5, 232, 17] : [408, 226, 23, 597, 252, 23];
    out += flow(trails[0], px(54), 320, 90, WARM, 1.4, '4 3')
      + line(`M${M + 34} ${ry + 6}C${M + 44} ${ry - rr + 2} ${rx - 14} ${ry - rr} ${rx} ${ry - rr}`, WARM, 1.4, '4 3') + eddy(rx, ry, rr, 1)
      + line(`M${M - 24} ${narrow ? 216 : 222}C${M - 30} ${ly - lr + 4} ${lx + 16} ${ly - lr} ${lx} ${ly - lr}`, WARM, 1.4, '4 3') + eddy(lx, ly, lr, -1);
    out += fall([[508, 201], [524, 226], [530, 268]].map(([x, y]) => dot([GAS, WARM], px(x - 476), y, 3, 0.8)).join(''));
  } else {
    out += trails.map((d, i) => flow(d, M + (narrow ? 34 + [20, 40, 60][i] * f : fallX[i]), 320, 90, WARM, 1.4, '4 3')).join('');
    out += fall([[508, 201], [524, 226], [530, 268], [522, 231], [544, 252], [550, 290], [536, 266], [562, 283], [570, 304]].map(([x, y]) => dot([GAS, WARM], px(x - 476), y, 3, 0.8)).join(''));
  }
  out += (narrow ? [[302, 353], [322, 366], [340, 353], [355, 366], [376, 322], [387, 296], [376, 112], [388, 82], [344, 48], [324, 44]] : [[548, 356], [584, 370], [668, 357], [700, 370], [756, 318], [769, 288], [757, 84], [769, 56], [718, 30], [690, 37]]).map(([x, y]) => dot([GAS, WARM], x, y, 2.6, 0.8)).join('');
  out += '<!-- 人體發塵微粒瞬間被垂直層流壓制向下 -->' + T(M + 2, narrow ? 160 : 152, tx('操作人員', 'Operator'), INK, 'middle', 700) + T(M + 2, narrow ? 176 : 170, tx('無塵衣', 'Cleanroom suit'), INK2, 'middle');
  // 取樣一立方公尺：前三級的點數等於公式估算的顆數，更高級數點已密不可分，改以底色加深
  const n = Math.min(1000, 10 ** isoClass), [cx, cy] = narrow ? [6, 391] : [632, 224], s = 74, d = 13, pt = [3.4, 2.2, 1.3][Math.min(2, isoClass - 1)];
  out += box(['#ffffff', ''], cx, cy - d, s + d, s + d) + (isoClass > 3 ? `<rect x="${cx}" y="${cy}" width="${s}" height="${s}" fill="${WARM}" opacity="${[0.3, 0.55, 0.85][isoClass - 4]}"/>` : '')
    + `<path d="${Array.from({ length: n }, () => `M${(cx + 3 + rand() * (s - 6)).toFixed(1)} ${(cy + 3 + rand() * (s - 6)).toFixed(1)}h0`).join('')}" stroke="${WARM}" stroke-width="${pt}" stroke-linecap="round" fill="none"/>`
    + line(`M${cx} ${cy}h${s}v${s}h${-s}zM${cx} ${cy}l${d} ${-d}h${s}l${-d} ${d}M${cx + s + d} ${cy - d}v${s}l${-d} ${d}`, SLATE, 1.6);
  const read = narrow ? [[104, 390], [104, 407], [104, 424]] : [[735, 202], [735, 146], [735, 168]], end = narrow ? 'start' : 'end';
  out += T(...read[1], low ? tx('低風速區間示意', 'Low-speed band illustration') : `ACH ${ach}/h · H/v ${residenceTime}s`, low ? RUST : '#115e59', end, 700)
    + T(...read[2], low ? tx('渦流使微粒滯留', 'Eddies trap particles') : tx('微粒被流線下壓 ↓', 'Particles carried down ↓'), RUST, end, 600)
    + T(...read[0], count, RUST, end, 700);
  if (!narrow) out += fall([646, 675, 704, 733].map(x => down(x, 304, Math.min(24, 8 + len * 0.36))).join('')) + (low ? '' : flow('M598 176V318', 598, 320, 90, AIR, 1.6));
  // 文字
  out += T(narrow ? 200 : 84, narrow ? 12 : 29, tx('靜壓箱與FFU陣列 · 覆蓋率示例 95–100%', 'Plenum &amp; FFU Array · Coverage Example 95–100%'), BLUE, narrow ? 'middle' : 'start', 700) + T(narrow ? 200 : tx(676, 678), narrow ? 27 : 29, tx('ULPA濾網示例：99.99995% @ 0.12µm', 'ULPA Filter Example: 99.99995% @ 0.12µm'), BLUE, narrow ? 'middle' : 'end', 700);
  const ry = narrow ? 212 : 205;
  (narrow ? [[23, -90], [387, -90]] : [[41, -90], [769, -90]]).forEach(([x, r]) => { out += T(x, ry, tx('回風夾道 ↑', 'Return-air chase ↑'), BLUE, 'middle', 600).replace('<text', `<text transform="rotate(${r} ${x} ${ry})" dominant-baseline="auto"`).replace('↑', `<tspan rotate="${-r}">↑</tspan>`); }); // 字轉了 90 度，箭頭要轉回來才是向上
  const [bx, by, bw] = narrow ? [100, 431, 296] : [508, 389, 276];
  return out + T(narrow ? 200 : 24, narrow ? 494 : 415, tx('穿孔地板與回風路徑示意；實際氣流須驗證', 'Perforated Floor &amp; Return Path; Validate Actual Airflow'), INK2, narrow ? 'middle' : 'start')
    + box(['#f0f9ff', '#7dd3fc'], bx, by, bw, 43, 5, 1) + T(bx + bw / 2, by + 18, 'C_n = 10^N · (0.1 / D)^2.08', BLUE, 'middle', 700) + T(bx + bw / 2, by + 35, `ACH = (v × 3600) / H${tx('；', '; ')}ΔP = +${deltaP} Pa`, INK2, 'middle');
}

// narrow：手機直排用的 400 寬版，左右兩段改成上下兩段：上段天車把晶圓盒放上裝載埠，下段開門取片
function amhs(tx, narrow = false) {
  const W = narrow ? 400 : 800, floor = narrow ? 360 : 404, up = narrow ? -44 : 0; // 窄版吊帶放短，地面跟著上移
  const at = (dx, dy, art) => narrow ? `<g transform="translate(${dx} ${dy})">${art}</g>` : art;
  let out = box(['#e2e8f0', ''], 0, 6, W, 8) + line(`M0 14H${W}`, SLATE, 1.6) + (narrow ? [30, 236] : [40, 230, 420, 610]).map(x => box('steel', x - 4, 14, 8, 20, 0, 1.2)).join('');
  const port = (x, pins = true) => box('steel', x, 340, 124, 11, 2, 1.6) + shape('steel', `M${x + 34} 351H${x + 90}V404H${x + 34}Z`, 1.6) + (pins ? [16, 62, 108].map(d => shape(['#fde68a', '#b45309'], `M${x + d - 6} 340L${x + d} 330L${x + d + 6} 340Z`, 1.2)).join('') : '');
  // 左：天車停在裝載埠正上方，吊帶放下夾爪，夾爪抓著晶圓盒頂部提把
  out += at(10, 0, `<g class="anim-crystal-pull">${line(['M112', 'M132', 'M168', 'M188'].map(m => `${m} 90V${186 + up}`).join(''), SLATE, 2)}${box('dark', 100, 184 + up, 100, 12, 3, 1.2)}${line(`M116 ${196 + up}V${206 + up}H126M184 ${196 + up}V${206 + up}H174`, INK2, 4)}${pod(94, 214 + up, 112, 100)}</g>`);
  out += box('steel', 0, 34, W, 7, 0, 1.2) + box('steel', 0, 46, W, 5, 0, 1.2) + box(['#ffffff', ''], 0, 41, W, 5);
  out += at(10, 0, [104, 128, 172, 196].map(x => dot(['#ffffff', SLATE], x, 43.5, 6, 1.8)).join('') + box(['#dbeafe', BLUE], 82, 52, 136, 42, 6, 1.8) + line('M96 66H146M96 74H132', BLUE, 1.8) + dot(['#5eead4', TEAL], 200, 73, 5, 1.2));
  // 行駛中的是另一台：晶圓盒收在車底才跑，速度線和 300 m/min 跟著它；裝載埠上方這台停著放盒子
  out += at(-396, 0, [730, 742, 762, 774].map(x => dot(['#ffffff', SLATE], x, 43.5, 4.5, 1.6)).join('') + box(['#dbeafe', BLUE], 718, 52, 68, 24, 5, 1.6) + pod(730, 88, 44, 34, -1, 6) + line('M684 60H710M674 68H710M688 76H710', BLUE, 2));
  // 裝載埠裡的 N₂ 吹氣嘴
  out += at(10, up, go(narrow ? 62 : 44, 270, narrow ? 62 : 44, 316, TEAL, 2.4) + port(88) + [128, 172].map(x => go(x, 366, x, 346, BLUE, 1.8)).join('') + line('M128 366V376H172V366M150 376V404', BLUE, 1.8));
  out += narrow ? line(`M0 ${floor}H400`, SLATE, 2) + go(160, 392, 160, 416, TEAL, 2.6) : go(262, 302, 310, 302, TEAL, 2.6);
  // 右：晶圓盒靠上機台前端，門往下開，手臂抽出一片；上方濾網送風往下。窄版把手臂右邊的空地收掉
  const L = 456, R = narrow ? 606 : 648, toolW = narrow ? 120 : 140, pleats = narrow ? 18 : 23, pw = (R - L - 8) / pleats / 2, dx = narrow ? R - 658 : 0;
  let right = box(['#f8fafc', SLATE], L, 124, R - L, 280, 3, 2) + box('steel', L, 124, R - L, 26, 3, 1.6) + (narrow ? [484, 531, 578] : [504, 552, 600]).map(x => oval(['#ffffff', SLATE], x, 134, 14, 5, 1) + line(`M${x - 11} 134Q${x - 5} 129 ${x} 134T${x + 11} 134`, SLATE, 1.4)).join('') + box(['#dbeafe', '#3b82f6'], L + 2, 143, R - L - 4, 9, 0, 1) + line(`M${L + 2} 151${(narrow ? `l${pw} -7l${pw} 7` : 'l4 -7l4 7').repeat(pleats)}`, '#3b82f6', 0.8);
  right += fall([478, 502, 526, 550, 574, 598, 622].filter(x => x < R).map(x => go(x, 160, x, 194, AIR, 1.7)).join('')) + [500, narrow ? 590 : 602].map(x => go(x, 356, x, 392, AIR, 1.7)).join('');
  right += port(334, false) + pod(342, 238, 108, 100, 11);
  right += box(['#f8fafc', ''], L - 2, 240, 4, 96) + line(`M${L} 240V336`, '#94a3b8', 1.2, '3 3') + box('dark', L + 4, 342, 7, 56, 1, 1.2) + go(L + 22, 318, L + 22, 372, TEAL, 1.8);
  // 傳送手臂：晶圓水平移出晶圓盒
  const wy = 284.5;
  right += line(`M392 ${wy}H506`, TEAL, 4) + line(`M470 ${wy + 4}H530`, SLATE, 4.5) + line(`M530 ${wy + 4}V${wy + 14}H584V${wy + 26}H552V332`, SLATE, 6) + dot(['#ffffff', SLATE], 530, wy + 9, 5, 1.6) + dot(['#ffffff', SLATE], 584, wy + 20, 5, 1.6) + shape('steel', 'M538 328H566V404H538Z', 1.6) + go(470, 270, 516, 270, TEAL, 2.2);
  // 製程機台
  right += box('steel', R, 176, toolW, 228, 3, 2) + box(['#ffffff', SLATE], R - 3, 272, 14, 24, 1, 1.4) + at(dx, 0, box(['#ffffff', SLATE], 676, 214, 96, 96, 4, 1.6) + shape('steel', 'M694 214H754L746 230H702Z', 1.2) + shape(['#ede9fe', VIOLET], 'M694 240H754L760 268H688Z', 1) + oval('si', 724, 284, 36, 6, 1.4) + box('steel', 714, 290, 20, 20, 0, 1.2) + line('M766 176V162', SLATE, 2) + box(['#5eead4', TEAL], 762, 148, 8, 14, 2, 1.1));
  right += line(narrow ? 'M330 404H730' : 'M0 404H800', SLATE, 2)
    + T(552, 426, tx('自動開門與受控傳送示意', 'Automated Door &amp; Controlled Transfer'), INK2, 'middle', 600)
    + T(552, 112, tx('迷你環境示例：ISO 1；實際規格須驗證', 'Mini-Environment Example: ISO 1; Verify Specs'), '#115e59', 'middle', 700);
  return out + at(-330, 324, right) + T(W - 10, 30, tx('OHT 空中高速單軌', 'OHT Ceiling Monorail'), INK2, 'end', 600)
    + T(narrow ? 392 : 666, narrow ? 144 : 78, tx('OHT速度示例：300 m/min', 'OHT Example: 300 m/min'), BLUE, 'end', 700)
    + at(14, up, T(216, 228, '300mm FOUP', INK, 'start', 700) + TL(216, 246, tx('充氮 N₂ 氣密盒\n(25片裝)', 'N₂-Purged Pod\n(25 Wafers)'), INK2))
    + at(10, up, T(150, 426, tx('機台裝載埠', 'Equipment Load Port'), INK, 'middle', 700));
}

// narrow：手機直排用的 400 寬版，水與廢氣都是走到右邊、折回左邊再接下一列
function facility(tx, narrow = false) {
  const water = (x, y, w, h) => box('water', x, y, w, h, 0, 1.3), rand = rng(11);
  const ion = (x, y) => dot([GAS, WARM], x, y, 2.6, 0.7);
  const at = (dx, dy, art, s = 1) => narrow ? `<g transform="translate(${dx} ${dy})${s === 1 ? '' : ` scale(${s})`}">${art}</g>` : art;
  const pipe = (d, [fill, edge], w) => line(d, edge, w) + line(d, fill, w - 2.6);
  const toTool = tx('送至機台:\n18.2 MΩ·cm\n(@25°C)', 'To Tool:\n18.2 MΩ·cm\n(@25°C)');
  const G = narrow ? tx(398, 414) : 220, wrap = narrow ? '\n' : ''; // G：下半張（特氣與廢氣）的上緣
  let out = narrow ? PANEL(2, 2, 396, G - 10) + PANEL(2, G, 396, tx(418, 444)) : PANEL(8, 6, 784, 206) + PANEL(8, G, 784, 220);
  // 上排：水由左往右，經過一站少一種雜質
  const tubes = list => list.map(([a, b]) => box('water', a, 104, b - a, 16, 0, 1.3)).join('');
  if (narrow) out += pipe('M322 115.6H372Q380 115.6 380 124V208Q380 216 372 216H20Q12 216 12 224V286Q12 294 20 294H40', MAT.water, 17);
  // RO：半透膜擋下離子，濃水往下排
  let first = tubes([[20, 44], [158, 178]]) + water(44, 60, 114, 104) + shape(['#a5dcef', ''], 'M45 61H98V163H45Z') + box(['#5b7fa6', '#1e3a5f'], 97, 60, 9, 104, 0, 1.2) + Array.from({ length: 17 }, (_, i) => line(`M97 ${64 + i * 6}h9`, '#e0f2fe', 0.8)).join('')
    + Array.from({ length: 22 }, () => ion(50 + rand() * 40, 68 + rand() * 90)).join('') + ion(136, 84) + ion(144, 142) + [84, 112, 140].map(y => go(108, y, 130, y, AIR, 1.8)).join('') + go(66, 164, 66, 180, WARM, 2);
  // EDI：電場把離子拉向兩側電極，中間是離子交換樹脂
  first += water(178, 60, 110, 104) + box('dark', 178, 60, 110, 9, 0, 1.2) + box('dark', 178, 155, 110, 9, 0, 1.2) + line('M178 82H288M178 142H288', '#3b82f6', 2, '6 3')
    + Array.from({ length: 24 }, (_, i) => dot(['#fef3c7', '#b45309'], 186 + (i % 8) * 13 + (Math.floor(i / 8) % 2) * 5, 97 + Math.floor(i / 8) * 15, 5, 0.8)).join('') + [[200, 76], [236, 76], [218, 148], [262, 148]].map(([x, y]) => ion(x, y)).join('') + go(252, 98, 252, 74, VIOLET, 1.8) + go(224, 126, 224, 150, VIOLET, 1.8);
  out += at(-14, tx(-32, -18), first, 1.2);
  // UV：燈管照射，有機分子鏈斷成碎片
  const chain = (x, y) => line(`M${x} ${y}l7 -6l7 6l7 -6l7 6`, '#78716c', 2) + [0, 14, 28].map(k => dot(['#78716c', ''], x + k, y, 2.2)).join('') + [7, 21].map(k => dot(['#78716c', ''], x + k, y - 6, 2.2)).join('');
  out += at(-290, 182, tubes(narrow ? [[438, 464]] : [[288, 314], [438, 464]]) + water(314, 60, 124, 104) + box(['#ffffff', BLUE], 314, 104, 124, 16, 8, 1.4) + box(['#a5b4fc', '#4338ca'], 326, 108, 100, 8, 4, 1) + Array.from({ length: 8 }, (_, i) => line(`M${334 + i * 12} 100v-12M${334 + i * 12} 124v12`, '#4338ca', 1.4)).join('')
    + chain(320, 82) + chain(320, 154) + [[392, 78], [404, 72], [416, 82], [428, 74], [396, 146], [408, 156], [420, 148], [430, 156]].map(([x, y]) => dot(['#78716c', ''], x, y, 1.6)).join(''));
  // 送至機台：噴頭沖洗旋轉中的晶圓
  out += at(-376, 182, (narrow ? '' : tubes([[588, 660]])) + shape('water', 'M660 104H706Q720 104 720 118V128H704V120H660Z', 1.3) + `<g class="anim-liquid-flow">${line('M707 132V160M712 132V162M717 132V160', AIR, 1.8)}</g>` + shape('si', 'M656 172V177A56 12 0 0 0 768 177V172Z', 1.3) + oval('si', 712, 172, 56, 12, 1.3) + oval(['#cfeefa', AIR], 712, 171, 34, 6, 1) + box('steel', 706, 189, 12, 14, 0, 1.2));
  // 脫氣：中空纖維壁只讓氣體穿過，抽真空帶走氣泡
  out += at(-300, 182, water(464, 60, 124, 104) + [76, 98, 120, 142].map(y => box(['#ffffff', SLATE], 464, y, 124, 9, 0, 1.1) + line(`M466 ${y}H586M466 ${y + 9}H586`, SLATE, 1, '2 3')).join('')
    + Array.from({ length: 13 }, (_, i) => dot(['#ffffff', AIR], 472 + (i * 9.1), [68, 92, 114, 136, 157][i % 5], 2.4, 1)).join('') + [80.5, 102.5, 124.5, 146.5].map(y => go(530, y, 512, y, SLATE, 1.2)).join('') + go(488, 60, 488, 44, SLATE, 2));
  out += T(narrow ? 12 : 20, narrow ? 24 : 30, tx('超純水系統（UPW）', 'Ultrapure Water System (UPW)'), BLUE, 'start', 800, 15) + T(narrow ? tx(388, 12) : 782, narrow ? tx(24, 42) : 30, tx('TOC示例條件：&lt; 1 ppb', 'TOC Example Condition: &lt; 1 ppb'), INK2, narrow ? tx('end', 'start') : 'end')
    + T(narrow ? 210 : 166, narrow ? tx(188, 200) : 196, tx('1. RO 逆滲透 + EDI 電去離子', '1. Reverse Osmosis + EDI'), INK, 'middle', 700)
    + TL(narrow ? 86 : 376, narrow ? 366 : 186, tx('2. 185nm 紫外線 (UV)\nTOC 降解', '2. 185nm UV\nTOC Breakdown'), INK, 'middle', 700) + TL(narrow ? 226 : 526, narrow ? 366 : 186, tx('3. 脫氣示例：\nDO < 1 ppb', `3. Degassing ${wrap}Example:\nDO < 1 ppb`), INK, 'middle', 700)
    + (narrow ? TR(392, 241, toTool, '#115e59') : TL(784, 66, toTool, '#115e59', 'end', 700));
  // 下排：雙層管剖開，內管送特氣，外層抽負壓並接偵測器，漏氣不會跑到管外；外管一直包到機台側壁的法蘭
  const A = G + tx(56, 72) - 282; // 窄版第一列的下移量
  if (narrow) out += pipe(`M314 ${A + 346}H376Q384 ${A + 346} 384 ${A + 354}V${A + 414}Q384 ${A + 422} 376 ${A + 422}H32Q24 ${A + 422} 24 ${A + 430}V${A + 496}`, ['#fed7aa', WARM], 13);
  out += at(-14, A, box(['#dbe3ec', SLATE], 24, 286, 250, 72, 0, 1.8) + box(['#f8fafc', ''], 25, 293, 248, 58) + line('M24 293H274M24 351H274', SLATE, 1.2) + box(['#dbe3ec', SLATE], 24, 306, 250, 32, 0, 1.4) + box(['#fed7aa', WARM], 24, 311, 250, 22, 0, 1.1)
    + [[44, 96], [116, 168], [188, 240]].map(([a, b]) => go(a, 322, b, 322, WARM, 2.2)).join('') + [300, 344.5].map(y => [[122, 78], [190, 146], [258, 214]].map(([a, b]) => go(a, y, b, y, BLUE, 1.5)).join('')).join('')
    + box(['#f8fafc', SLATE], 38, 351, 14, 21, 0, 1.4) + box(['#ffffff', ''], 39.5, 349, 11, 6) + go(45, 352, 45, 370, BLUE, 1.6) + box('steel', 28, 372, 34, 12, 2, 1.4) + dot(['#5eead4', TEAL], 55, 378, 3, 1)
    // 製程機台
    + box('steel', 274, 282, 62, 84, 4, 1.8) + box('steel', 268, 283, 6, 78, 1, 1.4) + box(['#ede9fe', VIOLET], 282, 296, 46, 40, 3, 1.2) + oval('si', 305, 328, 16, 3.5, 1.1) + box('steel', 299, 332, 12, 16, 0, 1) + (narrow ? '' : box(['#fed7aa', WARM], 336, 340, 24, 12, 0, 1.1)));
  // 燃燒室與水洗室
  let last = box(['#fff7ed', SLATE], 360, 278, 88, 94, 4, 1.8) + `<g class="anim-heat">${shape(['#fdba74', WARM], 'M404 290Q428 322 422 344Q416 362 404 362Q392 362 386 344Q380 322 404 290Z', 1.4)}${shape(['#fef3c7', ''], 'M404 322Q414 340 411 350Q408 357 404 357Q400 357 397 350Q394 340 404 322Z')}</g>` + box('dark', 390, 362, 28, 6, 0, 1)
    + box(['#f0f9ff', SLATE], 458, 278, 88, 94, 4, 1.8) + box(['#fed7aa', WARM], 446, 296, 14, 12, 0, 1.1) + shape('water', 'M459 356H545V368Q545 371 542 371H462Q459 371 459 368Z', 1.1)
    + [480, 502, 524].map(x => box('dark', x - 5, 278, 10, 8, 0, 1) + `<g class="anim-liquid-flow">${line(`M${x} 290v10M${x - 6} 291l-5 10M${x + 6} 291l5 10M${x} 308v9M${x - 11} 310l-3 8M${x + 11} 310l3 8`, AIR, 1.7)}</g>`).join('') + box(['#e2e8f0', '#64748b'], 546, 336, 70, 12, 0, 1.1) + go(560, 342, 602, 342, SLATE, 1.8);
  // 填料塔：廢氣由下往上，鹼液由上往下噴，兩者逆向接觸
  last += shape(['#f8fafc', SLATE], 'M616 252Q616 236 658 236Q700 236 700 252V384H616Z', 1.8) + shape('water', 'M617 362H699V383H617Z', 1.1) + box(['#eef2f6', SLATE], 616, 286, 84, 42, 0, 1.2)
    + Array.from({ length: 24 }, (_, i) => dot(['#ffffff', '#64748b'], 623 + (i % 8) * 10, 294 + Math.floor(i / 8) * 13, 4.6, 1)).join('') + line('M628 258H688', AIR, 3) + [636, 658, 680].map(x => fall(line(`M${x} 262v10M${x - 5} 262l-4 9M${x + 5} 262l4 9`, AIR, 1.6))).join('')
    + [638, 678].map(x => go(x, 356, x, 334, SLATE, 1.8)).join('') + flow('M700 374H726V258H694', 692, 258, 180, AIR, 2.2) + dot(['#ffffff', AIR], 726, 316, 8, 1.8) + shape([AIR, ''], 'M722 321L726 310L730 321Z')
    + box(['#f8fafc', SLATE], 650, 226, 16, 12, 0, 1.4) + line('M651.5 238H664.5', '#f8fafc', 3) + go(658, 250, 658, 227, TEAL, 2);
  out += at(-350, A + 212, last);
  // 窄版的標題文字：機台那一段放在偵測器右邊，燃燒水洗的說明放在兩個腔體上方
  const [gx, gy] = narrow ? [58, A + 378] : [24, 404], [bx, by] = narrow ? [146, A + 447] : [452, 392], [sx, sy] = narrow ? [308, A + 614] : [676, 402];
  return out + T(narrow ? 12 : 20, G + 24, tx('特氣與廢氣處理系統', 'Specialty Gas &amp; Abatement'), RUST, 'start', 800, 15) + (narrow ? TL(12, G + 44, tx('雙層不銹鋼同軸管 · 燃燒／水洗示意；效率須驗證', 'Double-Walled Stainless Lines · \nBurn/Wet Example; Verify Efficiency'), INK2) : T(20, 266, tx('雙層不銹鋼同軸管 · 燃燒／水洗示意；效率須驗證', 'Double-Walled Stainless Lines · Burn/Wet Example; Verify Efficiency'), INK2))
    + T(gx, gy, tx('具危害特氣 (SiH₄, WF₆, Cl₂)', 'Hazardous Gases (SiH₄, WF₆, Cl₂)'), RUST, 'start', 700) + T(gx, gy + 19, tx('內管輸氣 · 外管負壓抽氣偵測', 'Inner Gas Line · Outer Vacuum Monitoring'), INK2)
    + T(bx, by, tx('局部燃燒式洗滌器（POU）', 'Point-of-Use Burn/Wet Scrubber'), RUST, 'middle', 700) + T(bx, by + 18, tx('PFC處理溫度示例：1400°C', 'PFC Treatment Example: 1400°C'), INK2, 'middle') + T(bx, by + 36, tx('水洗中和；排放須驗證', 'Wet Treatment; Verify Discharge'), INK2, 'middle')
    + T(sx, sy, tx('中央廢氣洗滌塔', 'Central Exhaust Scrubber'), '#115e59', 'middle', 700) + TL(sx, sy + tx(19, 16), tx('酸鹼排氣鹼液逆向噴淋中和', 'Countercurrent Alkaline\nSpray Neutralization'), INK2, 'middle', 500, 13, 15);
}

export function renderFabEnvironmentObject(container, lang = 'zh') {
  const t = TEXTS[lang] || TEXTS.zh;
  const tx = (zh, en) => lang === 'en' ? en : zh;
  let activeTab = 'cleanroom'; // 'cleanroom' | 'amhs' | 'facility'
  let isoClass = 1; // 1 to 6
  let laminarVelocity = 0.45; // 0.20 to 0.65 m/s

  function update() {
    let viewportHtml = '';
    let dashboardHtml = '';
    let footerNote = '';
    let controlsHtml = '';

    // 微粒濃度公式與理想換氣率教學示例；ISO完整分類表適用域未確認
    // C_n = 10^N * (0.1 / D)^2.08
    const c01Limit = Math.pow(10, isoClass); // 0.1 µm 微粒基準
    const c05Limit = Math.pow(10, isoClass) * Math.pow(0.1 / 0.5, 2.08); // 0.5 µm 公式示例；非已核實的分類限值
    const c05Display = c05Limit < 1 ? c05Limit.toFixed(2) : Math.round(c05Limit).toLocaleString();

    // 理想ACH = (v * 3600) / H；假設全面FFU覆蓋及示例淨高H = 3.0m
    const ceilingHeight = 3.0;
    const ach = Math.round((laminarVelocity * 3600) / ceilingHeight);
    const residenceTime = (ceilingHeight / laminarVelocity).toFixed(1);

    // 未校準壓差教學式 ΔP (Pa) = 8.0 + v * 32.0；非設計或實測規格
    const deltaP = (8.0 + laminarVelocity * 32.0).toFixed(1);

    // 教學區間標籤；原閾值保留，不據此診斷實際湍流或振動
    const isTurbulentRisk = laminarVelocity < 0.30;
    const isOptimalFlow = laminarVelocity >= 0.40 && laminarVelocity <= 0.50;
    let flowQuality = '';
    let flowColor = '';
    if (isTurbulentRisk) {
      flowQuality = lang === 'en' ? 'Example: low-speed band' : '教學示例：低風速區間';
      flowColor = '#ef4444';
    } else if (isOptimalFlow) {
      flowQuality = lang === 'en' ? 'Example: reference band' : '教學示例：參考區間內';
      flowColor = '#10b981';
    } else {
      flowQuality = lang === 'en' ? 'Example: outside reference band' : '教學示例：參考區間外';
      flowColor = '#f59e0b';
    }

    if (activeTab === 'cleanroom') {
      controlsHtml = `
        <div class="ch01-model-controls">
          <div>
            <div style="display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 4px;">
              <span style="color: #94a3b8; font-weight: 600;">${t.ch01_iso_slider}</span>
              <span style="color: #38bdf8; font-weight: 750; font-variant-numeric: tabular-nums;">${lang === 'en' ? `ISO Class ${isoClass}` : `ISO 第 ${isoClass} 級`}</span>
            </div>
            <input type="range" id="ch01IsoSlider" aria-label="${esc(t.ch01_iso_slider)}" aria-valuenow="${isoClass}" aria-valuetext="${lang === 'en' ? `ISO Class ${isoClass}` : `ISO 第 ${isoClass} 級`}" min="1" max="6" step="1" value="${isoClass}" style="width: 100%; accent-color: #0ea5e9; cursor: pointer;">
            <div style="display: flex; justify-content: space-between; font-size: 11px; color: #64748b; margin-top: 2px;">
              <span>${lang === 'en' ? "N = 1 (example)" : "N = 1（示例）"}</span>
              <span>${lang === 'en' ? "N = 3 (example)" : "N = 3（示例）"}</span>
              <span>${lang === 'en' ? "N = 6 (example)" : "N = 6（示例）"}</span>
            </div>
          </div>
          <div>
            <div style="display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 4px;">
              <span style="color: #94a3b8; font-weight: 600;">${t.ch01_velocity_slider}</span>
              <span style="color: #10b981; font-weight: 750; font-variant-numeric: tabular-nums;">${laminarVelocity.toFixed(2)} m/s</span>
            </div>
            <input type="range" id="ch01VelocitySlider" aria-label="${esc(t.ch01_velocity_slider)}" aria-valuenow="${laminarVelocity}" aria-valuetext="${laminarVelocity.toFixed(2)} m/s" min="0.20" max="0.65" step="0.05" value="${laminarVelocity}" style="width: 100%; accent-color: #10b981; cursor: pointer;">
            <div style="display: flex; justify-content: space-between; font-size: 11px; color: #64748b; margin-top: 2px;">
              <span>${lang === 'en' ? "0.20 m/s (low end)" : "0.20 m/s（低端）"}</span>
              <span>${lang === 'en' ? "0.45 m/s (reference)" : "0.45 m/s（參考）"}</span>
              <span>${lang === 'en' ? "0.65 m/s (high end)" : "0.65 m/s（高端）"}</span>
            </div>
          </div>
        </div>
      `;
    }

    if (activeTab === 'cleanroom') {
      const room = { isoClass, laminarVelocity, ach, residenceTime, deltaP, low: isTurbulentRisk, count: lang === 'en' ? `${c01Limit.toLocaleString()} particles/m³` : `${c01Limit.toLocaleString()} 顆/m³` };
      viewportHtml = `
        <svg viewBox="0 0 800 440" xmlns="http://www.w3.org/2000/svg" data-phone="0 0 400 476; =; 0 480 400 20" role="img" aria-label="${lang === 'en' ? 'Cleanroom airflow and particle teaching schematic' : '無塵室氣流與微粒教學示意'}">
          <g class="wide-only">${cleanroom(tx, room)}</g><g class="phone-only">${cleanroom(tx, room, true)}</g>
        </svg>
      `;

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label" style="text-transform:none">${t.ch01_cn_label}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">
            ${lang === 'en' ? `${c01Limit.toLocaleString()} particles/m³` : `${c01Limit.toLocaleString()} 顆/m³`}
          </div>
          <div class="eng-obj-metric-note">${lang === 'en' ? `N=${isoClass}; 0.5µm formula estimate: ${c05Display} particles/m³. ISO table applicability unverified.` : `N=${isoClass}；0.5µm公式估算：${c05Display} 顆/m³。ISO分類表適用組合未確認。`}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? `${t.ch01_ach_label} & Ideal Transit` : `${t.ch01_ach_label}與理想穿越時間`}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-teal);">
            ${lang === 'en' ? `${ach} changes/hr (${residenceTime}s)` : `${ach} 次/hr (${residenceTime}s)`}
          </div>
          <div class="eng-obj-metric-note">${lang === 'en' ? `Assumes 100% FFU coverage and H=3.0m. H/v=${residenceTime}s is ideal transit through H, not complete room-air replacement.` : `假設100%FFU覆蓋、H=3.0m；H/v=${residenceTime}s為理想穿越高度時間，非全室完全置換。`}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? `${t.ch01_dp_label} & Airflow State` : `${t.ch01_dp_label}與氣流狀態`}</div>
          <div class="eng-obj-metric-value" style="color: ${flowColor}; font-size: 13px; font-weight: 750;">
            +${deltaP} Pa (${flowQuality})
          </div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "ΔP=8+32v is uncalibrated. The example reference band is 0.40–0.50m/s, not a contamination or vibration diagnosis." : "ΔP=8+32v為未校準示例；參考風速區間0.40–0.50m/s，不判定實際污染或振動。"}</div>
        </div>
      `;

      footerNote = t.ch01_cleanroom_desc;
    } else if (activeTab === 'amhs') {
      viewportHtml = `
        <svg viewBox="0 0 800 440" xmlns="http://www.w3.org/2000/svg" data-phone="0 4 400 756" role="img" aria-label="${lang === 'en' ? 'OHT Skyrail and FOUP Automated Load Port Docking' : 'OHT 空中天車軌道與 FOUP 自動裝載埠對接'}">
          <g class="wide-only">${amhs(tx)}</g><g class="phone-only">${amhs(tx, true)}</g>
        </svg>
      `;

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch01_metric_oht_speed}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">300 m/min (5 m/s)</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "300m/min is a teaching condition; dispatch and collision-avoidance performance require equipment verification." : "300 m/min為教學速度條件；排程與避碰效能須依設備驗證"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "FOUP Capacity" : "FOUP 晶圓盒容量"}</div>
          <div class="eng-obj-metric-value">${lang === 'en' ? "25 × 300mm Wafers" : "25 片 300mm 晶圓"}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Enclosure and purge can reduce exposure; protection depends on equipment and operation." : "封閉與吹氣可降低暴露；保護效果依設備與操作條件"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Wafer Transfer Alignment Accuracy" : "晶圓傳送對位精度"}</div>
          <div class="eng-obj-metric-value">± 0.05 mm</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "±0.05mm is an uncalibrated alignment example; actual accuracy requires equipment-specific verification." : "±0.05mm為未校準定位示例；實際精度依設備與驗證"}</div>
        </div>
      `;

      footerNote = t.ch01_amhs_desc;
    } else if (activeTab === 'facility') {
      viewportHtml = `
        <svg viewBox="0 0 800 440" xmlns="http://www.w3.org/2000/svg" data-phone="0 0 400 ${tx(820, 862)}" role="img" aria-label="${lang === 'en' ? 'Fab Facilities Ultrapure Water and Specialty Gas Systems' : '廠務超純水與特殊氣體系統'}">
          <g class="wide-only">${facility(tx)}</g><g class="phone-only">${facility(tx, true)}</g>
        </svg>
      `;

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "UPW Resistivity" : "超純水電阻率"}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-teal);">18.2 MΩ·cm</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "18.2 MΩ·cm at 25°C is a teaching reference, not a supply-performance guarantee." : "25°C下18.2 MΩ·cm教學參考；非供水性能保證"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Total Organic Carbon (TOC)" : "總有機碳含量（TOC）"}</div>
          <div class="eng-obj-metric-value">&lt; 1 ppb</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "TOC <1ppb is an example condition; actual limits depend on process and measurement." : "TOC <1ppb為教學條件；實際限值依製程與量測"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Specialty Gas Piping Example" : "特氣管路示例"}</div>
          <div class="eng-obj-metric-value">${lang === 'en' ? "Double-Walled Coaxial" : "雙層同軸管路"}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Outer-line monitoring and protection require gas-, equipment- and site-specific verification." : "外管監測與防護須依氣體、設備及現場要求驗證"}</div>
        </div>
      `;

      footerNote = t.ch01_facility_desc;
    }

    renderEngineeringCard(container, `
      <section class="eng-obj-card" aria-labelledby="engObjCh01Title">
        <header class="eng-obj-header">
          <div class="eng-obj-badge-row">
            <span class="eng-obj-badge">${t.badge_prefix} · CH 01</span>
            <span class="eng-obj-status">${t.live_sim}</span>
          </div>
          <h2 class="eng-obj-title" id="engObjCh01Title">${t.ch01_title}</h2>
          <p class="eng-obj-subtitle">${t.ch01_sub}</p>
        </header>

        <div class="eng-obj-controls">
          <div class="eng-obj-tab-group" role="group" aria-label="${lang === 'en' ? 'Fab environment views' : '晶圓廠環境視圖'}">
            <button type="button" class="eng-obj-tab ${activeTab === 'cleanroom' ? 'is-active' : ''}" data-tab="cleanroom" aria-pressed="${activeTab === 'cleanroom'}">${t.ch01_tab_cleanroom}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'amhs' ? 'is-active' : ''}" data-tab="amhs" aria-pressed="${activeTab === 'amhs'}">${t.ch01_tab_amhs}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'facility' ? 'is-active' : ''}" data-tab="facility" aria-pressed="${activeTab === 'facility'}">${t.ch01_tab_facility}</button>
          </div>
          ${controlsHtml}
        </div>

        <div class="eng-obj-viewport">
          ${viewportHtml}
        </div>

        <div class="eng-obj-dashboard">
          ${dashboardHtml}
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? "Cleanroom, AMHS & Facility Examples" : "無塵室、AMHS與廠務示例"}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: var(--semi-teal);">${lang === 'en' ? 'ISO 1–3 · OHT/FOUP · 18.2 MΩ UPW' : 'ISO 1–3 · OHT/FOUP · 18.2 MΩ UPW'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? "ULPA, OHT/Stocker/EFEM, 18.2 MΩ·cm UPW, gas and abatement are teaching examples; equipment conditions are uncalibrated." : "ULPA、OHT/Stocker/EFEM、18.2 MΩ·cm UPW、特氣與廢氣處理為教學概覽；設備條件未校準"}</div>
          </div>
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? "Cleanroom & UPW Teaching Formulas" : "潔淨環境與UPW教學公式"}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #0284c7;">${lang === 'en' ? 'Cn = 10^N(0.1/D)^2.08 · 18.18 MΩ·cm' : 'Cn = 10^N(0.1/D)^2.08 · 18.18 MΩ·cm'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? "Particle-formula applicability is unverified; FOUP purge RH <1% is an example, not an oxidation-prevention guarantee." : "微粒公式適用域未確認；FOUP吹氣RH <1%為教學條件，不保證抑制氧化"}</div>
          </div>
                  <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Failure Diagnostics & OCAP' : '現場異常診斷與防呆'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #d97706;">${lang === 'en' ? 'AMC Haze · UPW Silica · VC-E Vib' : 'AMC 霧霾 · UPW 膠體矽 · VC-E 精密微振動'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? "AMC <1ppb, UPW colloidal silica and Sub-Fab vibration are diagnostic examples; site-specific thresholds and controls require verification." : "AMC <1ppb、UPW膠體矽及Sub-Fab振動為排查主題；閾值與控制效果依場域驗證"}</div>
          </div>
        </div>

        <footer class="eng-obj-footer-note">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
          <div>${footerNote}</div>
        </footer>
      </section>
    `, t);

    container.querySelectorAll('[data-tab]').forEach(btn => {
      bindEngineeringEvent(btn, 'click', () => {
        const restoreFocus = btn === btn.ownerDocument.activeElement;
        activeTab = btn.getAttribute('data-tab');
        update();
        if (restoreFocus) container.querySelector(`[data-tab="${activeTab}"]`)?.focus();
      });
    });

    const isoSlider = container.querySelector('#ch01IsoSlider');
    if (isoSlider) {
      bindEngineeringEvent(isoSlider, 'input', (e) => {
        const restoreFocus = e.target === e.target.ownerDocument.activeElement;
        isoClass = parseInt(e.target.value, 10);
        update();
        if (restoreFocus) container.querySelector('#ch01IsoSlider')?.focus();
      });
    }

    const velocitySlider = container.querySelector('#ch01VelocitySlider');
    if (velocitySlider) {
      bindEngineeringEvent(velocitySlider, 'input', (e) => {
        const restoreFocus = e.target === e.target.ownerDocument.activeElement;
        laminarVelocity = parseFloat(e.target.value);
        update();
        if (restoreFocus) container.querySelector('#ch01VelocitySlider')?.focus();
      });
    }
  }

  update();
}

/**
 * ══════════════════════════════════════════════════════════════════════════════
 * 18. Ch 02 固態物理基礎、PN 接面空乏區與 MOSFET 強反轉層模型 (Solid State Physics)
 * ══════════════════════════════════════════════════════════════════════════════
 */
export { renderFabEnvironmentObject as render };
