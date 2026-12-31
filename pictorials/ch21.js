// ch21 的段落實物示意圖繪製函式；共用配色與工具在 pictorials/shared.js。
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
  GREEN,
  METAL_GATE,
  DIE_C,
  SOLDER_D,
  card,
  tick,
  xmark,
  BAD_S,
  MOLD
} from './shared.js';
import { SLATE, WARM, box, shape, dot, oval, line, go, bad, good, balls, axes, plot, heat } from './scenes.js';

// ch21 為什麼需要先進封裝：曝光範圍（虛線框依正文 26 × 33 的長寬比）限制晶粒大小。左邊兩格是同一塊面積、同樣的缺陷位置：
// 做成一顆大晶粒，整顆都壞；切成小晶粒，只有被打中的那幾顆壞掉，其餘是好的（4.7.0）。好的小晶片各用最適合的製程，再用先進封裝整合
function splitChip(spec, en, kit) {
  const { L, t, para, breakAt, arrow } = tools(spec, en, kit);
  const y0 = 12, w = 104, h = w * 33 / 26, xs = [14, 134];
  const ret = para(126, y0 + 16, L('reticle'), 226, 11, INK, 'middle', 700);
  const yb = y0 + 16 + ret.height + 2, nx = 4, ny = 5, iw = w - 8, ih = h - 8;
  const hits = [[14, 18], [62, 12], [34, 42], [78, 56], [18, 80], [64, 88], [42, 118]];
  let svg = ret.svg + xs.map(x => `<rect x="${x}" y="${yb}" width="${w}" height="${h}" fill="#ffffff" stroke="${INK_2}" stroke-dasharray="5 3"/>`).join('') + box('hot', xs[0] + 4, yb + 4, iw, ih);
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    const cw = iw / nx, ch = ih / ny, hit = hits.some(([a, b]) => Math.floor(a / cw) === i && Math.floor(b / ch) === j);
    svg += box(hit ? 'hot' : 'die', xs[1] + 5 + i * cw, yb + 5 + j * ch, cw - 2, ch - 2, 1, 1);
  }
  svg += xs.map(x => hits.map(([a, b]) => dot([INK, '#ffffff'], x + 4 + a, yb + 4 + b, 3.2, 1)).join('')).join('') + bad(xs[0] + w - 3, yb + 5, 9);
  const size = para(126, yb + h + 17, L('size'), 226, 11, INK_2, 'middle', 600), hitP = para(126, yb + h + 19 + size.height, L('bigHit'), 200, 11, RED, 'middle', 600);
  svg += size.svg + hitP.svg;
  // 右：拆成小晶片並排在封裝上，運算核心與記憶體之間大量搬運資料
  const sp = para(448, y0 + 16, L('split'), 340, 12, INK, 'middle', 700);
  const data = para(472, y0 + 16 + sp.height + 6, L('data'), 260, 10.5, BLUE, 'middle', 600);
  const ya = y0 + 16 + sp.height + 6 + data.height + 2;
  svg += sp.svg + data.svg + arrow(472, ya, 430, ya, BLUE, 3) + arrow(472, ya, 514, ya, BLUE, 3) + `<g class="wide-only">${go(243, yb + h / 2, 264, yb + h / 2, TEAL, 2.4)}</g>`;
  const cy = ya + 12;
  const chips = [[276, 80, DIE_C, INK_2, 'analog', 'mature'], [362, 112, TEAL_L, TEAL, 'compute', 'advanced'], [480, 132, BLUE_L, BLUE, 'memory', 'dedicated']];
  const chH = Math.max(76, ...chips.map(([, cw, , , a, b]) => 22 + para(0, 0, L(a), cw - 10, 11, INK, 'middle', 700).height + 2 + para(0, 0, L(b), cw - 10, 10).height));
  chips.forEach(([x, cw, f, s, a, b]) => {
    svg += `<rect x="${x}" y="${cy}" width="${cw}" height="${chH}" rx="3" fill="${f}" stroke="${s}" stroke-width="1.3"/>`;
    const n = para(x + cw / 2, cy + 22, L(a), cw - 10, 11, INK, 'middle', 700);
    svg += n.svg + para(x + cw / 2, cy + 22 + n.height + 2, L(b), cw - 10, 10, INK_2).svg;
    svg += Array.from({ length: Math.floor(cw / 12) }, (_, i) => `<circle cx="${x + 8 + i * 12}" cy="${cy + chH + 2}" r="1.8" fill="${INK_2}"/>`).join('');
  });
  svg += `<rect x="272" y="${cy + chH + 4}" width="344" height="14" fill="${SI}" stroke="${INK_2}"/>`;
  let yy = cy + chH + 36;
  for (const k of ['best', 'tight', 'single']) { const p = para(444, yy, L(k), 342, k === 'single' ? 11.5 : 10.5, k === 'single' ? TEAL : INK_2, 'middle', k === 'single' ? 700 : 400); svg += p.svg; yy += p.height + 2; }
  const left = yb + h + 19 + size.height + hitP.height;
  return { svg, height: Math.max(yy, left) + 4, phone: `12 12 229 ${(left - 18).toFixed(1)};v 271 12 346 ${(yy - 18).toFixed(1)}` };
}

// ch21 2.5D：四格同比例剖面，上方都是處理器與 HBM 並排，只改中間層（技術審查修正：複合載板那一格保留一片淡色的中介層，
// 變化畫在下方的 ABF 載板與 HDI 基板兩層，不讓晶片直接坐在 ABF 上）。取代原本四類方框圖，舊圖的特徵改用正文原句
function interposerTypes(spec, en, kit) {
  const { L, t, para } = tools(spec, en, kit);
  const y0 = 12, cw = 296, gx = 16;
  const head = para(320, y0 + 16, `${L('sideBySide')}${en ? '. ' : '；'}${L('notAlways')}`, 336, 11.5, INK, 'middle', 700);
  const basis = para(320, y0 + 16 + head.height + 2, L('basis'), 600, 10.5, MUTED, 'middle', 600);
  let svg = head.svg + basis.svg;
  const ly = y0 + 16 + head.height + basis.height + 8;
  svg += [[TEAL_L, TEAL, 'processor'], [BLUE_L, BLUE, 'hbm'], ['#e2e8f0', INK_2, 'pkgSub']].map(([f, s, k], i) => `<rect x="${[180, 280, 350][i]}" y="${ly - 10}" width="14" height="12" fill="${f}" stroke="${s}"/>` + t([200, 300, 370][i], ly, L(k), 10.5, INK_2, 'start')).join('');
  const cells = [['siName', [['siFull'], ['stitch'], ['tsv']]], ['rdlName', [['rdl']]], ['bridgeName', [['bridge']]], ['hybridName', [['abfHdi'], ['hybridStack']]]];
  const th = Math.max(...cells.map(([k]) => para(0, 0, L(k), cw - 16, 11, INK, 'middle', 700).height));
  const bridgeText = en ? `${L('bridgeEmbed')} ${L('bridgeWhere')}` : `${L('bridgeWhere')}${L('bridgeEmbed')}`;
  const rdlText = en ? `${L('rdlReplace')} ${L('rdlWith')}` : `${L('rdlWith')}${L('rdlReplace')}`;
  const stitchText = en ? `${L('stitch')}, ${L('larger')}` : `${L('stitch')}，${L('larger')}`;
  const featText = k => k === 'bridge' ? bridgeText : k === 'rdl' ? rdlText : k === 'stitch' ? stitchText : L(k);
  const fh = Math.max(...cells.map(([, fs]) => fs.reduce((h, [k]) => h + (k === 'abfHdi' ? 16 : para(0, 0, featText(k), cw - 20, 10, INK_2).height), 0)));
  const chh = 12 + th + 100 + fh + 8, bodyH = 29; // 中介層是主角：厚度要放得下晶片之間的細線與往下的通孔
  const chipsOn = (x, y) => `<rect x="${x + 86}" y="${y}" width="124" height="24" fill="${TEAL_L}" stroke="${TEAL}"/>` + [26, 224].map(d => [0, 1, 2].map(k => `<rect x="${x + d}" y="${y + k * 8}" width="46" height="8" fill="${BLUE_L}" stroke="${BLUE}" stroke-width=".7"/>`).join('')).join('')
    + [[26, 72], [86, 210], [224, 270]].map(([a, b]) => Array.from({ length: Math.floor((b - a - 6) / 10) + 1 }, (_, i) => `<circle cx="${x + a + ((b - a - 6) % 10) / 2 + 3 + i * 10}" cy="${y + 26}" r="1.6" fill="${INK_2}"/>`).join('')).join('');
  const subst = (x, y) => `<rect x="${x + 14}" y="${y}" width="268" height="14" fill="#e2e8f0" stroke="${INK_2}"/>` + Array.from({ length: 12 }, (_, i) => `<circle cx="${x + 26 + i * 22.4}" cy="${y + 18}" r="3.4" fill="#e2e8f0" stroke="${INK_2}"/>`).join('');
  const bumps = (x, y) => Array.from({ length: 10 }, (_, i) => `<circle cx="${x + 34 + i * 25.4}" cy="${y}" r="2.6" fill="#e2e8f0" stroke="${INK_2}" stroke-width=".8"/>`).join('');
  // 兩顆晶片之間的細線：由裡到外一條套一條，兩端各接到一顆微凸塊；左右對稱（格寬 296）
  const CU = '#c2410c', wires = (x, y, ds, sw) => ds.map((d, k) => [[69 - k * 10, 93 + k * 10], [203 - k * 10, 227 + k * 10]].map(([a, b]) => line(`M${x + a} ${y + 28}V${y + d}H${x + b}V${y + 28}`, CU, sw)).join('')).join('');
  const C4 = Array.from({ length: 10 }, (_, i) => 34 + i * 25.4), both = (x, f) => [d => x + d, d => x + 296.6 - d].map(f).join('');
  const body = (x, y, fill, stroke, extra = '') => `<rect x="${x + 26}" y="${y + 28}" width="244" height="${bodyH}" fill="${fill}" stroke="${stroke}"${extra}/>`;
  const art = [
    // 整片矽：上面是佈線層，下面的矽由 TSV 貫穿，每一根都落在一顆凸塊上；紅色虛線是兩次曝光的接縫
    (x, y) => chipsOn(x, y) + body(x, y, SI, INK_2) + box('ox', x + 26, y + 28, 244, 14, 0, 1) + wires(x, y, [31.4, 35, 38.6], 1.4) + C4.map(d => box('cu', x + d - 2.2, y + 42, 4.4, 15, 0, 0.8)).join('')
      + `<path d="M${x + 148.3} ${y + 28} V${y + 62}" stroke="${RED}" stroke-width="1.6" stroke-dasharray="3 2"/>` + bumps(x, y + 60) + subst(x, y + 63),
    // 有機重佈線層：線較寬、條數較少，走在一層層高分子裡；其餘接點經錯開的導通孔往下
    (x, y) => chipsOn(x, y) + body(x, y, AMBER_XL, AMBER) + [35.2, 42.5, 49.8].map(d => `<path d="M${x + 26} ${y + d} H${x + 270}" stroke="${AMBER}" stroke-width=".8"/>`).join('') + wires(x, y, [31.8, 39], 2.4)
      + both(x, X => line(`M${X(34)} ${y + 57}V${y + 46.2}H${X(39)}V${y + 28}M${X(59.4)} ${y + 57}V${y + 53.4}H${X(110.2)}M${X(84.8)} ${y + 57}V${y + 53.4}M${X(110.2)} ${y + 57}V${y + 46.2}H${X(123)}V${y + 28}M${X(135.6)} ${y + 57}V${y + 46.2}H${X(143)}V${y + 28}`, CU, 2)) + bumps(x, y + 60) + subst(x, y + 63),
    // 模塑料裡只在相鄰晶片的邊緣下方嵌入矽橋，橋內細線最密；橋以外由銅導通孔（TIV）上下貫穿，再由底部走線分到矽橋下方的凸塊
    (x, y) => chipsOn(x, y) + body(x, y, '#f1f5f9', MUTED) + both(x, X => box([SI, INK_2], Math.min(X(43), X(119)), y + 28, 76, 17, 0, 1.2) + box('cu', X(34) - 2.2, y + 28, 4.4, 29, 0, 0.8) + box('cu', X(135.6) - 2.2, y + 28, 4.4, 29, 0, 0.8) + line(`M${X(29)} ${y + 28.6}H${X(39)}M${X(133)} ${y + 28.6}H${X(143)}`, CU, 1.8) + line(`M${X(34)} ${y + 53.4}H${X(59.4)}V${y + 57}M${X(135.6)} ${y + 53.4}H${X(84.8)}V${y + 57}M${X(110.2)} ${y + 53.4}V${y + 57}`, CU, 1.8)) + wires(x, y, [32, 36.2, 40.4], 1.6) + bumps(x, y + 60) + subst(x, y + 63),
    (x, y) => chipsOn(x, y) + body(x, y, SI, INK_2, ' fill-opacity=".6" stroke-dasharray="3 2"') + t(x + 148, y + 46.5, L('interposer'), 11, INK, 'middle', 700) + bumps(x, y + 60)
      + `<rect x="${x + 14}" y="${y + 63}" width="268" height="8" fill="${AMBER_XL}" stroke="${AMBER}"/><path d="M${x + 14} ${y + 67} h268" stroke="${AMBER}" stroke-width=".5"/><rect x="${x + 14}" y="${y + 71}" width="268" height="10" fill="${BLUE_XL}" stroke="${BLUE}"/>`
      + Array.from({ length: 12 }, (_, i) => `<circle cx="${x + 26 + i * 22.4}" cy="${y + 85}" r="3.4" fill="#e2e8f0" stroke="${INK_2}"/>`).join('')
  ];
  cells.forEach(([name, feats], i) => {
    const x = 16 + (i % 2) * (cw + gx), y = ly + 14 + Math.floor(i / 2) * (chh + 12), ay = y + 12 + th + 4;
    svg += card(x, y, cw, chh) + para(x + cw / 2, y + 20, L(name), cw - 16, 11, INK, 'middle', 700).svg + art[i](x, ay);
    let yy = ay + 102;
    feats.forEach(([k]) => {
      if (k === 'abfHdi') { svg += `<rect x="${x + 60}" y="${yy - 9}" width="12" height="10" fill="${AMBER_XL}" stroke="${AMBER}"/>` + t(x + 76, yy, L('abf'), 10, AMBER, 'start', 700) + `<rect x="${x + 166}" y="${yy - 9}" width="12" height="10" fill="${BLUE_XL}" stroke="${BLUE}"/>` + t(x + 182, yy, L('hdi'), 10, BLUE, 'start', 700); yy += 16; return; }
      const p = para(x + cw / 2, yy, featText(k), cw - 20, 10, k === 'stitch' ? RED : INK_2, 'middle', k === 'stitch' ? 600 : 400); svg += p.svg; yy += p.height;
    });
  });
  const cell = i => `${15 + (i % 2) * (cw + gx)} ${(ly + 13 + Math.floor(i / 2) * (chh + 12)).toFixed(1)} ${cw + 2} ${(chh + 2).toFixed(1)}`;
  return { svg, height: ly + 14 + 2 * chh + 12 + 6, phone: `148 12 344 ${(ly - 6).toFixed(1)};${[0, 1, 2, 3].map(cell).join(';')}` };
}

// ch21 3D 堆疊：上段是接點間距的對數尺（短表三大類，加上長表六條例的範圍）；下段是四種鍵合方向與粒度，保留被取代的對照圖（晶圓對晶圓與晶粒對晶圓）。
// 技術審查修正：TGV 與層間通孔不是晶片之間的接點，畫成空心虛線色條；開放區間用箭頭端；F2F 下層晶粒經 TSV 再接凸塊到基板；W2W 的壞晶粒會配到好晶粒上。
// 2.22.0：長表六條例的結構縮圖（計畫 P073）併入間距尺。縮圖用色跟著色條：青綠只畫混合鍵合的介面，
// 晶粒中性色、記憶體疊層藍色、基底晶粒與中介層灰色，TSV 與下段面板一樣用銅色。3F 是電晶體層級：外框改虛線並加放大鏡，正面訊號層與背面供電分兩色。
// 4.7.0：每一條例一列，左邊是放大的結構圖與名稱，右邊是同一把刻度的色條；範圍文字放在刻度線斷開的地方。色條區只有 322 寬，手機上名稱與色條上下疊、刻度仍對齊
function bondingPitch(spec, en, kit) {
  const { L, t, para, breakAt, arrow } = tools(spec, en, kit);
  // 右欄 344 寬：刻度、結構縮圖、名稱與色條同在一欄，手機上整欄是一段，刻度不會和色條分開（4.7.0）
  const y0 = 12, xb = 280, xl = 379, xr = 624, X = v => xl + (Math.log10(v) + 1.5) * 59.5;
  // 六條例的結構縮圖（70 × 40，不放文字；擺放時放大 1.24 倍）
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
    // 3F：電晶體層級的兩層元件與穿過兩層的閘極；正面是訊號層（琥珀色），背面是供電（紅色），經奈米穿矽通孔往上接到下層元件；右上的放大鏡表示比例與其他格不同
    c3f: (x, y) => `<rect x="${x + 12}" y="${y + 8}" width="38" height="4" fill="${AMBER_L}" stroke="${AMBER}" stroke-width=".6"/><rect x="${x + 12}" y="${y + 13}" width="38" height="7" fill="#e2e8f0" stroke="${INK_2}"/><rect x="${x + 12}" y="${y + 21}" width="38" height="7" fill="#e2e8f0" stroke="${INK_2}"/><rect x="${x + 29}" y="${y + 12}" width="4" height="15" fill="${METAL_GATE}"/><rect x="${x + 8}" y="${y + 31}" width="46" height="3.5" fill="${RED}"/>` + [19, 41].map(d => box('w', x + d - 1.4, y + 24.5, 2.8, 6.5, 0, 0.5)).join('')
      + `<circle cx="${x + 60}" cy="${y + 9}" r="3.6" fill="none" stroke="${MUTED}" stroke-width="1.2"/><path d="M${x + 62.6} ${y + 11.6} L${x + 66} ${y + 15}" stroke="${MUTED}" stroke-width="1.6" stroke-linecap="round"/>`
  };
  const ticks = [[0.1, 't100nm'], [1, 't1'], [10, 't10'], [100, 't100']];
  const C = { hb: [TEAL_L, TEAL], mb: [COPPER, RED], fc: [SOLDER_D, INK_2] };
  const barSvg = (v1, v2, y, [f, s], { hollow, openL, openR } = {}) => {
    const x1 = X(v1), x2 = X(v2), fill = hollow ? '#ffffff' : f;
    let o = `<rect x="${x1.toFixed(1)}" y="${y - 5.5}" width="${Math.max(3, x2 - x1).toFixed(1)}" height="11" rx="2" fill="${fill}" stroke="${s}" stroke-width="${hollow ? 1.4 : 1}"${hollow ? ' stroke-dasharray="3 2"' : ''}/>`;
    if (openL) o += `<path d="M${(x1 - 1).toFixed(1)} ${y - 5.5}l-8 5.5 8 5.5" fill="${fill}" stroke="${s}"/>`;
    if (openR) o += `<path d="M${(x2 + 1).toFixed(1)} ${y - 5.5}l8 5.5 -8 5.5" fill="${f}" stroke="${s}"/>`;
    return o;
  };
  const BH = 29; // 一條色條佔的高度：上面是文字，下面是色條與刻度線
  const band = (text, [v1, v2, col, opt], y, weight = 400, x0 = xl) => {
    const w = [...text].reduce((s, ch) => s + (/[\u2E80-\u9FFF\uFF00-\uFFEF]/.test(ch) ? 11.2 : 6.3), 0), cx = w > xr - x0 ? xr - 125 : Math.min(xr - w / 2, Math.max(x0 + w / 2, (X(v1) + X(v2)) / 2)); // 估計寬度偏大：放不下時靠右，實寬約 250
    return ticks.map(([v]) => `<path d="M${X(v)} ${y + 15.5}V${y + BH - 1}" stroke="#cbd5e1" stroke-dasharray="3 2"/>`).join('') + barSvg(v1, v2, y + 21, col, opt) + t(cx.toFixed(1), y + 11, text, 11, weight > 400 ? INK : INK_2, 'middle', weight);
  };
  // 右欄開頭：刻度與短表三大類（名稱較長，可往左用到縮圖那一欄的寬度）
  const yt = y0 + 26;
  let svg = arrow(xr - 4, y0 + 6, xl + 4, y0 + 6, TEAL, 1.6) + ticks.map(([v, k]) => t(X(v), yt, L(k), 11, INK_2, 'middle', 600)).join('');
  let y = yt + 6;
  [['fc', 'fcPitch', [100, 270, C.fc, { openR: true }]], ['mb', 'mbPitch', [10, 100, C.mb]], ['hb', 'hbPitch', [3, 10, C.hb, { openL: true }]]].forEach(([a, b, bar]) => { svg += band(`${L(a)} · ${L(b)}`, bar, y, 700, xb); y += BH; });
  y += 8;
  // 長表六條例
  const rows = [
    ['c3a', '', [['v3a', [1, 10, C.hb, { openL: true }]]]],
    ['c3b', '', [['v3b', [10, 55, C.mb]]]],
    ['c3c', '', [['v3c1', [15, 55, C.mb]], ['v3c2', [3, 10, C.hb, { openL: true }]]]],
    ['c3d', '', [['v3d1', [1, 9, C.hb, { openL: true }]], ['v3d2', [25, 40, C.mb]]]],
    ['c3e', '', [['v3e1', [3, 10, C.hb, { openL: true }]], ['v3e2', [40, 100, C.mb, { hollow: true }]]]],
    ['c3f', '與雙面', [['v3f', [0.045, 0.1, C.hb, { hollow: true, openL: true }]]]]
  ];
  for (const [k, cut, bars] of rows) {
    const name = y2 => (cut ? breakAt(xl, y2, L(k), cut, xr - xl, 11, INK, 'start', 700) : para(xl, y2, L(k), xr - xl, 11, INK, 'start', 700));
    const nh = name(0).height, rh = Math.max(54, nh + 2 + bars.length * BH), by = y + (rh - nh - 2 - bars.length * BH) / 2, ty = y + (rh - 50) / 2;
    svg += `<path d="M${xb} ${y - 4}H${xr}" stroke="#e2e8f0"/><rect x="${xb}" y="${ty}" width="87" height="50" rx="4" fill="#ffffff" stroke="${k === 'c3f' ? INK_2 : LINE}"${k === 'c3f' ? ' stroke-dasharray="3 2"' : ''}/><g transform="translate(${xb} ${ty}) scale(1.24)">${thumbs[k](0, 0)}</g>` + name(by + 10).svg
      + bars.map(([v, bar], i) => band(L(v), bar, by + nh + 2 + i * BH)).join('');
    y += rh + 8;
  }
  const yr = y - 6;
  // 左欄：上面用兩塊同樣大的面積看出「間距小、接點多」，下面是鍵合方向與粒度，兩張一列
  const pw = 122, pg = 8, S = 0.8;
  const panels = [['f2f', ['shortest']], ['f2b', ['viaTsv']], ['w2w', ['w2wHow', 'throughput', 'same', 'noScreen']], ['d2w', ['kgd', 'carrier', 'mix', 'keepYield']]];
  const cuts = { w2wHow: '與混合', same: '必須', carrier: '載板', mix: '不同製程', keepYield: '以保全' };
  const put = (k, x, yy, strong) => breakAt(x, yy, L(k), cuts[k] || [], pw - 6, 11, strong ? '#9a3412' : INK_2, 'middle', strong ? 700 : 400);
  const title = (k, x, yy) => para(x, yy, L(k), pw - (en ? 20 : 8), 11, INK, 'middle', 700);
  const rowsOf = [panels.slice(0, 2), panels.slice(2)].map(ps => ({ th: Math.max(...ps.map(([k]) => title(k, 0, 0).height)), fh: Math.max(...ps.map(([, ks]) => ks.reduce((h, k) => h + put(k, 0, 0).height + 1, 0))) }));
  const phs = rowsOf.map(({ th, fh }) => 12 + th + 128 * S + fh + 6);
  const den = para(142, y0 + 14, L('denser'), 250, 12, TEAL, 'middle', 700), sq = y0 + 10 + den.height;
  const Q = Math.max(70, Math.min(102, yr - sq - phs[0] - phs[1] - 20)); // 兩塊面積的邊長：填滿左欄剩下的高度
  const area = (x, n, r) => box(['#dbeafe', '#3b82f6'], x, sq, Q, Q) + Array.from({ length: n * n }, (_, k) => dot(['#f4b183', '#c2410c'], x + (Q / n) * (k % n + 0.5), sq + (Q / n) * (Math.floor(k / n) + 0.5), r, n > 4 ? 0.7 : 1.2)).join('');
  svg += den.svg + area(142 - 18 - Q, 3, (Q * 0.098).toFixed(1)) + go(129, sq + Q / 2, 155, sq + Q / 2, TEAL, 2.4) + area(160, 9, (Q * 0.033).toFixed(1));
  const y2 = sq + Q + 10, slack = Math.max(0, yr - y2 - phs[0] - phs[1] - pg) / 2;
  const ph = phs.map(h => h + slack), py = [y2, y2 + ph[0] + pg];
  // 晶粒：矽、面向接合面的金屬層，和一個電晶體區塊（深色）
  const METAL = [AMBER_L, AMBER], die = (y, h, side) => box([DIE_C, INK_2], 8, y, 132, h) + box(METAL, 8, side === 'top' ? y : y + h - 9, 132, 9, 0, 1);
  const tsvs = (y, h) => [34, 74, 112].map(x => box('cu', x - 3, y, 6, h, 0, 0.8)).join('');
  const sub = balls(12, 107, 124, 7, 5) + box(SUBSTRATE, 4, 112, 140, 10), core = (x, y) => box('dark', x - 11, y, 22, 8, 1);
  const PATH = '#ea580c', path = d => line(d, PATH, 4.4);
  const slab = (y, xs = []) => box([DIE_C, INK_2], 4, y, 140, 16) + [1, 2, 3, 4].map(i => line(`M${4 + i * 28} ${y}v16`, INK_2, 1)).join('') + xs.map(i => xmark(18 + i * 28, y + 8, 5)).join('');
  const art = [
    // F2F：兩顆晶粒的金屬層面對面，兩邊的電路隔著薄薄的金屬層就接上；下層晶粒經 TSV、凸塊到基板
    die(20, 42, 'bottom') + die(62, 40, 'top') + line('M8 62H140', TEAL, 2.4) + tsvs(71, 31) + sub + core(54, 41) + core(54, 75) + path('M54 47V77'),
    // F2B：上層晶粒正面朝下貼在減薄的下層晶粒背面，訊號要走完下層晶粒內部的 TSV 才到它的電路；虛線表示可再往上疊
    `<rect x="8" y="3" width="132" height="13" fill="none" stroke="${MUTED}" stroke-dasharray="3 2"/>` + die(18, 34, 'bottom') + die(54, 48, 'bottom') + line('M8 53H140', TEAL, 2.4) + tsvs(54, 39) + sub + core(54, 31) + core(54, 80) + path('M54 37V53H74V97H54V87'),
    // W2W：兩片整片對準後一起切割；上下的壞晶粒（打叉）會配到好晶粒上，整組浪費
    slab(10, [1]) + slab(42, [3]) + go(40, 28, 40, 40, TEAL, 2.2) + go(108, 28, 108, 40, TEAL, 2.2) + go(74, 62, 74, 80, INK_2, 2) + [0, 1, 2, 3, 4].map(i => { const s = i === 1 || i === 3 ? ['#fdba74', '#c2410c'] : [DIE_C, INK_2]; return box(s, 6 + i * 28, 86, 24, 14, 0, 1.3) + box(s, 6 + i * 28, 100, 24, 14, 0, 1.3) + (i === 1 ? xmark(18 + i * 28, 93, 4) : i === 3 ? xmark(18 + i * 28, 107, 4) : ''); }).join(''),
    // D2W：已知良好晶粒逐顆貼到底層晶圓上，上層晶粒可以比底層小；壞晶粒不疊上去
    slab(98) + [0, 1, 2].map(i => box('die', 9 + i * 28, 86, 18, 12)).join('') + box('die', 93, 40, 18, 12) + good(102, 26, 8) + go(102, 56, 102, 82, TEAL, 2.4) + box('hot', 121, 12, 18, 12) + xmark(130, 18, 4)
  ];
  panels.forEach(([name, ks], i) => {
    const r = i >> 1, x = 16 + (i % 2) * (pw + pg), a = py[r] + 10 + rowsOf[r].th + slack / 2;
    svg += card(x, py[r], pw, ph[r]) + title(name, x + pw / 2, py[r] + 18).svg + `<g transform="translate(${x + pw * 0.5 - 74 * S} ${a.toFixed(1)}) scale(${S})">${art[i]}</g>`;
    let yy = a + 126 * S + 13;
    ks.forEach((k, j) => { const p = put(k, x + pw / 2, yy, j === 0 && i < 2); svg += p.svg; yy += p.height + 1; });
  });
  const cell = i => `${15 + (i % 2) * (pw + pg)} ${(py[i >> 1] - 1).toFixed(1)} ${pw + 2} ${(ph[i >> 1] + 2).toFixed(1)}`;
  const phone = [`15 ${y0} 254 ${Math.ceil(sq + Q + 2 - y0)}`, `${xb - 1} ${y0 - 1} ${xr - xb + 2} ${(yr - y0 + 1).toFixed(1)}`, `${cell(0)} + ${cell(1)}`, `${cell(2)} + ${cell(3)}`];
  return { svg, height: Math.max(yr, py[1] + ph[1]) + 8, phone: phone.join(';') };
}

// ch21 扇出型封裝：四格畫同樣兩顆晶粒。A 晶粒接點朝上排在承載板上 → B 封膠填滿晶粒之間與四周、和晶粒上表面齊平，成為重組晶圓 →
// C 在上表面做重佈線層，導線從晶粒接點延伸到晶粒外框之外 → D 取其中一顆封裝放大看：上面是剖面，下面是俯視，錫球落在晶粒外的封膠上（4.7.0）。
// A–C 上面是剖面、下面是整片俯視。不畫翻面、移除承載板、研磨與切割（技術審查修正）
function fanOutSteps(spec, en, kit) {
  const { L, t, para, breakAt, mark } = tools(spec, en, kit);
  const head = para(16, 26, L('noSub'), 340, 12.5, INK, 'start', 800);
  const cw = 143, gap = 12, y0 = 28 + head.height, keys = [['A', 'aT'], ['B', 'bT'], ['C', 'cT'], ['D', 'dT']];
  const CUT = { aT: '一片', bT: '包成', cT: '重佈線層', dT: '往外' };
  const title = (x, y, k) => breakAt(x, y, L(k), CUT[k] || [], cw - 36, 11, INK, 'start', 700);
  const th = Math.max(...keys.map(([, k]) => title(0, 0, k).height));
  const ay = y0 + 12 + th, MOLDC = [MOLD, INK_2], RDL = SUBSTRATE;
  const pads = (x, y, xs) => xs.map(d => box('al', x + d - 2.5, y - 3, 5, 3, 0, 0.7)).join('');
  // 剖面：承載板、晶粒、封膠、重佈線層由下往上一層層加；cx 是格子中心
  const side = (cx, step) => {
    const base = ay + 60;
    let o = box('steel', cx - 65, base, 130, 13);
    if (step >= 1) o += box(MOLDC, cx - 65, base - 27, 130, 27);
    o += [-52, 12].map(d => box('die', cx + d, base - 27, 40, 27) + pads(cx + d, base - 27, [5, 15, 25, 35])).join('');
    if (step >= 2) o += box(RDL, cx - 65, base - 43, 130, 16) + [-47, -37, -27, -17, 17, 27, 37, 47].map((p, i) => { const b = cx - 56 + i * 16; return line(`M${cx + p} ${base - 29}V${base - 35}H${b}V${base - 43}`, '#c2410c', 2) + dot('al', b, base - 48, 5.6); }).join('');
    return o;
  };
  // 俯視：同一片圓形承載板或重組晶圓，上面排滿晶粒
  const top = (cx, cy, step) => dot(step ? MOLDC : 'steel', cx, cy, 33, 1.4) + [-22, -11, 0, 11, 22].flatMap(a => [-22, -11, 0, 11, 22].map(b => [a, b])).filter(([a, b]) => Math.hypot(a, b) < 26)
    .map(([a, b]) => box('die', cx + a - 3.6, cy + b - 3.6, 7.2, 7.2, 0, 0.8) + (step >= 2 ? [[-4.4, -4.4], [4.4, -4.4], [-4.4, 4.4], [4.4, 4.4]].map(([p, q]) => dot(['#ffffff', '#c2410c'], cx + a + p, cy + b + q, 1.3, 0.8)).join('') : '')).join('');
  const lab = ay + 90, cyT = ay + 134;
  let body = '';
  keys.forEach(([letter, k], i) => {
    const x = 16 + i * (cw + gap), cx = x + cw / 2;
    body += mark(x + 14, y0 + 16, letter) + title(x + 28, y0 + 20, k).svg + (i < 3 ? side(cx, i) + top(cx, cyT, i) + `<g class="wide-only">${go(x + cw + 1, ay + 46, x + cw + gap - 1, ay + 46, TEAL, 2)}</g>` : '');
  });
  const xc = i => 16 + i * (cw + gap) + cw / 2;
  const rec = para(xc(1), cyT + 48, L('recon'), cw - 10, 11, TEAL, 'middle', 700);
  body += t(xc(0), lab, L('carrier'), 11, INK_2, 'middle', 700) + t(xc(1), lab, L('mold'), 11, INK_2, 'middle', 700) + rec.svg;
  // D：完成的一顆封裝。剖面與俯視同寬，四乘四顆錫球裡外圈十二顆都在晶粒之外
  const dx = xc(3), half = 45, dh = 27, ds = ay + 60, dy = ay + 119, ballsAt = [-33.75, -11.25, 11.25, 33.75];
  body += box(MOLDC, dx - half, ds - 27, 90, 27) + box('die', dx - dh, ds - 27, 54, 27) + pads(dx, ds - 27, [-20, -7, 7, 20]) + box(RDL, dx - half, ds - 43, 90, 16) + ballsAt.map((b, i) => line(`M${dx + [-20, -7, 7, 20][i]} ${ds - 29}V${ds - 35}H${dx + b}V${ds - 43}`, '#c2410c', 2) + dot('al', dx + b, ds - 49, 7)).join('');
  body += box(MOLDC, dx - half, dy - half, 90, 90, 2) + box('die', dx - dh, dy - dh, 54, 54);
  for (const a of ballsAt) for (const b of ballsAt) { const m = v => (Math.abs(v) > 20 ? Math.sign(v) * 21 : v * 0.62), out = Math.abs(a) > 20 || Math.abs(b) > 20, [p, q] = out ? [m(a), m(b)] : [a * 0.3, b * 0.3]; body += line(`M${dx + p} ${dy + q}L${dx + a} ${dy + b}`, '#c2410c', 1.8) + box('al', dx + p - 2, dy + q - 2, 4, 4, 0, 0.7) + dot('al', dx + a, dy + b, out ? 6.4 : 5); }
  const d2 = para(dx, dy + half + 16, L('dT2'), cw - 14, 11, AMBER, 'middle', 700);
  body += d2.svg;
  const cellH = Math.max(cyT + 48 + rec.height, dy + half + 16 + d2.height) - y0 - 4;
  const yf = y0 + cellH + 22, ft = para(16, yf, en ? `${L('thin')}, ${L('phones')}` : `${L('thin')}，${L('phones')}`, 340, 11, INK_2, 'start');
  const cell = i => `${15 + i * (cw + gap)} ${y0 - 1} ${cw + 2} ${(cellH + 2).toFixed(1)}`;
  return { svg: head.svg + keys.map((_, i) => card(16 + i * (cw + gap), y0, cw, cellH)).join('') + body + ft.svg, height: yf + ft.height + 4,
    phone: `15 12 342 ${head.height.toFixed(1)};${cell(0)} > ${cell(1)};v ${cell(2)} > ${cell(3)};15 ${(yf - 12).toFixed(1)} 342 ${ft.height.toFixed(1)}` };
}

const SUBSTRATE = [AMBER_XL, AMBER];
// 拋物線彎曲的一層：兩端在 y，中央往上拱 rise（負值是往下凹）；bowY 是離中心 u 處的高度
const bowY = (y, half, rise, u) => y - rise * (1 - (u / half) ** 2);
const bowed = (m, cx, y, half, rise, th, sw) => shape(m, `M${cx - half} ${y}Q${cx} ${(y - 2 * rise).toFixed(1)} ${cx + half} ${y}v${th}Q${cx} ${(y + th - 2 * rise).toFixed(1)} ${cx - half} ${y + th}Z`, sw);
// 貼在彎曲基板上的晶粒，跟著同一條曲線彎；底面在基板頂面
const bowedDie = (m, cx, y, half, rise, d, th, off = 0) => bowed(m, cx, +(bowY(y, half, rise, d) - th - off).toFixed(1), d, rise * (d / half) ** 2, th);
// 由上往下的探針
const pinTip = (x, y, h, c = '#0f172a') => line(`M${x} ${y - h}V${y - 7}L${x - 2.5} ${y}`, c, 2);

// ch21 小晶片：左上八顆晶片用標準介面相連；右上把八次相乘畫成逐根變矮的長條（虛線是單顆的 99%，長條底部截短，只看差距），
// 最後剩大約 92%；中段一顆壞了整個封裝報廢，因此封裝前先用探針挑出已知良好晶粒；下段三類互連介面各畫一對晶粒（文字沿用被取代的對照圖）
function chipletYield(spec, en, kit) {
  const { L, t, para, breakAt, arrow } = tools(spec, en, kit);
  let svg = para(16, 28, L('eight'), 300, 13, INK, 'start', 800).svg;
  const sx = 16, sy = 42, cwd = 56, chh = 42, gx = 10, gy = 14;
  svg += box(['#e2e8f0', INK_2], sx, sy, 4 * cwd + 3 * gx + 24, 2 * chh + gy + 24, 6);
  for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
    const x = sx + 12 + c * (cwd + gx), y = sy + 12 + r * (chh + gy);
    if (c < 3) svg += [10, 18, 26, 34].map(d => line(`M${x + cwd} ${y + d - 1}h${gx}`, BLUE, 2)).join('');
    if (r === 0) svg += [16, 24, 32, 40].map(d => line(`M${x + d} ${y + chh}v${gy}`, BLUE, 2)).join('');
    svg += box('die', x, y, cwd, chh, 3) + t(x + cwd / 2, y + chh / 2 + 5, L('y99'), 13, TEAL_D, 'middle', 800);
  }
  const pb = sy + 2 * chh + gy + 24, lx = sx + 12 + cwd + gx / 2;
  svg += `<path d="M${lx} ${pb - 12 - 6} V${pb + 10}" stroke="${BLUE}"/>` + t(lx - 4, pb + 23, L('std'), 12, BLUE, 'start', 700);
  // 右上：每多一顆就再乘一次
  const rx = 344, y100 = 68, base = 140, step = 25, H = k => y100 + (99 - 100 * 0.99 ** k) * 7;
  svg += t(rx, 28, L('multiply'), 13, INK, 'start', 800) + line(`M${rx - 4} ${y100}H${rx + 8 * step + 2}`, INK_2, 1.2, '4 3');
  for (let k = 1; k <= 8; k++) {
    const x = rx + (k - 1) * step, y = H(k), m = k === 8 ? 'hot' : 'die';
    svg += box(m, x, y, 18, base - y, 1) + shape(['#ffffff', ''], `M${x - 2} ${base - 11}l5.5 -4 5.5 4 5.5 -4 5.5 4v4l-5.5 -4 -5.5 4 -5.5 -4 -5.5 4Z`) + `<path d="M${x + 9} ${y100 + 1} V${y.toFixed(1)}" stroke="${RED}" stroke-width="${k > 1 ? 2 : 0}"/>`;
  }
  svg += line(`M${rx - 4} ${base}H${rx + 8 * step + 2}`, INK_2, 1.4) + t(rx + 9, y100 - 7, L('y99'), 11.5, TEAL_D, 'middle', 700);
  const tx = rx + 8 * step + 8, chance = para(tx, H(8) + 11, L('chance'), 624 - tx, 11, INK_2, 'start', 600);
  svg += t(tx, H(8) - 6, L('v92'), 14.5, RED, 'start', 800) + chance.svg;
  // 中段
  const y1 = pb + 38, half = 299;
  const sc = breakAt(158, y1 + 44, en ? `${L('scrap1')}, ${L('scrap2')}` : `${L('scrap1')}${L('scrap2')}`, ['其他', '都一起'], 150, 11.5, RED, 'start', 700), kg = para(337, y1 + 22, L('kgd'), 276, 12.5, TEAL, 'start', 800);
  const mh = Math.max(sc.height + 48, 104);
  const chips = (x, y, badIdx, n = 8) => box([badIdx >= 0 ? '#fde0cc' : '#e2e8f0', badIdx >= 0 ? BAD_S : INK_2], x, y, 118, 62, 4, badIdx >= 0 ? 2 : 1.2) + Array.from({ length: 8 }, (_, k) => { const xx = x + 8 + (k % 4) * 26.5, yy = y + 8 + Math.floor(k / 4) * 25; return k < n ? box(k === badIdx ? 'hot' : 'die', xx, yy, 22, 20, 2) : box(['#ffffff', MUTED], xx, yy, 22, 20, 2, 0.8); }).join('');
  svg += card(16, y1, half, mh, '#fff4ea', RED) + chips(28, y1 + (mh - 62) / 2, 5) + xmark(28 + 8 + 26.5 + 11, y1 + (mh - 62) / 2 + 43, 6, RED) + bad(146, y1 + (mh - 62) / 2, 10) + sc.svg;
  // 封裝前先測：壞的丟掉，好的才放進封裝
  const ky = y1 + 32 + kg.height / 2;
  svg += card(325, y1, half, mh, TEAL_XL, TEAL) + kg.svg + box('dark', 340, ky - 4, 66, 9, 2) + [346, 353, 360, 384, 391, 398].map(x => pinTip(x + 2.5, ky + 26, 21)).join('') + box('hot', 338, ky + 26, 30, 16, 2) + box('die', 376, ky + 26, 30, 16, 2)
    + arrow(353, ky + 45, 353, ky + 60, RED, 2) + xmark(368, ky + 53, 4, RED) + tick(416, ky + 24, 1.1) + arrow(412, ky + 34, 482, ky + 34, TEAL, 2.2) + chips(492, y1 + mh - 70, -1, 6);
  // 下段：三類互連介面
  const y2 = y1 + mh + 14, cw = 196, aH = 78;
  const cols = [['t0', ['i0a', 'i0b', 'i0c']], ['t1', ['i1a', 'i1b']], ['t2', ['i2a', 'i2b']]];
  const wave = (x, y, w, n, h, c) => { const s = w / n / 2; return line(`M${x} ${y}` + Array.from({ length: n }, () => `h${s}v${-h}h${s}v${h}`).join(''), c, 1.8); };
  const pair = [
    // 不同廠商的兩顆晶粒，接頭形狀相同，插上就能用
    x => box(SUBSTRATE, x + 10, y2 + 72, 176, 7) + balls(x + 17, y2 + 70, 54, 7, 2) + balls(x + 125, y2 + 70, 54, 7, 2) + shape('die', `M${x + 16} ${y2 + 14}h56v10h14v10h-14v12h14v10h-14v12h-56z`, 1.4) + box('epi', x + 124, y2 + 14, 56, 54, 0, 1.4) + [29, 51].map(d => box('cu', x + 74, y2 + d - 3, 10, 6, 0, 0.8) + box(['#ffffff', '#1e3a5f'], x + 124, y2 + d - 5, 16, 10, 0, 1.2)).join('') + arrow(x + 90, y2 + 29, x + 118, y2 + 29, TEAL, 2) + arrow(x + 90, y2 + 51, x + 118, y2 + 51, TEAL, 2),
    // 很多條平行訊號線，加一條跟著送過去的時脈
    x => box('die', x + 12, y2 + 10, 40, 64, 2, 1.4) + box('die', x + 144, y2 + 10, 40, 64, 2, 1.4) + [18, 26, 34, 42].map(d => line(`M${x + 52} ${y2 + d}H${x + 144}`, BLUE, 2)).join('') + wave(x + 56, y2 + 68, 80, 5, 13, '#c2410c') + arrow(x + 134, y2 + 68, x + 143, y2 + 68, '#c2410c', 1.8),
    // 處理器與加速器用專屬寬通道相接，兩邊看到同一份記憶體
    x => box('die', x + 12, y2 + 10, 56, 32, 2, 1.4) + box('epi', x + 128, y2 + 10, 56, 32, 2, 1.4) + box([BLUE_L, BLUE], x + 68, y2 + 17, 60, 18, 0, 1.4) + arrow(x + 98, y2 + 26, x + 74, y2 + 26, BLUE, 2.4) + arrow(x + 98, y2 + 26, x + 122, y2 + 26, BLUE, 2.4) + [0, 1, 2].map(k => box('hbm', x + 72, y2 + 70 - k * 8, 52, 7, 1)).join('') + arrow(x + 40, y2 + 66, x + 40, y2 + 45, INK_2, 1.8) + line(`M${x + 40} ${y2 + 64}H${x + 72}`, INK_2, 1.8) + arrow(x + 156, y2 + 66, x + 156, y2 + 45, INK_2, 1.8) + line(`M${x + 156} ${y2 + 64}H${x + 124}`, INK_2, 1.8)
  ];
  const blocks = cols.map(([tk, items], i) => {
    const x = 16 + i * (cw + 10), tp = para(x + 12, y2 + aH + 24, L(tk), cw - 24, 12.5, BLUE, 'start', 800);
    let o = tp.svg, yy = y2 + aH + 27 + tp.height;
    for (const k of items) { const p = para(x + 24, yy, L(k), cw - 32, 11, INK_2, 'start'); o += `<circle cx="${x + 15}" cy="${yy - 3.8}" r="2.4" fill="${BLUE}"/>` + p.svg; yy += p.height + 4; }
    return { o, h: yy - y2 };
  });
  const bh = Math.max(...blocks.map(b => b.h)) - 2;
  blocks.forEach((b, i) => { const x = 16 + i * (cw + 10); svg += card(x, y2, cw, bh, '#ffffff', LINE) + pair[i](x) + b.o; });
  // 手機上三類介面各排一列：左圖右文，不必三張卡片一路往下疊
  const row = (b, i) => { const x = 16 + i * (cw + 10); return `${x + 8} ${y2 + 7} 180 74 .84 + ${x + 10} ${(y2 + aH + 11).toFixed(1)} 176 ${(b.h - aH - 18).toFixed(1)}`; };
  return { svg, height: y2 + bh + 10, phone: `15 14 296 ${pb + 14};338 14 297 ${Math.max(base - 8, H(8) + chance.height - 8).toFixed(1)};15 ${y1 - 1} 301 ${mh + 2};324 ${y1 - 1} 301 ${mh + 2};${blocks.map(row).join(';')}` };
}

// ch21 條例總覽：三欄各畫一對同樣的剖面，上面是瓶頸、下面是對策，看得出改了哪裡（文字沿用被取代的對照圖）
function stackFixes(spec, en, kit) {
  const { L, t, para, breakAt, arrow } = tools(spec, en, kit);
  const cw = 196, aw = 176, aH = 104, y0 = 12;
  const feet = n => Array.from({ length: n }, (_, i) => dot('al', 14 + (148 / n) * (i + 0.5), 97, 4.6)).join('');
  const sub = box(SUBSTRATE, 8, 82, 160, 10) + feet(9);
  const bumps = (x, y, w, n, r = 2.6) => Array.from({ length: n }, (_, i) => dot('al', x + (w / n) * (i + 0.5), y, r, 0.8)).join('');
  const up = (x, y1, y2, sw = 2.4) => go(x, y1, x, y2, '#c2410c', sw);
  const tsv = (xs, y, h) => xs.map(x => box('cu', x - 2, y, 4, h, 0, 0.6)).join('');
  const art = [[
    // 底層最熱，熱往上走就被上方晶片擋住；兩層之間還隔著凸塊與填膠
    () => sub + box('hot', 34, 60, 108, 18) + bumps(34, 80, 108, 12, 2.2) + box('res', 48, 51, 80, 9) + bumps(48, 55.5, 80, 9, 3.4) + box('die', 48, 33, 80, 18) + [64, 88, 112].map(x => up(x, 74, 54, 3)).join('') + line('M46 51H130', '#c2410c', 3) + go(45, 55, 22, 46, '#c2410c', 2) + go(131, 55, 154, 46, '#c2410c', 2),
    // 混合鍵合（沒有凸塊）、兩側補上結構矽，頂部貼液冷板
    () => sub + box('hot', 34, 60, 108, 18) + bumps(34, 80, 108, 12, 2.2) + box('die', 56, 38, 64, 22) + box('si', 34, 38, 22, 22) + box('si', 120, 38, 22, 22) + line('M56 60H120', '#c2410c', 2.4, '3 3') + box('steel', 22, 14, 132, 24, 3) + [32, 53, 74, 95, 116, 137].map(x => box('water', x - 1, 19, 12, 11, 2)).join('') + [45, 70, 106, 131].map(x => up(x, 70, 34, 2.6)).join('') + go(8, 24, 22, 24, '#0e7490', 2.2) + go(154, 24, 170, 24, '#0e7490', 2.2)
  ], [
    // 從高溫降回室溫，載板縮得比矽多，整個封裝中央拱起（哭臉，見正文「現場異常」）
    () => line('M8 92H168', MUTED, 1.2, '4 3') + bowed(SUBSTRATE, 88, 78, 78, 24, 12) + bowedDie('cu', 88, 78, 78, 24, 60, 5) + bowedDie('die', 88, 78, 78, 24, 46, 15, 5) + arrow(62, 18, 78, 18, TEAL, 2) + arrow(114, 18, 98, 18, TEAL, 2) + [-1, 1].map(s => go(88 + s * 80, 99, 88 + s * 34, 99, '#c2410c', 2.8)).join(''),
    // 補強環壓住四周、模塑底填包住晶粒、玻璃核心不易變形
    () => box(SUBSTRATE, 8, 64, 160, 5) + box('glass', 8, 69, 160, 13) + tsv([24, 46, 68, 88, 108, 130, 152], 69, 13) + box(SUBSTRATE, 8, 82, 160, 5) + Array.from({ length: 9 }, (_, i) => dot('al', 16 + i * 18, 92, 4.6)).join('') + box('steel', 8, 42, 16, 22, 1, 1.6) + box('steel', 152, 42, 16, 22, 1, 1.6) + box(['#94a3b8', '#334155'], 36, 38, 104, 26, 2) + bumps(48, 60.5, 80, 9, 3) + box('die', 48, 38, 80, 19) + line('M8 28H168', TEAL, 1.6, '5 3') + good(88, 18, 9)
  ], [
    // 疊合之後，探針只碰得到最上面，中間層的焊墊封在裡面
    () => sub + [0, 1, 2, 3].map(k => bumps(40, 80 - k * 15, 96, 9, 2) + box(k === 1 || k === 2 ? 'hot' : 'hbm', 40, 67 - k * 15, 96, 11)).join('') + [64, 74, 84].map(x => pinTip(x, 21, 18)).join('') + line('M166 12L139 43', '#0f172a', 2.4) + bad(155, 56, 9),
    // 測試訊號從底層進入，經穿孔一路串到每一層；一條穿孔壞了，改走備援
    () => sub + [0, 1, 2, 3].map(k => bumps(40, 80 - k * 15, 96, 9, 2) + box('hbm', 40, 67 - k * 15, 96, 11)).join('') + [56, 77.3, 98.7, 120].map((x, i) => box(i === 2 ? 'hot' : 'cu', x - 2.5, 16, 5, 62.5, 0, 0.8)).join('') + line('M10 72H32M32 72H56M56 72V20', BLUE, 3) + [27.5, 42.5, 57.5, 72.5].map(y => dot([BLUE, '#ffffff'], 56, y, 4, 1.2)).join('') + arrow(12, 72, 38, 72, BLUE, 2.6) + xmark(98.7, 48, 6, RED) + line('M99 74H120V20H100', TEAL, 2.8) + `<path d="M98 20l8 -4.6v9.2z" fill="${TEAL}"/>` + good(156, 26, 9)
  ]];
  const rows = [0, 1].map(k => Math.max(...[0, 1, 2].map(i => para(0, 0, L(`v${i}${k}`), cw - 20, 12, INK, 'middle', 700).height)) + 26);
  const hh = Math.max(...[0, 1, 2].map(i => para(0, 0, L(`t${i}`), cw - 12, 13, INK, 'middle', 700).height)) + 16;
  const height = y0 + hh + rows[0] + rows[1] + 2 * (aH + 8) + 4;
  let svg = '', slim = '';
  [0, 1, 2].forEach(i => {
    const x = 16 + i * 206, cx = x + cw / 2;
    svg += card(x, y0, cw, height - y0) + para(cx, y0 + 21, L(`t${i}`), cw - 12, 13, INK, 'middle', 700).svg;
    let y = y0 + hh;
    [0, 1].forEach(k => {
      const c = k ? TEAL : RED;
      svg += box(k ? ['#ecfbf7', '#a5dccf'] : ['#fff4ea', '#f0c9a4'], x + 6, y, cw - 12, aH + 4, 6) + `<g transform="translate(${x + 10} ${y + 2})">${art[i][k]()}</g>`
        + t(cx, y + aH + 20, L(`k${k}`), 11, c, 'middle', 800) + para(cx, y + aH + 36, L(`v${i}${k}`), cw - 20, 12, INK, 'middle', 700).svg;
      y += aH + 8 + rows[k];
    });
  });
  // 手機版：每一欄改成一張卡片，圖在左、字在右，瓶頸往下接對策
  const nh = 30 + 2 * (aH + 4) + 16 + 8, ny = i => 1000 + i * (nh + 10);
  [0, 1, 2].forEach(i => {
    slim += card(1, ny(i), 342, nh) + t(12, ny(i) + 21, L(`t${i}`), 14, INK, 'start', 800);
    [0, 1].forEach(k => {
      const y = ny(i) + 30 + k * (aH + 20), c = k ? TEAL : RED, txt = L(`v${i}${k}`), v = yy => breakAt(200, yy, txt, ['上方晶片', '混合鍵合', '熱膨脹', '模塑底填', '碰不到', '備援'].find(w => txt.includes(w)) || [], 138, 13, INK, 'start', 700), h = v(0).height, ty = y + (aH + 4 - h - 20) / 2 + 11;
      slim += box(k ? ['#ecfbf7', '#a5dccf'] : ['#fff4ea', '#f0c9a4'], 7, y, cw - 12, aH + 4, 6) + `<g transform="translate(11 ${y + 2})">${art[i][k]()}</g>` + t(200, ty, L(`k${k}`), 12, c, 'start', 800) + v(ty + 20).svg + (k ? '' : go(99, y + aH + 5, 99, y + aH + 19, TEAL, 2.4));
    });
  });
  return { svg: `<g class="wide-only">${svg}</g><g class="phone-only">${slim}</g>`, height: height + 10, phone: [0, 1, 2].map(i => `0 ${ny(i) - 1} 344 ${nh + 2}`).join(';') };
}

// ch21 現場異常：上段是哭笑臉翹曲（室溫中央拱起 → 迴焊高溫邊緣翹起），第三格是裝上補強環、改用玻璃核心後的平整封裝；
// 下段左是微粒撐開的空洞、右是垂直熱耦合，各畫一組「異常 → 對策」。圖文沿用被取代的分支方框圖與正文
function warpFlip(spec, en, kit) {
  const { L, t, para, arrow } = tools(spec, en, kit);
  let svg = t(16, 27, L('root'), 14, INK, 'start', 800);
  const y0 = 38, cw = 172, xs = [23, 253, 445], half = 73, step = 16, top = y0 + 34;
  const inner = [];
  // A 哭臉：室溫下中央拱起
  const ca = xs[0] + cw / 2, ya = top + 82;
  let a = para(ca, top + 18, L('cry'), cw - 14, 12, INK, 'middle', 800).svg + line(`M${ca - 79} ${ya + 21}H${ca + 79}`, MUTED, 1.2, '4 3') + bowed(SUBSTRATE, ca, ya, half, 15, 9) + bowedDie('die', ca, ya, half, 15, 40, 17);
  for (let k = -4; k <= 4; k++) a += dot('al', ca + k * step, bowY(ya, half, 15, k * step) + 14.5, 5.2);
  const aT = para(ca, ya + 42, L('aT'), cw - 16, 11, INK_2);
  inner.push([a + aT.svg, ya + 42 + aT.height]);
  // B 笑臉：迴焊時邊緣翹起，中央壓扁、四角懸空
  const cb = xs[1] + cw / 2, yb = ya - 14, board = yb + 38, fb = u => bowY(yb, half, -15, u) + 9;
  let b = para(cb, top + 18, L('smile'), cw - 14, 12, INK, 'middle', 800).svg + t(cb, top + 33, L('reflow'), 11, RED, 'middle', 700) + box(['#dcfce7', GREEN], cb - 81, board, 162, 9);
  for (let k = -4; k <= 4; k++) {
    const x = cb + k * step, yt = fb(k * step), h = board - yt, edge = Math.abs(k) === 4;
    b += box('al', x - 5, board - 2, 10, 2, 0, 0.6);
    if (edge) b += dot('hot', x, yt + 5.4, 5.2); else if (Math.abs(k) > 1) b += oval('al', x, yt + h / 2, +(62 / Math.max(h, 11)).toFixed(1), +(h / 2).toFixed(1));
  }
  b += shape('hot', `M${cb - 25} ${fb(25).toFixed(1)}Q${cb} ${(2 * fb(0) - fb(25)).toFixed(1)} ${cb + 25} ${fb(25).toFixed(1)}Q${cb + 29} ${board - 4} ${cb + 25} ${board - 1}H${cb - 25}Q${cb - 29} ${board - 4} ${cb - 25} ${fb(25).toFixed(1)}Z`) + bowed(SUBSTRATE, cb, yb, half, -15, 9) + bowedDie('die', cb, yb, half, -15, 40, 17);
  const nw = para(cb - 81, board + 32, L('nwo'), 66, 11, RED, 'start', 700), br = para(cb - 3, board + 32, L('bridge'), 86, 11, RED, 'start', 700);
  b += `<path d="M${cb - 64} ${board + 11} V${board + 20} M${cb + 6} ${board + 11} L${cb + 16} ${board + 20}" stroke="${RED}"/>` + nw.svg + br.svg;
  inner.push([b, board + 32 + Math.max(nw.height, br.height)]);
  // C 對策：補強環壓住四邊，玻璃核心平整，錫球全部接好
  const cc = xs[2] + cw / 2, yc = ya - 6;
  let c = para(cc, top + 18, L('stiff'), cw - 14, 12, TEAL, 'middle', 800).svg + box(['#dcfce7', GREEN], cc - 81, board, 162, 9) + Array.from({ length: 9 }, (_, i) => dot('al', cc + (i - 4) * step, board - 6, 5.6)).join('') + box(SUBSTRATE, cc - half, yc, half * 2, 3) + box('glass', cc - half, yc + 3, half * 2, 11) + [-60, -40, -20, 0, 20, 40, 60].map(d => box('cu', cc + d - 2, yc + 3, 4, 11, 0, 0.6)).join('') + box(SUBSTRATE, cc - half, yc + 14, half * 2, 3)
    + box('die', cc - 40, yc - 17, 80, 17) + [-1, 1].map(s => box(['#cbd5e1', INK_2], cc + s * 65 - 8, yc - 20, 16, 20, 1, 1.6)).join('') + `<path d="M${cc + 65} ${top + 24} V${yc - 22}" stroke="${TEAL}"/>`;
  const l0 = para(cc, board + 32, L('l0'), cw - 16, 11.5, TEAL, 'middle', 700);
  c += l0.svg;
  inner.push([c, board + 32 + l0.height]);
  const bottom = Math.max(...inner.map(p => p[1]));
  svg += card(16, y0, 608, bottom - y0 + 6, '#ffffff', LINE) + xs.map((x, i) => card(x, top, cw, bottom - top, i === 2 ? '#ecfbf7' : i ? '#fff4ea' : '#ffffff', i === 2 ? '#a5dccf' : i ? '#f0c9a4' : LINE, 7)).join('') + inner.map(p => p[0]).join('');
  // 「翹曲反轉」寫在哭臉到笑臉的箭頭上方；手機上排在向下的箭頭旁
  const mid = (xs[0] + cw + xs[1]) / 2, ih = para(0, 0, L('inv'), en ? 56 : 50, 11, RED, 'middle', 700).height, inv = para(mid, ya - 2 - ih, L('inv'), en ? 56 : 50, 11, RED, 'middle', 700);
  svg += t(30, y0 + 22, L('b0'), 13, RED, 'start', 800) + inv.svg + `<g class="wide-only">${go(xs[0] + cw + 5, ya, xs[1] - 5, ya, RED, 2.8) + go(xs[1] + cw + 2, ya, xs[2] - 2, ya, TEAL, 2.4)}</g>`;
  // 下段
  const y2 = bottom + 18, pw = 299, aw = 132, aH = 104;
  const flank = [
    // 微粒頂住上面那片晶圓：剛性的矽整片跟著拱起（背面、氧化層、銅接點同一條曲線），撐出帳篷狀的空洞，洞裡的銅接點全部斷開
    [() => { const cu = [8, 24, 40, 56, 72, 88, 104, 120], up = x => 14 * Math.max(0, 1 - ((x - 66) / 48) ** 2), arch = (m, y, h) => shape(m, `M0 ${y}H18Q66 ${y - 28} 114 ${y}H132v${h}H114Q66 ${y + h - 28} 18 ${y + h}H0Z`);
      const pad = x => { const l = (62 - up(x - 4)).toFixed(1), r = (62 - up(x + 4)).toFixed(1); return shape('cu', `M${x - 4} ${l}L${x + 4} ${r}v-12L${x - 4} ${(l - 12).toFixed(1)}Z`, 0.8); };
      return box('si', 0, 74, 132, 24) + box('ox', 0, 62, 132, 12) + cu.map(x => box('cu', x - 4, 62, 8, 12, 0, 0.8)).join('') + arch('si', 28, 22) + arch('ox', 50, 12) + cu.map(pad).join('') + shape(['#ffffff', '#c2410c'], 'M18 62Q66 34 114 62Z', 1.6) + dot('dark', 66, 55, 7) + bad(119, 13, 10); },
    // 貼合前在機台內刷洗並以電漿活化，兩面才接觸
    () => box('si', 8, 22, 116, 9, 1) + box('ox', 8, 31, 116, 8) + [18, 38, 58, 78, 98, 114].map(x => box('cu', x - 4, 31, 8, 8, 0, 0.8)).join('') + box('ox', 8, 70, 116, 8) + [18, 38, 58, 78, 98, 114].map(x => box('cu', x - 4, 70, 8, 8, 0, 0.8)).join('') + box('si', 8, 78, 116, 20)
      + box('steel', 14, 45, 30, 9, 3) + [18, 24, 30, 36, 41].map(x => line(`M${x} 54v7`, INK_2, 2)).join('') + shape('water', 'M10 69q8 -8 18 -6 14 -3 22 6Z') + dot('dark', 53, 56, 2.6) + go(48, 60, 58, 48, INK_2, 1.6) + box('dark', 72, 43, 50, 6, 2) + [78, 88, 98, 108, 116].map(x => line(`M${x} 52v13`, '#6d28d9', 2, '3 2.5')).join('') + [83, 103].map(x => dot(['#ede9fe', '#6d28d9'], x, 58, 3)).join('') + go(66, 3, 66, 18, TEAL, 2.4)],
    // 底層的熱往上烤到上方的晶粒；晶粒與金屬蓋之間的導熱材被擠到外面，留下空洞，熱就停在那裡
    [() => box(SUBSTRATE, 0, 88, 132, 10) + balls(16, 85, 100, 10, 2.6) + shape('steel', 'M3 24H129V88H122V31H10V88H3Z') + box('hot', 14, 62, 104, 20) + balls(28, 58.5, 76, 8, 3) + box(['#fed7aa', '#c2410c'], 28, 39, 76, 16) + box(['#ffffff', '#c2410c'], 28, 31, 76, 8, 0, 1) + [[23, 11], [49, 10], [73, 10], [98, 11]].map(([x, w]) => box('al', x, 31, w, 8, 2)).join('') + [41.5, 66, 90.5].map(x => go(x, 76, x, 38.5, '#c2410c', 3)).join('') + bad(119, 11, 10),
    // 兩側補結構矽、加導熱矽穿孔，頂部用銦片接到冷板；熱走進冷板，由水帶走
    () => box(SUBSTRATE, 0, 88, 132, 10) + balls(16, 85, 100, 10, 2.6) + box('hot', 14, 62, 104, 20) + box('si', 14, 40, 22, 22) + box('si', 96, 40, 22, 22) + box('die', 36, 40, 60, 22) + [48, 58, 74, 84].map(x => box('cu', x - 2.5, 40, 5, 22, 0, 0.7)).join('') + box('al', 14, 34, 104, 6) + box('steel', 6, 12, 120, 22, 2) + [18.5, 39, 59.5, 80, 100.5].map(x => box('water', x, 16, 13, 9, 2)).join('') + [25, 66, 107].map(x => go(x, 76, x, 26.5, '#c2410c', 2.8)).join('')]
  ];
  const leaf = ['l1', 'l2'].map(k => para(0, 0, L(k), pw - 24, 11.5, TEAL, 'middle', 700).height), h2 = 34 + aH + 14 + Math.max(...leaf);
  ['b1', 'b2'].forEach((k, i) => {
    const x = 16 + i * 309;
    svg += card(x, y2, pw, h2) + t(x + 14, y2 + 22, L(k), 13, RED, 'start', 800);
    [0, 1].forEach(j => { const px = x + 6 + j * 149; svg += box(j ? ['#ecfbf7', '#a5dccf'] : ['#fff4ea', '#f0c9a4'], px, y2 + 32, aw + 6, aH, 6) + `<g transform="translate(${px + 3} ${y2 + 34})">${flank[i][j]()}</g>`; });
    svg += arrow(x + 145, y2 + 84, x + 154, y2 + 84, TEAL, 2.2) + para(x + pw / 2, y2 + 34 + aH + 18, L(`l${i + 1}`), pw - 24, 11.5, TEAL, 'middle', 700).svg;
  });
  const tile = x => `${x - 1} ${top - 1} ${cw + 2} ${(bottom - top + 2).toFixed(1)}`;
  return { svg, height: y2 + h2 + 10, phone: `15 10 230 22;28 43 220 22;${tile(xs[0])};v ${mid - 26.5} ${(ya - 14 - ih).toFixed(1)} 53 ${(ih + 4).toFixed(1)};${tile(xs[1])};v ${tile(xs[2])};15 ${(y2 - 1).toFixed(1)} 301 ${(h2 + 2).toFixed(1)};324 ${(y2 - 1).toFixed(1)} 301 ${(h2 + 2).toFixed(1)}` };
}

// ── 小場景：先進封裝的挑戰（左邊是單顆或理想狀況，右邊是整合之後的難處）──
const BASE = box(SUBSTRATE, 10, 72, 130, 8) + balls(14, 83, 122, 10, 3);
// 單顆晶粒：熱直接往上散
const heatFromOneDie = () => BASE + box('hot', 45, 56, 60, 16) + [55, 75, 95].map(x => go(x, 52, x, 16, WARM, 2.6)).join('') + line('M38 60c-8 0 -8 -10 -16 -10M112 60c8 0 8 -10 16 -10', WARM, 1.8);
// 疊起來之後：底層的熱要穿過上面每一層
const heatTrappedStack = () => BASE + box('hot', 35, 56, 80, 14) + [0, 1, 2].map(k => balls(35, 53.5 - k * 15, 80, 9, 2) + box([['#fed7aa', WARM], ['#ffedd5', WARM], 'hbm'][k], 35, 40 - k * 15, 80, 11)).join('') + [55, 75, 95].map((x, i) => go(x, 66, x, 53, WARM, 2.8) + line(`M${x} 48V${38 - (i % 2) * 2}`, WARM, 1.4, '3 3')).join('') + go(31, 62, 14, 56, WARM, 1.8) + go(119, 62, 136, 56, WARM, 1.8);
// 矽、銅、基板受同樣的熱，伸長的量不同
const unevenExpansion = () => [[14, 'die', 41, 6], [36, 'cu', 41, 20], [58, SUBSTRATE, 41, 34]].map(([y, m, w, d]) => box(m, 75 - w, y, 2 * w, 14, 1) + box(['#fff4ea', WARM], 75 + w, y, d / 2, 14, 0, 1) + box(['#fff4ea', WARM], 75 - w - d / 2, y, d / 2, 14, 0, 1)).join('') + [21, 43, 65].map((y, i) => { const e = 41 + [3, 10, 17][i]; return go(75 + e - 8, y, 75 + e + 9, y, WARM, 2.2) + go(75 - e + 8, y, 75 - e - 9, y, WARM, 2.2); }).join('') + heat(63, 88, 24, 10);
// 受熱時基板伸得比矽多，邊緣往上翹（笑臉）；小封裝幾乎是平的，大封裝同樣的曲率就翹得很高
const warpBySize = () => line('M8 31H142', SLATE, 1, '4 3') + bowed(SUBSTRATE, 75, 23, 24, -1.6, 6) + bowedDie('die', 75, 23, 24, -1.6, 14, 8) + line('M8 83H142', SLATE, 1, '4 3') + bowed(SUBSTRATE, 75, 54, 66, -20, 8) + [-36, 0, 36].map(d => shape('die', `M${75 + d - 14} ${bowY(54, 66, -20, d - 14).toFixed(1)}L${75 + d + 14} ${bowY(54, 66, -20, d + 14).toFixed(1)}v-9L${75 + d - 14} ${(bowY(54, 66, -20, d - 14) - 9).toFixed(1)}Z`)).join('') + [-1, 1].map(s => go(75 + s * 60, 74, 75 + s * 60, 66, WARM, 2.2) + go(75 + s * 60, 74, 75 + s * 60, 82, WARM, 2.2)).join('');
// 疊之前：每顆晶粒的焊墊都露在外面，探針碰得到
const probeOneDie = () => box('dark', 28, 8, 94, 10, 2) + [40, 57.5, 75, 92.5, 110].map(x => line(`M${x} 18V50L${x - 3} 57`, INK, 2) + box('al', x - 7, 57, 10, 4, 0, 0.9)).join('') + box('die', 22, 61, 106, 18, 1) + good(134, 40);
// 疊之後：中間晶片的焊墊封在裡面
const probeMissesMiddle = () => BASE + [0, 1, 2].map(k => balls(35, 69.5 - k * 17, 80, 9, 2.4) + box(k === 1 ? 'hot' : 'hbm', 35, 54 - k * 17, 80, 13)).join('') + [48, 56, 64].map(x => line(`M${x + 1} 4V13L${x - 1} 19`, INK, 2)).join('') + line('M142 10L118 41', INK, 2.4) + bad(132, 52, 9) + line('M43 43.5H107', WARM, 1.6, '3 3');
const chipGrid = (x, y, hit) => [0, 1, 2, 3, 4, 5].map(k => box(k === hit ? 'hot' : hit < 0 ? 'die' : ['#dbe2ea', '#94a3b8'], x + (k % 3) * 36, y + Math.floor(k / 3) * 32, 28, 24, 2)).join('') + [0, 1].map(r => [0, 1].map(c => line(`M${x + 28 + c * 36} ${y + 12 + r * 32}h8`, BLUE, 2.4)).join('')).join('') + [0, 1, 2].map(c => line(`M${x + 14 + c * 36} ${y + 24}v8`, BLUE, 2.4)).join('');
const tickAt = (x, y) => line(`M${x - 6} ${y}l4 4.5 8 -9`, '#115e59', 2.4);
// 每顆晶片、每個接點都好，整個封裝才算好
const allChipsGood = () => box('steel', 14, 8, 122, 74, 5) + chipGrid(25, 17, -1) + [0, 1, 2, 3, 4, 5].map(k => tickAt(39 + (k % 3) * 36, 29 + Math.floor(k / 3) * 32)).join('');
// 一顆失敗，整個封裝跟著報廢
const oneChipKillsAll = () => box(['#fde0cc', WARM], 14, 8, 122, 74, 5, 2.4) + chipGrid(25, 17, 4) + line('M69 55l12 12m0 -12l-12 12', WARM, 3) + bad(133, 12, 9);

// ── 小場景：異質整合定律 ──
// 節距越小，單位面積的接點數以平方反比往上衝
const densityByPitch = () => axes(20, 8, 118, 68) + plot(30, 10, 98, 64, u => Math.min(1, 0.028 / (0.165 + u * 0.95) ** 2), BLUE, 2.8) + [[118, 58, 1], [72, 50, 2], [46, 12, 4]].map(([x, y, n]) => box(['#ffffff', '#46566c'], x - 9, y - 9, 18, 18, 0, 1) + Array.from({ length: n * n }, (_, k) => dot(['#c2410c', ''], x - 9 + (18 / n) * (k % n + 0.5), y - 9 + (18 / n) * (Math.floor(k / n) + 0.5), 5.4 / n + 0.5, 0)).join('')).join('');
// 同樣大小的三塊面積，接點越來越密
const denserContacts = () => [[2, 6], [5, 2.6], [11, 1.15]].map(([n, r], i) => { const x = 6 + i * 48, y = 25; return box('ox', x, y, 40, 40, 1) + Array.from({ length: n * n }, (_, k) => dot(['#c2410c', ''], x + (40 / n) * (k % n + 0.5), y + (40 / n) * (Math.floor(k / n) + 0.5), r, 0)).join(''); }).join('') + go(16, 77, 134, 77, TEAL, 2.2);
// 冷板貼在最上層：中間只有一層薄薄的導熱材
const COOLER = box('steel', 25, 3, 100, 19, 2) + [33, 51, 69, 87, 105].map(x => box('water', x, 6.5, 12, 8, 2)).join('') + box('al', 33, 22, 84, 3, 0, 1);
const TIERS = ms => ms.map((m, k) => box(m, 33, 67 - k * 14, 84, 12) + (k ? line(`M33 ${80 - k * 14}H117`, '#46566c', 1, '2 3') : '')).join('');
// 高功耗層埋在最下面：熱要穿過上方每一層才到散熱器
const hotLayerBuried = () => COOLER + TIERS(['hot', ['#fdc99a', WARM], ['#fee0c4', WARM], ['#fff1e4', WARM]]) + [57, 75, 93].map(x => go(x, 74, x, 16, WARM, 2)).join('') + box(SUBSTRATE, 15, 79, 120, 7);
// 高功耗層移到最上面，貼著散熱器
const hotLayerOnTop = () => COOLER + TIERS(['hbm', 'hbm', 'hbm', 'hot']) + [57, 75, 93].map(x => go(x, 33, x, 16, WARM, 3.4)).join('') + box(SUBSTRATE, 15, 79, 120, 7) + good(133, 35);
// 封裝越長，翹曲高度以邊長的平方增加
const bowByLength = () => axes(14, 8, 126, 72) + plot(14, 14, 112, 66, u => u * u, WARM, 2.4) + [[38, 62, 8, 0.3], [60, 46, 14, 0.6], [78, 22, 24, 0.92]].map(([x, y, h, u]) => { const r = h * h * 0.018; return bowed(SUBSTRATE, x, y, h, r, 4) + bowedDie('die', x, y, h, r, h * 0.55, 5) + dot(['#ffffff', WARM], 14 + 112 * u, 80 - 66 * u * u, 3.4, 1.8); }).join('');
// 玻璃核心基板又硬又平，尺寸再大也不翹
const glassCoreFlat = () => line('M8 74H142', SLATE, 1, '4 3') + box(SUBSTRATE, 10, 46, 130, 4) + box('glass', 10, 50, 130, 14) + [22, 40, 58, 76, 94, 112, 130].map(x => box('cu', x - 2, 50, 4, 14, 0, 0.7)).join('') + box(SUBSTRATE, 10, 64, 130, 4) + box('die', 20, 30, 32, 13) + box('die', 59, 30, 32, 13) + box('die', 98, 30, 32, 13) + [20, 59, 98].map(x => balls(x, 44.5, 32, 5, 1.8)).join('') + balls(12, 71.5, 126, 11, 3) + good(75, 15);

export const PICTORIALS = { splitChip, interposerTypes, bondingPitch, fanOutSteps, chipletYield, stackFixes, warpFlip, heatFromOneDie, heatTrappedStack, unevenExpansion, warpBySize, probeOneDie, probeMissesMiddle, allChipsGood, oneChipKillsAll, densityByPitch, denserContacts, hotLayerBuried, hotLayerOnTop, bowByLength, glassCoreFlat };
export { splitChip, interposerTypes, bondingPitch, fanOutSteps, chipletYield, stackFixes, warpFlip };
