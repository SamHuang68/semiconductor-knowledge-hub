import { renderEngineeringCard, bindEngineeringEvent, registerEngineeringCleanup, disposeEngineeringObject } from '../engineering-object-controls.js';
import { esc, svgTextLines, TEXTS } from './shared.js';
import { box, shape, dot, line, go, heat, TEAL, BLUE, VIOLET, SLATE } from '../pictorials/scenes.js';

// 圖中文字：13 單位字，換行用 \n
const label = (x, y, text, fill = '#334155', attrs = '', gap = 16) => `<text x="${x}" y="${y}" fill="${fill}" font-size="13" ${attrs}>${text.includes('\n') ? svgTextLines(text, x, y, gap) : text}</text>`;
const MID = 'text-anchor="middle"', BOLD = 'font-weight="700"';

// 井區與本章 FEOL 剖面圖同一套顏色：N 井藍、P 井粉紅
const NWELL = ['#b9d3ee', '#1d4e89'], PWELL = ['#fbdce8', '#be185d'];
const SIGE = 'epi', SIC = 'dopN', NISI = ['#57534e', '#292524'], TIN = ['#94a3b8', '#334155'], LINER = '#be185d';
const CX = [232, 568]; // 左 PMOS、右 NMOS 的閘極中心

// STI：槽口寬、槽底窄，頂面與矽表面齊平；y 是矽表面
const sti = (y, d = 66) => shape('ox', `M40 ${y}H112L104 ${y + d}H40Z`) + shape('ox', `M352 ${y}H448L440 ${y + d}H360Z`) + shape('ox', `M688 ${y}H760V${y + d}H696Z`);

// 閘極：kind 為 dummy（多晶矽假閘極）、slot（挖空）、metal（高介電層與金屬填回去）；w、h 是閘極寬高
function gate(cx, y, w, h, kind, sp = 10) {
  const x = cx - w / 2, side = [-1, 1].map(k => shape('nit', `M${cx + k * w / 2} ${y}V${y - h}C${cx + k * (w / 2 + sp * 0.7)} ${y - h} ${cx + k * (w / 2 + sp)} ${y - h * 0.8} ${cx + k * (w / 2 + sp)} ${y - h * 0.6}V${y}Z`)).join('');
  if (kind === 'slot') return side;
  if (kind === 'dummy') return box('ox', x, y - 3, w, 3, 0, 0.8) + box('poly', x, y - h, w, h - 3) + side;
  const a = w > 70 ? 6 : 4, b = a * 2;
  return box('hk', x, y - h, w, h, 0, 1) + box(TIN, x + a, y - h, w - 2 * a, h - a, 0, 1) + box('w', x + b, y - h, w - 2 * b, h - b, 0, 1) + side;
}

// 源汲極：先挖凹槽再長回去，頂面略高於矽表面；inner 靠側牆、outer 靠 STI
const epi = (m, inner, outer, y, d = 36) => shape(m, `M${inner} ${y - 7}H${outer}V${y}L${outer + (outer > inner ? 1 : -1) * d / 8} ${y + d}H${inner + (outer > inner ? 6 : -6)}L${inner} ${y + d * 0.55}Z`);
const deviceSD = (cx, m, y, d) => epi(m, cx - 42, cx - 120, y, d) + epi(m, cx + 42, cx + 120, y, d);

// 主剖面：y 矽表面、b 基底底面、wd 井深、gh 閘極高
function section(step, y, b, wd, gh, en) {
  const kind = step >= 5 ? 'metal' : 'dummy';
  return box('si', 40, y, 720, b - y)
    + (step >= 2 ? box(NWELL, 64, y, 332, wd, 0, 1) + box(PWELL, 404, y, 332, wd, 0, 1) : '')
    + (step >= 4 ? deviceSD(CX[0], SIGE, y) + deviceSD(CX[1], SIC, y) : '')
    + sti(y)
    + (step >= 5 ? CX.flatMap(c => [c - 81, c + 81]).map(x => box(NISI, x - 36, y - 13, 72, 6, 0, 0.8)).join('') : '')
    + (step >= 3 ? CX.map(c => gate(c, y, 64, gh, kind)).join('') : '')
    + label(400, y + 32, 'STI (SiO₂)', '#1e293b', `${MID} ${BOLD}`)
    + label(400, b - 11, en ? 'P-type silicon substrate (&lt;100&gt;)' : 'P 型矽基底 (&lt;100&gt;)', '#334155', MID)
    + (step >= 2
      ? label(CX[0], y + wd - 14, en ? 'N-well (PMOS region)' : 'N-Well（PMOS 區域）', '#12395f', `${MID} ${BOLD}`) + label(CX[1], y + wd - 14, en ? 'P-well (NMOS region)' : 'P-Well（NMOS 區域）', '#831843', `${MID} ${BOLD}`)
      : label(CX[0], y + 38, en ? 'Active region 1 (PMOS)' : '活性區 1（PMOS）', '#334155', MID) + label(CX[1], y + 38, en ? 'Active region 2 (NMOS)' : '活性區 2（NMOS）', '#334155', MID))
    + (step >= 3 ? CX.map(c => kind === 'metal' ? label(c, y - gh / 2 + 5, en ? 'Gate' : '閘極', '#0f172a', `${MID} ${BOLD}`) : label(c, y - gh / 2 + (en ? -3 : 5), en ? 'Dummy\ngate' : '假閘極', '#0f172a', `${MID} ${BOLD}`)).join('') : '')
    + (step >= 4 ? [['SiGe S', CX[0] - 82, '#0f172a'], ['SiGe D', CX[0] + 82, '#0f172a'], ['Si:C S', CX[1] - 82, '#0f172a'], ['Si:C D', CX[1] + 82, '#0f172a']].map(([w, x, c]) => label(x, y + 18, w, c, `${MID} ${BOLD}`)).join('') : '');
}

// 上方的分格：三格或兩格，格與格之間是先後順序
const frame = (x, w, y = 62, h = 204) => box(['#ffffff', '#94a3b8'], x, y, w, h, 4, 1);
const X3 = [40, 288, 536], W3 = 224;
const next3 = y => go(266, y, 286, y, SLATE, 2) + go(514, y, 534, y, SLATE, 2);

// 步驟 1：挖溝 → 填滿 → 磨平；氮化矽是硬遮罩也是研磨停止層
function stepSTI(en) {
  const y = 158, cut = x => shape('si', `M${x + 14} ${y}H${x + 72}L${x + 80} ${y + 66}H${x + 144}L${x + 152} ${y}H${x + 210}V${y + 82}H${x + 14}Z`) + box('nit', x + 14, y - 11, 58, 11) + box('nit', x + 152, y - 11, 58, 11);
  const fill = (x, top) => shape('ox', `M${x + 72} ${y - 11}V${y}L${x + 80} ${y + 66}H${x + 144}L${x + 152} ${y}V${y - 11}${top}Z`);
  const cap = en ? ['Etch shallow trenches', 'Fill with HDP-CVD SiO₂', 'Planarize by CMP'] : ['蝕刻溝槽', '以 HDP-CVD SiO₂ 充填', '經 CMP 平坦化'];
  return X3.map(x => frame(x, W3)).join('') + next3(164)
    + cut(X3[0]) + [96, 112, 128].map(d => go(X3[0] + d, 92, X3[0] + d, 214, VIOLET, 1.7)).join('')
    + cut(X3[1]) + fill(X3[1], `H${X3[1] + 210}V${y - 42}H${X3[1] + 152}C${X3[1] + 140} ${y - 42} ${X3[1] + 130} ${y - 24} ${X3[1] + 112} ${y - 24}C${X3[1] + 94} ${y - 24} ${X3[1] + 84} ${y - 42} ${X3[1] + 72} ${y - 42}H${X3[1] + 14}V${y - 11}`)
    + cut(X3[2]) + fill(X3[2], '') + box(['#cbd5e1', '#475569'], X3[2] + 24, y - 25, 150, 14) + box('steel', X3[2] + 24, y - 47, 150, 22, 2) + line(`M${X3[2] + 99} ${y - 47}V${y - 72}`, '#475569', 5) + go(X3[2] + 180, y - 34, X3[2] + 204, y - 34, BLUE, 2)
    + cap.map((c, i) => label(X3[i] + 112, 257, c, '#0f766e', `${MID} ${BOLD}`)).join('');
}

// 步驟 2：兩次佈植輪流擋住另一側
function stepWell(en) {
  const y = 186, one = (x, m, side, name) => {
    const open = x + (side ? 196 : 40), shut = x + (side ? 14 : 174), xs = [0, 1, 2, 3, 4, 5].map(i => open + 14 + i * 17);
    return frame(x, 348) + box('si', x + 14, y, 320, 68)
      + box(m, open - (side ? 14 : 14), y, 140, 48, 0, 1)
      + (side ? box(NWELL, x + 26, y, 140, 48, 0, 1) : '')
      + shape('ox', `M${x + 14} ${y}H${x + 38}L${x + 35} ${y + 30}H${x + 14}Z`) + shape('ox', `M${x + 154} ${y}H${x + 194}L${x + 190} ${y + 30}H${x + 158}Z`) + shape('ox', `M${x + 310} ${y}H${x + 334}V${y + 30}H${x + 313}Z`)
      + box('res', shut, y - 46, 160, 46)
      + xs.map(v => dot([VIOLET, ''], v, 102, 3.8) + go(v, 109, v, y + 30, VIOLET, 1.6)).join('')
      + label(shut + 80, y - 18, en ? 'Photoresist' : '光阻', '#78350f', `${MID} ${BOLD}`)
      + label(open + 57, 88, name, VIOLET, `${MID} ${BOLD}`);
  };
  return one(40, NWELL, 0, en ? 'Phosphorus (P⁺)' : '磷 (P⁺)') + one(412, PWELL, 1, en ? 'Boron (B⁺)' : '硼 (B⁺)')
    + go(389, 164, 411, 164, SLATE, 2) + go(400, 274, 400, 330, SLATE, 2) + label(412, 306, en ? 'Anneal' : '退火', '#9a3412', BOLD) + heat(476, 312, 26, 24);
}

// 步驟 3：假閘極撐過高溫源汲極步驟，之後才挖掉換成高介電層與金屬
function stepGate(en) {
  const y = 184, g = 78, one = (i, kind) => {
    const c = X3[i] + 92;
    return frame(X3[i], W3) + box(NWELL, X3[i] + 10, y, 204, 40, 0, 1) + (i ? shape(SIGE, `M${X3[i] + 10} ${y - 7}H${c - 53}V${y + 14}L${c - 60} ${y + 25}H${X3[i] + 10}Z`, 1) + shape(SIGE, `M${X3[i] + 214} ${y - 7}H${c + 53}V${y + 14}L${c + 60} ${y + 25}H${X3[i] + 214}Z`, 1) : '') + gate(c, y, 84, g, kind, 11);
  };
  const cap = en ? ['Polysilicon dummy gate', 'Dummy gate removed after\nhot source/drain steps', 'Replaced with\nthe real metal gate'] : ['多晶矽假閘極', '高溫源汲極步驟後\n挖掉假閘極', '換成真正的\n金屬閘極'];
  // 第一格的假閘極就是下方剖面裡的那一塊，用虛線連起來
  const c0 = X3[0] + 92, c2 = X3[2] + 92;
  return line(`M${CX[0]} 268V310`, '#be185d', 1.4, '4 3') + one(0, 'dummy') + one(1, 'slot') + one(2, 'metal') + next3(148)
    + line(`M${c0 + 50} 142H${c0 + 60}`, SLATE, 1.2) + label(c0 + 64, 138, en ? 'Si₃N₄\nspacer' : 'Si₃N₄\n側牆', '#166534', '', 15)
    + go(X3[1] + 92, 166, X3[1] + 92, 92, SLATE, 2)
    + line(`M${c2 + 39} 116L${c2 + 58} 96M${c2 + 33} 134L${c2 + 58} 124M${c2 + 20} 152H${c2 + 58}`, SLATE, 1.2)
    + label(c2 + 62, 98, 'HfO₂', '#6d28d9', BOLD) + label(c2 + 62, 128, 'TiN/TaN', '#334155', BOLD) + label(c2 + 62, 156, en ? 'Tungsten' : '鎢', '#1e3a4f', BOLD)
    + cap.map((c, i) => label(X3[i] + 112, c.includes('\n') ? 241 : 249, c, '#0f766e', `${MID} ${BOLD}`, 15)).join('');
}

// 步驟 4：晶格示意。SiGe 原子間距大，把通道往內擠；Si:C 間距小，把通道往外拉
function stepStrain() {
  const one = (x, name, sd, pitch, big, r, extra, ext, inward) => {
    const L = x + 12, R = x + 336, a = x + 118, b = x + 230, rows = [105, 123, 141, 159, 177, 195, 213];
    const grid = (x0, x1, p, m, rad) => { const n = Math.floor((x1 - x0) / p), o = (x1 - x0 - n * p) / 2; return rows.map((y, j) => Array.from({ length: n + 1 }, (_, i) => dot((i * 2 + j) % 5 === 0 && m === sd ? extra : m, x0 + o + i * p, y, (i * 2 + j) % 5 === 0 && m === sd ? ext : rad, 0.9)).join('')).join(''); };
    return frame(x, 348) + box([sd === 'epi' ? '#e3edf5' : '#e4e8ec', ''], L, 92, 106, 134) + box([sd === 'epi' ? '#e3edf5' : '#e4e8ec', ''], b, 92, 106, 134) + box(['#f8fafc', ''], a, 92, 112, 134)
      + line(`M${a} 92V226M${b} 92V226`, SLATE, 1.2, '4 3')
      + grid(L + 9, a - 10, pitch, sd, r) + grid(a + 9, b - 9, big, 'si', 5) + grid(b + 10, R - 9, pitch, sd, r)
      + (inward ? go(a - 16, 82, a + 34, 82, TEAL, 3) + go(b + 16, 82, b - 34, 82, TEAL, 3) : go(a + 34, 82, a - 16, 82, TEAL, 3) + go(b - 34, 82, b + 16, 82, TEAL, 3))
      + label(L + 53, 248, name, '#0f172a', `${MID} ${BOLD}`) + label(b + 53, 248, name, '#0f172a', `${MID} ${BOLD}`) + label(a + 56, 248, 'Si', '#334155', `${MID} ${BOLD}`)
      + label(x + 12, 86, inward ? 'PMOS' : 'NMOS', '#0f766e', BOLD);
  };
  return one(40, 'SiGe', 'epi', 17.4, 13.4, 5.6, ['#1e3a5f', '#0f172a'], 7, true) + one(412, 'Si:C', 'dopN', 12.4, 18.8, 4.6, ['#0f766e', '#134e4a'], 3.4, false);
}

// 步驟 5：接觸孔落在矽化物上
function stepContact(en) {
  const y = 196, base = i => {
    const x = X3[i] + 12;
    return frame(X3[i], W3) + box(NWELL, x, y, 200, 40, 0, 1) + shape(SIGE, `M${x} ${y - 8}H${x + 128}V${y + 14}L${x + 118} ${y + 26}H${x}Z`);
  };
  const film = i => box(NISI, X3[i] + 12, y - 16, 128, 9, 0, 0.8);
  const gateAt = i => { const x = X3[i] + 12; return shape('nit', `M${x + 146} ${y}V${y - 56}C${x + 140} ${y - 56} ${x + 134} ${y - 46} ${x + 134} ${y - 34}V${y}Z`) + box('hk', x + 146, y - 56, 54, 56, 0, 1) + box(TIN, x + 151, y - 56, 49, 51, 0, 1) + box('w', x + 156, y - 56, 44, 46, 0, 1); };
  const ild = (i, hole) => { const x = X3[i] + 12; return shape('ox', `M${x} ${y - 16}V76H${x + 200}V${y}H${x + 128}V${y - 16}Z`) + gateAt(i) + film(i) + (hole ? box(hole, x + 44, 76, 36, y - 16 - 76, 0, 1.2) : ''); };
  const cap = en ? ['NiSi at source/drain', 'Deposit ILD0, etch contact', 'Fill with CVD tungsten'] : ['源汲極表面形成 NiSi', '覆蓋 ILD0 後蝕刻接觸孔', '以 CVD 鎢填充'];
  return base(0) + gateAt(0) + film(0) + base(1) + ild(1, ['#ffffff', '#3b82f6']) + base(2) + ild(2, 'w') + next3(150)
    + go(X3[1] + 74, 90, X3[1] + 74, 172, VIOLET, 2)
    + line(`M${X3[0] + 60} ${y - 12}V150`, SLATE, 1.2) + label(X3[0] + 60, 144, 'NiSi', '#292524', `${MID} ${BOLD}`)
    + label(X3[1] + 150, 106, 'ILD0', '#1e3a8a', `${MID} ${BOLD}`)
    + cap.map((c, i) => label(X3[i] + 112, 256, c, '#0f766e', `${MID} ${BOLD}`)).join('');
}

// 步驟 5、6 的 MOL：絕緣層填到矽面與 STI，插塞落在矽化物與閘極頂
const PLUGS = CX.flatMap(c => [c - 81, c, c + 81]);
const mol = (y, top) => box('ox', 40, top, 720, y - top);
const plugs = (y, top, gh) => PLUGS.map((x, i) => box('w', x - 6, top, 12, (i % 3 === 1 ? y - gh : y - 13) - top, 0, 1)).join('');

// 步驟 6：每支插塞各接一條 M1；M2 與導通孔一體成型；中間省略的層以斷裂帶表示，越往上越粗
function beol(m1) {
  const cu = d => shape([LINER, ''], d(2.5)) + shape(['#f4b183', ''], d(0));
  // T 形：上寬 w、上緣 t、線厚 h、下方導通孔到 b（v 是導通孔寬，0 表示沒有）；off 讓導線偏向一側
  const tee = (x, w, t, h, v = 0, b = 0, off = 0) => cu(o => `M${x + off - w / 2 - o} ${t}H${x + off + w / 2 + o}V${t + h + o}${v ? `H${x + v / 2 + o}V${b}H${x - v / 2 - o}V${t + h + o}` : ''}H${x + off - w / 2 - o}Z`);
  const cap = y => box(['#bbf7d0', '#15803d'], 40, y - 3, 720, 3, 0, 0.6);
  const t2 = m1 - 58, brk = t2 - 17;
  return box('low', 40, 62, 720, m1 + 32 - 62)
    + PLUGS.map(x => tee(x, 46, m1, 32)).join('') + cap(m1)
    + [[0, 0], [2, -18], [3, 18], [5, 0]].map(([i, off]) => tee(PLUGS[i], 58, t2, 32, 14, m1, off)).join('') + cap(t2)
    + [190, 610].map(x => tee(x, 210, 136, 38, 30, brk - 2)).join('') + cap(136)
    + [190, 610].map(x => tee(x, 270, 70, 42, 40, 136)).join('') + cap(70)
    + `<path d="M36 ${brk - 5}${Array.from({ length: 48 }, (_, i) => `l15.2 ${i % 2 ? -6 : 6}`).join('')}V${brk + 5}${Array.from({ length: 48 }, (_, i) => `l-15.2 ${i % 2 ? -6 : 6}`).join('')}Z" fill="#ffffff"/>`;
}

export function renderCMOSFlowObject(container, lang = 'zh') {
  const t = TEXTS[lang] || TEXTS.zh;
  let activeStep = 1; // 1 to 6

  function update() {
    let stepTitle = '';
    let stepDesc = '';
    let sectionTag = '';

    if (activeStep === 1) {
      stepTitle = t.ch11_step_1;
      stepDesc = lang === 'en' ? "STI schematic: etch the P-type substrate, fill with HDP-CVD SiO₂ and planarize by CMP to isolate active regions. The 300nm depth is a teaching example, not a universal specification." : "STI 示意：在 P 型基板蝕刻溝槽，以 HDP-CVD SiO₂ 充填並經 CMP 平坦化，隔離相鄰活性區。300nm 為教學例值，非通用規格。";
      sectionTag = t.ch11_tab_feol;
    } else if (activeStep === 2) {
      stepTitle = t.ch11_step_2;
      stepDesc = lang === 'en' ? "Twin-well schematic: expose the left PMOS region for phosphorus (P⁺) implantation into the N-well, and the right NMOS region for boron (B⁺) implantation into the P-well; photoresist protects the other regions. This follows diagram positions, not a complete implant recipe." : "雙井區示意：分別開放圖左 PMOS 區注入磷 (P⁺) 形成 N-Well，及圖右 NMOS 區注入硼 (B⁺) 形成 P-Well；其他區域由光阻保護。此說明對齊圖中位置，不代表完整佈植配方。";
      sectionTag = t.ch11_tab_feol;
    } else if (activeStep === 3) {
      stepTitle = t.ch11_step_3;
      stepDesc = lang === 'en' ? "HKMG stack schematic: HfO₂, TiN/TaN work-function metal, a tungsten gate and Si₃N₄ spacers. The 1.5nm thickness and k~25 are teaching examples. This diagram groups structures; the RMG flow in the chapter replaces the gate after high-temperature source/drain steps." : "HKMG 堆疊示意：HfO₂、TiN/TaN 功函數金屬、鎢閘極與 Si₃N₄ 側牆。1.5nm、k~25 為教學例值。本圖依結構分組；正文所述 RMG 流程會在高溫源汲極步驟後置換金屬閘極。";
      sectionTag = t.ch11_tab_feol;
    } else if (activeStep === 4) {
      stepTitle = t.ch11_step_4;
      stepDesc = lang === 'en' ? "Source/drain strain and implant schematic: SiGe for PMOS and Si:C for NMOS illustrate strain engineering with doping. The 60% hole and 50% electron mobility gains are original uncalibrated teaching examples; this figure does not calculate stress or mobility." : "源汲極應變與佈植示意：PMOS 的 SiGe 與 NMOS 的 Si:C 用於應變工程，並搭配摻雜。電洞 60%、電子 50% 的遷移率提升為原未校準教學例值；此圖未計算應力或遷移率。";
      sectionTag = t.ch11_tab_feol;
    } else if (activeStep === 5) {
      stepTitle = t.ch11_step_5;
      stepDesc = lang === 'en' ? "MOL contact schematic: form NiSi at source/drain surfaces, deposit ILD0, etch contacts and fill with CVD tungsten. Materials and sequence illustrate a teaching flow; integration varies by process." : "MOL 接觸示意：源汲極表面形成 NiSi，覆蓋 ILD0 後蝕刻接觸孔並以 CVD 鎢填充。材料與順序為教學例示，實際整合依製程而異。";
      sectionTag = t.ch11_tab_mol;
    } else if (activeStep === 6) {
      stepTitle = t.ch11_step_6;
      stepDesc = lang === 'en' ? "BEOL schematic: form copper lines and vias by dual damascene, separated by low-k dielectric. The 10+ layers and M1 to M10+ range are teaching examples; this figure shows partial wiring, not the full stack or a qualified flow." : "BEOL 互連示意：以雙鑲嵌建立銅線與通孔，並以 Low-k 介電質隔離。10+ 層、M1 至 M10+ 為教學例示；圖只顯示局部互連，不代表完整層數或製程驗證。";
      sectionTag = t.ch11_tab_beol;
    }

    // 各步的矽表面高度：前五步上方放做法分格，第 6 步往下移，讓出多層銅線的空間
    const en = lang === 'en';
    const Y = [0, 338, 372, 384, 384, 426, 446][activeStep], B = 580, WD = [0, 0, 132, 128, 128, 104, 92][activeStep], GH = [0, 0, 0, 72, 72, 66, 56][activeStep];
    const ILD = activeStep === 6 ? 346 : 286, M1 = ILD - 32;

    const viewportHtml = `
      <svg viewBox="0 0 800 590" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${lang === 'en' ? `CMOS process cross-section schematic; not to scale` : `CMOS 製程剖面示意；非按比例`}">
        <!-- 頂部步進標示 -->
        ${box(['#ffffff', '#475569'], 40, 8, 720, 44, 4, 1.4)}
        ${label(54, 26, sectionTag, '#075985', BOLD)}
        ${label(54, 44, stepTitle, '#075985', BOLD)}
        ${label(746, 35, en ? `Step ${activeStep} / 6` : `工步 ${activeStep} / 6`, '#334155', 'text-anchor="end"')}

        <!-- 上方：這一步怎麼做 -->
        ${activeStep === 1 ? stepSTI(en) : ''}
        ${activeStep === 2 ? stepWell(en) : ''}
        ${activeStep === 3 ? stepGate(en) : ''}
        ${activeStep === 4 ? stepStrain() : ''}
        ${activeStep === 5 ? stepContact(en) : ''}

        <!-- 下方：做完這一步的主剖面；介電層先畫，閘極才不會被蓋淡 -->
        ${activeStep >= 5 ? mol(Y, ILD) : ''}
        ${section(activeStep, Y, B, WD, GH, en)}
        ${activeStep === 4 ? go(196, Y + 11, 220, Y + 11, TEAL, 2.4) + go(268, Y + 11, 244, Y + 11, TEAL, 2.4) + go(556, Y + 11, 532, Y + 11, TEAL, 2.4) + go(580, Y + 11, 604, Y + 11, TEAL, 2.4) : ''}
        ${activeStep >= 5 ? plugs(Y, ILD, GH) + label(400, activeStep === 6 ? 384 : 342, en ? 'MOL contacts:\nW plugs' : 'MOL 接觸：鎢插塞', '#1e3a4f', `${MID} ${BOLD}`) : ''}
        ${activeStep === 6 ? beol(M1) + label(400, M1 - 38, en ? 'BEOL M1 / M2\ndual-damascene Cu' : 'BEOL M1 / M2\n雙鑲嵌銅線', '#0f172a', `${MID} ${BOLD}`)
          + label(52, M1 + 21, 'M1', '#9a3412', BOLD) + label(52, M1 - 38, 'M2', '#9a3412', BOLD) + label(400, 104, 'M12', '#9a3412', `${MID} ${BOLD}`) : ''}
      </svg>
    `;

    const dashboardHtml = `
      <div class="eng-obj-metric-card">
        <div class="eng-obj-metric-label">${t.ch11_metric_masks}</div>
        <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">${lang === 'en' ? `60 ~ 80+ layers` : `60 ~ 80+ 層`}</div>
        <div class="eng-obj-metric-note">${lang === 'en' ? `DUV/EUV mask-count example; process dependent` : `DUV/EUV 光罩數教學例值；依製程而異`}</div>
      </div>
      <div class="eng-obj-metric-card">
        <div class="eng-obj-metric-label">${t.ch11_metric_steps}</div>
        <div class="eng-obj-metric-value">${lang === 'en' ? `1,200 ~ 1,500 steps` : `1,200 ~ 1,500 步`}</div>
        <div class="eng-obj-metric-note">${lang === 'en' ? `Includes films, lithography, etch, implant and CMP; illustrative step count` : `包含薄膜、微影、蝕刻、佈植與 CMP；步數為教學例值`}</div>
      </div>
      <div class="eng-obj-metric-card">
        <div class="eng-obj-metric-label">${t.ch11_metric_cycle}</div>
        <div class="eng-obj-metric-value">${lang === 'en' ? `2.5 ~ 3.5 months` : `2.5 ~ 3.5 個月`}</div>
        <div class="eng-obj-metric-note">${lang === 'en' ? `Illustrative cycle time; depends on flow, capacity and scheduling` : `週期為教學例值，受流程、產能與排程影響`}</div>
      </div>
    `;

    renderEngineeringCard(container, `
      <section class="eng-obj-card" aria-labelledby="engObjCh11Title">
        <header class="eng-obj-header">
          <div class="eng-obj-badge-row">
            <span class="eng-obj-badge">${t.badge_prefix} · CH 11</span>
            <span class="eng-obj-status">${t.live_sim}</span>
          </div>
          <h2 class="eng-obj-title" id="engObjCh11Title">${t.ch11_title}</h2>
          <p class="eng-obj-subtitle">${t.ch11_sub}</p>
        </header>

        <div class="eng-obj-controls">
          <div class="eng-obj-stepper-bar" style="display: flex; gap: 6px; flex-wrap: wrap;">
            ${[1, 2, 3, 4, 5, 6].map(i => `
              <button type="button" class="eng-obj-tab ${activeStep === i ? 'is-active' : ''}" data-step="${i}">
                ${lang === 'zh' ? `工步 ${i}` : `Step ${i}`}
              </button>
            `).join('')}
            <button type="button" class="eng-obj-btn eng-obj-btn-primary" data-action="next" style="margin-left: auto;">
              ${t.btn_next_step}
            </button>
          </div>
        </div>

        <div class="eng-obj-viewport">
          ${viewportHtml}
        </div>

        <div class="eng-obj-dashboard">
          ${dashboardHtml}
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? `Cross-tier CMOS integration overview` : `跨層製程整合概覽`}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: var(--semi-teal);">${lang === 'en' ? 'FEOL · MOL · BEOL · BSPDN · 3D' : 'FEOL · MOL · BEOL · BSPDN · 3D'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'STI/HKMG/GAA → COAG/SAC/BPR → Multi-tier Cu → Backside nTSV & 3D WLP' : 'STI/HKMG/GAA → COAG/SAC/BPR → 多層銅線 → 背面 nTSV 與 3D WLP'}</div>
          </div>
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? `Thermal-budget and contact-resistivity examples` : `熱預算與接觸電阻教學例示`}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #0284c7;">${lang === 'en' ? 'T_FEOL(1050°C) > T_MOL(500°C) > T_BEOL(400°C)' : 'T_FEOL(1050°C) > T_MOL(500°C) > T_BEOL(400°C)'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? `Temperatures and <10⁻⁹ Ω·cm² are illustrative; thermal history and TLM contact resistance are not calculated` : `溫度與 <10⁻⁹ Ω·cm² 為例示；此圖未計算熱歷程或 TLM 接觸電阻`}</div>
          </div>
                  <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Failure Diagnostics & OCAP' : '現場異常診斷與防呆（異常與 OCAP）'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #d97706;">${lang === 'en' ? '400°C Ceiling · SAC Short · STI Hump' : '400°C 熱預算上限 · SAC 自對準接觸短路 · STI 轉角駝峰'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? `Review thermal history, SAC insulation margins and STI corners; qualify mitigation for each process` : `檢查熱歷程、SAC 絕緣裕度與 STI 轉角；改善措施須依製程驗證`}</div>
          </div>
        </div>

        <footer class="eng-obj-footer-note">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
          <div>${stepDesc}</div>
        </footer>
      </section>
    `, t);

    container.querySelectorAll('[data-step]').forEach(btn => {
      bindEngineeringEvent(btn, 'click', () => {
        activeStep = parseInt(btn.getAttribute('data-step'), 10);
        update();
      });
    });

    const nextBtn = container.querySelector('[data-action="next"]');
    if (nextBtn) {
      bindEngineeringEvent(nextBtn, 'click', () => {
        activeStep = activeStep < 6 ? activeStep + 1 : 1;
        update();
      });
    }
  }

  update();
}

/**
 * ══════════════════════════════════════════════════════════════════════════════
 * 12. Ch 13 三大記憶體技術微觀立體模型 (DRAM 1T1C, 3D NAND Staircase, HBM 3D)
 * ══════════════════════════════════════════════════════════════════════════════
 */
export { renderCMOSFlowObject as render };
