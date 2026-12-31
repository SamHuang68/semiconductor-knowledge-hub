// ch08 的段落實物示意圖繪製函式（自 pictorials.js 依章拆出）；共用配色與工具在 pictorials/shared.js。
// 章節頁經 section-diagrams.js 的 loadSectionDiagrams 只載入本章這一檔。
import { box, shape, line, go, good, bad, WARM, SLATE } from './scenes.js';
import {
  INK,
  INK_2,
  MUTED,
  LINE,
  TEAL,
  TEAL_XL,
  BLUE,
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
  lawColumns,
  DIEL_C,
  BARRIER,
  OXIDE,
  OXIDE_LINE,
  excessHatch,
  defectSheet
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
    svg += `<path d="${curve(hills(30, 290, base, h, feats, 26))} H290 V${top + 82} H30 Z" fill="${fill}" stroke="${stroke}"/>`;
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
  svg += `<rect x="${rx + 20}" y="${fy + 2}" width="254" height="18" fill="${TEAL_XL}"/><path d="M${rx + 20} ${fy + 2} h254 M${rx + 20} ${fy + 20} h254" stroke="${TEAL}" stroke-dasharray="4 3"/>`
    + `<path d="${curve(hills(rx + 20, rx + 274, fy + 46, 34, [rx + 90, rx + 210], 30))} H${rx + 274} V${fy + 64} H${rx + 20} Z" fill="${BLUE_XL}" stroke="${BLUE}"/>`
    // 虛線帶就是能清楚成像的焦距範圍，標在兩座山丘之間（審查意見：原本沒有標示）
    + t(rx + 150, fy + 14, L('focusRange'), 10, TEAL, 'middle', 600);
  const fn = para(rx + 147, fy + 82, L('focusNote'), 260, 10.5, INK_2);
  svg += fn.svg;
  const by = fy + 82 + fn.height + 14;
  svg += `<rect x="${rx}" y="${by}" width="294" height="0" rx="8" fill="#ffffff" stroke="${LINE}"/>` + mark(rx + 2, by + 2, 'B');
  const eb = para(rx + 147, by + 22, L('excess'), 260, 12, INK, 'middle', 700);
  svg += eb.svg;
  const ey = by + 22 + eb.height + 10;
  svg += `<rect x="${rx + 30}" y="${ey + 12}" width="234" height="34" fill="${DIEL_C}" stroke="${OXIDE_LINE}"/>`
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
  const { L, t, para, breakAt, lead } = tools(spec, en, kit);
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
  svg += `<path d="M16 ${sy + 12} H130 C150 ${sy + 12}, 160 ${sy}, 180 ${sy} H304 V${sy + 46} H16 Z" fill="${DIEL_C}" stroke="${OXIDE_LINE}"/>`
    + dense(16).map(x => `<rect x="${x}" y="${sy + 12}" width="7" height="22" fill="${COPPER}" stroke="${RED}" stroke-width=".8"/>`).join('')
    + `<rect x="16" y="${sy + 46}" width="288" height="12" fill="${SI}" stroke="${INK_2}"/><path d="M16 ${sy} H304" stroke="${INK}" stroke-dasharray="4 3"/>`;
  // 補了：整片平坦，導線與假圖形厚度一致
  svg += `<rect x="336" y="${sy + 4}" width="288" height="42" fill="${DIEL_C}" stroke="${OXIDE_LINE}"/>`
    + dense(336).map(x => `<rect x="${x}" y="${sy + 4}" width="7" height="30" fill="${COPPER}" stroke="${RED}" stroke-width=".8"/>`).join('')
    + Array.from({ length: 7 }, (_, i) => `<rect x="${488 + i * 18}" y="${sy + 4}" width="10" height="30" fill="#f6d2ba" stroke="${RED}" stroke-width=".8"/>`).join('')
    + `<rect x="336" y="${sy + 58 - 12}" width="288" height="12" fill="${SI}" stroke="${INK_2}"/>`;
  let ly = sy + 78;
  const uneven = para(160, ly, L('uneven'), 280, 11, RED, 'middle', 700);
  ly += uneven.height + 2;
  const effects = breakAt(160, ly, [L('notFlat'), L('defocus'), L('thickness'), L('shorts')].join(en ? ', ' : '、'), '導線', 280, 10.5, INK_2);
  const even = para(480, sy + 78, L('evenDensity'), 280, 11, TEAL, 'middle', 700);
  const polish = para(480, sy + 78 + even.height + 2, L('polishEven'), 280, 10.5, INK_2);
  svg += uneven.svg + effects.svg + even.svg + polish.svg;
  return { svg, height: Math.ceil(Math.max(ly + effects.height, sy + 80 + even.height + polish.height) + 6) };
}

// ch08 CMP 用在哪裡：四欄，每欄上下兩個小剖面，向下箭頭表示研磨；紅色斜線是要被磨掉的多餘部分。
// 技術審查修正：不寫「磨前／磨後」、不放章節號；STI 的主動區頂面畫一層不標字的停止層（氮化矽），磨完與停止層齊平
function cmpUses(spec, en, kit) {
  const { L, t, para, arrow } = tools(spec, en, kit);
  const w = 146, gap = 8, xs = [0, 1, 2, 3].map(i => 16 + i * (w + gap)), keys = [['sti', 'stiDo'], ['diel', 'dielDo'], ['w', 'wDo'], ['cu', 'cuDo']], ex = ['exOx', 'insul', 'exW', 'exCu'];
  const sti = (x, y, after) => {
    const a = x + 14, b = x + w - 14, tr = [[x + 44, 20], [x + 86, 20]];
    let o = `<rect x="${a}" y="${y + 21}" width="${b - a}" height="29" fill="${SI}" stroke="${INK_2}"/>`;
    o += [[a, x + 44], [x + 64, x + 86], [x + 106, b]].map(([p, q]) => `<rect x="${p}" y="${y + 14}" width="${q - p}" height="7" fill="#bbf7d0" stroke="#15803d" stroke-width=".8"/>`).join('');
    o += tr.map(([p, tw]) => `<rect x="${p}" y="${y + 14}" width="${tw}" height="24" fill="${OXIDE}" stroke="${OXIDE_LINE}"/>`).join('');
    if (!after) o += `<rect x="${a}" y="${y + 4}" width="${b - a}" height="10" fill="${OXIDE}" stroke="${OXIDE_LINE}"/>` + excessHatch(a, y + 4, b - a, 10);
    return o;
  };
  const diel = (x, y, after) => {
    const a = x + 14, b = x + w - 14, ls = [x + 30, x + 64, x + 98];
    let o = `<rect x="${a}" y="${y + 40}" width="${b - a}" height="10" fill="${SI}" stroke="${INK_2}"/>`;
    if (after) o += `<rect x="${a}" y="${y + 18}" width="${b - a}" height="22" fill="${DIEL_C}" stroke="${OXIDE_LINE}"/>`;
    else {
      let d = `M${a} ${y + 40} V${y + 14}`;
      for (const l of ls) d += ` H${l - 4} Q${l - 4} ${y + 4} ${l + 9} ${y + 4} Q${l + 22} ${y + 4} ${l + 22} ${y + 14}`;
      d += ` H${b} V${y + 40} Z`;
      o += `<path d="${d}" fill="${DIEL_C}" stroke="${OXIDE_LINE}"/>` + excessHatch(a, y + 14, b - a, 4) + ls.map(l => excessHatch(l + 1, y + 7, 16, 7)).join('');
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
      + t(x + w / 2, 50, L(ex[i]), 9.5, i === 1 ? BLUE : RED, 'middle', 700)
      + draws[i](x, 52, false) + arrow(x + w / 2, 108, x + w / 2, 124, TEAL, 1.6) + draws[i](x, 126, true)
      + para(x + w / 2, 196, L(keys[i][1]), w - 16, 10.5, INK_2).svg;
  });
  return { svg, height: 12 + ch + 8 };
}

// ch08 磨到哪裡該停：三種做法各一張卡。4.5.0 放大剖面：終點偵測的四個時刻與下方曲線共用同一條時間軸；
// 停止層畫出碰到前與碰到後；微調時間由前幾批量測、調整時間、再到下一批
function cmpStop(spec, en, kit) {
  const { L, t, para, arrow, icon } = tools(spec, en, kit);
  const cw = 196, gap = 10, xs = [0, 1, 2].map(i => 16 + i * (cw + gap)), y = 48, dh = 156;
  const items = [['i1a', 'i1b', 'i1c'], ['i2a', 'i2b'], ['i3a', 'i3b', 'i3c']];
  const blocks = items.map(ks => ks.map(k => para(0, 0, L(k), cw - 20, 11)));
  const th = Math.max(...blocks.map(b => b.reduce((s, p) => s + p.height + 3, 0)));
  const ch = y - 12 + dh + th + 16;
  let svg = '';
  xs.forEach((x, i) => {
    svg += card(x, 12, cw, ch, '#ffffff', LINE) + para(x + cw / 2, 34, L(`t${i + 1}`), cw - 16, 13, AMBER, 'middle', 800).svg + `<path d="M${x + 12} ${y + dh} H${x + cw - 12}" stroke="${LINE}"/>`;
    let yy = y + dh + 18;
    blocks[i].forEach((p, j) => { const last = j === blocks[i].length - 1; svg += para(x + cw / 2, yy, L(items[i][j]), cw - 20, 11, last ? INK : INK_2, 'middle', last ? 700 : 400).svg; yy += p.height + 3; });
  });
  const pad = (x, py, w) => box('steel', x, py - 9, w, 9, 2) + Array.from({ length: Math.floor((w - 6) / 7) }, (_, k) => line(`M${x + 6 + k * 7} ${py - 1.5}v-3`, '#94a3b8', 1.2)).join('');
  // 終點偵測：上層的銅越磨越薄，第四格露出下面的材料；同一時刻反光下降、摩擦力上升
  let x = xs[0];
  [22, 14, 6, 0].forEach((h, k) => { const px = x + 20 + k * 41, base = y + 44; svg += box('ox', px, base, 34, 16) + (h ? box('cu', px, base - h, 34, h) : '') + pad(px - 1, base - h, 36); });
  const gx = x + 14, gy = y + 136, jump = x + 139;
  svg += arrow(gx, gy, x + cw - 8, gy, INK_2, 1.2) + arrow(gx, gy, gx, y + 68, INK_2, 1.2) + `<path d="M${jump} ${y + 26} V${gy}" stroke="${MUTED}" stroke-width="1.2" stroke-dasharray="4 3"/>`
    + `<path d="M${gx + 3} ${y + 88} H${jump - 5} L${jump + 5} ${y + 124} H${x + cw - 16}" fill="none" stroke="${BLUE}" stroke-width="2"/><path d="M${gx + 3} ${y + 118} H${jump - 5} L${jump + 5} ${y + 96} H${x + cw - 16}" fill="none" stroke="${RED}" stroke-width="2"/>`
    + t(gx + 8, y + 81, L('reflect'), 11, BLUE, 'start', 700) + t(gx + 8, y + 111, L('friction'), 11, RED, 'start', 700) + t(x + cw - 10, gy + 14, L('ptime'), 11, INK_2, 'end', 600);
  // 停止層：上圖還在磨上層材料（箭頭長、磨得快），下圖研磨墊壓到停止層（箭頭短、磨得慢）
  x = xs[1];
  [[y + 40, 16], [y + 116, 0]].forEach(([s, h], k) => {
    svg += box('si', x + 16, s + 14, 164, 12) + box('nit', x + 16, s, 164, 14) + (h ? box('ox', x + 16, s - h, 164, h) : '') + pad(x + 16, s - h, 164)
      + go(x + 40, s - h - (k ? 20 : 30), x + 40, s - h - 10, k ? TEAL : WARM, k ? 1.8 : 3) + go(x + 156, s - h - (k ? 20 : 30), x + 156, s - h - 10, k ? TEAL : WARM, k ? 1.8 : 3)
      + t(x + cw / 2, s + 11, k ? '' : L('t2'), 11, INK, 'middle', 700);
  });
  svg = svg.replace(/<text[^>]*><\/text>/g, '') + go(x + cw / 2, y + 71, x + cw / 2, y + 89, TEAL, 2);
  // 微調研磨時間：研磨速度隨研磨墊用久慢慢下降；前幾批量測之後調整時間，再磨下一批
  x = xs[2];
  svg += arrow(x + 14, y + 62, x + cw - 8, y + 62, INK_2, 1.2) + arrow(x + 14, y + 62, x + 14, y + 2, INK_2, 1.2)
    + `<path d="M${x + 17} ${y + 22} C${x + 70} ${y + 25}, ${x + 120} ${y + 38}, ${x + cw - 18} ${y + 50}" fill="none" stroke="${TEAL}" stroke-width="2.2"/>`
    + t(x + 20, y + 11, L('rate'), 11, INK_2, 'start', 600) + t(x + cw - 10, y + (en ? 78 : 78), L('wear'), 11, TEAL, 'end', 700);
  const lot = (cx, cy, c) => [12, 6, 0].map(d => `<ellipse cx="${cx}" cy="${cy + d}" rx="17" ry="5" fill="#e2e8f0" stroke="${c}" stroke-width="1.2"/>`).join('');
  const cy = y + 106;
  svg += lot(x + 30, cy, INK_2) + arrow(x + 50, cy + 6, x + 62, cy + 6, AMBER, 1.6) + icon('ruler', x + 65, cy - 5, 22, INK_2) + arrow(x + 90, cy + 6, x + 102, cy + 6, AMBER, 1.6) + icon('clock', x + 105, cy - 5, 22, AMBER) + arrow(x + 130, cy + 6, x + 143, cy + 6, AMBER, 1.6) + lot(x + 164, cy, TEAL)
    + t(x + 13, cy + 36, L('prev'), 11, INK_2, 'start', 700) + t(x + cw - 13, cy + 36, L('next'), 11, TEAL, 'end', 700);
  return { svg, height: 12 + ch + 8 };
}

// ch08 常見異常：五張卡片，每張是一個 CMP 異常的小剖面、名稱與結果（可能原因留給下方表格）；版式沿用 ch05、ch06 的異常卡
function cmpDefects(spec, en, kit) {
  // 共同的結構：介電層裡兩條銅導線，表面與虛線齊平
  const base = box('si', 10, 70, 130, 12) + box('ox', 10, 34, 130, 36), cu = (x, w, y = 34) => box('cu', x, y, w, 62 - y), level = line('M4 34H146', SLATE, 1.3, '4 3');
  const v = (x, a, b) => go(x, a, x, b, WARM, 1.8);
  return defectSheet(tools(spec, en, kit), [['over', 'overR'], ['dish', 'dishR'], ['scratch', 'scratchR'], ['residue', 'residueR'], ['corr', 'corrR']], [
    base + cu(26, 32) + cu(92, 32) + level,
    // 磨過頭或磨不夠：左片低於虛線、右片高過虛線
    [[10, 48], [80, 20]].map(([x, top]) => box('si', x, 70, 60, 12) + box('ox', x, top, 60, 70 - top)).join('') + level + v(40, 35, 46) + v(110, 33, 22),
    // 碟化與侵蝕：寬銅線中間凹下，密集細線區整片變低
    base + shape(['#ffffff', ''], 'M18 33H64Q41 58 18 34Z') + shape('cu', 'M18 34Q41 56 64 34V62H18Z') + shape(['#ffffff', '#3b82f6'], 'M78 33.5V42H132V33.5') + [82, 93, 104, 115, 126].map(x => box('cu', x - 1, 42, 5.5, 20, 0, 1)).join('') + level + v(41, 24, 42) + v(105, 24, 39),
    // 刮傷：刻痕切進導線
    base + cu(26, 32) + cu(92, 32) + level + shape(['#ffffff', WARM], 'M24 33.5L44 56L64 33.5', 2.2) + go(18, 14, 38, 38, WARM, 2.2),
    // 金屬殘留：薄薄一層銅把相鄰導線接起來
    base + cu(26, 32) + cu(92, 32) + shape('cu', 'M26 34V29Q40 25 58 28T92 27T124 30V34Z', 1.6) + `<ellipse cx="75" cy="30" rx="25" ry="12" fill="none" stroke="${WARM}" stroke-width="1.8" stroke-dasharray="4 2.5"/>`,
    // 腐蝕：銅表面被蝕出坑洞
    base + cu(22, 106) + [[34, 5], [52, 8], [74, 6], [94, 9], [116, 5]].map(([x, r]) => shape(['#ffffff', WARM], `M${x - r} 34A${r} ${r} 0 0 0 ${x + r} 34`, 2)).join('') + level + shape('water', 'M52 8C47 16 45 18 45 22A7 7 0 0 0 59 22C59 18 57 16 52 8ZM94 6C89 14 87 16 87 20A7 7 0 0 0 101 20C101 16 99 14 94 6Z')
  ]);
}

// ch08 條例總覽：上半四類 CMP 各畫出磨完之後的剖面（4.5.0），後段銅那張往下展開成三步研磨
function cmpClauses(spec, en, kit) {
  const { L, t, para, breakAt, arrow, lead } = tools(spec, en, kit);
  const cw = 140, gap = 16, xs = [0, 1, 2, 3].map(i => 16 + i * (cw + gap)), hi = 2, aw = cw - 12, ah = (aw * 90) / 150, art = [stiFlush, gateLevel, cuWithDummy, padRecess];
  const nm = [0, 1, 2, 3].map(i => para(0, 0, L(`s${i}`), cw - 12, 11.5, INK, 'middle', 700)), note = (i, x, y) => breakAt(x, y, L(`n${i}`), i === hi ? '壓低' : [], cw - 12, 11, INK_2), nt = [0, 1, 2, 3].map(i => note(i, 0, 0));
  const nh = Math.max(...nm.map(p => p.height)), th = Math.max(...nt.map(p => p.height)), ch = 6 + ah + 18 + nh + 3 + th, py = 12 + ch + 28;
  let svg = `<path d="M${xs[hi] + 10} ${12 + ch} L24 ${py} M${xs[hi] + cw - 10} ${12 + ch} L616 ${py}" fill="none" stroke="${AMBER}" stroke-dasharray="4 3"/>`;
  xs.forEach((x, i) => {
    const on = i === hi;
    svg += card(x, 12, cw, ch, on ? '#fffbeb' : '#ffffff', on ? AMBER : LINE, 6) + `<rect x="${x + 6}" y="18" width="${aw}" height="${ah}" rx="5" fill="#f1f5f9"/><g transform="translate(${x + 6} 18) scale(${(aw / 150).toFixed(4)})">${art[i]()}</g>`
      + para(x + cw / 2, 12 + ah + 22, L(`s${i}`), cw - 12, 11.5, on ? AMBER : INK, 'middle', 700).svg
      + note(i, x + cw / 2, 12 + ah + 24 + nh).svg;
    if (i < 3) svg += arrow(x + cw + 3, 18 + ah / 2, x + cw + gap - 3, 18 + ah / 2, TEAL, 1.6);
  });
  // 下半：四個小剖面；溝外的銅由厚到無，最後一步磨掉溝外的阻障層、介電質頂面略降
  const sw = 112, sx = [0, 1, 2, 3].map(i => 34 + i * (sw + 38)), top = py + 88, H = 46;
  const sect = (x, stage) => {
    const dTop = stage === 3 ? top + 1.6 : top, tr = [[x + 12, 46], [x + 74, 22]];
    let o = `<rect x="${x}" y="${dTop}" width="${sw}" height="${top + H - dTop}" fill="${DIEL_C}" stroke="${OXIDE_LINE}"/>`;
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
    band += arrow(ax, top + 20, bx, top + 20, AMBER, 1.8);
    // 步驟名放在兩格之間、剖面上方，虛線往下接到箭頭
    const p = breakAt(mx, py + 24, L(k), k === 'buff' ? '微拋' : [], sw - 10, 11.5, AMBER, 'middle', 800), q = n ? para(mx, py + 24 + p.height, L(n), 120, 11, INK_2, 'middle', 600) : { svg: '', height: 0 };
    band += p.svg + q.svg + lead(mx, py + 24 + p.height + q.height - 6, mx, top + 13);
  });
  // 材料標籤（第一格）：銅與介電質寫在材料裡，只有薄薄的阻障層拉引線
  const x0 = sx[0];
  band += t(x0 + sw / 2, top + 40, L('die'), 11, BLUE, 'middle', 700)
    + t(x0 + 35, top + 11, L('cuL'), 12, '#7c2d12', 'middle', 700)
    + lead(x0 + 4, top + 1, x0 + 4, top + H + 8) + t(x0, top + H + 20, L('bar'), 11, BARRIER, 'start', 700);
  const bottom = top + H + 30;
  svg += card(16, py, 608, bottom - py, '#ffffff', AMBER) + band;
  // 手機直排：展開虛線改從第三張卡片下緣拉到下面三步研磨的整段寬度
  svg += `<g class="phone-only"><path d="M28 999L12 1017M152 999L332 1017" fill="none" stroke="${AMBER}" stroke-dasharray="4 3"/><path d="M12 1027V1017H332V1027" fill="none" stroke="${AMBER}" stroke-width="1.4"/></g>`;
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
  // 凹下去的地方是空的（畫白色），和同章的銅墊異常圖一致；銅面相接處只留一條細縫
  const cell = (x, y, recess, expand, first) => {
    const cx = x + cw / 2, pw = 56, px = cx - pw / 2, dx = x + 10, dw = cw - 20, mid = y + 41, uTop = y + 2, lBot = y + 80;
    const pr = recess - expand;
    const gapD = pr < 0 ? -2 * pr : 0; // 退火後更凸時，介電質間隙跟著加大
    const uBot = mid - gapD / 2, lTop = mid + gapD / 2, uCu = uBot - pr, lCu = lTop + pr; // 上下兩個銅面
    let o = `<rect x="${dx}" y="${uTop}" width="${dw}" height="${uBot - uTop}" fill="${DIEL_C}" stroke="${INK_2}"/><rect x="${dx}" y="${lTop}" width="${dw}" height="${lBot - lTop}" fill="${DIEL_C}" stroke="${INK_2}"/>`;
    if (pr > 0) o += `<rect x="${px}" y="${uCu}" width="${pw}" height="${2 * pr}" fill="#ffffff"/><path d="M${px} ${uCu} V${lCu} M${px + pw} ${uCu} V${lCu}" stroke="${INK_2}"/>`;
    o += `<rect x="${px}" y="${uTop + 8}" width="${pw}" height="${uCu - uTop - 8}" fill="${COPPER}" stroke="${RED}" stroke-width=".9"/><rect x="${px}" y="${lCu}" width="${pw}" height="${lBot - 8 - lCu}" fill="${COPPER}" stroke="${RED}" stroke-width=".9"/>`;
    if (expand) o += [-14, 14].map(d => go(cx + d, uCu - 18, cx + d, uCu - 3, RED, 1.8) + go(cx + d, lCu + 18, cx + d, lCu + 3, RED, 1.8)).join('')
      + (first === 'up' ? para(px - 5, lTop + 17, L('up'), 52, 11, RED, 'end', 700).svg : '');
    if (expand && pr > 0) o += `<path d="M${px + 4} ${mid} H${px + pw - 4}" stroke="${RED}" stroke-width="1.6" stroke-dasharray="4 3"/>`;
    if (recess < 0) o += `<path d="M${dx} ${mid} H${px - 2} M${px + pw + 2} ${mid} H${dx + dw}" stroke="${RED}" stroke-width="1.6" stroke-dasharray="4 3"/>`;
    if (first === true) o += t(dx + 4, uTop + 15, L('die'), 9, INK_2, 'start', 700) + lead(px + pw - 6, lBot - 12, px + pw + 14, lBot + 5) + t(px + pw + 16, lBot + 12, L('pad'), 9, RED, 'start', 700);
    return o;
  };
  const cases = [[-3, 0], [4, 0], [9, 0]];
  xs.forEach((x, i) => {
    svg += `<path d="M320 ${12 + rh} V${hy - 10} H${x + cw / 2} V${hy}" fill="none" stroke="${TEAL}" stroke-width="1.3"/>`
      + card(x, hy, cw, ch, '#ffffff', LINE) + `<path d="M${x + 1} ${hy + hh} H${x + cw - 1}" stroke="${LINE}"/>` + para(x + cw / 2, midY(hy + hh / 2, heads[i].height, 11.5), L(`b${i + 1}`), cw - 20, 11.5, AMBER, 'middle', 700).svg
      + cell(x, r1, cases[i][0], 0, i === 0);
    svg += cell(x, r2, cases[i][0], 4, i === 1 ? 'up' : false); // 2.37.8：太凸的退火後同樣畫出銅膨脹，介電質仍無法貼合（間隙隨凸出量加大）
    svg += `<rect x="${x + 1}" y="${hy + ch - rhh}" width="${cw - 2}" height="${rhh - 1}" rx="7" fill="${LIGHT}"/>` + para(x + cw / 2, midY(hy + ch - rhh / 2, res[i].height, 10.5), L(`l${i + 1}`), cw - 20, 10.5, i ? INK_2 : INK_2).svg;
  });
  svg += xs.map(x => t(x + 8, r1 - 6, L('rt'), 10.5, TEAL, 'start', 800) + t(x + 8, r2 - 6, L('an'), 10.5, RED, 'start', 800)).join('');
  return { svg, height: hy + ch + 8 };
}

// ch08 現場異常：每欄上半是失效、下半是同一處用了對策之後（4.5.0，原本只畫出刮痕那一項）
function cmpFailures(spec, en, kit) {
  const { L, t, para, lead } = tools(spec, en, kit);
  const cols = [['b1', 'l1'], ['b2', 'l2'], ['b3', 'l3']], fixY = 160, bodyH = fixY + 96;
  const pad = d => `<path d="${d}" fill="#e2e8f0" stroke="${SLATE}" stroke-width="1.2" stroke-linejoin="round"/>`;
  const tree = lawColumns(L, para, 12, 'root', cols, bodyH, (i, x, y, cw) => {
    const f = y + fixY;
    let out = `<rect x="${x + 1}" y="${f}" width="${cw - 2}" height="${bodyH - fixY}" fill="#ecfbf7"/><path d="M${x + cw / 2 - 9} ${f - 6} h18 l-9 11 z" fill="${TEAL}"/>`;
    if (i === 0) {
      // 拋光墊有彈性：壓進寬銅線把銅挖凹，密集細線區連介電質一起磨低；虛線是原本的表面
      const l = x + 12, r = x + cw - 12, s = y + 72, wide = [l + 14, l + 78], dense = [0, 1, 2, 3, 4, 5].map(k => l + 98 + k * 11);
      const sag = u => { const k = (u - (l + 92)) / (r - 4 - (l + 92)); return k > 0 && k < 1 ? 11 * Math.sin(Math.PI * k) ** 0.8 : 0; };
      const surf = Array.from({ length: 45 }, (_, k) => { const u = l + 90 + k * (r - l - 90) / 44; return `L${u.toFixed(1)} ${(s + sag(u)).toFixed(1)}`; }).join(' ');
      const topD = `M${l} ${s} H${wide[0]} Q${(wide[0] + wide[1]) / 2} ${s + 25} ${wide[1]} ${s} H${l + 90} ${surf} L${r} ${s}`;
      out += `<path d="${topD} V${s + 62} H${l} Z" fill="#dbeafe" stroke="#3b82f6"/>`
        + `<path d="M${wide[0]} ${s} Q${(wide[0] + wide[1]) / 2} ${s + 25} ${wide[1]} ${s} V${s + 40} H${wide[0]} Z" fill="#f4b183" stroke="#c2410c" stroke-width="1.2"/>`
        + dense.map(u => `<path d="M${u} ${(s + sag(u)).toFixed(1)} L${u + 6} ${(s + sag(u + 6)).toFixed(1)} V${s + 40} H${u} Z" fill="#f4b183" stroke="#c2410c" stroke-width="1.2"/>`).join('')
        // 墊子的下緣順著同一條表面，畫成抬高兩個單位的同形
        + `<g transform="translate(0 -2)"><path d="${topD} V${s - 26} H${l} Z" fill="#e2e8f0" stroke="${SLATE}" stroke-width="1.2" stroke-linejoin="round"/></g>`
        + Array.from({ length: 17 }, (_, k) => `<path d="M${l + 8 + k * 10} ${s - 9} v-6" stroke="#94a3b8" stroke-width="1.4"/>`).join('')
        + `<path d="M${l} ${s} H${r}" stroke="${RED}" stroke-width="1.5" stroke-dasharray="4 3"/>`
        + [30, 86, 142].map(d => go(l + d, y + 14, l + d, s - 32, WARM, 3)).join('') + bad(r - 6, y + 20);
      // 對策：空曠處與寬線旁補上虛設方塊，壓力小，表面平
      const s2 = f + 40;
      out += box('ox', l, s2, r - l, 40) + box('cu', l + 14, s2, 28, 26) + box('cu', l + 60, s2, 28, 26) + [0, 1, 2, 3].map(k => box('cu', l + 108 + k * 11, s2, 6, 26)).join('')
        + [2, 46, 92, 157].map(d => `<rect x="${l + d}" y="${s2}" width="10" height="13" fill="#fbe0c9" stroke="#c2410c" stroke-width="1.3" stroke-dasharray="3 2"/>`).join('')
        + pad(`M${l} ${s2 - 2} H${r} V${s2 - 14} H${l} Z`) + Array.from({ length: 17 }, (_, k) => `<path d="M${l + 8 + k * 10} ${s2 - 4.5} v-4" stroke="#94a3b8" stroke-width="1.4"/>`).join('')
        + [30, 86].map(d => go(l + d, f + 11, l + d, s2 - 16, TEAL, 1.6)).join('') + good(r - 8, f + 14);
      return out;
    }
    if (i === 1) {
      // 晶圓上的圓弧刮痕（圓心在晶圓外，兩端都在晶圓內），右下放大刮痕末端留下的硬顆粒
      const wc = [x + 68, y + 92], wr = 56, die = 11.2, ac = [wc[0] + 63, wc[1] + 55], ar = 66, a0 = -3.0, a1 = -1.8;
      const onArc = a => [ac[0] + ar * Math.cos(a), ac[1] + ar * Math.sin(a)], hit = new Set();
      for (let k = 0; k <= 40; k++) { const [p, q] = onArc(a0 + (a1 - a0) * k / 40); hit.add(`${Math.floor((p - wc[0]) / die)},${Math.floor((q - wc[1]) / die)}`); }
      out += `<circle cx="${wc[0]}" cy="${wc[1]}" r="${wr}" fill="#e2e8f0" stroke="${INK_2}" stroke-width="1.2"/><path d="M${wc[0] - 3} ${wc[1] + wr - 0.6} l3 -4 3 4" fill="#ffffff" stroke="${INK_2}"/>`;
      for (let a = -6; a < 6; a++) for (let b = -6; b < 6; b++) {
        const u = wc[0] + a * die, v = wc[1] + b * die, h = hit.has(`${a},${b}`);
        if ([[u, v], [u + die, v], [u, v + die], [u + die, v + die]].every(([p, q]) => Math.hypot(p - wc[0], q - wc[1]) < wr - 2)) out += `<rect x="${(u + 0.8).toFixed(1)}" y="${(v + 0.8).toFixed(1)}" width="${die - 1.6}" height="${die - 1.6}" fill="${h ? '#fecaca' : '#ffffff'}" stroke="${h ? RED : LINE}" stroke-width=".7"/>`;
      }
      for (let k = 0; k <= 13; k++) { const a = a0 + (a1 - a0) * k / 13, [p, q] = onArc(a), nx = Math.cos(a), ny = Math.sin(a); out += `<path d="M${(p - nx * 3).toFixed(1)} ${(q - ny * 3).toFixed(1)} L${(p + nx * 3).toFixed(1)} ${(q + ny * 3).toFixed(1)}" stroke="${RED}" stroke-width="1.9"/>`; }
      const [ex, ey] = onArc(a1), zc = [x + 160, y + 82], zr = 27, [mx, my] = onArc(a0 + (a1 - a0) * 0.6);
      out += `<path d="M${ex.toFixed(1)} ${(ey - 2).toFixed(1)} L${zc[0] - 12} ${zc[1] - 24.4} M${ex.toFixed(1)} ${(ey + 2).toFixed(1)} L${zc[0] - 20} ${zc[1] + 18.4}" stroke="${MUTED}" stroke-dasharray="2 2"/>`
        + `<circle cx="${zc[0]}" cy="${zc[1]}" r="${zr}" fill="#f8fafc" stroke="${MUTED}" stroke-width="1.2"/><path d="M${zc[0] - 23} ${zc[1] + 9} Q${zc[0] - 6} ${zc[1] + 5} ${zc[0] + 4} ${zc[1] - 3}" fill="none" stroke="${RED}" stroke-width="2.6" stroke-dasharray="5 3"/><path d="M${zc[0] + 5} ${zc[1] - 11} l8 2 3 6 -2 7 -8 2 -5 -5 0 -7 z" fill="#46566c" stroke="${INK}"/>`
        + para(x + cw / 2, y + 16, L('arc'), cw - 10, 11, RED, 'middle', 700).svg + lead(mx - 2, y + 21, mx - 0.5, my - 4)
        + para(zc[0], zc[1] + zr + 15, L('debris'), 68, 11, INK, 'middle', 700).svg;
      // 對策：研磨液先過濾，再經過雷射計數器，才噴到拋光墊上
      const m = f + 40, dotR = (a, b, r) => `<circle cx="${a}" cy="${b}" r="${r}" fill="#46566c" stroke="${INK}" stroke-width=".7"/>`;
      out += box('water', x + 8, m - 8, 152, 16) + box(['#ffffff', SLATE], x + 48, m - 21, 28, 42, 4) + Array.from({ length: 5 }, (_, k) => line(`M${x + 53 + k * 4.6} ${m - 17}v34`, '#94a3b8', 1.6)).join('')
        + [[14, -2, 4.4], [27, 3, 3.6], [38, -3, 4.8], [44, 4, 3.4]].map(([a, b, r]) => dotR(x + a, m + b, r)).join('') + Array.from({ length: 12 }, (_, k) => dotR(x + 18 + k * 12.4, m + (k % 3 - 1) * 4.4, 1)).join('')
        + go(x + 84, m, x + 97, m, BLUE, 2)
        // 雷射穿過管路，對側是偵測器
        + box('dark', x + 106, m - 27, 16, 11, 2) + line(`M${x + 114} ${m - 15}V${m + 15}`, RED, 2) + box('steel', x + 104, m + 16, 20, 9, 2)
        + shape('water', `M${x + 160} ${m - 8} h10 q8 0 8 8 v14 h-10 v-10 q0 -4 -4 -4 h-4 z`) + `<path d="M${x + 160} ${m - 7.4} v14.8" stroke="#cfeefa" stroke-width="2.4"/>` + box('steel', x + 134, m + 32, 54, 9, 2) + [0, 1, 2].map(k => line(`M${x + 170 + k * 3.4} ${m + 17}v10`, '#0e7490', 1.6)).join('') + good(x + 150, m - 24);
      return out;
    }
    // 銅墊磨得太凹：退火時銅膨脹也碰不到對面，中間留下空隙
    const c = x + cw / 2, pads = (mid, y0, rec, w, dh, half) => [-1, 1].map(s => box('ox', mid - half, s < 0 ? y0 - dh : y0, 2 * half, dh)
      + [-1, 1].map(k => { const px = mid + k * half * 0.5 - w / 2; return (rec ? `<rect x="${px}" y="${s < 0 ? y0 - rec - 0.8 : y0 - 0.8}" width="${w}" height="${rec + 1.6}" fill="#ffffff"/>` : '') + box('cu', px, s < 0 ? y0 - dh + 6 : y0 + rec, w, dh - 6 - rec); }).join('')).join('')
      + line(`M${mid - half} ${y0}H${mid - half * 0.5 - w / 2}M${mid - half * 0.5 + w / 2} ${y0}H${mid + half * 0.5 - w / 2}M${mid + half * 0.5 + w / 2} ${y0}H${mid + half}`, INK, 1.8);
    out += box('si', c - 80, y + 22, 160, 16) + box('si', c - 80, y + 122, 160, 16) + pads(c, y + 80, 11, 42, 42, 80)
      + [-1, 1].map(k => go(c + k * 40, y + 55, c + k * 40, y + 66, WARM, 2) + go(c + k * 40, y + 105, c + k * 40, y + 94, WARM, 2) + `<rect x="${c + k * 40 - 27}" y="${y + 66}" width="54" height="28" rx="6" fill="none" stroke="${WARM}" stroke-width="1.6" stroke-dasharray="4 2.5"/>`).join('') + bad(c + 82, y + 20);
    // 對策：拋光頭分成好幾個氣囊各自加壓，下方感測器看終點；銅墊只凹一點點，退火時兩面膨脹、正好接上
    const hx = x + 10, hw = 96, hy = f + 14, zones = [13, 16, 38, 16, 13];
    let zx = hx;
    out += box('steel', hx - 3, hy, hw + 6, 11, 2) + zones.map((w, k) => { const r = box('water', zx, hy + 11, w, 17, 3) + go(zx + w / 2, hy + 13, zx + w / 2, hy + 26, BLUE, [2.2, 1.4, 1.8, 1.4, 2.2][k]); zx += w; return r; }).join('')
      + box('si', hx, hy + 28, hw, 6) + box('steel', hx - 3, hy + 36, hw + 6, 12, 2) + box('dark', hx + hw / 2 - 9, hy + 48, 18, 9, 2) + line(`M${hx + hw / 2 - 5} ${hy + 47}V${hy + 35}M${hx + hw / 2 + 5} ${hy + 35}V${hy + 47}`, RED, 1.6, '3 2')
      + go(hx + hw + 6, hy + 30, hx + hw + 18, hy + 30, TEAL, 2) + pads(x + 157, hy + 30, 0, 19, 27, 30) + [-1, 1].map(k => go(x + 157 + k * 15, hy + 14, x + 157 + k * 15, hy + 26, WARM, 1.8) + go(x + 157 + k * 15, hy + 46, x + 157 + k * 15, hy + 34, WARM, 1.8)).join('') + good(x + cw - 13, f + 12);
    return out;
  });
  return { svg: tree.svg, height: tree.bottom + 8 };
}

// ── 小場景（4.5.0）：四類 CMP 磨完之後的剖面 ──
// 研磨後的共同平面：一條青色虛線
const flatLine = y => line(`M6 ${y}H144`, '#0f766e', 1.6, '5 3');
// 淺溝槽隔離：氧化矽與矽柱頂上的氮化矽停止層齊平
const stiFlush = () => shape('si', 'M8 84V34H32V66H46V34H70V66H80V34H104V66H118V34H142V84Z') + [[32, 14], [70, 10], [104, 14]].map(([x, w]) => box('ox', x, 26, w, 40)).join('')
  + [8, 46, 80, 118].map(x => box('nit', x, 26, 24, 8)).join('') + flatLine(21) + [40, 75, 111].map(x => go(x, 6, x, 18, '#0f766e', 1.6)).join('');
// 閘極與接觸孔：三個金屬閘極磨到同一高度（白色尺寸線），中間的鎢插塞落在源汲極上
const gateLevel = () => box('si', 8, 68, 134, 16) + [[8, 16], [50, 18], [94, 18], [132, 10]].map(([x, w]) => shape('epi', `M${x} 68H${x + w}V74q0 4 -4 4H${x + 4}q-4 0 -4 -4Z`)).join('') + box('ox', 8, 28, 134, 40)
  + [26, 70, 114].map(x => box('nit', x, 28, 4, 40) + box('nit', x + 18, 28, 4, 40) + box('hk', x + 4, 28, 14, 40) + box('gate', x + 7, 28, 8, 37)).join('')
  + [55, 99].map(x => box('w', x, 28, 8, 40)).join('') + flatLine(22)
  + [37, 81, 125].map(x => go(x, 46, x, 30, '#ffffff', 1.4) + go(x, 46, x, 63, '#ffffff', 1.4) + go(x, 6, x, 18, '#0f766e', 1.6)).join('');
// 後段銅：寬線、密集線與空曠處的假金屬方塊（虛線框）密度相近，表面磨得平
const cuWithDummy = () => box('ox', 8, 30, 134, 54) + [[14, 24], [44, 6], [54, 6], [64, 6]].map(([x, w]) => box('cu', x, 30, w, 28)).join('')
  + [80, 94, 108, 122].map(x => `<rect x="${x}" y="30" width="9" height="16" fill="#f4b183" stroke="#c2410c" stroke-width="1.4" stroke-dasharray="3 2"/>`).join('') + flatLine(24)
  + box('steel', 26, 6, 98, 10, 3) + [34, 48, 62, 76, 90, 104, 116].map(x => line(`M${x} 14v-3`, '#94a3b8', 1.4)).join('');
// 混合鍵合：上下兩片面對面，銅墊都比介電質低一點點；下片的銅墊接著穿矽孔
const padRecess = () => box('si', 14, 5, 122, 12) + shape('ox', 'M14 17H136V38H116V35H96V38H54V35H34V38H14Z') + [34, 96].map(x => box('cu', x, 20, 20, 15)).join('')
  + box('si', 14, 73, 122, 12) + shape('ox', 'M14 73V50H34V53H54V50H96V53H116V50H136V73Z') + [34, 96].map(x => box('cu', x, 53, 20, 16) + box('cu', x + 6, 69, 8, 16)).join('')
  + line('M14 38H136M14 50H136', '#3b82f6', 1) + go(75, 26, 75, 39, '#0f766e', 2) + go(75, 62, 75, 49, '#0f766e', 2);

export const PICTORIALS = { whyPlanarize, dummyFill, cmpUses, cmpStop, cmpDefects, cmpClauses, bondRecess, cmpFailures };
export { whyPlanarize, dummyFill, cmpUses, cmpStop, cmpDefects, cmpClauses, bondRecess, cmpFailures };
