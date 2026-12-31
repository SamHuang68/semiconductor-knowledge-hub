import { renderEngineeringCard, bindEngineeringEvent, registerEngineeringCleanup, disposeEngineeringObject } from '../engineering-object-controls.js';
import { esc, svgTextLines, TEXTS } from './shared.js';
import { MAT, box, shape, dot, line, go, heat, bad, good, TEAL, WARM, BLUE, VIOLET, SLATE } from '../pictorials/scenes.js';

// 圖中文字：13 單位字，換行用 \n
const label = (x, y, text, fill = '#334155', attrs = '', gap = 16) => `<text x="${x}" y="${y}" fill="${fill}" font-size="13" ${attrs}>${text.includes('\n') ? svgTextLines(text, x, y, gap) : text}</text>`;
const MID = 'text-anchor="middle"', END = 'text-anchor="end"', BOLD = 'font-weight="700"';
const LINER = '#be185d'; // 阻障層：與本章流程圖同為深紅
// 手機直排時字換位置：寬版與窄版各寫一份；窄版直接指定第幾段，字型寬度不同也不會被收起（見 engineering-phone.js）
const wideOnly = art => `<g class="wide-only">${art}</g>`, phoneOnly = (piece, art) => `<g class="phone-only" data-piece="${piece}">${art}</g>`;

// 雙鑲嵌剖面：左右邊、溝槽、通孔與各層高度
const DD = { L: 212, R: 588, T: 144, tx: 290, tw: 220, tb: 252, vx: 360, vw: 80, cap: 414, m: 422, b: 516 };
// 沿著溝槽與通孔內壁、往內縮 o 單位的折線；field 為真時含兩側頂面
const wall = (o, field = true) => {
  const { L, R, T, tx, tw, tb, vx, vw, m } = DD, r = tx + tw - o, vr = vx + vw - o;
  const pts = [[tx + o, T - (field ? o : 0)], [tx + o, tb - o], [vx + o, tb - o], [vx + o, m - o], [vr, m - o], [vr, tb - o], [r, tb - o], [r, T - (field ? o : 0)]];
  return field ? [[L, T - o], ...pts, [R, T - o]] : pts;
};
const poly = pts => 'M' + pts.map(p => p.join(' ')).join('L');
// 兩條折線之間就是一層順形薄膜
const film = (a, b, field) => poly([...wall(a, field), ...wall(b, field).reverse()]) + 'Z';
// 第 6 步旁的小剖面：只畫介電層，銅另外疊上
const mini = (x, y) => shape('ox', `M${x} ${y}H${x + 30}V${y + 32}H${x + 56}V${y + 62}H${x + 92}V${y + 32}H${x + 118}V${y}H${x + 148}V${y + 72}H${x}Z`, 1);
// 小剖面的阻障層：沿溝槽、通孔與頂面把銅和介電層隔開，最後畫才不會被銅蓋掉
const miniLiner = (x, y) => `<path d="M${x} ${y}H${x + 30}V${y + 32}H${x + 56}V${y + 62}H${x + 92}V${y + 32}H${x + 118}V${y}H${x + 148}" fill="none" stroke="${LINER}" stroke-width="2.4"/>`;

// 超填比較用的窄溝槽：介電層加阻障層；c 是中心，y 是頂面
const trench = (c, y) => shape('ox', `M${c - 88} ${y}H${c - 42}V${y + 172}H${c + 42}V${y}H${c + 88}V${y + 194}H${c - 88}Z`)
  + shape([LINER, ''], `M${c - 88} ${y}H${c - 38}V${y + 168}H${c + 38}V${y}H${c + 88}V${y + 4}H${c + 42}V${y + 172}H${c - 42}V${y + 4}H${c - 88}Z`);
// 抑制劑是長鏈分子
const chain = (x, y, turn = 0) => `<g transform="translate(${x} ${y})${turn ? ` rotate(${turn})` : ''}">${line('M-7 0q3.5 -5 7 0t7 0', VIOLET, 2.2)}</g>`;

export function renderInterconnectObject(container, lang = 'zh') {
  const t = TEXTS[lang] || TEXTS.zh;
  let activeTab = 'damascene'; // 'damascene' | 'superfill' | 'em'
  let damaStep = 1; // 1 ~ 6
  let currentDensityMA = 1.8; // 0.5 ~ 5.0 MA/cm²
  let tempC = 105; // 50 ~ 150 °C
  let capTech = 'sicn'; // 'sicn' | 'coru'

  function update() {
    let controlsHtml = '';
    let viewportHtml = '';
    let dashboardHtml = '';
    let footerNote = '';
    let stepperBarHtml = '';

    if (activeTab === 'damascene') {
      const stepTitle = t[`ch10_step_dama_${damaStep}`];

      viewportHtml = `
        <svg viewBox="0 0 800 532" data-phone="0 600 400 56; ${damaStep === 6 ? '14 94 172 198 > 14 318 172 198; v ' : ''}200 100 400 418" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${lang === 'en' ? "Dual Damascene Flow" : "雙鑲嵌流程"}">
          <!-- 步驟標題指示膠囊 -->
          <g class="wide-only">
          <rect x="180" y="12" width="440" height="34" rx="4" fill="#0284c7" stroke="#38bdf8"/>
          <text x="400" y="34" text-anchor="middle" fill="#ffffff" font-size="13" font-weight="700">${stepTitle}</text>
          </g>

          <!-- 步驟進度膠囊 -->
          <g class="wide-only" transform="translate(190, 58)">
            ${[1, 2, 3, 4, 5, 6].map(i => box([damaStep >= i ? '#0369a1' : '#e2e8f0', ''], (i - 1) * 72, 0, 60, 8, 2)).join('')}
          </g>
          <!-- 手機直排的標題與進度：收在 400 寬以內，畫在圖外的空地 -->
          ${phoneOnly(0, `<rect x="4" y="602" width="392" height="34" rx="4" fill="#0284c7" stroke="#38bdf8"/>${label(200, 624, stepTitle, '#ffffff', `${MID} ${BOLD}`)}
            ${[1, 2, 3, 4, 5, 6].map(i => box([damaStep >= i ? '#0369a1' : '#e2e8f0', ''], 4 + (i - 1) * 66.4, 645, 60, 8, 2)).join('')}`)}

          <!-- 下層：銅線嵌在介電層裡，兩側與底部有阻障層，頂面是介電帽層 -->
          ${box('ox', DD.L, DD.m, DD.R - DD.L, DD.b - DD.m)}
          ${box([LINER, ''], 296, DD.m, 208, 78)}
          ${box(['#f4b183', ''], 301, DD.m, 198, 73)}
          ${label(400, 464, lang === 'en' ? "Lower Cu line M(n-1)" : "下層金屬線 M(n-1) 銅導線", '#0f172a', `${MID} ${BOLD}`)}

          <!-- 介電層：第 2 步起被挖出溝槽與通孔，通孔打開下方帽層、露出下層銅 -->
          ${damaStep === 1
            ? box('nit', DD.L, DD.cap, DD.R - DD.L, 8, 0, 1) + box('ox', DD.L, DD.T, DD.R - DD.L, DD.cap - DD.T) + label(400, 284, lang === 'en' ? "Low-k dielectric (SiCOH, k=2.5)" : "Low-k 介電層 (SiCOH, k=2.5)", '#1e293b', `${MID} ${BOLD}`)
            : box('nit', DD.L, DD.cap, DD.vx - DD.L, 8, 0, 1) + box('nit', DD.vx + DD.vw, DD.cap, DD.R - DD.vx - DD.vw, 8, 0, 1)
              + shape('ox', `M${DD.L} ${DD.T}H${DD.tx}V${DD.tb}H${DD.vx}V${DD.cap}H${DD.L}Z`) + shape('ox', `M${DD.R} ${DD.T}H${DD.tx + DD.tw}V${DD.tb}H${DD.vx + DD.vw}V${DD.cap}H${DD.R}Z`)}

          <!-- 尺寸不按比例：阻障層實際只有 1.5 nm，畫厚才看得到 -->
          ${damaStep >= 3 && damaStep <= 5 ? shape([LINER, ''], film(0, 5)) : ''}
          ${damaStep === 4 ? shape(['#c2410c', ''], film(5, 9)) : ''}
          ${damaStep === 5 ? shape('cu', poly([...wall(5), [DD.R, 104], [DD.L, 104]]) + 'Z') : ''}
          ${damaStep === 6 ? shape([LINER, ''], film(0, 5, false)) + shape(['#f4b183', ''], poly(wall(5, false)) + 'Z') + box('nit', DD.L, DD.T - 9, DD.R - DD.L, 9, 0, 1.2) : ''}

          ${damaStep >= 2 && damaStep <= 5 ? `
            ${wideOnly(line('M492 198H600M424 338H600', SLATE, 1.2) + dot([SLATE, ''], 492, 198, 2.2) + dot([SLATE, ''], 424, 338, 2.2)
              + label(606, 202, lang === 'en' ? 'Trench' : '溝槽（Trench）', '#0f172a', BOLD)
              + label(606, 342, lang === 'en' ? 'Via' : '通孔（Via）', '#0f172a', BOLD))}
            ${phoneOnly(1, label(400, 202, lang === 'en' ? 'Trench' : '溝槽（Trench）', '#0f172a', `${MID} ${BOLD}`) + label(400, lang === 'en' ? 342 : 334, lang === 'en' ? 'Via' : '通孔\n（Via）', '#0f172a', `${MID} ${BOLD}`))}
          ` : ''}
          ${damaStep === 3 ? wideOnly(line(`M206 ${DD.T - 2.5}H212`, SLATE, 1.2) + label(202, 145, lang === 'en' ? 'Ta/TaN diffusion barrier\n(1.5 nm)' : 'Ta/TaN 擴散阻擋層\n（1.5 nm）', LINER, `${END} ${BOLD}`)) + phoneOnly(1, line(`M250 118V${DD.T - 2.5}`, SLATE, 1.2) + label(DD.L, 114, lang === 'en' ? 'Ta/TaN diffusion barrier (1.5 nm)' : 'Ta/TaN 擴散阻擋層（1.5 nm）', LINER, BOLD)) : ''}
          ${damaStep === 4 ? wideOnly(line(`M206 ${DD.T - 7}H212`, SLATE, 1.2) + label(202, 141, lang === 'en' ? 'Thin copper seed layer' : '薄銅晶種層', '#9a3412', `${END} ${BOLD}`)) + phoneOnly(1, line(`M250 118V${DD.T - 7}`, SLATE, 1.2) + label(DD.L, 114, lang === 'en' ? 'Thin copper seed layer' : '薄銅晶種層', '#9a3412', BOLD)) : ''}
          ${damaStep === 5 ? wideOnly(line('M206 121H212', SLATE, 1.2) + label(202, 125, lang === 'en' ? "Plated Cu overburden" : "電鍍過載銅層 (Overburden)", '#9a3412', `${END} ${BOLD}`)) + phoneOnly(1, label(400, 129, lang === 'en' ? 'Plated Cu overburden' : '電鍍過載銅層 (Overburden)', '#0f172a', `${MID} ${BOLD}`)) : ''}

          <!-- 第 6 步左側補上磨平前的兩道：先退火讓晶粒長大，再用 CMP 磨掉溝槽外的銅 -->
          ${damaStep === 6 ? `
            ${[94, 318].map(y => box(['#ffffff', '#94a3b8'], 14, y, 172, 198, 4, 1)).join('')}
            ${label(100, 116, lang === 'en' ? 'Anneal' : '退火', '#9a3412', `${MID} ${BOLD}`)}
            ${heat(66, 166, 68, 32)}
            ${mini(26, 206)}${shape('cu', 'M26 206V178H174V206H144V238H118V268H82V238H56V206Z', 1)}
            ${line('M56 178L62 206L56 222M62 206H96L104 238H118M96 206L104 178M104 238L98 268M138 178L128 214L144 224M128 214L118 238', '#c2410c', 0.9)}${miniLiner(26, 206)}
            ${wideOnly(go(100, 295, 100, 314, TEAL, 2))}
            ${label(100, 340, lang === 'en' ? 'Copper CMP' : '銅 CMP', '#075985', `${MID} ${BOLD}`)}
            ${mini(26, 430)}${shape('cu', 'M26 430V417H174V430H144V462H118V492H82V462H56V430Z', 1)}${miniLiner(26, 430)}
            ${box('steel', 40, 377, 108, 24, 2)}${box(['#cbd5e1', '#475569'], 40, 401, 108, 16)}${line('M94 377V354', '#475569', 5)}
            ${go(152, 391, 174, 391, BLUE, 2)}
            ${wideOnly(go(188, 417, 208, 417, TEAL, 2) + line(`M${DD.R} ${DD.T - 4.5}H600M424 338H600`, SLATE, 1.2) + dot([SLATE, ''], 424, 338, 2.2)
              + label(606, 144, lang === 'en' ? 'Dielectric cap (SiCN)' : '介電帽層（SiCN）', '#166534', BOLD)
              + label(606, 342, lang === 'en' ? "Via (Vn)" : "導通孔 Via (Vn)", '#0f172a', BOLD))}
            ${phoneOnly(3, line(`M250 118V${DD.T - 9}`, SLATE, 1.2) + label(DD.L, 114, lang === 'en' ? 'Dielectric cap (SiCN)' : '介電帽層（SiCN）', '#166534', BOLD)
              + label(400, lang === 'en' ? 342 : 334, lang === 'en' ? 'Via (Vn)' : '導通孔\nVia (Vn)', '#0f172a', `${MID} ${BOLD}`))}
            ${label(400, 200, lang === 'en' ? "Metal trench (Mn)" : "金屬溝槽 Trench (Mn)", '#0f172a', `${MID} ${BOLD}`)}
          ` : ''}
        </svg>
      `;

      stepperBarHtml = `
        <div class="eng-obj-stepper-bar">
          <div class="eng-obj-stepper-actions">
            <button type="button" class="eng-obj-btn eng-obj-btn-primary" id="damaNextBtn">${t.btn_next_step}</button>
            <button type="button" class="eng-obj-btn" id="damaResetBtn">${t.btn_reset}</button>
          </div>
          <div class="eng-obj-stepper-info">
            <span>${lang === 'en' ? 'Dual-damascene step: ' : '雙鑲嵌步驟：'}<strong>${damaStep} / 6</strong></span>
          </div>
        </div>
      `;

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Low-k dielectric constant (SiCOH)" : "介電常數 Low-k (SiCOH)"}</div>
          <div class="eng-obj-metric-value">k ≈ 2.4 ~ 2.7</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Low-k materials can reduce interline capacitance." : "低介電常數材料可降低線間寄生電容。"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Diffusion barrier" : "擴散阻擋層 (Barrier)"}</div>
          <div class="eng-obj-metric-value">1.5 nm Ta/TaN</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Barrier example; diffusion blocking requires process qualification." : "阻障層示例；抑制銅擴散的效果須依製程驗證。"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Dual-damascene integration" : "雙鑲嵌核心優勢"}</div>
          <div class="eng-obj-metric-value" style="font-size: 15px;">${lang === 'en' ? "Integrated via and trench" : "孔與溝槽一體成型"}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "40% reduction is an uncalibrated teaching example, not a guaranteed contact-resistance result." : "40% 降低僅為未校準教學示例，並非接觸電阻保證。"}</div>
        </div>
      `;

      footerNote = t.ch10_damascene_desc;
    } else if (activeTab === 'superfill') {
      viewportHtml = `
        <svg viewBox="0 0 800 540" data-phone="0 600 196 24 + 200 600 196 24; 170 -20 196 282 + 170 262 196 282; v 380 12 196 242 + 380 294 196 242; v 590 8 196 246 + 590 290 196 246" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${lang === 'en' ? "ECD Superfilling" : "電鍍超填示意"}">
          <!-- 同一條窄溝槽、由左到右三個時間點；上排沒有添加劑，下排有 -->
          <!-- 手機直排：左欄沒有添加劑、右欄有，由上到下是三個時間點，欄名畫在圖外的空地 -->
          ${wideOnly([122, 404].map(y => go(362, y, 384, y, SLATE, 2.2) + go(572, y, 594, y, SLATE, 2.2)).join('')
            + label(16, 122, lang === 'en' ? 'Without\nadditives' : '沒有添加劑', '#9a3412', BOLD) + bad(26, lang === 'en' ? 160 : 144)
            + label(16, 402, lang === 'en' ? 'With\nadditives' : '加入添加劑', '#0f766e', BOLD) + good(26, lang === 'en' ? 440 : 424))}
          ${phoneOnly(0, bad(20, 612) + label(34, 616.5, lang === 'en' ? 'Without additives' : '沒有添加劑', '#9a3412', BOLD))}
          ${phoneOnly(1, good(220, 612) + label(234, 616.5, lang === 'en' ? 'With additives' : '加入添加劑', '#0f766e', BOLD))}

          <!-- 開口處長得比較快：越長越窄，最後封口，裡面留下空洞 -->
          ${trench(268, 34)}${shape('cu', 'M180 34V25H226C238 25 243 29 242 42.5L238 187.8C238 192 240 194.9 243 194.9H293C296 194.9 298 192 298 187.8L294 42.5C293 29 298 25 310 25H356V34H306V202H230V34Z')}
          ${trench(478, 34)}${shape('cu', 'M390 34V18H438C456 18 469 25 468 45.4C466 85.3 454 128 453 176.4C453 183.5 455 187.8 459 187.8H497C501 187.8 503 183.5 503 176.4C502 128 490 85.3 488 45.4C487 25 500 18 518 18H566V34H516V202H440V34Z')}
          ${trench(688, 34)}${shape('cu', 'M600 34V12H672C680 12 684 15 688 19C692 15 696 12 704 12H776V34H726V202H650V34Z')}
          ${shape(['#ffffff', '#c2410c'], 'M688 51.1C691 90.9 703 125.1 704 162.1C704 176.4 699 182.1 688 182.1C677 182.1 672 176.4 672 162.1C673 125.1 685 90.9 688 51.1Z', 1.4)}
          ${line('M688 19V51.1', '#c2410c', 1.2)}
          ${label(478, 247, lang === 'en' ? 'The opening closes first' : '開口先被封住', '#9a3412', MID)}
          ${label(688, 247, lang === 'en' ? 'Voids are left inside the wires' : '導線內部留下空洞', '#9a3412', MID)}

          <!-- 抑制劑擋住開口與頂面，加速劑聚在孔底，銅面平平往上升 -->
          ${trench(268, 316)}${shape('cu', 'M180 316V311H235V456.9C235 461.2 238 464.1 242 464.1H294C298 464.1 301 461.2 301 456.9V311H356V316H306V484H230V316Z')}
          ${trench(478, 316)}${shape('cu', 'M390 316V310H446V384.3C449 392.9 456 395.7 464 395.7H492C500 395.7 507 392.9 510 384.3V310H566V316H516V484H440V316Z')}
          ${trench(688, 316)}${shape('cu', 'M600 316V309H650C664 309 672 303 688 303C704 303 712 309 726 309H776V316H726V484H650V316Z')}
          ${[[268, 307], [478, 306], [688, 305]].map(([c, y], k) => [-78, -60, 48, 66].map(d => chain(c + d, y)).join('') + (k < 2 ? chain(c - 33 + (k ? 2 : 0), y + 22, 90) + chain(c + 33 - (k ? 2 : 0), y + 22, 90) : '')).join('')}
          ${[[238.5, 438.4], [239, 449.8], [244, 458.4], [252, 459.8], [260, 459.8], [268, 459.8], [276, 459.8], [284, 459.8], [292, 458.4], [297, 449.8], [297.5, 438.4]].map(([x, y]) => dot('die', x, y, 3.4)).join('')}
          ${[[450, 382.9], [455, 388.6], [462, 391.5], [470, 391.5], [478, 391.5], [486, 391.5], [494, 391.5], [501, 388.6], [506, 382.9]].map(([x, y]) => dot('die', x, y, 3.4)).join('')}
          ${[[668, 302], [678, 300], [688, 299.5], [698, 300], [708, 302]].map(([x, y]) => dot('die', x, y, 3.4)).join('')}
          ${[462, 478, 494].map(x => go(x, 382, x, 350, TEAL, 2)).join('')}
          ${wideOnly(label(268, 288, lang === 'en' ? "Suppressor: slows growth at opening" : "抑制劑 Suppressor (開口阻生長)", '#6d28d9', `${MID} ${BOLD}`)
            + label(268, 530, lang === 'en' ? "Accelerator: promotes bottom-up fill" : "加速劑 Accelerator (孔底加速填平)", '#0f766e', `${MID} ${BOLD}`))}
          ${phoneOnly(3, label(268, 275, lang === 'en' ? 'Suppressor: slows\ngrowth at opening' : '抑制劑 Suppressor\n(開口阻生長)', '#6d28d9', `${MID} ${BOLD}`, 15)
            + label(268, 525, lang === 'en' ? 'Accelerator: promotes\nbottom-up fill' : '加速劑 Accelerator\n(孔底加速填平)', '#0f766e', `${MID} ${BOLD}`, 15))}
          ${label(478 + (lang === 'en' ? 14 : 0), 530, lang === 'en' ? "Bottom-up plating" : "自底向上電鍍生長", '#9a3412', `${MID} ${BOLD}`)}
        </svg>
      `;

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Plating fill mode" : "電鍍填孔模式"}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-teal);">${lang === 'en' ? "Superfilling schematic" : "超填示意 (Superfilling)"}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Illustrative bottom/opening growth ratio: >5x; not calibrated." : "孔底／孔口成長速率比示例：5 倍以上；未校準。"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Voids and seams" : "空洞與接縫 (Voids/Seams)"}</div>
          <div class="eng-obj-metric-value">${lang === 'en' ? "0% (idealized example)" : "0%（理想示例）"}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Actual seam/void risk depends on geometry, additives and process control." : "實際接縫／空洞風險取決於幾何、添加劑與製程控制。"}</div>
        </div>
      `;

      footerNote = t.ch10_superfill_desc;
    } else {
      // Electromigration (EM) 連續物理計算器
      const ea = capTech === 'coru' ? 1.25 : 0.85; // eV
      const tk = tempC + 273.15; // K
      const kb = 8.61733e-5; // eV/K
      // Black's Equation: MTTF = A * J^-2 * exp(Ea / kT)
      const baseHours = capTech === 'coru' ? 5200000 : 75000;
      const jRatio = 1.0 / currentDensityMA;
      const thermalFactor = Math.exp((ea / kb) * (1 / tk - 1 / 378.15));
      const mttfHours = baseHours * (jRatio * jRatio) * thermalFactor;
      const mttfYears = mttfHours / 8760;

      let riskText = '';
      let riskColor = '';
      if (mttfYears >= 10.0) {
        riskText = lang === 'en' ? `${mttfYears.toFixed(1)} years (longer model regime)` : `${mttfYears.toFixed(1)} 年（較長模型區間）`;
        riskColor = 'var(--semi-teal)';
      } else if (mttfYears >= 1.0) {
        riskText = lang === 'en' ? `${mttfYears.toFixed(1)} years (intermediate model regime)` : `${mttfYears.toFixed(1)} 年（中間模型區間）`;
        riskColor = '#38bdf8';
      } else {
        riskText = lang === 'en' ? `${Math.round(mttfHours)} hours (shorter model regime)` : `${Math.round(mttfHours)} 小時（較短模型區間）`;
        riskColor = '#ef4444';
      }

      controlsHtml = `
        <div style="display:flex; flex-direction:column; gap:12px; width:100%;">
          <div class="eng-obj-tab-group" role="group" aria-label="${lang === 'en' ? 'Cap technology' : '覆蓋層技術'}">
            <button type="button" class="eng-obj-tab ${capTech === 'sicn' ? 'is-active' : ''}" data-cap="sicn" aria-pressed="${capTech === 'sicn'}">${t.ch10_cap_sicn}</button>
            <button type="button" class="eng-obj-tab ${capTech === 'coru' ? 'is-active' : ''}" data-cap="coru" aria-pressed="${capTech === 'coru'}">${t.ch10_cap_coru}</button>
          </div>
          <div class="eng-obj-slider-cluster">
            <div class="eng-obj-slider-unit">
              <div class="eng-obj-slider-header">
                <span class="eng-obj-slider-label">${t.ch10_j_slider}</span>
                <span class="eng-obj-slider-val" id="jVal">${currentDensityMA.toFixed(1)} MA/cm²</span>
              </div>
              <input type="range" class="eng-obj-slider" id="jSlider" min="0.5" max="5.0" step="0.1" value="${currentDensityMA}" aria-label="${lang === 'en' ? "Current Density" : "電流密度"}">
            </div>
            <div class="eng-obj-slider-unit">
              <div class="eng-obj-slider-header">
                <span class="eng-obj-slider-label">${t.ch10_temp_slider}</span>
                <span class="eng-obj-slider-val" id="tempVal">${tempC} °C</span>
              </div>
              <input type="range" class="eng-obj-slider" id="tempSlider" min="50" max="150" step="5" value="${tempC}" aria-label="${lang === 'en' ? "Junction Temperature" : "接面溫度"}">
            </div>
          </div>
        </div>
      `;

      // 空洞與丘陵大小動態演變
      const emIntensity = Math.min(1.0, (currentDensityMA / 4.0) * (tempC / 130) * (capTech === 'coru' ? 0.25 : 1.0));
      const voidWidth = Math.round(18 + emIntensity * 82), voidDepth = Math.round(8 + emIntensity * 91); // 最大時蓋住整個通孔、切穿線厚
      const hillockHeight = Math.round(14 + emIntensity * 104), hillockHalf = Math.round(12 + emIntensity * 16); // 最大時碰到鄰線
      const windW = +(1.4 + currentDensityMA * 0.36).toFixed(2);
      // narrow：手機直排的 400 寬版，高度不變，只把兩端的通孔靠近、中段縮短
      const emView = narrow => {
        const px = (wide, phone) => (narrow ? phone : wide);
        const L = px(60, 12), W = px(650, 376), CV = px(104, 56), AV = px(612, 290); // 線的左緣與長度、陰極與陽極通孔的左緣
        const V0 = CV - 16, HX = AV + 24; // 空洞左緣、丘陵中心
        const v = k => +(V0 + voidWidth * k).toFixed(1); // 空洞寬度上的位置
        return `
          ${box(['#eaf2fd', '#3b82f6'], px(20, 4), 12, px(760, 392), 446, 4, 1.4)}

          <!-- 鄰線：丘陵往上長到這裡就短路 -->
          ${box([LINER, ''], L, 42, W, 72)}${box(['#f4b183', ''], L + 5, 42, W - 10, 67)}
          ${label(px(385, 200), 82, lang === 'en' ? 'Neighboring line' : '鄰線', '#0f172a', `${MID} ${BOLD}`)}

          <!-- 受測銅線：由下方兩個通孔供電，底面與兩側是阻障層，頂面是帽層 -->
          ${[[CV, 48], [AV, 48]].map(([x, w]) => box('cu', x - 34, 424, w + 68, 22) + box([LINER, ''], x - 4, 334, w + 8, 90) + box(['#f4b183', ''], x, 326, w, 93)).join('')}
          ${box([LINER, ''], L, 232, W, 104)}${box(['#f4b183', ''], L + 5, 232, W - 10, 99)}
          ${[CV, AV].map(x => box(['#f4b183', ''], x, 328, 48, 12)).join('')}
          ${box(capTech === 'coru' ? 'gate' : 'nit', L, 222, W, 10, 0, 1.2)}
          ${label(px(385, 180), 212, capTech === 'coru' ? (lang === 'en' ? 'Co/Ru cap: assumed Ea = 1.25 eV' : 'Co/Ru 金屬帽層：假設 Ea = 1.25 eV') : (lang === 'en' ? 'SiCN cap: assumed Ea = 0.85 eV' : 'SiCN 介電帽層：假設 Ea = 0.85 eV'), capTech === 'coru' ? '#334155' : '#166534', `${MID} ${BOLD}`)}

          <!-- 電子風：由陰極通孔往上進線，向右推，再由陽極通孔往下離開 -->
          ${[[CV + 24, 414, CV + 24, 344], [HX, 344, HX, 414]].map(p => go(...p, BLUE, windW)).join('')}
          ${px([232, 332, 432, 532], [160, 238]).map(x => go(x, 308, x + px(62, 50), 308, BLUE, windW)).join('')}
          <g class="anim-electron">
            ${px([222, 322, 422, 522], [150, 228]).map(x => dot(['#ffffff', BLUE], x, 308, 6.5, 1.6) + line(`M${x - 3} 308h6`, BLUE, 1.8)).join('')}
          </g>
          ${label(px(400, 246), 280, lang === 'en' ? `Electron wind; J = ${currentDensityMA.toFixed(1)} MA/cm²` : `電子風；J = ${currentDensityMA.toFixed(1)} MA/cm²`, '#0f172a', `${MID} ${BOLD}`)}

          <!-- 銅原子沿銅與帽層的界面被推向陽極；箭頭越長移得越多，金屬帽層把它們拉住 -->
          ${px([236, 294, 352, 410, 468, 526], [152, 210, 268]).map(x => dot(['#e07b39', '#7c2d12'], x, 243, 5.5, 1.2) + go(x + 7, 243, x + 14 + emIntensity * 34, 243, WARM, 2)).join('')}

          <!-- 空洞：從陰極通孔上方的界面往下長，長滿線厚就斷路 -->
          ${shape(['#ffffff', '#c2410c'], `M${V0} 232H${v(1)}C${v(1)} ${232 + voidDepth * 0.6} ${v(0.96)} ${232 + voidDepth} ${v(0.84)} ${232 + voidDepth}H${v(0.16)}C${v(0.04)} ${232 + voidDepth} ${V0} ${232 + voidDepth * 0.6} ${V0} 232Z`, 1.6)}
          ${line(`M${V0 + 9} ${px(206, 191)}V231`, SLATE, 1.2)}
          ${label(px(66, 18), px(201, 186), lang === 'en' ? "Void" : "空洞 (Void)", '#9a3412', BOLD)}

          <!-- 丘陵：銅在陽極端擠破帽層往上長 -->
          ${narrow ? line(`M284 184L${HX - 8} 224`, SLATE, 1.2) : ''}
          ${shape('cu', `M${HX - hillockHalf} 234C${HX - hillockHalf * 0.9} ${(232 - hillockHeight * 0.75).toFixed(1)} ${(HX - hillockHalf * 0.55).toFixed(1)} ${232 - hillockHeight} ${HX} ${232 - hillockHeight}C${(HX + hillockHalf * 0.55).toFixed(1)} ${232 - hillockHeight} ${HX + hillockHalf * 0.9} ${(232 - hillockHeight * 0.75).toFixed(1)} ${HX + hillockHalf} 234Z`, 1.6)}
          ${label(px(674, 281), px(201, 186), lang === 'en' ? "Hillock" : "丘陵 (Hillock)", '#9a3412', px(BOLD, `${END} ${BOLD}`))}

          ${label(CV + 64, 392, lang === 'en' ? 'Cathode' : '陰極', '#075985', BOLD)}
          ${label(AV - 16, 392, lang === 'en' ? 'Anode' : '陽極', '#075985', `${END} ${BOLD}`)}
          ${label(px(400, 200), px(484, 480), lang === 'en' ? `Black model: MTTF ∝ J⁻² · exp(Ea / kT) | T: ${tempC}°C (${(tempC + 273.15).toFixed(1)} K)` : `Black 方程：MTTF ∝ J⁻² · exp(Ea / kT) | 當前溫度: ${tempC}°C (${(tempC + 273.15).toFixed(1)} K)`, '#334155', MID)}`;
      };

      viewportHtml = `
        <svg viewBox="0 0 800 500" data-phone="0 10 400 478" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${lang === 'en' ? "Electromigration Live Engine" : "電遷移教學模型"}">
          <g class="wide-only">${emView(false)}</g><g class="phone-only" data-piece="0">${emView(true)}</g>
        </svg>
      `;

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch10_mttf_label}</div>
          <div class="eng-obj-metric-value" style="color: ${riskColor}; font-size: 16px;">${riskText}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Mean time to failure: uncalibrated Black-model estimate, not product qualification." : "平均失效時間：未校準 Black 模型估計，非產品合格判定。"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch10_ea_label}</div>
          <div class="eng-obj-metric-value" style="color: ${capTech === 'coru' ? 'var(--semi-teal)' : '#f59e0b'};">${ea} eV</div>
          <div class="eng-obj-metric-note">${capTech === 'coru' ? (lang === 'en' ? 'Cap mitigation is illustrated; actual interface diffusion requires validation.' : '帽層抑制作用為示意；實際界面擴散須驗證。') : (lang === 'en' ? 'The Cu/dielectric interface is a possible diffusion path.' : '銅／介電層界面是可能的擴散路徑。')}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch10_risk_label}</div>
          <div class="eng-obj-metric-value" style="color: ${riskColor}; font-size: 15px;">
            ${mttfYears >= 10.0 ? (lang === 'en' ? 'Longer model lifetime' : '較長模型壽命') : (mttfYears >= 1.0 ? (lang === 'en' ? 'Intermediate model lifetime' : '中間模型壽命') : (lang === 'en' ? 'Shorter model lifetime' : '較短模型壽命'))}
          </div>
          <div class="eng-obj-metric-note">J = ${currentDensityMA} MA/cm² · T = ${tempC}°C</div>
        </div>
      `;

      footerNote = t.ch10_em_desc;
    }

    renderEngineeringCard(container, `
      <section class="eng-obj-card" aria-labelledby="engObjCh10Title">
        <header class="eng-obj-header">
          <div class="eng-obj-badge-row">
            <span class="eng-obj-badge">${t.badge_prefix} · CH 10</span>
            <span class="eng-obj-status">${t.live_sim}</span>
          </div>
          <h2 class="eng-obj-title" id="engObjCh10Title">${t.ch10_title}</h2>
          <p class="eng-obj-subtitle">${t.ch10_sub}</p>
        </header>

        <div class="eng-obj-controls">
          <div class="eng-obj-tab-group" role="group" aria-label="${lang === 'en' ? 'Engineering views' : '工程圖視圖'}">
            <button type="button" class="eng-obj-tab ${activeTab === 'damascene' ? 'is-active' : ''}" data-tab="damascene" aria-pressed="${activeTab === 'damascene'}">${t.ch10_tab_damascene}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'superfill' ? 'is-active' : ''}" data-tab="superfill" aria-pressed="${activeTab === 'superfill'}">${t.ch10_tab_superfill}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'em' ? 'is-active' : ''}" data-tab="em" aria-pressed="${activeTab === 'em'}">${t.ch10_tab_em}</button>
          </div>
          ${controlsHtml}
        </div>

        <div class="eng-obj-viewport">
          ${viewportHtml}
        </div>

        ${stepperBarHtml}

        <div class="eng-obj-dashboard">
          ${dashboardHtml}
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'BEOL Interconnect Clauses' : '後段金屬互連條例（BEOL 關鍵）'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: var(--semi-teal);">${lang === 'en' ? 'M0 Co/Ru · Cu/ULK · RDL/UBM' : 'M0 Co/Ru · Cu/ULK · RDL/UBM'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'Barrierless Co/Ru/Mo, Cu Dual-Damascene + Air-Gap, Ultra-Thick Cu & 3D pads' : '局部無阻障 Co/Ru/Mo、雙鑲嵌銅與 Air-Gap、頂層超厚銅與 3D 鍵合墊'}</div>
          </div>
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Fuchs-Sondheimer & Black EM Law' : '奈米尺寸效應與電遷移律（物理定律）'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #0284c7;">${lang === 'en' ? 'ρ_eff ∝ ρ0·λ0/W · MTTF = A·J^-n·e^(Ea/kT)' : 'ρ_eff ∝ ρ0·λ0/W · MTTF = A·J^-n·e^(Ea/kT)'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? "Teaching overview: <15 nm material trade-offs, Elmore L² delay and Blech/EM limits; no universal Ru/Mo advantage is established." : "教學概覽：<15 nm 材料取捨、Elmore L² 延遲與 Blech／電遷移限制；不證明 Ru/Mo 普遍優於銅。"}</div>
          </div>
                  <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Failure Diagnostics & OCAP' : '現場異常診斷與防呆（異常與 OCAP）'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #d97706;">${lang === 'en' ? 'Via Open/SIV · ULK TDDB · EM Hillock' : '通孔開路／應力遷移 · ULK 介電擊穿 · 電遷移小丘'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? "Review via integrity, ULK dielectric damage and EM voiding; qualify mitigation for each process." : "檢查通孔完整性、ULK 介電層損傷與電遷移空洞；改善措施須依製程驗證。"}</div>
          </div>
        </div>

        <footer class="eng-obj-footer-note">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
          <div>${footerNote}</div>
        </footer>
      </section>
    `, t);

    // 綁定頁籤切換事件
    container.querySelectorAll('[data-tab]').forEach(btn => {
      bindEngineeringEvent(btn, 'click', () => {
        activeTab = btn.getAttribute('data-tab');
        update();
      });
    });

    // 綁定雙鑲嵌步進按鈕
    const nextBtn = container.querySelector('#damaNextBtn');
    if (nextBtn) {
      bindEngineeringEvent(nextBtn, 'click', () => {
        damaStep = (damaStep % 6) + 1;
        update();
      });
    }

    const resetBtn = container.querySelector('#damaResetBtn');
    if (resetBtn) {
      bindEngineeringEvent(resetBtn, 'click', () => {
        damaStep = 1;
        update();
      });
    }

    // 綁定 EM 模式帽層切換與滑桿事件
    if (activeTab === 'em') {
      container.querySelectorAll('[data-cap]').forEach(btn => {
        bindEngineeringEvent(btn, 'click', () => {
          capTech = btn.getAttribute('data-cap');
          update();
        });
      });

      const jSlider = container.querySelector('#jSlider');
      const tempSlider = container.querySelector('#tempSlider');
      if (jSlider) {
        bindEngineeringEvent(jSlider, 'input', e => {
          currentDensityMA = Number(e.target.value);
          update();
        });
      }
      if (tempSlider) {
        bindEngineeringEvent(tempSlider, 'input', e => {
          tempC = Number(e.target.value);
          update();
        });
      }
    }
  }

  update();
}

/**
 * ══════════════════════════════════════════════════════════════════════════════
 * 8. Ch 21 先進封裝 2.5D CoWoS 與 3D SoIC 混合鍵合模型 (Advanced Packaging)
 * ══════════════════════════════════════════════════════════════════════════════
 */
export { renderInterconnectObject as render };
