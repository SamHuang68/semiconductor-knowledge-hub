// ch11 的段落實物示意圖繪製函式（自 pictorials.js 依章拆出，函式內容未改）；共用配色與工具在 pictorials/shared.js。
// 章節頁經 section-diagrams.js 的 loadSectionDiagrams 只載入本章這一檔。
import {
  INK,
  INK_2,
  MUTED,
  LINE,
  TEAL,
  TEAL_XL,
  BLUE,
  AMBER,
  AMBER_L,
  AMBER_XL,
  PINK,
  PINK_L,
  RED,
  SI,
  LIGHT,
  tools,
  COPPER,
  AL,
  VIOLET,
  W_PLUG,
  OXIDE,
  OXIDE_LINE,
  DOPED_N,
  DOPED_N_LINE,
  DOPED_P,
  DOPED_P_LINE,
  card,
  tick,
  xmark,
  textW,
  HOT,
  DIEL_C,
  PASSIV,
  SPACER_C,
  SILICIDE,
  wireStack
} from './shared.js';
import { MAT, box, shape, dot, oval, line, go, good, ring, heat, axes, plot, foup, disc, SLATE, WARM, VIOLET as SCENE_VIOLET } from './scenes.js';

const [GATE, GATE_LINE] = MAT.gate; // 4.9.0：閘極和圖 11.2、模型同色；原本的深色和頂面的矽化物分不開


// ch11 一個反覆出現的循環：左邊五步順時針排成一圈，每格都是同一個位置的剖面——蝕刻開出的開口，到去光阻、量測時都還在；
// 蝕刻與佈植拆成兩格（佈植的離子在開口處進到矽裡，其他地方停在光阻內，技術審查修正）。
// 右邊是 FEOL、MOL、BEOL 在晶片剖面中的位置（STI 比源汲極接面深，接觸窗用鎢）；4.9.0：絕緣層由矽面一路填到最上層銅線之間，不再浮在電晶體上方
function processLoop(spec, en, kit) {
  const { L, t, para, arrow } = tools(spec, en, kit);
  let svg = t(170, 18, L('sameLoop'), 13, INK, 'middle', 800);
  const w = 140, k = w / 150, th = 84, hh = 53, cols = [16, 184];
  // 剖面：矽在 y = 64 以下，薄膜 50–64，光阻 38–50；開口固定在 60–90
  const si = box('si', 10, 64, 130, 18), split = (m, y, h) => box(m, 10, y, 50, h, 0, 1.1) + box(m, 90, y, 50, h, 0, 1.1);
  const pane = (x, y, h, art, up = 0) => box(['#f1f5f9', LINE], x, y, w, h, 7, 1) + `<g transform="translate(${x} ${y - up * k}) scale(${k.toFixed(4)})">${art}</g>`;
  const label = (key, x, y) => para(x + w / 2, y + 15, L(key), w + 6, 12, INK, 'middle', 700);
  const step = {
    deposit: si + box('ox', 10, 50, 130, 14) + [[24, 14], [52, 24], [78, 12], [104, 22], [126, 13]].map(([x, y]) => dot('ox', x, y, 4)).join('') + [38, 91].map(x => go(x, 24, x, 45, TEAL, 1.9)).join(''),
    litho: si + box('ox', 10, 50, 130, 14) + box('res', 10, 38, 130, 12) + [[10, 50], [90, 50]].map(([x, mw]) => box('dark', x, 9, mw, 6)).join('') + '<path d="M60 15H90V50H60Z" fill="#a78bfa" opacity=".4"/>' + [68, 82].map(x => go(x, 5, x, 36, SCENE_VIOLET, 1.8)).join(''),
    etch: si + split('ox', 50, 14) + split('res', 38, 12) + [67, 75, 83].map(x => go(x, 33, x, 61, SCENE_VIOLET, 1.8)).join(''),
    implant: si + box('dopN', 60, 64, 30, 9, 2, 1) + split('res', 44, 20) + [20, 34, 48, 102, 116, 130].map(x => go(x, 34, x, 53, SCENE_VIOLET, 1.5)).join('') + [67, 75, 83].map(x => go(x, 34, x, 70, SCENE_VIOLET, 1.5)).join(''),
    strip: si + split('ox', 50, 14) + shape('steel', 'M65 4h20l-5 11h-10z', 1) + '<path d="M70 15h10l20 24c12 4 26 3 40 4v7H90v14H60V50H10v-7c14 -1 28 0 40 -4z" fill="#a5dff0" opacity=".7"/>' + [[30, 34, -9], [120, 33, 9]].map(([x, y, d]) => box('res', x - 6, y - 4, 12, 7, 1, 1) + go(x + d, y - 6, x + d * 2.4, y - 16, TEAL, 1.7)).join(''),
    measure: si + split('ox', 50, 14) + shape('steel', 'M62 3h26v12l-7 9H69l-7 -9z', 1.2) + line('M75 25V62', BLUE, 1.8, '3 3') + line('M60 48V34M90 48V34', INK, 1.4) + go(75, 39, 61, 39, INK, 1.4) + go(75, 39, 89, 39, INK, 1.4)
  };
  const y1 = 30, la = label('deposit', cols[0], y1 + th), lb = label('litho', cols[1], y1 + th), t1 = Math.max(la.height, lb.height) + 4;
  const y2 = y1 + th + t1 + 22, lc = label('etchImplant', cols[1], y2 + hh * 2 + 4), b2 = y2 + hh * 2 + 4 + lc.height + 4;
  const y3 = b2 + 22, ld = label('strip', cols[1], y3 + th), le = label('measure', cols[0], y3 + th);
  svg += pane(cols[0], y1, th, step.deposit) + la.svg + pane(cols[1], y1, th, step.litho) + lb.svg + pane(cols[1], y2, hh, step.etch, 28) + pane(cols[1], y2 + hh + 4, hh, step.implant, 28) + lc.svg + pane(cols[1], y3, th, step.strip) + ld.svg + pane(cols[0], y3, th, step.measure) + le.svg;
  const cx = cols[1] + w / 2, bx = 32;
  svg += go(cols[0] + w + 3, y1 + th / 2, cols[1] - 3, y1 + th / 2, TEAL, 2.2) + go(cx, y1 + th + t1 + 2, cx, y2 - 3, TEAL, 2.2) + go(cx, b2 + 2, cx, y3 - 3, TEAL, 2.2) + go(cols[1] - 3, y3 + th / 2, cols[0] + w + 3, y3 + th / 2, TEAL, 2.2) + go(bx, y3 - 4, bx, y1 + th + la.height + 10, TEAL, 2.2);
  // 圈內：每做一次微影就用一片光罩，稱為一個光罩層
  const one = para(0, 0, L('oneMask'), 118, 11), my = (y1 + th + la.height + y3) / 2 - (56 + 20 + one.height) / 2 + 2, mx = 106;
  svg += box('dark', mx - 28, my, 56, 50, 3) + box('glass', mx - 19, my + 8, 38, 34) + [[-13, 13, 26, 5], [-13, 23, 9, 13], [1, 23, 12, 5], [1, 32, 12, 4]].map(([dx, dy, bw2, bh2]) => box('dark', mx + dx, my + dy, bw2, bh2, 0, 0.6)).join('')
    + t(mx, my + 68, L('maskLayer'), 12.5, INK, 'middle', 800) + para(mx, my + 84, L('oneMask'), 118, 11, INK_2).svg;
  const leftBottom = y3 + th + Math.max(ld.height, le.height);
  // 右：FEOL、MOL、BEOL 剖面。接觸窗往上接到第一層金屬；分界用虛線，不畫成硬切
  const X0 = 352, X1 = 478, yB = 146, yM = 186, yS = 196;
  svg += `<rect x="${X0}" y="34" width="${X1 - X0}" height="${yS - 34}" fill="${DIEL_C}" stroke="${OXIDE_LINE}"/>`
    + `<rect x="${X0}" y="${yS}" width="${X1 - X0}" height="30" fill="${SI}" stroke="${INK_2}"/>`
    + [X0, 411, X1 - 8].map(x => `<rect x="${x}" y="${yS}" width="8" height="16" fill="${OXIDE}" stroke="${OXIDE_LINE}"/>`).join('');
  // 兩個電晶體：左 NMOS（N 型源汲極）、右 PMOS（P 型源汲極），接面比 STI 淺；鎢接觸窗落在源汲極與閘極上，第一層金屬就在接觸窗正上方
  const plugs = [];
  [[381, DOPED_N, DOPED_N_LINE], [441, DOPED_P, DOPED_P_LINE]].forEach(([gx, f, s]) => {
    svg += `<rect x="${gx - 14}" y="${yS}" width="9" height="6" fill="${f}" stroke="${s}" stroke-width=".8"/><rect x="${gx + 5}" y="${yS}" width="9" height="6" fill="${f}" stroke="${s}" stroke-width=".8"/>`
      + `<rect x="${gx - 5}" y="${yS - 10}" width="10" height="10" fill="${GATE}" stroke="${GATE_LINE}"/>`;
    [[gx - 10, yS], [gx, yS - 10], [gx + 9, yS]].forEach(([x, yb]) => { plugs.push(x); svg += `<rect x="${x - 2.5}" y="${yB}" width="5" height="${yb - yB}" fill="${W_PLUG}" stroke="${INK_2}" stroke-width=".6"/>`; });
  });
  svg += plugs.map(x => `<rect x="${x - 4}" y="${yB - 7}" width="8" height="7" fill="${COPPER}" stroke="${RED}" stroke-width=".7"/>`).join('');
  // 多層金屬：越往上越粗，導通孔相連
  [[114, 14, 8, 22], [84, 22, 10, 30], [48, 36, 14, 40]].forEach(([y, mw, h, pitch]) => {
    for (let x = X0 + 6; x + mw <= X1 - 4; x += pitch) svg += `<rect x="${x}" y="${y}" width="${mw}" height="${h}" fill="${COPPER}" stroke="${RED}" stroke-width=".7"/>`;
  });
  svg += [[379, 122, 139], [400, 94, 114], [426, 62, 84]].map(([x, a, b]) => `<rect x="${x}" y="${a}" width="5" height="${b - a}" fill="${COPPER}" stroke="${RED}" stroke-width=".6"/>`).join('');
  svg += `<path d="M${X0 - 4} ${yB} H${X1 + 6} M${X0 - 4} ${yM} H${X1 + 6}" stroke="${INK}" stroke-dasharray="4 3"/>`;
  // 括號旁只放段名，基線對齊括號中點；每段做什麼列在剖面下方（審查意見：原本三組字依序往下排，對不到各自的括號）
  const segs = [['beol', 'beolDoes', 34, yB, BLUE], ['mol', 'molDoes', yB, yM, TEAL], ['feol', 'feolDoes', yM, yS + 30, PINK]];
  segs.forEach(([name, , a, b, color]) => {
    svg += `<path d="M${X1 + 10} ${a + 2} h4 V${b - 2} h-4" fill="none" stroke="${color}" stroke-width="1.6"/>` + t(X1 + 20, (a + b) / 2 + 4, L(name), 13, color, 'start', 800);
  });
  let ny = yS + 30 + 26;
  segs.forEach(([name, does, , , color]) => {
    const body = para(398, ny, L(does), 224, 11.5, INK_2, 'start');
    svg += t(352, ny, L(name), 11.5, color, 'start', 800) + body.svg;
    ny += body.height + 7;
  });
  ny += 10;
  svg += `<rect x="352" y="${ny - 10}" width="12" height="12" fill="${W_PLUG}" stroke="${INK_2}"/>` + t(370, ny, L('contact'), 11.5, INK_2, 'start')
    + `<rect x="446" y="${ny - 10}" width="12" height="12" fill="${COPPER}" stroke="${RED}"/>` + t(464, ny, L('metalLayer'), 11.5, INK_2, 'start');
  const varies = para(352, ny + 26, L('varies'), 270, 11, INK_2, 'start');
  const inside = para(352, ny + 32 + varies.height, en ? `${L('insideFab')}, ${L('differ')}` : `${L('insideFab')}，${L('differ')}`, 270, 11, INK_2, 'start');
  svg += varies.svg + inside.svg;
  return { svg, height: Math.ceil(Math.max(leftBottom, ny + 32 + varies.height + inside.height) + 8) };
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
    svg += `<rect x="${x + 56}" y="${s - 2}" width="28" height="2" fill="${OXIDE}" stroke="${OXIDE_LINE}" stroke-width=".5"/><rect x="${x + 56}" y="${s - 18}" width="28" height="16" fill="${GATE}" stroke="${GATE_LINE}"/>`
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
    + k(6, 34, 32).map(c => `<rect x="${c - 4}" y="228" width="8" height="6" fill="${GATE}" stroke="${GATE_LINE}" stroke-width=".7"/>`).join('');
  // 焊墊、與頂層導線相連的導通孔、保護層（蓋住焊墊邊緣，只在中央開口）；焊墊夠厚，名稱直接寫在上面，不用拉線穿過各層
  const padOpen = (x, y, w, padW, padH, passH, openW) => { // y 是絕緣層頂面；放大圖與主剖面用同一個畫法
    const c = x + w / 2, side = d => `M${c + d * w / 2} ${y - passH}H${c + d * openW / 2}V${y - padH}H${c + d * padW / 2}V${y}H${c + d * w / 2}Z`;
    return `<rect x="${c - padW / 2}" y="${y - padH}" width="${padW}" height="${padH}" fill="${AL}" stroke="${INK_2}"/><path d="${side(-1)}${side(1)}" fill="${PASSIV}" stroke="${VIOLET}"/>`;
  };
  cs += `<rect x="112" y="92" width="16" height="8" fill="${COPPER}" stroke="${RED}" stroke-width=".8"/>` + padOpen(X0, 92, X1 - X0, 104, 16, 28, 72);
  let svg = `<g transform="translate(0 ${o})">${cs}</g>` + t(126, 88 + o, L('pad'), 11, INK, 'middle', 700);
  // C：放在剖面上方，引線指到開口
  const ch = para(38, 28, L('s2'), 164, 11, INK, 'start', 700), cn = para(38, 28 + ch.height + 1, L('n2'), 164, 11, INK_2, 'start');
  svg += mark(24, 24, 'C') + ch.svg + cn.svg + lead(126, 28 + ch.height + cn.height - 7, 126, 73 + o);
  // 右邊的步驟標籤：緊靠剖面，手機上整組（剖面加 A、B、C）放得進一欄
  const LX = 255, NW = 92;
  const item = (letter, key, note, y, from) => {
    const h = para(LX + 13, y, L(key), NW, 11, INK, 'start', 700);
    let out = mark(LX, y - 4, letter) + h.svg;
    if (note) out += para(LX + 13, y + h.height + 1, L(note), NW, 11, INK_2, 'start').svg;
    return out + (from ? lead(...from, LX - 11, y - 4) : '');
  };
  svg += item('B', 's1', null, 82 + o, [230, 78 + o]) + item('A', 's0', 'n0', 162 + o, [230, 158 + o]);
  // D：晶圓離開晶圓廠，長箭頭指向測試探針（手機改用直排的向下箭頭）
  const ix = 396, iw = 228, p1 = 40, ph = 122;
  svg += mark(ix + 10, 24, 'D') + t(ix + 24, 28, L('s3'), 11, INK, 'start', 700)
    + `<g class="wide-only"><path d="M222 ${62 + o} V24 H${ix - 10}" fill="none" stroke="${TEAL}" stroke-width="1.6"/>` + arrow(ix - 14, 24, ix - 3, 24, TEAL, 1.6) + '</g>';
  // 小圖：兩張都是之後才發生的事，各把開口處放大；探針接在 D 的箭頭後面，打線另放下方、不接箭頭
  const later = (x, y) => `<rect x="${x}" y="${y}" width="${textW(L('later'), 11) + 14}" height="17" rx="8" fill="${AMBER_XL}" stroke="${AMBER}"/>` + t(x + 7, y + 12.5, L('later'), 11, AMBER, 'start', 700);
  const zoomed = y => { // 開口處放大：左右切到卡片邊，厚度比例與主剖面相同
    const base = y + ph - 22;
    return `<rect x="${ix + .5}" y="${base}" width="${iw - 1}" height="14" fill="${DIEL_C}" stroke="${INK_2}" stroke-width=".8"/>` + padOpen(ix + .5, base, iw - 1, 144, 20, 34, 100);
  };
  const cx = ix + iw / 2, top = y => y + ph - 42; // 焊墊頂面
  svg += card(ix, p1, iw, ph, '#ffffff', LINE) + later(ix + 10, p1 + 10) + t(ix + 12, p1 + 44, L('probe'), 12, INK, 'start', 700) + para(ix + 12, p1 + 59, L('n3'), iw - 24, 11, INK_2, 'start').svg
    + zoomed(p1)
    + shape('steel', `M${ix + iw - 22} ${p1 + 26}L${cx + 11} ${top(p1) - 24}L${cx} ${top(p1)}L${cx + 17} ${top(p1) - 20}L${ix + iw - 22} ${p1 + 33}Z`, 1.2) + box('dark', ix + iw - 38, p1 + 18, 38, 20, 2);
  const p2 = p1 + ph + 12, by = top(p2);
  svg += card(ix, p2, iw, ph, '#ffffff', LINE) + later(ix + 10, p2 + 10) + t(ix + 12, p2 + 44, L('bond'), 12, INK, 'start', 700)
    + zoomed(p2)
    // 金屬線：球壓在焊墊上，線從球頂升起，一路接到卡片邊緣外
    + `<path d="M${cx} ${by - 10}C${cx} ${p2 + 26} ${cx + 34} ${p2 + 12} ${cx + 62} ${p2 + 20}S${ix + iw - 16} ${p2 + 44} ${ix + iw} ${p2 + 52}" fill="none" stroke="${AMBER}" stroke-width="3.4"/><path d="M${cx} ${by - 10}C${cx} ${p2 + 26} ${cx + 34} ${p2 + 12} ${cx + 62} ${p2 + 20}S${ix + iw - 16} ${p2 + 44} ${ix + iw} ${p2 + 52}" fill="none" stroke="#fde68a" stroke-width="1.4"/>`
    + `<path d="M${cx - 13} ${by}q-5 -6 3 -9h20q8 3 3 9z" fill="#fde68a" stroke="${AMBER}" stroke-width="1.2"/>`;
  return { svg, height: p2 + ph + 8 };
}

// ch11 光罩層數：上半是同一台曝光機（光源、光罩、鏡頭、晶圓載台），剛投片與快完成的兩隊晶圓盒擠在門口；曝光完繞過蝕刻、清洗、量測、沉積再回來排隊，
// 三條並排的回程線只代表「很多次」，不代表次數。下半是兩個光罩層數不同的產品：每格是一片光罩（格數不標），放在同一條天數軸上比總長，
// 右邊各取一格放大，寬度相同。不放數字（技術審查修正）
function maskCount(spec, en, kit) {
  const { L, t, para, arrow } = tools(spec, en, kit);
  let svg = '';
  // 左：排隊的晶圓盒
  const lot = (x, y, m) => foup(x, y, 0.64, m), NEW = ['#bae6fd', BLUE], OLD = ['#fde68a', AMBER];
  svg += t(26, 22, L('newW'), 12, BLUE, 'start', 700) + [[28, 5], [55, 6]].map(([y, n]) => Array.from({ length: n }, (_, i) => lot(24 + (6 - n + i) * 29, y, NEW)).join('')).join('');
  svg += [[111, 6], [138, 5]].map(([y, n]) => Array.from({ length: n }, (_, i) => lot(24 + (6 - n + i) * 29, y, OLD)).join('')).join('') + t(26, 182, L('oldW'), 12, AMBER, 'start', 700) + t(118, 105, L('pile'), 12.5, RED, 'middle', 800);
  svg += line('M198 70C212 70 210 88 222 88', BLUE, 2) + go(218, 88, 234, 88, BLUE, 2) + line('M198 124C212 124 210 104 222 104', AMBER, 2) + go(218, 104, 234, 104, AMBER, 2);
  // 中：曝光機
  const mx = 237, mw = 118, c = mx + mw / 2;
  svg += box(['#ffffff', AMBER], mx, 12, mw, 152, 8, 2.6) + t(c, 30, L('litho'), 13, INK, 'middle', 800) + t(c, 46, L('neck'), 11.5, AMBER, 'middle', 700)
    + box('dark', c - 14, 53, 28, 10, 2) + `<path d="M${c - 8} 63H${c + 8}L${c + 20} 76H${c - 20}Z" fill="#a78bfa" opacity=".45"/>` + [[-32, 14], [-10, 8], [6, 7], [20, 12]].map(([dx, bw]) => box('dark', c + dx, 76, bw, 4, 0, 0)).join('') + line(`M${c - 34} 82H${c + 34}`, '#3b82f6', 2.6)
    + `<path d="M${c - 20} 84H${c + 20}L${c + 15} 92H${c - 15}Z" fill="#a78bfa" opacity=".45"/>` + box('steel', c - 27, 91, 54, 34, 3) + [98, 108, 118].map((y, i) => `<ellipse cx="${c}" cy="${y}" rx="${20 - i * 3}" ry="3.6" fill="#e6f4fb" stroke="#3b82f6" stroke-width="1.2"/>`).join('')
    + `<path d="M${c - 12} 125H${c + 12}L${c + 4} 139H${c - 4}Z" fill="#a78bfa" opacity=".5"/>` + disc(c, 141, 26, 'si', 3) + box('steel', c - 40, 152, 80, 7, 2);
  const fight = para(c, 180, L('fight'), 150, 11.5, RED, 'middle', 700);
  svg += fight.svg;
  // 右：其餘四站，剖面與第一張循環圖相同
  const base = box('si', 14, 62, 122, 18) + [14, 92].map(x => box('ox', x, 48, 44, 14)).join('');
  const st = {
    etch: base + [14, 92].map(x => box('res', x, 34, 44, 14)).join('') + [66, 75, 84].map(x => go(x, 10, x, 58, SCENE_VIOLET, 2.4)).join(''),
    clean: base + shape('steel', 'M62 4h26l-6 12h-14z', 1.4) + '<path d="M68 16h14l22 20c10 3 20 4 32 4v8H92v14H58V48H14v-8c12 0 22 -1 32 -4z" fill="#a5dff0" opacity=".75"/>',
    meas: base + shape('steel', 'M60 4h30v13l-8 9H68l-8 -9z', 1.4) + line('M75 27V60', BLUE, 2.2, '4 3') + line('M58 46V32M92 46V32M60 38H90', INK, 1.8),
    dep: box('si', 14, 62, 122, 18) + box('ox', 14, 48, 122, 14) + [[34, 14], [75, 10], [116, 16]].map(([x, y]) => dot('ox', x, y, 5, 1.6)).join('') + [34, 75, 116].map(x => go(x, 23, x, 44, TEAL, 2.4)).join('')
  };
  const sw = 100, sh = 60, sx = [394, 524], sy = [12, 104];
  const station = (key, x, y) => box(['#f1f5f9', LINE], x, y, sw, sh, 7, 1) + `<g transform="translate(${x} ${y}) scale(${(sw / 150).toFixed(4)})">${st[key]}</g>` + t(x + sw / 2, y + sh + 14, L(key), 12, INK, 'middle', 700);
  svg += station('etch', sx[0], sy[0]) + station('clean', sx[1], sy[0]) + station('meas', sx[1], sy[1]) + station('dep', sx[0], sy[1]);
  svg += go(mx + mw + 4, 42, sx[0] - 4, 42, TEAL, 2.2) + go(sx[0] + sw + 4, 42, sx[1] - 4, 42, TEAL, 2.2) + go(sx[1] + sw / 2, sy[0] + sh + 19, sx[1] + sw / 2, sy[1] - 3, TEAL, 2.2) + go(sx[1] - 4, sy[1] + sh / 2, sx[0] + sw + 4, sy[1] + sh / 2, TEAL, 2.2);
  // 回程：從沉積下方繞過曝光機，回到隊伍中間；「重複進入」夾在線上
  const ry = Math.max(sy[1] + sh + 36, 180 + fight.height + 12), bx = sx[0] + sw / 2, reW = textW(L('re'), 12.5) + 30, rcx = 226;
  // 長線只在橫排畫（wide-only）；手機直排時由向下箭頭接到「重複進入」，隊伍旁留下三個短箭頭
  svg += `<g class="wide-only">${[0, 1, 2].map(i => line(`M${bx + 6 - i * 6} ${sy[1] + sh + 20}V${ry + 6 - i * 6}H${5 + i * 5}V${106 - i * 5}H26`, TEAL, 1.5)).join('')}</g>` + [0, 1, 2].map(i => go(26, 106 - i * 5, 48, 106 - i * 5, TEAL, 1.5)).join('')
    + box(['#ffffff', TEAL], rcx - reW / 2, ry - 12, reW, 24, 12, 1.5) + t(rcx, ry + 4.5, L('re'), 12.5, AMBER, 'middle', 800) + t(rcx, ry + 28, L('back'), 12, TEAL, 'middle', 700);
  // 下半：兩個光罩層數不同的產品，一格是一片光罩
  const y0 = ry + 42, cell = 25, reticle = (x, y, w, h, m) => box(m, x, y, w, h, 0, 1) + box('dark', x + w * 0.2, y + h * 0.2, w * 0.6, h * 0.6, 1, 0) + box(['#ffffff', ''], x + w * 0.34, y + h * 0.34, w * 0.12, h * 0.32) + box(['#ffffff', ''], x + w * 0.54, y + h * 0.34, w * 0.12, h * 0.32);
  svg += `<path d="M16 ${y0} H624" stroke="${LINE}"/>` + t(16, y0 + 22, L('two'), 13, INK, 'start', 800);
  const bars = [[6, ['#e2e8f0', '#475569'], y0 + 38], [10, 'die', y0 + 90]], bh = 24, axY = y0 + 136, zx = 344, zw = 60, zh = 44;
  bars.forEach(([n, m, y], i) => {
    // 放大格與自己那一條同高，兩組虛線不交叉；虛線只在橫排畫
    const x2 = 16 + n * cell, zy = y + bh / 2 - zh / 2, stroke = i ? TEAL : '#475569';
    svg += `<g class="wide-only">${line(`M${x2} ${y}L${zx} ${zy}M${x2} ${y + bh}L${zx} ${zy + zh}`, stroke, 1.1, '3 2.5')}</g>` + Array.from({ length: n }, (_, j) => reticle(16 + j * cell, y, cell, bh, m)).join('') + `<rect x="${x2 - cell}" y="${y}" width="${cell}" height="${bh}" fill="none" stroke="${INK}" stroke-width="2"/>` + reticle(zx, zy, zw, zh, m)
      + line(`M${x2} ${y + bh + 2}V${axY}`, '#64748b', 1.1, '2 2') + dot([stroke, ''], x2, axY, 3.6);
  });
  // 共用的天數軸；右邊兩格上下對齊，寬度相同
  svg += line(`M16 ${axY - 5}v10`, INK_2, 1.6) + go(16, axY, 296, axY, INK_2, 1.6) + kit.iconAt('clock', 300, axY - 8, 17, INK_2) + [0, 1].map(s => go(zx + zw / 2, axY, zx + (s ? zw : 0), axY, INK_2, 1.6)).join('') + line(`M${zx} ${axY - 5}v10M${zx + zw} ${axY - 5}v10`, INK_2, 1.4);
  const col = (x, y, title, items, mk, width) => {
    let out = t(x, y, L(title), 12.5, INK, 'start', 800), yy = y + 19;
    items.forEach((key, j) => {
      const p = para(x + 16, yy, L(key), width, 11.5, INK_2, 'start');
      out += (mk[j] ? mk[j](x + 6, yy - 4) : `<circle cx="${x + 6}" cy="${yy - 4}" r="2.5" fill="${MUTED}"/>`) + p.svg;
      yy += p.height + 4;
    });
    return { svg: out, bottom: yy };
  };
  const left = col(16, axY + 28, 't1', ['i1a', 'i1b'], [null, (x, y) => xmark(x, y, 3.5)], 290);
  const right = col(424, y0 + 48, 't2', ['i2a', 'i2b', 'i2c'], [null, null, (x, y) => tick(x + 1, y, 0.8)], 184);
  return { svg: svg + left.svg + right.svg, height: Math.ceil(Math.max(left.bottom, right.bottom, axY + 8) + 2) };
}

// ch11 跨層熱預算：取代四步流程，段名照搬。線性 °C 縱軸只在軸頂標「°C」；四根浮動區間條：FEOL 600–1050°C、MOL 400–550°C，
// BEOL 頂邊是 400°C 的實線、往下淡出，背面頂邊是 350–400°C 的漸層、往下淡出；400°C 的淡水平線貫穿 MOL 底與 BEOL 頂，
// 虛線階梯連接四段的上限。溫區名稱放在段名下方。不放產品名稱（技術審查修正）
// 4.9.0：手機另畫一份 344 寬的（同一段程式，只換欄位位置與縱軸長度），四段由高到低一眼看完，不必左右滑
function tierThermal(spec, en, kit) {
  const { L, t, para, lines, breakAt } = tools(spec, en, kit);
  const chart = ({ AX, right, y0, scale, bw, centers, widths, deg, lift = 0, cut = [[], []], name }) => {
    const Y = v => y0 - (v - 200) * scale, tip = Y(1100) - lift, cx = i => centers[i];
    let svg = `<path d="M${AX} ${Y(200)} V${tip}" stroke="${INK_2}" stroke-width="1.2"/><path d="M${AX - 4} ${tip + 6} L${AX} ${tip} L${AX + 4} ${tip + 6}" fill="none" stroke="${INK_2}" stroke-width="1.2"/>`
      + t(deg[0], tip + 10, L('deg'), 11, INK_2, deg[1], 700) + `<path d="M${AX} ${Y(200)} H${right}" stroke="${INK_2}"/>`;
    svg += `<path d="M${AX} ${Y(400)} H${right}" stroke="${MUTED}" stroke-opacity=".5"/>`;
    // 四根區間條
    svg += `<rect x="${cx(0) - bw / 2}" y="${Y(1050)}" width="${bw}" height="${Y(600) - Y(1050)}" rx="3" fill="${HOT}" fill-opacity=".8" stroke="${RED}"/>`
      + `<rect x="${cx(1) - bw / 2}" y="${Y(550)}" width="${bw}" height="${Y(400) - Y(550)}" rx="3" fill="${AMBER_L}" stroke="${AMBER}"/>`
      + `<rect x="${cx(2) - bw / 2}" y="${Y(400)}" width="${bw}" height="${Y(200) - Y(400)}" fill="url(#tt-fade)"/><path d="M${cx(2) - bw / 2} ${Y(400)} h${bw}" stroke="${TEAL}" stroke-width="2.4"/>`
      + `<rect x="${cx(3) - bw / 2}" y="${Y(400)}" width="${bw}" height="${Y(200) - Y(400)}" fill="url(#tt-fade2)"/>`;
    // 虛線階梯：連接四段的上限
    const gx = i => (cx(i) + bw / 2 + cx(i + 1) - bw / 2) / 2;
    svg += `<path d="M${cx(0) + bw / 2} ${Y(1050)} H${gx(0)} V${Y(550)} H${cx(1) - bw / 2} M${cx(1) + bw / 2} ${Y(550)} H${gx(1)} V${Y(400)} H${cx(2) - bw / 2} M${cx(2) + bw / 2} ${Y(400)} H${cx(3) - bw / 2}" fill="none" stroke="${INK_2}" stroke-dasharray="4 3"/>`;
    // 數值與理由：FEOL 放在條的上下，其他段放在條的上方
    svg += t(cx(0), Y(1050) - 8, L('v0'), 12, RED, 'middle', 800) + breakAt(cx(0), Y(600) + 16, L('r0'), cut[0], widths[0] - 2, 10.5, INK_2).svg;
    const above = (i, vKey, rKey) => {
      const top = i === 1 ? Y(550) : Y(400);
      const r = rKey ? breakAt(0, 0, L(rKey), cut[1], widths[i] - 2, 10.5) : { height: 0 };
      let out = t(cx(i), top - 8, L(vKey), 12, i === 1 ? AMBER : i === 2 ? TEAL : BLUE, 'middle', 800);
      if (rKey) out += breakAt(cx(i), top - 26 - r.height + 10.5, L(rKey), cut[1], widths[i] - 2, 10.5, INK_2).svg;
      return out;
    };
    svg += above(1, 'v1', 'r1') + above(2, 'v2', 'r2') + above(3, 'v3', null);
    // 段名與溫區名稱
    let bottom = 0;
    [0, 1, 2, 3].forEach(i => {
      const n = name(cx(i), Y(200) + 18, L(`s${i}`), widths[i]);
      const z = para(cx(i), Y(200) + 18 + n.height + 2, L(`z${i}`), widths[i], 10.5, [RED, AMBER, TEAL, BLUE][i], 'middle', 600);
      svg += n.svg + z.svg;
      bottom = Math.max(bottom, Y(200) + 18 + n.height + 2 + z.height);
    });
    return { svg, height: Math.ceil(bottom + 4) };
  };
  const plain = (x, y, text, width) => para(x, y, text, width, 11, INK, 'middle', 700);
  const wide = chart({ AX: 58, right: 624, y0: 262, scale: 222 / 900, bw: 64, centers: [148, 286, 424, 562], widths: [122, 122, 122, 122], deg: [50, 'end'], name: plain });
  // 窄版的英文段名在「of-line」前換行，四欄才排得下
  const slim = chart({ AX: 6, right: 340, y0: 312, scale: 0.32, bw: 54, centers: [46, 134, 219, 303], widths: [86, 82, 90, 78], deg: [14, 'start'], lift: 16, cut: ['活化', 'NiPtSi'], name: (x, y, text, width) => (/-of-line/.test(text) ? lines(x, y, text.split(/(?<=-)(?=of-line)/), 11, INK, 'middle', 700) : plain(x, y, text, width)) });
  const defs = `<defs><linearGradient id="tt-fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${TEAL}" stop-opacity=".75"/><stop offset="1" stop-color="${TEAL}" stop-opacity="0"/></linearGradient>`
    + `<linearGradient id="tt-fade2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${BLUE}" stop-opacity=".15"/><stop offset=".25" stop-color="${BLUE}" stop-opacity=".7"/><stop offset="1" stop-color="${BLUE}" stop-opacity="0"/></linearGradient></defs>`;
  return { svg: `${defs}<g class="wide-only">${wide.svg}</g><g class="phone-only" transform="translate(0 1000)">${slim.svg}</g>`, height: wide.height, phone: `0 1006 343 ${slim.height - 6}` };
}

// ── 定量定律與三大異常的小場景（4.5.0）：剖面、曲線與實物，字都在規格裡 ──
const COBALT = ['#d5dce5', INK]; // 鈷、鉬等無阻障金屬：比閘極淺，兩者相鄰時分得開
const NISI = ['#334155', '#0f172a']; // 金屬矽化物
// 遞減的溫度階梯：每一階放該段做出來的東西（閘極、接觸窗、銅線、疊起來的晶粒），由熱到冷
const budgetSteps = () => [[6, 34, '#fb923c'], [41, 50, '#fdba74'], [76, 64, '#ffedd5'], [111, 72, '#e0f2fe']].map(([x, y, fill], i) => box([fill, i < 3 ? WARM : '#0e7490'], x, y, 33, 86 - y)).join('')
  + box('si', 11, 28, 23, 6, 0, 1) + box('poly', 18, 17, 9, 11, 0, 1) + [50, 62].map(x => box('w', x, 36, 5, 14, 0, 1)).join('') + box('gate', 55.5, 42, 6, 8, 0, 1)
  + [81, 91, 101].map(x => box('cu', x, 55, 6, 9, 0, 1)).join('') + box('cu', 81, 46, 26, 6, 0, 1) + box('cu', 91, 52, 6, 3, 0, 1)
  + box('die', 115, 65, 25, 7, 0, 1) + box('hbm', 118, 57, 19, 7, 0, 1) + line('M44 14C70 16 96 24 122 42', WARM, 1.8, '4 3') + go(118, 38.6, 126, 45.6, WARM, 1.8);
// 假閘極撐過高溫，之後才換成高介電層加金屬閘極
const gateFrame = x => box('si', x, 60, 56, 22) + [x, x + 41].map(v => box('dopN', v, 60, 15, 11, 0, 1)).join('') + [x + 13, x + 38].map(v => box('nit', v, 32, 5, 28, 0, 1)).join('');
// 假閘極撐過高溫，之後才換成高介電層加金屬閘極
const dummyGateSwap = () => gateFrame(6) + box('poly', 24, 32, 20, 28) + heat(17, 26, 34, 18) + go(66, 50, 84, 50, TEAL, 2.4)
  + gateFrame(88) + box('hk', 106, 32, 20, 28, 0, 1) + box('gate', 110, 32, 12, 24, 0, 1) + box('gate', 110, 5, 12, 10, 0, 1) + go(116, 17, 116, 30, TEAL, 1.9);
// 接觸窗剖面：電流從左邊的通道流進源汲極，再往上進接觸窗；fill 是孔裡的東西
const contactFrame = fill => box('si', 6, 60, 84, 24) + shape('dopN', 'M28 60H90V74H36C30 74 28 67 28 60Z', 1) + box('ox', 28, 8, 62, 52, 0, 1) + box('gate', 8, 34, 14, 23, 0, 1) + box('hk', 8, 57, 14, 3, 0, 0.8) + box('nit', 22, 34, 6, 26, 0, 1)
  + fill;
// 接觸窗縮短：電流擠在靠通道的那一側，電阻隨長度縮短急升
const contactCrowding = () => contactFrame(box('w', 40, 8, 20, 49, 0, 1) + box(NISI, 40, 57, 20, 4, 0, 0.8)) + [[42.5, 24], [46, 30], [50.5, 38]].map(([x, top], i) => line(`M10 ${62.4 + i * 1.6}H${28 + i * 3}Q${x} ${63.5 + i * 3.5} ${x} 54V${top + 6}`, WARM, 1.4) + go(x, top + 10, x, top, WARM, 1.2)).join('')
  + axes(102, 16, 38, 58) + plot(106, 20, 32, 50, u => Math.min(1, 0.16 / (u + 0.16)), WARM, 2.4) + dot([WARM, ''], 108.4, 32, 3.2);
// 奈秒雷射脈衝打進開好的接觸窗，只加熱源汲極最表面：電阻率下降，整條曲線往下移
const laserContact = () => contactFrame(box(['#ffffff', '#3b82f6'], 40, 7.4, 20, 52.6, 0, 1)) + '<path d="M41 4H59V59.4H41Z" fill="#a78bfa" opacity=".35"/>' + [12, 21, 30].map(y => line(`M43 ${y}h14`, SCENE_VIOLET, 3.2)).join('') + go(50, 38, 50, 57, SCENE_VIOLET, 2)
  + box('hot', 36, 60, 28, 5, 0, 1) + [[34, 69], [44, 70], [54, 69], [64, 70], [74, 67], [82, 70]].map(([x, y]) => dot([TEAL, ''], x, y, 1.7)).join('')
  + axes(102, 16, 38, 58) + plot(106, 20, 32, 50, u => Math.min(1, 0.16 / (u + 0.16)), '#94a3b8', 1.6, '3 2.5') + plot(106, 20, 32, 50, u => 0.42 * Math.min(1, 0.16 / (u + 0.16)), TEAL, 2.4) + go(120, 40, 120, 60, TEAL, 1.6);
// 正面供電：電流從頂層穿過許多層又細又長的導通孔，走到電晶體時只剩一點
const powerRows = [[11, 9], [26, 7], [39, 6], [51, 5], [62, 4]];
const frontPowerPath = () => box('ox', 6, 6, 96, 67, 0, 1) + box('si', 6, 73, 96, 12) + [48, 63].map(x => box('dopN', x, 73, 10, 6, 0, 0.8)).join('') + powerRows.map(([y, h], i) => box('cu', 12 + i * 3, y, 84 - i * 6, h, 0, 1)).join('')
  + powerRows.map(([y, h], i) => box('cu', [78, 34, 70, 42, 66][i], y + h, [5, 4, 3.4, 3, 3][i], [6, 6, 6, 6, 7][i], 0, 0.8)).join('')
  + line('M14 15.5H80.5V29.5H36V42H71.7V54H43.5V64H67.5V66', WARM, 1.6) + go(67.5, 64, 67.5, 77, WARM, 1.6) + box('gate', 57, 67, 7, 6, 0, 0.8)
  + [[12, 30], [28, 24], [44, 17], [60, 10], [76, 5]].map(([y, w], i) => box([i > 2 ? '#fdba74' : '#e2e8f0', i > 2 ? WARM : SLATE], 110, y, w, 9, 1, 1)).join('');
// 背面供電：晶背厚銅經一根短而粗的穿孔直接接到電晶體，正面只剩訊號線
const backPowerPath = () => box('ox', 6, 6, 96, 32, 0, 1) + [[9, 5], [17, 4], [24, 3]].map(([y, h], i) => Array.from({ length: 5 }, (_, k) => box('cu', 12 + k * 17.6, y, 13 - i * 2, h, 0, 0.7)).join('')).join('')
  + box('si', 6, 38, 96, 14) + box('gate', 48, 31, 9, 7, 0, 0.8) + [36, 59].map(x => box('dopN', x, 38, 11, 6, 0, 0.8)).join('') + box('ox', 6, 52, 96, 10, 0, 1)
  + box('cu', 58, 44, 13, 20, 0, 1) + box('cu', 10, 62, 88, 22) + `<path d="M58.8 60h11.4v4h-11.4z" fill="#f4b183"/>` + go(16, 74, 54, 74, TEAL, 2.4) + go(64.5, 74, 64.5, 47, TEAL, 2.4)
  + [[12, 30], [28, 29], [44, 28], [60, 27], [76, 26]].map(([y, w]) => box('die', 110, y, w, 9, 1, 1)).join('');

// 三大異常：替代金屬閘極已經做好，後面的步驟又超溫。兩側源極／汲極的矽化物都斷成一顆顆球；閘極下的高介電層出現氧空位（空心點）
const silicideBalls = () => box('si', 6, 58, 138, 26) + shape('dopN', 'M8 58H53V65C53 72 48 75 40 75H8Z', 1) + shape('dopN', 'M142 58H97V65C97 72 102 75 110 75H142Z', 1)
  + box('hk', 54, 48, 42, 10, 0, 1) + box('gate', 54, 18, 42, 30) + [47, 96].map(x => box('nit', x, 18, 7, 40, 0, 1)).join('')
  + [[16, 4.4], [31, 5.2], [42, 3.6], [108, 3.6], [119, 5.2], [134, 4.4]].map(([x, r]) => oval(NISI, x, 57, r + 1.6, r, 1)).join('')
  + [[62, 51.5], [71, 55], [80, 51], [89, 54.6]].map(([x, y]) => dot(['#ffffff', SCENE_VIOLET], x, y, 1.9, 1)).join('') + heat(14, 42, 26, 22) + heat(110, 42, 26, 22);
// 四個階段的溫度上限一階比一階低（虛線）；最後一站的配方超出那一階，前面的批次就被擋在機台外
const thermalInterlock = () => [[4, 14, '#fb923c'], [40, 23, '#fdba74'], [76, 33, '#ffedd5']].map(([x, y, fill]) => box([fill, WARM], x, y, 34, 52 - y)).join('')
  + box(['#e0f2fe', '#0e7490'], 112, 41, 34, 11) + box([WARM, '#7c2d12'], 118, 13, 22, 39) + line('M3 9H39V18H75V28H111V36H147', INK, 2, '4 2.6')
  + line('M4 87H146', SLATE, 1.6) + foup(24, 60, 0.68) + go(55, 75, 72, 75, TEAL, 2.2)
  + box('dark', 85, 70, 4, 17, 0, 0.8) + dot([WARM, '#7c2d12'], 87, 67, 9, 1) + box(['#ffffff', ''], 81.5, 65, 11, 4) + box('steel', 112, 58, 34, 29, 3) + box(['#ffffff', SLATE], 117, 63, 24, 11, 2) + go(129, 63, 129, 54, WARM, 1.6);
// 接觸窗夾在兩個閘極之間：柱內有空洞，左側的側壁被吃薄，和閘極短路
const sacFrame = (thin, fill) => box('si', 6, 68, 138, 16) + box('dopN', 50, 68, 50, 10, 0, 1) + box('ox', 6, 6, 138, 62, 0, 1) + [10, 104].map(x => box('gate', x, 34, 36, 34, 0, 1)).join('')
  + (thin ? shape('nit', 'M46 68V46Q47 34 50 34V68Z', 1) + box('nit', 95, 27, 9, 41, 0, 1) : [46, 95].map(x => box('low', x, 27, 9, 41, 0, 1.2)).join('') + [10, 104].map(x => box('nit', x, 27, 36, 7, 0, 1)).join(''))
  + fill;
const sacVoidShort = () => sacFrame(true, shape('w', 'M46 6H104V27H95V68H50V46L46 34Z', 1) + shape(['#ffffff', WARM], 'M75 20C81 28 82 46 77 58C74 62 70 60 69 54C67 42 68 28 75 20Z', 1.6)) + line('M36 40L43 44L39 48L50 53', WARM, 2.6) + ring(44, 46, 13);
const sacSeamless = () => sacFrame(false, shape(COBALT, 'M46 6H104V27H95V68H55V27H46Z', 1)) + [65, 75, 85].map(x => go(x, 60, x, 24, TEAL, 2)).join('') + good(134, 16, 7);
// 淺溝槽邊緣：氧化物凹陷，閘極往下包住尖角；右邊的電流曲線在導通前多出一個駝峰
const stiFrame = (corner, oxide, gate) => shape('ox', oxide, 1.2) + shape('si', corner, 1.2) + shape('gate', gate, 1.2);
const stiDivotHump = () => stiFrame('M6 48H46L52 84H6Z', 'M47.8 59C53 62 58 47 68 46H92V84H52Z', 'M6 14H92V46H68C58 47 54 60 50.4 59.6L48.8 45H6Z') + line('M7 46.5H47.2L49 57.5', '#c4b5fd', 2.8) + ring(50, 51, 13)
  + axes(104, 14, 36, 62) + line('M107 73C112 71 113 58 118 54C122 52 123 46 126 36C129 25 133 21 139 20', WARM, 2.4) + line('M113 73C119 71 122 50 126 36', '#94a3b8', 1.4, '3 2.5');
const stiRoundCorner = () => stiFrame('M6 48H37Q46.6 48 48 60L52 84H6Z', 'M37 48V45H92V84H52L48 60Q46.6 48 37 48Z', 'M6 14H92V45H6Z') + line('M7 46.5H40', '#c4b5fd', 2.8) + line('M36 48Q46.6 48 48 61', TEAL, 3.2)
  + axes(104, 14, 36, 62) + line('M113 73C119 71 122 50 126 36C129 25 133 21 139 20', TEAL, 2.4);

export const PICTORIALS = { processLoop, molSteps, beolSteps, maskCount, tierThermal, budgetSteps, dummyGateSwap, contactCrowding, laserContact, frontPowerPath, backPowerPath, silicideBalls, thermalInterlock, sacVoidShort, sacSeamless, stiDivotHump, stiRoundCorner };
export { processLoop, molSteps, beolSteps, maskCount, tierThermal };
