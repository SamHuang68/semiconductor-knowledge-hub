import { renderEngineeringCard, bindEngineeringEvent, registerEngineeringCleanup, disposeEngineeringObject } from '../engineering-object-controls.js';
import { esc, svgTextLines, TEXTS } from './shared.js';

import { SLATE, TEAL, WARM, GREEN, box, shape, dot, line, go, bad, foup, machine } from '../pictorials/scenes.js';

// 穿無塵衣的人：(x, y) 是腳底中央，dir 是手伸出的方向（1 右、-1 左）
const person = (x, y, dir = 1) => `<g transform="translate(${x} ${y}) scale(${dir} 1)">${shape(['#ffffff', SLATE], 'M-13 0V-30Q-13 -42 0 -42Q13 -42 13 -30V0H3V-16H-3V0Z', 1.4)
  + shape(['#ffffff', SLATE], 'M6 -36L27 -28V-22L6 -26Z', 1.4) + dot(['#ffffff', SLATE], 0, -51, 10, 1.4) + box('glass', -3, -55, 12, 6, 2.5)}</g>`;
const clipboard = (x, y) => box(['#ffffff', SLATE], x, y, 18, 24, 2) + box('dark', x + 5, y - 3, 8, 5, 1) + [7, 12, 17].map(d => line(`M${x + 4} ${y + d}h10`, SLATE, 1.2)).join('');
const lock = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${line('M-6 0V-6A6 6 0 0 1 6 -6V0', WARM, 2.6)}${box(['#fdba74', WARM], -10, 0, 20, 15, 2.5, 1.6)}${line('M0 5V10', WARM, 2.4)}</g>`;
// 三色燈塔：lit 是亮著的那一格（0 紅、1 黃、2 綠）
const tower = (x, y, lit) => line(`M${x} ${y}V${y - 8}`, SLATE, 2) + [['#fee2e2', '#dc2626'], ['#fef3c7', '#f59e0b'], ['#dcfce7', '#16a34a']].map(([off, on], i) => box([i === lit ? on : off, SLATE], x - 5, y - 35 + i * 9, 10, 9, 1)).join('');
const rays = (x, y) => line(`M${x - 11} ${y - 7}l-9 -5M${x - 12} ${y}h-10M${x - 11} ${y + 7}l-9 5M${x + 11} ${y - 7}l9 -5M${x + 12} ${y}h10M${x + 11} ${y + 7}l9 5`, WARM, 2);
// 天車：吊在軌道下、夾著晶圓盒
const oht = (x, m) => box('dark', x - 17, 9, 34, 9, 2) + line(`M${x - 9} 18V26M${x + 9} 18V26`, SLATE, 1.6) + foup(x - 16, 24, 0.8, m);
// 碎成幾片的晶圓：斜看的橢圓被三道裂縫切開
const shattered = (x, y) => shape('si', `M${x - 40} ${y}Q${x - 36} ${y - 12} ${x - 12} ${y - 13}L${x - 8} ${y - 3}L${x - 16} ${y + 1}L${x - 13} ${y + 12}Q${x - 37} ${y + 10} ${x - 40} ${y}Z`)
  + shape('si', `M${x - 7} ${y - 15}Q${x + 20} ${y - 17} ${x + 34} ${y - 10}L${x + 14} ${y - 3}L${x - 2} ${y - 5}Z`) + shape('si', `M${x - 9} ${y + 2}L${x + 14} ${y + 1}L${x + 40} ${y - 6}Q${x + 44} ${y + 11} ${x + 12} ${y + 15}L${x - 8} ${y + 14}Z`);

// 四大情境的實景，每張 360 × 100
const SCENARIO_ART = [
  // 交接：兩班人站在看板兩側逐項對；看板上有一筆亮橘燈（卡住的批）
  () => box(['#ffffff', SLATE], 108, 4, 144, 84, 3, 1.6) + [16, 32, 48, 64].map((y, i) => box(i === 2 ? 'hot' : 'low', 118, y - 4, 16, 10, 2) + line(`M142 ${y + 1}H${[214, 204, 218, 196][i]}`, SLATE, 1.8)
    + dot(i === 2 ? [WARM, WARM] : ['#16a34a', '#15803d'], 238, y + 1, 4.5, 0.8)).join('') + line('M112 80H248', '#94a3b8', 1) + person(56, 96) + person(304, 96, -1) + clipboard(78, 56) + line('M20 97H340', SLATE, 1.6),
  // 急件：橘色晶圓盒走天車軌道，越過緩存倉直接到已預約、空著的裝載埠
  () => box('steel', 8, 46, 92, 50, 2) + [0, 1, 2].map(i => foup(14 + i * 28, 58, 0.62)).join('') + line('M4 6H356', SLATE, 4) + line('M4 6H356', '#ffffff', 1.2, '6 6') + oht(170, 'hot')
    + go(200, 40, 246, 40, WARM, 2.4) + line('M58 38V28Q58 22 66 22H140', TEAL, 1.6, '4 4') + box('steel', 290, 36, 64, 60, 3) + box(['#ffffff', SLATE], 300, 46, 42, 20, 2) + tower(344, 36, 2)
    + box('dark', 254, 82, 36, 6, 1) + `<rect x="259" y="50" width="28" height="30" rx="3" fill="none" stroke="${WARM}" stroke-width="1.6" stroke-dasharray="4 3"/>` + go(273, 34, 273, 48, WARM, 2),
  // 警報：紅燈亮，先把晶圓盒鎖住；破片留在腔體裡不動，先看真空計與反射波
  () => foup(20, 42, 1.25) + lock(45, 66, 1.25) + box('steel', 112, 42, 118, 54, 3) + box(['#ffffff', SLATE], 122, 50, 98, 38, 3) + shattered(171, 69) + tower(218, 42, 0) + rays(218, 12)
    + line('M230 50H262M230 80H262', SLATE, 1.6) + dot(['#ffffff', SLATE], 284, 42, 20, 1.6) + line('M271 50A15 15 0 1 1 297 50', SLATE, 1.4) + line('M284 42L296 34', WARM, 2.4) + dot(['#46566c', '#46566c'], 284, 42, 2.4, 0)
    + box(['#ffffff', SLATE], 262, 70, 86, 27, 3, 1.6) + line('M268 90H280L286 77L292 90L298 77L304 90L310 77L316 90L322 77L328 90H342', WARM, 1.8),
  // 壓線：時間條長度代表 4 小時上限，剩下的 15 分鐘就是最後十六分之一
  () => shape('water', 'M6 34H78V88H6Z') + shape(['none', SLATE], 'M4 24V90H80V24', 2) + [20, 32, 44, 56, 68].map(x => box('si', x - 2, 42, 4, 38, 1)).join('')
    + box('steel', 284, 10, 70, 86, 4) + box('hot', 296, 18, 46, 70, 6) + [30, 41, 52, 63, 74].map(y => line(`M304 ${y}h30`, '#334155', 3)).join('')
    + box('low', 98, 70, 150, 14) + box('hot', 248, 70, 10, 14) + line('M258 62V94', WARM, 2.4) + foup(224, 14, 1.2) + line('M102 77H244', '#ffffff', 1.6, '7 5') + go(264, 78, 281, 78, WARM, 2)
];

const HOURGLASS = () => shape(['#ffffff', SLATE], 'M536 12H604L574 62L604 112H536L566 62Z', 1.8) + shape('hot', 'M558 48H582L571 62H569ZM541 106Q570 74 599 106L601 110H539Z') + line('M570 60V90', WARM, 1.6, '2 3') + box('dark', 530, 6, 80, 7, 2) + box('dark', 530, 111, 80, 7, 2);
// 防呆的一格：i = 0 標籤對、門開；1 標籤不對、門鎖住
const pokaPanel = i => `${foup(18, 28, 1.7)}${box(['#ffffff', SLATE], 34, 66, 36, 18, 2)}${(i ? [0, 3, 6, 11, 14, 21, 25, 28] : [0, 5, 8, 14, 19, 22, 27]).map((x, k) => line(`M${38 + x} 70v10`, i ? '#c2410c' : '#334155', k % 3 ? 1.4 : 2.6)).join('')}
    ${line('M92 74H120', i ? WARM : TEAL, 2, '4 4')}${box('dark', 122, 58, 18, 32, 2)}${box('steel', 170, 12, 122, 104, 4)}${box(['#ffffff', SLATE], 184, 30, 60, 74, 2)}${i ? box('dark', 184, 30, 60, 74, 2) + lock(214, 60, 1.6) : box('dark', 184, 92, 60, 12, 2) + [44, 54, 64, 74].map(y => line(`M194 ${y}h40`, TEAL, 2.4)).join('')}
    ${line('M140 74H170', i ? WARM : TEAL, 2)}${box(['#ffffff', SLATE], 254, 30, 28, 22, 2)}${i ? line('M260 36l16 10m0 -10l-16 10', WARM, 2.2) : line('M260 41l6 6l11 -11', GREEN, 2.4)}`;

// 解碼卡的實景，每張 640 × 128
const JARGON_ART = {
  // 上一站做完，系統把整批鎖住，過不去下一站
  hold: () => line('M20 122H620', SLATE, 1.6) + machine(40, 44, 120, 78) + go(172, 84, 234, 84, TEAL, 2.6) + foup(256, 32, 2.2) + lock(300, 66, 2) + line('M360 84H420', WARM, 2.6, '7 6') + bad(440, 84, 15)
    + machine(490, 44, 120, 78, '#94a3b8') + line('M462 84H482', '#94a3b8', 2.4, '6 5'),
  // 晶圓在牙叉上碎裂，碎屑掉在腔體底部，也被抽進真空管路
  broken: () => box('steel', 210, 6, 300, 92, 5, 2) + box(['#ffffff', SLATE], 222, 16, 276, 72, 3) + box(['#ffffff', null], 206, 44, 20, 18) + box('dark', 26, 78, 74, 40, 3) + box('steel', 48, 44, 30, 34, 3) + box('steel', 60, 48, 250, 8, 3) + box('steel', 296, 48, 96, 5, 2)
    + `<g transform="translate(350 38) scale(1.15)">${shattered(0, 0)}</g>` + [[300, 78], [322, 70], [336, 82], [352, 74], [374, 81], [392, 68], [404, 80], [420, 74], [438, 82], [452, 72], [283, 83], [466, 82]].map(([x, y], i) => shape([WARM, null], `M${x} ${y}l4 ${i % 2 ? 1 : -2}l1 4l-5 1z`)).join('')
    + shape('steel', 'M446 88H466V108H560V96H620V122H446Z') + [[456, 98], [470, 115], [498, 114], [526, 116], [554, 114], [584, 108]].map(([x, y]) => shape([WARM, null], `M${x} ${y}l4 -1l1 4l-5 1z`)).join(''),
  // 等得越久，表面氧化層越厚；橘線是核定上限
  qtime: () => [[20, 2], [190, 6], [360, 11]].map(([x, h]) => box('si', x, 50, 130, 34) + box('ox', x, 50 - h, 130, h)).join('') + [[40, 14], [88, 20], [126, 12]].map(([x, y]) => [0, 170, 340].map(d => dot('low', x + d, y, 3.4)).join('')).join('')
    + go(156, 60, 184, 60) + go(326, 60, 354, 60) + box('low', 20, 102, 470, 12) + line('M20 108H474', '#ffffff', 1.4, '7 5') + box('hot', 470, 102, 20, 12) + line('M490 94V122', WARM, 2.6)
    + HOURGLASS(),
  // 標籤對得上才開門；對不上，門就是不開
  poka: () => [0, 330].map((d, i) => `<g transform="translate(${d} 0)">${pokaPanel(i)}</g>`).join('') + line('M311 8V120', '#cbd5e1', 1.4)
};

// 解碼卡的手機窄版，每張 400 寬；同一批零件換位置，後面的數字是高度
const JARGON_NARROW = {
  hold: [126, () => line('M4 122H396', SLATE, 1.6) + machine(4, 44, 88, 78) + go(98, 84, 124, 84, TEAL, 2.6) + foup(130, 32, 2.2) + lock(174, 66, 2) + line('M226 84H244', WARM, 2.6, '7 6') + bad(263, 84, 15)
    + machine(308, 44, 88, 78, '#94a3b8') + line('M284 84H301', '#94a3b8', 2.4, '6 5')],
  broken: [126, () => box('steel', 88, 6, 272, 92, 5, 2) + box(['#ffffff', SLATE], 100, 16, 248, 72, 3) + box(['#ffffff', null], 84, 44, 20, 18) + box('dark', 4, 78, 66, 40, 3) + box('steel', 22, 44, 30, 34, 3) + box('steel', 32, 48, 136, 8, 3) + box('steel', 160, 48, 92, 5, 2)
    + `<g transform="translate(212 38) scale(1.15)">${shattered(0, 0)}</g>` + [[162, 78], [184, 70], [198, 82], [214, 74], [236, 81], [254, 68], [266, 80], [282, 74], [300, 82], [314, 72], [145, 83], [328, 82]].map(([x, y], i) => shape([WARM, null], `M${x} ${y}l4 ${i % 2 ? 1 : -2}l1 4l-5 1z`)).join('')
    + shape('steel', 'M308 88H328V106H396V122H308Z') + [[318, 98], [330, 113], [346, 111], [362, 114], [380, 111]].map(([x, y]) => shape([WARM, null], `M${x} ${y}l4 -1l1 4l-5 1z`)).join('')],
  qtime: [126, () => [[4, 2], [109, 6], [214, 11]].map(([x, h]) => box('si', x, 50, 78, 34) + box('ox', x, 50 - h, 78, h)).join('') + [[18, 14], [44, 20], [64, 12]].map(([x, y]) => [4, 109, 214].map(d => dot('low', x + d, y, 3.4)).join('')).join('')
    + go(86, 62, 105, 62) + go(191, 62, 210, 62) + box('low', 4, 102, 272, 12) + line('M4 108H262', '#ffffff', 1.4, '7 5') + box('hot', 276, 102, 16, 12) + line('M292 94V122', WARM, 2.6)
    + `<g transform="translate(-218 0)">${HOURGLASS()}</g>`],
  poka: [276, () => [0, 1].map(i => `<g transform="translate(12 ${i * 144 - 10}) scale(1.21)">${pokaPanel(i)}</g>`).join('') + line('M4 137H396', '#cbd5e1', 1.4)]
};

export function renderFabJargonDecoderObject(container, lang = 'zh') {
  const t = TEXTS[lang] || TEXTS.zh;
  const tx = (zh, en) => lang === 'en' ? en : zh;
  const wrap = (text, width) => {
    if (lang !== 'en') return text;
    const lines = [''];
    for (const word of text.split(' ')) {
      const last = lines.length - 1;
      if (lines[last] && lines[last].length + word.length + 1 > width) lines.push(word);
      else lines[last] += (lines[last] ? ' ' : '') + word;
    }
    return lines.join('\n');
  };
  // 手機窄版的折行：中文逐字、英數與括號內的詞整串算，標點不放在行首；寬度以 13.5 級字的單位計
  const fold = (text, width) => text.split('\n').flatMap(part => {
    const lines = [''];
    let used = 0;
    for (const token of part.match(/[ -~]+(?:[，。；、：）]*)|[（「]*[^ -~](?:[，。；、：）」]*)/g) || []) {
      for (const word of token.match(/\S+\s*|\s+/g)) {
        const size = [...word].reduce((sum, c) => sum + (c > '⺀' ? 13.5 : c === ' ' ? 3.8 : 7.4), 0);
        if (used && used + size - (word.endsWith(' ') ? 3.8 : 0) > width) { lines.push(word); used = size; } else { lines[lines.length - 1] += word; used += size; }
      }
    }
    return lines.map(l => l.trim());
  }).join('\n');
  let activeTab = 'scenarios'; // 'scenarios' | 'culture' | 'decoder'
  let selectedJargon = 'hold';

  function update() {
    let viewportHtml = '';
    let dashboardHtml = '';
    let footerNote = '';

    if (activeTab === 'scenarios') {
      const scenarios = [
        [tx("1. 四班二輪交接班 (Shift Handover)", "1. Four-Team, Two-Shift Handover"), tx("「卡批狀況與機台 Alarm 請務必逐項交接」", "\"Hand over every held lot and tool alarm.\""),
          tx("• 交代在線 WIP、當機機台 (Tool Down) 與等待 PM", "• Review WIP, down tools and pending PM"), tx("• 確認 Hot Lot (急件批) 當前站點與天車優先級", "• Confirm hot-lot station and transport priority"), tx("✓ 核心原則：不留隱患給下一班，交接不清是最大殺手", "✓ Principle: leave no unresolved risk unreported")],
        [tx("2. 帶線跑貨 (Lot Expediting)", "2. Lot Expediting"), tx("「這批 Super Hot Run 客戶在催，一路綠燈通行」", "\"The customer needs this super-hot lot expedited.\""),
          tx("• OHT 天車插隊搶先搬運，不進 Stocker 緩存倉", "• Prioritize OHT moves and bypass stocker buffering"), tx("• 預先預約機台 Load Port，到站零等待直接進機", "• Reserve the load port for direct loading on arrival"), tx("✓ 核心指標：極限壓縮 Cycle Time (生產週期)", "✓ Metric: minimize cycle time")],
        [tx("3. 機台警報排除 (Tool Alarm)", "3. Tool Alarm Response"), tx("「Alarm 狂響先下 Hold，絕對不要盲目按 Clear。」", "\"Hold first; never clear an alarm blindly.\""),
          tx("• 檢查真空值 (Vacuum)、射頻反射波 (Reflected Power)", "• Check vacuum and reflected RF power"), tx("• 若懷疑破片 (Wafer Breakage) 立即停機，不可移動晶圓", "• Suspected wafer break: stop; do not move wafers"), tx("✓ 核心原則：保全現場第一證據，啟動 OCAP 流程", "✓ Preserve evidence and initiate OCAP")],
        [tx("4. Q-Time 逾時壓線 (Q-Time Rush)", "4. Q-Time Rush"), tx("示例：Q-Time 剩 15 分鐘，依規定調度", "Example: 15 min remain; follow dispatch rules."),
          tx("• 清洗至進爐上限示例：4 小時，依製程核定", "• Example clean-to-furnace limit: 4 h; validate."), tx("• 倒數可觸發 MES 優先調度，依現場設定", "• MES priority dispatch depends on configuration."), tx("✓ 逾時 1 秒示例：鎖批，依核准程序評估重洗", "✓ Example: 1 s overdue; hold; assess reclean.")]
      ];
      viewportHtml = `
        <svg viewBox="0 0 800 500" data-phone="13 9 382 238; 405 9 382 238; 13 253 382 238; 405 253 382 238" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${tx('晶圓廠現場高頻真實情境圖', 'Fab High-Frequency Real Scenarios')}">
          ${scenarios.map(([title, quote, a, b, rule], i) => `
            <g transform="translate(${14 + (i % 2) * 392}, ${10 + Math.floor(i / 2) * 244})">
              <rect x="0" y="0" width="380" height="236" rx="6" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
              <text x="12" y="23" fill="#0f172a" font-size="14" font-weight="800">${title}</text>
              <g transform="translate(10, 34)">${SCENARIO_ART[i]()}</g>
              <text x="12" y="157" fill="#9a3412" font-size="13" font-weight="750">${quote}</text>
              <text x="12" y="179" fill="#334155" font-size="13">${a}</text>
              <text x="12" y="199" fill="#334155" font-size="13">${b}</text>
              <text x="12" y="222" fill="#0f766e" font-size="13" font-weight="700">${rule}</text>
            </g>`).join('')}
        </svg>
      `;

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.app_jargon_metric_jargons}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">${tx("43 筆道地行話", "43 fab expressions")}</div>
          <div class="eng-obj-metric-note">${tx("台積電/聯電/世界先進晶圓廠原味術語", "Terms used in TSMC, UMC and VIS fab contexts")}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.app_jargon_metric_shifts}</div>
          <div class="eng-obj-metric-value">${tx("四班二輪 (12hr)", "Four teams, two shifts (12hr)")}</div>
          <div class="eng-obj-metric-note">${tx("日班 07:30-19:30 · 夜班 19:30-07:30", "Day 07:30–19:30 · Night 19:30–07:30")}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.app_jargon_metric_poka}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-teal);">${tx("零疏失 (Zero Error)", "Zero Error")}</div>
          <div class="eng-obj-metric-note">${tx("黑話是現場最簡潔的抗失誤通訊協議", "Fab jargon is concise communication for error prevention")}</div>
        </div>
      `;

      footerNote = t.app_jargon_scenarios_desc;
    } else if (activeTab === 'culture') {
      // 窄版：鐘面放大到滿寬，兩組交接的人移到下方，用線接回鐘面左右的交接點
      const narrowHandover = (x, side, label) => `
            ${line(`M${200 + side * 170} 212H${200 + side * 190}V430H${200 + side * tx(149, 160)}`, '#c2410c', 1.6)}
            <g transform="translate(${x}, 196)">
              <g transform="translate(0, 322) scale(1.25)">${person(-38, 0) + person(38, 0, -1) + clipboard(-9, -42) + line('M-66 1H66', SLATE, 1.4)}</g>
              <text x="0" y="239" text-anchor="middle" fill="#9a3412" font-size="14" font-weight="800">${label}</text>
            </g>`;
      const handover = (x, label) => `
            <g transform="translate(${x}, 0)">
              <g transform="translate(0, 236) scale(1.25)">${person(-38, 0) + person(38, 0, -1) + clipboard(-9, -42) + line('M-66 1H66', SLATE, 1.4)}</g>
              <text x="0" y="262" text-anchor="middle" fill="#9a3412" font-size="14" font-weight="800">${label}</text>
            </g>`;
      const clock = `
            <path d="M-148 0A148 148 0 0 1 148 0H118A118 118 0 0 0 -118 0Z" fill="#fde68a" stroke="#b45309" stroke-width="1.5"/>
            <path d="M148 0A148 148 0 0 1 -148 0H-118A118 118 0 0 0 118 0Z" fill="#a7c4dd" stroke="#1e3a5f" stroke-width="1.5"/>
            <!-- 每小時一格；整點離 07:30 半格 -->
            ${Array.from({ length: 24 }, (_, i) => `<path d="M0 -118V-${i % 6 === 4 ? 110 : 113}" transform="rotate(${i * 15 + 7.5})" stroke="#64748b" stroke-width="1.4"/>`).join('')}
            <!-- 太陽與月亮 -->
            ${dot(['#f59e0b', '#9a3412'], 0, -133, 7, 1.4)}${line(Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return `M${(9.5 * Math.cos(a)).toFixed(1)} ${(-133 + 9.5 * Math.sin(a)).toFixed(1)}L${(12.5 * Math.cos(a)).toFixed(1)} ${(-133 + 12.5 * Math.sin(a)).toFixed(1)}`; }).join(''), '#9a3412', 1.6)}
            <path d="M4 123A10.5 10.5 0 1 0 9 138A8.5 8.5 0 0 1 4 123Z" fill="#ffffff" stroke="#1e3a5f" stroke-width="1.4"/>
            <text x="0" y="-62" text-anchor="middle" fill="#334155" font-size="13">${svgTextLines(tx("晨會 · 帶線 ·\n異常批處置 · 製程實驗 (Split)", "Morning meeting · Expedite ·\nExcursions · Splits"), 0, -62, 18)}</text>
            <text x="0" y="58" text-anchor="middle" fill="#334155" font-size="13">${svgTextLines(tx("全力跑貨 · 機台 PM 定期保養 ·\n突發除錯", "Production · Tool PM ·\nTroubleshooting"), 0, 58, 18)}</text>
            <!-- 兩個交接點落在日夜交界 -->
            <circle cx="-133" cy="0" r="11" fill="#c2410c" stroke="#ffffff" stroke-width="2.5"/>
            <circle cx="133" cy="0" r="11" fill="#c2410c" stroke="#ffffff" stroke-width="2.5"/>
            <circle cx="0" cy="0" r="31" fill="#ffffff" stroke="#0f766e" stroke-width="2"/>
            <text x="0" y="5" text-anchor="middle" fill="#115e59" font-size="14" font-weight="800">${lang === 'en' ? svgTextLines('365\ndays', 0, -3, 16) : '365天'}</text>
`;
      viewportHtml = `
        <svg viewBox="0 0 800 416" data-phone="0 6 400 516" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${tx('晶圓廠 24 小時四班二輪作息時鐘圖', 'Fab 24 Hours Shift Roster Clock')}">
          <g class="wide-only">
          <text x="400" y="26" text-anchor="middle" fill="#9a3412" font-size="15" font-weight="800">${tx("日班 (Day Shift) 07:30 ~ 19:30", "Day Shift 07:30 ~ 19:30")}</text>
          <!-- 24 小時鐘面：左 07:30、右 19:30，上半圈日班、下半圈夜班 -->
          <g transform="translate(400, 208)">
            ${clock}
          </g>
          ${handover(150, tx("07:30 早交接", "07:30 Handover"))}
          ${handover(650, tx("19:30 晚交接", "19:30 Handover"))}
          <text x="400" y="394" text-anchor="middle" fill="#075985" font-size="15" font-weight="800">${tx("夜班 (Night Shift) 19:30 ~ 07:30", "Night Shift 19:30 ~ 07:30")}</text>
          </g>
          <g class="phone-only">
          <text x="200" y="22" text-anchor="middle" fill="#9a3412" font-size="15" font-weight="800">${tx("日班 (Day Shift) 07:30 ~ 19:30", "Day Shift 07:30 ~ 19:30")}</text>
          ${narrowHandover(100, -1, tx("07:30 早交接", "07:30 Handover"))}
          ${narrowHandover(300, 1, tx("19:30 晚交接", "19:30 Handover"))}
          <g transform="translate(200, 212) scale(1.2)">
            ${clock}
          </g>
          <text x="200" y="409" text-anchor="middle" fill="#075985" font-size="15" font-weight="800">${tx("夜班 (Night Shift) 19:30 ~ 07:30", "Night Shift 19:30 ~ 07:30")}</text>
          </g>
        </svg>
      `;

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${tx("全年運轉時數", "Annual Operating Hours")}</div>
          <div class="eng-obj-metric-value">${tx("8,760 小時", "8,760 hours")}</div>
          <div class="eng-obj-metric-note">${tx("全年無休 · 即使農曆新年亦全速生產", "Year-round production, including Lunar New Year")}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${tx("交接黃金 30 分鐘", "30-Minute Handover")}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">${tx("資訊 100% 傳遞", "100% information transfer")}</div>
          <div class="eng-obj-metric-note">${tx("口頭 + 電子交接簿 (E-Logbook) 雙重覆核", "Cross-check verbal and electronic logbook records")}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${tx("無塵服穿戴規範", "Cleanroom Gowning")}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-teal);">${tx("&lt; 3 分鐘完成", "Complete in &lt; 3 minutes")}</div>
          <div class="eng-obj-metric-note">${tx("防靜電連身服 + 護目鏡 + 雙層乳膠手套", "Antistatic coverall, goggles and double latex gloves")}</div>
        </div>
      `;

      footerNote = t.app_jargon_culture_desc;
    } else {
      // decoder 模式
      const jargons = {
        hold: { name: tx("卡批 / Hold 批", "Hold lot"), real: tx("系統級凍結晶圓批號，防止問題晶圓流入下一道站點", "System hold prevents the affected wafer lot from advancing to the next operation."), risk: tx("延遲處置可能造成下游缺料或 Q-Time 逾時；\n是否重工或報廢須依核准程序評估。", "Delayed action may starve downstream tools or cause Q-time expiry; evaluate rework or scrap under the approved disposition procedure.") },
        broken: { name: tx("破片 (Wafer Break)", "Wafer break"), real: tx("晶圓在機械手臂搬運或腔體內碎裂成碎片", "A wafer fractures during robotic handling or inside a process chamber."), risk: tx("極度重大異常：電漿腔體與全線真空管道面臨微粒污染，需停機 PM 清機數天", "A severe excursion: particle contamination in chambers and vacuum lines may require days of cleaning downtime.") },
        qtime: { name: tx("壓線 (Q-Time Excursion)", "Q-time excursion"), real: tx("兩道工序等待時間即將超過製程核定上限（如清洗至氧化）", "The wait between steps, such as cleaning and oxidation, approaches its qualified process limit."), risk: tx("依表面處理、環境與後續製程，等待可能增加氧化或污染風險；\n逾時鎖批並依核准程序處置。", "Waiting may raise oxidation or contamination risk; effects depend on surface, ambient and next process. Hold for approved disposition.") },
        poka: { name: tx("防呆 (Poka-Yoke)", "Poka-yoke"), real: tx("機台透過條碼、RFID 與配方版本連鎖，阻絕一切人為操作失誤", "Barcode, RFID and recipe-version interlocks are intended to prevent operator errors."), risk: tx("嚴禁任何人私自繞過防呆開門，這是晶圓廠的最高天條", "Never bypass an interlock or open a tool without authorization.") }
      };
      const cur = jargons[selectedJargon] || jargons.hold;
      const motto = tx("晶圓廠黑話不是無聊的密碼，而是千錘百鍊、防止百萬美元損失的工業安全防線", "Fab terminology communicates safeguards against costly failures");
      // 窄版畫在圖框下方（y 500 起），按鈕只有一組、直排時搬成兩列；高度跟著折行數走
      const [artHeight, drawNarrow] = JARGON_NARROW[selectedJargon], note = (y, title, text, ink, bar) => {
        const lines = fold(text, 378), height = 27 + lines.split('\n').length * 18;
        return [y + height + 10, `<rect x="4" y="${y}" width="3" height="${height}" fill="${bar}"/><text x="16" y="${y + 13}" fill="${ink}" font-size="13.5" font-weight="750">${title}</text><text x="16" y="${y + 35}" fill="#334155" font-size="13.5">${svgTextLines(lines, 16, y + 35, 18)}</text>`];
      };
      const [riskTop, real] = note(540 + artHeight, tx("工程實質真義：", "Engineering Meaning:"), cur.real, '#0f766e', '#0f766e'), [mottoTop, risk] = note(riskTop, tx("背後物理與品質風險：", "Physical and Quality Risks:"), cur.risk, '#9a3412', '#c2410c');
      const mottoLines = lang === 'en' ? motto : motto.replace('，', '，\n'), narrowHeight = mottoTop + mottoLines.split('\n').length * 17 + 6 - 500;

      viewportHtml = `
        <svg viewBox="0 0 800 420" data-phone="54 15 167 34 + 229 15 167 34; 404 15 167 34 + 579 15 167 34; 0 500 400 ${narrowHeight}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${tx('半導體晶圓廠現場黑話解碼器', 'Interactive Fab Jargon Decoder')}">
          <!-- 上方黑話切換按鈕 -->
          <g transform="translate(55, 16)">
            ${Object.keys(jargons).map((k, i) => `
              <g class="jargon-btn" data-jargon="${k}" role="button" tabindex="0" aria-pressed="${selectedJargon === k}" aria-label="${esc(jargons[k].name)}" style="cursor: pointer;" transform="translate(${i * 175}, 0)">
                <rect x="0" y="0" width="165" height="32" rx="4" fill="${selectedJargon === k ? '#0f766e' : '#ffffff'}" stroke="${selectedJargon === k ? '#115e59' : '#94a3b8'}" stroke-width="1.5"/>
                <text x="82" y="21" text-anchor="middle" fill="${selectedJargon === k ? '#ffffff' : '#334155'}" font-size="13" font-weight="750">${lang === 'en' ? jargons[k].name : jargons[k].name.split(' ')[0]}</text>
              </g>
            `).join('')}
          </g>

          <g class="phone-only">
            <text x="4" y="521" fill="#0f172a" font-size="${lang === 'en' ? 17 : 18}" font-weight="800">${tx("現場口頭語", "Fab expression")}: ${cur.name}</text>
            <g transform="translate(0, 534)">${drawNarrow()}</g>
            ${real}${risk}
            <text x="200" y="${mottoTop + 12}" text-anchor="middle" fill="#475569" font-size="13">${svgTextLines(mottoLines, 200, mottoTop + 12)}</text>
          </g>
          <g class="wide-only">
          <text x="80" y="82" fill="#0f172a" font-size="18" font-weight="800">${tx("現場口頭語", "Fab expression")}: ${cur.name}</text>
          <!-- 實景：這句話發生時現場的樣子 -->
          <g transform="translate(80, 98)">${JARGON_ART[selectedJargon]()}</g>

          <rect x="80" y="246" width="3" height="54" fill="#0f766e"/>
          <text x="94" y="258" fill="#0f766e" font-size="13.5" font-weight="750">${tx("工程實質真義：", "Engineering Meaning:")}</text>
          <text x="94" y="279" fill="#334155" font-size="13.5">${svgTextLines(wrap(cur.real, 96), 94, 279, 17)}</text>
          <rect x="80" y="314" width="3" height="54" fill="#c2410c"/>
          <text x="94" y="326" fill="#9a3412" font-size="13.5" font-weight="750">${tx("背後物理與品質風險：", "Physical and Quality Risks:")}</text>
          <text x="94" y="347" fill="#334155" font-size="13.5">${svgTextLines(wrap(cur.risk, 96), 94, 347, 17)}</text>
          <text x="400" y="402" text-anchor="middle" fill="#475569" font-size="13">${motto}</text>
          </g>
        </svg>
      `;

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${tx("現場黑話術語分類", "Fab Jargon Category")}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">${cur.name.split('/')[0]}</div>
          <div class="eng-obj-metric-note">${tx("即時直擊晶圓廠日常真實語境", "Everyday production-floor context")}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${tx("風險層級", "Risk Level")}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-teal);">${tx("Critical 安全／良率", "Critical: Safety / Yield")}</div>
          <div class="eng-obj-metric-note">${tx("牽一髮動全身的製造防護線", "Manufacturing safeguards protect interconnected operations")}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${tx("對應標準作業書", "Related Procedures")}</div>
          <div class="eng-obj-metric-value">${tx("晶圓廠 SOP / OCAP 規範", "Fab SOP / OCAP")}</div>
          <div class="eng-obj-metric-note">${tx("每一句黑話都有對應的嚴格作業規程", "Consult the corresponding formal operating procedure")}</div>
        </div>
      `;

      footerNote = t.app_jargon_scenarios_desc;
    }

    renderEngineeringCard(container, `
      <section class="eng-obj-card" aria-labelledby="engObjJargonTitle">
        <header class="eng-obj-header">
          <div class="eng-obj-badge-row">
            <span class="eng-obj-badge">${t.badge_prefix} · ${tx('附錄 B', 'APPENDIX B')}</span>
            <span class="eng-obj-status">${t.live_sim}</span>
          </div>
          <h2 class="eng-obj-title" id="engObjJargonTitle">${t.app_jargon_title}</h2>
          <p class="eng-obj-subtitle">${t.app_jargon_sub}</p>
        </header>

        <div class="eng-obj-controls">
          <div class="eng-obj-tab-group" role="group" aria-label="${tx('工程圖視圖', 'Engineering views')}">
            <button type="button" class="eng-obj-tab ${activeTab === 'scenarios' ? 'is-active' : ''}" data-tab="scenarios" aria-pressed="${activeTab === 'scenarios'}">${t.app_jargon_tab_scenarios}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'culture' ? 'is-active' : ''}" data-tab="culture" aria-pressed="${activeTab === 'culture'}">${t.app_jargon_tab_culture}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'decoder' ? 'is-active' : ''}" data-tab="decoder" aria-pressed="${activeTab === 'decoder'}">${t.app_jargon_tab_decoder}</button>
          </div>
        </div>

        <div class="eng-obj-viewport">
          ${viewportHtml}
        </div>

        <div class="eng-obj-dashboard">
          ${dashboardHtml}
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Lot State & Handover Clauses' : '批次狀態機與交接條例 (Jargon)'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: var(--semi-teal);">${lang === 'en' ? 'Run/Hold · Season · War-Room · KGD' : 'Run/Hold · Season · War-Room · KGD'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'Covers Lot state machine, chamber qual, excursion war-room & 3D KGD jargon' : '涵蓋 Lot 生命週期、開腔養腔復機、章魚防堵會診與 3D 封裝現場行話'}</div>
          </div>
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Fab Queueing & Q-Time Teaching Conditions' : '批次排隊與 Q-Time 鎖批教學條件'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #0284c7;">${lang === 'en' ? 't_wait < t_Q-Time · P(commonality) < 10^-3' : 't_wait < t_Q-Time · P(commonality) < 10^-3'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'Configure Q-time holds and RTD by approved procedures; validate commonality decisions. Displayed thresholds are teaching examples.' : 'Q-Time 鎖批與 RTD 依核准流程配置；共性判定須驗證，表列門檻為教學示例。'}</div>
          </div>
                  <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Failure Diagnostics & OCAP' : '現場異常診斷與防呆（異常與 OCAP）'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #d97706;">${lang === 'en' ? 'Hold/OCAP · Octopus · Rework vs Scrap' : '卡批／OCAP · 章魚防堵 · 重工與報廢判定'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'Unites floor alarm jargon, Octopus containment, photo rework & MRB triage' : '串聯現場告警行話、戰情室章魚圍堵、黃光重工與 MRB 跨部門處置標準動作'}</div>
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

    container.querySelectorAll('.jargon-btn').forEach(btn => {
      const selectJargon = () => {
        const key = btn.getAttribute('data-jargon');
        selectedJargon = key;
        update();
        container.querySelector(`[data-jargon="${key}"]`)?.focus?.();
      };
      bindEngineeringEvent(btn, 'click', selectJargon);
      bindEngineeringEvent(btn, 'keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); selectJargon(); }
      });
    });
  }

  update();
}

/**
 * ══════════════════════════════════════════════════════════════════════════════
 * 28. App-Reading 附錄 C：半導體工程師技能樹與階梯路徑圖模型
 * ══════════════════════════════════════════════════════════════════════════════
 */
export { renderFabJargonDecoderObject as render };
