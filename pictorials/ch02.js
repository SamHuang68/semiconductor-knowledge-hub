// ch02 的段落實物示意圖繪製函式（自 pictorials.js 依章拆出，函式內容未改）；共用配色與工具在 pictorials/shared.js。
// 章節頁經 section-diagrams.js 的 loadSectionDiagrams 只載入本章這一檔。
import {
  INK,
  INK_2,
  MUTED,
  LINE,
  TEAL,
  TEAL_L,
  TEAL_XL,
  BLUE,
  BLUE_L,
  BLUE_XL,
  AMBER,
  AMBER_L,
  PINK,
  PINK_L,
  RED,
  SI,
  LIGHT,
  RESIST,
  OXIDE,
  OXIDE_LINE,
  tools,
  COPPER,
  METAL_GATE,
  W_PLUG,
  DOPED_N,
  DOPED_N_LINE,
  DIE_C,
  card,
  textW,
  midY,
  treeRow
} from './shared.js';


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

// ch02 半導體能隙、Multi-Vt 與功耗概覽：第一列是五種材料的能隙長條，從 0 eV 起按比例；第二列保留原本三欄的重點。
// 第一欄原本的「矽主導主流數位 CMOS」「SiC、GaN 用於電源轉換」改成長條旁的正文原句（技術審查修正）
function bandgapBars(spec, en, kit) {
  const { L, t, para, breakAt, icon } = tools(spec, en, kit);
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
  // 第二列：原本三欄的重點
  const cols = [['bandgap', 'c1', ['c1a', 'c1b']], ['threshold', 'c2', ['c2a', 'c2b', 'c2c', 'c2d']], ['conductor', 'c3', ['c3a', 'c3an', 'c3b', 'c3c', 'c3cn', 'c3d']]];
  const top = by(4) + 40, cw = 196, gap = 10;
  const body = (x, y, keys, draw) => {
    let yy = y, out = '';
    for (const key of keys) {
      const note = key.endsWith('n');
      const p = para(x + (note ? 22 : 14), yy, L(key), cw - (note ? 34 : 26), note ? 10 : 10.5, note ? MUTED : INK, 'start', note ? 400 : 600);
      if (draw) out += (note ? '' : `<circle cx="${x + 7}" cy="${yy - 3.5}" r="2.4" fill="${INK_2}"/>`) + p.svg;
      yy += p.height + (note ? 6 : 4);
    }
    return { svg: out, bottom: yy };
  };
  const heads = cols.map(([, h]) => para(0, 0, L(h), cw - 50, 11.5, INK, 'start', 800));
  const ch = Math.max(...cols.map(([, , keys], i) => body(0, 0, keys, false).bottom + Math.max(30, heads[i].height + 14))) + 16;
  cols.forEach(([ic, h, keys], i) => {
    const x = 16 + i * (cw + gap), hh = Math.max(30, heads[i].height + 14);
    svg += card(x, top, cw, ch, '#ffffff', LINE) + icon(ic, x + 10, top + 8, 22, TEAL) + para(x + 40, top + 22, L(h), cw - 50, 11.5, INK, 'start', 800).svg + body(x + 8, top + hh + 16, keys, true).svg;
  });
  return { svg, height: top + ch + 8 };
}

// ch02 定量物理定律：第一列照搬原本的分支圖；第二列把「次臨界擺幅極限」那一支展開成一把刻度尺，
// 從 55 到 125 mV/dec 線性排列但不印刻度，只標正文給的數值（技術審查修正：FinFET 只有約略值，畫成一點）
function swingScale(spec, en, kit) {
  const { L, t, para, arrow } = tools(spec, en, kit);
  const tree = treeRow(L, para, arrow, 12, 'root', [['b1', 'l1'], ['b2', 'l2'], ['b3', 'l3']], 1);
  const py = tree.bottom + 18, ph = 136, x0 = 150, x1 = 566, k = (x1 - x0) / 70, X = v => x0 + (v - 55) * k, ay = py + 86;
  let svg = tree.zoom(py) + tree.svg + card(16, py, 608, ph, '#ffffff', AMBER) + t(30, py + 20, L('b2'), 12, AMBER, 'start', 800);
  svg += `<path d="M${x0} ${ay} H${x1}" stroke="${INK_2}" stroke-width="1.4"/>` + arrow(x1 - 4, ay, x1 + 6, ay, INK_2, 1.4) + t(x1 + 12, ay + 4, L('unit'), 10.5, INK_2, 'start', 600);
  // 熱電子發射極限：紅線
  const xl = X(59.6);
  svg += `<path d="M${xl} ${ay - 40} V${ay + 10}" stroke="${RED}" stroke-width="2"/>` + t(xl, ay - 44, `≈ ${L('v596')}`, 11, RED, 'middle', 800)
    + t(xl - 8, ay - 22, L('limit'), 10.5, RED, 'end', 600) + t(xl - 8, ay - 8, en ? L('k300') : `（${L('k300')}）`, 10.5, RED, 'end', 600);
  // GAA 奈米片：色塊；FinFET：一點；平面短通道：色塊
  const g0 = X(62), g1 = X(65), p0 = X(95), p1 = X(120), fx = X(70);
  svg += `<rect x="${g0}" y="${ay - 6}" width="${g1 - g0}" height="12" fill="${TEAL_L}" stroke="${TEAL}"/>` + t((g0 + g1) / 2, ay + 24, L('gaa'), 10.5, TEAL, 'middle', 700) + t((g0 + g1) / 2, ay + 38, L('vGaa'), 10.5, TEAL, 'middle', 600)
    + `<circle cx="${fx}" cy="${ay}" r="4.5" fill="${BLUE}"/>` + t(fx, ay - 24, L('fin'), 10.5, BLUE, 'middle', 700) + t(fx, ay - 10, L('vFin'), 10.5, BLUE, 'middle', 600)
    + `<rect x="${p0}" y="${ay - 6}" width="${p1 - p0}" height="12" fill="${AMBER_L}" stroke="${AMBER}"/>` + t((p0 + p1) / 2, ay + 24, L('planar'), 10.5, AMBER, 'middle', 700) + t((p0 + p1) / 2, ay + 38, L('vPlanar'), 10.5, AMBER, 'middle', 600)
    + arrow(X(77), ay - 30, X(118), ay - 30, RED, 1.5) + t((X(77) + X(118)) / 2, ay - 36, L('worse'), 11, RED, 'middle', 700);
  return { svg, height: py + ph + 8 };
}

export const PICTORIALS = { dopingLattice, cmosWells, semiControl, transistorsToChip, shrinkWhy, bandgapBars, swingScale };
export { dopingLattice, cmosWells, semiControl, transistorsToChip, shrinkWhy, bandgapBars, swingScale };
