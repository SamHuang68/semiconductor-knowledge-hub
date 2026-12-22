/**
 * wafer-scroll.js
 * 首頁十二站製程剖面長卷：一塊從石英砂排成晶格的矽，上面依序是十二站的剖面。每站 200 單位寬，矽表面在 y=520。
 * 全部是教學示意，未按比例，各站放大倍率不同；圖裡不放數字與文字，站名與說明由 fab-flow-diagram.js 提供。
 */

// 材料色與 design-tokens.css 的 --ds-mat-* 同一套色相（矽灰、氧化層藍、氮化矽綠、多晶矽粉、high-k 紫、銅橘、光阻黃），
// 長卷面積大、線條細，填色取較飽和的一階
const M = {
  si: '#b4c1cd', siL: '#5b6b7c', ox: '#a9cdf3', oxL: '#2f6fc0', nit: '#8ed2ab', nitL: '#1b7a45',
  poly: '#f09cc3', polyL: '#ab1f63', hk: '#a78bee', hkL: '#5b2bbd', mg: '#7c8da2', mgL: '#29384a',
  cu: '#e88b4c', cuL: '#a8430c', res: '#f8c63d', resL: '#a56503', w: '#5d7a92', wL: '#22405a',
  ulk: '#e4edf9', dop: '#6f8fb8', dopL: '#234a78', org: '#9cc7a3', ink: '#14202e', bg: '#ffffff'
};

/** 目次岩芯：每一部對應一層材料色 */
export const PART_LAYERS = {
  'part-0': '#ecd6a2', 'part-1': M.si, 'part-2': M.res, 'part-3': M.poly,
  'part-4': M.ox, 'part-5': M.cu, 'part-6': M.nit, 'part-app': '#e8edf1'
};

const S = 520;
const r = (x, y, w, h, f, s, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"${s ? ` stroke="${s}" stroke-width="1.6"` : ''} ${o}/>`;
const p = (d, f, s, o = '') => `<path d="${d}" fill="${f || 'none'}"${s ? ` stroke="${s}" stroke-width="1.6"` : ''} ${o}/>`;
const c = (x, y, q, f, s, o = '') => `<circle cx="${x}" cy="${y}" r="${q}" fill="${f}"${s ? ` stroke="${s}" stroke-width="1.6"` : ''} ${o}/>`;
const rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

const DEFS = `<defs>
<linearGradient id="waferScroll-si" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b4c1cd"/><stop offset="1" stop-color="#dfe6ec"/></linearGradient>
<linearGradient id="waferScroll-ing" x1="0" x2="1"><stop offset="0" stop-color="#7f8fa0"/><stop offset=".28" stop-color="#eef3f7"/><stop offset=".5" stop-color="#aebccb"/><stop offset="1" stop-color="#65768a"/></linearGradient>
<linearGradient id="waferScroll-beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd84f" stop-opacity=".75"/><stop offset="1" stop-color="#ffbf1f" stop-opacity=".45"/></linearGradient>
<linearGradient id="waferScroll-plasma" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e58be0" stop-opacity="0"/><stop offset=".45" stop-color="#d98bee" stop-opacity=".6"/><stop offset="1" stop-color="#9fb4ff" stop-opacity="0"/></linearGradient>
<linearGradient id="waferScroll-liq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fd6e6" stop-opacity=".75"/><stop offset="1" stop-color="#4fb6d4" stop-opacity=".5"/></linearGradient>
<linearGradient id="waferScroll-cu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f5a86f"/><stop offset="1" stop-color="#d9722f"/></linearGradient>
<linearGradient id="waferScroll-rainbow" x1="0" x2="1"><stop offset="0" stop-color="#f59ab5"/><stop offset=".35" stop-color="#f8d568"/><stop offset=".65" stop-color="#8fdcb0"/><stop offset="1" stop-color="#8db8f4"/></linearGradient>
</defs>`;

// 左端的石英砂，往右漸少
function sand() {
  const n = rng(77); let g = '';
  for (let i = 0; i < 260; i++) {
    const x = n() * 190, y = S + 8 + n() * 270, k = x / 190;
    if (n() < k * .75) continue;
    g += c(x.toFixed(1), y.toFixed(1), (2.2 + n() * 5.5 * (1 - k * .5)).toFixed(1), ['#e9d3a0', '#d9b877', '#f4e6c3', '#c9a567'][i % 4], '', 'opacity=".95"');
  }
  return g;
}

function base() {
  let g = r(0, S, 2400, 290, 'url(#waferScroll-si)') + sand(), d = '';
  for (let x = 140; x < 2200; x += 20) for (let y = S + 118; y < S + 290; y += 20) d += `M${x} ${y}h.01`;
  g += `<path d="${d}" stroke="#7f91a3" stroke-width="2.6" stroke-linecap="round" opacity=".42"/>`;
  g += `<path d="M0 ${S}H2400" stroke="${M.siL}" stroke-width="2"/>`;
  return g;
}

const st = [
  // 01 長晶：籽晶、頸、肩、晶身、尾錐；旁邊是切片
  x => p(`M${x + 88} 232 C${x + 86} 262 ${x + 44} 268 ${x + 42} 302 V474 C${x + 42} 492 ${x + 84} 502 ${x + 90} ${S} C${x + 96} 502 ${x + 138} 492 ${x + 138} 474 V302 C${x + 136} 268 ${x + 94} 262 ${x + 92} 232 Z`, 'url(#waferScroll-ing)', M.siL)
    + r(x + 85, 168, 10, 64, '#8494a5', M.siL) + p(`M${x + 90} 128V168`, '', '#8494a5')
    + [0, 1, 2, 3].map(i => `<ellipse cx="${x + 170}" cy="${S - 10 - i * 17}" rx="26" ry="7" fill="url(#waferScroll-ing)" stroke="${M.siL}" stroke-width="1.4"/>`).join(''),
  // 02 熱氧化：氧化層約 44% 長在原始表面以下
  x => r(x + 12, S - 56, 176, 100, M.ox, M.oxL) + p(`M${x + 12} ${S}H${x + 188}`, '', M.oxL, 'stroke-dasharray="7 6"')
    + [[40, 330], [92, 288], [148, 342], [66, 400], [128, 412]].map(([a, b]) => c(x + a, b, 9, '#dcecfb', M.oxL) + c(x + a + 14, b + 5, 9, '#dcecfb', M.oxL)).join('')
    + [50, 100, 150].map(a => p(`M${x + a} 428v24m-5 -8l5 8l5 -8`, '', M.oxL)).join(''),
  // 03 微影：光罩、透鏡、4:1 縮小投影、正光阻曝光區
  x => p(`M${x + 86} 132H${x + 114}L${x + 152} 176H${x + 48}Z`, 'url(#waferScroll-beam)') + p(`M${x + 56} 200H${x + 144}L${x + 130} 300H${x + 70}Z`, 'url(#waferScroll-beam)') + p(`M${x + 72} 318H${x + 128}L${x + 112} 452H${x + 88}Z`, 'url(#waferScroll-beam)')
        + r(x + 34, 176, 132, 16, '#e6f1fb', M.oxL) + [34, 66, 90, 114, 148].map((a, i) => r(x + a, 192, [22, 12, 12, 12, 18][i], 8, M.ink)).join('')
    + `<ellipse cx="${x + 100}" cy="309" rx="58" ry="17" fill="#d6ebfb" stroke="${M.oxL}" stroke-width="1.8"/><ellipse cx="${x + 100}" cy="304" rx="40" ry="7" fill="#fff" opacity=".8"/>`
    + r(x + 12, S - 22, 176, 22, M.ox, M.oxL) + r(x + 12, S - 68, 176, 46, M.res, M.resL)
    + [22, 55, 88].map(a => r(x + a, S - 68, 24, 46, '#fff0b8', M.resL, 'stroke-dasharray="4 3"')).join(''),
  // 04 乾蝕刻：遮罩、離子、垂直側壁
  x => r(x + 6, 300, 188, 130, 'url(#waferScroll-plasma)', '', 'rx="60"')
    + [10, 58, 106, 154].map(a => r(x + a, S - 22, 36, 22, M.nit, M.nitL) + r(x + a, S - 46, 36, 24, M.res, M.resL)).join('')
    + [46, 94, 142].map(a => p(`M${x + a} ${S - 1}L${x + a + 1.5} ${S + 104}H${x + a + 10.5}L${x + a + 12} ${S - 1}Z`, M.bg) + p(`M${x + a} ${S}L${x + a + 1.5} ${S + 104}H${x + a + 10.5}L${x + a + 12} ${S}`, '', M.siL)
      + p(`M${x + a + 6} 372V${S + 78}m-5 -9l5 9l5 -9`, '', '#a13fb8')).join('')
    + [[34, 352], [70, 338], [112, 366], [158, 346], [140, 392], [50, 396]].map(([a, b]) => c(x + a, b, 5, '#fff', '#a13fb8')).join(''),
  // 05 離子佈植：7 度傾角、閘極自對準
  x => r(x, S, 26, 74, M.ox, M.oxL) + r(x + 174, S, 26, 74, M.ox, M.oxL)
    + p(`M${x + 26} ${S}H${x + 80}C${x + 82} ${S + 36} ${x + 66} ${S + 54} ${x + 26} ${S + 54}Z`, M.dop, M.dopL) + p(`M${x + 174} ${S}H${x + 122}C${x + 120} ${S + 36} ${x + 134} ${S + 54} ${x + 174} ${S + 54}Z`, M.dop, M.dopL)
    + r(x + 80, S - 6, 42, 6, M.ox, M.oxL) + r(x + 80, S - 92, 42, 86, M.poly, M.polyL)
    + [36, 56, 90, 112, 142, 162].map((a, i) => { const e = (i === 2 || i === 3) ? S - 96 : S - 4, t = 250 + (i % 3) * 22; return p(`M${(x + a - (e - t) * .12).toFixed(1)} ${t}L${x + a} ${e}`, '', M.dopL, 'stroke-dasharray="2 7" stroke-linecap="round"') + p(`M${x + a - 6} ${e - 9}L${x + a} ${e}L${x + a + 4} ${e - 10}`, '', M.dopL) + c((x + a - (e - t) * .12).toFixed(1), t - 6, 6, M.dop, M.dopL); }).join(''),
  // 06 薄膜沉積：保形堆疊
  x => { let g = ''; const lay = [[44, M.cu, M.cuL], [33, M.hk, M.hkL], [22, M.nit, M.nitL], [11, M.ox, M.oxL]];
    lay.forEach(([t, f, s]) => { g += p(`M${x + 6} ${S}V${S - t}H${x + 72 - t}V${S - 120}a${t} ${t} 0 0 1 ${t} ${-t}H${x + 128}a${t} ${t} 0 0 1 ${t} ${t}V${S - t}H${x + 194}V${S}Z`, f, s); });
    g += r(x + 72, S - 120, 56, 120, M.si, M.siL);
    return g + [[30, 300], [60, 268], [100, 290], [140, 262], [170, 304], [84, 330], [152, 336], [46, 346]].map(([a, b], i) => c(x + a, b, i % 2 ? 6 : 8, i % 2 ? '#c9b8f6' : '#ffd9bf', i % 2 ? M.hkL : M.cuL)).join(''); },
  // 07 CMP：左半未磨，右半已平坦
  x => [30, 78, 126, 168].map(a => r(x + a, S - 8, 22, 88, M.ox, M.oxL)).join('')
    + p(`M${x + 4} ${S - 8}V${S - 58}c12 -22 20 -22 28 -6c8 16 20 14 26 0c8 -20 18 -22 28 -6c4 8 10 12 16 14V${S - 8}Z`, M.ox, M.oxL)
    + r(x + 4, S - 8, 26, 8, M.nit, M.nitL) + r(x + 52, S - 8, 26, 8, M.nit, M.nitL) + r(x + 100, S - 8, 26, 8, M.nit, M.nitL) + r(x + 148, S - 8, 20, 8, M.nit, M.nitL) + r(x + 190, S - 8, 6, 8, M.nit, M.nitL)
    + r(x + 108, S - 40, 88, 30, '#f1d9a8', '#8a6420') + [122, 142, 162, 182].map(a => r(x + a, S - 26, 6, 16, '#fff8e6', '#8a6420')).join('')
    + r(x + 104, S - 78, 96, 38, '#cfd8e1', M.siL, 'rx="4"') + r(x + 142, 330, 20, 112, '#aebccb', M.siL) + p(`M${x + 118} 356c10 -26 58 -26 68 0m-2 -12l2 12l-12 -1`, '', M.siL),
  // 08 清洗：噴嘴、液膜、帶走的微粒
  x => p(`M${x + 4} ${S}V${S - 78}c22 -16 40 12 64 0s42 -14 62 0s44 12 66 -2V${S}Z`, 'url(#waferScroll-liq)', '#1583a3')
    + [18, 58, 98, 138, 174].map(a => r(x + a, S - 48, 14, 48, M.si, M.siL)).join('')
    + p(`M${x + 76} 236h48l-14 34h-20z`, '#d5dee7', M.siL) + r(x + 88, 120, 24, 116, '#e8edf3', M.siL)
    + p(`M${x + 94} 270L${x + 86} ${S - 76}H${x + 114}L${x + 106} 270Z`, 'url(#waferScroll-liq)')
    + [[34, 398], [58, 372], [150, 384], [172, 410], [26, 432], [184, 366]].map(([a, b]) => c(x + a, b, 4.5, '#3d4b5a')).join('')
    + [[42, 420], [160, 418]].map(([a, b], i) => p(i ? `M${x + a} ${b}c8 -10 18 -18 24 -40m-7 6l7 -6l3 9` : `M${x + a} ${b}c-6 -14 -14 -22 -18 -42m-5 8l5 -8l7 6`, '', '#1583a3')).join(''),
  // 09 銅導線：越往上越寬越厚
  x => { let y = S, g = ''; const L = [['w', 40, 6, 10], ['m', 18, 7, 13], ['v', 14, 7, 7], ['h', 18], ['v', 16, 5, 9], ['m', 28, 5, 20], ['v', 20, 3, 14], ['h', 28], ['v', 24, 3, 16], ['m', 46, 3, 38], ['v', 28, 2, 22], ['h', 62]];
    const H = L.reduce((a, b) => a + b[1], 0); g += r(x + 8, S - H - 12, 184, H + 12, M.ulk, '#7f9cc4');
    [34, 88, 142].forEach(a => { g += r(x + a, S - 24, 18, 24, M.poly, M.polyL); });
    L.forEach(([k, h, n, w]) => { y -= h; if (k === 'h') g += r(x + 16, y, 168, h, 'url(#waferScroll-cu)', M.cuL); else for (let i = 0; i < n; i++) { const cx = x + 8 + 184 * (i + .5) / n; g += r((cx - w / 2).toFixed(1), y, w, h, k === 'w' ? M.w : 'url(#waferScroll-cu)', k === 'w' ? M.wL : M.cuL); } if (k !== 'v' && k !== 'w') g += p(`M${x + 8} ${y}H${x + 192}`, '', M.nitL, 'opacity=".55"'); });
    return g; },
  // 10 GAA：三片奈米片，四面環繞
  x => r(x + 8, S, 54, 60, M.ox, M.oxL) + r(x + 138, S, 54, 60, M.ox, M.oxL)
    + r(x + 22, 214, 156, 306, M.mg, M.mgL) + r(x + 22, 190, 156, 24, M.nit, M.nitL) + r(x + 74, 112, 52, 78, M.w, M.wL) + r(x + 60, 84, 80, 28, 'url(#waferScroll-cu)', M.cuL)
    + [250, 334, 418].map(y => r(x + 40, y - 9, 120, 52, M.hk, M.hkL, 'rx="14"') + r(x + 46, y - 3, 108, 40, M.ox, M.oxL, 'rx="9"') + r(x + 51, y + 2, 98, 30, '#d3dce5', M.siL, 'rx="5"')).join('')
    + r(x + 62, S - 26, 76, 32, '#c0ccd7', '') + p(`M${x + 62} ${S}V${S - 26}H${x + 138}V${S}`, '', M.siL),
  // 11 量測：電子束柱、光柵、散射光
  x => p(`M${x + 62} 96H${x + 138}V228L${x + 112} 300H${x + 88}L${x + 62} 228Z`, '#dfe7ee', M.siL) + r(x + 74, 126, 52, 20, 'url(#waferScroll-cu)', M.cuL) + r(x + 74, 188, 52, 20, 'url(#waferScroll-cu)', M.cuL)
    + p(`M${x + 100} 96V${S - 60}`, '', '#2f6fc0', 'stroke-dasharray="3 5"')
    + p(`M${x + 100} ${S - 60}L${x + 12} 356L${x + 44} 326Z`, 'url(#waferScroll-rainbow)', '', 'opacity=".75"') + p(`M${x + 100} ${S - 60}L${x + 188} 356L${x + 156} 326Z`, 'url(#waferScroll-rainbow)', '', 'opacity=".75"')
    + [14, 44, 74, 104, 134, 164].map(a => r(x + a, S - 58, 18, 58, M.si, M.siL)).join(''),
  // 12 先進封裝：HBM、SoC、中介層、基板
  // 封裝已離開矽晶圓：長卷先用底色蓋掉腳下的矽塊，章節開頭的矽底帶由 CSS 畫，不用蓋
  (x, inOpener) => { let g = inOpener ? '' : r(x - 2, S - 4, 204, 296, M.bg); g += [16, 44, 72, 100, 128, 156, 184].map(a => c(x + a, S + 16, 11, '#cfd8e1', M.siL)).join('');
    g += r(x + 2, S - 38, 196, 44, M.org, '#2f6d3a') + [S - 28, S - 16, S - 5].map(y => p(`M${x + 12} ${y}H${x + 188}`, '', M.cuL, 'opacity=".8"')).join('');
    g += [22, 42, 62, 82, 102, 122, 142, 162, 178].map(a => c(x + a, S - 45, 7, '#cfd8e1', M.siL)).join('');
    g += r(x + 10, S - 84, 180, 32, M.si, M.siL) + [26, 46, 66, 86, 106, 126, 146, 166].map(a => r(x + a, S - 84, 7, 32, 'url(#waferScroll-cu)', M.cuL)).join('');
    g += Array.from({ length: 21 }, (_, i) => c(x + 17 + i * 8.3, S - 88, 3, M.cu, M.cuL)).join('');
    g += r(x + 64, S - 170, 72, 78, '#8aa6cc', M.dopL) + r(x + 64, S - 104, 72, 12, M.dop, M.dopL);
    [14, 142].forEach(a => { for (let i = 0; i < 9; i++) g += r(x + a, S - 106 - i * 13, 44, 11, i ? '#b9e0c8' : M.nit, M.nitL); g += [10, 22, 34].map(k => p(`M${x + a + k} ${S - 209}V${S - 94}`, '', M.cuL)).join(''); });
    return g + r(x + 4, S - 250, 192, 28, '#d5dee7', M.siL, 'rx="4"') + r(x + 60, S - 222, 80, 52, '#e8edf3', M.siL); }
];

/** 長卷的 SVG 內容，搭配 viewBox="0 80 2400 580" */
export const waferScrollSvg = () => DEFS + base() + st.map((draw, i) => draw(i * 200)).join('');

/**
 * 全景圖左側的剖面：同一個位置從裸矽一路疊到封裝，step 是 1–12。viewBox="0 0 640 440"，矽表面在 y=340。
 * 光阻只在微影與蝕刻兩站出現，蝕刻後就去除。
 */
export function stationStackSvg(step, isEn) {
  const Y = 340, at = n => step >= n, on = n => step === n;
  const t = (x, y, zh, en) => `<text x="${x}" y="${y}" text-anchor="middle" fill="${M.ink}">${isEn ? en : zh}</text>`;
  const line = (d, s, o = '') => p(d, '', s, o);
  const cu = 'url(#waferScroll-cu)';
  let g = r(0, Y, 640, 100, 'url(#waferScroll-si)'), dots = '';
  for (let x = 10; x < 640; x += 20) for (let y = Y + 74; y < 440; y += 20) dots += `M${x} ${y}h.01`;
  g += `<path d="${dots}" stroke="#7f91a3" stroke-width="2.6" stroke-linecap="round" opacity=".5"/>` + line(`M0 ${Y}H640`, M.siL);

  // 01 長晶：晶棒與切下的晶圓
  if (on(1)) g += `<g transform="translate(212 -76) scale(.8)">${st[0](40)}</g>`;

  // 02 熱氧化：虛線是原本的矽表面，氧化層約 44% 長在它下面。隔離完成後不再單獨畫
  if (at(2) && !at(5)) g += r(0, Y - 15, 640, 27, M.ox, M.oxL) + line(`M0 ${Y}H640`, M.oxL, 'stroke-dasharray="7 6"');
  if (on(2)) g += [[70, 210], [190, 160], [300, 226], [420, 150], [540, 214], [130, 262], [360, 276], [600, 270]].map(([a, b]) => c(a, b, 10, '#dcecfb', M.oxL) + c(a + 16, b + 6, 10, '#dcecfb', M.oxL)).join('')
    + [160, 320, 480].map(a => line(`M${a} 288v26m-6 -9l6 9l6 -9`, M.oxL)).join('') + t(320, 112, '氧氣進入，表面長出氧化層', 'Oxygen grows an oxide layer');

  // 03 微影、04 蝕刻：光阻開兩個窗，蝕刻成兩側的隔離溝槽
  if (at(4)) g += [96, 484].map(x => p(`M${x} ${at(5) ? Y : Y - 15}L${x + 4} ${Y + 62}H${x + 56}L${x + 60} ${at(5) ? Y : Y - 15}Z`, at(5) ? M.ox : M.bg, at(5) ? M.oxL : M.siL)).join('');
  if (at(3) && !at(5)) g += [[0, 96], [156, 328], [544, 96]].map(([x, w]) => r(x, Y - 65, w, 50, M.res, M.resL)).join('') + t(320, Y - 34, '光阻', 'Photoresist');
  if (on(3)) g += [96, 484].map(x => p(`M${x + 2} 96H${x + 58}L${x + 60} ${Y - 15}H${x}Z`, 'url(#waferScroll-beam)') + line(`M${x + 16} 100V${Y - 20}M${x + 30} 100V${Y - 20}M${x + 44} 100V${Y - 20}`, M.resL, 'class="anim-beam"') + r(x, Y - 65, 60, 50, '#fff0b8', M.resL, 'stroke-dasharray="4 3"')).join('')
    + r(40, 74, 560, 16, '#e6f1fb', M.oxL) + [[40, 56], [156, 328], [544, 56]].map(([x, w]) => r(x, 90, w, 8, M.ink)).join('') + t(320, 62, '光罩', 'Photomask')
    + t(320, 200, '微影光阻開窗', 'Litho Opening (CD)') + line('M240 206L162 266M400 206L478 266', M.ink);
  if (on(4)) g += r(30, 60, 580, 190, 'url(#waferScroll-plasma)', '', 'rx="80"') + [110, 126, 142, 498, 514, 530].map(x => line(`M${x} 150V${Y + 34}m-5 -10l5 10l5 -10`, '#a13fb8', 'class="anim-ion"')).join('')
    + t(320, 120, '電漿離子垂直往下打', 'Plasma ions strike straight down') + t(320, Y + 46, '隔離溝槽', 'Isolation trench') + line(`M${isEn ? 234 : 268} ${Y + 41}H160M${isEn ? 406 : 372} ${Y + 41}H480`, M.ink);

  // 05 佈植：源極、汲極對準閘極；閘極先用多晶矽佔位
  if (at(5) && !at(10)) g += p(`M160 ${Y}H280C282 ${Y + 34} 268 ${Y + 52} 160 ${Y + 52}Z`, M.dop, M.dopL) + p(`M480 ${Y}H360C358 ${Y + 34} 372 ${Y + 52} 480 ${Y + 52}Z`, M.dop, M.dopL)
    + t(215, Y + 32, 'S (N+)', 'S (N+)') + t(425, Y + 32, 'D (N+)', 'D (N+)');
  if (on(5)) g += r(276, Y - 6, 88, 6, M.ox, M.oxL) + r(276, Y - 80, 88, 74, M.poly, M.polyL) + t(320, Y - 38, '閘極', 'Gate')
    + [176, 206, 236, 404, 434, 464].map((x, i) => line(`M${x - 14} ${150 + i % 3 * 18}L${x} ${Y - 6}m-8 -10l8 10l5 -12`, M.dopL, 'class="anim-ion"') + c(x - 14, 143 + i % 3 * 18, 7, M.dop, M.dopL)).join('') + t(320, 112, '離子打進閘極兩側的矽', 'Ions enter the silicon beside the gate');

  // 06 沉積：絕緣層填滿兩側，閘極換成 high-k 與金屬；07 之前金屬還蓋住整片表面
  if (at(6)) g += r(0, Y - 80, 264, 80, M.ulk, '#7f9cc4') + r(376, Y - 80, 264, 80, M.ulk, '#7f9cc4') + r(264, Y - 80, 12, 80, M.nit, M.nitL) + r(364, Y - 80, 12, 80, M.nit, M.nitL)
    + r(276, Y - 80, 88, 80, M.hk, M.hkL) + r(284, Y - 80, 72, 72, M.mg, M.mgL);
  if (on(6)) g += p(`M0 ${Y - 80}V${Y - 112}H268C290 ${Y - 112} 296 ${Y - 98} 320 ${Y - 98}S350 ${Y - 112} 372 ${Y - 112}H640V${Y - 80}Z`, M.mg, M.mgL) + r(284.8, Y - 84, 70.4, 8, M.mg)
    + [[80, 150], [150, 104], [230, 160], [300, 120], [390, 164], [470, 108], [560, 152], [340, 176]].map(([a, b], i) => c(a, b, i % 2 ? 7 : 9, i % 2 ? '#c9b8f6' : '#d5dee7', i % 2 ? M.hkL : M.mgL)).join('')
    + t(320, 66, '一層一層鋪上 high-k 與金屬', 'High-k and metal, layer by layer');
  if (at(6) && !at(10)) g += t(320, Y - 34, 'HKMG', 'HKMG');
  if (on(7)) g += r(60, Y - 116, 520, 32, '#f1d9a8', '#8a6420') + Array.from({ length: 12 }, (_, i) => r(82 + i * 42, Y - 102, 8, 18, '#fff8e6', '#8a6420')).join('') + r(40, Y - 158, 560, 42, '#cfd8e1', M.siL, 'rx="4"') + r(300, 92, 40, 90, '#aebccb', M.siL)
    + line('M262 128c22 -34 94 -34 116 0m-3 -16l3 16l-16 -3', M.siL) + t(320, 72, '研磨墊把表面磨平', 'The pad grinds the surface flat');
  if (on(8)) g += p(`M0 ${Y - 80}V${Y - 118}c50 -18 90 14 160 0s110 -14 160 0s100 14 160 0s110 -12 160 0V${Y - 80}Z`, 'url(#waferScroll-liq)', '#1583a3') + p('M292 90h56l-16 34h-24z', '#d5dee7', M.siL) + r(306, 40, 28, 50, '#e8edf3', M.siL) + p(`M308 124L296 ${Y - 120}H344L332 124Z`, 'url(#waferScroll-liq)')
    + [[90, 190], [150, 168], [210, 196], [430, 192], [500, 166], [560, 194]].map(([a, b]) => c(a, b, 6, '#3d4b5a') + line(`M${a} ${b + 26}v-14m-4 5l4 -5l4 5`, '#1583a3')).join('') + t(160, 132, '藥液帶走微粒', 'Particles washed away');

  // 09 導線：鎢接觸、第一層銅、導孔、第二層銅
  if (at(9)) {
    const top = Y - (at(10) ? 74 : 0);
    g += r(0, Y - 180, 640, 100, M.ulk, '#7f9cc4') + line(`M0 ${Y - 108}H640M0 ${Y - 132}H640M0 ${Y - 152}H640`, M.nitL, 'opacity=".55"')
      + [205, 435].map(x => r(x - 9, Y - 108, 18, top - Y + 108, M.w, M.wL)).join('') + r(311, Y - 108, 18, 28, M.w, M.wL)
      + [[30, 70], [165, 80], [290, 60], [395, 80], [540, 70]].map(([x, w]) => r(x, Y - 132, w, 24, cu, M.cuL)).join('')
      + [205, 435, 575].map(x => r(x - 8, Y - 152, 16, 20, cu, M.cuL)).join('') + r(40, Y - 180, 240, 28, cu, M.cuL) + r(360, Y - 180, 250, 28, cu, M.cuL)
      + t(160, Y - 160, '銅導線', 'Copper line') + t(476, Y - 137, 'Via', 'Via');
    if (on(9)) g += line(`M50 ${Y - 188}H270M370 ${Y - 188}H600`, M.cuL, 'class="anim-data-flow"') + t(320, 120, '先挖槽再填銅，一層疊一層', 'Etch the trench, fill it with copper, repeat');
  }

  // 10 GAA：源極、汲極加高，閘極裡換成三片奈米片
  if (at(10)) g += [[160, 104], [376, 104]].map(([x, w]) => r(x, Y - 74, w, 88, M.dop, M.dopL)).join('') + r(276, Y - 80, 88, 80, M.mg, M.mgL)
    + [Y - 71, Y - 45, Y - 19].map(y => r(276, y - 3, 88, 16, M.hk, M.hkL) + r(264, y, 112, 10, '#eef3f7', M.siL)).join('') + t(210, Y - 24, 'S (N+)', 'S (N+)') + t(430, Y - 24, 'D (N+)', 'D (N+)')
    + t(66, Y - 40, '奈米片', 'Nanosheet') + line(`M${isEn ? 126 : 106} ${Y - 45}H150C200 ${Y - 58} 230 ${Y - 40} 268 ${Y - 40}`, M.ink) + t(574, Y - 40, 'HKMG', 'HKMG') + line(`M532 ${Y - 45}H492C440 ${Y - 58} 400 ${Y - 53} 360 ${Y - 53}`, M.ink);
  if (on(10)) g += t(320, 120, '閘極四面包住三片通道', 'The gate wraps all sides of three channels');

  // 11 量測：電子束掃過表面，訊號回到偵測器
  if (on(11)) g += p('M282 14H358V74L334 102H306L282 74Z', '#dfe7ee', M.siL) + r(292, 34, 56, 16, cu, M.cuL) + line(`M320 102L200 ${Y - 182}`, '#2f6fc0', 'class="anim-beam"') + line(`M200 ${Y - 184}L96 84M200 ${Y - 184}L128 70`, '#1b7a45', 'stroke-dasharray="3 5"') + r(70, 58, 62, 20, M.nit, M.nitL, 'transform="rotate(-24 101 68)"')
    + t(456, 138, '電子束掃過表面，量線寬', 'E-beam measures line width');

  // 12 針測與封裝：護層、凸塊、探針、切割道
  if (at(12)) g += r(0, Y - 196, 640, 16, M.nit, M.nitL) + [100, 230, 420, 550].map(x => r(x - 16, Y - 196, 32, 16, cu, M.cuL) + c(x, Y - 212, 18, '#cfd8e1', M.siL)).join('')
    + [[100, 1], [230, 1]].map(([x]) => line(`M${x - 62} 34L${x - 14} 62L${x} ${Y - 232}`, M.wL, 'stroke-width="3"')).join('') + [12, 628].map(x => line(`M${x} 90V440`, '#b42318', 'stroke-dasharray="8 6"')).join('')
    + t(190, 30, '探針測電性', 'Probe test') + t(486, 88, '凸塊接到封裝', 'Bumps join the package') + t(isEn ? 574 : 588, 424, '切割道', 'Scribe line');

  g += t(isEn && at(12) ? 262 : 320, 428, '單晶矽基板（Si）', 'Single-Crystal Si Substrate (300mm &lt;100&gt;)');
  return (DEFS + g).replaceAll('waferScroll-', 'stack-');
}

// 章節開頭放大長卷的哪一站（置中，連同左右鄰站）；沒有對應站的章節改放晶圓圓盤
const OPENER_STATION = { ch02: 5, ch03: 1, ch04: 3, ch05: 6, ch06: 4, ch07: 5, ch08: 7, ch09: 8, ch10: 9, ch12: 10, ch14: 10, ch15: 11, ch21: 12 };

/** 章節開頭的圖。矽塊由 chapter.css 的底帶畫，這裡只畫表面上下的結構；viewBox 有 23.44% 在矽表面以下，與 CSS 的位移一致。 */
export function openerArtHtml(chapterId, isEn, chapterIcon) {
  const station = OPENER_STATION[chapterId];
  if (!station) return `<div class="opener-art" aria-hidden="true"><div class="opener-wafer">${chapterIcon}</div></div>`;
  const first = Math.min(9, Math.max(0, station - 2));
  const drawing = (DEFS + (first ? '' : sand()) + st.slice(first, first + 3).map((draw, i) => draw((first + i) * 200, true)).join('')).replaceAll('waferScroll-', 'opener-');
  return `<div class="opener-art" aria-hidden="true"><svg viewBox="${first * 200 - 4} 128 608 512">${drawing}</svg></div>
    <p class="opener-note">${isEn ? 'Process cross-section, illustrative, not to scale' : '製程剖面示意，未按比例'}</p>`;
}
