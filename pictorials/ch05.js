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
  TEAL_XL,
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
  lawColumns,
  defectSheet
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
  const W = 296, X = [16, 328], y0 = 12, ty = y0 + 56;
  const name = (a, b) => (en ? `${L(a)} (${L(b)})` : `${L(a)}（${L(b)}）`);
  const flow = (d, x, y, color) => line(d, color, 6) + `<path d="M${x + 11} ${y}l-13 -8v16z" fill="${color}"/>`;
  const GAS = '#0f766e', OUT = '#64748b';
  // 左：LPCVD 熱壁管，一批晶圓立在管裡，上下兩排加熱器；氣體從左邊進、廢氣從右邊抽走
  const lx = X[0], ly = ty + 14;
  let left = t(lx + 14, y0 + 24, name('lpcvd', 'lpName'), 13.5, INK, 'start', 700) + t(lx + 14, y0 + 43, L('lpEnergy'), 12, AMBER, 'start', 700);
  left += `<rect x="${lx + 44}" y="${ty}" width="208" height="96" rx="10" fill="#ffedd5" stroke="${WARM}" stroke-width="1.4"/>` + Array.from({ length: 11 }, (_, i) => [ty + 9, ty + 87].map(y => disk(['#fb923c', WARM], lx + 58 + i * 18, y, 4.6)).join('')).join('')
    + `<rect x="${lx + 34}" y="${ty + 19}" width="228" height="58" rx="22" fill="#ffffff" stroke="${SLATE}" stroke-width="1.6"/>` + line(`M${lx + 66} ${ty + 70}H${lx + 230}`, SLATE, 3)
    + Array.from({ length: 13 }, (_, i) => `<rect x="${lx + 71 + i * 12.4}" y="${ty + 27}" width="4.6" height="42" rx="1.5" fill="${SI}" stroke="${INK_2}" stroke-width=".9"/><path d="M${lx + 77 + i * 12.4} ${ty + 28}v40" stroke="${TEAL}" stroke-width="1.6"/>`).join('')
    + flow(`M${lx + 8} ${ty + 48}H${lx + 40}`, lx + 42, ty + 48, GAS) + flow(`M${lx + 252} ${ty + 48}H${lx + 276}`, lx + 278, ty + 48, OUT);
  const gin = para(lx + 12, ty + 116, L('gasesIn'), 128, 11.5, TEAL_D, 'start', 700), out = para(lx + W - 12, ty + 116, L('exhaust'), 118, 11.5, INK_2, 'end', 700);
  left += gin.svg + out.svg;
  // 右：PECVD 平行板單片腔，氣體從上方噴灑頭進來，電漿在兩片電極之間
  const px = X[1], cx = px + 148;
  let right = t(px + 14, y0 + 24, name('pecvd', 'peName'), 13.5, INK, 'start', 700) + t(px + 14, y0 + 43, L('peEnergy'), 12, ION, 'start', 700);
  const pt = ty + 14, ph = 118;
  right += `<rect x="${px + 32}" y="${pt}" width="232" height="${ph}" rx="8" fill="${LIGHT}" stroke="${SLATE}" stroke-width="1.6"/>` + shape('steel', `M${px + 66} ${pt + 14}h164v14h-164z`, 1.4) + Array.from({ length: 10 }, (_, i) => line(`M${px + 78 + i * 15.6} ${pt + 30}v5`, GAS, 1.8)).join('')
    + `<ellipse cx="${cx}" cy="${pt + 59}" rx="88" ry="22" fill="${PLASMA}" stroke="${ION}" stroke-opacity=".5"/>` + [[-66, -4], [-48, 9], [-52, -11], [50, -10], [64, 5], [46, 11]].map(([a, b]) => disk(['#ffffff', ION], cx + a, pt + 59 + b, 3.4)).join('') + t(cx, pt + 63, L('plasma'), 13, ION, 'middle', 700)
    + box('si', cx - 60, pt + 86, 120, 7, 1) + box([TEAL_L, TEAL], cx - 60, pt + 82, 120, 4, 0, 1) + shape('steel', `M${px + 66} ${pt + 93}h164v12h-164z`, 1.4) + line(`M${cx} ${pt + 105}v${ph - 105}`, SLATE, 7)
    + line(`M${cx} ${pt - 12}V${pt + 2}`, GAS, 6) + `<path d="M${cx} ${pt + 13}l-8 -13h16z" fill="${GAS}"/>` + flow(`M${px + 250} ${pt + 104}H${px + 276}`, px + 278, pt + 104, OUT);
  // 下半：放大看晶圓表面。左片是整批都長得一樣厚的薄膜；右片已經有金屬線，薄膜在低溫下蓋上去
  const zy = Math.max(ty + 116 + Math.max(gin.height, out.height) + 8, pt + ph + 18), zw = 118, zh = 74;
  const zoomBox = x => `<rect x="${x}" y="${zy}" width="${zw}" height="${zh}" rx="6" fill="#ffffff" stroke="${LINE}" stroke-width="1.2"/>`;
  left += zoomBox(lx + 12) + box('si', lx + 20, zy + 44, 102, 22) + box([TEAL_L, TEAL], lx + 20, zy + 32, 102, 12) + [[34, 12], [58, 20], [82, 10], [104, 18]].map(([a, b]) => disk([TEAL_L, TEAL], lx + a, zy + b, 3.4) + disk(['#bae6fd', BLUE], lx + a + 5, zy + b - 3, 2.4)).join('');
  right += zoomBox(px + 12) + box('si', px + 20, zy + 48, 102, 18) + `<path d="M${px + 20} ${zy + 48}V${zy + 40}H${px + 24}V${zy + 22}H${px + 68}V${zy + 40}H${px + 74}V${zy + 22}H${px + 118}V${zy + 40}H${px + 122}V${zy + 48}Z" fill="${TEAL_L}" stroke="${TEAL}" stroke-width="1.2"/>` + [32, 82].map(a => box('cu', px + a, zy + 30, 28, 18)).join('');
  const list = (x, rows) => { let y = zy + 11, svg = ''; rows.forEach(([key, fill, weight]) => { const p = para(x, y, L(key), 150, 12, fill, 'start', weight); svg += p.svg; y += p.height + 4; }); return { svg, bottom: y - 11 }; };
  const a = list(lx + zw + 22, [['solidFilm', TEAL_D, 700], ['lpGood', INK_2, 400], ['lpHot', RED, 700]]), b = list(px + zw + 22, [['peLow', TEAL_D, 700], ['fitMetal', INK_2, 400], ['metalCant', RED, 700]]);
  const h = Math.max(zy + zh, a.bottom, b.bottom) + 10 - y0;
  return { svg: X.map(x => card(x, y0, W, h, '#ffffff', LINE)).join('') + left + a.svg + right + b.svg, height: Math.ceil(y0 + h + 12), phone: X.map(x => `${x - 0.8} ${y0 - 0.8} ${W + 1.6} ${(h + 1.6).toFixed(1)}`).join(';') };
}

// ch05 磊晶：左邊原子排列的剖面，新膜的原子落在底下晶圓同一組格線上；右邊是交替堆疊的矽與矽鍺層
function epitaxy(spec, en, kit) {
  const { L, t, para } = tools(spec, en, kit);
  let svg = para(16, 24, L('specialCvd'), 390, 14, INK, 'start', 700).svg;
  const s = 23, cols = 11, x0 = 32, y0 = 86, film = 3, rows = 7, bottom = y0 + (rows - 1) * s + 14;
  const at = (i, j) => [x0 + i * s, y0 + j * s];
  // 底色分開新膜與底下晶圓；直的虛線是同一組格線，一路從晶圓延伸到新膜
  svg += `<rect x="16" y="${y0 - 48}" width="${(cols - 1) * s + 32}" height="${bottom - y0 + 48}" rx="8" fill="#ffffff" stroke="${LINE}"/>` + `<path d="M17 ${y0 + 2.5 * s}H${(cols - 1) * s + 47}V${y0 - 14}H17Z" fill="#ecfbf7"/><path d="M17 ${y0 + 2.5 * s}H${(cols - 1) * s + 47}V${bottom - 8}a7 7 0 0 1 -7 7H24a7 7 0 0 1 -7 -7Z" fill="#eef2f6"/>`;
  // 最上面一層還沒長滿：右邊留四個空位，原子正往格點落下
  const has = (i, j) => j > 0 || i < 7;
  let bonds = '', atoms = '';
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) if (has(i, j)) {
    const [x, y] = at(i, j), c = j < film ? TEAL : INK_2;
    if (i + 1 < cols && has(i + 1, j)) bonds += `M${x} ${y}h${s}`;
    if (j + 1 < rows) bonds += `M${x} ${y}v${s}`;
    atoms += disk([j < film ? TEAL_L : SI, c], x, y, 7, 1.4);
  }
  svg += line(bonds, '#94a3b8', 2) + atoms + [7, 8, 9, 10].map(i => `<circle cx="${x0 + i * s}" cy="${y0}" r="6.5" fill="none" stroke="${TEAL}" stroke-width="1.2" stroke-dasharray="3 2.4"/>`).join('')
    + [[7, 26], [9, 34]].map(([i, d]) => disk([TEAL_L, TEAL], x0 + i * s, y0 - d, 7, 1.4) + go(x0 + i * s, y0 - d + 9, x0 + i * s, y0 - 7, TEAL, 1.8)).join('') + disk([TEAL_L, TEAL], x0 + 2.4 * s, y0 - 32, 7, 1.4) + go(x0 + 2.8 * s, y0 - 30, x0 + 6 * s, y0 - 24, TEAL, 1.8)
    + line(`M17 ${y0 + 2.5 * s}H${(cols - 1) * s + 47}`, INK, 1.8, '6 3');
  const lx = x0 + (cols - 1) * s + 24;
  svg += line(`M${lx - 2} ${y0 - 10}h6V${y0 + 2 * s + 10}h-6`, TEAL, 1.6) + para(lx + 11, y0 + s + 4, L('newFilm'), 92, 13, TEAL_D, 'start', 700).svg + line(`M${lx - 2} ${y0 + 3 * s - 10}h6V${y0 + 6 * s + 10}h-6`, INK_2, 1.6) + para(lx + 11, y0 + 4.5 * s + 4, L('wafer'), 92, 13, INK_2, 'start', 700).svg;
  const cont = para(16, bottom + 22, L('continues'), 380, 13, INK, 'start', 700), single = para(16, bottom + 22 + cont.height, L('singleCrystal'), 380, 13, TEAL_D, 'start', 700);
  svg += cont.svg + single.svg;
  // 右：先進電晶體裡交替堆疊的矽與矽鍺；由下往上先長矽鍺，再與矽交替（審查意見：矽不會直接疊在矽基板上）
  const rx = 440, rw = 184, lh = 23, sy = 40;
  svg += t(rx + rw / 2, 24, L('advanced'), 14, INK, 'middle', 700) + Array.from({ length: 6 }, (_, i) => box(i % 2 ? 'epi' : 'si', rx, sy + i * lh, rw, lh, 0, 1.3) + (i < 2 ? t(rx + rw / 2, sy + i * lh + 16, L(i ? 'sige' : 'si'), 12.5, INK, 'middle', 700) : '')).join('') + shape('si', `M${rx} ${sy + 6 * lh}h${rw}v36q-23 -8 -46 0t-46 0t-46 0t-46 0Z`, 1.3);
  const stack = para(rx + rw / 2, bottom + 22, L('stack'), rw, 13, INK);
  svg += stack.svg;
  const end = bottom + 10 + Math.max(cont.height + single.height, stack.height);
  return { svg, height: Math.ceil(end + 12), phone: `14 8 398 ${(end - 4).toFixed(1)} .87;${rx - 3} 8 ${rw + 6} ${(end - 4).toFixed(1)}` };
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
  const film = MAT.die, base = (x = 12, w = 126) => box('si', x, 60, w, 20), target = line('M5 38H145', SLATE, 1.3, '4 3');
  const v = (x, a, b) => go(x, a, x, b, WARM, 1.8);
  return defectSheet(tools(spec, en, kit), [['thick', 'thickResult'], ['uniform', 'uniformResult'], ['particles', 'particlesResult'], ['peel', 'peelResult'], ['voids', 'voidsResult']], [
    // 正常：膜頂剛好在目標虛線上
    base() + box(film, 12, 38, 126, 22) + target,
    // 膜厚偏厚或偏薄：左片高過虛線、右片低於虛線
    base(12, 58) + base(80, 58) + box(film, 12, 24, 58, 36) + box(film, 80, 50, 58, 10) + target + v(41, 37, 25) + v(109, 39, 49),
    // 均勻度差：同一片晶圓中間厚、邊緣薄
    base() + shape(film, 'M12 60V51Q75 5 138 51V60Z') + target + v(75, 37, 29) + v(20, 39, 47) + v(130, 39, 47),
    // 微粒：夾在膜裡，表面跟著鼓起
    base() + shape(film, 'M12 60V38H48C60 38 60 18 75 18S90 38 102 38H138V60Z') + target + disk([WARM, '#7c2d12'], 75, 49, 10) + `<circle cx="75" cy="44" r="25" fill="none" stroke="${WARM}" stroke-width="1.6" stroke-dasharray="4 2.5"/>`,
    // 薄膜剝落或龜裂：中間裂開，右端翹離基板
    base() + shape(film, 'M12 60V38H86V60Z') + shape(film, 'M90 60C108 58 122 42 130 16L143 24C134 42 122 60 104 60Z') + [36, 60].map(x => line(`M${x} 38l5 7 -5 7 4 8`, WARM, 2)).join('') + v(116, 62, 50),
    // 空洞：開口先封住，溝裡留下空洞
    shape('si', 'M12 82V34H50V74H100V34H138V82Z') + shape(film, 'M12 34V22H138V34H100V74H50V34Z') + shape(['#ffffff', WARM], 'M75 32C64 46 66 62 75 67C84 62 86 46 75 32Z', 2)
  ]);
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
// 4.9.0：上下兩個溝槽的深度與寬度完全相同，孔沒有變淺，差別只在長膜的方法；ALD 那一欄的孔畫得更窄。手機改成左右對照
function filmFailures(spec, en, kit) {
  const { L, t, para, breakAt, lead } = tools(spec, en, kit);
  const cols = [['b1', 'l1'], ['b2', 'l2'], ['b3', 'l3']], bodyH = 312, td = 94, base = td + 14;
  const thin = (d, c, sw = 2.4) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linejoin="miter"/>`;
  // 同一個溝槽在異常與修好兩張圖裡的位置；sx 是左緣、top 是孔口的高度
  const hole = (i, sx) => { const w = i === 2 ? 90 : 104, tw = i === 1 ? 24 : 38, l = sx + (w - tw) / 2; return { w, l, m: l + tw / 2, rr: l + tw, ex: sx + w }; };
  const trench = (i, sx, top) => { const { l, rr, ex } = hole(i, sx); return shape(i === 2 ? 'ox' : 'si', `M${sx} ${top}H${l}V${top + td}H${rr}V${top}H${ex}V${top + base}H${sx}z`); };
  const failed = (i, sx, top) => {
    const { l, m, rr, ex } = hole(i, sx), out = trench(i, sx, top);
    // 孔口兩側的懸垂越長越厚、碰在一起，下面封住一個鑰匙孔狀的空洞
    if (i === 0) return out + shape('ox', `M${sx} ${top}V${top - 8}H${l - 7}Q${l + 4} ${top - 22} ${m} ${top - 8}Q${rr - 4} ${top - 22} ${rr + 7} ${top - 8}H${ex}V${top}H${rr}V${top + td}H${l}V${top}z`)
      + line(`M${m} ${top - 8}V${top + 14}`, MAT.ox[1], 1.2) + shape(['#ffffff', RED], `M${m} ${top + 12}C${m - 3} ${top + 27} ${m - 10} ${top + 35} ${m - 10} ${top + 52}S${m - 6} ${top + 83} ${m} ${top + 83}S${m + 10} ${top + 70} ${m + 10} ${top + 52}S${m + 3} ${top + 27} ${m} ${top + 12}z`, 1.6)
      + lead(l - 1, top - 14, l - 6, top - 24) + t(sx, top - 28, L('overhang'), 11, INK, 'start', 700) + lead(m + 9, top + 52, ex + 4, top + 52) + t(ex + 7, top + 56, L('keyhole'), 11, RED, 'start', 700);
    // ALD 膜在深孔側壁由上往下變薄，孔底最薄（厚度誇大）
    if (i === 1) return out + shape('hk', `M${sx} ${top}V${top - 6}H${l + 6}L${l + 1.2} ${top + td - 1.2}H${rr - 1.2}L${rr - 6} ${top - 6}H${ex}V${top}H${rr}V${top + td}H${l}V${top}z`)
      + lead(rr - 3, top + td - 2, ex + 4, top + td - 24) + breakAt(ex + 7, top + td - 34, L('thin'), ['未飽和', '變薄'], 58, 11, RED, 'start', 700).svg;
    // 4.7.0：晶種層畫成看得見的銅膜。表面與上段側壁連續，下段側壁變薄、斷成幾小塊，中間露出介電層；
    // 銅只從有晶種的地方長出來，所以空洞正好在斷開的那一段
    const cut = top + 42, SEED = ['#e0752f', MAT.cu[1]], s = 4.5;
    return out + shape('cu', `M${sx} ${top - s}V${top - 13}H${ex}V${top - s}H${rr - s}V${cut - 4}Q${m} ${cut + 12} ${l + s} ${cut - 4}V${top - s}z`, 0.01) + line(`M${sx} ${top - 13}H${ex}M${l + s} ${cut - 4}Q${m} ${cut + 12} ${rr - s} ${cut - 4}`, MAT.cu[1], 1.4)
      + shape(SEED, `M${sx} ${top}V${top - s}H${l + s}V${cut}H${l}V${top}z`, 1) + shape(SEED, `M${ex} ${top}V${top - s}H${rr - s}V${cut}H${rr}V${top}z`, 1)
      + [[l, 8, 9, 3.6], [l, 25, 6, 2.8], [l, 39, 5, 2.4], [rr - 3.6, 6, 7, 3.6], [rr - 2.8, 26, 7, 2.8], [rr - 2.4, 41, 4, 2.4]].map(([a, d, h, sw]) => box(SEED, a, cut + d, sw, h, 0, 0.8)).join('')
      + lead(m + 6, top + td - 9, ex + 4, top + td - 2) + para(ex + 7, top + td + 2, L('bottomVoid'), 78, 11, RED, 'start', 700).svg
      + line(`M${rr + 1} ${cut + 18}H${ex + 4}`, INK, 1.1) + breakAt(ex + 7, cut - 22, L('seedBreak'), ['（', '在細孔', '斷裂'], 82, 11, INK, 'start', 700).svg;
  };
  const fixed = (i, sx, top) => {
    const { l, m, rr, ex } = hole(i, sx), out = trench(i, sx, top), film = d => `M${sx} ${top}V${top - d}`;
    if (i === 0) return out + shape('ox', `${film(8)}H${ex}V${top}H${rr}V${top + td}H${l}V${top}z`);
    // 孔口的厚度與異常圖相同（自限），側壁與孔底補到一樣厚
    if (i === 1) return out + shape('hk', `${film(6)}H${l + 6}V${top + td - 6}H${rr - 6}V${top - 6}H${ex}V${top}H${rr}V${top + td}H${l}V${top}z`);
    // 襯墊連續、銅從孔底填滿
    return out + shape('cu', `${film(8)}H${ex}V${top}H${rr}V${top + td}H${l}V${top}z`) + thin(`M${sx} ${top}H${l + 1}V${top + td - 1}H${rr - 1}V${top}H${ex}`, MAT.w[1], 3.4) + go(m, top + td - 10, m, top + 8, MAT.cu[1], 2.2);
  };
  const tree = lawColumns(L, para, 12, 'root', cols, bodyH, (i, x, y) => {
    const sx = x + (i === 2 ? 14 : 24), { m, ex } = hole(i, sx), top = y + 48, fix = y + 196;
    return failed(i, sx, top) + go(m, top + base + 5, m, fix - 14, TEAL, 3.4) + fixed(i, sx, fix) + good(ex + 26, fix + 40, 10);
  });
  // 手機：一張卡一種異常，左邊異常、右邊是同一個溝槽修好的樣子
  let phone = card(30, 1000, 280, 32, TEAL_XL, TEAL, 6) + t(170, 1020, L('root'), 12, INK, 'middle', 800);
  cols.forEach(([b, l], i) => {
    const y = 1044 + i * 232, sx = i === 2 ? 10 : 14, fx = i === 2 ? 236 : 222, top = y + 76;
    phone += card(1, y, 338, 222, '#ffffff', LINE) + `<path d="M2 ${y + 28} H338" stroke="${LINE}"/><rect x="2" y="${y + 192}" width="336" height="29" rx="7" fill="${LIGHT}"/>`
      + t(170, y + 19, L(b), 12, AMBER, 'middle', 700) + t(170, y + 210, L(l), 11, INK_2)
      + failed(i, sx, top) + go(fx - 32, top + 14, fx - 8, top + 14, TEAL, 3.4) + fixed(i, fx, top) + good(hole(i, fx).m, y + 48, 10);
  });
  return { svg: `<g class="wide-only">${tree.svg}</g><g class="phone-only">${phone}</g>`, height: tree.bottom + 8 };
}

// ── 小場景（4.5.0）：ALD 的四個階段，同一塊表面放大看 ──
// 紫圈是第一種氣體的金屬原子，灰點是它帶著的配位基；藍圈是第二種氣體的氧，白點是氫
const SITES = Array.from({ length: 8 }, (_, i) => 17 + i * 16.6);
const metalAt = (x, y) => disk('hk', x, y, 5.6, 1.3), oxyAt = (x, y, r2 = 4) => disk(['#7dd3fc', BLUE], x, y, r2, 1.2);
const gasOne = (x, y) => [-6, 6].map(d => line(`M${x} ${y}l${d} -6`, MUTED, 1.4) + disk(['#cbd5e1', SLATE], x + d, y - 6.4, 2.5, 1)).join('') + metalAt(x, y);
const gasTwo = (x, y) => [-4.6, 4.6].map(d => disk(['#ffffff', BLUE], x + d, y - 3.6, 2.2, 1)).join('') + oxyAt(x, y);
const byProduct = (x, y) => disk(['#cbd5e1', SLATE], x, y, 2.5, 1) + disk(['#ffffff', BLUE], x + 4.4, y - 1.6, 2, 1);
// 手機的循環圖：四格排成兩列，格與格之間的箭頭（右、下、左、上）畫在圖外 y 1000，由 phone 切法放進去；座標換回圖的單位
const ringArrows = () => `<g class="phone-only" transform="scale(${150 / 124}) translate(-30 -110)">${go(1, 1041, 15, 1041, TEAL, 2) + go(45, 1041, 31, 1041, TEAL, 2) + go(68, 1033, 68, 1001, TEAL, 2) + go(98, 1001, 98, 1033, TEAL, 2)}</g>`;
// 已完成的膜：每一列是金屬與氧各一層
const doneRows = n => box('si', 6, 74, 138, 11) + Array.from({ length: n }, (_, j) => SITES.map(x => metalAt(x, 68 - j * 14)).join('') + SITES.slice(0, 7).map(x => oxyAt(x + 8.3, 62 - j * 14)).join('')).join('');
const pumpPort = box('steel', 126, 8, 18, 5, 1) + box('steel', 126, 31, 18, 5, 1);
const aldFirstGas = () => doneRows(1) + SITES.map(x => gasOne(x, 53)).join('') + gasOne(34, 21) + gasOne(76, 16) + gasOne(118, 22) + line('M42 28Q52 58 60 28', SLATE, 1.6) + go(59, 32, 62.6, 20, SLATE, 1.6) + line('M85 25Q95 58 103 28', SLATE, 1.6) + go(102, 32, 105.6, 20, SLATE, 1.6);
const aldPurgeFirst = () => doneRows(1) + SITES.map(x => gasOne(x, 53)).join('') + pumpPort + gasOne(26, 27) + gasOne(66, 20) + gasOne(98, 28) + go(38, 24, 53, 21, TEAL, 2) + go(78, 20, 88, 22, TEAL, 2) + go(110, 23, 141, 22, TEAL, 2.2);
const aldSecondGas = () => doneRows(1) + SITES.map((x, i) => (i < 5 ? metalAt(x, 54) : gasOne(x, 53))).join('') + SITES.slice(0, 4).map(x => oxyAt(x + 8.3, 48)).join('') + gasTwo(94, 25) + go(94, 31, 94, 42, BLUE, 1.7) + gasTwo(118, 17) + go(118, 23, 118, 34, BLUE, 1.7) + gasTwo(66, 13)
  + byProduct(20, 24) + go(21, 38, 21, 30, SLATE, 1.5) + byProduct(44, 20) + go(45, 36, 45, 26, SLATE, 1.5);
const aldPurgeSecond = () => doneRows(2) + pumpPort + byProduct(22, 28) + byProduct(50, 18) + gasTwo(78, 29) + byProduct(102, 19) + go(31, 25, 43, 21, TEAL, 2) + go(60, 20, 70, 25, TEAL, 2) + go(110, 21, 141, 22, TEAL, 2.2) + ringArrows();

export const PICTORIALS = { aldFirstGas, aldPurgeFirst, aldSecondGas, aldPurgeSecond, pvdChamber, filmStack, thermalOxidation, cvdTypes, epitaxy, filmMetrics, filmDefects, filmClauses, filmLaws, filmFailures };
export { filmStack, thermalOxidation, cvdTypes, epitaxy, filmMetrics, filmDefects, filmClauses, filmLaws, filmFailures };
