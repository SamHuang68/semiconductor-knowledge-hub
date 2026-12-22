// ch21 的段落實物示意圖繪製函式（自 pictorials.js 依章拆出，函式內容未改）；共用配色與工具在 pictorials/shared.js。
// 章節頁經 section-diagrams.js 的 loadSectionDiagrams 只載入本章這一檔。
import {
  INK,
  INK_2,
  MUTED,
  LINE,
  TEAL,
  TEAL_D,
  TEAL_L,
  TEAL_XL,
  BLUE,
  BLUE_L,
  BLUE_XL,
  AMBER,
  AMBER_L,
  AMBER_XL,
  RED,
  SI,
  tools,
  COPPER,
  AL,
  GREEN,
  curve,
  METAL_GATE,
  DIE_C,
  SOLDER_D,
  card,
  tick,
  xmark,
  BAD,
  BAD_S,
  treeRows,
  MOLD,
  BOARD
} from './shared.js';


// ch21 為什麼需要先進封裝：曝光範圍（虛線框依正文 26 × 33 的長寬比）限制晶粒大小、大晶粒容易被缺陷打中，
// 於是拆成幾顆小晶片，各用最適合的製程，再用先進封裝整合
function splitChip(spec, en, kit) {
  const { L, t, para, arrow } = tools(spec, en, kit);
  const y0 = 12;
  const ret = para(103, y0 + 16, L('reticle'), 176, 11, INK, 'middle', 700);
  const yb = y0 + 16 + ret.height + 2, w = 104, h = w * 33 / 26;
  let svg = ret.svg + `<rect x="51" y="${yb}" width="${w}" height="${h}" fill="#ffffff" stroke="${INK_2}" stroke-dasharray="5 3"/><rect x="55" y="${yb + 4}" width="${w - 8}" height="${h - 8}" fill="${TEAL_L}" stroke="${TEAL}"/>`;
  svg += [[14, 18], [62, 12], [34, 42], [78, 56], [20, 80], [64, 98], [44, 118]].map(([dx, dy]) => `<circle cx="${55 + dx}" cy="${yb + 4 + dy}" r="3" fill="${INK}"/>`).join('');
  const size = para(103, yb + h + 16, L('size'), 176, 11, INK_2, 'middle', 600), hitP = para(103, yb + h + 16 + size.height + 4, L('bigHit'), 176, 10.5, RED, 'middle');
  svg += size.svg + hitP.svg;
  // 右：拆成小晶片並排在封裝上，運算核心與記憶體之間大量搬運資料
  const sp = para(448, y0 + 16, L('split'), 340, 12, INK, 'middle', 700);
  const data = para(472, y0 + 16 + sp.height + 6, L('data'), 260, 10.5, BLUE, 'middle', 600);
  const ya = y0 + 16 + sp.height + 6 + data.height + 2;
  svg += sp.svg + data.svg + arrow(472, ya, 430, ya, BLUE, 3) + arrow(472, ya, 514, ya, BLUE, 3) + arrow(196, yb + h / 2, 262, yb + h / 2, TEAL, 2.4);
  const cy = ya + 12;
  const chips = [[276, 80, DIE_C, INK_2, 'analog', 'mature'], [362, 112, TEAL_L, TEAL, 'compute', 'advanced'], [480, 132, BLUE_L, BLUE, 'memory', 'dedicated']];
  const chH = Math.max(76, ...chips.map(([, cw, , , a, b]) => 22 + para(0, 0, L(a), cw - 10, 11, INK, 'middle', 700).height + 2 + para(0, 0, L(b), cw - 10, 10).height));
  chips.forEach(([x, cw, f, s, a, b]) => {
    svg += `<rect x="${x}" y="${cy}" width="${cw}" height="${chH}" rx="3" fill="${f}" stroke="${s}" stroke-width="1.3"/>`;
    const n = para(x + cw / 2, cy + 22, L(a), cw - 10, 11, INK, 'middle', 700);
    svg += n.svg + para(x + cw / 2, cy + 22 + n.height + 2, L(b), cw - 10, 10, INK_2).svg;
    svg += Array.from({ length: Math.floor(cw / 12) }, (_, i) => `<circle cx="${x + 8 + i * 12}" cy="${cy + chH + 2}" r="1.8" fill="${INK_2}"/>`).join('');
  });
  svg += `<rect x="268" y="${cy + chH + 4}" width="352" height="14" fill="${SI}" stroke="${INK_2}"/>`;
  let yy = cy + chH + 36;
  for (const k of ['best', 'tight', 'single']) { const p = para(444, yy, L(k), 350, k === 'single' ? 11.5 : 10.5, k === 'single' ? TEAL : INK_2, 'middle', k === 'single' ? 700 : 400); svg += p.svg; yy += p.height + 2; }
  return { svg, height: Math.max(yy, yb + h + 16 + size.height + 4 + hitP.height) + 4 };
}

// ch21 2.5D：四格同比例剖面，上方都是處理器與 HBM 並排，只改中間層（技術審查修正：複合載板那一格保留一片淡色的中介層，
// 變化畫在下方的 ABF 載板與 HDI 基板兩層，不讓晶片直接坐在 ABF 上）。取代原本四類方框圖，舊圖的特徵改用正文原句
function interposerTypes(spec, en, kit) {
  const { L, t, para } = tools(spec, en, kit);
  const y0 = 12, cw = 296, gx = 16;
  const head = para(320, y0 + 16, `${L('sideBySide')}${en ? '. ' : '；'}${L('notAlways')}`, 600, 11.5, INK, 'middle', 700);
  const basis = para(320, y0 + 16 + head.height + 2, L('basis'), 600, 10.5, MUTED, 'middle', 600);
  let svg = head.svg + basis.svg;
  const ly = y0 + 16 + head.height + basis.height + 8;
  svg += [[TEAL_L, TEAL, 'processor'], [BLUE_L, BLUE, 'hbm'], ['#e2e8f0', INK_2, 'pkgSub']].map(([f, s, k], i) => `<rect x="${150 + i * 124}" y="${ly - 10}" width="14" height="12" fill="${f}" stroke="${s}"/>` + t(170 + i * 124, ly, L(k), 10.5, INK_2, 'start')).join('');
  const cells = [['siName', [['siFull'], ['stitch'], ['tsv']]], ['rdlName', [['rdl']]], ['bridgeName', [['bridge']]], ['hybridName', [['abfHdi'], ['hybridStack']]]];
  const th = Math.max(...cells.map(([k]) => para(0, 0, L(k), cw - 16, 11, INK, 'middle', 700).height));
  const bridgeText = en ? `${L('bridgeEmbed')} ${L('bridgeWhere')}` : `${L('bridgeWhere')}${L('bridgeEmbed')}`;
  const rdlText = en ? `${L('rdlReplace')} ${L('rdlWith')}` : `${L('rdlWith')}${L('rdlReplace')}`;
  const stitchText = en ? `${L('stitch')}, ${L('larger')}` : `${L('stitch')}，${L('larger')}`;
  const featText = k => k === 'bridge' ? bridgeText : k === 'rdl' ? rdlText : k === 'stitch' ? stitchText : L(k);
  const fh = Math.max(...cells.map(([, fs]) => fs.reduce((h, [k]) => h + (k === 'abfHdi' ? 16 : para(0, 0, featText(k), cw - 20, 10, INK_2).height), 0)));
  const chh = 12 + th + 86 + fh + 8;
  const chipsOn = (x, y) => `<rect x="${x + 86}" y="${y}" width="124" height="24" fill="${TEAL_L}" stroke="${TEAL}"/>` + [26, 224].map(d => [0, 1, 2].map(k => `<rect x="${x + d}" y="${y + k * 8}" width="46" height="8" fill="${BLUE_L}" stroke="${BLUE}" stroke-width=".7"/>`).join('')).join('')
    + [[26, 72], [86, 210], [224, 270]].map(([a, b]) => Array.from({ length: Math.floor((b - a - 6) / 10) + 1 }, (_, i) => `<circle cx="${x + a + 4 + i * 10}" cy="${y + 26}" r="1.6" fill="${INK_2}"/>`).join('')).join('');
  const subst = (x, y) => `<rect x="${x + 14}" y="${y}" width="268" height="14" fill="#e2e8f0" stroke="${INK_2}"/>` + Array.from({ length: 12 }, (_, i) => `<circle cx="${x + 26 + i * 22.4}" cy="${y + 18}" r="3.4" fill="#e2e8f0" stroke="${INK_2}"/>`).join('');
  const bumps = (x, y) => Array.from({ length: 10 }, (_, i) => `<circle cx="${x + 34 + i * 25.4}" cy="${y}" r="2.6" fill="#e2e8f0" stroke="${INK_2}" stroke-width=".8"/>`).join('');
  const art = [
    (x, y) => chipsOn(x, y) + `<rect x="${x + 26}" y="${y + 28}" width="244" height="14" fill="${SI}" stroke="${INK_2}"/>` + [60, 110, 160, 210, 250].map(d => `<rect x="${x + d}" y="${y + 28}" width="3" height="14" fill="${COPPER}"/>`).join('')
      + `<path d="M${x + 30} ${y + 31} H${x + 266}" stroke="${COPPER}" stroke-width=".8"/><path d="M${x + 148} ${y + 24} V${y + 46}" stroke="${RED}" stroke-width="1.4" stroke-dasharray="3 2"/>` + bumps(x, y + 45) + subst(x, y + 48),
    (x, y) => chipsOn(x, y) + `<rect x="${x + 26}" y="${y + 28}" width="244" height="14" fill="${AMBER_XL}" stroke="${AMBER}"/>` + [31, 34.5, 38].map(d => `<path d="M${x + 30} ${y + d} H${x + 266}" stroke="${AMBER}" stroke-width=".8"/>`).join('') + bumps(x, y + 45) + subst(x, y + 48),
    (x, y) => chipsOn(x, y) + `<rect x="${x + 26}" y="${y + 28}" width="244" height="14" fill="#f1f5f9" stroke="${MUTED}"/><rect x="${x + 56}" y="${y + 29}" width="46" height="9" fill="${SI}" stroke="${INK_2}"/><rect x="${x + 194}" y="${y + 29}" width="46" height="9" fill="${SI}" stroke="${INK_2}"/>` + bumps(x, y + 45) + subst(x, y + 48),
    (x, y) => chipsOn(x, y) + `<rect x="${x + 26}" y="${y + 28}" width="244" height="12" fill="${SI}" fill-opacity=".6" stroke="${INK_2}" stroke-dasharray="3 2"/>` + t(x + 128, y + 37, L('interposer'), 8.5, INK, 'middle', 700) + bumps(x, y + 43)
      + `<rect x="${x + 14}" y="${y + 46}" width="268" height="8" fill="${AMBER_XL}" stroke="${AMBER}"/><path d="M${x + 14} ${y + 50} h268" stroke="${AMBER}" stroke-width=".5"/><rect x="${x + 14}" y="${y + 54}" width="268" height="10" fill="${BLUE_XL}" stroke="${BLUE}"/>`
      + Array.from({ length: 12 }, (_, i) => `<circle cx="${x + 26 + i * 22.4}" cy="${y + 68}" r="3.4" fill="#e2e8f0" stroke="${INK_2}"/>`).join('')
  ];
  cells.forEach(([name, feats], i) => {
    const x = 16 + (i % 2) * (cw + gx), y = ly + 14 + Math.floor(i / 2) * (chh + 12), ay = y + 12 + th + 4;
    svg += card(x, y, cw, chh) + para(x + cw / 2, y + 20, L(name), cw - 16, 11, INK, 'middle', 700).svg + art[i](x, ay);
    let yy = ay + 88;
    feats.forEach(([k]) => {
      if (k === 'abfHdi') { svg += `<rect x="${x + 70}" y="${yy - 9}" width="12" height="10" fill="${AMBER_XL}" stroke="${AMBER}"/>` + t(x + 86, yy, L('abf'), 10, AMBER, 'start', 700) + `<rect x="${x + 160}" y="${yy - 9}" width="12" height="10" fill="${BLUE_XL}" stroke="${BLUE}"/>` + t(x + 176, yy, L('hdi'), 10, BLUE, 'start', 700); yy += 16; return; }
      const p = para(x + cw / 2, yy, featText(k), cw - 20, 10, k === 'stitch' ? RED : INK_2, 'middle', k === 'stitch' ? 600 : 400); svg += p.svg; yy += p.height;
    });
  });
  return { svg, height: ly + 14 + 2 * chh + 12 + 6 };
}

// ch21 3D 堆疊：上段是接點間距的對數尺（短表三大類，加上長表六條例的範圍）；下段是四種鍵合方向與粒度，保留被取代的對照圖（晶圓對晶圓與晶粒對晶圓）。
// 技術審查修正：TGV 與層間通孔不是晶片之間的接點，畫成空心虛線色條；開放區間用箭頭端；F2F 下層晶粒經 TSV 再接凸塊到基板；W2W 的壞晶粒會配到好晶粒上。
// 2.22.0：長表六條例的結構縮圖（計畫 P073）併入間距尺，每一列左側一張無文字的小圖（70 × 40）。縮圖用色跟著色條：青綠只畫混合鍵合的介面，
// 晶粒中性色、記憶體疊層藍色、基底晶粒與中介層灰色，TSV 與下段面板一樣用銅色。3F 是電晶體層級：外框改虛線並加放大鏡，正面訊號層與背面供電分兩色
function bondingPitch(spec, en, kit) {
  const { L, t, para, breakAt, arrow } = tools(spec, en, kit);
  const y0 = 12, xl = 252, X = v => xl + (Math.log10(v) + 1.5) * 92;
  const den = para(436, y0 + 14, L('denser'), 380, 11, TEAL, 'middle', 700);
  let svg = den.svg + arrow(606, y0 + 18 + den.height - 6, 272, y0 + 18 + den.height - 6, TEAL, 1.6);
  // 六條例的結構縮圖（70 × 40，不放文字）
  const hbi = (x, y, w) => `<rect x="${x}" y="${y}" width="${w}" height="1.6" fill="${TEAL_L}" stroke="${TEAL}" stroke-width=".5"/>`;
  const mem = (x, y, w, n) => Array.from({ length: n }, (_, i) => `<rect x="${x}" y="${y + i * 3.9}" width="${w}" height="2.9" fill="${BLUE_L}" stroke="${BLUE}" stroke-width=".5"/>`).join('');
  const bump = (x, y, xs, r = 1.5) => xs.map(d => `<circle cx="${x + d}" cy="${y}" r="${r}" fill="#e2e8f0" stroke="${INK_2}" stroke-width=".6"/>`).join('');
  const thumbs = {
    // 3A：兩顆晶粒以混合鍵合直接接合，介面上是銅對銅接點
    c3a: (x, y) => `<rect x="${x + 5}" y="${y + 5}" width="60" height="14" fill="${DIE_C}" stroke="${INK_2}"/><rect x="${x + 5}" y="${y + 20.6}" width="60" height="14" fill="${DIE_C}" stroke="${INK_2}"/>` + hbi(x + 5, y + 19, 60) + [12, 24, 36, 48, 60].map(d => `<rect x="${x + d - 2}" y="${y + 16}" width="4" height="8" fill="${COPPER}" stroke="${RED}" stroke-width=".4"/>`).join(''),
    // 3B：上層晶粒經微凸塊接到有 TSV 的下層晶粒
    c3b: (x, y) => `<rect x="${x + 13}" y="${y + 4}" width="44" height="11" fill="${DIE_C}" stroke="${INK_2}"/>` + bump(x, y + 18.5, [18, 28, 38, 48, 58].map(d => d - 3), 2.4) + `<rect x="${x + 5}" y="${y + 22}" width="60" height="14" fill="${SI}" stroke="${INK_2}"/>` + [16, 35, 54].map(d => `<rect x="${x + d}" y="${y + 22}" width="2.5" height="14" fill="${COPPER}"/>`).join(''),
    // 3C：八層記憶體晶粒疊在灰色的基底晶粒上，層間留縫；最上層沒有 TSV
    c3c: (x, y) => mem(x + 12, y + 2, 46, 8) + `<rect x="${x + 8}" y="${y + 33.5}" width="54" height="5" fill="${SI}" stroke="${INK_2}"/><path d="M${x + 24} ${y + 5.9} V${y + 33.5} M${x + 46} ${y + 5.9} V${y + 33.5}" stroke="${COPPER}" stroke-width="1.4"/>`,
    // 3D：左邊兩顆晶粒垂直混合鍵合，右邊記憶體疊層，兩者以微凸塊並排接到中介層
    c3d: (x, y) => `<rect x="${x + 2}" y="${y + 32}" width="66" height="5" fill="${SI}" stroke="${INK_2}"/><rect x="${x + 6}" y="${y + 9}" width="26" height="8" fill="${DIE_C}" stroke="${INK_2}"/>` + hbi(x + 6, y + 17, 26) + `<rect x="${x + 6}" y="${y + 18.6}" width="26" height="10.4" fill="${DIE_C}" stroke="${INK_2}"/>`
      + mem(x + 40, y + 10, 24, 4) + `<rect x="${x + 38}" y="${y + 25.6}" width="28" height="3.4" fill="${SI}" stroke="${INK_2}" stroke-width=".6"/>` + bump(x, y + 30.5, [10, 19, 28, 43, 52, 61], 1.4),
    // 3E：左邊光電共封裝（電子晶片混合鍵合在光子晶片上），右邊玻璃核心基板與玻璃通孔；兩者是不同的條目，中間以細虛線分開
    c3e: (x, y) => `<rect x="${x + 3}" y="${y + 22}" width="30" height="10" fill="#ede9fe" stroke="#6d28d9"/><rect x="${x + 9}" y="${y + 12.4}" width="18" height="8" fill="${DIE_C}" stroke="${INK_2}"/>` + hbi(x + 9, y + 20.4, 18)
      + `<path d="M${x + 36} ${y + 5} V${y + 35}" stroke="${LINE}" stroke-dasharray="2 2"/><rect x="${x + 39}" y="${y + 21}" width="28" height="8" fill="#f1f5f9" stroke="${MUTED}"/><path d="M${x + 41} ${y + 27} l4 -4 M${x + 59} ${y + 27} l4 -4" stroke="#ffffff" stroke-width="1.2"/>`
      + [46, 53, 60].map(d => `<path d="M${x + d} ${y + 21} V${y + 29}" stroke="${COPPER}" stroke-width="1.4" stroke-dasharray="1.6 1"/>`).join('') + `<rect x="${x + 45}" y="${y + 14}" width="16" height="6" fill="${DIE_C}" stroke="${INK_2}"/>`,
    // 3F：電晶體層級的兩層元件與穿過兩層的閘極；正面是訊號層（琥珀色），背面是供電（紅色）；右上的放大鏡表示比例與其他格不同
    c3f: (x, y) => `<rect x="${x + 12}" y="${y + 8}" width="38" height="4" fill="${AMBER_L}" stroke="${AMBER}" stroke-width=".6"/><rect x="${x + 12}" y="${y + 13}" width="38" height="7" fill="#e2e8f0" stroke="${INK_2}"/><rect x="${x + 12}" y="${y + 21}" width="38" height="7" fill="#e2e8f0" stroke="${INK_2}"/><rect x="${x + 29}" y="${y + 12}" width="4" height="17" fill="${METAL_GATE}"/><rect x="${x + 8}" y="${y + 30}" width="46" height="3.5" fill="${RED}"/>`
      + `<circle cx="${x + 60}" cy="${y + 9}" r="3.6" fill="none" stroke="${MUTED}" stroke-width="1.2"/><path d="M${x + 62.6} ${y + 11.6} L${x + 66} ${y + 15}" stroke="${MUTED}" stroke-width="1.6" stroke-linecap="round"/>`
  };
  const yt = y0 + 24 + den.height + 10;
  const ticks = [[0.1, 't100nm'], [1, 't1'], [10, 't10'], [100, 't100']];
  svg += ticks.map(([v, k]) => t(X(v), yt, L(k), 9.5, MUTED, 'middle', 600)).join('');
  const C = { hb: [TEAL_L, TEAL], mb: [COPPER, RED], fc: [SOLDER_D, INK_2] };
  const barSvg = (v1, v2, y, [f, s], { hollow, openL, openR } = {}) => {
    const x1 = openL ? X(v1) - 0 : X(v1), x2 = X(v2);
    let o = `<rect x="${x1}" y="${y - 5}" width="${Math.max(3, x2 - x1)}" height="10" rx="2" fill="${hollow ? '#ffffff' : f}" stroke="${s}" stroke-width="${hollow ? 1.4 : 1}"${hollow ? ' stroke-dasharray="3 2"' : ''}/>`;
    if (openL) o += `<path d="M${x1 - 1} ${y - 5} L${x1 - 9} ${y} L${x1 - 1} ${y + 5}" fill="${hollow ? '#ffffff' : f}" stroke="${s}"/>`;
    if (openR) o += `<path d="M${x2 + 1} ${y - 5} L${x2 + 9} ${y} L${x2 + 1} ${y + 5}" fill="${f}" stroke="${s}"/>`;
    return o;
  };
  const val = (text, v1, v2, y) => {
    const w = [...text].reduce((s, ch) => s + (/[\u2E80-\u9FFF\uFF00-\uFFEF]/.test(ch) ? 1.02 : 0.56), 0) * 9.5;
    const cx = Math.min(622 - w / 2, Math.max(xl + w / 2, (X(v1) + X(v2)) / 2));
    return `<text x="${cx}" y="${y - 8}" text-anchor="middle" fill="${INK_2}" font-size="9.5" stroke="#ffffff" stroke-width="3" stroke-linejoin="round" paint-order="stroke">${kit.esc(text)}</text>`;
  };
  // 短表三大類
  let y = yt + 20;
  const rows = [
    { name: `${L('fc')} · ${L('fcPitch')}`, bold: true, bars: [[100, 270, C.fc, {}, null, { openR: true }]] },
    { name: `${L('mb')} · ${L('mbPitch')}`, bold: true, bars: [[10, 100, C.mb, {}, null]] },
    { name: `${L('hb')} · ${L('hbPitch')}`, bold: true, bars: [[3, 10, C.hb, {}, null, { openL: true }]] },
    'sep',
    { name: L('c3a'), thumb: 'c3a', bars: [[1, 10, C.hb, {}, 'v3a', { openL: true }]] },
    { name: L('c3b'), thumb: 'c3b', brk: '與 TSV', bars: [[10, 55, C.mb, {}, 'v3b']] },
    { name: L('c3c'), thumb: 'c3c', bars: [[15, 55, C.mb, {}, 'v3c1'], [3, 10, C.hb, {}, 'v3c2', { openL: true }]] },
    { name: L('c3d'), thumb: 'c3d', bars: [[1, 9, C.hb, {}, 'v3d1', { openL: true }], [25, 40, C.mb, {}, 'v3d2']] },
    { name: L('c3e'), thumb: 'c3e', brk: '與玻璃', bars: [[3, 10, C.hb, {}, 'v3e1', { openL: true }], [40, 100, C.mb, {}, 'v3e2', { hollow: true }]] },
    { name: L('c3f'), thumb: 'c3f', brk: '與雙面', bars: [[0.045, 0.1, C.hb, {}, 'v3f', { hollow: true, openL: true }]] }
  ];
  const gridTop = yt + 6;
  let body = '';
  for (const row of rows) {
    if (row === 'sep') { body += `<path d="M16 ${y - 6} H624" stroke="${LINE}"/>`; y += 8; continue; }
    const nx = row.thumb ? 94 : 16, nw = row.thumb ? 150 : 226;
    const p = row.brk ? breakAt(nx, y + 4, row.name, row.brk, nw, 10, INK, 'start', 600) : para(nx, y + 4, row.name, nw, 10, INK, 'start', row.bold ? 700 : 600);
    const step = row.bars.some(b => b[4]) ? 26 : 16;
    const bh = row.bars.length * step;
    const rh = Math.max(p.height + 4, bh + 2, row.thumb ? 44 : 0);
    let by = y + (rh - bh) / 2 + (step === 26 ? 16 : 6);
    if (row.thumb) { const ty = y - 6 + (rh - 40) / 2; body += `<rect x="16" y="${ty}" width="70" height="40" rx="3" fill="#ffffff" stroke="${row.thumb === 'c3f' ? INK_2 : LINE}"${row.thumb === 'c3f' ? ' stroke-dasharray="3 2"' : ''}/>` + thumbs[row.thumb](16, ty); }
    body += p.svg;
    for (const [v1, v2, col, , k, opt] of row.bars) { body += barSvg(v1, v2, by, col, opt || {}) + (k ? val(L(k), v1, v2, by) : ''); by += step; }
    y += rh + 8;
  }
  svg += ticks.map(([v]) => `<path d="M${X(v)} ${gridTop} V${y - 6}" stroke="${LINE}" stroke-dasharray="3 3"/>`).join('') + body;
  // 下段：鍵合方向與粒度
  const y2 = y + 10, pw = 146, pg = (608 - 4 * pw) / 3;
  svg += `<path d="M16 ${y2 - 10} H624" stroke="${LINE}"/>`;
  const panels = [['f2f', ['shortest']], ['f2b', ['viaTsv']], ['w2w', ['w2wHow', 'throughput', 'same', 'noScreen']], ['d2w', ['kgd', 'carrier', 'mix', 'keepYield']]];
  const th = Math.max(...panels.map(([k]) => para(0, 0, L(k), pw - 12, 10.5, INK, 'middle', 700).height));
  const fh = Math.max(...panels.map(([, ks]) => ks.reduce((h, k) => h + para(0, 0, L(k), pw - 14, 10, INK_2).height + 2, 0)));
  const ph = 10 + th + 88 + fh + 6;
  const die = (x, y, w, h, metal) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${DIE_C}" stroke="${INK_2}"/>` + (metal === 'top' ? `<rect x="${x}" y="${y}" width="${w}" height="5" fill="${AMBER_L}" stroke="${AMBER}" stroke-width=".6"/>` : metal === 'bottom' ? `<rect x="${x}" y="${y + h - 5}" width="${w}" height="5" fill="${AMBER_L}" stroke="${AMBER}" stroke-width=".6"/>` : '');
  const tsvs = (x, y, h, xs) => xs.map(d => `<rect x="${x + d}" y="${y}" width="3" height="${h}" fill="${COPPER}" stroke="${RED}" stroke-width=".4"/>`).join('');
  const sub = (x, y) => `<rect x="${x + 8}" y="${y}" width="130" height="10" fill="${SI}" stroke="${INK_2}"/>`;
  const balls = (x, y) => [28, 50, 72, 94, 116].map(d => `<circle cx="${x + d}" cy="${y}" r="3" fill="#e2e8f0" stroke="${INK_2}"/>`).join('');
  const PATH = '#ea580c';
  const art = [
    // F2F：兩顆晶粒的金屬層面對面；下層晶粒經 TSV、凸塊到基板
    (x, a) => die(x + 20, a + 8, 106, 24, 'bottom') + die(x + 20, a + 32, 106, 26, 'top') + tsvs(x + 20, a + 37, 21, [22, 50, 78]) + balls(x, a + 62) + sub(x, a + 66)
      + `<path d="M${x + 60} ${a + 37} H${x + 71.5} V${a + 70}" fill="none" stroke="${MUTED}" stroke-width="1.4"/><path d="M${x + 60} ${a + 26} V${a + 37}" fill="none" stroke="${PATH}" stroke-width="2.6" stroke-opacity=".85"/>`,
    // F2B：上層晶粒正面朝下貼在減薄的下層晶粒背面，經下層晶粒內部的 TSV 導通；虛線表示可再往上疊
    (x, a) => `<rect x="${x + 20}" y="${a + 2}" width="106" height="14" fill="none" stroke="${MUTED}" stroke-dasharray="3 2"/>` + die(x + 20, a + 18, 106, 20, 'bottom') + die(x + 20, a + 40, 106, 18, 'bottom') + tsvs(x + 20, a + 40, 13, [22, 50, 78]) + balls(x, a + 62) + sub(x, a + 66)
      + `<path d="M${x + 71.5} ${a + 55} V${a + 70}" fill="none" stroke="${MUTED}" stroke-width="1.4"/><path d="M${x + 60} ${a + 34} V${a + 41} H${x + 71.5} V${a + 55}" fill="none" stroke="${PATH}" stroke-width="2.6" stroke-opacity=".85"/>`,
    // W2W：兩片整片對準後一起切割；上下的壞晶粒（打叉）會配到好晶粒上，整組浪費
    (x, a) => [0, 1].map(k => `<rect x="${x + 8}" y="${a + 8 + k * 14}" width="130" height="12" fill="${DIE_C}" stroke="${INK_2}"/>` + [1, 2, 3, 4].map(i => `<path d="M${x + 8 + i * 26} ${a + 8 + k * 14} v12" stroke="${INK_2}"/>`).join('')).join('')
      + xmark(x + 8 + 26 + 13, a + 14, 3.5) + xmark(x + 8 + 78 + 13, a + 28, 3.5) + arrow(x + 73, a + 38, x + 73, a + 48, INK_2, 1.3)
      + [0, 1, 2, 3, 4].map(i => { const bad = i === 1 || i === 3, bx = x + 10 + i * 26; return `<rect x="${bx}" y="${a + 52}" width="22" height="8" fill="${DIE_C}" stroke="${bad ? RED : INK_2}" stroke-width="${bad ? 1.6 : 1}"/><rect x="${bx}" y="${a + 60}" width="22" height="8" fill="${DIE_C}" stroke="${bad ? RED : INK_2}" stroke-width="${bad ? 1.6 : 1}"/>`; }).join(''),
    // D2W：已知良好晶粒逐顆貼到底層晶圓上，上層晶粒可以比底層小；壞晶粒不疊上去
    (x, a) => `<rect x="${x + 8}" y="${a + 52}" width="130" height="12" fill="${DIE_C}" stroke="${INK_2}"/>` + [1, 2, 3, 4].map(i => `<path d="M${x + 8 + i * 26} ${a + 52} v12" stroke="${INK_2}"/>`).join('')
      + [0, 1, 2].map(i => `<rect x="${x + 13 + i * 26}" y="${a + 44}" width="16" height="8" fill="${TEAL_L}" stroke="${TEAL}"/>`).join('')
      + `<rect x="${x + 91}" y="${a + 22}" width="16" height="8" fill="${TEAL_L}" stroke="${TEAL}"/>` + tick(x + 99.5, a + 15, 0.7) + arrow(x + 99, a + 32, x + 99, a + 42, TEAL, 1.3)
      + `<rect x="${x + 118}" y="${a + 10}" width="16" height="8" fill="#fee2e2" stroke="${RED}"/>` + xmark(x + 126, a + 4, 3)
  ];
  panels.forEach(([name, ks], i) => {
    const x = 16 + i * (pw + pg), a = y2 + 12 + th + 2;
    svg += card(x, y2, pw, ph) + para(x + pw / 2, y2 + 18, L(name), pw - 12, 10.5, INK, 'middle', 700).svg + art[i](x, a);
    let yy = a + 92;
    ks.forEach((k, j) => { const p = k === 'keepYield' ? breakAt(x + pw / 2, yy, L(k), '以保全', pw - 14, 10, INK_2, 'middle', 400) : para(x + pw / 2, yy, L(k), pw - 14, 10, j === 0 && i < 2 ? '#9a3412' : INK_2, 'middle', j === 0 && i < 2 ? 700 : 400); svg += p.svg; yy += p.height + 2; });
  });
  return { svg, height: y2 + ph + 8 };
}

// ch21 扇出型封裝：A 晶粒接點朝上排在承載板上 → B 封膠填滿晶粒之間與四周、和晶粒上表面齊平，成為重組晶圓 →
// C 在上表面做重佈線層，導線從晶粒接點延伸到晶粒外框之外 → D 俯視：接點從晶粒往外扇出。不畫翻面、移除承載板、研磨與切割（技術審查修正）
function fanOutSteps(spec, en, kit) {
  const { L, t, para, breakAt, arrow, mark } = tools(spec, en, kit);
  let svg = para(16, 26, L('noSub'), 600, 12.5, INK, 'start', 800).svg;
  const cw = 143, gap = 12, y0 = 44, keys = [['A', 'aT'], ['B', 'bT'], ['C', 'cT'], ['D', 'dT']];
  const CUT = { aT: '一片', bT: '包成', cT: '重佈線層', dT: '往外' };
  const th = Math.max(...keys.map(([, k]) => breakAt(0, 0, L(k), CUT[k] || [], cw - 36, 10.5, INK, 'start', 700).height));
  const ay = y0 + 24 + th + 10;
  const die = (x, y) => `<rect x="${x}" y="${y}" width="34" height="16" fill="${TEAL_L}" stroke="${TEAL}"/>` + [5, 13, 21, 29].map(d => `<rect x="${x + d - 2}" y="${y - 2}" width="4" height="2" fill="${AMBER}"/>`).join('');
  const side = (x, step) => {
    const cx = x + cw / 2, base = ay + 40;
    let o = `<rect x="${x + 12}" y="${base}" width="${cw - 24}" height="9" fill="#cbd5e1" stroke="${INK_2}"/>`;
    if (step >= 1) o += `<rect x="${x + 12}" y="${base - 16}" width="${cw - 24}" height="16" fill="${MOLD}" stroke="${INK_2}"/>`;
    o += die(cx - 44, base - 16) + die(cx + 10, base - 16);
    if (step >= 2) {
      o += `<rect x="${x + 12}" y="${base - 26}" width="${cw - 24}" height="8" fill="${AMBER_XL}" stroke="${AMBER}" stroke-width=".8"/>`
        + [[cx - 39, cx - 58], [cx - 15, cx - 5], [cx + 15, cx + 5], [cx + 39, cx + 58]].map(([a, bb]) => `<path d="M${a} ${base - 18} V${base - 22} H${bb} V${base - 26}" fill="none" stroke="${AMBER}" stroke-width="1.2"/><circle cx="${bb}" cy="${base - 28}" r="2.6" fill="#ffffff" stroke="${AMBER}" stroke-width="1.2"/>`).join('');
    }
    return o;
  };
  keys.forEach(([letter, k], i) => {
    const x = 16 + i * (cw + gap);
    svg += card(x, y0, cw, 0, '#ffffff', LINE).replace('height="0"', 'height="__H__"') + mark(x + 14, y0 + 16, letter) + breakAt(x + 28, y0 + 20, L(k), CUT[k] || [], cw - 36, 10.5, INK, 'start', 700).svg;
    if (i < 3) svg += side(x, i) + arrow(x + cw + 1, ay + 30, x + cw + gap - 1, ay + 30, TEAL, 2);
  });
  // A：承載板；B：封膠、重組晶圓（小俯視）；C：重佈線層
  const xA = 16, xB = 16 + cw + gap, xD = 16 + 3 * (cw + gap);
  let yl = ay + 70;
  svg += t(xA + cw / 2, yl, L('carrier'), 10, INK_2, 'middle', 700);
  svg += t(xB + 14, yl, L('mold'), 10, INK_2, 'start', 700);
  const rcx = xB + cw - 26, rcy = yl + 6;
  svg += `<circle cx="${rcx}" cy="${rcy}" r="14" fill="${MOLD}" stroke="${INK_2}"/>` + [[-7, -7], [2, -7], [-7, 2], [2, 2]].map(([dx, dy]) => `<rect x="${rcx + dx}" y="${rcy + dy}" width="5" height="5" fill="${TEAL_L}" stroke="${TEAL}" stroke-width=".5"/>`).join('');
  const rp = para(xB + 14, yl + 16, L('recon'), cw - 50, 10, TEAL, 'start', 700);
  svg += rp.svg;
  // D：俯視，虛線是晶粒外框，接點由框內扇出到框外一圈
  const dcx = xD + cw / 2, dcy = ay + 30, half = 20;
  svg += `<rect x="${dcx - half}" y="${dcy - half}" width="${half * 2}" height="${half * 2}" fill="${TEAL_XL}" stroke="${TEAL}" stroke-dasharray="3 2"/>`;
  const inner = [-10, 0, 10].flatMap(a => [-10, 0, 10].map(b => [a, b])).filter(([a, b]) => a || b);
  svg += inner.map(([a, b]) => { const ang = Math.atan2(b, a), ox = dcx + Math.cos(ang) * 40, oy = dcy + Math.sin(ang) * 36;
    return `<path d="M${dcx + a} ${dcy + b} L${ox.toFixed(1)} ${oy.toFixed(1)}" stroke="${AMBER}" stroke-width="1.1"/><circle cx="${dcx + a}" cy="${dcy + b}" r="1.8" fill="${AMBER}"/><circle cx="${ox.toFixed(1)}" cy="${oy.toFixed(1)}" r="3" fill="#ffffff" stroke="${AMBER}" stroke-width="1.2"/>`; }).join('');
  const d2 = para(dcx, ay + 86, L('dT2'), cw - 16, 10, AMBER, 'middle', 700);
  svg += d2.svg;
  const cellH = Math.max(yl + 16 + rp.height, ay + 86 + d2.height) - y0 - 2;
  svg = svg.split('__H__').join(String(cellH));
  const yf = y0 + cellH + 22;
  const ft = para(16, yf, en ? `${L('thin')}, ${L('phones')}` : `${L('thin')}，${L('phones')}`, 600, 10.5, INK_2, 'start');
  svg += ft.svg;
  return { svg, height: yf + ft.height + 4 };
}

// ch21 小晶片：上左一個先進封裝放了八顆小晶片，每顆 99%，相鄰之間的連接帶只標一次標準介面；上右另外畫一列八個方塊用 × 串起來，
// 和封裝分開，得到大約 92%。中段：一顆壞了整個封裝報廢，對照封裝前測過的已知良好晶粒；下方三欄沿用被取代的介面對照圖（技術審查修正）
function chipletYield(spec, en, kit) {
  const { L, t, para, breakAt, arrow } = tools(spec, en, kit);
  let svg = para(16, 26, L('eight'), 290, 12, INK, 'start', 800).svg;
  const sx = 24, sy = 44, cwd = 54, chh = 42, gx = 10, gy = 14;
  svg += `<rect x="${sx}" y="${sy}" width="${4 * cwd + 3 * gx + 24}" height="${2 * chh + gy + 24}" rx="6" fill="${SI}" stroke="${INK_2}"/>`;
  for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
    const x = sx + 12 + c * (cwd + gx), y = sy + 12 + r * (chh + gy);
    if (c < 3) svg += `<rect x="${x + cwd}" y="${y + chh / 2 - 4}" width="${gx}" height="8" fill="${BLUE_L}" stroke="${BLUE}" stroke-width=".8"/>`;
    if (r === 0) svg += `<rect x="${x + cwd / 2 - 4}" y="${y + chh}" width="8" height="${gy}" fill="${BLUE_L}" stroke="${BLUE}" stroke-width=".8"/>`;
    svg += `<rect x="${x}" y="${y}" width="${cwd}" height="${chh}" rx="3" fill="${TEAL_L}" stroke="${TEAL}"/>` + t(x + cwd / 2, y + chh / 2 + 5, L('y99'), 12, TEAL_D, 'middle', 800);
  }
  const pb = sy + 2 * chh + gy + 24;
  const lx = sx + 12 + cwd + gx / 2;
  svg += `<path d="M${lx} ${sy + 12 + chh + gy + chh / 2 + 4} V${pb + 14}" stroke="${MUTED}" stroke-dasharray="2 2"/>` + t(lx - 4, pb + 28, L('std'), 10.5, BLUE, 'start', 700);
  // 上右：良率會相乘
  const rx = 330;
  svg += t(rx, 62, L('multiply'), 12.5, INK, 'start', 800);
  for (let k = 0; k < 8; k++) {
    const x = rx + k * 36;
    svg += `<rect x="${x}" y="78" width="24" height="24" rx="3" fill="${TEAL_L}" stroke="${TEAL}"/>` + (k < 7 ? `<path d="M${x + 27.5} ${86.5} l7 7 M${x + 34.5} ${86.5} l-7 7" stroke="${INK_2}" stroke-width="1.4"/>` : '');
  }
  svg += arrow(rx + 140, 108, rx + 140, 126, MUTED, 1.4);
  const chH = para(0, 0, L('chance'), 136, 10.5).height, kh = Math.max(48, chH + 28);
  const ch1 = para(rx + 150, 130 + kh / 2 - chH / 2 + 10, L('chance'), 136, 10.5, INK_2, 'start', 600);
  svg += card(rx, 130, 294, kh, AMBER_XL, AMBER) + t(rx + 14, 130 + kh / 2 + 7, L('v92'), 20, RED, 'start', 800) + ch1.svg;
  // 中段：一顆壞了整個封裝報廢；封裝前測過的已知良好晶粒
  const y1 = pb + 44;
  let mid = '';
  const mini = (x, y, badIdx) => { let o = `<rect x="${x}" y="${y}" width="96" height="44" rx="4" fill="${SI}" stroke="${INK_2}"${badIdx >= 0 ? ' opacity=".55"' : ''}/>`;
    for (let k = 0; k < 8; k++) { const xx = x + 6 + (k % 4) * 22, yy = y + 6 + Math.floor(k / 4) * 18; o += `<rect x="${xx}" y="${yy}" width="18" height="14" rx="2" fill="${k === badIdx ? BAD : TEAL_L}" stroke="${k === badIdx ? BAD_S : TEAL}"${badIdx >= 0 && k !== badIdx ? ' opacity=".55"' : ''}/>`; }
    return o; };
  const sc = breakAt(130, y1 + 20, en ? `${L('scrap1')}, ${L('scrap2')}` : `${L('scrap1')}${L('scrap2')}`, '其他', 176, 10.5, RED, 'start', 700);
  const kg = para(446, y1 + 30, L('kgd'), 170, 11, TEAL, 'start', 800);
  const mh = Math.max(sc.height + 22, 64);
  mid += card(16, y1, 300, mh, '#fff1f2', RED) + mini(26, y1 + (mh - 44) / 2, 5) + xmark(26 + 6 + 22 + 9, y1 + (mh - 44) / 2 + 6 + 18 + 7, 4.5, RED) + sc.svg;
  mid += card(324, y1, 300, mh, TEAL_XL, TEAL) + `<rect x="${340}" y="${y1 + mh / 2 - 12}" width="32" height="24" rx="3" fill="${TEAL_L}" stroke="${TEAL}"/>` + tick(356, y1 + mh / 2, 1.1) + arrow(380, y1 + mh / 2, 432, y1 + mh / 2, TEAL, 1.4) + kg.svg;
  svg += mid;
  // 下方：三類互連介面（沿用被取代的對照圖）
  const y2 = y1 + mh + 16, cw = 196;
  const cols = [['t0', ['i0a', 'i0b', 'i0c']], ['t1', ['i1a', 'i1b']], ['t2', ['i2a', 'i2b']]];
  const blocks = cols.map(([tk, items], i) => {
    const x = 16 + i * (cw + 10);
    const tp = para(x + 12, y2 + 22, L(tk), cw - 24, 11.5, BLUE, 'start', 800);
    let o = tp.svg, yy = y2 + 28 + tp.height;
    for (const k of items) { const p = para(x + 22, yy, L(k), cw - 30, 10, INK_2, 'start'); o += `<circle cx="${x + 14}" cy="${yy - 3.5}" r="2.2" fill="${BLUE}"/>` + p.svg; yy += p.height + 6; }
    return { o, h: yy - y2 };
  });
  const bh = Math.max(...blocks.map(b => b.h)) + 2;
  blocks.forEach((b, i) => { svg += card(16 + i * (cw + 10), y2, cw, bh, '#ffffff', LINE) + b.o; });
  return { svg, height: y2 + bh + 8 };
}

// ch21 現場異常徵兆：上半照搬被取代的分支方框圖，第一列哭笑臉翹曲反轉展開成兩格側視。室溫只畫封裝（中央拱起的哭臉，錫球同尺寸）；
// 迴焊高溫時邊緣翹起成笑臉，下方是平的電路板：中央兩顆錫球被壓扁連在一起，四角的錫球和焊墊之間留空隙（技術審查修正）
function warpFlip(spec, en, kit) {
  const { L, t, para, arrow, mark } = tools(spec, en, kit);
  const tree = treeRows(L, para, arrow, mark, 12, 'root', [['b0', 'l0'], ['b1', 'l1'], ['b2', 'l2']], [0]);
  const py = tree.bottom + 22;
  let svg = tree.svg, band = mark(32, py + 18, 'A') + para(48, py + 22, L('b0'), 220, 11, AMBER, 'start', 800).svg;
  const cw = 280, xa = 28, xb = 332, top = py + 30;
  const ta = para(xa + cw / 2, top + 20, L('cry'), cw - 20, 11.5, INK, 'middle', 800), tb = para(xb + cw / 2, top + 20, L('smile'), cw - 20, 11.5, INK, 'middle', 800);
  band += ta.svg + tb.svg + t(320, py + 18, L('inv'), 10, RED, 'middle', 700) + arrow(xa + cw - 30, py + 26, xb + 30, py + 26, RED, 1.6);
  const half = 104, amp = 12, nb = 9;
  const curve = (cx, base, sign) => x => base - sign * amp * (1 - ((x - cx) / half) ** 2);
  // A：室溫，中央拱起（只畫封裝）
  const ca = xa + cw / 2, baseA = top + 92, fa = curve(ca, baseA, 1);
  const band2 = (f, cx, th) => { const xs = Array.from({ length: 21 }, (_, k) => cx - half + k * half / 10); return `<path d="M${xs.map(x => `${x.toFixed(1)} ${f(x).toFixed(1)}`).join(' L')} L${xs.slice().reverse().map(x => `${x.toFixed(1)} ${(f(x) + th).toFixed(1)}`).join(' L')} Z" fill="${SI}" stroke="${INK_2}"/>`; };
  const dieOn = (f, cx) => { const xs = Array.from({ length: 11 }, (_, k) => cx - 44 + k * 8.8); return `<path d="M${xs.map(x => `${x.toFixed(1)} ${(f(x) - 18).toFixed(1)}`).join(' L')} L${xs.slice().reverse().map(x => `${x.toFixed(1)} ${f(x).toFixed(1)}`).join(' L')} Z" fill="${TEAL_L}" stroke="${TEAL}"/>`; };
  band += band2(fa, ca, 10) + dieOn(fa, ca);
  for (let k = 0; k < nb; k++) { const x = ca - 92 + k * 23; band += `<circle cx="${x}" cy="${(fa(x) + 16).toFixed(1)}" r="6" fill="${SOLDER_D}" stroke="${INK_2}"/>`; }
  const aT = para(ca, baseA + 46, L('aT'), cw - 30, 10.5, INK_2);
  band += aT.svg;
  // B：迴焊高溫，邊緣翹起；平的電路板在下
  const cb = xb + cw / 2, boardY = top + 112, gapC = 8, fb = x => boardY - gapC - 10 - amp * 1.6 * ((x - cb) / half) ** 2;
  band += t(cb, top + 38, L('reflow'), 10, RED, 'middle', 700);
  band += `<rect x="${cb - 128}" y="${boardY}" width="256" height="12" fill="${BOARD}" stroke="${GREEN}"/>` + band2(fb, cb, 10) + dieOn(fb, cb);
  for (let k = 0; k < nb; k++) {
    const x = cb - 92 + k * 23, yTop = fb(x) + 10, center = k === 4 || k === 5, corner = k === 0 || k === nb - 1;
    band += `<rect x="${x - 6}" y="${boardY - 2}" width="12" height="2" fill="${AL}" stroke="${INK_2}" stroke-width=".5"/>`;
    if (center) continue;
    const h = boardY - 2 - yTop;
    band += corner ? `<circle cx="${x}" cy="${(yTop + 6).toFixed(1)}" r="6" fill="${SOLDER_D}" stroke="${INK_2}"/>` : `<ellipse cx="${x}" cy="${(yTop + h / 2).toFixed(1)}" rx="${(6 * Math.sqrt(12 / Math.max(h, 6))).toFixed(1)}" ry="${(h / 2).toFixed(1)}" fill="${SOLDER_D}" stroke="${INK_2}"/>`;
  }
  // 中央兩顆被壓扁、連成一塊
  const x4 = cb - 92 + 4 * 23, x5 = x4 + 23, yc = fb(x4) + 10;
  band += `<rect x="${x4 - 10}" y="${yc.toFixed(1)}" width="${x5 - x4 + 20}" height="${(boardY - 2 - yc).toFixed(1)}" rx="4" fill="${SOLDER_D}" stroke="${RED}" stroke-width="1.4"/>`;
  const xl = cb - 92, gapTop = fb(xl) + 10 + 12;
  band += `<path d="M${xl - 9} ${gapTop.toFixed(1)} V${boardY - 3}" stroke="${RED}" stroke-width="1.2"/><path d="M${xl - 12} ${gapTop.toFixed(1)} h6 M${xl - 12} ${boardY - 3} h6" stroke="${RED}" stroke-width="1.2"/>`;
  const br = para(cb + 34, boardY + 32, L('bridge'), 120, 10, RED, 'start', 700), nw = para(xb + 12, boardY + 32, L('nwo'), 112, 10, RED, 'start', 700);
  band += `<path d="M${(x4 + x5) / 2} ${boardY + 12} L${cb + 40} ${boardY + 22}" stroke="${RED}" stroke-dasharray="2 2"/><path d="M${xl - 9} ${boardY + 12} L${xb + 22} ${boardY + 22}" stroke="${RED}" stroke-dasharray="2 2"/>` + br.svg + nw.svg;
  // 補強環：載板四邊的小俯視
  const sy0 = boardY + 34 + Math.max(br.height, nw.height);
  band += `<rect x="${cb + 56}" y="${sy0}" width="40" height="30" rx="2" fill="${SI}" stroke="${INK_2}"/><rect x="${cb + 59}" y="${sy0 + 3}" width="34" height="24" fill="none" stroke="${INK}" stroke-width="3"/><rect x="${cb + 68}" y="${sy0 + 9}" width="16" height="12" fill="${TEAL_L}" stroke="${TEAL}" stroke-width=".7"/>`;
  const st = para(cb + 54, sy0 + 19, L('stiff'), 130, 10, INK, 'end', 700);
  band += st.svg;
  const bottom = Math.max(sy0 + 34, baseA + 46 + aT.height) + 10;
  band += `<rect x="${xa}" y="${top + 2}" width="${cw}" height="${bottom - top - 12}" rx="6" fill="none" stroke="${LINE}"/><rect x="${xb}" y="${top + 2}" width="${cw}" height="${bottom - top - 12}" rx="6" fill="none" stroke="${LINE}"/>`;
  svg += card(16, py, 608, bottom - py, '#ffffff', AMBER) + band;
  return { svg, height: bottom + 12 };
}

export const PICTORIALS = { splitChip, interposerTypes, bondingPitch, fanOutSteps, chipletYield, warpFlip };
export { splitChip, interposerTypes, bondingPitch, fanOutSteps, chipletYield, warpFlip };
