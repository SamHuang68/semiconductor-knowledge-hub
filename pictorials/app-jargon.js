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
  waferTop,
  GREEN,
  card,
  tick,
  fullDies,
  GLYPHS,
  glyph,
  BAD,
  BAD_S,
  flag,
  treeRows
} from './shared.js';


// 附錄 行話：晶圓與批次。上排是一個 Lot 從投片到 Fab Out：淡色虛線框是晶圓廠，晶圓從右緣穿出（2.22.0 審查修正）；
// 下排是站點前排隊的 WIP 與插隊的 Hot Lot，右下是三種特別的晶圓
function lotJourney(spec, en, kit) {
  const { L, t, para, breakAt, arrow, icon } = tools(spec, en, kit);
  const y0 = 12, wafer = (x, y, fill = '#e2e8f0', stroke = INK_2) => `<ellipse cx="${x}" cy="${y}" rx="12" ry="4" fill="${fill}" stroke="${stroke}"/>`;
  const foup = (x, y, s = 30, c = TEAL) => icon('foup', x, y, s, c);
  const cy = y0 + 56;
  // 晶圓廠：淡色虛線框，右上角放廠房小圖示
  let svg = `<rect x="18" y="${y0 + 2}" width="388" height="${cy + 70 - y0 - 2}" rx="10" fill="${LIGHT}" stroke="${MUTED}" stroke-dasharray="5 4"/>` + icon('fab', 380, y0 + 8, 18, MUTED);
  // 投片 → Lot（最多 25 片）→ Split 成幾組、各做不同條件 → Merge → Bank → Fab Out；投片的名稱放在晶圓上方，不和 Lot 的說明擠在一起
  const st = breakAt(0, 0, L('start'), '（', 88, 10.5);
  svg += [0, 1, 2].map(i => wafer(46, cy - 6 + i * 6)).join('') + arrow(64, cy, 84, cy) + breakAt(24, cy - 24 - (st.height - 13.65), L('start'), '（', 88, 10.5, INK, 'start', 700).svg;
  svg += foup(90, cy - 18, 36) + t(108, cy + 34, L('lot'), 11, TEAL, 'middle', 700) + para(108, cy + 48, L('lotDef'), 96, 10, INK_2).svg + arrow(130, cy, 150, cy);
  const groups = [[TEAL_L, TEAL], [BLUE_L, BLUE], [AMBER_L, AMBER]];
  svg += groups.map(([f, s], i) => { const gy = cy - 26 + i * 26; return `<path d="M152 ${cy} Q166 ${gy} 178 ${gy}" fill="none" stroke="${s}" stroke-width="1.3"/>` + wafer(190, gy, f, s) + `<rect x="${206}" y="${gy - 8}" width="26" height="16" rx="2" fill="#ffffff" stroke="${s}"/><path d="M232 ${gy} Q250 ${gy} 262 ${cy}" fill="none" stroke="${s}" stroke-width="1.3"/>`; }).join('');
  svg += t(190, cy - 40, L('split'), 11, INK, 'middle', 700) + t(276, cy - 20, L('merge'), 11, INK, 'middle', 700) + foup(262, cy - 10, 26) + arrow(292, cy, 312, cy);
  // Bank：停在某一站前面等待，暫停符號放在框的上方
  svg += `<rect x="316" y="${cy - 20}" width="44" height="40" rx="4" fill="none" stroke="${MUTED}" stroke-dasharray="4 3"/>` + foup(322, cy - 15, 30) + `<path d="M335 ${cy - 34} v10 M341 ${cy - 34} v10" stroke="${INK_2}" stroke-width="2.4"/>` + t(338, cy + 34, L('bank'), 11, INK, 'middle', 700);
  // Fab Out：晶圓穿出晶圓廠的右緣
  svg += arrow(364, cy, 426, cy, TEAL, 1.6) + wafer(442, cy) + t(442, cy + 24, L('fabOut'), 11, INK, 'middle', 700);
  // 下列：站點前排隊的 WIP、Move 計數、Hot Lot 從超車車道插隊
  const ry = y0 + 200;
  svg += `<path d="M16 ${ry - 46} H624" stroke="${LINE}"/>`;
  svg += `<path d="M30 ${ry + 18} H250 M30 ${ry - 16} H250" stroke="${LINE}" stroke-width="10" stroke-linecap="round"/>` + [40, 76, 112, 148].map(x => foup(x, ry + 3, 28, MUTED)).join('')
    + `<rect x="256" y="${ry - 2}" width="70" height="38" rx="4" fill="${LIGHT}" stroke="${INK_2}"/>` + icon('etch', 274, ry + 4, 26, INK_2)
    + `<path d="M296 ${ry - 12} h28 v12" fill="none" stroke="${INK_2}"/>` + [0, 1, 2, 3].map(k => `<path d="M${300 + k * 5} ${ry - 9} v6" stroke="${INK}" stroke-width="1.4"/>`).join('') + `<path d="M298 ${ry - 3} L318 ${ry - 9}" stroke="${INK}" stroke-width="1.2"/>`;
  svg += foup(150, ry - 30, 26, RED) + arrow(184, ry - 18, 246, ry - 18, RED, 2) + arrow(184, ry - 13, 240, ry - 13, RED, 1.2);
  svg += t(96, ry + 54, L('wip'), 11, INK, 'middle', 700) + t(312, ry - 22, L('move'), 11, INK, 'start', 700) + t(144, ry - 24, L('hot'), 11, RED, 'end', 700);
  // 右下：三種特別的晶圓；擋片畫成插進晶舟空槽的灰色晶圓，兩旁是產品晶圓
  const lx = 372, leg = [['monitor', x => wafer(x, ry, '#ffffff', TEAL) + `<path d="M${x - 9} ${ry + 9} h18 M${x - 9} ${ry + 7} v4 M${x} ${ry + 8} v3 M${x + 9} ${ry + 7} v4" stroke="${TEAL}"/>`],
    ['dummy', x => `<path d="M${x - 17} ${ry - 13} V${ry + 13} M${x + 17} ${ry - 13} V${ry + 13}" stroke="${INK_2}" stroke-width="1.6"/>` + [-8, 0, 8].map(d => `<path d="M${x - 17} ${ry + d} h3 M${x + 17} ${ry + d} h-3" stroke="${INK_2}"/>`).join('')
      + [[-8, '#e2e8f0'], [0, '#94a3b8'], [8, '#e2e8f0']].map(([d, f]) => `<ellipse cx="${x}" cy="${ry + d}" rx="12" ry="2.6" fill="${f}" stroke="${INK_2}"/>`).join('')],
    ['broken', x => wafer(x, ry) + `<path d="M${x - 4} ${ry - 4} l3 3 l-2 2 l4 3" fill="none" stroke="${RED}" stroke-width="1.6"/>`]];
  svg += leg.map(([k, draw], i) => { const x = lx + 22 + i * 86; return draw(x) + t(x, ry + 26, L(k), 10.5, INK, 'middle', 600); }).join('');
  return { svg, height: ry + 66 };
}

// 附錄 行話：機台。行話各在機台的哪個位置（俯視示意，不代表特定機種）。技術審查修正：綁機畫成晶圓盒以鎖鏈連到數台曝光機中指定的一台；
// 狀態燈只是示意：燈塔由上而下紅、黃、綠，掛在機台側面，閒置用黃燈、Down 用紅燈，綠燈不加標籤；PM 之後經 Seasoning、Qual、復機回到綠燈（2.22.0 審查修正）
function toolJargon(spec, en, kit) {
  const { L, t, para, arrow, icon } = tools(spec, en, kit);
  const y0 = 12;
  let svg = '';
  // 機台俯視：前方 Load Port、中央傳送腔與手臂、後方 A、B 兩個腔體
  const tx = 40, ty = y0 + 26;
  svg += `<rect x="${tx}" y="${ty}" width="250" height="170" rx="8" fill="${LIGHT}" stroke="${INK_2}" stroke-width="1.4"/>`;
  svg += `<circle cx="${tx + 125}" cy="${ty + 92}" r="34" fill="#ffffff" stroke="${INK_2}"/><path d="M${tx + 125} ${ty + 92} l18 -18 l14 6" fill="none" stroke="${INK_2}" stroke-width="3" stroke-linecap="round"/>`;
  const ch = (x, label, hi) => `<rect x="${x}" y="${ty + 12}" width="70" height="44" rx="6" fill="${hi ? TEAL_L : '#ffffff'}" stroke="${hi ? TEAL : INK_2}" stroke-width="${hi ? 1.8 : 1}"/>` + t(x + 35, ty + 40, label, 14, hi ? TEAL : INK_2, 'middle', 800);
  svg += ch(tx + 30, 'A', false) + ch(tx + 150, 'B', true);
  // Chamber 標在兩個腔體之間，左右各一個箭頭指向 A、B
  svg += t(tx + 125, ty + 32, L('chamber'), 10, INK_2, 'middle', 600) + arrow(tx + 117, ty + 42, tx + 102, ty + 42, MUTED, 1) + arrow(tx + 133, ty + 42, tx + 148, ty + 42, MUTED, 1);
  svg += `<rect x="${tx + 70}" y="${ty + 136}" width="110" height="30" rx="3" fill="#ffffff" stroke="${INK_2}"/>` + icon('foup', tx + 110, ty + 136, 28, TEAL);
  svg += t(tx + 125, ty + 186, L('loadPort'), 11, INK, 'middle', 700);
  svg += para(tx + 185, y0 + 14, L('bQuote'), 200, 10.5, TEAL, 'middle', 600).svg;
  // 側面控制面板：Recipe
  svg += `<rect x="${tx + 252}" y="${ty + 70}" width="26" height="46" rx="3" fill="#ffffff" stroke="${INK_2}"/>` + icon('books', tx + 254, ty + 80, 22, PINK) + t(tx + 284, ty + 98, L('recipe'), 11, PINK, 'start', 700);
  // 燈塔：由上而下紅、黃、綠，支架接到機台側面
  const lx = tx + 258, ly = ty - 2;
  svg += `<path d="M${lx + 9} ${ly + 48} V${ly + 60} H${tx + 250}" fill="none" stroke="${INK_2}" stroke-width="2"/>` + [['#f87171', RED], ['#fde047', AMBER], ['#4ade80', GREEN]].map(([f, s], i) => `<rect x="${lx}" y="${ly + i * 16}" width="18" height="16" rx="2" fill="${f}" stroke="${s}"/>`).join('');
  svg += t(lx + 24, ly + 12, L('down'), 10.5, RED, 'start', 700) + t(lx + 24, ly + 28, L('idle'), 10.5, AMBER, 'start', 700);
  // 右側：PM 之後依序 Seasoning、Qual、復機，再回到綠燈
  const px = 420, steps = [['pm', 'wrench', INK_2], ['seasoning', 'blank', MUTED], ['qual', 'check', GREEN], ['backUp', 'output', TEAL]];
  steps.forEach(([k, ic, c], i) => {
    const y = y0 + 20 + i * 44;
    svg += `<rect x="${px}" y="${y}" width="150" height="32" rx="6" fill="#ffffff" stroke="${c}"/>` + (GLYPHS[ic] ? glyph : icon)(ic, px + 8, y + 5, 22, c) + t(px + 38, y + 21, L(k), 11, INK, 'start', 700);
    if (i < 3) svg += arrow(px + 75, y + 32, px + 75, y + 44, c, 1.3);
  });
  svg += `<path d="M${px} ${y0 + 168} H${px - 28} V${ly + 40} H${lx + 30}" fill="none" stroke="${TEAL}" stroke-width="1.3" stroke-dasharray="4 3"/>` + arrow(lx + 30, ly + 40, lx + 20, ly + 40, TEAL, 1.3);
  svg += para(px + 75, y0 + 196, `${L('pm')}${en ? ': ' : '：'}${L('pmDef')}`, 200, 10, INK_2).svg;
  // 下方：綁機，晶圓盒以鎖鏈連到數台曝光機中指定的一台
  const dy = y0 + 236;
  svg += `<path d="M16 ${dy - 14} H624" stroke="${LINE}"/>` + icon('foup', 40, dy + 4, 32, TEAL) + `<path d="M76 ${dy + 20} H${236}" stroke="${INK_2}" stroke-width="2" stroke-dasharray="6 3"/>` + icon('lock', 140, dy + 8, 22, INK_2);
  svg += [0, 1, 2].map(i => `<rect x="${244 + i * 66}" y="${dy}" width="54" height="40" rx="4" fill="${i === 0 ? TEAL_XL : LIGHT}" stroke="${i === 0 ? TEAL : MUTED}" stroke-width="${i === 0 ? 1.8 : 1}"/>` + icon('litho', 258 + i * 66, dy + 6, 26, i === 0 ? TEAL : MUTED)).join('');
  svg += t(452, dy + 16, L('dedication'), 11, INK, 'start', 700) + para(452, dy + 32, L('dedDef'), 172, 10, INK_2, 'start').svg;
  return { svg, height: dy + 58 };
}

// 附錄 行話：系統與流程。上面是系統的紀錄、下面是實際的晶圓：出站後經過 Q-Time，等到下一站進站。Hold 畫成主流程上方的獨立狀態，
// 可由多處進入（技術審查修正），Release 接回下一站的進站；帳實不符畫在右側獨立的插圖框，不接流程箭頭（2.22.0 審查修正）
function systemVsPhysical(spec, en, kit) {
  const { L, t, para, arrow, icon } = tools(spec, en, kit);
  const y0 = 12, hy = y0 + 22, sy = y0 + 86, py = sy + 84, le = 484;
  let svg = `<rect x="16" y="${sy - 26}" width="${le - 16}" height="52" rx="8" fill="${BLUE_XL}" stroke="${BLUE}" stroke-opacity=".5"/><rect x="16" y="${py - 26}" width="${le - 16}" height="52" rx="8" fill="${TEAL_XL}" stroke="${TEAL}" stroke-opacity=".5"/>`;
  const pl = para(0, 0, L('physical'), 118, 10.5);
  svg += icon('modules', 22, sy - 11, 22, BLUE) + t(48, sy + 4, L('system'), 11, BLUE, 'start', 700) + icon('foup', 22, py - 11, 22, TEAL) + para(48, py + 4 - (pl.height - 13.65) / 2, L('physical'), 118, 10.5, TEAL, 'start', 700).svg;
  const node = (x, y, k, c, w = 78) => { return `<rect x="${x - w / 2}" y="${y - 14}" width="${w}" height="28" rx="14" fill="#ffffff" stroke="${c}" stroke-width="1.4"/>` + para(x, y + 4 - (para(0, 0, L(k), w - 8, 10).height > 14 ? 6 : 0), L(k), w - 8, 10, INK, 'middle', 700).svg; };
  // 派工 → 進站 →（實際跑貨）→ 出站 → Q-Time 沙漏 → 下一站進站
  svg += node(134, sy, 'dispatch', BLUE, 70) + arrow(169, sy, 183, sy, BLUE) + node(222, sy, 'trackIn', BLUE);
  svg += arrow(222, sy + 14, 222, py - 14, INK_2, 1.2) + node(222, py, 'run', TEAL) + arrow(222, py - 14, 296, sy + 13, INK_2, 1.2) + node(314, sy, 'trackOut', BLUE);
  svg += `<path d="M353 ${sy} H365" stroke="${BLUE}" stroke-width="1.5"/><path d="M365 ${sy - 12} h14 l-14 24 h14 z" fill="${AMBER_XL}" stroke="${AMBER}"/>` + arrow(379, sy, 399, sy, BLUE) + node(438, sy, 'trackIn', BLUE);
  const q = para(0, 0, `${L('qtime')}${en ? ': ' : '：'}${L('qtimeDef')}`, 176, 10);
  svg += para(372, sy + 46 - (q.height - 13) / 2, `${L('qtime')}${en ? ': ' : '：'}${L('qtimeDef')}`, 176, 10, AMBER, 'middle', 600).svg;
  // Hold：主流程上方的獨立狀態，從多處以虛線進入；Release 接回下一站的進站
  const hx = 250, hb = hy + 16, mid = (hb + sy - 14) / 2;
  svg += `<rect x="${hx - 48}" y="${hy - 16}" width="96" height="32" rx="6" fill="#fff1f2" stroke="${RED}"/>` + icon('lock', hx - 40, hy - 10, 20, RED) + t(hx - 14, hy + 4, L('hold'), 11, RED, 'start', 700)
    + arrow(hx + 48, hy, hx + 68, hy, INK_2, 1.3) + `<rect x="${hx + 68}" y="${hy - 16}" width="110" height="32" rx="6" fill="#f0fdf4" stroke="${GREEN}"/>` + icon('check', hx + 76, hy - 10, 20, GREEN) + t(hx + 102, hy + 4, L('release'), 11, GREEN, 'start', 700);
  const hd = para(0, 0, L('holdDef'), 170, 10);
  svg += para(hx - 56, hy + 4 - (hd.height - 13) / 2, L('holdDef'), 170, 10, INK_2, 'end').svg;
  svg += [[134, sy - 14], [222, sy - 14], [314, sy - 14], [372, sy - 12]].map(([x, y]) => `<path d="M${x} ${y} C${x} ${mid} ${hx} ${mid} ${hx} ${hb + 7}" fill="none" stroke="${RED}" stroke-dasharray="3 3"/>`).join('') + arrow(hx, hb + 8, hx, hb, RED, 1.2);
  svg += `<path d="M${hx + 178} ${hy} Q438 ${hy} 438 ${hy + 10} V${sy - 22}" fill="none" stroke="${GREEN}" stroke-dasharray="3 3"/>` + arrow(438, sy - 24, 438, sy - 14, GREEN, 1.2);
  // 帳實不符：右側獨立插圖，系統顯示已出站，晶圓卻還在機台裡
  const mx = 559, c = (sy + py) / 2, ex = para(mx, py + 44, L('mismatchEx'), 114, 10, RED, 'middle', 600);
  svg += `<rect x="494" y="${hy - 16}" width="130" height="${py + 39 + ex.height - (hy - 16)}" rx="8" fill="#ffffff" stroke="${RED}" stroke-opacity=".55"/>` + t(mx, hy + 4, L('mismatch'), 11, RED, 'middle', 800);
  svg += `<rect x="${mx - 57}" y="${sy - 14}" width="114" height="28" rx="14" fill="#ffffff" stroke="${BLUE}"/>` + t(mx - 7, sy + 4, L('trackOut'), 9.5, BLUE, 'middle', 700) + tick(mx + 45, sy - 1, 0.8);
  svg += `<path d="M${mx} ${sy + 14} V${c - 12} M${mx} ${c + 12} V${py - 20}" stroke="${RED}" stroke-width="1.6" stroke-dasharray="3 3"/><path d="M${mx - 8} ${c - 4} h16 M${mx - 8} ${c + 4} h16 M${mx + 6} ${c - 9} l-12 18" stroke="${RED}" stroke-width="1.8"/>`;
  svg += `<rect x="${mx - 32}" y="${py - 20}" width="64" height="40" rx="5" fill="${LIGHT}" stroke="${INK_2}" stroke-width="1.3"/><rect x="${mx - 24}" y="${py - 13}" width="48" height="26" rx="3" fill="#ffffff" stroke="${INK_2}"/>` + [-4, 4].map(d => `<ellipse cx="${mx}" cy="${py + d}" rx="17" ry="3" fill="#fee2e2" stroke="${RED}"/>`).join('');
  return { svg: svg + ex.svg, height: Math.max(py + 34, py + 39 + ex.height) + 6 };
}

// 附錄 行話：品質與異常。管制界限與規格畫成兩把獨立的尺，不表示內外關係（技術審查修正）：超出管制界限是 OOC，照 OCAP 處理；
// 超出規格是 OOS，開 MRB 決定重工、特採放行或報廢（三個出口用藍、綠、紅區分）。Map 指整片晶圓圖，刮痕與微粒是圖上的圖樣
function oocOos(spec, en, kit) {
  const { L, t, para, arrow, icon } = tools(spec, en, kit);
  const y0 = 12;
  const chart = (x, y, kind) => {
    const dashed = kind === 'cl';
    let o = `<rect x="${x}" y="${y}" width="150" height="72" rx="4" fill="#ffffff" stroke="${LINE}"/><path d="M${x + 6} ${y + 36} H${x + 144}" stroke="${TEAL}"/>`;
    o += `<path d="M${x + 6} ${y + 16} H${x + 144} M${x + 6} ${y + 56} H${x + 144}" stroke="${dashed ? AMBER : INK_2}" stroke-width="1.4"${dashed ? ' stroke-dasharray="5 3"' : ''}/>`;
    o += [12, 30, 48, 66, 84, 102].map((dx, i) => `<circle cx="${x + dx + 6}" cy="${y + 36 + [-6, 4, -3, 7, -5, 2][i]}" r="2.6" fill="${TEAL}"/>`).join('') + `<circle cx="${x + 132}" cy="${y + 9}" r="3.4" fill="${RED}"/>`;
    return o;
  };
  let svg = chart(16, y0 + 30, 'cl') + chart(16, y0 + 150, 'spec');
  svg += t(16, y0 + 22, L('cl'), 10.5, AMBER, 'start', 700) + t(16, y0 + 142, L('spec'), 10.5, INK_2, 'start', 700);
  svg += t(176, y0 + 52, L('ooc'), 13, RED, 'start', 800) + para(176, y0 + 68, L('oocDef'), 120, 10, INK_2, 'start').svg + arrow(232, y0 + 48, 262, y0 + 48, RED) + `<rect x="266" y="${y0 + 34}" width="110" height="28" rx="6" fill="${AMBER_XL}" stroke="${AMBER}"/>` + t(321, y0 + 52, L('ocap'), 10.5, AMBER, 'middle', 700);
  svg += t(176, y0 + 172, L('oos'), 13, RED, 'start', 800) + para(176, y0 + 188, L('oosDef'), 120, 10, INK_2, 'start').svg + arrow(232, y0 + 168, 262, y0 + 168, RED);
  // MRB：圓桌加座位，三個出口
  const mx = 300, my = y0 + 168;
  svg += `<circle cx="${mx}" cy="${my}" r="20" fill="${PINK_L}" stroke="${PINK}"/>` + [0, 72, 144, 216, 288].map(a => `<circle cx="${(mx + 26 * Math.cos(a * Math.PI / 180)).toFixed(1)}" cy="${(my + 26 * Math.sin(a * Math.PI / 180)).toFixed(1)}" r="4" fill="#ffffff" stroke="${PINK}"/>`).join('') + t(mx, my + 4, L('mrb'), 10.5, PINK, 'middle', 800);
  const exits = [['rework', BLUE, -34], ['concession', GREEN, 0], ['scrap', RED, 34]];
  svg += exits.map(([k, c, dy]) => arrow(mx + 32, my + dy * 0.3, mx + 66, my + dy, c, 1.4) + t(mx + 72, my + dy + 4, L(k), 10.5, c, 'start', 700)).join('');
  // 右上：Excursion 閃電
  const ex = 470;
  svg += `<path d="M${ex} ${y0 + 20} l-12 22 h10 l-8 20 l20 -26 h-10 l8 -16 z" fill="${AMBER_L}" stroke="${RED}" stroke-width="1.4" stroke-linejoin="round"/>` + t(ex + 20, y0 + 38, L('excursion'), 12, RED, 'start', 800) + para(ex + 20, y0 + 56, L('excDef'), 130, 10, INK_2, 'start').svg;
  // 右下：整片晶圓圖叫 Map，上面的刮痕與微粒是圖樣；微粒的引線從右下方進來，避開缺口
  const wx = 548, wy = y0 + 124;
  svg += waferTop(wx, wy, 44, '#f8fafc') + `<path d="M${wx - 26} ${wy - 16} q22 8 40 30" fill="none" stroke="${INK}" stroke-width="1.6"/>` + [[14, -20], [22, -6], [-10, 18], [6, 26], [-24, 6]].map(([dx, dy]) => `<circle cx="${wx + dx}" cy="${wy + dy}" r="2" fill="${RED}"/>`).join('');
  svg += t(wx - 50, wy - 46, L('map'), 12, INK, 'end', 800) + `<path d="M${wx - 48} ${wy - 44} L${wx - 34} ${wy - 30}" stroke="${MUTED}" stroke-dasharray="2 2"/>`
    + t(wx - 52, wy + 6, L('scratch'), 10.5, INK, 'end', 600) + `<path d="M${wx - 50} ${wy + 2} L${wx - 16} ${wy - 6}" stroke="${MUTED}" stroke-dasharray="2 2"/>`
    + t(wx + 30, wy + 62, L('particle'), 10.5, RED, 'middle', 600) + `<path d="M${wx + 24} ${wy + 52} L${wx + 8} ${wy + 29}" stroke="${MUTED}" stroke-dasharray="2 2"/>`;
  return { svg, height: y0 + 236 };
}

// 附錄 行話：區域與人。區域方塊只是示意，不代表實際廠區配置；黃光區用黃色描邊與底色區分，燈具的光錐照在曝光機上。職能徽章只畫工具小圖，
// 不畫人臉；交接畫在前後兩個班別（日、月）之間，不連在任何兩個職能之間（技術審查修正）
function areasPeople(spec, en, kit) {
  const { L, t, para, arrow, icon } = tools(spec, en, kit);
  const y0 = 12, aw = 196, gx = 10;
  const areas = [['photo', 'photoDef', AMBER, 'litho', '#eab308', '#fefce8'], ['furnace', 'furnaceDef', RED, 'furnace', RED, '#ffffff'], ['wet', 'wetDef', BLUE, 'clean', BLUE, '#ffffff']];
  const dh = Math.max(...areas.map(([, d]) => para(0, 0, L(d), aw - 16, 10).height));
  let svg = '';
  areas.forEach(([n, d, c, ic, stroke, fill], i) => {
    const x = 16 + i * (aw + gx);
    svg += `<rect x="${x}" y="${y0}" width="${aw}" height="${76 + dh}" rx="8" fill="${fill}" stroke="${stroke}" stroke-width="1.6"/>`;
    if (i === 0) svg += `<path d="M${x + 24} ${y0 + 9} h12 l13 41 h-38 z" fill="#fde047" fill-opacity=".5"/><rect x="${x + 20}" y="${y0 + 4}" width="20" height="5" rx="2" fill="#facc15" stroke="${AMBER}" stroke-width=".8"/>`;
    svg += icon(ic, x + 12, y0 + 12, 36, c) + t(x + 58, y0 + 36, L(n), 13, c, 'start', 800) + para(x + 10, y0 + 66, L(d), aw - 16, 10, INK_2, 'start').svg;
  });
  // 四個職能徽章：PE 調參數、EE 扳手、PIE 拼圖、YE 上升的良率曲線
  const by = y0 + 76 + dh + 26;
  const roles = [['pe', 'sliders'], ['ee', 'wrench'], ['pie', 'puzzle'], ['ye', 'rise']];
  svg += roles.map(([k, ic], i) => { const x = 40 + i * 92; return `<circle cx="${x + 28}" cy="${by + 22}" r="22" fill="${TEAL_XL}" stroke="${TEAL}" stroke-width="1.4"/>` + (GLYPHS[ic] ? glyph : icon)(ic, x + 18, by + 6, 20, TEAL) + t(x + 28, by + 38, L(k), 10.5, TEAL, 'middle', 800); }).join('');
  svg += para(196, by + 64, L('roles'), 360, 10.5, INK_2).svg;
  // 交接：前後兩個班別之間（日班交給夜班）
  const hx = 432;
  svg += `<rect x="${hx - 8}" y="${by - 8}" width="${624 - hx + 8}" height="90" rx="8" fill="${LIGHT}" stroke="${LINE}"/>` + glyph('sun', hx + 6, by + 4, 30, AMBER) + arrow(hx + 44, by + 19, hx + 116, by + 19, TEAL, 2) + glyph('moon', hx + 122, by + 4, 30, BLUE);
  svg += t(hx + 80, by + 12, L('handover'), 11, TEAL, 'middle', 800) + para(hx + 4, by + 52, L('handoverDef'), 180, 10, INK_2, 'start').svg;
  return { svg, height: by + 90 };
}

// 附錄 B 批次狀態機：上帶是批次（Run 在腔體內、Wait 在晶圓盒裡排隊，觸發條件只標一次、共同進入 Hold；
// Split Lot 走到量測站被 Future Hold 攔下，旗子插在站上、不畫在站前或站後）；下帶照搬舊流程：EE 修機到 PE 簽核放行。
// 技術審查修正：不畫 Release 出口（本段的 Release 是機台放行，不是批次解除 Hold），不加正文沒有的說明
function lotStates(spec, en, kit) {
  const { L, t, para, arrow, icon } = tools(spec, en, kit);
  const y0 = 12;
  let svg = '';
  const tp = para(0, 0, L('lotSM'), 400, 11.5, INK, 'start', 800);
  const ty = y0 + 20 + tp.height;
  // Run：晶圓在腔體內；Wait：晶圓盒排隊
  const rcx = 74, wy = ty + 30;
  svg += `<rect x="${rcx - 34}" y="${wy - 22}" width="68" height="44" rx="8" fill="${LIGHT}" stroke="${INK_2}" stroke-width="1.3"/><ellipse cx="${rcx}" cy="${wy + 6}" rx="24" ry="5" fill="#e2e8f0" stroke="${INK_2}"/><path d="M${rcx - 18} ${wy - 12} h36" stroke="${MUTED}" stroke-dasharray="2 2"/>`
    + t(rcx, wy + 40, L('run'), 11.5, GREEN, 'middle', 800);
  svg += [0, 1, 2].map(k => icon('foup', 142 + k * 26, wy - 12, 24, MUTED)).join('') + `<path d="M138 ${wy + 14} H222" stroke="${LINE}" stroke-width="4" stroke-linecap="round"/>` + t(181, wy + 40, L('wait'), 11.5, INK_2, 'middle', 800);
  svg += arrow(112, wy - 4, 134, wy - 4, INK_2, 1.2) + arrow(134, wy + 4, 112, wy + 4, INK_2, 1.2);
  const bl = 30, br = 234, bt = wy - 32, bb = wy + 50;
  svg += `<rect x="${bl}" y="${bt}" width="${br - bl}" height="${bb - bt}" rx="10" fill="none" stroke="${MUTED}" stroke-dasharray="4 3"/>`;
  // 觸發條件：共同一支紅箭頭進入 Hold
  const hx = 376, hw = 84;
  const tr = para(0, 0, L('trig'), 124, 10, RED, 'middle', 700);
  svg += arrow(br + 2, wy, hx - 2, wy, RED, 1.8) + para((br + hx) / 2, wy - 8 - tr.height + 10, L('trig'), 124, 10, RED, 'middle', 700).svg + para((br + hx) / 2, wy + 16, L('auto'), 124, 10, INK_2, 'middle', 600).svg;
  svg += `<rect x="${hx}" y="${wy - 18}" width="${hw}" height="36" rx="6" fill="#fff1f2" stroke="${RED}" stroke-width="1.4"/>` + icon('lock', hx + 10, wy - 10, 20, RED) + t(hx + 36, wy + 5, L('hold'), 12, RED, 'start', 800);
  // Future Hold：Split Lot 走到量測站，旗子插在站上
  const mx = 528, my = wy - 12;
  svg += icon('foup', 482, my - 4, 24, BLUE) + arrow(508, my + 8, mx - 4, my + 8, BLUE, 1.3)
    + `<rect x="${mx}" y="${my - 8}" width="72" height="34" rx="4" fill="${LIGHT}" stroke="${INK_2}" stroke-width="1.3"/>` + icon('microscope', mx + 26, my - 4, 22, INK_2) + flag(mx + 58, my - 8, AMBER, 22)
    + t(mx + 36, my - 36, L('future'), 11, AMBER, 'middle', 800);
  const spp = para(0, 0, L('split'), 130, 10, BLUE, 'middle', 700);
  svg += para(540, my + 44, L('split'), 130, 10, BLUE, 'middle', 700).svg + para(540, my + 48 + spp.height, L('metro'), 130, 10, INK_2, 'middle').svg;
  const mp = para(0, 0, L('metro'), 130, 10);
  const uh = Math.max(bb + 8, my + 48 + spp.height + mp.height, wy + 16 + para(0, 0, L('auto'), 124, 10).height) - y0 + 6;
  svg = card(16, y0, 608, uh, '#ffffff', LINE) + para(28, y0 + 18, L('lotSM'), 400, 11.5, INK, 'start', 800).svg + svg;
  // 下帶：機台，EE 修機 → 跑 Season 與控片 → 確認壓回管制線內 → 簽核 Release
  const y2 = y0 + uh + 12, tq = para(0, 0, L('toolQ'), 400, 11.5, INK, 'start', 800);
  const sw = 134, sg = 18, sx = i => 26 + i * (sw + sg), sy = y2 + 26 + tq.height;
  const sps = [0, 1, 2, 3].map(i => para(0, 0, L(`s${i}`), sw - 16, 11, INK, 'middle', 700)), sbh = Math.max(...sps.map(p => p.height)) + 18;
  const nps = [0, 1, 2].map(i => para(0, 0, L(`n${i}`), sw - 8, 10));
  const nh = Math.max(...nps.map(p => p.height));
  const lh = 26 + tq.height + sbh + 10 + nh + 12;
  svg += card(16, y2, 608, lh, '#ffffff', LINE) + para(28, y2 + 18, L('toolQ'), 400, 11.5, INK, 'start', 800).svg;
  [0, 1, 2, 3].forEach(i => {
    const x = sx(i), p = sps[i];
    svg += card(x, sy, sw, sbh, i === 3 ? '#f0fdf4' : TEAL_XL, i === 3 ? GREEN : TEAL, 6) + para(x + sw / 2, sy + (sbh - p.height) / 2 + 11, L(`s${i}`), sw - 16, 11, INK, 'middle', 700).svg;
    if (i < 3) svg += arrow(x + sw + 2, sy + sbh / 2, sx(i + 1) - 2, sy + sbh / 2, TEAL, 1.4) + para(x + sw / 2, sy + sbh + 16, L(`n${i}`), sw - 8, 10, INK_2).svg;
  });
  return { svg, height: y2 + lh + 12 };
}

// 附錄 B 現場異常告警：上半照搬分支方框圖（根、四支、四個處置），第四支「CP 外圍環帶死粒」展開到下方：
// 晶圓盒裡第 3、7、11、15 片是紅的 → 四片都接到 4 腔體製程機台的同一個腔體 → 晶圓圖外圈死粒（Edge Ring）。
// 技術審查修正：其他片不連線、不標號（2.36.0 正文校勘 K11-1 中文補上第 15 片後，晶圓盒改畫 16 槽、四片紅）；腔體不標字母；圖上不放「100%」
function edgeRingCase(spec, en, kit) {
  const { L, t, para, arrow, mark } = tools(spec, en, kit);
  const tree = treeRows(L, para, arrow, mark, 12, 'root', [['b0', 'l0'], ['b1', 'l1'], ['b2', 'l2'], ['b3', 'l3']], [3]);
  const py = tree.bottom + 22;
  let svg = tree.svg, band = mark(32, py + 18, 'A') + para(48, py + 22, L('b3'), 260, 11, AMBER, 'start', 800).svg;
  // 晶圓盒：16 槽（槽數只是示意），由下往上數第 3、7、11、15 片紅（2.36.0 正文校勘 K11-1 補上第 15 片）
  const top = py + 74, cx = 92, slotsN = 16, gap = 8, red = [13, 9, 5, 1];
  band += t(cx, top - 30, L('slots'), 10.5, RED, 'middle', 700) + `<path d="M${cx - 34} ${top - 22} V${top + slotsN * gap} M${cx + 34} ${top - 22} V${top + slotsN * gap}" stroke="${INK_2}" stroke-width="1.6"/>`;
  for (let k = 0; k < slotsN; k++) {
    const y = top + k * gap, on = red.includes(k);
    band += `<path d="M${cx - 34} ${y} h4 M${cx + 34} ${y} h-4" stroke="${INK_2}"/><ellipse cx="${cx}" cy="${y}" rx="27" ry="3.4" fill="${on ? BAD : '#e2e8f0'}" stroke="${on ? BAD_S : MUTED}"/>`;
  }
  const yEnd = top + slotsN * gap;
  band += [0, 1, 2].map(k => `<circle cx="${cx}" cy="${top - 18 + k * 5}" r="1.4" fill="${MUTED}"/>`).join('');
  // 括號跨過四片紅晶圓
  const y3 = top + 13 * gap, y15 = top + 1 * gap;
  band += `<path d="M${cx - 40} ${y3} h-6 V${y15} h6" fill="none" stroke="${RED}" stroke-width="1.3"/>`;
  const ev = para(cx, yEnd + 22, L('every'), 132, 10.5, RED, 'middle', 700);
  band += ev.svg;
  // 4 腔體製程機台：中央傳送腔，四周四個腔體，下方那一個是紅的
  const tx = 300, tcy = top + 50, d = 50;
  band += `<circle cx="${tx}" cy="${tcy}" r="24" fill="#ffffff" stroke="${INK_2}" stroke-width="1.3"/><path d="M${tx} ${tcy} l14 -12" stroke="${INK_2}" stroke-width="3" stroke-linecap="round"/>`;
  const chs = [[tx, tcy - d], [tx + d, tcy], [tx, tcy + d], [tx - d, tcy]];
  band += chs.map(([x, y], i) => `<rect x="${x - 20}" y="${y - 15}" width="40" height="30" rx="5" fill="${i === 2 ? '#fee2e2' : LIGHT}" stroke="${i === 2 ? RED : INK_2}" stroke-width="${i === 2 ? 1.8 : 1}"/>`).join('');
  const [rcx, rcy] = chs[2];
  band += red.map(k => { const y = top + k * gap; return `<path d="M${cx + 28} ${y} C${cx + 120} ${y}, ${rcx - 70} ${rcy}, ${rcx - 22} ${rcy}" fill="none" stroke="${RED}" stroke-width="1.1"/>`; }).join('');
  band += t(tx, tcy - d - 22, L('tool'), 10.5, INK, 'middle', 700);
  const rg = para(rcx, rcy + 30, L('rogue'), 140, 10.5, RED, 'middle', 700), rn = para(rcx, rcy + 34 + rg.height, L('ring'), 150, 10, INK_2);
  band += rg.svg + rn.svg;
  // 晶圓圖：外圈的晶粒都是死粒（Edge Ring）
  const wx = 532, wy = tcy + 4, wr = 54, n = 9;
  band += waferTop(wx, wy, wr, '#ffffff', INK_2) + fullDies(wx, wy, wr, n).map(dd => {
    const mx = dd.x + dd.s / 2 - wx, my = dd.y + dd.s / 2 - wy, edge = Math.hypot(mx, my) > wr * 0.62;
    return `<rect x="${(dd.x + 0.9).toFixed(1)}" y="${(dd.y + 0.9).toFixed(1)}" width="${(dd.s - 1.8).toFixed(1)}" height="${(dd.s - 1.8).toFixed(1)}" fill="${edge ? BAD : TEAL_L}" stroke="${edge ? BAD_S : TEAL}" stroke-width=".6"/>`;
  }).join('');
  band += t(wx, wy + wr + 18, L('edge'), 11, RED, 'middle', 800) + arrow(rcx + 22, rcy, wx - wr - 6, wy + 20, RED, 1.5);
  const bottom = Math.max(yEnd + 22 + ev.height, rcy + 34 + rg.height + rn.height, wy + wr + 18) + 12;
  svg += card(16, py, 608, bottom - py, '#ffffff', AMBER) + band;
  return { svg, height: bottom + 12 };
}

export const PICTORIALS = { lotJourney, toolJargon, systemVsPhysical, oocOos, areasPeople, lotStates, edgeRingCase };
export { lotJourney, toolJargon, systemVsPhysical, oocOos, areasPeople, lotStates, edgeRingCase };
