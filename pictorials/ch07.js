// ch07 的段落實物示意圖繪製函式（自 pictorials.js 依章拆出）；共用配色與工具在 pictorials/shared.js。
// 章節頁經 section-diagrams.js 的 loadSectionDiagrams 只載入本章這一檔。
import { box, shape, line, go, good, ring, heat, WARM, SLATE } from './scenes.js';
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
  VIOLET,
  tools,
  card,
  lawColumns,
  thinArrow
} from './shared.js';

// 本章的正離子一律畫成紫色，和離子的箭頭同色（4.7.0）
const ionGlyph = (x, y, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffffff" stroke="${VIOLET}" stroke-width="1.2"/><path d="M${x - r * 0.55} ${y} h${r * 1.1} M${x} ${y - r * 0.55} v${r * 1.1}" stroke="${VIOLET}" stroke-width="1.3"/>`;


// ch07 劑量與能量：2×2 剖面；往右能量越高、打得越深，往下劑量越高、原子越多（深度與數量互不影響）
// 每塊上方是射進來的離子：一支箭頭就是一個原子，支數由劑量決定、長短由能量決定；虛線是同一欄共同的深度
function doseEnergy(spec, en, kit) {
  const { L, t, para, arrow } = tools(spec, en, kit);
  const w = 154, h = 76, cx = [244, 412], gc = 405, tc = 142;
  let svg = t(gc, 22, L('energy'), 13, INK, 'middle', 700) + go(250, 34, 560, 34, TEAL, 2);
  const eDef = para(gc, 53, `${L('energyDef')}${en ? '. ' : '，'}${L('energySets')}`, 326, 11, INK_2);
  svg += eDef.svg;
  const top = 53 + eDef.height + 40, cy = [top, top + h + 52];
  // 每格：矽的剖面，點是打進去的原子；淺／深由能量決定，多／少由劑量決定；打得越深，分布也略寬
  [0, 1].forEach(r => [0, 1].forEach(c => {
    const x = cx[c], y = cy[r], n = r ? 15 : 5, depth = c ? 50 : 18, spread = c ? 4.2 : 2.8, len = c ? 34 : 15;
    svg += box(['#e2e8f0', INK_2], x, y, w, h) + `<path d="M${x} ${y + depth} H${x + w}" stroke="${MUTED}" stroke-dasharray="4 3"/>`;
    for (let k = 0; k < n; k++) {
      const ax = x + 9 + (k + 0.5) * ((w - 18) / n);
      svg += go(ax, y - 2 - len, ax, y - 2, VIOLET, c ? 1.8 : 1.5) + `<circle cx="${ax.toFixed(1)}" cy="${(y + depth + (((k * 7 + 2) % 5) - 2) * spread).toFixed(1)}" r="3.4" fill="${BLUE}"/>`;
    }
  }));
  // 劑量：說明放在左欄，箭頭貼著方格往下
  const bottom = cy[1] + h;
  svg += go(232, top - 34, 232, bottom, TEAL, 2) + t(tc, top + 34, L('dose'), 13, INK, 'middle', 700);
  // 中文定義在「每單位面積」後換行，不把「打進」拆成兩行（審查意見）
  const doseDef = L('doseDef');
  const dDef = en ? para(tc, top + 54, doseDef, 150, 11, INK_2) : { svg: t(tc, top + 54, doseDef.slice(0, 5), 11, INK_2) + t(tc, top + 68.3, doseDef.slice(5), 11, INK_2), height: 28.6 };
  svg += dDef.svg + para(tc, top + 59 + dDef.height, L('doseSets'), 150, 11, INK_2).svg;
  const deeper = para(gc, bottom + 24, L('deeperNotMore'), 330, 12, RED, 'middle', 600);
  const count = para(gc, bottom + 26 + deeper.height, L('countByDose'), 330, 11, INK_2);
  svg += deeper.svg + count.svg;
  return { svg, height: Math.ceil(bottom + 26 + deeper.height + count.height + 2) };
}

// ch07 熱預算：同一顆電晶體經過三次高溫，源汲極一次比一次深、寬，最後在閘極下方靠近、漏電流流過去；
// 底部是製程順序：一格是一道步驟，高低就是溫度，一路往下降，做了金屬導線之後大幅降低（4.7.0 由漸層色帶改成階梯）
function thermalBudget(spec, en, kit) {
  const { L, t, para, arrow, icon } = tools(spec, en, kit);
  const head = para(320, 22, `${L('everyHot')}${en ? ' ' : '，'}${L('diffuse')}`, 330, 12, INK, 'middle', 700);
  let svg = head.svg;
  const s = 22 + head.height + 36, w = 158, xs = [16, 241, 466];
  const stages = [[0, 16], [7, 28], [13, 42]];
  stages.forEach(([g, d], i) => {
    const x = xs[i];
    svg += box(['#e2e8f0', INK_2], x, s, w, 72) + box('ox', x + 59, s - 4, 40, 4, 0, 0.8) + box('poly', x + 59, s - 26, 40, 22, 2);
    // 擴散往各方向都一樣：內外兩側外擴相同的量；虛線是前一格的輪廓（審查意見）
    // 摻雜區用本章佈植圖的洋紅色；範圍越大、同樣的原子攤得越開，顏色越淡
    const region = (xa, xb, dd, dashed) => `<path d="M${xa} ${s} V${s + dd - 8} q0 8 8 8 H${xb - 8} q8 0 8 -8 V${s}${dashed ? '' : ' Z'}" fill="${dashed ? 'none' : ['#d592b4', '#dcacc5', '#e2bfd1'][i]}" stroke="${PINK}"${dashed ? ' stroke-dasharray="3 2"' : ''}/>`;
    const pair = (gg, dd, dashed) => region(x + 19 - gg, x + 61 + gg, dd, dashed) + region(x + 97 - gg, x + 139 + gg, dd, dashed);
    svg += pair(g, d, false) + (i ? pair(stages[i - 1][0], stages[i - 1][1], true) : '')
      // 熱從兩側落在表面；兩格之間的箭頭只在寬版畫，手機直排時由排版自己畫
      + (i ? heat(x + 17, s - 6, 22, 16) + heat(x + 119, s - 6, 22, 16) + `<g class="wide-only">${go(xs[i - 1] + w + 10, s + 36, x - 10, s + 36, AMBER, 2.2)}</g>` : '');
  });
  // 漏電流走在虛線（前一次的底）與實線之間，兩條線都看得到
  svg += go(xs[2] + 46, s + 35, xs[2] + 114, s + 35, WARM, 2.8) + t(xs[0] + 40, s + 90, L('source'), 12, PINK, 'middle', 600) + t(xs[0] + 118, s + 90, L('drain'), 12, PINK, 'middle', 600);
  const adds = para(xs[1] + w / 2, s + 90, L('adds'), w, 12, INK, 'middle', 600), distort = para(xs[1] + w / 2, s + 91 + adds.height, L('distort'), w, 11, INK_2);
  const deep = para(xs[2] + w / 2, s + 90, L('tooDeep'), w, 11, INK, 'middle', 600), leak = para(xs[2] + w / 2, s + 92 + deep.height, L('leak'), w, 12, RED, 'middle', 700);
  svg += adds.svg + distort.svg + deep.svg + leak.svg;
  // 技術審查：不標溫度、不畫累計。左半是高溫的步驟，右半從一小塊金屬導線開始
  const oy = Math.ceil(s + 92 + Math.max(adds.height + distort.height, deep.height + leak.height)) + 22, by = oy + 114, mx = 326;
  svg += t(16, oy, L('order'), 12, INK, 'start', 700) + icon('thermometer', 14, oy + 12, 18, WARM) + go(23, by, 23, oy + 34, SLATE, 1.6)
    + [0, 1, 2, 3, 4].map(k => box('hot', 36 + k * 53, by - 90 + k * 9, 47, 90 - k * 9, 2)).join('') + go(16, by + 9, 302, by + 9, SLATE, 1.6)
    // 金屬導線：兩層銅線以導通孔相接；虛線是前一步的溫度，藍箭頭是降下來的幅度
    + box('low', mx, by - 40, 48, 40, 2) + box('cu', mx + 6, by - 13, 36, 8) + box('cu', mx + 20, by - 23, 8, 10) + box('cu', mx + 6, by - 32, 36, 9)
    + [0, 1, 2, 3, 4].map(k => box('water', mx + 60 + k * 48, by - 22 + k * 3, 42, 22 - k * 3, 2)).join('') + go(mx, by + 9, 624, by + 9, SLATE, 1.6)
    + `<path d="M${mx + 4} ${by - 54} H${mx + 110}" stroke="${WARM}" stroke-width="1.4" stroke-dasharray="4 3"/>` + go(mx + 81, by - 52, mx + 81, by - 25, BLUE, 2.4);
  const e1 = para(16, by + 30, L('early'), 286, 11, RED, 'start', 700), e2 = para(16, by + 30 + e1.height, L('cooler'), 286, 11, INK_2, 'start');
  const m1 = para(mx, by + 30, L('metal'), 296, 11, INK, 'start', 700), m2 = para(mx, by + 30 + m1.height, L('drop'), 296, 11, BLUE, 'start', 700);
  svg += e1.svg + e2.svg + m1.svg + m2.svg;
  return { svg, height: Math.ceil(by + 30 + Math.max(e1.height + e2.height, m1.height + m2.height) + 2) };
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
        + Array.from({ length: 9 }, (_, k) => { const ax = x + 36 + k * 28, inside = Math.abs(ax - cx) < o; return thinArrow(ax, T - 52, ax, inside ? T + 22 : T - 11, VIOLET, 1.2); }).join('')
        + t(x + 18, T - 60, L('shot'), 10.5, VIOLET, 'start', 700);
    }
    svg += `<rect x="${x + 12}" y="${T - 10}" width="${pw / 2 - 12 - o}" height="10" fill="#94a3b8" stroke="${INK_2}"/><rect x="${cx + o}" y="${T - 10}" width="${pw / 2 - 12 - o}" height="10" fill="#94a3b8" stroke="${INK_2}"/>`
      + t(x + 20, T + H - 8, L('si'), 10, INK_2, 'start', 600)
      + para(cx, T + H + 24, L(i ? 'place' : 'hard'), pw - 24, 11.5, i ? TEAL : RED, 'middle', 800).svg;
  });
  return { svg, height: 12 + ch + 8 };
}

// ch07 退火：取代 A–D 流程方框，四句與兩個註記全部保留。上半是同一塊晶格的兩個時刻：左邊兩個離子從上面撞進來，沿路的矽原子離開位置、
// 鍵結斷開，雜質卡在格點之間，底下還是整齊的晶體；退火加熱後（右）鍵結全部接回來，同樣三個雜質坐上格點（活化）。
// 下半三欄依正文「從長到短」：爐管整批加熱、快速熱退火用強光、毫秒級只熱表面一薄層。不放數字
function annealRepair(spec, en, kit) {
  const { L, para, arrow, icon } = tools(spec, en, kit);
  const sp = 28, cols = 8, rows = 5, lx = 64, rx = 380, ly = 78, R = 7, W = (cols - 1) * sp, H = (rows - 1) * sp;
  const si = (x, y) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${R}" fill="${SI}" stroke="${INK_2}"/>`, imp = (x, y) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${R}" fill="${BLUE}" stroke="${INK}"/>`;
  const bond = (a, b) => `<path d="M${a.map(v => v.toFixed(1)).join(' ')}L${b.map(v => v.toFixed(1)).join(' ')}" stroke="${MUTED}" stroke-width="2.2"/>`;
  // 左：手排的位移（格距的倍數），離子走過的兩條路旁邊移得最多；最下面兩列完全沒動
  const move = { '0,1': [-0.26, 0.1], '0,2': [0.3, -0.16], '0,3': [0.12, 0.2], '0,5': [-0.28, 0.14], '0,6': [0.26, -0.14], '1,1': [-0.3, -0.12], '1,2': [0.32, 0.16], '1,3': [-0.1, 0.1], '1,4': [-0.12, 0.22], '1,5': [-0.3, -0.12], '1,6': [0.32, 0.2], '2,1': [-0.2, 0.14], '2,2': [0.24, 0.1], '2,5': [-0.22, 0.12], '2,6': [0.2, 0.08], '0,4': [0.06, -0.12], '0,0': [-0.08, 0.05], '1,7': [0.12, -0.06] };
  const pos = (r, c) => { const [a, b] = move[`${r},${c}`] || [0, 0]; return [lx + (c + a) * sp, ly + (r + b) * sp]; }, far = (r, c) => { const m = move[`${r},${c}`]; return m && Math.hypot(...m) > 0.2; };
  const dopes = [[1, 2], [1, 5], [0, 4]]; // 右邊坐上格點的位置
  let bonds = '', left = '', right = '';
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    for (const [a, b] of [[r, c + 1], [r + 1, c]]) {
      if (a >= rows || b >= cols) continue;
      const p = pos(r, c), q = pos(a, b), cut = far(r, c) || far(a, b);
      // 斷掉的鍵只留兩端的短線頭
      const at = f => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f];
      bonds += cut ? bond(p, at(0.37)) + bond(at(0.63), q) : bond(p, q);
      bonds += bond([rx + c * sp, ly + r * sp], [rx + b * sp, ly + a * sp]);
    }
    left += si(...pos(r, c)); right += (dopes.some(([a, b]) => a === r && b === c) ? imp : si)(rx + c * sp, ly + r * sp);
  }
  const track = (x0, pts) => `<path d="M${x0} ${ly - 20}${pts.map(([c, r]) => `L${(lx + c * sp).toFixed(1)} ${(ly + r * sp).toFixed(1)}`).join('')}" fill="none" stroke="${VIOLET}" stroke-width="1.6" stroke-dasharray="4 2.5"/>`;
  let svg = bonds + left + right + track(lx + 1.5 * sp, [[1.52, 0.5], [1.42, 1.5]]) + track(lx + 5.5 * sp, [[5.5, 0.5], [5.55, 1.5]])
    + imp(lx + 1.42 * sp, ly + 1.5 * sp) + imp(lx + 5.55 * sp, ly + 1.5 * sp) + imp(lx + 3.56 * sp, ly + 0.5 * sp)
    + [1.5, 5.5].map(c => go(lx + c * sp, 34, lx + c * sp, ly - 14, VIOLET, 2.4)).join('');
  const lc = lx + W / 2, rc = rx + W / 2, my = ly + H / 2;
  svg += para(lc, 24, L('ions'), 220, 12, VIOLET, 'middle', 700).svg + `<g class="wide-only">${go(lx + W + 24, my, rx - 24, my, WARM, 3)}</g>` + icon('thermometer', 309, my - 32, 22, WARM) + para(320, my + 22, L('heat'), en ? 80 : 100, 12, RED, 'middle', 700).svg;
  const ty = ly + H + 28, k1 = para(lc, ty, L('knock'), 230, 12, INK, 'middle', 700), k2 = para(lc, ty + k1.height, L('notYet'), 220, 11, INK_2);
  const r1 = para(rc, ty, L('repair'), 230, 12, INK, 'middle', 700), r2 = para(rc, ty + r1.height, L('active'), 220, 11, TEAL, 'middle', 700);
  svg += k1.svg + k2.svg + r1.svg + r2.svg;
  // 下半：三種退火從長到短
  const oy = ty + Math.max(k1.height + k2.height, r1.height + r2.height) + 20;
  const head = para(320, oy, L('order'), 560, 12, INK, 'middle', 800);
  svg += head.svg + `<g class="wide-only">${arrow(40, oy + head.height, 600, oy + head.height, MUTED, 1.4)}</g>`;
  const top = oy + head.height + 12, cw = 196, gap = 10, xs = [0, 1, 2].map(i => 16 + i * (cw + gap));
  const sets = [['furnace', 'fTime'], ['rta', 'rTime', 'lamp'], ['ms', 'msTime', 'msSrc', 'surface']];
  const blocks = sets.map(keys => keys.map((k, j) => para(0, 0, L(k), cw - 20, j ? 11 : 11.5, INK, 'middle', j ? 600 : 700)));
  const textH = Math.max(...blocks.map(b => b.reduce((s, p) => s + p.height, 0))), ch = 84 + textH + 10;
  const warm = '#fdba74';
  xs.forEach((x, i) => {
    const c = x + cw / 2;
    // 外框只在寬版畫；手機上每格只留圖與字，字少的那格下面不空一截
    svg += `<rect class="wide-only" x="${x}" y="${top}" width="${cw}" height="${ch}" rx="8" fill="#ffffff" stroke="${LINE}"/>`;
    if (i === 0) svg += `<rect x="${x + 22}" y="${top + 14}" width="${cw - 44}" height="44" rx="22" fill="${AMBER_XL}" stroke="${AMBER}"/>`
      + Array.from({ length: 9 }, (_, k) => `<rect x="${x + 50 + k * 12}" y="${top + 22}" width="3" height="28" fill="${warm}" stroke="${RED}" stroke-width=".6"/>`).join('')
      + `<path d="M${x + 44} ${top + 52} H${x + cw - 44}" stroke="${INK_2}" stroke-width="1.4"/>` + `<path d="M${c - 72} ${top + 65} ${'q6 4 12 0 t12 0 '.repeat(6)}" fill="none" stroke="${WARM}" stroke-width="1.4"/>`;
    if (i === 1) svg += `<rect x="${c - 52}" y="${top + 54}" width="104" height="7" fill="${warm}" stroke="${RED}" stroke-width=".8"/>`
      + [-40, -20, 0, 20, 40].map(d => `<circle cx="${c + d}" cy="${top + 22}" r="6" fill="${AMBER_L}" stroke="${AMBER}"/>` + thinArrow(c + d, top + 30, c + d, top + 50, AMBER, 1.4)).join('');
    if (i === 2) svg += `<rect x="${c - 52}" y="${top + 52}" width="104" height="12" fill="#e2e8f0" stroke="${INK_2}"/><rect x="${c - 52}" y="${top + 52}" width="104" height="3" fill="${WARM}"/>`
      + `<rect x="${c - 14}" y="${top + 12}" width="28" height="14" rx="2" fill="${INK_2}"/><path d="M${c - 3} ${top + 26} L${c - 34} ${top + 51} H${c + 34} L${c + 3} ${top + 26} Z" fill="#fecaca" stroke="${RED}" stroke-width=".8"/>`;
    let yy = top + 84 + 6;
    blocks[i].forEach((p, j) => { svg += para(c, yy, L(sets[i][j]), cw - 20, j ? 11 : 11.5, j === 1 ? RED : j ? INK_2 : INK, 'middle', j === 1 ? 700 : j ? 400 : 700).svg; yy += p.height; });
  });
  return { svg, height: Math.ceil(top + ch + 6) };
}

// ch07 定量物理定律：上半把四種退火放在對數時間軸上，時間越短、受熱的厚度越薄（4.5.0 補上時間軸）；一秒與千分之一秒之間留空，手機上切成兩段；
// 下半是背面供電的奈秒雷射退火：左邊剖面、右邊溫度曲線，兩者共用同一條深度，五微米的虛線一路畫過去
function annealLaws(spec, en, kit) {
  const { L, t, para, breakAt, arrow, lead, icon } = tools(spec, en, kit);
  // 每十倍時間一格 44；秒數取自本段表格：十的三次方、一、十的負三次方、十的負八次方
  const cw = 114, at = e => 70 + (3 - e) * 44, xs = [3, 0, -3, -8].map(at), hot = '#fdba74', cool = '#e2e8f0';
  const nh = Math.max(...[0, 1, 2, 3].map(i => para(0, 0, L(`f${i}`), cw - 4, 11.5, INK, 'middle', 700).height)), axis = 98 + nh + 8, py = axis + 44;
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
  // 雷射那一格往下拉兩條虛線到下半的卡片；手機直排時不畫
  let svg = `<path class="wide-only" d="M${xs[3] - 40} ${axis + 28} L162 ${py} M${xs[3] + 40} ${axis + 28} L484 ${py}" fill="none" stroke="${AMBER}" stroke-dasharray="4 3"/>`;
  xs.forEach((c, i) => {
    svg += source[i](c) + `<rect x="${c - 44}" y="48" width="88" height="30" fill="${cool}" stroke="${INK_2}"/>`
      + (i === 3 ? `<rect x="${c - 10}" y="48" width="20" height="${deep[i]}" fill="${RED}"/>` : `<rect x="${c - 44}" y="48" width="88" height="${deep[i]}" fill="${i === 2 ? RED : hot}"${i < 2 ? ` stroke="${RED}"` : ''}/>`)
      + para(c, 97, L(`f${i}`), cw - 4, 11.5, i === 3 ? AMBER : INK, 'middle', 700).svg
      + `<path d="M${c} ${axis - 5} v10" stroke="${TEAL}" stroke-width="2"/>`;
  });
  // 時間軸：每一小格是十倍
  svg += `<path d="M20 ${axis} H262" stroke="${TEAL}" stroke-width="1.8"/><path class="wide-only" d="M262 ${axis} H276" stroke="${TEAL}" stroke-width="1.8"/>` + arrow(276, axis, 616, axis, TEAL, 1.8) + Array.from({ length: 12 }, (_, k) => `<path d="M${at(3 - k)} ${axis - 2.5} v5" stroke="${TEAL}" stroke-width="1"/>`).join('') + icon('clock', 16, axis + 7, 18, TEAL);
  const power = (c, e) => `<text x="${c}" y="${axis + 22}" text-anchor="middle" fill="${TEAL}" font-size="13" font-weight="700">${L('ten')}<tspan dy="-6" font-size="11">${L(e)}</tspan><tspan dy="6"> ${L('sec')}</tspan></text>`;
  svg += power(xs[0], 'e3') + `<text x="${xs[1]}" y="${axis + 22}" text-anchor="middle" fill="${TEAL}" font-size="13" font-weight="700">${L('one')} ${L('sec')}</text>` + power(xs[2], 'em3') + power(xs[3], 'em8');
  // 下半：背面供電晶圓的縱剖面，正面的銅導線朝下；剖面加曲線不超過手機寬
  const sx = 160, sw = 134, gx = 308, gw = 146, top = py + 66, skin = 9, si = 96, beol = 56, dl = top + skin + si;
  // 溫度曲線：表面最熱，往下很快降溫，到五微米處已低於四百度；剖面用三段平塗的熱色對應，不用漸層
  const temp = f => 0.22 + 0.78 * Math.exp(-3.1 * f), hx = f => gx + gw * temp(f);
  let band = t(320, py + 20, L('bspdn'), 12, INK, 'middle', 800) + t(sx, py + 38, L('laser'), 11.5, RED, 'start', 700) + [0, 1, 2, 3, 4].map(k => go(sx + 15 + k * 26, py + 45, sx + 15 + k * 26, top - 2, WARM, 1.8)).join('')
    + box([RED, null], sx, top, sw, skin) + [[0, 0.24, hot], [0.24, 0.56, '#fed7aa'], [0.56, 1, cool]].map(([a, b, c]) => box([c, null], sx, top + skin + a * si, sw, (b - a) * si)).join('')
    + box(['none', INK_2], sx, top, sw, skin + si) + box('ox', sx, dl, sw, beol)
    // 導線層：越靠近晶片正面越粗，上下以導通孔相接
    + [0, 1, 2, 3].map(k => box('cu', sx + 8 + k * 31, dl + 6, 24, 8, 0, 0.8)).join('')
    + [0, 1].map(k => box('cu', sx + 8 + k * 62, dl + 21, 55, 10, 0, 0.8) + box('cu', sx + 16 + k * 62, dl + 14, 7, 7, 0, 0.8)).join('')
    + box('cu', sx + 8, dl + 39, sw - 16, 12, 0, 0.8) + box('cu', sx + 28, dl + 31, 9, 8, 0, 0.8) + t(sx + sw / 2, dl + beol + 16, L('cu'), 11, AMBER, 'middle', 700);
  band += arrow(gx, top, gx, dl + beol, INK_2, 1.2) + arrow(gx, top, gx + gw + 18, top, INK_2, 1.2) + icon('thermometer', gx + gw + 4, top - 20, 16, WARM)
    + `<path d="M${hx(0).toFixed(1)} ${top} V${top + skin} ${Array.from({ length: 41 }, (_, k) => `L${hx(k / 40 * (si + beol) / si).toFixed(1)} ${(top + skin + k / 40 * (si + beol)).toFixed(1)}`).join(' ')}" fill="none" stroke="${WARM}" stroke-width="2.6"/>`
    + `<path d="M${sx - 6} ${dl} H486" stroke="${BLUE}" stroke-width="1.6" stroke-dasharray="5 3"/><circle cx="${hx(0).toFixed(1)}" cy="${top + skin / 2}" r="4" fill="${WARM}"/><circle cx="${hx(1).toFixed(1)}" cy="${dl}" r="4" fill="${BLUE}"/>`
    + lead(hx(0).toFixed(1), top + 11, hx(0).toFixed(1), top + 33) + breakAt(484, top + 46, L('top'), '升至', 96, 11, RED, 'end', 700).svg;
  const dp = para(0, 0, L('deep'), 126, 11, BLUE, 'start', 700);
  band += para(360, dl - 6 - (dp.height - 14.3), L('deep'), 126, 11, BLUE, 'start', 700).svg;
  svg += card(148, py, 344, dl + beol - py + 26, 'none', AMBER) + band;
  return { svg, height: Math.ceil(dl + beol + 32) };
}

// ch07 現場異常徵兆：每欄上半是失效的樣子，下半（淺綠底）是同一個東西用了對策之後（4.7.0 改畫，版式同第六章的異常圖）。
// 一、二欄左邊畫晶格、右邊是同一條深度軸上的濃度曲線，不標刻度：一欄的離子沿原子排之間直直穿到深處，虛線高斯分佈之外拖出長尾，對策是斜著打、頂層先打亂；
// 二欄的硼搭著多出來的矽原子（小灰點）越走越深，一部分抱成不導電的叢集，對策是碳（深色）先抓住那些矽原子；
// 三欄光阻表層碳化結殼、裂開冒泡，雷射退火在晶圓上留下條紋；對策是分步冷卻與吸收層。技術審查：用「條紋」，不用「裂紋」
function implantFailures(spec, en, kit) {
  const { L, t, para, lines, arrow, lead, icon } = tools(spec, en, kit);
  const cols = [['b1', 'l1'], ['b2', 'l2'], ['b3', 'l3']], fixY = en ? 230 : 222, bodyH = fixY + 118, S = 50;
  // 直立的深度圖：原點在左上，往下是深度、往右是濃度
  const curve = (px, y, H, fn, style) => `<path d="${Array.from({ length: 61 }, (_, k) => `${k ? 'L' : 'M'}${(px + 1 + 70 * fn((k * H) / 60)).toFixed(1)} ${(y + (k * H) / 60).toFixed(1)}`).join('')}" fill="none" ${style}/>`;
  const axes2 = (px, y, H) => arrow(px, y, px, y + H + 8, INK_2, 1.2) + arrow(px, y, px + 82, y, INK_2, 1.2);
  const dash = `stroke="${INK_2}" stroke-dasharray="4 3" stroke-width="1.4"`, solid = c => `stroke="${c}" stroke-width="2.4"`;
  const names = (px, y, H) => t(px + 82, y - 7, L('conc'), 11, INK_2, 'end', 600) + t(px + 7, y + H + 9, L('depth'), 11, INK_2, 'start', 600);
  const atom = (x, y, r = 3.8) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${SI}" stroke="${INK_2}" stroke-width=".9"/>`;
  const ion = (x, y) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="${VIOLET}"/>`;
  const boron = (x, y) => `<circle cx="${x}" cy="${y}" r="4.6" fill="${BLUE}" stroke="${INK}" stroke-width=".8"/>`, extra = (x, y) => atom(x, y, 3.2);
  const wrong = [[-0.3, 0.2], [0.25, -0.3], [0.3, 0.25], [-0.2, -0.25], [0.1, 0.35], [-0.35, 0.05], [0.3, -0.1]];
  const tree = lawColumns(L, para, 12, 'root', cols, bodyH, (i, x, y, cw) => {
    const f = y + fixY, px = x + 100;
    let out = `<rect x="${x + 1}" y="${f}" width="${cw - 2}" height="${bodyH - fixY}" fill="#ecfbf7"/><path d="M${x + cw / 2 - 9} ${f - 6} h18 l-9 11 z" fill="${TEAL}"/>`;
    if (i === 0) {
      const sp = 12.5, ax = x + 12, top = y + S;
      for (let r = 0; r < 10; r++) for (let c = 0; c < 7; c++) out += atom(ax + c * sp, top + 6 + r * sp);
      // 大多數離子撞到原子、停在淺處；對準兩排原子之間的那一個一路直直往下
      out += [[1.5, 1.8, 2.6], [2.6, 2.3, 1.6], [5.5, 5.8, 2.4]].map(([c, d, r]) => line(`M${ax + c * sp} ${y + 12}V${top}L${ax + d * sp} ${top + 6 + r * sp}`, VIOLET, 1.4) + ion(ax + d * sp, top + 6 + r * sp)).join('')
        + go(ax + 3.5 * sp, y + 12, ax + 3.5 * sp, top + 6 + 8.7 * sp, WARM, 2.6)
        + axes2(px, top, 126) + names(px, top, 126);
      const g = d => 0.86 * Math.exp(-(((d - 30) / 12) ** 2)), tail = d => 0.2 * Math.exp(-(d - 34) / 80) / (1 + Math.exp(-(d - 42) / 4));
      out += curve(px, top, 124, d => 0.86 * g(d) + tail(d), solid(WARM)) + curve(px, top, 124, g, dash) + t(px + 26, top + 62, L('gauss'), 11, INK_2, 'start', 600)
        + (en ? para(px + 14, top + 84, L('tail'), 76, 11, RED, 'start', 700) : lines(px + 13, top + 84, [L('tail').slice(0, 2), L('tail').slice(2, 13), L('tail').slice(13).trim()], 11, RED, 'start', 700)).svg;
      // 對策：斜著打（傾角旋轉），頂層先打亂（預非晶化），離子沒有直路可走，尾巴不見了
      const t2 = f + 28;
      for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) { const [a, b] = r < 3 ? wrong[(r * 7 + c * 3) % 7] : [0, 0]; out += atom(ax + (c + a) * sp, t2 + 6 + (r + b) * sp); }
      out += [[0.6, 1.9, 2.1], [2.8, 4.1, 1.6], [4.6, 5.9, 2.3]].map(([c, d, r]) => line(`M${ax + c * sp} ${f + 10}L${ax + d * sp} ${t2 + 6 + r * sp}`, VIOLET, 1.6) + ion(ax + d * sp, t2 + 6 + r * sp)).join('')
        + axes2(px, t2, 74) + curve(px, t2, 72, d => g(d + 2), solid(TEAL)) + good(x + cw - 16, f + 74);
      return out;
    }
    if (i === 1) {
      const top = y + S, bx = x + 8, w = 84, at = 36;
      const si = (yy, h) => box(['#e2e8f0', INK_2], bx, yy, w, h);
      out += si(top, 126) + `<path d="M${bx - 4} ${top + at}H${bx + w + 4}" ${dash}/>`
        // 還留在原處的硼，與抱成一團、不導電的叢集
        + boron(bx + 62, top + 32) + boron(bx + 78, top + 39)
        + [[0, 0], [8, 3], [2, 8.5]].map(([a, b]) => boron(bx + 17 + a, top + 24 + b)).join('') + [[-5.5, 5], [5, -5], [10.5, 10], [-3.5, 12]].map(([a, b]) => extra(bx + 17 + a, top + 24 + b)).join('') + ring(bx + 21, top + 28, 16, WARM)
        // 硼配上一個多出來的矽原子，成對往深處走
        + [[40, 92], [56, 72], [72, 106]].map(([a, b]) => go(bx + a, top + at + 4, bx + a, top + b - 7, WARM, 2) + extra(bx + a + 6.5, top + b + 2) + boron(bx + a, top + b)).join('')
        + para(bx, y + 14, L('bics'), 104, 11, INK, 'start', 700).svg + lead(bx + 21, y + (en ? 33 : 19), bx + 21, top + 11)
        + axes2(px, top, 126) + t(px + 82, top - 7, L('conc'), 11, INK_2, 'end', 600) + t(px + 7, top + 135, L('depth'), 11, INK_2, 'start', 600);
      const g0 = d => 0.95 * Math.exp(-(((d - at) / 9) ** 2)), g1 = d => 0.5 * Math.exp(-(((d - at - 2) / 13) ** 2)) + 0.3 * Math.exp(-(((d - 78) / 24) ** 2));
      out += curve(px, top, 124, g0, dash) + curve(px, top, 124, g1, solid(WARM)) + t(px + 21, top + 108, L('after'), 11, RED, 'start', 700)
        + para(x + cw / 2, y + (en ? 201 : 206), L('ted'), 180, 11, RED, 'middle', 700).svg;
      // 對策：碳抓住多出來的矽原子，硼留在原來的深度
      const t2 = f + 26, carbon = (a, b) => `<circle cx="${a}" cy="${b}" r="4.6" fill="${INK_2}" stroke="${INK}" stroke-width=".8"/>`;
      out += box(['#e2e8f0', INK_2], bx, t2, w, 82) + `<path d="M${bx - 4} ${t2 + 30}H${bx + w + 4}" ${dash}/>` + [12, 28, 44, 60, 76].map((a, k) => boron(bx + a, t2 + 28 + (k % 2) * 5)).join('')
        + [[20, 58], [46, 66], [70, 56]].map(([a, b]) => extra(bx + a - 6.6, b + t2) + extra(bx + a + 6.6, b + t2 + 1) + extra(bx + a, b + t2 + 7) + carbon(bx + a, b + t2)).join('')
        + axes2(px, t2, 74) + curve(px, t2, 72, d => g0(d + 6), dash) + curve(px, t2, 72, d => 0.84 * Math.exp(-(((d - 30.5) / 10.5) ** 2)), solid(TEAL)) + good(x + cw - 16, f + 74);
      return out;
    }
    // 三：光阻表層碳化結殼，氣泡從中間衝破；右下是俯視的晶圓，雷射掃過留下平行條紋
    const rx = x + 10, rw = 104, ry = y + 82, m = rx + 58, crust = ['#78350f', '#451a03'];
    const cp = para(rx, y + 18, L('crust'), 100, 11, AMBER, 'start', 700);
    out += box('si', rx, ry + 54, rw, 18) + box('res', rx, ry, rw, 54)
      + `<path d="M${m - 13} ${ry - 1} V${ry + 9} Q${m - 13} ${ry + 26} ${m} ${ry + 26} Q${m + 13} ${ry + 26} ${m + 13} ${ry + 9} V${ry - 1} Z" fill="#ffffff"/><path d="M${m - 13} ${ry + 8} V${ry + 9} Q${m - 13} ${ry + 26} ${m} ${ry + 26} Q${m + 13} ${ry + 26} ${m + 13} ${ry + 9} V${ry + 8}" fill="none" stroke="${WARM}" stroke-width="1.6"/>`
      + shape(crust, `M${rx} ${ry - 2}H${m - 22}L${m - 11} ${ry - 9}L${m - 13} ${ry + 8}H${rx}Z M${rx + rw} ${ry - 2}H${m + 22}L${m + 11} ${ry - 9}L${m + 13} ${ry + 8}H${rx + rw}Z`)
      + [[rx + 16, ry + 26, 5], [rx + 34, ry + 40, 4], [rx + 90, ry + 36, 5]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="#ffffff" stroke="${AMBER}"/>`).join('')
      + [[-9, -26], [0, -31], [9, -26]].map(([a, b]) => go(m + a * 0.5, ry - 8, m + a, ry + b, WARM, 1.8)).join('') + shape(crust, `M${m - 18} ${ry - 24}l7 -3 2 6z`) + shape(crust, `M${m + 12} ${ry - 28}l7 2 -4 5z`)
      + cp.svg + lead(rx + 9, y + 18 + cp.height - 9, rx + 9, ry - 3) + para(x + 128, ry - 12, L('pop'), 64, 11, RED, 'start', 700).svg;
    const wc = x + 158, wy = y + 146, wr = 30;
    out += `<circle cx="${wc}" cy="${wy}" r="${wr}" fill="#e2e8f0" stroke="${INK_2}" stroke-width="1.2"/>`
      + [-22, -11, 0, 11, 22].map(dx => { const h = Math.sqrt(wr * wr - (Math.abs(dx) + 2.5) ** 2) - 1; return `<rect x="${wc + dx - 2.5}" y="${(wy - h).toFixed(1)}" width="5" height="${(2 * h).toFixed(1)}" fill="#fdba74" stroke="${WARM}" stroke-width=".8"/>`; }).join('')
      + t(wc, wy + wr + 16, L('stripe'), 11, RED, 'middle', 700);
    // 對策：佈植分兩段、中間停下來冷卻，底下是冰冷的吸盤，光阻保持完整；雷射退火前先鋪一層吸收層，整片受熱均勻
    out += [14, 26, 38, 66, 78, 90].map(d => go(rx + d, f + 12, rx + d, f + 34, VIOLET, 1.6)).join('') + box('res', rx, f + 36, rw, 30) + box('si', rx, f + 66, rw, 14)
      + box('water', rx - 3, f + 80, rw + 6, 20, 3) + [0, 1, 2, 3].map(k => icon('snowflake', rx + 9 + k * 25, f + 83.5, 13, BLUE)).join('')
      + `<circle cx="${wc}" cy="${f + 38}" r="24" fill="#e2e8f0" stroke="${INK_2}" stroke-width="1.2"/>` + box('dark', wc - 28, f + 76, 56, 6) + box('si', wc - 28, f + 82, 56, 18) + good(x + cw - 14, f + 16);
    return out;
  });
  return { svg: tree.svg.replace(/<path (d="M320 [^"]*" fill="none" stroke="#0f766e" stroke-width="1.3")/g, '<path class="wide-only" $1'), height: tree.bottom + 8 };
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
        + [[18, 6], [38, 26], [58, 59]].map(([d, e], k) => thinArrow(x + d, y + 4, x + d, s + e, VIOLET, 1.3 + k * 0.5, 5 + k)).join('')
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
