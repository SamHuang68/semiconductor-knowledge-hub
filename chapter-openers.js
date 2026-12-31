/**
 * chapter-openers.js
 * 章節開頭右側的圖，28 篇各一張。第 3–10 章放大首頁長卷裡自己那一站；其餘 20 篇在這裡各畫一景。
 * 畫布寬 600，地面（矽表面、無塵室地板或桌面）在 y=520，材料色與長卷相同。全部是教學示意，未按比例，圖裡不放文字與數字。
 * 「部」頁的章節卡片用同一批圖（partSceneSvg）。只在開啟章節或「部」頁時下載，首頁不載入。
 */
import { M, S, r, p, c, rng, DEFS, sand, st } from './wafer-scroll.js';

const CU = 'url(#waferScroll-cu)';
const BAD = '#ee8b7a', BAD_L = '#b42318', OK = '#a9dcbd', GOLD = '#ffcf4a';
const GREY = 'var(--opener-tool, #dfe6ed)';
const PAPER = 'var(--opener-paper, #ffffff)';
const PANEL = 'var(--opener-panel, #eef3f8)';
const FRAME = 'var(--opener-frame, #c3ced9)';
const STRUT = 'var(--opener-strut, #aebccb)';
const SUIT = 'var(--opener-suit, #fbfdff)';
const GLASS = 'var(--opener-glass, #d6ebfb)';
const RIM = 'var(--opener-wafer-rim, #eef2f6)';
const line = (d, s, w = 1.6, o = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" ${o}/>`;
const oval = (x, y, a, b, f, s, o = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"${s ? ` stroke="${s}" stroke-width="1.6"` : ''} ${o}/>`;
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const move = (x, y, k, g) => `<g transform="translate(${x} ${y}) scale(${k})">${g}</g>`;
const DASH = 'stroke-dasharray="3 7" stroke-linecap="round"';
/** 往下的小箭頭 */
const down = (x, y, h, s, w = 1.6) => line(`M${x} ${y}v${h}m-5 -8l5 8l5 -8`, s, w);

/** 正面看的晶圓：只畫完整的晶粒；paint(欄, 列) 回傳填色與加畫的記號 */
function waferFace(cx, cy, R, w, h, paint, rim = RIM) {
  let g = c(cx, cy, R, rim, M.siL) + c(cx, cy, R - 5, 'none', FRAME);
  const nx = Math.ceil(R / w), ny = Math.ceil(R / h);
  for (let j = -ny; j < ny; j++) for (let i = -nx; i < nx; i++) {
    const x = i * w, y = j * h;
    if (Math.max(Math.hypot(x, y), Math.hypot(x + w, y), Math.hypot(x, y + h), Math.hypot(x + w, y + h)) > R - 8) continue;
    const [f, mark = ''] = paint(i, j);
    g += r(cx + x + 1.2, cy + y + 1.2, w - 2.4, h - 2.4, f, '', 'rx="1.5"') + (mark && move(cx + x + w / 2, cy + y + h / 2, 1, mark));
  }
  return g + p(`M${cx - 5} ${cy + R}l5 -7l5 7z`, M.siL); // 定位缺口
}

/** 晶圓傳送盒：寬 80、高 72，左上角在 (x, y) */
const foup = (x, y, body = '#fbd9a5', edge = '#9a5b12') => r(x + 28, y - 9, 24, 9, PANEL, M.siL) + r(x + 18, y - 2, 44, 5, FRAME, M.siL)
  + r(x, y, 80, 72, body, edge, 'rx="7"') + r(x + 10, y + 10, 60, 52, PAPER, edge, 'rx="3"')
  + range(6, i => line(`M${x + 13} ${y + 17 + i * 7.6}h54`, M.siL, 2.4));

/** 機台：正面有觀察窗與螢幕，頂上是警示燈塔；lit 是亮的那一顆（0 紅、1 黃、2 綠） */
function tool(x, w, h, lit, glass = GLASS) {
  const y = S - h, t = x + w - 26, lamp = [['#f6c7bf', BAD_L], ['#fbe6b0', M.resL], ['#c9ead6', M.nitL]];
  return line(`M${t} ${y}v-14`, M.siL, 3) + lamp.map(([f, s], i) => r(t - 7, y - 56 + i * 14, 14, 14, i === lit ? s : f, s)).join('')
    + r(x, y, w, h, GREY, M.siL, 'rx="5"') + r(x, y, w, 20, FRAME, M.siL, 'rx="5"')
    + r(x + 14, y + 34, w - 72, h * .34, glass, M.oxL, 'rx="4"') + line(`M${x + 24} ${y + 34 + h * .26}L${x + 24 + h * .18} ${y + 42}`, PAPER, 5, 'opacity=".8" stroke-linecap="round"')
    + r(x + w - 46, y + 34, 34, 26, M.ink, M.siL, 'rx="2"') + line(`M${x + w - 40} ${y + 52}l6 -7l6 4l8 -9`, '#7fe0a8', 2)
    + range(3, i => line(`M${x + 16} ${S - 26 + i * 7}h${w - 32}`, STRUT, 2.2));
}

/** 穿無塵衣的人，高約 178；腳底中心在 (x, S)；look 是朝向（1 右、-1 左） */
const person = (x, look) => `<g transform="translate(${x} ${S}) scale(${look} 1)">`
  + p('M-20 0V-14C-20 -40 -24 -70 -24 -96C-24 -122 -12 -130 0 -130S26 -122 26 -96C26 -70 22 -40 20 -14V0H4V-52H-4V0Z', SUIT, M.siL)
  + line('M1 -128V-56M-22 -60H24', FRAME)
  + line('M10 -108L26 -82L50 -74', M.siL, 18, 'stroke-linecap="round" stroke-linejoin="round"') + line('M10 -108L26 -82L50 -74', SUIT, 14.8, 'stroke-linecap="round" stroke-linejoin="round"') + c(56, -72, 7, '#9fc4e8', M.oxL)
  + p('M-19 -146C-19 -170 -8 -178 4 -178S25 -168 25 -148C25 -132 16 -126 4 -126S-19 -130 -19 -146Z', SUIT, M.siL)
  + p('M2 -160H25C26 -154 26 -150 25 -146H2Z', GLASS, M.oxL) + p('M6 -146H25C24 -134 18 -128 8 -130Z', PANEL, M.siL)
  + p('M-22 0H-2V-9H-20Z', FRAME, M.siL) + p('M2 0H26C25 -7 20 -9 14 -9H2Z', FRAME, M.siL) + '</g>';

const tick = `<path d="M-6 0l4 5l8 -10" fill="none" stroke="${M.nitL}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
const cross = `<path d="M-5 -5L5 5M5 -5L-5 5" fill="none" stroke="${BAD_L}" stroke-width="2.6" stroke-linecap="round"/>`;

/** 石英砂堆：寬 132，左緣在 x=0 */
function sandPile() {
  const n = rng(41); let g = '';
  for (let i = 0; i < 230; i++) { const x = n() * 132, top = 74 * Math.sin(Math.PI * x / 132) ** 1.3; g += c(x.toFixed(1), (S - n() * top).toFixed(1), (2.4 + n() * 3.4).toFixed(1), ['#e9d3a0', '#d9b877', '#f4e6c3', '#c9a567'][i % 4]); }
  return g;
}

const SCENES = {
  // 一顆晶片的一生：設計圖與石英砂、晶棒、晶圓、切下的晶粒、封裝
  ch00: () => {
    return r(16, 196, 104, 104, PAPER, M.dopL, 'rx="3"') + [[24, 204, 42, 38, M.hk], [70, 204, 42, 22, M.ox], [70, 230, 42, 34, M.nit], [24, 246, 42, 18, M.res], [24, 268, 60, 24, M.ox], [88, 268, 24, 24, M.poly]].map(([x, y, w, h, f]) => r(x, y, w, h, f, M.dopL, 'opacity=".85"')).join('')
      + line('M126 232C180 128 318 126 353 262', M.dopL, 2.2, DASH) + line('M343 253l9 10l3 -13', M.dopL, 2.2)
      + sandPile() + move(111, S * .2, .8, st[0](0))
      + waferFace(368, S - 114, 114, 18, 18, (i, j) => i === 3 && j === -2 ? [M.cu] : [['#f7b9cb', '#fbdc92', '#bfe6b4', '#a8d8ef', '#c3bdf2'][Math.min(4, Math.max(0, Math.floor((i + 6) / 2.4)))]])
      + line('M432 372C450 316 500 290 534 330', M.cuL, 2.2, DASH) + line('M523 326l12 6l0 -13', M.cuL, 2.2) + r(512, 338, 48, 48, M.cu, M.cuL, 'rx="2"') + r(520, 346, 32, 32, '#f9d3b3', M.cuL) + down(536, 398, 38, M.cuL, 2.2)
      + range(6, i => c(494 + i * 17, S - 8, 7.4, FRAME, M.siL)) + r(482, S - 32, 110, 17, M.org, '#2f6d3a') + r(494, S - 64, 86, 32, '#4a5868', M.mgL, 'rx="3"') + c(504, S - 54, 3.4, FRAME);
  },

  // 無塵室：天花板送風、天車吊著傳送盒、機台與人、有孔的高架地板
  ch01: () => range(6, i => r(i * 101, 128, 95, 26, PANEL, M.siL) + range(9, k => line(`M${i * 101 + 9 + k * 9.6} 133v16`, '#9fb6cc', 2)))
    + [34, 92, 226, 262, 298, 462, 512].map((x, i) => down(x, 206 + i % 2 * 12, [62, 50, 96, 84, 96, 40, 34][i], '#5b97d6')).join('')
    + [58, 300, 542].map(x => r(x - 3, 154, 6, 34, STRUT, M.siL)).join('') + r(-6, 186, 612, 11, M.siL, M.siL)
    + r(338, 197, 82, 30, '#f8c63d', M.resL, 'rx="4"') + [352, 406].map(x => c(x, 197, 5, M.ink)).join('') + line('M364 227V280M394 227V280', M.ink, 2) + r(357, 278, 44, 9, '#f8c63d', M.resL, 'rx="2"') + move(344, 294, .88, foup(0, 0)) + r(346, S - 56, 78, 8, STRUT, M.siL) + r(404, S - 48, 10, 48, FRAME, M.siL) + down(379, 374, 54, M.resL, 2.2)
    + tool(6, 196, 206, 2, '#ffe9a8') + tool(424, 176, 236, 2) + r(196, S - 56, 62, 8, STRUT, M.siL) + r(204, S - 48, 10, 48, FRAME, M.siL) + move(191, S - 122, .88, foup(0, 0))
    + person(302, -1)
    + range(10, i => r(i * 61 - 4, S, 58, 13, PANEL, M.siL) + range(4, k => r(i * 61 + 4 + k * 12, S + 4, 7, 5, M.siL)) + r(i * 61 + 22, S + 13, 7, 100, M.siL, M.siL))
    + [66, 250, 434].map(x => line(`M${x} ${S + 26}c0 34 12 50 46 50m-9 -6l9 6l-9 6`, '#2f6fc0', 2)).join(''),

  // 電晶體：閘極加正電，通道裡的電子從源極流到汲極
  ch02: () => {
    const minus = (x, y, k = 1) => c(x, y, 7 * k, PAPER, M.dopL) + line(`M${x - 3.4 * k} ${y}h${6.8 * k}`, M.dopL, 1.8);
    let dots = ''; for (let x = 12; x < 600; x += 22) dots += `M${x} ${S + 104}h.01`;
    return line(dots, M.siL, 3, 'stroke-linecap="round" opacity=".6"')
      + r(-6, S, 44, 92, M.ox, M.oxL) + r(562, S, 44, 92, M.ox, M.oxL)
      + p(`M38 ${S}H232C236 ${S + 44} 214 ${S + 78} 168 ${S + 78}H38Z`, M.dop, M.dopL) + p(`M562 ${S}H368C364 ${S + 44} 386 ${S + 78} 432 ${S + 78}H562Z`, M.dop, M.dopL)
      + r(226, S, 148, 16, '#cfe2f8', M.dopL) + [[62, 24], [94, 56], [146, 58], [128, 20], [184, 48], [414, 48], [470, 18], [454, 58], [506, 56], [536, 24]].map(([x, y]) => minus(x, S + y)).join('')
      + line(`M120 ${S + 40}C176 ${S + 40} 190 ${S + 8} 236 ${S + 8}H364C410 ${S + 8} 424 ${S + 40} 474 ${S + 40}m-11 -7l11 7l-11 7`, PAPER, 2.8)
      + [246, 273, 300, 327, 354].map(x => minus(x, S + 8, .72)).join('')
      + r(-6, S - 214, 612, 214, M.ulk, '#7f9cc4', 'opacity=".72"')
      + r(222, S - 10, 156, 10, M.ox, M.oxL) + r(222, S - 142, 156, 132, M.poly, M.polyL)
      + p(`M222 ${S}V${S - 138}C200 ${S - 116} 190 ${S - 60} 188 ${S}Z`, M.nit, M.nitL) + p(`M378 ${S}V${S - 138}C400 ${S - 116} 410 ${S - 60} 412 ${S}Z`, M.nit, M.nitL)
      + [250, 283, 317, 350].map(x => line(`M${x - 8} ${S - 56}h16M${x} ${S - 64}v16`, PAPER, 4, 'stroke-linecap="round"') + down(x, S - 40, 24, PAPER, 2.4)).join('')
      + [112, 488].map(x => r(x - 17, S - 214, 34, 214, M.w, M.wL)).join('') + r(284, S - 214, 32, 72, M.w, M.wL)
      + [[-6, 186], [238, 124], [420, 186]].map(([x, w]) => r(x, S - 252, w, 38, CU, M.cuL)).join('')
      + line('M112 150V268', M.dopL, 2.4) + line('M488 268V150', M.dopL, 2.4) + line('M300 212V268', M.polyL, 2.4) + c(112, 146, 7, PAPER, M.dopL) + c(488, 146, 7, PAPER, M.dopL) + c(300, 204, 8, M.poly, M.polyL)
      + line('M104 172v34m-6 -10l6 10l6 -10', M.dopL, 2) + line('M496 206v-34m-6 10l6 -10l6 10', M.dopL, 2);
  },

  // 整條流程：同一顆電晶體走五步，每一步都蓋在前一步上面
  ch11: () => {
    const slice = k => { const x = k * 120, X = v => x + v; let g = r(x, S, 19, 72, M.ox, M.oxL) + r(X(101), S, 19, 72, M.ox, M.oxL);
      if (k > 1) g += p(`M${X(19)} ${S}H${X(50)}C${X(50)} ${S + 24} ${X(42)} ${S + 36} ${X(19)} ${S + 36}Z`, M.dop, M.dopL) + p(`M${X(101)} ${S}H${X(70)}C${X(70)} ${S + 24} ${X(78)} ${S + 36} ${X(101)} ${S + 36}Z`, M.dop, M.dopL);
      const h = [0, 0, 82, 166, 350][k];
      if (h) g += r(x, S - h, 120, h, M.ulk, '#7f9cc4');
      if (k > 0) g += r(X(47), S - 5, 26, 5, M.ox, M.oxL) + r(X(47), S - 66, 26, 61, M.poly, M.polyL);
      if (k > 1) g += p(`M${X(47)} ${S}V${S - 62}C${X(40)} ${S - 50} ${X(38)} ${S - 24} ${X(37)} ${S}Z`, M.nit, M.nitL) + p(`M${X(73)} ${S}V${S - 62}C${X(80)} ${S - 50} ${X(82)} ${S - 24} ${X(83)} ${S}Z`, M.nit, M.nitL);
      if (k > 2) g += [28, 92].map(v => r(X(v - 6), S - 132, 12, 132, M.w, M.wL)).join('') + r(X(54), S - 132, 12, 66, M.w, M.wL) + [[12, 32], [48, 24], [78, 32]].map(([v, w]) => r(X(v), S - 166, w, 34, CU, M.cuL)).join('');
      if (k > 3) g += line(`M${x} ${S - 166}H${X(120)}M${x} ${S - 232}H${X(120)}M${x} ${S - 296}H${X(120)}`, M.nitL, 1.4, 'opacity=".6"') + r(X(22), S - 190, 13, 24, CU, M.cuL) + r(X(86), S - 190, 13, 24, CU, M.cuL) + r(X(10), S - 232, 46, 42, CU, M.cuL) + r(X(68), S - 232, 44, 42, CU, M.cuL)
        + r(X(82), S - 256, 17, 24, CU, M.cuL) + r(X(10), S - 296, 100, 40, CU, M.cuL) + r(x, S - 350, 120, 26, M.nit, M.nitL) + r(X(36), S - 350, 48, 54, CU, M.cuL);
      return g; };
    const hop = (x1, y1, x2, y2) => line(`M${x1} ${y1}C${x1 + 10} ${y1 - 58} ${x2 - 22} ${y2 - 52} ${x2} ${y2}m-11 -9l11 9l4 -14`, M.polyL, 2.4);
    return range(5, slice) + hop(60, S - 16, 172, S - 80) + hop(184, S - 80, 292, S - 96) + hop(306, S - 96, 408, S - 180) + line(`M424 ${S - 180}C420 ${S - 300} 446 ${S - 386} 506 ${S - 360}m-15 1l15 -1l-6 -13`, M.polyL, 2.4);
  },

  // 從平面到立體：垂直電流方向切開，閘極包住通道的面數從一面、三面到四面
  ch12: () => {
    const live = d => line(d, '#e0452b', 4, 'stroke-linejoin="round"');
    const gate = (x, w, h) => r(x, S - h, w, h, M.mg, M.mgL) + r(x, S - h - 16, w, 16, M.nit, M.nitL) + r(x + w / 2 - 17, S - h - 58, 34, 58, M.w, M.wL) + r(x + 14, S - h - 90, w - 28, 32, CU, M.cuL);
    const sti = (x, w) => r(x, S, w, 78, M.ox, M.oxL);
    return sti(4, 42) + sti(140, 42) + gate(4, 178, 74) + r(4, S - 9, 178, 9, M.hk, M.hkL) + live(`M47 ${S + 3}H139`)
      + sti(208, 34) + sti(266, 30) + sti(320, 30) + sti(374, 22) + gate(208, 188, 160)
      + r(208, S - 8, 188, 8, M.hk, M.hkL)
      + [242, 296, 350].map(x => p(`M${x - 8} ${S - 6}V${S - 118}a10 10 0 0 1 10 -10h20a10 10 0 0 1 10 10V${S - 6}`, M.hk, M.hkL) + p(`M${x} ${S + 78}V${S - 114}a6 6 0 0 1 6 -6h12a6 6 0 0 1 6 6V${S + 78}`, M.si) + live(`M${x} ${S - 3}V${S - 114}a6 6 0 0 1 6 -6h12a6 6 0 0 1 6 6V${S - 3}`)).join('')
      + sti(422, 38) + sti(556, 40) + gate(422, 174, 246) + r(422, S - 9, 174, 9, M.hk, M.hkL)
      + [S - 72, S - 142, S - 212].map(y => r(448, y - 9, 122, 48, M.hk, M.hkL, 'rx="13"') + r(458, y + 1, 102, 28, M.si, '', 'rx="6"') + `<rect x="458" y="${y + 1}" width="102" height="28" rx="6" fill="none" stroke="#e0452b" stroke-width="4"/>`).join('');
  },

  // 三種記憶體：DRAM 的電容、3D NAND 的樓層、HBM 的堆疊
  ch13: () => {
    const cell = x => r(x - 21, S - 306, 42, 214, M.hk, M.hkL, 'rx="10"') + r(x - 14, S - 299, 28, 207, M.mg, M.mgL, 'rx="7"') + r(x - 9, S - 92, 18, 92, M.poly, M.polyL);
    const wl = x => r(x - 13, S - 1, 26, 74, M.ox, M.oxL, 'rx="6"') + r(x - 8, S + 22, 16, 45, M.w, M.wL, 'rx="4"');
    let nand = ''; for (let i = 0; i < 17; i++) nand += r(204, S - 16 - i * 16, 190 - Math.floor(i / 2) * 13, 16, i % 2 ? M.w : M.ox, i % 2 ? M.wL : M.oxL);
    return r(-6, S, 18, 92, M.ox, M.oxL) + r(172, S, 18, 92, M.ox, M.oxL) + p(`M12 ${S}H172V${S + 40}H12Z`, M.dop, M.dopL) + wl(64) + wl(120)
      + r(-2, S - 330, 188, 238, FRAME, M.mgL, 'rx="4"') + r(-2, S - 92, 188, 92, M.ulk, '#7f9cc4') + cell(36) + cell(148) + r(83, S - 40, 18, 40, M.poly, M.polyL) + r(72, S - 64, 40, 24, CU, M.cuL)
      + nand + [222, 247, 272].map(x => r(x - 10, S - 300, 20, 300, M.hk, M.hkL) + r(x - 5.5, S - 300, 11, 312, '#fbe3ef', M.polyL) + r(x - 8, S - 326, 16, 26, CU, M.cuL)).join('')
      + [1, 3, 5, 7, 9, 11, 13, 15].map(i => r(394 - Math.floor(i / 2) * 13 - 10, S - 350, 7, 350 - 16 - i * 16, M.w, M.wL)).join('')
      + [430, 452, 474, 496, 518, 540, 562, 584].map(x => c(x, S - 9, 8, FRAME, M.siL)).join('') + r(416, S - 48, 182, 30, '#8aa6cc', M.dopL)
      + range(8, i => r(428, S - 82 - i * 33, 158, 25, i % 2 ? '#b9e0c8' : OK, M.nitL)) + [446, 466.4, 486.8, 507.2, 527.6, 548, 568.4].map(x => r(x - 2, S - 288, 4, 270, CU, M.cuL) + range(8, i => c(x, S - 53 - i * 33, 4.6, PANEL, M.siL))).join('');
  },

  // 「幾奈米」：卡尺量的是閘極間距與金屬間距，不是名稱裡的數字
  ch14: () => {
    const span = (a, b, y, up) => line(`M${a} ${y}H${b}m-11 -6l11 6l-11 6M${a} ${y}m11 -6l-11 6l11 6`, '#e0452b', 2.6) + [a, b].map(x => line(`M${x} ${y - 9}V${up}`, '#e0452b', 1.6, 'stroke-dasharray="5 4"')).join('');
    return r(-6, S - 176, 612, 176, M.ulk, '#7f9cc4', 'opacity=".72"')
      + [0, 1, 2, 3, 4, 5].map(i => p(`M${i * 108 - 12} ${S}H${i * 108 + 72}C${i * 108 + 68} ${S + 32} ${i * 108 + 52} ${S + 46} ${i * 108 + 30} ${S + 46}S${i * 108 - 8} ${S + 32} ${i * 108 - 12} ${S}Z`, M.dop, M.dopL)).join('')
      + [0, 1, 2, 3, 4].map(i => { const x = 84 + i * 108; return p(`M${x - 28} ${S}V${S - 70}L${x - 14} ${S - 104}H${x + 14}L${x + 28} ${S - 70}V${S}Z`, M.nit, M.nitL) + r(x - 15, S - 100, 30, 100, M.hk, M.hkL) + r(x - 9, S - 100, 18, 93, M.mg, M.mgL); }).join('')
      + range(6, i => r(i * 108 + 20, S - 132, 20, 132, M.w, M.wL)) + range(12, i => r(i * 54 - 38, S - 176, 28, 44, CU, M.cuL))
      + p('M40 150H566V190H40Z', PANEL, M.siL) + range(50, i => line(`M${54 + i * 10} 190v${i % 5 ? -9 : -17}`, M.siL, 1.4))
      + p(`M40 150H84V${S - 190}L60 ${S - 214}L40 ${S - 270}Z`, FRAME, M.siL) + p(`M138 142H246V198H178L162 ${S - 270}L138 ${S - 190}Z`, M.si, M.siL) + range(10, i => line(`M${152 + i * 9} 198v-9`, M.ink, 1.4)) + c(224, 158, 6, PANEL, M.siL)
      + span(84, 138, S - 200, S - 176) + span(300, 408, S + 72, S - 98);
  },

  // 工廠的眼睛：左邊是電子束與偵測器，右邊是光學膜厚量測
  ch15: () => p('M62 128H158V262L128 318H92L62 262Z', GREY, M.siL) + [150, 206].map(y => r(72, y, 26, 24, CU, M.cuL) + r(122, y, 26, 24, CU, M.cuL)).join('') + r(90, 254, 40, 12, M.mg, M.mgL)
    + line(`M110 128V${S - 78}`, '#2f6fc0', 3) + p(`M106 318L108 ${S - 78}H112L114 318Z`, '#7fb2ee', '', 'opacity=".55"')
    + range(7, i => r(6 + i * 34, S - 76, 18, 76, M.si, M.siL)) + r(110 - 2, S - 80, 18, 6, '#e0452b')
    + [[150, 392, 206, 352], [142, 372, 186, 326], [158, 412, 216, 382]].map(([a, b, x, y], i) => line(`M118 ${S - 82}Q${a} ${b} ${x} ${y}`, M.nitL, 2, DASH) + c(x, y, 4.4, '#d5f2e0', M.nitL)).join('') + `<g transform="rotate(-38 226 330)">${r(204, 312, 60, 34, M.nit, M.nitL, 'rx="4"') + r(198, 316, 8, 26, PANEL, M.nitL)}</g>`
    + r(262, S - 24, 344, 24, M.ox, M.oxL) + r(262, S - 44, 344, 20, M.nit, M.nitL) + r(262, S - 62, 344, 18, M.poly, M.polyL)
    + p(`M318 236L344 220L436 ${S - 62}H416Z`, 'url(#waferScroll-beam)') + p(`M416 ${S - 62}H436L556 246L512 214Z`, 'url(#waferScroll-rainbow)', '', 'opacity=".85"')
    + line(`M426 ${S - 62}L435 ${S - 24}L444 ${S - 62}L548 ${S - 281}`, M.resL, 2) + line(`M426 ${S - 62}V${S - 200}`, M.siL, 1.6, 'stroke-dasharray="6 5"')
    + `<g transform="rotate(-32 318 196)">${r(292, 150, 54, 78, '#4a5868', M.mgL, 'rx="6"') + r(300, 228, 38, 12, GOLD, M.resL)}</g><g transform="rotate(33 546 196)">${r(514, 150, 66, 70, GREY, M.siL, 'rx="6"') + r(520, 220, 54, 14, M.ink, M.siL) + range(6, i => r(525 + i * 8, 168 + [26, 14, 4, 10, 20, 30][i], 5, [16, 28, 38, 32, 22, 12][i], ['#f59ab5', '#f7b26a', '#f8d568', '#8fdcb0', '#8db8f4', '#b9a3f2'][i]))}</g>`,

  // 良率：從晶圓圖找出聚集的壞晶粒，再切開看是哪裡出了問題
  ch16: () => {
    const bad = new Set(['3,-4', '4,-4', '4,-3', '5,-3', '5,-2', '4,-2', '5,-1', '3,-3', '-4,2', '1,4', '-2,-5']);
    return waferFace(196, S - 184, 184, 26, 26, (i, j) => bad.has(i + ',' + j) ? [BAD, cross] : [(i * 7 + j * 5) % 3 ? OK : '#bfe6cd'])
      + p('M352 284L425 200V388L352 310Z', PAPER, '', 'opacity=".55"') + line('M352 284L425 200M352 310L425 388', M.siL, 1.6) + r(325, 283, 28, 28, 'none', BAD_L, 'rx="2" stroke-width="3"')
      + line('M538 384L582 470', M.mgL, 17, 'stroke-linecap="round"') + line('M538 384L582 470', STRUT, 11, 'stroke-linecap="round"')
      + '<g transform="translate(-8 0)">' + c(494, 294, 112, PANEL, M.mgL) + `<clipPath id="waferScroll-lens"><circle cx="494" cy="294" r="100"/></clipPath><g clip-path="url(#waferScroll-lens)">`
      + r(390, 190, 210, 210, M.ulk) + line('M390 256H600M390 338H600', M.nitL, 2, 'opacity=".7"') + r(384, 206, 134, 50, CU, M.cuL) + r(548, 206, 60, 50, CU, M.cuL) + r(384, 338, 60, 60, CU, M.cuL) + r(470, 338, 134, 60, CU, M.cuL)
      + p('M478 256H514L508 338H484Z', CU, M.cuL) + p('M489 280C494 270 503 273 505 284C507 298 503 314 496 314C488 313 485 292 489 280Z', PAPER, BAD_L, 'stroke-width="2.6"') + p('M560 256H596L590 338H566Z', CU, M.cuL)
      + '</g>' + c(494, 294, 100, 'none', M.siL) + line('M424 246A84 84 0 0 1 470 214', PAPER, 6, 'stroke-linecap="round" opacity=".9"') + line('M534 266L514 284m1 -13v13h13', BAD_L, 3) + '</g>';
  },

  // 管制圖：每一批量一個點，有一點超出界限，調整後回到中線附近
  ch17: () => {
    const ys = [296, 270, 306, 282, 262, 300, 172, 268, 292, 280], X = i => 34 + i * 47;
    return r(-6, 212, 612, 144, PAPER, '', 'opacity=".6"') + line('M-6 212H606M-6 356H606', '#c2410c', 2.4, 'stroke-dasharray="10 7"') + line('M-6 284H606', M.siL, 2)
      + p('M494 192' + range(47, i => `L${(494 + 92 * Math.exp(-0.5 * ((i * 4 - 92) / 24) ** 2)).toFixed(1)} ${192 + i * 4}`) + 'Z', M.nit, M.nitL) + line('M494 192V376', M.siL, 1.6)
      + ys.map((y, i) => line(`M${X(i)} ${S - 40}V${y + 9}`, i === 6 ? BAD_L : M.siL, 1.6, 'stroke-dasharray="3 6"') + oval(X(i), S - 9, 20, 6, 'url(#waferScroll-ing)', M.siL) + oval(X(i), S - 20, 20, 6, 'url(#waferScroll-ing)', M.siL) + oval(X(i), S - 31, 20, 6, i === 6 ? BAD : ['#a8d8ef', '#bfe6b4', '#c3bdf2'][i % 3], i === 6 ? BAD_L : M.siL)).join('')
      + line('M' + ys.map((y, i) => `${X(i)} ${y}`).join('L'), M.dopL, 3, 'stroke-linejoin="round"') + ys.map((y, i) => c(X(i), y, i === 6 ? 10 : 7.5, i === 6 ? BAD : PAPER, i === 6 ? BAD_L : M.dopL, 'stroke-width="2.6"')).join('') + c(X(6), 172, 19, 'none', BAD_L, 'stroke-width="2.4"')
      + line(`M${X(6) + 24} 164C${X(7) + 6} 158 ${X(7) + 16} 196 ${X(7) + 8} 246m-8 -11l8 11l9 -10`, M.nitL, 2.6);
  },

  // 出事時：燈號轉紅、批次擋下，再判定放行、重工或報廢
  ch18: () => {
    const lane = (y, mark, f, s) => r(440, y, 154, 84, PAPER, s, 'rx="6"') + move(452, y + 11, .86, foup(0, 0)) + c(564, y + 42, 19, f, s) + move(564, y + 42, 1.5, mark);
    const again = `<path d="M7 -3A7.5 7.5 0 1 0 7 4M8 -9V-3H2" fill="none" stroke="${M.resL}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
    return [[0, 34], [0, 50], [0, 66]].map(([, q]) => c(150, 214, q, '#f49b8b', '', 'opacity=".2"')).join('') + tool(4, 172, 244, 0) + p('M70 372l34 58h-68z', '#ffe08a', M.resL, 'stroke-linejoin="round" stroke-width="3"') + line('M70 392v17M70 418v1', M.ink, 5, 'stroke-linecap="round"')
      + line(`M176 ${S - 14}H424`, STRUT, 7) + range(8, i => c(190 + i * 32, S - 7, 6.5, FRAME, M.siL))
      + move(196, S - 92, 1, foup(0, 0)) + move(302, S - 92, 1, foup(0, 0, '#f8c9c0', BAD_L)) + p(`M326 ${S - 70}h34v28h-34z`, PAPER, BAD_L) + line(`M338 ${S - 64}v16M348 ${S - 64}v16`, BAD_L, 5)
      + r(393, S - 128, 13, 128, PAPER, BAD_L) + range(4, i => p(`M393 ${S - 100 + i * 30}l13 -14v14l-13 14z`, BAD_L)) + c(399.5, S - 134, 9, '#f49b8b', BAD_L)
      + line(`M408 ${S - 58}H420V214H434m-10 -7l10 7l-10 7M420 326H434m-10 -7l10 7l-10 7M420 ${S - 82}H434m-10 -7l10 7l-10 7`, M.ink, 2.4) + lane(172, tick, '#c9ead6', M.nitL) + lane(284, again, '#fbe6b0', M.resL) + lane(396, cross, '#f8c9c0', BAD_L);
  },

  // 晶圓測試：探針卡的針落在晶粒的焊墊上；切割道裡是 WAT 的測試鍵
  ch19: () => {
    const pads = [196, 226, 256, 286, 314, 344, 374, 404];
    const die = (a, b) => r(a, S - 74, b - a, 74, M.ulk, '#7f9cc4') + line(`M${a} ${S - 26}H${b}M${a} ${S - 50}H${b}`, M.nitL, 1.4, 'opacity=".6"') + r(a, S - 86, b - a, 12, M.nit, M.nitL);
    const wires = (a, n) => range(n, i => r(a + i * 30 - 9, S - 48, 18, 20, CU, M.cuL) + r(a + i * 30 - 4, S - 62, 8, 14, CU, M.cuL) + r(a + i * 30 - 11, S - 86, 22, 24, CU, M.cuL) + r(a + i * 30 - 6, S - 28, 12, 28, M.w, M.wL));
    return die(-6, 128) + wires(14, 4) + die(172, 428) + wires(196, 8) + die(472, 606) + wires(498, 4)
      + [150, 450].map(x => r(x - 22, S - 40, 44, 40, M.ulk, '#7f9cc4') + [-10, 10].map(d => r(x + d - 6, S - 40, 12, 16, M.res, M.resL)).join('') + line(`M${x} ${S - 40}V${S + 118}`, BAD_L, 1.8, 'stroke-dasharray="8 6"')).join('')
      + r(56, 128, 488, 44, '#4a5868', M.mgL, 'rx="5"') + range(15, i => r(80 + i * 31, 172, 6, 26, GOLD, M.resL))
      + r(24, 198, 552, 26, '#7fbf8f', '#2f6d3a', 'rx="3"') + line('M40 206H196M40 215H170M404 206H560M430 215H560', M.cuL, 2) + r(170, 224, 260, 18, PANEL, M.siL)
      + pads.map((x, i) => { const L = i < 4, from = L ? 178 + i * 16 : 422 - (7 - i) * 16, y = 268; return line(`M${from} ${y - 12}L${x + (L ? -7 : 7)} ${S - 124}L${x} ${S - 88}`, M.wL, 5, 'stroke-linejoin="round" stroke-linecap="round"') + line(`M${from} ${y - 12}L${x + (L ? -7 : 7)} ${S - 124}L${x} ${S - 88}`, GREY, 2.2, 'stroke-linejoin="round" stroke-linecap="round"') + c(x, S - 88, 3.6, '#e0452b'); }).join('') + p('M170 242H262L240 262H170ZM430 242H338L360 262H430Z', FRAME, M.siL);
  },

  // 封裝：晶粒黏在基板上，金線接到基板，外面包覆塑封，底下是錫球
  ch20: () => {
    const n = rng(23); let filler = ''; for (let i = 0; i < 170; i++) filler += c((34 + n() * 532).toFixed(1), (S - 306 + n() * 226).toFixed(1), (1.6 + n() * 3.2).toFixed(1), n() > .5 ? '#7f92a6' : '#8fa2b5', '', 'opacity=".75"');
    const wire = (a, b, top, w) => line(`M${a} ${S - 184}C${a} ${top} ${(a + b * 2) / 3} ${top - 6} ${b} ${S - 82}`, '#7a5200', w + 2.4) + line(`M${a} ${S - 184}C${a} ${top} ${(a + b * 2) / 3} ${top - 6} ${b} ${S - 82}`, GOLD, w) + c(a, S - 186, 7, GOLD, '#7a5200') + r(b - 9, S - 85, 18, 6, GOLD, '#7a5200');
    return range(11, i => c(50 + i * 50, S - 16, 16, GREY, M.siL) + oval(45 + i * 50, S - 21, 5, 4, PAPER)) + r(18, S - 78, 564, 46, M.org, '#2f6d3a') + range(11, i => r(46 + i * 50, S - 70, 8, 38, CU, M.cuL)) + [[46, 90], [96, 122], [134, 154], [446, 464], [478, 508], [510, 554]].map(([a, b]) => r(a, S - 77, b - a, 8, CU, M.cuL)).join('') + r(190, S - 77, 220, 8, CU, M.cuL)
      + p(`M22 ${S - 78}V${S - 290}Q22 ${S - 310} 42 ${S - 310}H558Q578 ${S - 310} 578 ${S - 290}V${S - 78}Z`, '#566779', M.mgL) + filler
      + r(178, S - 92, 244, 14, M.res, M.resL) + r(186, S - 180, 228, 88, 'url(#waferScroll-si)', M.siL) + r(186, S - 180, 228, 14, M.dop, M.dopL)
      + wire(248, 80, S - 306, 4) + wire(224, 112, S - 270, 4) + wire(200, 144, S - 236, 4) + wire(352, 520, S - 306, 4) + wire(376, 488, S - 270, 4) + wire(400, 456, S - 236, 4);
  },

  // 先進封裝：中介層把兩顆運算小晶片與兩疊 HBM 接在一起
  ch21: () => {
    const hbm = x => r(x, S - 152, 104, 18, '#8aa6cc', M.dopL) + range(8, i => r(x + 4, S - 172 - i * 19, 96, 15, i % 2 ? '#b9e0c8' : OK, M.nitL)) + [14, 33, 52, 71, 90].map(k => r(x + k - 2, S - 290, 4, 156, CU, M.cuL)).join('');
    return range(12, i => c(30 + i * 49, S - 12, 12, GREY, M.siL)) + r(4, S - 66, 592, 44, M.org, '#2f6d3a') + line(`M20 ${S - 55}H580M20 ${S - 44}H580M20 ${S - 33}H580`, M.cuL, 2, 'opacity=".85"') + range(18, i => c(42 + i * 30.4, S - 73, 7, FRAME, M.siL))
      + r(28, S - 124, 544, 44, M.si, M.siL) + range(17, i => r(46 + i * 31, S - 112, 8, 32, CU, M.cuL)) + line(`M36 ${S - 119}H564M36 ${S - 114}H564`, M.cuL, 1.8) + [[46, 11], [167, 30], [459, 11]].map(([a, n]) => range(n, i => c(a + i * 9.2, S - 129, 3.2, M.cu, M.cuL))).join('')
      + hbm(42) + hbm(454) + r(162, S - 178, 276, 44, '#8aa6cc', M.dopL) + range(9, i => r(180 + i * 29, S - 178, 5, 44, CU, M.cuL)) + [166, 308].map(a => range(9, i => r(a + i * 14.4, S - 184, 8, 6, CU, M.cuL))).join('')
      + r(162, S - 292, 134, 108, M.dop, M.dopL) + r(304, S - 292, 134, 108, M.hk, M.hkL) + [[162, '#8fabd2'], [304, '#c3b0f5']].map(([x, f]) => range(3, i => range(2, k => r(x + 12 + i * 38, S - 278 + k * 44, 32, 36, f, PAPER)))).join('')
      + [[104, 196], [404, 496]].map(([a, b]) => line(`M${a} ${S - 146}V${S - 116}H${b}V${S - 146}m-7 11l7 -11l7 11M${a} ${S - 146}m-7 11l7 -11l7 11`, '#e0452b', 3.4, 'stroke-linejoin="round"')).join('')
      + range(24, i => r(48 + i * 21.4, 134, 11, 34, PANEL, M.siL)) + r(40, 166, 520, 16, FRAME, M.siL, 'rx="2"') + [94, 300, 506].map(x => down(x, 188, 20, M.siL, 2.4)).join('');
  },

  // 可靠度：浴缸曲線。早期故障用預燒篩掉，中間平穩，後期老化
  ch22: () => {
    const part = (x, f, s) => r(x - 56, S - 20, 112, 20, '#4a5868', M.mgL, 'rx="3"') + range(6, i => line(`M${x - 38 + i * 15} ${S - 20}v-12`, GOLD, 4)) + r(x - 46, S - 66, 92, 34, f, s, 'rx="4"') + c(x - 35, S - 56, 4, PAPER, s);
    return p(`M-6 ${S}V100C36 290 92 344 176 348V${S}Z`, '#f7b59c', '', 'opacity=".8"') + p(`M176 ${S}V348H424V${S}Z`, '#bfe6cd', '', 'opacity=".95"') + p(`M424 ${S}V348C508 344 564 290 606 100V${S}Z`, '#d9c4f4', '', 'opacity=".9"')
      + line(`M176 348V${S}M424 348V${S}`, M.siL, 1.8, 'stroke-dasharray="7 6"') + line('M-6 100C36 290 92 344 176 348H424C508 344 564 290 606 100', M.ink, 5, 'stroke-linecap="round"')
      + [56, 92, 128].map(x => line(`M${x} ${S - 78}c-9 -10 9 -18 0 -28s9 -18 0 -28`, '#c2410c', 3, 'stroke-linecap="round"')).join('')
      + part(92, '#8b98a6', M.mgL) + line(`M84 ${S - 66}l9 12l-8 8l11 14`, PAPER, 3.4, 'stroke-linejoin="round"') + part(300, '#56677a', M.mgL) + part(508, '#a99bbd', M.hkL)
      + c(300, S - 108, 22, PAPER, M.nitL) + move(300, S - 108, 1.8, tick)
      + line(`M476 ${S - 84}h18l10 -16l10 26l9 -10h20`, M.hkL, 3, 'stroke-linejoin="round" stroke-linecap="round"');
  },

  // 工廠的系統：一套系統連到每台機台，記得每批晶圓走過的路線
  ch23: () => {
    const xs = [8, 158, 308, 458], unit = (x, i) => tool(x, 132, 118, i === 2 ? 1 : 2);
    const node = (x, y, f, s, q = 13) => c(x, y, q, f, s, 'stroke-width="2.4"');
    return xs.map(x => line(`M300 214C300 268 ${x + 66} 236 ${x + 66} 306V${S - 118}`, M.nitL, 2.2)).join('')
      + r(222, 134, 156, 86, PAPER, M.nitL, 'rx="8"') + range(3, i => r(236, 147 + i * 22, 128, 16, ['#c9ead6', '#d6ebfb', '#fbe6b0'][i], M.siL, 'rx="3"') + c(248, 155 + i * 22, 3.6, M.nitL) + line(`M262 ${155 + i * 22}h${[62, 84, 48][i]}`, M.siL, 3))
      + [[86, 172], [514, 172]].map(([x, y]) => line(`M${x < 300 ? x + 34 : x - 34} ${y}H${x < 300 ? 222 : 378}`, M.nitL, 2.2, 'stroke-dasharray="6 5"')).join('')
      + c(86, 172, 34, PAPER, M.nitL) + line('M66 182l12 -12l10 7l18 -21', M.nitL, 3.4, 'stroke-linejoin="round" stroke-linecap="round"') + c(514, 172, 34, PAPER, M.nitL) + range(9, i => r(496 + i * 4.2, 156, [2.6, 1.4, 2, 1.2, 2.8, 1.4, 2.2, 1.2, 2.6][i], 32, M.ink))
      + xs.map(unit).join('') + xs.map(x => node(x + 66, 332, PAPER, M.nitL, 9)).join('')
      + [[74, 32], [224, 62], [374, 32], [524, 94]].map(([x, h]) => line(`M${x} ${S}V${S + h}`, '#c2410c', 2)).join('')
      + line(`M50 ${S + 32}H374C412 ${S + 32} 412 ${S + 62} 374 ${S + 62}H224C186 ${S + 62} 186 ${S + 94} 224 ${S + 94}H560`, '#c2410c', 4, 'stroke-linecap="round" stroke-dasharray="1 9"') + line(`M560 ${S + 84}l12 10l-12 10`, '#c2410c', 3.4, 'stroke-linejoin="round" stroke-linecap="round"')
      + [[74, 32], [224, 32], [374, 32], [224, 62], [524, 94]].map(([x, h]) => node(x, S + h, PAPER, '#c2410c', 7)).join('') + move(424, S + 70, .62, foup(0, 0));
  },

  // 製程影響韌體：程式反覆開啟同一條字元線，隔壁電容的電荷跟著漏掉
  ch24: () => {
    const code = [[0, [[34, M.hk], [58, M.ox]]], [18, [[26, M.poly], [72, M.nit], [30, M.res]]], [18, [[88, M.ox], [24, M.cu]]], [36, [[40, M.nit], [60, M.hk]]], [18, [[52, M.res]]]];
    const cell = (x, k, hot) => r(x - 31, S - 150, 62, 150, hot ? '#ffe3b8' : PANEL, hot ? '#c2410c' : M.siL, 'rx="7"') + r(x - 26, S - 6 - 138 * k, 52, 138 * k, hot ? '#f4a35f' : '#8db8f4', '', 'rx="4"')
      + range(Math.round(k * 10), i => c(x - 14 + i % 2 * 28, S - 18 - Math.floor(i / 2) * 25 - i % 2 * 9, 5.4, PAPER, hot ? '#c2410c' : M.dopL) + line(`M${x - 16.6 + i % 2 * 28} ${S - 18 - Math.floor(i / 2) * 25 - i % 2 * 9}h5.2`, hot ? '#c2410c' : M.dopL, 1.6))
      + r(x - 6, S, 12, 26, M.poly, M.polyL) + r(x - 22, S + 26, 44, 34, M.dop, M.dopL) + r(x - 10, S + 34, 20, 18, hot ? '#f4a35f' : M.w, hot ? '#c2410c' : M.wL);
    return r(120, 136, 360, 148, PAPER, M.siL, 'rx="8"') + p('M120 158V144Q120 136 128 136H472Q480 136 480 144V158Z', FRAME, M.siL) + [134, 148, 162].map((x, i) => c(x, 147, 4, [BAD, M.res, M.nit][i])).join('')
      + code.map(([ind, bars], i) => { let x = 158 + ind; return line(`M136 ${176 + i * 21}h8`, STRUT, 3) + bars.map(([w, f]) => { const g = r(x, 171 + i * 21, w, 10, f, '', 'rx="5"'); x += w + 8; return g; }).join(''); }).join('') + line('M362 176v84', FRAME, 1.6)
      + line('M378 236h12v-34h12v34h12v-34h12v34h12v-34h12v34h12', '#c2410c', 3.4, 'stroke-linejoin="round"')
      + [[60, .9], [140, .9], [220, .42], [300, .9, 1], [380, .42], [460, .9], [540, .9]].map(([x, k, hot]) => cell(x, k, hot)).join('')
      + line(`M300 284V318H340V${S + 43}H314m10 -8l-10 8l10 8`, '#c2410c', 3.6, 'stroke-linejoin="round"')
      + [[288, 232], [312, 368]].map(([a, b]) => line(`M${a} ${S + 64}C${a + (b - a) * .3} ${S + 88} ${b - (b - a) * .3} ${S + 88} ${b} ${S + 66}m${b < a ? -1 : 1} 12v-12h${b < a ? 12 : -12}`, '#c2410c', 3, 'stroke-linejoin="round"')).join('')
      + [[198, -1], [402, 1]].map(([x, d]) => line(`M${x} ${S + 48}l${d * 17} 22m${d * -10} -4l${d * 10} 4l${d * -1} -11`, M.dopL, 2.2) + [[22, 82], [36, 98]].map(([a, b]) => c(x + d * a, S + b, 5.4, PAPER, M.dopL) + line(`M${x + d * a - 2.6} ${S + b}h5.2`, M.dopL, 1.6)).join('')).join('');
  },

  // 術語總表：一面標本牆，每格是一個詞
  'app-glossary': () => {
    const crop = [[-46, 238, 294, 294], [200, 312, 200, 200], [395, 126, 210, 210], [600, 328, 200, 200], [800, 380, 200, 200], [1000, 354, 200, 200], [1200, 400, 200, 200], [1400, 356, 200, 200], [1600, 260, 200, 200], [1800, 200, 200, 200], [2000, 306, 214, 214], [2200, 250, 200, 200]];
    const own = {};
    own.a = waferFace(100, 100, 82, 21, 21, (i, j) => [['#f7b9cb', '#fbdc92', '#bfe6b4', '#a8d8ef', '#c3bdf2'][Math.min(4, Math.max(0, i + 2))]]);
    own.b = move(14, 32, 2.1, foup(0, 0));
    own.c = p('M8 176C60 172 66 40 100 40S140 172 192 176Z', M.nit, M.nitL) + line('M8 176H192M100 30V176', M.siL, 2.4) + line('M20 30V176M180 30V176', '#c2410c', 2.4, 'stroke-dasharray="9 7"');
    const fill = [PAPER, PANEL, 'var(--ds-amber-tint, #fff7e0)', 'var(--ds-wafer-tint, #eefaf2)', 'var(--ds-surface-tint, #eef5fd)'];
    const cards = [0, 1, 'a', 3, 4, 2, 5, 'b', 6, 7, 8, 9, 10, 'c', 11];
    return cards.map((k, i) => { const x = 4 + i % 5 * 120, y = 160 + Math.floor(i / 5) * 120; const inner = typeof k === 'string' ? own[k] : st[k](k * 200), v = typeof k === 'string' ? [0, 0, 200, 200] : crop[k];
      return r(x + 3, y + 4, 112, 112, FRAME, '', 'rx="6"') + r(x, y, 112, 112, fill[i % 5], M.siL, 'rx="6"') + `<svg x="${x + 7}" y="${y + 7}" width="98" height="98" viewBox="${v.join(' ')}">${inner}</svg>`; }).join('');
  },

  // 現場行話：交接班的兩個人，話裡講的是批次、機台和趕件
  'app-jargon': () => {
    const bubble = (x, y, w, h, tail, f, s) => p(`M${x + 14} ${y}H${x + w - 14}Q${x + w} ${y} ${x + w} ${y + 14}V${y + h - 14}Q${x + w} ${y + h} ${x + w - 14} ${y + h}H${tail + 16}L${tail} ${y + h + 30}L${tail - 12} ${y + h}H${x + 14}Q${x} ${y + h} ${x} ${y + h - 14}V${y + 14}Q${x} ${y} ${x + 14} ${y}Z`, f, s, 'stroke-linejoin="round"');
    return person(128, 1) + person(474, -1) + r(222, S - 62, 156, 10, STRUT, M.siL) + r(240, S - 52, 12, 52, FRAME, M.siL) + r(348, S - 52, 12, 52, FRAME, M.siL) + foup(260, S - 134)
      + bubble(18, 152, 210, 118, 130, PAPER, M.dopL) + move(38, 180, .95, foup(0, 0)) + p('M158 166L132 212H152L142 256L186 202H163L178 166Z', GOLD, M.resL, 'stroke-linejoin="round" stroke-width="2.4"')
      + bubble(372, 152, 210, 118, 470, 'var(--ds-amber-tint, #fff6e0)', M.resL) + r(392, 176, 78, 72, GREY, M.siL, 'rx="4"') + r(401, 186, 38, 26, GLASS, M.oxL) + range(3, i => line(`M402 ${224 + i * 7}h56`, STRUT, 2)) + p('M524 172l40 70h-80z', '#ffe08a', M.resL, 'stroke-width="3" stroke-linejoin="round"') + line('M524 196v20M524 228v1', M.ink, 5, 'stroke-linecap="round"')
      + r(244, 212, 112, 62, 'var(--ds-wafer-tint, #eefaf2)', M.nitL, 'rx="14"') + [274, 300, 326].map(x => c(x, 243, 7.5, M.nitL)).join('');
  },

  // 延伸閱讀：書背的顏色就是全書用的材料色
  'app-reading': () => {
    const book = (x, w, h, f, s, deco) => r(x, S - h, w, h, f, s, 'rx="3"') + line(`M${x + 1} ${S - h + 26}h${w - 2}M${x + 1} ${S - 30}h${w - 2}`, s, 2) + (deco ? move(x + w / 2, S - h / 2, 1, deco) : line(`M${x + w / 2} ${S - h + 46}V${S - 52}`, PAPER, 5, 'stroke-linecap="round" opacity=".85"'));
    const wafer = c(0, 0, 14, PAPER, M.siL) + line('M-10 -5H10M-12 3H12M-5 -11V11M4 -12V12', M.siL, 1.4), chip = r(-11, -11, 22, 22, PAPER, M.siL) + line('M-11 -5h-6M-11 5h-6M11 -5h6M11 5h6', M.siL, 2), wave = line('M-13 0C-9 -16 -4 -16 0 0S9 16 13 0', PAPER, 3.4);
    return book(8, 44, 296, M.ox, M.oxL, wafer) + book(54, 34, 252, M.res, M.resL) + book(90, 52, 332, M.dop, M.dopL, chip) + book(144, 30, 270, M.nit, M.nitL) + book(176, 42, 308, M.poly, M.polyL, wave) + book(220, 34, 236, M.cu, M.cuL)
      + `<g transform="rotate(-11 300 ${S})">${book(300, 40, 286, M.hk, M.hkL, chip)}</g>`
      + r(376, S - 38, 210, 38, M.nit, M.nitL, 'rx="4"') + r(388, S - 32, 198, 26, PAPER, M.nitL) + line(`M392 ${S - 24}H586M392 ${S - 16}H586`, FRAME, 1.6) + r(364, S - 78, 206, 40, M.dop, M.dopL, 'rx="4"') + r(376, S - 72, 194, 28, PAPER, M.dopL) + line(`M380 ${S - 63}H570M380 ${S - 53}H570`, FRAME, 1.6)
      + '<g transform="translate(0 11)">' + p(`M474 ${S - 98}C446 ${S - 124} 396 ${S - 128} 356 ${S - 116}V${S - 218}C396 ${S - 230} 446 ${S - 226} 474 ${S - 200}Z`, PAPER, M.siL) + p(`M474 ${S - 98}C502 ${S - 124} 552 ${S - 128} 592 ${S - 116}V${S - 218}C552 ${S - 230} 502 ${S - 226} 474 ${S - 200}Z`, PAPER, M.siL) + line(`M356 ${S - 108}C396 ${S - 120} 446 ${S - 116} 474 ${S - 88}C502 ${S - 116} 552 ${S - 120} 592 ${S - 108}`, M.cuL, 4)
      + range(4, i => line(`M372 ${S - 200 + i * 18}C400 ${S - 207 + i * 18} 434 ${S - 204 + i * 18} 458 ${S - 190 + i * 18}`, STRUT, 2.6)) + `<g transform="rotate(-3 534 ${S - 160})">${r(498, S - 152, 72, 18, M.si, M.siL) + r(504, S - 152, 18, 9, M.dop, M.dopL) + r(546, S - 152, 18, 9, M.dop, M.dopL) + r(522, S - 156, 24, 4, M.ox, M.oxL) + r(522, S - 182, 24, 26, M.poly, M.polyL) + r(508, S - 192, 8, 40, M.w, M.wL) + r(552, S - 192, 8, 40, M.w, M.wL)}</g>`
      + p(`M430 ${S - 224}V${S - 176}l9 -9l9 9V${S - 220}Z`, '#e0452b') + '</g>';
  }
};

// 放大長卷的哪一站（置中，連同左右鄰站）
const STATION = { ch03: 1, ch04: 3, ch05: 6, ch06: 4, ch07: 5, ch08: 7, ch09: 8, ch10: 9 };
// 畫的是結構剖面，圖說寫「剖面」；其他章是場景或圖表
const SECTIONS = new Set([...Object.keys(STATION), 'ch02', 'ch11', 'ch12', 'ch13', 'ch14', 'ch19', 'ch20', 'ch21']);

/** 章節開頭的圖。矽塊由 chapter.css 的底帶畫，這裡只畫表面上下的結構；viewBox 有 23.44% 在矽表面以下，與 CSS 的位移一致。 */
export function openerArtHtml(chapterId, isEn) {
  const first = STATION[chapterId] ? Math.max(0, STATION[chapterId] - 2) : 0;
  const drawing = SCENES[chapterId] ? SCENES[chapterId]() : (first ? '' : sand()) + st.slice(first, first + 3).map((draw, i) => draw((first + i) * 200)).join('');
  const note = SECTIONS.has(chapterId) ? (isEn ? 'Process cross-section, illustrative, not to scale' : '製程剖面示意，未按比例') : (isEn ? 'Illustrative, not to scale' : '教學示意，未按比例');
  return `<div class="opener-art" aria-hidden="true"><svg viewBox="${first * 200 - 4} 128 608 512">${(DEFS + drawing).replaceAll('waferScroll-', 'opener-')}</svg></div>
    <p class="opener-note">${note}</p>`;
}

// 「部」頁把同一部的章節排在一起，左右鄰站會重複出現，所以第 4–10 章只放大自己那一站。數字是以矽表面為準的倍率
const SOLO = { ch04: 1, ch05: 1.45, ch06: 1.42, ch07: 1.3, ch08: 1.6, ch09: 1.35, ch10: 1.08 };
// 第 3 章：石英砂、晶棒，到還沒有圖形的空白晶圓
const sandToWafer = () => sandPile() + move(128, 0, 1, st[0](0)) + waferFace(466, S - 126, 126, 999, 999, () => []) + line(`M396 ${S - 150}A74 74 0 0 1 442 ${S - 196}`, PAPER, 9, 'stroke-linecap="round"');

/** 「部」頁章節卡片的圖。矽基底由 chapter.css 的底帶畫，位置與寬高比要和那裡的 --scene-h、--scene-w 一致。 */
export function partSceneSvg(chapterId) {
  const k = SOLO[chapterId];
  const drawing = k ? move(300 - 100 * k, S * (1 - k), k, st[STATION[chapterId] - 1](0)) : (SCENES[chapterId] || sandToWafer)();
  return `<svg viewBox="${k ? '130 128 340 512' : '-4 128 608 512'}">${(DEFS + drawing).replaceAll('waferScroll-', `${chapterId}-`)}</svg>`;
}
