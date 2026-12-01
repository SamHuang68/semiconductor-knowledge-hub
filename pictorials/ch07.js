// ch07 的段落實物示意圖繪製函式（自 pictorials.js 依章拆出，函式內容未改）；共用配色與工具在 pictorials/shared.js。
// 章節頁經 section-diagrams.js 的 loadSectionDiagrams 只載入本章這一檔。
import {
  INK,
  INK_2,
  MUTED,
  LINE,
  TEAL,
  BLUE,
  BLUE_L,
  AMBER,
  AMBER_L,
  AMBER_XL,
  PINK,
  RED,
  SI,
  RESIST,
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
      + `<rect x="${x + 64}" y="${s - 4}" width="40" height="4" fill="${AMBER_XL}" stroke="${AMBER}" stroke-width=".8"/><rect x="${x + 64}" y="${s - 24}" width="40" height="20" rx="2" fill="${AMBER_L}" stroke="${AMBER}"/>`;
    // 擴散往各方向都一樣：內外兩側外擴相同的量；虛線是前一格的輪廓（審查意見）
    const region = (xa, xb, dd, dashed) => `<path d="M${xa} ${s} V${s + dd - 8} q0 8 8 8 H${xb - 8} q8 0 8 -8 V${s}${dashed ? '' : ' Z'}" fill="${dashed ? 'none' : BLUE_L}" stroke="${BLUE}"${dashed ? ' stroke-dasharray="3 2"' : ''}/>`;
    const pair = (gg, dd, dashed) => region(x + 24 - gg, x + 66 + gg, dd, dashed) + region(x + 102 - gg, x + 144 + gg, dd, dashed);
    svg += pair(g, d, false) + (i ? pair(stages[i - 1][0], stages[i - 1][1], true) : '');
    if (i < 2) svg += arrow(x + w + 8, s + 37, xs[i + 1] - 8, s + 37, AMBER, 1.8) + icon('heat', x + w + 15, s + 4, 22, AMBER);
  });
  const s = top + 24;
  svg += t(xs[0] + 45, s + 92, L('source'), 10.5, BLUE, 'middle', 600) + t(xs[0] + 123, s + 92, L('drain'), 10.5, BLUE, 'middle', 600);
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

// ch07 定量物理定律：上半照搬四種退火（爐管、尖峰快速熱退火、毫秒閃光、奈秒雷射），配上等距的小圖示，奈秒雷射那張拉虛線到下半；
// 下半是背面供電晶圓的縱剖面：最上面一薄層升至 1300°C，熱往下很快變淡，虛線以下 5 µm 維持 < 400°C，再往下是正面銅導線，
// 最底是承載晶圓（不標）。只用正文的 1300°C、5 µm、400°C，各層厚度不按比例
function annealLaws(spec, en, kit) {
  const { L, t, para, arrow, lead } = tools(spec, en, kit);
  const cw = 134, gap = 24, xs = [0, 1, 2, 3].map(i => 16 + i * (cw + gap)), warm = '#fdba74';
  const names = [0, 1, 2, 3].map(i => para(0, 0, L(`f${i}`), cw - 16, 11, INK, 'middle', 700)), nh = Math.max(...names.map(p => p.height));
  const ch = 64 + nh + 8, py = 12 + ch + 30;
  let svg = `<path d="M${xs[3] + 10} ${12 + ch} L24 ${py} M${xs[3] + cw - 10} ${12 + ch} L616 ${py}" fill="none" stroke="${AMBER}" stroke-dasharray="4 3"/>`;
  const icons = [
    c => `<rect x="${c - 44}" y="24" width="88" height="30" rx="15" fill="${AMBER_XL}" stroke="${AMBER}"/>` + Array.from({ length: 6 }, (_, k) => `<rect x="${c - 26 + k * 10}" y="30" width="3" height="18" fill="${warm}" stroke="${RED}" stroke-width=".5"/>`).join(''),
    c => [-24, -8, 8, 24].map(d => `<circle cx="${c + d}" cy="28" r="5" fill="${AMBER_L}" stroke="${AMBER}"/>`).join('') + `<rect x="${c - 36}" y="44" width="72" height="6" fill="${warm}" stroke="${RED}" stroke-width=".7"/>`,
    c => `<rect x="${c - 34}" y="22" width="68" height="9" rx="4.5" fill="${AMBER_L}" stroke="${AMBER}"/><path d="M${c - 4} 32 l-5 7 h7 l-5 8" fill="none" stroke="${RED}" stroke-width="1.6"/><rect x="${c - 36}" y="48" width="72" height="6" fill="#e2e8f0" stroke="${INK_2}"/><rect x="${c - 36}" y="48" width="72" height="1.8" fill="${RED}"/>`,
    c => `<rect x="${c - 14}" y="20" width="28" height="12" rx="2" fill="${INK_2}"/><path d="M${c} 32 V47" stroke="${RED}" stroke-width="2.2"/><rect x="${c - 36}" y="48" width="72" height="6" fill="#e2e8f0" stroke="${INK_2}"/><rect x="${c - 8}" y="48" width="16" height="1.8" fill="${RED}"/>`
  ];
  xs.forEach((x, i) => {
    const on = i === 3, c = x + cw / 2;
    svg += card(x, 12, cw, ch, on ? AMBER_XL : '#ffffff', on ? AMBER : LINE, 6) + icons[i](c) + para(c, 76, L(`f${i}`), cw - 16, 11, on ? AMBER : INK, 'middle', 700).svg;
    if (i < 3) svg += arrow(x + cw + 3, 40, x + cw + gap - 3, 40, TEAL, 1.5);
  });
  // 下半：背面供電晶圓的縱剖面
  const sx = 40, sw = 300, top = py + 44, hot = 8, si = 64, beol = 52, carrier = 18;
  let band = Array.from({ length: 5 }, (_, k) => thinArrow(sx + 40 + k * 55, py + 14, sx + 40 + k * 55, top - 3, RED, 1.4)).join('');
  band += `<rect x="${sx}" y="${top}" width="${sw}" height="${hot}" fill="${RED}" fill-opacity=".85"/>`;
  for (let k = 0; k < 16; k++) band += `<rect x="${sx}" y="${top + hot + k * si / 16}" width="${sw}" height="${si / 16 + 0.3}" fill="${mixColor(warm.slice(1), 'e2e8f0', Math.pow((k + 1) / 16, 0.45))}"/>`;
  const dl = top + hot + si;
  band += `<rect x="${sx}" y="${top}" width="${sw}" height="${hot + si}" fill="none" stroke="${INK_2}"/>`
    + `<rect x="${sx}" y="${dl}" width="${sw}" height="${beol}" fill="#dbe4ee" stroke="${INK_2}"/>`
    + [0, 1, 2].map(r => Array.from({ length: 6 - r }, (_, k) => `<rect x="${sx + 22 + r * 14 + k * (44 + r * 10)}" y="${dl + 8 + r * 15}" width="${26 + r * 8}" height="${7 + r}" fill="${COPPER}" stroke="${RED}" stroke-width=".7"/>`).join('')).join('')
    + `<rect x="${sx}" y="${dl + beol}" width="${sw}" height="${carrier}" fill="${SI}" stroke="${INK_2}"/>`
    + `<path d="M${sx - 8} ${dl} H${sx + sw + 18}" stroke="${BLUE}" stroke-width="1.4" stroke-dasharray="5 3"/>`;
  const lx = sx + sw + 24;
  const b1 = para(lx, py + 24, L('bspdn'), 240, 11.5, INK, 'start', 800);
  band += b1.svg + t(lx, py + 24 + b1.height + 2, L('laser'), 10.5, RED, 'start', 700)
    + lead(sx + sw + 2, top + hot / 2, lx - 4, top + 8) + para(lx, top + 12, L('top'), 240, 10.5, RED, 'start', 700).svg
    + para(lx, dl + 4, L('deep'), 240, 10.5, BLUE, 'start', 700).svg
    + lead(sx + sw + 2, dl + 30, lx - 4, dl + 38) + para(lx, dl + 42, L('cu'), 240, 10.5, AMBER, 'start', 700).svg;
  const bottom = dl + beol + carrier;
  svg += card(16, py, 608, bottom - py + 14, '#ffffff', AMBER) + band;
  return { svg, height: bottom + 22 };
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
          + lead(ox + 104, oy - 13, ox + 108, oy - 36) + breakAt(ox + 70, oy - 54, L('tail'), '（', 92, 9.5, PINK, 'start', 700).svg;
      } else {
        const g0 = d => 0.95 * Math.exp(-(((d - 20) / 10) ** 2)), g1 = d => 0.62 * Math.exp(-(((d - 21) / 11) ** 2)) + 0.11 * Math.exp(-(((d - 48) / 24) ** 2));
        out += plot(ox, oy, g0, `stroke="${INK_2}" stroke-dasharray="4 3" stroke-width="1.3"`) + plot(ox, oy, g1, `stroke="${PINK}" stroke-width="1.8"`)
          + [[ox + 18, oy - 52], [ox + 22, oy - 47], [ox + 26, oy - 53], [ox + 21, oy - 57], [ox + 25, oy - 46]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="2.2" fill="${INK}"/>`).join('')
          + lead(ox + 28, oy - 52, ox + 44, oy - 80) + para(ox + 46, oy - 88, L('bics'), 110, 9.5, INK, 'start', 700).svg
          + t(ox + 46, oy - 60, L('after'), 9.5, PINK, 'start', 700)
          + arrow(ox + 52, oy - 24, ox + 86, oy - 24, PINK, 1.2) + para(ox + 52, oy - 44, L('ted'), 104, 9.5, PINK, 'start', 700).svg;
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

export const PICTORIALS = { doseEnergy, thermalBudget, diffuseVsImplant, annealRepair, annealLaws, implantFailures };
export { doseEnergy, thermalBudget, diffuseVsImplant, annealRepair, annealLaws, implantFailures };
