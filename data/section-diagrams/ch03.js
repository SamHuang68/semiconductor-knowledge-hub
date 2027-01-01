// ch03 的段落示意圖規格：章節頁只載入本章這一檔（section-diagrams.js 的 loadSectionDiagrams）。
// 規則與查核方式見 data/section-diagrams.js 開頭；全部章節的彙總陣列也在該檔，供檢查腳本使用。
export const SECTION_DIAGRAMS = [
  {
    "chapterId": "ch03",
    "headingZh": "晶圓尺寸",
    "headingEn": "Wafer sizes",
    "type": "pictorial",
    "draw": "waferSizes",
    "sourcedNumbers": true,
    "sourceZh": "四個圓的直徑依本段正文的數值，按同一比例繪製。",
    "sourceEn": "The four diameters use the values in this section, drawn to one scale.",
    "captionZh": "150 到 450 mm 晶圓按直徑等比例並排。",
    "captionEn": "Wafers from 150 mm to 450 mm side by side, diameters to scale.",
    "labels": [
      {
        "key": "d150",
        "zh": "150 mm",
        "en": "150 mm"
      },
      {
        "key": "n150",
        "zh": "6 吋",
        "en": "6-inch"
      },
      {
        "key": "d200",
        "zh": "200 mm",
        "en": "200 mm"
      },
      {
        "key": "n200",
        "zh": "8 吋",
        "en": "8-inch"
      },
      {
        "key": "d300",
        "zh": "300 mm",
        "en": "300 mm"
      },
      {
        "key": "n300",
        "zh": "12 吋",
        "en": "12-inch"
      },
      {
        "key": "d450",
        "zh": "450 mm",
        "en": "450 mm"
      },
      {
        "key": "area",
        "zh": "300 mm 晶圓的面積是 200 mm 的 2.25 倍",
        "en": "A 300 mm wafer has 2.25 times the area of a 200 mm wafer"
      },
      {
        "key": "studied",
        "zh": "產業也曾研究 450 mm 晶圓",
        "en": "The industry also studied 450 mm wafers"
      },
      {
        "key": "tooCostly",
        "zh": "設備開發成本太高而沒有普及",
        "en": "they never took off because developing the equipment was too expensive"
      }
    ]
  },
  {
    "chapterId": "ch03",
    "headingZh": "從沙子到高純度多晶矽",
    "headingEn": "From sand to high-purity polysilicon",
    "type": "pictorial",
    "draw": "sandToPoly",
    "phone": "8 8 301.5 191;v 322.5 8 303 402;v 8 220 302 190",
    "phoneEn": "8 8 301.5 236;v 322.5 8 303 470;v 8 265 302 213",
    "captionZh": "石英砂純化成電子級多晶矽，再長成排列整齊的單晶矽。",
    "captionEn": "Purifying quartz sand into polysilicon, then growing ordered single crystal.",
    "labels": [
      {
        "key": "metallurgical",
        "zh": "冶金級矽",
        "en": "Metallurgical-grade silicon"
      },
      {
        "key": "metallurgicalNote",
        "zh": "石英砂與碳經電弧爐去氧",
        "en": "Sand + carbon in arc furnace, oxygen removed",
        "from": "figure"
      },
      {
        "key": "hcl",
        "zh": "與氯化氫反應",
        "en": "React with hydrogen chloride",
        "from": "figure"
      },
      {
        "key": "hclNote",
        "zh": "變成易揮發的含氯化合物",
        "en": "Forms a volatile chlorine compound",
        "from": "figure"
      },
      {
        "key": "distill",
        "zh": "多次蒸餾",
        "en": "Distill many times",
        "from": "figure"
      },
      {
        "key": "distillNote",
        "zh": "去除雜質",
        "en": "Removes impurities",
        "from": "figure"
      },
      {
        "key": "decompose",
        "zh": "高溫分解",
        "en": "Decompose at high temperature",
        "from": "figure"
      },
      {
        "key": "decomposeNote",
        "zh": "沉積回固態的矽",
        "en": "Deposits solid silicon again",
        "from": "figure"
      },
      {
        "key": "eg",
        "zh": "電子級多晶矽",
        "en": "Electronic-grade polysilicon"
      },
      {
        "key": "egNote",
        "zh": "雖然很純，但原子的排列方向是雜亂的一小塊一小塊",
        "en": "Very pure, but its atoms are arranged in many small regions"
      },
      {
        "key": "growth",
        "zh": "長晶",
        "en": "Crystal growth"
      },
      {
        "key": "growthNote",
        "zh": "變成排列整齊的單晶矽",
        "en": "Becomes neatly ordered single crystal",
        "from": "figure"
      },
      {
        "key": "poly",
        "zh": "多晶",
        "en": "Polysilicon"
      },
      {
        "key": "grains",
        "zh": "排列方向不同的小晶粒",
        "en": "small grains with different orientations"
      },
      {
        "key": "single",
        "zh": "單晶",
        "en": "Single-crystal silicon"
      },
      {
        "key": "aligned",
        "zh": "同一個方向整齊排列",
        "en": "arranged neatly in the same orientation"
      },
      {
        "key": "waferSingle",
        "zh": "晶圓本身是單晶矽",
        "en": "The wafer itself is single-crystal silicon"
      },
      {
        "key": "mgPurity",
        "zh": "約 98% 到 99%",
        "en": "About 98% to 99%"
      },
      {
        "key": "purity",
        "zh": "99.999999999%",
        "en": "99.999999999%"
      },
      {
        "key": "nines",
        "zh": "11 個 9",
        "en": "eleven nines"
      }
    ],
    "sourcedNumbers": true,
    "sourceZh": "純度數值出自本段正文；電弧爐、反應器、蒸餾塔與沉積的小圖只是示意。",
    "sourceEn": "The purity values come from this section. The small drawings of the arc furnace, reactor, distillation column and deposition are schematic."
  },
  {
    "chapterId": "ch03",
    "headingZh": "從晶棒到晶圓",
    "headingEn": "From ingot to wafer",
    "type": "pictorial",
    "draw": "ingotToWafer",
    "phone": "15 19 157 154.2 > 241.5 19 157 154.2;v 468 19 157 154.2 > 468 201.2 157 140;v 241.5 201.2 157 140 > 15 201.2 157 140;20 367 332 130;404 390 208 84",
    "phoneEn": "15 19 157 168.5 > 241.5 19 157 168.5;v 468 19 157 168.5 > 468 215.5 157 154.2;v 241.5 215.5 157 154.2 > 15 215.5 157 154.2;20 395 332 130;404 418 208 84",
    "captionZh": "晶棒加工成晶圓的六個動作，以及缺口、編號與厚度",
    "captionEn": "Six operations from ingot to wafer, plus the notch, wafer ID and thickness",
    "labels": [
      {
        "key": "shape",
        "zh": "晶棒整形",
        "en": "Shape the ingot"
      },
      {
        "key": "shapeNote",
        "zh": "切頭尾、磨外徑、刻晶格方向記號",
        "en": "Cut ends, grind diameter, mark orientation",
        "from": "figure"
      },
      {
        "key": "slice",
        "zh": "切片",
        "en": "Slice"
      },
      {
        "key": "sliceNote",
        "zh": "線鋸一次切成數百片",
        "en": "A wire saw cuts hundreds at once",
        "from": "figure"
      },
      {
        "key": "lap",
        "zh": "研磨與倒角",
        "en": "Lap and edge-round"
      },
      {
        "key": "lapNote",
        "zh": "表面磨平、邊緣磨圓避免崩裂",
        "en": "Grind flat; round edges to avoid chipping",
        "from": "figure"
      },
      {
        "key": "etch",
        "zh": "蝕刻",
        "en": "Etch"
      },
      {
        "key": "etchNote",
        "zh": "化學去除表面損傷層",
        "en": "Chemicals remove the damaged surface layer",
        "from": "figure"
      },
      {
        "key": "polish",
        "zh": "拋光",
        "en": "Polish"
      },
      {
        "key": "polishNote",
        "zh": "表面像鏡子一樣平滑",
        "en": "Smooth as a mirror",
        "from": "figure"
      },
      {
        "key": "clean",
        "zh": "清洗與檢驗",
        "en": "Clean and inspect"
      },
      {
        "key": "cleanNote",
        "zh": "查平坦度、微粒與金屬污染",
        "en": "Flatness, particles, metal contamination",
        "from": "figure"
      },
      {
        "key": "notch",
        "zh": "Notch",
        "en": "Notch"
      },
      {
        "key": "vNotch",
        "zh": "V 形缺口",
        "en": "V-shaped notch"
      },
      {
        "key": "waferId",
        "zh": "Wafer ID",
        "en": "Wafer ID"
      },
      {
        "key": "find",
        "zh": "機台在處理晶圓前，會先找到 Notch",
        "en": "Before processing a wafer, a tool first finds the notch"
      },
      {
        "key": "rotate",
        "zh": "把晶圓轉到固定的方向",
        "en": "rotates the wafer to a fixed orientation"
      },
      {
        "key": "round",
        "zh": "邊緣磨圓",
        "en": "Edges are rounded"
      },
      {
        "key": "thick",
        "zh": "大約是 775 微米",
        "en": "About 775 micrometers"
      }
    ],
    "sourcedNumbers": true,
    "sourceZh": "厚度出自本段正文；邊緣剖面的形狀與比例只是示意。",
    "sourceEn": "The thickness comes from this section. The shape and proportions of the edge profile are schematic."
  },
  {
    "chapterId": "ch03",
    "headingZh": "特殊晶圓",
    "headingEn": "Special wafers",
    "type": "pictorial",
    "draw": "specialWafers",
    "phone": "15 5 164 243 + 238 5 164 243;461 5 164 274;15 300 254 294;280.5 300 343 294",
    "phoneEn": "15 5 164 257 + 238 5 164 257;461 5 164 318;15 345 254 307.8;280.5 345 343 307.8",
    "captionZh": "三種晶圓的剖面，以及控片、擋片與再生晶圓",
    "captionEn": "Cross-sections of three wafer types, plus monitor, dummy and reclaimed wafers",
    "labels": [
      {
        "key": "polished",
        "zh": "拋光晶圓",
        "en": "Polished wafers"
      },
      {
        "key": "epi",
        "zh": "磊晶晶圓",
        "en": "Epitaxial wafers"
      },
      {
        "key": "epiNote",
        "zh": "拋光晶圓表面再長一層單晶矽",
        "en": "Single-crystal silicon grown on a polished wafer",
        "from": "figure"
      },
      {
        "key": "epiLayer",
        "zh": "品質更好的單晶矽",
        "en": "higher-quality single-crystal silicon"
      },
      {
        "key": "soi",
        "zh": "SOI 晶圓（絕緣層上覆矽）",
        "en": "SOI wafers (silicon on insulator)"
      },
      {
        "key": "soiNote",
        "zh": "薄矽下面埋一層絕緣層",
        "en": "Insulating layer buried under thin silicon",
        "from": "figure"
      },
      {
        "key": "soiLeak",
        "zh": "可以減少漏電",
        "en": "Reduces leakage",
        "from": "figure"
      },
      {
        "key": "soiUse",
        "zh": "常用在射頻等特殊產品",
        "en": "Often used in special products such as RF",
        "from": "figure"
      },
      {
        "key": "thinSi",
        "zh": "薄矽",
        "en": "thin layer of silicon"
      },
      {
        "key": "insulator",
        "zh": "絕緣層",
        "en": "insulating layer"
      },
      {
        "key": "siBase",
        "zh": "矽",
        "en": "silicon"
      },
      {
        "key": "notProduct",
        "zh": "工廠裡很多晶圓不是產品",
        "en": "Many wafers in a fab are not product"
      },
      {
        "key": "product",
        "zh": "產品晶圓",
        "en": "Product wafers"
      },
      {
        "key": "dummy",
        "zh": "擋片（Dummy Wafer）",
        "en": "Dummy wafers"
      },
      {
        "key": "monitor",
        "zh": "控片（Monitor Wafer）",
        "en": "Monitor wafers"
      },
      {
        "key": "check",
        "zh": "檢查機台狀態",
        "en": "Check the condition of tools"
      },
      {
        "key": "measure",
        "zh": "例如量測膜厚或微粒",
        "en": "For example by measuring film thickness or particles"
      },
      {
        "key": "full1",
        "zh": "批次式機台需要放滿晶圓",
        "en": "Batch tools need to be fully loaded"
      },
      {
        "key": "full2",
        "zh": "溫度和氣流才會均勻",
        "en": "so that temperature and gas flow are uniform"
      },
      {
        "key": "used",
        "zh": "用過的控片和擋片",
        "en": "Used monitor and dummy wafers"
      },
      {
        "key": "reclaim",
        "zh": "研磨後回收再用",
        "en": "Polished and reused"
      },
      {
        "key": "reclaimed",
        "zh": "再生晶圓",
        "en": "Reclaimed wafers"
      }
    ]
  },
  {
    "chapterId": "ch03",
    "headingZh": "現場異常徵兆與跨站根因排查",
    "headingEn": "Fab Failure Signatures & Root-Cause Diagnostics",
    "foldTables": true,
    "type": "branch",
    "foldSection": true,
    "tone": "risk",
    "captionZh": "三類基板異常與對應的永久防呆對策",
    "captionEn": "Three substrate failure signatures and their permanent countermeasures",
    "root": {
      "zh": "矽晶圓基板異常",
      "en": "Wafer substrate failures"
    },
    "branches": [
      {
        "art": "copVoid",
        "leafArt": "pullRate",
        "zh": "結晶空洞 COP",
        "en": "Crystal originated pits (COP)",
        "leafZh": "校準拉速／溫梯，評估氫退火或磊晶",
        "leafEn": "Calibrate V/G; evaluate hydrogen anneal or epi"
      },
      {
        "art": "slipLines",
        "leafArt": "ringBoat",
        "zh": "熱滑移差排線",
        "en": "Thermal slip dislocation lines",
        "leafZh": "管控間隙氧、改用環形支撐舟",
        "leafEn": "Control interstitial oxygen; use ring boats"
      },
      {
        "art": "grindCrack",
        "leafArt": "stressRelief",
        "zh": "背磨次表面微裂紋",
        "en": "Backgrind subsurface micro-cracks",
        "leafZh": "應力釋放拋光或蝕刻，載片支撐",
        "leafEn": "Stress-relief polish or etch; carrier support"
      }
    ]
  },
  {
    "chapterId": "ch03",
    "headingZh": "晶圓基板種類與應用概覽",
    "headingEn": "Wafer Substrate Types and Applications",
    "foldTables": true,
    "type": "branch",
    "foldSection": true,
    "captionZh": "五類晶圓基板與各自的代表應用。",
    "captionEn": "Five wafer substrate categories and their representative applications.",
    "root": {
      "zh": "晶圓基板種類",
      "en": "Wafer substrate types",
      "icon": "wafer"
    },
    "branches": [
      {
        "art": "czEpiWafer",
        "leafArt": "logicMemory",
        "zh": "柴氏單晶矽與磊晶矽",
        "en": "CZ/MCZ bulk & epitaxial Si",
        "leafZh": "先進邏輯與\u200b記憶體主力基板",
        "leafEn": "Main substrate for advanced logic and memory",
        "icon": "ingot"
      },
      {
        "art": "floatZone",
        "leafArt": "powerMmwave",
        "zh": "浮區法高阻值矽",
        "en": "Float-zone high-resistivity Si",
        "leafZh": "高壓功率元件與毫米波射頻",
        "leafEn": "High-voltage power devices and mmWave RF",
        "icon": "float-zone"
      },
      {
        "art": "soiLayers",
        "leafArt": "soiUses",
        "zh": "絕緣層上覆矽 SOI",
        "en": "Silicon-on-insulator (SOI)",
        "leafZh": "低功耗晶片、射頻開關與矽光子",
        "leafEn": "Low-power chips, RF switches and photonics",
        "icon": "soi"
      },
      {
        "art": "hexGan",
        "leafArt": "evPowerOptic",
        "zh": "寬能隙與三五族基板",
        "en": "Wide-bandgap & III-V substrates",
        "leafZh": "電動車逆變器、氮化鎵電源、光通訊",
        "leafEn": "EV inverters, GaN power, optical links",
        "icon": "hexagon"
      },
      {
        "art": "carrierBond",
        "leafArt": "hbmBackside",
        "zh": "堆疊與背面供電載片",
        "en": "Stacking & backside-power carriers",
        "leafZh": "HBM、CoWoS 與背面供電",
        "leafEn": "HBM stacking, CoWoS and backside power",
        "icon": "carrier"
      }
    ]
  },
  {
    "chapterId": "ch03",
    "headingZh": "定量物理定律與 3D 製程視窗",
    "headingEn": "Quantitative Governing Laws & 3D Process Windows",
    "foldTables": true,
    "foldSection": true,
    "type": "pictorial",
    "draw": "scheilIngots",
    "sourcedNumbers": true,
    "sourceZh": "偏析係數出自本段表格；顏色越深表示摻質越濃，深淺依本段的 Scheil 式計算，每根以自己的頭端為基準，畫到晶棒約九成處。左右兩欄的機制圖為示意，起伏與厚薄差都誇大。",
    "sourceEn": "Segregation coefficients come from the table in this section. Darker means more dopant. Shading follows the Scheil equation in this section, relative to the head end of each ingot, up to about 90% of the ingot. The mechanisms in the left and right columns are schematic; surface height and thickness variation are exaggerated.",
    "phone": "179 11 282 31.5;15 66.5 198 342;221 66.5 198 342;427 66.5 198 342",
    "phoneEn": "179 11 282 31.5;15 66.5 198 372;221 66.5 198 372;427 66.5 198 372",
    "captionZh": "三大長晶與基板定律，以及三種摻質沿晶棒的濃度變化",
    "captionEn": "Three crystal and substrate laws, and how three dopants vary along an ingot",
    "labels": [
      {
        "key": "root",
        "zh": "長晶與基板定量定律",
        "en": "Crystal & substrate laws",
        "from": "figure"
      },
      {
        "key": "b1",
        "zh": "Voronkov 準則",
        "en": "Voronkov point-defect criterion",
        "from": "figure"
      },
      {
        "key": "l1",
        "zh": "評估原生點缺陷風險",
        "en": "Assesses grown-in point-defect risk",
        "from": "figure"
      },
      {
        "key": "b2",
        "zh": "Scheil 摻質偏析",
        "en": "Scheil dopant segregation",
        "from": "figure"
      },
      {
        "key": "l2",
        "zh": "摻硼 P 型晶圓成邏輯主流",
        "en": "Boron-doped P-type wafers dominate logic",
        "from": "figure"
      },
      {
        "key": "b3",
        "zh": "SFQR 與薄化 TTV",
        "en": "SFQR & thinning TTV",
        "from": "figure"
      },
      {
        "key": "l3",
        "zh": "超規致 EUV 失焦、鍵合氣泡",
        "en": "Excess causes EUV defocus and bonding voids",
        "from": "figure"
      },
      {
        "key": "ratio",
        "zh": "V/G",
        "en": "V/G"
      },
      {
        "key": "vacancy",
        "zh": "傾向空位主導",
        "en": "favors vacancies"
      },
      {
        "key": "interstitial",
        "zh": "傾向自間隙主導",
        "en": "favors self-interstitials"
      },
      {
        "key": "sfqr",
        "zh": "SFQR",
        "en": "SFQR"
      },
      {
        "key": "ttv",
        "zh": "TTV",
        "en": "TTV"
      },
      {
        "key": "coef",
        "zh": "偏析係數",
        "en": "Segregation coefficient"
      },
      {
        "key": "boron",
        "zh": "硼",
        "en": "Boron"
      },
      {
        "key": "vB",
        "zh": "0.80",
        "en": "0.80"
      },
      {
        "key": "phos",
        "zh": "磷",
        "en": "Phosphorus"
      },
      {
        "key": "vP",
        "zh": "0.35",
        "en": "0.35"
      },
      {
        "key": "arsenic",
        "zh": "砷",
        "en": "Arsenic"
      },
      {
        "key": "vAs",
        "zh": "0.30",
        "en": "0.30"
      },
      {
        "key": "dopant",
        "zh": "摻質",
        "en": "Dopant"
      },
      {
        "key": "tail",
        "zh": "尾部",
        "en": "Tail"
      },
      {
        "key": "flat",
        "zh": "晶棒頭尾電阻率相對均勻",
        "en": "Relatively flat axial resistivity"
      },
      {
        "key": "rich",
        "zh": "越往晶棒尾部熔體越濃、電阻率越低",
        "en": "Tail enrichment"
      }
    ]
  }
];
