// ch01 的段落實物示意圖繪製函式（自 pictorials.js 依章拆出，函式內容未改）；共用配色與工具在 pictorials/shared.js。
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
  tools,
  waferTop,
  GREEN,
  tick,
  textW,
  headline
} from './shared.js';


// ch01 無塵室：左邊比較每立方英尺的微粒，右邊是迷你環境（晶圓經過的路徑用同一個深色，技術審查修正）
function cleanroom(spec, en, kit) {
  const { L, t, para, arrow } = tools(spec, en, kit);
  let svg = '';
  svg += para(164, 22, en ? `${L('halfMicron')} ${L('cubicFoot')}` : `${L('cubicFoot')}，${L('halfMicron')}`, 290, 11.5, INK, 'middle', 700).svg;
  // 立方體：正面方框加斜邊，點數只是示意
  const cube = (x, y, fill) => `<path d="M${x} ${y + 20} l20 -20 h70 v70 l-20 20" fill="${fill}" stroke="${INK_2}" stroke-linejoin="round"/><rect x="${x}" y="${y + 20}" width="70" height="70" fill="${fill}" stroke="${INK_2}"/><path d="M${x + 70} ${y + 20} l20 -20" stroke="${INK_2}"/>`;
  const dots = [];
  for (let i = 0; i < 64; i++) dots.push([46 + ((i * 37) % 62), 66 + ((i * 53) % 62)]);
  svg += cube(42, 40, '#ffffff') + dots.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="${RED}"/>`).join('');
  svg += cube(196, 40, TEAL_XL) + `<circle cx="222" cy="92" r="1.6" fill="${RED}"/><circle cx="246" cy="118" r="1.6" fill="${RED}"/>`
    + [214, 231, 248].map(x => arrow(x, 66, x, 84, TEAL, 1.2)).join('');
  const officeName = para(87, 162, L('office'), 130, 12, INK, 'middle', 700);
  const officeN = para(87, 162 + officeName.height, L('officeCount'), 130, 11, RED);
  const roomName = para(241, 162, L('criticalArea'), 130, 12, INK, 'middle', 700);
  const roomN = para(241, 162 + roomName.height, L('roomCount'), 130, 11, TEAL);
  svg += officeName.svg + officeN.svg + roomName.svg + roomN.svg;
  const leftBottom = 162 + Math.max(officeName.height + officeN.height, roomName.height + roomN.height);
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
  const front = para(532, 52, L('toolFront'), 150, 10.5, INK, 'middle', 600);
  const small = para(532, 52 + front.height, L('smallSpace'), 150, 10.5, TEAL, 'middle', 600);
  svg += front.svg + small.svg + `<path d="M485 ${52 + front.height + small.height - 6} V126" stroke="${MUTED}" stroke-dasharray="2 2"/>`;
  const opened = para(450, 224, L('opened'), 180, 10.5, INK_2);
  svg += opened.svg + `<path d="M450 196 V${224 - 11}" stroke="${MUTED}" stroke-dasharray="2 2"/>`;
  // 圖例：淺色＝整個廠房，深色＝晶圓經過的地方；只跟右欄對齊，不受左欄高度影響
  const legendY = 224 + opened.height + 4;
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
  svg += arrow(172, py + 30, 204, py + 30, TEAL, 1.6) + suited(236) + para(236, py + 78, L('suit'), 120, 10, INK, 'middle', 600).svg;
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

// ch01 機台：單片式與批次式，兩張圖底部對齊、晶圓同寬；直立爐管內晶圓水平疊放
function toolTypes(spec, en, kit) {
  const { L, t, para, arrow } = tools(spec, en, kit);
  let svg = '';
  const base = 156;
  // 兩組往中間靠攏，手機窄螢幕左右滑動時比較容易同時看到（審查意見）
  const sx = 200, bx = 420;
  // 單片式：處理腔內一片晶圓躺在載台上（不畫正文沒提到的氣體或電漿）
  svg += `<rect x="${sx - 70}" y="${base - 96}" width="140" height="96" rx="10" fill="${BLUE_XL}" stroke="${BLUE}" stroke-width="1.4"/><path d="M${sx - 70} ${base - 78} h140" stroke="${BLUE}"/>`
    + `<rect x="${sx - 40}" y="${base - 26}" width="80" height="14" rx="2" fill="${SI}" stroke="${INK_2}"/><rect x="${sx - 35}" y="${base - 32}" width="70" height="6" rx="1" fill="#e2e8f0" stroke="${INK_2}"/>`;
  // 批次式：直立爐管與晶舟，晶圓水平疊放
  svg += `<path d="M${bx - 45} ${base} V${base - 108} a45 22 0 0 1 90 0 V${base}" fill="${AMBER_XL}" stroke="${AMBER}" stroke-width="1.4"/>`
    + `<path d="M${bx - 32} ${base - 6} V${base - 112} M${bx + 32} ${base - 6} V${base - 112}" stroke="${INK_2}" stroke-width="1.6"/>`
    + Array.from({ length: 17 }, (_, i) => `<rect x="${bx - 35}" y="${base - 110 + i * 6}" width="70" height="2.2" fill="#e2e8f0" stroke="${INK_2}" stroke-width=".6"/>`).join('')
    + `<path d="M${bx - 52} ${base} h104" stroke="${INK_2}" stroke-width="1.6"/>`;
  svg += `<path d="M${bx + 35} ${base - 60} H${bx + 62}" stroke="${MUTED}" stroke-dasharray="2 2"/>`;
  const many = para(bx + 66, base - 64, L('hundred'), 130, 10.5, INK_2, 'start');
  svg += many.svg;
  const col = (cx, keys) => {
    let y = base + 22, out = '';
    keys.forEach(([key, size, fill, weight]) => { const p = para(cx, y, L(key), 260, size, fill, 'middle', weight); out += p.svg; y += p.height + 2; });
    return { svg: out, bottom: y };
  };
  const left = col(sx, [['single', 13, INK, 700], ['oneAtATime', 11.5, INK_2, 400], ['singleExamples', 11, MUTED, 400]]);
  const right = col(bx, [['batch', 13, INK, 700], ['manyAtOnce', 11.5, INK_2, 400], ['furnace', 11, MUTED, 400]]);
  svg += left.svg + right.svg;
  // 保養後先 Qual（第 3 階段 F 批併入，技術審查：提案只能併入現有圖）：四種狀態，從保養往下走四步；
  // 「沒做會怎樣」的虛線從第一步直接繞過 Qual 到紅框，紅框照正文寫「如果機台其實有問題」與「可能」，不寫成必然
  const yb = Math.ceil(Math.max(left.bottom, right.bottom) + 10);
  svg += `<path d="M16 ${yb} H624" stroke="${LINE}"/>`;
  const capY = yb + 14;
  let cx = 16, pmX = 0;
  [['running', GREEN], ['waiting', MUTED], ['pm', BLUE], ['down', RED]].forEach(([k, c]) => {
    const w = textW(L(k), 10.5) + 22;
    svg += `<rect x="${cx}" y="${capY}" width="${w}" height="22" rx="11" fill="#ffffff" stroke="${c}" stroke-width="1.4"/>` + t(cx + w / 2, capY + 15, L(k), 10.5, c, 'middle', 700);
    if (k === 'pm') pmX = cx;
    cx += w + 10;
  });
  const bw = 140, bg = 16, by = capY + 62, keys = ['replaced', 'testWafers', 'check', 'released'];
  const ps = keys.map(k => para(0, 0, L(k), bw - 16, 10));
  const bh = Math.max(...ps.map(p => p.height)) + 18;
  keys.forEach((k, i) => {
    const x = 16 + i * (bw + bg), last = i === 3;
    svg += `<rect x="${x}" y="${by}" width="${bw}" height="${bh}" rx="6" fill="${last ? '#f0fdf4' : '#ffffff'}" stroke="${last ? GREEN : INK_2}" stroke-width="${last ? 1.6 : 1}"/>`
      + para(x + bw / 2 - (last ? 6 : 0), by + 13 + (bh - 18 - ps[i].height) / 2 + 3, L(k), bw - 16 - (last ? 12 : 0), 10, INK, 'middle', 600).svg;
    if (!last) svg += arrow(x + bw + 2, by + bh / 2, x + bw + bg - 2, by + bh / 2, INK_2, 1.3);
  });
  svg += tick(16 + 3 * (bw + bg) + bw - 12, by + 14, 1);
  // 保養膠囊往下接到第一步；Qual 括住中間兩步
  svg += `<path d="M${pmX + 16} ${capY + 22} V${capY + 34} H${16 + bw / 2} V${by - 8}" fill="none" stroke="${BLUE}" stroke-width="1.3"/>` + arrow(16 + bw / 2, by - 12, 16 + bw / 2, by - 1, BLUE, 1.3);
  const q1 = 16 + bw + bg, q2 = 16 + 3 * (bw + bg) - bg;
  svg += `<path d="M${q1} ${by - 4} v-7 H${q2} v7" fill="none" stroke="${TEAL}" stroke-width="1.4"/>` + t((q1 + q2) / 2, by - 15, L('qual'), 11, TEAL, 'middle', 800);
  // 沒做會怎樣：從第一步直接繞到紅框
  const ry = by + bh + 18, wp = para(0, 0, L('wrong'), 270, 10.5), sp = para(0, 0, L('scrap'), 270, 10);
  const rh = 16 + wp.height + sp.height;
  svg += `<path d="M${16 + 30} ${by + bh} V${ry + rh / 2} H${336}" fill="none" stroke="${RED}" stroke-width="1.4" stroke-dasharray="5 3"/>` + arrow(328, ry + rh / 2, 340, ry + rh / 2, RED, 1.4)
    + t(60, ry + rh / 2 - 5, L('skip'), 10.5, RED, 'start', 700)
    + `<rect x="342" y="${ry}" width="282" height="${rh}" rx="6" fill="#fff1f2" stroke="${RED}"/>` + para(354, ry + 17, L('wrong'), 270, 10.5, RED, 'start', 700).svg + para(354, ry + 17 + wp.height, L('scrap'), 270, 10, INK, 'start').svg;
  return { svg, height: ry + rh + 8 };
}

// ch01 誰在晶圓廠裡工作：圈字母釘在各自負責的物件上，職稱放在下方圖例（手機上不擠在圖中，技術審查修正）
function fabRoles(spec, en, kit) {
  const { L, t, arrow, mark, icon } = tools(spec, en, kit);
  let svg = '';
  // 資訊網路（CIM）連到每台機台
  svg += `<path d="M120 34 H470" stroke="${BLUE}" stroke-width="1.4" stroke-dasharray="4 3"/>` + [150, 270, 390].map(x => `<path d="M${x} 34 V92" stroke="${BLUE}" stroke-width="1.2" stroke-dasharray="4 3"/>`).join('') + mark(484, 34, 'H');
  // 製程整合（PIE）看整條流程
  svg += `<path d="M110 66 V58 H430 V66" fill="none" stroke="${PINK}" stroke-width="1.6"/>` + mark(212, 52, 'C');
  // 生產線：晶圓盒 → 三台機台 → 出貨
  const tool = x => `<rect x="${x}" y="92" width="80" height="66" rx="6" fill="${LIGHT}" stroke="${INK_2}" stroke-width="1.4"/><rect x="${x + 6}" y="146" width="68" height="6" fill="${LINE}"/>`;
  svg += tool(110) + tool(230) + tool(350);
  svg += `<rect x="40" y="118" width="38" height="34" rx="4" fill="${TEAL_L}" stroke="${INK_2}" stroke-width="1.4"/>` + [128, 136, 144].map(y => `<path d="M46 ${y} h26" stroke="${TEAL}"/>`).join('')
    + arrow(80, 135, 106, 135) + arrow(192, 125, 226, 125) + arrow(312, 125, 346, 125) + arrow(432, 125, 470, 125);
  // 製程工程師（PE）：機台上的 Recipe 面板
  svg += `<rect x="146" y="100" width="34" height="22" rx="2" fill="#ffffff" stroke="${TEAL}"/><path d="M151 107 h24 M151 113 h16" stroke="${TEAL}"/>` + mark(196, 102, 'A');
  // 設備工程師（EE）：機台本體
  svg += icon('knowhow', 258, 104, 24, INK_2) + mark(300, 108, 'B');
  // 品保工程師（QA）：出貨端
  svg += `<rect x="474" y="108" width="44" height="36" rx="3" fill="${AMBER_XL}" stroke="${AMBER}"/><path d="M474 118 h44 M496 108 v10" stroke="${AMBER}"/>` + icon('shield-check', 524, 102, 26, TEAL) + mark(560, 102, 'G');
  // 良率工程師（YE）：晶圓圖與缺陷資料
  svg += waferTop(590, 60, 22, '#ffffff', INK_2) + [[-10, -8], [4, -12], [8, 4], [-6, 8], [12, -2]].map(([dx, dy]) => `<circle cx="${590 + dx}" cy="${60 + dy}" r="2.4" fill="${RED}"/>`).join('') + mark(558, 40, 'D');
  // 製造部（MFG）：排程表與晶圓盒，字母放在兩者之間
  svg += `<rect x="20" y="56" width="64" height="40" rx="3" fill="#ffffff" stroke="${INK_2}"/><rect x="26" y="63" width="30" height="6" fill="${TEAL_L}"/><rect x="40" y="74" width="34" height="6" fill="${BLUE_L}"/><rect x="30" y="85" width="22" height="6" fill="${AMBER_L}"/>` + mark(92, 106, 'E');
  // 廠務工程師：機台下方的水、電、氣體管線
  svg += [[176, BLUE], [184, AMBER], [192, TEAL]].map(([y, c]) => `<path d="M100 ${y} H440" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`).join('')
    + [150, 270, 390].map(x => `<path d="M${x} 158 V176" stroke="${INK_2}" stroke-width="1.5"/>`).join('') + mark(86, 184, 'F');
  // 時鐘只留給「全年無休」（技術審查修正：不與排程表混用）
  svg += icon('clock', 466, 168, 22, INK_2) + t(494, 184, L('allYear'), 11.5, INK_2, 'start');
  // 圖例：單欄，手機上不必左右滑動就能對照字母（技術審查修正）
  const roles = ['pe', 'ee', 'pie', 'ye', 'mfg', 'facilities', 'qa', 'cim'];
  roles.forEach((key, i) => {
    const y = 226 + i * 22;
    svg += mark(30, y - 4, 'ABCDEFGH'[i]) + t(46, y, L(key), 12, INK, 'start');
  });
  return { svg, height: 226 + 7 * 22 + 16 };
}

// ch01 廠務：一台通用的製程機台（技術審查修正：不用曝光機外形），超純水、特殊氣體與化學品、電力從地板下往上供應，
// 廢氣與廢液往下接到處理系統；外圍虛線框是溫濕度與振動控制。取代原本的五分支方框圖，根節點與五個葉節點的資訊都保留
function facilities(spec, en, kit) {
  const { L, t, para, arrow, icon } = tools(spec, en, kit);
  const y0 = 12, yf = y0 + 182;
  let svg = headline(kit, 16, y0 + 14, L('team'), L('steady'), INK);
  // 機台與環境控制
  svg += `<rect x="232" y="${y0 + 36}" width="176" height="128" rx="10" fill="none" stroke="${AMBER}" stroke-width="1.4" stroke-dasharray="5 4"/>`
    + `<rect x="252" y="${y0 + 56}" width="136" height="94" rx="8" fill="${LIGHT}" stroke="${INK_2}" stroke-width="1.4"/><rect x="272" y="${y0 + 70}" width="96" height="56" rx="4" fill="#ffffff" stroke="${INK_2}"/>`
    + `<rect x="290" y="${y0 + 112}" width="60" height="8" fill="${SI}" stroke="${INK_2}"/><ellipse cx="320" cy="${y0 + 110}" rx="26" ry="3" fill="#e2e8f0" stroke="${INK_2}"/>`;
  const envP = para(420, y0 + 52, L('env'), 204, 11, AMBER, 'start', 700);
  svg += envP.svg + icon('thermometer', 420, y0 + 54 + envP.height, 20, AMBER) + icon('cloud', 444, y0 + 54 + envP.height, 20, AMBER)
    + `<path d="M470 ${y0 + 64 + envP.height} q4 -8 8 0 t8 0 t8 0" fill="none" stroke="${AMBER}" stroke-width="1.6"/>`;
  const s1 = para(420, y0 + 92 + envP.height, L('sens1'), 204, 10, INK_2, 'start');
  svg += s1.svg + para(420, y0 + 92 + envP.height + s1.height, L('sens2'), 204, 10, INK_2, 'start').svg;
  // 地板
  svg += `<path d="M16 ${yf} H624" stroke="${MUTED}" stroke-width="5" stroke-dasharray="7 4"/>`;
  // 三條供應：地板下往上進機台
  const sup = [['upw', ['upwUse', 'upwVol'], BLUE, 'drop'], ['gas', ['gasSys'], PINK, 'gas-cylinder'], ['power', ['ruin'], AMBER, null]];
  let ly = yf + 22;
  sup.forEach(([k, ds, c, ic], i) => {
    const px = 274 + i * 30;
    svg += `<path d="M234 ${ly - 4} H${px} V${y0 + 152}" fill="none" stroke="${c}" stroke-width="2.4"/>` + arrow(px, y0 + 166, px, y0 + 151, c, 2.4);
    svg += (ic ? icon(ic, 16, ly - 16, 16, c) : `<path d="M24 ${ly - 16} l-5 9 h5 l-3 8 l8 -10 h-5 l3 -7 z" fill="${AMBER_L}" stroke="${c}" stroke-linejoin="round"/>`) + t(38, ly - 2, L(k), 11, c, 'start', 700);
    let yy = ly + 13;
    if (k === 'power') { svg += t(38, yy, L('dip'), 10, RED, 'start', 600) + `<path d="M38 ${yy + 7} h26 l2 7 h8 l2 -7 h26" fill="none" stroke="${RED}" stroke-width="1.6" stroke-linejoin="round"/>`; yy += 28; }
    ds.forEach(d => { const p = para(38, yy, L(d), 152, 10, INK_2, 'start'); svg += p.svg; yy += p.height; });
    ly = yy + 12;
  });
  // 廢氣與廢液：往下接到處理系統
  const ex = 370, tx = 440, ty = yf + 18, tw2 = 184;
  const exT = para(tx + 12, ty + 18, L('exhaust'), tw2 - 24, 11, INK, 'start', 700);
  const exP = para(tx + 12, ty + 22 + exT.height, L('wasteD'), tw2 - 24, 10, INK_2, 'start');
  const th = 16 + exT.height + exP.height;
  svg += `<path d="M${ex} ${y0 + 150} V${ty + 20} H${tx - 2}" fill="none" stroke="${MUTED}" stroke-width="2.4" stroke-dasharray="6 3"/>` + arrow(tx - 14, ty + 20, tx - 1, ty + 20, MUTED, 2.4)
    + `<rect x="${tx}" y="${ty}" width="${tw2}" height="${th}" rx="6" fill="${LIGHT}" stroke="${MUTED}"/>` + exT.svg + exP.svg;
  // 圖例：供應往上、廢氣與廢液往下
  const gy = Math.max(ly, ty + th + 16) + 4;
  svg += arrow(26, gy + 6, 26, gy - 8, INK_2, 2) + t(36, gy + 2, L('supply'), 10, INK_2, 'start', 600)
    + `<path d="M${100 + textW(L('supply'), 10)} ${gy - 8} v12" stroke="${MUTED}" stroke-width="2" stroke-dasharray="4 2"/>` + arrow(100 + textW(L('supply'), 10), gy, 100 + textW(L('supply'), 10), gy + 7, MUTED, 2) + t(110 + textW(L('supply'), 10), gy + 2, L('waste'), 10, INK_2, 'start', 600);
  return { svg, height: gy + 14 };
}

// ch01 工廠怎麼衡量表現：生產週期被三件事拉長——機台前排隊的 WIP、插隊的急件、為了急件不等湊滿就開機的批次式機台；
// 角落放正文的比喻「車越多，高速公路越塞」。技術審查修正：保留舊圖根節點「生產週期：投片到完成」；晶舟空位明顯但不畫成剛好一半；不標時間與片數
function cycleTime(spec, en, kit) {
  const { L, t, para, arrow, icon } = tools(spec, en, kit);
  const y0 = 12;
  let svg = t(16, y0 + 14, L('ct'), 13, TEAL, 'start', 800);
  const cd = para(16, y0 + 32, L('ctDef'), 360, 10.5, INK_2, 'start');
  svg += cd.svg;
  // 生產週期的時間條，虛線延長段表示被拉長
  const by = y0 + 40 + cd.height;
  svg += `<rect x="16" y="${by}" width="420" height="10" rx="5" fill="${TEAL_L}" stroke="${TEAL}"/><path d="M438 ${by + 5} H592" stroke="${RED}" stroke-width="3" stroke-dasharray="6 4"/>` + arrow(584, by + 5, 604, by + 5, RED, 3);
  // 情境：排隊、插隊、沒湊滿就開機
  const sy = by + 96, lane = sy + 30;
  svg += `<path d="M126 ${lane} H448" stroke="${LINE}" stroke-width="8" stroke-linecap="round"/>` + [132, 168, 204, 240, 276, 312, 348, 384].map(x => icon('foup', x, sy, 26, MUTED)).join('');
  svg += `<rect x="456" y="${sy - 18}" width="66" height="56" rx="5" fill="${LIGHT}" stroke="${INK_2}" stroke-width="1.4"/>` + icon('etch', 474, sy - 6, 30, INK_2);
  // 急件從隊伍後方插到最前面
  svg += `<path d="M140 ${sy - 4} Q280 ${sy - 58} 418 ${sy - 2}" fill="none" stroke="${RED}" stroke-width="1.6" stroke-dasharray="5 3"/>` + arrow(412, sy - 6, 420, sy, RED, 1.6)
    + icon('foup', 420, sy, 26, RED) + `<path d="M433 ${sy} v-14" stroke="${RED}" stroke-width="1.4"/><path d="M433 ${sy - 14} h10 l-3 4 l3 4 h-10" fill="${RED}"/>`;
  const hp = para(270, sy - 50, en ? `${L('hotA')}, ${L('hotB')}` : `${L('hotA')}，${L('hotB')}`, 330, 10.5, RED, 'middle', 700);
  svg += para(270, sy - 46 - hp.height + 13, en ? `${L('hotA')}, ${L('hotB')}` : `${L('hotA')}，${L('hotB')}`, 330, 10.5, RED, 'middle', 700).svg;
  svg += t(287, lane + 22, L('wipTerm'), 11, INK, 'middle', 800);
  const wp = para(287, lane + 37, L('wip'), 320, 10.5, INK, 'middle', 600);
  svg += wp.svg;
  // 批次式爐管：晶舟只放了急件，其餘空著，就亮燈開機
  const fx = 584, fb = sy + 34;
  svg += `<path d="M${fx - 30} ${fb} V${fb - 70} a30 16 0 0 1 60 0 V${fb}" fill="${AMBER_XL}" stroke="${AMBER}" stroke-width="1.4"/><path d="M${fx - 22} ${fb - 4} V${fb - 74} M${fx + 22} ${fb - 4} V${fb - 74}" stroke="${INK_2}" stroke-width="1.4"/>`
    + Array.from({ length: 11 }, (_, k) => { const y = fb - 72 + k * 6; return k < 3 ? `<rect x="${fx - 22}" y="${y}" width="44" height="2.2" fill="#fee2e2" stroke="${RED}" stroke-width=".6"/>` : `<path d="M${fx - 22} ${y + 1} h4 M${fx + 22} ${y + 1} h-4" stroke="${INK_2}" stroke-width=".8"/>`; }).join('')
    + `<path d="M${fx - 36} ${fb} h72" stroke="${INK_2}" stroke-width="1.6"/><circle cx="${fx + 22}" cy="${fb - 96}" r="5" fill="#4ade80" stroke="${GREEN}"/>`
    + t(fx - 24, fb - 92, L('hot'), 9.5, RED, 'end', 700) + `<path d="M${fx - 22} ${fb - 95} L${fx - 16} ${fb - 72}" stroke="${MUTED}" stroke-dasharray="2 2"/>`;
  const bp = para(fx + 30, fb + 18, L('batch'), 150, 10, INK, 'end', 600);
  svg += bp.svg + t(fx + 30, fb + 18 + bp.height, L('waste'), 10.5, RED, 'end', 700);
  // 角落：高速公路的比喻
  const hy = sy - 4;
  svg += `<rect x="16" y="${hy}" width="96" height="22" rx="3" fill="#cbd5e1"/><path d="M16 ${hy + 11} H112" stroke="#ffffff" stroke-dasharray="6 4"/>`
    + [[20, 3], [38, 3], [56, 3], [74, 3], [26, 13], [46, 13], [66, 13], [88, 13]].map(([x, d]) => `<rect x="${x}" y="${hy + d}" width="12" height="6" rx="1.5" fill="${INK_2}"/>`).join('');
  svg += para(64, hy + 38, L('highway'), 116, 10, MUTED, 'middle', 600).svg;
  const bottom = Math.max(lane + 37 + wp.height, fb + 18 + bp.height + 14, hy + 38 + para(0, 0, L('highway'), 116, 10).height);
  return { svg, height: bottom + 8 };
}

export const PICTORIALS = { cleanroom, toolTypes, fabRoles, facilities, cycleTime };
export { cleanroom, toolTypes, fabRoles, facilities, cycleTime };
