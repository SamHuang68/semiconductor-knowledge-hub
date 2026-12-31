// ch12 的段落實物示意圖繪製函式（自 pictorials.js 依章拆出，函式內容未改）；共用配色與工具在 pictorials/shared.js。
// 章節頁經 section-diagrams.js 的 loadSectionDiagrams 只載入本章這一檔。
import { MAT, box, shape, dot, line, go, ring, WARM } from './scenes.js';
import {
  INK, INK_2, MUTED, LINE, TEAL, TEAL_XL, BLUE, BLUE_L, RED, SI, LIGHT, tools, SI_CH, OXIDE,
  OXIDE_LINE, HIGHK, HIGHK_LINE, POLY, POLY_LINE, EPI, EPI_LINE, NITRIDE, NITRIDE_LINE, DOPED_N, DOPED_N_LINE,
  card, thinArrow, hatchFill, elecGlyph, RED_D
} from './shared.js';

const [GATE, GATE_LINE] = MAT.gate; // 4.9.0：本章每張圖的閘極同色，和圖 11.2、立體圖、模型一致


// ch12 平面電晶體的極限：以 NMOS 示意；路徑一（A）的電子在通道下方較深處由源極移向汲極，「即使閘極關閉」與水龍頭只放在這條旁邊；
// 路徑二（B）放大閘極邊緣：絕緣層只剩幾層原子，電子由通道往上穿過去，絕緣層不畫破洞（技術審查修正；4.5.0 加放大框、兩段說明拉開）
function planarLeak(spec, en, kit) {
  const { L, t, para, arrow, lead, mark } = tools(spec, en, kit);
  let svg = para(208, 20, L('fromAbove'), 280, 11.5, INK, 'middle', 700).svg + arrow(208, 28, 208, 66, TEAL, 2);
  // 剖面：閘極、薄絕緣層、通道、靠得很近的源極與汲極；整塊剖面（含放大圖）不寬於 340，手機自成一段
  const gy = 70, iy = gy + 46, sy = iy + 4;
  svg += `<rect x="14" y="${sy}" width="334" height="116" fill="${SI}" stroke="${INK_2}"/>`
    + `<rect x="44" y="${sy}" width="116" height="36" rx="4" fill="${DOPED_N}" stroke="${DOPED_N_LINE}"/><rect x="256" y="${sy}" width="78" height="36" rx="4" fill="${DOPED_N}" stroke="${DOPED_N_LINE}"/>`
    + `<rect x="154" y="${iy}" width="108" height="4" fill="${OXIDE}" stroke="${OXIDE_LINE}" stroke-width=".8"/><rect x="154" y="${gy}" width="108" height="46" rx="2" fill="${GATE}" stroke="${GATE_LINE}"/>`;
  svg += t(208, gy + 28, L('gate'), 13, INK, 'middle', 700) + t(100, sy + 23, L('source'), 12, INK, 'middle', 600) + t(296, sy + 23, L('drain'), 12, INK, 'middle', 600)
    + `<rect x="160" y="${sy + 0.5}" width="96" height="3.5" fill="${BLUE_L}"/>` + t(208, sy + 18, L('channel'), 11, INK_2);
  svg += lead(262, iy + 2, 272, iy - 10) + t(268, iy - 15, L('insulator'), 11, TEAL, 'start', 600);
  // 路徑一：通道下方較深處，電子由源極移到汲極
  svg += `<path d="M160 ${sy + 30} C180 ${sy + 86}, 236 ${sy + 86}, 254 ${sy + 36}" fill="none" stroke="${RED}" stroke-width="1.8" stroke-dasharray="5 3"/><path d="M256 ${sy + 29} l1 10 l-8 -4 z" fill="${RED}"/>`
    + [[175.7, 57], [196.5, 70.7], [218.9, 71.6], [239.2, 60]].map(([x, d]) => elecGlyph(x, sy + d, 4.4)).join('') + mark(208, sy + 94, 'A');
  // 路徑二：放大閘極左緣，絕緣層是三層原子，電子由下方的通道往上穿到閘極
  const zx = 14, zy = 30, zw = 112, zh = 72;
  svg += `<path d="M156 ${iy - 5} L${zx + zw} ${zy} M156 ${sy + 5} L${zx + zw} ${zy + zh}" stroke="${MUTED}" stroke-dasharray="3 2"/><rect x="156" y="${iy - 5}" width="16" height="14" fill="none" stroke="#ffffff" stroke-width="3"/><rect x="156" y="${iy - 5}" width="16" height="14" fill="none" stroke="${RED}" stroke-width="1.4"/>`
    + `<rect x="${zx}" y="${zy}" width="${zw}" height="22" fill="${GATE}"/><rect x="${zx}" y="${zy + 22}" width="${zw}" height="28" fill="${OXIDE}"/><rect x="${zx}" y="${zy + 50}" width="${zw}" height="22" fill="${SI}"/>`
    + [0, 1, 2].map(r => Array.from({ length: 11 }, (_, i) => `<circle cx="${zx + 6 + i * 10 + (r % 2) * 5 - (r % 2 && i === 10 ? 100 : 0)}" cy="${zy + 27 + r * 9}" r="3" fill="#ffffff" stroke="${OXIDE_LINE}"/>`).join('')).join('')
    + [26, 56, 86].map((dx, i) => arrow(zx + dx, zy + 58, zx + dx, zy + 20, BLUE, 1.8) + elecGlyph(zx + dx, zy + 60 - (i % 2) * 2, 4.4) + elecGlyph(zx + dx, zy + 10, 4.4)).join('')
    + `<rect x="${zx}" y="${zy}" width="${zw}" height="${zh}" fill="none" stroke="${RED}" stroke-width="1.4"/>` + mark(zx, zy, 'B');
  // 右欄：A 一段（含關不緊的水龍頭），再空一整段才是 B
  const tx = 422, w = 202;
  let y = 44;
  const put = (k, size, color, wt) => { const p = para(tx, y, L(k), w, size, color, 'start', wt); svg += p.svg; y += p.height + 2; };
  svg += mark(406, y - 4, 'A');
  put('tooClose', 11, INK_2, 400); put('sneak', 12, RED, 700);
  const fy = y, off = para(tx + 58, fy + 14, L('faucet'), w - 58, 11, INK_2, 'start');
  // 水龍頭：牆上的法蘭、橫管、轉把與往下的出水口，下面兩滴水落進小水灘
  svg += `<rect x="${tx}" y="${fy + 6}" width="4" height="20" rx="1" fill="#cbd5e1" stroke="${INK_2}"/><path d="M${tx + 4} ${fy + 12} H${tx + 30} Q${tx + 38} ${fy + 12} ${tx + 38} ${fy + 20} V${fy + 26} H${tx + 28} V${fy + 21} H${tx + 4} Z" fill="#cbd5e1" stroke="${INK_2}" stroke-linejoin="round"/><path d="M${tx + 18} ${fy + 12} V${fy + 5} M${tx + 9} ${fy + 4} H${tx + 27}" stroke="${INK_2}" stroke-width="3" stroke-linecap="round"/>`
    + [30, 41].map(d => `<path d="M${tx + 33} ${fy + d} c-3.4 4.4 -3.4 7.4 0 7.4 s3.4 -3 0 -7.4" fill="${BLUE_L}" stroke="${BLUE}"/>`).join('') + `<ellipse cx="${tx + 33}" cy="${fy + 53}" rx="13" ry="2.6" fill="${BLUE_L}" stroke="${BLUE}"/>` + off.svg;
  y = fy + Math.max(58, off.height + 4) + 24;
  svg += `<path class="wide-only" d="M406 ${y - 14} H624" stroke="${LINE}"/>`;
  y += 10;
  svg += mark(406, y - 4, 'B');
  put('thinner', 11, INK_2, 400); put('tunnel', 12, BLUE, 700);
  // 下方：兩條解法
  const by = Math.max(sy + 116, y) + 26;
  svg += t(320, by, L('twoPaths'), 12.5, INK, 'middle', 700);
  [[232, 'materials'], [408, 'structure']].forEach(([x, key]) => {
    svg += arrow(320, by + 8, x, by + 23, TEAL, 1.4) + `<rect x="${x - 80}" y="${by + 24}" width="160" height="30" rx="15" fill="${TEAL_XL}" stroke="${TEAL}"/>` + t(x, by + 44, L(key), 12.5, TEAL, 'middle', 700);
  });
  return { svg, height: by + 62 };
}

// ch12 GAA 六步：A、C、D、E 沿通道方向剖面，B、F 垂直通道方向截面；疊層由下而上：基板、矽鍺、矽、矽鍺、矽、矽鍺、矽；
// D 的疊層只留在假閘極與側壁間隔物下方，矽鍺兩端內凹、內側間隔物填在側壁間隔物正下方（技術審查修正）。
// 4.7.0：最關鍵的 E 改用和 D 相同的剖面，同一個物件看得出前後：假閘極拿掉了，矽鍺（虛線是原本的位置）全部挖掉，
// 三片矽由兩端的源汲極塊與內側間隔物撐住、懸在中間。每格 151 寬，手機兩格並排、中間留箭頭的位置
function gaaFlow(spec, en, kit) {
  const { L, t, para, arrow, mark } = tools(spec, en, kit);
  const w = 151, xs = [16, 244, 472], H = 11, ST = 6 * H, GH = 22;
  const steps = ['epi', 'fin', 'dummy', 'inner', 'release', 'fill'];
  const titleH = Math.max(...steps.map(k => para(0, 0, L(k), 102, 11, INK, 'middle', 700).height));
  const rect = (x, y, wd, h, f, c, sw = 0.8) => `<rect x="${x}" y="${y}" width="${wd}" height="${h}" fill="${f}" stroke="${c}" stroke-width="${sw}"/>`;
  const layer = (x, y, wd, i) => i % 2 ? rect(x, y, wd, H, SI_CH, INK_2) : rect(x, y, wd, H, EPI, EPI_LINE);
  // d 是假閘極上緣，疊層上緣在 d + GH，基板上緣在 d + GH + ST
  const stack = (x, d, wd) => Array.from({ length: 6 }, (_, i) => layer(x, d + GH + ST - (i + 1) * H, wd, i)).join('');
  const sub = (x, d) => rect(x + 12, d + GH + ST, 140, 18, SI, INK_2, 1);
  const nit = (x, y, h) => rect(x, y, 8, h, NITRIDE, NITRIDE_LINE);
  // 矽鍺兩端的內側間隔物，以及假閘極兩側的側壁間隔物
  const spacers = (x, d) => [0, 2, 4].map(i => { const y = d + GH + ST - (i + 1) * H; return nit(x + 46, y, H) + nit(x + 110, y, H); }).join('') + nit(x + 46, d, GH) + nit(x + 110, d, GH);
  // 剖面方向小圖示：俯視的鰭，紅線是剖切位置（沿著鰭或橫切）
  const view = (x, y, along) => `<rect x="${x}" y="${y + 4}" width="26" height="8" rx="2" fill="#ffffff" stroke="${MUTED}"/>` + (along ? `<path d="M${x - 2} ${y + 8} h30" stroke="${RED}" stroke-width="1.4"/>` : `<path d="M${x + 13} ${y} v16" stroke="${RED}" stroke-width="1.4"/>`);
  const art = [
    (x, d) => sub(x, d) + stack(x + 12, d, 140),
    // 垂直通道方向只畫一條鰭，寬度與 F 格的矽片相同（審查意見）
    (x, d) => sub(x, d) + stack(x + 52, d, 60),
    (x, d) => sub(x, d) + stack(x + 12, d, 140) + hatchFill(x + 54, d, 56, GH, '#f1f5f9', INK_2),
    (x, d) => sub(x, d) + stack(x + 46, d, 72) + hatchFill(x + 54, d, 56, GH, '#f1f5f9', INK_2) + spacers(x, d),
    (x, d) => {
      const y = i => d + GH + ST - (i + 1) * H;
      // 兩端的源汲極塊（n+ 灰）先畫，三片矽接在上面
      const o = sub(x, d) + [12, 118].map(dx => rect(x + dx, d + GH - 3, 34, ST + 3, DOPED_N, DOPED_N_LINE, 1)).join('') + [1, 3, 5].map(i => rect(x + 46, y(i), 72, H, SI_CH, INK_2)).join('') + spacers(x, d);
      // 矽鍺全部挖掉，只留虛線標出原本的位置：蝕刻劑是從紙面前後兩個長邊進去的，這個剖面兩端有內側間隔物擋住，不畫由兩端往內挖
      return o + [0, 2, 4].map(i => `<rect x="${x + 55}" y="${y(i) + 1}" width="54" height="${H - 2}" fill="none" stroke="${EPI_LINE}" stroke-width=".9" stroke-dasharray="3 2"/>`).join('');
    },
    // 絕緣層細線環繞每一片矽，金屬填滿片與片之間
    // 金屬與基板之間也有一層絕緣層，閘極不直接碰到基板（審查意見）
    (x, d) => { const yb = d + GH + ST; return sub(x, d) + rect(x + 36, d + 6, 92, yb - d - 9, GATE, GATE_LINE) + rect(x + 34, yb - 3, 96, 3, OXIDE, OXIDE_LINE, 0.6)
      + [1, 3, 5].map(i => { const y = yb - (i + 1) * H; const ring4 = (c, sw) => `<rect x="${x + 50}" y="${y - 2}" width="64" height="${H + 4}" rx="2" fill="none" stroke="${c}" stroke-width="${sw}"/>`; return ring4(HIGHK_LINE, 3.8) + ring4(HIGHK, 2.2) + rect(x + 52, y, 60, H, SI_CH, INK_2, 1); }).join(''); }
  ];
  const along = [true, false, true, true, true, false];
  const notes = { release: [['critical', 11, RED, 700], ['selective', 10.5, INK_2, 400], ['suspended', 10.5, INK_2, 400]], fill: [['ald', 11, TEAL, 700], ['insulatorMetal', 10.5, INK_2, 400]] };
  const noteH = Math.max(...Object.values(notes).map(rows => rows.reduce((h, [k, s, c, wt]) => h + para(0, 0, L(k), w - 8, s, c, 'middle', wt).height, 0)));
  const artH = GH + ST + 18, rowH = 20 + titleH + 4 + artH + 10;
  let svg = '';
  steps.forEach((key, i) => {
    const row = Math.floor(i / 3), x = xs[i % 3], y = 12 + row * (rowH + 22), h = rowH + (row ? noteH + 6 : 0), hot = key === 'release';
    svg += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#ffffff" stroke="${hot ? RED : LINE}"${hot ? ' stroke-width="1.8"' : ''}/>` + mark(x + 2, y + 2, 'ABCDEF'[i]) + view(x + w - 34, y + 6, along[i]);
    svg += para(x + w / 2 - (!en && L(key).length > 8 ? 14 : 12.5), y + (!en && L(key).length > 8 ? 26 : 20), L(key), 102, 11, INK, 'middle', 700).svg;
    const d = y + 20 + titleH + 4;
    svg += art[i](x - 6.5, d);
    if (notes[key]) {
      let ny = d + artH + 19;
      notes[key].forEach(([k, s, c, wt]) => { const p = para(x + w / 2, ny, L(k), w - 8, s, c, 'middle', wt); svg += p.svg; ny += p.height; });
    }
    if (i % 3 < 2) svg += arrow(x + w + 8, d + 60, xs[i % 3 + 1] - 8, d + 60, TEAL, 2);
  });
  // C 到 D 換行；D 與 E 之間省略源汲極磊晶與移除假閘極，在 D 格下方放一個「⋯」，手機分段後也看得到
  const y2 = 12 + rowH;
  svg += `<g class="wide-only"><path d="M${xs[2] + w / 2} ${y2} V${y2 + 11} H${xs[0] + w / 2} V${y2 + 18}" fill="none" stroke="${TEAL}" stroke-width="1.8"/><path d="M${xs[0] + w / 2} ${y2 + 22} l-4 -7 h8 z" fill="${TEAL}"/></g>`;
  svg += t(xs[0] + w / 2, y2 + 22 + 20 + titleH + 4 + artH + 30, '⋯', 18, TEAL, 'middle', 700);
  // 圖例
  const ly = 12 + rowH + 22 + rowH + noteH + 6 + 24;
  const chips = [['si', SI_CH, INK_2], ['sige', EPI, EPI_LINE], ['dummyGate', '#f1f5f9', INK_2], ['innerSpacer', NITRIDE, NITRIDE_LINE]];
  // 假閘極的圖例方塊也用斜線，與圖中一致
  chips.forEach(([k, f, s], i) => { const x = 16 + i * 152; svg += (k === 'dummyGate' ? hatchFill(x, ly - 10, 12, 12, f, s) : `<rect x="${x}" y="${ly - 10}" width="12" height="12" fill="${f}" stroke="${s}"/>`) + t(x + 18, ly, L(k), 10.5, INK_2, 'start'); });
  return { svg, height: ly + 12 };
}

// ch12 背面供電：上排比較同一顆電晶體怎麼拿到電（4.7.0 重畫）。左：電源從金屬疊層最上面一路往下，換五層細線與導通孔才到電晶體，
// 兩旁擠滿訊號線，越走越細、顏色越淡就是電壓下降；右：電源走背面的粗導線，穿過磨薄的矽一小段就到，正面只剩訊號線（承載晶圓在最上面）。
// 下排是四步，方向與上排右格相反。兩格各不寬於 296，手機可以上下對照
function backsidePower(spec, en, kit) {
  const { L, t, para, arrow, lead } = tools(spec, en, kit);
  const PWR = '#dc2626', SIG = '#2563eb';
  const bar = (x, y, wd, c, h = 4) => `<rect x="${x}" y="${y}" width="${wd}" height="${h}" rx="1" fill="${c}"/>`;
  const transistors = (x, y, wd) => `<rect x="${x}" y="${y}" width="${wd}" height="10" fill="${TEAL_XL}" stroke="${TEAL}"/>` + Array.from({ length: Math.floor(wd / 18) }, (_, i) => `<rect x="${x + 6 + i * 18}" y="${y + 2}" width="8" height="6" fill="${GATE}" stroke="${GATE_LINE}" stroke-width=".6"/>`).join('');
  const top = 32, wd = 176, side = (k, y) => t(a + 28, y, L(k), 11, MUTED, 'end');
  // 一列導線：在 [from, to] 之間排滿訊號線，gap 是線與線的間隔
  const signals = (from, to, y, len, gap, h) => { let o = ''; for (let x = from; x < to - 3; x += len + gap) o += bar(x, y, Math.min(len, to - x), SIG, h); return o; };
  let svg = '';
  // 上左：傳統，訊號線與電源線擠在正面同幾層
  const a = 16, ax = a + 34, rows = [0, 1, 2, 3, 4].map(i => top + 5 + i * 17), yt = top + 88, tint = ['#dc2626', '#e04848', '#e76a6a', '#ee9090', '#f3adad'];
  svg += t(ax + wd / 2, 20, L('traditional'), 12, INK, 'middle', 700) + `<rect x="${ax}" y="${top}" width="${wd}" height="88" fill="${LIGHT}" stroke="${LINE}"/>`;
  rows.forEach((y, i) => {
    const x1 = ax + 30 + i * 21, x2 = x1 + 27, h = [7, 6, 5, 4, 3][i];
    svg += signals(ax + 4 + (i % 2) * 5, x1 - 4, y, 15, 4, h) + signals(x2 + 4, ax + wd - 3, y, 15, 4, h) + bar(x1, y, 27, tint[i], h)
      + bar(x2 - [6, 5, 4, 3, 2.4][i], y + h - 1, [6, 5, 4, 3, 2.4][i], tint[i], (i < 4 ? 17 : 18) - h + 2);
    // 訊號線之間也有導通孔
    [ax + 10 + (i % 2) * 5, ax + wd - 14 - (i % 2) * 6].forEach(x => { if (i < 4 && (x < x1 - 6 || x > x2 + 24)) svg += bar(x, y + h, 2.4, SIG, 17 - h); });
  });
  const feed = ax + 30 + 4 * 21 + 26;
  svg += transistors(ax, yt, wd) + `<rect x="${ax}" y="${yt + 10}" width="${wd}" height="40" fill="${SI}" stroke="${INK_2}"/>`
    + `<rect x="${feed - 7.5}" y="${yt - 1.5}" width="13" height="13" rx="2" fill="none" stroke="${RED}" stroke-width="1.8"/>`;
  const lx = ax + wd + 6;
  // 「電壓下降」的引線走最下層導線與電晶體之間的空隙，指到最淡的那段電源線，不壓到訊號線
  svg += t(lx, top + 24, L('congested'), 11, INK, 'start', 700) + lead(feed + 3, yt - 6, lx, yt - 6) + t(lx + 2, yt - 2, L('drop'), 11, RED, 'start', 700) + t(lx + 2, yt + 13, L('transistors'), 11, TEAL, 'start')
    + side('front', top + 12) + side('back', yt + 48);
  // 上右：背面供電成品，同一顆電晶體改由下方的粗導線直接供電
  const b = 328, bx = b + 34, ym = top + 14, ys = yt + 10;
  svg += t(bx + wd / 2, 20, L('bspdn'), 12, INK, 'middle', 700) + `<rect x="${bx}" y="${top - 4}" width="${wd}" height="18" fill="#cbd5e1" stroke="${INK_2}"/><rect x="${bx}" y="${ym}" width="${wd}" height="${yt - ym}" fill="${LIGHT}" stroke="${LINE}"/>`;
  [0, 1, 2, 3].forEach(i => { const y = ym + 7 + i * 17, off = (i % 2) * 14; for (let k = 0; k < 5; k++) if (bx + 8 + off + k * 35 + 18 < bx + wd - 4) svg += bar(bx + 8 + off + k * 35, y, 18, SIG, [6, 5, 4, 3][i]); });
  const vias = [3, 5, 7, 9].map(k => bx + 10 + (k - 1) * 18), fb = bx + (feed - ax);
  svg += transistors(bx, yt, wd) + `<rect x="${bx}" y="${ys}" width="${wd}" height="8" fill="${SI}" stroke="${INK_2}"/><rect x="${bx}" y="${ys + 8}" width="${wd}" height="32" fill="#fef2f2" stroke="${LINE}"/>`
    + bar(bx + 6, ys + 14, wd - 12, PWR, 18) + [fb - 108, fb - 54, fb].map(x => bar(x - 4, yt + 9, 6, PWR, 16)).join('') + `<rect x="${fb - 7.5}" y="${yt - 1.5}" width="13" height="13" rx="2" fill="none" stroke="${RED}" stroke-width="1.8"/>`;
  const rx = bx + wd + 6;
  svg += t(rx, top + 9, L('carrier'), 11, INK_2, 'start') + lead(bx + wd, ys + 4, rx, ys + 1) + t(rx + 2, ys + 4, L('thin'), 11, INK_2, 'start') + t(rx + 2, ys + 27, L('wiring'), 11, RED, 'start', 700)
    + t(b + 28, ym + 14, L('front'), 11, MUTED, 'end') + t(b + 28, ys + 28, L('back'), 11, MUTED, 'end');
  // 圖例與結論
  const ky = ys + 58;
  const res = para(b + 148, ky, en ? `${L('leavesFront')} and ${L('stable')}` : `${L('leavesFront')}，${L('stable')}`, 290, 11, TEAL, 'middle', 600);
  svg += res.svg + bar(a + 34, ky - 6, 16, SIG) + t(a + 56, ky, L('signal'), 11, INK_2, 'start') + bar(a + 134, ky - 6, 16, PWR) + t(a + 156, ky, L('power'), 11, INK_2, 'start');
  // 下排四步
  let y = ky + res.height + 14;
  svg += `<path d="M16 ${y - 10} H624" stroke="${LINE}"/>`;
  const w = 140, gap = (608 - 4 * w) / 3;
  const wafer = (x, y0, flipped, thin, wired) => {
    // 由上往下的層：未翻面時 正面導線、電晶體、矽；翻面後 矽、電晶體、正面導線、承載晶圓
    // 晶圓靠右畫，左邊留給「正面」「背面」小標，不跑出格外
    let o = '';
    const si = thin ? 6 : 34, ox = x + 37, ww = 96;
    const metal = yy => `<rect x="${ox}" y="${yy}" width="${ww}" height="18" fill="${LIGHT}" stroke="${LINE}"/>` + [0, 1].map(r => Array.from({ length: 5 }, (_, i) => bar(ox + 5 + i * 18 + r * 5, yy + 4 + r * 7, 9, SIG)).join('')).join('');
    if (!flipped) {
      o += `<rect x="${ox}" y="${y0}" width="${ww}" height="14" fill="#cbd5e1" stroke="${INK_2}"/>` + arrow(ox + 48, y0 + 16, ox + 48, y0 + 24, INK_2, 1.2);
      o += metal(y0 + 28) + transistors(ox, y0 + 46, ww) + `<rect x="${ox}" y="${y0 + 56}" width="${ww}" height="34" fill="${SI}" stroke="${INK_2}"/>`;
      return { svg: o, faces: [y0 + 40, y0 + 76] };
    }
    let yy = y0 + (thin ? 28 : 0);
    // ④ 背面電源導線經磨薄的矽以短垂直連接接到電晶體層，與上排右格一致
    if (wired) o += `<rect x="${ox}" y="${yy - 10}" width="${ww}" height="10" fill="#fef2f2" stroke="${LINE}"/>` + [10, 38, 66].map(dx => `<rect x="${ox + dx}" y="${yy - 8}" width="20" height="6" rx="1" fill="${PWR}"/><rect x="${ox + dx + 8}" y="${yy - 2}" width="4" height="${si + 2}" fill="${PWR}"/>`).join('');
    o += `<rect x="${ox}" y="${yy}" width="${ww}" height="${si}" fill="${SI}" stroke="${INK_2}"/>`;
    yy += si;
    o += transistors(ox, yy, ww) + metal(yy + 10) + `<rect x="${ox}" y="${yy + 28}" width="${ww}" height="14" fill="#cbd5e1" stroke="${INK_2}"/>`;
    return { svg: o, faces: [yy + 22, y0 + (thin ? 28 : 0) + (thin ? 6 : 14)] };
  };
  const stepKeys = ['bonded', 'flipped', 'thinned', 'built'];
  const texts = stepKeys.map(k => para(0, 0, L(k), w - 14, 10.5, INK, 'middle', 600).height);
  const ph = 112 + Math.max(...texts) + 10;
  stepKeys.forEach((k, i) => {
    const x = 16 + i * (w + gap);
    svg += `<rect x="${x}" y="${y}" width="${w}" height="${ph}" rx="8" fill="#ffffff" stroke="${LINE}"/>`;
    const wf = wafer(x, y + 12, i > 0, i > 1, i > 2);
    svg += wf.svg;
    // 正面、背面的小標
    svg += t(x + 5, wf.faces[0] + 3, L('front'), 9, MUTED, 'start') + t(x + 5, wf.faces[1] + 3, L('back'), 9, MUTED, 'start');
    // 翻面圖示放在晶圓下方的空白處，不壓到矽
    if (i === 1) svg += `<path d="M${x + 128} ${y + 100} a7 7 0 1 1 -3 -6" fill="none" stroke="${TEAL}" stroke-width="1.4"/><path d="M${x + 125} ${y + 94} l5 -1 l-1 5 z" fill="${TEAL}"/>`;
    // 砂輪（同圖 13.4）貼著背面磨；虛線是磨掉的厚度
    if (i === 2) svg += `<rect x="${x + 37}" y="${y + 12}" width="96" height="28" fill="none" stroke="${MUTED}" stroke-dasharray="3 2"/>` + line(`M${x + 88} ${y + 23}v-11`, INK_2, 5) + box('gate', x + 50, y + 22, 76, 9, 2) + [53, 67, 81, 95, 109].map(d => box('res', x + d, y + 31, 12, 8.5, 1)).join('');
    svg += para(x + w / 2, y + 116, L(k), w - 14, 10.5, INK, 'middle', 600).svg;
    if (i < 3) svg += arrow(x + w + 1, y + 60, x + w + gap - 1, y + 60);
  });
  return { svg, height: Math.ceil(y + ph + 8) };
}

// ch12 換材料：取代兩欄方框圖，舊圖文字改用正文原句。左格應變矽：通則「讓電子和電洞跑得更快」放在上方，
// 不貼在 PMOS 例子旁（矽鍺擠壓主要加快電洞）；例子是 PMOS 源汲極挖凹長入矽鍺、水平箭頭擠向通道，放大框接到閘極下方的通道矽。
// 右格 HKMG：多晶矽閘極在薄絕緣層上、三顆電子穿過；金屬閘極在較厚的高介電常數絕緣層上，只剩一顆（技術審查修正）。
// 4.5.0：基板標名並用矽的標準色，兩層厚度各拉一條尺寸線，避免把矽看成絕緣層、把厚薄看反
function strainHkmg(spec, en, kit) {
  const { L, t, para, arrow, dim } = tools(spec, en, kit);
  const lx = 16, lw = 300, rx = 324, rw = 300;
  let svg = '';
  // 左格
  const s1 = para(lx + 16, 54, L('stretch'), lw - 32, 11, INK_2, 'start');
  const s2 = para(lx + 16, 56 + s1.height, L('faster'), lw - 32, 11.5, TEAL, 'start', 700);
  const y = 56 + s1.height + s2.height + 10;
  const sd = para(lx + 36, y + 17, L('sdSige'), lw - 52, 11, INK_2, 'start');
  svg += t(lx + 16, 34, L('strained'), 13, INK, 'start', 800) + s1.svg + s2.svg + `<path d="M${lx + 16} ${y - 15} H${lx + lw - 16}" stroke="${LINE}"/>` + t(lx + 16, y, en ? `${L('eg')}: ${L('pmos')}` : `${L('eg')}：${L('pmos')}`, 11.5, INK, 'start', 700)
    + `<rect x="${lx + 16}" y="${y + 7}" width="12" height="12" fill="${EPI}" stroke="${EPI_LINE}"/>` + sd.svg;
  const sy = y + 17 + sd.height + 44;
  // PMOS 剖面：矽、閘極絕緣層、閘極、側壁；源汲極挖凹後長入矽鍺，內側尖端指向通道
  svg += `<rect x="32" y="${sy}" width="180" height="62" fill="${SI}" stroke="${INK_2}"/>`
    + `<path d="M40 ${sy} H92 L100 ${sy + 12} L92 ${sy + 28} H40 Z M204 ${sy} H152 L144 ${sy + 12} L152 ${sy + 28} H204 Z" fill="${EPI}" stroke="${EPI_LINE}"/>`
    + `<rect x="100" y="${sy - 2}" width="44" height="2" fill="${OXIDE}" stroke="${OXIDE_LINE}" stroke-width=".6"/>`
    + `<rect x="100" y="${sy - 34}" width="44" height="32" fill="${GATE}" stroke="${GATE_LINE}"/>` + t(122, sy - 14, L('gate'), 11, INK, 'middle', 700)
    + [92, 144].map(x => `<rect x="${x}" y="${sy - 34}" width="8" height="34" fill="${NITRIDE}" stroke="${NITRIDE_LINE}" stroke-width=".7"/>`).join('')
    + arrow(99, sy + 16, 115, sy + 16, RED, 2) + arrow(145, sy + 16, 129, sy + 16, RED, 2)
    + t(122, sy + 48, L('squeeze'), 11.5, RED_D, 'middle', 700);
  // 放大框：從閘極下方的通道拉到右邊，上面是原本的晶格，下面是被左右擠壓、水平間距變小的晶格
  const zx = 228, zw = 74, zt = sy - 40, zb = sy + 62;
  svg += `<rect x="108" y="${sy + 1}" width="28" height="8" fill="none" stroke="${INK}" stroke-dasharray="2 1.5"/>`
    + `<path d="M136 ${sy + 1} L${zx} ${zt} M136 ${sy + 9} L${zx} ${zb}" stroke="${MUTED}" stroke-dasharray="3 2"/>`
    + card(zx, zt, zw, zb - zt, '#ffffff', INK_2, 4);
  const grid = (cx, top, dx) => {
    let o = '';
    for (let r = 0; r < 3; r++) o += `<path d="M${cx - 2 * dx} ${top + r * 9} H${cx + 2 * dx}" stroke="${LINE}"/>`;
    for (let c = -2; c <= 2; c++) o += `<path d="M${cx + c * dx} ${top} V${top + 18}" stroke="${LINE}"/>` + [0, 1, 2].map(r => `<circle cx="${cx + c * dx}" cy="${top + r * 9}" r="2.4" fill="${INK_2}"/>`).join('');
    return o;
  };
  const zc = zx + zw / 2;
  svg += grid(zc, zt + 12, 13) + thinArrow(zc, zt + 35, zc, zt + 47, RED, 1.3) + grid(zc, zt + 55, 8.5)
    + thinArrow(zx + 4, zt + 64, zx + 14, zt + 64, RED, 1.6) + thinArrow(zx + zw - 4, zt + 64, zx + zw - 14, zt + 64, RED, 1.6)
    + t(zc, zb - 10, L('lattice'), 11, INK_2, 'middle', 700);
  const leftBottom = zb + 14;
  // 右格：兩個閘極堆疊，矽的上緣對齊；絕緣層 6、高介電常數層 20，厚薄一眼可比
  const h1 = para(rx + 16, 54, L('highkUse'), rw - 32, 11, INK_2, 'start');
  const ax = rx + 16, bx = rx + 190, sw = 94, base = 54 + h1.height + 74, thin = 6, thick = 20;
  svg += t(rx + 16, 34, L('hkmg'), 13, INK, 'start', 800) + h1.svg;
  const slab = (x, yy, h, f, s) => `<rect x="${x}" y="${yy}" width="${sw}" height="${h}" fill="${f}" stroke="${s}"/>`;
  svg += slab(ax, base, 36, SI, INK_2) + slab(bx, base, 36, SI, INK_2) + t(ax + sw / 2, base + 27, L('si'), 11, INK) + t(bx + sw / 2, base + 27, L('si'), 11, INK)
    + slab(ax, base - thin, thin, OXIDE, OXIDE_LINE) + slab(ax, base - 64, 64 - thin, POLY, POLY_LINE) + t(ax + sw / 2, base - 46, L('poly'), 11.5, INK, 'middle', 700)
    + slab(bx, base - thick, thick, HIGHK, HIGHK_LINE) + slab(bx, base - 64, 64 - thick, GATE, GATE_LINE) + t(bx + sw / 2, base - 38, L('metal'), 11.5, INK, 'middle', 700)
    + arrow(ax + sw + 14, base - 50, bx - 14, base - 50, TEAL, 1.8);
  // 電子：左邊三顆都穿過薄絕緣層到閘極，右邊厚的只剩一顆
  svg += [18, 47, 76].map(dx => thinArrow(ax + dx, base + 12, ax + dx, base - 16, BLUE, 1.6) + elecGlyph(ax + dx, base - 22, 4)).join('')
    + thinArrow(bx + 78, base + 12, bx + 78, base - 24, BLUE, 1.6) + elecGlyph(bx + 78, base - 30, 4);
  // 厚度尺寸線：畫在兩個堆疊相對的一側
  const ticks = (x, h) => `<path d="M${x - 4} ${base - h} h8 M${x - 4} ${base} h8 M${x} ${base - h} V${base}" stroke="${TEAL}" stroke-width="1.6"/>`;
  const ins = para(ax + sw + 16, base, L('insul'), 52, 11, TEAL, 'start', 700);
  svg += ticks(ax + sw + 8, thin) + ins.svg + ticks(bx - 8, thick) + t(ax + sw + 16, base + 30, L('leak'), 11.5, RED, 'start', 700);
  svg += t(bx + 38, base - 6, L('highk'), 11, INK, 'middle', 700);
  const both = para(rx + rw / 2, base + 62, en ? `${L('thicker')}, ${L('same')}` : `${L('thicker')}，${L('same')}`, rw - 32, 11.5, INK, 'middle', 700);
  const mv = para(rx + rw / 2, base + 68 + both.height + 18, L('moved'), rw - 40, 11, INK_2, 'middle', 600);
  svg += both.svg + t(rx + rw / 2, base + 64 + both.height, L('less'), 13, TEAL, 'middle', 800) + mv.svg;
  const H = Math.max(leftBottom, base + 68 + both.height + 18 + mv.height);
  return { svg: card(lx, 12, lw, H - 12, '#ffffff', LINE) + card(rx, 12, rw, H - 12, '#ffffff', LINE) + svg, height: H + 8 };
}

// ch12 結構演進一覽：Know-how「先做一個假的，再換成真的」的三組「之前 → 之後」。犧牲材料一律用斜線，與上方圖例一致：
// 假閘極換成金屬閘極（高介電常數層呈 U 形）；矽鍺與矽交疊、挖掉矽鍺後矽片懸空；多重曝光的輔助圖形兩側長出間隔物，移除後只留下兩倍密度的線
// 4.9.0：小圖放大；中間一組改成和圖 12.4 D、E 同方向的剖面，矽片兩端接在源汲極塊上，看得出為什麼不會掉下來
function sacrificial(spec, en, kit) {
  const { L, t, para, breakAt, arrow, lead } = tools(spec, en, kit);
  const w = 192, xs = [16, 224, 432], keys = ['dummy', 'sige', 'helper'], mw = 76;
  const icon = y => hatchFill(16, y, 14, 14, '#f1f5f9', INK_2);
  let svg = `<g class="wide-only">${icon(14)}${t(38, 26, L('heavy'), 12.5, INK, 'start', 700)}</g>`;
  const title = (x, y, k) => breakAt(x, y, L(k), k === 'helper' ? '之後' : [], w - 24, 11, INK, 'start', 700);
  const titleH = Math.max(...keys.map(k => title(0, 0, k).height));
  const top = 40, s = top + 22 + titleH + 60, ch = 22 + titleH + 60 + 14 + 28; // s 是矽基板的頂面，三組共用
  const sub = x => box('si', x, s, mw, 14, 0, 1);
  const minis = [
    // 假閘極 → 金屬閘極：兩側是側壁與絕緣層
    (x, after) => sub(x) + [0, 57].map(d => box('ox', x + d, s - 50, 19, 50, 0, 1)).join('') + [19, 50].map(d => box('nit', x + d, s - 50, 7, 50, 0, 1)).join('')
      + (after ? box('gate', x + 26, s - 50, 24, 50, 0, 1) + shape('hk', `M${x + 26} ${s - 50}h4v46h16v-46h4v50h-24z`, 1) : hatchFill(x + 26, s - 50, 24, 50, '#f1f5f9', INK_2)),
    // 矽鍺與矽交疊 → 挖掉矽鍺：兩端的源汲極塊與內側間隔物撐住三片矽；虛線是矽鍺原本的位置
    (x, after) => sub(x) + [0, 62].map(d => box('dopN', x + d, s - 60, 14, 60, 0, 1)).join('') + Array.from({ length: 6 }, (_, i) => {
      const yy = s - (i + 1) * 9.5;
      if (i % 2) return box([SI_CH, INK_2], x + 14, yy, 48, 9.5, 0, 1);
      return [14, 57].map(d => box('nit', x + d, yy, 5, 9.5, 0, 0.8)).join('') + (after ? line(`M${x + 20.5} ${yy + 1.4}h35v6.7h-35z`, EPI_LINE, 0.9, '3 2') : hatchFill(x + 19, yy, 38, 9.5, EPI, EPI_LINE));
    }).join(''),
    // 輔助圖形與兩側的間隔物 → 移除輔助圖形，只留下間隔物；兩組輔助圖形的間距等於寬度加兩個間隔物，留下的四條線等距
    (x, after) => sub(x) + [5, 45].map(d => (after ? '' : hatchFill(x + d + 6, s - 44, 14, 44, '#f1f5f9', INK_2)) + [0, 20].map(e => box('nit', x + d + e, s - 44, 6, 44, 0, 1)).join('')).join('')
  ];
  const under = { dummy: ['dummyGate', 'metalGate'], sige: ['sigeName', null], helper: ['helperName', 'spacer'] };
  keys.forEach((k, i) => {
    const x = xs[i];
    svg += card(x, top, w, ch, '#ffffff', LINE) + title(x + 12, top + 20, k).svg
      + minis[i](x + 10, false) + arrow(x + 88, s - 26, x + 104, s - 26, TEAL, 1.8) + minis[i](x + 106, true);
    under[k].forEach((key, j) => { if (key) svg += t(x + 48 + j * 96, s + 30, L(key), 11, INK_2, 'middle', 600); });
    // 輔助圖形與間隔物各拉一條引線，指到斜線本體與留下的綠色細條（I1 審查修正）
    if (k === 'helper') svg += lead(x + 35, s + 17, x + 28, s - 6) + lead(x + 145, s + 17, x + 134, s - 6);
  });
  // 下方：為什麼要先佔位
  const reason = en ? `${L('why1a')} ${L('why1b')}, ${L('why2')}, ${L('hold')}` : `${L('why1a')}${L('why1b')}，${L('why2')}，${L('hold')}`, y = top + ch + 12;
  const why = breakAt(96, y + 18, reason, L('why2'), 516, 10.5, INK_2, 'start'), bh = why.height + 20;
  svg += `<g class="wide-only">${card(16, y, 608, bh, LIGHT, LINE, 6)}${t(32, y + 18, L('why'), 11, TEAL, 'start', 800)}${why.svg}</g>`;
  // 手機：標題與「為什麼」改成窄版，三組卡片放大 1.4 倍由上往下排
  const head = para(38, 1012, L('heavy'), 290, 12.5, INK, 'start', 700), slim = breakAt(18, 1100, reason, [L('why2'), L('hold')], 306, 11.5, INK_2, 'start');
  svg += `<g class="phone-only">${icon(1000)}${head.svg}${card(4, 1060, 336, slim.height + 42, LIGHT, LINE, 6)}${t(18, 1080, L('why'), 12, TEAL, 'start', 800)}${slim.svg}</g>`;
  return { svg, height: y + bh + 8, phone: [`14 999 322 ${Math.ceil(head.height)}`, ...xs.map(x => `${x} ${top} ${w} ${ch.toFixed(1)} 1.4`), `4 1060 336 ${(slim.height + 42).toFixed(1)}`].join(';') };
}

// 定律圖的版面：每條定律一列，左欄是定律名稱與它的結論，右邊是一張大圖（434 寬）。ch13、ch14 也用同樣的版面，
// 但章節頁只載入本章一檔，所以各檔各放一份
function lawRows(tool, rootKey, rows) {
  const { L, t, para, arrow } = tool;
  let svg = t(16, 26, L(rootKey), 14, INK, 'start', 700), y = 40;
  for (const [name, end, h, body] of rows) {
    const a = para(0, 0, L(name), 156, 12.5, INK, 'start', 700), b = para(0, 0, L(end), 156, 11.5, TEAL, 'start', 700);
    const ty = y + 12 + (h - a.height - b.height - 22) / 2 + 10;
    svg += `<path d="M16 ${y} H624" stroke="${LINE}"/>` + para(16, ty, L(name), 156, 12.5, INK, 'start', 700).svg + arrow(22, ty + a.height - 9, 22, ty + a.height + 7, TEAL, 1.6)
      + para(16, ty + a.height + 22, L(end), 156, 11.5, TEAL, 'start', 700).svg + `<g transform="translate(190 ${y + 12})">${body}</g>`;
    y += h + 24;
  }
  return { svg, height: y };
}

// ch12 三條微縮定律：（一）平面、FinFET、GAA 的截面，青線是閘極管得到的面；下方是沿通道的剖面，汲極的影響伸進通道的距離依
// 面數一、三、四遞減（長度比依 1/√N，GAA 再計入較薄的矽片）。（二）鰭只能一根一根加，奈米片寬度可以連續調，
// 下方階梯與斜坡就是有效通道寬度。（三）源極到汲極的能障：虛線是汲極電壓低、實線是汲極電壓高，平面的能障被拉低，GAA 幾乎不動
function scalingLaws(spec, en, kit) {
  const tool = tools(spec, en, kit), { L, t, arrow } = tool;
  const wrapLine = d => line(d, '#0f766e', 2.6);
  // 一、上排截面
  const cuts = [
    box('si', 10, 46, 118, 28) + box('gate', 34, 20, 70, 23) + box('ox', 34, 43, 70, 3, 0, 0.7) + wrapLine('M34 46H104'),
    box('gate', 34, 20, 70, 42) + box('si', 10, 64, 118, 10) + box('si', 60, 30, 18, 36, 0, 0) + box('ox', 10, 58, 50, 6, 0, 0.7) + box('ox', 78, 58, 50, 6, 0, 0.7) + wrapLine('M60 57V30H78V57'),
    box('si', 10, 64, 118, 10) + box('ox', 10, 61, 118, 3, 0, 0.7) + box('gate', 30, 18, 78, 43) + [23, 36, 49].map(v => box('si', 42, v, 54, 6) + wrapLine(`M42 ${v}H96V${v + 6}H42Z`)).join('')
  ];
  // 沿通道剖面：閘極一樣短，汲極的影響（暖色）伸進通道的長度不同。平面只有上方一個閘極，離閘極越遠越擋不住，所以影響從底部伸得最深（4.9.0）
  const strip = (reach, both) => box('gate', 44, 84, 50, 7) + (both ? box('gate', 44, 111, 50, 7) : '') + box('dopN', 10, 92, 34, 18) + box('si', 44, 92, 50, 18)
    + shape('hot', both ? `M94 92Q${94 - 2 * reach} 101 94 110Z` : `M94 92C86 99 ${94 - reach * 0.66} 105 ${94 - reach} 110H94Z`) + box('dopN', 94, 92, 40, 18) + t(114, 105, L('drain'), 11, INK, 'middle', 600)
    + line(`M94 ${both ? 122 : 114}v6M${94 - reach} ${both ? 122 : 114}v6M94 ${both ? 125 : 117}H${94 - reach}`, WARM, 1.5);
  const names = ['planar', 'finfet', 'gaa'];
  const one = names.map((k, i) => `<g transform="translate(${i * 148} 0)">${t(69, 11, L(k), 11.5, INK, 'middle', 700)}${cuts[i]}${strip([42, 24, 16][i], i > 0)}</g>`).join('') + t(40, 131, L('length'), 11, RED, 'middle', 700);
  // 二、整數顆的階梯與連續的斜坡
  const fins = n => Array.from({ length: n }, (_, k) => { const x = -(n - 1) * 7 + k * 14; return box('si', x - 3, 26, 6, 27, 0, 0) + line(`M${x - 3} 49V26H${x + 3}V49`, '#0f766e', 2.2); }).join('');
  const two = t(96, 11, L('finfet'), 11.5, INK, 'middle', 700) + [0, 1, 2].map(i => `<g transform="translate(${32 + i * 64} 0)">${box('gate', -26, 19, 52, 31)}${fins(i + 1)}${box('si', -28, 53, 56, 7)}${box('ox', -28, 49, 56, 4, 0, 0.5)}${fins(i + 1)}</g>`).join('')
    + shape(['#ccfbf1', '#0f766e'], 'M4 90V82H64V74H128V66H188V90Z', 1.6) + t(96, 105, L('integer'), 11, INK_2)
    + t(336, 11, L('gaa'), 11.5, INK, 'middle', 700) + [18, 32, 46].map((w, i) => `<g transform="translate(${272 + i * 64} 0)">${box('gate', -28, 19, 56, 33)}${box('ox', -28, 52, 56, 3, 0, 0.5)}${box('si', -28, 55, 56, 5)}${[23, 33, 43].map(v => box('si', -w / 2, v, w, 5, 0, 0) + line(`M${-w / 2} ${v}h${w}v5h${-w}z`, '#0f766e', 2)).join('')}</g>`).join('')
    + shape(['#ccfbf1', '#0f766e'], 'M244 90V82L428 65V90Z', 1.6) + t(329, 105, L('tune'), 11, INK_2);
  // 三、能障
  const hill = (top, end) => `M8 58H42C58 58 58 ${top} 76 ${top}H92C116 ${top} 112 ${end} 138 ${end}H186`;
  const elec = [16, 27, 38].map(x => dot(['#e0f2fe', BLUE], x, 52, 3.6)).join('');
  const plot3 = (x, k, high, leaky) => `<g transform="translate(${x} 0)">${t(8, 14, L(k), 11.5, INK, 'start', 700)}${shape(['#f1f5f9', ''], hill(high, 98) + 'V106H8Z')}${line(hill(28, 74), '#64748b', 1.4, '4 3')}${line(hill(high, 98), leaky ? WARM : '#0f766e', 2.4)}${elec}`
    + go(162, 76, 162, 95, '#334155', 1.6) + t(162, 69, L('drain'), 11, INK_2)
    + (leaky ? go(84, 29, 84, high - 2, WARM, 2) + line('M46 46C58 42 66 36 90 36C108 36 112 44 118 60', BLUE, 1.6, '3 2.5') + `<path d="M121 67l-6.5 -6 6.5 -2.5z" fill="${BLUE}"/>` + t(108, 24, L('barrier'), 11, RED, 'start', 700)
      : line('M46 46C54 44 57 42 60 40', BLUE, 1.6, '3 2.5') + line('M58 33l8 8M66 33l-8 8', BLUE, 1.8) + t(108, 24, L('barrier'), 11, TEAL, 'start', 700)) + '</g>';
  const three = plot3(0, 'planar', 46, true) + plot3(240, 'gaa', 30, false);
  return lawRows(tool, 'root', [['b0', 'l0', 134, one], ['b1', 'l1', 108, two], ['b2', 'l2', 108, three]]);
}

// ── 小場景（4.5.0）：前段三大異常與對策 ──
// 奈米片沿通道剖面：兩端是磊晶源汲極，層與層之間靠內間隔層隔開；bend 是上兩片往中間彎的量
const sheets = bend => box('si', 4, 76, 142, 10) + box('epi', 4, 8, 20, 68) + box('epi', 126, 8, 20, 68)
  + [[14, bend], [35, -bend * 0.62], [56, 0]].map(([y, d]) => shape('si', `M24 ${y}Q75 ${y + 2 * d} 126 ${y}V${y + 7}Q75 ${y + 7 + 2 * d} 24 ${y + 7}Z`)).join('');
const innerSpacers = skip => [21, 42, 63].map((y, i) => box('nit', 24, y, 9, i === 2 ? 13 : 14) + (skip && i === 2 ? '' : box('nit', 117, y, 9, i === 2 ? 13 : 14))).join('');
// 沾黏：濕製程留下的液體靠毛細力把上兩片吸在一起；右下的內間隔層被掏空，缺口直通磊晶
const sheetStick = () => shape('water', 'M37 20L113 20Q104 31 113 38L37 38Q46 31 37 20Z', 1.6) + sheets(8.6) + innerSpacers(true)
  + shape(['#ffffff', WARM], 'M126 64Q137 69.5 126 75', 1.4) + go(75, 6, 75, 17, WARM, 2) + go(75, 52, 75, 40, WARM, 2) + ring(125, 69, 12);
// 乾式氣相釋放：片與片之間只有氣體，沒有液面；六塊內間隔層深度一致
const sheetClear = () => sheets(0) + innerSpacers(false)
  + [[46, 28], [62, 31], [80, 26], [98, 30], [42, 50], [58, 47], [76, 51], [94, 47], [108, 51], [50, 69], [70, 71], [88, 67], [104, 70]].map(([x, y]) => dot(['#ede9fe', '#6d28d9'], x, y, 2.2, 1)).join('');
// GAA 沿通道剖面：閘極夾在兩側磊晶之間；base 是底部那一層，voids 決定磊晶裡有沒有空洞
// 沒有底部隔離層時，閘極與側壁直接站在矽上（62）；有隔離層時站在它的頂面（60）
const gaaCut = (base, void_, gh = base ? 54 : 56) => box('si', 4, 62, 142, 24) + base + box('gate', 52, 6, 46, gh) + box('nit', 46, 6, 6, gh) + box('nit', 98, 6, 6, gh)
  + [14, 30, 46].map(y => box('si', 46, y, 58, 6)).join('') + [6, 104].map(x => shape('epi', `M${x} 10H${x + 40}V${void_ ? 70 : 60}H${x}Z`)).join('')
  + (void_ ? [26, 124].map(x => shape(['#ffffff', WARM], `M${x} 40l9 12l-9 12l-9 -12Z`, 1.6)).join('') : '');
// 最底層奈米片下方的矽不受閘極控制，電流從那裡繞過去；磊晶晶面太早合併，底部留下鑽石形空洞
const subFinLeak = () => gaaCut('', true) + line('M47 68C58 78 90 78 99 71', WARM, 2.4, '5 3') + `<path d="M104 66l-2 9.5l-6.5 -6z" fill="${WARM}"/>` + [60, 74, 88].map((x, i) => dot(['#e0f2fe', '#075985'], x, [74.6, 75.6, 74.4][i], 2.8, 1)).join('');
// 底部介電隔離層把漏電的路整條切斷；循環沉積回蝕讓磊晶由下往上長實
const bottomIsolation = () => gaaCut(box('ox', 4, 60, 142, 9), false) + line('M10 50h32M10 40h32M10 30h32M10 20h32M108 50h32M108 40h32M108 30h32M108 20h32', '#1e3a5f', 0.8, '3 3');
// 背面接觸：上方是磊晶與閘極，下方是背面電源導線；dx 是接觸孔的位置
const backSide = vias => box('ox', 4, 34, 142, 34) + box('gate', 56, 6, 38, 28) + [11, 20].map(y => box('si', 48, y, 54, 5)).join('') + box('epi', 14, 6, 34, 30) + box('epi', 102, 6, 34, 30) + vias + box('cu', 4, 68, 142, 16);
// 疊對偏移：接觸孔往右偏，沒落在磊晶上；虛線是原本該落的位置
const backViaOff = () => backSide([24, 112].map(x => `${line(`M${x} 38V66M${x + 14} 38V66`, '#475569', 1.2, '3 2')}${box('w', x + 17, 36, 14, 32)}`).join('')) + go(26, 52, 40, 52, WARM, 2) + go(114, 52, 128, 52, WARM, 2) + ring(52, 36, 9);
// 自對準：兩側的氮化矽把接觸孔限在磊晶正下方
const backViaAligned = () => backSide([24, 112].map(x => box('nit', x - 7, 36, 28, 32) + box('w', x, 34, 14, 34)).join(''));

export const PICTORIALS = { scalingLaws, sheetStick, sheetClear, subFinLeak, bottomIsolation, backViaOff, backViaAligned, planarLeak, gaaFlow, backsidePower, strainHkmg, sacrificial };
export { planarLeak, gaaFlow, backsidePower, strainHkmg, sacrificial };
