// ch24 的段落實物示意圖繪製函式（自 pictorials.js 依章拆出，函式內容未改）；共用配色與工具在 pictorials/shared.js。
// 章節頁經 section-diagrams.js 的 loadSectionDiagrams 只載入本章這一檔。
import {
  INK,
  INK_2,
  MUTED,
  LINE,
  TEAL,
  TEAL_L,
  BLUE,
  BLUE_L,
  AMBER,
  AMBER_L,
  RED,
  SI,
  LIGHT,
  tools,
  COPPER,
  GREEN,
  METAL_GATE,
  card,
  tick,
  HOT,
  bell,
  memGrid,
  chipBox
} from './shared.js';


// ch24 ECC：兩種粒子打翻同一個位元（軟錯誤）；體質較弱的單元只畫成陣列中較淡的一格、不加箭頭，和軟錯誤分開標
// （技術審查修正）。中段是資料加檢查位元，右段是兩種結果，下方是晶片內部與系統層級的 ECC 兩件事
function eccSoftErrors(spec, en, kit) {
  const { L, t, para, arrow } = tools(spec, en, kit);
  const y0 = 12, cell = (x, y, kind) => `<rect x="${x}" y="${y}" width="16" height="12" rx="2" fill="${kind === 'flip' ? '#ffffff' : kind === 'weak' ? '#ccfbf1' : TEAL_L}" stroke="${kind === 'flip' ? RED : kind === 'weak' ? MUTED : TEAL}" stroke-width="${kind === 'flip' ? 1.8 : 0.8}"${kind === 'weak' ? ' stroke-dasharray="2 2"' : ''}/>`;
  let svg = `<rect x="26" y="${y0 + 58}" width="196" height="104" rx="6" fill="${LIGHT}" stroke="${INK_2}" stroke-width="1.4"/>`;
  for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) svg += cell(42 + c * 21, y0 + 70 + r * 18, r === 1 && c === 5 ? 'flip' : r === 3 && c === 1 ? 'weak' : '');
  const fx = 42 + 5 * 21 + 8, fy = y0 + 70 + 18 + 6;
  // 宇宙射線的粒子從上方射入；封裝材料的放射性物質從封裝內部發出
  svg += arrow(fx + 34, y0 + 24, fx + 3, fy - 5, RED, 1.6) + `<circle cx="${fx - 46}" cy="${y0 + 150}" r="5" fill="${AMBER_L}" stroke="${AMBER}"/>` + [0, 120, 240].map(a => `<path d="M${fx - 46} ${y0 + 150} l${(7 * Math.cos((a - 90) * Math.PI / 180)).toFixed(1)} ${(7 * Math.sin((a - 90) * Math.PI / 180)).toFixed(1)}" stroke="${AMBER}" stroke-width="2.4"/>`).join('')
    + arrow(fx - 40, y0 + 145, fx - 4, fy + 5, AMBER, 1.6);
  svg += para(fx + 40, y0 + 22, L('cosmic'), 110, 10.5, RED, 'start', 600).svg + para(26, y0 + 184, L('radio'), 196, 10.5, AMBER, 'start', 600).svg;
  svg += para(26, y0 + 22, L('flip'), 160, 11, RED, 'start', 700).svg + t(fx - 22, y0 + 50, L('soft'), 11, RED, 'end', 800) + `<path d="M${fx - 20} ${y0 + 47} L${fx - 2} ${fy - 6}" stroke="${RED}" stroke-dasharray="2 2"/>`;
  const yw = y0 + 184 + para(0, 0, L('radio'), 196, 10.5).height + 4;
  const weak = para(40, yw + 4, L('weak'), 180, 10, MUTED, 'start');
  svg += cell(22, yw - 6, 'weak') + weak.svg;
  // 中段：資料後面接檢查位元
  const mx = 250, my = y0 + 92;
  svg += Array.from({ length: 8 }, (_, i) => cell(mx + i * 14 - 1, my, '').replace('width="16"', 'width="12"')).join('') + Array.from({ length: 3 }, (_, i) => `<rect x="${mx + 112 + i * 14}" y="${my}" width="12" height="12" rx="2" fill="${AMBER_L}" stroke="${AMBER}"/>`).join('');
  svg += t(mx + 52, my - 8, L('data'), 10.5, TEAL, 'middle', 700) + t(mx + 132, my - 8, L('check'), 10.5, AMBER, 'middle', 700) + arrow(mx + 160, my + 6, mx + 182, my - 14) + arrow(mx + 160, my + 6, mx + 182, my + 30);
  // 右段：少量錯誤可以更正；錯誤太多只能偵測
  const rx = 440, row = (y, bad) => Array.from({ length: 8 }, (_, i) => `<rect x="${rx + i * 11}" y="${y}" width="9" height="9" rx="1.5" fill="${bad.includes(i) ? '#fee2e2' : TEAL_L}" stroke="${bad.includes(i) ? RED : TEAL}" stroke-width=".8"/>`).join('');
  svg += row(y0 + 64, [3]) + tick(rx + 102, y0 + 70, 0.9) + para(rx, y0 + 92, L('correct'), 184, 10.5, GREEN, 'start', 600).svg;
  svg += row(y0 + 124, [3, 4]) + `<path d="M${rx + 98} ${y0 + 134} l7 -12 l7 12 z" fill="#fef3c7" stroke="${AMBER}" stroke-width="1.3" stroke-linejoin="round"/><path d="M${rx + 105} ${y0 + 126} v4 M${rx + 105} ${y0 + 132} v.4" stroke="${AMBER}" stroke-width="1.6" stroke-linecap="round"/>`
    + para(rx, y0 + 152, L('tooMany'), 184, 10.5, AMBER, 'start', 600).svg;
  // 下方：晶片內部的 ECC 與系統層級的 ECC 是兩件事
  const yb = Math.max(yw + 4 + weak.height, y0 + 152 + para(0, 0, L('tooMany'), 184, 10.5).height) + 22;
  svg += `<path d="M16 ${yb - 12} H624" stroke="${LINE}"/>`;
  svg += `<rect x="40" y="${yb}" width="150" height="54" rx="4" fill="${LIGHT}" stroke="${INK_2}"/><rect x="50" y="${yb + 36}" width="42" height="12" rx="2" fill="${AMBER_L}" stroke="${AMBER}"/><rect x="420" y="${yb}" width="150" height="54" rx="4" fill="${LIGHT}" stroke="${INK_2}"/><rect x="430" y="${yb + 36}" width="42" height="12" rx="2" fill="${AMBER_L}" stroke="${AMBER}"/>`
    + `<path d="M295 ${yb + 18} h20 M295 ${yb + 26} h20 M312 ${yb + 12} l-14 20" stroke="${INK_2}" stroke-width="2" stroke-linecap="round"/>`;
  const d1 = para(48, yb + 14, L('onDie'), 140, 10, INK, 'start', 600), d2 = para(428, yb + 14, L('sysEcc'), 140, 10, INK, 'start', 600);
  svg += d1.svg + d2.svg + t(305, yb + 48, L('differ'), 10.5, INK_2, 'middle', 600);
  return { svg, height: yb + 62 };
}

// ch24 Errata 與晶片改版：字母改版與數字改版各改到哪幾層。光罩畫成同樣大小，只差張數（技術審查修正）；
// 剖面裡電晶體是基板上的薄層，上面疊多層金屬。取代原本兩欄的方框圖，八項說明都改用正文原句保留
function steppingLayers(spec, en, kit) {
  const { L, t, para, arrow, lead } = tools(spec, en, kit);
  const y0 = 12, HOT = '#dc2626';
  const panel = (x, kind) => {
    const letter = kind === 'letter';
    const title = para(x + 148, y0 + 20, L(letter ? 'letter' : 'number'), 280, 12, INK, 'middle', 700);
    const sy = y0 + 20 + title.height + 8;
    let o = title.svg;
    // 剖面：基板、電晶體薄層、六層金屬
    o += `<rect x="${x + 14}" y="${sy + 66}" width="150" height="16" fill="${SI}" stroke="${INK_2}"/>`;
    o += `<rect x="${x + 14}" y="${sy + 58}" width="150" height="8" fill="${TEAL_L}" stroke="${letter ? HOT : TEAL}" stroke-width="${letter ? 2 : 1}"/>` + [30, 62, 94, 126].map(dx => `<rect x="${x + dx}" y="${sy + 55}" width="8" height="3" fill="${METAL_GATE}"/>`).join('');
    for (let k = 0; k < 6; k++) {
      const yk = sy + 48 - k * 9, red = letter ? k < 4 : k >= 4;
      o += `<rect x="${x + 14}" y="${yk}" width="150" height="9" fill="#f1f5f9" stroke="${INK_2}" stroke-width=".5"/>` + [24, 56, 92, 128].map(dx => `<rect x="${x + dx + (k % 2) * 8}" y="${yk + 3}" width="${20 - (k % 3) * 4}" height="3" fill="${red ? '#fecaca' : COPPER}" stroke="${red ? HOT : RED}" stroke-width=".4"/>`).join('');
      if (red) o += `<rect x="${x + 14}" y="${yk}" width="150" height="9" fill="none" stroke="${HOT}" stroke-width="1.4"/>`;
    }
    if (!letter) {
      // 備用的邏輯閘（虛線）預先做在電晶體層；新的金屬連線（紅色虛線）只在上層，經由通孔接下去
      o += [44, 112].map(dx => `<rect x="${x + dx}" y="${sy + 58}" width="12" height="8" fill="none" stroke="${HOT}" stroke-dasharray="2 1.5"/>`).join('') + `<path d="M${x + 118} ${sy + 58} V${sy + 21}" stroke="${COPPER}" stroke-width="2.4"/><path d="M${x + 118} ${sy + 21} V${sy + 8} H${x + 150}" fill="none" stroke="${HOT}" stroke-width="1.6" stroke-dasharray="4 2"/>`;
    }
    // 光罩：同樣大小，下層那疊張數多
    const deck = (dx, dy, n, red) => Array.from({ length: n }, (_, i) => `<rect x="${x + dx + i * 2}" y="${dy - i * 3}" width="34" height="20" rx="1.5" fill="${red(i) ? '#fee2e2' : '#ffffff'}" stroke="${red(i) ? HOT : INK_2}" stroke-width=".9"/>`).join('');
    o += deck(196, sy + 66, 10, () => letter) + deck(246, sy + 34, 4, i => letter ? i < 2 : i >= 2);
    o += lead(x + 166, sy + 62, x + 194, sy + 70) + lead(x + 166, sy + 26, x + 244, sy + 40);
    return { svg: o, sy };
  };
  const a = panel(16, 'letter'), b = panel(328, 'number');
  const sy = a.sy, ly = sy + 104;
  // 左：字母改變；右：數字改變（各自的說明，正文原句）
  const block = (cx, rows) => { let yy = ly, o = ''; rows.forEach(([text, size, color, weight]) => { const p = para(cx, yy, text, 280, size, color, 'middle', weight); o += p.svg; yy += p.height + 2; }); return { svg: o, y: yy }; };
  const lb = block(164, [[L('letterDo'), 10.5, INK, 600], [L('remade'), 10.5, HOT, 700]]);
  const rb = block(476, [[L('numberDo'), 10.5, INK, 600], [L('fewMasks'), 10.5, HOT, 700], [L('connect'), 10.5, INK_2, 400], [L('save'), 10.5, GREEN, 700]]);
  const pH = Math.max(lb.y, rb.y) - y0 + 4;
  let svg = card(16, y0, 296, pH) + card(328, y0, 296, pH) + a.svg + b.svg + lb.svg + rb.svg;
  // 層與光罩的名稱：放在兩張卡片下方一列，以色塊對應
  let y = y0 + pH + 22;
  const legend = [[TEAL_L, TEAL, 'transistors', ''], ['#f1f5f9', INK_2, 'metal', ''], ['#ffffff', INK_2, 'masks', ''], ['none', HOT, 'spare', ' stroke-dasharray="2 1.5"']];
  const lg = legend.map(([, , k]) => para(0, 0, L(k), 124, 10.5, INK_2, 'start', 600).height);
  svg += legend.map(([f, s, k, dash], i) => `<rect x="${24 + i * 152}" y="${y - 10}" width="16" height="12" rx="2" fill="${f}" stroke="${s}"${dash}/>` + para(46 + i * 152, y, L(k), 124, 10.5, INK_2, 'start', 600).svg).join('');
  y += Math.max(...lg) - 13.65;
  const most = para(24, y + 20, en ? `${L('transMasks')} ${L('mostMasks')}, ${L('longest')}` : `${L('transMasks')}${L('mostMasks')}，${L('longest')}`, 590, 10.5, INK_2, 'start');
  svg += most.svg;
  // 下方時間軸：晶圓先停在金屬層之前，修正版光罩一到就繼續生產
  y += 20 + most.height + 22;
  svg += `<path d="M16 ${y - 14} H624" stroke="${LINE}"/>`;
  svg += [0, 1, 2].map(i => `<ellipse cx="${40 + i * 12}" cy="${y + 14}" rx="12" ry="5" fill="#e2e8f0" stroke="${INK_2}"/>`).join('') + `<path d="M${88} ${y} V${y + 28}" stroke="${HOT}" stroke-width="2.4"/>`;
  const park = para(100, y + 6, L('park'), 200, 10.5, INK, 'start', 600);
  svg += park.svg + `<rect x="318" y="${y}" width="30" height="18" rx="1.5" fill="#fee2e2" stroke="${HOT}"/>` + arrow(352, y + 9, 376, y + 9);
  const arrive = para(384, y + 6, L('arrive'), 236, 10.5, INK, 'start', 600);
  svg += arrive.svg;
  y += Math.max(park.height, arrive.height, 28) + 14;
  svg += t(320, y, L('vary'), 10.5, MUTED, 'middle');
  return { svg, height: y + 10 };
}

// ch24 DRAM 刷新：左邊是 1T1C 單元（電容內的水位代表電荷）與記憶體控制器；右邊上下兩條電荷—時間示意（不加刻度）：
// 常溫一條、高溫一條（漏得更快、刷新更密），兩條都不碰到淡紅底帶。技術審查修正：刷新是分散進行的，
// 所以「刷新期間記憶體無法正常存取」寫在控制器旁，不畫成對齊鋸齒的灰塊；兩條分開畫，不疊在同一組座標
function dramRefresh(spec, en, kit) {
  const { L, t, para, arrow, icon } = tools(spec, en, kit);
  const y0 = 12, lx = 16, lw = 180;
  // 1T1C：位元線、字元線、開關與電容
  const bx = lx + 20, cy = y0 + 54;
  let svg = `<path d="M${bx} ${y0 + 14} V${y0 + 108}" stroke="${AMBER}" stroke-width="2"/><path d="M${bx - 10} ${y0 + 24} H${lx + lw - 16}" stroke="${BLUE}" stroke-width="2"/>`
    + `<path d="M${bx} ${cy} H${bx + 22} M${bx + 54} ${cy} H${bx + 72} V${cy + 16}" fill="none" stroke="${INK_2}" stroke-width="1.5"/><rect x="${bx + 22}" y="${cy - 10}" width="32" height="20" rx="3" fill="${BLUE_L}" stroke="${BLUE}"/><path d="M${bx + 38} ${cy - 10} V${y0 + 24}" stroke="${BLUE}" stroke-width="1.5"/>`;
  const cx = bx + 58, ct = cy + 16, chh = 46;
  svg += `<rect x="${cx}" y="${ct + chh * 0.32}" width="28" height="${chh * 0.68}" fill="${BLUE_L}"/><path d="M${cx} ${ct} V${ct + chh} H${cx + 28} V${ct}" fill="none" stroke="${BLUE}" stroke-width="1.6"/>`
    + `<path d="M${cx + 4} ${ct + chh * 0.32} h20" stroke="${BLUE}" stroke-dasharray="2 2"/><path d="M${cx + 14} ${ct + chh} v6 M${cx + 6} ${ct + chh + 6} h16 M${cx + 9} ${ct + chh + 9} h10" stroke="${INK_2}" stroke-width="1.2"/>`
    + t(cx + 34, ct + 20, L('cap'), 10.5, BLUE, 'start', 700);
  const s0 = para(lx + lw / 2, ct + chh + 28, L('s0'), lw - 16, 10.5, INK, 'middle', 700);
  svg += s0.svg;
  // 記憶體控制器：讀出每一列資料、寫回補充電荷；刷新期間記憶體無法正常存取
  const ky = ct + chh + 34 + s0.height;
  const cp = para(lx + 12, ky + 42, L('ctrl'), lw - 24, 10.5, INK, 'start', 700);
  svg += chipBox(lx + 20, ky, 40, 24, INK_2) + cp.svg;
  let yy = ky + 42 + cp.height + 6;
  const s2 = para(lx + 12, yy + 10, L('s2'), lw - 24, 10.5, TEAL, 'start', 700);
  yy += 10 + s2.height;
  const n2 = para(lx + 12, yy + 1, L('n2'), lw - 24, 10, INK_2, 'start');
  yy += 1 + n2.height;
  svg += s2.svg + n2.svg + arrow(lx + 24, yy - 6, lx + 24, yy + 6, TEAL, 1.2);
  const s3 = para(lx + 12, yy + 18, L('s3'), lw - 24, 10.5, TEAL, 'start', 700);
  yy += 18 + s3.height;
  const na = para(lx + 12, yy + 10, L('noAccess'), lw - 24, 10, RED, 'start', 600);
  svg += s3.svg + na.svg;
  const lh = yy + 10 + na.height - y0;
  svg = card(lx, y0, lw, lh, LIGHT, LINE) + svg;
  // 右：兩條電荷—時間示意，鋸齒的下降段是漏電、垂直回升是刷新
  const ax = 214, ar = 616, sh = 104;
  const strip = (k, P) => {
    const top = y0 + 44 + k * (sh + 34), full = top + 14, low = top + 48, band = top + 62, base = top + 78;
    let o = `<rect x="${ax + 2}" y="${band}" width="${ar - ax - 6}" height="12" fill="#fee2e2"/>`
      + arrow(ax, base, ax, top, INK_2, 1.1) + arrow(ax, base, ar, base, INK_2, 1.1) + t(ax + 8, top + 6, L('charge'), 10, INK_2, 'start', 600) + t(ar, base + 14, L('time'), 10, INK_2, 'end', 600);
    let x = ax + 6, d = `M${x} ${full}`;
    const jumps = [];
    while (x + P <= ar - 8) { d += ` L${x + P} ${low} M${x + P} ${full}`; jumps.push(x + P); x += P; }
    d += ` L${ar - 8} ${(full + (low - full) * (ar - 8 - x) / P).toFixed(1)}`;
    o += `<path d="${d}" fill="none" stroke="${BLUE}" stroke-width="1.6"/>` + jumps.map(j => `<path d="M${j} ${low} V${full}" stroke="${TEAL}" stroke-width="2.4"/>`).join('');
    return { o, top, full, low, band, base, jumps };
  };
  const a = strip(0, 92), b = strip(1, 52);
  svg += a.o + b.o;
  // 上條：慢慢漏電、定期刷新；淡紅底帶代表電荷不足
  const j0 = a.jumps[0];
  svg += t(ax + 10, a.top - 10, L('s1'), 10.5, BLUE, 'start', 700) + `<path d="M${ax + 70} ${a.top - 6} L${ax + 62} ${a.full + 20}" stroke="${MUTED}" stroke-dasharray="2 2"/>`;
  svg += icon('cycle', j0 + 44, a.top - 24, 18, TEAL) + t(j0 + 66, a.top - 10, L('center'), 11, TEAL, 'start', 800) + `<path d="M${j0 + 54} ${a.top - 4} L${j0 + 3} ${a.full + 4}" stroke="${TEAL}" stroke-dasharray="2 2"/>`;
  svg += t(ax + 10, a.band - 3, L('lost'), 9.5, RED, 'start', 700);
  // 下條：高溫時漏得更快，刷新更密
  svg += icon('thermometer', ax + 6, b.top - 26, 18, RED) + t(ax + 28, b.top - 12, L('n1'), 10.5, RED, 'start', 700)
    + t(ax + 10, b.base + 16, L('more'), 10.5, TEAL, 'start', 700);
  // 控制器發出刷新：虛線接到上條的第一次刷新
  svg += `<path d="M${lx + 62} ${ky + 12} H${ax - 14} V${a.top - 36} H${j0 + 53} V${a.top - 30}" fill="none" stroke="${TEAL}" stroke-width="1.2" stroke-dasharray="4 3"/>` + arrow(j0 + 53, a.top - 32, j0 + 53, a.top - 25, TEAL, 1.2);
  const H = Math.max(lh, b.base + 22 - y0);
  return { svg, height: y0 + H + 12 };
}

// ch24 Row Hammer：A 反覆存取中間那一列，上下相鄰列的電荷開始流失；從 A 分出兩條：B 相鄰列的資料翻轉（安全問題）、
// C DRAM 和記憶體控制器偵測後刷新相鄰列。技術審查修正：刷新救不回已翻轉的位元，所以 C 裡沒有翻轉格；不寫 0、1，不標次數
function rowHammer(spec, en, kit) {
  const { L, t, para, breakAt, arrow, mark, icon } = tools(spec, en, kit);
  const y0 = 12, ax = 16, aw = 252;
  const kindsA = (r, c) => r === 2 ? 'aggr' : r === 1 || r === 3 ? 'weak' : '';
  let svg = '';
  // A
  const hp = para(0, 0, L('hammer'), aw - 24, 10.5, AMBER, 'start', 700), dp = para(0, 0, L('disturb'), aw - 24, 10, INK_2, 'start');
  const gy = y0 + 40, ah = 40 + 70 + 18 + hp.height + dp.height + 8;
  svg += card(ax, y0, aw, ah, '#ffffff', AMBER) + mark(ax + 16, y0 + 18, 'A') + t(ax + 32, y0 + 22, L('name'), 12, INK, 'start', 800) + memGrid(ax + 16, gy, kindsA);
  // 槌子從右邊敲被存取的那一列，旁邊是重複的存取標記
  const ry = gy + 2 * 14 + 5.5, ge = ax + 16 + 8 * 18 - 3, hx0 = ge + 12, hcx = hx0 + 14;
  svg += [-5, 0, 5].map(d => `<path d="M${ge + 3} ${ry + d} h6" stroke="${AMBER}" stroke-width="1.6"/>`).join('')
    + `<path d="M${hcx} ${ry - 7} L${hcx + 12} ${ry - 50}" stroke="${INK_2}" stroke-width="4" stroke-linecap="round"/><rect x="${hx0}" y="${ry - 8}" width="28" height="16" rx="3" fill="${MUTED}" stroke="${INK_2}"/>`
    + `<path d="M${hcx + 22} ${ry - 50} q16 12 12 34 M${hcx + 32} ${ry - 58} q22 18 16 46" fill="none" stroke="${MUTED}" stroke-dasharray="3 3"/>`;
  svg += para(ax + 12, gy + 92, L('hammer'), aw - 24, 10.5, AMBER, 'start', 700).svg + para(ax + 12, gy + 96 + hp.height, L('disturb'), aw - 24, 10, INK_2, 'start').svg;
  // B 與 C
  const bx = 300, bw = 324;
  const fp = para(0, 0, L('flip'), 132, 10.5, RED, 'start', 700), sp = para(0, 0, L('security'), 104, 10.5, INK, 'start', 700), atp = breakAt(0, 0, L('attack'), '修改', 132, 10, INK_2, 'start', 400);
  const bh = Math.max(112, 30 + fp.height + Math.max(36, 15 + sp.height + 4) + atp.height + 6);
  svg += card(bx, y0, bw, bh, '#ffffff', RED) + mark(bx + 16, y0 + 18, 'B');
  const kindsB = (r, c) => (r === 1 && c === 5 ? 'flip' : kindsA(r, c));
  svg += memGrid(bx + 30, y0 + 30, kindsB) + para(bx + 184, y0 + 22, L('flip'), 132, 10.5, RED, 'start', 700).svg;
  const lkx = bx + 184, lky = y0 + 30 + fp.height, ay = lky + Math.max(36, 15 + sp.height + 4);
  svg += icon('lock', lkx, lky, 22, RED) + `<path d="M${lkx + 8} ${lky + 10} l4 4 l-3 3 l5 5" fill="none" stroke="#ffffff" stroke-width="2.2"/><path d="M${lkx + 8} ${lky + 10} l4 4 l-3 3 l5 5" fill="none" stroke="${RED}" stroke-width="1.2"/>`
    + para(lkx + 28, lky + 15, L('security'), 104, 10.5, INK, 'start', 700).svg + breakAt(lkx, ay, L('attack'), '修改', 132, 10, INK_2, 'start', 400).svg;
  const cy0 = y0 + bh + 10, wp = para(0, 0, L('who'), 132, 10.5, INK, 'start', 700), dfp = para(0, 0, L('defend'), 132, 10.5, TEAL, 'start', 700);
  const chh = Math.max(112, 40 + wp.height + dfp.height + 20);
  svg += card(bx, cy0, bw, chh, '#ffffff', TEAL) + mark(bx + 16, cy0 + 18, 'C') + memGrid(bx + 30, cy0 + 30, (r, c) => (r === 2 ? 'aggr' : ''));
  svg += icon('cycle', bx + 10, cy0 + 30 + 14 - 2, 14, TEAL) + icon('cycle', bx + 10, cy0 + 30 + 42 - 2, 14, TEAL);
  const ix = bx + 196;
  svg += chipBox(ix, cy0 + 16, 26, 16, BLUE) + chipBox(ix + 34, cy0 + 16, 26, 16, INK_2) + para(ix, cy0 + 50, L('who'), 120, 10.5, INK, 'start', 700).svg + para(ix, cy0 + 54 + wp.height, L('defend'), 120, 10.5, TEAL, 'start', 700).svg;
  // A 分出 B、C
  const am = y0 + ah / 2;
  svg += `<path d="M${ax + aw} ${am} C${ax + aw + 16} ${am}, ${bx - 18} ${y0 + bh / 2}, ${bx - 6} ${y0 + bh / 2}" fill="none" stroke="${RED}" stroke-width="1.4"/>` + arrow(bx - 8, y0 + bh / 2, bx - 2, y0 + bh / 2, RED, 1.4)
    + `<path d="M${ax + aw} ${am} C${ax + aw + 16} ${am}, ${bx - 18} ${cy0 + chh / 2}, ${bx - 6} ${cy0 + chh / 2}" fill="none" stroke="${TEAL}" stroke-width="1.4"/>` + arrow(bx - 8, cy0 + chh / 2, bx - 2, cy0 + chh / 2, TEAL, 1.4);
  return { svg, height: Math.max(y0 + ah, cy0 + chh) + 12 };
}

// ch24 NAND：四列電荷狀態分布（SLC、MLC、TLC、QLC 分別是 2、4、8、16 個鐘形，圖內不寫峰數），四列共用同寬的電壓範圍（虛線），
// 越往下峰越窄、峰間空隙越窄；右邊是可抹寫次數（逐列變短的長條）與 ECC（資料格後接越來越多的檢查位元，沿用 ECC 圖配色）。都只是示意
function nandStates(spec, en, kit) {
  const { L, t, para, arrow } = tools(spec, en, kit);
  const y0 = 12, px0 = 136, px1 = 432, bx = 452, ex = 548;
  const hs = [para(0, 0, L('s1'), 260, 10.5, INK, 'middle', 700), para(0, 0, L('s3'), 88, 10, TEAL, 'start', 700), para(0, 0, L('n3'), 76, 10, AMBER, 'start', 700), para(0, 0, L('s0'), 100, 10.5, INK, 'start', 700)];
  const hh = Math.max(...hs.map(p => p.height));
  let svg = para((px0 + px1) / 2, y0 + 12, L('s1'), 260, 10.5, INK, 'middle', 700).svg + para(bx, y0 + 12, L('s3'), 88, 10, TEAL, 'start', 700).svg
    + para(ex, y0 + 12, L('n3'), 76, 10, AMBER, 'start', 700).svg + para(16, y0 + 12, L('s0'), 100, 10.5, INK, 'start', 700).svg;
  const r0 = y0 + hh + 18, rh = 50;
  svg += arrow(36, r0, 36, r0 + 4 * rh - 8, INK, 1.6);
  svg += `<path d="M${px0} ${r0 - 4} V${r0 + 4 * rh} M${px1} ${r0 - 4} V${r0 + 4 * rh}" stroke="${MUTED}" stroke-dasharray="3 3"/>`;
  const rows = [['slc', 2, 1], ['mlc', 4, 2], ['tlc', 8, 4], ['qlc', 16, 6]], bars = [78, 54, 32, 14];
  let gapQ = null;
  rows.forEach(([k, n, e], i) => {
    const base = r0 + i * rh + 38, pitch = (px1 - px0) / n, hw = pitch * 0.36;
    const c0 = px0 + pitch * 0.5, c1 = c0 + pitch;
    svg += `<rect x="${(c0 + hw).toFixed(1)}" y="${base - 30}" width="${(c1 - hw - c0 - hw).toFixed(1)}" height="30" fill="${AMBER_L}" opacity=".7"/>`;
    svg += Array.from({ length: n }, (_, j) => `<path d="${bell(px0 + pitch * (j + 0.5), hw, 28, base)}" fill="${BLUE_L}" stroke="${BLUE}" stroke-width=".9"/>`).join('') + `<path d="M${px0} ${base} H${px1}" stroke="${INK_2}"/>`;
    svg += t(px0 - 14, base - 10, L(k), 11.5, INK, 'end', 800);
    svg += `<rect x="${bx}" y="${base - 20}" width="${bars[i]}" height="12" rx="2" fill="${TEAL_L}" stroke="${TEAL}"/>`;
    svg += `<rect x="${ex}" y="${base - 20}" width="22" height="12" rx="2" fill="${TEAL_L}" stroke="${TEAL}"/>` + Array.from({ length: e }, (_, j) => `<rect x="${ex + 25 + j * 8}" y="${base - 20}" width="6" height="12" rx="1" fill="${AMBER_L}" stroke="${AMBER}" stroke-width=".8"/>`).join('');
    if (i === 3) gapQ = [(c0 + c1) / 2, base - 30];
  });
  // 2.37.4：補上座標軸：橫軸是電荷（越往右存的電荷越多），縱軸是單元數；只標名稱，不放刻度數字
  const lastBase = r0 + 3 * rh + 38;
  svg += arrow(px1 - 10, lastBase + 9, px1 + 2, lastBase + 9, MUTED, 1.1) + t(px1 - 14, lastBase + 13, L('xq'), 10, MUTED, 'end', 700);
  svg += arrow(px0, r0 + 38, px0, r0 + 4, MUTED, 1.1) + t(px0 + 5, r0 + 8, L('yc'), 10, MUTED, 'start', 700);
  const yb = r0 + 4 * rh + 6, gp = para(0, 0, L('s2'), 200, 10.5, AMBER, 'start', 700);
  svg += `<path d="M${gapQ[0]} ${gapQ[1] + 30} L${gapQ[0] + 30} ${yb + 4}" stroke="${AMBER}" stroke-dasharray="2 2"/>` + para(gapQ[0] + 34, yb + 12, L('s2'), 200, 10.5, AMBER, 'start', 700).svg;
  return { svg, height: yb + 12 + gp.height + 6 };
}

export const PICTORIALS = { eccSoftErrors, steppingLayers, dramRefresh, rowHammer, nandStates };
export { eccSoftErrors, steppingLayers, dramRefresh, rowHammer, nandStates };
