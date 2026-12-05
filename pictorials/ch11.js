// ch11 的段落實物示意圖繪製函式（自 pictorials.js 依章拆出，函式內容未改）；共用配色與工具在 pictorials/shared.js。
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
  AMBER,
  AMBER_L,
  AMBER_XL,
  PINK,
  PINK_L,
  RED,
  SI,
  LIGHT,
  RESIST,
  tools,
  COPPER,
  AL,
  VIOLET,
  W_PLUG,
  OXIDE,
  OXIDE_LINE,
  METAL_GATE,
  DOPED_N,
  DOPED_N_LINE,
  DOPED_P,
  DOPED_P_LINE,
  card,
  tick,
  xmark,
  textW,
  thinArrow,
  HOT,
  DIEL_C,
  PASSIV,
  SPACER_C,
  SILICIDE,
  wireStack
} from './shared.js';


// ch11 一個反覆出現的循環：左邊五步排成一圈（③ 晶圓上仍有光阻，佈植箭頭停在光阻內，技術審查修正）；
// 右邊是 FEOL、MOL、BEOL 在晶片剖面中的位置（STI 比源汲極接面深，接觸窗用鎢）
function processLoop(spec, en, kit) {
  const { L, t, para, arrow, lead, icon } = tools(spec, en, kit);
  let svg = t(170, 18, L('sameLoop'), 12.5, INK, 'middle', 700);
  // 五個節點排成一圈：上排 ①②③ 由左往右，③ 往下到 ④，④ 往左到 ⑤，⑤ 往上回到 ①；圈內放光罩層
  // （審查意見：原本排成五角形，相鄰兩格太近，上方兩支箭頭縮成只剩箭頭頭、甚至反向）
  const keys = ['deposit', 'litho', 'etchImplant', 'strip', 'measure'];
  const bw = 88;
  const textH = Math.max(...keys.map(k => para(0, 0, L(k), bw - 10, 10.5, INK, 'middle', 600).height));
  const bh = 48 + textH + 6;
  const r1 = 32, r2 = r1 + bh + 88, cols = [16, 126, 236];
  const boxes = [[cols[0], r1], [cols[1], r1], [cols[2], r1], [cols[2], r2], [cols[0], r2]];
  // 晶圓剖面的底：矽與一層材料（小圖寬 68）
  const base = (x, y, film = true) => `<rect x="${x + 16}" y="${y + 34}" width="68" height="8" fill="${SI}" stroke="${INK_2}" stroke-width=".8"/>` + (film ? `<rect x="${x + 16}" y="${y + 28}" width="68" height="6" fill="${TEAL_L}" stroke="${TEAL}" stroke-width=".8"/>` : '');
  const art = [
    (x, y) => base(x, y) + [32, 50, 68].map(dx => arrow(x + dx, y + 8, x + dx, y + 24, TEAL, 1.2)).join(''),
    (x, y) => base(x, y) + `<rect x="${x + 16}" y="${y + 22}" width="68" height="6" fill="${RESIST}" stroke="${AMBER}" stroke-width=".8"/>`
      + `<path d="M${x + 16} ${y + 7} H${x + 42} M${x + 58} ${y + 7} H${x + 84}" stroke="${INK}" stroke-width="3"/>` + [46, 54].map(dx => arrow(x + dx, y + 4, x + dx, y + 20, '#d97706', 1.1)).join(''),
    // 左半蝕刻出溝、右半佈植；兩邊都還有光阻，佈植箭頭停在光阻內
    (x, y) => base(x, y, false) + `<rect x="${x + 16}" y="${y + 28}" width="12" height="6" fill="${TEAL_L}" stroke="${TEAL}" stroke-width=".8"/><rect x="${x + 38}" y="${y + 28}" width="10" height="6" fill="${TEAL_L}" stroke="${TEAL}" stroke-width=".8"/>`
      + `<rect x="${x + 16}" y="${y + 22}" width="12" height="6" fill="${RESIST}" stroke="${AMBER}" stroke-width=".8"/><rect x="${x + 38}" y="${y + 22}" width="10" height="6" fill="${RESIST}" stroke="${AMBER}" stroke-width=".8"/>`
      + `<rect x="${x + 52}" y="${y + 28}" width="32" height="6" fill="${TEAL_L}" stroke="${TEAL}" stroke-width=".8"/><rect x="${x + 66}" y="${y + 22}" width="18" height="6" fill="${RESIST}" stroke="${AMBER}" stroke-width=".8"/>`
      + [56, 62, 70, 78].map(dx => arrow(x + dx, y + 6, x + dx, dx > 64 ? y + 25 : y + 30, RED, 1)).join('') + `<path d="M${x + 50} ${y + 4} L${x + 46} ${y + 42}" stroke="${MUTED}"/>`,
    (x, y) => base(x, y, false) + `<rect x="${x + 16}" y="${y + 28}" width="12" height="6" fill="${TEAL_L}" stroke="${TEAL}" stroke-width=".8"/><rect x="${x + 38}" y="${y + 28}" width="46" height="6" fill="${TEAL_L}" stroke="${TEAL}" stroke-width=".8"/>`
      + [30, 50, 70].map(dx => `<path d="M${x + dx} ${y + 8} c-3 5 -3 8 0 8 s3 -3 0 -8" fill="${BLUE_L}" stroke="${BLUE}"/>`).join(''),
    (x, y) => base(x, y) + icon('microscope', x + 38, y + 2, 24, TEAL)
  ];
  boxes.forEach(([x, y], i) => {
    svg += `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="8" fill="#ffffff" stroke="${LINE}"/>` + art[i](x - 6, y)
      + para(x + bw / 2, y + 56, L(keys[i]), bw - 10, 10.5, INK, 'middle', 600).svg;
  });
  const mid1 = r1 + bh / 2, mid2 = r2 + bh / 2, c = col => col + bw / 2;
  svg += arrow(cols[0] + bw + 2, mid1, cols[1] - 2, mid1, TEAL, 1.5) + arrow(cols[1] + bw + 2, mid1, cols[2] - 2, mid1, TEAL, 1.5)
    + arrow(c(cols[2]), r1 + bh + 2, c(cols[2]), r2 - 2, TEAL, 1.5) + arrow(cols[2] - 2, mid2, cols[0] + bw + 2, mid2, TEAL, 1.5)
    + arrow(c(cols[0]), r2 - 2, c(cols[0]), r1 + bh + 2, TEAL, 1.5);
  // 圈內：每做一次微影就用一片光罩，稱為一個光罩層
  const gy = r1 + bh;
  svg += icon('reticle', c(cols[1]) - 12, gy + 6, 24, INK_2) + t(c(cols[1]), gy + 46, L('maskLayer'), 12, INK, 'middle', 700);
  svg += para(c(cols[1]), gy + 61, L('oneMask'), 100, 10, INK_2).svg;
  const leftBottom = r2 + bh;
  // 右：FEOL、MOL、BEOL 剖面。接觸窗往上接到第一層金屬；分界用虛線，不畫成硬切
  const X0 = 352, X1 = 478, yB = 146, yM = 186, yS = 196;
  svg += `<rect x="${X0}" y="34" width="${X1 - X0}" height="${yS - 34}" fill="${LIGHT}" stroke="${LINE}"/><rect x="${X0}" y="${yB}" width="${X1 - X0}" height="${yM - yB}" fill="${OXIDE}" stroke="${OXIDE_LINE}"/>`
    + `<rect x="${X0}" y="${yS}" width="${X1 - X0}" height="30" fill="${SI}" stroke="${INK_2}"/>`
    + [X0, 411, X1 - 8].map(x => `<rect x="${x}" y="${yS}" width="8" height="16" fill="${OXIDE}" stroke="${OXIDE_LINE}"/>`).join('');
  // 兩個電晶體：左 NMOS（N 型源汲極）、右 PMOS（P 型源汲極），接面比 STI 淺；鎢接觸窗落在源汲極與閘極上，第一層金屬就在接觸窗正上方
  const plugs = [];
  [[381, DOPED_N, DOPED_N_LINE], [441, DOPED_P, DOPED_P_LINE]].forEach(([gx, f, s]) => {
    svg += `<rect x="${gx - 14}" y="${yS}" width="9" height="6" fill="${f}" stroke="${s}" stroke-width=".8"/><rect x="${gx + 5}" y="${yS}" width="9" height="6" fill="${f}" stroke="${s}" stroke-width=".8"/>`
      + `<rect x="${gx - 5}" y="${yS - 10}" width="10" height="10" fill="${METAL_GATE}" stroke="${INK}"/>`;
    [[gx - 10, yS], [gx, yS - 10], [gx + 9, yS]].forEach(([x, yb]) => { plugs.push(x); svg += `<rect x="${x - 2.5}" y="${yB}" width="5" height="${yb - yB}" fill="${W_PLUG}" stroke="${INK_2}" stroke-width=".6"/>`; });
  });
  svg += plugs.map(x => `<rect x="${x - 4}" y="${yB - 7}" width="8" height="7" fill="${COPPER}" stroke="${RED}" stroke-width=".7"/>`).join('');
  // 多層金屬：越往上越粗，導通孔相連
  [[114, 14, 8, 22], [84, 22, 10, 30], [48, 36, 14, 40]].forEach(([y, w, h, pitch]) => {
    for (let x = X0 + 6; x + w <= X1 - 4; x += pitch) svg += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${COPPER}" stroke="${RED}" stroke-width=".7"/>`;
  });
  svg += [[379, 122, 139], [400, 94, 114], [426, 62, 84]].map(([x, y1, y2]) => `<rect x="${x}" y="${y1}" width="5" height="${y2 - y1}" fill="${COPPER}" stroke="${RED}" stroke-width=".6"/>`).join('');
  svg += `<path d="M${X0 - 4} ${yB} H${X1 + 6} M${X0 - 4} ${yM} H${X1 + 6}" stroke="${INK}" stroke-dasharray="4 3"/>`;
  // 括號旁只放段名，基線對齊括號中點；每段做什麼列在剖面下方（審查意見：原本三組字依序往下排，對不到各自的括號）
  const segs = [['beol', 'beolDoes', 34, yB, BLUE], ['mol', 'molDoes', yB, yM, TEAL], ['feol', 'feolDoes', yM, yS + 30, PINK]];
  segs.forEach(([name, , y1, y2, color]) => {
    svg += `<path d="M${X1 + 10} ${y1 + 2} h4 V${y2 - 2} h-4" fill="none" stroke="${color}" stroke-width="1.6"/>` + t(X1 + 20, (y1 + y2) / 2 + 4, L(name), 12, color, 'start', 700);
  });
  let ny = yS + 30 + 22;
  segs.forEach(([name, does, , , color]) => {
    const body = para(394, ny, L(does), 228, 10.5, INK_2, 'start');
    svg += t(352, ny, L(name), 11, color, 'start', 700) + body.svg;
    ny += body.height + 4;
  });
  ny += 8;
  svg += `<rect x="352" y="${ny - 9}" width="10" height="10" fill="${W_PLUG}" stroke="${INK_2}"/>` + t(366, ny, L('contact'), 10.5, INK_2, 'start')
    + `<rect x="440" y="${ny - 9}" width="10" height="10" fill="${COPPER}" stroke="${RED}"/>` + t(454, ny, L('metalLayer'), 10.5, INK_2, 'start');
  const varies = para(352, ny + 20, L('varies'), 270, 10.5, INK_2, 'start');
  const inside = para(352, ny + 22 + varies.height, en ? `${L('insideFab')}, ${L('differ')}` : `${L('insideFab')}，${L('differ')}`, 270, 10.5, MUTED, 'start');
  svg += varies.svg + inside.svg;
  return { svg, height: Math.ceil(Math.max(leftBottom, ny + 22 + varies.height + inside.height) + 6) };
}

// ch11 MOL：取代四步方框，四步標題與註記照搬，以 A–D 標順序。底圖是 FEOL 圖最後一步的 NMOS 半邊（P 井、淺溝槽隔離、源汲極、閘極、Spacer、矽化物）。
// B 三個孔：兩個落在 Spacer 外側的源汲極矽化物上、一個落在閘極頂，都不碰 Spacer；C 鎢整片覆蓋並填滿三孔；D 表面的鎢磨掉，柱頂與絕緣層齊平（技術審查修正）
function molSteps(spec, en, kit) {
  const { L, t, para, arrow, mark, lead } = tools(spec, en, kit);
  const w = 140, gap = 16, xs = [0, 1, 2, 3].map(i => 16 + i * (w + gap));
  const hp = [0, 1, 2, 3].map(i => {
    const h = para(0, 0, L(`s${i}`), w - 34, 11, INK, 'start', 700), n = spec.labels.some(l => l.key === `n${i}`) ? para(0, 0, L(`n${i}`), w - 16, 10) : { height: 0 };
    return h.height + n.height;
  });
  const hh = Math.max(...hp) + 10, s = 16 + hh + 82;
  const holes = [34, 70, 106];
  let svg = '';
  xs.forEach((x, i) => {
    svg += card(x, 12, w, s + 46 - 12, '#ffffff', LINE) + mark(x + 16, 30, 'ABCD'[i]);
    const h = para(x + 30, 34, L(`s${i}`), w - 34, 11, INK, 'start', 700);
    svg += h.svg;
    if (spec.labels.some(l => l.key === `n${i}`)) svg += para(x + w / 2, 34 + h.height + 2, L(`n${i}`), w - 16, 10, INK_2).svg;
    // 矽、P 井、淺溝槽隔離、源汲極
    svg += `<rect x="${x + 6}" y="${s}" width="128" height="38" fill="${PINK_L}" stroke="${INK_2}"/>`
      + [[18, 32], [90, 32]].map(([d, sw]) => `<rect x="${x + d}" y="${s}" width="${sw}" height="10" fill="${DOPED_N}" stroke="${DOPED_N_LINE}" stroke-width=".7"/>`).join('')
      + [50, 84].map(d => `<rect x="${x + d}" y="${s}" width="6" height="4" fill="${DOPED_N}" stroke="${DOPED_N_LINE}" stroke-width=".6"/>`).join('')
      + [6, 122].map(d => `<rect x="${x + d}" y="${s}" width="12" height="22" fill="${OXIDE}" stroke="${OXIDE_LINE}"/>`).join('');
    // 絕緣層（A 起）先畫，閘極與 Spacer 嵌在裡面
    svg += `<rect x="${x + 6}" y="${s - 48}" width="128" height="48" fill="${DIEL_C}" stroke="${INK_2}" stroke-width=".8"/>`;
    svg += `<rect x="${x + 56}" y="${s - 2}" width="28" height="2" fill="${OXIDE}" stroke="${OXIDE_LINE}" stroke-width=".5"/><rect x="${x + 56}" y="${s - 18}" width="28" height="16" fill="${METAL_GATE}" stroke="${INK}"/>`
      + [50, 84].map(d => `<rect x="${x + d}" y="${s - 18}" width="6" height="18" fill="${SPACER_C}" stroke="${INK_2}" stroke-width=".6"/>`).join('')
      + [[18, 32], [90, 32]].map(([d, sw]) => `<rect x="${x + d}" y="${s - 2}" width="${sw}" height="2" fill="${SILICIDE}"/>`).join('') + `<rect x="${x + 56}" y="${s - 20}" width="28" height="2" fill="${SILICIDE}"/>`;
    // 孔：源汲極的孔到矽化物頂、閘極的孔到閘極頂的矽化物
    if (i >= 1) svg += holes.map(d => `<rect x="${x + d - 4}" y="${s - 48}" width="8" height="${d === 70 ? 28 : 46}" fill="${i === 1 ? '#ffffff' : W_PLUG}" stroke="${INK_2}" stroke-width=".6"/>`).join('');
    if (i === 2) svg += `<rect x="${x + 6}" y="${s - 56}" width="128" height="8" fill="${W_PLUG}" stroke="${INK_2}" stroke-width=".6"/>`;
    if (i === 1) svg += [['src', 34], ['gate', 70], ['drn', 106]].map(([k, d]) => t(x + d, s - 54, L(k), 9.5, INK_2)).join('');
    if (i === 3) svg += holes.map(d => lead(x + 70, s - 62, x + d, s - 49)).join('') + t(x + 70, s - 66, L('socket'), 11, TEAL, 'middle', 700);
    if (i < 3) svg += arrow(x + w + 2, s - 20, x + w + gap - 2, s - 20, TEAL, 1.5);
  });
  // 圖例
  const ky = s + 62;
  svg += `<rect x="20" y="${ky - 10}" width="12" height="12" fill="${DIEL_C}" stroke="${INK_2}"/>` + t(36, ky, L('insul'), 10.5, INK_2, 'start')
    + `<rect x="${44 + textW(L('insul'), 10.5)}" y="${ky - 10}" width="12" height="12" fill="${W_PLUG}" stroke="${INK_2}"/>` + t(60 + textW(L('insul'), 10.5), ky, L('w'), 10.5, INK_2, 'start');
  return { svg, height: ky + 10 };
}

// ch11 BEOL：取代四步方框，四步與兩句註記照搬，以 A–D 標順序。左邊剖面是越往上越粗的多層銅導線與導通孔，最上面是另一種金屬的焊墊（不標材料），
// 保護層蓋住焊墊邊緣、只在中央開口；D 的箭頭指向測試探針的小圖，封裝打線的小圖另放下方、不接箭頭，兩張小圖都標「之後」（技術審查修正）
function beolSteps(spec, en, kit) {
  const { L, t, para, arrow, mark, lead } = tools(spec, en, kit);
  const X0 = 16, X1 = 236, o = 20;
  // 剖面整個往下移 o，上方留給 C 的標籤
  let cs = `<rect x="${X0}" y="92" width="${X1 - X0}" height="128" fill="${DIEL_C}" stroke="${INK_2}" stroke-width=".8"/>`;
  const row = (y, h, w, xs) => ({ y, h, w, xs });
  const k = (n, a0, p) => Array.from({ length: n }, (_, i) => a0 + i * p);
  cs += wireStack([row(212, 6, 8, k(13, 22, 16)), row(196, 6, 8, k(13, 22, 16)), row(174, 10, 16, k(7, 18, 32)), row(152, 10, 16, k(7, 18, 32)), row(124, 16, 40, [30, 102, 170]), row(100, 20, 120, [60])], [3, 5, 6, 12, 18], [2, 1, 2, 1, 1]).svg;
  // 元件層：鎢接觸窗落在矽上，閘極在兩根接觸窗之間
  cs += `<rect x="${X0}" y="234" width="${X1 - X0}" height="18" fill="${SI}" stroke="${INK_2}"/>` + `<rect x="${X0}" y="220" width="${X1 - X0}" height="14" fill="${DIEL_C}" stroke="${INK_2}" stroke-width=".8"/>`
    + k(13, 26, 16).map(c => `<rect x="${c - 1.5}" y="218" width="3" height="16" fill="${W_PLUG}" stroke="${INK_2}" stroke-width=".4"/>`).join('')
    + k(6, 34, 32).map(c => `<rect x="${c - 4}" y="228" width="8" height="6" fill="${METAL_GATE}" stroke="${INK}" stroke-width=".7"/>`).join('');
  // 焊墊、與頂層導線相連的導通孔、保護層（蓋住焊墊邊緣，只在中央開口）
  cs += `<rect x="112" y="92" width="16" height="8" fill="${COPPER}" stroke="${RED}" stroke-width=".8"/>`
    + `<rect x="${X0}" y="68" width="${X1 - X0}" height="24" fill="${PASSIV}" stroke="${VIOLET}"/><rect x="70" y="80" width="100" height="12" fill="${AL}" stroke="${INK_2}"/>`
    + `<rect x="94" y="67" width="52" height="13" fill="#ffffff"/><path d="M94 67 V80 H146 V67" fill="none" stroke="${VIOLET}"/>`;
  let svg = `<g transform="translate(0 ${o})">${cs}</g>`;
  // C：放在剖面上方，引線指到開口
  const ch = para(38, 30, L('s2'), 164, 11, INK, 'start', 700), cn = para(38, 30 + ch.height + 1, L('n2'), 164, 10, INK_2, 'start');
  svg += mark(24, 26, 'C') + ch.svg + cn.svg + lead(110, 30 + ch.height + cn.height - 4, 120, 70 + o);
  // 右邊的步驟標籤
  const LX = 262, NW = 154;
  const item = (letter, key, note, y, from) => {
    const h = para(LX + 14, y, L(key), NW - 14, 11, INK, 'start', 700);
    let out = mark(LX, y - 4, letter) + h.svg;
    if (note) out += para(LX + 14, y + h.height + 1, L(note), NW - 14, 10, INK_2, 'start').svg;
    return out + (from ? lead(...from, LX - 11, y - 4) : '');
  };
  svg += item('B', 's1', null, 104, [228, 76 + o]);
  svg += lead(170, 88 + o, LX - 4, 136) + t(LX, 140, L('pad'), 11, INK, 'start', 700);
  svg += item('A', 's0', 'n0', 176, [228, 158 + o]);
  // D：晶圓離開晶圓廠，箭頭指向測試探針
  svg += mark(LX, 26, 'D') + t(LX + 14, 30, L('s3'), 11, INK, 'start', 700) + `<path d="M222 ${66 + o} V44 H${LX - 14}" fill="none" stroke="${TEAL}" stroke-width="1.6"/>` + arrow(LX - 14, 44, 438, 44, TEAL, 1.6);
  // 小圖：兩張都是之後才發生的事；探針小圖接在 D 的箭頭後面，打線小圖另放下方、不接箭頭
  const ix = 440, iw = 184;
  const later = (x, y) => `<rect x="${x}" y="${y}" width="${textW(L('later'), 10) + 14}" height="16" rx="8" fill="${AMBER_XL}" stroke="${AMBER}"/>` + t(x + 7, y + 12, L('later'), 10, AMBER, 'start', 700);
  const padArt = (x, y) => `<rect x="${x}" y="${y}" width="${iw - 40}" height="16" fill="${DIEL_C}" stroke="${INK_2}" stroke-width=".7"/><rect x="${x + 30}" y="${y - 8}" width="${iw - 100}" height="8" fill="${AL}" stroke="${INK_2}"/>`
    + `<path d="M${x} ${y - 12} H${x + 42} V${y - 4} H${x + 30} V${y}" fill="${PASSIV}" stroke="${VIOLET}"/><path d="M${x + iw - 40} ${y - 12} H${x + iw - 82} V${y - 4} H${x + iw - 70} V${y}" fill="${PASSIV}" stroke="${VIOLET}"/>`;
  const p1 = 16, p1h = 116;
  const n3 = para(ix + 12, p1 + 58, L('n3'), iw - 24, 10, INK_2, 'start');
  svg += card(ix, p1, iw, p1h, '#ffffff', LINE) + later(ix + 10, p1 + 10) + t(ix + 12, p1 + 44, L('probe'), 11.5, INK, 'start', 700) + n3.svg
    + padArt(ix + 20, p1 + p1h - 22)
    + `<path d="M${ix + iw - 12} ${p1 + 34} L${ix + 96} ${p1 + p1h - 30}" stroke="${INK_2}" stroke-width="2"/><rect x="${ix + iw - 30}" y="${p1 + 24}" width="22" height="12" fill="#e2e8f0" stroke="${INK_2}"/>`;
  const p2 = p1 + p1h + 16, p2h = 104;
  svg += card(ix, p2, iw, p2h, '#ffffff', LINE) + later(ix + 10, p2 + 10) + t(ix + 12, p2 + 44, L('bond'), 11.5, INK, 'start', 700)
    + padArt(ix + 20, p2 + p2h - 14)
    + `<ellipse cx="${ix + 92}" cy="${p2 + p2h - 26}" rx="9" ry="5" fill="#fde68a" stroke="${AMBER}"/><path d="M${ix + 92} ${p2 + p2h - 30} C ${ix + 96} ${p2 + 30}, ${ix + 150} ${p2 + 30}, ${ix + 172} ${p2 + 56}" fill="none" stroke="${AMBER}" stroke-width="1.8"/>`;
  return { svg, height: Math.max(252 + o + 6, p2 + p2h + 8) };
}

// ch11 光罩層數：上半是晶圓廠的俯視示意，一輪「沉積、微影、蝕刻、清洗、量測」，量測後回到沉積再做下一層；所有回圈都經過微影區入口，
// 匯成一條粗線「重複進入」。右邊放大瓶頸機台的入口：剛投片與快完成的兩隊晶圓盒搶同一批機台，在機台前大量堆積。
// 下半照搬比較方框：兩個光罩層數不同的產品各畫成一條由等長小格組成的長條（格數不標），每格是一層光罩；兩條各有一格放大，大小相同。不放數字（技術審查修正）
function maskCount(spec, en, kit) {
  const { L, t, para, arrow } = tools(spec, en, kit);
  let svg = '';
  const boxes = [['dep', 24, 52], ['litho', 104, 96], ['etch', 214, 52], ['clean', 278, 52], ['meas', 342, 52]];
  const by = 56, bh = 42;
  boxes.forEach(([key, x, w]) => {
    const hot = key === 'litho';
    svg += `<rect x="${x}" y="${by}" width="${w}" height="${bh}" rx="5" fill="${hot ? AMBER_XL : '#ffffff'}" stroke="${hot ? AMBER : INK_2}" stroke-width="${hot ? 2.6 : 1}"/>`
      + t(x + w / 2, hot ? by + 18 : by + 25, L(key), 11, INK, 'middle', 700) + (hot ? t(x + w / 2, by + 33, L('neck'), 9.5, AMBER, 'middle', 700) : '');
  });
  // 每一層光罩都繞一圈；四條回圈只是代表「很多次」，不代表次數
  [0, 1, 2, 3].forEach(i => {
    svg += `<path d="M${352 + i * 9} ${by + bh} V${by + bh + 10 + i * 8} H${50 - i * 6} V${by + bh}" fill="none" stroke="${TEAL}" stroke-opacity="${0.5 + i * 0.15}" stroke-width="1.2"/>` + thinArrow(50 - i * 6, by + bh + 6, 50 - i * 6, by + bh + 1, TEAL, 1.2);
  });
  svg += `<path d="M76 ${by + 21} H90" stroke="${AMBER}" stroke-width="5"/><path d="M89 ${by + 13} L103 ${by + 21} L89 ${by + 29} Z" fill="${AMBER}"/>` + t(89, by - 8, L('re'), 10.5, AMBER, 'middle', 700);
  [[200, 214], [266, 278], [330, 342]].forEach(([a, b]) => { svg += arrow(a, by + 21, b, by + 21, TEAL, 1.3); });
  svg += para(208, by + bh + 52, L('back'), 360, 10.5, TEAL, 'middle', 600).svg;
  // 右：瓶頸機台的入口
  const cx = 416, cw = 208, cy = 16, ch = 186;
  svg += card(cx, cy, cw, ch, '#ffffff', AMBER) + t(cx + cw / 2, cy + 20, L('neck'), 11.5, AMBER, 'middle', 800);
  const foup = (x, y, c, s) => `<rect x="${x}" y="${y}" width="16" height="11" rx="2" fill="${c}" stroke="${s}" stroke-width=".8"/><path d="M${x + 5} ${y} v-2 h6 v2" fill="none" stroke="${s}" stroke-width=".8"/>`;
  const pile = (y0, c, s, cols) => cols.map((n, i) => Array.from({ length: n }, (_, j) => foup(cx + 14 + i * 20, y0 - j * 14, c, s)).join('')).join('');
  const tx = cx + cw - 68;
  svg += `<rect x="${tx}" y="${cy + 70}" width="60" height="56" rx="5" fill="${AMBER_XL}" stroke="${AMBER}" stroke-width="2.6"/>` + t(tx + 30, cy + 102, L('litho'), 9.5, INK, 'middle', 700);
  svg += t(cx + 14, cy + 42, L('newW'), 10.5, BLUE, 'start', 700) + pile(cy + 80, BLUE_L, BLUE, [3, 2, 3, 2, 1]);
  svg += pile(cy + 146, AMBER_L, AMBER, [2, 3, 2, 3, 1]) + t(cx + 14, cy + 174, L('oldW'), 10.5, AMBER, 'start', 700);
  svg += `<path d="M${cx + 116} ${cy + 86} C ${tx - 16} ${cy + 86}, ${tx - 16} ${cy + 94}, ${tx - 4} ${cy + 94}" fill="none" stroke="${BLUE}" stroke-width="1.4"/><path d="M${cx + 116} ${cy + 140} C ${tx - 16} ${cy + 140}, ${tx - 16} ${cy + 102}, ${tx - 4} ${cy + 102}" fill="none" stroke="${AMBER}" stroke-width="1.4"/>`
    + thinArrow(tx - 8, cy + 94, tx - 1, cy + 94, BLUE, 1.4) + thinArrow(tx - 8, cy + 102, tx - 1, cy + 102, AMBER, 1.4);
  svg += para(cx + cw - 8, cy + 142, L('fight'), 84, 10, RED, 'end', 700).svg;
  svg += t(cx + 64, cy + 106, L('pile'), 10, RED, 'middle', 700);
  // 下半：兩個光罩層數不同的產品
  const ly = cy + ch + 26;
  svg += t(16, ly, L('two'), 12, INK, 'start', 800);
  const cell = 20, bars = [[6, '#e2e8f0', MUTED], [10, TEAL_L, TEAL]];
  bars.forEach(([n, c, s], i) => {
    const y = ly + 14 + i * 26;
    svg += Array.from({ length: n }, (_, j) => `<rect x="${24 + j * cell}" y="${y}" width="${cell}" height="16" fill="${c}" stroke="${s}" stroke-width=".8"/>`).join('')
      + `<path d="M${24 + n * cell} ${y - 3} v22" stroke="${INK_2}" stroke-dasharray="2 2"/>`;
  });
  // 左欄：只看總天數；右欄：每層光罩幾天（兩條各取一格放大，大小相同）
  const c1 = ly + 92, c2x = 330;
  const col = (x, y, title, items, mk) => {
    let out = t(x, y, L(title), 11.5, INK, 'start', 700), yy = y + 18;
    items.forEach((key, j) => {
      const p = para(x + 16, yy, L(key), 270, 10.5, INK_2, 'start');
      out += (mk[j] ? mk[j](x + 6, yy - 4) : `<circle cx="${x + 6}" cy="${yy - 4}" r="2.5" fill="${MUTED}"/>`) + p.svg;
      yy += p.height + 4;
    });
    return { svg: out, bottom: yy };
  };
  const left = col(16, c1, 't1', ['i1a', 'i1b'], [null, (x, y) => xmark(x, y, 3.5)]);
  // 放大：兩條各取最後一格，放大成同樣大小、上下對齊，左右兩條虛線標出寬度相同
  const zx = 344, zw = 40, zh = 32, za = ly + 4, zb = ly + 42;
  bars.forEach(([n, c, st], i) => {
    const y = ly + 14 + i * 26, x2 = 24 + n * cell, zy = i ? zb : za;
    svg += `<rect x="${x2 - cell}" y="${y}" width="${cell}" height="16" fill="none" stroke="${st}" stroke-width="2"/>`
      + `<path d="M${x2} ${y} L${zx} ${zy} M${x2} ${y + 16} L${zx} ${zy + zh}" fill="none" stroke="${st}" stroke-dasharray="3 2"/>`
      + `<rect x="${zx}" y="${zy}" width="${zw}" height="${zh}" fill="${c}" stroke="${st}" stroke-width="1.4"/>`;
  });
  svg += `<path d="M${zx} ${za - 3} V${zb + zh + 3} M${zx + zw} ${za - 3} V${zb + zh + 3}" stroke="${INK_2}" stroke-dasharray="1.5 2"/>`;
  const right = col(c2x, c1, 't2', ['i2a', 'i2b', 'i2c'], [null, null, (x, y) => tick(x + 1, y, 0.8)]);
  svg += left.svg + right.svg;
  return { svg, height: Math.ceil(Math.max(left.bottom, right.bottom) + 2) };
}

// ch11 跨層熱預算：取代四步流程，段名照搬。線性 °C 縱軸只在軸頂標「°C」；四根浮動區間條：FEOL 600–1050°C、MOL 400–550°C，
// BEOL 頂邊是 400°C 的實線、往下淡出，背面頂邊是 350–400°C 的漸層、往下淡出；400°C 的淡水平線貫穿 MOL 底與 BEOL 頂，
// 虛線階梯連接四段的上限。溫區名稱放在段名下方。不放產品名稱（技術審查修正）
function tierThermal(spec, en, kit) {
  const { L, t, para } = tools(spec, en, kit);
  const AX = 58, Y = v => 262 - (v - 200) / 900 * 222, cw = 128, cs = [0, 1, 2, 3].map(i => 84 + i * 138), bw = 64;
  let svg = `<defs><linearGradient id="tt-fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${TEAL}" stop-opacity=".75"/><stop offset="1" stop-color="${TEAL}" stop-opacity="0"/></linearGradient>`
    + `<linearGradient id="tt-fade2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${BLUE}" stop-opacity=".15"/><stop offset=".25" stop-color="${BLUE}" stop-opacity=".7"/><stop offset="1" stop-color="${BLUE}" stop-opacity="0"/></linearGradient></defs>`;
  svg += `<path d="M${AX} ${Y(200)} V${Y(1100)}" stroke="${INK_2}" stroke-width="1.2"/><path d="M${AX - 4} ${Y(1100) + 6} L${AX} ${Y(1100)} L${AX + 4} ${Y(1100) + 6}" fill="none" stroke="${INK_2}" stroke-width="1.2"/>`
    + t(AX - 8, Y(1100) + 10, L('deg'), 11, INK_2, 'end', 700) + `<path d="M${AX} ${Y(200)} H624" stroke="${INK_2}"/>`;
  svg += `<path d="M${AX} ${Y(400)} H624" stroke="${MUTED}" stroke-opacity=".5"/>`;
  const cx = i => cs[i] + cw / 2;
  // 四根區間條
  svg += `<rect x="${cx(0) - bw / 2}" y="${Y(1050)}" width="${bw}" height="${Y(600) - Y(1050)}" rx="3" fill="${HOT}" fill-opacity=".8" stroke="${RED}"/>`
    + `<rect x="${cx(1) - bw / 2}" y="${Y(550)}" width="${bw}" height="${Y(400) - Y(550)}" rx="3" fill="${AMBER_L}" stroke="${AMBER}"/>`
    + `<rect x="${cx(2) - bw / 2}" y="${Y(400)}" width="${bw}" height="${Y(200) - Y(400)}" fill="url(#tt-fade)"/><path d="M${cx(2) - bw / 2} ${Y(400)} h${bw}" stroke="${TEAL}" stroke-width="2.4"/>`
    + `<rect x="${cx(3) - bw / 2}" y="${Y(400)}" width="${bw}" height="${Y(200) - Y(400)}" fill="url(#tt-fade2)"/>`;
  // 虛線階梯：連接四段的上限
  const gx = i => (cx(i) + bw / 2 + cx(i + 1) - bw / 2) / 2;
  svg += `<path d="M${cx(0) + bw / 2} ${Y(1050)} H${gx(0)} V${Y(550)} H${cx(1) - bw / 2} M${cx(1) + bw / 2} ${Y(550)} H${gx(1)} V${Y(400)} H${cx(2) - bw / 2} M${cx(2) + bw / 2} ${Y(400)} H${cx(3) - bw / 2}" fill="none" stroke="${INK_2}" stroke-dasharray="4 3"/>`;
  // 數值與理由：FEOL 放在條的上下，其他段放在條的上方
  svg += t(cx(0), Y(1050) - 8, L('v0'), 12, RED, 'middle', 800) + para(cx(0), Y(600) + 16, L('r0'), cw - 8, 10.5, INK_2).svg;
  const above = (i, vKey, rKey) => {
    const top = i === 1 ? Y(550) : Y(400);
    const r = rKey ? para(0, 0, L(rKey), cw - 8, 10.5) : { height: 0 };
    let out = t(cx(i), top - 8, L(vKey), 12, i === 1 ? AMBER : i === 2 ? TEAL : BLUE, 'middle', 800);
    if (rKey) out += para(cx(i), top - 26 - r.height + 10.5, L(rKey), cw - 8, 10.5, INK_2).svg;
    return out;
  };
  svg += above(1, 'v1', 'r1') + above(2, 'v2', 'r2') + above(3, 'v3', null);
  // 段名與溫區名稱
  let bottom = 0;
  [0, 1, 2, 3].forEach(i => {
    const n = para(cx(i), Y(200) + 18, L(`s${i}`), cw - 6, 11, INK, 'middle', 700);
    const z = para(cx(i), Y(200) + 18 + n.height + 2, L(`z${i}`), cw - 6, 10.5, [RED, AMBER, TEAL, BLUE][i], 'middle', 600);
    svg += n.svg + z.svg;
    bottom = Math.max(bottom, Y(200) + 18 + n.height + 2 + z.height);
  });
  return { svg, height: Math.ceil(bottom + 4) };
}

export const PICTORIALS = { processLoop, molSteps, beolSteps, maskCount, tierThermal };
export { processLoop, molSteps, beolSteps, maskCount, tierThermal };
