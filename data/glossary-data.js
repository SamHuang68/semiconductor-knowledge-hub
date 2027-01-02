/**
 * glossary-data.js
 * 附錄 A 術語總表 (252 條目) 與 附錄 B 現場行話 (43 條目)（中英對照雙語版）
 */
export const GLOSSARY_DATA = [
  {
    "en": "Activation",
    "abbr": "",
    "zh": "活化",
    "desc": "透過退火讓植入的雜質原子進入晶格位置、開始導電",
    "descZh": "透過退火讓植入的雜質原子進入晶格位置、開始導電",
    "descEn": "Annealing that moves implanted impurity atoms into lattice sites so they start to conduct",
    "chapter": "7"
  },
  {
    "en": "Advanced Process Control",
    "abbr": "APC",
    "zh": "先進製程控制",
    "desc": "R2R、FDC 等自動化製程控制方法的統稱（結合 EWMA 批次間回饋控制律 z_t = λy_t + (1-λ)z_{t-1} 與 FDC 多變量馬氏距離 T²，實現百萬片晶圓自動穩態補償）",
    "descZh": "R2R、FDC 等自動化製程控制方法的統稱（結合 EWMA 批次間回饋控制律 z_t = λy_t + (1-λ)z_{t-1} 與 FDC 多變量馬氏距離 T²，實現百萬片晶圓自動穩態補償）",
    "descEn": "Umbrella term for automatic process control methods such as R2R and FDC (combines EWMA Run-to-Run feedback z_t = λy_t + (1-λ)z_{t-1} and multivariate FDC Mahalanobis T² for automated lot-to-lot trim)",
    "chapter": "17"
  },
  {
    "en": "After Develop Inspection",
    "abbr": "ADI",
    "zh": "顯影後檢查",
    "desc": "微影完成後量測線寬、對準與缺陷",
    "descZh": "微影完成後量測線寬、對準與缺陷",
    "descEn": "Measurement of line width, overlay and defects after lithography",
    "chapter": "4"
  },
  {
    "en": "After Etch Inspection",
    "abbr": "AEI",
    "zh": "蝕刻後檢查",
    "desc": "蝕刻完成後量測線寬與缺陷",
    "descZh": "蝕刻完成後量測線寬與缺陷",
    "descEn": "Measurement of line width and defects after etching",
    "chapter": "6"
  },
  {
    "en": "Alignment Mark",
    "abbr": "",
    "zh": "對準記號",
    "desc": "前一層留下、供曝光機確認位置的圖形",
    "descZh": "前一層留下、供曝光機確認位置的圖形",
    "descEn": "A pattern left by a previous layer that the scanner uses to find the right position",
    "chapter": "4、15"
  },
  {
    "en": "Angstrom",
    "abbr": "Å",
    "zh": "埃",
    "desc": "0.1 奈米，部分新世代節點的命名單位",
    "descZh": "0.1 奈米，部分新世代節點的命名單位",
    "descEn": "0.1 nm; the unit used to name some new-generation process nodes",
    "chapter": "14"
  },
  {
    "en": "Anisotropic",
    "abbr": "",
    "zh": "非等向",
    "desc": "主要往單一方向進行的蝕刻",
    "descZh": "主要往單一方向進行的蝕刻",
    "descEn": "Etching that proceeds mainly in one direction",
    "chapter": "6"
  },
  {
    "en": "Anneal",
    "abbr": "",
    "zh": "退火",
    "desc": "加熱修復晶格並活化雜質",
    "descZh": "加熱修復晶格並活化雜質",
    "descEn": "Heating that repairs the crystal lattice and activates impurities",
    "chapter": "7"
  },
  {
    "en": "Ashing",
    "abbr": "",
    "zh": "去光阻（灰化）",
    "desc": "用氧電漿去除光阻",
    "descZh": "用氧電漿去除光阻",
    "descEn": "Removing photoresist with an oxygen plasma",
    "chapter": "6"
  },
  {
    "en": "Aspect Ratio",
    "abbr": "",
    "zh": "深寬比",
    "desc": "孔洞或溝槽的深度與寬度之比",
    "descZh": "孔洞或溝槽的深度與寬度之比",
    "descEn": "The ratio of the depth of a hole or trench to its width",
    "chapter": "6、13"
  },
  {
    "en": "Atomic Layer Deposition",
    "abbr": "ALD",
    "zh": "原子層沉積",
    "desc": "一次只長一層原子、極均勻的沉積方法（提供 ~100% 保形階梯覆蓋，用於 HKMG 氧化鉿、GAA 360° 環繞閘極、DRAM 高深寬比 ZAZ 電容與 SADP/SAQP 間隔壁）（遵循 Langmuir 自限飽和律，在深寬比 AR = L/d 的深孔中所需脈衝擴散時間與 (L/d)² 成正比）",
    "descZh": "一次只長一層原子、極均勻的沉積方法（提供 ~100% 保形階梯覆蓋，用於 HKMG 氧化鉿、GAA 360° 環繞閘極、DRAM 高深寬比 ZAZ 電容與 SADP/SAQP 間隔壁）（遵循 Langmuir 自限飽和律，在深寬比 AR = L/d 的深孔中所需脈衝擴散時間與 (L/d)² 成正比）",
    "descEn": "A deposition method that grows one atomic layer at a time, extremely uniform (delivering ~100% atomic step coverage for HKMG HfO₂, GAA 360° gates, DRAM high-aspect ZAZ capacitors, and SADP/SAQP spacers) (follows self-limiting Langmuir saturation where precursor diffusion time into high-AR holes scales as (L/d)²)",
    "chapter": "5"
  },
  {
    "en": "Automated Material Handling System",
    "abbr": "AMHS",
    "zh": "自動物料搬運系統",
    "desc": "由天車與倉儲組成，自動搬運晶圓盒",
    "descZh": "由天車與倉儲組成，自動搬運晶圓盒",
    "descEn": "Overhead vehicles and stockers that move wafer carriers automatically",
    "chapter": "1、23"
  },
  {
    "en": "Automatic Defect Classification",
    "abbr": "ADC",
    "zh": "自動缺陷分類",
    "desc": "利用深度學習影像模型自動區分微粒、刮傷、微橋接與假缺陷，加速線上複檢與異常攔截",
    "descZh": "利用深度學習影像模型自動區分微粒、刮傷、微橋接與假缺陷，加速線上複檢與異常攔截",
    "descEn": "Using deep-learning vision models to separate particles, scratches, micro-bridges and nuisance artifacts during inline inspection and SEM review",
    "chapter": "15、16、23"
  },
  {
    "en": "Back End of Line",
    "abbr": "BEOL",
    "zh": "後段製程",
    "desc": "晶圓廠內製作多層金屬導線的階段",
    "descZh": "晶圓廠內製作多層金屬導線的階段",
    "descEn": "The stage inside the fab that builds the multilevel metal wiring",
    "chapter": "11"
  },
  {
    "en": "Backside Power Delivery",
    "abbr": "",
    "zh": "背面供電",
    "desc": "把電源導線做在晶圓背面（涵蓋 Intel PowerVia [nTSV]、TSMC Super PowerRail [SPR 背面直接接觸] 與 Samsung BSPDN [埋入式電源軌 BPR]）",
    "descZh": "把電源導線做在晶圓背面（涵蓋 Intel PowerVia [nTSV]、TSMC Super PowerRail [SPR 背面直接接觸] 與 Samsung BSPDN [埋入式電源軌 BPR]）",
    "descEn": "Building the power wiring on the back of the wafer (spanning Intel PowerVia [nTSV], TSMC Super PowerRail [SPR direct backside contact], and Samsung BSPDN [buried power rail])",
    "chapter": "12"
  },
  {
    "en": "Bad Block Management",
    "abbr": "",
    "zh": "壞區塊管理",
    "desc": "標記並避開 NAND 中無法使用的區塊",
    "descZh": "標記並避開 NAND 中無法使用的區塊",
    "descEn": "Marking and avoiding unusable blocks in NAND",
    "chapter": "24"
  },
  {
    "en": "Ball Grid Array",
    "abbr": "BGA",
    "zh": "球柵陣列",
    "desc": "底部布滿錫球的封裝形式（涵蓋 PBGA、採用 ABF 載板的 FCBGA 覆晶球柵陣列、採用 BT 載板的 FCCSP 與無錫球的 LGA / PGA 陣列封裝）",
    "descZh": "底部布滿錫球的封裝形式（涵蓋 PBGA、採用 ABF 載板的 FCBGA 覆晶球柵陣列、採用 BT 載板的 FCCSP 與無錫球的 LGA / PGA 陣列封裝）",
    "descEn": "A package with solder balls covering its bottom (spanning PBGA, ABF-based FCBGA, BT-based FCCSP, and land/pin grid arrays LGA / PGA)",
    "chapter": "20"
  },
  {
    "en": "Barrier Layer",
    "abbr": "",
    "zh": "阻障層",
    "desc": "防止銅擴散到絕緣層與矽中的薄層",
    "descZh": "防止銅擴散到絕緣層與矽中的薄層",
    "descEn": "A thin layer that keeps copper from diffusing into insulators and silicon",
    "chapter": "10"
  },
  {
    "en": "Batch Tool",
    "abbr": "",
    "zh": "批次式機台",
    "desc": "一次處理多片晶圓的機台，例如爐管",
    "descZh": "一次處理多片晶圓的機台，例如爐管",
    "descEn": "A tool that processes many wafers at once, such as a furnace",
    "chapter": "1、5"
  },
  {
    "en": "Bathtub Curve",
    "abbr": "",
    "zh": "浴缸曲線",
    "desc": "失效率隨時間變化的曲線，兩端高、中間低",
    "descZh": "失效率隨時間變化的曲線，兩端高、中間低",
    "descEn": "The curve of failure rate over time, high at both ends and low in the middle",
    "chapter": "22"
  },
  {
    "en": "Bias Temperature Instability",
    "abbr": "BTI",
    "zh": "偏壓溫度不穩定性",
    "desc": "高溫與電壓讓 Vt 隨時間漂移",
    "descZh": "高溫與電壓讓 Vt 隨時間漂移",
    "descEn": "Vt drift over time caused by high temperature and voltage",
    "chapter": "22"
  },
  {
    "en": "Bin",
    "abbr": "",
    "zh": "分類",
    "desc": "測試後依結果把晶粒分成的類別",
    "descZh": "測試後依結果把晶粒分成的類別",
    "descEn": "The category a die is sorted into after testing",
    "chapter": "19"
  },
  {
    "en": "Binning",
    "abbr": "",
    "zh": "分級",
    "desc": "依速度或功耗把同一種晶片分成不同等級",
    "descZh": "依速度或功耗把同一種晶片分成不同等級",
    "descEn": "Sorting chips of the same type into grades by speed or power",
    "chapter": "22、24"
  },
  {
    "en": "Bit Line",
    "abbr": "",
    "zh": "位元線",
    "desc": "記憶陣列中負責讀寫資料的導線",
    "descZh": "記憶陣列中負責讀寫資料的導線",
    "descEn": "The wire in a memory array that carries data for reading and writing",
    "chapter": "13"
  },
  {
    "en": "Bond Pad",
    "abbr": "Pad",
    "zh": "焊墊",
    "desc": "晶片上供測試探針與封裝連接的金屬接點",
    "descZh": "晶片上供測試探針與封裝連接的金屬接點",
    "descEn": "A metal contact on the chip for test probes and package connections",
    "chapter": "11、19、20"
  },
  {
    "en": "Bump",
    "abbr": "",
    "zh": "凸塊",
    "desc": "覆晶封裝中連接晶粒與基板的金屬凸點",
    "descZh": "覆晶封裝中連接晶粒與基板的金屬凸點",
    "descEn": "A raised metal contact that connects a flip-chip die to the substrate",
    "chapter": "20、21"
  },
  {
    "en": "Burn-in",
    "abbr": "",
    "zh": "預燒",
    "desc": "在高溫與較高電壓下運作，篩除早期失效",
    "descZh": "在高溫與較高電壓下運作，篩除早期失效",
    "descEn": "Running chips at high temperature and voltage to screen out early failures",
    "chapter": "22"
  },
  {
    "en": "Cap Layer",
    "abbr": "",
    "zh": "覆蓋層",
    "desc": "銅 CMP 後蓋在銅表面、防止氧化與擴散的薄膜",
    "descZh": "銅 CMP 後蓋在銅表面、防止氧化與擴散的薄膜",
    "descEn": "A thin film covering copper after CMP to prevent oxidation and diffusion",
    "chapter": "10"
  },
  {
    "en": "CD-SEM",
    "abbr": "",
    "zh": "線寬量測電子顯微鏡",
    "desc": "用電子顯微鏡從上方量測線寬",
    "descZh": "用電子顯微鏡從上方量測線寬",
    "descEn": "An electron microscope that measures line width from above",
    "chapter": "15"
  },
  {
    "en": "Chamber",
    "abbr": "",
    "zh": "腔體",
    "desc": "機台中實際進行製程的密閉空間",
    "descZh": "機台中實際進行製程的密閉空間",
    "descEn": "The enclosed space inside a tool where processing takes place",
    "chapter": "6"
  },
  {
    "en": "Channel",
    "abbr": "",
    "zh": "通道",
    "desc": "電晶體中源極與汲極之間、受閘極控制的區域",
    "descZh": "電晶體中源極與汲極之間、受閘極控制的區域",
    "descEn": "The region of a transistor between source and drain, controlled by the gate",
    "chapter": "2"
  },
  {
    "en": "Channel Hole",
    "abbr": "",
    "zh": "通道孔",
    "desc": "3D NAND 中貫穿整個堆疊的垂直孔",
    "descZh": "3D NAND 中貫穿整個堆疊的垂直孔",
    "descEn": "In 3D NAND, a vertical hole through the entire stack",
    "chapter": "13"
  },
  {
    "en": "Channeling",
    "abbr": "",
    "zh": "通道效應",
    "desc": "離子沿著晶格的空隙鑽得太深的現象",
    "descZh": "離子沿著晶格的空隙鑽得太深的現象",
    "descEn": "Ions traveling too deep along open paths in the crystal lattice",
    "chapter": "7"
  },
  {
    "en": "Chemical Mechanical Planarization",
    "abbr": "CMP",
    "zh": "化學機械研磨",
    "desc": "結合化學與機械作用，把表面磨平或去除多餘材料（移除率遵循 Preston 方程 MRR = Kp·P·V，於 3D 無凸塊混合鍵合須控制介電質 Ra < 0.2 nm 與銅墊碟化 1–3 nm）（遵循 Preston 摩擦磨耗律 RR = Kp·P·V，須嚴控寬銅溝 Dishing < 15 nm，並於 3D 混合鍵合將銅凹盤控制在 1.0–2.5 nm）",
    "descZh": "結合化學與機械作用，把表面磨平或去除多餘材料（移除率遵循 Preston 方程 MRR = Kp·P·V，於 3D 無凸塊混合鍵合須控制介電質 Ra < 0.2 nm 與銅墊碟化 1–3 nm）（遵循 Preston 摩擦磨耗律 RR = Kp·P·V，須嚴控寬銅溝 Dishing < 15 nm，並於 3D 混合鍵合將銅凹盤控制在 1.0–2.5 nm）",
    "descEn": "Combining chemical and mechanical action to flatten a surface or remove excess material (governed by Preston’s law MRR = Kp·P·V; 3D Cu-Cu hybrid bonding requires dielectric Ra < 0.2 nm and 1–3 nm Cu recess) (governed by Preston's law RR = Kp·P·V; requires dummy fill to suppress dishing < 15 nm and 1.0–2.5 nm Cu recess for 3D hybrid bonding)",
    "chapter": "8"
  },
  {
    "en": "Chemical Vapor Deposition",
    "abbr": "CVD",
    "zh": "化學氣相沉積",
    "desc": "讓氣體在晶圓表面反應形成薄膜",
    "descZh": "讓氣體在晶圓表面反應形成薄膜",
    "descEn": "Forming a film by reacting gases on the wafer surface",
    "chapter": "5"
  },
  {
    "en": "Chip Probing",
    "abbr": "CP",
    "zh": "晶圓針測",
    "desc": "在晶圓上逐顆測試晶粒的功能",
    "descZh": "在晶圓上逐顆測試晶粒的功能",
    "descEn": "Testing the function of each die on the wafer; also called wafer sort",
    "chapter": "19"
  },
  {
    "en": "Chiplet",
    "abbr": "",
    "zh": "小晶片",
    "desc": "把大型晶片拆成多顆功能獨立的小晶片（涵蓋 UCIe [Standard / Advanced / 3D]、BoW、AIB 等互連標準與 2.5D/3D/3.5D 異質整合）",
    "descZh": "把大型晶片拆成多顆功能獨立的小晶片（涵蓋 UCIe [Standard / Advanced / 3D]、BoW、AIB 等互連標準與 2.5D/3D/3.5D 異質整合）",
    "descEn": "One of several smaller, independent chips that together replace one large chip (enabled by UCIe [Standard / Advanced / 3D], BoW, AIB standards and 2.5D/3D/3.5D integration)",
    "chapter": "21"
  },
  {
    "en": "Cleanroom",
    "abbr": "",
    "zh": "無塵室（潔淨室）",
    "desc": "嚴格控制微粒與環境的生產空間（前段微影與 3D SoIC 無凸塊混合鍵合區須達 ISO Class 1–3 極致潔淨度，搭配 FFU/ULPA 垂直層流、FOUP 迷你環境與 18.2 MΩ·cm 超純水）",
    "descZh": "嚴格控制微粒與環境的生產空間（前段微影與 3D SoIC 無凸塊混合鍵合區須達 ISO Class 1–3 極致潔淨度，搭配 FFU/ULPA 垂直層流、FOUP 迷你環境與 18.2 MΩ·cm 超純水）",
    "descEn": "A production space with strict control of particles and environment (critical lithography and 3D SoIC Cu-Cu hybrid bonding bays enforce ISO Class 1–3 cleanliness via FFU/ULPA laminar flow, FOUP mini-environments, and 18.2 MΩ·cm UPW)",
    "chapter": "1"
  },
  {
    "en": "Commonality Analysis",
    "abbr": "",
    "zh": "共通性分析",
    "desc": "找出異常晶圓共同經過的機台、腔體或時間",
    "descZh": "找出異常晶圓共同經過的機台、腔體或時間",
    "descEn": "Finding the tools, chambers or time periods that abnormal wafers have in common",
    "chapter": "16、23"
  },
  {
    "en": "Complementary FET",
    "abbr": "CFET",
    "zh": "互補式場效電晶體",
    "desc": "將 NMOS 與 PMOS 垂直堆疊於同一單元面積內的 3D 電晶體架構，突破水平並排的軌道高度縮減極限",
    "descZh": "將 NMOS 與 PMOS 垂直堆疊於同一單元面積內的 3D 電晶體架構，突破水平並排的軌道高度縮減極限",
    "descEn": "A 3D transistor architecture that stacks NMOS and PMOS vertically in the same footprint to shrink standard-cell track height beyond planar side-by-side limits",
    "chapter": "12"
  },
  {
    "en": "Complementary Metal-Oxide-Semiconductor",
    "abbr": "CMOS",
    "zh": "互補式金屬氧化物半導體",
    "desc": "NMOS 與 PMOS 成對使用的電路技術",
    "descZh": "NMOS 與 PMOS 成對使用的電路技術",
    "descEn": "Circuit technology that uses NMOS and PMOS in pairs",
    "chapter": "2、11"
  },
  {
    "en": "Contact",
    "abbr": "",
    "zh": "接觸窗",
    "desc": "連接電晶體與第一層金屬的金屬孔",
    "descZh": "連接電晶體與第一層金屬的金屬孔",
    "descEn": "A metal-filled hole connecting a transistor to the first metal layer",
    "chapter": "10、11"
  },
  {
    "en": "Contacted Poly Pitch",
    "abbr": "CPP",
    "zh": "閘極間距",
    "desc": "相鄰兩個閘極之間的距離",
    "descZh": "相鄰兩個閘極之間的距離",
    "descEn": "The distance between two neighboring gates",
    "chapter": "14"
  },
  {
    "en": "Control Limit",
    "abbr": "",
    "zh": "管制界限",
    "desc": "根據製程平常的表現算出的範圍，用來判斷製程是否異常",
    "descZh": "根據製程平常的表現算出的範圍，用來判斷製程是否異常",
    "descEn": "A range calculated from normal process behavior, used to judge whether the process is abnormal",
    "chapter": "17"
  },
  {
    "en": "Critical Dimension",
    "abbr": "CD",
    "zh": "關鍵尺寸",
    "desc": "圖形最需要控制的尺寸，例如線寬",
    "descZh": "圖形最需要控制的尺寸，例如線寬",
    "descEn": "The dimension of a pattern that most needs control, such as a line width",
    "chapter": "4、15"
  },
  {
    "en": "Cycle Time",
    "abbr": "",
    "zh": "生產週期",
    "desc": "一批晶圓從投片到完成所需的時間",
    "descZh": "一批晶圓從投片到完成所需的時間",
    "descEn": "How long a lot takes to go from wafer start to completion",
    "chapter": "1、11"
  },
  {
    "en": "Czochralski Method",
    "abbr": "CZ",
    "zh": "柴可拉斯基長晶法",
    "desc": "從熔融矽中拉出單晶晶棒的方法",
    "descZh": "從熔融矽中拉出單晶晶棒的方法",
    "descEn": "Pulling a single-crystal ingot out of molten silicon",
    "chapter": "3"
  },
  {
    "en": "Damascene",
    "abbr": "",
    "zh": "大馬士革製程",
    "desc": "先挖溝、再填金屬、最後研磨的導線做法（涵蓋 M0/M1 Co/Ru 局部互連、M4–M9 多孔 ULK 雙鑲嵌銅線至 M10+ 超厚全域銅線、RDL 與 3D 混合鍵合銅墊）",
    "descZh": "先挖溝、再填金屬、最後研磨的導線做法（涵蓋 M0/M1 Co/Ru 局部互連、M4–M9 多孔 ULK 雙鑲嵌銅線至 M10+ 超厚全域銅線、RDL 與 3D 混合鍵合銅墊）",
    "descEn": "Making wires by etching trenches, filling them with metal and polishing (spanning M0/M1 Co/Ru local interconnects, M4–M9 porous ULK dual-damascene Cu, up to M10+ ultra-thick global Cu, RDL, and 3D hybrid bond pads)",
    "chapter": "10"
  },
  {
    "en": "Days per Mask Layer",
    "abbr": "",
    "zh": "每層光罩天數",
    "desc": "生產週期除以光罩層數，用來比較生產效率",
    "descZh": "生產週期除以光罩層數，用來比較生產效率",
    "descEn": "Cycle time divided by the number of mask layers, used to compare efficiency",
    "chapter": "11"
  },
  {
    "en": "Deep Ultraviolet",
    "abbr": "DUV",
    "zh": "深紫外光",
    "desc": "248 nm 與 193 nm 的微影光源",
    "descZh": "248 nm 與 193 nm 的微影光源",
    "descEn": "The 248 nm and 193 nm lithography light sources",
    "chapter": "4"
  },
  {
    "en": "Defect",
    "abbr": "",
    "zh": "缺陷",
    "desc": "晶圓上任何不該出現的異常（依尺寸超過 1/2 特徵線寬即成致命缺陷 Killer Defect，並於晶圓圖呈現同心環、靶心、刮痕或光罩重複點等空間根因指紋）",
    "descZh": "晶圓上任何不該出現的異常（依尺寸超過 1/2 特徵線寬即成致命缺陷 Killer Defect，並於晶圓圖呈現同心環、靶心、刮痕或光罩重複點等空間根因指紋）",
    "descEn": "Any abnormality on a wafer that should not be there (becomes a Killer Defect when ≥ 1/2 minimum pitch, leaving spatial wafer-map signatures such as rings, bullseyes, scratches, or reticle repeaters)",
    "chapter": "15"
  },
  {
    "en": "Defect Review",
    "abbr": "",
    "zh": "複檢",
    "desc": "用電子顯微鏡拍攝缺陷近照並分類",
    "descZh": "用電子顯微鏡拍攝缺陷近照並分類",
    "descEn": "Taking close-up electron microscope images of defects and classifying them",
    "chapter": "15"
  },
  {
    "en": "Design of Experiments",
    "abbr": "DOE",
    "zh": "實驗設計",
    "desc": "系統化地同時改變多個因子，找出最佳條件",
    "descZh": "系統化地同時改變多個因子，找出最佳條件",
    "descEn": "Systematically changing several factors at once to find the best conditions",
    "chapter": "17"
  },
  {
    "en": "Design-Technology Co-Optimization",
    "abbr": "DTCO",
    "zh": "設計與製程共同最佳化",
    "desc": "同時調整設計與製程，提升密度與效能（涵蓋 SDB、Fin Depopulation、COAG、BPR 與背面供電 BSPDN，並進一步延伸為系統與製程協同最佳化 STCO 3D 小晶片異質整合）",
    "descZh": "同時調整設計與製程，提升密度與效能（涵蓋 SDB、Fin Depopulation、COAG、BPR 與背面供電 BSPDN，並進一步延伸為系統與製程協同最佳化 STCO 3D 小晶片異質整合）",
    "descEn": "Tuning design and process together to improve density and performance (encompassing SDB, Fin Depopulation, COAG, BPR, and BSPDN, and extending into System-Technology Co-Optimization STCO via 3D chiplet disaggregation)",
    "chapter": "14"
  },
  {
    "en": "Develop",
    "abbr": "",
    "zh": "顯影",
    "desc": "用顯影液溶掉不要的光阻，讓圖形出現",
    "descZh": "用顯影液溶掉不要的光阻，讓圖形出現",
    "descEn": "Dissolving the unwanted photoresist so that the pattern appears",
    "chapter": "4"
  },
  {
    "en": "Dicing",
    "abbr": "",
    "zh": "切割",
    "desc": "沿著切割道把晶圓切成晶粒",
    "descZh": "沿著切割道把晶圓切成晶粒",
    "descEn": "Cutting the wafer into dies along the scribe lines",
    "chapter": "20"
  },
  {
    "en": "Die",
    "abbr": "",
    "zh": "晶粒",
    "desc": "晶圓上一個個相同的電路單元",
    "descZh": "晶圓上一個個相同的電路單元",
    "descEn": "One of the identical circuit units on a wafer",
    "chapter": "0"
  },
  {
    "en": "Dishing",
    "abbr": "",
    "zh": "碟化",
    "desc": "寬金屬導線中央被磨得凹陷（在 BEOL 需靠假金屬填充壓低至 <15 nm；但在 3D Cu-Cu 混合鍵合 CMP 中，則必須將銅墊凹陷精準控制在 1–3 nm 以確保室溫介電質先鍵合、退火時銅膨脹熔合）",
    "descZh": "寬金屬導線中央被磨得凹陷（在 BEOL 需靠假金屬填充壓低至 <15 nm；但在 3D Cu-Cu 混合鍵合 CMP 中，則必須將銅墊凹陷精準控制在 1–3 nm 以確保室溫介電質先鍵合、退火時銅膨脹熔合）",
    "descEn": "The center of a wide metal line polished into a dip (minimized to <15 nm in BEOL via dummy fill, whereas in 3D Cu-Cu hybrid bonding CMP, Cu dishing recess is engineered to within 1–3 nm so dielectric bonds at RT before Cu expands during annealing)",
    "chapter": "8"
  },
  {
    "en": "Doping",
    "abbr": "",
    "zh": "摻雜",
    "desc": "刻意加入少量元素，改變半導體的導電特性",
    "descZh": "刻意加入少量元素，改變半導體的導電特性",
    "descEn": "Deliberately adding small amounts of elements to change how a semiconductor conducts",
    "chapter": "2"
  },
  {
    "en": "Dose",
    "abbr": "",
    "zh": "劑量",
    "desc": "離子佈植時單位面積植入的原子數量",
    "descZh": "離子佈植時單位面積植入的原子數量",
    "descEn": "The number of atoms implanted per unit area",
    "chapter": "7"
  },
  {
    "en": "Drain",
    "abbr": "",
    "zh": "汲極",
    "desc": "電晶體中電流流出的一端",
    "descZh": "電晶體中電流流出的一端",
    "descEn": "The terminal of a transistor where current flows out",
    "chapter": "2"
  },
  {
    "en": "Dry Etch",
    "abbr": "",
    "zh": "乾蝕刻",
    "desc": "用電漿進行的蝕刻（涵蓋 CCP/ICP RIE、3D NAND 300+ 層極低溫高深寬比蝕刻 Cryo-HAR、2.5D/3D TSV 波希法深矽蝕刻 Bosch DRIE 與 GAA 原子層蝕刻 ALE）",
    "descZh": "用電漿進行的蝕刻（涵蓋 CCP/ICP RIE、3D NAND 300+ 層極低溫高深寬比蝕刻 Cryo-HAR、2.5D/3D TSV 波希法深矽蝕刻 Bosch DRIE 與 GAA 原子層蝕刻 ALE）",
    "descEn": "Etching with a plasma (spanning CCP/ICP RIE, 300+ layer 3D NAND Cryo-HAR etch, 2.5D/3D TSV Bosch DRIE, and GAA Atomic Layer Etching ALE)",
    "chapter": "6"
  },
  {
    "en": "Dummy Fill",
    "abbr": "",
    "zh": "假圖形",
    "desc": "為了讓圖形密度均勻而加入的不通電圖形",
    "descZh": "為了讓圖形密度均勻而加入的不通電圖形",
    "descEn": "Non-functional patterns added to even out pattern density",
    "chapter": "8"
  },
  {
    "en": "Dummy Wafer",
    "abbr": "",
    "zh": "擋片",
    "desc": "用來填補機台空位或調整機台狀態的非產品晶圓",
    "descZh": "用來填補機台空位或調整機台狀態的非產品晶圓",
    "descEn": "A non-product wafer used to fill empty slots or condition a tool",
    "chapter": "3"
  },
  {
    "en": "Dynamic Random Access Memory",
    "abbr": "DRAM",
    "zh": "動態隨機存取記憶體",
    "desc": "以電容存放電荷、需要定期刷新的記憶體（正由傳統 6F² 1T1C 微縮演進至 4F² 垂直通道電晶體 VCT、IGZO 無電容 2T0C 與單石 3D DRAM，同時搭配 STT-MRAM / RRAM / FeRAM 構成完整記憶體譜系）",
    "descZh": "以電容存放電荷、需要定期刷新的記憶體（正由傳統 6F² 1T1C 微縮演進至 4F² 垂直通道電晶體 VCT、IGZO 無電容 2T0C 與單石 3D DRAM，同時搭配 STT-MRAM / RRAM / FeRAM 構成完整記憶體譜系）",
    "descEn": "Memory that stores charge in capacitors and must be refreshed regularly (evolving from 6F² 1T1C to 4F² Vertical Channel Transistor VCT, IGZO 2T0C, and monolithic 3D DRAM, alongside emerging STT-MRAM, RRAM, PCRAM, and HfO₂ FeRAM)",
    "chapter": "13、24"
  },
  {
    "en": "Early Failure",
    "abbr": "",
    "zh": "早期失效",
    "desc": "使用初期就發生的失效，可用預燒篩除",
    "descZh": "使用初期就發生的失效，可用預燒篩除",
    "descEn": "Failure early in use, which burn-in can screen out",
    "chapter": "22"
  },
  {
    "en": "Electromigration",
    "abbr": "EM",
    "zh": "電遷移",
    "desc": "電流長期推動金屬原子，造成導線斷裂（遵循 Black 方程 $MTTF \\propto J^{-n}\\exp(E_a/k_BT)$；先進製程透過 Co/Ru 選擇性金屬帽層與 Cu-Cu 3D 混合鍵合大幅提升抗 EM 能力）（平均失效時間遵循 Black 方程 MTTF = A·J^-n·exp(Ea/kT)，短導線則受 Blech 臨界乘積 (J·L)_crit 背應力保護）",
    "descZh": "電流長期推動金屬原子，造成導線斷裂（遵循 Black 方程 $MTTF \\propto J^{-n}\\exp(E_a/k_BT)$；先進製程透過 Co/Ru 選擇性金屬帽層與 Cu-Cu 3D 混合鍵合大幅提升抗 EM 能力）（平均失效時間遵循 Black 方程 MTTF = A·J^-n·exp(Ea/kT)，短導線則受 Blech 臨界乘積 (J·L)_crit 背應力保護）",
    "descEn": "Long-term current pushing metal atoms along until the wire breaks (governed by Black's equation $MTTF \\propto J^{-n}\\exp(E_a/k_BT)$; mitigated via selective Co/Ru capping and direct Cu-Cu 3D hybrid bonding) (mean time to failure follows Black’s law MTTF = A·J^-n·exp(Ea/kT), while short wires below the Blech limit (J·L)_crit are immortal)",
    "chapter": "10、22"
  },
  {
    "en": "Electroplating",
    "abbr": "",
    "zh": "電鍍",
    "desc": "在電鍍液中讓金屬沉積到晶圓上（藉由抑制劑、加速劑與整平劑實現由底向上無空洞超填 Superfilling，為雙鑲嵌銅導線、3D TSV 穿矽孔與微凸塊核心製程）",
    "descZh": "在電鍍液中讓金屬沉積到晶圓上（藉由抑制劑、加速劑與整平劑實現由底向上無空洞超填 Superfilling，為雙鑲嵌銅導線、3D TSV 穿矽孔與微凸塊核心製程）",
    "descEn": "Depositing metal onto the wafer in a plating bath (achieving bottom-up void-free superfilling via suppressor, accelerator, and leveler additives for dual-damascene Cu, 3D TSVs, and micro-bumps)",
    "chapter": "10"
  },
  {
    "en": "Electrostatic Discharge",
    "abbr": "ESD",
    "zh": "靜電放電",
    "desc": "靜電瞬間放電造成的損傷，也是可靠度測試項目",
    "descZh": "靜電瞬間放電造成的損傷，也是可靠度測試項目",
    "descEn": "Damage from a sudden static discharge; also a reliability test item",
    "chapter": "22"
  },
  {
    "en": "Endpoint Detection",
    "abbr": "",
    "zh": "終點偵測",
    "desc": "判斷蝕刻或研磨是否到達目標的方法",
    "descZh": "判斷蝕刻或研磨是否到達目標的方法",
    "descEn": "Methods that tell when etching or polishing has reached its target",
    "chapter": "6、8"
  },
  {
    "en": "Engineering Change Notice",
    "abbr": "ECN",
    "zh": "工程變更通知",
    "desc": "工廠內部的變更申請與審核流程",
    "descZh": "工廠內部的變更申請與審核流程",
    "descEn": "The fab's internal change request and approval process",
    "chapter": "18"
  },
  {
    "en": "Epitaxy",
    "abbr": "",
    "zh": "磊晶",
    "desc": "長出延續底層晶格的單晶薄膜",
    "descZh": "長出延續底層晶格的單晶薄膜",
    "descEn": "Growing a single-crystal film that continues the lattice underneath",
    "chapter": "5、12"
  },
  {
    "en": "Erosion",
    "abbr": "",
    "zh": "侵蝕",
    "desc": "導線密集的整個區域被磨得比周圍低",
    "descZh": "導線密集的整個區域被磨得比周圍低",
    "descEn": "A whole area of dense lines polished lower than its surroundings",
    "chapter": "8"
  },
  {
    "en": "Errata",
    "abbr": "",
    "zh": "勘誤表",
    "desc": "晶片已知問題與避開方法的清單",
    "descZh": "晶片已知問題與避開方法的清單",
    "descEn": "A list of a chip's known problems and their workarounds",
    "chapter": "24"
  },
  {
    "en": "Error Correction Code",
    "abbr": "ECC",
    "zh": "錯誤更正碼",
    "desc": "偵測並更正少量位元錯誤的編碼",
    "descZh": "偵測並更正少量位元錯誤的編碼",
    "descEn": "A code that detects and corrects a small number of bit errors",
    "chapter": "24"
  },
  {
    "en": "Etch Rate",
    "abbr": "",
    "zh": "蝕刻率",
    "desc": "單位時間內蝕刻的深度",
    "descZh": "單位時間內蝕刻的深度",
    "descEn": "How deep the etch goes per unit of time",
    "chapter": "6"
  },
  {
    "en": "Etch Stop Layer",
    "abbr": "",
    "zh": "蝕刻停止層",
    "desc": "讓蝕刻停在正確位置的耐蝕刻薄層",
    "descZh": "讓蝕刻停在正確位置的耐蝕刻薄層",
    "descEn": "An etch-resistant layer that makes etching stop in the right place",
    "chapter": "5、6"
  },
  {
    "en": "Exposure Field",
    "abbr": "Shot",
    "zh": "曝光區",
    "desc": "曝光機一次曝光的區域",
    "descZh": "曝光機一次曝光的區域",
    "descEn": "The area a scanner exposes in one shot",
    "chapter": "4、16"
  },
  {
    "en": "Extreme Ultraviolet",
    "abbr": "EUV",
    "zh": "極紫外光",
    "desc": "波長 13.5 nm 的微影光源（包含 0.33 NA 標準 EUV 與 0.55 NA High-NA EUV 非對稱 4×/8× 變形光學系統，推動 7nm 至 1.4nm 世代微縮）（依瑞利公式 HP = k₁·λ/NA 與 DOF = ±k₂·λ/NA²，0.55 NA High-NA EUV 解析度達 8 nm，焦深 ±15–20 nm，且須克服 91.8 eV 光子散粒雜訊）",
    "descZh": "波長 13.5 nm 的微影光源（包含 0.33 NA 標準 EUV 與 0.55 NA High-NA EUV 非對稱 4×/8× 變形光學系統，推動 7nm 至 1.4nm 世代微縮）（依瑞利公式 HP = k₁·λ/NA 與 DOF = ±k₂·λ/NA²，0.55 NA High-NA EUV 解析度達 8 nm，焦深 ±15–20 nm，且須克服 91.8 eV 光子散粒雜訊）",
    "descEn": "A 13.5 nm lithography light source (spanning 0.33 NA Low-NA EUV and 0.55 NA High-NA EUV with anamorphic 4×/8× optics driving scaling from 7nm down to 1.4nm) (governed by Rayleigh HP = k₁·λ/NA and DOF = ±k₂·λ/NA², reaching 8 nm resolution at 0.55 NA High-NA EUV while managing 91.8 eV photon shot noise)",
    "chapter": "4"
  },
  {
    "en": "Fab",
    "abbr": "",
    "zh": "晶圓廠",
    "desc": "製造晶圓的工廠",
    "descZh": "製造晶圓的工廠",
    "descEn": "A factory that makes wafers",
    "chapter": "1"
  },
  {
    "en": "Fabless",
    "abbr": "",
    "zh": "IC 設計公司",
    "desc": "只設計晶片、沒有自己工廠的公司",
    "descZh": "只設計晶片、沒有自己工廠的公司",
    "descEn": "A company that designs chips but has no factory of its own",
    "chapter": "0"
  },
  {
    "en": "Failure Analysis",
    "abbr": "FA",
    "zh": "故障分析",
    "desc": "找出晶片失效位置與原因的分析（先以 PEM / OBIRCH / 鎖相熱成像 LIT 進行非破壞性 3D 電性定位 EFA，再以 Ga⁺/Xe⁺ Plasma FIB 切片與 STEM/EELS 進行原子級物理分析 PFA）（嚴守「先非破壞性（Scan/LIT/EMMI/OBIRCH/3D X-Ray）、後破壞性（Plasma-FIB/TEM/EELS）」鐵律，於百億顆電晶體中精準鎖定奈米物理根因）",
    "descZh": "找出晶片失效位置與原因的分析（先以 PEM / OBIRCH / 鎖相熱成像 LIT 進行非破壞性 3D 電性定位 EFA，再以 Ga⁺/Xe⁺ Plasma FIB 切片與 STEM/EELS 進行原子級物理分析 PFA）（嚴守「先非破壞性（Scan/LIT/EMMI/OBIRCH/3D X-Ray）、後破壞性（Plasma-FIB/TEM/EELS）」鐵律，於百億顆電晶體中精準鎖定奈米物理根因）",
    "descEn": "Analysis that finds where and why a chip failed (combining non-destructive 3D Electrical Fault Isolation EFA via PEM, OBIRCH, and Lock-in Thermography LIT with atomic-scale Physical Failure Analysis PFA via Ga⁺/Xe⁺ Plasma FIB and STEM/EELS) (strictly follows non-destructive localization [Scan/LIT/EMMI/OBIRCH/3D X-Ray] prior to destructive FIB-TEM/EELS cross-sectioning)",
    "chapter": "16"
  },
  {
    "en": "Failures In Time",
    "abbr": "FIT",
    "zh": "—",
    "desc": "每十億個元件小時中發生的失效次數",
    "descZh": "每十億個元件小時中發生的失效次數",
    "descEn": "The number of failures per billion device-hours",
    "chapter": "22"
  },
  {
    "en": "Fan-Out Packaging",
    "abbr": "",
    "zh": "扇出型封裝",
    "desc": "用重佈線層把接點擴展到晶粒範圍外的封裝（涵蓋 InFO-RDL、3D 封裝體堆疊 InFO-PoP / InFO-3D、InFO-oS、晶圓級系統 InFO-SoW 與面板級 FO-PLP）",
    "descZh": "用重佈線層把接點擴展到晶粒範圍外的封裝（涵蓋 InFO-RDL、3D 封裝體堆疊 InFO-PoP / InFO-3D、InFO-oS、晶圓級系統 InFO-SoW 與面板級 FO-PLP）",
    "descEn": "A package that uses redistribution layers to spread contacts beyond the die area (spanning InFO-RDL, 3D package stacking InFO-PoP / InFO-3D, InFO-oS, wafer-scale InFO-SoW, and panel-level FO-PLP)",
    "chapter": "21"
  },
  {
    "en": "Fault Detection and Classification",
    "abbr": "FDC",
    "zh": "錯誤偵測與分類",
    "desc": "即時監控機台感測器數據、偵測異常的系統（即時串流機台每秒數十次感測器軌跡 SVID，透過多變量馬氏距離 Hotelling's T² 與 Q 殘差在晶圓出腔瞬間攔截微漏氣或電弧異常）",
    "descZh": "即時監控機台感測器數據、偵測異常的系統（即時串流機台每秒數十次感測器軌跡 SVID，透過多變量馬氏距離 Hotelling's T² 與 Q 殘差在晶圓出腔瞬間攔截微漏氣或電弧異常）",
    "descEn": "A system that monitors tool sensor data in real time to detect abnormalities (streams real-time tool sensor traces via SECS/GEM and Interface A, using multivariate Hotelling's T² and Q residuals to catch chamber drift instantly)",
    "chapter": "17"
  },
  {
    "en": "Fin Field-Effect Transistor",
    "abbr": "FinFET",
    "zh": "鰭式場效電晶體",
    "desc": "閘極從三面包覆鰭狀通道的電晶體",
    "descZh": "閘極從三面包覆鰭狀通道的電晶體",
    "descEn": "A transistor whose gate wraps a fin-shaped channel on three sides",
    "chapter": "12"
  },
  {
    "en": "Final Test",
    "abbr": "FT",
    "zh": "最終測試",
    "desc": "封裝後、出貨前的功能與電性測試",
    "descZh": "封裝後、出貨前的功能與電性測試",
    "descEn": "Functional and electrical testing after packaging and before shipment",
    "chapter": "22"
  },
  {
    "en": "Flash Translation Layer",
    "abbr": "FTL",
    "zh": "快閃記憶體轉換層",
    "desc": "管理 NAND 邏輯位址與實體位址對應的韌體",
    "descZh": "管理 NAND 邏輯位址與實體位址對應的韌體",
    "descEn": "Firmware that maps logical addresses to physical addresses in NAND",
    "chapter": "24"
  },
  {
    "en": "Flip Chip",
    "abbr": "",
    "zh": "覆晶",
    "desc": "晶粒正面朝下，以凸塊直接連接基板（凸塊種類涵蓋 C4 錫球、Cu Pillar 銅柱凸塊與 µBump 微凸塊，搭配 CUF / NCF / MUF 底部填充）",
    "descZh": "晶粒正面朝下，以凸塊直接連接基板（凸塊種類涵蓋 C4 錫球、Cu Pillar 銅柱凸塊與 µBump 微凸塊，搭配 CUF / NCF / MUF 底部填充）",
    "descEn": "A die facing down, connected directly to the substrate through bumps (spanning C4 solder bumps, Cu pillar bumps, and micro-bumps with CUF / NCF / MUF underfill)",
    "chapter": "20"
  },
  {
    "en": "Focused Ion Beam",
    "abbr": "FIB",
    "zh": "聚焦離子束",
    "desc": "在指定位置精準切割的分析工具",
    "descZh": "在指定位置精準切割的分析工具",
    "descEn": "An analysis tool that cuts precisely at a chosen location",
    "chapter": "16"
  },
  {
    "en": "Forksheet FET",
    "abbr": "Forksheet",
    "zh": "叉片式電晶體",
    "desc": "在 NMOS 與 PMOS 奈米片之間夾入介電隔離牆以縮小 N-P 間距的電晶體架構，是 imec 研究路線圖中奈米片與 CFET 之間的過渡選項；2025 年版本把牆移到標準元件邊界",
    "descZh": "在 NMOS 與 PMOS 奈米片之間夾入介電隔離牆以縮小 N-P 間距的電晶體架構，是 imec 研究路線圖中奈米片與 CFET 之間的過渡選項；2025 年版本把牆移到標準元件邊界",
    "descEn": "A transistor architecture that places a dielectric wall between NMOS and PMOS nanosheets to tighten N-to-P spacing; in imec’s research roadmap it is an option between nanosheets and CFET, and the 2025 version moves the wall to the cell boundary",
    "chapter": "12"
  },
  {
    "en": "Foundry",
    "abbr": "",
    "zh": "晶圓代工",
    "desc": "替客戶製造晶片的商業模式（在先進製程與 3D 小晶片時代已演進為 Foundry 2.0，整合前段晶圓製造、光罩、CoWoS/SoIC/Foveros 晶圓級 2.5D/3D 封裝與 KGD 測試）",
    "descZh": "替客戶製造晶片的商業模式（在先進製程與 3D 小晶片時代已演進為 Foundry 2.0，整合前段晶圓製造、光罩、CoWoS/SoIC/Foveros 晶圓級 2.5D/3D 封裝與 KGD 測試）",
    "descEn": "A business model of manufacturing chips for customers (evolved in the angstrom and chiplet era into Foundry 2.0, uniting front-end wafer fabrication, mask making, CoWoS/SoIC/Foveros 2.5D/3D wafer-level packaging, and KGD sort)",
    "chapter": "0"
  },
  {
    "en": "Front End of Line",
    "abbr": "FEOL",
    "zh": "前段製程",
    "desc": "晶圓廠內製作電晶體的階段",
    "descZh": "晶圓廠內製作電晶體的階段",
    "descEn": "The stage inside the fab that builds the transistors",
    "chapter": "11"
  },
  {
    "en": "Front Opening Unified Pod",
    "abbr": "FOUP",
    "zh": "前開式晶圓傳送盒",
    "desc": "300 mm 晶圓的密封搬運盒，最多裝 25 片",
    "descZh": "300 mm 晶圓的密封搬運盒，最多裝 25 片",
    "descEn": "The sealed carrier for 300 mm wafers, holding up to 25 wafers",
    "chapter": "1"
  },
  {
    "en": "Furnace",
    "abbr": "",
    "zh": "爐管",
    "desc": "用於氧化、退火與部分 CVD 的高溫批次式機台",
    "descZh": "用於氧化、退火與部分 CVD 的高溫批次式機台",
    "descEn": "A high-temperature batch tool used for oxidation, annealing and some CVD",
    "chapter": "5、7"
  },
  {
    "en": "Fuse",
    "abbr": "",
    "zh": "熔絲",
    "desc": "用來切換備用電路或記錄晶片資料的可程式元件",
    "descZh": "用來切換備用電路或記錄晶片資料的可程式元件",
    "descEn": "A programmable element used to switch in spare circuits or record chip data",
    "chapter": "13、19、24"
  },
  {
    "en": "Future Hold",
    "abbr": "",
    "zh": "預約 Hold",
    "desc": "讓晶圓走到指定步驟時自動被擋下",
    "descZh": "讓晶圓走到指定步驟時自動被擋下",
    "descEn": "A hold that automatically stops wafers when they reach a specified step",
    "chapter": "18"
  },
  {
    "en": "Garbage Collection",
    "abbr": "",
    "zh": "垃圾回收",
    "desc": "NAND 韌體整理無效資料、回收可用空間的機制",
    "descZh": "NAND 韌體整理無效資料、回收可用空間的機制",
    "descEn": "The NAND firmware mechanism that clears out invalid data and reclaims space",
    "chapter": "24"
  },
  {
    "en": "Gate",
    "abbr": "",
    "zh": "閘極",
    "desc": "控制電晶體開關的電極",
    "descZh": "控制電晶體開關的電極",
    "descEn": "The electrode that switches a transistor on and off",
    "chapter": "2"
  },
  {
    "en": "Gate Oxide",
    "abbr": "",
    "zh": "閘極氧化層",
    "desc": "閘極與通道之間的薄絕緣層",
    "descZh": "閘極與通道之間的薄絕緣層",
    "descEn": "The thin insulator between the gate and the channel",
    "chapter": "2"
  },
  {
    "en": "Gate-All-Around",
    "abbr": "GAA",
    "zh": "環繞式閘極",
    "desc": "閘極從四面包覆通道的電晶體結構（主流為水平奈米片 Nanosheet，並進一步往 nMOS/pMOS 垂直 3D 堆疊之 CFET 互補式場效電晶體演進）",
    "descZh": "閘極從四面包覆通道的電晶體結構（主流為水平奈米片 Nanosheet，並進一步往 nMOS/pMOS 垂直 3D 堆疊之 CFET 互補式場效電晶體演進）",
    "descEn": "A transistor structure in which the gate wraps the channel on all four sides (implemented via horizontal nanosheets and evolving toward 3D vertically stacked nMOS-on-pMOS CFETs)",
    "chapter": "12"
  },
  {
    "en": "Half Pitch",
    "abbr": "",
    "zh": "半間距",
    "desc": "間距的一半",
    "descZh": "間距的一半",
    "descEn": "Half of the pitch",
    "chapter": "14"
  },
  {
    "en": "Handler",
    "abbr": "",
    "zh": "分類機",
    "desc": "最終測試時搬運並分類封裝晶片的機台",
    "descZh": "最終測試時搬運並分類封裝晶片的機台",
    "descEn": "The machine that moves and sorts packaged chips during final test",
    "chapter": "22"
  },
  {
    "en": "Hard Mask",
    "abbr": "",
    "zh": "硬遮罩",
    "desc": "比光阻更耐蝕刻的遮罩薄膜",
    "descZh": "比光阻更耐蝕刻的遮罩薄膜",
    "descEn": "A masking film that withstands etching better than photoresist",
    "chapter": "5"
  },
  {
    "en": "High Bandwidth Memory",
    "abbr": "HBM",
    "zh": "高頻寬記憶體",
    "desc": "以 TSV 堆疊多顆 DRAM 的記憶體（涵蓋 HBM2E / HBM3 / HBM3E / HBM4，採用 TC-NCF 熱壓非導電膜、MR-MUF 巨量回焊模塑填膠或次世代無凸塊混合鍵合製程）",
    "descZh": "以 TSV 堆疊多顆 DRAM 的記憶體（涵蓋 HBM2E / HBM3 / HBM3E / HBM4，採用 TC-NCF 熱壓非導電膜、MR-MUF 巨量回焊模塑填膠或次世代無凸塊混合鍵合製程）",
    "descEn": "Memory made of several DRAM dies stacked with TSVs (spanning HBM2E / HBM3 / HBM3E / HBM4, built with TC-NCF, MR-MUF, or next-gen bumpless hybrid bonding)",
    "chapter": "13、21"
  },
  {
    "en": "High Temperature Operating Life",
    "abbr": "HTOL",
    "zh": "高溫操作壽命測試",
    "desc": "在高溫下長時間通電運作的可靠度測試（JEDEC JESD22-A108 / AEC-Q100 核心壽命驗證，利用高溫 125–150°C 與過壓加速篩除早夭並驗證 2.5D/3D 堆疊長期可靠度）（依據 Arrhenius 熱加速因子 AF = exp[(Ea/k)·(1/T_use - 1/T_stress)]，於 125°C 下以 1000 小時等效驗證 10 年現場壽命）",
    "descZh": "在高溫下長時間通電運作的可靠度測試（JEDEC JESD22-A108 / AEC-Q100 核心壽命驗證，利用高溫 125–150°C 與過壓加速篩除早夭並驗證 2.5D/3D 堆疊長期可靠度）（依據 Arrhenius 熱加速因子 AF = exp[(Ea/k)·(1/T_use - 1/T_stress)]，於 125°C 下以 1000 小時等效驗證 10 年現場壽命）",
    "descEn": "A reliability test that runs chips powered at high temperature for a long time (JEDEC JESD22-A108 / AEC-Q100 operating life qualification using 125–150°C thermal and voltage acceleration to screen infant mortality and verify 2.5D/3D stack reliability) (uses Arrhenius thermal acceleration AF = exp[(Ea/k)·(1/T_use - 1/T_stress)] at 125°C for 1000 hrs to qualify 10-year field life)",
    "chapter": "22"
  },
  {
    "en": "High-k Metal Gate",
    "abbr": "HKMG",
    "zh": "高介電常數金屬閘極",
    "desc": "高介電常數絕緣層搭配金屬閘極的結構",
    "descZh": "高介電常數絕緣層搭配金屬閘極的結構",
    "descEn": "A structure that pairs a high-k gate insulator with a metal gate",
    "chapter": "11、12"
  },
  {
    "en": "Highly Accelerated Stress Test",
    "abbr": "HAST",
    "zh": "高加速溫濕度測試",
    "desc": "以高溫、高濕與加壓加速濕氣入侵的可靠度測試",
    "descZh": "以高溫、高濕與加壓加速濕氣入侵的可靠度測試",
    "descEn": "A reliability test that uses high temperature, high humidity and pressure to speed up moisture ingress",
    "chapter": "22"
  },
  {
    "en": "Hold",
    "abbr": "",
    "zh": "扣留",
    "desc": "暫停晶圓或機台的生產，現場直接說 Hold",
    "descZh": "暫停晶圓或機台的生產，現場直接說 Hold",
    "descEn": "Stopping production of a lot or a tool",
    "chapter": "18"
  },
  {
    "en": "Hot Carrier Injection",
    "abbr": "HCI",
    "zh": "熱載子注入",
    "desc": "高能量電子進入閘極絕緣層，造成電晶體老化",
    "descZh": "高能量電子進入閘極絕緣層，造成電晶體老化",
    "descEn": "High-energy electrons entering the gate insulator and aging the transistor",
    "chapter": "22"
  },
  {
    "en": "Hot Lot",
    "abbr": "",
    "zh": "急件",
    "desc": "被設定為優先生產的批次",
    "descZh": "被設定為優先生產的批次",
    "descEn": "A lot flagged for priority production",
    "chapter": "1"
  },
  {
    "en": "Hybrid Bonding",
    "abbr": "",
    "zh": "混合鍵合",
    "desc": "銅接點與絕緣層同時直接接合的晶片堆疊技術（無凸塊 Cu-Cu 鍵合，涵蓋 TSMC SoIC-X [CoW/WoW]、COUPE 3D 光電共封裝、Intel Foveros Direct、Samsung X-Cube [Hybrid] / SAINT-S/D/L、3D NAND CBA 與堆疊式 CIS）",
    "descZh": "銅接點與絕緣層同時直接接合的晶片堆疊技術（無凸塊 Cu-Cu 鍵合，涵蓋 TSMC SoIC-X [CoW/WoW]、COUPE 3D 光電共封裝、Intel Foveros Direct、Samsung X-Cube [Hybrid] / SAINT-S/D/L、3D NAND CBA 與堆疊式 CIS）",
    "descEn": "A chip-stacking technique that bonds copper contacts and insulator surfaces directly at the same time (bumpless Cu-Cu bonding, including TSMC SoIC-X [CoW/WoW], COUPE 3D CPO, Intel Foveros Direct, Samsung X-Cube [Hybrid] / SAINT-S/D/L, 3D NAND CBA, and stacked CIS)",
    "chapter": "21"
  },
  {
    "en": "Immersion Lithography",
    "abbr": "",
    "zh": "浸潤式微影",
    "desc": "在鏡頭與晶圓之間加水，提升解析能力",
    "descZh": "在鏡頭與晶圓之間加水，提升解析能力",
    "descEn": "Lithography with water between the lens and the wafer for better resolution",
    "chapter": "4"
  },
  {
    "en": "Ingot",
    "abbr": "",
    "zh": "晶棒",
    "desc": "長晶拉出的圓柱狀單晶矽",
    "descZh": "長晶拉出的圓柱狀單晶矽",
    "descEn": "The cylindrical single-crystal silicon pulled during crystal growth",
    "chapter": "3"
  },
  {
    "en": "Inner Spacer",
    "abbr": "",
    "zh": "內側間隔物",
    "desc": "GAA 結構中隔開閘極與源極、汲極的內部絕緣層",
    "descZh": "GAA 結構中隔開閘極與源極、汲極的內部絕緣層",
    "descEn": "In a GAA structure, the internal insulator separating the gate from the source and drain",
    "chapter": "12"
  },
  {
    "en": "Inspection",
    "abbr": "",
    "zh": "檢測",
    "desc": "在晶圓上尋找缺陷",
    "descZh": "在晶圓上尋找缺陷",
    "descEn": "Searching a wafer for defects",
    "chapter": "15"
  },
  {
    "en": "Integrated Device Manufacturer",
    "abbr": "IDM",
    "zh": "整合元件製造廠",
    "desc": "自行設計、製造與銷售晶片的公司",
    "descZh": "自行設計、製造與銷售晶片的公司",
    "descEn": "A company that designs, manufactures and sells its own chips",
    "chapter": "0"
  },
  {
    "en": "Interlock",
    "abbr": "",
    "zh": "防呆",
    "desc": "讓錯誤操作無法發生的系統檢查規則（由 MES/EAP 強制執行之零失誤防呆閘門：涵蓋製程站點、機台 Qual 效期、Recipe Checksum、Q-Time 上限、銅污染等級與 E90 槽位掃描）",
    "descZh": "讓錯誤操作無法發生的系統檢查規則（由 MES/EAP 強制執行之零失誤防呆閘門：涵蓋製程站點、機台 Qual 效期、Recipe Checksum、Q-Time 上限、銅污染等級與 E90 槽位掃描）",
    "descEn": "A system check that makes a wrong operation impossible (hard poka-yoke gates enforced by MES/EAP: verifies step sequence, chamber qual, recipe checksum, Q-Time, Cu class, and E90 laser slot maps)",
    "chapter": "23"
  },
  {
    "en": "Interposer",
    "abbr": "",
    "zh": "中介層",
    "desc": "連接多顆晶片與封裝基板的轉接板（2.5D 實作涵蓋矽中介層 CoWoS-S / I-CubeS、有機重佈線中介層 CoWoS-R / FOCoS / S-SWIFT、局部矽橋 CoWoS-L / EMIB / EMIB-T / I-CubeE / H-Cube / FOEB / S-Connect 與 TGV 玻璃基板）",
    "descZh": "連接多顆晶片與封裝基板的轉接板（2.5D 實作涵蓋矽中介層 CoWoS-S / I-CubeS、有機重佈線中介層 CoWoS-R / FOCoS / S-SWIFT、局部矽橋 CoWoS-L / EMIB / EMIB-T / I-CubeE / H-Cube / FOEB / S-Connect 與 TGV 玻璃基板）",
    "descEn": "An adapter layer that connects several chips to the package substrate (2.5D variants include silicon interposer CoWoS-S / I-CubeS, organic RDL CoWoS-R / FOCoS / S-SWIFT, silicon bridge CoWoS-L / EMIB / EMIB-T / I-CubeE / H-Cube / FOEB / S-Connect, and TGV glass substrates)",
    "chapter": "21"
  },
  {
    "en": "Ion Implantation",
    "abbr": "",
    "zh": "離子佈植",
    "desc": "把雜質離子加速後射入矽中",
    "descZh": "把雜質離子加速後射入矽中",
    "descEn": "Accelerating impurity ions and shooting them into silicon",
    "chapter": "7"
  },
  {
    "en": "Isotropic",
    "abbr": "",
    "zh": "等向",
    "desc": "往各方向速度相同的蝕刻",
    "descZh": "往各方向速度相同的蝕刻",
    "descEn": "Etching that proceeds at the same speed in all directions",
    "chapter": "6"
  },
  {
    "en": "Killer Defect",
    "abbr": "",
    "zh": "致命缺陷",
    "desc": "會造成晶片失效的缺陷",
    "descZh": "會造成晶片失效的缺陷",
    "descEn": "A defect that makes a chip fail",
    "chapter": "15、16"
  },
  {
    "en": "Known Good Die",
    "abbr": "KGD",
    "zh": "已知良好晶粒",
    "desc": "經過測試確認良好的晶粒",
    "descZh": "經過測試確認良好的晶粒",
    "descEn": "A die confirmed to be good by testing",
    "chapter": "19、21"
  },
  {
    "en": "Leadframe",
    "abbr": "",
    "zh": "導線架",
    "desc": "承載晶粒並提供外部接腳的金屬框架（涵蓋有引腳 DIP / SOP / SOIC / QFP / TO-220 與無引腳 QFN / DFN / SON / Clip-Bond Power QFN 封裝）",
    "descZh": "承載晶粒並提供外部接腳的金屬框架（涵蓋有引腳 DIP / SOP / SOIC / QFP / TO-220 與無引腳 QFN / DFN / SON / Clip-Bond Power QFN 封裝）",
    "descEn": "A metal frame that holds the die and provides the external leads (spanning leaded DIP / SOP / SOIC / QFP / TO-220 and leadless QFN / DFN / SON / Clip-Bond packages)",
    "chapter": "20"
  },
  {
    "en": "Lithography",
    "abbr": "",
    "zh": "微影",
    "desc": "用光把光罩圖形轉移到光阻上的製程，現場常叫黃光",
    "descZh": "用光把光罩圖形轉移到光阻上的製程，現場常叫黃光",
    "descEn": "The process that uses light to transfer a mask pattern into photoresist; called \"yellow light\" in Taiwanese fabs",
    "chapter": "4"
  },
  {
    "en": "Load Port",
    "abbr": "",
    "zh": "晶圓盒裝載埠",
    "desc": "機台前方放置晶圓盒的平台",
    "descZh": "機台前方放置晶圓盒的平台",
    "descEn": "The platform at the front of a tool where a wafer carrier is placed",
    "chapter": "1"
  },
  {
    "en": "Loading Effect",
    "abbr": "",
    "zh": "負載效應",
    "desc": "圖形疏密不同，造成蝕刻速度不同",
    "descZh": "圖形疏密不同，造成蝕刻速度不同",
    "descEn": "Etch rates that differ between dense and sparse pattern areas",
    "chapter": "6"
  },
  {
    "en": "Local Silicon Interconnect",
    "abbr": "LSI",
    "zh": "局部矽互連橋",
    "desc": "僅嵌入相鄰晶粒邊緣下方的高密度微型矽橋（如 CoWoS-L），在重佈線中介層內提供次微米級晶片間互連並突破單片矽中介層面積上限",
    "descZh": "僅嵌入相鄰晶粒邊緣下方的高密度微型矽橋（如 CoWoS-L），在重佈線中介層內提供次微米級晶片間互連並突破單片矽中介層面積上限",
    "descEn": "A compact high-density silicon bridge die embedded only beneath adjacent die edges inside a reconstituted RDL interposer (such as CoWoS-L) to scale past monolithic silicon interposer area limits",
    "chapter": "21"
  },
  {
    "en": "Lot",
    "abbr": "",
    "zh": "批",
    "desc": "一起生產的一組晶圓，最多 25 片",
    "descZh": "一起生產的一組晶圓，最多 25 片",
    "descEn": "A group of wafers processed together, up to 25 wafers",
    "chapter": "0"
  },
  {
    "en": "Lot History",
    "abbr": "",
    "zh": "履歷",
    "desc": "晶圓經過的步驟、機台、時間與量測結果的完整紀錄",
    "descZh": "晶圓經過的步驟、機台、時間與量測結果的完整紀錄",
    "descEn": "The complete record of the steps, tools, times and measurements a wafer went through",
    "chapter": "16、18、23"
  },
  {
    "en": "Low Pressure CVD",
    "abbr": "LPCVD",
    "zh": "低壓化學氣相沉積",
    "desc": "靠高溫提供能量、薄膜品質好的 CVD",
    "descZh": "靠高溫提供能量、薄膜品質好的 CVD",
    "descEn": "CVD that uses high temperature for energy and gives high-quality films",
    "chapter": "5"
  },
  {
    "en": "Low-k Dielectric",
    "abbr": "Low-k",
    "zh": "低介電常數材料",
    "desc": "用來降低導線之間干擾的絕緣材料",
    "descZh": "用來降低導線之間干擾的絕緣材料",
    "descEn": "An insulating material that reduces interference between wires",
    "chapter": "10"
  },
  {
    "en": "Manufacturing Execution System",
    "abbr": "MES",
    "zh": "製造執行系統",
    "desc": "管理生產現場、記錄晶圓狀態與歷程的核心系統",
    "descZh": "管理生產現場、記錄晶圓狀態與歷程的核心系統",
    "descEn": "The core system that manages the production floor and records wafer status and history",
    "chapter": "23"
  },
  {
    "en": "Mask / Reticle",
    "abbr": "",
    "zh": "光罩",
    "desc": "帶有一層電路圖形的石英板",
    "descZh": "帶有一層電路圖形的石英板",
    "descEn": "A quartz plate carrying the pattern of one circuit layer",
    "chapter": "4"
  },
  {
    "en": "Material Review Board",
    "abbr": "MRB",
    "zh": "物料審查會議",
    "desc": "跨部門判定不合格品處置方式的會議",
    "descZh": "跨部門判定不合格品處置方式的會議",
    "descEn": "A cross-functional meeting that decides what to do with nonconforming material",
    "chapter": "18"
  },
  {
    "en": "Mature Node",
    "abbr": "",
    "zh": "成熟製程",
    "desc": "已量產多年、成本較低的製程世代",
    "descZh": "已量產多年、成本較低的製程世代",
    "descEn": "A process generation that has been in production for years and costs less",
    "chapter": "14"
  },
  {
    "en": "Metal-Oxide-Semiconductor Field-Effect Transistor",
    "abbr": "MOSFET",
    "zh": "金屬氧化物半導體場效電晶體",
    "desc": "以閘極電壓控制通道導通的電晶體",
    "descZh": "以閘極電壓控制通道導通的電晶體",
    "descEn": "A transistor whose channel is turned on and off by the gate voltage",
    "chapter": "2"
  },
  {
    "en": "Metrology",
    "abbr": "",
    "zh": "量測",
    "desc": "測量膜厚、線寬等具體數值（涵蓋 CD-SEM、OCD、CD-SAXS、橢偏儀與 µDBO 疊對，在 2.5D/3D 封裝則延伸至 C-SAM 超音波無損驗空洞、3D X-Ray CT 與 WLI/Moiré 翹曲量測）",
    "descZh": "測量膜厚、線寬等具體數值（涵蓋 CD-SEM、OCD、CD-SAXS、橢偏儀與 µDBO 疊對，在 2.5D/3D 封裝則延伸至 C-SAM 超音波無損驗空洞、3D X-Ray CT 與 WLI/Moiré 翹曲量測）",
    "descEn": "Measuring specific values such as film thickness and line width (spanning CD-SEM, OCD, CD-SAXS, ellipsometry, and µDBO overlay, and extending in 2.5D/3D packaging to C-SAM acoustic void inspection, 3D X-Ray CT, and WLI/Moiré warpage metrology)",
    "chapter": "15"
  },
  {
    "en": "Micro Bump",
    "abbr": "",
    "zh": "微凸塊",
    "desc": "間距約數十微米的細小凸塊，用於晶片堆疊（廣泛用於 2.5D CoWoS 與 3D 垂直堆疊如 TSMC SoIC-P、Intel Foveros / Foveros Omni、Samsung X-Cube [µBump] 與 HBM）",
    "descZh": "間距約數十微米的細小凸塊，用於晶片堆疊（廣泛用於 2.5D CoWoS 與 3D 垂直堆疊如 TSMC SoIC-P、Intel Foveros / Foveros Omni、Samsung X-Cube [µBump] 與 HBM）",
    "descEn": "A small bump with a pitch of tens of micrometers, used for chip stacking (widely used in 2.5D CoWoS and 3D stacking such as TSMC SoIC-P, Intel Foveros / Foveros Omni, Samsung X-Cube [µBump], and HBM)",
    "chapter": "13、21"
  },
  {
    "en": "Middle of Line",
    "abbr": "MOL",
    "zh": "中段製程",
    "desc": "把電晶體接到金屬層的階段（涵蓋 NiPtSi/TiSi₂ 矽化物、COAG 主動區上閘極接觸、SAC 自對準接觸、W/Co/Ru/Mo 無阻障插塞與埋入式電源軌 BPR）",
    "descZh": "把電晶體接到金屬層的階段（涵蓋 NiPtSi/TiSi₂ 矽化物、COAG 主動區上閘極接觸、SAC 自對準接觸、W/Co/Ru/Mo 無阻障插塞與埋入式電源軌 BPR）",
    "descEn": "The stage that connects the transistors to the metal layers (encompassing NiPtSi/TiSi₂ salicide, COAG contact over active gate, SAC self-aligned contacts, barrierless W/Co/Ru/Mo plugs, and Buried Power Rails BPR)",
    "chapter": "11"
  },
  {
    "en": "Mini-environment",
    "abbr": "",
    "zh": "迷你環境",
    "desc": "只讓晶圓所在的小空間維持極高潔淨度的設計",
    "descZh": "只讓晶圓所在的小空間維持極高潔淨度的設計",
    "descEn": "A design that keeps only the small space around the wafer ultra-clean",
    "chapter": "1"
  },
  {
    "en": "Minimum Metal Pitch",
    "abbr": "MMP",
    "zh": "最小金屬間距",
    "desc": "最密集那層金屬導線的間距",
    "descZh": "最密集那層金屬導線的間距",
    "descEn": "The pitch of the densest metal layer",
    "chapter": "14"
  },
  {
    "en": "Moisture Sensitivity Level",
    "abbr": "MSL",
    "zh": "濕度敏感等級",
    "desc": "依封裝對濕氣的敏感程度所做的分級",
    "descZh": "依封裝對濕氣的敏感程度所做的分級",
    "descEn": "A classification of how sensitive a package is to moisture",
    "chapter": "20"
  },
  {
    "en": "Monitor Wafer",
    "abbr": "",
    "zh": "控片",
    "desc": "用來檢查機台狀態的非產品晶圓",
    "descZh": "用來檢查機台狀態的非產品晶圓",
    "descEn": "A non-product wafer used to check the condition of a tool",
    "chapter": "3"
  },
  {
    "en": "Moore's Law",
    "abbr": "",
    "zh": "摩爾定律",
    "desc": "晶片上的電晶體數量大約每兩年增加一倍的趨勢",
    "descZh": "晶片上的電晶體數量大約每兩年增加一倍的趨勢",
    "descEn": "The trend of the number of transistors on a chip doubling about every two years",
    "chapter": "2、14"
  },
  {
    "en": "NAND Flash",
    "abbr": "",
    "zh": "NAND 快閃記憶體",
    "desc": "斷電後資料仍會保留的記憶體",
    "descZh": "斷電後資料仍會保留的記憶體",
    "descEn": "Memory that keeps its data when power is off",
    "chapter": "13、24"
  },
  {
    "en": "Nanosheet",
    "abbr": "",
    "zh": "奈米片",
    "desc": "GAA 電晶體中水平堆疊的薄片通道",
    "descZh": "GAA 電晶體中水平堆疊的薄片通道",
    "descEn": "One of the horizontally stacked sheet channels in a GAA transistor",
    "chapter": "12"
  },
  {
    "en": "Native Oxide",
    "abbr": "",
    "zh": "原生氧化層",
    "desc": "矽表面接觸空氣後自然長出的薄氧化層",
    "descZh": "矽表面接觸空氣後自然長出的薄氧化層",
    "descEn": "A thin oxide that grows naturally once a silicon surface meets air",
    "chapter": "5、9"
  },
  {
    "en": "Notch",
    "abbr": "",
    "zh": "晶圓缺口",
    "desc": "晶圓邊緣標示方向的小缺口",
    "descZh": "晶圓邊緣標示方向的小缺口",
    "descEn": "A small cut in the wafer edge that marks its orientation",
    "chapter": "3"
  },
  {
    "en": "Optical Critical Dimension",
    "abbr": "OCD",
    "zh": "光學關鍵尺寸量測",
    "desc": "分析光的散射，搭配模型推算立體輪廓",
    "descZh": "分析光的散射，搭配模型推算立體輪廓",
    "descEn": "Analyzing scattered light with a model to infer a 3D profile",
    "chapter": "15"
  },
  {
    "en": "Optical Proximity Correction",
    "abbr": "OPC",
    "zh": "光學鄰近效應修正",
    "desc": "修改光罩圖形，補償成像時的變形",
    "descZh": "修改光罩圖形，補償成像時的變形",
    "descEn": "Modifying mask patterns to compensate for distortion during imaging",
    "chapter": "4"
  },
  {
    "en": "Out of Control",
    "abbr": "OOC",
    "zh": "超出管制界限",
    "desc": "數據超出管制界限，代表製程出現異常訊號",
    "descZh": "數據超出管制界限，代表製程出現異常訊號",
    "descEn": "Data outside the control limits, a sign that the process is abnormal",
    "chapter": "17"
  },
  {
    "en": "Out of Control Action Plan",
    "abbr": "OCAP",
    "zh": "異常處理計畫",
    "desc": "異常發生時事先規定好的處理步驟（搭配章魚防堵法 Octopus Containment、MRB 物料審查、PAT/SBL 異常值剔除、8D 根因分析與 JEDEC J-STD-046 PCN 變更管理）",
    "descZh": "異常發生時事先規定好的處理步驟（搭配章魚防堵法 Octopus Containment、MRB 物料審查、PAT/SBL 異常值剔除、8D 根因分析與 JEDEC J-STD-046 PCN 變更管理）",
    "descEn": "Predefined steps to follow when an abnormality occurs (paired with Octopus sister-lot containment, MRB disposition, PAT/SBL outlier screening, 8D root-cause problem solving, and JEDEC J-STD-046 PCN change control)",
    "chapter": "18"
  },
  {
    "en": "Out of Spec",
    "abbr": "OOS",
    "zh": "超出規格",
    "desc": "數據超出規格界限，代表產品不合格",
    "descZh": "數據超出規格界限，代表產品不合格",
    "descEn": "Data outside the specification limits, meaning the product is out of spec",
    "chapter": "17"
  },
  {
    "en": "Outsourced Semiconductor Assembly and Test",
    "abbr": "OSAT",
    "zh": "封裝測試廠",
    "desc": "提供封裝與測試服務的公司",
    "descZh": "提供封裝與測試服務的公司",
    "descEn": "A company that provides packaging and test services",
    "chapter": "0"
  },
  {
    "en": "Over Etch",
    "abbr": "",
    "zh": "過度蝕刻",
    "desc": "到達終點後再多蝕刻一點，確保材料清乾淨",
    "descZh": "到達終點後再多蝕刻一點，確保材料清乾淨",
    "descEn": "Etching a little longer after the endpoint to make sure the material is cleared",
    "chapter": "6"
  },
  {
    "en": "Overhead Hoist Transport",
    "abbr": "OHT",
    "zh": "天車",
    "desc": "在天花板軌道上搬運晶圓盒的設備",
    "descZh": "在天花板軌道上搬運晶圓盒的設備",
    "descEn": "Vehicles on ceiling rails that carry wafer carriers",
    "chapter": "1"
  },
  {
    "en": "Overlay",
    "abbr": "",
    "zh": "疊對誤差",
    "desc": "上下兩層圖形之間的對準誤差（先進 2nm 節點要求層間疊對誤差 3σ < 1.2–1.5 nm，以滿足邊緣放置誤差預算 EPE < Pitch/4）（遵循 RSS 預算 σ_OVL ≤ Pitch/12，2nm 節點要求 3σ < 1.1 nm；一旦 ADI 量測超規且尚未蝕刻，必須立即攔截執行退光阻重工 Rework）",
    "descZh": "上下兩層圖形之間的對準誤差（先進 2nm 節點要求層間疊對誤差 3σ < 1.2–1.5 nm，以滿足邊緣放置誤差預算 EPE < Pitch/4）（遵循 RSS 預算 σ_OVL ≤ Pitch/12，2nm 節點要求 3σ < 1.1 nm；一旦 ADI 量測超規且尚未蝕刻，必須立即攔截執行退光阻重工 Rework）",
    "descEn": "The alignment error between two layers of patterns (sub-2nm nodes require 3σ overlay < 1.2–1.5 nm to satisfy the Edge Placement Error budget EPE < Pitch/4) (budgeted via RSS as σ_OVL ≤ Pitch/12, requiring 3σ < 1.1 nm at 2nm nodes; out-of-spec ADI overlay triggers immediate non-destructive photo rework)",
    "chapter": "4"
  },
  {
    "en": "Particle",
    "abbr": "",
    "zh": "微粒",
    "desc": "落在晶圓上的微小顆粒，是最常見的缺陷來源",
    "descZh": "落在晶圓上的微小顆粒，是最常見的缺陷來源",
    "descEn": "A tiny particle on the wafer, the most common source of defects",
    "chapter": "1、9"
  },
  {
    "en": "Passivation",
    "abbr": "",
    "zh": "保護層",
    "desc": "晶片最上方保護電路、只在焊墊處開口的絕緣層",
    "descZh": "晶片最上方保護電路、只在焊墊處開口的絕緣層",
    "descEn": "The top insulating layer that protects the chip, open only at the bond pads",
    "chapter": "11"
  },
  {
    "en": "Per- and Polyfluoroalkyl Substances",
    "abbr": "PFAS",
    "zh": "全氟及多氟烷基物質",
    "desc": "具極穩定碳氟鍵的合成氟化學品總稱，傳統用於光阻 PAG、界面活性劑與含氟蝕刻清洗化學品，歐盟全面限制案仍待執委會提案（截至 2026-12），材料商正開發替代品",
    "descZh": "具極穩定碳氟鍵的合成氟化學品總稱，傳統用於光阻 PAG、界面活性劑與含氟蝕刻清洗化學品，歐盟全面限制案仍待執委會提案（截至 2026-12），材料商正開發替代品",
    "descEn": "Synthetic fluorochemicals with persistent C–F bonds, historically used in resist PAGs, surfactants and fluorinated etch/clean chemistries, with a broad EU restriction still awaiting a Commission proposal (as of December 2026) while suppliers develop alternatives",
    "chapter": "4、6、9"
  },
  {
    "en": "Photoresist",
    "abbr": "PR",
    "zh": "光阻",
    "desc": "對光敏感、用來轉印圖形的材料",
    "descZh": "對光敏感、用來轉印圖形的材料",
    "descEn": "A light-sensitive material used to transfer patterns",
    "chapter": "4"
  },
  {
    "en": "Physical Vapor Deposition",
    "abbr": "PVD",
    "zh": "物理氣相沉積",
    "desc": "以濺鍍等物理方式沉積薄膜",
    "descZh": "以濺鍍等物理方式沉積薄膜",
    "descEn": "Depositing films by physical means such as sputtering",
    "chapter": "5"
  },
  {
    "en": "Pitch",
    "abbr": "",
    "zh": "間距",
    "desc": "重複圖形中一條線加上一個間隔的總寬度",
    "descZh": "重複圖形中一條線加上一個間隔的總寬度",
    "descEn": "In a repeating pattern, the width of one line plus one space",
    "chapter": "14"
  },
  {
    "en": "Plasma",
    "abbr": "",
    "zh": "電漿",
    "desc": "被激發成離子、電子與活潑原子團混合的氣體",
    "descZh": "被激發成離子、電子與活潑原子團混合的氣體",
    "descEn": "A gas excited into a mixture of ions, electrons and reactive fragments",
    "chapter": "6"
  },
  {
    "en": "Plasma-Enhanced CVD",
    "abbr": "PECVD",
    "zh": "電漿輔助化學氣相沉積",
    "desc": "用電漿提供能量、可以在較低溫度進行的 CVD",
    "descZh": "用電漿提供能量、可以在較低溫度進行的 CVD",
    "descEn": "CVD that uses a plasma for energy and can run at lower temperatures",
    "chapter": "5"
  },
  {
    "en": "PN Junction",
    "abbr": "",
    "zh": "PN 接面",
    "desc": "P 型與 N 型區域的交界",
    "descZh": "P 型與 N 型區域的交界",
    "descEn": "The boundary between P-type and N-type regions",
    "chapter": "2"
  },
  {
    "en": "Point-of-Use Abatement",
    "abbr": "POU Abatement",
    "zh": "機台端尾氣處理",
    "desc": "直接裝設於蝕刻或沉積機台排氣端的高溫燃燒、電漿或觸媒洗滌系統，在尾氣進入中央管線前分解高全球暖化潛勢氟化氣體",
    "descZh": "直接裝設於蝕刻或沉積機台排氣端的高溫燃燒、電漿或觸媒洗滌系統，在尾氣進入中央管線前分解高全球暖化潛勢氟化氣體",
    "descEn": "Thermal, plasma or catalytic scrubbers installed directly at a tool's exhaust foreline to decompose high-GWP fluorinated process gases before they reach central fab exhaust",
    "chapter": "6"
  },
  {
    "en": "Polysilicon",
    "abbr": "Poly",
    "zh": "多晶矽",
    "desc": "由許多排列方向不同的小晶粒組成的矽",
    "descZh": "由許多排列方向不同的小晶粒組成的矽",
    "descEn": "Silicon made of many small grains with different orientations",
    "chapter": "3、11"
  },
  {
    "en": "Post-Exposure Bake",
    "abbr": "PEB",
    "zh": "曝後烤",
    "desc": "曝光後加熱，讓光阻的化學反應完成",
    "descZh": "曝光後加熱，讓光阻的化學反應完成",
    "descEn": "Heating after exposure to complete the chemical reaction in the resist",
    "chapter": "4"
  },
  {
    "en": "Predictive Maintenance",
    "abbr": "",
    "zh": "預測性保養",
    "desc": "從機台數據預測零件何時需要更換",
    "descZh": "從機台數據預測零件何時需要更換",
    "descEn": "Predicting from tool data when parts will need replacing",
    "chapter": "23"
  },
  {
    "en": "Preventive Maintenance",
    "abbr": "PM",
    "zh": "預防保養",
    "desc": "定期停機保養機台",
    "descZh": "定期停機保養機台",
    "descEn": "Regularly stopping a tool for maintenance",
    "chapter": "1"
  },
  {
    "en": "Probe Card",
    "abbr": "",
    "zh": "探針卡",
    "desc": "晶圓測試時接觸晶粒焊墊的探針組（依節距分為懸臂式 Cantilever、垂直式 Vertical/Cobra 與 20–55 µm 微凸塊專用 MEMS 探針卡；<10 µm 無凸塊 3D 混合鍵合則採犧牲測試墊與 BIST）",
    "descZh": "晶圓測試時接觸晶粒焊墊的探針組（依節距分為懸臂式 Cantilever、垂直式 Vertical/Cobra 與 20–55 µm 微凸塊專用 MEMS 探針卡；<10 µm 無凸塊 3D 混合鍵合則採犧牲測試墊與 BIST）",
    "descEn": "The set of probes that touches the die pads during wafer test (categorized by pitch into Cantilever, Vertical/Cobra, and 20–55 µm fine-pitch MEMS probe cards; <10 µm bumpless 3D hybrid bonding uses sacrificial pads and BIST)",
    "chapter": "19"
  },
  {
    "en": "Prober",
    "abbr": "",
    "zh": "針測機",
    "desc": "CP 測試時移動晶圓、讓探針對準晶粒的機台",
    "descZh": "CP 測試時移動晶圓、讓探針對準晶粒的機台",
    "descEn": "The machine that moves the wafer so the probes land on each die during CP",
    "chapter": "19"
  },
  {
    "en": "Process Capability Index",
    "abbr": "Cpk",
    "zh": "製程能力指標",
    "desc": "描述製程落在規格內的從容程度（定義為 min[(USL-μ)/3σ, (μ-LSL)/3σ]，車規 AEC-Q100 與 3D KGD 量產要求 Cpk ≥ 1.67，即不良率 < 0.6 DPPM）",
    "descZh": "描述製程落在規格內的從容程度（定義為 min[(USL-μ)/3σ, (μ-LSL)/3σ]，車規 AEC-Q100 與 3D KGD 量產要求 Cpk ≥ 1.67，即不良率 < 0.6 DPPM）",
    "descEn": "A measure of how comfortably a process fits within its specifications (defined as min[(USL-μ)/3σ, (μ-LSL)/3σ]; automotive AEC-Q100 and 3D KGD lines enforce Cpk ≥ 1.67, i.e., < 0.6 DPPM)",
    "chapter": "17"
  },
  {
    "en": "Process Design Kit",
    "abbr": "PDK",
    "zh": "製程設計套件",
    "desc": "晶圓廠提供給設計者的設計規則與電性模型",
    "descZh": "晶圓廠提供給設計者的設計規則與電性模型",
    "descEn": "The design rules and electrical models a fab provides to designers",
    "chapter": "14"
  },
  {
    "en": "Process Node",
    "abbr": "",
    "zh": "製程節點",
    "desc": "代表某一代製程技術的名稱",
    "descZh": "代表某一代製程技術的名稱",
    "descEn": "The name of a generation of process technology",
    "chapter": "14"
  },
  {
    "en": "Product / Process Change Notification",
    "abbr": "PCN",
    "zh": "產品／製程變更通知",
    "desc": "通知客戶產品或製程的變更",
    "descZh": "通知客戶產品或製程的變更",
    "descEn": "A notice to customers about a product or process change",
    "chapter": "18"
  },
  {
    "en": "Queue Time",
    "abbr": "Q-Time",
    "zh": "等待時間限制",
    "desc": "兩個步驟之間允許等待的最長時間（遵循原生氧化層對數生長與氟氣揮發動力學，兩耦合站點間超時即由 MES 自動鎖批 Auto-Hold；下游當機時由 RTD 啟動拉動式容量閥門防連鎖鎖批）",
    "descZh": "兩個步驟之間允許等待的最長時間（遵循原生氧化層對數生長與氟氣揮發動力學，兩耦合站點間超時即由 MES 自動鎖批 Auto-Hold；下游當機時由 RTD 啟動拉動式容量閥門防連鎖鎖批）",
    "descEn": "The maximum time allowed to wait between two steps (governed by native-oxide growth kinetics between coupled steps; expiry triggers MES Auto-Hold while RTD Kanban caps prevent cascade expirations)",
    "chapter": "9"
  },
  {
    "en": "Rapid Thermal Anneal",
    "abbr": "RTA",
    "zh": "快速熱退火",
    "desc": "在幾秒內完成的高溫退火（已由秒級 Spike RTA 演進至毫秒閃光燈退火 FLA、毫秒雷射尖峰退火 LSA 與奈秒雷射退火，達成零熱擴散與 3D 背面供電局部活化）",
    "descZh": "在幾秒內完成的高溫退火（已由秒級 Spike RTA 演進至毫秒閃光燈退火 FLA、毫秒雷射尖峰退火 LSA 與奈秒雷射退火，達成零熱擴散與 3D 背面供電局部活化）",
    "descEn": "A high-temperature anneal completed within seconds (evolved from second-scale Spike RTA to millisecond Flash Lamp Anneal FLA and Laser Spike Anneal LSA, and nanosecond laser anneal for zero-diffusion and 3D BSPDN activation)",
    "chapter": "7"
  },
  {
    "en": "Re-entrant Flow",
    "abbr": "",
    "zh": "重複進入流程",
    "desc": "晶圓在流程中多次回到同一類機台的生產方式",
    "descZh": "晶圓在流程中多次回到同一類機台的生產方式",
    "descEn": "A production flow in which wafers return to the same kind of tool many times",
    "chapter": "11"
  },
  {
    "en": "Recipe",
    "abbr": "",
    "zh": "配方",
    "desc": "機台執行製程時使用的參數組合",
    "descZh": "機台執行製程時使用的參數組合",
    "descEn": "The set of parameters a tool uses to run a process step",
    "chapter": "0"
  },
  {
    "en": "Redistribution Layer",
    "abbr": "RDL",
    "zh": "重佈線層",
    "desc": "把接點重新分佈到其他位置的導線層（用於扇入型 WLCSP、扇出型 InFO-RDL / InFO-PoP / InFO-oS / FO-PLP 與 2.5D CoWoS-R / FOCoS 中介層）",
    "descZh": "把接點重新分佈到其他位置的導線層（用於扇入型 WLCSP、扇出型 InFO-RDL / InFO-PoP / InFO-oS / FO-PLP 與 2.5D CoWoS-R / FOCoS 中介層）",
    "descEn": "A wiring layer that moves contacts to other positions (foundational to Fan-In WLCSP, Fan-Out InFO-RDL / InFO-PoP / InFO-oS / FO-PLP, and 2.5D CoWoS-R / FOCoS interposers)",
    "chapter": "21"
  },
  {
    "en": "Redundancy Repair",
    "abbr": "",
    "zh": "修補",
    "desc": "用備用電路取代壞掉的記憶單元",
    "descZh": "用備用電路取代壞掉的記憶單元",
    "descEn": "Replacing bad memory cells with spare circuits",
    "chapter": "13、19"
  },
  {
    "en": "Refresh",
    "abbr": "",
    "zh": "刷新",
    "desc": "定期重寫 DRAM 資料，避免電荷流失",
    "descZh": "定期重寫 DRAM 資料，避免電荷流失",
    "descEn": "Regularly rewriting DRAM data to make up for lost charge",
    "chapter": "13、24"
  },
  {
    "en": "Release",
    "abbr": "",
    "zh": "放行",
    "desc": "解除 Hold，讓晶圓繼續生產",
    "descZh": "解除 Hold，讓晶圓繼續生產",
    "descEn": "Lifting a hold so the wafers can continue production",
    "chapter": "18"
  },
  {
    "en": "Reliability",
    "abbr": "",
    "zh": "可靠度",
    "desc": "晶片在預定的使用條件下能正常工作多久",
    "descZh": "晶片在預定的使用條件下能正常工作多久",
    "descEn": "How long a chip keeps working under its intended operating conditions",
    "chapter": "22"
  },
  {
    "en": "Rework",
    "abbr": "",
    "zh": "重工",
    "desc": "去除部分結果後重新製作",
    "descZh": "去除部分結果後重新製作",
    "descEn": "Removing part of a result and doing it again",
    "chapter": "4、18"
  },
  {
    "en": "Root Cause",
    "abbr": "",
    "zh": "根本原因",
    "desc": "造成異常的最根本原因",
    "descZh": "造成異常的最根本原因",
    "descEn": "The most fundamental cause of an abnormality",
    "chapter": "18"
  },
  {
    "en": "Route",
    "abbr": "",
    "zh": "流程",
    "desc": "產品從頭到尾要經過的步驟與順序",
    "descZh": "產品從頭到尾要經過的步驟與順序",
    "descEn": "The steps a product must go through, in order",
    "chapter": "0、11"
  },
  {
    "en": "Row Hammer",
    "abbr": "",
    "zh": "—",
    "desc": "反覆存取 DRAM 的同一列，造成相鄰列的位元翻轉（透過控制器目標列刷新 TRR、DDR5 PRAC 計數與 >85°C 倍頻刷新防護，為軟韌體與底層矽物理跨層協同的代表案例）",
    "descZh": "反覆存取 DRAM 的同一列，造成相鄰列的位元翻轉（透過控制器目標列刷新 TRR、DDR5 PRAC 計數與 >85°C 倍頻刷新防護，為軟韌體與底層矽物理跨層協同的代表案例）",
    "descEn": "Repeatedly accessing one DRAM row and flipping bits in neighboring rows (mitigated via controller Target Row Refresh TRR, DDR5 PRAC activation counters, and >85°C 2x refresh rates as a core hardware-firmware co-design discipline)",
    "chapter": "24"
  },
  {
    "en": "Run-to-Run Control",
    "abbr": "R2R",
    "zh": "批次間控制",
    "desc": "根據量測結果自動調整下一批的製程參數（採用 EWMA 指數加權移動平均演算法 z_t = λy_t + (1-λ)z_{t-1} 自動微調曝光劑量／蝕刻時間，前端須配置 GOF 與 4σ 離群值過濾閘門防回饋污染）",
    "descZh": "根據量測結果自動調整下一批的製程參數（採用 EWMA 指數加權移動平均演算法 z_t = λy_t + (1-λ)z_{t-1} 自動微調曝光劑量／蝕刻時間，前端須配置 GOF 與 4σ 離群值過濾閘門防回饋污染）",
    "descEn": "Automatically adjusting the next lot's process parameters based on measurements (uses EWMA feedback z_t = λy_t + (1-λ)z_{t-1} to auto-trim dose/etch time, protected by GOF and 4σ outlier gates against metrology poisoning)",
    "chapter": "17"
  },
  {
    "en": "Sacrificial Layer",
    "abbr": "",
    "zh": "犧牲層",
    "desc": "先做出來佔住位置、之後再移除的材料",
    "descZh": "先做出來佔住位置、之後再移除的材料",
    "descEn": "A material built to hold a place and removed later",
    "chapter": "12"
  },
  {
    "en": "Sampling",
    "abbr": "",
    "zh": "抽樣",
    "desc": "只量測部分批次、晶圓或位置",
    "descZh": "只量測部分批次、晶圓或位置",
    "descEn": "Measuring only some of the lots, wafers or sites",
    "chapter": "15"
  },
  {
    "en": "Scanner",
    "abbr": "",
    "zh": "曝光機",
    "desc": "把光罩圖形縮小投影到晶圓上的機台",
    "descZh": "把光罩圖形縮小投影到晶圓上的機台",
    "descEn": "The tool that projects a reduced image of the mask onto the wafer",
    "chapter": "4"
  },
  {
    "en": "Scrap",
    "abbr": "",
    "zh": "報廢",
    "desc": "晶圓不再繼續生產",
    "descZh": "晶圓不再繼續生產",
    "descEn": "Taking wafers out of production for good",
    "chapter": "18"
  },
  {
    "en": "Scribe Line",
    "abbr": "",
    "zh": "切割道",
    "desc": "晶粒之間預留給切割與測試鍵的區域",
    "descZh": "晶粒之間預留給切割與測試鍵的區域",
    "descEn": "The space between dies reserved for dicing and test keys",
    "chapter": "0、19"
  },
  {
    "en": "Seasoning",
    "abbr": "",
    "zh": "腔體調理",
    "desc": "保養後先跑擋片，讓腔體狀態穩定",
    "descZh": "保養後先跑擋片，讓腔體狀態穩定",
    "descEn": "Running dummy wafers after maintenance to stabilize the chamber",
    "chapter": "6"
  },
  {
    "en": "SECS/GEM",
    "abbr": "",
    "zh": "機台通訊標準",
    "desc": "機台與工廠系統之間的共同通訊標準（含 HSMS E37、SECS-II E5、GEM E30、300mm 自動化 E84/E87/E90/E94 與 Interface A 高頻感測串流，串聯 MES、EAP、RMS、RTD 與 YMS）",
    "descZh": "機台與工廠系統之間的共同通訊標準（含 HSMS E37、SECS-II E5、GEM E30、300mm 自動化 E84/E87/E90/E94 與 Interface A 高頻感測串流，串聯 MES、EAP、RMS、RTD 與 YMS）",
    "descEn": "The common communication standard between tools and factory systems (comprising HSMS E37, SECS-II E5, GEM E30, GEM300 E84/E87/E90/E94, and Interface A streaming to unite MES, EAP, RMS, RTD, and YMS)",
    "chapter": "23"
  },
  {
    "en": "Seed Layer",
    "abbr": "",
    "zh": "晶種層",
    "desc": "電鍍前先鋪的一層薄金屬，作為電鍍的起點",
    "descZh": "電鍍前先鋪的一層薄金屬，作為電鍍的起點",
    "descEn": "A thin metal layer deposited before plating as its starting point",
    "chapter": "10"
  },
  {
    "en": "Selectivity",
    "abbr": "",
    "zh": "選擇比",
    "desc": "目標材料與其他材料的蝕刻速度比",
    "descZh": "目標材料與其他材料的蝕刻速度比",
    "descEn": "The ratio of the etch rate of the target material to that of another material",
    "chapter": "6"
  },
  {
    "en": "Shallow Trench Isolation",
    "abbr": "STI",
    "zh": "淺溝槽隔離",
    "desc": "以填滿絕緣材料的淺溝槽隔開元件",
    "descZh": "以填滿絕緣材料的淺溝槽隔開元件",
    "descEn": "Separating devices with shallow trenches filled with insulator",
    "chapter": "11"
  },
  {
    "en": "Sheet Resistance",
    "abbr": "Rs",
    "zh": "片電阻",
    "desc": "薄層的電阻值，反映摻雜或膜厚",
    "descZh": "薄層的電阻值，反映摻雜或膜厚",
    "descEn": "The resistance of a thin layer, reflecting its doping or thickness",
    "chapter": "7、15"
  },
  {
    "en": "Short-Channel Effect",
    "abbr": "SCE",
    "zh": "短通道效應",
    "desc": "通道太短時閘極控制力下降、漏電增加",
    "descZh": "通道太短時閘極控制力下降、漏電增加",
    "descEn": "Loss of gate control and higher leakage when the channel is too short",
    "chapter": "12"
  },
  {
    "en": "Silicide",
    "abbr": "",
    "zh": "金屬矽化物",
    "desc": "金屬與矽反應形成的低電阻化合物",
    "descZh": "金屬與矽反應形成的低電阻化合物",
    "descEn": "A low-resistance compound formed by reacting a metal with silicon",
    "chapter": "11"
  },
  {
    "en": "Silicon on Insulator",
    "abbr": "SOI",
    "zh": "絕緣層上覆矽",
    "desc": "薄矽層下方埋有絕緣層的晶圓（透過 Smart Cut™ 製備，涵蓋 22nm/12nm FD-SOI、5G/6G RF-SOI，以及 3D 光電共封裝 TSMC COUPE 矽光子波導晶片 PIC）",
    "descZh": "薄矽層下方埋有絕緣層的晶圓（透過 Smart Cut™ 製備，涵蓋 22nm/12nm FD-SOI、5G/6G RF-SOI，以及 3D 光電共封裝 TSMC COUPE 矽光子波導晶片 PIC）",
    "descEn": "A wafer with an insulating layer buried under a thin silicon layer (fabricated via Smart Cut™, spanning 22nm/12nm FD-SOI, 5G/6G RF-SOI, and 3D CPO TSMC COUPE Silicon Photonics PIC waveguides)",
    "chapter": "3"
  },
  {
    "en": "Silver Sintering",
    "abbr": "",
    "zh": "銀燒結",
    "desc": "以奈米或微米銀漿在加溫加壓或無壓條件下燒結形成高熔點（約 961°C）、高導熱的金屬銀接合層，取代焊錫以支撐 SiC/GaN 高溫功率封裝",
    "descZh": "以奈米或微米銀漿在加溫加壓或無壓條件下燒結形成高熔點（約 961°C）、高導熱的金屬銀接合層，取代焊錫以支撐 SiC/GaN 高溫功率封裝",
    "descEn": "Sintering nano- or micro-silver paste into a metallic Ag die-attach joint (~961°C melting point) with high thermal conductivity, replacing solder in high-temperature SiC/GaN power modules",
    "chapter": "20"
  },
  {
    "en": "SLC / MLC / TLC / QLC",
    "abbr": "",
    "zh": "單層／多層／三層／四層式儲存單元",
    "desc": "NAND 每個記憶單元分別存 1、2、3、4 個位元",
    "descZh": "NAND 每個記憶單元分別存 1、2、3、4 個位元",
    "descEn": "NAND cells that store 1, 2, 3 or 4 bits each",
    "chapter": "24"
  },
  {
    "en": "Slurry",
    "abbr": "",
    "zh": "研磨液",
    "desc": "CMP 使用、含研磨顆粒與化學品的液體",
    "descZh": "CMP 使用、含研磨顆粒與化學品的液體",
    "descEn": "The liquid of abrasive particles and chemicals used in CMP",
    "chapter": "8"
  },
  {
    "en": "Soft Error",
    "abbr": "",
    "zh": "軟錯誤",
    "desc": "由輻射粒子等造成、非永久性的位元錯誤",
    "descZh": "由輻射粒子等造成、非永久性的位元錯誤",
    "descEn": "A non-permanent bit error caused by things like radiation particles",
    "chapter": "24"
  },
  {
    "en": "Source",
    "abbr": "",
    "zh": "源極",
    "desc": "電晶體中電流流入的一端",
    "descZh": "電晶體中電流流入的一端",
    "descEn": "The terminal of a transistor where current flows in",
    "chapter": "2"
  },
  {
    "en": "Spacer",
    "abbr": "",
    "zh": "側壁間隔物",
    "desc": "閘極兩側的絕緣結構",
    "descZh": "閘極兩側的絕緣結構",
    "descEn": "The insulating structures on both sides of the gate",
    "chapter": "11"
  },
  {
    "en": "Specification Limit",
    "abbr": "",
    "zh": "規格界限",
    "desc": "產品要求的範圍，超出就代表不合格",
    "descZh": "產品要求的範圍，超出就代表不合格",
    "descEn": "The range a product requires; outside it, the product is out of spec",
    "chapter": "17"
  },
  {
    "en": "Split Lot",
    "abbr": "",
    "zh": "分批實驗",
    "desc": "把同一批晶圓分組，使用不同條件的實驗",
    "descZh": "把同一批晶圓分組，使用不同條件的實驗",
    "descEn": "An experiment that divides one lot into groups with different conditions",
    "chapter": "17"
  },
  {
    "en": "Sputtering",
    "abbr": "",
    "zh": "濺鍍",
    "desc": "用離子撞擊靶材，沉積金屬薄膜",
    "descZh": "用離子撞擊靶材，沉積金屬薄膜",
    "descEn": "Depositing a metal film by striking a target with ions",
    "chapter": "5"
  },
  {
    "en": "Staircase",
    "abbr": "",
    "zh": "階梯結構",
    "desc": "3D NAND 邊緣一階一階的結構，讓接觸窗分別接到每一層",
    "descZh": "3D NAND 邊緣一階一階的結構，讓接觸窗分別接到每一層",
    "descEn": "The stepped edge of a 3D NAND stack that lets contacts land on each layer",
    "chapter": "13"
  },
  {
    "en": "Static Random-Access Memory",
    "abbr": "SRAM",
    "zh": "靜態隨機存取記憶體",
    "desc": "常被拿來比較製程密度的記憶單元",
    "descZh": "常被拿來比較製程密度的記憶單元",
    "descEn": "A memory cell often used to compare process density",
    "chapter": "14"
  },
  {
    "en": "Statistical Process Control",
    "abbr": "SPC",
    "zh": "統計製程管制",
    "desc": "以管制圖監控製程的穩定性（結合 WECO / Nelson 判異規則、Cpk ≥ 1.67 六標準差目標，以及 R2R / FDC / VM 先進製程控制閉環）（以 ±3σ 管制界限與 Western Electric 規則區分隨機一般原因與特殊原因異常；嚴禁對管制線內白雜訊手動干預調機以免放大變異）",
    "descZh": "以管制圖監控製程的穩定性（結合 WECO / Nelson 判異規則、Cpk ≥ 1.67 六標準差目標，以及 R2R / FDC / VM 先進製程控制閉環）（以 ±3σ 管制界限與 Western Electric 規則區分隨機一般原因與特殊原因異常；嚴禁對管制線內白雜訊手動干預調機以免放大變異）",
    "descEn": "Monitoring process stability with control charts (combining WECO / Nelson out-of-control rules, Cpk ≥ 1.67 six-sigma capability targets, and closed-loop R2R / FDC / VM Advanced Process Control) (uses ±3σ control limits and Western Electric rules to separate common-cause noise from special-cause excursions; prohibits manual tampering)",
    "chapter": "17"
  },
  {
    "en": "Stealth Dicing",
    "abbr": "",
    "zh": "隱形切割",
    "desc": "用雷射在晶圓內部形成改質層，再讓晶粒分開",
    "descZh": "用雷射在晶圓內部形成改質層，再讓晶粒分開",
    "descEn": "Using a laser to form a modified layer inside the wafer and then separating the dies",
    "chapter": "20"
  },
  {
    "en": "Step Coverage",
    "abbr": "",
    "zh": "階梯覆蓋",
    "desc": "薄膜在高低起伏表面上的覆蓋均勻度",
    "descZh": "薄膜在高低起伏表面上的覆蓋均勻度",
    "descEn": "How evenly a film covers an uneven surface",
    "chapter": "5"
  },
  {
    "en": "Stepping",
    "abbr": "",
    "zh": "晶片版本",
    "desc": "晶片修正設計後的版本代號",
    "descZh": "晶片修正設計後的版本代號",
    "descEn": "The version label of a chip after a design fix",
    "chapter": "24"
  },
  {
    "en": "Stocker",
    "abbr": "",
    "zh": "倉儲",
    "desc": "暫時存放晶圓盒的自動倉庫",
    "descZh": "暫時存放晶圓盒的自動倉庫",
    "descEn": "An automated store for wafer carriers",
    "chapter": "1"
  },
  {
    "en": "Strained Silicon",
    "abbr": "",
    "zh": "應變矽",
    "desc": "讓矽晶格輕微變形，使電子或電洞跑得更快",
    "descZh": "讓矽晶格輕微變形，使電子或電洞跑得更快",
    "descEn": "Slightly deforming the silicon lattice so electrons or holes move faster",
    "chapter": "12"
  },
  {
    "en": "System Level Test",
    "abbr": "SLT",
    "zh": "系統級測試",
    "desc": "在接近實際產品的環境中測試晶片",
    "descZh": "在接近實際產品的環境中測試晶片",
    "descEn": "Testing a chip in an environment close to the real product",
    "chapter": "22"
  },
  {
    "en": "Target",
    "abbr": "",
    "zh": "靶材",
    "desc": "PVD 濺鍍時被離子撞擊的材料來源",
    "descZh": "PVD 濺鍍時被離子撞擊的材料來源",
    "descEn": "The material source struck by ions during PVD sputtering",
    "chapter": "5"
  },
  {
    "en": "Temperature Cycling",
    "abbr": "TC",
    "zh": "溫度循環",
    "desc": "反覆在高溫與低溫之間切換的可靠度測試（JEDEC JESD22-A104 -65°C 至 +150°C 循環測試，依 Coffin-Manson 模型驗證 C4/微凸塊、TSV 與底部填膠抗 CTE 熱疲勞能力）",
    "descZh": "反覆在高溫與低溫之間切換的可靠度測試（JEDEC JESD22-A104 -65°C 至 +150°C 循環測試，依 Coffin-Manson 模型驗證 C4/微凸塊、TSV 與底部填膠抗 CTE 熱疲勞能力）",
    "descEn": "A reliability test that switches repeatedly between high and low temperatures (JEDEC JESD22-A104 -65°C to +150°C cycling based on Coffin-Manson fatigue to qualify C4/micro-bumps, TSVs, and underfill against CTE mismatch)",
    "chapter": "22"
  },
  {
    "en": "Test Key",
    "abbr": "",
    "zh": "測試鍵",
    "desc": "切割道上專供電性量測的測試結構",
    "descZh": "切割道上專供電性量測的測試結構",
    "descEn": "A test structure in the scribe line used for electrical measurements",
    "chapter": "19"
  },
  {
    "en": "Tester",
    "abbr": "",
    "zh": "測試機",
    "desc": "送出測試訊號並判斷晶片反應的機台",
    "descZh": "送出測試訊號並判斷晶片反應的機台",
    "descEn": "The machine that sends test signals and judges the chip's response",
    "chapter": "19、22"
  },
  {
    "en": "Thermal Budget",
    "abbr": "",
    "zh": "熱預算",
    "desc": "晶圓在製程中經歷的高溫總量",
    "descZh": "晶圓在製程中經歷的高溫總量",
    "descEn": "The total high-temperature exposure a wafer experiences during processing",
    "chapter": "7"
  },
  {
    "en": "Thermal Oxidation",
    "abbr": "",
    "zh": "熱氧化",
    "desc": "在高溫下讓矽表面長出氧化層",
    "descZh": "在高溫下讓矽表面長出氧化層",
    "descEn": "Growing an oxide on silicon at high temperature",
    "chapter": "5"
  },
  {
    "en": "Threshold Voltage",
    "abbr": "Vt",
    "zh": "臨界電壓",
    "desc": "讓電晶體導通所需的最低閘極電壓（同一製程透過功函數金屬與偶極工程提供 ULVT / LVT / SVT / HVT 多重臨界電壓，在開關速度與 10 倍次臨界漏電之間精準取捨）",
    "descZh": "讓電晶體導通所需的最低閘極電壓（同一製程透過功函數金屬與偶極工程提供 ULVT / LVT / SVT / HVT 多重臨界電壓，在開關速度與 10 倍次臨界漏電之間精準取捨）",
    "descEn": "The minimum gate voltage needed to turn a transistor on (tuned via work-function metals and dipole engineering into ULVT / LVT / SVT / HVT flavors to trade off switching speed against 10x subthreshold leakage per 60–70 mV)",
    "chapter": "2、19"
  },
  {
    "en": "Through-Silicon Via",
    "abbr": "TSV",
    "zh": "矽穿孔",
    "desc": "垂直貫穿晶片的金屬導線（3D 與 2.5D 封裝核心結構，用於 HBM、3DS DRAM、SoIC、Foveros、X-Cube / SAINT 與矽中介層）（以 Bosch DRIE 深矽蝕刻搭配保形絕緣襯層與 CEAC 由底向上無空洞電鍍銅超填，構成 HBM 與 3D IC 垂直幹線）",
    "descZh": "垂直貫穿晶片的金屬導線（3D 與 2.5D 封裝核心結構，用於 HBM、3DS DRAM、SoIC、Foveros、X-Cube / SAINT 與矽中介層）（以 Bosch DRIE 深矽蝕刻搭配保形絕緣襯層與 CEAC 由底向上無空洞電鍍銅超填，構成 HBM 與 3D IC 垂直幹線）",
    "descEn": "A metal wire that passes vertically through a die (core vertical interconnect in 3D HBM, 3DS DRAM, SoIC, Foveros, X-Cube / SAINT, and 2.5D silicon interposers) (formed via Bosch DRIE, conformal liner, and CEAC bottom-up Cu superfilling to create vertical signal/power trunks in HBM and 3D ICs)",
    "chapter": "13、21"
  },
  {
    "en": "Time-Dependent Dielectric Breakdown",
    "abbr": "TDDB",
    "zh": "時間相依介電崩潰",
    "desc": "絕緣層長期承受電場後被擊穿",
    "descZh": "絕緣層長期承受電場後被擊穿",
    "descEn": "An insulator breaking down after long exposure to an electric field",
    "chapter": "22"
  },
  {
    "en": "Track-in / Track-out",
    "abbr": "",
    "zh": "進站與出站",
    "desc": "在系統上登記開始加工與完成加工",
    "descZh": "在系統上登記開始加工與完成加工",
    "descEn": "Recording in the system that processing has started or finished",
    "chapter": "23"
  },
  {
    "en": "Ultrapure Water",
    "abbr": "UPW",
    "zh": "超純水",
    "desc": "幾乎不含任何雜質的清洗用水（25°C 下理論極限電阻率達 18.18 MΩ·cm、TOC < 1 ppb，支撐 193nm 浸潤式微影水鏡與數百道無水痕清洗）",
    "descZh": "幾乎不含任何雜質的清洗用水（25°C 下理論極限電阻率達 18.18 MΩ·cm、TOC < 1 ppb，支撐 193nm 浸潤式微影水鏡與數百道無水痕清洗）",
    "descEn": "Cleaning water with almost no impurities (reaches theoretical intrinsic resistivity of 18.18 MΩ·cm at 25°C with TOC < 1 ppb for 193i immersion lithography and watermark-free cleans)",
    "chapter": "1、9"
  },
  {
    "en": "Underfill",
    "abbr": "",
    "zh": "底部填充",
    "desc": "填入覆晶晶粒與基板之間的膠材（包含傳統毛細底部填膠 CUF、3D HBM 熱壓非導電膜 NCF 與巨量回焊模塑底部填膠 MR-MUF）",
    "descZh": "填入覆晶晶粒與基板之間的膠材（包含傳統毛細底部填膠 CUF、3D HBM 熱壓非導電膜 NCF 與巨量回焊模塑底部填膠 MR-MUF）",
    "descEn": "The resin filled between a flip-chip die and the substrate (including capillary underfill CUF, non-conductive film NCF, and mass reflow molded underfill MR-MUF in 3D HBM)",
    "chapter": "20"
  },
  {
    "en": "Via",
    "abbr": "",
    "zh": "導通孔",
    "desc": "連接上下兩層金屬的金屬孔",
    "descZh": "連接上下兩層金屬的金屬孔",
    "descEn": "A metal-filled hole connecting two metal layers",
    "chapter": "10"
  },
  {
    "en": "Virtual Metrology",
    "abbr": "VM",
    "zh": "虛擬量測",
    "desc": "用機台加工時的數據推估量測結果",
    "descZh": "用機台加工時的數據推估量測結果",
    "descEn": "Estimating measurement results from tool data during processing",
    "chapter": "23"
  },
  {
    "en": "Wafer",
    "abbr": "",
    "zh": "晶圓",
    "desc": "用來製造晶片的圓形矽薄片",
    "descZh": "用來製造晶片的圓形矽薄片",
    "descEn": "The round silicon slice on which chips are made",
    "chapter": "3"
  },
  {
    "en": "Wafer Acceptance Test",
    "abbr": "WAT",
    "zh": "晶圓允收測試",
    "desc": "量測切割道上的測試鍵，確認製程結果（採用 Kelvin 四線式 Force/Sense 探針徹底消除引線寄生電阻，精準量測切割道測試鍵之 Vth、Idsat 與接觸電阻）",
    "descZh": "量測切割道上的測試鍵，確認製程結果（採用 Kelvin 四線式 Force/Sense 探針徹底消除引線寄生電阻，精準量測切割道測試鍵之 Vth、Idsat 與接觸電阻）",
    "descEn": "Measuring test keys in the scribe lines to confirm the process results (uses Kelvin 4-wire Force/Sense probing to nullify lead resistance and extract scribe-line Vth, Idsat, and contact resistance)",
    "chapter": "19"
  },
  {
    "en": "Wafer ID",
    "abbr": "",
    "zh": "晶圓編號",
    "desc": "雷射刻在晶圓上、用來追蹤每一片晶圓的編號",
    "descZh": "雷射刻在晶圓上、用來追蹤每一片晶圓的編號",
    "descEn": "A number laser-marked on a wafer to track it",
    "chapter": "3"
  },
  {
    "en": "Wafer Map",
    "abbr": "",
    "zh": "晶圓圖",
    "desc": "晶圓上每顆晶粒測試結果的分佈圖（將每顆晶粒之 CP 分級或量測值轉化為二維空間指紋：同心圓對應電漿環／CMP、靶心對應溫控、弧線對應機械刮傷、固定座標則對應光罩缺陷）",
    "descZh": "晶圓上每顆晶粒測試結果的分佈圖（將每顆晶粒之 CP 分級或量測值轉化為二維空間指紋：同心圓對應電漿環／CMP、靶心對應溫控、弧線對應機械刮傷、固定座標則對應光罩缺陷）",
    "descEn": "A map of the test results of every die on a wafer (spatial 2D fingerprint of CP bins or inline defects: rings point to plasma/CMP, bullseyes to ESC thermal zones, arcs to scratches, and repeaters to reticles)",
    "chapter": "16、19"
  },
  {
    "en": "Wafer Start",
    "abbr": "",
    "zh": "投片",
    "desc": "把空白晶圓投入生產",
    "descZh": "把空白晶圓投入生產",
    "descEn": "Releasing blank wafers into production",
    "chapter": "0"
  },
  {
    "en": "Wafer-Level Packaging",
    "abbr": "WLP",
    "zh": "晶圓級封裝",
    "desc": "直接在晶圓上完成封裝，尺寸接近晶粒本身（分為 1:1 裸晶尺寸的扇入型 Fan-In WLCSP，以及向外擴展並支援 3D PoP / SoW 的扇出型 FOWLP / InFO）",
    "descZh": "直接在晶圓上完成封裝，尺寸接近晶粒本身（分為 1:1 裸晶尺寸的扇入型 Fan-In WLCSP，以及向外擴展並支援 3D PoP / SoW 的扇出型 FOWLP / InFO）",
    "descEn": "Packaging done directly on the wafer, about the size of the die (divided into die-sized Fan-In WLCSP and expanded Fan-Out WLP / InFO / 3D InFO-PoP / InFO-SoW)",
    "chapter": "20"
  },
  {
    "en": "Wear Leveling",
    "abbr": "",
    "zh": "平均抹寫",
    "desc": "讓 NAND 各區塊磨損平均的韌體技術",
    "descZh": "讓 NAND 各區塊磨損平均的韌體技術",
    "descEn": "Firmware that spreads wear evenly across NAND blocks",
    "chapter": "24"
  },
  {
    "en": "Well",
    "abbr": "",
    "zh": "井",
    "desc": "為了做出 NMOS 或 PMOS 而摻雜的區域",
    "descZh": "為了做出 NMOS 或 PMOS 而摻雜的區域",
    "descEn": "A doped region for building NMOS or PMOS transistors",
    "chapter": "2、11"
  },
  {
    "en": "Wet Etch",
    "abbr": "",
    "zh": "濕蝕刻",
    "desc": "用化學溶液進行的蝕刻（搭配 RCA 清洗、乾式氣相清潔 Siconi 與超臨界 CO₂ 零表面張力乾燥 SCCO₂，防止 DRAM 高深寬比電容與 GAA 懸空奈米片倒塌）",
    "descZh": "用化學溶液進行的蝕刻（搭配 RCA 清洗、乾式氣相清潔 Siconi 與超臨界 CO₂ 零表面張力乾燥 SCCO₂，防止 DRAM 高深寬比電容與 GAA 懸空奈米片倒塌）",
    "descEn": "Etching with a chemical solution (paired with RCA cleans, dry vapor Siconi oxide removal, and zero-surface-tension Supercritical CO₂ drying to prevent DRAM capacitor and GAA nanosheet pattern collapse)",
    "chapter": "6"
  },
  {
    "en": "Wire Bonding",
    "abbr": "",
    "zh": "打線接合",
    "desc": "用細金屬線連接晶粒與封裝（除單晶粒導線架封裝外，亦廣泛用於 MCP / DDP / QDP / ODP 多晶粒階梯式 3D 垂直堆疊封裝）",
    "descZh": "用細金屬線連接晶粒與封裝（除單晶粒導線架封裝外，亦廣泛用於 MCP / DDP / QDP / ODP 多晶粒階梯式 3D 垂直堆疊封裝）",
    "descEn": "Connecting the die to the package with fine metal wires (used in single-die leadframes as well as 2-to-16-tier MCP / DDP / QDP 3D staircase die stacks)",
    "chapter": "20"
  },
  {
    "en": "Word Line",
    "abbr": "",
    "zh": "字元線",
    "desc": "記憶陣列中控制記憶單元開關的導線",
    "descZh": "記憶陣列中控制記憶單元開關的導線",
    "descEn": "The wire in a memory array that switches memory cells on and off",
    "chapter": "13"
  },
  {
    "en": "Work in Process",
    "abbr": "WIP",
    "zh": "在製品",
    "desc": "還在生產線上、尚未完成的晶圓",
    "descZh": "還在生產線上、尚未完成的晶圓",
    "descEn": "Wafers still on the line and not yet finished",
    "chapter": "1"
  },
  {
    "en": "Yield",
    "abbr": "",
    "zh": "良率",
    "desc": "好產品占全部產品的比例（大面積晶片遵循負二項叢集模型 Y_NB = (1+A·D0/α)^-α，而 3D 堆疊總良率為 Y_3D = (∏Y_KGD)·Y_bond^(N-1)）",
    "descZh": "好產品占全部產品的比例（大面積晶片遵循負二項叢集模型 Y_NB = (1+A·D0/α)^-α，而 3D 堆疊總良率為 Y_3D = (∏Y_KGD)·Y_bond^(N-1)）",
    "descEn": "The fraction of good products among all products made (large dies follow the Negative Binomial model Y_NB = (1+A·D0/α)^-α, while 3D stacks obey compound yield Y_3D = (∏Y_KGD)·Y_bond^(N-1))",
    "chapter": "16"
  },
  {
    "en": "Yield Learning Curve",
    "abbr": "",
    "zh": "良率學習曲線",
    "desc": "新製程良率隨時間逐步爬升的過程",
    "descZh": "新製程良率隨時間逐步爬升的過程",
    "descEn": "The gradual rise in yield of a new process over time",
    "chapter": "16"
  }
];

export const JARGON_DATA = [
  {
    "term": "Lot",
    "termZh": "Lot",
    "termEn": "Lot",
    "taiwanese": "Lot",
    "meaning": "一批晶圓，最多 25 片（300mm 晶圓廠標準 1 Lot = 25 片晶圓，裝載於單一密封 FOUP 中，對濕氣敏感的站點會再充氮；為 MES 追蹤基本單位，代工計價則多以片為單位）",
    "meaningZh": "一批晶圓，最多 25 片（300mm 晶圓廠標準 1 Lot = 25 片晶圓，裝載於單一密封 FOUP 中，對濕氣敏感的站點會再充氮；為 MES 追蹤基本單位，代工計價則多以片為單位）",
    "meaningEn": "A group of wafers, up to 25 (in 300mm fabs, 1 standard lot = 25 wafers housed in a single sealed FOUP that is N₂-purged at moisture-sensitive steps; the lot is the fundamental MES tracking unit, while foundry pricing is usually per wafer)",
    "example": "「這個 Lot 今天要出貨。」",
    "exampleZh": "「這個 Lot 今天要出貨。」",
    "exampleEn": "\"This lot ships today.\"",
    "category": "晶圓與批次",
    "categoryZh": "晶圓與批次",
    "categoryEn": "Wafers and lots"
  },
  {
    "term": "投片（Wafer Start）",
    "termZh": "投片（Wafer Start）",
    "termEn": "Wafer start",
    "taiwanese": "投片",
    "meaning": "把空白晶圓投入生產",
    "meaningZh": "把空白晶圓投入生產",
    "meaningEn": "Releasing blank wafers into production",
    "example": "「這個月的投片量增加了。」",
    "exampleZh": "「這個月的投片量增加了。」",
    "exampleEn": "\"Wafer starts are up this month.\"",
    "category": "晶圓與批次",
    "categoryZh": "晶圓與批次",
    "categoryEn": "Wafers and lots"
  },
  {
    "term": "Fab Out",
    "termZh": "Fab Out",
    "termEn": "Fab out",
    "taiwanese": "Fab Out",
    "meaning": "晶圓完成前段製程，離開晶圓廠",
    "meaningZh": "晶圓完成前段製程，離開晶圓廠",
    "meaningEn": "Wafers finishing the front end and leaving the fab",
    "example": "「這批預計下週 Fab Out。」",
    "exampleZh": "「這批預計下週 Fab Out。」",
    "exampleEn": "\"This lot should fab out next week.\"",
    "category": "晶圓與批次",
    "categoryZh": "晶圓與批次",
    "categoryEn": "Wafers and lots"
  },
  {
    "term": "Hot Lot",
    "termZh": "Hot Lot",
    "termEn": "Hot lot",
    "taiwanese": "Hot Lot",
    "meaning": "優先生產的急件（最高等級稱 Super Hot Lot 或 Hand-Carry，由 RTD 系統強制插隊預約機台，用於關鍵客戶 Tape-out 樣品或斷線搶救）",
    "meaningZh": "優先生產的急件（最高等級稱 Super Hot Lot 或 Hand-Carry，由 RTD 系統強制插隊預約機台，用於關鍵客戶 Tape-out 樣品或斷線搶救）",
    "meaningEn": "A lot with production priority (top tier is Super Hot Lot or Hand-Carry, granted preemptive tool reservation by RTD for flagship customer bring-up or line-down recovery)",
    "example": "「這批是 Hot Lot，到站先跑。」",
    "exampleZh": "「這批是 Hot Lot，到站先跑。」",
    "exampleEn": "\"This is a hot lot. Run it as soon as it arrives.\"",
    "category": "晶圓與批次",
    "categoryZh": "晶圓與批次",
    "categoryEn": "Wafers and lots"
  },
  {
    "term": "Split",
    "termZh": "Split",
    "termEn": "Split",
    "taiwanese": "Split",
    "meaning": "把一批晶圓分成幾組，做不同條件（常於新製程 DOE 實驗或異常排查時拆出數片試跑不同 Recipe，合批前須設定 Future Hold 於量測站比對數據）",
    "meaningZh": "把一批晶圓分成幾組，做不同條件（常於新製程 DOE 實驗或異常排查時拆出數片試跑不同 Recipe，合批前須設定 Future Hold 於量測站比對數據）",
    "meaningEn": "Dividing a lot into groups that get different conditions (used in DOE matrix splits or troubleshooting to run variant recipes on subset wafers, gated by a Future Hold at inline metrology prior to merge)",
    "example": "「這批要 Split 成三組條件。」",
    "exampleZh": "「這批要 Split 成三組條件。」",
    "exampleEn": "\"Split this lot into three conditions.\"",
    "category": "晶圓與批次",
    "categoryZh": "晶圓與批次",
    "categoryEn": "Wafers and lots"
  },
  {
    "term": "Merge",
    "termZh": "Merge",
    "termEn": "Merge",
    "taiwanese": "Merge",
    "meaning": "把分開的晶圓合回同一批",
    "meaningZh": "把分開的晶圓合回同一批",
    "meaningEn": "Combining split wafers back into one lot",
    "example": "「實驗做完就 Merge 回去。」",
    "exampleZh": "「實驗做完就 Merge 回去。」",
    "exampleEn": "\"Merge them back once the experiment is done.\"",
    "category": "晶圓與批次",
    "categoryZh": "晶圓與批次",
    "categoryEn": "Wafers and lots"
  },
  {
    "term": "Bank",
    "termZh": "Bank",
    "termEn": "Bank",
    "taiwanese": "Bank",
    "meaning": "讓晶圓暫停在某個步驟等待",
    "meaningZh": "讓晶圓暫停在某個步驟等待",
    "meaningEn": "Parking wafers at a step to wait",
    "example": "「這批先 Bank 在金屬層前面。」",
    "exampleZh": "「這批先 Bank 在金屬層前面。」",
    "exampleEn": "\"Bank this lot before the metal layers.\"",
    "category": "晶圓與批次",
    "categoryZh": "晶圓與批次",
    "categoryEn": "Wafers and lots"
  },
  {
    "term": "WIP",
    "termZh": "WIP",
    "termEn": "WIP",
    "taiwanese": "WIP",
    "meaning": "還在生產線上的晶圓",
    "meaningZh": "還在生產線上的晶圓",
    "meaningEn": "Wafers still on the line",
    "example": "「黃光前面的 WIP 堆太多了。」",
    "exampleZh": "「黃光前面的 WIP 堆太多了。」",
    "exampleEn": "\"Too much WIP is piling up in front of photo.\"",
    "category": "晶圓與批次",
    "categoryZh": "晶圓與批次",
    "categoryEn": "Wafers and lots"
  },
  {
    "term": "Move",
    "termZh": "Move",
    "termEn": "Moves",
    "taiwanese": "Move",
    "meaning": "一段時間內晶圓完成的步驟數，用來衡量產出",
    "meaningZh": "一段時間內晶圓完成的步驟數，用來衡量產出",
    "meaningEn": "The number of process steps completed in a period, used to measure output",
    "example": "「今天全廠的 Move 有達標嗎？」",
    "exampleZh": "「今天全廠的 Move 有達標嗎？」",
    "exampleEn": "\"Did the fab hit its move target today?\"",
    "category": "晶圓與批次",
    "categoryZh": "晶圓與批次",
    "categoryEn": "Wafers and lots"
  },
  {
    "term": "控片",
    "termZh": "控片",
    "termEn": "Monitor wafer",
    "taiwanese": "控片",
    "meaning": "用來檢查機台狀態的測試晶圓（Monitor Wafer）（通常為無圖形裸矽晶圓 Blanket Wafer，用於監控機台微粒數 Particle、平均膜厚與蝕刻率是否穩定）",
    "meaningZh": "用來檢查機台狀態的測試晶圓（Monitor Wafer）（通常為無圖形裸矽晶圓 Blanket Wafer，用於監控機台微粒數 Particle、平均膜厚與蝕刻率是否穩定）",
    "meaningEn": "A test wafer used to check the condition of a tool (typically unpatterned blanket wafers run daily to verify chamber particle adders, film thickness, and etch rate stability)",
    "example": "「先跑一片控片確認膜厚。」",
    "exampleZh": "「先跑一片控片確認膜厚。」",
    "exampleEn": "\"Run a monitor first to check the film thickness.\"",
    "category": "晶圓與批次",
    "categoryZh": "晶圓與批次",
    "categoryEn": "Wafers and lots"
  },
  {
    "term": "擋片",
    "termZh": "擋片",
    "termEn": "Dummy wafer",
    "taiwanese": "擋片",
    "meaning": "用來填補空位或調整機台的晶圓（Dummy Wafer）（用於填滿爐管批次槽位以維持氣流與熱場均勻，或於開腔後跑貨前用來墊底暖機）",
    "meaningZh": "用來填補空位或調整機台的晶圓（Dummy Wafer）（用於填滿爐管批次槽位以維持氣流與熱場均勻，或於開腔後跑貨前用來墊底暖機）",
    "meaningEn": "A wafer used to fill empty slots or condition a tool (used to fill empty furnace boat slots for thermal/flow uniformity or to warm up chambers prior to product runs)",
    "example": "「爐管空位記得補擋片。」",
    "exampleZh": "「爐管空位記得補擋片。」",
    "exampleEn": "\"Remember to fill the empty furnace slots with dummies.\"",
    "category": "晶圓與批次",
    "categoryZh": "晶圓與批次",
    "categoryEn": "Wafers and lots"
  },
  {
    "term": "破片",
    "termZh": "破片",
    "termEn": "Broken wafer",
    "taiwanese": "破片",
    "meaning": "晶圓破裂",
    "meaningZh": "晶圓破裂",
    "meaningEn": "A cracked or broken wafer",
    "example": "「機械手臂取片時破片了。」",
    "exampleZh": "「機械手臂取片時破片了。」",
    "exampleEn": "\"The robot broke a wafer while picking it up.\"",
    "category": "晶圓與批次",
    "categoryZh": "晶圓與批次",
    "categoryEn": "Wafers and lots"
  },
  {
    "term": "Recipe",
    "termZh": "Recipe",
    "termEn": "Recipe",
    "taiwanese": "Recipe",
    "meaning": "機台執行製程用的參數組合（由 RMS 配方管理系統集中鎖定並於進站時由 EAP 自動比對 Checksum，嚴禁現場人員手動改參數）",
    "meaningZh": "機台執行製程用的參數組合（由 RMS 配方管理系統集中鎖定並於進站時由 EAP 自動比對 Checksum，嚴禁現場人員手動改參數）",
    "meaningEn": "The set of parameters a tool uses to run a process (centrally locked in RMS and checksum-verified by EAP upon Track-In; manual console edits are strictly blocked)",
    "example": "「這道的 Recipe 換新版本了。」",
    "exampleZh": "「這道的 Recipe 換新版本了。」",
    "exampleEn": "\"There's a new version of the recipe for this step.\"",
    "category": "機台",
    "categoryZh": "機台",
    "categoryEn": "Tools"
  },
  {
    "term": "PM",
    "termZh": "PM",
    "termEn": "PM",
    "taiwanese": "PM",
    "meaning": "定期保養（依累積膜厚或 RF 時數定期拆洗腔體更換石英環／耗材，PM 後必須完成 Seasoning 與 Qual 才能復機）",
    "meaningZh": "定期保養（依累積膜厚或 RF 時數定期拆洗腔體更換石英環／耗材，PM 後必須完成 Seasoning 與 Qual 才能復機）",
    "meaningEn": "Scheduled preventive maintenance (scheduled by accumulated film thickness or RF hours to replace consumables; requires Seasoning and Qual before returning to production)",
    "example": "「這台今天下午排 PM。」",
    "exampleZh": "「這台今天下午排 PM。」",
    "exampleEn": "\"This tool has PM this afternoon.\"",
    "category": "機台",
    "categoryZh": "機台",
    "categoryEn": "Tools"
  },
  {
    "term": "Down（Down 機）",
    "termZh": "Down（Down 機）",
    "termEn": "Down",
    "taiwanese": "Down（Down 機）",
    "meaning": "機台故障或停用",
    "meaningZh": "機台故障或停用",
    "meaningEn": "A tool that is broken or out of service",
    "example": "「蝕刻機 Down 了，已經通知 EE。」",
    "exampleZh": "「蝕刻機 Down 了，已經通知 EE。」",
    "exampleEn": "\"The etcher is down. EE has been notified.\"",
    "category": "機台",
    "categoryZh": "機台",
    "categoryEn": "Tools"
  },
  {
    "term": "復機",
    "termZh": "復機",
    "termEn": "Back up",
    "taiwanese": "復機",
    "meaning": "機台修好、恢復生產",
    "meaningZh": "機台修好、恢復生產",
    "meaningEn": "A tool repaired and back in production",
    "example": "「這台預計晚上復機。」",
    "exampleZh": "「這台預計晚上復機。」",
    "exampleEn": "\"This tool should be back up tonight.\"",
    "category": "機台",
    "categoryZh": "機台",
    "categoryEn": "Tools"
  },
  {
    "term": "Qual",
    "termZh": "Qual",
    "termEn": "Qual",
    "taiwanese": "Qual",
    "meaning": "確認機台狀態合格的驗證",
    "meaningZh": "確認機台狀態合格的驗證",
    "meaningEn": "The check that confirms a tool is fit for production",
    "example": "「PM 完要先 Qual 過才能跑貨。」",
    "exampleZh": "「PM 完要先 Qual 過才能跑貨。」",
    "exampleEn": "\"After PM it has to pass qual before it can run product.\"",
    "category": "機台",
    "categoryZh": "機台",
    "categoryEn": "Tools"
  },
  {
    "term": "Seasoning",
    "termZh": "Seasoning",
    "termEn": "Seasoning",
    "taiwanese": "Seasoning",
    "meaning": "保養後先跑擋片，讓腔體穩定（開腔大修後先跑數片擋片鍍上一層薄保護膜，讓腔壁化學環境與阻抗回到穩定狀態）",
    "meaningZh": "保養後先跑擋片，讓腔體穩定（開腔大修後先跑數片擋片鍍上一層薄保護膜，讓腔壁化學環境與阻抗回到穩定狀態）",
    "meaningEn": "Running dummy wafers after maintenance to stabilize the chamber (running dummy wafers after wet PM to coat chamber walls and stabilize plasma impedance and radical recombination rates)",
    "example": "「先 Season 二十片擋片。」",
    "exampleZh": "「先 Season 二十片擋片。」",
    "exampleEn": "\"Season it with twenty dummies first.\"",
    "category": "機台",
    "categoryZh": "機台",
    "categoryEn": "Tools"
  },
  {
    "term": "Chamber",
    "termZh": "Chamber",
    "termEn": "Chamber",
    "taiwanese": "Chamber",
    "meaning": "機台中實際做製程的腔體",
    "meaningZh": "機台中實際做製程的腔體",
    "meaningEn": "The part of a tool where processing actually happens",
    "example": "「這片是在 B 腔做的。」",
    "exampleZh": "「這片是在 B 腔做的。」",
    "exampleEn": "\"This wafer ran in chamber B.\"",
    "category": "機台",
    "categoryZh": "機台",
    "categoryEn": "Tools"
  },
  {
    "term": "Idle",
    "termZh": "Idle",
    "termEn": "Idle",
    "taiwanese": "Idle",
    "meaning": "機台閒置、沒有晶圓可跑",
    "meaningZh": "機台閒置、沒有晶圓可跑",
    "meaningEn": "A tool with no wafers to run",
    "example": "「這台 Idle 很久了。」",
    "exampleZh": "「這台 Idle 很久了。」",
    "exampleEn": "\"This tool has been idle for a long time.\"",
    "category": "機台",
    "categoryZh": "機台",
    "categoryEn": "Tools"
  },
  {
    "term": "綁機（Dedication）",
    "termZh": "綁機（Dedication）",
    "termEn": "Dedication",
    "taiwanese": "綁機",
    "meaning": "指定晶圓只能在特定機台上做",
    "meaningZh": "指定晶圓只能在特定機台上做",
    "meaningEn": "Restricting wafers to a specific tool",
    "example": "「這層要綁同一台曝光機。」",
    "exampleZh": "「這層要綁同一台曝光機。」",
    "exampleEn": "\"This layer has to be dedicated to the same scanner.\"",
    "category": "機台",
    "categoryZh": "機台",
    "categoryEn": "Tools"
  },
  {
    "term": "Load Port",
    "termZh": "Load Port",
    "termEn": "Load port",
    "taiwanese": "Load Port",
    "meaning": "機台前方放晶圓盒的平台",
    "meaningZh": "機台前方放晶圓盒的平台",
    "meaningEn": "The platform at the front of a tool where the wafer carrier goes",
    "example": "「Load Port 讀不到 FOUP 的編號。」",
    "exampleZh": "「Load Port 讀不到 FOUP 的編號。」",
    "exampleEn": "\"The load port can't read the FOUP ID.\"",
    "category": "機台",
    "categoryZh": "機台",
    "categoryEn": "Tools"
  },
  {
    "term": "進站（Track-in）",
    "termZh": "進站（Track-in）",
    "termEn": "Track-in",
    "taiwanese": "進站",
    "meaning": "在系統上登記開始加工",
    "meaningZh": "在系統上登記開始加工",
    "meaningEn": "Recording in the system that processing has started",
    "example": "「貨放上去記得先進站。」",
    "exampleZh": "「貨放上去記得先進站。」",
    "exampleEn": "\"Load the lot and track it in.\"",
    "category": "系統與流程",
    "categoryZh": "系統與流程",
    "categoryEn": "Systems and flow"
  },
  {
    "term": "出站（Track-out）",
    "termZh": "出站（Track-out）",
    "termEn": "Track-out",
    "taiwanese": "出站",
    "meaning": "在系統上登記完成加工",
    "meaningZh": "在系統上登記完成加工",
    "meaningEn": "Recording in the system that processing is finished",
    "example": "「機台跑完了，記得出站。」",
    "exampleZh": "「機台跑完了，記得出站。」",
    "exampleEn": "\"The tool's done. Remember to track out.\"",
    "category": "系統與流程",
    "categoryZh": "系統與流程",
    "categoryEn": "Systems and flow"
  },
  {
    "term": "Hold",
    "termZh": "Hold",
    "termEn": "Hold",
    "taiwanese": "Hold",
    "meaning": "暫停晶圓或機台的生產（分工程師手動鎖批與 SPC/FDC/Q-Time 觸發之系統自動鎖批 Auto-Hold，未完成根因調查與簽核前無法進下一站）",
    "meaningZh": "暫停晶圓或機台的生產（分工程師手動鎖批與 SPC/FDC/Q-Time 觸發之系統自動鎖批 Auto-Hold，未完成根因調查與簽核前無法進下一站）",
    "meaningEn": "Stopping production of a lot or a tool (triggered manually or automatically by SPC/FDC/Q-Time violations; locks the lot in MES until disposition sign-off)",
    "example": "「這批被 Hold 了，原因是 Q-Time 超過。」",
    "exampleZh": "「這批被 Hold 了，原因是 Q-Time 超過。」",
    "exampleEn": "\"This lot is on hold because its Q-time expired.\"",
    "category": "系統與流程",
    "categoryZh": "系統與流程",
    "categoryEn": "Systems and flow"
  },
  {
    "term": "Release",
    "termZh": "Release",
    "termEn": "Release",
    "taiwanese": "Release",
    "meaning": "解除 Hold，放行繼續生產",
    "meaningZh": "解除 Hold，放行繼續生產",
    "meaningEn": "Lifting a hold so production can continue",
    "example": "「工程師確認沒問題，可以 Release。」",
    "exampleZh": "「工程師確認沒問題，可以 Release。」",
    "exampleEn": "\"Engineering says it's fine. You can release it.\"",
    "category": "系統與流程",
    "categoryZh": "系統與流程",
    "categoryEn": "Systems and flow"
  },
  {
    "term": "Q-Time",
    "termZh": "Q-Time",
    "termEn": "Q-time",
    "taiwanese": "Q-Time",
    "meaning": "兩站之間允許等待的時間（如清洗後進磊晶或銅退火前的最長等待時間上限，一旦超時表面長出原生氧化層即由 MES 自動鎖批 Auto-Hold）",
    "meaningZh": "兩站之間允許等待的時間（如清洗後進磊晶或銅退火前的最長等待時間上限，一旦超時表面長出原生氧化層即由 MES 自動鎖批 Auto-Hold）",
    "meaningEn": "The time allowed to wait between two steps (strict maximum wait window between coupled steps such as pre-epi clean to epitaxy; expiry triggers immediate MES Auto-Hold)",
    "example": "「這批 Q-Time 快到了，先跑它。」",
    "exampleZh": "「這批 Q-Time 快到了，先跑它。」",
    "exampleEn": "\"This lot's Q-time is almost up. Run it first.\"",
    "category": "系統與流程",
    "categoryZh": "系統與流程",
    "categoryEn": "Systems and flow"
  },
  {
    "term": "派工",
    "termZh": "派工",
    "termEn": "Dispatching",
    "taiwanese": "派工",
    "meaning": "決定機台下一批要跑哪一批晶圓",
    "meaningZh": "決定機台下一批要跑哪一批晶圓",
    "meaningEn": "Deciding which lot a tool runs next",
    "example": "「派工系統把這批排在最前面。」",
    "exampleZh": "「派工系統把這批排在最前面。」",
    "exampleEn": "\"Dispatching put this lot at the top of the list.\"",
    "category": "系統與流程",
    "categoryZh": "系統與流程",
    "categoryEn": "Systems and flow"
  },
  {
    "term": "跑貨",
    "termZh": "跑貨",
    "termEn": "Run product",
    "taiwanese": "跑貨",
    "meaning": "讓產品晶圓在機台上生產",
    "meaningZh": "讓產品晶圓在機台上生產",
    "meaningEn": "Processing product wafers on a tool",
    "example": "「這台現在可以跑貨了嗎？」",
    "exampleZh": "「這台現在可以跑貨了嗎？」",
    "exampleEn": "\"Can this tool run product yet?\"",
    "category": "系統與流程",
    "categoryZh": "系統與流程",
    "categoryEn": "Systems and flow"
  },
  {
    "term": "帳實不符",
    "termZh": "帳實不符",
    "termEn": "Records don't match",
    "taiwanese": "帳實不符",
    "meaning": "系統紀錄和實際狀況不一致",
    "meaningZh": "系統紀錄和實際狀況不一致",
    "meaningEn": "The system records do not match what is physically happening",
    "example": "「系統顯示已出站，晶圓卻還在機台裡，帳實不符。」",
    "exampleZh": "「系統顯示已出站，晶圓卻還在機台裡，帳實不符。」",
    "exampleEn": "\"The system says it tracked out, but the wafers are still in the tool. The records don't match.\"",
    "category": "系統與流程",
    "categoryZh": "系統與流程",
    "categoryEn": "Systems and flow"
  },
  {
    "term": "OOC",
    "termZh": "OOC",
    "termEn": "OOC",
    "taiwanese": "OOC",
    "meaning": "數據超出管制界限",
    "meaningZh": "數據超出管制界限",
    "meaningEn": "Data outside the control limits",
    "example": "「這點 OOC 了，照 OCAP 處理。」",
    "exampleZh": "「這點 OOC 了，照 OCAP 處理。」",
    "exampleEn": "\"This point is OOC. Follow the OCAP.\"",
    "category": "品質與異常",
    "categoryZh": "品質與異常",
    "categoryEn": "Quality and abnormalities"
  },
  {
    "term": "OOS",
    "termZh": "OOS",
    "termEn": "OOS",
    "taiwanese": "OOS",
    "meaning": "數據超出規格",
    "meaningZh": "數據超出規格",
    "meaningEn": "Data outside the specification",
    "example": "「膜厚 OOS，要開 MRB。」",
    "exampleZh": "「膜厚 OOS，要開 MRB。」",
    "exampleEn": "\"Film thickness is OOS. We need an MRB.\"",
    "category": "品質與異常",
    "categoryZh": "品質與異常",
    "categoryEn": "Quality and abnormalities"
  },
  {
    "term": "Rework",
    "termZh": "Rework",
    "termEn": "Rework",
    "taiwanese": "Rework",
    "meaning": "重新製作，主要用在微影（最具代表性為黃光微影對準超規但尚未進蝕刻前，將光阻洗掉重塗重曝，通常可挽救晶圓，不必報廢）",
    "meaningZh": "重新製作，主要用在微影（最具代表性為黃光微影對準超規但尚未進蝕刻前，將光阻洗掉重塗重曝，通常可挽救晶圓，不必報廢）",
    "meaningEn": "Doing a step again, mainly in lithography (classically used when post-litho ADI overlay/CD fails prior to etching: resist is stripped, cleaned, and re-exposed, which usually saves the wafer from scrap)",
    "example": "「ADI 沒過，要 Rework。」",
    "exampleZh": "「ADI 沒過，要 Rework。」",
    "exampleEn": "\"ADI failed, so it needs rework.\"",
    "category": "品質與異常",
    "categoryZh": "品質與異常",
    "categoryEn": "Quality and abnormalities"
  },
  {
    "term": "Scrap",
    "termZh": "Scrap",
    "termEn": "Scrap",
    "taiwanese": "Scrap",
    "meaning": "報廢",
    "meaningZh": "報廢",
    "meaningEn": "Taking wafers out of production for good",
    "example": "「這片破片了，只能 Scrap。」",
    "exampleZh": "「這片破片了，只能 Scrap。」",
    "exampleEn": "\"This wafer is broken. It can only be scrapped.\"",
    "category": "品質與異常",
    "categoryZh": "品質與異常",
    "categoryEn": "Quality and abnormalities"
  },
  {
    "term": "Excursion",
    "termZh": "Excursion",
    "termEn": "Excursion",
    "taiwanese": "Excursion",
    "meaning": "突發的品質異常事件（突發性大規模良率崩跌或連續缺陷事件，須立即啟動 OCAP、召集戰情室 War-Room 並執行章魚防堵法）",
    "meaningZh": "突發的品質異常事件（突發性大規模良率崩跌或連續缺陷事件，須立即啟動 OCAP、召集戰情室 War-Room 並執行章魚防堵法）",
    "meaningEn": "A sudden quality problem (sudden fleet or lot-wide yield/defect spike requiring immediate OCAP activation, War-Room triage, and Octopus sister-lot containment)",
    "example": "「昨天那次缺陷的 Excursion 影響了三批。」",
    "exampleZh": "「昨天那次缺陷的 Excursion 影響了三批。」",
    "exampleEn": "\"Yesterday's defect excursion hit three lots.\"",
    "category": "品質與異常",
    "categoryZh": "品質與異常",
    "categoryEn": "Quality and abnormalities"
  },
  {
    "term": "MRB",
    "termZh": "MRB",
    "termEn": "MRB",
    "taiwanese": "MRB",
    "meaning": "跨部門判定不合格品處置的會議（跨部門由 PIE、YE、PE、QE 共同審理重大異常批之處置權責會議，決定重工、特採放行或報廢）",
    "meaningZh": "跨部門判定不合格品處置的會議（跨部門由 PIE、YE、PE、QE 共同審理重大異常批之處置權責會議，決定重工、特採放行或報廢）",
    "meaningEn": "A cross-functional meeting that decides what to do with nonconforming material (cross-functional governance board uniting PIE, YE, PE, and Quality to authorize rework, concession release, or scrap for major excursion lots)",
    "example": "「這批要開 MRB 決定。」",
    "exampleZh": "「這批要開 MRB 決定。」",
    "exampleEn": "\"This lot needs an MRB decision.\"",
    "category": "品質與異常",
    "categoryZh": "品質與異常",
    "categoryEn": "Quality and abnormalities"
  },
  {
    "term": "Map",
    "termZh": "Map",
    "termEn": "Map",
    "taiwanese": "Map",
    "meaning": "晶圓圖",
    "meaningZh": "晶圓圖",
    "meaningEn": "Wafer map",
    "example": "「看一下這片的 Map 有沒有刮痕。」",
    "exampleZh": "「看一下這片的 Map 有沒有刮痕。」",
    "exampleEn": "\"Check this wafer's map for scratches.\"",
    "category": "品質與異常",
    "categoryZh": "品質與異常",
    "categoryEn": "Quality and abnormalities"
  },
  {
    "term": "Particle",
    "termZh": "Particle",
    "termEn": "Particles",
    "taiwanese": "Particle",
    "meaning": "微粒",
    "meaningZh": "微粒",
    "meaningEn": "Tiny particles on the wafer",
    "example": "「這片的 Particle 數超標。」",
    "exampleZh": "「這片的 Particle 數超標。」",
    "exampleEn": "\"The particle count on this wafer is over the limit.\"",
    "category": "品質與異常",
    "categoryZh": "品質與異常",
    "categoryEn": "Quality and abnormalities"
  },
  {
    "term": "黃光",
    "termZh": "黃光",
    "termEn": "Photo",
    "taiwanese": "黃光 (\"yellow light\")",
    "meaning": "微影區，因照明是黃色而得名",
    "meaningZh": "微影區，因照明是黃色而得名",
    "meaningEn": "The lithography area, named after its yellow lighting",
    "example": "「這批卡在黃光。」",
    "exampleZh": "「這批卡在黃光。」",
    "exampleEn": "\"This lot is stuck in photo.\"",
    "category": "區域與人",
    "categoryZh": "區域與人",
    "categoryEn": "Areas and people"
  },
  {
    "term": "爐管",
    "termZh": "爐管",
    "termEn": "Diffusion",
    "taiwanese": "爐管",
    "meaning": "氧化、退火等批次式高溫機台的區域",
    "meaningZh": "氧化、退火等批次式高溫機台的區域",
    "meaningEn": "The area of high-temperature batch tools for oxidation and annealing",
    "example": "「爐管今天組批比較慢。」",
    "exampleZh": "「爐管今天組批比較慢。」",
    "exampleEn": "\"Furnace batching is slow today.\"",
    "category": "區域與人",
    "categoryZh": "區域與人",
    "categoryEn": "Areas and people"
  },
  {
    "term": "Wet",
    "termZh": "Wet",
    "termEn": "Wets",
    "taiwanese": "Wet",
    "meaning": "濕式清洗與濕蝕刻區",
    "meaningZh": "濕式清洗與濕蝕刻區",
    "meaningEn": "The wet cleaning and wet etching area",
    "example": "「這道要先到 Wet 洗一下。」",
    "exampleZh": "「這道要先到 Wet 洗一下。」",
    "exampleEn": "\"Send it to wets for a clean first.\"",
    "category": "區域與人",
    "categoryZh": "區域與人",
    "categoryEn": "Areas and people"
  },
  {
    "term": "PE、EE、PIE、YE",
    "termZh": "PE、EE、PIE、YE",
    "termEn": "PE, EE, PIE, YE",
    "taiwanese": "PE、EE、PIE、YE",
    "meaning": "製程、設備、製程整合、良率工程師（在 2.5D/3D 封裝時代更緊密串聯測試工程 TE、封裝工程 PKG 與故障分析 FA，形成全價值鏈工程鐵三角）",
    "meaningZh": "製程、設備、製程整合、良率工程師（在 2.5D/3D 封裝時代更緊密串聯測試工程 TE、封裝工程 PKG 與故障分析 FA，形成全價值鏈工程鐵三角）",
    "meaningEn": "Process, equipment, process integration and yield engineers (working alongside Test Engineering TE, Packaging PKG, and Failure Analysis FA to form the core fab engineering triad)",
    "example": "「這個問題要找 PIE 判斷。」",
    "exampleZh": "「這個問題要找 PIE 判斷。」",
    "exampleEn": "\"Let the PIE make the call on this one.\"",
    "category": "區域與人",
    "categoryZh": "區域與人",
    "categoryEn": "Areas and people"
  },
  {
    "term": "交接",
    "termZh": "交接",
    "termEn": "Handover",
    "taiwanese": "交接",
    "meaning": "換班時說明機台與晶圓的狀況",
    "meaningZh": "換班時說明機台與晶圓的狀況",
    "meaningEn": "Passing on the status of tools and wafers at shift change",
    "example": "「交接時要講清楚這台還在觀察。」",
    "exampleZh": "「交接時要講清楚這台還在觀察。」",
    "exampleEn": "\"At handover, make it clear this tool is still being watched.\"",
    "category": "區域與人",
    "categoryZh": "區域與人",
    "categoryEn": "Areas and people"
  }
];
