// ch10 的段落實物示意圖繪製函式（自 pictorials.js 依章拆出，函式內容未改）；共用配色與工具在 pictorials/shared.js。
// 章節頁經 section-diagrams.js 的 loadSectionDiagrams 只載入本章這一檔。
import {
  INK,
  INK_2,
  MUTED,
  LINE,
  TEAL,
  TEAL_XL,
  BLUE,
  BLUE_L,
  AMBER,
  AMBER_L,
  AMBER_XL,
  PINK,
  PINK_L,
  RED,
  SI,
  LIGHT,
  tools,
  COPPER,
  AL,
  VIOLET,
  hatchedResist,
  W_PLUG,
  SOLDER_D,
  card,
  xmark,
  midY,
  thinArrow,
  DIEL_C,
  SPACER_C,
  LOWK,
  OXIDE,
  OXIDE_LINE,
  BARRIER,
  METAL_GATE,
  DOPED_N,
  DOPED_N_LINE
} from './shared.js';


// ch10 從鋁到銅：鋁是先鋪再蝕刻，銅是先挖溝再填；打叉圖示放在兩列之間（技術審查修正）
function alToCu(spec, en, kit) {
  const { L, t, para, arrow } = tools(spec, en, kit);
  const xs = [128, 296, 464], w = 150;
  const diel = (x, y) => `<rect x="${x}" y="${y + 40}" width="${w}" height="26" fill="${OXIDE}" stroke="${OXIDE_LINE}"/>`;
  let svg = '';
  // 鋁列
  const ay = 16;
  svg += t(60, ay + 46, L('al'), 16, INK, 'middle', 700);
  svg += diel(xs[0], ay) + `<rect x="${xs[0]}" y="${ay + 28}" width="${w}" height="12" fill="${AL}" stroke="${INK_2}"/>`;
  svg += diel(xs[1], ay) + `<rect x="${xs[1]}" y="${ay + 28}" width="${w}" height="12" fill="${AL}" stroke="${INK_2}"/>` + [24, 96].map(dx => hatchedResist(xs[1] + dx, ay + 18, 30, 10)).join('');
  svg += diel(xs[2], ay) + [24, 96].map(dx => `<rect x="${xs[2] + dx}" y="${ay + 28}" width="30" height="12" fill="${AL}" stroke="${INK_2}"/>`).join('');
  svg += arrow(xs[0] + w + 2, ay + 40, xs[1] - 2, ay + 40) + arrow(xs[1] + w + 2, ay + 40, xs[2] - 2, ay + 40);
  const a1 = para(xs[0] + w / 2, ay + 84, L('alStep1'), w, 10.5, INK_2);
  const a2 = para(xs[1] + w / 2, ay + 84, L('alStep2'), w, 10.5, INK_2);
  const a3 = para(xs[2] + w / 2, ay + 84, L('alStep3'), w, 10.5, INK_2);
  svg += a1.svg + a2.svg + a3.svg;
  // 兩列之間：銅很難乾蝕刻，改成先挖溝再填
  let y = ay + 84 + Math.max(a1.height, a2.height, a3.height) + 18;
  svg += `<path d="M16 ${y} H624" stroke="${LINE}"/>`;
  const hard = para(150, y + 24, L('hardEtch'), 460, 11, RED, 'start', 700);
  const opp = para(150, y + 24 + hard.height, `${L('opposite')}${en ? ': ' : '：'}${L('digFirst')}${en ? ', ' : '，'}${L('fillCu')}`, 460, 11, TEAL, 'start', 700);
  svg += `<circle cx="128" cy="${y + 28}" r="12" fill="#ffffff" stroke="${RED}" stroke-width="1.6"/><path d="M122 ${y + 22} l12 12 M134 ${y + 22} l-12 12" stroke="${RED}" stroke-width="2"/>` + hard.svg + opp.svg;
  // 銅列
  const cy = y + 24 + hard.height + opp.height + 6;
  svg += t(60, cy + 46, L('cu'), 16, INK, 'middle', 700) + para(60, cy + 66, L('cuLow'), 100, 10.5, INK_2).svg;
  const trench = (x, fill) => `<path d="M${x} ${cy + 28} H${x + 24} V${cy + 46} H${x + 54} V${cy + 28} H${x + 96} V${cy + 46} H${x + 126} V${cy + 28} H${x + w} V${cy + 66} H${x} Z" fill="${OXIDE}" stroke="${OXIDE_LINE}"/>`
    + (fill === 'over' ? `<path d="M${x} ${cy + 20} H${x + w} V${cy + 28} H${x + 126} V${cy + 46} H${x + 96} V${cy + 28} H${x + 54} V${cy + 46} H${x + 24} V${cy + 28} H${x} Z" fill="${COPPER}" stroke="${RED}"/>` : '')
    + (fill === 'inlaid' ? [24, 96].map(dx => `<rect x="${x + dx}" y="${cy + 28}" width="30" height="18" fill="${COPPER}" stroke="${RED}"/>`).join('') : '');
  // 第三格：磨掉溝外的銅，只留在溝內（審查意見：只畫到溢出的銅，像導線做到這裡就結束；磨平在下一段，所以不加標籤）
  svg += trench(xs[0], '') + trench(xs[1], 'over') + trench(xs[2], 'inlaid') + arrow(xs[0] + w + 2, cy + 44, xs[1] - 2, cy + 44) + arrow(xs[1] + w + 2, cy + 44, xs[2] - 2, cy + 44);
  const c1 = para(xs[0] + w / 2, cy + 84, L('digFirst'), w, 10.5, INK_2);
  const c2 = para(xs[1] + w / 2, cy + 84, L('fillCu'), w, 10.5, INK_2);
  svg += c1.svg + c2.svg;
  return { svg, height: Math.ceil(cy + 84 + Math.max(c1.height, c2.height, 30) + 4) };
}

// ch10 越來越細的挑戰：左上寬、窄兩個截面，U 形阻障層同厚、頂部是另一色的覆蓋層；左下窄線裡電子較常撞到邊界；
// 右邊電遷移只標電子流方向，空洞出現在電子流的上游端（技術審查修正）
function thinWires(spec, en, kit) {
  const { L, t, para, arrow, lead } = tools(spec, en, kit);
  let svg = t(320, 20, L('thinner'), 13, INK, 'middle', 700);
  svg += t(180, 46, L('resistance'), 12, INK, 'middle', 700);
  const wire = (x, w) => `<rect x="${x}" y="62" width="${w}" height="56" fill="${PINK_L}" stroke="${PINK}"/><rect x="${x + 5}" y="62" width="${w - 10}" height="51" fill="${COPPER}"/><rect x="${x}" y="56" width="${w}" height="6" fill="${BLUE_L}" stroke="${BLUE}"/>`;
  svg += `<rect x="40" y="56" width="280" height="70" fill="${OXIDE}"/>` + wire(56, 100) + wire(280, 30);
  svg += lead(156, 100, 176, 100) + para(180, 104, L('barrier'), 92, 10, INK, 'start', 600).svg + lead(156, 59, 176, 59) + para(180, 63, L('cap'), 92, 10, BLUE, 'start', 600).svg;
  const share = para(180, 142, L('barrierShare'), 300, 10.5, INK_2);
  svg += share.svg;
  // 縱向導線：窄線中電子路徑較常撞到上下邊界
  let y = 142 + share.height + 14;
  const band = (yy, h, pts) => `<rect x="40" y="${yy}" width="280" height="${h}" fill="${COPPER}" stroke="${RED}"/><path d="M48 ${yy + h / 2} ${pts.map(([dx, dy]) => `L${48 + dx} ${yy + dy}`).join(' ')}" fill="none" stroke="${BLUE}" stroke-width="1.3"/>`;
  svg += band(y, 40, [[60, 4], [130, 36], [200, 6], [264, 22]]) + band(y + 52, 16, [[20, 2], [44, 14], [68, 2], [92, 14], [116, 2], [140, 14], [164, 2], [188, 14], [212, 2], [236, 14], [264, 8]]);
  const scatter = para(180, y + 90, L('scatter'), 300, 10.5, INK_2);
  svg += scatter.svg;
  const leftBottom = y + 90 + scatter.height;
  // 右：電遷移
  const rx = 360;
  svg += t(rx + 132, 46, L('em'), 12, INK, 'middle', 700);
  const flow = para(rx + 132, 66, L('longCurrent'), 240, 10.5, INK_2);
  svg += flow.svg;
  const wy = 66 + flow.height + 30;
  svg += arrow(rx + 30, wy - 14, rx + 230, wy - 14, BLUE, 1.6) + t(rx + 26, wy - 10, L('electrons'), 10.5, BLUE, 'end', 600);
  svg += `<path d="M${rx + 20} ${wy} H${rx + 40} C${rx + 46} ${wy + 8}, ${rx + 46} ${wy + 22}, ${rx + 40} ${wy + 30} H${rx + 20} Z" fill="${COPPER}" stroke="${RED}"/>`
    + `<path d="M${rx + 62} ${wy} C${rx + 54} ${wy + 8}, ${rx + 54} ${wy + 22}, ${rx + 62} ${wy + 30} H${rx + 244} V${wy} H${rx + 226} C${rx + 222} ${wy - 10}, ${rx + 206} ${wy - 10}, ${rx + 202} ${wy} Z" fill="${COPPER}" stroke="${RED}"/>`
    + [[90, 10], [124, 20], [158, 9], [190, 19]].map(([dx, dy]) => `<circle cx="${rx + dx}" cy="${wy + dy}" r="3" fill="#ffffff" stroke="${RED}"/>` + arrow(rx + dx + 5, wy + dy, rx + dx + 18, wy + dy, RED, 1)).join('');
  // 空洞的標籤緊接在空洞下方，引線不穿過其他文字
  const voids = para(rx + 20, wy + 52, L('voids'), 230, 11, RED, 'start', 700);
  const push = para(rx + 20, wy + 54 + voids.height, L('pushAtoms'), 230, 10.5, INK_2, 'start');
  svg += voids.svg + push.svg + lead(rx + 50, wy + 30, rx + 50, wy + 40);
  // 右欄下方：銅磨完之後不能放太久（2.29.0 併入，第 3 階段 H 批）。時間軸左端是剛磨完、表面沒有覆蓋層的銅，右端鋪上藍色覆蓋層，
  // 兩端之間是 Q-Time 限制；時限之後往下分支：表面出現深色斑點的銅、為什麼與做法。不標時間（技術審查修正）
  const qy = wy + 54 + voids.height + push.height + 14;
  const kh = para(rx + 132, qy + 22, L('kh'), 250, 11.5, INK, 'middle', 700);
  svg += `<path d="M${rx + 8} ${qy} H${rx + 256}" stroke="${LINE}"/>` + kh.svg;
  const sy = qy + 22 + kh.height + 14;
  const sect = (x, y, capOn, spots) => `<rect x="${x}" y="${y + 4}" width="60" height="24" fill="${OXIDE}" stroke="${OXIDE_LINE}" stroke-width=".8"/><rect x="${x + 14}" y="${y + 4}" width="32" height="16" fill="${COPPER}"/><path d="M${x + 14} ${y + 4} V${y + 20} H${x + 46} V${y + 4}" fill="none" stroke="${BARRIER}" stroke-width="1.4"/>`
    + (capOn ? `<rect x="${x}" y="${y}" width="60" height="4" fill="${BLUE_L}" stroke="${BLUE}"/>` : '')
    + (spots ? [[19, 6], [26, 5.5], [33, 6.5], [40, 5.5]].map(([dx, dy]) => `<circle cx="${x + dx}" cy="${y + dy}" r="2.3" fill="#57534e"/>`).join('') : '');
  const bx = rx + 160;
  svg += sect(rx + 16, sy, false) + sect(rx + 192, sy, true)
    // 區間兩端都封口：起點是磨完、終點是時限；正常路徑從時限前接到覆蓋層，超過時限才從終點往下分支（審查修正）
    + `<path d="M${rx + 84} ${sy + 9} v14 M${bx} ${sy + 9} v14 M${rx + 84} ${sy + 16} H${bx}" fill="none" stroke="${BLUE}" stroke-width="1.4"/>` + arrow(bx, sy + 16, rx + 186, sy + 16, BLUE, 1.4)
    + kit.iconAt('clock', rx + 86, sy - 14, 16, BLUE) + t(rx + 106, sy - 2, L('qt'), 10.5, BLUE, 'start', 700);
  const done = para(rx + 46, sy + 44, L('done'), 100, 10.5, INK_2), capd = para(rx + 222, sy + 44, L('capDep'), 92, 10.5, INK_2);
  svg += done.svg + capd.svg;
  const r2 = sy + 44 + Math.max(done.height, capd.height) + 2;
  svg += arrow(bx, sy + 16, bx, r2, RED, 1.4) + sect(bx - 30, r2 + 2, false, true) + t(bx - 38, r2 + 22, L('over'), 10.5, RED, 'end', 700);
  const why = para(bx, r2 + 48, L('corrode'), 200, 10.5, INK_2);
  const eng = para(bx, r2 + 48 + why.height + 14, L('eng'), 200, 10.5, TEAL, 'middle', 700);
  svg += why.svg + arrow(bx, r2 + 48 + why.height - 6, bx, r2 + 48 + why.height + 2, TEAL, 1.2) + eng.svg;
  return { svg, height: Math.ceil(Math.max(leftBottom, r2 + 48 + why.height + 14 + eng.height) + 4) };
}

// ch10 常見異常：五種金屬化異常的剖面縮圖，卡片只放名稱與結果
function metalDefects(spec, en, kit) {
  const { L, para } = tools(spec, en, kit);
  const w = 116, gap = (608 - 5 * w) / 4;
  const box = (x, y) => `<rect x="${x + 8}" y="${y + 12}" width="${w - 16}" height="58" fill="${OXIDE}" stroke="${OXIDE_LINE}"/>`;
  const art = [
    (x, y) => box(x, y) + `<rect x="${x + 38}" y="${y + 12}" width="40" height="46" fill="${COPPER}" stroke="${RED}"/><ellipse cx="${x + 58}" cy="${y + 38}" rx="5" ry="11" fill="#ffffff" stroke="${RED}"/>`,
    (x, y) => box(x, y) + [24, 66].map(dx => `<rect x="${x + dx}" y="${y + 12}" width="26" height="34" fill="${COPPER}" stroke="${RED}"/>`).join('') + `<path d="M${x + 44} ${y + 12} q5 -5 11 -3 t10 -1 t8 4 z" fill="${COPPER}" stroke="${RED}"/>`,
    (x, y) => box(x, y) + `<rect x="${x + 18}" y="${y + 52}" width="${w - 36}" height="14" fill="${COPPER}" stroke="${RED}"/><rect x="${x + 46}" y="${y + 12}" width="24" height="28" fill="${COPPER}" stroke="${RED}"/><rect x="${x + 46}" y="${y + 40}" width="24" height="7" fill="#94a3b8" stroke="${INK_2}"/>`,
    (x, y) => box(x, y) + `<path d="M${x + 32} ${y + 12} V${y + 56} H${x + 84} V${y + 12}" fill="${COPPER}" stroke="${PINK}" stroke-width="3"/><path d="M${x + 84} ${y + 30} v10" stroke="${COPPER}" stroke-width="4"/>`
      + [[92, 34], [98, 40], [94, 46], [102, 32]].map(([dx, dy]) => `<circle cx="${x + dx}" cy="${y + dy}" r="1.8" fill="${RED}"/>`).join(''),
    (x, y) => `<rect x="${x + 8}" y="${y + 12}" width="${w - 16}" height="28" fill="${OXIDE}" stroke="${OXIDE_LINE}"/><rect x="${x + 8}" y="${y + 44}" width="${w - 16}" height="26" fill="${OXIDE}" stroke="${OXIDE_LINE}"/>`
      + `<path d="M${x + 30} ${y + 12} l6 10 -4 8 5 10 M${x + 70} ${y + 40} l-4 -8 5 -8 -3 -12" fill="none" stroke="${RED}" stroke-width="1.3"/><path d="M${x + 40} ${y + 42} h40" stroke="${RED}" stroke-width="1.2" stroke-dasharray="3 2"/>`
  ];
  const cards = [['void', 'voidResult'], ['residue', 'residueResult'], ['openVia', 'openResult'], ['barrier', 'barrierResult'], ['lowk', 'lowkResult']];
  const textH = Math.max(...cards.map(([a, b]) => para(0, 0, L(a), w - 12, 11.5, INK, 'middle', 700).height + para(0, 0, L(b), w - 12, 10.5).height));
  let svg = '';
  cards.forEach(([a, b], i) => {
    const x = 16 + i * (w + gap);
    svg += `<rect x="${x}" y="12" width="${w}" height="${92 + textH + 6}" rx="8" fill="#ffffff" stroke="${LINE}"/>` + art[i](x, 16);
    const head = para(x + w / 2, 104, L(a), w - 12, 11.5, INK, 'middle', 700);
    svg += head.svg + para(x + w / 2, 104 + head.height, L(b), w - 12, 10.5, RED).svg;
  });
  return { svg, height: Math.ceil(12 + 92 + textH + 6 + 8) };
}

// ch10 後段金屬互連條例總覽：由下往上是局部、中階、全域與封裝介面；局部層兩種材料依製程擇用（兩種填色並列），
// 氣隙只畫在少數幾條線之間（技術審查修正）。數值都出自本段表格
function beolTiers(spec, en, kit) {
  const { L, para, lead } = tools(spec, en, kit);
  const X0 = 24, X1 = 300, LX = 322, LW = 296;
  const sep = en ? ', ' : '、';
  const block = (yTop, rows) => {
    let yy = yTop + 14, out = '';
    const ys = [];
    rows.forEach(([text, size, fill, weight, chip]) => {
      const x = chip ? LX + 18 : LX;
      const p = para(x, yy, text, LW - (chip ? 18 : 0), size, fill, 'start', weight);
      if (chip) out += `<rect x="${LX}" y="${yy - 10}" width="12" height="12" fill="${chip[0]}" stroke="${chip[1]}"/>`;
      ys.push(yy);
      out += p.svg; yy += p.height + 2;
    });
    return { svg: out, h: yy - yTop, ys };
  };
  let svg = '';
  // 封裝介面：凸塊與頂層鋁墊；正文寫「CoWoS 微凸塊或 C4 覆晶凸塊」，兩者擇一（審查意見）
  const top = block(4, [[`${L('cowos')}${en ? ' or ' : ' 或 '}${L('c4')}`, 11, INK, 700], [L('alPad'), 10.5, INK_2, 400]]);
  svg += top.svg;
  const y0 = Math.max(70, top.h + 14);
  svg += `<circle cx="162" cy="${y0 - 34}" r="16" fill="#e2e8f0" stroke="${INK_2}"/><rect x="140" y="${y0 - 18}" width="44" height="4" fill="${INK_2}"/><rect x="122" y="${y0 - 14}" width="80" height="14" fill="${AL}" stroke="${INK_2}"/>`
    + lead(204, y0 - 7, LX - 6, 4 + 14 + 14);
  // 三個層級：先算右側文字高度，再決定各層帶的高度
  const g = block(y0, [[L('globalTier'), 11.5, INK, 700], [`${L('globalM')} · ${L('globalPitch')}`, 10.5, BLUE, 600], [L('thickCu'), 10.5, INK_2, 400]]);
  const gH = Math.max(86, g.h + 8);
  const mid = block(y0 + gH, [[L('midTier'), 11.5, INK, 700], [`${L('midM')} · ${L('midPitch')}`, 10.5, BLUE, 600], [`${L('cuDD')}${sep}${L('ulk')}`, 10.5, INK_2, 400], [L('airGap'), 10.5, TEAL, 600]]);
  const mH = Math.max(90, mid.h + 8);
  // 局部層三種材料各自一個圖例：只有釕標「無阻障層」（審查意見：鈷與釕共用一格會讀成兩者都無阻障）
  const CO = '#94a3b8', RU = '#ddd6fe';
  const loc = block(y0 + gH + mH, [[L('localTier'), 11.5, INK, 700], [`${L('localM')} · ${L('localPitch')}`, 10.5, BLUE, 600], [L('tanCu'), 10.5, INK_2, 400, [COPPER, PINK]], [L('co'), 10.5, INK_2, 400, [CO, INK_2]], [L('ru'), 10.5, INK_2, 400, [RU, VIOLET]]]);
  const lH = Math.max(76, loc.h + 8);
  svg += g.svg + mid.svg + loc.svg;
  const yG = y0, yM = y0 + gH, yL = y0 + gH + mH, yD = yL + lH;
  svg = `<rect x="${X0}" y="${yG}" width="${X1 - X0}" height="${gH}" fill="${LIGHT}" stroke="${LINE}"/><rect x="${X0}" y="${yM}" width="${X1 - X0}" height="${mH}" fill="${OXIDE}" stroke="${OXIDE_LINE}"/><rect x="${X0}" y="${yL}" width="${X1 - X0}" height="${lH}" fill="${LIGHT}" stroke="${LINE}"/>` + svg;
  // 全域：兩層粗寬的厚銅，導通孔相連
  [0.18, 0.6].forEach(f => [44, 126, 208].forEach(x => { svg += `<rect x="${x}" y="${yG + gH * f}" width="56" height="20" fill="${COPPER}" stroke="${RED}"/>`; }));
  [66, 148, 230].forEach(x => { svg += `<rect x="${x}" y="${yG + gH * 0.18 + 20}" width="12" height="${gH * 0.42 - 20}" fill="${COPPER}" stroke="${RED}"/>`; });
  // 中階：三層較細的銅線，中間一層少數幾條線之間是氣隙
  [0.16, 0.44, 0.72].forEach((f, r) => { for (let i = 0; i < 9; i++) svg += `<rect x="${36 + i * 29}" y="${yM + mH * f}" width="13" height="11" fill="${COPPER}" stroke="${RED}" stroke-width=".8"/>`; });
  const gapY = yM + mH * 0.44;
  // 氣隙在第 3、4 條與第 6、7 條線之間（線寬 13、間距 29，線與線之間空 16）
  [115, 202].forEach(c => { svg += `<rect x="${c - 6}" y="${gapY - 1}" width="12" height="13" rx="4" fill="#ffffff" stroke="${TEAL}" stroke-dasharray="2 1.5"/>`; });
  // 引線從氣隙往上繞到兩排線之間再接到「氣隙」那一行，不穿過銅線（審查意見）
  svg += `<path d="M202 ${gapY - 1} V${gapY - 8} H304 L${LX - 6} ${mid.ys[3] - 4}" fill="none" stroke="${MUTED}" stroke-dasharray="2 2"/>`;
  // 局部：最細的三層，依製程擇用銅（超薄阻障層）、鈷或釕（無阻障層），三組之間用虛線分開，不是同一層混用
  [0.2, 0.48, 0.76].forEach(f => { for (let i = 0; i < 21; i++) { const [fill, stroke] = i < 9 ? [COPPER, BARRIER] : i < 15 ? [CO, INK_2] : [RU, VIOLET]; svg += `<rect x="${32 + i * 12.6}" y="${yL + lH * f}" width="6" height="8" fill="${fill}" stroke="${stroke}" stroke-width=".8"/>`; } });
  svg += [142, 218].map(x => `<path d="M${x} ${yL + 4} V${yL + lH - 4}" stroke="${MUTED}" stroke-dasharray="3 3"/>`).join('');
  // 元件層
  svg += `<rect x="${X0}" y="${yD}" width="${X1 - X0}" height="24" fill="${SI}" stroke="${INK_2}"/>` + Array.from({ length: 9 }, (_, i) => `<rect x="${38 + i * 29}" y="${yD - 5}" width="12" height="5" fill="${AMBER_L}" stroke="${AMBER}" stroke-width=".8"/>`).join('');
  return { svg, height: Math.ceil(Math.max(yD + 24, yL + loc.h) + 8) };
}

// ch10 接觸窗與導通孔：取代五層方框，五層與兩句註記照搬。平面電晶體上方的絕緣層裡兩根鎢柱落在源汲極（只畫不標），
// 第一層金屬的兩條銅線各自壓在一根接觸窗上；上一層絕緣層裡一根銅導通孔連到上層金屬。右邊加外框的小圖：導通孔底部沒有接到下層金屬，斷路（技術審查修正）
function contactsVias(spec, en, kit) {
  const { L, t, para, lead } = tools(spec, en, kit);
  const X0 = 20, X1 = 300;
  let svg = `<rect x="${X0}" y="76" width="${X1 - X0}" height="152" fill="${DIEL_C}" stroke="${INK_2}" stroke-width=".8"/>`
    + [100, 140, 160].map(y => `<path d="M${X0} ${y} H${X1}" stroke="${MUTED}" stroke-width=".6" stroke-dasharray="3 2"/>`).join('');
  // 矽基板、淺溝槽隔離、源汲極、閘極與側壁間隔物
  svg += `<rect x="${X0}" y="228" width="${X1 - X0}" height="28" fill="${SI}" stroke="${INK_2}"/>`
    + [66, 236].map(x => `<rect x="${x}" y="228" width="18" height="22" fill="${OXIDE}" stroke="${OXIDE_LINE}"/>`).join('')
    + [84, 186].map(x => `<rect x="${x}" y="228" width="50" height="12" fill="${DOPED_N}" stroke="${DOPED_N_LINE}" stroke-width=".7"/>`).join('')
    + `<rect x="140" y="226" width="40" height="2" fill="${OXIDE}" stroke="${OXIDE_LINE}" stroke-width=".5"/><rect x="140" y="208" width="40" height="18" fill="${METAL_GATE}" stroke="${INK}"/>`
    + [134, 180].map(x => `<rect x="${x}" y="210" width="6" height="18" fill="${SPACER_C}" stroke="${INK_2}" stroke-width=".6"/>`).join('');
  // 接觸窗（鎢）、第一層金屬（兩條，各自接一根接觸窗）、導通孔與上層金屬（銅）
  svg += [103, 205].map(x => `<rect x="${x}" y="160" width="12" height="68" fill="${W_PLUG}" stroke="${INK_2}"/>`).join('')
    + [[86, 46], [188, 64]].map(([x, w]) => `<rect x="${x}" y="140" width="${w}" height="20" fill="${COPPER}" stroke="${RED}"/>`).join('')
    + `<rect x="214" y="100" width="12" height="40" fill="${COPPER}" stroke="${RED}"/><rect x="150" y="80" width="140" height="20" fill="${COPPER}" stroke="${RED}"/>`;
  svg += para(26, 186, L('insul'), 72, 10, MUTED, 'start').svg;
  // 右側標籤：由上往下對齊各層
  const LX = 312, NW = 150;
  svg += lead(290, 90, LX - 4, 90) + t(LX, 94, L('upper'), 11, INK, 'start', 700);
  svg += lead(226, 118, LX - 4, 118) + t(LX, 122, L('via'), 11, INK, 'start', 700) + para(LX, 136, L('viaN'), NW, 10, INK_2, 'start').svg;
  svg += lead(252, 150, LX - 4, 150) + t(LX, 154, L('m1'), 11, INK, 'start', 700);
  svg += lead(217, 194, LX - 4, 194) + t(LX, 198, L('contact'), 11, INK, 'start', 700) + para(LX, 212, L('contactN'), NW, 10, INK_2, 'start').svg;
  svg += `<path d="M84 260 v4 H236 v-4" fill="none" stroke="${INK_2}"/>` + t(160, 276, L('tr'), 11, INK, 'middle', 700);
  // 斷路小圖
  const bx = 476, bw = 148;
  const head = para(bx + bw / 2, 92, L('bad'), bw - 16, 11, INK, 'middle', 700);
  const iy = 92 + head.height;
  svg += card(bx, 72, bw, iy + 118 - 72, '#ffffff', LINE) + head.svg
    + `<rect x="${bx + 12}" y="${iy}" width="${bw - 24}" height="84" fill="${DIEL_C}" stroke="${INK_2}" stroke-width=".8"/>`
    + `<rect x="${bx + 24}" y="${iy + 60}" width="${bw - 48}" height="18" fill="${COPPER}" stroke="${RED}"/><rect x="${bx + 34}" y="${iy + 4}" width="${bw - 68}" height="16" fill="${COPPER}" stroke="${RED}"/>`
    + `<rect x="${bx + bw / 2 - 6}" y="${iy + 20}" width="12" height="30" fill="${COPPER}" stroke="${RED}"/>`
    + xmark(bx + bw / 2, iy + 55, 3.5) + t(bx + bw / 2, iy + 104, L('open'), 12, RED, 'middle', 700);
  return { svg: `<g transform="translate(0 -60)">${svg}</g>`, height: Math.ceil(Math.max(282, iy + 126)) - 60 };
}

// ch10 低介電常數材料：兩格導線的尺寸與間距相同。左邊一般絕緣層，相對的側壁感應出較多的正負電荷，中間是電容符號；
// 右邊帶微小孔洞的低介電常數材料，電荷較少、電容符號較小較淡；右下三個小圖是容易受損的三個製程（技術審查修正）
function lowK(spec, en, kit) {
  const { L, t, para, breakAt, arrow, lead } = tools(spec, en, kit);
  const PW = 260, ps = [16, 364];
  const heads = [para(0, 0, L('close'), PW - 16, 11.5, INK, 'middle', 700), para(0, 0, L('lowk'), PW - 16, 11.5, INK, 'middle', 700)];
  const top = 26 + Math.max(...heads.map(h => h.height)) + 4;
  let svg = '';
  ps.forEach((px, i) => {
    const k = i === 1;
    svg += para(px + PW / 2, 26, L(k ? 'lowk' : 'close'), PW - 16, 11.5, k ? TEAL : INK, 'middle', 700).svg;
    svg += `<rect x="${px + 10}" y="${top}" width="${PW - 20}" height="80" fill="${k ? LOWK : '#e2e8f0'}" stroke="${INK_2}" stroke-width=".8"/>`;
    // 孔洞只畫在導線以外的地方
    if (k) [[18, 14], [21, 50], [17, 70], [96, 14], [110, 64], [150, 16], [160, 62], [100, 28], [240, 12], [238, 46], [244, 70], [140, 70], [90, 56], [166, 28]].forEach(([dx, dy]) => { svg += `<circle cx="${px + dx}" cy="${top + dy}" r="${2 + (dx % 3) * 0.4}" fill="#ffffff" stroke="${MUTED}" stroke-width=".7"/>`; });
    svg += [px + 30, px + 186].map(x => `<rect x="${x}" y="${top + 12}" width="44" height="56" fill="${COPPER}" stroke="${RED}"/>`).join('');
    // 相對側壁的感應電荷：左邊四對、右邊兩對
    const ys = k ? [24, 56] : [18, 30, 50, 62];
    svg += ys.map(dy => `<path d="M${px + 78} ${top + dy} h6 M${px + 81} ${top + dy - 3} v6" stroke="${RED}" stroke-width="1.4"/><path d="M${px + 176} ${top + dy} h6" stroke="${BLUE}" stroke-width="1.4"/>`).join('');
    // 電容符號：右邊較小較淡
    const pl = k ? 6 : 11, op = k ? ' opacity=".45"' : '';
    svg += `<g${op}><path d="M${px + 90} ${top + 44} H${px + 126} M${px + 134} ${top + 44} H${px + 170}" stroke="${INK_2}" stroke-width="1.2"/><path d="M${px + 126} ${top + 44 - pl} v${pl * 2} M${px + 134} ${top + 44 - pl} v${pl * 2}" stroke="${INK}" stroke-width="2.2"/></g>`;
    if (!k) svg += t(px + 130, top + 24, L('cap'), 10, RED, 'middle', 700);
  });
  // 左格下方：絕緣層與結果
  svg += lead(36, top + 80, 36, top + 88) + t(26, top + 98, L('insul'), 10.5, INK_2, 'start');
  const slow = para(16 + PW / 2, top + 120, L('slow'), PW - 20, 11, RED, 'middle', 700);
  svg += slow.svg;
  // 兩格之間的箭頭
  const red = breakAt(320, top + 18, L('reduce'), '這', 80, 10.5, TEAL, 'middle', 600);
  svg += red.svg + arrow(282, top + 18 + red.height + 6, 358, top + 18 + red.height + 6, TEAL, 1.6);
  // 右格下方：孔洞、脆弱與三個容易受損的製程
  const rx = 364;
  svg += lead(rx + 108, top + 67, rx + 70, top + 88) + t(rx + 10, top + 98, L('pores'), 10.5, INK_2, 'start');
  svg += t(rx + 10, top + 116, L('weak'), 11, RED, 'start', 700);
  const ty = top + 128, tw = 76, tg = (PW - 3 * tw) / 2;
  const crack = (x, y) => `<path d="M${x} ${y} l3 5 -3 4 4 5" fill="none" stroke="${RED}" stroke-width="1.3"/>`;
  const pores = (x, y, w) => [6, 18, 30, 42, 54].filter(d => d < w - 4).map((d, j) => `<circle cx="${x + d}" cy="${y + 5 + (j % 2) * 5}" r="1.6" fill="#ffffff" stroke="${MUTED}" stroke-width=".5"/>`).join('');
  const tiles = [
    (x, y) => `<rect x="${x + 10}" y="${y + 24}" width="56" height="18" fill="${LOWK}" stroke="${INK_2}" stroke-width=".7"/>` + pores(x + 10, y + 26, 56)
      + [22, 38, 54].map(d => thinArrow(x + d, y + 6, x + d, y + 22, VIOLET, 1.1)).join('') + crack(x + 46, y + 24),
    (x, y) => `<rect x="${x + 6}" y="${y + 10}" width="64" height="9" rx="2" fill="${INK_2}"/><rect x="${x + 10}" y="${y + 21}" width="56" height="18" fill="${LOWK}" stroke="${INK_2}" stroke-width=".7"/>` + pores(x + 10, y + 23, 56)
      + thinArrow(x + 38, y + 2, x + 38, y + 9, TEAL, 1.1) + crack(x + 24, y + 21),
    (x, y) => `<rect x="${x + 10}" y="${y + 30}" width="56" height="12" fill="${LOWK}" stroke="${INK_2}" stroke-width=".7"/>` + pores(x + 10, y + 31, 56)
      + `<rect x="${x + 20}" y="${y + 10}" width="36" height="12" fill="#e2e8f0" stroke="${INK_2}"/>` + [26, 38, 50].map(d => `<circle cx="${x + d}" cy="${y + 26}" r="3" fill="${SOLDER_D}" stroke="${INK_2}" stroke-width=".7"/>`).join('') + crack(x + 34, y + 30)
  ];
  ['etch', 'cmp', 'pkg'].forEach((key, j) => {
    const x = rx + j * (tw + tg);
    svg += card(x, ty, tw, 50, '#ffffff', LINE, 6) + tiles[j](x, ty) + t(x + tw / 2, ty + 64, L(key), 10.5, INK_2);
  });
  svg += t(rx + PW / 2, ty + 82, L('damage'), 11, RED, 'middle', 700);
  return { svg, height: Math.ceil(Math.max(top + 120 + slow.height, ty + 82) + 10) };
}

// ch10 定量物理定律：上半照搬分支圖（根與註記、兩條分支與結論），結論卡加小圖：多孔超低介電質與氣隙、
// 並排兩顆晶片之間的長導線改成上下堆疊的短連線；降低有效介電常數的 30–45% 放在第一條分支。
// 下半是奈米導線電阻率的數據卡：寬導線與細導線中的電子路徑，與 5–10 倍。不放活化能、Blech 與只在 TeX 裡的符號（技術審查修正）
function rcLevers(spec, en, kit) {
  const { L, t, para, breakAt, arrow } = tools(spec, en, kit);
  const rx = 16, rw = 148, bx = 192, bw = 180, lx = 400, lw = 224, rh = 86, gap = 10;
  let svg = '';
  const rows = [0, 1].map(i => 16 + i * (rh + gap));
  const ry = (rows[0] + rows[1] + rh) / 2;
  const rp = para(0, 0, L('root'), rw - 20, 12, INK, 'middle', 800), np = para(0, 0, L('rootN'), rw - 20, 10.5);
  const rH = rp.height + np.height + 22;
  svg += card(rx, ry - rH / 2, rw, rH, TEAL_XL, TEAL, 6) + para(rx + rw / 2, ry - rH / 2 + 10 + 12, L('root'), rw - 20, 12, INK, 'middle', 800).svg
    + para(rx + rw / 2, ry - rH / 2 + 14 + rp.height + 10.5, L('rootN'), rw - 20, 10.5, INK_2).svg;
  rows.forEach((y, i) => {
    const cy = y + rh / 2;
    svg += `<path d="M${rx + rw} ${ry} C ${rx + rw + 16} ${ry}, ${bx - 20} ${cy}, ${bx - 8} ${cy}" fill="none" stroke="${TEAL}" stroke-width="1.3"/>` + arrow(bx - 9, cy, bx - 2, cy, TEAL, 1.3);
    svg += card(bx, y, bw, rh, '#ffffff', LINE, 6) + card(lx, y, lw, rh, LIGHT, LINE, 6) + arrow(bx + bw + 2, cy, lx - 2, cy, TEAL, 1.3);
    const bp = para(0, 0, L(`b${i + 1}`), bw - 20, 11.5, INK, 'middle', 700);
    if (i === 0) {
      svg += para(bx + bw / 2, cy - (bp.height + 26) / 2 + 11.5, L('b1'), bw - 20, 11.5, INK, 'middle', 700).svg + t(bx + bw / 2, cy + (bp.height + 26) / 2 - 2, L('pct'), 20, TEAL, 'middle', 800);
    } else svg += para(bx + bw / 2, midY(cy, bp.height, 11.5), L('b2'), bw - 20, 11.5, INK, 'middle', 700).svg;
    const lp = para(0, 0, L(`l${i + 1}`), lw - 112, 10.5);
    svg += breakAt(lx + 104, midY(cy, lp.height, 10.5), L(`l${i + 1}`), i ? '延遲' : [], lw - 112, 10.5, INK_2, 'start').svg;
  });
  // 結論卡的小圖：三條銅線之間是多孔材料，其中一個間隔是氣隙
  const a = lx + 10, ay = rows[0] + 22;
  svg += `<rect x="${a}" y="${ay}" width="78" height="42" fill="${LOWK}" stroke="${INK_2}" stroke-width=".7"/>`
    + [[a + 8, 6], [a + 18, 30], [a + 60, 10], [a + 66, 34], [a + 40, 4], [a + 12, 18]].map(([x, dy]) => `<circle cx="${x}" cy="${ay + dy}" r="1.8" fill="#ffffff" stroke="${MUTED}" stroke-width=".6"/>`).join('')
    + [a + 22, a + 48].map(x => `<rect x="${x}" y="${ay + 10}" width="10" height="24" fill="${COPPER}" stroke="${RED}" stroke-width=".8"/>`).join('')
    + `<rect x="${a + 35}" y="${ay + 12}" width="10" height="22" rx="4" fill="#ffffff" stroke="${TEAL}" stroke-dasharray="2 1.5"/>`;
  // 並排的兩顆晶片之間是長導線，改成上下堆疊後連線很短
  const by = rows[1] + 20;
  svg += `<rect x="${a}" y="${by + 26}" width="22" height="16" fill="#e2e8f0" stroke="${INK_2}"/><rect x="${a + 30}" y="${by + 26}" width="22" height="16" fill="#e2e8f0" stroke="${INK_2}"/>`
    + `<path d="M${a + 11} ${by + 26} V${by + 18} H${a + 41} V${by + 26}" fill="none" stroke="${RED}" stroke-width="1.6"/>`
    + thinArrow(a + 56, by + 30, a + 62, by + 30, TEAL, 1.1)
    + `<rect x="${a + 64}" y="${by + 10}" width="22" height="14" fill="#e2e8f0" stroke="${INK_2}"/><rect x="${a + 64}" y="${by + 28}" width="22" height="14" fill="#e2e8f0" stroke="${INK_2}"/><path d="M${a + 75} ${by + 24} V${by + 28}" stroke="${RED}" stroke-width="2"/>`;
  // 下半：數據卡
  const dy = rows[1] + rh + 18, dh = 96;
  svg += card(16, dy, 608, dh, AMBER_XL, AMBER, 8) + t(32, dy + 24, L('rho'), 12.5, INK, 'start', 800);
  const band = (yy, h, pts) => `<rect x="40" y="${yy}" width="230" height="${h}" fill="${COPPER}" stroke="${RED}"/><path d="M46 ${yy + h / 2} ${pts.map(([px, py]) => `L${46 + px} ${yy + py}`).join(' ')}" fill="none" stroke="${BLUE}" stroke-width="1.2"/>`;
  svg += band(dy + 36, 30, [[60, 3], [126, 27], [190, 4], [218, 18]]) + band(dy + 74, 12, [[18, 2], [38, 10], [58, 2], [78, 10], [98, 2], [118, 10], [138, 2], [158, 10], [178, 2], [198, 10], [218, 6]]);
  svg += thinArrow(282, dy + 80, 372, dy + 58, RED, 1.4);
  svg += t(470, dy + 60, L('x'), 30, RED, 'middle', 800) + para(470, dy + 82, L('spike'), 260, 11.5, RED, 'middle', 700).svg;
  return { svg, height: dy + dh + 8 };
}

export const PICTORIALS = { alToCu, thinWires, metalDefects, beolTiers, contactsVias, lowK, rcLevers };
export { alToCu, thinWires, metalDefects, beolTiers, contactsVias, lowK, rcLevers };
