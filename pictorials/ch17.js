// ch17 的段落實物示意圖繪製函式（自 pictorials.js 依章拆出，函式內容未改）；共用配色與工具在 pictorials/shared.js。
// 章節頁經 section-diagrams.js 的 loadSectionDiagrams 只載入本章這一檔。
import { box, shape, dot, oval, line, go, ring, foup, machine, axes, SLATE, WARM, VIOLET as ION, TEAL as GO, BLUE as BEAM } from './scenes.js';
import {
  INK,
  INK_2,
  MUTED,
  LINE,
  TEAL,
  TEAL_L,
  TEAL_XL,
  BLUE,
  BLUE_XL,
  AMBER,
  AMBER_L,
  AMBER_XL,
  PINK,
  PINK_L,
  RED,
  LIGHT,
  tools,
  waferTop,
  GREEN,
  SI_CH,
  DIE_C,
  card,
  tick,
  xmark,
  textW,
  treeRow,
  BAD,
  BAD_S,
  knob,
  flag,
  lotAt,
  condCard
} from './shared.js';


// 配方旋鈕：外圈刻度加一根指針；old 是調整前的位置（灰色虛線）。角度 0 朝上、順時針為正
const dial = (x, y, r, deg, old) => {
  const at = (d, k) => [Math.sin(d * Math.PI / 180) * k, -Math.cos(d * Math.PI / 180) * k];
  const ray = (d, a, b) => { const [p, q] = at(d, a), [u, v] = at(d, b); return `M${(x + p).toFixed(1)} ${(y + q).toFixed(1)}L${(x + u).toFixed(1)} ${(y + v).toFixed(1)}`; };
  return line([-135, -90, -45, 0, 45, 90, 135].map(d => ray(d, r + 3, r + 6.5)).join(''), SLATE, 1.3) + dot(['#ccfbf1', TEAL], x, y, r, 1.8)
    + (old === undefined ? '' : line(ray(old, 0, r - 2), '#64748b', 1.6, '2.5 2')) + line(ray(deg, 0, r - 1.5), TEAL, 3);
};

// ch17 製程能力：用停車理解 Cpk。規格是停車格、製程的變化範圍是車寬；三格只比較 Cpk 高低，不標數值；右側數據卡放正文的 1.33
function cpkParking(spec, en, kit) {
  const { L, t, para, lines, dim, mark } = tools(spec, en, kit);
  const y0 = 12, sw = 104, gap = 8, top = y0 + 56, sh = 108;
  let svg = `<path d="M18 ${y0 + 3} v15 M30 ${y0 + 3} v15" stroke="${INK}" stroke-width="2.4"/>` + t(42, y0 + 15, L('specSpace'), 11.5, INK, 'start', 600)
    + `<rect x="16" y="${y0 + 26}" width="16" height="18" rx="4" fill="${TEAL_L}" stroke="${TEAL}"/>` + t(42, y0 + 40, L('carWidth'), 11.5, INK, 'start', 600);
  const car = (x, w, ghost) => ghost
    ? `<rect x="${x}" y="${top + 14}" width="${w}" height="70" rx="8" fill="none" stroke="${TEAL}" stroke-dasharray="4 3"/>`
    : `<rect x="${x}" y="${top + 14}" width="${w}" height="70" rx="8" fill="${TEAL_L}" stroke="${TEAL}" stroke-width="1.4"/><rect x="${x + 4}" y="${top + 24}" width="${w - 8}" height="12" rx="3" fill="#ffffff" stroke="${TEAL}" stroke-width=".8"/><rect x="${x + 4}" y="${top + 64}" width="${w - 8}" height="9" rx="3" fill="#ffffff" stroke="${TEAL}" stroke-width=".8"/>`;
  // A 窄車停正中（加一個稍微偏移的車影，仍在格內）；B 寬車停正中；C 窄車偏向一側
  [['A', 36, 32, 0.85], ['B', 17, 70, 0.35], ['C', 13.5, 32, 0.3]].forEach(([letter, dx, w, f], i) => {
    const x = 16 + i * (sw + gap);
    svg += `<rect x="${x}" y="${top}" width="${sw}" height="${sh}" rx="4" fill="${LIGHT}" stroke="${LINE}"/><path d="M${x + 10} ${top} V${top + sh} M${x + sw - 10} ${top} V${top + sh}" stroke="${INK}" stroke-width="2.4"/>`;
    if (i === 0) svg += car(x + dx + 12, w, true);
    svg += car(x + dx, w);
    if (i === 0) svg += dim(x + 11.5, top + 98, x + dx, top + 98, TEAL) + dim(x + dx + w, top + 98, x + sw - 11.5, top + 98, TEAL);
    const gy = top + sh + 18;
    svg += mark(x + 9, gy - 4, letter) + t(x + 24, gy, L('cpk'), 11, INK, 'start', 700)
      + `<rect x="${x + 52}" y="${gy - 9}" width="${sw - 52}" height="9" rx="3" fill="#ffffff" stroke="${LINE}"/><rect x="${x + 52}" y="${gy - 9}" width="${(sw - 52) * f}" height="9" rx="3" fill="${f > 0.5 ? TEAL : AMBER_L}" stroke="${f > 0.5 ? TEAL : AMBER}" stroke-width=".8"/>`;
  });
  // 右側：A 的說明（正文原句）與業界要求
  const rx = 364;
  const rule = en ? para(rx + 26, y0 + 18, `${L('narrow')}, ${L('far')}, ${L('higher')}`, 232, 11.5, INK, 'start', 700)
    : lines(rx + 26, y0 + 18, [`${L('narrow')}，`, `${L('far')}，${L('higher')}`], 11.5, INK, 'start', 700);
  svg += mark(rx + 9, y0 + 14, 'A') + rule.svg;
  let yy = y0 + 18 + rule.height + 8;
  const shift = para(rx + 26, yy, L('shift'), 232, 10.5, INK_2, 'start');
  svg += `<rect x="${rx + 3}" y="${yy - 11}" width="12" height="15" rx="3" fill="none" stroke="${TEAL}" stroke-dasharray="3 2"/>` + shift.svg;
  const cy = yy + shift.height + 10;
  const req = para(rx + 98, cy + 24, L('req'), 152, 11, INK, 'start', 700);
  const strict = en ? para(rx + 98, cy + 24 + req.height + 4, `${L('stricter')}, ${L('auto')}`, 152, 10.5, INK_2, 'start')
    : lines(rx + 98, cy + 24 + req.height + 4, [`${L('stricter')}，`, L('auto')], 10.5, INK_2, 'start');
  const ch = Math.max(78, 24 + req.height + 4 + strict.height + 4);
  svg += card(rx, cy, 260, ch, TEAL_XL, TEAL) + t(rx + 48, cy + ch / 2 + 11, L('value'), 30, TEAL, 'middle', 800) + req.svg + strict.svg;
  return { svg, height: Math.max(top + sh + 26, cy + ch) + 8 };
}

// ch17 自動控制：上段保留被取代的對照圖（R2R 在批與批之間、根據量測結果；FDC 在製程進行中、根據感測器數據），
// 下段把說明框「自動補償會把問題藏起來」畫成兩張共用橫軸的走勢：調整量碰到上限的同時，量測結果才跳離目標
function r2rFdc(spec, en, kit) {
  const { L, t, para, lines, arrow, icon } = tools(spec, en, kit);
  const y0 = 12;
  const chip = (x, y, text) => { const w = (en ? text.length * 6.2 : text.length * 11.5) + 18; return { svg: `<rect x="${x}" y="${y - 13}" width="${w}" height="18" rx="9" fill="${TEAL_XL}" stroke="${TEAL}"/>` + t(x + w / 2, y, text, 10.5, TEAL, 'middle', 700), w }; };
  const lot = (x, y, fill = LIGHT, stroke = MUTED) => `<rect x="${x}" y="${y}" width="24" height="20" rx="3" fill="${fill}" stroke="${stroke}"/>` + [5, 10, 15].map(d => `<path d="M${x + 4} ${y + d} h16" stroke="${stroke}" stroke-width="1.2"/>`).join('');
  // 左：Run-to-Run
  let svg = t(30, y0 + 22, L('r2r'), 14, INK, 'start', 700);
  svg += chip(130, y0 + 21, L('between')).svg;
  const ya = y0 + 36;
  // 前幾批的線寬比目標（虛線）寬，曝光旋鈕由灰色的舊位置轉到新位置，下一批的線寬回到虛線上（4.5.0）
  const cd = (x, half, m) => `<rect x="${x}" y="${ya + 60}" width="50" height="8" fill="#c7d2dc" stroke="${INK_2}"/>` + shape(m, `M${x + 25 - half} ${ya + 60}l3 -20h${2 * half - 6}l3 20Z`, 1.2) + line(`M${x + 14} ${ya + 60}V${ya + 32}M${x + 36} ${ya + 60}V${ya + 32}`, INK_2, 1.2, '3 2');
  svg += lot(34, ya + 8) + lot(62, ya + 8) + cd(35, 17, [BAD, BAD_S]) + go(92, ya + 46, 122, ya + 46, GO, 1.8)
    + dial(150, ya + 48, 12, 60, -30) + `<path d="M132 ${ya + 31} A24 24 0 0 1 168 ${ya + 31}" fill="none" stroke="${TEAL}" stroke-width="1.8"/><path d="M172.5 ${ya + 37}l-7.5 -4.5 6 -4z" fill="${TEAL}"/>`
    + go(178, ya + 46, 208, ya + 46, GO, 1.8) + lot(229, ya + 8, TEAL_XL, TEAL) + cd(216, 11, ['#99f6e4', TEAL]);
  const l1 = para(30, ya + 90, L('basedOn'), 270, 11, INK, 'start', 700), l2 = para(30, ya + 90 + l1.height, L('tune'), 270, 11, INK, 'start', 700);
  let yl = ya + 90 + l1.height + l2.height + 2;
  const l3 = para(30, yl, en ? `${L('exIf')}, ${L('exThen')}` : `${L('exIf')}，${L('exThen')}`, 270, 10.5, INK_2, 'start'); yl += l3.height + 2;
  // 正文的第二個例子：研磨墊磨損（2.32.0 併入）
  const l3b = para(30, yl, en ? `${L('padIf')}, ${L('padThen')}` : `${L('padIf')}，${L('padThen')}`, 270, 10.5, INK_2, 'start'); yl += l3b.height + 2;
  const l4 = para(30, yl, L('shower'), 270, 10.5, MUTED, 'start'); yl += l4.height;
  svg += l1.svg + l2.svg + l3.svg + l3b.svg + l4.svg;
  // 右：FDC，製程進行中看感測器曲線，一不正常就警報
  svg += t(342, y0 + 22, L('fdc'), 14, INK, 'start', 700) + chip(386, y0 + 21, L('during')).svg;
  svg += `<rect x="346" y="${ya + 8}" width="64" height="54" rx="6" fill="${LIGHT}" stroke="${INK_2}"/><rect x="356" y="${ya + 44}" width="44" height="4" fill="${DIE_C}" stroke="${INK_2}" stroke-width=".6"/>`
    + [[352, ya + 18], [404, ya + 18], [378, ya + 14]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${BLUE}"/>`).join('') + arrow(414, ya + 35, 432, ya + 35, BLUE);
  svg += `<rect x="436" y="${ya + 2}" width="176" height="64" rx="4" fill="#ffffff" stroke="${LINE}"/><path d="M442 ${ya + 18} H606 M442 ${ya + 50} H606" stroke="${MUTED}" stroke-dasharray="3 3"/>`
    + `<path d="M442 ${ya + 36} L470 ${ya + 34} L498 ${ya + 37} L520 ${ya + 35} L534 ${ya + 33} L544 ${ya + 10} L554 ${ya + 36} L606 ${ya + 35}" fill="none" stroke="${BLUE}" stroke-width="1.5"/>`
    + `<path d="M570 ${ya + 24} l9 -16 l9 16 z" fill="#fff1f2" stroke="${RED}" stroke-width="1.4" stroke-linejoin="round"/><path d="M579 ${ya + 13} v5 M579 ${ya + 20.5} v.5" stroke="${RED}" stroke-width="1.8" stroke-linecap="round"/>`;
  const r1 = para(342, ya + 90, L('sensorData'), 270, 11, INK, 'start', 700); let yr = ya + 90 + r1.height;
  const r2 = para(342, yr, L('sensors'), 270, 10.5, INK_2, 'start'); yr += r2.height + 2;
  const r3 = para(342, yr, L('alarm'), 270, 11, RED, 'start', 700); yr += r3.height + 2;
  // FDC 與 R2R 的關鍵差別：在量測之前就攔下問題（2.32.0 併入）
  const r3b = para(342, yr, L('noMeasure'), 270, 10.5, INK_2, 'start'); yr += r3b.height + 2;
  const r4 = para(342, yr, L('dashboard'), 270, 10.5, MUTED, 'start'); yr += r4.height;
  svg += r1.svg + r2.svg + r3.svg + r3b.svg + r4.svg;
  const cardH = Math.max(yl, yr) - y0 + 4;
  svg = card(16, y0, 296, cardH) + card(328, y0, 296, cardH) + svg;
  const yApc = y0 + cardH + 20;
  svg += t(320, yApc, L('apc'), 11, INK_2, 'middle', 600);
  // 下段：兩張共用橫軸的走勢（不放數字）。第 10 批起調整量貼到上限，同一批之後量測結果才跳離目標
  const y2 = yApc + 30;
  svg += `<path d="M16 ${y2 - 18} H624" stroke="${LINE}"/>` + t(320, y2, L('hide'), 12.5, INK, 'middle', 700);
  const X = i => 160 + i * 34, n = 14, hit = 10;
  const yu = y2 + 16, uh = 90, yd = yu + uh + 18, dh = 72;
  svg += `<rect x="146" y="${yu}" width="478" height="${uh}" rx="4" fill="#ffffff" stroke="${LINE}"/><rect x="146" y="${yd}" width="478" height="${dh}" rx="4" fill="#ffffff" stroke="${LINE}"/>`;
  const tgt = yu + 40;
  svg += `<path d="M150 ${tgt} H620" stroke="${TEAL}" stroke-dasharray="5 3"/>`;
  const jitter = [-3, 2, -1, 3, -2, 1, -3, 2, 0, -2, 1, -1];
  for (let i = 0; i < n; i++) {
    const y = i <= hit ? tgt + jitter[i % jitter.length] : tgt - 16 - (i - hit - 1) * 7;
    svg += `<circle cx="${X(i)}" cy="${y}" r="3.4" fill="${i <= hit ? TEAL : RED}"/>`;
  }
  const near = para(154, yu + 14, en ? `${L('nearTarget')}, ${L('looksNormal')}` : `${L('nearTarget')}，${L('looksNormal')}`, 300, 10.5, TEAL, 'start', 600);
  const vx = X(hit) + 17;
  svg += near.svg + L('burst').split(/(?<=，)/).map((s, i) => para(vx + 6, tgt + 16 + i * near.height, s, 620 - vx - 8, 10.5, RED, 'start', 700).svg).join(''); // 中文在逗號後換行，不拆開「問題」
  // 調整量：一階一階往上爬，碰到上限後就補不動了
  const lim = yd + 12;
  let path = `M${X(0) - 13} ${yd + dh - 8}`;
  for (let i = 0; i < n; i++) { const y = lim + (dh - 20) * (1 - Math.min(i, hit) / hit); path += ` V${y} H${X(i) + 17}`; }
  svg += `<path d="M150 ${lim} H620" stroke="${RED}" stroke-dasharray="5 3"/><path d="${path}" fill="none" stroke="${AMBER}" stroke-width="2"/>`;
  svg += para(vx + 8, lim + 16, L('runsOut'), 96, 10.5, RED, 'start', 700).svg + para(154, yd + 24, L('worse'), 200, 10.5, AMBER, 'start', 600).svg;
  svg += `<path d="M${vx} ${yu + 4} V${yd + dh - 4}" stroke="${RED}" stroke-width="1.2" stroke-dasharray="2 3"/>`;
  svg += para(16, yu + 30, L('measurements'), 124, 11, INK, 'start', 700).svg;
  const adj = para(16, yd + 22, L('adjustments'), 124, 11, INK, 'start', 700);
  svg += adj.svg + (en ? para(16, yd + 22 + adj.height + 2, `${L('doseA')} ${L('doseB')}`, 124, 10, INK_2, 'start') : lines(16, yd + 22 + adj.height + 2, [L('doseA'), L('doseB')], 10, INK_2, 'start')).svg;
  const yw = yd + dh + (en ? 34 : 26);
  const watch = para(42, yw, en ? `${L('watch1')} ${L('watch2')}` : `${L('watch1')}${L('watch2')}`, 560, 11, TEAL, 'start', 700);
  svg += icon('search', 16, yw - 15, 20, TEAL) + watch.svg;
  return { svg, height: yw + watch.height + 4 };
}

// ch17 每一次都會有一點不同：三個來源（磨損的零件、變深的化學品、室溫）用一個括號接到圖表左緣；
// 圖表裡的弧形箭頭順著點往上走，表示慢慢偏移（4.5.0：原本的長箭頭往下斜，和偏移方向相反）。兩面旗子是早發現與晚發現，下方是各自受影響的晶圓
function driftWhy(spec, en, kit) {
  const { L, t, para } = tools(spec, en, kit);
  const yc = 12, cx0 = 220, cx1 = 624, bc = yc + 146;
  const X = i => 238 + i * 22, start = 7, rise = i => (i <= start ? 0 : (i - start) * 7);
  const jit = [-3, 2, -1, 4, -2, 3, -4, 1, 2, -1, 3, -2, 1, 0, -2, 2, -1, 1];
  const ig = 9, ir = 16, xg = X(ig), xr = X(ir), xs = X(start) + 11;
  const yw1 = bc + 54, yw2 = bc + 80, rw = 6.5;
  let svg = card(cx0, yc, cx1 - cx0, bc + 32 - yc, '#ffffff', LINE);
  svg += `<rect x="${cx0 + 8}" y="${bc - 8}" width="${cx1 - cx0 - 16}" height="16" fill="${TEAL_XL}" stroke="${TEAL_L}"/>`;
  svg += para(cx0 + 14, yc + 24, L('same'), 190, 11.5, INK, 'start', 700).svg + t(cx0 + 14, bc - 16, L('stable'), 10.5, TEAL, 'start', 700);
  // 發現的時間點：虛線由旗子一路拉到下方的晶圓列
  svg += `<path d="M${xg} ${yc + 32} V${yw2 + 10} M${xr} ${yc + 32} V${yw2 + 10}" stroke="${MUTED}" stroke-dasharray="3 3"/><path d="M${xs} ${bc + 10} V${yw2 + 10}" stroke="${MUTED}" stroke-dasharray="2 3"/>`;
  svg += flag(xg, yc + 34, GREEN) + flag(xr, yc + 34, RED) + t(xr - 6, yc + 26, L('serious'), 10.5, RED, 'end', 700);
  // 偏移的方向：弧線跟著橘色的點往上，和點保持固定距離
  const ax = X(15) + 6, ay = bc - rise(15) - 20;
  svg += line(`M${X(9) + 8} ${bc - rise(9) - 17}Q${X(12) + 12} ${bc - rise(12) - 14} ${ax - 6} ${ay + 4.5}`, WARM, 2.2) + `<path d="M${ax + 3} ${ay - 1.5}l-11.5 1.2 5.6 8.6z" fill="${WARM}"/>`;
  const dr = para(0, 0, L('drift'), 112, 11, WARM, 'start', 700);
  svg += para(xg + 8, bc - 68 - (dr.height - 14.3), L('drift'), 112, 11, WARM, 'start', 700).svg;
  for (let i = 0; i < 18; i++) {
    const y = bc + jit[i] - rise(i), out = rise(i) > 8;
    svg += `<circle cx="${X(i)}" cy="${y}" r="3.6" fill="${out ? BAD : TEAL}" stroke="${out ? BAD_S : TEAL}"/>`;
  }
  svg += go(cx0 + 10, bc + 22, cx1 - 10, bc + 22, MUTED, 1.2);
  // 左：三個來源，各畫一件會變的東西
  const rows = [yc + 30, yc + 90, yc + 150], art = [
    // 磨損的環形零件：外緣有一段被吃掉
    y => `<path d="M16 ${y}a26 13 0 1 0 52 0a26 13 0 1 0 -52 0ZM28 ${y - 1}a14 6.5 0 1 0 28 0a14 6.5 0 1 0 -28 0Z" fill="#cbd5e1" fill-rule="evenodd" stroke="${INK_2}" stroke-width="1.3"/><path d="M16 ${y}v7a26 13 0 0 0 52 0v-7a26 13 0 0 1 -52 0Z" fill="#94a3b8" stroke="${INK_2}" stroke-width="1.3" stroke-linejoin="round"/>`
      + shape(['#fff4ea', WARM], `M44 ${y + 12}l5 6 4 -5 4 6 4 -7 6 2 3 -12 -5 0 -4 6 -6 3Z`, 1.4),
    // 老化的化學品：同一瓶藥液，顏色由淺變深
    y => [[18, '#fef3c7'], [50, '#b45309']].map(([x, c]) => box([c, ''], x + 1, y - 2, 18, 20, 2) + line(`M${x + 6} ${y - 20}h8v7l6 6v23a3 3 0 0 1 -3 3h-14a3 3 0 0 1 -3 -3v-23l6 -6Z`, INK_2, 1.4) + line(`M${x + 4} ${y - 20}h12`, INK_2, 2.6)).join('') + go(40, y + 7, 49, y + 7, WARM, 1.6),
    // 室溫：溫度計的液柱上下變動
    y => line(`M36 ${y + 7}V${y - 18}a5 5 0 0 1 10 0V${y + 7}`, INK_2, 1.5) + dot([WARM, INK_2], 41, y + 14, 8.4, 1.5) + box([WARM, ''], 38.4, y - 8, 5.2, 18) + [-16, -10, -4, 2].map(d => line(`M50 ${y + d}h4`, INK_2, 1.2)).join('') + go(63, y - 2, 63, y - 17, WARM, 1.6) + go(63, y - 2, 63, y + 13, BEAM, 1.6)
  ];
  const mid = rows[1];
  ['wear', 'age', 'temp'].forEach((k, i) => { const p = para(0, 0, L(k), 102, 11.5, INK, 'start', 700); svg += art[i](rows[i]) + para(80, rows[i] + 5 - (p.height - 15) / 2, L(k), 102, 11.5, INK, 'start', 700).svg; });
  svg += line(`M188 ${rows[0]}h8V${rows[2]}h-8M188 ${mid}h8`, WARM, 1.6) + go(196, mid, cx0 - 1, mid, WARM, 2.2);
  // 下：受影響的晶圓
  const wafers = (x1, y) => {
    const span = x1 - 1 - xs, n = Math.max(2, Math.round(span / 16)), step = (span - 2 * rw - 2) / (n - 1);
    let o = '';
    for (let k = 0; k < n; k++) o += waferTop(+(xs + rw + 1 + k * step).toFixed(1), y, rw, BAD, BAD_S);
    return o;
  };
  svg += wafers(xg, yw1) + wafers(xr, yw2);
  svg += para(xs - 12, yw1 + 4, L('earlier'), xs - 28, 10.5, GREEN, 'end', 700).svg;
  return { svg, height: yw2 + rw + 12 };
}

// ch17 規格界限與管制界限：上半是俯視的道路，下半是同一配色的示意管制圖；左側細虛線把路的邊緣接到規格界限、車道線接到管制界限。
// 碰線的黃點之後軌跡轉回中間（一壓線就修正）；另一條淡色假想軌跡越過路的邊緣（OOS）（技術審查修正）
function limitsRoad(spec, en, kit) {
  const { L, t, para } = tools(spec, en, kit);
  const x0 = 150, x1 = 624, ye1 = 70, yl1 = 90, ym = 114, yl2 = 138, ye2 = 158;
  const solid = y => `<path d="M${x0} ${y} H${x1}" stroke="${INK_2}" stroke-width="2.2"/>`;
  const dashed = y => `<path d="M${x0} ${y} H${x1}" stroke="${AMBER}" stroke-width="1.6" stroke-dasharray="8 5"/>`;
  const car = (x, y, ghost) => `<g${ghost ? ' opacity=".5"' : ''}><rect x="${x}" y="${y}" width="26" height="14" rx="4" fill="${ghost ? '#ffffff' : TEAL_L}" stroke="${ghost ? RED : TEAL}"${ghost ? ' stroke-dasharray="3 2"' : ''} stroke-width="1.3"/><rect x="${x + 16}" y="${y + 3}" width="6" height="8" rx="1.5" fill="#ffffff" stroke="${ghost ? RED : TEAL}" stroke-width=".8"/></g>`;
  let svg = `<rect x="${x0}" y="${ye1}" width="${x1 - x0}" height="${ye2 - ye1}" fill="#f1f5f9"/>` + solid(ye1) + solid(ye2) + dashed(yl1) + dashed(yl2);
  const tx = 330;
  svg += `<path d="M162 ${ym} C190 ${ym + 8} 232 ${ym - 6} 262 ${ym - 14} C292 ${ym - 20} 314 ${yl1} ${tx} ${yl1} C352 ${yl1} 380 ${ym - 6} 420 ${ym} C470 ${ym + 7} 530 ${ym - 5} 588 ${ym - 1}" fill="none" stroke="${TEAL}" stroke-width="1.8" stroke-dasharray="1.5 3.5" stroke-linecap="round"/>`;
  svg += `<path d="M${tx} ${yl1} C352 ${yl1 - 4} 384 ${ye1 + 4} 402 ${ye1 - 2} C412 ${ye1 - 6} 420 ${ye1 - 14} 428 ${ye1 - 22}" fill="none" stroke="${RED}" stroke-width="1.4" stroke-dasharray="3 4" opacity=".55"/>`;
  svg += car(590, ym - 8) + car(424, ye1 - 38, true) + `<circle cx="${tx}" cy="${yl1}" r="5.5" fill="${AMBER_L}" stroke="${AMBER}" stroke-width="1.6"/>`;
  svg += t(318, 28, L('ooc'), 12.5, AMBER, 'end', 800) + para(318, 44, L('touch'), 296, 10.5, AMBER, 'end', 700).svg + `<path d="M322 50 L${tx - 2} ${yl1 - 8}" stroke="${MUTED}" stroke-dasharray="2 2"/>`;
  svg += t(458, 28, L('oos'), 12.5, RED, 'start', 800) + para(458, 44, L('accident'), 162, 10.5, RED, 'start', 700).svg;
  svg += t(132, ye1 + 4, L('edge'), 10.5, INK, 'end', 700) + t(132, yl1 + 4, L('lane'), 10.5, AMBER, 'end', 700);
  // 下半：示意管制圖（中心線只畫不標）
  const ct = 186, ys1 = 200, yc1 = 222, yc0 = 244, yc2 = 266, ys2 = 288;
  svg += `<rect x="${x0}" y="${ct}" width="${x1 - x0}" height="${ys2 + 12 - ct}" fill="#ffffff" stroke="${LINE}"/>` + solid(ys1) + solid(ys2) + dashed(yc1) + dashed(yc2) + `<path d="M${x0} ${yc0} H${x1}" stroke="${TEAL}"/>`;
  const jit = [-8, 5, -3, 9, -6, 2, -9, 6, -2, 8, -5, 3, -7, 4];
  svg += jit.map((d, i) => `<circle cx="${170 + i * 24}" cy="${yc0 + d}" r="3" fill="${TEAL}"/>`).join('');
  svg += `<circle cx="514" cy="${(ys1 + yc1) / 2}" r="5" fill="${AMBER_L}" stroke="${AMBER}" stroke-width="1.6"/><circle cx="574" cy="${ct + 6}" r="5" fill="${BAD}" stroke="${BAD_S}" stroke-width="1.6"/>`;
  svg += t(132, ys1 + 4, L('spec'), 10.5, INK, 'end', 700) + t(132, yc1 + 4, L('cl'), 10.5, AMBER, 'end', 700);
  // 左側細虛線：路的邊緣接規格界限、車道線接管制界限
  svg += `<path d="M${x0} ${ye2} H146 V${ys1} H${x0}" fill="none" stroke="${INK_2}" stroke-dasharray="2 2"/><path d="M${x0} ${yl2} H141 V${yc1} H${x0}" fill="none" stroke="${AMBER}" stroke-dasharray="2 2"/>`;
  // 圖例：左欄兩種界限的定義，右欄兩種點的意義
  const y1 = ys2 + 36, cw = 284;
  const join = (a, b, sep) => (en ? `${a}${sep === '，' ? ',' : ';'} ${b}` : `${a}${sep}${b}`);
  const cells = [
    [16, y => `<path d="M16 ${y - 4} H34" stroke="${INK_2}" stroke-width="2.2"/>`, null, L('specDef')],
    [16, y => `<path d="M16 ${y - 4} H34" stroke="${AMBER}" stroke-width="1.6" stroke-dasharray="5 3"/>`, null, join(L('clDef'), L('narrower'), '，')],
    [332, y => `<circle cx="338" cy="${y - 4}" r="5" fill="${AMBER_L}" stroke="${AMBER}" stroke-width="1.6"/>`, ['oocT', AMBER], join(L('unusual'), L('notBad'), '；')],
    [332, y => `<circle cx="338" cy="${y - 4}" r="5" fill="${BAD}" stroke="${BAD_S}" stroke-width="1.6"/>`, ['oosT', RED], join(L('already'), L('mrb'), '；')]
  ];
  let yl = y1, yr = y1, bottom = y1;
  cells.forEach(([x, sym, head, body], i) => {
    const left = i < 2, yy = left ? yl : yr;
    let h = 0, o = sym(yy);
    if (head) { o += t(x + 24, yy, L(head[0]), 11, head[1], 'start', 800); h += 15; }
    const p = para(x + 24, yy + h, body, cw - 24, 10.5, INK_2, 'start');
    o += p.svg; h += p.height + 10;
    svg += o;
    if (left) yl += h; else yr += h;
    bottom = Math.max(bottom, left ? yl : yr);
  });
  return { svg, height: bottom + 2 };
}

// ch17 實驗設計與分批實驗：同一批晶圓分成三組，三條色帶穿過同一排灰色站點（同一站、同一做法），只有一站分成三格放各組的條件卡；
// 右邊比較各組結果與理由；下方小框對照「一次只改一個參數」與 DOE「同時改變多個因子」（技術審查修正：不畫成單一旋鈕轉不同角度）
function splitLot(spec, en, kit) {
  const { L, t, para, arrow, icon } = tools(spec, en, kit);
  const G = [[BLUE_XL, BLUE], [AMBER_XL, AMBER], [PINK_L, PINK]];
  const ly = [82, 108, 134], lx0 = 140, lx1 = 452;
  let svg = t(16, 26, L('splitName'), 13, INK, 'start', 800);
  svg += lotAt(icon, 42, 108, INK_2, 40) + para(42, 148, L('lot'), 84, 10.5, INK, 'middle', 700).svg + arrow(66, 108, 86, 108, MUTED, 1.3);
  svg += para(112, 48, L('groups'), 96, 10.5, INK, 'middle', 700).svg;
  ly.forEach((y, i) => {
    svg += `<rect x="${lx0}" y="${y - 8}" width="${lx1 - lx0}" height="16" rx="8" fill="${G[i][0]}" stroke="${G[i][1]}" stroke-width=".8"/>`;
    for (let k = 0; k < 3; k++) svg += `<ellipse cx="112" cy="${y + 4 - k * 3.4}" rx="13" ry="3.4" fill="#ffffff" stroke="${G[i][1]}"/>`;
  });
  svg += arrow(128, 108, lx0 - 2, 108, MUTED, 1.3);
  const gray = [168, 228, 348, 408], sx = 288, sw = 40, st = ly[0] - 16, sh = ly[2] - ly[0] + 32;
  svg += gray.map(x => `<rect x="${x}" y="${st}" width="${sw}" height="${sh}" rx="5" fill="#e2e8f0" stroke="${MUTED}" opacity=".95"/>`).join('');
  const POS = [[0.2, 0.8, 0.5], [0.75, 0.3, 0.9], [0.5, 0.95, 0.1]];
  ly.forEach((y, i) => { svg += `<rect x="${sx}" y="${y - 12}" width="${sw}" height="24" rx="4" fill="#ffffff" stroke="${G[i][1]}" stroke-width="1.4"/>` + condCard(sx, y, G[i][1], POS[i]); });
  const same = para(318, 46, L('same'), 260, 10.5, INK_2, 'middle', 700);
  svg += same.svg + gray.map(x => `<path d="M${x + sw / 2} ${46 + same.height - 8} V${st - 2}" stroke="${MUTED}" stroke-dasharray="2 2"/>`).join('');
  svg += para(sx + sw / 2, st + sh + 16, L('diff'), 200, 10.5, INK, 'middle', 700).svg;
  // 右：比較各組結果
  const bx = 486, base = 142;
  svg += arrow(lx1 + 4, 108, bx - 8, 108, MUTED, 1.3) + para(555, 58, L('compare'), 136, 11, INK, 'middle', 700).svg;
  [[46, 0], [62, 1], [34, 2]].forEach(([h, i], k) => { svg += `<rect x="${bx + 14 + k * 34}" y="${base - h}" width="22" height="${h}" fill="${G[i][0]}" stroke="${G[i][1]}" stroke-width="1.2"/>`; });
  svg += `<path d="M${bx + 4} ${base} H${bx + 120}" stroke="${INK_2}"/>`;
  const fair = para(555, base + 18, L('fair'), 136, 11, TEAL, 'middle', 700), why = para(555, base + 18 + fair.height, L('why'), 136, 10, INK_2);
  svg += fair.svg + why.svg;
  // 下方 DOE 小框
  const top = Math.max(base + 18 + fair.height + why.height, st + sh + 34) + 14;
  const one = para(98, top + 50, L('oneAtTime'), 196, 10.5, MUTED, 'start');
  const sev = para(414, top + 50, L('several'), 200, 10.5, TEAL, 'start', 700), few = para(414, top + 52 + sev.height, L('fewest'), 200, 10, INK_2, 'start');
  const ch = Math.max(one.height, sev.height + few.height + 2) + 44;
  svg += card(16, top, 608, ch, LIGHT, LINE) + t(30, top + 24, L('doe'), 12, INK, 'start', 800);
  svg += knob(60, top + 52, 14, 40, MUTED) + xmark(78, top + 38, 4.5, RED) + one.svg;
  svg += knob(334, top + 52, 12, -50, TEAL) + knob(362, top + 52, 12, 30, TEAL) + knob(390, top + 52, 12, 110, TEAL) + sev.svg + few.svg;
  return { svg, height: top + ch + 6 };
}

// ch17 條例總覽（4.5.0）：上排的規格線（實線）距離都一樣，鐘形越窄，兩側超出的部分越少。曲線寬度按半幅等於 3、4、5.5 個標準差畫，
// 面積相同所以越窄越高；超出規格的尾巴在圈裡放大示意。最左格是同樣寬窄、但沒有置中的製程。下排是 SPC 觸發攔截與 APC 四種作法
function cpkLadder(spec, en, kit) {
  const { L, t, para, breakAt, icon } = tools(spec, en, kit);
  const kv = (k, v) => (en ? `${L(k)}: ${L(v)}` : `${L(k)}：${L(v)}`);
  const y0 = 12, base = y0 + 122, half = 50, w0 = 148, gx = 176, cw = 448 / 3;
  const gauss = (cx, sg, k = 640, x0 = -half - 14, x1 = half + 14) => Array.from({ length: 61 }, (_, i) => { const x = x0 + ((x1 - x0) * i) / 60; return `${i ? 'L' : 'M'}${(cx + x).toFixed(1)} ${(base - (k / sg) * Math.exp(-((x / sg) ** 2) / 2)).toFixed(1)}`; }).join('');
  const limits = cx => `<path d="M${cx - half} ${base - 74} V${base + 6} M${cx + half} ${base - 74} V${base + 6}" stroke="${INK}" stroke-width="2.2"/><path d="M${cx - half - 18} ${base} H${cx + half + 18}" stroke="${INK_2}"/>`;
  const notes = [para(0, 0, kv('threshK', 'base'), cw - 14, 11).height, breakAt(0, 0, kv('reqK', 'mandate'), '多晶粒', cw - 10, 11).height];
  const top = base + 62 + 24 + Math.max(...notes) - y0;
  // 左格：Cp 只看寬窄（虛線，置中），Cpk 計入偏移（實線，靠近一側的規格線）
  const c0 = 16 + w0 / 2, sg0 = half / 4;
  let svg = card(16, y0, w0, top, '#ffffff', LINE) + para(c0, y0 + 24, L('capT'), w0 - 14, 13, INK, 'middle', 800).svg + limits(c0)
    + `<path d="${gauss(c0, sg0)}" fill="none" stroke="${MUTED}" stroke-width="1.8" stroke-dasharray="4 3"/><path d="${gauss(c0 + 24, sg0, 640, -half - 34, half - 10)} V${base} H${c0 - half - 10} Z" fill="${TEAL_L}" fill-opacity=".55" stroke="${TEAL}" stroke-width="2"/>`
    + go(c0, base - 58, c0 + 24, base - 58, WARM, 2) + breakAt(c0, base + 30, kv('defK', 'capDef'), 'Cpk', w0 - 18, 11, INK_2, 'middle', 400).svg;
  // 右三格：Cpk 由低到高
  svg += card(gx, y0, 448, top, '#ffffff', LINE);
  const col = [['c100', 'ppm100', half / 3, 12], ['c133', 'ppm133', half / 4, 5], ['c167', 'ppm167', half / 5.5, 0]];
  const ys = base + 62;
  col.forEach(([c, , sg, tail], i) => {
    const cx = gx + cw * (i + 0.5);
    if (i) svg += `<path d="M${gx + cw * i} ${y0 + 12} V${y0 + top - 12}" stroke="#e2e8f0"/>`;
    svg += t(cx, y0 + 24, L(c), en ? 13.5 : 14, INK, 'middle', 800) + `<path d="${gauss(cx, sg)} V${base} H${cx - half - 14} Z" fill="${TEAL_L}" fill-opacity=".55" stroke="${TEAL}" stroke-width="2"/>` + limits(cx);
    // 尾巴放大：圈裡是規格線外的部分
    const zx = cx + half + 9, zy = base - 34;
    svg += `<circle cx="${zx}" cy="${zy}" r="14" fill="#ffffff" stroke="${WARM}" stroke-width="1.5"/>` + (tail ? shape([BAD, BAD_S], `M${zx - 6} ${zy + 8}v${-tail}q5 ${tail * 0.75} 16 ${tail}Z`, 1) : '') + line(`M${zx - 6} ${zy - 11}V${zy + 8}M${zx - 11} ${zy + 8}H${zx + 11}`, INK, 1.4) + line(`M${zx} ${zy + 14}V${base - 2}`, WARM, 1.2, '2 2');
  });
  svg += t(gx + 224, base + 30, L('fallout'), 11, INK_2, 'middle', 700) + `<path d="M${gx + 14} ${base + 26} H${gx + 176} M${gx + 272} ${base + 26} H${gx + 434}" stroke="${LINE}"/>` + `<rect x="${gx + 6}" y="${ys - 16}" width="436" height="23" rx="6" fill="#fff4ea" stroke="#f0c9a4"/>`;
  svg += col.map(([, p], i) => t(gx + cw * (i + 0.5), ys, L(p), en ? 11 : 12, RED, 'middle', 700)).join('');
  svg += para(gx + cw * 1.5, ys + 24, kv('threshK', 'base'), cw - 14, 11, INK_2).svg + breakAt(gx + cw * 2.5, ys + 24, kv('reqK', 'mandate'), '多晶粒', cw - 10, 11, INK_2, 'middle', 400).svg;
  // 下排左：SPC 判異規則。點往管制界限（虛線）走，一超出就扣住這一批和腔體，還沒碰到規格界限（實線）
  const yb = y0 + top + 12, x1 = 16, x2 = 328, cc = yb + 74;
  svg += card(x1, yb, 296, 0) + t(x1 + 12, yb + 22, L('spcT'), 12.5, TEAL, 'start', 800);
  svg += line(`M${x1 + 14} ${cc - 38}h176M${x1 + 14} ${cc + 38}h176`, INK, 2) + line(`M${x1 + 14} ${cc - 22}h176M${x1 + 14} ${cc + 22}h176`, WARM, 1.4, '5 3') + line(`M${x1 + 14} ${cc}h176`, TEAL, 1);
  const pts = [4, -5, 3, 6, -2, 2, -3, -8, -13, -18, -28];
  svg += line(pts.map((v, i) => `${i ? 'L' : 'M'}${x1 + 22 + i * 16} ${cc + v}`).join(''), TEAL, 1.2) + pts.map((v, i) => dot(i === 10 ? [BAD, BAD_S] : [TEAL, ''], x1 + 22 + i * 16, cc + v, i === 10 ? 5 : 3.2, 1.4)).join('');
  svg += go(x1 + 192, cc - 28, x1 + 212, cc - 28, WARM, 1.8) + foup(x1 + 220, cc - 34, 0.72) + machine(x1 + 256, cc - 28, 30, 26, WARM) + [x1 + 234, x1 + 271].map(x => line(`M${x - 5} ${cc + 14}v-4a5 5 0 0 1 10 0v4`, WARM, 2) + box([WARM, ''], x - 8, cc + 14, 16, 12, 2) + dot(['#ffffff', ''], x, cc + 20, 1.9)).join('');
  const kw = Math.max(...['limK', 'purK', 'intK'].map(k => textW(L(k), 11))) + (en ? 14 : 12);
  let yy = cc + 62;
  [['limK', 'limV'], ['purK', 'purV'], ['intK', 'intV']].forEach(([k, v]) => { const p = para(x1 + 12 + kw, yy, L(v), 296 - 22 - kw, 11, INK_2, 'start'); svg += t(x1 + 12, yy, L(k), 11, INK, 'start', 700) + p.svg; yy += p.height + 5; });
  // 下排右：APC 四大支柱，各一張小圖
  svg += t(x2 + 12, yb + 22, L('apcT'), 12.5, TEAL, 'start', 800);
  const rows = [['r2rK', 'r2rV'], ['fdcK', 'fdcV'], ['vmK', 'vmV'], ['pdmK', 'pdmV']], rh = en ? 50 : 45, mini = [
    // 逐批微調：每過一批，旋鈕就多轉一點
    [0, 1, 2].map(k => { const a = (-50 + k * 45) * Math.PI / 180; return dot(['#ffffff', TEAL], 13 + k * 26, 17, 10, 1.5) + line(`M${13 + k * 26} 17l${(7.5 * Math.sin(a)).toFixed(1)} ${(-7.5 * Math.cos(a)).toFixed(1)}`, TEAL, 2.2); }).join(''),
    // 加工中：曲線突然尖起，超出界限
    box(['#ffffff', SLATE], 0, 1, 78, 32, 2) + line('M4 9h70', WARM, 1.2, '4 3') + line('M4 24l10 -2 9 3 10 -2 5 0 4 -19 4 20 10 -2 9 2 8 -1', BEAM, 1.7) + ring(42, 8, 6),
    // 以感測曲線預測：第一片實測（實線），其餘由曲線推算（虛線）
    line('M2 5q6 -5 12 1t12 0 12 0 12 0 12 0 12 0', BEAM, 1.6) + [0, 1, 2, 3].map(k => `<circle cx="${10 + k * 19}" cy="22" r="8" fill="${k ? '#ffffff' : TEAL_L}" stroke="${TEAL}" stroke-width="1.5"${k ? ' stroke-dasharray="3 2"' : ''}/>` + (k ? go(10 + k * 19, 8, 10 + k * 19, 15, BEAM, 1) : '')).join(''),
    // 預測性維護：健康狀況往下走，碰到虛線之前就安排維修
    axes(2, 3, 70, 29) + line('M5 7q32 1 44 13', TEAL, 2) + line('M49 20q8 4 14 9', MUTED, 1.5, '3 2') + line('M5 27h62', WARM, 1.2, '4 3') + `<svg x="42" y="0" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="${WARM}" stroke-width="2.4" stroke-linecap="round"><path d="M4.5 19.5 12.5 11.5"/><path d="M21 8A5 5 0 1 1 16 3M21 8h-2.8M16 3v2.8"/></svg>`
  ];
  rows.forEach(([k, v], i) => {
    const y = yb + 34 + i * rh, p = para(0, 0, L(v), 176, 11, INK_2, 'start');
    svg += (i ? `<path d="M${x2 + 12} ${y - 4} H${x2 + 284}" stroke="#e2e8f0"/>` : '') + `<g transform="translate(${x2 + 14} ${y})">${mini[i]}</g>` + t(x2 + 106, y + 13 - (p.height > 16 ? 3 : 0), L(k), 11.5, INK, 'start', 700) + para(x2 + 106, y + 28 - (p.height > 16 ? 3 : 0), L(v), 182, 11, INK_2, 'start').svg;
  });
  const h = Math.max(yy - 6 - yb, 34 + rows.length * rh);
  svg = svg.replace(card(x1, yb, 296, 0), card(x1, yb, 296, h) + card(x2, yb, 296, h));
  return { svg, height: yb + h + 10 };
}

// ch17 現場異常徵兆：上半照搬被取代的分支方框圖，第二列展開「量測假值如何污染 R2R」。A 量測頭對焦在灰塵上，B 讀值跳出 CD 暴增，
// 之後分兩路：未設防呆直接採信 → C 極端補償 → D 下一批晶圓被做壞；有三重防呆閘門 → 假值被擋在盾牌前，下一批正常（技術審查修正）
function r2rPoison(spec, en, kit) {
  const { L, t, para, arrow, mark, icon } = tools(spec, en, kit);
  const tree = treeRow(L, para, arrow, 12, 'root', [['b0', 'l0'], ['b1', 'l1'], ['b2', 'l2']], 1);
  const py = tree.bottom + 26;
  let svg = tree.zoom(py) + tree.svg, band = '';
  // A：灰塵與量測頭
  const ax = 74, sy = py + 96;
  band += mark(30, py + 22, 'A') + `<rect x="28" y="${sy}" width="92" height="10" fill="${SI_CH}" stroke="${INK_2}"/><circle cx="${ax}" cy="${sy - 4.5}" r="4.5" fill="${MUTED}"/>`
    + `<path d="M${ax - 14} ${py + 40} h28 l-6 14 h-16 z" fill="${LIGHT}" stroke="${INK_2}" stroke-linejoin="round"/><path d="M${ax - 8} ${py + 56} L${ax} ${sy - 9} L${ax + 8} ${py + 56}" fill="none" stroke="${BLUE}" stroke-dasharray="2 2"/>`;
  band += para(ax, sy + 26, L('dust'), 112, 10.5, INK, 'middle', 700).svg;
  // B：讀值框
  const bx = 144, by = py + 50;
  band += arrow(124, by + 24, bx - 4, by + 24, MUTED, 1.3) + mark(bx + 6, py + 22, 'B') + card(bx, by, 96, 52, '#fff1f2', RED, 6)
    + t(bx + 48, by + 19, L('spike'), 11, RED, 'middle', 800) + t(bx + 46, by + 42, L('v15'), 17, RED, 'end', 800) + t(bx + 50, by + 42, L('nm'), 11, RED, 'start', 700);
  // 上路：未設防呆直接採信
  const yu = py + 52;
  band += arrow(bx + 100, by + 14, 372, yu, RED, 1.6) + para(296, py + 26, L('unguarded'), 136, 10.5, RED, 'middle', 700).svg;
  band += mark(382, yu - 30, 'C') + `<path d="M${400 - 19} ${yu + 10} A21 21 0 1 1 ${400 + 19} ${yu + 10}" fill="none" stroke="${LINE}" stroke-width="3"/>` + knob(400, yu, 15, 132, RED, '#fff1f2')
    + para(400, yu + 34, L('extreme'), 150, 10.5, RED, 'middle', 700).svg;
  band += arrow(424, yu, 536, yu, RED, 1.6) + mark(538, yu - 30, 'D') + waferTop(560, yu, 18, BAD, BAD_S) + xmark(560, yu, 6, RED) + para(560, yu + 34, L('nextLot'), 112, 10.5, INK, 'middle', 700).svg;
  // 下路：三重防呆閘門
  const gx = 306, gw = 186, rows = en ? [`${L('g1a')} ${L('g1b')} ${L('gof')} ${L('v098')}`, L('outliers'), L('clamp')] : [`${L('g1a')} ${L('gof')} ${L('v098')} ${L('g1b')}`, L('outliers'), L('clamp')];
  const rp = rows.map(r => para(0, 0, r, gw - 34, 10.5));
  const gh = 40 + rp.reduce((s, p) => s + p.height + 6, 0), gy = Math.max(yu + 74, sy + 50);
  const fy = gy + gh / 2;
  band += arrow(bx + 48, by + 56, gx - 24, fy - 6, MUTED, 1.3) + `<rect x="${gx - 20}" y="${fy - 9}" width="19" height="18" rx="3" fill="#fff1f2" stroke="${RED}" stroke-width="1.3"/><path d="M${gx - 10.5} ${fy - 5} l4.5 8 h-9 z" fill="none" stroke="${RED}" stroke-width="1.2" stroke-linejoin="round"/>`;
  band += card(gx, gy, gw, gh, TEAL_XL, TEAL, 8) + icon('shield-check', gx + 10, gy + 8, 22, TEAL) + t(gx + 38, gy + 24, L('gate'), 11.5, TEAL, 'start', 800);
  let yy = gy + 46;
  rows.forEach((r, i) => { band += `<circle cx="${gx + 16}" cy="${yy - 4}" r="2.6" fill="${TEAL}"/>` + para(gx + 24, yy, r, gw - 34, 10.5, INK_2, 'start').svg; yy += rp[i].height + 6; });
  const cy = gy + gh / 2;
  band += arrow(gx + gw + 4, cy, 518, cy, TEAL, 1.6) + knob(536, cy, 13, 20, TEAL) + arrow(552, cy, 572, cy, TEAL, 1.6) + waferTop(594, cy, 17, TEAL_XL, TEAL) + tick(594, cy, 1.1);
  const bottom = Math.max(gy + gh, yu + 34 + 40) + 14;
  svg += card(16, py, 608, bottom - py, '#ffffff', AMBER) + band;
  return { svg, height: bottom + 12 };
}

// ── 小場景（4.5.0）：三大控制定律與效果 ──
const runPts = [0, -5, 4, -8, 6, -2, 7, -6, 3];
// 休哈特管制圖：點在上下管制界限（虛線）之間，右側是把點投影成的鐘形分佈
const shewhartChart = () => box(['#ffffff', '#94a3b8'], 6, 8, 138, 74, 2) + line('M10 26H112M10 64H112', WARM, 1.6, '5 3') + line('M10 45H112', TEAL, 1.2) + line(runPts.map((v, i) => `${i ? 'L' : 'M'}${16 + i * 11} ${45 + v * 1.6}`).join(''), BEAM, 1.2)
  + runPts.map((v, i) => dot([BEAM, ''], 16 + i * 11, 45 + v * 1.6, 3)).join('') + shape(['#99f6e4', TEAL], 'M114 18C114 34 138 32 138 45S114 56 114 72Z', 1.6);
// 分清兩種線：點超出管制線（虛線）就要處理，但還在規格線（實線）裡面
const limitsApart = () => box(['#ffffff', '#94a3b8'], 6, 4, 138, 82, 2) + box(['#ccfbf1', ''], 10, 30, 130, 30) + line('M10 12H140M10 78H140', INK, 2.6) + line('M10 30H140M10 60H140', WARM, 1.6, '5 3') + line('M10 45H140', TEAL, 1.2)
  + [0, -5, 4, -7, 5, -2, 6].map((v, i) => dot([BEAM, ''], 18 + i * 13, 45 + v * 1.6, 3)).join('') + dot(['#fdba74', WARM], 113, 21, 4.6, 1.5) + ring(113, 21, 9);
// EWMA 回饋：越近的批權重越高（長條越高），加權後轉動機台的配方旋鈕
const ewmaLoop = () => [8, 13, 20, 30].map((h, i) => box(['#7dd3fc', BEAM], 10 + i * 17, 46 - h, 11, h, 1) + foup(8 + i * 17, 54, 0.36)).join('') + line('M8 46H74', SLATE, 1.4) + go(76, 26, 94, 26, GO, 2.2)
  + dial(118, 26, 12, 45)
  + go(118, 46, 118, 58, GO, 2.2) + box('steel', 96, 60, 44, 24, 3) + box(['#ffffff', SLATE], 102, 64, 32, 9, 1.5, 1) + oval('si', 118, 78, 13, 2.6);
// 研磨墊越磨越薄，調整量逐批往上補，產出一直維持在目標線上
const wearTrim = () => [0, 1, 2, 3].map(i => box('steel', 10 + i * 34, 78, 28, 6, 1) + box('res', 10 + i * 34, 64 + i * 3, 28, 14 - i * 3, 0.5)).join('') + line('M10 52h28V46h34V40h34V34h32', WARM, 2.2) + line('M10 18H140', TEAL, 1.2, '5 3') + [16, 32, 50, 66, 84, 100, 118, 134].map((x, i) => dot([TEAL, ''], x, 18 + [1, -2, 2, -1, 2, -2, 1, -1][i], 3.2)).join('');
// 多變量：腔體上好幾個感測器的曲線，合成一個健康指標
const sensorFusion = () => box('steel', 6, 14, 44, 64, 4) + box(['#ede9fe', ION], 12, 26, 32, 26, 2) + box('gate', 14, 58, 28, 6, 1) + oval('si', 28, 57, 14, 3) + [[50, 22], [50, 40], [50, 58]].map(([x, y]) => dot([BEAM, ''], x, y, 3.2)).join('')
  + [0, 1, 2].map(i => line(`M56 ${22 + i * 18}${[['q5 -8 10 0t10 0 10 0'], ['l7 -5 6 7 7 -6 10 4'], ['h9v-6h9v6h12']][i]}`, [BEAM, SLATE, ION][i], 1.7)).join('') + go(90, 40, 102, 40, GO, 2.2)
  + box(['#ffffff', SLATE], 106, 16, 38, 48, 2) + line('M109 27h32', WARM, 1.4, '4 3') + line('M110 50l6 -5 6 4 6 -7 6 5 6 -3', GO, 2.2);
// 微弧放電：曲線一冒出尖峰就在當下停住；沒有抽測到的晶圓（虛線圈）也有預測值
const arcStop = () => box(['#ffffff', SLATE], 6, 6, 92, 44, 2) + line('M10 18H94', WARM, 1.4, '4 3') + line('M10 38l8 -2 8 3 8 -2 8 2 7 -1 4 -26 4 25', BEAM, 2) + ring(53, 15, 8) + line('M66 10V47', WARM, 2.4) + line('M68 38h26', '#94a3b8', 1.6, '2 3') + shape(['#ffffff', WARM], 'M115 16h12l8 8v12l-8 8h-12l-8 -8v-12Z', 2.2) + line('M114 30h14', WARM, 3)
  + [0, 1, 2, 3, 4].map(i => `<circle cx="${19 + i * 28}" cy="71" r="11" fill="${i === 1 ? '#99f6e4' : '#ffffff'}" stroke="${TEAL}" stroke-width="1.6"${i === 1 ? '' : ' stroke-dasharray="3 2"'}/>` + line(`M${13 + i * 28} ${74 - (i % 3)}l4 -4 4 3 4 -5`, i === 1 ? TEAL : BEAM, 1.5)).join('');

export const PICTORIALS = { shewhartChart, limitsApart, ewmaLoop, wearTrim, sensorFusion, arcStop, cpkParking, r2rFdc, driftWhy, limitsRoad, splitLot, cpkLadder, r2rPoison };
export { cpkParking, r2rFdc, driftWhy, limitsRoad, splitLot, cpkLadder, r2rPoison };
