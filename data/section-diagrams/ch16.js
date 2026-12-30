// ch16 的段落示意圖規格：章節頁只載入本章這一檔（section-diagrams.js 的 loadSectionDiagrams）。
// 規則與查核方式見 data/section-diagrams.js 開頭；全部章節的彙總陣列也在該檔，供檢查腳本使用。
export const SECTION_DIAGRAMS = [
  {
    "chapterId": "ch16",
    "headingZh": "良率就是錢",
    "headingEn": "Yield is money",
    "type": "pictorial",
    "draw": "yieldMoney",
    "captionZh": "好晶片越多越便宜；新製程靠一個個找出並解決問題爬升良率",
    "captionEn": "More good chips, lower cost; yield climbs as engineers solve problems one by one",
    "labels": [
      {
        "key": "fixed",
        "zh": "一片晶圓的製造成本大致是固定的",
        "en": "The cost of making one wafer is roughly fixed"
      },
      {
        "key": "costEach",
        "zh": "每顆晶片的成本",
        "en": "The cost of each chip"
      },
      {
        "key": "good",
        "zh": "好晶片",
        "en": "Good chips"
      },
      {
        "key": "more",
        "zh": "上面的好晶片越多，每顆晶片的成本就越低",
        "en": "The more good chips on it, the lower the cost of each chip"
      },
      {
        "key": "curve",
        "zh": "良率學習曲線",
        "en": "Yield learning curve"
      },
      {
        "key": "yieldAxis",
        "zh": "良率",
        "en": "Yield"
      },
      {
        "key": "low",
        "zh": "剛開始量產時，良率通常不高",
        "en": "When a new process first enters volume production, yield is usually low"
      },
      {
        "key": "faster",
        "zh": "誰能讓良率爬得更快，誰就更有競爭力",
        "en": "Whoever climbs it faster is more competitive"
      },
      {
        "key": "find",
        "zh": "找出問題",
        "en": "Find problems",
        "from": "figure"
      },
      {
        "key": "solve",
        "zh": "解決問題",
        "en": "Solve problems",
        "from": "figure"
      },
      {
        "key": "climb",
        "zh": "良率逐步爬升",
        "en": "Yield gradually climbs",
        "from": "figure"
      }
    ]
  },
  {
    "chapterId": "ch16",
    "headingZh": "良率怎麼算",
    "headingEn": "How yield is calculated",
    "type": "pictorial",
    "draw": "yieldStages",
    "sourcedNumbers": true,
    "phone": "none",
    "captionZh": "良率分階段計算，整體良率是各階段相乘",
    "captionEn": "Yield is tracked in stages, and overall yield is the product of the stages.",
    "sourceZh": "98%、90%、99% 與 87% 出自本段正文；正文沒有指定各百分比屬於哪一階段，所以算式橫跨三格。晶圓與晶片的數量只是示意。",
    "sourceEn": "The 98%, 90%, 99% and 87% come from this section. The text does not assign each percentage to a stage, so the formula spans all three. Wafer and chip counts are schematic.",
    "labels": [
      {
        "key": "line",
        "zh": "晶圓良率（Line Yield）",
        "en": "Line yield"
      },
      {
        "key": "lineD",
        "zh": "順利完成前段製程，沒有在中途報廢",
        "en": "Make it through the front end without being scrapped"
      },
      {
        "key": "scrap",
        "zh": "中途報廢",
        "en": "Scrapped along the way"
      },
      {
        "key": "die",
        "zh": "晶粒良率（Die Yield）",
        "en": "Die yield"
      },
      {
        "key": "dieD",
        "zh": "有多少比例的晶粒通過晶圓測試",
        "en": "What fraction of the dies pass wafer test"
      },
      {
        "key": "final",
        "zh": "最終測試良率",
        "en": "Final test yield"
      },
      {
        "key": "finalD",
        "zh": "封裝後的晶片中，有多少比例通過最終測試",
        "en": "Of the packaged chips, what fraction pass final test"
      },
      {
        "key": "product",
        "zh": "整體良率是這幾個階段相乘",
        "en": "The overall yield is the product of these stages"
      },
      {
        "key": "eq",
        "zh": "98% × 90% × 99%",
        "en": "98% × 90% × 99%"
      },
      {
        "key": "result",
        "zh": "大約只剩 87%",
        "en": "Only about 87%"
      }
    ]
  },
  {
    "chapterId": "ch16",
    "headingZh": "共通性分析",
    "headingEn": "Commonality analysis",
    "type": "pictorial",
    "draw": "commonality",
    "phone": "15 12 127 48;303 73 122 36 + 525 199 17 36;107 168 68 17;183.8 125.5 337 104;96 280 79 17;183.8 237.5 337 104;390 349.6 129 52.4",
    "phoneEn": "15 12 241 48;268 73 192 36 + 525 199 17 36;82 168 93 17;183.8 125.5 337 104;64 280 111 17;183.8 237.5 337 104;352 349.6 205 52.4",
    "captionZh": "共通性分析靠晶圓履歷找出壞晶圓的共同點",
    "captionEn": "Commonality analysis uses wafer histories to find what bad wafers share.",
    "labels": [
      {
        "key": "lots",
        "zh": "幾批晶圓的良率特別差",
        "en": "Several lots have unusually poor yield"
      },
      {
        "key": "history",
        "zh": "每片晶圓的完整履歷",
        "en": "The complete history of every wafer"
      },
      {
        "key": "compare",
        "zh": "逐站比對好壞晶圓",
        "en": "Compare bad vs normal wafers",
        "from": "figure"
      },
      {
        "key": "what",
        "zh": "機台、腔體、時間與材料",
        "en": "Tools, chambers, times and materials"
      },
      {
        "key": "bad",
        "zh": "良率差的晶圓",
        "en": "Low-yield wafers"
      },
      {
        "key": "good",
        "zh": "良率正常的晶圓",
        "en": "Normal-yield wafers"
      },
      {
        "key": "only",
        "zh": "只有壞晶圓才有的共同點",
        "en": "What only the bad wafers share"
      },
      {
        "key": "narrow",
        "zh": "範圍縮小到少數幾站",
        "en": "Narrows the search to a few steps"
      }
    ]
  },
  {
    "chapterId": "ch16",
    "headingZh": "故障分析：找到「兇手」",
    "headingEn": "Failure analysis: finding the culprit",
    "type": "pictorial",
    "draw": "faSteps",
    "phone": "16.8 66.1 94.4 229.9;v 280 9 186 33;122.8 66.1 204.4 229.9;v 338.8 66.1 284.4 229.9",
    "phoneEn": "16.8 66.1 94.4 301.4;v 301 9 144 33;122.8 66.1 204.4 301.4;v 338.8 66.1 284.4 301.4",
    "captionZh": "故障分析從電性定位到剖面觀察，找出失效的實際證據",
    "captionEn": "Failure analysis finds physical evidence, from fault isolation to imaging.",
    "labels": [
      {
        "key": "fa",
        "zh": "故障分析（FA，Failure Analysis）",
        "en": "Failure analysis (FA)"
      },
      {
        "key": "evidence",
        "zh": "找到實際的證據",
        "en": "Find the physical evidence"
      },
      {
        "key": "stat",
        "zh": "統計分析",
        "en": "Statistical analysis"
      },
      {
        "key": "where",
        "zh": "可能是哪裡",
        "en": "Where it might be"
      },
      {
        "key": "iso",
        "zh": "電性定位",
        "en": "Electrical fault isolation"
      },
      {
        "key": "glow",
        "zh": "故障點常會發出微弱的光或熱",
        "en": "A failure point often gives off faint light or heat"
      },
      {
        "key": "peel",
        "zh": "逐層剝除",
        "en": "Deprocessing"
      },
      {
        "key": "peelD",
        "zh": "逐層去除並觀察",
        "en": "Remove and inspect layer by layer",
        "from": "figure"
      },
      {
        "key": "cut",
        "zh": "精準切割",
        "en": "Precise cross-sectioning"
      },
      {
        "key": "fib",
        "zh": "聚焦離子束（FIB）",
        "en": "Focused ion beam (FIB)"
      },
      {
        "key": "cutAt",
        "zh": "在故障位置精準地切出剖面",
        "en": "Cut a cross-section exactly at the failure location"
      },
      {
        "key": "obs",
        "zh": "觀察與分析",
        "en": "Observation and analysis"
      },
      {
        "key": "sem",
        "zh": "電子顯微鏡",
        "en": "Electron microscope"
      },
      {
        "key": "short",
        "zh": "短路",
        "en": "Short"
      },
      {
        "key": "open",
        "zh": "斷路",
        "en": "Open"
      },
      {
        "key": "void",
        "zh": "空洞",
        "en": "Void"
      },
      {
        "key": "contam",
        "zh": "污染",
        "en": "Contamination"
      }
    ]
  },
  {
    "chapterId": "ch16",
    "headingZh": "良率數學模型與 EFA／PFA 故障分析條例總覽",
    "headingEn": "Yield Models & EFA/PFA Failure Analysis Clauses",
    "foldTables": true,
    "type": "pictorial",
    "draw": "yieldEfaPfa",
    "foldSection": true,
    "phone": "16.8 12.8 188.4 381.2;225.8 12.8 188.4 381.2;v 434.8 12.8 188.4 381.2",
    "phoneEn": "16.8 12.8 188.4 424.7;225.8 12.8 188.4 424.7;v 434.8 12.8 188.4 424.7",
    "captionZh": "良率模型、非破壞電性定位與破壞性物理分析對照",
    "captionEn": "Yield models, non-destructive EFA and destructive PFA side by side.",
    "labels": [
      {
        "key": "AK",
        "zh": "方法",
        "en": "Methods",
        "from": "figure"
      },
      {
        "key": "BK",
        "zh": "能力",
        "en": "Capability",
        "from": "figure"
      },
      {
        "key": "CK",
        "zh": "用途",
        "en": "Target",
        "from": "figure"
      },
      {
        "key": "mT",
        "zh": "良率預測模型",
        "en": "Yield models",
        "from": "figure"
      },
      {
        "key": "mA",
        "zh": "卜瓦松、莫菲與負二項式",
        "en": "Poisson, Murphy, negative binomial",
        "from": "figure"
      },
      {
        "key": "mB",
        "zh": "量化大晶片的缺陷群聚衝擊",
        "en": "Quantifies defect clustering on large dies",
        "from": "figure"
      },
      {
        "key": "mC",
        "zh": "預測良率學習、評估小晶片拆分",
        "en": "Yield-learning forecasts, chiplet split ROI",
        "from": "figure"
      },
      {
        "key": "eT",
        "zh": "電性故障定位 EFA",
        "en": "Electrical fault isolation (EFA)",
        "from": "figure"
      },
      {
        "key": "eA",
        "zh": "掃描鏈、PEM、OBIRCH、熱成像",
        "en": "Scan chain, PEM, OBIRCH, lock-in thermography",
        "from": "figure"
      },
      {
        "key": "eB",
        "zh": "熱波相位算出熱點所在層深",
        "en": "Thermal phase pinpoints the die tier in a stack",
        "from": "figure"
      },
      {
        "key": "eC",
        "zh": "不拆封裝鎖定失效層與凸塊",
        "en": "Finds the leaking tier or bump, package intact",
        "from": "figure"
      },
      {
        "key": "pT",
        "zh": "物理故障分析 PFA",
        "en": "Physical failure analysis (PFA)",
        "from": "figure"
      },
      {
        "key": "pA",
        "zh": "FIB、STEM、能譜與原子探針",
        "en": "FIB, STEM, EELS/EDX and atom probe",
        "from": "figure"
      },
      {
        "key": "pB",
        "zh": "單原子級晶格與化學價態解析",
        "en": "Atomic lattice and chemical-state resolution",
        "from": "figure"
      },
      {
        "key": "pBn",
        "zh": "電漿 FIB 一次切開整排凸塊",
        "en": "Plasma FIB cuts whole bump arrays at once",
        "from": "figure"
      },
      {
        "key": "pC",
        "zh": "拍下閘極針孔、鍵合空洞鐵證",
        "en": "Definitive proof of pinholes and bond voids",
        "from": "figure"
      }
    ]
  },
  {
    "chapterId": "ch16",
    "headingZh": "定量物理定律與 3D 製程視窗",
    "headingEn": "Quantitative Governing Laws & 3D Process Windows",
    "foldTables": true,
    "foldSection": true,
    "type": "pictorial",
    "draw": "yieldLaws",
    "phone": "16.8 46.3 130.4 38.4;176.8 12.8 198.4 28.7;v 404.8 12.8 218.4 28.7;176.8 89.4 198.4 28.7;v 404.8 89.4 218.4 28.7;176.8 51.1 198.4 28.7;v 404.8 51.1 218.4 28.7;44 174 216 116;v 296 196 47 15 + 296 224 47 15;380 190 216 100;47 319 196 38;338 324 179 25",
    "phoneEn": "16.8 56.6 130.4 46.3;176.8 12.8 198.4 43;v 404.8 12.8 218.4 43;176.8 103.7 198.4 43;v 404.8 103.7 218.4 43;176.8 65.4 198.4 28.7;v 404.8 65.4 218.4 28.7;44 203 216 116;v 270 225 100 15 + 298 253 44 15;380 219 216 100;47 348 131 38;338 352.6 123 25",
    "captionZh": "良率與故障分析三大定律與工程意義，加上線距縮小讓微粒變成短路",
    "captionEn": "Three yield and FA laws and their impact, plus how a tighter pitch makes a short",
    "labels": [
      {
        "key": "root",
        "zh": "良率與故障分析定律",
        "en": "Yield & failure analysis laws",
        "from": "figure"
      },
      {
        "key": "b0",
        "zh": "良率統計模型與叢集度",
        "en": "Yield models & defect clustering",
        "from": "figure"
      },
      {
        "key": "l0",
        "zh": "報價、學習曲線與拆分評估",
        "en": "Pricing, learning curves, chiplet split ROI",
        "from": "figure"
      },
      {
        "key": "b1",
        "zh": "缺陷粒徑與關鍵面積",
        "en": "Defect size & critical area law",
        "from": "figure"
      },
      {
        "key": "l1",
        "zh": "拉寬線距並加雙重通孔",
        "en": "Wire spreading and via doubling",
        "from": "figure"
      },
      {
        "key": "b2",
        "zh": "鎖相熱成像相位深度",
        "en": "Lock-in thermography phase depth",
        "from": "figure"
      },
      {
        "key": "l2",
        "zh": "不開蓋算出漏電層，指引下刀",
        "en": "Finds the shorted tier before FIB milling",
        "from": "figure"
      },
      {
        "key": "pitch",
        "zh": "金屬線距",
        "en": "Interconnect pitch"
      },
      {
        "key": "half",
        "zh": "縮小一半",
        "en": "Halving"
      },
      {
        "key": "benign",
        "zh": "原本無害的微小顆粒",
        "en": "Previously benign sub-pitch particles"
      },
      {
        "key": "killer",
        "zh": "致命短路缺陷",
        "en": "Killer bridges"
      },
      {
        "key": "spread",
        "zh": "拉寬線距（Wire Spreading）",
        "en": "Wire-spreading"
      },
      {
        "key": "doubleVia",
        "zh": "雙重通孔（Double Via）",
        "en": "Via doubling"
      }
    ]
  },
  {
    "chapterId": "ch16",
    "headingZh": "現場異常徵兆與跨站根因排查",
    "headingEn": "Fab Failure Signatures & Root-Cause Diagnostics",
    "foldTables": true,
    "foldSection": true,
    "type": "pictorial",
    "draw": "chamberMask",
    "sourcedNumbers": true,
    "phone": "16.8 46.3 130.4 38.4;176.8 12.8 198.4 28.7;v 404.8 12.8 218.4 28.7;176.8 89.4 198.4 28.7;v 404.8 89.4 218.4 28.7;176.8 51.1 198.4 28.7;v 404.8 51.1 218.4 28.7;35 155 142 193;265 156 341 184",
    "phoneEn": "16.8 63.8 130.4 46.3;176.8 12.8 198.4 43;v 404.8 12.8 218.4 43;176.8 118 198.4 43;v 404.8 118 218.4 43;176.8 65.4 198.4 43;v 404.8 65.4 218.4 43;35 198 161 193;265 199 341 184",
    "captionZh": "三類良率與故障分析異常與對策，加上整批平均掩蓋單一腔體",
    "captionEn": "Three yield and FA failure modes and fixes, plus how lot averages hide a chamber",
    "sourceZh": "25 片、4 個腔體與 C 腔的 6 片出自本段表格；腔體輪流分派的順序與長條高度只是示意，整批的下降約為 C 腔的四分之一。根與三條分支沿用原本的分支圖。",
    "sourceEn": "The 25 wafers, 4 chambers and the 6 wafers through chamber C come from the table in this section. The round-robin order and bar heights are schematic; the drop of the whole lot is about a quarter of the drop in chamber C. The root and three branches are kept from the original branch diagram.",
    "labels": [
      {
        "key": "root",
        "zh": "良率與故障分析異常",
        "en": "Yield and FA failure modes",
        "from": "figure"
      },
      {
        "key": "b0",
        "zh": "晶圓圖空間圖騰",
        "en": "Spatial wafer-map signatures",
        "from": "figure"
      },
      {
        "key": "l0",
        "zh": "AI 分類晶圓圖並鎖住嫌疑腔體",
        "en": "AI map classification holds suspect chambers",
        "from": "figure"
      },
      {
        "key": "b1",
        "zh": "單一腔體異常被平均掩蓋",
        "en": "Single-chamber excursion masked",
        "from": "figure"
      },
      {
        "key": "l1",
        "zh": "腔體槽位級追蹤並自動鎖腔",
        "en": "Chamber/slot genealogy auto-locks the chamber",
        "from": "figure"
      },
      {
        "key": "b2",
        "zh": "盲目劈開樣品毀掉證據",
        "en": "Blind FIB cut destroys evidence",
        "from": "figure"
      },
      {
        "key": "l2",
        "zh": "先非破壞定位，才准去層切割",
        "en": "Localize non-destructively before any FIB cut",
        "from": "figure"
      },
      {
        "key": "lot",
        "zh": "25 片晶圓",
        "en": "25-wafer lot"
      },
      {
        "key": "four",
        "zh": "4 個腔體",
        "en": "4 parallel chambers"
      },
      {
        "key": "abcd",
        "zh": "A/B/C/D",
        "en": "A/B/C/D"
      },
      {
        "key": "a",
        "zh": "A",
        "en": "A"
      },
      {
        "key": "b",
        "zh": "B",
        "en": "B"
      },
      {
        "key": "c",
        "zh": "C",
        "en": "C"
      },
      {
        "key": "d",
        "zh": "D",
        "en": "D"
      },
      {
        "key": "six",
        "zh": "6 片晶圓",
        "en": "6 wafers"
      },
      {
        "key": "avg",
        "zh": "看整批平均",
        "en": "Lot-average yield"
      },
      {
        "key": "byCh",
        "zh": "依腔體分組",
        "en": "Grouped by tool chamber"
      },
      {
        "key": "yieldAxis",
        "zh": "良率",
        "en": "Yield"
      }
    ]
  }
];
