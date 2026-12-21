import { waferScrollSvg } from './wafer-scroll.js';

// 長卷每站只有約 100px 寬，英文全名放不下兩行：站名列用短名，全名在 title 與下方說明的標題。
// data/fab-flow.js 有雜湊鎖，短名放在這裡，順序同 FAB_FLOW_NODES
const SHORT_NAMES_EN = ['Ingot & Wafer', 'Oxidation', 'Lithography', 'Plasma Etch', 'Implant & Anneal', 'Film Deposition', 'CMP', 'RCA Clean', 'Metallization', 'FinFET & GAA', 'Metrology & Yield', 'Probe & Package'];
let unrolled = false;

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}

/**
 * 將站點摘要修剪為易讀的單句預覽，支援中英文句讀並避開單字腰斬。
 *
 * @param {string} summary 原始站點摘要文字
 * @param {boolean} isEn 是否為英文介面
 * @returns {string} 修剪後的預覽文字
 */
function shortText(summary, isEn) {
  const raw = String(summary || '').replace(/\s+/g, ' ').trim();
  if (!raw) return '';
  if (isEn) {
    const firstSentence = raw.split(/(?<=[.!?])\s+/)[0].trim();
    const limit = 160;
    if (firstSentence.length <= limit) return firstSentence;
    const slice = firstSentence.slice(0, limit);
    const commaPivot = slice.lastIndexOf(',');
    const spacePivot = slice.lastIndexOf(' ');
    const pivot = commaPivot > 64 ? commaPivot : spacePivot;
    const clipped = (pivot > 36 ? slice.slice(0, pivot) : slice).replace(/[,;:\s]+$/, '').trim();
    return `${clipped}…`;
  }
  const sentence = raw.split('。')[0].trim();
  if (sentence.length <= 96) return `${sentence}。`;
  const slice = sentence.slice(0, 96);
  const pivot = Math.max(slice.lastIndexOf('，'), slice.lastIndexOf('、'), slice.lastIndexOf(','));
  return `${(pivot > 36 ? slice.slice(0, pivot) : slice).trim()}…`;
}

/**
 * 首頁十二站：上方是製程剖面長卷，下方是站名按鈕與所選站的說明。
 *
 * @param {HTMLElement} container 容器
 * @param {object[]} nodes FAB_FLOW_NODES
 * @param {boolean} isEn 是否為英文介面
 * @param {string} heading 區塊標題
 */
export function mountFabFlow(container, nodes, isEn, heading) {
  if (!container || !nodes?.length) return;
  const label = isEn ? 'Teaching fab flow' : '教學用製程流程';
  const drawing = isEn
    ? 'Cross-sections of the twelve stations, from quartz sand and a silicon ingot on the left to advanced packaging on the right'
    : '十二站製程剖面長卷：左端是石英砂與矽晶棒，往右依序是各站剖面，右端是先進封裝';
  const buttons = nodes.map((node, index) => {
    const fullName = isEn ? node.nameEn : node.nameZh;
    // 站名括號內的縮寫（ALD / CVD / PVD）另起一行小字
    const [, base, abbr] = fullName.match(/^(.+?)(?:\s*\((.+)\))?$/);
    const name = isEn ? SHORT_NAMES_EN[index] : base;
    const sub = abbr === name ? '' : abbr;
    return `<li><button type="button" class="fab-station" data-station="${index}" title="${escapeHtml(fullName)}" aria-pressed="${index === 0 ? 'true' : 'false'}" tabindex="${index === 0 ? '0' : '-1'}"><b>${Number(node.num)}</b> <span>${escapeHtml(name).replace(/與|機械|金屬化|微影|製程/, '$&<wbr>')}</span>${sub ? ` <i>${escapeHtml(sub)}</i>` : ''}</button></li>`;
  }).join('');
  container.innerHTML = `<section class="fab-flow" aria-labelledby="fabFlowTitle">
    <div class="fab-flow-intro"><h2 id="fabFlowTitle">${escapeHtml(heading)}</h2>
    <p>${isEn
      ? 'Select or focus a station to read the opening of its summary under the drawing. This is a teaching order, not the official route of any fab. The cross-sections are illustrative and not to scale, magnification differs by station, and the CMP station is drawn wafer side up for comparison.'
      : '點選或把焦點移到某一站，長卷下方會顯示該站摘要的開頭。這是教學順序，不是特定晶圓廠的正式路線。剖面為示意，未按比例，各站放大倍率不同；平坦化一站為便於對照，把晶圓面朝上繪製。'}</p></div>
    <div class="fab-roll${unrolled ? '' : ' is-unrolling'}"><div class="fab-roll-track">
      <div class="fab-beam"></div>
      <svg viewBox="0 80 2400 580" role="img" aria-label="${drawing}">${waferScrollSvg()}</svg>
      <ol class="fab-flow-list" aria-label="${label}">${buttons}</ol>
    </div></div>
    <div id="fabFlowDetail" class="fab-flow-detail" role="region" aria-live="polite"></div>
  </section>`;
  unrolled = true;
  const stationButtons = [...container.querySelectorAll('.fab-station')];
  const beam = container.querySelector('.fab-beam');
  const drawingEl = container.querySelector('.fab-roll svg');
  const detail = container.querySelector('#fabFlowDetail');
  const show = index => {
    const node = nodes[index];
    const summary = isEn ? node.summaryEn : node.summaryZh;
    const title = isEn ? (node.chapterTitleEn || node.chapterTitle) : (node.chapterTitleZh || node.chapterTitle);
    const name = isEn ? node.nameEn : node.nameZh;
    stationButtons.forEach((button, buttonIndex) => {
      const on = buttonIndex === index;
      button.setAttribute('aria-pressed', on ? 'true' : 'false');
      button.tabIndex = on ? 0 : -1;
    });
    beam.style.transform = `translateX(${index * 100}%)`;
    detail.innerHTML = `<h3>${escapeHtml(name)}</h3><p>${escapeHtml(shortText(summary, isEn))}</p><a href="#${escapeHtml(node.chapterId)}">${escapeHtml(isEn ? `Read ${title}` : `閱讀${title}`)}</a>`;
  };
  show(0);
  // 滑鼠可直接點圖上的某一站；鍵盤走下方的站名按鈕
  drawingEl.addEventListener('click', event => {
    const box = drawingEl.getBoundingClientRect();
    show(Math.min(nodes.length - 1, Math.floor((event.clientX - box.left) / box.width * nodes.length)));
  });
  const list = container.querySelector('.fab-flow-list');
  const pick = event => {
    const button = event.target.closest('.fab-station');
    if (button) show(Number(button.dataset.station));
  };
  list.addEventListener('click', pick);
  list.addEventListener('focusin', pick);
  list.addEventListener('keydown', event => {
    const current = stationButtons.indexOf(document.activeElement);
    if (current < 0) return;
    const next = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? current + 1 : (event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? current - 1 : -1);
    if (event.key === 'Home') { event.preventDefault(); stationButtons[0].focus(); return; }
    if (event.key === 'End') { event.preventDefault(); stationButtons[stationButtons.length - 1].focus(); return; }
    if (next < 0 || next >= stationButtons.length) return;
    event.preventDefault();
    stationButtons[next].focus();
  });
}
