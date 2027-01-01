import { renderEngineeringCard, bindEngineeringEvent, registerEngineeringCleanup, disposeEngineeringObject } from '../engineering-object-controls.js';
import { svgTextLines, TEXTS } from './shared.js';
import { balls, box, dot, go, heat, line, shape, SLATE } from '../pictorials/scenes.js';

// 4.5.0：三張圖改畫實物；材料色直接用 scenes.js 的 MAT，不經深色轉換
const BLUE_INK = '#075985', TEAL_INK = '#0f766e', WARM_INK = '#9a3412', BODY = '#334155';
const n1 = v => +v.toFixed(1);
const label = (x, y, text, fill = '#0f172a', weight = 700, anchor = 'middle') => `<text x="${n1(x)}" y="${n1(y)}" text-anchor="${anchor}" fill="${fill}" font-size="13" font-weight="${weight}">${svgTextLines(text, n1(x), n1(y), 16)}</text>`;
// 流動的虛線：沿路徑方向前進，減少動態時停住
const flow = (d, color, sw) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-dasharray="6 6" class="anim-data-flow"/>`;
const range = (from, to, step) => Array.from({ length: Math.floor((to - from) / step + 0.001) + 1 }, (_, i) => from + i * step);

// 手機直排：同一張 svg 放寬版與 400 寬的窄版，兩版用同一套畫法、只換位置（見 engineering-phone.js）
const both = draw => `<g class="wide-only">${draw(false)}</g><g class="phone-only">${draw(true)}</g>`;
// 封裝基板用淡黃，與章節圖的基板同色；綠色只留給電路板
const SUBSTRATE = ['#fef3c7', '#92400e'];

function cowosDrawing(en) {
  return `
        <svg viewBox="0 0 800 382" data-phone="0 2 400 430" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${en ? '2.5D CoWoS Architecture' : '2.5D CoWoS 先進封裝架構'}">
          ${both(narrow => cowosStack(en, narrow))}
        </svg>
      `;
}

function cowosStack(en, narrow) {
  // 由上往下每一層都貼著下一層：晶粒、微凸塊、中介層、C4、基板、BGA、電路板；窄版左右收窄、堆疊與中介層加高
  // 微凸塊 11 單位、C4 47 單位，比例接近 35 µm 比 150 µm
  const g = narrow
    ? { c: 148, half: 145, hbmX: 8, hbmW: 78, tsv: [15, 31, 47, 63], top: 64, step: 14, die: 108, face: 191, si: 72, body: 60, chip: en ? [164, 41] : [174, 25], ball: [-120.9, -40.3, 40.3, 120.9], vias: range(30.5, 266, 47), text: 300, wrap: '\n' }
    : { c: 300, half: 292, hbmX: 40, hbmW: 120, tsv: [26, 50, 74, 98], top: 66, step: 10.6, die: 248, face: 166, si: 49, body: 54, chip: [en ? 244 : 196, 25], ball: range(-242, 242, 80.6), vias: range(41, 559, 47), text: 606, wrap: '' };
  const { c, wrap } = g, flip = x => 2 * c - x, si0 = g.face + 10, si1 = si0 + 27 + g.si, sub = si1 + 20, bga = sub + g.body, pcb = bga + 28;
  const hbm = (x, mid = g.hbmW / 2) => `
          <g transform="translate(${x}, 0)">
            ${range(0, 7, 1).map(k => box('hbm', 4, g.top + k * g.step, g.hbmW - 8, g.step - 1.2, 0, 1)).join('')}
            ${g.tsv.map(v => line(`M${v} ${g.top + 2}V${g.face - 15}`, '#c2410c', 2)).join('')}
            ${box('steel', 0, g.face - 15, g.hbmW, 15)}
            ${label(mid, en || narrow ? 18 : 28, en ? 'HBM3e stack' : 'HBM3e 堆疊')}
            ${label(mid, en || narrow ? 35 : 46, en ? '8–16 DRAM dies\n+ base die' : `8–16 層 DRAM${wrap}＋底層晶粒`, BLUE_INK, 600)}
          </g>`;
  const micro = (from, to) => range(from, to, 11.2).map(x => box('cu', x - 3.2, g.face, 6.4, 10, 1.5, 0.9)).join('');
  // 重佈線：只在晶粒交界底下跨過去，兩端接到各自的微凸塊
  const links = (narrow ? [[75, 97.6, 11], [63.8, 108.8, 16], [52.6, 120, 21]] : [[143.4, 193.2, 11], [132.2, 204.4, 16], [121, 215.6, 21]]).flatMap(([a, b, d]) => [`M${a} ${si0}V${si0 + d}H${b}V${si0}`, `M${flip(a)} ${si0}V${si0 + d}H${flip(b)}V${si0}`]);
  const L = c - g.half, W = 2 * g.half, inset = narrow ? 3 : 14, dieY = g.top - 4, name = narrow ? g.top + 48 : 106;
  return `
          <!-- 兩側 HBM 與中央運算晶片 -->
          ${narrow ? hbm(g.hbmX, 44) + hbm(flip(g.hbmX) - g.hbmW, 34) : hbm(g.hbmX) + hbm(flip(g.hbmX) - g.hbmW)}
          ${box('die', c - g.die / 2, dieY, g.die, g.face - dieY, 0, 1.6)}
          ${label(c, name, en ? `Compute die${wrap || ' '}(SoC / GPU)` : `先進運算核心${wrap || ' '}(SoC / GPU)`, '#0f172a', 750)}
          ${label(c, narrow ? name + 40 : 126, en ? `3nm / 4nm${wrap || ' '}logic die` : `3nm / 4nm${wrap || ' '}邏輯晶片`, BLUE_INK, 600)}

          <!-- 微凸塊 -->
          ${narrow ? micro(19, 75.5) + micro(97.6, 199) + micro(221, 277.5) : micro(42.6, 158) + micro(182, 420) + micro(445.8, 560)}

          <!-- 矽中介層：上緣是重佈線，TSV 往下接到每顆 C4 -->
          ${box('si', L + inset, si0, W - 2 * inset, 27 + g.si, 0, 1.6)}${box('ox', L + inset, si0, W - 2 * inset, 27, 0, 1)}
          ${g.vias.map(x => box('cu', x - 4, si0 + 27, 8, g.si, 0, 1)).join('')}
          ${links.map(d => line(d, '#c2410c', 2.6)).join('')}${links.filter((_, i) => i % 2 === 0).map(d => flow(d, '#ffedd5', 1.4)).join('')}${links.filter((_, i) => i % 2).map(d => flow(d, '#ffedd5', 1.4)).join('')}
          <rect x="${c - g.chip[0] / 2}" y="${narrow ? si0 + 27 + (g.si - g.chip[1]) / 2 : 215}" width="${g.chip[0]}" height="${g.chip[1]}" rx="3" fill="#ffffff" stroke="#475569"/>
          ${label(c, narrow ? si0 + 27 + g.si / 2 + (en ? -3 : 4.5) : 232, en ? `2.5D silicon interposer${wrap || ' '}with TSVs` : '2.5D 矽中介層（含 TSV）', '#0f172a', 750)}

          <!-- C4 凸塊、ABF 基板、BGA 錫球與電路板 -->
          ${g.vias.map(x => shape('al', `M${x - 8} ${si1}C${x - 14} ${si1 + 6} ${x - 14} ${si1 + 14} ${x - 8} ${sub}H${x + 8}C${x + 14} ${si1 + 14} ${x + 14} ${si1 + 6} ${x + 8} ${si1}Z`)).join('')}
          ${box(SUBSTRATE, L, sub, W, g.body, 0, 1.6)}${g.vias.map(x => box('cu', x - 13, sub, 26, 4, 0, 0.8)).join('')}
          ${line(`M${L + 8} ${sub + 12}H${L + W - 8}M${L + 8} ${bga - 12}H${L + W - 8}`, '#c2410c', 1.6, '26 6')}
          ${label(c, (sub + bga) / 2 + 5, en ? 'ABF package substrate' : 'ABF 封裝基板', '#0f172a', 750)}
          ${g.ball.map(d => c + d).map(x => box('cu', x - 14, bga - 4, 28, 4, 0, 0.8) + shape('al', `M${n1(x - 10)} ${bga}C${n1(x - 21)} ${bga + 8} ${n1(x - 21)} ${bga + 20} ${n1(x - 10)} ${pcb}H${n1(x + 10)}C${n1(x + 21)} ${bga + 20} ${n1(x + 21)} ${bga + 8} ${n1(x + 10)} ${bga}Z`)).join('')}
          ${box('board', L, pcb, W, 18, 0, 1.2)}

          <!-- 右側層名欄 -->
          ${[
    [g.face + 5, narrow ? 281 : 562, en ? `Micro-bumps${wrap || ' '}(pitch 35µm)` : `微凸塊${wrap}（間距 35µm）`, BODY],
    [narrow ? si0 + 40 : 214, narrow ? 290 : 580, en ? `Si interposer:${wrap || ' '}RDL + TSV` : `矽中介層：${wrap}RDL＋TSV`, BODY],
    [si1 + 10, narrow ? 278 : 575, en ? `C4 bumps${wrap || ' '}(pitch 150µm)` : `C4 凸塊${wrap}（間距 150µm）`, WARM_INK],
    [sub + (narrow ? 32 : 27), narrow ? 293 : 594, en ? `Organic (ABF)${wrap || ' '}substrate` : `有機 ABF${wrap || ' '}基板`, BODY],
    [bga + 14, narrow ? 286 : 560, en ? `BGA balls\n(pitch 1.0mm${wrap || ' '}→ PCB)` : `BGA 錫球\n（間距 1.0mm${wrap || ' '}→ PCB）`, BODY]
  ].map(([y, x, text, ink]) => line(`M${x} ${y}H${g.text - 4}`, '#64748b', 1.1) + label(g.text, y + 4.5, text, ink, 700, 'start')).join('')}`;
}

function soicDrawing(en) {
  return `
        <svg viewBox="0 0 800 430" data-phone="0 11 400 805" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${en ? '3D SoIC Bumpless Hybrid Bonding' : '3D SoIC 無凸塊混合鍵合介面'}">
          ${both(narrow => soicStack(en, narrow))}
        </svg>
      `;
}

function soicStack(en, narrow) {
  // 上：微凸塊與混合鍵合用同一比例畫（4 單位 = 1 µm）；圈起來的地方拉近成下方三格。窄版全部由上往下排，三格的銅墊上下對齊；
  // 製程名稱寫在箭頭旁、圖的上方，不壓在矽上，免得被看成那一層的名字
  const w0 = narrow ? 392 : 346, xa = narrow ? 4 : 14, xb = narrow ? 4 : 432, yb = narrow ? 148 : 0;
  const tiny = range(xb + 6, xb + w0 - 6, 3.6).map(x => `M${n1(x)} ${yb + 68}V${yb + 80}`).join('');
  // 下：接合面三個狀態。先對準、氧化層先黏上、退火後銅長高接成一根柱
  const w = narrow ? 392 : 248, si = narrow ? 32 : 48, pads = narrow ? range(38.5, 354, 45) : range(38, 218, 45), edge = narrow ? 13 : 16;
  const state = (i, gap, recess, art, text, ink) => {
    const x = narrow ? 4 : 14 + i * 262, mid = narrow ? [411, 583, 744][i] : 296, up = mid - gap / 2, down = mid + gap / 2;
    const pad = (cx, face, dir) => box('cu', x + cx - 11, dir < 0 ? face - 30 : face + recess, 22, 30 - recess, 0, 1);
    return box('si', x, up - 36 - si, w, si) + box('ox', x, up - 36, w, 36) + pads.map(p => pad(p, up, -1)).join('')
      + box('si', x, down + 36, w, si) + box('ox', x, down, w, 36) + pads.map(p => pad(p, down, 1)).join('')
      + art(x, up, down) + label(x + w / 2 + (narrow ? 8 : 0), narrow ? up - 74 : 416, text, ink, 750);
  };
  const vee = (x, up, down) => pads.map(p => line(`M${x + p} ${up + 3}V${down - 3}`, BLUE_INK, 1.3, '3 3')).join('') + go(x + w - (narrow ? 13 : 22), up + 1, x + w - (narrow ? 13 : 22), down - 1, SLATE, 1.6) + go(x + edge, up + 1, x + edge, down - 1, SLATE, 1.6);
  const touch = (x, up) => line(`M${x} ${up}H${x + w}`, '#1d4ed8', 2.4) + pads.map(p => `<rect x="${x + p - 11}" y="${up - 3}" width="22" height="6" fill="#ffffff" stroke="#c2410c" stroke-width="1"/>`).join('');
  const fused = (x, up, down) => line(`M${x} ${up}H${x + w}`, '#3b82f6', 1, '4 3')
    + pads.map(p => box('cu', x + p - 11, up - 30, 22, 60, 0, 1.2) + go(x + p, up - 5, x + p, up - 22, WARM_INK, 1.6) + go(x + p, up + 5, x + p, up + 22, WARM_INK, 1.6)).join('')
    + pads.slice(0, -1).map(p => heat(x + p + 17, up - 42, 11, 15)).join('');
  return `
          <!-- 同一比例：微凸塊把兩顆晶粒撐開，混合鍵合的兩個面直接貼住 -->
          ${box('si', xa, 14, w0, 30)}${box('si', xa, 104, w0, 30)}
          ${(narrow ? [60, 200, 340] : [117, 257]).map(x => box('cu', x - 42, 44, 84, 14) + shape('al', `M${x - 42} 58C${x - 52} 66 ${x - 52} 82 ${x - 42} 90H${x + 42}C${x + 52} 82 ${x + 52} 66 ${x + 42} 58Z`) + box('cu', x - 42, 90, 84, 14)).join('')}
          ${label(xa + w0 / 2, narrow ? 152 : 158, en ? 'Micro-bumps' : '微凸塊', BODY)}
          ${box('si', xb, yb + 14, w0, 60)}${box('si', xb, yb + 74, w0, 60)}${box('ox', xb, yb + 67, w0, 14, 0, 0.8)}
          <path d="${tiny}" fill="none" stroke="#c2410c" stroke-width="1.9"/>
          ${line(`M${xb} ${yb + 74}H${xb + w0}`, '#1e3a5f', 1)}
          ${label(xb + w0 / 2 + (narrow ? 8 : 0), yb + (narrow ? 152 : 158), en ? 'Bumpless interface · example pitch < 1.0 µm' : '無凸塊介面・教學例間距 < 1.0 µm', TEAL_INK, 750)}
          <circle cx="${xb + 14}" cy="${yb + 74}" r="10" fill="none" stroke="${WARM_INK}" stroke-width="1.8"/>
          ${line(narrow ? `M18 ${yb + 84}V317H${en ? 144 : 134}` : 'M440 82L400 176', WARM_INK, 1.2, '4 3')}

          <!-- 接合面放大 -->
          ${label(narrow ? 200 : 400, narrow ? 322 : 192, en ? 'Hybrid interface' : '無凸塊混合鍵合介面', WARM_INK, 750)}
          ${state(0, 22, 4, vee, '', BODY)}
          ${state(1, 0, 3, touch, en ? 'Room temp: SiO₂-SiO₂ bonding' : '常溫：SiO₂-SiO₂ 親水鍵合', '#1e40af')}
          ${state(2, 0, 0, fused, en ? 'Anneal: Cu-Cu bonding' : '退火：Cu-Cu 熱擴散', WARM_INK)}
          ${label(narrow ? 200 : 138, narrow ? 353 : 228, en ? 'Top chip (e.g. SRAM cache)' : '上層晶粒（例如 SRAM 快取）')}
          ${label(narrow ? 200 : 138, narrow ? 479 : 372, en ? 'Bottom compute die' : '下層運算邏輯晶粒')}
          ${[0, 1].map(i => `<path d="${narrow ? `M${(en ? [90, 114] : [109, 125])[i]} ${[499, 660][i]}h16l-8 9z` : `M${264 + i * 262} 289l9 7l-9 7z`}" fill="#0f766e"/>`).join('')}`;
}

// 兩張圖共用同一條對數間距軸：0.8–1000 µm
const PITCH_T = pitch => Math.log10(pitch / 0.8) / Math.log10(1000 / 0.8), PITCH_X = pitch => 40 + 720 * PITCH_T(pitch);
const CLASS_COLOR = { soic: ['#99f6e4', '#0f766e'], fine: ['#bae6fd', '#075985'], cowos: ['#f4b183', '#c2410c'], c4: ['#e5e7eb', '#475569'], bga: ['#e5e7eb', '#6b7280'] };

function densityDrawing(o) {
  return `
        <svg viewBox="0 0 800 420" data-phone="0 0 400 498" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${o.en ? 'Packaging Interconnect Live Physics Engine' : '封裝互連密度物理即時模擬'}">
          ${both(narrow => densityParts(o, narrow))}
        </svg>
      `;
}

function densityParts({ en, bumpPitch, techName, kind }, narrow) {
  // 剖面與俯視同一比例（寬版 1.6、窄版 1.4 單位 = 1 µm），俯視方框的邊長就是 C4 的一個間距
  const px = narrow ? 1.4 : 1.6, step = bumpPitch * px, r = step * 0.28, color = CLASS_COLOR[kind], hybrid = kind === 'soic';
  const [L, R] = narrow ? [4, 396] : [16, 520], x0 = 96, gap = hybrid ? 0 : r * 1.6, mid = narrow ? 137 : 188, up = mid - gap / 2, down = mid + gap / 2;
  // 窄版的外緣固定（44–252），間距變小時只有中間的縫收窄，不留空白
  const top = narrow ? 44 : up - 58, foot = narrow ? 252 : down + 58, uid = narrow ? 'Narrow' : '', tc = (L + R) / 2;
  const first = x0 - Math.floor((x0 - L - 4 - r) / step) * step;
  // 凸塊上下壓平、貼住兩面；數量很多時合成一條路徑
  const bump = x => `M${n1(x - r * 0.6)} ${n1(up)}A${n1(r)} ${n1(r)} 0 0 0 ${n1(x - r * 0.6)} ${n1(down)}H${n1(x + r * 0.6)}A${n1(r)} ${n1(r)} 0 0 0 ${n1(x + r * 0.6)} ${n1(up)}Z`;
  const contacts = hybrid ? `<path d="${range(L + 4 + step, R - 4 - step / 2, step).map(x => `M${x.toFixed(2)} ${mid - 6}v12`).join('')}" fill="none" stroke="#c2410c" stroke-width="${(step * 0.55).toFixed(2)}"/>${line(`M${L} ${mid}H${R}`, '#1e3a5f', 1)}`
    : `<path d="${range(first, R - r, step).map(bump).join('')}" fill="${color[0]}" stroke="${color[1]}" stroke-width="${n1(Math.min(1.4, r * 0.25))}"/>`;
  const box0 = narrow ? 4 : 544, side = narrow ? 210 : 240, plan = narrow ? 262 : 64, cx = box0 + side / 2, dim = plan + side + (narrow ? 13 : 12);
  // 接點細到看不出一顆一顆時，剖面與俯視各放一個放大鏡，接點和間距的比例照舊（0.56）：
  // 混合鍵合是銅對銅、周圍的氧化層也貼在一起；其餘是一顆顆凸塊
  const zoom = bumpPitch < 5, zp = 26, zw = zp * 0.56, zr = zw / 2, zg = hybrid ? 0 : zr * 0.8, lens = (id, x, y, r, art, from) => `<circle cx="${from[0]}" cy="${from[1]}" r="5" fill="none" stroke="${SLATE}" stroke-width="1.6"/>${line(from[2], SLATE, 1.4)}<clipPath id="${id}${uid}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath><g clip-path="url(#${id}${uid})">${art}</g><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${SLATE}" stroke-width="3"/>`;
  const lx = narrow ? 343 : 456, lr = narrow ? 44 : 48, tx = box0 + (narrow ? 138 : 158), ty = plan + (narrow ? 138 : 158), tr = narrow ? 64 : 70, grid = range(-3, 3, 1), cells = narrow ? range(-1, 1, 1) : grid;
  const sectionLens = () => lens('ch21LensSide', lx, mid, lr, box('si', lx - 50, mid - 50, 100, 50 - zg) + box('low', lx - 50, mid + zg, 100, 50 - zg) + (hybrid ? box('ox', lx - 50, mid - 16, 100, 32) + cells.map(i => box('cu', lx + i * zp - zr, mid - 15, zw, 15) + box('cu', lx + i * zp - zr, mid, zw, 15)).join('') + line(`M${lx - 50} ${mid}H${lx + 50}`, '#1e3a5f', 1.4)
    : box('air', lx - 50, mid - zg, 100, 2 * zg, 0, 0) + cells.map(i => shape(color, `M${lx + i * zp - zr * 0.6} ${mid - zg}A${zr} ${zr} 0 0 0 ${lx + i * zp - zr * 0.6} ${mid + zg}H${lx + i * zp + zr * 0.6}A${zr} ${zr} 0 0 0 ${lx + i * zp + zr * 0.6} ${mid - zg}Z`)).join('')), [lx - lr - 16, mid, `M${lx - lr - 11} ${mid}H${lx - lr - 1}`]);
  const topLens = () => lens('ch21LensTop', tx, ty, tr, box(hybrid ? 'ox' : ['#f8fafc', ''], tx - 72, ty - 72, 144, 144) + grid.flatMap(i => grid.map(j => (hybrid ? box('cu', tx + i * zp - zr, ty + j * zp - zr, zw, zw) : dot(color, tx + i * zp, ty + j * zp, zr)))).join(''), [box0 + (narrow ? 38 : 50), plan + (narrow ? 38 : 40), `M${box0 + (narrow ? 41.5 : 54)} ${plan + (narrow ? 41.5 : 44)}L${tx - (narrow ? 46.5 : 51)} ${ty - (narrow ? 46.5 : 51)}`]);
  const marks = [[0.9, 'SoIC', 'soic'], [35, 'CoWoS', 'cowos'], [150, 'C4', 'c4']], ink = k => k === 'soic' ? TEAL_INK : k === 'cowos' ? WARM_INK : BODY;
  const now = en ? 'Current' : '當前', AX = 298, AY = p => 482 - 212 * PITCH_T(p);
  // 窄版的間距軸改成直立，放在俯視圖右邊，與滑桿同時看得到
  const axis = narrow
    ? line(`M${AX} 270V482`, SLATE, 2.4) + [1, 10, 100, 1000].map(p => line(`M${AX - 5} ${n1(AY(p))}h10`, SLATE, 1.4)).join('')
      + marks.map(([p, name, k]) => `<circle cx="${AX}" cy="${n1(AY(p))}" r="5.5" fill="${CLASS_COLOR[k][0]}" stroke="${CLASS_COLOR[k][1]}" stroke-width="1.6"/>` + label(AX + 11, AY(p) + 4.5, `${p}µm ${name}`, ink(k), 700, 'start')).join('')
      + `<path d="M${AX - 8} ${n1(AY(bumpPitch))}l-12 -7v14z" fill="${SLATE}"/>` + label(AX - 25, Math.min(469, AY(bumpPitch) - 3.5), `${now}:\n${bumpPitch.toFixed(1)}µm`, '#0f172a', 750, 'end')
    : line('M40 374H760', SLATE, 2.4) + [1, 10, 100, 1000].map(p => line(`M${n1(PITCH_X(p))} 369V379`, SLATE, 1.4)).join('')
      + marks.map(([p, name, k]) => `<circle cx="${n1(PITCH_X(p))}" cy="374" r="5.5" fill="${CLASS_COLOR[k][0]}" stroke="${CLASS_COLOR[k][1]}" stroke-width="1.6"/>` + label(Math.max(58, PITCH_X(p)), 359, `${p}µm ${name}`, ink(k))).join('')
      + `<path d="M${n1(PITCH_X(bumpPitch))} 382l-7 12h14z" fill="${SLATE}"/>` + label(Math.max(62, PITCH_X(bumpPitch)), 410, `${now}: ${bumpPitch.toFixed(1)}µm`, '#0f172a', 750);
  return `
          <!-- 目前間距屬於哪一類 -->
          <rect x="${L}" y="${narrow ? 3 : 14}" width="${narrow ? 392 : 768}" height="32" rx="4" fill="#ffffff" stroke="${color[1]}" stroke-width="1.6"/>
          ${label(narrow ? 200 : 400, narrow ? 24 : 35, `${en ? 'Illustrative class' : '示意分類'}: ${techName}`, color[1], 750)}

          <!-- 剖面：間距越小，兩顆晶粒靠得越近 -->
          ${box('si', L, top, R - L, up - top)}${label(tc, narrow ? 71 : up - 24, en ? 'Top Die (SoC / Corelet)' : '上層晶粒（SoC／計算核心）')}
          ${box('low', L, down, R - L, foot - down)}${label(tc, foot - 10, en ? 'Bottom Tier (Interposer / Base Die)' : '下層基板（中介層／基礎晶粒）')}
          ${hybrid ? box('ox', L, mid - 6, R - L, 12, 0, 0.8) : ''}${contacts}
          ${hybrid ? label(narrow ? 144 : tc, down + 26, en ? 'Cu-Cu bonding (zero bump)' : '原子級 Cu-Cu 擴散鍵合 (Zero Bump)', TEAL_INK, 750)
    : line(`M${x0} ${n1(down)}V${n1(down + 20)}M${n1(x0 + step)} ${n1(down)}V${n1(down + 20)}M${x0} ${n1(down + 14)}H${n1(x0 + step)}`, '#0f172a', 1.3) + label(narrow ? x0 : x0 + step + 8, down + (narrow ? 34 : 20), en ? `Pitch: ${bumpPitch}µm` : `凸塊節距（Pitch）：${bumpPitch}µm`, '#0f172a', 700, 'start')}

          <!-- 俯視：同樣大小的一塊面積裡有多少接點 -->
          <defs><pattern id="ch21PitchGrid${uid}" width="${step.toFixed(3)}" height="${step.toFixed(3)}" patternUnits="userSpaceOnUse" x="${box0}" y="${plan}">${hybrid ? `<rect x="${(step * 0.22).toFixed(3)}" y="${(step * 0.22).toFixed(3)}" width="${(step * 0.56).toFixed(3)}" height="${(step * 0.56).toFixed(3)}" fill="#c2410c"/>` : `<circle cx="${(step / 2).toFixed(3)}" cy="${(step / 2).toFixed(3)}" r="${r.toFixed(3)}" fill="${color[0]}" stroke="${color[1]}" stroke-width="${Math.min(1.4, r * 0.25).toFixed(2)}"/>`}</pattern></defs>
          ${box([hybrid ? '#dbeafe' : '#f8fafc', '#475569'], box0, plan, side, side, 0, 1.4)}
          <rect x="${box0}" y="${plan}" width="${side}" height="${side}" fill="url(#ch21PitchGrid${uid})"/>
          ${zoom ? sectionLens() + topLens() : ''}
          ${line(`M${box0} ${dim - 6}V${dim + 6}M${box0 + side} ${dim - 6}V${dim + 6}`, SLATE, 1.2)}${go(cx - 42, dim, box0 + 1, dim, SLATE, 1.4)}${go(cx + 42, dim, box0 + side - 1, dim, SLATE, 1.4)}
          ${label(cx, dim + 4.5, '150 µm', BODY)}

          <!-- 對數間距軸：定位點與目前間距用同一個換算 -->
          ${axis}`;
}

function generationDrawing(en, density) {
  // 長條改用對數刻度：每一格直線是 10 倍；目前密度的虛線與長條同軸，只畫在兩列之間，不穿過文字
  const rows = [
    [en ? 'Wire bonding / BGA' : '打線 / BGA', en ? 'Pitch 1000 µm · density 1 / mm²' : '間距 1000 µm · 密度 1 / mm²', 1, 'bga', BODY, dot('al', 178, 14, 11)],
    [en ? 'Flip-chip C4' : '覆晶 (Flip-Chip C4)', en ? 'Pitch 150 µm · approx. 40 / mm²' : '間距 150 µm · 密度約 40 / mm²', 40, 'c4', BODY, balls(162, 14, 32, 2, 6.5)],
    [en ? '2.5D CoWoS micro-bumps' : '2.5D CoWoS 微凸塊', en ? 'Pitch 35 µm · approx. 800 / mm²' : '間距 35 µm · 密度約 800 / mm²', 800, 'cowos', WARM_INK, [7, 14, 21].map(y => balls(163, y, 30, 5, 2.3, 'cu')).join('')],
    [en ? '3D SoIC hybrid bonding' : '3D SoIC 混合鍵合', en ? 'Approx. 0.9 µm · 1,200,000 / mm² (about 1500×)' : '約 0.9 µm · 約 1,200,000 / mm²（約提升 1500 倍）', 1200000, 'soic', TEAL_INK, box('ox', 164, 1, 28, 26, 0, 1) + line(range(167, 190, 2.8).map(v => `M${n1(v)} 3V25`).join(''), '#c2410c', 1.3)]
  ];
  // 窄版：名稱移到長條上方，長條用滿寬度；虛線放在最底層，遇到文字以白底讓開
  const nx = d => 4 + (Math.log10(d) + 0.4) * 58, now = n1(nx(density)), rowY = i => (en ? 56 : 40) + i * 54, end = rowY(3) + 48;
  // 白底右緣剛好落在虛線上時多蓋 4 單位，不留半條線
  const cover = (x, width) => n1(width + (Math.abs(x + width - now) < 3 ? 4 : 0));
  const narrow = () => label(200, 18, en ? 'Interconnect examples (approximate density;\nbars not to linear scale)' : '四世代互連參考比較（概略密度；柱長為示意，非線性比例）', BODY, 600)
    + range(0, 6, 1).map(k => line(`M${n1(nx(10 ** k))} ${rowY(0)}V${end + 4}`, '#cbd5e1', 1)).join('') + line(`M4 ${rowY(0)}V${end + 4}`, SLATE, 1.6)
    + line(`M${now} ${rowY(0)}V${end + 8}`, '#0f172a', 1.8, '5 3')
    + rows.map(([name, note, d, k, ink, icon], i) => `
          <g transform="translate(0, ${rowY(i)})">
            <rect x="6" y="-1" width="${cover(6, 44 + [...name].reduce((sum, c) => sum + (c > '⺀' ? 13 : 7.9), 0))}" height="26" fill="#ffffff"/><g transform="translate(${n1(8 - 162 * 0.7)}, 0) scale(0.7)">${icon}</g>${label(38, 15, name, ink, 700, 'start')}
            ${box(CLASS_COLOR[k], 4, 22, nx(d) - 4, 24, 0, 1.4)}
            ${k === 'soic' ? label(14, 39, note, '#0f172a', 750, 'start') : `<rect x="${n1(nx(d) + 3)}" y="24" width="${cover(nx(d) + 3, en ? 194 : 180)}" height="20" fill="#ffffff"/>${label(nx(d) + 7, 39, note, '#0f172a', 600, 'start')}`}
          </g>`).join('')
    + `<path d="M${now} ${end + 4}l-6 10h12z" fill="${SLATE}"/>` + label(Math.max(26, Math.min(374, now)), end + 28, en ? 'Current' : '當前', '#0f172a', 750);
  const wide = () => {
    const x = d => 226 + (Math.log10(d) + 0.4) * 85;
    return `
          ${label(400, 24, en ? 'Interconnect examples (approximate density; bars not to linear scale)' : '四世代互連參考比較（概略密度；柱長為示意，非線性比例）', BODY, 600)}
          ${range(0, 6, 1).map(k => line(`M${n1(x(10 ** k))} 42V236`, '#cbd5e1', 1)).join('')}${line('M226 42V236', SLATE, 1.6)}
          ${[[40, 48], [76, 96], [124, 144], [172, 192], [220, 238]].map(([a, b]) => line(`M${n1(x(density))} ${a}V${b}`, '#0f172a', 1.8, '5 3')).join('')}<path d="M${n1(x(density))} 44l-6 -10h12zM${n1(x(density))} 234l-6 10h12z" fill="${SLATE}"/>${label(Math.min(770, x(density)), 260, en ? 'Current' : '當前', '#0f172a', 750)}
          ${rows.map(([name, note, d, k, ink, icon], i) => `
          <g transform="translate(0, ${48 + i * 48})">
            ${box(CLASS_COLOR[k], 226, 0, x(d) - 226, 28, 0, 1.4)}<g transform="translate(20, 0)">${icon}</g>
            ${label(172, 19, name, ink, 700, 'end')}
            ${k === 'soic' ? label(242, 19, note, '#0f172a', 750, 'start') : `<rect x="${n1(x(d) + 6)}" y="4" width="${en ? 224 : 208}" height="20" fill="#ffffff"/>${label(x(d) + 10, 19, note, '#0f172a', 600, 'start')}`}
          </g>`).join('')}`;
  };
  return `
        <svg viewBox="0 0 800 268" data-phone="0 0 400 ${end + 34}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${en ? 'Packaging Interconnect Density Comparison' : '封裝互連密度跨世代對照圖'}">
          <g class="wide-only">${wide()}</g><g class="phone-only">${narrow()}</g>
        </svg>
      `;
}

export function renderAdvancedPackagingObject(container, lang = 'zh') {
  const t = TEXTS[lang] || TEXTS.zh;
  let activeTab = 'cowos'; // 'cowos' | 'soic' | 'density'
  let bumpPitch = 25.0; // 0.8 ~ 150 µm
  let dataRateGbps = 4.0; // 1.0 ~ 10.0 Gbps/pin

  function update() {
    let controlsHtml = '';
    let viewportHtml = '';
    let dashboardHtml = '';
    let footerNote = '';

    if (activeTab === 'cowos') {
      viewportHtml = cowosDrawing(lang === 'en');

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? 'HBM Aggregate Bandwidth' : 'HBM 互連總頻寬'}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">&gt; 1.2 TB/s · ${lang === 'en' ? 'stack' : '堆疊'}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? '1024-bit wide parallel bus per stack' : '1024-bit 匯流排超寬平行傳輸'}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? 'Interposer Size' : '中介層面積'}</div>
          <div class="eng-obj-metric-value">&gt; 3.3× ~ 8× ${lang === 'en' ? 'reticle field' : '光罩視場'}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? 'CoWoS-S / CoWoS-L reticle stitching' : '台積電 CoWoS-S / CoWoS-L 突破單光罩限制'}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? 'Micro-Bump Pitch' : '微凸塊間距'}</div>
          <div class="eng-obj-metric-value">25 - 40 µm</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? 'Hundreds of high-density contacts per mm²' : '每平方毫米數百個高密度接點'}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? '2.5D & Fan-Out Family' : '2.5D 與扇出型條例總覽'}</div>
          <div class="eng-obj-metric-value" style="font-size: 15px;">CoWoS-S/R/L · EMIB · I-Cube · InFO</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? 'Includes H-Cube, FOCoS/FOEB, S-Connect/SWIFT, InFO-PoP/3D/SoW, FO-PLP' : '含 EMIB-T、H-Cube、FOCoS/FOEB、S-Connect/SWIFT、InFO-PoP/3D/SoW、FO-PLP'}</div>
        </div>
      `;

      footerNote = t.ch21_cowos_desc;
    } else if (activeTab === 'soic') {
      viewportHtml = soicDrawing(lang === 'en');

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? 'Bonding Pitch' : '互連間距'}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-teal);">&lt; 0.9 µm</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? '>40x finer than conventional micro-bumps' : '比傳統微凸塊縮小 40 倍以上'}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? 'Interconnect Density' : '互連密度'}</div>
          <div class="eng-obj-metric-value">&gt; 1,200,000 / mm²</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? 'Near-monolithic ultra-low latency' : '實現晶粒級單晶片超低延遲'}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? 'Energy Efficiency' : '通訊能耗改善'}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">&lt; 0.05 pJ / bit</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? '90% lower parasitic capacitance vs. bumps' : '寄生電容劇降，能耗僅傳統封裝 10%'}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? 'All Known 3D & 3.5D Clauses (3A–3F)' : '已知 3D 堆疊與 3.5D 六大條例 (3A–3F)'}</div>
          <div class="eng-obj-metric-value" style="font-size: 15px;">SoIC-X/P · Foveros · SAINT · COUPE</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? 'F2F/F2B · W2W/D2W · HBM TC-NCF/MR-MUF · CBA · 3.5D · CPO · TGV Glass' : '含 F2F/F2B、W2W/D2W、HBM TC-NCF/MR-MUF、CBA、3.5D、CPO 與 TGV 玻璃基板'}</div>
        </div>
      `;

      footerNote = t.ch21_soic_desc;
    } else {
      // Density comparison & Live Interconnect Physics
      const density = Math.round(1000000 / (bumpPitch * bumpPitch));
      const bwDensity = ((density * dataRateGbps) / 8000).toFixed(2);
      const energyPj = (0.025 + 0.012 * Math.pow(bumpPitch, 0.9)).toFixed(2);

      let techName = '';
      let techBadgeColor = '';
      let kind = '';
      if (bumpPitch <= 1.5) {
        kind = 'soic';
        techName = lang === 'en' ? '3D SoIC (Cu-Cu hybrid bonding)' : '3D SoIC（Cu-Cu 混合鍵合）';
        techBadgeColor = 'var(--semi-teal)';
      } else if (bumpPitch <= 15) {
        kind = 'fine';
        techName = lang === 'en' ? 'Ultra-fine-pitch 3D stacking' : '超細節距 3D 堆疊';
        techBadgeColor = '#38bdf8';
      } else if (bumpPitch <= 55) {
        kind = 'cowos';
        techName = lang === 'en' ? '2.5D CoWoS micro-bumps' : '2.5D CoWoS 微凸塊';
        techBadgeColor = '#f59e0b';
      } else if (bumpPitch <= 160) {
        kind = 'c4';
        techName = lang === 'en' ? 'Flip-chip C4' : '標準覆晶封裝（Flip-Chip C4）';
        techBadgeColor = '#94a3b8';
      } else {
        kind = 'bga';
        techName = lang === 'en' ? 'BGA / wire bonding' : '傳統封裝（BGA／打線）';
        techBadgeColor = '#ef4444';
      }

      controlsHtml = `
        <div class="eng-obj-slider-cluster">
          <div class="eng-obj-slider-unit">
            <div class="eng-obj-slider-header">
              <span class="eng-obj-slider-label">${t.ch21_pitch_slider}</span>
              <span class="eng-obj-slider-val" id="pitchVal">${bumpPitch.toFixed(1)} µm</span>
            </div>
            <input type="range" class="eng-obj-slider" id="pitchSlider" min="0.8" max="150" step="0.1" value="${bumpPitch}" aria-label="${lang === 'en' ? 'Bump Pitch' : '微凸塊節距'}">
          </div>
          <div class="eng-obj-slider-unit">
            <div class="eng-obj-slider-header">
              <span class="eng-obj-slider-label">${t.ch21_datarate_slider}</span>
              <span class="eng-obj-slider-val" id="dataRateVal">${dataRateGbps.toFixed(1)} Gbps</span>
            </div>
            <input type="range" class="eng-obj-slider" id="dataRateSlider" min="1.0" max="10.0" step="0.5" value="${dataRateGbps}" aria-label="${lang === 'en' ? 'Pin Data Rate' : '單腳位傳輸速率'}">
          </div>
        </div>
      `;

      viewportHtml = densityDrawing({ en: lang === 'en', bumpPitch, techName, kind });

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch21_density_label}</div>
          <div class="eng-obj-metric-value" style="color: ${techBadgeColor};">${density.toLocaleString()} / mm²</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? 'Geometric interconnect density (1 / Pitch²)' : '幾何面積互連密度 (1 / Pitch²)'}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch21_bw_label}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">${bwDensity} TB/s/mm²</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? `${dataRateGbps} Gbps per link · aggregate parallel bandwidth` : `單線 ${dataRateGbps} Gbps 平行傳輸總頻寬`}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch21_energy_label}</div>
          <div class="eng-obj-metric-value" style="color: ${parseFloat(energyPj) < 0.1 ? 'var(--semi-teal)' : '#f59e0b'};">${energyPj} pJ / bit</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? 'Illustrative energy model; not measured device data' : '教學能耗模型；非元件實測數據'}</div>
        </div>
      `;

      // 恢復四世代概略參考比較；現有可調模型與滑桿範圍保持不變。
      viewportHtml += generationDrawing(lang === 'en', density);

      dashboardHtml += `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? 'Illustrative density ratio' : '示意互連密度比'}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-teal);">${lang === 'en' ? '1,500×' : '1,500 倍'}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? '2.5D micro-bumps to 3D Cu-Cu hybrid bonding' : '從 2.5D 微凸塊邁向 3D Cu-Cu 混合鍵合'}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? 'Chiplet integration' : '小晶片（Chiplet）整合'}</div>
          <div class="eng-obj-metric-value" style="font-size: 15px;">${lang === 'en' ? 'Integration across dies' : '跨晶粒整合'}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? 'Heterogeneous compute, cache and HBM' : '運算、快取與高頻寬記憶體異質整合'}</div>
        </div>
      `;

      footerNote = t.ch21_density_desc;
    }

    renderEngineeringCard(container, `
      <section class="eng-obj-card" aria-labelledby="engObjCh21Title">
        <header class="eng-obj-header">
          <div class="eng-obj-badge-row">
            <span class="eng-obj-badge">${t.badge_prefix} · CH 21</span>
            <span class="eng-obj-status">${t.live_sim}</span>
          </div>
          <h2 class="eng-obj-title" id="engObjCh21Title">${t.ch21_title}</h2>
          <p class="eng-obj-subtitle">${t.ch21_sub}</p>
        </header>

        <div class="eng-obj-controls">
          <div class="eng-obj-tab-group" role="group" aria-label="${lang === 'en' ? 'Engineering views' : '工程圖視圖'}">
            <button type="button" class="eng-obj-tab ${activeTab === 'cowos' ? 'is-active' : ''}" data-tab="cowos" aria-pressed="${activeTab === 'cowos'}">${t.ch21_tab_cowos}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'soic' ? 'is-active' : ''}" data-tab="soic" aria-pressed="${activeTab === 'soic'}">${t.ch21_tab_soic}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'density' ? 'is-active' : ''}" data-tab="density" aria-pressed="${activeTab === 'density'}">${t.ch21_tab_density}</button>
          </div>
          ${controlsHtml}
        </div>

        <div class="eng-obj-viewport">
          ${viewportHtml}
        </div>

        <div class="eng-obj-dashboard">
          ${dashboardHtml}
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? '1/P² I/O Density & Stoney Warpage Law' : '3D 節距平方反比與 Stoney 翹曲律（物理定律）'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #0284c7;">${lang === 'en' ? 'D_IO = 1/P² (>10⁵/mm²) · E_bit = ½CV² (<0.05 pJ)' : 'D_IO = 1/P² (>10⁵/mm²) · E_bit = ½CV² (<0.05 pJ)'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? '100× hybrid-bond density leap, 3D thermal matrix & TGV stiffness' : '無凸塊混合鍵合密度暴增百倍、3D 熱耦合矩陣與 TGV 玻璃抗翹曲'}</div>
          </div>
                  <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Failure Diagnostics & OCAP' : '現場異常診斷與防呆（異常與 OCAP）'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #d97706;">${lang === 'en' ? 'Smile-Cry NWO · 50nm Blister · In TIM' : '哭笑臉翹曲（NWO）· 50nm 氣泡 · 銦導熱介面（TIM）'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'Controls CoWoS warpage NWO, 50nm hybrid-bond blisters & 3D thermal crosstalk' : '補強環與玻璃載板抑制哭笑臉翹曲、Class 1 臭氧洗防混合鍵合氣泡與銦片散熱'}</div>
          </div>
        </div>

        <footer class="eng-obj-footer-note">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
          <div>${footerNote}</div>
        </footer>
      </section>
    `, t);

    // 綁定頁籤切換事件
    container.querySelectorAll('[data-tab]').forEach(btn => {
      bindEngineeringEvent(btn, 'click', () => {
        activeTab = btn.getAttribute('data-tab');
        update();
      });
    });

    // 綁定滑桿事件
    if (activeTab === 'density') {
      const pSlider = container.querySelector('#pitchSlider');
      const dSlider = container.querySelector('#dataRateSlider');
      if (pSlider) {
        bindEngineeringEvent(pSlider, 'input', e => {
          bumpPitch = Number(e.target.value);
          update();
        });
      }
      if (dSlider) {
        bindEngineeringEvent(dSlider, 'input', e => {
          dataRateGbps = Number(e.target.value);
          update();
        });
      }
    }
  }

  update();
}

/**
 * ══════════════════════════════════════════════════════════════════════════════
 * 9. Ch 03 柴氏長晶提拉與晶圓切片拋光幾何模型 (CZ Ingot Puller & Wafer Slicing)
 * ══════════════════════════════════════════════════════════════════════════════
 */
export { renderAdvancedPackagingObject as render };
