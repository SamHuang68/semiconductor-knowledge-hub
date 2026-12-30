// ch00 的段落示意圖規格：章節頁只載入本章這一檔（section-diagrams.js 的 loadSectionDiagrams）。
// 規則與查核方式見 data/section-diagrams.js 開頭；全部章節的彙總陣列也在該檔，供檢查腳本使用。
export const SECTION_DIAGRAMS = [
  {
    "chapterId": "ch00",
    "headingZh": "誰負責什麼：半導體產業的分工",
    "headingEn": "Who does what: how the industry divides the work",
    "type": "pictorial",
    "draw": "industryMap",
    "phone": "200 6 240 38;15 55 342 394.2;361 72 264 377.2",
    "phoneEn": "180 6 280 38;15 55 342 438.4;361 72 264 421.4",
    "captionZh": "晶片分工地圖：設計、製造、封裝測試各由誰負責。",
    "captionEn": "Who does which part: design, manufacturing, assembly and test.",
    "labels": [
      {
        "key": "idm",
        "zh": "整合元件製造廠（IDM）",
        "en": "Integrated device manufacturer (IDM)"
      },
      {
        "key": "idmDoes",
        "zh": "從設計、製造到銷售都自己來",
        "en": "Designs, manufactures and sells its own chips"
      },
      {
        "key": "zoneDesign",
        "zh": "設計",
        "en": "Design"
      },
      {
        "key": "zoneMake",
        "zh": "製造",
        "en": "Manufacturing"
      },
      {
        "key": "zoneTest",
        "zh": "封裝測試",
        "en": "Assembly and test"
      },
      {
        "key": "fabless",
        "zh": "IC 設計公司（Fabless）",
        "en": "Fabless IC design company"
      },
      {
        "key": "fablessDoes",
        "zh": "設計晶片的電路，但沒有自己的工廠",
        "en": "Designs the circuits of the chip but owns no factory"
      },
      {
        "key": "foundry",
        "zh": "晶圓代工廠（Foundry）",
        "en": "Foundry"
      },
      {
        "key": "foundryDoes",
        "zh": "接受設計公司委託",
        "en": "for its design customers"
      },
      {
        "key": "idmShort",
        "zh": "IDM",
        "en": "IDM"
      },
      {
        "key": "idmMakes",
        "zh": "主要製造自己設計的產品",
        "en": "mainly makes its own products"
      },
      {
        "key": "osat",
        "zh": "封裝測試廠（OSAT）",
        "en": "Outsourced semiconductor assembly and test (OSAT)"
      },
      {
        "key": "osatDoes",
        "zh": "把晶圓切成一顆顆晶片、封裝並測試",
        "en": "Cuts wafers into individual chips, packages them and tests them"
      },
      {
        "key": "suppliers",
        "zh": "設備與材料供應商",
        "en": "Equipment and materials suppliers"
      },
      {
        "key": "tool",
        "zh": "機台",
        "en": "tools"
      },
      {
        "key": "chem",
        "zh": "化學品",
        "en": "chemicals"
      },
      {
        "key": "gas",
        "zh": "氣體",
        "en": "gases"
      },
      {
        "key": "waferIn",
        "zh": "晶圓",
        "en": "wafers"
      }
    ]
  },
  {
    "chapterId": "ch00",
    "headingZh": "前段與後段",
    "headingEn": "Front end and back end",
    "type": "pictorial",
    "draw": "frontBack",
    "phone": "15 8 286 161;v 316 30 308 139;16 194 344 164;410 200 180 164",
    "phoneEn": "15 8 286 184;v 316 30 308 162;16 217 344 190;372 224 256 164",
    "captionZh": "前段與後段的常見分法，以及廠內 FEOL／BEOL 用法",
    "captionEn": "Front end versus back end: the usual split and the in-fab FEOL/BEOL meaning",
    "labels": [
      {
        "key": "common",
        "zh": "最常見的分法",
        "en": "The most common way to divide"
      },
      {
        "key": "fe",
        "zh": "前段",
        "en": "Front end"
      },
      {
        "key": "feSub",
        "zh": "晶圓製造",
        "en": "wafer fabrication"
      },
      {
        "key": "feNote",
        "zh": "在晶圓廠裡，把電路一層一層做在晶圓上",
        "en": "Inside the fab, the circuit is built on the wafer layer by layer"
      },
      {
        "key": "most",
        "zh": "最花時間的部分",
        "en": "The most time-consuming part"
      },
      {
        "key": "months",
        "zh": "兩到三個月甚至更久",
        "en": "Two to three months or longer"
      },
      {
        "key": "be",
        "zh": "後段",
        "en": "Back end"
      },
      {
        "key": "beSub",
        "zh": "封裝與測試",
        "en": "packaging and test"
      },
      {
        "key": "test",
        "zh": "測試",
        "en": "Tested"
      },
      {
        "key": "cut",
        "zh": "切割",
        "en": "Cut"
      },
      {
        "key": "pack",
        "zh": "封裝",
        "en": "Packaged"
      },
      {
        "key": "chip",
        "zh": "可以焊到電路板上的晶片",
        "en": "Chips that can be soldered onto circuit boards"
      },
      {
        "key": "inside",
        "zh": "晶圓廠內部",
        "en": "Inside a fab"
      },
      {
        "key": "feol",
        "zh": "前段（FEOL）",
        "en": "Front end of line (FEOL)"
      },
      {
        "key": "feolD",
        "zh": "製造電晶體的步驟",
        "en": "The steps that build transistors"
      },
      {
        "key": "beol",
        "zh": "後段（BEOL）",
        "en": "Back end of line (BEOL)"
      },
      {
        "key": "beolD",
        "zh": "做金屬導線的步驟",
        "en": "The steps that build metal wiring"
      },
      {
        "key": "ctx",
        "zh": "聽到時要看上下文判斷",
        "en": "Use the context to tell which one is meant"
      }
    ]
  },
  {
    "chapterId": "ch00",
    "headingZh": "不斷重複的循環",
    "headingEn": "A loop that repeats again and again",
    "type": "cycle",
    "phone": "loop;245 8 150 102;v 462 93 150 104 > 379 230 150 104;v 111 230 150 104 > 28 93 150 104;285 161 70 24",
    "phoneEn": "loop;245 8 150 103;v 462 103 150 116 > 379 253 150 103;v 111 253 150 103 > 28 103 150 101;235 175 170 24",
    "captionZh": "前段製程每一層反覆經過的同一組動作。",
    "captionEn": "The same set of actions the front end repeats for each layer.",
    "steps": [
      {
        "art": "loopDeposit",
        "zh": "鋪上材料",
        "en": "Deposit a material",
        "icon": "layers"
      },
      {
        "art": "loopLitho",
        "zh": "用微影定義圖形",
        "en": "Define a pattern with lithography",
        "icon": "litho"
      },
      {
        "art": "loopEtch",
        "zh": "蝕刻或佈植",
        "en": "Etch or implant",
        "icon": "etch"
      },
      {
        "art": "loopClean",
        "zh": "清洗",
        "en": "Clean",
        "icon": "clean"
      },
      {
        "art": "loopMeasure",
        "zh": "量測",
        "en": "Measure",
        "icon": "microscope"
      }
    ],
    "centerZh": "逐層重複",
    "centerEn": "Repeated layer by layer"
  },
  {
    "chapterId": "ch00",
    "headingZh": "定量物理定律與 3D 製程視窗",
    "headingEn": "Quantitative Governing Laws & 3D Process Windows",
    "foldTables": true,
    "type": "flow",
    "foldSection": true,
    "phone": "24 10 181 146;v 228.7 10 180.3 132;v 432.7 10 180.3 132;v 24 187 181 131;v 228.7 187 180.3 146;v 432.7 187 180.3 146",
    "phoneEn": "24 10 181 144;v 228.7 10 180.3 130;v 432.7 10 180.3 145;v 24 187 181 146;v 228.7 187 180.3 160;v 432.7 187 180.3 159",
    "captionZh": "晶粒面積、良率與成本如何推向小晶片與堆疊前篩選。",
    "captionEn": "How die area, yield and cost lead to chiplets and pre-bond KGD screening.",
    "steps": [
      {
        "art": "dieAreaGrow",
        "zh": "晶粒面積放大",
        "en": "Die area grows",
        "noteZh": "毛晶粒變少、邊緣廢料多",
        "noteEn": "Fewer gross dies, more edge loss"
      },
      {
        "art": "dieYieldDrop",
        "zh": "良率下降",
        "en": "Yield drops"
      },
      {
        "art": "goodDieCost",
        "zh": "好晶粒成本超線性上升",
        "en": "Good-die cost rises super-linearly"
      },
      {
        "art": "splitChiplets",
        "zh": "拆解為高良率小晶片",
        "en": "Split into high-yield chiplets"
      },
      {
        "art": "stackYieldFall",
        "zh": "堆疊使組合良率下降",
        "en": "Stacking drops compound yield",
        "noteZh": "各顆裸晶良率相乘",
        "noteEn": "Die yields multiply together"
      },
      {
        "art": "knownGoodDie",
        "zh": "堆疊前篩選合格裸晶",
        "en": "Pre-bond KGD screening",
        "noteZh": "單次鍵合良率也須極高",
        "noteEn": "Per-tier bonding yield must be very high"
      }
    ]
  },
  {
    "chapterId": "ch00",
    "headingZh": "價值鏈與 Foundry 2.0 條例總覽",
    "headingEn": "Value Chain & Foundry 2.0 Clauses",
    "foldTables": true,
    "type": "pictorial",
    "draw": "foundryChain",
    "foldSection": true,
    "phone": "16 12 234 204;v 258 12 234 204;v 500 12 124 204;308 218.3 16 14.5;60 260 160 38;284 235.8 340 86",
    "phoneEn": "16 12 234 235;v 258 12 234 235;v 500 12 124 235;308 249.5 16 14.5;60 276 160 68;284 267 340 86",
    "captionZh": "Foundry 2.0 生態系六類分工與各自的演進。",
    "captionEn": "The six Foundry 2.0 ecosystem roles and how each is evolving.",
    "labels": [
      {
        "key": "zDesign",
        "zh": "設計與矽智財",
        "en": "Design & IP",
        "from": "figure"
      },
      {
        "key": "eda",
        "zh": "EDA 與矽智財供應商",
        "en": "EDA & silicon IP vendors",
        "from": "figure"
      },
      {
        "key": "edaN",
        "zh": "導入 AI 輔助佈局",
        "en": "AI-driven physical design",
        "from": "figure"
      },
      {
        "key": "fabless",
        "zh": "無廠 IC 設計與雲端業者",
        "en": "Fabless design houses & hyperscalers",
        "from": "figure"
      },
      {
        "key": "fablessN",
        "zh": "轉向多晶粒拆分",
        "en": "Shift to chiplet disaggregation",
        "from": "figure"
      },
      {
        "key": "zMake",
        "zh": "晶圓製造",
        "en": "Wafer fabrication",
        "from": "figure"
      },
      {
        "key": "foundry",
        "zh": "純晶圓代工整合平台",
        "en": "Pure-play foundry platforms",
        "from": "figure"
      },
      {
        "key": "foundryN",
        "zh": "前段與先進封裝在廠內合一",
        "en": "Front end and packaging converge in-house",
        "from": "figure"
      },
      {
        "key": "idm",
        "zh": "整合元件製造廠 IDM",
        "en": "Integrated device manufacturers (IDM)",
        "from": "figure"
      },
      {
        "key": "idmN",
        "zh": "記憶體廠主導 HBM 堆疊",
        "en": "Memory IDMs lead HBM stacking",
        "from": "figure"
      },
      {
        "key": "zTest",
        "zh": "封測與供應鏈",
        "en": "Assembly, test & supply chain",
        "from": "figure"
      },
      {
        "key": "osat",
        "zh": "委外封裝測試廠 OSAT",
        "en": "Outsourced assembly & test (OSAT)",
        "from": "figure"
      },
      {
        "key": "osatN",
        "zh": "升級至中道製程",
        "en": "Moves into middle-end processing",
        "from": "figure"
      },
      {
        "key": "supply",
        "zh": "設備、材料與特氣供應商",
        "en": "Equipment & materials suppliers",
        "from": "figure"
      },
      {
        "key": "supplyN",
        "zh": "晶圓廠與封裝廠的物理基石",
        "en": "Physical foundation of fabs and packaging",
        "from": "figure"
      }
    ]
  },
  {
    "chapterId": "ch00",
    "headingZh": "現場異常徵兆與跨站根因排查",
    "headingEn": "Fab Failure Signatures & Root-Cause Diagnostics",
    "foldTables": true,
    "type": "branch",
    "tone": "risk",
    "foldSection": true,
    "captionZh": "全旅程三大跨站失效徵兆與防堵對策。",
    "captionEn": "Three cross-value-chain failure signatures and their containment.",
    "root": {
      "zh": "全旅程跨站失效",
      "en": "Cross-value-chain failures"
    },
    "branches": [
      {
        "art": "stitchOpen",
        "leafArt": "stitchOverlap",
        "zh": "良率驟跌與\u200b光罩拼接斷路",
        "en": "Yield crash and stitch-line opens",
        "leafZh": "拆解為小晶片，拼接區重疊曝光",
        "leafEn": "Chiplet partitioning; stitch overlap zones"
      },
      {
        "art": "kgdEscape",
        "leafArt": "patLaneRepair",
        "zh": "漏網壞晶使\u200b堆疊模組報廢",
        "en": "KGD escape scraps whole module",
        "leafZh": "PAT 離群篩選與通道備援修復",
        "leafEn": "PAT outlier screening and lane repair"
      },
      {
        "art": "padOxide",
        "leafArt": "purgePlasma",
        "zh": "跨廠交接焊墊氧化與受潮",
        "en": "Handover pad oxidation, moisture",
        "leafZh": "充氮 FOUP 運送並電漿預清洗",
        "leafEn": "Nitrogen-purged FOUPs, plasma pre-clean"
      }
    ]
  },
  {
    "chapterId": "ch00",
    "headingZh": "一片晶圓的旅程",
    "headingEn": "The journey of one wafer",
    "type": "pictorial",
    "draw": "scaleTiles",
    "sourcedNumbers": true,
    "sourceZh": "三組數量都照本段正文的說法寫，沒有換算成阿拉伯數字。",
    "sourceEn": "All three quantities are worded as in this section and are not converted into figures.",
    "phone": "14 10 286 246;328 10 298 244",
    "phoneEn": "14 10 286 259;328 10 298 270",
    "captionZh": "一顆晶片與一片晶圓的規模",
    "captionEn": "The scale of one chip and one wafer",
    "labels": [
      {
        "key": "chipLead",
        "zh": "一顆指甲大小的晶片上",
        "en": "A chip the size of a fingernail can hold"
      },
      {
        "key": "transistors",
        "zh": "數十億到上千億",
        "en": "Billions or even hundreds of billions"
      },
      {
        "key": "unitTr",
        "zh": "個電晶體",
        "en": "transistors"
      },
      {
        "key": "waferLead",
        "zh": "一片晶圓要經過",
        "en": "A wafer goes through"
      },
      {
        "key": "steps",
        "zh": "數百到上千",
        "en": "Hundreds to more than a thousand"
      },
      {
        "key": "unitSt",
        "zh": "個步驟",
        "en": "steps"
      },
      {
        "key": "months",
        "zh": "好幾個月",
        "en": "Several months"
      },
      {
        "key": "usable",
        "zh": "才能變成可以使用的晶片",
        "en": "before it becomes usable chips"
      }
    ]
  },
  {
    "chapterId": "ch00",
    "headingZh": "工廠裡的三個基本單位",
    "headingEn": "Three basic units in the fab",
    "type": "pictorial",
    "draw": "threeUnits",
    "sourcedNumbers": true,
    "sourceZh": "最多 25 片出自本段表格；晶圓盒內的片數、路線上的步驟數與機台畫面都是示意。",
    "sourceEn": "Up to 25 comes from the table in this section. The wafers in the carrier, the steps on the route and the tool screen are schematic.",
    "phone": "15.5 11.5 192 203;v 223.5 11.5 193 203;v 431.5 11.5 193 203",
    "phoneEn": "15.5 11.5 192 232;v 223.5 11.5 193 232;v 431.5 11.5 193 232",
    "captionZh": "Lot 沿著 Route 前進，每一站套用 Recipe",
    "captionEn": "A lot moves along its route, and each step applies a recipe",
    "labels": [
      {
        "key": "lot",
        "zh": "Lot（批）",
        "en": "Lot"
      },
      {
        "key": "lotDef",
        "zh": "一起移動、一起生產的一組晶圓",
        "en": "A group of wafers that move and are processed together"
      },
      {
        "key": "max",
        "zh": "最多 25 片",
        "en": "Up to 25 wafers"
      },
      {
        "key": "carrier",
        "zh": "晶圓盒",
        "en": "Wafer carrier"
      },
      {
        "key": "route",
        "zh": "Route（流程）",
        "en": "Route"
      },
      {
        "key": "routeDef",
        "zh": "一個產品從頭到尾要經過的所有步驟和順序",
        "en": "All the steps a product must go through, in order, from start to finish"
      },
      {
        "key": "recipe",
        "zh": "Recipe（配方）",
        "en": "Recipe"
      },
      {
        "key": "recipeDef",
        "zh": "某個步驟在機台上要用的參數",
        "en": "The settings a tool uses for a step"
      },
      {
        "key": "temp",
        "zh": "溫度",
        "en": "Temperature"
      },
      {
        "key": "time",
        "zh": "時間",
        "en": "Time"
      },
      {
        "key": "gas",
        "zh": "氣體流量",
        "en": "Gas flow"
      },
      {
        "key": "eggs",
        "zh": "一盒雞蛋",
        "en": "A carton of eggs"
      },
      {
        "key": "steps",
        "zh": "食譜的步驟清單",
        "en": "The list of steps in a cooking recipe"
      },
      {
        "key": "oven",
        "zh": "烤箱的溫度與時間設定",
        "en": "The temperature and time you set on an oven"
      }
    ]
  }
];
