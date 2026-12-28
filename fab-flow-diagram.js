import { waferScrollSvg } from './wafer-scroll.js';

// 長卷每站只有約 100px 寬，英文全名放不下兩行：站名列用短名，全名在 title 與下方說明的標題。
// data/fab-flow.js 有雜湊鎖，短名放在這裡，順序同 FAB_FLOW_NODES
const SHORT_NAMES_EN = ['Ingot & Wafer', 'Oxidation', 'Lithography', 'Plasma Etch', 'Implant & Anneal', 'Film Deposition', 'CMP', 'RCA Clean', 'Metallization', 'FinFET & GAA', 'Metrology & Yield', 'Probe & Package'];

// 首頁給第一次來的人看：每站兩句白話，寫這一站做什麼、為什麼要做，說法都取自該章正文。
// 機台、公式與節點等完整摘要在製程全景圖（FAB_FLOW_NODES 的 summary）。順序同 FAB_FLOW_NODES
const STATION_TEXT = [
  ['把石英砂純化成矽，長成原子排列整齊的單晶矽棒，再切片、拋光成像鏡子一樣平滑的空白晶圓。晶圓廠通常不自己做，而是向專門的供應商購買。',
    'Quartz sand is purified into silicon, grown into a single crystal, then sliced and polished into blank wafers as smooth as a mirror. Fabs usually buy these wafers from specialized suppliers.'],
  ['把晶圓放進高溫爐管，通入氧氣或水蒸氣，讓矽表面自己長出一層二氧化矽，用來絕緣。這層膜由矽本身變成，所以和矽之間的介面品質特別好。',
    'The wafer goes into a hot furnace with oxygen or steam, and the silicon grows its own layer of silicon dioxide, used as insulation. Because the oxide forms from the silicon itself, the interface between the two is especially good.'],
  ['像拍照一樣，把光罩上的電路圖形縮小投影到塗了光阻的晶圓上，決定哪裡留下材料、哪裡去掉。圖形要精準到奈米，是整個製程中最昂貴、最關鍵的步驟。',
    'As in photography, the circuit pattern on a mask is shrunk and projected onto a resist-coated wafer, deciding where material stays and where it goes. It must be accurate to the nanometer, so it is the most expensive and most critical step.'],
  ['光阻蓋住的地方受到保護，沒蓋住的材料用電漿往下挖掉。就像在玻璃上貼鏤空貼紙再噴砂，撕掉貼紙，圖案就留在玻璃上。',
    'Resist protects the areas it covers, and plasma removes the exposed material below. It is like sandblasting glass through a stencil: peel the stencil off and the design stays on the glass.'],
  ['把雜質原子變成離子，加速射進矽裡的指定區域，改變那裡的電性。被撞亂的矽原子要再加熱修復，雜質也才會發揮作用，這一步叫退火。',
    'Impurity atoms are turned into ions and shot into chosen areas of the silicon to change their electrical behavior. Heating the wafer afterward, called annealing, repairs the crystal and makes the impurities work.'],
  ['在晶圓表面鋪上一層新材料，例如用來絕緣或導電。就像在蛋糕上一層一層抹餡料，只是每一層的厚度要精準到奈米，甚至原子等級。',
    'A new layer of material is added to the wafer surface, for example to insulate or to conduct. It is like layering a cake, except that every layer has to be accurate to the nanometer or even to the atom.'],
  ['每鋪一層薄膜，表面就跟著底下的圖形高低起伏，微影會對不準焦。這一站把表面磨平，就像蓋房子要先抹平樓板，才能繼續往上蓋。',
    'Each new film follows the patterns below, so the surface turns uneven and lithography goes out of focus. This station polishes it flat, like leveling every floor slab before building the next floor.'],
  ['洗掉晶圓表面的微粒、金屬等污染，因為一顆肉眼看不見的微粒就足以讓電晶體失效。幾乎每做完一步都要清洗，是整個製程中次數最多的步驟之一。',
    'Cleaning removes particles, metals and other contamination, because one particle too small to see is enough to kill a transistor. The wafer is cleaned after almost every step, making this one of the most frequent steps of all.'],
  ['電晶體做好後，用金屬導線把它們連成電路。導線像城市的道路，下層又細又密，上層又粗又寬，先進晶片會疊超過十層。',
    'Metal wires connect the finished transistors into circuits. The wiring is like a city’s roads, narrow and dense at the bottom and wide at the top, and advanced chips stack more than ten layers of it.'],
  ['電晶體縮小後，閘極只從上方控制，會像關不緊的水龍頭一樣漏電。FinFET 讓閘極從三面包住通道，GAA 再進一步從四面完全包住。',
    'In a very small transistor, a gate that controls the channel only from above leaks like a tap that will not close. FinFETs wrap the gate around the channel on three sides, and GAA wraps it on all four.'],
  ['每完成一個重要步驟，就用機台確認厚度對不對、線寬對不對、有沒有缺陷。這些數據決定晶圓能不能往下走，也是良率分析的基礎。',
    'After every important step, tools check the thickness, the line width and whether there are any defects. The data decides whether the wafer can move on, and it is the foundation of yield analysis.'],
  ['先用探針測試晶圓上的每一顆晶粒，挑出好的。先進封裝再把幾顆晶片緊密整合在一起，讓它們像一顆晶片一樣運作。',
    'Probes first test every die on the wafer and pick out the good ones. Advanced packaging then integrates several chips so tightly that they work like a single chip.']
];
let unrolled = false;

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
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
      ? 'Select or focus a station to read what it does under the drawing; tools, formulas and other details are in the Fab Flow Atlas. This is a teaching order, not the official route of any fab. The cross-sections are illustrative and not to scale, magnification differs by station, and the CMP station is drawn wafer side up for comparison.'
      : '點選或把焦點移到某一站，長卷下方會說明這一站在做什麼；機台、公式等完整資料在「製程全景圖」。這是教學順序，不是特定晶圓廠的正式路線。剖面為示意，未按比例，各站放大倍率不同；平坦化一站為便於對照，把晶圓面朝上繪製。'}</p></div>
    <div class="fab-roll${unrolled ? '' : ' is-unrolling'}"><div class="fab-roll-track">
      <div class="fab-beam"></div>
      <svg viewBox="0 80 2400 550" role="img" aria-label="${drawing}">${waferScrollSvg()}</svg>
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
    const title = isEn ? (node.chapterTitleEn || node.chapterTitle) : (node.chapterTitleZh || node.chapterTitle);
    const name = isEn ? node.nameEn : node.nameZh;
    stationButtons.forEach((button, buttonIndex) => {
      const on = buttonIndex === index;
      button.setAttribute('aria-pressed', on ? 'true' : 'false');
      button.tabIndex = on ? 0 : -1;
    });
    beam.style.transform = `translateX(${index * 100}%)`;
    detail.innerHTML = `<h3>${escapeHtml(name)}</h3><p>${escapeHtml(STATION_TEXT[index][isEn ? 1 : 0])}</p><a href="#${escapeHtml(node.chapterId)}">${escapeHtml(isEn ? `Read ${title}` : `閱讀${title}`)}</a>`;
  };
  show(0);
  // 說明排在長卷和站名下面，窄螢幕常在畫面外：只有不在可視範圍內才捲動，桌機點擊不跳位
  const reveal = () => {
    const headerBottom = document.querySelector('.app-header')?.getBoundingClientRect().bottom || 0;
    const box = detail.getBoundingClientRect();
    if (box.top >= headerBottom && box.bottom <= window.innerHeight) return;
    detail.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  };
  // 滑鼠可直接點圖上的某一站；鍵盤走下方的站名按鈕
  drawingEl.addEventListener('click', event => {
    const box = drawingEl.getBoundingClientRect();
    show(Math.min(nodes.length - 1, Math.floor((event.clientX - box.left) / box.width * nodes.length)));
    reveal();
  });
  const list = container.querySelector('.fab-flow-list');
  const pick = event => {
    const button = event.target.closest('.fab-station');
    if (!button) return;
    show(Number(button.dataset.station));
    if (event.type === 'click' || button.matches(':focus-visible')) reveal();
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
