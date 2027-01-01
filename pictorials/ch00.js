// ch00 的段落實物示意圖繪製函式（自 pictorials.js 依章拆出，函式內容未改）；共用配色與工具在 pictorials/shared.js。
// 章節頁經 section-diagrams.js 的 loadSectionDiagrams 只載入本章這一檔。
import { box, shape, dot, oval, line, go, bad, good, ring, foup, balls, axes, plot, WARM, SLATE, TEAL as SCENE_TEAL, BLUE as SCENE_BLUE, VIOLET as SCENE_VIOLET } from './scenes.js';
import { INK, INK_2, MUTED, LINE, TEAL, TEAL_L, TEAL_XL, BLUE, BLUE_XL, AMBER, PINK, PINK_L, RED, SI, LIGHT, tools, factory, waferTop, card, fullDies, GREEN, headline, TEAL_D } from './shared.js';


// ch00 誰負責什麼：設計、製造、封測三段。IDM 的括號實線跨設計與製造、虛線延伸到封測（本章 IDM 條目：自有產品設計、製造、封裝測試與銷售；
// 封測段也有獨立的 OSAT，所以用虛線）；供應商只供應製造段，四種供應物各自畫出（4.5.0）。
// 4.7.0：分成藍、桃紅兩條路線，每條連線都從一家公司的框邊出發、到下一家的框邊為止，不再穿過別家；手機一段一段往下讀
function industryMap(spec, en, kit) {
  const { L, t, para, arrow } = tools(spec, en, kit);
  let svg = '';
  const idmName = para(320, 20, L('idm'), 400, 12.5, PINK, 'middle', 700);
  const idmDesc = para(320, 20 + idmName.height + 2, L('idmDoes'), 400, 11, INK_2);
  const yb = 20 + idmName.height + idmDesc.height + 4, yz = yb + 18;
  svg += idmName.svg + idmDesc.svg + `<path d="M18 ${yb + 9} V${yb} H356" fill="none" stroke="${PINK}" stroke-width="1.8"/><g class="wide-only"><path d="M361 ${yb} H622 V${yb + 9}" fill="none" stroke="${PINK}" stroke-width="1.8" stroke-dasharray="6 4"/></g>`;
  // 一家公司一個框：上面是實物，下面是名稱與它做的事；上排是委外的路線，下排是 IDM 自己的路線
  const words = (x, y, name, desc, w, color = INK) => { const p = para(x, y, L(name), w, 12, color, 'middle', 700), q = desc ? para(x, y + p.height + 1, L(desc), w, 11) : { svg: '', height: 0 }; return { svg: p.svg + q.svg, height: p.height + q.height }; };
  const zones = [[16, 163, 'zoneDesign'], [193, 163, 'zoneMake'], [392, 232, 'zoneTest']], cw = 151, yA = yz + 30, art = 62;
  const hA = art + 10 + Math.max(words(0, 0, 'fabless', 'fablessDoes', cw - 12).height, words(0, 0, 'foundry', 'foundryDoes', cw - 12).height), yB = yA + hA + 10, own = art + 10 + words(0, 0, 'idmShort', 'idmMakes', cw - 12).height, hB = own, yC = yB + (hB - own) / 2;
  // 供應商的框在兩個製造相關區塊下面，封測區塊與左邊整塊等高
  const end = yB + hB + 8, ys = end + 32, bandH = 78, foot = ys + bandH;
  zones.forEach(([x, w, key]) => { svg += `<rect x="${x}" y="${yz}" width="${w}" height="${(key === 'zoneTest' ? foot : end) - yz}" rx="8" fill="${LIGHT}" stroke="${LINE}"/>` + t(x + w / 2, yz + 21, L(key), 13, TEAL, 'middle', 700); });
  const firm = (x, y, h, fill, stroke, w = cw) => `<rect x="${x + 6}" y="${y}" width="${w}" height="${h}" rx="6" fill="${fill}" stroke="${stroke}"/>`;
  svg += firm(16, yA, hA, '#f3faff', '#9cc9e6') + firm(193, yA, hA, '#f3faff', '#9cc9e6') + firm(16, yB, hB, '#fff5fa', '#e6a9c8') + firm(193, yB, hB, '#fff5fa', '#e6a9c8') + firm(392, yA, foot - 8 - yA, '#f2fdfa', '#9adfd0', 220);
  const screen = (x, y, w, h, fill, stroke) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${fill}" stroke="${stroke}" stroke-width="1.4"/><path d="M${x + w / 2} ${y + h} v6 M${x + w / 2 - 11} ${y + h + 7} h22" stroke="${stroke}" stroke-width="1.6"/>`
    + `<path d="M${x + w * 0.14} ${y + h * 0.3} h${w * 0.28} v${h * 0.34} h${w * 0.24} M${x + w * 0.5} ${y + h * 0.2} h${w * 0.36} M${x + w * 0.18} ${y + h * 0.82} h${w * 0.62} M${x + w * 0.8} ${y + h * 0.4} v${h * 0.42}" fill="none" stroke="${stroke}" stroke-width="1.3"/>`;
  const fab = (x, y, fill, stroke) => factory(x, y, 72, 54, fill, stroke) + waferTop(x + 72, y + 47, 13, SI, INK_2) + fullDies(x + 72, y + 47, 12, 4).map(c => `<rect x="${(c.x + 0.5).toFixed(1)}" y="${(c.y + 0.5).toFixed(1)}" width="${(c.s - 1).toFixed(1)}" height="${(c.s - 1).toFixed(1)}" fill="${TEAL_L}" stroke="${TEAL}" stroke-width=".6"/>`).join('');
  // 設計：IC 設計公司沒有工廠（打叉的小廠房）；IDM 自己也做設計。製造：兩座廠房各自把電路做在晶圓上
  svg += screen(31, yA + 7, 74, 46, BLUE_XL, BLUE) + factory(118, yA + 20, 44, 34, '#ffffff', MUTED) + `<path d="M116 ${yA + 18} l48 38 M164 ${yA + 18} l-48 38" stroke="${RED}" stroke-width="2"/>` + words(97.5, yA + art + 14, 'fabless', 'fablessDoes', cw - 12).svg
    + fab(232, yA + 2, BLUE_XL, BLUE) + words(274.5, yA + art + 14, 'foundry', 'foundryDoes', cw - 12).svg
    + screen(60.5, yC + 7, 74, 46, PINK_L, PINK) + words(97.5, yC + art + 14, 'idmShort', '', cw - 12, PINK).svg
    + fab(232, yC + 2, PINK_L, PINK) + words(274.5, yC + art + 14, 'idmShort', 'idmMakes', cw - 12, PINK).svg;
  // 封測：兩條路線的晶圓都送到這裡，晶圓 → 切開的晶粒 → 封裝後的晶片
  const cx = 508, R = 60, osat = words(cx, 0, 'osat', 'osatDoes', 208), room = foot - 8 - yA, wy = yA + (room - osat.height - 134 - 2 * R) / 2 + R;
  svg += waferTop(cx, wy, R, SI, INK_2) + fullDies(cx, wy, R - 3, 8).map(c => `<rect x="${(c.x + 1).toFixed(1)}" y="${(c.y + 1).toFixed(1)}" width="${(c.s - 2).toFixed(1)}" height="${(c.s - 2).toFixed(1)}" fill="${TEAL_L}" stroke="${TEAL}" stroke-width=".8"/>`).join('')
    + arrow(cx, wy + R + 5, cx, wy + R + 21, TEAL, 2) + [0, 1, 2, 3].map(i => box('die', cx - 59 + i * 32, wy + R + 26, 22, 22, 0, 1.3)).join('') + arrow(cx, wy + R + 53, cx, wy + R + 69, TEAL, 2)
    + `<path d="${[-32, -11, 11, 32].map(d => `M${cx + d} ${wy + R + 73} v52`).join(' ')}" stroke="${INK_2}" stroke-width="2.4"/><rect x="${cx - 43}" y="${wy + R + 81}" width="86" height="36" rx="3" fill="#334155"/>`
    + words(cx, wy + R + 146, 'osat', 'osatDoes', 208).svg;
  // 設計 → 製造的箭頭畫在兩格之間；製造 → 封測的箭頭整支落在左右兩塊的空隙，手機切開後跟著封測那一段
  svg += [[yA, BLUE], [yC, PINK]].map(([y, c]) => arrow(174, y + art / 2, 197, y + art / 2, c, 2) + arrow(361, y + art / 2, 390, y + art / 2, c, 2)).join('');
  // 設備與材料供應商：四種供應物各自畫在名稱上方，箭頭只指向製造段
  const iy = ys + 10;
  const goods = [
    x => box('steel', x - 20, iy + 4, 40, 34, 3) + box(['#ffffff', SLATE], x - 14, iy + 10, 28, 12, 2) + box('si', x - 9, iy + 17, 18, 3) + line(`M${x + 14} ${iy + 4}v-5`, SLATE, 1.6) + dot([GREEN, GREEN], x + 14, iy - 2, 2.6, 0),
    x => [-13, 7].map(d => shape('water', `M${x + d - 8} ${iy + 14}q0 -6 5 -7v-6h6v6q5 1 5 7v24h-16Z`) + box(['#ffffff', '#0e7490'], x + d - 5, iy + 20, 10, 8)).join(''),
    x => [-12, 0, 12].map(d => shape('al', `M${x + d - 5} ${iy + 12}q0 -6 5 -6q5 0 5 6v26h-10Z`) + box('dark', x + d - 2, iy, 4, 6)).join(''),
    x => [0, 1, 2, 3].map(i => oval('si', x + (i % 2 ? 3 : -3), iy + 34 - i * 9, 22, 6)).join('')
  ];
  svg += `<rect x="16" y="${ys}" width="340" height="${bandH}" rx="8" fill="#ffffff" stroke="#94a3b8"/>` + t(18, ys - 10, L('suppliers'), 12.5, INK, 'start', 700)
    + goods.map((draw, i) => draw(58 + i * 85) + t(58 + i * 85, ys + bandH - 9, L(['tool', 'chem', 'gas', 'waferIn'][i]), 11.5, INK_2, 'middle', 600)).join('')
    + arrow(250, ys - 2, 250, end + 3, INK_2, 1.8) + arrow(299, ys - 2, 299, end + 3, INK_2, 1.8);
  return { svg, height: Math.ceil(foot + 10) };
}

// ch00 一片晶圓的旅程（4.5.0 改畫）：左邊是和指甲一樣大的晶片，放大就是密密麻麻的電晶體；右邊是晶圓沿著很長的路線經過一站又一站，
// 月曆一張張翻過去，最後才是可以使用的晶片。數量沿用正文的文字說法，不換成阿拉伯數字；電晶體與站數都是示意
function scaleTiles(spec, en, kit) {
  const { L, t, para, arrow } = tools(spec, en, kit);
  const bs = en ? 15 : 21;
  const head = (x, w, lead, big, unit) => {
    const a = t(x, 24, L(lead), 12, INK_2, 'start', 600), b = para(x, 28 + bs, L(big), w, bs, TEAL, 'start', 800);
    return { svg: a + b.svg + t(x, 28 + b.height + 15, L(unit), 12, INK, 'start', 700), bottom: 28 + b.height + 15 };
  };
  const left = head(16, 280, 'chipLead', 'transistors', 'unitTr'), right = head(332, 292, 'waferLead', 'steps', 'unitSt');
  let svg = left.svg + right.svg;
  const y0 = Math.max(left.bottom, right.bottom) + 16, yb = y0 + 170;
  svg += `<path d="M312 16 V${yb}" stroke="${LINE}"/>`;
  // 手指與晶片：兩條虛線拉齊指甲與晶片的上下緣
  const ny = y0 + 26, nh = 42, cx = 106;
  svg += shape(['#f6e3d3', '#9a7257'], `M22 ${yb}V${ny + 14}a30 30 0 0 1 60 0V${yb}`, 1.4) + shape(['#fdf4ec', '#9a7257'], `M35 ${ny + nh}V${ny + 14}a17 14 0 0 1 34 0V${ny + nh}q-17 7 -34 0Z`)
    + line(`M38 ${ny + 82}q14 5 28 0M36 ${ny + 90}q16 5 32 0`, '#9a7257', 1.1)
    + `<path d="M72 ${ny} H${cx - 4} M74 ${ny + nh} H${cx - 4}" stroke="${MUTED}" stroke-dasharray="3 3"/>`
    + box('die', cx, ny, 34, nh, 1) + line(`M${cx + 17} ${ny + 3}v${nh - 6}M${cx + 4} ${ny + 15}h26M${cx + 4} ${ny + 28}h26`, TEAL, 0.8);
  // 放大：每一個小單元是一顆俯視的電晶體（源汲極加一條閘極）
  const fx = 172, fy = y0, fw = 126, fh = 168, cols = 14, rows = 24;
  const ux = i => fx + 5 + (i * (fw - 8)) / cols, uy = j => fy + 6 + (j * (fh - 8)) / rows;
  const each = d => Array.from({ length: cols * rows }, (_, n) => d(ux(n % cols), uy(Math.floor(n / cols)))).join('');
  svg += `<path d="M${cx + 34} ${ny} L${fx} ${fy} M${cx + 34} ${ny + nh} L${fx} ${fy + fh}" stroke="${MUTED}" stroke-dasharray="3 3"/>`
    + `<rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" rx="3" fill="#f1f5f9" stroke="${INK_2}" stroke-width="1.4"/>`
    + `<path d="${each((x, y) => `M${x.toFixed(1)} ${y.toFixed(1)}h6.4`)}" stroke="#5eead4" stroke-width="3"/><path d="${each((x, y) => `M${(x + 3.2).toFixed(1)} ${(y - 2.6).toFixed(1)}v5.2`)}" stroke="${INK_2}" stroke-width="1.3"/>`;
  // 路線：三列小機台，晶圓從空白走到滿是晶粒
  const xs = 356, xe = 600, ys = [y0 + 14, y0 + 50, y0 + 86], n = 25;
  svg += line(`M${xs - 14} ${ys[0]}H${xe + 2}a18 18 0 0 1 0 36H${xs - 2}a18 18 0 0 0 0 36H${xe}`, '#7cc7bb', 2.6);
  ys.forEach((y, r) => {
    for (let i = 0; i < n; i++) {
      const x = xs + (i * (xe - xs)) / (n - 1), h = [9, 12, 8, 11][(i + r) % 4];
      svg += `<rect x="${(x - 3.4).toFixed(1)}" y="${y - h / 2}" width="6.8" height="${h}" rx="1" fill="#ffffff" stroke="${INK_2}" stroke-width=".9"/>`;
    }
  });
  const lap = (x, y, k) => waferTop(x, y, 13, SI, INK_2) + fullDies(x, y, 12, 4).slice(0, k).concat(k > 8 ? fullDies(x, y, 12, 6) : []).slice(k > 8 ? 4 : 0).map(c => `<rect x="${(c.x + 0.5).toFixed(1)}" y="${(c.y + 0.5).toFixed(1)}" width="${(c.s - 1).toFixed(1)}" height="${(c.s - 1).toFixed(1)}" fill="${TEAL_L}" stroke="${TEAL}" stroke-width=".6"/>`).join('');
  svg += lap(xs - 12, ys[0], 0) + lap(478, ys[1], 2) + lap(560, ys[2], 9);
  // 結尾：月曆一張張翻過，旁邊是封裝好的晶片
  const my = y0 + 122, big = para(388, my + 18, L('months'), 130, en ? 15 : 18, TEAL, 'start', 800), tail = para(388, my + 18 + big.height, L('usable'), en ? 150 : 168, 11.5, INK, 'start', 600);
  svg += [[10, -8], [5, -4], [0, 0]].map(([dx, dy], i) => box(['#ffffff', TEAL], 334 + dx, my + 10 + dy, 32, 32, 3) + (i === 2 ? `<path d="M334 ${my + 20}h32" stroke="${TEAL}" stroke-width="1.2"/><path d="M340 ${my + 26}h3M346 ${my + 26}h3M352 ${my + 26}h3M358 ${my + 26}h3M340 ${my + 32}h3M346 ${my + 32}h3M352 ${my + 32}h3" stroke="${INK_2}" stroke-width="2.6"/><path d="M341 ${my + 7}v6M359 ${my + 7}v6" stroke="${TEAL}" stroke-width="1.8"/>` : '')).join('') + big.svg + tail.svg;
  svg += arrow(xe + 1, ys[2], xe + 1, my + 5, TEAL, 2.2) + [585, 593, 601, 609, 617].map(x => line(`M${x} ${my + 7}v34`, SLATE, 2)).join('') + `<rect x="579" y="${my + 11}" width="44" height="26" rx="3" fill="#334155"/><circle cx="585" cy="${my + 17}" r="2" fill="#cbd5e1"/>`;
  return { svg, height: Math.ceil(Math.max(yb, my + 18 + big.height + tail.height) + 10) };
}

// ch00 前段與後段：上排是最常見的分法，前段＝晶圓製造、後段＝封裝與測試；下排把前段的晶圓放大成剖面，
// 說明晶圓廠內部的另一種用法（FEOL 做電晶體、BEOL 做金屬導線）。技術審查修正：後段只畫到「可以焊到電路板上的晶片」，
// 焊上電路板不算後段的一步；接觸窗畫成細柱但不標、不畫 MOL；不寫章號。取代原本的兩欄方框圖，八項資訊都保留。
// 4.7.0：後段四步放大到填滿框；廠內剖面和 BEOL／FEOL 括號收進同一個面板，手機上三塊由上往下讀
function frontBack(spec, en, kit) {
  const { L, t, para, breakAt, arrow, icon } = tools(spec, en, kit);
  const y0 = 12, y1 = y0 + 18;
  const fn = para(120, y1 + 50, L('feNote'), 172, 11, INK, 'start', 600);
  const mt = para(120, y1 + 56 + fn.height, L('most'), 172, 11, TEAL, 'start', 700);
  const mo = para(140, y1 + 64 + fn.height + mt.height, L('months'), 152, 11, TEAL, 'start', 600);
  // 卡片高度跟著左欄文字走，英文換行變多時不會讓最後一行壓到框線
  const ph = Math.max(138, 64 + fn.height + mt.height + mo.height + 12);
  const head = (x, y, k, sub, c) => headline(kit, x, y, L(k), L(sub), c);
  let svg = t(16, y0 + 8, L('common'), 11, INK_2, 'start', 700);
  // 左：前段，一片晶圓與花費的時間
  const wx = 67, wy = y1 + 34 + (ph - 34) / 2, wr = 42;
  svg += card(16, y1, 284, ph, '#ffffff', BLUE) + head(30, y1 + 22, 'fe', 'feSub', BLUE)
    + waferTop(wx, wy, wr, SI) + fullDies(wx, wy, wr - 3, 7).map(c => `<rect x="${(c.x + 0.8).toFixed(1)}" y="${(c.y + 0.8).toFixed(1)}" width="${(c.s - 1.6).toFixed(1)}" height="${(c.s - 1.6).toFixed(1)}" fill="${TEAL_L}" stroke="${TEAL}" stroke-width=".6"/>`).join('');
  svg += fn.svg + mt.svg + icon('clock', 120, y1 + 52 + fn.height + mt.height, 16, TEAL) + mo.svg;
  // 右：後段，測試 → 切割 → 封裝 → 可以焊到電路板上的晶片
  const rx = 316, sy = y1 + 40;
  svg += card(rx, y1, 308, ph, '#ffffff', AMBER) + head(rx + 14, y1 + 22, 'be', 'beSub', AMBER);
  // 每一步以 (0, 0) 為中心上緣，寬約 58、高約 46
  const steps = [
    box('dark', -24, 0, 48, 8, 1) + [-14, -5, 4, 13].map(d => line(`M${d} 8l${-d * 0.4} 25`, INK, 1.4)).join('') + oval('si', 0, 37, 28, 8) + [-9, -3, 3, 9].map(d => box('die', d - 2.4, 34, 4.8, 5, 0, 0.6)).join(''),
    oval('si', 0, 37, 28, 8) + line('M0 30v14', WARM, 2) + dot('steel', 0, 15, 15.5, 1.4) + dot(['#ffffff', SLATE], 0, 15, 4),
    box('board', -28, 33, 56, 7) + box('die', -14, 24, 28, 9) + line('M-14 25C-20 14 -24 22 -24 32M14 25C20 14 24 22 24 32', '#c2410c', 1.4) + line('M-27 33V9H27V33', SLATE, 1.3, '4 3') + balls(-28, 43, 56, 7, 2.8),
    box('mold', -26, 8, 52, 28, 2) + [-18, -6, 6, 18].map(d => line(`M${d} 36v6M${d} 8v-6`, SLATE, 2.2)).join('') + dot(['#cbd5e1', '#cbd5e1'], -19, 14, 1.8, 0)
  ];
  const xs = (en ? [34, 101, 168, 253] : [37, 108, 179, 259]).map(x => rx + x), ly = sy + 66;
  svg += steps.map((art, i) => `<g transform="translate(${xs[i]} ${sy})">${art}</g>`).join('') + [0, 1, 2].map(i => arrow(xs[i] + 30, sy + 21, xs[i + 1] - 30, sy + 21, AMBER, 1.6)).join('')
    + ['test', 'cut', 'pack'].map((k, i) => t(xs[i], ly, L(k), 12, INK, 'middle', 600)).join('') + breakAt(xs[3], ly, L('chip'), '電路板', 104, 11.5, INK, 'middle', 600).svg;
  // 放大框：從前段的晶圓拉出剖面，說明晶圓廠內部的 FEOL／BEOL
  const y2 = y1 + ph + 26, more = en ? 24 : 0, zh2 = 164 + more, pw = 344;
  svg += `<path class="wide-only" d="M${wx - 30} ${wy + 30} L18 ${y2} M${wx + 30} ${wy + 30} L${pw + 12} ${y2}" stroke="${MUTED}" stroke-dasharray="3 3"/>`
    + `<rect x="16" y="${y2}" width="${pw}" height="${zh2}" rx="8" fill="${TEAL_XL}" stroke="${TEAL}" stroke-dasharray="5 3"/>` + t(28, y2 + 19, L('inside'), 12, TEAL_D, 'start', 700);
  // 剖面：三顆電晶體。第一層金屬每顆的源極、閘極、汲極各接一小段、彼此分開，第二、三層才把不同電晶體連起來（F1 審查修正）
  const cs = 26, ce = 226, sb = y2 + zh2 - 12, si = sb - 24 - more / 2, m1 = si - 40 - more / 4, m2 = m1 - 22, m3 = m2 - 26 - more / 4, gates = [60, 126, 192];
  svg += box('si', cs, si, ce - cs, sb - si) + box('ox', cs, m3 - 4, ce - cs, si - m3 + 4, 0, 0.8);
  svg += gates.map(g => box('dopN', g - 24, si, 16, 9) + box('dopN', g + 8, si, 16, 9) + box('gate', g - 8, si - 15, 16, 15)
    + box('w', g - 18, m1 + 8, 4, si - m1 - 8, 0, 0.8) + box('w', g + 14, m1 + 8, 4, si - m1 - 8, 0, 0.8) + box('w', g - 2, m1 + 8, 4, si - 15 - m1 - 8, 0, 0.8) + [-22, -6, 10].map(d => box('cu', g + d, m1, 12, 8)).join('')).join('');
  svg += [[72, 110], [138, 176]].map(([a, b]) => box('cu', a - 2, m2, b - a + 6, 9)).join('') + [74, 106, 140, 172].map(x => box('cu', x - 0.5, m2 + 9, 5, m1 - m2 - 9, 0, 0.8)).join('')
    + box('cu', 34, m3, 74, 12) + box('cu', 118, m3, 100, 12) + [[90, m3 + 12, m2 - m3 - 12], [156, m3 + 12, m2 - m3 - 12]].map(([x, y, h]) => box('cu', x, y, 6, h, 0, 0.8)).join('');
  const bk = (a, b, k, d) => {
    const p = para(246, 0, L(k), 110, 12, INK, 'start', 700), q = para(246, 0, L(d), 110, 11, INK_2, 'start'), top = (a + b) / 2 - (p.height + q.height) / 2 + 10;
    return line(`M230 ${a}h7V${b}h-7`, TEAL, 1.8) + para(246, top, L(k), 110, 12, INK, 'start', 700).svg + para(246, top + p.height, L(d), 110, 11, INK_2, 'start').svg;
  };
  svg += bk(m3 - 4, m1 + 9, 'beol', 'beolD') + bk(m1 + 13, sb, 'feol', 'feolD');
  // 聽到「前段、後段」時，心裡要先分清是哪一種：一片晶圓和一塊剖面
  const nx = 500, ny = y2 + 4, thought = (x, c, art) => dot(['#ffffff', c], x, ny + 46, 34, 1.6) + art;
  svg += thought(nx - 48, BLUE, waferTop(nx - 48, ny + 46, 21, SI) + fullDies(nx - 48, ny + 46, 19, 5).map(c => box('die', c.x + 0.7, c.y + 0.7, c.s - 1.4, c.s - 1.4, 0, 0.6)).join(''))
    + thought(nx + 48, TEAL, box('si', nx + 24, ny + 56, 48, 10) + [36, 60].map(d => box('gate', nx + d - 4, ny + 48, 8, 8, 0, 1) + box('w', nx + d - 1.5, ny + 40, 3, 8, 0, 0.6)).join('') + box('cu', nx + 28, ny + 33, 40, 7))
    + [[nx - 22, ny + 86, 4], [nx - 12, ny + 95, 3], [nx + 22, ny + 86, 4], [nx + 12, ny + 95, 3]].map(([x, y, r]) => dot(['#ffffff', SLATE], x, y, r)).join('')
    + dot(['#f6e3d3', '#9a7257'], nx, ny + 112, 12) + shape(['#ffffff', SLATE], `M${nx - 24} ${ny + 144}q0 -17 24 -17q24 0 24 17Z`)
    + t(nx, ny + 160, L('ctx'), 12, INK_2, 'middle', 600);
  return { svg, height: y2 + zh2 + 12 };
}

// ch00 工廠裡的三個基本單位：Lot 是一盒晶圓、Route 是一條路線、Recipe 是某一站機台用的參數；比喻小圖各放在自己那一格下方。
// 技術審查修正：晶圓盒內晶圓分格平放、彼此不接觸；Recipe 畫成機台的參數畫面而不是手轉旋鈕，參數不填數值
function threeUnits(spec, en, kit) {
  const { L, t, para, breakAt, arrow } = tools(spec, en, kit);
  const y0 = 12, cw = 192, gap = 16, xs = [16, 16 + cw + gap, 16 + 2 * (cw + gap)];
  const cols = [['lot', 'lotDef', 'eggs'], ['route', 'routeDef', 'steps'], ['recipe', 'recipeDef', 'oven']];
  const def = (x, y, d, fill) => d === 'routeDef' ? breakAt(x, y, L(d), '的所有', cw - 24, 10, fill, 'start') : para(x, y, L(d), cw - 24, 10, fill, 'start');
  const defH = Math.max(...cols.map(([, d]) => def(0, 0, d).height));
  const anaH = Math.max(...cols.map(([, , a]) => para(0, 0, L(a), cw - 54, 10).height));
  const dy = y0 + 40 + defH, ay = dy + 104, h = ay - y0 + Math.max(24, anaH + 8) + 8;
  let svg = '';
  cols.forEach(([n, d], i) => { const x = xs[i]; svg += card(x, y0, cw, h) + t(x + 12, y0 + 20, L(n), 12.5, TEAL, 'start', 800) + def(x + 12, y0 + 38, d, INK_2).svg; });
  // Lot：密封晶圓盒，晶圓水平分格、彼此不接觸
  let x = xs[0];
  svg += `<rect x="${x + 22}" y="${dy + 8}" width="66" height="80" rx="6" fill="${TEAL_XL}" stroke="${INK_2}" stroke-width="2"/><path d="M${x + 42} ${dy + 8} v-6 h26 v6" fill="none" stroke="${INK_2}" stroke-width="1.6"/>`
    + Array.from({ length: 7 }, (_, k) => `<path d="M${x + 28} ${dy + 18 + k * 10} h-2 M${x + 84} ${dy + 18 + k * 10} h2" stroke="${INK_2}"/><path d="M${x + 31} ${dy + 18 + k * 10} h48" stroke="${TEAL}" stroke-width="2"/>`).join('');
  svg += t(x + 100, dy + 34, L('carrier'), 10.5, INK, 'start', 600) + `<path d="M${x + 98} ${dy + 30} L${x + 88} ${dy + 34}" stroke="${MUTED}" stroke-dasharray="2 2"/>` + para(x + 100, dy + 56, L('max'), cw - 104, 11, TEAL, 'start', 800).svg;
  svg += `<g class="wide-only">${arrow(xs[0] + cw + 2, dy + 22, xs[1] + 12, dy + 22, TEAL, 1.4)}</g>`;
  // Route：一條路線上的步驟方塊，晶圓盒沿著箭頭前進；最後一格放大到右邊的 Recipe
  x = xs[1];
  const box = (bx, by, hi) => `<rect x="${bx}" y="${by}" width="24" height="16" rx="3" fill="${hi ? TEAL_L : '#ffffff'}" stroke="${hi ? TEAL : INK_2}" stroke-width="${hi ? 1.6 : 1}"/>`;
  const r1 = [x + 14, x + 58, x + 102, x + 146];
  svg += r1.map((bx, k) => box(bx, dy + 14, false) + (k < 3 ? arrow(bx + 26, dy + 22, bx + 42, dy + 22, INK_2, 1.1) : '')).join('')
    + `<path d="M${r1[3] + 12} ${dy + 32} V${dy + 60}" stroke="${INK_2}" stroke-width="1.1"/>` + arrow(r1[3] + 12, dy + 52, r1[3] + 12, dy + 62, INK_2, 1.1)
    + box(r1[3], dy + 64, true) + arrow(r1[3] - 2, dy + 72, r1[2] + 28, dy + 72, INK_2, 1.1) + box(r1[2], dy + 64, false) + arrow(r1[2] - 2, dy + 72, r1[1] + 28, dy + 72, INK_2, 1.1) + box(r1[1], dy + 64, false)
    + `<rect x="${r1[3] - 18}" y="${dy + 36}" width="22" height="24" rx="3" fill="${TEAL_XL}" stroke="${INK_2}" stroke-width="1.4"/>` + [43, 49, 55].map(y => `<path d="M${r1[3] - 14} ${dy + y - 2} h14" stroke="${TEAL}" stroke-width="1.6"/>`).join('');
  svg += `<path class="wide-only" d="M${r1[3] + 24} ${dy + 64} L${xs[2] + 14} ${dy + 10} M${r1[3] + 24} ${dy + 80} L${xs[2] + 14} ${dy + 90}" stroke="${TEAL}" stroke-dasharray="3 3"/>`;
  // Recipe：機台的參數畫面，三個參數只留空格；框線與路線上亮起的那一站同色
  x = xs[2];
  svg += `<rect x="${x + 14}" y="${dy + 4}" width="${cw - 28}" height="90" rx="6" fill="#ffffff" stroke="${TEAL}" stroke-width="2.2"/><rect x="${x + 14}" y="${dy + 4}" width="${cw - 28}" height="12" rx="6" fill="${TEAL}"/>`
    + ['temp', 'time', 'gas'].map((k, j) => t(x + 24, dy + 38 + j * 22, L(k), 10.5, INK, 'start', 600) + `<rect x="${x + cw - 78}" y="${dy + 27 + j * 22}" width="56" height="15" rx="2" fill="${TEAL_XL}" stroke="${TEAL}"/>`).join('');
  // 比喻小圖：一盒雞蛋、食譜的步驟清單、烤箱的溫度與時間設定
  const glyphs = [
    gx => `<rect x="${gx}" y="${ay}" width="30" height="18" rx="3" fill="#ffffff" stroke="${MUTED}"/>` + [0, 1, 2].flatMap(c => [0, 1].map(r => `<ellipse cx="${gx + 6 + c * 9}" cy="${ay + 5 + r * 8}" rx="3.4" ry="3" fill="#fef3c7" stroke="${MUTED}" stroke-width=".7"/>`)).join(''),
    gx => `<rect x="${gx + 4}" y="${ay - 2}" width="22" height="22" rx="2" fill="#ffffff" stroke="${MUTED}"/>` + [0, 1, 2].map(r => `<path d="M${gx + 8} ${ay + 4 + r * 6} h3 M${gx + 13} ${ay + 4 + r * 6} h9" stroke="${MUTED}" stroke-width="1.2"/>`).join(''),
    gx => `<rect x="${gx}" y="${ay - 2}" width="30" height="22" rx="3" fill="#ffffff" stroke="${MUTED}"/><rect x="${gx + 4}" y="${ay + 6}" width="16" height="10" rx="1" fill="#fef3c7" stroke="${MUTED}" stroke-width=".7"/><circle cx="${gx + 25}" cy="${ay + 7}" r="2.4" fill="none" stroke="${MUTED}"/><circle cx="${gx + 25}" cy="${ay + 14}" r="2.4" fill="none" stroke="${MUTED}"/>`
  ];
  cols.forEach(([, , a], i) => { svg += glyphs[i](xs[i] + 12) + para(xs[i] + 50, ay + 10, L(a), cw - 54, 10, MUTED, 'start', 600).svg; });
  return { svg, height: y0 + h + 8 };
}

// ── 小場景（4.5.0）：前段製程每一層反覆的動作 ──
// 同一塊剖面依序變化，讀者看得到每一步多了什麼、少了什麼
const loopBase = () => box('si', 14, 64, 122, 18);
const loopDeposit = () => loopBase() + box('ox', 14, 50, 122, 14) + [[30, 12], [58, 22], [86, 10], [114, 20], [44, 34], [100, 34]].map(([x, y]) => dot('ox', x, y, 4)).join('') + [30, 75, 120].map(x => go(x, 24, x, 44, SCENE_BLUE, 1.8)).join('');
const loopLitho = () => loopBase() + box('ox', 14, 50, 122, 14) + box('res', 14, 38, 122, 12) + box('glass', 20, 6, 116, 6) + [[20, 22], [60, 30], [108, 28]].map(([x, w]) => box('dark', x, 12, w, 5)).join('')
  + [42, 90].map(x => `<path d="M${x} 17h18v33h-18z" fill="#a78bfa" opacity=".38"/>`).join('') + [51, 99].map(x => go(x, 19, x, 36, SCENE_VIOLET, 1.8)).join('');
const loopEtch = () => loopBase() + [[14, 28], [60, 30], [108, 28]].map(([x, w]) => box('ox', x, 50, w, 14) + box('res', x, 38, w, 12)).join('') + [46, 56].map(x => go(x, 8, x, 60, SCENE_VIOLET, 1.8)).join('') + [94, 104].map(x => go(x, 8, x, 68, SCENE_VIOLET, 1.8)).join('')
  + [[92, 72], [99, 74], [106, 72]].map(([x, y]) => dot([SCENE_VIOLET, SCENE_VIOLET], x, y, 1.7, 0)).join('');
const loopClean = () => loopBase() + [[14, 28], [60, 30], [108, 28]].map(([x, w]) => box('ox', x, 50, w, 14)).join('') + shape(['#e2e8f0', '#475569'], 'M64 2h22l-6 12H70Z')
  + '<path d="M70 14h10l26 24c10 4 20 5 30 5v7H14v-7c10 0 20 -1 30 -5Z" fill="#a5dff0" opacity=".6"/>' + [[24, 34], [128, 32]].map(([x, y]) => dot('dark', x, y, 3)).join('') + go(28, 32, 14, 22, SCENE_BLUE, 1.6) + go(124, 30, 138, 20, SCENE_BLUE, 1.6);
const loopMeasure = () => loopBase() + [[14, 28], [60, 30], [108, 28]].map(([x, w]) => box('ox', x, 50, w, 14)).join('') + shape('steel', 'M62 0h26v12l-7 10H69l-7 -10Z') + line('M75 22v26', SCENE_BLUE, 1.8, '3 3')
  + line('M60 34h30M60 30v8M90 30v8', INK, 1.6) + line('M42 50V34M108 50V34', '#94a3b8', 1, '2 2');

// 切好晶粒格的俯視晶圓：完整晶粒上色，切割線一路畫到晶圓邊，邊緣不完整的碎塊留底色（edge）看得出浪費多少
const dicedWafer = (cx, cy, r, n, mark = () => 'die', edge = 'si') => {
  let grid = '';
  const s = (2 * r) / n;
  for (let i = 1; i < n; i++) { const d = -r + i * s, h = Math.sqrt(r * r - d * d); grid += `M${(cx + d).toFixed(1)} ${(cy - h).toFixed(1)}V${(cy + h).toFixed(1)}M${(cx - h).toFixed(1)} ${(cy + d).toFixed(1)}H${(cx + h).toFixed(1)}`; }
  return dot(edge, cx, cy, r) + line(grid, '#94a3b8', 0.7) + fullDies(cx, cy, r, n).map(c => box(mark(c), c.x + 0.7, c.y + 0.7, c.s - 1.4, c.s - 1.4, 0, 0.8)).join('') + shape(['#ffffff', SLATE], `M${cx - 3} ${cy + r}l3 -3.5 3 3.5Z`, 1);
};
// 同一組缺陷落點（相對晶圓半徑），用在大晶粒與小晶粒兩片晶圓上：落點一樣，報廢的面積不一樣
// 缺陷都落在小晶粒的正中央（兩種格線都差 0.1 個半徑），不會壓在晶粒邊界上（4.9.0）
const DEFECTS = [[-0.5, -0.3], [0.1, -0.5], [0.5, 0.1], [-0.1, 0.3], [0.3, 0.5], [-0.7, 0.1]];
const hitDies = (cx, cy, r) => c => (DEFECTS.some(([x, y]) => { const px = cx + x * r, py = cy + y * r; return px >= c.x && px < c.x + c.s && py >= c.y && py < c.y + c.s; }) ? 'hot' : 'die');
const defectDots = (cx, cy, r, k) => DEFECTS.map(([x, y]) => dot(['#0f172a', '#0f172a'], cx + x * r, cy + y * r, k, 0)).join('');
// 晶粒變大：同一片晶圓放得下的完整晶粒變少，邊緣碎塊（暖色）變多
const EDGE_WASTE = ['#fed7aa', '#c2410c'];
const dieAreaGrow = () => dicedWafer(41, 49, 32, 10, () => 'die', EDGE_WASTE) + dicedWafer(111, 49, 32, 5, () => 'die', EDGE_WASTE) + go(74, 14, 88, 14, SLATE, 2) + box('die', 56, 9, 9, 9) + box('die', 95, 4, 19, 11);
// 良率下降：缺陷落點相同，小晶粒只壞幾顆，大晶粒壞掉一大片
const dieYieldDrop = () => dicedWafer(41, 49, 32, 10, hitDies(41, 49, 32)) + defectDots(41, 49, 32, 1.5) + dicedWafer(111, 49, 32, 5, hitDies(111, 49, 32)) + defectDots(111, 49, 32, 1.5) + go(68, 12, 84, 12, SLATE, 2);
// 好晶粒成本：面積越大，成本曲線越往上翹；虛線是等比例上升
const goodDieCost = () => axes(24, 12, 114, 58) + line('M24 70L132 48', '#94a3b8', 1.4, '4 3') + plot(24, 14, 108, 54, k => 0.05 + 0.2 * k + 0.75 * k ** 3, WARM, 2.6)
  + [[38, 5], [68, 9], [110, 14]].map(([x, w]) => box('die', x - w / 2, 80 - w / 2, w, w)).join('') + [38, 68, 110].map(x => { const k = (x - 24) / 108; return dot(['#ffffff', WARM], x, 68 - 54 * (0.05 + 0.2 * k + 0.75 * k ** 3), 3, 1.8); }).join('');
// 拆成小晶片：一整顆大晶粒拆成幾顆小晶粒，並排放在同一塊中介層上互連
const splitChiplets = () => box('hot', 18, 24, 44, 44) + dot(['#0f172a', '#0f172a'], 47, 38, 2.6, 0) + go(67, 46, 80, 46, SCENE_TEAL, 2.4) + box('low', 84, 14, 60, 64, 3)
  + line('M112 28h4M112 34h4M112 58h4M112 64h4M96 44v4M102 44v4M126 44v4M132 44v4', '#0f172a', 1.8) + [[90, 20], [116, 20], [90, 48], [116, 48]].map(([x, y]) => box('die', x, y, 22, 24)).join('');
// 堆疊良率相乘：每多疊一層，剩下的好模組就少一截（右側長條）；一層壞，整疊報廢
const stackYieldFall = () => Array.from({ length: 6 }, (_, i) => box(i === 3 ? 'hot' : 'hbm', 22, 64 - i * 11, 54, 8, 1) + [32, 49, 66].map(x => line(`M${x} ${72 - i * 11}v3`, WARM, 1.6)).join('')
  + box(i < 1 ? 'die' : ['#99f6e4', '#0f766e'], 90, 64 - i * 11, 50 * 0.8 ** i, 8)).join('') + box('dark', 16, 75, 66, 7, 1) + line('M90 7V72', SLATE, 1.2) + bad(49, 35, 7);
// 堆疊前篩選：探針逐顆測裸晶，壞的挑掉，只有合格的進堆疊
const knownGoodDie = () => box('steel', 20, 10, 62, 9, 2) + [28, 34, 48, 54, 68, 74].map(x => line(`M${x} 19l${x % 4 ? 1 : -1} 13`, SLATE, 1.5)).join('') + [21, 41, 61].map((x, i) => box(i === 1 ? 'hot' : 'die', x, 33, 18, 9, 1)).join('') + line('M16 44H84', SLATE, 2)
  + go(50, 47, 50, 62, WARM, 1.8) + box('hot', 41, 66, 18, 9, 1) + bad(68, 71, 6) + go(86, 38, 100, 46, SCENE_TEAL, 2.2)
  + [0, 1, 2, 3, 4].map(i => box('die', 104, 66 - i * 11, 34, 8, 1)).join('') + box('dark', 100, 76, 42, 6, 1) + good(121, 12, 7);

// 全旅程三種跨站失效：左邊畫壞掉的樣子，右邊同一個東西改好
// 光罩拼接：左右兩個曝光場的金屬線在交界錯位斷開；旁邊的晶圓是大晶粒，壞掉大半
const seamField = (x, w) => box(['#f8fafc', '#94a3b8'], x, 12, w, 66);
const stitchOpen = () => dicedWafer(36, 45, 28, 5, hitDies(36, 45, 28)) + defectDots(36, 45, 28, 1.4) + seamField(74, 32) + seamField(110, 32) + [22, 38, 54].map(y => box('cu', 74, y, 30, 7) + box('cu', 113, y + 6, 29, 7)).join('') + line('M108 6V84', WARM, 1.6, '4 3') + ring(108, 45, 13);
const stitchOverlap = () => dicedWafer(36, 45, 28, 10, hitDies(36, 45, 28)) + defectDots(36, 45, 28, 1.4) + seamField(74, 68) + box(['#ddd6fe', SCENE_VIOLET], 99, 12, 18, 66) + [22, 40, 58].map(y => box('cu', 74, y + 1, 68, 7) + box('cu', 97, y - 1, 22, 11)).join('') + line('M99 6v78M117 6v78', SCENE_VIOLET, 1.4, '4 3');
// 一顆漏網壞晶：AI 模組裡一層 HBM 壞掉，整個模組報廢
const moduleBase = () => box('board', 10, 72, 130, 9, 1) + balls(12, 84, 126, 11, 2.6) + box('low', 18, 62, 114, 7) + balls(20, 70.5, 110, 14, 1.4, 'cu');
const kgdEscape = () => moduleBase() + box('die', 58, 42, 34, 18, 1) + [[24, -1], [100, 2]].map(([x, k]) => Array.from({ length: 5 }, (_, i) => box(i === k ? 'hot' : 'hbm', x, 53 - i * 9, 26, 7, 1)).join('')).join('') + line('M30 8L120 56M120 8L30 56', WARM, 2) + ring(113, 39, 16);
// 統計離群篩選：常態分佈外的單點剔除；介面的壞通道改走備援
const patLaneRepair = () => axes(8, 12, 56, 60) + shape(['#ccfbf1', '#0f766e'], 'M12 72C22 72 22 24 30 24S38 72 48 72Z') + line('M52 14V72', WARM, 1.4, '3 3') + dot('hot', 59, 66, 3.4) + bad(59, 52, 5.5)
  + box('die', 78, 14, 18, 64, 2) + box('hbm', 124, 14, 18, 64, 2) + [22, 33, 44].map(y => line(`M96 ${y}H124`, SCENE_BLUE, 2)).join('') + line('M96 55h11M117 55h7', WARM, 2) + line('M109 52l6 6m0 -6l-6 6', WARM, 1.8) + line('M96 55c7 0 3 14 12 14H124', SCENE_TEAL, 2.4);
// 焊墊氧化受潮：銅墊表面長出深色氧化層、吸附水珠，凸塊黏不住而浮起
const drop = (x, y, k = 1) => shape('water', `M${x} ${y}c${3 * k} ${4 * k} ${4.4 * k} ${6 * k} ${4.4 * k} ${8.4 * k}a${4.4 * k} ${4.4 * k} 0 0 1 ${-8.8 * k} 0c0 ${-2.4 * k} ${1.4 * k} ${-4.4 * k} ${4.4 * k} ${-8.4 * k}Z`);
const padOxide = () => box('si', 8, 62, 134, 20) + box('ox', 8, 52, 38, 10) + box('ox', 104, 52, 38, 10) + box('cu', 46, 46, 58, 16) + shape(['#57341f', '#2b1608'], 'M44 47l5 -5 7 2 6 -4 8 3 7 -3 7 3 8 -2 6 2 8 -1v5Z') + shape('al', 'M60 30a15 12 0 0 1 30 0q-2 5 -8 5h-14q-6 0 -8 -5Z')
  + line('M56 38h-9M94 38h9', WARM, 1.6) + drop(24, 36, 1.1) + drop(124, 32, 1.3) + drop(36, 14) + drop(112, 10, 0.9);
// 對策：充氮的晶圓盒一路隔開空氣；進站先用電漿把氧化層打掉，凸塊貼合
const purgePlasma = () => foup(8, 22, 1.25) + go(33, 88, 33, 74, SCENE_BLUE, 2) + go(18, 88, 18, 74, SCENE_BLUE, 2) + go(48, 88, 48, 74, SCENE_BLUE, 2) + go(64, 47, 78, 47, SCENE_TEAL, 2.2)
  + box('si', 84, 64, 58, 18) + box('ox', 84, 55, 13, 9) + box('ox', 129, 55, 13, 9) + box('cu', 97, 50, 32, 14) + shape('al', 'M99 50V44a14 11 0 0 1 28 0V50Z') + [90, 136].map(x => go(x, 12, x, 48, SCENE_VIOLET, 1.8)).join('') + oval(['#ede9fe', SCENE_VIOLET], 113, 14, 26, 7);

// ch00 價值鏈與 Foundry 2.0（4.5.0 由三欄文字改畫）：一顆 AI 模組從左到右被做出來，六種角色各站一段；
// 供應商在最底下托住整條鏈。4.7.0：三段各自一框、供應商分成說明與一排實物，手機可以一段一段往下讀
function foundryChain(spec, en, kit) {
  const { L, para, breakAt, arrow } = tools(spec, en, kit);
  const cols = [[75, 'eda', 'edaN'], [192, 'fabless', 'fablessN'], [316, 'foundry', 'foundryN'], [434, 'idm', 'idmN'], [562, 'osat', 'osatN']];
  const yt = 12, ys = yt + 34, ty = ys + 108, texts = cols.map(([x, a, b]) => { const p = breakAt(x, ty, L(a), a === 'osat' ? 'OSAT' : [], 110, 12, INK, 'middle', 700); return [p, breakAt(x, ty + p.height + 2, L(b), { foundry: '在廠', idm: 'HBM' }[a] || [], 108, 11)]; });
  const bottom = ty + Math.max(...texts.map(([a, b]) => a.height + b.height)) + 2, fy = bottom + 20, fh = 86, end = fy + fh;
  const zone = (x, w) => `<rect x="${x}" y="${yt}" width="${w}" height="${bottom - yt}" rx="8" fill="${LIGHT}" stroke="#cbd5e1" stroke-width="1.2"/>`;
  let svg = zone(16, 234) + zone(258, 234) + zone(500, 124);
  svg += [[133, 'zDesign'], [375, 'zMake'], [562, 'zTest']].map(([x, k]) => { const p = para(x, yt + 19, L(k), k === 'zTest' ? 118 : 226, 12.5, TEAL, 'middle', 800); return p.svg; }).join('');
  const at = (x, body) => `<g transform="translate(${x - 54} ${ys + 8})">${body}</g>`;
  // EDA：螢幕上的版圖，由相連的節點（AI）把區塊排進去
  svg += at(75, box('steel', 5, 4, 98, 66, 5) + box(['#ffffff', SLATE], 10, 9, 88, 56, 2) + box('steel', 46, 70, 16, 9) + line('M34 80H74', SLATE, 3)
    + [[56, 14, 18, 20], [77, 14, 17, 12], [77, 29, 17, 16], [56, 37, 18, 23], [77, 48, 17, 12]].map(([x, y, w, h]) => box('die', x, y, w, h)).join('') + line('M74 24h3M74 40h3M65 34v3M85 45v3M74 54h3', INK, 1.6)
    + line('M17 20L30 28 17 37 30 46 17 54M30 28V46M17 20V54M30 28L42 37 30 46', '#a78bfa', 1.2) + [[17, 20], [17, 37], [17, 54], [30, 28], [30, 46], [42, 37]].map(([x, y]) => dot(['#ede9fe', SCENE_VIOLET], x, y, 3.4)).join('') + go(46, 37, 54, 37, SCENE_VIOLET, 1.6));
  // 無廠設計：一整顆巨型晶片拆成運算裸晶與記憶體，放在同一塊基板上
  svg += at(192, box('die', 2, 26, 34, 34) + line('M19 26V60M2 43H36', TEAL, 1.6, '3 2.5') + go(40, 43, 52, 43, SCENE_TEAL, 2.2) + box('low', 55, 14, 52, 58, 3) + line('M80 28h3M80 58h3M69 42v3M94 42v3', INK, 1.8)
    + [[60, 19], [84, 19], [60, 46], [84, 46]].map(([x, y]) => box('die', x, y, 19, 22)).join(''));
  // 代工整合平台：同一個廠房屋頂下，左邊做晶圓、右邊直接完成先進封裝
  svg += at(316, shape(['#ffffff', SLATE], 'M2 80V26l17 -14v14l17 -14v14l17 -14v14l17 -14v14l17 -14v14l19 -14V80Z', 1.6) + dicedWafer(28, 54, 19, 6) + go(50, 54, 60, 54, SCENE_TEAL, 2)
    + box('board', 62, 68, 40, 5) + balls(62, 75.5, 40, 7, 2) + box('low', 65, 61, 34, 5) + box('die', 75, 48, 14, 12) + [66, 91].map(x => [0, 1, 2].map(i => box('hbm', x, 56 - i * 6, 7, 4.6, 0, 0.9)).join('')).join('') + line('M2 80H106', SLATE, 2.4));
  // IDM：記憶體廠把 DRAM 一層層疊成 HBM，穿矽通道上下連通，底下是基底裸晶
  svg += at(434, Array.from({ length: 7 }, (_, i) => box('hbm', 26, 58 - i * 9, 56, 6.5, 1) + balls(30, 66.3 - i * 9, 48, 6, 1.3, 'cu')).join('') + [34, 42, 50, 58, 66, 74].map(x => line(`M${x} 5V64`, WARM, 1)).join('') + box('dark', 18, 68, 72, 10, 1) + balls(18, 81, 72, 9, 2.4));
  // OSAT：由下方的傳統封裝往上升級，自己做重佈線與凸塊（中道製程）
  svg += at(562, shape('mold', 'M30 60H78a3 3 0 0 1 3 3V76H27V63a3 3 0 0 1 3 -3Z') + line('M27 72H17v7h-5M81 72H91v7h5', SLATE, 2.4) + go(54, 57, 54, 41, SCENE_TEAL, 2.4)
    + box('si', 18, 3, 72, 12) + box('ox', 18, 15, 72, 12) + line('M26 15v7H44v5M54 15v12M82 15v7H64v5', WARM, 2.2) + [44, 54, 64].map(x => dot('al', x, 31, 4)).join(''));
  svg += texts.map(([a, b]) => a.svg + b.svg).join('');
  const ay = ys + 50;
  svg += arrow(129, ay, 138, ay, TEAL, 1.8) + `<g class="wide-only">${arrow(246, ay, 260, ay, TEAL, 1.8) + arrow(488, ay, 502, ay, TEAL, 1.8)}</g>`;
  // 供應商：設備、材料與特氣排成地基
  const name = para(0, 0, L('supply'), 200, 13, INK, 'start', 700), note = para(0, 0, L('supplyN'), 200, 11, INK_2, 'start'), hh = name.height + note.height, y1 = fy + fh / 2 - hh / 2 + 11;
  svg += para(62, y1, L('supply'), 200, 13, INK, 'start', 700).svg + para(62, y1 + name.height + 1, L('supplyN'), 200, 11, INK_2, 'start').svg;
  // 一排實物畫在 226–590 的範圍，縮進 340 寬的框
  const g = fy + fh - 10;
  svg += `<rect x="284" y="${fy}" width="340" height="${fh}" rx="8" fill="#ffffff" stroke="#94a3b8"/><g transform="translate(106.5 ${(g * 0.17).toFixed(1)}) scale(.83)">` + line(`M222 ${g}H614`, SLATE, 2.2)
    // 曝光機、蝕刻機、特氣鋼瓶、藥液桶、矽晶圓
    + box('steel', 226, g - 58, 86, 58, 3) + box(['#ffffff', SLATE], 233, g - 51, 30, 44, 2) + shape('low', `M243 ${g - 47}h10l-3 14h-4Z`) + shape(['#ddd6fe', SCENE_VIOLET], `M246 ${g - 33}h4l5 16h-14Z`, 0.8) + box('si', 238, g - 16, 20, 4) + box(['#ffffff', SLATE], 270, g - 51, 34, 16, 2) + line(`M275 ${g - 46}h18M275 ${g - 41}h12`, TEAL, 1.8) + box('dark', 270, g - 28, 34, 6, 1)
    + box('steel', 326, g - 46, 56, 46, 3) + box(['#ede9fe', SCENE_VIOLET], 333, g - 39, 42, 18, 2) + box('si', 340, g - 25, 28, 3) + dot([GREEN, GREEN], 376, g - 51, 3, 0) + line(`M376 ${g - 46}v-3`, SLATE, 1.6)
    + [402, 418, 434].map((x, i) => shape([['#e5e7eb', '#6b7280'], ['#cfeefa', '#0e7490'], ['#e5e7eb', '#6b7280']][i], `M${x - 6} ${g}V${g - 38}q0 -7 6 -7q6 0 6 7V${g}Z`) + box('dark', x - 2.5, g - 52, 5, 7)).join('') + line(`M402 ${g - 52}v-6h32v6M418 ${g - 58}v6`, SLATE, 1.6)
    + [464, 494].map(x => box('water', x - 12, g - 34, 24, 34, 3) + box('steel', x - 5, g - 40, 10, 6, 1) + line(`M${x - 12} ${g - 24}h24M${x - 12} ${g - 8}h24`, '#0e7490', 1.2)).join('')
    + [0, 1, 2, 3, 4].map(i => oval('si', 570 + (i % 2) * 5, g - 7 - i * 8.6, 34, 7)).join('') + '</g>';
  svg += arrow(316, fy - 3, 316, bottom + 3, INK_2, 1.8) + `<g class="wide-only">${arrow(434, fy - 2, 434, bottom + 2, INK_2, 1.8) + arrow(562, fy - 2, 562, bottom + 2, INK_2, 1.8)}</g>`;
  return { svg, height: end + 10 };
}

export const PICTORIALS = { loopDeposit, loopLitho, loopEtch, loopClean, loopMeasure, dieAreaGrow, dieYieldDrop, goodDieCost, splitChiplets, stackYieldFall, knownGoodDie, stitchOpen, stitchOverlap, kgdEscape, patLaneRepair, padOxide, purgePlasma, industryMap, scaleTiles, frontBack, threeUnits, foundryChain };
export { industryMap, scaleTiles, frontBack, threeUnits, foundryChain };
