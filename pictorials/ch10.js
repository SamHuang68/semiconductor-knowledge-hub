// ch10 的段落實物示意圖繪製函式（自 pictorials.js 依章拆出，函式內容未改）；共用配色與工具在 pictorials/shared.js。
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
  PINK,
  RED,
  SI,
  LIGHT,
  tools,
  COPPER,
  AL,
  VIOLET,
  W_PLUG,
  SOLDER_D,
  card,
  xmark,
  thinArrow,
  DIEL_C,
  SPACER_C,
  OXIDE,
  OXIDE_LINE,
  METAL_GATE,
  DOPED_N,
  DOPED_N_LINE,
  textW,
  defectSheet
} from './shared.js';
import { box, shape, dot, line, go, good, bad, ring, axes, plot, balls, SLATE, WARM, VIOLET as SCENE_VIOLET } from './scenes.js';

const LINER = '#9d174d'; // 阻障層：與雙大馬士革流程圖同色


// ch10 從鋁到銅：上排鋁是鋪滿、蓋光阻往下蝕刻、留下導線；中間的橫幅畫出銅為什麼不能照做；下排銅是挖溝、填滿、磨平。
// 第三格的研磨墊與被磨掉的多餘銅（斜線）對應圖說的「再磨平」（4.5.0 補上標籤，沿用圖說的字）
function alToCu(spec, en, kit) {
  const { L, t, para, arrow } = tools(spec, en, kit);
  // 英文的「Aluminum」「Copper」放在各列上方，三格才能整列放寬、手機也切得開；up 是上方標題占的高度
  const xs = en ? [55, 245, 435] : [128, 296, 464], up = en ? 22 : 0, w = 150, lines2 = [22, 96], lw = 32;
  const cap = (i, y, key) => para(xs[i] + w / 2, y, L(key), w + 4, 11, INK_2);
  const links = y => arrow(xs[0] + w + 2, y, xs[1] - 2, y, TEAL, 1.8) + arrow(xs[1] + w + 2, y, xs[2] - 2, y, TEAL, 1.8);
  // 鋁列：絕緣層頂面在 y = 60
  let svg = en ? t(16, -4, L('al'), 15, INK, 'start', 800) : t(64, 66, L('al'), 17, INK, 'middle', 800);
  svg += xs.map(x => box('ox', x, 60, w, 30)).join('') + box('al', xs[0], 44, w, 16) + [[18, 14], [44, 22], [75, 12], [104, 21], [132, 14]].map(([dx, y]) => dot('al', xs[0] + dx, y, 3.4) + go(xs[0] + dx, y + 6, xs[0] + dx, y + 19, SLATE, 1.5)).join('');
  // 蝕刻中：光阻下面的鋁還在，其他地方已經去掉大半
  svg += shape('al', `M${xs[1]} 60V54H${xs[1] + 22}V44H${xs[1] + 54}V54H${xs[1] + 96}V44H${xs[1] + 128}V54H${xs[1] + w}V60Z`) + lines2.map(dx => box('res', xs[1] + dx, 33, lw, 11)).join('')
    + [10, 66, 75, 84, 140].map(dx => go(xs[1] + dx, 14, xs[1] + dx, 50, SCENE_VIOLET, 1.7)).join('');
  svg += lines2.map(dx => box('al', xs[2] + dx, 44, lw, 16)).join('') + links(66);
  const a = ['alStep1', 'alStep2', 'alStep3'].map((k, i) => cap(i, 108, k));
  svg += a.map(p => p.svg).join('');
  // 橫幅：銅蓋著光阻，離子往下打卻挖不動
  const by = 108 + Math.max(...a.map(p => p.height)) + 2;
  const tw = en ? 262 : 440, hard = para(0, 0, L('hardEtch'), tw, 12, RED, 'start', 700), oppText = `${L('opposite')}${en ? ': ' : '：'}${L('digFirst')}${en ? ', ' : '，'}${L('fillCu')}`, opp = para(0, 0, oppText, tw, 12, TEAL, 'start', 700);
  const bh = Math.max(66, hard.height + opp.height + 22), bi = en ? 80 : 0, ty = by + (bh - hard.height - opp.height - 4) / 2 + 12;
  svg += box(['#fff4ea', '#f0c9a4'], 16, by, 608, bh, 8, 1) + `<g transform="translate(${30 + bi} ${by + (bh - 58) / 2})">${box('ox', 0, 46, 96, 12) + box('cu', 0, 30, 96, 16) + [8, 66].map(x => box('res', x, 20, 22, 10)).join('')
    + line('M36 3L46 27', SCENE_VIOLET, 1.8) + go(46, 27, 57, 5, SCENE_VIOLET, 1.8) + bad(114, 30, 10)}</g>`
    + para(170 + bi, ty, L('hardEtch'), tw, 12, RED, 'start', 700).svg + para(170 + bi, ty + hard.height + 4, oppText, tw, 12, TEAL, 'start', 700).svg;
  // 銅列：絕緣層頂面在 cy + 54
  const cy = by + bh + up, top = cy + 54, dig = x => `M${x} ${top}H${x + 22}V${top + 20}H${x + 54}V${top}H${x + 96}V${top + 20}H${x + 128}V${top}H${x + w}V${top + 38}H${x}Z`;
  svg += (en ? t(16, cy - 1, L('cu'), 15, INK, 'start', 800) + t(24 + textW(L('cu'), 15) * 1.05, cy - 1, L('cuLow'), 11.5, INK_2, 'start') : t(64, top + 8, L('cu'), 17, INK, 'middle', 800) + para(64, top + 28, L('cuLow'), 92, 11, INK_2).svg) + xs.map(x => shape('ox', dig(x))).join('') + links(top + 18);
  svg += [38, 112].map(dx => go(xs[0] + dx, top - 26, xs[0] + dx, top + 14, SCENE_VIOLET, 1.7)).join('');
  svg += shape('cu', `M${xs[1]} ${top - 13}Q${xs[1] + 38} ${top - 9} ${xs[1] + 75} ${top - 13}T${xs[1] + w} ${top - 13}V${top}H${xs[1] + 128}V${top + 20}H${xs[1] + 96}V${top}H${xs[1] + 54}V${top + 20}H${xs[1] + 22}V${top}H${xs[1]}Z`);
  // 磨平：左半還有多餘的銅被研磨墊磨掉，右半已經和絕緣層齊平
  svg += lines2.map(dx => box('cu', xs[2] + dx, top, lw, 20)).join('') + box('dark', xs[2] + 14, top - 34, 122, 10, 2) + box('steel', xs[2] + 14, top - 24, 122, 9, 1) + box('dark', xs[2] + 71, top - 42, 8, 8)
    + `<rect x="${xs[2]}" y="${top - 13}" width="${w}" height="13" fill="none" stroke="${WARM}" stroke-width="1.2" stroke-dasharray="4 2.5"/>` + Array.from({ length: 18 }, (_, k) => line(`M${xs[2] + 4 + k * 8} ${top - 2}l6 -9`, WARM, 0.9)).join('')
    + line(`M${xs[2] + 92} ${top - 38}C${xs[2] + 116} ${top - 46} ${xs[2] + 138} ${top - 42} ${xs[2] + 143} ${top - 30}`, SLATE, 1.6) + go(xs[2] + 142, top - 33, xs[2] + 143.5, top - 25, SLATE, 1.6);
  const c = ['digFirst', 'fillCu', 'polish'].map((k, i) => cap(i, top + 56, k));
  const body = svg + c.map(p => p.svg).join('');
  return { svg: up ? `<g transform="translate(0 ${up})">${body}</g>` : body, height: Math.ceil(up + top + 56 + Math.max(...c.map(p => p.height), 28)) };
}

// ch10 越來越細的挑戰：上排左邊是電阻（寬、窄兩個截面的 U 形阻障層同厚，窄線裡電子較常撞到邊界），右邊是電遷移（空洞在電子流的上游端）；
// 下排整列是銅磨完之後的 Q-Time。阻障層與覆蓋層的顏色和雙大馬士革流程圖一致；不標時間（技術審查修正）
function thinWires(spec, en, kit) {
  const { L, t, para, breakAt, arrow, lead } = tools(spec, en, kit);
  const CAP = ['#bbf7d0', '#15803d'], LW = 296, RX = 328;
  let svg = t(320, 20, L('thinner'), 14, INK, 'middle', 800) + t(16 + LW / 2, 46, L('resistance'), 13, RED, 'middle', 800) + t(RX + LW / 2, 46, L('em'), 13, RED, 'middle', 800);
  // 左上：截面
  const wire = (x, w) => box('cu', x, 65, w, 68, 0, 0.1) + `<path d="M${x + 3.5} 65V129.5H${x + w - 3.5}V65" fill="none" stroke="${LINER}" stroke-width="7"/>`;
  svg += box('ox', 16, 65, LW, 82) + wire(40, 104) + wire(262, 30) + box(CAP, 16, 57, LW, 8)
    + lead(203, 66, 203, 74) + t(203, 86, L('cap'), 11, '#115e59', 'middle', 700) + t(203, 122, L('barrier'), 11, LINER, 'middle', 700)
    + [[145, -1], [261, 1]].map(([x, s]) => { const half = textW(L('barrier'), 11) / 2 + 4; return `<path d="M${203 + s * half} 118H${x}" stroke="${MUTED}" stroke-dasharray="2 2"/>`; }).join('');
  const share = para(16 + LW / 2, 164, L('barrierShare'), LW, 11.5, INK_2);
  svg += share.svg;
  // 左下：俯視的寬線與窄線，折線是電子的路徑，轉折處是撞到邊界
  let y = 164 + share.height + 4;
  const band = (yy, h, pts) => box('cu', 16, yy, LW, h) + line(`M24 ${yy + h / 2}${pts.map(([dx, dy]) => `L${24 + dx} ${yy + dy}`).join('')}`, BLUE, 1.6) + pts.map(([dx, dy]) => dot([WARM, ''], 24 + dx, yy + dy, 2.4)).join('') + dot(['#e0f2fe', BLUE], 24, yy + h / 2, 4.4, 1.3) + line(`M21.8 ${yy + h / 2}h4.4`, BLUE, 1.3);
  const zig = Array.from({ length: 11 }, (_, k) => [24 + k * 23, k % 2 ? 15 : 3]);
  svg += band(y, 40, [[92, 4], [192, 36]]) + go(216, y + 36, 300, y + 10, BLUE, 1.6) + band(y + 50, 18, zig) + go(278, y + 53, 302, y + 62, BLUE, 1.6);
  const scatter = para(16 + LW / 2, y + 86, L('scatter'), LW, 11.5, INK_2);
  svg += scatter.svg;
  const leftBottom = y + 86 + scatter.height;
  // 右上：導線剖面，兩端由導通孔接到下層；電子由左往右，左端空了、右端鼓起來
  const flow = para(RX + LW / 2, 64, L('longCurrent'), LW, 11.5, INK_2), wy = 64 + flow.height + 26;
  svg += flow.svg + box('ox', RX, wy - 14, LW, 92) + [RX + 8, RX + 228].map(x => box('cu', x, wy + 58, 60, 20)).join('') + [RX + 30, RX + 250].map(x => box('cu', x, wy + 34, 16, 25)).join('')
    // 一整條線：側面與底部有阻障層、頂面有覆蓋層；空洞吃穿整個線厚，露出導通孔的頂面；另一端的銅把覆蓋層頂穿
    + shape(['#f4b183', ''], `M${RX + 14} ${wy + 2}H${RX + 282}V${wy + 34}H${RX + 266}V${wy + 58}H${RX + 250}V${wy + 34}H${RX + 46}V${wy + 58}H${RX + 30}V${wy + 34}H${RX + 14}Z`)
    + shape(['#ffffff', WARM], `M${RX + 25} ${wy + 2}C${RX + 31} ${wy + 12} ${RX + 31} ${wy + 24} ${RX + 25} ${wy + 34}H${RX + 67}C${RX + 58} ${wy + 24} ${RX + 58} ${wy + 12} ${RX + 67} ${wy + 2}Z`, 1.6)
    + line(`M${RX + 14} ${wy + 2}V${wy + 34}H${RX + 30}V${wy + 58}H${RX + 46}V${wy + 34}H${RX + 250}V${wy + 58}H${RX + 266}V${wy + 34}H${RX + 282}V${wy + 2}`, LINER, 3) + box(CAP, RX, wy - 4, LW, 6, 0, 1)
    + shape(['#f4b183', ''], `M${RX + 236} ${wy + 3}C${RX + 240} ${wy - 13} ${RX + 270} ${wy - 13} ${RX + 274} ${wy + 3}Z`) + line(`M${RX + 236} ${wy + 2}C${RX + 240} ${wy - 13} ${RX + 270} ${wy - 13} ${RX + 274} ${wy + 2}`, WARM, 1.4)
    + t(RX + 84, wy + 22, L('electrons'), 11, INK, 'start', 700) + go(RX + 90 + textW(L('electrons'), 11), wy + 18, RX + 226, wy + 18, BLUE, 2) + ring(RX + 46, wy + 18, 20);
  const voids = para(RX + 74, wy + 56, L('voids'), 150, 11.5, RED, 'start', 700);
  svg += voids.svg + lead(RX + 58, wy + 36, RX + 70, wy + 48);
  // 右中：放大看銅原子被電子撞走
  const zy = wy + 92, zh = 46;
  svg += box(['#fff4ea', '#f0c9a4'], RX, zy, LW, zh, 6, 1) + [[RX + 126, 8, 15], [RX + 115, 8, 32]].map(([x, n, dy]) => Array.from({ length: n }, (_, k) => dot('cu', x + k * 22, zy + dy, 7)).join('')).join('')
    + [[62, 15], [71, 32], [49, 32]].map(([dx, dy]) => `<circle cx="${RX + dx}" cy="${zy + dy}" r="7" fill="#ffffff" stroke="${WARM}" stroke-width="1.2" stroke-dasharray="3 2"/>`).join('') + dot('cu', RX + 92, zy + 14, 7, 1.8) + go(RX + 101, zy + 14, RX + 116, zy + 14, WARM, 1.6)
    + [[14, 15], [14, 32]].map(([dx, dy]) => dot(['#e0f2fe', BLUE], RX + dx, zy + dy, 5, 1.3) + line(`M${RX + dx - 2.6} ${zy + dy}h5.2`, BLUE, 1.4) + go(RX + dx + 8, zy + dy, RX + (dy === 15 ? 52 : 39), zy + dy, BLUE, 1.6)).join('');
  const push = para(RX + LW / 2, zy + zh + 17, L('pushAtoms'), LW, 11.5, INK_2);
  svg += push.svg;
  // 下排：銅磨完之後的時間軸；在時限內接到覆蓋層，超過時限往下
  const qy = Math.max(leftBottom, zy + zh + 17 + push.height) + 4, kh = para(320, qy + 22, L('kh'), 600, 13, INK, 'middle', 800);
  svg += `<path d="M16 ${qy} H624" stroke="${LINE}"/>` + kh.svg;
  const sy = qy + 22 + kh.height + 6, SW = 116;
  const sect = (x, yy, state) => box('ox', x, yy, SW, 46) + box('cu', x + 28, yy, 60, 32, 0, 0.1) + `<path d="M${x + 28} ${yy}V${yy + 32}H${x + 88}V${yy}" fill="none" stroke="${LINER}" stroke-width="4"/>`
    + (state === 'cap' ? box(CAP, x, yy - 8, SW, 8) : '') + (state === 'bad' ? shape(['#57534e', '#292524'], `M${x + 30} ${yy}q7 -7 14 -2q7 -6 14 0q7 -6 14 -1q8 -5 14 3q-4 8 -11 5q-7 6 -14 1q-8 6 -15 0q-9 5 -16 -6z`, 1) : '');
  // 銅 CMP 完成在左；右邊的時間軸在時限內往下接到覆蓋層，過了時限才往下接到腐蝕。時間軸連同兩個結果寬 344 以內，手機上是一整塊
  const ly = sy + 26, sTop = ly + 46, c0 = 142, x0 = 222, ca = 287, lim = 392, cb = 492, CW = 134, qx = (x0 + lim) / 2 - (textW(L('qt'), 12) + 22) / 2;
  svg += line(`M${x0} ${ly - 8}v16M${lim} ${ly - 8}v16M${x0} ${ly}H${lim}`, BLUE, 2.2) + kit.iconAt('clock', qx, ly - 28, 17, BLUE) + t(qx + 22, ly - 15, L('qt'), 12, BLUE, 'start', 700)
    + go(ca, ly + 1, ca, sTop - 11, TEAL, 2.2) + line(`M${lim + 1} ${ly}H${cb}V${ly + 18}`, WARM, 2.2) + go(cb, ly + 14, cb, sTop - 8, WARM, 2.2)
    + t(cb - 10, ly + 24, L('over'), 11.5, RED, 'end', 700) + sect(c0 - SW / 2, ly - 23, '') + para(c0, ly + 40, L('done'), SW + 12, 11.5, INK_2).svg + sect(ca - SW / 2, sTop, 'cap') + sect(cb - SW / 2, sTop, 'bad');
  const capd = para(ca, sTop + 63, L('capDep'), CW - 6, 11.5, TEAL, 'middle', 700), why = breakAt(cb, sTop + 63, L('corrode'), '氧化', CW, 11.5, RED, 'middle', 700), eng = para(cb, sTop + 67 + why.height, L('eng'), CW, 11.5, INK, 'middle', 600);
  svg += capd.svg + why.svg + eng.svg;
  return { svg, height: Math.ceil(sTop + 60 + why.height + eng.height) };
}

// ch10 常見異常：五種金屬化異常的剖面縮圖，卡片只放名稱與結果
function metalDefects(spec, en, kit) {
  const ox = box('ox', 10, 8, 130, 74), under = box('cu', 40, 66, 70, 13);
  // 正常的導線與導通孔：上寬下窄，側壁與孔底都有阻障層，底部接到下層導線
  const wire = shape('cu', 'M38 8V38H63V66H87V38H112V8Z') + line('M38 8V38H63V66H87V38H112V8', PINK, 3);
  const pair = [[26, 34], [90, 34]].map(([x, w]) => box('cu', x, 8, w, 38) + line(`M${x} 8V46H${x + w}V8`, PINK, 3)).join('');
  const circle = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${WARM}" stroke-width="1.8" stroke-dasharray="4 2.5"/>`;
  return defectSheet(tools(spec, en, kit), [['void', 'voidResult'], ['residue', 'residueResult'], ['openVia', 'openResult'], ['barrier', 'barrierResult'], ['lowk', 'lowkResult']], [
    ox + under + wire,
    // 銅填充空洞：導通孔中間沒填滿
    ox + under + wire + shape(['#ffffff', WARM], 'M75 27C67 36 68 52 75 58C82 52 83 36 75 27Z', 2),
    // 銅殘留：表面的銅把兩條導線接起來
    box('ox', 10, 20, 130, 62) + `<g transform="translate(0 12)">${pair}</g>` + shape('cu', 'M58 21C64 12 72 16 78 13S90 14 92 21Z', 1.6) + circle(75, 18, 15),
    // 導通孔不通：孔底隔著一層殘留，沒接到下層導線
    ox + under + shape('cu', 'M38 8V38H63V54H87V38H112V8Z') + line('M38 8V38H63V54H87V38H112V8', PINK, 3) + box(['#64748b', INK], 63, 56, 24, 9) + circle(75, 60, 17),
    // 阻障層失效：內襯有缺口，銅往介電層擴散
    ox + box('cu', 34, 8, 54, 50) + line('M34 8V58H88V46M88 26V8', PINK, 3) + [[95, 30], [97, 40], [105, 35], [108, 45], [114, 27], [119, 38], [128, 33]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2" fill="#f4b183" stroke="${WARM}"/>`).join(''),
    // 低介電材料損傷：右半還貼著下層，左半被掀起，介面由左緣一路剝開到裂縫尖端；掀起的部分往上裂開
    box('ox', 10, 56, 130, 26) + shape('low', 'M10 3C38 7 74 18 104 18H140V56H104C74 56 38 45 10 41Z') + [[19, 13], [21, 34], [59, 22], [62, 39], [98, 26], [103, 46], [120, 34], [132, 25], [131, 48]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.4" fill="#ffffff" stroke="#7f9cc4"/>`).join('')
      + '<path d="M10 41C38 45 74 56 104 56H10Z" fill="#ffffff"/>' + line('M10 41C38 45 74 56 104 56H10', WARM, 2) + line('M41 47l-6 -10 8 -8 -5 -10M80 54l5 -10 -7 -8 5 -11', WARM, 2.2)
  ]);
}

// ch10 後段金屬互連條例總覽：由下往上是局部、中階、全域與封裝介面；局部層兩種材料依製程擇用（兩種填色並列），
// 氣隙只畫在少數幾條線之間（技術審查修正）。數值都出自本段表格
function beolTiers(spec, en, kit) {
  const { L, para, lead } = tools(spec, en, kit);
  const X0 = 24, X1 = 300, LX = 324, LW = 296, CO = '#94a3b8', RU = '#ddd6fe';
  const sep = en ? ', ' : '、';
  // 右側說明：每列一段字，chip 是圖例小方塊（凸塊用圓、氣隙用虛線框），所以不必從剖面拉長線過來
  const block = (yTop, rows) => {
    let yy = yTop + 14, out = '';
    rows.forEach(([text, size, fill, weight, chip]) => {
      const p = para(LX + (chip ? 18 : 0), yy, text, LW - (chip ? 18 : 0), size, fill, 'start', weight);
      if (chip) out += chip[2] === 'round' ? `<circle cx="${LX + 6}" cy="${yy - 4}" r="6" fill="${chip[0]}" stroke="${chip[1]}"/>` : `<rect x="${LX}" y="${yy - 10}" width="12" height="12"${chip[2] ? ' rx="4" stroke-dasharray="2 1.5"' : ''} fill="${chip[0]}" stroke="${chip[1]}"/>`;
      out += p.svg; yy += p.height + 2;
    });
    return out;
  };
  const cu = (x, y, w, h, sw = 0.9) => `<rect x="${+x.toFixed(1)}" y="${y}" width="${w}" height="${h}" fill="${COPPER}" stroke="${RED}" stroke-width="${sw}"/>`;
  const C = [70, 162, 254], P = 30.67; // 三等分的中心；中階導線的間距
  // 三層各自一條色帶，色帶之間的斷口表示省略的層；每個三等分都有一條由電晶體一路接到頂層的路，導通孔越往上越粗
  let svg = `<rect x="${X0}" y="58" width="${X1 - X0}" height="90" fill="${LIGHT}"/><rect x="${X0}" y="156" width="${X1 - X0}" height="102" fill="#e8eef7"/><rect x="${X0}" y="266" width="${X1 - X0}" height="88" fill="${LIGHT}"/>`;
  // 中階的絕緣層是多孔超低介電質：小孔只畫在導線之間的空隙，避開導線、導通孔與氣隙
  svg += [[53, 178], [57, 197], [52, 216], [56, 238], [84, 180], [87, 226], [114, 190], [118, 209], [114, 231], [145, 178], [149, 200], [145, 222], [148, 241], [176, 187], [180, 212], [175, 235], [206, 179], [210, 202], [206, 224], [237, 190], [241, 214], [237, 238], [268, 181], [271, 227]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="#ffffff" stroke="#7f9cc4"/>`).join('');
  // 封裝介面與全域層：凸塊、凸塊底金屬、鋁墊、兩層超厚銅
  svg += `<circle cx="162" cy="23" r="16" fill="#e2e8f0" stroke="${INK_2}"/><rect x="140" y="39" width="44" height="4" fill="${INK_2}"/><rect x="122" y="43" width="80" height="15" fill="${AL}" stroke="${INK_2}"/>`
    + cu(150, 58, 24, 9) + C.map(c => cu(c - 8, 87, 16, 17) + cu(c - 6, 125, 12, 60)).join('') + C.map(c => cu(c - 34, 66, 68, 22, 1.1) + cu(c - 34, 103, 68, 22, 1.1)).join('');
  // 中階：三層較細的銅線；導通孔把三排接起來，並往下接到局部層
  svg += C.map(c => cu(c - 4, 188, 8, 48) + cu(c - 3.5, 236, 7, 46)).join('') + [[-1, 0], [1, 1]].map(([k, r]) => C.map(c => cu(c + k * P - 3.5, r ? 214 : 186, 7, 18)).join('')).join('')
    + [175, 203, 231].map(y => Array.from({ length: 9 }, (_, i) => cu(39.33 - 7 + i * P, y, 14, 12)).join('')).join('')
    // 氣隙：只畫在中間一層少數幾條線之間
    + [C[0] + P / 2, C[2] + P / 2].map(c => `<rect x="${(c - 6).toFixed(1)}" y="202" width="12" height="14" rx="4" fill="#ffffff" stroke="${TEAL}" stroke-dasharray="2 1.5"/>`).join('');
  // 局部：最細的三層，依製程擇用銅（超薄阻障層）、鈷或釕（無阻障層），三組之間用虛線分開，不是同一層混用
  C.forEach((c, s) => {
    const [fill, stroke] = [[COPPER, PINK], [CO, INK_2], [RU, VIOLET]][s], piece = (x, y, w, h) => `<rect x="${x.toFixed(1)}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width=".8"/>`;
    svg += [-1, 1].map(k => piece(c + k * 25.2 - 1.75, 290, 3.5, 36)).join('') + piece(c - 1.75, 290, 3.5, 36)
      + [-2, 0, 2].map(j => `<rect x="${(c + j * 12.6 - 2).toFixed(1)}" y="334" width="4" height="20" fill="${W_PLUG}" stroke="${INK_2}" stroke-width=".6"/>`).join('')
      + [282, 304, 326].map(y => [-3, -2, -1, 0, 1, 2, 3].map(j => piece(c + j * 12.6 - 3, y, 6, 8)).join('')).join('');
  });
  svg += [116, 208].map(x => `<path d="M${x} 280 V352" stroke="${MUTED}" stroke-dasharray="3 3"/>`).join('');
  // 元件層：接觸窗落在源汲極，閘極在兩根接觸窗之間
  svg += `<rect x="${X0}" y="354" width="${X1 - X0}" height="22" fill="${SI}" stroke="${INK_2}"/>`
    + C.map(c => [-2, 0, 2].map(j => `<rect x="${(c + j * 12.6 - 6).toFixed(1)}" y="354" width="12" height="6" fill="${DOPED_N}" stroke="${DOPED_N_LINE}" stroke-width=".7"/>`).join('') + [-1, 1].map(j => `<rect x="${(c + j * 12.6 - 5).toFixed(1)}" y="345" width="10" height="9" fill="${METAL_GATE}" stroke="${INK}" stroke-width=".8"/>`).join('')).join('');
  // 斷口：上下兩條波浪線之間留白
  const wave = (y, dir) => ` q${dir * 5.75} ${-3.5 * dir} ${dir * 11.5} 0 t${dir * 11.5} 0`.repeat(12);
  svg += [[142, 162], [252, 272]].map(([a, b]) => `<path d="M${X0} ${a}${wave(a, 1)}L${X1} ${b}${wave(b, -1)}Z" fill="#ffffff"/><path d="M${X0} ${a}${wave(a, 1)}M${X0} ${b}${wave(b, 1)}" fill="none" stroke="${MUTED}"/>`).join('');
  svg += block(4, [[`${L('cowos')}${en ? ' or ' : ' 或 '}${L('c4')}`, 11.5, INK, 700, ['#e2e8f0', INK_2, 'round']], [L('alPad'), 11, INK_2, 400, [AL, INK_2]]])
    + block(62, [[L('globalTier'), 11.5, INK, 700], [`${L('globalM')} · ${L('globalPitch')}`, 11, BLUE, 600], [L('thickCu'), 11, INK_2, 400, [COPPER, RED]]])
    + block(168, [[L('midTier'), 11.5, INK, 700], [`${L('midM')} · ${L('midPitch')}`, 11, BLUE, 600], [`${L('cuDD')}${sep}${L('ulk')}`, 11, INK_2, 400], [L('airGap'), 11, TEAL, 600, ['#ffffff', TEAL, 'gap']]])
    // 局部層三種材料各自一個圖例：只有釕標「無阻障層」（審查意見：鈷與釕共用一格會讀成兩者都無阻障）
    + block(272, [[L('localTier'), 11.5, INK, 700], [`${L('localM')} · ${L('localPitch')}`, 11, BLUE, 600], [L('tanCu'), 11, INK_2, 400, [COPPER, PINK]], [L('co'), 11, INK_2, 400, [CO, INK_2]], [L('ru'), 11, INK_2, 400, [RU, VIOLET]]]);
  return { svg, height: 384 };
}

// ch10 接觸窗與導通孔：取代五層方框，五層與兩句註記照搬。平面電晶體上方的絕緣層裡兩根鎢柱落在源汲極（只畫不標），
// 第一層金屬的兩條銅線各自壓在一根接觸窗上；上一層絕緣層裡一根銅導通孔連到上層金屬。右邊加外框的小圖：導通孔底部沒有接到下層金屬，斷路（技術審查修正）
function contactsVias(spec, en, kit) {
  const { L, t, para, lead } = tools(spec, en, kit);
  // 兩側的空絕緣層收窄，剖面加右側標籤手機上放得進一欄；「絕緣層」寫在閘極上方的空白處
  const X0 = 62, X1 = 260;
  let svg = `<rect x="${X0}" y="76" width="${X1 - X0}" height="152" fill="${DIEL_C}" stroke="${INK_2}" stroke-width=".8"/>`
    + [100, 140, 160].map(y => `<path d="M${X0} ${y} H${X1}" stroke="${MUTED}" stroke-width=".6" stroke-dasharray="3 2"/>`).join('');
  // 矽基板、淺溝槽隔離、源汲極、閘極與側壁間隔物
  svg += `<rect x="${X0}" y="228" width="${X1 - X0}" height="28" fill="${SI}" stroke="${INK_2}"/>`
    + [66, 236].map(x => `<rect x="${x}" y="228" width="18" height="22" fill="${OXIDE}" stroke="${OXIDE_LINE}"/>`).join('')
    + [84, 186].map(x => `<rect x="${x}" y="228" width="50" height="12" fill="${DOPED_N}" stroke="${DOPED_N_LINE}" stroke-width=".7"/>`).join('')
    + `<rect x="140" y="226" width="40" height="2" fill="${OXIDE}" stroke="${OXIDE_LINE}" stroke-width=".5"/><rect x="140" y="208" width="40" height="18" fill="${METAL_GATE}" stroke="${INK}"/>`
    + [134, 180].map(x => `<rect x="${x}" y="210" width="6" height="18" fill="${SPACER_C}" stroke="${INK_2}" stroke-width=".6"/>`).join('');
  // 接觸窗（鎢）、第一層金屬（兩條，各自接一根接觸窗）、導通孔與上層金屬（銅）
  svg += [103, 205].map(x => `<rect x="${x}" y="160" width="12" height="68" fill="${W_PLUG}" stroke="${INK_2}"/>`).join('')
    + [[86, 46], [188, 60]].map(([x, w]) => `<rect x="${x}" y="140" width="${w}" height="20" fill="${COPPER}" stroke="${RED}"/>`).join('')
    + `<rect x="214" y="100" width="12" height="40" fill="${COPPER}" stroke="${RED}"/><rect x="128" y="80" width="124" height="20" fill="${COPPER}" stroke="${RED}"/>`;
  svg += para(160, en ? 180 : 187, L('insul'), 72, 11, INK_2).svg;
  // 右側標籤：由上往下對齊各層
  const LX = 270, NW = 150;
  svg += lead(252, 90, LX - 3, 90) + t(LX, 94, L('upper'), 11, INK, 'start', 700);
  svg += lead(226, 118, LX - 3, 118) + t(LX, 122, L('via'), 11, INK, 'start', 700) + para(LX, 136, L('viaN'), NW, 11, INK_2, 'start').svg;
  svg += lead(248, 150, LX - 3, 150) + t(LX, 154, L('m1'), 11, INK, 'start', 700);
  svg += lead(217, 194, LX - 3, 194) + t(LX, 198, L('contact'), 11, INK, 'start', 700) + para(LX, 212, L('contactN'), NW, 11, INK_2, 'start').svg;
  svg += `<path d="M84 260 v4 H236 v-4" fill="none" stroke="${INK_2}"/>` + t(160, 276, L('tr'), 11, INK, 'middle', 700);
  // 斷路小圖
  const bx = 444, bw = 160;
  const head = para(bx + bw / 2, 92, L('bad'), bw - 16, 11, INK, 'middle', 700);
  const iy = 92 + head.height;
  svg += card(bx, 72, bw, iy + 118 - 72, '#ffffff', LINE) + head.svg
    + `<rect x="${bx + 12}" y="${iy}" width="${bw - 24}" height="84" fill="${DIEL_C}" stroke="${INK_2}" stroke-width=".8"/>`
    + `<rect x="${bx + 24}" y="${iy + 60}" width="${bw - 48}" height="18" fill="${COPPER}" stroke="${RED}"/><rect x="${bx + 34}" y="${iy + 4}" width="${bw - 68}" height="16" fill="${COPPER}" stroke="${RED}"/>`
    + `<rect x="${bx + bw / 2 - 6}" y="${iy + 20}" width="12" height="30" fill="${COPPER}" stroke="${RED}"/>`
    + xmark(bx + bw / 2, iy + 55, 3.5) + t(bx + bw / 2, iy + 104, L('open'), 12, RED, 'middle', 700);
  return { svg: `<g transform="translate(0 -60)">${svg}</g>`, height: Math.ceil(Math.max(282, iy + 126)) - 60 };
}

// ch10 低介電常數材料：兩格導線的尺寸與間距相同。左邊一般絕緣層，相對的側壁感應出較多的正負電荷，中間是電容符號；
// 右邊帶微小孔洞的低介電常數材料，電荷較少、電容符號較小較淡；右下三個小圖是容易受損的三個製程（技術審查修正）
function lowK(spec, en, kit) {
  const { L, t, para, breakAt, arrow, lead } = tools(spec, en, kit);
  const PW = 260, ps = [16, 364], LOW = ['#e8eef7', '#7f9cc4']; // 多孔低介電質與本章其他圖同色
  const heads = [para(0, 0, L('close'), PW - 16, 11.5, INK, 'middle', 700), para(0, 0, L('lowk'), PW - 16, 11.5, INK, 'middle', 700)];
  const top = 26 + Math.max(...heads.map(h => h.height)) + 4;
  let svg = '';
  ps.forEach((px, i) => {
    const k = i === 1;
    svg += para(px + PW / 2, 26, L(k ? 'lowk' : 'close'), PW - 16, 11.5, k ? TEAL : INK, 'middle', 700).svg;
    svg += `<rect x="${px + 10}" y="${top}" width="${PW - 20}" height="80" fill="${k ? LOW[0] : OXIDE}" stroke="${k ? LOW[1] : OXIDE_LINE}"/>`;
    // 孔洞只畫在導線以外的地方
    if (k) [[18, 14], [21, 50], [17, 70], [96, 14], [110, 64], [150, 16], [160, 62], [100, 28], [240, 12], [238, 46], [244, 70], [140, 70], [90, 56], [166, 28]].forEach(([dx, dy]) => { svg += `<circle cx="${px + dx}" cy="${top + dy}" r="${2 + (dx % 3) * 0.4}" fill="#ffffff" stroke="${MUTED}" stroke-width=".7"/>`; });
    svg += [px + 30, px + 186].map(x => `<rect x="${x}" y="${top + 12}" width="44" height="56" fill="${COPPER}" stroke="${RED}"/>`).join('');
    // 相對側壁的感應電荷，畫在銅的邊緣裡：左邊四對、右邊兩對
    const ys = k ? [24, 56] : [18, 30, 50, 62];
    svg += ys.map(dy => `<path d="M${px + 63.5} ${top + dy} h7 M${px + 67} ${top + dy - 3.5} v7 M${px + 189.5} ${top + dy} h7" stroke="${INK}" stroke-width="1.8"/>`).join('');
    // 電容符號：兩條引線各接到一條導線；右邊較小較淡
    const pl = k ? 6 : 12, op = k ? ' opacity=".65"' : '';
    svg += `<g${op}><path d="M${px + 74.5} ${top + 44} H${px + 126} M${px + 134} ${top + 44} H${px + 185.5}" stroke="${INK_2}" stroke-width="1.5"/><path d="M${px + 126} ${top + 44 - pl} v${pl * 2} M${px + 134} ${top + 44 - pl} v${pl * 2}" stroke="${INK}" stroke-width="2.2"/></g>`;
    if (!k) svg += t(px + 130, top + 24, L('cap'), 11, RED, 'middle', 700);
  });
  // 左格下方：絕緣層與結果
  svg += lead(36, top + 80, 36, top + 85) + t(26, top + 98, L('insul'), 10.5, INK_2, 'start');
  const slow = para(16 + PW / 2, top + 120, L('slow'), PW - 20, 11, RED, 'middle', 700);
  svg += slow.svg;
  // 兩格之間的箭頭
  const red = breakAt(320, top + 18, L('reduce'), '這', 80, 10.5, TEAL, 'middle', 600);
  svg += red.svg + arrow(282, top + 18 + red.height + 6, 358, top + 18 + red.height + 6, TEAL, 1.6);
  // 右格下方：孔洞、脆弱與三個容易受損的製程
  const rx = 364;
  svg += lead(rx + 17, top + 73, rx + 17, top + 85) + t(rx + 10, top + 98, L('pores'), 10.5, INK_2, 'start');
  svg += t(rx + 10, top + 116, L('weak'), 11, RED, 'start', 700);
  const ty = top + 128, tw = 76, tg = (PW - 3 * tw) / 2;
  const crack = (x, y, s = 1) => `<path d="M${x} ${y} l3 ${5 * s} -3 ${4 * s} 4 ${5 * s}" fill="none" stroke="${RED}" stroke-width="1.3"/>`;
  const pores = (x, y, ds) => ds.map((d, j) => `<circle cx="${x + d}" cy="${y + 5 + (j % 2) * 5}" r="1.6" fill="#ffffff" stroke="${MUTED}" stroke-width=".5"/>`).join('');
  const tiles = [
    (x, y) => `<rect x="${x + 10}" y="${y + 24}" width="56" height="18" fill="${LOW[0]}" stroke="${LOW[1]}"/>` + pores(x + 10, y + 26, [6, 18, 29, 48])
      + [22, 38, 54].map(d => thinArrow(x + d, y + 6, x + d, y + 22, VIOLET, 1.1)).join('') + crack(x + 46, y + 24),
    (x, y) => `<rect x="${x + 6}" y="${y + 10}" width="64" height="9" rx="2" fill="${INK_2}"/><rect x="${x + 10}" y="${y + 21}" width="56" height="18" fill="${LOW[0]}" stroke="${LOW[1]}"/>` + pores(x + 10, y + 23, [7, 25, 37, 49])
      + thinArrow(x + 38, y + 2, x + 38, y + 9, TEAL, 1.1) + crack(x + 24, y + 21),
    (x, y) => `<rect x="${x + 10}" y="${y + 30}" width="56" height="12" fill="${LOW[0]}" stroke="${LOW[1]}"/>` + pores(x + 10, y + 28.5, [6, 17, 35, 49])
      + `<rect x="${x + 20}" y="${y + 10}" width="36" height="12" fill="#e2e8f0" stroke="${INK_2}"/>` + [26, 38, 50].map(d => `<circle cx="${x + d}" cy="${y + 26}" r="3" fill="${SOLDER_D}" stroke="${INK_2}" stroke-width=".7"/>`).join('') + crack(x + 34, y + 30, 0.75)
  ];
  ['etch', 'cmp', 'pkg'].forEach((key, j) => {
    const x = rx + j * (tw + tg);
    svg += card(x, ty, tw, 50, '#ffffff', LINE, 6) + tiles[j](x, ty) + t(x + tw / 2, ty + 64, L(key), 10.5, INK_2);
  });
  svg += t(rx + PW / 2, ty + 82, L('damage'), 11, RED, 'middle', 700);
  return { svg, height: Math.ceil(Math.max(top + 120 + slow.height, ty + 82) + 10) };
}

// ch10 定量物理定律：左邊把導線畫成一節一節的電阻與電容，下面三條越來越長的導線對到延遲曲線上的三點，看得出與長度平方成正比；
// 右邊是兩條路：導線之間的實心絕緣換成多孔材料加氣隙（30–45%）、並排晶片的長導線換成上下堆疊的短連線；
// 下面是寬線與細線裡的電子路徑，接到電阻率隨線寬變窄而急升的曲線（5–10 倍）。根、兩條分支與結論沿用原本的分支圖
function rcLevers(spec, en, kit) {
  const { L, t, para, breakAt, arrow } = tools(spec, en, kit);
  const lx = 16, lw = 232, rx = 262, rw = 362, ih = 128, gap = 10, top = 12, H = ih * 2 + gap;
  // 左：根
  let svg = card(lx, top, lw, H, TEAL_XL, TEAL) + t(lx + lw / 2, top + 24, L('root'), 14, INK, 'middle', 800);
  const ly = top + 52, res = x => line(`M${x} ${ly}h4l3 -6l6 12l6 -12l6 12l3 -6h4`, WARM, 1.8), cp = x => line(`M${x} ${ly}v14M${x - 7} ${ly + 14}h14M${x - 7} ${ly + 19}h14M${x} ${ly + 19}v9M${x - 5} ${ly + 28}h10`, BLUE, 1.8);
  svg += shape(['#ffffff', INK], `M${lx + 14} ${ly - 11}V${ly + 11}L${lx + 34} ${ly}Z`, 1.6) + [0, 1, 2, 3].map(k => res(lx + 40 + k * 42) + cp(lx + 76 + k * 42)).join('') + line(`M${lx + 34} ${ly}h6${[1, 2, 3].map(k => `M${lx + 72 + (k - 1) * 42} ${ly}h10`).join('')}M${lx + 198} ${ly}h18`, INK, 1.6);
  const note = para(lx + lw / 2, ly + 48, L('rootN'), lw - 16, 12, INK_2);
  svg += note.svg;
  const ax = lx + 28, ay = ly + 48 + note.height + 2, aw = 176, ah = top + H - ay - 50, d = [1 / 3, 2 / 3, 1].map(u => [ax + 160 * u, ay + ah - (ah - 6) * u * u]);
  svg += axes(ax, ay, aw, ah) + d.map(([x, y], i) => line(`M${x} ${y}V${ay + ah + 13 + i * 11}`, '#94a3b8', 1.1, '3 2.5')).join('') + plot(ax, ay + 6, 160, ah - 6, u => u * u, WARM, 2.6) + d.map(([x, y]) => dot(['#ffffff', WARM], x, y, 4, 2)).join('')
    + d.map(([x], i) => box('cu', ax, ay + ah + 9 + i * 11, x - ax, 7, 0, 1)).join('');
  // 右：兩條路
  const rows = [0, 1].map(i => top + i * (ih + gap));
  rows.forEach((y, i) => { svg += arrow(lx + lw + 1, y + ih / 2, rx - 1, y + ih / 2, TEAL, 1.8) + card(rx, y, rw, ih) + t(rx + 14, y + 22, L(`b${i + 1}`), 13, INK, 'start', 800); });
  const wires = (x, y, w, low) => box(low ? 'low' : ['#bfdbfe', '#3b82f6'], x, y, w, 62) + [0, 1, 2].map(k => { const cx = x + 14 + k * (w - 52) / 2; return box('cu', cx, y + 12, 24, 38) + line(`M${cx} ${y + 12}V${y + 50}H${cx + 24}V${y + 12}`, LINER, 2); }).join('');
  const y1 = rows[0] + 34, pw = 136;
  svg += wires(rx + 14, y1, pw, false) + arrow(rx + 14 + pw + 5, y1 + 31, rx + 14 + pw + 25, y1 + 31, TEAL, 2) + wires(rx + 44 + pw, y1, pw, true);
  const px = rx + 44 + pw, pores = [[6, 8], [7, 24], [6, 40], [7, 55], [22, 56], [40, 6], [62, 56], [82, 6], [96, 56], [116, 56], [130, 8], [130, 24], [129, 40], [130, 55], [20, 6], [64, 6], [104, 6], [46, 57], [80, 57]];
  svg += pores.map(([a, b]) => dot(['#ffffff', '#64748b'], px + a, y1 + b, 2.6, 0.9)).join('') + [0, 1].map(k => box(['#ffffff', TEAL], px + 41.5 + k * 42, y1 + 13, 13, 36, 5, 1.6)).join('');
  svg += t(rx + rw - 14, rows[0] + 24, L('pct'), 18, TEAL, 'end', 800) + t(rx + rw - 14, y1 + 80, L('l1'), 12, TEAL, 'end', 700);
  // 並排兩顆晶片的長路徑，改成上下堆疊的短路徑
  const y2 = rows[1] + 36, chip = (x, y, w) => box('die', x, y, w, 16) + [0, 1, 2, 3].map(k => box('gate', x + 6 + k * (w - 16) / 3, y + 2.5, 4, 4, 0, 0.6)).join('');
  svg += box('board', rx + 14, y2 + 46, 196, 12) + chip(rx + 22, y2 + 24, 66) + chip(rx + 136, y2 + 24, 66) + balls(rx + 24, y2 + 43, 62, 5, 2.8) + balls(rx + 138, y2 + 43, 62, 5, 2.8)
    + line(`M${rx + 55} ${y2 + 32}V${y2 + 52}H${rx + 169}V${y2 + 36}`, WARM, 2.6) + go(rx + 169, y2 + 42, rx + 169, y2 + 30, WARM, 2.6) + dot([WARM, ''], rx + 55, y2 + 32, 3)
    + arrow(rx + 218, y2 + 32, rx + 238, y2 + 32, TEAL, 2) + box('board', rx + 246, y2 + 46, 102, 12) + chip(rx + 264, y2 + 24, 66) + balls(rx + 266, y2 + 43, 62, 5, 2.8) + chip(rx + 264, y2 + 2, 66) + balls(rx + 266, y2 + 21, 62, 5, 2.8)
    + line(`M${rx + 297} ${y2 + 32}V${y2 + 16}`, TEAL, 2.8) + go(rx + 297, y2 + 26, rx + 297, y2 + 8, TEAL, 2.8) + dot([TEAL, ''], rx + 297, y2 + 32, 3);
  svg += t(rx + rw - 14, y2 + 80, L('l2'), 12, TEAL, 'end', 700);
  // 下：電阻率
  const dy = top + H + 12, dh = 128;
  svg += card(16, dy, 608, dh, '#fff4ea', '#f0c9a4') + t(32, dy + 24, L('rho'), 13, INK, 'start', 800);
  const band = (yy, h, pts) => box('cu', 32, yy, 236, h) + line(`M40 ${yy + h / 2}${pts.map(([a, b]) => `L${40 + a} ${yy + b}`).join('')}`, BLUE, 1.6) + pts.slice(0, -1).map(([a, b]) => dot([WARM, ''], 40 + a, yy + b, 2.2)).join('');
  svg += band(dy + 38, 38, [[74, 4], [152, 34], [218, 12]]) + band(dy + 92, 16, [...Array.from({ length: 10 }, (_, k) => [18 + k * 21, k % 2 ? 13.4 : 2.6]), [218, 8]]);
  // 曲線：橫軸往右變窄，兩點各對到左邊的寬線與窄線
  const gx = 306, gy = dy + 20, gw = 140, gh = 88, f = u => 0.1 + 0.85 * u ** 5;
  svg += axes(gx, gy, gw, gh) + plot(gx + 4, gy, gw - 10, gh, f, WARM, 2.8) + [[0.2, 34], [1, 6]].map(([u, bw]) => { const x = gx + 4 + (gw - 10) * u; return dot(['#ffffff', WARM], x, gy + gh - gh * f(u), 4, 2) + box('cu', x - bw / 2, gy + gh + 5, bw, 7, 0, 1); }).join('');
  svg += t(540, dy + 66, L('x'), 30, RED, 'middle', 800) + para(540, dy + 90, L('spike'), 150, 12, RED, 'middle', 700).svg;
  return { svg, height: dy + dh + 8 };
}

// ── 三大異常的小場景（4.5.0）：左邊是異常的剖面或俯視，右邊是同一個結構改善之後 ──
const COBALT = ['#94a3b8', INK]; // 鈷等無阻障金屬
// 導通孔剖面：下層銅線、覆蓋層、絕緣層與上寬下窄的開口；開口留白，由各場景填入
const viaFrame = () => box('ox', 6, 6, 138, 78) + box('cu', 26, 64, 98, 20) + line('M26 84V64M124 84V64', LINER, 2.4)
  + `<rect x="6.6" y="60" width="136.8" height="4" fill="#bbf7d0"/>` + line('M6 60H55M95 60H144M6 64H26M124 64H144', '#15803d', 1)
  + '<path d="M22 5h106v23H95v36H55V28H22z" fill="#ffffff"/>';
// 底部開路：阻障層在孔底過厚、又夾著未洗淨的聚合物，上方拉出微空洞
const viaResidue = () => viaFrame() + shape('cu', 'M25 6V25H58V46C66 41 84 41 92 46V25H125V6Z', 0.8)
  + '<path d="M58 46C66 41 84 41 92 46V52H58Z" fill="#ffffff"/>' + line('M58 46C66 41 84 41 92 46', WARM, 1.6)
  + `<path d="M55 50h40v9H55z" fill="${LINER}"/><path d="M55 64v-4q5 -4 10 -1t11 -1t10 0t9 1v5z" fill="#57534e" stroke="#292524" stroke-width=".8"/>`
  + line('M23.4 6V26.6H56.4V52M126.6 6V26.6H93.6V52', LINER, 3) + ring(75, 54, 26);
// 無阻障層：金屬直接長在下層銅線上，由底部往上填
const viaBottomUp = () => viaFrame() + shape(COBALT, 'M55 64V38C62 34 88 34 95 38V64Z') + line('M22 6V28H55V64M95 64V28H128V6', '#3b82f6', 1.2)
  + [65, 75, 85].map(x => go(x, 34, x, 14, TEAL, 1.9)).join('') + [[62, 45], [75, 43], [88, 45], [68, 54], [82, 54]].map(([x, y]) => dot(['#e2e8f0', INK], x, y, 2.4, 0.8)).join('') + good(134, 72);

// 多孔低介電層上的開溝：x 是左緣，區塊寬 56、溝寬 22；溝裡還沒有阻障層與銅。去光阻與修補都發生在填銅之前
const ULK_LAND = [[7, 45], [10, 58], [7, 71], [49, 45], [46, 58], [49, 71], [22, 77], [34, 77]];
const ulkTrench = (x, mark) => shape('low', `M${x} 34h17v36h22v-36h17v48h-56z`) + ULK_LAND.map(([dx, y]) => mark(x + dx, y)).join('');
const hurtPore = (x, y) => dot(['#ffffff', WARM], x, y, 3.8, 1.3) + dot([SCENE_VIOLET, ''], x, y, 1.7), wholePore = (x, y) => dot(['#ffffff', '#64748b'], x, y, 3.4, 1.2);
// 左：去光阻時氧自由基（紫點）進到開溝、由側壁鑽進孔隙；右：填銅之後，銅沿受損的孔隙滲出，兩線之間擊穿
const ulkBreakdown = () => ulkTrench(4, hurtPore) + [4, 43].map(x => box('res', x, 23, 17, 11)).join('')
  + [[27, 6], [37, 6]].map(([x, y]) => dot([SCENE_VIOLET, ''], x, y, 3)).join('') + go(27, 12, 27, 38, SCENE_VIOLET, 1.7) + go(37, 12, 37, 38, SCENE_VIOLET, 1.7) + go(30, 45, 16, 45, SCENE_VIOLET, 1.7) + go(34, 58, 46, 58, SCENE_VIOLET, 1.7)
  + go(62, 58, 73, 58, SLATE, 2)
  + box('low', 76, 34, 70, 48) + [[111, 41], [105, 66], [117, 67], [111, 77], [88, 77], [134, 77]].map(([x, y]) => hurtPore(x, y)).join('')
  + [79, 127].map(x => box('cu', x, 34, 16, 36) + line(`M${x} 34V70H${x + 16}V34`, LINER, 2.4)).join('')
  + line('M97 53L103 47L108 57L114 47L119 57L125 51', WARM, 2.8) + [[101, 40], [121, 41], [100, 57], [122, 59]].map(([x, y]) => dot('cu', x, y, 2.3, 1)).join('');
// 左：氫／氦還原電漿剝掉溝旁剩下的光阻，孔隙完好；右：光阻去乾淨後才通入修補分子，露出的表面、側壁與溝底多一層封孔層
const ulkSealed = () => ulkTrench(4, wholePore) + shape('res', 'M4 34V28q4 -3 8 0t9 1V34ZM43 34V29q5 -3 9 0t8 -1V34Z', 1) + [[10, 25, 6], [16, 25, 21], [49, 25, 42], [55, 25, 59]].map(([x, y]) => go(x, y, x, 17, '#b45309', 1.3)).join('')
  + `<ellipse cx="32" cy="9" rx="29" ry="7" fill="#ede9fe" stroke="${SCENE_VIOLET}" stroke-dasharray="3 2.5"/>` + [[15, 9], [21, 9], [43, 9], [49, 9]].map(([x, y]) => dot(['#ffffff', SCENE_VIOLET], x, y, 2.6, 1)).join('') + dot(['#c4b5fd', SCENE_VIOLET], 32, 9, 3.4, 1)
  + go(65, 58, 82, 58, SLATE, 2)
  + ulkTrench(88, wholePore) + line('M88 32.6H106.4V68.6H125.6V32.6H144', TEAL, 3.4) + [98, 116, 131].map(x => dot([TEAL, ''], x, 7, 2.8)).join('') + go(98, 12, 98, 27, TEAL, 1.7) + go(116, 12, 116, 55, TEAL, 1.7) + go(131, 12, 131, 27, TEAL, 1.7) + good(74, 75, 7);

// 電遷移：兩格都是同一種剖面（上方鄰線、中間導線、兩根導通孔接到下層），前後可以直接比較
const emFrame = (x0, x1, y = 44) => box('ox', 6, 6, 138, 78) + box('cu', 14, 9, 122, 13) + line('M14 9V22H136V9', LINER, 2)
  + [x0 + 4, x1 - 16].map(x => box('cu', x - 14, 73, 40, 11) + line(`M${x - 14} 84V73H${x + 26}V84`, LINER, 1.8)).join('')
  + shape('cu', `M${x0} ${y}H${x1}V62H${x1 - 4}V73H${x1 - 16}V62H${x0 + 16}V73H${x0 + 4}V62H${x0}Z`, 0.6) + line(`M${x0} ${y}V62H${x0 + 4}V73H${x0 + 16}V62H${x1 - 16}V73H${x1 - 4}V62H${x1}V${y}`, LINER, 2.2);
// 銅線頂面沒有鈷蓋層：電子流把原子沿頂面往右推，左端導通孔上方整段掏空（斷路），右端擠出去碰到上方的鄰線
const emHillock = () => emFrame(18, 132) + shape(['#ffffff', WARM], 'M19.2 44V60.8H23.2V65Q28 67.5 32.8 65V60.8H40C46 56 41 50 48 44Z', 1.2) + shape(['#f4b183', ''], 'M104 46C106 30 110 22 117 22S128 30 130 46Z') + line('M104 44C106 30 110 22 117 22S128 30 130 44', '#c2410c', 1.2)
  + [[56, 48], [74, 48], [92, 48]].map(([x, y]) => dot(['#fdba74', '#9a3412'], x, y, 3, 1) + go(x + 5, y, x + 14, y, WARM, 1.3)).join('') + go(48, 57, 106, 57, BLUE, 1.8) + ring(32, 55, 16) + ring(117, 23, 11);
// 銅線頂面蓋上鈷層；線段夠短（兩端各有導通孔擋住）時，背應力往回推，和電子流互相抵銷
const emShortLine = () => emFrame(34, 116) + box(COBALT, 34, 36, 82, 8) + go(44, 49, 106, 49, BLUE, 2) + go(106, 57, 44, 57, TEAL, 2.2) + good(133, 42, 7);

export const PICTORIALS = { alToCu, thinWires, metalDefects, beolTiers, contactsVias, lowK, rcLevers, viaResidue, viaBottomUp, ulkBreakdown, ulkSealed, emHillock, emShortLine };
export { alToCu, thinWires, metalDefects, beolTiers, contactsVias, lowK, rcLevers };
