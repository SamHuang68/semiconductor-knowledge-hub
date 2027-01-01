import { renderEngineeringCard, bindEngineeringEvent, registerEngineeringCleanup, disposeEngineeringObject } from '../engineering-object-controls.js';
import { esc, TEXTS } from './shared.js';
import { box, shape, dot, line, go, foup } from '../pictorials/scenes.js';

// === 圖面 ===
// 圖內文字：800 寬的圖一律 13 以上；顏色直接用淺色圖面的文字色
const INK = '#0f172a', SLATE = '#334155', TEAL = '#0f766e', WARM = '#9a3412', BLUE = '#075985', BAD = '#c2410c', EDGE = '#46566c';
const tx = (x, y, text, { fill = SLATE, size = 13, weight = 400, anchor = 'start' } = {}) => `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${fill}" font-size="${size}" font-weight="${weight}">${text}</text>`;
const frame = h => box(['#ffffff', '#cbd5e1'], 8, 8, 784, h - 16, 8);
const rowsOf = (x, y, rows, o, lh = 17) => rows.map((s, i) => tx(x, y + i * lh, s, o)).join('');
// 分頁各用自己的 svg id：換分頁時整張圖換新，不沿用上一張圖留下的節點
// 同一個 art 畫兩次：寬版 800，和手機直排用的 400 寬版（narrow）；phone 是窄版在圖中的範圍
const pair = (id, h, label, phone, art) => `<svg id="${id}" viewBox="0 0 800 ${h}" data-phone="${phone}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}">${frame(h)}
    <g class="wide-only">${art(false)}</g><g class="phone-only">${art(true)}</g>
  </svg>`;

// 管制圖的 18 批數據，單位是 σ。固定數列：三組都不碰 UCL／LCL，正常組也不觸犯其他判異規則
//（約三分之一的點在 1σ 之外，沒有連續同側或連續升降）；異常組由最後一點湊滿規則
const SPC_DATA = {
  normal: { run: 0, z: [0.4, -0.9, 1.3, 0.2, -0.6, -1.7, 0.7, 1.1, -0.3, -1.2, 0.5, 1.6, -0.2, -0.8, 0.9, -1.4, 0.3, 0.6] },
  shift: { run: 9, z: [0.3, -0.8, 0.9, -0.4, -1.2, 0.6, 1.1, -0.2, -0.7, 0.8, 1.5, 0.6, 1.2, 0.4, 1.7, 0.9, 0.5, 1.4] },
  drift: { run: 6, z: [0.5, -0.7, 1.2, 0.1, -0.4, -1.3, 0.8, -0.2, 1.0, -0.9, -0.1, 0.4, -1.1, -0.5, 0.1, 0.8, 1.5, 2.3] }
};

function drawSpc(l, { spcMode, oocMessage, buttons }, narrow) {
  // 窄版：界線的名稱仍在右邊，中心線的名稱分兩行；訊息列與按鈕用滿整個寬度
  const { run, z } = SPC_DATA[spcMode], CL = narrow ? 148 : 176, SG = 43, X0 = narrow ? 4 : 40, X1 = narrow ? 302 : 640, LX = X1 + (narrow ? 8 : 10), end = narrow ? 396 : X1;
  const pts = z.map((v, i) => [narrow ? 17 + i * 16 : X0 + 24 + i * 32.4, CL - v * SG]), pad = narrow ? 10 : 13;
  const from = z.length - run, color = run ? WARM : TEAL;
  const path = p => 'M' + p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L');
  const hit = pts.slice(from), top = Math.min(...hit.map(p => p[1])) - 18;
  // ±1σ、±2σ、±3σ 三層底色，越靠近中心越深
  const band = (k, fill) => `<rect x="${X0}" y="${CL - k * SG}" width="${X1 - X0}" height="${2 * k * SG}" fill="${fill}"/>`;
  const limit = (k, text) => line(`M${X0} ${CL - k * SG}H${X1}`, '#b91c1c', 2, '7 4') + tx(LX, CL - k * SG + 4.5, text, { fill: WARM, weight: 700 });
  const minor = k => tx(LX, CL - k * SG + 4.5, `${k > 0 ? '+' : '-'}${Math.abs(k)}σ`);
  return `
    ${band(3, '#f0f9f8')}${band(2, '#dff3f0')}${band(1, '#c8eae5')}
    <!-- 觸犯規則的那幾點：先墊底色框，再畫中心線與連線 -->
    ${run ? `<rect x="${(hit[0][0] - pad).toFixed(1)}" y="${top.toFixed(1)}" width="${(hit.at(-1)[0] - hit[0][0] + 2 * pad).toFixed(1)}" height="${(Math.max(...hit.map(p => p[1])) + 18 - top).toFixed(1)}" rx="8" fill="#ffedd5" fill-opacity=".6" stroke="${BAD}" stroke-width="1.8" stroke-dasharray="6 4"/>` : ''}
    ${limit(3, 'UCL (+3σ)')}${limit(-3, 'LCL (-3σ)')}
    ${minor(2)}${minor(1)}${minor(-1)}${minor(-2)}
    ${line(`M${X0} ${CL}H${X1}`, BLUE, 2)}
    ${narrow ? tx(LX, CL - 3, 'CL', { fill: BLUE, weight: 750 }) + tx(LX - l(6, 0), CL + 13, l('（中心線）', '(Center line)'), { fill: BLUE, weight: 750 }) : tx(LX, CL + 4.5, l('CL（中心線）', 'CL (Center line)'), { fill: BLUE, weight: 750 })}
    ${line(path(pts), '#475569', 1.8)}
    ${run ? line(path(hit), BAD, 3) : ''}
    ${pts.map(([x, y], i) => i >= from ? dot([BAD, '#ffffff'], x, y, 6, 1.5) : dot(['#ffffff', '#334155'], x, y, 4.6, 1.8)).join('')}
    <rect x="${X0}" y="${CL + 150}" width="${end - X0}" height="28" rx="4" fill="${run ? '#ffedd5' : '#e3f6f2'}" stroke="${run ? BAD : TEAL}"/>
    ${tx((X0 + end) / 2, CL + 168.5, oocMessage, { fill: color, weight: 750, anchor: 'middle' })}
    ${buttons(narrow)}`;
}

// 製程能力：曲線面積固定，越集中越高瘦。下方兩支尺：平均到較近規格線的距離，和 3σ 的長度，兩者相除就是 Cpk
function drawCpk(l, { usl, lsl, target, curSigma, curMean, calcCp, calcCpk, isAcceptable }, narrow) {
  // 窄版只縮橫軸，曲線高度與兩支尺照舊
  const OX = narrow ? 14 : 100, K = narrow ? 0.62 : 1, BASE = 282, peak = 5850 / curSigma; // 最集中時頂到框高，仍不碰到上方的字
  const color = isAcceptable ? TEAL : WARM;
  const X = v => OX + v * K, y = v => BASE - peak * Math.exp(-0.5 * ((v - curMean) / curSigma) ** 2);
  const area = (a, b) => { const n = Math.max(1, Math.ceil((b - a) / 2)); return `M${X(a)} ${BASE}` + Array.from({ length: n + 1 }, (_, i) => { const v = a + (b - a) * i / n; return `L${X(v).toFixed(1)} ${y(v).toFixed(1)}`; }).join('') + `L${X(b)} ${BASE}Z`; };
  const L = narrow ? -14 : -72, R = narrow ? 614 : 672;
  const curve = area(L, R).replace(/^M\S+ \S+?L/, 'M').replace(/L\S+ \S+Z$/, '');
  const right = usl - curMean <= curMean - lsl, near = right ? usl : lsl, far = curMean + (right ? 3 : -3) * curSigma;
  const span = (v, yy, c, text) => `<rect x="${Math.min(X(curMean), X(v)).toFixed(1)}" y="${yy - 7}" width="${(Math.abs(v - curMean) * K).toFixed(1)}" height="14" rx="2" fill="${c[0]}" stroke="${c[1]}" stroke-width="1.4"/>`
    + tx((right ? X(curMean) - 10 : X(curMean) + 10).toFixed(1), yy + 4.5, text, { fill: c[1], weight: 700, anchor: right ? 'end' : 'start' });
  // Cpk 刻度尺：0 到 3
  const SX = narrow ? 48 : 190, SW = narrow ? 340 : 420, at = v => SX + SW * Math.min(3, Math.max(0, v)) / 3, cpk = Number(calcCpk);
  const name = (v, zh, en, o) => narrow ? rowsOf(X(v), 22, l(zh.replace('（', '\n（'), en.replace(' (', '\n(')).split('\n'), { ...o, anchor: 'middle' }, 16) : tx(X(v), 36, l(zh, en), { ...o, anchor: 'middle' });
  return `
    <!-- 規格內是停車格，超出的兩側斜線 -->
    <rect x="${X(lsl)}" y="48" width="${(usl - lsl) * K}" height="${BASE - 48}" fill="#f0faf8"/>
    <path d="${area(lsl, usl)}" fill="${isAcceptable ? '#a7e3d9' : '#fde3c8'}"/>
    <path d="${area(L, lsl)}" fill="#dc2626"/><path d="${area(usl, R)}" fill="#dc2626"/>
    ${line(`M${X(target)} 48V${BASE}`, '#64748b', 1.6, '3 4')}
    ${line(`M${X(curMean).toFixed(1)} ${(BASE - peak).toFixed(1)}V354`, color, 1.8, '6 3')}
    ${line(curve, color, 3)}
    ${line(`M${X(L)} ${BASE}H${X(R)}`, EDGE, 1.6)}
    ${line(`M${X(lsl)} 48V${right ? BASE : 354}M${X(usl)} 48V${right ? 354 : BASE}`, WARM, 2.6)}
    ${name(lsl, 'LSL（規格下限 80）', 'LSL (Lower Limit 80)', { fill: WARM, weight: 800 })}
    ${name(usl, 'USL（規格上限 520）', 'USL (Upper Limit 520)', { fill: WARM, weight: 800 })}
    ${name(target, '目標中心（300）', 'Target (Center 300)')}
    ${tx((X(curMean) + (right ? -10 : 10)).toFixed(1), 300, `μ = ${curMean.toFixed(0)}`, { fill: color, weight: 700, anchor: right ? 'end' : 'start' })}

    ${span(near, 318, ['#bae6fd', BLUE], right ? 'USL-μ' : 'μ-LSL')}
    ${span(far, 342, ['#ddd6fe', '#6d28d9'], '3σ')}

    <!-- 兩道門檻：一般 1.33，較嚴 1.67 -->
    <rect x="${SX}" y="376" width="${SW}" height="10" rx="5" fill="#e2e8f0"/>
    <rect x="${at(1.33)}" y="376" width="${at(1.67) - at(1.33)}" height="10" fill="#bfe9e2"/><rect x="${at(1.67)}" y="376" width="${SX + SW - at(1.67)}" height="10" rx="5" fill="#5cc4b6"/>
    ${line(`M${at(1.33)} 370V392M${at(1.67)} 370V392`, INK, 1.6)}
    ${tx(at(1.33) - 4, 405, '1.33', { anchor: 'middle' })}${tx(at(1.67) + 4, 405, '1.67', { anchor: 'middle' })}
    ${tx(SX - 12, 386, 'Cpk', { fill: INK, weight: 700, anchor: 'end' })}
    <path d="M${at(cpk).toFixed(1)} 375l-7 -12h14z" fill="${color}"/>

    ${tx(narrow ? 200 : 400, 428, `Cp = ${calcCp} · Cpk = ${calcCpk} ${isAcceptable ? l('✓ 達示範門檻', '✓ Meets example threshold') : l('✗ 未達示範門檻', '✗ Below example threshold')}`, { fill: color, weight: 800, anchor: 'middle' })}`;
}

// R2R：上排是實物，下排是逐批結果。線寬誤差與修正量由 EWMA（λ = 0.3）算出：誤差每批剩七成，修正量同步補上
// 窄版：機台與量測在上排，控制器在量測下方，修正量由左邊送回機台；逐批結果放最下面
function drawR2r(l, narrow) {
  const lots = Array.from({ length: 12 }, (_, i) => 0.7 ** i);
  const LX = i => narrow ? 76 + i * 27.4 : 172 + i * 50, TOP = narrow ? 410 : 264, TY = TOP + 54, WY = e => TY + e * 52, AY = TOP + 144, adj = e => (1 - e) * 58;
  const X0 = narrow ? 62 : 140, X1 = narrow ? 390 : 756, BAR = narrow ? 18 : 24, NAME = narrow ? 14 : 44;
  const put = (move, art) => narrow ? `<g transform="${move}">${art}</g>` : art, at = (wide, thin) => narrow ? thin : wide;
  const base = at(176, 130), S = [at(146, 101), at(400, 311), at(650, 308)], capY = at(0, 190);
  const lot = (x, y) => foup(x, y, 0.72);
  return `
    <!-- 1 蝕刻腔：氣體進來、電漿、晶圓在下電極上，抽氣口在底部 -->
    ${put('translate(-33.2 12) scale(.92)', `${shape('steel', 'M60 24H232V150H168V164H124V150H60Z')}
    <rect x="72" y="36" width="148" height="104" rx="3" fill="#ffffff" stroke="#94a3b8"/>
    ${box('dark', 86, 36, 120, 9)}
    ${[96, 121, 146, 171, 196].map(x => go(x, 48, x, 62, '#0284c7', 1.6)).join('')}
    <path d="M88 84C88 68 114 64 146 64S204 68 204 84S178 104 146 104S88 100 88 84Z" fill="#ddd6fe" stroke="#a78bfa"/>
    ${[108, 134, 160, 186].map(x => go(x, 92, x, 114, '#6d28d9', 1.8)).join('')}
    ${box('si', 94, 116, 104, 6, 2)}${box('dark', 86, 123, 120, 12, 2)}`)}
    <!-- 2 量測：電子束掃過一條比目標細的線，虛線是目標寬度 -->
    ${put('translate(-89 0)', `${shape('steel', 'M364 20H436V48L416 70H384L364 48Z')}
    <line x1="400" y1="70" x2="400" y2="96" stroke="#0284c7" stroke-width="2.4" class="anim-beam"/>
    ${box('si', 400 - base / 2, 142, base, 22, 2)}${box('ox', 386, 98, 28, 44)}
    ${line('M374 142V98H426V142', TEAL, 1.8, '4 3')}
    ${go(400, 128, 386, 128, BLUE, 1.6)}${go(400, 128, 414, 128, BLUE, 1.6)}`)}
    <!-- 3 控制器：螢幕上是平滑後的趨勢，和線寬一樣由偏細往目標線靠近；右邊是往下調的旋鈕 -->
    ${put('translate(-342 212)', `${box('steel', 562, 28, 176, 118, 6)}${box(['#ffffff', EDGE], 574, 40, 104, 94, 3)}
    ${line('M582 56H670', TEAL, 1.6, '4 3')}
    ${[[586, 122], [598, 90], [610, 100], [622, 74], [634, 86], [646, 66], [658, 74]].map(([x, y]) => dot(['#cbd5e1', '#64748b'], x, y, 2.8, 1)).join('')}
    ${line('M586 116C598 94 624 72 668 63', WARM, 2.4)}
    ${dot(['#ffffff', EDGE], 708, 66, 17, 1.6)}${line('M708 66L698 56', WARM, 2.6)}<path d="M727 56A22 22 0 0 0 700 45" fill="none" stroke="${WARM}" stroke-width="1.8"/><path d="M693 49l9 -7l1 9z" fill="${WARM}"/>
    ${[100, 114, 128].map(y => line(`M694 ${y}H722`, '#94a3b8', 2)).join('')}`)}
    <!-- 批次送去量測，量測值送進控制器 -->
    ${narrow ? line('M186 122H194', TEAL, 2.4) + lot(198, 92) + go(231, 122, 243, 122, TEAL, 2.4) : line('M240 122H254M296 122H300', TEAL, 2.4) + lot(258, 92) + go(292, 122, 308, 122, TEAL, 2.4)}
    <path d="${at('M446 46H546', 'M348 46H386V226')}" stroke="${TEAL}" stroke-width="2.4" fill="none" class="anim-data-flow"/><path d="${at('M556 46l-11 -5.500v11z', 'M386 236l-5.500 -11h11z')}" fill="${TEAL}"/>

    ${tx(S[0], 188, l('1. 機台加工', '1. Tool Processing'), { fill: BLUE, weight: 750, anchor: 'middle' })}
    ${tx(S[0], 206, l('蝕刻／沉積配方', 'Etch / Deposition (Recipe)'), { anchor: 'middle' })}
    ${tx(S[1], 188, l('2. 線上量測', '2. In-line Metrology'), { fill: TEAL, weight: 750, anchor: 'middle' })}
    ${tx(S[1], 206, l('CD-SEM / 橢偏儀', 'CD-SEM / Ellipsometer'), { anchor: 'middle' })}
    ${tx(S[2], capY + 188, l('3. R2R 控制核心', '3. R2R Controller'), { fill: WARM, weight: 750, anchor: 'middle' })}
    ${tx(S[2], capY + 206, l('EWMA 指數平滑回饋', 'EWMA Smoothing Feedback'), { anchor: 'middle' })}

    <!-- 修正量送回機台 -->
    <path d="${at('M744 90H764V228H36V90H46', 'M219 330H8V90H10')}" stroke="${BAD}" stroke-width="2.4" fill="none" class="anim-data-flow"/><path d="M${at(57, 20)} 90l-11 -5.500v11z" fill="${BAD}"/>
    ${narrow ? rowsOf(112, 272, l('⇦ 未校準示例：\n下一批蝕刻 -1.2s\n或調整沉積氣體流量 ⇦', '⇦ Uncalibrated example:\nnext-run etch -1.2s or\ndeposition gas-flow trim ⇦').split('\n'), { fill: WARM, weight: 750, anchor: 'middle' }, 19)
      : tx(400, 248, l('⇦ 未校準示例：下一批蝕刻 -1.2s 或調整沉積氣體流量 ⇦', '⇦ Uncalibrated example: next-run etch -1.2s or deposition gas-flow trim ⇦'), { fill: WARM, weight: 750, anchor: 'middle' })}

    <!-- 逐批結果：線寬從偏細回到目標，修正量一批一批加上去 -->
    ${box(['#f8fafc', '#cbd5e1'], at(28, 4), TOP, at(744, 392), 216, 4)}
    ${line(`M${X0} ${TY}H${X1}`, TEAL, 1.8, '6 4')}
    ${tx(X0 - at(12, 6), TY + 4.5, l('目標', 'Target'), { fill: TEAL, weight: 700, anchor: 'end' })}
    ${tx(NAME, TOP + 23, l('線寬', 'Line width'), { fill: BLUE, weight: 700 })}
    ${line('M' + lots.map((e, i) => `${LX(i)} ${WY(e).toFixed(1)}`).join('L'), BLUE, 2)}
    ${lots.map((e, i) => box('ox', LX(i) - 5 - (1 - e) * 5, WY(e) - 9, 10 + (1 - e) * 10, 18, 1, 1.6)).join('')}
    ${line(`M${X0} ${AY}H${X1}`, EDGE, 1.4)}
    ${tx(NAME, AY - at(18, 14), l('調整量', 'Adjustment'), { fill: WARM, weight: 700 })}
    ${lots.map((e, i) => i ? box(['#fdba74', BAD], LX(i) - BAR / 2, AY, BAR, adj(e)) : '').join('')}
    ${tx(at(128, 40), AY + 62, l('批次', 'Lot'), { anchor: 'end' })}${go(at(140, 47), AY + at(65, 58), at(160, 67), AY + at(65, 58), EDGE, 1.4)}`;
}

export function renderProcessControlObject(container, lang = 'zh') {
  const t = TEXTS[lang] || TEXTS.zh;
  const l = (zh, en) => (lang === 'en' ? en : zh);
  let activeTab = 'spc'; // 'spc' | 'cpk' | 'r2r'
  let spcMode = 'normal'; // 'normal' | 'shift' | 'drift'
  let cpkShift = 0.0;     // -1.5 ~ +1.5 σ
  let cpkSpread = 1.0;    // 0.6 ~ 1.8 mult

  function update() {
    let controlsHtml = '';
    let viewportHtml = '';
    let dashboardHtml = '';
    let footerNote = '';

    if (activeTab === 'spc') {
      let oocMessage = lang === 'en' ? 'Illustration: variation around the center line' : '示意：數據在中心線兩側波動';
      if (spcMode === 'shift') {
        oocMessage = lang === 'en' ? 'Nelson Rule 2: 9 consecutive points on one side' : 'Nelson 規則 2：連續 9 點在中心線同側';
      } else if (spcMode === 'drift') {
        oocMessage = lang === 'en' ? 'Nelson Rule 3: 6 consecutive points trending upward' : 'Nelson 規則 3：連續 6 點遞增';
      }

      // 窄版三個按鈕排滿 392 寬，按鈕加高好點
      const buttons = narrow => `
        <g transform="translate(${narrow ? '4 338' : '110 368'})">
          ${[
          { id: 'normal', zh: '正常受控', en: 'In-Control' },
          { id: 'shift', zh: '均值偏移', en: 'Mean Shift' },
          { id: 'drift', zh: '腔體磨損漂移', en: 'Tool Drift' }
        ].map((m, idx) => `
          <rect x="${idx * (narrow ? 133 : 160)}" y="0" width="${narrow ? 126 : 140}" height="${narrow ? 36 : 28}" rx="4"
                fill="${spcMode === m.id ? '#0284c7' : '#1e293b'}"
                stroke="${spcMode === m.id ? '#38bdf8' : '#475569'}"
                style="cursor: pointer;" data-spc-mode="${m.id}" role="button" tabindex="0" aria-pressed="${spcMode === m.id}" aria-label="${esc(lang === 'zh' ? m.zh : m.en)}"/>
          <text x="${narrow ? idx * 133 + 63 : idx * 160 + 70}" y="${narrow ? 22.5 : 18}" text-anchor="middle"
                fill="${spcMode === m.id ? '#ffffff' : '#94a3b8'}"
                font-size="13" font-weight="700" style="pointer-events: none;">${lang === 'zh' ? m.zh : m.en}</text>
        `).join('')}
        </g>`;
      viewportHtml = pair('ch17Spc', 420, l('SPC 休哈特管制圖與 Nelson 判異規則', 'SPC Shewhart Control Chart and Nelson Rules'), '0 8 400 370', narrow => drawSpc(l, { spcMode, oocMessage, buttons }, narrow));

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch17_metric_sigma}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">± 3σ (99.73%)</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? 'Normal-distribution control limits' : '自然常態分佈管制界限'}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch17_metric_ooc}</div>
          <div class="eng-obj-metric-value">${lang === 'en' ? '8 Nelson Rules' : 'Nelson 8 項規則'}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? 'Detect mean shifts, trends and abnormal cycles' : '靈敏捕捉均值位移、趨勢與週期異常'}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? 'Illustrative Hold Policy' : '示範暫停策略'}</div>
          <div class="eng-obj-metric-value" style="color: ${spcMode === 'normal' ? 'var(--semi-teal)' : '#ef4444'};">
            ${spcMode === 'normal' ? (lang === 'en' ? 'READY (Example)' : '就緒（示例）') : (lang === 'en' ? 'HOLD (Example)' : '鎖批（示例）')}
          </div>
          <div class="eng-obj-metric-note">${lang === 'en' ? 'Actual lot holds depend on the site response plan' : '實際批次暫停依現場異常處置計畫決定'}</div>
        </div>
      `;

      footerNote = t.ch17_spc_desc;
    } else if (activeTab === 'cpk') {
      const usl = 520;
      const lsl = 80;
      const target = 300;
      const baseSigma = 44;
      const curSigma = Math.max(15, baseSigma * cpkSpread);
      const curMean = target + cpkShift * baseSigma;
      const calcCp = ((usl - lsl) / (6 * curSigma)).toFixed(2);
      const calcCpk = Math.min((usl - curMean) / (3 * curSigma), (curMean - lsl) / (3 * curSigma)).toFixed(2);
      const isAcceptable = calcCpk >= 1.67;

      controlsHtml = `
        <div class="eng-obj-slider-panel">
          <div class="eng-obj-slider-item">
            <label for="ch17Shift">${t.physics_slider_shift}</label>
            <input type="range" class="eng-obj-range-input" id="ch17Shift" min="-1.5" max="1.5" step="0.1" value="${cpkShift}">
            <span class="eng-obj-slider-val">${cpkShift >= 0 ? '+' : ''}${cpkShift.toFixed(1)}σ</span>
          </div>
          <div class="eng-obj-slider-item">
            <label for="ch17Spread">${t.physics_slider_spread}</label>
            <input type="range" class="eng-obj-range-input" id="ch17Spread" min="0.6" max="1.8" step="0.1" value="${cpkSpread}">
            <span class="eng-obj-slider-val">${cpkSpread.toFixed(1)}×</span>
          </div>
          <div style="font-size: 11.5px; margin-left: auto;">
            Cpk = <strong style="color: ${isAcceptable ? 'var(--semi-teal)' : '#b91c1c'}; font-size: 14px;">${calcCpk}</strong>
          </div>
        </div>
      `;

      viewportHtml = pair('ch17Cpk', 448, l('製程能力 Cpk 常態分佈曲線', 'Process Capability Cpk Gaussian Distribution'), '0 8 400 428', narrow => drawCpk(l, { usl, lsl, target, curSigma, curMean, calcCp, calcCpk, isAcceptable }, narrow));

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? 'Current Process Capability Cpk' : '即時製程能力 Cpk'}</div>
          <div class="eng-obj-metric-value" style="color: ${isAcceptable ? 'var(--semi-teal)' : '#ef4444'};">${calcCpk}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? 'Illustrative capability threshold ≥ 1.67' : '示範能力門檻 ≥ 1.67'}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? 'Potential Process Capability Cp' : '潛在製程能力 Cp'}</div>
          <div class="eng-obj-metric-value">${calcCp}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? 'Dispersion-based capability, excluding mean shift' : '不考慮中心偏移之離散度極限'}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? 'Illustrative Disposition' : '示範處置狀態'}</div>
          <div class="eng-obj-metric-value" style="color: ${isAcceptable ? 'var(--semi-teal)' : '#ef4444'};">
            ${isAcceptable ? (lang === 'en' ? 'PASS (Example)' : '放行（示例）') : (lang === 'en' ? 'HOLD (Example)' : '鎖批（示例）')}
          </div>
          <div class="eng-obj-metric-note">${lang === 'en' ? 'Illustration only; no MES release or tool interlock' : '僅示意判定，未連接 MES 放行或機台閉鎖'}</div>
        </div>
      `;

      footerNote = t.ch17_cpk_desc;
    } else if (activeTab === 'r2r') {
      viewportHtml = pair('ch17R2r', 500, l('R2R 批次間閉環回饋控制', 'Run-to-Run Closed-Loop Feedback Control'), '0 14 400 614', narrow => drawR2r(l, narrow));

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? 'Closed-Loop Control Algorithm' : '閉環控制演算法'}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">EWMA (λ = 0.3)</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? 'Uncalibrated example λ; response/noise trade-off' : 'λ 為未校準示例；反映響應與雜訊濾除的取捨'}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? 'Assumed Drift Suppression' : '假設腔體漂移抑制率'}</div>
          <div class="eng-obj-metric-value">&gt; 90%</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? 'Uncalibrated assumption for polymer-related aging; not a measured result' : '聚合物沉積老化情境的未校準假設，非實測成效'}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? 'Assumed Response Cycle' : '假設控制響應週期'}</div>
          <div class="eng-obj-metric-value">${lang === 'en' ? '1 Run (Assumed)' : '1 批（假設）'}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? 'Uncalibrated example of recipe updates between lots' : '批次間更新配方的未校準示例'}</div>
        </div>
      `;

      footerNote = t.ch17_r2r_desc;
    }

    renderEngineeringCard(container, `
      <section class="eng-obj-card" aria-labelledby="engObjCh17Title">
        <header class="eng-obj-header">
          <div class="eng-obj-badge-row">
            <span class="eng-obj-badge">${t.badge_prefix} · CH 17</span>
            <span class="eng-obj-status">${t.live_sim}</span>
          </div>
          <h2 class="eng-obj-title" id="engObjCh17Title">${t.ch17_title}</h2>
          <p class="eng-obj-subtitle">${t.ch17_sub}</p>
        </header>

        <div class="eng-obj-controls">
          <div class="eng-obj-tab-group" role="group" aria-label="${lang === 'en' ? 'Engineering views' : '工程圖視圖'}">
            <button type="button" class="eng-obj-tab ${activeTab === 'spc' ? 'is-active' : ''}" data-tab="spc" aria-pressed="${activeTab === 'spc'}">${t.ch17_tab_spc}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'cpk' ? 'is-active' : ''}" data-tab="cpk" aria-pressed="${activeTab === 'cpk'}">${t.ch17_tab_cpk}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'r2r' ? 'is-active' : ''}" data-tab="r2r" aria-pressed="${activeTab === 'r2r'}">${t.ch17_tab_r2r}</button>
          </div>
          ${controlsHtml}
        </div>

        <div class="eng-obj-viewport">
          ${viewportHtml}
        </div>

        <div class="eng-obj-dashboard">
          ${dashboardHtml}
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'SPC, Cpk & APC Concepts' : 'SPC 判異、Cpk 與 APC 概念'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: var(--semi-teal);">${lang === 'en' ? 'Nelson Rules · Cpk ≥ 1.67 (Example)' : 'Nelson 規則 · Cpk ≥ 1.67 (示例)'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'Nelson detection, illustrative Cpk threshold; APC: R2R feedback/feedforward, FDC, VM, PdM' : 'Nelson 判異、示範 Cpk 門檻；APC：R2R 回饋前饋、FDC、VM、PdM'}</div>
          </div>
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Cpk & EWMA Relations' : 'Cpk 與 EWMA 關係式'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #0284c7;">Cpk = min[(USL-μ)/3σ, (μ-LSL)/3σ]<br>z<sub>t</sub> = λy<sub>t</sub>+(1-λ)z<sub>t-1</sub></div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'Automotive/3D KGD capability context; EWMA lot feedback and FDC Mahalanobis T²' : '車規／3D KGD 能力管理情境；EWMA 批次回饋與 FDC 馬氏距離 T²'}</div>
          </div>
                  <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Failure Diagnostics & OCAP' : '現場異常診斷與防呆（異常與 OCAP）'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #d97706;">${lang === 'en' ? 'Anti-Tampering · R2R Gate · FDC T²/Q' : '防過度調機 · R2R 離群值閘門 · FDC 異常指標（T²/Q）'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'OCAP concepts: limit overadjustment, gate R2R outliers, adapt FDC baselines after PM' : 'OCAP 概念：限制過度調機、R2R 離群值閘門、PM 後 FDC 基準自適應'}</div>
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

    container.querySelectorAll('[data-spc-mode]').forEach(btn => {
      const selectState = () => {
        const restoreFocus = btn === btn.ownerDocument.activeElement;
        spcMode = btn.getAttribute('data-spc-mode');
        update();
        // 寬版與手機版各有一組按鈕，焦點回到看得見的那一個
        if (restoreFocus) [...container.querySelectorAll(`[data-spc-mode="${spcMode}"]`)].find(el => el.getClientRects().length)?.focus();
      };
      bindEngineeringEvent(btn, 'click', selectState);
      bindEngineeringEvent(btn, 'keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          selectState();
        }
      });
    });

    const shiftSlider = container.querySelector('#ch17Shift');
    if (shiftSlider) {
      bindEngineeringEvent(shiftSlider, 'input', (e) => {
        const restoreFocus = e.target === e.target.ownerDocument.activeElement;
        cpkShift = parseFloat(e.target.value);
        update();
        if (restoreFocus) container.querySelector('#ch17Shift')?.focus();
      });
    }
    const spreadSlider = container.querySelector('#ch17Spread');
    if (spreadSlider) {
      bindEngineeringEvent(spreadSlider, 'input', (e) => {
        const restoreFocus = e.target === e.target.ownerDocument.activeElement;
        cpkSpread = parseFloat(e.target.value);
        update();
        if (restoreFocus) container.querySelector('#ch17Spread')?.focus();
      });
    }
  }

  update();
}

/**
 * ══════════════════════════════════════════════════════════════════════════════
 * 16. Ch 19 WAT 劃線區參數測試與 CP 晶粒針測模型 (WAT & CP Die Sort)
 * ══════════════════════════════════════════════════════════════════════════════
 */
export { renderProcessControlObject as render };
