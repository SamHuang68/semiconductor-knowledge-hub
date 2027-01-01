import { renderEngineeringCard, bindEngineeringEvent, registerEngineeringCleanup, disposeEngineeringObject } from '../engineering-object-controls.js';
import { svgTextLines, TEXTS } from './shared.js';
import { box, shape, dot, line, go } from '../pictorials/scenes.js';

// === 圖面 ===
// 圖內文字：800 寬的圖一律 13 以上；顏色直接用淺色圖面的文字色
const INK = '#0f172a', SLATE = '#334155', TEAL = '#0f766e', WARM = '#9a3412', BLUE = '#075985', LIGHT = '#0284c7', EDGE = '#475569';
const tx = (x, y, text, { fill = SLATE, size = 13, weight = 400, anchor = 'start' } = {}) => `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${fill}" font-size="${size}" font-weight="${weight}">${text}</text>`;
const frame = h => box(['#ffffff', '#cbd5e1'], 8, 8, 784, h - 16, 8);
// 分頁各用自己的 svg id：換分頁時整張圖換新，不沿用上一張圖留下的節點
// phone：手機直排時的高度；draw(true) 用同一套畫法畫 400 寬的窄版，只換位置與斷行
const svgOpen = (id, h, label, phone, draw) => `<svg id="${id}" viewBox="0 0 800 ${h}" data-phone="0 0 400 ${phone}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}"><g class="wide-only">${frame(h)}${draw(false)}</g><g class="phone-only" data-piece="0">${draw(true)}</g></svg>`;
// 標籤裡的「|」只在窄版斷行
const wrapFor = narrow => (x, y, text, opts) => { const s = text.replace(/ ?\|/g, narrow ? '\n' : m => m.slice(0, -1)); return tx(x, y, s.includes('\n') ? svgTextLines(s, x, y, narrow ? 16 : 17) : s, opts); };
// 兩端都有箭頭的尺寸線
const dim = (x1, x2, y, color) => go((x1 + x2) / 2, y, x1, y, color, 1.6) + go((x1 + x2) / 2, y, x2, y, color, 1.6);

// CD-SEM：線條剖面與下方波形共用同一條橫軸；高與寬用同一把尺（1 nm = 3.5 單位），頂寬固定、底寬隨側壁角度變
function drawCdsem(l, { landingEnergy, sidewallAngle, seMultiplier, bottomCD, snr }, narrow) {
  // SCAN：掃描的半寬，80° 時仍掃到線外；波形只畫電子束掃過的範圍
  const say = wrapFor(narrow), at = (wide, slim) => (narrow ? slim : wide), SCAN = 64, D = at(0, 12); // D：窄版基板加高，下方波形跟著下移
  const S = 3.5, CX = at(400, 190), TOP = 134, BOT = TOP + 45 * S, BASE = 412 + D, half = 6 * S, foot = bottomCD / 2 * S;
  const xL = CX - foot, tL = CX - half, tR = CX + half, xR = CX + foot;
  // 電子產額跨兩個數量級，取對數再開根號，80° 到 89.8° 都看得出高低
  const peak = 30 * Math.sqrt(Math.log(seMultiplier));
  // 訊號：線外最低，斜面上升，頂緣最亮，往線頂中央回落；著陸能量越低，雜訊越大
  const noise = (62 - snr) / 9;
  const signal = x => {
    const d = Math.abs(x - CX), rise = (foot + 4 - d) / (foot + 4 - half);
    const s = d <= half ? 15 + peak * Math.exp(-(half - d) / 7) : d < foot + 4 ? 6 + (9 + peak) * rise ** 1.6 : 6 - 5 * Math.exp(-(d - foot - 4) / 14) + 3;
    return s + noise * (Math.sin(x * 1.9) + Math.sin(x * 0.83 + 1)) * 0.5;
  };
  const wave = Array.from({ length: SCAN * 2 + 1 }, (_, i) => `${i ? 'L' : 'M'}${CX - SCAN + i} ${(BASE - signal(CX - SCAN + i)).toFixed(1)}`).join('');
  const beamW = (1.2 + landingEnergy / 900).toFixed(2);
  // 二次電子：從兩側斜面逃出，條數隨產額增加
  const n = Math.min(6, Math.max(2, Math.round(Math.log(seMultiplier) * 1.6)));
  const electrons = side => Array.from({ length: n }, (_, i) => {
    const y = TOP + 3 + i * 8, x = side < 0 ? tL - (y - TOP) / Math.tan(sidewallAngle * Math.PI / 180) : tR + (y - TOP) / Math.tan(sidewallAngle * Math.PI / 180);
    // 左邊的電子被偵測器吸過去，右邊的往外散開
    const ex = side < 0 ? at(252, 74) : CX + at(96, 62) + (i % 2) * at(12, 10), ey = side < 0 ? 158 + i * 10 : y - 2;
    return line(`M${x.toFixed(1)} ${y}Q${((x + ex) / 2).toFixed(1)} ${Math.min(y, ey) - (side < 0 ? 26 : at(16, 6))} ${ex} ${ey}`, '#b45309', 1.3, '4 3') + dot(['#fbbf24', '#92400e'], ex, ey, 3.4, 1);
  }).join('');
  // 掃描：電子束從偏轉極板中心（CX, 66）折向落點，斜段用錯切、直段與波形的位置線用平移，三段同一個節奏，所以隨時相連。
  // 停住時（減少動態）落在左上邊緣，波形的位置線正好在左峰上
  const mark = r => `translateX(${r}px)`, bend = r => { const c = r / 32; return `matrix(1, 0, ${c.toFixed(4)}, 1, ${(-c * 66).toFixed(3)}, 0)`; };
  const scanCss = `.ch15-scan { transform: ${mark(-half)}; } .ch15-bend { transform: ${bend(-half)}; } .ch15-se-r { opacity: .3; }
      @media (prefers-reduced-motion: no-preference) { .ch15-scan { animation: ch15Scan 6s ease-in-out infinite; } .ch15-bend { animation: ch15Bend 6s ease-in-out infinite; } .ch15-se-l { animation: ch15SeL 6s linear infinite; } .ch15-se-r { animation: ch15SeR 6s linear infinite; } }
      @keyframes ch15Scan { 0%, 100% { transform: ${mark(-SCAN)}; } 50% { transform: ${mark(SCAN)}; } } @keyframes ch15Bend { 0%, 100% { transform: ${bend(-SCAN)}; } 50% { transform: ${bend(SCAN)}; } }
      @keyframes ch15SeL { 0%, 11.5%, 27.5%, 72.5%, 88.5%, 100% { opacity: .3; } 19.5%, 80.5% { opacity: 1; } } @keyframes ch15SeR { 0%, 22.5%, 38.5%, 61.5%, 77.5%, 100% { opacity: .3; } 30.5%, 69.5% { opacity: 1; } }`;
  const crest = (BASE - 17 - peak).toFixed(1);
  const coil = (x, y, w, h) => box(['#f4b183', '#c2410c'], x, y, w, h, 2) + line(`M${x + 4} ${y + 4}l${w - 8} ${h - 8}m0 ${8 - h}l${8 - w} ${h - 8}`, '#c2410c', 1);
  return `
    ${at(`<style>${scanCss}</style>`, '')}
    ${at('', '<g transform="translate(-210 0)">')}
    <!-- 鏡筒剖面：電子源、聚光鏡、偏轉極板、物鏡 -->
    ${shape(['#f1f5f9', EDGE], 'M340 14H460V72L506 88V108H294V88L340 72Z')}
    ${shape(['#ffffff', '#94a3b8'], `M352 20H448V75L492 91V108H308V91L352 75Z`, 1)}
    ${shape('w', 'M394 17H406V25L400 32L394 25Z')}
    ${coil(354, 35, 24, 16)}${coil(422, 35, 24, 16)}
    ${box(['#c4b5fd', '#6d28d9'], 370, 58, 7, 18, 1)}${box(['#c4b5fd', '#6d28d9'], 423, 58, 7, 18, 1)}
    ${coil(310, 91, 22, 13)}${coil(468, 91, 22, 13)}
    <!-- 電子束：先直射到偏轉極板，再折向目前的落點；左右兩條淡虛線是掃到兩個上緣時的路徑 -->
    <path d="M400 32L395 45L400 66L405 45Z" fill="#bae6fd" stroke="${LIGHT}" stroke-width="1"/>
    ${at('', '</g>')}
    <g opacity=".45">${line(`M${CX} 66L${tL} 98V${TOP}M${CX} 66L${tR} 98V${TOP}`, LIGHT, 1.2, '3 3')}</g>
    <line class="ch15-bend" x1="${CX}" y1="66" x2="${CX}" y2="98" stroke="${LIGHT}" stroke-width="${beamW}"/>
    ${dim(CX - SCAN, CX + SCAN, 116, LIGHT)}

    ${say(at(300, 8), at(30, 26), l('場發射電子槍 |(FEG)', 'Field-emission |gun (FEG)'), { fill: BLUE, weight: 750, anchor: at('end', 'start') })}
    ${line(at('M306 26H390', 'M108 22H180'), '#94a3b8', 1)}
    ${say(at(300, 8), at(49, 62), l(`著陸能量 |${landingEnergy} eV · |SNR ${snr} dB`, `Landing energy |${landingEnergy} eV · |SNR ${snr} dB`), { anchor: at('end', 'start') })}
    ${line(at('M432 67H500', 'M222 62H256'), '#94a3b8', 1)}
    ${tx(at(506, 260), at(71, 66), l('X-Y 偏轉掃描', 'X-Y deflection scan'), { fill: INK })}

    <!-- 折彎後垂直落下的一段：畫在線條與基板後面，只打到表面、不穿過去；波形上有同步移動的位置線 -->
    <line class="ch15-scan" x1="${CX}" y1="97.4" x2="${CX}" y2="${BOT}" stroke="${LIGHT}" stroke-width="${beamW}"/>
    <!-- 矽基底與光阻線條 -->
    ${box('si', at(40, 24), BOT, at(720, 372), 28 + D)}
    ${say(at(58, 32), BOT + at(19, 17), l(`矽晶圓基板 · |θ = ${sidewallAngle.toFixed(1)}°`, `Silicon substrate · |θ = ${sidewallAngle.toFixed(1)}°`), { fill: INK })}
    ${shape('res', `M${xL.toFixed(1)} ${BOT}L${tL} ${TOP}H${tR}L${xR.toFixed(1)} ${BOT}Z`, 1.6)}
    <!-- 側壁角：由矽面量到側壁 -->
    <path d="M${(xL + 24).toFixed(1)} ${BOT}A24 24 0 0 0 ${(xL + 24 * Math.cos(sidewallAngle * Math.PI / 180)).toFixed(1)} ${(BOT - 24 * Math.sin(sidewallAngle * Math.PI / 180)).toFixed(1)}" fill="none" stroke="${WARM}" stroke-width="1.6"/>
    ${tx(Math.max(xL + 27, tL + 5).toFixed(1), BOT - 12, 'θ', { fill: WARM, weight: 700 })}
    <g class="ch15-se-l">${electrons(-1)}</g><g class="ch15-se-r">${electrons(1)}</g>

    <!-- 側邊偵測器收集二次電子，訊號線接到下方波形 -->
    ${shape('steel', `M${at(196, 18)} 174l42 -20V224l-42 -20Z`)}${box(['#bae6fd', BLUE], at(236, 58), 154, 7, 70, 2)}
    ${line(at('M196 189H24V388H31', 'M18 189H6V400H14'), BLUE, 1.6)}<path d="M${at(39, 23)} ${388 + D}l-10 -5v10z" fill="${BLUE}"/>
    ${say(at(24, 14), at(120, 244), l(`SE 二次電子|逃逸 |(δ/δ₀ = ${seMultiplier.toFixed(2)}×)`, `Secondary |electron escape |(δ/δ₀ = ${seMultiplier.toFixed(2)}×)`), { fill: WARM, weight: 700 })}

    ${line(`M${(tR + 4).toFixed(1)} ${at(236, 208)}H${at(520, 272)}`, '#94a3b8', 1)}
    ${tx(at(526, 276), at(240, 212), l('奈米線條圖案', 'Nanoscale line'), { fill: INK, weight: 750 })}
    ${line(`M${(xR + 2).toFixed(1)} ${BOT - 3}L${at(520, 272)} ${BOT - at(22, 18)}`, '#94a3b8', 1)}
    ${say(at(526, 276), BOT - at(18, l(46, 30)), `${l('底部關鍵尺寸|（Bottom CD）', 'Bottom CD')} |= ${bottomCD.toFixed(2)} nm`, { fill: BLUE, weight: 700 })}
    ${line(`M${tR + 2} ${TOP - at(2, 3)}L${at('520 115', '272 122')}`, '#94a3b8', 1)}
    ${say(at(526, 276), at(117, 126), l('頂部關鍵尺寸|（Top CD）：|12.0 nm', 'Top CD: 12.0 nm'), { fill: BLUE })}

    <!-- 波形：頂緣最亮，兩個底角往下對到線寬 -->
    ${box(['#f8fafc', '#cbd5e1'], at(40, 24), 328 + D, at(720, 372), 121, 4)}
    ${say(at(58, 32), at(350, 360), l('SE 波形示意 ·\n非實測擬合', 'Schematic |SE profile ·\nNot a |measured fit'), { fill: BLUE, weight: 700 })}
    ${line(wave, TEAL, 2.4)}
    <!-- 兩個上緣往下對到波形的兩個峰，兩個底角往下對到線寬 -->
    ${line(`M${tL} ${TOP + 3}V${crest}M${tR} ${TOP + 3}V${crest}`, TEAL, 1.2, '2 4')}
    ${line(`M${xL.toFixed(1)} ${BOT + 2}V${430 + D}M${xR.toFixed(1)} ${BOT + 2}V${430 + D}`, WARM, 1.4, '3 3')}
    ${dim(xL, xR, 427 + D, WARM)}
    ${tx(CX, 443 + D, l(`← 梯形幾何 底部關鍵尺寸（Bottom CD: ${bottomCD.toFixed(2)} nm） →`, `← Geometric Bottom CD (${bottomCD.toFixed(2)} nm) →`), { fill: WARM, weight: 750, anchor: 'middle' })}
    <line class="ch15-scan" x1="${CX}" y1="${332 + D}" x2="${CX}" y2="${422 + D}" stroke="${LIGHT}" stroke-width="1.8"/>`;
}

// 明場與暗場：上半看光怎麼走，下半看機台拍到的灰階影像
function drawOptical(l, narrow) {
  // 窄版左右寬度不變，只縮短透鏡到晶圓的距離與影像高度，兩種檢測上下排
  const at = (wide, slim) => (narrow ? slim : wide);
  const SURF = at(318, 252); // 兩邊晶圓表面同高
  const PIC = at(398, 314), PICH = at(128, 90), MID = PIC + PICH / 2; // 俯視影像
  const GAP = 150; // 出問題的那條縫
  const lines5 = [0, 1, 2, 3, 4].map(i => 70 + i * 52); // 五條線的左緣（面板內座標）
  // 明場：線頂反射強、線間的縫反射弱；縫裡多出一塊橋接，那一格就變亮了
  const ray = (x, y, w, color) => go(x - 6, 142, x - 6, y - 3, '#38a3d8', 2.2) + go(x + 6, y - 6, x + 6, 142, color, w);
  const bright = `
    ${tx(188, 32, l('明場檢測（垂直入射）', 'Bright-field inspection (normal incidence)'), { fill: BLUE, weight: 750, anchor: 'middle' })}
    ${tx(188, 51, l('高 NA 透鏡 · 收集正向反射光 · 偵測圖案變形', 'High-NA lens · Normal reflection · Pattern deformation'), { anchor: 'middle' })}
    ${box('steel', 46, 66, 284, 72, 4)}
    ${tx(188, 86, l('明場物鏡 (NA 0.95)', 'Bright-field objective (NA 0.95)'), { fill: INK, anchor: 'middle' })}
    ${shape('glass', 'M62 114Q188 88 314 114Q188 142 62 114Z')}
        ${box('si', 34, SURF, 308, 34)}
    ${lines5.map(x => box('cu', x, SURF - 36, 28, 36)).join('')}
    ${box(['#c2410c', '#7c2d12'], GAP, SURF - 26, 24, 26)}
    ${ray(84, SURF - 36, 3.4, BLUE)}${ray(292, SURF - 36, 3.4, BLUE)}${ray(214, SURF, 1.2, BLUE)}${ray(GAP + 12, SURF - 26, 2.8, '#c2410c')}
    ${line(`M${GAP + 12} ${SURF + 1}V${at(368, SURF + 37)}`, WARM, 1.2)}
    ${tx(188, PIC - at(16, 10), l('短路橋接缺陷 (Bridge Defect)', 'Shorting bridge defect'), { fill: WARM, weight: 700, anchor: 'middle' })}
    <!-- 俯視影像 -->
    ${box(['#7b8794', EDGE], 58, PIC, 260, PICH, 3)}
    ${lines5.map(x => `<rect x="${x}" y="${PIC + 1}" width="28" height="${PICH - 2}" fill="#e2e8f0"/>`).join('')}
    <rect x="${GAP - 1}" y="${MID - 14}" width="26" height="28" fill="#ffffff"/>
    <circle cx="${GAP + 12}" cy="${MID}" r="30" fill="none" stroke="#c2410c" stroke-width="2.4" stroke-dasharray="6 4"/>
    ${tx(188, PIC + PICH + at(26, 17), l('反射光強度改變 → 灰階影像對比抓取', 'Reflection intensity changes → Grayscale contrast'), { fill: BLUE, anchor: 'middle' })}`;
  // 暗場：雷射與水平面夾 24°，鏡面反射以同樣角度離開，不進上方透鏡
  const P = 188, tan = Math.tan(24 * Math.PI / 180), T = SURF - 6;
  const dark = `
    ${tx(188, 32, l('暗場檢測（斜角掠射）', 'Dark-field inspection (grazing incidence)'), { fill: WARM, weight: 750, anchor: 'middle' })}
    ${tx(188, 51, l('雷射斜射 · 鏡面反射避開透鏡 · 偵測微小微粒', 'Oblique laser · Specular light excluded · Small particles'), { anchor: 'middle' })}
    ${box('steel', 88, 66, 200, 72, 4)}
    ${tx(188, 86, l('暗場收集器 (PMT)', 'Dark-field detector (PMT)'), { fill: INK, anchor: 'middle' })}
    ${shape('glass', 'M104 114Q188 90 272 114Q188 140 104 114Z')}
    <!-- 散射光往四面八方，只有落進透鏡的那一束被收集 -->
    <path d="M${P} ${T - 6}L123 138H253Z" fill="#ccfbf1" opacity=".75"/>
    ${[-62, -31, 0, 31, 62].map(d => go(P + d * 0.05, T - 12, P + d, 142, TEAL, 2.2)).join('')}
    ${[[-74, -52], [74, -52], [-at(86, 66), -at(84, 66)], [at(86, 66), -at(84, 66)]].map(([a, b]) => go(P + a * 0.12, T + b * 0.12, P + a, T + b, '#5eb5aa', 1.4)).join('')}
    <!-- 入射與鏡面反射 -->
    ${line(`M34 ${(T - (P - 34) * tan).toFixed(1)}L${P - 7} ${(T - 7 * tan).toFixed(1)}`, '#0284c7', 4)}
    <g transform="rotate(24 34 ${(T - (P - 34) * tan).toFixed(1)})">${box('dark', 12, T - (P - 34) * tan - 9, 34, 18, 3)}</g>
    ${go(P + 7, T - 7 * tan, 332, T - (332 - P) * tan, '#0284c7', 2)}
    ${box('si', 34, SURF, 308, 34)}
    ${dot(['#c2410c', '#7c2d12'], P, SURF - 6, 6)}
    ${tx(12, SURF - at(104, 100), l('雷射斜入射 ↘', 'Oblique laser ↘'), { fill: BLUE, weight: 700 })}
    ${tx(280, SURF - 27, svgTextLines(l('鏡面反射光\n(不入透鏡)', 'Specular light\n(excluded)'), 280, SURF - 27, 16), { fill: BLUE })}
    ${tx(268, at(160, 154), svgTextLines(l('瑞利散射光 ⇡', 'Rayleigh-\nscattered light ⇡'), 268, at(160, 154), 16), { fill: TEAL, weight: 700 })}
    <!-- 俯視影像：背景全黑，只有微粒是亮點 -->
    ${at('', '<g transform="translate(0 -12)">')}${box(['#18222f', EDGE], 82, PIC, 212, PICH, 3)}
    <path d="M188 ${MID - 14}v28M174 ${MID}h28M178 ${MID - 10}l20 20M198 ${MID - 10}l-20 20" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round"/>${dot(['#ffffff', ''], 188, MID, 6)}
    <circle cx="188" cy="${MID}" r="28" fill="none" stroke="#fdba74" stroke-width="2.2" stroke-dasharray="6 4"/>
    ${tx(188, PIC + PICH + at(26, 17), l('15nm 微粒示意 · 非檢出保證', '15nm particle example · No detection guarantee'), { fill: WARM, weight: 750, anchor: 'middle' })}${at('', '</g>')}`;
  return `
    ${line(at('M400 24V556', 'M12 421H388'), '#cbd5e1', 1.4)}
    <g transform="translate(12 ${at(0, -14)})">${bright}</g>
    <g transform="translate(${at('412 0', '12 412')})">${dark}</g>`;
}

// 橢偏：入射角與反射角都以法線為準、都是 70°；上方兩個圓是迎著光看到的電場軌跡
function drawEllipsometry(l, narrow) {
  // 窄版角度與膜厚不變：光路縮短、儀器本體縮短，波形疊在電場圓的上面
  const say = wrapFor(narrow), at = (wide, slim) => (narrow ? slim : wide);
  const HX = at(400, 200), HY = at(344, 346), CL = at(284, 95), CR = at(516, 305), CY = at(94, 150), WL = at(44, 23), WR = at(604, 233), WY = at(94, 62), TL = at(92, 52), TR = at(700, 346), FX = at(40, 4), FW = at(720, 392), SI = at(54, 44), T20 = Math.tan(20 * Math.PI / 180);
  const yOf = x => HY - Math.abs(x - HX) * T20;
  // 高k 1.82 nm、介面氧化層約 0.8 nm：厚度同一把尺（25 單位 = 1 nm）
  const H1 = 46, H2 = 20;
  const wave = (x0, y0, amp, phase, color, dash = '') => line(Array.from({ length: 61 }, (_, i) => `${i ? 'L' : 'M'}${x0 + i * 2.4} ${(y0 - amp * Math.sin(i / 60 * 4 * Math.PI - phase)).toFixed(1)}`).join(''), color, 2.2, dash);
  // 迎光看的電場：橫軸 s、縱軸 p
  const face = (cx, cy, inner, color) => `<circle cx="${cx}" cy="${cy}" r="46" fill="#ffffff" stroke="${color}" stroke-width="1.6"/>${line(`M${cx - 40} ${cy}H${cx + 40}M${cx} ${cy + 40}V${cy - 40}`, '#94a3b8', 1)}${inner}`;
  const PH = 1.05, As = 32, Ap = 21;
  const ell = Array.from({ length: 49 }, (_, i) => { const a = i / 48 * 2 * Math.PI; return `${i ? 'L' : 'M'}${(CR + As * Math.cos(a)).toFixed(1)} ${(CY - Ap * Math.cos(a - PH)).toFixed(1)}`; }).join('') + 'Z';
  const psi = Math.atan2(Ap, As);
  // 斜放的儀器：本體、起偏／檢偏片
  const tool = (x, deg, m) => `<g transform="translate(${x} ${yOf(x).toFixed(1)}) rotate(${deg})">${m}</g>`;
  // 以法線為零度：負的在入射側、正的在反射側
  const polar = (deg, r) => `${(HX + r * Math.sin(deg * Math.PI / 180)).toFixed(1)} ${(HY - r * Math.cos(deg * Math.PI / 180)).toFixed(1)}`;
  return `
    <!-- 線偏振：p 與 s 同相，合成一條直線 -->
    ${tx(at(28, CL), at(40, 14), l('線偏振光', 'Linearly polarized light'), { fill: BLUE, weight: 700, anchor: at('start', 'middle') })}
    ${wave(WL, WY, 28, 0, BLUE)}${wave(WL, WY, 28, 0, '#c2410c', '5 5')}
    ${line(`M${WL - 6} ${WY}h158`, '#94a3b8', 1)}
    ${face(CL, CY, go(CL, CY, CL + 24, CY - 24, BLUE, 2.6) + go(CL, CY, CL - 24, CY + 24, BLUE, 2.6), BLUE)}
    ${tx(CL + 4, CY - 32, 'p', { fill: BLUE })}${tx(CL + 36, CY - 4, 's', { fill: WARM })}
    ${line(`M${CL} ${CY + 48}V${(yOf(CL) - 7).toFixed(1)}`, BLUE, 1.2, '3 3')}
    <!-- 橢圓偏振：p 變小而且落後，合成橢圓 -->
    ${tx(at(604, CR), at(40, 14), l('橢圓偏振光', 'Elliptically polarized light'), { fill: WARM, weight: 700, anchor: at('start', 'middle') })}
    ${line(`M${WR - 6} ${WY}h158`, '#94a3b8', 1)}
    ${wave(WR, WY, As - 4, 0, '#c2410c', '5 5')}${wave(WR, WY, Ap - 3, PH, BLUE)}
    ${line(`M${WR + 18} ${WY - 34}v10m12 -10v10`, INK, 1.4)}${line(`M${WR + 10} ${WY - 29}h8m12 0h8`, INK, 1.4)}
    ${tx(WR + 41, WY - at(32, 27), 'Δ', { fill: INK, weight: 700 })}
    ${face(CR, CY, `<path d="${ell}" fill="#ffedd5" stroke="#c2410c" stroke-width="2.4"/>` + line(`M${CR} ${CY}L${CR + As} ${CY - Ap}`, INK, 1.4) + `<path d="M${CR + 16} ${CY}A16 16 0 0 0 ${(CR + 16 * Math.cos(psi)).toFixed(1)} ${(CY - 16 * Math.sin(psi)).toFixed(1)}" fill="none" stroke="${INK}" stroke-width="1.6"/>`, '#c2410c')}
    ${tx(CR + 5, CY - 32, 'p', { fill: BLUE })}${tx(CR + 36, CY + 14, 's', { fill: WARM })}${line(`M${CR + 18} ${CY - 8}l32 -22`, INK, 1)}${tx(CR + 53, CY - 30, 'Ψ', { fill: INK, weight: 700 })}
    ${line(`M${CR} ${CY + 48}V${(yOf(CR) - 7).toFixed(1)}`, WARM, 1.2, '3 3')}

    <!-- 膜層：頂部高k、介面氧化層、矽 -->
    ${box('hk', FX, HY, FW, H1)}${box('ox', FX, HY + H1, FW, H2)}${box('si', FX, HY + H1 + H2, FW, SI)}
    ${say(FX + at(14, 8), HY + at(28, 19), l('靜態高k示例：|d = 1.82 nm, n = 2.05', 'Static high-k example: |d = 1.82 nm, n = 2.05'), { fill: INK, weight: 700 })}
    ${tx(FX + at(14, 8), HY + H1 + 15, l('介面氧化層 (IL SiO₂ ~0.8 nm)', 'Interfacial oxide (IL SiO₂ ~0.8 nm)'), { fill: INK })}
    ${tx(FX + at(14, 8), HY + H1 + H2 + at(32, 27), l('矽晶圓基板', 'Silicon substrate'), { fill: INK })}

    <!-- 法線與入射角：弧線只從法線量到入射光（4.7.0）；右邊的細虛弧是相等的反射角 -->
    ${line(`M${HX} ${HY}V${HY - 148}`, EDGE, 1.4, '6 4')}
    ${line(`M${HX} ${HY - 92}A92 92 0 0 0 ${polar(-66, 92)}`, WARM, 1.6)}<path d="M${polar(-70, 92)}L${polar(-64.5, 96.5)}L${polar(-64.5, 87.5)}Z" fill="${WARM}"/>
    ${line(`M${polar(6, 66)}A66 66 0 0 1 ${polar(68, 66)}`, WARM, 1, '4 3')}
    ${tx(HX - 11, HY - 43, 'θ = 70°', { fill: WARM, weight: 700, anchor: 'end' })}

    <!-- 入射光、表面反射光，以及穿進膜層、從介面折返的光 -->
    ${line(`M${TL} ${yOf(TL).toFixed(1)}L${HX} ${HY}`, LIGHT, 3.4)}
    ${line(`M${HX} ${HY}L${TR + 8} ${yOf(TR + 8).toFixed(1)}`, '#c2410c', 3.4)}
    ${line(`M${HX} ${HY}L${HX + 24} ${HY + H1}L${HX + 48} ${HY}L${TR + 8} ${(HY - (TR + 8 - HX - 48) * T20).toFixed(1)}`, '#c2410c', 1.6)}
    ${line(`M${HX + 24} ${HY + H1}L${HX + 40} ${HY + H1 + H2}L${HX + 56} ${HY + H1}L${HX + 80} ${HY}L${TR + 8} ${(HY - (TR + 8 - HX - 80) * T20).toFixed(1)}`, '#c2410c', 1.1, '4 3')}
    ${dot(['#ffffff', BLUE], CL, yOf(CL), 6, 2)}${dot(['#ffffff', '#c2410c'], CR, yOf(CR), 6, 2)}
    ${tool(TL, 20, box('steel', at(-58, -44), -22, at(62, 48), 44, 4) + dot(['#fde68a', '#b45309'], at(-34, -24), 0, 9) + box('glass', 10, -24, 9, 48, 2) + line('M14.5 -18V18', BLUE, 1.6))}
    ${tool(TR, -20, box('glass', -20, -26, 9, 58, 2) + line('M-15.5 -20V26', '#c2410c', 1.6) + box('steel', -4, -26, at(66, 48), 58, 4) + [0, 1, 2, 3, 4].map(i => box(['#bae6fd', BLUE], at(6, 3) + i * at(9, 7), -14, at(7, 5), 34)).join(''))}
    ${say(at(28, 6), at(180, l(228, 216)), l('寬頻光源 |+ 起偏器', 'Broadband |light + |polarizer'), { fill: BLUE, weight: 700 })}
    ${say(at(780, 396), at(162, l(228, 216)), l('檢偏器 + |CCD 光譜儀', 'Analyzer + |CCD |spectrometer'), { fill: WARM, weight: 750, anchor: 'end' })}
    ${box(['#f8fafc', '#cbd5e1'], at(150, FX), at(492, 466), at(500, FW), at(66, l(76, 92)), 4)}
    <!-- 窄版把量到的 Ψ、Δ 放在算式上一行 -->
    ${tx(at(780, HX), at(180, 487), l('測量 Ψ (振幅) 與 Δ (相位)', 'Measure Ψ (amplitude) and Δ (phase)'), { anchor: at('end', 'middle') })}
    ${tx(HX, at(518, 508), l('tan(Ψ)·e^(iΔ) = R_p / R_s（概念參考）', 'tan(Ψ)·e^(iΔ) = R_p / R_s (concept reference)'), { fill: TEAL, weight: 700, anchor: 'middle' })}
    ${say(HX, at(541, 529), l('d 與 (n, k) 為概念說明；此圖未執行多層擬合', 'd and (n, k) are concepts here; |no multilayer fit is performed'), { anchor: 'middle' })}`;
}

export function renderMetrologyInspectionObject(container, lang = 'zh') {
  const t = TEXTS[lang] || TEXTS.zh;
  const l = (zh, en) => (lang === 'en' ? en : zh);
  let activeTab = 'cdsem'; // 'cdsem' | 'optical' | 'ellipsometry'
  let landingEnergy = 500;  // 300 ~ 1200 eV
  let sidewallAngle = 86.0; // 80.0 ~ 89.8 °

  function update() {
    let controlsHtml = '';
    let viewportHtml = '';
    let dashboardHtml = '';
    let footerNote = '';

    // CD-SEM 二次電子 (SE) 逃逸動力學與邊緣效應計算
    const rad = (sidewallAngle * Math.PI) / 180;
    const cosTheta = Math.max(0.005, Math.cos(rad));
    // 二次電子邊緣倍增產額 delta / delta_0 ∝ (1 / cos(theta))^n, n ≈ 0.82
    const seMultiplier = Math.pow(1 / cosTheta, 0.82);
    
    // 奈米線條幾何：高度 H = 45nm, 頂部 Top CD = 12.0nm
    // 底部 Bottom CD = Top CD + 2 * (H / tan(theta))
    const lineH = 45; // nm
    const bottomCD = 12.0 + 2 * (lineH / Math.tan(rad));
    
    // 線寬邊緣粗糙度 LWR (nm) 隨能量 (光阻收縮損傷) 與側壁角度 (邊界模糊度) 變化
    const lwr = (1.1 + 0.045 * (90 - sidewallAngle) + 65 / Math.sqrt(landingEnergy)).toFixed(2);
    const snr = Math.round(18 + Math.sqrt(landingEnergy) * 1.2);

    if (activeTab === 'cdsem') {
      controlsHtml = `
        <div class="eng-obj-slider-panel">
          <div class="eng-obj-slider-item">
            <label for="ch15EnergySlider">${t.ch15_energy_slider}</label>
            <input type="range" class="eng-obj-range-input" id="ch15EnergySlider" min="300" max="1200" step="50" value="${landingEnergy}">
            <span class="eng-obj-slider-val">${landingEnergy} eV</span>
          </div>
          <div class="eng-obj-slider-item">
            <label for="ch15AngleSlider">${t.ch15_angle_slider}</label>
            <input type="range" class="eng-obj-range-input" id="ch15AngleSlider" min="80.0" max="89.8" step="0.2" value="${sidewallAngle.toFixed(1)}">
            <span class="eng-obj-slider-val">${sidewallAngle.toFixed(1)}°</span>
          </div>
          <div style="margin-left: auto; display: flex; align-items: center; gap: 8px;">
            <span style="font-size: 13px; color: #94a3b8; font-variant-numeric: tabular-nums;">${lang === 'en' ? 'Bottom CD:' : '底部關鍵尺寸（Bottom CD）：'} <strong style="color: #38bdf8; font-size: 13px;">${bottomCD.toFixed(2)} nm</strong></span>
            <span style="font-size: 11px; padding: 2px 7px; border-radius: 4px; background: #ffffff; border: 1px solid var(--border-subtle); color: #10b981; font-weight: 700;">
              LWR: ${lwr} nm
            </span>
          </div>
        </div>
      `;

      viewportHtml = svgOpen('ch15Cdsem', 465, l('CD-SEM 教學示意：梯形幾何與 SE 波形', 'CD-SEM teaching schematic: trapezoid geometry and illustrative SE profile'), 464, narrow => drawCdsem(l, { landingEnergy, sidewallAngle, seMultiplier, bottomCD, snr }, narrow));

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch15_bottom_cd}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">${bottomCD.toFixed(2)} nm</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? `Top CD: 12.0 nm · Sidewall angle θ: ${sidewallAngle.toFixed(1)}°` : `頂部關鍵尺寸（Top CD）：12.0 nm · 側壁角度 θ: ${sidewallAngle.toFixed(1)}°`}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch15_se_yield}</div>
          <div class="eng-obj-metric-value" style="color: #f59e0b;">${seMultiplier.toFixed(2)} ×</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? `δ(θ) ∝ (1/cosθ)^0.82 · Uncalibrated teaching relation` : `δ(θ) ∝ (1/cosθ)^0.82 · 未校準教學關係`}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch15_lwr_label}</div>
          <div class="eng-obj-metric-value" style="color: ${parseFloat(lwr) > 2.0 ? '#ef4444' : 'var(--semi-teal)'};">${lwr} nm</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? `Energy ${landingEnergy} eV · SNR example ${snr} dB; damage not assessed` : `能量 ${landingEnergy} eV · SNR 訊噪比示意 ${snr} dB；未評估損傷`}</div>
        </div>
      `;

      footerNote = t.ch15_cdsem_desc;
    } else if (activeTab === 'optical') {
      viewportHtml = svgOpen('ch15Optical', 580, l('明場與暗場檢測教學示意', 'Bright-field and dark-field inspection teaching schematics'), 832, narrow => drawOptical(l, narrow));

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch15_metric_darkfield}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">${lang === 'en' ? `&lt; 15 nm particles (example)` : `&lt; 15 nm 微粒（例值）`}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? `DUV 266nm dark-field example; detection capability unverified` : `DUV 266nm 暗場散射示例；檢出能力未確認`}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? `Throughput example (unverified)` : `吞吐量例值（未確認）`}</div>
          <div class="eng-obj-metric-value">${lang === 'en' ? '&gt; 60 Wafers/hr' : '&gt; 60 片／小時'}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? `Throughput and "ten billion dies in minutes" are unverified examples` : `吞吐量與「數分鐘掃描百億晶粒」例值均未確認`}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? `Identification-rate example (unverified)` : `辨識率例值（未確認）`}</div>
          <div class="eng-obj-metric-value">&gt; 99.5%</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? `Die-to-database concept; identification rate is not calculated` : `晶粒對資料庫（Die-to-Database）比對示意；未計算辨識率`}</div>
        </div>
      `;

      footerNote = t.ch15_optical_desc;
    } else if (activeTab === 'ellipsometry') {
      viewportHtml = svgOpen('ch15Ellipsometry', 580, l('靜態橢偏教學示意，與計算器輸出分開', 'Static ellipsometry teaching schematic, separate from calculator outputs'), l(544, 560), narrow => drawEllipsometry(l, narrow));

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch15_metric_film_thick}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-teal);">± 0.01 nm (0.1 Å)</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? `± 0.01 nm (0.1 Å) is an unverified example, not calibrated precision` : `± 0.01 nm (0.1 Å) 為未確認例值；非校準精度`}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? `Index-precision example (unverified)` : `折射率精度例值（未確認）`}</div>
          <div class="eng-obj-metric-value">± 0.001</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? `Stoichiometry, density and fitted n are not calculated` : `未計算材料化學計量比或緻密度，也未反演 n`}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? `Non-destructive claim` : `非破壞性主張`}</div>
          <div class="eng-obj-metric-value">${lang === 'en' ? `100% · Unverified` : `100% · 未確認`}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? `Not a damage assessment or a process-release criterion` : `本例不評估損傷，也不作製程放行依據`}</div>
        </div>
      `;

      footerNote = t.ch15_ellipsometry_desc;
    }

    renderEngineeringCard(container, `
      <section class="eng-obj-card" aria-labelledby="engObjCh15Title">
        <header class="eng-obj-header">
          <div class="eng-obj-badge-row">
            <span class="eng-obj-badge">${t.badge_prefix} · CH 15</span>
            <span class="eng-obj-status">${t.live_sim}</span>
          </div>
          <h2 class="eng-obj-title" id="engObjCh15Title">${t.ch15_title}</h2>
          <p class="eng-obj-subtitle">${t.ch15_sub}</p>
        </header>

        <div class="eng-obj-controls">
          <div class="eng-obj-tab-group" role="group" aria-label="${lang === 'en' ? 'Engineering views' : '工程圖視圖'}">
            <button type="button" class="eng-obj-tab ${activeTab === 'cdsem' ? 'is-active' : ''}" data-tab="cdsem" aria-pressed="${activeTab === 'cdsem'}">${t.ch15_tab_cdsem}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'optical' ? 'is-active' : ''}" data-tab="optical" aria-pressed="${activeTab === 'optical'}">${t.ch15_tab_optical}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'ellipsometry' ? 'is-active' : ''}" data-tab="ellipsometry" aria-pressed="${activeTab === 'ellipsometry'}">${t.ch15_tab_ellipsometry}</button>
          </div>
          ${controlsHtml}
        </div>

        <div class="eng-obj-viewport">
          ${viewportHtml}
        </div>

        <div class="eng-obj-dashboard">
          ${dashboardHtml}
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? `In-line & 3D inspection topics` : `線上與 3D 檢測教學議題`}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: var(--semi-teal);">${lang === 'en' ? 'CD-SEM/OCD · E-Beam VC · C-SAM/CT' : 'CD-SEM/OCD · E-Beam VC · C-SAM/CT'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'CD-SEM/OCD/CD-SAXS, bright/dark-field and voltage contrast, 3D packaging C-SAM ultrasound and X-Ray CT' : 'CD-SEM/OCD/CD-SAXS、明暗場與電壓對比、3D 封裝 C-SAM 超音波與 X-Ray CT'}</div>
          </div>
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? `Ellipsometry, Rayleigh d⁶/λ⁴ & C-SAM teaching relations` : `橢偏、Rayleigh d⁶/λ⁴ 與 C-SAM 教學關係`}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #0284c7;">${lang === 'en' ? 'ρ = tanΨ·e^(iΔ) · R_ac = (Z2-Z1)/(Z2+Z1)' : 'ρ = tanΨ·e^(iΔ) · R_ac = (Z2-Z1)/(Z2+Z1)'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? `Sub-Å, C-SAM 99.99% reflection and P/T ≤ 10% are examples with unverified applicability` : `次埃級、C-SAM 99.99%反射與 P/T ≤ 10% 均為適用性未確認例值`}</div>
          </div>
                  <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? `Failure & OCAP teaching topics` : `失效與 OCAP 教學議題`}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #d97706;">${lang === 'en' ? 'SEM Shrinkage · OCD GOF · C-SAM Edge' : '電子束光阻萎縮 · OCD 擬合度 · C-SAM 邊緣遮蔽'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? `Topics: e-beam resist shrinkage, OCD correlation and coupling, hybrid-metrology feed-forward, C-SAM edge shadows and infrared blind-spot coverage; not operating instructions or guaranteed compensation` : `議題：電子束光阻萎縮、OCD相關性與耦合、混合量測前饋、C-SAM邊緣遮蔽及紅外線補盲；非操作指令或補償效果保證`}</div>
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

    const energySlider = container.querySelector('#ch15EnergySlider');
    if (energySlider) {
      bindEngineeringEvent(energySlider, 'input', (e) => {
        landingEnergy = parseInt(e.target.value, 10);
        update();
      });
    }

    const angleSlider = container.querySelector('#ch15AngleSlider');
    if (angleSlider) {
      bindEngineeringEvent(angleSlider, 'input', (e) => {
        sidewallAngle = parseFloat(e.target.value);
        update();
      });
    }
  }

  update();
}

/**
 * ══════════════════════════════════════════════════════════════════════════════
 * 14. Ch 16 晶圓缺陷圖譜空間分佈、雙束 FIB 與 HR-TEM 結晶分析模型 (Yield & FA)
 * ══════════════════════════════════════════════════════════════════════════════
 */
export { renderMetrologyInspectionObject as render };
