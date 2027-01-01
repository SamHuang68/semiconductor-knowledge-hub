/**
 * wafer-scroll.js
 * 首頁十二站製程剖面長卷：一塊從石英砂排成晶格的矽，上面依序是十二站的剖面。每站 200 單位寬，矽表面在 y=520。
 * 全部是教學示意，未按比例，各站放大倍率不同；圖裡不放數字與文字，站名與說明由 fab-flow-diagram.js 提供。
 */

// 材料色與 design-tokens.css 的 --ds-mat-* 同一套色相（矽灰、氧化層藍、氮化矽綠、多晶矽粉、high-k 紫、銅橘、光阻黃），
// 長卷面積大、線條細，填色取較飽和的一階
export const M = {
  si: 'var(--opener-si, #b4c1cd)', siL: 'var(--opener-si-line, #5b6b7c)', ox: '#a9cdf3', oxL: '#2f6fc0', nit: '#8ed2ab', nitL: '#1b7a45',
  poly: '#f09cc3', polyL: '#ab1f63', hk: '#a78bee', hkL: '#5b2bbd', mg: '#7c8da2', mgL: '#29384a',
  cu: '#e88b4c', cuL: '#a8430c', res: '#f8c63d', resL: '#a56503', w: '#5d7a92', wL: '#22405a',
  ulk: '#e4edf9', dop: '#6f8fb8', dopL: '#234a78', org: '#9cc7a3', ink: 'var(--opener-ink, #14202e)', bg: 'var(--opener-paper, #ffffff)'
};

const PANEL = 'var(--opener-panel, #eef3f8)';
const FRAME = 'var(--opener-frame, #c3ced9)';
const STRUT = 'var(--opener-strut, #aebccb)';
const TOOL = 'var(--opener-tool, #dfe6ed)';
const GLASS = 'var(--opener-glass, #d6ebfb)';
const FLOW = '#0b5a73'; // 液體裡的流向箭頭

/** 目次岩芯：每一部對應一層材料色 */
export const PART_LAYERS = {
  'part-0': '#ecd6a2', 'part-1': M.si, 'part-2': M.res, 'part-3': M.poly,
  'part-4': M.ox, 'part-5': M.cu, 'part-6': M.nit, 'part-app': '#e8edf1'
};

export const S = 520;
export const r = (x, y, w, h, f, s, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"${s ? ` stroke="${s}" stroke-width="1.6"` : ''} ${o}/>`;
export const p = (d, f, s, o = '') => `<path d="${d}" fill="${f || 'none'}"${s ? ` stroke="${s}" stroke-width="1.6"` : ''} ${o}/>`;
export const c = (x, y, q, f, s, o = '') => `<circle cx="${x}" cy="${y}" r="${q}" fill="${f}"${s ? ` stroke="${s}" stroke-width="1.6"` : ''} ${o}/>`;
export const rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

export const DEFS = `<defs>
<linearGradient id="waferScroll-si" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--opener-si, #b4c1cd)"/><stop offset="1" stop-color="var(--opener-si-hi, #dfe6ec)"/></linearGradient>
<linearGradient id="waferScroll-ing" x1="0" x2="1"><stop offset="0" stop-color="var(--opener-si-line, #7f8fa0)"/><stop offset=".28" stop-color="var(--opener-panel, #eef3f7)"/><stop offset=".5" stop-color="var(--opener-strut, #aebccb)"/><stop offset="1" stop-color="var(--opener-si-line, #65768a)"/></linearGradient>
<linearGradient id="waferScroll-beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd84f" stop-opacity=".75"/><stop offset="1" stop-color="#ffbf1f" stop-opacity=".45"/></linearGradient>
<linearGradient id="waferScroll-plasma" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e58be0" stop-opacity="0"/><stop offset=".45" stop-color="#d98bee" stop-opacity=".6"/><stop offset="1" stop-color="#9fb4ff" stop-opacity="0"/></linearGradient>
<linearGradient id="waferScroll-liq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fd6e6" stop-opacity=".75"/><stop offset="1" stop-color="#4fb6d4" stop-opacity=".5"/></linearGradient>
<linearGradient id="waferScroll-cu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f5a86f"/><stop offset="1" stop-color="#d9722f"/></linearGradient>
<linearGradient id="waferScroll-rainbow" x1="0" x2="1"><stop offset="0" stop-color="#f59ab5"/><stop offset=".35" stop-color="#f8d568"/><stop offset=".65" stop-color="#8fdcb0"/><stop offset="1" stop-color="#8db8f4"/></linearGradient>
</defs>`;

// 左端的石英砂，往右漸少
export function sand() {
  const n = rng(77); let g = '';
  for (let i = 0; i < 260; i++) {
    const x = n() * 190, y = S + 8 + n() * 270, k = x / 190;
    if (n() < k * .75) continue;
    g += c(x.toFixed(1), (y).toFixed(1), (2.2 + n() * 5.5 * (1 - k * .5)).toFixed(1), ['#e9d3a0', '#d9b877', '#f4e6c3', '#c9a567'][i % 4], '', 'opacity=".95"');
  }
  return g;
}

function base() {
  let g = r(0, S, 2198, 290, 'url(#waferScroll-si)') + sand(), d = '';
  for (let x = 140; x < 2200; x += 20) for (let y = S + 118; y < S + 290; y += 20) d += `M${x} ${y}h.01`;
  g += `<path d="${d}" stroke="${M.siL}" stroke-width="2.6" stroke-linecap="round" opacity=".42"/>`;
  g += `<path d="M0 ${S}H2198" stroke="${M.siL}" stroke-width="2"/>`;
  return g;
}

// 晶棒：籽晶、頸、肩、晶身、尾錐；晶身上的弧線是切片的刀痕。片子和晶身一樣寬，因為就是從這一段切下來的
const ingot = (cx, h) => p(`M${cx - 2} 232C${cx - 4} 262 ${cx - h + 2} 268 ${cx - h} 302V474C${cx - h} 492 ${cx - 6} 502 ${cx} ${S}C${cx + 6} 502 ${cx + h} 492 ${cx + h} 474V302C${cx + h - 2} 268 ${cx + 4} 262 ${cx + 2} 232Z`, 'url(#waferScroll-ing)', M.siL)
  + r(cx - 5, 168, 10, 64, M.siL, M.siL) + p(`M${cx} 128V168`, '', M.siL)
  + [0, 1, 2, 3].map(i => p(`M${cx - h} ${412 + i * 17}a${h} ${h * .2} 0 0 0 ${h * 2} 0`, '', M.siL)).join('');
const slices = (cx, h) => [0, 1, 2, 3].map(i => { const y = S - h * .2 - 6 - i * 17; return p(`M${cx - h} ${y}v5a${h} ${h * .2} 0 0 0 ${h * 2} 0v-5`, M.siL, M.siL) + `<ellipse cx="${cx}" cy="${y}" rx="${h}" ry="${h * .2}" fill="url(#waferScroll-ing)" stroke="${M.siL}" stroke-width="1.4"/>`; }).join('');

export const st = [
  // 01 長晶：晶棒，旁邊是切片
  x => ingot(x + 52, 40) + slices(x + 150, 40),
  // 02 熱氧化：氧化層約 44% 長在原始表面以下
  x => r(x + 12, S - 56, 176, 100, M.ox, M.oxL) + p(`M${x + 12} ${S}H${x + 188}`, '', M.oxL, 'stroke-dasharray="7 6"')
    + [[40, 330], [92, 288], [148, 342], [66, 400], [128, 412]].map(([a, b]) => c(x + a, b, 9, '#dcecfb', M.oxL) + c(x + a + 14, b + 5, 9, '#dcecfb', M.oxL)).join('')
    + [50, 100, 150].map(a => p(`M${x + a} 428v24m-5 -8l5 8l5 -8`, '', M.oxL)).join(''),
  // 03 微影：光罩上三條縫，經透鏡縮成四分之一；阻劑上每次曝光都是同樣三條，正在曝第三格
  x => p(`M${x + 86} 132H${x + 114}L${x + 152} 176H${x + 48}Z`, 'url(#waferScroll-beam)')
    + [-1, 0, 1].map(i => { const at = (w, y) => [`${x + 100 + (i * 32 - 8) * w} ${y}`, `${x + 100 + (i * 32 + 8) * w} ${y}`], beam = (a, b) => p(`M${a[0]}L${a[1]}L${b[1]}L${b[0]}Z`, 'url(#waferScroll-beam)'); return beam(at(1, 192), at(.75, 300)) + beam(at(.7, 318), at(.25, S - 68)); }).join('')
    + r(x + 34, 176, 132, 16, GLASS, M.oxL) + [[34, 26], [76, 16], [108, 16], [140, 26]].map(([a, w]) => r(x + a, 192, w, 8, M.ink)).join('')
    + `<ellipse cx="${x + 100}" cy="309" rx="58" ry="17" fill="${GLASS}" stroke="${M.oxL}" stroke-width="1.8"/><ellipse cx="${x + 100}" cy="304" rx="40" ry="7" fill="${M.bg}" opacity=".8"/>`
    + r(x + 12, S - 22, 176, 22, M.ox, M.oxL) + r(x + 12, S - 68, 176, 46, M.res, M.resL)
    + [24, 57, 90].map(a => [0, 8, 16].map(b => r(x + a + b, S - 67, 4, 44, '#fff6d6')).join('')).join(''),
  // 04 乾蝕刻：遮罩、離子、垂直側壁
  x => r(x + 6, 300, 188, 130, 'url(#waferScroll-plasma)', '', 'rx="60"')
    + [10, 58, 106, 154].map(a => r(x + a, S - 22, 36, 22, M.nit, M.nitL) + r(x + a, S - 46, 36, 24, M.res, M.resL)).join('')
    + [46, 94, 142].map(a => p(`M${x + a} ${S - 1}L${x + a + 1.5} ${S + 76}H${x + a + 10.5}L${x + a + 12} ${S - 1}Z`, M.bg) + p(`M${x + a} ${S}L${x + a + 1.5} ${S + 76}H${x + a + 10.5}L${x + a + 12} ${S}`, '', M.siL)
      + p(`M${x + a + 6} 372V${S + 62}m-3 -9l3 9l3 -9`, '', '#a13fb8')).join('')
    + [[34, 352], [70, 338], [112, 366], [158, 346], [140, 392], [50, 396]].map(([a, b]) => c(x + a, b, 5, M.bg, '#a13fb8')).join(''),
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
  x => [30, 78, 126, 168].map(a => r(x + a, S - 8, 22, 74, M.ox, M.oxL)).join('')
    + p(`M${x + 4} ${S - 8}V${S - 58}c12 -22 20 -22 28 -6c8 16 20 14 26 0c8 -20 18 -22 28 -6c4 8 10 12 16 14V${S - 8}Z`, M.ox, M.oxL)
    + r(x + 4, S - 8, 26, 8, M.nit, M.nitL) + r(x + 52, S - 8, 26, 8, M.nit, M.nitL) + r(x + 100, S - 8, 26, 8, M.nit, M.nitL) + r(x + 148, S - 8, 20, 8, M.nit, M.nitL) + r(x + 190, S - 8, 6, 8, M.nit, M.nitL)
    + r(x + 108, S - 40, 88, 32, '#f1d9a8', '#8a6420') + [122, 142, 162, 182].map(a => r(x + a, S - 26, 6, 18, '#fff8e6', '#8a6420')).join('')
    + r(x + 104, S - 78, 96, 38, FRAME, M.siL, 'rx="4"') + r(x + 142, 330, 20, 112, STRUT, M.siL) + p(`M${x + 118} 356c10 -26 58 -26 68 0m-2 -12l2 12l-12 -1`, '', M.siL),
  // 08 清洗：藥液沖下來往兩側流，表面的微粒離開矽、跟著液流走；微粒都在液體裡
  x => p(`M${x + 4} ${S}V${S - 104}c22 -9 40 7 64 0s42 -8 62 0s44 7 66 -1V${S}Z`, 'url(#waferScroll-liq)', '#1583a3')
    + [18, 58, 98, 138, 174].map(a => r(x + a, S - 48, 14, 48, M.si, M.siL)).join('')
    + p(`M${x + 76} 236h48l-14 34h-20z`, FRAME, M.siL) + r(x + 88, 120, 24, 116, PANEL, M.siL)
    + p(`M${x + 94} 270L${x + 86} ${S - 108.5}H${x + 114}L${x + 106} 270Z`, 'url(#waferScroll-liq)')
    + [-1, 1].map(d => p(`M${x + 100 + d * 4} ${S - 98}C${x + 100 + d * 6} ${S - 82} ${x + 100 + d * 14} ${S - 78} ${x + 100 + d * 28} ${S - 78}H${x + 100 + d * 90}m${-d * 9} -6l${d * 9} 6l${-d * 9} 6`, '', FLOW, 'style="stroke-width:2.4"')).join('')
    + [[45, 14, 22], [145, 54, 10]].map(([a, b, h]) => p(`M${x + a} ${S - b - 7}v${-h}m-4 6l4 -6l4 6`, '', FLOW, 'style="stroke-width:2"')).join('')
    + [[28, 78], [62, 78], [45, 6], [145, 53], [138, 78], [172, 78]].map(([a, b]) => c(x + a, S - b, 4.5, M.ink)).join(''),
  // 09 銅導線：越往上越寬越厚
  x => { let y = S, g = ''; const L = [['w', 40], ['m', 18, 7, 13], ['v', 14, 7, 7], ['h', 18], ['v', 16, 5, 9], ['m', 28, 5, 20], ['v', 20, 3, 14], ['h', 28], ['v', 24, 3, 16], ['m', 46, 3, 38], ['v', 28, 2, 22], ['h', 62]];
    const H = L.reduce((a, b) => a + b[1], 0); g += r(x + 8, S - H - 12, 184, H + 12, M.ulk, '#7f9cc4');
    // 接觸對準第一層金屬（間距 184/7）：落在矽上的四根與三個閘極交錯，中間那個閘極另有一根短接觸落在頂上
    const m1 = i => x + 8 + 184 * (i + .5) / 7;
    [1, 3, 5].forEach(i => { const a = m1(i); g += p(`M${a - 7} ${S - 24}C${a - 10} ${S - 20} ${a - 11.5} ${S - 8} ${a - 11.5} ${S}H${a + 11.5}C${a + 11.5} ${S - 8} ${a + 10} ${S - 20} ${a + 7} ${S - 24}Z`, M.nit, M.nitL) + r((a - 7).toFixed(1), S - 24, 14, 24, M.poly, M.polyL); });
    [0, 2, 3, 4, 6].forEach(i => { g += r((m1(i) - 5).toFixed(1), S - 40, 10, i === 3 ? 16 : 40, M.w, M.wL); });
    L.forEach(([k, h, n, w]) => { y -= h; if (k === 'w') return; if (k === 'h') g += r(x + 16, y, 168, h, 'url(#waferScroll-cu)', M.cuL); else for (let i = 0; i < n; i++) { const cx = x + 8 + 184 * (i + .5) / n; g += r((cx - w / 2).toFixed(1), y, w, h, 'url(#waferScroll-cu)', M.cuL); } if (k !== 'v') g += p(`M${x + 8} ${y}H${x + 192}`, '', M.nitL, 'opacity=".55"'); });
    return g; },
  // 10 GAA：三片奈米片，四面環繞；接觸穿過頂上的氮化矽，落在閘極金屬上
  x => r(x + 8, S, 54, 60, M.ox, M.oxL) + r(x + 138, S, 54, 60, M.ox, M.oxL)
    + r(x + 22, 214, 156, 306, M.mg, M.mgL) + r(x + 22, 190, 156, 24, M.nit, M.nitL) + r(x + 74, 112, 52, 102, M.w, M.wL) + r(x + 60, 84, 80, 28, 'url(#waferScroll-cu)', M.cuL)
    + [250, 334, 418].map(y => r(x + 40, y - 9, 120, 52, M.hk, M.hkL, 'rx="14"') + r(x + 46, y - 3, 108, 40, M.ox, M.oxL, 'rx="9"') + r(x + 51, y + 2, 98, 30, 'var(--opener-si-hi, #d3dce5)', M.siL, 'rx="5"')).join('')
    // 閘極底下：high-k 沿矽凸台與兩側隔離氧化層表面走，矽面上再隔一層薄氧化層
    + p(`M${x + 22} ${S}V${S - 7}H${x + 51}V${S - 37}H${x + 149}V${S - 7}H${x + 178}V${S}Z`, M.hk, M.hkL) + r(x + 57, S - 31, 86, 31, M.ox, M.oxL)
    + r(x + 62, S - 26, 76, 32, M.si, '') + p(`M${x + 62} ${S}V${S - 26}H${x + 138}V${S}`, '', M.siL),
  // 11 量測：電子束垂直打在一條線上，二次電子飛到側面的偵測器；線兩旁的箭頭是量到的線寬
  x => p(`M${x + 52} 96H${x + 148}V252L${x + 116} 322H${x + 84}L${x + 52} 252Z`, TOOL, M.siL) + [124, 188].map(y => r(x + 62, y, 26, 24, 'url(#waferScroll-cu)', M.cuL) + r(x + 112, y, 26, 24, 'url(#waferScroll-cu)', M.cuL)).join('')
    + [24, 62, 100, 138, 176].map(a => r(x + a - 11, S - 62, 22, 62, M.si, M.siL)).join('') + r(x + 90, S - 65, 20, 5, '#e0452b')
    + p(`M${x + 100} 96V${S - 66}`, '', '#2f6fc0', 'style="stroke-width:3"') + p(`M${x + 97} 322L${x + 98} ${S - 66}H${x + 102}L${x + 103} 322Z`, '#7fb2ee', '', 'opacity=".55"')
    + [[122, 420, 148, 386], [130, 430, 158, 398]].map(([a, b, q, y]) => p(`M${x + 105} ${S - 68}Q${x + a} ${b} ${x + q} ${y}`, '', M.nitL, 'stroke-dasharray="3 6" stroke-linecap="round"')).join('')
    + `<g transform="rotate(-38 ${x + 168} 374)">${r(x + 154, 360, 40, 28, M.nit, M.nitL, 'rx="3"') + r(x + 148, 363, 7, 22, PANEL, M.nitL)}</g>`
    + p(`M${x + 75} ${S - 28}H${x + 88}m-5 -4l5 4l-5 4M${x + 125} ${S - 28}H${x + 112}m5 -4l-5 4l5 4`, '', M.ink),
  // 12 先進封裝：HBM、SoC、中介層、基板
  // 封裝已離開矽晶圓：長卷的矽塊只畫到這一站之前（見 base）
  x => { let g = [16, 44, 72, 100, 128, 156, 184].map(a => c(x + a, S + 16, 11, FRAME, M.siL)).join('');
    g += r(x + 2, S - 38, 196, 44, M.org, '#2f6d3a') + [S - 28, S - 16, S - 5].map(y => p(`M${x + 12} ${y}H${x + 188}`, '', M.cuL, 'opacity=".8"')).join('');
    g += [0, 1, 2, 3, 4, 5, 6, 7].map(i => c(x + 29.5 + i * 20, S - 45, 7, FRAME, M.siL)).join('');
    g += r(x + 10, S - 84, 180, 32, M.si, M.siL) + [26, 46, 66, 86, 106, 126, 146, 166].map(a => r(x + a, S - 84, 7, 32, 'url(#waferScroll-cu)', M.cuL)).join('');
    g += Array.from({ length: 21 }, (_, i) => c(x + 17 + i * 8.3, S - 88, 3, M.cu, M.cuL)).join('');
    g += r(x + 64, S - 210, 72, 118, '#8aa6cc', M.dopL) + r(x + 64, S - 104, 72, 12, M.dop, M.dopL);
    [14, 142].forEach(a => { for (let i = 0; i < 9; i++) g += r(x + a, S - 106 - i * 13, 44, i ? 11 : 14, i ? '#b9e0c8' : M.nit, M.nitL); g += [10, 22, 34].map(k => p(`M${x + a + k} ${S - 199}V${S - 92}`, '', M.cuL)).join(''); });
    return g + r(x + 4, S - 250, 192, 28, FRAME, M.siL, 'rx="4"') + r(x + 10, S - 222, 180, 11, PANEL, M.siL); }
];

/** 長卷的 SVG 內容，搭配 viewBox="0 80 2400 550" */
export const waferScrollSvg = () => DEFS + base() + st.map((draw, i) => draw(i * 200)).join('');

/**
 * 全景圖左側的剖面：同一個位置從裸矽一路疊到封裝，step 是 1–12。viewBox="0 0 640 440"，矽表面在 y=340。
 * 光阻只在微影與蝕刻兩站出現，蝕刻後就去除。
 */
export function stationStackSvg(step, isEn) {
  const Y = 340, at = n => step >= n, on = n => step === n;
  const labelInk = 'var(--ds-paper-ink, #0f172a)';
  const t = (x, y, zh, en) => `<text x="${x}" y="${y}" text-anchor="middle" fill="${labelInk}">${isEn ? en : zh}</text>`;
  const line = (d, s, o = '') => p(d, '', s, o);
  const cu = 'url(#waferScroll-cu)';
  let g = r(0, Y, 640, 100, 'url(#waferScroll-si)'), dots = '';
  for (let x = 10; x < 640; x += 20) for (let y = Y + 74; y < 440; y += 20) dots += `M${x} ${y}h.01`;
  g += `<path d="${dots}" stroke="${M.siL}" stroke-width="2.6" stroke-linecap="round" opacity=".5"/>` + line(`M0 ${Y}H640`, M.siL);

  // 01 長晶：晶棒與切下的晶圓
  if (on(1)) g += `<g transform="translate(0 -76) scale(.8)">${ingot(275, 80) + slices(500, 80)}</g>` + line('M296 292h30m-10 -7l10 7l-10 7', M.ink);

  // 02 熱氧化：虛線是原本的矽表面，氧化層約 44% 長在它下面。隔離完成後不再單獨畫
  if (at(2) && !at(5)) g += r(0, Y - 15, 640, 27, M.ox, M.oxL) + line(`M0 ${Y}H640`, M.oxL, 'stroke-dasharray="7 6"');
  if (on(2)) g += [[70, 210], [190, 160], [300, 226], [420, 150], [540, 214], [130, 262], [360, 276], [600, 270]].map(([a, b]) => c(a, b, 10, '#dcecfb', M.oxL) + c(a + 16, b + 6, 10, '#dcecfb', M.oxL)).join('')
    + [160, 320, 480].map(a => line(`M${a} 288v26m-6 -9l6 9l6 -9`, M.oxL)).join('') + t(320, 112, '氧氣進入，表面長出氧化層', 'Oxygen grows an oxide layer');

  // 03 微影、04 蝕刻：光阻開兩個窗，蝕刻成兩側的隔離溝槽；剛蝕刻完的溝槽上方是開的
  if (on(4)) g += [96, 484].map(x => p(`M${x} ${Y - 17}L${x + 4} ${Y + 62}H${x + 56}L${x + 60} ${Y - 17}Z`, M.bg) + line(`M${x} ${Y - 15}L${x + 4} ${Y + 62}H${x + 56}L${x + 60} ${Y - 15}`, M.siL)).join('');
  if (at(5)) g += [96, 484].map(x => p(`M${x} ${Y}L${x + 4} ${Y + 62}H${x + 56}L${x + 60} ${Y}Z`, M.ox, M.oxL)).join('');
  if (at(3) && !at(5)) g += [[0, 96], [156, 328], [544, 96]].map(([x, w]) => r(x, Y - 65, w, 50, M.res, M.resL)).join('') + t(320, Y - 34, '光阻', 'Photoresist');
  // 光罩與透鏡都比這一小塊晶圓大得多，左右畫出框；光罩的縫比光阻的窗寬，過了透鏡才縮小
  if (on(3)) g += r(0, 0, 640, 74, 'url(#waferScroll-beam)', '', 'opacity=".6"') + [v => v, v => 640 - v].map(X => { const ray = f => `M${X(6 + 84 * f)} 90L${X(12 + 84 * f)} 162L${X(96 + 60 * f)} `; return p(`${ray(0)}${Y - 65}H${X(156)}L${X(96)} 162L${X(90)} 90Z`, 'url(#waferScroll-beam)') + line([.27, .5, .73].map(f => ray(f) + (Y - 68)).join(''), M.resL, 'class="anim-beam"'); }).join('')
    + [96, 484].map(x => r(x, Y - 65, 60, 50, '#fff0b8', M.resL, 'stroke-dasharray="4 3"')).join('')
    + r(-4, 74, 648, 16, GLASS, M.oxL) + [[-4, 10], [90, 460], [634, 10]].map(([x, w]) => r(x, 90, w, 8, M.ink)).join('') + t(320, 126, '光罩', 'Photomask')
    + `<ellipse cx="320" cy="162" rx="350" ry="18" fill="${GLASS}" stroke="${M.oxL}" stroke-width="1.8"/><ellipse cx="320" cy="156" rx="250" ry="7" fill="${M.bg}" opacity=".8"/>`
    + t(320, 226, '微影光阻開窗（CD）', 'Litho Opening (CD)') + line(`M${isEn ? 214 : 240} 228L162 268M${isEn ? 426 : 400} 228L478 268`, M.ink);
  if (on(4)) g += r(30, 60, 580, 190, 'url(#waferScroll-plasma)', '', 'rx="80"') + [110, 126, 142, 498, 514, 530].map(x => line(`M${x} 150V${Y + 34}m-5 -10l5 10l5 -10`, '#a13fb8', 'class="anim-ion"')).join('')
    + t(320, 120, '電漿離子垂直往下打', 'Plasma ions strike straight down') + t(320, Y + 46, '隔離溝槽', 'Isolation trench') + line(`M${isEn ? 234 : 268} ${Y + 41}H160M${isEn ? 406 : 372} ${Y + 41}H480`, M.ink);

  // 05 佈植：源極、汲極對準閘極；閘極先用多晶矽佔位
  if (at(5) && !at(10)) g += p(`M160 ${Y}H280C282 ${Y + 34} 268 ${Y + 52} 160 ${Y + 52}Z`, M.dop, M.dopL) + p(`M480 ${Y}H360C358 ${Y + 34} 372 ${Y + 52} 480 ${Y + 52}Z`, M.dop, M.dopL)
    + t(215, Y + 32, 'S (N+)', 'S (N+)') + t(425, Y + 32, 'D (N+)', 'D (N+)');
  if (on(5)) g += r(276, Y - 6, 88, 6, M.ox, M.oxL) + r(276, Y - 80, 88, 74, M.poly, M.polyL) + t(320, Y - 38, '閘極', 'Gate')
    + [176, 206, 236, 404, 434, 464].map((x, i) => line(`M${x - 14} ${150 + i % 3 * 18}L${x} ${Y - 6}m-8 -10l8 10l5 -12`, M.dopL, 'class="anim-ion"') + c(x - 14, 143 + i % 3 * 18, 7, M.dop, M.dopL)).join('') + t(320, 112, '離子打進閘極兩側的矽', 'Ions enter the silicon beside the gate');

  // 06 沉積：絕緣層填滿兩側，閘極換成 high-k 與金屬；磨平之前 high-k 和金屬都還蓋住整片表面
  if (at(6)) g += r(0, Y - 80, 264, 80, M.ulk, '#7f9cc4') + r(376, Y - 80, 264, 80, M.ulk, '#7f9cc4') + r(264, Y - 80, 12, 80, M.nit, M.nitL) + r(364, Y - 80, 12, 80, M.nit, M.nitL)
    + r(276, Y - 80, 88, 80, M.hk, M.hkL) + r(284, Y - 80, 72, 72, M.mg, M.mgL);
  if (on(6)) g += p(`M0 ${Y - 80}V${Y - 88}H284V${Y - 8}H356V${Y - 88}H640V${Y - 80}H364V${Y}H276V${Y - 80}Z`, M.hk, M.hkL) + p(`M0 ${Y - 88}V${Y - 118}H268C290 ${Y - 118} 296 ${Y - 104} 320 ${Y - 104}S350 ${Y - 118} 372 ${Y - 118}H640V${Y - 88}H356V${Y - 8}H284V${Y - 88}Z`, M.mg, M.mgL)
    + [[80, 150], [150, 104], [230, 160], [300, 120], [390, 164], [470, 108], [560, 152], [340, 176]].map(([a, b], i) => c(a, b, i % 2 ? 7 : 9, i % 2 ? '#c9b8f6' : FRAME, i % 2 ? M.hkL : M.mgL)).join('')
    + t(320, 66, '一層一層鋪上 high-k 與金屬', 'High-k and metal, layer by layer');
  if (at(6) && !at(10)) g += t(320, Y - 34, 'HKMG', 'HKMG');
  // 研磨墊比晶粒大得多，左右都畫出框；溝槽裡是研磨液
  if (on(7)) g += r(-4, Y - 116, 648, 36, '#f1d9a8', '#8a6420') + Array.from({ length: 13 }, (_, i) => r(36 + i * 46, Y - 102, 14, 22, '#a5e0ec', '#8a6420') + [[39.5, 93], [45, 88.5], [45.5, 97.5]].map(([a, b]) => c(a + i * 46, Y - b, 1.5, M.ink)).join('')).join('') + r(-4, Y - 158, 648, 42, FRAME, M.siL)
    + line(`M230 ${Y - 137}H410m-12 -7l12 7l-12 7M242 ${Y - 144}l-12 7l12 7`, M.ink) + t(320, 72, '研磨墊把表面磨平', 'The pad grinds the surface flat') + t(320, 112, '為便於對照，把晶圓面朝上繪製', 'Drawn wafer side up for comparison');
  // 藥液沖到表面往兩側流，微粒離開表面後在液體裡被帶走
  if (on(8)) g += p(`M0 ${Y - 80}V${Y - 150}c50 -12 90 10 160 0s110 -10 160 0s100 10 160 0s110 -9 160 0V${Y - 80}Z`, 'url(#waferScroll-liq)', '#1583a3') + p('M292 90h56l-16 34h-24z', FRAME, M.siL) + r(306, 40, 28, 50, PANEL, M.siL) + p(`M308 124L296 ${Y - 153}L344 ${Y - 147}L332 124Z`, 'url(#waferScroll-liq)')
    + [-1, 1].map(d => line(`M${320 + d * 9} ${Y - 140}C${320 + d * 11} ${Y - 122} ${320 + d * 26} ${Y - 115} ${320 + d * 48} ${Y - 115}H${320 + d * 306}m${-d * 13} -8l${d * 13} 8l${-d * 13} 8`, FLOW, 'style="stroke-width:3"') + [70, 210].map(a => c(320 + d * a + d * 30, Y - 115, 6, M.ink)).join('')
      + c(320 + d * 150, Y - 87, 6, M.ink) + line(`M${320 + d * 158} ${Y - 92}C${320 + d * 168} ${Y - 96} ${320 + d * 174} ${Y - 99} ${320 + d * 180} ${Y - 108}m${-d * 8} 3l${d * 8} -3l${d * 1} 9`, FLOW, 'style="stroke-width:2.2"')).join('') + t(160, 132, '藥液帶走微粒', 'Particles washed away');

  // 09 導線：鎢接觸、第一層銅、導孔、第二層銅
  if (at(9)) {
    const top = Y - (at(10) ? 74 : 0);
    g += r(0, Y - 180, 640, 100, M.ulk, '#7f9cc4') + line(`M0 ${Y - 108}H640M0 ${Y - 132}H640M0 ${Y - 152}H640`, M.nitL, 'opacity=".55"')
      + [205, 435].map(x => r(x - 9, Y - 108, 18, top - Y + 108, M.w, M.wL)).join('') + r(311, Y - 108, 18, 28, M.w, M.wL)
      + [[30, 70], [165, 80], [290, 60], [395, 80], [540, 70]].map(([x, w]) => r(x, Y - 132, w, 24, cu, M.cuL)).join('')
      + [205, 435, 575].map(x => r(x - 8, Y - 152, 16, 20, cu, M.cuL)).join('') + [[40, 240], [406, 58], [546, 68]].map(([x, w]) => r(x, Y - 180, w, 28, cu, M.cuL)).join('')
      + t(160, Y - 160, '銅導線', 'Copper line') + t(505, Y - 137, 'Via', 'Via');
    if (on(9)) g += line(`M50 ${Y - 188}H270M412 ${Y - 188}H458M552 ${Y - 188}H608`, M.cuL, 'class="anim-data-flow"') + t(320, 120, '先挖槽再填銅，一層疊一層', 'Etch the trench, fill it with copper, repeat');
  }

  // 10 GAA：源極、汲極加高，閘極裡換成三片奈米片
  if (at(10)) g += [[160, 104], [376, 104]].map(([x, w]) => r(x, Y - 74, w, 88, M.dop, M.dopL)).join('') + r(276, Y - 80, 88, 80, M.mg, M.mgL)
    + [Y - 71, Y - 45, Y - 19].map(y => r(276, y - 3, 88, 16, M.hk, M.hkL) + r(264, y, 112, 10, PANEL, M.siL)).join('') + r(276, Y - 4, 88, 4, M.hk, M.hkL) + t(210, Y - 24, 'S (N+)', 'S (N+)') + t(430, Y - 24, 'D (N+)', 'D (N+)');
  // 上方是把閘極切開、沿通道方向看進去的放大圖：每片奈米片四面都是 high-k，外面填滿金屬
  if (on(10)) g += t(320, 24, '閘極四面包住三片通道', 'The gate wraps all sides of three channels') + r(252, 38, 136, 108, M.mg, M.mgL) + [50, 82, 114].map(y => r(276, y, 88, 24, M.hk, M.hkL, 'rx="8"') + r(282, y + 6, 76, 12, PANEL, M.siL, 'rx="3"')).join('')
    + line(`M252 146L285 157V${Y - 82}M388 146L355 157V${Y - 82}`, M.ink) + t(158, 74, '奈米片', 'Nanosheet') + line('M216 68H284', M.ink) + t(482, 74, 'HKMG', 'HKMG') + line('M444 68H378', M.ink);
  if (step > 10) g += t(320, Y + 40, '奈米片', 'Nanosheet') + line(`M320 ${Y + 20}V${Y - 13}`, M.ink) + t(254, Y - 88, 'HKMG', 'HKMG') + line(`M280 ${Y - 82}L292 ${Y - 74}`, M.ink);

  // 11 量測：電子束在同一條線的兩個邊緣之間來回掃，訊號回到側面的偵測器
  if (on(11)) g += p('M397 6H473V42L443 72H427L397 42Z', TOOL, M.siL) + r(407, 18, 56, 14, cu, M.cuL) + p(`M431 72H439L464 ${Y - 180}H406Z`, '#7fb2ee', '', 'opacity=".4"') + line(`M435 72V${Y - 181}`, '#2f6fc0', 'class="anim-beam"')
    + line(`M466 ${Y - 184}Q500 128 540 112M468 ${Y - 180}Q510 142 552 126`, '#1b7a45', 'stroke-dasharray="3 5"') + r(536, 88, 62, 22, M.nit, M.nitL, 'transform="rotate(-32 567 99)"')
    + line(`M407 ${Y - 166}H463m-8 -5l8 5l-8 5M415 ${Y - 171}l-8 5l8 5`, M.ink) + t(196, 100, '電子束掃過表面，量線寬', 'E-beam measures line width');

  // 12 針測與封裝：護層、凸塊、探針卡、封裝基板、切割道
  if (at(12)) g += r(0, Y - 196, 640, 16, M.nit, M.nitL) + [100, 230, 435, 580].map(x => r(x - 16, Y - 196, 32, 16, cu, M.cuL) + c(x, Y - 212, 18, FRAME, M.siL)).join('')
    + r(64, 42, 202, 16, FRAME, M.siL) + [100, 230].map(x => p(`M${x - 7} 58H${x + 7}L${x + 2} ${Y - 231}H${x - 2}Z`, M.w, M.wL)).join('') + [12, 628].map(x => line(`M${x} 90V440`, '#b42318', 'stroke-dasharray="8 6"')).join('')
    + r(398, 48, 218, 30, M.org, '#2f6d3a') + [435, 580].map(x => r(x - 16, 78, 32, 7, cu, M.cuL)).join('') + line('M507 86v32m-6 -9l6 9l6 -9', M.ink)
    + t(166, 30, '探針測電性', 'Probe test') + t(506, 34, '凸塊接到封裝', 'Bumps join the package') + t(isEn ? 560 : 588, 424, '切割道', 'Scribe line');

  g += t(isEn && at(12) ? 262 : 320, 428, '單晶矽基板（300mm &lt;100&gt;）', 'Single-Crystal Si Substrate (300mm &lt;100&gt;)');
  return (DEFS + g).replaceAll('waferScroll-', 'stack-');
}
