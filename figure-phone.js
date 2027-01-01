// 手機上把 640 寬的章節圖依圖內空隙切段、改成直排（4.6.0）：同一張圖用 <use> 重排，不重畫、不刪字。
// 切不開的圖維持原樣（左右滑動，或按「看整張」）。
const ROOM = 344; // 一段最寬幾個單位：手機內文約 358px，11 單位的字不小於 11.4px
const NEAR = 15; // 圖與它下方說明的距離小於這個值，視為同一組
const LINE = '#0f766e';
const NS = 'http://www.w3.org/2000/svg';
let count = 0;

// 每個圖形在 viewBox 座標裡的外框；細線是連接線，可以從中間切開
function boxes(svg) {
  const back = svg.getScreenCTM()?.inverse(), out = [];
  if (!back) return out;
  for (const el of svg.querySelectorAll('path,rect,circle,ellipse,line,polyline,polygon,text')) {
    if (el.closest('defs,clipPath,mask,pattern,marker,.phone-only')) continue;
    const b = el.getBBox(), m = back.multiply(el.getScreenCTM());
    if (!b.width && !b.height) continue;
    const at = [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]].map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]);
    const xs = at.map(p => p[0]), ys = at.map(p => p[1]);
    const box = { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys), text: el.tagName === 'text', el };
    const w = box.x1 - box.x0, h = box.y1 - box.y0, d = el.getAttribute('d') || '';
    box.head = !box.text && w <= 9.1 && h <= 9.1 && /z/i.test(d); // 箭頭尖端（9 單位，留量測誤差）
    box.link = box.head || (!box.text && el.getAttribute('fill') === 'none' && !/z/i.test(d || 'z'));
    out.push(box);
  }
  return out;
}
const hull = list => ({ x0: Math.min(...list.map(b => b.x0)), y0: Math.min(...list.map(b => b.y0)), x1: Math.max(...list.map(b => b.x1)), y1: Math.max(...list.map(b => b.y1)) });
// 沿一個方向把不重疊的圖形分成幾群；中間隔不到 gap 的算同一群
function groups(list, lo, hi, gap) {
  const out = [];
  let end = -Infinity;
  for (const b of [...list].sort((p, q) => p[lo] - q[lo])) {
    if (b[lo] > end + gap) out.push([]);
    out.at(-1).push(b);
    end = Math.max(end, b[hi]);
  }
  return out;
}
const wide = list => hull(list).x1 - hull(list).x0;
const mid = b => (b.x0 + b.x1) / 2;
// 欄像文字一樣排：放得下就並排，放不下換行；每行的欄數盡量相同
function wrap(cols) {
  const line = cols.map(hull), lines = Math.ceil((wide(line) + 8) / ROOM), per = Math.max(1, Math.ceil(line.length / lines)), out = [];
  for (const b of line) {
    const last = out.at(-1);
    if (last && last.n < per && b.x1 - last.x0 <= ROOM) Object.assign(last, hull([last, b]), { n: last.n + 1, end: mid(b) });
    else out.push({ ...b, n: 1, start: mid(b), end: mid(b) });
  }
  return out;
}
// 回傳由上到下的各段外框；null 表示切不開
function cut(list, depth = 0) {
  if (wide(list) <= ROOM) return [hull(list)];
  if (depth > 4) return null;
  // 包住整段的底框不算內容，拿掉後再找空隙
  const inner = list.filter(b => b.text || b.x1 - b.x0 <= ROOM), solid = inner.filter(b => !b.link);
  if (!solid.length) return null;
  const columns = l => groups(l, 'x0', 'x1', 3);
  // 先分上下列。上一列與這一列靠得近、合起來仍分得出左右欄，就是同一組圖與說明，不拆開
  const blocks = [];
  for (const row of groups(solid, 'y0', 'y1', 0)) {
    const last = blocks.at(-1), both = last && [...last, ...row];
    if (last && hull(row).y0 - hull(last).y1 < NEAR && columns(last).length > 1 && columns(row).length > 1 && columns(both).length === Math.max(columns(last).length, columns(row).length)) blocks[blocks.length - 1] = both;
    else blocks.push(row);
  }
  if (blocks.length > 1) {
    const parts = blocks.map(b => cut(b, depth + 1));
    return parts.includes(null) ? null : parts.flat();
  }
  const cols = columns(solid);
  if (cols.length < 2) return null;
  if (cols.every(c => wide(c) <= ROOM)) return wrap(cols);
  const parts = cols.map(c => cut(c, depth + 1));
  return parts.includes(null) ? null : parts.flat();
}

// 個別指定的切法寫在圖的 data-phone："x y 寬 高" 是一段，後面可再加縮放倍率（字級要先放大補回來）；以「;」換列；同一列並排用「+」，並排且有箭頭用「>」；
// 列首的「^」表示緊接上一段、不留間隔，兩段的線才接得起來；「v」表示上面有向下的箭頭，「v@x 」指定箭頭落在窄版的哪個橫座標、「v@起-落 」連起點也指定（一段裡有兩個場景時，從後一個出發、指到先發生的那個）；整串以「loop;」開頭表示最後一列接回第一列；「none」表示不切。
function parse(text) {
  const loop = text.startsWith('loop;');
  const rows = text.slice(loop ? 5 : 0).split(';').map(row => {
    const cells = row.trim().replace(/^(\^|v(@[\d.-]+)?)\s*/, '').split(/[+>]/).map(cell => cell.trim().split(/\s+/).map(Number)).map(([x, y, w, h, k = 1]) => ({ x0: x, y0: y, x1: x + w, y1: y + h, k }));
    const at = row.match(/^\s*v@(?:([\d.]+)-)?([\d.]+)/) || [];
    return { cells, join: /^\s*\^/.test(row), down: /^\s*v/.test(row), from: Number(at[1]) || 175, to: Number(at[2]) || 175, arrow: row.includes('>') };
  });
  return { rows, loop };
}
function plan(svg) {
  const set = svg.parentElement.dataset.phone;
  if (set) return set === 'none' ? null : parse(set);
  const list = boxes(svg);
  if (!list.length || svg.viewBox.baseVal.width <= ROOM) return null;
  const parts = cut(list);
  if (!parts || parts.length < 2) return null;
  // 兩段之間原本有箭頭相連的，換列後補一個向下的箭頭
  const near = (h, p) => h.x1 > p.x0 - 12 && h.x0 < p.x1 + 12 && h.y1 > p.y0 - 12 && h.y0 < p.y1 + 12;
  const inside = (h, p) => h.x0 >= p.x0 && h.x1 <= p.x1 && h.y0 >= p.y0 && h.y1 <= p.y1;
  const between = list.filter(b => b.head && !parts.some(p => inside(b, p)));
  // 一段裡並排了好幾欄時，箭頭從上一段的最後一欄出發，落在這一段的第一欄
  const at = (p, x) => x ? 175 + x - mid(p) : 175;
  return { rows: parts.map((p, i) => ({ cells: [p], down: i > 0 && between.some(h => near(h, p)), from: at(parts[i - 1] || p, parts[i - 1]?.end), to: at(p, p.start) })) };
}

function build(figure) {
  const svg = figure.querySelector(':scope > svg');
  if (!svg || figure.querySelector(':scope > .figure-phone')) return;
  const layout = plan(svg);
  if (!layout) return;
  // 連接線在每一段都只露出不到 4 單位（例如切掉後剩下的箭頭尖端），直排就不畫
  const pieces = layout.rows.flatMap(row => row.cells);
  const sliver = (b, p) => ['x', 'y'].some(k => Math.min(b[k + 1], p[k + 1] + 1.5) - Math.max(b[k + 0], p[k + 0] - 1.5) < Math.min(4, b[k + 1] - b[k + 0]));
  boxes(svg).filter(b => b.link && pieces.every(p => sliver(b, p))).forEach(b => b.el.classList.add('wide-only'));
  const id = `figure-body-${count += 1}`, body = document.createElementNS(NS, 'g');
  body.id = id;
  body.append(...svg.childNodes); // 只在橫排才有意義的線（.wide-only）留在原來的層次，直排時由 design-system.css 收起
  svg.append(body);
  const right = (x, y) => `<path d="M${x} ${y}h9" stroke="${LINE}" stroke-width="1.8" fill="none"/><path d="M${x + 15} ${y}l-7 -4.5v9z" fill="${LINE}"/>`;
  let y = 2, out = '', first = 0, last = 0;
  layout.rows.forEach((row, i) => {
    if (row.down) {
      const { from = 175, to = 175 } = row;
      out += `<path d="M${from} ${y - 5}${Math.abs(from - to) > 1 ? `v4H${to}v6` : 'v10'}" stroke="${LINE}" stroke-width="1.8" fill="none"/><path d="M${to} ${y + 11}l-4.5 -7h9z" fill="${LINE}"/>`;
      y += 16;
    } else if (row.join) y -= 11; // 抵掉上一段的間隔 8 與上下各 1.5 的留邊
    else if (i) y += 5;
    const sizes = row.cells.map(p => [(p.x1 - p.x0 + 3) * (p.k || 1), (p.y1 - p.y0 + 3) * (p.k || 1)]), gap = row.arrow ? 23 : 12, tall = Math.max(...sizes.map(s => s[1]));
    let x = (350 - sizes.reduce((sum, s) => sum + s[0], gap * (sizes.length - 1))) / 2;
    row.cells.forEach((p, k) => {
      const [w, h] = sizes[k];
      if (k) { if (row.arrow) out += right(x + 4, y + tall / 2); x += gap; }
      out += `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${p.x0 - 1.5} ${p.y0 - 1.5} ${p.x1 - p.x0 + 3} ${p.y1 - p.y0 + 3}"><use href="#${id}"/></svg>`;
      x += w;
    });
    if (!i) first = y + tall / 2;
    last = y + tall / 2;
    y += tall + 8;
  });
  if (layout.loop) out += `<path d="M330 ${last}h12V${first}h-6" stroke="${LINE}" stroke-width="1.8" stroke-linejoin="round" fill="none"/><path d="M328 ${first}l8 -4.5v9z" fill="${LINE}"/>`;
  svg.insertAdjacentHTML('afterend', `<svg class="figure-phone" viewBox="0 0 350 ${Math.ceil(y)}" aria-hidden="true">${out}</svg>`);
  figure.classList.add('has-phone');
}

// 橫放的手機也先切好，轉直時才不會到那時才改變高度
const small = () => Math.min(screen.width, screen.height, window.innerWidth) <= 760;
let latest = null;
export function arrangeFigures(root) {
  latest = root;
  if (small()) root.querySelectorAll('.chapter-figure').forEach(build);
}
matchMedia('(max-width: 760px)').addEventListener('change', () => { if (latest?.isConnected) arrangeFigures(latest); });
