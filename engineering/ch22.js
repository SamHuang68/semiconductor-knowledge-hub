import { renderEngineeringCard, bindEngineeringEvent, registerEngineeringCleanup, disposeEngineeringObject } from '../engineering-object-controls.js';
import { svgTextLines, TEXTS } from './shared.js';
import { box, shape, dot, line, go } from '../pictorials/scenes.js';

// 圖內文字：800 寬的圖一律 13 以上；顏色直接用淺色圖面的文字色
const INK = '#0f172a', SLATE = '#334155', TEAL = '#0f766e', WARM = '#9a3412', BLUE = '#075985';
const tx = (x, y, text, { fill = SLATE, size = 13, weight = 400, anchor = 'start' } = {}) => `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${fill}" font-size="${size}" font-weight="${weight}">${text.includes('\n') ? svgTextLines(text, x, y, 16) : text}</text>`;
const frame = h => box(['#ffffff', '#cbd5e1'], 8, 8, 784, h - 16, 8);
// 分頁各用自己的 svg id：換分頁時整張圖換新，不沿用上一張圖留下的節點
const svgOpen = (id, h, label, phone) => `<svg id="${id}" viewBox="0 0 800 ${h}" data-phone="${phone}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}">${frame(h)}`;
// 手機直排（4.9.0）：同一個繪圖函式畫兩次，第二次傳 true 換成 400 寬的位置
const both = draw => `<g class="wide-only">${draw(false)}</g><g class="phone-only">${draw(true)}</g>`;

// 失效的小晶片：紅叉
const deadChip = (x, y, s = 13) => box(['#ffedd5', '#c2410c'], x, y, s, s, 1.5) + line(`M${x + 3.5} ${y + 3.5}l${s - 7} ${s - 7}m0 ${7 - s}l${7 - s} ${s - 7}`, '#c2410c', 1.6);

// 浴缸曲線：三段原因用同一個閘極剖面的三種樣子說明——絕緣層有缺陷、完好、被打穿
const drawBathtub = (l, label) => svgOpen('ch22Bathtub', 544, label, `0 12 400 ${l(548, 564)}`) + both(narrow => bathtub(l, narrow)) + '</svg>';
function bathtub(l, narrow) {
  const [X0, X1, CUT, Z1, Z2, LENS1, LENS3] = narrow ? [14, 386, 140, 148, 262, 87, 311] : [60, 780, 246, 272, 580, 194, 638];
  const TOP = narrow ? 98 : 84, BASE = 482, FLOOR = 420, lensY = TOP + 64, [fall, rise] = narrow ? [25, 20] : [44, 40], wrap = narrow ? '\n' : '', gap = wrap || ' ';
  const rate = x => 318 * Math.exp(-(x - X0 - 6) / fall) + 318 * Math.exp((x - X1 + 6) / rise);
  const curve = (a, b) => Array.from({ length: 61 }, (_, i) => { const x = a + (b - a) * i / 60; return `${i ? 'L' : 'M'}${x.toFixed(1)} ${(FLOOR - rate(x)).toFixed(1)}`; }).join('');
  const lens = (cx, cy, color, inner) => `<g transform="translate(${cx} ${cy}) scale(1.4)"><circle r="34" fill="#ffffff"/>${inner}<circle r="34" fill="none" stroke="${color}" stroke-width="1.6"/></g>`;
  // 閘極、絕緣層、矽：原點在放大鏡中心
  const gate = extra => box('poly', -18, -20, 36, 15) + shape('si', 'M-33.7 4H33.7A34 34 0 0 1 -33.7 4Z') + box('ox', -33.4, -5, 66.8, 9) + extra;
  // 失效時間軸上的小晶片：越密代表失效率越高，疏密照曲線
  const fails = narrow ? [17, 33, 50, 71, 104, 197, 268, 302, 328, 347, 363] : [66, 82, 98, 115, 136, 163, 204, 340, 480, 604, 656, 692, 716, 733, 749, 765];
  return `
    <rect x="${X0}" y="${TOP}" width="${Z1 - X0}" height="${BASE - TOP}" fill="#fff4ea"/>
    <rect x="${Z1}" y="${TOP}" width="${Z2 - Z1}" height="${BASE - TOP}" fill="#eefaf7"/>
    <rect x="${Z2}" y="${TOP}" width="${X1 - Z2}" height="${BASE - TOP}" fill="#fff4ea"/>
    ${tx((X0 + Z1) / 2, 56, l('1. 早期失效', '1. Early failures'), { fill: WARM, weight: 750, anchor: 'middle' })}
    ${tx((X0 + Z1) / 2, 74, l('（缺陷示意）', `(Defect${gap}illustration)`), { fill: WARM, anchor: 'middle' })}
    ${tx((Z1 + Z2) / 2, 56, l('2. 正常使用期', '2. Useful life'), { fill: TEAL, weight: 750, anchor: 'middle' })}
    ${tx((Z1 + Z2) / 2, 74, l(`近似穩定區${wrap}（非量測）`, `Stable region${gap}(illustrative)`), { fill: TEAL, anchor: 'middle' })}
    ${tx((Z2 + X1) / 2, 56, l('3. 磨損老化期', '3. Wear-out'), { fill: WARM, weight: 750, anchor: 'middle' })}
    ${tx((Z2 + X1) / 2, 74, l('（TDDB／電遷移）', '(TDDB / EM)'), { fill: WARM, anchor: 'middle' })}

    <!-- 座標軸 -->
    ${line(`M${X0} 40V${BASE}H${X1}`, '#475569', 2)}
    <path d="M${X0} 32l-5 10h10zM${X1 + 9} ${BASE}l-10 -5v10z" fill="#475569"/>
    ${tx(narrow ? 4 : 22, 26, l('失效率 λ(t)', 'Hazard λ(t)'), { fill: SLATE })}
    ${tx(X1, 504, l('時間 t', 'Time t'), { fill: SLATE, anchor: 'end' })}

    <!-- 失效的晶片沿時間排開：兩端密、中間疏 -->
    ${fails.map(x => deadChip(x, 456, 15)).join('')}

    <!-- 三種樣子的閘極絕緣層 -->
    ${lens(LENS1, lensY, '#c2410c', gate(dot(['#7c2d12', '#431407'], 6, -1, 5.5) + line('M6 -12v5M6 5v7', '#c2410c', 1.8)))}
    ${lens((Z1 + Z2) / 2, lensY, '#0f766e', gate(''))}
    ${lens(LENS3, lensY, '#c2410c', gate([[-7, -3], [-5, 0], [-8, 2.5], [14, 1], [-16, -2]].map(([a, b]) => dot(['#c2410c', ''], a, b, 1.7)).join('') + line('M-7 -8L-4 -3L-8 1L-5 9', '#c2410c', 2.4)))}
    <!-- 電遷移：銅線被電流沖出空洞，另一端堆出凸起 -->
    ${lens(LENS3, lensY + 106, '#c2410c', shape('cu', 'M-33 -8H-18C-15 1 -10 4 -5 4C1 4 3 -2 4 -8H11C13 -16 22 -16 24 -8H33V8H-33Z') + go(-18, 18, 18, 18, '#6d28d9', 1.8))}

    <!-- 曲線：預燒線左邊那段在工廠裡先失效，畫成淡虛線 -->
    ${line(curve(X0 + 6, CUT), '#c2410c', 2.6, '7 6')}
    ${line(curve(CUT, X1 - 6), BLUE, 3.6)}
    <line x1="${CUT}" y1="${TOP}" x2="${CUT}" y2="${BASE}" stroke="#9a3412" stroke-width="2" stroke-dasharray="5 3"/>
    ${tx(CUT + (narrow ? 7 : 10), TOP + (narrow ? 238 : 178), l('⇦ 預燒篩選示意', '⇦ Burn-in screen'), { fill: WARM, weight: 800 })}

    ${tx(narrow ? 200 : 400, narrow ? 530 : 524, l(`預燒可篩出部分早期缺陷；${wrap}效果取決於失效機制與應力條件，不保證零失效。`, `Burn-in can screen early defects;${gap}effectiveness depends on mechanism and stress,${gap}not a zero-failure guarantee.`), { fill: WARM, weight: 750, anchor: 'middle' })}`;
}

// 預燒爐剖面：門、加熱器、循環風扇、四片預燒板；一顆體質弱的晶片先壞。右側兩條時間棒用對數尺，長度由滑桿算出
const drawBurnin = (l, label, state) => svgOpen('ch22Burnin', 544, label, '0 6 400 488; =; 0 494 400 98') + both(narrow => burnin(l, state, narrow)) + '</svg>';
function burnin(l, { stressTemp, activationEa, totalAF, equivDays, equivYears }, narrow) {
  const hot = (stressTemp - 85) / 90; // 滑桿範圍 85–175 °C
  const mix = (a, b) => a.map((v, i) => Math.round(v + (b[i] - v) * hot));
  const air = `rgb(${mix([255, 247, 230], [255, 214, 170])})`;
  // 爐體尺寸；窄版只畫兩片板、每片多一顆，讓時間長條能一起放進一個畫面
  const N = narrow ? { cols: 5, rows: 2, x: 18, y: 46, w: 378, h: 218, first: 108, step: 72, fan: 78, heat: [66, 284], mid: 200, side: 47 }
    : { cols: 4, rows: 4, x: 34, y: 66, w: 346, h: 460, first: 146, step: 92, fan: 104, heat: [96, 268], mid: 209, side: 72 };
  const BX = narrow ? 62 : 92, BW = narrow ? 300 : 252, IN = N.x + 18, WALL = N.x + N.w - 14;
  const bib = r => {
    const y = N.first + r * N.step;
    return box('board', BX, y + 42, BW, 8, 1) + Array.from({ length: N.cols }, (_, c) => {
      const x = BX + (narrow ? 8 : 14) + c * 60, weak = r === 1 && c === 2;
      return box(['#cbd5e1', '#475569'], x - 4, y + 29, 52, 13, 1) + box(weak ? ['#fecaca', '#b91c1c'] : ['#e2e8f0', '#334155'], x, y, 44, 30, 2)
        + tx(x + 22, y + 20, 'IC', { fill: weak ? '#7f1d1d' : INK, weight: 700, anchor: 'middle' })
        + (weak ? line(`M${x + 12} ${y - 4}c-5 -4 4 -7 -1 -12M${x + 28} ${y - 4}c-5 -4 4 -7 -1 -12`, '#b91c1c', 1.8) : '');
    }).join('')
      // 板邊接點接到爐壁的偏壓線
      + box('cu', BX + BW, y + 43, 12, 6) + line(`M${BX + BW + 12} ${y + 46}H${WALL}`, '#c2410c', 2);
  };
  // 對數尺：每一格十倍；起點是 4.8 小時，所以 48 小時剛好一格
  const RX = narrow ? 17 : 432, DEC = narrow ? 61 : 57, x48 = RX + DEC, xUse = RX + DEC * (1 + Math.log10(totalAF));
  const S = narrow ? { x: 6, head: 284, note: 304, hot: 312, bar: 26, use: 366, rule: 398, log: 430, ref: 430, days: 456, af: 482, fx: 200, f: 512, tight: 6 }
    : { x: 420, head: 154, note: 190, hot: 204, bar: 42, use: 294, rule: 352, log: 384, ref: 410, days: 442, af: 480, fx: 600, f: 34, tight: 0 };
  const ruler = Array.from({ length: 6 }, (_, d) => Array.from({ length: 9 }, (_, m) => {
    const x = RX + DEC * (d + Math.log10(m + 1));
    return `M${x.toFixed(1)} ${S.rule}v${m ? 6 : 12}`;
  }).join('')).join('') + `M${RX + DEC * 6} ${S.rule}v12M${RX} ${S.rule}H${RX + DEC * 6}`;
  return `
    ${tx(narrow ? 200 : 214, narrow ? 20 : 34, l('高溫預燒爐示意', 'Burn-in chamber schematic'), { fill: WARM, weight: 750, anchor: 'middle' })}
    ${tx(narrow ? 200 : 214, narrow ? 38 : 53, l(`示例應力：${stressTemp}°C · 1.3× Vdd`, `Example stress: ${stressTemp}°C · 1.3× Vdd`), { fill: WARM, anchor: 'middle' })}

    <!-- 爐體：保溫壁、爐膛、左側爐門與把手 -->
    ${box(['#e2e8f0', '#475569'], N.x, N.y, N.w, N.h, 6, 1.6)}
    <rect x="${IN}" y="${N.y + 16}" width="${N.w - 32}" height="${N.h - 32}" rx="2" fill="${air}" stroke="#475569" stroke-width="1.4"/>
    ${box(['#cbd5e1', '#475569'], N.x - 8, N.y + 18, 14, N.h - 36, 3, 1.4)}${box(['#64748b', '#334155'], N.x - 16, N.y + N.h / 2 - 28, 8, 56, 3)}
    <!-- 加熱器與循環風扇 -->
    ${N.heat.map(x => `<path class="anim-heat" d="M${x} ${N.fan}l7 -9l7 18l7 -18l7 18l7 -9h14" fill="none" stroke="#c2410c" stroke-width="3" stroke-linejoin="round"/>`).join('')}
    ${dot(['#ffffff', '#475569'], N.mid, N.fan, 15, 1.4)}<g class="anim-rotate-head">${[0, 120, 240].map(a => `<path d="M${N.mid} ${N.fan}c-5 -5 -4 -11 0 -12c5 2 5 8 0 12z" fill="#64748b" transform="rotate(${a} ${N.mid} ${N.fan})"/>`).join('')}<circle cx="${N.mid}" cy="${N.fan}" r="13" fill="none"/></g>
    <!-- 熱風繞著預燒板走 -->
    ${go(N.mid - 19, N.fan, N.mid - 45, N.fan, '#c2410c')}${go(N.mid + 19, N.fan, N.mid + 45, N.fan, '#c2410c')}
    ${Array.from({ length: N.rows }, (_, i) => N.first + i * N.step).map(y => go(N.side, y, N.side, y + 52, '#c2410c')).join('')}
    ${Array.from({ length: N.rows }, (_, i) => i).map(bib).join('')}
    <!-- 偏壓電源：穿過爐壁供電給每片板 -->
    ${line(`M${WALL} ${N.first + 46}V${N.first + (N.rows - 1) * N.step + 46}`, '#c2410c', 2.4)}

    <!-- 右側：公式與等效時間 -->
    ${tx(S.fx, S.f, l('Arrhenius 溫度加速', 'Arrhenius temperature model'), { fill: BLUE, weight: 750, anchor: 'middle' })}
    ${tx(S.fx, S.f + 28 - S.tight, `${l('熱 AF', 'Thermal AF')} = exp[(Ea/k)·(1/Tuse - 1/Tstress)]`, { fill: BLUE, weight: 800, anchor: 'middle' })}
    ${tx(S.fx, S.f + 48 - S.tight, l('總 AF = 熱 AF × 1.69（假設）', 'Total AF = Thermal AF × 1.69 (assumed)'), { anchor: 'middle' })}
    ${tx(S.fx, S.f + 68 - S.tight, `Ea = ${activationEa.toFixed(2)} eV · Tstress = ${stressTemp}°C`, { anchor: 'middle' })}
    ${line(narrow ? 'M4 496H396' : 'M412 122H784', '#cbd5e1', 1.2)}
    ${tx(S.x, S.head, l('教學模型等效換算：', 'Teaching-model equivalence:'), { fill: TEAL, weight: 750 })}

    ${tx(S.x, S.note, l(`• 應力示例：${stressTemp}°C + 1.3× 電壓`, `• Example stress: ${stressTemp}°C + 1.3× voltage`))}
    ${box(['#fdba74', '#c2410c'], RX, S.hot, DEC, S.bar, 2)}
    <!-- 同一段應力時間拉長成使用時間 -->
    ${line(`M${x48} ${S.hot + S.bar}L${xUse.toFixed(1)} ${S.use}M${RX} ${S.hot + S.bar}V${S.use}`, '#64748b', 1.4, '4 3')}
    ${box(['#bae6fd', '#075985'], RX, S.use, xUse - RX, S.bar, 2)}
    ${line(ruler, '#475569', 1.2)}
    ${tx(RX + DEC * 6, S.log, l('對數時間尺', 'Log time scale'), { anchor: 'end' })}
    ${tx(S.x, S.ref, l('• 參考使用溫度：55°C', '• Reference use temperature: 55°C'))}
    ${tx(S.x, S.days, l(`48 小時 → 模型 ${equivDays.toLocaleString()} 天（${equivYears} 年）`, `48 h → modeled ${equivDays.toLocaleString()} days (${equivYears} y)`), { fill: BLUE, size: 15, weight: 750 })}
    ${tx(S.x, S.af, l(`示例總 AF ≈ ${totalAF.toLocaleString()} 倍`, `Example total AF ≈ ${totalAF.toLocaleString()}×`), { fill: WARM, weight: 800, size: 17 })}`;
}

// 一條完整的放電路徑：手指 → 焊墊 → I/O 線 → GGNMOS → GND；核心閘極只看到被削平的電壓
const drawEsd = (l, label) => svgOpen('ch22Esd', 544, label, '0 16 400 470') + both(narrow => esd(l, narrow)) + '</svg>';
function esd(l, narrow) {
  // 位置：I/O 焊墊中心、矽表面、GND 匯流排；窄版把箝位器放在焊墊正下方、核心放右邊，電流直接往下走
  const RED = '#dc2626', IO = narrow ? 118 : 176, TOP = narrow ? 280 : 318, RAIL = narrow ? 450 : 484, PAD = narrow ? 165 : 171;
  const G = narrow ? { x: 32, w: 182, wells: [[40, 54], [138, 54]], ox: 91, gw: 50, tie: 67, drop: 18, name: [123, TOP + 134, 'middle'] }
    : { x: 262, w: 216, wells: [[282, 60], [398, 60]], ox: 340, gw: 60, tie: 428, drop: 498, name: [250, TOP + 44, 'end'] };
  const C = narrow ? { x: 240, w: 136, wells: [[248, 34], [334, 34]], ox: 279, gw: 58, src: 354, out: 390, tap: 308, wave: -232, up: 10 }
    : { x: 556, w: 168, wells: [[568, 38], [674, 38]], ox: 598, gw: 84, src: 693, out: 744, tap: 640, wave: 0, up: 0 };
  const path = narrow ? `M${PAD} ${IO + 22}V${TOP + 10}C${PAD} ${TOP + 96} ${G.tie} ${TOP + 96} ${G.tie} ${TOP + 10}V${TOP - 58}H${G.drop}V${RAIL - 2}`
    : `M200 ${IO}H312V${TOP + 10}C312 ${TOP + 96} 428 ${TOP + 96} 428 ${TOP + 10}V${TOP - 58}H498V${RAIL - 2}`;
  const heads = narrow ? [[PAD, 172, 90], [PAD, 250, 90], [116, TOP + 74.5, 180], [40, TOP - 58, 180], [G.drop, 350, 90]] : [[264, IO, 0], [312, 246, 90], [370, TOP + 74.5, 0], [466, TOP - 58, 0], [498, 372, 90]];
  const node = narrow ? [PAD, 200] : [312, IO]; // 往核心的細線從這裡分出去
  // 兩個 n+ 區，淺井形
  const well = (x, w) => shape('dopN', `M${x} ${TOP}H${x + w}V${TOP + 20}C${x + w} ${TOP + 30} ${x + w - 6} ${TOP + 34} ${x + w - 14} ${TOP + 34}H${x + 14}C${x + 6} ${TOP + 34} ${x} ${TOP + 30} ${x} ${TOP + 20}Z`);
  return `
    ${tx(narrow ? 200 : 400, 34, l('晶片 I/O ESD 箝位原理示意', 'Chip I/O ESD clamp schematic'), { fill: WARM, weight: 750, anchor: 'middle' })}

    <!-- 帶電的手指對焊墊放電 -->
    <g transform="translate(${PAD - 171} ${IO - 124})">
      ${shape(['#fde9d9', '#9a3412'], 'M30 92C42 88 52 92 62 100L98 104C107 105 107 117 98 118H72C76 121 76 127 71 129C74 133 72 139 67 140C68 145 64 149 59 149H42C36 149 32 146 30 142Z', 1.5)}
      ${line('M72 118H58M71 129H58M67 140H56M92 107C96 108 96 113 92 114', '#9a3412', 1.2)}${box(['#bae6fd', '#075985'], 14, 86, 16, 62, 2)}
      <path d="M106 111L121 101L118 111L133 106L128 122L144 124" fill="none" stroke="#b45309" stroke-width="3" stroke-linejoin="round"/>
    </g>
    ${tx(narrow ? 6 : 22, IO - 50, l('2,000 V HBM 示例', '2,000 V HBM example'), { fill: WARM, weight: 800 })}

    <!-- 核心端：細線只帶走很小的電壓；上方波形是這條線上的電壓 -->
    ${line(narrow ? `M${node[0]} ${node[1]}H${C.tap}M${C.tap} 152V${TOP - 50}` : `M312 ${IO}H640V${TOP - 50}M572 142V${IO - 2}`, '#475569', 2.2)}
    ${box('al', PAD - 29, IO - 22, 58, 44, 3, 1.6)}
    ${tx(narrow ? 201 : PAD, IO + (narrow ? -4 : 44), 'I/O Pad', { fill: INK, weight: 800, anchor: narrow ? 'start' : 'middle' })}
    ${tx(narrow ? 201 : PAD, IO + (narrow ? 14 : 62), l('引腳焊墊', 'Bond pad'), { anchor: narrow ? 'start' : 'middle' })}
    ${line(narrow ? `M8 ${RAIL}H396` : `M236 ${RAIL}H752`, '#475569', 4)}
    ${line(`M${G.drop} ${RAIL}V${RAIL + 14}M${G.drop - 16} ${RAIL + 16}h32M${G.drop - 10} ${RAIL + 23}h20M${G.drop - 5} ${RAIL + 30}h10`, '#475569', 2.4)}

    <!-- GGNMOS 剖面：矽本體、兩個 n+ 區，閘極與源極一起接地 -->
    ${box('si', G.x, TOP, G.w, 116, 2, 1.4)}${G.wells.map(w => well(...w)).join('')}
    ${box('ox', G.ox, TOP - 8, G.gw, 8)}${box('poly', G.ox + 4, TOP - 36, G.gw - 8, 28, 1)}
    ${line(`M${G.ox + G.gw / 2} ${TOP - 36}V${TOP - 58}H${G.tie}`, '#475569', 2.2)}

    <!-- 放電電流：同一條粗紅線走到底，流過雪崩導通的本體 -->
    ${line(path, '#fecaca', 13)}${line(path, RED, 5)}
    ${heads.map(([x, y, a]) => `<path d="M10 0L-7 -9V9Z" fill="${RED}" transform="translate(${x} ${y}) rotate(${a})"/>`).join('')}
    ${dot([RED, '#7f1d1d'], ...node, 5)}${dot(['#475569', ''], G.drop, RAIL, 5)}
    ${tx(narrow ? 150 : 330, narrow ? 182 : 216, l('瞬態電流洩放 ⇓', 'Transient current ⇓'), { fill: '#991b1b', weight: 800, anchor: narrow ? 'end' : 'start' })}
    ${tx(G.name[0], G.name[1], l('GGNMOS 箝位器', 'GGNMOS clamp'), { fill: WARM, weight: 750, anchor: G.name[2] })}
    ${tx(G.name[0], G.name[1] + 19, l('雪崩觸發寄生 BJT', 'Avalanche triggers BJT'), { anchor: G.name[2] })}
    ${tx(narrow ? 44 : 472, RAIL + 26, l('箝位電流路徑至 GND', 'Clamp-current path to GND'), { anchor: narrow ? 'start' : 'end' })}

    <!-- 核心端看到的電壓：虛線是沒有箝位時的尖峰，實線被削平 -->
    <g transform="translate(${C.wave} ${C.up})">${line('M500 62V140H626', '#475569', 1.6)}${line('M504 138C509 76 513 66 518 66C530 66 540 126 606 136', '#c2410c', 1.8, '5 3')}${line('M504 139L511 118H578L606 138', TEAL, 3)}</g>
    ${tx(narrow ? 396 : 634, narrow ? 84 : 122, narrow ? l('< 5 V：\n示例，非保證', '< 5 V:\nexample only') : l('&lt; 5 V：示例，非保證', '&lt; 5 V: example only'), { fill: TEAL, weight: 700, anchor: narrow ? 'end' : 'start' })}

    <!-- 被保護的核心電晶體：薄氧化層是要保護的東西 -->
    ${box('si', C.x, TOP, C.w, 64, 2, 1.4)}${C.wells.map(w => well(...w)).join('')}
    ${box('ox', C.ox, TOP - 6, C.gw, 6)}${box('poly', C.ox + 6, TOP - 50, C.gw - 12, 44, 1)}
    ${line(`M${C.src} ${TOP}V${TOP - 24}H${C.out}V${RAIL}`, '#475569', 2.2)}${dot(['#475569', ''], C.out, RAIL, 4)}
    ${tx(C.x + C.w / 2, TOP + 90, l('內部核心電晶體', 'Core transistor'), { fill: TEAL, weight: 750, anchor: 'middle' })}
    ${tx(C.x + C.w / 2, TOP + 111, l('1.5 nm 氧化層示例', '1.5 nm oxide example'), { fill: BLUE, anchor: 'middle' })}
    ${tx(C.x + C.w / 2, TOP + 132, l('保護須實測驗證', 'Verify protection'), { fill: TEAL, weight: 800, anchor: 'middle' })}`;
}

export function renderReliabilityTestingObject(container, lang = 'zh') {
  const t = TEXTS[lang] || TEXTS.zh;
  const l = (zh, en) => lang === 'en' ? en : zh;
  let activeTab = 'bathtub'; // 'bathtub' | 'burnin' | 'esd'
  let stressTemp = 125;      // 85 ~ 175 °C
  let activationEa = 0.70;   // 0.3 ~ 1.1 eV

  function update() {
    let controlsHtml = '';
    let viewportHtml = '';
    let dashboardHtml = '';
    let footerNote = '';

    if (activeTab === 'bathtub') {
      viewportHtml = drawBathtub(l, lang === 'en' ? 'Bathtub Hazard Rate Curve and Burn-in Truncation' : '可靠度浴缸曲線與預燒篩選示意');

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch22_metric_fit}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-teal);">&lt; 10 FIT</div>
          <div class="eng-obj-metric-note">${l(`1 FIT = 每 10⁹ 元件小時 1 次失效；上方為示例`, `1 FIT = 1 failure per 10⁹ device-hours; value above is illustrative`)}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${l(`定常失效率倒數示例`, `Constant-hazard reciprocal example`)}</div>
          <div class="eng-obj-metric-value">${l(`&gt; 1.0 × 10⁸ 小時`, `&gt; 1.0 × 10⁸ hours`)}</div>
          <div class="eng-obj-metric-note">${l(`由 &lt; 10 FIT 假設換算，非產品壽命或 AEC 要求`, `Derived from the &lt; 10 FIT assumption; not product life or an AEC requirement`)}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${l(`預燒篩選範圍`, `Burn-in screening scope`)}</div>
          <div class="eng-obj-metric-value">${l(`依機制與條件`, `Mechanism-dependent`)}</div>
          <div class="eng-obj-metric-note">${l(`降低早期缺陷風險，不代表所有缺陷都能篩除`, `Reduces early-defect risk; does not screen every defect`)}</div>
        </div>
      `;

      footerNote = t.ch22_bathtub_desc;
    } else if (activeTab === 'burnin') {
      const kB = 8.617333262145e-5;
      const Tuse = 55 + 273.15;
      const Tstress = stressTemp + 273.15;
      const tempAF = Math.exp((activationEa / kB) * (1 / Tuse - 1 / Tstress));
      const voltAF = 1.69;
      const totalAF = Math.max(1, Math.round(tempAF * voltAF));
      const equivDays = Math.round((48 * totalAF) / 24);
      const equivYears = (equivDays / 365).toFixed(equivDays / 365 < 0.1 ? 2 : 1);

      controlsHtml = `
        <div class="eng-obj-slider-panel">
          <div class="eng-obj-slider-item">
            <label for="ch22Temp">${t.physics_slider_temp}</label>
            <input type="range" class="eng-obj-range-input" id="ch22Temp" min="85" max="175" step="5" value="${stressTemp}">
            <span class="eng-obj-slider-val">${stressTemp}°C</span>
          </div>
          <div class="eng-obj-slider-item">
            <label for="ch22Ea">${t.physics_slider_ea}</label>
            <input type="range" class="eng-obj-range-input" id="ch22Ea" min="0.30" max="1.10" step="0.05" value="${activationEa}">
            <span class="eng-obj-slider-val">${activationEa.toFixed(2)} eV</span>
          </div>
          <div style="font-size: 11.5px; color: #92400e; margin-left: auto;">
            ${l(`總 AF`, `Total AF`)} = <strong style="color: #075985; font-size: 13.5px;">${totalAF.toLocaleString()}×</strong>
          </div>
        </div>
      `;

      viewportHtml = drawBurnin(l, lang === 'en' ? 'Burn-in Chamber and Arrhenius Acceleration Formula' : '高溫預燒爐與阿瑞尼士加速模型', { stressTemp, activationEa, totalAF, equivDays, equivYears });

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch22_metric_af}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">${l(`${totalAF.toLocaleString()} 倍`, `${totalAF.toLocaleString()}×`)}</div>
          <div class="eng-obj-metric-note">${l(`溫度 AF × 1.69；1.3² 為未校準電壓假設`, `Thermal AF × 1.69; 1.3² is an uncalibrated voltage assumption`)}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${l(`模型等效時間`, `Modeled equivalent duration`)}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-teal);">${l(`${equivYears} 年`, `${equivYears} years`)}</div>
          <div class="eng-obj-metric-note">${l(`48 小時應力示例；非保證壽命或通用預燒規範`, `48-hour stress example; not guaranteed life or a universal burn-in recipe`)}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${l(`缺陷活化能 Ea`, `Activation energy Ea`)}</div>
          <div class="eng-obj-metric-value">${activationEa.toFixed(2)} eV</div>
          <div class="eng-obj-metric-note">${l(`須按材料與失效機制量測；此滑桿為教學輸入`, `Must be characterized for the material and failure mechanism; illustrative input`)}</div>
        </div>
      `;

      footerNote = t.ch22_burnin_desc;
    } else if (activeTab === 'esd') {
      viewportHtml = drawEsd(l, lang === 'en' ? 'ESD Protection GGNMOS Clamp Circuit' : 'ESD 靜電防護 GGNMOS 箝位保護電路');

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch22_metric_esd_level}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">&gt; 2,000 V (HBM)</div>
          <div class="eng-obj-metric-note">${l(`示例值；實際 HBM 等級須依 JS-001 測試`, `Illustrative value; actual HBM class requires JS-001 testing`)}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${l(`箝位響應時間示例`, `Clamp-response example`)}</div>
          <div class="eng-obj-metric-value">${l(`&lt; 0.5 ns（示例）`, `&lt; 0.5 ns (example)`)}</div>
          <div class="eng-obj-metric-note">${l(`未綁定元件資料；響應取決於結構與寄生效應`, `No device data supplied; response depends on structure and parasitics`)}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${l(`靜態漏電示例`, `Quiescent-leakage example`)}</div>
          <div class="eng-obj-metric-value">&lt; 1.0 nA</div>
          <div class="eng-obj-metric-note">${l(`示例 &lt; 1.0 nA，非實測或通用規格`, `Illustrative &lt; 1.0 nA, not measured or a universal specification`)}</div>
        </div>
      `;

      footerNote = t.ch22_esd_desc;
    }

    renderEngineeringCard(container, `
      <section class="eng-obj-card" aria-labelledby="engObjCh22Title">
        <header class="eng-obj-header">
          <div class="eng-obj-badge-row">
            <span class="eng-obj-badge">${t.badge_prefix} · CH 22</span>
            <span class="eng-obj-status">${t.live_sim}</span>
          </div>
          <h2 class="eng-obj-title" id="engObjCh22Title">${t.ch22_title}</h2>
          <p class="eng-obj-subtitle">${t.ch22_sub}</p>
        </header>

        <div class="eng-obj-controls">
          <div class="eng-obj-tab-group" role="group" aria-label="${l('可靠度主題', 'Reliability topic')}">
            <button type="button" class="eng-obj-tab ${activeTab === 'bathtub' ? 'is-active' : ''}" data-tab="bathtub" aria-pressed="${activeTab === 'bathtub'}">${t.ch22_tab_bathtub}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'burnin' ? 'is-active' : ''}" data-tab="burnin" aria-pressed="${activeTab === 'burnin'}">${t.ch22_tab_burnin}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'esd' ? 'is-active' : ''}" data-tab="esd" aria-pressed="${activeTab === 'esd'}">${t.ch22_tab_esd}</button>
          </div>
        </div>

        ${controlsHtml}

        <div class="eng-obj-viewport">
          ${viewportHtml}
        </div>

        <div class="eng-obj-dashboard">
          ${dashboardHtml}
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Qualification topics (check applicable revision)' : '驗證主題（須查適用版次）'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: var(--semi-teal);">${lang === 'en' ? 'HTOL · TC · HAST · MSL · WLR' : 'HTOL · TC · HAST · MSL · WLR'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'JESD22 HTOL, -65~150°C TC, HAST, J-STD-020 MSL reflow & TDDB/BTI/HCI/EM' : 'JESD22 高溫壽命、-65~150°C 溫循、HAST 溫濕偏壓、J-STD-020 與 TDDB/BTI/HCI/EM'}</div>
          </div>
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Weibull Bathtub & Arrhenius-Peck FIT Law' : 'Weibull 浴缸與 Peck/FIT 卡方律（物理定律）'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #0284c7;">${lang === 'en' ? 'F(t)=1-e^-(t/η)^β · FIT = χ²/(2·N·t·AF)×10⁹' : 'F(t)=1-e^-(t/η)^β · FIT = χ²/(2·N·t·AF)×10⁹'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'FIT bounds need sample exposure, failures, confidence and a validated acceleration model' : 'FIT 上限需要樣本時數、失效數、信賴度與經驗證的加速模型'}</div>
          </div>
                  <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Failure Diagnostics & OCAP' : '現場異常診斷與防呆（異常與 OCAP）'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #d97706;">${lang === 'en' ? 'WLBI/SLT · D₂ NBTI · CDM Rail-Clamp' : '晶圓級預燒／系統測試 · 氘退火抗 NBTI · CDM 電壓箝位防護'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'Screens infant mortality via Burn-in/SLT, D₂ anneal for NBTI & CDM ESD clamps' : '高壓老化與 SLT 攔截早夭期缺陷、重氫退火抗 NBTI 老化與 CDM 高速靜電防護'}</div>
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
        const restoreFocus = btn === btn.ownerDocument.activeElement;
        activeTab = btn.getAttribute('data-tab');
        update();
        if (restoreFocus) container.querySelector(`[data-tab="${activeTab}"]`)?.focus();
      });
    });

    const tempSlider = container.querySelector('#ch22Temp');
    if (tempSlider) {
      bindEngineeringEvent(tempSlider, 'input', (e) => {
        const restoreFocus = e.target === e.target.ownerDocument.activeElement;
        stressTemp = parseInt(e.target.value, 10);
        update();
        if (restoreFocus) container.querySelector('#ch22Temp')?.focus();
      });
    }
    const eaSlider = container.querySelector('#ch22Ea');
    if (eaSlider) {
      bindEngineeringEvent(eaSlider, 'input', (e) => {
        const restoreFocus = e.target === e.target.ownerDocument.activeElement;
        activationEa = parseFloat(e.target.value);
        update();
        if (restoreFocus) container.querySelector('#ch22Ea')?.focus();
      });
    }
  }

  update();
}

/**
 * ══════════════════════════════════════════════════════════════════════════════
 * 21. Ch 00 晶片的一生：從沙子到智慧手機的宏觀時空全景旅程模型 (The Chip's Life)
 * ══════════════════════════════════════════════════════════════════════════════
 */
export { renderReliabilityTestingObject as render };
