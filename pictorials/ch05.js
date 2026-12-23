// ch05 的段落實物示意圖繪製函式（自 pictorials.js 依章拆出，函式內容未改）；共用配色與工具在 pictorials/shared.js。
// 章節頁經 section-diagrams.js 的 loadSectionDiagrams 只載入本章這一檔。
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
  AMBER_L,
  AMBER_XL,
  PINK,
  PINK_L,
  RED,
  SI,
  LIGHT,
  tools,
  waferTop,
  COPPER,
  PLASMA,
  VIOLET,
  GREEN,
  hatchedResist,
  card,
  lawColumns
} from './shared.js';


// ch05 為什麼需要薄膜：主剖面只畫成品中仍存在的層；硬遮罩放在右上小圖（只在製程中使用），三色分組圖例（技術審查修正）
function filmStack(spec, en, kit) {
  const { L, t, para, lead } = tools(spec, en, kit);
  const X0 = 136, X1 = 404;
  let svg = `<rect x="${X0}" y="172" width="${X1 - X0}" height="28" fill="${SI}" stroke="${INK_2}"/>`
    + `<rect x="${X0}" y="100" width="${X1 - X0}" height="72" fill="${TEAL_XL}" stroke="${TEAL}"/>`
    // 氮化矽屬絕緣層，同時當蝕刻停止層：填色用絕緣色、外框用輔助製程的粉紅（審查意見）
    + `<rect x="${X0}" y="92" width="${X1 - X0}" height="8" fill="${TEAL_L}" stroke="${PINK}" stroke-width="1.3"/>`
    + `<rect x="${X0}" y="40" width="${X1 - X0}" height="52" fill="${TEAL_XL}" stroke="${TEAL}"/>`
    // 多晶矽閘極與基板之間有一層很薄的閘極絕緣層（審查意見：原本直接貼在基板上）
    + `<rect x="226" y="142" width="56" height="26" rx="2" fill="${AMBER_L}" stroke="${AMBER}"/><rect x="222" y="168" width="64" height="4" fill="${TEAL_L}" stroke="${TEAL}" stroke-width=".8"/>`
    + [[150, 40], [214, 80], [316, 36], [364, 30]].map(([x, w]) => `<rect x="${x}" y="48" width="${w}" height="28" rx="2" fill="${COPPER}" stroke="${RED}"/>`).join('')
    + `<rect x="247" y="76" width="14" height="66" fill="${COPPER}" stroke="${RED}"/>`;
  // 左側標籤欄，以引線接到各層
  const tag = (y, key, fill, toX, toY, weight = 600) => para(16, y, L(key), 112, 11, fill, 'start', weight).svg + lead(118, y - 4, toX, toY);
  svg += tag(66, 'metal', RED, 150, 62) + tag(98, 'nitride', TEAL, X0, 96) + para(16, 112, L('etchStop'), 112, 10.5, PINK, 'start', 600).svg
    + tag(140, 'oxide', TEAL, X0, 136) + tag(166, 'poly', AMBER, 226, 158);
  // 右上：硬遮罩小圖，畫在待蝕刻層上、光阻下
  // 標題與說明在上，小剖面在下（標題同為粉紅色，對應硬遮罩那一層）；光阻畫斜線，不和導電的銅色混淆（審查意見）
  svg += `<rect x="424" y="22" width="200" height="114" rx="8" fill="#ffffff" stroke="${LINE}"/>`
    + `<rect x="444" y="108" width="160" height="18" fill="${TEAL_XL}" stroke="${TEAL}"/>`
    + [452, 512, 572].map(x => `<rect x="${x}" y="100" width="24" height="8" fill="${PINK_L}" stroke="${PINK}"/>` + hatchedResist(x, 84, 24, 16)).join('');
  svg += t(524, 42, L('hardMask'), 12, PINK, 'middle', 700) + para(524, 58, L('helpPrecise'), 180, 10, INK_2).svg;
  // 圖例：絕緣、導電、輔助製程
  let y = 156;
  [['insulate', 'insulateDoes', TEAL_XL, TEAL], ['conduct', 'conductDoes', COPPER, RED], ['support', 'supportDoes', PINK_L, PINK]].forEach(([name, note, fill, stroke]) => {
    const head = para(446, y, L(name), 176, 11.5, INK, 'start', 700);
    const body = para(446, y + head.height, L(note), 176, 10.5, INK_2, 'start');
    // 導電一類有金屬與多晶矽兩種顏色，圖例方塊左右各半
    svg += (name === 'conduct' ? `<rect x="426" y="${y - 10}" width="6" height="12" fill="${COPPER}" stroke="${RED}"/><rect x="432" y="${y - 10}" width="6" height="12" fill="${AMBER_L}" stroke="${AMBER}"/>` : `<rect x="426" y="${y - 10}" width="12" height="12" fill="${fill}" stroke="${stroke}"/>`) + head.svg + body.svg;
    y += head.height + body.height + 6;
  });
  return { svg, height: Math.ceil(Math.max(212, y) + 4) };
}

// ch05 熱氧化：左邊直立爐管（晶圓水平疊放，氧氣或水蒸氣擇一通入）；右邊乾式、濕式剖面，虛線是原本的矽表面，
// 氧化層虛線上方略厚於下方、新的矽介面低於原表面（技術審查修正；不標數字）
function thermalOxidation(spec, en, kit) {
  const { L, t, para, arrow } = tools(spec, en, kit);
  let svg = para(108, 18, L('gasIn'), 184, 11, INK, 'middle', 600).svg;
  svg += `<rect x="40" y="60" width="136" height="150" rx="10" fill="${AMBER_XL}" stroke="${AMBER}" stroke-width="1.3"/>`
    + Array.from({ length: 11 }, (_, i) => `<path d="M48 ${72 + i * 12} q-6 6 0 12 M168 ${72 + i * 12} q6 6 0 12" fill="none" stroke="${AMBER}" stroke-width="1.3"/>`).join('')
    + `<path d="M60 210 V96 a48 30 0 0 1 96 0 V210" fill="#ffffff" stroke="${MUTED}" stroke-width="1.4"/>`
    + `<path d="M78 92 V204 M138 92 V204" stroke="${MUTED}" stroke-width="1.8"/>`
    + Array.from({ length: 16 }, (_, i) => `<path d="M76 ${96 + i * 6.6} h64" stroke="${INK_2}" stroke-width="1.8"/>`).join('')
    + `<path d="M108 40 V64" stroke="${TEAL}" stroke-width="2"/>` + arrow(108, 56, 108, 76, TEAL, 2)
    + [[96, 84], [122, 86]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${RED}"/><circle cx="${x + 5}" cy="${y}" r="2.6" fill="${RED}"/>`).join('');
  let y = 230;
  const name = para(108, y, L('furnace'), 180, 12.5, INK, 'middle', 700); y += name.height;
  const batch = para(108, y, L('batchTool'), 180, 11, INK_2); y += batch.height;
  const hundred = para(108, y, L('hundred'), 180, 11, INK_2); y += hundred.height;
  svg += name.svg + batch.svg + hundred.svg;
  const leftBottom = y;
  // 右：乾式與濕式的剖面
  const panel = (x, title, gas, total, rate, trait, consumed) => {
    const top = 130 - Math.round(total * 0.55), bottom = 130 + Math.round(total * 0.45);
    let out = `<rect x="${x}" y="12" width="196" height="0" rx="8" fill="#ffffff" stroke="${LINE}"/>`;
    out += t(x + 98, 32, L(title), 13, INK, 'middle', 700) + t(x + 98, 50, L(gas), 11, INK_2);
    out += `<rect x="${x + 16}" y="${bottom}" width="100" height="${176 - bottom}" fill="${SI}" stroke="${INK_2}"/>`
      + `<rect x="${x + 16}" y="${top}" width="100" height="${bottom - top}" fill="${TEAL_L}" stroke="${TEAL}"/>`
      + `<path d="M${x + 10} 130 h112" stroke="${INK}" stroke-width="1.2" stroke-dasharray="5 3"/><path d="M${x + 16} ${bottom} h100" stroke="${TEAL}" stroke-width="2.4"/>`
      + t(x + 66, 168, L('silicon'), 11, INK);
    out += total > 30 ? t(x + 66, top + 16, L('sio2'), 10.5, TEAL_D, 'middle', 600) : '';
    if (consumed) out += `<path d="M${x + 120} 130 h5 v${bottom - 130} h-5" fill="none" stroke="${TEAL}" stroke-width="1.4"/>` + para(x + 130, 136, L('consumed'), 64, 10, TEAL, 'start', 600).svg;
    let ty = 196;
    const r = para(x + 98, ty, L(rate), 180, 12, INK, 'middle', 700); ty += r.height;
    const tr = para(x + 98, ty, L(trait), 176, 10.5, INK_2); ty += tr.height;
    return { svg: out + r.svg + tr.svg, bottom: ty };
  };
  const dry = panel(220, 'dry', 'useO2', 16, 'slow', 'quality', false);
  const wet = panel(428, 'wet', 'useSteam', 44, 'fast', 'thicker', true);
  // 乾式太薄，「二氧化矽」用引線標在右側
  const dryLabel = `<path d="M336 128 h18" stroke="${MUTED}" stroke-dasharray="2 2"/>` + t(358, 132, L('sio2'), 10.5, TEAL, 'start', 600);
  const panelBottom = Math.max(dry.bottom, wet.bottom) + 6;
  // 中文補上主詞「氧化層」；英文的介面句本身已有 the oxide
  const iface = para(422, panelBottom + 18, en ? L('interface') : `${L('oxideLayer')}${L('interface')}`, 400, 11, TEAL, 'middle', 600);
  svg += (dry.svg + wet.svg).replace(/height="0"/g, `height="${panelBottom - 12}"`) + dryLabel + iface.svg;
  return { svg, height: Math.ceil(Math.max(leftBottom, panelBottom + 18 + iface.height) + 4) };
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
    + Array.from({ length: 6 }, (_, i) => `<rect x="${rx}" y="${66 + i * 17}" width="120" height="17" fill="${i % 2 ? AMBER_L : '#e2e8f0'}" stroke="${i % 2 ? AMBER : INK_2}"/>`).join('');
  const stack = para(rx + 60, 222, L('stack'), 200, 11, INK);
  svg += stack.svg + `<rect x="${rx - 2}" y="${236 + stack.height - 18}" width="12" height="12" fill="#e2e8f0" stroke="${INK_2}"/>` + t(rx + 16, 236 + stack.height - 8, L('si'), 10.5, INK_2, 'start')
    + `<rect x="${rx + 62}" y="${236 + stack.height - 18}" width="12" height="12" fill="${AMBER_L}" stroke="${AMBER}"/>` + t(rx + 80, 236 + stack.height - 8, L('sige'), 10.5, INK_2, 'start');
  return { svg, height: Math.ceil(Math.max(leftBottom, 236 + stack.height) + 8) };
}

// ch05 薄膜要看哪些指標：上半一張剖面標出五個指標；下半是填窄溝的兩種長法
// 上列溝槽中段略寬，薄膜各處等厚，開口先合攏、中段留下空洞；開口頂端不畫懸垂，避免和 PVD 的懸垂混淆（技術審查修正）
function filmMetrics(spec, en, kit) {
  const { L, t, para, dim, lead, mark, legend } = tools(spec, en, kit);
  let svg = '';
  // 主剖面：基板上有一個台階，薄膜蓋在上面；台階上方的薄膜裡夾著一顆微粒
  svg += `<path d="M24 150 V112 H170 V72 H300 V150 Z" fill="${SI}" stroke="${INK_2}"/>`
    + `<path d="M24 112 V100 H158 V60 H300 V72 H170 V112 Z" fill="${TEAL_L}" stroke="${TEAL}"/>`
    + `<circle cx="244" cy="64" r="5" fill="${RED}"/>`;
  // 階梯覆蓋：頂部、側壁、底部三處的厚度（審查意見：原本只有一條引線，看不出比的是哪三處）
  svg += dim(60, 100, 60, 112, INK) + mark(78, 88, 'A') + mark(146, 80, 'C') + mark(262, 44, 'E')
    + dim(210, 60, 210, 72, TEAL) + dim(158, 90, 170, 90, TEAL) + dim(132, 100, 132, 112, TEAL);
  // 均勻度：同一片晶圓不同位置、不同晶圓之間
  const wafer = (cx, cy, shade) => waferTop(cx, cy, 24, '#ffffff', INK_2) + [[0, 0], [-12, -8], [12, -8], [-12, 10], [12, 10]].map(([dx, dy]) => `<circle cx="${cx + dx}" cy="${cy + dy}" r="3.2" fill="${shade}"/>`).join('');
  svg += wafer(366, 86, TEAL) + wafer(426, 86, TEAL) + mark(340, 56, 'B');
  // 應力：晶圓翹曲，薄膜在右端剝落翹起（正文：翹曲或薄膜剝落）
  svg += `<path d="M488 104 Q548 70 608 104" fill="none" stroke="${SI}" stroke-width="9"/><path d="M488 98 Q548 64 594 90" fill="none" stroke="${TEAL}" stroke-width="3"/>`
    + `<path d="M594 90 q10 -2 16 -14" fill="none" stroke="${TEAL}" stroke-width="3"/>` + mark(500, 62, 'D');
  svg += legend([['A', 'thickness'], ['B', 'uniformity'], ['C', 'stepCoverage'], ['D', 'stress'], ['E', 'particles']], 180);
  // 下半：要把窄溝填滿時
  let y = 202;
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

// ch05 六大薄膜沉積與電鍍超填條例總覽：上方保留原本的三組六條例；下方一條帶子畫電鍍超填的三個階段。
// 技術審查修正：加速劑一開始稀疏分布在所有表面，孔底隨銅生長縮小，同樣數量的加速劑才被擠濃；抑制劑集中在表面與孔口；
// 加速劑用紫色，不和銅色混淆；溝槽開在介電層裡；不標數字
function filmClauses(spec, en, kit) {
  const { L, t, para, arrow } = tools(spec, en, kit);
  const cw = 196, gap = 10, cols = [['c1', [['k1a', 'd1a', 'n1a'], ['k1b', 'd1b', 'n1b']]], ['c2', [['k2a', 'd2a', 'n2a'], ['k2b', 'd2b', 'n2b'], ['k2c', 'd2c', 'n2c']]], ['c3', [['k3a', 'd3a', 'n3a']]]];
  const block = (x, items, draw) => {
    let y = 12 + 36, out = '';
    for (const [k, d, nt] of items) {
      const a = para(x + 12, y, L(k), cw - 24, 11, TEAL, 'start', 800), b = para(x + 12, y + a.height, L(d), cw - 24, 10, INK, 'start'), c = para(x + 12, y + a.height + b.height, L(nt), cw - 24, 9.5, MUTED, 'start');
      if (draw) out += a.svg + b.svg + c.svg;
      y += a.height + b.height + c.height + 8;
    }
    return { svg: out, bottom: y };
  };
  const ch = Math.max(...cols.map(([, items]) => block(0, items, false).bottom)) - 12;
  let svg = '';
  cols.forEach(([h, items], i) => { const x = 16 + i * (cw + gap); svg += card(x, 12, cw, ch, '#ffffff', LINE) + t(x + 12, 12 + 22, L(h), 12, INK, 'start', 800) + block(x, items, true).svg; });
  // 下方：電鍍超填的三個階段
  const B = 12 + ch + 16, by = B + 40, dw = 120, tw = 34, td = 52;
  svg += card(16, B, 608, 152, LIGHT, LINE) + t(28, B + 20, L('k3a'), 12, INK, 'start', 800);
  const trench = x => `<path d="M${x} ${by} H${x + (dw - tw) / 2} V${by + td} H${x + (dw + tw) / 2} V${by} H${x + dw} V${by + 72} H${x} Z" fill="#dbe4ee" stroke="${INK_2}"/>`
    + `<path d="M${x} ${by} H${x + (dw - tw) / 2} V${by + td} H${x + (dw + tw) / 2} V${by} H${x + dw}" fill="none" stroke="${COPPER}" stroke-width="2.4"/>`;
  const dot = (x, y, c) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2" fill="${c}"/>`;
  const sup = x => [6, 16, 26, 36, 84, 94, 104, 114].map(d => dot(x + d, by - 4, BLUE)).join('') + [[(dw - tw) / 2 + 3, 5], [(dw + tw) / 2 - 3, 5], [(dw - tw) / 2 + 3, 13], [(dw + tw) / 2 - 3, 13]].map(([a, b]) => dot(x + a, by + b, BLUE)).join('');
  const xa = 30, xb = 196, xc = 362, lw = (dw - tw) / 2 + 4, rw = (dw + tw) / 2 - 4;
  // A：連續的薄晶種層；抑制劑密集在表面與孔口，同樣六顆加速劑稀疏分布在側壁與孔底
  svg += trench(xa) + sup(xa) + [[lw, 26], [rw, 34], [lw, 44], [lw + 8, td - 4], [dw / 2 + 2, td - 4], [rw - 6, td - 4]].map(([a, b]) => dot(xa + a, by + b, VIOLET)).join('');
  // B：銅從孔底往上長，孔底變小，同樣數量的加速劑擠在變小的孔底
  const fillB = 26;
  svg += trench(xb) + sup(xb) + `<path d="M${xb + (dw - tw) / 2 + 1.2} ${by + td - 1.2} V${by + td - fillB} Q ${xb + dw / 2} ${by + td - fillB - 4} ${xb + (dw + tw) / 2 - 1.2} ${by + td - fillB} V${by + td - 1.2} Z" fill="${COPPER}"/>`
    + [-12, -7, -2, 3, 8, 13].map(d => dot(xb + dw / 2 + d, by + td - fillB - 4, VIOLET)).join('');
  // C：填滿、沒有空洞；溝槽上方的小凸起由整平劑壓住
  svg += trench(xc) + `<path d="M${xc} ${by} H${xc + (dw - tw) / 2} V${by + td} H${xc + (dw + tw) / 2} V${by} H${xc + dw} V${by - 10} H${xc + (dw + tw) / 2 + 6} Q ${xc + dw / 2} ${by - 20} ${xc + (dw - tw) / 2 - 6} ${by - 10} H${xc} Z" fill="${COPPER}" stroke="${AMBER}" stroke-width=".6"/>`
    + [-10, 0, 10].map(d => dot(xc + dw / 2 + d, by - 18 + Math.abs(d) * 0.3, GREEN)).join('');
  svg += arrow(xa + dw + 8, by + 30, xb - 8, by + 30) + arrow(xb + dw + 8, by + 30, xc - 8, by + 30)
    + t(xa + dw / 2, by + 90, L('seed'), 10, AMBER, 'middle', 600) + t(xb + dw / 2, by + 90, L('bottomUp'), 10, INK, 'middle', 600) + t(xc + dw / 2, by + 90, L('voidFree'), 10, TEAL, 'middle', 700)
    + t(xa + 8, by + 66, L('diel'), 9.5, INK_2, 'start');
  // 圖例：三種添加劑
  const lg = [['supp', BLUE], ['acc', VIOLET], ['lev', GREEN]];
  let ly = B + 44;
  for (const [k, c] of lg) { const p = para(510, ly, L(k), 108, 9.5, INK, 'start', 600); svg += dot(500, ly - 3.5, c) + p.svg; ly += p.height + 8; }
  return { svg, height: B + 160 };
}

// ch05 定量物理定律：取代三定律分支方框。第一欄畫氧化層剖面：原表面是虛線，氧化層四成四在原表面下、五成六在上；
// 第二欄是 ALD 深孔的深寬比；第三欄是電鍍銅孔底比孔口長得快的倍數（技術審查修正：SiO₂ 在正文是 TeX，不上圖；
// 0.44 標的是被消耗的矽；深孔不按深寬比畫，中段用斷裂記號省略）
function filmLaws(spec, en, kit) {
  const { L, t, para, dim, arrow } = tools(spec, en, kit);
  const cols = [['b1', 'l1'], ['b2', 'l2'], ['b3', 'l3']], bodyH = 196;
  const tree = lawColumns(L, para, 12, 'root', cols, bodyH, (i, x, y, cw) => {
    if (i === 0) {
      // 氧化層剖面：總厚 40px，原表面虛線下 17.6、上 22.4
      const s = y + 52, T = 40, below = T * 0.44, ox = x + 46, ow = 70;
      let out = `<rect x="${ox}" y="${s + below}" width="${ow}" height="28" fill="${SI}" stroke="${INK_2}"/><rect x="${ox}" y="${s - T + below}" width="${ow}" height="${T}" fill="${AMBER_XL}" stroke="${AMBER}"/>`
        + `<path d="M${ox - 8} ${s} H${ox + ow + 8}" stroke="${INK_2}" stroke-dasharray="3 2"/>`
        + t(ox + ow / 2, s - 4, L('ox'), 10, AMBER, 'middle', 700) + t(ox + ow / 2, s + below + 18, L('si'), 9.5, INK, 'middle', 600)
        + dim(ox - 14, s - T + below, ox - 14, s + below, INK) + t(ox - 20, s - T / 2 + below + 4, en ? `${L('t1')} ${L('nm')}` : `${L('t1')} ${L('nm')}`, 10, INK, 'end', 700)
        + dim(ox + ow + 14, s, ox + ow + 14, s + below, RED) + t(ox + ow + 20, s + below / 2 + 4, `${L('t044')} ${L('nm')}`, 10, RED, 'start', 700) + t(ox + ow + 20, s + below / 2 + 18, L('consumed'), 9.5, RED, 'start', 600);
      // 厚度隨時間：前段直線，後段變緩
      const gx = x + 30, gy = y + 186, gw = 150, gh = 66;
      out += `<path d="M${gx} ${gy - gh} V${gy} H${gx + gw}" fill="none" stroke="${INK_2}" stroke-width="1.1"/>`
        + `<path d="M${gx} ${gy} L${gx + 40} ${gy - 26} Q ${gx + 90} ${gy - 52} ${gx + gw - 4} ${gy - 60}" fill="none" stroke="${TEAL}" stroke-width="1.8"/>`
        + t(gx + 4, gy - gh - 4, L('thk'), 9.5, MUTED, 'start', 600) + t(gx + gw, gy + 12, L('time'), 9.5, MUTED, 'end', 600)
        + t(gx + 30, gy - 4, L('rate'), 9, TEAL, 'start') + t(gx + gw - 2, gy - 68, L('diff'), 9, TEAL, 'end');
      return out;
    }
    if (i === 1) {
      // ALD 深孔：中段用斷裂記號省略深度，薄膜沿側壁與孔底等厚
      const hx = x + 120, top = y + 16, hw = 18;
      let out = `<rect x="${hx - 26}" y="${top}" width="${hw + 52}" height="168" fill="${SI}" stroke="${INK_2}"/><rect x="${hx}" y="${top}" width="${hw}" height="160" fill="#ffffff"/>`
        + `<path d="M${hx - 26} ${top} H${hx} V${top + 160} H${hx + hw} V${top} H${hx + hw + 26}" fill="none" stroke="${TEAL}" stroke-width="2.4"/>`
        + `<path d="M${hx - 30} ${top + 74} l8 -6 8 6 8 -6 8 6 8 -6 8 6 8 -6 8 6 8 -6 M${hx - 30} ${top + 84} l8 -6 8 6 8 -6 8 6 8 -6 8 6 8 -6 8 6 8 -6" fill="none" stroke="#ffffff" stroke-width="4"/>`
        + `<path d="M${hx - 30} ${top + 74} l8 -6 8 6 8 -6 8 6 8 -6 8 6 8 -6 8 6 8 -6 M${hx - 30} ${top + 84} l8 -6 8 6 8 -6 8 6 8 -6 8 6 8 -6 8 6 8 -6" fill="none" stroke="${INK_2}"/>`;
      const big = para(x + 54, top + 50, L('v50'), 90, 20, TEAL, 'middle', 800);
      out += big.svg + para(x + 54, top + 50 + big.height, L('ar'), 90, 10.5, INK, 'middle', 700).svg + para(x + 54, top + 100, L('pulse'), 84, 10, INK_2).svg;
      return out;
    }
    // 電鍍：溝槽裡的銅，孔底的箭頭長、孔口的箭頭短
    const tx2 = x + 104, top = y + 70, tw2 = 50, td2 = 96;
    let out = `<path d="M${tx2 - 24} ${top} H${tx2} V${top + td2} H${tx2 + tw2} V${top} H${tx2 + tw2 + 24} V${top + td2 + 18} H${tx2 - 24} Z" fill="#dbe4ee" stroke="${INK_2}"/>`
      + `<rect x="${tx2 + 1}" y="${top + td2 - 40}" width="${tw2 - 2}" height="39" fill="${COPPER}"/>`
      + arrow(tx2 + tw2 / 2, top + td2 - 42, tx2 + tw2 / 2, top + 22, AMBER, 2.2) + arrow(tx2 + 2, top + 6, tx2 + 9, top + 6, AMBER, 1.2) + arrow(tx2 + tw2 - 2, top + 6, tx2 + tw2 - 9, top + 6, AMBER, 1.2)
      + t(tx2 + tw2 / 2, top - 8, L('mouth'), 9.5, INK_2, 'middle', 600);
    const big = para(x + 50, y + 34, L('v510'), 90, 18, TEAL, 'middle', 800);
    out += big.svg + para(x + 50, y + 34 + big.height, L('growth'), 80, 10, INK, 'middle', 700).svg;
    return out;
  });
  return { svg: tree.svg, height: tree.bottom + 8 };
}

// ch05 現場異常徵兆：取代三大異常分支方框，三欄各畫一個剖面；名稱與對策照搬方框（技術審查：懸垂要畫得比孔中段厚，
// 與同章薄膜指標圖刻意不畫懸垂的「等厚生長」區分；ALD 膜厚誇大成由上往下變薄；晶種層上段連續、下段斷開）
function filmFailures(spec, en, kit) {
  const { L, t, para, breakAt, lead } = tools(spec, en, kit);
  const cols = [['b1', 'l1'], ['b2', 'l2'], ['b3', 'l3']], bodyH = 186;
  const tree = lawColumns(L, para, 12, 'root', cols, bodyH, (i, x, y, cw) => {
    const sx = x + 48, top = y + 22, w = 100, tw = 36, td = 104, l = sx + (w - tw) / 2, r = l + tw;
    let out = `<path d="M${sx} ${top} H${l} V${top + td} H${r} V${top} H${sx + w} V${top + td + 16} H${sx} Z" fill="${SI}" stroke="${INK_2}"/>`;
    if (i === 0) {
      // 孔口兩側的懸垂比中段厚，提前封口，中央留下鑰匙孔狀空洞
      // 薄膜填滿溝槽，孔口兩側的懸垂鼓起、提前封口，只在中央留下鑰匙孔狀空洞（G1 審查修正：原本空洞畫了兩層輪廓）
      out += `<path d="M${sx} ${top - 5} H${l - 4} Q ${l + 6} ${top - 16} ${(l + r) / 2} ${top - 9} Q ${r - 6} ${top - 16} ${r + 4} ${top - 5} H${sx + w} V${top} H${r} V${top + td} H${l} V${top} H${sx} Z" fill="${TEAL_L}" stroke="${TEAL}"/>`
        + `<path d="M${(l + r) / 2} ${top + 14} C${(l + r) / 2 - 7} ${top + 40}, ${(l + r) / 2 - 7} ${top + 80}, ${(l + r) / 2} ${top + 92} C${(l + r) / 2 + 7} ${top + 80}, ${(l + r) / 2 + 7} ${top + 40}, ${(l + r) / 2} ${top + 14} Z" fill="#ffffff" stroke="${RED}"/>`
        + lead(l + 12, top - 2, l + 6, top - 12) + t(x + 10, top - 14, L('overhang'), 9.5, TEAL, 'start', 700)
        + lead((l + r) / 2 + 4, top + 60, sx + w + 4, top + 60) + t(sx + w + 6, top + 64, L('keyhole'), 9.5, RED, 'start', 700);
      return out;
    }
    if (i === 1) {
      // ALD 膜在深孔側壁由上往下變薄，孔底最薄（厚度誇大）
      out += `<path d="M${sx} ${top - 5} H${sx + w} V${top} H${sx} Z" fill="${TEAL_L}" stroke="${TEAL}"/>`
        + `<path d="M${l} ${top} H${l + 6} L${l + 1} ${top + td - 1} H${r - 1} L${r - 6} ${top} H${r} V${top + td} H${l} Z" fill="${TEAL_L}" stroke="${TEAL}"/>`
        + lead((l + r) / 2, top + td - 2, sx + w + 4, top + td + 4) + breakAt(sx + w + 6, top + td + 8, L('thin'), ['未飽和', '變薄'], 44, 9.5, RED, 'start', 700).svg;
      return out;
    }
    // 晶種層上段連續、下段斷開；銅填不到孔底，留下空洞
    out += `<path d="M${sx} ${top} H${l} V${top + 48} M${r} ${top + 48} V${top} H${sx + w}" fill="none" stroke="${COPPER}" stroke-width="2.4"/>`
      + [58, 74, 90].map(d => `<path d="M${l} ${top + d} v6 M${r} ${top + d + 4} v6" stroke="${COPPER}" stroke-width="2.4"/>`).join('')
      // 晶種斷開的下段長不出銅：銅底下到孔底整塊都是空洞，只描一層紅色輪廓（G1 審查修正：原本空洞裡又浮著一個橢圓）
      + `<path d="M${l + 1.2} ${top - 8} H${r - 1.2} V${top + 70} Q ${(l + r) / 2} ${top + 80} ${l + 1.2} ${top + 70} Z" fill="${COPPER}" fill-opacity=".85"/><path d="M${sx} ${top - 4} H${sx + w}" stroke="${COPPER}" stroke-width="4"/>`
      + `<path d="M${l + 2} ${top + 71} Q ${(l + r) / 2} ${top + 81} ${r - 2} ${top + 71} V${top + td - 2} H${l + 2} Z" fill="#ffffff" stroke="${RED}" stroke-width="1.2"/>`
      + lead(l + 1, top + 62, x + 14, top + 126) + para(x + 10, top + 136, L('seedBreak'), cw - 20, 9.5, AMBER, 'start', 600).svg
      + lead((l + r) / 2 + 10, top + 92, sx + w + 4, top + 100) + para(sx + w + 6, top + 104, L('bottomVoid'), 44, 9.5, RED, 'start', 700).svg;
    return out;
  });
  return { svg: tree.svg, height: tree.bottom + 8 };
}

export const PICTORIALS = { filmStack, thermalOxidation, cvdTypes, epitaxy, filmMetrics, filmDefects, filmClauses, filmLaws, filmFailures };
export { filmStack, thermalOxidation, cvdTypes, epitaxy, filmMetrics, filmDefects, filmClauses, filmLaws, filmFailures };
