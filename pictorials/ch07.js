// ch07 的段落實物示意圖繪製函式（自 pictorials.js 依章拆出）；共用配色與工具在 pictorials/shared.js。
// 章節頁經 section-diagrams.js 的 loadSectionDiagrams 只載入本章這一檔。
import { box, shape, go } from './scenes.js';
import {
  INK,
  INK_2,
  MUTED,
  LINE,
  TEAL,
  BLUE,
  AMBER,
  AMBER_L,
  AMBER_XL,
  PINK,
  RED,
  SI,
  RESIST,
  VIOLET,
  ionGlyph,
  tools,
  COPPER,
  card,
  textW,
  lawColumns,
  thinArrow,
  mixColor,
  COLD,
  HOT
} from './shared.js';


// ch07 劑量與能量：2×2 剖面；往右能量越高、打得越深，往下劑量越高、原子越多（深度與數量互不影響）
function doseEnergy(spec, en, kit) {
  const { L, t, para, arrow } = tools(spec, en, kit);
  const cx = [180, 400], cy = [86, 190], w = 200, h = 88;
  let svg = t(390, 22, L('energy'), 13, INK, 'middle', 700) + arrow(200, 34, 580, 34, TEAL, 1.6);
  const eDef = para(390, 52, `${L('energyDef')}${en ? '. ' : '，'}${L('energySets')}`, 380, 10.5, INK_2);
  svg += eDef.svg;
  svg += t(80, 92, L('dose'), 13, INK, 'middle', 700) + arrow(150, 86, 150, 270, TEAL, 1.6);
  // 中文定義在「每單位面積」後換行，不把「打進」拆成兩行（審查意見）
  const doseDef = L('doseDef');
  const dDef = en ? para(80, 112, doseDef, 110, 10.5, INK_2) : { svg: t(80, 112, doseDef.slice(0, 5), 10.5, INK_2) + t(80, 125.65, doseDef.slice(5), 10.5, INK_2), height: 27.3 };
  const dSets = para(80, 116 + dDef.height, L('doseSets'), 110, 10.5, INK_2);
  svg += dDef.svg + dSets.svg;
  // 每格：矽的剖面，點是打進去的原子；淺／深由能量決定，多／少由劑量決定；打得越深，分布也略寬
  [0, 1].forEach(r => [0, 1].forEach(c => {
    const x = cx[c], y = cy[r], n = r ? 26 : 8, depth = c ? 58 : 22, spread = c ? 4.5 : 3;
    svg += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#e2e8f0" stroke="${INK_2}"/><path d="M${x} ${y} h${w}" stroke="${INK}" stroke-width="2"/>`;
    for (let k = 0; k < n; k++) svg += `<circle cx="${(x + 12 + (k + 0.5) * (176 / n)).toFixed(1)}" cy="${y + depth + ((k * 7) % 5) * spread - 2 * spread}" r="3" fill="${BLUE}"/>`;
  }));
  const deeper = para(390, 302, L('deeperNotMore'), 420, 11, PINK, 'middle', 600);
  const count = para(390, 304 + deeper.height, L('countByDose'), 420, 10.5, INK_2);
  svg += deeper.svg + count.svg;
  return { svg, height: Math.ceil(304 + deeper.height + count.height + 4) };
}

// ch07 熱預算：同一顆電晶體經過三次高溫，源汲極一次比一次深、寬，最後在閘極下方靠近；底部是製程順序的冷暖色帶（2.27.0）
function thermalBudget(spec, en, kit) {
  const { L, t, para, arrow, icon } = tools(spec, en, kit);
  const head = para(320, 22, `${L('everyHot')}${en ? ' ' : '，'}${L('diffuse')}`, 560, 12, INK, 'middle', 700);
  let svg = head.svg;
  const top = 22 + head.height + 26;
  const w = 168, xs = [16, 236, 456];
  const stages = [[0, 16], [8, 28], [14, 42]];
  stages.forEach(([g, d], i) => {
    const x = xs[i], s = top + 24;
    svg += `<rect x="${x}" y="${s}" width="${w}" height="74" fill="#e2e8f0" stroke="${INK_2}"/>`
      + `<rect x="${x + 64}" y="${s - 4}" width="40" height="4" fill="#dbeafe" stroke="#3b82f6" stroke-width=".8"/><rect x="${x + 64}" y="${s - 24}" width="40" height="20" rx="2" fill="#fbcfe8" stroke="#be185d"/>`;
    // 擴散往各方向都一樣：內外兩側外擴相同的量；虛線是前一格的輪廓（審查意見）
    // 摻雜區用本章佈植圖的洋紅色；範圍越大、同樣的原子攤得越開，顏色越淡
    const region = (xa, xb, dd, dashed) => `<path d="M${xa} ${s} V${s + dd - 8} q0 8 8 8 H${xb - 8} q8 0 8 -8 V${s}${dashed ? '' : ' Z'}" fill="${dashed ? 'none' : ['#d592b4', '#dcacc5', '#e2bfd1'][i]}" stroke="${PINK}"${dashed ? ' stroke-dasharray="3 2"' : ''}/>`;
    const pair = (gg, dd, dashed) => region(x + 24 - gg, x + 66 + gg, dd, dashed) + region(x + 102 - gg, x + 144 + gg, dd, dashed);
    svg += pair(g, d, false) + (i ? pair(stages[i - 1][0], stages[i - 1][1], true) : '');
    if (i < 2) svg += arrow(x + w + 8, s + 37, xs[i + 1] - 8, s + 37, AMBER, 1.8) + icon('heat', x + w + 15, s + 4, 22, AMBER);
  });
  const s = top + 24;
  svg += t(xs[0] + 45, s + 92, L('source'), 10.5, PINK, 'middle', 600) + t(xs[0] + 123, s + 92, L('drain'), 10.5, PINK, 'middle', 600);
  const adds = para(xs[1] + w / 2, s + 92, L('adds'), w, 11, INK, 'middle', 600);
  const distort = para(xs[1] + w / 2, s + 94 + adds.height, L('distort'), w, 10.5, INK_2);
  const deep = para(xs[2] + w / 2, s + 92, L('tooDeep'), w, 11, INK, 'middle', 600);
  const leak = para(xs[2] + w / 2, s + 94 + deep.height, L('leak'), w, 11, RED, 'middle', 700);
  svg += adds.svg + distort.svg + deep.svg + leak.svg;
  // 製程順序色帶（2.27.0 併入「高溫步驟要盡量排在前面」）：由暖到冷，越後面越冷；直立虛線之後有了金屬導線，溫度大幅降低。
  // 技術審查：不畫長條、不標溫度、不畫累計
  const by = s + 94 + Math.max(adds.height + distort.height, deep.height + leak.height) + 40, mx = 404;
  svg += t(16, by - 12, L('order'), 11.5, INK, 'start', 700) + arrow(16 + textW(L('order'), 11.5) + 10, by - 16, 624, by - 16, INK_2, 1.4);
  for (let k = 0; k < 38; k++) {
    const x = 16 + k * 16, f = x + 8 < mx ? 1 - 0.5 * (x + 8 - 16) / (mx - 16) : 0.16 - 0.12 * (x + 8 - mx) / (624 - mx);
    svg += `<rect x="${x}" y="${by}" width="16.4" height="18" fill="${mixColor(COLD, HOT, f)}"/>`;
  }
  svg += `<rect x="16" y="${by}" width="608" height="18" fill="none" stroke="${INK_2}"/><path d="M${mx} ${by - 8} V${by + 28}" stroke="${INK}" stroke-width="1.4" stroke-dasharray="4 3"/>`;
  const e1 = para(20, by + 36, L('early'), mx - 40, 10.5, RED, 'start', 700), e2 = para(20, by + 36 + e1.height, L('cooler'), mx - 40, 10.5, INK_2, 'start');
  const m1 = para(mx + 8, by + 36, L('metal'), 624 - mx - 12, 10.5, INK, 'start', 700), m2 = para(mx + 8, by + 36 + m1.height, L('drop'), 624 - mx - 12, 10.5, BLUE, 'start', 700);
  svg += e1.svg + e2.svg + m1.svg + m2.svg;
  return { svg, height: Math.ceil(by + 36 + Math.max(e1.height + e2.height, m1.height + m2.height) + 4) };
}

// ch07 為什麼要佈植：兩格同樣的遮罩開口。左：早期把晶圓放在高溫的雜質氣體裡，表面最濃、往下往兩側漸淡，還擴到遮罩底下；
// 右：現代用離子佈植，離子束平行射入，摻雜只在開口內、深度一定、邊緣窄。技術審查：不畫槍
function diffuseVsImplant(spec, en, kit) {
  const { L, t, para, icon } = tools(spec, en, kit);
  const pw = 296, xs = [16, 328], o = 40, H = 88;
  const titles = ['early', 'modern'].map(k => para(0, 0, L(k), pw - 24, 12, INK, 'middle', 800));
  const th = Math.max(...titles.map(p => p.height)), T = 30 + th + 76;
  const foot = ['hard', 'place'].map(k => para(0, 0, L(k), pw - 24, 11.5, INK, 'middle', 800)), fh = Math.max(...foot.map(p => p.height));
  const ch = T + H + 24 + fh + 6 - 12;
  let svg = '';
  xs.forEach((x, i) => {
    const cx = x + pw / 2;
    svg += card(x, 12, pw, ch, '#ffffff', LINE) + para(cx, 32, L(i ? 'modern' : 'early'), pw - 24, 12, i ? TEAL : AMBER, 'middle', 800).svg
      + `<rect x="${x + 12}" y="${T}" width="${pw - 24}" height="${H}" fill="#e2e8f0" stroke="${INK_2}"/>`;
    if (!i) {
      // 雜質由表面往下、往兩側擴散，越外圈越淡，擴到遮罩底下
      svg += [[o + 50, 58, 0.12], [o + 34, 44, 0.2], [o + 20, 30, 0.32], [o + 8, 17, 0.5]].map(([rx, ry, op]) => `<path d="M${cx - rx} ${T} A${rx} ${ry} 0 0 0 ${cx + rx} ${T} Z" fill="${PINK}" fill-opacity="${op}"/>`).join('')
        + [0, 1, 2].map(k => `<path d="M${x + 24} ${T - 50 + k * 13} q12 -7 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0" fill="none" stroke="${RED}" stroke-opacity=".55" stroke-width="1.4"/>`).join('')
        + [[x + 60, T - 44], [x + 112, T - 30], [x + 170, T - 46], [x + 214, T - 28], [x + 250, T - 40], [x + 88, T - 22]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="2.6" fill="${PINK}"/>`).join('')
        + icon('heat', x + pw - 40, T - 70, 20, RED) + t(x + 18, T - 60, L('gas'), 10.5, RED, 'start', 700)
        + t(cx, T + 76, L('slow'), 10.5, PINK, 'middle', 700);
    } else {
      // 離子束平行射入：打在遮罩上的停在遮罩表面，開口內的進到矽裡固定深度
      svg += `<rect x="${cx - o - 2}" y="${T}" width="${2 * o + 4}" height="44" rx="3" fill="${PINK}" fill-opacity=".14"/>` + [1, 2].map(k => `<rect x="${cx - o - 2 + k * 2}" y="${T + 12 + k * 4}" width="${2 * o + 4 - k * 4}" height="${30 - k * 8}" rx="3" fill="${PINK}" fill-opacity="${[0, 0.3, 0.5][k]}"/>`).join('')
        + Array.from({ length: 9 }, (_, k) => { const ax = x + 36 + k * 28, inside = Math.abs(ax - cx) < o; return thinArrow(ax, T - 52, ax, inside ? T + 22 : T - 11, PINK, 1.2); }).join('')
        + t(x + 18, T - 60, L('shot'), 10.5, PINK, 'start', 700);
    }
    svg += `<rect x="${x + 12}" y="${T - 10}" width="${pw / 2 - 12 - o}" height="10" fill="#94a3b8" stroke="${INK_2}"/><rect x="${cx + o}" y="${T - 10}" width="${pw / 2 - 12 - o}" height="10" fill="#94a3b8" stroke="${INK_2}"/>`
      + t(x + 20, T + H - 8, L('si'), 10, INK_2, 'start', 600)
      + para(cx, T + H + 24, L(i ? 'place' : 'hard'), pw - 24, 11.5, i ? TEAL : RED, 'middle', 800).svg;
  });
  return { svg, height: 12 + ch + 8 };
}

// ch07 退火：取代 A–D 流程方框，四句與兩個註記全部保留。上半是兩個晶格小方陣：離子撞亂晶格、雜質卡在格點之間 → 退火加熱 →
// 晶格修復、雜質坐上格點（活化）；下半三欄依正文「從長到短」：爐管整批加熱、快速熱退火用強光、毫秒級只熱表面一薄層。不放數字
function annealRepair(spec, en, kit) {
  const { L, t, para, arrow, icon } = tools(spec, en, kit);
  const sp = 18, cols = 6, rows = 4, lx = 84, rx = 438, ly = 76;
  // 位移乘 0.6：原子有位移但中心距至少一個直徑，不會疊在一起（G2 審查修正）
  const jit = [[3, -2], [-4, 3], [5, 4], [-2, -5], [4, -3], [-5, 2], [2, 5], [-3, -4], [6, 1], [-4, -2], [1, 4], [5, -5]].map(([a, b]) => [a * 0.6, b * 0.6]);
  let svg = '';
  // 左：撞亂的晶格，兩個空位、雜質卡在格點之間
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    if ((r === 1 && c === 2) || (r === 2 && c === 4)) continue;
    const [dx, dy] = jit[(r * cols + c) % jit.length];
    svg += `<circle cx="${lx + c * sp + dx}" cy="${ly + r * sp + dy}" r="5.5" fill="${SI}" stroke="${INK_2}"/>`;
  }
  svg += [[lx + 1.5 * sp, ly + 0.5 * sp], [lx + 3.5 * sp, ly + 2.5 * sp], [lx + 2.35 * sp, ly + 1.35 * sp]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="5.5" fill="${BLUE}" stroke="${INK}"/>`).join('')
    + [0, 1, 2].map(k => thinArrow(lx - 30 + k * 26, ly - 48, lx + 4 + k * 30, ly - 10, PINK, 1.3)).join('');
  // 右：修復好的晶格，雜質坐上格點
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const dope = (r === 1 && c === 2) || (r === 2 && c === 4) || (r === 2 && c === 0);
    svg += `<circle cx="${rx + c * sp}" cy="${ly + r * sp}" r="5.5" fill="${dope ? BLUE : SI}" stroke="${dope ? INK : INK_2}"/>`;
  }
  const lw = (cols - 1) * sp, mid = (lx + lw + rx) / 2;
  svg += para(lx + lw / 2, 26, L('ions'), 220, 11, PINK, 'middle', 700).svg
    + arrow(lx + lw + 26, ly + 27, rx - 26, ly + 27, RED, 2.2) + icon('thermometer', mid - 10, ly - 4, 20, RED)
    + para(mid, ly + 52, L('heat'), 150, 11, RED, 'middle', 700).svg;
  const k1 = para(lx + lw / 2, ly + 3 * sp + 30, L('knock'), 210, 11, INK, 'middle', 700), k2 = para(lx + lw / 2, ly + 3 * sp + 30 + k1.height, L('notYet'), 210, 10.5, INK_2);
  const r1 = para(rx + lw / 2, ly + 3 * sp + 30, L('repair'), 210, 11, INK, 'middle', 700), r2 = para(rx + lw / 2, ly + 3 * sp + 30 + r1.height, L('active'), 210, 10.5, TEAL, 'middle', 700);
  svg += k1.svg + k2.svg + r1.svg + r2.svg;
  // 下半：三種退火從長到短
  const oy = ly + 3 * sp + 30 + Math.max(k1.height + k2.height, r1.height + r2.height) + 26;
  const head = para(320, oy, L('order'), 560, 12, INK, 'middle', 800);
  svg += head.svg + arrow(40, oy + head.height + 2, 600, oy + head.height + 2, MUTED, 1.4);
  const top = oy + head.height + 14, cw = 196, gap = 10, xs = [0, 1, 2].map(i => 16 + i * (cw + gap));
  const sets = [['furnace', 'fTime'], ['rta', 'rTime', 'lamp'], ['ms', 'msTime', 'msSrc', 'surface']];
  const blocks = sets.map(keys => keys.map((k, j) => para(0, 0, L(k), cw - 20, j ? 10.5 : 11.5, INK, 'middle', j ? 600 : 700)));
  const textH = Math.max(...blocks.map(b => b.reduce((s, p) => s + p.height, 0))), ch = 84 + textH + 10;
  const warm = '#fdba74';
  xs.forEach((x, i) => {
    const c = x + cw / 2;
    svg += card(x, top, cw, ch, '#ffffff', LINE);
    if (i === 0) svg += `<rect x="${x + 22}" y="${top + 14}" width="${cw - 44}" height="44" rx="22" fill="${AMBER_XL}" stroke="${AMBER}"/>`
      + Array.from({ length: 9 }, (_, k) => `<rect x="${x + 50 + k * 12}" y="${top + 22}" width="3" height="28" fill="${warm}" stroke="${RED}" stroke-width=".6"/>`).join('')
      + `<path d="M${x + 44} ${top + 52} H${x + cw - 44}" stroke="${INK_2}" stroke-width="1.4"/>` + [0, 1, 2, 3, 4, 5].map(k => `<path d="M${x + 36 + k * 24} ${top + 64} q6 4 12 0 t12 0" fill="none" stroke="${RED}" stroke-width="1.2"/>`).join('');
    if (i === 1) svg += `<rect x="${c - 52}" y="${top + 54}" width="104" height="7" fill="${warm}" stroke="${RED}" stroke-width=".8"/>`
      + [-40, -20, 0, 20, 40].map(d => `<circle cx="${c + d}" cy="${top + 22}" r="6" fill="${AMBER_L}" stroke="${AMBER}"/>` + thinArrow(c + d, top + 30, c + d, top + 50, AMBER, 1.1)).join('');
    if (i === 2) svg += `<rect x="${c - 52}" y="${top + 52}" width="104" height="12" fill="#e2e8f0" stroke="${INK_2}"/><rect x="${c - 52}" y="${top + 52}" width="104" height="2.6" fill="${RED}"/>`
      + `<rect x="${c - 14}" y="${top + 12}" width="28" height="14" rx="2" fill="${INK_2}"/><path d="M${c - 3} ${top + 26} L${c - 34} ${top + 51} H${c + 34} L${c + 3} ${top + 26} Z" fill="${RED}" fill-opacity=".22"/>`;
    let yy = top + 84 + 10;
    blocks[i].forEach((p, j) => { svg += para(c, yy, L(sets[i][j]), cw - 20, j ? 10.5 : 11.5, j === 1 ? RED : j ? INK_2 : INK, 'middle', j === 1 ? 700 : j ? 400 : 700).svg; yy += p.height; });
  });
  return { svg, height: top + ch + 10 };
}

// ch07 定量物理定律：上半把四種退火放在對數時間軸上，時間越短、受熱的厚度越薄（4.5.0 補上時間軸）；
// 下半是背面供電的奈秒雷射退火：左邊剖面、右邊同一個深度的溫度曲線
function annealLaws(spec, en, kit) {
  const { L, t, para, arrow, lead, icon } = tools(spec, en, kit);
  // 每十倍時間一格 39；秒數取自本段表格：十的三次方、一、十的負三次方、十的負八次方
  const cw = 116, at = e => 84 + (3 - e) * 42, xs = [3, 0, -3, -8].map(at), hot = '#fdba74', cool = '#e2e8f0';
  const nh = Math.max(...[0, 1, 2, 3].map(i => para(0, 0, L(`f${i}`), cw - 4, 11.5, INK, 'middle', 700).height)), axis = 98 + nh + 14, py = axis + 46;
  const lampRow = c => [-30, -10, 10, 30].map(d => `<circle cx="${c + d}" cy="22" r="6" fill="${AMBER_XL}" stroke="${AMBER}"/><path d="M${c + d} 31 v8" stroke="${AMBER}" stroke-width="1.4"/>`).join('');
  const source = [
    // 爐管：整批晶圓立在舟上，慢慢烤透
    c => `<rect x="${c - 50}" y="14" width="100" height="32" rx="16" fill="${AMBER_XL}" stroke="${AMBER}" stroke-width="1.3"/>` + Array.from({ length: 8 }, (_, k) => `<rect x="${c - 33 + k * 9}" y="19" width="3.4" height="20" rx="1.7" fill="${hot}" stroke="${RED}" stroke-width=".7"/>`).join('') + `<path d="M${c - 38} 41 h76" stroke="${INK_2}" stroke-width="1.6"/>`,
    lampRow,
    // 閃光燈：一整條燈管瞬間放光
    c => `<rect x="${c - 42}" y="14" width="84" height="11" rx="5.5" fill="${AMBER_L}" stroke="${AMBER}"/><path d="M${c + 2} 27 l-7 8 h9 l-6 8" fill="none" stroke="${RED}" stroke-width="1.8" stroke-linejoin="round"/>` + [-30, 30].map(d => `<path d="M${c + d} 29 v10" stroke="${AMBER}" stroke-width="1.4"/>`).join(''),
    // 雷射：一小塊光斑掃過表面
    c => `<rect x="${c - 15}" y="12" width="30" height="15" rx="2" fill="${INK_2}"/><path d="M${c - 5} 28 L${c - 9} 47 H${c + 9} L${c + 5} 28 Z" fill="#fecaca" stroke="${RED}" stroke-width=".8"/>`
  ];
  const deep = [30, 30, 8, 2.6];
  let svg = '';
  xs.forEach((c, i) => {
    svg += source[i](c) + `<rect x="${c - 44}" y="48" width="88" height="30" fill="${cool}" stroke="${INK_2}"/>`
      + (i === 3 ? `<rect x="${c - 10}" y="48" width="20" height="${deep[i]}" fill="${RED}"/>` : `<rect x="${c - 44}" y="48" width="88" height="${deep[i]}" fill="${i === 2 ? RED : hot}"${i < 2 ? ` stroke="${RED}"` : ''}/>`)
      + para(c, 97, L(`f${i}`), cw - 4, 11.5, i === 3 ? AMBER : INK, 'middle', 700).svg
      + `<path d="M${c} ${axis - 5} v10" stroke="${TEAL}" stroke-width="2"/>`;
  });
  // 時間軸：每一小格是十倍
  svg += arrow(26, axis, 614, axis, TEAL, 1.8) + Array.from({ length: 12 }, (_, k) => `<path d="M${at(3 - k)} ${axis - 2.5} v5" stroke="${TEAL}" stroke-width="1"/>`).join('') + icon('clock', 20, axis + 7, 18, TEAL);
  const power = (c, e) => `<text x="${c}" y="${axis + 22}" text-anchor="middle" fill="${TEAL}" font-size="13" font-weight="700">${L('ten')}<tspan dy="-6" font-size="11">${L(e)}</tspan><tspan dy="6"> ${L('sec')}</tspan></text>`;
  svg += power(xs[0], 'e3') + `<text x="${xs[1]}" y="${axis + 22}" text-anchor="middle" fill="${TEAL}" font-size="13" font-weight="700">${L('one')} ${L('sec')}</text>` + power(xs[2], 'em3') + power(xs[3], 'em8');
  svg = `<path d="M${xs[3] - 40} ${axis + 30} L24 ${py} M${xs[3] + 40} ${axis + 30} L616 ${py}" fill="none" stroke="${AMBER}" stroke-dasharray="4 3"/>` + svg;
  // 下半：背面供電晶圓的縱剖面，正面的銅導線朝下
  const sx = 34, sw = 236, top = py + 62, skin = 8, si = 76, beol = 56, dl = top + skin + si;
  let band = Array.from({ length: 5 }, (_, k) => thinArrow(sx + 26 + k * 46, py + 36, sx + 26 + k * 46, top - 3, RED, 1.4)).join('') + t(sx, py + 24, L('laser'), 11.5, RED, 'start', 700);
  // 溫度曲線與色帶共用同一個函式：表面最熱，往下很快降溫，到五微米處已低於四百度
  const temp = f => 0.22 + 0.78 * Math.exp(-3.1 * f), shade = f => mixColor(cool.slice(1), hot.slice(1), (temp(f) - 0.22) / 0.7);
  band += `<rect x="${sx}" y="${top}" width="${sw}" height="${skin}" fill="${RED}"/>`;
  for (let k = 0; k < 16; k++) band += `<rect x="${sx}" y="${top + skin + k * si / 16}" width="${sw}" height="${si / 16 + 0.3}" fill="${shade((k + 0.5) / 16)}"/>`;
  band += `<rect x="${sx}" y="${top}" width="${sw}" height="${skin + si}" fill="none" stroke="${INK_2}"/><rect x="${sx}" y="${dl}" width="${sw}" height="${beol}" fill="#dbeafe" stroke="#3b82f6"/>`
    // 導線層：越靠近晶片正面越粗，上下以導通孔相接
    + [0, 1, 2, 3, 4, 5, 6].map(k => `<rect x="${sx + 14 + k * 31}" y="${dl + 6}" width="22" height="8" fill="${COPPER}" stroke="${RED}" stroke-width=".8"/>`).join('')
    + [0, 1, 2, 3].map(k => `<rect x="${sx + 14 + k * 56}" y="${dl + 21}" width="40" height="10" fill="${COPPER}" stroke="${RED}" stroke-width=".8"/><rect x="${sx + 20 + k * 56}" y="${dl + 14}" width="6" height="7" fill="${COPPER}" stroke="${RED}" stroke-width=".8"/>`).join('')
    + [0, 1].map(k => `<rect x="${sx + 14 + k * 112}" y="${dl + 39}" width="96" height="12" fill="${COPPER}" stroke="${RED}" stroke-width=".8"/><rect x="${sx + 30 + k * 112}" y="${dl + 31}" width="8" height="8" fill="${COPPER}" stroke="${RED}" stroke-width=".8"/>`).join('');
  const gx = 292, gw = 140, tx = f => gx + gw * temp(f);
  band += arrow(gx, top, gx, dl + beol, INK_2, 1.2) + arrow(gx, top, gx + gw + 16, top, INK_2, 1.2) + icon('thermometer', gx + gw - 2, top - 22, 16, RED)
    + `<path d="M${tx(0).toFixed(1)} ${top} V${top + skin} ${Array.from({ length: 41 }, (_, k) => `L${tx(k / 40 * (si + beol) / si).toFixed(1)} ${(top + skin + k / 40 * (si + beol)).toFixed(1)}`).join(' ')}" fill="none" stroke="${RED}" stroke-width="2.2"/>`
    + `<path d="M${sx - 8} ${dl} H614" stroke="${BLUE}" stroke-width="1.4" stroke-dasharray="5 3"/><circle cx="${tx(0).toFixed(1)}" cy="${top + skin / 2}" r="3.4" fill="${RED}"/><circle cx="${tx(1).toFixed(1)}" cy="${dl}" r="3.4" fill="${BLUE}"/>`;
  band += t(gx, py + 24, L('bspdn'), 12, INK, 'start', 800) + para(gx + gw + 10, top + 18, L('top'), 168, 11, RED, 'start', 700).svg
    + t(gx + 50, dl - 7, L('deep'), 11, BLUE, 'start', 700) + lead(sx + sw + 2, dl + 45, gx + 46, dl + 45) + t(gx + 50, dl + 49, L('cu'), 11, AMBER, 'start', 700);
  svg += card(16, py, 608, dl + beol - py + 14, 'none', AMBER) + band;
  return { svg, height: dl + beol + 22 };
}

// ch07 現場異常徵兆：取代三大異常分支方框，名稱與對策照搬方框。A、B 用同一個「濃度／深度」小座標，不標刻度：
// A 虛線是高斯分佈，實線往深處拖出長尾；B 虛線是佈植後的淺分布，實線是退火後，峰附近的點是不導電叢集，尾段被推深（瞬態增強擴散）；
// C 左邊光阻表層碳化結殼、裂開冒泡（微爆裂），右邊晶圓俯視的平行條紋。技術審查：用「條紋」，不用「裂紋」
function implantFailures(spec, en, kit) {
  const { L, t, para, breakAt, arrow, lead } = tools(spec, en, kit);
  const cols = [['b1', 'l1'], ['b2', 'l2'], ['b3', 'l3']], bodyH = 178;
  const plot = (ox, oy, fn, style) => {
    let d = '';
    for (let k = 0; k <= 70; k++) { const dep = k * 2; d += `${k ? 'L' : 'M'}${(ox + dep).toFixed(1)} ${(oy - 3 - 92 * fn(dep)).toFixed(1)}`; }
    return `<path d="${d}" fill="none" ${style}/>`;
  };
  const tree = lawColumns(L, para, 12, 'root', cols, bodyH, (i, x, y) => {
    let out = '';
    if (i < 2) {
      const ox = x + 26, oy = y + 136;
      out += arrow(ox, oy, ox, oy - 112, INK_2, 1.1) + arrow(ox, oy, ox + 156, oy, INK_2, 1.1)
        + t(ox + 6, oy - 102, L('conc'), 9.5, MUTED, 'start', 600) + t(ox + 156, oy + 14, L('depth'), 9.5, MUTED, 'end', 600);
      if (i === 0) {
        const g = d => Math.exp(-(((d - 34) / 14) ** 2));
        const tail = d => 0.12 * Math.exp(-(d - 34) / 45) / (1 + Math.exp(-(d - 40) / 4));
        out += plot(ox, oy, d => 0.8 * g(d) + tail(d), `stroke="${PINK}" stroke-width="1.8"`) + plot(ox, oy, g, `stroke="${INK_2}" stroke-dasharray="4 3" stroke-width="1.3"`)
          + t(ox + 50, oy - 84, L('gauss'), 9.5, INK_2, 'start', 600)
          + lead(ox + 104, oy - 13, ox + 108, oy - 36) + breakAt(ox + 58, oy - 54, L('tail'), '（', 104, 11, PINK, 'start', 700).svg;
      } else {
        const g0 = d => 0.95 * Math.exp(-(((d - 20) / 10) ** 2)), g1 = d => 0.62 * Math.exp(-(((d - 21) / 11) ** 2)) + 0.11 * Math.exp(-(((d - 48) / 24) ** 2));
        out += plot(ox, oy, g0, `stroke="${INK_2}" stroke-dasharray="4 3" stroke-width="1.3"`) + plot(ox, oy, g1, `stroke="${PINK}" stroke-width="1.8"`)
          + [[ox + 18, oy - 52], [ox + 22, oy - 47], [ox + 26, oy - 53], [ox + 21, oy - 57], [ox + 25, oy - 46]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="2.2" fill="${INK}"/>`).join('')
          + lead(ox + 28, oy - 52, ox + 44, oy - 80) + para(ox + 46, oy - 88, L('bics'), 110, 9.5, INK, 'start', 700).svg
          + t(ox + 46, oy - 60, L('after'), 9.5, PINK, 'start', 700)
          + arrow(ox + 52, oy - 24, ox + 86, oy - 24, PINK, 1.2) + para(ox + 50, oy - 44, L('ted'), 118, 11, PINK, 'start', 700).svg;
      }
      return out;
    }
    // C：左邊光阻表層碳化結殼、裂開冒泡；右邊晶圓俯視的平行條紋
    const rx0 = x + 10, rw = 84, ry = y + 94;
    out += `<rect x="${rx0}" y="${ry + 40}" width="${rw}" height="16" fill="${SI}" stroke="${INK_2}"/><rect x="${rx0}" y="${ry}" width="${rw}" height="40" fill="${RESIST}" stroke="${AMBER}"/>`
      + `<path d="M${rx0} ${ry} H${rx0 + 38} L${rx0 + 42} ${ry + 7} L${rx0 + 46} ${ry} H${rx0 + rw} V${ry + 7} H${rx0} Z" fill="#78350f"/>`
      + [[rx0 + 18, ry + 22, 3.4], [rx0 + 58, ry + 28, 3], [rx0 + 70, ry + 16, 3.6], [rx0 + 42, ry + 14, 4]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="#ffffff" stroke="${AMBER}"/>`).join('')
      + `<path d="M${rx0 + 36} ${ry - 8} l4 4 M${rx0 + 48} ${ry - 9} l-3 4 M${rx0 + 42} ${ry - 12} v5" stroke="${RED}" stroke-width="1.3"/><path d="M${rx0 + 30} ${ry - 16} l5 -2 2 4 z M${rx0 + 52} ${ry - 18} l5 1 -2 4 z" fill="#78350f"/>`
      + para(rx0 + rw / 2, y + 30, L('crust'), 92, 9.5, AMBER, 'middle', 700).svg + lead(rx0 + 12, y + 26 + para(0, 0, L('crust'), 92, 9.5).height, rx0 + 12, ry + 2)
      + lead(rx0 + 58, ry - 14, x + 104, ry - 20) + t(x + 106, ry - 17, L('pop'), 9.5, RED, 'start', 700);
    const wc = x + 150, wy = y + 132, wr = 26;
    out += `<circle cx="${wc}" cy="${wy}" r="${wr}" fill="#e2e8f0" stroke="${INK_2}"/>`
      + Array.from({ length: 8 }, (_, k) => { const dx = -wr + 3 + k * 6.6, h = Math.sqrt(Math.max(0, wr * wr - (dx + 1.6) ** 2)); return k % 2 ? '' : `<rect x="${(wc + dx).toFixed(1)}" y="${(wy - h + 1).toFixed(1)}" width="3.2" height="${(2 * h - 2).toFixed(1)}" fill="${RED}" fill-opacity=".45"/>`; }).join('')
      + t(wc, wy + wr + 14, L('stripe'), 10, RED, 'middle', 700);
    return out;
  });
  return { svg: tree.svg, height: tree.bottom + 8 };
}

// ch07 條例總覽（4.5.0 由文字並排卡改畫）：左欄佈植、右欄退火，每一項畫出摻質落在哪裡、熱走到多深
function implantClauses(spec, en, kit) {
  const { L, t, para, lead, icon } = tools(spec, en, kit);
  const pw = 298, xs = [16, 326], iw = pw - 24, ih = 108;
  const tint = (d, op) => `<path d="${d}" fill="${PINK}" fill-opacity="${op}"/>`;
  const atoms = (pts, r = 2) => pts.map(([a, b]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="${PINK}"/>`).join('');
  const pics = [
    // 三種能量的離子束：延伸區最淺、調 Vt 的在通道下方、逆行井最深
    (x, y) => {
      const s = y + 34, w = 166, g = x + 100;
      return `<rect x="${x}" y="${s}" width="${w}" height="${ih - 34}" fill="#e2e8f0" stroke="${INK_2}"/>`
        + tint(`M${x + 1} ${s + 50} H${x + w - 1} V${s + 68} H${x + 1} Z`, 0.22) + tint(`M${x + 1} ${s + 55} H${x + w - 1} V${s + 64} H${x + 1} Z`, 0.4)
        + tint(`M${x + 1} ${s + 23} H${x + w - 1} V${s + 29} H${x + 1} Z`, 0.42) + tint(`M${x + 1} ${s} H${g - 16} V${s + 8} H${x + 1} Z M${g + 16} ${s} H${x + w - 1} V${s + 8} H${g + 16} Z`, 0.72)
        + box('ox', g - 18, s - 3, 36, 3) + box('poly', g - 18, s - 24, 36, 21)
        + [[18, 6], [38, 26], [58, 59]].map(([d, e], k) => thinArrow(x + d, y + 4, x + d, s + e, PINK, 1.3 + k * 0.5, 5 + k)).join('')
        + [['sde', 4], ['vt', 26], ['well', 59]].map(([k, d]) => lead(x + w + 2, s + d, x + w + 12, s + d) + t(x + w + 15, s + d + 4, L(k), 11, PINK, 'start', 700)).join('');
    },
    // 電漿從四面八方包住鰭片，側壁與頂部摻到一樣厚；底下是低溫吸盤
    (x, y) => {
      const fins = [58, 136, 214], base = y + 84;
      let out = `<rect x="${x}" y="${y}" width="${iw}" height="${base - y - 14}" rx="6" fill="#ede9fe"/>`
        + shape('si', `M${x} ${base + 10} V${base} ${fins.map(f => `H${x + f - 12} V${y + 30} Q${x + f - 12} ${y + 26} ${x + f - 8} ${y + 26} H${x + f + 8} Q${x + f + 12} ${y + 26} ${x + f + 12} ${y + 30} V${base}`).join(' ')} H${x + iw} V${base + 10} Z`)
        + [[0, 46], [70, 124], [148, 202], [226, iw]].map(([a, b]) => box('ox', x + a, base - 14, b - a, 14)).join('')
        + fins.map(f => `<path d="M${x + f - 9.6} ${base - 14} V${y + 31} Q${x + f - 9.6} ${y + 28.4} ${x + f - 7} ${y + 28.4} H${x + f + 7} Q${x + f + 9.6} ${y + 28.4} ${x + f + 9.6} ${y + 31} V${base - 14}" fill="none" stroke="${PINK}" stroke-width="4.6" stroke-opacity=".75"/>`).join('');
      for (const f of fins) {
        out += [-6, 6].map(d => ionGlyph(x + f + d, y + 8, 3.8) + thinArrow(x + f + d, y + 13, x + f + d, y + 24, VIOLET, 1.2)).join('')
          + [40, 57].map(d => ionGlyph(x + f - 31, y + d, 3.8) + thinArrow(x + f - 26, y + d, x + f - 14, y + d, VIOLET, 1.2) + ionGlyph(x + f + 31, y + d, 3.8) + thinArrow(x + f + 26, y + d, x + f + 14, y + d, VIOLET, 1.2)).join('');
      }
      return out + box('water', x, base + 10, iw, 14, 3) + [30, 100, 172, 242].map(d => icon('snowflake', x + d - 5.5, base + 11.5, 11, BLUE)).join('');
    },
    // 爐管整批、快速熱退火單片：整片晶圓都熱；晶格由亂變齊，摻質坐進晶格位置
    (x, y) => {
      const at = (i, j) => [x + 186 + i * 13, y + 26 + j * 13], dope = [[1, 1], [4, 2], [2, 4], [5, 4]], on = (i, j) => dope.some(([a, b]) => a === i && b === j);
      let out = `<rect x="${x}" y="${y + 4}" width="122" height="44" rx="22" fill="${AMBER_XL}" stroke="${AMBER}" stroke-width="1.3"/>` + Array.from({ length: 9 }, (_, k) => `<rect x="${x + 21 + k * 9.4}" y="${y + 11}" width="4" height="27" rx="2" fill="#fdba74" stroke="${RED}" stroke-width=".8"/>`).join('') + `<path d="M${x + 16} ${y + 40} h90" stroke="${INK_2}" stroke-width="1.8"/>`
        + [18, 47, 76, 105].map(d => `<circle cx="${x + d}" cy="${y + 65}" r="7" fill="${AMBER_XL}" stroke="${AMBER}"/><path d="M${x + d} ${y + 75} v9" stroke="${AMBER}" stroke-width="1.6"/>`).join('')
        + box(['#fdba74', RED], x + 4, y + 88, 114, 14) + go(x + 132, y + 53, x + 164, y + 53, TEAL, 2);
      for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) {
        const [a, b] = at(i, j);
        if (i < 5) out += `<path d="M${a} ${b} h13" stroke="#94a3b8"/>`;
        if (j < 4) out += `<path d="M${a} ${b} v13" stroke="#94a3b8"/>`;
      }
      for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) out += `<circle cx="${at(i, j)[0]}" cy="${at(i, j)[1]}" r="4.6" fill="${on(i, j) ? PINK : SI}" stroke="${on(i, j) ? PINK : INK_2}"/>`;
      return out;
    },
    // 只有表層一瞬間發亮：左邊閃光照正面、摻雜輪廓不擴大；右邊雷射只熱背面一小塊，正面銅線在下方不受影響
    (x, y) => {
      const s = y + 46, w = 126, x2 = x + iw - w, m = x + 63, m2 = x2 + 63;
      return `<rect x="${x + 6}" y="${y + 4}" width="${w - 12}" height="13" rx="6.5" fill="${AMBER_L}" stroke="${AMBER}"/>` + [22, 43, 83, 104].map(d => thinArrow(x + d, y + 20, x + d, s - 3, AMBER, 1.5, 5)).join('')
        + `<rect x="${x}" y="${s}" width="${w}" height="56" fill="#e2e8f0" stroke="${INK_2}"/><rect x="${x + 0.6}" y="${s}" width="${w - 1.2}" height="5" fill="#fdba74"/>`
        + [[10, 44], [w - 44, w - 10]].map(([a, b]) => tint(`M${x + a} ${s} V${s + 12} q0 5 5 5 H${x + b - 5} q5 0 5 -5 V${s} Z`, 0.62)).join('') + `<path d="M${x} ${s} H${x + w}" stroke="${RED}" stroke-width="2"/>`
        + box('ox', m - 14, s - 3, 28, 3) + box('poly', m - 14, s - 20, 28, 17)
        + `<rect x="${m2 - 17}" y="${y + 2}" width="34" height="15" rx="2" fill="${INK_2}"/><path d="M${m2 - 6} ${y + 18} L${m2 - 10} ${s} H${m2 + 10} L${m2 + 6} ${y + 18} Z" fill="#fecaca" stroke="${RED}" stroke-width=".8"/>`
        + `<rect x="${x2}" y="${s}" width="${w}" height="26" fill="#e2e8f0" stroke="${INK_2}"/><path d="M${m2 - 14} ${s} h28 v2 q0 5 -14 5 t-14 -5 z" fill="#fdba74" stroke="${RED}"/>`
        + box('ox', x2, s + 26, w, 30) + [0, 1, 2, 3, 4].map(k => box('cu', x2 + 8 + k * 23, s + 30, 16, 7)).join('') + [0, 1, 2].map(k => box('cu', x2 + 8 + k * 38, s + 43, 32, 9) + box('cu', x2 + 12 + k * 38, s + 37, 5, 6)).join('');
    }
  ];
  const rows = [['p1', null], ['p2', 'n2'], ['p3', 'n3'], ['p4', 'n4']];
  const texts = (cx, y, i) => {
    const h = para(cx, y, L(rows[i][0]), iw, 12, INK, 'middle', 700), n = rows[i][1] ? para(cx, y + h.height, L(rows[i][1]), iw, 11) : { svg: '', height: 0 };
    return { svg: h.svg + n.svg, height: h.height + n.height };
  };
  const tops = [48], th = [0, 1].map(r => Math.max(texts(0, 0, r).height, texts(0, 0, r + 2).height));
  tops.push(tops[0] + ih + 20 + th[0] + 14);
  const bottom = tops[1] + ih + 20 + th[1] - 2;
  let svg = '';
  xs.forEach((x, c) => {
    svg += card(x, 12, pw, bottom - 12) + t(x + pw / 2, 33, L(c ? 'anneal' : 'implant'), 13.5, TEAL, 'middle', 800);
    [0, 1].forEach(r => { const i = c * 2 + r; svg += (r ? `<path d="M${x + 12} ${tops[1] - 12} H${x + pw - 12}" stroke="${LINE}"/>` : '') + pics[i](x + 12, tops[r]) + texts(x + pw / 2, tops[r] + ih + 20, i).svg; });
  });
  return { svg, height: bottom + 10 };
}

export const PICTORIALS = { implantClauses, doseEnergy, thermalBudget, diffuseVsImplant, annealRepair, annealLaws, implantFailures };
export { doseEnergy, thermalBudget, diffuseVsImplant, annealRepair, annealLaws, implantFailures };
