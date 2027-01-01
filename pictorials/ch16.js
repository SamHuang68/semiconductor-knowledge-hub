// ch16 的段落實物示意圖繪製函式（自 pictorials.js 依章拆出，函式內容未改）；共用配色與工具在 pictorials/shared.js。
// 章節頁經 section-diagrams.js 的 loadSectionDiagrams 只載入本章這一檔。
import { box, shape, dot, oval, line, go, ring, wafer, stack, balls, axes, plot, MAT, SLATE, WARM, VIOLET as ION, TEAL as GO } from './scenes.js';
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
  AMBER_L,
  PINK,
  PINK_L,
  RED,
  RED_D,
  LIGHT,
  tools,
  waferTop,
  COPPER,
  PLASMA,
  VIOLET,
  curve,
  card,
  xmark,
  seeded,
  fullDies,
  glyph,
  textW,
  caseRow,
  thinArrow,
  HOT,
  hatchFill,
  BAD,
  BAD_S
} from './shared.js';


// ch16 良率就是錢：取代循環方框圖（找出問題、解決問題、良率逐步爬升、良率學習曲線都保留，舊註記改用正文原句）。
// A 兩片成本相同的晶圓，好晶粒越多，每顆晶片的成本長條越短（長度與好晶粒數成反比）；
// B 良率學習曲線：實線一階一階往上爬，虛線較早到達同一個平台（技術審查修正：平台同高，不暗示最終良率）；不畫刻度與數字
function yieldMoney(spec, en, kit) {
  const { L, t, para, arrow, mark, lead, icon } = tools(spec, en, kit);
  const y0 = 12;
  let svg = '';
  // A
  const ta = para(48, y0 + 22, L('fixed'), 250, 11.5, INK, 'start', 700);
  const cy = y0 + 34 + ta.height + 64, r = 46;
  const rnd = seeded(16);
  const goods = [];
  [[92, 0.45], [236, 0.88]].forEach(([cx, p]) => {
    const dies = fullDies(cx, cy, r, 8);
    let good = 0;
    const cells = dies.map(d => { const ok = rnd() < p; good += ok ? 1 : 0; return `<rect x="${(d.x + 0.6).toFixed(1)}" y="${(d.y + 0.6).toFixed(1)}" width="${(d.s - 1.2).toFixed(1)}" height="${(d.s - 1.2).toFixed(1)}" fill="${ok ? TEAL_L : BAD}" stroke="${ok ? TEAL : BAD_S}" stroke-width=".6"/>`; }).join('');
    goods.push(good);
    svg += waferTop(cx, cy, r, '#f1f5f9') + cells + icon('tag', cx - 9, cy - r - 24, 18, AMBER);
  });
  // 每顆晶片的成本：長條長度 ∝ 1／好晶粒數
  const yb = cy + r + 28, K = 96 * goods[0];
  svg += t(164, yb - 8, L('costEach'), 10.5, INK_2, 'middle', 600);
  [[92, goods[0]], [236, goods[1]]].forEach(([cx, g]) => { svg += `<rect x="${cx - 48}" y="${yb}" width="${(K / g).toFixed(1)}" height="12" rx="2" fill="${AMBER_L}" stroke="${AMBER}"/>`; });
  svg += `<rect x="40" y="${yb + 24}" width="11" height="11" fill="${TEAL_L}" stroke="${TEAL}"/>` + t(56, yb + 34, L('good'), 10.5, INK, 'start');
  const more = para(164, yb + 56, L('more'), 270, 11, TEAL, 'middle', 700);
  svg += more.svg;
  const bottomA = yb + 56 + more.height;
  // B
  const ox = 366, top = y0 + 76, base = top + 104, plat = top + 14, x1 = 604;
  const fast = para(ox + 10, y0 + 46, L('faster'), 232, 10.5, BLUE, 'start', 700);
  svg += mark(342, y0 + 18, 'B') + t(362, y0 + 23, L('curve'), 11.5, INK, 'start', 700) + fast.svg
    + arrow(ox, base, ox, top - 6, INK_2, 1.2) + arrow(ox, base, x1, base, INK_2, 1.2) + t(ox + 6, top + 2, L('yieldAxis'), 10, INK_2, 'start', 600)
    + `<path d="M${ox + 4} ${plat} H${x1 - 4}" stroke="${LINE}" stroke-dasharray="2 3"/>`;
  const steps = [[ox + 10, base - 14], [ox + 46, base - 34], [ox + 86, base - 52], [ox + 126, base - 66], [ox + 166, base - 78], [ox + 206, plat]];
  let d = `M${steps[0][0]} ${steps[0][1]}`;
  steps.slice(1).forEach(([x, y]) => { d += ` H${x} V${y}`; });
  d += ` H${x1 - 6}`;
  svg += `<path d="M${ox + 10} ${base - 14} C ${ox + 30} ${base - 64}, ${ox + 60} ${plat}, ${ox + 104} ${plat} H${x1 - 6}" fill="none" stroke="${BLUE}" stroke-width="1.8" stroke-dasharray="5 3"/>`
    + `<path d="${d}" fill="none" stroke="${TEAL}" stroke-width="2.2"/>`;
  svg += [1, 2, 3].map(k => icon('search', steps[k][0] + 4, steps[k][1] - 17, 12, TEAL) + icon('maintenance', steps[k + 1][0] - 14, (steps[k][1] + steps[k + 1][1]) / 2 - 6, 12, AMBER)).join('');
  svg += lead(ox + 40, fast.height + y0 + 40, ox + 40, base - 70);
  const low = para(ox + 2, base + 18, L('low'), 250, 10, INK_2, 'start');
  svg += low.svg;
  const yl = base + 18 + low.height + 10;
  const fw = textW(L('find'), 10.5);
  const lx2 = ox + 20 + fw + 26;
  svg += icon('search', ox, yl - 11, 14, TEAL) + t(ox + 18, yl, L('find'), 10.5, INK, 'start', 600)
    + icon('maintenance', lx2 - 18, yl - 11, 14, AMBER) + t(lx2, yl, L('solve'), 10.5, INK, 'start', 600);
  const climb = para(ox, yl + 20, L('climb'), 250, 11, TEAL, 'start', 700);
  svg += climb.svg;
  const bottomB = yl + 20 + climb.height;
  const H = Math.max(bottomA, bottomB) + 4;
  return { svg: card(16, y0, 296, H - y0) + card(328, y0, 296, H - y0) + mark(30, y0 + 18, 'A') + ta.svg + svg, height: H + 10 };
}

// ch16 良率怎麼算：取代四格方框。A 晶圓沿產線前進、一片中途報廢；B 晶圓圖青色好晶粒、橘色壞晶粒；C 封裝後的晶片一顆不良。
// 下方算式帶橫跨三格：正文沒指定各百分比屬於哪一階段（技術審查修正），標章「依正文數值繪製」
function yieldStages(spec, en, kit) {
  const { L, t, para, arrow, mark } = tools(spec, en, kit);
  const cw = 184, gap = (608 - 3 * cw) / 2, y0 = 12;
  const cols = [['line', 'lineD'], ['die', 'dieD'], ['final', 'finalD']];
  const th = Math.max(...cols.map(([k]) => para(0, 0, L(k), cw - 40, 11.5, INK, 'start', 700).height));
  const dh = Math.max(...cols.map(([, k]) => para(0, 0, L(k), cw - 16, 10.5).height));
  const ya = y0 + 14 + th, ah = 92, yd = ya + ah + 10, H = yd - y0 + dh + 4;
  const art = [
    x => { // 產線：一列晶圓往右，一片中途掉出並打叉
      let o = arrow(x + 12, ya + 40, x + cw - 12, ya + 40, MUTED, 1.4);
      [24, 52, 108, 136].forEach(d => { o += `<ellipse cx="${x + d + 6}" cy="${ya + 34}" rx="12" ry="4" fill="#e2e8f0" stroke="${INK_2}"/>`; });
      o += `<ellipse cx="${x + 86}" cy="${ya + 66}" rx="12" ry="4" fill="#e2e8f0" stroke="${INK_2}" transform="rotate(-18 ${x + 86} ${ya + 66})"/>` + thinArrow(x + 86, ya + 40, x + 86, ya + 58, RED, 1.2) + xmark(x + 106, ya + 62, 4);
      return o + t(x + 86, ya + 88, L('scrap'), 10, RED, 'middle', 700);
    },
    x => { // 晶圓圖：好晶粒青色、壞晶粒橘色
      const cx = x + cw / 2, cy = ya + 44, rnd = seeded(7);
      return waferTop(cx, cy, 40, '#f1f5f9') + fullDies(cx, cy, 40, 8).map(d => { const ok = rnd() < 0.86; return `<rect x="${(d.x + 0.6).toFixed(1)}" y="${(d.y + 0.6).toFixed(1)}" width="${(d.s - 1.2).toFixed(1)}" height="${(d.s - 1.2).toFixed(1)}" fill="${ok ? TEAL_L : BAD}" stroke="${ok ? TEAL : BAD_S}" stroke-width=".6"/>`; }).join('');
    },
    x => { // 封裝後的晶片：托盤上兩排，一顆打叉
      let o = `<rect x="${x + 22}" y="${ya + 12}" width="${cw - 44}" height="68" rx="4" fill="${LIGHT}" stroke="${INK_2}"/>`;
      for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
        const cx = x + 44 + c * 32, cy = ya + 30 + r * 32;
        o += `<rect x="${cx - 10}" y="${cy - 10}" width="20" height="20" rx="2" fill="${INK_2}"/>` + [-6, 0, 6].map(dd => `<path d="M${cx + dd} ${cy - 10} v-3 M${cx + dd} ${cy + 10} v3" stroke="${INK_2}" stroke-width="1.2"/>`).join('');
        if (r === 1 && c === 2) o += xmark(cx, cy, 6, '#f97316');
      }
      return o;
    }
  ];
  let svg = '';
  cols.forEach(([k, dk], i) => {
    const x = 16 + i * (cw + gap);
    svg += card(x, y0, cw, H) + mark(x + 16, y0 + 18, 'ABC'[i]) + para(x + 32, y0 + 22, L(k), cw - 40, 11.5, INK, 'start', 700).svg + art[i](x) + L(dk).split(/(?<=，)/).map((s, n) => para(x + cw / 2, yd + 4 + n * para(0, 0, s, cw - 16, 10.5).height, s, cw - 16, 10.5).svg).join(''); // 中文在逗號後換行，不拆開「多少」
    if (i < 2) svg += arrow(x + cw + 2, ya + 40, x + cw + gap - 2, ya + 40);
  });
  // 算式帶橫跨三格：左邊四條橫條依 100%、×98%、×90%、×99% 逐次變短（按比例），斜線是這一次失去的部分；右邊是算式，結果與最後一條同高。
  // 正文沒有說哪個百分比屬於哪一階段，所以三格都接到同一塊，橫條只照算式的順序，不標階段名稱（4.5.0）。手機上拆成標題、橫條、算式三段（4.7.0）
  const yf = y0 + H + 24, prod = para(320, yf + 22, L('product'), 330, 12, INK, 'middle', 700);
  const yb = yf + 24 + prod.height - 4, bx = 44, full = 320, keep = [1, 0.98, 0.98 * 0.9, 0.98 * 0.9 * 0.99];
  const bars = keep.map((f, i) => {
    const y = yb + i * 19, w = full * f, last = i === 3;
    return (i ? hatchFill(+(bx + w).toFixed(1), y, +(full * (keep[i - 1] - f)).toFixed(1), 14, '#ffffff', BAD_S) : '') + `<rect x="${bx}" y="${y}" width="${w.toFixed(1)}" height="14" fill="${last ? TEAL : TEAL_L}" stroke="${TEAL}"/>`
      + (i ? `<path d="M${(bx + w).toFixed(1)} ${y} v-5" stroke="${TEAL}"/>` : '');
  }).join('');
  const bh = 3 * 19 + 14, yd2 = yb + bh, ex = 492;
  const down = cols.map((_, i) => { const x = 16 + i * (cw + gap) + cw / 2; return `<path d="M${x} ${y0 + H + 3}V${yf - 8}" stroke="${TEAL}" stroke-width="1.5"/><path d="M${x} ${yf - 2}l-4 -7h8z" fill="${TEAL}"/>`; }).join('');
  svg += `<g class="wide-only">${down}${card(16, yf, 608, bh + yb - yf + 16, '#ffffff', LINE)}</g>` + prod.svg + bars
    + t(ex, yb + 17, L('eq'), 18, INK, 'middle', 800) + arrow(ex, yb + 26, ex, yb + 46, TEAL, 1.8) + t(ex, yd2 - 1, L('result'), 18, TEAL, 'middle', 800);
  const phone = [...cols.map((_, i) => `${i ? 'v' : ''}${16 + i * (cw + gap)} ${y0} ${cw} ${H.toFixed(1)}`), `152 ${yf + 9} 336 ${(prod.height + 2).toFixed(1)}`, `${bx - 1} ${(yb - 1).toFixed(1)} ${full + 2} ${bh + 2}`, `${ex - 110} ${(yb - 1).toFixed(1)} 220 ${bh + 6}`].join(';');
  return { svg, height: yd2 + 16 + 10, phone };
}

// ch16 共通性分析：取代四格方框。晶圓 × 站點矩陣，每格的形狀與顏色代表這片晶圓在這一站用了哪一台（雙重編碼，不命名、不編號）；
// 只有一欄裡良率差的晶圓全部用同一台、良率正常的都沒用到，粗框標出；其他欄兩組都混雜（技術審查修正）
function commonality(spec, en, kit) {
  const { L, t, para, arrow, icon } = tools(spec, en, kit);
  // 左欄：良率差的那幾批 → 調出履歷 → 逐站比對；右邊是比對表，整塊在手機一段的寬度內（4.7.0）
  const lw = 196, lx = 16;
  const lots = para(lx + 34, 0, L('lots'), lw - 34, 12.5, INK, 'start', 800), hist = para(lx + 34, 0, L('history'), lw - 34, 11.5, INK, 'start'), cmp = para(lx + 34, 0, L('compare'), lw - 34, 12, INK, 'start', 700), what = para(lx + 34, 0, L('what'), lw - 34, 11, INK_2, 'start');
  const bx = 250, c0 = bx + 28, cw = 54, ncol = 5, key = 3, rh = 24, gh = 4 * rh + 8;
  // 每一列的機台：0 方形藍、1 三角形紫、2 圓形粉紅
  const BADR = [[0, 2, 1, 1, 2], [1, 0, 0, 1, 2], [2, 1, 2, 1, 0], [0, 0, 1, 1, 1]];
  const GOODR = [[1, 0, 2, 0, 2], [0, 2, 1, 2, 1], [2, 1, 0, 0, 0], [1, 2, 2, 2, 1]];
  const glyph = (cx, cy, k) => k === 0 ? `<rect x="${cx - 6}" y="${cy - 6}" width="12" height="12" rx="1.5" fill="${BLUE_L}" stroke="${BLUE}" stroke-width="1.3"/>`
    : k === 1 ? `<path d="M${cx} ${cy - 7} L${cx + 7} ${cy + 6} H${cx - 7} Z" fill="${PLASMA}" stroke="${VIOLET}" stroke-width="1.3"/>`
      : `<circle cx="${cx}" cy="${cy}" r="6.5" fill="${PINK_L}" stroke="${PINK}" stroke-width="1.3"/>`;
  const group = (rows, y, bad) => {
    let o = t(c0 - 6, y - 8, L(bad ? 'bad' : 'good'), 12, bad ? RED : TEAL, 'start', 700)
      + `<rect x="${c0 - 6}" y="${y}" width="${ncol * cw + 12}" height="${gh}" rx="6" fill="${bad ? '#fff4ea' : TEAL_XL}" stroke="${bad ? BAD_S : TEAL}" stroke-opacity=".35"/>`;
    rows.forEach((row, r) => {
      const cy = y + 4 + r * rh + rh / 2;
      o += `<circle cx="${bx + 10}" cy="${cy}" r="7.5" fill="${bad ? BAD : TEAL_L}" stroke="${bad ? BAD_S : TEAL}"/>`;
      // 其他站調淡，只剩要比的那一站是實色
      row.forEach((k, c) => { const g = glyph(c0 + c * cw + cw / 2, cy, k); o += c === key ? g : `<g opacity=".45">${g}</g>`; });
    });
    // 欄位是站點；最右邊的三個點代表還有數百站
    return o + [14, 21, 28].map(d => `<circle cx="${c0 + ncol * cw + d}" cy="${y + gh / 2}" r="1.8" fill="${MUTED}"/>`).join('');
  };
  const y1 = 32, y2 = y1 + gh + 34, kx = c0 + key * cw, kc = kx + cw / 2, yb = y2 + gh + 34;
  let svg = group(BADR, y1, true) + group(GOODR, y2, false);
  // 同一站在兩區各框一次：壞晶圓全是三角形（實線），好晶圓一個三角形也沒有（虛線）；兩框相接，結論寫在這一欄正下方
  svg += `<path d="M${kc} ${y1 + gh - 1} V${y2 + 1}" stroke="${RED}" stroke-width="2"/><path d="M${kc} ${y2 + gh - 1} V${yb - 16}" stroke="${RED}" stroke-width="2"/>`
    + `<rect x="${kx + 6}" y="${y1 + 1}" width="${cw - 12}" height="${gh - 2}" rx="5" fill="none" stroke="${RED}" stroke-width="2.6"/><rect x="${kx + 6}" y="${y2 + 1}" width="${cw - 12}" height="${gh - 2}" rx="5" fill="none" stroke="${TEAL}" stroke-width="2.2" stroke-dasharray="5 3"/>`;
  const only = para(kc, yb, L('only'), 240, 12.5, RED, 'middle', 800), yn = yb + only.height + 22;
  svg += only.svg + arrow(kc, yb + only.height - 8, kc, yn - 14, TEAL, 1.6) + para(kc, yn, L('narrow'), 260, 12.5, TEAL, 'middle', 800).svg;
  // 左欄三步，上下分散在比對表的高度內
  const steps = [[(x, y) => icon('foup', x, y, 24, BAD_S), 'lots', lots, 12.5, INK, 800], [(x, y) => icon('books', x, y, 24, BLUE), 'history', hist, 11.5, INK, 400], [(x, y) => icon('search', x, y, 24, TEAL), 'compare', cmp, 12, INK, 700]];
  const gap = 30, total = lots.height + hist.height + cmp.height + what.height + 2 * gap;
  let y = y1 + (y2 + gh - y1 - total) / 2;
  const top = y;
  steps.forEach(([pic, k, p, size, fill, weight], i) => {
    svg += pic(lx, y + p.height / 2 - 12) + para(lx + 34, y + 12, L(k), lw - 34, size, fill, 'start', weight).svg;
    y += p.height;
    if (i < 2) { svg += arrow(lx + 12, y + 7, lx + 12, y + gap - 5, TEAL, 1.6); y += gap; }
  });
  svg += para(lx + 34, y + 12, L('what'), lw - 34, 11, INK_2, 'start').svg;
  y += what.height;
  svg += `<g class="wide-only">${arrow(lx + lw + 8, y - what.height - cmp.height / 2, bx - 8, y - what.height - cmp.height / 2, TEAL, 1.6)}</g>`;
  return { svg, height: yn + 14, phone: `15 ${(top - 4).toFixed(1)} ${lw + 6} ${(y - top + 8).toFixed(1)};v${bx} ${y1 - 22} 342 ${yn - y1 + 28}` };
}

// ch16 故障分析：統計分析先指出可疑位置，再依序定位、剝層、切割、觀察（技術審查：FA 只涵蓋後四步）。
// 4.5.0：同一個橘色故障點從 B 帶到 E；4.9.0 改成兩列、圖放大：淺粉色的 L 形外框就是 FA 的範圍，把 A 留在外面；
// B、C、D 的晶片一樣寬、故障點都在同一個橫向位置，D 的切面正好通過它，E 的電子顯微鏡斜斜對著那個切面
function faSteps(spec, en, kit) {
  const { L, t, para, arrow, mark, breakAt } = tools(spec, en, kit);
  const fw = 236, bx = 248, cx0 = 458, w1 = 158, dx0 = 24, dw = 228, ex0 = 278, ew = 338, cw = 144, F = 78;
  const fa = para((bx + 616) / 2, 30, L('fa'), 360, 12.5, PINK, 'middle', 800), ev = para((bx + 616) / 2, 31 + fa.height, L('evidence'), 360, 11, PINK, 'middle', 600);
  const y1 = 36 + fa.height + ev.height, th = Math.max(...['iso', 'peel'].map(k => para(0, 0, L(k), w1 - 52, 12, INK, 'middle', 700).height));
  const desc = (k, x, y, w) => breakAt(x, y, L(k), { glow: '微弱', cutAt: '精準地' }[k] || [], w, 11, INK_2, 'middle', 400);
  const ya = y1 + 10 + th, yt = ya + 134, H1 = yt + 14 + Math.max(desc('glow', 0, 0, w1 - 14).height, desc('peelD', 0, 0, w1 - 14).height) - y1 - 2, yB = y1 + H1;
  const y2 = yB + 40, yd = y2 + 32, H2 = 226;
  // FA 範圍：上列從 B 開始、下列整列；A 留在框外
  let svg = `<path class="wide-only" d="M${fw} 12H628V${y2 + H2 + 12}H12V${yB + 14}H${fw}Z" fill="#fdf2f8" stroke="${PINK}" stroke-width="1.4" stroke-linejoin="round"/>` + fa.svg + ev.svg;
  const frame = (x, y, w, h, letter, k, first = false) => card(x, y, w, h, first ? BLUE_XL : '#ffffff', first ? BLUE : LINE) + mark(x + 14, y + 14, letter) + para(x + w / 2, y + 20, L(k), w - 52, 12, INK, 'middle', 700).svg;
  const spot = (cx, cy, k = 1) => [15, 9.5, 5].map((r, i) => `<circle cx="${cx}" cy="${cy}" r="${r * k}" fill="${HOT}" fill-opacity="${[0.24, 0.5, 1][i]}"/>`).join('');
  // C、D、E 共用的晶片剖面：由下往上是矽與兩層有銅線的氧化層；(x, yb) 是左下角
  const chip = (x, yb, w, k = 1) => box('si', x, yb - 26 * k, w, 26 * k) + [1, 2].map(n => box('ox', x, yb - (26 + 26 * n) * k, w, 26 * k, 0, 0.9) + Array.from({ length: 9 }, (_, i) => 6 + 31 * i).filter(d => (d + 20) * k < w).map(d => box('cu', x + d * k, yb - (26 + 26 * n - 7) * k, 20 * k, 12 * k, 0, 0.9)).join('')).join('');
  // A 晶圓圖上壞晶粒聚在一區，虛線圈出可能的位置（圈在晶圓裡面）；橫排時與 FA 框同高，手機另畫一張剛好包住內容的卡片
  const stat = (y, h) => {
    const ax = 117, r = 70, ay = y + h / 2 - 4, rnd = seeded(5);
    return frame(12, y, 210, h, 'A', 'stat', true) + waferTop(ax, ay, r, '#f1f5f9') + fullDies(ax, ay, r, 8).map(d => { const near = Math.hypot(d.x + d.s / 2 - ax - 21.7, d.y + d.s / 2 - ay + 21.7) < 20, bad = near || rnd() < 0.05; return `<rect x="${(d.x + 0.8).toFixed(1)}" y="${(d.y + 0.8).toFixed(1)}" width="${(d.s - 1.6).toFixed(1)}" height="${(d.s - 1.6).toFixed(1)}" fill="${bad ? BAD : TEAL_L}" stroke="${bad ? BAD_S : TEAL}" stroke-width=".7"/>`; }).join('')
    + `<circle cx="${ax + 21.7}" cy="${ay - 21.7}" r="30" fill="none" stroke="${RED}" stroke-width="2.2" stroke-dasharray="5 3.5"/>` + desc('where', ax, ay + r + 22, 180).svg;
  };
  svg += `<g class="wide-only">${stat(12, yB - 12)}</g><g class="phone-only">${stat(1000, 220)}</g>`;
  // B 晶片俯視：電路方塊之間有一點發出微弱的光或熱
  const x1 = bx + 7, x2 = cx0 + 7, sy = ya + 62;
  svg += frame(bx, y1, w1, H1, 'B', 'iso') + box('steel', x1, ya + 6, cw, 116, 4) + [[8, 14, 44, 40], [60, 14, 76, 26], [8, 62, 44, 52], [60, 84, 34, 30], [102, 84, 34, 30]].map(([a, b, w, h]) => box(['#cbd5e1', '#94a3b8'], x1 + a, ya + b, w, h, 2, 1)).join('')
    + line(`M${x1 + 56} ${ya + 14}v100M${x1 + 60} ${ya + 52}h76M${x1 + 60} ${ya + 62}h76M${x1 + 60} ${ya + 72}h76`, '#94a3b8', 1.3) + spot(x1 + F, sy, 1.15)
    + [-150, -90, -30, 30, 90, 150].map(a => { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); return line(`M${(x1 + F + 20 * c).toFixed(1)} ${(sy + 20 * s).toFixed(1)}l${(6 * c).toFixed(1)} ${(6 * s).toFixed(1)}`, WARM, 1.6); }).join('') + desc('glow', bx + w1 / 2, yt + 10, w1 - 14).svg;
  // C 逐層剝除：上面兩層已經去掉（虛線是原本的位置），故障點露在剩下的那一層
  const yb = ya + 124, top = yb - 78;
  svg += frame(cx0, y1, w1, H1, 'C', 'peel') + `<path d="M${x2} ${top}V${top - 28}H${x2 + cw}V${top}" fill="none" stroke="${MUTED}" stroke-dasharray="3 2.5"/>` + chip(x2, yb, cw)
    + `<g transform="rotate(-6 ${x2 + cw / 2} ${ya + 12})">` + box('ox', x2 + 14, ya + 2, 120, 19, 0, 0.9) + [20, 51, 82, 113].filter(d => d < 110).map(d => box('cu', x2 + d + 5, ya + 6.5, 20, 10, 0, 0.9)).join('') + '</g>' + go(x2 + 30, top - 1, x2 + 30, ya + 29, SLATE, 2) + spot(x2 + F, top + 13) + desc('peelD', cx0 + w1 / 2, yt + 10, w1 - 14).svg;
  // D 聚焦離子束垂直往下，在故障點旁銑出一階一階的坑，露出通過故障點的垂直剖面
  const x3 = dx0 + 10, db = yd + 134, dt = db - 78, f = x3 + F, W = dw - 20, hole = `V${db - 12}H${f + 26}V${db - 30}H${f + 44}V${db - 48}H${f + 62}V${dt}`;
  svg += frame(dx0, y2, dw, H2, 'D', 'cut') + chip(x3, db, W) + `<path d="M${f} ${dt - 1.5}${hole}V${dt - 1.5}Z" fill="#ffffff"/>` + line(`M${f} ${dt}${hole}`, INK_2, 1.5) + shape([ION, ''], `M${f - 4} ${yd}h34l-7 20h-20Z`) + [5, 13, 21].map(d => line(`M${f + d} ${yd + 23}V${db - 15}`, ION, 1.8, '4 3')).join('') + line(`M${f} ${dt}V${db - 12}`, ION, 2.6) + spot(f, dt + 13);
  const fib = para(dx0 + dw / 2, db + 17, L('fib'), dw - 14, 11.5, ION, 'middle', 700);
  svg += fib.svg + desc('cutAt', dx0 + dw / 2, db + 17 + fib.height, dw - 24).svg;
  // E 左邊：同一塊晶片切開後，電子顯微鏡斜斜對著切面；右邊四格是四種常見的失效，材料顏色和 C、D 一樣
  const k = 0.82, sx = ex0 + 8, sb = y2 + 160, sw = 36, fx = sx + sw, fy = sb - 65 * k;
  svg += frame(ex0, y2, ew, H2, 'E', 'obs') + chip(sx, sb, sw, k) + line(`M${fx} ${sb - 78 * k}V${sb}`, ION, 2.4) + spot(fx, fy, 0.8)
    + line(`M${fx + 16} ${fy - 34}L${fx + 4} ${fy - 8}`, BLUE, 1.9, '3 2') + `<g transform="translate(${fx + 16} ${fy - 34}) rotate(25)">${shape('dark', 'M-13 -27h26v13l-7 14h-12l-7 -14Z')}${box('steel', -15, -22, 30, 5, 1.5, 1)}</g>` + para(ex0 + 50, sb + 20, L('sem'), 84, 11, INK_2, 'middle', 700).svg;
  const gw = 110, gh = 68, gx0 = ex0 + 100, cells = [['short', () => box('cu', 8, 14, 18, 18) + box('cu', 48, 14, 18, 18) + shape('cu', 'M26 20c7 -3 15 3 22 -1v7c-7 3 -15 -2 -22 1Z') + ring(37, 23, 11)],
    ['open', () => box('cu', 0, 16, 28, 14) + box('cu', 46, 16, 28, 14) + line('M28 16l3 5 -3 4 2 5M46 16l-3 5 3 4 -2 5', MAT.cu[1], 1.4) + ring(37, 23, 13)],
    ['void', () => box('cu', 0, 32, 74, 12) + box('cu', 0, 0, 74, 9) + shape('cu', 'M24 9h26l-4 23H28Z') + oval(['#ffffff', WARM], 37, 24, 6, 7) + ring(37, 23, 13)],
    ['contam', () => box('cu', 0, 30, 74, 14) + box('cu', 0, 0, 74, 9) + shape('dark', 'M30 22l5 -6 8 1 4 6 -5 6 -9 -1Z') + dot('dark', 22, 25, 1.8) + dot('dark', 54, 19, 1.8) + ring(37, 23, 13)]];
  cells.forEach(([key, draw], i) => {
    const gx = gx0 + (i % 2) * (gw + 8), gy = y2 + 32 + Math.floor(i / 2) * 95;
    svg += `<svg x="${gx}" y="${gy}" width="${gw}" height="${gh}" viewBox="0 0 74 44" preserveAspectRatio="xMidYMid slice">${box(['#dbeafe', ''], 0, 0, 74, 44)}${draw()}</svg><rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" fill="none" stroke="${INK_2}" stroke-width="1.3"/>` + t(gx + gw / 2, gy + gh + 15, L(key), 11.5, INK, 'middle', 700);
  });
  // 先後順序：C 走完往下折回 D
  svg += arrow(224, sy, bx - 2, sy, TEAL, 2) + arrow(bx + w1 + 3, sy, cx0 - 3, sy, TEAL, 2) + arrow(dx0 + dw + 3, yd + 76, ex0 - 3, yd + 76, TEAL, 2)
    + `<g class="wide-only">${line(`M${cx0 + w1 / 2} ${yB + 2}V${yB + 25}H${dx0 + dw / 2}V${yB + 30}`, TEAL, 2)}<path d="M${dx0 + dw / 2} ${y2 - 1}l-4.5 -8h9z" fill="${TEAL}"/></g>`;
  // 手機：A、FA 標題、B 與 C 並排、D、E 由上往下
  const cuts = [[12, 1000, 210, 220], [330, 17, 204, y1 - 22], [bx, y1, w1, H1], [cx0, y1, w1, H1], [dx0, y2, dw, H2], [ex0, y2, ew, H2]].map(c => c.map(v => +v.toFixed(1)).join(' '));
  return { svg, height: y2 + H2 + 22, phone: `${cuts[0]};v ${cuts[1]};${cuts[2]} > ${cuts[3]};v ${cuts[4]};v ${cuts[5]}` };
}

// ch16 條例總覽（4.5.0）：三欄各一張圖加原本的三列文字。良率模型：隨機與群聚的晶圓圖，壞晶粒一樣多，群聚時良率曲線較高；
// EFA 與 PFA 畫同一顆封裝：先不拆、由熱波的時間差推算熱點在第幾層，再用離子束切開，看到原子級的剖面。中間的箭頭是先後順序
function yieldEfaPfa(spec, en, kit) {
  const { L, para, arrow } = tools(spec, en, kit);
  const cw = 190, gap = 19, xs = [0, 1, 2].map(i => 16 + i * (cw + gap)), y0 = 12, aw = 174, ah = 162;
  const cols = [['m', false], ['e', false], ['p', true]];
  const cell = (c, k, x, y) => { const a = para(x, y, L(`${k}K`), cw - 20, 11, MUTED, 'start', 700), b = para(x, y + a.height + 1, L(`${c}${k}`), cw - 20, en ? 11.5 : 12, INK, 'start', 700); const n = c === 'p' && k === 'B' ? para(x, y + a.height + b.height + 2, L('pBn'), cw - 20, 11, INK_2, 'start') : { svg: '', height: 0 }; return { svg: a.svg + b.svg + n.svg, h: a.height + b.height + n.height }; };
  const th = Math.max(...cols.map(([c]) => para(0, 0, L(`${c}T`), cw - 12, 13.5, TEAL, 'middle', 700).height));
  const ya = y0 + th + 16, rows = ['A', 'B', 'C'].map(k => Math.max(...cols.map(([c]) => cell(c, k, 0, 0).h)) + 14);
  const H = ya - y0 + ah + rows.reduce((a, b) => a + b, 0) + 10;
  // 同一顆封裝：基板、錫球與五層裸晶；座標在 174 × 162 的圖框裡
  const tiers = [0, 1, 2, 3, 4], pkg = (x0, x1) => box('board', 12, 104, 150, 9, 1.5) + balls(12, 117, 150, 9, 3.6)
    + tiers.map(i => box('hbm', x0, 92 - i * 12, x1 - x0, 9, 0, 1) + Array.from({ length: Math.floor((x1 - x0) / 11) }, (_, k) => dot('al', x0 + 6 + k * 11, 102.5 - i * 12, 1.7, 0.7)).join('')).join('');
  const art = [
    () => {
      const map = (cx, bad) => waferTop(cx, 36, 31, '#f1f5f9') + fullDies(cx, 36, 31, 8).map(d => { const b = bad.has(`${d.i},${d.j}`); return `<rect x="${(d.x + 0.5).toFixed(1)}" y="${(d.y + 0.5).toFixed(1)}" width="${(d.s - 1).toFixed(1)}" height="${(d.s - 1).toFixed(1)}" fill="${b ? BAD : TEAL_L}" stroke="${b ? BAD_S : TEAL}" stroke-width=".5"/>`; }).join('');
      const f = x => Math.exp(-2.4 * x), g = x => (1 + (2.4 * x) / 0.7) ** -0.7;
      return map(46, new Set(['2,1', '5,2', '1,3', '3,4', '6,4', '4,6', '2,5'])) + map(128, new Set(['4,1', '5,1', '4,2', '5,2', '6,2', '5,3', '6,3'])) + line('M36 74h20', SLATE, 2.6, '5 3') + line('M118 74h20', GO, 2.6)
        + axes(18, 88, 140, 56) + plot(18, 92, 132, 50, f, SLATE, 2.2, '5 3') + plot(18, 92, 132, 50, g, GO, 2.6)
        + box('die', 26, 150, 6, 6, 0, 0.9) + box('die', 132, 147, 14, 12, 0, 0.9);
    },
    () => pkg(30, 144) + [0, 1, 2].map(k => `<path d="M${76 - k * 9} ${64 - k * 13}Q100 ${50 - k * 14} ${124 + k * 9} ${64 - k * 13}" fill="none" stroke="${WARM}" stroke-width="${2.4 - k * 0.5}"/>`).join('') + [12, 7, 3.6].map((r, k) => `<circle cx="100" cy="72" r="${r}" fill="${HOT}" fill-opacity="${[0.25, 0.5, 1][k]}"/>`).join('')
      + box('dark', 82, 2, 36, 12, 2) + shape('dark', 'M90 14h20l4 6H86Z') + line('M20 38V70', INK, 1.3) + line('M16 38h8M16 70h8', INK, 1.3) + line('M24 72H30', INK, 1, '2 2')
      + `<rect x="12" y="126" width="150" height="34" rx="2" fill="#ffffff" stroke="${SLATE}"/>` + plot(16, 131, 142, 24, u => 0.5 + 0.45 * Math.sin(u * 12.57), SLATE, 1.6) + plot(16, 131, 142, 24, u => 0.5 + 0.38 * Math.sin(u * 12.57 - 1.1), WARM, 2),
    () => pkg(30, 100) + shape([ION, ''], 'M112 2h30l-6 13h-18Z') + [120, 127, 134].map(x => line(`M${x} 18V100`, ION, 1.5, '4 2.5')).join('') + line('M100 40V102', ION, 2.4) + `<path d="M101 44H144V101" fill="none" stroke="${MUTED}" stroke-dasharray="3 2.5"/>` + dot([HOT, WARM], 98, 72, 4)
      + `<path d="M95 75L20 124M101 75L154 124" stroke="${WARM}" stroke-dasharray="3 2.5"/><rect x="12" y="124" width="150" height="36" rx="2" fill="#ffffff" stroke="${WARM}" stroke-width="1.4"/>`
      + [0, 1, 2, 3, 4].map(r => Array.from({ length: 21 }, (_, c) => { const px = 16 + c * 7.05 + (r % 2) * 1, py = 128.5 + r * 7, film = r === 2, hole = film && c > 8 && c < 12; return dot(hole ? [HOT, WARM] : film ? ['#a78bfa', ''] : r < 2 ? ['#64748b', ''] : ['#94a3b8', ''], px, py, hole ? 2 : 2.3, 0.6); }).join('')).join('')
  ];
  let svg = '';
  cols.forEach(([c], i) => {
    const x = xs[i];
    svg += card(x, y0, cw, H) + para(x + cw / 2, y0 + 22, L(`${c}T`), cw - 12, 13.5, TEAL, 'middle', 700).svg + `<rect x="${x + 8}" y="${ya}" width="${aw}" height="${ah + 2}" rx="7" fill="#f8fafc" stroke="${LINE}"/><g transform="translate(${x + 8} ${ya + 1})">${art[i]()}</g>`;
    let y = ya + ah + 6;
    ['A', 'B', 'C'].forEach((k, r) => { svg += `<path d="M${x + 10} ${y} H${x + cw - 10}" stroke="#e2e8f0"/>` + cell(c, k, x + 10, y + 16).svg; y += rows[r]; });
  });
  svg += arrow(xs[1] + cw + 2, ya + ah / 2, xs[2] - 2, ya + ah / 2, TEAL, 2);
  return { svg, height: y0 + H + 10 };
}

// ── 定律與異常圖上半的案例場景（4.8.0，取代純文字方框的樹狀圖）──
// 良率模型：兩片晶圓落下一樣多的微粒，左片分散、右片集中，集中時壞掉的晶粒較少
const clusterYield = () => {
  const spots = [[[-15, -17], [6, -14], [17, -7], [-17, 6], [-5, -4], [4, 7], [-6, 17], [15, 15]], [[13, 7], [18, 8], [12, 13], [17, 13], [20, 17], [14, 18], [19, 4], [15, 11]]];
  return [38, 112].map((cx, k) => { const s = 64 / 6, hit = new Set(spots[k].map(([x, y]) => `${Math.floor((x + 32) / s)},${Math.floor((y + 32) / s)}`));
    return wafer(cx, 45, 32, 6, (i, j) => (hit.has(`${i},${j}`) ? 'hot' : 'die')) + spots[k].map(([x, y]) => dot([INK, ''], cx + x, 45 + y, 2)).join(''); }).join('');
};
// 缺陷粒徑：同樣兩條導線，小微粒落在中間沒事，大微粒橫跨兩條線造成短路
const sizeMatters = () => box('ox', 8, 8, 134, 74) + box('cu', 8, 18, 134, 16) + box('cu', 8, 56, 134, 16) + dot('dark', 40, 45, 7) + dot([WARM, '#7c2d12'], 104, 45, 17) + dot(['#fdba74', ''], 98, 39, 4) + ring(104, 45, 25);
// 鎖相熱成像：漏電點在疊層中間，熱傳到表面會晚一點；表面量到的波比加熱的波延遲
const phaseDepth = () => stack(8, 80, 66, 12, 4, 'hbm', 3) + dot([WARM, '#7c2d12'], 41, 59, 5) + [11, 18].map(r => line(`M${41 - r} 57a${r} ${r} 0 0 1 ${2 * r} 0`, WARM, 1.6)).join('') + line('M41 20V4M33 12l8 -8 8 8', WARM, 1.8)
  + box(['#ffffff', SLATE], 84, 8, 60, 74, 2) + plot(88, 16, 52, 22, x => 0.5 + 0.5 * Math.sin(x * 4 * Math.PI), SLATE, 1.8) + plot(88, 52, 52, 22, x => 0.5 + 0.5 * Math.sin(x * 4 * Math.PI - 1.6), WARM, 2) + line('M94.5 14V78', SLATE, 1.1, '3 2') + line('M101.1 48V78', WARM, 1.1, '3 2') + go(88, 45, 94, 45, SLATE, 1.2) + go(108, 45, 101.6, 45, WARM, 1.2);
// 晶圓圖圖騰：外圈一環、一道刮痕、中心一團，各自指向不同機台
const mapPatterns = () => [[26, (i, j) => Math.hypot(i - 3, j - 3) > 2.1], [75, (i, j) => i + j === 6 || i + j === 5 && i > 3], [124, (i, j) => Math.hypot(i - 3, j - 3) < 1.6]].map(([cx, hit]) => wafer(cx, 45, 22.5, 7, (i, j) => (hit(i, j) ? 'hot' : 'die'))).join('');
// 一台機台四個腔體，只有一個有問題；晶圓由中間的手臂輪流送進去
const oneBadChamber = () => [[75, 15, 'steel'], [75, 75, 'steel'], [36, 45, 'steel'], [114, 45, 'hot']].map(([x, y, m]) => line(`M75 45L${x} ${y}`, '#94a3b8', 12) + box(m, x - 19, y - 13, 38, 26, 4, 1.5) + oval('si', x, y + 2, 13, 4.5)).join('') + dot(['#ffffff', SLATE], 75, 45, 11, 1.5) + line('M70 45H80M75 40V50', SLATE, 1.6) + ring(114, 45, 24);
// 盲目下刀：離子束切掉一塊封裝，漏電點也一起不見了
const blindCut = () => box('board', 10, 72, 130, 9, 1) + [0, 1, 2, 3].map(i => box('hbm', 22, 57 - i * 13, 106, 11, 1)).join('') + shape(['#fff4ea', WARM], 'M62 17H104L96 68H70Z', 1.8) + shape(['#ddd6fe', ION], 'M76 0H90L86 40H80Z', 1.2) + `<circle cx="83" cy="52" r="7" fill="none" stroke="${WARM}" stroke-width="1.8" stroke-dasharray="3 2"/>` + line('M79 48l8 8M87 48l-8 8', WARM, 1.8)
  + [[58, 10], [108, 8], [112, 16], [52, 5]].map(([x, y]) => dot('hbm', x, y, 2.4)).join('');

// ch16 定量物理定律：上半是三條定律的案例卡片，第二列缺陷粒徑與關鍵面積以琥珀色標出並拉虛線到下半。
// 下半俯視兩條金屬線與同一顆微粒：左格線距寬，微粒只碰到一條線；右格線寬與間距都縮小一半，微粒直徑大於新間距，
// 同時壓到兩條線而短路。微粒直徑介於新舊間距之間（技術審查修正：不寫「全部」）；下方是表中的兩個對策
function yieldLaws(spec, en, kit) {
  const { L, t, para, arrow } = tools(spec, en, kit);
  const tree = caseRow({ L, para }, 'root', [['b0', 'l0', clusterYield()], ['b1', 'l1', sizeMatters()], ['b2', 'l2', phaseDepth()]], [1]);
  const py = tree.bottom + 26, pr = 15;
  let svg = tree.zoom(py) + tree.svg, band = '';
  const particle = (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="${pr}" fill="#475569" stroke="${INK}"/><circle cx="${cx - 5}" cy="${cy - 5}" r="3.5" fill="#94a3b8"/>`;
  const wire = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${COPPER}" stroke="${AMBER}"/>`;
  // 左格：線寬 24、間距 40；微粒貼著上面那條線
  const ly = py + 30;
  band += wire(44, ly, 216, 24) + wire(44, ly + 64, 216, 24) + particle(152, ly + 24 + pr - 2);
  // 右格：線寬 12、間距 20；微粒同時壓到兩條線
  const ry = py + 46, rcx = 490, rcy = ry + 12 + 10;
  band += wire(380, ry, 216, 12) + wire(380, ry + 32, 216, 12) + particle(rcx, rcy);
  const bolt = (x, y) => `<path d="M${x} ${y} l-6 9 h5 l-4 9 l10 -12 h-5 l4 -6 z" fill="#f97316" stroke="${RED}" stroke-width=".8"/>`;
  band += bolt(rcx + pr + 8, rcy - 12);
  const ben = para(152, ly + 112, L('benign'), 220, 10.5, INK, 'middle', 700), kill = para(rcx, ly + 112, L('killer'), 220, 11, RED, 'middle', 800);
  band += ben.svg + kill.svg;
  band += t(320, ly + 34, L('pitch'), 10.5, INK_2, 'middle', 600) + arrow(282, ly + 44, 358, ly + 44, AMBER, 1.6) + t(320, ly + 62, L('half'), 11, AMBER, 'middle', 800);
  // 下方：兩個對策的小圖示
  const yc = ly + 112 + Math.max(ben.height, kill.height) + 20;
  band += `<path d="M44 ${yc - 6} H596" stroke="${LINE}"/>`;
  const spread = `<rect x="48" y="${yc + 6}" width="34" height="5" fill="${COPPER}" stroke="${AMBER}" stroke-width=".6"/><rect x="48" y="${yc + 22}" width="34" height="5" fill="${COPPER}" stroke="${AMBER}" stroke-width=".6"/>`
    + thinArrow(65, yc + 4, 65, yc - 2, TEAL, 1) + thinArrow(65, yc + 29, 65, yc + 35, TEAL, 1);
  const vias = `<rect x="340" y="${yc + 20}" width="40" height="7" fill="${COPPER}" stroke="${AMBER}" stroke-width=".6"/><rect x="340" y="${yc + 4}" width="40" height="7" fill="${COPPER}" stroke="${AMBER}" stroke-width=".6"/>`
    + `<rect x="346" y="${yc + 11}" width="8" height="9" fill="${INK_2}"/><rect x="366" y="${yc + 11}" width="8" height="9" fill="${INK_2}"/>`;
  band += spread + t(94, yc + 21, L('spread'), 11, TEAL, 'start', 700) + vias + t(392, yc + 21, L('doubleVia'), 11, TEAL, 'start', 700);
  const bottom = yc + 42;
  svg += card(16, py, 608, bottom - py, '#ffffff', AMBER) + band;
  const phone = `${tree.phone};40 ${py + 26} 224 124;v ${en ? 270 : 296} ${py + 52} ${en ? 100 : 48} 15 + 296 ${py + 80} 48 15;376 ${py + 40} 224 110;44 ${yc - 4} 208 40;336 ${yc - 2} ${en ? 126 : 184} 34`;
  return { svg, height: bottom + 12, phone };
}

// ch16 現場異常徵兆：上半是三類異常的案例卡片，第二列單一腔體被平均掩蓋以琥珀色標出並拉虛線到下半。
// 下半：25 片晶圓依序輪流進入 4 個腔體（字母與底色雙重編碼），C 腔 6 片是橘色；中間看整批平均只略降，
// 右邊依腔體分組只有 C 明顯偏低。整批的下降約為 C 組的四分之一（6／25）；百分比只有中文，不標（技術審查修正）
function chamberMask(spec, en, kit) {
  const { L, t, para } = tools(spec, en, kit);
  const tree = caseRow({ L, para }, 'root', [['b0', 'l0', mapPatterns()], ['b1', 'l1', oneBadChamber()], ['b2', 'l2', blindCut()]], [1], { bad: true });
  const py = tree.bottom + 26;
  let svg = tree.zoom(py) + tree.svg, band = '';
  const FILL = { a: '#e2e8f0', b: BLUE_XL, c: BAD, d: PLASMA }, STROKE = { a: INK_2, b: BLUE, c: BAD_S, d: VIOLET };
  band += t(36, py + 24, L('lot'), 12, INK, 'start', 800);
  for (let k = 0; k < 25; k++) {
    const ch = 'abcd'[k % 4], cx = 50 + (k % 5) * 28, cy = py + 46 + Math.floor(k / 5) * 26;
    band += `<circle cx="${cx}" cy="${cy}" r="10.5" fill="${FILL[ch]}" stroke="${STROKE[ch]}" stroke-width="${ch === 'c' ? 1.6 : 1}"/>` + t(cx, cy + 4, L(ch), 10, ch === 'c' ? RED_D : INK, 'middle', 700);
  }
  const yl = py + 46 + 4 * 26 + 30;
  band += t(36, yl, en ? `${L('four')} (${L('abcd')})` : `${L('four')}（${L('abcd')}）`, 10.5, INK_2, 'start', 600)
    + `<circle cx="42" cy="${yl + 16}" r="6" fill="${BAD}" stroke="${BAD_S}"/>` + t(54, yl + 20, `${L('c')}${en ? ': ' : '：'}${L('six')}`, 10.5, RED, 'start', 700);
  // 長條：正常良率高度 100，C 腔下降 54；整批下降 54 × 6／25
  const base = py + 176, top = base - 100, dc = 54, dl = dc * 6 / 25;
  band += t(268, top - 30, L('yieldAxis'), 10, MUTED, 'start', 600) + `<path d="M268 ${top} H604" stroke="${MUTED}" stroke-dasharray="3 3"/><path d="M268 ${base} H604" stroke="${INK_2}"/>`;
  band += t(334, py + 24, L('avg'), 11.5, INK, 'middle', 800) + hatchFill(310, +(top + dl).toFixed(1), 48, +(100 - dl).toFixed(1), '#ffffff', INK_2);
  band += t(514, py + 24, L('byCh'), 11.5, INK, 'middle', 800);
  ['a', 'b', 'c', 'd'].forEach((ch, i) => {
    const x = 446 + i * 38, h = ch === 'c' ? 100 - dc : 100;
    band += `<rect x="${x}" y="${base - h}" width="28" height="${h}" fill="${FILL[ch]}" stroke="${STROKE[ch]}"/>` + t(x + 14, base + 16, L(ch), 10.5, ch === 'c' ? RED : INK, 'middle', 700);
  });
  const bottom = yl + 34;
  svg += card(16, py, 608, bottom - py, '#ffffff', AMBER) + band;
  return { svg, height: bottom + 12, phone: `${tree.phone};35 ${py + 11} ${en ? 161 : 142} 193;265 ${py + 12} 341 184` };
}

export const PICTORIALS = { yieldMoney, yieldStages, commonality, faSteps, yieldEfaPfa, yieldLaws, chamberMask };
export { yieldMoney, yieldStages, commonality, faSteps, yieldEfaPfa, yieldLaws, chamberMask };
