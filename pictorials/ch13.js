// ch13 的段落實物示意圖繪製函式（自 pictorials.js 依章拆出，函式內容未改）；共用配色與工具在 pictorials/shared.js。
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
  AMBER_XL,
  PINK,
  PINK_L,
  RED,
  LIGHT,
  tools,
  COPPER,
  VIOLET,
  SI_CH,
  card,
  midY,
  treeRow,
  thinArrow,
  bell
} from './shared.js';


// ch13 HBM：上排是製作 HBM 的四步；下排是表格的三種堆疊接合方式。775 µm 與 16 層以上屬於第三種（HBM4／HBM4E），
// 標尺放在第三格旁，晶粒疊含一顆基底晶粒加 16 層 DRAM；混合鍵合是銅對銅、絕緣層對絕緣層同時貼合，介面無縫（技術審查修正）
function hbmStack(spec, en, kit) {
  const { L, t, para, arrow, lead } = tools(spec, en, kit);
  const DIE = '#cbd5e1';
  let svg = '';
  // 上排：四步
  const w = 140, gap = (608 - 4 * w) / 3, y0 = 14;
  const die = (x, y, wd, h) => `<rect x="${x}" y="${y}" width="${wd}" height="${h}" fill="${DIE}" stroke="${INK_2}"/>`;
  const tsv = (x, y, h) => `<rect x="${x}" y="${y}" width="4" height="${h}" fill="${COPPER}" stroke="${RED}" stroke-width=".6"/>`;
  const steps = [
    // TSV 從正面往下做、還沒穿透；磨薄從背面（下方）磨，磨掉的厚度加上剩下的厚度等於原厚度，TSV 從背面露出（審查意見）
    x => die(x + 20, y0 + 20, 100, 34) + [44, 68, 92].map(dx => tsv(x + dx, y0 + 20, 22)).join(''),
    x => die(x + 20, y0 + 20, 100, 22) + `<rect x="${x + 20}" y="${y0 + 42}" width="100" height="12" fill="none" stroke="${MUTED}" stroke-dasharray="3 2"/>` + [44, 68, 92].map(dx => tsv(x + dx, y0 + 20, 22)).join('') + arrow(x + 70, y0 + 64, x + 70, y0 + 46, INK_2, 1.3),
    x => die(x + 20, y0 + 20, 100, 22) + [44, 68, 92].map(dx => tsv(x + dx, y0 + 20, 22) + `<circle cx="${x + dx + 2}" cy="${y0 + 45}" r="3" fill="#e2e8f0" stroke="${INK_2}"/>`).join(''),
    x => [0, 1, 2, 3].map(r => die(x + 30, y0 + 8 + r * 13, 80, 9) + [50, 68, 86].map(dx => tsv(x + dx, y0 + 8 + r * 13, 9) + (r < 3 ? `<circle cx="${x + dx + 2}" cy="${y0 + 19 + r * 13}" r="2" fill="#e2e8f0" stroke="${INK_2}" stroke-width=".6"/>` : '')).join('')).join('')
  ];
  const keys = ['tsv', 'thin', 'bumps', 'stack'];
  const th = Math.max(...keys.map(k => para(0, 0, L(k), w - 12, 10.5, INK, 'middle', 600).height));
  keys.forEach((k, i) => {
    const x = 16 + i * (w + gap);
    svg += `<rect x="${x}" y="${y0}" width="${w}" height="${66 + th}" rx="8" fill="#ffffff" stroke="${LINE}"/>` + steps[i](x) + para(x + w / 2, y0 + 72, L(k), w - 12, 10.5, INK, 'middle', 600).svg;
    if (i < 3) svg += arrow(x + w + 1, y0 + 36, x + w + gap - 1, y0 + 36);
  });
  let y = y0 + 66 + th + 10;
  const def1 = para(170, y + 8, `${L('tsvName')}${en ? ': ' : '：'}${L('tsvDef')}`, 300, 10.5, INK_2);
  const def2 = para(470, y + 8, L('stackDef'), 300, 10.5, INK_2);
  svg += def1.svg + def2.svg;
  y += Math.max(def1.height, def2.height) + 18;
  svg += `<path d="M16 ${y - 8} H624" stroke="${LINE}"/>`;
  // 下排：三種接合方式（同比例；前兩種的縫隙相近，第三種幾乎為零，不標數值）
  const bw = 148, bx = [16, 172, 328];
  const gapH = 14, dieH = 26;
  const pair = (x, yy, mode) => {
    let o = die(x + 18, yy, 112, dieH) + [42, 72, 102].map(dx => tsv(x + dx, yy, dieH)).join('');
    const yb = yy + dieH + (mode === 'hybrid' ? 0 : gapH);
    if (mode === 'ncf') o += `<rect x="${x + 18}" y="${yy + dieH}" width="112" height="${gapH}" fill="#ede9fe" stroke="${VIOLET}" stroke-width=".8"/>`;
    if (mode === 'muf') o += `<rect x="${x + 18}" y="${yy + dieH}" width="112" height="${gapH}" fill="#94a3b8"/>` + arrow(x + 6, yy + dieH + gapH / 2, x + 18, yy + dieH + gapH / 2, INK_2, 1.2);
    if (mode !== 'hybrid') o += [42, 72, 102].map(dx => `<ellipse cx="${x + dx + 2}" cy="${yy + dieH + gapH / 2}" rx="5" ry="${gapH / 2}" fill="#e2e8f0" stroke="${INK_2}"/>`).join('');
    o += die(x + 18, yb, 112, dieH) + [42, 72, 102].map(dx => tsv(x + dx, yb, dieH)).join('');
    // 混合鍵合：銅墊對銅墊、絕緣層對絕緣層，同一條介面
    if (mode === 'hybrid') o += `<rect x="${x + 18}" y="${yb - 4}" width="112" height="8" fill="${TEAL_XL}" stroke="${TEAL}" stroke-width=".8"/>` + [42, 72, 102].map(dx => `<rect x="${x + dx - 4}" y="${yb - 4}" width="12" height="8" fill="${COPPER}" stroke="${RED}" stroke-width=".7"/>`).join('') + `<path d="M${x + 18} ${yb} h112" stroke="${INK}" stroke-width=".5" stroke-opacity=".35"/>`;
    return o;
  };
  const by = y + 24;
  const names = [['tcncf', 'tcncfName', 'ncf'], ['mrmuf', 'mrmufName', 'muf'], ['hybrid', 'cuDesc', 'hybrid']];
  const nh = Math.max(...names.map(([a, b]) => para(0, 0, L(a), bw - 12, 11.5, INK, 'middle', 700).height + para(0, 0, L(b), bw - 12, 10.5).height));
  const boxH = 18 + 2 * dieH + gapH + 22 + nh + 8;
  names.forEach(([a, b, mode], i) => {
    const x = bx[i];
    svg += `<rect x="${x}" y="${by}" width="${bw}" height="${boxH}" rx="8" fill="#ffffff" stroke="${LINE}"/>` + pair(x, by + 18, mode);
    const head = para(x + bw / 2, by + 18 + 2 * dieH + gapH + 22, L(a), bw - 12, 11.5, INK, 'middle', 700);
    svg += head.svg + para(x + bw / 2, by + 18 + 2 * dieH + gapH + 22 + head.height, L(b), bw - 12, 10.5, INK_2).svg;
  });
  // 第一種：熱壓頭往下壓；第二種：一次回焊
  svg += `<rect x="${bx[0] + 74}" y="${by + 4}" width="48" height="8" rx="2" fill="#64748b"/>` + [86, 110].map(dx => arrow(bx[0] + dx, by + 12, bx[0] + dx, by + 17, RED, 1.2)).join('');
  svg += [56, 74, 92].map(dx => `<path d="M${bx[1] + dx} ${by + 14} q-3 -3 0 -6 q3 -3 0 -6" fill="none" stroke="${RED}" stroke-width="1.2"/>`).join('');
  svg += lead(bx[0] + 40, by + 18 + dieH + gapH / 2, bx[0] + 26, by + 14) + t(bx[0] + 6, by + 12, L('microbump'), 9.5, INK_2, 'start');
  // 第三種旁的高度標尺：基底晶粒加 16 層 DRAM，整疊都在封裝高度限制內
  const sx = 488, sTop = by + 34, layers = 16;
  svg += para(558, by + 14, L('gen'), 132, 11, INK, 'middle', 700).svg;

  for (let i = 0; i < layers; i++) svg += `<rect x="${sx}" y="${sTop + i * 6}" width="36" height="5" fill="${DIE}" stroke="${INK_2}" stroke-width=".5"/>`;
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

// ch13 NVM 條例總覽：取代分支圖，根、五個分支與結論照搬，結論放在分支卡內；四類非揮發性記憶體各畫兩個儲存狀態的小剖面。
// 嵌入式快閃只畫 SONOS 堆疊（氮化矽有沒有電子）；MRAM 的磁性穿隧接面夾在上下金屬線之間，下層磁化固定、上層翻轉；
// RRAM 細絲接通或斷開；PCRAM 亂排或規則排列；鐵電層的極化朝上或朝下。不標 0、1，不放阻值符號與化學式下標（技術審查修正）
function nvmCells(spec, en, kit) {
  const { L, t, para, breakAt, arrow, lead } = tools(spec, en, kit);
  const rx = 16, rw = 120, bx = 156, bw = 188, px = 356, pw = 268, gap = 8;
  const cardText = i => {
    const b = para(0, 0, L(`b${i}`), bw - 20, 11, INK, 'start', 700), l = para(0, 0, L(`l${i}`), bw - 20, 10, INK_2, 'start');
    return { b, l, h: b.height + l.height + 4 };
  };
  const ELEC = '#94a3b8';
  // 兩個狀態的中心、中欄標籤位置
  const s1 = px + 58, s2 = px + 210, mid = px + 134;
  const art = [
    null,
    // SONOS：閘極、上氧化層、氮化矽、穿隧氧化層、矽
    y => {
      const stack = (cx, filled) => `<rect x="${cx - 30}" y="${y + 6}" width="60" height="12" fill="#cbd5e1" stroke="${INK_2}" stroke-width=".8"/><rect x="${cx - 30}" y="${y + 18}" width="60" height="4" fill="${TEAL_XL}" stroke="${TEAL}" stroke-width=".6"/>`
        + `<rect x="${cx - 30}" y="${y + 22}" width="60" height="9" fill="#94a3b8" stroke="${INK_2}" stroke-width=".8"/><rect x="${cx - 30}" y="${y + 31}" width="60" height="3" fill="${TEAL_XL}" stroke="${TEAL}" stroke-width=".6"/>`
        + `<rect x="${cx - 30}" y="${y + 34}" width="60" height="12" fill="${SI_CH}" stroke="${INK_2}" stroke-width=".8"/>`
        + (filled ? [-20, -10, 0, 10, 20].map(dx => `<circle cx="${cx + dx}" cy="${y + 26.5}" r="2.2" fill="${BLUE}" stroke="#ffffff" stroke-width=".6"/>`).join('') : '');
      return stack(s1, true) + stack(s2, false) + t(mid, y + 4, L('sonos'), 10, MUTED, 'middle', 700)
        + lead(s1 + 30, y + 26.5, mid - 36, y + 26.5) + t(mid, y + 30, L('trap'), 10.5, BLUE, 'middle', 700);
    },
    // MRAM：上下金屬線夾著 CoFeB／MgO／CoFeB；下層磁化固定，上層與下層同向（平行）或反向（反平行）
    y => {
      const mtj = (cx, flip) => `<rect x="${cx - 32}" y="${y + 2}" width="64" height="8" fill="${COPPER}" stroke="${RED}" stroke-width=".7"/><rect x="${cx - 32}" y="${y + 44}" width="64" height="8" fill="${COPPER}" stroke="${RED}" stroke-width=".7"/>`
        + `<rect x="${cx - 18}" y="${y + 10}" width="36" height="13" fill="#ede9fe" stroke="${VIOLET}" stroke-width=".8"/><rect x="${cx - 18}" y="${y + 23}" width="36" height="5" fill="#e2e8f0" stroke="${INK_2}" stroke-width=".6"/><rect x="${cx - 18}" y="${y + 28}" width="36" height="16" fill="#ede9fe" stroke="${VIOLET}" stroke-width=".8"/>`
        + (flip ? thinArrow(cx + 10, y + 16.5, cx - 10, y + 16.5, VIOLET, 1.6) : thinArrow(cx - 10, y + 16.5, cx + 10, y + 16.5, VIOLET, 1.6)) + thinArrow(cx - 10, y + 36, cx + 10, y + 36, VIOLET, 1.6);
      return mtj(s1, false) + mtj(s2, true) + t(s1, y + 66, L('par'), 10.5, INK, 'middle', 700) + t(s2, y + 66, L('anti'), 10.5, INK, 'middle', 700)
        + t(mid, y + 19, L('cofeb'), 9.5, VIOLET, 'middle', 600) + t(mid, y + 31, L('mgo'), 9.5, INK_2, 'middle', 600) + t(mid, y + 43, L('cofeb'), 9.5, VIOLET, 'middle', 600);
    },
    // 左：RRAM 上下電極夾著氧化物，細絲接通或斷開；右：PCRAM 亂排（非晶態）與規則排列（結晶態）
    y => {
      const rram = (cx, on) => `<rect x="${cx - 20}" y="${y + 12}" width="40" height="6" fill="${ELEC}" stroke="${INK_2}" stroke-width=".7"/><rect x="${cx - 20}" y="${y + 18}" width="40" height="22" fill="${LIGHT}" stroke="${INK_2}" stroke-width=".7"/><rect x="${cx - 20}" y="${y + 40}" width="40" height="6" fill="${ELEC}" stroke="${INK_2}" stroke-width=".7"/>`
        + `<path d="M${cx - 1} 40 l3 -5 l-4 -5 l3 -5${on ? ' l-2 -7' : ''}" transform="translate(0 ${y})" fill="none" stroke="${INK_2}" stroke-width="2.6" stroke-linejoin="round"/>`;
      const r1 = px + 30, r2 = px + 88, c1 = px + 164, c2 = px + 230;
      let o = rram(r1, true) + rram(r2, false) + t((r1 + r2) / 2, y + 6, L('rram'), 10, MUTED, 'middle', 700)
        + para((r1 + r2) / 2, y + 60, L('fil'), 108, 10, INK, 'middle', 700).svg + `<path d="M${px + 124} ${y + 4} V${y + 78}" stroke="${LINE}" stroke-dasharray="3 2"/>`;
      const block = cx => `<rect x="${cx - 24}" y="${y + 12}" width="48" height="34" fill="${AMBER_XL}" stroke="${AMBER}" stroke-width=".8"/>`;
      const rnd = [[4, 5], [13, 21], [25, 8], [36, 27], [42, 13], [8, 30], [30, 18], [19, 12], [40, 4], [22, 29], [4, 17], [33, 7]];
      o += block(c1) + rnd.map(([dx, dy]) => `<circle cx="${c1 - 22 + dx}" cy="${y + 13 + dy}" r="1.8" fill="${AMBER}"/>`).join('')
        + block(c2) + [0, 1, 2, 3].flatMap(r => [0, 1, 2, 3, 4].map(c => `<circle cx="${c2 - 18 + c * 9}" cy="${y + 17 + r * 8.5}" r="1.8" fill="${AMBER}"/>`)).join('')
        + t((c1 + c2) / 2, y + 6, L('pcram'), 10, MUTED, 'middle', 700)
        + breakAt(c1, y + 60, L('amor'), '（', 68, 10, INK, 'middle', 600).svg + breakAt(c2, y + 60, L('cryst'), '（', 68, 10, INK, 'middle', 600).svg;
      return o;
    },
    // 鐵電：上下電極夾著氧化鉿鋯層，極化箭頭朝上或朝下
    y => {
      const fe = (cx, up) => `<rect x="${cx - 30}" y="${y + 8}" width="60" height="6" fill="${ELEC}" stroke="${INK_2}" stroke-width=".7"/><rect x="${cx - 30}" y="${y + 14}" width="60" height="26" fill="${PINK_L}" stroke="${PINK}" stroke-width=".8"/><rect x="${cx - 30}" y="${y + 40}" width="60" height="6" fill="${ELEC}" stroke="${INK_2}" stroke-width=".7"/>`
        + [-18, 0, 18].map(dx => (up ? thinArrow(cx + dx, y + 36, cx + dx, y + 18, PINK, 1.5) : thinArrow(cx + dx, y + 18, cx + dx, y + 36, PINK, 1.5))).join('');
      return fe(s1, true) + fe(s2, false) + t(mid, y + 26, L('hzo'), 10.5, PINK, 'middle', 700) + t(mid, y + 40, L('pol'), 10, INK_2, 'middle', 600);
    }
  ];
  const dramText = () => [para(0, 0, L('b0'), 200, 11, INK, 'start', 700), para(0, 0, L('l0'), 468 - 248, 10.5, INK_2, 'start')];
  // 各小圖相對 y 的實際上下界（含上方小標與下方標籤），用來垂直置中（I1 審查修正：原本照 76 算，SONOS 貼到框、兩張偏上）
  const bounds = [null, [-5, 46], [2, 70], [-3, 76], [8, 46]];
  const rowH = [0, 1, 2, 3, 4].map(i => (i ? Math.max(cardText(i).h + 16, 88) : Math.max(...dramText().map(p => p.height)) + 18));
  let y = 12, svg = '';
  const mids = [];
  rowH.forEach((h, i) => {
    const c = cardText(i), cy = y + h / 2, wide = i === 0;
    const w = wide ? 608 - (bx - 16) : bw;
    svg += card(bx, y, w, h, '#ffffff', LINE, 6);
    if (wide) {
      // DRAM 一支保留文字：分支名與結論排成一列
      const [b0, l0] = dramText();
      const bt = para(bx + 12, midY(cy, b0.height, 11), L('b0'), 200, 11, INK, 'start', 700), lt = para(bx + 236, midY(cy, l0.height, 10.5), L('l0'), w - 248, 10.5, INK_2, 'start');
      svg += bt.svg + arrow(bx + 214, cy, bx + 230, cy, TEAL, 1.2) + lt.svg;
    } else {
      const top = midY(cy, c.h, 11);
      svg += para(bx + 12, top, L(`b${i}`), bw - 20, 11, INK, 'start', 700).svg + para(bx + 12, top + c.b.height + 4, L(`l${i}`), bw - 20, 10, INK_2, 'start').svg
        + card(px, y, pw, h, LIGHT, LINE, 6) + arrow(bx + bw + 1, cy, px - 1, cy, TEAL, 1.2) + art[i](y + (h - (bounds[i][1] - bounds[i][0])) / 2 - bounds[i][0]);
    }
    mids.push(cy);
    y += h + gap;
  });
  const bottom = y - gap, ry = (12 + bottom) / 2;
  const rp = para(0, 0, L('root'), rw - 16, 11.5, INK, 'middle', 700), rh = rp.height + 18;
  svg += card(rx, ry - rh / 2, rw, rh, TEAL_XL, TEAL, 6) + para(rx + rw / 2, midY(ry, rp.height, 11.5), L('root'), rw - 16, 11.5, INK, 'middle', 700).svg
    + mids.map(m => `<path d="M${rx + rw} ${ry} C ${rx + rw + 12} ${ry}, ${bx - 16} ${m}, ${bx - 7} ${m}" fill="none" stroke="${TEAL}" stroke-width="1.2"/>` + arrow(bx - 8, m, bx - 1, m, TEAL, 1.2)).join('');
  return { svg, height: bottom + 10 };
}

// ch13 定量物理定律：上半照搬分支圖（根、三條分支與結論，含「QLC 需高速周邊與 LDPC」：2.36.0 正文校勘 I7-1 拿掉原本的 CBA）；
// 下半兩張數據卡：TLC 與 QLC 在同寬的約 5 V 視窗內切出 8 與 16 個互不重疊的窄鐘形；
// HBM3E 與 HBM4 的介面位元數與頻寬，匯流排線數只是示意，不放只在 TeX 裡的 9.6 與 1.2（技術審查修正）
function memoryLaws(spec, en, kit) {
  const { L, t, para, arrow } = tools(spec, en, kit);
  const tree = treeRow(L, para, arrow, 14, 'root', [['b0', 'l0'], ['b1', 'l1'], ['b2', 'l2']], -1);
  let svg = tree.svg;
  const y0 = tree.bottom + 16, ch = 172; // 右卡頻寬分標準與量產品兩段，英文第二段會折成兩行
  // 左卡：多態視窗
  const wl = 90, wr = 300, rows = [[y0 + 70, 8, 'tlc', 'n8'], [y0 + 114, 16, 'qlc', 'n16']];
  svg += card(16, y0, 352, ch, AMBER_XL, AMBER, 8) + t(30, y0 + 22, L('b1'), 11.5, INK, 'start', 800)
    + `<path d="M${wl} ${y0 + 42} V${y0 + 120} M${wr} ${y0 + 42} V${y0 + 120}" stroke="${AMBER}" stroke-dasharray="3 2"/>`;
  rows.forEach(([base, n, tag, num], k) => {
    const pitch = (wr - wl) / n, hw = pitch * 0.38;
    svg += t(30, base - 8, L(tag), 11.5, INK, 'start', 800) + t(30, base + 8, L(num), 13, TEAL, 'start', 800)
      + (k ? thinArrow(wl - 14, base, wr + 16, base, INK_2, 1) : `<path d="M${wl - 14} ${base} H${wr + 10}" stroke="${INK_2}"/>`)
      + Array.from({ length: n }, (_, i) => `<path d="${bell(wl + pitch * (i + 0.5), hw, 24, base)}" fill="${BLUE_L}" stroke="${BLUE}" stroke-width=".9"/>`).join('');
  });
  svg += t(wr + 20, y0 + 118, L('vt'), 10.5, INK_2, 'start', 600)
    + `<path d="M${wl} ${y0 + 126} v5 H${wr} v-5" fill="none" stroke="${AMBER}" stroke-width="1.4"/>` + t((wl + wr) / 2, y0 + 146, L('window'), 11, AMBER, 'middle', 700)
    + t(352, y0 + 38, L('states'), 10.5, BLUE, 'end', 600);
  // 右卡：HBM 介面位元數
  const hx = 376, bus = (x, y, n) => `<path d="M${x} ${y} H${x + n * 6} M${x} ${y + 20} H${x + n * 6}" stroke="${INK_2}" stroke-width="1.6"/>` + Array.from({ length: n }, (_, i) => `<path d="M${x + 3 + i * 6} ${y + 2} V${y + 18}" stroke="${TEAL}" stroke-width="1.4"/>`).join('');
  svg += card(hx, y0, 248, ch, TEAL_XL, TEAL, 8) + t(hx + 14, y0 + 22, L('b2'), 11.5, INK, 'start', 800)
    + t(hx + 14, y0 + 54, L('hbm3e'), 11, INK, 'start', 800) + bus(hx + 68, y0 + 40, 8) + t(hx + 124, y0 + 54, L('w1'), 11, TEAL, 'start', 700)
    + arrow(hx + 92, y0 + 66, hx + 92, y0 + 82, TEAL, 1.4) + t(hx + 100, y0 + 78, L('dbl'), 10.5, TEAL, 'start', 700)
    + t(hx + 14, y0 + 104, L('hbm4'), 11, INK, 'start', 800) + bus(hx + 68, y0 + 90, 16) + t(hx + 172, y0 + 104, L('w2'), 11, TEAL, 'start', 700)
    + t(hx + 14, y0 + 130, L('bw'), 12, TEAL, 'start', 800)
    + para(hx + 14, y0 + 147, L('bwNow'), 224, 11, TEAL, 'start', 700).svg;
  return { svg, height: y0 + ch + 8 };
}

export const PICTORIALS = { hbmStack, memoryChip, nvmCells, memoryLaws };
export { hbmStack, memoryChip, nvmCells, memoryLaws };
