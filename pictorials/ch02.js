// ch02 的段落實物示意圖繪製函式（自 pictorials.js 依章拆出，函式內容未改）；共用配色與工具在 pictorials/shared.js。
// 章節頁經 section-diagrams.js 的 loadSectionDiagrams 只載入本章這一檔。
import { box, shape, dot, line, go, bad, good, axes, plot, heat, WARM, SLATE, VIOLET, GREEN as GREEN_S } from './scenes.js';
import { INK, INK_2, MUTED, LINE, TEAL, TEAL_L, TEAL_XL, BLUE, BLUE_L, BLUE_XL, AMBER, AMBER_L, PINK, PINK_L, RED, SI, LIGHT, RESIST, OXIDE, OXIDE_LINE, tools, COPPER, METAL_GATE, W_PLUG, DOPED_N, DOPED_N_LINE, DIE_C, card, textW, midY, elecGlyph } from './shared.js';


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

// ch02 CMOS：上圖是同一片晶圓上的 P 井（NMOS）與 N 井（PMOS）；下圖兩步：離子掃過整片，光阻擋住的一側箭頭停在光阻內（技術審查修正）
// 左右配置：NMOS／P 井在左、PMOS／N 井在右，第 11 章 FEOL 改畫時沿用
function cmosWells(spec, en, kit) {
  const { L, t, para, arrow, mark } = tools(spec, en, kit);
  const N_FILL = BLUE_L, N_LINE = BLUE, P_FILL = PINK_L, P_LINE = PINK;
  let svg = t(320, 16, L('sameWafer'), 12, INK, 'middle', 700);
  svg += `<rect x="40" y="62" width="560" height="84" fill="#e2e8f0" stroke="${INK_2}"/>`;
  const well = (x, fill, stroke) => `<path d="M${x} 62 V118 a18 18 0 0 0 18 18 H${x + 212} a18 18 0 0 0 18 -18 V62" fill="${fill}" stroke="${stroke}" stroke-width="1.3"/>`;
  svg += well(64, P_FILL, P_LINE) + well(346, N_FILL, N_LINE);
  // 電晶體：源汲極顏色與 N／P 圖例一致（P 井內是 N 型、N 井內是 P 型）
  const device = (cx, sdFill, sdLine) => `<rect x="${cx - 70}" y="62" width="44" height="18" rx="3" fill="${sdFill}" stroke="${sdLine}"/><rect x="${cx + 26}" y="62" width="44" height="18" rx="3" fill="${sdFill}" stroke="${sdLine}"/>`
    + `<rect x="${cx - 26}" y="57" width="52" height="5" fill="${OXIDE}" stroke="${OXIDE_LINE}" stroke-width=".8"/><rect x="${cx - 26}" y="36" width="52" height="21" rx="2" fill="#cbd5e1" stroke="${INK_2}"/>`;
  svg += device(184, N_FILL, N_LINE) + device(466, P_FILL, P_LINE);
  // 元件名稱放在閘極上方，不寫在閘極方塊裡（審查意見：像在說閘極就是 NMOS）
  svg += t(184, 31, L('nmos'), 12, INK, 'middle', 700) + t(466, 31, L('pmos'), 12, INK, 'middle', 700);
  svg += t(184, 128, L('pWell'), 11, P_LINE, 'middle', 600) + t(466, 128, L('nWell'), 11, N_LINE, 'middle', 600);
  // 圖例
  svg += `<rect x="520" y="10" width="12" height="12" fill="${N_FILL}" stroke="${N_LINE}"/>` + t(536, 20, L('nType'), 10.5, INK_2, 'start')
    + `<rect x="574" y="10" width="12" height="12" fill="${P_FILL}" stroke="${P_LINE}"/>` + t(590, 20, L('pType'), 10.5, INK_2, 'start');
  let y = 166;
  const nDesc = [para(184, y, L('nmosCarrier'), 250, 11, INK_2), null];
  nDesc[1] = para(184, y + nDesc[0].height, L('nmosOn'), 250, 11, INK_2);
  const pDesc = [para(466, y, L('pmosCarrier'), 250, 11, INK_2), null];
  pDesc[1] = para(466, y + pDesc[0].height, L('pmosOn'), 250, 11, INK_2);
  svg += nDesc.map(d => d.svg).join('') + pDesc.map(d => d.svg).join('');
  y += Math.max(nDesc[0].height + nDesc[1].height, pDesc[0].height + pDesc[1].height) + 22;
  // 下圖：兩次微影與佈植，各遮住一半
  const step = (x, letter, coverRight) => {
    const top = y, sil = top + 58;
    let out = mark(x + 4, top + 4, letter);
    out += `<rect x="${x}" y="${sil}" width="250" height="34" fill="#e2e8f0" stroke="${INK_2}"/>`;
    const openX = coverRight ? x : x + 125;
    const coverX = coverRight ? x + 125 : x;
    // 井涵蓋整個沒被光阻擋住的一側：打進矽的離子都落在井裡（審查意見：原本有一支落在井外）
    out += `<path d="M${openX + 2} ${sil} V${sil + 18} a8 8 0 0 0 8 8 H${openX + 115} a8 8 0 0 0 8 -8 V${sil}" fill="${coverRight ? P_FILL : N_FILL}" stroke="${coverRight ? P_LINE : N_LINE}"/>`;
    out += `<rect x="${coverX}" y="${sil - 18}" width="125" height="18" fill="${RESIST}" stroke="${AMBER}"/>`;
    // 箭頭離光阻邊緣至少 6px，不貼著邊緣
    for (let i = 0; i < 9; i++) {
      const ax = x + 20 + i * 28;
      const covered = coverRight ? ax > x + 125 : ax < x + 125;
      out += arrow(ax, top + 14, ax, covered ? sil - 19 : sil + 12, RED, 1.2); // 被光阻擋住的離子停在光阻頂面，不穿過「光阻」標字
    }
    return out;
  };
  svg += step(40, 'A', true) + step(350, 'B', false);
  svg += t(227, y + 58 - 5, L('resist'), 10.5, INK, 'middle', 600);
  const note = para(320, y + 58 + 34 + 26, `${L('repeat')}${en ? ' ' : '，'}${L('separately')}`, 520, 11.5, INK, 'middle', 600);
  svg += note.svg;
  return { svg, height: Math.ceil(y + 58 + 34 + 26 + note.height + 2) };
}

// ch02 半導體：可以控制的導體。上排是由玻璃到金屬的定性漸層，半導體在中段，下面的滑桿與兩個旋鈕表示導電能力可以被控制；
// 下排兩張卡說明矽為什麼是最主要的半導體材料。技術審查修正：不寫銅、不寫數值，滑桿不超出半導體那一段
function semiControl(spec, en, kit) {
  const { L, t, para } = tools(spec, en, kit);
  const by = 42, bh = 22, s0 = 236, s1 = 404, mid = (s0 + s1) / 2, id = `semi-band-${en ? 'en' : 'zh'}`;
  let svg = `<defs><linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="#f8fafc"/><stop offset="1" stop-color="#475569"/></linearGradient></defs>`
    + `<rect x="30" y="${by}" width="580" height="${bh}" rx="4" fill="url(#${id})" stroke="${INK_2}"/>`
    + `<rect x="${s0}" y="${by - 4}" width="${s1 - s0}" height="${bh + 8}" rx="5" fill="none" stroke="${TEAL}" stroke-width="2"/>`
    + t(100, by - 10, L('glass'), 12.5, INK, 'middle', 800) + t(mid, by - 10, L('semi'), 12.5, TEAL, 'middle', 800) + t(530, by - 10, L('metal'), 12.5, INK, 'middle', 800)
    + para(100, by + bh + 18, L('glassNote'), 170, 10.5, INK_2).svg + para(mid, by + bh + 18, L('between'), 160, 10.5, TEAL, 'middle', 600).svg + para(530, by + bh + 18, L('metalNote'), 170, 10.5, INK_2).svg;
  // 滑桿：只在半導體那一段內左右移動；兩個旋鈕都接到中間的圓鈕，表示兩種方法都能往兩個方向調整
  // （F2 審查修正：原本接到滑桿兩端，會被讀成一個讓導電變差、一個讓導電變好）
  const cy = 104, sy = 118, dy = 152, d0 = mid - 52, d1 = mid + 52;
  svg += t(mid, cy, L('control'), 11.5, TEAL, 'middle', 800)
    + `<path d="M${s0 + 12} ${sy} H${s1 - 12}" stroke="${TEAL}" stroke-width="2"/><path d="M${s0 + 12} ${sy} l7 -4 v8 z M${s1 - 12} ${sy} l-7 -4 v8 z" fill="${TEAL}"/><circle cx="${mid}" cy="${sy}" r="7" fill="#ffffff" stroke="${TEAL}" stroke-width="2"/>`;
  const dial = cx => `<path d="M${cx} ${dy - 12} L${mid + (cx < mid ? -5 : 5)} ${sy + 6}" stroke="${TEAL}" stroke-dasharray="3 2"/><circle cx="${cx}" cy="${dy}" r="11" fill="#ffffff" stroke="${TEAL}" stroke-width="1.6"/>`
    + `<path d="M${cx} ${dy} L${cx + 6} ${dy - 6}" stroke="${TEAL}" stroke-width="2" stroke-linecap="round"/>` + [-60, 0, 60].map(a => { const r = (a - 90) * Math.PI / 180; return `<path d="M${(cx + 13 * Math.cos(r)).toFixed(1)} ${(dy + 13 * Math.sin(r)).toFixed(1)} L${(cx + 16 * Math.cos(r)).toFixed(1)} ${(dy + 16 * Math.sin(r)).toFixed(1)}" stroke="${TEAL}"/>`; }).join('');
  const dl = para(d0 - 18, dy + 4, L('dope'), 190, 10.5, INK, 'end', 600), dr = para(d1 + 18, dy + 4, L('volt'), 190, 10.5, INK, 'start', 600);
  svg += dial(d0) + dial(d1) + dl.svg + dr.svg;
  // 下排：矽是最主要的半導體材料，兩個原因各一張卡
  const ty = Math.max(dy + 18, dy + 4 + Math.max(dl.height, dr.height)) + 26, cy2 = ty + 10;
  svg += t(16, ty, L('siMain'), 12.5, INK, 'start', 800);
  const ab = para(0, 0, L('abundant'), 196, 11, INK, 'start', 700), sd = para(0, 0, L('sand'), 196, 10.5);
  const ins = para(0, 0, L('insulator'), 180, 11, INK, 'start', 700), us = para(0, 0, L('useful'), 180, 10.5);
  const ch = Math.max(84, 26 + ab.height + sd.height, 26 + ins.height + us.height);
  svg += card(16, cy2, 300, ch, TEAL_XL, LINE) + card(324, cy2, 300, ch, BLUE_XL, LINE);
  // 沙堆
  const px = 62, pb = cy2 + ch / 2 + 22;
  svg += `<path d="M${px - 38} ${pb} Q ${px - 16} ${pb - 40} ${px} ${pb - 42} Q ${px + 16} ${pb - 40} ${px + 38} ${pb} Z" fill="${AMBER_L}" stroke="${AMBER}"/>`
    + [[-20, -8], [-8, -20], [6, -12], [16, -26], [22, -6], [-2, -32], [-26, -4], [10, -4]].map(([dx, dyy]) => `<circle cx="${px + dx}" cy="${pb + dyy}" r="1.6" fill="${AMBER}"/>`).join('');
  svg += para(118, cy2 + 22, L('abundant'), 196, 11, INK, 'start', 700).svg + para(118, cy2 + 26 + ab.height, L('sand'), 196, 10.5, INK_2, 'start').svg;
  // 矽與表面長出的二氧化矽薄層
  const kx = 340, ky = cy2 + ch / 2 - 8;
  svg += `<rect x="${kx}" y="${ky + 8}" width="80" height="30" fill="${SI}" stroke="${INK_2}"/><rect x="${kx}" y="${ky}" width="80" height="8" fill="#ffffff" stroke="${BLUE}" stroke-width="1.4"/>`
    + t(kx + 40, ky + 29, L('si'), 11, INK, 'middle', 700) + `<path d="M${kx + 60} ${ky + 4} L${kx + 70} ${ky - 10}" stroke="${MUTED}" stroke-dasharray="2 2"/>` + t(kx + 40, ky - 14, L('sio2'), 10.5, BLUE, 'middle', 700);
  svg += para(436, cy2 + 22, L('insulator'), 180, 11, INK, 'start', 700).svg + para(436, cy2 + 26 + ins.height, L('useful'), 180, 10.5, INK_2, 'start').svg;
  return { svg, height: cy2 + ch + 8 };
}

// ch02 從電晶體到晶片：上排是一路縮小倍率的鏈（電晶體 → 邏輯閘 → 運算電路 → 晶片），下排是同一顆晶片的剖面，
// 電晶體做在矽的表面（FEOL），上方一層一層蓋出金屬導線（BEOL）。取代原本的流程方框，五個步驟與兩個註記都保留。
// 技術審查修正：源極、汲極在矽內，閘極在表面；接觸窗接到第一層金屬但不標、不畫 MOL；金屬由下往上越來越粗；
// 第一層金屬每個端點各自一段，第二層起才連接不同電晶體，介層孔都落在上下兩層金屬上（沿用 F1 前段與後段的修正）
function transistorsToChip(spec, en, kit) {
  const { L, t, para, breakAt, arrow } = tools(spec, en, kit);
  const y0 = 12, iw = 84, gw = (608 - 4 * iw) / 3, xs = [0, 1, 2, 3].map(i => 16 + i * (iw + gw));
  const D = (x, y, s, fill = '#ffffff') => `<path d="M${x} ${y} h${s * 0.55} a${s / 2} ${s / 2} 0 0 1 0 ${s} h${-s * 0.55} z" fill="${fill}" stroke="${INK_2}" stroke-width="${s > 20 ? 1.4 : 0.9}"/>`;
  const art = [
    x => `<rect x="${x + 8}" y="${y0 + 38}" width="68" height="22" fill="${SI}" stroke="${INK_2}"/><rect x="${x + 14}" y="${y0 + 38}" width="18" height="7" fill="${DOPED_N}" stroke="${DOPED_N_LINE}"/><rect x="${x + 52}" y="${y0 + 38}" width="18" height="7" fill="${DOPED_N}" stroke="${DOPED_N_LINE}"/><rect x="${x + 33}" y="${y0 + 26}" width="18" height="12" fill="${METAL_GATE}"/>`,
    x => `<path d="M${x + 6} ${y0 + 28} h14 M${x + 6} ${y0 + 44} h14 M${x + 64} ${y0 + 36} h14" stroke="${INK_2}" stroke-width="1.4"/>` + D(x + 20, y0 + 18, 36) + `<circle cx="${x + 62}" cy="${y0 + 36}" r="3.5" fill="#ffffff" stroke="${INK_2}" stroke-width="1.4"/>`,
    x => [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]].map(([c, r]) => D(x + 6 + c * 26, y0 + 20 + r * 24, 14)).join('')
      + `<path d="M${x + 24} ${y0 + 27} h8 M${x + 50} ${y0 + 27} h8 M${x + 24} ${y0 + 51} h8 M${x + 50} ${y0 + 51} h8 M${x + 28} ${y0 + 27} V${y0 + 51}" stroke="${TEAL}" stroke-width="1.1" fill="none"/>`,
    x => `<rect x="${x + 16}" y="${y0 + 16}" width="52" height="44" rx="3" fill="#475569"/>` + [0, 1, 2, 3, 4].map(k => `<path d="M${x + 22 + k * 10} ${y0 + 16} v-5 M${x + 22 + k * 10} ${y0 + 60} v5" stroke="${INK_2}" stroke-width="1.6"/>`).join('')
      + `<rect x="${x + 28}" y="${y0 + 24}" width="28" height="28" fill="${DIE_C}" stroke="#ffffff" stroke-width=".8"/><path d="M${x + 35} ${y0 + 24} v28 M${x + 42} ${y0 + 24} v28 M${x + 49} ${y0 + 24} v28 M${x + 28} ${y0 + 31} h28 M${x + 28} ${y0 + 38} h28 M${x + 28} ${y0 + 45} h28" stroke="#94a3b8" stroke-width=".6"/>`
  ];
  // 箭頭下方的註記可能有三、四行；名稱放在最長的註記之下，避免寬的英文名稱壓到註記（F2 自檢修正）
  // 中文註記在詞的邊界斷行，不把「導線」拆成兩行
  const cut = { fewTr: '一個', manyG: '運算', wire: '把它們' }, note = (x, y, k) => breakAt(x, y, L(k), cut[k], en ? gw + 8 : gw - 6, 10, INK_2, 'middle', 400);
  const notes = ['fewTr', 'manyG', 'wire'].map(k => note(0, 0, k));
  const noteBottom = y0 + 54 + Math.max(...notes.map(n => n.height)), ty = Math.max(y0 + 86, noteBottom + 8);
  let svg = '';
  ['tr', 'gate', 'circuit', 'chip'].forEach((k, i) => {
    const x = xs[i];
    svg += art[i](x) + t(x + iw / 2, ty, L(k), 12, INK, 'middle', 700);
    if (i < 3) svg += arrow(x + iw + 6, y0 + 38, x + iw + gw - 6, y0 + 38) + note(x + iw + gw / 2, y0 + 54, ['fewTr', 'manyG', 'wire'][i]).svg;
  });
  // 下排：剖面。Y 是矽的表面
  const top = ty + 16, Y = top + 148, g = [90, 180, 270, 360];
  svg += card(16, top, 608, Y + 48 - top, '#ffffff', LINE) + t(30, top + 20, L('twoStages'), 11.5, INK, 'start', 700)
    + `<rect x="30" y="${Y - 120}" width="400" height="120" fill="${LIGHT}"/><rect x="30" y="${Y}" width="400" height="34" fill="${SI}" stroke="${INK_2}"/>` + t(42, Y + 26, L('si'), 11, INK, 'start', 700);
  svg += g.map(c => `<rect x="${c - 30}" y="${Y}" width="20" height="10" fill="${DOPED_N}" stroke="${DOPED_N_LINE}"/><rect x="${c + 10}" y="${Y}" width="20" height="10" fill="${DOPED_N}" stroke="${DOPED_N_LINE}"/><rect x="${c - 8}" y="${Y - 14}" width="16" height="14" fill="${METAL_GATE}"/>`
    + `<rect x="${c - 22}" y="${Y - 34}" width="4" height="34" fill="${W_PLUG}"/><rect x="${c - 2}" y="${Y - 34}" width="4" height="20" fill="${W_PLUG}"/><rect x="${c + 18}" y="${Y - 34}" width="4" height="34" fill="${W_PLUG}"/>`).join('');
  const metal = (y, h, segs) => segs.map(([a, b]) => `<rect x="${a}" y="${y}" width="${b - a}" height="${h}" fill="${COPPER}" stroke="${AMBER}" stroke-width=".6"/>`).join('');
  const vias = (y, h, xs2) => xs2.map(x => `<rect x="${x - 2}" y="${y}" width="4" height="${h}" fill="${AMBER}"/>`).join('');
  svg += metal(Y - 40, 6, g.flatMap(c => [[c - 26, c - 14], [c - 6, c + 6], [c + 14, c + 26]]))
    + vias(Y - 48, 8, [110, 160, 180, 270, 290, 340]) + metal(Y - 56, 8, [[104, 166], [176, 274], [286, 346]])
    // 第三、四層每一段只接一個節點（F2 審查修正：原本第三、四層把不同電晶體的源極、閘極、汲極接成同一個節點）；
    // 沒有往上接的端點是往紙面內外走線，剖面看不到
    + vias(Y - 66, 10, [130, 316]) + metal(Y - 78, 12, [[100, 236], [256, 410]])
    + vias(Y - 90, 12, [168, 380]) + metal(Y - 106, 16, [[60, 236], [262, 420]]);
  const bk = (a, b) => `<path d="M440 ${a} h8 V${b} h-8" fill="none" stroke="${TEAL}" stroke-width="1.4"/>`;
  const bd = para(0, 0, L('beolD'), 160, 10.5), fd = para(0, 0, L('feolD'), 160, 10.5);
  const bm = Y - 70, fm = Y - 2;
  svg += bk(Y - 106, Y - 34) + bk(Y - 14, Y + 10)
    + t(458, bm - (bd.height + 14) / 2 + 10, L('beol'), 12, INK, 'start', 800) + para(458, bm - (bd.height + 14) / 2 + 26, L('beolD'), 160, 10.5, INK_2, 'start').svg
    + t(458, fm - (fd.height + 14) / 2 + 10, L('feol'), 12, INK, 'start', 800) + para(458, fm - (fd.height + 14) / 2 + 26, L('feolD'), 160, 10.5, INK_2, 'start').svg;
  return { svg, height: Y + 56 };
}

// ch02 微縮：越做越小。上排：同樣大小的兩格，右格的電晶體正好是左格的兩倍、每顆面積一半；
// 下排左：縮小到一定程度後，關閉的電晶體仍有電流從閘極下方漏過去，像關不緊的水龍頭；
// 下排右：同色的閘極，平面只從上方控制通道，立體結構從三面包住通道。取代原本的流程方框，四個步驟與三個註記都保留。
// 技術審查修正：漏電路徑在表面略下方穿過通道；源極、汲極不標；不寫章號
function shrinkWhy(spec, en, kit) {
  const { L, t, para, arrow } = tools(spec, en, kit);
  const y0 = 12, sq = 96;
  // 俯視的電晶體：主動區加一條直向的閘極
  const tr = (cx, cy, w, h) => `<rect x="${(cx - w / 2).toFixed(1)}" y="${(cy - h / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${TEAL_L}" stroke="${TEAL}" stroke-width=".8"/><rect x="${(cx - w * 0.09).toFixed(1)}" y="${(cy - h / 2 - h * 0.22).toFixed(1)}" width="${(w * 0.18).toFixed(1)}" height="${(h * 1.44).toFixed(1)}" fill="${METAL_GATE}"/>`;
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
  const ct = para(0, 0, L('control'), cw - 24, 10.5), S = r2 + 50 + ct.height;
  const lk = para(0, 0, L('leak'), 170, 10.5), fc = para(0, 0, L('faucet'), 84, 10);
  const h2 = S + 36 + 16 + Math.max(lk.height, fc.height) + 10 - r2;
  svg += card(xA, r2, cw, h2, '#ffffff', LINE) + t(xA + 12, r2 + 20, L('past'), 12, RED, 'start', 800) + para(xA + 12, r2 + 38, L('control'), cw - 24, 10.5, INK_2, 'start').svg;
  const sx = xA + 16;
  svg += `<rect x="${sx}" y="${S}" width="170" height="36" fill="${SI}" stroke="${INK_2}"/><rect x="${sx + 12}" y="${S}" width="46" height="12" fill="${DOPED_N}" stroke="${DOPED_N_LINE}"/><rect x="${sx + 112}" y="${S}" width="46" height="12" fill="${DOPED_N}" stroke="${DOPED_N_LINE}"/>`
    + `<rect x="${sx + 60}" y="${S - 4}" width="50" height="4" fill="${OXIDE}" stroke="${OXIDE_LINE}" stroke-width=".6"/><rect x="${sx + 60}" y="${S - 22}" width="50" height="18" fill="${METAL_GATE}"/>`
    + `<path d="M${sx + 50} ${S + 7} Q ${sx + 85} ${S + 15} ${sx + 118} ${S + 7}" fill="none" stroke="${RED}" stroke-width="1.6" stroke-dasharray="4 3"/><path d="M${sx + 120} ${S + 6.5} l-7 -2 l1.5 6 z" fill="${RED}"/>`
    + para(sx + 85, S + 52, L('leak'), 170, 10.5, RED, 'middle', 600).svg;
  // 水龍頭：把手、出水口與水滴
  const fx = xA + 218, fy = S - 10;
  svg += `<rect x="${fx - 30}" y="${fy}" width="40" height="10" rx="2" fill="#cbd5e1" stroke="${INK_2}"/><path d="M${fx + 10} ${fy} h10 a8 8 0 0 1 8 8 v10 h-10 v-8 h-8 z" fill="#cbd5e1" stroke="${INK_2}"/><path d="M${fx - 12} ${fy} v-8 M${fx - 20} ${fy - 8} h16" stroke="${INK_2}" stroke-width="2" stroke-linecap="round"/>`
    + [[fy + 26, 2.6], [fy + 38, 2.2]].map(([dy2, r]) => `<path d="M${fx + 23} ${dy2 - r * 2} q${r} ${r * 1.6} 0 ${r * 2.6} q${-r} ${-r} 0 ${-r * 2.6}" fill="${BLUE_L}" stroke="${BLUE}" stroke-width=".8"/>`).join('')
    + para(fx + 10, S + 52, L('faucet'), 84, 10, INK_2).svg;
  svg += arrow(xA + cw + 4, r2 + h2 / 2, xB - 4, r2 + h2 / 2);
  // 下排右：平面與立體，同色閘極
  svg += card(xB, r2, cw, h2, '#ffffff', LINE) + t(xB + 12, r2 + 18, L('solve'), 10.5, MUTED, 'start', 600) + t(xB + 12, r2 + 36, L('to3d'), 12, TEAL, 'start', 800);
  const px = xB + 24, qx = xB + 158;
  // F2 審查修正：兩種結構都畫閘極介電層（琥珀色，與左格相同）；立體結構的閘極兩腳停在隔離氧化層上，不碰矽基板；
  // 通道改用藍色，與左格的源極、汲極區分
  svg += `<rect x="${px}" y="${S}" width="100" height="36" fill="${SI}" stroke="${INK_2}"/><rect x="${px + 20}" y="${S}" width="60" height="5" fill="${BLUE_L}" stroke="${BLUE}" stroke-width=".8"/>`
    + `<rect x="${px + 20}" y="${S - 3}" width="60" height="3" fill="${OXIDE}" stroke="${OXIDE_LINE}" stroke-width=".6"/><rect x="${px + 20}" y="${S - 19}" width="60" height="16" fill="${METAL_GATE}"/>`
    + [px + 34, px + 50, px + 66].map(x => arrow(x, S - 16, x, S - 5, '#ffffff', 1.2)).join('')
    + `<rect x="${qx}" y="${S + 16}" width="100" height="20" fill="${SI}" stroke="${INK_2}"/><rect x="${qx}" y="${S + 8}" width="100" height="8" fill="${OXIDE}" stroke="${OXIDE_LINE}" stroke-width=".8"/>`
    + `<rect x="${qx + 38}" y="${S - 16}" width="24" height="24" fill="${OXIDE}" stroke="${OXIDE_LINE}" stroke-width=".6"/><rect x="${qx + 40}" y="${S - 14}" width="20" height="30" fill="${BLUE_L}" stroke="${BLUE}"/>`
    + `<path d="M${qx + 30} ${S + 8} V${S - 24} H${qx + 70} V${S + 8} H${qx + 62} V${S - 16} H${qx + 38} V${S + 8} Z" fill="${METAL_GATE}"/>`
    + arrow(qx + 31, S - 2, qx + 37, S - 2, '#ffffff', 1.2) + arrow(qx + 69, S - 2, qx + 63, S - 2, '#ffffff', 1.2) + arrow(qx + 50, S - 23, qx + 50, S - 17, '#ffffff', 1.2)
    + t(px + 50, S + 52, L('planar'), 11, INK, 'middle', 700) + t(qx + 50, S + 52, L('threeD'), 11, TEAL, 'middle', 700);
  return { svg, height: r2 + h2 + 8 };
}

// ch02 能隙、Multi-Vt 與功耗（4.5.0 改畫下半）：上列五條能隙長條不變；下列三欄原本只有條列，現在各畫出機制：
// 能帶圖的兩個能隙與上方長條同一把尺；四種 Vt 的對數電流曲線斜率相同，Vt 越低、閘極沒加電壓時漏得越多；反相器裡標出三條電流路徑，條列前的線樣就是圖例
function bandgapBars(spec, en, kit) {
  const { L, t, para, breakAt, arrow } = tools(spec, en, kit);
  const y0 = 12, x0 = 96, k = 90, by = i => y0 + 30 + i * 24;
  const bars = [['ge', 'v066', 0.66], ['si', 'v112', 1.12], ['gaas', 'v142', 1.42], ['sic', 'v326', 3.26], ['gan', 'v34', 3.4]];
  let svg = t(16, y0 + 12, L('eg'), 13, INK, 'start', 800) + t(16 + textW(L('eg'), 13) + 10, y0 + 12, L('rt'), 10.5, MUTED, 'start', 600)
    + `<path d="M${x0} ${y0 + 24} V${by(4) + 22}" stroke="${INK_2}" stroke-width="1.2"/>`;
  bars.forEach(([n, v, eg], i) => {
    const y = by(i), w = eg * k, c = eg > 3 ? [AMBER_L, AMBER] : n === 'si' ? [TEAL_L, TEAL] : [BLUE_L, BLUE];
    svg += t(x0 - 8, y + 12, L(n), 11, INK, 'end', 700) + `<rect x="${x0}" y="${y}" width="${w}" height="16" rx="2" fill="${c[0]}" stroke="${c[1]}"/>` + t(x0 + w + 6, y + 12, `${L(v)} ${L('ev')}`, 10.5, INK_2, 'start', 600);
  });
  svg += t(260, by(1) + 12, L('siUse'), 10.5, TEAL, 'start', 700);
  const pw = breakAt(0, 0, L('power'), 'AI', 156, 10.5), pm = (by(3) + by(4) + 16) / 2;
  svg += `<path d="M452 ${by(3)} h6 V${by(4) + 16} h-6" fill="none" stroke="${AMBER}" stroke-width="1.4"/>` + breakAt(466, midY(pm, pw.height, 10.5), L('power'), 'AI', 156, 10.5, AMBER, 'start', 700).svg;
  // 第二列三欄：標題、機制圖、原本的重點；bul 是每一條前面的記號（預設圓點）
  const lineKey = (c, w, dash) => (x, y) => line(`M${x - 5} ${y}h13`, c, w, dash);
  const cols = [['c1', ['c1a', 'c1b'], {}], ['c2', ['c2a', 'c2b', 'c2c', 'c2d'], {}], ['c3', ['c3a', 'c3an', 'c3b', 'c3c', 'c3cn', 'c3d'], { c3a: lineKey(BLUE, 3.4), c3b: lineKey('#b45309', 2.4), c3c: lineKey(RED, 2.2, '1 4') }]];
  const top = by(4) + 40, cw = 196, gap = 10, dh = 132;
  const body = (x, y, keys, bul) => {
    let yy = y, out = '';
    for (const key of keys) {
      const note = key.endsWith('n'), p = para(x + 18, yy, L(key), cw - 34, 11, note ? MUTED : INK, 'start', note ? 400 : 600);
      out += (note ? '' : bul[key] ? bul[key](x + 3, yy - 4) : `<circle cx="${x + 5}" cy="${yy - 4}" r="2.6" fill="${INK_2}"/>`) + p.svg;
      yy += p.height + (note ? 5 : 3);
    }
    return { svg: out, bottom: yy };
  };
  const heads = cols.map(([h]) => para(0, 0, L(h), cw - 24, 12, INK, 'start', 800)), hh = Math.max(...heads.map(p => p.height)) + 12;
  const ends = cols.map(([, keys, bul]) => body(0, 0, keys, bul).bottom), ch = hh + dh + 14 + Math.max(...ends);
  const Y = top + hh, art = [
    x => {
      // 能帶：下方是填滿的價帶、上方是導帶；電子得到能量才跳得上去，能隙越大要跳得越高
      const vb = Y + 96, s = 21, band = (bx, eg, n) => box(['#bae6fd', BLUE], bx, vb - eg * s - 15, 72, 15) + box('si', bx, vb, 72, 15) + [10, 28, 62].map(d => elecGlyph(bx + d, vb + 7.5, 3.6)).join('') + dot(['#ffffff', RED], bx + 45, vb + 7.5, 3.6, 1.4)
        + go(bx + 45, vb + 2, bx + 45, vb - eg * s - 1, VIOLET, 2.2) + elecGlyph(bx + 45, vb - eg * s - 7.5, 3.6) + t(bx + 36, vb + 29, L(n), 11, INK, 'middle', 700);
      // 遷移率：同一段晶格裡，載子跑得快或慢（左欄條列較短，畫在底下）
      const my = top + hh + dh + 14 + ends[0] + 4, atoms = r => Array.from({ length: 8 }, (_, i) => dot('si', x + 34 + i * 20, my + r, 3, 0.9)).join('');
      return band(x + 16, 1.12, 'si') + band(x + 108, 3.26, 'sic') + [0, 16, 32].map(atoms).join('') + elecGlyph(x + 18, my + 8, 4.4) + go(x + 25, my + 8, x + 178, my + 8, TEAL, 2.4) + elecGlyph(x + 18, my + 24, 4.4) + go(x + 25, my + 24, x + 86, my + 24, MUTED, 2.4);
    },
    x => {
      const px = x + 26, py = Y + 8, w = 150, h = 92, w0 = 0.05, y = (vt, v) => 0.86 + 0.16 * Math.max(0, v - vt) - 1.62 * w0 * Math.log(1 + Math.exp((vt - v) / w0));
      const vts = [[0.18, WARM], [0.29, '#b45309'], [0.4, BLUE], [0.51, TEAL]];
      return axes(px, py, w, h) + vts.map(([vt, c]) => plot(px, py, w, h, v => y(vt, v), c, 2.2)).join('') + vts.map(([vt, c]) => dot(['#ffffff', c], px, py + h - h * y(vt, 0), 3.4, 2)).join('') + go(px - 13, py + h - h * y(0.51, 0), px - 13, py + h - h * y(0.18, 0) - 2, WARM, 2.2)
        + dot(['#ffffff', WARM], x + 18, Y + 117, 3.4, 2) + t(x + 28, Y + 121, L('ioff'), 11, WARM, 'start', 600);
    },
    x => {
      // 反相器：上面 PMOS、下面 NMOS 接在電源與接地之間，輸出推動負載電容
      const c = x + 82, a = Y + 8, b = Y + 116;
      const fet = (y, m) => box(m, c - 24, y, 48, 24, 2) + box('ox', c - 29, y, 5, 24, 0, 0.8) + box('gate', c - 36, y, 7, 24, 1);
      return line(`M${x + 30} ${a}H${x + 178}M${x + 30} ${b}H${x + 178}`, SLATE, 3) + line(`M${c} ${a}V${b}`, '#94a3b8', 1.4) + fet(Y + 24, 'dopP') + fet(Y + 78, 'dopN') + line(`M${c - 36} ${Y + 36}H${x + 26}V${Y + 90}H${c - 36}M${x + 26} ${Y + 63}H${x + 12}`, SLATE, 1.8)
        + line(`M${c} ${Y + 63}H${x + 154}V${Y + 80}M${x + 154} ${Y + 90}V${b}`, '#94a3b8', 1.4) + line(`M${x + 138} ${Y + 81}h32M${x + 138} ${Y + 89}h32`, SLATE, 3)
        + line(`M${c - 12} ${a + 3}V${b - 10}`, '#b45309', 2.4) + go(c - 12, b - 14, c - 12, b - 2, '#b45309', 2.4) + line(`M${c + 1} ${a + 3}V${Y + 58}H${x + 146}V${Y + 68}`, BLUE, 3.4) + go(x + 146, Y + 64, x + 146, Y + 78, BLUE, 3.4) + line(`M${c + 13} ${Y + 70}V${b - 10}`, RED, 2.2, '1 4') + go(c + 13, b - 10, c + 13, b - 2, RED, 1.8);
    }
  ];
  cols.forEach(([h, keys, bul], i) => {
    const x = 16 + i * (cw + gap);
    svg += card(x, top, cw, ch, '#ffffff', LINE) + para(x + 12, top + 19, L(h), cw - 24, 12, INK, 'start', 800).svg + art[i](x) + body(x + 8, top + hh + dh + 14, keys, bul).svg;
  });
  return { svg, height: top + ch + 8 };
}

// ch02 定量物理定律（4.5.0 改畫）：三欄各畫一條定律與它推動的改變，由上而下。中間是對數電流曲線：每條的斜率依正文的擺幅值畫，
// 底下的刻度尺用同一組顏色，從 55 到 125 mV/dec 線性排列但不印刻度，只標正文給的數值（技術審查修正：FinFET 只有約略值，畫成一點）
function swingScale(spec, en, kit) {
  const { L, t, para, arrow } = tools(spec, en, kit);
  const cols = [[16, 156, 'b1', 'l1'], [182, 276, 'b2', 'l2'], [468, 156, 'b3', 'l3']];
  const heads = cols.map(([, w, b]) => para(0, 0, L(b), w - 16, 12, INK, 'middle', 700)), leaves = cols.map(([, w, , l]) => para(0, 0, L(l), w - 16, 11.5, TEAL, 'middle', 700));
  const y1 = 40, hh = Math.max(...heads.map(p => p.height)) + 10, Y = y1 + hh, YL = Y + 152, YT = YL + 82, end = YT + Math.max(...leaves.map(p => p.height)) + 4;
  let svg = t(16, 26, L('root'), 13.5, TEAL, 'start', 800);
  // 電子的波：振幅由 amp 決定
  const ripple = (from, to, mid, amp) => line(Array.from({ length: 121 }, (_, i) => { const u = from + ((to - from) * i) / 120; return `${i ? 'L' : 'M'}${u.toFixed(1)} ${(mid - amp(u) * Math.sin((u - from) * 0.5)).toFixed(1)}`; }).join(''), VIOLET, 2.2);
  const art = {
    b1: x => {
      // 溫度升高，跳過能隙的電子變多，留下的電洞也一樣多
      const band = (bx, hot) => box(hot ? ['#fed7aa', WARM] : ['#bae6fd', BLUE], bx, Y + 14, 56, 24) + box('si', bx, Y + 86, 56, 24) + (hot ? [[10, 20], [24, 30], [36, 20], [47, 31]] : [[28, 26]]).map(([dx, dy]) => elecGlyph(bx + dx, Y + dy, 3.8) + dot(['#ffffff', RED], bx + dx, Y + 98 + (dy > 25 ? 5 : -4), 3.8, 1.4)).join('')
        + (hot ? [10, 36] : [28]).map(dx => go(bx + dx, Y + 82, bx + dx, Y + 42, hot ? WARM : BLUE, 2)).join('');
      return band(x + 10, false) + band(x + 90, true) + go(x + 69, Y + 62, x + 87, Y + 62, WARM, 2.2) + heat(x + 104, Y + 136, 28, 18);
    },
    b2: x => {
      // 橫軸是閘極電壓：四條在導通處會合，往左每降一個數量級需要的電壓不同；擺幅越小，關得越乾淨
      const px = x + 74, py = Y + 8, w = 186, h = 128, vt = 420, span = 520, dec = 7.7;
      const curve = (ss, c, sw, dash) => plot(px, py, w, h, u => { const d = (vt - u * span) / 20; return 0.93 + 0.05 * Math.min(1, Math.max(0, -d / 5)) - (20 * Math.log(1 + Math.exp(d))) / ss / dec; }, c, sw, dash);
      const leak = ss => py + h - h * (0.93 - vt / ss / dec);
      const set = [[107.5, '#b45309'], [70, BLUE], [63.5, TEAL]];
      return axes(px, py, w, h) + curve(59.6, RED, 2, '4 3') + set.map(([s, c]) => curve(s, c, 2.4)).join('') + set.map(([s, c]) => dot(['#ffffff', c], px, leak(s), 3.4, 2)).join('')
        + go(px - 12, leak(63.5), px - 12, leak(107.5) - 3, WARM, 2.2) + t(px - 20, (leak(63.5) + leak(107.5)) / 2 + 4, L('leak'), 11, WARM, 'end', 700);
    },
    b3: x => {
      // 電子是波：氧化層太薄，波還沒衰減完就穿過去
      const mid = Y + 62, ox = x + 70, d = 16;
      const wave = (from, to, amp) => ripple(from, to, mid, amp);
      return box('gate', x + 10, Y + 14, 60, 96) + box('ox', ox, Y + 14, d, 96) + box('si', ox + d, Y + 14, 60, 96) + wave(x + 14, x + 134, u => (u < ox ? 15 : u < ox + d ? 15 * Math.exp(-(u - ox) / 14) : 4.8)) + go(ox + d + 46, mid, ox + d + 58, mid, VIOLET, 2) + elecGlyph(x + 26, Y + 92, 4.4) + elecGlyph(x + 46, Y + 92, 4.4) + elecGlyph(ox + d + 34, Y + 92, 4.4) + go(x + 53, Y + 92, ox + d + 26, Y + 92, RED, 2);
    },
    l1: x => box('board', x + 22, YL + 58, 112, 7, 1) + [0, 1, 2, 3].map(i => box(['#fed7aa', WARM], x + 40, YL + 50 - i * 9, 76, 7, 1)).join('') + box('al', x + 32, YL + 13, 92, 7) + Array.from({ length: 10 }, (_, i) => box('al', x + 33 + i * 9.7, YL + 1, 3.4, 12, 0, 0.8)).join('') + go(x + 20, YL + 50, x + 20, YL + 10, WARM, 2.4) + go(x + 136, YL + 50, x + 136, YL + 10, WARM, 2.4),
    l2: x => box('gate', x + 88, YL, 100, 66, 3) + [0, 1, 2].map(i => box('hk', x + 100, YL + 5 + i * 20, 76, 16, 6, 1.4) + box('si', x + 104, YL + 9 + i * 20, 68, 8, 3)).join(''),
    l3: x => { const ox = x + 58, d = 40, mid = YL + 34; return box('gate', x + 10, YL, 48, 66) + box('hk', ox, YL, d, 66) + box('si', ox + d, YL, 48, 66) + ripple(x + 14, ox + d - 2, mid, u => (u < ox ? 14 : 14 * Math.exp(-(u - ox) / 11))); }
  };
  cols.forEach(([x, w, b, l], i) => {
    svg += card(x, y1, w, end - y1, '#ffffff', LINE) + para(x + w / 2, midY(y1 + hh / 2 + 2, heads[i].height, 12), L(b), w - 16, 12, INK, 'middle', 700).svg + art[b](x)
      + arrow(x + (i === 1 ? 138 : w / 2), YL - (i === 1 ? 13 : 16), x + (i === 1 ? 138 : w / 2), YL - 4, TEAL, 2) + art[l](x) + para(x + w / 2, YT + 2, L(l), w - 16, 11.5, TEAL, 'middle', 700).svg;
  });
  // 刻度尺：同一組顏色
  const x0 = 150, x1 = 566, k = (x1 - x0) / 70, X = v => x0 + (v - 55) * k, ay = end + 78, xl = X(59.6);
  svg += `<path d="M${x0} ${ay} H${x1}" stroke="${INK_2}" stroke-width="1.4"/>` + arrow(x1 - 4, ay, x1 + 6, ay, INK_2, 1.4) + t(x1 + 12, ay + 4, L('unit'), 11, INK_2, 'start', 600);
  svg += t(16, ay - 58, L('b2'), 12, INK, 'start', 800); // 刻度尺的標題，和中間那一欄同名
  svg += `<path d="M${xl} ${ay - 36} V${ay + 10}" stroke="${RED}" stroke-width="2.4" stroke-dasharray="4 3"/>` + t(xl, ay - 42, `≈ ${L('v596')}`, 11, RED, 'middle', 800)
    + t(xl - 10, ay - 24, L('limit'), 10.5, RED, 'end', 600) + t(xl - 10, ay - 10, en ? L('k300') : `（${L('k300')}）`, 10.5, RED, 'end', 600);
  const g0 = X(62), g1 = X(65), p0 = X(95), p1 = X(120), fx = X(70);
  svg += `<rect x="${g0}" y="${ay - 6}" width="${g1 - g0}" height="12" fill="${TEAL_L}" stroke="${TEAL}"/>` + t((g0 + g1) / 2, ay + 22, L('gaa'), 10.5, TEAL, 'middle', 700) + t((g0 + g1) / 2, ay + 36, L('vGaa'), 10.5, TEAL, 'middle', 600)
    + `<circle cx="${fx}" cy="${ay}" r="4.8" fill="${BLUE}"/>` + t(fx + 4, ay - 26, L('fin'), 10.5, BLUE, 'middle', 700) + t(fx + 4, ay - 12, L('vFin'), 10.5, BLUE, 'middle', 600)
    + `<rect x="${p0}" y="${ay - 6}" width="${p1 - p0}" height="12" fill="${AMBER_L}" stroke="#b45309"/>` + t((p0 + p1) / 2, ay + 22, L('planar'), 10.5, AMBER, 'middle', 700) + t((p0 + p1) / 2, ay + 36, L('vPlanar'), 10.5, AMBER, 'middle', 600)
    + arrow(X(79), ay - 18, X(118), ay - 18, RED, 1.8) + t((X(79) + X(118)) / 2, ay - 25, L('worse'), 11, RED, 'middle', 700);
  return { svg, height: ay + 46 };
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
// 左：閘極壓在汲極上，邊緣電場太強，電子直接穿隧；右：N 井與 P 井相鄰，寄生的 PNPN 一路導通發熱
const wells = (x, gap) => box(['#e7e0da', '#57534e'], x, 40, 36 - gap, 42) + box(['#cdd6df', '#334155'], x + 36 + gap, 40, 36 - gap, 42) + box(SD, x + 8 - gap, 40, 16, 9) + box('dopP', x + 48 + gap, 40, 16, 9);
const gidlLatch = () => box('si', 6, 40, 60, 42) + shape(SD, 'M30 40H66V62H42Q30 62 30 52Z') + box('ox', 6, 35, 40, 5) + box('gate', 6, 10, 40, 25, 1) + [32, 37, 42].map((x, i) => go(x, 56 - i * 2, x, 40, WARM, 1.5)).join('') + line('M52 26l-5 6h5l-4 7', WARM, 2.2)
  + wells(74, 0) + line('M91 32V44C91 70 130 70 130 44V32', RED, 3) + go(130, 38, 130, 28, RED, 2.4) + heat(100, 34, 22, 20);
// 側壁間隔層把閘極和重摻雜汲極拉開；兩個井之間加淺溝槽與保護環，把寄生路徑切斷
const guardRing = () => box('si', 6, 40, 60, 42) + shape('low', 'M36 40H56V48H36Z') + shape(SD, 'M52 40H66V62H58Q52 62 52 54Z') + box('ox', 6, 35, 32, 5) + box('gate', 6, 10, 32, 25, 1) + shape('nit', 'M38 10Q51 18 51 40H38Z') + go(45, 60, 45, 50, '#94a3b8', 1.4)
  + wells(74, 6) + box('si', 104, 40, 12, 42) + box('ox', 105, 40, 10, 26) + box('cu', 98, 34, 6, 15) + box('cu', 116, 34, 6, 15) + line('M85 49V56Q87 66 96 67M135 49V56Q133 66 124 67', '#94a3b8', 2, '2 3') + good(110, 18, 8);

export const PICTORIALS = { diblLeak, wrapGate, rdfMismatch, undopedPair, gidlLatch, guardRing, dopingLattice, cmosWells, semiControl, transistorsToChip, shrinkWhy, bandgapBars, swingScale };
export { dopingLattice, cmosWells, semiControl, transistorsToChip, shrinkWhy, bandgapBars, swingScale };
