import { renderEngineeringCard, bindEngineeringEvent, registerEngineeringCleanup, disposeEngineeringObject } from '../engineering-object-controls.js';
import { esc, svgTextLines, TEXTS } from './shared.js';
import { box, shape, dot, oval, line, go } from '../pictorials/scenes.js';

// 圖內文字：800 寬的圖一律 13 以上；顏色直接用淺色圖面的文字色
const INK = '#0f172a', SLATE = '#334155', TEAL = '#0f766e', WARM = '#9a3412', BLUE = '#075985';
const tx = (x, y, text, { fill = SLATE, size = 13, weight = 400, anchor = 'start', more = '' } = {}) => `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${fill}" font-size="${size}" font-weight="${weight}"${more}>${text}</text>`;
// 分頁各用自己的 svg id：換分頁時整張圖換新，不沿用上一張圖的節點與它們的點擊動作
const svgOpen = (id, h, label) => `<svg id="${id}" viewBox="0 0 800 ${h}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}">${box(['#ffffff', '#cbd5e1'], 8, 8, 784, h - 16, 8)}`;
// 圖內按鈕：on 給顏色就是實心（選取中或主要動作），否則白底
const button = (x, w, attrs, name, text, on) => `<rect x="${x}" y="20" width="${w}" height="28" rx="4" ${attrs} role="button" tabindex="0" aria-label="${esc(name)}" fill="${on || '#ffffff'}" stroke="${on || '#64748b'}" stroke-width="1.5" style="cursor: pointer;"/>`
  + tx(x + w / 2, 39, text, { fill: on ? '#ffffff' : SLATE, weight: 700, anchor: 'middle', more: ` pointer-events="none"${on ? ' data-ink="light"' : ''}` });

// Row Hammer：三條字元線各接六個儲存格（一個電晶體加一個電容）。中間那列反覆開關，上下兩列的電容慢慢漏掉電荷，
// 掉到門檻線就讀成 0；攻擊列自己每次開啟都會重新寫滿，所以電荷不減
function drawRowhammer(L, label, { activations, charge, isFlipped }) {
  const X = 222, PITCH = 56, CUP = 46, HOT = '#c2410c', ink = isFlipped ? '#991b1b' : TEAL;
  const cols = [0, 1, 2, 3, 4, 5].map(i => X + i * PITCH), active = activations > 0;
  const row = (y, attack) => {
    const wl = attack ? HOT : '#475569', high = CUP * (attack ? 100 : charge) / 100, top = y + 24, bottom = top + CUP;
    return line(`M${X - 18} ${y}H550`, wl, attack ? 6 : 4) + cols.map(x =>
      line(`M${x + 14} ${y}V${y + 8}M${x + 6} ${y + 8}H${x + 22}`, wl, 2.4) // 閘極接字元線
      + line(`M${x - 8} ${y + 14}H${x + 34}V${top + 5}`, '#475569', 2) + line(`M${x + 6} ${y + 14}H${x + 22}`, '#475569', 4) + dot(['#475569', ''], x - 8, y + 14, 3.2)
      + (high ? box([!attack && isFlipped ? '#fdba74' : '#5eead4', ''], x + 20, bottom - high, 28, high) : '')
      + line(`M${x + 20} ${top}V${bottom}H${x + 48}V${top}`, BLUE, 2.4)
      + (attack ? '' : line(`M${x + 15} ${top + CUP / 2}H${x + 53}`, '#b91c1c', 1.8, '4 2.5'))
      + (!attack && active && charge ? go(x + 34, bottom + 3, x + 34, bottom + 17, HOT, 1.8) : '')).join('');
  };
  // 擾動：從攻擊列往上下兩列
  const disturb = (y, s) => cols.map(x => line(`M${x + 3} ${y}q4 ${s * 4} 0 ${s * 8}q-4 ${s * 4} 0 ${s * 8}`, '#6d28d9', 1.8) + `<path d="M${x + 3} ${y + s * 25}l-4.5 ${-s * 9}h9z" fill="#6d28d9"/>`).join('');
  const victim = (y, name) => tx(24, y + 5, name, { fill: isFlipped ? '#991b1b' : BLUE, weight: 750 })
    + tx(24, y + 29, `${L('電荷', 'Charge')}: ${charge}%`, { fill: isFlipped ? '#991b1b' : SLATE, weight: 700 })
    + tx(24, y + 53, isFlipped ? L('位元 0（翻轉）', 'Bit 0 (flipped)') : L('位元 1', 'Bit 1'), { fill: ink, weight: 800 });
  const note = (y, text) => tx(576, y, svgTextLines(text, 576, y).replaceAll('x="576" y="' + (y + 17), 'x="586" y="' + (y + 17))); // 第二行縮排，對齊項目符號後的字
  const says = (y, text) => tx(676, y, svgTextLines(text, 676, y, 16), { anchor: 'middle' });
  return svgOpen('ch24Rowhammer', 424, label) + `
    ${button(100, 190, 'id="rowHammerAttackBtn"', L('激發攻擊列 25000 次', 'Activate aggressor 25,000 times'), L('激發攻擊列 (+25,000次)', 'Activate row (+25,000)'), '#b91c1c')}
    ${button(310, 180, 'id="rowHammerTrrBtn"', L('刷新並重設教學示例', 'Refresh and reset the teaching example'), L('刷新／重設示例 ↺', 'Refresh / reset demo ↺'), '#0f766e')}
    ${button(510, 160, 'id="rowHammerResetBtn"', L('重設教學計數器', 'Reset the teaching counter'), L('重置計數器', 'Reset counter'))}

    <!-- 位元線直向貫穿三列 -->
    ${cols.map(x => line(`M${x - 8} 68V400`, '#cbd5e1', 2.4)).join('')}
    ${row(86, false)}${row(200, true)}${row(314, false)}
    ${active ? disturb(192, -1) + disturb(277, 1) : ''}

    ${victim(86, L('受害列 N−1 儲存電容', 'Victim row N−1 capacitors'))}
    ${victim(314, L('受害列 N+1 儲存電容', 'Victim row N+1 capacitors'))}
    ${tx(24, 194, L('攻擊列 N 字元線', 'Aggressor row N'), { fill: WARM, weight: 800 })}
    ${tx(24, 216, `${L('累計激發', 'Activations')}: <tspan fill="${WARM}" font-weight="800">${activations.toLocaleString()}</tspan>`)}
    <path d="M24 248h12v-18h16v18h16v-18h16v18h16v-18h16v18h16v-18h16v18h12" fill="none" stroke="${HOT}" stroke-width="2.4" stroke-linejoin="round"/>
    ${tx(24, 270, L('示例 V_WL: 1.2V ↔ 0V', 'Example V_WL: 1.2V ↔ 0V'), { fill: WARM })}

    <!-- 右側說明 -->
    ${line('M562 66V402', '#cbd5e1', 1.2)}
    ${tx(676, 80, L('RowHammer 示意', 'RowHammer illustration'), { fill: BLUE, weight: 750, anchor: 'middle' })}
    ${note(106, L('• 幾何：示意，非按比例', '• Geometry: not to scale'))}
    ${note(132, L('• 機制：反覆激發擾動\n鄰近儲存格', '• Repeated activation\ndisturbs nearby cells'))}
    ${note(175, L('• 此模型於 100,000 次\n激發翻轉', '• Demo flips at 100,000\nactivations'))}
    ${note(218, L('• 風險：資料損毀與\n安全漏洞', '• Risk: corruption and\nsecurity flaws'))}
    ${line('M578 262H608', '#b91c1c', 1.8, '4 2.5')}${tx(616, 266.5, L('示例門檻', 'Demo threshold'), { fill: '#991b1b' })}
    ${box([isFlipped ? '#fef2f2' : '#f0fdfa', isFlipped ? '#b91c1c' : '#0f766e'], 572, 286, 208, 114, 4, 1.6)}
    ${tx(676, 311, isFlipped ? L('位元翻轉（示例）', 'Bit flip (demo)') : L('尚未達示例門檻', 'Below demo threshold'), { fill: ink, weight: 800, anchor: 'middle' })}
    ${says(334, isFlipped ? L('示例中鄰近列資料已改變', 'Nearby data changed\nin this demo') : L('電荷比例為示意，非實測', 'Charge scale is\nillustrative'))}
    ${says(L(362, 371), isFlipped ? L('刷新不能恢復已遺失資料', 'Refresh cannot recover\nlost data') : L('TRR 防護能力依實作而異', 'TRR effectiveness varies\nby design'))}
  </svg>`;
}

// PVT：上面是一批晶片依速度排開的分布，下面是同一條關鍵路徑在一個時脈週期裡跑多久。
// 橫軸位置與路徑長度都照面板上的速度比例算（SS −25%、FF +28%）
const CORNERS = { SS: { dv: -0.25, color: '#c2410c', pale: '#ffedd5' }, TT: { dv: 0, color: '#0f766e', pale: '#ccfbf1' }, FF: { dv: 0.28, color: '#075985', pale: '#e0f2fe' } };
function drawPvt(L, label, corner, cur) {
  const MID = 278, BASE = 236, x = dv => MID + dv * 500, bell = v => 126 * Math.exp(-(((v - MID) / 70) ** 2) / 2);
  const zone = v => (v < x(-0.125) ? 'SS' : v > x(0.14) ? 'FF' : 'TT');
  const names = { SS: L('慢速', 'slow'), TT: L('典型', 'typical'), FF: L('快速', 'fast') };
  const dies = Array.from({ length: 37 }, (_, i) => { const v = MID + (i - 18) * 12, z = CORNERS[zone(v)], on = zone(v) === corner; return Array.from({ length: Math.round(bell(v) / 12) }, (_, k) => box([on ? z.color : z.pale, on ? '#ffffff' : z.color], v - 5, BASE - 12 * (k + 1), 10, 10, 1, 0.8)).join(''); }).join('');
  const curve = Array.from({ length: 81 }, (_, i) => { const v = MID - 220 + i * 5.5; return `${i ? 'L' : 'M'}${v.toFixed(1)} ${(BASE - bell(v) - 4).toFixed(1)}`; }).join('');
  const me = CORNERS[corner], mx = x(me.dv), my = BASE - bell(mx) - 4;
  // 時脈週期定為典型延遲的 1.4 倍：慢角幾乎頂到下一個時脈邊緣
  const T0 = 160, TT = 236, PERIOD = TT * 1.4, T1 = T0 + PERIOD, delay = TT / (1 + me.dv);
  const gate = gx => shape(['#ffffff', me.color], `M${gx - 9} 334V354L${gx + 7} 344Z`, 1.6) + dot(['#ffffff', me.color], gx + 10, 344, 2.6, 1.4);
  const row = (y, name, value, fill) => tx(552, y, name) + tx(648, y, value, { fill, weight: 700 });
  return svgOpen('ch24Pvt', 404, label) + `
    ${Object.keys(CORNERS).map((c, i) => `<g class="pvt-btn" data-corner="${c}" role="button" tabindex="0" aria-pressed="${corner === c}" aria-label="${esc(`${c} ${L('製程角示例', 'corner example')}`)}" style="cursor: pointer;">${box(corner === c ? [CORNERS[c].color, CORNERS[c].color] : ['#ffffff', '#64748b'], 100 + i * 210, 20, 180, 28, 4, 1.5)}${tx(190 + i * 210, 39, `${c} ${L('製程角', 'Corner')} (${names[c]})`, { fill: corner === c ? '#ffffff' : SLATE, weight: 700, anchor: 'middle', more: corner === c ? ' data-ink="light"' : '' })}</g>`).join('')}
    ${tx(24, 78, `${L('教學情境', 'Teaching scenario')}: ${cur.name}`, { fill: BLUE, weight: 750 })}

    <!-- 晶片依速度疊成鐘形；選取的製程角塗實 -->
    ${dies}
    ${line(curve, '#334155', 2)}
    ${line(`M40 112V${BASE}H512`, '#475569', 2)}<path d="M40 104l-5 10h10zM522 ${BASE}l-10 -5v10z" fill="#475569"/>
    ${tx(50, 114, L('晶片數量', 'Number of chips'))}
    ${tx(524, 256, L('速度', 'Speed'), { anchor: 'end' })}
    ${dot(['#ffffff', me.color], mx, my, 7, 3)}
    ${tx(x(-0.25) - 6, 256, L('SS（慢製程角）', 'SS (slow corner)'), { fill: WARM, weight: 700, anchor: 'middle' })}
    ${tx(MID, 256, L('TT（典型製程角）', 'TT (typical corner)'), { fill: TEAL, weight: 700, anchor: 'middle' })}
    ${tx(x(0.28), 256, L('FF（快製程角）', 'FF (fast corner)'), { fill: BLUE, weight: 700, anchor: 'middle' })}
    ${line('M24 272H524', '#cbd5e1', 1.2)}

    <!-- 同一條路徑、同樣五個邏輯閘：越慢拉得越長，越接近下一個時脈邊緣 -->
    ${tx(24, 306, L('時脈週期', 'Clock period'))}
    ${line(`M${T0 - 20} 312H${T0}V288H${T0 + PERIOD / 2}V312H${T1}V288H${T1 + 28}`, '#334155', 2)}
    ${line(`M${T0} 316V384M${T1} 316V384`, '#64748b', 1.4, '4 3')}
    ${tx(24, 348, L('關鍵路徑', 'Critical path'))}
    ${box([me.pale, me.color], T0, 328, delay, 32, 2, 1.6)}
    ${line(`M${T0 + 4} 344H${T0 + delay - 4}`, me.color, 1.6)}${[0, 1, 2, 3, 4].map(i => gate(T0 + delay * (i + 0.5) / 5)).join('')}
    ${line(`M${T0 + delay} 374H${T1}M${T0 + delay} 369v10`, me.color, 2)}

    <!-- 右側數值 -->
    ${box(['#ffffff', '#cbd5e1'], 540, 62, 244, 322, 5, 1.4)}
    ${tx(662, 88, L('PVT 教學情境', 'PVT teaching scenarios'), { fill: BLUE, weight: 750, anchor: 'middle' })}
    ${line('M552 100H772', '#cbd5e1', 1.2)}
    ${row(130, L('示例結溫 Tj：', 'Example Tj:'), cur.temp, INK)}
    ${row(162, L('示例 Vcore：', 'Example Vcore:'), cur.volt, INK)}
    ${row(194, L('示例速度：', 'Example speed:'), cur.speed, corner === 'SS' ? WARM : corner === 'TT' ? TEAL : BLUE)}
    ${row(226, L('可能時序風險：', 'Potential risk:'), cur.risk, WARM)}
    ${box(['#f1f5f9', '#cbd5e1'], 550, 262, 224, 96, 4, 1.2)}
    ${tx(662, 298, L('DVFS 調校方向（需驗證）：', 'DVFS options (validate first):'), { fill: BLUE, weight: 750, anchor: 'middle' })}
    ${tx(662, 326, corner === 'SS' ? L('僅在核准範圍內調壓或降頻', 'Use approved voltage / frequency') : corner === 'TT' ? L('使用經驗證的 P-State', 'Use validated P-states') : L('驗證降低電壓後的時序', 'Validate timing at lower voltage'), { anchor: 'middle' })}
  </svg>`;
}

// IR Drop：上面是供電剖面——電流從左邊的凸塊進來，沿金屬線一路分給六個電晶體區塊，越遠的壓降越多；
// 下面是最遠那一區看到的電壓與電流。這裡只畫電阻項：電流維持多久，電壓就低多久
function drawIrdrop(L, label, isBurst) {
  const amps = isBurst ? 85 : 12, mv = amps * 1.4, N = 6; // I × R = 85 A × 1.4 mΩ ≈ 119 mV
  const cellX = i => 128 + i * 72, ink = isBurst ? '#991b1b' : TEAL, color = isBurst ? '#b91c1c' : '#0f766e';
  // 每段金屬流過的電流越往右越少，壓降逐段累加；最遠一區等於全部壓降
  const drop = i => Array.from({ length: i + 1 }, (_, k) => N - k).reduce((a, b) => a + b, 0) / (N * (N + 1) / 2);
  const shade = i => { const k = drop(i) * mv / 119; return `rgb(${[[252, 226], [228, 112], [206, 58]].map(([a, b]) => Math.round(a + (b - a) * k)).join()})`; };
  // 電流粗細照安培數
  const wide = f => (amps / 85) * 9 * f + 1;
  const flow = (x1, y1, x2, y2, w) => { const h = w + 5, [dx, dy] = [Math.sign(x2 - x1), Math.sign(y2 - y1)]; return line(`M${x1} ${y1}L${x2 - dx * h} ${y2 - dy * h}`, '#075985', w) + `<path d="M${x2} ${y2}L${x2 - dx * h - dy * h * 0.75} ${y2 - dy * h - dx * h * 0.75}L${x2 - dx * h + dy * h * 0.75} ${y2 - dy * h + dx * h * 0.75}Z" fill="#075985"/>`; };
  const V0 = 262, vy = m => V0 + m * 0.55, IB = 402, iy = a => IB - a * 0.44, STEP = 196;
  const row = (y, name, value, fill) => tx(552, y, name) + tx(772, y, value, { fill, weight: 700, anchor: 'end' });
  const tab = (x, burst, name, text) => button(x, 170, `class="burst-btn" data-burst="${burst}" aria-pressed="${isBurst === burst}"`, name, text, isBurst === burst ? color : '');
  return svgOpen('ch24Irdrop', 424, label) + `
    ${tab(220, false, L('閒置負載示例', 'Idle-load example'), L('穩定閒置負載', 'Idle example'))}
    ${tab(410, true, L('突發負載示例', 'Burst-load example'), L('突發負載', 'Burst example'))}
    ${tx(24, 74, L('PDN 電阻壓降示意：ΔV = I_core × R_metal', 'PDN resistive-drop illustration: ΔV = I_core × R_metal'), { fill: BLUE, weight: 750 })}

    <!-- 供電剖面：封裝板、凸塊、晶片金屬線、導通孔、電晶體 -->
    ${box('board', 60, 86, 464, 14, 1)}${box('cu', 60, 95, 464, 5)}
    ${tx(24, 98, 'Vdd', { fill: INK, weight: 700 })}
    ${[78, 104].map(x => oval('al', x, 112, 11, 12)).join('')}
    ${tx(330, 117, 'R_metal', { fill: WARM, weight: 700, anchor: 'middle' })}
    ${box('ox', 60, 124, 464, 62)}
    ${[0, 1, 2, 3, 4, 5].map(i => box([shade(i), '#c2410c'], i ? cellX(i - 1) + 8 : 60, 124, i ? 72 : cellX(0) - 52, 18, 0, 1)).join('')}${box([shade(5), '#c2410c'], cellX(5) + 8, 124, 524 - cellX(5) - 8, 18, 0, 1)}
    ${[0, 1, 2, 3, 4, 5].map(i => box([shade(i), '#c2410c'], cellX(i) - 9, 142, 18, 34, 0, 1) + box('poly', cellX(i) - 28, 178, 12, 8, 0, 1) + box('poly', cellX(i) + 16, 178, 12, 8, 0, 1)).join('')}
    ${box('si', 60, 186, 464, 26, 0, 1.4)}
    ${[0, 1, 2, 3, 4, 5].map(i => box('dopN', cellX(i) - 14, 186, 28, 9, 2, 1) + box('dopN', cellX(i) - 42, 186, 13, 9, 2, 1) + (i < 5 ? box('dopN', cellX(i) + 29, 186, 13, 9, 2, 1) : '') + box([shade(i), '#c2410c'], cellX(i) - 9, 170, 18, 16, 0, 1)).join('')}
    ${[0, 1, 2, 3, 4, 5].map(i => flow(i ? cellX(i - 1) + 8 : 78, 133, cellX(i) - 6, 133, wide((N - i) / N)) + flow(cellX(i), 144, cellX(i), 184, wide(1 / N))).join('')}
    <!-- 量測點：最遠的一區 -->
    <circle cx="${cellX(5)}" cy="186" r="19" fill="none" stroke="${color}" stroke-width="2" stroke-dasharray="4 2.5"/>
    ${line(`M${cellX(5)} 206V${vy(mv) - 6}`, color, 1.4, '3 3')}

    <!-- 電壓與電流：同一條時間軸 -->
    ${line(`M44 236V${IB}H524`, '#475569', 1.6)}${line('M44 346H524', '#e2e8f0', 1.2)}
    ${line(`M44 ${V0}H524`, '#64748b', 1.4, '5 4')}
    ${tx(52, 254, L('示例基準 Vdd = 0.75V', 'Example baseline Vdd = 0.75V'))}
    ${isBurst
      ? line(`M44 ${vy(16.8)}H${STEP}L${STEP + 12} ${vy(120)}H524`, '#b91c1c', 3.2)
        + line(`M232 ${V0}V${vy(120)}M227 ${V0}h10M227 ${vy(120)}h10`, WARM, 1.6)
        + tx(242, 281, svgTextLines(L('示例下陷：\n−120 mV', 'Example sag:\n−120 mV'), 242, 281, 16), { fill: '#991b1b', weight: 800 })
        + tx(478, 319, L('示例瞬態電壓 0.63V', 'Example transient voltage: 0.63V'), { fill: '#991b1b', weight: 700, anchor: 'end' })
        + line(`M44 ${iy(12)}H${STEP}L${STEP + 4} ${iy(85)}H524`, '#075985', 2.6)
      : line(`M44 ${vy(16.8)}H524`, '#0f766e', 3.2)
        + tx(284, 300, L('穩定基準示意，非零電阻壓降', 'Stable baseline; not zero resistive drop'), { fill: TEAL, weight: 700, anchor: 'middle' })
        + line(`M44 ${iy(12)}H524`, '#075985', 2.6)}
    ${tx(52, 386, 'I_core', { fill: BLUE, weight: 700 })}

    <!-- 右側數值 -->
    ${box(['#ffffff', '#cbd5e1'], 540, 62, 244, 342, 5, 1.4)}
    ${tx(662, 88, L('時序影響示例', 'Illustrative timing impact'), { fill: BLUE, weight: 750, anchor: 'middle' })}
    ${line('M552 100H772', '#cbd5e1', 1.2)}
    ${row(130, L('示例電流：', 'Example current:'), isBurst ? L('85 A（突發）', '85 A (burst)') : L('12 A（閒置）', '12 A (idle)'), ink)}
    ${row(162, L('示例電阻：', 'Example resistance:'), '~ 1.4 mΩ', INK)}
    ${row(194, L('示例延遲：', 'Example delay:'), isBurst ? '310 ps (+55%)' : L('200 ps（基準）', '200 ps (baseline)'), ink)}
    <!-- 延遲長度：200 ps 與 310 ps 同一比例 -->
    ${box(['#99f6e4', '#0f766e'], 552, 208, 140, 18, 1, 1.4)}${isBurst ? box(['#fecaca', '#b91c1c'], 692, 208, 77, 18, 1, 1.4) : ''}
    ${box([isBurst ? '#fef2f2' : '#f0fdfa', color], 550, 262, 224, 112, 4, 1.6)}
    ${tx(662, 292, isBurst ? L('可能時序違規', 'Possible violation') : L('示例基準時序', 'Example baseline timing'), { fill: ink, weight: 800, anchor: 'middle' })}
    ${tx(662, 316, svgTextLines(isBurst ? L('結果依路徑與防護而異', 'Outcome depends on\npath / protection') : L('仍須驗證建立時間裕量', 'Validate setup margin'), 662, 316, 16), { anchor: 'middle' })}
    ${tx(662, L(343, 356), isBurst ? L('選項：評估去耦與負載斜率', 'Assess decoupling / load ramp') : '12 A × 1.4 mΩ ≈ 16.8 mV', { anchor: 'middle' })}
  </svg>`;
}

export function renderSoftwareHardwareTruthObject(container, lang = 'zh') {
  const t = TEXTS[lang] || TEXTS.zh;
  const L = (zh, en) => lang === 'en' ? en : zh;
  let activeTab = 'rowhammer'; // 'rowhammer' | 'pvt' | 'irdrop'
  let hammerActivations = 0; // 累計讀取次數
  let pvtCorner = 'TT'; // 'TT' | 'SS' | 'FF'
  let isBurst = false; // 是否處於突發高負載

  function update() {
    let viewportHtml = '';
    let dashboardHtml = '';
    let footerNote = '';

    if (activeTab === 'rowhammer') {
      const isFlipped = hammerActivations >= 100000;
      // 不必漏光才出錯：降到一半（感測的判讀中點）就讀成另一個值，所以 100,000 次時剩 50%
      const chargeLevel = Math.max(0, 100 - Math.floor(hammerActivations / 2000));

      viewportHtml = drawRowhammer(L, L('DRAM Row Hammer 電容電荷擾動漏電機制', 'DRAM Row Hammer Capacitor Leakage Mechanism'), { activations: hammerActivations, charge: chargeLevel, isFlipped });

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch24_metric_rowhammer_t}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">${L("100,000 次（本教學模型）", "100,000 activations (this model)")}</div>
          <div class="eng-obj-metric-note">${L("固定教學門檻，非實測規格；真實門檻依晶片、資料型態與時序而異。", "Fixed teaching threshold, not a measured specification; real thresholds depend on the chip, data pattern, and timing.")}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${L("硬體防禦對策", "Hardware mitigation")}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-teal);">${L("TRR 目標列刷新", "Target Row Refresh (TRR)")}</div>
          <div class="eng-obj-metric-note">${L("翻轉前刷新可降低風險；刷新不能恢復已遺失資料。此按鈕會重設示例。", "Refreshing before a flip can reduce risk; refresh cannot restore lost data. This button resets the demo.")}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${L("伺服器保護機制", "Server protection")}</div>
          <div class="eng-obj-metric-value">${L("ECC 錯誤檢查與更正", "Error-correcting codes (ECC)")}</div>
          <div class="eng-obj-metric-note">${L("SEC-DED 可更正每碼字一位元、偵測兩位元錯誤；不是所有 RowHammer 的保證防護。", "SEC-DED corrects one bit and detects two bits per codeword; it does not guarantee protection from every RowHammer pattern.")}</div>
        </div>
      `;

      footerNote = t.ch24_rowhammer_desc;
    } else if (activeTab === 'pvt') {
      const pvtData = {
        SS: { name: L("SS 慢角（搭配高溫低壓示例）", "SS slow corner (hot / low-V example)"), temp: '105 °C', volt: '0.675 V (-10%)', speed: L("−25% 速度（示例）", "−25% (example)"), risk: L("Setup 建立時間風險", "Setup risk") },
        TT: { name: L("TT 典型角（示例條件）", "TT typical corner (example conditions)"), temp: '25 °C', volt: L("0.750 V（標稱）", "0.750 V (nominal)"), speed: L("基準速度 (100%)", "Baseline (100%)"), risk: L("需驗證裕量", "Check margin") },
        FF: { name: L("FF 快角（搭配低溫高壓示例）", "FF fast corner (cold / high-V example)"), temp: '-20 °C', volt: '0.825 V (+10%)', speed: L("+28% 速度（示例）", "+28% (example)"), risk: L("Hold 保持時間風險", "Hold risk") }
      };

      viewportHtml = drawPvt(L, L('PVT 製程角與 DVFS 動態調壓調頻模型', 'PVT Process Corners and DVFS Model'), pvtCorner, pvtData[pvtCorner]);

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch24_metric_pvt_spread}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">± 25% ~ 30%</div>
          <div class="eng-obj-metric-note">${L("教學離散度示例，非此晶圓量測；P、V、T 為獨立的驗證維度。", "Illustrative spread, not wafer measurements; process, voltage, and temperature are independent validation dimensions.")}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${L("晶片分箱機制（Binning）", "Chip binning")}</div>
          <div class="eng-obj-metric-value">${L("速度分級", "Speed Binned")}</div>
          <div class="eng-obj-metric-note">${L("依量測的時序、功耗與產品規格分級；慢角不必然更省電。", "Bin against measured timing, power, and product specifications; slow corners are not necessarily lower-power.")}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${L("eFuse 校準資料", "eFuse calibration data")}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-teal);">${L("依產品實作", "Product-dependent")}</div>
          <div class="eng-obj-metric-note">${L("部分產品讓韌體讀取逐晶粒校準值；需依資料表與驗證流程。", "Some products expose per-die calibration to firmware; follow the datasheet and validation process.")}</div>
        </div>
      `;

      footerNote = t.ch24_pvt_desc;
    } else {
      // irdrop 模式
      viewportHtml = drawIrdrop(L, L('PDN 動態壓降（IR Drop）與時脈抖動模型', 'IR Drop Dynamic Voltage Drop and Clock Jitter'), isBurst);

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch24_metric_irdrop_v}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">&gt; 100 mV</div>
          <div class="eng-obj-metric-note">${L("未校準情境；波形為示意，非由電路瞬態模型求解。", "Uncalibrated scenario; the waveform is illustrative, not solved by a transient circuit model.")}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${L("延遲變化示例", "Example delay change")}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-teal);">+ 30% ~ 55%</div>
          <div class="eng-obj-metric-note">${L("欠壓可增加延遲；此比例為教學假設，需製程與路徑量測。", "Undervoltage can increase delay; these percentages are teaching assumptions requiring process and path characterization.")}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${L("硬體選項：背面供電 (BSPDN)", "Hardware option: backside power")}</div>
          <div class="eng-obj-metric-value">${L("−40%（假設示例）", "−40% (assumed example)")}</div>
          <div class="eng-obj-metric-note">${L("改善取決於佈局與供電網路；40% 非通用效益或產品保證。", "Improvement depends on layout and the power network; 40% is not a universal benefit or product guarantee.")}</div>
        </div>
      `;

      footerNote = t.ch24_irdrop_desc;
    }

    renderEngineeringCard(container, `
      <section class="eng-obj-card" aria-labelledby="engObjCh24Title">
        <header class="eng-obj-header">
          <div class="eng-obj-badge-row">
            <span class="eng-obj-badge">${t.badge_prefix} · CH 24</span>
            <span class="eng-obj-status">${t.live_sim}</span>
          </div>
          <h2 class="eng-obj-title" id="engObjCh24Title">${t.ch24_title}</h2>
          <p class="eng-obj-subtitle">${t.ch24_sub}</p>
        </header>

        <div class="eng-obj-controls">
          <div class="eng-obj-tab-group" role="group" aria-label="${lang === 'en' ? 'Engineering views' : '工程圖視圖'}">
            <button type="button" class="eng-obj-tab ${activeTab === 'rowhammer' ? 'is-active' : ''}" data-tab="rowhammer" aria-pressed="${activeTab === 'rowhammer'}">${t.ch24_tab_rowhammer}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'pvt' ? 'is-active' : ''}" data-tab="pvt" aria-pressed="${activeTab === 'pvt'}">${t.ch24_tab_pvt}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'irdrop' ? 'is-active' : ''}" data-tab="irdrop" aria-pressed="${activeTab === 'irdrop'}">${t.ch24_tab_irdrop}</button>
          </div>
        </div>

        <div class="eng-obj-viewport">
          ${viewportHtml}
        </div>

        <div class="eng-obj-dashboard">
          ${dashboardHtml}
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Hardware–Firmware Design Topics' : '硬體與韌體協同設計主題'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: var(--semi-teal);">${lang === 'en' ? 'TRR/PRAC · ECC · FTL · AVS · 3D NUMA' : 'TRR/PRAC · ECC · FTL · AVS · 3D NUMA'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'Temp refresh & PRAC, On-Die ECC/Chipkill, NAND FTL/LDPC, AVS/droop & 3D NUMA' : 'DRAM 溫控刷新與 PRAC、On-Die ECC/Chipkill、NAND FTL/LDPC、AVS/壓降與 3D 排程'}</div>
          </div>
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Droop, Dynamic Power & Hamming Bound' : '壓降、動態功耗與 Hamming 界限'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #0284c7;">${lang === 'en' ? 'ΔV = I·R + L·di/dt · P_dyn ∝ V²f · 2^r ≥ k+r+1' : 'ΔV = I·R + L·di/dt · P_dyn ∝ V²f · 2^r ≥ k+r+1'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'PDN design, power management and ECC reduce risk; limits depend on the product and fault pattern.' : 'PDN 設計、電源管理與 ECC 降低風險；限制依產品與錯誤型態而異。'}</div>
          </div>
                  <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Failure Diagnostics & OCAP' : '現場異常診斷與防呆（異常與 OCAP）'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #d97706;">${lang === 'en' ? 'Droop Stretch · SDC/PRAC · Read-Scrub' : '壓降時脈伸展 · 靜默損毀／PRAC · 讀取巡檢刷新'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'Characterize droop, silent corruption and read disturb; validate each mitigation against its fault model.' : '量測壓降、靜默損毀與讀取擾動，並依各失效模型驗證對策。'}</div>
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

    const bindAction = (selector, action) => {
      container.querySelectorAll(selector).forEach(btn => {
        const activate = () => {
          const restoreFocus = btn === btn.ownerDocument.activeElement;
          const focusSelector = btn.id ? `#${btn.id}` : btn.dataset.corner
            ? `[data-corner="${btn.dataset.corner}"]` : `[data-burst="${btn.dataset.burst}"]`;
          action(btn);
          update();
          if (restoreFocus) container.querySelector(focusSelector)?.focus();
        };
        bindEngineeringEvent(btn, 'click', activate);
        bindEngineeringEvent(btn, 'keydown', event => {
          if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); activate(); }
        });
      });
    };
    bindAction('#rowHammerAttackBtn', () => { hammerActivations += 25000; });
    bindAction('#rowHammerTrrBtn, #rowHammerResetBtn', () => { hammerActivations = 0; });
    bindAction('.pvt-btn', btn => { pvtCorner = btn.getAttribute('data-corner'); });
    bindAction('.burst-btn', btn => { isBurst = btn.getAttribute('data-burst') === 'true'; });
  }

  update();
}

/**
 * ══════════════════════════════════════════════════════════════════════════════
 * 26. App-Glossary 附錄 A：半導體全域術語拓撲星系與領域雷達圖模型
 * ══════════════════════════════════════════════════════════════════════════════
 */
export { renderSoftwareHardwareTruthObject as render };
