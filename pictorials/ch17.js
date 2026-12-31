// ch17 的段落實物示意圖繪製函式（自 pictorials.js 依章拆出，函式內容未改）；共用配色與工具在 pictorials/shared.js。
// 章節頁經 section-diagrams.js 的 loadSectionDiagrams 只載入本章這一檔。
import { box, shape, dot, oval, line, go, ring, foup, machine, axes, good as okMark, bad as noMark, SLATE, WARM, VIOLET as ION, TEAL as GO, BLUE as BEAM } from './scenes.js';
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
  DIE_C,
  card,
  tick,
  xmark,
  textW,
  caseRow,
  BAD,
  BAD_S,
  knob,
  flag,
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
  // 左：Run-to-Run
  let svg = t(30, y0 + 22, L('r2r'), 14, INK, 'start', 700);
  svg += chip(130, y0 + 21, L('between')).svg;
  const ya = y0 + 36;
  // 前幾批的線寬比目標（虛線）寬，曝光旋鈕由灰色的舊位置轉到新位置，下一批的線寬回到虛線上（4.5.0）。
  // 每一條線的正上方是它那一批的晶圓盒：橘色是量過的前幾批，青色是還沒做的下一批（4.9.0）
  const cd = (x, half, m) => foup(x - 13.2, ya + 1, 0.66, m) + line(`M${x} ${ya + 30}V${ya + 38}`, m[1], 1.4, '2 2') + shape(m, `M${x - half} ${ya + 70}l3 -27h${2 * half - 6}l3 27Z`, 1.2) + line(`M${x - 13} ${ya + 70}V${ya + 37}M${x + 13} ${ya + 70}V${ya + 37}`, INK_2, 1.3, '3 2');
  const slab = x => `<rect x="${x}" y="${ya + 70}" width="86" height="9" fill="#c7d2dc" stroke="${INK_2}"/>`, dx = 164;
  svg += slab(30) + cd(52, 18, [BAD, BAD_S]) + cd(94, 18, [BAD, BAD_S]) + go(120, ya + 54, 138, ya + 54, GO, 2)
    + dial(dx, ya + 56, 14.5, 60, -30) + `<path d="M${dx - 21} ${ya + 36} A28 28 0 0 1 ${dx + 20} ${ya + 36}" fill="none" stroke="${TEAL}" stroke-width="2"/><path d="M${dx + 25} ${ya + 42.5}l-8.5 -5 6.8 -4.6z" fill="${TEAL}"/>`
    + go(190, ya + 54, 208, ya + 54, GO, 2) + slab(214) + cd(257, 13, ['#99f6e4', TEAL]);
  const l1 = para(30, ya + 100, L('basedOn'), 270, 11, INK, 'start', 700), l2 = para(30, ya + 100 + l1.height, L('tune'), 270, 11, INK, 'start', 700);
  let yl = ya + 100 + l1.height + l2.height + 2;
  const l3 = para(30, yl, en ? `${L('exIf')}, ${L('exThen')}` : `${L('exIf')}，${L('exThen')}`, 270, 10.5, INK_2, 'start'); yl += l3.height + 2;
  // 正文的第二個例子：研磨墊磨損（2.32.0 併入）
  const l3b = para(30, yl, en ? `${L('padIf')}, ${L('padThen')}` : `${L('padIf')}，${L('padThen')}`, 270, 10.5, INK_2, 'start'); yl += l3b.height + 2;
  const l4 = para(30, yl, L('shower'), 270, 10.5, MUTED, 'start'); yl += l4.height;
  svg += l1.svg + l2.svg + l3.svg + l3b.svg + l4.svg;
  // 右：FDC，製程進行中看感測器曲線，一不正常就警報
  svg += t(342, y0 + 22, L('fdc'), 14, INK, 'start', 700) + chip(386, y0 + 21, L('during')).svg;
  svg += `<rect x="342" y="${ya + 6}" width="70" height="72" rx="6" fill="${LIGHT}" stroke="${INK_2}"/><rect x="352" y="${ya + 56}" width="50" height="5" fill="${DIE_C}" stroke="${INK_2}" stroke-width=".6"/>`
    + [[350, ya + 20], [404, ya + 20], [377, ya + 15]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="${BLUE}"/>`).join('') + arrow(415, ya + 42, 433, ya + 42, BLUE);
  svg += `<rect x="436" y="${ya + 2}" width="176" height="80" rx="4" fill="#ffffff" stroke="${LINE}"/><path d="M442 ${ya + 24} H606 M442 ${ya + 62} H606" stroke="${MUTED}" stroke-dasharray="3 3"/>`
    + `<path d="M442 ${ya + 44} L470 ${ya + 41} L498 ${ya + 45} L520 ${ya + 42} L534 ${ya + 40} L544 ${ya + 10} L554 ${ya + 44} L606 ${ya + 42}" fill="none" stroke="${BLUE}" stroke-width="1.8"/>`
    + `<path d="M568 ${ya + 28} l11 -19 l11 19 z" fill="#fff1f2" stroke="${RED}" stroke-width="1.6" stroke-linejoin="round"/><path d="M579 ${ya + 15} v6 M579 ${ya + 24} v.5" stroke="${RED}" stroke-width="2" stroke-linecap="round"/>`;
  const r1 = para(342, ya + 100, L('sensorData'), 270, 11, INK, 'start', 700); let yr = ya + 100 + r1.height;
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
  // 下段：兩張共用橫軸的走勢（不放數字）。階梯碰到上限的同時，量測結果才跳離目標；整塊在手機一段的寬度內（4.7.0）
  const y2 = yApc + 30, bw = 342, x0 = 16;
  svg += `<path class="wide-only" d="M16 ${y2 - 18} H624" stroke="${LINE}"/>` + t(x0 + bw / 2, y2, L('hide'), 13, INK, 'middle', 700);
  const X = i => x0 + 24 + i * 36, n = 9, hit = 6;
  const yu = y2 + 34, uh = 102, yd = yu + uh + 28, dh = 104;
  svg += t(x0, yu - 8, L('measurements'), 11.5, INK, 'start', 700) + t(x0, yd - 8, L('adjustments'), 11.5, INK, 'start', 700)
    + `<rect x="${x0}" y="${yu}" width="${bw}" height="${uh}" rx="4" fill="#ffffff" stroke="${LINE}"/><rect x="${x0}" y="${yd}" width="${bw}" height="${dh}" rx="4" fill="#ffffff" stroke="${LINE}"/>`;
  const tgt = yu + 48, vx = X(hit) + 18;
  svg += `<path d="M${x0 + 4} ${tgt} h${bw - 8}" stroke="${TEAL}" stroke-dasharray="5 3"/>`;
  const jitter = [-3, 2, -1, 3, -2, 1, -1], jump = [-22, -34];
  for (let i = 0; i < n; i++) svg += `<circle cx="${X(i)}" cy="${i <= hit ? tgt + jitter[i] : tgt + jump[i - hit - 1]}" r="4" fill="${i <= hit ? TEAL : RED}"/>`;
  svg += line(`M${X(hit)} ${tgt + jitter[hit]}L${X(hit + 1)} ${tgt + jump[0]}L${X(hit + 2)} ${tgt + jump[1]}`, RED, 1.2, '3 3');
  const near = para(x0 + 10, yu + 17, en ? `${L('nearTarget')}, ${L('looksNormal')}` : `${L('nearTarget')}，${L('looksNormal')}`, 228, 11, TEAL, 'start', 600);
  svg += near.svg + L('burst').split(/(?<=，)|(?=一次)/).map((s, i) => para(vx + 7, tgt + 15 + i * 14.3, s, x0 + bw - vx - 9, 11, RED, 'start', 700).svg).join(''); // 中文在詞的中間不換行
  // 調整量：一階一階往上爬，碰到上限後就補不動了
  const lim = yd + 14;
  let path = `M${X(0) - 18} ${yd + dh - 8}`;
  for (let i = 0; i < n; i++) path += ` V${(lim + (dh - 22) * (1 - Math.min(i, hit) / hit)).toFixed(1)} H${X(i) + 18}`;
  svg += `<path d="M${x0 + 4} ${lim} h${bw - 8}" stroke="${RED}" stroke-width="1.4" stroke-dasharray="5 3"/><path d="${path}" fill="none" stroke="${AMBER}" stroke-width="2.4"/>`;
  svg += para(vx + 7, lim + 17, L('runsOut'), x0 + bw - vx - 9, 11, RED, 'start', 700).svg + para(x0 + 10, lim + 17, L('worse'), 130, 11, AMBER, 'start', 600).svg;
  svg += `<path d="M${vx} ${yu + 4} V${yd - 2} M${vx} ${yd + 2} V${yd + dh - 4}" stroke="${RED}" stroke-width="1.4" stroke-dasharray="2 3"/>`;
  // 右：旋鈕一次比一次轉得更多，直到轉到底；要盯的就是這個調整量
  const nx = 382, nw = 242, dy = yu + 26;
  svg += [-60, 10, 75, 135].map((deg, i) => dial(nx + 24 + i * 62, dy, 15, deg, i ? [-60, 10, 75][i - 1] : undefined) + (i < 3 ? go(nx + 50 + i * 62, dy, nx + 60 + i * 62, dy, AMBER, 1.8) : '')).join('');
  const dose = en ? para(nx + nw / 2, dy + 46, `${L('doseA')} ${L('doseB')}`, nw - 10, 11.5, INK_2) : lines(nx + nw / 2, dy + 46, [L('doseA'), L('doseB')], 11.5, INK_2);
  const wy = dy + 46 + dose.height + 10, watch = en ? para(nx + 42, wy + 24, `${L('watch1')} ${L('watch2')}`, nw - 54, 12, TEAL, 'start', 700) : lines(nx + 42, wy + 24, [L('watch1'), L('watch2')], 12, TEAL, 'start', 700), wh = watch.height + 24;
  svg += dose.svg + card(nx, wy, nw, wh, TEAL_XL, TEAL) + icon('search', nx + 12, wy + wh / 2 - 11, 22, TEAL) + watch.svg;
  const phone = `15 ${y0 - 1} 298 ${cardH + 2};327 ${y0 - 1} 298 ${cardH + 2};150 ${yApc - 13} 340 17;${x0 - 1} ${y2 - 14} ${bw + 2} ${yd + dh + 15 - y2};${nx - 1} ${dy - 24} ${nw + 2} ${(wy + wh - dy + 26).toFixed(1)}`;
  return { svg, height: Math.max(yd + dh, wy + wh) + 12, phone };
}

// ch17 每一次都會有一點不同：三個來源（磨損的零件、變深的化學品、室溫）接到圖表；弧形箭頭順著點往上走，表示慢慢偏移。
// 兩面旗子是早發現與晚發現，圖表正下方兩列是各自受影響的晶圓，與圖表共用同一條時間軸（4.7.0：圖表縮到手機一段的寬度）。
// 每一個量測點正下方就是那一片晶圓：偏移前青色，偏移後橘色，到被發現的那一點為止（4.9.0）
function driftWhy(spec, en, kit) {
  const { L, t, para } = tools(spec, en, kit);
  const yc = 12, cx0 = 282, cx1 = 624, bc = yc + 150;
  const n = 14, X = i => 300 + i * 23.4, start = 4, rise = i => (i <= start ? 0 : (i - start) * 8);
  const jit = [-3, 2, -1, 4, -2, 3, -4, 1, 2, -1, 3, -2, 1, 0];
  const ig = 7, ir = 12, xg = X(ig), xr = X(ir), out = i => rise(i) > 8, xs = X([...Array(n).keys()].find(out) - 0.5);
  const yt = bc + 50, yw1 = yt + 22, yw2 = yw1 + 25, rw = 9.5;
  let svg = card(cx0, yc, cx1 - cx0, bc + 32 - yc, '#ffffff', LINE);
  svg += `<rect x="${cx0 + 8}" y="${bc - 9}" width="${cx1 - cx0 - 16}" height="18" fill="${TEAL_XL}" stroke="${TEAL_L}"/>`;
  svg += para(cx0 + 12, yc + 22, L('same'), 140, 11.5, INK, 'start', 700).svg;
  const stable = para(0, 0, L('stable'), 130, 11, TEAL, 'start', 700);
  svg += para(cx0 + 12, bc - 18 - (stable.height - 14.3), L('stable'), 130, 11, TEAL, 'start', 700).svg;
  // 發現的時間點：虛線由旗子一路拉到下方的晶圓列，在說明文字處斷開
  svg += `<path d="M${xg} ${yc + 32} V${bc + 30} M${xr} ${yc + 44} V${bc + 30} M${xg} ${yt + 5} V${yw1 - rw - 1} M${xr} ${yt + 5} V${yw2 - rw - 1}" stroke="${MUTED}" stroke-dasharray="3 3"/><path d="M${xs} ${bc + 11} V${bc + 30} M${xs} ${yt + 5} V${yw2 + rw + 2}" stroke="${MUTED}" stroke-dasharray="2 3"/>`;
  svg += flag(xg, yc + 34, GREEN) + flag(xr, yc + 46, RED) + t(cx1 - 8, yc + 18, L('serious'), 11, RED, 'end', 700);
  // 偏移的方向：弧線跟著橘色的點往上，和點保持固定距離
  const ax = X(11) + 4, ay = bc - rise(11) - 20;
  svg += line(`M${X(6) + 8} ${bc - rise(6) - 17}Q${X(9)} ${bc - rise(9) - 15} ${ax - 6} ${ay + 4.5}`, WARM, 2.4) + `<path d="M${ax + 3} ${ay - 1.5}l-11.5 1.2 5.6 8.6z" fill="${WARM}"/>`;
  const dr = para(0, 0, L('drift'), 112, 11, WARM, 'start', 700);
  svg += para(xg + 8, bc - 84 - (dr.height - 14.3), L('drift'), 112, 11, WARM, 'start', 700).svg;
  for (let i = 0; i < n; i++) {
    const y = bc + jit[i] - rise(i), bad = out(i);
    svg += `<circle cx="${X(i).toFixed(1)}" cy="${y}" r="4" fill="${bad ? BAD : TEAL}" stroke="${bad ? BAD_S : TEAL}"/>`;
  }
  svg += go(cx0 + 10, bc + 22, cx1 - 10, bc + 22, MUTED, 1.2);
  // 左：三個來源，各畫一件會變的東西
  const rows = [yc + 26, yc + 106, yc + 190], art = [
    // 磨損的環形零件：外緣有一段被吃掉
    y => `<path d="M16 ${y}a26 13 0 1 0 52 0a26 13 0 1 0 -52 0ZM28 ${y - 1}a14 6.5 0 1 0 28 0a14 6.5 0 1 0 -28 0Z" fill="#cbd5e1" fill-rule="evenodd" stroke="${INK_2}" stroke-width="1.3"/><path d="M16 ${y}v7a26 13 0 0 0 52 0v-7a26 13 0 0 1 -52 0Z" fill="#94a3b8" stroke="${INK_2}" stroke-width="1.3" stroke-linejoin="round"/>`
      + shape(['#fff4ea', WARM], `M44 ${y + 12}l5 6 4 -5 4 6 4 -7 6 2 3 -12 -5 0 -4 6 -6 3Z`, 1.4),
    // 老化的化學品：同一瓶藥液，顏色由淺變深
    y => [[18, '#fef3c7'], [50, '#b45309']].map(([x, c]) => box([c, ''], x + 1, y - 2, 18, 20, 2) + line(`M${x + 6} ${y - 20}h8v7l6 6v23a3 3 0 0 1 -3 3h-14a3 3 0 0 1 -3 -3v-23l6 -6Z`, INK_2, 1.4) + line(`M${x + 4} ${y - 20}h12`, INK_2, 2.6)).join('') + go(40, y + 7, 49, y + 7, WARM, 1.6),
    // 室溫：溫度計的液柱上下變動
    y => line(`M36 ${y + 7}V${y - 18}a5 5 0 0 1 10 0V${y + 7}`, INK_2, 1.5) + dot([WARM, INK_2], 41, y + 14, 8.4, 1.5) + box([WARM, ''], 38.4, y - 8, 5.2, 18) + [-16, -10, -4, 2].map(d => line(`M50 ${y + d}h4`, INK_2, 1.2)).join('') + go(63, y - 2, 63, y - 17, WARM, 1.6) + go(63, y - 2, 63, y + 13, BEAM, 1.6)
  ];
  // 放大 1.25 倍，圖與字分開擺
  const mid = rows[1], k = 1.25;
  ['wear', 'age', 'temp'].forEach((key, i) => { const p = para(0, 0, L(key), 116, 12.5, INK, 'start', 700); svg += `<g transform="translate(-4 ${(-rows[i] * (k - 1)).toFixed(1)}) scale(${k})">${art[i](rows[i])}</g>` + para(96, rows[i] + 5 - (p.height - 16) / 2, L(key), 116, 12.5, INK, 'start', 700).svg; });
  svg += `<g class="wide-only">${line(`M224 ${rows[0]}h10V${rows[2]}h-10M224 ${mid}h10`, WARM, 1.8) + go(234, mid, cx0 - 3, mid, WARM, 2.4)}</g>`;
  // 下：受影響的晶圓
  const wafers = (last, y) => Array.from({ length: last + 1 }, (_, i) => waferTop(+X(i).toFixed(1), y, rw, out(i) ? BAD : TEAL_L, out(i) ? BAD_S : TEAL)).join('');
  svg += t((cx0 + cx1) / 2, yt, L('earlier'), 11.5, GREEN, 'middle', 700) + wafers(ig, yw1) + wafers(ir, yw2);
  return { svg, height: yw2 + rw + 12, phone: `14 ${yc - 7} 200 ${rows[2] - yc + 44};v${cx0 - 1} ${yc - 1} 344 ${yw2 + rw + 4 - yc}` };
}

// ch17 規格界限與管制界限：左邊是俯視的道路，右邊是管制圖，兩張圖高度一致：路的邊緣對齊規格界限、車道線對齊管制界限（4.7.0，原本上下排再用細虛線連）。
// 壓到車道線的黃點與 OOC 的黃點同高，之後軌跡轉回中間（一壓線就修正）；淡色假想車越過路的邊緣，與 OOS 的橘點同高（技術審查修正）
function limitsRoad(spec, en, kit) {
  const { L, t, para } = tools(spec, en, kit);
  const w = 296, a = 16, b = 328, join = (p, q, sep) => (en ? `${p}${sep === '，' ? ',' : ';'} ${q}` : `${p}${sep}${q}`);
  const px = a + 164, gx = a + 226; // 黃點與假想車的位置
  const touch = para(px + 8, 44, L('touch'), 172, 11, AMBER, 'end', 700), crash = para(gx - 22, 44, L('accident'), 96, 11, RED, 'start', 700);
  const cl = join(L('clDef'), L('narrower'), '，'), d1 = para(b + 26, 28, L('specDef'), w - 30, 11, INK_2, 'start'), d2 = para(b + 26, 28 + d1.height + 6, cl, w - 30, 11, INK_2, 'start');
  const ye1 = Math.ceil(Math.max(44 + touch.height, 44 + crash.height, 34 + d1.height + d2.height)) + 28, yl1 = ye1 + 28, ym = ye1 + 60, yl2 = ye1 + 92, ye2 = ye1 + 120, yOoc = yl1 - 6, yOos = ye1 - 13;
  const solid = x => `<path d="M${x} ${ye1} h${w} M${x} ${ye2} h${w}" stroke="${INK_2}" stroke-width="2.6"/>`;
  const dashed = x => `<path d="M${x} ${yl1} h${w} M${x} ${yl2} h${w}" stroke="${AMBER}" stroke-width="1.8" stroke-dasharray="8 5"/>`;
  const car = (x, y, ghost, deg = 0) => `<g transform="translate(${x} ${y}) rotate(${deg})"${ghost ? ' opacity=".75"' : ''}><rect x="-16" y="-8" width="32" height="16" rx="5" fill="${ghost ? '#ffffff' : TEAL_L}" stroke="${ghost ? RED : TEAL}"${ghost ? ' stroke-dasharray="3 2"' : ''} stroke-width="1.5"/><rect x="4" y="-5" width="7" height="10" rx="1.5" fill="#ffffff" stroke="${ghost ? RED : TEAL}" stroke-width=".9"/></g>`;
  const spot = (x, y, ooc) => `<circle cx="${x}" cy="${y}" r="6" fill="${ooc ? AMBER_L : BAD}" stroke="${ooc ? AMBER : BAD_S}" stroke-width="1.8"/>`;
  // 左：道路
  let svg = `<rect x="${a}" y="${ye1}" width="${w}" height="${ye2 - ye1}" fill="#f1f5f9"/>` + solid(a) + dashed(a)
    + t(a + 4, ye1 - 7, L('edge'), 11, INK, 'start', 700) + t(a + 4, yl1 - 8, L('lane'), 11, AMBER, 'start', 700);
  svg += `<path d="M${a + 8} ${ym} C${a + 60} ${ym + 6} ${px - 54} ${yOoc} ${px} ${yOoc} C${px + 40} ${yOoc} ${px + 56} ${ym} ${a + w - 34} ${ym}" fill="none" stroke="${TEAL}" stroke-width="2.2" stroke-dasharray="1.5 4.5" stroke-linecap="round"/>`
    + `<path d="M${px} ${yOoc} C${px + 20} ${yOoc - 3} ${gx - 34} ${ye1 + 2} ${gx - 18} ${yOos + 5}" fill="none" stroke="${RED}" stroke-width="1.6" stroke-dasharray="3 4" opacity=".75"/>`
    + car(a + w - 20, ym) + car(gx, yOos, true, -14) + spot(px, yOoc, true);
  svg += t(px + 8, 28, L('ooc'), 13, AMBER, 'end', 800) + touch.svg + `<path d="M${px} ${44 + touch.height - 8} V${yOoc - 9}" stroke="${AMBER}" stroke-dasharray="2 2"/>` + t(gx - 22, 28, L('oos'), 13, RED, 'start', 800) + crash.svg;
  // 右：管制圖（中心線只畫不標）；上方是兩種線的意義
  svg += `<path d="M${b} 24 h19" stroke="${INK_2}" stroke-width="2.6"/><path d="M${b} ${28 + d1.height + 2} h19" stroke="${AMBER}" stroke-width="1.8" stroke-dasharray="5 3"/>` + d1.svg + d2.svg;
  svg += `<path d="M${b} ${ym} h${w}" stroke="${TEAL}" stroke-width="1.4"/>` + solid(b) + dashed(b) + t(b + 4, ye1 - 7, L('spec'), 11, INK, 'start', 700) + t(b + 4, yl1 - 8, L('cl'), 11, AMBER, 'start', 700);
  const jit = [-10, 7, -4, 13, -9, 3, -14, 8, -3, 11];
  svg += line([...jit.map((d, i) => `${i ? 'L' : 'M'}${b + 16 + i * 20} ${ym + d}`), `L${b + 222} ${yOoc}`, `L${b + 264} ${yOos}`].join(''), '#7cc7bb', 1.2)
    + jit.map((d, i) => `<circle cx="${b + 16 + i * 20}" cy="${ym + d}" r="3.6" fill="${TEAL}"/>`).join('') + spot(b + 222, yOoc, true) + spot(b + 264, yOos, false);
  // 橫排時把同高的線接起來
  svg += `<path class="wide-only" d="M${a + w} ${ye1}H${b}M${a + w} ${ye2}H${b}" stroke="${INK_2}" stroke-width="1.4" stroke-dasharray="2 2"/><path class="wide-only" d="M${a + w} ${yl1}H${b}M${a + w} ${yl2}H${b}" stroke="${AMBER}" stroke-width="1.4" stroke-dasharray="2 2"/>`;
  // 下：兩種點各代表什麼
  const y1 = ye2 + 18, notes = [[a, true, 'oocT', AMBER, join(L('unusual'), L('notBad'), '；')], [b, false, 'oosT', RED, join(L('already'), L('mrb'), '；')]];
  const hs = notes.map(([x, , , , body]) => para(x + 32, y1 + 38, body, w - 42, 11, INK_2, 'start')), h = Math.ceil(Math.max(...hs.map(p => p.height))) + 34;
  notes.forEach(([x, ooc, head, color], i) => { svg += card(x, y1, w, h, ooc ? AMBER_XL : '#fff4ea', color, 7) + spot(x + 16, y1 + 18, ooc) + t(x + 32, y1 + 22, L(head), 12, color, 'start', 800) + hs[i].svg; });
  return { svg, height: y1 + h + 12, phone: `${a - 1} 14 ${w + 2} ${ye2 - 10};${b - 1} 14 ${w + 2} ${ye2 - 10};${a - 1} ${y1 - 1} ${w + 2} ${h + 2};${b - 1} ${y1 - 1} ${w + 2} ${h + 2}` };
}

// ch17 實驗設計與分批實驗：同一批晶圓分成三組，三條色帶穿過同一排灰色站點（同一站、同一做法），只有一站分成三格放各組的條件卡；
// 右邊比較各組結果與理由；下方小框對照「一次只改一個參數」與 DOE「同時改變多個因子」（技術審查修正：不畫成單一旋鈕轉不同角度）。
// 4.9.0：下方改成同一個製程的兩張等高線圖，橫軸、縱軸各是一個旋鈕。兩個因子互相影響，等高線是斜的，一次只改一個就會停在半路
function splitLot(spec, en, kit) {
  const { L, t, para, breakAt, arrow } = tools(spec, en, kit);
  const G = [[BLUE_XL, BLUE], [AMBER_XL, AMBER], [PINK_L, PINK]];
  const ly = [82, 108, 134], lx0 = 140, lx1 = 452;
  let svg = t(16, 26, L('splitName'), 13, INK, 'start', 800);
  svg += foup(22, 88) + para(42, 148, L('lot'), 84, 10.5, INK, 'middle', 700).svg + arrow(66, 108, 86, 108, MUTED, 1.3);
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
  // 下方 DOE 小框：兩張圖的等高線與最佳點完全相同，差在怎麼試
  const top = Math.max(base + 18 + fair.height + why.height, st + sh + 34) + 14;
  const mw = 142, mh = 102, my = top + 36, ma = 48, mb = 346, best = [86, 34], ch = 164;
  const trial = ([x, y], m, r = 4) => dot(m, x, y, r, 1.4), GRAY = ['#cbd5e1', SLATE];
  const field = (x, trials) => `<svg x="${x}" y="${my}" width="${mw}" height="${mh}" viewBox="0 0 126 90.5"><rect width="126" height="90.5" fill="#ffffff"/>` + [[74, '#f1f5f9'], [48, '#ccfbf1'], [24, TEAL_L]].map(([r, f]) => `<ellipse cx="${best[0]}" cy="${best[1]}" rx="${r}" ry="${(r / 2.6).toFixed(1)}" transform="rotate(-45 ${best[0]} ${best[1]})" fill="${f}" stroke="${TEAL}" stroke-width=".9"/>`).join('') + trials + '</svg>'
    + `<path d="M${x} ${my}h${mw}v${mh}" fill="none" stroke="${LINE}"/>` + line(`M${x} ${my}V${my + mh}H${x + mw}`, SLATE, 1.6)
    + knob(x - 15, my + mh / 2 + 6, 8, -40, SLATE) + go(x - 15, my + mh / 2 - 6, x - 15, my + mh / 2 - 26, SLATE, 1.4) + knob(x + mw / 2 - 16, my + mh + 13, 8, 40, SLATE) + go(x + mw / 2 - 4, my + mh + 13, x + mw / 2 + 16, my + mh + 13, SLATE, 1.4);
  // 左：先橫著試完一排，固定在最好的那一點再直著試一排，停在斜坡半路；右：五個點一起試，算出最佳點
  const row = [14, 33, 52, 71, 90].map(x => [x, 80]), col = [69, 47, 36].map(y => [52, y]), corners = [[13, 14], [103, 14], [13, 76], [103, 76], [58, 45]];
  const stuck = `<circle cx="${best[0]}" cy="${best[1]}" r="5" fill="#ffffff" stroke="${TEAL}" stroke-width="1.6" stroke-dasharray="2.5 2"/>` + line('M14 80H90M52 80V36', SLATE, 1.4) + [...row, ...col].map(c => trial(c, GRAY)).join('') + trial([52, 58], [BAD, BAD_S], 5.4);
  const found = corners.map(c => trial(c, [TEAL, ''], 4.6)).join('') + go(64.5, 42.5, best[0] - 7.5, best[1] + 3, TEAL, 1.9) + dot(['#ffffff', TEAL], ...best, 6.6, 1.8) + dot([TEAL, ''], ...best, 3.2);
  const xa = ma + mw + 14, xb = mb + mw + 14, one = para(xa, my + 40, L('oneAtTime'), mb - 30 - xa, 11, INK_2, 'start');
  const sev = para(xb, my + 28, L('several'), 616 - xb, 11, TEAL, 'start', 700), few = breakAt(xb, my + 32 + sev.height, L('fewest'), '找出', 616 - xb, 11, INK_2, 'start');
  svg += `<g class="wide-only">${card(16, top, 608, ch, LIGHT, LINE)}</g><g class="phone-only">${card(20, top + 1, 296, ch - 2, LIGHT, LINE) + card(322, top + 25, 298, ch - 26, LIGHT, LINE)}</g>` // 手機切成兩段，各有完整的框
    + field(ma, stuck) + noMark(ma + mw, my + 14, 9) + one.svg + field(mb, found) + okMark(mb + mw, my + 14, 9) + sev.svg + few.svg + t(30, top + 22, L('doe'), 12, INK, 'start', 800); // 標題最後畫，不會被切掉一半的橢圓蓋到
  return { svg, height: top + ch + 6 };
}

// ch17 條例總覽（4.5.0）：上排的規格線（實線）距離都一樣，鐘形越窄，兩側超出的部分越少。曲線寬度按半幅等於 3、4、5.5 個標準差畫，
// 面積相同所以越窄越高；超出規格的尾巴在圈裡放大示意。最左格是同樣寬窄、但沒有置中的製程。下排是 SPC 觸發攔截與 APC 四種作法
function cpkLadder(spec, en, kit) {
  const { L, t, para, breakAt, icon } = tools(spec, en, kit);
  const kv = (k, v) => (en ? `${L(k)}: ${L(v)}` : `${L(k)}：${L(v)}`);
  const y0 = 12, base = y0 + 122, half = 50, w0 = 148, gx = 176, cw = 448 / 3;
  const gauss = (cx, sg, k = 640, x0 = -half - 14, x1 = half + 14, b = base) => Array.from({ length: 61 }, (_, i) => { const x = x0 + ((x1 - x0) * i) / 60; return `${i ? 'L' : 'M'}${(cx + x).toFixed(1)} ${(b - (k / sg) * Math.exp(-((x / sg) ** 2) / 2)).toFixed(1)}`; }).join('');
  const limits = (cx, b = base) => `<path d="M${cx - half} ${b - 74} V${b + 6} M${cx + half} ${b - 74} V${b + 6}" stroke="${INK}" stroke-width="2.2"/><path d="M${cx - half - 18} ${b} H${cx + half + 18}" stroke="${INK_2}"/>`;
  const notes = [para(0, 0, kv('threshK', 'base'), cw - 14, 11).height, breakAt(0, 0, kv('reqK', 'mandate'), '多晶粒', cw - 10, 11).height];
  const top = base + 62 + 24 + Math.max(...notes) - y0;
  // 左格：Cp 只看寬窄（虛線，置中），Cpk 計入偏移（實線，靠近一側的規格線）
  const c0 = 16 + w0 / 2, sg0 = half / 4;
  let svg = card(16, y0, w0, top, '#ffffff', LINE) + para(c0, y0 + 24, L('capT'), w0 - 14, 13, INK, 'middle', 800).svg + limits(c0)
    + `<path d="${gauss(c0, sg0)}" fill="none" stroke="${MUTED}" stroke-width="1.8" stroke-dasharray="4 3"/><path d="${gauss(c0 + 24, sg0, 640, -half - 34, half - 10)} V${base} H${c0 - half - 10} Z" fill="${TEAL_L}" fill-opacity=".55" stroke="${TEAL}" stroke-width="2"/>`
    + go(c0, base - 58, c0 + 24, base - 58, WARM, 2);
  const def = breakAt(c0, base + 30, kv('defK', 'capDef'), 'Cpk', w0 - 18, 11, INK_2, 'middle', 400);
  svg += def.svg;
  // 右三格：Cpk 由低到高
  const bell = (cx, sg, tail, b = base) => {
    // 尾巴放大：圈裡是規格線外的部分
    const zx = cx + half + 9, zy = b - 34;
    return `<path d="${gauss(cx, sg, 640, -half - 14, half + 14, b)} V${b} H${cx - half - 14} Z" fill="${TEAL_L}" fill-opacity=".55" stroke="${TEAL}" stroke-width="2"/>` + limits(cx, b)
      + `<circle cx="${zx}" cy="${zy}" r="14" fill="#ffffff" stroke="${WARM}" stroke-width="1.5"/>` + (tail ? shape([BAD, BAD_S], `M${zx - 6} ${zy + 8}v${-tail}q5 ${tail * 0.75} 16 ${tail}Z`, 1) : '') + line(`M${zx - 6} ${zy - 11}V${zy + 8}M${zx - 11} ${zy + 8}H${zx + 11}`, INK, 1.4) + line(`M${zx} ${zy + 14}V${b - 2}`, WARM, 1.2, '2 2');
  };
  svg += '<g class="wide-only">' + card(gx, y0, 448, top, '#ffffff', LINE);
  const col = [['c100', 'ppm100', half / 3, 12], ['c133', 'ppm133', half / 4, 5], ['c167', 'ppm167', half / 5.5, 0]];
  const ys = base + 62;
  col.forEach(([c, , sg, tail], i) => {
    const cx = gx + cw * (i + 0.5);
    if (i) svg += `<path class="wide-only" d="M${gx + cw * i} ${y0 + 12} V${y0 + top - 12}" stroke="#e2e8f0"/>`;
    svg += t(cx, y0 + 24, L(c), en ? 13.5 : 14, INK, 'middle', 800) + bell(cx, sg, tail);
  });
  svg += t(gx + 224, base + 30, L('fallout'), 11, INK_2, 'middle', 700) + `<path class="wide-only" d="M${gx + 14} ${base + 26} H${gx + 176} M${gx + 272} ${base + 26} H${gx + 434}" stroke="${LINE}"/>` + col.map((_, i) => `<rect x="${(gx + cw * i + 7).toFixed(1)}" y="${ys - 16}" width="${(cw - 14).toFixed(1)}" height="23" rx="8" fill="#fff4ea" stroke="#f0c9a4"/>`).join(''); // 每一階各自一格，手機切開後仍完整
  svg += col.map(([, p], i) => t(gx + cw * (i + 0.5), ys, L(p), en ? 11 : 12, RED, 'middle', 700)).join('');
  svg += para(gx + cw * 1.5, ys + 24, kv('threshK', 'base'), cw - 14, 11, INK_2).svg + breakAt(gx + cw * 2.5, ys + 24, kv('reqK', 'mandate'), '多晶粒', cw - 10, 11, INK_2, 'middle', 400).svg + '</g>';
  // 手機：三階改成上下疊，規格線上下對齊，鐘形一階比一階窄；數字與說明放在各階右邊
  const py = 1000, px = 160, pr = [null, para(px, 0, kv('threshK', 'base'), 178, 11, INK_2, 'start'), breakAt(px, 0, kv('reqK', 'mandate'), '多晶粒', 178, 11, INK_2, 'start', 400)];
  let yp = py;
  svg += `<g class="phone-only">` + t(px + 142, py + 16, L('fallout'), 11, INK_2, 'end', 700) + col.map(([c, p, sg, tail], i) => {
    const h = i ? 58 + pr[i].height : 86, b = yp + 80, text = t(px, yp + 16, L(c), 14, INK, 'start', 800) + `<rect x="${px}" y="${yp + 25}" width="142" height="22" rx="8" fill="#fff4ea" stroke="#f0c9a4"/>` + t(px + 71, yp + 40, L(p), en ? 11 : 12, RED, 'middle', 700) + (i ? `<g transform="translate(0 ${yp + 63})">${pr[i].svg}</g>` : '');
    const out = (i ? line(`M4 ${yp - 5}H338`, '#e2e8f0', 1) : '') + bell(72, sg, tail, b) + text;
    yp += Math.max(h, 88) + 10;
    return out;
  }).join('') + '</g>';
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
  const y3 = (yb - 0.8).toFixed(1), h3 = (h + 1.6).toFixed(1);
  return { svg, height: yb + h + 10, phone: `20 20 140 ${(base + 16 + def.height).toFixed(1)};1 ${py} 340 ${(yp - py - 6).toFixed(1)};15.2 ${y3} 297.6 ${h3};327.2 ${y3} 297.6 ${h3}` };
}

// ── 控制失效的案例場景（4.8.0，取代純文字方框的樹狀圖）──
// 過度干預：每一點都去轉旋鈕，曲線越擺越大
const overTurn = () => dial(30, 40, 15, 95, -80) + line('M8 66A34 34 0 0 0 52 66', WARM, 2) + shape([WARM, ''], 'M56 60l-1 9 -8 -4zM4 60l1 9 8 -4z') + box(['#ffffff', SLATE], 66, 10, 78, 70, 2) + line('M70 45H140', TEAL, 1.2) + line('M70 28H140M70 62H140', WARM, 1.3, '4 3')
  + line('M74 45L83 42 92 49 101 38 110 55 119 30 128 64 137 18', BEAM, 1.8) + [[74, 45], [83, 42], [92, 49], [101, 38], [110, 55], [119, 30]].map(([x, y]) => dot([BEAM, ''], x, y, 2.4)).join('') + [[128, 64], [137, 18]].map(([x, y]) => dot(['#fdba74', WARM], x, y, 3.8, 1.5)).join('');
// 假值進了回饋：量測頭看到的是線旁的灰塵，讀值一路傳回去轉動機台旋鈕
const dustLoop = () => box('si', 6, 66, 58, 12) + shape('poly', 'M14 66l2 -22h12l2 22Z') + shape(['#94a3b8', '#334155'], 'M38 66c-4 -6 0 -12 5 -13 4 -3 10 0 10 5 4 3 2 7 -1 8z') + shape('steel', 'M33 8h26l-5 14h-16z') + line('M39 24L46 50L53 24', BEAM, 1.6, '4 2.5') + ring(46, 59, 12)
  + go(66, 34, 90, 34, WARM, 2.4) + dial(116, 34, 14, 120, 0) + line('M116 54V84H70', WARM, 2.2) + shape([WARM, ''], 'M66 84l9 -4.5v9z');
// 保養後基準改變：扳手（保養）之後，感測曲線整段墊高，舊的上下限卻沒有跟著動
const baselineShift = () => box(['#ffffff', SLATE], 6, 8, 138, 74, 2) + box(['#ccfbf1', ''], 8, 46, 134, 24) + line('M8 46H142M8 70H142', TEAL, 1.4, '5 3') + line('M12 58l7 -3 7 5 7 -4 7 4 7 -3 7 3', BEAM, 2) + line('M88 32l7 -3 7 5 7 -4 7 4 7 -3 7 3 7 -3', WARM, 2.2) + line('M71 12V78', SLATE, 1.6, '3 2')
  + line('M63 47L77 30', INK, 5) + dot(['#ffffff', INK], 79, 27.5, 6, 2.6) + box(['#ffffff', ''], 79, 18, 6, 9) + dot(['#ffffff', INK], 62, 48.5, 3.6, 2) + go(112, 44, 112, 36, WARM, 1.8);

// ch17 現場異常徵兆：上半是三種失效的案例卡片，第二張展開「量測假值如何污染 R2R」。A 量測頭對焦在灰塵上，B 讀值跳出 CD 暴增，
// 之後分兩路：未設防呆直接採信 → C 極端補償 → D 下一批晶圓被做壞；有三重防呆閘門 → 假值被擋在盾牌前，下一批正常（技術審查修正）
function r2rPoison(spec, en, kit) {
  const { L, t, para, arrow, mark, icon } = tools(spec, en, kit);
  const tree = caseRow({ L, para }, 'root', [['b0', 'l0', overTurn()], ['b1', 'l1', dustLoop()], ['b2', 'l2', baselineShift()]], [1], { bad: true });
  const py = tree.bottom + 26;
  let svg = tree.zoom(py) + tree.svg, band = '';
  // A：線是正常的，錯的是讀值。量測頭對焦在線旁的灰塵上，把灰塵也算進線寬：實線是真的寬度，虛線是讀到的寬度
  const x0 = 34, sy = py + 150, lx = 62, dx = 109, top = sy - 34;
  const span = (p, q, y, c, dash) => line(`M${p} ${y - 5}v10M${q} ${y - 5}v10`, c, 1.8) + line(`M${p} ${y}H${q}`, c, 1.8, dash);
  const falseW = (x, y) => line(`M${x} ${y - 4}v8M${x + 16} ${y - 4}v8`, RED, 1.6) + line(`M${x} ${y}h16`, RED, 1.6, '3 2');
  band += mark(34, py + 22, 'A') + box('si', x0, sy, 112, 14) + shape('poly', `M${lx} ${sy}l3 -34h22l3 34Z`, 1.4) + shape(['#94a3b8', '#334155'], `M${dx - 10} ${sy}c-5 -8 0 -16 6 -17 5 -4 12 0 13 6 5 4 2 10 -1 11z`, 1.4)
    + shape('steel', `M${dx - 16} ${py + 42}h32l-6 18h-20z`, 1.4) + line(`M${dx - 9} ${py + 62}L${dx} ${sy - 18}L${dx + 9} ${py + 62}`, BLUE, 1.6, '4 2.5') + dot([BLUE, ''], dx, sy - 18, 2.6)
    + `<rect x="${lx - 2}" y="${top - 4}" width="${dx + 13 - lx}" height="${sy - top + 4}" fill="none" stroke="${RED}" stroke-width="1.6" stroke-dasharray="4 3"/>` + span(lx, lx + 28, sy + 26, TEAL) + span(lx, dx + 11, sy + 42, RED, '4 3');
  band += para(90, sy + 64, L('dust'), 124, 11, INK, 'middle', 700).svg;
  // B：讀值框
  const bx = 164, bw = 88, by = sy - 44;
  band += arrow(148, by + 32, bx - 4, by + 32, RED, 1.6) + mark(bx + 10, by - 14, 'B') + card(bx, by, bw, 66, '#fff4ea', RED, 6)
    + t(bx + bw / 2, by + 19, L('spike'), 11.5, RED, 'middle', 800) + t(bx + 46, by + 43, L('v15'), 18, RED, 'end', 800) + t(bx + 50, by + 43, L('nm'), 12, RED, 'start', 700) + falseW(bx + bw / 2 - 8, by + 55);
  // 兩條水平的路都從同一個假讀值出發；橫排時由讀值框分出去
  const cxL = 276, yu = py + 66, tag = y => card(cxL + 6, y - 11, 26, 22, '#fff4ea', RED, 4) + falseW(cxL + 11, y);
  band += tag(yu) + arrow(cxL + 35, yu, cxL + 118, yu, RED, 2) + (() => { const h = para(0, 0, L('unguarded'), 100, 11, RED, 'middle', 700).height; return para(cxL + 74, yu - 16 - (h - 14.3), L('unguarded'), 100, 11, RED, 'middle', 700).svg; })();
  // 上路：未設防呆直接採信，旋鈕被轉到底，下一批被做壞
  const c0 = cxL + 146, d0 = cxL + 280;
  band += mark(c0 + 32, yu - 28, 'C') + `<path d="M${c0 - 19} ${yu + 13} A23 23 0 1 1 ${c0 + 19} ${yu + 13}" fill="none" stroke="${LINE}" stroke-width="3"/>` + knob(c0, yu, 17, 132, RED, '#fff4ea') + para(c0, yu + 38, L('extreme'), 130, 11, RED, 'middle', 700).svg
    + arrow(c0 + 26, yu, d0 - 24, yu, RED, 2) + mark(d0 - 28, yu - 30, 'D') + waferTop(d0, yu, 20, BAD, BAD_S) + xmark(d0, yu, 7, RED) + para(d0, yu + 38, L('nextLot'), 112, 11, INK, 'middle', 700).svg;
  // 下路：同一個讀值被三重防呆閘門擋下，旋鈕幾乎不動，下一批正常
  const gx = cxL + 54, gw = 183, rows = en ? [`${L('g1a')} ${L('g1b')} ${L('gof')} ${L('v098')}`, L('outliers'), L('clamp')] : [`${L('g1a')} ${L('gof')} ${L('v098')} ${L('g1b')}`, L('outliers'), L('clamp')];
  const rp = rows.map(r => para(0, 0, r, gw - 34, 11));
  const gh = 40 + rp.reduce((s, p) => s + p.height + 6, 0), gy = yu + 78, cy = gy + gh / 2;
  band += tag(cy) + arrow(cxL + 35, cy, gx - 9, cy, RED, 2) + line(`M${gx - 6} ${cy - 13}v26`, TEAL, 4.5);
  band += card(gx, gy, gw, gh, TEAL_XL, TEAL, 8) + icon('shield-check', gx + 10, gy + 8, 22, TEAL) + t(gx + 38, gy + 24, L('gate'), 11.5, TEAL, 'start', 800);
  let yy = gy + 46;
  rows.forEach((r, i) => { band += `<circle cx="${gx + 14}" cy="${yy - 4}" r="2.6" fill="${TEAL}"/>` + para(gx + 23, yy, r, gw - 34, 11, INK_2, 'start').svg; yy += rp[i].height + 6; });
  band += arrow(gx + gw + 3, cy, gx + gw + 16, cy, TEAL, 1.8) + knob(gx + gw + 32, cy, 14, 12, TEAL) + arrow(gx + gw + 48, cy, gx + gw + 61, cy, TEAL, 1.8) + waferTop(gx + gw + 81, cy, 18, TEAL_XL, TEAL) + tick(gx + gw + 81, cy, 1.3);
  band += `<path class="wide-only" d="M${bx + bw} ${by + 24}H${cxL - 8}V${yu}H${cxL + 4}M${bx + bw} ${by + 42}H${cxL - 8}V${cy}H${cxL + 4}" fill="none" stroke="${RED}" stroke-width="1.8" stroke-linejoin="round"/><path class="phone-only" d="M${cxL + 237.5} ${yu - 57}V${yu - 53}H${cxL - 2}V${cy}H${cxL + 4}M${cxL - 2} ${yu}H${cxL + 4}" fill="none" stroke="${RED}" stroke-width="1.8" stroke-linejoin="round"/><path class="phone-only" d="M${bx + bw / 2} ${by + 68}V${sy + 92}" stroke="${RED}" stroke-width="1.8"/>`; // 手機：讀值框往下接到橫線，再分成兩路
  const bottom = Math.max(gy + gh, sy + 90) + 14;
  svg += card(16, py, 608, bottom - py, '#ffffff', AMBER) + band;
  // 手機：先是案例卡片，其次是假讀值怎麼來，最後兩條路各成一段
  const phone = `${tree.phone};20 ${py + 8} 236 ${sy + 82 - py};^${cxL - 5} ${yu - 55} 345 ${(gy + gh + 1 - yu + 55).toFixed(1)}`;
  return { svg, height: bottom + 12, phone };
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
