// app-glossary 的段落示意圖規格：章節頁只載入本章這一檔（section-diagrams.js 的 loadSectionDiagrams）。
// 規則與查核方式見 data/section-diagrams.js 開頭；全部章節的彙總陣列也在該檔，供檢查腳本使用。
export const SECTION_DIAGRAMS = [
  {
    "chapterId": "app-glossary",
    "headingZh": "八大工程領域核心術語與物理量綱條例總覽",
    "headingEn": "8-Domain Core Terminology & Physical Dimension Clauses",
    "foldTables": true,
    "type": "pictorial",
    "draw": "termPlate",
    "captionZh": "八大工程領域及其核心代表縮寫，依領域分三組。",
    "captionEn": "The eight engineering domains and their core abbreviations, grouped by area.",
    "phone": "24 16 292 17;24 38 292 64;318 44 292 58;24 106 292 64;318 112 292 58;24 174 292 64;318 180 292 58;24 254 300 17;24 276 300 64;327 282 288 58;24 344 300 64;327 350 288 58;24 412 300 64;327 418 288 58;24 492 300 17;24 514 300 64;327 520 288 58;24 582 300 64;327 588 288 58",
    "labels": [
      {
        "key": "g1",
        "zh": "基板、元件與前段製程",
        "en": "Substrate, device & front end",
        "from": "figure"
      },
      {
        "key": "d1",
        "zh": "晶圓基板與元件物理",
        "en": "Wafer substrates & device physics",
        "from": "figure"
      },
      {
        "key": "CZ",
        "zh": "CZ",
        "en": "CZ",
        "from": "figure"
      },
      {
        "key": "SOI",
        "zh": "SOI",
        "en": "SOI",
        "from": "figure"
      },
      {
        "key": "GAA",
        "zh": "GAA",
        "en": "GAA",
        "from": "figure"
      },
      {
        "key": "CFET",
        "zh": "CFET",
        "en": "CFET",
        "from": "figure"
      },
      {
        "key": "d2",
        "zh": "前段圖形化與長膜模組",
        "en": "FEOL lithography & thin-film modules",
        "from": "figure"
      },
      {
        "key": "EUV",
        "zh": "EUV",
        "en": "EUV",
        "from": "figure"
      },
      {
        "key": "SAQP",
        "zh": "SAQP",
        "en": "SAQP",
        "from": "figure"
      },
      {
        "key": "ALD",
        "zh": "ALD",
        "en": "ALD",
        "from": "figure"
      },
      {
        "key": "ECD",
        "zh": "ECD",
        "en": "ECD",
        "from": "figure"
      },
      {
        "key": "d3",
        "zh": "蝕刻、佈植退火、平坦化與清洗",
        "en": "Etch, implant/anneal, CMP & clean",
        "from": "figure"
      },
      {
        "key": "RIE",
        "zh": "RIE",
        "en": "RIE",
        "from": "figure"
      },
      {
        "key": "ALE",
        "zh": "ALE",
        "en": "ALE",
        "from": "figure"
      },
      {
        "key": "RTA",
        "zh": "RTA",
        "en": "RTA",
        "from": "figure"
      },
      {
        "key": "CMP",
        "zh": "CMP",
        "en": "CMP",
        "from": "figure"
      },
      {
        "key": "g2",
        "zh": "互連、記憶體與封裝",
        "en": "Interconnect, memory & packaging",
        "from": "figure"
      },
      {
        "key": "d4",
        "zh": "中後段互連與背面供電",
        "en": "MOL, BEOL & backside power delivery",
        "from": "figure"
      },
      {
        "key": "DD",
        "zh": "雙鑲嵌銅",
        "en": "Dual-damascene Cu",
        "from": "figure"
      },
      {
        "key": "ULK",
        "zh": "ULK",
        "en": "ULK",
        "from": "figure"
      },
      {
        "key": "BSPDN",
        "zh": "BSPDN",
        "en": "BSPDN",
        "from": "figure"
      },
      {
        "key": "d5",
        "zh": "先進記憶體與新興 NVM",
        "en": "Advanced memory & emerging NVM",
        "from": "figure"
      },
      {
        "key": "DRAM",
        "zh": "DRAM",
        "en": "DRAM",
        "from": "figure"
      },
      {
        "key": "NAND",
        "zh": "NAND",
        "en": "NAND",
        "from": "figure"
      },
      {
        "key": "HBM",
        "zh": "HBM",
        "en": "HBM",
        "from": "figure"
      },
      {
        "key": "d8",
        "zh": "傳統與異質整合封裝及智慧製造",
        "en": "Packaging & smart fab CIM",
        "from": "figure"
      },
      {
        "key": "CoWoS",
        "zh": "CoWoS",
        "en": "CoWoS",
        "from": "figure"
      },
      {
        "key": "UCIe",
        "zh": "UCIe",
        "en": "UCIe",
        "from": "figure"
      },
      {
        "key": "MES",
        "zh": "MES",
        "en": "MES",
        "from": "figure"
      },
      {
        "key": "g3",
        "zh": "量測、控制與可靠度",
        "en": "Metrology, control & reliability",
        "from": "figure"
      },
      {
        "key": "d6",
        "zh": "在線量測、無損檢測與故障分析",
        "en": "In-line metrology, inspection & FA",
        "from": "figure"
      },
      {
        "key": "OCD",
        "zh": "OCD",
        "en": "OCD",
        "from": "figure"
      },
      {
        "key": "CSAM",
        "zh": "C-SAM",
        "en": "C-SAM",
        "from": "figure"
      },
      {
        "key": "STEM",
        "zh": "STEM",
        "en": "STEM",
        "from": "figure"
      },
      {
        "key": "d7",
        "zh": "製程控制、異常防堵與可靠度測試",
        "en": "Process control, excursion & reliability",
        "from": "figure"
      },
      {
        "key": "APC",
        "zh": "APC",
        "en": "APC",
        "from": "figure"
      },
      {
        "key": "OCAP",
        "zh": "OCAP",
        "en": "OCAP",
        "from": "figure"
      },
      {
        "key": "HTOL",
        "zh": "HTOL",
        "en": "HTOL",
        "from": "figure"
      }
    ]
  },
  {
    "chapterId": "app-glossary",
    "headingZh": "定量物理定律與跨章節異常診斷速查",
    "headingEn": "Quantitative Laws & Cross-Chapter Failure Lookup",
    "foldTables": true,
    "type": "pictorial",
    "draw": "lawToFailure",
    "captionZh": "六大工程維度的統御方程與代表現場異常。",
    "captionEn": "Governing equations and signature failure modes across six engineering domains.",
    "phone": "48 17 208 21;v378 17 190 21;26 44 252 65;v326 51 294 62;26 120.3 252 65;v326 127.3 294 62;26 196.6 252 65;v326 203.6 294 62;26 272.9 252 65;v326 279.9 294 62;26 349.2 252 65;v326 356.2 294 62;26 425.5 252 70;v326 432.5 294 62",
    "phoneEn": "48 17 208 21;v378 17 190 21;26 44 252 72;v326 51 294 76;26 134.6 252 70;v326 143 294 61;26 210.9 252 70;v326 218 294 62;26 287.2 252 70;v326 294 294 63;26 363.5 252 70;v326 370 294 63;26 439.8 252 77;v326 450 294 74",
    "labels": [
      {
        "key": "tl",
        "zh": "工程領域與統御方程",
        "en": "Domain & governing equations",
        "from": "figure"
      },
      {
        "key": "tr",
        "zh": "代表現場異常",
        "en": "Signature failure modes",
        "from": "figure"
      },
      {
        "key": "d1",
        "zh": "光學微影與圖形化",
        "en": "Lithography & patterning",
        "from": "figure"
      },
      {
        "key": "n1",
        "zh": "CD、DOF 與 EPE 視窗",
        "en": "CD, DOF and EPE windows",
        "from": "figure"
      },
      {
        "key": "f1a",
        "zh": "EUV 隨機微橋接",
        "en": "EUV stochastic micro-bridges",
        "from": "figure"
      },
      {
        "key": "f1b",
        "zh": "失焦熱點",
        "en": "focus hotspots",
        "from": "figure"
      },
      {
        "key": "d2",
        "zh": "薄膜、蝕刻與平坦化",
        "en": "Deposition, etch & planarization",
        "from": "figure"
      },
      {
        "key": "n2",
        "zh": "深孔傳導、Preston 磨耗律",
        "en": "Knudsen transport, Preston's law",
        "from": "figure"
      },
      {
        "key": "f2a",
        "zh": "懸垂空洞",
        "en": "Keyhole seams",
        "from": "figure"
      },
      {
        "key": "f2b",
        "zh": "底部切角",
        "en": "foot-notching",
        "from": "figure"
      },
      {
        "key": "f2c",
        "zh": "碟形凹陷",
        "en": "CMP dishing",
        "from": "figure"
      },
      {
        "key": "d3",
        "zh": "電晶體物理與 CMOS 整合",
        "en": "Device physics & CMOS integration",
        "from": "figure"
      },
      {
        "key": "n3",
        "zh": "擺幅極限、Pelgrom 失配",
        "en": "Swing limit, Pelgrom mismatch",
        "from": "figure"
      },
      {
        "key": "f3a",
        "zh": "DIBL 穿通",
        "en": "DIBL punch-through",
        "from": "figure"
      },
      {
        "key": "f3b",
        "zh": "奈米片釋放沾黏",
        "en": "sheet release stiction",
        "from": "figure"
      },
      {
        "key": "d4",
        "zh": "先進記憶體與先進封裝",
        "en": "Memory & advanced packaging",
        "from": "figure"
      },
      {
        "key": "n4",
        "zh": "電容保持、翹曲與熱阻",
        "en": "Retention, warpage, thermal resistance",
        "from": "figure"
      },
      {
        "key": "f4a",
        "zh": "DRAM 變異保持時間",
        "en": "DRAM VRT tail bits",
        "from": "figure"
      },
      {
        "key": "f4b",
        "zh": "哭笑臉翹曲",
        "en": "Smile/Cry warpage",
        "from": "figure"
      },
      {
        "key": "d5",
        "zh": "量測、良率與 SPC／APC",
        "en": "Metrology, yield & SPC/APC",
        "from": "figure"
      },
      {
        "key": "n5",
        "zh": "負二項良率與 EWMA 回饋",
        "en": "Negative-binomial yield, EWMA feedback",
        "from": "figure"
      },
      {
        "key": "f5a",
        "zh": "晶圓圖指紋",
        "en": "Wafer-map rings",
        "from": "figure"
      },
      {
        "key": "f5b",
        "zh": "過度調機",
        "en": "tampering",
        "from": "figure"
      },
      {
        "key": "d6",
        "zh": "測試、可靠度、智慧工廠與韌體",
        "en": "Test, reliability, CIM & firmware",
        "from": "figure"
      },
      {
        "key": "n6",
        "zh": "電遷移、浴缸曲線、利特爾法則",
        "en": "EM law, Weibull bathtub, Little's Law",
        "from": "figure"
      },
      {
        "key": "f6a",
        "zh": "早夭漏放",
        "en": "Infant-mortality escapes",
        "from": "figure"
      },
      {
        "key": "f6b",
        "zh": "Q-Time 鎖批",
        "en": "Q-Time gridlock",
        "from": "figure"
      }
    ]
  }
];
