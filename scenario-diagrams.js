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
  if (filmFull) layers += '<rect x="36" y="132" width="360" height="36" fill="#dbeafe" stroke="#3b82f6"/>';
  if (filmPattern) layers += windows.map(x => `<rect x="${x}" y="132" width="72" height="36" fill="#dbeafe" stroke="#3b82f6"/>`).join('');
  if (resistFull) layers += '<rect x="36" y="96" width="360" height="36" fill="#fde68a" stroke="#92400e"/>';
  if (resistOpen) layers += windows.map(x => `<rect x="${x}" y="96" width="72" height="36" fill="#fde68a" stroke="#92400e"/>`).join('');
  const arrow = (x, y1, y2, color) => `<path d="M${x} ${y1} V${y2 - 6}" stroke="${color}" stroke-width="1.8"/><path d="M${x} ${y2} l-4 -8 h8 Z" fill="${color}"/>`;
  // 曝光：光罩的遮光區在留下的線條正上方；光穿過其餘部分，照到的光阻顯影後洗掉（虛線）
  if (index === 2) layers += '<rect x="36" y="63" width="360" height="7" fill="#dbeafe" stroke="#3b82f6"/>' + windows.map(x => `<rect x="${x}" y="70" width="72" height="6" fill="#0f172a"/>`).join('')
    + [[36, 12], [120, 48], [240, 48], [360, 36]].map(([x, w]) => `<rect x="${x}" y="96" width="${w}" height="36" fill="none" stroke="#b45309" stroke-opacity=".55" stroke-dasharray="4 3"/>`).join('')
    + [42, 134, 154, 254, 274, 370, 386].map(x => arrow(x, 78, 130, '#3b82f6')).join('');
  // 蝕刻：離子從開口打到矽基板，落在光阻上的被擋住；虛線是被移除的薄膜
  if (index === 3) layers += [[36, 12], [120, 48], [240, 48], [360, 36]].map(([x, w]) => `<rect x="${x}" y="132" width="${w}" height="36" fill="none" stroke="#3b82f6" stroke-opacity=".6" stroke-dasharray="4 3"/>`).join('')
    + [132, 156, 252, 276, 378].map(x => arrow(x, 62, 166, '#6d28d9')).join('') + [84, 204, 324].map(x => arrow(x, 62, 94, '#6d28d9')).join('');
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
    <text x="404" y="154" fill="#075985" font-size="12">${index >= 0 ? filmLabel : ''}</text>
    <text x="16" y="246" fill="#334155" font-size="12">${callout}</text>
  </svg>`;
}

/**
 * 產出三種封裝結構示意 SVG（2.37.2 支援中英雙語）。
 *
 * @param {number} index 封裝架構索引（0=單晶粒, 1=2.5D 中介層, 2=3D 堆疊）
 * @param {boolean} [isEn=false] 是否為英文介面
 * @param {boolean} [inJourney=false] 用在晶圓旅程時只有一種結構，不寫「並列結構」
 * @returns {string} SVG HTML 字串
 */
export function packageArt(index, isEn = false, inJourney = false) {
  // 配色沿用第 21 章剖面圖：晶粒淡青、矽中介層灰、封裝基板淡灰、銲錫銀灰、銅橘。黃色只留給光阻；深青線是一條訊號走的路。
  const aria = (isEn
    ? [
        'Single die mounted above package substrate',
        'Side-by-side dies linked through an interposer',
        'Vertically stacked dies interconnected directly'
      ]
    : ['單晶粒位於封裝基板上方', '晶粒並排，透過中介結構連接', '晶粒垂直堆疊並相互連接'])[index];
  const solder = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#e5e7eb" stroke="#6b7280" stroke-width="1.4"/>`;
  const row = (n, x, step, y, r) => Array.from({ length: n }, (_, i) => solder(x + i * step, y, r)).join('');
  const tsv = (x, y, h, path) => `<rect x="${x - 2.5}" y="${y}" width="5" height="${h}" fill="${path ? '#0f766e' : '#f4b183'}" stroke="${path ? '#0f766e' : '#c2410c'}"/>`;
  const signal = d => `<path d="${d}" fill="none" stroke="#0f766e" stroke-width="2.4" stroke-linejoin="round"/>`;
  // 基板下的錫球比晶粒下的凸塊大
  const balls = Array.from({ length: 8 }, (_, i) => solder(82 + i * 36, 204, 8)).join('');
  const substrateLabel = isEn ? 'Package Substrate' : '封裝基板';
  const dieLabel = isEn ? 'Die' : '晶粒';
  const interposerLabel = isEn ? 'Interposer' : '中介層';
  const lowerDieLabel = isEn ? 'Lower Die' : '下層晶粒';
  const upperDieLabel = isEn ? 'Upper Die' : '上層晶粒';
  const scaleNote = inJourney ? (isEn ? 'Not to scale' : '未按比例') : (isEn ? 'Not to scale · Parallel architectures, no sequence' : '未按比例 · 並列結構，沒有先後');
  const substrate = `<rect x="28" y="168" width="360" height="28" fill="#e2e8f0" stroke="#334155"/><text x="208" y="187" text-anchor="middle" fill="#0f172a" font-size="13">${substrateLabel}</text>`;
  let body = '';
  if (index === 0) {
    body = `<rect x="132" y="96" width="152" height="60" fill="#99f6e4" stroke="#0f766e"/><text x="208" y="131" text-anchor="middle" fill="#0f172a" font-size="14">${dieLabel}</text>${row(7, 148, 20, 162, 6)}`;
  } else if (index === 1) {
    // 微凸塊接到中介層，頂面的細銅線把兩顆晶粒連起來，銅直孔上接微凸塊、下接較大的凸塊，三者對齊
    body = `<rect x="40" y="120" width="336" height="36" fill="#c7d2dc" stroke="#475569"/>${[88, 112, 136, 160, 256, 280, 304].map(x => tsv(x, 120, 36)).join('')}<text x="208" y="151" text-anchor="middle" fill="#0f172a" font-size="12">${interposerLabel}</text>
      <rect x="72" y="64" width="124" height="50" fill="#99f6e4" stroke="#0f766e"/><rect x="220" y="74" width="104" height="40" fill="#99f6e4" stroke="#0f766e"/>${row(10, 76, 12, 117, 3)}${row(8, 232, 12, 117, 3)}${signal('M184 120 V125 H232 V120')}${signal('M172 120 V131 H244 V120')}${row(13, 64, 24, 162, 6)}
      <text x="134" y="94" text-anchor="middle" fill="#0f172a" font-size="13">${dieLabel}</text><text x="272" y="99" text-anchor="middle" fill="#0f172a" font-size="13">${dieLabel}</text>`;
  } else {
    // 上層晶粒的訊號經微凸塊、下層晶粒裡的銅直孔與大凸塊，直接往下到基板
    body = `<rect x="108" y="114" width="200" height="42" fill="#99f6e4" stroke="#0f766e"/><rect x="108" y="62" width="200" height="44" fill="#99f6e4" stroke="#0f766e"/>${row(9, 128, 20, 110, 4)}${[148, 268, 288].map(x => tsv(x, 114, 42)).join('')}${row(9, 128, 20, 162, 6)}
      ${tsv(128, 114, 42, true)}${signal('M128 92 V172')}<text x="208" y="140" text-anchor="middle" fill="#0f172a" font-size="13">${lowerDieLabel}</text><text x="208" y="89" text-anchor="middle" fill="#0f172a" font-size="13">${upperDieLabel}</text>`;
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
  if (index === 4) return packageArt(0, isEn, true);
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
    // 源極、汲極伸到閘極邊緣正下方，中間的虛線是通道；兩側的隔離溝槽把元件和鄰居隔開
    drawing = `<rect x="20" y="126" width="360" height="72" fill="#c7d2dc" stroke="#475569"/><path d="M42 126 h32 l-3 44 h-26 Z M326 126 h32 l-3 44 h-26 Z" fill="#dbeafe" stroke="#3b82f6"/><path d="M74 126 H172 C172 146 164 158 148 158 H72 Z M326 126 H228 C228 146 236 158 252 158 H328 Z" fill="#84919e" stroke="#334155"/>
      <path d="M176 131 H224" stroke="#0f766e" stroke-width="2" stroke-dasharray="5 4"/><rect x="164" y="121" width="72" height="5" fill="#dbeafe" stroke="#3b82f6"/><rect x="164" y="62" width="72" height="59" fill="#fbcfe8" stroke="#be185d"/><path d="M164 64 C155 72 150 98 150 126 H164 Z M236 64 C245 72 250 98 250 126 H236 Z" fill="#bbf7d0" stroke="#15803d"/>
      <path d="M264 106 L230 123.5" stroke="#334155"/><text x="268" y="108" fill="#0f172a" font-size="12">${isEn ? 'Gate oxide' : '閘極氧化層'}</text><text x="200" y="97" text-anchor="middle" fill="#0f172a" font-size="14">${isEn ? 'Gate' : '閘極'}</text><text x="114" y="148" text-anchor="middle" fill="#0f172a" font-size="13">${isEn ? 'Source' : '源極'}</text><text x="286" y="148" text-anchor="middle" fill="#0f172a" font-size="13">${isEn ? 'Drain' : '汲極'}</text>`;
  }
  if (index === 2) {
    // 鎢接觸從元件接到第一層金屬，再由銅導孔一層層往上；越上層的線越寬越厚
    const cu = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#f4b183" stroke="#c2410c"/>`;
    const gate = x => `<rect x="${x - 26}" y="160" width="17" height="8" fill="#84919e" stroke="#334155"/><rect x="${x + 9}" y="160" width="17" height="8" fill="#84919e" stroke="#334155"/><rect x="${x - 8}" y="146" width="16" height="14" fill="#fbcfe8" stroke="#be185d"/>`;
    drawing = `<rect x="20" y="160" width="310" height="38" fill="#c7d2dc" stroke="#475569"/><rect x="20" y="58" width="310" height="102" fill="#f8fafc" stroke="#64748b"/><path d="M20 136 H330 M20 112 H330 M20 82 H330" stroke="#94a3b8"/>${[92, 240].map(gate).join('')}
      ${[74, 110, 222, 258].map(x => `<rect x="${x - 4}" y="136" width="8" height="24" fill="#6e879c" stroke="#1e3a4f"/>`).join('')}${cu(56, 124, 28, 12) + cu(98, 124, 50, 12) + cu(188, 124, 44, 12) + cu(250, 124, 50, 12)}${[64, 140, 196, 290].map(x => cu(x - 4, 112, 8, 12)).join('')}${cu(40, 96, 44, 16) + cu(124, 96, 90, 16) + cu(262, 96, 48, 16)}${cu(162, 82, 14, 14) + cu(280, 82, 14, 14)}${cu(134, 62, 180, 20)}
      <text x="175" y="188" text-anchor="middle" fill="#0f172a" font-size="13">${isEn ? 'Device Region' : '元件區'}</text><text x="24" y="50" fill="#0f172a" font-size="13">${isEn ? 'Dielectric' : '介電層'}</text><path d="M314 72 H336" stroke="#9a3412"/><text x="339" y="77" fill="#9a3412" font-size="12">${isEn ? 'Metal' : '金屬'}</text>`;
  }
  if (index === 3) {
    // 左：兩顆晶粒之間的切割道，探針壓在測試墊上量 WAT；右：晶圓逐顆測試，探針卡停在正在測的那一顆，還沒測的留白
    const key = [48, 74, 100, 126, 152];
    const wat = `<rect x="22" y="52" width="156" height="32" fill="#99f6e4" stroke="#0f766e"/><rect x="22" y="112" width="156" height="32" fill="#99f6e4" stroke="#0f766e"/><rect x="22" y="84" width="156" height="28" fill="#c7d2dc" stroke="#475569"/>${key.map(x => `<rect x="${x - 7}" y="92" width="14" height="14" fill="#e5e7eb" stroke="#6b7280"/>`).join('')}${key.slice(0, 4).map(x => `<path d="M${x + 12} 58 L${x + 17} 60 L${x + 1} 100 L${x - 1} 99 Z" fill="#6e879c" stroke="#1e3a4f"/>`).join('')}`;
    const dies = [];
    for (let j = -3; j < 3; j++) for (let i = -3; i < 3; i++) {
      const x = i * 17, y = j * 17;
      if (Math.max(Math.hypot(x, y), Math.hypot(x + 17, y), Math.hypot(x, y + 17), Math.hypot(x + 17, y + 17)) > 56) continue;
      const tested = j < 0 || (j === 0 && i < 1), fail = tested && (i * 5 + j * 3 + 40) % 9 === 0;
      dies.push(`<rect x="${310 + x + 1.5}" y="${100 + y + 1.5}" width="14" height="14" fill="${!tested ? '#f8fafc' : fail ? '#fdba74' : '#99f6e4'}" stroke="${!tested ? '#94a3b8' : fail ? '#c2410c' : '#0f766e'}"/>`);
    }
    drawing = `${wat}<text x="100" y="45" text-anchor="middle" fill="#0f172a" font-size="14">WAT</text><text x="100" y="166" text-anchor="middle" fill="#334155" font-size="12">${isEn ? 'Parametric Test' : '製程電性'}</text>
      <path d="${waferPathWithNotch(310, 100, 62, 6, 8)}" fill="#e2e8f0" stroke="#334155" stroke-width="1.6"/>${dies.join('')}<path d="M320 93 h32 v32 h-32 Z M327 100 v18 h18 v-18 Z" fill="#94a3b8" stroke="#1e293b" fill-rule="evenodd"/><path d="M327 109 h6 M345 109 h-6 M336 100 v6 M336 118 v-6" stroke="#1e3a4f" stroke-width="1.6"/>
      <text x="310" y="188" text-anchor="middle" fill="#334155" font-size="12">${isEn ? 'Illustrative binning only' : '分類示意，非實際良率'}</text>`;
  }
  return `<svg viewBox="0 0 420 230" role="img" aria-label="${caption}"><text x="16" y="22" fill="#334155" font-size="12">${scaleNote}</text><g transform="translate(${[30, 10, 10, 0][index]})">${drawing}</g><text x="210" y="218" text-anchor="middle" fill="#334155" font-size="13">${caption}</text></svg>`;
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
  // 虛線套到箭頭會斷成碎點，所以線和箭頭分開畫，箭頭一律實心；heads 是 [尖端 x, y, 方向 dx, dy]
  const line = (d, heads, active, physical = false) => {
    const color = active ? '#0f766e' : '#64748b', n = active ? 6 : 5;
    return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${active ? 3 : 1.5}" ${physical ? '' : 'stroke-dasharray="5 4"'}/>` + heads.map(([x, y, dx, dy]) => `<path d="M${x} ${y}L${x - dx * 10 - dy * n} ${y - dy * 10 - dx * n}L${x - dx * 10 + dy * n} ${y - dy * 10 + dx * n}Z" fill="${color}"/>`).join('');
  };
  // 搬運中的晶圓盒
  const foup = active => `<path d="M203 247 h8 v-4 h14 v4 h8 v20 h-30 Z" fill="${active ? '#99f6e4' : '#f8fafc'}" stroke="${active ? '#0f766e' : '#64748b'}" stroke-width="1.5"/><path d="M208 252 h20 M208 257 h20 M208 262 h20" stroke="${active ? '#0f766e' : '#64748b'}"/>`;
  const groupAria = isEn ? `System roles for ${esc(nodeTitle)}` : `${esc(nodeTitle)}的系統角色`;
  const physicalLabel = isEn ? 'FOUP transfer' : '晶圓盒搬運';
  const focusLabel = isEn ? `Current focus: ${esc(nodeTitle)}` : `本節焦點：${esc(nodeTitle)}`;
  return `<div class="dispatch-diagram" role="group" aria-label="${groupAria}"><svg class="dispatch-lines" viewBox="0 0 360 320" preserveAspectRatio="none" aria-hidden="true">
    ${line('M156 52H195', [[204, 52, 1, 0]], index < 2)}
    ${line('M273 84V113', [[273, 122, 0, 1]], index === 1)}
    ${line('M87 93V113', [[87, 122, 0, 1], [87, 84, 0, -1]], index >= 3)}
    ${line('M165 154H195', [[204, 154, 1, 0], [156, 154, -1, 0]], index >= 3)}
    ${line('M342 52H352V304H87V297', [[87, 288, 0, -1]], index === 1 || index === 2)}
    ${line('M156 256H273V195', [[273, 186, 0, -1]], index === 2, true)}
    ${foup(index === 2)}
    </svg>${roles.map(box).join('')}<span class="dispatch-physical">${physicalLabel}</span></div><p class="dispatch-focus">${focusLabel}</p>`;
}

/**
 * 良率異常情境後三個節點的示意：圈定範圍、追查、放行評估。訊號圖仍由 signalPreview 畫在下方。
 *
 * @param {number} index 節點索引（3=暫停與圈定範圍, 4=分析與修正, 5=驗證與放行評估；其他節點沒有）
 * @param {boolean} [isEn=false] 是否為英文介面
 * @returns {string} SVG HTML 字串
 */
export function qualityArt(index, isEn = false) {
  if (index < 3) return '';
  const text = (x, y, zh, en, fill = '#0f172a') => `<text x="${x}" y="${y}" text-anchor="middle" fill="${fill}" font-size="13">${isEn ? en : zh}</text>`;
  const bad = index !== 5;
  // 腔體：氣體噴頭在上，晶圓放在載台上；右上角是停機或合格的標記
  const chamber = `<rect x="24" y="44" width="104" height="92" rx="4" fill="#e2e8f0" stroke="#334155" stroke-width="1.6"/><rect x="36" y="54" width="80" height="70" fill="#f8fafc" stroke="#64748b"/><path d="M70 36 h12 v18 h-12 Z M48 58 h56 v8 h-56 Z M70 108 h12 v28 h-12 Z M50 100 h52 v8 h-52 Z" fill="#94a3b8" stroke="#1e293b"/><rect x="54" y="96" width="44" height="4" fill="#c7d2dc" stroke="#475569"/>
    <circle cx="128" cy="44" r="13" fill="#ffffff" stroke="${bad ? '#c2410c' : '#0f766e'}" stroke-width="2.4"/><path d="${bad ? 'M121 44 h14' : 'M121 44 l5 6 l9 -11'}" fill="none" stroke="${bad ? '#c2410c' : '#0f766e'}" stroke-width="3.4"/>`;
  const lot = (x, y, fill, stroke) => `<path d="M${x} ${y} h12 v-5 h18 v5 h12 v34 h-42 Z" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/><path d="M${x + 7} ${y + 8} h28 M${x + 7} ${y + 15} h28 M${x + 7} ${y + 22} h28" stroke="${stroke}"/>`;
  let aria, body;
  if (index === 3) {
    aria = isEn ? 'Chamber down; suspect lot and sister lots held in one area' : '嫌疑腔體停機，異常批與姊妹批一起圈起來暫停';
    body = chamber + text(76, 158, '嫌疑腔體', 'Chamber Down') + '<path d="M132 90 H164" stroke="#64748b" stroke-width="1.8"/><path d="M174 90 l-10 -5 v10 Z" fill="#64748b"/><rect x="180" y="58" width="224" height="66" fill="#fff7ed" stroke="#c2410c" stroke-width="2" stroke-dasharray="7 5"/>'
      + lot(190, 78, '#fdba74', '#c2410c') + [244, 298, 352].map(x => lot(x, 78, '#f8fafc', '#9a3412')).join('') + text(211, 146, '異常批', 'Suspect Lot', '#9a3412') + text(325, 146, '姊妹批', 'Sister Lots', '#9a3412');
  } else if (index === 4) {
    aria = isEn ? 'Edge-ring pattern on the wafer map traced to one chamber' : '晶圓圖上的環狀特徵，對應到同一個嫌疑腔體';
    const dies = [];
    for (let j = -4; j < 4; j++) for (let i = -4; i < 4; i++) {
      const x = i * 14, y = j * 14, far = Math.max(Math.hypot(x, y), Math.hypot(x + 14, y), Math.hypot(x, y + 14), Math.hypot(x + 14, y + 14));
      if (far > 58) continue;
      dies.push(`<rect x="${320 + x + 1}" y="${88 + y + 1}" width="12" height="12" fill="${far > 44 ? '#fdba74' : '#99f6e4'}" stroke="${far > 44 ? '#c2410c' : '#0f766e'}"/>`);
    }
    body = chamber + text(76, 158, '嫌疑腔體', 'Chamber') + `<path d="M152 90 H234" fill="none" stroke="#c2410c" stroke-width="1.8" stroke-dasharray="5 4"/><path d="M142 90 l10 -5 v10 Z" fill="#c2410c"/>` + text(193, 78, '機台共性', 'Commonality', '#9a3412')
      + `<path d="${waferPathWithNotch(320, 88, 63, 6, 8)}" fill="#e2e8f0" stroke="#334155" stroke-width="1.6"/>${dies.join('')}` + text(320, 170, '晶圓圖', 'Wafer Map');
  } else {
    aria = isEn ? 'Requalified chamber; lots leave by rework, release or scrap' : '腔體驗證合格後，批次分別重工、放行或報廢';
    const way = (y, color) => `<path d="M206 90 H232 V${y} H262" fill="none" stroke="${color}" stroke-width="1.8"/><path d="M272 ${y} l-10 -5 v10 Z" fill="${color}"/>`;
    body = chamber + text(76, 158, '維修養腔', 'Season &amp; Qual') + way(40, '#64748b') + way(140, '#c2410c') + way(90, '#0f766e') + lot(160, 74, '#f8fafc', '#334155')
      + [[40, '重工', 'Rework', '#f8fafc', '#334155'], [90, '放行', 'Release', '#99f6e4', '#0f766e'], [140, '報廢', 'Scrap', '#fdba74', '#c2410c']].map(([y, zh, en, f, s]) => lot(284, y - 14, f, s) + text(368, y + 6, zh, en)).join('');
  }
  return `<svg viewBox="0 0 420 180" role="img" aria-label="${aria}">${body}</svg>`;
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
