// ch18 的段落實物示意圖繪製函式（自 pictorials.js 依章拆出，函式內容未改）；共用配色與工具在 pictorials/shared.js。
// 章節頁經 section-diagrams.js 的 loadSectionDiagrams 只載入本章這一檔。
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
  RESIST,
  tools,
  VIOLET,
  GREEN,
  hatched,
  ORANGE_L,
  card,
  tick,
  xmark,
  glyph,
  treeRow,
  thinArrow,
  HOT,
  BAD,
  BAD_S,
  person,
  flag,
  fence,
  lotAt,
  phoneIcon,
  treeRows
} from './shared.js';


// ch18 找出影響範圍：時間軸往回找到最後一次確認正常（控片量測合格）的時間點，之後經過這台機台的晶圓都列入可疑範圍；
// 只擋發現當下的晶圓會漏掉更早受影響的晶圓；檢查越頻繁，範圍越小（技術審查修正：不知道從何時開始，用均勻斜線，不用由淡到深的漸層）
function suspectScope(spec, en, kit) {
  const { L, t, para, lead } = tools(spec, en, kit);
  const y0 = 12, last = 350, alarm = 590;
  const lastGood = para(last, y0 + 14, L('lastGood'), 200, 11, INK, 'middle', 700), found = para(624, y0 + 14, L('found'), 150, 11, RED, 'end', 700);
  const yE = y0 + 14 + Math.max(lastGood.height, found.height) + 6;
  const earlier = para(472, yE, L('earlier'), 200, 10.5, INK_2, 'middle');
  const bandTop = yE + earlier.height - 4, yA = bandTop + 34;
  let svg = lastGood.svg + found.svg + earlier.svg;
  svg += hatched(last + 10, bandTop, alarm - last - 24, 24, '#fff7ed', '#fdba74') + `<rect x="${last + 10}" y="${bandTop}" width="${alarm - last - 24}" height="24" fill="none" stroke="${ORANGE_L}"/>`;
  const qx = (last + alarm) / 2, qy = bandTop + 12;
  svg += `<circle cx="${qx}" cy="${qy}" r="10" fill="#ffffff" stroke="${RED}"/><path d="M${qx - 3.5} ${qy - 3} q0 -4 3.5 -4 q3.5 0 3.5 3.5 q0 2.5 -3.5 3.8 v2" fill="none" stroke="${RED}" stroke-width="1.6" stroke-linecap="round"/><circle cx="${qx}" cy="${qy + 5.6}" r="1.1" fill="${RED}"/>`;
  svg += lead(last, y0 + 14 + lastGood.height - 6, last, yA - 11) + lead(alarm, y0 + 14 + found.height - 6, alarm, yA - 12);
  // 機台與時間軸
  const axis = (y, checks, scopeFrom) => {
    let o = `<path d="M70 ${y} H${alarm + 14}" stroke="${INK_2}" stroke-width="1.5"/>`;
    for (let x = 82; x < alarm - 14; x += 24) if (!checks.some(c => Math.abs(c - x) < 12)) {
      const sus = x > scopeFrom;
      o += `<rect x="${x - 6}" y="${y - 5}" width="12" height="10" rx="2" fill="${sus ? AMBER_XL : LIGHT}" stroke="${sus ? RED : MUTED}" stroke-width="${sus ? 1.5 : 1}"/>`;
    }
    o += checks.map(c => `<circle cx="${c}" cy="${y}" r="9" fill="#ffffff" stroke="${GREEN}" stroke-width="1.4"/>` + tick(c + 0.5, y + 0.5, 0.75)).join('');
    o += `<path d="M${alarm} ${y - 11} l10 18 h-20 z" fill="#fff1f2" stroke="${RED}" stroke-width="1.4" stroke-linejoin="round"/><path d="M${alarm} ${y - 5} v6 M${alarm} ${y + 3.5} v.5" stroke="${RED}" stroke-width="1.8" stroke-linecap="round"/>`;
    return o;
  };
  svg += `<rect x="16" y="${yA - 20}" width="40" height="34" rx="4" fill="${LIGHT}" stroke="${INK_2}"/><rect x="22" y="${yA - 14}" width="16" height="10" fill="#ffffff" stroke="${INK_2}"/><path d="M56 ${yA} H70" stroke="${INK_2}" stroke-width="1.5"/>`;
  svg += axis(yA, [110, last], last);
  svg += t(110, yA + 26, L('monitor'), 10.5, GREEN, 'middle', 600);
  // 只擋發現當下：灰色虛線小括號；列入可疑範圍：從最後一次確認正常到發現異常
  const miss = para(alarm - 64, yA + 24, en ? `${L('missA')} ${L('missB')}` : `${L('missA')}，${L('missB')}`, 230, 10.5, MUTED, 'end');
  svg += `<path d="M${alarm - 54} ${yA + 10} v6 H${alarm + 8} v-6" fill="none" stroke="${MUTED}" stroke-width="1.4" stroke-dasharray="3 2"/>` + miss.svg;
  const yB = yA + 24 + miss.height + 8;
  svg += `<path d="M${last} ${yB - 7} V${yB} H${alarm + 8} V${yB - 7}" fill="none" stroke="${RED}" stroke-width="1.8"/>`;
  const sus = para((last + alarm) / 2, yB + 18, en ? `${L('after')} ${L('suspect')}` : `${L('after')}，${L('suspect')}`, 300, 11, RED, 'middle', 700);
  svg += sus.svg;
  // 第二條：檢查加倍頻繁，可疑範圍變短
  const yC = yB + 18 + sus.height + 30;
  const freq = [110, 230, 350, 470];
  svg += t(70, yC - 16, L('frequent'), 11, TEAL, 'start', 700) + axis(yC, freq, 470);
  svg += `<path d="M470 ${yC + 10} V${yC + 17} H${alarm + 8} V${yC + 10}" fill="none" stroke="${RED}" stroke-width="1.8"/>`;
  // 履歷：查出異常期間經過這台機台、這個腔體的晶圓
  const yD = yC + 44;
  svg += `<ellipse cx="28" cy="${yD - 12}" rx="10" ry="3.5" fill="${BLUE_XL}" stroke="${BLUE}"/><path d="M18 ${yD - 12} V${yD + 1} A10 3.5 0 0 0 38 ${yD + 1} V${yD - 12}" fill="${BLUE_XL}" stroke="${BLUE}"/><path d="M18 ${yD - 5.5} A10 3.5 0 0 0 38 ${yD - 5.5}" fill="none" stroke="${BLUE}"/>`;
  const hist = para(46, yD, en ? `${L('history')}: ${L('which')}` : `${L('history')}：${L('which')}`, 570, 11, BLUE, 'start', 600);
  return { svg: svg + hist.svg, height: yD + hist.height + 2 };
}

// ch18 判定：四種處置各配小圖；MRB 不畫在決策點上，放在一側以虛線連到決策點，只在影響較大或不確定時召開（技術審查修正）；
// 重工只畫微影光阻剝除重塗；報廢用打叉的晶圓，不用回收符號
function dispositions(spec, en, kit) {
  const { L, t, para, lines, arrow, icon } = tools(spec, en, kit);
  const y0 = 12, rx = 232, rw = 392;
  const rows = [['release', 'releaseMeans', 'releaseWhen'], ['rework', 'reworkMeans', 'reworkWhen'], ['scrap', 'scrapMeans', 'scrapWhen'], ['cond', 'condMeans', 'condWhen']];
  const heights = rows.map(([a, b, c]) => 14 + para(0, 0, L(a), 300, 12, INK, 'start', 700).height + para(0, 0, L(b), 300, 10.5).height + para(0, 0, L(c), 300, 10.5).height + 8);
  const rh = Math.max(64, ...heights);
  const art = [
    (x, y) => arrow(x, y, x + 44, y, GREEN, 2.4) + `<circle cx="${x + 54}" cy="${y}" r="9" fill="#f0fdf4" stroke="${GREEN}"/>` + tick(x + 54.5, y + 0.5, 0.75),
    (x, y) => `<path d="M${x + 52} ${y - 8} C${x + 52} ${y - 22} ${x + 14} ${y - 22} ${x + 14} ${y - 10}" fill="none" stroke="${AMBER}" stroke-width="1.8"/>` + arrow(x + 14, y - 12, x + 14, y - 6, AMBER, 1.8)
      + `<rect x="${x + 2}" y="${y + 8}" width="24" height="9" fill="${SI}" stroke="${INK_2}"/><rect x="${x + 2}" y="${y}" width="24" height="8" fill="none" stroke="${AMBER}" stroke-dasharray="3 2"/>` + xmark(x + 14, y + 4, 3)
      + arrow(x + 29, y + 8, x + 37, y + 8, INK_2, 1.3) + `<rect x="${x + 40}" y="${y + 8}" width="24" height="9" fill="${SI}" stroke="${INK_2}"/><rect x="${x + 40}" y="${y}" width="24" height="8" fill="${RESIST}" stroke="${AMBER}"/>`,
    (x, y) => `<circle cx="${x + 30}" cy="${y}" r="17" fill="#e2e8f0" stroke="${INK_2}"/>` + xmark(x + 30, y, 9),
    (x, y) => arrow(x, y + 4, x + 40, y + 4, AMBER, 2.4) + icon('tag', x + 2, y - 16, 16, AMBER) + icon('search', x + 40, y - 12, 20, AMBER)
  ];
  let svg = '';
  rows.forEach(([a, b, c], i) => {
    const y = y0 + i * (rh + 8), mid = y + rh / 2;
    svg += card(rx, y, rw, rh) + art[i](rx + 10, mid) + `<path d="M118 ${y0 + 30} H216 V${mid} H${rx}" fill="none" stroke="${TEAL}" stroke-width="1.4"/>`;
    const n1 = para(rx + 84, y + 20, L(a), 300, 12, INK, 'start', 700);
    const p2 = para(rx + 84, y + 20 + n1.height + 2, L(b), 300, 10.5, INK, 'start');
    const p3 = para(rx + 84, y + 20 + n1.height + 2 + p2.height, L(c), 300, 10.5, TEAL, 'start');
    svg += n1.svg + p2.svg + p3.svg;
  });
  // 決策點：一批晶圓走到這裡，決定命運
  svg += `<rect x="24" y="${y0 + 18}" width="34" height="26" rx="3" fill="${LIGHT}" stroke="${INK_2}"/>` + [6, 12, 18].map(d => `<path d="M29 ${y0 + 18 + d} h24" stroke="${INK_2}"/>`).join('')
    + arrow(62, y0 + 31, 84, y0 + 31) + `<path d="M101 ${y0 + 14} L118 ${y0 + 31} L101 ${y0 + 48} L84 ${y0 + 31} Z" fill="${TEAL_XL}" stroke="${TEAL}" stroke-width="1.4"/>`;
  // MRB：只在影響較大或不確定時召開，以虛線連到決策點
  const my = y0 + 92;
  const m1 = en ? para(28, my + 40, `${L('mrbWhen')}, ${L('mrbMeets')} ${L('mrbWho')}`, 180, 10.5, INK, 'start', 600) : lines(28, my + 40, [`${L('mrbWhen')}，`, L('mrbMeets')], 10.5, INK, 'start', 600);
  const m2 = en ? { svg: '', height: 0 } : para(28, my + 40 + m1.height + 4, L('mrbWho'), 180, 10.5, INK_2, 'start');
  const m3 = para(28, my + 40 + m1.height + m2.height + 8, L('mrbCustomer'), 180, 10.5, MUTED, 'start');
  const mh = 40 + m1.height + m2.height + m3.height + 6;
  svg += `<path d="M101 ${y0 + 48} V${my}" stroke="${PINK}" stroke-width="1.4" stroke-dasharray="4 3"/>` + card(16, my, 196, mh, PINK_L, PINK) + t(28, my + 22, L('mrb'), 13, PINK, 'start', 800) + m1.svg + m2.svg + m3.svg;
  const yb = Math.max(y0 + 4 * (rh + 8) - 8, my + mh) + 26;
  const fix = para(320, yb, en ? `${L('after')}, ${L('fix')}, ${L('confirm')}` : `${L('after')}、${L('fix')}，${L('confirm')}`, 580, 11, INK, 'middle', 700);
  svg += `<path d="M16 ${yb - 18} H624" stroke="${LINE}"/>` + fix.svg;
  return { svg, height: yb + fix.height };
}

// ch18 OCAP：左邊半夜當班的人與機台，中間一張事先寫好的 OCAP 卡（要檢查什麼、要做什麼、要通知誰，附正文例子），
// 卡底說明它不是事後的檢討報告；右邊不同班別的人拿同一張卡（技術審查修正：補上當下的行動指引與不同班別那句）
function ocapCard(spec, en, kit) {
  const { L, t, para, lines, icon } = tools(spec, en, kit);
  let svg = glyph('moon', 16, 14, 24, VIOLET) + para(46, 32, L('night'), 136, 11.5, VIOLET, 'start', 800).svg;
  svg += person(50, 76, 1.5, '#ede9fe', VIOLET) + `<rect x="86" y="64" width="62" height="58" rx="5" fill="${LIGHT}" stroke="${INK_2}"/><rect x="96" y="72" width="26" height="14" rx="2" fill="#ffffff" stroke="${INK_2}" stroke-width=".8"/><path d="M98 108 h40" stroke="${INK_2}"/>`;
  const sh = en ? para(16, 146, `${L('shift1')} ${L('shift2')}`, 172, 10.5, INK_2, 'start') : lines(16, 146, [L('shift1'), L('shift2')], 10.5, INK_2, 'start');
  svg += sh.svg;
  // 中：OCAP 卡
  const cx = 204, cw = 244;
  let y = 76, body = '';
  const row = (draw, k, c = INK) => { body += draw(cx + 14, y - 15) + t(cx + 42, y, L(k), 11.5, c, 'start', 700); };
  row((x, yy) => icon('search', x, yy, 20, TEAL), 'check'); y += 30;
  row((x, yy) => glyph('wrench', x, yy, 20, AMBER), 'todo');
  const ex = para(cx + 52, y + 22, L('example'), cw - 70, 10.5, AMBER, 'start', 600);
  body += `<rect x="${cx + 42}" y="${y + 8}" width="${cw - 56}" height="${ex.height + 10}" rx="4" fill="${AMBER_XL}" stroke="${AMBER_L}"/>` + ex.svg;
  y += ex.height + 44;
  row((x, yy) => phoneIcon(x, yy, BLUE), 'notify');
  const fy = y + 18, nr = para(cx + 34, fy + 20, L('notReport'), cw - 46, 10.5, MUTED, 'start'), mo = para(cx + 34, fy + 26 + nr.height, L('moment'), cw - 46, 10.5, TEAL, 'start', 700);
  body += `<path d="M${cx + 10} ${fy} H${cx + cw - 10}" stroke="${LINE}"/>` + xmark(cx + 20, fy + 16, 4, RED) + nr.svg + tick(cx + 20, fy + 22 + nr.height, 0.9) + mo.svg;
  const cb = fy + 26 + nr.height + mo.height - 4, ch = cb - 14;
  svg += card(cx, 14, cw, ch, '#fffdf5', AMBER, 8) + `<rect x="${cx + cw / 2 - 26}" y="8" width="52" height="12" rx="3" fill="${INK_2}"/>`
    + t(cx + 14, 44, L('ocap'), 16, AMBER, 'start', 800) + t(cx + 76, 43, L('advance'), 10.5, INK_2, 'start', 600) + body;
  // 右：不同班別、不同的人拿同一張卡
  const shifts = [['sun', AMBER, AMBER_XL], ['moon', VIOLET, '#ede9fe'], ['sun', AMBER, AMBER_XL]];
  shifts.forEach(([g, c, f], i) => {
    const px = 486 + i * 52;
    svg += glyph(g, px - 8, 26, 16, c) + person(px, 62, 1.25, f, c) + `<rect x="${px + 7}" y="70" width="14" height="18" rx="2" fill="#fffdf5" stroke="${AMBER}"/><path d="M${px + 10} 76 h8 M${px + 10} 80 h8 M${px + 10} 84 h6" stroke="${AMBER}" stroke-width=".8"/>`;
  });
  const same = para(538, 118, L('same'), 160, 11, TEAL, 'middle', 700);
  svg += same.svg;
  return { svg, height: Math.max(cb, 146 + sh.height, 118 + same.height) + 8 };
}

// ch18 Hold：兩條製程路線。Hold：第 2 站是有問題的機台被停用，排隊的批被擋住；已經過的批停在柵欄前，掛牌記錄原因與負責人、鎖頭表示授權才能解除。
// 預約 Hold：不畫停用；批先繼續走，經過量測站後在插旗的指定步驟自動停下，等量測結果出來再判斷（技術審查修正）
function holdLines(spec, en, kit) {
  const { L, t, para, icon } = tools(spec, en, kit);
  const sx = [44, 112, 180, 248, 316], lead = (x1, y1, x2, y2) => `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${MUTED}" stroke-dasharray="2 2"/>`;
  const st = (x, y, fill = '#ffffff', stroke = INK_2, op = 1) => `<circle cx="${x}" cy="${y}" r="12" fill="${fill}" stroke="${stroke}" stroke-width="1.3" opacity="${op}"/>`;
  const panel = (y, items) => {
    let o = '', yy = y;
    for (const [k, c, w, ic] of items) {
      const p = para(ic ? 398 : 372, yy, L(k), ic ? 226 : 252, 10.5, c, 'start', w);
      o += (ic ? ic(372, yy - 13) : '') + p.svg; yy += p.height + 8;
    }
    return { o, bottom: yy - 8 };
  };
  // 上：Hold
  const y1 = 92;
  let svg = t(16, 30, L('hold'), 14, RED, 'start', 800);
  svg += `<path d="M28 ${y1} H214" stroke="${LINE}" stroke-width="4" stroke-linecap="round"/><path d="M214 ${y1} H336" stroke="${LINE}" stroke-width="4" stroke-dasharray="2 6" stroke-linecap="round"/>`;
  svg += st(sx[0], y1) + st(sx[1], y1, '#fff1f2', RED) + icon('stop', sx[1] - 8, y1 - 8, 16, RED) + st(sx[2], y1) + st(sx[3], y1, '#ffffff', LINE, 0.6) + st(sx[4], y1, '#ffffff', LINE, 0.6);
  svg += para(sx[1], 50, L('toolOff'), 150, 10, RED, 'middle', 700).svg;
  svg += lotAt(icon, 76, y1, INK_2, 20) + `<path d="M93 ${y1 - 13} v26" stroke="${RED}" stroke-width="3" stroke-linecap="round"/>` + para(80, y1 + 30, L('noMore'), 124, 10, INK_2, 'middle').svg;
  svg += lotAt(icon, sx[2], y1, RED, 22) + fence(200, y1) + icon('tag', 194, y1 + 17, 13, AMBER) + icon('lock', 210, y1 + 17, 13, AMBER);
  const p1 = panel(50, [['stopped', RED, 700], ['pause', INK_2, 600], ['reason', INK_2, 400, (x, y) => icon('tag', x, y, 18, AMBER)], ['auth', INK_2, 400, (x, y) => icon('lock', x, y, 18, AMBER)]]);
  svg += lead(220, y1 - 16, 366, 46) + p1.o;
  // 下：預約 Hold
  const top2 = Math.max(p1.bottom, y1 + 64) + 22, y2 = top2 + 66;
  svg += `<path d="M16 ${top2 - 10} H624" stroke="${LINE}"/>` + t(16, top2 + 18, L('future'), 14, AMBER, 'start', 800);
  svg += `<path d="M28 ${y2} H336" stroke="${LINE}" stroke-width="4" stroke-linecap="round"/>`;
  svg += st(sx[0], y2) + st(sx[1], y2) + st(sx[2], y2, TEAL_XL, TEAL) + icon('microscope', sx[2] - 8, y2 - 8, 16, TEAL) + st(sx[3], y2, AMBER_XL, AMBER) + st(sx[4], y2, '#ffffff', LINE, 0.6);
  svg += [78, 146].map((x, i) => `<g opacity="${0.25 + i * 0.2}">${lotAt(icon, x, y2, INK_2, 20)}</g>`).join('') + lotAt(icon, 222, y2, AMBER, 22) + flag(sx[3] + 4, y2 - 14, AMBER, 20);
  svg += para(112, y2 - 26, L('keep'), 170, 10.5, INK_2, 'middle', 600).svg;
  svg += `<path d="M${sx[2]} ${y2 + 13} C${sx[2]} ${y2 + 30} 222 ${y2 + 30} 222 ${y2 + 13}" fill="none" stroke="${TEAL}" stroke-dasharray="3 3"/>`;
  const w2 = para(200, y2 + 42, en ? `${L('eg')} ${L('wait')}` : `${L('eg')}${L('wait')}`, 236, 10.5, TEAL, 'middle', 600);
  svg += w2.svg;
  const p2 = panel(y2 - 30, [['auto', AMBER, 700]]);
  svg += lead(sx[3] + 20, y2 - 30, 366, y2 - 34) + p2.o;
  return { svg, height: Math.max(y2 + 42 + w2.height, p2.bottom) + 6 };
}

// ch18 OCAP、MRB／PAT、8D 與 PCN：上半照搬被取代的分支方框圖（含根的註記），第三列展開 8D 八步；兩列各四格用 Z 字箭頭排順序。
// 技術審查修正：中英正文的 D5／D6 內容不同，D5 取兩語同義的「永久矯正對策」，D6 只放編號；D7 旁加警示框
function eightD(spec, en, kit) {
  const { L, t, para, breakAt, arrow, icon } = tools(spec, en, kit);
  const tree = treeRow(L, para, arrow, 12, 'root', [['b0', 'l0'], ['b1', 'l1'], ['b2', 'l2'], ['b3', 'l3']], 2);
  // 根的註記放在根卡片下方
  const ry = (12 + tree.bottom) / 2, rp = para(0, 0, L('root'), 112, 11.5, INK, 'middle', 700), rh = Math.max(40, rp.height + 18);
  const py = tree.bottom + 26;
  let svg = tree.zoom(py) + tree.svg + breakAt(82, ry + rh / 2 + 16, L('rootNote'), '不擅改', 128, 10, INK_2, 'middle').svg, band = '';
  const cw = 136, gap = 14, x0 = 27, ch = 74;
  const art = {
    D1: (x, y) => person(x - 11, y + 4, 0.8, TEAL_XL, TEAL) + person(x + 11, y + 4, 0.8, TEAL_XL, TEAL) + person(x, y, 0.9, '#ffffff', TEAL),
    D2: (x, y) => `<rect x="${x - 9}" y="${y - 6}" width="18" height="22" rx="2" fill="#ffffff" stroke="${TEAL}" stroke-width="1.3"/><rect x="${x - 4}" y="${y - 9}" width="8" height="5" rx="1" fill="${TEAL}"/><path d="M${x - 5} ${y + 2} h10 M${x - 5} ${y + 7} h10 M${x - 5} ${y + 12} h6" stroke="${TEAL}"/>`,
    D3: (x, y) => fence(x - 7, y + 5, AMBER),
    D4: (x, y) => `<path d="M${x - 16} ${y + 5} H${x + 8}" stroke="${TEAL}" stroke-width="1.6"/><path d="M${x + 8} ${y - 2} l9 7 l-9 7 z" fill="${TEAL}"/><path d="M${x - 16} ${y + 5} l-5 -6 v12 z" fill="${TEAL}"/>` + [-9, -2, 5].map(d => `<path d="M${x + d} ${y + 5} l-5 -9 M${x + d} ${y + 5} l-5 9" stroke="${TEAL}" stroke-width="1.3"/>`).join(''),
    D5: (x, y) => glyph('wrench', x - 10, y - 6, 20, TEAL),
    D7: (x, y) => icon('lock', x - 10, y - 6, 20, AMBER),
    D8: (x, y) => `<circle cx="${x}" cy="${y + 4}" r="3" fill="${TEAL}"/>` + [0, 90, 180, 270].map(a => { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); return thinArrow(x + c * 5, y + 4 + s * 5, x + c * 13, y + 4 + s * 13, TEAL, 1.3, 4); }).join('')
  };
  const keys = ['D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8'];
  const y1 = py + 16, y2 = y1 + ch + 30;
  keys.forEach((k, i) => {
    const x = x0 + (i % 4) * (cw + gap), y = i < 4 ? y1 : y2, on = k === 'D7';
    band += card(x, y, cw, ch, on ? AMBER_XL : LIGHT, on ? AMBER : LINE, 6) + (art[k] ? art[k](x + cw / 2, y + 14) : '')
      + breakAt(x + cw / 2, y + (art[k] ? 46 : 36), k === 'D8' ? `${L('D8')} ${L('D8b')}` : L(k), '（', cw - 14, 10.5, on ? AMBER : INK, 'middle', 700).svg;
    if (i % 4 < 3) band += arrow(x + cw + 1, y + ch / 2, x + cw + gap - 1, y + ch / 2, TEAL, 1.3);
  });
  band += arrow(x0 + 3 * (cw + gap) + cw / 2, y1 + ch + 2, x0 + cw / 2, y2 - 2, TEAL, 1.3);
  // D7 警示框
  const wx = 196, ww = 420, w1 = para(wx + 30, y2 + ch + 40, L('warn1'), ww - 40, 10.5, RED, 'start', 700);
  const w2 = para(wx + 30, y2 + ch + 46 + w1.height, L('warn2'), ww - 40, 10.5, TEAL, 'start', 700);
  const wy = y2 + ch + 18, wh = 32 + w1.height + w2.height;
  const d7x = x0 + 2 * (cw + gap) + cw / 2;
  band += `<path d="M${d7x} ${y2 + ch} V${wy}" stroke="${AMBER}" stroke-dasharray="3 2"/>` + card(wx, wy, ww, wh, '#fff1f2', RED, 6)
    + xmark(wx + 16, y2 + ch + 36, 4, RED) + w1.svg + tick(wx + 16, y2 + ch + 42 + w1.height, 0.9) + w2.svg;
  const bottom = wy + wh + 12;
  svg += card(16, py, 608, bottom - py, '#ffffff', AMBER) + band;
  return { svg, height: bottom + 12 };
}

// ch18 定量物理定律：上半照搬被取代的分支方框圖，第二、三列用圈字母 A、B 對應下方兩格。
// A 動態 PAT：窄鐘形直方圖、中位數、兩側動態鐵籠、更外側的產品規格上限；一格最矮的孤立長條落在鐵籠與規格上限之間，被剔除。
// B 空間鄰近：一團叢集缺陷邊緣、仍然通過測試的晶粒被框起來（技術審查修正：不畫成四周全被包圍；不放 ± 6 這類數學式數值）
function patScreens(spec, en, kit) {
  const { L, t, para, arrow, mark } = tools(spec, en, kit);
  const tree = treeRows(L, para, arrow, mark, 12, 'root', [['b0', 'l0'], ['b1', 'l1'], ['b2', 'l2']], [1, 2]);
  const py = tree.bottom + 22;
  let svg = tree.svg;
  // A：動態 PAT 直方圖
  const yb = py + 150, cx = 128, bw = 10;
  const hs = [4, 9, 18, 32, 50, 62, 50, 32, 18, 9, 4];
  let a = mark(30, py + 20, 'A') + para(46, py + 24, L('b1'), 250, 11, AMBER, 'start', 800).svg;
  a += hs.map((h, i) => `<rect x="${cx + (i - 5.5) * bw}" y="${yb - h}" width="${bw}" height="${h}" fill="${TEAL_XL}" stroke="${TEAL}" stroke-width=".8"/>`).join('');
  const lo = 50, hi = 206, usl = 272, mx = 236;
  a += `<path d="M${cx} ${py + 80} V${yb}" stroke="${TEAL}" stroke-width="1.6"/><path d="M${lo} ${py + 80} V${yb} M${hi} ${py + 80} V${yb}" stroke="${HOT}" stroke-width="1.6" stroke-dasharray="5 3"/><path d="M${usl} ${py + 62} V${yb}" stroke="${INK_2}" stroke-width="2"/>`;
  a += `<rect x="${mx - bw / 2}" y="${yb - 4}" width="${bw}" height="4" fill="${BAD}" stroke="${BAD_S}"/><rect x="${mx - bw / 2 - 4}" y="${yb - 9}" width="${bw + 8}" height="13" rx="2" fill="none" stroke="${RED}" stroke-width="1.6"/>`;
  a += `<path d="M30 ${yb} H306" stroke="${INK_2}"/>` + t(306, yb + 15, L('leak'), 10, MUTED, 'end', 600);
  a += t(cx, py + 74, L('median'), 10, TEAL, 'middle', 700) + t(hi, py + 74, L('cage'), 10, '#9a3412', 'middle', 700) + t(306, py + 56, L('usl'), 10, INK_2, 'end', 700);
  const m1 = para(36, yb + 36, L('maverick'), 266, 10.5, RED, 'start', 800);
  let my = yb + 36 + m1.height;
  const m2 = para(36, my, L('deviate'), 266, 10, INK_2, 'start'); my += m2.height;
  const m3 = para(36, my, L('within'), 266, 10, INK_2, 'start'); my += m3.height + 2;
  const m4 = para(36, my, L('screen'), 266, 10.5, RED, 'start', 800); my += m4.height;
  a += `<path d="M${mx} ${yb + 4} L${mx - 20} ${yb + 24}" stroke="${RED}" stroke-dasharray="2 2"/>` + m1.svg + m2.svg + m3.svg + m4.svg;
  // B：空間鄰近篩選
  let b = mark(338, py + 20, 'B') + para(354, py + 24, L('b2'), 260, 11, AMBER, 'start', 800).svg;
  const gx = 356, gy = py + 52, cwd = 20, chh = 15, cols = 9, nrow = 6;
  const bad = new Set(['5,1', '6,1', '4,2', '5,2', '6,2', '7,2', '5,3', '6,3', '7,3', '6,4']), wounded = ['3,2', '8,2'];
  for (let r = 0; r < nrow; r++) for (let c = 0; c < cols; c++) {
    const k = `${c},${r}`, isBad = bad.has(k);
    b += `<rect x="${gx + c * cwd}" y="${gy + r * chh}" width="${cwd - 2}" height="${chh - 2}" rx="1.5" fill="${isBad ? BAD : TEAL_XL}" stroke="${isBad ? BAD_S : TEAL}" stroke-width=".8"/>`;
  }
  b += wounded.map(k => { const [c, r] = k.split(',').map(Number); return `<rect x="${gx + c * cwd - 1.5}" y="${gy + r * chh - 1.5}" width="${cwd + 1}" height="${chh + 1}" rx="2" fill="none" stroke="${RED}" stroke-width="1.8"/>`; }).join('');
  const gr = gx + cols * cwd;
  // 叢集缺陷標在格子上方，引線直落到叢集最上面一格；兩顆半傷晶粒用直落的括號接到同一個標籤，引線不穿過叢集
  b += `<path d="M${gx + 6.5 * cwd - 1} ${gy - 3} V${gy + chh + 1}" stroke="${MUTED}" stroke-dasharray="2 2"/>` + t(gx + 6.5 * cwd - 1, gy - 7, L('cluster'), 10.5, BAD_S, 'middle', 700);
  const ly0 = gy + nrow * chh + 8, xa = gx + 3.5 * cwd - 1, xb = gx + 8.5 * cwd - 1;
  const wl = para((xa + xb) / 2, ly0 + 18, L('walking'), 250, 10.5, RED, 'middle', 800);
  b += `<path d="M${xa} ${gy + 3 * chh - 0.5} V${ly0} H${xb} V${gy + 3 * chh - 0.5} M${(xa + xb) / 2} ${ly0} v4" fill="none" stroke="${RED}" stroke-dasharray="2 2"/>` + wl.svg;
  const bottom = Math.max(my, ly0 + 18 + wl.height) + 10;
  svg += card(16, py, 300, bottom - py, '#ffffff', AMBER) + card(324, py, 300, bottom - py, '#ffffff', AMBER) + a + b;
  return { svg, height: bottom + 12 };
}

export const PICTORIALS = { suspectScope, dispositions, ocapCard, holdLines, eightD, patScreens };
export { suspectScope, dispositions, ocapCard, holdLines, eightD, patScreens };
