// 手機上把 800 寬的互動模型分段直排（4.9.0）：搬動同一份活 SVG 裡的圖形，不複製，圖內按鈕與滑桿照常可用。
// 切法寫在 <svg data-phone="…">，沒寫的分頁維持放大後左右滑動。語法與 figure-phone.js 相同：
// "x y 寬 高" 是一段；「;」換列；同一列並排用「+」，並排且有箭頭用「>」；列首的「v」表示上面有向下的箭頭；
// 單獨一列「=」之前的部分會跟著滑桿改變，要能與滑桿同時看到，之後是圖例與說明。
// 圖形完整落在哪一段就跟著那一段走；跨段的底框、連線在直排時收起。
// class="phone-only" 只在直排時出現（可畫在 viewBox 以外的空地）；data-piece="n" 直接指定第 n 段（從 0 起算）。
export const STACK_WIDTH = 400; // 13 單位的字在 360px 寬的畫面約 11.7px
const LINE = '#0f766e';
const NS = 'http://www.w3.org/2000/svg';
const KEEP = 'data-unstacked-style';

function parse(text) {
  const rows = [];
  let live = 0;
  for (const part of text.split(';')) {
    const row = part.trim();
    if (row === '=') { live = rows.length; continue; }
    if (!row) continue;
    const cells = row.replace(/^v\s*/, '').split(/[+>]/).map(cell => {
      const [x, y, w, h] = cell.trim().split(/\s+/).map(Number);
      return { x0: x, y0: y, x1: x + w, y1: y + h };
    });
    rows.push({ cells, down: row.startsWith('v'), arrow: row.includes('>') });
  }
  return { rows, live: live || rows.length };
}

// 圖形在整張圖座標裡的外框，與上一層座標的線性部分（搬動量要換算成上一層的單位）
function frame(el, back) {
  const b = el.getBBox(), m = back.multiply(el.getScreenCTM());
  const at = [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]].map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]);
  const xs = at.map(p => p[0]), ys = at.map(p => p[1]);
  return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys), empty: !b.width && !b.height };
}

export function stackDiagram(svg) {
  const text = svg.dataset.phone;
  if (!text || svg.dataset.stacked) return Boolean(svg.dataset.stacked);
  const { rows, live } = parse(text);
  const pieces = [];
  let y = 6, arrows = '', liveHeight = 0;
  rows.forEach((row, i) => {
    if (row.down) {
      arrows += `<path d="M${STACK_WIDTH / 2} ${y - 4}v11" stroke="${LINE}" stroke-width="2" fill="none"/><path d="M${STACK_WIDTH / 2} ${y + 14}l-5.5 -8h11z" fill="${LINE}"/>`;
      y += 20;
    } else if (i) y += 4;
    const gap = row.arrow ? 26 : 8, tall = Math.max(...row.cells.map(p => p.y1 - p.y0));
    let x = (STACK_WIDTH - row.cells.reduce((sum, p) => sum + p.x1 - p.x0, gap * (row.cells.length - 1))) / 2;
    row.cells.forEach((p, k) => {
      if (k) {
        if (row.arrow) arrows += `<path d="M${x + 4} ${y + tall / 2}h11" stroke="${LINE}" stroke-width="2" fill="none"/><path d="M${x + 22} ${y + tall / 2}l-8 -5.5v11z" fill="${LINE}"/>`;
        x += gap;
      }
      pieces.push({ ...p, dx: x - p.x0, dy: y - p.y0 });
      x += p.x1 - p.x0;
    });
    y += tall + 6;
    if (i + 1 === live) liveHeight = y;
  });
  svg.dataset.stacked = '1'; // 先標記，phone-only 的部分才有尺寸可量
  const back = svg.getScreenCTM()?.inverse(), moves = [];
  if (!back) { delete svg.dataset.stacked; return false; }
  // 字的外框會隨螢幕密度差一兩個單位，剛好貼著段落邊緣的字要放寬，不然在某些手機上會整行不見
  const inside = (b, slack) => pieces.find(p => b.x0 >= p.x0 - slack && b.x1 <= p.x1 + slack && b.y0 >= p.y0 - slack && b.y1 <= p.y1 + slack);
  const visit = parent => {
    for (const el of parent.children) {
      if (!(el instanceof SVGGraphicsElement) || el.matches('defs, .wide-only') || getComputedStyle(el).display === 'none') continue;
      const box = frame(el, back);
      if (box.empty) continue;
      const piece = el.dataset.piece ? pieces[Number(el.dataset.piece)] : inside(box, el.tagName === 'text' ? 4 : 1.5);
      if (piece) {
        const up = back.multiply(parent.getScreenCTM()), det = up.a * up.d - up.b * up.c;
        moves.push([el, (up.d * piece.dx - up.c * piece.dy) / det, (up.a * piece.dy - up.b * piece.dx) / det]);
      } else if (el.tagName === 'g' && !['clip-path', 'mask', 'filter'].some(name => el.hasAttribute(name))) visit(el);
      else moves.push([el]);
    }
  };
  visit(svg);
  for (const [el, dx, dy] of moves) {
    el.setAttribute(KEEP, el.getAttribute('style') || '');
    if (dx === undefined) el.style.display = 'none';
    else el.style.translate = `${dx}px ${dy}px`;
  }
  const group = svg.ownerDocument.createElementNS(NS, 'g');
  group.setAttribute('class', 'stack-arrows');
  group.innerHTML = arrows;
  svg.append(group);
  svg.dataset.fullBox = svg.getAttribute('viewBox');
  svg.setAttribute('viewBox', `0 0 ${STACK_WIDTH} ${Math.ceil(y)}`);
  svg.dataset.live = String(Math.ceil(liveHeight));
  return true;
}

// 還原成整張圖；複製 SVG 時也用在複本上
export function unstackDiagram(svg) {
  if (!svg.dataset.stacked) return;
  svg.setAttribute('viewBox', svg.dataset.fullBox);
  svg.querySelectorAll(':scope > .stack-arrows').forEach(el => el.remove());
  for (const el of svg.querySelectorAll(`[${KEEP}]`)) {
    const style = el.getAttribute(KEEP);
    if (style) el.setAttribute('style', style); else el.removeAttribute('style');
    el.removeAttribute(KEEP);
  }
  for (const key of ['stacked', 'fullBox', 'live']) delete svg.dataset[key];
}
