import { renderEngineeringCard, bindEngineeringEvent, registerEngineeringCleanup, disposeEngineeringObject } from '../engineering-object-controls.js';
import { esc, svgTextLines, TEXTS } from './shared.js';

import { SLATE, TEAL, WARM, BLUE, VIOLET, box, shape, dot, oval, line, go, disc, wafer, balls, axes, plot } from '../pictorials/scenes.js';

// 依寬度斷行（全形字 1、半形字 0.56），英文單字不切開（「Class 1」這類帶號碼的也不拆），列出的中文詞也不拆，標點不放行首；原有的換行合併後重排
const fitLines = (text, width) => {
  const lines = [''];
  let used = 0;
  for (const token of text.replace(/([，、。；])\n/g, '$1').match(/[\x21-\x7eσ]+(?: \d[\x21-\x7eσ]*)? ?|薄膜沉積|電漿蝕刻|先進封裝|運動學|./g)) {
    const w = [...token.trimEnd()].reduce((sum, c) => sum + (c.charCodeAt(0) < 128 ? 0.56 : 1), 0);
    if (used + w > width && !/^[，、。；）]/.test(token)) { lines.push(''); used = 0; }
    if (token !== ' ' || used) { lines[lines.length - 1] += token; used += w + (token.endsWith(' ') ? 0.3 : 0); }
  }
  return lines;
};

// 四個階梯上擺的東西，每張 164 × 84，底邊就是踏面
const LEVEL_ART = [
  // 晶棒、切出來的晶圓、一顆電晶體
  () => shape('si', 'M10 26L23 8L27 0H31L35 8L48 26V80A19 5 0 0 1 10 80Z') + line('M10 26A19 5 0 0 0 48 26', SLATE, 1.2) + disc(82, 72, 26) + disc(82, 60, 26) + disc(82, 48, 26)
    + box('si', 116, 64, 48, 20) + shape('dopN', 'M118 64H131V70Q131 74 127 74H118Z') + shape('dopN', 'M149 64H162V74H153Q149 74 149 70Z') + box('ox', 131, 61, 18, 3) + box('poly', 131, 46, 18, 15),
  // 曝光、長膜與電漿蝕刻
  () => box('dark', 2, 6, 16, 5) + box('dark', 34, 6, 16, 5) + shape(['#dbeafe', null], 'M18 11H34L46 30H6ZM6 34H46L30 62H22Z') + oval('glass', 26, 32, 22, 5) + box('si', 0, 70, 52, 14) + box('res', 0, 62, 52, 8) + box('hot', 21, 62, 10, 8)
    + box('steel', 64, 4, 100, 80, 4) + box(['#ffffff', SLATE], 71, 11, 86, 66, 2) + box('dark', 82, 11, 64, 7, 1) + shape(['#ddd6fe', null], 'M80 22H148V38H80Z') + [90, 102, 114, 126, 138].map(x => go(x, 38, x, 56, VIOLET, 1.3)).join('')
    + box('ox', 84, 58, 60, 5) + box('si', 84, 63, 60, 5) + box('dark', 78, 68, 72, 6, 1),
  // 晶圓圖上的缺陷群，和一張出現離群點的管制圖
  () => wafer(38, 43, 38, 9, (i, j) => (i > 4 && j < 4 && i - j > 2 ? 'hot' : 'die')) + box(['#ffffff', SLATE], 86, 8, 78, 74, 3) + line('M92 22H158M92 66H158', WARM, 1.4, '5 3') + line('M92 44H158', '#94a3b8', 1.2)
    + line('M95 46L104 38L113 50L122 42L131 48L140 36L150 14', SLATE, 1.5) + [[95, 46], [104, 38], [113, 50], [122, 42], [131, 48], [140, 36]].map(([x, y]) => dot([SLATE, SLATE], x, y, 2.3, 0)).join('') + dot([WARM, WARM], 150, 14, 3.8, 0),
  // 2.5D 封裝：處理器居中、兩側記憶體堆疊，共用中介層與基板
  () => [6, 124].map(x => [0, 1, 2, 3].map(i => box('hbm', x, 14 + i * 9, 34, 7, 1)).join('') + [9, 17, 25].map(d => box('cu', x + d - 1.2, 14, 2.4, 34, 0, 0.6)).join('') + balls(x, 52, 34, 5, 1.9, 'cu')).join('')
    + box('die', 48, 32, 68, 17, 1) + balls(48, 52, 68, 9, 1.9, 'cu') + box('si', 2, 55, 160, 8) + balls(2, 66, 160, 14, 2.8) + box('board', -2, 69, 168, 9, 1) + balls(-2, 81, 168, 11, 3)
];

// 四本書封面上的圖，每張 52 × 50
const BOOK_ART = [
  // 能帶圖：接面兩側的能帶彎曲，中間一條水平費米能階
  () => line('M2 8H16C28 8 26 24 38 24H50M2 30H16C28 30 26 46 38 46H50', BLUE, 2.2) + line('M2 25H50', WARM, 1.4, '4 3') + dot(['#ffffff', BLUE], 45, 19, 2.8, 1.3) + dot(['#ffffff', WARM], 7, 35, 2.8, 1.3),
  // 製程腔體：氣體噴頭、電漿、載台上的晶圓
  () => box('steel', 2, 2, 48, 46, 4) + box(['#ffffff', SLATE], 7, 7, 38, 36, 2) + box('dark', 13, 7, 26, 5) + shape(['#ddd6fe', null], 'M12 15H40V26H12Z') + go(20, 25, 20, 33, VIOLET, 1.1) + go(32, 25, 32, 33, VIOLET, 1.1) + box('si', 13, 34, 26, 3) + box('dark', 17, 37, 18, 6),
  // CMOS 剖面：同一塊矽上兩顆電晶體，中間用淺溝槽隔開
  () => box('si', 0, 26, 52, 22) + box('ox', 23, 26, 6, 12) + [[2, 'dopN'], [15, 'dopN'], [31, 'dopP'], [44, 'dopP']].map(([x, m]) => box(m, x, 26, 6, 7)).join('') + [8, 37].map(x => box('ox', x, 23, 7, 3, 0, 0.8) + box('poly', x, 10, 7, 13)).join(''),
  // 四點探針：外側兩針通電流、內側兩針量電壓
  () => disc(26, 38, 25) + box('dark', 8, 2, 36, 8, 2) + [13, 22, 31, 40].map((x, i) => shape([i % 3 ? '#94a3b8' : '#f59e0b', SLATE], `M${x - 2} 10H${x + 2}V28L${x} 37L${x - 2} 28Z`, 1)).join('')
];

// 四個思維各兩三個小圖，每張 356 × 92
const MINDSET_ART = [
  // 穿隧（波穿過位障後變小）、Arrhenius 直線、CMP 的壓力與速度
  () => box('low', 46, 12, 18, 66) + line(`M0 45${Array.from({ length: 23 }, (_, i) => `L${i * 2} ${(45 - 13 * Math.sin(i * 0.785)).toFixed(1)}`).join('')}`, VIOLET, 2) + line('M46 32Q50 42 64 43', VIOLET, 1.6, '3 2.5') + line(`M64 45${Array.from({ length: 20 }, (_, i) => `L${64 + i * 2} ${(45 - 3.6 * Math.sin(i * 0.785)).toFixed(1)}`).join('')}`, VIOLET, 2) + line('M0 78H104', SLATE, 1.4)
    + axes(132, 12, 80, 66) + line('M140 24L204 70', TEAL, 2.4) + [[148, 28], [164, 43], [180, 52], [196, 66]].map(([x, y]) => dot(['#ffffff', TEAL], x, y, 3.2, 1.6)).join('')
    + shape(['#94a3b8', SLATE], 'M236 66V73A58 13 0 0 0 352 73V66Z') + oval(['#cbd5e1', SLATE], 294, 66, 58, 13) + shape('si', 'M272 58V62A24 6 0 0 0 320 62V58Z') + shape('steel', 'M270 46V57A26 6.5 0 0 0 322 57V46Z') + oval('steel', 296, 46, 26, 6.5)
    + go(296, 8, 296, 44, WARM, 3) + go(252, 72, 278, 77, TEAL, 2),
  // 一片晶圓上的大量晶粒，彙整成一條離規格界限很遠的分佈
  () => wafer(58, 46, 44, 15) + go(112, 46, 146, 46, TEAL, 2.4) + shape(['#ccfbf1', null], `M202 80${Array.from({ length: 41 }, (_, i) => `L${(202 + i * 2.4).toFixed(1)} ${(80 - 66 * Math.exp(-(((i - 20) / 6.67) ** 2) / 2)).toFixed(1)}`).join('')}Z`)
    + plot(170, 14, 160, 66, u => Math.exp(-(((u - 0.5) / 0.1) ** 2) / 2), TEAL, 2.2) + line('M160 80H344', SLATE, 1.5) + line('M170 8V80M330 8V80', WARM, 1.8, '5 3'),
  // 光阻線寬轉移到下層時被側壁的鈍化膜加寬；封裝彎曲把應力帶進電晶體
  () => box('si', 0, 74, 66, 14) + box('ox', 0, 52, 66, 22) + box('res', 22, 26, 22, 26) + line('M22 18V8M44 18V8', SLATE, 1.2) + line('M22 13H44', TEAL, 2) + go(72, 58, 90, 58, TEAL, 2.2)
    + box('si', 96, 74, 66, 14) + shape('ox', 'M114 74L117 52H141L144 74Z') + box('res', 118, 34, 22, 18) + shape('nit', 'M114 74L117 34H121V52H119L118 74Z', 0.9) + shape('nit', 'M144 74L141 34H137V52H139L140 74Z', 0.9) + line('M114 26V8M144 26V8', SLATE, 1.2) + line('M114 13H144', WARM, 2)
    // 右半：基板受熱翹曲，黏在上面的晶粒跟著彎，表面的電晶體被拉開
    + shape('board', 'M198 80Q276 46 354 80V90Q276 56 198 90Z') + [218, 241, 264, 288, 311, 334].map(x => dot('al', x, 59.8 + ((x - 276) / 78) ** 2 * 17, 4, 1)).join('')
    + shape('si', 'M208 69Q276 43 344 69V58Q276 32 208 58Z') + [236, 276, 316].map(x => `<g transform="translate(${x} ${45 + ((x - 276) / 78) ** 2 * 14}) rotate(${(x - 276) * 0.24})">${box('dopN', -13, 0, 8, 5, 0, 0.9)}${box('dopN', 5, 0, 8, 5, 0, 0.9)}${box('poly', -4, -9, 8, 9, 0, 1)}</g>`).join('')
    + go(262, 22, 226, 28, WARM, 2.2) + go(290, 22, 326, 28, WARM, 2.2),
  // 反覆開關的字線干擾隔壁列；電流走過電源網路，到電晶體時電壓已掉一段、逼近下限
  () => [0, 1, 2, 3, 4].map(r => box(r === 2 ? 'hbm' : (r === 1 || r === 3 ? 'hot' : 'low'), 0, 4 + r * 18, 160, 11, 2) + [16, 48, 80, 112, 144].map((x, c) => dot([r === 2 && (c === 1 || c === 3) ? WARM : '#ffffff', SLATE], x, 9.5 + r * 18, 3.6, 1.2)).join('')).join('')
    + [32, 64, 96, 128].map(x => go(x, 34, x, 41, WARM, 1.2) + go(x, 58, x, 51, WARM, 1.2)).join('')
    + axes(196, 8, 146, 76) + line('M196 22H342', '#94a3b8', 1.4, '4 3') + line('M196 66H342', WARM, 1.6, '5 3') + line('M196 22H224C236 22 236 58 248 58C262 58 258 36 272 34S300 30 340 30', BLUE, 2.4) + go(248, 24, 248, 54, WARM, 1.8)
];

export function renderMasteryRoadmapObject(container, lang = 'zh') {
  const t = TEXTS[lang] || TEXTS.zh;
  const tx = (zh, en) => lang === 'en' ? en : zh;
  let activeTab = 'tree'; // 'tree' | 'classics' | 'cert'
  let selectedLevel = 2; // 1, 2, 3, 4

  function update() {
    let viewportHtml = '';
    let dashboardHtml = '';
    let footerNote = '';

    if (activeTab === 'tree') {
      const levels = [
        { lvl: 'L1', title: tx("零基礎新手入門 (Freshman)", "Fundamentals"), desc: tx("矽晶圓長晶切拋、Class 1 無塵室規範、基礎物理與 CMOS 電晶體基本運作原理", "Silicon growth and wafer finishing; Class 1 cleanrooms; device physics and CMOS."), ch: 'Ch 00 ~ Ch 03' },
        { lvl: 'L2', title: tx("製程模組工程師 (Module Engineer)", "Process Module Engineer"), desc: tx("微影光路與光阻化學、薄膜沉積 (ALD/PVD/CVD)、電漿蝕刻腔體、CMP 運動學與離子佈植", "Lithography and resist; ALD/PVD/CVD; plasma etching; CMP and implantation."), ch: 'Ch 04 ~ Ch 10' },
        { lvl: 'L3', title: tx("製程整合與良率專家 (PIE / Yield)", "Process Integration / Yield"), desc: tx("完整 CMOS 整合迴路、WAT 劃線道 PCM 測試、CP 針測、SPC 3σ 管制、\n缺陷圖譜與 OCAP 應變", "CMOS integration; WAT/PCM and CP; SPC 3σ control; defect maps and OCAP."), ch: 'Ch 11 ~ Ch 19' },
        { lvl: 'L4', title: tx("首席晶片架構師 (Chief Architect)", "Chief Chip Architect"), desc: tx("2.5D CoWoS 與 3D SoIC 先進封裝、DTCO 微縮設計、\n智慧製造 MES 調度、DVFS 與軟韌體硬體真相", "2.5D CoWoS and 3D SoIC; DTCO; MES dispatch; DVFS and hardware/firmware limits."), ch: 'Ch 20 ~ Ch 24' }
      ];

      // 四級階梯：每級寬度相同，踏面逐級升高；整塊階梯都可點選
      const stepTop = [294, 252, 210, 168];
      // 手機直排時兩級一列，後兩級的底邊收到文字下方
      const riser = (y, base, on, cls) => `<rect${cls ? ` class="${cls}"` : ''} x="0" y="${y}" width="190" height="${base - y}" fill="${on ? '#ccfbf1' : '#f8fafc'}" stroke="${on ? '#0f766e' : '#94a3b8'}" stroke-width="${on ? 2 : 1.2}"/>`;
      viewportHtml = `
        <svg viewBox="0 0 800 464" data-phone="${tx('14 18 386 41', '14 18 386 24')}; 13 156 386 296; 401 72 386 296" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${tx('半導體工程師職涯修煉技能樹', 'Semiconductor Engineer Career Mastery Tree')}">
          <text x="20" y="34" fill="#0f172a" font-size="15" font-weight="750" class="wide-only">${tx("半導體工程師四階階梯式技能修煉樹 (Engineer Mastery Tree)", "Four-Level Semiconductor Engineering Learning Path")}</text>
          ${tx(`<text x="207" y="34" text-anchor="middle" fill="#0f172a" font-size="15" font-weight="750" class="phone-only">${svgTextLines('半導體工程師四階階梯式技能修煉樹\n(Engineer Mastery Tree)', 207, 34, 19)}</text>`, `<text x="207" y="34" text-anchor="middle" fill="#0f172a" font-size="14" font-weight="750" class="phone-only">Four-Level Semiconductor Engineering Learning Path</text>`)}
          ${levels.map((item, idx) => {
            const isSelected = selectedLevel === (idx + 1);
            const y = stepTop[idx];
            const [head, tail] = item.title.split(' (');
            const titles = tail ? [head, '(' + tail] : fitLines(item.title, 12.5);
            const descY = y + 58 + titles.length * 17;
            return `
              <g class="level-bar" data-level="${idx + 1}" role="button" tabindex="0" aria-pressed="${isSelected}" aria-label="${esc(item.lvl + ' ' + item.title)}" style="cursor: pointer;" transform="translate(${14 + idx * 194}, 0)">
                <rect x="0" y="${y - 92}" width="190" height="92" fill="#ffffff" fill-opacity="0"/>
                <g transform="translate(13, ${y - 84})">${LEVEL_ART[idx]()}</g>
                ${idx < 2 ? riser(y, 450, isSelected) : riser(y, 450, isSelected, 'wide-only') + riser(y, 366, isSelected, 'phone-only')}
                <rect x="0" y="${y}" width="190" height="7" fill="${isSelected ? '#0f766e' : '#cbd5e1'}"/>
                <text x="12" y="${y + 31}" fill="${isSelected ? '#115e59' : '#334155'}" font-size="18" font-weight="800">${item.lvl}</text>
                <text x="178" y="${y + 30}" text-anchor="end" fill="#9a3412" font-size="13" font-weight="700">${item.ch}</text>
                <text x="12" y="${y + 53}" fill="#0f172a" font-size="13" font-weight="750">${svgTextLines(titles.join('\n'), 12, y + 53, 17)}</text>
                <text x="12" y="${descY}" fill="#334155" font-size="13">${svgTextLines(fitLines(item.desc, 12.5).join('\n'), 12, descY, 17)}</text>
              </g>`;
          }).join('')}
        </svg>
      `;

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${tx("當前選中技能等級", "Selected Learning Level")}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">${levels[selectedLevel - 1].lvl}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? levels[selectedLevel - 1].title : levels[selectedLevel - 1].title.split(' ')[0]}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${tx("修煉對應章節", "Related Chapters")}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-teal);">${levels[selectedLevel - 1].ch}</div>
          <div class="eng-obj-metric-note">${tx("配備專屬微觀物理機制工程物件", "Includes engineering diagrams for the relevant mechanisms")}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${tx("核心第一性原理", "Core First Principles")}</div>
          <div class="eng-obj-metric-value">${tx("微觀物理 + 統計管制", "Physics + Statistical Control")}</div>
          <div class="eng-obj-metric-note">${tx("從原子層到百億晶體統計良率", "From atomic-scale mechanisms to large transistor populations")}</div>
        </div>
      `;

      footerNote = t.app_reading_tree_desc;
    } else if (activeTab === 'classics') {
      const bibles = [
        { author: tx("S. M. Sze (施敏)", "S. M. Sze"), title: 'Physics of Semiconductor Devices', zh: tx("《半導體元件物理》全球權威聖經", "Reference on semiconductor device physics") },
        { author: 'Stephen A. Campbell', title: 'The Science and Engineering of Microelectronic Fabrication', zh: tx("《微電子製造科學與工程》製程技術經典", "Reference on microelectronic fabrication") },
        { author: 'James D. Plummer', title: 'Silicon VLSI Technology', zh: tx("《矽 VLSI 技術：基礎、實作與模型》史丹佛殿堂教材", "Fundamentals, practice and models of silicon VLSI technology") },
        { author: 'Dieter K. Schroder', title: 'Semiconductor Material and Device Characterization', zh: tx("《半導體材料與元件量測特性分析》檢測百科", "Reference on material and device characterization") }
      ];

      // 四本書排成一欄；窄版（手機直排）書放大一點，書名與說明在書的右邊換行
      const shelf = narrow => {
        const mid = narrow ? 200 : 400, pitch = narrow ? 121 : 102, x = narrow ? 112 : 104, right = narrow ? 384 : 718;
        const heading = tx("站在巨人的肩膀上：四大半導體全球公認聖經著作 (Classic Bibles)", "Four Classic Semiconductor References");
        return `
          <text x="${mid}" y="${narrow ? 22 : 30}" text-anchor="middle" fill="#0f172a" font-size="15" font-weight="750">${svgTextLines(narrow ? heading.replace('：', '：\n') : heading, mid, narrow ? 22 : 30, 20)}</text>
          ${bibles.map((b, idx) => {
            const title = narrow ? fitLines(b.title, 19).join('\n') : b.title, zhY = narrow ? 24 + title.split('\n').length * 18 + 3 : 47, zh = !narrow ? b.zh : lang === 'en' ? fitLines(b.zh, 21.8).join('\n') : b.zh.length > 25 ? b.zh.replace('》', '》\n') : b.zh;
            const authorY = narrow ? zhY + zh.split('\n').length * 16 + 4 : 70;
            return `
            <g transform="translate(${narrow ? 6 : 40}, ${(narrow ? tx(62, 40) : 48) + idx * pitch})">
              ${idx ? `<line x1="0" y1="${narrow ? -10 : -7}" x2="${narrow ? 388 : 720}" y2="${narrow ? -10 : -7}" stroke="#e2e8f0" stroke-width="1"/>` : ''}
              <!-- 書：封面、書背與下緣的書頁 -->
              <g${narrow ? ' transform="scale(1.18)"' : ''}>
                <path d="M6 80H78V87H6Q0 87 0 82Z" fill="#ffffff" stroke="#46566c" stroke-width="1.2"/>
                <path d="M8 83.5H78" stroke="#94a3b8" stroke-width="1" fill="none"/>
                <rect x="0" y="0" width="78" height="81" rx="2" fill="#f1f5f9" stroke="#46566c" stroke-width="1.5"/>
                <rect x="0" y="0" width="9" height="81" rx="2" fill="#5b6b80"/>
                <g transform="translate(17, 15)">${BOOK_ART[idx]()}</g>
              </g>
              <text x="${x}" y="24" fill="#0f172a" font-size="15" font-weight="750">${svgTextLines(title, x, 24, 18)}</text>
              <text x="${x}" y="${zhY}" fill="#334155" font-size="13">${svgTextLines(zh, x, zhY, 16)}</text>
              <text x="${x}" y="${authorY}" fill="#115e59" font-size="13" font-weight="700">${b.author}</text>
              <text x="${right}" y="${narrow ? authorY : 24}" text-anchor="end" fill="#475569" font-size="14" font-weight="700">#${idx + 1}</text>
            </g>`;
          }).join('')}`;
      };

      viewportHtml = `
        <svg viewBox="0 0 800 462" data-phone="0 0 400 ${tx(536, 514)}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${tx('半導體經典聖經著作總覽', 'Semiconductor Classic Bibles')}">
          <g class="wide-only">${shelf(false)}</g><g class="phone-only">${shelf(true)}</g>
        </svg>
      `;

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.app_reading_metric_bibles}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">${tx("4 大聖經巨著", "4 classic references")}</div>
          <div class="eng-obj-metric-note">${tx("半導體物理、製程、量測三足鼎立", "Device physics, fabrication and characterization")}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${tx("理論永恆度", "Lasting Foundations")}</div>
          <div class="eng-obj-metric-value">${tx("歷久彌新 50+ 年", "50+ years of foundations")}</div>
          <div class="eng-obj-metric-note">${tx("摩爾定律微縮背後不變的物理定律", "Physical principles behind device scaling")}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${tx("建議研讀方式", "Suggested Study Approach")}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-teal);">${tx("本站導覽 + 聖經深入", "Hub overview + textbook depth")}</div>
          <div class="eng-obj-metric-note">${tx("本站作為快速全景地圖，聖經作為微積分深度推導", "Use the hub for an overview and textbooks for mathematical derivations")}</div>
        </div>
      `;

      footerNote = t.app_reading_classics_desc;
    } else {
      // cert 模式 (第一性原理)
      const mindsets = [
        [tx("1. 微觀物理熱力學第一性原理", "1. Microscopic Physics and Thermodynamics"), tx("• 能帶量子穿隧、化學反應活化能 (Arrhenius)", "• Band tunneling and Arrhenius activation energy"),
          tx("• Preston 方程：CMP 移除率 ∝ 壓力 × 速度", "• Preston: CMP removal ∝ pressure × speed"), tx("⇒ 任何異常都可以拆解為微觀力熱光電反應", "⇒ Relate excursions to physical mechanisms")],
        [tx("2. 天文尺度下的統計管制紀律", "2. Statistical Process-Control Discipline"), tx("• 單片 300mm 晶圓含數兆個電晶體", "• Trillions of transistors per 300mm wafer"),
          tx("• Cpk ≥ 1.67 為示例；SPC 規則須指定規則集", "• Example Cpk ≥ 1.67; SPC rule set must be specified"), tx("⇒ 不相信運氣，只相信數據與常態分佈", "⇒ Use data and examine distribution assumptions")],
        [tx("3. 跨模組製程協同效應 (DTCO)", "3. Cross-Module Process Interaction (DTCO)"), tx("• 微影定出的線寬，會再被蝕刻側壁鈍化改變", "• Etch passivation shifts the lithographic CD"),
          tx("• 封裝應力反向影響矽晶片電晶體遷移率", "• Package stress affects transistor mobility"), tx("⇒ 絕不能只守著自己的單一站台當井底之蛙", "⇒ Look beyond one process station")],
        [tx("4. 軟韌體與硬體真實物理邊界", "4. Software, Firmware and Physical Limits"), tx("• DRAM Row Hammer 漏電翻轉真實存在", "• DRAM RowHammer can cause bit flips"),
          tx("• IR Drop 壓降與 PVT 工藝角決定軟體極限", "• IR drop and PVT corners constrain operation"), tx("⇒ 優秀架構師必須穿透抽象層看見矽晶片本體", "⇒ Connect abstractions to physical silicon")]
      ];
      viewportHtml = `
        <svg viewBox="0 0 800 476" data-phone="200 10 400 23; 13 39 382 210; 405 39 382 210; 13 255 382 210; 405 255 382 210" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${tx('第一性原理工程思維藍圖', 'First Principles Mindset Roadmap')}">
          <text x="400" y="26" text-anchor="middle" fill="#0f172a" font-size="15" font-weight="750">${tx("半導體工程師的核心第一性原理思維藍圖", "First-Principles Thinking for Semiconductor Engineers")}</text>
          ${mindsets.map(([title, a, b, so], i) => `
            <g transform="translate(${14 + (i % 2) * 392}, ${40 + Math.floor(i / 2) * 216})">
              <rect x="0" y="0" width="380" height="208" rx="6" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
              <text x="12" y="23" fill="#0f172a" font-size="14" font-weight="750">${title}</text>
              <g transform="translate(12, 34)">${MINDSET_ART[i]()}</g>
              <text x="12" y="150" fill="#334155" font-size="13">${a}</text>
              <text x="12" y="171" fill="#334155" font-size="13">${b}</text>
              <text x="12" y="194" fill="#0f766e" font-size="13" font-weight="700">${so}</text>
            </g>`).join('')}
        </svg>
      `;

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.app_reading_metric_mindset}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">${tx("4 大思維支柱", "4 pillars of engineering thought")}</div>
          <div class="eng-obj-metric-note">${tx("物理 · 統計 · 跨模組 · 軟硬體貫通", "Physics · Statistics · Modules · Hardware/software")}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${tx("工程解決能力", "Problem-Solving Approach")}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-teal);">${tx("8D 根因分析", "8D Root-Cause Analysis")}</div>
          <div class="eng-obj-metric-note">${tx("永遠追溯物理機理，杜絕盲改與止血掩蓋", "Trace the mechanism; avoid blind changes and symptom masking")}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${tx("終極目標", "Engineering Goal")}</div>
          <div class="eng-obj-metric-value">${tx("全域系統性卓越", "System-Level Excellence")}</div>
          <div class="eng-obj-metric-note">${tx("在極致物理極限中創造人類最強算力", "Develop computing systems within physical limits")}</div>
        </div>
      `;

      footerNote = t.app_reading_tree_desc;
    }

    renderEngineeringCard(container, `
      <section class="eng-obj-card" aria-labelledby="engObjReadingTitle">
        <header class="eng-obj-header">
          <div class="eng-obj-badge-row">
            <span class="eng-obj-badge">${t.badge_prefix} · ${tx('附錄 C', 'APPENDIX C')}</span>
            <span class="eng-obj-status">${t.live_sim}</span>
          </div>
          <h2 class="eng-obj-title" id="engObjReadingTitle">${t.app_reading_title}</h2>
          <p class="eng-obj-subtitle">${t.app_reading_sub}</p>
        </header>

        <div class="eng-obj-controls">
          <div class="eng-obj-tab-group" role="group" aria-label="${tx('工程圖視圖', 'Engineering views')}">
            <button type="button" class="eng-obj-tab ${activeTab === 'tree' ? 'is-active' : ''}" data-tab="tree" aria-pressed="${activeTab === 'tree'}">${t.app_reading_tab_tree}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'classics' ? 'is-active' : ''}" data-tab="classics" aria-pressed="${activeTab === 'classics'}">${t.app_reading_tab_classics}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'cert' ? 'is-active' : ''}" data-tab="cert" aria-pressed="${activeTab === 'cert'}">${t.app_reading_tab_cert}</button>
          </div>
        </div>

        <div class="eng-obj-viewport">
          ${viewportHtml}
        </div>

        <div class="eng-obj-dashboard">
          ${dashboardHtml}
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Standards & Conferences Clauses' : '國際標準與頂尖會議條例 (Standards)'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: var(--semi-teal);">${lang === 'en' ? 'SEMI/JEDEC/UCIe · IEDM/VLSI/ECTC' : 'SEMI/JEDEC/UCIe · IEDM/VLSI/ECTC'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'Spans SEMI/JEDEC/AEC/UCIe/IEEE 1838 standards & IEDM/VLSI/ISSCC/ECTC' : '涵蓋 SEMI/JEDEC/AEC/UCIe/IEEE 1838 標準與 IEDM/VLSI/ISSCC/ECTC 會議'}</div>
          </div>
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? '25-Chapter 75+ Governing Equations Atlas' : '全書 25 章 75+ 核心統御方程庫 (Equations)'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #0284c7;">${lang === 'en' ? 'Rayleigh · Deal-Grove · Preston · Weibull · OEE' : 'Rayleigh · Deal-Grove · Preston · Weibull · OEE'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'Unites device physics, process kinetics, 3D thermomechanics & CIM' : '串聯半導體固態物理、製程動力學、3D 熱機械、良率統計與排隊論方程'}</div>
          </div>
                  <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Failure Diagnostics & OCAP' : '現場異常診斷與防呆（異常與 OCAP）'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #d97706;">${lang === 'en' ? 'SEMI S2/E10 · JEDEC JESD47 · ISTFA FA' : 'SEMI S2/E10 安全規範 · JEDEC JESD47 · ISTFA 失效分析'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'Integrates SEMI safety, JEDEC/AEC qualification & ISTFA/IRPS FA standards' : '整合 SEMI 機台安規、JEDEC/AEC 可靠度標準與 ISTFA/IRPS 國際失效分析知識庫'}</div>
          </div>
        </div>

        <footer class="eng-obj-footer-note">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
          <div>${footerNote}</div>
        </footer>
      </section>
    `, t);

    container.querySelectorAll('[data-tab]').forEach(btn => {
      bindEngineeringEvent(btn, 'click', () => {
        activeTab = btn.getAttribute('data-tab');
        update();
      });
    });

    container.querySelectorAll('.level-bar').forEach(btn => {
      const selectLevel = () => {
        const level = btn.getAttribute('data-level');
        selectedLevel = parseInt(level, 10);
        update();
        container.querySelector(`[data-level="${level}"]`)?.focus?.();
      };
      bindEngineeringEvent(btn, 'click', selectLevel);
      bindEngineeringEvent(btn, 'keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); selectLevel(); }
      });
    });
  }

  update();
}

/**
 * ══════════════════════════════════════════════════════════════════════════════
 * 總調度入口 (Unified Mount Orchestrator) — 覆蓋全站 25 正式章 + 3 附錄 = 28 全模組 100% 滿貫
 * ══════════════════════════════════════════════════════════════════════════════
 */
export { renderMasteryRoadmapObject as render };
