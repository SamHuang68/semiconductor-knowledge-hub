import { renderEngineeringCard, bindEngineeringEvent, registerEngineeringCleanup, disposeEngineeringObject } from '../engineering-object-controls.js';
import { esc, svgTextLines, TEXTS } from './shared.js';
import { MAT, SLATE, TEAL, WARM, BLUE, box, shape, dot, line, go } from '../pictorials/scenes.js';

// 圖中文字：T 單行；TL 依 \n 分行，仍是同一段文字
const INK = '#0f172a', INK2 = '#334155', RUST = '#9a3412', AMBER = '#b45309', FERMI = '#6d28d9';
const attrs = (c, a, w, z) => `fill="${c}" font-size="${z}" font-weight="${w}"${a === 'start' ? '' : ` text-anchor="${a}"`}`;
const T = (x, y, s, c = INK2, a = 'start', w = 500, z = 13) => `<text x="${x}" y="${y}" ${attrs(c, a, w, z)}>${s}</text>`;
const TL = (x, y, s, c = INK2, a = 'start', w = 500, z = 13, gap = 18) => `<text ${attrs(c, a, w, z)}>${svgTextLines(s, x, y, gap)}</text>`;
// 手機版的分行文字：行間空白會讓置中、靠右的行往旁邊偏一點，直排時拿掉（寬版維持原樣）
const phoneOnly = art => `<g class="phone-only">${art.replaceAll('</tspan> <tspan', '</tspan><tspan')}</g>`;
const PANEL = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#ffffff" stroke="#cbd5e1"/>`;

// 三張圖共用的記號：可移動的電子是實心藍圓、電洞是空心圓；固定不動的離子是方框。正負號用線畫，不佔文字
const minus = (x, y, c, k = 3.4) => line(`M${x - k} ${y}h${k * 2}`, c, 1.7);
const plus = (x, y, c, k = 3.4) => line(`M${x - k} ${y}h${k * 2}M${x} ${y - k}v${k * 2}`, c, 1.7);
const electron = (x, y, r = 6.5) => dot([BLUE, '#ffffff'], x, y, r, 1) + minus(x, y, '#ffffff', r * 0.5);
const hole = (x, y, r = 6.5) => dot(['#ffffff', RUST], x, y, r, 1.8) + (r > 5 ? plus(x, y, RUST, r * 0.45) : '');
const ionMinus = (x, y, s = 9) => box(['#ffffff', BLUE], x - s, y - s, s * 2, s * 2, 4, 1.4) + minus(x, y, BLUE, s * 0.45);
const ionPlus = (x, y, s = 9) => box(['#ffffff', RUST], x - s, y - s, s * 2, s * 2, 4, 1.4) + plus(x, y, RUST, s * 0.45);

// 能帶：上面是矽晶格與摻進去的原子，下面是同一塊矽的能帶與載子
// narrow：手機直排版，每一格改成左邊晶格、右邊能帶，三格上下排
function bandPanels(tx, narrow = false) {
  const [EC, EV, W, near, ef, deep] = narrow ? [78, 188, 246, 14, 30, 46] : [206, 370, 246, 15, 38, 56];
  const [cols, rows, mid] = narrow ? [4, 4, [2, 1]] : [7, 2, [3, 0]];
  const lattice = (x, dope) => {
    const at = (i, j) => narrow ? [x - 116 + i * 30, (dope ? 60 : 88) + j * 30] : [x + 33 + i * 30, 84 + j * 30];
    let g = '';
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const [a, b] = at(i, j);
      if (i < cols - 1) g += line(`M${a} ${b - 2.5}h30M${a} ${b + 2.5}h30`, '#94a3b8', 1.2);
      g += line(`M${a - 2.5} ${b}v${j === rows - 1 ? 13 : 30}M${a + 2.5} ${b}v${j === rows - 1 ? 13 : 30}M${a - 2.5} ${b}v${j ? 0 : -13}M${a + 2.5} ${b}v${j ? 0 : -13}`, '#94a3b8', 1.2);
    }
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const [a, b] = at(i, j); g += i === mid[0] && j === mid[1] && dope ? dot(dope === 'n' ? ['#bae6fd', BLUE] : ['#fed7aa', RUST], a, b, 9.5, 2) : dot('si', a, b, 8, 1.2); }
    const [a, b] = at(...mid);
    // 磷多一個電子；硼少一個電子，鍵上留下空位
    if (dope === 'n') g += electron(a + 16, b + 15, 5);
    if (dope === 'p') g += box(['#ffffff', ''], a + 11, b - 5, 9, 10) + hole(a + 15.5, b, 4.6);
    return g;
  };
  const head = (x, title, sub) => narrow ? PANEL(4, 1, 392, 241) + T(16, 22, title, INK, 'start', 800, 14) + T(x + W - 12, 22, sub, INK2, 'end')
    : PANEL(x, 8, W, 468) + T(x + W / 2, 32, title, INK, 'middle', 800, 14) + T(x + W / 2, 52, sub, INK2, 'middle');
  const panel = (x, title, sub, dope) => head(x, title, sub) + lattice(x, dope)
    + box(['#dbeafe', ''], x + 12, EC - deep, W - 24, deep) + line(`M${x + 12} ${EC}H${x + W - 12}`, BLUE, 2.4) + box(['#ffe8d6', ''], x + 12, EV, W - 24, deep) + line(`M${x + 12} ${EV}H${x + W - 12}`, RUST, 2.4)
    + T(x + 20, EC - deep + (narrow ? 14 : 18), tx('Ec 傳導帶底', 'Ec conduction-band edge'), BLUE, 'start', 700) + T(x + 20, EV + (narrow ? 37 : 46), tx('Ev 價帶頂', 'Ev valence-band edge'), RUST, 'start', 700);
  const fermi = (x, y) => line(`M${x + 12} ${y}H${x + W - 12}`, FERMI, 2, '7 4');
  const [A, B, C] = narrow ? [150, 150, 150] : [12, 277, 542];
  const spot = (i, art) => narrow ? `<g transform="translate(0 ${i * 248})">${art}</g>` : art;
  // 本質：熱把一個電子由價帶送上傳導帶，成對留下一個電洞
  const intrinsic = panel(A, tx('本質矽', 'Intrinsic silicon'), tx('未摻雜示意 · 非純度規格', 'Undoped schematic'))
    + fermi(A, (EC + EV) / 2) + T(A + 38, (EC + EV) / 2 - 8, tx('EF = Ei 本質費米能階', 'EF = Ei (intrinsic level)'), FERMI, 'start', 700)
    + go(A + 218, EV - 2, A + 218, EC + 2, WARM, 1.8) + electron(A + 218, EC - 10) + hole(A + 218, EV + 11)
    + go(A + 28, (EC + EV) / 2 + 28, A + 28, EC + 3, SLATE, 1.4) + go(A + 28, (EC + EV) / 2 + 28, A + 28, EV - 3, SLATE, 1.4) + T(A + 38, (EC + EV) / 2 + (narrow ? 26 : 42), tx('能隙 Eg = 1.12 eV（300 K）', 'Eg = 1.12 eV at 300 K'), INK, 'start', 700);
  // N 型：施體能階緊貼傳導帶下方，電子一跳就上去，留下固定的正離子
  const donors = [24, 58, 92].map(d => B + d + 6);
  // 主要載子：寬版在格子最下面一行，窄版在晶格下方
  const carry = (x, sign, zhX, enX, words, c) => narrow ? sign(72, 188) + TL(72, 210, words.replace(tx('主要', ' most'), tx('主要\n', '\nmost')), c, 'middle', 700, 13, 16)
    : sign(x + tx(zhX, enX), 451) + T(x + tx(zhX, enX) + 14, 456, words, c, 'start', 700);
  const nType = panel(B, tx('N 型矽（磷施體）', 'N-type Si (P donors)'), tx('施體摻雜 · 電子為多數載子', 'Donors · majority electrons'), 'n')
    + donors.map(x => line(`M${x - 9} ${EC + near}h18`, TEAL, 2.4) + plus(x + 15, EC + near, RUST, 3) + go(x - 4, EC + near - 1, x - 4, EC - 6, TEAL, 1.6)).join('')
    + donors.map(x => electron(x - 4, EC - 13)).join('') + [128, 158, 188, 218].map(d => electron(B + d, EC - 11)).join('') + hole(B + 218, EV + 11)
    + T(B + W - 14, EC + near + 5, tx('Ed 施體階', 'Ed donor level'), '#115e59', 'end', 600)
    + fermi(B, EC + ef) + T(B + W / 2, EC + ef + 18, tx('EF ⇑ 趨近 Ec', 'EF ⇑ toward Ec'), FERMI, 'middle', 700)
    + carry(B, electron, 48, 24, tx('電子為主要導電載子', 'Electrons carry most current'), BLUE);
  // P 型：受體能階緊貼價帶上方，價帶電子跳上去，價帶留下電洞
  const acceptors = [24, 58, 92].map(d => C + d + 6);
  const pType = panel(C, tx('P 型矽（硼受體）', 'P-type Si (B acceptors)'), tx('受體摻雜 · 電洞為多數載子', 'Acceptors · majority holes'), 'p')
    + acceptors.map(x => line(`M${x - 9} ${EV - near}h18`, TEAL, 2.4) + minus(x + 15, EV - near, BLUE, 3) + go(x - 4, EV + 5, x - 4, EV - near + 1, TEAL, 1.6)).join('')
    + acceptors.map(x => hole(x - 4, EV + 13)).join('') + [128, 158, 188, 218].map(d => hole(C + d, EV + 13)).join('') + electron(C + 218, EC - 11)
    + T(C + W - 14, EV - near + 5, tx('Ea 受體階', 'Ea acceptor level'), '#115e59', 'end', 600)
    + fermi(C, EV - ef) + T(C + W / 2, EV - ef - 8, tx('EF ⇓ 趨近 Ev', 'EF ⇓ toward Ev'), FERMI, 'middle', 700)
    + carry(C, hole, 48, 36, tx('電洞為主要導電載子', 'Holes carry most current'), RUST);
  return spot(0, intrinsic) + spot(1, nType) + spot(2, pType);
}

// PN 接面：上面是接面本身，下面是平衡、順偏、逆偏的能帶台階；空乏區寬度取能障高度的平方根比例
// narrow：手機直排用的 400 寬版，同一套畫法只改左右範圍，三個台階改成上下排
function pnJunction(tx, narrow = false) {
  const L = narrow ? 4 : 16, R = narrow ? 396 : 784, J = (L + R) / 2, half = 88, Y = 10, H = 206;
  const at = (list, draw) => list.map(([x, y]) => draw(x, y)).join('');
  let out = box(['#efe7e1', '#78716c'], L, Y, J - half - L, H, 0, 1.6) + box(['#dfe7ee', '#475569'], J + half, Y, R - J - half, H, 0, 1.6)
    + box(['#e8f3fb', ''], J - half, Y, half, H) + box(['#fff1e6', ''], J, Y, half, H) + box(['', '#64748b'], J - half, Y, half * 2, H, 0, 1.6) + line(`M${J} ${Y + 62}V${Y + H}`, INK2, 2.4);
  const cols = narrow ? [0, 1] : [0, 1, 2, 3, 4], rows = narrow ? [106, 142, 178] : [100, 138, 176], first = narrow ? 20 : 36, P = (L + J - half) / 2, N = (R + J + half) / 2, wrap = narrow ? '\n' : '';
  out += at(rows.flatMap((y, j) => cols.map(i => [L + first + i * 50 + (j % 2) * 18, y])), (x, y) => hole(x, y, 8.5)) + at(rows.flatMap((y, j) => cols.map(i => [J + half + first - 4 + i * 50 + (j % 2) * 18, y])), (x, y) => electron(x, y, 8.5));
  out += [92, 158, 194].map(y => ionMinus(J - 62, y) + ionMinus(J - 24, y) + ionPlus(J + 24, y) + ionPlus(J + 62, y)).join('');
  // 電場由正離子指向負離子
  out += go(J + 66, 134, J - 66, 134, WARM, 3.2) + box(['#ffffff', ''], J - tx(46, 52), 111, tx(92, 104), 17, 3) + T(J, 124, tx('內建電場 Ebi', 'Built-in field Ebi'), RUST, 'middle', 800);
  out += T(P, narrow ? 34 : 38, tx('P 區', 'P-type region'), RUST, 'middle', 800, narrow ? tx(15, 14) : 16) + TL(P, narrow ? 52 : 60, tx(`多數載子：${wrap}電洞 h⁺`, `Majority ${wrap}carriers: ${wrap}holes h⁺`), INK2, 'middle', 500, 13, narrow ? 15 : 16)
    + T(N, narrow ? 34 : 38, tx('N 區', 'N-type region'), BLUE, 'middle', 800, narrow ? tx(15, 14) : 16) + TL(N, narrow ? 52 : 60, tx(`多數載子：${wrap}電子 e⁻`, `Majority ${wrap}carriers: ${wrap}electrons e⁻`), INK2, 'middle', 500, 13, narrow ? 15 : 16)
    + T(J, 30, tx('空乏區', 'Depletion region'), INK, 'middle', 800) + TL(J, tx(48, 47), tx('移動載子減少 · 固定離子', 'Few mobile carriers ·\nfixed ions'), INK2, 'middle', 500, 13, 15);
  // 兩股電流等長反向：電洞往 N 側擴散，又被電場拉回
  out += [[232, 1, tx('擴散', 'Diffusion'), TEAL], [252, -1, tx('漂移', 'Drift'), WARM]].map(([y, d, s, c]) => hole(J - d * 78, y, 6) + go(J - d * 66, y, J + d * 78, y, c, 2.4) + T(J - 98, y + 5, s, c === TEAL ? '#115e59' : RUST, 'end', 700)).join('');
  // 能帶台階：step 為能障高度，w 為空乏區寬
  const PW = narrow ? 392 : 246, gapE = narrow ? 24 : 14, gapH = narrow ? 26 : 15; // 窄版每格與上圖同寬，接面上下對齊
  const step = (x, title, h, w, c, extra) => {
    const m = x + (narrow ? 196 : 122), top = 318, gap = 64, a = m - w / 2, b = m + w / 2;
    const edge = (y, col) => line(`M${x + 14} ${y}H${a}C${m} ${y} ${m} ${y + h} ${b} ${y + h}H${x + PW - 14}`, col, 2.4);
    return PANEL(x, 272, PW, 154) + box(['#eef2f6', ''], a, 298, w, 127.4) + T(x + 14, 292, title, c, 'start', 800) + edge(top, BLUE) + edge(top + gap - 18, RUST)
      + [0, 1, 2].map(i => electron(m + 47 + i * gapE, top + h - 8, 5)).join('') + [0, 1, 2, 3].map(i => hole(x + 21 + i * gapH, top + gap - 9, 5)).join('') + extra(top, m, x + PW - 26);
  };
  const barrier = (x, top, h, label) => line(`M${x - 6} ${top}h12`, SLATE, 1) + go(x, top + h / 2, x, top + h - 1, SLATE, 1.3) + go(x, top + h / 2, x, top + 1, SLATE, 1.3) + (label ? T(x - 8, top - 6, label, INK2, 'end', 600) : '');
  const E = 34, F = 17, V = 54, D = 60, wide = h => D * Math.sqrt(h / E), name = tx('能障', 'Barrier');
  const level = (x0, x1, top) => line(`M${x0} ${top}H${x1 + 6}`, '#94a3b8', 1, '3 3');
  const spot = (i, art) => narrow ? `<g transform="translate(0 ${i * 160 - 4})">${art}</g>` : art; // 窄版把三格疊起來
  const [X0, X1, X2] = narrow ? [4, 4, 4] : [12, 277, 542];
  out += spot(0, step(X0, tx('熱平衡', 'Equilibrium'), E, D, INK, (top, m, x) => barrier(x, top, E, name) + level(m + 26, x, top)))
    + spot(1, step(X1, tx('順偏', 'Forward bias'), F, wide(F), '#115e59', (top, m, x) => barrier(x, top, F, name) + level(m + 19, x, top)
      // 能障變低，電子越過去往 P 側、電洞往 N 側
      + go(m + 23, top - 8, m - 27, top - 8, BLUE, 2) + go(m - 23, top + 60, m + 25, top + 60 + F, RUST, 2)))
    + spot(2, step(X2, tx('逆偏', 'Reverse bias'), V, wide(V), RUST, (top, m, x) => barrier(x, top, V, name) + level(m + 38, x, top)));
  const foot = narrow ? 316 : 0;
  return out + T(J, 450 + foot, tx('熱平衡：擴散與漂移電流相抵（Inet = 0）', 'Equilibrium: diffusion and drift balance (Inet = 0)'), '#115e59', 'middle', 700)
    + TL(J, 472 + foot, tx('順偏降低能障；逆偏擴大空乏區，但仍有漏電', `Forward bias lowers the barrier; ${wrap}reverse bias widens depletion but leakage remains`), INK2, 'middle');
}

// MOSFET：通道厚度依長通道近似沿通道遞減，飽和時在夾斷點歸零；下方的 I_D–V_DS 曲線與工作點用同一組算式
// narrow：手機直排用的 400 寬版，源極、汲極與基板收窄，閘極與通道仍是主角；曲線在下，狀態框接在最後
function mosfet(tx, { vgs, vds, vth, vov, isCutoff, isSat, idStr, modeName, current }, narrow = false) {
  const S = 112, [G0, G1, SL, DR] = narrow ? [110, 290, 20, 380] : [280, 520, 60, 740], len = G1 - G0, mid = (G0 + G1) / 2, SR = G0 + 6, DL = G1 - 6, low = narrow ? 174 : 182, // low：源極與汲極的底
     state = isCutoff ? '#b91c1c' : isSat ? AMBER : TEAL;
  const pinch = isSat ? Math.min(70, 8 + (vds - vov) * 70) * len / 240 : 0, end = G1 - pinch;
  const depth = u => { const d = isSat ? 0 : vov - vds; return 3 + 22 * Math.sqrt(Math.max(0, vov * vov - (vov * vov - d * d) * u)); };
  const br = narrow ? '\n' : '';
  let out = narrow ? box('si', 2, S, 396, 172, 0, 1.6) : box('si', 24, S, 752, 172, 0, 1.6);
  // 空乏區包住源、汲極與通道下方；V_DS = 0 時兩側一樣深、閘極下是平的，V_DS 加上去才往汲極側變深
  const dd = 22 + vds * 16, dx = G1 - 16 - vds * 9, dc = isCutoff ? 12 + vgs * 34 : 26;
  out += `<path d="M${SL - 14} ${S}V178Q${SL - 14} 204 ${SL + 6} 204H${G0 - 10}Q${G0 + 12} 204 ${G0 + 16} ${S + 26 + dc}Q${mid} ${S + 26 + dc + vds} ${dx} ${S + 26 + dc + vds * 6}Q${dx + 4} ${182 + dd} ${G1 + 10} ${182 + dd}H${DR - 6}Q${DR + 14} ${182 + dd} ${DR + 14} 178V${S}Z" fill="#e6ecf2" stroke="#64748b" stroke-width="1.1" stroke-dasharray="4 3"/>`;
  // 源極與汲極、金屬接點
  out += [[SL, SR], [DL, DR]].map(([a, b]) => shape('dopN', `M${a} ${S}H${b}V${low - 12}Q${b} ${low} ${b - 12} ${low}H${a + 12}Q${a} ${low} ${a} ${low - 12}V${S}Z`, 1.6)).join('')
    + (narrow ? [36, 336] : [90, 682]).map(x => box('w', x, 64, 28, S - 64, 0, 1.4) + box('cu', x - 14, 50, 56, 14, 1, 1.4)).join('');
  // 閘極堆疊
  out += shape('nit', `M${G0} ${S}V56Q${G0 - 18} 62 ${G0 - 22} ${S}ZM${G1} ${S}V56Q${G1 + 18} 62 ${G1 + 22} ${S}Z`, 1.3) + box('hk', G0, S - 11, len, 11, 0, 1.3) + box('gate', G0, 48, len, S - 59, 2, 1.8);
  // 通道
  if (isCutoff) out += line(`M${G0 + 8} ${S + 5}H${G1 - 8}`, state, 1.8, '3 5') + (narrow ? [148, 230] : [330, 440]).map(x => `<g class="anim-electron">${dot([BLUE, '#ffffff'], x, S + 5, 3, 0.8)}</g>`).join('');
  else {
    const N = 24, p = Array.from({ length: N + 1 }, (_, i) => { const u = i / N; return `L${(G0 + 6 + (end - G0 - 6 - (isSat ? 0 : 6)) * u).toFixed(1)} ${(S + (isSat && i === N ? 0 : depth(u) - (isSat ? 3 * u : 0))).toFixed(1)}`; }).join('');
    out += shape(['#7dd3fc', BLUE], `M${G0 + 6} ${S}${p}L${isSat ? end : G1 - 6} ${S}Z`, 1.3);
    out += [0, 1, 2, 3, 4].map(i => G0 + 20 + i * (narrow ? 32 : 40)).filter(x => x < end - 20).map(x => { const d = depth((x - G0) / (end - G0)); return `<g class="anim-electron">${dot([BLUE, '#ffffff'], x, S + Math.max(3.4, d * 0.5), Math.min(4, Math.max(2.4, d * 0.32)), 0.8)}</g>`; }).join('');
    if (isSat) {
      // 夾斷後沒有反轉層，電子由空乏區的電場掃進汲極
      if (pinch > 14) out += go(end + 2, S + 6, G1 - 2, S + 9, BLUE, 1.8);
      out += line(`M${end} ${S}V${S + 34}`, state, 1.8, '3 3') + dot([state, '#ffffff'], end, S, 3.6, 1) + T(end - 6, S + 33, tx('夾斷點', 'Pinch-off'), RUST, 'end', 700);
    }
    const lead = narrow ? 158 : 386; // 引線避開夾斷點的字
    out += line(`M${lead} ${S + depth((lead - G0) / (end - G0)) - 2}V192`, SLATE, 1.1) + TL(narrow ? tx(mid - 22, mid - 4) : 400, 206, tx(`反轉通道${br}（厚度示意）`, `Inversion channel${br || ' '}(schematic)`), BLUE, 'middle', 700, 13, 16);
  }
  if (isCutoff) out += T(narrow ? mid : 390, narrow ? 236 : 218, tx('低於強反轉門檻 Vth=0.35V', 'Below strong inversion: Vth=0.35V'), '#991b1b', 'middle', 700);
  // 窄版的 High-k 引線放在源極側，不與汲極側的夾斷點重疊
  const [SX, DX] = [(SL + SR) / 2, (DL + DR) / 2], wrap = br || ' ', lab = narrow ? 140 : 152;
  out += TL(mid, narrow ? 70 : 78, `${tx('金屬閘極', 'Metal gate')} ·${wrap}V_GS = ${vgs.toFixed(2)} V`, INK, 'middle', 700)
    + (narrow ? line(`M${G0 + 6} ${S - 5.5}L88 29`, SLATE, 1.1) : line(`M${G1 - 6} ${S - 5.5}L556 34H562`, SLATE, 1.1)) + dot([SLATE, '#ffffff'], narrow ? G0 + 6 : G1 - 6, S - 5.5, 2.8, 1) + T(narrow ? 4 : 566, narrow ? 22 : 38, tx('High-k 氧化鉿（1.5 nm 示意）', 'HfO₂ high-k (1.5 nm example)'), '#6d28d9', 'start', 700)
    + TL(narrow ? SX : 172, lab, tx(`N⁺ 源極：${br}0 V`, `N⁺ source:${wrap}0 V`), INK, 'middle', 700) + TL(narrow ? DX : 630, lab, `${tx('N⁺ 汲極', 'N⁺ drain')}:${wrap}${vds.toFixed(2)} V`, INK, 'middle', 700) + T(narrow ? DX + 5 : 630, narrow ? 192 : 197, tx('空乏區', 'Depletion region'), INK2, 'middle')
    + T(mid, narrow ? 253 : 240, isCutoff ? tx('⇦ 次臨界區：仍有小漏電 ⇨', '⇦ Subthreshold: small leakage remains ⇨') : isSat ? tx('⇦ 汲極端夾斷：飽和區 ⇨', '⇦ Drain-end pinch-off: saturation ⇨') : tx('⇦ 反轉通道：線性區 ⇨', '⇦ Inversion channel: linear regime ⇨'), isCutoff ? '#991b1b' : isSat ? '#7c2d12' : '#134e4a', 'middle', 700)
    + T(mid, narrow ? 273 : 264, tx('P 型矽基板', 'P-type silicon substrate'), INK2, 'middle', 600);
  // I_D–V_DS：灰線是其他閘壓，粗線是目前閘壓；上方色帶標出目前閘壓的線性區與飽和區
  const [X, Y, PW, PH] = narrow ? [34, 424, 318, 106] : [62, 470, 410, 146], px = v => X + v * PW, py = i => Y - (i / 0.7) * PH;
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
  const note = isCutoff ? tx('尚未達強反轉；\n模型保留次臨界電流', `Below strong inversion;\nthe model retains${wrap === ' ' ? '\n' : ' '}subthreshold current`) : isSat ? tx('V_DS ≥ V_ov：\n此處採長通道平方律示例', 'V_DS ≥ V_ov: a long-channel\nsquare-law example') : tx('V_DS < V_ov：\n此處採線性區模型', 'V_DS < V_ov:\nlinear-region model');
  const [BX, BY, BW, BH] = narrow ? [2, 438, 396, 84] : [536, 316, 240, 132];
  return out + box(['#ffffff', state], BX, BY, BW, BH, 6, 1.8) + TL(BX + (narrow ? 12 : 16), BY + (narrow ? 20 : 26), `${tx('狀態', 'State')}: ${modeName}\n· I_D = ${idStr} mA/μm`, isCutoff ? '#991b1b' : isSat ? '#7c2d12' : '#134e4a', 'start', 700, 13, narrow ? 18 : 22) + TL(BX + (narrow ? 12 : 16), BY + (narrow ? 57 : 76), note, INK2);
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
        <svg viewBox="0 0 800 484" xmlns="http://www.w3.org/2000/svg" data-phone="0 0 400 738" role="img" aria-label="${tx('本質、N 型與 P 型半導體能帶比較', 'Semiconductor Band Diagram Intrinsic vs N-type vs P-type')}">
          <g class="wide-only">${bandPanels(tx)}</g>${phoneOnly(bandPanels(tx, true))}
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
        <svg viewBox="0 0 800 484" xmlns="http://www.w3.org/2000/svg" data-phone="0 0 400 ${tx(800, 818)}" role="img" aria-label="${tx('PN 接面空乏區與內建電場', 'PN Junction Depletion Region and Built-in Electric Field')}">
          <g class="wide-only">${pnJunction(tx)}</g>${phoneOnly(pnJunction(tx, true))}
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

      const state = { vgs, vds, vth, vov, isCutoff, isSat, idStr, modeName, current };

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
        <svg viewBox="0 0 800 484" xmlns="http://www.w3.org/2000/svg" data-phone="0 8 400 516" role="img" aria-label="${tx('MOSFET 強反轉通道物理模型', 'MOSFET Strong Inversion Channel Physics Model')}">
          <g class="wide-only">${mosfet(tx, state)}</g>${phoneOnly(mosfet(tx, state, true))}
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
