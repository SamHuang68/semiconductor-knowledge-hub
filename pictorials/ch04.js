// ch04 的段落實物示意圖繪製函式（自 pictorials.js 依章拆出，函式內容未改）；共用配色與工具在 pictorials/shared.js。
// 章節頁經 section-diagrams.js 的 loadSectionDiagrams 只載入本章這一檔。
import { box, shape, dot, oval, line as stroke, go, bad, good, ring, wafer, rng, MAT, WARM, SLATE } from './scenes.js';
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


// ch04 對準：左邊俯視導線說明 CD（實線是印出來的寬度、虛線是目標，和右半同一套畫法；多出來的兩邊加斜線，誇大畫出）；右邊三格俯視：對準、往 X 偏離開接觸點、偏到旁邊的接觸點
// 導線沿 Y 方向，偏移沿 X 方向，與導線垂直，偏移後明顯離開接觸點（技術審查修正）
function overlayCd(spec, en, kit) {
  const { L, t, para, lines, arrow, dim, lead, mark, icon } = tools(spec, en, kit);
  let svg = t(156, 24, `${L('cdTitle')} · ${L('cdName')}`, 13, INK, 'middle', 700);
  svg += `<rect x="30" y="46" width="170" height="100" rx="4" fill="${LIGHT}" stroke="${LINE}"/>`
    + `<rect x="60" y="46" width="28" height="100" fill="${MAT.cu[0]}" stroke="${MAT.cu[1]}"/>`
    + box('cu', 120, 46, 44, 100, 0, 1) + [120, 156].map(x => stroke(Array.from({ length: 13 }, (_, i) => `M${x + 1} ${54 + i * 7.5}l6 -6`).join(''), RED, 1.2)).join('')
    + stroke('M128 46V146M156 46V146', INK, 1.4, '4 3') + stroke('M120 46V146M164 46V146', RED, 1.6);
  // 英文在數字前斷行，數字和單位不分開
  svg += lead(165, 70, 210, 70) + lines(214, 66, en ? L('cdLarge').split(/ (?=\d)/) : [L('cdLarge')], 11, RED, 'start', 600).svg;
  svg += lead(120, 146, 120, 164) + lead(164, 146, 164, 164) + dim(120, 160, 164, 160, INK);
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
  const contact = (cx, cy, edge = MAT.w[1]) => `<rect x="${cx - 9}" y="${cy - 9}" width="18" height="18" fill="${MAT.w[0]}" stroke="${edge}" stroke-width="${edge === RED ? 2 : 1}"/>`;
  const line = (cx, dashed) => dashed ? `<rect x="${cx - 7}" y="${my}" width="14" height="70" fill="none" stroke="${MUTED}" stroke-dasharray="3 2"/>` : `<rect x="${cx - 7}" y="${my}" width="14" height="70" fill="${MAT.cu[0]}" fill-opacity=".9" stroke="${MAT.cu[1]}"/>`;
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
  svg += `<rect x="330" y="${ry - 10}" width="12" height="12" fill="${MAT.w[0]}" stroke="${MAT.w[1]}"/>` + t(348, ry, L('contact'), 10.5, INK_2, 'start')
    + `<rect x="470" y="${ry - 10}" width="12" height="12" fill="${MAT.cu[0]}" stroke="${MAT.cu[1]}"/>` + t(488, ry, L('metalLine'), 10.5, INK_2, 'start');
  const land = para(472, ry + 20, L('land'), 290, 11, INK);
  const few = para(472, ry + 22 + land.height, `${L('advanced')}${en ? ', ' : '，'}${L('fewNm')}`, 290, 11, INK_2);
  svg += land.svg + few.svg;
  return { svg, height: Math.ceil(Math.max(leftBottom, ry + 22 + land.height + few.height) + 6) };
}

// ch04 常見異常：四張卡片只放異常名稱、小圖與一句結果，可能原因留給表格（技術審查修正）
// 4.5.0：改成兩列兩欄，圖放大；光阻一律琥珀色，Overlay 一格改畫剖面，看得出上層金屬沒有踩到下層接觸點
function lithoDefects(spec, en, kit) {
  const { L, t, para } = tools(spec, en, kit);
  const w = 299, gap = 10, art = 122;
  // 起伏的晶圓：中央被顆粒頂高
  const rise = u => 27 * Math.exp(-(((u - 149) / 40) ** 2));
  const pts = (x, y, f, back) => { const p = Array.from({ length: 56 }, (_, i) => 12 + i * 5); return (back ? p.reverse() : p).map(u => `${(x + u).toFixed(1)} ${(y + f(u)).toFixed(1)}`).join('L'); };
  const drawn = [
    // CD 偏大或偏小：虛線是目標線寬，中間剛好，左邊偏窄、右邊偏寬
    (x, y) => box('si', x + 12, y + 98, 275, 16) + box('ox', x + 12, y + 88, 275, 10)
      + [[57, 20], [149, 38], [241, 60]].map(([dx, lw]) => box('res', x + dx - lw / 2, y + 32, lw, 56) + `<path d="M${x + dx - 19} ${y + 88}V${y + 30}h38V${y + 88}" fill="none" stroke="${INK}" stroke-width="1.4" stroke-dasharray="4 3"/>`
        + (lw === 38 ? tick(x + dx, y + 18) : go(x + dx, y + 18, x + dx - lw / 2, y + 18, RED, 1.6) + go(x + dx, y + 18, x + dx + lw / 2, y + 18, RED, 1.6))).join(''),
    // 局部失焦：背面的顆粒把晶圓頂高，凸起處的光阻圖形離開清楚成像的範圍（虛線之間），邊緣糊成一團（顆粒與頂高都誇大）
    (x, y) => `<rect x="${x + 12}" y="${y + 44}" width="275" height="24" fill="#ecfbf7"/>` + stroke(`M${x + 12} ${y + 44}h275M${x + 12} ${y + 68}h275`, TEAL, 1.4, '5 3')
      + shape('si', `M${pts(x, y + 66, u => -rise(u))}L${pts(x, y + 75, u => -rise(u), true)}z`)
      + [22, 40, 58, 76, 222, 240, 258, 276].map(u => box('res', x + u - 4.5, y + 50 - rise(u), 9, 16)).join('')
      + [[16, 0.22], [11, 0.4], [6, 0.65]].map(([bw, o]) => [119, 139, 159, 179].map(u => `<rect x="${x + u - bw / 2}" y="${(y + 51 - rise(u) - bw / 3).toFixed(1)}" width="${bw}" height="${(15 + bw / 3).toFixed(1)}" rx="${bw / 2}" fill="#d97706" fill-opacity="${o}"/>`).join('')).join('')
      + box('steel', x + 12, y + 84, 275, 12, 2) + Array.from({ length: 15 }, (_, i) => box('steel', x + 17 + i * 18.6, y + 75, 6, 9, 0, 1)).join('')
      + dot([WARM, RED], x + 149, y + 66, 9.5) + stroke(`M${x + 149} ${y + 76}V${y + 104}`, RED, 1.2, '2 2') + t(x + 149, y + 116, L('particle'), 11, RED, 'middle', 700),
    // Overlay 超規：上層導線整排往旁邊偏，底面踩在絕緣層上，接不到下層的接觸點；虛線是該在的位置
    (x, y) => box('si', x + 12, y + 104, 275, 10) + box('ox', x + 12, y + 18, 275, 86)
      + [52, 139, 226].map(u => box('w', x + u - 12, y + 66, 24, 38) + `<rect x="${x + u - 19}" y="${y + 38}" width="38" height="28" fill="none" stroke="${INK_2}" stroke-width="1.3" stroke-dasharray="4 3"/>` + box('cu', x + u + 13, y + 38, 38, 28) + go(x + u - 19, y + 29, x + u + 13, y + 29, RED, 1.8)).join(''),
    // 光阻缺陷：俯視三條光阻，氣泡處缺一段、顆粒處鼓出來
    (x, y) => box('si', x + 12, y + 14, 275, 100) + box('res', x + 12, y + 24, 275, 20)
      + shape('res', `M${x + 12} ${y + 54}h98q12 10 0 20h-98zM${x + 287} ${y + 54}h-137q-12 10 0 20h137z`) + `<circle cx="${x + 130}" cy="${y + 64}" r="13" fill="none" stroke="${RED}" stroke-width="1.6" stroke-dasharray="3 2.5"/>`
      + shape('res', `M${x + 12} ${y + 84}h158q10 0 14 -5q14 -8 26 0q4 5 14 5h63v20h-63q-8 4 -14 4h-24q-8 0 -14 -4h-160z`) + dot([WARM, RED], x + 197, y + 91, 8)
  ];
  const cards = [['cd', 'cdResult'], ['defocus', 'defocusResult'], ['overlay', 'overlayResult'], ['resist', 'resistResult']];
  const textH = Math.max(...cards.map(([a, b]) => para(0, 0, L(a), w - 20, 13, INK, 'middle', 700).height + para(0, 0, L(b), w - 20, 11.5).height));
  const cardH = Math.ceil(art + 16 + textH);
  let svg = '';
  cards.forEach(([a, b], i) => {
    const x = 16 + (i % 2) * (w + gap), y = 12 + Math.floor(i / 2) * (cardH + gap);
    svg += card(x, y, w, cardH, '#ffffff', LINE) + drawn[i](x, y);
    const head = para(x + w / 2, y + art + 17, L(a), w - 20, 13, INK, 'middle', 700);
    svg += head.svg + para(x + w / 2, y + art + 17 + head.height, L(b), w - 20, 11.5, RED).svg;
  });
  return { svg, height: 12 + 2 * cardH + gap + 8 };
}

// ch04 微影的三個主角：光罩上的圖形經曝光機縮小四倍，投影到晶圓上的一個曝光區；曝完一塊再移到下一塊。
// 技術審查修正：光罩圖形與一個曝光區的邊長按四比一畫，收斂光束只對到亮起的那一格，兩者是同一個圖案；晶圓表面塗著光阻。
// 4.7.0：主圖與標籤收進左邊 344 單位（手機一段看完）；右邊放大曝光區的步進順序，下面是每一層各一片的光罩，不在投影路徑上
function scannerFields(spec, en, kit) {
  const { L, t, lead, breakAt } = tools(spec, en, kit);
  const wx = 114, wy = 274, r = 98, n = 12, m = 10, cw = (2 * r) / n, ch = (2 * r) / m, tl = 226;
  const fc = 6, fr = 4, fx = wx - r + fc * cw, fy = wy - r + fr * ch, mx = fx + cw / 2, pw = cw * 4, ph = ch * 4, px = mx - pw / 2, py = 22;
  const motif = (x, y, w, h, c) => [[0.12, 0.12, 0.16, 0.76], [0.72, 0.12, 0.16, 0.76], [0.12, 0.12, 0.76, 0.16], [0.42, 0.42, 0.16, 0.46]].map(([a, b, c2, d]) => `<rect x="${(x + a * w).toFixed(1)}" y="${(y + b * h).toFixed(1)}" width="${(c2 * w).toFixed(1)}" height="${(d * h).toFixed(1)}" fill="${c}"/>`).join('');
  const id = `sf-${en ? 'en' : 'zh'}`;
  // 光罩與鏡頭
  let svg = box('glass', px - 12, py - 10, pw + 24, ph + 20, 2) + motif(px, py, pw, ph, INK_2) + oval(['#dbeefb', '#3b82f6'], mx, 142, 46, 8, 1.4);
  // 晶圓：表面塗著光阻，曝光區一格一格排滿；已曝過的格子淡青色，邊緣不完整的格子淡化
  svg += `<clipPath id="${id}"><circle cx="${wx}" cy="${wy}" r="${r}"/></clipPath><circle cx="${wx}" cy="${wy}" r="${r}" fill="${AMBER_XL}" stroke="${INK_2}" stroke-width="1.4"/><g clip-path="url(#${id})">`;
  const full = [];
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
    const x = wx - r + i * cw, y = wy - r + j * ch, inside = [[x, y], [x + cw, y], [x, y + ch], [x + cw, y + ch]].map(([a, b]) => Math.hypot(a - wx, b - wy) <= r);
    if (!inside.some(Boolean)) continue;
    const ok = inside.every(Boolean), order = j * n + (j % 2 ? n - 1 - i : i), done = order < fr * n + (fr % 2 ? n - 1 - fc : fc);
    if (ok) full.push([i, j]);
    svg += `<rect x="${(x + 0.8).toFixed(1)}" y="${(y + 0.8).toFixed(1)}" width="${(cw - 1.6).toFixed(1)}" height="${(ch - 1.6).toFixed(1)}" fill="${ok && done ? TEAL_L : 'none'}" fill-opacity=".6" stroke="${ok ? AMBER : '#e2c79a'}" stroke-width=".6"${ok ? '' : ' stroke-dasharray="2 2"'}/>`;
  }
  svg += '</g>';
  // 蛇行路線：一列由左到右、下一列由右到左；先畫，光束與亮起的格子疊在上面
  const rowsSeen = [...new Set(full.map(([, j]) => j))];
  let path = '', heads = '';
  rowsSeen.forEach((j, k) => {
    const cs = full.filter(([, jj]) => jj === j).map(([i]) => i), a = Math.min(...cs), b = Math.max(...cs), y = wy - r + (j + 0.5) * ch;
    const [s, e] = j % 2 ? [b, a] : [a, b], sx = wx - r + (s + 0.5) * cw, ex = wx - r + (e + 0.5) * cw;
    path += `${k ? 'L' : 'M'}${sx.toFixed(1)} ${y.toFixed(1)} L${ex.toFixed(1)} ${y.toFixed(1)} `;
    heads += `<path d="M${ex.toFixed(1)} ${y.toFixed(1)} l${j % 2 ? 5 : -5} -3 v6 z" fill="${TEAL}"/>`;
  });
  svg += `<path d="${path}" fill="none" stroke="${TEAL}" stroke-width=".9" stroke-opacity=".75"/>` + heads;
  // 收斂光束：從光罩圖形收斂到亮起的那一格（F 審查修正：光束畫在晶圓格線之上）
  svg += `<path d="M${px} ${py + ph} L${px + pw} ${py + ph} L${fx + cw} ${fy} L${fx} ${fy} Z" fill="#60a5fa" fill-opacity=".3"/>`
    + [[px, fx], [px + pw, fx + cw]].map(([a, c]) => `<path d="M${a.toFixed(1)} ${(py + ph).toFixed(1)} L${c.toFixed(1)} ${fy.toFixed(1)}" stroke="#2563eb" stroke-width="1.1"/>`).join('')
    + `<rect x="${fx + 0.8}" y="${fy + 0.8}" width="${cw - 1.6}" height="${ch - 1.6}" fill="#bfdbfe" stroke="#1d4ed8" stroke-width="1.6"/>` + motif(fx + 0.8, fy + 0.8, cw - 1.6, ch - 1.6, INK)
    + `<path d="M${wx - 4} ${wy + r - 0.5} l4 -5 4 5" fill="#ffffff" stroke="${INK_2}"/>`;
  const title = breakAt(tl, 48, L('mask'), '（', 130, 12, INK, 'start', 800);
  // 標籤排成一欄，緊鄰各自的實物；引線短、不交叉
  svg += title.svg + t(tl, 48 + title.height, L('quartz'), 11, INK_2, 'start') + lead(px + pw + 14, 44, tl - 4, 44)
    + lead(mx + 47, 142, tl - 4, 142) + t(tl, 146, L('scanner'), 11.5, BLUE, 'start', 700) + t(mx + 34, 172, L('quarter'), 11.5, '#1d4ed8', 'start', 700)
    + lead(fx + cw + 1, fy + ch / 2, tl - 4, fy + ch / 2) + t(tl, fy + ch / 2 + 4, L('field'), 11.5, '#1d4ed8', 'start', 700)
    + lead(wx + 82, wy + 34, tl - 4, wy + 34) + breakAt(tl, wy + 38, L('hundred'), [], 128, 11, INK_2, 'start', 600).svg
    + lead(wx + 62, wy + 72, tl - 4, wy + 72) + breakAt(tl, wy + 76, L('pr'), '簡稱', 130, 11, AMBER, 'start', 700).svg
    + t(wx, wy + r + 20, L('wafer'), 11.5, INK, 'middle', 700);
  // 右上：放大晶圓上框起來的六格。上一列由右往左曝完，這一列由左往右：左邊那格已曝完、中間正在曝、右邊是下一格
  const zx = 386, zy = 28, zc = 74, zg = 6, cell = (i, j) => [zx + i * (zc + zg), zy + j * (zc + zg)], FRAME = ['', INK];
  svg += box(FRAME, fx - cw - 1, fy - ch - 1, 3 * cw + 2, 2 * ch + 2, 1, 1.6) + box([AMBER_XL, INK], zx - 8, zy - 8, 3 * zc + 2 * zg + 16, 2 * zc + zg + 16, 4, 1.6);
  for (const [i, j] of [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]]) {
    const [x, y] = cell(i, j), now = i === 1 && j === 1, next = i === 2 && j === 1;
    svg += next ? `<rect x="${x}" y="${y}" width="${zc}" height="${zc}" fill="none" stroke="${AMBER}" stroke-width="1.2" stroke-dasharray="4 3"/>` : box(now ? ['#bfdbfe', '#1d4ed8'] : ['#d7f7ee', TEAL], x, y, zc, zc, 0, now ? 2.6 : 1.2) + motif(x, y, zc, zc, now ? INK : '#8fcabf');
  }
  const move = (x1, x2, j, color) => go(x1, zy + (zc + zg) * j + zc * 0.62, x2, zy + (zc + zg) * j + zc * 0.62, color, 2.6);
  svg += move(zx + 176, zx + 138, 0, TEAL) + move(zx + 96, zx + 58, 0, TEAL) + move(zx + 58, zx + 96, 1, TEAL) + move(zx + 138, zx + 182, 1, WARM);
  // 右下：每一層電路各一片光罩，圖形都不同
  const layers = [[[0.15, 0.15, 0.7, 0.14], [0.15, 0.43, 0.7, 0.14], [0.15, 0.71, 0.7, 0.14]], [[0.18, 0.18, 0.18, 0.18], [0.64, 0.18, 0.18, 0.18], [0.18, 0.64, 0.18, 0.18], [0.64, 0.64, 0.18, 0.18]], [[0.15, 0.12, 0.14, 0.76], [0.43, 0.12, 0.14, 0.76], [0.71, 0.12, 0.14, 0.76]], null];
  svg += layers.map((bars, k) => {
    const x = 394 + k * 50, y = 262 + k * 9, s = 74;
    return box('glass', x, y, s, s, 2) + (bars ? bars.map(([a, b, c, d]) => box([INK_2, ''], x + a * s, y + b * s, c * s, d * s, 0, 0)).join('') : motif(x, y, s, s, INK_2));
  }).join('') + t(506, 386, L('dozens'), 12, INK, 'middle', 700);
  return { svg, height: wy + r + 30 };
}

// ch04 怎麼印得更小：左上是光源波長，長條從 0 起、長度與波長成正比；右上用粗筆與細筆說明波長越短畫得越細；下帶是 193 nm 時代的三個技巧。
// 技術審查修正：不用沒有刻度的對數尺；OPC 上排是沒修正、下排是修正後；不標折射率、NA 或節距。
// 4.7.0：三個技巧都畫出機制。浸潤式把同一個鏡頭畫兩次：乾的光錐窄、線粗，加水之後光錐寬、線細；
// 多重曝光先畫一次曝完會黏成一片，再拆成 A、B 兩次，第二次錯開半個節距，合起來才是密線。長條收進 344 單位，手機不用左右滑
function printSmaller(spec, en, kit) {
  const { L, t, para, breakAt, arrow } = tools(spec, en, kit);
  const x0 = 132, k = 172 / 436, y0 = 14, EXP = ['#93c5fd', '#1d4ed8'];
  const rows = [['hg', [['v436', 436], ['v365', 365]], [AMBER_L, AMBER]], ['krf', [['v248', 248]], [BLUE_L, BLUE]], ['arf', [['v193', 193]], [BLUE_L, BLUE]], ['euv', [['v135', 13.5]], [PLASMA, VIOLET]]];
  let y = y0, svg = '', yArf = 0;
  rows.forEach(([n, bars, [f, s]]) => {
    const h = Math.max(bars.length * 16 - 4, n === 'euv' && en ? 24 : 12);
    svg += en && n === 'euv' ? t(x0 - 8, y + 9, L(n).split(' (')[0], 11, INK, 'end', 700) + t(x0 - 8, y + 22, `(${L(n).split(' (')[1]}`, 11, INK, 'end', 700) : t(x0 - 8, y + h / 2 + 4, L(n), 11, INK, 'end', 700);
    bars.forEach(([v, nm], j) => { const by = y + (bars.length > 1 ? j * 16 : (h - 12) / 2), w = nm * k; svg += `<rect x="${x0}" y="${by}" width="${w.toFixed(1)}" height="12" rx="2" fill="${f}" stroke="${s}"/>` + t(x0 + w + 6, by + 10, L(v), 11, INK_2, 'start', 600); });
    if (n === 'arf') yArf = y;
    y += h + 11;
  });
  const barsEnd = y;
  svg += `<path d="M${x0} ${y0 - 4} V${y - 6}" stroke="${INK_2}" stroke-width="1.2"/>`;
  // 右上：粗筆只能寫大字，細筆才寫得小
  const pen = (x, yy, w, color) => `<g transform="translate(${x} ${yy}) rotate(28)">${shape(['#ffffff', color], `M${-w / 2} -9L0 0L${w / 2} -9z`, 1.4) + box([color, color], -w / 2, -34, w, 25, 1, 0)}</g>`;
  const wave = (x, yy, len, count, color) => stroke(`M${x} ${yy}` + Array.from({ length: count }, () => `q${len / 4} -9 ${len / 2} 0t${len / 2} 0`).join(''), color, 1.8);
  const written = (x, yy, w, count, color) => Array.from({ length: count }, (_, i) => stroke(`M${x + w / 2 + i * w * 2} ${yy}v24`, color, w)).join('');
  svg += wave(392, 34, 36, 2, BLUE) + arrow(474, 34, 492, 34, INK_2, 1.4) + written(504, 22, 11, 3, '#b45309') + pen(572, 45, 12, '#b45309')
    + wave(392, 84, 12, 6, VIOLET) + arrow(474, 84, 492, 84, INK_2, 1.4) + written(504, 72, 3.4, 10, TEAL) + pen(573, 95, 5, TEAL)
    + t(500, 124, L('shorter'), 11.5, TEAL, 'middle', 700) + para(500, 140, L('pen'), 250, 11, INK_2).svg;
  // 下帶：193 nm 用了很多年，產業發展出三個技巧
  const hy = Math.max(barsEnd, 150) + (en ? 26 : 20);
  svg += `<path class="wide-only" d="M${(x0 + 193 * k - 5).toFixed(1)} ${yArf + 13} ${en ? `V${hy - 15}` : `V${hy - 4} H${16 + textW(L('years'), 12) + 10}`}" fill="none" stroke="${MUTED}" stroke-dasharray="3 3"/>` + t(16, hy, L('years'), 12, INK, 'start', 700);
  const top = hy + 12, cw = 196, xs = [16, 222, 428], art = 150;
  const heads = ['immersion', 'opc', 'multi'];
  const notes = [['water', 'better'], ['distort', 'wrongly', 'correct'], ['twoPlus', 'cost']];
  // 卡片外框只在橫排畫，手機直排時每張剛好切到文字為止
  const noteH = notes.map(ks => ks.reduce((s, k2) => s + para(0, 0, L(k2), cw - 24, 11).height + 3, 0));
  const ch = 30 + art + Math.max(...noteH) + 10;
  xs.forEach((x, i) => {
    svg += card(x, top, cw, ch, '#ffffff', LINE).replace('<rect', '<rect class="wide-only"') + t(x + 12, top + 20, L(heads[i]), 12.5, TEAL, 'start', 800);
    // 說明：桌機在圖下方；手機另排一份較窄的，切段時放在圖的右邊
    const note = (nx, ny, nw) => notes[i].map(k2 => { const p = para(nx, ny, L(k2), nw, 11, k2 === 'distort' ? RED : INK_2, 'start', k2 === 'better' || k2 === 'correct' ? 600 : 400); ny += p.height + 3; return p.svg; }).join('');
    svg += `<g class="wide-only">${note(x + 12, top + 30 + art + 11, cw - 24)}</g><g class="phone-only">${note(i * 200, 1060, 136)}</g>`;
  });
  // 浸潤式：同一個鏡頭，左邊是空氣、右邊夾一層水；光錐變寬，光阻上的線就細
  let x = xs[0];
  const ay = top + 32, wy = ay + 104;
  const scan = (c, wet) => {
    const half = wet ? 34 : 16, lw = wet ? 5 : 10, face = wy - 24;
    return `<path d="M${c - 34} ${ay + 4}H${c + 34}V${ay + 26}L${c + half} ${face}L${c} ${wy + 5}L${c - half} ${face}L${c - 34} ${ay + 26}Z" fill="#60a5fa" fill-opacity=".28"/>`
      + shape(['#dbeefb', '#3b82f6'], `M${c - 38} ${ay + 34}Q${c} ${ay + 8} ${c + 38} ${ay + 34}V${face}H${c - 38}Z`, 1.4)
      + (wet ? shape(['#a5e3f5', '#0e7490'], `M${c - 38} ${face}H${c + 38}L${c + 42} ${wy}H${c - 42}Z`, 1.2) : '')
      + `<path d="M${c - half} ${face}L${c} ${wy + 5}L${c + half} ${face}Z" fill="#2563eb" fill-opacity=".3"/>` + stroke(`M${c - half} ${face}L${c} ${wy + 5}L${c + half} ${face}`, '#2563eb', 1.4)
      + box('res', c - 42, wy, 84, 10) + Array.from({ length: wet ? 7 : 3 }, (_, i) => box(EXP, c - lw / 2 + (i - (wet ? 3 : 1)) * lw * 2, wy, lw, 10, 0, 0.8)).join('') + box('si', c - 42, wy + 10, 84, 14);
  };
  svg += scan(x + 51, false) + scan(x + 145, true);
  // OPC：上排原本的長方形印出來變圓、變短；下排角落加小方塊，印出來接近長方形
  x = xs[1];
  const pattern = (sx, sy, fix) => `<rect x="${sx}" y="${sy}" width="54" height="20" fill="${INK_2}"/>` + (fix ? [[-5, -5], [48, -5], [-5, 14], [48, 14]].map(([a, b]) => `<rect x="${sx + a}" y="${sy + b}" width="11" height="11" fill="${INK_2}"/>`).join('') : '');
  svg += t(x + 41, ay + 10, L('mask'), 11, MUTED, 'middle', 700) + t(x + 133, ay + 10, L('printed'), 11, MUTED, 'middle', 700)
    + pattern(x + 14, ay + 32, false) + arrow(x + 76, ay + 42, x + 100, ay + 42, INK_2, 1.4) + `<rect x="${x + 113}" y="${ay + 35}" width="40" height="14" rx="7" fill="${TEAL_L}" stroke="${TEAL}"/><rect x="${x + 106}" y="${ay + 32}" width="54" height="20" fill="none" stroke="${INK_2}" stroke-dasharray="3 3"/>` + bad(x + 177, ay + 42)
    + pattern(x + 14, ay + 92, true) + arrow(x + 76, ay + 102, x + 100, ay + 102, INK_2, 1.4) + `<rect x="${x + 106}" y="${ay + 92}" width="54" height="20" rx="2" fill="${TEAL_L}" stroke="${TEAL}"/>` + good(x + 177, ay + 102);
  // 多重曝光：一次曝完，相鄰的線黏在一起；拆成 A、B 兩次，各自只印一半的線，B 錯開半個節距，合起來就是密線
  x = xs[2];
  const A = [TEAL_L, TEAL], B = [AMBER_L, AMBER], lx = x + 26, each = (n, step, off, yy, h, m) => Array.from({ length: n }, (_, j) => box(typeof m === 'function' ? m(j) : m, lx + off + j * step, yy, 7, h, 0, 1)).join('');
  svg += box(EXP, lx - 2, ay, 134, 22, 3, 1) + each(9, 14, 5, ay + 4, 14, ['#bfdbfe', '#60a5fa']) + bad(x + 177, ay + 11)
    + t(x + 14, ay + 49, 'A', 11.5, TEAL, 'middle', 800) + each(5, 28, 0, ay + 35, 20, A) + t(x + 14, ay + 77, 'B', 11.5, AMBER, 'middle', 800) + each(5, 28, 14, ay + 63, 20, B)
    + arrow(lx + 66, ay + 86, lx + 66, ay + 97, INK_2, 1.4) + each(10, 14, 0, ay + 112, 24, j => (j % 2 ? B : A)) + good(x + 177, ay + 124)
    + Array.from({ length: 10 }, (_, j) => t(lx + 3.5 + j * 14, ay + 109, j % 2 ? 'B' : 'A', 11, j % 2 ? AMBER : TEAL, 'middle', 800)).join('');
  return { svg, height: top + ch + 8 };
}

// ch04 微影曝光世代與 High-NA 條例總覽：五個世代放在同一把解析度軸上，左粗右細，橫軸是對數刻度但不印刻度；
// 引線拉到下方五欄，每欄是光學示意、放大窗、世代名、解析度、光源與 NA（正文原文）以及原本的用途短句（技術審查修正：不放產品名）
// 4.5.0：五個放大窗同樣大小、同一比例，線與間距各等於該世代最細的解析度，看得出越右邊印得越密；文字逐列對齊
function lithoGens(spec, en, kit) {
  const { L, t, para, breakAt, arrow } = tools(spec, en, kit);
  const X = v => 40 + (560 * Math.log10(1000 / v)) / Math.log10(125), ay = 42;
  let svg = t(16, 14, L('res'), 11.5, INK, 'start', 800) + `<path d="M24 ${ay} H600" stroke="${INK_2}" stroke-width="1.4"/>` + arrow(596, ay, 612, ay, INK_2, 1.4)
    + t(16, ay - 11, L('endL'), 11, INK_2, 'start', 600) + t(600, ay - 10, L('endR'), 11, INK_2, 'middle', 600);
  const marks = [(X(1000) + X(350)) / 2, (X(180) + X(65)) / 2, X(38), X(13), X(8)];
  svg += `<rect x="${X(1000)}" y="${ay - 5}" width="${(X(350) - X(1000)).toFixed(1)}" height="10" rx="2" fill="${TEAL}"/>` + arrow(X(1000) + 4, ay, 28, ay, TEAL, 1.6)
    + `<rect x="${X(180).toFixed(1)}" y="${ay - 5}" width="${(X(65) - X(180)).toFixed(1)}" height="10" rx="2" fill="${TEAL}"/>`
    + [X(38), X(13), X(8)].map(x => `<circle cx="${x.toFixed(1)}" cy="${ay}" r="5.5" fill="${TEAL}"/>`).join('');
  const cw = 116.8, top = 72, wy = top + 62, ww = 100, wh = 54, k = 0.26, th = wy + wh + 20;
  const rows = [
    ['g0', 'g1', 'g2', 'g3', 'g4'].map((key, i) => [[key, { 1: 'KrF', 2: '多重' }[i], 11.5, INK, 700]]),
    ['r0', 'r1', 'r2', 'r3', 'r4'].map((key, i) => [[key, { 0: '350', 1: '65', 2: '~', 3: '~', 4: '解析度' }[i], 11, TEAL, 700]]),
    [[['s0a'], ['s0b'], ['s0c']], [['s1a', 'NA'], ['s1b', 'NA']], [['s2a', '超純水'], ['s2b']], [['s3b'], ['s3']], [['s4', 'NA']]].map(list => list.map(([key, cut]) => [key, cut, 11, INK_2, 400])),
    ['u0', 'u1', 'u2', 'u3', 'u4'].map((key, i) => [[key, ['線層', '與', 'FinFET', '光罩', '雙重'][i], 11, INK_2, 400]])
  ];
  const text = (x, y, [key, cut, size, fill, w]) => (cut ? breakAt(x, y, L(key), cut, cw - 12, size, fill, 'middle', w) : para(x, y, L(key), cw - 12, size, fill, 'middle', w));
  let y = th;
  const tops = rows.map(cells => { const at = y; y += Math.max(...cells.map(list => list.reduce((sum, item) => sum + text(0, 0, item).height, 0))) + 6; return at; });
  const bottom = y - 6;
  // 光學示意：g/i-line 與 DUV 用透鏡，浸潤式在鏡頭下加水，EUV 只能用反射鏡；光錐越寬代表 NA 越大
  const lens = (cx, y0, wy, half) => `<path d="M${cx - half} ${y0 - 8}H${cx + half}V${y0 + 8}L${cx} ${wy}L${cx - half} ${y0 + 8}z" fill="#dbeafe"/>` + oval(['#eff6ff', BLUE], cx, y0 + 8, half + 5, 8, 1.6);
  const mirror = (cx, y0, wy, half) => {
    const sx = cx - 36, sy = y0 + 36;
    return `<path d="M${sx} ${sy}L${cx - half} ${y0 + 5}H${cx + half}zM${cx - half} ${y0 + 5}L${cx} ${wy}L${cx + half} ${y0 + 5}zM${sx - 12} ${y0 - 6}h10L${sx + 3} ${sy}h-6z" fill="#dbeafe"/>`
      + stroke(`M${cx - half - 5} ${y0 + 6}Q${cx} ${y0 - 7} ${cx + half + 5} ${y0 + 6}`, SLATE, 4) + stroke(`M${sx - 9} ${sy - 1}Q${sx} ${sy + 6} ${sx + 10} ${sy - 1}`, SLATE, 4);
  };
  // 浸潤式：光從鏡頭底面整面射出，在水裡斜斜收到一點，光錐是透鏡裡最寬的
  const wet = (cx, y0, wy) => `<path d="M${cx - 42} ${y0 - 8}H${cx + 42}V${y0 + 10}H${cx - 42}z" fill="#dbeafe"/>` + shape(['#eff6ff', BLUE], `M${cx - 47} ${y0 + 4}Q${cx} ${y0 - 12} ${cx + 47} ${y0 + 4}L${cx + 38} ${wy - 19}H${cx - 38}z`, 1.6)
    + box('water', cx - 46, wy - 19, 92, 19, 0, 1) + `<path d="M${cx - 38} ${wy - 19}H${cx + 38}L${cx} ${wy}z" fill="#60a5fa" fill-opacity=".5"/>` + stroke(`M${cx - 38} ${wy - 19}L${cx} ${wy}L${cx + 38} ${wy - 19}`, '#2563eb', 1.3);
  const optics = [(...a) => lens(...a, 22), (...a) => lens(...a, 40), wet, (...a) => mirror(...a, 14), (...a) => mirror(...a, 25)];
  // 一個世代的圖：光學示意加放大窗；tag 讓寬版與手機窄版的 clipPath 名稱不同
  const picture = (i, cx, y0, tag) => {
    const nm = [350, 65, 38, 13, 8][i], y1 = y0 + 46, wx = cx - ww / 2, lw = nm * k, id = `gen-${i}-${en ? 'en' : 'zh'}${tag}`;
    // 線與間距等寬，從窗中央往兩側排
    const n = Math.ceil(ww / lw / 4) + 1, bars = Array.from({ length: 2 * n + 1 }, (_, j) => cx - lw / 2 + (j - n) * 2 * lw).map(bx => `<rect x="${bx.toFixed(2)}" y="${y1}" width="${lw.toFixed(2)}" height="${wh}"/>`).join('');
    return optics[i](cx, y0, y1)
      + `<clipPath id="${id}"><rect x="${wx}" y="${y1}" width="${ww}" height="${wh}"/></clipPath><rect x="${wx}" y="${y1}" width="${ww}" height="${wh}" fill="${SI}"/><g clip-path="url(#${id})" fill="${nm > 20 ? MAT.res[0] : '#d97706'}"${lw > 8 ? ` stroke="${MAT.res[1]}"` : ''}>${bars}</g><rect x="${wx}" y="${y1}" width="${ww}" height="${wh}" fill="none" stroke="${INK_2}" stroke-width="1.4"/>`;
  };
  for (let i = 0; i < 5; i++) {
    const x = 16 + i * (cw + 6), cx = x + cw / 2;
    svg += `<path d="M${marks[i].toFixed(1)} ${ay + 8}V${ay + 20}H${cx.toFixed(1)}V${top}" fill="none" stroke="${MUTED}" stroke-width="1.2"/>` + card(x, top, cw, bottom - top + 8, '#ffffff', LINE) + picture(i, cx, top + 16, '');
    rows.forEach((cells, j) => { let ty = tops[j]; for (const item of cells[i]) { const p = text(cx, ty, item); svg += p.svg; ty += p.height; } });
  }
  svg += [2, 3].map(j => `<path d="M28 ${tops[j] - 14.5}H612" stroke="${LINE}" stroke-width=".8"/>`).join('');
  // 手機窄版：同一把解析度軸改成直的，上粗下細；五個世代由上到下各佔一列，左邊是同樣大小的圖、右邊是同樣的文字
  const rh = 138, r0 = 34, mid = i => r0 + i * rh + (rh - 8) / 2, ax = 13, Y = v => 60 + ((mid(4) - 60) * Math.log10(1000 / v)) / Math.log10(125);
  const spots = [(Y(1000) + Y(350)) / 2, (Y(180) + Y(65)) / 2, Y(38), Y(13), Y(8)];
  let tall = t(0, 11, L('res'), 11.5, INK, 'start', 800) + t(0, 26, L('endL'), 11, INK_2, 'start', 600) + arrow(ax, mid(4), ax, mid(4) + 24, INK_2, 1.4) + t(0, mid(4) + 40, L('endR'), 11, INK_2, 'start', 600)
    + `<path d="M${ax} 50V${mid(4)}" stroke="${INK_2}" stroke-width="1.4"/>` + arrow(ax, Y(1000), ax, 36, TEAL, 1.6)
    + [[1000, 350], [180, 65]].map(([a, b]) => `<rect x="${ax - 5}" y="${Y(a).toFixed(1)}" width="10" height="${(Y(b) - Y(a)).toFixed(1)}" rx="2" fill="${TEAL}"/>`).join('');
  for (let i = 0; i < 5; i++) {
    const y1 = r0 + i * rh, cells = rows.map(list => list[i]);
    tall += `<path d="M${ax + 6} ${spots[i].toFixed(1)}H28V${mid(i)}H38" fill="none" stroke="${MUTED}" stroke-width="1.2"/>` + (i > 1 ? `<circle cx="${ax}" cy="${spots[i].toFixed(1)}" r="5.5" fill="${TEAL}"/>` : '') + card(38, y1, 306, rh - 8, '#ffffff', LINE) + picture(i, 96, y1 + 18, '-tall');
    const place = ty => cells.map(list => { const part = list.map(([key, , size, fill, w]) => { const p = para(158, ty, L(key), 182, size, fill, 'start', w); ty += p.height; return p.svg; }).join(''); ty += 5; return part; }).join('') + `<!--${ty}-->`;
    // 先量總高，再上下置中
    const need = +place(0).match(/<!--([\d.]+)-->/)[1] - 5;
    tall += place(y1 + (rh - 8 - need) / 2 + 10).replace(/<!--.*?-->/, '');
  }
  return { svg: `<g class="wide-only">${svg}</g><g class="phone-only" transform="translate(0 1000)">${tall}</g>`, height: Math.ceil(bottom + 16) };
}

// ch04 定量物理定律：三欄各放分支名、正文的關鍵數字、機制圖與原本的對策（技術審查修正：
// EPE < 5 nm 在正文是 TeX，不上圖；14 倍放在同一張卡裡講兩面；表格只有三列，不寫「四」）
// 4.5.0 補上機制圖。左：光錐只在窄窄一段高度內清楚，晶圓一起伏就離開。中：同樣的劑量，十四個小光子等於一個大光子，光子少，線邊就毛。
// 右：線、間距與偏移都按 20 nm 節距的比例畫（偏移 1.5 nm），留給旁邊那條線的距離變小
function lithoLaws(spec, en, kit) {
  const { L, t, para, dim } = tools(spec, en, kit);
  const cols = [['b1', 'l1'], ['b2', 'l2'], ['b3', 'l3']], bodyH = 236;
  const tree = lawColumns(L, para, 12, 'root', cols, bodyH, (i, x, y, cw) => {
    const cx = x + cw / 2;
    if (i === 0) {
      const f = y + 158, x0 = x + 12, x1 = x + cw - 12, sx = x + 28, sy = y + 126;
      // 表面：左段在焦深內，中間凸起、右段凹下都離開範圍
      const h = u => 17 * Math.exp(-(((u - 98) / 20) ** 2)) - 15 * Math.exp(-(((u - 160) / 17) ** 2)) + 1.5 * Math.sin(u / 9), us = Array.from({ length: 58 }, (_, k) => 12 + (k * (cw - 24)) / 57);
      const surf = d => us.map(u => `${(x + u).toFixed(1)} ${(f - h(u) + d).toFixed(1)}`);
      const out = (a, b) => `M${us.filter(u => u >= a && u <= b).map(u => `${(x + u).toFixed(1)} ${(f - h(u) - 3).toFixed(1)}`).join('L')}`;
      return t(cx, y + 19, L('dof'), 11.5, INK_2, 'middle', 600) + t(cx, y + 41, L('big0'), 18, TEAL, 'middle', 800) + t(cx, y + 59, L('cond0'), 11, INK_2)
        // EUV 不能用透鏡：光從左下的小反射鏡往上打到大反射鏡，再收斂到焦點
        + `<path d="M${sx} ${sy}L${cx - 52} ${y + 81}Q${cx} ${y + 68} ${cx + 52} ${y + 81}z" fill="#eff6ff"/><path d="M${cx - 54} ${y + 82}Q${cx} ${y + 68} ${cx + 54} ${y + 82}L${cx + 7} ${f}L${cx + 24} ${f + 30}h-48L${cx - 7} ${f}z" fill="#bfdbfe" fill-opacity=".7"/>`
        + go(sx + 6, sy - 9, cx - 38, y + 84, BLUE, 1.6) + go(cx - 26, y + 84, cx - 10, y + 122, BLUE, 1.6) + go(cx + 26, y + 84, cx + 10, y + 122, BLUE, 1.6)
        + stroke(`M${cx - 60} ${y + 83}Q${cx} ${y + 67} ${cx + 60} ${y + 83}`, SLATE, 5) + stroke(`M${sx - 10} ${sy}Q${sx + 2} ${sy + 8} ${sx + 13} ${sy - 1}`, SLATE, 5)
        + `<rect x="${x0}" y="${f - 9}" width="${x1 - x0}" height="18" fill="#a7e8d8" fill-opacity=".55"/>`
        + `<path d="M${surf(3).join('L')}L${x1} ${y + 222}H${x0}z" fill="${SI}" stroke="${INK_2}"/><path d="M${surf(-3).join('L')}L${surf(3).reverse().join('L')}z" fill="${RESIST}" stroke="${MAT.res[1]}"/>`
        + stroke(`M${x0} ${f - 9}H${x1}M${x0} ${f + 9}H${x1}`, TEAL, 1.5, '5 3') + stroke(out(83, 113) + out(145, 176), WARM, 3);
    }
    if (i === 1) {
      const top = y + 86, bw = 80, xs = [x + 12, x + cw - 12 - bw], next = rng(11);
      let out = t(cx, y + 19, L('photon'), 11.5, INK_2, 'middle', 600) + t(cx, y + 41, L('big1'), 18, TEAL, 'middle', 800) + t(cx, y + 59, L('x14'), 11, INK, 'middle', 600)
        + t(cx, y + 80, L('dose'), 11, INK_2, 'middle', 600) + xs.map(bx => `<rect x="${bx}" y="${top}" width="${bw}" height="56" fill="#eff6ff" stroke="${BLUE}" stroke-width="1.3"/>`).join('');
      // 面積按能量畫：十四個小圓合起來和一個大圓一樣大
      out += Array.from({ length: 14 }, (_, k) => dot([BLUE, BLUE], xs[0] + 9 + (k % 5) * 14 + (k > 9 ? 7 : 0) + next() * 6, top + 11 + Math.floor(k / 5) * 16 + next() * 6, 3.6, 0)).join('') + dot([BLUE, BLUE], xs[1] + 46, top + 27, 13.5, 0);
      out += t(xs[0] + bw / 2, top + 71, L('small'), 11, BLUE, 'middle', 700) + t(xs[1] + bw / 2, top + 71, L('photon'), 11, BLUE, 'middle', 700);
      // 印出來的光阻線邊緣：光子多就平滑，光子少就忽寬忽窄
      const ly = top + 80, rough = (x0, a) => { const e = Array.from({ length: 17 }, () => (next() - 0.5) * a), g = Array.from({ length: 17 }, () => (next() - 0.5) * a); return `M${e.map((d, k) => `${x0 + k * 5} ${(ly + 8 + d).toFixed(1)}`).join('L')}L${g.map((d, k) => `${x0 + (16 - k) * 5} ${(ly + 28 + d).toFixed(1)}`).join('L')}z`; };
      out += xs.map((bx, k) => box('si', bx, ly, bw, 36) + shape('res', rough(bx, k ? 11 : 1.2))).join('');
      return out + t(cx, y + 222, L('fewer'), 11.5, RED, 'middle', 700);
    }
    // 俯視：三條線的節距 64 對應 20 nm，線寬為節距的一半；通孔往右偏 4.8（1.5 nm）
    const top = y + 92, bh = 128, pitch = 64, lw = 32, vy = top + 48, sh = 4.8, cs = [cx - pitch, cx, cx + pitch];
    return t(cx, y + 19, L('ovl'), 11.5, INK_2, 'middle', 600) + t(cx, y + 40, L('big2'), 14, TEAL, 'middle', 800)
      + box('ox', x + 6, top, cw - 12, bh, 0, 1) + cs.map(c => box('cu', c - lw / 2, top, lw, bh)).join('')
      + t(cx - pitch / 2, y + 68, L('cond2'), 11, INK, 'middle', 700) + stroke(`M${cs[0]} ${top - 4}v-16M${cs[1]} ${top - 4}v-16`, INK, 1) + dim(cs[0], top - 11, cs[1], top - 11, INK)
      + box('w', cx - lw / 2 + sh, vy, lw, lw) + `<rect x="${cx - lw / 2}" y="${vy}" width="${lw}" height="${lw}" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-dasharray="4 3"/>`
      + go(cx - 14, vy - 10, cx + 14, vy - 10, RED, 2) + dim(cx + lw / 2 + sh, vy + lw + 12, cs[2] - lw / 2, vy + lw + 12, TEAL) + stroke(`M${cx + lw / 2 + sh} ${vy + lw}v18`, TEAL, 1.2, '2 2');
  });
  // 樹狀圖的長連線只在寬版畫；手機直排時會切成線頭（4.7.0）
  return { svg: tree.svg.replace(/<path (d="M320 [^"]*" fill="none" stroke="#0f766e" stroke-width="1.3")/g, '<path class="wide-only" $1'), height: tree.bottom + 8 };
}

// ── 小場景（4.5.0）：三種微影異常（左）與對策（右）──
// 光子：短短一段波，箭頭朝下
const photon = (x, y) => stroke(`M${x} ${y}q3.4 2.5 0 5t0 5`, BLUE, 1.6) + go(x, y + 10, x, y + 17, BLUE, 1.5);
// 俯視的三條光阻線：amp 是線邊起伏
const resistLines = (amp, seed, y0 = 34) => {
  const next = rng(seed), edge = (y, back) => { const e = Array.from({ length: 23 }, (_, i) => `${8 + i * 6.09} ${(y + (next() - 0.5) * amp).toFixed(1)}`); return (back ? e.reverse() : e).join('L'); };
  return box('si', 8, y0 - 4, 134, 86 - y0) + [0, 1, 2].map(i => shape('res', `M${edge(y0 + i * 18)}L${edge(y0 + 10 + i * 18, true)}z`)).join('');
};
// 隨機微橋接：光子又少又不均，線邊毛糙，兩條線之間連出一座橋
const euvBridge = () => [[22, 8], [31, 5], [74, 10], [118, 6], [127, 9]].map(([x, y]) => photon(x, y)).join('') + resistLines(4.4, 7) + shape('res', 'M69 43q5 5 1 11h13q-4 -6 1 -11z') + `<path d="M68.5 42.6h16M69.5 54.4h14" stroke="#fde68a" stroke-width="3.4"/>` + ring(76.5, 48.5, 14.5);
// 提高劑量、改用金屬氧化物光阻：光子又多又勻，光阻裡的金屬團簇（深點）多吸光，線邊平直、沒有橋
const euvDenseDose = () => Array.from({ length: 12 }, (_, i) => photon(14 + i * 11.1, 7 + (i % 2) * 3)).join('') + resistLines(0.5, 7) + [0, 1, 2].flatMap(j => Array.from({ length: 12 }, (_, i) => dot(['#b45309', '#b45309'], 14 + i * 11.1, 39 + j * 18, 1.6, 0))).join('');
// 晶圓台：頂面是一排小凸點，晶圓只碰到凸點
const chuck = () => box('steel', 8, 74, 134, 11, 2) + Array.from({ length: 11 }, (_, i) => box('steel', 12 + i * 12.2, 67, 4, 7, 0, 1)).join('');
const focusBand = '<rect x="8" y="36" width="134" height="21" fill="#a7e8d8" fill-opacity=".45"/>' + stroke('M8 36H142M8 57H142', TEAL, 1.4, '4 3');
// 吸盤微粒：晶圓被頂高，凸起處的圖形離開焦深範圍而糊掉
const chuckParticle = () => {
  const up = x => 24 * Math.exp(-(((x - 75) / 21) ** 2)), xs = Array.from({ length: 35 }, (_, i) => 8 + i * (134 / 34)), edge = (y, back) => (back ? [...xs].reverse() : xs).map(x => `${x.toFixed(1)} ${(y - up(x)).toFixed(1)}`).join('L');
  return focusBand + chuck() + dot([WARM, RED], 75, 58.5, 8.5) + shape('si', `M${edge(58)}L${edge(67, true)}z`) + [15, 25, 35, 115, 125, 135].map(x => box('res', x - 2.5, 46 - up(x), 5, 12, 0, 1)).join('')
    + [[12, 0.25], [7.5, 0.45], [3.5, 0.7]].map(([w, o]) => [58, 69, 81, 92].map(x => `<rect x="${x - w / 2}" y="${(47 - up(x) - w / 3).toFixed(1)}" width="${w}" height="${(11 + w / 3).toFixed(1)}" rx="${w / 2}" fill="#d97706" fill-opacity="${o}"/>`).join('')).join('');
};
// 清刷吸盤：晶圓先移走，刷頭直接刷在露出來的凸點上，把顆粒掃掉；沒有晶圓就沒有焦深可言，所以不畫焦深範圍
const chuckClean = () => box('si', 40, 19, 102, 9) + [47, 58, 69, 80, 91, 102, 113, 124, 135].map(x => box('res', x - 2.5, 7, 5, 12, 0, 1)).join('') + go(130, 58, 130, 34, TEAL, 2.4)
  + chuck() + box('dark', 30, 39, 48, 10, 3) + Array.from({ length: 11 }, (_, i) => stroke(`M${34 + i * 4} 49.5V66`, '#0e7490', 1.8)).join('') + dot([WARM, RED], 84, 61.5, 5) + go(84, 45, 112, 45, TEAL, 2.4) + good(18, 18);
// 疊對殘差：每個箭頭是那個位置的偏移，越靠邊緣越大、方向打轉，平移和放大都補不掉
const overlayCurl = () => wafer(75, 45, 40) + [-2, -1, 0, 1, 2].flatMap(i => [-2, -1, 0, 1, 2].map(j => [i * 14, j * 14])).filter(([a, b]) => Math.hypot(a, b) < 34).map(([a, b]) => {
  const d = Math.hypot(a, b), th = Math.atan2(b, a), q = th + 1.35 + 0.55 * Math.sin(3 * th), len = 4 + 11 * (d / 32) ** 1.6, x = 75 + a, y = 45 + b, dx = (Math.cos(q) * len) / 2, dy = (Math.sin(q) * len) / 2;
  return d ? go(x - dx, y - dy, x + dx, y + dy, WARM, 1.7) : dot([WARM, WARM], x, y, 1.8, 0);
}).join('');
// 逐曝光區修正：放大的那一格原本歪斜（虛線），各自補償後拉回方正；整片只剩很小的殘差
const overlayPerField = () => {
  const n = 8, c = 10, hit = (i, j) => i === 5 && j === 2, inside = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (Math.hypot(Math.abs(i - 3.5) + 0.5, Math.abs(j - 3.5) + 0.5) * c < 38.8) inside.push([i, j]);
  return wafer(46, 45, 40) + inside.map(([i, j]) => box(hit(i, j) ? 'water' : ['#ecfbf7', TEAL], 6.6 + i * c, 5.6 + j * c, c - 1.2, c - 1.2, 0, hit(i, j) ? 2 : 0.9) + (hit(i, j) ? '' : stroke(`M${9.4 + i * c} ${10 + j * c}h3.2`, TEAL, 1.8))).join('')
    + stroke('M65.6 25.6L98 14M65.6 34.4L98 54', SLATE, 1.1, '3 2') + box('water', 98, 14, 40, 40, 0, 2) + stroke('M106 9L143 19L133 59L94 47z', WARM, 1.6, '4 3')
    + stroke('M112 34h12M118 28v12', TEAL, 2) + good(118, 74);
};

export const PICTORIALS = { euvBridge, euvDenseDose, chuckParticle, chuckClean, overlayCurl, overlayPerField, overlayCd, lithoDefects, scannerFields, printSmaller, lithoGens, lithoLaws };
export { overlayCd, lithoDefects, scannerFields, printSmaller, lithoGens, lithoLaws };
