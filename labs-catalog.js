/**
 * labs-catalog.js
 * Central catalog and global search index for `#labs` interactive workbench,
 * covering all 21 simulator/unit/signal modules, 28 physics calculators, and 28 OCAP trees.
 */

import { PHYSICS_CALCULATORS } from './data/calculators-data.js';
import { OCAP_TREES } from './data/ocap-data.js';
import { CHAPTER_CATALOG } from './data/chapters-data.js';

export const LABS_CATEGORIES = Object.freeze([
  { id: 'all', nameZh: '全部模組', nameEn: 'All Modules' },
  { id: 'litho', nameZh: '微影與圖案', nameEn: 'Litho & Patterning' },
  { id: 'thinfilm', nameZh: '薄膜與電漿', nameEn: 'Thin Film & Plasma' },
  { id: 'implant_cmp', nameZh: '佈植與平坦化', nameEn: 'Implant & CMP' },
  { id: 'yield_wat', nameZh: '良率與量測', nameEn: 'Yield & Metrology' },
  { id: 'reliability_pkg', nameZh: '可靠度與封裝', nameEn: 'Reliability & Pkg' },
  { id: 'fab_ops', nameZh: '廠務與派工', nameEn: 'Fab Operations' },
  { id: 'units', nameZh: '單位換算', nameEn: 'Unit Converter' }
]);

export const LABS_SIMULATORS = Object.freeze([
  {
    id: 'unit_converter',
    category: 'units',
    chapterId: 'ch00',
    route: '#labs/unit',
    launchKey: 'unit',
    icon: 'ruler',
    titleZh: '半導體工程單位換算器',
    titleEn: 'Semiconductor Engineering Unit Converter',
    summaryZh: '覆蓋膜厚埃米、真空氣壓、微污染濃度、熱活化能與離子佈植劑量五大工程量綱即時換算。',
    summaryEn: 'Instant dimensional conversion across film length, vacuum pressure, contamination concentration, thermal energy, and ion dose.',
    keywordsZh: '單位 換算 量綱 埃 nm Torr mTorr Pa ppm ppb eV ions/cm2',
    keywordsEn: 'unit converter dimension angstrom nm torr mtorr pa ppm ppb ev ion dose'
  },
  {
    id: 'litho_kinetics',
    category: 'litho',
    chapterId: 'ch04',
    route: '#labs/sim/litho_kinetics',
    launchKey: 'sim:litho_kinetics',
    icon: 'litho',
    titleZh: '微影光酸擴散與顯影動力學模擬器',
    titleEn: 'Lithography PEB Diffusion & Mack-4 Kinetics',
    summaryZh: '模擬 ArFi、EUV CAR 與 High-NA MOR 光阻之曝後烤酸擴散長度、Mack-4 顯影速率曲線與側壁角度。',
    summaryEn: 'Simulate post-exposure bake acid diffusion, Mack-4 dissolution rate curves, and resist sidewall profiles across ArFi and EUV.',
    assumptionZh: '標稱條件（115 °C、60 秒、標稱劑量）時印出目標線寬；劑量與烘烤對線寬的斜率是示意值。脫保護率（金屬氧化物光阻為縮合交聯比例）只算烘烤溫度與時間，未計入劑量。正型光阻多曝光、多烘烤線條變窄，負型相反。',
    assumptionEn: 'Prints the target width at the nominal point (115 °C, 60 s, nominal dose); the slopes against dose and bake are illustrative. The deblocked (or cross-linked) fraction counts bake temperature and time only, not dose. More dose or bake narrows a positive-resist line and widens a negative one.',
    keywordsZh: '微影 光阻 PEB 酸擴散 Mack-4 顯影 EUV ArFi MOR 側壁',
    keywordsEn: 'lithography resist peb acid diffusion mack-4 development euv arfi mor sidewall cd'
  },
  {
    id: 'opc_demo',
    category: 'litho',
    chapterId: 'ch04',
    route: '#labs/sim/opc_demo',
    launchKey: 'sim:opc_demo',
    icon: 'opc',
    titleZh: 'OPC 光學鄰近修正與 SRAF 展示器',
    titleEn: 'OPC & SRAF Photomask Correction Demonstrator',
    summaryZh: '對照原始幾何與錘頭、轉角襯線、次解析度輔助圖案（SRAF）的光罩補償與晶圓成像結果。',
    summaryEn: 'Compare raw mask targets against hammerhead, corner serif, and SRAF photomask corrections and aerial wafer images.',
    assumptionZh: '圖形是手繪示意，不是光學成像計算的結果。',
    assumptionEn: 'Shapes are hand-drawn schematics, not the output of an optical imaging calculation.',
    keywordsZh: 'OPC 光學鄰近修正 錘頭 襯線 SRAF 繞射 微影光罩',
    keywordsEn: 'opc optical proximity correction hammerhead corner serif sraf photomask aerial image'
  },
  {
    id: 'oxidation_kinetics',
    category: 'thinfilm',
    chapterId: 'ch05',
    route: '#labs/sim/oxidation_kinetics',
    launchKey: 'sim:oxidation_kinetics',
    icon: 'furnace',
    titleZh: '矽熱氧化 Deal-Grove 動力學模擬器',
    titleEn: 'Deal-Grove Thermal Oxidation Kinetics',
    summaryZh: '計算乾氧與濕氧在不同晶面與爐管溫度下的線性／拋物線生長區間與目標膜厚所需時間。',
    summaryEn: 'Evaluate dry O2 and wet H2O oxide growth across linear, transition, and parabolic regimes plus target-thickness time solver.',
    assumptionZh: '常數取自 Deal-Grove 1965 的 (111) 數據，(100) 的線性常數除以 1.68；乾氧加上 Massoud 薄膜修正。起始自然氧化層 2 nm、1 大氣壓、未摻雜矽。',
    assumptionEn: 'Constants follow the Deal-Grove 1965 (111) data, with the linear constant divided by 1.68 for (100); dry oxidation adds the Massoud thin-film term. Assumes 2 nm native oxide, 1 atm and lightly doped silicon.',
    keywordsZh: '熱氧化 Deal-Grove 乾氧 濕氧 爐管 氧化矽 膜厚 晶面',
    keywordsEn: 'oxidation deal-grove dry o2 wet h2o steam furnace oxide thickness linear parabolic'
  },
  {
    id: 'film_stress',
    category: 'thinfilm',
    chapterId: 'ch05',
    route: '#labs/sim/film_stress',
    launchKey: 'sim:film_stress',
    icon: 'stress',
    titleZh: '薄膜熱應力與界面脫層風險模擬器',
    titleEn: 'Thin-Film Stress & Delamination Risk Simulator',
    summaryZh: '計算本質應力與熱膨脹失配應力總和，並依 Griffith 能量釋放率評估 Low-k 與氮化矽剝落安全係數。',
    summaryEn: 'Compute intrinsic plus CTE thermal mismatch stress, wafer curvature, and Griffith fracture safety factors against peeling.',
    assumptionZh: '正值為張應力、負值為壓應力。把薄膜當成彈性體，沒有計入降伏；銅的實際應力會因塑性變形而低於這裡的數值。本質應力是代表值，會隨沉積條件改變。',
    assumptionEn: 'Positive is tensile, negative is compressive. The film is treated as purely elastic, so real copper stress is lower because copper yields. Intrinsic stress is a representative value and shifts with deposition conditions.',
    keywordsZh: '薄膜應力 張應力 壓應力 CTE 脫層 剝落 Low-k Si3N4',
    keywordsEn: 'film stress tensile compressive cte thermal mismatch delamination peeling griffith'
  },
  {
    id: 'plasma_sheath',
    category: 'thinfilm',
    chapterId: 'ch06',
    route: '#labs/sim/plasma_sheath',
    launchKey: 'sim:plasma_sheath',
    icon: 'plasma',
    titleZh: '電漿鞘層、IEDF 與高深寬比蝕刻模擬器',
    titleEn: 'Plasma Sheath, IEDF & HARC Etch Simulator',
    summaryZh: '推導玻姆速度、德拜長度、雙頻 RF 離子能量雙峰分裂（IEDF）以及深孔 Bowing 與 ARDE 深寬比相依蝕刻。',
    summaryEn: 'Model Bohm velocity, Child-Langmuir sheath thickness, bimodal RF IEDF spectra, and HARC trench bowing and ARDE.',
    assumptionZh: 'ARDE 使用深孔用的經驗式，比第 6 章速算器的一般式衰減得快：深寬比 40 時分別約 0.24 與 0.56。',
    assumptionEn: 'ARDE uses an empirical deep-hole form that falls faster than the general one in the chapter 6 calculator: about 0.24 versus 0.56 at an aspect ratio of 40.',
    keywordsZh: '電漿 鞘層 蝕刻 IEDF HARC ARDE Bowing RF 離子能量',
    keywordsEn: 'plasma sheath bohm iedf harc arde bowing rf bias etch aspect ratio'
  },
  {
    id: 'implant_profile',
    category: 'implant_cmp',
    chapterId: 'ch07',
    route: '#labs/sim/implant_profile',
    launchKey: 'sim:implant_profile',
    icon: 'implant',
    titleZh: '離子佈植深度分佈與 RTA 退火模擬器',
    titleEn: 'Ion Implantation Range & RTA Anneal Simulator',
    summaryZh: '繪製硼、磷、砷、鍺離子濃度隨深度對數曲線，比較 PAI 預非晶化抑制通道效應與 RTA 擴散接面深度。',
    summaryEn: 'Plot log-concentration depth profiles for B/P/As/Ge, channeling tail suppression with PAI, and RTA junction depth.',
    assumptionZh: '射程與第 7 章速算器同一組近似式；接面深度以基底濃度 10^17 cm⁻³ 判定。瞬態增強擴散用固定倍率表示，沒有模擬缺陷演化。',
    assumptionEn: 'Range uses the same fit as the chapter 7 calculator; junction depth is read at a background of 10^17 cm⁻³. Transient enhanced diffusion is a fixed multiplier; defect evolution is not simulated.',
    keywordsZh: '離子佈植 摻雜 Rp Straggle PAI 通道效應 RTA 退火 接面深度',
    keywordsEn: 'ion implantation dopant range straggle pai channeling tail rta anneal junction depth'
  },
  {
    id: 'cmp_mechanics',
    category: 'implant_cmp',
    chapterId: 'ch08',
    route: '#labs/sim/cmp_mechanics',
    launchKey: 'sim:cmp_mechanics',
    icon: 'pad',
    titleZh: 'CMP 磨耗力學、碟化與終點偵測模擬器',
    titleEn: 'CMP Preston Mechanics, Dishing & EPD Simulator',
    summaryZh: '模擬 Preston 移除率、銅線碟化（Dishing）與介電層侵蝕（Erosion）隨線寬與過研磨比例之變化及渦電流終點訊號。',
    summaryEn: 'Simulate Preston removal rate, copper dishing, dielectric erosion, and eddy-current endpoint clearing traces.',
    assumptionZh: '移除率含化學項與非線性指數，和第 8 章速算器的線性 Preston 式不同：3 psi、1.4 m/s 時銅分別約 359 與 294 nm/min。起始膜厚假設銅 750、阻擋層 30、氧化層 400 nm；碟化與侵蝕係數以銅為準。',
    assumptionEn: 'Removal rate has a chemical term and non-linear exponents, unlike the linear Preston form in the chapter 8 calculator: about 359 versus 294 nm/min for copper at 3 psi and 1.4 m/s. Starting films are assumed to be 750 nm copper, 30 nm barrier and 400 nm oxide; dishing and erosion coefficients are set for copper.',
    keywordsZh: 'CMP 研磨 Preston 碟化 侵蝕 渦電流 終點偵測 銅',
    keywordsEn: 'cmp preston mrr dishing erosion eddy current endpoint polishing copper'
  },
  {
    id: 'contamination_monitor',
    category: 'fab_ops',
    chapterId: 'ch09',
    route: '#labs/sim/contamination_monitor',
    launchKey: 'sim:contamination_monitor',
    icon: 'clean',
    titleZh: '氣態分子污染 AMC 與表面金屬 TXRF 監控器',
    titleEn: 'AMC Gas & TXRF Surface Metal Contamination Monitor',
    summaryZh: '評估酸／鹼／有機物／摻雜氣態微污染暴露風險，並以 TXRF 規範限值檢驗六種表面金屬離子潔淨度。',
    summaryEn: 'Assess SEMI F21 Category A-D airborne molecular contamination risk and check 6 surface metals against TXRF limits.',
    assumptionZh: '限值是教學用的代表值，實際管制值由各廠依製程與產品訂定。',
    assumptionEn: 'Limits are representative teaching values; each fab sets its own by process and product.',
    keywordsZh: '污染 AMC TXRF 氨氣 潔淨度 金屬雜質 FOUP 清洗',
    keywordsEn: 'contamination amc txrf bases acids organics metals cleanliness'
  },
  {
    id: 'process_stack',
    category: 'litho',
    chapterId: 'ch14',
    route: '#labs/sim/process_stack',
    launchKey: 'sim:process_stack',
    icon: 'layers',
    titleZh: '電晶體製程堆疊微步演進檢視器',
    titleEn: 'Transistor Process Stack Step Visualizer',
    summaryZh: '逐步拆解 Planar MOSFET、FinFET 與 GAA 奈米片電晶體自基底到 M1 銅導線的橫截面堆疊與釋放步驟。',
    summaryEn: 'Step through cross-sectional thin-film stacks from bulk silicon to M1 across Planar, FinFET, and GAA Nanosheet nodes.',
    assumptionZh: '剖面未按比例繪製，步驟經過簡化。',
    assumptionEn: 'Cross-sections are not to scale and the steps are simplified.',
    keywordsZh: '製程堆疊 MOSFET FinFET GAA 奈米片 HKMG STI 單鑲嵌 雙鑲嵌',
    keywordsEn: 'process stack mosfet finfet gaa nanosheet hkmg sti damascene cross section'
  },
  {
    id: 'defect_patterns',
    category: 'yield_wat',
    chapterId: 'ch16',
    route: '#labs/sim/defect_patterns',
    launchKey: 'sim:defect_patterns',
    icon: 'defect',
    titleZh: '16 種晶圓缺陷空間圖譜解碼矩陣',
    titleEn: '16 Wafer Map Defect Signature Decoder',
    summaryZh: '互動點選 16 種經典晶圓缺陷空間分佈（環狀、甜甜圈、刮痕、光罩重複、棋盤等），檢視嫌疑機台與防堵處置。',
    summaryEn: 'Explore 16 classic wafer map defect patterns with synthetic 300mm spatial maps, suspect modules, SPC rules, and containment.',
    assumptionZh: '晶圓圖是合成示例，嫌疑機台只是起查方向，不是定論。SPC 規則一欄是管制圖上可能出現的訊號，不是由圖形直接判定。',
    assumptionEn: 'Wafer maps are synthetic; the suspect tools are starting points for investigation, not verdicts. The SPC rule is a signal that may appear on a control chart, not something read directly from the map.',
    keywordsZh: '缺陷 圖譜 晶圓圖 刮痕 甜甜圈 光罩重複 棋盤 良率',
    keywordsEn: 'defect pattern wafer map ring donut scratch repeat die checkerboard yield'
  },
  {
    id: 'defect_pareto',
    category: 'yield_wat',
    chapterId: 'ch16',
    route: '#labs/sim/defect_pareto',
    launchKey: 'sim:defect_pareto',
    icon: 'yield',
    titleZh: '缺陷柏拉圖與超幾何共性分析儀',
    titleEn: 'Defect Pareto & Hypergeometric Commonality Analyzer',
    summaryZh: '結合二八法則柏拉圖複合圖與跨機台超幾何 P-Value 檢定，定量鎖定致死率最高的核心異常站點。',
    summaryEn: 'Combine vital-few Pareto charts with hypergeometric p-value and odds-ratio commonality testing across tool lots.',
    assumptionZh: '缺陷數與批數是示例；統計上的共通性只指出該先查哪裡，不等於因果。',
    assumptionEn: 'Defect and lot counts are examples; statistical commonality says where to look first, not what caused it.',
    keywordsZh: '柏拉圖 Pareto 共性分析 超幾何檢定 P-value 良率殺手',
    keywordsEn: 'defect pareto commonality hypergeometric p-value odds ratio killer yield'
  },
  {
    id: 'wat_parametric',
    category: 'yield_wat',
    chapterId: 'ch15',
    route: '#labs/sim/wat_parametric',
    launchKey: 'sim:wat_parametric',
    icon: 'tester',
    titleZh: 'WAT 晶圓允收電性熱圖與 Cpk 箱型圖分析儀',
    titleEn: 'WAT Parametric Wafer Heatmap & Cpk Boxplot',
    summaryZh: '模擬 12 項核心 WAT 電性參數的 49 點晶圓空間熱圖、徑向邊緣梯度偏移、箱型圖分佈與 Cpk 製程能力判定。',
    summaryEn: 'Simulate 49-point wafer heatmaps, radial edge drift, boxplots, and Cpk capability across 12 WAT electrical metrics.',
    assumptionZh: '49 點讀值由固定種子產生，規格界限是示例。',
    assumptionEn: 'The 49 readings come from a fixed seed, and the specification limits are examples.',
    keywordsZh: 'WAT 允收測試 Vth Idsat Ioff Cpk 熱圖 箱型圖',
    keywordsEn: 'wat parametric vth idsat ioff cpk wafer heatmap boxplot'
  },
  {
    id: 'wlr_reliability',
    category: 'reliability_pkg',
    chapterId: 'ch22',
    route: '#labs/sim/wlr_reliability',
    launchKey: 'sim:wlr_reliability',
    icon: 'bathtub',
    titleZh: 'WLR 晶圓級可靠度加速壽命外推沙盒',
    titleEn: 'WLR Reliability Acceleration & Lifetime Sandbox',
    summaryZh: '計算 TDDB、BTI、HCI 與 EM 電遷移在不同應力電壓與溫度下的熱／電場加速因子與 10 年壽命外推。',
    summaryEn: 'Calculate thermal and field acceleration factors and 10-year lifetime projections for TDDB, BTI, HCI, and EM.',
    assumptionZh: '活化能與加速係數是代表值。起點是加速條件下測得的失效時間，電遷移用電流密度比的平方。10 年是教學門檻，不代表通過車規驗證；車規還要看樣本數、失效率與信賴水準。',
    assumptionEn: 'Activation energies and acceleration factors are representative. The projection starts from a measured time to failure under stress; electromigration uses the square of the current-density ratio. Ten years is a teaching gate, not automotive qualification, which also needs sample size, failure rate and confidence level.',
    keywordsZh: '可靠度 WLR TDDB BTI HCI EM 加速因子 壽命',
    keywordsEn: 'reliability wlr tddb bti hci em acceleration factor lifetime'
  },
  {
    id: 'stco_economics',
    category: 'reliability_pkg',
    chapterId: 'ch21',
    route: '#labs/sim/stco_economics',
    launchKey: 'sim:stco_economics',
    icon: 'chiplets',
    titleZh: 'STCO 小晶片異質整合與單晶片成本沙盒',
    titleEn: 'Chiplet STCO vs. Monolithic SoC Economics',
    summaryZh: '比較大面積單晶片（Monolithic SoC）與小晶片（Chiplet）拆解在負二項良率、鍵合良率與基板成本下的總成本損益。',
    summaryEn: 'Compare monolithic SoC versus disaggregated chiplet total cost across die area, defect density, bonding yield, and substrate cost.',
    assumptionZh: '成本與良率都是可調的假設值，不是任何公司的報價。',
    assumptionEn: 'Costs and yields are adjustable assumptions, not any company’s quotes.',
    keywordsZh: 'STCO 小晶片 Chiplet 單晶片 良率 GDPW 成本 經濟學',
    keywordsEn: 'stco chiplet monolithic soc gdpw negative binomial yield cost economics'
  },
  {
    id: 'warpage_sim',
    category: 'reliability_pkg',
    chapterId: 'ch20',
    route: '#labs/sim/warpage_sim',
    launchKey: 'sim:warpage_sim',
    icon: 'package',
    titleZh: '先進封裝熱應力與翹曲 Warpage 模擬器',
    titleEn: '3D Packaging Thermal Warpage & Stoney Simulator',
    summaryZh: '模擬 CoWoS-S、InFO-PoP 與玻璃核心基板在迴焊溫度下的 Smile／Cry 翹曲量，並對照 JEITA ED-7306 依焊球間距訂的上限。',
    summaryEn: 'Simulate Smile/Cry warpage deflection across temperature for CoWoS-S, InFO-PoP, and Glass TGV against the pitch-based limits in JEITA ED-7306.',
    assumptionZh: '雙層片彈性近似，把晶粒當成和封裝一樣大，也沒有補強環與底部填膠，因此會高估翹曲。上限取自 JEITA ED-7306，依假設的焊球間距而定。',
    assumptionEn: 'Elastic bi-layer approximation that treats the die as large as the package, with no stiffener or underfill, so it overestimates warpage. Limits come from JEITA ED-7306 for the assumed ball pitch.',
    keywordsZh: '封裝 翹曲 Warpage CoWoS InFO 玻璃基板 迴焊 CTE Smile Cry JEITA',
    keywordsEn: 'warpage packaging cowos info glass tgv cte reflow smile cry jeita'
  },
  {
    id: 'fab_facilities',
    category: 'fab_ops',
    chapterId: 'ch01',
    route: '#labs/sim/fab_facilities',
    launchKey: 'sim:fab_facilities',
    icon: 'fab',
    titleZh: '晶圓廠廠務 UPW、特氣與電力遙測控制台',
    titleEn: 'Fab Facilities UPW, Bulk Gas & UPS Telemetry',
    summaryZh: '監控超純水電阻率、大宗特氣純度、酸鹼洗滌塔與雙迴路不斷電系統指標，支援即時異常注入演練。',
    summaryEn: 'Monitor UPW resistivity, specialty gases, exhaust scrubbers, and dual-feed UPS telemetry with excursion injection.',
    assumptionZh: '讀值、界限與異常情境都是人工訂定的教學示例，不是即時資料。',
    assumptionEn: 'Readings, limits and excursions are hand-set teaching examples, not live data.',
    keywordsZh: '廠務 超純水 UPW 特氣 洗滌塔 UPS 遙測 異常警報',
    keywordsEn: 'facilities upw bulk gas scrubber ups telemetry alarm'
  },
  {
    id: 'fab_dispatching',
    category: 'fab_ops',
    chapterId: 'ch23',
    route: '#labs/sim/fab_dispatching',
    launchKey: 'sim:fab_dispatching',
    icon: 'dispatch',
    titleZh: '晶圓廠動態派工、Q-Time 插隊與爐管組批模擬器',
    titleEn: 'Fab Dispatching, Q-Time & Furnace Batching',
    summaryZh: '模擬臨界比率 CR 計算、Q-Time 逾時強行插隊搶佔與同配方晶圓批次爐管最大裝載量優化。',
    summaryEn: 'Simulate Critical Ratio lot prioritization, Q-Time emergency preemption, and recipe-matched furnace batch grouping.',
    assumptionZh: '批號、交期與等待時間是示例，派工規則經過簡化。',
    assumptionEn: 'Lot numbers, due dates and waits are examples, and the dispatch rules are simplified.',
    keywordsZh: '派工 排程 CR 臨界比率 Q-Time 爐管 組批 MES',
    keywordsEn: 'dispatching critical ratio q-time furnace batching scheduling mes'
  },
  {
    id: 'queueing_sim',
    category: 'fab_ops',
    chapterId: 'ch23',
    route: '#labs/sim/queueing_sim',
    launchKey: 'sim:queueing_sim',
    icon: 'clock',
    titleZh: 'Kingman VUT 與 Little 定律產線排隊模擬器',
    titleEn: 'Kingman VUT & Little’s Law Queueing Simulator',
    summaryZh: '觀察機台稼動率逼近 88% 以上時，排隊等待時間與在製品 WIP 沿曲棍球棒曲線指數暴增之現象。',
    summaryEn: 'Visualize the hockey-stick explosion of queue time and WIP as tool utilization passes 88% under Kingman VUT.',
    assumptionZh: '單一工站、機台相同、不停機也不重工；多台時用 G/G/m 近似式。產出率由稼動率、機台數與加工時間算出，不另外指定。',
    assumptionEn: 'One station with identical tools, no downtime and no rework; several tools use the G/G/m approximation. Throughput follows from utilization, tool count and process time rather than being set separately.',
    keywordsZh: '排隊理論 Kingman Little WIP 稼動率 週期時間 瓶頸',
    keywordsEn: 'queueing kingman little law wip utilization cycle time bottleneck'
  },
  {
    id: 'imc_growth',
    category: 'reliability_pkg',
    chapterId: 'ch20',
    route: '#labs/sim/imc_growth',
    launchKey: 'sim:imc_growth',
    icon: 'bumps',
    titleZh: '微凸塊介面金屬化合物 IMC 與孔洞模擬器',
    titleEn: 'Micro-Bump IMC Growth & Kirkendall Void Simulator',
    summaryZh: '計算 Cu-Sn、Cu-Ni-Sn 與 Cu-Cu 混合鍵合之介金屬化合物厚度生長、純錫消耗比例與柯肯達爾孔洞脆裂風險。',
    summaryEn: 'Model Cu6Sn5/Cu3Sn intermetallic growth, micro-bump solder consumption, and Kirkendall void shear-strength risk.',
    assumptionZh: '擴散控制的 √t 生長，兩相比例固定；活化能與孔洞門檻是代表值。銅對銅直接鍵合沒有錫，因此沒有 IMC。',
    assumptionEn: 'Diffusion-controlled √t growth with a fixed split between the two phases; activation energies and void thresholds are representative. Direct copper bonding has no solder, so no IMC forms.',
    keywordsZh: '微凸塊 IMC 介金屬化合物 柯肯達爾孔洞 混合鍵合 Cu-Sn',
    keywordsEn: 'imc intermetallic micro-bump kirkendall void solder hybrid bonding'
  },
  {
    id: 'signal_reading',
    category: 'yield_wat',
    chapterId: 'ch17',
    route: '#labs/sim/signal_reading',
    launchKey: 'sim:signal_reading',
    icon: 'control-limit',
    titleZh: 'SPC 管制圖訊號判讀實驗室',
    titleEn: 'SPC Control Chart Signal Reading Lab',
    summaryZh: '逐點展開基準波動、單點越界與連續同側偏移示例，練習區分圖形訊號與現場異常處置權責。',
    summaryEn: 'Step through baseline, single-point out-of-control, and consecutive run-shift traces to practice SPC signal reading.',
    assumptionZh: '管制圖是合成示例，用來練習判讀。',
    assumptionEn: 'Charts are synthetic examples for reading practice.',
    keywordsZh: 'SPC 管制圖 訊號判讀 單點越界 連續偏移 OCAP',
    keywordsEn: 'spc control chart signal reading out of control run shift'
  }
]);

// 實驗室自己的五個入口；names 是讀者會打的說法，查到就排在最前面（4.3.0）
const LABS_PAGES = Object.freeze([
  {
    id: 'page-labs', route: '#labs',
    titleZh: '互動實驗室首頁', titleEn: 'Engineering Labs home',
    summaryZh: '21 座互動模擬器、章節工具、知識拓撲與研習筆記的總入口。', summaryEn: 'The entry point for 21 simulators, chapter tools, the topology tree and your notebook.',
    namesZh: '實驗室、工程實驗室、互動實驗室、模擬器、labs、lab', namesEn: 'labs、lab、engineering labs、simulator、simulators'
  },
  {
    id: 'page-tools', route: '#labs/tools',
    titleZh: '28 章工具箱', titleEn: '28-chapter toolkit',
    summaryZh: '每一章的物理速算器、OCAP 決策樹與隨堂快測。', summaryEn: 'The calculator, OCAP decision tree and quick quiz for every chapter.',
    namesZh: '工具、工具箱、章節工具、速算器、計算器、隨堂快測、測驗、OCAP、OCAP 決策樹、8D', namesEn: 'tools、toolkit、calculator、calculators、quiz、quizzes、OCAP、OCAP drill、8D'
  },
  {
    id: 'page-wrong', route: '#labs/wrong-review',
    titleZh: '錯題複習', titleEn: 'Wrong-question review',
    summaryZh: '快測答錯的題目集中在這裡重做，並可回到課文段落。', summaryEn: 'Retry the quiz questions you missed and jump back to the text.',
    namesZh: '錯題、錯題複習、錯題本、複習', namesEn: 'wrong answers、wrong questions、wrong question review、review'
  },
  {
    id: 'page-topology', route: '#labs/topology',
    titleZh: '知識拓撲：先修與延伸章節', titleEn: 'Knowledge topology: prerequisites and next chapters',
    summaryZh: '28 章的先後關係圖，並顯示每章的學習狀態。', summaryEn: 'How the 28 chapters depend on each other, with your status for each.',
    namesZh: '知識拓撲、技能樹、學習路徑、先修、學習地圖', namesEn: 'topology、knowledge topology、skill tree、learning path、prerequisites'
  },
  {
    id: 'page-notebook', route: '#labs/notebook',
    titleZh: '研習筆記與備份', titleEn: 'Notebook and backup',
    summaryZh: '所有章節筆記與螢光劃記；可匯出 Markdown、備份或還原學習紀錄。', summaryEn: 'All chapter notes and highlights; export Markdown, back up or restore your records.',
    namesZh: '筆記、我的筆記、研習筆記、劃記、螢光筆、備份、還原、匯出、匯入', namesEn: 'notes、my notes、notebook、highlights、backup、restore、export、import'
  }
]);

const CHAPTER_LABEL_MAP = new Map(CHAPTER_CATALOG.map(ch => [ch.id, ch]));

export function getSimulatorMeta(id) {
  return LABS_SIMULATORS.find(item => item.id === id) || null;
}

/**
 * Build searchable catalog covering the 5 #labs pages, 21 simulators, 28 calculators, and 28 OCAP trees.
 * @param {'zh'|'en'} [lang='zh']
 */
export function getLabsSearchCatalog(lang = 'zh') {
  const isEn = lang === 'en';
  const items = LABS_PAGES.map(page => ({
    id: page.id,
    kind: 'page',
    launchKey: `page:${page.route}`,
    route: page.route,
    chapterId: '',
    badge: isEn ? 'Labs' : '實驗室',
    title: isEn ? page.titleEn : page.titleZh,
    subtitle: isEn ? page.summaryEn : page.summaryZh,
    names: (isEn ? page.namesEn : page.namesZh).split('、'),
    searchText: isEn ? page.namesEn : page.namesZh
  }));

  for (const sim of LABS_SIMULATORS) {
    const ch = CHAPTER_LABEL_MAP.get(sim.chapterId);
    const chName = ch ? (isEn ? ch.shortTitleEn : ch.shortTitle) : sim.chapterId.toUpperCase();
    items.push({
      id: sim.id,
      kind: 'simulator',
      launchKey: sim.launchKey,
      route: sim.route,
      chapterId: sim.chapterId,
      badge: isEn ? 'Simulator' : '工程模擬器',
      title: isEn ? sim.titleEn : sim.titleZh,
      subtitle: `${isEn ? sim.summaryEn : sim.summaryZh} (${chName})`,
      searchText: isEn
        ? `${sim.titleEn} ${sim.summaryEn} ${sim.keywordsEn} ${sim.chapterId} ${chName}`
        : `${sim.titleZh} ${sim.summaryZh} ${sim.keywordsZh} ${sim.chapterId} ${chName}`
    });
  }

  for (const [chId, calc] of Object.entries(PHYSICS_CALCULATORS)) {
    const ch = CHAPTER_LABEL_MAP.get(chId);
    const chLabel = chId.startsWith('ch')
      ? `${isEn ? 'CH' : '第'} ${chId.slice(2)}${isEn ? '' : ' 章'}`
      : (isEn ? (ch?.shortTitleEn || chId) : (ch?.shortTitle || chId));
    items.push({
      id: `calc-${chId}`,
      kind: 'calculator',
      launchKey: `calc:${chId}`,
      route: `#${chId}`,
      chapterId: chId,
      badge: isEn ? 'Physics Sandbox' : '物理速算器',
      title: isEn ? calc.titleEn : calc.titleZh,
      subtitle: `${chLabel} · ${isEn ? calc.descriptionEn : calc.descriptionZh}`,
      searchText: isEn
        ? `${calc.titleEn} ${calc.descriptionEn} ${chId} ${ch?.shortTitleEn || ''} calculator physics sandbox`
        : `${calc.titleZh} ${calc.descriptionZh} ${chId} ${ch?.shortTitle || ''} 物理 速算器 計算器 沙盒`
    });
  }

  for (const [chId, ocap] of Object.entries(OCAP_TREES)) {
    const ch = CHAPTER_LABEL_MAP.get(chId);
    const chLabel = chId.startsWith('ch')
      ? `${isEn ? 'CH' : '第'} ${chId.slice(2)}${isEn ? '' : ' 章'}`
      : (isEn ? (ch?.shortTitleEn || chId) : (ch?.shortTitle || chId));
    items.push({
      id: `ocap-${chId}`,
      kind: 'ocap',
      launchKey: `ocap:${chId}`,
      route: `#${chId}`,
      chapterId: chId,
      badge: isEn ? 'OCAP Decision' : 'OCAP 決策樹',
      title: isEn ? ocap.titleEn : ocap.titleZh,
      subtitle: `${chLabel} · ${isEn ? ocap.triggerEn : ocap.triggerZh}`,
      searchText: isEn
        ? `${ocap.titleEn} ${ocap.triggerEn} ${ocap.rcaEn} ${chId} ${ch?.shortTitleEn || ''} ocap drill 8d`
        : `${ocap.titleZh} ${ocap.triggerZh} ${ocap.rcaZh} ${chId} ${ch?.shortTitle || ''} OCAP 異常 決策樹 演練 8D`
    });
  }

  return items;
}
