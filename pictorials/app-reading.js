// app-reading 的段落實物示意圖繪製函式（自 pictorials.js 依章拆出，函式內容未改）；共用配色與工具在 pictorials/shared.js。
// 章節頁經 section-diagrams.js 的 loadSectionDiagrams 只載入本章這一檔。
import {
  INK,
  INK_2,
  LINE,
  TEAL,
  LIGHT,
  tools,
  GLYPHS,
  glyph
} from './shared.js';


// 附錄 延伸閱讀：產業標準。八個標準各掛在哪幾章（點陣對照：橫向是相關章節，資料出自本段表格）。同一列有兩章時只畫兩顆實心點，不畫連線
function standardsMap(spec, en, kit) {
  const { L, t, para, icon } = tools(spec, en, kit);
  const y0 = 12, cols = [['ch1', 1], ['ch18', 18], ['ch20', 20], ['ch22', 22], ['ch23', 23]], cx0 = 420, cs = 46;
  const rows = [['s1', 'c1', [1], 'particle'], ['s2', 'c2', [1, 23], 'tower'], ['s3', 'c3', [23], 'network'], ['s4', 'c4', [20], 'drop'], ['s5', 'c5', [20], 'box'], ['s6', 'c6', [18], 'tag'], ['s7', 'c7', [22], 'shield-check'], ['s8', 'c8', [22], 'car']];
  let svg = t(cx0 + 2 * cs, y0 + 14, L('related'), 11, INK, 'middle', 700) + cols.map(([k], i) => t(cx0 + i * cs, y0 + 34, L(k), 11, TEAL, 'middle', 800)).join('');
  let y = y0 + 46;
  rows.forEach(([s, c, chs, ic], i) => {
    const p = para(52, y + 32, L(c), 330, 10, INK_2, 'start'), rh = Math.max(40, 24 + p.height + 4);
    if (i % 2 === 0) svg += `<rect x="16" y="${y}" width="608" height="${rh}" fill="${LIGHT}"/>`;
    svg += (GLYPHS[ic] ? glyph : icon)(ic, 22, y + 8, 22, TEAL) + t(52, y + 18, L(s), 11, INK, 'start', 700) + p.svg;
    svg += cols.map(([, n], j) => `<circle cx="${cx0 + j * cs}" cy="${y + rh / 2}" r="${chs.includes(n) ? 7 : 2}" fill="${chs.includes(n) ? TEAL : LINE}"/>`).join('');
    y += rh;
  });
  return { svg, height: y + 10 };
}

export const PICTORIALS = { standardsMap };
export { standardsMap };
