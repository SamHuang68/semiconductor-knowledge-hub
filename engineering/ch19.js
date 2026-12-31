import { renderEngineeringCard, bindEngineeringEvent, registerEngineeringCleanup, disposeEngineeringObject } from '../engineering-object-controls.js';
import { svgTextLines, TEXTS } from './shared.js';
import { bad, balls, box, go, good, line, rng, shape, SLATE } from '../pictorials/scenes.js';

// 4.5.0：三張圖改畫實物，每個滑桿位置都重算；材料色直接用 scenes.js 的 MAT，不經深色轉換
const OUT = '#9a3412', SENSE = '#075985', OK = '#0f766e';
const n1 = v => +v.toFixed(1);
const label = (x, y, text, fill = '#0f172a', weight = 700, anchor = 'middle') => `<text x="${n1(x)}" y="${n1(y)}" text-anchor="${anchor}" fill="${fill}" font-size="13" font-weight="${weight}">${text.includes('\n') ? svgTextLines(text, n1(x), n1(y), 17) : text}</text>`;
// 流動的虛線：沿路徑方向前進，減少動態時停住
const flow = (d, color, sw) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${n1(sw)}" stroke-dasharray="6 6" class="anim-data-flow"/>`;

function watDrawing({ en, forceCurrent, leadResistance, rDUT, r2Wire, r4Wire, err2Wire, vSense }) {
  // 左：俯視切割道。四組測試鍵各畫自己的結構；力／感測配色只用在 Kelvin 鍵
  const pads = [26, 74, 122, 170];
  const wire = (d, color = '#6b7280', sw = 3) => line(d, color, sw);
  const mos = type => {
    const well = type === 'dopP' ? `<rect x="50" y="37" width="130" height="44" fill="none" stroke="#475569" stroke-dasharray="4 3"/>` : '';
    return well + box(type, 62, 46, 74, 28) + wire('M26 32V60H70M74 32V38H99V46M122 32V60M170 32V60H160') + box('poly', 94, 40, 10, 40) + box(type === 'dopN' ? 'dopP' : 'dopN', 150, 53, 18, 14)
      + [70, 122, 159].map(x => box('w', x - 3, 57, 6, 6, 0, 0.8)).join('') + box('w', 96, 41, 6, 5, 0, 0.8);
  };
  // 十字橋：上層金屬從左、上兩側進來，下層金屬從右、下兩側離開，只在中間的導通孔相接
  const kelvin = line('M122 32V56H98', SENSE, 3) + line('M170 32V74H98V56', '#c2410c', 6) + line('M26 32V56H98', '#c2410c', 6) + line('M74 32V42H98V56', SENSE, 3) + box('w', 90, 48, 16, 16, 0, 1.6);
  const comb = line('M74 32V42H64M74 42H136M64 42V59M88 42V59M112 42V59M136 42V59', '#475569', 2.4) + line('M170 32V68H76M76 68V51M100 68V51M124 68V51', '#475569', 2.4)
    + line('M26 32V56H58V63.5H70V46.5H82V63.5H94V46.5H106V63.5H118V46.5H130V63.5H142V37H122V32', '#c2410c', 2.4);
  const keys = [
    { name: 'NMOS Ion/Ioff', art: mos('dopN') }, { name: 'PMOS Ion/Ioff', art: mos('dopP') },
    { name: en ? 'Kelvin Contact Rc' : 'Kelvin 接觸電阻（Rc）', art: kelvin, active: true },
    { name: en ? 'Comb-Serpentine' : '梳狀蛇形測試鍵\n（Comb-Serpentine）', art: comb }
  ];
  const die = x => box('die', x, 34, 52, 417) + `<rect x="${x === 12 ? 12 : x + 4}" y="38" width="48" height="409" fill="none" stroke="#0f766e" stroke-width="0.8"/>`
    + Array.from({ length: 13 }, (_, i) => box('al', x === 12 ? 40 : x + 14, 84 + i * 28, 10, 16, 0, 0.8)).join('');
  // 右：同一顆 Kelvin 鍵的剖面。電流走外側兩針，中間兩針只取電位
  const loop = 'M433 72V230H578V292H723V72', heavy = 1.8 + forceCurrent * 0.07;
  const needle = (x, w, color) => `<path d="M${x - w} 166H${x + w}V186L${x + 1.6} 206H${x - 1.6}L${x - w} 186Z" fill="#e2e8f0" stroke="${color}" stroke-width="1.6" stroke-linejoin="round"/>`;
  // 兩條長條同一比例：滑桿上限（R_lead 20 Ω）時剛好畫滿
  const px = 372 / (rDUT + 40), lead = leadResistance * px, dut = rDUT * px;
  const bar = (y, parts) => { let x = 392; return parts.map(([m, w]) => { const r = box(m, x, y, w, 20, 0, 1); x += w; return r; }).join(''); };

  return `
        <svg viewBox="0 0 800 465" xmlns="http://www.w3.org/2000/svg" data-phone="378 12 400 441; =; 8 8 340 446" role="img" aria-label="${en ? 'WAT Scribe-line PCM Test Pattern and Kelvin 4-Wire Sensing Principle' : 'WAT 劃線道 PCM 測試鍵與 Kelvin 四線量測原理'}">
          <!-- 左側：兩顆晶粒之間的切割道與四組 PCM 測試鍵（俯視） -->
          ${label(178, 24, en ? 'Scribe-line PCM test keys (Process Control Monitor)' : '劃線道 PCM 測試鍵', SENSE, 750)}
          ${die(12)}${die(292)}
          ${label(38, 62, en ? 'Die A' : '晶粒 A', '#115e59')}${label(318, 62, en ? 'Die B' : '晶粒 B', '#115e59')}
          <rect x="68" y="34" width="220" height="417" fill="#e8edf2" stroke="#475569" stroke-width="1.2"/>
          ${label(178, 52, en ? 'Scribe 80µm' : '切割道 80µm', '#334155')}
          ${go(128, 48, 70, 48, SLATE, 1.4)}${go(228, 48, 286, 48, SLATE, 1.4)}
          ${keys.map((key, i) => `
          <g transform="translate(80, ${60 + i * 97})">
            <rect width="196" height="93" rx="3" fill="${key.active ? '#fff7ed' : '#ffffff'}" stroke="${key.active ? '#c2410c' : '#94a3b8'}" stroke-width="${key.active ? 2 : 1}"/>
            <g transform="translate(0 -7)">${key.art}</g>
            ${pads.map((x, p) => box(key.active ? (p % 3 ? ['#bfdbfe', SENSE] : 'cu') : 'al', x - 10, 5, 20, 20, 2, 1.4)).join('')}
            <text x="98" y="${key.name.includes('\n') ? 77 : 88}" text-anchor="middle" fill="${key.active ? OUT : '#334155'}" font-size="13" font-weight="700">${svgTextLines(key.name, 98, key.name.includes('\n') ? 77 : 88, 13)}</text>
          </g>`).join('')}
          <!-- 把 Kelvin 鍵拉近看 -->
          <path d="M276 254L372 14M276 347L372 451" fill="none" stroke="#c2410c" stroke-width="1.2" stroke-dasharray="4 3"/>

          <!-- 右側：Kelvin 四線量測 -->
          <rect x="372" y="14" width="412" height="437" rx="4" fill="#ffffff" stroke="#c2410c" stroke-width="1.5"/>
          <rect class="phone-only" x="380" y="14" width="396" height="437" rx="4" fill="#ffffff" stroke="#c2410c" stroke-width="1.5"/>
          ${label(578, 33, en ? 'Kelvin contact resistance (4-Wire Sense)' : 'Kelvin 四線式接觸阻抗量測法', OUT, 750)}
          <rect x="392" y="42" width="372" height="30" rx="4" fill="#ffedd5" stroke="#c2410c" stroke-width="1.5"/>
          ${label(578, 62, `${en ? 'Constant-current source I_force =' : '定電流源 I_force ='} ${forceCurrent.toFixed(1)} mA`, OUT)}

          <!-- 剖面：上層金屬、導通孔、下層金屬串成一條；兩支感測針落在導通孔兩端 -->
          ${box('ox', 386, 214, 384, 94)}
          ${box('cu', 418, 222, 172, 16)}${box('cu', 566, 284, 172, 16)}
          ${[427, 514].map(x => box('cu', x, 214, 12, 8, 0, 1)).join('')}${[630, 717].map(x => box('cu', x, 214, 12, 70, 0, 1)).join('')}
          ${box('w', 566, 238, 24, 46, 0, 2)}
          ${line('M433 72V166M723 72V166', '#f4b183', heavy + 2.5)}${flow(loop, '#c2410c', heavy)}${flow('M578 240V284', '#fed7aa', heavy)}
          ${line('M520 126V166M636 126V166', SENSE, 1.6)}
          ${needle(433, 6, '#c2410c')}${needle(723, 6, '#c2410c')}${needle(520, 4, SENSE)}${needle(636, 4, SENSE)}
          ${[433, 723].map(x => box('cu', x - 15, 206, 30, 8, 0, 1.2)).join('')}${[520, 636].map(x => box(['#bfdbfe', SENSE], x - 15, 206, 30, 8, 0, 1.2)).join('')}
          ${label(554, 258, 'R_DUT', '#0f172a', 800, 'end')}${label(554, 276, `${rDUT} Ω (820mΩ)`, '#0f172a', 700, 'end')}

          <!-- 兩側導線電阻 -->
          ${[433, 723].map(x => `<rect x="${x - 47}" y="134" width="94" height="26" rx="3" fill="#ffedd5" stroke="#c2410c" stroke-width="1.4"/>${label(x, 152, `R_lead: ${leadResistance.toFixed(1)}Ω`, OUT, 600)}`).join('')}
          <!-- 高阻抗電壓計：接線上沒有流動的虛線 -->
          <rect x="470" y="82" width="216" height="44" rx="4" fill="#e0f2fe" stroke="${SENSE}" stroke-width="1.5"/>
          ${label(578, 100, en ? 'High-Z voltmeter (I_sense ≈ 0)' : '高阻抗電壓計（I_sense ≈ 0）', SENSE, 750)}${label(578, 118, `V_sense = ${vSense} mV`, SENSE)}

          <!-- 讀值長條：二線把兩段導線也算進去，四線只剩導通孔 -->
          <text x="392" y="327" fill="${OUT}" font-size="13" font-weight="700">${en ? `2-Wire: ${r2Wire.toFixed(2)} Ω (lead drop; error +${err2Wire}%)` : svgTextLines(`傳統兩線式（2-Wire）： ${r2Wire.toFixed(2)} Ω\n(包含導線壓降，誤差 +${err2Wire}%)`, 392, 327, 17)}</text>
          ${bar(en ? 337 : 352, [['cu', lead], ['w', dut], ['cu', lead]])}
          ${label(392, 393, `Kelvin 4-Wire: ${r4Wire.toFixed(2)} Ω`, OK, 800, 'start')}${label(392, 410, en ? '(zero sense current, no lead-resistance error)' : '(Sense 無電流，不含引線電阻誤差)', OK, 700, 'start')}
          ${bar(418, [['w', dut]])}
        </svg>
      `;
}

// narrow：手機直排用的 400 寬版，高度位置都不變；探針 9 支，放大圖與曲線左右並排
function cpDrawing({ en, probeOD, contactForce, cpStatus, rcProbe, tipDx, rcAt }, narrow = false) {
  const state = cpStatus === 'pass' ? OK : '#c2410c';
  // 上：載台把晶粒往上頂，針身彎曲吸收行程；虛線是剛碰到時的載台高度
  const lift = probeOD * 0.2, top = 112 - lift, bow = 3 + probeOD * 0.13, slide = tipDx * 0.2;
  const probes = Array.from({ length: narrow ? 9 : 16 }, (_, i) => {
    const x = narrow ? 40 + i * 40 : 125 + i * 36.6;
    return `<path d="M${n1(x)} 44V50C${n1(x)} 60 ${n1(x + bow)} ${n1(top / 2 + 13)} ${n1(x + bow)} ${n1(top / 2 + 22)}S${n1(x + slide)} ${n1(top - 18)} ${n1(x + slide)} ${n1(top - 7)}V${n1(top)}" fill="none" stroke="#475569" stroke-width="2.6"/>`
      + box('al', x - 6.5, top, 13, 10, 4) + box('cu', x - 8, top + 10, 16, 3, 0, 0.8);
  }).join('');
  // 下左：一支針尖的放大剖面，3 單位 = 1 µm，刮痕長度照印出的數字畫
  const cx = narrow ? 120 : 240, base = 458, over = Math.max(0, probeOD - 65) / 15, broken = cpStatus !== 'false_open';
  const half = 88 + over * 12, high = 92 - over * 18, from = cx - 27, to = from + tipDx * 3, tipHalf = 9;
  const depth = broken ? 4 + Math.min(1, (probeOD - 20) / 45) * 4 + over * 12 : 0;
  const skin = x => base - high * (1 - Math.abs((x - cx) / half) ** 2.8) ** (1 / 2.8);
  const cut = [from - tipHalf - 2, to + tipHalf + 2];
  const floor = skin(cx) + depth;
  const xs = Array.from({ length: 81 }, (_, i) => cx - half + (half * i) / 40);
  const trace = pts => pts.map((x, i) => `${i ? 'L' : 'M'}${n1(x)} ${n1(skin(x))}`).join('');
  const left = xs.filter(x => x < cut[0]), right = xs.filter(x => x > cut[1]);
  const metal = broken ? `${trace(left)}L${n1(cut[0])} ${n1(floor)}H${n1(cut[1])}L${n1(cut[1] + 2)} ${n1(skin(cx) - 3 - over * 7)}L${n1(cut[1] + 13)} ${n1(skin(cut[1] + 13))}${trace(right.filter(x => x > cut[1] + 13)).replace('M', 'L')}Z` : `${trace(xs)}Z`;
  const oxide = d => line(d, '#3b82f6', 6);
  const oxides = broken ? oxide(trace(left)) + oxide(trace(right.filter(x => x > cut[1] + 14))) : oxide(trace(xs));
  // 刮下的氧化碎片推到刮痕末端
  const chips = broken ? [[8, 9], [15, 5], [21, 10]].map(([dx, dy], i) => `<rect x="${n1(cut[1] + dx)}" y="${n1(skin(cx) - dy - 3 - over * 7)}" width="10" height="5" fill="#dbeafe" stroke="#3b82f6" transform="rotate(${[-24, 12, 40][i]} ${n1(cut[1] + dx)} ${n1(skin(cx) - dy)})"/>`).join('') : '';
  const tip = broken ? floor : skin(cx) - 3, bend = 6 + probeOD * 0.32;
  const midX = (from + to) / 2 + bend, midY = (238 + tip - 34) / 2;
  const shank = `M${from} 214V238C${from} 264 ${n1(midX)} ${n1(midY - 26)} ${n1(midX)} ${n1(midY)}C${n1(midX)} ${n1(midY + 26)} ${n1(to)} ${n1(tip - 60)} ${n1(to)} ${n1(tip - 33)}`;
  // 針身先描粗外框再疊淺色芯；針尖另畫成錐形
  const cone = (x, y, up) => `M${n1(x - 11.4)} ${n1(y - up)}V${n1(y - 24)}L${n1(x - tipHalf)} ${n1(y)}H${n1(x + tipHalf)}L${n1(x + 11.4)} ${n1(y - 24)}V${n1(y - up)}`;
  const needle = `<path d="${shank}" fill="none" stroke="#475569" stroke-width="24.2"/><path d="${shank}" fill="none" stroke="#e2e8f0" stroke-width="21.4"/><path d="${cone(to, tip, 34)}" fill="#e2e8f0" stroke="#475569" stroke-width="1.4" stroke-linejoin="round"/><path d="M${n1(to - 10.6)} ${n1(tip - 34)}h21.2" stroke="#e2e8f0" stroke-width="4"/>`;
  const ghost = (x, y) => `<path d="${cone(x, y, 50)}" fill="none" stroke="#64748b" stroke-width="1.2" stroke-dasharray="4 3"/>`;
  const mark = floor + 18, scrub = tipDx * 3, ringX = (narrow ? 80 : 125 + 36.6) + slide;
  // 下右：Rc 對下壓行程的曲線，縱軸取對數；轉折與模型公式同一個來源
  const gx = od => (narrow ? 284 + od * 1.2 : 552 + od * 2.62), gy = rc => 466 - ((Math.log10(rc) + 1) / 2.25) * 195;
  const curve = Array.from({ length: 161 }, (_, i) => i / 2).map((od, i) => `${i ? 'L' : 'M'}${n1(gx(od))} ${n1(gy(rcAt(od)))}`).join('');
  const px = gx(probeOD), py = gy(rcAt(probeOD));
  const mid = narrow ? 200 : 400, plotMid = narrow ? 333 : 655, cardTop = narrow && !en ? 2 : 12;
  const at = narrow ? { card: 20, cardW: 360, chuck: 4, chuckW: 392, jacks: [14, 386], zoom: 2, zoomW: 262, sign: 246, force: 7, forceY: en ? 272 : 258, plot: 268, plotW: 130, end: 390 }
    : { card: 80, cardW: 640, chuck: 60, chuckW: 680, jacks: [70, 730], zoom: 16, zoomW: 494, sign: 478, force: 28, forceY: 250, plot: 526, plotW: 258, end: 771 };
  const cardText = en ? 'Vertical probe card: 45,000+ MEMS spring probes' : `垂直探針卡基板${narrow ? '\n' : ''}（Vertical Probe Card：45,000+ MEMS 微彈簧針）`;
  const forceText = en ? `Contact${narrow ? '\n' : ' '}force` : '觸地接觸力';
  const scrubText = en ? `Tip scrub to\nbreak oxide${narrow ? '\n' : ' '}` : '針尖水平滑移\n破膜 ', scrubX = narrow ? 177 : 350, scrubY = narrow ? (en ? 286 : 300) : n1(mark + 4);

  return `
          <!-- 探針卡、垂直探針、微凸塊、晶粒與載台 -->
          <rect x="${at.card}" y="${cardTop}" width="${at.cardW}" height="${44 - cardTop}" rx="3" fill="#bfe3cf" stroke="#166534" stroke-width="1.4"/>
          ${label(mid, cardTop < 12 ? 19 : 33, cardText, '#0f172a', 750)}
          ${probes}
          ${box('si', at.card + (narrow ? 0 : 10), top + 13, narrow ? 360 : 620, 44)}
          ${label(mid, top + 31, en ? 'Die under test: CPU/GPU core' : '待測晶粒（CPU/GPU 核心）', '#0f172a', 750)}
          ${label(mid, top + 49, en ? 'Test vectors (2.4 GHz Clock · Scan Chain · BIST)' : '高速測試向量激勵 (2.4 GHz Clock · Scan Chain · BIST 自檢)', '#0f172a', 500)}
          <rect x="${at.chuck}" y="${n1(top + 57)}" width="${at.chuckW}" height="24" rx="3" fill="#e2e8f0" stroke="#475569" stroke-width="1.2"/>
          ${label(mid, top + 74, en ? 'Wafer prober vacuum chuck: thermal control -40°C ~ 125°C' : '晶圓真空吸盤載台（溫控 -40°C ~ 125°C）', '#334155', 500)}
          ${line(narrow ? 'M2 193H398' : 'M40 193H760', '#64748b', 1.2, '4 3')}
          ${lift > 4 ? at.jacks.map(x => go(x, 193, x, 193 - lift, SENSE, 2)).join('') : ''}
          <circle cx="${n1(ringX)}" cy="${n1(top + 1)}" r="16" fill="none" stroke="#c2410c" stroke-width="1.6"/>
          ${line(`M${n1(ringX)} ${n1(top + (narrow ? 83 : 17))}V210`, '#c2410c', 1.2, '4 3')}

          <!-- 針尖放大：凸塊表面有一層薄氧化膜 -->
          <rect x="${at.zoom}" y="210" width="${at.zoomW}" height="308" rx="4" fill="#ffffff" stroke="#c2410c" stroke-width="1.4"/>
          ${box('si', at.zoom + 1, 472, at.zoomW - 2, 45, 0, 0)}${line(`M${at.zoom + 1} 472h${at.zoomW - 2}`, '#475569', 1.4)}
          ${box('cu', cx - 104, base, 208, 14)}
          <path d="${metal}" fill="#e5e7eb" stroke="#6b7280" stroke-width="1.4" stroke-linejoin="round"/>
          ${oxides}${chips}
          ${broken && scrub > 8 ? ghost(from, floor) : ''}
          ${needle}
          ${broken ? flow(`${shank}V472V516`, OK, 3) : line(shank + `V${n1(tip - 8)}`, '#c2410c', 3, '6 6')}
          ${cpStatus === 'over_scrub' ? line(`M${n1(cut[0] + 6)} ${n1(floor + 3)}l5 9l-4 8l6 9M${n1(cut[1] - 5)} ${n1(floor + 3)}l-4 8l6 7l-3 8`, '#c2410c', 1.8) : ''}
          ${cpStatus === 'pass' ? good(at.sign, narrow ? 230 : 242, 14) : bad(at.sign, narrow ? 230 : 242, 14)}
          <!-- 針壓與刮動長度 -->
          ${label(at.force, narrow ? 230 : 238, `${forceText}${narrow ? '\n' : ' '}${contactForce} gf/pin`, '#334155', 600, 'start')}
          ${probeOD ? go(narrow ? 36 : 150, at.forceY, narrow ? 36 : 150, at.forceY + 8 + contactForce * 20, SLATE, 2.4) : ''}
          ${scrub > 0 ? line(`M${from} ${n1(floor + 5)}V${n1(mark + 5)}M${n1(to)} ${n1(floor + 5)}V${n1(mark + 5)}M${from} ${n1(mark)}${narrow ? 'H232V328' : 'H340'}`, '#334155', 1.3) : ''}
          <text x="${scrubX}" y="${scrubY}" fill="#334155" font-size="13" font-weight="600">${svgTextLines(`${scrubText}${tipDx} µm`, scrubX, scrubY, 17)}</text>

          <!-- 接觸電阻隨下壓行程變化：氧化膜一破就陡降，壓過頭又回升 -->
          <rect x="${at.plot}" y="210" width="${at.plotW}" height="308" rx="4" fill="#ffffff" stroke="#94a3b8" stroke-width="1.2"/>
          ${label(plotMid, narrow ? 230 : 238, `${en ? 'Contact resistance' : '接觸電阻'}${narrow ? '\n' : ' '}Rc = ${rcProbe} Ω`, state === OK ? OK : OUT, 750)}
          ${[[0, 20, '#ffedd5'], [20, 65, '#ccfbf1'], [65, 80, '#ffedd5']].map(([a, b, f]) => `<rect x="${n1(gx(a))}" y="264" width="${n1(gx(b) - gx(a))}" height="212" fill="${f}"/>`).join('')}
          ${go(gx(0), 476, gx(0), 259, SLATE, 1.4)}${go(gx(0), 476, at.end, 476, SLATE, 1.4)}
          ${line(curve, '#0f172a', 2.2)}
          ${line(`M${n1(px)} ${n1(py)}V476`, state, 1.4, '4 3')}
          <circle cx="${n1(px)}" cy="${n1(py)}" r="6.5" fill="${state}" stroke="#ffffff" stroke-width="2"/>
          ${label(plotMid, 501, `${en ? 'Overdrive' : '下壓行程'} ${probeOD} µm`, '#334155')}
      `;
}

// 620 顆與儀表列的 584 / 620 顆同一批：格距 11.5 × 15.5、可用半徑 196 時，完整晶粒剛好 620 顆
const DIES = [];
for (let j = -13; j < 13; j++) for (let i = -18; i < 18; i++) {
  const x = i * 11.5, y = j * 15.5;
  if (Math.hypot(Math.max(-x, x + 11.5), Math.max(-y, y + 15.5)) <= 196) DIES.push([x, y]);
}
// 壞晶粒的分布照現場常見的樣子：刮傷連成一線、邊緣降頻、零星漏電；顆數等於圖例的百分比
const BINS = (() => {
  const near = score => DIES.map((d, i) => [score(d[0] + 5.75, d[1] + 7.75), i]).sort((a, b) => a[0] - b[0]).map(p => p[1]);
  const bins = new Array(DIES.length).fill(1), next = rng(19);
  const take = (order, bin, count) => { for (const i of order) { if (!count) break; if (bins[i] === 1) { bins[i] = bin; count--; } } };
  take(near((x, y) => Math.abs(y + 0.55 * x - 62) + (x > 20 && x < 118 ? 0 : 999)), 7, 11);
  take(near((x, y) => (Math.hypot(x, y) > 168 ? 0 : 999) + next()), 2, 19);
  take(near(() => next()), 9, 6);
  return bins;
})();
const BIN_COLOR = { 1: ['#7cc7a4', '#15803d'], 2: ['#f7cf5e', '#b45309'], 7: ['#e5705f', '#7f1d1d'], 9: ['#a78bda', '#5b21b6'] };

// narrow：手機直排用的 400 寬版，晶圓圖、圖例、說明、揀晶由上往下
function binDrawing(en, narrow = false) {
  const cx = 216, cy = 214, R = 203;
  const map = Object.keys(BIN_COLOR).map(bin => shape(BIN_COLOR[bin], DIES.filter((_, i) => BINS[i] === Number(bin)).map(([x, y]) => `M${n1(cx + x + 0.7)} ${n1(cy + y + 0.7)}h10.1v14.1h-10.1z`).join(''), 0.6)).join('');
  const legend = [
    [1, '#166534', en ? 'Bin 1: Prime (all functions pass · 94.2%)' : '分類 Bin 1：標準良品（全功能通過 · 94.2%）'],
    [2, '#92400e', en ? 'Bin 2: Lower speed / partial cores · 3.1%' : '分類 Bin 2：速度分級（降頻／部分核心可用 · 3.1%）'],
    [7, '#991b1b', en ? 'Bin 7: Gross Fail (open / short · 1.8%)' : '分類 Bin 7：功能嚴重失效（開路／短路 · 1.8%）'],
    [9, '#5b21b6', en ? 'Bin 9: Parametric Fail (excess leakage · 0.9%)' : '分類 Bin 9：電性參數異常（漏電超標 · 0.9%）']
  ];
  // 切割膜上的一列晶粒：微凸塊朝上，只有 Bin 1 被吸走，其他留在膜上；吸頭提著的那顆已翻面，凸塊朝下
  const row = narrow ? [1, 2, 7, 0, 1, 9] : [1, 1, 2, 1, 1, 7, 1, 9, 0, 1, 1], chip = (x, y, bin) => box(BIN_COLOR[bin], x, y, 30, 14, 0, 1.2), bumps = (x, y) => balls(x + 2, y, 26, 5, 2.4, 'cu');
  const slot = (x, y) => `<rect x="${x}" y="${y}" width="30" height="14" fill="none" stroke="#15803d" stroke-width="1.4" stroke-dasharray="3 2.5"/>`;
  const at = narrow ? { key: 24, keyY: 395, gap: 27, note: 6, noteY: 523, noteW: 388, pick: 270, tape: 2, tapeW: 224, first: 16.5, step: 33, from: 130.5, head: 214, slot: 280, board: 232, boardW: 166, chips: [242, 318, 356] }
    : { key: 436, keyY: 34, gap: 38, note: 436, noteY: 222, noteW: 348, pick: 0, tape: 14, tapeW: 422, first: 39, step: 34, from: 326, head: 500, slot: 627, board: 544, boardW: 232, chips: [567, 687, 727] };
  const to = at.slot + 15;
  return `
          <!-- 晶圓圖：缺口切進晶圓邊緣，晶粒排到邊緣為止 -->
          <g${narrow ? ' transform="translate(5.6 -5.5) scale(0.9)"' : ''}>
          <path d="M${cx - 6} ${n1(cy + Math.sqrt(R * R - 36))}A${R} ${R} 0 1 1 ${cx + 6} ${n1(cy + Math.sqrt(R * R - 36))}L${cx} ${cy + R - 7}Z" fill="#e8edf2" stroke="#475569" stroke-width="1.6" stroke-linejoin="round"/>
          ${map}
          </g>

          <!-- 分類圖例 -->
          ${label(at.key, at.keyY, en ? 'CP die bin classification' : 'CP 晶粒分類結果', SENSE, 750, 'start')}
          ${legend.map(([bin, ink, text], i) => box(BIN_COLOR[bin], at.key, at.keyY + (narrow ? 10 : 18) + i * at.gap, 22, narrow ? 21 : 24, 1, 1.4) + label(at.key + 32, at.keyY + (narrow ? 25 : 35) + i * at.gap, text, ink, 750, 'start')).join('')}

          <!-- 封裝揀晶對接 -->
          <rect x="${at.note}" y="${at.noteY}" width="${at.noteW}" height="${narrow ? 86 : 100}" rx="4" fill="#eff6ff" stroke="${SENSE}" stroke-width="1.2"/>
          ${label(at.note + 14, at.noteY + 24, en ? 'To advanced packaging assembly:' : '傳送至先進封裝廠：', SENSE, 750, 'start')}
          <foreignObject x="${at.note + 14}" y="${at.noteY + 32}" width="${at.noteW - 26}" height="64">
            <div xmlns="http://www.w3.org/1999/xhtml" style="font-size: 13px; color: #334155; line-height: 1.4;">
              ${en ? 'Bin Map XML ships with the wafer. Pick only green Bin 1 dies for 2.5D/3D packaging to avoid wasting a costly interposer.' : '電子 Bin Map XML 隨晶圓出貨。自動揀晶機 (Die Bonder) 只吸取綠色 Bin 1 良品進入 2.5D/3D 封裝，以免浪費高價中介層。'}
            </div>
          </foreignObject>

          <!-- 揀晶：吸頭從切割膜提起一顆 Bin 1，放到中介層的空位 -->
          <g${at.pick ? ` transform="translate(0 ${at.pick})"` : ''}>
          ${box('steel', at.tape, 506, 14, 32)}${box('steel', at.tape + at.tapeW - 14, 506, 14, 32)}${box(['#dbeafe', '#3b82f6'], at.tape + 14, 522, at.tapeW - 28, 6, 0, 1)}
          ${row.map((bin, i) => bin ? bumps(at.first + i * at.step, 505.6) + chip(at.first + i * at.step, 508, bin) : slot(at.first + i * at.step, 508)).join('')}
          ${line(`M${at.from} 500V470Q${at.from} 450 ${at.from + 20} 450H${at.head - (narrow ? 26 : 48)}`, OK, 1.8, '6 4')}
          ${box('steel', at.head - 24, 352, 48, 40, 3)}${shape('steel', `M${at.head - 16} 392H${at.head + 16}L${at.head + 10} 424H${at.head - 10}Z`)}${box('dark', at.head - 12, 424, 24, 8)}${line(`M${at.head} 356V424`, SENSE, 2, '3 3')}
          ${bumps(at.head - 15, 448.4)}${chip(at.head - 15, 432, 1)}
          ${line(`M${at.head + (narrow ? 26 : 34)} 450H${to - 20}Q${to} 450 ${to} 464`, OK, 1.8, '6 4')}${go(to, 465, to, 485, OK, 1.8)}
          ${box('board', at.board, 526, at.boardW, 18)}${balls(at.board + 8, 521.5, at.boardW - 16, narrow ? 6 : 9, 4.5, 'al')}${box('si', at.board + 8, 507, at.boardW - 16, 10)}
          ${at.chips.map(x => chip(x, 488, 1) + bumps(x, 504.5)).join('')}${slot(at.slot, 488)}
          </g>
      `;
}

export function renderWaferTestObject(container, lang = 'zh') {
  const t = TEXTS[lang] || TEXTS.zh;
  let activeTab = 'wat'; // 'wat' | 'cp' | 'binmap'
  let forceCurrent = 10.0; // 1.0 ~ 50.0 mA
  let leadResistance = 5.0; // 0.5 ~ 20.0 Ohm
  let probeOD = 50; // 0 ~ 80 um

  function update() {
    let controlsHtml = '';
    let viewportHtml = '';
    let dashboardHtml = '';
    let footerNote = '';

    // Kelvin 4-Wire 物理計算
    // 待測真值 (金屬插塞 Via 接觸阻抗 R_DUT = 0.82 Ω)
    const rDUT = 0.82; // Ohm
    // 2-Wire 測量值 (包含兩條導線與探針電阻: R_DUT + 2 * R_lead)
    const r2Wire = rDUT + 2 * leadResistance; // Ohm
    // 2-Wire 誤差率 (%)
    const err2Wire = (((r2Wire - rDUT) / rDUT) * 100).toFixed(1);
    // Kelvin 4-Wire 測量值 (Sense 線高阻抗電壓計 I_sense ≈ 0，消除導線壓降)
    const r4Wire = rDUT; // 0.82 Ohm
    const vSense = (forceCurrent * 1e-3 * rDUT * 1000).toFixed(2); // mV

    // CP 探針下壓行程 (Overdrive) 與接觸電阻物理 (Scrubbing Mechanics)
    // 探針彈簧係數 k = 0.05 gf/µm（示意值，2.36.1 由 0.08 調整）
    const contactForce = (probeOD * 0.05).toFixed(1); // gf/pin（OD 20–60 µm ≈ 1–3 gf/pin，與正文微凸塊低針壓一致）
    // 接觸電阻 Rc (隨著下壓破除微凸塊表面氧化膜而急遽下降)；圖上的曲線用同一條公式
    const cpStatus = probeOD < 20 ? 'false_open' // 氧化層未破除，造成假開路
      : probeOD <= 65 ? 'pass' // 理想接觸
        : 'over_scrub'; // 過度下壓，凸塊壓傷或探針疲勞
    const rcAt = od => od < 20 ? 12.0 * Math.exp(-od / 6) + 2.8 : od <= 65 ? 0.12 + 1.6 / (od - 12) : 0.15 + (od - 65) * 0.008;
    const rcProbe = rcAt(probeOD).toFixed(2);

    if (activeTab === 'wat') {
      controlsHtml = `
        <div class="eng-obj-slider-panel">
          <div class="eng-obj-slider-item">
            <label for="ch19ForceSlider">${t.ch19_force_slider}</label>
            <input type="range" class="eng-obj-range-input" id="ch19ForceSlider" min="1" max="50" step="1" value="${forceCurrent}">
            <span class="eng-obj-slider-val">${forceCurrent.toFixed(1)} mA</span>
          </div>
          <div class="eng-obj-slider-item">
            <label for="ch19LeadSlider">${t.ch19_lead_slider}</label>
            <input type="range" class="eng-obj-range-input" id="ch19LeadSlider" min="0.5" max="20" step="0.5" value="${leadResistance}">
            <span class="eng-obj-slider-val">${leadResistance.toFixed(1)} Ω</span>
          </div>
          <div style="margin-left: auto; display: flex; align-items: center; gap: 8px;">
            <span style="font-size: 13px; color: #94a3b8; font-variant-numeric: tabular-nums;">${t.ch19_rdut_label}: <strong style="color: #38bdf8; font-size: 13px;">${rDUT} Ω</strong></span>
            <span class="ch19-test-status" data-status="error" style="font-size: 11px; padding: 2px 7px; border-radius: 4px; background: rgba(15,23,42,0.6); border: 1px solid var(--border-subtle); color: #ef4444; font-weight: 700;">
              2-Wire: ${r2Wire.toFixed(2)} Ω (+${err2Wire}%)
            </span>
            <span class="ch19-test-status" data-status="pass" style="font-size: 11px; padding: 2px 7px; border-radius: 4px; background: rgba(15,23,42,0.6); border: 1px solid var(--border-subtle); color: #10b981; font-weight: 700;">
              4-Wire: ${r4Wire.toFixed(2)} Ω (${lang === 'en' ? "0.0% error" : "0.0% 誤差"})
            </span>
          </div>
        </div>
      `;

      viewportHtml = watDrawing({ en: lang === 'en', forceCurrent, leadResistance, rDUT, r2Wire, r4Wire, err2Wire, vSense });

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "True contact resistance (R_DUT)" : "接觸孔真實電阻（R_DUT）"}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-teal);">${rDUT} Ω (820 mΩ)</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "True via / contact plug resistance" : "Via / Contact Plug 物理真值"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Standard reading (2-Wire)" : "傳統二線量測值"}</div>
          <div class="eng-obj-metric-value" style="color: #ef4444;">${r2Wire.toFixed(2)} Ω (+${err2Wire}%)</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Parasitic lead resistance " : "寄生導線阻抗 "}${leadResistance}×2${lang === 'en' ? " Ω causes large error" : " Ω 嚴重失真"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Kelvin reading (4-Wire)" : "Kelvin 四線量測值"}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">${r4Wire.toFixed(2)} Ω (${lang === 'en' ? "0.00% error" : "0.00% 誤差"})</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Zero sense current eliminates lead resistance" : "Sense 端零電流，徹底抵消導線電阻"}</div>
        </div>
      `;

      footerNote = t.ch19_wat_desc;
    } else if (activeTab === 'cp') {
      controlsHtml = `
        <div class="eng-obj-slider-panel">
          <div class="eng-obj-slider-item">
            <label for="ch19OdSlider">${t.ch19_od_slider}</label>
            <input type="range" class="eng-obj-range-input" id="ch19OdSlider" min="0" max="80" step="5" value="${probeOD}">
            <span class="eng-obj-slider-val">${probeOD} µm</span>
          </div>
          <div style="margin-left: auto; display: flex; align-items: center; gap: 8px;">
            <span style="font-size: 13px; color: #94a3b8; font-variant-numeric: tabular-nums;">${lang === 'en' ? "Contact force:" : "下壓力:"} <strong style="color: #38bdf8; font-size: 13px;">${contactForce} gf/pin</strong></span>
            <span class="ch19-test-status" data-status="${cpStatus}" style="font-size: 11px; padding: 2px 7px; border-radius: 4px; background: rgba(15,23,42,0.6); border: 1px solid var(--border-subtle); color: ${cpStatus === 'pass' ? '#10b981' : (cpStatus === 'false_open' ? '#ef4444' : '#f59e0b')}; font-weight: 700;">
              ${t.ch19_rc_label}: ${rcProbe} Ω (${cpStatus === 'pass' ? (lang === 'en' ? "✓ Good contact" : '✓ 良好接觸') : (cpStatus === 'false_open' ? (lang === 'en' ? "⚠️ False open (oxide intact)" : '⚠️ 假開路 (未破氧化膜)') : (lang === 'en' ? "⚠️ Excess pressure (bump damage)" : '⚠️ 過壓 (刮傷凸塊)'))})
            </span>
          </div>
        </div>
      `;

      // 針尖沿凸塊表面刮動的距離（µm）
      const tipDx = Math.round(probeOD * 0.22);

      const cp = { en: lang === 'en', probeOD, contactForce, cpStatus, rcProbe, tipDx, rcAt };
      viewportHtml = `
        <svg viewBox="0 0 800 530" xmlns="http://www.w3.org/2000/svg" data-phone="0 ${lang === 'en' ? '9 400 511' : '0 400 520'}" role="img" aria-label="${lang === 'en' ? 'CP Probe Card Touchdown and Scrubbing Mechanics' : 'CP 晶圓針測接觸與破膜滑移力學'}">
          <g class="wide-only">${cpDrawing(cp)}</g><g class="phone-only">${cpDrawing(cp, true)}</g>
        </svg>
      `;

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch19_metric_pins}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-blue-dark);">${lang === 'en' ? "45,000+ pins" : "45,000+ 針"}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Dense vertical MEMS spring probe array" : "垂直 MEMS 微彈簧針高密度佈置"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Contact resistance (Rc)" : "接觸電阻 (Rc)"}</div>
          <div class="eng-obj-metric-value" style="color: ${cpStatus === 'pass' ? 'var(--semi-teal)' : '#ef4444'};">${rcProbe} Ω (${contactForce} gf)</div>
          <div class="eng-obj-metric-note">${cpStatus === 'pass' ? (lang === 'en' ? "Oxide fully broken; excellent test-signal integrity" : '破膜充分，測試訊號完整度極佳') : (cpStatus === 'false_open' ? (lang === 'en' ? "⚠️ Insufficient overdrive; intact oxide causes a false open" : '⚠️ 下壓不足，氧化膜未破造成假開路') : (lang === 'en' ? "⚠️ Excessive overdrive; deep micro-bump scratches" : '⚠️ 下壓過大，微凸塊刮痕過深'))}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${t.ch19_metric_freq}</div>
          <div class="eng-obj-metric-value">&gt; 2.4 GHz</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Coaxial spring-probe shielding and impedance matching" : "微彈簧同軸屏蔽，阻抗匹配良好"}</div>
        </div>
      `;

      footerNote = t.ch19_cp_desc;
    } else if (activeTab === 'binmap') {
      viewportHtml = `
        <svg viewBox="0 0 800 560" xmlns="http://www.w3.org/2000/svg" data-phone="0 0 400 818" role="img" aria-label="${lang === 'en' ? 'Wafer Bin Map Classification Diagram' : '晶圓 Bin Map 分類與封裝揀晶對接圖'}">
          <g class="wide-only">${binDrawing(lang === 'en')}</g><g class="phone-only">${binDrawing(lang === 'en', true)}</g>
        </svg>
      `;

      dashboardHtml = `
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "CP prime die yield" : "CP 晶粒合格良率 (Prime Yield)"}</div>
          <div class="eng-obj-metric-value" style="color: var(--semi-teal);">94.2% (${lang === 'en' ? "584 / 620 dies" : "584 / 620 顆"})</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "High-yield production example for a mature flagship node" : "成熟旗艦節點的高良率量產典範"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Secondary usable dies (Bin 2)" : "次級可用晶粒 (Bin 2)"}</div>
          <div class="eng-obj-metric-value">${lang === 'en' ? "3.1% (lower-speed products)" : "3.1% (可做降頻版)"}</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Disable faulty compute units with eFuses for resale" : "熔斷禁用瑕疵運算單元 (eFuse) 轉售市場"}</div>
        </div>
        <div class="eng-obj-metric-card">
          <div class="eng-obj-metric-label">${lang === 'en' ? "Assembly handoff format" : "封裝對接格式"}</div>
          <div class="eng-obj-metric-value">SEMI E142 XML</div>
          <div class="eng-obj-metric-note">${lang === 'en' ? "Wafer-map coordinates guide the precision die bonder" : "晶圓圖座標直接驅動高精度固晶機"}</div>
        </div>
      `;

      footerNote = t.ch19_binmap_desc;
    }

    renderEngineeringCard(container, `
      <section class="eng-obj-card" aria-labelledby="engObjCh19Title">
        <header class="eng-obj-header">
          <div class="eng-obj-badge-row">
            <span class="eng-obj-badge">${t.badge_prefix} · CH 19</span>
            <span class="eng-obj-status">${t.live_sim}</span>
          </div>
          <h2 class="eng-obj-title" id="engObjCh19Title">${t.ch19_title}</h2>
          <p class="eng-obj-subtitle">${t.ch19_sub}</p>
        </header>

        <div class="eng-obj-controls">
          <div class="eng-obj-tab-group" role="group" aria-label="${lang === 'en' ? 'Engineering views' : '工程圖視圖'}">
            <button type="button" class="eng-obj-tab ${activeTab === 'wat' ? 'is-active' : ''}" data-tab="wat" aria-pressed="${activeTab === 'wat'}">${t.ch19_tab_wat}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'cp' ? 'is-active' : ''}" data-tab="cp" aria-pressed="${activeTab === 'cp'}">${t.ch19_tab_cp}</button>
            <button type="button" class="eng-obj-tab ${activeTab === 'binmap' ? 'is-active' : ''}" data-tab="binmap" aria-pressed="${activeTab === 'binmap'}">${t.ch19_tab_binmap}</button>
          </div>
          ${controlsHtml}
        </div>

        <div class="eng-obj-viewport">
          ${viewportHtml}
        </div>

        <div class="eng-obj-dashboard">
          ${dashboardHtml}
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Wafer Probe & KGD Clauses' : '晶圓針測與 KGD 規格'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: var(--semi-teal);">${lang === 'en' ? 'WAT · Cobra · MEMS · 3D KGD' : 'WAT · Cobra · MEMS · 3D KGD'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? '4-wire Kelvin WAT, C4 Cobra, 20µm MEMS micro-bump probe & bumpless 3D BIST' : 'Kelvin 四線 WAT、C4 垂直探針、20µm 微凸塊 MEMS 探針與無凸塊 3D BIST'}</div>
          </div>
          <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Kelvin 4-Wire, Holm & Williams-Brown Law' : 'Kelvin 四線與 3D 測試逃逸率律（物理定律）'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #0284c7;">${lang === 'en' ? 'R_DUT = V_sense/I_force · DL = 1 - Y^(1-FC)' : 'R_DUT = V_sense/I_force · DL = 1 - Y^(1-FC)'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'Nullifies lead resistance, probes micro-bumps at ~50 µm OD with low force & bounds 3D DL' : '消除探針引線電阻、微凸塊 OD 約 50 µm 搭配低針壓與 KGD 逃逸率壓縮'}</div>
          </div>
                  <div class="eng-obj-metric-card">
            <div class="eng-obj-metric-label">${lang === 'en' ? 'Failure Diagnostics & OCAP' : '現場異常診斷與防呆（異常與 OCAP）'}</div>
            <div class="eng-obj-metric-value" style="font-size: 15px; color: #d97706;">${lang === 'en' ? 'Auto-Polish Rc · PMI Cratering · Decap' : '自動清針降阻 · 焊墊裂紋（PMI）· 針尖去耦防壓降'}</div>
            <div class="eng-obj-metric-note">${lang === 'en' ? 'Eliminates high-Rc false fails, sub-pad ULK cratering & multi-site bounce' : '自動清針與重測消除假死粒誤殺、低針壓 MEMS 防焊墊裂紋與針尖電容抑制壓降'}</div>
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

    const forceSlider = container.querySelector('#ch19ForceSlider');
    if (forceSlider) {
      bindEngineeringEvent(forceSlider, 'input', (e) => {
        forceCurrent = parseFloat(e.target.value);
        update();
      });
    }

    const leadSlider = container.querySelector('#ch19LeadSlider');
    if (leadSlider) {
      bindEngineeringEvent(leadSlider, 'input', (e) => {
        leadResistance = parseFloat(e.target.value);
        update();
      });
    }

    const odSlider = container.querySelector('#ch19OdSlider');
    if (odSlider) {
      bindEngineeringEvent(odSlider, 'input', (e) => {
        probeOD = parseInt(e.target.value, 10);
        update();
      });
    }
  }

  update();
}

/**
 * ══════════════════════════════════════════════════════════════════════════════
 * 17. Ch 01 Class 1 垂直層流無塵室、OHT 天車與 FOUP 氣密對接模型 (Fab Environment)
 * ══════════════════════════════════════════════════════════════════════════════
 */
export { renderWaferTestObject as render };
