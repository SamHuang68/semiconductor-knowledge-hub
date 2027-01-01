import { renderEngineeringCard, bindEngineeringEvent, registerEngineeringCleanup, disposeEngineeringObject } from '../engineering-object-controls.js';
import { esc, svgTextLines, TEXTS } from './shared.js';

// 圖面小工具（4.5.0）：材料色與 design-tokens.css 的 --ds-mat-* 一致，[填色, 線色]
const M = { si: ['#c7d2dc', '#475569'], ox: ['#dbeafe', '#3b82f6'], gate: ['#94a3b8', '#1e293b'], cu: ['#f4b183', '#c2410c'], epi: ['#a7c4dd', '#1e3a5f'], w: ['#6e879c', '#1e3a4f'], rail: ['#c2410c', '#7c2d12'] };
const n1 = v => +(+v).toFixed(1);
const rc = (m, x, y, w, h, rx = 0, sw = 1.2) => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}"${rx ? ` rx="${rx}"` : ''} fill="${M[m][0]}" stroke="${M[m][1]}" stroke-width="${sw}"/>`;
const tx = (x, y, text, fill = '#334155', anchor = 'start', weight = 400) => `<text x="${n1(x)}" y="${n1(y)}" text-anchor="${anchor}" fill="${fill}" font-size="13" font-weight="${weight}">${String(text).includes('\n') ? svgTextLines(text, n1(x), n1(y), 16) : text}</text>`;
// 手機直排（4.9.0）：同一個繪圖函式畫兩次，第二次傳 true 換成 400 寬的位置
const both = draw => `<g class="wide-only">${draw(false)}</g><g class="phone-only">${draw(true)}</g>`;
const lead = d => `<path d="${d}" fill="none" stroke="#64748b" stroke-width="1" stroke-dasharray="3 3"/>`;
// 兩端帶箭頭的尺寸線；水平或垂直都可
const dim = (x1, y1, x2, y2, c = '#0f766e') => {
  const v = x1 === x2, tip = (x, y, s) => v ? `M${x} ${y}l-3.6 ${7 * s}h7.2z` : `M${x} ${y}l${7 * s} -3.6v7.2z`;
  return `<path d="M${n1(x1)} ${n1(y1)}L${n1(x2)} ${n1(y2)}" fill="none" stroke="${c}" stroke-width="1.5" fill="none"/><path d="${tip(n1(x1), n1(y1), 1)}${tip(n1(x2), n1(y2), -1)}" fill="${c}"/>`;
};

export function renderProcessScalingObject(container, lang = 'zh') {
  const t = TEXTS[lang] || TEXTS.zh;
  let activeTab = 'pitch'; // 'pitch' | 'dennard' | 'density'
  let activeNode = 'n3'; // 'n28' | 'n7' | 'n3' | 'a16'
  let vdd = 0.75; // 0.55 ~ 1.80 V
  let nodeLg = 14; // 2 ~ 180 nm

  function update() {
    let controlsHtml = '';
    let viewportHtml = '';
    let dashboardHtml = '';
    let footerNote = '';

    if (activeTab === 'pitch') {
      const nodes = {
        n28: { name: lang === 'en' ? '28nm Planar (2011)' : '28nm 平面電晶體（2011）', cpp: 115, mp: 90, finp: 60, height: 900, dens: '15 MTr/mm²' },
        n7: { name: lang === 'en' ? '7nm FinFET (2018)' : '7nm FinFET 節點（2018）', cpp: 57, mp: 40, finp: 27, height: 240, dens: '95 MTr/mm²' },
        n3: { name: lang === 'en' ? '3nm FinFET/GAA (2022)' : '3nm FinFET/GAA 節點（2022）', cpp: 45, mp: 23, finp: 21, height: 138, dens: '290 MTr/mm²' },
        a16: { name: lang === 'en' ? 'A16 1.6nm GAA + BSPDN (2026)' : 'A16 1.6nm GAA + 背面供電（2026）', cpp: 48, mp: 22, finp: 18, height: 110, dens: '~350 MTr/mm²' }
      };
      const cur = nodes[activeNode];
      // 4.5.0：四個節點共用同一個比例（1.5 px / nm），選不同節點時格子真的變密。俯視：灰色是閘極，銅色是 M1 金屬線。
      const nm = 1.5;
      const nameNm = { n28: 28, n7: 7, n3: 3, a16: 1.6 }[activeNode]; // 節點名稱照字面換成長度
      const cpp = cur.cpp * nm, mp = cur.mp * nm, gw = cpp * 0.28, mw = mp / 2;
      const short = nodes[activeNode].name.split(' ')[0];

      const drawPitch = narrow => {
        const left = narrow ? 4 : 36, fx = left, fy = 150, fw = narrow ? 322 : 400, fh = 262, gx0 = fx + 34, my0 = fy + 34, clip = narrow ? 'ch14PitchClipPh' : 'ch14PitchClip', wrap = narrow ? '\n' : ' ';
        const px = narrow ? 4 : 558, py = narrow ? 490 : fy, pw = narrow ? 392 : 230, pr = px + pw - 12, pc = px + pw / 2;
        const gates = Array.from({ length: Math.ceil(fw / cpp) + 1 }, (_, i) => gx0 + i * cpp), metals = Array.from({ length: Math.ceil(fh / mp) + 1 }, (_, i) => my0 + i * mp);
        return `
        ${tx(left, 74, cur.name, '#0f172a', 'start', 800)}
        ${tx(left, 93, lang === 'en' ? `Teaching examples: CPP (contacted poly pitch)${wrap}vs minimum metal pitch` : "教學例值標尺：CPP 接觸多晶矽節距 vs 最小金屬節距", '#475569')}

        <!-- 俯視格線 -->
        <defs><clipPath id="${clip}"><rect x="${fx}" y="${fy}" width="${fw}" height="${fh}"/></clipPath></defs>
        <rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" fill="#ffffff"/>
        <!-- 線條畫到框外再裁掉，外框量起來比那一段大，直排時要指定跟著第 5 段走 -->
        <g clip-path="url(#${clip})" data-piece="4">
          ${gates.map(x => rc('gate', x - gw / 2, fy - 4, gw, fh + 8)).join('')}
          ${metals.map(y => rc('cu', fx - 4, y - mw / 2, fw + 8, mw)).join('')}
        </g>
        <rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" fill="none" stroke="#94a3b8" stroke-width="1.2"/>
        <!-- 一格 = CPP × M1P；虛線是 28nm 的同一格，拿來對照 -->
        <rect x="${gx0}" y="${my0}" width="${n1(cpp)}" height="${n1(mp)}" fill="#99f6e4" fill-opacity="0.45" stroke="#0f766e" stroke-width="2.4"/>
        ${activeNode === 'n28' ? '' : `<rect x="${gx0}" y="${my0}" width="${nodes.n28.cpp * nm}" height="${nodes.n28.mp * nm}" fill="none" stroke="#0f172a" stroke-width="2" stroke-dasharray="7 4"/>
        <rect x="${gx0 + nodes.n28.cpp * nm + 5}" y="${my0 + nodes.n28.mp * nm - 20}" width="48" height="20" rx="3" fill="#ffffff" stroke="#0f172a" stroke-width="1.2"/>${tx(gx0 + nodes.n28.cpp * nm + 29, my0 + nodes.n28.mp * nm - 5.5, '28nm', '#0f172a', 'middle', 700)}`}
        <!-- CPP、M1P 各量一個節距；紅棕短棒是節點名稱照字面的長度 -->
        <path d="M${gx0},${fy - 24} V${fy - 2} M${n1(gx0 + cpp)},${fy - 24} V${fy - 2} M${fx + fw + 2},${my0} h22 M${fx + fw + 2},${n1(my0 + mp)} h22" fill="none" stroke="#0f766e" stroke-width="1"/>
        ${dim(gx0, fy - 18, gx0 + cpp, fy - 18)}
        ${tx(gx0 + cpp + 10, fy - 13, `CPP = ${cur.cpp} nm`, '#0f766e', 'start', 800)}
        <rect x="${gx0}" y="${fy - 9}" width="${n1(nameNm * nm)}" height="5" fill="#c2410c"/>
        ${dim(fx + fw + 16, my0, fx + fw + 16, my0 + mp)}
        ${tx(fx + fw + (narrow ? 25 : 28), my0 + mp / 2 + (narrow ? -3 : 5), `M1P =${wrap}${cur.mp} nm`, '#0f766e', 'start', 800)}
        <!-- 圖例 -->
        ${rc('gate', left, 424, 14, 14)}${tx(left + 20, 436, lang === 'en' ? "Vertical gate lines / poly" : "垂直閘極線 (Gate Lines / Poly)", '#334155', 'start', 700)}
        ${rc('cu', left, 445, 14, 14)}${tx(left + 20, 457, lang === 'en' ? "Minimum metal pitch (M1)" : "底層最小金屬間距 (M1 Pitch)", '#334155', 'start', 700)}
        <rect x="${left + (narrow ? 0 : 232)}" y="${narrow ? 470 : 428.5}" width="14" height="5" fill="#c2410c"/>${tx(left + (narrow ? 20 : 252), narrow ? 477 : 436, lang === 'en' ? `"${short}" read as a length` : `「${short}」照字面的長度`, '#9a3412', 'start', 700)}

        <!-- 右側：上半隨節點改變，下半是不隨節點改變的獨立示例 -->
        <rect x="${px}" y="${py}" width="${pw}" height="262" rx="6" fill="#ffffff" stroke="#94a3b8" stroke-width="1.2"/>
        ${tx(pc, py + 25, lang === 'en' ? "Node & separate examples" : "節點與獨立尺寸示例", '#0f172a', 'middle', 750)}
        <path d="M${px + 12},${py + 38} H${pr} M${px + 12},${py + 122} H${pr}" fill="none" stroke="#cbd5e1" stroke-width="1"/>
        ${tx(px + 12, py + 60, lang === 'en' ? "Node name:" : "宣傳節點名：", '#475569')}${tx(pr, py + 60, short, '#9a3412', 'end', 700)}
        <rect x="${n1(pr - nameNm * nm)}" y="${py + 68}" width="${n1(nameNm * nm)}" height="5" fill="#c2410c"/>
        ${tx(px + 12, py + 104, lang === 'en' ? "Density example:" : "密度例值：", '#475569')}${tx(pr, py + 104, cur.dens, '#0f172a', 'end', 800)}
        ${tx(px + 12, py + 146, lang === 'en' ? "Lg example:" : "Lg 獨立示例：", '#475569')}${tx(pr, py + 146, '~12 - 14 nm', '#334155', 'end', 700)}
        ${tx(px + 12, py + 170, lang === 'en' ? "Tox example:" : "Tox 獨立示例：", '#475569')}${tx(pr, py + 170, '~1.2 - 1.5 nm', '#334155', 'end', 700)}
        ${tx(px + 12, py + 194, lang === 'en' ? "Concepts:" : "概念示例：", '#475569')}${tx(pr, py + 194, 'DTCO + GAA', '#334155', 'end', 700)}
        <rect x="${px + 7}" y="${py + 216}" width="${pw - 14}" height="30" rx="4" fill="#fff1e6" stroke="#c2410c" stroke-width="1.2"/>
        ${tx(pc, py + 236, lang === 'en' ? "Node name ≠ a single dimension" : "節點名稱不等於單一物理尺寸", '#9a3412', 'middle', 700)}`;
      };

      viewportHtml = `
        <svg viewBox="0 0 800 470" data-phone="35 15 175 32 + 220 15 175 32; 405 15 175 32 + 590 15 175 32; 0 58 400 698" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${lang === 'en' ? "Process Nodes Pitch Scale Comparison" : "製程節點節距對照圖"}">
          <!-- 節點選擇快捷標籤 -->
          <g transform="translate(36, 16)">
            ${Object.keys(nodes).map((k, i) => `
              <g class="node-btn" data-node="${k}" role="button" tabindex="0" aria-pressed="${activeNode === k}" aria-label="${esc(nodes[k].name)}" style="cursor: pointer;" transform="translate(${i * 185}, 0)">
                <rect x="0" y="0" width="173" height="30" rx="4" fill="${activeNode === k ? '#ccfbf1' : '#f1f5f9'}" stroke="${activeNode === k ? '#0f766e' : '#94a3b8'}" stroke-width="${activeNode === k ? 2 : 1.2}"/>
                <text x="86.5" y="20" text-anchor="middle" fill="${activeNode === k ? '#115e59' : '#334155'}" font-size="13" font-weight="750">${nodes[k].name.split(' ')[0]}</text>
              </g>
            `).join('')}
          </g>
          ${both(drawPitch)}
        </svg>
      `;

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch14_metric_cpp}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">${cur.cpp} nm</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Center-to-center spacing of adjacent gates" : "相鄰閘極中心點物理間隔"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch14_metric_mp}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-teal);">${cur.mp} nm</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Minimum patterned metal line width + spacing" : "最嚴苛微影金屬連線線寬+間距"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch14_metric_density}</div>
          <div class="eng-obj-metric-value">${cur.dens}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Million transistors per square millimeter" : "百萬電晶體 / 平方毫米"}</div>
        </div>
      `;

      footerNote = t.ch14_pitch_desc;
    } else if (activeTab === 'dennard') {
      // 物理計算：動態功耗 vs 靜態量子穿隧漏電
      const tox = 0.03 * nodeLg + 0.6; // nm
      const fGhz = Math.min(5.2, 0.6 + 2.6 * (vdd / 1.0) * (35 / (nodeLg + 10)));
      const pDyn = Math.round(90 * Math.pow(vdd, 2) * (fGhz / 3.0) * Math.pow(28 / nodeLg, 0.55));
      const iTunnel = 420 * Math.exp(-1.55 * tox);
      const iSubth = 15 * Math.pow(10, -(0.32 / 0.08) * (vdd / 1.0));
      const pLeak = Math.round((iTunnel + iSubth) * vdd * (28 / nodeLg));
      const pTotal = pDyn + pLeak;
      const powerDensity = Math.round(15 + (pTotal / 110) * 65); // W/cm²
      const dynPercent = Math.round((pDyn / (pDyn + pLeak)) * 100);
      const leakPercent = 100 - dynPercent;
      const isPowerWall = nodeLg < 65 && powerDensity > 40;

      controlsHtml = `
        <div class="eng-obj-slider-cluster">
          <div class="eng-obj-slider-unit">
            <div class="eng-obj-slider-header">
              <span class="eng-obj-slider-label">${t.ch14_vdd_slider}</span>
              <span class="eng-obj-slider-val" id="vddVal">${vdd.toFixed(2)} V</span>
            </div>
            <input type="range" class="eng-obj-slider" id="vddSlider" min="0.55" max="1.80" step="0.05" value="${vdd}" aria-label="${lang === 'en' ? "Supply Voltage" : "供電電壓"}">
          </div>
          <div class="eng-obj-slider-unit">
            <div class="eng-obj-slider-header">
              <span class="eng-obj-slider-label">${t.ch14_lg_slider}</span>
              <span class="eng-obj-slider-val" id="lgVal">${nodeLg} nm</span>
            </div>
            <input type="range" class="eng-obj-slider" id="lgSlider" min="2" max="180" step="2" value="${nodeLg}" aria-label="${lang === 'en' ? "Feature Node Lg" : "物理特徵尺寸 Lg"}">
          </div>
        </div>
      `;

      // 4.5.0：橫軸每十年等距。電壓曲線按對數刻度算，滑桿選的 Vdd 與 Lg 畫成一點，落在曲線上方就是電壓降不下來。
      const dennard = narrow => {
        const ax = narrow ? 14 : 50, wrap = narrow ? '\n' : ' '; // 座標軸的位置；窄版的曲線名稱折成兩行
        const X = year => narrow ? 38 + (year - 1985) * 6.4 : 74 + (year - 1985) * 8.2;
        const yearOf = lg => { // 節點尺寸換成年份：沿用橫軸五個刻度，對數內插
          const t = [[1500, 1985], [350, 1995], [65, 2005], [14, 2015], [2, 2025]], i = Math.max(1, t.findIndex(([n]) => lg >= n));
          const [a, b] = [t[i - 1], t[i]];
          return a[1] + (b[1] - a[1]) * Math.log(a[0] / lg) / Math.log(a[0] / b[0]);
        };
        const Yv = v => 78 + Math.log(5 / v) / Math.log(5 / 0.7) * 146; // 5 V → 78，0.7 V → 224
        const wall = X(2006), mx = X(yearOf(nodeLg)), my = Yv(vdd);
        const curves = [
          { c: '#166534', d: `M${X(1985)},286 L${X(2025)},62`, y: 66, label: lang === 'en' ? `Transistors${wrap}(Moore's law)` : `電晶體數${wrap}(摩爾定律)` },
          { c: '#be185d', d: `M${X(1985)},302 L${X(1997)},296 C${X(2004)},290 ${X(2008)},262 ${X(2025)},112`, y: 116, dash: true, label: lang === 'en' ? `Leakage${wrap}(tunneling rise)` : `靜態漏電${narrow ? wrap : ''}（穿隧上升）` },
          { c: '#075985', d: `M${X(1985)},296 L${X(1995)},252 L${X(2004.5)},172 Q${wall},158 ${X(2009)},157 L${X(2025)},155`, y: 159, label: lang === 'en' ? `Clock limit${wrap}(~4 GHz)` : `主頻極限${wrap}(~4 GHz)` },
          { c: '#b45309', d: `M${X(1985)},${n1(Yv(5))} L${X(1995)},${n1(Yv(3.3))} L${X(2005)},${n1(Yv(1.2))} L${X(2015)},${n1(Yv(0.8))} L${X(2025)},${n1(Yv(0.7))}`, y: narrow ? 212 : 228, label: lang === 'en' ? `Supply${wrap}(~0.7 V floor)` : `工作電壓${wrap}(止步 ~0.7V)` }
        ];
        // 右側晶片小圖：線寬越小電晶體越密，功率密度越高底色越熱（對數刻度，10 ~ 4000 W/cm²）
        const heat = Math.min(1, Math.log(powerDensity / 10) / Math.log(400));
        const mix = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
        const chipFill = heat < 0.5 ? mix('#dbe3ea', '#fed7aa', heat * 2) : mix('#fed7aa', '#fb923c', heat * 2 - 1);
        const grid = Math.round(3 + 10 * Math.log(180 / nodeLg) / Math.log(90)), cell = 78 / grid;
        const waves = Math.round(heat * 6);
        const hot = '#c2410c', ok = '#0f766e', tone = isPowerWall ? hot : ok, toneInk = isPowerWall ? '#9a3412' : ok;

        // 右側欄的位置：寬版由上到下；窄版晶片在左、兩條長條在右，和滑桿同時看得到
        const p = narrow ? { x: 4, y: 354, w: 392, h: 164, tx: 250, ty: 374, ch: [59, 385], bl: 116, bw: 268, d: 412, k: 412, by: 418, e: 454, v: 454, gy: 460, s: [16, 'start', 510], f: [384, 'end', 510] }
          : { x: 600, y: 12, w: 190, h: 366, tx: 695, ty: 32, ch: [695, 103], bl: 612, bw: 166, d: 212, k: 247, by: 218, e: 266, v: 283, gy: 289, s: [695, 'middle', 341], f: [695, 'middle', 361] };
        const [chx, chy] = p.ch, br = p.bl + p.bw, gauge = w => p.bl + p.bw * Math.log(w / 10) / Math.log(400);
        return `
          <!-- 縮放終結之後的年代 -->
          <rect x="${n1(wall)}" y="44" width="${n1(X(2025) - wall)}" height="266" fill="#fff1e6"/>
          <path d="M${ax},40 V310 H${X(2025) + 6}" fill="none" stroke="#5b6b80" stroke-width="1.6"/>
          <path d="M${ax - 3.5},42 L${ax},33 L${ax + 3.5},42 Z" fill="#5b6b80"/>
          ${tx(narrow ? 4 : 36, 24, lang === 'en' ? "Normalized metrics (log scale)" : "標準化指標 (Log Scale)", '#475569')}
          ${tx(narrow ? 322 : (ax + X(2025)) / 2, narrow ? 338 : 368, lang === 'en' ? "Year / node" : "年份 / 節點", '#475569', narrow ? 'start' : 'middle')}
          ${[['1985', '1.5µm'], ['1995', '350nm'], ['2005', '65nm'], ['2015', '14nm'], ['2025', '2nm']].map(([y, node]) => `
            <path d="M${X(+y)},310 v6" fill="none" stroke="#46566c" stroke-width="1.5"/>
            ${tx(X(+y), 330, y, '#334155', 'middle')}${tx(X(+y), 346, node, '#475569', 'middle')}`).join('')}

          <!-- 2006 年起電壓不再跟著尺寸縮小 -->
          <path d="M${n1(wall)},44 V310" fill="none" stroke="${hot}" stroke-width="2" stroke-dasharray="6 4"/>
          ${tx(wall - 8, 60, lang === 'en' ? "Dennard ends" : "Dennard 縮放終結", '#9a3412', 'end', 800)}
          ${curves.map(c => `<path d="${c.d}" fill="none" stroke="${c.c}" stroke-width="2.6" stroke-linejoin="round"${c.dash ? ' stroke-dasharray="5 4"' : ''}/><text class="ch14-curve-label" x="${X(2025) + (narrow ? 10 : 12)}" y="${c.y}" fill="${c.c === '#b45309' ? '#9a3412' : c.c}" font-size="13" font-weight="700">${narrow ? svgTextLines(c.label, X(2025) + (narrow ? 10 : 12), c.y, 16) : c.label}</text>`).join('')}

          <!-- 滑桿目前選的工作點 -->
          <path d="M${n1(mx)},${n1(my)} V310 M${ax},${n1(my)} H${n1(mx)}" fill="none" stroke="#0f172a" stroke-width="1" stroke-dasharray="2 3"/>
          <circle cx="${n1(mx)}" cy="${n1(my)}" r="5.5" fill="#ffffff" stroke="#0f172a" stroke-width="2.4"/>
          <rect x="${n1(mx - 26)}" y="289" width="52" height="19" rx="3" fill="#ffffff" stroke="#0f172a" stroke-width="1"/>${tx(mx, 303, `${nodeLg} nm`, '#0f172a', 'middle', 700)}
          <rect x="${ax + 3}" y="${n1(my - 9.5)}" width="52" height="19" rx="3" fill="#ffffff" stroke="#0f172a" stroke-width="1"/>${tx(ax + 29, my + 4.5, `${vdd.toFixed(2)} V`, '#0f172a', 'middle', 700)}

          <!-- 右側：晶片小圖、功耗組成、功率密度 -->
          <rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="6" fill="#ffffff" stroke="${tone}" stroke-width="1.6"/>
          ${tx(p.tx, p.ty, lang === 'en' ? "Teaching-model power split" : "教學模型功耗組成", '#0f172a', 'middle', 750)}
          <text x="${p.tx}" y="${p.ty + 17}" text-anchor="middle" fill="#475569" font-size="13">${svgTextLines(lang === 'en' ? `Illustrative example,${narrow ? ' ' : '\n'}not measured data` : `示意例值，${narrow ? '' : '\n'}非實測數據`, p.tx, p.ty + 17, 16)}</text>
          ${Array.from({ length: waves }, (_, i) => `<path d="M${n1(chx + (i - (waves - 1) / 2) * 16)},${chy - 5} c-5,-5 5,-10 0,-16" fill="none" stroke="${hot}" stroke-width="1.8" stroke-linecap="round"/>`).join('')}
          <rect x="${chx - 45}" y="${chy}" width="90" height="90" rx="3" fill="${chipFill}" stroke="#475569" stroke-width="1.4"/>
          ${Array.from({ length: grid * grid }, (_, i) => `<rect x="${n1(chx - 39 + (i % grid) * cell + cell * 0.2)}" y="${n1(chy + 6 + Math.floor(i / grid) * cell + cell * 0.2)}" width="${n1(cell * 0.6)}" height="${n1(cell * 0.6)}" fill="#5b6b80"/>`).join('')}
          <!-- 動態與漏電的比例：總長固定 -->
          ${tx(p.bl, p.d, `${lang === 'en' ? "Dynamic:" : "動態:"} ${dynPercent}%`, ok, 'start', 700)}
          ${tx(br, p.k, `${lang === 'en' ? "Leakage:" : "漏電:"} ${leakPercent}%`, '#be185d', 'end', 700)}
          <rect x="${p.bl}" y="${p.by}" width="${p.bw}" height="14" fill="#fbcfe8" stroke="#be185d" stroke-width="1.2"/>
          <rect x="${p.bl}" y="${p.by}" width="${n1(p.bw * dynPercent / 100)}" height="14" fill="#99f6e4" stroke="${ok}" stroke-width="1.2"/>
          <!-- 功率密度：對數刻度，兩個刻度是模型用到的 40 與 80 -->
          ${tx(p.bl, p.e, lang === 'en' ? "Model estimate (log scale):" : "模型估算（對數刻度）：", '#475569')}
          ${tx(br, p.v, `${powerDensity} W/cm²`, toneInk, 'end', 800)}
          <rect x="${p.bl}" y="${p.gy}" width="${p.bw}" height="10" fill="#f1f5f9" stroke="#94a3b8" stroke-width="1"/>
          <rect x="${p.bl}" y="${p.gy}" width="${n1(gauge(Math.max(10, powerDensity)) - p.bl)}" height="10" fill="${tone}"/>
          ${[40, 80].map(v => `<path d="M${n1(gauge(v))},${p.gy - 3} v17" fill="none" stroke="#0f172a" stroke-width="1.4"/>${tx(gauge(v), p.gy + 27, v, '#334155', 'middle')}`).join('')}
          ${tx(p.s[0], p.s[2], isPowerWall ? (lang === 'en' ? 'Model condition met' : '符合模型條件') : (lang === 'en' ? 'Model condition unmet' : '未符合模型條件'), toneInk, p.s[1], 750)}
          ${tx(p.f[0], p.f[2], `${lang === 'en' ? "Model frequency:" : "模型頻率："} ~${fGhz.toFixed(1)} GHz`, '#475569', p.f[1])}`;
      };

      viewportHtml = `
        <svg viewBox="0 0 800 390" data-phone="0 10 400 510" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${lang === 'en' ? "Dennard Scaling Breakdown Curve Live Engine" : "Dennard 縮放與功耗變化圖"}">
          ${both(dennard)}
        </svg>
      `;

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch14_scaling_status}</div>
          <div class="eng-obj-metric-value" style="color: ${isPowerWall ? '#ef4444' : 'var(--semi-teal)'}; font-size: 15px;">
            ${isPowerWall ? (lang === 'en' ? 'Model condition met' : '符合教學模型條件') : (lang === 'en' ? 'Model condition unmet' : '未符合教學模型條件')}
          </div>
          <div class="eng-obj-metric-note">${isPowerWall ? (lang === 'en' ? 'Lg < 65 nm and model power density > 40 W/cm²; illustrative thresholds, not thermal limits.' : 'Lg < 65 nm 且模型功率密度 > 40 W/cm²；僅教學門檻，非散熱極限。') : (lang === 'en' ? 'The combined model condition is not met; this is not a cooling-safety assessment.' : '未同時符合模型條件；這不是散熱安全判定。')}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch14_power_density}</div>
          <div class="eng-obj-metric-value" style="color: ${isPowerWall ? '#f59e0b' : 'var(--semi-blue-dark)'};">${powerDensity} W / cm²</div>
          <div class="eng-obj-metric-note">${powerDensity > 80 ? (lang === 'en' ? 'Model estimate > 80 W/cm²; uncalibrated and not a cooling limit.' : '模型估算 > 80 W/cm²；未校準，非散熱極限。') : (lang === 'en' ? 'Model estimate ≤ 80 W/cm²; uncalibrated and not a cooling limit.' : '模型估算 ≤ 80 W/cm²；未校準，非散熱極限。')}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Compute architecture shift" : "運算力架構轉向"}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-teal);">${lang === 'en' ? "Heterogeneous multicore + 3D" : "多核異質 + 3D 堆疊"}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "From single-core clock scaling to parallel chiplets" : "由單核頻率狂飆走向平行小晶片 (Chiplet)"}</div>
        </div>
      `;

      footerNote = t.ch14_dennard_desc;
    } else {
      // density 模式
      // 4.5.0：三個標準單元用同一個比例（0.345 px / nm）站在同一條基線上，高度就是 810 : 240 : 110。
      // 寬度取三個 CPP（與上一個分頁的例值相同）。前兩代的電源軌佔住上下兩緣；5T 的電源軌搬到矽的背面，正面五條都是訊號線。
      const nm = 0.345, zoom = 4;
      const drawDensity = narrow => {
        const base = narrow ? 304 : 334, wrap = narrow ? '\n' : ' ';
        const cells = [
          { x: narrow ? 80 : 122, t: 9, p: 90, cpp: 115, name: lang === 'en' ? '9-Track (28nm)' : '9 軌標準單元（28nm）' },
          { x: narrow ? 226 : 318, t: 6, p: 40, cpp: 57, name: lang === 'en' ? '6-Track (7nm/5nm)' : '6 軌標準單元（7nm/5nm）' },
          { x: narrow ? 335 : 474, t: 5, p: 22, cpp: 48, name: lang === 'en' ? "N2/A16: 5T example" : "N2/A16：5T 示意", back: true }
        ];
        const drawCell = (c, k, left, bottom) => { // k：px / nm
          const h = c.t * c.p * k, w = 3 * c.cpp * k, lw = c.p * k * 0.5, y0 = bottom - h;
          const tracks = c.back ? Array.from({ length: c.t }, (_, i) => y0 + (i + 0.5) * c.p * k) : Array.from({ length: c.t - 1 }, (_, i) => y0 + (i + 1) * c.p * k);
          const rail = y => `<rect x="${n1(left)}" y="${n1(y - lw * 0.7)}" width="${n1(w)}" height="${n1(lw * 1.4)}" fill="#c2410c" stroke="#7c2d12" stroke-width="1"/>`;
          return `<rect x="${n1(left)}" y="${n1(y0)}" width="${n1(w)}" height="${n1(h)}" fill="#ffffff" stroke="#475569" stroke-width="1.2"/>
            ${[0, 1, 2].map(i => rc('gate', left + (i + 0.5) * c.cpp * k - c.cpp * k * 0.14, y0, c.cpp * k * 0.28, h, 0, 0.8)).join('')}
            ${tracks.map(y => rc('cu', left, y - lw / 2, w, lw, 0, 0.8)).join('')}${c.back ? '' : rail(y0) + rail(bottom)}`;
        };
        const [c1, , c3] = cells, zk = nm * zoom, zw = 3 * c3.cpp * zk, zh = c3.t * c3.p * zk, zx = (narrow ? 396 : 776) - zw, zy = narrow ? 386 : 66;
        const sLeft = c3.x - 1.5 * c3.cpp * nm, sTop = base - c3.t * c3.p * nm, sBase = narrow ? base : sTop;
        // 切面沿兩條閘極之間（源極／汲極）切開：寬度等於單元高度，五條金屬線的間距和俯視圖相同
        const cutX = zx + c3.cpp * zk, pitch = c3.p * zk, secX = narrow ? 14 : zx + (zw - zh) / 2, secY = narrow ? 406 : zy + zh + 34, wire = i => secX + pitch * (i + 0.5);
        const epiW = pitch * 1.5, epiL = wire(0.5) - epiW / 2, epiR = wire(3.5) - epiW / 2, viaX = wire(3.5);

        return `
          ${tx(narrow ? 166 : 24, narrow ? 78 : 28, lang === 'en' ? `Standard cell height${wrap}= track count × metal pitch (M1P)` : `邏輯標準單元高度 (Cell Height)${wrap}= Track 軌道數 × Metal Pitch (M1P)`, '#0f172a', 'start', 750)}
          <path d="M${narrow ? 4 : 24},${base} H${narrow ? 396 : zx - 22}" fill="none" stroke="#94a3b8" stroke-width="1.2"/>
          ${cells.map(c => {
            const h = c.t * c.p * nm, w = 3 * c.cpp * nm, left = c.x - w / 2;
            const ny = !narrow ? 364 : c === c1 ? base + 28 : base - h - (c === c3 ? 45 : 58); // 窄版的矮單元名稱寫在單元上方，下方留給放大圖
            return `${drawCell(c, nm, left, base)}
            ${dim(left - 14, base - h, left - 14, base)}
            ${tx(c.x, ny, c.name, '#0f172a', 'middle', 750)}
            <text x="${c.x}" y="${ny + 20}" text-anchor="middle" fill="#0f766e" font-size="13" font-weight="700">${svgTextLines(`${lang === 'en' ? 'Cell Height' : '單元高度'}\n= ${c.t} × ${c.p} = ${c.t * c.p} nm`, c.x, ny + 20, 17)}</text>`;
          }).join('')}
          ${lead(`M${n1(c1.x + 1.5 * c1.cpp * nm + 2)},${n1(base - c1.t * c1.p * nm)} h16`)}${tx(c1.x + 1.5 * c1.cpp * nm + 22, base - c1.t * c1.p * nm + 4, lang === 'en' ? 'Power rail' : '電源軌', '#9a3412', 'start', 700)}

          <!-- 最小的單元放大：一張是俯視，一張是切面 -->
          ${lead(`M${n1(sLeft)},${n1(sBase)} L${n1(zx)},${zy} M${n1(sLeft + 3 * c3.cpp * nm)},${base} L${n1(narrow ? zx + zw : zx)},${n1(narrow ? zy : zy + zh)}`)}
          ${drawCell(c3, zk, zx, zy + zh)}
          <path d="M${n1(cutX)},${n1(zy + zh + 6)} V${zy - 6}" fill="none" stroke="#0f172a" stroke-width="1.6" stroke-dasharray="8 3 2 3"/>
          ${lead(narrow ? `M${n1(cutX)},${n1(zy + zh + 8)} V${secY + 147} H${n1(secX + zh / 2)} V${secY + 137}` : `M${n1(cutX)},${n1(zy + zh + 8)} V${secY - 9}`)}
          ${rc('ox', secX, secY - 7, zh, 56)}
          ${Array.from({ length: c3.t }, (_, i) => rc('cu', wire(i) - pitch / 4, secY, pitch / 2, 13)).join('')}
          ${rc('w', wire(1) - 5, secY + 13, 10, 13)}
          ${rc('si', secX, secY + 49, zh, 32)}
          ${rc('epi', epiL, secY + 26, epiW, 23)}${rc('epi', epiR, secY + 26, epiW, 23)}
          <!-- 背面的電源孔穿過整片矽，頂到其中一塊源極／汲極的底面 -->
          ${rc('rail', viaX - 7, secY + 49, 14, 44)}
          ${rc('rail', secX, secY + 92, zh, 18)}
          ${tx(secX + zh / 2, secY + 130, lang === 'en' ? "BSPDN example (unverified)" : "背面供電示意（未核實）", '#9a3412', 'middle', 700)}`;
      };

      viewportHtml = `
        <svg viewBox="0 0 800 410" data-phone="0 14 400 546" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${lang === 'en' ? "Standard Cell Track Height and Density Calculation" : "標準單元軌道高度與密度計算"}">
          ${both(drawDensity)}
        </svg>
      `;

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Standard-cell track evolution" : "標準單元軌道演進"}</div>
          <div class="eng-obj-metric-value">9T → 6T → 5T</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "DTCO (design-technology co-optimization)" : "DTCO（設計與製程協同優化）"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "BSPDN teaching example (unverified)" : "BSPDN 教學示例（未核實）"}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-teal);">${lang === 'en' ? "+ 15% frequency / -20% area" : "+ 15% 頻率 / -20% 面積"}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Original illustrative percentages; baseline and conditions are unverified. Backside routing is schematic, not a node-specific performance guarantee." : "原教學百分比的比較基準與條件未核實；背面佈線僅示意，非特定節點效能保證。"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Cell-height reduction" : "單元高度壓縮比"}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">${lang === 'en' ? "&gt; 85% reduction" : "&gt; 85% 縮小"}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Teaching example: 810nm (28nm) to 110nm (N2); node mapping is unverified." : "教學示例：810nm (28nm) 至 110nm (N2)；節點對應未核實。"}</div>
        </div>
      `;

      footerNote = t.ch14_density_desc;
    }

    renderEngineeringCard(container, `
      <section class="eng-obj-card" aria-labelledby="engObjCh14Title">
        <header class="eng-obj-header">
          <div class="eng-obj-badge-row">
            <span class="eng-obj-badge">${t.badge_prefix} · CH 14</span>
            <span class="eng-obj-status">${t.live_sim}</span>
          </div>
          <h2 class="eng-obj-title" id="engObjCh14Title">${t.ch14_title}</h2>
          <p class="eng-obj-subtitle">${t.ch14_sub}</p>
        </header>

        <div class="eng-obj-controls">
          <div class="eng-obj-tab-group" role="group" aria-label="${lang === 'en' ? 'Engineering views' : '工程圖視圖'}">
            <button type="button" class="eng-obj-tab ${activeTab === 'pitch' ? 'is-active' : ''}" data-tab="pitch" aria-pressed="${activeTab === 'pitch'}">${t.ch14_tab_pitch}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'dennard' ? 'is-active' : ''}" data-tab="dennard" aria-pressed="${activeTab === 'dennard'}">${t.ch14_tab_dennard}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'density' ? 'is-active' : ''}" data-tab="density" aria-pressed="${activeTab === 'density'}">${t.ch14_tab_density}</button>
          </div>
          ${controlsHtml}
        </div>

        <div class="eng-obj-viewport">
          ${viewportHtml}
        </div>

        <div class="eng-obj-dashboard">
          ${dashboardHtml}
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'True Scaling & DTCO/STCO Clauses' : '微縮標尺與 DTCO/STCO 條例'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: var(--semi-teal);">${lang === 'en' ? 'CPP · M1P · 6T/5T · DTCO · STCO' : 'CPP · M1P · 6T/5T · DTCO · STCO'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'CPP gate pitch, M1P metal pitch, 5T cells, DTCO (BPR/BSPDN) & STCO 3D chiplets' : 'CPP 閘極節距、M1P 金屬節距、5T 單元、DTCO (BPR/BSPDN) 與 STCO 3D 小晶片'}</div>
          </div>
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Standard-Cell Area & Dark-Silicon Law' : '標準單元面積與後丹納德定律（縮放定律）'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #0284c7;">${lang === 'en' ? 'A_cell = N_CPP·CPP·N_T·M1P · P = αCV²f + V·I_leak' : 'A_cell = N_CPP·CPP·N_T·M1P · P = αCV²f + V·I_leak'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'CPP×M1P sets true density; dark silicon drives BSPDN & 3D STCO' : 'CPP×M1P 決定真實密度，暗矽效應催生 BSPDN 與 STCO 3D 小晶片'}</div>
          </div>
                  <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Failure Diagnostics & OCAP' : '現場異常診斷與防呆（異常與 OCAP）'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #d97706;">${lang === 'en' ? 'Pin Deadlock · Ru/Mo RC · MEEF/EPE' : '腳位繞線死結 · Ru/Mo 電阻牆 · MEEF／邊緣放置誤差'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'Solves low-track routing deadlock via BSPDN, Ru/Mo RC wall & High-NA MEEF' : '以背面供電解放矮單元繞線死結、短自由程金屬突破 RC 牆與 High-NA 壓低 MEEF'}</div>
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

    // 綁定節點切換事件 (pitch 模式)
    container.querySelectorAll('.node-btn').forEach(btn => {
      const selectNode = () => {
        const restoreFocus = btn === btn.ownerDocument.activeElement;
        activeNode = btn.getAttribute('data-node');
        update();
        if (restoreFocus) container.querySelector(`.node-btn[data-node="${activeNode}"]`)?.focus();
      };
      bindEngineeringEvent(btn, 'click', selectNode);
      bindEngineeringEvent(btn, 'keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          selectNode();
        }
      });
    });

    // 綁定 Dennard 物理滑桿事件
    if (activeTab === 'dennard') {
      const vSlider = container.querySelector('#vddSlider');
      const lSlider = container.querySelector('#lgSlider');
      if (vSlider) {
        bindEngineeringEvent(vSlider, 'input', e => {
          vdd = Number(e.target.value);
          update();
        });
      }
      if (lSlider) {
        bindEngineeringEvent(lSlider, 'input', e => {
          nodeLg = Number(e.target.value);
          update();
        });
      }
    }
  }

  update();
}

/**
 * ══════════════════════════════════════════════════════════════════════════════
 * 23. Ch 18 晶圓廠 OCAP 應變處置樹、重工判定矩陣與防堵追溯模型 (Excursion Control)
 * ══════════════════════════════════════════════════════════════════════════════
 */
export { renderProcessScalingObject as render };
