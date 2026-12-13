// ch12 的段落實物示意圖繪製函式（自 pictorials.js 依章拆出，函式內容未改）；共用配色與工具在 pictorials/shared.js。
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
  AMBER_L,
  RED,
  SI,
  LIGHT,
  tools,
  hatched,
  SI_CH,
  METAL_GATE,
  OXIDE,
  OXIDE_LINE,
  HIGHK,
  HIGHK_LINE,
  POLY,
  POLY_LINE,
  EPI,
  EPI_LINE,
  NITRIDE,
  NITRIDE_LINE,
  DOPED_N,
  DOPED_N_LINE,
  card,
  textW,
  thinArrow,
  hatchFill
} from './shared.js';


// ch12 平面電晶體的極限：以 NMOS 示意；路徑一的電子在通道下方較深處由源極移向汲極，「即使閘極關閉」與水龍頭只放在這條旁邊；
// 路徑二的電子由通道往閘極穿過絕緣層，絕緣層不畫破洞（技術審查修正）
function planarLeak(spec, en, kit) {
  const { L, t, para, arrow, lead, mark } = tools(spec, en, kit);
  const above = para(200, 20, L('fromAbove'), 330, 11.5, INK, 'middle', 700);
  let svg = above.svg;
  const g = 20 + above.height + 24;
  svg += arrow(200, g - 18, 200, g + 2, TEAL, 2);
  // 剖面：閘極、薄絕緣層、通道、靠得很近的源極與汲極
  const gy = g + 6, iy = gy + 30, sy = iy + 4;
  svg += `<rect x="40" y="${sy}" width="320" height="110" fill="${SI_CH}" stroke="${INK_2}"/>`
    + `<rect x="70" y="${sy}" width="84" height="32" rx="4" fill="${DOPED_N}" stroke="${DOPED_N_LINE}"/><rect x="246" y="${sy}" width="84" height="32" rx="4" fill="${DOPED_N}" stroke="${DOPED_N_LINE}"/>`
    + `<rect x="150" y="${iy}" width="100" height="4" fill="${OXIDE}" stroke="${OXIDE_LINE}" stroke-width=".8"/><rect x="150" y="${gy}" width="100" height="30" rx="2" fill="${METAL_GATE}" stroke="${INK}"/>`;
  // 閘極字樣放左半，右半留給往上穿的電子
  svg += t(178, gy + 19, L('gate'), 11.5, INK, 'middle', 600) + t(112, sy + 21, L('source'), 11, DOPED_N_LINE, 'middle', 600) + t(288, sy + 21, L('drain'), 11, DOPED_N_LINE, 'middle', 600) + `<rect x="154" y="${sy}" width="92" height="3" fill="${BLUE_L}" fill-opacity=".7"/>` + t(184, sy + 12, L('channel'), 10, INK_2);
  svg += lead(250, iy + 2, 270, iy - 14) + t(274, iy - 12, L('insulator'), 10.5, TEAL, 'start', 600);
  // 路徑一：通道下方較深處，電子由源極移到汲極
  const p1 = [[154, sy + 30], [176, sy + 56], [200, sy + 64], [224, sy + 56], [246, sy + 30]];
  svg += `<path d="M154 ${sy + 30} Q200 ${sy + 86} 246 ${sy + 30}" fill="none" stroke="${RED}" stroke-width="1.3" stroke-dasharray="4 3"/>` + p1.slice(1, 4).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2" fill="${BLUE}"/>`).join('')
    + `<path d="M246 ${sy + 30} l-1 9 l-6 -6 z" fill="${RED}"/>` + mark(200, sy + 90, 'A');
  // 路徑二：電子由通道往上穿過閘極絕緣層
  svg += [214, 228, 242].map((x, i) => `<circle cx="${x}" cy="${iy - 8 - i * 3}" r="3" fill="${BLUE}"/>` + arrow(x, iy + 10, x, iy - 2, BLUE, 1)).join('') + mark(258, gy - 4, 'B');
  // 右欄說明：A 在深處偷溜（閘極關閉也一樣），B 穿過變薄的絕緣層
  const close = para(384, gy + 4, L('tooClose'), 236, 10.5, INK_2, 'start');
  const sneak = para(384, gy + 6 + close.height, L('sneak'), 236, 11, RED, 'start', 700);
  const off = para(410, gy + 10 + close.height + sneak.height, L('faucet'), 210, 10.5, INK_2, 'start');
  const fy = gy + 10 + close.height + sneak.height;
  // 關不緊的水龍頭
  // 關不緊的水龍頭：橫管、往下的出水口、上方把手，下面兩滴水（審查意見：原本看起來像問號）
  const faucet = `<rect x="380" y="${fy - 6}" width="16" height="5" rx="1" fill="#cbd5e1" stroke="${INK_2}"/><rect x="391" y="${fy - 1}" width="5" height="6" fill="#cbd5e1" stroke="${INK_2}"/><path d="M384 ${fy - 6} v-4 M380 ${fy - 10} h8" stroke="${INK_2}" stroke-width="1.6"/>`
    + `<path d="M393.5 ${fy + 8} c-2 3 -2 5 0 5 s2 -2 0 -5 M393.5 ${fy + 16} c-2 3 -2 5 0 5 s2 -2 0 -5" fill="${BLUE_L}" stroke="${BLUE}"/>`;
  svg += mark(380 - 14, gy, 'A') + close.svg + sneak.svg + faucet + off.svg;
  let ry = fy + off.height + 18;
  const thin = para(384, ry, L('thinner'), 236, 10.5, INK_2, 'start');
  const tunnel = para(384, ry + thin.height, L('tunnel'), 236, 11, BLUE, 'start', 700);
  svg += mark(366, ry - 4, 'B') + thin.svg + tunnel.svg;
  ry += thin.height + tunnel.height;
  // 下方：兩條解法
  const by = Math.max(sy + 110, ry) + 30;
  svg += t(320, by, L('twoPaths'), 12, INK, 'middle', 700);
  [[200, 'materials'], [440, 'structure']].forEach(([x, key]) => {
    svg += arrow(320, by + 8, x, by + 22, TEAL, 1.4) + `<rect x="${x - 80}" y="${by + 24}" width="160" height="30" rx="15" fill="${TEAL_XL}" stroke="${TEAL}"/>` + t(x, by + 44, L(key), 12, TEAL, 'middle', 700);
  });
  return { svg, height: by + 62 };
}

// ch12 GAA 六步：A、C、D 沿通道方向剖面，B、E、F 垂直通道方向截面；疊層由下而上：基板、矽鍺、矽、矽鍺、矽、矽鍺、矽；
// D 的疊層只留在假閘極與側壁間隔物下方，矽鍺兩端內凹、內側間隔物填在側壁間隔物正下方（技術審查修正）
function gaaFlow(spec, en, kit) {
  const { L, t, para, arrow, mark } = tools(spec, en, kit);
  const w = 192, xs = [16, 224, 432];
  const steps = ['epi', 'fin', 'dummy', 'inner', 'release', 'fill'];
  const titleH = Math.max(...steps.map(k => para(0, 0, L(k), w - 28, 11.5, INK, 'middle', 700).height));
  const layer = (x, y, wd, i) => i % 2 ? `<rect x="${x}" y="${y}" width="${wd}" height="8" fill="${SI_CH}" stroke="${INK_2}" stroke-width=".8"/>` : `<rect x="${x}" y="${y}" width="${wd}" height="8" fill="${EPI}" stroke="${EPI_LINE}" stroke-width=".8"/>`;
  const stack = (x, base, wd) => Array.from({ length: 6 }, (_, i) => layer(x, base - (i + 1) * 8, wd, i)).join('');
  const sub = (x, y, wd = 160) => `<rect x="${x}" y="${y}" width="${wd}" height="16" fill="${SI}" stroke="${INK_2}"/>`;
  // 剖面方向小圖示：俯視的鰭，紅線是剖切位置（沿著鰭或橫切）
  const view = (x, y, along) => `<rect x="${x}" y="${y + 4}" width="26" height="8" rx="2" fill="#ffffff" stroke="${MUTED}"/>` + (along ? `<path d="M${x - 2} ${y + 8} h30" stroke="${RED}" stroke-width="1.4"/>` : `<path d="M${x + 13} ${y} v16" stroke="${RED}" stroke-width="1.4"/>`);
  const art = [
    (x, d) => sub(x + 16, d + 64) + stack(x + 16, d + 64, 160),
    // 垂直通道方向只畫一條鰭，寬度與 E、F 格的矽片相同（審查意見）
    (x, d) => sub(x + 16, d + 64) + stack(x + 66, d + 64, 60),
    (x, d) => sub(x + 16, d + 64) + stack(x + 16, d + 64, 160) + hatched(x + 76, d + 2, 40, 14, '#f1f5f9', INK_2),
    (x, d) => {
      let o = sub(x + 16, d + 64);
      for (let i = 0; i < 6; i++) {
        const y = d + 64 - (i + 1) * 8;
        o += i % 2 ? layer(x + 70, y, 52, i) : layer(x + 76, y, 40, i) + `<rect x="${x + 70}" y="${y}" width="6" height="8" fill="${NITRIDE}" stroke="${NITRIDE_LINE}" stroke-width=".7"/><rect x="${x + 116}" y="${y}" width="6" height="8" fill="${NITRIDE}" stroke="${NITRIDE_LINE}" stroke-width=".7"/>`;
      }
      return o + hatched(x + 76, d + 2, 40, 14, '#f1f5f9', INK_2) + `<rect x="${x + 70}" y="${d + 2}" width="6" height="14" fill="${NITRIDE}" stroke="${NITRIDE_LINE}" stroke-width=".7"/><rect x="${x + 116}" y="${d + 2}" width="6" height="14" fill="${NITRIDE}" stroke="${NITRIDE_LINE}" stroke-width=".7"/>`;
    },
    // 矽鍺挖掉，三片矽上下排開、互不接觸（兩端錨在紙面外）
    // 最底層的矽鍺也挖掉，最下面一片矽和基板之間同樣留出空隙（審查意見：原本像坐在基座上）
    (x, d) => sub(x + 16, d + 64) + [d + 48, d + 32, d + 16].map(y => `<rect x="${x + 66}" y="${y}" width="60" height="8" fill="${SI_CH}" stroke="${INK_2}"/>`).join(''),
    // 絕緣層細線環繞每一片矽，金屬填滿片與片之間
    // 金屬與基板之間也有一層絕緣層，閘極不直接碰到基板（審查意見）
    (x, d) => sub(x + 16, d + 64) + `<rect x="${x + 54}" y="${d + 6}" width="84" height="56" rx="3" fill="${METAL_GATE}"/><rect x="${x + 52}" y="${d + 61}" width="88" height="3" fill="${OXIDE}" stroke="${OXIDE_LINE}" stroke-width=".6"/>`
      + [d + 48, d + 32, d + 16].map(y => `<rect x="${x + 64}" y="${y - 2}" width="64" height="12" rx="2" fill="none" stroke="${HIGHK}" stroke-width="2"/><rect x="${x + 66}" y="${y}" width="60" height="8" fill="${SI_CH}" stroke="${INK_2}"/>`).join('')
  ];
  const along = [true, false, true, true, false, false];
  const notes = { release: [['critical', 11, RED, 700], ['selective', 10.5, INK_2, 400], ['suspended', 10.5, INK_2, 400]], fill: [['ald', 11, TEAL, 700], ['insulatorMetal', 10.5, INK_2, 400]] };
  const noteH = Math.max(...Object.values(notes).map(rows => rows.reduce((h, [k, s, c, wt]) => h + para(0, 0, L(k), w - 20, s, c, 'middle', wt).height, 0)));
  const rowH = 20 + titleH + 92;
  let svg = '';
  steps.forEach((key, i) => {
    const row = Math.floor(i / 3), x = xs[i % 3];
    const y = 12 + row * (rowH + 20);
    const h = rowH + (row ? noteH : 0);
    svg += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#ffffff" stroke="${LINE}"/>` + mark(x + 2, y + 2, 'ABCDEF'[i]) + view(x + w - 36, y + 6, along[i]);
    svg += para(x + w / 2 - 12, y + 20, L(key), w - 64, 11.5, INK, 'middle', 700).svg;
    const d = y + 20 + titleH + 2;
    svg += art[i](x, d);
    if (notes[key]) {
      let ny = d + 96;
      notes[key].forEach(([k, s, c, wt]) => { const p = para(x + w / 2, ny, L(k), w - 20, s, c, 'middle', wt); svg += p.svg; ny += p.height; });
    }
    if (i % 3 < 2) svg += arrow(x + w + 1, y + 20 + titleH + 40, x + w + 15, y + 20 + titleH + 40);
  });
  // C 到 D 換行；D 與 E 之間省略源汲極磊晶與移除假閘極，只放一個「⋯」
  svg += `<path d="M${xs[2] + w / 2} ${12 + rowH} V${12 + rowH + 10} H${xs[0] + w / 2} V${12 + rowH + 18}" fill="none" stroke="${TEAL}" stroke-width="1.5"/><path d="M${xs[0] + w / 2} ${12 + rowH + 20} l-4 -6 h8 z" fill="${TEAL}"/>`;
  svg += t(xs[1] - 8, 12 + rowH + 20 + 20 + titleH + 34, '⋯', 16, TEAL, 'middle', 700);
  // 圖例
  const ly = 12 + rowH + 20 + rowH + noteH + 24;
  const chips = [['si', SI_CH, INK_2], ['sige', EPI, EPI_LINE], ['dummyGate', '#f1f5f9', INK_2], ['innerSpacer', NITRIDE, NITRIDE_LINE]];
  // 假閘極的圖例方塊也用斜線，與圖中一致
  chips.forEach(([k, f, s], i) => { const x = 16 + i * 152; svg += (k === 'dummyGate' ? hatched(x, ly - 10, 12, 12, f, s) : `<rect x="${x}" y="${ly - 10}" width="12" height="12" fill="${f}" stroke="${s}"/>`) + t(x + 18, ly, L(k), 10.5, INK_2, 'start'); });
  return { svg, height: ly + 12 };
}

// ch12 背面供電：上排是正面供電與背面供電的成品方向（承載晶圓在最上面）；下排是四步，方向與上排右格相反。
// 左格電源線與訊號線一樣細、擠在同幾層；右格背面電源導線明顯較寬，經磨薄的矽以短垂直連接接到電晶體層（技術審查修正）
function backsidePower(spec, en, kit) {
  const { L, t, para, arrow, lead } = tools(spec, en, kit);
  const PWR = '#dc2626', SIG = '#2563eb';
  const line = (x, y, wd, c) => `<rect x="${x}" y="${y}" width="${wd}" height="4" rx="1" fill="${c}"/>`;
  const transistors = (x, y, wd) => `<rect x="${x}" y="${y}" width="${wd}" height="10" fill="${TEAL_XL}" stroke="${TEAL}"/>` + Array.from({ length: Math.floor(wd / 18) }, (_, i) => `<rect x="${x + 6 + i * 18}" y="${y + 2}" width="8" height="6" fill="${AMBER_L}" stroke="${AMBER}" stroke-width=".6"/>`).join('');
  let svg = '';
  // 上左：傳統，電源線（紅）與訊號線（藍）一樣細，擠在正面同幾層
  const a = 16, top = 34;
  svg += t(a + 148, 20, L('traditional'), 12, INK, 'middle', 700);
  svg += `<rect x="${a + 20}" y="${top}" width="196" height="56" fill="${LIGHT}" stroke="${LINE}"/>`;
  for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) svg += line(a + 26 + i * 21 + (r % 2) * 6, top + 6 + r * 13, 12, (i + r) % 3 === 0 ? PWR : SIG);
  svg += transistors(a + 20, top + 56, 196) + `<rect x="${a + 20}" y="${top + 66}" width="196" height="40" fill="${SI}" stroke="${INK_2}"/>`;
  // 電壓下降標在電源線（紅線）旁（審查意見：原本壓在藍色訊號線上）
  svg += `<path d="M${a + 40} ${top - 4} l4 5 h-3 l4 6" fill="none" stroke="${PWR}" stroke-width="1.6"/>` + lead(a + 46, top + 2, a + 230, top + 30) + t(a + 234, top + 34, L('drop'), 10.5, PWR, 'start', 600);
  svg += t(a + 234, top + 16, L('congested'), 10.5, INK, 'start', 700) + t(a + 234, top + 64, L('transistors'), 10, TEAL, 'start');
  svg += t(a + 10, top + 8, L('front'), 9.5, MUTED, 'end') + t(a + 10, top + 104, L('back'), 9.5, MUTED, 'end');
  // 上右：背面供電成品，承載晶圓在最上面、正面只剩訊號線、背面是較寬的電源導線
  const b = 328;
  svg += t(b + 148, 20, L('bspdn'), 12, INK, 'middle', 700);
  svg += `<rect x="${b + 20}" y="${top - 6}" width="196" height="16" fill="#cbd5e1" stroke="${INK_2}"/>` + `<rect x="${b + 20}" y="${top + 10}" width="196" height="42" fill="${LIGHT}" stroke="${LINE}"/>`;
  for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) svg += line(b + 30 + i * 32 + (r % 2) * 10, top + 16 + r * 12, 12, SIG);
  svg += transistors(b + 20, top + 52, 196) + `<rect x="${b + 20}" y="${top + 62}" width="196" height="6" fill="${SI}" stroke="${INK_2}"/>`
    + [44, 98, 152, 206].map(dx => `<rect x="${b + dx - 2}" y="${top + 62}" width="4" height="8" fill="${PWR}"/>`).join('')
    + `<rect x="${b + 20}" y="${top + 68}" width="196" height="26" fill="#fef2f2" stroke="${LINE}"/>` + [26, 78, 130, 178].map(dx => `<rect x="${b + dx}" y="${top + 70}" width="36" height="10" rx="1" fill="${PWR}"/>`).join('');
  svg += lead(b + 216, top + 2, b + 226, top + 2) + t(b + 230, top + 6, L('carrier'), 10, INK_2, 'start')
    + lead(b + 216, top + 65, b + 226, top + 60) + t(b + 230, top + 58, L('thin'), 10, INK_2, 'start')
    + lead(b + 216, top + 80, b + 226, top + 84) + t(b + 230, top + 88, L('wiring'), 10, PWR, 'start', 600);
  svg += t(b + 10, top + 20, L('front'), 9.5, MUTED, 'end') + t(b + 10, top + 90, L('back'), 9.5, MUTED, 'end');
  const res = para(b + 148, top + 122, en ? `${L('leavesFront')} and ${L('stable')}` : `${L('leavesFront')}，${L('stable')}`, 280, 10.5, TEAL, 'middle', 600);
  svg += res.svg;
  // 圖例
  const ky = top + 122;
  svg += line(a + 40, ky - 6, 16, SIG) + t(a + 62, ky, L('signal'), 10.5, INK_2, 'start') + line(a + 140, ky - 6, 16, PWR) + t(a + 162, ky, L('power'), 10.5, INK_2, 'start');
  // 下排四步
  let y = Math.max(ky + 8, top + 122 + res.height) + 22;
  svg += `<path d="M16 ${y - 10} H624" stroke="${LINE}"/>`;
  const w = 140, gap = (608 - 4 * w) / 3;
  const wafer = (x, y0, flipped, thin, wired) => {
    // 由上往下的層：未翻面時 正面導線、電晶體、矽；翻面後 矽、電晶體、正面導線、承載晶圓
    // 晶圓靠右畫，左邊留給「正面」「背面」小標，不跑出格外
    let o = '';
    const si = thin ? 6 : 34, ox = x + 30, ww = 96;
    const metal = yy => `<rect x="${ox}" y="${yy}" width="${ww}" height="18" fill="${LIGHT}" stroke="${LINE}"/>` + [0, 1].map(r => Array.from({ length: 5 }, (_, i) => line(ox + 5 + i * 18 + r * 5, yy + 4 + r * 7, 9, SIG)).join('')).join('');
    if (!flipped) {
      o += `<rect x="${ox}" y="${y0}" width="${ww}" height="14" fill="#cbd5e1" stroke="${INK_2}"/>` + arrow(ox + 48, y0 + 16, ox + 48, y0 + 24, INK_2, 1.2);
      o += metal(y0 + 28) + transistors(ox, y0 + 46, ww) + `<rect x="${ox}" y="${y0 + 56}" width="${ww}" height="34" fill="${SI}" stroke="${INK_2}"/>`;
      return { svg: o, faces: [y0 + 40, y0 + 76] };
    }
    let yy = y0 + (thin ? 28 : 0);
    // ④ 背面電源導線經磨薄的矽以短垂直連接接到電晶體層，與上排右格一致
    if (wired) o += `<rect x="${ox}" y="${yy - 10}" width="${ww}" height="10" fill="#fef2f2" stroke="${LINE}"/>` + [10, 38, 66].map(dx => `<rect x="${ox + dx}" y="${yy - 8}" width="20" height="6" rx="1" fill="${PWR}"/><rect x="${ox + dx + 8}" y="${yy - 2}" width="4" height="${si + 2}" fill="${PWR}"/>`).join('');
    o += `<rect x="${ox}" y="${yy}" width="${ww}" height="${si}" fill="${SI}" stroke="${INK_2}"/>`;
    yy += si;
    o += transistors(ox, yy, ww) + metal(yy + 10) + `<rect x="${ox}" y="${yy + 28}" width="${ww}" height="14" fill="#cbd5e1" stroke="${INK_2}"/>`;
    return { svg: o, faces: [yy + 22, y0 + (thin ? 28 : 0) + (thin ? 6 : 14)] };
  };
  const stepKeys = ['bonded', 'flipped', 'thinned', 'built'];
  const texts = stepKeys.map(k => para(0, 0, L(k), w - 14, 10.5, INK, 'middle', 600).height);
  const ph = 112 + Math.max(...texts) + 10;
  stepKeys.forEach((k, i) => {
    const x = 16 + i * (w + gap);
    svg += `<rect x="${x}" y="${y}" width="${w}" height="${ph}" rx="8" fill="#ffffff" stroke="${LINE}"/>`;
    const wf = wafer(x, y + 12, i > 0, i > 1, i > 2);
    svg += wf.svg;
    // 正面、背面的小標
    svg += t(x + 5, wf.faces[0] + 3, L('front'), 9, MUTED, 'start') + t(x + 5, wf.faces[1] + 3, L('back'), 9, MUTED, 'start');
    // 翻面圖示放在晶圓下方的空白處，不壓到矽
    if (i === 1) svg += `<path d="M${x + 128} ${y + 100} a7 7 0 1 1 -3 -6" fill="none" stroke="${TEAL}" stroke-width="1.4"/><path d="M${x + 125} ${y + 94} l5 -1 l-1 5 z" fill="${TEAL}"/>`;
    if (i === 2) svg += `<circle cx="${x + 78}" cy="${y + 26}" r="12" fill="#e2e8f0" stroke="${INK_2}" stroke-width="1.4"/><path d="M${x + 66} ${y + 26} h24" stroke="${INK_2}"/>` + arrow(x + 78, y + 36, x + 78, y + 40, INK_2, 1.2);
    svg += para(x + w / 2, y + 116, L(k), w - 14, 10.5, INK, 'middle', 600).svg;
    if (i < 3) svg += arrow(x + w + 1, y + 60, x + w + gap - 1, y + 60);
  });
  return { svg, height: Math.ceil(y + ph + 8) };
}

// ch12 換材料：取代兩欄方框圖，舊圖文字改用正文原句。左格應變矽：通則「讓電子和電洞跑得更快」放在上方，
// 不貼在 PMOS 例子旁（矽鍺擠壓主要加快電洞）；例子是 PMOS 源汲極挖凹長入矽鍺、水平箭頭擠向通道，放大框接到閘極下方的通道矽。
// 右格 HKMG：多晶矽閘極在薄絕緣層上、幾顆電子穿過；金屬閘極在較厚的高介電常數絕緣層上，只剩一顆（技術審查修正）
function strainHkmg(spec, en, kit) {
  const { L, t, para, arrow, lead } = tools(spec, en, kit);
  const lx = 16, lw = 300, rx = 324, rw = 300;
  let svg = '';
  // 左格
  const s1 = para(lx + 16, 54, L('stretch'), lw - 32, 10.5, INK_2, 'start');
  const s2 = para(lx + 16, 56 + s1.height, L('faster'), lw - 32, 11, TEAL, 'start', 700);
  let y = 56 + s1.height + s2.height + 10;
  const eg = t(lx + 16, y, en ? `${L('eg')}: ${L('pmos')}` : `${L('eg')}：${L('pmos')}`, 11, INK, 'start', 700);
  const sd = para(lx + 36, y + 17, L('sdSige'), lw - 52, 10.5, INK_2, 'start');
  svg += t(lx + 16, 34, L('strained'), 13, INK, 'start', 800) + s1.svg + s2.svg + `<path d="M${lx + 16} ${y - 15} H${lx + lw - 16}" stroke="${LINE}"/>` + eg
    + `<rect x="${lx + 16}" y="${y + 7}" width="12" height="12" fill="${EPI}" stroke="${EPI_LINE}"/>` + sd.svg;
  const sy = y + 17 + sd.height + 40;
  // PMOS 剖面：矽、閘極絕緣層、閘極、側壁；源汲極挖凹後長入矽鍺，內側尖端指向通道
  svg += `<rect x="32" y="${sy}" width="180" height="58" fill="${SI_CH}" stroke="${INK_2}"/>`
    + `<path d="M40 ${sy} H92 L100 ${sy + 12} L92 ${sy + 26} H40 Z M204 ${sy} H152 L144 ${sy + 12} L152 ${sy + 26} H204 Z" fill="${EPI}" stroke="${EPI_LINE}"/>`
    + `<rect x="100" y="${sy - 2}" width="44" height="2" fill="${OXIDE}" stroke="${OXIDE_LINE}" stroke-width=".6"/>`
    + `<rect x="100" y="${sy - 30}" width="44" height="28" fill="${METAL_GATE}" stroke="${INK}"/>` + t(122, sy - 12, L('gate'), 10.5, INK, 'middle', 700)
    + [92, 144].map(x => `<rect x="${x}" y="${sy - 30}" width="8" height="30" fill="${NITRIDE}" stroke="${NITRIDE_LINE}" stroke-width=".7"/>`).join('')
    + arrow(98, sy + 14, 112, sy + 14, RED, 1.6) + arrow(146, sy + 14, 132, sy + 14, RED, 1.6)
    + t(122, sy + 46, L('squeeze'), 11, RED, 'middle', 700);
  // 放大框：從閘極下方的通道拉到右邊，上面是原本的晶格，下面是被左右擠壓、水平間距變小的晶格
  const zx = 228, zw = 74, zt = sy - 36, zb = sy + 62;
  svg += `<rect x="108" y="${sy + 1}" width="28" height="8" fill="none" stroke="${INK}" stroke-dasharray="2 1.5"/>`
    + `<path d="M136 ${sy + 1} L${zx} ${zt} M136 ${sy + 9} L${zx} ${zb}" stroke="${MUTED}" stroke-dasharray="3 2"/>`
    + card(zx, zt, zw, zb - zt, '#ffffff', INK_2, 4);
  const grid = (cx, top, dx) => {
    let o = '';
    for (let r = 0; r < 3; r++) o += `<path d="M${cx - 2 * dx} ${top + r * 9} H${cx + 2 * dx}" stroke="${LINE}"/>`;
    for (let c = -2; c <= 2; c++) o += `<path d="M${cx + c * dx} ${top} V${top + 18}" stroke="${LINE}"/>` + [0, 1, 2].map(r => `<circle cx="${cx + c * dx}" cy="${top + r * 9}" r="2.2" fill="${INK_2}"/>`).join('');
    return o;
  };
  const zc = zx + zw / 2;
  svg += grid(zc, zt + 12, 12) + thinArrow(zc, zt + 36, zc, zt + 48, RED, 1.3) + grid(zc, zt + 54, 8)
    + thinArrow(zx + 6, zt + 63, zx + 14, zt + 63, RED, 1.2) + thinArrow(zx + zw - 6, zt + 63, zx + zw - 14, zt + 63, RED, 1.2)
    + t(zc, zb - 8, L('lattice'), 10.5, INK_2, 'middle', 700);
  const leftBottom = zb + 12;
  // 右格
  const h1 = para(rx + 16, 54, L('highkUse'), rw - 32, 10.5, INK_2, 'start');
  const HK = HIGHK;
  const gy = 58 + h1.height + 14;
  const ax = rx + 66, bx = rx + 234, sw = 70, base = gy + 44;
  svg += t(rx + 16, 34, L('hkmg'), 13, INK, 'start', 800) + h1.svg;
  // 兩個閘極堆疊，矽的上緣對齊
  svg += `<rect x="${ax - sw / 2}" y="${base}" width="${sw}" height="24" fill="${SI_CH}" stroke="${INK_2}"/><rect x="${bx - sw / 2}" y="${base}" width="${sw}" height="24" fill="${SI_CH}" stroke="${INK_2}"/>`
    + `<rect x="${ax - sw / 2}" y="${base - 3}" width="${sw}" height="3" fill="${OXIDE}" stroke="${OXIDE_LINE}" stroke-width=".6"/>`
    + `<rect x="${ax - sw / 2}" y="${base - 37}" width="${sw}" height="34" fill="${POLY}" stroke="${POLY_LINE}"/>` + t(ax, base - 16, L('poly'), 10, INK, 'middle', 700)
    + `<rect x="${bx - sw / 2}" y="${base - 10}" width="${sw}" height="10" fill="${HK}" stroke="${HIGHK_LINE}" stroke-width=".8"/>`
    + `<rect x="${bx - sw / 2}" y="${base - 44}" width="${sw}" height="34" fill="${METAL_GATE}" stroke="${INK}"/>` + t(bx, base - 23, L('metal'), 10.5, '#ffffff', 'middle', 700)
    + arrow(ax + sw / 2 + 6, gy + 14, bx - sw / 2 - 6, gy + 14, TEAL, 1.6);
  // 電子：左邊幾顆穿過薄絕緣層，右邊只剩一顆
  svg += [-20, 0, 20].map(dx => thinArrow(ax + dx, base + 18, ax + dx, base - 6, BLUE, 1) + `<circle cx="${ax + dx}" cy="${base - 10}" r="3" fill="${BLUE}"/>`).join('')
    + thinArrow(bx + 20, base + 18, bx + 20, base + 2, BLUE, 1) + `<circle cx="${bx + 20}" cy="${base - 5}" r="3" fill="${BLUE}"/>`
    + t(ax + sw / 2 + 8, base + 16, L('leak'), 10.5, RED, 'start', 700);
  // 兩種絕緣層各自標名，色塊對應
  const chip = (cx, key, fill) => { const w = textW(L(key), 10.5); return `<rect x="${cx - w / 2 - 9}" y="${base + 34}" width="7" height="7" fill="${fill}" stroke="${TEAL}"/>` + t(cx + 5, base + 41, L(key), 10.5, TEAL, 'middle', 700); };
  svg += chip(ax, 'insul', OXIDE) + chip(bx, 'highk', HK);
  const both = para(rx + rw / 2, base + 64, en ? `${L('thicker')}, ${L('same')}` : `${L('thicker')}，${L('same')}`, rw - 32, 11, INK, 'middle', 700);
  const mv = para(rx + rw / 2, base + 70 + both.height + 18, L('moved'), rw - 40, 10.5, INK, 'middle', 700);
  svg += both.svg + t(rx + rw / 2, base + 66 + both.height, L('less'), 12, TEAL, 'middle', 800) + mv.svg;
  const rightBottom = base + 70 + both.height + 18 + mv.height;
  const H = Math.max(leftBottom, rightBottom);
  return { svg: card(lx, 12, lw, H - 12, '#ffffff', LINE) + card(rx, 12, rw, H - 12, '#ffffff', LINE) + svg, height: H + 8 };
}

// ch12 結構演進一覽：Know-how「先做一個假的，再換成真的」的三組「之前 → 之後」。犧牲材料一律用斜線，與上方圖例一致：
// 假閘極換成金屬閘極（高介電常數層呈 U 形）；矽鍺與矽交疊、挖掉矽鍺後矽片懸空；多重曝光的輔助圖形兩側長出間隔物，移除後只留下兩倍密度的線
function sacrificial(spec, en, kit) {
  const { L, t, para, breakAt, arrow, lead } = tools(spec, en, kit);
  const w = 192, xs = [16, 224, 432], keys = ['dummy', 'sige', 'helper'];
  let svg = hatchFill(16, 14, 14, 14, '#f1f5f9', INK_2) + t(38, 26, L('heavy'), 12.5, INK, 'start', 700);
  const title = (x, y, k) => breakAt(x, y, L(k), k === 'helper' ? '之後' : [], w - 24, 11, INK, 'start', 700);
  const titleH = Math.max(...keys.map(k => title(0, 0, k).height));
  const top = 40, d = top + 22 + titleH, ch = 22 + titleH + 64 + 26;
  const sub = (x, y) => `<rect x="${x}" y="${y}" width="72" height="14" fill="${SI}" stroke="${INK_2}"/>`;
  const minis = [
    // 假閘極 → 金屬閘極：兩側是側壁與絕緣層
    (x, after) => sub(x, d + 40) + `<rect x="${x}" y="${d + 12}" width="20" height="28" fill="${LIGHT}" stroke="${LINE}"/><rect x="${x + 52}" y="${d + 12}" width="20" height="28" fill="${LIGHT}" stroke="${LINE}"/>`
      + `<rect x="${x + 20}" y="${d + 12}" width="6" height="28" fill="${NITRIDE}" stroke="${NITRIDE_LINE}" stroke-width=".7"/><rect x="${x + 46}" y="${d + 12}" width="6" height="28" fill="${NITRIDE}" stroke="${NITRIDE_LINE}" stroke-width=".7"/>`
      + (after ? `<rect x="${x + 26}" y="${d + 12}" width="20" height="28" fill="${METAL_GATE}"/><path d="M${x + 27.5} ${d + 12} V${d + 38.5} H${x + 44.5} V${d + 12}" fill="none" stroke="${HIGHK}" stroke-width="2.4"/>` : hatchFill(x + 26, d + 12, 20, 28, '#f1f5f9', INK_2)),
    // 矽鍺與矽交疊 → 挖掉矽鍺，矽片懸空（兩端錨在紙面外）
    (x, after) => sub(x, d + 40) + Array.from({ length: 6 }, (_, i) => {
      const yy = d + 40 - (i + 1) * 7;
      if (i % 2) return `<rect x="${x + 16}" y="${yy}" width="40" height="7" fill="${SI_CH}" stroke="${INK_2}" stroke-width=".8"/>`;
      return after ? '' : hatchFill(x + 16, yy, 40, 7, EPI, EPI_LINE);
    }).join(''),
    // 輔助圖形與兩側的間隔物 → 移除輔助圖形，只留下間隔物；兩組輔助圖形的間距等於寬度加兩個間隔物，留下的四條線等距
    (x, after) => sub(x, d + 40) + [12, 46].map(dx => (after ? '' : hatchFill(x + dx, d + 18, 12, 22, '#f1f5f9', INK_2))
      + `<rect x="${x + dx - 5}" y="${d + 18}" width="5" height="22" fill="${NITRIDE}" stroke="${NITRIDE_LINE}" stroke-width=".7"/><rect x="${x + dx + 12}" y="${d + 18}" width="5" height="22" fill="${NITRIDE}" stroke="${NITRIDE_LINE}" stroke-width=".7"/>`).join('')
  ];
  const under = { dummy: ['dummyGate', 'metalGate'], sige: ['sigeName', null], helper: ['helperName', 'spacer'] };
  keys.forEach((k, i) => {
    const x = xs[i];
    svg += card(x, top, w, ch, '#ffffff', LINE) + title(x + 12, top + 20, k).svg
      + minis[i](x + 12, false) + arrow(x + 88, d + 30, x + 104, d + 30, TEAL, 1.5) + minis[i](x + 108, true);
    under[k].forEach((key, j) => { if (key) svg += t(x + 48 + j * 96, d + 70, L(key), 10.5, INK_2, 'middle', 600); });
    // 輔助圖形與間隔物各拉一條引線，指到斜線本體與留下的藍色細條（I1 審查修正）
    if (k === 'helper') svg += lead(x + 36, d + 59, x + 30, d + 34) + lead(x + 144, d + 59, x + 135, d + 36);
  });
  // 下方：為什麼要先佔位
  const why = breakAt(96, top + ch + 30, en ? `${L('why1a')} ${L('why1b')}, ${L('why2')}, ${L('hold')}` : `${L('why1a')}${L('why1b')}，${L('why2')}，${L('hold')}`, L('why2'), 516, 10.5, INK_2, 'start');
  const bh = why.height + 20;
  svg += card(16, top + ch + 12, 608, bh, LIGHT, LINE, 6) + t(32, top + ch + 30, L('why'), 11, TEAL, 'start', 800) + why.svg;
  return { svg, height: top + ch + 12 + bh + 8 };
}

export const PICTORIALS = { planarLeak, gaaFlow, backsidePower, strainHkmg, sacrificial };
export { planarLeak, gaaFlow, backsidePower, strainHkmg, sacrificial };
