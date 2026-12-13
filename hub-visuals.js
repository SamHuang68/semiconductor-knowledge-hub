import { CHAPTER_CATALOG as CHAPTERS_DATA } from './data/chapters-data.js';
import { FAB_FLOW_NODES } from './data/fab-flow.js';

const esc = text => String(text).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const ISO_CLASS_05UM = [
  [3, 35],
  [4, 352],
  [5, 3520],
  [6, 35200],
  [7, 352000],
  [8, 3520000],
  [9, 35200000]
];

export function bindIllustrationSlots(root) {
  root.querySelectorAll('.illus-slot img').forEach(img => {
    const showFallback = () => {
      if (!img.isConnected) return;
      const fallback = document.createElement('div');
      fallback.className = 'illus-fallback';
      fallback.setAttribute('role', 'img');
      fallback.setAttribute('aria-label', img.alt);
      const file = (img.getAttribute('src') || '').split('/').pop();
      fallback.innerHTML = `<strong>${esc(file)}</strong><span>${esc(img.alt)}</span>`;
      img.replaceWith(fallback);
    };
    img.addEventListener('error', showFallback);
    if (img.complete && img.naturalWidth === 0) showFallback();
  });
}

function barRow(label, widthPct, value, tone) {
  return `<li><span class="bar-label">${esc(label)}</span><span class="bar-track"><span class="bar-fill ${tone}" style="width:${widthPct}%"></span></span><span class="bar-value">${esc(value)}</span></li>`;
}

function curriculumChart(isEn) {
  const counts = new Map();
  for (const chapter of CHAPTERS_DATA) {
    const label = isEn ? (chapter.partEn || chapter.part) : chapter.part;
    counts.set(label, (counts.get(label) || 0) + 1);
  }
  const rows = [...counts.entries()];
  const max = Math.max(...rows.map(([, count]) => count));
  const bars = rows.map(([label, count]) => barRow(label, Math.round((count / max) * 100), String(count), 'is-wafer')).join('');
  const title = isEn ? 'Chapters in each part' : '各部章節數';
  const source = isEn
    ? 'Source: count of part fields in data/chapters-data.js. Not a market or capacity figure.'
    : '來源：data/chapters-data.js 的 part 欄位計數。不是市場或產能數據。';
  return `<article class="chart-card"><h3>${title}</h3><ul class="bar-chart">${bars}</ul><p class="chart-source">${source}</p></article>`;
}

function isoChart(isEn) {
  const maxLog = Math.log10(ISO_CLASS_05UM.at(-1)[1]);
  const bars = ISO_CLASS_05UM.map(([klass, value]) => {
    const width = Math.max(6, Math.round((Math.log10(value) / maxLog) * 100));
    return barRow(`ISO ${klass}`, width, value.toLocaleString('en-US'), 'is-silicon');
  }).join('');
  const title = isEn ? 'ISO 14644-1 cleanroom classes' : 'ISO 14644-1 潔淨室等級';
  const axis = isEn ? 'Particles / m³ at ≥ 0.5 µm. Bar length is logarithmic; the number is the table value.' : '≥ 0.5 µm 顆粒數 / m³。長條是對數長度，數字是表列值。';
  const source = isEn
    ? 'Source: ISO 14644-1:2015 Table 1, maximum permitted concentration at ≥ 0.5 µm. Published limits, not measurements from this site. Class 1 and Class 2 are marked not applicable at 0.5 µm (note d), so they are omitted. Class 9 applies to the operational state (note g).'
    : '來源：ISO 14644-1:2015 Table 1，粒徑 ≥ 0.5 µm 的允許最大濃度。這是標準表列值，不是本站量測。Class 1 與 Class 2 在該表此粒徑標為不適用（註 d），因此未列入。Class 9 只適用於運轉狀態（註 g）。';
  return `<article class="chart-card"><h3>${title}</h3><p class="chart-axis">${axis}</p><ul class="bar-chart">${bars}</ul><p class="chart-source">${source}</p></article>`;
}

function fabFlowStrip(isEn) {
  const items = FAB_FLOW_NODES.map(node => {
    const name = isEn ? node.nameEn : node.nameZh;
    return `<li><a href="#${esc(node.chapterId)}"><span>${esc(String(node.num).padStart(2, '0'))}</span><strong>${esc(name)}</strong></a></li>`;
  }).join('');
  const title = isEn ? 'Twelve teaching stations' : '十二個教學站點';
  const note = isEn
    ? 'Source: name and chapter fields in data/fab-flow.js. Teaching order only, not a qualified fab route.'
    : '來源：data/fab-flow.js 的站名與章節。這是教學順序，不是特定晶圓廠的正式路線。';
  return `<section class="ds-section ds-panel" aria-labelledby="fabFlowStripTitle"><p class="ds-kicker">${isEn ? 'Fab flow' : '製程流程'}</p><h2 id="fabFlowStripTitle">${title}</h2><ol class="fab-flow-strip">${items}</ol><p class="chart-source">${note}</p></section>`;
}

// 2.37.3：示意影像改為有授權的實拍照片（Wikimedia Commons），FinFET 改為本站繪製的準確剖面 SVG。
// 每張照片在圖說列出作者、授權與來源頁；圖號格式「Figure n.m 標題. Source/credit」。
export const PHOTO_CREDITS = {
  hero: { author: 'Tvien', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:AMIS.JPG' },
  notch: { author: 'Armin Kübelbeck (Kuebi)', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Notch_and_Flat_01.jpg' },
  litho: { author: 'a13ean', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Autostep_i-line_stepper.jpg' },
  cowos: { author: 'Fritzchens Fritz', license: 'CC0 1.0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Nvidia@16nm@Pascal@GP100@Tesla_P100@T_Taiwan_1912A1_PN9G70.S6W_GP100-897-A1_DSCx11_HBM-Stack_notes.jpg' }
};

export function creditLine(credit, isEn) {
  const photo = isEn ? 'Photo' : '照片';
  const via = isEn ? 'via Wikimedia Commons' : '來源 Wikimedia Commons';
  return `<span class="ds-fig-credit">${photo}: ${esc(credit.author)} · <a href="${esc(credit.licenseUrl)}" target="_blank" rel="noopener noreferrer">${esc(credit.license)}</a> · <a href="${esc(credit.sourceUrl)}" target="_blank" rel="noopener noreferrer">${via}</a></span>`;
}

function figCaption(num, title, body, credit, isEn) {
  return `<figcaption class="ds-figcap"><span class="ds-fig-num">${esc(num)}</span> <span class="ds-fig-title">${esc(title)}.</span> ${esc(body)} ${credit}</figcaption>`;
}

function photoSlot({ src, width, height, alt, num, title, body, credit, isEn }) {
  const badge = isEn ? 'Photo' : '實拍';
  return `<figure class="illus-slot photo-slot ds-figure"><img src="${esc(src)}" alt="${esc(alt)}" width="${width}" height="${height}" loading="lazy" decoding="async"><span class="photo-badge">${badge}</span>${figCaption(num, title, body, creditLine(credit, isEn), isEn)}</figure>`;
}

// FinFET 準確示意：左為跨越鰭片的閘極剖面（A–A′），右為沿單一鰭片的剖面（B–B′）。
// 鰭高：鰭寬 = 70：14 = 5：1；閘極包住鰭片三面，中間可見高介電層；側壁間隔層、凸起源汲磊晶；圖例使用 --ds-mat-* 材料色。
export function finfetSvg(isEn) {
  const T = (zh, en) => (isEn ? en : zh);
  const m = name => `fill:var(--ds-mat-${name}-fill);stroke:var(--ds-mat-${name}-line)`;
  const tick = (x1, y1, x2, y2) => {
    const v = x1 === x2;
    const tk = (x, y) => (v ? `M${x - 4} ${y + 4} L${x + 4} ${y - 4}` : `M${x - 4} ${y + 4} L${x + 4} ${y - 4}`);
    return `<path d="M${x1} ${y1} L${x2} ${y2} ${tk(x1, y1)} ${tk(x2, y2)}" stroke="#0f172a" stroke-width="1" fill="none"/>`;
  };
  const ext = (x1, y1, x2, y2) => `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="#475569" stroke-width="0.8" stroke-dasharray="2 2"/>`;
  const txt = (x, y, s, anchor = 'middle', size = 12, weight = 400, fill = '#0f172a') => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}"${weight > 400 ? ` font-weight="${weight}"` : ''} fill="${fill}">${esc(s)}</text>`;
  const fins = [110, 190, 270];
  let left = '';
  left += `<rect x="40" y="300" width="300" height="46" style="${m('si')}" stroke-width="1.5"/>`;
  left += `<rect x="40" y="270" width="300" height="30" style="${m('oxide')}" stroke-width="1.5"/>`;
  left += `<rect x="52" y="150" width="276" height="120" style="${m('metal-gate')}" stroke-width="1.5"/>`;
  left += `<rect x="52" y="266" width="276" height="4" style="${m('highk')}" stroke-width="0.6"/>`;
  fins.forEach(c => {
    left += `<path d="M${c - 11} 270 V196 H${c + 11} V270 Z" style="${m('highk')}" stroke-width="0.8"/>`;
    left += `<path d="M${c - 7} 344 V200 H${c + 7} V344 Z" style="fill:var(--ds-mat-si-fill);stroke:none"/>`;
    left += `<path d="M${c - 7} 300 V200 H${c + 7} V300" style="fill:none;stroke:var(--ds-mat-si-line)" stroke-width="1.5"/>`;
  });
  // Hfin：STI 頂到鰭頂；Wfin：鰭寬
  left += ext(277, 200, 352, 200) + ext(340, 270, 352, 270) + tick(348, 200, 348, 270) + txt(354, 240, 'Hfin', 'start', 14, 700);
  left += ext(103, 196, 103, 128) + ext(117, 196, 117, 128) + tick(103, 132, 117, 132) + txt(110, 124, 'Wfin', 'middle', 14, 700);
  left += txt(190, 78, T('A–A′：沿閘極、橫切鰭片', 'A–A′: along the gate, across the fins'), 'middle', 15, 700);
  left += txt(190, 180, T('金屬閘極包住鰭片三面', 'Metal gate wraps three sides'), 'middle', 13.5, 700, '#ffffff');
  left += txt(148, 290, 'STI', 'middle', 13.5, 700, '#1e3a8a');
  left += txt(190, 330, T('矽基板', 'Si substrate'), 'middle', 13.5, 700, '#1e293b');
  // 右：沿單一鰭片
  let right = '';
  right += `<rect x="400" y="300" width="300" height="46" style="${m('si')}" stroke-width="1.5"/>`;
  right += `<path d="M400 300 V200 H420 V232 H502 V200 H598 V232 H680 V200 H700 V300 Z" style="${m('si')}" stroke-width="1.5"/>`;
  right += `<path d="M420 232 H502 V176 L488 166 H434 L420 176 Z" style="${m('epi')}" stroke-width="1.5"/>`;
  right += `<path d="M598 232 H680 V176 L666 166 H612 L598 176 Z" style="${m('epi')}" stroke-width="1.5"/>`;
  right += `<rect x="502" y="130" width="12" height="70" style="${m('nitride')}" stroke-width="1.2"/>`;
  right += `<rect x="586" y="130" width="12" height="70" style="${m('nitride')}" stroke-width="1.2"/>`;
  right += `<path d="M514 130 V200 H586 V130 H582 V196 H518 V130 Z" style="${m('highk')}" stroke-width="0.6"/>`;
  right += `<rect x="518" y="130" width="64" height="66" style="${m('metal-gate')}" stroke-width="1.2"/>`;
  right += ext(518, 128, 518, 112) + ext(582, 128, 582, 112) + tick(518, 116, 582, 116) + txt(550, 108, 'Lg', 'middle', 14, 700);
  right += txt(550, 78, T('B–B′：沿單一鰭片（源—閘—汲）', 'B–B′: along one fin (S–G–D)'), 'middle', 15, 700);
  right += txt(461, 156, T('源極磊晶', 'Source epi'), 'middle', 13.5, 700) + txt(639, 156, T('汲極磊晶', 'Drain epi'), 'middle', 13.5, 700);
  right += txt(550, 220, T('通道（鰭）', 'Channel (fin)'), 'middle', 13.5, 700, '#1e293b');
  right += `<path d="M598 140 L640 122" stroke="#475569" stroke-width="0.8"/>` + txt(644, 124, T('間隔層', 'Spacer'), 'start', 13.5, 700, '#15803d');
  right += txt(550, 330, T('矽基板', 'Si substrate'), 'middle', 13.5, 700, '#1e293b');
  const legendItems = [['si', T('矽 Si', 'Si')], ['oxide', T('STI 氧化層', 'STI oxide')], ['highk', T('高介電層', 'High-k')], ['metal-gate', T('金屬閘極', 'Metal gate')], ['nitride', T('氮化矽間隔層', 'SiN spacer')], ['epi', T('源汲磊晶', 'S/D epi')]];
  const legend = legendItems.map(([k, label], i) => `<g transform="translate(${40 + i * 112} 372)"><rect width="14" height="14" style="${m(k)}" stroke-width="1"/>${txt(20, 12.5, label, 'start', 13.5)}</g>`).join('');
  const note = txt(700, 30, T('示意圖，未按比例 · Hfin：Wfin 約 5：1', 'Schematic, not to scale · Hfin:Wfin about 5:1'), 'end', 13, 400, '#475569');
  const aria = T('FinFET 示意剖面：矽基板、STI 氧化層、三根鰭片，金屬閘極經高介電層包住鰭片三面，側壁間隔層與凸起源汲磊晶，標示 Hfin、Wfin 與 Lg，未按比例', 'FinFET schematic cross-sections: Si substrate, STI oxide, three fins, metal gate wrapping three sides over a high-k layer, spacers and raised source/drain epi, with Hfin, Wfin and Lg marked; not to scale');
  return `<svg class="ds-figure-svg" viewBox="0 0 740 400" role="img" aria-label="${esc(aria)}"><rect width="740" height="400" fill="#ffffff"/>${note}${left}${right}${legend}</svg>`;
}

function imageGallery(isEn) {
  const P = PHOTO_CREDITS;
  const slots = [
    photoSlot({
      src: 'assets/photos/hero-amis-cleanroom.webp', width: 1600, height: 900, isEn, credit: P.hero,
      num: 'Figure E.1',
      title: isEn ? 'Cleanroom yellow-light area' : '無塵室黃光區',
      alt: isEn ? 'Operator in a cleanroom suit at a wafer-processing tool under yellow lighting, raised perforated floor' : '穿無塵衣的操作員在黃光照明下操作晶圓製程機台，地面為高架穿孔地板',
      body: isEn ? 'A fully gowned operator works at a stainless-steel wafer-processing tool under yellow (UV-filtered) lighting, on a raised perforated floor that returns airflow; photographed in a research laboratory cleanroom.' : '穿全身無塵衣的操作員在黃光（濾除紫外光）照明下操作不鏽鋼晶圓製程機台，腳下是讓氣流回風的高架穿孔地板；攝於研究實驗室無塵室。'
    }),
    photoSlot({
      src: 'assets/photos/wafer-notch-and-flat.webp', width: 1200, height: 877, isEn, credit: P.notch,
      num: 'Figure E.2',
      title: isEn ? 'Wafer flat vs notch' : '晶圓平邊與缺口',
      alt: isEn ? 'Top: flat on a 150 mm wafer; bottom: notch on a 200 mm wafer, with a match for scale' : '上：150 mm 晶圓的平邊；下：200 mm 晶圓的缺口，旁有火柴作比例',
      body: isEn ? 'Top: flat on an older 150 mm (6-inch) wafer. Bottom: notch on a 200 mm wafer. 300 mm wafers use a notch only.' : '上方是較舊的 150 mm（6 吋）晶圓平邊，下方是 200 mm 晶圓的缺口；300 mm 晶圓只用缺口。'
    }),
    photoSlot({
      src: 'assets/photos/litho-autostep-i-line-stepper.webp', width: 1200, height: 900, isEn, credit: P.litho,
      num: 'Figure E.3',
      title: isEn ? 'i-line stepper' : 'i-line 步進曝光機',
      alt: isEn ? 'Autostep i-line stepper in a university yellow-light cleanroom' : '大學黃光無塵室中的 Autostep i-line 步進曝光機',
      body: isEn ? 'An i-line (365 nm) stepper in a university yellow-light cleanroom. Production DUV/EUV scanners are much larger.' : '大學黃光無塵室中的 i-line（365 nm）步進曝光機；量產用 DUV／EUV 掃描機台大得多。'
    }),
    `<figure class="illus-slot ds-figure finfet-figure">${finfetSvg(isEn)}${figCaption('Figure E.4', isEn ? 'FinFET structure' : 'FinFET 結構', isEn ? 'Gate wraps three sides of each fin over a high-k dielectric; spacers separate the gate from raised source/drain epi. Schematic, not to scale.' : '閘極隔著高介電層包住每根鰭片的三面；間隔層把閘極與凸起的源汲磊晶隔開。示意圖，未按比例。', `<span class="ds-fig-credit">${isEn ? 'Drawing: this site' : '繪圖：本站'}</span>`, isEn)}</figure>`,
    photoSlot({
      src: 'assets/photos/cowos-p100-hbm-cross-section.webp', width: 1200, height: 812, isEn, credit: P.cowos,
      num: 'Figure E.5',
      title: isEn ? 'CoWoS package cross-section' : 'CoWoS 封裝剖面',
      alt: isEn ? 'Cross-section of an NVIDIA Tesla P100 package: HBM2 stack of DRAM dies on a logic die, silicon interposer and the GP100 die, with thickness notes' : 'NVIDIA Tesla P100 封裝剖面：HBM2 堆疊（DRAM 晶粒疊在邏輯晶粒上）、矽中介層與 GP100 晶粒，附厚度註記',
      body: isEn ? 'NVIDIA Tesla P100 (TSMC CoWoS): HBM2 stack, silicon interposer (~100 µm) and GP100 die. Thickness notes are from the photographer.' : 'NVIDIA Tesla P100（TSMC CoWoS）：HBM2 堆疊、矽中介層（約 100 µm）與 GP100 晶粒；厚度註記來自攝影者。'
    })
  ];
  const title = isEn ? 'Reference images' : '參考影像';
  const lead = isEn
    ? 'Real, licensed photographs from Wikimedia Commons, plus one schematic drawn by this site. Each caption names the author, license and source.'
    : '有授權的真實照片（Wikimedia Commons），加上一張本站繪製的示意圖；每張圖說都列出作者、授權與來源。';
  return `<section class="ds-section" aria-labelledby="illusSlotsTitle"><p class="ds-kicker">${isEn ? 'Photos' : '照片'}</p><h2 id="illusSlotsTitle">${title}</h2><p>${lead}</p><div class="illus-grid">${slots.join('')}</div></section>`;
}

export function renderExploreVisuals(isEn) {
  const chartTitle = isEn ? 'What this hub actually counts' : '這座知識庫數得出的東西';
  const chartLead = isEn
    ? 'Bars below are either counts from this repository or a cited public standard. They are not process capability, yield, or cost.'
    : '下面的長條不是製程能力、良率或成本。它們只來自本倉庫的計數，或一份有出處的公開標準。';
  return `${fabFlowStrip(isEn)}<section class="ds-section" aria-labelledby="hubChartsTitle"><p class="ds-kicker">${isEn ? 'Data' : '量化統計'}</p><h2 id="hubChartsTitle">${chartTitle}</h2><p>${chartLead}</p><div class="chart-grid">${curriculumChart(isEn)}${isoChart(isEn)}</div></section>${imageGallery(isEn)}`;
}
