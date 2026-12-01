// app-reading 的段落示意圖規格：章節頁只載入本章這一檔（section-diagrams.js 的 loadSectionDiagrams）。
// 規則與查核方式見 data/section-diagrams.js 開頭；全部章節的彙總陣列也在該檔，供檢查腳本使用。
export const SECTION_DIAGRAMS = [
  {
    "chapterId": "app-reading",
    "headingZh": "國際半導體標準組織與頂尖技術會議權威條例",
    "headingEn": "International Semiconductor Standards & Premier Conferences Clauses",
    "foldTables": true,
    "type": "compare",
    "captionZh": "國際標準聯盟與頂尖技術會議各自涵蓋的範圍。",
    "captionEn": "International standards bodies and premier conferences, and what each covers.",
    "columns": [
      {
        "titleZh": "國際標準聯盟",
        "titleEn": "International standards bodies",
        "items": [
          {
            "zh": "SEMI 國際標準",
            "en": "SEMI international standards",
            "noteZh": "晶圓、FOUP 介面與自動化通訊",
            "noteEn": "Wafer, FOUP and fab automation protocols"
          },
          {
            "zh": "JEDEC 與車規 AEC",
            "en": "JEDEC & automotive AEC",
            "noteZh": "記憶體介面與可靠度驗證",
            "noteEn": "Memory interfaces, reliability qualification"
          },
          {
            "zh": "UCIe、OCP 與 IEEE 聯盟",
            "en": "UCIe, OCP & IEEE consortia",
            "noteZh": "小晶片互連與堆疊測試架構",
            "noteEn": "Die-to-die links and stacked-die test access"
          }
        ],
        "icon": "definition"
      },
      {
        "titleZh": "頂尖技術會議",
        "titleEn": "Premier technical conferences",
        "items": [
          {
            "zh": "IEDM 與 VLSI 研討會",
            "en": "IEDM & VLSI Symposium",
            "noteZh": "次世代製程節點首度公開",
            "noteEn": "Where next-gen process nodes debut"
          },
          {
            "zh": "ISSCC、ITC 與 IRPS",
            "en": "ISSCC, ITC & IRPS",
            "noteZh": "晶片設計、測試與可靠度物理",
            "noteEn": "Chip design, test and reliability physics"
          },
          {
            "zh": "ECTC 與 SPIE 微影會議",
            "en": "ECTC & SPIE Advanced Lithography",
            "noteZh": "先進封裝與微影量測藍圖",
            "noteEn": "Advanced packaging, lithography, metrology"
          }
        ],
        "icon": "usage"
      }
    ]
  },
  {
    "chapterId": "app-reading",
    "headingZh": "跨領域進階研讀路線圖與標準規範對照",
    "headingEn": "Cross-Domain Study Roadmaps & Standards Matrix",
    "foldTables": true,
    "type": "branch",
    "captionZh": "四條職能研讀路線與各自的代表會議、標準。",
    "captionEn": "Four career-track study roadmaps with their key conferences and standards.",
    "root": {
      "zh": "工程職能研讀路線",
      "en": "Engineering career tracks",
      "icon": "route"
    },
    "branches": [
      {
        "zh": "前段製程整合與元件研發",
        "en": "FEOL integration & device R&D",
        "leafZh": "IEDM、VLSI 與 IRDS",
        "leafEn": "IEDM, VLSI Symposium, IRDS Roadmap",
        "icon": "gaa"
      },
      {
        "zh": "四大模組與在線量測控制",
        "en": "Unit modules, metrology & APC",
        "leafZh": "SPIE 與 SEMI 標準",
        "leafEn": "SPIE Advanced Lithography, SEMI standards",
        "icon": "modules"
      },
      {
        "zh": "先進封裝與失效分析",
        "en": "Advanced packaging & physical FA",
        "leafZh": "ECTC、ISTFA、UCIe",
        "leafEn": "ECTC, ISTFA, UCIe",
        "icon": "chiplets"
      },
      {
        "zh": "測試、可靠度與智慧製造",
        "en": "Test, reliability & smart fab CIM",
        "leafZh": "IRPS、ITC 與 JEDEC",
        "leafEn": "IRPS, ITC and JEDEC",
        "icon": "bathtub"
      }
    ]
  },
  {
    "chapterId": "app-reading",
    "headingZh": "產業標準",
    "headingEn": "Industry standards",
    "type": "pictorial",
    "draw": "standardsMap",
    "sourcedNumbers": true,
    "sourceZh": "標準編號與章節編號都出自本段表格；章節編號取自表格的相關章節欄。",
    "sourceEn": "Standard names and chapter numbers come from the table in this section; chapter numbers are from its Related chapters column.",
    "captionZh": "八個產業標準各對應哪幾章",
    "captionEn": "Which chapters each of the eight industry standards relates to",
    "labels": [
      {
        "key": "related",
        "zh": "相關章節",
        "en": "Related chapters"
      },
      {
        "key": "ch1",
        "zh": "1",
        "en": "1"
      },
      {
        "key": "ch18",
        "zh": "18",
        "en": "18"
      },
      {
        "key": "ch20",
        "zh": "20",
        "en": "20"
      },
      {
        "key": "ch22",
        "zh": "22",
        "en": "22"
      },
      {
        "key": "ch23",
        "zh": "23",
        "en": "23"
      },
      {
        "key": "s1",
        "zh": "ISO 14644-1",
        "en": "ISO 14644-1"
      },
      {
        "key": "c1",
        "zh": "潔淨室的等級分類",
        "en": "Cleanroom classification"
      },
      {
        "key": "s2",
        "zh": "SEMI E10",
        "en": "SEMI E10"
      },
      {
        "key": "c2",
        "zh": "設備可靠度、可用率與狀態的定義",
        "en": "Definitions of equipment reliability, availability and states"
      },
      {
        "key": "s3",
        "zh": "SEMI E5、E30、E37",
        "en": "SEMI E5, E30, E37"
      },
      {
        "key": "c3",
        "zh": "機台通訊標準（SECS-II、GEM、HSMS）",
        "en": "Equipment communication standards (SECS-II, GEM, HSMS)"
      },
      {
        "key": "s4",
        "zh": "IPC/JEDEC J-STD-020",
        "en": "IPC/JEDEC J-STD-020"
      },
      {
        "key": "c4",
        "zh": "封裝的濕度敏感等級分類",
        "en": "Moisture sensitivity classification of packages"
      },
      {
        "key": "s5",
        "zh": "IPC/JEDEC J-STD-033",
        "en": "IPC/JEDEC J-STD-033"
      },
      {
        "key": "c5",
        "zh": "濕度敏感元件的包裝、運送與使用",
        "en": "Packing, shipping and use of moisture-sensitive devices"
      },
      {
        "key": "s6",
        "zh": "JEDEC J-STD-046",
        "en": "JEDEC J-STD-046"
      },
      {
        "key": "c6",
        "zh": "產品與製程變更的客戶通知",
        "en": "Customer notification of product and process changes"
      },
      {
        "key": "s7",
        "zh": "JEDEC JESD47",
        "en": "JEDEC JESD47"
      },
      {
        "key": "c7",
        "zh": "積體電路的可靠度驗證",
        "en": "Reliability qualification of integrated circuits"
      },
      {
        "key": "s8",
        "zh": "AEC-Q100",
        "en": "AEC-Q100"
      },
      {
        "key": "c8",
        "zh": "車用積體電路的可靠度驗證",
        "en": "Reliability qualification of automotive integrated circuits"
      }
    ]
  }
];
