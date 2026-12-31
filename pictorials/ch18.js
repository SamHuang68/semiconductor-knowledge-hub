// ch18 的段落實物示意圖繪製函式（自 pictorials.js 依章拆出，函式內容未改）；共用配色與工具在 pictorials/shared.js。
// 章節頁經 section-diagrams.js 的 loadSectionDiagrams 只載入本章這一檔。
import { box, shape, dot, oval, line, go, ring, disc, wafer, foup, machine, axes, good as okMark, bad as noMark, SLATE, WARM, VIOLET as ION, TEAL as GO, BLUE as BEAM } from './scenes.js';
import {
  INK,
  INK_2,
  MUTED,
  LINE,
  TEAL,
  TEAL_XL,
  BLUE,
  BLUE_XL,
  AMBER,
  AMBER_L,
  AMBER_XL,
  PINK,
  PINK_L,
  RED,
  SI,
  LIGHT,
  tools,
  VIOLET,
  GREEN,
  hatched,
  ORANGE_L,
  card,
  tick,
  xmark,
  glyph,
  HOT,
  BAD,
  BAD_S,
  person,
  flag,
  fence,
  phoneIcon,
  textW,
  caseRow
} from './shared.js';


// ch18 找出影響範圍：時間軸往回找到最後一次確認正常（控片量測合格）的時間點，之後經過這台機台的晶圓都列入可疑範圍；
// 只擋發現當下的晶圓會漏掉更早受影響的晶圓；檢查越頻繁，範圍越小（技術審查修正：不知道從何時開始，用均勻斜線，不用由淡到深的漸層）
// 兩條時間軸上下對齊、共用同一個起訖，差別只在檢查的次數；灰色虛線括號是只擋發現當下，紅色括號是可疑範圍，右側說明用同樣的括號帶頭（4.7.0）
function suspectScope(spec, en, kit) {
  const { L, para, breakAt } = tools(spec, en, kit);
  const y0 = 12, c0 = 66, last = 202, alarm = 338;
  const lastGood = para(last, y0 + 14, L('lastGood'), 124, 11, INK, 'middle', 700), found = para(360, y0 + 14, L('found'), en ? 92 : 104, 11, RED, 'end', 700);
  const yE = y0 + 14 + Math.max(lastGood.height, found.height) + 8, xm = (last + alarm) / 2 + 2;
  const earlier = breakAt(xm, yE, L('earlier'), '被發現', 118, 11, INK_2, 'middle');
  const bandTop = yE + earlier.height - 5, yA = bandTop + 40;
  let svg = lastGood.svg + found.svg + earlier.svg + `<path d="M${last} ${y0 + 14 + lastGood.height - 7} V${yA - 11} M${alarm} ${y0 + 14 + found.height - 7} V${yA - 13}" stroke="${MUTED}" stroke-dasharray="2 2"/>`;
  svg += hatched(last + 10, bandTop, alarm - last - 20, 24, '#fff7ed', '#fdba74') + `<rect x="${last + 10}" y="${bandTop}" width="${alarm - last - 20}" height="24" fill="none" stroke="${ORANGE_L}"/>`;
  const qx = (last + alarm) / 2, qy = bandTop + 12;
  svg += `<circle cx="${qx}" cy="${qy}" r="10" fill="#ffffff" stroke="${RED}"/><path d="M${qx - 3.5} ${qy - 3} q0 -4 3.5 -4 q3.5 0 3.5 3.5 q0 2.5 -3.5 3.8 v2" fill="none" stroke="${RED}" stroke-width="1.6" stroke-linecap="round"/><circle cx="${qx}" cy="${qy + 5.6}" r="1.1" fill="${RED}"/>`;
  // 機台與時間軸：每一批晶圓一格，打勾的是控片量測合格
  const axis = (y, checks) => {
    let o = box(['#f1f5f9', SLATE], 17, y - 18, 32, 32, 4) + box(['#ffffff', SLATE], 22, y - 12, 15, 10, 1) + line(`M49 ${y}H${alarm}`, INK_2, 1.5);
    for (let k = 1; k < 16; k++) {
      const x = c0 + k * 17, sus = x > checks[checks.length - 1];
      if (!checks.includes(x)) o += `<rect x="${x - 6}" y="${y - 6}" width="12" height="12" rx="2" fill="${sus ? BAD : LIGHT}" stroke="${sus ? BAD_S : MUTED}" stroke-width="${sus ? 1.4 : 1}"/>`;
    }
    o += checks.map(c => `<circle cx="${c}" cy="${y}" r="9" fill="#ffffff" stroke="${GREEN}" stroke-width="1.4"/>` + tick(c + 0.5, y + 0.5, 0.75)).join('');
    return o + `<path d="M${alarm} ${y - 11} l10 18 h-20 z" fill="#fff1f2" stroke="${RED}" stroke-width="1.4" stroke-linejoin="round"/><path d="M${alarm} ${y - 5} v6 M${alarm} ${y + 3.5} v.5" stroke="${RED}" stroke-width="1.8" stroke-linecap="round"/>`;
  };
  // 括號：灰色虛線只框住發現當下的一兩批，紅色實線從最後一次確認正常框到發現異常
  const small = (x1, x2, y) => line(`M${x1} ${y - 5}V${y}H${x2}V${y - 5}`, MUTED, 1.6, '3 2'), wide = (x1, x2, y) => line(`M${x1} ${y - 7}V${y}H${x2}V${y - 7}`, RED, 2.2);
  const mon = para(16, yA + 29, L('monitor'), 150, 11, GREEN, 'start', 700);
  svg += axis(yA, [c0, last]) + mon.svg + small(alarm - 26, alarm + 9, yA + 17) + wide(last, alarm + 14, yA + 30);
  // 第二條：檢查加倍頻繁，可疑範圍變短
  const yF = yA + 62, freq = para(16, yF, L('frequent'), 340, 11, TEAL, 'start', 700), yC = yF + freq.height + 14;
  svg += freq.svg + axis(yC, [c0, c0 + 68, last, last + 68]) + wide(last + 68, alarm + 14, yC + 21);
  const bottom = yC + 24;
  // 右：兩種括號各代表什麼，加上履歷
  const nx = 384, tx = nx + 44, tw = 624 - tx;
  const miss = breakAt(tx, 0, en ? `${L('missA')} ${L('missB')}` : `${L('missA')}，${L('missB')}`, '會漏掉', tw, 11, INK_2, 'start'), sus = breakAt(tx, 0, en ? `${L('after')} ${L('suspect')}` : `${L('after')}，${L('suspect')}`, '所有晶圓', tw, 11.5, RED, 'start', 700), hist = breakAt(tx, 0, en ? `${L('history')}: ${L('which')}` : `${L('history')}：${L('which')}`, '有哪些', tw, 11, BLUE, 'start', 600);
  const cyl = y => `<ellipse cx="${nx + 16}" cy="${y - 8}" rx="11" ry="3.8" fill="${BLUE_XL}" stroke="${BLUE}"/><path d="M${nx + 5} ${y - 8} V${y + 7} A11 3.8 0 0 0 ${nx + 27} ${y + 7} V${y - 8}" fill="${BLUE_XL}" stroke="${BLUE}"/><path d="M${nx + 5} ${y - 0.5} A11 3.8 0 0 0 ${nx + 27} ${y - 0.5}" fill="none" stroke="${BLUE}"/>`;
  const items = [[miss, y => small(nx + 7, nx + 25, y + 3)], [sus, y => wide(nx, nx + 32, y + 4)], [hist, cyl]];
  const total = items.reduce((s, [q]) => s + q.height, 0) + 2 * 24, top = Math.max(y0 + 6, (y0 + bottom - total) / 2);
  let y = top;
  items.forEach(([q, art]) => { svg += `<g transform="translate(0 ${(y + 10).toFixed(1)})">${q.svg}</g>` + art(y + q.height / 2 - 1); y += q.height + 24; });
  return { svg, height: Math.max(bottom, y - 24) + 12, phone: `16 ${y0} 345 ${(bottom - y0).toFixed(1)};${nx - 2} ${(top - 3).toFixed(1)} ${624 - nx + 4} ${(total + 6).toFixed(1)}` };
}

// ch18 判定：四種處置各配小圖；MRB 不畫在決策點上，放在一側以虛線連到決策點，只在影響較大或不確定時召開（技術審查修正）；
// 重工只畫微影光阻剝除重塗；報廢用打叉的晶圓，不用回收符號
// 四張卡各自是完整的一塊：左邊畫實際會看到的事，右邊是意思與時機（4.7.0：卡片縮到手機一段的寬度，圖放大）
function dispositions(spec, en, kit) {
  const { L, t, para, breakAt, lines, arrow, icon } = tools(spec, en, kit);
  const y0 = 12, rx = 283, rw = 341, trunk = 268, tw = rw - 138;
  const rows = [['release', 'releaseMeans', 'releaseWhen'], ['rework', 'reworkMeans', 'reworkWhen'], ['scrap', 'scrapMeans', 'scrapWhen'], ['cond', 'condMeans', 'condWhen']];
  const heights = rows.map(([a, b, c]) => para(0, 0, L(a), tw, 12.5, INK, 'start', 700).height + para(0, 0, L(b), tw, 11).height + para(0, 0, L(c), tw, 11).height + 6);
  const rh = Math.ceil(Math.max(78, ...heights.map(v => v + 16)));
  // 圖區 112 × 64，座標以圖區左緣與卡片中線為準
  const rail = (x, y) => line(`M${x} ${y + 25}h112`, '#94a3b8', 3), stackOf = (x, y) => box('si', x, y + 14, 44, 12) + box('ox', x, y + 6, 44, 8);
  const art = [
    // 放行：晶圓盒通過打開的柵欄，往下一站走
    (x, y) => rail(x, y) + `<g opacity=".4">${foup(x + 2, y - 3, 0.66)}</g>` + line(`M${x + 42} ${y + 25}v-34`, SLATE, 3) + line(`M${x + 42} ${y - 7}l13 -20`, GREEN, 3) + foup(x + 54, y - 9, 0.82) + okMark(x + 90, y - 13, 8) + go(x + 90, y + 10, x + 110, y + 10, GREEN, 2.4),
    // 重工：光阻剝掉、底下不動，再塗一層新的
    (x, y) => stackOf(x + 2, y) + [6, 28].map(d => `<rect x="${x + 2 + d}" y="${y - 5}" width="11" height="11" fill="none" stroke="${AMBER}" stroke-dasharray="2.5 2"/>`).join('') + shape('res', `M${x + 8} ${y - 21}l10 -5 4 10 -10 5Z`, 1.2) + shape('res', `M${x + 31} ${y - 20}l10 -5 4 10 -10 5Z`, 1.2)
      + line(`M${x + 24} ${y + 1}V${y - 24}`, WARM, 1.6) + `<path d="M${x + 24} ${y - 30}l-4 7h8z" fill="${WARM}"/>` + go(x + 50, y + 12, x + 63, y + 12, INK_2, 1.8) + stackOf(x + 67, y) + [6, 28].map(d => box('res', x + 67 + d, y - 5, 11, 11)).join('') + okMark(x + 89, y - 18, 7),
    // 報廢：晶圓丟進桶裡，不再回到產線
    (x, y) => `<g transform="rotate(-18 ${x + 56} ${y - 12})">${wafer(x + 56, y - 12, 20, 0, BAD, BAD_S)}</g>` + xmark(x + 56, y - 17, 5, RED) + shape('steel', `M${x + 27} ${y - 2}h58l-6 32h-46z`, 1.6) + line(`M${x + 23} ${y - 2}h66`, SLATE, 3.4) + line(`M${x + 43} ${y + 5}l2 19M${x + 56} ${y + 5}v19M${x + 69} ${y + 5}l-2 19`, SLATE, 1.4),
    // 有條件放行：掛著標籤的晶圓盒繼續走，後面加一道放大鏡檢查
    (x, y) => rail(x, y) + foup(x + 4, y - 9, 0.82) + line(`M${x + 31} ${y - 4}l6 -6`, AMBER, 1.6) + icon('tag', x + 33, y - 29, 22, AMBER) + go(x + 42, y + 10, x + 62, y + 10, AMBER, 2.4) + `<circle cx="${x + 84}" cy="${y - 2}" r="15" fill="${BLUE_XL}" stroke="${BLUE}" stroke-width="2.4"/>` + line(`M${x + 95} ${y + 9}l11 12`, BLUE, 4) + line(`M${x + 76} ${y - 8}h16M${x + 76} ${y - 2}h16M${x + 76} ${y + 4}h11`, BLUE, 1.4)
  ];
  let svg = '';
  rows.forEach(([a, b, c], i) => {
    const y = y0 + i * (rh + 8), mid = y + rh / 2;
    svg += `<path class="wide-only" d="M118 ${y0 + 31} H${trunk} V${mid} H${rx}" fill="none" stroke="${TEAL}" stroke-width="1.4"/>` + card(rx, y, rw, rh) + art[i](rx + 9, mid - 1);
    const ty = mid - heights[i] / 2 + 11;
    const n1 = para(rx + 132, ty, L(a), tw, 12.5, INK, 'start', 700);
    const p2 = para(rx + 132, ty + n1.height + 2, L(b), tw, 11, INK, 'start');
    const p3 = para(rx + 132, ty + n1.height + 4 + p2.height, L(c), tw, 11, TEAL, 'start');
    svg += n1.svg + p2.svg + p3.svg;
  });
  // 決策點：一批晶圓走到這裡，決定命運
  const lotIn = x => foup(x, y0 + 13, 0.9) + arrow(x + 42, y0 + 31, 84, y0 + 31), fork = `<path d="M101 ${y0 + 14} L118 ${y0 + 31} L101 ${y0 + 48} L84 ${y0 + 31} Z" fill="${TEAL_XL}" stroke="${TEAL}" stroke-width="1.4"/>` + icon('decision', 92, y0 + 22, 18, TEAL);
  svg += lotIn(20) + fork;
  // MRB：只在影響較大或不確定時召開，以虛線連到決策點
  const my = y0 + 92, mw = 220;
  const m1 = en ? para(28, my + 72, `${L('mrbWhen')}, ${L('mrbMeets')} ${L('mrbWho')}`, mw - 12, 11, INK, 'start', 600) : lines(28, my + 72, [`${L('mrbWhen')}，`, L('mrbMeets')], 11, INK, 'start', 600);
  const m2 = en ? { svg: '', height: 0 } : para(28, my + 72 + m1.height + 4, L('mrbWho'), mw - 24, 11, INK_2, 'start');
  const m3 = para(28, my + 72 + m1.height + m2.height + 8, L('mrbCustomer'), mw - 24, 11, INK_2, 'start');
  const mh = 72 + m1.height + m2.height + m3.height + 6;
  svg += `<path class="wide-only" d="M101 ${y0 + 48} V${my}" stroke="${PINK}" stroke-width="1.4" stroke-dasharray="4 3"/><g class="wide-only">${arrow(16 + mw, my + 62, trunk - 1, my + 62, PINK, 1.8)}</g>`;
  const board = card(16, my, mw, mh, PINK_L, PINK) + t(28, my + 24, L('mrb'), 13, PINK, 'start', 800)
    // 各部門的人圍著桌上的晶圓一起決定；決定之後由實線接回主幹，再分到四種處置（4.5.0：原本 MRB 只有進、沒有出）
    + [97, 129, 161, 193].map(x => person(x, my + 17, 1.25, '#ffffff', PINK)).join('') + `<ellipse cx="145" cy="${my + 45}" rx="76" ry="12" fill="#ffffff" stroke="${PINK}" stroke-width="1.4"/><ellipse cx="145" cy="${my + 44}" rx="18" ry="5.4" fill="${SI}" stroke="${INK_2}"/>` + m1.svg + m2.svg + m3.svg;
  svg += `<g class="wide-only">${board}</g>`;
  const yr = Math.max(y0 + 4 * (rh + 8) - 8, my + mh) + 14, yb = yr + 20;
  const fix = breakAt(320, yb, en ? `${L('after')}, ${L('fix')}, ${L('confirm')}` : `${L('after')}、${L('fix')}，${L('confirm')}`, L('fix'), 330, 11.5, INK, 'middle', 700);
  svg += `<path class="wide-only" d="M16 ${yr} H624" stroke="${LINE}"/>` + fix.svg;
  // 手機：決策點的箭頭直接往下到四種處置；MRB 並排在旁邊、只用虛線相連，不會看成每批都要開會，也不會看成處置之後的下一步；開完會的決定接回同一條箭頭（4.9.0）
  svg += `<g class="phone-only" transform="translate(0 1000)">${lotIn(30)}${fork}${arrow(101, y0 + 50, 101, y0 + mh + 38, TEAL, 1.8)}<path d="M256 ${y0 + mh + 10} V${y0 + mh + 22} H112" fill="none" stroke="${PINK}" stroke-width="1.8"/><path d="M103 ${y0 + mh + 22} l9 -4.5 v9 z" fill="${PINK}"/><path d="M118 ${y0 + 31} H146" stroke="${PINK}" stroke-width="1.6" stroke-dasharray="4 3"/><g transform="translate(130 ${y0 + 10 - my})">${board}</g></g>`;
  const phone = [`29 ${1000 + y0 + 9} 338 ${(mh + 31).toFixed(1)}`, ...rows.map((_, i) => `${rx - 1} ${y0 + i * (rh + 8) - 1} ${rw + 2} ${rh + 2}`), `150 ${yb - 13} 340 ${(fix.height + 5).toFixed(1)}`].join(';');
  return { svg, height: yb + fix.height, phone };
}

// ch18 OCAP：左邊半夜當班的人與機台，中間一張事先寫好的 OCAP 卡（要檢查什麼、要做什麼、要通知誰，附正文例子），
// 卡底說明它不是事後的檢討報告；右邊不同班別的人拿同一張卡（技術審查修正：補上當下的行動指引與不同班別那句）
function ocapCard(spec, en, kit) {
  const { L, t, para, lines, icon } = tools(spec, en, kit);
  // 要做的事：掛上停止牌的機台，再把控片送到量測頭底下；左邊的機台、右邊每一班手上的卡片都是同一個停止牌（4.9.0）
  const stopTool = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${machine(0, 10, 38, 32, WARM) + noMark(19, 31, 8.5)}</g>`;
  let svg = glyph('moon', 16, 14, 24, VIOLET) + para(46, 32, L('night'), 136, 11.5, VIOLET, 'start', 800).svg;
  // 半夜：管制圖上有一點跳出界限，機台亮紅燈，當班的人站在機台前
  svg += box(['#ffffff', SLATE], 84, 58, 104, 48, 3) + line('M88 69h96M88 97h96', WARM, 1.4, '4 3') + line('M88 83h96', TEAL, 1) + line('M95 85L109 80 123 86 137 81 151 84 168 64', BEAM, 1.4)
    + [[95, 85], [109, 80], [123, 86], [137, 81], [151, 84]].map(([x, y]) => dot([BEAM, ''], x, y, 2.8)).join('') + dot(['#fdba74', WARM], 168, 64, 4.6, 1.6)
    + machine(100, 134, 72, 56, WARM) + oval('si', 136, 180, 22, 4) + [-150, -90, -30, 180, 0].map(a => { const r = a * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return line(`M${(165 + 6 * c).toFixed(1)} ${(126 + 6 * s).toFixed(1)}L${(165 + 11 * c).toFixed(1)} ${(126 + 11 * s).toFixed(1)}`, WARM, 1.7); }).join('')
    + person(50, 146, 2.6, '#ede9fe', VIOLET) + line('M16 191H190', '#94a3b8', 2.4);
  const sh = en ? para(16, 212, `${L('shift1')} ${L('shift2')}`, 172, 11, INK_2, 'start') : lines(16, 212, [L('shift1'), L('shift2')], 11, INK_2, 'start');
  svg += sh.svg;
  // 中：OCAP 卡
  const cx = 204, cw = 244;
  let y = 76, body = '';
  const row = (draw, k, c = INK) => { body += draw(cx + 14, y - 15) + t(cx + 42, y, L(k), 11.5, c, 'start', 700); };
  row((x, yy) => icon('search', x, yy, 20, TEAL), 'check'); y += 30;
  row((x, yy) => glyph('wrench', x, yy, 20, AMBER), 'todo');
  const ex = para(cx + 52, y + 22, L('example'), cw - 70, 11, AMBER, 'start', 600), ay = y + ex.height + 16;
  body += `<rect x="${cx + 42}" y="${y + 8}" width="${cw - 56}" height="${ex.height + 60}" rx="4" fill="${AMBER_XL}" stroke="${AMBER_L}"/>` + ex.svg
    + stopTool(cx + 54, ay, 1.08) + go(cx + 102, ay + 26, cx + 128, ay + 26, INK_2, 2) + shape('steel', `M${cx + 146} ${ay + 2}h34l-7 15h-20z`, 1.3) + line(`M${cx + 157} ${ay + 20}L${cx + 163} ${ay + 34}L${cx + 169} ${ay + 20}`, BEAM, 1.6, '3 2') + disc(cx + 163, ay + 37, 25, 'si', 3);
  y += ex.height + 94;
  row((x, yy) => phoneIcon(x, yy, BLUE), 'notify');
  const fy = y + 18, nr = para(cx + 34, fy + 20, L('notReport'), cw - 46, 10.5, MUTED, 'start'), mo = para(cx + 34, fy + 26 + nr.height, L('moment'), cw - 46, 10.5, TEAL, 'start', 700);
  body += `<path d="M${cx + 10} ${fy} H${cx + cw - 10}" stroke="${LINE}"/>` + xmark(cx + 20, fy + 16, 4, RED) + nr.svg + tick(cx + 20, fy + 22 + nr.height, 0.9) + mo.svg;
  const cb = fy + 26 + nr.height + mo.height - 4, ch = cb - 14;
  svg += card(cx, 14, cw, ch, '#fffdf5', AMBER, 8) + `<rect x="${cx + cw / 2 - 26}" y="8" width="52" height="12" rx="3" fill="${INK_2}"/>`
    + t(cx + 14, 44, L('ocap'), 16, AMBER, 'start', 800) + t(cx + 76, 43, L('advance'), 10.5, INK_2, 'start', 600) + body;
  // 右：不同班別、不同的人拿同一張卡
  const shifts = [['sun', AMBER, AMBER_XL], ['moon', VIOLET, '#ede9fe'], ['sun', AMBER, AMBER_XL]], gapY = 72;
  shifts.forEach(([g, c, f], i) => {
    const py = 22 + i * gapY;
    svg += glyph(g, 470, py + 18, 22, c) + person(526, py + 13, 2, f, c) + `<rect x="556" y="${py}" width="50" height="58" rx="3" fill="#fffdf5" stroke="${AMBER}" stroke-width="1.4"/><rect x="572" y="${py - 3}" width="18" height="6" rx="1.5" fill="${INK_2}"/>` + stopTool(565, py + 4, 0.84) + line(`M563 ${py + 46}h36M563 ${py + 51.5}h24`, AMBER, 1.2);
  });
  const same = para(538, 22 + 3 * gapY + 10, L('same'), 170, 11.5, TEAL, 'middle', 700);
  svg += same.svg;
  return { svg, height: Math.max(cb, 212 + sh.height, 248 + same.height) + 8 };
}

// ch18 Hold：兩條製程路線，批都由左往右走（4.9.0 重畫：站點改畫成機台、批與柵欄，和異常處理六步同一套）。
// Hold：有問題的機台掛上停止牌，前面的柵欄不讓更多批進去；已經做過的批停在後面的柵欄前，柵欄上掛牌記錄原因與負責人、鎖頭表示授權才能解除。
// 預約 Hold：不畫停用；批先繼續走，經過量測站，在插旗的指定步驟前自動停下，等量測結果出來再判斷（技術審查修正）
function holdLines(spec, en, kit) {
  const { L, t, para, icon } = tools(spec, en, kit);
  const HELD = ['#fdba74', WARM], NEXT = ['#fde68a', '#b45309'];
  const rail = (x1, x2, y) => line(`M${x1} ${y}H${x2}`, '#94a3b8', 4), ahead = (x1, x2, y) => line(`M${x1} ${y}H${x2}`, '#cbd5e1', 4, '2 7');
  // 機台與批都站在軌道上；柵欄放大 1.5 倍
  const tool = (x, y, lamp, m) => machine(x, y - 66, 72, 64, lamp, m), lot = (x, y, m) => foup(x, y - 45, 1.1, m), gate = (x, y) => `<g transform="translate(${x + 7.5} ${y - 51}) scale(1.5)">${barrier(0, 0, 33)}</g>`;
  const faint = art => `<g opacity=".3">${art}</g>`;
  // 上：Hold
  const off = para(238, 28, L('toolOff'), 156, 11, RED, 'middle', 700), stop = para(420, 28, L('stopped'), 170, 11, RED, 'middle', 700), y1 = 28 + Math.max(off.height, stop.height) + 82;
  let svg = t(16, 30, L('hold'), 14, RED, 'start', 800) + rail(20, 312, y1) + `<g class="wide-only">${rail(314, 330, y1)}</g>` + rail(332, 506, y1) + ahead(512, 618, y1);
  svg += lot(26, y1) + lot(80, y1) + gate(140, y1) + tool(202, y1, WARM) + noMark(238, y1 - 20, 13) + off.svg + para(100, y1 + 20, L('noMore'), 230, 11, INK_2, 'middle').svg;
  svg += lot(344, y1, HELD) + lot(398, y1, HELD) + gate(462, y1) + faint(tool(540, y1, SLATE)) + stop.svg + para(396, y1 + 20, L('pause'), 158, 11, INK_2, 'middle', 600).svg;
  // 柵欄上的掛牌與鎖頭，用虛線接到下面各自的說明
  svg += icon('tag', 458, y1 - 78, 24, AMBER) + `<g transform="translate(497 ${y1 - 69}) scale(1.7)">${lockAt(0, 0, AMBER)}</g>`;
  const yn = y1 + 46, r1 = para(56, yn, L('reason'), 262, 11, INK_2, 'start'), r2 = para(368, yn, L('auth'), 250, 11, INK_2, 'start');
  svg += icon('tag', 30, yn - 14, 20, AMBER) + r1.svg + `<g transform="translate(350 ${yn - 6}) scale(1.35)">${lockAt(0, 0, AMBER)}</g>` + r2.svg;
  // 下：預約 Hold
  const top2 = yn + Math.max(r1.height, r2.height) + 12, auto = para(512, top2 + 18, L('auto'), 200, 11, AMBER, 'middle', 700), y2 = top2 + 18 + auto.height + 90;
  svg += `<path class="wide-only" d="M16 ${top2 - 10} H624" stroke="${LINE}"/>` + t(16, top2 + 18, L('future'), 14, AMBER, 'start', 800) + rail(20, 262, y2) + `<g class="wide-only">${rail(264, 280, y2)}</g>` + rail(282, 494, y2) + ahead(500, 618, y2);
  svg += faint(lot(26, y2)) + go(76, y2 - 22, 94, y2 - 22, GO, 2.6) + tool(102, y2, GREEN) + oval('si', 138, y2 - 14, 22, 4) + go(180, y2 - 22, 198, y2 - 22, GO, 2.6) + `<g opacity=".6">${lot(206, y2)}</g>` + para(138, y2 - 84, L('keep'), 200, 11, INK_2, 'middle', 600).svg;
  svg += tool(290, y2, GREEN) + icon('microscope', 312, y2 - 32, 28, TEAL) + go(368, y2 - 22, 386, y2 - 22, GO, 2.6) + lot(394, y2, NEXT) + gate(450, y2) + tool(512, y2, '#b45309', NEXT) + flag(532, y2 - 66, AMBER, 26) + auto.svg;
  svg += line(`M326 ${y2 + 5}C330 ${y2 + 26} 398 ${y2 + 28} 412 ${y2 + 14}`, TEAL, 1.8, '4 3') + `<path d="M416 ${y2 + 5}l-8 7 8 4z" fill="${TEAL}"/>`;
  const w2 = para(396, y2 + 42, en ? `${L('eg')} ${L('wait')}` : `${L('eg')}${L('wait')}`, 236, 11, TEAL, 'middle', 600);
  svg += w2.svg;
  return { svg, height: y2 + 42 + w2.height, phone: `15 14 302 ${y1 + 26 - 14};320 14 302 ${y1 + 26 - 14};28 ${yn - 15} 290 ${(r1.height + 8).toFixed(1)};340 ${yn - 15} 282 ${(r2.height + 8).toFixed(1)};14 ${top2 + 2} 250 ${y2 + 3 - top2};277 ${top2 + 2} 344 ${(y2 + 34 + w2.height - top2).toFixed(1)}` };
}

// ── 條例與篩選定律圖上半的案例場景（4.8.0，取代純文字方框的樹狀圖）──
// 章魚防堵：從出問題的機台往外，每一條去路都先擋下來
const armsOut = () => [[26, 16], [26, 74], [124, 16], [124, 74], [16, 45], [134, 45]].map(([x, y]) => line(`M75 45C${(75 + x) / 2} 45 ${(75 + x) / 2} ${y} ${x} ${y}`, GO, 2.6)).join('') + [[14, 6], [14, 64], [116, 6], [116, 64], [2, 35], [128, 35]].map(([x, y]) => lotBox(x, y, true) + lockAt(x + 17, y + 11, GO, 0.8)).join('')
  + machine(56, 28, 38, 36, WARM) + oval('si', 75, 55, 12, 2.6);
// 物料審查：批放在桌上，與會的人決定走四條路的哪一條
const reviewTable = () => [47, 66, 85, 104].map(x => person(x, 9, 1, '#ffffff', TEAL)).join('') + oval(['#e2e8f0', SLATE], 75, 35, 50, 12, 1.5) + lotBox(65, 24, true) + [21, 57, 93, 129].map((x, i) => go(75 + (x - 75) * 0.42, 47, x, 63, SLATE, 1.8) + box([['#99f6e4', TEAL], ['#fde68a', '#b45309'], ['#bae6fd', BEAM], ['#fdba74', WARM]][i], x - 14, 66, 28, 15, 2.5, 1.4) + oval('si', x, 73.5, 9, 2.6)).join('');
// 根因改善：魚骨圖找到真因，接著用互鎖把它鎖住
const boneToLock = () => line('M8 45H78', TEAL, 2.6) + shape(['#fdba74', WARM], 'M78 31l20 14 -20 14Z', 1.6) + [26, 46, 66].map((x, i) => line(`M${x} 45l-12 -28M${x} 45l-12 28`, i === 1 ? WARM : TEAL, i === 1 ? 3 : 1.7)).join('') + ring(40, 31, 12) + go(102, 45, 114, 45, GO, 2) + line('M123 40v-8a7.5 7.5 0 0 1 15 0v8', '#b45309', 3.2) + box(['#fde68a', '#b45309'], 118, 40, 25, 21, 3, 1.6) + dot([INK, ''], 130.5, 49, 2.6) + line('M130.5 50v5', INK, 2);
// 變更管理：配方改了，先寄通知給客戶，日曆翻過之後才切換
const noticeFirst = () => box(['#ffffff', INK_2], 6, 10, 38, 50, 2, 1.4) + [19, 27].map(y => line(`M12 ${y}h26`, '#94a3b8', 1.6)).join('') + line('M12 40h26M12 50h26', SLATE, 2) + dot(['#fdba74', WARM], 30, 40, 4) + dot(['#99f6e4', TEAL], 19, 50, 4) + go(47, 30, 62, 30, BEAM, 2.2)
  + box(['#ffffff', BEAM], 66, 14, 44, 30, 2, 1.7) + line('M66 16l22 16 22 -16', BEAM, 1.7) + go(113, 30, 124, 30, BEAM, 2.2) + person(135, 17, 1.35, '#ffffff', BEAM)
  + box(['#ffffff', SLATE], 58, 56, 30, 27, 2, 1.4) + box([WARM, ''], 58, 56, 30, 7, 2) + [68, 74].map(y => line(`M63 ${y}h20`, '#94a3b8', 2, '3 2.6')).join('') + go(91, 71, 104, 71, GO, 2) + shape(['#99f6e4', TEAL], 'M108 60h28v22h-28Z', 1.5) + line('M114 71l5 5 9 -10', GO, 2.4);
// 機台共性：不同的批各走各的機台，壞的批都經過同一台
const sharedTool = () => [12, 45, 78].map((y, i) => box(i === 1 ? 'hot' : 'steel', 62, y - 11, 28, 22, 3, 1.5) + oval('si', 76, y + 3, 9, 2.4)).join('') + [[6, 12, 0], [32, 45, 1], [57, 45, 1], [82, 78, 0]].map(([y, to, hot], i) => line(`M26 ${y}C44 ${y} 44 ${to} 60 ${to}M92 ${to}C108 ${to} 108 ${y} 122 ${y}`, i === 1 || i === 2 ? WARM : '#94a3b8', i === 1 || i === 2 ? 2.4 : 1.8) + oval(hot ? ['#fdba74', WARM] : 'si', 15, y, 11, 3.8, 1.4) + oval(hot ? ['#fdba74', WARM] : 'si', 134, y, 11, 3.8, 1.4)).join('') + ring(76, 45, 21);
// 動態界限：同一片晶圓的分布很窄，界限畫在兩側各六個標準差（和下方面板一致），落在界限外的一顆就算離群
const tightCage = () => line('M6 76H146', SLATE, 1.6) + [1.5, 5, 15, 32, 51, 60, 51, 32, 15, 5, 1.5].map((h, i) => box(['#99f6e4', TEAL], 29 + i * 4, 76 - h, 4, h, 0, 1)).join('') + line('M8 28V80M94 14V80', WARM, 2, '5 3') + box('hot', 116, 64, 9, 12, 0, 1.4) + ring(120.5, 68, 14) + line('M142 8V80', INK, 2.4);
// 空間鄰近：一團壞晶粒旁邊還通過測試的那一顆
const nearCluster = () => { const hot = new Set(['4,2', '5,2', '3,3', '4,3', '5,3', '5,4', '4,1', '6,3']), s = 80 / 8;
  return wafer(48, 45, 40, 8, (i, j) => (hot.has(`${i},${j}`) ? 'hot' : 'die')) + box(['none', WARM], 8 + 4 * s - 0.5, 5 + 4 * s - 0.5, s + 1, s + 1, 1.5, 2.2) + line('M58.5 45L88 20M58.5 55L88 72', SLATE, 1.2, '3 2')
    + [0, 1, 2].flatMap(j => [0, 1, 2].map(i => box(j === 0 || (i === 2 && j === 1) ? 'hot' : 'die', 89 + i * 19, 18 + j * 19, 17, 17, 1.5, 1))).join('') + box(['none', WARM], 106.5, 35.5, 20, 20, 2.5, 2.6); };

// ch18 OCAP、MRB／PAT、8D 與 PCN：上半是四項條例的案例卡片（含根的註記），第三張展開 8D 八步；兩列各四格用 Z 字箭頭排順序。
// 技術審查修正：中英正文的 D5／D6 內容不同，D5 取兩語同義的「永久矯正對策」，D6 只放編號；D7 旁加警示框
function eightD(spec, en, kit) {
  const { L, t, para, lines, breakAt, arrow } = tools(spec, en, kit);
  const tree = caseRow({ L, para, lines }, 'root', [['b0', 'l0', armsOut()], ['b1', 'l1', reviewTable()], ['b2', 'l2', boneToLock()], ['b3', 'l3', noticeFirst()]], [2], { note: 'rootNote' });
  const py = tree.bottom + 26;
  let svg = tree.zoom(py) + tree.svg, band = '';
  const cw = 136, gap = 14, x0 = 27, ch = 94;
  // 八步各畫一件會做的事；座標以卡片中線、圖區頂端為準，圖區高 46（4.5.0：補上 D6，D7 畫出機台門與互鎖）
  const art = {
    D1: (x, y) => [-30, -10, 10, 30].map(d => person(x + d, y + 7, 1.1, '#ffffff', TEAL)).join('') + `<ellipse cx="${x}" cy="${y + 33}" rx="46" ry="9" fill="${TEAL_XL}" stroke="${TEAL}" stroke-width="1.3"/>` + `<ellipse cx="${x}" cy="${y + 32}" rx="13" ry="4" fill="${SI}" stroke="${INK_2}"/>`,
    D2: (x, y) => `<rect x="${x - 38}" y="${y + 3}" width="32" height="40" rx="3" fill="#ffffff" stroke="${INK_2}" stroke-width="1.4"/><rect x="${x - 29}" y="${y - 1}" width="14" height="7" rx="1.5" fill="${INK_2}"/>` + [14, 21, 28, 35].map(d => tick(x - 32, y + d, 0.45, TEAL) + `<path d="M${x - 26} ${y + d} h15" stroke="${INK_2}" stroke-width="1.3"/>`).join('')
      + axes(x + 4, y + 6, 36, 34) + [[9, 22], [16, 24], [23, 20], [30, 23]].map(([a, b]) => dot([TEAL, ''], x + 4 + a, y + 6 + b, 2.4)).join('') + dot(['#fdba74', WARM], x + 40, y + 11, 3.4),
    D3: (x, y) => [-42, -18].map(d => foup(x + d, y + 12, 0.52)).join('') + line(`M${x - 46} ${y + 34}H${x + 50}`, LINE, 2.4) + fence(x + 12, y + 19, WARM) + line(`M${x + 34} ${y + 24}h14`, MUTED, 2, '3 3'),
    D4: (x, y) => line(`M${x - 44} ${y + 24}H${x + 24}`, TEAL, 2.2) + shape(['#fdba74', WARM], `M${x + 24} ${y + 10}l22 14 -22 14Z`, 1.6) + [-30, -8, 14].map((d, k) => line(`M${x + d} ${y + 24}l-11 -19M${x + d} ${y + 24}l-11 19`, k === 1 ? WARM : TEAL, k === 1 ? 2.4 : 1.5)).join('') + line(`M${x - 22} ${y + 13}h7.6M${x - 22} ${y + 35}h7.6`, WARM, 1.5),
    D5: (x, y) => line(`M${x - 46} ${y + 34}H${x + 8}`, '#94a3b8', 7) + shape('steel', `M${x - 32} ${y + 25}l22 18v-18l-22 18Z`) + line(`M${x - 21} ${y + 34}v-14M${x - 30} ${y + 20}h18`, INK_2, 2.4) + glyph('wrench', x + 4, y + 2, 40, TEAL),
    D6: (x, y) => `<rect x="${x - 46}" y="${y + 2}" width="92" height="42" rx="3" fill="#ffffff" stroke="${MUTED}"/>` + line(`M${x - 43} ${y + 14}h86M${x - 43} ${y + 36}h86`, WARM, 1.3, '4 3') + line(`M${x - 38} ${y + 26}L${x - 27} ${y + 21} ${x - 16} ${y + 7} ${x - 5} ${y + 22} ${x + 6} ${y + 27} ${x + 17} ${y + 24} ${x + 28} ${y + 26} ${x + 39} ${y + 25}`, TEAL, 1.4)
      + [[-38, 26], [-27, 21], [-5, 22], [6, 27], [17, 24], [28, 26], [39, 25]].map(([a, b]) => dot([TEAL, ''], x + a, y + b, 2.6)).join('') + dot(['#fdba74', WARM], x - 16, y + 7, 3.4),
    D7: (x, y) => box('steel', x - 6, y + 2, 48, 42, 3, 1.4) + box(['#ffffff', SLATE], x, y + 8, 26, 30, 2) + line(`M${x + 21} ${y + 20}v8`, SLATE, 2.6) + `<path d="M${x + 27} ${y + 19} v-4 a5 5 0 0 1 10 0 v4" fill="none" stroke="${AMBER}" stroke-width="2.2"/><rect x="${x + 24}" y="${y + 19}" width="16" height="13" rx="2" fill="${AMBER}"/>`
      + `<rect x="${x - 48}" y="${y + 10}" width="22" height="26" rx="2" fill="#ffffff" stroke="${INK_2}" stroke-width="1.3"/>` + [17, 23, 29].map(d => line(`M${x - 44} ${y + d}h14`, INK_2, 1.2)).join('') + go(x - 24, y + 23, x - 13, y + 23, WARM, 1.8) + line(`M${x - 10} ${y + 13}v20`, WARM, 3),
    D8: (x, y) => [[-44, 1], [24, 1], [-44, 27], [24, 27]].map(([a, b]) => box('steel', x + a, y + b, 20, 17, 2) + box(['#ffffff', SLATE], x + a + 4, y + b + 3, 12, 6, 1, 0.9)).join('') + box(['#ccfbf1', TEAL], x - 12, y + 12, 24, 21, 3, 1.6) + tick(x + 0.5, y + 23, 0.9, TEAL) + [[-13, 17, -22, 11], [13, 17, 22, 11], [-13, 28, -22, 34], [13, 28, 22, 34]].map(([a, b, c, d]) => go(x + a, y + b, x + c, y + d, GO, 1.4)).join('')
  };
  const keys = ['D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8'];
  const y1 = py + 16, y2 = y1 + ch + 30;
  keys.forEach((k, i) => {
    const x = x0 + (i % 4) * (cw + gap), y = i < 4 ? y1 : y2, on = k === 'D7';
    band += card(x, y, cw, ch, on ? AMBER_XL : LIGHT, on ? AMBER : LINE, 6) + art[k](x + cw / 2, y + 8)
      + breakAt(x + cw / 2, y + 70, k === 'D8' ? `${L('D8')} ${L('D8b')}` : L(k), '（', cw - 14, 10.5, on ? AMBER : INK, 'middle', 700).svg;
    if (i % 4 < 3) band += arrow(x + cw + 1, y + ch / 2, x + cw + gap - 1, y + ch / 2, TEAL, 1.3);
  });
  // D4 到 D5：往下、沿兩列之間走回左邊，不再斜穿整個面板
  const xa4 = x0 + 3 * (cw + gap) + cw / 2, xa5 = x0 + cw / 2, ym = y1 + ch + 14;
  band += `<path d="M${xa4} ${y1 + ch + 1} V${ym} H${xa5} V${y2 - 6}" fill="none" stroke="${TEAL}" stroke-width="1.3" stroke-linejoin="round"/>` + arrow(xa5, y2 - 9, xa5, y2 - 1, TEAL, 1.3);
  // D7 警示框
  const wx = 196, ww = 420, w1 = para(wx + 30, y2 + ch + 40, L('warn1'), ww - 40, 10.5, RED, 'start', 700);
  const w2 = para(wx + 30, y2 + ch + 46 + w1.height, L('warn2'), ww - 40, 10.5, TEAL, 'start', 700);
  const wy = y2 + ch + 18, wh = 32 + w1.height + w2.height;
  const d7x = x0 + 2 * (cw + gap) + cw / 2;
  band += `<path d="M${d7x} ${y2 + ch} V${wy}" stroke="${AMBER}" stroke-dasharray="3 2"/>` + card(wx, wy, ww, wh, '#fff1f2', RED, 6)
    + xmark(wx + 16, y2 + ch + 36, 4, RED) + w1.svg + tick(wx + 16, y2 + ch + 42 + w1.height, 0.9) + w2.svg;
  const bottom = wy + wh + 12;
  svg += card(16, py, 608, bottom - py, '#ffffff', AMBER) + band;
  const pairs = [y1, y2].flatMap(y => [27.2, 327.2].map(x => `v${x} ${y - 0.8} 285.6 ${ch + 1}`)).join(';').slice(1);
  return { svg, height: bottom + 12, phone: `${tree.phone};${pairs};205 ${wy + 8} ${en ? 335 : 265} ${(wh - 12).toFixed(1)}` };
}

// ch18 定量物理定律：上半是三條定律的案例卡片，第二、三張用圈字母 A、B 對應下方兩格。
// A 動態 PAT：窄鐘形直方圖、中位數、兩側動態鐵籠、更外側的產品規格上限；一格最矮的孤立長條落在鐵籠與規格上限之間，被剔除。
// B 空間鄰近：一團叢集缺陷邊緣、仍然通過測試的晶粒被框起來（技術審查修正：不畫成四周全被包圍；不放 ± 6 這類數學式數值）
function patScreens(spec, en, kit) {
  const { L, t, para, mark } = tools(spec, en, kit);
  const tree = caseRow({ L, para, mark }, 'root', [['b0', 'l0', sharedTool()], ['b1', 'l1', tightCage()], ['b2', 'l2', nearCluster()]], [1, 2], { letters: true });
  const py = tree.bottom + 22;
  let svg = tree.svg;
  // A：動態 PAT 直方圖
  const yb = py + 150, cx = 128, bw = 6.5;
  // 直方圖每格半個標準差；鐵籠畫在中位數兩側各 12 格，也就是正文的六個標準差（4.5.0：原本只有三到四個）
  const hs = Array.from({ length: 13 }, (_, i) => +(64 * Math.exp(-(((i - 6) / 2) ** 2) / 2)).toFixed(1));
  let a = mark(30, py + 20, 'A') + para(46, py + 24, L('b1'), 250, 11, AMBER, 'start', 800).svg;
  a += hs.map((h, i) => `<rect x="${(cx + (i - 6.5) * bw).toFixed(1)}" y="${yb - h}" width="${bw}" height="${h}" fill="${TEAL_XL}" stroke="${TEAL}" stroke-width=".8"/>`).join('');
  const lo = 50, hi = 206, usl = 272, mx = 236;
  a += `<path d="M${cx} ${py + 80} V${yb}" stroke="${TEAL}" stroke-width="1.6"/><path d="M${lo} ${py + 80} V${yb} M${hi} ${py + 80} V${yb}" stroke="${HOT}" stroke-width="1.6" stroke-dasharray="5 3"/><path d="M${usl} ${py + 62} V${yb}" stroke="${INK_2}" stroke-width="2"/>`;
  a += `<rect x="${mx - 4}" y="${yb - 5}" width="8" height="5" fill="${BAD}" stroke="${BAD_S}"/><rect x="${mx - 8}" y="${yb - 10}" width="16" height="14" rx="2" fill="none" stroke="${RED}" stroke-width="1.6"/>`;
  a += `<path d="M30 ${yb} H306" stroke="${INK_2}"/>` + t(306, yb + 15, L('leak'), 10, MUTED, 'end', 600);
  a += t(cx, py + 74, L('median'), 10, TEAL, 'middle', 700) + t(hi, py + 74, L('cage'), 10, '#9a3412', 'middle', 700) + t(306, py + 56, L('usl'), 10, INK_2, 'end', 700);
  const m1 = para(36, yb + 36, L('maverick'), 266, 10.5, RED, 'start', 800);
  let my = yb + 36 + m1.height;
  const m2 = para(36, my, L('deviate'), 266, 10, INK_2, 'start'); my += m2.height;
  const m3 = para(36, my, L('within'), 266, 10, INK_2, 'start'); my += m3.height + 2;
  const m4 = para(36, my, L('screen'), 266, 10.5, RED, 'start', 800); my += m4.height;
  a += `<path d="M${mx} ${yb + 5} V${yb + 32} H${36 + textW(L('maverick'), 10.5) * 1.06 + 8}" fill="none" stroke="${RED}" stroke-dasharray="2 2"/>` + m1.svg + m2.svg + m3.svg + m4.svg;
  // B：空間鄰近篩選
  let b = mark(338, py + 20, 'B') + para(354, py + 24, L('b2'), 260, 11, AMBER, 'start', 800).svg;
  // 4.5.0：圈出來的是叢集旁鄰居壞得最多的兩顆好晶粒（周圍八格有五格壞）；虛線圓是計算鄰居的範圍
  const gx = 346, gy = py + 54, cwd = 25, chh = 20, cols = 9, nrow = 7;
  const bad = new Set(['5,1', '6,1', '4,2', '5,2', '6,2', '3,3', '4,3', '5,3', '6,3', '7,3', '8,3', '5,4', '6,4', '5,5']), wounded = ['7,2', '4,4'];
  for (let r = 0; r < nrow; r++) for (let c = 0; c < cols; c++) {
    const k = `${c},${r}`, isBad = bad.has(k);
    b += `<rect x="${gx + c * cwd}" y="${gy + r * chh}" width="${cwd - 2}" height="${chh - 2}" rx="1.5" fill="${isBad ? BAD : TEAL_XL}" stroke="${isBad ? BAD_S : TEAL}" stroke-width=".8"/>`;
  }
  b += wounded.map(k => { const [c, r] = k.split(',').map(Number), x = gx + c * cwd, y = gy + r * chh; return `<ellipse cx="${x + cwd / 2 - 1}" cy="${y + chh / 2 - 1}" rx="${cwd * 1.62}" ry="${chh * 1.62}" fill="none" stroke="${INK_2}" stroke-width="1.2" stroke-dasharray="3 3"/><rect x="${x - 1.5}" y="${y - 1.5}" width="${cwd + 1}" height="${chh + 1}" rx="2" fill="${TEAL_XL}" stroke="${RED}" stroke-width="2.4"/>`; }).join('');
  const gr = gx + cols * cwd;
  // 叢集缺陷標在格子上方，引線直落到叢集最上面一格；兩顆半傷晶粒的引線從右側與下方繞出，不穿過叢集
  b += `<path d="M${gx + 5.5 * cwd - 1} ${gy - 3} V${gy + chh + 1}" stroke="${MUTED}" stroke-dasharray="2 2"/>` + t(gx + 5.5 * cwd - 1, gy - 7, L('cluster'), 10.5, BAD_S, 'middle', 700);
  const ly0 = gy + nrow * chh + 8, xa = gx + 4.5 * cwd - 1, xb = gr + 10;
  const wl = para(xa + 20, ly0 + 18, L('walking'), 250, 10.5, RED, 'middle', 800);
  b += `<path d="M${xa} ${gy + 5 * chh - 0.5} V${ly0} H${xb} V${gy + 2.5 * chh - 1} H${gx + 8 * cwd - 0.5}" fill="none" stroke="${RED}" stroke-width="1.2" stroke-dasharray="2 2"/>` + wl.svg;
  const bottom = Math.max(my, ly0 + 18 + wl.height) + 10;
  svg += card(16, py, 300, bottom - py, '#ffffff', AMBER) + card(324, py, 300, bottom - py, '#ffffff', AMBER) + a + b;
  return { svg, height: bottom + 12, phone: [tree.phone, ...[15.2, 323.2].map(x => `${x} ${py - 0.8} 301.6 ${(bottom - py + 1.6).toFixed(1)}`)].join(';') };
}

// ── 小場景（4.5.0）：異常處理六步、工程變更四步、三類失效與對策 ──
// 橘色的晶圓盒是可能受影響的批；box、foup 等工具來自 scenes.js
const lotBox = (x, y, hot = false, k = 0.5) => box(hot ? ['#fdba74', WARM] : ['#ffffff', SLATE], x, y, 40 * k, 34 * k, 2.5, 1.2) + line(`M${x + 13 * k} ${y}v${-5 * k}h${14 * k}v${5 * k}`, hot ? WARM : SLATE, 1.2) + [10, 18, 26].map(d => line(`M${x + 8 * k} ${y + d * k}h${24 * k}`, hot ? WARM : TEAL, 1.3)).join('');
const lockAt = (x, y, c = GO, k = 1) => line(`M${x - 3.6 * k} ${y}v${-3 * k}a${3.6 * k} ${3.6 * k} 0 0 1 ${7.2 * k} 0v${3 * k}`, c, 1.7) + box([c, ''], x - 5.6 * k, y, 11.2 * k, 8.4 * k, 1.5);
const barrier = (x, y, h = 34) => line(`M${x} ${y}v${h}M${x + 14} ${y}v${h}`, INK_2, 2.2) + [4, 15].map(d => box(['#ffffff', WARM], x - 5, y + d, 24, 7, 1.5, 1.4) + line(`M${x} ${y + d + 7}l5 -7M${x + 9} ${y + d + 7}l5 -7`, WARM, 2.2)).join('');
const runTool = (x, y, lamp) => machine(x, y, 38, 36, lamp) + oval('si', x + 19, y + 29, 12, 2.6);
const truck = (x, y) => box('steel', x, y, 28, 20, 1.5, 1.4) + shape('steel', `M${x + 28} ${y + 6}h9l6 7v7h-15Z`, 1.4) + box(['#ffffff', SLATE], x + 31, y + 8.5, 6, 5, 0.5, 1) + [8, 35].map(d => dot(['#ffffff', INK_2], x + d, y + 21, 4, 2)).join('');
// 發現異常：機台亮警示燈，管制圖上有一點跳出界限
const detectJump = () => runTool(8, 38, WARM) + box(['#ffffff', SLATE], 56, 10, 86, 66, 3) + line('M60 26h78M60 62h78', WARM, 1.5, '4 3') + line('M60 44h78', TEAL, 1) + line('M66 46L77 41 88 47 99 42 110 45 124 17', BEAM, 1.4)
  + [[66, 46], [77, 41], [88, 47], [99, 42], [110, 45]].map(([x, y]) => dot([BEAM, ''], x, y, 2.9)).join('') + dot(['#fdba74', WARM], 124, 17, 4.4, 1.6);
// 擋住影響：柵欄放在機台前，後面的批停下來，機台停用
const stopLots = () => line('M6 78H144', '#94a3b8', 3) + [8, 33, 58].map(x => lotBox(x, 58)).join('') + barrier(88, 44) + runTool(108, 42, WARM) + noMark(127, 20, 9);
// 找出範圍：從最後一次確認正常（打勾）往後，經過機台的批全部框進來
const scopeBack = () => line('M6 56H144', '#94a3b8', 3) + [5, 25].map(x => lotBox(x, 38, false, 0.42)).join('') + okMark(53, 47, 8) + [66, 86, 106].map(x => lotBox(x, 38, true, 0.42)).join('') + shape(['#ffffff', WARM], 'M136 37l8 14.5h-16Z', 1.6) + line('M136 42.5v4', WARM, 1.6)
  + line('M53 62v10H136V62', WARM, 2) + go(118, 22, 66, 22, WARM, 2.2) + line('M53 34V18', GO, 1.6, '3 2.5');
// 判定處置：同一批分到三條路——繼續往前、繞回去重做、丟進報廢箱
const sortTracks = () => lotBox(6, 36) + line('M28 45H46M46 45C58 45 56 18 70 18H96M46 45H92M46 45C58 45 56 72 70 72H100', '#94a3b8', 2.4) + oval('si', 84, 14, 13, 4) + go(100, 18, 120, 18, GO, 2.4) + okMark(134, 18)
  + oval('si', 80, 41, 13, 4) + line('M94 45h20a8.5 8.5 0 0 0 0 -17h-14', '#b45309', 2.4) + shape(['#b45309', ''], 'M92 28l10 -5v10Z') + oval(['#fdba74', WARM], 84, 67, 13, 4) + shape('steel', 'M108 62h28l-3 24h-22Z') + line('M104 62h36', SLATE, 2.6) + noMark(122, 74, 7);
// 根本原因：放大鏡找到腔體氣體管路上那個漏氣的閥
const valveAt = (x, y, m = 'steel') => shape(m, `M${x - 9} ${y - 6}L${x + 9} ${y + 6}V${y - 6}L${x - 9} ${y + 6}Z`) + line(`M${x} ${y}V${y - 10}M${x - 6} ${y - 10}h12`, SLATE, 2.2);
const chamberBox = () => box('steel', 84, 14, 58, 68, 4, 1.4) + box(['#ede9fe', ION], 92, 22, 42, 34, 2) + box('gate', 98, 26, 30, 5, 1) + oval('si', 113, 60, 19, 4) + box('gate', 100, 63, 26, 9, 1);
const leakFound = () => chamberBox() + line('M6 40H84', '#94a3b8', 5) + valveAt(40, 40, ['#fdba74', WARM]) + line('M50 34q4 -5 1 -10M56 35q5 -5 2 -12M44 49q4 5 1 10', WARM, 1.7) + `<circle cx="42" cy="38" r="23" fill="none" stroke="${BEAM}" stroke-width="3"/>` + line('M58 55L72 72', BEAM, 5);
// 防止再發：閥換好並加上互鎖，漏氣時機台不能開；管制圖維持平穩
const interlocked = () => chamberBox() + line('M6 24H84', '#94a3b8', 5) + valveAt(30, 24) + line('M30 30V40H62V24', GO, 1.8, '3 2') + lockAt(62, 18, GO, 1.4) + box(['#ffffff', SLATE], 6, 48, 70, 34, 2) + line('M10 54h62M10 76h62', WARM, 1.3, '4 3') + line('M14 66l9 -3 9 4 9 -3 9 2 9 -3 9 2', TEAL, 1.3)
  + [[14, 66], [23, 63], [32, 67], [41, 64], [50, 66], [59, 63], [68, 65]].map(([x, y]) => dot([TEAL, ''], x, y, 2.5)).join('');
// 評估風險：配方旋鈕一動，三支錶（電性、良率、可靠度）的指針都可能跟著動
const riskDials = () => { const g = (x, deg, icon) => { const a = deg * Math.PI / 180; return line(`M${x - 17} 58a17 17 0 0 1 34 0`, '#94a3b8', 5) + line(`M${x + 8.5} 43.3a17 17 0 0 1 8.5 14.7`, WARM, 5) + line(`M${x} 58l${(14 * Math.sin(a)).toFixed(1)} ${(-14 * Math.cos(a)).toFixed(1)}`, INK_2, 2.2) + dot([INK_2, ''], x, 58, 2.8) + icon; };
  return [-135, -90, -45, 0, 45, 90, 135].map(d => { const a = d * Math.PI / 180; return line(`M${(75 + 13 * Math.sin(a)).toFixed(1)} ${(18 - 13 * Math.cos(a)).toFixed(1)}l${(3 * Math.sin(a)).toFixed(1)} ${(-3 * Math.cos(a)).toFixed(1)}`, SLATE, 1.3); }).join('') + dot(['#fde68a', '#b45309'], 75, 18, 10, 1.8) + line('M75 18l6 -6', '#b45309', 2.8) + line('M60 27L34 38M75 32V38M90 27L116 38', '#b45309', 1.5, '3 2')
    + g(25, 28, line('M14 78h6v-8h10v8h6', BEAM, 1.8)) + g(75, -18, wafer(75, 74, 10.5, 4, (i, j) => (i === 2 && j === 1 ? 'hot' : 'die'))) + g(125, 52, box('mold', 116, 68, 18, 12, 1.5) + line('M120 68v-3M125 68v-3M130 68v-3M120 83v-3M125 83v-3M130 83v-3', SLATE, 1.5)); };
// 實驗批：同一批分成舊條件與新條件兩組，再比較結果
const splitGroups = () => lotBox(6, 34, false, 0.6) + line('M32 45H40M40 45C50 45 46 22 58 22M40 45C50 45 46 68 58 68', '#94a3b8', 2) + [0, 1, 2].map(k => oval('si', 74, 26 - k * 6, 13, 4) + oval(['#99f6e4', TEAL], 74, 74 - k * 6, 13, 4)).join('') + go(90, 21, 101, 21, SLATE, 1.8) + go(90, 68, 101, 68, GO, 1.8)
  + axes(106, 8, 34, 74) + box('si', 111, 44, 11, 38) + box(['#99f6e4', TEAL], 126, 38, 11, 44) + line('M109 60h30', '#94a3b8', 1, '2 2');
// 可靠度測試：封裝好的晶片插在測試板上，放進加熱的烘箱
const ovenStress = () => box('steel', 8, 8, 112, 76, 5, 1.6) + box(['#fff4ea', SLATE], 16, 16, 84, 60, 3, 1.4) + [38, 64].map(y => box('board', 22, y, 72, 4, 1) + [28, 45, 62, 79].map(x => box('mold', x, y - 8, 11, 7, 1) + line(`M${x + 2.5} ${y - 1}v2M${x + 8.5} ${y - 1}v2`, SLATE, 1.2)).join('')).join('')
  + [30, 52, 74].map(x => line(`M${x} 75c-3 -2 3 -4 0 -7`, WARM, 1.5)).join('') + line('M106 40v12', SLATE, 3) + line('M131 66V26a4.5 4.5 0 0 1 9 0V66', INK_2, 1.5) + dot(['#fdba74', WARM], 135.5, 73, 7.5, 1.6) + box([WARM, ''], 133.4, 34, 4.2, 34);
// 通過審核：文件蓋上核可章，柵欄升起，批才進產線；另一份通知寄給客戶
const gateOpen = () => box(['#ffffff', INK_2], 8, 6, 38, 48, 2, 1.4) + [15, 22, 29].map(y => line(`M14 ${y}h26`, '#94a3b8', 1.6)).join('') + okMark(36, 43, 9.5) + line('M6 82H144', '#94a3b8', 3) + lotBox(14, 62) + go(38, 72, 56, 72, GO, 2.2) + box('steel', 62, 52, 9, 30, 1.5) + line('M66 54L88 18', WARM, 4) + line('M71 46l5 -8M79 33l4 -7', '#ffffff', 4)
  + runTool(100, 46, '#15803d') + box(['#ffffff', BEAM], 104, 8, 34, 22, 2, 1.6) + line('M104 10l17 12 17 -12', BEAM, 1.6);
// 姊妹批漏網：只鎖住眼前這一批，先前經過同一腔體的批已經往貨車走
const sistersEscape = () => runTool(6, 42, WARM) + line('M44 80H146M62 38H146', '#94a3b8', 3) + lotBox(50, 61, true) + lockAt(60, 47, INK_2, 1.2) + lotBox(77, 63, true, 0.42) + [14, 56].map(y => truck(100, y) + [106, 117].map(x => box(['#fdba74', WARM], x, y + 5, 8, 10, 1, 1)).join('')).join('') + lotBox(72, 21, true, 0.42);
// 章魚防堵：從最後一次正常（打勾）往後，同一腔體的批全部上鎖，貨車也攔下來
const octopusHold = () => machine(56, 15, 38, 26, WARM) + oval('si', 75, 35.5, 11, 2.2) + [17, 43, 69, 95].map(x => line(`M75 41C75 54 ${x + 10} 46 ${x + 10} 57`, GO, 2)).join('') + [17, 43, 69, 95].map(x => lotBox(x, 62, true) + lockAt(x + 19, 71, GO, 0.95)).join('') + okMark(11, 46, 7) + line('M11 54V85H118', GO, 1.8) + barrier(127, 52, 32);
// 邊際晶粒流出：閘極氧化層比別人薄（放大圈），探針測試仍然過關，跟著好晶粒往前走
const marginalPass = () => line('M6 82H144', '#94a3b8', 3) + [8, 34, 60, 122].map(x => box('die', x, 66, 15, 13, 1)).join('') + box(['#99f6e4', WARM], 91, 66, 15, 13, 1, 2) + box('steel', 86, 34, 25, 16, 2) + box('dark', 91, 50, 15, 5, 1) + line('M95 55l1.5 10M102 55l-1.5 10', SLATE, 1.6) + okMark(98.5, 20, 9) + go(120, 56, 142, 56, SLATE, 1.8)
  + `<circle cx="44" cy="30" r="25" fill="#ffffff" stroke="${WARM}" stroke-width="1.8"/>` + line('M65 44L91 67', WARM, 1.6) + shape('si', 'M21 38h46a25 25 0 0 1 -46 0Z') + box('ox', 26, 34, 12, 4, 0, 1) + box('ox', 38, 36.4, 12, 1.6, 0, 1) + box('ox', 50, 34, 12, 4, 0, 1) + shape('gate', 'M26 16h36v18h-12v2.4h-12V34h-12Z') + line('M44 35l-3 4 5 3 -4 5', WARM, 2);
// 剔除：動態界限外的離群晶粒，以及被壞晶粒包圍的好晶粒，都打上墨點
const inkOut = () => { const bad = new Set(['4,1', '5,1', '3,2', '5,2', '3,3', '4,3', '5,3']); const ink = new Set(['4,2', '2,5']), s = 76 / 8; return wafer(48, 45, 38, 8, (i, j) => (bad.has(`${i},${j}`) ? 'hot' : 'die')) + [...ink].map(k => { const [i, j] = k.split(',').map(Number); return dot([INK, ''], 10 + (i + 0.5) * s, 7 + (j + 0.5) * s, 3.6); }).join('')
  + line('M92 74H146', SLATE, 1.4) + shape(['#99f6e4', TEAL], 'M96 74C104 74 104 30 111 30S118 74 126 74Z', 1.6) + line('M129 26V78', WARM, 1.8, '4 3') + dot([INK, ''], 138, 70, 3.8) + noMark(138, 52, 7); };
// 下游崩跌：前站改了配方、當站看來正常；同一片膜到後站蝕刻，孔壁被吃寬、底部打穿
const downstreamFail = () => box('si', 6, 66, 52, 14) + box('nit', 6, 46, 52, 20) + okMark(18, 24, 8) + dot(['#fde68a', '#b45309'], 42, 24, 9, 1.8) + line('M42 24l6 -5', '#b45309', 2.6) + go(62, 56, 78, 56, SLATE, 2)
  + box('si', 84, 66, 60, 14) + box('nit', 84, 46, 60, 20) + shape(['#fff4ea', WARM], 'M106 45C97 54 101 68 106 73H122C127 68 131 54 122 45Z', 1.8) + line('M107.5 45h13', '#fff4ea', 3) + box('res', 84, 40, 22, 6) + box('res', 122, 40, 22, 6) + [110, 114, 118].map(x => go(x, 16, x, 60, ION, 1.5)).join('') + noMark(136, 20, 8);
// 三批全流程驗證：三批各自走完整條產線，每一批最後都合格才切換
const threeLots = () => [16, 42, 68].map(y => lotBox(6, y - 7, false, 0.46) + line(`M26 ${y}H122`, GO, 2)).join('') + [40, 66, 92].map((x, i) => box('steel', x, 5, 16, 74, 3, 1.3) + [16, 42, 68].map(y => box([['#fde68a', '#b45309'], ['#ede9fe', ION], ['#e0f2fe', BEAM]][i], x + 3, y - 6, 10, 12, 1.5, 1.2)).join('')).join('') + [16, 42, 68].map(y => okMark(134, y, 8.5)).join('');

export const PICTORIALS = { detectJump, stopLots, scopeBack, sortTracks, leakFound, interlocked, riskDials, splitGroups, ovenStress, gateOpen, sistersEscape, octopusHold, marginalPass, inkOut, downstreamFail, threeLots, suspectScope, dispositions, ocapCard, holdLines, eightD, patScreens };
export { suspectScope, dispositions, ocapCard, holdLines, eightD, patScreens };
