// ch08 的段落實物示意圖繪製函式（自 pictorials.js 依章拆出，函式內容未改）；共用配色與工具在 pictorials/shared.js。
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
  BLUE_XL,
  AMBER,
  AMBER_XL,
  RED,
  SI,
  LIGHT,
  tools,
  COPPER,
  hills,
  curve,
  W_PLUG,
  card,
  midY,
  treeRow,
  thinArrow,
  DIEL_C,
  BARRIER,
  OXIDE,
  OXIDE_LINE,
  excessHatch
} from './shared.js';


// ch08 為什麼要磨平：左上層層堆疊後表面像丘陵；左下 CMP 磨平；右邊兩個問題（對不準焦、溝槽外多餘的銅去不掉）
function whyPlanarize(spec, en, kit) {
  const { L, t, para, arrow, mark } = tools(spec, en, kit);
  const head = para(160, 20, L('follows'), 290, 11.5, INK, 'middle', 700);
  let svg = head.svg;
  const top = 20 + head.height + 10;
  const feats = [70, 150, 230];
  // 由上往下畫：每層都從自己的表面一路填到基板，下一層再蓋上去；整片薄膜只會順著起伏，不會放大高低差（審查意見）
  [[top + 24, 15, AMBER_XL, AMBER], [top + 40, 15, BLUE_XL, BLUE], [top + 56, 15, TEAL_XL, TEAL]].forEach(([base, h, fill, stroke]) => {
    svg += `<path d="${curve(hills(30, 290, base, h, feats, 26))} L290 ${top + 96} L30 ${top + 96} Z" fill="${fill}" stroke="${stroke}"/>`;
  });
  svg += feats.map(c => `<rect x="${c - 18}" y="${top + 70}" width="36" height="12" fill="${COPPER}" stroke="${RED}"/>`).join('') + `<rect x="30" y="${top + 82}" width="260" height="20" fill="${SI}" stroke="${INK_2}"/>`;
  const hilly = para(160, top + 122, L('hills'), 290, 11, INK_2);
  svg += hilly.svg;
  // 左下：CMP 磨平後
  let y = top + 122 + hilly.height + 12;
  svg += arrow(160, y - 4, 160, y + 18, TEAL, 1.6);
  const cmp = para(176, y + 12, L('cmp'), 140, 11, TEAL, 'start', 700);
  svg += cmp.svg;
  y += Math.max(28, cmp.height + 14);
  svg += `<rect x="30" y="${y}" width="260" height="34" fill="${TEAL_XL}" stroke="${TEAL}"/>` + feats.map(c => `<rect x="${c - 18}" y="${y + 22}" width="36" height="12" fill="${COPPER}" stroke="${RED}"/>`).join('')
    + `<rect x="30" y="${y + 34}" width="260" height="18" fill="${SI}" stroke="${INK_2}"/>`;
  const level = para(160, y + 70, L('level'), 290, 10.5, INK_2);
  svg += level.svg;
  const leftBottom = y + 70 + level.height;
  // 右：兩個問題
  const rx = 330;
  svg += t(rx + 147, 20, L('twoProblems'), 12, INK, 'middle', 700);
  svg += `<rect x="${rx}" y="34" width="294" height="0" rx="8" fill="#ffffff" stroke="${LINE}"/>` + mark(rx + 2, 36, 'A');
  const fa = para(rx + 147, 56, L('focus'), 260, 12, INK, 'middle', 700);
  svg += fa.svg;
  const fy = 56 + fa.height + 16;
  // 清楚成像的範圍很淺：高處在範圍內、低處在範圍外
  svg += `<rect x="${rx + 20}" y="${fy + 6}" width="254" height="14" fill="${TEAL_XL}"/><path d="M${rx + 20} ${fy + 6} h254 M${rx + 20} ${fy + 20} h254" stroke="${TEAL}" stroke-dasharray="4 3"/>`
    + `<path d="${curve(hills(rx + 20, rx + 274, fy + 46, 34, [rx + 90, rx + 210], 30))} L${rx + 274} ${fy + 64} L${rx + 20} ${fy + 64} Z" fill="${BLUE_XL}" stroke="${BLUE}"/>`
    // 虛線帶就是能清楚成像的焦距範圍，標在兩座山丘之間（審查意見：原本沒有標示）
    + t(rx + 150, fy + 17, L('focusRange'), 10, TEAL, 'middle', 600);
  const fn = para(rx + 147, fy + 82, L('focusNote'), 260, 10.5, INK_2);
  svg += fn.svg;
  const by = fy + 82 + fn.height + 14;
  svg += `<rect x="${rx}" y="${by}" width="294" height="0" rx="8" fill="#ffffff" stroke="${LINE}"/>` + mark(rx + 2, by + 2, 'B');
  const eb = para(rx + 147, by + 22, L('excess'), 260, 12, INK, 'middle', 700);
  svg += eb.svg;
  const ey = by + 22 + eb.height + 10;
  svg += `<rect x="${rx + 30}" y="${ey + 12}" width="234" height="34" fill="${TEAL_XL}" stroke="${TEAL}"/>`
    + `<path d="M${rx + 30} ${ey} H${rx + 264} V${ey + 12} H${rx + 224} V${ey + 34} H${rx + 194} V${ey + 12} H${rx + 162} V${ey + 34} H${rx + 132} V${ey + 12} H${rx + 100} V${ey + 34} H${rx + 70} V${ey + 12} H${rx + 30} Z" fill="${COPPER}" stroke="${RED}"/>`
    // 虛線是要磨到的位置：線以上就是溝槽外多餘的銅
    + `<path d="M${rx + 20} ${ey + 12} H${rx + 274}" stroke="${INK}" stroke-dasharray="4 3"/>`;
  const en2 = para(rx + 147, ey + 64, L('excessNote'), 260, 10.5, INK_2);
  svg += en2.svg;
  const rightBottom = ey + 64 + en2.height;
  svg = svg.replace('height="0"', `height="${by - 8 - 34}"`).replace('height="0"', `height="${rightBottom + 4 - by}"`);
  return { svg, height: Math.ceil(Math.max(leftBottom, rightBottom + 4) + 8) };
}

// ch08 假圖形：上排俯視，空曠區補上不通電的假圖形（小方塊不和導線相連）；下排剖面以銅 CMP 為例，
// 沒補時密集導線區較低（導線較薄）、空曠區較高，補了之後平坦、導線厚度一致（技術審查修正）
function dummyFill(spec, en, kit) {
  const { L, t, para, lead } = tools(spec, en, kit);
  const head = para(320, 20, L('rateDensity'), 560, 11.5, INK, 'middle', 700);
  let svg = head.svg;
  const top = 20 + head.height + 10;
  const plan = (x, fill) => {
    let out = `<rect x="${x}" y="${top}" width="288" height="96" rx="4" fill="${LIGHT}" stroke="${LINE}"/>`
      + Array.from({ length: 9 }, (_, i) => `<rect x="${x + 12 + i * 13}" y="${top + 10}" width="7" height="76" fill="${COPPER}" stroke="${RED}" stroke-width=".8"/>`).join('');
    if (fill) for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) out += `<rect x="${x + 152 + i * 18}" y="${top + 12 + j * 20}" width="10" height="10" fill="${COPPER}" fill-opacity=".55" stroke="${RED}" stroke-width=".8"/>`;
    return out;
  };
  svg += plan(16, false) + plan(336, true);
  const empty = para(226, top + 50, L('emptyArea'), 120, 10.5, INK_2);
  svg += empty.svg;
  const added = para(480, top + 118, L('added'), 280, 11, INK, 'middle', 700);
  const noCurrent = para(480, top + 118 + added.height, L('noCurrent'), 280, 10.5, INK_2);
  svg += added.svg + noCurrent.svg + lead(530, top + 86, 530, top + 106);
  // 下排：研磨後的剖面
  const sy = top + 118 + added.height + noCurrent.height + 28;
  const dense = x => Array.from({ length: 9 }, (_, i) => x + 12 + i * 13);
  // 沒補：密集區表面較低，導線較薄；空曠區較高
  svg += `<path d="M16 ${sy + 12} H130 C150 ${sy + 12}, 160 ${sy}, 180 ${sy} H304 V${sy + 46} H16 Z" fill="${TEAL_XL}" stroke="${TEAL}"/>`
    + dense(16).map(x => `<rect x="${x}" y="${sy + 12}" width="7" height="22" fill="${COPPER}" stroke="${RED}" stroke-width=".8"/>`).join('')
    + `<rect x="16" y="${sy + 46}" width="288" height="12" fill="${SI}" stroke="${INK_2}"/><path d="M16 ${sy} H304" stroke="${INK}" stroke-dasharray="4 3"/>`;
  // 補了：整片平坦，導線與假圖形厚度一致
  svg += `<rect x="336" y="${sy + 4}" width="288" height="42" fill="${TEAL_XL}" stroke="${TEAL}"/>`
    + dense(336).map(x => `<rect x="${x}" y="${sy + 4}" width="7" height="30" fill="${COPPER}" stroke="${RED}" stroke-width=".8"/>`).join('')
    + Array.from({ length: 7 }, (_, i) => `<rect x="${488 + i * 18}" y="${sy + 4}" width="10" height="30" fill="${COPPER}" fill-opacity=".55" stroke="${RED}" stroke-width=".8"/>`).join('')
    + `<rect x="336" y="${sy + 58 - 12}" width="288" height="12" fill="${SI}" stroke="${INK_2}"/>`;
  let ly = sy + 78;
  const uneven = para(160, ly, L('uneven'), 280, 11, RED, 'middle', 700);
  ly += uneven.height + 2;
  const effects = para(160, ly, [L('notFlat'), L('defocus'), L('thickness'), L('shorts')].join(en ? ', ' : '、'), 280, 10.5, INK_2);
  const even = para(480, sy + 78, L('evenDensity'), 280, 11, TEAL, 'middle', 700);
  const polish = para(480, sy + 78 + even.height + 2, L('polishEven'), 280, 10.5, INK_2);
  svg += uneven.svg + effects.svg + even.svg + polish.svg;
  return { svg, height: Math.ceil(Math.max(ly + effects.height, sy + 80 + even.height + polish.height) + 6) };
}

// ch08 CMP 用在哪裡：四欄，每欄上下兩個小剖面，向下箭頭表示研磨；紅色斜線是要被磨掉的多餘部分。
// 技術審查修正：不寫「磨前／磨後」、不放章節號；STI 的主動區頂面畫一層不標字的停止層，磨完與停止層齊平
function cmpUses(spec, en, kit) {
  const { L, t, para, arrow } = tools(spec, en, kit);
  const w = 146, gap = 8, xs = [0, 1, 2, 3].map(i => 16 + i * (w + gap)), keys = [['sti', 'stiDo'], ['diel', 'dielDo'], ['w', 'wDo'], ['cu', 'cuDo']], ex = ['exOx', 'insul', 'exW', 'exCu'];
  const sti = (x, y, after) => {
    const a = x + 14, b = x + w - 14, tr = [[x + 44, 20], [x + 86, 20]];
    let o = `<rect x="${a}" y="${y + 18}" width="${b - a}" height="32" fill="${SI}" stroke="${INK_2}"/>`;
    o += [[a, x + 44], [x + 64, x + 86], [x + 106, b]].map(([p, q]) => `<rect x="${p}" y="${y + 14}" width="${q - p}" height="4" fill="#94a3b8" stroke="${INK_2}" stroke-width=".6"/>`).join('');
    o += tr.map(([p, tw]) => `<rect x="${p}" y="${y + 14}" width="${tw}" height="24" fill="${OXIDE}" stroke="${OXIDE_LINE}"/>`).join('');
    if (!after) o += `<rect x="${a}" y="${y + 4}" width="${b - a}" height="10" fill="${OXIDE}" stroke="${OXIDE_LINE}"/>` + excessHatch(a, y + 4, b - a, 10);
    return o;
  };
  const diel = (x, y, after) => {
    const a = x + 14, b = x + w - 14, ls = [x + 30, x + 64, x + 98];
    let o = `<rect x="${a}" y="${y + 40}" width="${b - a}" height="10" fill="${SI}" stroke="${INK_2}"/>`;
    if (after) o += `<rect x="${a}" y="${y + 18}" width="${b - a}" height="22" fill="${TEAL_XL}" stroke="${TEAL}"/>`;
    else {
      let d = `M${a} ${y + 40} V${y + 14}`;
      for (const l of ls) d += ` H${l - 4} Q${l - 4} ${y + 4} ${l + 9} ${y + 4} Q${l + 22} ${y + 4} ${l + 22} ${y + 14}`;
      d += ` H${b} V${y + 40} Z`;
      o += `<path d="${d}" fill="${TEAL_XL}" stroke="${TEAL}"/>` + excessHatch(a, y + 14, b - a, 4) + ls.map(l => excessHatch(l + 1, y + 7, 16, 7)).join('');
    }
    return o + ls.map(l => `<rect x="${l}" y="${y + 30}" width="18" height="10" fill="${COPPER}" stroke="${RED}"/>`).join('');
  };
  const wcmp = (x, y, after) => {
    const a = x + 14, b = x + w - 14, hs = [x + 46, x + 88];
    let o = `<rect x="${a}" y="${y + 44}" width="${b - a}" height="6" fill="${SI}" stroke="${INK_2}"/><rect x="${a}" y="${y + 14}" width="${b - a}" height="30" fill="${DIEL_C}" stroke="${INK_2}"/>`;
    o += hs.map(h => `<rect x="${h}" y="${y + 14}" width="12" height="30" fill="${W_PLUG}" stroke="${INK_2}"/><path d="M${h + 1} ${y + 14} V${y + 43} H${h + 11} V${y + 14}" fill="none" stroke="${BARRIER}" stroke-width=".8"/>`).join('');
    if (!after) o += `<rect x="${a}" y="${y + 6}" width="${b - a}" height="8" fill="${W_PLUG}" stroke="${INK_2}"/>` + excessHatch(a, y + 6, b - a, 8);
    return o;
  };
  const cu = (x, y, after) => {
    const a = x + 14, b = x + w - 14, ts = [[x + 28, 30], [x + 84, 22]];
    let o = `<rect x="${a}" y="${y + 14}" width="${b - a}" height="36" fill="${DIEL_C}" stroke="${INK_2}"/>`;
    if (!after) o += `<rect x="${a}" y="${y + 4}" width="${b - a}" height="10" fill="${COPPER}"/>` + excessHatch(a, y + 4, b - a, 10) + `<path d="M${a} ${y + 14} V${y + 4} H${b} V${y + 14}" fill="none" stroke="${RED}" stroke-width=".8"/>`;
    o += ts.map(([p, tw]) => `<rect x="${p}" y="${y + 13.5}" width="${tw}" height="20.5" fill="${COPPER}"/><path d="M${p} ${y + 14} V${y + 34} H${p + tw} V${y + 14}" fill="none" stroke="${BARRIER}" stroke-width="1.6"/>`).join('');
    if (!after) o += [[a, ts[0][0]], [ts[0][0] + ts[0][1], ts[1][0]], [ts[1][0] + ts[1][1], b]].map(([p, q]) => `<path d="M${p} ${y + 14} H${q}" stroke="${BARRIER}" stroke-width="1.6"/>`).join('');
    return o;
  };
  const draws = [sti, diel, wcmp, cu];
  const descs = keys.map(([, d]) => para(0, 0, L(d), w - 16, 10.5)), dh = Math.max(...descs.map(p => p.height));
  const ch = 184 + dh + 8;
  let svg = '';
  xs.forEach((x, i) => {
    svg += card(x, 12, w, ch, '#ffffff', LINE) + para(x + w / 2, 32, L(keys[i][0]), w - 16, 12, INK, 'middle', 800).svg
      + t(x + w / 2, 50, L(ex[i]), 9.5, i === 1 ? TEAL : RED, 'middle', 700)
      + draws[i](x, 52, false) + arrow(x + w / 2, 108, x + w / 2, 124, TEAL, 1.6) + draws[i](x, 126, true)
      + para(x + w / 2, 196, L(keys[i][1]), w - 16, 10.5, INK_2).svg;
  });
  return { svg, height: 12 + ch + 8 };
}

// ch08 磨到哪裡該停：取代三欄比較方框，標題與八句照搬。終點偵測：快磨完、露出下層的剖面，旁邊是摩擦力與反光隨研磨時間的小曲線，
// 換材料那一刻同時轉折；停止層：被磨材料裡的向下箭頭長、到停止層變短；微調研磨時間：研磨速度隨研磨墊用久慢慢漂移，量測後回饋到下一批。
// 技術審查修正：三格並列不編號，曲線不標數值，速度只畫成緩慢單調的漂移
function cmpStop(spec, en, kit) {
  const { L, t, para, arrow, lead, icon } = tools(spec, en, kit);
  const cw = 196, gap = 10, xs = [0, 1, 2].map(i => 16 + i * (cw + gap)), dy = 46, dh = 96;
  const items = [['i1a', 'i1b', 'i1c'], ['i2a', 'i2b'], ['i3a', 'i3b', 'i3c']];
  const blocks = items.map(ks => ks.map(k => para(0, 0, L(k), cw - 24, 10.5)));
  const th = Math.max(...blocks.map(b => b.reduce((s, p) => s + p.height + 3, 0)));
  const ch = dy + dh + th + 14;
  let svg = '';
  xs.forEach((x, i) => {
    svg += card(x, 12, cw, ch, '#ffffff', LINE) + para(x + cw / 2, 34, L(`t${i + 1}`), cw - 16, 12, AMBER, 'middle', 800).svg;
    let yy = 12 + dy + dh + 12;
    blocks[i].forEach((p, j) => { svg += para(x + cw / 2, yy, L(items[i][j]), cw - 24, 10.5, j === blocks[i].length - 1 ? INK : INK_2, 'middle', j === blocks[i].length - 1 ? 600 : 400).svg; yy += p.height + 3; });
  });
  const y = 12 + dy;
  // 終點偵測：上層材料快磨完，露出下層；右邊是摩擦力與反光的小曲線
  let x = xs[0];
  svg += `<rect x="${x + 10}" y="${y + 52}" width="76" height="26" fill="${BLUE_L}" stroke="${BLUE}"/><path d="M${x + 10} ${y + 52} V${y + 46} H${x + 30} Q${x + 36} ${y + 46} ${x + 38} ${y + 52} M${x + 58} ${y + 52} Q${x + 60} ${y + 46} ${x + 66} ${y + 46} H${x + 86} V${y + 52}" fill="${TEAL_L}" stroke="${TEAL}"/>`
    + `<rect x="${x + 6}" y="${y + 36}" width="84" height="10" rx="2" fill="#cbd5e1" stroke="${INK_2}"/>` + arrow(x + 48, y + 14, x + 48, y + 34, INK_2, 1.3);
  const gx = x + 104, gy = y + 70, gw = 80;
  svg += arrow(gx, gy, gx + gw, gy, INK_2, 1) + arrow(gx, gy, gx, y + 4, INK_2, 1)
    + `<path d="M${gx + 2} ${y + 46} H${gx + 44} L${gx + 50} ${y + 30} H${gx + gw - 4}" fill="none" stroke="${RED}" stroke-width="1.6"/>`
    + `<path d="M${gx + 2} ${y + 20} H${gx + 44} L${gx + 50} ${y + 58} H${gx + gw - 4}" fill="none" stroke="${BLUE}" stroke-width="1.6"/>`
    + `<path d="M${gx + 47} ${y + 6} V${gy}" stroke="${MUTED}" stroke-dasharray="3 2"/>`
    + `<path d="M${x + 48} ${y + 57} H${gx + 47}" stroke="${MUTED}" stroke-dasharray="3 2"/>`
    + t(gx + 4, y + 42, L('friction'), 9, RED, 'start', 700) + t(gx + 4, y + 16, L('reflect'), 9, BLUE, 'start', 700)
    + t(gx + gw, gy + 12, L('ptime'), 9, MUTED, 'end', 600);
  // 停止層：被磨材料中的向下箭頭長，到停止層變短
  x = xs[1];
  svg += `<rect x="${x + 16}" y="${y + 70}" width="164" height="10" fill="${SI}" stroke="${INK_2}"/><rect x="${x + 16}" y="${y + 60}" width="164" height="10" fill="#94a3b8" stroke="${INK_2}"/>`
    + `<rect x="${x + 16}" y="${y + 36}" width="82" height="24" fill="${TEAL_L}" stroke="${TEAL}"/>`
    + arrow(x + 57, y + 4, x + 57, y + 34, RED, 2) + arrow(x + 139, y + 46, x + 139, y + 58, RED, 2)
    + t(x + 22, y + 68.5, L('t2'), 8.5, INK, 'start', 700);
  // 微調研磨時間：研磨速度隨研磨墊用久慢慢漂移；量測後回饋到下一批
  x = xs[2];
  const cx0 = x + 16, cy0 = y + 44;
  const stack = (cx, cy, c) => [0, 5, 10].map(d => `<ellipse cx="${cx}" cy="${cy + d}" rx="15" ry="4" fill="#e2e8f0" stroke="${c}"/>`).join('');
  svg += arrow(cx0, cy0, cx0 + 164, cy0, INK_2, 1) + arrow(cx0, cy0, cx0, y + 2, INK_2, 1)
    + `<path d="M${cx0 + 4} ${y + 16} C${cx0 + 60} ${y + 19}, ${cx0 + 110} ${y + 28}, ${cx0 + 160} ${y + 36}" fill="none" stroke="${TEAL}" stroke-width="1.8"/>`
    + t(cx0 + 6, y + 9, L('rate'), 9, MUTED, 'start', 600) + t(cx0 + 150, y + 22, L('wear'), 9.5, TEAL, 'end', 700)
    + stack(x + 34, y + 62, INK_2) + t(x + 34, y + 92, L('prev'), 9.5, INK_2, 'middle', 700)
    + arrow(x + 52, y + 68, x + 80, y + 68, AMBER, 1.4) + icon('ruler', x + 86, y + 57, 22, INK_2)
    + arrow(x + 114, y + 68, x + 142, y + 68, AMBER, 1.4) + stack(x + 162, y + 62, TEAL) + t(x + 162, y + 92, L('next'), 9.5, TEAL, 'middle', 700);
  return { svg, height: 12 + ch + 8 };
}

// ch08 常見異常：五張卡片，每張是一個 CMP 異常的小剖面、名稱與結果（可能原因留給下方表格）；版式沿用 ch05、ch06 的異常卡
function cmpDefects(spec, en, kit) {
  const { L, para } = tools(spec, en, kit);
  const w = 115.2, gap = 8;
  const base = (x, y) => `<rect x="${x + 8}" y="${y + 30}" width="${w - 16}" height="34" fill="${DIEL_C}" stroke="${INK_2}"/>`;
  const line = (x0, y, wd, top = 30, cls = '') => `<rect x="${x0}" y="${y + top}" width="${wd}" height="${54 - top}" fill="${COPPER}" stroke="${RED}" stroke-width=".9"${cls}/>`;
  const art = [
    // 磨過頭或磨不夠：兩個小剖面對同一條目標虛線，左邊高於、右邊低於
    (x, y) => [[x + 8, 22], [x + 62, 36]].map(([bx, top]) => `<rect x="${bx}" y="${y + 50}" width="45" height="14" fill="${SI}" stroke="${INK_2}"/><rect x="${bx}" y="${y + top}" width="45" height="${50 - top}" fill="${TEAL_L}" stroke="${TEAL}"/>`).join('')
      + `<path d="M${x + 4} ${y + 29} H${x + w - 4}" stroke="${INK_2}" stroke-dasharray="3 2"/>`,
    // 碟化與侵蝕：左邊寬銅線中間凹下；右邊密集細線區整片較低；虛線是周圍表面
    (x, y) => base(x, y) + `<path d="M${x + 14} ${y + 30} Q${x + 30} ${y + 40} ${x + 46} ${y + 30} Z" fill="#ffffff"/><path d="M${x + 14} ${y + 30} Q${x + 30} ${y + 40} ${x + 46} ${y + 30} V${y + 54} H${x + 14} Z" fill="${COPPER}" stroke="${RED}" stroke-width=".9"/>`
      + `<path d="M${x + 58} ${y + 30} H${x + 62} V${y + 35} H${x + 102} V${y + 30}" fill="#ffffff" stroke="${INK_2}"/>` + [64, 74, 84, 94].map(d => `<rect x="${x + d}" y="${y + 35}" width="5" height="19" fill="${COPPER}" stroke="${RED}" stroke-width=".7"/>`).join('')
      + `<path d="M${x + 4} ${y + 30} H${x + w - 4}" stroke="${INK}" stroke-dasharray="3 2"/>`,
    // 刮傷：一道 V 形刻痕切進導線
    (x, y) => base(x, y) + line(x + 24, y, 22) + line(x + 70, y, 22) + `<path d="M${x + 22} ${y + 29.5} L${x + 37} ${y + 46} L${x + 52} ${y + 29.5} Z" fill="#ffffff" stroke="${RED}" stroke-width="1.3"/>`,
    // 金屬殘留：兩條導線之間的絕緣層表面留著一層薄金屬，兩端都接到導線
    (x, y) => base(x, y) + line(x + 18, y, 22) + line(x + 76, y, 22) + `<rect x="${x + 18}" y="${y + 27}" width="80" height="3" fill="${COPPER}" stroke="${RED}" stroke-width="1.2"/>`,
    // 腐蝕：銅導線頂面不規則的坑洞
    (x, y) => base(x, y) + line(x + 26, y, 64) + [[36, 4], [50, 3], [62, 5], [78, 3.5]].map(([d, r]) => `<path d="M${x + d - r} ${y + 30} A${r} ${r} 0 0 0 ${x + d + r} ${y + 30} Z" fill="#ffffff" stroke="${RED}" stroke-width="1.1"/>`).join('')
  ];
  const cards = [['over', 'overR'], ['dish', 'dishR'], ['scratch', 'scratchR'], ['residue', 'residueR'], ['corr', 'corrR']];
  const texts = cards.map(([a, b]) => [para(0, 0, L(a), w - 14, 11, INK, 'middle', 700), para(0, 0, L(b), w - 14, 10)]);
  const head = Math.max(...texts.map(([a]) => a.height)), cardH = 88 + head + Math.max(...texts.map(([, b]) => b.height)) + 6;
  let svg = '';
  cards.forEach(([a, b], i) => {
    const x = 16 + i * (w + gap);
    svg += card(x, 12, w, cardH, '#ffffff', LINE) + art[i](x, 16) + para(x + w / 2, 100, L(a), w - 14, 11, INK, 'middle', 700).svg + para(x + w / 2, 100 + head + 2, L(b), w - 14, 10, RED).svg;
  });
  return { svg, height: 12 + cardH + 8 };
}

// ch08 CMP 平坦化條例總覽：上排照搬四段條例（名稱與註記），後段銅雙鑲嵌那張以琥珀色標出並拉虛線到下半；
// 下半是銅雙鑲嵌三步研磨的四個小剖面：起始整面厚銅 → 高速除銅（溝外剩薄銅）→ 軟著陸清銅（停在阻障層）→ 阻障層與介電質微拋（低壓）。
// 技術審查修正：不用 Step 與數字；溝內的銅與側壁、底部的阻障層一直保留，被磨掉的只有溝外的阻障層；本圖不放數字
function cmpClauses(spec, en, kit) {
  const { L, t, para, breakAt, arrow, lead } = tools(spec, en, kit);
  const cw = 140, gap = 16, xs = [0, 1, 2, 3].map(i => 16 + i * (cw + gap)), hi = 2;
  const nm = [0, 1, 2, 3].map(i => para(0, 0, L(`s${i}`), cw - 16, 11, INK, 'middle', 700)), nt = [0, 1, 2, 3].map(i => para(0, 0, L(`n${i}`), cw - 16, 10));
  const nh = Math.max(...nm.map(p => p.height)), th = Math.max(...nt.map(p => p.height)), ch = 14 + nh + 4 + th + 10, py = 12 + ch + 30;
  let svg = `<path d="M${xs[hi] + 10} ${12 + ch} L24 ${py} M${xs[hi] + cw - 10} ${12 + ch} L616 ${py}" fill="none" stroke="${AMBER}" stroke-dasharray="4 3"/>`;
  xs.forEach((x, i) => {
    const on = i === hi;
    svg += card(x, 12, cw, ch, on ? AMBER_XL : '#ffffff', on ? AMBER : LINE, 6) + para(x + cw / 2, 12 + 20, L(`s${i}`), cw - 16, 11, on ? AMBER : INK, 'middle', 700).svg
      + para(x + cw / 2, 12 + 20 + nh + 4, L(`n${i}`), cw - 16, 10, INK_2).svg;
    if (i < 3) svg += arrow(x + cw + 3, 12 + ch / 2, x + cw + gap - 3, 12 + ch / 2, TEAL, 1.5);
  });
  // 下半：四個小剖面；溝外的銅由厚到無，最後一步磨掉溝外的阻障層、介電質頂面略降
  const sw = 112, sx = [0, 1, 2, 3].map(i => 34 + i * (sw + 38)), top = py + 88;
  const sect = (x, stage) => {
    const dTop = stage === 3 ? top + 1.6 : top, tr = [[x + 12, 46], [x + 74, 22]];
    let o = `<rect x="${x}" y="${dTop}" width="${sw}" height="${top + 40 - dTop}" fill="#f0fdfa" stroke="${TEAL}"/>`;
    if (stage < 2) { const h = stage ? 4 : 20; o += `<rect x="${x}" y="${top - h}" width="${sw}" height="${h}" fill="${COPPER}"/><path d="M${x} ${top} V${top - h} H${x + sw} V${top}" fill="none" stroke="${RED}" stroke-width=".8"/>`; }
    o += tr.map(([p, tw]) => `<rect x="${p}" y="${dTop - 0.5}" width="${tw}" height="${top + 24.5 - dTop}" fill="${COPPER}"/><path d="M${p} ${dTop} V${top + 24} H${p + tw} V${dTop}" fill="none" stroke="${BARRIER}" stroke-width="1.8"/>`).join('');
    // 溝外的阻障層只在兩個開口以外，溝內的銅和上方的銅相連（審查修正，高）
    if (stage < 3) o += [[x, tr[0][0]], [tr[0][0] + tr[0][1], tr[1][0]], [tr[1][0] + tr[1][1], x + sw]].map(([p, q]) => `<path d="M${p} ${top} H${q}" stroke="${BARRIER}" stroke-width="1.8"/>`).join('');
    return o;
  };
  let band = sx.map((x, i) => sect(x, i)).join('');
  const steps = [['bulk', null], ['soft', 'stopTa'], ['buff', 'low']];
  steps.forEach(([k, n], i) => {
    const ax = sx[i] + sw + 4, bx = sx[i + 1] - 4, mx = (ax + bx) / 2;
    band += arrow(ax, top + 18, bx, top + 18, AMBER, 1.8);
    // 步驟名放在兩格之間、剖面上方，虛線往下接到箭頭
    const p = breakAt(mx, top - 48, L(k), k === 'buff' ? '微拋' : [], sw - 10, 10.5, AMBER, 'middle', 800), q = n ? para(mx, top - 48 + p.height, L(n), 120, 9.5, INK_2, 'middle', 600) : { svg: '', height: 0 };
    band += p.svg + q.svg + lead(mx, top - 48 + p.height + q.height - 6, mx, top + 12);
  });
  // 材料標籤（第一格）
  const x0 = sx[0];
  band += lead(x0 + 30, top + 12, x0 + 30, top + 50) + t(x0 + 30, top + 60, L('cuL'), 9.5, RED, 'middle', 700)
    + lead(x0 + 86, top + 24, x0 + 86, top + 50) + t(x0 + 86, top + 60, L('bar'), 9.5, BARRIER, 'middle', 700)
    + t(x0 + sw / 2, top + 80, L('die'), 9.5, INK_2, 'middle', 700) + lead(x0 + sw / 2, top + 36, x0 + sw / 2, top + 70);
  const bottom = top + 92;
  svg += card(16, py, 608, bottom - py, '#ffffff', AMBER) + band;
  return { svg, height: bottom + 10 };
}

// ch08 定量物理定律：取代銅墊凹陷的分支方框，根、三種情形與三個結果照搬。三欄是銅墊太凸、受控內凹、凹陷太深，
// 兩列是室溫下與退火時；每格上晶圓翻面朝下、下晶圓朝上，銅墊嵌在介電質裡對齊，凹陷誇張畫。
// 技術審查修正：門檻數字待 Sam 統一，圖上不放數字；正文沒說太凸的晶圓退火後會怎樣，那一格留空
function bondRecess(spec, en, kit) {
  const { L, t, para, arrow, lead } = tools(spec, en, kit);
  const cw = 196, gap = 10, xs = [0, 1, 2].map(i => 16 + i * (cw + gap));
  const rp = para(0, 0, L('root'), 260, 12, INK, 'middle', 800), rh = rp.height + 16;
  let svg = card(180, 12, 280, rh, TEAL_XL, TEAL, 6) + para(320, 12 + 20, L('root'), 260, 12, INK, 'middle', 800).svg;
  const hy = 12 + rh + 20, heads = [1, 2, 3].map(i => para(0, 0, L(`b${i}`), cw - 20, 11.5, INK, 'middle', 700)), hh = Math.max(...heads.map(p => p.height)) + 12;
  const res = [1, 2, 3].map(i => para(0, 0, L(`l${i}`), cw - 20, 10.5)), rhh = Math.max(...res.map(p => p.height)) + 14;
  const cellH = 86, r1 = hy + hh + 22, r2 = r1 + cellH + 26, ch = r2 + cellH + 8 - hy + rhh;
  // 每格：上晶圓（翻面朝下）與下晶圓；recess > 0 是內凹、< 0 是凸出；expand 是退火時每面的膨脹量
  const cell = (x, y, recess, expand, first) => {
    const cx = x + cw / 2, pw = 44, gapD = recess < 0 ? -2 * recess : 0, mid = y + 40, uTop = y + 6, uBot = mid - gapD / 2, lTop = mid + gapD / 2, lBot = y + 80;
    const pr = recess - expand;
    let o = `<rect x="${x + 18}" y="${uTop}" width="${cw - 36}" height="${uBot - uTop}" fill="${DIEL_C}" stroke="${INK_2}"/><rect x="${x + 18}" y="${lTop}" width="${cw - 36}" height="${lBot - lTop}" fill="${DIEL_C}" stroke="${INK_2}"/>`;
    o += `<rect x="${cx - pw / 2}" y="${uTop + 10}" width="${pw}" height="${uBot - (pr > 0 ? pr : 0) - uTop - 10 + (pr < 0 ? -pr : 0)}" fill="${COPPER}" stroke="${RED}" stroke-width=".9"/>`
      + `<rect x="${cx - pw / 2}" y="${lTop + (pr > 0 ? pr : 0) - (pr < 0 ? -pr : 0)}" width="${pw}" height="${lBot - 10 - lTop - (pr > 0 ? pr : 0) + (pr < 0 ? -pr : 0)}" fill="${COPPER}" stroke="${RED}" stroke-width=".9"/>`;
    if (expand) o += thinArrow(cx - pw / 2 - 8, lBot - 16, cx - pw / 2 - 8, lTop + 4, RED, 1.2) + thinArrow(cx - pw / 2 - 8, uTop + 16, cx - pw / 2 - 8, uBot - 4, RED, 1.2)
      + (first === 'up' ? para(cx - pw / 2 - 14, lTop + 16, L('up'), 52, 9, RED, 'end', 700).svg : '');
    if (expand && pr > 0) o += `<path d="M${cx - pw / 2 - 4} ${mid} H${cx + pw / 2 + 4}" stroke="${RED}" stroke-width="1.4" stroke-dasharray="2 2"/>`;
    if (recess < 0) o += `<path d="M${x + 18} ${mid} H${cx - pw / 2 - 2} M${cx + pw / 2 + 2} ${mid} H${x + cw - 18}" stroke="${RED}" stroke-width="1.4" stroke-dasharray="2 2"/>`;
    if (first === true) o += t(x + 24, uTop + 15, L('die'), 9, INK_2, 'start', 700) + lead(cx + pw / 2 - 6, lBot - 14, cx + pw / 2 + 24, lBot + 4) + t(cx + pw / 2 + 26, lBot + 12, L('pad'), 9, RED, 'start', 700);
    return o;
  };
  const cases = [[-3, 0], [3, 0], [7, 0]];
  xs.forEach((x, i) => {
    svg += `<path d="M320 ${12 + rh} V${hy - 10} H${x + cw / 2} V${hy}" fill="none" stroke="${TEAL}" stroke-width="1.3"/>`
      + card(x, hy, cw, ch, '#ffffff', LINE) + `<path d="M${x + 1} ${hy + hh} H${x + cw - 1}" stroke="${LINE}"/>` + para(x + cw / 2, midY(hy + hh / 2, heads[i].height, 11.5), L(`b${i + 1}`), cw - 20, 11.5, AMBER, 'middle', 700).svg
      + cell(x, r1, cases[i][0], 0, i === 0);
    if (i === 0) svg += `<rect x="${x + 18}" y="${r2 + 6}" width="${cw - 36}" height="74" rx="4" fill="#f8fafc" stroke="${LINE}" stroke-dasharray="4 3"/>` + t(x + cw / 2, r2 + 49, '\u2014', 16, MUTED, 'middle', 700); // 正文沒寫太凸的晶圓退火後的結果，維持留空，畫成虛線預留格而不是破圖
    else svg += cell(x, r2, cases[i][0], 3, i === 1 ? 'up' : false);
    svg += `<rect x="${x + 1}" y="${hy + ch - rhh}" width="${cw - 2}" height="${rhh - 1}" rx="7" fill="${LIGHT}"/>` + para(x + cw / 2, midY(hy + ch - rhh / 2, res[i].height, 10.5), L(`l${i + 1}`), cw - 20, 10.5, i ? INK_2 : INK_2).svg;
  });
  svg += xs.map(x => t(x + 8, r1 - 6, L('rt'), 10.5, TEAL, 'start', 800) + t(x + 8, r2 - 6, L('an'), 10.5, RED, 'start', 800)).join('');
  return { svg, height: hy + ch + 8 };
}

// ch08 現場異常徵兆：取代三大異常分支方框，根、三個異常與對策照搬（樹狀三列），研磨液團簇刮痕那一列以琥珀色標出並拉虛線到下半；
// 下半左是晶圓俯視圖：一段不與晶圓同心的圓弧上一串等間距短刻痕，跨過的晶粒標紅；右是刮痕末端的放大，留著一顆硬顆粒。
// 技術審查修正：英文正文沒有「切斷多條金屬線」，不畫被切斷的導線；不放數字
function cmpFailures(spec, en, kit) {
  const { L, t, para, arrow, lead } = tools(spec, en, kit);
  const tree = treeRow(L, para, arrow, 12, 'root', [['b1', 'l1'], ['b2', 'l2'], ['b3', 'l3']], 1);
  const py = tree.bottom + 26, wc = [150, py + 104], wr = 76, die = 15;
  let svg = tree.svg, band = t(32, py + 22, L('b2'), 11.5, AMBER, 'start', 800);
  // 圓弧（圓心在晶圓外）
  // 圓弧的兩端都留在晶圓內（G 審查前自查：原本有一段畫到晶圓外）
  const ac = [wc[0] + 85, wc[1] + 75], ar = 90, a0 = -3.0, a1 = -1.8;
  const onArc = a => [ac[0] + ar * Math.cos(a), ac[1] + ar * Math.sin(a)];
  const hitDies = new Set();
  for (let k = 0; k <= 40; k++) { const [px, py2] = onArc(a0 + (a1 - a0) * k / 40); hitDies.add(`${Math.floor((px - wc[0]) / die)},${Math.floor((py2 - wc[1]) / die)}`); }
  band += `<circle cx="${wc[0]}" cy="${wc[1]}" r="${wr}" fill="#e2e8f0" stroke="${INK_2}"/>`;
  for (let i = -6; i < 6; i++) for (let j = -6; j < 6; j++) {
    const x = wc[0] + i * die, y = wc[1] + j * die;
    if ([[x, y], [x + die, y], [x, y + die], [x + die, y + die]].every(([p, q]) => Math.hypot(p - wc[0], q - wc[1]) < wr - 2)) band += `<rect x="${x + 1}" y="${y + 1}" width="${die - 2}" height="${die - 2}" fill="${hitDies.has(`${i},${j}`) ? '#fecaca' : '#ffffff'}" stroke="${hitDies.has(`${i},${j}`) ? RED : LINE}" stroke-width=".7"/>`;
  }
  for (let k = 0; k <= 14; k++) {
    const a = a0 + (a1 - a0) * k / 14, [px, py2] = onArc(a), nx = Math.cos(a), ny = Math.sin(a);
    band += `<path d="M${(px - nx * 3).toFixed(1)} ${(py2 - ny * 3).toFixed(1)} L${(px + nx * 3).toFixed(1)} ${(py2 + ny * 3).toFixed(1)}" stroke="${RED}" stroke-width="2"/>`;
  }
  const [ex, ey] = onArc(a1);
  band += para(wc[0] + wr + 18, py + 40, L('arc'), 170, 11, RED, 'start', 700).svg + lead(wc[0] + wr + 16, py + 44, ...onArc(a0 + (a1 - a0) * 0.75).map(v => +v.toFixed(1)));
  // 右：刮痕末端放大，留著一顆硬顆粒
  const zc = [520, py + 104], zr = 58;
  band += `<path d="M${ex.toFixed(1)} ${ey.toFixed(1)} L${zc[0] - zr + 4} ${zc[1] - 20} M${ex.toFixed(1)} ${ey.toFixed(1)} L${zc[0] - zr + 4} ${zc[1] + 20}" stroke="${MUTED}" stroke-dasharray="2 2"/>`
    + `<circle cx="${zc[0]}" cy="${zc[1]}" r="${zr}" fill="#f1f5f9" stroke="${MUTED}"/>`
    + `<path d="M${zc[0] - 50} ${zc[1] + 18} Q${zc[0] - 10} ${zc[1] + 4} ${zc[0] + 14} ${zc[1] - 8}" fill="none" stroke="${RED}" stroke-width="3" stroke-dasharray="6 3"/>`
    + `<path d="M${zc[0] + 14} ${zc[1] - 17} l9 2 4 8 -3 9 -9 2 -7 -6 0 -9 z" fill="#475569" stroke="${INK}"/>`
    + para(zc[0], zc[1] + zr + 16, L('debris'), 150, 10.5, INK, 'middle', 700).svg;
  const bottom = zc[1] + zr + 30;
  svg += card(16, py, 608, bottom - py, '#ffffff', AMBER) + band;
  return { svg, height: bottom + 10 };
}

export const PICTORIALS = { whyPlanarize, dummyFill, cmpUses, cmpStop, cmpDefects, cmpClauses, bondRecess, cmpFailures };
export { whyPlanarize, dummyFill, cmpUses, cmpStop, cmpDefects, cmpClauses, bondRecess, cmpFailures };
