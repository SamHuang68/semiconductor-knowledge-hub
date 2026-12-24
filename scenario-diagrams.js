const esc = text => String(text).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/**
 * 產出情境探索頁首晶圓示意 SVG（2.37.3：300 mm 晶圓只有缺口，缺口切入晶圓邊緣，移除錯誤的右側平邊）。
 * index.html 內的靜態 SVG 與本函式輸出一致。
 *
 * @param {boolean} [isEn=false] 是否為英文介面
 * @returns {string} SVG HTML 字串
 */
export function waferPathWithNotch(cx, cy, r, half, depth) {
  const y = cy + Math.sqrt(r * r - half * half);
  const f = n => Number(n.toFixed(2));
  return `M${f(cx - half)} ${f(y)} A${r} ${r} 0 1 1 ${f(cx + half)} ${f(y)} L${cx} ${f(cy + r - depth)} Z`;
}

export function waferArt(isEn = false) {
  const dies = [];
  for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) {
    const dx = x - 4;
    const dy = y - 4;
    if (dx * dx + dy * dy > 18) continue;
    const partial = (x + y) % 5 === 0;
    dies.push(`<rect x="${100 + x * 18}" y="${46 + y * 18}" width="15" height="15" fill="${partial ? '#fde68a' : '#99f6e4'}" stroke="#0f766e" stroke-width="0.6"/>`);
  }
  const aria = isEn
    ? 'Illustrative 300 mm silicon wafer: die grid and bottom notch, not to scale'
    : '300 mm 晶圓示意：晶粒格與下方缺口，未按比例';
  return `<svg viewBox="70 16 220 220" role="img" aria-label="${aria}" data-i18n-aria="explore_wafer_aria">
    <path d="${waferPathWithNotch(180, 126, 104, 7, 10)}" fill="#e2e8f0" stroke="#334155" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="180" cy="126" r="92" fill="#f8fafc" stroke="#64748b"/>
    ${dies.join('')}
    <text x="180" y="139" text-anchor="middle" fill="#0f172a" font-size="36" font-weight="700" stroke="#f8fafc" stroke-width="8" stroke-linejoin="round" paint-order="stroke">Si</text>
  </svg>`;
}

/**
 * 產出圖案轉移剖面步驟示意 SVG（2.37.2 支援中英雙語）。
 *
 * @param {number} index 步驟索引（-1 表示起始矽基板）
 * @param {boolean} [isEn=false] 是否為英文介面
 * @returns {string} SVG HTML 字串
 */
export function crossSection(index, isEn = false) {
  const labels = isEn
    ? [
        'Target film covers substrate',
        'Photoresist coats the film',
        'Resist opens; film beneath remains intact',
        'Etch patterns the film; resist still on top',
        'Resist stripped, leaving patterned film',
        'Measure critical dimension (CD)'
      ]
    : ['待加工薄膜覆蓋基板', '光阻覆蓋薄膜', '光阻形成開口，下方薄膜仍完整', '蝕刻後薄膜形成圖形，光阻仍在', '去除光阻，留下材料圖形', '量測圖形尺寸'];
  const aria = index < 0
    ? (isEn ? 'Bare silicon substrate before target film deposition' : '尚未鋪設目標薄膜的矽基板')
    : labels[index];
  const windows = [48, 168, 288];
  const filmFull = index >= 0 && index < 3;
  const filmPattern = index >= 3;
  const resistFull = index === 1;
  const resistOpen = index === 2 || index === 3;
  let layers = '<rect x="36" y="168" width="360" height="52" fill="#c7d2dc" stroke="#334155"/>';
  layers += `<text x="216" y="200" text-anchor="middle" fill="#0f172a" font-size="14">${isEn ? 'Silicon Substrate' : '矽基板'}</text>`;
  if (filmFull) layers += '<rect x="36" y="132" width="360" height="36" fill="#57bdb3" stroke="#0f766e"/>';
  if (filmPattern) layers += windows.map(x => `<rect x="${x}" y="132" width="72" height="36" fill="#57bdb3" stroke="#0f766e"/>`).join('');
  if (resistFull) layers += '<rect x="36" y="96" width="360" height="36" fill="#fde68a" stroke="#92400e"/>';
  if (resistOpen) layers += windows.map(x => `<rect x="${x}" y="96" width="72" height="36" fill="#fde68a" stroke="#92400e"/>`).join('');
  if (index === 3) layers += windows.map(x => `<path d="M${x + 36} 78 v58" fill="none" stroke="#0f766e" stroke-width="1.5" stroke-dasharray="3 3"/>`).join('');
  if (index === 5) layers += '<path d="M48 120 h72 M48 120 v12 M120 120 v12" fill="none" stroke="#0f172a" stroke-width="1.5"/><text x="84" y="112" text-anchor="middle" fill="#0f172a" font-size="12">CD</text>';
  const callout = index < 0
    ? (isEn ? 'Substrate only' : '只有基板')
    : (index < 3
      ? (isEn ? 'Target film remains continuous' : '目標薄膜仍連續')
      : (isEn ? 'Film beneath openings is patterned into lines' : '開口下的薄膜已分成線條'));
  const scaleNote = isEn ? 'Not to scale · Colors match material legend' : '未按比例 · 顏色對應圖例';
  const resistLabel = isEn ? 'Resist' : '光阻';
  const filmLabel = isEn ? 'Target Film' : '目標薄膜';
  return `<svg viewBox="0 0 520 256" role="img" aria-label="${aria}">
    <text x="16" y="24" fill="#334155" font-size="12">${scaleNote}</text>
    <text x="16" y="49" fill="#0f172a" font-size="14" font-weight="700">${aria}</text>
    ${layers}
    <text x="404" y="118" fill="#92400e" font-size="12">${resistFull || resistOpen ? resistLabel : ''}</text>
    <text x="404" y="154" fill="#0f766e" font-size="12">${index >= 0 ? filmLabel : ''}</text>
    <text x="16" y="246" fill="#334155" font-size="12">${callout}</text>
  </svg>`;
}

/**
 * 產出三種封裝結構示意 SVG（2.37.2 支援中英雙語）。
 *
 * @param {number} index 封裝架構索引（0=單晶粒, 1=2.5D 中介層, 2=3D 堆疊）
 * @param {boolean} [isEn=false] 是否為英文介面
 * @returns {string} SVG HTML 字串
 */
export function packageArt(index, isEn = false) {
  // 配色沿用第 21 章剖面圖：晶粒淡青、矽中介層灰、封裝基板淡灰。黃色只留給光阻。
  const aria = (isEn
    ? [
        'Single die mounted above package substrate',
        'Side-by-side dies linked through an interposer',
        'Vertically stacked dies interconnected directly'
      ]
    : ['單晶粒位於封裝基板上方', '晶粒並排，透過中介結構連接', '晶粒垂直堆疊並相互連接'])[index];
  const balls = Array.from({ length: 8 }, (_, i) => `<circle cx="${82 + i * 36}" cy="202" r="6" fill="#f4b183" stroke="#92400e"/>`).join('');
  const substrateLabel = isEn ? 'Package Substrate' : '封裝基板';
  const dieLabel = isEn ? 'Die' : '晶粒';
  const interposerLabel = isEn ? 'Interposer' : '中介層';
  const lowerDieLabel = isEn ? 'Lower Die' : '下層晶粒';
  const upperDieLabel = isEn ? 'Upper Die' : '上層晶粒';
  const scaleNote = isEn ? 'Not to scale · Parallel architectures, no sequence' : '未按比例 · 並列結構，沒有先後';
  const substrate = `<rect x="28" y="168" width="360" height="28" fill="#e2e8f0" stroke="#334155"/><text x="208" y="187" text-anchor="middle" fill="#0f172a" font-size="13">${substrateLabel}</text>`;
  let body = '';
  if (index === 0) {
    body = `<rect x="132" y="96" width="152" height="56" fill="#99f6e4" stroke="#0f766e"/><text x="208" y="128" text-anchor="middle" fill="#0f172a" font-size="14">${dieLabel}</text><path d="M156 152 v16 M208 152 v16 M260 152 v16" stroke="#92400e" stroke-width="3"/>`;
  } else if (index === 1) {
    body = `<rect x="40" y="148" width="336" height="20" fill="#c7d2dc" stroke="#334155"/><path d="M96 158 H160 M256 158 H312" stroke="#92400e" stroke-width="2"/><text x="208" y="163" text-anchor="middle" fill="#0f172a" font-size="12">${interposerLabel}</text><rect x="72" y="100" width="120" height="48" fill="#99f6e4" stroke="#0f766e"/><rect x="220" y="108" width="100" height="40" fill="#99f6e4" stroke="#0f766e"/><text x="132" y="128" text-anchor="middle" fill="#0f172a" font-size="13">${dieLabel}</text><text x="270" y="132" text-anchor="middle" fill="#0f172a" font-size="13">${dieLabel}</text>`;
  } else {
    body = `<rect x="108" y="128" width="200" height="40" fill="#bae6fd" stroke="#075985"/><text x="208" y="153" text-anchor="middle" fill="#0f172a" font-size="13">${lowerDieLabel}</text><rect x="108" y="76" width="200" height="40" fill="#99f6e4" stroke="#0f766e"/><text x="208" y="101" text-anchor="middle" fill="#0f172a" font-size="13">${upperDieLabel}</text><path d="M148 116 v12 M188 116 v12 M228 116 v12 M268 116 v12" stroke="#92400e" stroke-width="4"/>`;
  }
  return `<svg viewBox="0 0 420 250" role="img" aria-label="${aria}"><text x="16" y="20" fill="#334155" font-size="12">${scaleNote}</text><text x="16" y="43" fill="#0f172a" font-size="14" font-weight="700">${aria}</text>${substrate}${balls}${body}</svg>`;
}

/**
 * 產出製程監控訊號示意 SVG（2.37.2 支援中英雙語）。
 *
 * @param {number} index 步驟索引
 * @param {boolean} [isEn=false] 是否為英文介面
 * @returns {string} SVG HTML 字串
 */
export function signalArt(index, isEn = false) {
  const abnormal = index > 2;
  const aria = isEn ? 'Process monitoring schematic; illustrative only' : '製程監控示意；沒有實際量測值';
  const caption = abnormal
    ? (isEn ? 'Base disposition on real metrology data' : '異常處置依據須回到實際量測')
    : (isEn ? 'Verify data first, then interpret signal' : '先確認資料，再判讀訊號');
  return `<svg viewBox="0 0 336 220" role="img" aria-label="${aria}"><path d="M30 30v145h280M30 57h280M30 143h280" fill="none" stroke="#7194a1" stroke-dasharray="5 5"/><polyline points="30,103 63,89 96,111 129,90 162,102 195,80 228,${abnormal ? 35 : 99} 261,${abnormal ? 46 : 86} 294,${abnormal ? 34 : 100}" fill="none" stroke="${abnormal ? '#c2410c' : '#0369a1'}" stroke-width="3"/><text x="168" y="205" text-anchor="middle" fill="#334155" font-size="14">${caption}</text></svg>`;
}

/**
 * 產出晶片旅程階段示意 SVG（2.37.2 支援中英雙語）。
 *
 * @param {number} index 階段索引（0–4）
 * @param {boolean} [isEn=false] 是否為英文介面
 * @returns {string} SVG HTML 字串
 */
export function journeyArt(index, isEn = false) {
  if (index === 4) return packageArt(0, isEn);
  const caption = (isEn
    ? [
        'Blank wafer · Material surface',
        'Zoomed view · Simplified planar device',
        'Zoomed view · Multilayer interconnects',
        'Test & binning · Illustrative yield only'
      ]
    : ['空白晶圓 · 材料表面', '局部放大 · 簡化平面元件', '局部放大 · 多層互連', '測試與分類 · 非實際良率'])[index];
  const scaleNote = isEn ? 'Not to scale' : '未按比例';
  let drawing = '';
  if (index === 0) {
    drawing = `<circle cx="180" cy="120" r="78" fill="#e2e8f0" stroke="#334155" stroke-width="2"/><circle cx="180" cy="120" r="70" fill="#f8fafc" stroke="#64748b"/><path d="M166 196 l14 -10 14 10" fill="#f8fafc" stroke="#334155"/><text x="180" y="124" text-anchor="middle" fill="#0f172a" font-size="14">${isEn ? 'Si Wafer' : '矽晶圓'}</text>`;
  }
  if (index === 1) {
    drawing = `<rect x="40" y="132" width="320" height="64" fill="#c7d2dc" stroke="#334155"/><rect x="70" y="132" width="70" height="28" fill="#84919e" stroke="#334155"/><rect x="250" y="132" width="70" height="28" fill="#84919e" stroke="#334155"/><rect x="150" y="112" width="80" height="20" fill="#dbeafe" stroke="#3b82f6"/><path d="M230 122 h7" stroke="#334155"/><text x="241" y="126" fill="#0f172a" font-size="12">${isEn ? 'Gate oxide' : '閘極氧化層'}</text><rect x="150" y="68" width="80" height="44" fill="#fbcfe8" stroke="#be185d"/><text x="190" y="94" text-anchor="middle" fill="#0f172a" font-size="14">${isEn ? 'Gate' : '閘極'}</text><text x="105" y="176" text-anchor="middle" fill="#0f172a" font-size="13">${isEn ? 'Source' : '源極'}</text><text x="285" y="176" text-anchor="middle" fill="#0f172a" font-size="13">${isEn ? 'Drain' : '汲極'}</text>`;
  }
  if (index === 2) {
    drawing = `<rect x="40" y="150" width="320" height="36" fill="#c7d2dc" stroke="#334155"/><text x="200" y="172" text-anchor="middle" fill="#0f172a" font-size="13">${isEn ? 'Device Region' : '元件區'}</text><rect x="40" y="78" width="320" height="72" fill="#f8fafc" stroke="#64748b"/><path d="M70 132 h90 M190 132 h70 M110 100 h80 M210 100 h80" stroke="#d97706" stroke-width="8" stroke-linecap="square"/><path d="M100 150 v-18 M230 150 v-50" stroke="#d97706" stroke-width="6"/><text x="56" y="70" fill="#0f172a" font-size="13">${isEn ? 'Dielectric' : '介電層'}</text><text x="300" y="96" fill="#92400e" font-size="12">${isEn ? 'Metal' : '金屬'}</text>`;
  }
  if (index === 3) {
    const dies = Array.from({ length: 25 }, (_, i) => `<rect x="${210 + (i % 5) * 22}" y="${58 + Math.floor(i / 5) * 22}" width="18" height="18" fill="${i % 7 === 0 ? '#fde68a' : '#99f6e4'}" stroke="#0f766e"/>`).join('');
    drawing = `<rect x="36" y="52" width="140" height="120" fill="#f8fafc" stroke="#334155"/><path d="M52 140 l20 -28 16 12 18 -36 16 10 28 -24" fill="none" stroke="#075985" stroke-width="2"/><text x="106" y="78" text-anchor="middle" fill="#0f172a" font-size="16">WAT</text><text x="106" y="156" text-anchor="middle" fill="#334155" font-size="12">${isEn ? 'Parametric Test' : '製程電性'}</text>${dies}<text x="264" y="190" text-anchor="middle" fill="#334155" font-size="12">${isEn ? 'Illustrative binning only' : '分類示意，非實際良率'}</text>`;
  }
  return `<svg viewBox="0 0 420 230" role="img" aria-label="${caption}"><text x="16" y="22" fill="#334155" font-size="12">${scaleNote}</text><g transform="translate(${[30, 10, 10, 34][index]})">${drawing}</g><text x="210" y="218" text-anchor="middle" fill="#334155" font-size="13">${caption}</text></svg>`;
}

/**
 * 產出晶圓廠派工系統角色互動圖（2.37.2 支援中英雙語）。
 *
 * @param {object} s 情境資料物件
 * @param {number} index 節點索引
 * @param {boolean} [isEn=false] 是否為英文介面
 * @returns {string} HTML 字串
 */
export function dispatchArt(s, index, isEn = false) {
  const roles = isEn
    ? [
        ['MES', 'Route / lot state', 18, 20, [0, 3, 4]],
        ['RTD / Dispatch', 'Queue scheduling', 204, 20, [1]],
        ['EAP / Automation', 'Verify & log back', 18, 122, [3, 4]],
        ['Process Tool', 'Recipe & run', 204, 122, [1, 2, 3, 4]],
        ['AMHS / OHT', 'FOUP transport', 18, 224, [2]]
      ]
    : [
        ['MES', '路徑／批次狀態', 18, 20, [0, 3, 4]],
        ['派工系統', '安排作業', 204, 20, [1]],
        ['機台自動化', '核對／回寫', 18, 122, [3, 4]],
        ['加工機台', '配方與加工', 204, 122, [1, 2, 3, 4]],
        ['搬運系統', '晶圓盒（FOUP）', 18, 224, [2]]
      ];
  const node = s.nodes[index];
  const nodeTitle = isEn ? (node.titleEn || node.title) : node.title;
  const focusSuffix = isEn ? ', current focus' : '，本節焦點';
  const box = ([title, detail, x, y, active]) => `<div class="dispatch-role ${active.includes(index) ? 'is-active' : ''}" style="left:${x / 360 * 100}%;top:${y / 320 * 100}%" role="group" aria-label="${title}${active.includes(index) ? focusSuffix : ''}"><strong>${title}</strong><span>${detail}</span></div>`;
  const line = (d, active, physical = false) => `<path d="${d}" fill="none" stroke="${active ? '#0f766e' : '#64748b'}" stroke-width="${active ? 3 : 1.5}" ${physical ? '' : 'stroke-dasharray="5 4"'}/>`;
  const groupAria = isEn ? `System roles for ${esc(nodeTitle)}` : `${esc(nodeTitle)}的系統角色`;
  const physicalLabel = isEn ? 'FOUP transfer' : '晶圓盒搬運';
  const focusLabel = isEn ? `Current focus: ${esc(nodeTitle)}` : `本節焦點：${esc(nodeTitle)}`;
  return `<div class="dispatch-diagram" role="group" aria-label="${groupAria}"><svg class="dispatch-lines" viewBox="0 0 360 320" preserveAspectRatio="none" aria-hidden="true">
    ${line('M156 52h48m-8-5 8 5-8 5', index < 2)}
    ${line('M273 84v38m-5-8 5 8 5-8', index === 1)}
    ${line('M87 84v38m-5-8 5 8 5-8m-10-22 5-8 5 8', index >= 3)}
    ${line('M156 154h48m-8-5 8 5-8 5m-32-10-8 5 8 5', index >= 3)}
    ${line('M156 256h117v-70m-5 8 5-8 5 8', index === 2, true)}
    </svg>${roles.map(box).join('')}<span class="dispatch-physical">${physicalLabel}</span></div><p class="dispatch-focus">${focusLabel}</p>`;
}

const openComparisons = new Set();
export const comparisonIsOpen = id => openComparisons.has(id);
const changesZh = [
  '從矽基板起始狀態，到待加工薄膜覆蓋表面。',
  '薄膜上新增光阻，薄膜本身的形狀尚未改變。',
  '連續光阻形成開口；下方目標薄膜仍完整。',
  '開口下的目標薄膜被移除；保護區上方仍保留光阻。',
  '光阻被移除，目標材料的圖形保留下來。',
  '增加尺寸量測標示；量測本身不代表材料形狀改變。'
];
const changesEn = [
  'From bare silicon substrate to a blanket target film covering the surface.',
  'Photoresist is coated on top; the target film geometry has not changed yet.',
  'Openings form in the resist while the underlying target film remains intact.',
  'Exposed target film is etched away while resist protects covered regions.',
  'Photoresist is stripped, leaving the patterned target film behind.',
  'Dimensional metrology is added; measurement does not alter film shape.'
];

/**
 * 渲染圖案轉移前後對照或封裝結構並列比較區塊（2.37.2 支援中英雙語）。
 *
 * @param {object} s 情境資料物件
 * @param {object} n 當前節點物件
 * @param {boolean} [isEn=false] 是否為英文介面
 * @returns {string} HTML 字串
 */
export function renderComparison(s, n, isEn = false) {
  if (!['pattern', 'packaging'].includes(s.id)) return '';
  const index = s.nodes.indexOf(n);
  const pattern = s.id === 'pattern';
  const nTitle = isEn ? (n.titleEn || n.title) : n.title;
  const kicker = pattern
    ? (isEn ? 'Same location · Compare material state' : '同一位置 · 對照材料變化')
    : (isEn ? 'Same viewpoint · Compare interconnect paths' : '相同觀察角度 · 對照連接方式');
  const heading = pattern
    ? (isEn ? `${esc(nTitle)}: Before vs. After` : `${esc(nTitle)}：前後有何不同？`)
    : (isEn ? 'Compare all three packaging architectures' : '三種封裝結構，一起看');
  const backLabel = isEn ? 'Back to detail ↑' : '返回解說 ↑';
  const changes = isEn ? changesEn : changesZh;
  const prevNodeTitle = index ? (isEn ? (s.nodes[index - 1].titleEn || s.nodes[index - 1].title) : s.nodes[index - 1].title) : (isEn ? 'Bare Silicon Substrate' : '起始矽基板');

  const bodyHtml = pattern
    ? `<p class="comparison-change">${changes[index]}</p><div class="comparison-legend" aria-label="${isEn ? 'Material legend' : '材料圖例'}"><span><i aria-hidden="true"></i>${isEn ? 'Silicon Substrate' : '矽基板'}</span><span><i aria-hidden="true"></i>${isEn ? 'Target Film' : '目標薄膜'}</span><span><i aria-hidden="true"></i>${isEn ? 'Photoresist' : '光阻'}</span></div><div class="comparison-pair"><figure><figcaption><span>${isEn ? 'Before' : '之前'}</span>${esc(prevNodeTitle)}</figcaption>${crossSection(index - 1, isEn)}</figure><figure><figcaption><span>${isEn ? 'After' : '之後'}</span>${esc(nTitle)}</figcaption>${crossSection(index, isEn)}</figure></div><nav class="comparison-steps" aria-label="${isEn ? 'Select process step to compare' : '選擇要對照的製程步驟'}">${s.nodes.map((node, i) => `<a href="#explore/pattern/${node.id}" ${node.id === n.id ? 'aria-current="step"' : ''}>${i + 1}. ${esc(isEn ? (node.titleEn || node.title) : node.title)}</a>`).join('')}</nav>`
    : `<div class="packaging-comparison">${s.nodes.map((node, i) => {
        const t = isEn ? (node.titleEn || node.title) : node.title;
        const d = isEn ? (node.detailEn || node.detail) : node.detail;
        const l = isEn ? (node.lookEn || node.look) : node.look;
        const r = isEn ? (node.resultEn || node.result) : node.result;
        return `<article class="package-option ${node.id === n.id ? 'is-selected' : ''}"><h4><a href="#explore/packaging/${node.id}" ${node.id === n.id ? 'aria-current="true"' : ''}>${esc(t)}${node.id === n.id ? `<span>${isEn ? 'Viewing' : '目前查看'}</span>` : ''}</a></h4><div class="package-option-art">${packageArt(i, isEn)}</div><dl><dt>${isEn ? 'Interconnect' : '如何連接'}</dt><dd>${esc(d)}</dd><dt>${isEn ? 'Key Focus' : '工程重點'}</dt><dd>${esc(l)}</dd><dt>${isEn ? 'Takeaway' : '理解目標'}</dt><dd>${esc(r)}</dd></dl><a class="comparison-source" href="#${node.chapter}?from=packaging%2F${node.id}">${isEn ? 'Read source chapter ↗' : '閱讀本項教材 ↗'}</a></article>`;
      }).join('')}</div>`;

  const note = pattern
    ? (isEn ? 'State comparison of the same teaching cross-section, not to scale; colors represent distinct materials.' : '同一教學剖面的狀態對照，未按比例；顏色表示不同材料。')
    : (isEn ? 'Parallel options with no ranking or chronological order; equal frames do not imply equal physical dimensions or specific commercial products.' : '並列選項，沒有先後或優劣排名；同樣大小的圖框不代表實際尺寸相同，非特定產品結構。');

  return `<section id="diagramComparison" class="visual-comparison" ${comparisonIsOpen(s.id) ? '' : 'hidden'} aria-labelledby="comparisonTitle">
    <div class="comparison-heading"><div><p class="explorer-kicker">${kicker}</p><h3 id="comparisonTitle" tabindex="-1">${heading}</h3></div><button type="button" data-explorer-view="detail">${backLabel}</button></div>
    ${bodyHtml}
    <p class="comparison-note">${note}</p>
  </section>`;
}

export function bindComparison(container, id, revealComparison) {
  const button = container.querySelector('.compare-toggle');
  if (!button) return;
  button.addEventListener('click', () => {
    const open = !comparisonIsOpen(id);
    if (open) openComparisons.add(id); else openComparisons.delete(id);
    button.setAttribute('aria-expanded', String(open));
    container.querySelector('#diagramComparison').hidden = !open;
    if (open) revealComparison();
  });
}
