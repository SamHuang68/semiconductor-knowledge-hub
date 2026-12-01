// ch23 的段落實物示意圖繪製函式（自 pictorials.js 依章拆出，函式內容未改）；共用配色與工具在 pictorials/shared.js。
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
  PINK,
  RED,
  LIGHT,
  tools,
  waferTop,
  VIOLET,
  GREEN,
  card,
  tick,
  BAD,
  BAD_S,
  toolBox
} from './shared.js';


// ch23 工廠裡的主要系統：MES 在中間，其他六個系統環繞；外圍以淡色虛線彼此相連，表示彼此互相配合，不是全部只聽 MES。
// 比喻用物件圖示，不用人物臉孔
function fabSystemsHub(spec, en, kit) {
  const { L, t, para, breakAt, icon } = tools(spec, en, kit);
  const y0 = 12, bw = 192, bx = [16, 432];
  const nodes = [
    ['eap', 'eapA', ['eapD', 'eapD2'], 'network'], ['amhs', 'amhsA', ['amhsD', 'amhsD2'], 'oht', ' '], ['disp', 'dispA', ['dispD'], 'dispatch'],
    ['rms', 'rmsA', ['rmsD'], 'books'], ['pcs', 'pcsA', ['pcsD2'], 'control-limit'], ['yas', 'yasA', ['yasD'], 'search']
  ];
  // 英文接成一句；中文每個標籤各自成段，長的 MES 說明在「下一步」前斷開
  const dutyBlock = (x, y, ks, sep = ', ', width, anchor = 'start') => {
    if (en) return para(x, y, ks.map(L).join(sep), width, 10, INK_2, anchor);
    let yy = y, o = '';
    ks.forEach(k => { const p = k === 'mesD' ? breakAt(x, yy, L(k), '下一步', width, 10, INK_2, anchor) : para(x, yy, L(k), width, 10, INK_2, anchor); o += p.svg; yy += p.height; });
    return { svg: o, height: yy - y };
  };
  const nh = Math.max(...nodes.map(([a, b, ks, , sep]) => 16 + para(0, 0, L(a), bw - 44, 11, INK, 'start', 700).height + para(0, 0, L(b), bw - 44, 10.5, TEAL, 'start', 600).height + dutyBlock(0, 0, ks, sep, bw - 16).height + 6));
  const gy = 12, ys = i => y0 + (i % 3) * (nh + gy);
  const H = 3 * nh + 2 * gy;
  // 中央：MES
  const mx = 238, mw = 164;
  const mt = para(mx + mw / 2, 0, L('mes'), mw - 20, 12, INK, 'middle', 700), ma = para(mx + mw / 2, 0, L('mesA'), mw - 20, 11, TEAL, 'middle', 700), md = dutyBlock(mx + mw / 2, 0, ['mesD', 'mesD2'], ', ', mw - 16, 'middle');
  const mh = 46 + mt.height + ma.height + md.height, my = y0 + (H - mh) / 2;
  let svg = '';
  // 連線：MES 到每個系統（實線），外圍相鄰系統之間（淡色虛線）
  nodes.forEach((_, i) => { const x = i < 3 ? bx[0] + bw : bx[1], y = ys(i) + nh / 2; svg += `<path d="M${x} ${y} L${i < 3 ? mx : mx + mw} ${my + mh / 2}" stroke="${TEAL}" stroke-width="1.3"/>`; });
  [0, 1, 3, 4].forEach(i => { const x = (i < 3 ? bx[0] : bx[1]) + bw / 2; svg += `<path d="M${x} ${ys(i) + nh} V${ys(i + 1)}" stroke="${MUTED}" stroke-dasharray="3 3"/>`; });
  svg += card(mx, my, mw, mh, TEAL_XL, TEAL) + icon('modules', mx + mw / 2 - 13, my + 8, 26, TEAL)
    + para(mx + mw / 2, my + 48, L('mes'), mw - 20, 12, INK, 'middle', 700).svg + para(mx + mw / 2, my + 48 + mt.height, L('mesA'), mw - 20, 11, TEAL, 'middle', 700).svg
    + dutyBlock(mx + mw / 2, my + 52 + mt.height + ma.height, ['mesD', 'mesD2'], ', ', mw - 16, 'middle').svg;
  // 跨欄虛線：外圍系統也彼此配合，例如機台自動化系統向 Recipe 管理系統取得 Recipe
  svg += `<path d="M${bx[0] + bw - 30} ${ys(0)} C${bx[0] + bw - 10} ${y0 - 8} ${bx[1] + 10} ${y0 - 8} ${bx[1] + 30} ${ys(0)}" fill="none" stroke="${MUTED}" stroke-width="1.3" stroke-dasharray="4 3"/>`;
  nodes.forEach(([a, b, ks, ic, sep], i) => {
    const x = i < 3 ? bx[0] : bx[1], y = ys(i);
    const p1 = para(x + 38, y + 18, L(a), bw - 44, 11, INK, 'start', 700), p2 = para(x + 38, y + 18 + p1.height, L(b), bw - 44, 10.5, TEAL, 'start', 600);
    svg += card(x, y, bw, nh) + icon(ic, x + 8, y + 8, 22, TEAL) + p1.svg + p2.svg + dutyBlock(x + 8, y + 22 + p1.height + p2.height, ks, sep, bw - 16).svg;
  });
  const yn = y0 + H + 22;
  svg += t(320, yn, L('notAll'), 11, MUTED, 'middle', 600);
  return { svg, height: yn + 10 };
}

// ch23 一批晶圓到站：六格依序，每格上方標當時負責的系統（技術審查修正：一格可標兩個系統，角色與本段時序圖一致）
function lotArrival(spec, en, kit) {
  const { L, t, para, arrow, icon } = tools(spec, en, kit);
  const y0 = 12, cw = 196, gx = 10;
  const sys = { amhs: TEAL, eq: INK_2, eap: BLUE, mes: PINK, fdc: AMBER };
  const tag = (x, y, keys) => { let xx = x, o = ''; keys.forEach(k => { const w = [...L(k)].reduce((s, ch) => s + (/[⺀-鿿]/.test(ch) ? 10.6 : 5.8), 0) + 12; o += `<rect x="${xx}" y="${y - 12}" width="${w}" height="16" rx="8" fill="#ffffff" stroke="${sys[k]}"/>` + t(xx + w / 2, y, L(k), 10, sys[k], 'middle', 700); xx += w + 4; }); return o; };
  const head = para(320, y0 + 14, L('example'), 600, 11.5, INK, 'middle', 700);
  let svg = head.svg;
  const qs = ['q1', 'q2', 'q3', 'q4', 'q5', 'q6'];
  const steps = [
    { sys: ['amhs', 'eq'], text: [['placedRead']] },
    { sys: ['mes', 'eap'], text: qs.map(q => [q, 'check']) },
    { sys: ['mes', 'eap'], text: [['download'], ['trackIn', 'bold']] },
    { sys: ['eq', 'fdc'], text: [['start', 'bold'], ['toFdc']] },
    { sys: ['eap', 'mes'], text: [['trackOut', 'bold'], ['items'], ['record']] },
    { sys: ['mes', 'amhs'], text: [['next'], ['deliver'], ['stocker']] }
  ];
  const txt = k => k === 'placedRead' ? `${L('placed')}${en ? ', ' : '，'}${L('readId')}` : L(k);
  const textH = st => st.text.reduce((h, [k, kind]) => h + para(0, 0, txt(k), kind === 'check' ? cw - 30 : cw - 16, kind === 'check' ? 9.5 : 10.5).height + 3, 0);
  const rows = [steps.slice(0, 3), steps.slice(3)];
  const art = [
    (x, y) => icon('oht', x + 22, y - 2, 24, TEAL) + arrow(x + 34, y + 22, x + 34, y + 28, TEAL, 1.2) + icon('loadport', x + 20, y + 28, 26, INK_2) + `<rect x="${x + 70}" y="${y + 18}" width="34" height="14" rx="2" fill="#ffffff" stroke="${INK_2}"/>` + [0, 2, 3, 5, 6, 8].map(k => `<path d="M${x + 74 + k * 3} ${y + 21} v8" stroke="${INK}" stroke-width="${k % 3 ? 1 : 1.8}"/>`).join(''),
    () => '',
    (x, y) => icon('books', x + 20, y + 6, 30, PINK) + arrow(x + 56, y + 21, x + 98, y + 21, BLUE, 1.6) + icon('etch', x + 104, y + 4, 34, INK_2),
    (x, y) => icon('etch', x + 16, y + 4, 36, INK_2) + `<path d="M${x + 56} ${y + 22} H${x + 102}" stroke="${AMBER}" stroke-width="1.6" stroke-dasharray="4 3"/>` + arrow(x + 96, y + 22, x + 104, y + 22, AMBER, 1.6)
      + `<rect x="${x + 106}" y="${y + 6}" width="56" height="34" rx="3" fill="#ffffff" stroke="${AMBER}"/><path d="M${x + 110} ${y + 30} L${x + 122} ${y + 24} L${x + 132} ${y + 28} L${x + 144} ${y + 16} L${x + 158} ${y + 20}" fill="none" stroke="${AMBER}" stroke-width="1.4"/>`,
    (x, y) => `<rect x="${x + 22}" y="${y + 2}" width="62" height="42" rx="3" fill="#ffffff" stroke="${PINK}"/>` + [0, 1, 2, 3].map(k => `<path d="M${x + 28} ${y + 11 + k * 9} h${42 - (k % 2) * 12}" stroke="${PINK}" stroke-width="1.4"/>`).join('') + icon('check', x + 96, y + 10, 26, GREEN),
    (x, y) => icon('oht', x + 12, y + 8, 26, TEAL) + arrow(x + 42, y + 18, x + 92, y + 8, TEAL, 1.4) + arrow(x + 42, y + 24, x + 92, y + 36, TEAL, 1.4) + icon('single-wafer', x + 96, y - 4, 24, INK_2) + icon('stocker', x + 96, y + 26, 24, INK_2)
  ];
  let y = y0 + 16 + head.height + 6;
  rows.forEach((row, r) => {
    const rh = Math.max(...row.map((st, c) => 30 + (r === 0 && c === 1 ? 0 : 62) + textH(st))) + 10;
    row.forEach((st, c) => {
      const i = r * 3 + c, x = 16 + c * (cw + gx);
      svg += card(x, y, cw, rh) + `<circle cx="${x + 14}" cy="${y + 16}" r="8" fill="${TEAL}"/>` + t(x + 14, y + 19.5, String.fromCharCode(65 + i), 9.5, '#ffffff', 'middle', 700) + tag(x + 28, y + 20, st.sys) + art[i](x, y + 30);
      let yy = y + 30 + (i === 1 ? 6 : 64);
      st.text.forEach(([k, kind]) => {
        if (kind === 'check') { const p = para(x + 26, yy, L(k), cw - 30, 9.5, INK, 'start'); svg += tick(x + 14, yy - 3, 0.7) + p.svg; yy += p.height + 3; return; }
        const p = para(x + cw / 2, yy, txt(k), cw - 16, 10.5, kind === 'bold' ? PINK : INK_2, 'middle', kind === 'bold' ? 700 : 400); svg += p.svg; yy += p.height + 3;
      });
      if (c < 2) svg += arrow(x + cw + 1, y + rh / 2, x + cw + gx - 1, y + rh / 2);
    });
    if (r === 0) { const from = 16 + 2 * (cw + gx) + cw / 2, to = 16 + cw / 2, yb = y + rh; svg += `<path d="M${from} ${yb} V${yb + 8} H${to} V${yb + 14}" fill="none" stroke="${TEAL}" stroke-width="1.5"/>` + arrow(to, yb + 10, to, yb + 17); }
    y += rh + 20;
  });
  return { svg, height: y - 10 };
}

// ch23 規模：四格數據卡（照正文的概數，不改成阿拉伯數字；只有 24 小時是正文原數），下方是本段的結論與比喻。
// 技術審查修正：機場塔台另畫成頂端有玻璃觀測室的高塔，不沿用機台的訊號燈塔
function fabScale(spec, en, kit) {
  const { L, t, para, icon } = tools(spec, en, kit);
  const y0 = 12, cw = 300, xs = [16, 324], big = en ? 16 : 20, tw = 214;
  const pics = [
    (x, y) => icon('foup', x, y, 40, TEAL),
    (x, y) => icon('route', x, y, 40, BLUE),
    (x, y) => toolBox(x, y + 4, 40, 32, INK_2),
    (x, y) => icon('clock', x, y, 40, AMBER)
  ];
  const tiles = [['lots', 'lotsD'], ['steps', 'stepsD'], ['tools', 'toolsD'], ['hours', null]];
  const hs = tiles.map(([a, b]) => para(0, 0, L(a), tw, big, TEAL, 'start', 800).height + (b ? 4 + para(0, 0, L(b), tw, 11).height : 0));
  const th = Math.max(64, ...hs.map(h => h + 26));
  let svg = '';
  tiles.forEach(([a, b], i) => {
    const x = xs[i % 2], y = y0 + Math.floor(i / 2) * (th + 8), hh = hs[i], ty = y + (th - hh) / 2 + big - 2;
    const pa = para(x + 70, ty, L(a), tw, big, TEAL, 'start', 800);
    svg += card(x, y, cw, th, '#ffffff', LINE) + pics[i](x + 16, y + th / 2 - 20) + pa.svg;
    if (b) svg += para(x + 70, ty + pa.height + 2, L(b), tw, 11, INK_2, 'start').svg;
  });
  // 結論：機場塔台加物流中心（輸送帶上的箱子）
  const y2 = y0 + 2 * (th + 8), bx = 16;
  const p1 = para(0, 0, L('noOne'), 360, 12, INK, 'start', 800), p2 = para(0, 0, L('systems'), 360, 11, TEAL, 'start', 700), p3 = para(0, 0, L('like'), 360, 11, INK_2, 'start');
  const bh = Math.max(96, p1.height + p2.height + p3.height + 40);
  svg += card(bx, y2, 608, bh, LIGHT, LINE);
  const gx = bx + 22, gb = y2 + bh - 14;
  svg += `<path d="M${gx + 18} ${gb} V${gb - 44} M${gx + 30} ${gb} V${gb - 44}" stroke="${INK_2}" stroke-width="1.6"/><path d="M${gx + 18} ${gb - 30} H${gx + 30}" stroke="${INK_2}"/>`
    + `<path d="M${gx + 6} ${gb - 44} H${gx + 42} L${gx + 48} ${gb - 62} H${gx} Z" fill="${BLUE_L}" stroke="${BLUE}" stroke-width="1.3"/>` + [10, 20, 30].map(d => `<path d="M${gx + d + 4} ${gb - 46} L${gx + d + 2} ${gb - 60}" stroke="${BLUE}" stroke-width=".8"/>`).join('')
    + `<path d="M${gx - 2} ${gb - 62} H${gx + 50} M${gx + 24} ${gb - 62} V${gb - 70}" stroke="${INK_2}" stroke-width="1.6"/>`;
  const cx0 = gx + 70;
  svg += `<path d="M${cx0} ${gb - 6} H${cx0 + 96}" stroke="${INK_2}" stroke-width="2"/>` + [0, 1, 2, 3, 4].map(k => `<circle cx="${cx0 + 6 + k * 21}" cy="${gb - 1}" r="3.5" fill="#ffffff" stroke="${INK_2}"/>`).join('')
    + icon('box', cx0 + 8, gb - 30, 22, AMBER) + icon('box', cx0 + 54, gb - 30, 22, AMBER);
  const tx0 = bx + 220, ty0 = y2 + (bh - (p1.height + p2.height + p3.height + 10)) / 2 + 12;
  svg += para(tx0, ty0, L('noOne'), 360, 12, INK, 'start', 800).svg + para(tx0, ty0 + p1.height + 4, L('systems'), 360, 11, TEAL, 'start', 700).svg
    + para(tx0, ty0 + p1.height + p2.height + 10, L('like'), 360, 11, INK_2, 'start').svg;
  return { svg, height: y2 + bh + 12 };
}

// ch23 履歷：左邊是晶圓履歷卡（只放五個欄位名，不填值）；右邊與下方是正文舉的三種用途（並列，不編號）。
// 技術審查修正：良率異常畫成壞晶圓逐站比對、共同機台那一欄加紅框（同 ch16 共通性分析），不畫疊晶圓圖；
// 機台出問題畫成時間軸上經過該機台的一段批（同 ch18），不畫往外擴散的圈；追溯鏈由晶片一路往回接到履歷卡
function waferHistory(spec, en, kit) {
  const { L, t, para, arrow, icon } = tools(spec, en, kit);
  const y0 = 12, kx = 16, kw = 236;
  // 履歷卡
  const hp = para(0, 0, L('root'), kw - 70, 12, INK, 'start', 800), rn = para(0, 0, L('rootN'), kw - 70, 10, TEAL, 'start', 700);
  let svg = '', fy = y0 + 22 + Math.max(30, hp.height + rn.height + 6);
  const rows = ['f0', 'f1', 'f2', 'f3', 'f4'].map(k => { const p = para(0, 0, L(k), 128, 10); const r = { k, y: fy, h: Math.max(18, p.height + 6) }; fy += r.h + 4; return r; });
  const kh = fy - y0 + 6;
  svg += card(kx, y0, kw, kh, '#ffffff', TEAL) + waferTop(kx + 22, y0 + 24, 11, '#e2e8f0') + icon('books', kx + 38, y0 + 14, 20, TEAL)
    + para(kx + 64, y0 + 24, L('root'), kw - 70, 12, INK, 'start', 800).svg + para(kx + 64, y0 + 26 + hp.height, L('rootN'), kw - 70, 10, TEAL, 'start', 700).svg;
  svg += rows.map(r => `<rect x="${kx + 8}" y="${r.y - 2}" width="${kw - 16}" height="${r.h}" rx="3" fill="${LIGHT}" stroke="${LINE}"/>` + para(kx + 14, r.y + 10, L(r.k), 128, 10, INK_2, 'start').svg
    + `<rect x="${kx + 152}" y="${r.y + r.h / 2 - 5}" width="66" height="7" rx="2" fill="#e2e8f0"/>`).join('');
  // 右上：用在很多地方
  const rx = 268, rw = 356;
  svg += t(rx, y0 + 12, L('many'), 11.5, INK, 'start', 800);
  // 良率異常 → 共通性分析：三片壞晶圓逐站比對，同一欄是同一台機台
  const p1y = y0 + 22, shape = (k, x, y, c) => k === 0 ? `<rect x="${x - 4}" y="${y - 4}" width="8" height="8" fill="none" stroke="${c}" stroke-width="1.3"/>` : k === 1 ? `<path d="M${x} ${y - 5} L${x + 5} ${y + 4} L${x - 5} ${y + 4} Z" fill="none" stroke="${c}" stroke-width="1.3"/>` : `<circle cx="${x}" cy="${y}" r="4.5" fill="none" stroke="${c}" stroke-width="1.3"/>`;
  const pat = [[0, 2, 1, 0, 2], [2, 0, 1, 2, 0], [0, 0, 1, 2, 2], [2, 0, 0, 1, 2]], SHC = [BLUE, VIOLET, PINK];
  const b0 = para(0, 0, L('b0'), 120, 11, AMBER, 'start', 800), l0 = para(0, 0, L('l0'), 120, 10.5, INK, 'start', 700), sh = para(0, 0, L('share'), 120, 10, INK_2, 'start');
  const p1h = Math.max(96, b0.height + l0.height + sh.height + 22);
  svg += card(rx, p1y, rw, p1h, '#ffffff', LINE, 6) + para(rx + 12, p1y + 18, L('b0'), 120, 11, AMBER, 'start', 800).svg
    + para(rx + 12, p1y + 22 + b0.height, L('l0'), 120, 10.5, INK, 'start', 700).svg + para(rx + 12, p1y + 26 + b0.height + l0.height, L('share'), 120, 10, INK_2, 'start').svg;
  const gx = rx + 168, gy = p1y + (p1h - 80) / 2 + 10;
  pat.forEach((row, r) => { svg += waferTop(gx, gy + r * 20, 7, r < 3 ? BAD : TEAL_L, r < 3 ? BAD_S : TEAL) + row.map((k, c) => `<rect x="${gx + 16 + c * 30}" y="${gy + r * 20 - 8}" width="26" height="16" rx="2" fill="${LIGHT}" stroke="${LINE}"/>` + shape(k, gx + 29 + c * 30, gy + r * 20, SHC[k])).join(''); });
  svg += `<rect x="${gx + 14 + 2 * 30}" y="${gy - 11}" width="30" height="62" rx="3" fill="none" stroke="${RED}" stroke-width="1.8"/>`;
  // 機台出問題 → 找出受影響的範圍：時間軸上經過這台機台的一段批
  const p2y = p1y + p1h + 8, b1 = para(0, 0, L('b1'), 120, 11, AMBER, 'start', 800), l1 = para(0, 0, L('l1'), 120, 10.5, INK, 'start', 700);
  const p2h = Math.max(66, b1.height + l1.height + 22);
  svg += card(rx, p2y, rw, p2h, '#ffffff', LINE, 6) + para(rx + 12, p2y + 18, L('b1'), 120, 11, AMBER, 'start', 800).svg + para(rx + 12, p2y + 22 + b1.height, L('l1'), 120, 10.5, INK, 'start', 700).svg;
  const ty = p2y + p2h / 2 + 4, tx0 = rx + 150;
  svg += toolBox(tx0, ty - 26, 34, 26, RED, '#fff1f2') + `<path d="M${tx0 + 17} ${ty} V${ty + 10} H${tx0 + 40}" fill="none" stroke="${RED}" stroke-width="1.3"/>` + arrow(tx0 + 40, ty + 10, rx + rw - 10, ty + 10, MUTED, 1.2)
    + Array.from({ length: 8 }, (_, k) => icon('foup', tx0 + 44 + k * 19, ty - 10, 16, k >= 3 && k <= 5 ? RED : MUTED)).join('')
    + `<path d="M${tx0 + 44 + 3 * 19 - 2} ${ty - 14} V${ty - 19} H${tx0 + 44 + 5 * 19 + 18} V${ty - 14}" fill="none" stroke="${RED}" stroke-width="1.6"/>`;
  // 下方：客戶回報問題，從一顆晶片一路往回追溯，最後一節接回履歷卡
  const p3y = Math.max(y0 + kh, p2y + p2h) + 12, b2 = para(0, 0, L('b2'), 200, 11, AMBER, 'start', 800);
  const nodes = ['c3', 'c2', 'c1', 'c0'], nw = 116, nx = i => 120 + i * 128;
  const nps = nodes.map(k => para(0, 0, L(k), nw - 12, 10.5, INK, 'middle', 700)), nh = Math.max(...nps.map(p => p.height)) + 34;
  const l2 = para(0, 0, L('l2'), 96, 10, TEAL, 'start', 700);
  const p3h = Math.max(nh + b2.height + 26, l2.height + 50);
  svg += card(16, p3y, 608, p3h, '#ffffff', LINE, 6) + para(612, p3y + 18, L('b2'), 200, 11, AMBER, 'end', 800).svg + para(28, p3y + 30 + b2.height, L('l2'), 82, 10, TEAL, 'start', 700).svg;
  const ny = p3y + b2.height + 16;
  const glyphs = [(x, y) => icon('books', x - 9, y, 18, TEAL), (x, y) => icon('foup', x - 9, y, 18, INK_2), (x, y) => waferTop(x, y + 9, 9, '#e2e8f0'), (x, y) => `<rect x="${x - 7}" y="${y + 2}" width="14" height="14" rx="2" fill="${INK_2}"/>`];
  nodes.forEach((k, i) => {
    const x = nx(i);
    svg += card(x, ny, nw, nh, i === 0 ? TEAL_XL : LIGHT, i === 0 ? TEAL : LINE, 6) + glyphs[i](x + nw / 2, ny + 5) + para(x + nw / 2, ny + 38, L(k), nw - 12, 10.5, INK, 'middle', 700).svg;
    if (i < 3) svg += arrow(nx(i + 1) - 2, ny + nh / 2, x + nw + 2, ny + nh / 2, TEAL, 1.4);
  });
  svg += `<path d="M${nx(0) + nw / 2} ${ny} V${y0 + kh + 4}" stroke="${TEAL}" stroke-dasharray="4 3" stroke-width="1.3"/>` + arrow(nx(0) + nw / 2, y0 + kh + 12, nx(0) + nw / 2, y0 + kh + 2, TEAL, 1.3);
  return { svg, height: p3y + p3h + 12 };
}

export const PICTORIALS = { fabSystemsHub, lotArrival, fabScale, waferHistory };
export { fabSystemsHub, lotArrival, fabScale, waferHistory };
