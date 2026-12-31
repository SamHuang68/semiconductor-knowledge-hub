import { renderEngineeringCard, bindEngineeringEvent, registerEngineeringCleanup, disposeEngineeringObject } from '../engineering-object-controls.js';
import { esc, TEXTS } from './shared.js';
import { box, shape, dot, line, go, foup, machine } from '../pictorials/scenes.js';

// 圖內文字：800 寬的圖一律 13 以上；顏色直接用淺色圖面的文字色
const INK = '#0f172a', SLATE = '#334155', TEAL = '#0f766e', WARM = '#9a3412', BLUE = '#075985';
const tx = (x, y, text, { fill = SLATE, size = 13, weight = 400, anchor = 'start', more = '' } = {}) => `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${fill}" font-size="${size}" font-weight="${weight}"${more}>${text}</text>`;
// 分頁各用自己的 svg id：換分頁時整張圖換新，不沿用上一張圖的節點與它們的點擊動作
// draw(narrow)：同一套畫法畫兩次，桌機 800 寬、手機直排 400 寬（只改位置，phone 是窄版高度）
const svgOpen = (id, h, label, phone) => `<svg id="${id}" viewBox="0 0 800 ${h}" data-phone="0 0 400 ${phone}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}">${box(['#ffffff', '#cbd5e1'], 8, 8, 784, h - 16, 8)}`;
const both = draw => `<g class="wide-only">${draw(false)}</g><g class="phone-only">${draw(true)}</g></svg>`;
// 掛鎖：鎖身左上角在 (x, y)，寬 20
const lock = (x, y, closed, color) => line(closed ? `M${x + 4} ${y}v-6a6 6 0 0 1 12 0v6` : `M${x + 4} ${y}v-9a6 6 0 0 1 12 0`, color, 2.6) + box([color, ''], x, y, 20, 15, 2) + dot(['#ffffff', ''], x + 10, y + 7, 2.4);

const QTIME = {
  safe: { left: 222, nm: 0.2, color: TEAL },
  warning: { left: 18, nm: 0.6, color: '#b45309' },
  expired: { left: 0, nm: 1.5, color: '#b91c1c' }
};
// Q-Time：左邊是倒數圓環與晶圓盒走到哪裡，右邊是同一時間表面長出多厚的氧化層
function drawQtime(L, label, state) {
  const q = QTIME[state], ink = state === 'safe' ? TEAL : state === 'warning' ? '#92400e' : '#991b1b';
  const timeRemaining = state === 'safe' ? '3h 42m' : state === 'warning' ? '0h 18m' : L('逾時 12m', '12m overdue');
  // 窄版：圓環在中間，清洗槽與爐管站在兩側，晶圓盒從圓環下面走過；下面才是放大的矽表面
  return svgOpen('ch23Qtime', 392, label, 620) + both(narrow => {
  const BY = narrow ? 6 : 22, BW = narrow ? 126 : 180, BH = narrow ? 36 : 28;
  const button = (x, key, name, text) => {
    const on = state === key;
    return `<rect x="${x}" y="${BY}" width="${BW}" height="${BH}" rx="4" class="qtime-btn" data-q="${key}" role="button" tabindex="0" aria-pressed="${on}" aria-label="${esc(name)}" fill="${on ? QTIME[key].color : '#ffffff'}" stroke="${on ? QTIME[key].color : '#64748b'}" stroke-width="1.5" style="cursor: pointer;"/>`
      + tx(x + BW / 2, BY + BH / 2 + 5, text, { fill: on ? '#ffffff' : SLATE, weight: 700, anchor: 'middle', more: on ? ' pointer-events="none" data-ink="light"' : ' pointer-events="none"' });
  };
  // 圓環長度＝剩餘時間佔 4 h 示例的比例（3h42m＝92.5%、18m＝7.5%）
  const ringC = 2 * Math.PI * 84, CX = narrow ? 200 : 154, CY = narrow ? 146 : 164;
  // 晶圓盒在清洗槽與爐管之間的位置＝已過時間的比例；逾時的批次停在爐前上鎖
  const fx = narrow ? 76 + 188 * (1 - q.left / 240) : 76 + 104 * (1 - q.left / 240), scale = narrow ? 1.4 : 1;
  // 氧化層厚度：每 1 nm 畫 26 個單位；長出的氧化層約 44% 來自被吃掉的矽，所以矽面跟著下降
  const thick = q.nm * 26, SURF = narrow ? 466 : 214, oxTop = SURF - thick * 0.56, siTop = SURF + thick * 0.44;
  const O2 = (x, y) => dot(['#dbeafe', '#3b82f6'], x - 4, y, 5) + dot(['#dbeafe', '#3b82f6'], x + 4, y, 5);
  const H2O = (x, y) => dot(['#ffffff', '#0e7490'], x - 5, y + 4, 3) + dot(['#ffffff', '#0e7490'], x + 5, y + 4, 3) + dot(['#cfeefa', '#0e7490'], x, y, 5);
  const cell = (i, name, value) => narrow ? line(`M8 ${548 + i * 24}v16`, q.color, 3) + tx(18, 561 + i * 24, name) + tx(162, 561 + i * 24, value, { fill: ink, weight: 800 })
    : line(`M${318 + i * 158} 296V338`, q.color, 3) + tx(328 + i * 158, 310, name) + tx(328 + i * 158, 332, value, { fill: ink, weight: 800 });
  const PX = narrow ? 6 : 316, PW = narrow ? 388 : 460, PY = SURF - 96, MIDX = narrow ? 200 : 546; // 放大圖的框
  const air = narrow ? [[[44, 140], [172, 134], [304, 144]], [[108, 152], [238, 154], [362, 150]]] : [[[352, 140], [470, 134], [590, 146], [706, 136]], [[410, 152], [530, 156], [648, 150], [752, 156]]];
  // 窄版把清洗槽與爐管放大 1.4 倍，底邊落在同一條地面線：x0 移到 x
  const part = (art, x0, x, foot = 368) => narrow ? `<g transform="translate(${x - x0 * scale} ${302 - foot * scale}) scale(${scale})">${art}</g>` : art;
  return `
    ${button(narrow ? 4 : 100, 'safe', L('安全示例', 'Safe example'), L('模擬安全進度', 'Safe example'))}
    ${button(narrow ? 137 : 310, 'warning', L('警報示例', 'Warning example'), L('模擬臨界警報', 'Warning example'))}
    ${button(narrow ? 270 : 520, 'expired', L('逾時示例', 'Expired example'), L('模擬逾時鎖機', 'Expired example'))}

    <!-- 倒數圓環 -->
    <circle cx="${CX}" cy="${CY}" r="84" fill="#ffffff" stroke="${q.left ? '#e2e8f0' : '#fecaca'}" stroke-width="12"/>
    ${q.left ? `<circle cx="${CX}" cy="${CY}" r="84" fill="none" stroke="${q.color}" stroke-width="12" stroke-dasharray="${(ringC * q.left / 240).toFixed(1)}, ${ringC.toFixed(1)}" transform="rotate(-90 ${CX} ${CY})"/>` : ''}
    ${tx(CX, CY - 22, L('Q-Time 剩餘時間', 'Q-time remaining'), { anchor: 'middle' })}
    ${tx(CX, CY + 6, timeRemaining, { fill: ink, size: 20, weight: 800, anchor: 'middle' })}
    ${tx(CX, CY + 32, L('清洗 → 進爐', 'Clean → furnace'), { anchor: 'middle' })}
    ${tx(CX, CY + 48, L('（示例上限 4h）', '(example: 4h)'), { anchor: 'middle' })}

    <!-- 清洗槽 → 晶圓盒 → 爐管 -->
    ${line(narrow ? 'M8 302H394' : 'M66 368H252', '#475569', 1.6)}
    ${part(`${shape(['#ffffff', '#475569'], 'M24 316H64V366H24Z', 1.6)}${shape(['#cfeefa', ''], 'M26 330q9 -4 18 0t18 0V364H26Z')}${line('M26 330q9 -4 18 0t18 0', '#0e7490', 1.6)}
    ${[34, 41, 48, 55].map(x => line(`M${x} 336V360`, '#475569', 2)).join('')}`, 24, 8, 366)}
    ${part(`${box(['#fee2d5', '#475569'], 244, 300, 46, 68, 3, 1.6)}${shape(['#ffffff', '#475569'], 'M254 366V322A13 13 0 0 1 280 322V366Z', 1.4)}
    ${[330, 338, 346, 354].map(y => line(`M258 ${y}H276`, '#475569', 2)).join('')}
    ${[250, 284].map(x => line(`M${x} 312V360`, '#c2410c', 2.4, '3 4')).join('')}`, 290, 394)}
    ${foup(fx, narrow ? 244 : 326, 1.05 * scale)}
    ${state === 'expired' ? lock(fx + (narrow ? 19 : 11), narrow ? 273 : 346, true, '#b91c1c') : ''}

    <!-- 放大的矽表面：空氣中的氧與水氣讓氧化層慢慢變厚 -->
    ${tx(MIDX, PY - 36, L('表面狀態與 MES 處置示例', 'Surface state &amp; MES example'), { fill: BLUE, weight: 750, anchor: 'middle' })}
    ${tx(narrow ? 8 : 316, PY - 10, L('矽表面自然氧化層（示意）：', 'Native oxide (schematic):'), { weight: 700 })}
    ${box(['#f8fafc', '#cbd5e1'], PX, PY, PW, 162, 3)}
    ${air[0].map(([x, y]) => [x, y + PY - 118]).map(([x, y]) => O2(x, y) + go(x, y + 12, x, y + 32, '#3b82f6')).join('')}
    ${air[1].map(([x, y]) => [x, y + PY - 118]).map(([x, y]) => H2O(x, y) + go(x, y + 13, x, y + 30, '#0e7490')).join('')}
    ${box('si', PX, siTop, PW, PY + 162 - siTop, 0, 1.4)}
    ${box('ox', PX, oxTop, PW, thick, 0, 1.4)}
    ${tx(MIDX, PY + 144, L('單晶矽基板', 'Silicon substrate'), { fill: INK, weight: 700, anchor: 'middle' })}

    ${cell(0, L('示例厚度：', 'Example thickness:'), state === 'safe' ? L('&lt; 0.2 nm（示例）', '&lt; 0.2 nm (example)') : state === 'warning' ? L('0.6 nm（示例）', '0.6 nm (example)') : L('&gt; 1.5 nm（示例）', '&gt; 1.5 nm (example)'))}
    ${cell(1, L('MES 處置：', 'MES action:'), state === 'safe' ? L('正常排程派工', 'Normal dispatch') : state === 'warning' ? L('提高搬運優先級', 'Priority transfer') : L('鎖批待工程處置', 'Hold for disposition'))}
    ${cell(2, L('示例接阻變化：', 'Example resistance:'), state === 'safe' ? L('示例基準', 'Example baseline') : state === 'warning' ? L('+15%（示例）', '+15% (example)') : L('&gt;+300%（示例）', '&gt;+300% (example)'))}
  `;
  });
}

// 互鎖：任一項不符，門就不開、手臂不動；三項都過才開門取片
function drawInterlock(L, label, failed) {
  const ok = !failed.size, color = ok ? '#0f766e' : '#b91c1c', ink = ok ? TEAL : '#991b1b';
  // 窄版：三項檢查上下排，載入埠整組縮短後放在正下方；設備的高度與桌機相同，用 translate 往下移
  return svgOpen('ch23Interlock', 424, label, 506) + both(narrow => {
  const CW = narrow ? 368 : 226;
  const check = (i, key, text) => {
    const bad = failed.has(key), c = bad ? '#b91c1c' : '#0f766e', x = narrow ? 16 : 72 + i * 233, y = narrow ? 64 + i * 38 : 72;
    return `<g class="interlock-check" data-check="${key}" role="button" tabindex="0" aria-pressed="${bad}" aria-label="${esc(L('模擬不符：', 'Fail this check: ') + text)}" style="cursor: pointer;">`
      + box([bad ? '#fef2f2' : '#f0fdfa', c], x, y, CW, 32, 4, 1.4) + dot([c, ''], x + 18, y + 16, 9)
      + line(bad ? `M${x + 14} ${y + 12}l8 8m0 -8l-8 8` : `M${x + 13.5} ${y + 16}l3.2 3.6l5.6 -7`, '#ffffff', 2.2)
      + tx(x + 34, y + 20.5, text, { fill: INK, weight: 700, more: ' pointer-events="none"' }) + '</g>';
  };
  // 左右位置：平台、晶圓盒、門、機台、手臂底座、腔體；TOP 是晶圓盒上緣（窄版加高，批號不蓋住晶圓）
  const FLOOR = 412, TAKEN = 3; // 被取走的那一片在第幾層
  const [PLAT, FOUP, FR, TOP, WX, WW, TAG, DOOR, TOOL, TR, PED, CHA, CHW] = narrow
    ? [30, 36, 192, 160, 46, 136, 48, 200, 206, 396, 304, 350, 40] : [104, 126, 372, 192, 146, 214, 140, 380, 386, 778, 568, 678, 88];
  const HX = narrow ? 158 : 256, DECK = narrow ? 326 : FLOOR, WALL = TOP - 16; // 窄版手臂站在機台的架子上，架子下面放文字
  const wafers = Array.from({ length: 6 }, (_, i) => (ok && i === TAKEN ? '' : box('si', WX, 206 + i * 11, WW, 4, 1, 1))).join('');
  // 手臂：開門後把一片晶圓托出盒子；不符時收在機台裡
  const link = (x1, y1, x2, y2, color, w) => line(`M${x1} ${y1}L${x2} ${y2}`, '#334155', w + 2.4) + line(`M${x1} ${y1}L${x2} ${y2}`, color, w);
  const J = PED + 16, E = narrow ? 30 : 50, H = narrow ? 58 : 102, K = narrow ? 14 : 56; // 肩、肘、腕的左右距離
  const arm = ok
    ? box('si', WX + (narrow ? 58 : 100), 239, WW, 4, 1, 1.2) + box(['#94a3b8', '#334155'], narrow ? 136 : 292, 244, narrow ? 126 : 190, 4, 1, 1) + link(J, 272, J - E, 260, '#cbd5e1', 9) + link(J - E, 258, J - H, 247, '#e2e8f0', 7) + dot('steel', J - E, 259, 6) + dot('steel', J, 272, 8)
    : box(['#94a3b8', '#334155'], narrow ? 226 : 450, 250, narrow ? 100 : 150, 4, 1, 1) + link(J, 272, J + K, 264, '#cbd5e1', 9) + link(J + K, 262, J + (narrow ? 2 : 18), 252, '#e2e8f0', 7) + dot('steel', J + K, 263, 6) + dot('steel', J, 272, 8);
  const LX = narrow ? 244 : ok ? 426 : 406, LY = narrow ? 344 : ok ? 336 : 204; // 門的說明跟著門板走
  const RX = PLAT + 20, RC = RX + 34; // 讀取器與它的中心
  return `
    ${tx(narrow ? 200 : 400, narrow ? 22 : 30, L('Load Port 三項互鎖檢查示例', 'Load-port interlock: three example checks'), { fill: BLUE, weight: 750, anchor: 'middle' })}

    <!-- MES：三項檢查，點任一項模擬不符 -->
    ${narrow ? box(['#ffffff', color], 4, 34, 392, 174, 6, 1.8) : box(['#ffffff', color], 60, 42, 716, 92, 6, 1.8)}
    ${tx(narrow ? 16 : 72, narrow ? 54 : 62, L('MES 校驗', 'MES checks'), { fill: ink, weight: 800 })}
    ${tx(narrow ? 384 : 764, narrow ? 54 : 62, L('點選任一項，模擬不符', 'Select a check to make it fail'), { anchor: 'end' })}
    ${check(0, 'route', L('1. 工單合法性驗證', '1. Authorized lot route'))}
    ${check(1, 'recipe', L('2. 配方版本與校驗碼', '2. Recipe / checksum'))}
    ${check(2, 'pm', L('3. 腔體 PM 有效期驗證', '3. Chamber PM validity'))}
    ${tx(narrow ? 200 : 418, narrow ? 197 : 124, ok ? L('三項符合 · 允許繼續', 'All checks pass · proceed') : L('有一項不符 · 不能繼續', 'A check fails · cannot continue'), { fill: ink, weight: 800, anchor: 'middle' })}

    ${narrow ? '<g transform="translate(0 86)">' : ''}
    <!-- 訊號：讀取器 → MES → 門 -->
    ${narrow ? line(`M${RX} 344H14V140`, BLUE, 2) + go(14, 142, 14, 124, BLUE, 2) : go(34, 88, 59, 88, BLUE, 2) + line('M124 344H34V88', BLUE, 2)}
    ${narrow ? go(DOOR + 7, 123, DOOR + 7, WALL - 1, color, 2.4) : go(387, 135, 387, 175, color, 2.4)}

    <!-- 載入埠平台、晶圓盒與裡面的晶圓 -->
    ${box('steel', PLAT, 304, narrow ? 164 : 270, FLOOR - 304, 3, 1.4)}
    ${line(`M${HX - 32} ${TOP - 12}H${HX + 32}M${HX - 22} ${TOP - 12}V${TOP}M${HX + 22} ${TOP - 12}V${TOP}`, '#475569', 4)}
    ${shape(['#eef6fb', '#334155'], `M${FOUP + 10} ${TOP}H${FR}V300H${FOUP + 10}C${FOUP + 4} 300 ${FOUP} 296 ${FOUP} 290V${TOP + 10}C${FOUP} ${TOP + 4} ${FOUP + 4} ${TOP} ${FOUP + 10} ${TOP}Z`, 1.8)}
    ${ok ? line(`M${FR} ${TOP + 14}V290`, '#eef6fb', 4) : ''}${wafers}
    ${ok ? '' : box('steel', FR - 6, TOP + 4, 6, 292 - TOP, 1, 1.2)}
    ${box(['#ffffff', failed.has('route') ? '#b91c1c' : '#334155'], TAG, narrow ? 170 : 214, 98, 26, 3, failed.has('route') ? 2.4 : 1.4)}${tx(TAG + 49, narrow ? 188 : 232, 'Lot #P30912', { fill: INK, weight: 800, anchor: 'middle' })}
    ${tx(narrow ? 24 : 60, narrow ? 138 : 182, L('300mm FOUP 晶圓盒', '300 mm FOUP'), { fill: BLUE, weight: 750 })}
    <!-- RFID 標籤貼在盒底，讀取器在平台裡 -->
    ${box(['#fde68a', '#b45309'], TAG, 277, 36, 17, 2, 1.4)}${line(`M${TAG + 5} 282h22v7h-15v-3h10`, '#92400e', 1.2)}
    ${tx(TAG + 44, 290, L('RFID 標籤', 'RFID tag'), { fill: '#92400e', weight: 800 })}
    ${[8, 15, 22].map(r => line(`M${RC - r} ${336 - r * 0.7}Q${RC} ${336 - r * 1.35} ${RC + r} ${336 - r * 0.7}`, BLUE, 2)).join('')}
    ${box(['#46566c', '#0f172a'], RX, 337, 68, 14, 2)}

    <!-- 機台：前壁、滑門、機器手臂與腔體 -->
    ${box(['#f8fafc', '#475569'], TOOL, WALL, TR - TOOL, FLOOR - WALL, 3, 1.4)}
    ${ok ? box(['#f8fafc', ''], DOOR, TOP + 2, 16, 300 - TOP) : ''}
    ${box('steel', DOOR, WALL, 14, 18, 0, 1.4)}${box('steel', DOOR, 302, 14, FLOOR - 302, 0, 1.4)}
    ${ok ? box('steel', DOOR + 17, 306, 5, 100, 1, 1.2) + box(['#99f6e4', color], DOOR + 22, 304, 14, 104, 2, 1.8) : box(['#fecaca', color], DOOR - 4, TOP + 2, 18, 300 - TOP, 2, 1.8)}
    ${narrow ? box('steel', 284, DECK, TR - 284, 5, 0, 1.2) : ''}${box('steel', PED, 278, 32, DECK - 278, 2, 1.4)}
    ${arm}
    ${box(['#e2e8f0', failed.has('pm') ? '#b91c1c' : '#475569'], CHA, 196, CHW, narrow ? 130 : 156, 4, failed.has('pm') ? 2.6 : 1.6)}${box(['#ffffff', '#475569'], CHA + (narrow ? 5 : 10), 212, CHW - (narrow ? 10 : 20), 104, 3)}${line(`M${CHA + (narrow ? 10 : 22)} 224h${CHW - (narrow ? 20 : 44)}`, '#475569', 4)}${box('al', CHA + (narrow ? 8 : 22), 280, CHW - (narrow ? 16 : 44), 7, 1)}${box('steel', CHA + CHW / 2 - 6, 287, 12, 29)}
    ${tx(LX, LY, L('Load Port 門', 'Load-port door'), { fill: ink, weight: 750 })}
    ${lock(LX, LY + (narrow ? 20 : 19), !ok, color)}
    ${tx(LX + 27, LY + (narrow ? 33 : 32), ok ? L('允許開門', 'Open permitted') : L('拒絕開門', 'Opening blocked'), { fill: ink, weight: 800 })}
    ${tx(narrow ? LX : 612, narrow ? 403 : 396, ok ? L('機器手臂搬運晶圓', 'Robot transfers wafers') : L('機器手臂鎖住', 'Robot locked'), { fill: ok ? SLATE : ink, weight: ok ? 400 : 700 })}
    ${narrow ? '</g>' : ''}
  `;
  });
}

// OEE：同一段計畫時間，每一關切掉一小段；三關切完剩下的就是綜合效率。長度照數字畫
function drawOee(L, label) {
  const A = 0.925, P = 0.982, Q = 0.994;
  // 窄版：長條用滿寬度，損失原因移到長條下面、緊跟著被切掉的那一段
  return svgOpen('ch23Oee', 420, label, 480) + both(narrow => {
  const X = narrow ? 8 : 24, W = narrow ? 384 : 752;
  const hatch = (x, y, w, h) => box(['#ffedd5', '#c2410c'], x, y, w, h, 0, 1.4) + (w > 5 ? `<path d="${Array.from({ length: Math.ceil((w + h) / 7) }, (_, i) => { const d = i * 7 + 4, x0 = Math.max(0, d - h), x1 = Math.min(d, w); return `M${(x + x0).toFixed(1)} ${(y + d - x0).toFixed(1)}L${(x + x1).toFixed(1)} ${(y + d - x1).toFixed(1)}`; }).join('')}" stroke="#c2410c" stroke-width="1.2" fill="none"/>` : '');
  const row = (y, before, rate, name, pct, formula, notes, picture) => {
    const x0 = X + W * before * rate, x1 = X + W * before;
    if (narrow) return tx(X, y + 14, name, { fill: TEAL, weight: 750 }) + tx(X, y + 32, formula)
      + (before < 1 ? tx(232, y + 31, '×', { fill: INK, size: 24, weight: 800, anchor: 'middle' }) : '') + tx(248, y + 32, pct, { fill: INK, size: 26, weight: 800 })
      + `<g transform="translate(96 ${y + 69})">${picture}</g>` + tx(162, y + 88, notes[0], { fill: WARM }) + tx(162, y + 107, notes[1], { fill: WARM })
      + (before < 1 ? `<rect x="${x1.toFixed(1)}" y="${y + 40}" width="${(X + W - x1).toFixed(1)}" height="26" fill="none" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="3 3"/>` : '')
      + box(['#99f6e4', '#0f766e'], X, y + 40, x0 - X, 26, 0, 1.4) + hatch(x0, y + 40, x1 - x0, 26)
      + line(`M${x0.toFixed(1)} ${y + 66}V${y + 168}`, '#64748b', 1.2, '3 3');
    return tx(X, y + 16, name, { fill: TEAL, weight: 750 }) + tx(X, y + 35, formula)
      + (before < 1 ? tx(268, y + 32, '×', { fill: INK, size: 24, weight: 800, anchor: 'middle' }) : '') + tx(286, y + 33, pct, { fill: INK, size: 26, weight: 800 })
      + `<g transform="translate(470 ${y - 4})">${picture}</g>` + tx(536, y + 16, notes[0], { fill: WARM }) + tx(536, y + 35, notes[1], { fill: WARM })
      + (before < 1 ? `<rect x="${x1.toFixed(1)}" y="${y + 46}" width="${(X + W - x1).toFixed(1)}" height="26" fill="none" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="3 3"/>` : '')
      + box(['#99f6e4', '#0f766e'], X, y + 46, x0 - X, 26, 0, 1.4) + hatch(x0, y + 46, x1 - x0, 26)
      + line(`M${x0.toFixed(1)} ${y + 72}V${y + 138}`, '#64748b', 1.2, '3 3');
  };
  const down = machine(4, 14, 40, 32, '#b91c1c') + line('M16 40l14 -14', '#c2410c', 4) + dot(['#ffffff', '#c2410c'], 31, 25, 4.5, 2.4);
  const waiting = line('M0 8H52', '#475569', 2.4) + foup(2, 14, 0.6) + foup(28, 14, 0.6) + line('M2 44H50', '#475569', 1.6);
  const broken = `<g transform="translate(24 24)">${shape('si', 'M-4 -19A19 19 0 1 0 -2 19L2 6L-5 0L1 -8Z')}${shape('si', 'M3 -19A19 19 0 0 1 5 18.500L9 6L2 0L8 -8Z')}${dot(['#c2410c', ''], -11, 4, 2)}${dot(['#c2410c', ''], 15, -3, 2)}</g>`;
  const rowY = i => narrow ? 34 + i * 128 : 48 + i * 92, SUM = narrow ? 420 : 342;
  return `
    ${tx(narrow ? 200 : 400, narrow ? 21 : 32, L('OEE = 可用率 (A) × 表現效率 (P) × 品質良率 (Q)', 'OEE = Availability (A) × Performance (P) × Quality (Q)'), { fill: BLUE, size: narrow ? L(15, 13.5) : 15, weight: 750, anchor: 'middle' })}
    ${row(rowY(0), 1, A, L('可用率 (Availability)', 'Availability'), '92.5%', L('運轉時間 / 計畫生產時間', 'Run time / planned time'), [L('• 停機分類須明確', '• Define downtime scope'), L('• 計入非計畫停機', '• Include unplanned stops')], down)}
    ${row(rowY(1), A, P, L('表現效率 (Performance)', 'Performance'), '98.2%', L('實際產出 / 理想產能', 'Actual / ideal output'), [L('• 搬運延遲損失', '• Transfer-delay losses'), L('• 降速損失', '• Reduced-speed losses')], waiting)}
    ${row(rowY(2), A * P, Q, L('品質良率 (Quality)', 'Quality'), '99.4%', L('良品數 / 總產出數', 'Good units / total units'), [L('• 扣除破片與刮傷', '• Breakage / scratches'), L('• 扣除微粒超標瑕疵', '• Particle defects')], broken)}
    <!-- 三關之後剩下的 -->
    ${box(['#ffffff', '#64748b'], X, SUM, W, 48, 0, 1.4)}
    ${box(['#0f766e', '#115e59'], X, SUM, W * A * P * Q, 48, 0, 1.4)}
    ${tx(X + W * A * P * Q / 2, SUM + 30, L('綜合 OEE ≈ 90.3%（教學示例）', 'OEE ≈ 90.3% (teaching example)'), { fill: '#ffffff', size: 17, weight: 800, anchor: 'middle', more: ' data-ink="light"' })}
  `;
  });
}

export function renderSmartFabAutomationObject(container, lang = 'zh') {
  const t = TEXTS[lang] || TEXTS.zh;
  const L = (zh, en) => lang === 'en' ? en : zh;
  let activeTab = 'qtime'; // 'qtime' | 'interlock' | 'oee'
  let qtimeState = 'safe'; // 'safe' | 'warning' | 'expired'
  const failedChecks = new Set(); // 互鎖分頁模擬不符的檢查項：'route' | 'recipe' | 'pm'

  function update() {
    let viewportHtml = '';
    let dashboardHtml = '';
    let footerNote = '';

    if (activeTab === 'qtime') {
      viewportHtml = drawQtime(L, L('Q-Time 逾時倒數與警示模型', 'Q-Time Excursion Countdown and Alarm Model'), qtimeState);

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch23_metric_qtime_limit}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">${L("4.0 小時（示例）", "4.0 hours (example)")}</div>
          <div class="eng-obj-metric-note">${L("未校準示例；實際 Q-Time 依表面處理、環境與後段製程訂定。", "Uncalibrated example; the actual Q-time depends on surface treatment, ambient conditions, and the next process.")}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${L("逾時處置示例", "Example expiry action")}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-teal);">${L("隔離並評估重洗", "Hold and assess reclean")}</div>
          <div class="eng-obj-metric-note">${L("依核准流程決定重洗或其他處置，不能一概自動重工。", "Use the approved disposition; reclean is not an automatic remedy for every excursion.")}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${L("調度示例", "Dispatch example")}</div>
          <div class="eng-obj-metric-value">${L("Rush Lot 優先派工", "Rush-lot priority")}</div>
          <div class="eng-obj-metric-note">${L("示例在剩餘 30 分鐘時提高 OHT 優先級；需容量與互鎖允許。", "Example: raise OHT priority with 30 minutes left, subject to capacity and interlocks.")}</div>
        </div>
      `;

      footerNote = t.ch23_qtime_desc;
    } else if (activeTab === 'interlock') {
      viewportHtml = drawInterlock(L, L('RFID 載具與配方防呆互鎖', 'RFID Carrier and Recipe Poka-Yoke Interlock'), failedChecks);

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${L("校驗回應時間示例", "Example check latency")}</div>
          <div class="eng-obj-metric-value">${L("&lt; 0.2 秒（示例）", "&lt; 0.2 s (example)")}</div>
          <div class="eng-obj-metric-note">${L("示例目標，非量測或 SEMI 保證值；延遲依系統實作而異。", "Illustrative target, not a measurement or SEMI guarantee; latency depends on implementation.")}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${L("錯批進機防護", "Wrong-lot protection")}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-teal);">${L("零錯批為目標", "Zero misroutes: target")}</div>
          <div class="eng-obj-metric-note">${L("互鎖降低風險；需驗證資料、感測、例外流程與失效處置。", "Interlocks reduce risk; data, sensors, exceptions, and failure handling still need validation.")}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${L("配方版本簽核", "Recipe approval")}</div>
          <div class="eng-obj-metric-value">${L("電子簽核 (EDC/RMS)", "Electronic approval (EDC/RMS)")}</div>
          <div class="eng-obj-metric-note">${L("示例設定：只允許下載已核准版本，仍須核對機台回報。", "Example policy: download approved versions only, then verify the tool response.")}</div>
        </div>
      `;

      footerNote = t.ch23_interlock_desc;
    } else {
      // oee 模式
      viewportHtml = drawOee(L, L('晶圓廠 OEE 設備綜合效率看板', 'Fab Overall Equipment Effectiveness OEE Dashboard'));

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch23_metric_oee_target}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-teal);">&gt; 90.0%</div>
          <div class="eng-obj-metric-note">${L("示例目標，非特定廠商或全產線績效；先定義時間分類與量測範圍。", "Example target, not a vendor or fleet benchmark; define time categories and measurement scope first.")}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${L("MTBF 示例目標", "Example MTBF target")}</div>
          <div class="eng-obj-metric-value">${L("&gt; 350 小時（示例）", "&gt; 350 hours (example)")}</div>
          <div class="eng-obj-metric-note">${L("未校準目標；需失效定義、運轉時間與維修紀錄支持。", "Uncalibrated target; requires failure definitions, operating hours, and maintenance records.")}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch23_metric_fab_wip}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">${L("~ 100,000+ 片（示例）", "~ 100,000+ wafers (example)")}</div>
          <div class="eng-obj-metric-note">${L("WIP 規模示例；不是即時廠務數據，也不保證流動平衡。", "Illustrative WIP scale, not live fab data or proof of balanced flow.")}</div>
        </div>
      `;

      footerNote = t.ch23_oee_desc;
    }

    renderEngineeringCard(container, `
      <section class="eng-obj-card" aria-labelledby="engObjCh23Title">
        <header class="eng-obj-header">
          <div class="eng-obj-badge-row">
            <span class="eng-obj-badge">${t.badge_prefix} · CH 23</span>
            <span class="eng-obj-status">${t.live_sim}</span>
          </div>
          <h2 class="eng-obj-title" id="engObjCh23Title">${t.ch23_title}</h2>
          <p class="eng-obj-subtitle">${t.ch23_sub}</p>
        </header>

        <div class="eng-obj-controls">
          <div class="eng-obj-tab-group" role="group" aria-label="${lang === 'en' ? 'Engineering views' : '工程圖視圖'}">
            <button type="button" class="eng-obj-tab ${activeTab === 'qtime' ? 'is-active' : ''}" data-tab="qtime" aria-pressed="${activeTab === 'qtime'}">${t.ch23_tab_qtime}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'interlock' ? 'is-active' : ''}" data-tab="interlock" aria-pressed="${activeTab === 'interlock'}">${t.ch23_tab_interlock}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'oee' ? 'is-active' : ''}" data-tab="oee" aria-pressed="${activeTab === 'oee'}">${t.ch23_tab_oee}</button>
          </div>
        </div>

        <div class="eng-obj-viewport">
          ${viewportHtml}
        </div>

        <div class="eng-obj-dashboard">
          ${dashboardHtml}
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'CIM Systems & Related Standards' : 'CIM 系統與相關標準'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: var(--semi-teal);">${lang === 'en' ? 'MES · EAP/RMS · SECS/GEM300 · RTD' : 'MES · EAP/RMS · SECS/GEM300 · RTD'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'MES genealogy/Q-time, EAP/RMS zero-touch, SECS/GEM300/Interface A & RTD/YMS' : 'MES 履歷與 Q-time、EAP/RMS 零接觸防呆、SECS/GEM300/Interface A 與 RTD/YMS'}</div>
          </div>
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Little’s Law, Queueing Approximation & OEE' : '利特爾法則、排隊近似與 OEE'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #0284c7;">${lang === 'en' ? 'WIP = TH × CT · CT_q ∝ u/(1-u) · OEE = A×P×Q' : 'WIP = TH × CT · CT_q ∝ u/(1-u) · OEE = A×P×Q'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'X-factor ≈ 2.0 and u > 85% are examples, not universal limits; queueing depends on variability and capacity.' : 'X-factor ≈ 2.0 與 u > 85% 為示例，非通用門檻；排隊取決於變異與容量。'}</div>
          </div>
                  <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Failure Diagnostics & OCAP' : '現場異常診斷與防呆（異常與 OCAP）'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #d97706;">${lang === 'en' ? 'Q-Time Kanban · E84 OHB · E90 SlotMap' : 'Q-Time 預警看板 · E84 搬運交握 · E90 晶圓槽位對映'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'Capacity-aware dispatch, E84 handshakes and slot checks reduce risk; validate exception handling.' : '容量調度、E84 交握與槽位檢查降低風險，仍須驗證例外處理。'}</div>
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

    const bindAction = (selector, key, action) => {
      container.querySelectorAll(selector).forEach(btn => {
        const activate = () => {
          const restoreFocus = btn === btn.ownerDocument.activeElement;
          const value = btn.getAttribute(key);
          action(value);
          update();
          // 桌機版與手機版各有一份按鈕，沒顯示的那份不會取得焦點
          if (restoreFocus) container.querySelectorAll(`[${key}="${value}"]`).forEach(el => el.focus());
        };
        bindEngineeringEvent(btn, 'click', activate);
        bindEngineeringEvent(btn, 'keydown', event => {
          if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); activate(); }
        });
      });
    };
    bindAction('.qtime-btn', 'data-q', value => { qtimeState = value; });
    bindAction('.interlock-check', 'data-check', value => { failedChecks.delete(value) || failedChecks.add(value); });
  }

  update();
}

/**
 * ══════════════════════════════════════════════════════════════════════════════
 * 25. Ch 24 軟韌體視角看晶片：Row Hammer、PVT 工藝角與 IR Drop 模型 (Firmware Perspective)
 * ══════════════════════════════════════════════════════════════════════════════
 */
export { renderSmartFabAutomationObject as render };
