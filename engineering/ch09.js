import { renderEngineeringCard, bindEngineeringEvent, registerEngineeringCleanup, disposeEngineeringObject } from '../engineering-object-controls.js';
import { acousticBoundaryLayer, megasonicForces } from '../data/curve-plotter.js';
import { esc, svgTextLines, TEXTS } from './shared.js';
import { MAT, box, shape, dot, oval, line, go, TEAL, WARM, BLUE, VIOLET, SLATE } from '../pictorials/scenes.js';

// 圖中文字：13 單位字，換行用 \n
const label = (x, y, text, fill = '#334155', attrs = '', gap = 16) => `<text x="${x}" y="${y}" fill="${fill}" font-size="13" ${attrs}>${text.includes('\n') ? svgTextLines(text, x, y, gap) : text}</text>`;
const MID = 'text-anchor="middle"', BOLD = 'font-weight="700"';
const AMBER = '#b45309';
// IPA 蒸氣分子
const ipa = (x, y, r = 2.6) => dot(['#fde68a', AMBER], x, y, r, 1.1);
// 負電荷：短橫線
const minus = (x, y) => line(`M${x - 4} ${y}h8`, VIOLET, 2.2);

const END = 'text-anchor="end"';
// 往旁邊搬一段；零位移就不加外層
const at = (dx, dy, art) => (dx || dy ? `<g transform="translate(${dx} ${dy})">${art}</g>` : art);
// 手機直排：同一個繪製函式畫兩次，寬版與 400 寬的窄版只差位置（見 engineering-phone.js）
const twice = draw => `<g class="wide-only">${draw(false)}</g><g class="phone-only" data-piece="0">${draw(true)}</g>`;

// RCA 三道：三格是同一塊晶圓表面，矽基底頂面都在 y=250，上方淡藍是藥液。
// narrow：三格上下排，標題與配方同一列，說明移到圖旁的空處
function rcaPanels(en, narrow) {
  const card = (i, x, color, ink, title, mix, art) => at(0, narrow ? i * 246 - 52 : 0, (narrow ? box(['#ffffff', color], 4, 56, 392, 238, 6, 1.5) : box(['#ffffff', color], x, 16, 240, 352, 6, 1.5))
    + (narrow ? label(14, 75, title, ink, BOLD) + label(386, 75, mix, '#334155', END) : label(x + 120, 42, title, ink, `${MID} ${BOLD}`) + label(x + 120, 62, mix, '#334155', MID)) + art);
  const LIQ = ['#eff9fd', ''], px = (wide, phone) => (narrow ? phone : wide), siH = px(54, 36);
  // 矽基底與它的字：窄版的矽畫薄一點
  const base = (x, zh, enText) => box('si', px(x, 10), 250, px(220, 380), siH) + label(px(x + 110, 200), en && enText.includes('\n') ? px(274, 265) : px(282, 273), en ? enText : zh, '#334155', MID, px(16, 15));

  // 1. SC-1：表面氧化層被咬薄，微粒腳下的氧化層底切成細柱，同號電荷把微粒推開
  const c = px(140, 250), a0 = px(30, 10), a1 = px(250, 390);
  const sc1 = box(LIQ, px(21, 5), px(76, 86), px(238, 390), px(174, 164)) + base(30, 'Si 基底 (帶負電 ζ ≈ -40mV)', 'Si substrate\nNegative charge: ζ ≈ -40mV')
    + shape('ox', `M${a0} 232H${c - 16}C${c - 9} 229 ${c - 7} 222 ${c - 10} 212H${c + 10}C${c + 7} 222 ${c + 9} 229 ${c + 16} 232H${a1}V250H${a0}Z`)
    + line(`M${a0} 212H${c - 22}M${c + 22} 212H${a1}`, '#3b82f6', 1.2, '4 3')
    + px([52, 72, 92, 112, 168, 188, 208, 228], [26, 54, 82, 110, 138, 166, 194, 222, 278, 306, 334, 362]).map(x => minus(x, 225)).join('')
    + dot(['#f3d9c4', '#9a3412'], c, 122, 31, 1.6)
    + [[-28, 151], [-14, 159], [0, 162], [14, 159], [28, 151]].map(([d, y]) => minus(c + d, y)).join('')
    + go(c, 206, c, 170, TEAL, 2.6)
    + label(c, en ? 120 : 127, en ? 'Particle\n(-)' : '微粒 (-)', '#0f172a', `${MID} ${BOLD}`, 15)
    + label(c + 14, en ? 183 : 192, en ? 'Electrostatic\nrepulsion' : '靜電排斥力', '#0f766e', BOLD, 15)
    + label(px(140, 200), 246, en ? 'Micro-etch removes oxide (~0.5 nm)' : '微蝕刻脫落氧化層 (~0.5 nm)', '#1e3a8a', MID)
    + label(px(140, 106), px(en ? 330 : 338, en ? 140 : 148), en ? 'Removes organics and\nsubmicron particles' : '去除有機物與次微米微粒', '#075985', MID);

  // 2. DHF：左側藥液把氧化層由厚咬到沒有；右側是露出的矽，接滿氫，水聚成珠
  const ex = x => (narrow ? +(10 + (x - 290) * 1.89).toFixed(1) : x), cut = ex(390), L2 = px(400, 102), R2 = px(453, 297);
  const dhf = label(L2, px(92, 104), 'SiO₂ + 6HF → H₂SiF₆ + 2H₂O', '#0f766e', `${MID} ${BOLD}`)
    + label(L2, px(111, 121), en ? 'Chemical oxide dissolves rapidly' : '化學氧化層快速被溶解咬除', '#334155', MID);
  const dhfArt = box(LIQ, px(281, 5), px(124, 86), cut - px(281, 5), px(126, 164))
    + line(`M${cut} ${px(124, 86)}V244`, '#0e7490', 1.2) + base(290, 'Si 基底 (氫鍵鈍化 Si-H)', 'Si substrate (Si-H passivation)')
    + shape('ox', `M${ex(290)} 220H${ex(306)}C${ex(326)} 220 ${ex(352)} 246 ${cut} 250H${ex(290)}Z`)
    + line(`M${ex(310)} 220H${cut}`, '#3b82f6', 1.2, '4 3')
    + [[306, 148, 24], [342, 142, -28], [372, 168, 200], [326, 184, 40], [360, 205, 30]].map(([x, y, r]) => `<g transform="rotate(${r} ${ex(x)} ${y})">${dot('die', ex(x), y, 7)}${dot(['#ffffff', SLATE], ex(x) + 9, y, 4)}</g>`).join('')
    + go(ex(306), 164, ex(306), 211, TEAL, 1.8) + go(ex(340), 200, ex(336), 224, TEAL, 1.8)
    + px([398, 412, 426, 440, 454, 468, 482, 496, 507], Array.from({ length: 13 }, (_, i) => 208 + i * 14.6)).map(x => line(`M${x} 250v-6`, SLATE, 1.4) + dot(['#ffffff', SLATE], x, 241, 3.4)).join('')
    + at(px(0, -154), 0, shape('water', 'M430 237C418 200 484 200 472 237Z', 1.5) + line('M440 219C442 213 446 211 451 210', '#ffffff', 2.4))
    + label(R2, px(en ? 150 : 162, 176), en ? px('Forms a\nhydrophobic\nsurface', 'Forms a hydrophobic\nsurface') : '形成疏水性\n(Hydrophobic) 表面', '#0f766e', MID)
    + label(px(400, R2), px(en ? 330 : 338, en ? 104 : 112), en ? 'Removes residual impurities\nin the oxide' : '移除氧化層中之殘留雜質', '#0f766e', MID);

  // 3. SC-2：金屬離子離開表面，各自被氯離子包住（Fe³⁺ 配 6 個、Cu²⁺ 配 4 個），留下新的薄氧化膜
  const sx = x => (narrow ? +(10 + (x - 550) * 1.727).toFixed(1) : x);
  const sc2 = box(LIQ, px(541, 5), px(76, 86), px(238, 390), px(166, 156)) + base(550, 'Si 基底 (生成潔淨鈍化氧化膜)', 'Si substrate:\nclean passivating oxide') + box('ox', px(550, 10), 241, px(220, 380), 9)
    + label(px(660, 14), px(95, 104), en ? 'Soluble chloride complexes' : '可溶性氯錯離子', '#9a3412', narrow ? BOLD : `${MID} ${BOLD}`)
    + label(px(660, 386), px(112, 104), en ? 'Stays dissolved; no redeposition' : '永遠溶入清洗液，不再沉積', '#334155', narrow ? END : MID)
    + [[px(580, 40), px(146.5, 146), 6, 'Fe³⁺', '+ 6Cl⁻ → [FeCl₆]³⁻'], [px(580, 236), px(197, 146), 4, 'Cu²⁺', '+ 4Cl⁻ → [CuCl₄]²⁻']].map(([x, y, n, ion, eq]) => Array.from({ length: n }, (_, i) => {
      const a = (Math.PI * 2 * (i + 0.5)) / n;
      return dot('nit', +(x + 23 * Math.cos(a)).toFixed(1), +(y + 23 * Math.sin(a)).toFixed(1), 5);
    }).join('') + dot('hot', x, y, 18, 1.4) + label(x, y + 4.5, ion, '#0f172a', `${MID} ${BOLD}`) + label(x + 32, y + 4.5, eq, '#9a3412', BOLD)).join('')
    + [582, 640, 698, 748].map((x, i) => dot('hot', sx(x), 236, 5) + go(sx(x), 228, sx(x), i || narrow ? 211 : 222, WARM, 1.6)).join('')
    + [[626, 226], [653, 224], [684, 227], [712, 223], [735, 226], [762, 224]].map(([x, y]) => dot('nit', sx(x), y, 4)).join('')
    + label(px(660, 200), px(338, 197), en ? 'Metal residue &lt; 1E10 atoms/cm²' : '金屬離子殘留 &lt; 1E10 atoms/cm²', '#9a3412', MID);

  return card(0, 20, '#3b82f6', '#075985', en ? '1. SC-1 (RCA-1 clean)' : '1. SC-1 (RCA-1 清洗)', 'NH₄OH : H₂O₂ : H₂O @ 70°C', sc1)
    + card(1, 280, '#0f766e', '#0f766e', en ? '2. DHF (dilute HF dip)' : '2. DHF 稀氫氟酸浸泡', 'HF : H₂O (1:50 ~ 1:100)', dhfArt + dhf)
    + card(2, 540, '#b45309', '#9a3412', en ? '3. SC-2 (RCA-2 clean)' : '3. SC-2 (RCA-2 清洗)', 'HCl : H₂O₂ : H₂O @ 70°C', sc2);
}

// 兆聲波：左邊是邊界層剖面，右邊把微粒的接觸點放大。v 是滑桿算出來的值。
// 傳回 live（跟著滑桿變、手機上要與滑桿同時看到）與 notes（算式）
function megasonicView(en, v, narrow) {
  const px = (wide, phone) => (narrow ? phone : wide);
  const PT = px(144, 102), PB = px(410, 302), SURF = px(366, 266), UM = px(72, 60); // 兩格的上下緣、矽表面、每 µm 的單位數
  const FORCE = px(80, 64); // 附著力箭頭長度；拖曳力用同一比例
  const blH = v.deltaAcUm * UM; // 邊界層照比例畫（寬版 2.00 MHz 約 27 單位，0.05 MHz 約 172 單位）
  const pTrue = (v.particleSize / 2000) * UM; // 微粒半徑，同一比例尺
  const pR = px(1, 0.7) * (13 + (v.particleSize - 15) * 0.18); // 放大圖裡的微粒半徑
  const drag = FORCE * v.removalRatio;
  const flow = px(118, 58) * Math.sqrt(v.acousticFreq); // 主流流速與邊界層厚度成反比（megasonicForces 的算式）
  const { isDetached, isSafeMegasonic } = v;
  const ratioText = `${en ? 'Drag / adhesion:' : '拖曳力／附著力：'} ${v.removalRatio.toFixed(2)}x`;
  // 左格的左右緣、流速軸、尺寸線、放大圈；右格的左右緣、接觸點、氧化層厚、脫附後的位置
  const A0 = px(30, 4), A1 = px(450, 196), axis = px(52, 14), dim = px(238, 106), spot = px(338, 158);
  const B0 = px(474, 202), B1 = px(770, 396), X = px(542, 240), CON = px(296, 214), OX = px(20, 16);
  const LX = px(590, 308), liftY = px(252 - pR * 1.6, 186 - pR * 1.1); // 脫附後的高度，大小微粒都在格內
  const WET = '#cfeefa'; // 兩格的空處都是同一槽液體，邊界層只是貼著表面、流得慢的那一層，用深一階的水色

  const live = `
          <!-- 換能器：外殼加一排壓電片 -->
          ${narrow ? box(['#f1f5f9', '#475569'], 4, 4, 392, 24, 5, 1.4) : box(['#f1f5f9', '#475569'], 30, 10, 740, 34, 5, 1.4)}
          ${narrow ? Array.from({ length: 10 }, (_, i) => box('al', 8 + i * 38.8, 28, 34.8, 6)).join('') : Array.from({ length: 18 }, (_, i) => box('al', 42 + i * 40, 44, 36, 7)).join('')}
          ${label(px(400, 200), px(32, 20.5), `${en ? 'Megasonic piezoelectric transducer array (f =' : '兆聲波壓電換能器陣列 (Megasonic Transducer: f ='} ${v.acousticFreq.toFixed(2)} MHz)`, '#075985', `${MID} ${BOLD}`)}

          <!-- 縱波：疏密相間往下傳，頻率越高疏密越密 -->
          <g class="anim-acoustic">
            ${Array.from({ length: 21 }, (_, i) => {
              const dense = 0.5 + 0.5 * Math.cos(2 * Math.PI * (0.6 + v.acousticFreq * 1.7) * (i / 20));
              return `<rect x="${px(44, 8)}" y="${px(58 + i * 2, +(39 + i * 1.1).toFixed(1))}" width="${px(712, 384)}" height="${px(2, 1.1)}" fill="#0e7490" opacity="${(0.08 + dense * 0.62).toFixed(2)}"/>`;
            }).join('')}
          </g>
          ${label(px(400, 200), px(en ? 119 : 127, 81), en ? 'High-frequency longitudinal sound-pressure field\nAcoustic microstreaming drag: F_drag = ' + v.fDragNn.toFixed(2) + ' nN' : `高頻縱波聲壓場 · 聲微流剪切${px(' ', '\n')}(Acoustic Microstreaming Drag: F_drag = ${v.fDragNn.toFixed(2)} nN)`, '#075985', MID, 15)}

          <!-- 左：邊界層剖面。直向 1 µm = ${UM} 單位，邊界層厚度與微粒直徑同一比例尺 -->
          ${box([WET, '#94a3b8'], A0, PT, A1 - A0, PB - PT, 4, 1)}
          ${box(['#a5dff0', ''], A0 + 1, SURF - blH, A1 - A0 - 2, blH)}
          ${line(`M${A0 + 1} ${SURF - blH}H${A1 - 1}`, '#0e7490', 1.4, '6 3')}
          ${box('si', A0, SURF, A1 - A0, PB - SURF)}
          ${label(px(240, en ? 95 : 84), px(SURF + 27, en ? 291 : 281), en ? 'Wafer surface · Si substrate' : `晶圓矽表面 (Wafer${px(' ', '\n')}Surface · Si Substrate)`, '#334155', `${MID} ${BOLD}`, 15)}

          <!-- 流速：貼著表面是零，離開表面越快，到邊界層頂端才接近主流 -->
          ${line(`M${axis} ${PT + px(14, 8)}V${SURF}`, SLATE, 1.2)}
          ${[...[0.25, 0.5, 0.75].filter(k => blH * 0.25 > 9 || k === 0.5).map(k => k * blH), blH, ...[1, 2, 3, 4, 5, 6, 7].map(i => blH + i * px(24, 21))].filter(h => SURF - h > PT + px(16, 9)).map(h => {
            const len = flow * Math.min(1, Math.sin((Math.PI / 2) * Math.min(1, h / blH)));
            return go(axis, SURF - h, axis + len, SURF - h, BLUE, 1.6);
          }).join('')}
          ${line(`M${axis} ${SURF}` + Array.from({ length: 12 }, (_, i) => `L${(axis + flow * Math.sin((Math.PI / 2) * (i + 1) / 12)).toFixed(1)} ${(SURF - blH * (i + 1) / 12).toFixed(1)}`).join('') + `V${PT + px(16, 9)}`, BLUE, 1.2, '3 3')}

          <!-- 邊界層厚度尺寸線 -->
          ${line(`M${dim} ${SURF - blH}V${SURF}M${dim - 5} ${SURF - blH}h10M${dim - 5} ${SURF}h10`, '#0e7490', 1.5)}
          ${label(dim + px(10, 7), SURF - blH / 2 + 4.5, 'δ_ac', '#075985', BOLD)}

          <!-- 微粒照同一比例畫，外圈是放大範圍 -->
          ${isDetached ? go(spot + 7, SURF - 12, spot + px(34, 28), SURF - px(22, 20), TEAL, 1.6) : ''}
          ${dot(isDetached ? [TEAL, ''] : [WARM, ''], isDetached ? spot - 4 : spot + 2, SURF - pTrue - (isDetached ? 7 : 0), Math.max(1.2, pTrue).toFixed(1))}
          <circle cx="${spot}" cy="${SURF - 9}" r="14" fill="none" stroke="${SLATE}" stroke-width="1.4"/>
          ${line(`M${spot + 3} ${SURF - 23}L${B0} ${PT}M${spot + 11} ${SURF}L${B0} ${PB}`, SLATE, 1, '4 3')}
          ${narrow ? '' : formulas()}

          <!-- 右：接觸點放大。兩支力箭頭同一比例，附著力固定 ${FORCE} 單位，拖曳力照比值畫 -->
          ${box([WET, SLATE], B0, PT, B1 - B0, PB - PT, 4, 1.4)}
          ${box('si', B0, CON + OX, B1 - B0, PB - CON - OX)}
          ${isDetached ? `
            ${shape('ox', `M${B0} ${CON + 10}H${X - 20}C${X - 12} ${CON + 9} ${X - 9} ${CON + 5} ${X - 11} ${CON}H${X + 11}C${X + 9} ${CON + 5} ${X + 12} ${CON + 9} ${X + 20} ${CON + 10}H${B1}V${CON + OX}H${B0}Z`)}
            ${line(`M${B0} ${CON}H${X - 18}M${X + 18} ${CON}H${B1}`, '#3b82f6', 1.2, '4 3')}
            <circle cx="${X}" cy="${CON - pR}" r="${pR}" fill="none" stroke="${SLATE}" stroke-width="1.2" stroke-dasharray="4 3"/>
            ${px([488, 506, 580, 600, 620, 640, 660, 680, 700, 720, 740, 758], [211, 275, 294, 313, 332, 351, 370, 388]).map(x => minus(x, CON + 5)).join('')}
            ${go(X, CON, X, CON + FORCE, WARM, 2.6)}
            ${label(X + 12, CON + FORCE - 4, `F_vdw = ${v.fVdwNn.toFixed(2)} nN`, '#9a3412', BOLD)}
            <g transform="translate(${LX}, ${liftY})" class="anim-particle-lift">
              ${dot(['#99f6e4', '#0f766e'], 0, 0, pR, 1.6)}
              ${go(pR * 0.87, -pR * 0.5, pR * 0.87 + drag * 0.87, -pR * 0.5 - drag * 0.5, TEAL, 2.6)}
              ${[-0.6, 0, 0.6].map(k => minus((k * pR * 0.9).toFixed(1) * 1, +(pR * (k ? 0.62 : 0.8)).toFixed(1))).join('')}
              ${go(0, pR + 20, 0, pR + 5, VIOLET, 1.8)}
              ${label(-pR - 6, -pR * 0.5, `${v.particleSize}nm`, '#0f172a', `text-anchor="end" ${BOLD}`)}
              ${label(px(pR + 8, 390 - LX), px(7, -pR * 0.5 - drag * 0.5 - 7), `F_drag = ${v.fDragNn.toFixed(2)} nN ↗`, '#115e59', px(BOLD, `${END} ${BOLD}`))}
            </g>
          ` : `
            ${box('ox', B0, CON, B1 - B0, OX)}
            ${dot(['#fdba74', '#c2410c'], X, CON - pR, pR, 1.6)}
            ${go(X, CON, X, CON + FORCE, WARM, 2.6)}
            ${go(X + pR, CON - pR, X + pR + drag, CON - pR, BLUE, 2.6)}
            ${label(X + 10, CON - pR * 2 - 8, `${v.particleSize}nm`, '#0f172a', `text-anchor="end" ${BOLD}`)}
            ${label(X + 12, CON + FORCE - px(4, 18), `F_vdw = ${v.fVdwNn.toFixed(2)} nN${px(' ', '\n')}${en ? '(strong adhesion)' : '(強吸附)'}`, '#9a3412', BOLD)}
            ${label(X + 10 + pR, CON - pR - px(12, 27), `F_drag = ${v.fDragNn.toFixed(2)} nN${px(' ', '\n')}${en ? '(trapped)' : '(受困)'}`, '#075985', '', 15)}
          `}
          ${isDetached
            ? label(px(400, 200), px(453, 319), `${en ? 'SC-1 loosens the contact; streaming carries the particle away' : 'SC-1 鬆開接觸面，聲流把微粒帶走'}\n(${ratioText} · ${en ? 'SC-1 supplies the rest' : '其餘靠 SC-1'})`, '#0f766e', `${MID} ${BOLD}`, px(18, 17))
            : label(px(400, 200), px(453, 319), `${isSafeMegasonic ? (en ? 'Streaming alone cannot remove the particle' : '單靠聲流帶不走微粒') : (en ? 'Particle is trapped in the stagnant layer' : '微粒深陷死區停滯層無法沖刷')}\n(${ratioText} < 1)`, '#9a3412', `${MID} ${BOLD}`, px(18, 17))}`;
  // 物理式
  function formulas() {
    return box(['#ffffff', '#3b82f6'], px(236, 4), px(150, 390), px(206, 392), px(38, 26), 4, 1)
      + label(px(339, 86), px(166, 407), 'δ_ac = √(ν / πf)', '#075985', `${MID} ${BOLD}`)
      + label(px(339, 270), px(182, 407), 'F_vdw = (A_H · d_p) / (12 z_0²)', '#334155', MID);
  }
  const notes = label(px(30, 200), px(430, 362), `${en ? 'Acoustic boundary-layer thickness:' : '聲學邊界層厚度:'}${px(' ', '\n')}δ_ac = √(ν / πf) = ${v.deltaAcUm.toFixed(3)} µm ${v.acousticFreq >= 0.8 ? (en ? '(compressed >75%)' : '(壓縮 >75%)') : (en ? '(layer too thick)' : '(邊界層過厚)')}`, '#075985', narrow ? `${MID} ${BOLD}` : BOLD, 17)
    + (narrow ? formulas() : '');
  return { live, notes };
}

// 馬蘭戈尼：左邊槽體側視，右邊把晶圓右面的彎月面放大。narrow：槽體在上（水深畫淺），放大圖在下
function marangoniView(en, narrow) {
  const px = (wide, phone) => (narrow ? phone : wide), D = px(0, -32); // D：槽底往上收
  const tank = `
          <!-- 槽體與晶圓側視。晶圓只看得到側邊，兩面的水面都沿晶圓往上爬成薄膜 -->
          ${shape('steel', `M${px(36, 40)} 206H48V${388 + D}H424V206H${px(436, 432)}V${400 + D}H${px(36, 40)}Z`)}
          ${shape(['#cfeefa', ''], `M48 ${388 + D}V236C140 236 206 232 220 190C224 178 226 164 227 150H245C246 164 248 178 252 190C266 232 332 236 424 236V${388 + D}Z`)}
          ${line('M48 236C140 236 206 232 220 190C224 178 226 164 227 150M424 236C332 236 266 232 252 190C248 178 246 164 245 150', '#0e7490', 1.8)}
          ${box('si', 227, 70, 18, 268 + D, 2)}

          <!-- IPA 供氣：總管、兩側立管與朝向彎月面的噴嘴 -->
          ${box(['#fef3c7', '#b45309'], px(30, 40), 12, px(412, 392), 30, 4, 1.4)}
          ${label(236, 32, en ? 'Inject IPA (isopropanol vapor) + N₂ carrier gas' : 'IPA (異丙醇蒸氣) + N₂ 載氣噴入', '#9a3412', `${MID} ${BOLD}`)}
          ${shape(['#fef3c7', '#b45309'], 'M68 42V146L92 158L98 146L82 138V42Z')}
          ${shape(['#fef3c7', '#b45309'], 'M404 42V146L380 158L374 146L390 138V42Z')}
          ${[[108, 154], [126, 146], [130, 162], [150, 152], [156, 168], [174, 156], [186, 170], [194, 152], [204, 164], [211, 176], [215, 156]].map(([x, y]) => ipa(x, y) + ipa(472 - x, y)).join('')}

          ${go(236, 68, 236, 50, TEAL, 2.4)}
          ${line('M212 104H226', SLATE, 1.2)}
          ${label(208, 108, en ? '100% clean and dry' : '100% 潔淨乾爽', '#0f766e', 'text-anchor="end"')}
          ${label(254, 64, en ? 'Wafer rises slowly ↑\n(1-2 mm/s)' : '晶圓緩慢向上提拉 ↑\n(1-2 mm/s)', '#0f172a', BOLD)}

          <!-- 水膜往下回流 -->
          <g class="anim-liquid-flow">
            ${go(222, 196, 214, 222, TEAL, 2)}
            ${go(250, 196, 258, 222, TEAL, 2)}
          </g>
          ${line('M196 256C176 268 150 272 122 270M276 256C296 268 322 272 350 270', TEAL, 1.6)}
          ${go(130, 270.5, 112, 268.5, TEAL, 1.6)}${go(342, 270.5, 360, 268.5, TEAL, 1.6)}
          ${label(236, 360 + D, en ? 'Ultrapure water (UPW) bath:\nsurface tension γ_high ≈ 72 mN/m' : '超純水槽 (Ultrapure Water UPW Bath:\n表面張力 γ_high ≈ 72 mN/m)', '#075985', `${MID} ${BOLD}`)}

          <!-- 放大範圍 -->
          ${box(['', SLATE], 240, 142, 40, 100, 4, 1.4)}
          ${line(px('M280 146L466 14M280 238L466 404', 'M280 242L432 378'), SLATE, 1, '4 3')}`;
  // 窄版的放大圖加寬到 392，上下裁到有內容的地方
  const XR = px(788, 858), Z0 = px(12, 30), Z1 = px(406, 374);
  const zoom = `
          <!-- 晶圓右面的彎月面放大 -->
          ${box(['#ffffff', SLATE], 466, Z0, XR - 466, Z1 - Z0, 4, 1.4)}
          ${shape(['#cfeefa', ''], `M506 96C511 176 520 222 552 252C600 292 680 298 787 298${narrow ? 'H857' : ''}V${Z1 - 1}H506Z`)}
          ${line(`M506 96C511 176 520 222 552 252C600 292 680 298 787 298${narrow ? 'H857' : ''}`, '#0e7490', 2.4)}
          ${box(['#c7d2dc', ''], 467, Z0 + 1, 39, Z1 - Z0 - 2)}
          ${line(`M506 ${Z0 + 1}V${Z1 - 1}`, '#475569', 1.4)}

          <!-- IPA 在膜的頂端最濃，越往槽內越稀 -->
          ${[[516, 44], [528, 58], [515, 66], [540, 74], [524, 82], [517, 108], [530, 114], [545, 122], [519, 126], [531, 136], [521, 148], [545, 150], [533, 160], [525, 174], [562, 172], [543, 182]].map(([x, y]) => ipa(x, y, 3.4)).join('')}
          ${[[509, 116], [510, 132], [511, 148], [511, 164], [513, 180]].map(([x, y]) => dot([AMBER, ''], x, y, 2)).join('')}

          <!-- 同一段水面兩端的拉力，箭長照 22 與 72 的比例畫 -->
          ${line('M512 96H554', '#9a3412', 1.2)}${line('M539 227L590 170', TEAL, 1.2)}
          ${go(533, 233, 521.4, 209.7, AMBER, 3.2)}
          ${go(533, 233, 598, 289.4, BLUE, 3.2)}
          ${dot(['#ffffff', SLATE], 533, 233, 4.5, 1.6)}

          ${label(560, 92, en ? 'Top: low surface tension\n(γ_low ≈ 22 mN/m)' : '頂部低表面張力\n(γ_low ≈ 22 mN/m)', '#9a3412', BOLD)}
          ${label(594, 164, en ? '⇓ Marangoni force\n(surface-tension gradient)' : '⇓ Marangoni\n表面張力梯度拉回力', '#0f766e', BOLD)}
          ${label(614, 246, en ? 'Bath: high surface tension\n(γ_high ≈ 72 mN/m)' : '槽內高表面張力\n(γ_high ≈ 72 mN/m)', '#075985', BOLD)}
          ${label(px(540, 606), px(en ? 348 : 356, 340), en ? px('Water film returns down\nto the bath; no droplets\nremain to evaporate', 'Water film returns down to the bath;\nno droplets remain to evaporate') : '水膜自發被向下吸回水槽，\n無水滴殘留蒸發', '#334155')}
          <g class="anim-liquid-flow">
            ${line('M514 248C520 274 536 296 566 314', TEAL, 2.4)}${go(556, 309, 586, 322, TEAL, 2.4)}
          </g>`;
  return at(px(0, -36), 0, tank) + at(px(0, -462), px(0, 378 - 30), zoom);
}

export function renderWetCleanObject(container, lang = 'zh') {
  const t = TEXTS[lang] || TEXTS.zh;
  let activeTab = 'rca'; // 'rca' | 'megasonic' | 'marangoni'
  let acousticFreq = 1.0; // MHz (0.05 ~ 2.00 MHz)
  let particleSize = 30; // nm (15 ~ 150 nm)
  let chemAssist = true; // SC-1 化學輔助：微蝕刻鬆開接觸面，同號電荷排斥推離表面

  function update() {
    let viewportHtml = '';
    let dashboardHtml = '';
    let footerNote = '';
    let controlsHtml = '';

    // 與本章速算器共用算式（教學估算，功率取 1.5 W/cm²）
    const deltaAcUm = acousticBoundaryLayer(acousticFreq) * 1e6; // 聲學邊界層厚度 (µm)
    const { drag: fDragNn, vdw: fVdwNn, ratio: removalRatio } = megasonicForces({ dp: particleSize, freq: acousticFreq, power: 1.5 });

    // 空化破壞模式判定
    const isUltrasound = acousticFreq < 0.40;
    const isSafeMegasonic = acousticFreq >= 0.80;
    let cavStatus = '';
    let cavColor = '';
    if (isUltrasound) {
      cavStatus = lang === 'en' ? '⚠️ Destructive Transient Cavitation (>500 MPa Shock)' : '⚠️ 瞬態劇烈空化 (>500 MPa 崩塌衝擊，毀損 GAA 結構)';
      cavColor = '#ef4444';
    } else if (isSafeMegasonic) {
      cavStatus = lang === 'en' ? 'Controlled microstreaming (teaching-model regime)' : '受控聲微流（教學模型區間）';
      cavColor = '#10b981';
    } else {
      cavStatus = lang === 'en' ? '⚡ Acoustic Transition Mode (Mild Oscillatory Stress)' : '⚡ 聲學過渡震盪模式 (微空化剪切震盪)';
      cavColor = '#f59e0b';
    }

    if (activeTab === 'megasonic') {
      controlsHtml = `
        <div class="ch09-acoustic-controls">
          <div>
            <div style="display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 4px;">
              <span style="color: #94a3b8; font-weight: 600;">${t.ch09_freq_slider}</span>
              <span style="color: #38bdf8; font-weight: 750; font-variant-numeric: tabular-nums;">${acousticFreq.toFixed(2)} MHz</span>
            </div>
            <input type="range" id="ch09FreqSlider" min="0.05" max="2.00" step="0.05" value="${acousticFreq}" style="width: 100%; accent-color: #0ea5e9; cursor: pointer;">
            <div class="ch09-control-ticks" style="display: flex; justify-content: space-between; font-size: 11px; color: #64748b; margin-top: 2px;">
              <span>${lang === 'en' ? "50 kHz (ultrasonic)" : "50 kHz (超音波)"}</span>
              <span>${lang === 'en' ? "1.0 MHz (standard megasonic)" : "1.0 MHz (兆聲波標準)"}</span>
              <span>${lang === 'en' ? "2.0 MHz (ultrahigh frequency)" : "2.0 MHz (超高頻)"}</span>
            </div>
          </div>
          <div>
            <div style="display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 4px;">
              <span style="color: #94a3b8; font-weight: 600;">${t.ch09_size_slider}</span>
              <span style="color: #f59e0b; font-weight: 750; font-variant-numeric: tabular-nums;">${particleSize} nm</span>
            </div>
            <input type="range" id="ch09SizeSlider" min="15" max="150" step="5" value="${particleSize}" style="width: 100%; accent-color: #f59e0b; cursor: pointer;">
            <div class="ch09-control-ticks" style="display: flex; justify-content: space-between; font-size: 11px; color: #64748b; margin-top: 2px;">
              <span>${lang === 'en' ? "15 nm (advanced-node particles)" : "15 nm (先進節點微粒)"}</span>
              <span>60 nm</span>
              <span>${lang === 'en' ? "150 nm (submicron contaminants)" : "150 nm (次微米雜質)"}</span>
            </div>
          </div>
          <div class="eng-obj-tab-group" role="group" aria-label="${lang === 'en' ? 'SC-1 chemical assistance' : 'SC-1 化學輔助'}">
            <button type="button" class="eng-obj-tab ${chemAssist ? 'is-active' : ''}" data-chem="on" aria-pressed="${chemAssist}">${lang === 'en' ? 'Streaming + SC-1 chemistry' : '聲流＋SC-1 化學輔助'}</button>
            <button type="button" class="eng-obj-tab ${chemAssist ? '' : 'is-active'}" data-chem="off" aria-pressed="${!chemAssist}">${lang === 'en' ? 'Streaming only' : '只有聲流'}</button>
          </div>
        </div>
      `;
    }

    if (activeTab === 'rca') {
      viewportHtml = `
        <svg viewBox="0 0 800 384" data-phone="0 0 400 738" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${lang === 'en' ? 'RCA Cleans Chemistry Mechanism' : 'RCA 濕式清洗化學機制'}">
          ${twice(narrow => rcaPanels(lang === 'en', narrow))}
        </svg>
      `;

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch09_metric_pre}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">&gt; 99.8%</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "SC-1: like negative charges repel particles from the surface" : "SC-1 表面同極性負電排斥脫附"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch09_metric_metal}</div>
          <div class="eng-obj-metric-value">&lt; 1×10¹⁰ atoms/cm²</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "SC-2: hydrochloric acid complexes Fe/Cu heavy-metal ions" : "SC-2 鹽酸螯合鐵/銅重金屬離子"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Zeta potential (ζ-potential)" : "Zeta 電位 (ζ-potential)"}</div>
          <div class="eng-obj-metric-value">-40 ~ -50 mV</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Strong Coulomb repulsion prevents particle reattachment" : "強烈庫侖排斥杜絕顆粒二次吸附"}</div>
        </div>
      `;

      footerNote = lang === 'en' ? 'SC-1 (NH₄OH/H₂O₂/H₂O @ 70°C) micro-etches the silicon surface oxide and gives particles and wafer surfaces a strong negative zeta potential. Electrostatic repulsion prevents particle reattachment. DHF removes the chemical oxide. SC-2 (HCl/H₂O₂/H₂O @ 70°C) converts heavy-metal ions such as Fe and Cu into soluble chloride complexes to dissolve metal contamination.' : t.ch09_rca_desc;
    } else if (activeTab === 'megasonic') {
      // 拖曳力在滑桿範圍內都小於附著力；兆聲波頻段再加上 SC-1 才脫附（教學條件，不是量測門檻）
      const isDetached = chemAssist && isSafeMegasonic;
      const view = narrow => megasonicView(lang === 'en', { acousticFreq, particleSize, deltaAcUm, fDragNn, fVdwNn, removalRatio, isSafeMegasonic, isDetached }, narrow);
      const wide = view(false), phone = view(true);

      viewportHtml = `
        <svg viewBox="0 0 800 480" data-phone="0 2 400 340; =; 0 346 400 74" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${lang === 'en' ? 'Megasonic Acoustic Boundary Layer and Particle Stripping Physics' : '兆聲波聲學邊界層與微粒剝離物理'}">
          <g class="wide-only">${wide.live}${wide.notes}</g>
          <g class="phone-only" data-piece="0">${phone.live}</g><g class="phone-only" data-piece="1">${phone.notes}</g>
        </svg>
      `;

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch09_delta_label}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">${deltaAcUm.toFixed(3)} µm</div>
          <div class="eng-obj-metric-note">δ_ac = √(ν / πf)${lang === 'en' ? " · Compression " : " · 壓縮率 "}${(Math.max(0, (1 - deltaAcUm / 2.39) * 100)).toFixed(0)}%</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch09_ratio_label}</div>
          <div class="eng-obj-metric-value" style="color: ${isDetached ? 'var(--semi-teal)' : '#ef4444'};">
            ${removalRatio.toFixed(2)}x (${(removalRatio * 100).toFixed(1)}%)
          </div>
          <div class="eng-obj-metric-note">F_drag: ${fDragNn.toFixed(2)} nN / F_vdw: ${fVdwNn.toFixed(2)} nN · ${lang === 'en' ? 'Removal efficiency (PRE) must be measured; this model does not calculate it.' : '清除率（PRE）須實測，本模型不計算。'}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Nanostructure cavitation state" : "奈米結構空化狀態"}</div>
          <div class="eng-obj-metric-value ch09-cavitation-status" data-status="${isUltrasound ? 'destructive' : isSafeMegasonic ? 'controlled' : 'transition'}" style="color: ${cavColor}; font-size: 13.5px; font-weight: 750;">${cavStatus}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? (isSafeMegasonic ? 'Frequency selects the teaching-model regime; removal efficiency must be measured.' : 'Low-frequency cavitation collapse pressure damages fins') : (isSafeMegasonic ? '頻率用於選擇教學模型區間；清除率須實測。' : '低頻空化崩塌壓強破壞鰭片')}</div>
        </div>
      `;

      footerNote = t.ch09_megasonic_desc;
    } else if (activeTab === 'marangoni') {
      viewportHtml = `
        <svg viewBox="0 0 800 420" data-phone="0 8 400 718" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${lang === 'en' ? 'Marangoni Surface Tension Gradient Drying' : '馬蘭戈尼表面張力梯度乾燥'}">
          ${twice(narrow => marangoniView(lang === 'en', narrow))}
        </svg>
      `;

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch09_metric_watermark}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-teal);">${lang === 'en' ? "0 Defects (zero watermarks)" : "0 缺陷（零水痕）"}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Prevents silica residue left by evaporating droplets" : "杜絕水滴蒸發析出二氧化矽殘斑"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Surface tension difference (Δγ)" : "表面張力梯度差 (Δγ)"}</div>
          <div class="eng-obj-metric-value">~ 50 mN/m</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Strong capillary force pulls the liquid film downward" : "強大毛細收縮力牽引液膜下洩"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Wafer withdrawal speed" : "晶圓提拉速率"}</div>
          <div class="eng-obj-metric-value">1.0 ~ 2.0 mm/s</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Slow, constant-speed withdrawal forms a continuous, uniform meniscus" : "慢速等速脫附形成連續均勻彎月面"}</div>
        </div>
      `;

      footerNote = t.ch09_marangoni_desc;
    }

    renderEngineeringCard(container, `
      <section class="eng-obj-card" aria-labelledby="engObjCh09Title">
        <header class="eng-obj-header">
          <div class="eng-obj-badge-row">
            <span class="eng-obj-badge">${t.badge_prefix} · CH 09</span>
            <span class="eng-obj-status">${t.live_sim}</span>
          </div>
          <h2 class="eng-obj-title" id="engObjCh09Title">${t.ch09_title}</h2>
          <p class="eng-obj-subtitle">${t.ch09_sub}</p>
        </header>

        <div class="eng-obj-controls">
          <div class="eng-obj-tab-group" role="group" aria-label="${lang === 'en' ? 'Engineering views' : '工程圖視圖'}">
            <button type="button" class="eng-obj-tab ${activeTab === 'rca' ? 'is-active' : ''}" data-tab="rca" aria-pressed="${activeTab === 'rca'}">${t.ch09_tab_rca}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'megasonic' ? 'is-active' : ''}" data-tab="megasonic" aria-pressed="${activeTab === 'megasonic'}">${t.ch09_tab_megasonic}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'marangoni' ? 'is-active' : ''}" data-tab="marangoni" aria-pressed="${activeTab === 'marangoni'}">${t.ch09_tab_marangoni}</button>
          </div>
          ${controlsHtml}
        </div>

        <div class="eng-obj-viewport">
          ${viewportHtml}
        </div>

        <div class="eng-obj-dashboard">
          ${dashboardHtml}
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Wet/Dry Clean & SCCO₂ Clauses' : '濕／乾式清洗與超臨界乾燥條例'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: var(--semi-teal);">${lang === 'en' ? 'RCA · DIO₃ · Siconi · SCCO₂ Dry' : 'RCA · DIO₃ · Siconi · SCCO₂ 乾燥'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'RCA + 1MHz megasonic, Siconi vapor clean, Marangoni & Supercritical CO₂ dry' : 'RCA 四步 + 1MHz 兆聲波、Siconi 氣相除氧化層、Marangoni 與超臨界 CO₂ 零張力乾燥'}</div>
          </div>
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'DLVO, Megasonic & Laplace Law' : 'DLVO 排斥與零毛細張力律（物理定律）'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #0284c7;">${lang === 'en' ? 'δ_ac = √(2ν/ω) · F_cap ∝ γ·(H/S)² = 0' : 'δ_ac = √(2ν/ω) · F_cap ∝ γ·(H/S)² = 0'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'SC-1 Zeta repulsion, sub-µm acoustic layer & γ=0 SCCO₂ drying' : 'SC-1 Zeta 電位排斥、兆聲波次微米邊界層與 SCCO₂ 零毛細力乾燥'}</div>
          </div>
                  <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Failure Diagnostics & OCAP' : '現場異常診斷與防呆（異常與 OCAP）'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #d97706;">${lang === 'en' ? 'Fin Stiction · Watermark · Galvanic Pit' : '鰭片沾黏 · 水痕殘斑 · 電偶腐蝕孔'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'Prevents capillary fin collapse via scCO₂, silica watermarks & galvanic pitting' : '以超臨界 scCO₂ 消除毛細倒塌、除氧氮封防矽酸水痕與緩蝕劑防電偶掏空'}</div>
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

    const freqSlider = container.querySelector('#ch09FreqSlider');
    if (freqSlider) {
      bindEngineeringEvent(freqSlider, 'input', (e) => {
        acousticFreq = parseFloat(e.target.value);
        update();
      });
    }

    const sizeSlider = container.querySelector('#ch09SizeSlider');
    if (sizeSlider) {
      bindEngineeringEvent(sizeSlider, 'input', (e) => {
        particleSize = parseInt(e.target.value, 10);
        update();
      });
    }

    container.querySelectorAll('[data-chem]').forEach(btn => {
      bindEngineeringEvent(btn, 'click', () => {
        chemAssist = btn.getAttribute('data-chem') === 'on';
        update();
      });
    });
  }

  update();
}

/**
 * ══════════════════════════════════════════════════════════════════════════════
 * 11. Ch 11 CMOS 完整整合剖面與步進模型 (Full CMOS Integrated Stepper Model)
 * ══════════════════════════════════════════════════════════════════════════════
 */
export { renderWetCleanObject as render };
