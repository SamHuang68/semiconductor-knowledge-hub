// ch05 的段落實物示意圖繪製函式（自 pictorials.js 依章拆出，函式內容未改）；共用配色與工具在 pictorials/shared.js。
// 章節頁經 section-diagrams.js 的 loadSectionDiagrams 只載入本章這一檔。
import { box, shape, dot as disk, oval, line, go, good, disc, MAT, WARM, SLATE, VIOLET as ION } from './scenes.js';
import {
  INK,
  INK_2,
  MUTED,
  LINE,
  TEAL,
  TEAL_D,
  TEAL_L,
  BLUE,
  AMBER,
  AMBER_XL,
  RED,
  SI,
  LIGHT,
  tools,
  COPPER,
  PLASMA,
  VIOLET,
  GREEN,
  card,
  lawColumns
} from './shared.js';


// 標題框接到三欄的分支線只在橫排才有意義；手機直排時不畫，卡片上緣才不會留下短線頭（4.7.0）
const wideBranches = svg => svg.replace(/<path (d="M320 [^"]*" fill="none" stroke="#0f766e" stroke-width="1.3")/g, '<path class="wide-only" $1');

// 輔助製程用的膜（硬遮罩、蝕刻停止層）：底色仍是材料色，另外加斜線
const auxFilm = (x, y, w, h, [fill, stroke], step = 7) => {
  let d = '';
  for (let k = step / 2 - h; k < w; k += step) { const a = Math.max(0, k), b = Math.min(w, k + h); d += `M${(x + a).toFixed(1)} ${(y + h - (a - k)).toFixed(1)}L${(x + b).toFixed(1)} ${(y + h - (b - k)).toFixed(1)}`; }
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/><path d="${d}" stroke="${stroke}" stroke-width="1"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${stroke}" stroke-width="1.2"/>`;
};
// ch05 為什麼需要薄膜：主剖面只畫成品中仍存在的層；硬遮罩放在右上小圖（只在製程中使用），三類分組圖例（技術審查修正）
// 4.5.0：改用材料色（氧化矽淡藍、氮化矽綠、多晶矽粉紅、銅橘、鎢接觸灰藍），輔助製程的膜加斜線；硬遮罩小圖畫出離子被擋下、只切開露出的膜
// 4.7.0：標籤緊貼剖面，兩者合起來不到 344 單位，手機不用左右滑；硬遮罩小圖放大
function filmStack(spec, en, kit) {
  const { L, t, para } = tools(spec, en, kit);
  const X0 = 122, W = 222;
  let svg = box('si', X0, 226, W, 36) + box('ox', X0, 130, W, 96) + auxFilm(X0, 114, W, 16, MAT.nit) + box('ox', X0, 16, W, 98)
    // 多晶矽閘極與基板之間有一層很薄的閘極絕緣層（審查意見：原本直接貼在基板上）
    + box('ox', 200, 220, 72, 6, 0, 1) + box('poly', 206, 186, 60, 34) + box('w', 228, 82, 16, 104)
    + [[136, 40], [190, 92], [296, 34]].map(([x, w]) => box('cu', x, 36, w, 46)).join('');
  // 左側標籤欄：短引線接到各層，端點落在該層裡
  const tag = (y, key, toX, toY) => para(16, y, L(key), 100, 12, INK, 'start', 700).svg + line(`M${toX > 200 ? 88 : 104} ${toY}H${toX}`, MUTED, 1.1) + disk([INK_2, INK_2], toX, toY, 2.4, 0);
  svg += tag(63, 'metal', 146, 59) + tag(118, 'nitride', 134, 122) + para(16, 133, L('etchStop'), 100, 11, INK_2, 'start').svg + tag(168, 'oxide', 134, 164) + tag(207, 'poly', 216, 203);
  // 右上：硬遮罩小圖。離子打在遮罩上就停住，只有露出的地方往下切
  const cx = 368, cw = 256;
  svg += card(cx, 12, cw, 154, '#ffffff', LINE) + t(cx + cw / 2, 31, L('hardMask'), 12.5, INK, 'middle', 700) + para(cx + cw / 2, 47, L('helpPrecise'), 240, 11, INK_2).svg;
  const top = 58;
  svg += box('si', cx + 14, 146, cw - 28, 12) + [[14, 48], [94, 68], [194, 48]].map(([x, w]) => box('ox', cx + x, 114, w, 32) + auxFilm(cx + x, 100, w, 14, ['#ffffff', INK_2], 6)).join('')
    + [26, 48, 106, 128, 150, 206, 228].map(x => go(cx + x, top, cx + x, 98, ION, 1.6)).join('') + [70, 86, 170, 186].map(x => go(cx + x, top, cx + x, 143, ION, 1.9)).join('');
  // 圖例：絕緣、導電、輔助製程；一類有多種材料時，色塊並排
  let y = 188;
  [['insulate', 'insulateDoes', ['ox', 'nit']], ['conduct', 'conductDoes', ['cu', 'poly', 'w']], ['support', 'supportDoes', null]].forEach(([name, note, mats]) => {
    const head = para(cx + 44, y, L(name), 210, 12, INK, 'start', 700), body = para(cx + 44, y + head.height, L(note), 212, 11, INK_2, 'start');
    svg += (mats ? mats.map((m, k) => box(m, cx + 2 + (k * 33) / mats.length, y - 10, 33 / mats.length, 18, 0, 1)).join('') : auxFilm(cx + 2, y - 10, 33, 18, ['#ffffff', INK_2], 6)) + head.svg + body.svg;
    y += head.height + body.height + 7;
  });
  return { svg, height: Math.ceil(Math.max(268, y) + 4) };
}

// ch05 PVD：四個步驟畫在同一個真空腔體裡（4.5.0，取代流程方框，文字沿用原圖）。A 氬離子往上撞靶材；B 靶材原子像撞球一樣被撞出，
// 靶面留下缺口；C 原子直線飛向晶圓；D 在晶圓上一顆一顆堆成膜。離子用紫色圈加號，金屬原子用鋁灰
// 4.7.0：圈字母直接放在腔體裡那個離子或原子旁邊，說明前面重複同一個字母，不再拉長引線；手機上腔體是完整的一段
function pvdChamber(spec, en, kit) {
  const { L, para, mark } = tools(spec, en, kit);
  const x0 = 180, x1 = 460, step = 11.4, metal = ['#cbd5e1', '#475569'], ax0 = 223;
  const atom = (x, y) => disk(metal, x, y, 5.5, 1.1), ion = (x, y) => disk(['#ede9fe', ION], x, y, 7.2, 1.5) + line(`M${x - 3.6} ${y}h7.2M${x} ${y - 3.6}v7.2`, ION, 1.4);
  // 腔體與抽真空的出口
  let svg = shape('steel', `M${x0} 12H${x1}V246H484V266H${x1}V292H${x0}zM${x0 + 8} 20V284H${x1 - 8}V20z`).replace('stroke-linejoin', 'fill-rule="evenodd" stroke-linejoin') + go(464, 256, 498, 256, SLATE, 2)
    + box('dark', 214, 20, 212, 13) + oval(['#f5f3ff', '#c4b5fd'], 320, 124, 126, 24, 1);
  // 靶材：三排原子；撞擊處缺了幾顆
  const hole = (j, i) => (j === 2 && [6, 7, 8].includes(i)) || (j === 1 && i === 7);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 18; i++) if (!hole(j, i)) svg += atom(ax0 + i * step, 39 + j * step);
  // 直線飛行：從缺口出發，虛線是路徑
  const from = [306, 68], path = [[250, 0.62], [330, 0.38], [392, 0.72]], fy = 224;
  svg += path.map(([x]) => line(`M${from[0]} ${from[1]}L${x} ${fy - 6}`, MUTED, 1.2, '4 3')).join('');
  svg += ion(270, 128) + go(274, 118, 296, 76, ION, 2.6) + ion(222, 122) + ion(376, 130) + ion(416, 118) + [[222, 111], [376, 119], [416, 107]].map(([x, y]) => go(x, y, x, y - 20, ION, 1.8)).join('');
  svg += atom(324, 82) + path.map(([x, k]) => atom(from[0] + (x - from[0]) * k, from[1] + (fy - from[1]) * k)).join('') + go(318, 137, 324, 163, SLATE, 1.8) + go(372, 188, 382, 206, SLATE, 1.8) + go(268, 174, 259, 198, SLATE, 1.8);
  // 晶圓與底座，膜由原子堆成
  svg += box('steel', 240, 256, 160, 10, 2) + box('steel', 306, 266, 28, 18) + box('si', 216, 245, 208, 11);
  for (let i = 0; i < 18; i++) svg += atom(ax0 + i * step, 239);
  for (const i of [1, 2, 3, 6, 7, 8, 9, 12, 13, 14, 15]) svg += atom(ax0 + i * step, 227.6);
  svg += mark(201, 124, 'A') + mark(346, 84, 'B') + mark(388, 172, 'C') + mark(202, 232, 'D');
  // 說明：左右各兩段，字母與腔體裡的相同，高度對齊
  const label = (letter, right, y, name, note) => {
    const x = right ? 526 : 142, anchor = right ? 'start' : 'end', a = para(x, y + 4, L(name), 108, 13, INK, anchor, 700);
    return a.svg + (note ? para(x, y + 4 + a.height, L(note), 126, 11, INK_2, anchor).svg : '') + mark(right ? 510 : 158, y, letter);
  };
  svg += label('A', false, 110, 'ion', 'ionNote') + label('B', true, 80, 'knock', '') + label('C', true, 168, 'fly', '') + label('D', false, 222, 'build', 'buildNote');
  return { svg, height: 300 };
}

// ch05 熱氧化：左邊直立爐管（晶圓水平疊放，氧氣或水蒸氣擇一通入）；右邊乾式、濕式剖面，虛線是原本的矽表面，
// 氧化層虛線上方略厚於下方、新的矽介面低於原表面（技術審查修正；不標數字）
// 4.7.0：兩張卡片收窄到 160，手機可以並排，兩條虛線在同一個高度；卡片上半補上往下進入氧化層的氧氣（兩顆氧）與水蒸氣（一顆氧帶兩顆氫）
function thermalOxidation(spec, en, kit) {
  const { L, t, para, arrow } = tools(spec, en, kit);
  const cx = 124;
  let svg = para(cx, 18, L('gasIn'), 210, 11.5, INK, 'middle', 600).svg;
  svg += `<rect x="38" y="52" width="172" height="176" rx="10" fill="${AMBER_XL}" stroke="${AMBER}" stroke-width="1.3"/>`
    + Array.from({ length: 13 }, (_, i) => `<path d="M48 ${64 + i * 12} q-6 6 0 12 M200 ${64 + i * 12} q6 6 0 12" fill="none" stroke="${AMBER}" stroke-width="1.5"/>`).join('')
    + `<path d="M62 228 V92 a62 34 0 0 1 124 0 V228" fill="#ffffff" stroke="${MUTED}" stroke-width="1.4"/><path d="M84 90 V222 M164 90 V222" stroke="${MUTED}" stroke-width="1.8"/>`
    + Array.from({ length: 18 }, (_, i) => `<path d="M82 ${96 + i * 7} h84" stroke="${INK_2}" stroke-width="2"/>`).join('')
    + go(cx, 28, cx, 74, TEAL, 2.4);
  let y = 249;
  const name = para(cx, y, L('furnace'), 210, 12.5, INK, 'middle', 700); y += name.height;
  const batch = para(cx, y, L('batchTool'), 210, 11, INK_2); y += batch.height;
  const hundred = para(cx, y, L('hundred'), 210, 11, INK_2); y += hundred.height;
  svg += name.svg + batch.svg + hundred.svg;
  const leftBottom = y, OXY = ['#60a5fa', '#1d4ed8'];
  const o2 = (x, yy) => disk(OXY, x - 3.6, yy, 4.2, 1) + disk(OXY, x + 3.6, yy, 4.2, 1), h2o = (x, yy) => disk(['#ffffff', OXY[1]], x - 4.6, yy + 3.4, 2.4, 1) + disk(['#ffffff', OXY[1]], x + 4.6, yy + 3.4, 2.4, 1) + disk(OXY, x, yy, 4.4, 1);
  // 右：乾式與濕式的剖面；s0 是原本的矽表面，兩張卡同高
  const s0 = 150, pw = 160, sw = en ? 58 : 62;
  const panel = (x, title, gas, total, rate, trait, wet) => {
    const top = s0 - Math.round(total * 0.55), bottom = s0 + Math.round(total * 0.45), mid = x + 10 + sw / 2;
    let out = `<rect x="${x}" y="12" width="${pw}" height="0" rx="8" fill="#ffffff" stroke="${LINE}"/>` + t(x + pw / 2, 32, L(title), 13, INK, 'middle', 700) + t(x + pw / 2, 49, L(gas), 11, INK_2);
    out += box('si', x + 10, bottom, sw, 208 - bottom) + box('ox', x + 10, top, sw, bottom - top)
      + (wet ? [[20, 68], [41, 62], [62, 68]] : [[29, 68], [53, 62]]).map(([d, yy]) => (wet ? h2o : o2)(x + d, yy) + go(x + d, yy + 10, x + d, top - 3, OXY[1], 1.6)).join('')
      + `<path d="M${x + 4} ${s0} h${sw + 12}" stroke="${INK}" stroke-width="1.3" stroke-dasharray="5 3"/><path d="M${x + 10} ${bottom} h${sw}" stroke="${TEAL}" stroke-width="2.6"/>` + t(mid, 202, L('silicon'), 11, INK);
    if (wet) out += para(mid, en ? top + 14 : top + 19, L('sio2'), 60, 11, TEAL_D, 'middle', 600).svg + `<path d="M${x + sw + 13} ${s0} h5 v${bottom - s0} h-5" fill="none" stroke="${TEAL}" stroke-width="1.5"/>` + para(x + sw + 21, s0 + (en ? 5 : 12), L('consumed'), pw - sw - 22, 11, TEAL, 'start', 600).svg;
    // 乾式太薄，「二氧化矽」用引線標在右側
    else out += `<path d="M${x + sw + 10} ${s0 - 6} h8" stroke="${MUTED}"/>` + para(x + sw + 21, s0 - (en ? 9 : 2), L('sio2'), 60, 11, TEAL, 'start', 600).svg;
    let ty = 229;
    const r = para(x + pw / 2, ty, L(rate), pw - 12, 12, INK, 'middle', 700); ty += r.height;
    const tr = para(x + pw / 2, ty, L(trait), pw - 12, 11, INK_2); ty += tr.height;
    return { svg: out + r.svg + tr.svg, bottom: ty };
  };
  const dry = panel(268, 'dry', 'useO2', 20, 'slow', 'quality', false), wet = panel(456, 'wet', 'useSteam', 64, 'fast', 'thicker', true);
  const panelBottom = Math.max(dry.bottom, wet.bottom) + 2;
  // 中文補上主詞「氧化層」；英文的介面句本身已有 the oxide
  const iface = para(442, panelBottom + 19, en ? L('interface') : `${L('oxideLayer')}${L('interface')}`, 330, 11.5, TEAL, 'middle', 600);
  svg += (dry.svg + wet.svg).replace(/height="0"/g, `height="${panelBottom - 12}"`) + iface.svg;
  return { svg, height: Math.ceil(Math.max(leftBottom, panelBottom + 19 + iface.height) + 2) };
}

// ch05 CVD：左邊 LPCVD 畫成熱壁管（管內多片晶圓、外圍加熱器、一端進氣一端抽走）；右邊 PECVD 平行板單片腔，
// 氣體從上電極（噴淋頭）進入，兩電極間有電漿光暈，晶圓剖面內有金屬線（技術審查修正；兩邊都不標溫度數字）
function cvdTypes(spec, en, kit) {
  const { L, t, para, arrow } = tools(spec, en, kit);
  // 上方共同元素：氣體進、固態薄膜、廢氣抽走
  const common = [['gasesIn', TEAL], ['solidFilm', BLUE], ['exhaust', MUTED]];
  let svg = '', ch = 0;
  common.forEach(([key, color], i) => {
    const x = 16 + i * 208;
    const p = para(x + 22, 26, L(key), 178, 11, INK, 'start', 600);
    ch = Math.max(ch, p.height);
    svg += (i === 1 ? `<rect x="${x}" y="17" width="14" height="10" fill="${TEAL_L}" stroke="${TEAL}"/>` : arrow(x, 22, x + 16, 22, color, 2)) + p.svg;
  });
  const top = 26 + ch + 14;
  // 左：LPCVD 熱壁管
  const ty = top + 20;
  svg += `<rect x="44" y="${ty}" width="232" height="84" rx="8" fill="${AMBER_XL}" stroke="${AMBER}" stroke-width="1.3"/>`
    + Array.from({ length: 10 }, (_, i) => `<path d="M${56 + i * 22} ${ty + 6} q6 -6 12 0 M${56 + i * 22} ${ty + 78} q6 6 12 0" fill="none" stroke="${AMBER}" stroke-width="1.3"/>`).join('')
    + `<rect x="36" y="${ty + 14}" width="248" height="56" rx="26" fill="#ffffff" stroke="${MUTED}" stroke-width="1.4"/>`
    + Array.from({ length: 14 }, (_, i) => `<path d="M${88 + i * 11} ${ty + 22} V${ty + 62}" stroke="${INK_2}" stroke-width="2"/>`).join('')
    + `<path d="M82 ${ty + 64} H240" stroke="${MUTED}" stroke-width="2"/>`
    + arrow(14, ty + 42, 34, ty + 42, TEAL, 2) + arrow(286, ty + 42, 308, ty + 42, MUTED, 2);
  let ly = ty + 106;
  const lp = [['lpcvdName', 12.5, INK, 700], ['lpEnergy', 11, AMBER, 600], ['lpGood', 11, INK_2, 400], ['lpHot', 11, INK_2, 400]].map(([key, size, fill, weight]) => {
    const text = key === 'lpcvdName' ? (en ? `${L('lpcvd')} (${L('lpName')})` : `${L('lpcvd')}（${L('lpName')}）`) : L(key);
    const p = para(160, ly, text, 280, size, fill, 'middle', weight); ly += p.height; return p.svg;
  }).join('');
  svg += lp;
  // 右：PECVD 平行板單片腔
  const px = 340;
  svg += `<rect x="${px + 20}" y="${ty}" width="232" height="96" rx="8" fill="${LIGHT}" stroke="${INK_2}" stroke-width="1.3"/>`
    + `<rect x="${px + 60}" y="${ty + 12}" width="152" height="10" fill="#cbd5e1" stroke="${INK_2}"/>` + Array.from({ length: 9 }, (_, i) => `<circle cx="${px + 72 + i * 16}" cy="${ty + 24}" r="1.4" fill="${INK_2}"/>`).join('')
    + `<path d="M${px + 136} ${ty - 18} V${ty + 12}" stroke="${TEAL}" stroke-width="2"/>` + arrow(px + 136, ty - 10, px + 136, ty + 10, TEAL, 2)
    + `<ellipse cx="${px + 136}" cy="${ty + 46}" rx="74" ry="16" fill="${PLASMA}" stroke="${VIOLET}" stroke-opacity=".5"/>`
    + `<rect x="${px + 92}" y="${ty + 66}" width="88" height="5" fill="#e2e8f0" stroke="${INK_2}"/><rect x="${px + 60}" y="${ty + 71}" width="152" height="10" fill="#cbd5e1" stroke="${INK_2}"/>`
    + arrow(px + 252, ty + 84, px + 276, ty + 84, MUTED, 2) + t(px + 136, ty + 50, L('plasma'), 10.5, VIOLET, 'middle', 600);
  // 晶圓剖面小圖：已經有金屬線，薄膜蓋在上面
  const zx = px + 28, zy = ty + 108;
  svg += `<rect x="${zx}" y="${zy + 30}" width="96" height="14" fill="${SI}" stroke="${INK_2}"/>` + [zx + 12, zx + 52].map(x => `<rect x="${x}" y="${zy + 18}" width="28" height="12" fill="${COPPER}" stroke="${RED}"/>`).join('')
    // 薄膜等厚貼住金屬線與基板（審查意見：原本和金屬之間留了白縫，像空洞）
    + `<path d="M${zx} ${zy + 30} V${zy + 26} H${zx + 8} V${zy + 14} H${zx + 44} V${zy + 26} H${zx + 48} V${zy + 14} H${zx + 84} V${zy + 26} H${zx + 96} V${zy + 30} H${zx + 80} V${zy + 18} H${zx + 52} V${zy + 30} H${zx + 40} V${zy + 18} H${zx + 12} V${zy + 30} Z" fill="${TEAL_L}" stroke="${TEAL}"/>`
    + `<path d="M${px + 96} ${ty + 71} L${zx + 48} ${zy + 8}" stroke="${MUTED}" stroke-dasharray="2 2"/>`;
  const fit = para(zx + 108, zy + 18, L('fitMetal'), 140, 10.5, INK, 'start', 600);
  const cant = para(zx + 108, zy + 18 + fit.height, L('metalCant'), 140, 10.5, RED, 'start');
  svg += fit.svg + cant.svg;
  let ry = Math.max(zy + 52, zy + 18 + fit.height + cant.height) + 14;
  const pe = [['pecvdName', 12.5, INK, 700], ['peEnergy', 11, VIOLET, 600], ['peLow', 11, INK_2, 400]].map(([key, size, fill, weight]) => {
    const text = key === 'pecvdName' ? (en ? `${L('pecvd')} (${L('peName')})` : `${L('pecvd')}（${L('peName')}）`) : L(key);
    const p = para(px + 136, ry, text, 280, size, fill, 'middle', weight); ry += p.height; return p.svg;
  }).join('');
  svg += pe;
  return { svg, height: Math.ceil(Math.max(ly, ry) + 6) };
}

// ch05 磊晶：左邊原子排列的剖面，新膜的原子落在底下晶圓同一組格線上；右邊是交替堆疊的矽與矽鍺層
function epitaxy(spec, en, kit) {
  const { L, t, para, lead } = tools(spec, en, kit);
  let svg = para(180, 22, L('specialCvd'), 330, 12, INK, 'middle', 700).svg;
  const x0 = 40, y0 = 52, s = 22, cols = 11;
  svg += `<rect x="${x0 - 14}" y="${y0 - 14}" width="${(cols - 1) * s + 28}" height="${6 * s + 28}" rx="6" fill="#ffffff" stroke="${LINE}"/>`;
  for (let i = 0; i < cols; i++) svg += `<path d="M${x0 + i * s} ${y0 - 10} V${y0 + 6 * s + 10}" stroke="${TEAL}" stroke-opacity=".35" stroke-dasharray="2 3"/>`;
  for (let j = 0; j < 7; j++) for (let i = 0; i < cols; i++) {
    const film = j < 3;
    svg += `<circle cx="${x0 + i * s}" cy="${y0 + j * s}" r="6" fill="${film ? TEAL_L : '#e2e8f0'}" stroke="${film ? TEAL : INK_2}"/>`;
  }
  svg += `<path d="M${x0 - 14} ${y0 + 2.5 * s} h${(cols - 1) * s + 28}" stroke="${INK}" stroke-dasharray="5 3"/>`;
  const right = x0 + (cols - 1) * s + 22;
  svg += lead(right - 8, y0 + s, right + 4, y0 + s) + para(right + 8, y0 + s + 4, L('newFilm'), 100, 11, TEAL, 'start', 700).svg
    + lead(right - 8, y0 + 4.5 * s, right + 4, y0 + 4.5 * s) + para(right + 8, y0 + 4.5 * s + 4, L('wafer'), 100, 11, INK_2, 'start', 700).svg;
  const cont = para(180, y0 + 6 * s + 40, L('continues'), 330, 11, INK);
  const single = para(180, y0 + 6 * s + 40 + cont.height, L('singleCrystal'), 330, 11, TEAL, 'middle', 600);
  svg += cont.svg + single.svg;
  const leftBottom = y0 + 6 * s + 40 + cont.height + single.height;
  // 右：先進電晶體裡交替堆疊的矽與矽鍺
  const rx = 470;
  svg += para(rx + 60, 22, L('advanced'), 200, 12, INK, 'middle', 700).svg;
  svg += `<rect x="${rx}" y="168" width="120" height="30" fill="#e2e8f0" stroke="${INK_2}"/>`
    // 由下往上先長矽鍺，再與矽交替；矽不會直接疊在矽基板上（審查意見）
    + Array.from({ length: 6 }, (_, i) => `<rect x="${rx}" y="${66 + i * 17}" width="120" height="17" fill="${i % 2 ? MAT.epi[0] : '#e2e8f0'}" stroke="${i % 2 ? MAT.epi[1] : INK_2}"/>`).join('');
  const stack = para(rx + 60, 222, L('stack'), 200, 11, INK);
  svg += stack.svg + `<rect x="${rx - 30}" y="${236 + stack.height - 18}" width="12" height="12" fill="#e2e8f0" stroke="${INK_2}"/>` + t(rx - 12, 236 + stack.height - 8, L('si'), 10.5, INK_2, 'start')
    + `<rect x="${rx + 36}" y="${236 + stack.height - 18}" width="12" height="12" fill="${MAT.epi[0]}" stroke="${MAT.epi[1]}"/>` + t(rx + 54, 236 + stack.height - 8, L('sige'), 10.5, INK_2, 'start');
  return { svg, height: Math.ceil(Math.max(leftBottom, 236 + stack.height) + 8) };
}

// ch05 薄膜要看哪些指標：上半一張剖面標出五個指標；下半是填窄溝的兩種長法
// 上列溝槽中段略寬，薄膜各處等厚，開口先合攏、中段留下空洞；開口頂端不畫懸垂，避免和 PVD 的懸垂混淆（技術審查修正）
function filmMetrics(spec, en, kit) {
  const { L, t, para, dim, lead, mark } = tools(spec, en, kit);
  // 上半（4.5.0）：每個指標的名稱直接寫在自己的圖旁邊，不再另列圖例
  const name = (x, y, letter, key) => mark(x, y, letter) + t(x + 14, y + 4, L(key), 12, INK, 'start', 700);
  // 主剖面：基板上有一個台階，薄膜蓋在上面；台階上方的薄膜裡夾著一顆微粒
  let svg = shape('si', 'M24 192V154H190V98H330V192z') + `<path d="M24 154V138H174V82H268q14 -14 28 0H330V98H190V154z" fill="${TEAL_L}" stroke="${TEAL}"/>` + disk([WARM, RED], 282, 88, 6.5);
  // 階梯覆蓋：頂部、側壁、底部三處的厚度（審查意見：原本只有一條引線，看不出比的是哪三處）
  svg += dim(60, 138, 60, 154, INK) + dim(222, 82, 222, 98, INK) + dim(174, 120, 190, 120, INK) + dim(142, 138, 142, 154, INK)
    + name(34, 118, 'A', 'thickness') + name(108, 54, 'C', 'stepCoverage') + line('M150 64Q168 74 184 114M160 62Q190 60 218 78M140 64Q136 100 141 134', MUTED, 1, '3 2.5') + name(262, 54, 'E', 'particles') + line('M279 64L281 79', MUTED, 1, '3 2.5');
  // 均勻度：五個量測點的膜厚用直條表示。左片中間厚、邊緣薄；右片自己很平，但和左片的平均不同
  svg += name(366, 22, 'B', 'uniformity') + [[430, [15, 23, 34, 27, 12]], [556, [18, 19, 18, 18, 19]]].map(([cx, hs]) => disc(cx, 84, 54, 'si', 4) + hs.map((h, k) => box(['#99f6e4', TEAL], cx - 42 + k * 18, 84 - h + (k % 2 ? 2 : 0), 12, h, 1)).join('')).join('') + line('M374 61H612', INK_2, 1.3, '5 3');
  // 應力：薄膜往內收縮，把晶圓兩端往上拉彎；右端的膜剝落翹起
  svg += name(366, 122, 'D', 'stress') + `<path d="M404 154Q508 212 612 154" fill="none" stroke="${MAT.si[1]}" stroke-width="13"/><path d="M404 154Q508 212 612 154" fill="none" stroke="${SI}" stroke-width="10.6"/>`
    + `<path d="M408 145Q500 199 588 157q12 -7 12 -20" fill="none" stroke="${TEAL}" stroke-width="7"/><path d="M408 145Q500 199 588 157q12 -7 12 -20" fill="none" stroke="${TEAL_L}" stroke-width="4.8"/>` + go(436, 145, 476, 160, RED, 2.4) + go(564, 149, 526, 161, RED, 2.4);
  // 下半：要把窄溝填滿時
  let y = 206;
  svg += `<path d="M16 ${y} H624" stroke="${LINE}"/>`;
  y += 22;
  svg += t(320, y, L('fillTitle'), 12.5, INK, 'middle', 700);
  // 接回上方的階梯覆蓋：覆蓋均勻不一定是好事（舊圖說「常見混淆」的意思）
  const notGood = para(320, y + 18, L('notAlwaysGood'), 500, 11, RED, 'middle', 600);
  svg += notGood.svg;
  const top = y + 18 + notGood.height + 6;
  // 溝槽：開口略窄、中段略寬（實際蝕刻常見的微凸輪廓）
  const trench = x => `<path d="M${x} ${top} H${x + 34} C${x + 30} ${top + 30}, ${x + 30} ${top + 50}, ${x + 36} ${top + 76} H${x + 64} C${x + 70} ${top + 50}, ${x + 70} ${top + 30}, ${x + 66} ${top} H${x + 100} V${top + 90} H${x} Z" fill="${SI}" stroke="${INK_2}"/>`;
  // 填滿後的薄膜：表面一層加上整個溝槽（沿溝槽輪廓反向走一圈）
  const film = (x, inner) => `<path d="M${x} ${top - 8} H${x + 100} V${top} H${x + 66} C${x + 70} ${top + 30}, ${x + 70} ${top + 50}, ${x + 64} ${top + 76} H${x + 36} C${x + 30} ${top + 50}, ${x + 30} ${top + 30}, ${x + 34} ${top} H${x} Z" fill="${TEAL_L}" stroke="${TEAL}"/>` + inner;
  // 等厚生長：途中開口變窄；結果開口合攏、中段留下空洞
  // 途中：薄膜沿側壁、底部與表面等厚，剩下的開口在頂端最窄
  const confA = x => trench(x) + film(x, `<path d="M${x + 41} ${top - 8} C${x + 37} ${top + 30}, ${x + 37} ${top + 50}, ${x + 43} ${top + 68} H${x + 57} C${x + 63} ${top + 50}, ${x + 63} ${top + 30}, ${x + 59} ${top - 8} Z" fill="#ffffff" stroke="${TEAL}"/><path d="M${x + 41.5} ${top - 8} H${x + 58.5}" stroke="#ffffff" stroke-width="2"/>`);
  const confB = x => trench(x) + film(x, `<path d="M${x + 50} ${top + 14} C${x + 44} ${top + 30}, ${x + 42} ${top + 52}, ${x + 46} ${top + 66} H${x + 54} C${x + 58} ${top + 52}, ${x + 56} ${top + 30}, ${x + 50} ${top + 14} Z" fill="#ffffff" stroke="${RED}"/>`);
  const upA = x => trench(x) + `<path d="M${x + 33} ${top + 46} C${x + 33} ${top + 60}, ${x + 34} ${top + 70}, ${x + 36} ${top + 76} H${x + 64} C${x + 66} ${top + 70}, ${x + 67} ${top + 60}, ${x + 67} ${top + 46} Z" fill="${TEAL_L}" stroke="${TEAL}"/><rect x="${x}" y="${top - 4}" width="34" height="4" fill="${TEAL_L}" stroke="${TEAL}"/><rect x="${x + 66}" y="${top - 4}" width="34" height="4" fill="${TEAL_L}" stroke="${TEAL}"/>`;
  const upB = x => trench(x) + film(x, '');
  svg += confA(30) + `<path d="M138 ${top + 44} h20" stroke="${TEAL}" stroke-width="1.5"/><path d="M158 ${top + 44} l-6 -4 v8 z" fill="${TEAL}"/>` + confB(170);
  svg += upA(344) + `<path d="M452 ${top + 44} h20" stroke="${TEAL}" stroke-width="1.5"/><path d="M472 ${top + 44} l-6 -4 v8 z" fill="${TEAL}"/>` + upB(484);
  svg += lead(220, top + 40, 290, top + 40) + t(292, top + 44, L('voidShort'), 10.5, RED, 'start', 600);
  let ly = top + 108;
  const side = para(160, ly, L('sidewalls'), 290, 11.5, INK, 'middle', 700);
  const close = para(160, ly + side.height, `${L('closeFirst')}${en ? ' and ' : '，'}${L('void')}`, 290, 10.5, RED);
  const up = para(474, ly, L('bottomUp'), 290, 11.5, INK, 'middle', 700);
  const want = para(474, ly + up.height, L('want'), 290, 10.5, TEAL, 'middle', 600);
  svg += side.svg + close.svg + up.svg + want.svg;
  return { svg, height: Math.ceil(ly + Math.max(side.height + close.height, up.height + want.height) + 6) };
}

// ch05 常見異常：五張卡片，每張是一個異常的小剖面、名稱與結果（可能原因留給下方表格）；版式沿用 ch04 的微影異常圖，
// 微粒與空洞的畫法沿用同章的薄膜指標圖
function filmDefects(spec, en, kit) {
  const { L, para } = tools(spec, en, kit);
  const w = 115.2, gap = 8;
  const sub = (x, y) => `<rect x="${x + 10}" y="${y + 50}" width="${w - 20}" height="16" fill="${SI}" stroke="${INK_2}"/>`;
  const art = [
    // 膜厚偏厚或偏薄：虛線是目標厚度，左半偏厚、右半偏薄
    (x, y) => [[x + 8, 30], [x + 62, 42]].map(([bx, top]) => `<rect x="${bx}" y="${y + 50}" width="${45}" height="16" fill="${SI}" stroke="${INK_2}"/><rect x="${bx}" y="${y + top}" width="45" height="${50 - top}" fill="${TEAL_L}" stroke="${TEAL}"/><path d="M${bx - 3} ${y + 37} h51" stroke="${INK_2}" stroke-dasharray="3 2"/>`).join(''),
    // 均勻度差：同一片晶圓上，中間厚、邊緣薄
    (x, y) => sub(x, y) + `<path d="M${x + 10} ${y + 50} V${y + 44} Q ${x + w / 2} ${y + 20} ${x + w - 10} ${y + 44} V${y + 50} Z" fill="${TEAL_L}" stroke="${TEAL}"/><path d="M${x + 6} ${y + 37} H${x + w - 6}" stroke="${INK_2}" stroke-dasharray="3 2"/>`,
    // 微粒：薄膜裡夾著一顆微粒，表面跟著鼓起
    (x, y) => sub(x, y) + `<path d="M${x + 10} ${y + 50} V${y + 38} H${x + w / 2 - 14} Q ${x + w / 2} ${y + 22} ${x + w / 2 + 14} ${y + 38} H${x + w - 10} V${y + 50} Z" fill="${TEAL_L}" stroke="${TEAL}"/><circle cx="${x + w / 2}" cy="${y + 40}" r="5" fill="${RED}"/>`,
    // 薄膜剝落或龜裂：膜上有裂縫，右端翹起剝落
    (x, y) => sub(x, y) + `<path d="M${x + 10} ${y + 50} V${y + 40} H${x + 74} L${x + 76} ${y + 50} Z" fill="${TEAL_L}" stroke="${TEAL}"/><path d="M${x + 80} ${y + 50} L${x + 80} ${y + 42} Q ${x + 92} ${y + 34} ${x + 104} ${y + 22} L${x + 106} ${y + 28} Q ${x + 94} ${y + 40} ${x + 86} ${y + 50} Z" fill="${TEAL_L}" stroke="${TEAL}"/>`
      + [34, 56].map(d => `<path d="M${x + d} ${y + 40} l2 4 -2 3 2 3" fill="none" stroke="${RED}" stroke-width="1.2"/>`).join(''),
    // 空洞：填溝時開口先被封住，裡面留下空洞
    (x, y) => `<path d="M${x + 10} ${y + 66} V${y + 34} H${x + 44} V${y + 64} H${x + w - 44} V${y + 34} H${x + w - 10} V${y + 66} Z" fill="${SI}" stroke="${INK_2}"/><path d="M${x + 10} ${y + 34} V${y + 26} H${x + w - 10} V${y + 34} H${x + w - 44} V${y + 64} H${x + 44} V${y + 34} Z" fill="${TEAL_L}" stroke="${TEAL}"/>`
      + `<path d="M${x + w / 2} ${y + 36} C${x + w / 2 - 6} ${y + 46}, ${x + w / 2 - 6} ${y + 56}, ${x + w / 2} ${y + 58} C${x + w / 2 + 6} ${y + 56}, ${x + w / 2 + 6} ${y + 46}, ${x + w / 2} ${y + 36} Z" fill="#ffffff" stroke="${RED}"/>`
  ];
  const cards = [['thick', 'thickResult'], ['uniform', 'uniformResult'], ['particles', 'particlesResult'], ['peel', 'peelResult'], ['voids', 'voidsResult']];
  const texts = cards.map(([a, b]) => [para(0, 0, L(a), w - 14, 11, INK, 'middle', 700), para(0, 0, L(b), w - 14, 10)]);
  const head = Math.max(...texts.map(([a]) => a.height)), cardH = 88 + head + Math.max(...texts.map(([, b]) => b.height)) + 6;
  let svg = '';
  cards.forEach(([a, b], i) => {
    const x = 16 + i * (w + gap);
    svg += card(x, 12, w, cardH, '#ffffff', LINE) + art[i](x, 16) + para(x + w / 2, 100, L(a), w - 14, 11, INK, 'middle', 700).svg + para(x + w / 2, 100 + head + 2, L(b), w - 14, 10, RED).svg;
  });
  return { svg, height: 12 + cardH + 8 };
}

// 五種長膜的小剖面（150 × 90，供下面的條例總覽縮放擺放）
const growth = {
  // 熱氧化：氧從上方進來，氧化層一半長在原本的矽表面（虛線）之下
  thermal: () => box('si', 8, 48, 134, 34) + box('ox', 8, 26, 134, 26) + line('M4 40H146', INK, 1.4, '5 3') + [22, 52, 82, 112].map(x => disk(['#ffffff', BLUE], x, 10, 3.2, 1.4) + disk(['#ffffff', BLUE], x + 6, 10, 3.2, 1.4) + go(x + 3, 15, x + 3, 33, BLUE, 1.5)).join(''),
  // 磊晶：只從露出的矽往上長，原子接著同一組直行；兩側的氧化層上長不出來
  epi: () => box('si', 8, 52, 134, 30) + box('ox', 8, 36, 38, 16) + box('ox', 104, 36, 38, 16) + shape('epi', 'M46 52V22l8 -12h42l8 12V52z') + Array.from({ length: 12 * 3 }, (_, k) => disk([INK_2, INK_2], 14.5 + (k % 12) * 11, 58 + Math.floor(k / 12) * 9, 1.9, 0)).join('') + Array.from({ length: 16 }, (_, k) => disk(['#1e3a5f', '#1e3a5f'], 58.5 + (k % 4) * 11, 19 + Math.floor(k / 4) * 9.7, 1.9, 0)).join(''),
  // CVD：左溝貼著表面均勻長，右溝由流動的膜填滿
  cvd: () => shape('si', 'M8 82V32H32V68H62V32H92V68H114V32H142V82z') + shape('ox', 'M8 32V24H40V60H54V24H142V32H114V68H92V32H62V68H32V32z') + [[16, 8], [34, 14], [47, 6], [64, 12], [84, 7], [104, 13], [128, 8]].map(([x, y], i) => disk(i % 2 ? ['#ffffff', BLUE] : ['#cfeefa', BLUE], x, y, 3, 1.3)).join('') + go(47, 14, 47, 48, BLUE, 1.5),
  // ALD：又深又窄的孔，薄膜從孔口到孔底一樣厚
  ald: () => shape('si', 'M8 84V14H30V74H46V14H67V74H83V14H104V74H120V14H142V84z') + line('M8 14H30V74H46V14H67V74H83V14H104V74H120V14H142', MAT.hk[1], 4.6).replaceAll('round', 'miter') + line('M8 14H30V74H46V14H67V74H83V14H104V74H120V14H142', MAT.hk[0], 2.4).replaceAll('round', 'miter'),
  // PVD：原子從靶材直線落下，表面和孔底厚、側壁薄
  pvd: () => box('al', 14, 4, 122, 9) + [24, 47, 75, 103, 126].map(x => go(x, 17, x, x === 75 ? 60 : 33, SLATE, 1.6)).join('') + shape('si', 'M8 84V48H54V80H96V48H142V84z') + shape('al', 'M8 48V38H57V48L55.5 74H94.5L93 48V38H142V48H96V80H54V48z')
};
// ch05 六大薄膜沉積與電鍍超填條例總覽：三組六條例，前五種各配一張小剖面；第六種電鍍超填展開成三個階段。
// 技術審查修正：加速劑一開始稀疏分布在所有表面，孔底隨銅生長縮小，同樣數量的加速劑才被擠濃；抑制劑集中在表面與孔口；
// 加速劑用紫色，不和銅色混淆；溝槽開在介電層裡；不標數字
function filmClauses(spec, en, kit) {
  const { L, t, para, arrow } = tools(spec, en, kit);
  const words = (x, y, w, keys) => { let out = '', at = y; [[12, TEAL, 800], [11, INK, 400], [11, INK_2, 400]].forEach(([size, fill, weight], i) => { const p = para(x, at, L(keys[i]), w, size, fill, 'start', weight); out += p.svg; at += p.height + (i ? 1 : 2); }); return { svg: out, h: at - y }; };
  const scene = (name, x, y, w) => `<rect x="${x}" y="${y}" width="${w}" height="${(w * 0.6).toFixed(1)}" rx="6" fill="#f8fafc" stroke="${LINE}"/><g transform="translate(${x} ${y}) scale(${(w / 150).toFixed(4)})">${growth[name]()}</g>`;
  // 第一組：兩格，左圖右文
  let svg = '', y = 12;
  const one = [['thermal', ['k1a', 'd1a', 'n1a']], ['epi', ['k1b', 'd1b', 'n1b']]], aw = 118, h1 = 32 + Math.max(aw * 0.6, ...one.map(([, k]) => words(0, 0, 154, k).h)) + 12;
  svg += card(16, y, 608, h1, '#ffffff', LINE) + t(28, y + 21, L('c1'), 12.5, INK, 'start', 800);
  one.forEach(([name, k], i) => { const x = 28 + i * 298; svg += scene(name, x, y + 32, aw) + words(x + aw + 12, y + 45, 154, k).svg; });
  y += h1 + 10;
  // 第二組：三格，上圖下文
  const two = [['cvd', ['k2a', 'd2a', 'n2a']], ['ald', ['k2b', 'd2b', 'n2b']], ['pvd', ['k2c', 'd2c', 'n2c']]], bw = 128, h2 = 32 + bw * 0.6 + 18 + Math.max(...two.map(([, k]) => words(0, 0, 180, k).h));
  svg += card(16, y, 608, h2, '#ffffff', LINE) + t(28, y + 21, L('c2'), 12.5, INK, 'start', 800);
  two.forEach(([name, k], i) => { const x = 28 + i * 200; svg += scene(name, x, y + 32, bw) + words(x, y + 32 + bw * 0.6 + 17, 184, k).svg; });
  y += h2 + 10;
  // 第三組：電鍍超填的三個階段
  const B = y, lead3 = words(28, B + 39, 440, ['k3a', 'd3a', 'n3a']), by = B + 39 + lead3.h + 12, dw = 132, tw = 38, td = 58;
  const lgH = ['supp', 'acc', 'lev'].reduce((sum, k) => sum + para(0, 0, L(k), 116, 11).height + 8, 0), h3 = Math.max(by - B + 108, 46 + lgH);
  svg += card(16, B, 608, h3, '#ffffff', LINE) + t(28, B + 21, L('c3'), 12.5, INK, 'start', 800) + lead3.svg;
  const trench = x => `<path d="M${x} ${by} H${x + (dw - tw) / 2} V${by + td} H${x + (dw + tw) / 2} V${by} H${x + dw} V${by + 78} H${x} Z" fill="${MAT.low[0]}" stroke="${INK_2}"/>`
    + `<path d="M${x} ${by} H${x + (dw - tw) / 2} V${by + td} H${x + (dw + tw) / 2} V${by} H${x + dw}" fill="none" stroke="${COPPER}" stroke-width="2.4"/>`;
  const dot = (x, y, c) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6" fill="${c}"/>`;
  const sup = x => [6, 17, 28, 39, 93, 104, 115, 126].map(d => dot(x + d, by - 4, BLUE)).join('') + [[(dw - tw) / 2 + 3, 5], [(dw + tw) / 2 - 3, 5], [(dw - tw) / 2 + 3, 13], [(dw + tw) / 2 - 3, 13]].map(([a, b]) => dot(x + a, by + b, BLUE)).join('');
  const xa = 28, xb = 188, xc = 348, lw = (dw - tw) / 2 + 4, rw = (dw + tw) / 2 - 4;
  // A：連續的薄晶種層；抑制劑密集在表面與孔口，同樣六顆加速劑稀疏分布在側壁與孔底
  svg += trench(xa) + sup(xa) + [[lw + 1, 27], [rw - 1, 35], [lw + 1, 45], [lw + 7, td - 5], [dw / 2 + 2, td - 5], [rw - 5, td - 5]].map(([a, b]) => dot(xa + a, by + b, VIOLET)).join('');
  // B：銅從孔底往上長，孔底變小，同樣數量的加速劑擠在變小的孔底
  const fillB = 30;
  svg += trench(xb) + sup(xb) + `<path d="M${xb + (dw - tw) / 2 + 1.2} ${by + td - 1.2} V${by + td - fillB} Q ${xb + dw / 2} ${by + td - fillB - 4} ${xb + (dw + tw) / 2 - 1.2} ${by + td - fillB} V${by + td - 1.2} Z" fill="${COPPER}"/>`
    + [-13.5, -8.1, -2.7, 2.7, 8.1, 13.5].map(d => dot(xb + dw / 2 + d, by + td - fillB - 5, VIOLET)).join('');
  // C：填滿、沒有空洞；溝槽上方的小凸起由整平劑壓住
  svg += trench(xc) + `<path d="M${xc} ${by} H${xc + (dw - tw) / 2} V${by + td} H${xc + (dw + tw) / 2} V${by} H${xc + dw} V${by - 10} H${xc + (dw + tw) / 2 + 6} Q ${xc + dw / 2} ${by - 20} ${xc + (dw - tw) / 2 - 6} ${by - 10} H${xc} Z" fill="${COPPER}" stroke="${MAT.cu[1]}" stroke-width="1"/>`
    + [-10, 0, 10].map(d => dot(xc + dw / 2 + d, by - 19 + Math.abs(d) * 0.3, GREEN)).join('');
  svg += arrow(xa + dw + 5, by + 34, xb - 5, by + 34, TEAL, 1.8) + arrow(xb + dw + 5, by + 34, xc - 5, by + 34, TEAL, 1.8)
    + t(xa + dw / 2, by + 96, L('seed'), 11, RED, 'middle', 700) + t(xb + dw / 2, by + 96, L('bottomUp'), 11, INK, 'middle', 700) + t(xc + dw / 2, by + 96, L('voidFree'), 11, TEAL, 'middle', 700)
    + t(xa + dw / 2, by + 73, L('diel'), 11, INK_2, 'middle');
  // 圖例：三種添加劑
  const lg = [['supp', BLUE], ['acc', VIOLET], ['lev', GREEN]];
  let ly = B + 43;
  for (const [k, c] of lg) { const p = para(506, ly, L(k), 114, 11, INK, 'start', 600); svg += dot(497, ly - 4, c) + p.svg; ly += p.height + 8; }
  return { svg, height: Math.ceil(B + h3 + 8) };
}

// ch05 定量物理定律：取代三定律分支方框。第一欄畫氧化層剖面：原表面是虛線，氧化層四成四在原表面下、五成六在上；
// 第二欄是 ALD 深孔的深寬比；第三欄是電鍍銅孔底比孔口長得快的倍數（技術審查修正：SiO₂ 在正文是 TeX，不上圖；
// 0.44 標的是被消耗的矽；深孔不按深寬比畫，中段用斷裂記號省略）
function filmLaws(spec, en, kit) {
  const { L, t, para, dim, arrow } = tools(spec, en, kit);
  const cols = [['b1', 'l1'], ['b2', 'l2'], ['b3', 'l3']], bodyH = 206;
  const tree = lawColumns(L, para, 12, 'root', cols, bodyH, (i, x, y, cw) => {
    if (i === 0) {
      // 氧化層剖面：總厚 40px，原表面虛線下 17.6、上 22.4
      const s = y + 52, T = 40, below = T * 0.44, ox = x + 46, ow = 72;
      let out = `<rect x="${ox}" y="${s + below}" width="${ow}" height="28" fill="${SI}" stroke="${INK_2}"/><rect x="${ox}" y="${s - T + below}" width="${ow}" height="${T}" fill="${MAT.ox[0]}" stroke="${MAT.ox[1]}"/>`
        + `<path d="M${ox - 8} ${s} H${ox + ow + 8}" stroke="${INK_2}" stroke-dasharray="3 2"/>`
        + t(ox + ow / 2, s - 5, L('ox'), 11, BLUE, 'middle', 700) + t(ox + ow / 2, s + below + 18, L('si'), 9.5, INK, 'middle', 600)
        + dim(ox - 12, s - T + below, ox - 12, s + below, INK) + t(ox - 4, s - T + below - 6, `${L('t1')} ${L('nm')}`, 11, INK, 'end', 700)
        + dim(ox + ow + 12, s, ox + ow + 12, s + below, RED) + t(ox + ow + 17, s + below / 2 + 4, `${L('t044')} ${L('nm')}`, 10, RED, 'start', 700) + t(ox + ow + 17, s + below / 2 + 18, L('consumed'), 9.5, RED, 'start', 600);
      // 厚度隨時間：前段直線，後段變緩
      const gx = x + 30, gy = y + 186, gw = 150, gh = 66;
      out += `<path d="M${gx} ${gy - gh} V${gy} H${gx + gw}" fill="none" stroke="${INK_2}" stroke-width="1.1"/>`
        + `<path d="M${gx} ${gy} L${gx + 40} ${gy - 26} Q ${gx + 90} ${gy - 52} ${gx + gw - 4} ${gy - 60}" fill="none" stroke="${TEAL}" stroke-width="1.8"/>`
        + t(gx + 4, gy - gh - 4, L('thk'), 9.5, MUTED, 'start', 600) + t(gx + gw, gy + 12, L('time'), 9.5, MUTED, 'end', 600)
        + t(gx + 30, gy - 4, L('rate'), 9, TEAL, 'start') + t(gx + gw - 2, gy - 24, L('diff'), 9, TEAL, 'end');
      return out;
    }
    if (i === 1) {
      // ALD 深孔：中段用斷裂記號省略深度。前驅物從孔口往下擴散，越深越稀；上段已經鋪滿，孔底還在鋪，所以脈衝要夠長
      const hx = x + 122, top = y + 26, hw = 28, bot = top + 160, film = (d, sw, c) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${sw}"/>`;
      const wall = `M${hx - 24} ${top}H${hx}V${top + 100}M${hx + hw} ${top + 100}V${top}H${hx + hw + 24}`;
      let out = shape('si', `M${hx - 24} ${top}H${hx}V${bot}H${hx + hw}V${top}H${hx + hw + 24}V${bot + 8}H${hx - 24}z`) + film(wall, 5, MAT.hk[1]) + film(wall, 2.8, MAT.hk[0])
        + [[0, 108], [0, 124], [0, 143], [hw, 113], [hw, 134], [hw, 150]].map(([a, d]) => box('hk', hx + a - 2, top + d, 4, 7, 0, 1)).join('')
        + [[-14, -14], [2, -10], [13, -16], [26, -9], [40, -14], [8, 5], [18, 3], [13, 13], [21, 16], [8, 21], [16, 27], [21, 36], [9, 38], [14, 48], [20, 57], [10, 63], [17, 98], [10, 114], [18, 132]].map(([a, d]) => disk([BLUE, BLUE], hx + a, top + d, 2.3, 0)).join('')
        + go(hx + hw / 2, top + 136, hx + hw / 2, top + 153, BLUE, 1.6);
      const zig = d => `M${hx - 28} ${top + d}` + 'l8 -6 8 6 8 -6 8 6 8 -6 8 6 8 -6 8 6 8 -6 8 6';
      out += `<path d="${zig(80)}L${hx + 52} ${top + 90}${'l-8 6 -8 -6 -8 6 -8 -6 -8 6 -8 -6 -8 6 -8 -6 -8 6 -8 -6'}z" fill="#ffffff"/>` + line(`${zig(80)}${zig(90)}`, INK_2, 1.2);
      const big = para(x + 50, top + 34, L('v50'), 90, 20, TEAL, 'middle', 800);
      out += big.svg + para(x + 50, top + 34 + big.height, L('ar'), 90, 11, INK, 'middle', 700).svg + para(x + 50, top + 104, L('pulse'), 84, 11, INK_2).svg;
      return out;
    }
    // 電鍍：溝槽裡的銅，孔底的箭頭長、孔口的箭頭短
    const tx2 = x + 104, top = y + 70, tw2 = 50, td2 = 96;
    let out = `<path d="M${tx2 - 24} ${top} H${tx2} V${top + td2} H${tx2 + tw2} V${top} H${tx2 + tw2 + 24} V${top + td2 + 18} H${tx2 - 24} Z" fill="${MAT.low[0]}" stroke="${INK_2}"/>`
      + `<rect x="${tx2 + 1}" y="${top + td2 - 40}" width="${tw2 - 2}" height="39" fill="${COPPER}"/>`
      + arrow(tx2 + tw2 / 2, top + td2 - 42, tx2 + tw2 / 2, top + 22, AMBER, 2.2) + arrow(tx2 + 2, top + 6, tx2 + 9, top + 6, AMBER, 1.2) + arrow(tx2 + tw2 - 2, top + 6, tx2 + tw2 - 9, top + 6, AMBER, 1.2)
      + t(tx2 + tw2 / 2, top - 8, L('mouth'), 9.5, INK_2, 'middle', 600);
    const big = para(x + 50, y + 34, L('v510'), 90, 18, TEAL, 'middle', 800);
    out += big.svg + para(x + 50, y + 34 + big.height, L('growth'), 80, 10, INK, 'middle', 700).svg;
    return out;
  });
  return { svg: wideBranches(tree.svg), height: tree.bottom + 8 };
}

// ch05 現場異常徵兆：取代三大異常分支方框，三欄各畫一個剖面；名稱與對策照搬方框（技術審查：懸垂要畫得比孔中段厚，
// 與同章薄膜指標圖刻意不畫懸垂的「等厚生長」區分；ALD 膜厚誇大成由上往下變薄；晶種層上段連續、下段斷開）
// 4.5.0：每欄上面是異常、下面是同一個溝槽用了對策之後的樣子，中間一個往下的箭頭；介電膜淡藍、ALD 膜紫、銅橘
function filmFailures(spec, en, kit) {
  const { L, t, para, breakAt, lead } = tools(spec, en, kit);
  const cols = [['b1', 'l1'], ['b2', 'l2'], ['b3', 'l3']], bodyH = 312, tw = 38;
  const thin = (d, c, sw = 2.4) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linejoin="miter"/>`;
  const tree = lawColumns(L, para, 12, 'root', cols, bodyH, (i, x, y, cw) => {
    const sx = x + (i === 2 ? 14 : 24), w = i === 2 ? 90 : 104, l = sx + (w - tw) / 2, m = l + tw / 2, rr = l + tw, ex = sx + w;
    const trench = (top, td) => shape(i === 2 ? 'ox' : 'si', `M${sx} ${top}H${l}V${top + td}H${rr}V${top}H${ex}V${top + td + 14}H${sx}z`);
    // 異常（上）與修好的樣子（下）共用同一個溝槽
    const top = y + 60, td = 104, fix = y + 226, fd = 58;
    let out = trench(top, td) + trench(fix, fd) + go(m, top + td + 24, m, fix - 16, TEAL, 3.4) + good(ex + 26, fix + 26, 10);
    if (i === 0) {
      // 孔口兩側的懸垂越長越厚、碰在一起，下面封住一個鑰匙孔狀的空洞
      out += shape('ox', `M${sx} ${top}V${top - 8}H${l - 7}Q${l + 4} ${top - 22} ${m} ${top - 8}Q${rr - 4} ${top - 22} ${rr + 7} ${top - 8}H${ex}V${top}H${rr}V${top + td}H${l}V${top}z`)
        + line(`M${m} ${top - 8}V${top + 16}`, MAT.ox[1], 1.2) + shape(['#ffffff', RED], `M${m} ${top + 14}C${m - 3} ${top + 30} ${m - 10} ${top + 38} ${m - 10} ${top + 58}S${m - 6} ${top + 92} ${m} ${top + 92}S${m + 10} ${top + 78} ${m + 10} ${top + 58}S${m + 3} ${top + 30} ${m} ${top + 14}z`, 1.6)
        + lead(l - 1, top - 14, l - 8, y + 26) + t(sx, y + 20, L('overhang'), 11, INK, 'start', 700) + lead(m + 9, top + 58, ex + 4, top + 58) + t(ex + 7, top + 62, L('keyhole'), 11, RED, 'start', 700);
      return out + shape('ox', `M${sx} ${fix}V${fix - 8}H${ex}V${fix}H${rr}V${fix + fd}H${l}V${fix}z`);
    }
    if (i === 1) {
      // ALD 膜在深孔側壁由上往下變薄，孔底最薄（厚度誇大）；修好後從孔口到孔底一樣厚
      out += shape('hk', `M${sx} ${top}V${top - 8}H${l + 8}L${l + 1.2} ${top + td - 1.2}H${rr - 1.2}L${rr - 8} ${top - 8}H${ex}V${top}H${rr}V${top + td}H${l}V${top}z`)
        + lead(rr - 4, top + td - 2, ex + 4, top + td - 24) + breakAt(ex + 7, top + td - 34, L('thin'), ['未飽和', '變薄'], 58, 11, RED, 'start', 700).svg;
      return out + shape('hk', `M${sx} ${fix}V${fix - 7}H${l + 7}V${fix + fd - 7}H${rr - 7}V${fix - 7}H${ex}V${fix}H${rr}V${fix + fd}H${l}V${fix}z`);
    }
    // 4.7.0：晶種層畫成看得見的銅膜。表面與上段側壁連續，下段側壁變薄、斷成幾小塊，中間露出介電層；
    // 銅只從有晶種的地方長出來，所以空洞正好在斷開的那一段。修好後襯墊連續、銅從孔底填滿
    const cut = top + 48, SEED = ['#e0752f', MAT.cu[1]], s = 4.5;
    out += shape('cu', `M${sx} ${top - s}V${top - 13}H${ex}V${top - s}H${rr - s}V${cut - 4}Q${m} ${cut + 12} ${l + s} ${cut - 4}V${top - s}z`, 0.01) + line(`M${sx} ${top - 13}H${ex}M${l + s} ${cut - 4}Q${m} ${cut + 12} ${rr - s} ${cut - 4}`, MAT.cu[1], 1.4)
      + shape(SEED, `M${sx} ${top}V${top - s}H${l + s}V${cut}H${l}V${top}z`, 1) + shape(SEED, `M${ex} ${top}V${top - s}H${rr - s}V${cut}H${rr}V${top}z`, 1)
      + [[l, 9, 9, 3.6], [l, 27, 6, 2.8], [l, 42, 5, 2.4], [rr - 3.6, 7, 7, 3.6], [rr - 2.8, 28, 7, 2.8], [rr - 2.4, 44, 4, 2.4]].map(([a, d, h, sw]) => box(SEED, a, cut + d, sw, h, 0, 0.8)).join('')
      + lead(m + 6, top + td - 9, ex + 4, top + td - 2) + para(ex + 7, top + td + 2, L('bottomVoid'), 78, 11, RED, 'start', 700).svg
      + line(`M${rr + 1} ${cut + 20}H${ex + 4}`, INK, 1.1) + breakAt(ex + 7, cut - (en ? 22 : 20), L('seedBreak'), ['（', '在細孔', '斷裂'], 82, 11, INK, 'start', 700).svg;
    return out + shape('cu', `M${sx} ${fix}V${fix - 8}H${ex}V${fix}H${rr}V${fix + fd}H${l}V${fix}z`) + thin(`M${sx} ${fix}H${l + 1.5}V${fix + fd - 1.5}H${rr - 1.5}V${fix}H${ex}`, MAT.w[1], 3) + go(m, fix + fd - 10, m, fix + 8, MAT.cu[1], 2.2);
  });
  return { svg: wideBranches(tree.svg), height: tree.bottom + 8 };
}

// ── 小場景（4.5.0）：ALD 的四個階段，同一塊表面放大看 ──
// 紫圈是第一種氣體的金屬原子，灰點是它帶著的配位基；藍圈是第二種氣體的氧，白點是氫
const SITES = Array.from({ length: 8 }, (_, i) => 17 + i * 16.6);
const metalAt = (x, y) => disk('hk', x, y, 5.6, 1.3), oxyAt = (x, y, r2 = 4) => disk(['#7dd3fc', BLUE], x, y, r2, 1.2);
const gasOne = (x, y) => [-6, 6].map(d => line(`M${x} ${y}l${d} -6`, MUTED, 1.4) + disk(['#cbd5e1', SLATE], x + d, y - 6.4, 2.5, 1)).join('') + metalAt(x, y);
const gasTwo = (x, y) => [-4.6, 4.6].map(d => disk(['#ffffff', BLUE], x + d, y - 3.6, 2.2, 1)).join('') + oxyAt(x, y);
const byProduct = (x, y) => disk(['#cbd5e1', SLATE], x, y, 2.5, 1) + disk(['#ffffff', BLUE], x + 4.4, y - 1.6, 2, 1);
// 已完成的膜：每一列是金屬與氧各一層
const doneRows = n => box('si', 6, 74, 138, 11) + Array.from({ length: n }, (_, j) => SITES.map(x => metalAt(x, 68 - j * 14)).join('') + SITES.slice(0, 7).map(x => oxyAt(x + 8.3, 62 - j * 14)).join('')).join('');
const pumpPort = box('steel', 126, 8, 18, 5, 1) + box('steel', 126, 31, 18, 5, 1);
const aldFirstGas = () => doneRows(1) + SITES.map(x => gasOne(x, 53)).join('') + gasOne(34, 21) + gasOne(76, 16) + gasOne(118, 22) + line('M42 28Q52 58 60 28', SLATE, 1.6) + go(59, 32, 62.6, 20, SLATE, 1.6) + line('M85 25Q95 58 103 28', SLATE, 1.6) + go(102, 32, 105.6, 20, SLATE, 1.6);
const aldPurgeFirst = () => doneRows(1) + SITES.map(x => gasOne(x, 53)).join('') + pumpPort + gasOne(26, 27) + gasOne(66, 20) + gasOne(98, 28) + go(38, 24, 53, 21, TEAL, 2) + go(78, 20, 88, 22, TEAL, 2) + go(110, 23, 141, 22, TEAL, 2.2);
const aldSecondGas = () => doneRows(1) + SITES.map((x, i) => (i < 5 ? metalAt(x, 54) : gasOne(x, 53))).join('') + SITES.slice(0, 4).map(x => oxyAt(x + 8.3, 48)).join('') + gasTwo(94, 25) + go(94, 31, 94, 42, BLUE, 1.7) + gasTwo(118, 17) + go(118, 23, 118, 34, BLUE, 1.7) + gasTwo(66, 13)
  + byProduct(20, 24) + go(21, 38, 21, 30, SLATE, 1.5) + byProduct(44, 20) + go(45, 36, 45, 26, SLATE, 1.5);
const aldPurgeSecond = () => doneRows(2) + pumpPort + byProduct(22, 28) + byProduct(50, 18) + gasTwo(78, 29) + byProduct(102, 19) + go(31, 25, 43, 21, TEAL, 2) + go(60, 20, 70, 25, TEAL, 2) + go(110, 21, 141, 22, TEAL, 2.2);

export const PICTORIALS = { aldFirstGas, aldPurgeFirst, aldSecondGas, aldPurgeSecond, pvdChamber, filmStack, thermalOxidation, cvdTypes, epitaxy, filmMetrics, filmDefects, filmClauses, filmLaws, filmFailures };
export { filmStack, thermalOxidation, cvdTypes, epitaxy, filmMetrics, filmDefects, filmClauses, filmLaws, filmFailures };
