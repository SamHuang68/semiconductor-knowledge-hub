import { renderEngineeringCard, bindEngineeringEvent, registerEngineeringCleanup, disposeEngineeringObject } from '../engineering-object-controls.js';
import { svgTextLines, TEXTS } from './shared.js';
import { box, dot, go, heat, line, rng, shape, SLATE, TEAL, WARM } from '../pictorials/scenes.js';

// 4.5.0：三張圖改畫實物；材料色直接用 scenes.js 的 MAT，不經深色轉換
const GOLD = ['#f2c14e', '#92600a'], RESIN = ['#fde68a', '#b45309'], CURED = ['#f3cd63', '#92600a'];
const n1 = v => +v.toFixed(1);
const label = (x, y, text, fill = '#0f172a', weight = 700, anchor = 'middle') => `<text x="${n1(x)}" y="${n1(y)}" text-anchor="${anchor}" fill="${fill}" font-size="13" font-weight="${weight}">${svgTextLines(text, n1(x), n1(y), 17)}</text>`;
// 流動的虛線：沿路徑方向前進，減少動態時停住
const flow = (d, color, sw) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-dasharray="6 6" class="anim-data-flow"/>`;
// 金線：深色外框疊亮色芯
const gold = (d, w) => line(d, GOLD[1], w + 1.6) + line(d, GOLD[0], w);
// 陶瓷劈刀剖面：中間的細孔穿著金線；(x, y) 是針口中心，s 是大小
const capillary = (x, y, s, top) => shape(['#eef2f6', '#475569'], `M${n1(x - 5 * s)} ${n1(y)}L${n1(x - 13 * s)} ${n1(y - 42 * s)}V${top}H${n1(x + 13 * s)}V${n1(y - 42 * s)}L${n1(x + 5 * s)} ${n1(y)}Z`, 1.4)
  + line(`M${n1(x - 2.6 * s)} ${n1(y - 2)}V${top}M${n1(x + 2.6 * s)} ${n1(y - 2)}V${top}`, '#94a3b8', 1) + line(`M${n1(x)} ${n1(y)}V${top}`, GOLD[0], n1(2.6 * s));
const stitch = (x, y) => shape(GOLD, `M${x - 12} ${y}L${x + 4} ${y - 5}L${x + 12} ${y}Z`, 1.2);

function wirebondDrawing(en) {
  // 四格是同一條線的打線順序：打火成球、壓在焊墊上、拉起走弧、壓上引腳後扯斷
  const frame = (i, art, text) => `
          <g transform="translate(${15 + i * 196}, 304)">
            <rect width="182" height="158" rx="4" fill="#ffffff" stroke="#94a3b8" stroke-width="1.2"/>
            ${box('cu', 6, 122, 84, 9)}${box(['#d6d3d1', '#78716c'], 12, 117, 68, 5, 0, 0.8)}${box('si', 14, 91, 64, 26)}${box('al', 34, 87, 28, 4, 0, 0.9)}${box('cu', 112, 122, 64, 9)}
            ${art}
            ${label(91, 149, text, '#334155')}
          </g>`;
  const ball = (x, y) => shape(GOLD, `M${x - 9} ${y}Q${x - 11} ${y - 6} ${x - 4} ${y - 7}H${x + 4}Q${x + 11} ${y - 6} ${x + 9} ${y}Z`, 1.2);
  const steps = [
    frame(0, capillary(48, 48, 0.85, 8) + line('M48 48V60', GOLD[0], 2.4) + dot(GOLD, 48, 65, 6.5) + shape('dark', 'M118 60L88 66L118 72Z') + box('dark', 118, 56, 30, 20, 2) + line('M86 66L77 61L70 69L58 65', '#6d28d9', 2), en ? 'Free-air ball (FAB)' : '空氣打火球（FAB）'),
    frame(1, ball(48, 87) + capillary(48, 80, 0.85, 8) + go(30, 70, 14, 70, '#6d28d9', 1.8) + go(66, 70, 82, 70, '#6d28d9', 1.8) + go(78, 16, 78, 50, SLATE, 2.2), en ? 'Ball bond' : '第一焊點（Ball Bond）'),
    frame(2, gold('M48 80V56C48 32 80 28 108 50', 2.4) + ball(48, 87) + capillary(108, 50, 0.85, 8) + line('M130 40C146 50 150 70 150 92', TEAL, 1.6, '5 3.5') + go(150, 94, 150, 112, TEAL, 1.6), en ? 'Looping' : '走弧（Looping）'),
    frame(3, gold('M48 80V50C48 26 74 28 92 50L138 117', 2.4) + ball(48, 87) + stitch(144, 122) + capillary(144, 96, 0.85, 8) + line('M144 96V103', GOLD[0], 2.4) + go(170, 92, 170, 56, TEAL, 1.6), en ? 'Wedge bond' : '第二焊點（Wedge Bond）')
  ];
  // 上半部的打線台；narrow 是手機直排用的 400 寬版，同一套零件換位置（下半部四格直接兩兩並排）
  const bench = narrow => {
    const top = narrow ? 190 : 164, mid = narrow ? 200 : 400, tip = narrow ? 198 : 488, ball1 = narrow ? 120 : 312, r = 84, cx = narrow ? 314 : 668, cy = narrow ? 88 : 100, foot = top + 74;
    const [dieX, dieW] = narrow ? [88, 224] : [264, 272], leads = narrow ? [[2, 54], [344, 54]] : [[60, 140], [600, 140]], [padX, padW] = narrow ? [72, 256] : [236, 328];
    const tool = narrow ? tip - 34 : 452, heatText = en ? `Ultrasonic vibration${narrow ? '\n' : ' '}(120 kHz)${narrow ? ' ' : '\n'}+ 200°C${narrow ? '\n' : ' '}thermocompression` : `超音波震盪 (120 kHz)${narrow ? '\n' : ' '}+ 200°C 熱壓`;
    return `
          <!-- 導線架：中間是晶粒座，兩側是引腳；晶粒用黏晶膠固定在晶粒座上 -->
          ${box('cu', leads[0][0], foot, leads[0][1], 16)}${box('cu', padX, foot, padW, 16)}${box('cu', leads[1][0], foot, leads[1][1], 16)}
          ${box(['#d6d3d1', '#78716c'], dieX - 8, foot - 8, dieW + 16, 8, 0, 1)}${box('si', dieX, top, dieW, 66)}
          ${box('al', ball1 - 20, top - 7, 40, 7, 0, 1)}${box('al', tip - 20, top - 7, 40, 7, 0, 1)}
          ${label(mid, top + 39, en ? 'Semiconductor die' : '半導體晶粒')}
          ${label(leads[0][0] + leads[0][1] / 2, foot + 36, en ? 'Lead 1' : '引腳 1', '#9a3412')}${label(leads[1][0] + leads[1][1] / 2, foot + 36, en ? 'Lead 2' : '引腳 2', '#9a3412')}
          ${label(mid, foot + 36, en ? 'Package leadframe / substrate' : '封裝導線架／基板', '#334155')}

          <!-- 左側：已完成的線，一端是球、另一端壓扁在引腳上 -->
          ${gold(narrow ? 'M120 172V146C120 108 88 102 72 134L36 256' : 'M312 146V112C312 74 268 72 234 108L138 230', 4.6)}
          ${shape(GOLD, `M${ball1 - 16} ${top - 7}Q${ball1 - 20} ${top - 17} ${ball1 - 8} ${top - 19}H${ball1 + 8}Q${ball1 + 20} ${top - 17} ${ball1 + 16} ${top - 7}Z`)}${shape(GOLD, narrow ? 'M10 264L31 254L44 264Z' : 'M108 238L132 228L146 238Z')}
          ${narrow ? label(4, 114, en ? 'Gold-wire\nlooping' : '金線走弧', '#92400e', 700, 'start') : label(214, 104, en ? 'Gold-wire looping' : '金線走弧', '#92400e', 700, 'end')}

          <!-- 右側：劈刀帶著超音波左右微振，把球壓在焊墊上 -->
          ${shape(GOLD, `M${tip - 17} ${top - 7}Q${tip - 21} ${top - 17} ${tip - 9} ${top - 19}H${tip + 9}Q${tip + 21} ${top - 17} ${tip + 17} ${top - 7}Z`)}
          <g transform="scale(0.08)"><g class="anim-saw-wire"><g transform="scale(12.5)">${capillary(tip, top - 18, 1.7, 10)}</g></g></g>
          ${label(tool, 26, en ? 'Ceramic capillary' : '陶瓷劈刀', '#0f172a', 700, 'end')}
          ${label(tool, 44, heatText, '#6d28d9', 600, 'end')}

          <!-- 球被壓扁的放大剖面 -->
          <circle cx="${tip}" cy="${top - 14}" r="24" fill="none" stroke="#475569" stroke-width="1.4"/>
          ${line(narrow ? `M207 154L${cx - 78} ${cy + 31}M222 178L${cx - 10} ${cy + 83}` : `M500 129L${cx - 58} ${cy - 61}M504 168L${cx - 58} ${cy + 61}`, '#475569', 1, '4 3')}
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="#ffffff"/>
          ${shape('si', `M${cx - 71} ${cy + 45}H${cx + 71}A${r} ${r} 0 0 1 ${cx - 71} ${cy + 45}Z`, 0)}
          ${box('al', cx - 58, cy + 33, 116, 13)}
          ${shape(GOLD, `M${cx - 40} ${cy + 33}C${cx - 54} ${cy + 24} ${cx - 50} ${cy + 8} ${cx - 34} ${cy + 6}L${cx - 9} ${cy - 16}V${cy - 78}H${cx + 9}V${cy - 16}L${cx + 34} ${cy + 6}C${cx + 50} ${cy + 8} ${cx + 54} ${cy + 24} ${cx + 40} ${cy + 33}Z`)}
          ${[-1, 1].map(s => shape(['#eef2f6', '#475569'], `M${cx + s * 9} ${cy - 76}V${cy - 17}L${cx + s * 34} ${cy + 5}H${cx + s * 42}L${cx + s * 60} ${cy - 58}L${cx + s * 34} ${cy - 76}Z`)).join('')}
          ${go(cx - 32, cy - 40, cx - 52, cy - 40, '#6d28d9', 2)}${go(cx + 32, cy - 40, cx + 52, cy - 40, '#6d28d9', 2)}${line(`M${cx - 32} ${cy - 40}H${cx - 18}M${cx + 32} ${cy - 40}H${cx + 18}`, '#6d28d9', 2)}
          ${heat(cx - 22, cy + 72, 44, 18)}
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#475569" stroke-width="1.6"/>`;
  };
  return `
        <svg viewBox="0 0 800 474" xmlns="http://www.w3.org/2000/svg" data-phone="0 0 400 306; 13 302 186 162 > 209 302 186 162; v 405 302 186 162 > 601 302 186 162" role="img" aria-label="${en ? 'Thermosonic Wire Bonding Flow and Tool Capillary' : '熱超音波打線鍵合與陶瓷劈刀作業流程'}">
          <g class="wide-only">${bench(false)}</g><g class="phone-only">${bench(true)}</g>

          <!-- 打線順序 -->
          ${steps.join('')}
          ${[0, 1, 2].map(i => `<path d="M${199 + i * 196} 372l10 7l-10 7z" fill="#0f766e"/>`).join('')}
        </svg>
      `;
}

// 一顆焊球接點：上端跟著晶粒、下端跟著基板走 off；焊點照受力大小由灰轉橘
const joint = (x, top, h, off, w, heatShare, crack = 0) => {
  const bulge = w * 0.55, mix = (a, b) => Math.round(a + (b - a) * Math.min(1, heatShare)), low = top + h;
  return box('cu', x - w - 2, top - 4, 2 * w + 4, 4, 0, 0.9) + box('cu', x + off - w - 2, low, 2 * w + 4, 4, 0, 0.9)
    + shape([`rgb(${mix(229, 251)}, ${mix(231, 146)}, ${mix(235, 60)})`, heatShare > 0.35 ? '#9a3412' : '#6b7280'], `M${n1(x - w)} ${n1(top)}C${n1(x - w - bulge)} ${n1(top + h * 0.35)} ${n1(x + off - w - bulge)} ${n1(low - h * 0.35)} ${n1(x + off - w)} ${n1(low)}H${n1(x + off + w)}C${n1(x + off + w + bulge)} ${n1(low - h * 0.35)} ${n1(x + w + bulge)} ${n1(top + h * 0.35)} ${n1(x + w)} ${n1(top)}Z`)
    + (crack ? (s => line(`M${n1(x - s * (w + 2))} ${n1(top + 4)}l${n1(s * crack * w * 0.5)} 3l${n1(s * crack * w * 0.6)} -2.5l${n1(s * crack * w * 0.7)} 3`, '#7f1d1d', 2))(Math.sign(off) || 1) : '');
};
// 對數座標的 N_f = C·(Δγ)^-1.95：點的位置直接用印出的應變與壽命
const fatiguePlot = (x, y, w, h, points) => {
  const gx = g => x + ((Math.log10(g) + 1.9) / 2.05) * w, gy = n => y + h - ((Math.log10(n) - 1.8) / 3.8) * h;
  const law = g => 115 * g ** -1.95;
  return go(x, y + h, x, y - 5, SLATE, 1.4) + go(x, y + h, x + w + 5, y + h, SLATE, 1.4) + line(`M${n1(gx(0.0165))} ${n1(gy(law(0.0165)))}L${n1(gx(1.25))} ${n1(gy(law(1.25)))}`, '#475569', 2)
    + label(x - 8, y + 6, 'log N_f', '#334155', 700, 'end') + label(x + w + 8, y + h + 4, 'log Δγ', '#334155', 700, 'start')
    + points.map(([g, n, color]) => line(`M${x} ${n1(gy(n))}H${n1(gx(g))}V${y + h}`, color, 1.3, '4 3') + `<circle cx="${n1(gx(g))}" cy="${n1(gy(n))}" r="6.5" fill="${color}" stroke="#ffffff" stroke-width="2"/>`).join('')
    + (points[1] ? (() => { const [a, b] = points, ax = gx(a[0]), ay = gy(a[1]), bx = gx(b[0]), by = gy(b[1]); return go(ax - (ax - bx) * 0.12 + 9, ay - (ay - by) * 0.12 - 9, bx + (ax - bx) * 0.16 + 9, by + (ay - by) * 0.16 - 9, TEAL, 2.4); })() : '');
};

// narrow：手機直排用的 400 寬版，凸塊改 5 顆、文字分行；高度、位移與傾斜的比例不變
function flipchipDrawing({ en, dnpRadiusMm, bumpHeightUm, deltaUMicrons, shearStrain, shearStrainPct, nfBare }, narrow = false) {
  // 接點高度與腳端位移同一比例（0.75 單位 = 1 µm），所以傾斜角就是印出的剪切應變
  const px = 0.75, mid = narrow ? 200 : 400, half = narrow ? 94 : 240, dieTop = narrow ? 40 : 44, dieH = narrow && en ? 82 : 64, top = dieTop + dieH, h = bumpHeightUm * px, low = top + h, off = deltaUMicrons * px;
  const xs = Array.from({ length: narrow ? 5 : 11 }, (_, i) => mid - half + i * (narrow ? 47 : 48)), share = x => (x - mid) / half, far = mid + half;
  const [die, board, reach] = narrow ? [114, 146, 194] : [290, 316, 382]; // 晶粒、基板、箭頭尖端到中心的距離
  const corner = en ? `Peak corner\nshear: ${shearStrainPct}%` : (narrow ? `角落最大\n剪切: ${shearStrainPct}%` : `角落最大剪切:\n${shearStrainPct}%`);
  const nl = narrow ? '\n' : ' ', br = narrow ? '\n' : ''; // 英文在空格處換行，中文直接換行
  const neutral = en ? `Neutral point at center · Peak${nl}mismatch displacement at the${nl}farthest corner (Δu =` : `中性點在中心 · 熱失配最大剪切位移${br}發生於最遠角落 (Δu =`;
  const substrate = en ? `High-density organic substrate${nl}(BT/ABF: CTE α_sub = 15.0 ppm/K)` : `高密度有機封裝基板${br}（BT/ABF：CTE α_sub = 15.0 ppm/K）`;
  const mismatch = en ? `CTE mismatch Δα = 12.4 ppm/K ·${nl}Greater thermal expansion than silicon` : '熱膨脹差 Δα = 12.4 ppm/K · 高溫膨脹量遠大於矽晶片';
  const law = en ? `Coffin-Manson${nl}thermal-fatigue law:${nl}` : `Coffin-Manson${nl}熱疲勞定律:${nl}`, life = en ? `Model life without${nl}underfill:${nl}` : `無底部填膠的${br}模型壽命：${nl}`;
  return `
          <!-- 接點變矮時整組往下置中，下方不留空 -->
          <g transform="translate(0, ${n1((82.5 - h) / 2)})">
          <!-- 中性點到最遠角落的距離 -->
          ${narrow ? line(`M${mid} 18V40M${far} 18V40`, '#475569', 1.2) + go(mid + 40, 25, mid + 2, 25, SLATE, 1.4) + go(mid + 40, 25, far - 2, 25, SLATE, 1.4) : line('M400 20V44M640 20V44', '#475569', 1.2) + go(436, 30, 402, 30, SLATE, 1.4) + go(604, 30, 638, 30, SLATE, 1.4)}
          ${label(narrow ? mid + half / 2 : 520, narrow ? 13 : 34, `${en ? 'DNP radius L =' : 'DNP 半徑 L ='} ${dnpRadiusMm.toFixed(1)} mm`, '#334155')}
          <path d="M${mid} ${dieTop}l-7 -10h14z" fill="#0f766e"/>

          <!-- 晶粒 -->
          ${box('si', mid - die, dieTop, die * 2, dieH)}
          ${label(mid, dieTop + (narrow ? 19 : 24), en ? 'Flip-chip die (CTE α_si = 2.6 ppm/K)' : '覆晶晶粒（CTE α_si = 2.6 ppm/K）', '#0f172a', 750)}
          ${label(mid, dieTop + (narrow ? 37 : 46), `${neutral} ${deltaUMicrons.toFixed(2)} µm)`, '#0f172a', 500)}

          <!-- 有機基板：受熱伸長得比晶粒多，兩端箭頭長度為 15.0 比 2.6 -->
          ${box('board', mid - board, low, board * 2, narrow ? 54 : 60)}
          ${label(mid, low + (narrow ? 29 : 32), substrate, '#0f172a', 750)}
          ${label(mid, low + (narrow ? 71 : 51), mismatch, '#7c2d12', 600)}
          ${go(mid + board, low + 40, mid + reach, low + 40, WARM, 2.6)}${go(mid - board, low + 40, mid - reach, low + 40, WARM, 2.6)}
          ${[1, -1].map(s => go(mid + s * die, dieTop + 14, mid + s * (die + n1((reach - board) * 2.6 / 15)), dieTop + 14, WARM, narrow ? 1.8 : 2.2)).join('')}

          <!-- C4 凸塊：上端黏晶粒、下端黏基板，越靠外側傾斜越大 -->
          ${xs.map(x => joint(x, top, h, off * share(x), 11, Math.abs(share(x)) * Math.min(1, shearStrain * 2.4), Math.abs(share(x)) === 1 ? Math.min(1, 0.25 + shearStrain) : 0)).join('')}
          ${xs.filter(x => Math.abs(off * share(x)) > 5).map(x => line(`M${x} ${n1(low + 7)}V${n1(low + 15)}`, WARM, 1.2) + go(x, low + 11, x + off * share(x), low + 11, WARM, 1.4)).join('')}
          ${[mid - half, far].map(x => line(`M${x} ${top}V${n1(low)}`, '#0f172a', 1.2, '3 3') + line(`M${x} ${top}L${n1(x + off * share(x))} ${n1(low)}`, '#0f172a', 1.4)).join('')}
          ${label(mid, top + h / 2 + 5, 'C4', '#0f172a', 800)}
          ${label(mid - half - 30 - off / 2, top + h / 2 + 5, 'Δγ', '#9a3412', 800, 'end')}${label(far + 30 + off / 2, top + h / 2 + 5, 'Δγ', '#9a3412', 800, 'start')}
          ${label(narrow ? 42 : 56, dieTop + 38, corner, '#9a3412', 750)}${label(narrow ? 358 : 744, dieTop + 38, corner, '#9a3412', 750)}
          </g>

          <!-- Coffin-Manson 熱疲勞定律 -->
          ${narrow ? `<g transform="translate(0 ${n1(top + 82.5 + (en ? 97 : 80) - 262)})">
          <rect x="4" y="262" width="392" height="122" rx="4" fill="#ffffff" stroke="#c2410c" stroke-width="1.4"/>` : '<rect x="16" y="262" width="768" height="156" rx="4" fill="#ffffff" stroke="#c2410c" stroke-width="1.4"/>'}
          ${label(narrow ? 14 : 222, narrow ? 283 : 330, `${law}N_f = C · (Δγ)^(-1.95)`, '#9a3412', 750, narrow ? 'start' : 'middle')}
          ${label(narrow ? 14 : 222, narrow ? 337 : 354, `${life}~${nfBare.toLocaleString()}${en ? ' cycles' : ' 次循環'}`, '#334155', 600, narrow ? 'start' : 'middle')}
          ${narrow ? fatiguePlot(222, 278, 118, 90, [[shearStrain, nfBare, WARM]]) + '</g>' : fatiguePlot(476, 278, 240, 122, [[shearStrain, nfBare, WARM]])}
      `;
}

function underfillDrawing({ en, dnpRadiusMm, bumpHeightUm, deltaUMicrons, shearStrain, shearStrainPct, filledPct, ratio, nfBare, nfUnderfill }) {
  const gap = bumpHeightUm * 0.5, low = 62 + gap;
  // 毛細前緣：上下兩面先潤濕，中間落後，所以向空氣側凹進去
  const front = 294, liquid = `M66 ${n1(low)}Q96 ${n1(low - 12)} 116 40V62H${front + 8}Q${front - 8} ${n1(62 + gap / 2)} ${front + 8} ${n1(low)}Z`;
  const cured = `M456 ${n1(low)}Q478 ${n1(low - 10)} 486 38V62H752V38Q760 ${n1(low - 10)} 782 ${n1(low)}Z`;
  const rows = (x, count) => Array.from({ length: count }, (_, i) => joint(x + i * 44, 62, gap, 0, 8, 0)).join('');
  const next = rng(20), filler = Array.from({ length: 64 }, () => [488 + next() * 262, 65 + next() * (gap - 7)]).map(([x, y]) => `<circle cx="${n1(x)}" cy="${n1(y + 1)}" r="1.6" fill="#ffffff" stroke="#92600a" stroke-width="0.7"/>`).join('');
  // 下排：同一個角落接點放大，沒填膠與填膠的傾斜都照應變數字畫（1 單位 = 1 µm）
  const px = 1, h = bumpHeightUm * px, top = 251, foot = top + h, off = deltaUMicrons * px;
  const corner = (x, share, fill) => box('board', x - 74, foot, 176, 18) + (fill ? shape(CURED, `M${x - 74} ${top}H${x + 42}V${top - 14}Q${x + 52} ${n1(foot - 12)} ${x + 90} ${n1(foot)}H${x - 74}Z`) : '')
    + box('si', x - 74, top - 18, 116, 18) + joint(x, top, h, off * share, 20, shearStrain * share * 2.4, fill ? 0 : Math.min(1, 0.25 + shearStrain))
    + line(`M${x} ${top}V${n1(foot)}`, '#0f172a', 1.2, '3 3') + line(`M${x} ${top}L${n1(x + off * share)} ${n1(foot)}`, '#0f172a', 1.4);
  // 點膠：樹脂從晶粒邊緣被毛細力吸進縫隙；narrow 給手機直排用，晶粒右側少一顆凸塊
  const fillFlow = narrow => {
    const center = 62 + gap / 2;
    return box('board', 14, low, narrow ? 388 : 416, 34) + shape(RESIN, liquid)
      // 針口下方轉進晶粒邊緣，沿縫隙中間走到前緣；箭頭落在凸塊之間看得到的樹脂裡
      + flow(`M92 ${n1(low - 11)}Q104 ${n1(center + 1)} 122 ${n1(center)}H${front - 8}`, '#b45309', 1.6) + [162, 206, 250].map(x => `<path d="M${x + 7} ${n1(center)}l-11 -5.5v11z" fill="#b45309"/>`).join('')
      + rows(140, narrow ? 6 : 7) + box('si', 116, 16, narrow ? 276 : 308, 46)
      + label(narrow ? 254 : 270, 44, `${en ? 'Silicon die (DNP radius L =' : '矽晶片 (Silicon Die: DNP 半徑 L ='} ${dnpRadiusMm.toFixed(1)} mm)`, '#0f172a', 750)
      + label(narrow ? 208 : 222, low + 22, en ? 'Organic substrate (BT/ABF: CTE = 15.0 ppm/K)' : '有機基板 (BT/ABF: CTE = 15.0 ppm/K)', '#0f172a', 750);
  };
  return `
        <svg viewBox="0 0 800 430" xmlns="http://www.w3.org/2000/svg" data-phone="8 4 400 150; v 450 10 338 180; =; 24 208 400 214; 450 211 338 211" role="img" aria-label="${en ? 'Capillary Underfill Epoxy Flow Kinetics and Stress Redistribution' : '底部填膠毛細流動動力學與應力分散模型'}">
          <g transform="translate(0, ${n1((55 - gap) / 2)})">
          <!-- 左上：點膠 -->
          <g class="wide-only">${fillFlow(false)}</g><g class="phone-only">${fillFlow(true)}</g>
          ${box('steel', 82, 6, 16, 26, 1)}${shape('steel', 'M84 32H96L92 48H88Z')}${line(`M90 49V${n1(low - 12)}`, RESIN[1], 4.4)}${line(`M90 49V${n1(low - 12)}`, RESIN[0], 2.8)}
          ${label(44, en ? 20 : 26, en ? 'Dispense\nnozzle' : '點膠噴嘴', '#92400e', 750)}

          <!-- 固化：縫隙填滿，四周形成斜坡 -->
          ${go(431, 73, 451, 73, TEAL, 2.4)}
          ${box('board', 452, low, 334, 34)}
          ${shape(CURED, cured)}${filler}${rows(509, 6)}
          ${box('si', 486, 16, 266, 46)}
          ${label(619, low + 52, en ? '100% cured epoxy fill\nStress redistribution through the structure' : '環氧樹脂 100% 固化充填 · 應力分散至整體結構', '#92400e', 750)}
          </g>

          <!-- 角落接點：填膠前後 -->
          <path d="M14 203H786" stroke="#cbd5e1" stroke-width="1"/>
          <g transform="translate(0, ${n1((110 - h) / 2)})">
          ${corner(100, 1, false)}${corner(318, ratio, true)}
          ${go(214, 290, 236, 290, TEAL, 2.4)}
          ${label(en ? 306 : 318, 225, en ? 'Cured underfill locks the structure' : '底部填膠硬化鎖死結構', '#0f766e', 750)}
          ${label(120, foot + 37, en ? `Bump shear strain drops\nfrom ${shearStrainPct}%` : `焊球剪切應變由 ${shearStrainPct}%`, '#9a3412', 750)}
          ${label(332, foot + 37, `${en ? 'to' : '降至'} ${filledPct}%`, '#0f766e', 750)}
          </g>

          <!-- 應變變小，壽命沿同一條定律往上移 -->
          <rect x="452" y="213" width="334" height="207" rx="4" fill="#ffffff" stroke="#0f766e" stroke-width="1.4"/>
          ${label(619, 232, en ? `Relieves mismatch shear\nModel fatigue life: ${nfBare.toLocaleString()} to ${nfUnderfill.toLocaleString()} cycles` : `減輕熱失配剪切\n模型熱疲勞壽命從 ${nfBare.toLocaleString()} 次到 ${nfUnderfill.toLocaleString()} 次循環`, '#0f766e', 750)}
          ${label(619, 270, en ? 'Cross-linking (150°C cure)\n16.5× model bump-fatigue life' : '高分子交聯硬化 (150°C 固化)\n模型焊錫凸塊疲勞壽命為 16.5 倍', '#334155', 600)}
          ${fatiguePlot(520, 306, 196, 100, [[shearStrain, nfBare, WARM], [shearStrain * ratio, nfUnderfill, TEAL]])}
        </svg>
      `;
}

export function renderPackagingFlowObject(container, lang = 'zh') {
  const t = TEXTS[lang] || TEXTS.zh;
  let activeTab = 'wirebond'; // 'wirebond' | 'flipchip' | 'underfill'
  let dnpRadiusMm = 10.0; // mm (4.0 ~ 20.0 mm)
  let bumpHeightUm = 75; // µm (40 ~ 110 µm)

  function update() {
    let viewportHtml = '';
    let dashboardHtml = '';
    let footerNote = '';
    let controlsHtml = '';

    // 熱力學與 Coffin-Manson 疲勞力學計算
    // Δα = 15.0 (BT基板) - 2.6 (矽晶片) = 12.4 ppm/K
    const deltaAlpha = 12.4e-6;
    const deltaTempK = 165; // -40°C ~ 125°C 溫差
    const dnpMeters = dnpRadiusMm * 1e-3;
    const bumpHeightMeters = bumpHeightUm * 1e-6;

    // 熱膨脹失配熱位移 Δu = L · Δα · ΔT (µm)
    const deltaUMicrons = (dnpMeters * deltaAlpha * deltaTempK) * 1e6;

    // 角落焊球剪切應變 Δγ = Δu / h_bump
    const shearStrain = (deltaUMicrons / bumpHeightUm);
    const shearStrainPct = (shearStrain * 100).toFixed(1);

    // Coffin-Manson 焊錫熱疲勞壽命 N_f = C · (Δγ)^(-m) (m ≈ 1.95)
    // 裸焊球基準
    const nfBare = Math.round(115 * Math.pow(Math.max(0.08, shearStrain), -1.95));
    // Underfill 底部填膠壽命固定為 16.5 倍；依 Coffin-Manson（N ∝ γ^-1.95）反推的應變比 = 16.5^(-1/1.95) ≈ 0.239，
    // 讓畫面上的應變下降、壽命倍數與公式三者一致（2.37.7：原本應變乘 12% 對應約 62 倍壽命，與 16.5 倍不一致）
    const UF_LIFE_GAIN = 16.5;
    const UF_STRAIN_RATIO = Math.pow(UF_LIFE_GAIN, -1 / 1.95);
    const stressDropPct = Math.round((1 - UF_STRAIN_RATIO) * 100);
    const nfUnderfill = Math.round(nfBare * UF_LIFE_GAIN);

    if (activeTab === 'flipchip' || activeTab === 'underfill') {
      controlsHtml = `
        <div class="ch20-model-controls">
          <div>
            <div style="display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 4px;">
              <span style="color: #94a3b8; font-weight: 600;">${t.ch20_dnp_slider}</span>
              <span style="color: #38bdf8; font-weight: 750; font-variant-numeric: tabular-nums;">${dnpRadiusMm.toFixed(1)} mm</span>
            </div>
            <input type="range" id="ch20DnpSlider" min="4.0" max="20.0" step="1.0" value="${dnpRadiusMm}" style="width: 100%; accent-color: #0ea5e9; cursor: pointer;">
            <div style="display: flex; justify-content: space-between; font-size: 11px; color: #64748b; margin-top: 2px;">
              <span>${lang === 'en' ? "4 mm (small die)" : "4 mm (小晶粒)"}</span>
              <span>${lang === 'en' ? "10 mm (medium SoC)" : "10 mm (中型 SoC)"}</span>
              <span>${lang === 'en' ? "20 mm (large AI compute die)" : "20 mm (巨大 AI 運算晶粒)"}</span>
            </div>
          </div>
          <div>
            <div style="display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 4px;">
              <span style="color: #94a3b8; font-weight: 600;">${t.ch20_bump_height_slider}</span>
              <span style="color: #10b981; font-weight: 750; font-variant-numeric: tabular-nums;">${bumpHeightUm} µm</span>
            </div>
            <input type="range" id="ch20BumpSlider" min="40" max="110" step="5" value="${bumpHeightUm}" style="width: 100%; accent-color: #10b981; cursor: pointer;">
            <div style="display: flex; justify-content: space-between; font-size: 11px; color: #64748b; margin-top: 2px;">
              <span>${lang === 'en' ? "40 µm (small, dense bumps)" : "40 µm (微型高密凸塊)"}</span>
              <span>${lang === 'en' ? "75 µm (standard C4 bumps)" : "75 µm (標準 C4 凸塊)"}</span>
              <span>${lang === 'en' ? "110 µm (tall collapsed bumps)" : "110 µm (高坍塌厚凸塊)"}</span>
            </div>
          </div>
        </div>
      `;
    }

    if (activeTab === 'wirebond') {
      viewportHtml = wirebondDrawing(lang === 'en');

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch20_metric_bond_speed}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">${lang === 'en' ? "16 ~ 20 wires / second" : "16 ~ 20 條線 / 秒"}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Fast, precise capillary motion driven by a voice-coil motor" : "高速音圈馬達劈刀精準飛速穿梭"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Bond-wire material" : "打線材質"}</div>
          <div class="eng-obj-metric-value">${lang === 'en' ? "Gold (Au) / copper (Cu) wire" : "金線 (Au) / 銅線 (Cu)"}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Copper offers higher conductivity and lower precious-metal cost" : "銅線具更高導電率且節省貴金屬成本"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Bond shear failure force" : "焊點剪切破壞力"}</div>
          <div class="eng-obj-metric-value">${lang === 'en' ? "&gt; 15 gf (gram-force)" : "&gt; 15 gf（克拉力）"}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Interdiffusion forms an intermetallic (IMC) bond that provides vibration durability" : "金屬互相擴散生成介金屬化合物（IMC），確保抗震耐久"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? 'Leadframe & 3D Wire-Bond Packages' : '導線架與打線 3D 堆疊封裝'}</div>
          <div class="eng-obj-metric-value" style="font-size: 15px;">DIP/SOP/QFP · QFN/DFN · MCP/PoP</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? 'Includes TO-220/247, Clip-Bond QFN, DDP/QDP 3D multi-die wire-bond stack' : '含 TO-220/247、Clip-Bond QFN、MCP/DDP/QDP 多晶粒階梯 3D 堆疊'}</div>
        </div>
      `;

      footerNote = t.ch20_wirebond_desc;
    } else if (activeTab === 'flipchip') {
      const joints = { en: lang === 'en', dnpRadiusMm, bumpHeightUm, deltaUMicrons, shearStrain, shearStrainPct, nfBare };
      viewportHtml = `
        <svg viewBox="0 0 800 430" xmlns="http://www.w3.org/2000/svg" data-phone="0 0 400 ${lang === 'en' ? 426 : 391}" role="img" aria-label="${lang === 'en' ? 'Flip-Chip C4 Bumps and Thermo-Mechanical Shear Stress' : '覆晶 C4 凸塊與熱機械剪切應變分佈'}">
          <g class="wide-only">${flipchipDrawing(joints)}</g><g class="phone-only">${flipchipDrawing(joints, true)}</g>
        </svg>
      `;

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch20_strain_label}</div>
          <div class="eng-obj-metric-value" style="color: #ef4444;">
            ${shearStrainPct}% (Δu: ${deltaUMicrons.toFixed(2)} µm)
          </div>
          <div class="eng-obj-metric-note">Δγ = (L · Δα · ΔT) / h${lang === 'en' ? " · Corner stress concentration" : " · 角落應力集中"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch20_fatigue_label}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-teal);">
            ~${nfBare.toLocaleString()}${lang === 'en' ? " cycles" : " 次循環"}
          </div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "No underfill protection · Fatigue microcracks at the bump neck" : "無 Underfill 保護 · 焊球頸部疲勞微裂紋"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? 'Bump & Substrate Packages' : '凸塊與陣列基板封裝'}</div>
          <div class="eng-obj-metric-value" style="font-size: 15px;">C4 · Cu Pillar · FCBGA · FCCSP</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? 'Includes PBGA, LGA/PGA, Fan-In WLCSP, SiP with EMI Shielding' : '含 PBGA、LGA/PGA、Fan-In WLCSP 與 SiP 系統級封裝'}</div>
        </div>
      `;

      footerNote = t.ch20_flipchip_desc;
    } else if (activeTab === 'underfill') {
      viewportHtml = underfillDrawing({ en: lang === 'en', dnpRadiusMm, bumpHeightUm, deltaUMicrons, shearStrain, shearStrainPct, filledPct: (shearStrain * UF_STRAIN_RATIO * 100).toFixed(1), ratio: UF_STRAIN_RATIO, nfBare, nfUnderfill });

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Strain before vs after underfill" : "充填前 vs 充填後應變"}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-teal);">
            ${shearStrainPct}% ⇨ ${(shearStrain * UF_STRAIN_RATIO * 100).toFixed(1)}%
          </div>
          <div class="eng-obj-metric-note">${lang === 'en' ? `Local shear strain decreases about ${stressDropPct}%` : `局部剪切應變下降約 ${stressDropPct}%`}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch20_fatigue_label} (Underfill)</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-teal);">
            &gt; ${nfUnderfill.toLocaleString()}${lang === 'en' ? " cycles" : " 次循環"}
          </div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "16.5 times the life without underfill" : "相較無填膠約 16.5 倍壽命"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? 'Three Underfill Processes' : '三大底部填充製程'}</div>
          <div class="eng-obj-metric-value" style="font-size: 15px;">CUF · TC-NCF · MR-MUF</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? 'Capillary Underfill (CUF), Non-Conductive Film (NCF), Molded Underfill (MUF)' : '毛細點膠 (CUF)、熱壓非導電膜 (NCF) 與巨量回焊模塑填膠 (MR-MUF)'}</div>
        </div>
      `;

      footerNote = t.ch20_underfill_desc;
    }

    renderEngineeringCard(container, `
      <section class="eng-obj-card" aria-labelledby="engObjCh20Title">
        <header class="eng-obj-header">
          <div class="eng-obj-badge-row">
            <span class="eng-obj-badge">${t.badge_prefix} · CH 20</span>
            <span class="eng-obj-status">${t.live_sim}</span>
          </div>
          <h2 class="eng-obj-title" id="engObjCh20Title">${t.ch20_title}</h2>
          <p class="eng-obj-subtitle">${t.ch20_sub}</p>
        </header>

        <div class="eng-obj-controls">
          <div class="eng-obj-tab-group" role="group" aria-label="${lang === 'en' ? 'Engineering views' : '工程圖視圖'}">
            <button type="button" class="eng-obj-tab ${activeTab === 'wirebond' ? 'is-active' : ''}" data-tab="wirebond" aria-pressed="${activeTab === 'wirebond'}">${t.ch20_tab_wirebond}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'flipchip' ? 'is-active' : ''}" data-tab="flipchip" aria-pressed="${activeTab === 'flipchip'}">${t.ch20_tab_flipchip}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'underfill' ? 'is-active' : ''}" data-tab="underfill" aria-pressed="${activeTab === 'underfill'}">${t.ch20_tab_underfill}</button>
          </div>
          ${controlsHtml}
        </div>

        <div class="eng-obj-viewport">
          ${viewportHtml}
        </div>

        <div class="eng-obj-dashboard">
          ${dashboardHtml}
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Coffin-Manson DNP & Washburn Flow Law' : 'Coffin-Manson 疲勞與毛細底填律（物理定律）'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #0284c7;">${lang === 'en' ? 'Δγ ∝ L_DNP·Δα·ΔT/h · t_fill ∝ η·L²/h_gap' : 'Δγ ∝ L_DNP·Δα·ΔT/h · t_fill ∝ η·L²/h_gap'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'Corner bump strain, underfill stress relief & MR-MUF transition' : '角落焊球應變集中、Underfill 應力分散與微米間隙改採 MR-MUF'}</div>
          </div>
                  <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Failure Diagnostics & OCAP' : '現場異常診斷與防呆（異常與 OCAP）'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #d97706;">${lang === 'en' ? 'CPI White-Bump · MSL Bake · Pd-Cu IMC' : '晶片封裝互動（CPI）白凸塊 · MSL 防潮烘烤 · 鍍鈀銅介金屬化合物'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'Prevents corner CPI white-bumps, MSL reflow popcorning & Kirkendall voids' : '四角緩衝與底膠防低介電層撕裂、防潮袋烘烤杜絕爆米花脫層與鍍鈀銅線防空洞'}</div>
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

    const dnpSlider = container.querySelector('#ch20DnpSlider');
    if (dnpSlider) {
      bindEngineeringEvent(dnpSlider, 'input', e => {
        dnpRadiusMm = parseFloat(e.target.value);
        update();
      });
    }

    const bumpSlider = container.querySelector('#ch20BumpSlider');
    if (bumpSlider) {
      bindEngineeringEvent(bumpSlider, 'input', e => {
        bumpHeightUm = parseInt(e.target.value, 10);
        update();
      });
    }
  }

  update();
}

/**
 * ══════════════════════════════════════════════════════════════════════════════
 * 20. Ch 22 浴缸曲線、高溫預燒 Arrhenius 方程式與 ESD 防護模型 (Reliability & Burn-In)
 * ══════════════════════════════════════════════════════════════════════════════
 */
export { renderPackagingFlowObject as render };
