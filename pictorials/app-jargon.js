// app-jargon 的段落實物示意圖繪製函式（自 pictorials.js 依章拆出，函式內容未改）；共用配色與工具在 pictorials/shared.js。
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
  PINK_L,
  RED,
  LIGHT,
  tools,
  GREEN,
  card,
  tick,
  glyph,
  flag,
  knob,
  midY
} from './shared.js';
import { box, shape, dot, line, go, oval, good, axes, disc, foup, wafer as scWafer, SLATE, WARM } from './scenes.js';

// 把一組圖形移到指定位置
const put = (x, y, svg, s = 1) => `<g transform="translate(${+x.toFixed(1)} ${+y.toFixed(1)})${s === 1 ? '' : ` scale(${s})`}">${svg}</g>`;
// 壞晶粒、壞晶圓的紅：和銅的橘色分開
const DEFECT = ['#ef8f82', '#9a3412'];
// 腔體剖面：外殼、上蓋、下電極與晶圓；lift 是上蓋打開的高度，inside 畫在腔內
const cavity = (x, y, w, h, { lift = 0, inside = '', wafer: m = 'si', tint = '#ffffff' } = {}) => box('steel', x, y + 5, w, h - 5, 3) + box([tint, SLATE], x + 5, y + 5, w - 10, h - 11, 1, 1)
  + box('dark', x + w / 2 - 4, y + h - 13, 8, 8, 0, 1) + box('dark', x + w * 0.24, y + h - 16, w * 0.52, 4, 1, 1) + (m ? box(m, x + w * 0.27, y + h - 19, w * 0.46, 3, 0, 0.9) : '') + inside + box('dark', x - 2, y - lift, w + 4, 6, 1.5, 1);
// 機台燈塔：由上而下紅、黃、綠，只亮一盞
const lampTower = (x, y, on, s = 1) => put(x, y, line('M5 27V34', SLATE, 2) + [['#f87171', RED], ['#fde047', AMBER], ['#4ade80', GREEN]].map(([f, c], i) => box([i === on ? f : '#f1f5f9', i === on ? c : '#94a3b8'], 0, i * 9, 10, 9, 1.5, 1.2)).join(''), s);
// 沙漏：left 是上半剩下的沙量 0–1
const hourglass = (x, y, s, left) => put(x, y, line('M0 0H20M0 32H20', SLATE, 2.4) + shape(['#ffffff', AMBER], 'M2 1H18C18 9 11 12 11 16C11 20 18 23 18 31H2C2 23 9 20 9 16C9 12 2 9 2 1Z')
  + shape(['#f59e0b', null], `M${10 - 6 * left} ${12 - 8 * left}H${10 + 6 * left}L10 14.5Z`) + shape(['#f59e0b', null], `M3.4 30C4 ${28 - 5 * (1 - left)} 7 ${25 - 4 * (1 - left)} 10 ${24 - 4 * (1 - left)}C13 ${25 - 4 * (1 - left)} 16 ${28 - 5 * (1 - left)} 16.6 30Z`) + line('M10 14V24', '#b45309', 1), s);
// 曝光機：光源、鏡組與晶圓台；on 是被指定的那一台
const miniScanner = (x, y, on) => box(on ? ['#f0fdfa', TEAL] : ['#f8fafc', '#94a3b8'], x, y, 62, 56, 4, on ? 2 : 1.2) + box(on ? 'dark' : ['#cbd5e1', '#94a3b8'], x + 16, y + 7, 30, 5, 1, 1) + shape([on ? '#dbeafe' : '#eef2f7', null], `M${x + 18} ${y + 12}H${x + 44}L${x + 36} ${y + 28}H${x + 26}Z`) + oval(on ? 'glass' : ['#f1f5f9', '#94a3b8'], x + 31, y + 28, 11, 3.4, 1)
  + shape([on ? '#dbeafe' : '#eef2f7', null], `M${x + 24} ${y + 31}H${x + 38}L${x + 33} ${y + 42}H${x + 29}Z`) + box(on ? 'si' : ['#e2e8f0', '#94a3b8'], x + 13, y + 42, 36, 4, 0, 1) + box(on ? 'steel' : ['#f1f5f9', '#94a3b8'], x + 8, y + 46, 46, 5, 1, 1);
// 腔壁鍍上的保護膜
const VIOLET_L = '#c4b5fd';
// 穿無塵衣的人：x 是中心、y 是腳底；arm 是手的位置（相對於 x、y），手上的東西另外畫
const worker = (x, y, arm, band = TEAL) => {
  const limb = (d, w) => `<path d="${d}" fill="none" stroke="${SLATE}" stroke-width="${w + 2.6}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#ffffff" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  return limb(`M${x - 5} ${y - 28}V${y - 6}`, 7.5) + limb(`M${x + 5} ${y - 28}V${y - 6}`, 7.5) + box('dark', x - 12, y - 5, 11, 5, 2, 1) + box('dark', x + 1, y - 5, 11, 5, 2, 1)
    + shape(['#ffffff', SLATE], `M${x - 11} ${y - 26}V${y - 48}q0 -5 5 -5h12q5 0 5 5V${y - 26}Z`, 1.4) + box([band, null], x - 10.3, y - 36, 20.6, 4)
    + `<path d="M${x - 9} ${y - 55}V${y - 64}a9 9 0 0 1 18 0V${y - 55}q-9 5 -18 0Z" fill="#ffffff" stroke="${SLATE}" stroke-width="1.4"/>` + box(['#fde8d3', SLATE], x - 6, y - 66, 12, 5.4, 2, 1) + box(['#e2e8f0', null], x - 5.5, y - 59.6, 11, 4.6, 1)
    + arm.map(([ex, ey, hx, hy]) => limb(`M${x + Math.sign(hx || 1) * 9} ${y - 47}L${x + ex} ${y + ey}L${x + hx} ${y + hy}`, 5)).join('');
};

// 附錄 行話：晶圓與批次。上排是一個 Lot 從投片到 Fab Out：鋸齒屋頂的外框是晶圓廠，空白晶圓由左邊送進、做完的由右邊離開；
// 下排是站點前排隊的 WIP 與插隊的 Hot Lot，右下是三種特別的晶圓
function lotJourney(spec, en, kit) {
  const { L, t, para, breakAt } = tools(spec, en, kit);
  const cy = 122, fl = 220, bx = 94, bw = 448;
  const name = (x, y, k, c = INK, a = 'middle') => t(x, y, L(k), 12, c, a, 700);
  // 廠房：鋸齒屋頂只畫外框，裡面才是主角
  let svg = `<path d="M${bx} ${fl}V34${Array.from({ length: 8 }, () => `l${bw / 8} -18v18`).join('')}V${fl}Z" fill="${LIGHT}" stroke="${MUTED}" stroke-width="1.5" stroke-linejoin="round"/><path d="M16 ${fl}H624" stroke="${INK_2}" stroke-width="1.6"/>`;
  // 投片：空白晶圓送進廠
  svg += [2, 1, 0].map(i => disc(50, cy - 10 + i * 10, 25, 'si', 3)).join('') + go(80, cy, 104, cy) + breakAt(50, cy + 44, L('start'), '（', 78, 12, INK, 'middle', 700).svg;
  svg += foup(108, cy - 29, 1.35) + name(135, cy + 44, 'lot', TEAL) + para(135, cy + 60, L('lotDef'), 80, 11).svg;
  // Split：三組晶圓進三個腔體，旋鈕角度不同就是條件不同
  const groups = [[TEAL_L, TEAL, -70], [BLUE_L, BLUE, 0], [AMBER_L, AMBER, 70]];
  svg += groups.map(([f, c, deg], i) => {
    const gy = cy + (i - 1) * 46, m = [f, c];
    return line(`M166 ${cy}C182 ${cy} 180 ${gy} 194 ${gy}`, c, 1.8) + disc(211, gy - 2, 15, m, 3) + go(229, gy, 243, gy, c, 1.6) + cavity(246, gy - 18, 46, 36, { wafer: m }) + knob(307, gy, 9, deg, c) + line(`M320 ${gy}C336 ${gy} 332 ${cy} 346 ${cy}`, c, 1.8);
  }).join('');
  svg += name(246, 50, 'split') + go(344, cy, 354, cy) + foup(357, cy - 24, 1.1) + name(379, cy + 44, 'merge') + go(406, cy, 424, cy);
  // Bank：停在下一站門口的架上等待
  svg += foup(430, cy - 24, 1.1) + box('steel', 426, cy + 20, 52, 5, 1) + line(`M432 ${cy + 25}V${fl}M472 ${cy + 25}V${fl}`, SLATE, 2) + line(`M448 ${cy - 48}v13M456 ${cy - 48}v13`, AMBER, 4) + name(488, cy + 44, 'bank', INK, 'start');
  svg += go(482, cy, 562, cy) + scWafer(592, cy, 25, 8) + name(592, cy + 44, 'fabOut');
  // 下左：站點前排隊的 WIP，Hot Lot 走上面的車道先進機台；機台上的計數牌是 Move
  const ry = fl + 92, y1 = fl + 14;
  svg += card(16, y1, 336, 124, '#ffffff', LINE) + `<path d="M28 ${ry - 24}H246M28 ${ry + 14}H246" stroke="#e2e8f0" stroke-width="7" stroke-linecap="round"/>`;
  svg += [30, 72, 114, 156].map(x => foup(x, ry - 17, 0.8)).join('') + name(108, ry + 34, 'wip', INK_2);
  svg += foup(140, ry - 55, 0.8, [ '#fee2e2', RED ]) + line(`M112 ${ry - 46}H132M104 ${ry - 38}H132`, RED, 1.8) + go(180, ry - 40, 244, ry - 40, RED, 2.6) + name(96, ry - 38, 'hot', RED, 'end');
  svg += box('steel', 250, ry - 34, 90, 56, 3) + cavity(262, ry - 26, 44, 38) + lampTower(324, ry - 24, 2) + box('dark', 262, ry - 66, 66, 24, 3) + line(`M295 ${ry - 42}v8`, SLATE, 3) + line([0, 1, 2, 3].map(k => `M${274 + k * 7} ${ry - 60}v12`).join('') + `M270 ${ry - 50}l33 -8M312 ${ry - 60}v12M319 ${ry - 60}v12`, '#ffffff', 1.8) + name(254, ry - 50, 'move', INK, 'end');
  // 下右：三種特別的晶圓
  const cx = i => 407 + i * 86, top = y1 + 14;
  svg += card(362, y1, 262, 124, '#ffffff', LINE);
  // 控片：放在膜厚量測頭下面
  svg += disc(cx(0), top + 62, 32, ['#ccfbf1', TEAL], 4) + shape('dark', `M${cx(0) - 11} ${top}h22v14l-6 8h-10l-6 -8z`) + line(`M${cx(0)} ${top + 24}V${top + 60}`, BLUE, 2.4) + dot([BLUE, null], cx(0), top + 61, 2.6);
  // 擋片：補滿爐管晶舟上下的空槽，中間才是產品
  const bxd = cx(1);
  svg += line(`M${bxd - 30} ${top}V${top + 80}M${bxd + 30} ${top}V${top + 80}`, SLATE, 3) + box('steel', bxd - 34, top + 78, 68, 5, 1) + Array.from({ length: 8 }, (_, i) => box(i < 2 || i > 5 ? ['#94a3b8', '#334155'] : 'die', bxd - 27, top + 4 + i * 9, 54, 4.6, 1, 1)).join('');
  // 破片：機械手臂取片時，牙叉上的晶圓裂成兩半，一半滑出牙叉前端，碎屑往下掉
  const bk = cx(2), rim = 'L1 40L7 36.5L2 33.5Z', half = (d, k) => shape(['#94a3b8', '#475569'], d, 1.2).replace('<path', '<path transform="translate(0 2.6)"') + shape(k, d, 1.2);
  svg += put(bk, top, box('steel', -45, 70, 26, 11, 2) + box('steel', -38, 47, 12, 23, 1) + box('steel', -40, 40, 32, 8, 4) + shape(['#cbd5e1', '#475569'], 'M-14 41H20L16 47H-14Z') + box('dark', -14, 47, 31, 3, 0, 0.8)
    + half(`M8 29.7A25 7.5 0 1 0 4 44.4${rim}`, 'si') + `<g transform="translate(8 1) rotate(26 20 46)">${half('M10 30A25 7.5 0 0 1 9 44.2L6 40L12 36.5L7 33.5Z', 'si')}</g>`
    + shape('si', 'M19 62l6 -3 2 5z') + shape('si', 'M28 74l5 -5 3 6z') + line('M22 53v3M31 63v3', SLATE, 1.4) + line('M7 25l-3 -8M12 24l1 -9M17 26l6 -7', RED, 1.8));
  svg += [['monitor', INK], ['dummy', INK], ['broken', RED]].map(([k, c], i) => t(cx(i), y1 + 112, L(k), en ? 11 : 12, c, 'middle', 700)).join('');
  return { svg, height: y1 + 134 };
}

// 附錄 行話：機台。左邊是機台俯視圖，行話標在它所指的位置；右邊是停機保養到復機的順序，復機後燈塔回到綠燈；
// 下方綁機：晶圓盒以鎖鏈連到數台曝光機中指定的一台。Load Port 畫在機台外面的前緣（正文：機台前方放晶圓盒的平台）
function toolJargon(spec, en, kit) {
  const { L, t, para } = tools(spec, en, kit);
  const tx = 24, ty = 72, tw = 250, th = 162;
  let svg = `<rect x="${tx}" y="${ty}" width="${tw}" height="${th}" rx="6" fill="${LIGHT}" stroke="${INK_2}" stroke-width="1.6"/>`;
  // A、B 兩個腔體；手臂正把一片晶圓送進 B
  const ch = (x, hi) => box(hi ? [TEAL_L, TEAL] : ['#ffffff', SLATE], x, ty + 12, 78, 62, 6, hi ? 2 : 1.4) + dot(hi ? ['#5eead4', TEAL] : ['#e2e8f0', '#94a3b8'], x + (hi ? 33 : 45), ty + 45, 20, 1.2);
  svg += ch(tx + 24, false) + ch(tx + 148, true);
  const rx = tx + 125, ry = ty + 114;
  svg += shape(['#ffffff', SLATE], `M${rx - 22} ${ry - 38}h44l22 22v32l-22 22h-44l-22 -22v-32z`);
  svg += `<path d="M${rx} ${ry}l26 14l20 -40" fill="none" stroke="${SLATE}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/><path d="M${rx} ${ry}l26 14l20 -40" fill="none" stroke="#e2e8f0" stroke-width="5.6" stroke-linejoin="round" stroke-linecap="round"/>` + dot('steel', rx, ry, 9, 1.6) + dot('steel', rx + 26, ry + 14, 4.4, 1.4) + dot('si', rx + 53, ry - 44, 19, 1.6);
  svg += t(tx + 37, ty + 31, 'A', 14, INK_2, 'middle', 800) + t(tx + 213, ty + 31, 'B', 14, '#115e59', 'middle', 800);
  // Chamber：括線同時指到 A 與 B
  svg += t(tx + 125, 50, L('chamber'), 12, INK, 'middle', 700) + line(`M${tx + 63} ${ty - 3}V60H${tx + 187}V${ty - 3}`, INK_2, 1.4);
  svg += t(tx, 26, L('bQuote'), 12, '#115e59', 'start', 700);
  // Load Port：機台前緣外的平台，晶圓盒的開口朝向機台
  const ly = ty + th;
  svg += box('steel', rx - 62, ly, 124, 40, 2) + shape('steel', `M${rx - 23} ${ly - 1}V${ly + 34}q0 4 4 4h38q4 0 4 -4V${ly - 1}h-5v31h-36v-31z`) + dot('si', rx, ly + 14, 15, 1.3) + go(rx, ly - 6, rx, ly - 22, TEAL, 1.8);
  svg += t(rx, ly + 56, L('loadPort'), 12, INK, 'middle', 700);
  // 燈塔與控制面板掛在機台側面
  const lx = tx + tw + 8;
  svg += line(`M${tx + tw} ${ty + 58}h17v-10`, SLATE, 2.4) + [['#f87171', RED], ['#fde047', AMBER], ['#4ade80', GREEN]].map(([f, c], i) => box([f, c], lx, ty - 6 + i * 18, 18, 18, 2)).join('');
  const [down, alias] = L('down').split('（'); // 中文第二行的左括號往外凸，兩行的 Down 對齊，手機切段也放得下
  svg += t(lx + 25, ty + (alias ? -8 : 7), down, 12, RED, 'start', 700) + (alias ? t(lx + 19, ty + 7, `（${alias}`, 11, RED, 'start', 700) : '') + t(lx + 25, ty + 25, L('idle'), 12, AMBER, 'start', 700);
  svg += box('dark', lx - 4, ty + 88, 40, 50, 3) + box(['#ffffff', null], lx, ty + 92, 32, 42, 1) + [0, 1, 2].map(i => line(`M${lx + 5} ${ty + 101 + i * 12}h22`, '#94a3b8', 2) + dot([PINK, null], lx + [12, 22, 9][i], ty + 101 + i * 12, 3.4)).join('') + t(lx + 42, ty + 117, L('recipe'), 12, PINK, 'start', 700);
  // 右側：保養到復機四步，每步看得到腔體的狀態
  const px = 414, pw = 210, sh = 62, sg = 12, sy = i => 12 + i * (sh + sg);
  const pics = [
    cavity(8, 22, 58, 34, { lift: 17, wafer: null }) + line('M58 4L42 25', SLATE, 5.4) + line('M58 4L42 25', '#e2e8f0', 2.6) + line('M61 7a6 6 0 1 1 -2 -8', SLATE, 3),
    cavity(8, 10, 58, 46, { wafer: ['#94a3b8', '#334155'], inside: line('M15.5 18V46M58.5 18V46M17 17.5H57', VIOLET_L, 4) + [25, 37, 49].map((x, i) => dot([VIOLET_L, '#6d28d9'], x, 25 + (i % 2) * 5, 2, 0.8)).join('') }),
    box(['#ffffff', '#94a3b8'], 8, 8, 58, 46, 2) + line('M12 18H62M12 44H62', RED, 1.4, '4 2.4') + line('M14 34L22 28L30 36L38 27L46 33L58 29', BLUE, 1.8) + [[14, 34], [22, 28], [30, 36], [38, 27], [46, 33], [58, 29]].map(([x, y]) => dot([BLUE, null], x, y, 2.4)).join('') + good(62, 9, 7),
    box('steel', 6, 22, 60, 34, 3) + box(['#ccfbf1', TEAL], 13, 28, 28, 16, 2) + box('si', 17, 38, 20, 3, 0, 0.8) + lampTower(50, 1, 2, 0.8)
  ];
  ['pm', 'seasoning', 'qual', 'backUp'].forEach((k, i) => {
    const y = sy(i), last = i === 3;
    svg += card(px, y, pw, sh, last ? '#f0fdf4' : '#ffffff', last ? GREEN : LINE) + put(px + 6, y + 1, pics[i]) + (i ? go(px + 40, y - sg + 1, px + 40, y - 1, TEAL, 1.6) : '');
    svg += t(px + 82, y + (k === 'pm' ? 22 : 36), L(k), 12.5, last ? GREEN : INK, 'start', 700);
    if (k === 'pm') svg += para(px + 82, y + 39, L('pmDef'), 128, 11, INK_2, 'start').svg;
  });
  // 復機後燈塔回到綠燈
  const gy = ty + 39;
  svg += `<g class="wide-only">${line(`M${px} ${sy(3) + sh / 2}H${px - 16}V${gy}H${lx + 32}`, GREEN, 1.6, '5 3')}${go(lx + 34, gy, lx + 21, gy, GREEN, 1.6)}</g>`;
  // 下方：綁機。晶圓盒、鎖鏈與三台曝光機合起來不超過 344 寬，手機同一段，說明緊接在下一段
  const dy = 318;
  svg += `<path d="M16 ${dy - 12}H624" stroke="${LINE}"/>` + foup(48, dy + 6, 1.15) + Array.from({ length: 7 }, (_, i) => (i === 3 ? '' : `<ellipse cx="${108 + i * 13}" cy="${dy + 30}" rx="8.6" ry="4.6" fill="none" stroke="${SLATE}" stroke-width="2.2"/>`)).join('');
  svg += line(`M140 ${dy + 26}v-7a7 7 0 0 1 14 0v7`, SLATE, 2.6) + box([AMBER_L, AMBER], 135, dy + 25, 24, 18, 3, 1.4) + dot([AMBER, null], 147, dy + 32, 2.4) + line(`M147 ${dy + 33}v5`, AMBER, 1.8);
  svg += [0, 1, 2].map(i => miniScanner(197 + i * 65, dy + 2, i === 0)).join('');
  svg += t(414, dy + 22, L('dedication'), 12.5, INK, 'start', 700) + para(414, dy + 39, L('dedDef'), 180, 11, INK_2, 'start').svg;
  return { svg, height: dy + 72 };
}

// 附錄 行話：系統與流程。上帶是系統的紀錄、下帶是同一時刻實際的晶圓，用直的虛線把兩邊對起來；出站後經過 Q-Time，等到下一站進站。
// Hold 畫成主流程上方的獨立狀態，可由多處進入，Release 接回下一站的進站；帳實不符畫在右側獨立的插圖框。
// 機台與出站之間留一道空隙，手機從這裡切成上下兩列，每列都是系統在上、實際在下；Hold 在左列、Release 在右列，
// 進入 Hold 的紅線與回到進站的綠線各自留在同一列裡（右列的紅線接到小鎖頭，也是 Hold），只有跨過空隙的那一小段限橫排顯示（4.7.0）
function systemVsPhysical(spec, en, kit) {
  const { L, t, para, icon } = tools(spec, en, kit);
  const hy = 34, sy = 112, pt = 202, ph = 128, le = 486, X = { dispatch: 57, trackIn: 146, run: 213, trackOut: 308, next: 434 }, port = 291; // port 是出站時晶圓盒的位置
  const node = (x, k, w) => `<rect x="${x - w / 2}" y="${sy - 17}" width="${w}" height="34" rx="17" fill="#ffffff" stroke="${BLUE}" stroke-width="1.5"/>` + para(x, sy + 4 - (para(0, 0, L(k), w - 8, 11).height - 14.3) / 2, L(k), w - 8, 11, INK, 'middle', 700).svg;
  let svg = `<rect x="16" y="${sy - 40}" width="${le - 16}" height="66" rx="8" fill="${BLUE_XL}" stroke="${BLUE}" stroke-opacity=".5"/><rect x="16" y="${pt}" width="${le - 16}" height="${ph}" rx="8" fill="${TEAL_XL}" stroke="${TEAL}" stroke-opacity=".5"/>`;
  svg += t(67, sy - 26, L('system'), 12, BLUE, 'start', 800) + t(26, pt + ph - 9, L('physical'), 12, '#115e59', 'start', 800);
  // 兩帶之間的對應線
  svg += [[X.dispatch, 54], [X.trackIn, 42], [port, 42], [X.next, 42]].map(([x, d]) => line(`M${x} ${sy + 18}V${pt + d}`, MUTED, 1.3, '3 3')).join('');
  svg += node(X.dispatch, 'dispatch', 76) + go(96, sy, 107, sy, BLUE) + node(X.trackIn, 'trackIn', 78) + `<g class="wide-only">${go(186, sy, 267, sy, BLUE)}</g>` + node(X.trackOut, 'trackOut', 80) + line(`M349 ${sy}H360`, BLUE, 1.8) + hourglass(361, sy - 15, 0.94, 0.35) + go(381, sy, 393, sy, BLUE) + node(X.next, 'trackIn', 80);
  // Q-Time：出站到下一站進站之間的寬度
  const qy = sy + 38;
  svg += go(363, qy, port + 3, qy, AMBER, 1.5) + go(363, qy, X.next - 3, qy, AMBER, 1.5);
  svg += t(363, qy + 15, L('qtime'), 12, AMBER, 'middle', 700) + para(363, qy + 29, L('qtimeDef'), 130, 11, AMBER, 'middle').svg;
  // 實際狀況：排隊的晶圓盒 → 盒子放上機台 → 晶圓在腔內 → 回到盒子 → 天車送往下一台
  const fy = pt + 92;
  svg += line(`M24 ${fy}H478`, SLATE, 1.6) + foup(24, fy - 32, 0.8) + foup(60, fy - 32, 0.8);
  svg += box('steel', 168, fy - 64, 90, 64, 3) + cavity(182, fy - 42, 62, 38, { tint: '#ede9fe' }) + para(X.run, fy - 49, L('run'), 92, 11.5, INK, 'middle', 700).svg;
  svg += [125, 270].map(x => box('steel', x, fy - 14, 42, 14, 1) + foup(x + 4, fy - 46, 0.85)).join('') + go(157, fy - 22, 181, fy - 22, TEAL, 1.6) + `<g class="wide-only">${line(`M245 ${fy - 22}H267`, TEAL, 1.6)}</g>` + go(266, fy - 22, 280, fy - 22, TEAL, 1.6);
  svg += line(`M316 ${pt + 14}H424`, SLATE, 3) + box('dark', 356, pt + 15, 18, 7, 1) + line(`M360 ${pt + 22}v5M370 ${pt + 22}v5`, SLATE, 1.6) + foup(349, pt + 25, 0.8) + go(386, pt + 42, 406, pt + 42, TEAL, 1.8);
  svg += box('steel', 412, fy - 14, 42, 14, 1) + foup(416, fy - 46, 0.85) + shape('steel', `M478 ${fy - 64}H460q-3 0 -3 3V${fy}H478`);
  // Hold：從流程各處都可能進入；Release 接回下一站的進站
  const hx = 213, top = sy - 48;
  svg += [X.dispatch, X.trackIn, X.trackOut, 370].map((x, i) => line(`M${x} ${sy - (i === 3 ? 17 : 18)}V${top + 3}`, RED, 1.3, '3 3')).join('') + line(`M${X.dispatch} ${top + 3}H${hx}M370 ${top + 3}H286`, RED, 1.3, '3 3') + dot(['#fff1f2', RED], 276, top + 3, 9, 1.3) + icon('lock', 270, top - 3, 12, RED) + go(hx, top + 3, hx, hy + 17, RED, 1.5)
    + `<g class="wide-only">${line(`M268 ${top + 3}H${hx}`, RED, 1.3, '3 3') + line(`M${hx + 48} ${hy}h8`, SLATE, 1.5)}</g>`;
  svg += `<rect x="${hx - 46}" y="${hy - 17}" width="92" height="33" rx="6" fill="#fff1f2" stroke="${RED}" stroke-width="1.4"/>` + icon('lock', hx - 37, hy - 10, 20, RED) + t(hx - 11, hy + 4.5, L('hold'), 12.5, RED, 'start', 800)
    + go(hx + 55, hy, hx + 72, hy, SLATE, 1.5) + `<rect x="${hx + 74}" y="${hy - 17}" width="100" height="33" rx="6" fill="#f0fdf4" stroke="${GREEN}" stroke-width="1.4"/>` + icon('check', hx + 82, hy - 10, 20, GREEN) + t(hx + 107, hy + 4.5, L('release'), 12.5, GREEN, 'start', 800);
  const hd = para(0, 0, L('holdDef'), 150, 11);
  svg += para(hx - 54, hy + 4 - (hd.height - 14.3) / 2, L('holdDef'), 150, 11, INK_2, 'end').svg + line(`M${hx + 175} ${hy}H${X.next}V${sy - 28}`, GREEN, 1.5, '4 3') + go(X.next, sy - 29, X.next, sy - 18, GREEN, 1.6);
  // 帳實不符：系統顯示已出站，晶圓卻還在機台裡，門口的盒子是空的
  const mx = 560, mt = para(0, 0, L('mismatch'), 116, 12, RED, 'middle', 800), ex = para(mx, pt + 88, L('mismatchEx'), 116, 11, RED, 'middle', 600), mb = pt + ph;
  svg += `<rect x="496" y="16" width="128" height="${mb - 16}" rx="8" fill="#ffffff" stroke="${RED}" stroke-opacity=".6" stroke-width="1.4"/>` + para(mx, 40 - (mt.height - 15.6) / 2, L('mismatch'), 116, 12, RED, 'middle', 800).svg;
  svg += box('dark', mx - 56, 56, 112, 56, 4) + box(['#ffffff', null], mx - 51, 61, 102, 46, 1) + para(mx, en ? 80 : 75, L('trackOut'), 98, 11, BLUE, 'middle', 700).svg + tick(mx, 99, 0.9) + shape('dark', `M${mx - 7} 112h14l4 9h-22z`);
  svg += line(`M${mx - 9} 138h18M${mx - 9} 146h18M${mx + 6} 132l-12 20`, RED, 2.2);
  svg += box('steel', mx - 56, 164, 74, 62, 3) + cavity(mx - 48, 176, 58, 42, { wafer: null, tint: '#fff1f2' }) + disc(mx - 19, 199, 17, DEFECT, 3) + box('steel', mx + 20, 212, 36, 14, 1) + line(`M${mx + 32} 180h12M${mx + 34} 180v4M${mx + 42} 180v4`, SLATE, 1.8) + box('steel', mx + 24, 184, 28, 28, 3) + box(['#ffffff', '#94a3b8'], mx + 28, 189, 20, 18, 1, 1);
  return { svg: svg + put(0, 254 - (pt + 88), ex.svg), height: Math.max(mb, 254 + ex.height) + 10 };
}

// 附錄 行話：品質與異常。同一張管制圖上，虛線的管制界限在內、實線的規格在外：落在兩者之間是 OOC，照 OCAP 處理；
// 超出規格才是 OOS，開 MRB 決定重工、特採放行或報廢。下排：突然跳高的趨勢是 Excursion；Map 是整片晶圓圖，刮痕與微粒是圖上的圖樣
function oocOos(spec, en, kit) {
  const { L, t, para } = tools(spec, en, kit);
  const x0 = 112, x1 = 314, U = [64, 92], D = [172, 144], mid = 118;
  // 兩條界線之間淡橘色的帶子就是 OOC 的範圍
  let svg = card(16, 12, 608, 200) + `<rect x="${x0}" y="${U[0]}" width="${x1 - x0}" height="${U[1] - U[0]}" fill="#fff7ed"/><rect x="${x0}" y="${D[1]}" width="${x1 - x0}" height="${D[0] - D[1]}" fill="#fff7ed"/>`;
  svg += line(`M${x0} ${mid}H${x1}`, TEAL, 1) + line(`M${x0} ${U[0]}H${x1}M${x0} ${D[0]}H${x1}`, INK_2, 2.2) + line(`M${x0} ${U[1]}H${x1}M${x0} ${D[1]}H${x1}`, AMBER, 1.8, '6 4');
  svg += t(x0 - 6, U[0] + 4, L('spec'), 12, INK_2, 'end', 700) + t(x0 - 6, U[1] + 4, L('cl'), 12, AMBER, 'end', 700);
  const pts = [[112, 112], [130, 124], [148, 108], [166, 128], [184, 116], [202, 126], [220, 158], [238, 122], [256, 110], [276, 40]].map(([x, y]) => [x + 11, y]);
  svg += line(pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(''), '#94a3b8', 1.4) + pts.map(([x, y], i) => ([6, 9].includes(i) ? '' : dot([TEAL, null], x, y, 3.4))).join('') + dot(['#f59e0b', AMBER], 231, 158, 5, 1.4) + dot(DEFECT, 287, 40, 5.4, 1.6);
  // 右邊兩列：離開的程度不同，處置也不同
  svg += go(295, 40, 327, 40, RED, 1.8) + go(239, 158, 327, 158, AMBER, 1.8);
  svg += t(332, 45, L('oos'), 15, RED, 'start', 800) + para(332, 62, L('oosDef'), 98, 11, INK_2, 'start').svg + t(332, 163, L('ooc'), 15, AMBER, 'start', 800) + para(332, 180, L('oocDef'), 98, 11, INK_2, 'start').svg;
  // MRB：跨部門的人圍著桌子決定；三個出口各畫結果
  const mx = 458, my = 60;
  svg += go(376, 40, 425, 44, RED, 1.8) + [-90, -30, 30, 90, 150, 210].map(a => dot(['#ffffff', SLATE], mx + 28 * Math.cos(a * Math.PI / 180), my + 28 * Math.sin(a * Math.PI / 180), 6, 1.4)).join('') + dot([PINK_L, PINK], mx, my, 21, 1.6) + t(mx, my + 4.4, L('mrb'), 12, PINK, 'middle', 800);
  const exits = [['rework', BLUE, 32], ['concession', GREEN, 68], ['scrap', RED, 104]];
  const art = [
    box('si', 0, 16, 26, 5) + box('res', 3, 10, 20, 5, 0, 1) + line('M5 6a9 7 0 0 1 16 -1', BLUE, 1.8) + shape([BLUE, null], 'M23 8l-5 -3l5 -4z'),
    box(['#ffffff', SLATE], 3, 0, 20, 24, 2) + line('M7 6h12M7 10h8', '#94a3b8', 1.6) + line('M8 17l4 4l8 -9', GREEN, 2.4),
    shape('steel', 'M4 9H22L20 24H6Z') + shape(DEFECT, 'M7 8A8 6 0 0 1 14 1L12 5L15 8Z', 1) + shape(DEFECT, 'M17 2A8 6 0 0 1 21 8H17L15 5Z', 1)
  ];
  svg += exits.map(([k, c, y], i) => { const p = para(0, 0, L(k), 74, 12, c, 'start', 700); return go(mx + 36, my + (y - 68) * 0.3 + 2, 511, y, c, 1.6) + put(515, y - 12, art[i]) + para(547, y + 4 - (p.height - 15.6) / 2, L(k), 74, 12, c, 'start', 700).svg; }).join('');
  // OCAP：照著流程圖一步步處理
  svg += go(378, 158, 452, 158, AMBER, 1.8) + card(456, 142, 156, 56, AMBER_XL, AMBER, 6) + put(464, 149, box(['#ffffff', AMBER], 0, 15, 12, 12, 2) + line('M12 21h7M31 21h3M19 21l6 -6l6 6l-6 6zM25 15V7h9M25 27v8h9', AMBER, 1.4) + [2, 16, 30].map(y => box(['#ffffff', AMBER], 34, y, 11, 10, 2)).join('')) + para(516, 174 - (para(0, 0, L('ocap'), 92, 12).height - 15.6) / 2, L('ocap'), 92, 12, AMBER, 'start', 700).svg;
  // 下排左：缺陷數原本平穩，突然跳高
  const y1 = 224, bh = 158;
  svg += card(16, y1, 290, bh) + card(316, y1, 308, bh) + axes(40, y1 + 20, 214, 88) + line(`M44 ${y1 + 92}l14 -4l14 5l14 -6l14 4l14 -3l14 5l14 -4l14 2l12 -3l10 -56l14 -8l12 5l12 -3`, WARM, 2.4) + `<path d="M176 ${y1 + 16}V${y1 + 108}" stroke="${RED}" stroke-dasharray="3 3"/>`;
  svg += t(40, y1 + 130, L('excursion'), 13.5, RED, 'start', 800) + para(40, y1 + 147, L('excDef'), 250, 11, INK_2, 'start').svg;
  // 下排右：整片晶圓圖
  const wx = 412, wy = y1 + 79;
  svg += scWafer(wx, wy, 68, 13) + line(`M${wx - 44} ${wy - 26}q34 8 62 46`, RED, 3) + [[26, -36], [40, -14], [-22, 34], [8, 44], [-40, 10], [30, 34], [6, -46]].map(([a, b]) => dot(DEFECT, wx + a, wy + b, 3.4, 1.2)).join('');
  svg += t(wx + 78, y1 + 30, L('map'), 13.5, INK, 'start', 800) + line(`M${wx + 70} ${y1 + 28}L${wx + 56} ${y1 + 38}`, MUTED, 1.2) + t(wx + 82, wy + 5, L('scratch'), 12, RED, 'start', 700) + line(`M${wx + 78} ${wy + 1}L${wx + 9} ${wy + 4}`, INK_2, 1.2) + t(wx + 82, wy + 50, L('particle'), 12, RED, 'start', 700) + line(`M${wx + 78} ${wy + 45}L${wx + 35} ${wy + 36}`, INK_2, 1.2);
  return { svg, height: y1 + bh + 10 };
}

// 附錄 行話：區域與人。上排是三個區域的房間：黃光區整間是黃光、爐管裡燒紅的晶舟、濕式清洗槽上滴水的晶圓架；
// 下排四種工程師各拿自己的工具，最右邊在門口換班。區域位置只是示意，不代表實際廠區配置
function areasPeople(spec, en, kit) {
  const { L, t, para, breakAt } = tools(spec, en, kit);
  const aw = 196, xs = [16, 222, 428], y0 = 12, rh = 122;
  const areas = [['photo', 'photoDef', AMBER, '#fef3a8'], ['furnace', 'furnaceDef', RED, '#f8fafc'], ['wet', 'wetDef', BLUE, '#f8fafc']];
  const rooms = [
    // 曝光機：兩側黃色燈管，光罩在上、鏡組在中、晶圓台在下，旁邊是塗佈顯影機
    [30, 122].map(x => box(['#fde047', AMBER], x, 6, 44, 6, 2)).join('') + box('steel', 18, 28, 92, 86, 4) + box(['#ffffff', SLATE], 27, 36, 74, 68, 2) + box('dark', 42, 42, 44, 5, 1) + shape(['#dbeafe', null], 'M45 47H83L73 64H55Z') + oval('glass', 64, 64, 17, 5) + shape(['#dbeafe', null], 'M52 68H76L68 86H60Z') + box('res', 42, 86, 44, 3, 0, 1) + box('si', 42, 89, 44, 5) + box('dark', 36, 94, 56, 5, 1)
      + box('steel', 118, 46, 60, 68, 3) + [54, 84].map(y => box(['#ffffff', SLATE], 125, y, 46, 23, 2) + disc(148, y + 14, 14, 'res', 2) + line(`M148 ${y + 1}v7`, SLATE, 2.6)).join(''),
    // 直立式爐管：石英管外是加熱線圈，晶舟上疊滿燒紅的晶圓
    box('steel', 34, 8, 86, 104, 4) + shape(['#fff7ed', SLATE], 'M52 106V34q0 -18 25 -18t25 18V106Z') + [28, 42, 56, 70, 84].flatMap(y => [dot('hot', 43, y, 4.2), dot('hot', 111, y, 4.2)]).join('') + line('M60 38V102M94 38V102', SLATE, 2.2) + Array.from({ length: 10 }, (_, i) => box(['#fb923c', '#9a3412'], 62, 40 + i * 6, 30, 3.2, 1, 0.9)).join('') + box('dark', 56, 102, 42, 6, 1)
      + foup(136, 28, 1) + foup(136, 75, 1) + line('M130 68H182M130 114H182', SLATE, 2),
    // 濕式清洗台：晶圓架由手臂吊起，還在滴水
    line('M14 10H182', SLATE, 3.4) + box('dark', 82, 11, 28, 7, 1) + line('M88 18V30M104 18V30', SLATE, 2.4) + shape(['#ffffff', SLATE], 'M76 30H116V34L112 56H80L76 34Z') + [83, 88, 93, 98, 103, 108].map(x => box('si', x, 26, 2.6, 28, 1, 0.8)).join('') + [[82, 62], [96, 66], [109, 61]].map(([x, y]) => shape('water', `M${x} ${y}q4 5.5 0 7.6q-4 -2.1 0 -7.6`, 1)).join('')
      + box('steel', 12, 82, 172, 32, 3) + [20, 76, 132].map((x, i) => shape(['#ffffff', SLATE], `M${x} 78V106H${x + 44}V78`) + box(['#cfeefa', null], x + 1, 85 - (i === 1 ? 1 : 0), 42, 20.4) + line(`M${x + 1} ${85 - (i === 1 ? 1 : 0)}q7 -3 14 0t14 0t14 0`, '#0e7490', 1.4) + [[10, 98], [24, 94], [34, 100]].map(([a, b]) => dot(['#ffffff', '#0e7490'], x + a, b, 1.8, 0.8)).join('')).join('')
  ];
  const defs = areas.map(([, d]) => para(0, 0, L(d), aw - 20, 11)), dh = Math.max(...defs.map(p => p.height));
  let svg = '';
  areas.forEach(([n, d, c, fill], i) => {
    const x = xs[i];
    svg += card(x, y0, aw, rh + 30 + dh, '#ffffff', c, 8) + `<path d="M${x + 1} ${y0 + rh}V${y0 + 8}q0 -7 7 -7H${x + aw - 8}q7 0 7 7V${y0 + rh}Z" fill="${fill}"/>` + line(`M${x} ${y0 + rh - 8}H${x + aw}`, SLATE, 1.4) + put(x, y0, rooms[i]) + `<path d="M${x} ${y0 + rh}H${x + aw}" stroke="${c}"/>`;
    svg += t(x + 10, y0 + rh + 19, L(n), 13.5, c, 'start', 800) + breakAt(x + 10, y0 + rh + 35, L(d), i === 1 ? '批次式' : [], aw - 20, 11, INK_2, 'start').svg;
  });
  // 四種工程師：PE 看配方面板、EE 拿扳手、PIE 拿整疊結構、YE 拿晶圓圖
  const by = y0 + rh + 42 + dh, foot = by + 92;
  const cast = [
    ['pe', x => worker(x, foot, [[17, -34, 26, -40]]) + box('dark', x + 22, foot - 60, 30, 36, 3) + box(['#ffffff', null], x + 25, foot - 57, 24, 30, 1) + [0, 1, 2].map(i => line(`M${x + 28} ${foot - 50 + i * 8}h18`, '#94a3b8', 1.6) + dot([TEAL, null], x + [33, 41, 30][i], foot - 50 + i * 8, 2.6)).join('')],
    ['ee', x => line(`M${x + 23} ${foot - 26}L${x + 39} ${foot - 58}`, SLATE, 8) + line(`M${x + 23} ${foot - 26}L${x + 39} ${foot - 58}`, '#e2e8f0', 5) + `<path d="M${x + 36} ${foot - 74}a9 9 0 1 0 12 7l-8 2z" fill="#e2e8f0" stroke="${SLATE}" stroke-width="1.6" stroke-linejoin="round"/>` + worker(x, foot, [[17, -32, 27, -38]])],
    ['pie', x => worker(x, foot, [[17, -34, 26, -36]]) + [['board', 0], ['cu', 1], ['ox', 2], ['gate', 3], ['epi', 4], ['si', 5]].map(([m, k]) => box(m === 'board' ? 'nit' : m, x + 24, foot - 62 + k * 6.4, 28, 6.4, 0, 1)).join('')],
    ['ye', x => worker(x, foot, [[17, -34, 24, -38]]) + scWafer(x + 40, foot - 46, 18, 7, (i, j) => ((i + j) % 5 === 0 && i > 2 ? DEFECT : 'die'))]
  ];
  const step = 94, px = i => 42 + i * step;
  svg += line(`M16 ${foot}H392`, LINE, 2) + cast.map(([k, d], i) => d(px(i)) + t(px(i) + 14, foot + 18, L(k), 13, TEAL, 'middle', 800)).join('') + para(204, foot + 36, L('roles'), 372, 11, INK_2).svg;
  // 換班：門的左邊是白天、右邊是夜裡，兩人把紀錄板交過去
  const hx = 408, hw = 216, c = hx + hw / 2;
  const hp = para(c, foot + 36, L('handoverDef'), 200, 11), hh = foot + 36 + hp.height - by + 2;
  svg += card(hx, by, hw, hh, '#ffffff', LINE) + `<path d="M${hx + 1} ${foot}V${by + 8}q0 -7 7 -7H${c}V${foot}Z" fill="#fff9e5"/><path d="M${c} ${foot}V${by + 1}H${hx + hw - 8}q7 0 7 7V${foot}Z" fill="#e8eef9"/>` + line(`M${hx} ${foot}H${hx + hw}`, SLATE, 1.4) + line(`M${c} ${by}V${by + 22}M${c} ${foot - 12}V${foot}`, SLATE, 2);
  svg += glyph('sun', hx + 10, by + 8, 28, AMBER) + glyph('moon', hx + hw - 38, by + 8, 28, BLUE) + worker(hx + 64, foot, [[17, -34, 30, -40]], AMBER) + worker(hx + hw - 64, foot, [[-17, -34, -28, -40]], BLUE);
  svg += box(['#fef3c7', AMBER], c - 14, foot - 60, 26, 32, 2) + box('dark', c - 6, foot - 63, 10, 5, 1) + line(`M${c - 9} ${foot - 49}h16M${c - 9} ${foot - 42}h16M${c - 9} ${foot - 35}h10`, AMBER, 1.6) + go(c - 14, foot - 72, c + 16, foot - 72, TEAL, 2);
  svg += t(c, foot + 18, L('handover'), 13, TEAL, 'middle', 800) + hp.svg;
  return { svg, height: Math.max(by + hh, foot + 52) + 8 };
}

// 附錄 B 批次狀態機：上帶是批次（Run 在腔體內、Wait 在晶圓盒裡排隊，觸發條件只標一次、共同進入 Hold；
// Split Lot 走到量測站被 Future Hold 攔下，旗子插在站上、不畫在站前或站後）；下帶是修機到放行的四步，每步畫出腔體或量測點的狀態。
// 技術審查修正：不畫 Release 出口（本段的 Release 是機台放行，不是批次解除 Hold），不加正文沒有的說明
function lotStates(spec, en, kit) {
  const { L, t, para, icon } = tools(spec, en, kit);
  const y0 = 12, wy = y0 + 84;
  let svg = para(28, y0 + 20, L('lotSM'), 400, 12.5, INK, 'start', 800).svg;
  // Run：晶圓在點亮的腔體內；Wait：晶圓盒排隊
  svg += `<rect x="28" y="${wy - 46}" width="216" height="98" rx="10" fill="${LIGHT}" stroke="${MUTED}" stroke-dasharray="4 3"/>`;
  svg += cavity(38, wy - 34, 74, 50, { tint: '#ede9fe', inside: [52, 64, 76, 88, 98].map((x, i) => dot([VIOLET_L, '#6d28d9'], x, wy - 20 + (i % 2) * 6, 2, 0.8)).join('') }) + t(75, wy + 38, L('run'), 12.5, GREEN, 'middle', 800);
  svg += [148, 180, 212].map(x => foup(x - 4, wy - 18, 0.72)).join('') + box('steel', 140, wy + 11, 98, 5, 1) + t(189, wy + 38, L('wait'), 12.5, INK_2, 'middle', 800);
  svg += go(116, wy - 12, 138, wy - 12, SLATE, 1.5) + go(138, wy - 2, 116, wy - 2, SLATE, 1.5);
  // 觸發條件：共同一支箭頭進入 Hold
  const hx = 384, hw = 82, mc = (246 + hx) / 2, tr = para(0, 0, L('trig'), 128, 11, RED, 'middle', 700), au = para(mc, wy + 18, L('auto'), 128, 11, INK_2, 'middle', 600);
  svg += go(246, wy, hx - 2, wy, RED, 2) + para(mc, wy + 4 - tr.height, L('trig'), 128, 11, RED, 'middle', 700).svg + au.svg;
  svg += `<rect x="${hx}" y="${wy - 21}" width="${hw}" height="42" rx="6" fill="#fff1f2" stroke="${RED}" stroke-width="1.6"/>` + icon('lock', hx + 9, wy - 11, 22, RED) + t(hx + 36, wy + 5, L('hold'), 13, RED, 'start', 800);
  // Future Hold：Split Lot 走到量測站，旗子插在站上，柵欄擋在站內
  const mx = 542, my = wy - 24;
  svg += foup(480, my - 5, 0.86, ['#e0f2fe', BLUE]) + go(518, my + 14, mx - 3, my + 14, BLUE, 1.8) + box('steel', mx, my - 12, 70, 44, 4) + shape('dark', `M${mx + 18} ${my - 7}h14v13l-4 6h-6l-4 -6z`) + line(`M${mx + 25} ${my + 13}v8`, BLUE, 2) + disc(mx + 25, my + 23, 17, 'si', 3) + flag(mx + 52, my + 24, AMBER, 44);
  svg += t(552, my - 30, L('future'), 12.5, AMBER, 'middle', 800);
  const sp = para(552, my + 52, L('split'), 136, 11, BLUE, 'middle', 700), mt = para(552, my + 53 + sp.height, L('metro'), 136, 11, INK_2, 'middle');
  svg += sp.svg + mt.svg;
  const uh = Math.max(wy + 60, my + 53 + sp.height + mt.height, wy + 18 + au.height) - y0;
  svg = card(16, y0, 608, uh, '#ffffff', LINE) + svg;
  // 下帶：機台
  const y2 = y0 + uh + 12, sw = 130, sx = i => 28 + i * 151, sy = y2 + 32;
  // 三項指標各一張小圖：點由界限外回到界限內
  const trend = (x, y, d) => box(['#ffffff', '#94a3b8'], x, y, 40, 62, 2, 1) + line(`M${x + 3} ${y + 18}h34M${x + 3} ${y + 46}h34`, RED, 1.2, '3 2') + line(d.map((v, i) => `${i ? 'L' : 'M'}${x + 5 + i * 7.4} ${y + v}`).join(''), '#94a3b8', 1.2) + d.map((v, i) => dot(v < 18 || v > 46 ? DEFECT : [TEAL, null], x + 5 + i * 7.4, y + v, 2.6, 1)).join('');
  const art = [
    // 上蓋掀開，換上新零件；扳手在旁
    cavity(12, 34, 76, 44, { lift: 28, wafer: null }) + line('M18 32V13M82 32V13', SLATE, 1.6) + shape(['#ccfbf1', TEAL], 'M30 26h40v6h-6v-2.4h-28V32h-6z') + go(50, 33, 50, 49, TEAL, 1.8) + line('M96 72L116 38', SLATE, 8) + line('M96 72L116 38', '#e2e8f0', 5) + `<path d="M113 24a9.5 9.5 0 1 0 12.6 7l-8.4 2z" fill="#e2e8f0" stroke="${SLATE}" stroke-width="1.6" stroke-linejoin="round"/>`,
    // 上蓋關好：擋片先鍍腔壁，再送控片；腔壁已有一層膜
    disc(26, 38, 19, ['#cbd5e1', '#334155'], 3) + disc(26, 60, 19, ['#ccfbf1', TEAL], 3) + go(48, 52, 62, 52, TEAL, 1.8) + cavity(64, 22, 62, 56, { wafer: ['#ccfbf1', TEAL], inside: line('M71.5 31V66M118.5 31V66M73 30H117', VIOLET_L, 4) + [84, 95, 106].map((x, i) => dot([VIOLET_L, '#6d28d9'], x, 40 + (i % 2) * 6, 2.2, 0.8)).join('') }),
    [[8, 52, 24, 30, 28], [54, 12, 24, 34, 31], [10, 14, 38, 30, 33]].map((d, i) => trend(2 + i * 43, 16, d)).join(''),
    // 簽名放行，燈塔亮綠燈
    box(['#ffffff', SLATE], 14, 14, 54, 64, 3) + box('dark', 30, 10, 22, 7, 2) + line('M22 28h38M22 37h38M22 46h26', '#94a3b8', 1.8) + line('M22 66c5 -12 8 -10 7 -2s6 -8 8 -4s5 -4 8 -1s6 0 12 -4', BLUE, 2) + box('steel', 80, 40, 46, 38, 3) + box(['#dcfce7', GREEN], 86, 47, 34, 14, 2) + lampTower(98, 6, 2)
  ];
  const heads = [0, 1, 2, 3].map(i => para(0, 0, L(`s${i}`), sw - 10, 12, INK, 'middle', 700)), hh = Math.max(...heads.map(p => p.height)) + 14;
  const notes = [0, 1, 2].map(i => para(0, 0, L(`n${i}`), sw, 11)), nh = Math.max(...notes.map(p => p.height)), by = sy + 92;
  const lh = by + hh + 12 + nh + 4 - y2;
  svg += card(16, y2, 608, lh, '#ffffff', LINE) + para(28, y2 + 20, L('toolQ'), 560, 12.5, INK, 'start', 800).svg;
  heads.forEach((p, i) => {
    const x = sx(i), last = i === 3;
    svg += put(x, sy, art[i]) + card(x, by, sw, hh, last ? '#f0fdf4' : TEAL_XL, last ? GREEN : TEAL, 6) + para(x + sw / 2, by + (hh - p.height) / 2 + 12, L(`s${i}`), sw - 10, 12, last ? GREEN : INK, 'middle', 700).svg;
    if (!last) svg += go(x + sw + 2, by + hh / 2, sx(i + 1) - 2, by + hh / 2, TEAL, 1.6) + para(x + sw / 2, by + hh + 17, L(`n${i}`), sw, 11, INK_2).svg;
  });
  return { svg, height: y2 + lh + 10 };
}

// 附錄 B 現場異常告警：上半四列，左邊是喊出來的告警、右邊是當班的處置，各畫出現場看到的樣子；第四列「CP 外圍環帶死粒」展開到下方：
// 晶圓盒裡第 3、7、11、15 片是紅的 → 四片都接到 4 腔體製程機台的同一個腔體 → 晶圓圖外圈死粒（Edge Ring）。
// 技術審查修正：其他片不連線、不標號（2.36.0 正文校勘 K11-1 中文補上第 15 片後，晶圓盒改畫 16 槽、四片紅）；腔體不標字母；圖上不放「100%」
function edgeRingCase(spec, en, kit) {
  const { L, t, para, arrow, mark } = tools(spec, en, kit);
  // 每張小圖 84 × 46
  const alarms = [
    // 沙漏快漏完，旁邊的機台亮紅燈停著
    hourglass(8, 5, 1.12, 0.1) + box('steel', 40, 19, 38, 25, 3) + box(['#fff1f2', SLATE], 45, 24, 28, 11, 1, 1) + lampTower(67, 1, 0, 0.54),
    // 感測曲線衝出上限，燈塔亮紅
    box(['#ffffff', SLATE], 2, 4, 60, 40, 2) + line('M6 15H58', RED, 1.4, '4 2') + line('M6 31l6 -3l6 4l6 -4l6 3l6 -2l5 -21l6 4l5 -3', RED, 2) + lampTower(69, 8, 0, 1.05),
    // 上下兩層的疊對記號錯開
    box(['#f8fafc', '#94a3b8'], 14, 2, 56, 42, 2) + `<rect x="24" y="9" width="28" height="28" fill="none" stroke="${BLUE}" stroke-width="4"/><rect x="38" y="17" width="17" height="17" fill="${AMBER_L}" stroke="${AMBER}" stroke-width="1.6"/>` + go(46.5, 25.5, 57, 25.5, RED, 1.8),
    scWafer(42, 23, 21, 8, (i, j) => (Math.hypot(i - 3.5, j - 3.5) > 2.2 ? DEFECT : 'die'))
  ];
  const acts = [
    // 上游清洗站的閘門放下，晶圓盒進不去
    foup(2, 10, 0.78) + box('steel', 50, 6, 30, 38, 3) + shape('water', 'M55 27H75V39H55Z', 1) + box(['#ffffff', RED], 40, 3, 7, 42, 1, 1.4) + line('M41 13l5 -5M41 22l5 -5M41 31l5 -5M41 40l5 -5', RED, 1.6),
    // 一群姊妹批都掛上鎖
    [0, 27, 54].map(x => foup(x + 1, 0, 0.68) + line(`M${x + 11} 35v-3.4a3.8 3.8 0 0 1 7.6 0v3.4`, SLATE, 1.6) + box([AMBER_L, AMBER], x + 8, 34, 13.6, 10, 2, 1.2)).join(''),
    // 光阻由溶劑洗掉，底下的結構沒動
    box('si', 8, 34, 68, 9) + box('ox', 8, 28, 68, 6) + [14, 34, 54].map((x, i) => box(['#fef3c7', '#b45309'], x, 15 + i * 2, 14, 13 - i * 2, 1, 1)).join('') + [21, 41, 61].map(x => go(x, 13, x, 1, TEAL, 1.7)).join(''),
    // 嫌疑腔體停機：上蓋打開、換新的環
    cavity(4, 14, 52, 30, { lift: 12, wafer: null }) + shape(['#ccfbf1', TEAL], 'M17 14h26v4h-5v-1.6h-16V18h-5z') + lampTower(66, 8, 0, 1.05)
  ];
  const rh = 54, ry = 52;
  let svg = card(16, 10, 292, 32, '#fff7ed', RED, 16) + t(162, 31, L('root'), 13, RED, 'middle', 800);
  [0, 1, 2, 3].forEach(i => {
    const y = ry + i * (rh + 7), on = i === 3, b = para(0, 0, L(`b${i}`), on ? 156 : 180, 12, INK, 'start', 700), l = para(0, 0, L(`l${i}`), 178, 12, INK, 'start', 600), cy = y + rh / 2;
    svg += card(16, y, 292, rh, on ? AMBER_XL : '#ffffff', on ? AMBER : LINE, 6) + put(23, y + 4, alarms[i]) + (on ? mark(127, cy, 'A') : '') + para(on ? 144 : 120, midY(cy, b.height, 12), L(`b${i}`), on ? 156 : 180, 12, INK, 'start', 700).svg;
    svg += go(311, cy, 337, cy, TEAL, 2) + card(340, y, 284, rh, '#ffffff', TEAL, 6) + put(347, y + 4, acts[i]) + para(444, midY(cy, l.height, 12), L(`l${i}`), 174, 12, INK, 'start', 600).svg;
  });
  const py = ry + 4 * (rh + 7) + 8;
  let band = mark(34, py + 20, 'A') + para(50, py + 24, L('b3'), 260, 12, AMBER, 'start', 800).svg;
  // 晶圓盒：16 槽（槽數只是示意），由下往上數第 3、7、11、15 片紅（2.36.0 正文校勘 K11-1 補上第 15 片）
  const top = py + 78, cx = 118, slotsN = 16, gap = 8.4, red = [13, 9, 5, 1], yEnd = top + slotsN * gap;
  band += t(cx, top - 26, L('slots'), 12, RED, 'middle', 700) + `<path d="M${cx - 60} ${yEnd + 1}V${top - 14}h120V${yEnd + 1}Z" fill="${LIGHT}" stroke="${INK_2}" stroke-width="2"/>`;
  for (let k = 0; k < slotsN; k++) band += box(red.includes(k) ? DEFECT : 'si', cx - 52, top + k * gap - 2.4, 104, 4.8, 1.6, 1);
  band += line(`M${cx - 66} ${top + 13 * gap}h-6V${top + gap}h6`, RED, 1.6) + line(`M${cx - 66} ${top + 9 * gap}h-6M${cx - 66} ${top + 5 * gap}h-6`, RED, 1.6);
  const ev = para(cx, yEnd + 22, L('every'), 150, 12, RED, 'middle', 700);
  band += ev.svg;
  // 4 腔體製程機台：中央傳送腔，四周四個腔體，下方那一個的聚焦環腐蝕了
  const tx = 334, tcy = top + 44, d = 52;
  const chs = [[tx, tcy - d], [tx + d + 6, tcy], [tx, tcy + d], [tx - d - 6, tcy]], [rcx, rcy] = chs[2];
  // 從槽位到壞腔體的長線只在橫排畫，手機由直排的箭頭表示；壞腔體到晶圓圖的紅箭頭兩邊都要有，所以機台與晶圓圖合起來不超過 344 寬、手機同一段
  band += '<g class="wide-only">' + red.map(k => { const y = top + k * gap; return `<path d="M${cx + 54} ${y}C${cx + 82} ${y} ${rcx - 103} ${rcy} ${rcx - 27} ${rcy}" fill="none" stroke="${RED}" stroke-width="1.3"/>`; }).join('') + '</g>' + go(rcx + 30, rcy, 456, tcy + 34, RED, 2);
  band += chs.map(([x, y], i) => box(i === 2 ? ['#fee2e2', RED] : 'steel', x - 25, y - 20, 50, 40, 5, i === 2 ? 2.2 : 1.2) + dot(['#ffffff', i === 2 ? RED : '#94a3b8'], x, y, 15, i === 2 ? 1 : 3.4) + (i === 2 ? `<circle cx="${x}" cy="${y}" r="15" fill="none" stroke="${RED}" stroke-width="3.6" stroke-dasharray="9 3 4 4 12 2 3 5"/>` : '') + dot(i === 2 ? DEFECT : 'si', x, y, 10.5, 1)).join('');
  band += shape(['#ffffff', SLATE], `M${tx - 13} ${tcy - 30}h26l18 18v24l-18 18h-26l-18 -18v-24z`, 1.4) + line(`M${tx} ${tcy}l9 9l-9 14`, SLATE, 5) + dot('steel', tx, tcy, 6, 1.4);
  band += t(tx, tcy - d - 30, L('tool'), 12, INK, 'middle', 700);
  const rg = para(rcx, rcy + 38, L('rogue'), 170, 12, RED, 'middle', 700), rn = para(rcx, rcy + 38 + rg.height, L('ring'), 170, 11, INK_2);
  band += rg.svg + rn.svg;
  // 晶圓圖：外圈的晶粒都是死粒（Edge Ring）
  const wx = 526, wy = tcy + 12, wr = 66;
  band += scWafer(wx, wy, wr, 13, (i, j) => (Math.hypot(i - 6, j - 6) > 3.9 ? DEFECT : 'die')) + t(wx, wy + wr + 22, L('edge'), 13, RED, 'middle', 800);
  const bottom = Math.max(yEnd + 22 + ev.height, rcy + 38 + rg.height + rn.height, wy + wr + 26) + 6;
  svg += line(`M40 ${ry + 3 * (rh + 7) + rh}V${py}M284 ${ry + 3 * (rh + 7) + rh}V${py}`, AMBER, 1.3, '4 3') + card(16, py, 608, bottom - py, '#ffffff', AMBER) + band;
  return { svg, height: bottom + 10 };
}

export const PICTORIALS = { lotJourney, toolJargon, systemVsPhysical, oocOos, areasPeople, lotStates, edgeRingCase };
export { lotJourney, toolJargon, systemVsPhysical, oocOos, areasPeople, lotStates, edgeRingCase };
