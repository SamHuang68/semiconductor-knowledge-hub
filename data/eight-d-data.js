/**
 * data/eight-d-data.js
 * 8D 異常表單互動工作台與動態報告生成器 (8D Excursion Worksheet Generator)
 * 50 輪深度工程優化 Stage 11 (Rounds 51–55)
 * 
 * 支援與 28 篇全站 OCAP 決策樹資料模型無縫串接，
 * 自動預填 D1~D8 跨部門半導體異常工程報告，支援 localStorage 草稿暫存與匯出。
 */

import { OCAP_TREES } from './ocap-data.js';

export const EIGHT_D_DISCIPLINES = [
  { id: 'D1', titleZh: 'D1 成立改善小組', titleEn: 'D1 Team Formation', roleZh: '跨部門核心小組 (PE/EE/YE/QA/PIE)', roleEn: 'Cross-functional Team' },
  { id: 'D2', titleZh: 'D2 問題與異常描述', titleEn: 'D2 Problem Description', roleZh: '5W2H 精確定義晶圓受害範圍', roleEn: '5W2H Defect Scope' },
  { id: 'D3', titleZh: 'D3 緊急防堵對策 (ICA)', titleEn: 'D3 Interim Containment', roleZh: '即刻 Hold 批次、機台停機與章魚追溯', roleEn: 'Immediate Quarantine & Interlock' },
  { id: 'D4', titleZh: 'D4 根本原因分析 (RCA)', titleEn: 'D4 Root Cause Analysis', roleZh: '5-Why 物理機制、魚骨圖與驗證', roleEn: '5-Why Physics & Ishikawa' },
  { id: 'D5', titleZh: 'D5 永久改善對策 (PCA)', titleEn: 'D5 Permanent Corrective Actions', roleZh: '消除物理根因的最佳對策評選', roleEn: 'Select Corrective Actions' },
  { id: 'D6', titleZh: 'D6 實施與驗證對策', titleEn: 'D6 Implement & Validate PCA', roleZh: '試產批次驗證 Cpk 與良率恢復', roleEn: 'Pilot Lot Validation' },
  { id: 'D7', titleZh: 'D7 預防再發防呆互鎖', titleEn: 'D7 Prevent Recurrence', roleZh: 'FMEA 更新、MES 防呆與作業標準化', roleEn: 'FMEA & MES Poka-Yoke' },
  { id: 'D8', titleZh: 'D8 團隊肯定與結案', titleEn: 'D8 Team Recognition & Closure', roleZh: '管理審查核准、結案歸檔與表揚', roleEn: 'Management Sign-off & Recognition' }
];

const STORAGE_KEY = 'semi_8d_worksheets';

/**
 * 依章節 OCAP 資料生成預填 8D 報告
 * @param {string} chId 章節代碼 (例如 'ch18', 'ch04')
 * @param {'zh'|'en'} lang 語言
 * @returns {Record<string, string>}
 */
export function generate8dFromOcap(chId, lang = 'zh') {
  const ocap = OCAP_TREES[chId] || OCAP_TREES.ch18 || {};
  const isEn = lang === 'en';

  const title = isEn ? (ocap.titleEn || 'General Fabrication Excursion') : (ocap.titleZh || '半導體製程一般異常');
  const trigger = isEn ? (ocap.triggerEn || 'Parametric out-of-spec alert') : (ocap.triggerZh || '製程參數超標警報');
  const containment = isEn ? (ocap.containmentEn || 'Immediate lot quarantine and tool halt') : (ocap.containmentZh || '立即隔離批次並停機檢修');
  const prevention = isEn ? (ocap.preventionEn || 'Update MES interlock rule') : (ocap.preventionZh || '更新 MES 自動防呆互鎖規則');
  const disposition = isEn ? (ocap.dispositionEn || 'Pass Cpk test for lot disposition') : (ocap.dispositionZh || '通過 Cpk 評估始可放行批次');

  let rcaSteps = '';
  if (Array.isArray(ocap.steps)) {
    rcaSteps = ocap.steps.map((s, idx) => {
      const text = isEn
        ? (s.textEn || [s.questionEn, s.actionEn].filter(Boolean).join(' → '))
        : (s.textZh || [s.questionZh, s.actionZh].filter(Boolean).join(' → '));
      const prefix = isEn ? `Step ${idx + 1}` : `步驟 ${idx + 1}`;
      return `${prefix}: ${text}`;
    }).join('\n');
  }
  const rcaSummary = isEn ? (ocap.rcaEn || '') : (ocap.rcaZh || '');
  const d4Details = [rcaSummary, rcaSteps].filter(Boolean).join('\n');

  // 這是教學範本：只帶入 OCAP 的標準做法，現場才知道的結果一律留白待填
  return {
    chId,
    reportId: `8D-${chId.toUpperCase()}-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}`,
    date: new Date().toISOString().slice(0, 10),
    title: isEn ? `8D Report Template: ${title}` : `8D 異常改善工程報告範本：${title}`,
    d1: isEn ? 'Champion: (fill in) | Leader: (fill in, usually a senior PIE engineer) | Members: (fill in: process, equipment, yield, quality)' : '負責人：（待填） | 主組長：（待填，通常是資深整合工程師 PIE） | 組員：（待填：製程 PE、設備 EE、良率 YE、品質 QA）',
    d2: isEn ? `[What] ${title}\n[When] (fill in: time detected)\n[Where] Module ${chId.toUpperCase()}; tool (fill in)\n[Trigger] ${trigger}\n[Scope] (fill in: affected lots, wafer count, lots on the same recipe)` : `【異常現象】${title}\n【發生時間】（待填：檢出時間）\n【發生位置】${chId.toUpperCase()} 站點；機台（待填）\n【觸發標準】${trigger}\n【受害範圍】（待填：受影響批號、片數與同 Recipe 的關聯批次）`,
    d3: isEn ? `[Immediate Action per OCAP] ${containment}\n[Traceability] (fill in: lots checked before and after on the same tool)\n[Tool State] (fill in: tool status and when dispatch was locked)` : `【OCAP 規定的緊急防堵】${containment}\n【批次追溯】（待填：同一機台前後清查了哪些批次）\n【機台處置】（待填：機台狀態與鎖定派工的時間）`,
    d4: isEn ? `[Root cause direction per OCAP; confirm with evidence]\n${d4Details || '(fill in: 5-Why and failure-analysis evidence)'}` : `【OCAP 的根因方向，須以證據確認】\n${d4Details || '（待填：5-Why 與失效分析證據）'}`,
    d5: isEn ? `[Selected PCA] (fill in: chosen action, owner, due date and why it removes the root cause)` : `【永久對策評選】（待填：選定的對策、負責人、完成日，以及它如何消除根因）`,
    d6: isEn ? `[Validation] (fill in: monitor wafers run, sites measured, measured Cpk)\n[Acceptance rule] ${disposition}` : `【實施驗證】（待填：控片數、量測點數與實測 Cpk）\n【判定依據】${disposition}`,
    d7: isEn ? `[Poka-Yoke per OCAP] ${prevention}\n(fill in: dates the Control Plan, FMEA and SPC hold rules were updated)` : `【OCAP 建議的防呆】${prevention}\n（待填：Control Plan、FMEA 與 SPC 自動 Hold 規則的更新日期）`,
    d8: isEn ? '[Closure] (fill in: approver and date; close only after D6 validation is complete)' : '【結案】（待填：核准人與日期；D6 驗證完成後才能結案）'
  };
}

/**
 * 把演練結果寫進 8D：有偏差的階段會讓 D3、D6、D8 停在未完成，不能結案
 */
export function buildCustomDrill8dReport(chId, lang, drill, stages, score, outcomeText) {
  const base = generate8dFromOcap(chId, lang);
  const isEn = lang === 'en';
  const lines = stages.map((stage, idx) => {
    const decision = drill.decisions[idx];
    const stageTitle = isEn ? stage.titleEn : stage.titleZh;
    const chosen = decision
      ? (isEn ? decision.choice.labelEn : decision.choice.labelZh)
      : (isEn ? 'Not selected' : '未選擇');
    const std = isEn ? stage.standardEn : stage.standardZh;
    const tag = decision?.choice.isOptimal
      ? (isEn ? 'Aligned with OCAP' : '符合標準')
      : (isEn ? 'Deviation' : '偏差處置');
    return isEn
      ? `- ${stageTitle} [${tag}]\n  Your Decision: ${chosen}\n  Standard OCAP: ${std}`
      : `- ${stageTitle}【${tag}】\n  演練決策：${chosen}\n  標準 OCAP：${std}`;
  }).join('\n');

  const summaryBlock = isEn
    ? `[OCAP Drill Assessment]\nScore: ${score} / 100 (${outcomeText})\nProjected Scrap Risk: ${drill.scrapRisk}% | Downtime Risk: ${drill.downtimeRisk}%\n\n[Decision Comparison Log]\n${lines}`
    : `【OCAP 實戰演練評估】\n演練得分：${score} / 100（${outcomeText}）\n預估報廢風險：${drill.scrapRisk}% ｜ 停機風險：${drill.downtimeRisk}%\n\n【四階段決策對照紀錄】\n${lines}`;

  const wrong = stages.map((stage, idx) => ({ stage, choice: drill.decisions[idx]?.choice })).filter(({ choice }) => !choice?.isOptimal);
  const missing = wrong.map(({ stage }) => isEn ? `- ${stage.titleEn}: still to do: ${stage.standardEn}` : `- ${stage.titleZh}：還要做到 ${stage.standardZh}`).join('\n');
  const label = idx => {
    const choice = drill.decisions[idx]?.choice;
    return choice ? (isEn ? choice.labelEn : choice.labelZh) : (isEn ? 'Not recorded' : '未記錄');
  };
  const contained = Boolean(drill.decisions[0]?.choice.isOptimal);

  return {
    ...base,
    title: isEn ? `${base.title} (Drill Log)` : `${base.title}（實戰演練客製化版）`,
    d2: `${base.d2}\n\n${isEn ? `[Drill Risk Snapshot] Scrap Risk ${drill.scrapRisk}%, Downtime Risk ${drill.downtimeRisk}%` : `【演練風險快照】報廢風險 ${drill.scrapRisk}% ｜ 停機風險 ${drill.downtimeRisk}%`}`,
    d3: `${base.d3}\n\n${isEn
      ? `Stage 1 Decision: ${label(0)}\n${contained ? 'This matches the OCAP containment step.' : `[Containment incomplete] Still to do: ${stages[0].standardEn}`}`
      : `階段 1 防堵演練決策：${label(0)}\n${contained ? '與 OCAP 的防堵步驟一致。' : `【防堵未完成】還要做到：${stages[0].standardZh}`}`}`,
    d4: `${base.d4}\n\n${summaryBlock}`,
    d6: `${base.d6}\n\n${isEn ? `Stage 4 Disposition Decision: ${label(3)}` : `階段 4 處置演練決策：${label(3)}`}\n${wrong.length
      ? (isEn ? `[Validation incomplete] ${wrong.length} stage(s) deviate from the OCAP:\n${missing}` : `【驗證未完成】有 ${wrong.length} 個階段偏離 OCAP：\n${missing}`)
      : (isEn ? 'All four stages match the OCAP. Fill in the measured results before judging recovery.' : '四個階段都符合 OCAP；仍要填入實際量測結果，才能判定是否恢復。')}`,
    d8: `${wrong.length
      ? (isEn ? `[Cannot close] Correct the ${wrong.length} deviating stage(s) and complete validation first.` : `【不能結案】先改正 ${wrong.length} 個偏離的階段，並完成驗證。`)
      : base.d8}\n\n${isEn ? `Drill Score: ${score}/100 (${outcomeText})` : `演練評分：${score} / 100（${outcomeText}）`}`
  };
}

/**
 * 讀取已暫存的 8D 草稿
 * @param {string} chId
 * @returns {Record<string, string> | null}
 */
export function load8dDraft(chId) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const store = JSON.parse(raw);
    return store[chId] || null;
  } catch {
    return null;
  }
}

/**
 * 保存 8D 草稿至 localStorage
 * @param {string} chId
 * @param {Record<string, string>} data
 */
export function save8dDraft(chId, data) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || '{}';
    const store = JSON.parse(raw);
    store[chId] = { ...data, updatedAt: new Date().toISOString() };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch (e) {
    console.warn('Failed to save 8D draft to localStorage:', e);
  }
}

/**
 * 匯出 8D 表單為標準 Markdown 格式
 * @param {Record<string, string>} report
 * @param {'zh'|'en'} [lang='zh']
 * @returns {string}
 */
export function export8dToMarkdown(report, lang = 'zh') {
  if (lang === 'en') {
    return `# ${report.title || '8D Excursion Engineering Report'}\n\n` +
      `> Report ID: ${report.reportId} | Date: ${report.date}\n\n` +
      `## D1: Team Formation\n${report.d1}\n\n` +
      `## D2: Problem Description (5W2H)\n${report.d2}\n\n` +
      `## D3: Interim Containment Actions (ICA)\n${report.d3}\n\n` +
      `## D4: Root Cause Analysis (RCA)\n${report.d4}\n\n` +
      `## D5: Permanent Corrective Actions (PCA)\n${report.d5}\n\n` +
      `## D6: Implement & Validate PCA\n${report.d6}\n\n` +
      `## D7: Prevent Recurrence (Poka-Yoke)\n${report.d7}\n\n` +
      `## D8: Team Recognition & Closure\n${report.d8}\n`;
  }
  return `# ${report.title || '8D 異常改善工程報告'}\n\n` +
    `> 報告編號：${report.reportId} | 建立日期：${report.date}\n\n` +
    `## D1：改善小組建立\n${report.d1}\n\n` +
    `## D2：問題與異常描述（5W2H）\n${report.d2}\n\n` +
    `## D3：緊急防堵隔離對策（ICA）\n${report.d3}\n\n` +
    `## D4：根本原因分析（RCA）\n${report.d4}\n\n` +
    `## D5：永久改善對策（PCA）\n${report.d5}\n\n` +
    `## D6：實施與驗證對策\n${report.d6}\n\n` +
    `## D7：預防再發與防呆互鎖\n${report.d7}\n\n` +
    `## D8：團隊肯定與結案歸檔\n${report.d8}\n`;
}
