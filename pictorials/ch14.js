// ch14 的段落實物示意圖繪製函式（自 pictorials.js 依章拆出，函式內容未改）；共用配色與工具在 pictorials/shared.js。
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
  AMBER,
  AMBER_L,
  AMBER_XL,
  RED,
  SI,
  LIGHT,
  tools,
  COPPER,
  DIE_C,
  card,
  tick,
  textW
} from './shared.js';


// ch14 名稱的由來：上排三格把「一個電晶體所占的面積」畫成長寬比約 1.41 的長方形；長寬乘以 0.7 後，兩個縮小的長方形轉 90 度並排，
// 剛好大致填滿原長方形（技術審查修正：正方形放不下兩個 0.7 倍的正方形）。下排保留原本節點名稱的演變
function nodeShrink(spec, en, kit) {
  const { L, t, para, arrow, mark } = tools(spec, en, kit);
  const W = 120, H = 85, k = 0.7;
  // 閘極的長寬都按外框比例，縮小時一起變成 0.7 倍（審查意見）
  const gate = (x, y, w, h, vertical) => vertical
    ? `<rect x="${x + w * 0.4}" y="${y + h * 0.05}" width="${w * 0.2}" height="${h * 0.9}" fill="${AMBER_L}" stroke="${AMBER}" stroke-width=".7"/>`
    : `<rect x="${x + w * 0.05}" y="${y + h * 0.4}" width="${w * 0.9}" height="${h * 0.2}" fill="${AMBER_L}" stroke="${AMBER}" stroke-width=".7"/>`;
  const cell = (x, y, w, h, vertical, fill = TEAL_L) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${TEAL}"/>` + gate(x, y, w, h, vertical);
  let svg = '';
  const top = 18;
  // A：原尺寸
  svg += mark(18, top, 'A') + cell(48, top + 10, W, H, false);
  // B：長和寬都乘以 0.7，左下對齊；差額淡色
  const bx = 240;
  svg += mark(bx - 12, top, 'B') + `<rect x="${bx}" y="${top + 10}" width="${W}" height="${H}" fill="#f8fafc" stroke="${MUTED}" stroke-dasharray="4 3"/>` + cell(bx, top + 10 + H - H * k, W * k, H * k, false);
  // C：原尺寸裡並排兩個縮小後轉 90 度的長方形
  const cx = 448;
  svg += mark(cx - 12, top, 'C') + `<rect x="${cx}" y="${top + 10}" width="${W}" height="${H}" fill="none" stroke="${MUTED}" stroke-dasharray="4 3"/>`
    + cell(cx, top + 10 + (H - W * k), H * k, W * k, true) + cell(cx + H * k, top + 10 + (H - W * k), H * k, W * k, true)
    // 旋轉符號：C 格是 B 格縮小後的長方形轉 90 度
    + `<path d="M${cx + W + 22} ${top + 44} a10 10 0 1 1 -8 -10" fill="none" stroke="${TEAL}" stroke-width="1.4"/><path d="M${cx + W + 14} ${top + 34} l6 -4 l1 7 z" fill="${TEAL}"/>`;
  const ty = top + H + 30;
  const times = para(bx + W / 2, ty, L('times07'), 190, 11, INK, 'middle', 700);
  const half = para(bx + W / 2, ty + times.height, L('half'), 190, 10.5, TEAL, 'middle', 600);
  const twice = para(cx + W / 2, ty, L('twice'), 180, 11, INK, 'middle', 700);
  svg += times.svg + half.svg + twice.svg + arrow(178, top + 52, 228, top + 52) + arrow(372, top + 52, 432, top + 52);
  // 下排：名稱怎麼從對應尺寸變成世代代號
  let y = ty + Math.max(times.height + half.height, twice.height) + 22;
  // I2：上下排之間插入節點名稱的數列，放在由左往右遞減的對數軸上：主節點實心點、數字在上；半世代空心點、數字在下。
  // 每代 0.7 倍的主節點在對數軸上大致等距（技術審查修正：不畫色帶與分界、不放埃）
  const X = v => 40 + (Math.log(180) - Math.log(v)) / Math.log(60) * 540, ya = y + 36, hw = textW(L('halfNode'), 10.5);
  svg += `<path d="M16 ${y - 8} H624" stroke="${LINE}"/>` + t(16, y + 8, L('names'), 11.5, INK, 'start', 700)
    + `<circle cx="${(616 - hw).toFixed(1)}" cy="${y + 4}" r="3.5" fill="#ffffff" stroke="${TEAL}" stroke-width="1.4"/>` + t(624, y + 8, L('halfNode'), 10.5, INK_2, 'end')
    + arrow(26, ya, 604, ya, INK_2, 1.2);
  [180, 130, 90, 65, 45, 32, 22, 14, 10, 7, 5, 3].forEach(v => { svg += `<circle cx="${X(v).toFixed(1)}" cy="${ya}" r="4.5" fill="${TEAL}"/>` + t(X(v).toFixed(1), ya - 9, L(`n${v}`), 10.5, INK, 'middle', 600); });
  [40, 28, 20, 12].forEach(v => { svg += `<circle cx="${X(v).toFixed(1)}" cy="${ya}" r="3.5" fill="#ffffff" stroke="${TEAL}" stroke-width="1.4"/>` + t(X(v).toFixed(1), ya + 19, L(`h${v}`), 10, MUTED); });
  svg += t(X(3) + 10, ya - 9, L('nm'), 10.5, INK, 'start', 600);
  y = ya + 40;
  svg += `<path d="M16 ${y - 8} H624" stroke="${LINE}"/>`;
  const chips = [[['agreed', 11, INK, 700], ['roughly', 10, INK_2, 400]], [['shrink07', 11, INK, 700]], [['complex', 11, INK, 700], ['cantKeep', 10, INK_2, 400]], [['apart', 11, RED, 700]], [['angstrom', 11, INK, 700], ['labelsOnly', 10, INK_2, 400]]];
  const cw = 112, cg = (608 - 5 * cw) / 4;
  // 「埃」那一格補回主語「也有公司」：並非整個產業都改用埃（審查意見）
  const chipText = kk => kk === 'angstrom' ? (en ? `${L('someCos')} ${L('angstrom')}` : `${L('someCos')}${L('angstrom')}`) : L(kk);
  const ch = Math.max(...chips.map(rows => rows.reduce((h, [kk, s, c, wt]) => h + para(0, 0, chipText(kk), cw - 12, s, c, 'middle', wt).height + 2, 0))) + 20;
  chips.forEach((rows, i) => {
    const x = 16 + i * (cw + cg);
    svg += `<rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="8" fill="${i === 3 ? '#fff1f2' : LIGHT}" stroke="${i === 3 ? RED : LINE}"/>`;
    let yy = y + 18;
    rows.forEach(([kk, s, c, wt]) => { const p = para(x + cw / 2, yy, chipText(kk), cw - 12, s, c, 'middle', wt); svg += p.svg; yy += p.height + 2; });
    if (i < 4) svg += arrow(x + cw + 1, y + ch / 2, x + cw + cg - 1, y + ch / 2);
  });
  return { svg, height: Math.ceil(y + ch + 8) };
}

// ── F 批：正文數值校勘後補畫 ──

// ch14 真實微縮標尺與 DTCO／STCO 條例總覽（計畫 P051）：CPP 與第一層金屬最小節距的表列典型值畫在同一條從 0 nm 起的線性軸上，
// 虛線標出「3nm」這個節點名稱的位置，對照真正的節距。技術審查修正：兩組各用一色，第三段各照正文標籤（2nm/A14 與 1.4nm/A14 預估），
// 不暗示同一世代；預估值畫成空心虛線。圖中不放單一晶圓廠的製程名稱，世代只寫 2nm、1.4nm。3nm 與 2nm 的 CPP 相同，旁邊標出正文的說明。
// 數值文字加白邊，避免被格線穿過。下段保留被取代方框圖的軌道高度、DTCO 與 STCO。2.23.0 正文數值校勘核可後才畫
function cppScale(spec, en, kit) {
  const { L, t, para, lines } = tools(spec, en, kit);
  const halo = (x, y, text, size, fill, anchor, weight) => t(x, y, text, size, fill, anchor, weight).replace('<text ', '<text stroke="#ffffff" stroke-width="3" stroke-linejoin="round" paint-order="stroke" ');
  const y0 = 12, xl = 168, X = v => xl + v * 7, sep = en ? ': ' : '：';
  // 節距記號：兩端短豎線加一條連線，不用箭頭（小圖裡箭頭會疊在一起）
  const pitch = (x1, y1, x2, y2, c) => x1 === x2
    ? `<path d="M${x1 - 3} ${y1} h6 M${x1 - 3} ${y2} h6 M${x1} ${y1} V${y2}" stroke="${c}" stroke-width="1.2"/>`
    : `<path d="M${x1} ${y1 - 3} v6 M${x2} ${y1 - 3} v6 M${x1} ${y1} H${x2}" stroke="${c}" stroke-width="1.2"/>`;
  const minis = {
    // CPP：鰭上三支閘極，標出相鄰兩支的中心距（X 方向）
    gates: (x, y) => `<rect x="${x + 2}" y="${y + 18}" width="44" height="8" fill="${SI}" stroke="${INK_2}" stroke-width=".6"/>` + [8, 21, 34].map(d => `<rect x="${x + d}" y="${y + 9}" width="6" height="21" rx="1" fill="${TEAL_L}" stroke="${TEAL}"/>`).join('') + pitch(x + 11, y + 4, x + 24, y + 4, TEAL),
    // M1P：三條最底層金屬線，標出相鄰兩條的中心距（Y 方向）
    metal: (x, y) => [4, 15, 26].map(d => `<rect x="${x + 2}" y="${y + d}" width="36" height="5" rx="1" fill="${BLUE_L}" stroke="${BLUE}"/>`).join('') + pitch(x + 44, y + 6.5, x + 44, y + 17.5, BLUE),
    // 軌道高度：單元外框內的軌道，右側標單元高度
    tracks: (x, y) => `<rect x="${x + 2}" y="${y + 2}" width="36" height="30" fill="#ffffff" stroke="${INK_2}"/>` + [8, 14, 20, 26].map(d => `<path d="M${x + 5} ${y + d} H${x + 35}" stroke="${MUTED}" stroke-dasharray="3 2"/>`).join('') + pitch(x + 44, y + 2, x + 44, y + 32, INK_2)
  };
  let svg = t(16, y0 + 12, L('metrics'), 12, INK, 'start', 800);
  let y = y0 + 26;
  const groups = [
    ['cpp', 'cppAbbr', 'cppItem', 'cppNote', TEAL_L, TEAL, 'gates', [['g7', 54, 57, 'v7c'], ['g3', 45, 50, 'v3c'], ['g2', 45, 50, 'v3c']], true],
    ['m1p', 'm1pAbbr', 'm1pItem', 'm1pNote', BLUE_L, BLUE, 'metal', [['g7', 36, 40, 'v7m'], ['g3e', 23, 30, 'v3m'], ['g14', 20, 22, 'v14', true]]]
  ];
  const zones = [];
  groups.forEach(([n, ab, it, nt, f, s, mini, rows, stall]) => {
    svg += minis[mini](16, y) + t(72, y + 12, `${L(n)}${en ? ' (' : '（'}${L(ab)}${en ? ')' : '）'}`, 11.5, s, 'start', 800) + t(624, y + 12, L(nt), 10, s, 'end', 600) + t(72, y + 27, L(it), 10, INK_2, 'start');
    let ry = y + 50;
    const top = ry - 10;
    rows.forEach(([g, a, b, v, proj]) => {
      svg += t(xl - 10, ry + 4, proj ? `${L(g)}${en ? ', ' : '（'}${L('proj')}${en ? '' : '）'}` : L(g), 10.5, INK, 'end', 700)
        + `<rect x="${X(a)}" y="${ry - 5}" width="${X(b) - X(a)}" height="10" rx="2" fill="${proj ? '#ffffff' : f}" stroke="${s}" stroke-width="${proj ? 1.4 : 1}"${proj ? ' stroke-dasharray="3 2"' : ''}/>`
        + halo(X(b) + 6, ry + 3.5, L(v), 9.5, INK_2, 'start', 600);
      ry += 20;
    });
    // 3nm 與 2nm 的 CPP 相同：左側括號加正文的說明
    if (stall) svg += `<path d="M${X(45) - 5} ${y + 65} h-4 V${y + 95} h4" fill="none" stroke="${s}" stroke-width="1.2"/>` + halo(X(45) - 14, y + 84, L('stall'), 10, s, 'end', 700);
    zones.push([top, ry - 10]);
    y = ry + 6;
  });
  // 刻度格線只畫在色條所在的兩區；軸每 10 nm 一格，只標正文出現過的數字
  const ay = y + 2, ticks = [0, 10, 20, 30, 40, 50, 60];
  const grid = zones.map(([a, b]) => ticks.map(v => `<path d="M${X(v)} ${a} V${b}" stroke="${LINE}" stroke-dasharray="2 3"/>`).join('')).join('');
  svg = grid + svg;
  svg += `<path d="M${X(0)} ${ay} H${X(60)}" stroke="${INK_2}"/>` + ticks.map(v => `<path d="M${X(v)} ${ay} v4" stroke="${INK_2}"/>`).join('')
    + [[0, 'a0'], [20, 'a20'], [40, 'a40']].map(([v, k]) => t(X(v), ay + 15, L(k), 9.5, MUTED, 'middle', 600)).join('') + t(X(60) + 8, ay + 4, L('nm'), 9.5, MUTED, 'start', 600);
  // 3nm 的位置：虛線穿過兩區色條直到軸上，下方寫這是商業命名
  svg += zones.map(([a, b]) => `<path d="M${X(3)} ${a} V${b}" stroke="${AMBER}" stroke-width="1.4" stroke-dasharray="4 3"/>`).join('') + `<path d="M${X(3)} ${zones[1][1]} V${ay}" stroke="${AMBER}" stroke-width="1.4" stroke-dasharray="4 3"/>`
    + `<path d="M${X(3)} ${ay + 1} l-4 7 h8 z" fill="${AMBER}"/>` + t(X(3) + 8, ay + 30, `${L('g3')}${sep}${L('myth')}`, 10, AMBER, 'start', 700);
  // 軌道高度：單元高度等於軌道數乘金屬節距；軌道數依 2.36.0 正文校勘 I11-1 分兩行（由 9T、7.5T/6T 縮減至 6T、5T）
  const yt = ay + 44;
  svg += minis.tracks(16, yt) + t(72, yt + 12, L('track'), 11.5, INK, 'start', 800) + t(624, yt + 12, L('trackNote'), 10, INK_2, 'end', 600)
    + t(72, yt + 27, L('trackItem'), 10, INK_2, 'start') + t(72, yt + 41, L('trackT'), 10, INK_2, 'start') + t(72, yt + 55, L('trackT2'), 10, INK_2, 'start');
  // 下段：DTCO 與 STCO 兩張卡。小標題由兩張卡的標籤組成（2.36.0 軌道數多一行標籤後，原本的 dtcoStco 標籤併入，畫面文字不變）
  const yd = yt + 70;
  svg += `<path d="M16 ${yd} H624" stroke="${LINE}"/>` + t(16, yd + 20, `${L('dtco')}${en ? '/' : '／'}${L('stco')}`, 12, INK, 'start', 800);
  const cy = yd + 30, cw = 300;
  const cardArt = [
    // DTCO：電晶體下方的埋入電源軌（紅）
    (x, y) => `<rect x="${x + 10}" y="${y + 22}" width="40" height="8" fill="${SI}" stroke="${INK_2}" stroke-width=".6"/>` + [16, 34].map(d => `<rect x="${x + d}" y="${y + 10}" width="8" height="12" rx="1" fill="${TEAL_L}" stroke="${TEAL}"/>`).join('') + `<rect x="${x + 10}" y="${y + 31}" width="40" height="4" fill="${RED}"/>`,
    // STCO：功能不同的小晶片放在同一片基底上
    (x, y) => `<rect x="${x + 8}" y="${y + 28}" width="44" height="6" fill="${SI}" stroke="${INK_2}"/>` + [[10, DIE_C], [24, BLUE_L], [38, AMBER_L]].map(([d, f]) => `<rect x="${x + d}" y="${y + 14}" width="12" height="13" fill="${f}" stroke="${INK_2}"/>`).join('')
  ];
  // 英文 DTCO 的說明在 via 前斷行，不把 3D 和 cell-level 拆開
  // I2：DTCO 卡加一句表格裡的「單世代可額外榨出 15–25% 等效面積微縮」；STCO 的說明後面補上單一曝光視場極限的 858 mm²（技術審查；
  // 密度待正文與工程物件統一後再放）。英文正文的 858 mm² 包在 code 標記裡，所以數字單獨成一個標籤，接在說明後面
  const noteText = k => (k === 'stcoNote' ? (en ? `${L(k)} (${L('reticleV')})` : `${L(k)}（${L('reticleV')}）`) : L(k));
  const note = (x, yy, k) => { const s = noteText(k), i = en ? s.indexOf(' via ') : -1; return i > 0 ? lines(x, yy, [s.slice(0, i), s.slice(i + 1)], 10, TEAL, 'start', 600) : para(x, yy, s, cw - 72, 10, TEAL, 'start', 600); };
  // 英文在「15–25%」前斷行，不讓數字範圍被拆成「15」與「–25%」兩行（2.37.7）
  const gain = (x, yy) => {
    const s = en ? `${L('dtcoGain')} ${L('perNode')}` : `${L('perNode')}${L('dtcoGain')}`, i = en ? s.indexOf('15–25%') : -1;
    return i > 0 ? lines(x, yy, [s.slice(0, i).trim(), s.slice(i)], 10, AMBER, 'start', 700) : para(x, yy, s, cw - 72, 10, AMBER, 'start', 700);
  };
  const cards = [['dtco', 'dtcoItem', 'dtcoNote'], ['stco', 'stcoItem', 'stcoNote']].map(([k, it, nt]) => [k, para(0, 0, L(it), cw - 72, 10), note(0, 0, nt), it, nt]);
  const ch = Math.max(...cards.map(([k, a, b]) => 24 + a.height + b.height + (k === 'dtco' ? gain(0, 0).height + 2 : 0) + 8), 46);
  cards.forEach(([k, a, b, it, nt], i) => {
    const x = 16 + i * (cw + 8);
    svg += card(x, cy, cw, ch) + cardArt[i](x, cy + 2) + t(x + 62, cy + 18, L(k), 11.5, INK, 'start', 800)
      + para(x + 62, cy + 34, L(it), cw - 72, 10, INK_2, 'start').svg + note(x + 62, cy + 34 + a.height, nt).svg + (k === 'dtco' ? gain(x + 62, cy + 36 + a.height + b.height).svg : '');
  });
  return { svg, height: cy + ch + 8 };
}

// ch14「3 奈米」裡沒有 3 奈米：上方是新聞的說法與常見誤解；下方俯視三根閘極，相鄰閘極的中心距與 3 奈米短段按同一比例畫
// （每奈米 5 px）。第二根閘極的中心落在四十到五十奈米的淡色帶內，只標正文的「四、五十奈米」；閘極寬度正文沒寫，只是示意（技術審查修正）
function noThreeNm(spec, en, kit) {
  const { L, t, para, dim } = tools(spec, en, kit);
  const s = 5, x0 = 130, gw = 64, xc = [x0, x0 + 45 * s, x0 + 90 * s];
  const tag = en ? `"${L('process')}"` : `「${L('process')}」`, tagW = textW(tag, 12) + 26;
  const myth = para(16 + tagW + 14, 30, L('assume'), 608 - tagW - 14, 11, INK_2, 'start');
  let svg = `<rect x="16" y="12" width="${tagW}" height="26" rx="13" fill="${AMBER_XL}" stroke="${AMBER}"/>` + t(16 + tagW / 2, 30, tag, 12, AMBER, 'middle', 700) + myth.svg;
  const yh = 12 + Math.max(26, myth.height + 6) + 28;
  svg += t(16, yh, en ? `${L('inFact')}: ${L('gen')}` : `${L('inFact')}：${L('gen')}`, 12.5, INK, 'start', 800);
  // 間距：說明、數值、尺寸線，再往下是閘極
  const mid = (xc[0] + xc[1]) / 2;
  const lbl = para(mid, yh + 26, L('gates'), 200, 10.5, INK_2);
  const yv = yh + 26 + lbl.height + 2, yd = yv + 10, g0 = yd + 12, g1 = g0 + 92;
  svg += xc.map(c => `<rect x="${c - gw / 2}" y="${g0}" width="${gw}" height="${g1 - g0}" fill="${BLUE_L}" stroke="${BLUE}"/>`).join('');
  // 第二根閘極的中心可能在 40 到 50 奈米之間：淡色帶只畫在尺寸線到閘極上緣之間，不蓋住閘極（畫完後審查修正）
  svg += `<rect x="${x0 + 40 * s}" y="${yd + 7}" width="${10 * s}" height="${g0 - yd - 8}" fill="${AMBER_L}" fill-opacity=".7" stroke="${AMBER}" stroke-dasharray="3 2"/>`;
  svg += xc.map(c => `<path d="M${c} ${yd - 4} V${g1 + 6}" stroke="${BLUE}" stroke-dasharray="4 3"/>`).join('');
  svg += dim(xc[0], yd, xc[1], yd, TEAL) + lbl.svg + t(mid, yv, L('pitch'), 12, TEAL, 'middle', 800);
  // 同一比例的 3 奈米：淡灰短段，從第一根閘極的中心線起算
  const y3 = g1 + 34;
  svg += `<path d="M${x0} ${g1 + 6} V${y3 - 10}" stroke="${BLUE}" stroke-dasharray="4 3"/><rect x="${x0}" y="${y3 - 10}" width="${3 * s}" height="11" fill="${LINE}" stroke="${MUTED}"/>`;
  const three = t(x0 + 3 * s + 8, y3, L('three'), 11.5, MUTED, 'start', 700), tx3 = x0 + 3 * s + 8 + textW(L('three'), 11.5) + 18;
  const none = para(tx3, y3, L('none'), 624 - tx3, 11.5, RED, 'start', 700);
  svg += three + none.svg;
  // 結論
  const yc = y3 + none.height + 18;
  const end = para(320, yc + 22, en ? `${L('name')}, ${L('notSize')}` : `${L('name')}，${L('notSize')}`, 600, 12.5, INK, 'middle', 800);
  svg += `<path d="M16 ${yc} H624" stroke="${LINE}"/>` + end.svg;
  return { svg, height: Math.ceil(yc + 22 + end.height) };
}

// ch14 微縮不只靠製程：A 兩個標準元件同寬、軌道間距相同，只差軌道數；右邊的虛線框是左邊的高度（DTCO）。
// B PDK 是晶圓廠交給設計者的一套資料：設計規則與電晶體的電性模型；設計者依照 PDK 設計，晶片才做得出來、符合預期（技術審查：兩筆提案合成一張）
function dtcoPdk(spec, en, kit) {
  const { L, t, para, arrow, mark, icon } = tools(spec, en, kit);
  const y0 = 12;
  let svg = '';
  // A：軌道數
  const ta = para(48, y0 + 22, L('dtco'), 256, 11.5, INK, 'start', 700);
  const tp = 9, cw = 92, lx = 46, rx = 194, yb = y0 + 34 + ta.height + 96;
  const cell = (x, n) => {
    const h = n * tp + 6;
    let o = `<rect x="${x}" y="${yb - h}" width="${cw}" height="${h}" fill="#ffffff" stroke="${INK_2}"/>`;
    for (let k = 0; k < n; k++) o += `<rect x="${x + 6}" y="${(yb - 4.8 - k * tp).toFixed(1)}" width="${cw - 12}" height="3.6" rx="1" fill="${COPPER}" stroke="${AMBER}" stroke-width=".5"/>`;
    return o;
  };
  svg += mark(30, y0 + 18, 'A') + ta.svg + cell(lx, 9) + `<rect x="${rx}" y="${yb - 9 * tp - 6}" width="${cw}" height="${9 * tp + 6}" fill="none" stroke="${MUTED}" stroke-dasharray="4 3"/>` + cell(rx, 6)
    + arrow(lx + cw + 14, yb - 34, rx - 8, yb - 34);
  const fewer = para(164, yb + 36, L('fewer'), 270, 11, INK, 'middle', 700);
  const same = para(164, yb + 38 + fewer.height, L('notShrunk'), 270, 10.5, INK_2);
  const small = para(164, yb + 40 + fewer.height + same.height, L('smaller'), 270, 11, TEAL, 'middle', 700);
  svg += t(lx + cw / 2, yb + 15, L('cells'), 10, MUTED) + t(rx + cw / 2, yb + 15, L('cells'), 10, MUTED) + fewer.svg + same.svg + small.svg;
  const bottomA = yb + 40 + fewer.height + same.height + small.height;
  // B：PDK
  const tb = para(362, y0 + 22, L('pdk'), 250, 11.5, INK, 'start', 700);
  const by = y0 + 34 + tb.height + 12, bx0 = 386, bx1 = 572;
  const r1 = para(0, 0, L('rules'), bx1 - bx0 - 34, 10), r2 = para(0, 0, L('models'), bx1 - bx0 - 34, 10);
  const bh = r1.height + r2.height + 30;
  svg += mark(342, y0 + 18, 'B') + tb.svg
    + icon('fab', 336, by + bh / 2 - 20, 40, BLUE) + t(356, by + bh / 2 + 36, L('fab'), 10.5, INK, 'middle', 700)
    + icon('eda', 578, by + bh / 2 - 18, 36, TEAL) + t(596, by + bh / 2 + 36, L('designers'), 10.5, INK, 'middle', 700)
    + `<path d="M${bx0} ${by} H${bx1 - 14} L${bx1} ${by + bh / 2} L${bx1 - 14} ${by + bh} H${bx0} Z" fill="${TEAL_XL}" stroke="${TEAL}" stroke-width="1.4"/>`;
  const chip = (y, p, k) => `<rect x="${bx0 + 10}" y="${y}" width="${bx1 - bx0 - 34}" height="${p.height + 6}" rx="3" fill="#ffffff" stroke="${TEAL}" stroke-opacity=".6"/>` + para(bx0 + 10 + (bx1 - bx0 - 34) / 2, y + 13, L(k), bx1 - bx0 - 40, 10, INK_2).svg;
  svg += chip(by + 8, r1, 'rules') + chip(by + 18 + r1.height, r2, 'models');
  const yf = by + bh + 26;
  const follow = para(478, yf, L('follow'), 270, 11, INK, 'middle', 700);
  const yo = yf + follow.height + 10;
  svg += follow.svg + arrow(478, yo - 8, 478, yo + 2, TEAL, 1.3);
  const made = para(0, 0, L('made'), 120, 10.5, TEAL, 'start', 700), exp = para(0, 0, L('expected'), 120, 10.5, TEAL, 'start', 700);
  svg += tick(352, yo + 14) + para(362, yo + 18, L('made'), 124, 10.5, TEAL, 'start', 700).svg + tick(498, yo + 14) + para(508, yo + 18, L('expected'), 112, 10.5, TEAL, 'start', 700).svg;
  const bottomB = yo + 18 + Math.max(made.height, exp.height);
  const H = Math.max(bottomA, bottomB) + 8;
  return { svg: card(16, y0, 296, H - y0, LIGHT) + card(328, y0, 296, H - y0, LIGHT) + svg, height: H + 8 };
}

export const PICTORIALS = { nodeShrink, cppScale, noThreeNm, dtcoPdk };
export { nodeShrink, cppScale, noThreeNm, dtcoPdk };
