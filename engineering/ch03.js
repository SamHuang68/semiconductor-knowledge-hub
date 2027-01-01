import { renderEngineeringCard, bindEngineeringEvent, registerEngineeringCleanup, disposeEngineeringObject } from '../engineering-object-controls.js';
import { svgTextLines, TEXTS } from './shared.js';
import { box, shape, dot, oval, line, go, MAT, SLATE, TEAL, WARM, BLUE } from '../pictorials/scenes.js';

const n1 = v => +v.toFixed(1);
const label = (x, y, text, color = '#334155', attrs = '') => `<text x="${x}" y="${y}" fill="${color}" font-size="13" ${attrs}>${text}</text>`;
// 手機版的分行文字：行間空白會讓置中、靠右的行往旁邊偏一點，直排時拿掉（寬版維持原樣）
const phoneOnly = art => `<g class="phone-only">${art.replaceAll('</tspan> <tspan', '</tspan><tspan')}</g>`;
// 繞著直立軸旋轉的箭頭：弧線在軸前方經過，背後留空。cw 是從上往下看的順時針，所以前方往左
const spin = (cx, cy, rx, ry, cw, color = BLUE) => {
  const at = deg => [cx + rx * Math.cos(deg * Math.PI / 180), cy + ry * Math.sin(deg * Math.PI / 180)];
  const [x0, y0] = at(cw ? -48 : 228), [x1, y1] = at(cw ? 200 : -20), [tx, ty] = at(cw ? 222 : -42);
  const a = Math.atan2(ty - y1, tx - x1), p = (d, s) => `${n1(tx - d * Math.cos(a) + s * Math.sin(a))} ${n1(ty - d * Math.sin(a) - s * Math.cos(a))}`;
  return line(`M${n1(x0)} ${n1(y0)}A${rx} ${ry} 0 1 ${cw ? 1 : 0} ${n1(x1)} ${n1(y1)}`, color, 1.8) + `<path d="M${n1(tx)} ${n1(ty)}L${p(9, 4)}L${p(9, -4)}Z" fill="${color}"/>`;
};

// 金剛石線鋸的斜視圖：晶棒與兩支導輪的軸平行，往右上方退後；鋼線與軸垂直，在兩支導輪之間拉成線網。
// 深度 s 由 0（前端）到 1（後端），畫面位移為 (DX, DY)。晶棒由上往下壓進線網，線以下已切成一片一片。
// SAW_NARROW 是手機直排的 400 寬版：同一套畫法，晶棒、導輪與退後的距離都縮小
const SAW = { cx: 230, cy: 252, r: 88, wire: 274, left: 66, right: 394, roller: 38, DX: 120, DY: -70, slab: 1, nozzles: [104, 358] };
const SAW_NARROW = { cx: 155, cy: 190, r: 74, wire: 212, left: 38, right: 272, roller: 34, DX: 90, DY: -52, slab: 0.84, nozzles: [64, 258] };
const sawScene = ({ cx, cy, r, wire, left, right, roller, DX, DY, slab: k, nozzles }) => {
  const LEAN = Math.atan2(-DY, DX), NX = Math.sin(LEAN), NY = Math.cos(LEAN);
  const onAxis = (x, y, s) => [n1(x + DX * s), n1(y + DY * s)];
  const cylinder = (m, cx, cy, r) => {
    const p = (k, s) => onAxis(cx + k * r * NX, cy + k * r * NY, s).join(' ');
    return shape(m, `M${p(-1, 0)}L${p(-1, 1)}A${r} ${r} 0 0 1 ${p(1, 1)}L${p(1, 0)}Z`) + dot(m, cx, cy, r);
  };
  // 圓柱右側看得見的一段圓弧：從角度 from 到輪廓線
  const rim = (cx, cy, r, from, s, color, width) => line(`M${onAxis(cx + r * Math.cos(from), cy + r * Math.sin(from), s).join(' ')}A${r} ${r} 0 0 1 ${onAxis(cx + r * NX, cy + r * NY, s).join(' ')}`, color, width);
  const axisY = wire + roller;
  const cuts = Array.from({ length: 19 }, (_, i) => 0.05 + i * 0.05);
  const enter = Math.asin((wire - cy) / r), exitX = cx + r * Math.cos(enter);
  const strand = (x0, x1, s, color = BLUE, width = 1.1) => line(`M${onAxis(x0, wire, s).join(' ')}L${onAxis(x1, wire, s).join(' ')}`, color, width);
  // 線上的磨粒記號：跟著線來回移動，看得出是往復切割
  const marks = x => `<g class="anim-saw-wire">${cuts.map(s => strand(x, x + 12, s, '#ffffff', 1.1)).join('')}</g>`;
  const top = cy - r, half = 34 * k, flat = cy - Math.sqrt(r * r - half * half);
  const slab = (m, x, y, w, h, hem) => {
    const [bx, by] = onAxis(x, y, 1), [ex] = onAxis(x + w, y, 1);
    return shape(m, `M${x} ${y}L${bx} ${by}H${ex}L${x + w} ${y}Z`) + shape(m, `M${x + w} ${y}L${ex} ${by}V${n1(by + h)}L${x + w} ${n1(y + h)}Z`) + shape(m, `M${x} ${y}H${x + w}V${n1(y + h)}${hem || `H${x}`}Z`);
  };
  const drop = (x, y) => `<path d="M${x} ${y - 5}q4 5 0 8q-4 -3 0 -8Z" fill="${MAT.water[0]}" stroke="${MAT.water[1]}" stroke-width="1"/>`;
  const nozzle = (x, y) => shape('steel', `M${x - 4} ${y - 30}h8v18l4 6h-16l4 -6Z`) + drop(x - 3, y + 4) + drop(x + 4, y + 13) + drop(x - 1, y + 23);
  return cylinder('steel', left, axisY, roller) + cuts.map(s => rim(left, axisY, roller, -1.2, s, '#94a3b8', 0.9)).join('') + dot('w', left, axisY, 9)
    + cuts.map(s => strand(left, exitX, s)).join('') + marks(left + 28)
    + cylinder('si', cx, cy, r) + cuts.map(s => rim(cx, cy, r, enter, s, '#1e293b', 1.1)).join('')
    + slab('low', cx - half, top - 14, half * 2, flat - top + 14, `A${r} ${r} 0 0 0 ${cx - half} ${n1(flat)}`) + slab('steel', cx - 62 * k, top - 28, 124 * k, 14)
    + cylinder('steel', right, axisY, roller) + dot('w', right, axisY, 9)
    + cuts.map(s => strand(exitX, right, s) + rim(right, axisY, roller, -Math.PI / 2, s, BLUE, 1.1)).join('') + marks(exitX + 34)
    + nozzles.map(x => nozzle(x, wire - 38)).join('');
};

// 長晶爐剖面。narrow：手機直排用的 400 寬版，爐體與坩堝收窄、晶棒拉長，晶棒的名稱寫在晶棒上，缺陷區仍在生長界面上方
function czFurnace(tx, { regime, pullSpeed, tempGrad }, narrow = false) {
  const c = narrow ? 200 : 400, [N, D, B] = narrow ? [18, 86, 70] : [0, 0, 0]; // 下移量：N 夾頭與細頸、D 液面、B 坩堝底
  const W = d => narrow ? d >= 133 ? d - 38 : n1(d * 0.72) : d; // 坩堝半寬，壁厚不變
  const TL = (x, y, text, color, attrs, gap = 16) => label(x, y, svgTextLines(text, x, y, gap), color, attrs);
  // 晶棒縱剖面裡的缺陷：空位聚成八面體微孔、自間隙聚成差排環、兩者相抵則是低風險區
  const regimeInk = { pure: '#0f766e', vacancy: '#9a3412', interstitial: '#9a3412' }[regime];
  const spots = Array.from({ length: 16 }, (_, i) => [c - 52 + (i % 4) * 33 + (Math.floor(i / 4) % 2) * 12 - 3, D + 152 + Math.floor(i / 4) * 17 + (i % 3) * 2]);
  const defects = regime === 'pure'
    ? `<rect x="${c - 56}" y="${D + 147}" width="112" height="60" rx="3" fill="#ccfbf1" fill-opacity="0.7" stroke="#0f766e" stroke-width="1.4" stroke-dasharray="5 3"/>`
    : spots.map(([x, y]) => regime === 'vacancy'
      ? `<path d="M${x} ${y - 5}l5 5l-5 5l-5 -5Z" fill="#ffffff" stroke="#c2410c" stroke-width="1.5"/>`
      : `<ellipse cx="${x}" cy="${y}" rx="8" ry="3.6" transform="rotate(-24 ${x} ${y})" fill="none" stroke="#c2410c" stroke-width="1.8"/>`).join('');
  const defectLabel = narrow
    ? regime === 'pure' ? tx("低缺陷風險\n教學區間", "Low-\ndefect-risk\nteaching\nregime") : regime === 'vacancy' ? tx("COP／\nD-defect\n聚集示意", "COP /\nD-defect\nschematic") : tx("自間隙\n缺陷環示意", "Interstitial\nloops\nschematic")
    : regime === 'pure' ? tx("低缺陷風險教學區間", "Low-defect-risk\nteaching regime") : regime === 'vacancy' ? tx("COP／D-defect 聚集示意", "COP / D-defect\nschematic") : tx("自間隙缺陷環示意", "Interstitial loops\nschematic");
  const rows = defectLabel.split('\n').length;
  // 線圈與加熱器：兩側各一，直書的名稱朝中間
  const K = narrow ? { x: [2, 364], y: 288, w: 34, h: 150, dot: [26, 8], first: 13, step: 15.5, r: 4.8, ink: [11, 23] } : { x: [56, 688], y: 170, w: 56, h: 160, dot: [45, 11], first: 14, step: 16.5, r: 5.5, ink: [20, 36] };
  const coil = i => `<g transform="translate(${K.x[i]} ${K.y})">${box(['#eff6ff', '#075985'], 0, 0, K.w, K.h, 5)}${Array.from({ length: 9 }, (_, j) => dot('cu', K.dot[i], K.first + j * K.step, K.r)).join('')}${label(K.ink[i], K.h / 2, tx("MCZ 磁場線圈", "MCZ field coil"), '#075985', `text-anchor="middle" dominant-baseline="central" transform="rotate(${i ? 90 : -90} ${K.ink[i]} ${K.h / 2})"`)}</g>`;
  const H = narrow ? { w: 22, h: 114, heat: [20, 56, 92], off: 24 } : { w: 24, h: 130, heat: [22, 66, 110], off: 29 };
  const heater = (x, side) => `<g transform="translate(${x} ${214 + D})">${box(['#c2410c', '#7c2d12'], 0, 0, H.w, H.h, 3)}${label(H.w / 2, H.h / 2, tx("石墨加熱器", "Graphite heater"), '#ffffff', `data-ink="light" font-weight="700" text-anchor="middle" dominant-baseline="central" transform="rotate(${side > 0 ? -90 : 90} ${H.w / 2} ${H.h / 2})"`)}</g><g class="anim-heat">${H.heat.map(y => line(`M${x + (side > 0 ? H.off : H.w - H.off)} ${214 + D + y}q${side * 3} -5 ${side * 6} 0t${side * 6} 0`, WARM, 1.8)).join('')}</g>`;
  const pull = 12 + pullSpeed * 17; // 提拉箭頭的長度跟著 V 走
  const [wx, wy, ww, wh] = narrow ? [40, 38, 320, 438] : [126, 14, 548, 392], bold = 'font-weight="700"', right = `text-anchor="end" ${bold}`, mid = 'text-anchor="middle"';
  const corner = tx('CZ 長晶爐真空腔體 ·\nAr 吹掃 10–30 Torr ·\nVoronkov 準則', 'CZ FURNACE VACUUM CHAMBER ·\nAr PURGE 10-30 Torr ·\nVORONKOV CRITERION');
  // 標籤在晶棒外側，以短引線指向；窄版的晶棒名稱直接寫在晶棒上段
  const names = narrow
    ? TL(c - 44, 84, `${tx("提拉 V", "Pull V")} =\n${pullSpeed.toFixed(2)} mm/min\nG = ${tempGrad.toFixed(1)} °C/mm`, regimeInk, right, 17)
      + line(`M${c - 60} 263H${c - 74}`, regimeInk, 1.1) + TL(c - 78, rows > 3 ? 234 : 275 - rows * 8, defectLabel, regimeInk, right)
      + line(`M${c + 5} 114H${c + 26}`, SLATE, 1.1) + TL(c + 30, tx(110, 98), tx("Dash 細頸\n（減少差排）", "Dash necking\n(dislocation\nreduction)"), '#075985')
      + TL(c, 173, tx("300 mm CZ\n晶棒示意", "300 mm CZ\ningot schematic"), '#0f172a', `${bold} ${mid}`) + TL(c, 206, tx("<100> 晶向 ·\n逆時針旋轉 ↺", "<100> orientation ·\nrotation ↺"), '#334155', mid)
      + line(`M${c + 82} 278V304`, WARM, 1.1) + dot(['#c2410c', ''], c + 82, 305, 2.4) + TL(c + 73, tx(256, 240), tx("熔湯彎月面\n（生長界面）", "Meniscus\n(growth\ninterface)"), '#9a3412')
    : TL(352, 98, `${tx("提拉 V", "Pull V")} = ${pullSpeed.toFixed(2)} mm/min\nG = ${tempGrad.toFixed(1)} °C/mm`, regimeInk, right, 17)
      + line('M340 172H316', regimeInk, 1.1) + TL(312, rows > 1 ? 168 : 176, defectLabel, regimeInk, right)
      + line('M405 104H470', SLATE, 1.1) + TL(476, tx(108, 100), tx("Dash 細頸（減少差排）", "Dash necking\n(dislocation reduction)"), '#075985')
      + line('M467 145H480', SLATE, 1.1) + label(486, 141, tx("300 mm CZ 晶棒示意", "300 mm CZ ingot schematic"), '#0f172a', bold) + label(486, 158, tx("&lt;100&gt; 晶向 · 逆時針旋轉 ↺", "&lt;100&gt; orientation · rotation ↺"), '#334155')
      + line('M492 178H482V218', WARM, 1.1) + dot(['#c2410c', ''], 482, 219, 2.4) + TL(496, 182, tx("熔湯彎月面\n（生長界面）", "Meniscus\n(growth interface)"), '#9a3412');
  // 內壁右半圈：從右側杯底接到左側，熔湯、石英坩堝共用
  const bowl = `V${288 + B}C${c + W(133)} ${326 + B} ${c + W(86)} ${341 + B} ${c} ${341 + B}C${c - W(86)} ${341 + B} ${c - W(133)} ${326 + B} ${c - W(133)} ${288 + B}`;
  return `
          <!-- 爐體剖面：雙層水冷爐壁 -->
          ${box(['#ffffff', '#475569'], wx, wy, ww, wh, 16, 2)}${box(['none', '#94a3b8'], wx + 7, wy + 7, ww - 14, wh - 14, 11, 1)}
          ${narrow ? TL(40, tx(30, 14), corner.replace('\n', ' ').replace('\n', tx(' ', '\n')), '#475569') : TL(148, 44, corner, '#475569', '', 17)}

          <!-- 外圍超導磁體線圈（MCZ）：磁場抑制熔湯對流 -->
          ${coil(0)}${coil(1)}

          <!-- 兩側石墨電阻加熱器與往坩堝的熱 -->
          ${heater(narrow ? 49 : 204, 1)}${heater(narrow ? 329 : 572, -1)}

          <!-- 坩堝剖面：外層石墨托杯、內層石英坩堝，下方支持軸 -->
          ${box('steel', c - 6, 350 + B, 12, 48)}
          ${shape('gate', `M${c - W(150)} ${214 + D}V${292 + B}C${c - W(150)} ${340 + B} ${c - W(94)} ${358 + B} ${c} ${358 + B}C${c + W(94)} ${358 + B} ${c + W(150)} ${340 + B} ${c + W(150)} ${292 + B}V${214 + D}H${c + W(143)}V${290 + B}C${c + W(143)} ${334 + B} ${c + W(92)} ${351 + B} ${c} ${351 + B}C${c - W(92)} ${351 + B} ${c - W(143)} ${334 + B} ${c - W(143)} ${290 + B}V${214 + D}Z`)}
          ${shape('glass', `M${c - W(143)} ${206 + D}V${290 + B}C${c - W(143)} ${334 + B} ${c - W(92)} ${351 + B} ${c} ${351 + B}C${c + W(92)} ${351 + B} ${c + W(143)} ${334 + B} ${c + W(143)} ${290 + B}V${206 + D}H${c + W(133)}${bowl}V${206 + D}Z`)}
          <!-- 熔湯剖面：液面在晶棒邊緣往上彎成彎月面，接到底部的生長界面 -->
          ${shape('hot', `M${c - W(133)} ${224 + D}H${c - 88}Q${c - 71} ${223 + D} ${c - 66} ${214 + D}Q${c} ${222 + D} ${c + 66} ${214 + D}Q${c + 71} ${223 + D} ${c + 88} ${224 + D}H${c + W(133)}${bowl}Z`)}
          ${spin(c, 378 + B, narrow ? 24 : 26, 8, true)}
          ${narrow ? TL(c + 29, 447, tx("坩堝順轉 ↻\n（5–15 RPM 示例）", "Crucible ↻\n(5–15 RPM example)"), '#075985') : label(436, 384, tx("坩堝順轉 ↻（5–15 RPM 示例）", "Crucible ↻ (5–15 RPM example)"), '#075985')}

          <!-- 頂部提拉纜繩、夾頭、籽晶與單晶晶棒：只有底部的生長界面接觸熔湯 -->
          ${line(`M${c} ${wy + 7}V${72 + N}`, '#475569', 3)}${box('gate', c - 11, 70 + N, 22, 11, 2)}
          ${shape('si', `M${c - 5} ${81 + N}H${c + 5}V${94 + N}C${c + 5} ${98 + N} ${c + 3} ${100 + N} ${c + 3} ${104 + N}V${112 + N}L${c + 66} ${142 + N}V${214 + D}Q${c} ${222 + D} ${c - 66} ${214 + D}V${142 + N}L${c - 3} ${112 + N}V${104 + N}C${c - 3} ${100 + N} ${c - 5} ${98 + N} ${c - 5} ${94 + N}Z`)}
          ${defects}
          ${spin(c, 50 + N, 24, 8, false)}
          ${go(c - 34, 106 + N, c - 34, n1(106 + N - pull), TEAL, 2.4)}
          ${names}`;
}

// 線鋸切片：整體斜視圖加放大剖面。narrow：手機直排版，放大剖面移到下方並放大
function wireSaw(tx, narrow = false) {
  const g = narrow ? SAW_NARROW : SAW, left = 'font-weight="700"', mid = 'text-anchor="middle"', wrap = narrow ? '\n' : '', gap = narrow ? '\n' : ' ';
  const TL = (x, y, text, color, attrs) => label(x, y, svgTextLines(text, x, y, 16), color, attrs);
  // 放大圖按比例：晶圓 99 對切縫 14，約等於 775 µm 對 110 µm；k 是放大圖的倍率，(X, Y) 是左切縫頂端
  const [k, X, Y, x0, x1, py, ph, top] = narrow ? [1.6, 99, 442, 14, 386, 354, 282, 392] : [1, 611, 122, 574, 770, 24, 372, 64];
  const kerf = 14 * k, wafer = 99 * k, X2 = X + kerf + wafer, end = narrow ? 560 : 312, C = X + kerf + wafer / 2, px = narrow ? 2 : 564, pw = narrow ? 396 : 216, foot = narrow ? 6 : 0;
  const spot = narrow ? [232, 212] : [357, 273];
  return `
          <!-- 整體：晶棒往下壓進兩支導輪之間的線網 -->
          ${narrow ? '' : line('M350 266L564 62M362 282L564 300', '#94a3b8', 1, '4 3')}
          ${sawScene(g)}${dot(['none', '#0f172a'], ...spot, 10, 1.6)}${narrow ? line(`M232 222V${py}`, '#64748b', 1.2, '4 3') : ''}
          ${narrow ? go(208, 12, 208, 58, TEAL, 2.6) : go(292, 40, 292, 92, TEAL, 2.6)}
          ${TL(narrow ? 196 : 280, narrow ? 13 : 62, tx(`垂直進給 ↓${wrap}（約 0.5 mm/min 示例）`, `Feed ↓${gap}(~0.5 mm/min example)`), '#0f766e', `text-anchor="end" ${left}`)}
          ${label(g.cx, g.cy - 16, tx("300 mm 單晶矽晶棒", "300 mm silicon ingot"), '#0f172a', `${mid} ${left}`)}
          ${label(narrow ? 6 : 270, narrow ? 304 : 384, tx("⇄ 金剛石線鋸（40 m/s 示例）", "⇄ Diamond wire (40 m/s example)"), '#075985', narrow ? left : `${mid} ${left}`)}
          ${TL(narrow ? 6 : 270, narrow ? 322 : 402, tx(`金剛石磨粒${wrap}（8–12 µm 示例）＋冷卻液`, `Diamond abrasive${gap}(8–12 µm example) + coolant`), '#334155', narrow ? '' : mid)}

          <!-- 放大：晶棒往下走，線在切縫頂端往上切，下方已是一片一片的晶圓 -->
          <rect x="${px}" y="${py}" width="${pw}" height="${ph}" rx="6" fill="#ffffff" stroke="#94a3b8" stroke-width="1.2"/>
          ${label(px + pw / 2, py + 24, tx("一次切出 400+ 片（示例）", "400+ wafers per pass (example)"), '#0f172a', `${mid} ${left}`)}
          ${shape(['#c7d2dc', ''], `M${x0} ${top}H${x1}V${end}H${X2 + kerf}V${Y}H${X2}V${end}H${X + kerf}V${Y}H${X}V${end}H${x0}Z`)}${line(`M${x0} ${end}H${X}V${Y}M${X + kerf} ${Y}V${end}H${X2}V${Y}M${X2 + kerf} ${Y}V${end}H${x1}M${x0} ${top}H${x1}`, '#475569', 1.4)}
          ${[X, X2].map(x => dot('w', x + kerf / 2, Y, 6 * k) + Array.from({ length: 14 }, (_, i) => dot(['#fde68a', '#92400e'], x + kerf / 2 + 6.6 * k * Math.cos(i * 0.449), Y + 6.6 * k * Math.sin(i * 0.449), 1.1 * k, 0.5)).join('')).join('')}
          ${go(C, top + 8, C, top + 40, TEAL, 2.6)}
          ${line(`M${X + kerf} ${end + 16}H${X2}M${X + kerf} ${end + 10}v12M${X2} ${end + 10}v12`, '#0f172a', 1.3)}${line(`M${X2 + kerf} ${end + 10}v12M${X2} ${end + 16}h${kerf}`, '#c2410c', 1.3)}
          ${line(`M${X + kerf / 2} ${end + 10}V${end + 62}H${X + kerf / 2 + 6 + foot}`, '#c2410c', 1.2)}${line(`M${X} ${end + 10}v12M${X + kerf} ${end + 16}h-${kerf}`, '#c2410c', 1.3)}
          <text fill="#0f172a" font-size="13" font-weight="700"><tspan x="${X + kerf + 3 + foot}" y="${end + 35}">${tx("成品厚度約 775 µm", "Final thickness ~775 µm")}</tspan> <tspan x="${X + kerf + 3 + foot}" y="${end + 50}" font-weight="500">${tx("（切片時更厚）", "(thicker as sawn)")}</tspan> <tspan x="${X + kerf + 3 + foot}" y="${end + 67}" fill="#9a3412">${tx("切縫約 110 µm（示例）", "kerf ~110 µm (example)")}</tspan></text>`;
}

export function renderIngotWaferObject(container, lang = 'zh') {
  const t = TEXTS[lang] || TEXTS.zh;
  const tx = (zh, en) => lang === 'en' ? en : zh;
  let activeTab = 'cz'; // 'cz' | 'saw' | 'polish'
  let pullSpeed = 1.20; // 0.40 ~ 2.20 mm/min
  let tempGrad = 9.0;   // 4.0 ~ 16.0 °C/mm

  function update() {
    let controlsHtml = '';
    let viewportHtml = '';
    let dashboardHtml = '';
    let footerNote = '';

    // Voronkov Criterion 計算: xi = V / G (mm²/(min·K))
    const xi = pullSpeed / tempGrad;
    const xiCrit = 0.134; // 臨界中性線
    let regime = 'pure';
    let regimeColor = '#10b981';
    let regimeLabel = t.ch03_regime_pure;
    let impactLabel = t.ch03_impact_pure;

    if (xi > 0.145) {
      regime = 'vacancy';
      regimeColor = '#ef4444';
      regimeLabel = t.ch03_regime_vacancy;
      impactLabel = t.ch03_impact_vacancy;
    } else if (xi < 0.125) {
      regime = 'interstitial';
      regimeColor = '#f59e0b';
      regimeLabel = t.ch03_regime_interstitial;
      impactLabel = t.ch03_impact_interstitial;
    }

    if (activeTab === 'cz') {
      controlsHtml = `
        <div class="eng-obj-slider-panel">
          <div class="eng-obj-slider-item">
            <label for="ch03PullSlider">${t.ch03_pull_slider}</label>
            <input type="range" class="eng-obj-range-input" id="ch03PullSlider" min="0.40" max="2.20" step="0.05" value="${pullSpeed.toFixed(2)}">
            <span class="eng-obj-slider-val">${pullSpeed.toFixed(2)} mm/min</span>
          </div>
          <div class="eng-obj-slider-item">
            <label for="ch03GradSlider">${t.ch03_grad_slider}</label>
            <input type="range" class="eng-obj-range-input" id="ch03GradSlider" min="4.0" max="16.0" step="0.5" value="${tempGrad.toFixed(1)}">
            <span class="eng-obj-slider-val">${tempGrad.toFixed(1)} °C/mm</span>
          </div>
          <div style="margin-left: auto; display: flex; align-items: center; gap: 8px;">
            <span style="font-size: 13px; color: #94a3b8; font-variant-numeric: tabular-nums;">(V/G) = <strong style="color: ${regimeColor}; font-size: 13px;">${xi.toFixed(3)}</strong></span>
            <span style="font-size: 13px; padding: 2px 8px; border-radius: 4px; background: var(--ds-surface); border: 1px solid ${regimeColor}; color: ${regimeColor}; font-weight: 700;">
              ${regime === 'pure' ? tx("低風險示例區間", "LOW-RISK EXAMPLE") : (regime === 'vacancy' ? tx("空位主導示例", "VACANCY-RICH EXAMPLE") : tx("自間隙主導示例", "INTERSTITIAL-RICH EXAMPLE"))}
            </span>
          </div>
        </div>
      `;

      const state = { regime, pullSpeed, tempGrad };
      viewportHtml = `
        <svg viewBox="0 0 800 420" xmlns="http://www.w3.org/2000/svg" data-phone="${tx('0 16 400 464', '0 0 400 480')}" role="img" aria-label="${tx('柴氏單晶拉晶爐與 Voronkov 準則示意', 'Czochralski Crystal Pulling Furnace with Voronkov Criterion Physics')}">
          <g class="wide-only">${czFurnace(tx, state)}</g>${phoneOnly(czFurnace(tx, state, true))}
        </svg>
      `;

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch03_voronkov_ratio}</div>
          <div class="eng-obj-metric-value" style="color: ${regimeColor};">${xi.toFixed(3)} mm²/(min·K)</div>
          <div class="eng-obj-metric-note">${t.ch03_crit_baseline}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch03_defect_regime}</div>
          <div class="eng-obj-metric-value" style="font-size: 15px; color: ${regimeColor};">${regimeLabel}</div>
          <div class="eng-obj-metric-note">${regime === 'pure' ? tx("模型區間不等於零缺陷保證；需搭配熱場與冷卻條件", "The model regime is not a zero-defect guarantee; thermal field and cooling also matter") : (regime === 'vacancy' ? tx("空位聚集可能形成微孔，取決於冷卻與雜質條件", "Vacancy clusters may form voids, depending on cooling and impurities") : tx("自間隙原子聚集可能形成缺陷環", "Self-interstitial clustering may form defect loops"))}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch03_yield_impact}</div>
          <div class="eng-obj-metric-value" style="font-size: 15px; color: ${regime === 'pure' ? 'var(--semi-teal)' : '#f87171'};">${regime === 'pure' ? tx("低缺陷風險示例", "Low-defect-risk example") : (regime === 'vacancy' ? tx("可能影響氧化層完整性", "Possible oxide-integrity risk") : tx("可能增加接面漏電", "Possible junction-leakage risk"))}</div>
          <div class="eng-obj-metric-note">${impactLabel}</div>
        </div>
      `;

      footerNote = t.ch03_cz_desc;
    } else if (activeTab === 'saw') {
      viewportHtml = `
        <svg viewBox="0 0 800 420" xmlns="http://www.w3.org/2000/svg" data-phone="0 0 400 640" role="img" aria-label="${tx('金剛石線鋸切片流程示意', 'Diamond Wire Sawing Ingot into Wafers')}">
          <g class="wide-only">${wireSaw(tx)}</g>${phoneOnly(wireSaw(tx, true))}
        </svg>
      `;

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch03_metric_thick}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">775 ± 20 µm</div>
          <div class="eng-obj-metric-note">${tx("300 mm 晶圓示例；公差須依供應商與採購規格確認", "300 mm wafer example; confirm tolerance in the supplier and purchase specification")}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${tx("切縫損耗示例", "Example kerf loss")}</div>
          <div class="eng-obj-metric-value">~ 110 µm</div>
          <div class="eng-obj-metric-note">${tx("切縫依線徑、磨粒與切割條件而變", "Kerf depends on wire diameter, abrasive and sawing conditions")}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${tx("翹曲量示例（Warp／Bow）", "Example deformation (warp / bow)")}</div>
          <div class="eng-obj-metric-value">&lt; 25 µm</div>
          <div class="eng-obj-metric-note">${tx("Warp 與 Bow 為不同量測；此值不是兩者的通用規格", "Warp and bow are different measurements; this is not a universal limit for either")}</div>
        </div>
      `;

      footerNote = t.ch03_saw_desc;
    } else if (activeTab === 'polish') {
      // 倒角剖面按比例：厚 100 對應 775 µm，倒角半徑 32 約等於 250 µm
      const T = 100, R = 32, edge = 250, top = 236;
      const nose = (x, r) => `L${x - r} ${top}A${r} ${r} 0 0 1 ${x} ${top + r}V${top + T - r}A${r} ${r} 0 0 1 ${x - r} ${top + T}`;
      const wheelM = MAT.gate, padM = ['#efe6d8', '#7c6a4d'];
      // 雙面拋光的一片載具：齒輪外緣，中間放一片晶圓
      const carrier = (cx, cy) => `<ellipse cx="${cx}" cy="${cy}" rx="43" ry="11.5" fill="#dbe4ee" stroke="#475569" stroke-width="3" stroke-dasharray="2.4 2"/>${oval(['#dbe4ee', ''], cx, cy, 42, 10.8)}${oval('si', cx, cy, 31, 7.8)}<ellipse cx="${cx - 7}" cy="${cy - 1.6}" rx="15" ry="3" fill="#ffffff" opacity="0.7"/>`;
      const platter = (m, cx, cy, rx, ry, h) => shape(m, `M${cx - rx} ${cy}V${cy + h}A${rx} ${ry} 0 0 0 ${cx + rx} ${cy + h}V${cy}Z`) + oval(m, cx, cy, rx, ry);
      const rough = (x, w) => { let seed = 7, d = ''; for (let i = 0; i <= w; i += 6) { seed = (seed * 16807) % 2147483647; d += `L${x + i} ${n1(350 + (seed / 2147483647) * 13)}`; } return d; };
      viewportHtml = `
        <svg viewBox="0 0 800 420" xmlns="http://www.w3.org/2000/svg" data-phone="16 16 374 388; 410 16 374 388" role="img" aria-label="${tx('晶圓邊緣倒角與雙面拋光示意', 'Wafer Bevel Grinding and Double-Side Polishing')}">
          <!-- 左：晶圓邊緣壓進有凹槽的砂輪 -->
          <rect x="16" y="16" width="374" height="388" rx="8" fill="#ffffff" stroke="#94a3b8" stroke-width="1.2"/>
          ${label(203, 42, tx("晶圓邊緣倒角研磨", "Wafer edge beveling"), '#0f172a', 'text-anchor="middle" font-weight="700"')}
          ${label(203, 60, tx("修整尖角 · 降低碎邊風險", "Round sharp edges · reduce chipping risk"), '#334155', 'text-anchor="middle"')}
          <!-- 全貌：晶圓在吸盤上慢轉，砂輪從側面磨邊 -->
          ${line('M230 116L36 214M254 116L374 214', '#94a3b8', 1, '4 3')}
          ${box('steel', 122, 124, 16, 40)}${platter('steel', 130, 116, 42, 10, 8)}${platter('si', 130, 108, 108, 26, 4)}<ellipse cx="108" cy="102" rx="52" ry="9" fill="#ffffff" opacity="0.5"/>
          ${spin(130, 108, 58, 13, true)}
          ${box('steel', 272, 78, 12, 22)}${shape(wheelM, 'M242 96A36 9 0 0 1 314 96V104L306 109L314 114V122A36 9 0 0 1 242 122V114L250 109L242 104Z')}${oval(wheelM, 278, 96, 36, 9)}${spin(278, 92, 21, 6, false)}
          <!-- 放大：同一處的剖面 -->
          ${dot(['none', '#0f172a'], 242, 110, 13, 1.6)}
          ${box(['#ffffff', '#94a3b8'], 28, 214, 350, 178, 5)}
          ${shape(wheelM, `M${edge + 4 - R - 6} 222H370V384H${edge + 4 - R - 6}V${top + T + 4}H${edge + 4 - R}A${R} ${R} 0 0 0 ${edge + 4} ${top + T + 4 - R}V${top - 4 + R}A${R} ${R} 0 0 0 ${edge + 4 - R} ${top - 4}H${edge + 4 - R - 6}Z`)}
          <!-- 溝壁上連續的磨料層，貼著晶圓的圓角 -->
          ${[['#92400e', 6.4], ['#fde68a', 5]].map(([c, w]) => `<path d="M${edge - R - 2} ${top - 2.5}H${edge - R}A${R + 2.5} ${R + 2.5} 0 0 1 ${edge + 2.5} ${top + R}V${top + T - R}A${R + 2.5} ${R + 2.5} 0 0 1 ${edge - R} ${top + T + 2.5}H${edge - R - 2}" fill="none" stroke="${c}" stroke-width="${w}"/>`).join('')}
          ${Array.from({ length: 23 }, (_, i) => { const a = -Math.PI / 2 + (i / 22) * Math.PI, sy = i < 11 ? top + R : i > 11 ? top + T - R : top + T / 2; return dot(['#fde68a', '#92400e'], edge - R + (R + 2.5) * Math.cos(a), sy + (R + 2.5) * Math.sin(a), 1.4, 0.6); }).join('')}
          ${shape('si', `M36 ${top}${nose(edge, R)}H36Z`)}
          ${line(`M${edge - R} ${top}H${edge}V${top + R}M${edge - R} ${top + T}H${edge}V${top + T - R}`, WARM, 1.8, '4 3')}
          ${line(`M${edge - R} ${top + R}L${n1(edge - R + R * 0.7071)} ${n1(top + R - R * 0.7071)}`, TEAL, 1.6)}${dot([TEAL, ''], edge - R, top + R, 2.6)}
          ${line(`M${edge} ${top}L276 246H282`, WARM, 1.1)}
          ${box(['#ffffff', ''], 281, tx(235, 235), tx(68, 87), tx(38, 54), 3)}
          ${label(286, 250, svgTextLines(tx("尖角：\n應力集中", "Sharp edge:\nstress\nconcentration"), 286, 250, 16), '#9a3412')}
          ${label(44, top + 46, tx("圓弧倒角示意", "Rounded-edge schematic"), '#115e59', 'font-weight="700"')}${label(44, top + 65, tx('倒角半徑 R ~ 250 µm', 'Bevel Radius R ~ 250 µm'), '#334155')}

          <!-- 右：晶圓放在行星載具裡，夾在上下兩片拋光墊之間 -->
          <rect x="410" y="16" width="374" height="388" rx="8" fill="#ffffff" stroke="#94a3b8" stroke-width="1.2"/>
          ${label(597, 42, tx("雙面化學機械拋光", "Double-side polishing (DSP)"), '#0f172a', 'text-anchor="middle" font-weight="700"')}
          ${label(597, 60, tx("行星輪夾持 · 兩面同時拋光", "Planetary carrier · both sides polished"), '#334155', 'text-anchor="middle"')}
          ${platter('steel', 560, 222, 138, 33, 30)}${platter(padM, 560, 215, 138, 33, 7)}
          ${[[560, 198], [491, 215], [629, 215], [560, 232]].map(([x, y]) => carrier(x, y)).join('')}
          <ellipse cx="560" cy="215" rx="24" ry="5.6" fill="#6e879c" stroke="#1e3a4f" stroke-width="2.6" stroke-dasharray="2.4 2"/>
          ${platter(padM, 560, 133, 138, 33, 7)}${platter('steel', 560, 103, 138, 33, 30)}
          ${go(496, 72, 496, 100, WARM, 2.4)}${go(624, 72, 624, 100, WARM, 2.4)}${spin(560, 104, 40, 10, true)}
          ${label(560, 157, tx("上拋光盤 ↓ 壓力", "Top plate ↓ pressure"), '#0f172a', 'text-anchor="middle" font-weight="700"')}
          ${label(560, 276, tx("下拋光盤 ↺ 旋轉", "Bottom plate ↺ rotation"), '#0f172a', 'text-anchor="middle" font-weight="700"')}
          ${line('M662 215H704', SLATE, 1.1)}${label(708, 212, svgTextLines(tx("矽晶圓\n（自轉＋\n公轉）", "Wafer\n(spin +\norbit)"), 708, 212, 16), '#075985', 'font-weight="700"')}
          <!-- 同一塊表面拋光前後 -->
          ${label(424, 316, svgTextLines(tx("拋光前示例：\nRa 約 1 µm", "Before: Ra ~1 µm\n(example)"), 424, 316, 17), '#9a3412')}${label(602, 316, svgTextLines(tx("拋光後目標示例：\nRa < 0.1 nm", "After: Ra < 0.1 nm\n(example target)"), 602, 316, 17), '#115e59', 'font-weight="700"')}
          ${shape(['#c7d2dc', ''], `M424 392${rough(424, 162)}L586 392Z`)}${line('M' + rough(424, 162).slice(1), WARM, 1.8)}
          ${box(['#c7d2dc', ''], 602, 356, 168, 36)}${line('M602 356H770', TEAL, 2.4)}
        </svg>
      `;

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch03_metric_roughness}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-teal);">${tx("&lt; 0.1 nm（示例目標）", "&lt; 0.1 nm (example target)")}</div>
          <div class="eng-obj-metric-note">${tx("粗糙度須附量測面積與頻寬；不能單獨證明微影景深合格", "Roughness needs a measurement area and bandwidth; it alone does not establish lithography focus compliance")}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${tx("平坦度示例（GBIR／SFQR）", "Example flatness (GBIR / SFQR)")}</div>
          <div class="eng-obj-metric-value">&lt; 0.05 µm</div>
          <div class="eng-obj-metric-note">${tx("GBIR 為全域、SFQR 為局部量；須分別指定量測定義與限值", "GBIR is global and SFQR is site-based; specify their measurement definitions and limits separately")}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${tx("邊緣輪廓示意", "Illustrative edge profile")}</div>
          <div class="eng-obj-metric-value">${tx("邊緣輪廓示意（規格另定）", "Edge profile (specification required)")}</div>
          <div class="eng-obj-metric-note">${tx("輪廓與量測規格須確認；倒角可降低處理時的碎邊風險", "Confirm the profile specification; beveling can reduce chipping during handling")}</div>
        </div>
      `;

      footerNote = t.ch03_polish_desc;
    }

    renderEngineeringCard(container, `
      <section class="eng-obj-card" aria-labelledby="engObjCh03Title">
        <header class="eng-obj-header">
          <div class="eng-obj-badge-row">
            <span class="eng-obj-badge">${t.badge_prefix} · CH 03</span>
            <span class="eng-obj-status">${t.live_sim}</span>
          </div>
          <h2 class="eng-obj-title" id="engObjCh03Title">${t.ch03_title}</h2>
          <p class="eng-obj-subtitle">${t.ch03_sub}</p>
        </header>

        <div class="eng-obj-controls">
          <div class="eng-obj-tab-group" role="group" aria-label="${tx('工程圖視圖', 'Engineering views')}">
            <button type="button" class="eng-obj-tab ${activeTab === 'cz' ? 'is-active' : ''}" data-tab="cz" aria-pressed="${activeTab === 'cz'}">${t.ch03_tab_cz}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'saw' ? 'is-active' : ''}" data-tab="saw" aria-pressed="${activeTab === 'saw'}">${t.ch03_tab_saw}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'polish' ? 'is-active' : ''}" data-tab="polish" aria-pressed="${activeTab === 'polish'}">${t.ch03_tab_polish}</button>
          </div>
          ${controlsHtml}
        </div>

        <div class="eng-obj-viewport">
          ${viewportHtml}
        </div>

        <div class="eng-obj-dashboard">
          ${dashboardHtml}
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Wafer Substrate Overview' : '晶圓基板概覽'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: var(--semi-teal);">${lang === 'en' ? 'CZ/Epi · SOI · SiC/GaN · Carrier' : 'CZ/Epi · SOI · SiC/GaN · 3D載片'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? '11N CZ/FZ Si, FD/RF/SiPh SOI, 4H-SiC/GaN WBG & 3D LTHC carrier wafers' : '11N CZ/FZ 單晶矽、FD/RF/SiPh SOI、4H-SiC/GaN 寬能隙與 3D 暫時鍵合載片'}</div>
          </div>
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Crystal-Growth Models' : '晶體生長模型'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #0284c7;">${lang === 'en' ? 'V/G ≈ 0.134 · Cs = k0·C0(1-fs)^(k0-1)' : 'V/G ≈ 0.134 · Cs = k0·C0(1-fs)^(k0-1)'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'Illustrative V/G setting, Scheil assumptions and application-specific TTV targets' : 'V/G 示例設定、Scheil 假設與依用途訂定的 TTV 目標'}</div>
          </div>
                  <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Failure Diagnostics & OCAP' : '現場異常診斷與防呆'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #d97706;">${lang === 'en' ? 'COP GOI · Slip Line · Backgrind SSD' : '結晶原生顆粒（COP）氧化層損傷 · 熱滑移線 · 背磨次表面裂紋'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'Investigates COP oxide damage, thermal slip and backgrind cracks; mitigation requires qualification' : '調查 COP 氧化層損傷、熱滑移及背磨裂紋；改善措施須經製程驗證'}</div>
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

    const pullSlider = container.querySelector('#ch03PullSlider');
    if (pullSlider) {
      bindEngineeringEvent(pullSlider, 'input', (e) => {
        pullSpeed = parseFloat(e.target.value);
        update();
      });
    }

    const gradSlider = container.querySelector('#ch03GradSlider');
    if (gradSlider) {
      bindEngineeringEvent(gradSlider, 'input', (e) => {
        tempGrad = parseFloat(e.target.value);
        update();
      });
    }
  }

  update();
}

/**
 * ══════════════════════════════════════════════════════════════════════════════
 * 10. Ch 09 RCA 濕式清洗化學反應、兆聲波與 Marangoni 乾燥模型 (Wet Clean & Megasonics)
 * ══════════════════════════════════════════════════════════════════════════════
 */
export { renderIngotWaferObject as render };
