import { renderEngineeringCard, bindEngineeringEvent, registerEngineeringCleanup, disposeEngineeringObject } from '../engineering-object-controls.js';
import { esc, svgTextLines, TEXTS } from './shared.js';
import { MAT, SLATE, TEAL, WARM, BLUE, box, shape, dot, line, go } from '../pictorials/scenes.js';

// 圖中文字：T 單行；TL 依 \n 分行，仍是同一段文字
const INK = '#0f172a', INK2 = '#334155', RUST = '#9a3412', AMBER = '#b45309', FERMI = '#6d28d9';
const attrs = (c, a, w, z) => `fill="${c}" font-size="${z}" font-weight="${w}"${a === 'start' ? '' : ` text-anchor="${a}"`}`;
const T = (x, y, s, c = INK2, a = 'start', w = 500, z = 13) => `<text x="${x}" y="${y}" ${attrs(c, a, w, z)}>${s}</text>`;
const TL = (x, y, s, c = INK2, a = 'start', w = 500, z = 13, gap = 18) => `<text ${attrs(c, a, w, z)}>${svgTextLines(s, x, y, gap)}</text>`;
const PANEL = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#ffffff" stroke="#cbd5e1"/>`;

// 三張圖共用的記號：可移動的電子是實心藍圓、電洞是空心圓；固定不動的離子是方框。正負號用線畫，不佔文字
const minus = (x, y, c, k = 3.4) => line(`M${x - k} ${y}h${k * 2}`, c, 1.7);
const plus = (x, y, c, k = 3.4) => line(`M${x - k} ${y}h${k * 2}M${x} ${y - k}v${k * 2}`, c, 1.7);
const electron = (x, y, r = 6.5) => dot([BLUE, '#ffffff'], x, y, r, 1) + minus(x, y, '#ffffff', r * 0.5);
const hole = (x, y, r = 6.5) => dot(['#ffffff', RUST], x, y, r, 1.8) + (r > 5 ? plus(x, y, RUST, r * 0.45) : '');
const ionMinus = (x, y, s = 9) => box(['#ffffff', BLUE], x - s, y - s, s * 2, s * 2, 4, 1.4) + minus(x, y, BLUE, s * 0.45);
const ionPlus = (x, y, s = 9) => box(['#ffffff', RUST], x - s, y - s, s * 2, s * 2, 4, 1.4) + plus(x, y, RUST, s * 0.45);

// 能帶：上面是矽晶格與摻進去的原子，下面是同一塊矽的能帶與載子
function bandPanels(tx) {
  const EC = 206, EV = 370, W = 246, near = 15, ef = 38;
  const lattice = (x, dope) => {
    const at = (i, j) => [x + 33 + i * 30, 84 + j * 30], mid = [3, 0];
    let g = '';
    for (let j = 0; j < 2; j++) for (let i = 0; i < 7; i++) {
      const [a, b] = at(i, j);
      if (i < 6) g += line(`M${a} ${b - 2.5}h30M${a} ${b + 2.5}h30`, '#94a3b8', 1.2);
      g += line(`M${a - 2.5} ${b}v${j ? 13 : 30}M${a + 2.5} ${b}v${j ? 13 : 30}M${a - 2.5} ${b}v${j ? 0 : -13}M${a + 2.5} ${b}v${j ? 0 : -13}`, '#94a3b8', 1.2);
    }
    for (let j = 0; j < 2; j++) for (let i = 0; i < 7; i++) { const [a, b] = at(i, j); g += i === mid[0] && j === mid[1] && dope ? dot(dope === 'n' ? ['#bae6fd', BLUE] : ['#fed7aa', RUST], a, b, 9.5, 2) : dot('si', a, b, 8, 1.2); }
    const [a, b] = at(...mid);
    // 磷多一個電子；硼少一個電子，鍵上留下空位
    if (dope === 'n') g += electron(a + 16, b + 15, 5);
    if (dope === 'p') g += box(['#ffffff', ''], a + 11, b - 5, 9, 10) + hole(a + 15.5, b, 4.6);
    return g;
  };
  const panel = (x, title, sub, dope) => PANEL(x, 8, W, 468) + T(x + W / 2, 32, title, INK, 'middle', 800, 14) + T(x + W / 2, 52, sub, INK2, 'middle') + lattice(x, dope)
    + box(['#dbeafe', ''], x + 12, 150, W - 24, EC - 150) + line(`M${x + 12} ${EC}H${x + W - 12}`, BLUE, 2.4) + box(['#ffe8d6', ''], x + 12, EV, W - 24, 56) + line(`M${x + 12} ${EV}H${x + W - 12}`, RUST, 2.4)
    + T(x + 20, 168, tx('Ec 傳導帶底', 'Ec conduction-band edge'), BLUE, 'start', 700) + T(x + 20, 416, tx('Ev 價帶頂', 'Ev valence-band edge'), RUST, 'start', 700);
  const fermi = (x, y) => line(`M${x + 12} ${y}H${x + W - 12}`, FERMI, 2, '7 4');
  const [A, B, C] = [12, 277, 542];
  // 本質：熱把一個電子由價帶送上傳導帶，成對留下一個電洞
  let out = panel(A, tx('本質矽', 'Intrinsic silicon'), tx('未摻雜示意 · 非純度規格', 'Undoped schematic'))
    + fermi(A, (EC + EV) / 2) + T(A + 38, (EC + EV) / 2 - 8, tx('EF = Ei 本質費米能階', 'EF = Ei (intrinsic level)'), FERMI, 'start', 700)
    + go(A + 218, EV - 2, A + 218, EC + 2, WARM, 1.8) + electron(A + 218, EC - 10) + hole(A + 218, EV + 11)
    + go(A + 28, 316, A + 28, EC + 3, SLATE, 1.4) + go(A + 28, 316, A + 28, EV - 3, SLATE, 1.4) + T(A + 38, 330, tx('能隙 Eg = 1.12 eV（300 K）', 'Eg = 1.12 eV at 300 K'), INK, 'start', 700);
  // N 型：施體能階緊貼傳導帶下方，電子一跳就上去，留下固定的正離子
  const donors = [24, 58, 92].map(d => B + d + 6);
  out += panel(B, tx('N 型矽（磷施體）', 'N-type Si (P donors)'), tx('施體摻雜 · 電子為多數載子', 'Donors · majority electrons'), 'n')
    + donors.map(x => line(`M${x - 9} ${EC + near}h18`, TEAL, 2.4) + plus(x + 15, EC + near, RUST, 3) + go(x - 4, EC + near - 1, x - 4, EC - 6, TEAL, 1.6)).join('')
    + donors.map(x => electron(x - 4, EC - 13)).join('') + [128, 158, 188, 218].map(d => electron(B + d, EC - 11)).join('') + hole(B + 218, EV + 11)
    + T(B + W - 14, EC + near + 5, tx('Ed 施體階', 'Ed donor level'), '#115e59', 'end', 600)
    + fermi(B, EC + ef) + T(B + W / 2, EC + ef + 18, tx('EF ⇑ 趨近 Ec', 'EF ⇑ toward Ec'), FERMI, 'middle', 700);
  // P 型：受體能階緊貼價帶上方，價帶電子跳上去，價帶留下電洞
  const acceptors = [24, 58, 92].map(d => C + d + 6);
  out += panel(C, tx('P 型矽（硼受體）', 'P-type Si (B acceptors)'), tx('受體摻雜 · 電洞為多數載子', 'Acceptors · majority holes'), 'p')
    + acceptors.map(x => line(`M${x - 9} ${EV - near}h18`, TEAL, 2.4) + minus(x + 15, EV - near, BLUE, 3) + go(x - 4, EV + 5, x - 4, EV - near + 1, TEAL, 1.6)).join('')
    + acceptors.map(x => hole(x - 4, EV + 13)).join('') + [128, 158, 188, 218].map(d => hole(C + d, EV + 13)).join('') + electron(C + 218, EC - 11)
    + T(C + W - 14, EV - near + 5, tx('Ea 受體階', 'Ea acceptor level'), '#115e59', 'end', 600)
    + fermi(C, EV - ef) + T(C + W / 2, EV - ef - 8, tx('EF ⇓ 趨近 Ev', 'EF ⇓ toward Ev'), FERMI, 'middle', 700);
  out += electron(B + tx(48, 24), 451) + T(B + tx(62, 38), 456, tx('電子為主要導電載子', 'Electrons carry most current'), BLUE, 'start', 700);
  out += hole(C + tx(48, 36), 451) + T(C + tx(62, 50), 456, tx('電洞為主要導電載子', 'Holes carry most current'), RUST, 'start', 700);
  return out;
}

// PN 接面：上面是接面本身，下面是平衡、順偏、逆偏的能帶台階；空乏區寬度取能障高度的平方根比例
function pnJunction(tx) {
  const L = 16, R = 784, J = 400, half = 88, Y = 10, H = 206;
  const at = (list, draw) => list.map(([x, y]) => draw(x, y)).join('');
  let out = box(['#efe7e1', '#78716c'], L, Y, J - half - L, H, 0, 1.6) + box(['#dfe7ee', '#475569'], J + half, Y, R - J - half, H, 0, 1.6)
    + box(['#e8f3fb', ''], J - half, Y, half, H) + box(['#fff1e6', ''], J, Y, half, H) + box(['', '#64748b'], J - half, Y, half * 2, H, 0, 1.6) + line(`M${J} ${Y + 62}V${Y + H}`, INK2, 2.4);
  const cols = [0, 1, 2, 3, 4], rows = [100, 138, 176];
  out += at(rows.flatMap((y, j) => cols.map(i => [L + 36 + i * 50 + (j % 2) * 18, y])), (x, y) => hole(x, y, 8.5)) + at(rows.flatMap((y, j) => cols.map(i => [J + half + 32 + i * 50 + (j % 2) * 18, y])), (x, y) => electron(x, y, 8.5));
  out += [92, 158, 194].map(y => ionMinus(J - 62, y) + ionMinus(J - 24, y) + ionPlus(J + 24, y) + ionPlus(J + 62, y)).join('');
  // 電場由正離子指向負離子
  out += go(J + 66, 134, J - 66, 134, WARM, 3.2) + box(['#ffffff', ''], J - tx(46, 52), 111, tx(92, 104), 17, 3) + T(J, 124, tx('內建電場 Ebi', 'Built-in field Ebi'), RUST, 'middle', 800);
  out += T(164, 38, tx('P 區', 'P-type region'), RUST, 'middle', 800, 16) + T(164, 60, tx('多數載子：電洞 h⁺', 'Majority carriers: holes h⁺'), INK2, 'middle')
    + T(636, 38, tx('N 區', 'N-type region'), BLUE, 'middle', 800, 16) + T(636, 60, tx('多數載子：電子 e⁻', 'Majority carriers: electrons e⁻'), INK2, 'middle')
    + T(J, 30, tx('空乏區', 'Depletion region'), INK, 'middle', 800) + TL(J, tx(48, 47), tx('移動載子減少 · 固定離子', 'Few mobile carriers ·\nfixed ions'), INK2, 'middle', 500, 13, 15);
  // 兩股電流等長反向：電洞往 N 側擴散，又被電場拉回
  out += [[232, 1, tx('擴散', 'Diffusion'), TEAL], [252, -1, tx('漂移', 'Drift'), WARM]].map(([y, d, s, c]) => hole(J - d * 78, y, 6) + go(J - d * 66, y, J + d * 78, y, c, 2.4) + T(J - 98, y + 5, s, c === TEAL ? '#115e59' : RUST, 'end', 700)).join('');
  // 能帶台階：step 為能障高度，w 為空乏區寬
  const step = (x, title, h, w, c, extra) => {
    const m = x + 122, top = 318, gap = 64, a = m - w / 2, b = m + w / 2;
    const edge = (y, col) => line(`M${x + 14} ${y}H${a}C${m} ${y} ${m} ${y + h} ${b} ${y + h}H${x + 232}`, col, 2.4);
    return PANEL(x, 272, 246, 154) + box(['#eef2f6', ''], a, 298, w, 122) + T(x + 14, 292, title, c, 'start', 800) + edge(top, BLUE) + edge(top + gap - 18, RUST)
      + [0, 1, 2].map(i => electron(x + 169 + i * 14, top + h - 8, 5)).join('') + [0, 1, 2, 3].map(i => hole(x + 21 + i * 15, top + gap - 9, 5)).join('') + extra(top);
  };
  const barrier = (x, top, h, label) => line(`M${x - 6} ${top}h12`, SLATE, 1) + go(x, top + h / 2, x, top + h - 1, SLATE, 1.3) + go(x, top + h / 2, x, top + 1, SLATE, 1.3) + (label ? T(x - 8, top - 6, label, INK2, 'end', 600) : '');
  const E = 34, F = 17, V = 54, D = 60, wide = h => D * Math.sqrt(h / E), name = tx('能障', 'Barrier');
  out += step(12, tx('熱平衡', 'Equilibrium'), E, D, INK, (top) => barrier(232, top, E, name) + line(`M160 ${top}H238`, '#94a3b8', 1, '3 3'))
    + step(277, tx('順偏', 'Forward bias'), F, wide(F), '#115e59', (top) => barrier(497, top, F, name) + line(`M418 ${top}H503`, '#94a3b8', 1, '3 3')
      // 能障變低，電子越過去往 P 側、電洞往 N 側
      + go(422, top - 8, 372, top - 8, BLUE, 2) + go(376, top + 60, 424, top + 60 + F, RUST, 2))
    + step(542, tx('逆偏', 'Reverse bias'), V, wide(V), RUST, (top) => barrier(762, top, V, name) + line(`M702 ${top}H768`, '#94a3b8', 1, '3 3'));
  return out + T(J, 450, tx('熱平衡：擴散與漂移電流相抵（Inet = 0）', 'Equilibrium: diffusion and drift balance (Inet = 0)'), '#115e59', 'middle', 700)
    + T(J, 472, tx('順偏降低能障；逆偏擴大空乏區，但仍有漏電', 'Forward bias lowers the barrier; reverse bias widens depletion but leakage remains'), INK2, 'middle');
}

// MOSFET：通道厚度依長通道近似沿通道遞減，飽和時在夾斷點歸零；下方的 I_D–V_DS 曲線與工作點用同一組算式
function mosfet(tx, { vgs, vds, vth, vov, isCutoff, isSat, idStr, modeName, current }) {
  const S = 112, G0 = 280, G1 = 520, len = G1 - G0, state = isCutoff ? '#b91c1c' : isSat ? AMBER : TEAL;
  const pinch = isSat ? Math.min(70, 8 + (vds - vov) * 70) : 0, end = G1 - pinch;
  const depth = u => { const d = isSat ? 0 : vov - vds; return 3 + 22 * Math.sqrt(Math.max(0, vov * vov - (vov * vov - d * d) * u)); };
  let out = box('si', 24, S, 752, 172, 0, 1.6);
  // 空乏區包住源、汲極與通道下方；V_DS = 0 時兩側一樣深、閘極下是平的，V_DS 加上去才往汲極側變深
  const dd = 22 + vds * 16, dx = 504 - vds * 9, dc = isCutoff ? 12 + vgs * 34 : 26;
  out += `<path d="M46 ${S}V178Q46 204 66 204H270Q292 204 296 ${S + 26 + dc}Q400 ${S + 26 + dc + vds} ${dx} ${S + 26 + dc + vds * 6}Q${dx + 4} ${182 + dd} 530 ${182 + dd}H734Q754 ${182 + dd} 754 178V${S}Z" fill="#e6ecf2" stroke="#64748b" stroke-width="1.1" stroke-dasharray="4 3"/>`;
  // 源極與汲極、金屬接點
  out += [[60, 268], [532, 740]].map(([a, b]) => shape('dopN', `M${a} ${S}H${b === 268 ? 286 : b}V170Q${b === 268 ? 286 : b} 182 ${(b === 268 ? 286 : b) - 12} 182H${(a === 532 ? 514 : a) + 12}Q${a === 532 ? 514 : a} 182 ${a === 532 ? 514 : a} 170V${S}Z`, 1.6)).join('')
    + [[90, 1], [682, 0]].map(([x]) => box('w', x, 64, 28, S - 64, 0, 1.4) + box('cu', x - 14, 50, 56, 14, 1, 1.4)).join('');
  // 閘極堆疊
  out += shape('nit', `M${G0} ${S}V56Q262 62 258 ${S}ZM${G1} ${S}V56Q538 62 542 ${S}Z`, 1.3) + box('hk', G0, S - 11, len, 11, 0, 1.3) + box('gate', G0, 48, len, S - 59, 2, 1.8);
  // 通道
  if (isCutoff) out += line(`M288 ${S + 5}H512`, state, 1.8, '3 5') + [330, 440].map(x => `<g class="anim-electron">${dot([BLUE, '#ffffff'], x, S + 5, 3, 0.8)}</g>`).join('');
  else {
    const N = 24, p = Array.from({ length: N + 1 }, (_, i) => { const u = i / N; return `L${(G0 + 6 + (end - G0 - 6 - (isSat ? 0 : 6)) * u).toFixed(1)} ${(S + (isSat && i === N ? 0 : depth(u) - (isSat ? 3 * u : 0))).toFixed(1)}`; }).join('');
    out += shape(['#7dd3fc', BLUE], `M${G0 + 6} ${S}${p}L${isSat ? end : G1 - 6} ${S}Z`, 1.3);
    out += [300, 340, 380, 420, 460].filter(x => x < end - 20).map(x => { const d = depth((x - G0) / (end - G0)); return `<g class="anim-electron">${dot([BLUE, '#ffffff'], x, S + Math.max(3.4, d * 0.5), Math.min(4, Math.max(2.4, d * 0.32)), 0.8)}</g>`; }).join('');
    if (isSat) {
      // 夾斷後沒有反轉層，電子由空乏區的電場掃進汲極
      if (pinch > 14) out += go(end + 2, S + 6, G1 - 2, S + 9, BLUE, 1.8);
      out += line(`M${end} ${S}V${S + 34}`, state, 1.8, '3 3') + dot([state, '#ffffff'], end, S, 3.6, 1) + T(end - 6, S + 33, tx('夾斷點', 'Pinch-off'), RUST, 'end', 700);
    }
    out += line(`M386 ${S + depth((386 - G0) / (end - G0)) - 2}V192`, SLATE, 1.1) + T(400, 206, tx('反轉通道（厚度示意）', 'Inversion channel (schematic)'), BLUE, 'middle', 700);
  }
  if (isCutoff) out += T(390, 218, tx('低於強反轉門檻 Vth=0.35V', 'Below strong inversion: Vth=0.35V'), '#991b1b', 'middle', 700);
  out += T(400, 78, `${tx('金屬閘極', 'Metal gate')} · V_GS = ${vgs.toFixed(2)} V`, INK, 'middle', 700)
    + line(`M${G1 - 6} ${S - 5.5}L556 34H562`, SLATE, 1.1) + dot([SLATE, '#ffffff'], G1 - 6, S - 5.5, 2.8, 1) + T(566, 38, tx('High-k 氧化鉿（1.5 nm 示意）', 'HfO₂ high-k (1.5 nm example)'), '#6d28d9', 'start', 700)
    + T(172, 152, tx('N⁺ 源極：0 V', 'N⁺ source: 0 V'), INK, 'middle', 700) + T(630, 152, `${tx('N⁺ 汲極', 'N⁺ drain')}: ${vds.toFixed(2)} V`, INK, 'middle', 700) + T(630, 197, tx('空乏區', 'Depletion region'), INK2, 'middle')
    + T(400, 240, isCutoff ? tx('⇦ 次臨界區：仍有小漏電 ⇨', '⇦ Subthreshold: small leakage remains ⇨') : isSat ? tx('⇦ 汲極端夾斷：飽和區 ⇨', '⇦ Drain-end pinch-off: saturation ⇨') : tx('⇦ 反轉通道：線性區 ⇨', '⇦ Inversion channel: linear regime ⇨'), isCutoff ? '#991b1b' : isSat ? '#7c2d12' : '#134e4a', 'middle', 700)
    + T(400, 264, tx('P 型矽基板', 'P-type silicon substrate'), INK2, 'middle', 600);
  // I_D–V_DS：灰線是其他閘壓，粗線是目前閘壓；上方色帶標出目前閘壓的線性區與飽和區
  const X = 62, Y = 470, PW = 410, PH = 146, px = v => X + v * PW, py = i => Y - (i / 0.7) * PH;
  // 線性區與飽和區各用自己的算式，交界處差 8% × V_DS，分兩段畫，不用斜線硬接；襯底的灰線只表示趨勢，取連續的畫法（smooth）
  const curve = (g, c, w, smooth = false) => {
    const knee = Math.min(1, Math.max(0, g - vth)), seg = (a, b) => b - a < 0.001 ? '' : Array.from({ length: 31 }, (_, k) => { const v = a + ((b - a) * k) / 30; return `${k ? 'L' : 'M'}${px(v).toFixed(1)} ${py(current(g, v) * (smooth && v < knee ? 1 + 0.08 * v : 1)).toFixed(1)}`; }).join('');
    return line(seg(0, knee - 1e-6) + seg(knee, 1), c, w);
  };
  out += box(['#ffffff', ''], X, Y - PH - 22, PW, PH + 22) + [0.6, 0.8, 1, 1.2].filter(g => Math.abs(g - vgs) > 0.06).map(g => curve(g, '#cbd5e1', 1.6, true)).join('');
  const band = (a, b, s, f, c) => b - a < 4 ? '' : box([f, ''], a, Y - PH - 22, b - a, 18) + (b - a > s.length * tx(14, 7.4) ? T((a + b) / 2, Y - PH - 8, s, c, 'middle', 700) : '');
  if (isCutoff) out += band(X, X + PW, tx('截止區', 'Cutoff'), '#fee2e2', '#991b1b');
  else { const k = px(Math.min(1, vov)); out += band(X, k, tx('線性區', 'Linear'), '#ccfbf1', '#134e4a') + band(k, X + PW, tx('飽和區', 'Saturation'), '#fef3c7', '#7c2d12') + line(`M${k} ${Y - PH - 4}V${Y}`, '#94a3b8', 1.2, '3 3'); }
  const id = current(vgs, vds);
  out += curve(vgs, state, 2.8) + line(`M${px(vds)} ${Y}V${py(id)}H${X}`, state, 1.2, '4 3') + line(`M${X} ${Y - PH - 24}V${Y}H${X + PW + 4}`, SLATE, 1.8) + dot([state, '#ffffff'], px(vds), py(id), 6.5, 2)
    + T(X - 10, Y - PH - 8, 'I_D', INK, 'end', 700) + T(X + PW + 10, Y + 5, 'V_DS', INK, 'start', 700);
  // 目前狀態
  const note = isCutoff ? tx('尚未達強反轉；\n模型保留次臨界電流', 'Below strong inversion;\nthe model retains\nsubthreshold current') : isSat ? tx('V_DS ≥ V_ov：\n此處採長通道平方律示例', 'V_DS ≥ V_ov: a long-channel\nsquare-law example') : tx('V_DS < V_ov：\n此處採線性區模型', 'V_DS < V_ov:\nlinear-region model');
  return out + box(['#ffffff', state], 536, 316, 240, 132, 6, 1.8) + TL(552, 342, `${tx('狀態', 'State')}: ${modeName}\n· I_D = ${idStr} mA/μm`, isCutoff ? '#991b1b' : isSat ? '#7c2d12' : '#134e4a', 'start', 700, 13, 22) + TL(552, 392, note, INK2);
}

export function renderSemiconductorPhysicsObject(container, lang = 'zh') {
  const t = TEXTS[lang] || TEXTS.zh;
  const tx = (zh, en) => lang === 'en' ? en : zh;
  let activeTab = 'band'; // 'band' | 'pn' | 'inversion'
  let vgs = 0.70;
  let vds = 0.40;

  function update() {
    let controlsHtml = '';
    let viewportHtml = '';
    let dashboardHtml = '';
    let footerNote = '';

    if (activeTab === 'band') {
      viewportHtml = `
        <svg viewBox="0 0 800 484" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${tx('本質、N 型與 P 型半導體能帶比較', 'Semiconductor Band Diagram Intrinsic vs N-type vs P-type')}">
          ${bandPanels(tx)}
        </svg>
      `;

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch02_metric_bandgap}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">1.12 eV</div>
          <div class="eng-obj-metric-note">${tx("300 K 近似值；接面電壓另受摻雜、溫度與電流影響", "Approximate at 300 K; junction voltage also depends on doping, temperature and current")}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${tx("熱能 kT", "Thermal energy kT")}</div>
          <div class="eng-obj-metric-value">${tx("25.9 meV（300 K）", "25.9 meV (@ 300K)")}</div>
          <div class="eng-obj-metric-note">${tx("熱電壓為 kT/q ≈ 25.9 mV；此卡顯示能量", "Thermal voltage is kT/q ≈ 25.9 mV; this card shows energy")}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${tx("本質載子濃度 ni（300 K 近似）", "Intrinsic concentration ni (300 K approximation)")}</div>
          <div class="eng-obj-metric-value">1.0 × 10¹⁰ cm⁻³</div>
          <div class="eng-obj-metric-note">${tx("摻雜可改變載子濃度；導電度也取決於遷移率與溫度", "Doping changes carrier density; conductivity also depends on mobility and temperature")}</div>
        </div>
      `;

      footerNote = t.ch02_band_desc;
    } else if (activeTab === 'pn') {
      viewportHtml = `
        <svg viewBox="0 0 800 484" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${tx('PN 接面空乏區與內建電場', 'PN Junction Depletion Region and Built-in Electric Field')}">
          ${pnJunction(tx)}
        </svg>
      `;

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch02_metric_built_in}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">~ 0.7 V</div>
          <div class="eng-obj-metric-note">${tx("教學示例；內建電位依摻雜與溫度而變，並非固定導通門檻", "Teaching example; built-in potential varies with doping and temperature, not a fixed turn-on threshold")}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${tx("空乏區電場示例", "Example depletion-region field")}</div>
          <div class="eng-obj-metric-value">&gt; 10⁵ V/cm</div>
          <div class="eng-obj-metric-note">${tx("示例值，未指定摻雜與偏壓；平衡時漂移抵銷擴散", "Illustrative value without specified doping or bias; drift balances diffusion at equilibrium")}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${tx("接面電容示例 Cj", "Example junction capacitance Cj")}</div>
          <div class="eng-obj-metric-value">~ 0.5 fF/µm²</div>
          <div class="eng-obj-metric-note">${tx("示例值；空乏層電容通常隨逆偏增加而減少", "Illustrative value; depletion capacitance generally falls as reverse bias increases")}</div>
        </div>
      `;

      footerNote = t.ch02_pn_desc;
    } else if (activeTab === 'inversion') {
      const vth = 0.35;
      const isCutoff = vgs < vth;
      const vov = Math.max(0, vgs - vth);
      const isSat = !isCutoff && (vds >= vov);
      const modeName = isCutoff 
        ? (lang === 'en' ? 'Cutoff (Subthreshold)' : '截止區 (次臨界漏電)')
        : (isSat 
            ? (lang === 'en' ? 'Saturation (Pinch-off)' : '飽和區 (通道端夾斷)')
            : (lang === 'en' ? 'Linear (Triode Conduction)' : '線性區 (歐姆連續導通)'));
      const modeColor = isCutoff ? '#ef4444' : (isSat ? '#f59e0b' : '#10b981');

      // 圖上的曲線與讀數共用同一組算式
      const current = (g, d) => {
        const ov = Math.max(0, g - vth);
        if (g < vth) return 0.0002 * Math.exp((g - vth) / 0.07) * (1 - Math.exp(-d / 0.026));
        return d >= ov ? 0.85 * Math.pow(ov, 2) * (1 + 0.08 * d) : 1.7 * (ov * d - 0.5 * Math.pow(d, 2));
      };
      const idVal = current(vgs, vds);
      const idStr = idVal < 0.001 ? '< 0.001' : idVal.toFixed(3);
      const gmStr = isCutoff ? '0.00' : (isSat ? (1.7 * vov).toFixed(2) : (1.7 * vds).toFixed(2));

      controlsHtml = `
        <div class="eng-obj-slider-panel">
          <div class="eng-obj-slider-item">
            <label for="ch02Vgs">${t.physics_slider_vgs}</label>
            <input type="range" class="eng-obj-range-input" id="ch02Vgs" min="0.00" max="1.20" step="0.05" value="${vgs}">
            <span class="eng-obj-slider-val">${vgs.toFixed(2)} V</span>
          </div>
          <div class="eng-obj-slider-item">
            <label for="ch02Vds">${t.physics_slider_vds}</label>
            <input type="range" class="eng-obj-range-input" id="ch02Vds" min="0.00" max="1.00" step="0.05" value="${vds}">
            <span class="eng-obj-slider-val">${vds.toFixed(2)} V</span>
          </div>
        </div>
      `;

      viewportHtml = `
        <svg viewBox="0 0 800 484" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${tx('MOSFET 強反轉通道物理模型', 'MOSFET Strong Inversion Channel Physics Model')}">
          ${mosfet(tx, { vgs, vds, vth, vov, isCutoff, isSat, idStr, modeName, current })}
        </svg>
      `;

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${tx("工作區間", "Operating regime")}</div>
          <div class="eng-obj-metric-value" style="color: ${modeColor}; font-size: 15px;">${modeName}</div>
          <div class="eng-obj-metric-note">${isCutoff ? tx("V_GS < Vth：次臨界", "V_GS < Vth: subthreshold") : (isSat ? tx("V_DS ≥ V_ov：夾斷", "V_DS ≥ V_ov: pinch-off") : tx("V_DS < V_ov：線性", "V_DS < V_ov: linear"))}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${tx("汲極電流 I_D（教學模型）", "Drain current I_D (teaching model)")}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">${idStr} mA/μm</div>
          <div class="eng-obj-metric-note">${tx("未校準的平方律／次臨界示例，非元件規格", "Uncalibrated square-law/subthreshold example, not a device specification")}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${tx("過驅電壓 V_ov", "Overdrive V_ov")}</div>
          <div class="eng-obj-metric-value">${vov.toFixed(2)} V</div>
          <div class="eng-obj-metric-note">V_GS - Vth (Vth = 0.35V)</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${tx("近似跨導 g_m", "Approximate transconductance g_m")}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-teal);">${gmStr} mS/μm</div>
          <div class="eng-obj-metric-note">${tx("簡化模型近似，未包含所有修正項", "Simplified approximation; not all correction terms are included")}</div>
        </div>
      `;

      footerNote = t.ch02_inversion_desc;
    }

    renderEngineeringCard(container, `
      <section class="eng-obj-card" aria-labelledby="engObjCh02Title">
        <header class="eng-obj-header">
          <div class="eng-obj-badge-row">
            <span class="eng-obj-badge">${t.badge_prefix} · CH 02</span>
            <span class="eng-obj-status">${t.live_sim}</span>
          </div>
          <h2 class="eng-obj-title" id="engObjCh02Title">${t.ch02_title}</h2>
          <p class="eng-obj-subtitle">${t.ch02_sub}</p>
        </header>

        <div class="eng-obj-controls">
          <div class="eng-obj-tab-group" role="group" aria-label="${tx('工程圖視圖', 'Engineering views')}">
            <button type="button" class="eng-obj-tab ${activeTab === 'band' ? 'is-active' : ''}" data-tab="band" aria-pressed="${activeTab === 'band'}">${t.ch02_tab_band}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'pn' ? 'is-active' : ''}" data-tab="pn" aria-pressed="${activeTab === 'pn'}">${t.ch02_tab_pn}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'inversion' ? 'is-active' : ''}" data-tab="inversion" aria-pressed="${activeTab === 'inversion'}">${t.ch02_tab_inversion}</button>
          </div>
          ${controlsHtml}
        </div>

        <div class="eng-obj-viewport">
          ${viewportHtml}
        </div>

        <div class="eng-obj-dashboard">
          ${dashboardHtml}
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Bandgap, Multi-Vt & Power' : '能隙、Multi-Vt 與功耗'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: var(--semi-teal);">${lang === 'en' ? 'Si/SiC/GaN · Multi-Vt · C·V²·f' : 'Si/SiC/GaN · Multi-Vt · C·V²·f'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'Si/SiGe/SiC/GaN bandgaps, ULVT–HVT 60mV/dec limit & dynamic/leakage power' : 'Si/SiGe/SiC/GaN 能隙、ULVT~HVT 次臨界擺幅 60mV/dec 與動態/靜態功耗公式'}</div>
          </div>
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Subthreshold & Tunneling Law' : '次臨界擺幅與穿隧定律'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #0284c7;">${lang === 'en' ? 'SS ≥ 59.6 mV/dec · EOT = t·(3.9/k)' : 'SS ≥ 59.6 mV/dec · EOT = t·(3.9/k)'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? '300 K thermionic limit; high-k leakage reduction depends on the gate stack and bias' : '300 K 熱激發極限；高介電常數材料的漏電改善依閘極堆疊與偏壓而變'}</div>
          </div>
                  <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Failure Diagnostics & OCAP' : '現場異常診斷與防呆'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #d97706;">${lang === 'en' ? 'DIBL · Pelgrom RDF · GIDL/Latch-up' : '短通道效應（DIBL）· Pelgrom 隨機摻雜波動 · GIDL／閂鎖'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'Diagnoses DIBL punch-through, RDF Vt mismatch & PNPN CMOS latch-up' : '診斷 DIBL／穿通、RDF 臨界電壓失配與寄生 PNPN 閂鎖'}</div>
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
        activeTab = btn.getAttribute('data-tab');
        update();
      });
    });

    const vgsInput = container.querySelector('#ch02Vgs');
    if (vgsInput) {
      bindEngineeringEvent(vgsInput, 'input', e => {
        vgs = parseFloat(e.target.value);
        update();
      });
    }

    const vdsInput = container.querySelector('#ch02Vds');
    if (vdsInput) {
      bindEngineeringEvent(vdsInput, 'input', e => {
        vds = parseFloat(e.target.value);
        update();
      });
    }
  }

  update();
}

/**
 * ══════════════════════════════════════════════════════════════════════════════
 * 19. Ch 20 引線鍵合 (Wire Bonding)、覆晶 C4 凸塊與底部填充膠模型 (Packaging Flow)
 * ══════════════════════════════════════════════════════════════════════════════
 */
export { renderSemiconductorPhysicsObject as render };
