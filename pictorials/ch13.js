// ch13 的段落實物示意圖繪製函式（自 pictorials.js 依章拆出，函式內容未改）；共用配色與工具在 pictorials/shared.js。
// 章節頁經 section-diagrams.js 的 loadSectionDiagrams 只載入本章這一檔。
import { box, shape, dot, line, go, good, WARM } from './scenes.js';
import {
  INK, INK_2, MUTED, LINE, TEAL, TEAL_L, TEAL_XL, BLUE, BLUE_L, AMBER, AMBER_XL, RED, tools, COPPER, VIOLET,
  card, elecGlyph, thinArrow, bell
} from './shared.js';


// ch13 HBM：上排是製作 HBM 的四步；下排是表格的三種堆疊接合方式。775 µm 與 16 層以上屬於第三種（HBM4／HBM4E），
// 標尺放在第三格旁，晶粒疊含一顆基底晶粒加 16 層 DRAM；混合鍵合是銅對銅、絕緣層對絕緣層同時貼合，介面無縫（技術審查修正）
function hbmStack(spec, en, kit) {
  const { L, t, para, arrow } = tools(spec, en, kit);
  // 還在加工的晶圓是矽灰；切好疊起來的 DRAM 晶粒是 HBM 藍，和本章模型、圖 13.6、13.7 同色
  const DIE = ['#cbd5e1', INK_2], DRAM = ['#bae6fd', '#075985'];
  let svg = '';
  // 上排：四步
  const w = 140, gap = (608 - 4 * w) / 3, y0 = 14;
  const die = (x, y, wd, h, m = DIE) => `<rect x="${x}" y="${y}" width="${wd}" height="${h}" fill="${m[0]}" stroke="${m[1]}"/>`;
  const tsv = (x, y, h) => `<rect x="${x}" y="${y}" width="4" height="${h}" fill="${COPPER}" stroke="${RED}" stroke-width=".6"/>`;
  const steps = [
    // TSV 從正面往下做、還沒穿透；磨薄從背面（下方）磨，磨掉的厚度加上剩下的厚度等於原厚度，TSV 從背面露出（審查意見）
    x => die(x + 16, y0 + 18, 108, 42) + [40, 68, 96].map(dx => tsv(x + dx, y0 + 18, 26)).join(''),
    // 砂輪由下往上貼著要磨掉的矽（虛線）；4.5.0 取代壓到說明文字的箭頭
    x => die(x + 16, y0 + 14, 108, 26) + `<rect x="${x + 16}" y="${y0 + 40}" width="108" height="14" fill="none" stroke="${MUTED}" stroke-dasharray="3 2"/>` + [40, 68, 96].map(dx => tsv(x + dx, y0 + 14, 26)).join('')
      + box('gate', x + 44, y0 + 62, 88, 9, 2) + [48, 64, 80, 96, 112].map(dx => box('res', x + dx, y0 + 55, 13, 7, 1)).join('') + line(`M${x + 88} ${y0 + 71}v8`, INK_2, 5) + go(x + 34, y0 + 72, x + 34, y0 + 56, INK_2, 1.8),
    x => die(x + 16, y0 + 24, 108, 26) + [40, 68, 96].map(dx => tsv(x + dx, y0 + 24, 26) + `<circle cx="${x + dx + 2}" cy="${y0 + 55.5}" r="5" fill="#e2e8f0" stroke="${INK_2}"/>`).join(''),
    x => [0, 1, 2, 3].map(r => die(x + 22, y0 + 10 + r * 19, 96, 11, DRAM) + [44, 68, 92].map(dx => tsv(x + dx, y0 + 10 + r * 19, 11) + (r < 3 ? `<ellipse cx="${x + dx + 2}" cy="${y0 + 25 + r * 19}" rx="5" ry="4" fill="#e2e8f0" stroke="${INK_2}"/>` : '')).join('')).join('')
  ];
  const keys = ['tsv', 'thin', 'bumps', 'stack'];
  const th = Math.max(...keys.map(k => para(0, 0, L(k), w - 12, 11, INK, 'middle', 600).height));
  keys.forEach((k, i) => {
    const x = 16 + i * (w + gap);
    svg += `<rect x="${x}" y="${y0}" width="${w}" height="${88 + th}" rx="8" fill="#ffffff" stroke="${LINE}"/>` + steps[i](x) + para(x + w / 2, y0 + 95, L(k), w - 12, 11, INK, 'middle', 600).svg;
    if (i < 3) svg += arrow(x + w + 1, y0 + 42, x + w + gap - 1, y0 + 42);
  });
  let y = y0 + 88 + th + 10;
  const def1 = para(170, y + 8, `${L('tsvName')}${en ? ': ' : '：'}${L('tsvDef')}`, 300, 10.5, INK_2);
  const def2 = para(470, y + 8, L('stackDef'), 300, 10.5, INK_2);
  svg += def1.svg + def2.svg;
  y += Math.max(def1.height, def2.height) + 18;
  svg += `<path d="M16 ${y - 8} H624" stroke="${LINE}"/>`;
  // 下排：三種接合方式（同比例；前兩種的縫隙相近，第三種幾乎為零，不標數值）
  const bw = 148, bx = [16, 172, 328];
  const gapH = 14, dieH = 26;
  const pair = (x, yy, mode) => {
    let o = die(x + 18, yy, 112, dieH, DRAM) + [42, 72, 102].map(dx => tsv(x + dx, yy, dieH)).join('');
    const yb = yy + dieH + (mode === 'hybrid' ? 0 : gapH);
    if (mode === 'ncf') o += `<rect x="${x + 18}" y="${yy + dieH}" width="112" height="${gapH}" fill="#ede9fe" stroke="${VIOLET}" stroke-width=".8"/>`;
    if (mode === 'muf') o += `<rect x="${x + 18}" y="${yy + dieH}" width="112" height="${gapH}" fill="#94a3b8"/>` + arrow(x + 6, yy + dieH + gapH / 2, x + 18, yy + dieH + gapH / 2, INK_2, 1.2);
    if (mode !== 'hybrid') o += [42, 72, 102].map(dx => `<ellipse cx="${x + dx + 2}" cy="${yy + dieH + gapH / 2}" rx="5" ry="${gapH / 2}" fill="#e2e8f0" stroke="${INK_2}"/>`).join('');
    o += die(x + 18, yb, 112, dieH, DRAM) + [42, 72, 102].map(dx => tsv(x + dx, yb, dieH)).join('');
    // 混合鍵合：銅墊對銅墊、絕緣層對絕緣層，同一條介面
    if (mode === 'hybrid') o += `<rect x="${x + 18}" y="${yb - 4}" width="112" height="8" fill="${TEAL_XL}" stroke="${TEAL}" stroke-width=".8"/>` + [42, 72, 102].map(dx => `<rect x="${x + dx - 4}" y="${yb - 4}" width="12" height="8" fill="${COPPER}" stroke="${RED}" stroke-width=".7"/>`).join('') + `<path d="M${x + 18} ${yb} h112" stroke="${INK}" stroke-width=".5" stroke-opacity=".35"/>`;
    return o;
  };
  const by = y + 8;
  const names = [['tcncf', 'tcncfName', 'ncf'], ['mrmuf', 'mrmufName', 'muf'], ['hybrid', 'cuDesc', 'hybrid']];
  const nh = Math.max(...names.map(([a, b]) => para(0, 0, L(a), bw - 28, 11.5, INK, 'middle', 700).height + para(0, 0, L(b), bw - 12, 10.5).height));
  // pt：晶粒疊頂面離卡片上緣；上方留給熱壓頭與回焊的熱，晶粒疊與名稱之間留一行給「微凸塊」
  const pt = 30, ht = pt + 2 * dieH + gapH + 35, boxH = ht + nh + 8;
  names.forEach(([a, b, mode], i) => {
    const x = bx[i];
    svg += `<rect x="${x}" y="${by}" width="${bw}" height="${boxH}" rx="8" fill="#ffffff" stroke="${LINE}"/>` + pair(x, by + pt, mode);
    const head = para(x + bw / 2, by + ht, L(a), bw - 28, 11.5, INK, 'middle', 700);
    svg += head.svg + para(x + bw / 2, by + ht + head.height, L(b), bw - 12, 10.5, INK_2).svg;
  });
  // 第一種：發熱的熱壓頭蓋滿整顆晶粒、平均往下壓；第二種：一次回焊，熱從上方進來
  svg += box('hot', bx[0] + 14, by + pt - 10, 120, 9.5, 2) + [30, 59, 89, 118].map(dx => go(bx[0] + dx, by + 5, bx[0] + dx, by + pt - 10, WARM, 2)).join('');
  svg += [44, 74, 104].map(dx => line(`M${bx[1] + dx} ${by + pt - 4}q-4 -4 0 -8t0 -8`, WARM, 1.8)).join('');
  // 引線從最右邊的凸塊沿著膠層走出去，不穿過晶粒
  const my = by + pt + dieH + gapH / 2;
  svg += `<path d="M${bx[0] + 109} ${my}H${bx[0] + 137}V${by + ht - 28}" fill="none" stroke="${INK_2}" stroke-dasharray="2 2"/>` + t(bx[0] + 143, by + ht - 16, L('microbump'), 11, INK_2, 'end');
  // 第三種旁的高度標尺：基底晶粒加 16 層 DRAM，整疊都在封裝高度限制內
  const sx = 488, sTop = by + 34, layers = 16;
  svg += para(558, by + 14, L('gen'), 132, 11, INK, 'middle', 700).svg;

  for (let i = 0; i < layers; i++) svg += `<rect x="${sx}" y="${sTop + i * 6}" width="36" height="5" fill="${DRAM[0]}" stroke="${DRAM[1]}" stroke-width=".5"/>`;
  svg += `<rect x="${sx}" y="${sTop + layers * 6}" width="36" height="9" fill="${TEAL_L}" stroke="${TEAL}"/>`;
  const sBot = sTop + layers * 6 + 9;
  svg += `<path d="M${sx + 41} ${sTop} h5 V${sBot} h-5" fill="none" stroke="${INK}" stroke-width="1.2"/>`;
  const fits = para(sx + 52, sTop + 20, L('fits775'), 84, 10, INK, 'start', 600);
  svg += fits.svg;
  return { svg, height: Math.ceil(Math.max(by + boxH, sBot, sTop + 30 + fits.height) + 10) };
}

// ch13 記憶體和邏輯：晶片俯視，大部分面積是幾塊相同的方格陣列，陣列之間與外圈是周邊電路帶；
// 右邊放大一小塊陣列，一格格完全相同的記憶單元。不寫「數十億」，比例只是示意
function memoryChip(spec, en, kit) {
  const { L, t, para } = tools(spec, en, kit);
  const sub = para(16, 42, L('goal'), 600, 10.5, INK_2, 'start');
  let svg = t(16, 24, L('twoParts'), 12.5, INK, 'start', 700) + sub.svg;
  const y0 = 42 + sub.height + 8;
  svg += `<rect x="24" y="${y0}" width="220" height="180" rx="4" fill="${AMBER_XL}" stroke="${INK_2}"/>`;
  const blocks = [[36, y0 + 12], [140, y0 + 12], [36, y0 + 94], [140, y0 + 94]];
  blocks.forEach(([x, y]) => {
    let g = '';
    for (let k = 6; k < 92; k += 6) g += `M${x + k} ${y} V${y + 74} `;
    for (let k = 6; k < 74; k += 6) g += `M${x} ${y + k} H${x + 92} `;
    svg += `<rect x="${x}" y="${y}" width="92" height="74" fill="${TEAL_XL}" stroke="${TEAL}"/><path d="${g.trim()}" stroke="${TEAL_L}" stroke-width=".7"/>`;
  });
  // 周邊電路帶裡的小方塊，表示各式邏輯電路
  svg += [[48, y0 + 88], [82, y0 + 89], [112, y0 + 88], [152, y0 + 89], [186, y0 + 88], [216, y0 + 89]].map(([x, y]) => `<rect x="${x}" y="${y}" width="8" height="3.5" fill="${AMBER}"/>`).join('')
    + [[132, y0 + 22], [133, y0 + 50], [132, y0 + 120], [133, y0 + 150]].map(([x, y]) => `<rect x="${x}" y="${y}" width="3.5" height="8" fill="${AMBER}"/>`).join('');
  // 放大框
  const zx = 288, zy = y0, zs = 160;
  svg += `<rect x="188" y="${y0 + 18}" width="36" height="36" fill="none" stroke="${INK}" stroke-dasharray="2 1.5"/>`
    + `<path d="M224 ${y0 + 18} L${zx} ${zy} M224 ${y0 + 54} L${zx} ${zy + zs}" stroke="${MUTED}" stroke-dasharray="3 2"/>`
    + card(zx, zy, zs, zs, TEAL_XL, TEAL, 4);
  for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) {
    const x = zx + 8 + c * 24.5, y = zy + 8 + r * 24.5;
    svg += `<rect x="${x}" y="${y}" width="20" height="20" rx="3" fill="#ffffff" stroke="${TEAL}"/><circle cx="${x + 10}" cy="${y + 10}" r="4" fill="${TEAL_L}" stroke="${TEAL}"/>`;
  }
  svg += para(zx + zs / 2, zy + zs + 18, L('identical'), zs + 20, 10.5, TEAL, 'middle', 700).svg;
  // 右欄：兩個部分
  const tx0 = 468, tw = 156;
  const a = para(tx0 + 16, y0 + 34, L('arrayDo'), tw - 16, 10.5, INK_2, 'start');
  const py = y0 + 34 + a.height + 26;
  const p = para(tx0 + 16, py + 20, L('periDo'), tw - 16, 10.5, INK_2, 'start');
  svg += `<rect x="${tx0}" y="${y0 + 8}" width="11" height="11" fill="${TEAL_XL}" stroke="${TEAL}"/>` + t(tx0 + 16, y0 + 18, L('array'), 12, TEAL, 'start', 800) + a.svg
    + `<rect x="${tx0}" y="${py - 6}" width="11" height="11" fill="${AMBER_XL}" stroke="${INK_2}"/>` + t(tx0 + 16, py + 4, L('peri'), 12, AMBER, 'start', 800) + p.svg;
  return { svg, height: Math.ceil(Math.max(y0 + 180, zy + zs + 18 + 14, py + 20 + p.height) + 10) };
}

// ch13 NVM 條例總覽：每類一列，左欄是名稱與儲存機制，右邊並排兩個儲存狀態的剖面，同一個元件只有存東西的那一層不同。
// 第一列是 DRAM 的演進：埋入式字元線、垂直通道、無電容、水平疊層（4.5.0 補畫，原本只有文字）。
// 嵌入式快閃只畫 SONOS 堆疊（氮化矽有沒有電子）；MRAM 的磁性穿隧接面夾在上下金屬線之間，下層磁化固定、上層翻轉，
// 磁化垂直於膜面（嵌入式 STT-MRAM 的常見做法）；RRAM 細絲接通或斷開；PCRAM 亂排或規則排列；鐵電層的極化朝上或朝下。
// 不標 0、1，不放阻值符號與化學式下標（技術審查修正）
function nvmCells(spec, en, kit) {
  const { L, t, para, breakAt, lead } = tools(spec, en, kit);
  const px = 212, s1 = 62, s2 = 350, mid = 206;
  const swap = y => go(mid, y, mid - 34, y, TEAL, 1.4) + go(mid, y, mid + 34, y, TEAL, 1.4);
  // 圓柱電容：外層電極、高介電常數層、內層電極；直立或橫躺
  const cap = (x, y, w, h, lying) => box('al', x, y, w, h, 1.5) + (lying ? box('hk', x + 3, y + 2, w - 3, h - 4) + box('al', x + 7, y + 4, w - 7, h - 8, 0, 0.8) : box('hk', x + 2, y, w - 4, h - 3) + box('al', x + 4.5, y, w - 9, h - 7, 0, 0.8));
  const dram = [
    // 傳統單元：閘極埋在矽裡，電容立在上方，左邊是位元線
    box('si', 2, 44, 84, 34) + box('dopN', 8, 44, 22, 12) + box('dopN', 56, 44, 22, 12) + shape('ox', 'M33 44V64a10 10 0 0 0 20 0V44Z') + shape('w', 'M36 52V64a7 7 0 0 0 14 0V52Z') + box('nit', 36, 45, 14, 7, 0, 0.8) + box('cu', 12, 30, 14, 14) + box('w', 63, 38, 8, 6) + cap(59, 2, 16, 36),
    // 垂直通道：電晶體站起來，閘極在兩側，位元線在最下面
    box('cu', 14, 70, 60, 8) + box('si', 38, 38, 12, 32) + box('ox', 35, 46, 3, 16, 0, 0.6) + box('ox', 50, 46, 3, 16, 0, 0.6) + box('w', 24, 46, 11, 16) + box('w', 53, 46, 11, 16) + cap(36, 2, 16, 36),
    // 無電容：上面的電晶體把電荷寫進下面那顆的閘極，電荷就存在閘極上
    line('M22 26V46H34', '#1e293b', 3) + box('epi', 18, 22, 62, 8) + box('ox', 40, 19, 20, 3, 0, 0.6) + box('gate', 40, 6, 20, 13) + box('gate', 26, 42, 40, 14) + box('ox', 26, 56, 40, 3, 0, 0.6) + box('epi', 8, 59, 76, 8) + box('cu', 2, 57, 9, 18) + box('cu', 79, 57, 9, 18) + [34, 46, 58].map(x => dot(['#e0f2fe', BLUE], x, 49, 3.2)).join(''),
    // 水平疊層：整個單元躺平，一層一層往上疊，共用左邊直立的位元線
    box('cu', 2, 1, 9, 77) + [3, 22, 41, 60].map(y => box('si', 11, y + 5, 30, 6) + box('w', 20, y + 1, 9, 4) + box('w', 20, y + 11, 9, 4) + cap(41, y, 45, 16, true)).join('')
  ];
  const dramNames = ['buried', 'vertical', 'capless', 'horizontal'], dy = Math.max(...dramNames.map(k => para(0, 0, L(k), 100, 11).height));
  const rows = [
    [92 + dy, dram.map((d, i) => `<g transform="translate(${i * 108} 0)">${d}</g>` + (i < 3 ? go(i * 108 + 91, 40, i * 108 + 105, 40, TEAL, 1.8) : '') + para(i * 108 + 44, 94, L(dramNames[i]), 100, 11, INK_2).svg).join('')],
    // SONOS：閘極、上氧化層、氮化矽、穿隧氧化層、矽；左邊氮化矽裡關著電子
    [76, [s1, s2].map((c, i) => box('si', c - 60, 54, 120, 20) + box('dopN', c - 60, 54, 24, 11) + box('dopN', c + 36, 54, 24, 11) + box('ox', c - 36, 49, 72, 5) + box('nit', c - 36, 33, 72, 16) + box('ox', c - 36, 27, 72, 6) + box('gate', c - 36, 4, 72, 23)
      + (i ? '' : [-27, -13.5, 0, 13.5, 27].map(d => elecGlyph(c + d, 41, 4)).join(''))).join('') + t(mid, 20, L('sonos'), 12, INK, 'middle', 700) + lead(s1 + 38, 41, mid - 34, 41) + t(mid, 45, L('trap'), 11.5, BLUE, 'middle', 700) + swap(64)],
    // MRAM：上下金屬線夾著 CoFeB／MgO／CoFeB
    [88, [s1, s2].map((c, i) => box('cu', c - 60, 0, 120, 9) + box('cu', c - 60, 63, 120, 9) + box('al', c - 28, 9, 56, 22) + box('ox', c - 28, 31, 56, 8) + box('al', c - 28, 39, 56, 24)
      + [-15, 0, 15].map(d => (i ? go(c + d, 12, c + d, 28, WARM, 1.8) : go(c + d, 28, c + d, 12, BLUE, 1.8)) + go(c + d, 60, c + d, 42, BLUE, 1.8)).join('') + t(c, 86, L(i ? 'anti' : 'par'), 11.5, INK, 'middle', 700)).join('')
      + [[20, 'cofeb'], [35, 'mgo'], [51, 'cofeb']].map(([y, k]) => lead(s1 + 30, y, mid - 26, y) + lead(mid + 26, y, s2 - 30, y) + t(mid, y + 4, L(k), 11, INK_2, 'middle', 600)).join('') + swap(68)],
    // 左：RRAM 的氧空位連成導電細絲，或在上端斷開；右：PCRAM 亂排（非晶態）與規則排列（結晶態）
    [94 + (en ? 6 : 0), [40, 144].map((c, i) => box('gate', c - 38, 18, 76, 8) + box('hk', c - 38, 26, 76, 34) + box('gate', c - 38, 60, 76, 8)
      + [[1, 56.5], [-3, 50.5], [2, 45], [-1, 39.5], [3, 34], [0, 29.5]].slice(0, i ? 3 : 6).map(([dx, y]) => dot(['#1e293b', '#1e293b'], c + dx, y, 3.6, 0)).join('') + (i ? [[-14, 33], [12, 36], [19, 44]].map(([dx, y]) => dot(['#ffffff', '#1e293b'], c + dx, y, 2.8, 1)).join('') : '')).join('')
      + t(92, 11, L('rram'), 12, INK, 'middle', 700) + breakAt(92, 84, L('fil'), [], 170, 11.5, INK, 'middle', 700).svg + `<path d="M206 4 V92" stroke="${LINE}"/>`
      + [268, 372].map((c, i) => box(['#ede7e3', '#57534e'], c - 38, 18, 76, 50) + (i ? [0, 1, 2, 3].flatMap(r => [0, 1, 2, 3, 4, 5].map(k => [c - 30 + k * 12, 25 + r * 12]))
        : [[7, 6], [20, 24], [34, 9], [50, 31], [62, 14], [12, 38], [41, 21], [28, 40], [57, 42], [6, 21], [68, 28], [47, 6], [66, 5], [24, 13], [38, 33], [16, 47 - 18], [70, 44], [44, 44]].map(([dx, dy2]) => [c - 38 + dx, 18 + dy2])).map(([x, y]) => dot(['#78716c', '#44403c'], x, y, 2.9, 0.8)).join('')).join('')
      + t(320, 11, L('pcram'), 12, INK, 'middle', 700) + breakAt(268, 83, L('amor'), '（', 100, 11, INK, 'middle', 700).svg + breakAt(372, 83, L('cryst'), '（', 100, 11, INK, 'middle', 700).svg],
    // 鐵電：上下電極夾著氧化鉿鋯層，極化朝上或朝下
    [72, [s1, s2].map((c, i) => box('gate', c - 60, 2, 120, 9) + box('hk', c - 60, 11, 120, 44) + box('gate', c - 60, 55, 120, 9)
      + [-42, -14, 14, 42].map(d => (i ? go(c + d, 17, c + d, 50, '#4c1d95', 2.2) : go(c + d, 50, c + d, 17, '#4c1d95', 2.2))).join('')).join('') + lead(s1 + 62, 24, mid - 18, 24) + t(mid, 28, L('hzo'), 12, '#5b21b6', 'middle', 700) + t(mid, 44, L('pol'), 11, INK_2, 'middle', 600) + swap(56)]
  ];
  // 名稱：橫排在左欄；手機另排一份滿寬的，一行名稱一行說明，切段時放在圖的上面
  let svg = `<g class="wide-only">${t(16, 26, L('root'), 14, INK, 'start', 700)}</g><g class="phone-only">${t(0, 1014, L('root'), 14, INK, 'start', 700)}</g>`, y = 40;
  rows.forEach(([h, body], i) => {
    const b = para(0, 0, L(`b${i}`), 176, 12.5, INK, 'start', 700), l = para(0, 0, L(`l${i}`), 176, 11, INK_2, 'start');
    const ty = y + 10 + (h - b.height - l.height - 3) / 2 + 11;
    svg += `<path d="M16 ${y} H624" stroke="${LINE}"/><g class="wide-only">${para(16, ty, L(`b${i}`), 176, 12.5, INK, 'start', 700).svg + para(16, ty + b.height + 3, L(`l${i}`), 176, 11, INK_2, 'start').svg}</g>`
      + `<g class="phone-only"><path d="M0 ${1032 + i * 50}H344" stroke="${LINE}"/>${t(0, 1047 + i * 50, L(`b${i}`), 12.5, INK, 'start', 700) + t(0, 1062.5 + i * 50, L(`l${i}`), 11, INK_2, 'start')}</g><g transform="translate(${px} ${y + 11})">${body}</g>`;
    y += h + 22;
  });
  return { svg, height: y };
}

// ch13 定量物理定律：三條定律各一列（4.5.0 拿掉上方的文字樹，補畫電容分壓）。
// 一、讀取時單元的少量電荷攤到大得多的位元線電容上（極板寬度與電荷顆數約一比四，與正文兩個電容的比例相當），電壓只動一點點，由感測放大器放大；
// 二、TLC 與 QLC 在同寬的約 5 V 視窗內切出 8 與 16 個互不重疊的窄鐘形；三、HBM3E 與 HBM4 的介面位元數與頻寬，
// 匯流排線數只是示意，不放只在 TeX 裡的 9.6 與 1.2（技術審查修正）
function memoryLaws(spec, en, kit) {
  const tool = tools(spec, en, kit), { L, t, para, arrow } = tool;
  // 電荷用不帶正負號的圓點（同圖 13.2）：正文以「有電荷」代表 1，讀 1 時位元線電壓上升；畫成電子就會變成下降
  const e = (x, y) => dot([BLUE, '#ffffff'], x, y, 4.2, 1);
  const plates = (x, w, y) => box('gate', x - w / 2, y, w, 6) + box('hk', x - w / 2, y + 6, w, 8) + box('gate', x - w / 2, y + 14, w, 6) + line(`M${x} ${y + 20}v8M${x - 11} ${y + 28}h22M${x - 7} ${y + 32}h14M${x - 3} ${y + 36}h6`, '#334155', 1.5);
  // 三張圖都畫在 x 42–386（344 寬），和左欄的定律名稱之間留空，手機才能把名稱與圖上下疊放
  // 一、電荷由小電容經電晶體流到位元線
  const share = box('cu', 58, 18, 228, 8) + line('M84 26V36M84 48V60M200 26V60', '#334155', 2) + line('M84 36V48', TEAL, 5) + line('M74 42H62', '#334155', 2) + box('gate', 74, 35, 4, 14)
    + plates(84, 34, 60) + plates(200, 124, 60) + e(84, 53) + [155, 185, 215, 245].map(x => e(x, 53)).join('')
    + line('M95 34H142', BLUE, 1.6, '4 3') + `<path d="M149 34l-8 -4v8z" fill="${BLUE}"/>`
    + t(84, 112, L('cell'), 11, INK_2, 'middle', 600) + t(200, 112, L('bitline'), 11, INK_2, 'middle', 600)
    + shape('die', 'M297 4V40L331 22Z', 1.6) + line('M286 22H297M331 22H343', '#334155', 2) + t(320, 58, L('amp'), 11, INK_2, 'middle', 600)
    + line('M258 8h10v-4h12', WARM, 2) + line('M346 40h14V6h24', TEAL, 2.4);
  // 二、多態視窗
  const wl = 86, wr = 334, base = [52, 96];
  const nand = `<path d="M${wl} 18 V104 M${wr} 18 V104" stroke="${AMBER}" stroke-dasharray="3 2"/>` + [[8, 'tlc', 'n8'], [16, 'qlc', 'n16']].map(([n, tag, num], k) => {
    const pitch = (wr - wl) / n, b = base[k];
    return t(42, b - 12, L(tag), 12, INK, 'start', 800) + t(42, b + 5, L(num), 14, TEAL, 'start', 800) + (k ? thinArrow(wl - 10, b, 384, b, INK_2, 1.2) : `<path d="M${wl - 10} ${b} H${wr + 12}" stroke="${INK_2}" stroke-width="1.2"/>`)
      + Array.from({ length: n }, (_, i) => `<path d="${bell(wl + pitch * (i + 0.5), pitch * 0.4, 28, b)}" fill="${BLUE_L}" stroke="${BLUE}"/>`).join('');
  }).join('') + t(386, base[1] + 17, L('vt'), 11, INK_2, 'end', 600) + t((wl + wr) / 2, 10, L('states'), 11.5, BLUE, 'middle', 600)
    + `<path d="M${wl} 109 v5 H${wr} v-5" fill="none" stroke="${AMBER}" stroke-width="1.5"/>` + t((wl + wr) / 2, 129, L('window'), 12, AMBER, 'middle', 700);
  // 三、俯視：左邊是疊起來的 DRAM，右邊是處理器，中間是並列的資料線
  const link = (x, n) => [9, 6, 3, 0].map(d => box('hbm', x + 9 - d, 18 + d, 46, 72, 2)).join('') + box('die', x + 102, 18, 42, 78, 2) + Array.from({ length: n }, (_, i) => line(`M${x + 56} ${57 + (i - (n - 1) / 2) * 4.4}h45`, TEAL, 2)).join('');
  const bwText = para(242, 136, L('bw'), 144, 12, TEAL, 'start', 800), now = para(242, 137 + bwText.height, L('bwNow'), 144, 11, TEAL, 'start', 700);
  const hbm = link(42, 8) + t(114, 11, L('hbm3e'), 12, INK, 'middle', 800) + t(114, 116, L('w1'), 12, TEAL, 'middle', 700)
    + arrow(192, 57, 236, 57, TEAL, 2) + t(214, 48, L('dbl'), 11.5, TEAL, 'middle', 700)
    + link(242, 16) + t(314, 11, L('hbm4'), 12, INK, 'middle', 800) + t(314, 116, L('w2'), 12, TEAL, 'middle', 700) + bwText.svg + now.svg;
  return lawRows(tool, 'root', [['b0', 'l0', 114, share], ['b1', 'l1', 132, nand], ['b2', 'l2', Math.ceil(130 + bwText.height + now.height), hbm]]);
}

// 定律圖的版面：每條定律一列，左欄是定律名稱與它的結論，右邊是一張大圖（434 寬）；與 ch12、ch14 同一個版面，
// 章節頁只載入本章一檔，所以各檔各放一份
function lawRows(tool, rootKey, rows) {
  const { L, t, para, arrow } = tool;
  let svg = t(16, 26, L(rootKey), 14, INK, 'start', 700), y = 40;
  for (const [name, end, h, body] of rows) {
    const a = para(0, 0, L(name), 156, 12.5, INK, 'start', 700), b = para(0, 0, L(end), 156, 11.5, TEAL, 'start', 700);
    const ty = y + 12 + (h - a.height - b.height - 22) / 2 + 10;
    svg += `<path d="M16 ${y} H624" stroke="${LINE}"/>` + para(16, ty, L(name), 156, 12.5, INK, 'start', 700).svg + arrow(22, ty + a.height - 9, 22, ty + a.height + 7, TEAL, 1.6)
      + para(16, ty + a.height + 22, L(end), 156, 11.5, TEAL, 'start', 700).svg + `<g transform="translate(190 ${y + 12})">${body}</g>`;
    y += h + 24;
  }
  return { svg, height: y };
}

// ── 小場景（4.5.0）：記憶體三大異常與對策 ──
// 保持時間忽長忽短：左邊接面處有一個陷阱，電荷從那裡漏掉；右邊的紀錄在兩個位準之間隨機跳
const retentionJump = () => box('si', 4, 56, 54, 30) + shape('dopN', 'M14 56H48V64a6 6 0 0 1 -6 6H20a6 6 0 0 1 -6 -6Z') + box('w', 27, 46, 8, 10) + box('al', 20, 6, 22, 40, 2) + box('hk', 23, 6, 16, 37) + box('al', 27, 6, 8, 33, 0, 0.8)
  + dot(['#ffffff', WARM], 40, 70, 4, 2) + go(44, 73, 53, 81, WARM, 2) + line('M70 6V80H146', '#46566c', 1.4)
  + line('M72 24H143M72 62H143', '#94a3b8', 1, '3 3') + line('M73 24H82V62H86V24H99V62H112V24H116V62H122V24H132V62H143', WARM, 2.2);
// 晶粒內建 ECC：一列位元裡有一個翻掉，加上右邊的檢查位元一起核對，下面那列已改正
const bitRow = (y, flip) => [1, 0, 1, 1, 0, 1].map((v, i) => { const x = 8 + i * 15, hit = flip && i === 3; return box(hit ? ['#fff4ea', WARM] : ['#ffffff', '#475569'], x, y, 13, 18, 1, hit ? 2 : 1.2) + dot(v && !hit ? ['#075985', '#075985'] : ['#ffffff', hit ? WARM : '#075985'], x + 6.5, y + 9, 3.8, 1.3); }).join('')
  + [0, 1].map(i => box('die', 112 + i * 15, y, 13, 18, 1) + dot(['#0f766e', '#0f766e'], 118.5 + i * 15, y + 9, 3.8, 1)).join('') + line(`M104.5 ${y - 1}v20`, '#94a3b8', 1, '2 2');
const eccCorrect = () => bitRow(8, true) + go(59.5, 32, 59.5, 55, '#0f766e', 2.4) + line('M126 28V43H66', '#0f766e', 1.6) + bitRow(60, false) + good(76, 44, 7);
// 3D NAND 字元線剖面：左邊是通道孔（儲存層與通道），右邊是狹縫；層間氧化層之間填金屬
const wordlines = (m, void_) => box('nit', 4, 4, 8, 82) + box('ox', 12, 4, 4, 82, 0, 0.8) + box('si', 4, 4, 5, 82, 0, 0.8) + [4, 31, 58].map(y => box('ox', 16, y, 114, 8) + box(m, 16, y + 8, 114, 19)).join('')
  + (void_ ? [[12, 40, 84], [39, 30, 92], [66, 52, 78]].map(([y, a, b]) => shape(['#ffffff', WARM], `M${a} ${y + 10}Q${(a + b) / 2} ${y + 2} ${b} ${y + 9}Q${(a + b) / 2 + 4} ${y + 17} ${a} ${y + 10}Z`, 1.6)).join('') : '');
const tungstenVoid = () => wordlines('w', true) + line('M141 6V84', '#94a3b8', 1.2, '3 3');
const molyFill = () => wordlines(['#a3b1bf', '#1e293b'], false) + line('M141 6V84', '#94a3b8', 1.2, '3 3') + [21.5, 48.5, 75.5].map(y => go(138, y, 96, y, '#0f766e', 1.8)).join('');
// 微凸塊橋接：上層晶粒翹曲，中間兩顆的焊料被擠出來碰在一起
const bumpBridge = () => shape('hbm', 'M6 8Q75 26 144 8V26Q75 44 6 26Z') + box('hbm', 6, 66, 138, 18) + [[24, 27], [58, 33.5], [92, 33.5], [126, 27]].map(([x, y]) => box('cu', x - 8, y, 16, 7) + box('cu', x - 8, 59, 16, 7)).join('')
  + [[24, 34], [126, 34]].map(([x, y]) => shape('al', `M${x - 7} ${y}C${x - 7} ${y + 8} ${x - 7} 52 ${x - 7} 59H${x + 7}C${x + 7} 52 ${x + 7} ${y + 8} ${x + 7} ${y}Z`)).join('')
  + shape(['#fdba74', WARM], 'M50 40.5H66C68 45 82 45 84 40.5H100C108 46 108 54 100 59H84C82 54 68 54 66 59H50C42 54 42 46 50 40.5Z', 1.8);
// 混合鍵合：兩面磨平，銅墊對銅墊、絕緣層對絕緣層直接貼合，沒有焊料可以外溢
const directBond = () => box('hbm', 6, 12, 138, 24) + box('hbm', 6, 54, 138, 24) + box('ox', 6, 36, 138, 9) + box('ox', 6, 45, 138, 9) + [24, 58, 92, 126].map(x => box('cu', x - 9, 36, 18, 9) + box('cu', x - 9, 45, 18, 9) + box('cu', x - 3, 12, 6, 24, 0, 0.9) + box('cu', x - 3, 54, 6, 24, 0, 0.9)).join('') + line('M6 45H144', '#0f766e', 2.2);

export const PICTORIALS = { retentionJump, eccCorrect, tungstenVoid, molyFill, bumpBridge, directBond, hbmStack, memoryChip, nvmCells, memoryLaws };
export { hbmStack, memoryChip, nvmCells, memoryLaws };
