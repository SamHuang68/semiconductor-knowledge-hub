import { playSound } from './data/sound-fx.js';
import { REAL_PHOTOS_DATA } from './data/real-photos.js';
import { PHYSICS_CALCULATORS } from './data/calculators-data.js';
import { OCAP_TREES } from './data/ocap-data.js';
import { CONCEPT_QUIZZES } from './data/quiz-data.js';
import { EIGHT_D_DISCIPLINES, generate8dFromOcap, export8dToMarkdown } from './data/eight-d-data.js';
import { renderSensitivityPlot } from './data/curve-plotter.js';
import { prepareDiagramReading, bindDiagramReading, disposeDiagramReading, portableDiagram } from './engineering-diagram-reader.js';
import { bindScrollFade, revealActiveTab } from './route-chrome.js';
import { icon } from './icons.js';
import { formulaHtml } from './inline-math.js';

// 共用工程物件的 DOM 更新、事件綁定與全螢幕生命週期。
const states = new WeakMap();
const listeners = new WeakMap();

const ALL_PHOTO_IDS = [
  'ch00', 'ch01', 'ch02', 'ch03', 'ch04', 'ch05', 'ch06', 'ch07', 'ch08', 'ch09',
  'ch10', 'ch11', 'ch12', 'ch13', 'ch14', 'ch15', 'ch16', 'ch17', 'ch18', 'ch19',
  'ch20', 'ch21', 'ch22', 'ch23', 'ch24', 'app-glossary', 'app-jargon', 'app-reading'
];

export function bindEngineeringEvent(element, type, handler) {
  if (!element) return;
  let entries = listeners.get(element);
  if (!entries) { entries = new Map(); listeners.set(element, entries); }
  if (entries.has(type)) element.removeEventListener?.(type, entries.get(type));
  element.addEventListener(type, handler);
  entries.set(type, handler);
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// 圖示加文字的按鈕內容；文字承擔名稱，圖示只是輔助
function setButton(button, iconName, text) {
  button.innerHTML = `${icon(iconName)}<span>${escapeHtml(text)}</span>`;
}

function detectChId(container, card) {
  const fromAttr = container.getAttribute?.('data-ch-id');
  if (fromAttr) return fromAttr;
  const badge = card.querySelector('.eng-obj-badge')?.textContent || '';
  const match = badge.match(/CH\s*(\d{2})/i);
  if (match) return 'ch' + match[1];
  if (badge.includes('GLOSSARY') || badge.includes('APPENDIX A') || badge.includes('附錄 A')) return 'app-glossary';
  if (badge.includes('JARGON') || badge.includes('APPENDIX B') || badge.includes('附錄 B')) return 'app-jargon';
  if (badge.includes('READING') || badge.includes('APPENDIX C') || badge.includes('附錄 C')) return 'app-reading';
  const titleId = card.querySelector('h2.eng-obj-title')?.id || '';
  const titleMatch = titleId.match(/engObj(Ch\d{2}|(?:App)?[A-Za-z]+)Title/i);
  if (titleMatch) {
    const key = titleMatch[1];
    if (key.toLowerCase().startsWith('ch')) return key.toLowerCase();
    if (/^(?:App)?Glossary$/i.test(key)) return 'app-glossary';
    if (/^(?:App)?Jargon$/i.test(key)) return 'app-jargon';
    if (/^(?:App)?Reading$/i.test(key)) return 'app-reading';
  }
  return null;
}

function stateFor(container) {
  let state = states.get(container);
  if (!state) {
    state = {
      dialog: null,
      placeholder: null,
      cleanup: null,
      labels: null,
      status: '',
      fallback: '',
      viewMode: 'split',
      curtainPos: 50,
      showHotspots: true
    };
    states.set(container, state);
  }
  return state;
}

export function registerEngineeringCleanup(container, cleanup) {
  stateFor(container).cleanup = cleanup;
}

// 相同結構保留原生控制項，讓焦點及滑鼠拖曳不因重新繪圖而中斷。
function syncNode(current, next) {
  if (current.nodeType !== next.nodeType ||
      (current.nodeType === 1 && (current.tagName !== next.tagName ||
       current.namespaceURI !== next.namespaceURI || current.id !== next.id))) {
    current.replaceWith(next);
    return next;
  }
  if (current.nodeType !== 1) {
    if (current.nodeValue !== next.nodeValue) current.nodeValue = next.nodeValue;
    return current;
  }
  for (const attr of [...current.attributes]) {
    if (!next.hasAttribute(attr.name)) current.removeAttribute(attr.name);
  }
  for (const attr of next.attributes) {
    if (current.getAttribute(attr.name) !== attr.value) current.setAttribute(attr.name, attr.value);
  }
  const children = [...next.childNodes];
  children.forEach((child, index) => {
    if (current.childNodes[index]) syncNode(current.childNodes[index], child);
    else current.append(child);
  });
  while (current.childNodes.length > children.length) current.lastChild.remove();
  if (current.tagName === 'INPUT' && current.value !== next.value) current.value = next.value;
  return current;
}

function focusable(dialog) {
  return [...dialog.querySelectorAll('button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href], summary, [tabindex="0"]')]
    .filter(node => node.getClientRects().length && !node.closest('[hidden]'));
}

function closeFullscreen(container, returnFocus = true) {
  const state = states.get(container);
  if (!state?.dialog) return;
  state.returnFocus = returnFocus;
  if (state.dialog.open) state.dialog.close();
  state.restore?.();
}

function openFullscreen(container) {
  const state = stateFor(container);
  if (state.dialog?.open) { closeFullscreen(container); return; }
  const doc = container.ownerDocument;
  const dialog = doc.createElement('dialog');
  dialog.className = 'eng-obj-dialog';
  const card = container.querySelector('.eng-obj-card');
  dialog.setAttribute('aria-labelledby', card.getAttribute('aria-labelledby'));
  const placeholder = doc.createComment('工程物件原位置');
  container.before(placeholder);
  state.placeholder = placeholder;
  state.dialog = dialog;
  state.top = container.getBoundingClientRect().top;
  state.returnFocus = true;
  dialog.append(container);
  doc.body.append(dialog);
  card.classList.add('is-fullscreen');
  dialog.addEventListener('keydown', event => {
    event.stopPropagation();
    if (event.key !== 'Tab') return;
    const nodes = focusable(dialog);
    const first = nodes[0], last = nodes.at(-1);
    if (!first) return;
    if (event.shiftKey && doc.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && doc.activeElement === last) { event.preventDefault(); first.focus(); }
  });
  let restored = false;
  state.restore = () => {
    if (restored) return;
    if (dialog.open) return;
    restored = true;
    card.classList.remove('is-fullscreen');
    if (placeholder.isConnected) placeholder.replaceWith(container);
    dialog.remove();
    state.dialog = null;
    state.placeholder = null;
    const button = container.querySelector('[data-action="fullscreen"]');
    button?.setAttribute('aria-expanded', 'false');
    if (button) setButton(button, 'expand', state.labels.btn_fullscreen);
    if (state.returnFocus && container.isConnected) {
      window.scrollBy({ top: container.getBoundingClientRect().top - state.top, behavior: 'instant' }); // 放大時轉過方向，頁面高度會不同，所以對模型的位置
      button?.focus({ preventScroll: true });
    }
  };
  dialog.addEventListener('close', state.restore, { once: true });
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    closeFullscreen(container);
  });
  dialog.showModal();
  const button = container.querySelector('[data-action="fullscreen"]');
  button.setAttribute('aria-expanded', 'true');
  setButton(button, 'close', state.labels.btn_fullscreen_exit);
  button.focus({ preventScroll: true });
}

async function copySvg(container) {
  const state = stateFor(container);
  const diagrams = [...container.querySelectorAll('.eng-obj-viewport > svg')];
  const svg = diagrams[0];
  const feedback = container.querySelector('.eng-obj-copy-feedback');
  const status = feedback.querySelector('[role="status"]');
  const field = feedback.querySelector('textarea');
  if (!svg) {
    state.status = state.isScopedEnglish ? 'No SVG is available for the current diagram.' : '目前圖形沒有可複製的 SVG。';
    status.textContent = state.status;
    feedback.hidden = false;
    return;
  }
  let code = portableDiagram(svg).outerHTML;
  if (diagrams.length > 1) {
    const exported = container.ownerDocument.createElementNS('http://www.w3.org/2000/svg', 'svg');
    exported.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    const width = Math.max(...diagrams.map(diagram => diagram.viewBox.baseVal.width));
    let height = 0;
    for (const diagram of diagrams) {
      const copy = portableDiagram(diagram);
      const partHeight = diagram.viewBox.baseVal.height * width / diagram.viewBox.baseVal.width;
      copy.setAttribute('x', '0');
      copy.setAttribute('y', String(height));
      copy.setAttribute('width', String(width));
      copy.setAttribute('height', String(partHeight));
      exported.append(copy);
      height += partHeight;
    }
    exported.setAttribute('viewBox', `0 0 ${width} ${height}`);
    code = exported.outerHTML;
  }
  try {
    if (!navigator.clipboard?.writeText) throw new Error('剪貼簿不可用');
    await navigator.clipboard.writeText(code);
    if (!container.isConnected) return;
    state.status = state.labels.btn_copied_svg;
    state.fallback = '';
    status.textContent = state.status;
    field.hidden = true;
    field.value = '';
  } catch {
    if (!container.isConnected) return;
    state.status = state.isScopedEnglish ? 'Automatic copying did not complete. Copy the current SVG manually from the field below.' : '自動複製未完成。可從下方欄位手動複製目前的 SVG。';
    state.fallback = code;
    status.textContent = state.status;
    field.hidden = false;
    field.value = code;
    field.focus({ preventScroll: true });
    field.select();
  }
  feedback.hidden = false;
}

// 關閉的方式有按鈕、Esc 與瀏覽器自行關閉（例如手機返回鍵），移除一律掛在 close 事件，視窗才不會留在頁面上
function createModal(doc) {
  const dialog = doc.createElement('dialog');
  dialog.setAttribute('aria-modal', 'true');
  dialog.addEventListener('close', () => dialog.remove(), { once: true });
  return dialog;
}

// 重建內容會換掉按鈕，鍵盤焦點跟著掉到視窗外，視窗就收不到方向鍵。
// 重建後放回同一顆按鈕；按鈕已不在或停用時，放在視窗本身
function redrawModal(dialog, markup) {
  const { classList, dataset } = dialog.ownerDocument.activeElement;
  const names = [...classList].filter(name => !name.startsWith('is-')).join(' ');
  dialog.innerHTML = markup;
  if (!dialog.open) return;
  const same = [...dialog.getElementsByClassName(names)].find(node => node.dataset.idx === dataset.idx && !node.disabled);
  (same ?? dialog).focus({ preventScroll: true });
}

/**
 * 實體電顯與機台照片全螢幕高解析 Lightbox 檢視器
 */
export function openPhotoLightbox(initialId, lang, doc) {
  let currentIdx = Math.max(0, ALL_PHOTO_IDS.indexOf(initialId));
  const dialog = createModal(doc);
  dialog.className = 'photo-lightbox-modal';
  dialog.setAttribute('aria-label', lang === 'en' ? 'Authentic Semiconductor Micrograph Lightbox' : '半導體微觀實體圖鑑燈箱');

  let zoom = 1;
  let panX = 0;
  let panY = 0;
  let startX = 0;
  let startY = 0;
  let showHotspots = true;

  function renderContent() {
    const photoId = ALL_PHOTO_IDS[currentIdx];
    const photo = REAL_PHOTOS_DATA[photoId];
    if (!photo) return;
    dialog.classList.toggle('has-photo-reference', Boolean(photo.reference));

    const title = lang === 'en' ? photo.titleEn : photo.titleZh;
    const cat = lang === 'en' ? photo.categoryEn : photo.categoryZh;
    const scale = lang === 'en' ? photo.scaleEn : photo.scaleZh;
    const match = lang === 'en' ? photo.matchEn : photo.matchZh;
    const metrology = photo.metrology || {};
    const tech = lang === 'en' ? (metrology.techniqueEn || '') : (metrology.techniqueZh || '');
    const mag = metrology['mag' + (lang === 'en' ? 'En' : 'Zh')] ?? metrology.mag ?? '';
    const volt = metrology['voltage' + (lang === 'en' ? 'En' : 'Zh')] ?? metrology.voltage ?? '';
    const fov = metrology['fov' + (lang === 'en' ? 'En' : 'Zh')] ?? metrology.fov ?? '';
    const hotspots = photo.hotspots || [];

    redrawModal(dialog, `
      <div class="lightbox-shell">
        <header class="lightbox-header">
          <div class="lightbox-header-info">
            <span class="lightbox-badge">${escapeHtml(photoId.toUpperCase())}</span>
            <span class="lightbox-cat">${escapeHtml(cat)}</span>
            <h2 class="lightbox-title">${escapeHtml(title)}</h2>
          </div>
          <div class="lightbox-actions">
            <button type="button" class="lightbox-btn lb-btn-zoom-in" title="${lang === 'en' ? 'Zoom In (+)' : '放大檢視'}">${icon('zoom-in')}</button>
            <button type="button" class="lightbox-btn lb-btn-zoom-out" title="${lang === 'en' ? 'Zoom Out (-)' : '縮小檢視'}">${icon('zoom-out')}</button>
            <button type="button" class="lightbox-btn lb-btn-zoom-reset" title="${lang === 'en' ? 'Reset 100%' : '重置 1:1'}">1:1</button>
            <button type="button" class="lightbox-btn lb-btn-hotspots ${showHotspots ? 'is-active' : ''}" title="${lang === 'en' ? 'Toggle Hotspots' : '切換特徵標記'}">${icon('target')}</button>
            <button type="button" class="lightbox-btn lb-btn-close" title="${lang === 'en' ? 'Close (Esc)' : '關閉燈箱'}">${icon('close')}</button>
          </div>
        </header>

        <div class="lightbox-canvas-wrap">
          <button type="button" class="lightbox-nav-btn lb-prev" title="${lang === 'en' ? 'Previous Photo (Left Arrow)' : '上一張照片'}">${icon('arrow-left')}</button>
          <div class="lightbox-viewport">
            <div class="lightbox-transform-layer" style="transform: translate(${panX}px, ${panY}px) scale(${zoom});">
              <img src="${escapeHtml(photo.src)}" alt="${escapeHtml(title)}" class="lightbox-img" draggable="false">
              ${showHotspots && hotspots.length ? `
                <div class="lightbox-hotspots-layer">
                  ${hotspots.map((h, i) => `
                    <button type="button" class="photo-hotspot-pin" style="left:${h.x}%; top:${h.y}%;" data-idx="${i}" aria-label="${i + 1} ${escapeHtml(lang === 'en' ? h.labelEn : h.labelZh)}">
                      <span class="hotspot-pulse"></span>
                      <span class="hotspot-dot">${i + 1}</span>
                    </button>
                  `).join('')}
                </div>
              ` : ''}
            </div>
            ${photo.reference ? '' : '<div class="lightbox-hotspot-card" hidden></div>'}
          </div>
          <button type="button" class="lightbox-nav-btn lb-next" title="${lang === 'en' ? 'Next Photo (Right Arrow)' : '下一張照片'}">${icon('arrow-right')}</button>
        </div>

        <footer class="lightbox-footer">
          ${photo.reference ? '<div class="lightbox-hotspot-card" role="status" hidden></div>' : ''}
          <div class="lightbox-metrology">
            <span class="lb-metro-item"><strong>${lang === 'en' ? 'Technique:' : '檢測技術:'}</strong> ${escapeHtml(tech)}</span>
            <span class="lb-metro-item"><strong>${lang === 'en' ? 'Magnification:' : '倍率:'}</strong> ${escapeHtml(mag)}</span>
            <span class="lb-metro-item"><strong>${lang === 'en' ? 'Energy/Bias:' : '能量/偏壓:'}</strong> ${escapeHtml(volt)}</span>
            <span class="lb-metro-item"><strong>${lang === 'en' ? 'Field of View:' : '視場 (FOV):'}</strong> ${escapeHtml(fov)}</span>
            <span class="lb-metro-item"><strong>${lang === 'en' ? 'Scale:' : '尺度規格:'}</strong> ${escapeHtml(scale)}</span>
          </div>
          ${renderPhotoSource(photo, lang)}
          <div class="lightbox-match-bar">
            <strong>${lang === 'en' ? 'Physical Significance:' : '理論與物理實證：'}</strong> ${escapeHtml(match)}
          </div>
        </footer>
      </div>
    `);

    bindLightboxEvents();
  }

  function bindLightboxEvents() {
    const viewport = dialog.querySelector('.lightbox-viewport');
    const card = dialog.querySelector('.lightbox-hotspot-card');

    dialog.querySelector('.lb-btn-zoom-in')?.addEventListener('click', () => {
      zoom = Math.min(zoom * 1.3, 5.0);
      updateTransform();
    });
    dialog.querySelector('.lb-btn-zoom-out')?.addEventListener('click', () => {
      zoom = Math.max(zoom / 1.3, 0.5);
      updateTransform();
    });
    dialog.querySelector('.lb-btn-zoom-reset')?.addEventListener('click', () => {
      zoom = 1; panX = 0; panY = 0;
      updateTransform();
    });
    dialog.querySelector('.lb-btn-hotspots')?.addEventListener('click', () => {
      showHotspots = !showHotspots;
      renderContent();
    });
    dialog.querySelector('.lb-btn-close')?.addEventListener('click', () => {
      dialog.close();
    });

    dialog.querySelector('.lb-prev')?.addEventListener('click', () => {
      currentIdx = (currentIdx - 1 + ALL_PHOTO_IDS.length) % ALL_PHOTO_IDS.length;
      zoom = 1; panX = 0; panY = 0;
      renderContent();
    });
    dialog.querySelector('.lb-next')?.addEventListener('click', () => {
      currentIdx = (currentIdx + 1) % ALL_PHOTO_IDS.length;
      zoom = 1; panX = 0; panY = 0;
      renderContent();
    });

    viewport?.addEventListener('pointerdown', e => {
      if (!e.isPrimary || e.target.closest('.photo-hotspot-pin')) return;
      startX = e.clientX - panX;
      startY = e.clientY - panY;
      viewport.style.cursor = 'grabbing';
      // 拖曳會移出照片範圍，所以監聽 window；放開就移除，否則關閉後的視窗會一直被留住
      const drag = new AbortController();
      window.addEventListener('pointermove', e => {
        if (!e.isPrimary) return;
        panX = e.clientX - startX;
        panY = e.clientY - startY;
        updateTransform();
      }, { signal: drag.signal });
      // 拖到標題列或說明時不選取文字；不擋 mousedown，點照片才會照舊把鍵盤焦點帶回視窗
      window.getSelection().removeAllRanges();
      window.addEventListener('selectstart', e => e.preventDefault(), { signal: drag.signal });
      for (const end of ['pointerup', 'pointercancel']) {
        window.addEventListener(end, () => {
          viewport.style.cursor = 'grab';
          drag.abort();
        }, { signal: drag.signal });
      }
    });

    viewport?.addEventListener('wheel', e => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 1.15 : 0.87;
      zoom = Math.min(Math.max(zoom * delta, 0.4), 6.0);
      updateTransform();
    }, { passive: false });

    dialog.querySelectorAll('.photo-hotspot-pin').forEach(pin => {
      pin.addEventListener('mouseenter', () => showHotspotCard(pin));
      pin.addEventListener('click', e => {
        e.stopPropagation();
        showHotspotCard(pin);
      });
    });

    function showHotspotCard(pin) {
      const idx = parseInt(pin.dataset.idx, 10);
      const photo = REAL_PHOTOS_DATA[ALL_PHOTO_IDS[currentIdx]];
      const h = photo?.hotspots?.[idx];
      if (!h || !card) return;
      const label = lang === 'en' ? h.labelEn : h.labelZh;
      const detail = lang === 'en' ? h.detailEn : h.detailZh;
      card.innerHTML = `
        <div class="hotspot-card-badge">${lang === 'en' ? `HOTSPOT #${idx + 1}` : `微觀特徵 #${idx + 1}`}</div>
        <div class="hotspot-card-title">${escapeHtml(label)}</div>
        <div class="hotspot-card-detail">${escapeHtml(detail)}</div>
      `;
      card.hidden = false;
    }

    viewport?.addEventListener('click', e => {
      if (!e.target.closest('.photo-hotspot-pin') && !e.target.closest('.lightbox-hotspot-card')) {
        if (card) card.hidden = true;
      }
    });

    function updateTransform() {
      const layer = dialog.querySelector('.lightbox-transform-layer');
      if (layer) layer.style.transform = `translate(${panX}px, ${panY}px) scale(${zoom})`;
    }
  }

  dialog.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      e.preventDefault(); // 疊在全螢幕模型上時，一次只關最上層
      dialog.close();
    } else if (e.key === 'ArrowLeft') {
      currentIdx = (currentIdx - 1 + ALL_PHOTO_IDS.length) % ALL_PHOTO_IDS.length;
      zoom = 1; panX = 0; panY = 0;
      renderContent();
    } else if (e.key === 'ArrowRight') {
      currentIdx = (currentIdx + 1) % ALL_PHOTO_IDS.length;
      zoom = 1; panX = 0; panY = 0;
      renderContent();
    } else if (e.key === '+' || e.key === '=') {
      zoom = Math.min(zoom * 1.3, 5.0);
      const layer = dialog.querySelector('.lightbox-transform-layer');
      if (layer) layer.style.transform = `translate(${panX}px, ${panY}px) scale(${zoom})`;
    } else if (e.key === '-') {
      zoom = Math.max(zoom / 1.3, 0.5);
      const layer = dialog.querySelector('.lightbox-transform-layer');
      if (layer) layer.style.transform = `translate(${panX}px, ${panY}px) scale(${zoom})`;
    } else if (e.key === '0') {
      zoom = 1; panX = 0; panY = 0;
      const layer = dialog.querySelector('.lightbox-transform-layer');
      if (layer) layer.style.transform = `translate(0px, 0px) scale(1)`;
    }
  });

  doc.body.append(dialog);
  renderContent();
  dialog.showModal();
}

/**
 * 物理定律即時計算沙盒彈窗 (Physics Sandbox Modal)
 */
export function openPhysicsCalculator(chId, lang, doc) {
  const calc = PHYSICS_CALCULATORS[chId];
  if (!calc) return;
  const dialog = createModal(doc);
  dialog.className = chId === 'ch21' ? 'physics-calc-modal ch21-physics-calc-modal' : ['ch05', 'ch06'].includes(chId) ? 'physics-calc-modal b3-physics-calc-modal' : ['ch08', 'ch09'].includes(chId) ? 'physics-calc-modal b4-physics-calc-modal' : ['ch07', 'ch10'].includes(chId) ? 'physics-calc-modal b5-physics-calc-modal' : ['ch11', 'ch12'].includes(chId) ? 'physics-calc-modal b6-physics-calc-modal' : ['ch13', 'ch14'].includes(chId) ? 'physics-calc-modal b7-physics-calc-modal' : ['ch15', 'ch16'].includes(chId) ? 'physics-calc-modal b8-physics-calc-modal' : ['ch17', 'ch18'].includes(chId) ? 'physics-calc-modal b9-physics-calc-modal' : ['ch00', 'ch01'].includes(chId) ? 'physics-calc-modal b10-physics-calc-modal' : ['ch02', 'ch03', 'ch22', 'ch23', 'ch24'].includes(chId) ? 'physics-calc-modal finish-physics-calc-modal' : 'physics-calc-modal';
  dialog.setAttribute('aria-label', lang === 'en' ? calc.titleEn : calc.titleZh);

  const paramState = {};
  for (const p of calc.params) {
    paramState[p.id] = p.default;
  }
  let plotWidth = 520;

  function render() {
    const title = lang === 'en' ? calc.titleEn : calc.titleZh;
    const desc = lang === 'en' ? calc.descriptionEn : calc.descriptionZh;
    const outputs = calc.calculate(paramState).map(out => ({
      ...out,
      label: lang === 'en' ? out.labelEn : out.labelZh,
      note: lang === 'en' ? out.noteEn : out.noteZh,
      unitText: (lang === 'en' ? (out.unitEn ?? out.unit) : (out.unitZh ?? out.unit)) || ''
    }));

    const template = doc.createElement('template');
    template.innerHTML = `
      <div class="calc-modal-shell">
        <header class="calc-modal-header">
          <div class="calc-title-area">
            <span class="calc-badge">${lang === 'en' ? 'PHYSICS SANDBOX' : '物理定律沙盒'}</span>
            <h2 class="calc-title">${escapeHtml(title)}</h2>
          </div>
          <button type="button" class="calc-close-btn" title="${lang === 'en' ? 'Close (Esc)' : '關閉視窗'}">${icon('close')}</button>
        </header>

        ${/* 手機才顯示：結果卡排在滑桿之後，拉滑桿時看不到，所以把同一組數值放一份在不捲動的這一列；讀屏軟體讀結果卡即可 */''}<div class="calc-live" aria-hidden="true">${outputs.map(out => `<div><span>${escapeHtml(out.label)}</span><strong>${escapeHtml(out.value)}${out.unitText ? ` <small>${escapeHtml(out.unitText)}</small>` : ''}</strong></div>`).join('')}</div>

        <div class="calc-body">
          <div class="calc-formula-banner">
            <span class="formula-label">${lang === 'en' ? 'Governing Formula:' : '物理統御方程式：'}</span>
            ${formulaHtml(calc.formulaLatex)}
            <p class="formula-desc">${escapeHtml(desc)}</p>
          </div>

          ${renderSensitivityPlot(chId, paramState, lang, plotWidth)}

          <div class="calc-grid">
            <div class="calc-inputs-pane">
              <h3 class="pane-title">${lang === 'en' ? 'Parameter Inputs' : '變數控制項'}</h3>
              <div class="calc-params-list">
                ${calc.params.map(p => {
                  const pName = lang === 'en' ? p.nameEn : p.nameZh;
                  const currentVal = paramState[p.id];
                  const pUnit = (lang === 'en' ? (p.unitEn ?? p.unit) : (p.unitZh ?? p.unit)) || '';
                  return `
                    <div class="calc-param-group" data-param="${p.id}">
                      <div class="calc-param-header">
                        <label class="calc-param-label" for="param-${p.id}">${escapeHtml(pName)}</label>
                        <span class="calc-param-value" id="val-${p.id}">${currentVal}${pUnit ? ` ${escapeHtml(pUnit)}` : ''}</span>
                      </div>
                      <input type="range" class="calc-slider" id="param-${p.id}"
                        min="${p.min}" max="${p.max}" step="${p.step}" value="${currentVal}"
                        aria-valuemin="${p.min}" aria-valuemax="${p.max}" aria-valuenow="${currentVal}">
                      ${p.presets ? `
                        <div class="calc-presets">
                          ${p.presets.map(pr => {
                            const presetLabel = lang === 'en' ? (pr.labelEn ?? pr.label) : (pr.labelZh ?? pr.label);
                            return `
                            <button type="button" class="calc-preset-btn ${currentVal === pr.val ? 'is-selected' : ''}" data-param="${p.id}" data-val="${pr.val}">${escapeHtml(presetLabel)}</button>
                          `;
                          }).join('')}
                        </div>
                      ` : ''}
                    </div>
                  `;
                }).join('')}
              </div>
            </div>

            <div class="calc-outputs-pane">
              <h3 class="pane-title">${lang === 'en' ? 'Real-Time Derived Outputs' : '即時物理計算結果'}</h3>
              <div class="calc-outputs-list">
                ${outputs.map(out => `
                    <div class="calc-output-card ${out.highlight ? 'is-highlight' : ''}">
                      <div class="output-label">${escapeHtml(out.label)}</div>
                      <div class="output-value-row">
                        <span class="output-num">${escapeHtml(out.value)}</span>
                        ${out.unitText ? `<span class="output-unit">${escapeHtml(out.unitText)}</span>` : ''}
                      </div>
                      ${out.note ? `<div class="output-note">${escapeHtml(out.note)}</div>` : ''}
                    </div>
                  `).join('')}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
    // 沿用 syncNode：保留正在拖曳或聚焦的滑桿，只更新變動的部分
    const next = template.content.firstElementChild;
    if (dialog.firstElementChild) syncNode(dialog.firstElementChild, next);
    else dialog.append(next);

    bindEvents();
  }

  function bindEvents() {
    bindEngineeringEvent(dialog.querySelector('.calc-close-btn'), 'click', () => {
      dialog.close();
    });

    dialog.querySelectorAll('.calc-slider').forEach(slider => {
      bindEngineeringEvent(slider, 'input', () => {
        const pId = slider.id.replace('param-', '');
        paramState[pId] = parseFloat(slider.value);
        render();
      });
    });

    dialog.querySelectorAll('.calc-preset-btn').forEach(btn => {
      bindEngineeringEvent(btn, 'click', () => {
        const pId = btn.dataset.param;
        const val = parseFloat(btn.dataset.val);
        paramState[pId] = val;
        render();
      });
    });
  }

  dialog.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      e.preventDefault(); // 疊在全螢幕模型上時，一次只關最上層
      dialog.close();
    }
  });

  doc.body.append(dialog);
  render();
  dialog.showModal();
  // 圖面依實際寬度繪製（最寬 520），手機上圖內的字才不會跟著縮小；轉向或改視窗大小時重畫
  new ResizeObserver(() => {
    const shown = Math.round(dialog.querySelector('.sensitivity-plot-container > svg')?.getBoundingClientRect().width ?? 0);
    const width = Math.min(520, shown);
    if (!width || width === plotWidth) return;
    plotWidth = width;
    render();
  }).observe(dialog);
}

/**
 * 異常處置決策樹 (OCAP Decision Modal)
 */

// 選項的顯示順序，每次打開快測都重排，記住「答案在第幾個」就沒有用
function shuffledOrder(length) {
  const order = Array.from({ length }, (_, i) => i);
  for (let i = length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

/**
 * 晶圓製造觀念隨堂快測彈窗 (Concept Quick-Quiz Modal)
 */
export function openQuizModal(chId, lang, doc) {
  const quizList = CONCEPT_QUIZZES[chId] || CONCEPT_QUIZZES.ch00;
  if (!quizList || !quizList.length) return;
  const dialog = createModal(doc);
  dialog.className = 'quiz-modal';
  dialog.setAttribute('aria-label', lang === 'en' ? 'Wafer Fabrication Concept Quick-Quiz' : '半導體晶圓製造觀念隨堂快測');

  let currentQ = 0;
  let selectedOption = null; // 畫面上的第幾個選項
  let isAnswered = false;
  const orders = quizList.map(q => shuffledOrder(q.optionsZh.length));
  const wrong = []; // 答錯的題號

  // 題目對到本頁哪一段：用標題文字找大綱裡的錨點，兩種語言各有自己的錨點
  function sectionLink(index) {
    const name = lang === 'en' ? quizList[index].sectionEn : quizList[index].sectionZh;
    const id = name && [...doc.querySelectorAll('.toc-link')].find(link => link.textContent === name)?.dataset.tocTarget;
    return id ? `<li>${lang === 'en' ? `Question ${index + 1}: ` : `第 ${index + 1} 題：`}<a class="quiz-section-link" href="#${escapeHtml(id)}">${escapeHtml(name)}</a></li>` : '';
  }

  // 每題答錯時給這一題的段落；最後一題列出全部答錯的，並顯示答對幾題
  function reviewHtml() {
    const isLast = currentQ === quizList.length - 1;
    const links = wrong.filter(index => isLast || index === currentQ).map(sectionLink).join('');
    const total = quizList.length;
    const right = total - wrong.length;
    const score = isLast ? `<p class="quiz-score">${lang === 'en' ? `You got ${right} of ${total} right` : `${total} 題答對 ${right} 題`}</p>` : '';
    const review = links ? `<p>${lang === 'en' ? 'Reread in this chapter' : '回到課文看這一段'}</p><ul>${links}</ul>` : '';
    return score || review ? `<div class="quiz-review">${score}${review}</div>` : '';
  }

  function render() {
    const q = quizList[currentQ];
    const order = orders[currentQ];
    const answerAt = order.indexOf(q.answer);
    const qText = lang === 'en' ? q.questionEn : q.questionZh;
    const opts = lang === 'en' ? q.optionsEn : q.optionsZh;
    const expText = lang === 'en' ? q.explanationEn : q.explanationZh;

    redrawModal(dialog, `
      <div class="quiz-shell">
        <header class="quiz-header">
          <div class="quiz-title-area">
            <span class="quiz-badge">${lang === 'en' ? 'CONCEPT QUICK-QUIZ' : '觀念隨堂快測'}</span>
            <span class="quiz-count">${lang === 'en' ? `Q ${currentQ + 1} / ${quizList.length}` : `第 ${currentQ + 1} / ${quizList.length} 題`}</span>
          </div>
          <button type="button" class="quiz-close-btn" title="${lang === 'en' ? 'Close (Esc)' : '關閉測驗'}">${icon('close')}</button>
        </header>

        <div class="quiz-body">
          <h3 class="quiz-question">${escapeHtml(qText)}</h3>
          <div class="quiz-options-list">
            ${order.map((from, idx) => {
              let optClass = 'quiz-opt-btn';
              let mark = ''; // 對錯不只靠顏色
              if (isAnswered) {
                if (idx === answerAt) {
                  optClass += ' is-correct';
                  mark = `<span class="opt-mark">${icon('check')}${lang === 'en' ? 'Correct answer' : '正確答案'}</span>`;
                } else if (idx === selectedOption) {
                  optClass += ' is-wrong';
                  mark = `<span class="opt-mark">${icon('close')}${lang === 'en' ? 'Your answer' : '你的答案'}</span>`;
                }
              } else if (selectedOption === idx) {
                optClass += ' is-selected';
              }
              return `
                <button type="button" class="${optClass}" data-idx="${idx}" ${isAnswered ? 'disabled' : ''}>
                  <span class="opt-prefix">${String.fromCharCode(65 + idx)}.</span>
                  <span class="opt-text">${escapeHtml(opts[from])}</span>${mark}
                </button>
              `;
            }).join('')}
          </div>

          ${isAnswered ? `
            <div class="quiz-feedback-box ${selectedOption === answerAt ? 'is-correct' : 'is-wrong'}">
              <div class="feedback-verdict">${selectedOption === answerAt ? icon('check') + (lang === 'en' ? 'Correct Answer!' : '回答正確！') : icon('close') + (lang === 'en' ? 'Incorrect!' : '回答有誤')}</div>
              <p class="feedback-explanation"><strong>${lang === 'en' ? 'Physics Explanation:' : '物理原理解析：'}</strong> ${escapeHtml(expText)}</p>
            </div>
            ${reviewHtml()}
          ` : ''}
        </div>

        <footer class="quiz-footer">
          ${!isAnswered ? `
            <button type="button" class="quiz-submit-btn" ${selectedOption === null ? 'disabled' : ''}>${lang === 'en' ? 'Submit Answer' : '提交答案'}</button>
          ` : `
            <button type="button" class="quiz-next-btn">${currentQ < quizList.length - 1 ? (lang === 'en' ? 'Next Question →' : '下一題 →') : (lang === 'en' ? 'Complete (Close)' : '完成測驗並關閉')}</button>
          `}
        </footer>
      </div>
    `);

    bindEvents();
  }

  function bindEvents() {
    dialog.querySelector('.quiz-close-btn')?.addEventListener('click', () => {
      dialog.close();
    });

    dialog.querySelectorAll('.quiz-opt-btn:not([disabled])').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedOption = parseInt(btn.dataset.idx, 10);
        render();
      });
    });

    dialog.querySelector('.quiz-submit-btn')?.addEventListener('click', () => {
      if (selectedOption === null) return;
      isAnswered = true;
      if (orders[currentQ][selectedOption] !== quizList[currentQ].answer) wrong.push(currentQ);
      render();
    });

    dialog.querySelector('.quiz-next-btn')?.addEventListener('click', () => {
      if (currentQ < quizList.length - 1) {
        currentQ++;
        selectedOption = null;
        isAnswered = false;
        render();
      } else {
        dialog.close();
      }
    });

    // 關掉快測和底下的全螢幕模型，跳到段落由 app.js 的站內連結處理
    dialog.querySelectorAll('.quiz-section-link').forEach(link => {
      link.addEventListener('click', () => doc.querySelectorAll('dialog[open]').forEach(open => open.close()));
    });
  }

  dialog.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      e.preventDefault(); // 疊在全螢幕模型上時，一次只關最上層
      dialog.close();
    }
  });

  doc.body.append(dialog);
  render();
  dialog.showModal();
}

export function openOcapModal(chId, lang, doc) {
  const ocap = OCAP_TREES[chId];
  if (!ocap) return;
  playSound('alarm');
  const dialog = createModal(doc);
  dialog.className = 'ocap-modal';
  dialog.setAttribute('aria-label', lang === 'en' ? ocap.titleEn : ocap.titleZh);

  const title = lang === 'en' ? ocap.titleEn : ocap.titleZh;
  const trigger = lang === 'en' ? ocap.triggerEn : ocap.triggerZh;
  const containment = lang === 'en' ? ocap.containmentEn : ocap.containmentZh;
  const rca = lang === 'en' ? ocap.rcaEn : ocap.rcaZh;
  const disposition = lang === 'en' ? ocap.dispositionEn : ocap.dispositionZh;
  const prevention = lang === 'en' ? ocap.preventionEn : ocap.preventionZh;
  const steps = ocap.steps || [];

  const stepTypeLabelsZh = {
    trigger: '觸發警報',
    hold: '鎖批隔離',
    investigate: '根因追查',
    decision: '決策判定',
    action: '執行處置'
  };

  dialog.innerHTML = `
    <div class="ocap-shell">
      <header class="ocap-header">
        <div class="ocap-title-row">
          <span class="ocap-badge">${lang === 'en' ? 'OCAP STANDARD PROCEDURE' : 'OCAP 異常處置標準流程'}</span>
          <h2 class="ocap-title">${escapeHtml(title)}</h2>
        </div>
        <div class="ocap-header-actions">
          <button type="button" class="btn-print-8d" aria-expanded="false" title="${lang === 'en' ? 'View, print, or export formal 8D problem solving sheet' : '檢視、列印或匯出標準 8D 異常處置工程表單'}">${icon('printer')}${lang === 'en' ? '8D Sheet' : '8D 異常報告'}</button>
          <button type="button" class="ocap-close-btn" title="${lang === 'en' ? 'Close (Esc)' : '關閉視窗'}">${icon('close')}</button>
        </div>
      </header>

      <div class="ocap-body">
        <div class="ocap-alert-banner">
          <div class="ocap-alert-item trigger-item">
            <span class="alert-tag trigger-tag">${icon('risk')}${lang === 'en' ? 'TRIGGER SIGNAL' : '異常觸發條件'}</span>
            <p class="alert-desc">${escapeHtml(trigger)}</p>
          </div>
          <div class="ocap-alert-item containment-item">
            <span class="alert-tag containment-tag">${icon('stop')}${lang === 'en' ? 'CONTAINMENT ACTION' : '緊急防堵隔離'}</span>
            <p class="alert-desc">${escapeHtml(containment)}</p>
          </div>
        </div>

        <div class="ocap-flow-section">
          <h3 class="section-title">${lang === 'en' ? '5-Stage Diagnostic Decision Flowchart' : '五階段應變處置決策流程圖'}</h3>
          <div class="ocap-flow-grid">
            ${steps.map((s, idx) => {
              const text = lang === 'en' ? s.textEn : s.textZh;
              const rawType = (s.type || 'step').toLowerCase();
              const typeLabel = lang === 'en' ? rawType.toUpperCase() : (stepTypeLabelsZh[rawType] || '處置步驟');
              return `
                <div class="ocap-step-node step-${s.type || 'standard'}">
                  <div class="step-num-badge">${lang === 'en' ? `STAGE 0${idx + 1}` : `階段 0${idx + 1}`}</div>
                  <div class="step-type-lbl">${escapeHtml(typeLabel)}</div>
                  <div class="step-content">${escapeHtml(text)}</div>
                  ${idx < steps.length - 1 ? `<div class="step-connector-arrow">${icon('arrow-right')}</div>` : ''}
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="ocap-bottom-panels">
          <div class="ocap-sub-panel rca-panel">
            <h4 class="sub-title">${icon('search')}${lang === 'en' ? 'Root Cause Analysis (RCA)' : '根因排查方法'}</h4>
            <p>${escapeHtml(rca)}</p>
          </div>
          <div class="ocap-sub-panel disp-panel">
            <h4 class="sub-title">${icon('scales')}${lang === 'en' ? 'Wafer Lot Disposition' : '批次處置放行準則'}</h4>
            <p>${escapeHtml(disposition)}</p>
          </div>
          <div class="ocap-sub-panel prev-panel">
            <h4 class="sub-title">${icon('shield-check')}${lang === 'en' ? 'Long-Term Prevention' : '防再發工程閉鎖'}</h4>
            <p>${escapeHtml(prevention)}</p>
          </div>
        </div>
      </div>
    </div>
  `;

  const btn8d = dialog.querySelector('.btn-print-8d');
  const ocapBody = dialog.querySelector('.ocap-body');
  btn8d?.addEventListener('click', () => {
    let panel = ocapBody?.querySelector('.ocap-8d-panel');
    if (panel) {
      panel.hidden = !panel.hidden;
      btn8d.setAttribute('aria-expanded', String(!panel.hidden));
      if (!panel.hidden) panel.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      return;
    }
    const report = generate8dFromOcap(chId, lang);
    panel = doc.createElement('section');
    panel.className = 'ocap-8d-panel';
    panel.setAttribute('aria-label', lang === 'en' ? '8D Excursion Report' : '8D 異常改善工程報告');
    panel.innerHTML = `
      <div class="ocap-8d-header">
        <div>
          <h3>${escapeHtml(report.title)}</h3>
          <p class="ocap-8d-meta">${escapeHtml(report.reportId)} · ${escapeHtml(report.date)}</p>
        </div>
        <div class="ocap-8d-actions">
          <button type="button" class="btn-export-8d-md">${lang === 'en' ? 'Export Markdown' : '匯出 Markdown'}</button>
          <button type="button" class="btn-print-8d-now">${lang === 'en' ? 'Print Sheet' : '列印報告'}</button>
          <button type="button" class="btn-close-8d" aria-label="${lang === 'en' ? 'Close 8D Report' : '收合 8D 報告'}">${icon('close')}</button>
        </div>
      </div>
      <div class="ocap-8d-grid">
        ${EIGHT_D_DISCIPLINES.map((disc, idx) => {
          const stepKey = `d${idx + 1}`;
          const stepTitle = lang === 'en' ? disc.titleEn : disc.titleZh;
          const stepRole = lang === 'en' ? disc.roleEn : disc.roleZh;
          return `
            <article class="ocap-8d-step">
              <h4>${escapeHtml(stepTitle)}</h4>
              <p class="ocap-8d-role">${escapeHtml(stepRole)}</p>
              <p class="ocap-8d-content">${escapeHtml(report[stepKey] || '').replace(/\n/g, '<br>')}</p>
            </article>
          `;
        }).join('')}
      </div>
    `;
    ocapBody?.append(panel);
    btn8d.setAttribute('aria-expanded', 'true');
    panel.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });

    panel.querySelector('.btn-close-8d')?.addEventListener('click', () => {
      panel.hidden = true;
      btn8d.setAttribute('aria-expanded', 'false');
      btn8d.focus();
    });
    panel.querySelector('.btn-print-8d-now')?.addEventListener('click', () => {
      doc.defaultView?.print?.();
    });
    panel.querySelector('.btn-export-8d-md')?.addEventListener('click', () => {
      const md = export8dToMarkdown(report, lang);
      const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = doc.createElement('a');
      a.href = url;
      a.download = `${report.reportId}.md`;
      doc.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
  });

  dialog.querySelector('.ocap-close-btn')?.addEventListener('click', () => {
    dialog.close();
  });

  dialog.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      e.preventDefault(); // 疊在全螢幕模型上時，一次只關最上層
      dialog.close();
    }
  });

  doc.body.append(dialog);
  dialog.showModal();
}


// Only source-verified photo entries opt into this evidence block.
function renderPhotoSource(photo, lang) {
  const source = photo.reference;
  if (!source) return '';
  return `<div class="photo-source-note">
    <strong>${lang === 'en' ? 'Photo source' : '照片來源'}</strong>
    <span>${escapeHtml(source.author)} · <a href="${escapeHtml(source.sourceUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(source.sourceTitle)}</a> · <a href="${escapeHtml(source.licenseUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(source.license)}</a></span>
    <p>${escapeHtml(lang === 'en' ? source.noteEn : source.noteZh)}</p>
  </div>`;
}

export function renderEngineeringCard(container, markup, labels) {
  // 字串層單元測試仍沿用原契約；真正 DOM 的行為另由瀏覽器案例覆核。
  if (!container.ownerDocument?.createElement) { container.innerHTML = markup; return; }
  const state = stateFor(container);
  state.labels = labels;
  const doc = container.ownerDocument;
  const template = doc.createElement('template');
  template.innerHTML = markup;
  const next = template.content.querySelector('.eng-obj-card');
  if (!next) throw new Error('工程物件缺少卡片根節點');

  // 偵測章節識別與中英雙語語系，查詢實體照片資料庫
  const chId = detectChId(container, next);
  const lang = container.getAttribute?.('data-lang') || (doc.documentElement?.lang === 'en' ? 'en' : 'zh');
  state.isScopedEnglish = lang === 'en' && ['ch00', 'ch01', 'ch02', 'ch03', 'ch04', 'ch05', 'ch06', 'ch07', 'ch08', 'ch09', 'ch10', 'ch11', 'ch12', 'ch13', 'ch14', 'ch15', 'ch16', 'ch17', 'ch18', 'ch19', 'ch20', 'ch21', 'ch22', 'ch23', 'ch24', 'app-glossary', 'app-jargon', 'app-reading'].includes(chId);
  const photo = chId ? REAL_PHOTOS_DATA[chId] : null;

  // 標題放最上面，分類與章號改成標題旁的小字；檢視與學習工具集中成一列放在說明之後，全螢幕與複製在寬螢幕排到標題右側
  const header = next.querySelector('.eng-obj-header');
  header.querySelector('.eng-obj-title').after(header.querySelector('.eng-obj-badge-row'));
  const toolbar = doc.createElement('div');
  toolbar.className = 'eng-obj-toolbar';

  if (photo) {
    // 1. 建立視圖模式切換器 (並列對照 / 動態示意 / 實體照片 / 疊合滑塊)
    const viewToggle = doc.createElement('div');
    viewToggle.className = 'eng-obj-view-toggle';
    viewToggle.setAttribute('role', 'radiogroup');
    viewToggle.setAttribute('aria-label', lang === 'en' ? 'Display Mode' : '視圖顯示模式');

    const modes = [
      ['split', 'columns', '並列對照', 'Side-by-Side'],
      ['schematic', 'play', '動態示意', 'Schematic'],
      ['photo', 'camera', '實體照片', 'Real Photo'],
      ['overlay', 'contrast', '疊合滑塊', 'Curtain Overlay']
    ];
    for (const [m, iconName, zh, en] of modes) {
      const btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'view-toggle-btn' + (state.viewMode === m ? ' is-active' : '');
      btn.dataset.viewMode = m;
      btn.title = lang === 'en' ? en + ' View' : zh + '模式';
      btn.innerHTML = icon(iconName) + '<span class="view-toggle-text">' + (lang === 'en' ? en : zh) + '</span>';
      viewToggle.append(btn);
    }
    toolbar.append(viewToggle);

    // 2. 建立顯示舞台 (Stage)，將 viewport 與 photo-panel 整合
    const viewport = next.querySelector('.eng-obj-viewport');
    if (viewport && !viewport.parentElement.classList.contains('eng-obj-stage')) {
      const stage = doc.createElement('div');
      stage.className = 'eng-obj-stage is-view-' + state.viewMode;
      stage.style.setProperty('--curtain-pos', (state.curtainPos || 50) + '%');
      const frame = doc.createElement('div'); // 只用來量寬度：並排或上下排列看模型的實際寬度，見 engineering-objects.css
      frame.className = 'eng-obj-stage-frame';
      viewport.before(frame);
      frame.append(stage);
      stage.append(viewport);

      const photoPanel = doc.createElement('aside');
      photoPanel.className = 'eng-obj-photo-panel' + (photo.reference ? ' has-photo-reference' : '');
      photoPanel.setAttribute('aria-label', lang === 'en' ? 'Authentic Semiconductor Photo & Micrograph' : '半導體實體照片與微觀電顯');

      const title = lang === 'en' ? photo.titleEn : photo.titleZh;
      const category = lang === 'en' ? photo.categoryEn : photo.categoryZh;
      const scale = lang === 'en' ? photo.scaleEn : photo.scaleZh;
      const caption = lang === 'en' ? photo.captionEn : photo.captionZh;
      const match = lang === 'en' ? photo.matchEn : photo.matchZh;
      const metrology = photo.metrology || {};
      const tech = lang === 'en' ? (metrology.techniqueEn || '') : (metrology.techniqueZh || '');
      const mag = metrology['mag' + (lang === 'en' ? 'En' : 'Zh')] ?? metrology.mag ?? '';
      const volt = metrology['voltage' + (lang === 'en' ? 'En' : 'Zh')] ?? metrology.voltage ?? '';
      const fov = metrology['fov' + (lang === 'en' ? 'En' : 'Zh')] ?? metrology.fov ?? '';
      const hotspots = photo.hotspots || [];

      photoPanel.innerHTML = `
        <div class="photo-panel-header">
          <div class="photo-header-left">
            <span class="photo-category-badge">${escapeHtml(category)}</span>
            <span class="photo-scale-badge">${escapeHtml(scale)}</span>
          </div>
          <div class="photo-header-tools">
            ${hotspots.length ? `
              <button type="button" class="photo-tool-btn btn-toggle-hotspots ${state.showHotspots ? 'is-active' : ''}" title="${lang === 'en' ? 'Toggle Feature Hotspots' : '切換微觀物理特徵標註'}">
                ${icon('target')}<span class="photo-tool-text">${lang === 'en' ? 'Hotspots' : '微觀標註'}</span>
              </button>
            ` : ''}
            <button type="button" class="photo-tool-btn btn-open-lightbox" title="${lang === 'en' ? 'Open High-Resolution Lightbox (Zoom & Pan)' : '開啟高解析全景燈箱（支援微觀縮放與平移）'}">
              ${icon('search')}<span class="photo-tool-text">${lang === 'en' ? 'Zoom' : '微觀檢視'}</span>
            </button>
          </div>
        </div>

        <div class="photo-img-wrap ${state.showHotspots ? 'has-hotspots' : ''}" style="--photo-ratio: ${photo.width / photo.height}" title="${lang === 'en' ? 'Double click to open Lightbox' : '點擊在模式間切換，雙擊開啟微觀燈箱'}">
          <img src="${escapeHtml(photo.src)}" alt="${escapeHtml(title)}" class="eng-real-photo" width="${photo.width}" height="${photo.height}">
          ${hotspots.length ? `
            <div class="photo-hotspots-layer" role="region" aria-label="${lang === 'en' ? 'Microscopic Hotspots' : '微觀特徵熱點'}">
              ${hotspots.map((h, idx) => `
                <button type="button" class="photo-hotspot-pin" style="left:${h.x}%; top:${h.y}%;" data-idx="${idx}" aria-label="${idx + 1} ${escapeHtml(lang === 'en' ? h.labelEn : h.labelZh)}">
                  <span class="hotspot-pulse"></span>
                  <span class="hotspot-dot">${idx + 1}</span>
                </button>
              `).join('')}
              ${photo.reference || ['ch00', 'ch01', 'ch02', 'ch03', 'ch12', 'ch13', 'ch14', 'ch15', 'ch16', 'ch17', 'ch18', 'ch22', 'ch23', 'ch24'].includes(chId) ? '' : '<div class="photo-hotspot-tooltip" hidden></div>'}
            </div>
          ` : ''}
        </div>

        ${photo.reference || ['ch00', 'ch01', 'ch02', 'ch03', 'ch12', 'ch13', 'ch14', 'ch15', 'ch16', 'ch17', 'ch18', 'ch22', 'ch23', 'ch24'].includes(chId) ? '<div class="photo-hotspot-tooltip" role="status" hidden></div>' : ''}
        <div class="photo-overlay-caption">
          <div class="photo-title">${escapeHtml(title)}</div>
          <div class="photo-caption">${escapeHtml(caption)}</div>
          <div class="photo-metrology-hud">
            <span class="hud-item"><strong class="hud-lbl">${lang === 'en' ? 'Technique:' : '檢測技術:'}</strong> ${escapeHtml(tech)}</span>
            <span class="hud-item"><strong class="hud-lbl">${lang === 'en' ? 'Mag:' : '倍率:'}</strong> ${escapeHtml(mag)}</span>
            <span class="hud-item"><strong class="hud-lbl">${lang === 'en' ? 'Energy/Bias:' : '能量/偏壓:'}</strong> ${escapeHtml(volt)}</span>
            <span class="hud-item"><strong class="hud-lbl">${lang === 'en' ? 'FOV:' : '視場:'}</strong> ${escapeHtml(fov)}</span>
          </div>
          ${renderPhotoSource(photo, lang)}
          <div class="photo-match-note"><strong>${lang === 'en' ? 'Theory vs. Physical:' : '理論與實體對照：'}</strong> ${escapeHtml(match)}</div>
        </div>
      `;
      stage.append(photoPanel);

      // 疊合模式滑桿控制器
      const curtainBar = doc.createElement('div');
      curtainBar.className = 'curtain-slider-bar';
      curtainBar.innerHTML = `
        <span class="curtain-label-left">${icon('play')}${lang === 'en' ? 'Schematic' : '動態示意'}</span>
        <input type="range" min="0" max="100" value="${state.curtainPos || 50}" class="curtain-slider" aria-label="${lang === 'en' ? 'Curtain Split Ratio' : '疊合對照比例'}">
        <span class="curtain-label-right">${icon('camera')}${lang === 'en' ? 'Physical Photo' : '實體照片'}</span>
        <span class="curtain-val-badge">${state.curtainPos || 50}%</span>
      `;
      stage.append(curtainBar);
    }
  }

  if (photo?.diagramReference) {
    const note = doc.createElement('div');
    note.className = 'eng-reference-note';
    const reference = photo.diagramReference;
    note.innerHTML = `<p>${escapeHtml(lang === 'en' ? reference.noteEn : reference.noteZh)}</p><div>${reference.links.map(link => `<a href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(link.label)}</a>`).join(' · ')}</div>`;
    next.querySelector('.eng-obj-stage').after(note); // 圖的出處放在圖下方，圖才會早點出現
  }

  // 物理速算器與 OCAP 快捷按鈕群
  const toolCluster = doc.createElement('div');
  toolCluster.className = 'eng-obj-tool-cluster';

  if (chId && PHYSICS_CALCULATORS[chId]) {
    const btnCalc = doc.createElement('button');
    btnCalc.type = 'button';
    btnCalc.className = 'tool-cluster-btn btn-open-calc';
    btnCalc.title = lang === 'en' ? 'Open Physics Sandbox Calculator' : '開啟物理定律即時計算沙盒';
    setButton(btnCalc, 'calculator', lang === 'en' ? 'Physics Sandbox' : '物理速算器');
    toolCluster.append(btnCalc);
  }

    if (chId && CONCEPT_QUIZZES[chId]) {
    const btnQuiz = doc.createElement('button');
    btnQuiz.type = 'button';
    btnQuiz.className = 'tool-cluster-btn btn-open-quiz';
    btnQuiz.title = lang === 'en' ? 'Take Concept Quick-Quiz' : '挑戰晶圓製造觀念隨堂快測';
    setButton(btnQuiz, 'practice', lang === 'en' ? 'Quick Quiz' : '隨堂快測');
    toolCluster.append(btnQuiz);
  }

  if (chId && OCAP_TREES[chId]) {
    const btnOcap = doc.createElement('button');
    btnOcap.type = 'button';
    btnOcap.className = 'tool-cluster-btn btn-open-ocap';
    btnOcap.title = lang === 'en' ? 'Inspect OCAP Decision Flowchart' : '檢視 OCAP 異常反應處置決策樹';
    setButton(btnOcap, 'decision', lang === 'en' ? 'OCAP Flow' : 'OCAP 決策樹');
    toolCluster.append(btnOcap);
  }

  if (toolCluster.childNodes.length > 0) {
    toolbar.append(toolCluster);
  }

  const hud = doc.createElement('div');
  hud.className = 'eng-obj-hud-actions';
  for (const [action, text] of [
    ['fullscreen', state.dialog?.open ? labels.btn_fullscreen_exit : labels.btn_fullscreen],
    ['copy-svg', labels.btn_copy_svg]
  ]) {
    const button = doc.createElement('button');
    button.type = 'button';
    button.className = 'eng-obj-hud-btn';
    button.dataset.action = action;
    button.title = text;
    setButton(button, action === 'copy-svg' ? 'copy' : state.dialog?.open ? 'close' : 'expand', text);
    if (action === 'fullscreen') {
      button.setAttribute('aria-haspopup', 'dialog');
      button.setAttribute('aria-expanded', String(Boolean(state.dialog?.open)));
    }
    hud.append(button);
  }

  const boundary = doc.createElement('p');
  boundary.className = 'eng-obj-boundary';
  boundary.textContent = state.isScopedEnglish ? 'Interactive teaching model: values illustrate model trends and are not calibrated to a specific tool or product. Do not use them as process recipes, production forecasts or release criteria.' : '互動教學示意：數值用於觀察模型趨勢，未經特定設備或產品校準；不能作為製程配方、量產預測或放行依據。';
  header.append(boundary, toolbar, hud);

  const feedback = doc.createElement('div');
  feedback.className = 'eng-obj-copy-feedback';
  feedback.hidden = !state.status;
  const status = doc.createElement('p');
  status.setAttribute('role', 'status');
  status.textContent = state.status;
  const field = doc.createElement('textarea');
  field.setAttribute('aria-label', state.isScopedEnglish ? 'SVG source of the current diagram' : '目前圖形的 SVG 原始碼');
  field.readOnly = true;
  field.hidden = !state.fallback;
  field.value = state.fallback;
  feedback.append(status, field);
  header.append(feedback);

  if (state.dialog?.open) next.classList.add('is-fullscreen');
  const previous = container.querySelector('.eng-obj-card');
  prepareDiagramReading(next, previous, state, lang);
  if (previous) syncNode(previous, next);
  else container.replaceChildren(next);

  // 原始碼欄位是 DOM property，不依賴 HTML value 屬性。
  container.querySelector('.eng-obj-copy-feedback textarea').value = state.fallback;
  bindEngineeringEvent(container.querySelector('[data-action="fullscreen"]'), 'click', () => openFullscreen(container));
  bindEngineeringEvent(container.querySelector('[data-action="copy-svg"]'), 'click', () => copySvg(container));
  bindDiagramReading(container, state, bindEngineeringEvent);

  // 綁定視圖模式切換事件；窄螢幕時切換列可橫向捲動，加邊緣淡出提示並把目前模式捲入可視範圍（2.36.11）
  const viewToggleRow = container.querySelector('.eng-obj-view-toggle');
  if (state.scrollFadeRow !== viewToggleRow) {
    state.stopScrollFade?.();
    state.scrollFadeRow = viewToggleRow;
    state.stopScrollFade = viewToggleRow ? bindScrollFade(viewToggleRow) : null;
    revealActiveTab(viewToggleRow, viewToggleRow?.querySelector('.view-toggle-btn.is-active'), false);
  } else {
    state.stopScrollFade?.update(); // syncNode 會移除新卡片沒有的屬性，重新標上遮罩狀態
  }
  container.querySelectorAll('.view-toggle-btn').forEach(btn => {
    bindEngineeringEvent(btn, 'click', () => {
      const mode = btn.dataset.viewMode;
      if (!mode) return;
      state.viewMode = mode;
      container.querySelectorAll('.view-toggle-btn').forEach(b => {
        b.classList.toggle('is-active', b.dataset.viewMode === mode);
      });
      revealActiveTab(viewToggleRow, btn);
      const stage = container.querySelector('.eng-obj-stage');
      if (stage) {
        stage.className = 'eng-obj-stage is-view-' + mode;
      }
    });
  });

  // 綁定疊合滑塊事件
  const curtainSlider = container.querySelector('.curtain-slider');
  const curtainBadge = container.querySelector('.curtain-val-badge');
  const stage = container.querySelector('.eng-obj-stage');
  if (curtainSlider && stage) {
    bindEngineeringEvent(curtainSlider, 'input', () => {
      const val = curtainSlider.value;
      state.curtainPos = val;
      stage.style.setProperty('--curtain-pos', val + '%');
      if (curtainBadge) curtainBadge.textContent = val + '%';
    });
  }

  // 特徵熱點開關
  const btnHotspots = container.querySelector('.btn-toggle-hotspots');
  const imgWrap = container.querySelector('.photo-img-wrap');
  if (btnHotspots && imgWrap) {
    bindEngineeringEvent(btnHotspots, 'click', () => {
      state.showHotspots = !state.showHotspots;
      btnHotspots.classList.toggle('is-active', state.showHotspots);
      imgWrap.classList.toggle('has-hotspots', state.showHotspots);
    });
  }

  // 特徵熱點 Hover / Click 提示窗
  const tooltip = container.querySelector('.photo-hotspot-tooltip');
  if (tooltip && photo?.hotspots) {
    container.querySelectorAll('.photo-hotspot-pin').forEach(pin => {
      const showTip = () => {
        const idx = parseInt(pin.dataset.idx, 10);
        const h = photo.hotspots[idx];
        if (!h) return;
        const label = lang === 'en' ? h.labelEn : h.labelZh;
        const detail = lang === 'en' ? h.detailEn : h.detailZh;
        tooltip.innerHTML = `
          <div class="tooltip-badge">#${idx + 1}</div>
          <div class="tooltip-title">${escapeHtml(label)}</div>
          <div class="tooltip-detail">${escapeHtml(detail)}</div>
        `;
        tooltip.hidden = false;
        const pinLeft = parseFloat(pin.style.left);
        const pinTop = parseFloat(pin.style.top);
        tooltip.style.left = Math.min(Math.max(pinLeft, 10), 85) + '%';
        tooltip.style.top = (pinTop > 60 ? pinTop - 35 : pinTop + 8) + '%';
      };

      bindEngineeringEvent(pin, 'mouseenter', showTip);
      bindEngineeringEvent(pin, 'click', e => {
        e.stopPropagation();
        showTip();
      });
    });

    if (imgWrap) {
      // B10: these chapters place the explanation below the image. Keep it
      // open while the pointer moves there; clicking the image background closes it.
      if (!['ch00', 'ch01', 'ch02', 'ch03', 'ch22', 'ch23', 'ch24'].includes(chId)) {
        bindEngineeringEvent(imgWrap, 'mouseleave', () => {
          tooltip.hidden = true;
        });
      }
      bindEngineeringEvent(imgWrap, 'click', e => {
        if (!e.target.closest('.photo-hotspot-pin') && !e.target.closest('.photo-hotspot-tooltip')) {
          tooltip.hidden = true;
        }
      });
    }
  }

  // 燈箱開啟按鈕
  const btnLightbox = container.querySelector('.btn-open-lightbox');
  if (btnLightbox && chId) {
    bindEngineeringEvent(btnLightbox, 'click', e => {
      e.stopPropagation();
      openPhotoLightbox(chId, lang, doc);
    });
  }

  // 雙擊照片開啟燈箱
  if (imgWrap && chId) {
    bindEngineeringEvent(imgWrap, 'dblclick', () => {
      openPhotoLightbox(chId, lang, doc);
    });
  }

  // 綁定物理速算器與 OCAP 決策樹事件
  const btnCalc = container.querySelector('.btn-open-calc');
  if (btnCalc && chId) {
    bindEngineeringEvent(btnCalc, 'click', e => {
      e.stopPropagation();
      openPhysicsCalculator(chId, lang, doc);
    });
  }

    const btnQuiz = container.querySelector('.btn-open-quiz');
  if (btnQuiz && chId) {
    bindEngineeringEvent(btnQuiz, 'click', e => {
      e.stopPropagation();
      openQuizModal(chId, lang, doc);
    });
  }

  const btnOcap = container.querySelector('.btn-open-ocap');
  if (btnOcap && chId) {
    bindEngineeringEvent(btnOcap, 'click', e => {
      e.stopPropagation();
      openOcapModal(chId, lang, doc);
    });
  }

  // 卡片 5 與 卡片 6 的點擊直連
  const metricCards = container.querySelectorAll('.eng-obj-metric-card');
  if (metricCards[4] && chId && PHYSICS_CALCULATORS[chId]) {
    metricCards[4].style.cursor = 'pointer';
    metricCards[4].title = lang === 'en' ? 'Click to open Physics Sandbox Calculator' : '點擊開啟物理定律即時計算沙盒';
    bindEngineeringEvent(metricCards[4], 'click', () => openPhysicsCalculator(chId, lang, doc));
  }
  if (metricCards[5] && chId && OCAP_TREES[chId]) {
    metricCards[5].style.cursor = 'pointer';
    metricCards[5].title = lang === 'en' ? 'Click to inspect OCAP Decision Flowchart' : '點擊檢視異常反應處置決策樹 (OCAP)';
    bindEngineeringEvent(metricCards[5], 'click', () => openOcapModal(chId, lang, doc));
  }
}

export function disposeEngineeringObject(container) {
  const state = states.get(container);
  if (!state) return;
  state.cleanup?.();
  state.stopScrollFade?.();
  disposeDiagramReading(state);
  closeFullscreen(container, false);
  states.delete(container);
}
