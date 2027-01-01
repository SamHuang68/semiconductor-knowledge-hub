import { renderEngineeringCard, bindEngineeringEvent, registerEngineeringCleanup, disposeEngineeringObject } from '../engineering-object-controls.js';
import { TEXTS } from './shared.js';
import { box, shape, dot, line, go, good, bad, foup } from '../pictorials/scenes.js';

// === 圖面 ===
// 圖內文字：800 寬的圖一律 13 以上；顏色直接用淺色圖面的文字色
const INK = '#0f172a', SLATE = '#334155', TEAL = '#0f766e', WARM = '#9a3412', BLUE = '#075985', BAD = '#c2410c', GREY = '#64748b';
const tx = (x, y, text, { fill = SLATE, size = 13, weight = 400, anchor = 'start' } = {}) => `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${fill}" font-size="${size}" font-weight="${weight}">${text}</text>`;
const frame = h => box(['#ffffff', '#cbd5e1'], 8, 8, 784, h - 16, 8);
const rowsOf = (x, y, rows, o, lh = 17) => rows.map((s, i) => tx(x, y + i * lh, s, o)).join('');
// 分頁各用自己的 svg id：換分頁時整張圖換新，不沿用上一張圖留下的節點；phone 是手機直排的切法
const svgOpen = (id, h, label, phone) => `<svg id="${id}" viewBox="0 0 800 ${h}" data-phone="${phone}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}">${frame(h)}`;

// 同一個 art 畫兩次：寬版，和手機直排用的 400 寬版（narrow，畫在 viewBox 下方 y 1000 起）
const both = art => `<g class="wide-only">${art(false)}</g><g class="phone-only" transform="translate(0 1000)">${art(true)}</g>`;

// 一批晶圓：正常是鋼灰色晶圓盒；可疑的是橘色，另掛一把鎖
const lock = (x, y) => line(`M${x - 4} ${y}v-4a4 4 0 0 1 8 0v4`, '#7c2d12', 1.8) + box(['#ffffff', '#7c2d12'], x - 6.5, y - 0.5, 13, 10, 1.5, 1.6);
const lot = (x, y, suspect = false, locked = false) => foup(x, y, 0.68, suspect ? 'hot' : 'steel') + (locked ? lock(x + 14, y - 13) : '');

// OCAP：同一條產線在四個狀態的樣子。批次由左往右走；機台右邊的批次都是已經加工過的
// 窄版：管制圖移到機台右上方、批次排密，下面依序是三個步驟、四種處置（兩欄）、防止再發
function drawOcap(l, { simState }, narrow) {
  const at = (wide, thin) => narrow ? thin : wide, put = (dx, art) => narrow ? `<g transform="translate(${dx} 0)">${art}</g>` : art;
  const alarm = simState !== 'normal', held = simState === 'hold' || simState === 'disposed', done = simState === 'disposed';
  const FY = 262, LY = FY - 27; // 地板與晶圓盒頂
  const chart = [-0.6, 0.9, -0.3, 0.5, -1.1, 0.7, alarm ? 3.7 : -0.2].map((z, i) => [46 + i * 22, 128 - z * 13]);
  const lampColor = held ? '#b91c1c' : alarm ? '#d97706' : '#15803d';
  // 步驟說明：目前進行中的那一步加底色
  const thinStep = (i, on, color, title, rows) => `<rect x="4" y="${284 + i * 68}" width="376" height="64" rx="5" fill="${on ? color === WARM ? '#fff1e6' : '#e8f6f4' : '#f8fafc'}" stroke="${on ? color === WARM ? BAD : TEAL : '#cbd5e1'}"${on ? ' stroke-width="1.6"' : ''}/>${tx(16, 320.5 + i * 68, title, { fill: color, weight: 750 })}${rows.map((r, k) => tx(l(142, 164), 303 + i * 68 + k * 18, r[0], r[1])).join('')}`;
  const step = (x, w, on, color, title, rows) => narrow ? thinStep((x - 20) / 258, on, color, title, rows) : `<g>${on ? `<rect x="${x}" y="286" width="${w}" height="98" rx="5" fill="${color === WARM ? '#fff1e6' : '#e8f6f4'}" stroke="${color === WARM ? BAD : TEAL}" stroke-width="1.6"/>` : `<rect x="${x}" y="286" width="${w}" height="98" rx="5" fill="#f8fafc" stroke="#cbd5e1"/>`}${tx(x + 12, 307, title, { fill: color, weight: 750 })}${rows.map((r, i) => tx(x + 12, 328 + i * 20, r[0], r[1])).join('')}</g>`;
  // 四種處置：判定前是淡色，判定後各收到一批
  const thinFate = (i, color, icon, title, sub) => {
    const y = 500 + (i >> 1) * 82, x = i % 2 ? 210 : 4, rows = title.length > 16 ? title.split(' ') : [title];
    return `<rect x="${x}" y="${y}" width="186" height="76" rx="5" fill="${done ? '#ffffff' : '#f8fafc'}" stroke="${done ? color : '#cbd5e1'}" stroke-width="${done ? 1.8 : 1}"/>${put(x - 566, icon(y))}${rowsOf(x + 64, y + 31 - (rows.length - 1) * 8, rows, { fill: color, weight: 800 }, 16)}${tx(x + 12, y + 67, sub)}`;
  };
  const fate = (i, color, icon, title, sub) => {
    if (narrow) return thinFate(i, color, icon, title, sub);
    const y = 56 + i * 57;
    return `<rect x="566" y="${y}" width="218" height="51" rx="5" fill="${done ? '#ffffff' : '#f8fafc'}" stroke="${done ? color : '#cbd5e1'}" stroke-width="${done ? 1.8 : 1}"/>${icon(y)}${tx(630, y + 21, title, { fill: color, weight: 800 })}${tx(630, y + 41, sub)}`;
  };
  const inLot = y => done ? lot(583, y + 13, true) : `<g opacity=".45">${lot(583, y + 13)}</g>`;
  return `
    <!-- 管制圖：正常時在界線內波動；異常時最後一點衝出上限 -->
    ${put(196, `${box(['#ffffff', '#94a3b8'], 24, 62, 176, 116, 3)}
    <rect x="25" y="89" width="174" height="78" fill="#e3f4f1"/>
    ${line('M25 89H199M25 167H199', '#b91c1c', 1.6, '6 4')}${line('M25 128H199', BLUE, 1.4)}
    ${line('M' + chart.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L'), '#475569', 1.8)}
    ${chart.map(([x, y], i) => i === 6 && alarm ? dot([BAD, '#ffffff'], x, y, 6, 1.5) + `<circle cx="${x}" cy="${y}" r="11" fill="none" stroke="${BAD}" stroke-width="1.8"/>` : dot(['#ffffff', '#334155'], x, y, 4, 1.6)).join('')}`)}

    <!-- 產線 -->
    ${line(at(`M24 ${FY}H552`, `M4 ${FY}H396`), GREY, 3)}
    ${at([34, 78], [5, 34]).map(x => lot(x, LY)).join('')}
    ${alarm ? '' : go(at(122, 68), FY - 14, at(152, 95), FY - 14, TEAL, 2.4) + put(-104, go(330, 226, 350, 226, TEAL, 2.4))}
    <!-- 機台：警報一響就不再送批、柵欄放到一半、機台裡那批列為可疑；停機後觀察窗變暗、警示燈轉紅、柵欄全放下 -->
    ${put(-104, `${line('M296 134V118', GREY, 2.4)}${dot([lampColor, '#ffffff'], 296, 113, 7, 1.5)}
    ${alarm ? line('M283 104l-6 -5M283 113h-8M309 104l6 -5M309 113h8', lampColor, 2) : ''}
    ${shape('steel', `M216 134H312V${FY}H216Z`)}${box([held ? '#46566c' : '#ddd6fe', '#475569'], 230, 148, 68, 44, 3)}
    ${held ? lock(264, 168) : `<ellipse cx="264" cy="166" rx="24" ry="9" fill="#a78bfa"/>` + box('si', 240, 180, 48, 5, 1)}
    ${box([held ? '#cbd5e1' : '#ffffff', '#475569'], 226, 216, 76, 38, 2)}${lot(250, 221, alarm)}
    ${held ? box(['#ffffff', BAD], 164, 226, 44, 9, 2, 1.8) + line('M170 234l7 -7M182 234l7 -7M194 234l7 -7', BAD, 2.4) + line(`M208 220V${FY}`, '#7c2d12', 4) : line(`M208 220V${FY}`, alarm ? '#7c2d12' : GREY, alarm ? 4 : 3) + (alarm ? line('M207 222L169 207', BAD, 5) : line('M207 222L180 190', GREY, 3))}`)}

    <!-- 已經通過機台的批次；勾的那一片是上一次確認正常的控片 -->
    ${done ? '' : at([338, 374, 410, 446], [216, 246, 276, 306]).map(x => lot(x, LY, held, held)).join('')}
    ${line(`M${at(488, 347)} ${FY}V204`, TEAL, 2, '4 3')}${good(at(488, 347), 194, 10)}
    ${lot(at(506, 362), LY)}
    <!-- 可疑範圍：從上一次確認正常之後，到現在還在機台裡的都算 -->
    ${held ? `<rect x="${at(220, 116)}" y="206" width="${at(262, 223)}" height="62" rx="5" fill="none" stroke="${BAD}" stroke-width="1.8" stroke-dasharray="6 4"/>` : ''}
    ${done && narrow ? `<path d="M227 268V276H389V492H200V620M200 538H198M200 538H202M200 620H198M200 620H202" fill="none" stroke="${BAD}" stroke-width="2.2" stroke-dasharray="6 6" class="anim-data-flow"/>${[538, 620].map(y => `<path d="M192 ${y}l8 -5v10zM208 ${y}l-8 -5v10z" fill="${BAD}"/>`).join('')}` : ''}
    ${done && !narrow ? `<path d="M400 206V120H546M546 81.5V252.5M546 81.5H556M546 138.5H556M546 195.5H556M546 252.5H556" fill="none" stroke="${BAD}" stroke-width="2.2" stroke-dasharray="6 6" class="anim-data-flow"/>${[81.5, 138.5, 195.5, 252.5].map(y => `<path d="M564 ${y}l-10 -5v10z" fill="${BAD}"/>`).join('')}` : ''}

    ${step(20, 248, simState === 'normal', TEAL, l('步驟 1: 線上監控', '1. Inline Monitoring'), [[l('• SPC 管制圖 3σ', '• SPC Charts: 3σ')], [l('• 機台 FDC 感測器', '• Tool FDC Sensors')], [l('• 線上缺陷檢測', '• Inline Defect Inspection')]])}
    ${step(278, 248, simState === 'ooc' || simState === 'hold', WARM, l('步驟 2: 系統截停', '2. System Hold'), [[l('• 自動下達 Lot Hold', '• Automatic Lot Hold')], [l('• 機台自動閉鎖 (Down)', '• Auto Tool Lock (Down)')], [l('阻止不良品流入下站', 'Block Downstream Defects'), { fill: WARM, weight: 700 }]])}
    ${step(536, 248, held && !done, WARM, l('步驟 3: 範圍清查', '3. Scope Review'), [[l('• 八爪魚同批追溯', '• Octopus Lot Tracing')], [l('• 上次確認正常後的各批', '• All Lots Since Last Good')], [l('• 鎖定受害晶圓清單', '• List Affected Wafers')]])}

    ${fate(0, TEAL, y => inLot(y) + good(612, y + 14, 7), l('✓ 放行處置', '✓ Release'), l('評估規格內容許', 'Assess Spec Compliance'))}
    ${fate(1, BLUE, y => inLot(y) + shape(['#fde68a', '#b45309'], `M604 ${y + 5}h10l6 6v12h-16z`) + dot(['#ffffff', '#b45309'], 609, y + 11, 1.6, 1), l('有條件放行', 'Conditional Release'), l('加強檢查或特別標記', 'Extra Checks or Marking'))}
    ${fate(2, '#92400e', y => inLot(y) + `<path d="M579 ${y + 38}A19 19 0 1 1 610 ${y + 42}" fill="none" stroke="#b45309" stroke-width="2.2"/><path d="M603 ${y + 47}l2 -10l9 6z" fill="#b45309"/>`, l('↺ 退回重工', '↺ Rework'), l('黃光去膠重新塗佈', 'Strip Resist and Recoat'))}
    ${fate(3, WARM, y => inLot(y) + line(`M581 ${y + 9}L613 ${y + 43}M613 ${y + 9}L581 ${y + 43}`, BAD, 3), l('✕ 判定報廢', '✕ Scrap'), l('蝕刻穿孔物理損毀', 'Etch-Through Damage'))}

    <!-- 防止再發 -->
    ${narrow ? box(['#f1f8fc', '#7fb6d3'], 4, 666, 392, l(76, 94), 5)
      + rowsOf(200, 687, l(['閉環防再發對策：8D 報告 + Poka-Yoke 機台配方互鎖'], ['Prevent Recurrence: 8D Report +', 'Poka-Yoke Tool / Recipe Interlocks']), { fill: BLUE, weight: 700, anchor: 'middle' }, 18)
      + rowsOf(200, l(709, 727), l(['確認 Root Cause 根因，修改作業標準書 (SOP)，', '更新防呆規則後方可釋放機台生產'], ['Confirm Root Cause, Revise SOPs and Update', 'Interlocks Before Returning the Tool to Production']), { anchor: 'middle' }, 18)
      : box(['#f1f8fc', '#7fb6d3'], 20, 394, 764, 54, 5) + tx(402, 416, l('閉環防再發對策：8D 報告 + Poka-Yoke 機台配方互鎖', 'Prevent Recurrence: 8D Report + Poka-Yoke Tool / Recipe Interlocks'), { fill: BLUE, weight: 700, anchor: 'middle' }) + tx(402, 437, l('確認 Root Cause 根因，修改作業標準書 (SOP)，更新防呆規則後方可釋放機台生產', 'Confirm Root Cause, Revise SOPs and Update Interlocks Before Returning the Tool to Production'), { anchor: 'middle' })}`;
}

// 重工：每一列是一排跨滿欄寬的剖面，下面是文字。左欄底下的材料還在，去掉上面那層就能回到原狀；右欄的材料本身已經改變，少掉的部分用虛線標出
function drawRework(l, label) {
  // 剖面高 56，左上為原點；兩格的寬 152，三格的寬 98
  const W = 152, N = 98, LOST = ['#ffe3cc', ''];
  const at = (x, s, o = 1) => `<g transform="translate(${x} 0)"${o < 1 ? ` opacity="${o}"` : ''}>${s}</g>`;
  // 光阻：三條圖形要對準底下的鎢插塞，虛線是插塞的中心
  const film = w => box('si', 0, 42, w, 14) + box('ox', 0, 24, w, 18) + Array.from({ length: w === N ? 3 : 5 }, (_, i) => box('w', 14 + i * 30, 33, 10, 9, 0, 1)).join('');
  const resist = dx => [19, 49, 79].map(c => box('res', c - 9 + dx, 8, 18, 16)).join(''), aim = c => line('M19 3V32M49 3V32M79 3V32', c, 1.2, '3 2');
  const ghost = [19, 49, 79].map(c => `<rect x="${c - 2}" y="8" width="18" height="16" fill="none" stroke="${GREY}" stroke-width="1.2" stroke-dasharray="3 2"/>`).join('');
  // 銅線：三條溝槽，頂面齊平
  const cuX = [10, 58, 106], slab = box('si', 0, 44, W, 12) + box('ox', 0, 18, W, 26), wires = cuX.map(x => box('cu', x, 18, 36, 18)).join('');
  const dish = cuX.map(x => shape('cu', `M${x} 18C${x + 7} 33 ${x + 29} 33 ${x + 36} 18V36H${x}Z`) + shape(LOST, `M${x} 18C${x + 7} 33 ${x + 29} 33 ${x + 36} 18Z`, 0) + line(`M${x} 18C${x + 7} 33 ${x + 29} 33 ${x + 36} 18`, BAD, 1.8) + line(`M${x} 18H${x + 36}`, BAD, 1.3, '3 2')).join('');
  const mask = box('nit', 0, 4, 58, 10) + box('nit', 94, 4, 58, 10), wells = [[20, 62], [90, 132]];
  const states = {
    adi: [film(N) + resist(7) + aim(BAD), film(N) + ghost, film(N) + resist(0) + aim(TEAL)],
    under: [slab + wires + box('cu', 0, 8, W, 10) + line(`M0 8H${W}`, BAD, 2.4), slab + wires],
    dust: [film(W) + [[14, 20, 4], [38, 21, 2.6], [66, 19, 5], [92, 21, 3], [118, 20, 4], [140, 21, 2.6]].map(([x, y, r]) => dot([BAD, '#7c2d12'], x, y, r, 1)).join(''), film(W)],
    // 底切：虛線內是本來該留下的矽
    aei: [box('si', 0, 14, W, 42) + shape(LOST, 'M58 14C44 15 34 22 34 32C34 46 48 52 66 52H86C104 52 118 46 118 32C118 22 108 15 94 14Z', 0) + shape(['#ffffff', ''], 'M58 14V40H94V14Z', 0) + line('M58 14V40H94V14', BAD, 1.3, '3 2') + line('M58 14C44 15 34 22 34 32C34 46 48 52 66 52H86C104 52 118 46 118 32C118 22 108 15 94 14', BAD, 1.8) + mask, shape('si', `M0 14H58V40H94V14H${W}V56H0Z`) + mask],
    // 摻雜：虛線是原本該停的深度
    implant: [box('si', 0, 16, W, 40) + wells.map(([a, b]) => shape(['#fdba74', BAD], `M${a} 16V42Q${a} 52 ${a + 10} 52H${b - 10}Q${b} 52 ${b} 42V16Z`) + line(`M${a} 28Q${a + 2} 32 ${a + 8} 32H${b - 8}Q${b - 2} 32 ${b} 28`, '#7c2d12', 1.4, '3 2') + [a + 8, (a + b) / 2, b - 8].map(x => go(x, 1, x, 14, '#6d28d9', 1.6)).join('')).join(''), box('si', 0, 16, W, 40) + wells.map(([a, b]) => shape('dopN', `M${a} 16V26Q${a} 32 ${a + 8} 32H${b - 8}Q${b} 32 ${b} 26V16Z`)).join('')],
    over: [slab + dish, slab + wires]
  };
  // 左欄：可以走回去的箭頭；右欄：同一支箭頭打叉，原狀只剩淡影
  const row = (y, key, ok) => {
    const s = states[key], c = ok ? TEAL : '#94a3b8';
    return `<g transform="translate(14 ${y})">${s.length === 3 ? at(0, s[0]) + go(103, 34, 122, 34, c, 2.4) + at(127, s[1]) + go(230, 34, 249, 34, c, 2.4) + at(254, s[2]) : at(0, s[0]) + go(160, 32, 192, 32, c, 2.8) + (ok ? '' : line('M166 22L184 42M184 22L166 42', BAD, 2.8)) + at(200, s[1], ok ? 1 : 0.4)}</g>`;
  };
  const text = (y, color, rows) => rows.map(([s, kind], i) => tx(kind ? 22 : 14, y + i * 17, s, kind === 2 ? { fill: color, weight: 700 } : kind ? {} : { fill: color, weight: 750 })).join('');
  const Y = [51, 189, 310];
  const column = (x, ok, head, items) => `<g transform="translate(${x} 0)">
      <rect x="0" y="18" width="380" height="400" rx="6" fill="#ffffff" stroke="${ok ? TEAL : BAD}" stroke-width="1.6"/>
      <path d="M0 44V24a6 6 0 0 1 6 -6H374a6 6 0 0 1 6 6V44Z" fill="${ok ? '#ccf1ea' : '#ffe3cc'}" stroke="${ok ? TEAL : BAD}" stroke-width="1.6"/>
      ${tx(190, 36, head, { fill: ok ? '#115e59' : WARM, weight: 800, anchor: 'middle' })}
      ${line('M14 182H366M14 303H366', '#cbd5e1', 1)}
      ${items.map(([key, rows], i) => row(Y[i], key, ok) + text(Y[i] + 73, ok ? TEAL : WARM, rows)).join('')}
    </g>`;
  // 兩欄各 380 寬，手機上原樣上下排
  return svgOpen('ch18Rework', 436, label, '16 17 380 402; 404 17 380 402') + `
    ${column(16, true, l('✓ 綠燈區：符合條件才可重工', '✓ Green: Conditional Rework'), [
      ['adi', [[l('1. 光阻顯影後 (Post-Develop / ADI)', '1. Post-Develop Resist / ADI')], [l('• 曝光劑量偏差 / CD 偏寬偏窄', '• Exposure Dose Error / CD Too Wide or Narrow'), 1], [l('• 步進掃描對準失誤 (Overlay Shift)', '• Stepper / Scanner Overlay Error'), 1], [l('⇒ 氧電漿去膠 + SPM：須確認材料相容性', '⇒ Plasma Strip + SPM: Check Compatibility'), 2]]],
      ['under', [[l('2. CMP 研磨不足 (Under-Polish)', '2. CMP Under-Polish')], [l('• 氧化層殘留過厚 / 金屬未完全清除', '• Excess Oxide / Incomplete Metal Removal'), 1], [l('⇒ 補磨情境 10-15 秒；須經製程驗證', '⇒ Buff: 10-15 s Scenario; Qualify First'), 2]]],
      ['dust', [[l('3. 清洗顆粒超標 (Post-Clean Particles)', '3. Excess Post-Clean Particles')], [l('⇒ RCA 兆聲波再洗：須用合格配方', '⇒ RCA Megasonic Reclean: Qualified Recipe'), 2]]]
    ])}
    ${column(404, false, l('✕ 紅燈區：不可逆損傷風險', '✕ Red: Risk of Irreversible Damage'), [
      ['aei', [[l('1. 電漿蝕刻後 (Post-Etch / AEI)', '1. Post-Plasma-Etch / AEI')], [l('• 側壁底切 (Undercut) / 底部穿孔過蝕刻', '• Sidewall Undercut / Bottom Etch-Through'), 1], [l('• 實體矽材/氧化層已被化學氣體挖走', '• Silicon / Oxide Removed by Chemical Gases'), 1], [l('⇒ 移除材料難以回復；依缺陷評估處置', '⇒ Removed Material: Assess Disposition'), 2]]],
      ['implant', [[l('2. 離子佈植打錯劑量/能量', '2. Implant Dose / Energy Error')], [l('• 摻雜過深可能造成接面失效', '• Excess Dopant Depth May Cause Failure'), 1], [l('⇒ 摻雜已改變；能否恢復須評估', '⇒ Doping Changed; Assess Recoverability'), 2]]],
      ['over', [[l('3. CMP 過磨碟化 (Over-Polish Dishing)', '3. CMP Over-Polish / Dishing')], [l('⇒ 銅線變薄、電阻升高；須評估處置', '⇒ Thin Cu, Higher Resistance: Review'), 2]]]
    ])}
  </svg>`;
}

// 八爪魚追溯：異常批在中央，四條觸手各連到一個共用過的實物；觸手上的晶圓盒是用過同一個實物的關聯批
// 窄版：異常批在正中，四個實物放大在四角，觸手先往左右再往上下
function drawContainment(l, narrow) {
  // 窄版的觸手彎得急，批次改成等距離排，才不會在轉彎處疊在一起
  const even = (at, u, from, to) => {
    const p = Array.from({ length: 61 }, (_, i) => at(from + (to - from) * i / 60)), d = [0];
    for (let i = 1; i < 61; i++) d.push(d[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    return p[d.findIndex(v => v >= u * d[60] - 0.01)];
  };
  // 二次貝茲曲線上的點，用來把批次排在觸手上
  const arm = (p, n, from, to) => {
    const at = u => [0, 1].map(k => (1 - u) ** 2 * p[0][k] + 2 * u * (1 - u) * p[1][k] + u * u * p[2][k]);
    return `<path d="M${p[0].join(' ')}Q${p[1].join(' ')} ${p[2].join(' ')}" fill="none" stroke="#fed7aa" stroke-width="15" stroke-linecap="round"/><path d="M${p[0].join(' ')}Q${p[1].join(' ')} ${p[2].join(' ')}" fill="none" stroke="${BAD}" stroke-width="2.4" stroke-dasharray="6 6" class="anim-data-flow"/>`
      + Array.from({ length: n }, (_, i) => { const [x, y] = narrow ? even(at, i / (n - 1), from, to) : at(from + (to - from) * i / (n - 1)); return `<g transform="translate(${(x - 10.5).toFixed(1)} ${(y - 11).toFixed(1)})">${foup(0, 0, 0.52, 'hot')}</g>`; }).join('');
  };
  const CX = narrow ? 200 : 400, CY = narrow ? 350 : 222;
  const put = (dx, dy, art) => narrow ? `<g transform="translate(${dx} ${dy}) scale(1.25)">${art}</g>` : art;
  // 窄版的說明分兩行（|），左右兩欄才不會碰在一起
  const title = (x, y, anchor, color, a, b) => {
    if (!narrow) return tx(x, y, a, { fill: color, weight: 750, anchor }) + tx(x, y + 19, b.replace('|', ''), { anchor });
    const nx = anchor === 'end' ? 396 : 4, ny = y > CY ? 652 : 16;
    return tx(nx, ny, a, { fill: color, weight: 750, anchor }) + rowsOf(nx, ny + 18, b.split('|'), { anchor });
  };
  const arms = narrow ? [[[142, 326], [72, 320], [72, 198]], [[258, 326], [330, 320], [330, 198]], [[142, 380], [72, 386], [72, 502]], [[258, 380], [350, 382], [350, 520]]]
    : [[[362, 196], [300, 104], [166, 112]], [[438, 196], [500, 104], [634, 112]], [[362, 252], [300, 340], [166, 332]], [[438, 252], [500, 340], [634, 332]]];
  return `
    ${arms.map((p, i) => i ? arm(p, 3, 0.36, 0.84) : arm(p, 6, narrow ? 0.15 : 0.25, narrow ? 0.94 : 0.93)).join('')}

    <!-- 異常批 -->
    <circle cx="${CX}" cy="${CY}" r="68" fill="#fff1e6" stroke="${BAD}" stroke-width="2.4"/>
    ${foup(CX - 28, CY - 56, 1.4, 'hot')}${bad(CX + 28, CY - 42, 10)}
    ${tx(CX, CY + 26, l('異常核心批', 'Excursion Lot'), { fill: WARM, weight: 800, anchor: 'middle' })}
    ${tx(CX, CY + 45, 'Lot #A88301', { fill: INK, anchor: 'middle' })}

    <!-- 1 腔體：氣體、電漿、晶圓、下電極 -->
    ${put(-36.5, -20.5, `${shape('steel', 'M34 66H156V160H112V172H78V160H34Z')}<rect x="43" y="75" width="104" height="76" rx="2" fill="#ffffff" stroke="#94a3b8"/>
    ${box('dark', 56, 75, 78, 7)}<ellipse cx="95" cy="104" rx="42" ry="16" fill="#ddd6fe" stroke="#a78bfa"/>${[75, 95, 115].map(x => go(x, 108, x, 130, '#6d28d9', 1.6)).join('')}${box('si', 60, 131, 70, 5, 1)}${box('dark', 54, 137, 82, 9, 1)}`)}
    ${title(24, 36, 'start', BLUE, l('1. 同腔體 (Chamber)', '1. Same Chamber'), l('Etch-04：6 批情境，|前後分配未定', 'Etch-04: 6 Lots;| Split Unspecified'))}
    <!-- 2 配方畫面：一步一列，參數長短不一 -->
    ${put(-563.5, -21.5, `${box('steel', 640, 70, 126, 88, 5)}${box(['#ffffff', '#475569'], 650, 79, 106, 70, 2)}${box('steel', 688, 158, 30, 8)}${box('steel', 672, 166, 62, 6, 2)}
    <rect x="650" y="79" width="106" height="13" fill="${BLUE}"/>
    ${[[34, 52], [22, 40], [40, 30], [28, 58]].map(([a, b], i) => box(['#cbd5e1', ''], 657, 99 + i * 12, 14, 6) + box(['#7fb6d3', ''], 676, 99 + i * 12, a, 6) + box([TEAL, ''], 744 - b / 5, 99 + i * 12, b / 5, 6)).join('')}`)}
    ${title(776, 36, 'end', BLUE, l('2. 同配方版本 (Recipe)', '2. Same Recipe Version'), l('清查使用 V4.2 |的所有機台', 'Review All Tools |Using V4.2'))}
    <!-- 3 光罩：外框、圖形、護膜，表面一顆微塵 -->
    ${put(-41.5, 156.5, `${box('glass', 38, 278, 118, 100, 3, 1.8)}${box(['#ffffff', '#46566c'], 52, 290, 90, 76, 1, 2.4)}
    ${[[60, 298, 26, 6], [60, 310, 14, 40], [80, 310, 6, 22], [92, 298, 6, 34], [104, 298, 30, 6], [104, 310, 12, 22], [122, 310, 12, 40], [80, 340, 36, 6], [80, 352, 24, 6]].map(v => box(['#46566c', ''], ...v)).join('')}
    ${dot([BAD, '#ffffff'], 113, 326, 5, 1.4)}<circle cx="113" cy="326" r="11" fill="none" stroke="${BAD}" stroke-width="1.8"/>`)}
    ${title(24, 402, 'start', BLUE, l('3. 同光罩序號 (Reticle)', '3. Same Reticle Serial No.'), l('排除光罩表面|微塵污染', 'Rule Out |Reticle Particles'))}
    <!-- 4 氣體鋼瓶與研磨液桶 -->
    ${put(-560, 155, `${shape('steel', 'M650 378V306Q650 290 664 288V280H676V288Q690 290 690 306V378Z')}${box('dark', 662, 270, 16, 10, 2)}${line('M678 275H688', '#46566c', 3)}${box(['#c4b5fd', '#6d28d9'], 651, 318, 38, 18, 0, 1)}
    ${shape(['#bae6fd', BLUE], 'M704 298V372A29 7 0 0 0 762 372V298Z')}<ellipse cx="733" cy="298" rx="29" ry="7" fill="#e6f4fb" stroke="${BLUE}" stroke-width="1.2"/>${line('M704 322A29 7 0 0 0 762 322M704 348A29 7 0 0 0 762 348', BLUE, 1.4)}${dot(['#46566c', ''], 744, 298, 4)}`)}
    ${title(776, 402, 'end', BLUE, l('4. 同批化學品 (Chemical)', '4. Same Chemical Batch'), l('追溯氣體鋼瓶／|研磨液批號', 'Trace Gas Cylinder |/ Slurry Batch'))}`;
}

export function renderExcursionControlObject(container, lang = 'zh') {
  const t = TEXTS[lang] || TEXTS.zh;
  const l = (zh, en) => (lang === 'en' ? en : zh);
  let activeTab = 'ocap'; // 'ocap' | 'rework' | 'containment'
  let simState = 'hold'; // 'normal' | 'ooc' | 'hold' | 'disposed'

  function update() {
    let viewportHtml = '';
    let dashboardHtml = '';
    let footerNote = '';

    if (activeTab === 'ocap') {
      // 上方四個狀態按鈕
      const buttons = `
        <g transform="translate(60 18)">
          <rect x="0" y="0" width="150" height="26" rx="4" class="ocap-sim-btn" data-sim="normal" role="button" tabindex="0" aria-pressed="${simState === 'normal'}" aria-label="${lang === 'en' ? 'Normal Monitoring' : '模擬正常監控'}" fill="${simState === 'normal' ? '#0284c7' : '#1e293b'}" style="cursor: pointer;"/>
          <text x="75" y="17" text-anchor="middle" fill="#ffffff" font-size="13" font-weight="700">${lang === 'en' ? "Normal Monitoring" : "模擬正常監控"}</text>

          <rect x="170" y="0" width="160" height="26" rx="4" class="ocap-sim-btn" data-sim="ooc" role="button" tabindex="0" aria-pressed="${simState === 'ooc'}" aria-label="${lang === 'en' ? 'Trigger OOC Alarm' : '觸發 OOC 警報'}" fill="${simState === 'ooc' ? '#0284c7' : '#1e293b'}" style="cursor: pointer;"/>
          <text x="250" y="17" text-anchor="middle" fill="#ffffff" font-size="13" font-weight="700">${lang === 'en' ? "Trigger OOC Alarm" : "觸發 OOC 警報"}</text>

          <rect x="350" y="0" width="150" height="26" rx="4" class="ocap-sim-btn" data-sim="hold" role="button" tabindex="0" aria-pressed="${simState === 'hold'}" aria-label="${lang === 'en' ? 'Interlock: Lot Hold' : '系統連鎖截停'}" fill="${simState === 'hold' ? '#0284c7' : '#1e293b'}" style="cursor: pointer;"/>
          <text x="425" y="17" text-anchor="middle" fill="#ffffff" font-size="13" font-weight="700">${lang === 'en' ? "Interlock: Lot Hold" : "系統連鎖鎖批"}</text>

          <rect x="520" y="0" width="160" height="26" rx="4" class="ocap-sim-btn" data-sim="disposed" role="button" tabindex="0" aria-pressed="${simState === 'disposed'}" aria-label="${lang === 'en' ? 'Disposition / Release' : '工程處置放行'}" fill="${simState === 'disposed' ? '#0284c7' : '#1e293b'}" style="cursor: pointer;"/>
          <text x="600" y="17" text-anchor="middle" fill="#ffffff" font-size="13" font-weight="700">${lang === 'en' ? "Disposition / Release" : "工程處置放行"}</text>
        </g>`;
      // 按鈕只有一組，手機上兩個一列排在圖的上方
      viewportHtml = svgOpen('ch18Ocap', 466, l('OCAP 異常處置決策樹流程', 'OCAP Decision Tree Flow'), `58 17 334 28; 408 17 334 28; 0 1060 400 ${l(684, 702)}`) + buttons + both(narrow => drawOcap(l, { simState }, narrow)) + '</svg>';

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch18_metric_hold_time}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">${lang === 'en' ? "&lt; 2.0 Hours" : "&lt; 2.0 小時"}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Uncalibrated scenario: disposition &lt; 2.0 hours; actual limits follow the approved OCAP and Q-Time rules." : "未校準情境：處置 &lt; 2.0 小時；實際時限依核准 OCAP 與 Q-Time 規範。"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch18_metric_rework_limit}</div>
          <div class="eng-obj-metric-value">${lang === 'en' ? "≤ 2 Cycles" : "≤ 2 次"}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Uncalibrated scenario: at most 2 cycles; assess the material stack, surface condition and qualified rework process." : "未校準情境：最多 2 次；須依材料堆疊、表面狀態與合格重工流程評估。"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch18_metric_scrap_cost}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-teal);">$250,000+ USD</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Uncalibrated cost scenario: 25 wafers at 3nm, $250,000+ USD; not an actual quotation or guaranteed loss." : "未校準成本情境：25 片 3nm 晶圓，$250,000+ USD；非實際報價或損失保證。"}</div>
        </div>
      `;

      footerNote = t.ch18_ocap_desc;
    } else if (activeTab === 'rework') {
      viewportHtml = drawRework(l, l('重工可行性評估矩陣', 'Rework Feasibility Window Matrix'));

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Rework Assessment Point" : "重工評估時點"}</div>
          <div class="eng-obj-metric-value">${lang === 'en' ? "Pre-Etch" : "蝕刻前 (Pre-Etch)"}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Pre-etch resist defects may be reworkable. After etch or implant, assess the defect and qualified recovery options; rework is not categorically excluded." : "蝕刻前光阻缺陷可能可重工；蝕刻或佈植後須依缺陷與合格恢復流程評估，非一律不可重工。"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Rework Recovery: Uncalibrated Scenario" : "重工恢復率：未校準情境"}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-teal);">${lang === 'en' ? "Scenario Assumption &gt; 99.8%" : "情境假設 &gt; 99.8%"}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "&gt; 99.8% is an uncalibrated scenario assumption, not a measurement or guarantee; it does not establish 100% damage-free rework. Recovery and financial benefit require validation." : "&gt; 99.8% 僅為未校準情境假設，非實測或保證；100% 無損重工不能由此推定。恢復率與損益須另行驗證。"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Material Review Board (MRB)" : "物料審查委員會 (MRB)"}</div>
          <div class="eng-obj-metric-value">${lang === 'en' ? "Process + Integration + QA Sign-Off" : "製程 + 整合 + 品保簽核"}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Review release, rework or scrap disposition under the approved procedure." : "依核准程序審查放行、重工或報廢處置。"}</div>
        </div>
      `;

      footerNote = t.ch18_rework_desc;
    } else {
      // containment 模式 (八爪魚)
      viewportHtml = svgOpen('ch18Containment', 444, l('八爪魚事件範圍追溯防堵模型', 'Octopus Incident Containment Model'), '0 1002 400 694') + both(narrow => drawContainment(l, narrow)) + '</svg>';

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Lots Identified by Traceability" : "追溯鎖定批次數量"}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">${lang === 'en' ? "12 ~ 24 Lots" : "12 ~ 24 批"}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "12 ~ 24 lots is an uncalibrated defensive-hold scenario. The Etch-04 6-lot scenario leaves the before/after allocation unspecified. Actual scope follows traceability evidence." : "12 ~ 24 批為未校準防禦性 Hold 情境；Etch-04 的 6 批情境未定義前後分配。實際範圍依追溯證據決定。"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Traceability Data Sources" : "追溯資料來源"}</div>
          <div class="eng-obj-metric-value">${lang === 'en' ? "MES Digital History + FDC" : "MES 數位履歷 + FDC"}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Correlate Wafer Timestamps Across Tools in Real Time" : "即時關聯晶圓在各機台的時間戳記"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Customer Shipment Containment Goal" : "客戶出貨防堵目標"}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-teal);">${lang === 'en' ? "Goal: 100% Defect Blocking" : "目標：100% 阻絕不良"}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Zero escapes is a goal, not verified performance. Protect automotive / mobile customers using screening evidence and approved release criteria." : "零瑕疵流出為目標，非已驗證績效；須依篩選證據與核准放行條件保護車用／手機客戶。"}</div>
        </div>
      `;

      footerNote = t.ch18_containment_desc;
    }

    renderEngineeringCard(container, `
      <section class="eng-obj-card" aria-labelledby="engObjCh18Title">
        <header class="eng-obj-header">
          <div class="eng-obj-badge-row">
            <span class="eng-obj-badge">${t.badge_prefix} · CH 18</span>
            <span class="eng-obj-status">${t.live_sim}</span>
          </div>
          <h2 class="eng-obj-title" id="engObjCh18Title">${t.ch18_title}</h2>
          <p class="eng-obj-subtitle">${t.ch18_sub}</p>
        </header>

        <div class="eng-obj-controls">
          <div class="eng-obj-tab-group" role="group" aria-label="${lang === 'en' ? 'Engineering views' : '工程圖視圖'}">
            <button type="button" class="eng-obj-tab ${activeTab === 'ocap' ? 'is-active' : ''}" data-tab="ocap" aria-pressed="${activeTab === 'ocap'}">${t.ch18_tab_ocap}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'rework' ? 'is-active' : ''}" data-tab="rework" aria-pressed="${activeTab === 'rework'}">${t.ch18_tab_rework}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'containment' ? 'is-active' : ''}" data-tab="containment" aria-pressed="${activeTab === 'containment'}">${t.ch18_tab_containment}</button>
          </div>
        </div>

        <div class="eng-obj-viewport">
          ${viewportHtml}
        </div>

        <div class="eng-obj-dashboard">
          ${dashboardHtml}
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'OCAP, MRB, 8D & PCN Procedures' : 'OCAP、MRB、8D 與 PCN 作業'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: var(--semi-teal);">${lang === 'en' ? 'OCAP/Octopus · MRB/PAT · 8D · PCN' : 'OCAP/章魚防堵 · MRB/PAT · 8D · PCN'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? "OCAP Octopus containment, MRB and automotive PAT screening, 8D (D1–D8) interlocks and J-STD-046 PCN" : "OCAP 章魚防堵、MRB 與車用 PAT 篩選、8D (D1–D8) 防呆互鎖與 J-STD-046 PCN"}</div>
          </div>
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Hypergeometric P-Value & IQR DPAT Law' : '超幾何共性檢定與動態 PAT 律（物理定律）'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #0284c7;">${lang === 'en' ? 'P(X≥k) < 10^-3 · DPAT = Q50 ± 6·IQR/1.35' : 'P(X≥k) < 10^-3 · DPAT = Q50 ± 6·IQR/1.35'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? "Hypergeometric commonality testing supports chamber and sister-lot investigation; IQR DPAT screens outliers without guaranteeing localization within seconds or zero escapes." : "超幾何共性檢定協助調查異常腔體與姊妹批；IQR DPAT 篩選離群晶粒，不保證秒級定位或零漏失。"}</div>
          </div>
                  <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Failure Diagnostics & OCAP' : '現場異常診斷與防呆（異常與 OCAP）'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #d97706;">${lang === 'en' ? 'Octopus Hold · AEC DPAT · ECN Matrix' : '章魚防堵鎖批 · 車規動態 PAT（DPAT）· ECN 跨站審查矩陣'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? "15 minutes is an uncalibrated containment scenario. Sister-lot holds, DPAT screening and cross-step ECN review follow approved procedures; complete interception within that time is not guaranteed." : "15 分鐘僅為未校準防堵情境；姊妹批 Hold、DPAT 篩選及 ECN 跨站審查依核准流程執行，不保證時限內全數攔截。"}</div>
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

    container.querySelectorAll('.ocap-sim-btn').forEach(btn => {
      const selectState = () => {
        const restoreFocus = btn === btn.ownerDocument.activeElement;
        simState = btn.getAttribute('data-sim');
        update();
        if (restoreFocus) container.querySelector(`[data-sim="${simState}"]`)?.focus();
      };
      bindEngineeringEvent(btn, 'click', selectState);
      bindEngineeringEvent(btn, 'keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          selectState();
        }
      });
    });
  }

  update();
}

/**
 * ══════════════════════════════════════════════════════════════════════════════
 * 24. Ch 23 晶圓廠 MES 智慧調度、Q-Time 逾時失控連鎖警報與防呆互鎖模型 (Smart Fab)
 * ══════════════════════════════════════════════════════════════════════════════
 */
export { renderExcursionControlObject as render };
