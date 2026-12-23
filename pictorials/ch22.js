// ch22 的段落實物示意圖繪製函式（自 pictorials.js 依章拆出，函式內容未改）；共用配色與工具在 pictorials/shared.js。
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
  COPPER,
  AL,
  GREEN,
  METAL_GATE,
  card,
  chipBox
} from './shared.js';


// ch22 最終測試：進料 → 分類機把晶片放進測試座 → 測試機做功能和電性測試（高溫、低溫各一次）→ 依速度或功耗分級；
// 有些產品另做系統級測試。取代原本三個方框的流程圖，三步順序保留
function finalTest(spec, en, kit) {
  const { L, t, para, breakAt, arrow, icon } = tools(spec, en, kit);
  const y0 = 12, chip = (x, y, w = 14, h = 9) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" fill="${INK_2}"/>`;
  let svg = '<g transform="translate(0 14)">';
  // ① 進料盤上的封裝好的晶片
  svg += `<rect x="22" y="${y0 + 66}" width="76" height="34" rx="3" fill="${LIGHT}" stroke="${INK_2}"/>` + [0, 1, 2].flatMap(i => [0, 1].map(j => chip(28 + i * 23, y0 + 71 + j * 14))).join('');
  svg += para(60, y0 + 118, L('packaged'), 90, 10.5, INK_2).svg + arrow(104, y0 + 84, 122, y0 + 84);
  // ② 分類機的軌道橫跨整條動線：取放手臂把晶片放進測試座，測完再依結果放進出料盒（技術審查後修正：晶片不經過測試機）
  const grip = (x, yb) => `<rect x="${x - 11}" y="${y0 + 24}" width="22" height="10" rx="2" fill="${MUTED}"/><path d="M${x} ${y0 + 34} V${yb}" stroke="${INK_2}" stroke-width="3"/><rect x="${x - 7}" y="${yb}" width="14" height="5" rx="1" fill="${MUTED}"/>` + chip(x - 7, yb + 6);
  svg += `<path d="M132 ${y0 + 28} H520" stroke="${INK_2}" stroke-width="5" stroke-linecap="round"/>` + grip(191, y0 + 62) + grip(465, y0 + 50);
  svg += `<rect x="140" y="${y0 + 92}" width="104" height="8" fill="#dcfce7" stroke="${GREEN}"/><rect x="176" y="${y0 + 80}" width="30" height="12" rx="2" fill="${AMBER_L}" stroke="${AMBER}"/>` + arrow(191, y0 + 70, 191, y0 + 80, AMBER, 1.2);
  svg += t(193, y0 + 10, L('handler'), 11.5, INK, 'middle', 700) + t(191, y0 + 114, L('socket'), 10.5, AMBER, 'middle', 600);
  // 高溫、低溫分別測試
  svg += icon('thermometer', 140, y0 + 46, 18, RED) + icon('snowflake', 158, y0 + 46, 18, BLUE) + para(140, y0 + 130, L('temps'), 136, 10, INK_2, 'start').svg;
  // ③ 測試機以纜線連到測試板，測試結果以虛線回報給分類機
  svg += `<path d="M244 ${y0 + 96} C262 ${y0 + 96} 266 ${y0 + 70} 290 ${y0 + 70}" fill="none" stroke="${INK_2}" stroke-width="2"/>`
    + `<rect x="290" y="${y0 + 40}" width="78" height="62" rx="4" fill="${LIGHT}" stroke="${INK_2}"/><rect x="298" y="${y0 + 48}" width="62" height="28" rx="2" fill="${BLUE_XL}" stroke="${BLUE}"/>` + icon('tester', 318, y0 + 51, 22, BLUE)
    + `<path d="M329 ${y0 + 40} V${y0 + 31}" stroke="${BLUE}" stroke-width="1.4" stroke-dasharray="2 2"/>`
    + t(329, y0 + 10, L('tester'), 11.5, INK, 'middle', 700) + para(329, y0 + 118, L('tests'), 110, 10.5, BLUE, 'middle', 600).svg;
  // ④ 依速度或功耗分級，放進不同的出料盒
  const bins = [[402, TEAL_L, TEAL], [446, BLUE_L, BLUE], [490, AMBER_XL, AMBER]];
  svg += bins.map(([x, f, s], i) => `<path d="M${x} ${y0 + 66} V${y0 + 100} H${x + 38} V${y0 + 66}" fill="${f}" stroke="${s}" stroke-width="1.4"/>` + Array.from({ length: 3 - i }, (_, k) => chip(x + 12, y0 + 90 - k * 10)).join('')).join('');
  const sp = para(465, y0 + 118, L('speedPower'), 150, 10, INK_2);
  const sold = para(465, y0 + 118 + sp.height + 2, L('sold'), 150, 11, TEAL, 'middle', 600);
  svg += t(465, y0 + 10, L('binning'), 11.5, INK, 'middle', 700) + sp.svg + sold.svg;
  // 系統級測試：從分級之後另外拉出（不是只有某一級要做），放進接近真實產品的環境，執行實際的軟體
  const sx = 546;
  svg += `<path d="M465 ${y0 + 104} V${y0 + 108} H585 V${y0 + 104}" fill="none" stroke="${MUTED}" stroke-dasharray="3 3"/>` + arrow(585, y0 + 106, 585, y0 + 101, MUTED, 1.2)
    + `<rect x="${sx}" y="${y0 + 66}" width="78" height="34" rx="3" fill="${PINK_L}" stroke="${PINK}"/>` + chip(sx + 6, y0 + 78)
    + `<rect x="${sx + 26}" y="${y0 + 70}" width="46" height="26" rx="2" fill="#ffffff" stroke="${PINK}"/>` + [0, 1, 2].map(k => `<path d="M${sx + 31} ${y0 + 77 + k * 6} h${30 - k * 8}" stroke="${PINK}" stroke-width="1.4"/>`).join('');
  svg += breakAt(585, y0 + 44, L('slt'), '（', 78, 10.5, PINK, 'middle', 700).svg + para(585, y0 + 130, L('sltDo'), 78, 10, INK_2).svg + '</g>';
  return { svg, height: Math.max(y0 + 186, y0 + 14 + 118 + sp.height + 2 + sold.height + 2) };
}

// ch22 晶片怎麼老化：四種機制各畫一格小剖面，取代原本四分支的方框圖（四個機制名稱與結果都保留，改用正文原句）
function agingMechanisms(spec, en, kit) {
  const { L, t, para, lines, arrow, icon } = tools(spec, en, kit);
  const y0 = 12, cw = 146, gap = (608 - 4 * cw) / 3;
  let svg = `<rect x="16" y="${y0}" width="608" height="30" rx="6" fill="${AMBER_XL}" stroke="${AMBER}"/>` + t(320, y0 + 20, L('stress'), 12, AMBER, 'middle', 700);
  const top = y0 + 44, ah = 92;
  // 英文的接法照正文：電遷移與熱載子用逗號，介電層崩潰直接接成一句；中文每個標籤一行，長句在逗號後斷開，不把詞拆開
  const cells = [['em', ['emDo1', 'emDo2'], ', '], ['tddb', ['tddbDo1', 'tddbDo2'], ' '], ['hci', ['hciDo1', 'hciDo2'], ', '], ['bti', ['btiDo'], ' ']];
  const desc = (x, y, ks, sep) => en ? para(x, y, ks.map(L).join(sep), cw - 14, 10.5, INK_2) : lines(x, y, ks.flatMap(k => L(k).split(/(?<=，)/)), 10, INK_2, 'middle');
  const th = Math.max(...cells.map(([k]) => para(0, 0, L(k), cw - 12, 11, INK, 'middle', 700).height));
  const dh = Math.max(...cells.map(([, ks, sep]) => desc(0, 0, ks, sep).height));
  const art = [
    // 電遷移：電子沿導線流動，把金屬原子一路推走，上游端形成空洞；箭頭標明是電子（審查意見）
    (x, y) => `<rect x="${x + 14}" y="${y + 34}" width="118" height="18" fill="${COPPER}" stroke="${RED}"/><path d="M${x + 22} ${y + 34} h16 q4 9 0 18 h-16 z" fill="#ffffff" stroke="${RED}" stroke-width=".8"/>`
      + Array.from({ length: 9 }, (_, i) => `<circle cx="${x + 50 + i * 9}" cy="${y + 43 + (i % 2 ? 3 : -3)}" r="1.8" fill="${AMBER}"/>`).join('') + arrow(x + 30, y + 24, x + 120, y + 24, BLUE, 1.4) + t(x + 75, y + 16, L('electrons'), 10, BLUE, 'middle', 600),
    // 介電層崩潰：電場由閘極垂直穿過薄絕緣層，裡面逐漸連成一條擊穿路徑
    (x, y) => `<rect x="${x + 24}" y="${y + 20}" width="98" height="16" fill="${METAL_GATE}"/><rect x="${x + 24}" y="${y + 36}" width="98" height="8" fill="${AMBER_L}" stroke="${AMBER}"/><rect x="${x + 24}" y="${y + 44}" width="98" height="18" fill="${SI}" stroke="${INK_2}"/>`
      + [40, 58, 94, 108].map(dx => arrow(x + dx, y + 30, x + dx, y + 50, '#2563eb', 1.3)).join('') + `<path d="M${x + 74} ${y + 36} l3 2 l-3 2 l3 2 l-2 2" fill="none" stroke="${RED}" stroke-width="1.8"/>` + t(x + 73, y + 14, L('field'), 10, '#2563eb', 'middle', 600),
    // 熱載子效應：電子沿通道加速，在汲極附近有高能量的電子撞進閘極絕緣層
    (x, y) => `<rect x="${x + 14}" y="${y + 44}" width="118" height="22" fill="${SI}" stroke="${INK_2}"/><rect x="${x + 18}" y="${y + 44}" width="28" height="10" rx="3" fill="${BLUE_L}" stroke="${BLUE}"/><rect x="${x + 100}" y="${y + 44}" width="28" height="10" rx="3" fill="${BLUE_L}" stroke="${BLUE}"/>`
      + `<rect x="${x + 48}" y="${y + 38}" width="50" height="6" fill="${AMBER_L}" stroke="${AMBER}"/><rect x="${x + 48}" y="${y + 22}" width="50" height="16" fill="${METAL_GATE}"/>`
      + [56, 70, 84].map((dx, i) => `<circle cx="${x + dx}" cy="${y + 50}" r="${2 + i * 0.4}" fill="${BLUE}"/>`).join('') + arrow(x + 88, y + 49, x + 92, y + 41, RED, 1.6) + `<circle cx="${x + 92}" cy="${y + 40}" r="3" fill="${RED}"/>`,
    // 偏壓溫度不穩定：高溫加上閘極電壓，Vt 隨時間漂移（無刻度，兩軸標 Vt 與時間）
    (x, y) => `<rect x="${x + 14}" y="${y + 44}" width="66" height="22" fill="${SI}" stroke="${INK_2}"/><rect x="${x + 30}" y="${y + 38}" width="34" height="6" fill="${AMBER_L}" stroke="${AMBER}"/><rect x="${x + 30}" y="${y + 22}" width="34" height="16" fill="${METAL_GATE}"/>` + icon('thermometer', x + 10, y + 6, 18, RED)
      + `<path d="M${x + 47} ${y + 22} V${y + 12}" stroke="${INK_2}"/><path d="M${x + 41} ${y + 12} h12" stroke="${INK_2}" stroke-width="1.6"/>`
      + `<path d="M${x + 90} ${y + 14} V${y + 62} H${x + 136}" fill="none" stroke="${INK_2}"/><path d="M${x + 92} ${y + 54} C${x + 106} ${y + 44} ${x + 118} ${y + 30} ${x + 134} ${y + 24}" fill="none" stroke="${RED}" stroke-width="1.6"/>`
      + t(x + 94, y + 12, L('vt'), 9.5, INK_2, 'start', 700) + t(x + 136, y + 76, L('time'), 9.5, INK_2, 'end', 600)
  ];
  cells.forEach(([k, ks, sep], i) => {
    const x = 16 + i * (cw + gap);
    svg += card(x, top, cw, 14 + th + ah + dh + 10) + para(x + cw / 2, top + 20, L(k), cw - 12, 11, INK, 'middle', 700).svg + art[i](x, top + 10 + th) + desc(x + cw / 2, top + 14 + th + ah, ks, sep).svg;
    svg += `<path d="M${x + cw / 2} ${y0 + 30} V${top}" stroke="${AMBER}" stroke-dasharray="3 2"/>`;
  });
  return { svg, height: top + 14 + th + ah + dh + 18 };
}

// ch22 可靠度：上層照搬舊流程三步；下層是正文表格的四種常見測試，各畫做法（表格照常顯示，卡片不接到推算壽命）。
// 技術審查修正：溫度循環畫成梯形（高低溫各停留一段），HAST 同時畫高溫、高濕、加壓，ESD 畫測試設備的放電尖端而不是手指
function accelTests(spec, en, kit) {
  const { L, t, para, breakAt, arrow, icon } = tools(spec, en, kit);
  const y0 = 12, bw = 180, xs = [24, 230, 436], tops = [['s0', 'n0'], ['s1', null], ['s2', 'n2']];
  const tp = tops.map(([s, n]) => [para(0, 0, L(s), bw - 20, 11.5, INK, 'middle', 800), n ? para(0, 0, L(n), bw - 20, 10) : null]);
  const bh = Math.max(...tp.map(([a, b]) => a.height + (b ? b.height + 6 : 0))) + 20;
  let svg = '';
  tops.forEach(([s, n], i) => {
    const x = xs[i], [a, b] = tp[i], hh = a.height + (b ? b.height + 6 : 0), ty = y0 + (bh - hh) / 2 + 11.5;
    svg += card(x, y0, bw, bh, i === 0 ? AMBER_XL : '#ffffff', i === 0 ? AMBER : LINE, 6) + para(x + bw / 2, ty, L(s), bw - 20, 11.5, i === 1 ? RED : INK, 'middle', 800).svg;
    if (n) svg += para(x + bw / 2, ty + a.height + 4, L(n), bw - 20, 10, INK_2).svg;
    if (i < 2) svg += arrow(x + bw + 2, y0 + bh / 2, xs[i + 1] - 2, y0 + bh / 2, TEAL, 1.6);
  });
  const y1 = y0 + bh + 28, cy0 = y1 + 10, cw = 146, ph = 74;
  svg += t(16, y1, L('common'), 11.5, INK, 'start', 800);
  const pics = [
    // HTOL：加熱箱內的晶片接上電源，旁邊是時鐘（不寫時數）
    (x, y) => `<rect x="${x + 14}" y="${y + 8}" width="84" height="56" rx="6" fill="#fff7ed" stroke="${RED}" stroke-width="1.4"/>` + icon('thermometer', x + 18, y + 12, 16, RED)
      + chipBox(x + 44, y + 30, 30, 16) + `<path d="M${x + 74} ${y + 38} H${x + 112}" stroke="${GREEN}" stroke-width="1.6"/>`
      + `<path d="M${x + 116} ${y + 31} A7 7 0 1 0 ${x + 124} ${y + 31}" fill="none" stroke="${GREEN}" stroke-width="1.6"/><path d="M${x + 120} ${y + 26} v8" stroke="${GREEN}" stroke-width="1.6"/>`
      + icon('clock', x + 110, y + 46, 18, BLUE),
    // 溫度循環：梯形溫度曲線，高溫段紅、低溫段藍；下方封裝受熱膨脹、受冷收縮
    (x, y) => {
      const hi = y + 14, lo = y + 38, P = [[x + 10, lo], [x + 22, lo], [x + 34, hi], [x + 56, hi], [x + 68, lo], [x + 90, lo], [x + 102, hi], [x + 124, hi], [x + 136, lo]];
      let o = `<path d="M${P.map(p => p.join(' ')).join(' L')}" fill="none" stroke="${INK_2}" stroke-width="1.2"/>`;
      o += [[2, 3], [6, 7]].map(([a, b]) => `<path d="M${P[a].join(' ')} L${P[b].join(' ')}" stroke="${RED}" stroke-width="3"/>`).join('') + [[0, 1], [4, 5]].map(([a, b]) => `<path d="M${P[a].join(' ')} L${P[b].join(' ')}" stroke="${BLUE}" stroke-width="3"/>`).join('');
      o += icon('thermometer', x + 37, y + 18, 15, RED) + icon('snowflake', x + 71, y + 18, 15, BLUE);
      const py = y + 54;
      o += `<rect x="${x + 50}" y="${py}" width="46" height="10" rx="1.5" fill="${SI}" stroke="${INK_2}"/><rect x="${x + 62}" y="${py - 5}" width="22" height="5" fill="${TEAL_L}" stroke="${TEAL}" stroke-width=".8"/>`
        + arrow(x + 46, py + 3, x + 30, py + 3, RED, 1.3) + arrow(x + 100, py + 3, x + 116, py + 3, RED, 1.3) + arrow(x + 28, py + 10, x + 44, py + 10, BLUE, 1.3) + arrow(x + 118, py + 10, x + 102, py + 10, BLUE, 1.3);
      return o;
    },
    // HAST：密閉加壓箱（厚框與螺栓）、壓力錶、水滴與溫度計同時出現
    (x, y) => `<rect x="${x + 18}" y="${y + 16}" width="92" height="52" rx="8" fill="${BLUE_XL}" stroke="${INK_2}" stroke-width="2.6"/>`
      + [[x + 24, y + 22], [x + 104, y + 22], [x + 24, y + 62], [x + 104, y + 62]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="1.8" fill="${INK_2}"/>`).join('')
      + `<path d="M${x + 92} ${y + 16} v-4" stroke="${INK_2}" stroke-width="2"/><circle cx="${x + 92}" cy="${y + 4}" r="8" fill="#ffffff" stroke="${INK_2}" stroke-width="1.4"/><path d="M${x + 92} ${y + 4} l5 -4" stroke="${RED}" stroke-width="1.6"/>`
      + icon('drop', x + 28, y + 24, 14, BLUE) + icon('drop', x + 84, y + 44, 14, BLUE) + icon('thermometer', x + 28, y + 46, 15, RED) + chipBox(x + 50, y + 38, 28, 13),
    // ESD：測試設備的放電尖端碰到晶片接腳，冒出火花
    (x, y) => `<rect x="${x + 8}" y="${y + 22}" width="50" height="22" rx="4" fill="${LIGHT}" stroke="${INK_2}" stroke-width="1.3"/><path d="M${x + 58} ${y + 27} L${x + 82} ${y + 33} L${x + 58} ${y + 39} Z" fill="${AL}" stroke="${INK_2}"/>`
      + `<path d="M${x + 22} ${y + 44} C${x + 22} ${y + 62} ${x + 40} ${y + 66} ${x + 56} ${y + 66}" fill="none" stroke="${INK_2}" stroke-width="1.6"/>`
      + `<rect x="${x + 102}" y="${y + 18}" width="34" height="34" rx="2" fill="${INK_2}"/>` + [24, 31, 38, 45].map(d => `<rect x="${x + 96}" y="${y + d - 1}" width="6" height="3" fill="${AL}" stroke="${MUTED}" stroke-width=".5"/>`).join('')
      + `<path d="M${x + 83} ${y + 33} l4 -5 l2 6 l4 -5 l2 4" fill="none" stroke="${AMBER}" stroke-width="1.8" stroke-linejoin="round"/>` + [[x + 88, y + 22], [x + 92, y + 42], [x + 84, y + 44]].map(([a, b]) => `<path d="M${a - 3} ${b} h6 M${a} ${b - 3} v6" stroke="${AMBER}" stroke-width="1.3"/>`).join('')
  ];
  const keys = [['htol', 'htolDo'], ['tc', 'tcDo'], ['hast', 'hastDo'], ['esd', 'esdDo']];
  const CUT = { htolDo: '運作' }, doP = (x, y, k, c = INK_2) => breakAt(x, y, L(k), CUT[k] || [], cw - 16, 10, c, 'middle', 400);
  const np = keys.map(([a, b]) => [para(0, 0, L(a), cw - 16, 11, INK, 'middle', 800), doP(0, 0, b)]);
  const nh = Math.max(...np.map(([a]) => a.height)), dh = Math.max(...np.map(([, b]) => b.height));
  const ch = ph + 22 + nh + dh + 6;
  keys.forEach(([a, b], i) => {
    const x = 16 + i * (cw + 8);
    svg += card(x, cy0, cw, ch, '#ffffff', LINE, 6) + pics[i](x, cy0 + 4)
      + para(x + cw / 2, cy0 + ph + 20 + nh - np[i][0].height, L(a), cw - 16, 11, INK, 'middle', 800).svg + doP(x + cw / 2, cy0 + ph + 24 + nh, b).svg;
  });
  return { svg, height: cy0 + ch + 12 };
}

export const PICTORIALS = { finalTest, agingMechanisms, accelTests };
export { finalTest, agingMechanisms, accelTests };
