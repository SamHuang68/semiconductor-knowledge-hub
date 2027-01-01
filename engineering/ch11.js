import { renderEngineeringCard, bindEngineeringEvent, registerEngineeringCleanup, disposeEngineeringObject } from '../engineering-object-controls.js';
import { esc, svgTextLines, TEXTS } from './shared.js';
import { box, shape, dot, line, go, heat, TEAL, BLUE, VIOLET, SLATE } from '../pictorials/scenes.js';

// 圖中文字：13 單位字，換行用 \n
const label = (x, y, text, fill = '#334155', attrs = '', gap = 16) => `<text x="${x}" y="${y}" fill="${fill}" font-size="13" ${attrs}>${text.includes('\n') ? svgTextLines(text, x, y, gap) : text}</text>`;
const MID = 'text-anchor="middle"', BOLD = 'font-weight="700"';

// 井區與本章 FEOL 剖面圖同一套顏色：N 井藍、P 井粉紅
const NWELL = ['#b9d3ee', '#1d4e89'], PWELL = ['#fbdce8', '#be185d'];
const SIGE = 'epi', SIC = 'dopN', NISI = ['#57534e', '#292524'], TIN = ['#94a3b8', '#334155'], LINER = '#be185d';
// 主剖面的橫向尺寸：左 PMOS、右 NMOS。cx 閘極中心、half 活性區半寬、gate 閘極寬、sp 側牆厚、inner 源汲極內緣；
// SLIM 是手機直排的 400 寬版，畫法與高度都相同，只換這些數字
const WIDE = { x0: 40, x1: 760, cx: [232, 568], half: 120, cut: 8, well: 24, gate: 64, sp: 10, inner: 42, pull: [36, 12], m1: 46, m2: 58, off: 18, top: [190, 610, 270, 210], br: ' ', nb: '' };
const SLIM = { x0: 4, x1: 396, cx: [93, 307], half: 79, cut: 5, well: 8, gate: 56, sp: 7, inner: 35, pull: [27, 6], m1: 36, m2: 44, off: 0, top: [100, 300, 156, 120], br: '\n', nb: '\n' };
const mids = g => { const d = (g.inner + g.half) / 2; return g.cx.flatMap(c => [c - d, c, c + d]); }; // 源極、閘極、汲極的中心，插塞與 M1 都對齊這裡

// STI：槽口寬、槽底窄，頂面與矽表面齊平；y 是矽表面
const sti = (g, y, d = 66) => { const [a, b] = g.cx, h = g.half, k = g.cut; return shape('ox', `M${g.x0} ${y}H${a - h}L${a - h - k} ${y + d}H${g.x0}Z`) + shape('ox', `M${a + h} ${y}H${b - h}L${b - h - k} ${y + d}H${a + h + k}Z`) + shape('ox', `M${b + h} ${y}H${g.x1}V${y + d}H${b + h + k}Z`); };

// 閘極：kind 為 dummy（多晶矽假閘極）、slot（挖空）、metal（高介電層與金屬填回去）；w、h 是閘極寬高
function gate(cx, y, w, h, kind, sp = 10) {
  const x = cx - w / 2, side = [-1, 1].map(k => shape('nit', `M${cx + k * w / 2} ${y}V${y - h}C${cx + k * (w / 2 + sp * 0.7)} ${y - h} ${cx + k * (w / 2 + sp)} ${y - h * 0.8} ${cx + k * (w / 2 + sp)} ${y - h * 0.6}V${y}Z`)).join('');
  if (kind === 'slot') return side;
  if (kind === 'dummy') return box('ox', x, y - 3, w, 3, 0, 0.8) + box('poly', x, y - h, w, h - 3) + side;
  const a = w > 70 ? 6 : 4, b = a * 2;
  return box('hk', x, y - h, w, h, 0, 1) + box(TIN, x + a, y - h, w - 2 * a, h - a, 0, 1) + box('w', x + b, y - h, w - 2 * b, h - b, 0, 1) + side;
}

// 源汲極：先挖凹槽再長回去，頂面略高於矽表面；inner 靠側牆、outer 靠 STI
const epi = (m, inner, outer, y, d = 36) => shape(m, `M${inner} ${y - 7}H${outer}V${y}L${outer + (outer > inner ? 1 : -1) * d / 8} ${y + d}H${inner + (outer > inner ? 6 : -6)}L${inner} ${y + d * 0.55}Z`);
const deviceSD = (g, i, m, y) => epi(m, g.cx[i] - g.inner, g.cx[i] - g.half, y) + epi(m, g.cx[i] + g.inner, g.cx[i] + g.half, y);

// 主剖面：y 矽表面、b 基底底面、wd 井深、gh 閘極高
function section(g, step, y, b, wd, gh, en) {
  const kind = step >= 5 ? 'metal' : 'dummy', slim = g === SLIM, [p, n] = g.cx, mid = (p + n) / 2, ww = mid - 4 - g.x0 - g.well;
  return box('si', g.x0, y, g.x1 - g.x0, b - y)
    + (step >= 2 ? box(NWELL, g.x0 + g.well, y, ww, wd, 0, 1) + box(PWELL, mid + 4, y, ww, wd, 0, 1) : '')
    + (step >= 4 ? deviceSD(g, 0, SIGE, y) + deviceSD(g, 1, SIC, y) : '')
    + sti(g, y)
    + (step >= 5 ? mids(g).filter((_, i) => i % 3 !== 1).map(x => { const w = g.half - g.inner - 6; return box(NISI, x - w / 2, y - 13, w, 6, 0, 0.8); }).join('') : '')
    + (step >= 3 ? g.cx.map(c => gate(c, y, g.gate, gh, kind, g.sp)).join('') : '')
    + label(mid, y + (slim ? 26 : 32), slim ? 'STI\n(SiO₂)' : 'STI (SiO₂)', '#1e293b', `${MID} ${BOLD}`)
    + label(mid, b - 11, en ? 'P-type silicon substrate (&lt;100&gt;)' : 'P 型矽基底 (&lt;100&gt;)', '#334155', MID)
    + (step >= 2
      ? label(p, y + wd - 14, en ? 'N-well (PMOS region)' : 'N-Well（PMOS 區域）', '#12395f', `${MID} ${BOLD}`) + label(n, y + wd - 14, en ? 'P-well (NMOS region)' : 'P-Well（NMOS 區域）', '#831843', `${MID} ${BOLD}`)
      : label(p, y + 38, en ? `Active region 1${g.br}(PMOS)` : '活性區 1（PMOS）', '#334155', MID) + label(n, y + 38, en ? `Active region 2${g.br}(NMOS)` : '活性區 2（NMOS）', '#334155', MID))
    + (step >= 3 ? g.cx.map(c => kind === 'metal' ? label(c, y - gh / 2 + 5, en ? 'Gate' : '閘極', '#0f172a', `${MID} ${BOLD}`) : label(c + (slim && en ? 1.5 : 0), y - gh / 2 + (en ? -3 : 5), en ? 'Dummy\ngate' : '假閘極', '#0f172a', `${MID} ${BOLD}`)).join('') : '')
    + (step >= 4 ? ['SiGe S', '', 'SiGe D', 'Si:C S', '', 'Si:C D'].map((w, i) => w && label(mids(g)[i] + (slim ? 0 : i % 3 - 1), y + 18, w, '#0f172a', `${MID} ${BOLD}`)).join('') : '')
    // 應力方向：SiGe 往通道擠、Si:C 往外拉
    + (step === 4 ? [-1, 1].map(k => go(p + k * g.pull[0], y + 11, p + k * g.pull[1], y + 11, TEAL, 2.4) + go(n + k * g.pull[1], y + 11, n + k * g.pull[0], y + 11, TEAL, 2.4)).join('') : '');
}

// 上方的分格：三格或兩格，格與格之間是先後順序
const frame = (x, w, y = 62, h = 204) => box(['#ffffff', '#94a3b8'], x, y, w, h, 4, 1);
const X3 = [40, 288, 536], W3 = 224;
const next3 = y => go(266, y, 286, y, SLATE, 2) + go(514, y, 534, y, SLATE, 2);
// 三格一組：電腦並排、說明在圖下；手機上下排、圖在左說明在右（y、h 是窄格在原座標的上緣與高，at(i) 是第 i 格移到哪個高度）
function three(slim, arts, caps, arrowY, capY, { y, h, at, gap = 16 }) {
  const say = (x, yy, c) => label(x, yy, c, '#0f766e', `${MID} ${BOLD}`, gap);
  if (!slim) return arts.map((art, i) => frame(X3[i], W3) + art(X3[i])).join('') + next3(arrowY) + caps.map((c, i) => say(X3[i] + 112, capY(c), c)).join('');
  return arts.map((art, i) => `<g transform="translate(0 ${at(i) - y})">${frame(4, 392, y, h)}${art(8)}${say(311, y + h / 2 + 5 - (c => c * gap / 2)(caps[i].split('\n').length - 1), caps[i])}${i ? go(120, y - 17, 120, y - 1, SLATE, 2) : ''}</g>`).join('');
}

// 步驟 1：挖溝 → 填滿 → 磨平；氮化矽是硬遮罩也是研磨停止層
function stepSTI(en, g, at) {
  const y = 158, cut = x => shape('si', `M${x + 14} ${y}H${x + 72}L${x + 80} ${y + 66}H${x + 144}L${x + 152} ${y}H${x + 210}V${y + 82}H${x + 14}Z`) + box('nit', x + 14, y - 11, 58, 11) + box('nit', x + 152, y - 11, 58, 11);
  const fill = (x, top) => shape('ox', `M${x + 72} ${y - 11}V${y}L${x + 80} ${y + 66}H${x + 144}L${x + 152} ${y}V${y - 11}${top}Z`);
  const cap = en ? [`Etch shallow${g.br}trenches`, `Fill with${g.br}HDP-CVD SiO₂`, `Planarize${g.br}by CMP`] : ['蝕刻溝槽', `以 HDP-CVD SiO₂${g.nb || ' '}充填`, '經 CMP 平坦化'];
  return three(g === SLIM, [
    x => cut(x) + [96, 112, 128].map(d => go(x + d, 92, x + d, 214, VIOLET, 1.7)).join(''),
    x => cut(x) + fill(x, `H${x + 210}V${y - 42}H${x + 152}C${x + 140} ${y - 42} ${x + 130} ${y - 24} ${x + 112} ${y - 24}C${x + 94} ${y - 24} ${x + 84} ${y - 42} ${x + 72} ${y - 42}H${x + 14}V${y - 11}`),
    x => cut(x) + fill(x, '') + box(['#cbd5e1', '#475569'], x + 24, y - 25, 150, 14) + box('steel', x + 24, y - 47, 150, 22, 2) + line(`M${x + 99} ${y - 47}V${y - 72}`, '#475569', 5) + go(x + 180, y - 34, x + 204, y - 34, BLUE, 2)
  ], cap, 164, () => 257, { y: 78, h: 170, at });
}

// 步驟 2：兩次佈植輪流擋住另一側
function stepWell(en, g, at) {
  const slim = g === SLIM, y = 186, one = (x, m, side, name) => {
    const open = x + (side ? 196 : 40), shut = x + (side ? 14 : 174), xs = [0, 1, 2, 3, 4, 5].map(i => open + 14 + i * 17);
    return (slim ? frame(4, 392, 70, 192) : frame(x, 348)) + box('si', x + 14, y, 320, 68)
      + box(m, open - (side ? 14 : 14), y, 140, 48, 0, 1)
      + (side ? box(NWELL, x + 26, y, 140, 48, 0, 1) : '')
      + shape('ox', `M${x + 14} ${y}H${x + 38}L${x + 35} ${y + 30}H${x + 14}Z`) + shape('ox', `M${x + 154} ${y}H${x + 194}L${x + 190} ${y + 30}H${x + 158}Z`) + shape('ox', `M${x + 310} ${y}H${x + 334}V${y + 30}H${x + 313}Z`)
      + box('res', shut, y - 46, 160, 46)
      + xs.map(v => dot([VIOLET, ''], v, 102, 3.8) + go(v, 109, v, y + 30, VIOLET, 1.6)).join('')
      + label(shut + 80, y - 18, en ? 'Photoresist' : '光阻', '#78350f', `${MID} ${BOLD}`)
      + label(open + 57, 88, name, VIOLET, `${MID} ${BOLD}`);
  };
  const P = en ? 'Phosphorus (P⁺)' : '磷 (P⁺)', B = en ? 'Boron (B⁺)' : '硼 (B⁺)', anneal = (x, top, h) => go(x, top, x, top + h, SLATE, 2) + label(x + 12, top + 32, en ? 'Anneal' : '退火', '#9a3412', BOLD) + heat(x + 76, top + 38, 26, 24);
  if (slim) return `<g transform="translate(0 ${at(0) - 70})">${one(26, NWELL, 0, P)}</g><g transform="translate(0 ${at(1) - 70})">${one(26, PWELL, 1, B)}${go(200, 53, 200, 69, SLATE, 2)}${anneal(200, 264, 44)}</g>`;
  return one(40, NWELL, 0, P) + one(412, PWELL, 1, B) + go(389, 164, 411, 164, SLATE, 2) + anneal(400, 274, 56);
}

// 步驟 3：假閘極撐過高溫源汲極步驟，之後才挖掉換成高介電層與金屬
function stepGate(en, g, at) {
  const y = 184, slim = g === SLIM, one = (x, kind, sd) => {
    const c = x + 92;
    return box(NWELL, x + 10, y, 204, 40, 0, 1) + (sd ? shape(SIGE, `M${x + 10} ${y - 7}H${c - 53}V${y + 14}L${c - 60} ${y + 25}H${x + 10}Z`, 1) + shape(SIGE, `M${x + 214} ${y - 7}H${c + 53}V${y + 14}L${c + 60} ${y + 25}H${x + 214}Z`, 1) : '') + gate(c, y, 84, 78, kind, 11);
  };
  const cap = en ? [`Polysilicon${g.br}dummy gate`, slim ? 'Dummy gate\nremoved after\nhot source/drain\nsteps' : 'Dummy gate removed after\nhot source/drain steps', 'Replaced with\nthe real metal gate'] : ['多晶矽假閘極', '高溫源汲極步驟後\n挖掉假閘極', '換成真正的\n金屬閘極'];
  // 第一格的假閘極就是下方剖面裡的那一塊，用虛線連起來
  return (slim ? '' : line('M232 268V310', '#be185d', 1.4, '4 3')) + three(slim, [
    x => one(x, 'dummy') + line(`M${x + 142} 142H${x + 152}`, SLATE, 1.2) + label(x + 156, 138, en ? 'Si₃N₄\nspacer' : 'Si₃N₄\n側牆', '#166534', '', 15),
    x => one(x, 'slot', true) + go(x + 92, 166, x + 92, 92, SLATE, 2),
    x => one(x, 'metal', true) + line(`M${x + 131} 116L${x + 150} 96M${x + 125} 134L${x + 150} 124M${x + 112} 152H${x + 150}`, SLATE, 1.2)
      + label(x + 154, 98, 'HfO₂', '#6d28d9', BOLD) + label(x + 154, 128, 'TiN/TaN', '#334155', BOLD) + label(x + 154, 156, en ? 'Tungsten' : '鎢', '#1e3a4f', BOLD)
  ], cap, 148, c => c.includes('\n') ? 241 : 249, { y: 84, h: 148, at, gap: 15 });
}

// 步驟 4：晶格示意。SiGe 原子間距大，把通道往內擠；Si:C 間距小，把通道往外拉
function stepStrain(g, at) {
  const slim = g === SLIM;
  const one = (x, name, sd, pitch, big, r, extra, ext, inward) => {
    const L = x + 12, R = x + 336, a = x + 118, b = x + 230, rows = [105, 123, 141, 159, 177, 195, 213];
    const grid = (x0, x1, p, m, rad) => { const n = Math.floor((x1 - x0) / p), o = (x1 - x0 - n * p) / 2; return rows.map((y, j) => Array.from({ length: n + 1 }, (_, i) => dot((i * 2 + j) % 5 === 0 && m === sd ? extra : m, x0 + o + i * p, y, (i * 2 + j) % 5 === 0 && m === sd ? ext : rad, 0.9)).join('')).join(''); };
    return (slim ? frame(4, 392, 66, 192) : frame(x, 348)) + box([sd === 'epi' ? '#e3edf5' : '#e4e8ec', ''], L, 92, 106, 134) + box([sd === 'epi' ? '#e3edf5' : '#e4e8ec', ''], b, 92, 106, 134) + box(['#f8fafc', ''], a, 92, 112, 134)
      + line(`M${a} 92V226M${b} 92V226`, SLATE, 1.2, '4 3')
      + grid(L + 9, a - 10, pitch, sd, r) + grid(a + 9, b - 9, big, 'si', 5) + grid(b + 10, R - 9, pitch, sd, r)
      + (inward ? go(a - 16, 82, a + 34, 82, TEAL, 3) + go(b + 16, 82, b - 34, 82, TEAL, 3) : go(a + 34, 82, a - 16, 82, TEAL, 3) + go(b - 34, 82, b + 16, 82, TEAL, 3))
      + label(L + 53, 248, name, '#0f172a', `${MID} ${BOLD}`) + label(b + 53, 248, name, '#0f172a', `${MID} ${BOLD}`) + label(a + 56, 248, 'Si', '#334155', `${MID} ${BOLD}`)
      + label(x + 12, 86, inward ? 'PMOS' : 'NMOS', '#0f766e', BOLD);
  };
  return [x => one(x, 'SiGe', 'epi', 17.4, 13.4, 5.6, ['#1e3a5f', '#0f172a'], 7, true), x => one(x, 'Si:C', 'dopN', 12.4, 18.8, 4.6, ['#0f766e', '#134e4a'], 3.4, false)]
    .map((art, i) => slim ? `<g transform="translate(0 ${at(i) - 66})">${art(26)}</g>` : art([40, 412][i])).join('');
}

// 步驟 5：接觸孔落在矽化物上
function stepContact(en, g, at) {
  const slim = g === SLIM, y = 196, top = slim ? 92 : 76;
  const base = x => box(NWELL, x, y, 200, 40, 0, 1) + shape(SIGE, `M${x} ${y - 8}H${x + 128}V${y + 14}L${x + 118} ${y + 26}H${x}Z`);
  const film = x => box(NISI, x, y - 16, 128, 9, 0, 0.8);
  const gateAt = x => shape('nit', `M${x + 146} ${y}V${y - 56}C${x + 140} ${y - 56} ${x + 134} ${y - 46} ${x + 134} ${y - 34}V${y}Z`) + box('hk', x + 146, y - 56, 54, 56, 0, 1) + box(TIN, x + 151, y - 56, 49, 51, 0, 1) + box('w', x + 156, y - 56, 44, 46, 0, 1);
  const ild = (x, hole) => shape('ox', `M${x} ${y - 16}V${top}H${x + 200}V${y}H${x + 128}V${y - 16}Z`) + gateAt(x) + film(x) + box(hole, x + 44, top, 36, y - 16 - top, 0, 1.2);
  const cap = en ? [`NiSi at${g.br}source/drain`, `Deposit ILD0,${g.br}etch contact`, `Fill with${g.br}CVD tungsten`] : [`源汲極表面${g.nb}形成 NiSi`, `覆蓋 ILD0 後${g.nb}蝕刻接觸孔`, '以 CVD 鎢填充'];
  return three(slim, [
    x => base(x + 12) + gateAt(x + 12) + film(x + 12) + line(`M${x + 60} ${y - 12}V150`, SLATE, 1.2) + label(x + 60, 144, 'NiSi', '#292524', `${MID} ${BOLD}`),
    x => base(x + 12) + ild(x + 12, ['#ffffff', '#3b82f6']) + go(x + 74, top + 14, x + 74, 172, VIOLET, 2) + label(x + 150, top + (slim ? 24 : 30), 'ILD0', '#1e3a8a', `${MID} ${BOLD}`),
    x => base(x + 12) + ild(x + 12, 'w')
  ], cap, 150, () => 256, { y: 84, h: 160, at });
}

// 步驟 5、6 的 MOL：絕緣層填到矽面與 STI，插塞落在矽化物與閘極頂
const mol = (g, y, top) => box('ox', g.x0, top, g.x1 - g.x0, y - top);
const plugs = (g, y, top, gh) => mids(g).map((x, i) => box('w', x - 6, top, 12, (i % 3 === 1 ? y - gh : y - 13) - top, 0, 1)).join('');

// 步驟 6：每支插塞各接一條 M1；M2 與導通孔一體成型；中間省略的層以斷裂帶表示，越往上越粗
function beol(g, m1, en) {
  const slim = g === SLIM, P = mids(g), mid = (g.x0 + g.x1) / 2, [u0, u1, wide, narrow] = g.top;
  const cu = d => shape([LINER, ''], d(2.5)) + shape(['#f4b183', ''], d(0));
  // T 形：上寬 w、上緣 t、線厚 h、下方導通孔到 b（v 是導通孔寬，0 表示沒有）；off 讓導線偏向一側
  const tee = (x, w, t, h, v = 0, b = 0, off = 0) => cu(o => `M${x + off - w / 2 - o} ${t}H${x + off + w / 2 + o}V${t + h + o}${v ? `H${x + v / 2 + o}V${b}H${x - v / 2 - o}V${t + h + o}` : ''}H${x + off - w / 2 - o}Z`);
  const cap = y => box(['#bbf7d0', '#15803d'], g.x0, y - 3, g.x1 - g.x0, 3, 0, 0.6);
  const t2 = m1 - 58, brk = t2 - (slim ? 43 : 17), n = slim ? 26 : 48, dx = slim ? 15.4 : 15.2; // 窄版在 M2 上方多留一行放說明
  const tag = (x, y, w, a = BOLD) => label(x, y, w, '#9a3412', a), side = slim ? mid : 52, aside = slim ? `${MID} ${BOLD}` : BOLD;
  return box('low', g.x0, 62, g.x1 - g.x0, m1 + 32 - 62)
    + P.map(x => tee(x, g.m1, m1, 32)).join('') + cap(m1)
    + [[0, 0], [2, -g.off], [3, g.off], [5, 0]].map(([i, off]) => tee(P[i], g.m2, t2, 32, 14, m1, off)).join('') + cap(t2)
    + [u0, u1].map(x => tee(x, narrow, 136, 38, 30, brk - 2)).join('') + cap(136)
    + [u0, u1].map(x => tee(x, wide, 70, 42, 40, 136)).join('') + cap(70)
    + `<path d="M${g.x0 - 4} ${brk - 5}${Array.from({ length: n }, (_, i) => `l${dx} ${i % 2 ? -6 : 6}`).join('')}V${brk + 5}${Array.from({ length: n }, (_, i) => `l-${dx} ${i % 2 ? -6 : 6}`).join('')}Z" fill="#ffffff"/>`
    + label(mid, slim ? t2 - 13 : m1 - 38, slim ? (en ? 'BEOL M1 / M2 dual-damascene Cu' : 'BEOL M1 / M2 雙鑲嵌銅線') : en ? 'BEOL M1 / M2\ndual-damascene Cu' : 'BEOL M1 / M2\n雙鑲嵌銅線', '#0f172a', `${MID} ${BOLD}`)
    + tag(side, m1 + 21, 'M1', aside) + tag(side, m1 - 38, 'M2', aside) + tag(mid, 104, 'M12', `${MID} ${BOLD}`);
}

// 手機直排版：標題、做法分格、主剖面由上往下排成 400 寬的一欄；回傳圖與總高
function phone(step, tag, title, count, en) {
  const g = SLIM, w = title.split(' '), cut = w.map((_, i) => [w.slice(0, i).join(' '), w.slice(i).join(' ')]).sort((a, b) => Math.abs(a[0].length - a[1].length) - Math.abs(b[0].length - b[1].length))[0];
  const rows = en && title.length > 50 ? cut : [title]; // 英文步驟名稱較長，從中間附近的空格折成兩行
  const top = 4 + 26 + rows.length * 16, T = top + 10; // T：標題框以下從這裡開始
  let out = box(['#ffffff', '#475569'], 4, 4, 392, top - 4, 4, 1.4) + label(14, 22, tag, '#075985', BOLD) + label(386, 22, count, '#334155', 'text-anchor="end"') + label(14, 40, rows.join('\n'), '#075985', BOLD);
  const [h, gap, gh, wd, sub] = [[], [170, 18, 0, 0, 122], [192, 18, 0, 100, 136], [148, 18, 72, 102, 140], [192, 8, 72, 102, 140], [160, 18, 64, 96, 130], [0, 0, 56, 92, 134]][step];
  const n = step === 2 || step === 4 ? 2 : 3, end = T + n * h + (n - 1) * gap;
  if (step === 6) return { h: top + 534, art: out + `<g transform="translate(0 ${top + 10 - 62})">${mol(g, 446, 346)}${section(g, 6, 446, 446 + sub, wd, gh, en)}${plugs(g, 446, 346, gh)}${molName(g, 372, en)}${beol(g, 314, en)}</g>` };
  if (step === 3) { // 假閘極先接到這一步的剖面，後兩格才是之後的事
    const y = T + h + 28 + gh, b = y + sub;
    out += line(`M96 ${T + h + 2}V${y - gh - 4}`, '#be185d', 1.4, '4 3') + stepGate(en, g, i => i ? b + 18 + (i - 1) * (h + gap) : T) + section(g, 3, y, b, wd, gh, en);
    return { h: b + 18 + 2 * h + gap + 6, art: out };
  }
  const at = i => T + i * (h + gap), y = end + [0, 14, 52, 0, 14 + gh, 12 + 112][step], b = y + sub;
  out += step === 1 ? stepSTI(en, g, at) : step === 2 ? stepWell(en, g, at) : step === 4 ? stepStrain(g, at) : stepContact(en, g, at) + mol(g, y, y - 112);
  out += section(g, step, y, b, wd, gh, en) + (step === 5 ? plugs(g, y, y - 112, gh) + molName(g, y - 84, en) : '');
  return { h: b + 6, art: out };
}
const molName = (g, y, en) => label((g.x0 + g.x1) / 2, y, g === SLIM ? (en ? 'MOL\ncontacts:\nW plugs' : 'MOL 接觸：\n鎢插塞') : en ? 'MOL contacts:\nW plugs' : 'MOL 接觸：鎢插塞', '#1e3a4f', `${MID} ${BOLD}`);

export function renderCMOSFlowObject(container, lang = 'zh') {
  const t = TEXTS[lang] || TEXTS.zh;
  let activeStep = 1; // 1 to 6

  function update() {
    let stepTitle = '';
    let stepDesc = '';
    let sectionTag = '';

    if (activeStep === 1) {
      stepTitle = t.ch11_step_1;
      stepDesc = lang === 'en' ? "STI schematic: etch the P-type substrate, fill with HDP-CVD SiO₂ and planarize by CMP to isolate active regions. The 300nm depth is a teaching example, not a universal specification." : "STI 示意：在 P 型基板蝕刻溝槽，以 HDP-CVD SiO₂ 充填並經 CMP 平坦化，隔離相鄰活性區。300nm 為教學例值，非通用規格。";
      sectionTag = t.ch11_tab_feol;
    } else if (activeStep === 2) {
      stepTitle = t.ch11_step_2;
      stepDesc = lang === 'en' ? "Twin-well schematic: expose the left PMOS region for phosphorus (P⁺) implantation into the N-well, and the right NMOS region for boron (B⁺) implantation into the P-well; photoresist protects the other regions. This follows diagram positions, not a complete implant recipe." : "雙井區示意：分別開放圖左 PMOS 區注入磷 (P⁺) 形成 N-Well，及圖右 NMOS 區注入硼 (B⁺) 形成 P-Well；其他區域由光阻保護。此說明對齊圖中位置，不代表完整佈植配方。";
      sectionTag = t.ch11_tab_feol;
    } else if (activeStep === 3) {
      stepTitle = t.ch11_step_3;
      stepDesc = lang === 'en' ? "HKMG stack schematic: HfO₂, TiN/TaN work-function metal, a tungsten gate and Si₃N₄ spacers. The 1.5nm thickness and k~25 are teaching examples. This diagram groups structures; the RMG flow in the chapter replaces the gate after high-temperature source/drain steps. In practice ILD0 is deposited and planarized before the dummy gate is removed; that is omitted here." : "HKMG 堆疊示意：HfO₂、TiN/TaN 功函數金屬、鎢閘極與 Si₃N₄ 側牆。1.5nm、k~25 為教學例值。本圖依結構分組；正文所述 RMG 流程會在高溫源汲極步驟後置換金屬閘極。實際會先覆蓋並磨平 ILD0 再挖除假閘極，此處省略。";
      sectionTag = t.ch11_tab_feol;
    } else if (activeStep === 4) {
      stepTitle = t.ch11_step_4;
      stepDesc = lang === 'en' ? "Source/drain strain and implant schematic: SiGe for PMOS and Si:C for NMOS illustrate strain engineering with doping. The 60% hole and 50% electron mobility gains are original uncalibrated teaching examples; this figure does not calculate stress or mobility." : "源汲極應變與佈植示意：PMOS 的 SiGe 與 NMOS 的 Si:C 用於應變工程，並搭配摻雜。電洞 60%、電子 50% 的遷移率提升為原未校準教學例值；此圖未計算應力或遷移率。";
      sectionTag = t.ch11_tab_feol;
    } else if (activeStep === 5) {
      stepTitle = t.ch11_step_5;
      stepDesc = lang === 'en' ? "MOL contact schematic: form NiSi at source/drain surfaces, deposit ILD0, etch contacts and fill with CVD tungsten. Materials and sequence illustrate a teaching flow; integration varies by process." : "MOL 接觸示意：源汲極表面形成 NiSi，覆蓋 ILD0 後蝕刻接觸孔並以 CVD 鎢填充。材料與順序為教學例示，實際整合依製程而異。";
      sectionTag = t.ch11_tab_mol;
    } else if (activeStep === 6) {
      stepTitle = t.ch11_step_6;
      stepDesc = lang === 'en' ? "BEOL schematic: form copper lines and vias by dual damascene, separated by low-k dielectric. The 10+ layers and M1 to M10+ range are teaching examples; this figure shows partial wiring, not the full stack or a qualified flow." : "BEOL 互連示意：以雙鑲嵌建立銅線與通孔，並以 Low-k 介電質隔離。10+ 層、M1 至 M10+ 為教學例示；圖只顯示局部互連，不代表完整層數或製程驗證。";
      sectionTag = t.ch11_tab_beol;
    }

    // 各步的矽表面高度：前五步上方放做法分格，第 6 步往下移，讓出多層銅線的空間
    const en = lang === 'en';
    const Y = [0, 338, 372, 384, 384, 426, 446][activeStep], B = 580, WD = [0, 0, 132, 128, 128, 104, 92][activeStep], GH = [0, 0, 0, 72, 72, 66, 56][activeStep];
    const ILD = activeStep === 6 ? 346 : 286, M1 = ILD - 32;

    const count = en ? `Step ${activeStep} / 6` : `工步 ${activeStep} / 6`, slim = phone(activeStep, sectionTag, stepTitle, count, en);

    const viewportHtml = `
      <svg viewBox="0 0 800 590" data-phone="0 0 400 ${Math.ceil(slim.h)}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${lang === 'en' ? `CMOS process cross-section schematic; not to scale` : `CMOS 製程剖面示意；非按比例`}">
        <g class="wide-only">
        <!-- 頂部步進標示 -->
        ${box(['#ffffff', '#475569'], 40, 8, 720, 44, 4, 1.4)}
        ${label(54, 26, sectionTag, '#075985', BOLD)}
        ${label(54, 44, stepTitle, '#075985', BOLD)}
        ${label(746, 35, count, '#334155', 'text-anchor="end"')}

        <!-- 上方：這一步怎麼做 -->
        ${activeStep === 1 ? stepSTI(en, WIDE) : ''}
        ${activeStep === 2 ? stepWell(en, WIDE) : ''}
        ${activeStep === 3 ? stepGate(en, WIDE) : ''}
        ${activeStep === 4 ? stepStrain(WIDE) : ''}
        ${activeStep === 5 ? stepContact(en, WIDE) : ''}

        <!-- 下方：做完這一步的主剖面；介電層先畫，閘極才不會被蓋淡 -->
        ${activeStep >= 5 ? mol(WIDE, Y, ILD) : ''}
        ${section(WIDE, activeStep, Y, B, WD, GH, en)}
        ${activeStep >= 5 ? plugs(WIDE, Y, ILD, GH) + molName(WIDE, activeStep === 6 ? 384 : 342, en) : ''}
        ${activeStep === 6 ? beol(WIDE, M1, en) : ''}
        </g>
        <g class="phone-only">${slim.art}</g>
      </svg>
    `;

    const dashboardHtml = `
      <div class="eng-obj-metric-card">
        <div class="eng-obj-metric-label">${t.ch11_metric_masks}</div>
        <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">${lang === 'en' ? `60 ~ 80+ layers` : `60 ~ 80+ 層`}</div>
        <div class="eng-obj-metric-note">${lang === 'en' ? `DUV/EUV mask-count example; process dependent` : `DUV/EUV 光罩數教學例值；依製程而異`}</div>
      </div>
      <div class="eng-obj-metric-card">
        <div class="eng-obj-metric-label">${t.ch11_metric_steps}</div>
        <div class="eng-obj-metric-value">${lang === 'en' ? `1,200 ~ 1,500 steps` : `1,200 ~ 1,500 步`}</div>
        <div class="eng-obj-metric-note">${lang === 'en' ? `Includes films, lithography, etch, implant and CMP; illustrative step count` : `包含薄膜、微影、蝕刻、佈植與 CMP；步數為教學例值`}</div>
      </div>
      <div class="eng-obj-metric-card">
        <div class="eng-obj-metric-label">${t.ch11_metric_cycle}</div>
        <div class="eng-obj-metric-value">${lang === 'en' ? `2.5 ~ 3.5 months` : `2.5 ~ 3.5 個月`}</div>
        <div class="eng-obj-metric-note">${lang === 'en' ? `Illustrative cycle time; depends on flow, capacity and scheduling` : `週期為教學例值，受流程、產能與排程影響`}</div>
      </div>
    `;

    renderEngineeringCard(container, `
      <section class="eng-obj-card" aria-labelledby="engObjCh11Title">
        <header class="eng-obj-header">
          <div class="eng-obj-badge-row">
            <span class="eng-obj-badge">${t.badge_prefix} · CH 11</span>
            <span class="eng-obj-status">${t.live_sim}</span>
          </div>
          <h2 class="eng-obj-title" id="engObjCh11Title">${t.ch11_title}</h2>
          <p class="eng-obj-subtitle">${t.ch11_sub}</p>
        </header>

        <div class="eng-obj-controls">
          <div class="eng-obj-stepper-bar" style="display: flex; gap: 6px; flex-wrap: wrap;">
            ${[1, 2, 3, 4, 5, 6].map(i => `
              <button type="button" class="eng-obj-tab ${activeStep === i ? 'is-active' : ''}" data-step="${i}">
                ${lang === 'zh' ? `工步 ${i}` : `Step ${i}`}
              </button>
            `).join('')}
            <button type="button" class="eng-obj-btn eng-obj-btn-primary" data-action="next" style="margin-left: auto;">
              ${t.btn_next_step}
            </button>
          </div>
        </div>

        <div class="eng-obj-viewport">
          ${viewportHtml}
        </div>

        <div class="eng-obj-dashboard">
          ${dashboardHtml}
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? `Cross-tier CMOS integration overview` : `跨層製程整合概覽`}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: var(--semi-teal);">${lang === 'en' ? 'FEOL · MOL · BEOL · BSPDN · 3D' : 'FEOL · MOL · BEOL · BSPDN · 3D'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'STI/HKMG/GAA → COAG/SAC/BPR → Multi-tier Cu → Backside nTSV & 3D WLP' : 'STI/HKMG/GAA → COAG/SAC/BPR → 多層銅線 → 背面 nTSV 與 3D WLP'}</div>
          </div>
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? `Thermal-budget and contact-resistivity examples` : `熱預算與接觸電阻教學例示`}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #0284c7;">${lang === 'en' ? 'T_FEOL(1050°C) > T_MOL(500°C) > T_BEOL(400°C)' : 'T_FEOL(1050°C) > T_MOL(500°C) > T_BEOL(400°C)'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? `Temperatures and <10⁻⁹ Ω·cm² are illustrative; thermal history and TLM contact resistance are not calculated` : `溫度與 <10⁻⁹ Ω·cm² 為例示；此圖未計算熱歷程或 TLM 接觸電阻`}</div>
          </div>
                  <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Failure Diagnostics & OCAP' : '現場異常診斷與防呆（異常與 OCAP）'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #d97706;">${lang === 'en' ? '400°C Ceiling · SAC Short · STI Hump' : '400°C 熱預算上限 · SAC 自對準接觸短路 · STI 轉角駝峰'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? `Review thermal history, SAC insulation margins and STI corners; qualify mitigation for each process` : `檢查熱歷程、SAC 絕緣裕度與 STI 轉角；改善措施須依製程驗證`}</div>
          </div>
        </div>

        <footer class="eng-obj-footer-note">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
          <div>${stepDesc}</div>
        </footer>
      </section>
    `, t);

    container.querySelectorAll('[data-step]').forEach(btn => {
      bindEngineeringEvent(btn, 'click', () => {
        activeStep = parseInt(btn.getAttribute('data-step'), 10);
        update();
      });
    });

    const nextBtn = container.querySelector('[data-action="next"]');
    if (nextBtn) {
      bindEngineeringEvent(nextBtn, 'click', () => {
        activeStep = activeStep < 6 ? activeStep + 1 : 1;
        update();
      });
    }
  }

  update();
}

/**
 * ══════════════════════════════════════════════════════════════════════════════
 * 12. Ch 13 三大記憶體技術微觀立體模型 (DRAM 1T1C, 3D NAND Staircase, HBM 3D)
 * ══════════════════════════════════════════════════════════════════════════════
 */
export { renderCMOSFlowObject as render };
