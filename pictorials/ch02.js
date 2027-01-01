// ch02 的段落實物示意圖繪製函式（自 pictorials.js 依章拆出，函式內容未改）；共用配色與工具在 pictorials/shared.js。
// 章節頁經 section-diagrams.js 的 loadSectionDiagrams 只載入本章這一檔。
import { box, shape, dot, line, go, bad, good, axes, plot, heat, WARM, SLATE, VIOLET, GREEN as GREEN_S } from './scenes.js';
import { INK, INK_2, MUTED, LINE, TEAL, TEAL_L, TEAL_XL, BLUE, BLUE_L, AMBER, AMBER_L, PINK, PINK_L, RED, LIGHT, tools, card, textW, midY, elecGlyph } from './shared.js';


// ch02 摻雜：二維鍵結模型，每條鍵畫兩個電子點；雜質比例未按實際（圖說註明）
function dopingLattice(spec, en, kit) {
  const { L, t, para } = tools(spec, en, kit);
  let svg = '';
  const panels = [
    { x: 16, center: 'atomSi', title: 'pure', notes: ['pureNone', 'pureFour', 'purePoor'], fill: '#e2e8f0', stroke: INK_2 },
    { x: 224, center: 'atomP', title: 'nType', notes: ['nAdd', 'nFive', 'nFree'], fill: BLUE_L, stroke: BLUE, extra: true },
    { x: 432, center: 'atomB', title: 'pType', notes: ['pAdd', 'pThree', 'pHole'], fill: AMBER_L, stroke: AMBER, hole: true }
  ];
  const s = 44, r = 12.5, cy = 92, stub = 13;
  let bottom = 0;
  const notesOf = panels.map(p => {
    let y = 186;
    const title = para(p.x + 96, y, L(p.title), 180, 13, INK, 'middle', 700);
    y += title.height + 2;
    const notes = p.notes.map(key => { const n = para(p.x + 96, y, L(key), 180, 11, INK_2); y += n.height + 1; return n; });
    bottom = Math.max(bottom, y);
    return title.svg + notes.map(n => n.svg).join('');
  });
  panels.forEach((p, pi) => {
    const cx = p.x + 96;
    svg += `<rect x="${p.x}" y="16" width="192" height="152" rx="8" fill="${LIGHT}" stroke="${LINE}"/>`;
    const pts = [];
    for (const j of [-1, 0, 1]) for (const i of [-1, 0, 1]) pts.push([cx + i * s, cy + j * s, i, j]);
    // 鍵：相鄰原子之間；邊緣的原子往外畫半條鍵，讓每個原子都看得到四條鍵
    const bond = (x1, y1, x2, y2, single = false) => {
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, horizontal = y1 === y2;
      const d = horizontal ? [[-4, 0], [4, 0]] : [[0, -4], [0, 4]];
      let out = `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="#94a3b8" stroke-width="1"/>`;
      out += `<circle cx="${mx + d[0][0]}" cy="${my + d[0][1]}" r="2.4" fill="${BLUE}"/>`;
      out += single ? `<circle cx="${mx + d[1][0]}" cy="${my + d[1][1]}" r="2.8" fill="#ffffff" stroke="${RED}" stroke-width="1.4"/>` : `<circle cx="${mx + d[1][0]}" cy="${my + d[1][1]}" r="2.4" fill="${BLUE}"/>`;
      return out;
    };
    for (const [x, y, i, j] of pts) {
      if (i < 1) svg += bond(x + r, y, x + s - r, y, p.hole && i === 0 && j === 0);
      if (j < 1) svg += bond(x, y + r, x, y + s - r);
      if (i === -1) svg += bond(x - r - stub, y, x - r, y);
      if (i === 1) svg += bond(x + r, y, x + r + stub, y);
      if (j === -1) svg += bond(x, y - r - stub, x, y - r);
      if (j === 1) svg += bond(x, y + r, x, y + r + stub);
    }
    for (const [x, y, i, j] of pts) {
      // 只有雜質原子加粗；純矽的中心原子與其他矽原子相同（審查意見）
      const center = i === 0 && j === 0 && p.center !== 'atomSi';
      svg += `<circle cx="${x}" cy="${y}" r="${r}" fill="${center ? p.fill : '#e2e8f0'}" stroke="${center ? p.stroke : INK_2}" stroke-width="${center ? 1.6 : 1}"/>` + t(x, y + 4, L(center ? p.center : 'atomSi'), 10.5, INK, 'middle', 600);
    }
    if (p.extra) {
      // 多出來、可以自由移動的電子
      svg += `<circle cx="${cx + 21}" cy="${cy - 21}" r="2.8" fill="${BLUE}"/><path d="M${cx + 26} ${cy - 24} q8 -2 10 6" fill="none" stroke="${BLUE}" stroke-width="1.2"/><path d="M${cx + 36} ${cy - 18} l-3.5 -3 4.5 -0.5z" fill="${BLUE}"/>`;
    }
    if (p.hole) svg += t(cx + s / 2 + 4, cy - 12, L('hole'), 10.5, RED, 'middle', 700);
    svg += notesOf[pi];
  });
  return { svg, height: Math.ceil(bottom + 8) };
}

// ch02 CMOS（4.7.0 改畫）：左邊是同一片晶圓上的 P 井（NMOS）與 N 井（PMOS），兩顆都畫成打開的樣子：
// NMOS 閘極電壓在高點、電子由源極走到汲極；PMOS 閘極電壓在低點、電洞走過去。右邊兩步：離子掃過整片，光阻擋住的一側箭頭停在光阻上（技術審查修正）
// 左右配置：NMOS／P 井在左、PMOS／N 井在右，第 11 章 FEOL 改畫時沿用。手機沿兩欄中間切成兩段
function cmosWells(spec, en, kit) {
  const { L, t, para, arrow, mark } = tools(spec, en, kit);
  const N = [BLUE_L, BLUE], P = [PINK_L, PINK], X0 = 16, WW = 340, ys = 104, cN = 101, cP = 271;
  let svg = t(X0, 22, L('sameWafer'), 12, INK, 'start', 700);
  // 圖例
  const pt = X0 + WW - textW(L('pType'), 11), nt = pt - 32 - textW(L('nType'), 11);
  svg += box(N, nt - 17, 12, 12, 12, 0, 1) + t(nt, 22, L('nType'), 11, INK_2, 'start') + box(P, pt - 17, 12, 12, 12, 0, 1) + t(pt, 22, L('pType'), 11, INK_2, 'start');
  svg += box('si', X0, ys, WW, 92, 0, 1.4);
  const well = (c, m) => shape(m, `M${c - 78} ${ys}V${ys + 62}a16 16 0 0 0 16 16H${c + 62}a16 16 0 0 0 16 -16V${ys}Z`, 1.4);
  // 一顆電晶體：源、汲極與井相反；閘極右上方的刻度是閘極電壓，圓鈕在上是高、在下是低
  const device = (c, m, high, carrier, col) => [c - 66, c + 26].map(x => shape(m, `M${x} ${ys}h40v20a6 6 0 0 1 -6 6h-28a6 6 0 0 1 -6 -6Z`, 1.4)).join('')
    + box('ox', c - 28, ys - 6, 56, 6, 0, 1) + box('gate', c - 28, ys - 32, 56, 26, 2, 1.4)
    + line(`M${c + 28} ${ys - 19}h14V${high ? ys - 52 : ys - 30}h12`, SLATE, 1.6) + line(`M${c + 58} ${ys - 54}V${ys - 28}M${c + 53} ${ys - 54}h10M${c + 53} ${ys - 28}h10`, SLATE, 1.6) + dot([WARM, WARM], c + 58, high ? ys - 52 : ys - 30, 5, 0)
    + [-46, -26, -10, 6, 22].map(d => carrier(c + d, ys + 8)).join('') + go(c + 30, ys + 8, c + 52, ys + 8, col, 2.2);
  svg += well(cN, P) + well(cP, N) + device(cN, N, true, (x, y) => elecGlyph(x, y, 4.6), BLUE) + device(cP, P, false, (x, y) => dot(['#ffffff', PINK], x, y, 4.2, 1.8), PINK);
  // 元件名稱放在閘極上方，不寫在閘極方塊裡（審查意見：像在說閘極就是 NMOS）
  svg += t(cN, ys - 42, L('nmos'), 13, INK, 'middle', 800) + t(cP, ys - 42, L('pmos'), 13, INK, 'middle', 800)
    + t(cN, ys + 66, L('pWell'), 11, P[1], 'middle', 600) + t(cP, ys + 66, L('nWell'), 11, N[1], 'middle', 600);
  const y = ys + 114, desc = (c, a, b) => { const p = para(c, y, L(a), 162, 11, INK, 'middle', 700), q = para(c, y + p.height + 1, L(b), 162, 11, INK_2); return { svg: p.svg + q.svg, bottom: y + p.height + q.height }; };
  const dn = desc(cN, 'nmosCarrier', 'nmosOn'), dp = desc(cP, 'pmosCarrier', 'pmosOn');
  svg += dn.svg + dp.svg;
  // 右欄：兩次微影與佈植，各遮住一半。離子是紫色；井涵蓋整個沒被光阻擋住的一側（審查意見：原本有一支落在井外）
  const RX = 386, RW = 238, half = RW / 2;
  const step = (top, letter, coverRight) => {
    const sil = top + 56, open = coverRight ? RX : RX + half, cover = coverRight ? RX + half : RX;
    const put = (m, x) => shape(m, `M${x + 2} ${sil}V${sil + 18}a8 8 0 0 0 8 8H${x + half - 10}a8 8 0 0 0 8 -8V${sil}Z`, 1.3);
    // B 步的光阻底下是 A 步做好的 P 井：井留在矽裡，兩步加起來就是左邊的成品
    let out = mark(RX + 9, top + 5, letter) + box('si', RX, sil, RW, 34, 0, 1.4)
      + (coverRight ? '' : put(P, cover)) + put(coverRight ? P : N, open) + box('res', cover, sil - 20, half, 20, 0, 1.3) + (coverRight ? t(cover + half / 2, sil - 6, L('resist'), 11, INK, 'middle', 600) : '');
    for (let i = 0; i < 8; i++) {
      const ax = RX + 30 + i * 27 - (i > 3 ? 4 : 8), covered = coverRight ? ax > RX + half : ax < RX + half;
      out += go(ax, top + 14, ax, covered ? sil - 21 : sil + 14, VIOLET, 1.8); // 被光阻擋住的離子停在光阻頂面，不穿過「光阻」標字
    }
    return out;
  };
  svg += step(14, 'A', true) + arrow(RX + half, 109, RX + half, 120, TEAL, 2) + step(120, 'B', false);
  const note = para(RX + half, 230, `${L('repeat')}${en ? ' ' : '，'}${L('separately')}`, RW, 11.5, INK, 'middle', 600);
  svg += note.svg;
  return { svg, height: Math.ceil(Math.max(dn.bottom, dp.bottom, 230 + note.height)) + 2 };
}

// ch02 半導體：可以控制的導體（4.7.0 改畫）。左邊三塊材料並排，裡面能自由移動的電子由少到多；
// 右邊是同一塊矽的前後對照：加入少量其他元素、施加電壓，都讓能移動的電子變多。下排兩張卡說明矽為什麼是最主要的半導體材料。
// 技術審查修正：不寫銅、不寫數值。4.7.0 起不用漸層與旋鈕，每一塊都在 344 寬以內，手機可以直排
function semiControl(spec, en, kit) {
  const { L, t, para, arrow } = tools(spec, en, kit);
  const bw = 108, X = i => 16 + i * bw, names = [['glass', 'glassNote', INK], ['semi', 'between', TEAL], ['metal', 'metalNote', INK]];
  const notes = names.map(([, n, c], i) => para(X(i) + bw / 2, 40, L(n), bw - 6, 11, c === TEAL ? TEAL : INK_2, 'middle', c === TEAL ? 600 : 400));
  const by = Math.round(48 + Math.max(...notes.map(n => n.height)) - 6), bh = 82, id = [[], [[26, 24], [76, 56]], [[22, 18], [50, 14], [82, 20], [98, 40], [32, 42], [64, 38], [90, 64], [22, 66], [56, 64]]];
  let svg = notes.map(n => n.svg).join('') + names.map(([n, , c], i) => t(X(i) + bw / 2, 24, L(n), 12.5, c, 'middle', 800)
    + box([['#e6f4fb', '#3b82f6'], ['#c7d2dc', '#475569'], ['#94a3b8', '#1e293b']][i], X(i), by, bw, bh, 0, 1.2) + id[i].map(([x, y]) => elecGlyph(X(i) + x, by + y, 5) + (i ? line(`M${X(i) + x - 14} ${by + y}h6`, BLUE, 1.6) : '')).join('')).join('');
  // 玻璃：原子抓得緊，沒有能移動的電子，只畫原子格子
  svg += Array.from({ length: 12 }, (_, i) => dot(['#ffffff', '#3b82f6'], X(0) + 18 + (i % 4) * 24, by + 17 + Math.floor(i / 4) * 24, 4.5, 1.2)).join('')
    + `<rect x="${X(1)}" y="${by}" width="${bw}" height="${bh}" fill="none" stroke="${TEAL}" stroke-width="3"/>`;
  // 右邊：同一塊矽，做之前和之後
  const px = 372, pw = 252, sw = 98, sh = 34, ax = px + 14, bx = px + pw - 14 - sw;
  const dl = para(ax, 46, L('dope'), pw - 28, 11, INK, 'start', 600), y1 = Math.round(46 + dl.height - 4), y2 = y1 + sh + 22, vl = para(ax, y2, L('volt'), pw - 28, 11, INK, 'start', 600), gy = Math.round(y2 + vl.height), y3 = gy + 11, pb = y3 + sh + 12;
  const bar = (x, y) => box('si', x, y, sw, sh, 1, 1.3), few = (x, y) => [[22, 24], [76, 22]].map(([a, b]) => elecGlyph(x + a, y + b, 4)).join(''), gate = (x, c) => box('gate', x + 12, gy, sw - 24, 7, 1, 1.1) + box('ox', x + 12, gy + 7, sw - 24, 4, 0, 0.8) + (c ? [30, 49, 68].map(d => line(`M${x + d - 3} ${gy - 6}h6M${x + d} ${gy - 9}v6`, WARM, 1.6)).join('') : '');
  svg += card(px, 6, pw, pb - 6, TEAL_XL, TEAL) + t(px + 14, 26, L('control'), 12, TEAL, 'start', 800) + dl.svg + vl.svg
    + bar(ax, y1) + few(ax, y1) + arrow(ax + sw + 5, y1 + sh / 2, bx - 5, y1 + sh / 2, TEAL, 2)
    // 加進去的雜質原子（紫點）各帶來一個能移動的電子
    + bar(bx, y1) + [[16, 11], [49, 23], [80, 11]].map(([a, b]) => dot(['#c4b5fd', VIOLET], bx + a, y1 + b, 5, 1.3) + elecGlyph(bx + a + 13, y1 + b + (b > 15 ? -10 : 9), 4)).join('') + elecGlyph(bx + 14, y1 + 27, 4) + elecGlyph(bx + 72, y1 + 27, 4)
    + bar(ax, y3) + few(ax, y3) + gate(ax, false) + arrow(ax + sw + 5, y3 + sh / 2, bx - 5, y3 + sh / 2, TEAL, 2)
    // 加上電壓：電子被吸到表面，排成一層可以導電的通道
    + bar(bx, y3) + [16, 27, 38, 49, 60, 71, 82].map(a => elecGlyph(bx + a, y3 + 6, 4)).join('') + gate(bx, true);
  // 由半導體那一格接到右邊；手機直排時由下箭頭代替
  svg += `<g class="wide-only">${line(`M${X(1) + bw / 2} ${by + bh + 2}V${by + bh + 18}H${px - 8}`, TEAL, 1.8) + arrow(px - 12, by + bh + 18, px - 1, by + bh + 18, TEAL, 1.8)}</g>`;
  // 下排：矽是最主要的半導體材料，兩個原因各一張卡
  const ty = Math.max(pb, by + bh + 24) + 26, cy = ty + 10, cw = 300;
  svg += t(16, ty, L('siMain'), 12.5, INK, 'start', 800);
  const ab = para(0, 0, L('abundant'), 172, 11, INK, 'start', 700), sd = para(0, 0, L('sand'), 172, 11), ins = para(0, 0, L('insulator'), 156, 11, INK, 'start', 700), us = para(0, 0, L('useful'), 156, 11);
  const ch = 98, k2 = 324, ka = midY(cy + ch / 2, ab.height + 4 + sd.height, 11), kb = midY(cy + ch / 2, ins.height + 4 + us.height, 11);
  svg += card(16, cy, cw, ch, LIGHT, LINE) + card(k2, cy, cw, ch, LIGHT, LINE);
  // 沙堆
  const hx = 78, hb = cy + ch - 16;
  svg += shape([AMBER_L, AMBER], `M${hx - 52} ${hb}Q${hx - 24} ${hb - 54} ${hx} ${hb - 58}Q${hx + 24} ${hb - 54} ${hx + 52} ${hb}Z`, 1.3) + [[-36, -7], [-22, -22], [-10, -8], [4, -30], [16, -14], [30, -7], [-4, -46], [24, -30], [-14, -36], [38, -4], [8, -18]].map(([a, b]) => dot([AMBER, ''], hx + a, hb + b, 1.7)).join('')
    + para(140, ka, L('abundant'), 172, 11, INK, 'start', 700).svg + para(140, ka + ab.height + 4, L('sand'), 172, 11, INK_2, 'start').svg;
  // 矽表面的二氧化矽：電流到這一層就被擋住
  const kx = k2 + 16, ky = cy + 38;
  svg += box('ox', kx, ky, 116, 17, 0, 1.3) + box('si', kx, ky + 17, 116, 28, 0, 1.3) + t(kx + 58, ky + 12.5, L('sio2'), 11, BLUE, 'middle', 700) + t(kx + 58, ky + 35, L('si'), 11, INK, 'middle', 700)
    + [24, 58, 92].map(d => elecGlyph(kx + d, ky - 26, 4.4) + go(kx + d, ky - 20, kx + d, ky - 4, WARM, 2) + line(`M${kx + d - 8} ${ky - 2}h16`, WARM, 2)).join('')
    + para(k2 + 144, kb, L('insulator'), 156, 11, INK, 'start', 700).svg + para(k2 + 144, kb + ins.height + 4, L('useful'), 156, 11, INK_2, 'start').svg;
  return { svg, height: cy + ch + 8 };
}

// ch02 從電晶體到晶片（4.7.0 改畫）：左欄由上往下是電晶體 → 邏輯閘 → 運算電路 → 晶片，箭頭旁邊寫怎麼變成下一個；
// 右欄把晶片剖開放大：電晶體做在矽的表面（FEOL），上方一層一層蓋出金屬導線（BEOL）。每一欄都在 344 寬以內，手機分兩段
// 技術審查修正：源極、汲極在矽內，閘極在表面；接觸窗接到第一層金屬但不標、不畫 MOL；金屬由下往上越來越粗；
// 第一層金屬每個端點各自一段，第二層起才連接不同電晶體，介層孔的上下兩端都接到金屬（沿用 F1 前段與後段的修正）
function transistorsToChip(spec, en, kit) {
  const { L, t, para, breakAt, arrow } = tools(spec, en, kit);
  const D = (x, y, s) => shape(['#ffffff', INK_2], `M${x} ${y}h${s * 0.55}a${s / 2} ${s / 2} 0 0 1 0 ${s}h${-s * 0.55}Z`, s > 20 ? 1.6 : 1.2);
  const lead = d => line(d, INK_2, 1.5);
  // 每一格 92 × 62
  const art = [
    y => box('si', 16, y + 28, 92, 34) + shape('dopN', `M24 ${y + 28}h24v13h-24ZM76 ${y + 28}h24v13h-24Z`) + box('ox', 48, y + 24, 28, 4, 0, 0.9) + box('gate', 50, y + 6, 24, 18, 1),
    y => lead(`M18 ${y + 20}h18M18 ${y + 44}h18M88 ${y + 32}h18`) + D(36, y + 8, 48) + dot(['#ffffff', INK_2], 86.5, y + 32, 4, 1.6),
    y => line(`M36 ${y + 15}h14M66 ${y + 15}h14M36 ${y + 47}h14M66 ${y + 47}h14M43 ${y + 15}V${y + 47}M73 ${y + 15}V${y + 47}`, TEAL, 1.5) + [18, 49, 80].flatMap(x => [6, 38].map(d => D(x, y + d, 18))).join(''),
    y => [0, 1, 2, 3, 4, 5].map(k => line(`M${34 + k * 11.2} ${y - 2}v64`, SLATE, 2.4)).join('') + box('dark', 28, y + 3, 68, 54, 3) + box('die', 42, y + 11, 40, 38) + line(`M52 ${y + 11}v38M62 ${y + 11}v38M72 ${y + 11}v38M42 ${y + 20.5}h40M42 ${y + 30}h40M42 ${y + 39.5}h40`, TEAL, 0.8)
  ];
  const keys = ['tr', 'gate', 'circuit', 'chip'], cut = { fewTr: '一個', manyG: '運算', wire: '把它們' }, pitch = 106, y0 = 12;
  let svg = '';
  keys.forEach((k, i) => {
    const y = y0 + i * pitch;
    svg += art[i](y) + t(122, y + 38, L(k), 13, INK, 'start', 700);
    if (i < 3) {
      const n = ['fewTr', 'manyG', 'wire'][i], h = para(0, 0, L(n), 156, 11).height;
      svg += arrow(62, y + 70, 62, y + 98, TEAL, 2) + (en ? para(78, midY(y + 84, h, 11), L(n), 156, 11, INK_2, 'start').svg : breakAt(78, y + 81, L(n), cut[n], 156, 11, INK_2, 'start', 400).svg);
    }
  });
  const chipY = y0 + 3 * pitch;
  // 右欄：剖面。Y 是矽的表面，三顆電晶體；每一層的高度由下往上變厚
  const S0 = 282, S1 = 486, Y = 322, g = [320, 384, 448], cu = (y, h, segs) => segs.map(([a, b]) => box('cu', a, y, b - a, h, 0, 1)).join(''), via = (y, h, xs) => xs.map(x => box('cu', x - 3, y, 6, h, 0, 0.8)).join('');
  const titleP = para(S0, 26, L('twoStages'), 338, 12, INK, 'start', 800);
  svg += titleP.svg + box([LIGHT, LINE], S0, 44, S1 - S0, Y - 44, 0, 1) + box('si', S0, Y, S1 - S0, 58, 0, 1.4) + t(S0 + 10, Y + 46, L('si'), 11, INK, 'start', 700);
  svg += g.map(c => shape('dopN', `M${c - 27} ${Y}h17v14h-17ZM${c + 10} ${Y}h17v14h-17Z`) + box('ox', c - 9, Y - 3, 18, 3, 0, 0.8) + box('gate', c - 8, Y - 24, 16, 21, 1)
    + box('w', c - 21, Y - 58, 6, 58, 0, 0.9) + box('w', c - 3, Y - 58, 6, 34, 0, 0.9) + box('w', c + 15, Y - 58, 6, 58, 0, 0.9)).join('');
  // 第一層：九個端點各一段；第二層：把相鄰電晶體的源極、汲極接起來；第三、四層每一段只接一個節點，
  // 沒有往上接的端點是往紙面內外走線，剖面看不到
  svg += cu(Y - 72, 14, g.flatMap(c => [[c - 25, c - 11], [c - 7, c + 7], [c + 11, c + 25]]))
    + via(Y - 94, 22, [338, 366, 384, 430]) + cu(Y - 112, 18, [[328, 374], [378, 440]])
    + via(Y - 142, 30, [346, 420]) + cu(Y - 170, 28, [[296, 372], [388, 474]])
    + via(Y - 208, 38, [318, 452]) + cu(Y - 250, 42, [[292, 372], [390, 476]]);
  // 括號與說明同在右邊，手機上不會和剖面分開
  const bk = (a, b) => line(`M${S1 + 6} ${a}h7V${b}h-7`, TEAL, 1.6), tx = S1 + 20, tw = 624 - tx;
  const say = (mid, k, d, at) => { const p = breakAt(0, 0, L(d), at, tw, 11), y = midY(mid, p.height + 15, 12); return t(tx, y, L(k), 12.5, INK, 'start', 800) + breakAt(tx, y + 16, L(d), at, tw, 11, INK_2, 'start', 400).svg; };
  svg += bk(Y - 252, Y - 58) + say(Y - 155, 'beol', 'beolD', '蓋出') + bk(Y - 26, Y + 16) + say(Y - 4, 'feol', 'feolD', '做出');
  // 晶片到剖面的放大線：只在橫排有意義
  svg += `<g class="wide-only">${line(`M100 ${chipY + 11}H246L${S0 - 4} 48M100 ${chipY + 51}H${S0 - 4}`, '#94a3b8', 1.2, '4 4')}</g>`;
  return { svg, height: Math.max(chipY + 70, Y + 66) };
}

// ch02 微縮：越做越小。上排：同樣大小的兩格，右格的電晶體正好是左格的兩倍、每顆面積一半；
// 下排左：縮小到一定程度後，關閉的電晶體仍有電流從閘極下方漏過去，像關不緊的水龍頭；
// 下排右：同色的閘極，平面只從上方控制通道，立體結構從三面包住通道。取代原本的流程方框，四個步驟與三個註記都保留。
// 技術審查修正：漏電路徑在表面略下方穿過通道；源極、汲極不標；不寫章號
function shrinkWhy(spec, en, kit) {
  const { L, t, para, arrow } = tools(spec, en, kit);
  const y0 = 12, sq = 96;
  // 俯視的電晶體：主動區加一條直向的閘極
  const tr = (cx, cy, w, h) => `<rect x="${(cx - w / 2).toFixed(1)}" y="${(cy - h / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${TEAL_L}" stroke="${TEAL}" stroke-width=".8"/><rect x="${(cx - w * 0.09).toFixed(1)}" y="${(cy - h / 2 - h * 0.22).toFixed(1)}" width="${(w * 0.18).toFixed(1)}" height="${(h * 1.44).toFixed(1)}" fill="#94a3b8" stroke="#1e293b" stroke-width=".9"/>`;
  let svg = `<rect x="30" y="${y0 + 12}" width="${sq}" height="${sq}" fill="${LIGHT}" stroke="${INK_2}"/><rect x="170" y="${y0 + 12}" width="${sq}" height="${sq}" fill="${LIGHT}" stroke="${INK_2}"/>`;
  svg += [24, 72].flatMap(cy => [24, 72].map(cx => tr(30 + cx, y0 + 12 + cy, 28, 20))).join('');
  svg += [24, 72].flatMap(cy => [12, 36, 60, 84].map(cx => tr(170 + cx, y0 + 12 + cy, 28 / Math.SQRT2, 20 / Math.SQRT2))).join('');
  svg += arrow(132, y0 + 60, 164, y0 + 60);
  const db = para(290, y0 + 44, L('double'), 326, 10.5, INK_2, 'start', 600);
  svg += t(290, y0 + 24, L('moore'), 13, TEAL, 'start', 800) + db.svg;
  let y = y0 + 54 + db.height;
  for (const k of ['small', 'more', 'cost']) {
    const p = para(306, y, L(k), 310, 10.5, INK, 'start', 600);
    svg += `<circle cx="297" cy="${y - 4}" r="2.6" fill="${TEAL}"/>` + p.svg;
    y += p.height + 6;
  }
  const r2 = Math.max(y0 + 12 + sq, y) + 26;
  svg += arrow(156, r2 - 22, 156, r2 - 2);
  // 下排左：關不緊
  const cw = 280, xA = 16, xB = 344;
  const ct = para(0, 0, L('control'), cw - 24, 10.5), S = r2 + 64 + ct.height;
  // 兩張卡同高：剖面 S 是矽的表面，圖的底是 S + 44；下面是說明列
  const G = ['#94a3b8', '#1e293b'], under = S + 44 + 20, lk = para(xA + 12, under, L('leak'), 112, 11, RED, 'start', 600), fc = para(xA + 188, under, L('faucet'), 84, 11, INK_2, 'start');
  const h2 = under + Math.max(lk.height, fc.height, 44) + 4 - r2;
  svg += card(xA, r2, cw, h2, '#ffffff', LINE) + t(xA + 12, r2 + 20, L('past'), 12, RED, 'start', 800) + para(xA + 12, r2 + 38, L('control'), cw - 24, 10.5, INK_2, 'start').svg;
  // 關掉的電晶體縮小前後：閘極長時，電子停在源極邊；閘極短、源極與汲極靠得太近時，電子從閘極下方溜過去
  const sd = 34, off = (x, w, g, d) => box('si', x, S, w, 44, 0, 1.3) + [x + (w - g) / 2 - sd, x + (w + g) / 2].map(a => shape('dopN', `M${a} ${S}h${sd}v${d - 6}a6 6 0 0 1 -6 6h${12 - sd}a6 6 0 0 1 -6 -6Z`, 1.2)).join('')
    + box('ox', x + (w - g) / 2 - 2, S - 5, g + 4, 5, 0, 0.9) + box(G, x + (w - g) / 2, S - 27, g, 22, 1, 1.3);
  const x1 = xA + 10, w1 = 136, g1 = 56, e1 = x1 + (w1 - g1) / 2, w2 = 98, x2 = xA + cw - 10 - w2, g2 = 18, e2 = x2 + (w2 - g2) / 2;
  svg += off(x1, w1, g1, 20) + [[-26, 7], [-15, 14], [-6, 7]].map(([a, b]) => elecGlyph(e1 + a, S + b, 4)).join('') + arrow(x1 + w1 + 4, S + 22, x2 - 4, S + 22)
    + off(x2, w2, g2, 20) + [[-26, 7], [-15, 13]].map(([a, b]) => elecGlyph(e2 + a, S + b, 4)).join('') + line(`M${e2 - 8} ${S + 16}Q${e2 + g2 / 2} ${S + 42} ${e2 + g2 + 5} ${S + 23}`, RED, 2.2, '4 3') + go(e2 + g2 + 4, S + 25, e2 + g2 + 10, S + 14, RED, 2.2) + elecGlyph(e2 + g2 / 2, S + 32, 4);
  // 說明列：漏電的說明、關不緊的水龍頭與它的說明
  svg += lk.svg;
  const fx = xA + 152, fy = under - 2;
  svg += box(['#cbd5e1', INK_2], fx - 26, fy, 34, 11, 2, 1.2) + shape(['#cbd5e1', INK_2], `M${fx + 8} ${fy}h9a9 9 0 0 1 9 9v10h-11v-8h-7z`, 1.2) + line(`M${fx - 9} ${fy}v-8M${fx - 18} ${fy - 8}h18`, INK_2, 2.4)
    + [[fy + 30, 3], [fy + 43, 2.6]].map(([d, r]) => `<path d="M${fx + 20.5} ${d - r * 2.2}q${r} ${r * 1.6} 0 ${r * 2.8}q${-r} ${-r * 1.2} 0 ${-r * 2.8}" fill="${BLUE_L}" stroke="${BLUE}" stroke-width="1.1"/>`).join('') + fc.svg;
  svg += arrow(xA + cw + 4, r2 + h2 / 2, xB - 4, r2 + h2 / 2);
  // 下排右：平面與立體，同色閘極；藍色是閘極控制得到的通道：平面只有表面一層，立體從三面包住整片鰭
  svg += card(xB, r2, cw, h2, '#ffffff', LINE) + t(xB + 12, r2 + 18, L('solve'), 10.5, MUTED, 'start', 600) + t(xB + 12, r2 + 36, L('to3d'), 12, TEAL, 'start', 800);
  // F2 審查修正：兩種結構都畫閘極介電層；立體結構的閘極兩腳停在隔離氧化層上，不碰矽基板；通道改用藍色，與左格的源極、汲極區分
  const px = xB + 14, qx = xB + 150, pw = 116, CH = [BLUE_L, BLUE], pc = px + pw / 2, qc = qx + pw / 2, drop = (r2 + h2 - under - 14) / 2;
  svg += `<g transform="translate(0 ${drop.toFixed(1)})">` + box('si', px, S, pw, 44, 0, 1.3) + box(CH, pc - 37, S, 74, 6, 0, 1) + box('ox', pc - 37, S - 5, 74, 5, 0, 0.9) + box(G, pc - 37, S - 29, 74, 24, 1, 1.3)
    + [-22, 0, 22].map(d => go(pc + d, S - 24, pc + d, S + 1, INK, 1.8)).join('')
    + box('si', qx, S + 22, pw, 22, 0, 1.3) + box('ox', qx, S + 11, pw, 11, 0, 0.9) + box('ox', qc - 18, S - 21, 36, 32, 0, 0.9) + box(CH, qc - 14, S - 17, 28, 39, 0, 1.2)
    + shape(G, `M${qc - 38} ${S + 11}V${S - 37}H${qc + 38}V${S + 11}H${qc + 18}V${S - 21}H${qc - 18}V${S + 11}Z`, 1.3)
    + go(qc - 34, S - 3, qc - 12, S - 3, INK, 1.8) + go(qc + 34, S - 3, qc + 12, S - 3, INK, 1.8) + go(qc, S - 35, qc, S - 14, INK, 1.8)
    + t(pc, under, L('planar'), 12, INK, 'middle', 700) + t(qc, under, L('threeD'), 12, TEAL, 'middle', 700) + '</g>';
  return { svg, height: r2 + h2 + 8 };
}

// ch02 能隙、Multi-Vt 與功耗（4.7.0 重排）：左上是五條能隙長條，右上與下排三張卡各畫出機制，每塊都在 344 寬以內，手機直排。
// 能帶圖的兩個能隙與長條同樣從 0 eV 按比例；四種 Vt 的對數電流曲線斜率相同，Vt 越低、閘極沒加電壓時漏得越多，名稱寫在各自曲線的起點；
// 反相器裡標出三條電流路徑，條列前的線樣就是圖例
function bandgapBars(spec, en, kit) {
  const { L, t, para } = tools(spec, en, kit);
  const x0 = 70, k = 64, by = i => 48 + i * 36;
  const bars = [['ge', 'v066', 0.66], ['si', 'v112', 1.12], ['gaas', 'v142', 1.42], ['sic', 'v326', 3.26], ['gan', 'v34', 3.4]];
  let svg = t(16, 26, L('eg'), 13, INK, 'start', 800) + t(16 + textW(L('eg'), 13) + 10, 26, L('rt'), 11, INK_2, 'start', 600);
  bars.forEach(([n, v, eg], i) => {
    const y = by(i), w = eg * k, c = eg > 3 ? [AMBER_L, AMBER] : n === 'si' ? [TEAL_L, TEAL] : [BLUE_L, BLUE];
    svg += t(x0 - 8, y + 15, L(n), 11, INK, 'end', 700) + `<rect x="${x0}" y="${y}" width="${w}" height="22" fill="${c[0]}" stroke="${c[1]}"/>` + t(x0 + w + 6, y + 15, `${L(v)} ${L('ev')}`, 11, INK_2, 'start', 600);
  });
  const pw = para(x0, by(4) + 40, L('power'), 270, 11, AMBER, 'start', 700), axisB = by(4) + 26;
  svg += line(`M${x0} 42V${axisB}`, INK_2, 1.3) + t(x0 + 1.12 * k + 60, by(1) + 15, L('siUse'), 11, TEAL, 'start', 700) + pw.svg;
  // 三張卡：標題、機制圖、原本的重點；bul 是每一條前面的記號（預設圓點）
  const lineKey = (c, w, dash) => (x, y) => line(`M${x - 5} ${y}h13`, c, w, dash);
  const body = (x, y, w, keys, bul = {}) => {
    let yy = y, out = '';
    for (const key of keys) {
      const note = key.endsWith('n'), p = para(x + 18, yy, L(key), w - 38, 11, note ? INK_2 : INK, 'start', note ? 400 : 600);
      out += (note ? '' : bul[key] ? bul[key](x + 3, yy - 4) : `<circle cx="${x + 5}" cy="${yy - 4}" r="2.6" fill="${INK_2}"/>`) + p.svg;
      yy += p.height + (note ? 5 : 3);
    }
    return { svg: out, bottom: yy };
  };
  const head = (x, y, w, key) => para(x + 12, y + 20, L(key), w - 24, 12, INK, 'start', 800);
  // 右上：能帶與遷移率
  const ax = 372, aw = 252, ah = head(ax, 6, aw, 'c1'), vb = 6 + ah.height + 113, s = 24;
  // 能帶：下方是填滿的價帶、上方是導帶；電子得到能量才跳得上去，能隙越大要跳得越高
  const band = (bx, eg, n) => box(['#bae6fd', BLUE], bx, vb - eg * s - 16, 92, 16) + box('si', bx, vb, 92, 16) + [12, 34, 80].map(d => elecGlyph(bx + d, vb + 8, 4)).join('') + dot(['#ffffff', RED], bx + 57, vb + 8, 4, 1.4)
    + go(bx + 57, vb + 2, bx + 57, vb - eg * s - 1, VIOLET, 2.4) + elecGlyph(bx + 57, vb - eg * s - 8, 4) + t(bx + 46, vb + 31, L(n), 11, INK, 'middle', 700);
  const a1 = body(ax + 8, vb + 52, aw, ['c1a']);
  // 遷移率：同一段晶格裡，載子跑得快或慢；兩條重點各放在自己的圖旁邊
  const a2 = body(ax + 8, a1.bottom, aw, ['c1b']), m0 = a2.bottom + 2, atoms = r => Array.from({ length: 10 }, (_, i) => dot('si', ax + 40 + i * 21, m0 + r, 3.2, 0.9)).join('');
  const aEnd = m0 + 44;
  const chartEnd = by(4) + 40 + pw.height;
  const row1 = Math.max(aEnd, chartEnd);
  svg += card(ax, 6, aw, row1 - 6, '#ffffff', LINE) + ah.svg + band(ax + 20, 1.12, 'si') + band(ax + 140, 3.26, 'sic') + a1.svg + a2.svg + [0, 16, 32].map(atoms).join('')
    + elecGlyph(ax + 22, m0 + 8, 4.6) + go(ax + 29, m0 + 8, ax + 232, m0 + 8, TEAL, 2.6) + elecGlyph(ax + 22, m0 + 24, 4.6) + go(ax + 29, m0 + 24, ax + 104, m0 + 24, MUTED, 2.6);
  // 下排左：四種 Vt
  const top = row1 + 14, cw = 298, bx = 16, cx = 326, bh = head(bx, top, cw, 'c2'), hh = Math.max(bh.height, head(cx, top, cw, 'c3').height), Y = top + hh + 20, dh = 156;
  const px = bx + 74, pw2 = 204, ph = 116, py = Y + 6, w0 = 0.05, y = (vt, v) => 0.86 + 0.16 * Math.max(0, v - vt) - 1.62 * w0 * Math.log(1 + Math.exp((vt - v) / w0));
  // 名稱取自第一條重點（ULVT、LVT、SVT、HVT），依 Vt 由低到高
  const names = L('c2a').match(/[A-Z]*VT/g), vts = [[0.18, WARM], [0.29, '#b45309'], [0.4, BLUE], [0.51, TEAL]], at = vt => py + ph - ph * y(vt, 0);
  // 四條曲線在各自的 Vt 達到同一個電流（圓點），往下對到橫軸的刻度；箭頭是降低 Vt 的方向，和左邊漏電上升的箭頭同色
  const vx = vt => px + vt * pw2, vy = py + ph - ph * y(0.4, 0.4), foot = py + ph;
  const c2 = vts.map(([vt]) => line(`M${vx(vt)} ${vy}V${foot}`, '#cbd5e1', 1.2)).join('') + axes(px, py, pw2, ph) + vts.map(([vt, c]) => line(`M${vx(vt)} ${foot}v7`, c, 2.6)).join('')
    + go(vx(0.51), foot + 14, vx(0.18) - 2, foot + 14, WARM, 2) + t(vx(0.51) + 8, foot + 18, L('c2c').match(/Vt/)[0], 11, INK, 'start', 700) + vts.map(([vt, c]) => plot(px, py, pw2, ph, v => y(vt, v), c, 2.6)).join('') + vts.map(([vt, c]) => dot([c, c], vx(vt), vy, 2.8, 0)).join('') + vts.map(([vt, c], i) => dot(['#ffffff', c], px, at(vt), 4, 2.2) + t(px - 10, at(vt) + 4, names[i], 11, c, 'end', 700)).join('')
    + go(bx + 20, at(0.51) + 4, bx + 20, at(0.18) - 4, WARM, 2.4) + dot(['#ffffff', WARM], bx + 20, Y + dh + 2, 4, 2.2) + t(bx + 32, Y + dh + 6, L('ioff'), 11, WARM, 'start', 600);
  // 下排右：反相器，上面 PMOS、下面 NMOS 接在電源與接地之間，輸出推動負載電容
  const c = cx + 118, a = Y, b = Y + 136;
  const fet = (yy, m) => box(m, c - 32, yy, 64, 30, 2) + box('ox', c - 38, yy, 6, 30, 0, 0.8) + box('gate', c - 47, yy, 9, 30, 1);
  const c3 = line(`M${cx + 34} ${a}H${cx + 268}M${cx + 34} ${b}H${cx + 268}`, SLATE, 3.4) + line(`M${c} ${a}V${b}`, '#94a3b8', 1.6) + fet(Y + 20, 'dopP') + fet(Y + 88, 'dopN') + line(`M${c - 47} ${Y + 35}H${cx + 44}V${Y + 103}H${c - 47}M${cx + 44} ${Y + 69}H${cx + 22}`, SLATE, 2)
    + line(`M${c} ${Y + 69}H${cx + 228}V${Y + 92}M${cx + 228} ${Y + 104}V${b}`, '#94a3b8', 1.6) + line(`M${cx + 206} ${Y + 93}h44M${cx + 206} ${Y + 103}h44`, SLATE, 3.4)
    + line(`M${c - 16} ${a + 3}V${b - 12}`, '#b45309', 2.6) + go(c - 16, b - 16, c - 16, b - 3, '#b45309', 2.6) + line(`M${c + 2} ${a + 3}V${Y + 63}H${cx + 217}V${Y + 78}`, BLUE, 3.8) + go(cx + 217, Y + 74, cx + 217, Y + 90, BLUE, 3.8) + line(`M${c + 18} ${Y + 78}V${b - 12}`, RED, 2.6, '1 5') + go(c + 18, b - 12, c + 18, b - 3, RED, 2);
  const b2 = body(bx + 8, Y + dh + 27, cw, ['c2a', 'c2b', 'c2c', 'c2d']), b3 = body(cx + 8, Y + dh + 12, cw, ['c3a', 'c3an', 'c3b', 'c3c', 'c3cn', 'c3d'], { c3a: lineKey(BLUE, 3.4), c3b: lineKey('#b45309', 2.4), c3c: lineKey(RED, 2.2, '1 4') });
  const end = Math.max(b2.bottom, b3.bottom);
  svg += card(bx, top, cw, end - top, '#ffffff', LINE) + card(cx, top, cw, end - top, '#ffffff', LINE) + bh.svg + head(cx, top, cw, 'c3').svg + c2 + c3 + b2.svg + b3.svg;
  return { svg, height: end + 8 };
}

// ch02 定量物理定律（4.7.0 重排）：左欄上下兩張卡是熱激發與量子穿隧，右欄是次臨界擺幅，曲線與刻度尺放在同一張卡；每張卡各畫一條定律與它推動的改變，
// 都在 344 寬以內，手機依序直排。擺幅曲線是對數電流：每條的斜率依正文的擺幅值畫，底下的刻度尺用同一組顏色，
// 從 55 到 125 mV/dec 線性排列但不印刻度，只標正文給的數值（技術審查修正：FinFET 只有約略值，畫成一點）；標字上下錯開，不擠在左端
function swingScale(spec, en, kit) {
  const { L, t, para, arrow } = tools(spec, en, kit);
  const LX = 16, LW = 252, RX = 282, RW = 342, y1 = 40, k = 1;
  let svg = t(16, 26, L('root'), 13.5, TEAL, 'start', 800);
  // 電子的波：振幅由 amp 決定
  const ripple = (from, to, mid, amp) => line(Array.from({ length: 121 }, (_, i) => { const u = from + ((to - from) * i) / 120; return `${i ? 'L' : 'M'}${u.toFixed(1)} ${(mid - amp(u) * Math.sin((u - from) * 0.5)).toFixed(1)}`; }).join(''), VIOLET, 2.2);
  // 溫度升高，跳過能隙的電子變多，留下的電洞也一樣多
  const band = (bx, hot) => box(hot ? ['#fed7aa', WARM] : ['#bae6fd', BLUE], bx, 0, 76, 24) + box('si', bx, 72, 76, 24) + (hot ? [[12, 6], [30, 16], [48, 6], [65, 17]] : [[38, 12]]).map(([dx, dy]) => elecGlyph(bx + dx, dy, 4) + dot(['#ffffff', RED], bx + dx, 84 + (dy > 10 ? 5 : -5), 4, 1.4)).join('')
    + (hot ? [12, 48] : [38]).map(dx => go(bx + dx, 68, bx + dx, 28, hot ? WARM : BLUE, 2.2)).join('');
  const art = {
    b1: band(4, false) + band(114, true) + go(86, 48, 108, 48, WARM, 2.2) + heat(134, 118, 36, 18),
    // 電子是波：氧化層太薄，波還沒衰減完就穿過去
    b3: box('gate', 7, 0, 82, 100) + box('ox', 89, 0, 16, 100) + box('si', 105, 0, 82, 100) + ripple(11, 176, 44, u => (u < 89 ? 17 : u < 105 ? 17 * Math.exp(-(u - 89) / 14) : 5.4)) + go(174, 44, 186, 44, VIOLET, 2) + elecGlyph(28, 80, 5) + elecGlyph(52, 80, 5) + elecGlyph(158, 80, 5) + go(61, 80, 148, 80, RED, 2.2),
    // 堆疊的晶粒底下是基板、頂上是散熱片，熱往上帶走
    l1: box('board', 30, 60, 134, 8, 1) + [0, 1, 2, 3].map(i => box(['#fed7aa', WARM], 50, 51 - i * 9, 94, 8, 1)).join('') + box('al', 42, 15, 110, 8) + Array.from({ length: 11 }, (_, i) => box('al', 43 + i * 10.4, 1, 4, 14, 0, 0.8)).join('') + [72, 97, 122].map(x => go(x, 57, x, 17, WARM, 2.4)).join(''),
    l3: box('gate', 27, 0, 56, 70) + box('hk', 83, 0, 46, 70) + box('si', 129, 0, 56, 70) + ripple(31, 127, 35, u => (u < 83 ? 16 : 16 * Math.exp(-(u - 83) / 12)))
  };
  const small = (top, b, l) => {
    const h = para(LX + LW / 2, top + 20, L(b), LW - 16, 12, INK, 'middle', 700), a = top + 22 + h.height, r = a + 102 * k + 26, g = (y, s) => `<g transform="translate(${(LX + LW / 2 - 97 * k).toFixed(1)} ${y.toFixed(1)}) scale(${k})">${s}</g>`, leaf = para(LX + LW / 2, r + 70 * k + 18, L(l), LW - 16, 11.5, TEAL, 'middle', 700), end = r + 70 * k + 14 + leaf.height;
    return { end, svg: card(LX, top, LW, end - top, '#ffffff', LINE) + h.svg + g(a, art[b]) + arrow(LX + LW / 2, r - 18, LX + LW / 2, r - 4, TEAL, 2) + g(r, art[l]) + leaf.svg };
  };
  const one = small(y1, 'b1', 'l1'), two = small(one.end + 12, 'b3', 'l3'), bottom = two.end;
  // 右欄：橫軸是閘極電壓：四條在導通處會合，往左每降一個數量級需要的電壓不同；擺幅越小，關得越乾淨
  const mid = RX + RW / 2, px = RX + 78, py = y1 + 40, w = 236, h = bottom - 320 - y1 - 24, vt = 420, span = 520, dec = 7.7;
  const curve = (ss, c, sw, dash) => plot(px, py, w, h, u => { const d = (vt - u * span) / 20; return 0.93 + 0.05 * Math.min(1, Math.max(0, -d / 5)) - (20 * Math.log(1 + Math.exp(d))) / ss / dec; }, c, sw, dash);
  const leak = ss => py + h - h * (0.93 - vt / ss / dec), set = [[107.5, '#b45309'], [70, BLUE], [63.5, TEAL]];
  const gy = py + h + 24, ay = bottom - 50;
  // 軸名用本段公式的符號，下標用 tspan
  const sym = (x, y, pre, main, sub, anchor) => `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${INK_2}" font-size="12" font-weight="700">${pre}<tspan font-style="italic">${main}</tspan><tspan dy="3" font-size="11">${sub}</tspan></text>`;
  svg += one.svg + two.svg + card(RX, y1, RW, bottom - y1, '#ffffff', LINE) + t(mid, y1 + 20, L('b2'), 12, INK, 'middle', 700) + axes(px, py, w, h) + sym(px - 9, py + 8, `${L('axLog')} `, L('axI'), L('axD'), 'end') + sym(px + w + 4, py + h + 18, '', L('axV'), L('axGs'), 'end') + curve(59.6, RED, 2.2, '4 3') + set.map(([s, c]) => curve(s, c, 2.8)).join('') + set.map(([s, c]) => dot(['#ffffff', c], px, leak(s), 4, 2.2)).join('')
    + go(px - 14, leak(63.5), px - 14, leak(107.5) - 3, WARM, 2.4) + t(px - 23, (leak(63.5) + leak(107.5)) / 2 + 4, L('leak'), 11, WARM, 'end', 700)
    + arrow(mid, gy - 17, mid, gy - 4, TEAL, 2) + box('gate', mid - 75, gy, 150, 84, 3) + [0, 1, 2].map(i => box('hk', mid - 59, gy + 7 + i * 25, 118, 20, 7, 1.4) + box('si', mid - 54, gy + 12 + i * 25, 108, 10, 3)).join('') + t(mid, gy + 102, L('l2'), 11.5, TEAL, 'middle', 700);
  // 刻度尺：同一組顏色
  const x0 = RX + 16, x1 = RX + 284, u = (x1 - x0) / 70, X = v => x0 + (v - 55) * u, xl = X(59.6);
  svg += line(`M${RX + 12} ${ay - 94}H${RX + RW - 12}`, LINE, 1) + t(RX + 16, ay - 74, L('b2'), 12, INK, 'start', 800) // 刻度尺的標題，和這張卡同名
    + line(`M${x0} ${ay}H${x1}`, INK_2, 1.5) + arrow(x1 - 4, ay, x1 + 6, ay, INK_2, 1.5) + t(x1 + 10, ay + 4, L('unit'), 11, INK_2, 'start', 600)
    + line(`M${xl} ${ay - 48}V${ay + 11}`, RED, 2.4, '4 3') + t(xl - 6, ay - 54, `≈ ${L('v596')}`, 11, RED, 'start', 800) + t(xl + 44, ay - 54, en ? `${L('limit')} ${L('k300')}` : `${L('limit')}（${L('k300')}）`, 11, RED, 'start', 600);
  const g0 = X(62), g1 = X(65), p0 = X(95), p1 = X(120), fx = X(70);
  svg += box([TEAL_L, TEAL], g0, ay - 7, g1 - g0, 14, 0, 1) + t((g0 + g1) / 2, ay + 23, L('gaa'), 11, TEAL, 'middle', 700) + t((g0 + g1) / 2, ay + 37, L('vGaa'), 11, TEAL, 'middle', 600)
    + dot([BLUE, ''], fx, ay, 5) + t(fx + 4, ay - 26, L('fin'), 11, BLUE, 'middle', 700) + t(fx + 4, ay - 12, L('vFin'), 11, BLUE, 'middle', 600)
    + box([AMBER_L, '#b45309'], p0, ay - 7, p1 - p0, 14, 0, 1) + t((p0 + p1) / 2, ay + 23, L('planar'), 11, AMBER, 'middle', 700) + t((p0 + p1) / 2, ay + 37, L('vPlanar'), 11, AMBER, 'middle', 600)
    + arrow(X(80), ay - 18, X(118), ay - 18, RED, 1.8) + t((X(80) + X(118)) / 2, ay - 25, L('worse'), 11, RED, 'middle', 700);
  return { svg, height: bottom + 8 };
}

// ── 小場景（4.5.0）：三類元件物理失效，左邊是失效的剖面，右邊是同一個位置的對策 ──
const SD = 'dopN';
// 汲極引致能障降低：通道太短，汲極的電場（橘色）一路伸到源極，閘極管不到的深處漏電
const diblLeak = () => box('si', 8, 40, 134, 42) + shape(SD, 'M14 40H58V54Q58 62 48 62H14Z') + shape(SD, 'M92 40H136V62H102Q92 62 92 54Z') + box('ox', 56, 36, 38, 4) + box('gate', 58, 12, 34, 24, 1)
  + [[44, 0], [49, 5], [54, 10]].map(([y, k]) => go(94, y, 61 - k * 0.4, y, WARM, 1.5)).join('') + line('M50 66C62 78 88 78 100 66', RED, 2.6, '1 4.5') + go(60, 73.5, 48, 63.5, RED, 1.6) + bad(130, 16, 8);
// 轉成立體：FinFET 三面、GAA 四面包住通道（沿電流方向看過去的橫切面）
const wrapGate = () => box('si', 6, 70, 138, 12) + box('ox', 6, 60, 60, 10) + box('ox', 82, 60, 62, 10) + box('gate', 10, 14, 52, 46, 2) + box('hk', 27, 20, 18, 40, 3) + box('si', 31, 24, 10, 46, 1)
  + box('gate', 86, 8, 54, 52, 2) + [13, 28, 43].map(y => box('hk', 94, y, 38, 12, 5) + box('si', 97.5, y + 3.5, 31, 5, 2)).join('');
// 一對本來要一樣的電晶體：通道裡的雜質顆數與金屬閘晶粒都是隨機的，Vt 就對不上
const pairFet = (x, dots, grains) => box('si', x, 46, 62, 36) + shape(SD, `M${x + 3} 46h16v14h-16Z`) + shape(SD, `M${x + 43} 46h16v14h-16Z`) + box('hk', x + 17, 42, 28, 4) + grains(x + 17) + dots.map(([dx, dy]) => dot([VIOLET, VIOLET], x + dx, dy, 1.9, 0)).join('');
const coarse = cuts => x => cuts.map(([a, b, c, d, f]) => shape([f, '#1e293b'], `M${x + a} 22H${x + b}L${x + d} 42H${x + c}Z`, 1)).join('');
const rdfMismatch = () => pairFet(8, [[23, 50], [28, 54], [33, 50], [38, 53], [25, 58], [35, 58], [30, 62], [40, 60]], coarse([[0, 9, 0, 13, '#64748b'], [9, 28, 13, 28, '#cbd5e1']])) + pairFet(80, [[26, 52], [37, 57], [30, 62]], coarse([[0, 17, 0, 12, '#cbd5e1'], [17, 24, 12, 22, '#64748b'], [24, 28, 22, 28, '#94a3b8']]))
  + line('M39 8V16M111 8V16', SLATE, 1.6) + line('M39 8H66M84 8H111', SLATE, 1.6) + line('M69 5h12M69 11h12M71 14L79 2', WARM, 2);
const fineGrain = x => box('gate', x, 22, 28, 20, 0) + Array.from({ length: 24 }, (_, i) => box([['#94a3b8', '#b6c2d1', '#8595aa'][(i * 5 + (i >> 3)) % 3], '#475569'], x + (i % 8) * 3.5, 22 + Math.floor(i / 8) * 6.67, 3.5, 6.67, 0, 0.5)).join('');
const undopedPair = () => pairFet(8, [], fineGrain) + pairFet(80, [], fineGrain) + line('M39 8V16M111 8V16', SLATE, 1.6) + line('M39 8H66M84 8H111', SLATE, 1.6) + line('M69 6h12M69 11h12', GREEN_S, 2.2);
// 左：閘極壓在汲極上，邊緣電場太強，電子直接穿隧；右：N 井與 P 井相鄰，寄生的 PNPN 一路導通發熱，電流由 N 井裡的 p+ 流到 P 井裡的 n+
const wells = (x, gap) => box(['#e7e0da', '#57534e'], x, 40, 36 - gap, 42) + box(['#cdd6df', '#334155'], x + 36 + gap, 40, 36 - gap, 42) + box(SD, x + 8 - gap, 40, 16, 9) + box('dopP', x + 48 + gap, 40, 16, 9);
const gidlLatch = () => box('si', 6, 40, 60, 42) + shape(SD, 'M30 40H66V62H42Q30 62 30 52Z') + box('ox', 6, 35, 40, 5) + box('gate', 6, 10, 40, 25, 1) + [32, 37, 42].map((x, i) => go(x, 56 - i * 2, x, 40, WARM, 1.5)).join('') + line('M52 26l-5 6h5l-4 7', WARM, 2.2)
  + wells(74, 0) + line('M130 30V44C130 70 90 70 90 44V38', RED, 3) + go(90, 40, 90, 27, RED, 3) + heat(100, 34, 22, 20);
// 側壁間隔層把閘極和重摻雜汲極拉開；兩個井之間加淺溝槽，溝槽兩側是保護環：和所在的井同型的重摻雜區，上面接鎢接觸，把流散的電流先收走
const guardRing = () => box('si', 6, 40, 60, 42) + shape('low', 'M36 40H56V48H36Z') + shape(SD, 'M52 40H66V62H58Q52 62 52 54Z') + box('ox', 6, 35, 32, 5) + box('gate', 6, 10, 32, 25, 1) + shape('nit', 'M38 10Q51 18 51 40H38Z') + go(45, 60, 45, 50, '#94a3b8', 1.4)
  + wells(74, 6) + box('si', 104, 40, 12, 42) + box('ox', 105, 40, 10, 26) + box('dopP', 95, 40, 9, 9) + box(SD, 116, 40, 9, 9) + [97.5, 118.5].map(x => box('w', x, 30, 4, 10)).join('')
  + line('M84 52C84 68 99.5 70 99.5 57M136 52C136 68 120.5 70 120.5 57', SLATE, 1.8, '2 3') + go(99.5, 58, 99.5, 50, SLATE, 1.6) + go(120.5, 58, 120.5, 50, SLATE, 1.6) + good(110, 18, 8);

export const PICTORIALS = { diblLeak, wrapGate, rdfMismatch, undopedPair, gidlLatch, guardRing, dopingLattice, cmosWells, semiControl, transistorsToChip, shrinkWhy, bandgapBars, swingScale };
export { dopingLattice, cmosWells, semiControl, transistorsToChip, shrinkWhy, bandgapBars, swingScale };
