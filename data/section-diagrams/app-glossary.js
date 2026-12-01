// app-glossary 的段落示意圖規格：章節頁只載入本章這一檔（section-diagrams.js 的 loadSectionDiagrams）。
// 規則與查核方式見 data/section-diagrams.js 開頭；全部章節的彙總陣列也在該檔，供檢查腳本使用。
export const SECTION_DIAGRAMS = [
  {
    "chapterId": "app-glossary",
    "headingZh": "八大工程領域核心術語與物理量綱條例總覽",
    "headingEn": "8-Domain Core Terminology & Physical Dimension Clauses",
    "foldTables": true,
    "type": "compare",
    "captionZh": "八大工程領域及其核心代表縮寫，依領域分三組。",
    "captionEn": "The eight engineering domains and their core abbreviations, grouped by area.",
    "columns": [
      {
        "titleZh": "基板、元件與前段製程",
        "titleEn": "Substrate, device & front end",
        "items": [
          {
            "zh": "晶圓基板與元件物理",
            "en": "Wafer substrates & device physics",
            "noteZh": "CZ、SOI、GAA、CFET",
            "noteEn": "CZ, SOI, GAA, CFET",
            "icon": "ingot"
          },
          {
            "zh": "前段圖形化與長膜模組",
            "en": "FEOL lithography & thin-film modules",
            "noteZh": "EUV、SAQP、ALD、ECD",
            "noteEn": "EUV, SAQP, ALD, ECD",
            "icon": "litho"
          },
          {
            "zh": "蝕刻、佈植退火、平坦化與清洗",
            "en": "Etch, implant/anneal, CMP & clean",
            "noteZh": "RIE、ALE、RTA、CMP",
            "noteEn": "RIE, ALE, RTA, CMP",
            "icon": "etch"
          }
        ]
      },
      {
        "titleZh": "互連、記憶體與封裝",
        "titleEn": "Interconnect, memory & packaging",
        "items": [
          {
            "zh": "中後段互連與背面供電",
            "en": "MOL, BEOL & backside power delivery",
            "noteZh": "雙鑲嵌銅、ULK、BSPDN",
            "noteEn": "Dual-damascene Cu, ULK, BSPDN",
            "icon": "interconnect"
          },
          {
            "zh": "先進記憶體與新興 NVM",
            "en": "Advanced memory & emerging NVM",
            "noteZh": "DRAM、NAND、HBM",
            "noteEn": "DRAM, NAND, HBM",
            "icon": "array"
          },
          {
            "zh": "傳統與異質整合封裝及智慧製造",
            "en": "Packaging & smart fab CIM",
            "noteZh": "CoWoS、UCIe、MES",
            "noteEn": "CoWoS, UCIe, MES",
            "icon": "chiplets"
          }
        ]
      },
      {
        "titleZh": "量測、控制與可靠度",
        "titleEn": "Metrology, control & reliability",
        "items": [
          {
            "zh": "在線量測、無損檢測與故障分析",
            "en": "In-line metrology, inspection & FA",
            "noteZh": "OCD、C-SAM、STEM",
            "noteEn": "OCD, C-SAM, STEM",
            "icon": "microscope"
          },
          {
            "zh": "製程控制、異常防堵與可靠度測試",
            "en": "Process control, excursion & reliability",
            "noteZh": "APC、OCAP、HTOL",
            "noteEn": "APC, OCAP, HTOL",
            "icon": "control-limit"
          }
        ]
      }
    ]
  },
  {
    "chapterId": "app-glossary",
    "headingZh": "定量物理定律與跨章節異常診斷速查",
    "headingEn": "Quantitative Laws & Cross-Chapter Failure Lookup",
    "foldTables": true,
    "type": "compare",
    "captionZh": "六大工程維度的統御方程與代表現場異常。",
    "captionEn": "Governing equations and signature failure modes across six engineering domains.",
    "columns": [
      {
        "titleZh": "工程領域與統御方程",
        "titleEn": "Domain & governing equations",
        "items": [
          {
            "zh": "光學微影與圖形化",
            "en": "Lithography & patterning",
            "noteZh": "CD、DOF 與 EPE 視窗",
            "noteEn": "CD, DOF and EPE windows",
            "icon": "litho"
          },
          {
            "zh": "薄膜、蝕刻與平坦化",
            "en": "Deposition, etch & planarization",
            "noteZh": "深孔傳導、Preston 磨耗律",
            "noteEn": "Knudsen transport, Preston's law",
            "icon": "layers"
          },
          {
            "zh": "電晶體物理與 CMOS 整合",
            "en": "Device physics & CMOS integration",
            "noteZh": "擺幅極限、Pelgrom 失配",
            "noteEn": "Swing limit, Pelgrom mismatch",
            "icon": "transistor"
          },
          {
            "zh": "先進記憶體與先進封裝",
            "en": "Memory & advanced packaging",
            "noteZh": "電容保持、翹曲與熱阻",
            "noteEn": "Retention, warpage, thermal resistance",
            "icon": "array"
          },
          {
            "zh": "量測、良率與 SPC／APC",
            "en": "Metrology, yield & SPC/APC",
            "noteZh": "負二項良率與 EWMA 回饋",
            "noteEn": "Negative-binomial yield, EWMA feedback",
            "icon": "control-limit"
          },
          {
            "zh": "測試、可靠度、智慧工廠與韌體",
            "en": "Test, reliability, CIM & firmware",
            "noteZh": "電遷移、浴缸曲線、利特爾法則",
            "noteEn": "EM law, Weibull bathtub, Little's Law",
            "icon": "bathtub"
          }
        ]
      },
      {
        "titleZh": "代表現場異常",
        "titleEn": "Signature failure modes",
        "items": [
          {
            "zh": "EUV 隨機微橋接、失焦熱點",
            "en": "EUV stochastic micro-bridges, focus hotspots",
            "icon": "litho"
          },
          {
            "zh": "懸垂空洞、底部切角、碟形凹陷",
            "en": "Keyhole seams, foot-notching, CMP dishing",
            "icon": "layers"
          },
          {
            "zh": "DIBL 穿通、奈米片釋放沾黏",
            "en": "DIBL punch-through, sheet release stiction",
            "icon": "transistor"
          },
          {
            "zh": "DRAM 變異保持時間、哭笑臉翹曲",
            "en": "DRAM VRT tail bits, Smile/Cry warpage",
            "icon": "array"
          },
          {
            "zh": "晶圓圖指紋、過度調機",
            "en": "Wafer-map rings, tampering",
            "icon": "control-limit"
          },
          {
            "zh": "早夭漏放、Q-Time 鎖批",
            "en": "Infant-mortality escapes, Q-Time gridlock",
            "icon": "bathtub"
          }
        ]
      }
    ]
  }
];
