// ch04 的段落實物示意圖繪製函式（自 pictorials.js 依章拆出，函式內容未改）；共用配色與工具在 pictorials/shared.js。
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
  AMBER_XL,
  PINK,
  RED,
  SI,
  LIGHT,
  RESIST,
  tools,
  PLASMA,
  VIOLET,
  GREEN,
  card,
  tick,
  xmark,
  textW,
  lawColumns
} from './shared.js';


// ch04 對準：左邊俯視導線說明 CD（虛線是 CD 偏大時的輪廓，誇大畫出）；右邊三格俯視：對準、往 X 偏離開接觸點、偏到旁邊的接觸點
// 導線沿 Y 方向，偏移沿 X 方向，與導線垂直，偏移後明顯離開接觸點（技術審查修正）
function overlayCd(spec, en, kit) {
  const { L, t, para, arrow, dim, lead, mark, icon } = tools(spec, en, kit);
  let svg = t(156, 24, `${L('cdTitle')} · ${L('cdName')}`, 13, INK, 'middle', 700);
  svg += `<rect x="30" y="46" width="170" height="100" rx="4" fill="${LIGHT}" stroke="${LINE}"/>`
    + `<rect x="60" y="46" width="28" height="100" fill="${TEAL_L}" stroke="${TEAL}"/><rect x="128" y="46" width="28" height="100" fill="${TEAL_L}" stroke="${TEAL}"/>`
    + `<rect x="120" y="46" width="44" height="100" fill="none" stroke="${RED}" stroke-width="1.3" stroke-dasharray="4 3"/>`;
  svg += lead(164, 70, 210, 70) + para(214, 66, L('cdLarge'), 82, 10.5, RED, 'start', 600).svg;
  svg += lead(128, 146, 128, 164) + lead(156, 146, 156, 164) + dim(128, 160, 156, 160, INK);
  const width = para(142, 180, L('lineWidth'), 200, 10.5, INK_2);
  let ly = 180 + width.height + 10;
  const def = para(156, ly, L('cdDef'), 260, 11, INK);
  const node = para(156, ly + def.height + 2, L('notNode'), 260, 10.5, MUTED);
  svg += width.svg + def.svg + node.svg;
  const leftBottom = ly + def.height + 2 + node.height;
  // 右：Overlay
  svg += t(472, 24, L('overlay'), 13, INK, 'middle', 700);
  const odef = para(472, 42, L('overlayDef'), 290, 11, INK_2);
  svg += odef.svg;
  const my = 42 + odef.height + 34;
  const contact = (cx, cy, stroke = BLUE) => `<rect x="${cx - 9}" y="${cy - 9}" width="18" height="18" fill="${BLUE_L}" stroke="${stroke}" stroke-width="${stroke === BLUE ? 1 : 1.8}"/>`;
  const line = (cx, dashed) => dashed ? `<rect x="${cx - 7}" y="${my}" width="14" height="70" fill="none" stroke="${MUTED}" stroke-dasharray="3 2"/>` : `<rect x="${cx - 7}" y="${my}" width="14" height="70" fill="${TEAL_L}" fill-opacity=".9" stroke="${TEAL}"/>`;
  // C：旁邊的接觸點靠得較近，偏移的導線同時壓到自己與旁邊的接觸點，兩個節點被接在一起（審查意見：原本整條移到旁邊，同時變成斷路）
  const minis = [
    { x: 326, own: 46, neighbor: null, shift: 0 },
    { x: 426, own: 46, neighbor: null, shift: 20 },
    { x: 526, own: 30, neighbor: 54, shift: 12 }
  ];
  minis.forEach((m, i) => {
    svg += `<rect x="${m.x}" y="${my}" width="92" height="90" rx="4" fill="${LIGHT}" stroke="${LINE}"/>` + contact(m.x + m.own, my + 61);
    if (m.neighbor) svg += contact(m.x + m.neighbor, my + 61, RED);
    if (m.shift) svg += line(m.x + m.own, true);
    svg += line(m.x + m.own + m.shift) + mark(m.x + 2, my + 2, 'ABC'[i]);
  });
  svg += icon('check', 362, my + 96, 20, GREEN);
  svg += t(472, my + 112, L('open'), 11.5, RED, 'middle', 700) + t(572, my + 112, L('short'), 11.5, RED, 'middle', 700);
  // 往 X 方向的偏移：B、C 兩格上方
  svg += arrow(440, my - 10, 610, my - 10, RED, 1.5) + t(525, my - 16, L('shiftX'), 10.5, RED, 'middle', 600);
  let ry = my + 136;
  svg += `<rect x="330" y="${ry - 10}" width="12" height="12" fill="${BLUE_L}" stroke="${BLUE}"/>` + t(348, ry, L('contact'), 10.5, INK_2, 'start')
    + `<rect x="470" y="${ry - 10}" width="12" height="12" fill="${TEAL_L}" stroke="${TEAL}"/>` + t(488, ry, L('metalLine'), 10.5, INK_2, 'start');
  const land = para(472, ry + 20, L('land'), 290, 11, INK);
  const few = para(472, ry + 22 + land.height, `${L('advanced')}${en ? ', ' : '，'}${L('fewNm')}`, 290, 11, INK_2);
  svg += land.svg + few.svg;
  return { svg, height: Math.ceil(Math.max(leftBottom, ry + 22 + land.height + few.height) + 6) };
}

// ch04 常見異常：四張卡片只放異常名稱、小圖與一句結果，可能原因留給表格（技術審查修正）
function lithoDefects(spec, en, kit) {
  const { L, t, para, lead } = tools(spec, en, kit);
  const w = 146, gap = (608 - 4 * w) / 3;
  const art = [
    // CD 偏大或偏小：虛線是目標線寬，左邊偏窄、右邊偏寬
    (x, y) => [[34, 8], [73, 12], [112, 18]].map(([dx, lw]) => `<rect x="${x + dx - lw / 2}" y="${y + 8}" width="${lw}" height="64" fill="${TEAL_L}" stroke="${TEAL}"/><rect x="${x + dx - 6}" y="${y + 8}" width="12" height="64" fill="none" stroke="${INK_2}" stroke-dasharray="3 2"/>`).join(''),
    // 局部失焦：背面的顆粒把晶圓頂高，凸起處的圖形離開清楚成像的範圍（顆粒與頂高都誇大）
    (x, y) => `<rect x="${x + 10}" y="${y + 48}" width="126" height="9" fill="${TEAL_XL}"/><path d="M${x + 10} ${y + 48} h126 M${x + 10} ${y + 57} h126" stroke="${TEAL}" stroke-dasharray="3 2"/>`
      + `<rect x="${x + 10}" y="${y + 66}" width="126" height="10" rx="2" fill="#e2e8f0" stroke="${INK_2}"/><circle cx="${x + 73}" cy="${y + 61}" r="4.5" fill="${RED}"/>`
      + `<path d="M${x + 10} ${y + 63} H${x + 52} C${x + 62} ${y + 63}, ${x + 64} ${y + 52}, ${x + 73} ${y + 52} S${x + 84} ${y + 63}, ${x + 94} ${y + 63} H${x + 136}" fill="none" stroke="#94a3b8" stroke-width="5"/>`
      + [18, 30, 42, 104, 116, 128].map(dx => `<path d="M${x + dx} ${y + 52} v6" stroke="${TEAL}" stroke-width="2"/>`).join('')
      + [64, 73, 82].map(dx => `<path d="M${x + dx} ${y + 40} v8" stroke="${TEAL}" stroke-width="4" stroke-opacity=".3"/>`).join('')
      + lead(x + 78, y + 64, x + 104, y + 84) + t(x + 106, y + 88, L('particle'), 10, RED, 'start'),
    // Overlay 超規：上層導線整排偏移，接不到下層的接觸點
    (x, y) => [50, 96].map(dx => `<rect x="${x + dx - 8}" y="${y + 50}" width="16" height="16" fill="${BLUE_L}" stroke="${BLUE}"/><rect x="${x + dx - 6}" y="${y + 8}" width="12" height="62" fill="none" stroke="${MUTED}" stroke-dasharray="3 2"/><rect x="${x + dx + 12}" y="${y + 8}" width="12" height="62" fill="${TEAL_L}" fill-opacity=".9" stroke="${TEAL}"/>`).join(''),
    // 光阻缺陷：顯影後的光阻線條，氣泡處缺一段、顆粒處變形
    (x, y) => `<rect x="${x + 28}" y="${y + 8}" width="18" height="64" fill="${RESIST}" stroke="${AMBER}"/>`
      + `<path d="M${x + 64} ${y + 8} h18 v24 h-18 z M${x + 64} ${y + 48} h18 v24 h-18 z" fill="${RESIST}" stroke="${AMBER}"/><circle cx="${x + 73}" cy="${y + 40}" r="7" fill="none" stroke="${MUTED}" stroke-dasharray="2 2"/>`
      + `<path d="M${x + 100} ${y + 8} h18 v34 q10 6 0 14 v16 h-18 z" fill="${RESIST}" stroke="${AMBER}"/><circle cx="${x + 122}" cy="${y + 49}" r="4" fill="${RED}"/>`
  ];
  const cards = [['cd', 'cdResult'], ['defocus', 'defocusResult'], ['overlay', 'overlayResult'], ['resist', 'resistResult']];
  const texts = cards.map(([a, b]) => [para(0, 0, L(a), w - 16, 12, INK, 'middle', 700), para(0, 0, L(b), w - 16, 10.5)]);
  const cardH = 106 + Math.max(...texts.map(([a, b]) => a.height + b.height)) + 6;
  let svg = '';
  cards.forEach(([a, b], i) => {
    const x = 16 + i * (w + gap);
    svg += `<rect x="${x}" y="12" width="${w}" height="${cardH}" rx="8" fill="#ffffff" stroke="${LINE}"/>` + art[i](x, 16);
    const head = para(x + w / 2, 118, L(a), w - 16, 12, INK, 'middle', 700);
    svg += head.svg + para(x + w / 2, 118 + head.height, L(b), w - 16, 10.5, RED).svg;
  });
  return { svg, height: Math.ceil(12 + cardH + 8) };
}

// ch04 微影的三個主角：光罩上的圖形經曝光機縮小四倍，投影到晶圓上的一個曝光區；曝完一塊再移到下一塊。
// 技術審查修正：光罩圖形與一個曝光區的邊長按四比一畫，收斂光束只對到亮起的那一格，兩者是同一個圖案；
// 一疊光罩放在旁邊、不在投影路徑上；晶圓表面塗著光阻，三個主角都在圖上
function scannerFields(spec, en, kit) {
  const { L, t, lead } = tools(spec, en, kit);
  const wx = 180, wy = 274, r = 96, n = 12, m = 10, cw = (2 * r) / n, ch = (2 * r) / m;
  const fc = 6, fr = 4, fx = wx - r + fc * cw, fy = wy - r + fr * ch, mx = fx + cw / 2, pw = cw * 4, ph = ch * 4, px = mx - pw / 2, py = 30;
  const motif = (x, y, w, h, c) => [[0.12, 0.12, 0.16, 0.76], [0.72, 0.12, 0.16, 0.76], [0.12, 0.12, 0.76, 0.16], [0.42, 0.42, 0.16, 0.46]].map(([a, b, c2, d]) => `<rect x="${(x + a * w).toFixed(1)}" y="${(y + b * h).toFixed(1)}" width="${(c2 * w).toFixed(1)}" height="${(d * h).toFixed(1)}" fill="${c}"/>`).join('');
  const id = `sf-${en ? 'en' : 'zh'}`;
  // 一疊光罩：每一層一片，不在投影路徑上
  let svg = [2, 1, 0].map(k => `<rect x="${34 + k * 7}" y="${34 + k * 7}" width="58" height="62" rx="2" fill="#f1f5f9" stroke="${INK_2}"/>`).join('') + motif(34, 34, 58, 62, '#94a3b8') + t(70, 124, L('dozens'), 10.5, INK_2, 'middle', 600);
  // 光罩與縮小投影：光束從光罩圖形收斂到亮起的那一格
  svg += `<rect x="${px - 12}" y="${py - 8}" width="${pw + 24}" height="${ph + 16}" rx="2" fill="#f1f5f9" stroke="${INK_2}"/>` + motif(px, py, pw, ph, INK_2)
    + `<ellipse cx="${mx}" cy="146" rx="44" ry="8" fill="${BLUE_XL}" stroke="${BLUE}" stroke-width="1.4"/>`;
  // 晶圓：表面塗著光阻，曝光區一格一格排滿；已曝過的格子淡青色，邊緣不完整的格子淡化
  svg += `<clipPath id="${id}"><circle cx="${wx}" cy="${wy}" r="${r}"/></clipPath><circle cx="${wx}" cy="${wy}" r="${r}" fill="${AMBER_XL}" stroke="${INK_2}" stroke-width="1.4"/><g clip-path="url(#${id})">`;
  const full = [];
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
    const x = wx - r + i * cw, y = wy - r + j * ch, inside = [[x, y], [x + cw, y], [x, y + ch], [x + cw, y + ch]].map(([a, b]) => Math.hypot(a - wx, b - wy) <= r);
    if (!inside.some(Boolean)) continue;
    const ok = inside.every(Boolean), order = j * n + (j % 2 ? n - 1 - i : i), done = order < fr * n + (fr % 2 ? n - 1 - fc : fc);
    if (ok) full.push([i, j]);
    svg += `<rect x="${(x + 0.8).toFixed(1)}" y="${(y + 0.8).toFixed(1)}" width="${(cw - 1.6).toFixed(1)}" height="${(ch - 1.6).toFixed(1)}" fill="${ok && done ? TEAL_XL : 'none'}" stroke="${ok ? AMBER : '#e2c79a'}" stroke-width=".6"${ok ? '' : ' stroke-dasharray="2 2"'}/>`;
  }
  // 收斂光束畫在晶圓格線之上（F 審查修正：原本先畫光束，被不透明的晶圓蓋住，看不出縮小四倍落在一個曝光區）
  svg += `</g><path d="M${px} ${py + ph} L${px + pw} ${py + ph} L${fx + cw} ${fy} L${fx} ${fy} Z" fill="${TEAL_L}" fill-opacity=".35"/>`
    + [[px, py, fx, fy], [px + pw, py, fx + cw, fy], [px, py + ph, fx, fy + ch], [px + pw, py + ph, fx + cw, fy + ch]].map(([a, b, c, d]) => `<path d="M${a.toFixed(1)} ${b.toFixed(1)} L${c.toFixed(1)} ${d.toFixed(1)}" stroke="${TEAL}" stroke-width=".8" stroke-dasharray="3 2"/>`).join('')
    + `<rect x="${fx + 0.8}" y="${fy + 0.8}" width="${cw - 1.6}" height="${ch - 1.6}" fill="${TEAL_L}" stroke="${TEAL}" stroke-width="1.4"/>` + motif(fx + 0.8, fy + 0.8, cw - 1.6, ch - 1.6, TEAL)
    + `<path d="M${wx - 4} ${wy + r - 0.5} l4 -5 4 5" fill="#ffffff" stroke="${INK_2}"/>`;
  // 蛇行路線：一列由左到右、下一列由右到左
  const rowsSeen = [...new Set(full.map(([, j]) => j))];
  let path = '', heads = '';
  rowsSeen.forEach((j, k) => {
    const cs = full.filter(([, jj]) => jj === j).map(([i]) => i), a = Math.min(...cs), b = Math.max(...cs), y = wy - r + (j + 0.5) * ch;
    const [s, e] = j % 2 ? [b, a] : [a, b], sx = wx - r + (s + 0.5) * cw, ex = wx - r + (e + 0.5) * cw;
    path += `${k ? 'L' : 'M'}${sx.toFixed(1)} ${y.toFixed(1)} L${ex.toFixed(1)} ${y.toFixed(1)} `;
    heads += `<path d="M${ex.toFixed(1)} ${y.toFixed(1)} l${j % 2 ? 5 : -5} -3 v6 z" fill="${TEAL}"/>`;
  });
  svg += `<path d="${path}" fill="none" stroke="${TEAL}" stroke-width=".9" stroke-opacity=".75"/>` + heads;
  // 標籤
  svg += t(px + pw + 24, 44, L('mask'), 12, INK, 'start', 800) + t(px + pw + 24, 60, L('quartz'), 10.5, INK_2, 'start')
    + t(mx + 52, 150, L('scanner'), 11.5, BLUE, 'start', 700) + t(mx + 30, 172, L('quarter'), 11.5, TEAL, 'start', 700)
    + lead(fx + cw, fy + ch / 2, 300, fy + ch / 2 - 4) + t(304, fy + ch / 2, L('field'), 11, TEAL, 'start', 700)
    + lead(wx + 70, wy + 30, 300, wy + 30) + t(304, wy + 34, L('hundred'), 10.5, INK_2, 'start', 600)
    + lead(wx + 52, wy + 78, 300, wy + 72) + t(304, wy + 76, L('pr'), 10.5, AMBER, 'start', 700)
    + t(wx, wy + r + 20, L('wafer'), 11, INK, 'middle', 700);
  return { svg, height: wy + r + 30 };
}

// ch04 怎麼印得更小：上帶是光源波長，長條從 0 起、長度與波長成正比；下帶是 193 nm 時代的三個技巧。
// 技術審查修正：不用沒有刻度的對數尺；浸潤式只在鏡頭下方加一薄層水；OPC 上排是沒修正、下排是修正後；
// 多重曝光用兩色交錯的密線表示，不寫第一次、第二次；不標折射率、NA 或節距
function printSmaller(spec, en, kit) {
  const { L, t, para, arrow, mark } = tools(spec, en, kit);
  const x0 = 170, k = 400 / 436, y0 = 14;
  const rows = [['hg', [['v436', 436], ['v365', 365]], [AMBER_L, AMBER]], ['krf', [['v248', 248]], [BLUE_L, BLUE]], ['arf', [['v193', 193]], [BLUE_L, BLUE]], ['euv', [['v135', 13.5]], [PLASMA, VIOLET]]];
  let y = y0, svg = '', yArf = 0, yEuv = 0;
  rows.forEach(([n, bars, [f, s]]) => {
    const h = bars.length * 14 - 4;
    svg += t(x0 - 8, y + h / 2 + 4, L(n), 10.5, INK, 'end', 700);
    bars.forEach(([v, nm], j) => { const by = y + j * 14, w = nm * k; svg += `<rect x="${x0}" y="${by}" width="${w.toFixed(1)}" height="10" rx="2" fill="${f}" stroke="${s}"/>` + t(x0 + w + 6, by + 9, L(v), 10, INK_2, 'start', 600); });
    if (n === 'arf') yArf = y;
    if (n === 'euv') yEuv = y;
    y += h + 10;
  });
  svg += `<path d="M${x0} ${y0 - 4} V${y - 6}" stroke="${INK_2}" stroke-width="1.2"/>` + arrow(612, y0, 612, yEuv + 8, TEAL, 1.4)
    + t(604, yEuv + 9, L('shorter'), 10.5, TEAL, 'end', 700) + t(604, yEuv + 25, L('pen'), 10, INK_2, 'end');
  // 下帶：193 nm 用了很多年，產業發展出三個技巧
  const hy = yEuv + 52;
  // 虛線從 193 nm 長條轉折接到下帶標題（G1 審查修正：原本停在空白處，像一條門檻）
  svg += `<path d="M${x0 + 193 * k - 20} ${yArf + 11} V${hy - 4} H${16 + textW(L('years'), 11.5) + 8}" fill="none" stroke="${MUTED}" stroke-dasharray="3 3"/>` + t(16, hy, L('years'), 11.5, INK, 'start', 700);
  const top = hy + 10, cw = 196, xs = [16, 222, 428];
  const heads = ['immersion', 'opc', 'multi'];
  const notes = [['water', 'better'], ['distort', 'wrongly', 'correct'], ['twoPlus', 'cost']];
  const noteH = notes.map(ks => ks.reduce((s, k2) => s + para(0, 0, L(k2), cw - 24, 10).height + 3, 0));
  const ch = 30 + 96 + Math.max(...noteH) + 8;
  xs.forEach((x, i) => {
    svg += card(x, top, cw, ch, '#ffffff', LINE) + t(x + 12, top + 20, L(heads[i]), 12, TEAL, 'start', 800);
    let ny = top + 30 + 96 + 10;
    for (const k2 of notes[i]) { const p = para(x + 12, ny, L(k2), cw - 24, 10, k2 === 'distort' ? RED : INK_2, 'start', k2 === 'better' || k2 === 'correct' ? 600 : 400); svg += p.svg; ny += p.height + 3; }
  });
  // 浸潤式：鏡頭最後一片的平底下方夾一薄層水
  let x = xs[0], ay = top + 30;
  svg += [-24, -8, 8, 24].map(d => `<path d="M${x + 98 + d} ${ay + 2} L${x + 98 + d * 0.55} ${ay + 26}" stroke="${AMBER}" stroke-opacity=".6"/>`).join('')
    + `<path d="M${x + 58} ${ay + 26} Q ${x + 98} ${ay + 6} ${x + 138} ${ay + 26} V${ay + 52} H${x + 58} Z" fill="${BLUE_XL}" stroke="${BLUE}"/>`
    + `<rect x="${x + 50}" y="${ay + 52}" width="96" height="6" fill="${BLUE_L}" stroke="${BLUE}" stroke-width=".6"/>` + [x + 64, x + 84, x + 112, x + 132].map(d => `<path d="M${d} ${ay + 55} q3 -2 6 0" fill="none" stroke="${BLUE}" stroke-width=".6"/>`).join('')
    + `<rect x="${x + 30}" y="${ay + 58}" width="136" height="6" fill="${RESIST}" stroke="${AMBER}" stroke-width=".6"/><rect x="${x + 30}" y="${ay + 64}" width="136" height="18" fill="${SI}" stroke="${INK_2}"/>`;
  // OPC：上排原本的長方形印出來變圓、變短；下排角落加小方塊、線端加寬，印出來接近長方形
  x = xs[1];
  const shape = (sx, sy, fix) => `<rect x="${sx}" y="${sy}" width="44" height="14" fill="${INK_2}"/>` + (fix ? [[-4, -4], [40, -4], [-4, 10], [40, 10]].map(([a, b]) => `<rect x="${sx + a}" y="${sy + b}" width="8" height="8" fill="${INK_2}"/>`).join('') : '');
  svg += t(x + 38, ay + 10, L('mask'), 10, MUTED, 'middle', 700) + t(x + 131, ay + 10, L('printed'), 10, MUTED, 'middle', 700)
    + shape(x + 16, ay + 20, false) + arrow(x + 72, ay + 27, x + 104, ay + 27, INK_2, 1.2) + `<rect x="${x + 114}" y="${ay + 22}" width="34" height="10" rx="5" fill="${TEAL_L}" stroke="${TEAL}"/>` + xmark(x + 166, ay + 27, 4)
    + shape(x + 16, ay + 62, true) + arrow(x + 72, ay + 69, x + 104, ay + 69, INK_2, 1.2) + `<rect x="${x + 112}" y="${ay + 62}" width="44" height="14" rx="1.5" fill="${TEAL_L}" stroke="${TEAL}"/>` + tick(x + 172, ay + 69);
  // 多重曝光：等距的密線拆成 A、B 兩組交錯，每組的節距是合起來的兩倍
  x = xs[2];
  svg += Array.from({ length: 10 }, (_, j) => `<rect x="${x + 30 + j * 14}" y="${ay + 26}" width="7" height="48" fill="${j % 2 ? AMBER_L : TEAL_L}" stroke="${j % 2 ? AMBER : TEAL}"/>`).join('')
    + Array.from({ length: 10 }, (_, j) => t(x + 33.5 + j * 14, ay + 18, j % 2 ? 'B' : 'A', 9.5, j % 2 ? AMBER : TEAL, 'middle', 800)).join('');
  return { svg, height: top + ch + 8 };
}

// ch04 微影曝光世代與 High-NA 條例總覽：五個世代放在同一把解析度軸上，左粗右細，橫軸是對數刻度但不印刻度；
// 引線拉到下方五欄，每欄是世代名、解析度、光源與 NA（正文原文）以及原本的用途短句（技術審查修正：不放產品名）
function lithoGens(spec, en, kit) {
  const { L, t, para, breakAt, arrow } = tools(spec, en, kit);
  const X = v => 40 + (560 * Math.log10(1000 / v)) / Math.log10(125), ay = 40;
  let svg = t(16, 18, L('res'), 11.5, INK, 'start', 800) + `<path d="M24 ${ay} H600" stroke="${INK_2}" stroke-width="1.4"/>` + arrow(596, ay, 612, ay, INK_2, 1.4)
    + t(40, ay - 10, L('endL'), 9.5, MUTED, 'middle', 600) + t(600, ay - 10, L('endR'), 9.5, MUTED, 'middle', 600);
  const marks = [(X(1000) + X(350)) / 2, (X(180) + X(65)) / 2, X(38), X(13), X(8)];
  svg += `<rect x="${X(1000)}" y="${ay - 5}" width="${(X(350) - X(1000)).toFixed(1)}" height="10" rx="2" fill="${AMBER_L}" stroke="${AMBER}"/>` + arrow(X(1000) + 4, ay, 28, ay, AMBER, 1.6)
    + `<rect x="${X(180).toFixed(1)}" y="${ay - 5}" width="${(X(65) - X(180)).toFixed(1)}" height="10" rx="2" fill="${BLUE_L}" stroke="${BLUE}"/>`
    + [X(38), X(13), X(8)].map((x, i) => `<circle cx="${x.toFixed(1)}" cy="${ay}" r="5" fill="${[TEAL, VIOLET, PINK][i]}"/>`).join('');
  const cw = 116.8, cols = [['g0', 'r0', ['s0a', 's0b', 's0c'], 'u0'], ['g1', 'r1', ['s1a', 's1b'], 'u1'], ['g2', 'r2', ['s2a', 's2b'], 'u2'], ['g3', 'r3', ['s3b', 's3'], 'u3'], ['g4', 'r4', ['s4'], 'u4']];
  const block = (x, keys, draw) => {
    let y = 92, out = '';
    const [g, r, s, u] = keys;
    for (const [k, size, fill, w] of [[g, 10.5, INK, 700], [r, 10.5, TEAL, 700], ...s.map(k2 => [k2, 9.5, INK_2, 400]), [u, 9.5, MUTED, 400]]) {
      const cut = { r0: '350', r4: '解析度' }[k], p = cut ? breakAt(x + 8, y, L(k), cut, cw - 16, size, fill, 'start', w) : para(x + 8, y, L(k), cw - 16, size, fill, 'start', w);
      if (draw) out += p.svg;
      y += p.height + (k === r || k === s[s.length - 1] ? 5 : 1);
    }
    return { svg: out, bottom: y };
  };
  const ch = Math.max(...cols.map(c => block(0, c, false).bottom)) - 70;
  cols.forEach((c, i) => {
    const x = 16 + i * (cw + 6);
    svg += `<path d="M${marks[i].toFixed(1)} ${ay + 6} L${(x + cw / 2).toFixed(1)} 72" stroke="${MUTED}" stroke-dasharray="2 2"/>` + card(x, 72, cw, ch, '#ffffff', LINE) + block(x, c, true).svg;
  });
  return { svg, height: 72 + ch + 8 };
}

// ch04 定量物理定律：取代三定律分支方框，三欄各放分支名、正文的關鍵數字與原本的對策（技術審查修正：
// EPE < 5 nm 在正文是 TeX，不上圖；14 倍放在同一張卡裡講兩面；表格只有三列，不寫「四」）
function lithoLaws(spec, en, kit) {
  const { L, t, para } = tools(spec, en, kit);
  const cols = [['b1', 'l1'], ['b2', 'l2'], ['b3', 'l3']];
  const cards = [[['dof', 10.5, INK_2, 600], ['big0', 17, TEAL, 800], ['cond0', 10, MUTED, 400]], [['photon', 10.5, INK_2, 600], ['big1', 17, TEAL, 800], ['x14', 10.5, INK, 600], ['fewer', 10.5, RED, 700], ['dose', 10, MUTED, 400]], [['ovl', 10.5, INK_2, 600], ['big2', 14, TEAL, 800], ['cond2', 10, MUTED, 400]]];
  const hOf = rows => rows.reduce((s, [k, size]) => s + (size > 12 ? size * 0.45 : 0) + para(0, 0, L(k), 172, size).height + 4, 0);
  const bodyH = Math.max(...cards.map(hOf)) + 26;
  const tree = lawColumns(L, para, 12, 'root', cols, bodyH, (i, x, y, cw) => {
    let yy = y + 14 + 12, out = '';
    for (const [k, size, fill, w] of cards[i]) { const pad = size > 12 ? size * 0.45 : 0, p = para(x + cw / 2, yy + pad, L(k), cw - 24, size, fill, 'middle', w); out += p.svg; yy += pad + p.height + 4; }
    return out;
  });
  return { svg: tree.svg, height: tree.bottom + 8 };
}

export const PICTORIALS = { overlayCd, lithoDefects, scannerFields, printSmaller, lithoGens, lithoLaws };
export { overlayCd, lithoDefects, scannerFields, printSmaller, lithoGens, lithoLaws };
