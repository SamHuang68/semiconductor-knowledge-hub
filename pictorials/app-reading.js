// app-reading 的段落實物示意圖繪製函式（自 pictorials.js 依章拆出，函式內容未改）；共用配色與工具在 pictorials/shared.js。
// 章節頁經 section-diagrams.js 的 loadSectionDiagrams 只載入本章這一檔。
import {
  INK,
  INK_2,
  LINE,
  TEAL,
  tools,
  GLYPHS,
  glyph,
  card,
  midY
} from './shared.js';
import { box, shape, dot, oval, line, go, wafer, foup, balls, SLATE, WARM, BLUE, VIOLET } from './scenes.js';


// 附錄 延伸閱讀：產業標準。八個標準分兩欄，每列右端是相關章節的編號牌（資料出自本段表格），編號就在標準旁邊，不必跨欄對照。
// 每欄寬 296，手機直接上下排成一張清單（4.7.0，取代原本大半空白的點陣）
function standardsMap(spec, en, kit) {
  const { L, t, breakAt, icon } = tools(spec, en, kit);
  const y0 = 12, w = 296, bw = 28;
  const rows = [['s1', 'c1', ['ch1'], 'particle'], ['s2', 'c2', ['ch1', 'ch23'], 'tower'], ['s3', 'c3', ['ch23'], 'network'], ['s4', 'c4', ['ch20'], 'drop'], ['s5', 'c5', ['ch20'], 'box'], ['s6', 'c6', ['ch18'], 'tag'], ['s7', 'c7', ['ch22'], 'shield-check'], ['s8', 'c8', ['ch22'], 'car']];
  const text = (i, x = 0, y = 0) => breakAt(x, y, L(rows[i][1]), '可用率', w - 62 - rows[i][2].length * (bw + 5), 11, INK_2, 'start');
  // 左右兩欄同一列等高
  const rh = [0, 1, 2, 3].map(k => Math.max(text(k).height, text(k + 4).height) + 34);
  let svg = '', y = y0 + 22;
  svg += [16, 328].map(x => t(x + w - 6, y0 + 12, L('related'), 11.5, TEAL, 'end', 700)).join('');
  [0, 1, 2, 3].forEach(k => {
    [k, k + 4].forEach((i, side) => {
      const [s, , chs, ic] = rows[i], x = side ? 328 : 16, h = rh[k], p = text(i), ty = y + (h - p.height - 17) / 2 + 12;
      svg += card(x, y, w, h, '#ffffff', LINE, 7) + `<rect x="${x + 7}" y="${y + h / 2 - 17}" width="34" height="34" rx="7" fill="#ccfbf1"/>` + (GLYPHS[ic] ? glyph : icon)(ic, x + 12, y + h / 2 - 12, 24, TEAL)
        + t(x + 50, +ty.toFixed(1), L(s), 12, INK, 'start', 700) + text(i, x + 50, +(ty + 16).toFixed(1)).svg;
      svg += chs.map((n, j) => { const bx = x + w - 8 - (chs.length - j) * (bw + 5) + 5; return `<rect x="${bx}" y="${y + h / 2 - 13}" width="${bw}" height="26" rx="6" fill="${TEAL}"/>` + t(bx + bw / 2, y + h / 2 + 4.6, L(n), 13, '#ffffff', 'middle', 800); }).join('');
    });
    y += rh[k] + 7;
  });
  return { svg, height: y + 5, phone: [16, 328].map(x => `${x - 1} ${y0} ${w + 2} ${y - y0 - 6}`).join(';') };
}

// 國際標準與會議：六張小圖，每張 176 × 88，不放文字
const venuePics = [
  // 晶圓、晶圓盒與自動化通訊：同一尺寸的晶圓裝得進任何廠牌的盒子，盒子接得上任何廠牌的機台，機台再接主機
  () => wafer(26, 58, 22) + go(50, 58, 60, 58, SLATE, 1.6) + foup(62, 36, 0.95) + box('steel', 60, 74, 42, 6, 1) + box('steel', 102, 28, 40, 52, 3) + box(['#ffffff', SLATE], 109, 35, 26, 17, 2) + line('M113 47l5 -6 5 4 7 -7', TEAL, 1.6) + line('M122 28V13H146', TEAL, 1.6, '3 2.4') + box('dark', 146, 4, 26, 18, 2) + box(['#ffffff', null], 149, 7, 20, 12) + line('M152 11h14M152 15h9', TEAL, 1.6) + line('M54 81H146', SLATE, 1.4),
  // 記憶體模組插進插槽；車用晶片在加熱箱裡通電考驗
  () => shape('board', 'M6 22H100V58H94V62H58V58H54V62H12V58H6Z') + [11, 22, 33, 44, 57, 68, 79, 90].map(x => box('mold', x - 2, 28, 8, 14, 1, 1)).join('') + Array.from({ length: 20 }, (_, i) => box(['#fde68a', '#92400e'], 14 + i * 4 + (i > 9 ? 2 : 0), 55, 2.2, 7, 0, 0.6)).join('') + box('dark', 2, 66, 102, 9, 2) + go(53, 6, 53, 18, TEAL, 1.8)
    + box('steel', 116, 14, 54, 61, 4) + box(['#ffedd5', WARM], 122, 20, 42, 42, 2) + [130, 143, 156].map(x => line(`M${x} 58c-3 -4 3 -6 0 -10`, WARM, 1.6)).join('') + box('board', 125, 40, 36, 3.6, 0, 1) + box('mold', 134, 30, 18, 10, 1) + dot(['#0f766e', null], 163, 69, 2.4),
  // 兩顆小晶片以標準介面相接；右邊疊起來的裸晶共用一條測試通道
  () => box('die', 6, 28, 34, 30, 2) + box('hbm', 62, 28, 34, 30, 2) + [33, 39, 45, 51].map((y, i) => (i % 2 ? go(61, y, 42, y, BLUE, 1.6) : go(41, y, 60, y, TEAL, 1.6))).join('') + balls(8, 61, 86, 14, 2.2) + box('si', 2, 64, 98, 7)
    + [0, 1, 2, 3].map(i => box('hbm', 118, 52 - i * 12, 40, 9, 1)).join('') + box('die', 112, 64, 52, 7, 1) + line('M146 68V11', VIOLET, 2) + [56, 44, 32, 20].map(y => dot(['#ffffff', VIOLET], 146, y + 0.6, 2.6, 1.4)).join('') + go(172, 67.5, 165, 67.5, VIOLET, 1.6)
];
const SCREEN = ['#ffffff', '#46566c'];
// 會議的投影幕與前排聽眾；內容畫在幕上
const talkHall = body => box(SCREEN, 8, 2, 160, 62, 2, 2) + body + [30, 58, 88, 118, 146].map(x => shape('dark', `M${x - 9} 88q0 -9 9 -9t9 9Z`) + dot('dark', x, 75, 4.6)).join('');
const talkPics = [
  // 鰭式 → 環繞閘極 → 上下互補堆疊：每一代電晶體的剖面
  () => talkHall(box('gate', 18, 20, 34, 30) + box('si', 31, 26, 8, 24) + box('ox', 16, 50, 38, 6)
    + go(56, 36, 66, 36, TEAL, 1.6) + box('gate', 70, 16, 34, 34) + [21, 31, 41].map(y => box('si', 76, y, 22, 5)).join('') + box('ox', 68, 50, 38, 6)
    + go(108, 36, 118, 36, TEAL, 1.6) + box('gate', 122, 9, 34, 41) + [13, 20].map(y => box('dopN', 128, y, 22, 4.4)).join('') + [33, 40].map(y => box('dopP', 128, y, 22, 4.4)).join('') + line('M122 28.7H156', '#ffffff', 2) + box('ox', 120, 50, 38, 6)),
  // 晶片佈局、探針測試、導線被電流沖出空洞
  () => talkHall(box('si', 17, 13, 40, 40, 1) + box('die', 21, 17, 15, 15) + box('hbm', 39, 17, 14, 8) + box('hbm', 39, 28, 14, 8) + box('poly', 21, 35, 15, 14) + box('cu', 39, 39, 14, 10)
    + box('board', 65, 12, 44, 6) + line('M75 18L82 41M99 18L92 41', SLATE, 2) + box('si', 67, 45, 40, 7) + [79, 89].map(x => box('cu', x, 42, 6, 3, 0, 0.9)).join('')
    + box('ox', 117, 13, 42, 40) + shape('cu', 'M121 26H155V38H121Z') + oval(['#ffffff', WARM], 138, 27.4, 7, 4.6, 1.4) + go(123, 33.5, 134, 33.5, WARM, 1.4)),
  // 先進封裝剖面；光罩經鏡組縮小投影到晶圓
  () => talkHall(box('hbm', 18, 31, 14, 9) + box('hbm', 18, 21, 14, 9) + box('die', 36, 25, 26, 15) + box('hbm', 66, 31, 14, 9) + box('hbm', 66, 21, 14, 9) + balls(18, 42, 62, 11, 1.6) + box('si', 16, 43.6, 66, 5) + box('board', 13, 50, 72, 5) + balls(14, 57.4, 70, 9, 2)
    + box('dark', 104, 9, 48, 4) + shape(['#dbeafe', null], 'M106 13H150L139 31H117Z') + oval('glass', 128, 31, 21, 4.4) + shape(['#dbeafe', null], 'M116 35H140L131 49H125Z') + box('res', 104, 49, 48, 3.4, 0, 1) + box('si', 104, 52.4, 48, 5) + box(['#ffffff', null], 125, 49.6, 6, 2.4))
];
// 附錄 延伸閱讀：標準聯盟規定的東西（上），與一年之中六大會議的時間和主題（下）
function standardsVenues(spec, en, kit) {
  const { L, t, para } = tools(spec, en, kit);
  const xs = [120, 320, 520], y0 = 10;
  // 圖下的名稱與說明，回傳高度
  const words = (cx, y, name, note, color = INK) => {
    const a = para(cx, y, L(name), 190, 12, color, 'middle', 700), b = para(cx, y + a.height, L(note), 186, 11);
    return { svg: a.svg + b.svg, height: a.height + b.height };
  };
  const top = [['s1', 'sn1'], ['s2', 'sn2'], ['s3', 'sn3']].map(([a, b], i) => words(xs[i], y0 + 150, a, b));
  const h1 = 146 + Math.max(...top.map(w => w.height));
  let svg = card(16, y0, 608, h1) + t(320, y0 + 24, L('bodies'), 13.5, TEAL, 'middle', 800)
    + venuePics.map((p, i) => `<g transform="translate(${xs[i] - 88} ${y0 + 40})">${p()}</g>`).join('') + top.map(w => w.svg).join('');
  // 會議：十二格是一年的十二個月，顏色對應下方三組會議
  const y1 = y0 + h1 + 14, sx = 32, cw = 48, sy = y1 + 76, tone = [VIOLET, BLUE, TEAL];
  const mid = m => sx + (m - 0.5) * cw;
  let cal = Array.from({ length: 12 }, (_, i) => `<rect x="${sx + i * cw}" y="${sy}" width="${cw}" height="18" fill="#f1f5f9" stroke="${LINE}"/>`).join('');
  cal += `<rect x="${sx + cw}" y="${sy}" width="${cw / 2}" height="18" fill="${BLUE}"/><rect x="${sx + cw * 1.5}" y="${sy}" width="${cw / 2}" height="18" fill="${TEAL}"/>`;
  cal += [[5, 2], [6, 0], [12, 0]].map(([m, k]) => `<rect x="${sx + (m - 1) * cw}" y="${sy}" width="${cw}" height="18" fill="${tone[k]}"/>`).join('');
  cal += [['feb', 2], ['may', 5], ['jun', 6], ['dec', 12]].map(([k, m]) => t(mid(m), sy - 24, L(k), 11, INK_2)).join('');
  cal += t(mid(2) - 21, sy - 8, L('isscc'), 11.5, BLUE, 'middle', 700) + t(mid(2) + 21, sy - 8, L('spie'), 11.5, TEAL, 'middle', 700) + t(mid(5), sy - 8, L('ectc'), 11.5, TEAL, 'middle', 700) + t(mid(6), sy - 8, L('vlsi'), 11.5, VIOLET, 'middle', 700) + t(mid(12), sy - 8, L('iedm'), 11.5, VIOLET, 'middle', 700);
  // 只知道季節的兩場會議畫成橫跨三個月的括線
  cal += [['spring', 'irps', 3], ['fall', 'itc', 9]].map(([s, c, m]) => {
    const a = sx + (m - 1) * cw + 4, b = a + cw * 3 - 8, g = en ? 24 : 18;
    return `<path d="M${a} ${sy + 24}v6H${b}v-6" fill="none" stroke="${BLUE}" stroke-width="2"/>` + t((a + b) / 2 - g, sy + 46, L(s), 11, INK_2) + t((a + b) / 2 + g, sy + 46, L(c), 11.5, BLUE, 'middle', 700);
  }).join('');
  const py = sy + 62, low = [['m1', 'mn1'], ['m2', 'mn2'], ['m3', 'mn3']].map(([a, b], i) => words(xs[i], py + 108, a, b, tone[i])), h2 = py - y1 + 104 + Math.max(...low.map(w => w.height));
  svg += card(16, y1, 608, h2) + t(320, y1 + 24, L('venues'), 13.5, TEAL, 'middle', 800) + cal
    + talkPics.map((p, i) => `<g transform="translate(${xs[i] - 88} ${py})">${p()}</g>`).join('') + low.map(w => w.svg).join('');
  return { svg, height: y1 + h2 + 10 };
}
// 四條研讀路線起點的小圖，每張 76 × 52，不放文字
const trackPics = [
  // 元件：三片奈米片、閘極與兩側源汲極
  () => box('ox', 2, 44, 72, 6) + box('epi', 4, 12, 16, 32) + box('epi', 56, 12, 16, 32) + box('gate', 24, 2, 28, 42) + [15, 25, 35].map(y => box('hk', 20, y - 2, 36, 7.6, 0, 0.9) + box('si', 20, y, 36, 3.6, 0, 0.8)).join(''),
  // 四大模組：曝光、蝕刻、鍍膜、研磨
  () => [[1, 1], [39, 1], [1, 27], [39, 27]].map(([x, y]) => box(['#ffffff', '#94a3b8'], x, y, 36, 24, 3, 1)).join('')
    + shape(['#dbeafe', null], 'M9 4H29L22 17H16Z') + line('M9 4L16 17M29 4L22 17', BLUE, 1.2) + box('res', 6, 17, 10, 4, 0, 0.9) + box('res', 22, 17, 10, 4, 0, 0.9)
    + shape('si', 'M44 13H53V20H61V13H70V22H44Z', 1) + go(57, 3, 57, 18, VIOLET, 1.3)
    + box('si', 6, 43, 26, 5, 0, 1) + box('ox', 6, 39, 26, 4, 0, 1) + box('nit', 6, 35, 26, 4, 0, 1) + [11, 19, 27].map(x => dot('nit', x, 31, 1.4, 0.8)).join('')
    + box('steel', 48, 31, 18, 6, 2, 1) + box('si', 50, 37, 14, 2.6, 0, 0.9) + box('steel', 43, 40, 28, 5, 1, 1),
  // 封裝：放大鏡下看見一顆凸塊裂開
  () => box('hbm', 4, 16, 14, 7) + box('hbm', 4, 8, 14, 7) + box('die', 22, 8, 26, 15) + box('hbm', 52, 16, 14, 7) + box('hbm', 52, 8, 14, 7) + balls(4, 25.4, 62, 9, 2) + box('si', 2, 28, 66, 5) + box('board', 0.8, 35, 70, 6) + balls(3, 44, 66, 8, 2.4)
    + line('M61 40L72 50', SLATE, 3.4) + dot(['#ffffff', SLATE], 52, 31, 11, 2) + dot('al', 52, 31, 6.4, 1.2) + line('M45.6 30l4 2.6 3 -3 5.6 2', WARM, 1.7),
  // 測試與智慧製造：天車送批，座上的車用晶片在受測
  () => line('M2 4H74', SLATE, 3) + box('dark', 12, 6, 12, 4, 1, 1) + foup(8, 9, 0.5) + shape('steel', 'M36 34L42 23H62L68 34H74V44H33V34Z') + dot('dark', 43, 45, 4.6) + dot('dark', 64, 45, 4.6) + box('mold', 45, 28, 14, 10, 1) + [31, 35].map(y => line(`M41 ${y}h4M59 ${y}h4`, SLATE, 1.4)).join('') + box(['#ffffff', SLATE], 3, 33, 26, 17, 2) + line('M7 46l5 -6 4 3 8 -7', TEAL, 1.6)
];
// 附錄 延伸閱讀：四條研讀路線畫成同一把章節尺上的四條路線圖；相同的橫向位置就是同一章
function studyMap(spec, en, kit) {
  const { L, t, para, breakAt } = tools(spec, en, kit);
  const cx = c => 232 + (c - 1) * 11.2, y0 = 74, rh = 92;
  const rows = [
    [TEAL, [[2, 2, 'a1'], [11, 12, 'a2'], [14, 14, 'a3'], [16, 16, 'a4']]],
    [BLUE, [[1, 1, 'b1'], [4, 9, 'b2'], [15, 15, 'b3'], [17, 17, 'b4']]],
    [VIOLET, [[8, 8, 'c1'], [10, 10, 'c2'], [20, 22, 'c3'], [16, 16, 'c4']]],
    [SLATE, [[13, 13, 'd1'], [18, 19, 'd2'], [22, 24, 'd3']]]
  ];
  let svg = card(16, 10, 196, 36, '#f0fdfa', TEAL, 18) + t(114, 32.5, L('root'), 13, INK, 'middle', 700) + t((cx(1) + cx(24)) / 2, 33, L('axis'), 12, INK_2, 'middle', 700);
  // 章節尺：每一章一格，往下延伸成淡色格線
  svg += `<path d="M${cx(1)} 54H${cx(24)}" stroke="${INK_2}" stroke-width="1.4"/>` + Array.from({ length: 24 }, (_, i) => `<path d="M${cx(i + 1).toFixed(1)} 50v8" stroke="${INK_2}"/><path d="M${cx(i + 1).toFixed(1)} 62V${y0 + rh * 4 - 12}" stroke="#e8edf3"/>`).join('');
  rows.forEach(([color, stops], r) => {
    const top = y0 + r * rh, y = top + 42, name = ty => breakAt(104, ty, L(`t${r + 1}`), r === 1 ? '與線上' : [], 108, 12, INK, 'start', 700), title = name(0), leaf = para(0, 0, L(`l${r + 1}`), 108, 11, INK, 'middle', 600);
    svg += (r ? `<path d="M16 ${top - 4}H624" stroke="${LINE}"/>` : '') + `<g transform="translate(18 ${top + 14})">${trackPics[r]()}</g>` + name(midY(y, title.height, 12)).svg;
    const back = r === 2 ? 28 : 0; // 第三條路線最後折回較前面的一章，回頭段畫在下方
    stops.forEach(([a, b, k], i) => {
      const last = back && i === 3, yy = y + (last ? back : 0);
      if (i) {
        const p = stops[i - 1][1];
        if (last) svg += `<path d="M${cx(p)} ${y}h14q10 0 10 10v${back - 20}q0 10 -10 10H${cx(a) + 14}" fill="none" stroke="${color}" stroke-width="3.4"/><path d="M${cx(a) + 8} ${yy}l9 -5.4v10.8z" fill="${color}"/>`;
        else svg += `<path d="M${cx(p)} ${y}H${cx(a) - 9}" stroke="${color}" stroke-width="3.4"/>` + (cx(a) - cx(p) > 30 ? `<path d="M${cx(a) - 6} ${y}l-9 -5.4v10.8z" fill="${color}"/>` : '');
      }
    });
    stops.forEach(([a, b, k], i) => {
      const yy = y + (back && i === 3 ? back : 0);
      svg += `<rect x="${(cx(a) - 6).toFixed(1)}" y="${yy - 6}" width="${(cx(b) - cx(a) + 12).toFixed(1)}" height="12" rx="6" fill="#ffffff" stroke="${color}" stroke-width="2.6"/>`;
      const lx = back && i === 3 ? cx(a) - 18 : (cx(a) + cx(b)) / 2, ly = back && i === 3 ? yy + 4.5 : yy - 13;
      const w = L(k).length * 6.6 + 4;
      svg += `<rect x="${(lx - w / 2).toFixed(1)}" y="${ly - 11}" width="${w.toFixed(1)}" height="14" fill="#ffffff"/>` + t(lx, ly, L(k), 12, INK, 'middle', 700);
    });
    svg += card(506, y - leaf.height / 2 - 9, 118, leaf.height + 18, '#ffffff', color, 6) + para(565, midY(y, leaf.height, 11), L(`l${r + 1}`), 108, 11, INK, 'middle', 600).svg;
  });
  return { svg, height: y0 + rh * 4 - 4 };
}

export const PICTORIALS = { standardsVenues, studyMap, standardsMap };
export { standardsVenues, studyMap, standardsMap };
