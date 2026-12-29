// ch01 的段落實物示意圖繪製函式（自 pictorials.js 依章拆出，函式內容未改）；共用配色與工具在 pictorials/shared.js。
// 章節頁經 section-diagrams.js 的 loadSectionDiagrams 只載入本章這一檔。
import { box, shape, dot, oval, line, go, bad, good, disc, foup, machine, axes, plot, WARM, SLATE, VIOLET } from './scenes.js';
import { INK, INK_2, MUTED, LINE, TEAL, TEAL_L, TEAL_XL, BLUE, AMBER, AMBER_XL, PINK, RED, LIGHT, tools, waferTop, GREEN, tick, textW, seeded, midY, headline } from './shared.js';


// ch01 無塵室：左邊比較每立方英尺的微粒，右邊是迷你環境（晶圓經過的路徑用同一個深色，技術審查修正）
function cleanroom(spec, en, kit) {
  const { L, t, para, arrow } = tools(spec, en, kit);
  let svg = '';
  const head = para(164, 22, en ? `${L('halfMicron')} ${L('cubicFoot')}` : `${L('cubicFoot')}，${L('halfMicron')}`, 290, 11.5, INK, 'middle', 700), y0 = 20 + head.height;
  svg += head.svg;
  // 立方體：正面方框加斜邊，微粒散在整個體積裡（越靠後面的畫得越小、越淡），點數只是示意；背後三條看不見的邊用細虛線
  const cube = (x, y, fill) => `<path d="M${x} ${y + 26} l26 -26 h98 v98 l-26 26 h-98 z" fill="${fill}" stroke="${INK_2}" stroke-width="1.3" stroke-linejoin="round"/><path d="M${x} ${y + 124} l26 -26 h98 M${x + 26} ${y + 98} V${y}" fill="none" stroke="#94a3b8" stroke-dasharray="3 3"/>`;
  const front = (x, y) => `<path d="M${x} ${y + 26} h98 v98 M${x + 98} ${y + 26} l26 -26" fill="none" stroke="${INK_2}" stroke-width="1.3" stroke-linejoin="round"/>`;
  const speck = (x, y, [u, v, w]) => { const f = 1 - w; return `<circle cx="${(x + 4 + u * 90 + w * 26).toFixed(1)}" cy="${(y + 30 + v * 90 - w * 26).toFixed(1)}" r="${(1.1 + f * 0.9).toFixed(1)}" fill="${w > 0.6 ? '#d98a5c' : w > 0.3 ? '#b8562a' : RED}"/>`; };
  const rand = seeded(1973), specks = Array.from({ length: 150 }, () => [rand(), rand(), rand()]).sort((p, q) => q[2] - p[2]);
  svg += cube(28, y0, '#ffffff') + specks.map(p => speck(28, y0, p)).join('') + front(28, y0);
  // 潔淨區：氣流由上往下穿過有孔的底面離開，微粒被帶走
  svg += cube(184, y0, TEAL_XL) + [0.3, 0.7, 1.1].flatMap(d => [0, 1, 2, 3].map(i => `<ellipse cx="${(184 + 8 + i * 24 + d * 18).toFixed(1)}" cy="${(y0 + 124 - d * 18).toFixed(1)}" rx="5" ry="1.8" fill="#ffffff" stroke="${TEAL}" stroke-width=".8"/>`)).join('')
    + [208, 238, 268].map(x => arrow(x, y0 + 34, x, y0 + 82, TEAL, 1.6) + arrow(x, y0 + 116, x, y0 + 142, TEAL, 1.6)).join('') + speck(184, y0, [0.36, 0.3, 0.1]) + speck(184, y0, [0.72, 0.62, 0.1]) + front(184, y0);
  const officeName = para(90, y0 + 160, L('office'), 140, 12, INK, 'middle', 700);
  const officeN = para(90, y0 + 160 + officeName.height, L('officeCount'), 140, 11, RED);
  const roomName = para(246, y0 + 160, L('criticalArea'), 140, 12, INK, 'middle', 700);
  const roomN = para(246, y0 + 160 + roomName.height, L('roomCount'), 140, 11, TEAL);
  svg += officeName.svg + officeN.svg + roomName.svg + roomN.svg;
  const leftBottom = y0 + 160 + Math.max(officeName.height + officeN.height, roomName.height + roomN.height);
  const classes = para(164, leftBottom + 16, `${L('classes')}${en ? ': ' : '：'}${L('smallerCleaner')}`, 270, 10.5, MUTED);
  svg += classes.svg;
  // 右：迷你環境。機台外殼只畫中性線框；晶圓盒內部、機台前端與處理腔是晶圓經過的地方，用同一個深色
  svg += t(478, 22, L('miniEnv'), 12, INK, 'middle', 700);
  svg += `<rect x="332" y="34" width="292" height="172" rx="8" fill="#f1f5f9" stroke="${LINE}"/>`;
  svg += `<rect x="452" y="104" width="160" height="94" rx="6" fill="#ffffff" stroke="${INK_2}" stroke-width="1.4"/>`
    + `<rect x="458" y="128" width="54" height="64" rx="3" fill="${TEAL_L}" stroke="${TEAL}"/>`
    + `<rect x="530" y="116" width="74" height="76" rx="3" fill="${TEAL_L}" stroke="${TEAL}"/>`
    + `<rect x="511" y="150" width="20" height="18" fill="${TEAL_L}"/><path d="M512 150 h18 M512 168 h18" stroke="${TEAL}"/>`;
  // 密封的晶圓盒：外殼加粗，內部同樣是深色；晶圓水平疊放，前門朝向機台
  svg += `<rect x="396" y="132" width="52" height="60" rx="5" fill="${TEAL_L}" stroke="${INK_2}" stroke-width="2.2"/>` + [143, 153, 163, 173, 183].map(y => `<path d="M403 ${y} h38" stroke="${TEAL}" stroke-width="1.6"/>`).join('')
    + `<path d="M413 132 v-8 h18 v8" fill="none" stroke="${INK_2}" stroke-width="1.6"/><path d="M446 136 v52" stroke="${INK_2}" stroke-width="3.5"/>`;
  svg += `<path d="M424 159 H566" stroke="${TEAL}" stroke-width="2" stroke-dasharray="5 3"/>` + arrow(556, 159, 572, 159, TEAL, 2);
  // 標籤：晶圓盒在左上，機台前端在右上，開門的位置在廠房外框下方
  const carrier = para(390, 52, L('carrier'), 100, 10.5, INK, 'middle', 600);
  svg += carrier.svg + `<path d="M412 ${52 + carrier.height - 6} V122" stroke="${MUTED}" stroke-dasharray="2 2"/>`;
  const efem = para(532, 52, L('toolFront'), 150, 10.5, INK, 'middle', 600);
  const small = para(532, 52 + efem.height, L('smallSpace'), 150, 10.5, TEAL, 'middle', 600);
  svg += efem.svg + small.svg + `<path d="M485 ${52 + efem.height + small.height - 6} V126" stroke="${MUTED}" stroke-dasharray="2 2"/>`;
  const opened = para(450, 230, L('opened'), 180, 10.5, INK_2);
  svg += opened.svg + `<path d="M450 194 V214" stroke="${MUTED}" stroke-dasharray="2 2"/>`;
  // 圖例：淺色＝整個廠房，深色＝晶圓經過的地方；只跟右欄對齊，不受左欄高度影響
  const legendY = 230 + opened.height + 4;
  const lightNote = para(352, legendY + 10, L('wholeBuilding'), 250, 10.5, INK_2, 'start');
  const darkNote = para(352, legendY + 14 + lightNote.height, L('passThrough'), 250, 10.5, INK, 'start', 600);
  svg += `<rect x="334" y="${legendY + 1}" width="12" height="12" fill="#f1f5f9" stroke="${LINE}"/>` + lightNote.svg
    + `<rect x="334" y="${legendY + 5 + lightNote.height}" width="12" height="12" fill="${TEAL_L}" stroke="${TEAL}"/>` + darkNote.svg;
  // 進無塵室前（第 3 階段 F 批併入，技術審查：提案只能併入現有圖）：人是最大的污染源 → 穿上全身包覆的無塵衣 → 走過風淋室 → 無塵室。
  // 順序只用箭頭表示，不加編號
  const yb = Math.ceil(Math.max(leftBottom + 16 + classes.height, legendY + 14 + lightNote.height + darkNote.height) + 12);
  svg += `<path d="M16 ${yb} H624" stroke="${LINE}"/>` + t(16, yb + 20, L('before'), 12, INK, 'start', 700);
  const pp = para(16, yb + 40, L('people'), 330, 11, RED, 'start', 700);
  svg += pp.svg;
  const py = yb + 48 + pp.height;
  const body = (x, fill, stroke) => `<path d="M${x - 13} ${py + 46} q0 -26 13 -26 q13 0 13 26 z" fill="${fill}" stroke="${stroke}" stroke-width="1.4"/><path d="M${x - 6} ${py + 46} v14 M${x + 6} ${py + 46} v14" stroke="${stroke}" stroke-width="3" stroke-linecap="round"/>`;
  const plain = x => body(x, '#e2e8f0', INK_2) + `<circle cx="${x}" cy="${py + 10}" r="8" fill="#e2e8f0" stroke="${INK_2}" stroke-width="1.4"/>`;
  const suited = x => body(x, '#ffffff', TEAL) + `<path d="M${x - 10} ${py + 20} V${py + 8} a10 10 0 0 1 20 0 V${py + 20} z" fill="#ffffff" stroke="${TEAL}" stroke-width="1.4"/><rect x="${x - 6}" y="${py + 6}" width="12" height="6" rx="2" fill="${TEAL_L}" stroke="${TEAL}"/>`;
  const px = 96;
  svg += plain(px) + [[-18, 6], [16, 2], [-22, 36], [20, 40], [-10, 24], [12, 28]].map(([dx, dy]) => `<circle cx="${px + dx}" cy="${py + dy}" r="1.8" fill="${RED}"/>`).join('')
    + t(px - 26, py + 8, L('skin'), 9.5, INK_2, 'end') + t(px + 24, py + 4, L('hair'), 9.5, INK_2, 'start') + t(px - 28, py + 40, L('sweat'), 9.5, INK_2, 'end') + t(px + 26, py + 44, L('cosmetics'), 9.5, INK_2, 'start');
  svg += arrow(182, py + 30, 208, py + 30, TEAL, 1.6) + suited(236) + para(236, py + 78, L('suit'), 120, 10, INK, 'middle', 600).svg;
  // 風淋室：兩側噴嘴吹向人
  svg += arrow(270, py + 30, 302, py + 30, TEAL, 1.6) + `<rect x="314" y="${py - 6}" width="96" height="72" rx="4" fill="${TEAL_XL}" stroke="${INK_2}"/>`
    + [8, 24, 40].map(d => `<circle cx="318" cy="${py + d}" r="2" fill="${INK_2}"/><circle cx="406" cy="${py + d}" r="2" fill="${INK_2}"/>` + arrow(322, py + d, 338, py + d + 4, BLUE, 1.1) + arrow(402, py + d, 386, py + d + 4, BLUE, 1.1)).join('') + suited(362);
  svg += t(362, py + 80, L('shower'), 10.5, INK, 'middle', 700) + para(362, py + 94, L('blow'), 130, 10, INK_2, 'middle').svg;
  // 門後就是無塵室
  svg += arrow(422, py + 30, 454, py + 30, TEAL, 1.6) + `<rect x="464" y="${py - 10}" width="150" height="76" rx="6" fill="${TEAL_XL}" stroke="${TEAL}" stroke-dasharray="4 3"/>`
    + `<rect x="476" y="${py - 2}" width="40" height="64" rx="2" fill="#ffffff" stroke="${INK_2}" stroke-width="1.4"/><rect x="484" y="${py + 6}" width="24" height="16" rx="1" fill="${TEAL_L}" stroke="${INK_2}"/><circle cx="510" cy="${py + 34}" r="2" fill="${INK_2}"/>`
    + t(570, py + 34, L('room'), 11, TEAL, 'middle', 700);
  return { svg, height: py + 94 + para(0, 0, L('blow'), 130, 10).height + 8 };
}

// ch01 機台（4.5.0 改畫）：單片式是一個腔體、一片晶圓躺在載台上，機械手臂從側邊的閘門送進來；批次式是直立爐管，晶舟裡上百片水平疊放。
// 下排是保養後的 Qual，四步各畫出實物；「沒做會怎樣」從第一步直接繞過 Qual，整盒產品晶圓打叉。照正文寫「如果」與「可能」，不寫成必然
function toolTypes(spec, en, kit) {
  const { L, t, para, arrow } = tools(spec, en, kit);
  const base = 148, sx = 184, bx = 444;
  // 單片式：腔體剖面（上蓋與噴氣盤、載台、側邊閘門），手臂托著下一片。不畫正文沒提到的電漿
  let svg = shape('steel', `M${sx - 74} ${base - 132}h148v112h-38v20h-72v-20h-38Z`, 1.6) + box(['#ffffff', SLATE], sx - 62, base - 104, 124, 74, 3) + box('gate', sx - 46, base - 104, 92, 12) + Array.from({ length: 9 }, (_, i) => line(`M${sx - 40 + i * 10} ${base - 92}v3`, SLATE, 2)).join('')
    + box('steel', sx - 20, base - 124, 40, 12) + box('gate', sx - 44, base - 52, 88, 12, 2) + box('gate', sx - 9, base - 40, 18, 32) + oval('si', sx, base - 56, 42, 5.5, 1.4)
    + box(['#ffffff', SLATE], sx - 76, base - 72, 16, 16) + line(`M${sx - 158} ${base - 60}H${sx - 128}`, SLATE, 6) + line(`M${sx - 130} ${base - 60}H${sx - 90}`, SLATE, 3.4) + oval('si', sx - 114, base - 66, 32, 4.6, 1.4) + go(sx - 82, base - 64, sx - 50, base - 64, TEAL, 2);
  // 批次式：加熱器包住石英管，晶舟由下往上推入
  const n = 24, wy = i => base - 24 - i * 4.4;
  svg += [bx - 62, bx + 46].map(x => box('steel', x, base - 134, 16, 122, 2) + Array.from({ length: 7 }, (_, i) => dot('hot', x + 8, base - 124 + i * 17, 4)).join('')).join('')
    + shape('glass', `M${bx - 42} ${base - 10}V${base - 112}a42 22 0 0 1 84 0V${base - 10}Z`, 1.5) + line(`M${bx - 34} ${base - 16}V${base - 128}M${bx + 34} ${base - 16}V${base - 128}`, SLATE, 1.8)
    + Array.from({ length: n }, (_, i) => box('si', bx - 32, wy(i) - 1, 64, 2.1, 0, 0.7)).join('') + box('gate', bx - 50, base - 12, 100, 6, 1) + box('steel', bx - 12, base - 6, 24, 6);
  svg += `<path d="M${bx + 32} ${base - 70} H${bx + 76}" stroke="${MUTED}" stroke-dasharray="3 3"/>`;
  const many = para(bx + 80, 0, L('hundred'), 96, 11, INK_2, 'start');
  svg += para(bx + 80, midY(base - 70, many.height, 11), L('hundred'), 96, 11, INK_2, 'start').svg;
  const col = (cx, keys) => {
    let y = base + 20, out = '';
    keys.forEach(([key, size, fill, weight]) => { const p = para(cx, y, L(key), 240, size, fill, 'middle', weight); out += p.svg; y += p.height + 1; });
    return { svg: out, bottom: y };
  };
  const left = col(sx, [['single', 13, INK, 700], ['oneAtATime', 11.5, INK_2, 400], ['singleExamples', 11, INK_2, 400]]);
  const right = col(bx, [['batch', 13, INK, 700], ['manyAtOnce', 11.5, INK_2, 400], ['furnace', 11, INK_2, 400]]);
  svg += left.svg + right.svg;
  // 四種狀態；從保養往下走四步
  const yb = Math.ceil(Math.max(left.bottom, right.bottom) + 2), capY = yb + 14;
  svg += `<path d="M16 ${yb} H624" stroke="${LINE}"/>`;
  let cx = 16, pmX = 0;
  [['running', GREEN], ['waiting', SLATE], ['pm', BLUE], ['down', RED]].forEach(([k, c]) => {
    const w = textW(L(k), 11) + 32;
    svg += `<rect x="${cx}" y="${capY}" width="${w}" height="22" rx="11" fill="#ffffff" stroke="${c}" stroke-width="1.4"/><circle cx="${cx + 12}" cy="${capY + 11}" r="4" fill="${c}"/>` + t(cx + 20, capY + 15, L(k), 11, c, 'start', 700);
    if (k === 'pm') pmX = cx;
    cx += w + 10;
  });
  const bw = 138, bg = 18.6, by = capY + 58, bh = 84, keys = ['replaced', 'testWafers', 'check', 'released'], X = i => 16 + i * (bw + bg);
  const caps = keys.map((k, i) => para(X(i) + bw / 2, by + bh + 16, L(k), bw - 2, 11, i === 3 ? '#166534' : INK, 'middle', 700));
  const art = [
    // 腔體清乾淨、上蓋打開，換上新的環狀零件
    shape('steel', 'M16 44H26V72H98V44H108V82H16Z', 1.5) + box('gate', 36, 62, 52, 7, 1) + box('steel', 12, 6, 100, 9, 2, 1.5) + line('M20 15V44M104 15V44', SLATE, 2) + `<ellipse cx="62" cy="29" rx="27" ry="6.5" fill="none" stroke="${TEAL}" stroke-width="4.5"/>` + go(62, 38, 62, 58, TEAL, 2.2) + line('M124 58v12M118 64h12M136 74v8M132 78h8', TEAL, 1.6),
    // 測試用的空白晶圓送進機台
    machine(84, 20, 56, 62, '#d97706') + box('dark', 80, 52, 6, 14) + line('M6 64H26', SLATE, 6) + line('M24 64H50', SLATE, 3.2) + disc(44, 58, 26, 'si', 3) + go(60, 78, 78, 78, TEAL, 2),
    // 檢查：微粒圖、膜厚、蝕刻深度
    dot('si', 34, 44, 26) + [[22, 34], [44, 30], [38, 56], [20, 52]].map(([x, y]) => dot([WARM, WARM], x, y, 1.9, 0)).join('') + shape(['#ffffff', SLATE], 'M31 70l3 -4 3 4Z') + box('si', 72, 30, 66, 10) + box('ox', 72, 16, 66, 14) + line('M144 16V30M141 16h6M141 30h6', TEAL, 1.6)
      + shape('si', 'M72 56H94V74H116V56H138V84H72Z') + line('M105 56V74M102 56h6M102 74h6', TEAL, 1.6),
    // 合格後才開放：綠燈，整盒產品晶圓進機台
    machine(78, 20, 60, 62) + foup(16, 34, 1.15) + go(63, 62, 76, 62, GREEN, 2.2) + good(108, 60, 9)
  ];
  keys.forEach((k, i) => {
    svg += `<rect x="${X(i)}" y="${by}" width="${bw}" height="${bh}" rx="7" fill="${i === 3 ? '#ecfbf7' : '#f1f5f9'}" stroke="${i === 3 ? '#a5dccf' : '#cbd5e1'}"/><g transform="translate(${X(i)} ${by}) scale(.92)">${art[i]}</g>` + caps[i].svg;
    if (i < 3) svg += arrow(X(i) + bw + 3, by + bh / 2, X(i + 1) - 3, by + bh / 2, INK_2, 1.8);
  });
  const px = X(0) + bw / 2, q1 = X(1), q2 = X(2) + bw;
  svg += `<path d="M${pmX + 24} ${capY + 22} V${capY + 38} H${px} V${by - 8}" fill="none" stroke="${BLUE}" stroke-width="1.5"/>` + arrow(px, by - 12, px, by - 1, BLUE, 1.5)
    + `<path d="M${q1} ${by - 4} v-7 H${(q1 + q2) / 2 - 24} M${(q1 + q2) / 2 + 24} ${by - 11} H${q2} v7" fill="none" stroke="${TEAL}" stroke-width="1.6"/>` + t((q1 + q2) / 2, by - 7, L('qual'), 12, TEAL, 'middle', 800);
  // 沒做會怎樣：從第一步直接繞過 Qual，整盒產品晶圓送進有問題的機台
  const ry = by + bh + 16 + Math.max(...caps.map(p => p.height)) + 4, wp = para(0, 0, L('wrong'), 262, 11), sp = para(0, 0, L('scrap'), 262, 11), rh = Math.max(62, 18 + wp.height + sp.height), ym = ry + rh / 2, rx = 222;
  const cap0 = by + bh + 16 + caps[0].height - 6;
  svg += `<path d="M${px} ${cap0} V${ym} H${rx - 10}" fill="none" stroke="${RED}" stroke-width="1.8" stroke-dasharray="6 4"/>` + arrow(rx - 12, ym, rx - 1, ym, RED, 1.8) + t(px + 10, ym - 7, L('skip'), 11.5, RED, 'start', 700)
    + `<rect x="${rx}" y="${ry}" width="${624 - rx}" height="${rh}" rx="7" fill="#fff4ea" stroke="#f0c9a4"/><g transform="translate(${rx + 8} ${ym - 29}) scale(.66)">${box('steel', 6, 10, 60, 72, 5) + line('M24 10v-7h24v7', SLATE, 2.4) + [22, 33, 44, 55, 66].map(y => line(`M14 ${y}h44`, WARM, 3)).join('') + line('M12 18L60 74M60 18L12 74', WARM, 3) + go(72, 48, 88, 48, WARM, 2.6) + machine(94, 16, 56, 66, WARM)}</g>`
    + para(rx + 124, midY(ym, wp.height + sp.height, 11), L('wrong'), 270, 11, RED, 'start', 700).svg + para(rx + 124, midY(ym, wp.height + sp.height, 11) + wp.height, L('scrap'), 270, 11, INK, 'start').svg;
  return { svg, height: ry + rh + 10 };
}

// 小人：y 是腳底。suit 是無塵衣（白身青邊、只露眼罩），office 是辦公室，hat 是戴安全帽的廠務；arms 是左右手的位置（相對肩膀）
const worker = (x, y, kind = 'suit', arms = [[-6, 14], [6, 14]]) => {
  const [fill, edge] = kind === 'suit' ? ['#ffffff', TEAL] : kind === 'hat' ? ['#cbd5e1', INK_2] : ['#e2e8f0', INK_2];
  const limb = d => line(d, edge, 7) + line(d, fill, 4.4);
  const head = kind === 'suit' ? shape([fill, edge], `M${x - 8} ${y - 42}V${y - 51}a8 8 0 0 1 16 0V${y - 42}Z`, 1.3) + box(['#99f6e4', TEAL], x - 5, y - 54, 10, 5.5, 2, 1)
    : dot(['#f6e3d3', edge], x, y - 50, 7, 1.3) + (kind === 'hat' ? shape(['#fde68a', '#b45309'], `M${x - 10} ${y - 52}h20a10 9 0 0 0 -20 0Z`) : shape([edge, edge], `M${x - 7} ${y - 51}a7 7 0 0 1 14 0q-7 -4 -14 0Z`, 0.6));
  return limb(`M${x - 4} ${y - 20}V${y - 3}`) + limb(`M${x + 4} ${y - 20}V${y - 3}`) + shape([fill, edge], `M${x - 9} ${y - 18}V${y - 34}q0 -7 7 -7h4q7 0 7 7V${y - 18}Z`, 1.3) + head
    + arms.map(([dx, dy], i) => limb(`M${x + (i ? 8 : -8)} ${y - 36}L${x + (i ? 8 : -8) + dx} ${y - 36 + dy}`)).join('');
};

// ch01 誰在晶圓廠裡工作（4.5.0 改畫）：廠房剖面，八種職務各站在自己負責的東西旁邊，名稱就放在人的上方，不必再查字母。
// 樓上辦公室看資料與系統，中層無塵室顧產品與機台，下層顧管線
function fabRoles(spec, en, kit) {
  const { L, para, breakAt, arrow, icon } = tools(spec, en, kit);
  const y1 = 132, y2 = 276, y3 = 372;
  let svg = `<rect x="16" y="10" width="608" height="${y3 - 6}" rx="2" fill="#ffffff" stroke="#94a3b8" stroke-width="1.4"/><rect x="17" y="${y1 + 5}" width="606" height="${y2 - y1 - 5}" fill="${TEAL_XL}"/><rect x="17" y="${y2 + 7}" width="606" height="${y3 - y2 - 4}" fill="#f1f5f9"/>`
    + `<rect x="16" y="${y1}" width="608" height="5" fill="#94a3b8"/>` + `<path d="M16 ${y2 + 3} H624" stroke="${SLATE}" stroke-width="6" stroke-dasharray="9 4"/>`;
  const name = (x, y, k, w, anchor = 'start') => breakAt(x, y, L(k), [], w, 12, INK, anchor, 700).svg;
  // CIM 的資訊網路由系統畫面接到每一台機台，先畫，才會走在人和機台後面
  svg += `<path d="M136 98 H210 V${y1 + 14} H494 M280 ${y1 + 14} V188 M392 ${y1 + 14} V188 M494 ${y1 + 14} V188" fill="none" stroke="${BLUE}" stroke-width="1.5" stroke-dasharray="4 3"/><path d="M60 98 H74" stroke="${BLUE}" stroke-width="1.5"/>`;
  // 樓上：CIM 顧工廠的自動化與資訊系統，PIE 看整條流程，YE 看缺陷圖
  svg += name(28, 30, 'cim', 180) + box('dark', 30, 64, 30, 68, 2) + [72, 84, 96, 108, 120].map(y => box(['#cbd5e1', '#cbd5e1'], 34, y - 3, 16, 5) + dot(['#4ade80', '#4ade80'], 55, y, 1.8, 0)).join('') + box('steel', 74, 66, 62, 40, 3) + box(['#ffffff', SLATE], 78, 70, 54, 32) + line('M88 78H122M105 78V88M92 88H118M92 88v6M118 88v6', BLUE, 1.6) + [[105, 78], [92, 95], [105, 95], [118, 95]].map(([x, y]) => dot(['#bae6fd', BLUE], x, y, 3)).join('') + line('M105 88v6', BLUE, 1.6) + line('M105 106V132', SLATE, 4) + worker(158, y1, 'office', [[-12, -4], [4, 14]]);
  svg += name(232, 30, 'pie', 190) + box(['#ffffff', SLATE], 252, 62, 148, 46, 3) + line('M262 85H388', TEAL, 2) + [262, 283, 304, 325, 346, 367, 388].map((x, i) => box(i % 2 ? 'steel' : 'low', x - 6, 79, 12, 12, 2)).join('') + line('M262 71C290 64 316 74 340 69S376 66 388 70', PINK, 1.8) + line('M266 108V132M386 108V132', SLATE, 2) + worker(236, y1, 'office', [[-5, 14], [15, -8]]);
  svg += name(452, 30, 'ye', 168) + box('steel', 490, 54, 74, 60, 3) + box(['#ffffff', SLATE], 494, 58, 66, 52) + waferTop(521, 84, 21, '#e2e8f0', INK_2) + [[-10, -8], [-6, -12], [-12, -3], [8, 4], [-2, 9], [-7, -5]].map(([dx, dy]) => dot([WARM, WARM], 521 + dx, 84 + dy, 2.1, 0)).join('') + line('M548 74v20M543 84v10M553 80v14', TEAL, 3) + line('M527 114V132', SLATE, 4) + worker(470, y1, 'office', [[-5, 14], [13, -6]]);
  // 中層：製造部看派工表、推送晶圓盒；製程工程師在 Recipe 面板前；設備工程師打開機台維修；品保檢查出貨
  const tool = (x, w) => box('steel', x, 184, w, y2 - 184, 4, 1.6);
  svg += name(28, 162, 'mfg', 132) + box(['#ffffff', SLATE], 28, 180, 58, 44, 2) + [[33, 187, 28, '#99f6e4'], [46, 197, 34, '#bae6fd'], [36, 207, 22, '#cbd5e1'], [60, 215, 20, '#99f6e4']].map(([x, y, w, c]) => box([c, SLATE], x, y - 3, w, 6, 1, 0.8)).join('') + line('M36 224V276M78 224V276', SLATE, 2) + worker(104, y2, 'suit', [[-12, -8], [9, 10]]) + foup(122, 236, 0.92) + arrow(161, 262, 172, 262, TEAL, 2);
  svg += name(174, 162, 'pe', 104) + tool(176, 98) + box(['#ffffff', TEAL], 214, 196, 48, 34, 2) + line('M220 204h26M220 211h18M220 218h30', TEAL, 1.8) + dot(['#4ade80', GREEN], 256, 223, 2.6) + worker(196, y2, 'suit', [[-4, 14], [16, -10]]) + arrow(276, 262, 288, 262, TEAL, 2);
  svg += name(288, 162, 'ee', 102) + tool(292, 98) + box(['#ffffff', SLATE], 302, 196, 58, 74, 2) + line('M308 206h46v18h-20v12M308 216h16v26', SLATE, 2) + dot('steel', 344, 252, 9) + dot(['#ffffff', SLATE], 344, 252, 3) + shape('steel', 'M360 196l16 8v66l-16 0Z') + worker(322, y2, 'suit', [[-3, 14], [14, 6]]) + line('M343 247l-9 -5', WARM, 4) + arrow(392, 262, 404, 262, TEAL, 2);
  svg += tool(408, 98) + box(['#ffffff', SLATE], 420, 198, 74, 40, 2) + box('gate', 436, 226, 42, 6, 1) + oval('si', 457, 223, 24, 3.4) + box('gate', 453, 232, 8, 6) + [[424, 254], [440, 254]].map(([x, y]) => line(`M${x} ${y}h10`, SLATE, 2)).join('') + arrow(508, 262, 524, 262, TEAL, 2);
  svg += name(516, 162, 'qa', 106) + box(['#fde7cf', '#9a7257'], 528, 246, 40, 30, 1) + line('M528 255h40M548 246v30', '#9a7257', 1.2) + box('dark', 539, 238, 18, 8, 1) + worker(596, y2, 'office', [[-17, 6], [5, 14]]) + box(['#ffffff', TEAL], 570, 206, 16, 21, 1.5) + tick(578, 217, 0.9, GREEN);
  // 下層：廠務顧水、電、氣體與化學品的管線
  const pipes = [[y2 + 28, '#0e7490', 230], [y2 + 44, SLATE, 346], [y2 + 60, '#b45309', 462]];
  svg += pipes.map(([y, c, x]) => line(`M204 ${y}H512`, c, 5) + [x, x + 24].map(v => line(`M${v} ${y}V${y2 + 9}`, c, 3.4)).join('')).join('') + dot(['#ffffff', SLATE], 204, y2 + 44, 9, 2) + line(`M204 ${y2 + 36}v16M196 ${y2 + 44}h16`, SLATE, 1.8) + worker(178, y3, 'hat', [[-5, 14], [12, 2]]) + name(156, y2 + 50, 'facilities', 120, 'end');
  svg += icon('clock', 536, y2 + 36, 24, INK_2) + para(564, midY(y2 + 48, para(0, 0, L('allYear'), 56, 11.5).height, 11.5), L('allYear'), 56, 11.5, INK_2, 'start', 600).svg;
  return { svg, height: y3 + 14 };
}

// ch01 廠務（4.5.0 改畫）：每種供應都從下層的實物出發——純水槽、氣瓶櫃（附洩漏偵測器）、變壓器——穿過高架地板往上進機台；
// 電壓驟降直接畫在電力線上。廢氣進洗滌塔、廢液進中和槽。外圍虛線框是溫濕度與振動控制（技術審查修正：不用曝光機外形）
function facilities(spec, en, kit) {
  const { L, t, para, breakAt, arrow, icon } = tools(spec, en, kit);
  const y0 = 12, yf = y0 + 172, gasC = SLATE, wat = '#0e7490', pow = '#92400e';
  let svg = headline(kit, 16, y0 + 14, L('team'), L('steady'), INK);
  // 機台：晶圓盒、機台前端、製程腔與正在加工的晶圓
  svg += `<path d="M152 ${yf - 3} V${y0 + 44} a10 10 0 0 1 10 -10 H416 a10 10 0 0 1 10 10 V${yf - 3}" fill="none" stroke="${AMBER}" stroke-width="1.6" stroke-dasharray="6 4"/>`
    + foup(170, yf - 88, 1.1) + box('steel', 166, yf - 45, 52, 6, 1) + line(`M176 ${yf - 39}V${yf - 4}M208 ${yf - 39}V${yf - 4}`, SLATE, 3) + box('steel', 220, y0 + 62, 40, 96, 3, 1.5) + box(['#ffffff', SLATE], 226, y0 + 74, 28, 22, 2) + box('steel', 260, y0 + 46, 152, 112, 5, 1.6)
    + box(['#ffffff', SLATE], 278, y0 + 60, 116, 72, 3) + box('gate', 296, y0 + 60, 80, 9) + box('gate', 298, y0 + 110, 76, 10, 2) + box('gate', 328, y0 + 120, 16, 12) + oval('si', 336, y0 + 106, 36, 5, 1.4) + [270, 404].map(x => line(`M${x} ${y0 + 158}V${yf - 4}`, SLATE, 4)).join('');
  const envP = para(438, y0 + 52, L('env'), 186, 11.5, AMBER, 'start', 700), ey = y0 + 58 + envP.height;
  svg += envP.svg + icon('thermometer', 438, ey - 8, 24, AMBER) + icon('drop', 468, ey - 8, 24, AMBER) + `<path d="M500 ${ey + 5} q5 -12 10 0 t10 0 t10 0" fill="none" stroke="${AMBER}" stroke-width="2"/>`;
  const s1 = para(438, ey + 36, L('sens1'), 186, 11, INK_2, 'start');
  svg += s1.svg + para(438, ey + 36 + s1.height, L('sens2'), 186, 11, INK_2, 'start').svg;
  svg += `<rect x="16" y="${yf}" width="608" height="182" fill="#f8fafc"/><path d="M16 ${yf} H624" stroke="${SLATE}" stroke-width="6" stroke-dasharray="9 4"/>`;
  // 下層的三種供應：說明在左、實物在右，管線從實物直接接出
  const X = 156, rows = [['upw', ['upwUse', 'upwVol'], wat, 292], ['gas', ['gasSys'], gasC, 322], ['power', ['dip', 'ruin'], pow, 352]];
  const art = [
    y => shape('water', `M${X + 4} ${y + 12}H${X + 60}V${y + 50}H${X + 4}Z`) + box(['none', wat], X + 4, y, 56, 50, 5, 1.8) + line(`M${X + 5} ${y + 13}q7 -5 14 0t14 0t14 0t12 0`, wat, 1.6) + shape(['#ffffff', wat], `M${X + 32} ${y + 20}c5 6 8 10 8 14a8 8 0 0 1 -16 0c0 -4 3 -8 8 -14Z`, 1.5),
    y => box(['#ffffff', SLATE], X + 4, y - 2, 56, 54, 3, 1.6) + [X + 18, X + 34].map(x => shape('al', `M${x - 6} ${y + 48}V${y + 18}q0 -6 6 -6q6 0 6 6V${y + 48}Z`) + box('dark', x - 2, y + 6, 4, 6)).join('') + line(`M${X + 18} ${y + 5}H${X + 60}`, SLATE, 1.6) + box(['#fde68a', '#b45309'], X + 45, y + 14, 10, 14, 2) + dot([WARM, WARM], X + 50, y + 19, 2, 0) + line(`M${X + 45} ${y + 34}q5 5 10 0M${X + 47} ${y + 40}q3 3 6 0`, WARM, 1.4),
    y => box('steel', X + 10, y + 14, 44, 34, 2, 1.6) + [16, 24, 32, 40, 48].map(d => line(`M${X + d} ${y + 18}v26`, SLATE, 1.6)).join('') + [20, 32, 44].map(d => line(`M${X + d} ${y + 14}v-9`, SLATE, 3) + dot('al', X + d, y + 3, 3)).join('') + line(`M${X + 54} ${y + 22}h6`, pow, 3)
  ];
  let ry = yf + 20;
  rows.forEach(([k, ds, c, px], i) => {
    const h = para(16, ry + 11, L(k), 134, 11.5, i === 1 ? INK : c, 'start', 700), parts = [h.svg];
    let yy = ry + 12 + h.height;
    ds.forEach(d => { const p = breakAt(16, yy, L(d), d === 'ruin' ? '加工' : [], 134, 11, d === 'dip' ? RED : INK_2, 'start', d === 'dip' ? 700 : 400); parts.push(p.svg); yy += p.height; });
    const tall = Math.max(56, yy - ry - 8), ay = ry + (tall - 54) / 2, py = ay + [30, 5, 22][i];
    svg += parts.join('') + art[i](ay)
      + (k === 'power' ? line(`M216 ${py}H262M296 ${py}H${px}V${yf + 6}`, c, 3) + line(`M262 ${py}h6l4 16h10l4 -16h10`, RED, 3) : line(`M${X + 60} ${py}H${px}V${yf + 6}`, c, 3)) + arrow(px, yf + 8, px, y0 + 159, c, 3);
    ry += tall + 14;
  });
  // 廢氣與廢液：各自從機台底下接到洗滌塔與中和槽
  const gy = yf + 150;
  const pipe = d => `<path d="${d}" fill="none" stroke="${MUTED}" stroke-width="3" stroke-dasharray="7 4"/>`;
  svg += pipe(`M396 ${y0 + 158} V${yf + 30} H530 V${yf + 112} H546`) + arrow(540, yf + 112, 556, yf + 112, MUTED, 3) + pipe(`M378 ${y0 + 158} V${yf + 82} H444 V${yf + 92}`) + arrow(444, yf + 88, 444, yf + 104, MUTED, 3);
  // 洗滌塔：廢氣由填料下方進塔、逆著灑水往上，處理後的氣體由塔頂排出；中和槽：攪拌
  svg += box(['#ffffff', SLATE], 558, yf + 18, 44, gy - yf - 18, 6, 1.6) + shape('water', `M559 ${gy - 18}H601V${gy - 1}H559Z`, 0) + line(`M566 ${yf + 48}h28`, SLATE, 2) + [568, 576, 584, 592].map(x => line(`M${x} ${yf + 52}l${x < 580 ? -3 : 3} 10`, wat, 1.4, '2 2')).join('') + Array.from({ length: 15 }, (_, i) => dot('steel', 566 + (i % 5) * 7, yf + 74 + Math.floor(i / 5) * 9, 3.4, 1)).join('') + arrow(580, yf + 17, 580, yf + 5, TEAL, 2.4);
  svg += shape('water', `M412 ${yf + 118}H500V${gy}H412Z`, 0) + box(['none', SLATE], 412, yf + 104, 88, gy - yf - 104, 3, 1.6) + line(`M412 ${yf + 119}q11 -4 22 0t22 0t22 0t22 0`, wat, 1.6) + line(`M474 ${yf + 92}V${gy - 12}M464 ${gy - 12}h20`, SLATE, 2.6) + box('steel', 466, yf + 84, 16, 10, 2);
  svg += line(`M400 ${gy}H614`, SLATE, 1.6);
  const exT = para(402, gy + 20, L('exhaust'), 220, 12, INK, 'start', 700), exP = para(402, gy + 21 + exT.height, L('wasteD'), 220, 11, INK_2, 'start');
  svg += exT.svg + exP.svg;
  const bottom = Math.max(ry, gy + 21 + exT.height + exP.height), ly = bottom + 10, wx = 60 + textW(L('supply'), 11) + 24;
  svg = svg.replace(`y="${yf}" width="608" height="182"`, `y="${yf}" width="608" height="${bottom - yf - 4}"`);
  svg += arrow(26, ly + 7, 26, ly - 8, INK_2, 2.4) + t(38, ly + 3, L('supply'), 11, INK_2, 'start', 600)
    + `<path d="M${wx} ${ly - 9} v10" stroke="${MUTED}" stroke-width="2.4" stroke-dasharray="4 2"/>` + arrow(wx, ly - 1, wx, ly + 8, MUTED, 2.4) + t(wx + 12, ly + 3, L('waste'), 11, INK_2, 'start', 600);
  return { svg, height: ly + 16 };
}

// ch01 工廠怎麼衡量表現：生產週期被三件事拉長——機台前排隊的 WIP、插隊的急件、為了急件不等湊滿就開機的批次式機台；
// 角落放正文的比喻「車越多，高速公路越塞」。技術審查修正：保留舊圖根節點「生產週期：投片到完成」；晶舟空位明顯但不畫成剛好一半；不標時間與片數
function cycleTime(spec, en, kit) {
  const { L, t, para, breakAt, arrow, icon } = tools(spec, en, kit);
  const y0 = 12;
  let svg = t(16, y0 + 14, L('ct'), 13, TEAL, 'start', 800);
  const cd = para(16, y0 + 32, L('ctDef'), 360, 10.5, INK_2, 'start');
  svg += cd.svg;
  // 生產週期的時間條，虛線延長段表示被拉長
  const by = y0 + 40 + cd.height;
  svg += `<rect x="16" y="${by}" width="420" height="10" rx="5" fill="${TEAL_L}" stroke="${TEAL}"/><path d="M438 ${by + 5} H592" stroke="${RED}" stroke-width="3" stroke-dasharray="6 4"/>` + arrow(584, by + 5, 604, by + 5, RED, 3);
  // 情境：排隊、插隊、沒湊滿就開機
  const sy = by + 110, lane = sy + 30;
  svg += `<path d="M126 ${lane} H448" stroke="${LINE}" stroke-width="8" stroke-linecap="round"/>` + [132, 168, 204, 240, 276, 312, 348, 384].map(x => icon('foup', x, sy, 26, MUTED)).join('');
  svg += `<rect x="456" y="${sy - 18}" width="66" height="56" rx="5" fill="${LIGHT}" stroke="${INK_2}" stroke-width="1.4"/>` + icon('etch', 474, sy - 6, 30, INK_2);
  // 急件從隊伍後方插到最前面
  // 插隊造成的等待把週期拉長：從這句話往上接到時間條的虛線延長段
  svg += `<path d="M140 ${sy - 4} Q280 ${sy - 58} 418 ${sy - 2}" fill="none" stroke="${RED}" stroke-width="1.6" stroke-dasharray="5 3"/>` + arrow(412, sy - 6, 420, sy, RED, 1.6)
    + icon('foup', 420, sy, 26, RED) + `<path d="M433 ${sy} v-14" stroke="${RED}" stroke-width="1.4"/><path d="M433 ${sy - 14} h10 l-3 4 l3 4 h-10" fill="${RED}"/>`;
  const hp = para(270, sy - 50, en ? `${L('hotA')}, ${L('hotB')}` : `${L('hotA')}，${L('hotB')}`, 290, 10.5, RED, 'middle', 700), ht = sy - 46 - hp.height + 13;
  svg += para(270, ht, en ? `${L('hotA')}, ${L('hotB')}` : `${L('hotA')}，${L('hotB')}`, 290, 10.5, RED, 'middle', 700).svg
    + `<path d="M270 ${ht - 15} V${by + 28} H514 V${by + 20}" fill="none" stroke="${RED}" stroke-width="1.4"/>` + arrow(514, by + 22, 514, by + 10, RED, 1.4);
  svg += t(287, lane + 22, L('wipTerm'), 11, INK, 'middle', 800);
  const wp = para(287, lane + 37, L('wip'), 320, 10.5, INK, 'middle', 600);
  svg += wp.svg;
  // 批次式爐管：晶舟只放了急件，其餘空著，就亮燈開機
  const fx = 584, fb = sy + 34;
  svg += `<path d="M${fx - 30} ${fb} V${fb - 70} a30 16 0 0 1 60 0 V${fb}" fill="${AMBER_XL}" stroke="${AMBER}" stroke-width="1.4"/><path d="M${fx - 22} ${fb - 4} V${fb - 74} M${fx + 22} ${fb - 4} V${fb - 74}" stroke="${INK_2}" stroke-width="1.4"/>`
    + Array.from({ length: 11 }, (_, k) => { const y = fb - 72 + k * 6; return k < 3 ? `<rect x="${fx - 22}" y="${y}" width="44" height="2.2" fill="#fee2e2" stroke="${RED}" stroke-width=".6"/>` : `<path d="M${fx - 22} ${y + 1} h4 M${fx + 22} ${y + 1} h-4" stroke="${INK_2}" stroke-width=".8"/>`; }).join('')
    + `<path d="M${fx - 36} ${fb} h72" stroke="${INK_2}" stroke-width="1.6"/><circle cx="${fx + 22}" cy="${fb - 96}" r="5" fill="#4ade80" stroke="${GREEN}"/>`

    // 急件的名稱放在兩處急件中間：左邊指向插隊的晶圓盒，右邊指向爐管裡的急件晶圓
    + t(497, sy - 30, L('hot'), 11, RED, 'middle', 700) + `<path d="M${497 - textW(L('hot'), 11) / 2 - 2} ${sy - 28} L446 ${sy - 14} M${497 + textW(L('hot'), 11) / 2 + 2} ${sy - 32} L${fx - 23} ${fb - 66}" stroke="${RED}" stroke-width="1.2"/>`;
  const bp = para(fx + 30, fb + 18, L('batch'), 150, 10, INK, 'end', 600);
  svg += bp.svg + t(fx + 30, fb + 18 + bp.height, L('waste'), 10.5, RED, 'end', 700);
  // 角落：高速公路的比喻
  const hy = sy - 48, hw = breakAt(64, hy + 38, L('highway'), '高速', 104, 11, MUTED, 'middle', 600);
  svg += `<rect x="16" y="${hy}" width="96" height="22" rx="3" fill="#cbd5e1"/><path d="M16 ${hy + 11} H112" stroke="#ffffff" stroke-dasharray="6 4"/>`
    + [[20, 3], [38, 3], [56, 3], [74, 3], [26, 13], [46, 13], [66, 13], [88, 13]].map(([x, d]) => `<rect x="${x}" y="${hy + d}" width="12" height="6" rx="1.5" fill="${INK_2}"/>`).join('');
  svg += hw.svg;
  const bottom = Math.max(lane + 37 + wp.height, fb + 18 + bp.height + 14);
  return { svg, height: bottom + 8 };
}

// ch01 無塵室、AMHS 與廠務概覽（4.5.0 由三欄文字改畫）：同一棟廠房的剖面。天花板與高架地板貫穿左右，左半講空氣與晶圓經過的地方，
// 右半講搬運，下層一列是四類廠務系統，管線往上接到機台；十二項名稱各放在自己的東西旁邊
function fabSection(spec, en, kit) {
  const { L, t, para, breakAt, arrow } = tools(spec, en, kit);
  const yc = 78, yf = 268, ys = yf + 58, mid = 320, wat = '#0e7490', pow = '#92400e';
  const words = (x, y, k, w, { anchor = 'start', cut = [] } = {}) => breakAt(x, y, L(k), cut, w, 11, INK, anchor, 600);
  const lab = (...a) => words(...a).svg;
  let svg = `<rect x="16" y="${yc}" width="608" height="${yf - yc}" fill="${TEAL_XL}"/><rect x="16" y="${yf}" width="608" height="50" fill="#f1f5f9"/>`;
  svg += t(16, 26, L('zClean'), 13, TEAL, 'start', 800) + t(mid + 12, 26, L('zAmhs'), 13, TEAL, 'start', 800);
  // 天車在天花板下面：引線先畫，從天花板後面穿過去接到單軌
  svg += line(`M352 51V${yc + 34}`, SLATE, 1.1);
  // 天花板：一格一格的 FFU（風扇）與底下的 ULPA 濾網；右半延續同一片天花板
  svg += Array.from({ length: 16 }, (_, i) => { const x = 16 + i * 38; return box('steel', x, yc, 38, 14, 0, 1) + line(`M${x + 11} ${yc + 7}q4 -7 8 0t8 0`, SLATE, 1.6) + box(['#ffffff', SLATE], x, yc + 14, 38, 6, 0, 1) + line(`M${x + 3} ${yc + 19}${'l3 -4l3 4'.repeat(5)}`, '#94a3b8', 1); }).join('');
  svg += lab(16, 46, 'ffu', 290) + line(`M34 51V${yc}`, SLATE, 1.1);
  // 有孔的高架地板
  svg += `<path d="M16 ${yf + 3} H624" stroke="${SLATE}" stroke-width="6" stroke-dasharray="9 4"/>`;
  // 左：垂直單向層流，一路吹過地板
  const fp = words(24, 0, 'flow', 104, { cut: '壓向' });
  svg += [30, 54, 78, 102].map(x => arrow(x, yc + 26, x, yc + 62, TEAL, 1.8) + arrow(x, yf - 58, x, yf + 22, TEAL, 1.8)).join('') + lab(24, midY((yc + 62 + yf - 58) / 2, fp.height, 11), 'flow', 104, { cut: '壓向' });
  // 混合鍵合：一顆微粒撐開兩片晶圓，局部沒貼合
  svg += `<g transform="translate(136 ${yc + 26})">` + shape('si', 'M0 26H22C34 26 34 13 44 13S54 26 66 26H88V14H0Z', 1.2) + shape('si', 'M0 26H88V38H0Z') + shape(['#ffffff', WARM], 'M23 25.4C34 25.4 35 14 44 14S54 25.4 65 25.4Z', 1.2) + dot([WARM, WARM], 44, 20, 5, 0) + '</g>';
  svg += lab(232, yc + 40 - (en ? 4 : 0), 'bond', 84, { cut: ['微粒', '局部'] });
  // 機台：密封晶圓盒、EFEM 與製程腔，晶圓經過的內部用深一階的青色
  svg += box('steel', 176, yf - 78, 132, 78, 3, 1.5) + box(['#99f6e4', TEAL], 182, yf - 60, 44, 50, 2) + box(['#ffffff', SLATE], 236, yf - 66, 64, 56, 3) + box('gate', 246, yf - 26, 44, 7, 1) + oval('si', 268, yf - 29, 22, 3) + line(`M190 ${yf - 30}l12 -8 14 0`, SLATE, 3) + box(['#99f6e4', SLATE], 136, yf - 58, 36, 38, 4, 1.6) + line(`M146 ${yf - 58}v-6h16v6`, SLATE, 1.8) + [47, 40, 33, 26].map(d => line(`M142 ${yf - d - 4}h24`, TEAL, 2)).join('') + box('steel', 134, yf - 19, 42, 5) + line(`M142 ${yf - 14}v14M168 ${yf - 14}v14`, SLATE, 3);
  const ip = words(0, 0, 'inner', 172);
  svg += lab(136, yf - 84 - ip.height + 11, 'inner', 172) + line(`M154 ${yf - 82}V${yf - 68}M204 ${yf - 82}V${yf - 62}`, SLATE, 1.1);
  // 右：天車在天花板下的單軌上吊著晶圓盒；軌道側有緩衝架，下方是機台裝卸埠
  const yr = yc + 34;
  svg += line(`M${mid + 6} ${yr}H616`, SLATE, 4) + [376, 446, 520, 600].map(x => line(`M${x} ${yc + 20}V${yr}`, SLATE, 1.6)).join('');
  const oht = (x, h) => box('gate', x - 15, yr + 2, 30, 10, 2) + line(`M${x - 8} ${yr + 12}V${yr + 12 + h}M${x + 8} ${yr + 12}V${yr + 12 + h}`, SLATE, 1.2) + `<g transform="translate(${x - 14} ${yr + 9 + h}) scale(.7)">${foup(0, 0)}</g>`;
  svg += oht(352, 6) + oht(474, 46) + lab(mid + 12, 46, 'oht', en ? 180 : 140);
  svg += box('steel', 388, yr + 32, 48, 5, 1) + line(`M392 ${yr + 32}V${yr + 3}M432 ${yr + 32}V${yr + 3}`, SLATE, 1.6) + `<g transform="translate(398 ${yr + 6}) scale(.68)">${foup(0, 0)}</g>`;
  svg += box('steel', 406, yf - 62, 46, 62, 3, 1.5) + box(['#ffffff', SLATE], 412, yf - 54, 34, 18, 2) + box('steel', 452, yf - 26, 44, 5, 1) + line(`M461 ${yf - 21}V${yf}M488 ${yf - 21}V${yf}`, SLATE, 3) + arrow(474, yr + 90, 474, yf - 29, TEAL, 1.8);
  // 全程零人工接觸：手的外形加斜線
  svg += `<g transform="translate(337 ${yf - 78}) scale(.86)">` + shape(['#f6e3d3', '#9a7257'], 'M10 40V25L3 17q-2 -4 2 -5l7 6V6q0 -3 3 -3t3 3V3q0 -3 3 -3t3 3V6q0 -3 3 -3t3 3V10q0 -3 3 -3t3 3V28L31 40Z', 1.3) + line('M18 6V18M24 6V18M30 10V18', '#9a7257', 1) + `<circle cx="20" cy="21" r="24" fill="none" stroke="${WARM}" stroke-width="2.4"/>` + line('M3 4L37 38', WARM, 2.4) + '</g>' + lab(355, yf - 21, 'hands', 74, { anchor: 'middle', cut: '人工' });
  svg += lab(376, yr + 54, 'ohb', 92, { cut: '機台' }) + line(`M412 ${yr + 43}V${yr + 38}`, SLATE, 1.1);
  // 充氮倉儲：一格一格的晶圓盒，底下灌氮氣；跨樓層升降機穿過樓板
  const sp = words(510, 0, 'lift', 112, { cut: '與充氮' });
  svg += lab(510, yr + 20, 'lift', 112, { cut: '與充氮' });
  const st = yr + 20 + sp.height;
  svg += box('steel', 510, st, 58, yf - st, 3, 1.5) + [0, 1, 2].flatMap(r => [0, 1].map(c => { const h = (yf - st - 12) / 3; return box(['#ffffff', SLATE], 513.5 + c * 26, st + 4 + r * h, 25, h - 3, 1) + `<g transform="translate(${517 + c * 26} ${st + 5 + r * h}) scale(.45)">${foup(0, 0)}</g>`; })).join('') + [521, 539, 557].map(x => arrow(x, yf + 24, x, yf - 3, BLUE, 1.8)).join('')
    + box(['#ffffff', SLATE], 576, st, 36, ys - st - 8, 2, 1.5) + line(`M594 ${st}V${yf - 40}`, SLATE, 1.4) + `<g transform="translate(580 ${yf - 40}) scale(.7)">${foup(0, 0)}</g>` + arrow(594, yf - 8, 594, ys - 14, TEAL, 2) + arrow(594, st + 26, 594, st + 6, TEAL, 2);
  // 下層：四類廠務系統；水、氣體與化學品、電力往上接機台，尾氣往下進處理器
  svg += `<rect x="16" y="${ys - 8}" width="608" height="79" fill="#f1f5f9"/>` + box(['#ffffff', SLATE], 576, yf - 10, 36, ys - yf + 2, 0, 1.5) + arrow(594, yf - 8, 594, ys - 14, TEAL, 2);
  svg += box(['#f1f5f9', '#f1f5f9'], 17, ys - 9, 606, 3, 0, 0);
  const U = [92, 244, 396, 548], b = ys + 70;
  const pipe = (d, c, x, y) => line(d, c, 2.6) + arrow(x, y + 12, x, y, c, 2.6);
  svg += pipe(`M126 ${ys + 26}H160V${ys - 22}H214V${yf + 14}`, wat, 214, yf + 2) + pipe(`M244 ${ys + 6}V${yf + 14}`, SLATE, 244, yf + 2) + pipe(`M386 ${ys + 4}V${ys - 22}H416V${yf + 14}`, pow, 416, yf + 2)
    + `<path d="M440 ${yf + 2} V${ys - 14} H548 V${ys - 2}" fill="none" stroke="${MUTED}" stroke-width="2.6" stroke-dasharray="6 3"/>` + arrow(548, ys - 6, 548, ys + 7, MUTED, 2.6);
  // 純水槽
  svg += shape('water', `M58 ${ys + 24}H126V${b}H58Z`, 0) + box(['none', wat], 58, ys + 10, 68, 60, 5, 1.6) + line(`M58 ${ys + 25}q8.5 -5 17 0t17 0t17 0t17 0`, wat, 1.5) + shape(['#ffffff', wat], `M92 ${ys + 34}c5 6 8 10 8 14a8 8 0 0 1 -16 0c0 -4 3 -8 8 -14Z`, 1.5);
  // 氣瓶、化學品桶、研磨液桶（有攪拌）
  svg += [206, 222].map(x => shape('al', `M${x - 6} ${b}V${ys + 28}q0 -7 6 -7q6 0 6 7V${b}Z`) + box('dark', x - 2, ys + 14, 4, 7)).join('') + line(`M206 ${ys + 13}V${ys + 6}H278M222 ${ys + 13}V${ys + 6}M244 ${ys + 6}V${ys + 30}M278 ${ys + 6}V${ys + 28}`, SLATE, 1.6) + box('water', 234, ys + 30, 24, 40, 3) + box('steel', 264, ys + 34, 32, 36, 3) + shape(['#cbd5e1', '#475569'], `M266 ${ys + 46}H294V${b - 2}H266Z`, 0.8) + line(`M284 ${ys + 26}V${b - 10}M278 ${b - 10}h12`, SLATE, 2);
  // 兩條高壓饋線，加上不斷電系統的電池
  svg += [[346, 0], [362, 6]].map(([x, d]) => line(`M${x - 8} ${b}L${x} ${ys + 8 + d}L${x + 8} ${b}M${x - 7} ${ys + 26 + d}h14M${x - 5} ${ys + 18 + d}h10M${x - 5} ${ys + 44}l10 12M${x + 5} ${ys + 44}l-10 12`, SLATE, 1.5)).join('') + line(`M339 ${ys + 26}Q360 ${ys + 12} 380 ${ys + 14}M355 ${ys + 32}Q368 ${ys + 26} 380 ${ys + 24}`, pow, 1.8) + box('steel', 380, ys + 4, 30, 66, 2, 1.5) + line(`M387 ${ys + 14}h16M387 ${ys + 22}h16`, SLATE, 1.8) + shape(['#fde68a', pow], `M397 ${ys + 32}l-9 15h7l-3 13 11 -17h-7l4 -11Z`)
    + [0, 1].map(i => box('low', 416, ys + 30 + i * 21, 32, 18, 2) + line(`M422 ${ys + 39 + i * 21}h6M425 ${ys + 36 + i * 21}v6M436 ${ys + 39 + i * 21}h6`, SLATE, 1.6)).join('');
  // 局部尾氣處理器：灑水洗滌，處理後往旁邊排出
  svg += box(['#ffffff', SLATE], 524, ys + 8, 48, 62, 4, 1.6) + shape('water', `M525 ${b - 12}H571V${b - 1}H525Z`, 0) + line(`M532 ${ys + 26}h32`, SLATE, 2) + [536, 544, 552, 560].map(x => line(`M${x} ${ys + 30}l${x < 548 ? -3 : 3} 14`, wat, 1.5, '2 2')).join('') + [[534, 50], [545, 53], [557, 50]].map(([x, y]) => dot('steel', x, ys + y, 3)).join('') + arrow(573, ys + 44, 596, ys + 44, TEAL, 2.2);
  svg += line(`M16 ${b + 1}H624`, SLATE, 1.4);
  const uy = b + 42, ends = ['upw', 'gas', 'power', 'scrub'].map((k, i) => words(U[i], uy, k, 146, { anchor: 'middle' }));
  svg += t(16, b + 21, L('zUtil'), 13, TEAL, 'start', 800) + ends.map(p => p.svg).join('');
  return { svg, height: uy + Math.max(...ends.map(p => p.height)) + 2 };
}

// ── 小場景（4.5.0）──
const TEAL_S = '#0f766e', BLUE_S = '#075985';
// 光罩：玻璃、遮光圖形，下方一層護膜撐在框上
const reticle = (x, y, w) => box('glass', x, y, w, 9) + [0.1, 0.32, 0.54, 0.76].map(k => box('dark', x + w * k, y + 9, w * 0.13, 4, 0, 0.6)).join('') + box('steel', x + 2, y + 9, 5, 16) + box('steel', x + w - 7, y + 9, 5, 16) + line(`M${x + 2} ${y + 25}H${x + w - 2}`, SLATE, 1.8);
// 分子：一大帶兩小
const molecule = (x, y, c, a = 0) => { const p = k => [x + 5 * Math.cos(a + k), y + 5 * Math.sin(a + k)]; return [p(0.6), p(2.5)].map(([u, v]) => dot(['#ffffff', c], u, v, 2, 1)).join('') + dot([c, c], x, y, 3, 0); };
// 氧分子：兩顆一樣大
const oxygen = (x, y, c, a = 0) => [-1, 1].map(s => dot([c, '#ffffff'], x + 2.4 * s * Math.cos(a), y + 2.4 * s * Math.sin(a), 3.2, 0.6)).join('');
// 微粒冪次定律：雙對數座標上，粒徑越大、容許顆數越少；等級越乾淨，整條線越低。各等級的指數相同（2.08），所以三條線平行
const isoPowerLaw = () => axes(22, 8, 116, 60) + [0, 1, 2].map(i => line(`M26 ${14 + i * 16}L${[128, 96, 62][i]} ${[62, 63, 63][i]}`, ['#94a3b8', '#46566c', TEAL_S][i], 2.2)).join('') + [[34, 1.8], [62, 3], [92, 4.4], [124, 6]].map(([x, r]) => dot([WARM, '#9a3412'], x, 78, r, 0.8)).join('');
// 鍵合界面：微粒撐開上片，周圍一圈沒有貼合；兩側銅墊有接上、中間接不上
const bondVoid = () => '<g transform="translate(0 -7)">' + box('si', 8, 58, 134, 24) + box('ox', 8, 50, 134, 8) + shape('si', 'M8 18H142V42H124C98 42 96 26 75 26S52 42 26 42H8Z') + shape('ox', 'M8 42H26C52 42 54 26 75 26S98 42 124 42H142V50H122C100 50 96 34 75 34S50 50 28 50H8Z') + dot([WARM, '#9a3412'], 75, 42, 7.5) + [14, 128].map(x => box('cu', x, 42, 9, 16)).join('') + box('cu', 54, 50, 9, 8) + box('cu', 87, 50, 9, 8) + line('M30 88H120M30 85v6M120 85v6', WARM, 1.6) + '</g>';
// 超純水：導電的離子越除越少，電阻率往上爬，最後貼著水自己解離的上限
const upwResistivity = () => line('M24 20H138', WARM, 1.6, '5 3') + axes(22, 8, 114, 68) + plot(24, 22, 112, 50, k => 1 - Math.exp(-3.6 * k) * (1 + 1.2 * k), '#0e7490', 2.6)
  + [[34, 60], [30, 42], [44, 48], [46, 64], [58, 58], [66, 66], [84, 62]].map(([x, y]) => dot(['#ede9fe', VIOLET], x, y, 4) + line(`M${x - 2} ${y}h4M${x} ${y - 2}v4`, VIOLET, 1.1)).join('') + shape('water', 'M112 38c6 7 9.5 12 9.5 16a9.5 9.5 0 0 1 -19 0c0 -4 3.5 -9 9.5 -16Z');
// 浸潤式曝光：鏡頭與晶圓之間的水均勻透明，光直直聚到光阻；晶圓表面沒有水痕
const immersionWater = () => shape('water', 'M30 40H120L128 62H22Z') + shape('glass', 'M34 4H116V22C116 34 100 42 75 42S34 34 34 22Z') + shape(['#c7d2fe', 'none'], 'M50 4H100L82 62H68Z', 0) + line('M50 4L68 62M100 4L82 62', '#4338ca', 1.6) + box('res', 8, 62, 134, 6) + box('si', 8, 68, 134, 14) + good(132, 14, 7.5);
// 充氮吹掃與等待時間：氮氣由底部灌入，把氧與水氣推出門縫；時鐘是站間等待
const foupQueue = () => foup(18, 8, 1.65) + [32, 51, 70].map(x => go(x, 89, x, 76, BLUE_S, 2.2)).join('') + go(86, 30, 102, 22, SLATE, 1.8) + go(86, 56, 102, 62, SLATE, 1.8) + molecule(112, 17, '#0e7490', 0.4) + oxygen(110, 68, WARM, 2) + dot(['#ffffff', SLATE], 126, 43, 14, 2) + line('M126 43V34M126 43l7 4', SLATE, 2) + line('M126 31v2M126 53v2M114 43h2M136 43h2', SLATE, 1.4);
// 吹掃之後，盒內的水氣與氧氣濃度往下掉，晶圓表面少碰到它們
const foupDryDown = () => axes(20, 8, 118, 48) + plot(22, 12, 112, 40, k => 0.06 + 0.9 * Math.exp(-4 * k), '#0e7490', 2.4) + plot(22, 12, 112, 40, k => 0.03 + 0.62 * Math.exp(-5 * k), WARM, 2.4) + [[42, 13, '#0e7490'], [58, 14, WARM], [54, 28, '#0e7490'], [74, 24, WARM], [92, 32, '#0e7490']].map(([x, y, c], i) => (c === WARM ? oxygen : molecule)(x, y, c, i)).join('') + box('si', 20, 70, 116, 12) + [30, 56, 82, 108].map(x => box('cu', x, 65, 16, 5)).join('') + good(124, 24, 7);
// 光罩霧化：空氣中的氨與硫化物在深紫外光下，於護膜與玻璃長出結晶，光被擋掉
const crystal = (x, y, r) => shape(['#fef3c7', WARM], `M${x} ${y - r}l${r * 0.8} ${r * 0.5}v${r}l${-r * 0.8} ${r * 0.5}l${-r * 0.8} ${-r * 0.5}v${-r}Z`, 1.1);
const hazeGrowth = () => `<path d="M34 4H116V40H34Z" fill="#a78bfa" opacity=".3"/>` + [46, 75, 104].map(x => go(x, 5, x, 34, VIOLET, 1.8)).join('') + reticle(20, 36, 110) + [[34, 34, 3.4], [58, 34, 4.4], [66, 32, 2.8], [92, 34, 4]].map(a => crystal(...a)).join('') + [[40, 64, 3.8], [54, 63, 2.8], [72, 65, 5], [84, 63, 3], [102, 64, 4.2]].map(a => crystal(...a)).join('')
  + [[14, 16, '#15803d', 0], [134, 18, WARM, 1], [138, 62, '#15803d', 2], [12, 64, WARM, 3]].map(a => molecule(...a)).join('') + line('M46 72v14M104 72v14', '#a78bfa', 1.8, '3 3') + line('M75 76v10', '#a78bfa', 1.2, '2 4');
// 化學濾網：空氣穿過活性碳層，分子被吸住，流到鏡頭與光罩的空氣是乾淨的
const carbonFilter = () => box(['#ffffff', SLATE], 10, 26, 130, 18, 2) + Array.from({ length: 34 }, (_, i) => dot(['#334155', '#0f172a'], 16 + (i % 17) * 7.4, 31 + Math.floor(i / 17) * 8, 3, 0.6)).join('') + [[24, 12, '#15803d', 0], [58, 10, WARM, 1], [92, 13, '#15803d', 2], [124, 10, WARM, 3]].map(a => molecule(...a)).join('') + [[42, 24, WARM, 1.4], [76, 24, '#15803d', 0.4], [108, 24, WARM, 2]].map(a => molecule(...a)).join('')
  + [28, 122].map(x => go(x, 46, x, 62, TEAL_S, 2)).join('') + reticle(38, 56, 74) + good(130, 76, 7);
// 膠體矽不帶電：電阻率計照樣指在合格區，矽粒卻一路流進濕洗槽，在晶圓留下斑點
const silicaPass = () => box('water', 6, 46, 138, 14) + line('M6 46H144M6 60H144', '#0e7490', 1.6) + [[14, 52], [26, 56], [38, 50], [52, 55], [66, 51], [80, 56], [94, 51], [108, 55]].map(([x, y]) => dot(['#fdba74', WARM], x, y, 2.6)).join('') + go(112, 53, 138, 53, '#0e7490', 2)
  + dot(['#ffffff', SLATE], 44, 22, 17, 1.8) + `<path d="M46.5 9.300A13 13 0 0 1 57 22" fill="none" stroke="#15803d" stroke-width="4"/><path d="M31 22A13 13 0 0 1 41.5 9.3" fill="none" stroke="#fdba74" stroke-width="4"/>` + line('M44 22L53 14', '#0f172a', 2) + line('M44 39V46', SLATE, 3) + good(72, 16, 6.5) + dot('si', 112, 22, 18) + [[104, 14], [116, 12], [120, 24], [108, 28], [114, 34], [100, 24]].map(([x, y]) => dot([WARM, WARM], x, y, 2, 0)).join('') + line('M130 60V68M20 60V68', '#0e7490', 1.6) + shape('steel', 'M96 68H142V84H96Z') + shape('water', 'M99 72H139V81H99Z', 0.8);
// 線上監測一超標，自動關閥並擋下要進濕洗槽的晶圓盒
const benchInterlock = () => axes(14, 6, 56, 36) + line('M14 20H70', WARM, 1.6, '4 3') + line('M16 36L28 34 38 35 48 30 56 14 64 10', '#0e7490', 2.2) + dot([WARM, WARM], 56, 14, 3, 0) + box('water', 6, 58, 46, 12) + box(['#ffffff', '#94a3b8'], 74, 58, 22, 12) + shape(['#ffffff', WARM], 'M52 54L74 74V54L52 74Z', 2) + line('M63 64V48M56 48H70', WARM, 2.4) + line('M64 10H84V48H70', WARM, 1.4, '3 3')
  + shape('steel', 'M96 52H144V84H96Z') + shape(['#ffffff', '#94a3b8'], 'M101 58H139V79H101Z', 0.8) + [108, 118, 128].map(x => line(`M${x} 62V76`, SLATE, 2)).join('') + foup(102, 4, 0.82) + go(118, 40, 118, 50, '#94a3b8', 1.8) + bad(136, 42, 7);
// 泵浦的振動沿著柱子傳上樓板，機台跟著晃，影像糊成重影
const pumpBody = (x, y) => box('gate', x, y, 34, 16, 3) + box('steel', x + 34, y + 3, 10, 10) + dot(['#ffffff', SLATE], x + 11, y + 8, 5) + line(`M${x + 6} ${y + 16}v4M${x + 28} ${y + 16}v4`, SLATE, 3);
const waves = (x, y, c) => [6, 11, 16].map(r => line(`M${x - r * 0.7} ${y - r * 0.7}A${r} ${r} 0 0 1 ${x + r * 0.7} ${y - r * 0.7}`, c, 1.8)).join('');
const pumpShake = () => box('steel', 6, 46, 138, 7) + box('steel', 98, 53, 13, 30) + line('M6 84H144', SLATE, 2) + pumpBody(24, 63) + waves(44, 60, WARM) + line('M88 72l-6 3 6 3 -6 3M119 58l5 3 -5 3 5 3 -5 3', WARM, 1.6)
  + box('steel', 14, 14, 48, 32, 3) + box(['#ffffff', SLATE], 20, 20, 24, 14, 1) + line('M8 18v10M4 20v6M68 18v10M72 20v6', WARM, 1.8) + box(['#ffffff', SLATE], 84, 6, 56, 34, 2) + [94, 108, 122].map(x => box(['#fdba74', 'none'], x - 4, 10, 6, 26, 0, 0) + box(['#fed7aa', 'none'], x + 5, 10, 5, 26, 0, 0) + box(['#475569', 'none'], x, 10, 6, 26, 0, 0)).join('');
// 獨立基座直接立在地基、和樓板分開，機台再以磁浮懸空：泵浦照樣振，影像是清楚的
const isolatedStage = () => box('steel', 6, 46, 24, 7) + box('steel', 82, 46, 62, 7) + box('steel', 122, 53, 13, 30) + line('M6 84H144', SLATE, 2) + shape('low', 'M36 84V46H76V84Z', 1.6) + pumpBody(80, 63) + box(['#ede9fe', VIOLET], 36, 40, 40, 5, 1) + box(['#ede9fe', VIOLET], 36, 30, 40, 5, 1) + line('M44 39v-3M56 39v-3M68 39v-3', VIOLET, 1.6) + box('steel', 32, 6, 48, 24, 3) + box(['#ffffff', SLATE], 38, 11, 24, 12, 1)
  + box(['#ffffff', SLATE], 90, 6, 52, 34, 2) + [99, 113, 127].map(x => box(['#475569', 'none'], x, 10, 6, 26, 0, 0)).join('') + line('M14 58v20M10 62l4 -4 4 4', TEAL_S, 0) + good(18, 24, 8);

export const PICTORIALS = { isoPowerLaw, bondVoid, upwResistivity, immersionWater, foupQueue, foupDryDown, hazeGrowth, carbonFilter, silicaPass, benchInterlock, pumpShake, isolatedStage, cleanroom, toolTypes, fabRoles, facilities, cycleTime, fabSection };
export { cleanroom, toolTypes, fabRoles, facilities, cycleTime, fabSection };
