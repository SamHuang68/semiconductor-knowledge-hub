import { renderEngineeringCard, bindEngineeringEvent, registerEngineeringCleanup, disposeEngineeringObject } from '../engineering-object-controls.js';
import { esc, svgTextLines, TEXTS } from './shared.js';
import { GLOSSARY_DATA } from '../data/glossary-data.js';
import { SLATE, TEAL, WARM, BLUE, VIOLET, GREEN, box, shape, dot, oval, line, go, disc, wafer, balls, axes, plot } from '../pictorials/scenes.js';

// 六大領域的小圖：同一片晶圓的局部剖面，換站時換上那一站的動作。每張固定 104 × 58，分佈圖與網路圖共用。
const DOMAIN_ART = {
  // 光從光罩缺口經透鏡縮小，只照到光阻的一小段
  litho: () => box('si', 0, 46, 104, 12) + box('res', 0, 39, 104, 7) + box(['#fdba74', '#b45309'], 45, 39, 14, 7)
    + shape(['#dbeafe', null], 'M38 5H66L74 18H30ZM30 22H74L59 39H45Z') + oval('glass', 52, 20, 30, 5.5)
    + box('dark', 14, 1, 24, 4) + box('dark', 66, 1, 24, 4),
  // 膜沿著台階等厚蓋上去，氣相分子還在往下落
  film: () => shape('si', 'M0 58V46H20V30H42V46H62V30H84V46H104V58Z')
    + shape('nit', 'M0 46H20V30H42V46H62V30H84V46H104V40H90V24H56V40H48V24H14V40H0Z')
    + [[12, 12], [34, 7], [53, 14], [72, 6], [94, 13]].map(([x, y]) => dot('nit', x, y, 2.6) + go(x, y + 4, x, y + 13, GREEN, 1)).join(''),
  // 離子垂直打進光阻沒蓋住的地方
  etch: () => box('si', 0, 50, 104, 8) + shape('ox', 'M0 28H22V46H38V28H66V46H82V28H104V50H0Z') + [[0, 22], [38, 28], [82, 22]].map(([x, w]) => box('res', x, 20, w, 8)).join('')
    + shape(['#ede9fe', null], 'M4 0H100V9H4Z') + [26, 34, 70, 78].map(x => go(x, 8, x, 41, VIOLET, 1.3)).join(''),
  // 閘極擋住中間，兩側的矽接收離子成為 N⁺ 區
  implant: () => box('si', 0, 34, 104, 24) + shape('dopN', 'M6 34H38V41Q38 47 32 47H12Q6 47 6 41Z') + shape('dopN', 'M66 34H98V41Q98 47 92 47H72Q66 47 66 41Z')
    + box('ox', 40, 31, 24, 3) + box('poly', 40, 15, 24, 16) + [12, 22, 32, 72, 82, 92].map(x => go(x, 3, x, 31, VIOLET, 1.3)).join(''),
  // 電子束掃過線條，亮邊變成量測訊號
  metro: () => box('si', 0, 50, 104, 8) + [14, 44, 74].map(x => box('res', x, 34, 16, 16)).join('')
    + shape('steel', 'M42 0H62V7L55 14H49L42 7Z') + line('M52 14V34', VIOLET, 1.6)
    + line('M4 30H12L14 22L16 29H28L30 22L32 30H42L44 22L46 29H58L60 22L62 30H72L74 22L76 29H88L90 22L92 30H100', TEAL, 1.4),
  // 晶粒堆疊在中介層與基板上，銅柱由上貫到下
  pack: () => [0, 1, 2].map(i => box('hbm', 8, 5 + i * 9, 34, 7, 1)).join('') + box('die', 54, 14, 42, 18, 1)
    + [15, 25, 35].map(x => box('cu', x - 1.2, 5, 2.4, 25, 0, 0.6)).join('') + balls(8, 34, 34, 5, 1.8, 'cu') + balls(54, 34, 42, 6, 1.8, 'cu')
    + box('si', 4, 36, 96, 6) + balls(4, 44.5, 96, 9, 2.3) + box('board', 0, 47, 104, 6) + balls(0, 55.5, 104, 8, 2.4)
};

// 八個縮寫各畫出它指的東西，每張固定 150 × 84
const ACRONYM_ART = {
  // 溝槽裡一層一層長、側壁與底部一樣厚
  ALD: () => shape('si', 'M8 32H56V74H94V32H142V82H8Z') + ['#c4b5fd', '#ddd6fe', '#c4b5fd', '#ddd6fe'].map((f, i) => {
    const o = i * 3.6, p = o + 3.6;
    return shape([f, '#6d28d9'], `M8 ${32 - o}H${56 + o}V${74 - o}H${94 - o}V${32 - o}H142V${32 - p}H${94 - p}V${74 - p}H${56 + p}V${32 - p}H8Z`, 0.8);
  }).join('') + [[62, 7], [76, 15], [88, 6], [75, 36], [30, 8], [118, 9]].map(([x, y]) => dot('hk', x, y, 3)).join(''),
  // EUV 只能用反射鏡：光在鏡面間折返，最後落在晶圓；鏡面傾角取入射角等於反射角
  EUV: () => line('M8 60L52 14L70 64L108 14L118 66', BLUE, 5).replace('stroke-width="5"', 'stroke-width="5" opacity=".25"') + line('M8 60L52 14L70 64L108 14L118 66', BLUE, 1.6)
    + dot(['#bfdbfe', BLUE], 8, 60, 6) + [[52, 10, 12], [108, 10, 13]].map(([x, y, a]) => `<g transform="rotate(${a} ${x} ${y})">${box('dark', x - 17, y - 8, 34, 5) + box('steel', x - 17, y - 3, 34, 5)}</g>`).join('')
    + `<g transform="rotate(9 70 64)">${box('steel', 54, 65, 32, 5) + box('dark', 54, 70, 32, 5)}</g>` + disc(118, 68, 26),
  // 晶圓面朝下壓在轉動的研磨墊上，漿料滴在旁邊
  CMP: () => shape(['#94a3b8', SLATE], 'M8 58V66A67 16 0 0 0 142 66V58Z') + oval(['#cbd5e1', SLATE], 75, 58, 67, 16) + shape('si', 'M62 51V55A29 7 0 0 0 120 55V51Z')
    + shape('steel', 'M60 38V50A31 8 0 0 0 122 50V38Z') + oval('steel', 91, 38, 31, 8) + box('dark', 86, 10, 10, 28) + line('M78 18A14 5 0 0 0 104 18', TEAL, 1.8) + go(103, 20, 106, 14, TEAL, 1.4)
    + line('M22 14H38V24', SLATE, 4) + [32, 41, 50].map(y => dot('water', 38, y, 2.6)).join('') + go(28, 66, 50, 70, TEAL, 1.6),
  // 銅柱直接穿過每一片晶粒的矽
  TSV: () => [0, 1, 2].map(i => box('si', 22, 6 + i * 21, 106, 16, 1) + box('low', 22, 18 + i * 21, 106, 4)).join('')
    + [40, 63, 86, 109].map(x => [0, 1, 2].map(i => box('cu', x - 3.5, 6 + i * 21, 7, 16) + dot('cu', x, 24.5 + i * 21, 3.4, 1)).join('')).join('') + box('board', 10, 70, 130, 9, 1),
  // 三片矽奈米片被介電層與閘極整圈包住
  GAA: () => box('gate', 26, 3, 98, 72, 2) + [12, 32, 52].map(y => box('hk', 42, y, 66, 15, 5) + box('si', 46, y + 4, 58, 7, 3)).join('') + box('si', 14, 75, 122, 7),
  // 分佈集中，兩側規格界限都在五倍標準差外（Cpk 1.67）
  Cpk: () => shape(['#ccfbf1', null], `M34 72${Array.from({ length: 41 }, (_, i) => `L${(34 + i * 2.05).toFixed(1)} ${(72 - 58 * Math.exp(-(((i - 20) / 5.56) ** 2) / 2)).toFixed(1)}`).join('')}Z`)
    + plot(34, 14, 82, 58, u => Math.exp(-(((u - 0.5) / 0.139) ** 2) / 2), TEAL, 2) + line('M8 72H142', SLATE, 1.5) + line('M18 8V72', WARM, 1.8, '5 3') + line('M132 8V72', WARM, 1.8, '5 3') + line('M75 14V72', SLATE, 1, '3 3'),
  // 探針落在兩顆晶粒之間、劃線區的測試墊上
  WAT: () => box('si', 6, 30, 138, 52) + box('die', 6, 30, 46, 52) + box('die', 98, 30, 46, 52) + [38, 53, 68].map(y => box('cu', 68, y, 14, 10)).join('')
    + [43, 58, 73].map(y => line(`M124 ${y - 24}L76 ${y}`, SLATE, 2.2)).join('') + box('dark', 122, 8, 24, 50, 2),
  // 管制圖上一點超出上限，照清單逐項處理
  OCAP: () => axes(6, 12, 78, 62) + line('M8 28H84', WARM, 1.4, '5 3') + line('M8 64H84', WARM, 1.4, '5 3') + line('M12 48L22 42L32 52L42 45L52 49L62 40L72 18', SLATE, 1.4)
    + [[12, 48], [22, 42], [32, 52], [42, 45], [52, 49], [62, 40]].map(([x, y]) => dot([SLATE, SLATE], x, y, 2.2, 0)).join('') + dot([WARM, WARM], 72, 18, 4, 0) + go(82, 18, 98, 18, WARM, 1.8)
    + box(['#ffffff', SLATE], 102, 8, 42, 66, 3) + box('steel', 114, 4, 18, 8, 2) + [24, 40, 56].map(y => line(`M108 ${y}l3 3.5l5-7`, GREEN, 1.8) + line(`M121 ${y}h17`, SLATE, 1.6)).join('')
};

// 同一套畫法畫兩份：整張 800 寬的，和手機直排用的 400 寬版
const twoWidths = draw => `<g class="wide-only">${draw(false)}</g><g class="phone-only">${draw(true)}</g>`;

export function renderGlossaryGalaxyObject(container, lang = 'zh') {
  const termCount = GLOSSARY_DATA.length;
  const t = TEXTS[lang] || TEXTS.zh;
  const tx = (zh, en) => lang === 'en' ? en : zh;
  const wrap = (text, width) => {
    const lines = [''];
    for (const word of text.split(' ')) {
      const last = lines.length - 1;
      if (lines[last] && lines[last].length + word.length + 1 > width) lines.push(word);
      else lines[last] += (lines[last] ? ' ' : '') + word;
    }
    return lines.join('\n');
  };
  let activeTab = 'radar'; // 'radar' | 'galaxy' | 'acronyms'

  function update() {
    let viewportHtml = '';
    let dashboardHtml = '';
    let footerNote = '';

    if (activeTab === 'radar') {
      // 六個領域共用同一條零起點的橫軸，長度就是術語筆數（每筆 6 單位），彼此可以直接比
      const domains = [
        ['litho', tx("微影與圖形化 (Litho & Patterning)", "Lithography & Patterning"), 'EUV / NA / CD / Overlay', 50],
        ['film', tx("薄膜沉積 (Thin Films)", "Thin-Film Deposition"), 'ALD / PVD / CVD / CMP', 42],
        ['etch', tx("電漿蝕刻 (Plasma Etch)", "Plasma Etching"), 'ICP / RIE / Selectivity', 40],
        ['implant', tx("佈植與熱處理 (Implant & Thermal)", "Implantation & Thermal Processing"), 'RTA / Junction / Channelling', 32],
        ['metro', tx("線上量測與良率 (Metrology & Yield)", "Metrology & Yield"), 'CD-SEM / SPC / FIB / TEM', 51],
        ['pack', tx("先進封裝 (Advanced Packaging)", "Advanced Packaging"), '2.5D CoWoS / SoIC / TSV', 37]
      ];
      const n1 = v => +v.toFixed(1);
      const draw = narrow => {
        // 窄版：長條移到領域名稱下面，仍共用零點，每筆 3.7 單位
        const tx0 = narrow ? 130 : 152, bar = narrow ? 122 : 404, unit = narrow ? 3.7 : 6;
        return `
          ${domains.map(([key, name, terms, count], i) => `
            <g transform="translate(0, ${14 + i * 73})">
              ${i ? `<line x1="${narrow ? 4 : 24}" y1="-7.5" x2="${narrow ? 396 : 776}" y2="-7.5" stroke="#e2e8f0" stroke-width="1"/>` : ''}
              <g transform="translate(${narrow ? 4 : 26}, 0)">${DOMAIN_ART[key]()}</g>
              <text x="${tx0}" y="${narrow ? 13 : 25}" fill="#0f172a" font-size="14" font-weight="750">${name}</text>
              <text x="${tx0}" y="${narrow ? 31 : 45}" fill="#475569" font-size="13">${terms}</text>
              <rect x="${bar}" y="${narrow ? 39 : 17}" width="${(count * unit).toFixed(0)}" height="${narrow ? 20 : 24}" fill="#99f6e4" stroke="#0f766e" stroke-width="1.2"/>
              <text x="${n1(bar + count * unit + (narrow ? 7 : 10))}" y="${narrow ? 54 : 34}" fill="#115e59" font-size="14" font-weight="700">${tx(`(${count} 詞)`, `(${count} terms)`)}</text>
            </g>`).join('')}
          <!-- 零點基線 -->
          <line x1="${bar}" y1="16" x2="${bar}" y2="438" stroke="#475569" stroke-width="1.5"/>
        `;
      };
      viewportHtml = `
        <svg viewBox="0 0 800 456" data-phone="0 8 400 440" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${tx('半導體術語六大領域分佈圖', 'Semiconductor Glossary Six Domain Distribution')}">
          ${twoWidths(draw)}
        </svg>
      `;

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.app_glossary_metric_terms}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">${tx(`${termCount} 條`, `${termCount} terms`)}</div>
          <div class="eng-obj-metric-note">${tx("涵蓋半導體製造全產業鏈核心語彙", "Core vocabulary across semiconductor manufacturing")}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.app_glossary_metric_domains}</div>
          <div class="eng-obj-metric-value">${tx("6 大核心軸線", "6 core domains")}</div>
          <div class="eng-obj-metric-note">${tx("微影 · 薄膜 · 蝕刻 · 佈植 · 檢測 · 封裝", "Lithography · Films · Etch · Implant · Inspection · Packaging")}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.app_glossary_metric_bilingual}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-teal);">${tx("100% 雙語對齊", "100% bilingual alignment")}</div>
          <div class="eng-obj-metric-note">${tx("附權威英文縮寫與完整定義解釋", "English acronyms with complete definitions")}</div>
        </div>
      `;

      footerNote = t.app_glossary_radar_desc;
    } else if (activeTab === 'galaxy') {
      // 晶圓在五站之間反覆繞行，量測把結果送回下一輪；最後一輪量測通過才離開迴圈去封裝
      // 每站：整張圖的中心，手機窄版的中心
      const stations = [
        ['litho', tx("微影 圖形化", "Lithography"), 300, 58, 200, 58],
        ['etch', tx("電漿 蝕刻", "Plasma Etch"), 80, 160, 58, 160],
        ['implant', tx("離子佈植 摻雜", "Implantation"), 160, 322, 92, 330],
        ['film', tx("薄膜 沉積", "Films CVD/ALD"), 440, 322, 306, 330],
        ['metro', tx("SPC 良率控制", "SPC Yield"), 520, 160, 334, 160],
        ['pack', tx("3D 異質封裝", "3D Packaging"), 712, 322, 200, 438]
      ];
      const route = 'fill="none" stroke="#0f766e" stroke-width="2.2"';
      const draw = narrow => {
        const hub = narrow ? 200 : 300; // 窄版：六站往中間收，封裝移到最下面，離開迴圈的虛線沿右緣往下
        return `
          <!-- 中心與各站的關聯線，從晶圓邊緣到小圖邊緣 -->
          <g stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4 4"><path d="${narrow ? 'M200 128V112M262 178L280 174M138 178L116 174M242 236L272 290M158 236L128 290' : 'M300 128V112M362 172L458 163M238 172L142 163M342 235L396 286M258 235L204 286'}" fill="none"/></g>
          <!-- 反覆繞行的路線 -->
          <g>
            <path d="${narrow ? 'M142 54Q86 64 68 120' : 'M236 52Q130 62 88 120'}" ${route} marker-end="url(#glossaryRouteHead)"/>
            <path d="${narrow ? 'M50 216Q50 262 68 290' : 'M72 216Q76 256 106 284'}" ${route} marker-end="url(#glossaryRouteHead)"/>
            <path d="${narrow ? 'M150 340H246' : 'M222 330H376'}" ${route} marker-end="url(#glossaryRouteHead)"/>
            <path d="${narrow ? 'M330 290Q348 256 344 218' : 'M492 284Q524 256 526 218'}" ${route} marker-end="url(#glossaryRouteHead)"/>
            <path d="${narrow ? 'M332 120Q312 64 260 54' : 'M512 120Q470 62 366 52'}" ${route} marker-end="url(#glossaryRouteHead)"/>
            <path d="${narrow ? 'M390 160Q395 160 395 168V420Q395 438 377 438H262' : 'M580 172Q690 186 710 282'}" ${route} stroke-dasharray="7 5" marker-end="url(#glossaryRouteHead)"/>
          </g>
          <!-- 中心：300mm 晶圓 -->
          ${wafer(hub, 190, 60, 9)}
          <text x="${hub}" y="272" text-anchor="middle" fill="#0f172a" font-size="14" font-weight="800">${tx("300mm 晶圓", "300mm wafer")}</text>
          <text x="${hub}" y="290" text-anchor="middle" fill="#475569" font-size="13">${tx("全域拓撲核心", "Network hub")}</text>
          ${stations.map(([key, name, wx, wy, nx, ny]) => [key, name, narrow ? nx : wx, narrow ? ny : wy]).map(([key, name, x, y]) => `
            <g transform="translate(${x - 52}, ${y - 32})">${DOMAIN_ART[key]()}</g>
            <text x="${x}" y="${y + 45}" text-anchor="middle" fill="#0f172a" font-size="13.5" font-weight="700">${name}</text>`).join('')}
        `;
      };
      viewportHtml = `
        <svg viewBox="0 0 800 402" data-phone="0 20 400 472" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${tx('半導體知識星系拓撲網路圖', 'Knowledge Galaxy Topological Network')}">
          <defs><marker id="glossaryRouteHead" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#0f766e"/></marker></defs>
          ${twoWidths(draw)}
        </svg>
      `;

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${tx("跨章節關聯引用鏈", "Cross-Chapter References")}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">${tx("&gt; 380 處", "&gt; 380 links")}</div>
          <div class="eng-obj-metric-note">${tx("點擊術語可無縫跨章跳轉學習", "Select linked terms to continue across chapters")}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${tx("最密集關鍵字", "Most-Connected Terms")}</div>
          <div class="eng-obj-metric-value">CD, CMP, SPC, GAA</div>
          <div class="eng-obj-metric-note">${tx("半導體跨學科共通高頻術語", "Frequent terms shared across semiconductor disciplines")}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${tx("學習效率增益", "Learning-Gain Illustration")}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-teal);">${tx("+ 300%（未驗證的理解增益示例）", "+ 300% (unverified learning-gain example)")}</div>
          <div class="eng-obj-metric-note">${tx("打通前後段與軟硬體知識邊界", "Connect front-end, back-end, hardware and software concepts")}</div>
        </div>
      `;

      footerNote = t.app_glossary_galaxy_desc;
    } else {
      // acronyms 矩陣
      const topAcronyms = [
        { ac: 'ALD', full: 'Atomic Layer Deposition', zh: '原子層沉積 (四步自限循環)' },
        { ac: 'EUV', full: 'Extreme Ultraviolet', zh: '極紫外光微影 (13.5nm)' },
        { ac: 'CMP', full: 'Chemical Mechanical Planarization', zh: '化學機械平坦化' },
        { ac: 'TSV', full: 'Through-Silicon Via', zh: '矽穿孔 (先進封裝互連)' },
        { ac: 'GAA', full: 'Gate-All-Around', zh: '全環繞閘極 (奈米片電晶體)' },
        { ac: 'Cpk', full: 'Process Capability Index', zh: '製程能力指數 (目標≥1.67)' },
        { ac: 'WAT', full: 'Wafer Acceptance Test', zh: '晶圓允收測試 (劃線區驗收)' },
        { ac: 'OCAP', full: 'Out of Control Action Plan', zh: '失控應變作業準則' }
      ];

      viewportHtml = `
        <svg viewBox="0 0 800 440" data-phone="201 8 398 28; ${[42, 240].flatMap(y => [15, 403].map(x => `${x} ${y - 1} 188 192 + ${x + 194} ${y - 1} 188 192`)).join('; ')}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${tx('高頻半導體英語縮寫矩陣', 'Top Semiconductor Acronyms Matrix')}">
          <text x="400" y="27" text-anchor="middle" fill="#0f172a" font-size="15" font-weight="750">${tx("工程師必備高頻英語縮寫矩陣", "Industry Acronyms · English / Traditional Chinese")}</text>
          ${topAcronyms.map((item, idx) => `
            <g transform="translate(${16 + (idx % 4) * 194}, ${42 + Math.floor(idx / 4) * 198})">
              <rect x="0" y="0" width="186" height="190" rx="6" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
              <g transform="translate(18, 9)">${ACRONYM_ART[item.ac]()}</g>
              <text x="93" y="114" text-anchor="middle" fill="#0f172a" font-size="16" font-weight="800">${item.ac}</text>
              <text x="93" y="131" text-anchor="middle" fill="#115e59" font-size="13" font-weight="700">${svgTextLines(wrap(item.full, 22), 93, 131, 15)}</text>
              <text x="93" y="164" text-anchor="middle" fill="#334155" font-size="13" data-bilingual-term="zh" lang="zh-Hant">${svgTextLines(item.zh.replace(' (', '\n('), 93, 164, 16)}</text>
            </g>`).join('')}
        </svg>
      `;

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${tx("收錄英文縮寫", "English Acronyms")}</div>
          <div class="eng-obj-metric-value">${tx("&gt; 180 個", "&gt; 180 entries")}</div>
          <div class="eng-obj-metric-note">${tx("國際 SEMI 標準術語規範", "Terminology associated with international SEMI standards")}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${tx("常用會議行話縮寫", "Common Meeting Acronyms")}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">Hold, WIP, OOC, Scrap</div>
          <div class="eng-obj-metric-note">${tx("跨廠工程溝通零障礙", "Shared vocabulary for communication across fabs")}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${tx("查詢與導覽相容", "Lookup and Navigation")}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-teal);">${tx("快捷鍵 J 鍵速開", "Press J to open")}</div>
          <div class="eng-obj-metric-note">${tx("任何頁面隨時召喚行話與術語字典", "Open the jargon and terminology dictionary from any page")}</div>
        </div>
      `;

      footerNote = t.app_glossary_radar_desc;
    }

    renderEngineeringCard(container, `
      <section class="eng-obj-card" aria-labelledby="engObjGlossaryTitle">
        <header class="eng-obj-header">
          <div class="eng-obj-badge-row">
            <span class="eng-obj-badge">${t.badge_prefix} · ${tx('附錄 A', 'APPENDIX A')}</span>
            <span class="eng-obj-status">${t.live_sim}</span>
          </div>
          <h2 class="eng-obj-title" id="engObjGlossaryTitle">${t.app_glossary_title}</h2>
          <p class="eng-obj-subtitle">${t.app_glossary_sub}</p>
        </header>

        <div class="eng-obj-controls">
          <div class="eng-obj-tab-group" role="group" aria-label="${tx('工程圖視圖', 'Engineering views')}">
            <button type="button" class="eng-obj-tab ${activeTab === 'radar' ? 'is-active' : ''}" data-tab="radar" aria-pressed="${activeTab === 'radar'}">${t.app_glossary_tab_radar}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'galaxy' ? 'is-active' : ''}" data-tab="galaxy" aria-pressed="${activeTab === 'galaxy'}">${t.app_glossary_tab_galaxy}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'acronyms' ? 'is-active' : ''}" data-tab="acronyms" aria-pressed="${activeTab === 'acronyms'}">${t.app_glossary_tab_acronyms}</button>
          </div>
        </div>

        <div class="eng-obj-viewport">
          ${viewportHtml}
        </div>

        <div class="eng-obj-dashboard">
          ${dashboardHtml}
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? '8-Domain Terminology' : '八大工程領域術語 (8-Domain)'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: var(--semi-teal);">${lang === 'en' ? 'Substrate · FE/BEOL · 3D · CIM' : '基板 · 前中後段 · 3D封裝 · CIM'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? `Unites ${termCount} bilingual terms, physical dimensions & the 3D integration structure of all 25 chapters` : `串聯 ${termCount} 筆中英術語、物理量綱標尺與全書 25 章 3D 整合架構`}</div>
          </div>
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? '8-Domain Quantitative Scaling Benchmarks' : '八大領域定量物理量綱總覽 (SI & Scaling)'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #0284c7;">${lang === 'en' ? 'Å (10⁻¹⁰m) · fF (10⁻¹⁵F) · pJ/bit · DPPM/FIT' : 'Å (10⁻¹⁰m) · fF (10⁻¹⁵F) · pJ/bit · DPPM/FIT'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'Spans angstrom EOT, femtofarad DRAM cells, sub-pJ 3D I/O & FIT' : '橫跨埃米閘極氧化層、飛法拉 DRAM 電容、皮焦耳 3D 互連與十億小時 FIT'}</div>
          </div>
                  <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Failure Diagnostics & OCAP' : '現場異常診斷與防呆（異常與 OCAP）'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #d97706;">${lang === 'en' ? `${termCount} Terms · 75+ Laws · 75 Failure Modes` : `${termCount} 筆術語 · 75+ 項定律 · 75 項失效模式`}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? `Cross-links ${termCount} glossary terms to 75+ equations & 75 fab failure modes` : `將 ${termCount} 條標準名詞雙向對映至全書 25 章物理定律與 75 項現場失效排查對策`}</div>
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
  }

  update();
}

/**
 * ══════════════════════════════════════════════════════════════════════════════
 * 27. App-Jargon 附錄 B：晶圓廠現場黑話情境解碼器模型
 * ══════════════════════════════════════════════════════════════════════════════
 */
export { renderGlossaryGalaxyObject as render };
