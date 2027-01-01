// ch09 的段落示意圖規格：章節頁只載入本章這一檔（section-diagrams.js 的 loadSectionDiagrams）。
// 規則與查核方式見 data/section-diagrams.js 開頭；全部章節的彙總陣列也在該檔，供檢查腳本使用。
export const SECTION_DIAGRAMS = [
  {
    "chapterId": "ch09",
    "headingZh": "Q-Time：清洗的效果會過期",
    "headingEn": "Q-time: a clean surface has an expiration date",
    "phone": "200 12 240 36;12 66 260 176;282 66 344 228",
    "phoneEn": "200 12 240 36;12 66 260 176;282 66 344 244",
    "captionZh": "系統依 Q-Time 狀態決定晶圓的處理方式",
    "captionEn": "How the fab system handles a lot according to its Q-time status.",
    "type": "pictorial",
    "draw": "qtimeBar",
    "labels": [
      {
        "key": "root",
        "zh": "系統計算 Q-Time",
        "en": "System tracks each lot's Q-time",
        "from": "figure"
      },
      {
        "key": "rootN",
        "zh": "兩站之間可等多久",
        "en": "How long a lot may wait between steps",
        "from": "figure"
      },
      {
        "key": "b1",
        "zh": "在規定時間內",
        "en": "Within the set time",
        "from": "figure"
      },
      {
        "key": "l1",
        "zh": "進入下一個步驟",
        "en": "Moves on to the next step",
        "from": "figure"
      },
      {
        "key": "b2",
        "zh": "快到期",
        "en": "Close to the limit",
        "from": "figure"
      },
      {
        "key": "l2",
        "zh": "優先派工",
        "en": "Gets dispatching priority",
        "from": "figure"
      },
      {
        "key": "b3",
        "zh": "超過時間",
        "en": "Limit exceeded",
        "from": "figure"
      },
      {
        "key": "fresh",
        "zh": "清洗完的晶圓表面非常乾淨",
        "en": "A freshly cleaned wafer surface is extremely clean"
      },
      {
        "key": "oxide",
        "zh": "原生氧化層",
        "en": "Native oxide"
      },
      {
        "key": "contam",
        "zh": "空氣中的污染物",
        "en": "Contaminants from the air"
      },
      {
        "key": "qt",
        "zh": "Q-Time",
        "en": "Q-time"
      },
      {
        "key": "decide",
        "zh": "由工程師決定",
        "en": "An engineer decides"
      },
      {
        "key": "start",
        "zh": "清洗完",
        "en": "After cleaning"
      },
      {
        "key": "held",
        "zh": "自動擋下",
        "en": "Automatically held"
      },
      {
        "key": "reclean",
        "zh": "重洗",
        "en": "Re-clean"
      },
      {
        "key": "other",
        "zh": "另作處理",
        "en": "Handle them another way"
      }
    ]
  },
  {
    "chapterId": "ch09",
    "headingZh": "交叉污染：有些東西不能混用",
    "headingEn": "Cross-contamination: some things must never mix",
    "type": "pictorial",
    "draw": "crossContamination",
    "phone": "200 8 240 18;14 37 300 154;326 37 300 154;38 198 294 22;348 200 276 34;15 245 136 122 > 173 245 136 122;v 331 245 136 122 > 489 245 136 122",
    "phoneEn": "148 8 344 18;14 37 300 154;326 37 300 154;38 198 294 36;348 200 276 50;15 260 136 150 > 173 260 136 150;v 331 260 136 150 > 489 260 136 150",
    "captionZh": "污染等級：晶圓盒與機台要對上，否則微量銅會擴大成良率損失",
    "captionEn": "Contamination classes: carriers must match tools, or a trace of copper spreads",
    "labels": [
      {
        "key": "classes",
        "zh": "污染等級",
        "en": "Contamination classes"
      },
      {
        "key": "colorTag",
        "zh": "常用顏色或標籤區分",
        "en": "often marked by color or labels"
      },
      {
        "key": "frontEnd",
        "zh": "前段",
        "en": "Front end"
      },
      {
        "key": "copperProc",
        "zh": "銅製程",
        "en": "Copper processes"
      },
      {
        "key": "carrier",
        "zh": "晶圓盒",
        "en": "Wafer carriers"
      },
      {
        "key": "tool",
        "zh": "機台",
        "en": "Tools"
      },
      {
        "key": "check",
        "zh": "系統也會檢查晶圓盒和機台的等級是否相符",
        "en": "Checks whether the class of the carrier matches the class of the tool"
      },
      {
        "key": "block",
        "zh": "禁止進機台",
        "en": "Blocks the wafer from entering the tool"
      },
      {
        "key": "copperUse",
        "zh": "銅製程使用的",
        "en": "used for copper processes"
      },
      {
        "key": "tweezers",
        "zh": "機台、晶圓盒，甚至鑷子和手套",
        "en": "The tools, wafer carriers, and even tweezers and gloves"
      },
      {
        "key": "separate",
        "zh": "都要和前段製程嚴格分開",
        "en": "kept strictly separate from the front end"
      },
      {
        "key": "trace",
        "zh": "微量的銅",
        "en": "A trace of copper"
      },
      {
        "key": "carried",
        "zh": "被帶進前段機台",
        "en": "carried into a front-end tool"
      },
      {
        "key": "everyWafer",
        "zh": "污染之後經過那台機台的所有晶圓",
        "en": "Contaminates every wafer that passes through that tool afterward"
      },
      {
        "key": "diffuses",
        "zh": "銅在矽中擴散得非常快",
        "en": "Copper diffuses through silicon extremely fast"
      },
      {
        "key": "reach",
        "zh": "跑進電晶體所在的區域",
        "en": "reaching the area where the transistors are"
      },
      {
        "key": "leakYield",
        "zh": "電晶體漏電，良率大幅下降",
        "en": "Transistors leak, yield drops sharply"
      },
      {
        "key": "hardTrace",
        "zh": "很難追查源頭",
        "en": "The source is very hard to trace"
      }
    ]
  },
  {
    "chapterId": "ch09",
    "headingZh": "定量物理定律與 3D 製程視窗",
    "headingEn": "Quantitative Governing Laws & 3D Process Windows",
    "foldSection": true,
    "captionZh": "為何超臨界二氧化碳乾燥能避免圖案倒塌",
    "captionEn": "Why supercritical carbon dioxide drying prevents pattern collapse.",
    "type": "pictorial",
    "draw": "dryCollapse",
    "phone": "180 8 280 40;14 66 300 244;326 66 300 244",
    "labels": [
      {
        "key": "root",
        "zh": "乾燥時的毛細拉扯應力",
        "en": "Capillary bending stress in drying",
        "from": "figure"
      },
      {
        "key": "rootN",
        "zh": "隨表面張力與深寬比增大",
        "en": "Grows with surface tension and aspect ratio",
        "from": "figure"
      },
      {
        "key": "b1",
        "zh": "水",
        "en": "Water",
        "from": "figure"
      },
      {
        "key": "l1",
        "zh": "拉垮高深寬比結構",
        "en": "Collapses high-AR structures",
        "from": "figure"
      },
      {
        "key": "b2",
        "zh": "超臨界二氧化碳",
        "en": "Supercritical carbon dioxide",
        "from": "figure"
      },
      {
        "key": "l2",
        "zh": "無氣液界面，毛細力歸零",
        "en": "No meniscus; zero capillary force",
        "from": "figure"
      },
      {
        "key": "men",
        "zh": "彎月面",
        "en": "Meniscus"
      }
    ]
  },
  {
    "chapterId": "ch09",
    "headingZh": "濕／乾式清洗與超臨界 CO₂ 乾燥條例總覽",
    "headingEn": "Wet/Dry Clean & Supercritical CO₂ Clauses",
    "foldTables": true,
    "foldSection": true,
    "type": "pictorial",
    "draw": "cleanClauses",
    "sourcedNumbers": true,
    "sourceZh": "溫度出自本段表格；層厚與分子大小只是示意。四類製程沿用原本的分支圖。",
    "sourceEn": "The temperature comes from the table in this section. Layer thickness and molecule size are schematic. The four categories are kept from the original branch diagram.",
    "phone": "16 12 276.8 333;322 12 302 333",
    "phoneEn": "16 12 276.8 339;322 12 302 339",
    "captionZh": "四類清洗與乾燥製程，展開乾式氣相清潔",
    "captionEn": "Four cleaning and drying processes, with dry vapor clean expanded",
    "labels": [
      {
        "key": "root",
        "zh": "清洗與乾燥製程",
        "en": "Cleaning and drying processes",
        "from": "figure"
      },
      {
        "key": "rootN",
        "zh": "零微粒、零金屬並防倒塌",
        "en": "Zero particles, zero metals, no collapse",
        "from": "figure"
      },
      {
        "key": "b1",
        "zh": "經典 RCA 濕式清洗",
        "en": "Classic RCA wet clean",
        "from": "figure"
      },
      {
        "key": "l1",
        "zh": "去有機物、氧化層、微粒與金屬",
        "en": "Removes organics, oxide, particles, metals",
        "from": "figure"
      },
      {
        "key": "b2",
        "zh": "單片旋轉與臭氧水清洗",
        "en": "Single-wafer spin and ozonated UPW",
        "from": "figure"
      },
      {
        "key": "l2",
        "zh": "單片噴新鮮藥液，杜絕交叉污染",
        "en": "Fresh dispense, no cross-contamination",
        "from": "figure"
      },
      {
        "key": "b3",
        "zh": "乾式氣相化學清潔",
        "en": "Dry vapor chemical clean",
        "from": "figure"
      },
      {
        "key": "l3",
        "zh": "氧化層轉成鹽類後昇華抽走",
        "en": "Oxide turned to salt, then sublimed away",
        "from": "figure"
      },
      {
        "key": "b4",
        "zh": "馬蘭哥尼與超臨界乾燥",
        "en": "Marangoni and supercritical drying",
        "from": "figure"
      },
      {
        "key": "l4",
        "zh": "IPA 降張力，超臨界無氣液界面",
        "en": "IPA lowers tension; supercritical: no meniscus",
        "from": "figure"
      },
      {
        "key": "vac",
        "zh": "真空腔體",
        "en": "In vacuum"
      },
      {
        "key": "native",
        "zh": "原生氧化層（SiO₂）",
        "en": "Native SiO₂"
      },
      {
        "key": "gas",
        "zh": "NF₃ / NH₃",
        "en": "NF₃/NH₃"
      },
      {
        "key": "salt",
        "zh": "固態氟矽酸銨鹽類",
        "en": "Solid ammonium hexafluorosilicate"
      },
      {
        "key": "formula",
        "zh": "(NH₄)₂SiF₆",
        "en": "(NH₄)₂SiF₆"
      },
      {
        "key": "heat",
        "zh": "升溫至 > 100°C",
        "en": "At > 100°C"
      },
      {
        "key": "sub",
        "zh": "直接昇華抽走",
        "en": "Sublimes it away"
      },
      {
        "key": "noLiquid",
        "zh": "全程無液滴接觸",
        "en": "Without any liquid phase"
      }
    ]
  },
  {
    "chapterId": "ch09",
    "headingZh": "現場異常徵兆與跨站根因排查",
    "headingEn": "Fab Failure Signatures & Root-Cause Diagnostics",
    "foldTables": true,
    "foldSection": true,
    "phone": "210 8 220 22;14 36 328 131;v 368 55 251 92;14 180 328 130;v 368 198.3 251 92;14 323 328 130;v 368 341.6 251 92",
    "captionZh": "濕式清洗三大致命異常與對應的永久防呆對策",
    "captionEn": "Three critical wet-clean failure mechanisms and the countermeasure for each.",
    "type": "pictorial",
    "draw": "cleanFailures",
    "labels": [
      {
        "key": "root",
        "zh": "濕式清洗三大致命異常",
        "en": "Three critical wet-clean failures",
        "from": "figure"
      },
      {
        "key": "b1",
        "zh": "高深寬比結構乾燥倒塌",
        "en": "High-AR pattern collapse on drying",
        "from": "figure"
      },
      {
        "key": "l1",
        "zh": "改用馬蘭哥尼或超臨界乾燥",
        "en": "Switch to Marangoni or supercritical drying",
        "from": "figure"
      },
      {
        "key": "b2",
        "zh": "疏水矽表面水痕",
        "en": "Watermarks on hydrophobic silicon",
        "from": "figure"
      },
      {
        "key": "l2",
        "zh": "濕進濕出並用除氧超純水",
        "en": "Wet-to-wet transfer and degassed UPW",
        "from": "figure"
      },
      {
        "key": "b3",
        "zh": "雙金屬電偶腐蝕",
        "en": "Bimetallic galvanic corrosion",
        "from": "figure"
      },
      {
        "key": "l3",
        "zh": "添加唑類緩蝕劑並控溶氧",
        "en": "Azole inhibitors; purge dissolved oxygen",
        "from": "figure"
      },
      {
        "key": "paired",
        "zh": "雙根鰭片（Paired Fins）",
        "en": "Paired/leaning fins"
      },
      {
        "key": "ring",
        "zh": "咖啡環狀殘留物",
        "en": "Coffee-ring stains"
      },
      {
        "key": "mouse",
        "zh": "鼠咬狀孔洞",
        "en": "Mouse-bite voids"
      },
      {
        "key": "lineL",
        "zh": "導線",
        "en": "Metal line"
      },
      {
        "key": "barL",
        "zh": "阻障層",
        "en": "Barrier"
      }
    ]
  },
  {
    "chapterId": "ch09",
    "headingZh": "污染有哪幾種",
    "headingEn": "Kinds of contamination",
    "type": "pictorial",
    "draw": "contaminants",
    "phone": "12 22 151 118 + 167 22 151 118;322 22 151 118 + 477 22 151 118;180 164 280 20;14 192 328 102;v 364 192 200 102",
    "phoneEn": "12 22 151 134 + 167 22 151 134;322 22 151 146 + 477 22 151 146;174 192 292 20;14 220 328 102;v 364 220 200 102",
    "captionZh": "晶圓表面上的四種污染與常見來源",
    "captionEn": "Four kinds of contamination on a wafer surface and where they come from",
    "labels": [
      {
        "key": "particle",
        "zh": "微粒",
        "en": "Particles"
      },
      {
        "key": "particleSrc",
        "zh": "機台、環境、人",
        "en": "Tools, environment, people"
      },
      {
        "key": "metal",
        "zh": "金屬污染",
        "en": "Metal contamination"
      },
      {
        "key": "metalSrc",
        "zh": "化學品、機台零件、人體",
        "en": "Chemicals, tool parts, the human body"
      },
      {
        "key": "organic",
        "zh": "有機物",
        "en": "Organics"
      },
      {
        "key": "organicSrc",
        "zh": "光阻殘留、人體油脂",
        "en": "Photoresist residue, skin oils"
      },
      {
        "key": "oxide",
        "zh": "原生氧化層",
        "en": "Native oxide"
      },
      {
        "key": "oxideSrc",
        "zh": "矽表面接觸空氣後自然長出",
        "en": "Grows naturally once a silicon surface meets air"
      },
      {
        "key": "trouble",
        "zh": "金屬污染特別麻煩",
        "en": "Metal contamination is especially troublesome"
      },
      {
        "key": "sodium",
        "zh": "汗水中的鈉離子",
        "en": "Sodium ions from sweat"
      },
      {
        "key": "gate",
        "zh": "閘極",
        "en": "Gate"
      },
      {
        "key": "gateOxide",
        "zh": "閘極氧化層",
        "en": "Gate oxide"
      },
      {
        "key": "si",
        "zh": "矽",
        "en": "Silicon"
      },
      {
        "key": "moves",
        "zh": "會到處移動",
        "en": "Move around inside it"
      },
      {
        "key": "drift",
        "zh": "Vt 漂移",
        "en": "Vt drift"
      }
    ]
  },
  {
    "chapterId": "ch09",
    "headingZh": "看不見的敵人",
    "headingEn": "The invisible enemy",
    "type": "pictorial",
    "draw": "cleanEverywhere",
    "phone": "198 9 244 20;14.5 42 297 103;v 327 42 298 103;14.5 159 298 142;326.5 159 298 142;v 286 331 69 20",
    "phoneEn": "160 9 319 20;14.5 42 297 103;v 327 42 298 103;14.5 159 298 142;326.5 159 298 142;v 268 331 104 20",
    "captionZh": "幾乎每做完一個步驟都要清洗一次",
    "captionEn": "The wafer is cleaned after almost every step and before every important one",
    "labels": [
      {
        "key": "every",
        "zh": "幾乎每做完一個步驟",
        "en": "After almost every step"
      },
      {
        "key": "before",
        "zh": "或是開始重要步驟之前",
        "en": "before every important one"
      },
      {
        "key": "step",
        "zh": "步驟",
        "en": "Step"
      },
      {
        "key": "clean",
        "zh": "清洗",
        "en": "Cleaning"
      },
      {
        "key": "particle",
        "zh": "微粒",
        "en": "A particle"
      },
      {
        "key": "metal",
        "zh": "金屬原子",
        "en": "Metal atoms"
      },
      {
        "key": "kill",
        "zh": "電晶體失效",
        "en": "Kill a transistor"
      }
    ]
  },
  {
    "chapterId": "ch09",
    "headingZh": "常見異常",
    "headingEn": "Common problems",
    "type": "pictorial",
    "draw": "cleanDefects",
    "captionZh": "五種清洗異常長什麼樣，以及各自的結果",
    "captionEn": "Five cleaning problems: what each looks like and what it causes",
    "labels": [
      {
        "key": "more",
        "zh": "清洗後微粒反而增加",
        "en": "More particles after cleaning than before"
      },
      {
        "key": "moreR",
        "zh": "缺陷增加",
        "en": "More defects"
      },
      {
        "key": "water",
        "zh": "水痕",
        "en": "Watermarks"
      },
      {
        "key": "waterR",
        "zh": "表面殘留",
        "en": "Residue on the surface"
      },
      {
        "key": "metal",
        "zh": "金屬污染",
        "en": "Metal contamination"
      },
      {
        "key": "metalR",
        "zh": "漏電、良率下降",
        "en": "Leakage, lower yield"
      },
      {
        "key": "film",
        "zh": "薄膜被吃掉太多",
        "en": "Too much film removed"
      },
      {
        "key": "filmR",
        "zh": "膜厚不足",
        "en": "Film too thin"
      },
      {
        "key": "collapse",
        "zh": "圖形倒塌",
        "en": "Pattern collapse"
      },
      {
        "key": "collapseR",
        "zh": "結構損壞",
        "en": "Damaged structures"
      }
    ]
  }
];
