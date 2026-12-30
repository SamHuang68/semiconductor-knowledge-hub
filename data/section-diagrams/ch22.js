// ch22 的段落示意圖規格：章節頁只載入本章這一檔（section-diagrams.js 的 loadSectionDiagrams）。
// 規則與查核方式見 data/section-diagrams.js 開頭；全部章節的彙總陣列也在該檔，供檢查腳本使用。
export const SECTION_DIAGRAMS = [
  {
    "chapterId": "ch22",
    "headingZh": "封裝後為什麼還要再測",
    "headingEn": "Why test again after packaging",
    "type": "flow",
    "captionZh": "封裝後仍要對每顆晶片做最終測試才出貨",
    "captionEn": "Why every chip goes through final test after packaging and before shipment.",
    "steps": [
      {
        "zh": "晶圓測試挑出好晶粒",
        "en": "Wafer test picks good dies",
        "art": "diesPicked"
      },
      {
        "zh": "封裝",
        "en": "Packaging",
        "noteZh": "可能造成打線不良、封裝應力",
        "noteEn": "Can cause bad wire bonds or package stress",
        "art": "packHurts",
        "tone": "bad"
      },
      {
        "zh": "最終測試",
        "en": "Final test",
        "noteZh": "封裝後才測得到的特性",
        "noteEn": "Characteristics only testable once packaged",
        "art": "hotColdSocket"
      },
      {
        "zh": "出貨",
        "en": "Shipment",
        "art": "trayOut"
      }
    ]
  },
  {
    "chapterId": "ch22",
    "headingZh": "最終測試",
    "headingEn": "Final test",
    "type": "pictorial",
    "draw": "finalTest",
    "captionZh": "最終測試：放進測試座、高低溫測試、分級，部分產品再做 SLT",
    "captionEn": "Final test: sockets, hot and cold tests, binning, and SLT for some products",
    "phone": "19 88 82 60;v 130 20 240 141;v 398 20 226 155",
    "phoneEn": "19 88 82 60;v 130 20 240 155;v 398 20 226 193",
    "labels": [
      {
        "key": "packaged",
        "zh": "封裝好的晶片",
        "en": "Packaged chips"
      },
      {
        "key": "handler",
        "zh": "分類機（Handler）",
        "en": "Handler"
      },
      {
        "key": "socket",
        "zh": "測試座",
        "en": "Test sockets"
      },
      {
        "key": "temps",
        "zh": "在高溫和低溫下分別測試",
        "en": "Testing at both high and low temperatures"
      },
      {
        "key": "tester",
        "zh": "測試機",
        "en": "Tester"
      },
      {
        "key": "tests",
        "zh": "功能和電性測試",
        "en": "Functional and electrical tests"
      },
      {
        "key": "binning",
        "zh": "分級",
        "en": "Binning"
      },
      {
        "key": "speedPower",
        "zh": "依照實際能跑的速度或功耗",
        "en": "According to the speed or power they actually achieve"
      },
      {
        "key": "sold",
        "zh": "可能因此以不同的規格出售",
        "en": "May be sold under different specifications"
      },
      {
        "key": "slt",
        "zh": "系統級測試（SLT）",
        "en": "System-level test (SLT)"
      },
      {
        "key": "sltDo",
        "zh": "執行實際的軟體來測試",
        "en": "Runs actual software"
      }
    ]
  },
  {
    "chapterId": "ch22",
    "headingZh": "可靠度：能用多久",
    "headingEn": "Reliability: how long it lasts",
    "type": "pictorial",
    "draw": "accelTests",
    "captionZh": "加速可靠度測試如何推算正常使用壽命",
    "captionEn": "How accelerated reliability tests estimate lifetime under normal use.",
    "phone": "24 12 180 55;v 230 12 180 55;v 436 12 180 55;15 84 83 14.5;16 112.2 142 158.2 + 164 112.2 142 158.2;312 112.2 142 158.2 + 466.5 112.2 157.5 158.2",
    "phoneEn": "24 12 180 70;v 230 12 180 70;v 436 12 180 70;15 99.5 131 14;16 127.2 142 187 + 164 127.2 142 187;312 127.2 142 187 + 466.5 127.2 157.5 187",
    "labels": [
      {
        "key": "s0",
        "zh": "加速測試",
        "en": "Accelerated testing",
        "from": "figure"
      },
      {
        "key": "n0",
        "zh": "更高的溫度、電壓或濕度",
        "en": "Higher temperature, voltage or humidity",
        "from": "figure"
      },
      {
        "key": "s1",
        "zh": "失效更快發生",
        "en": "Failures happen sooner",
        "from": "figure"
      },
      {
        "key": "s2",
        "zh": "以模型推算壽命",
        "en": "Estimate lifetime with models",
        "from": "figure"
      },
      {
        "key": "n2",
        "zh": "正常使用下的壽命",
        "en": "Lifetime under normal use",
        "from": "figure"
      },
      {
        "key": "common",
        "zh": "常見的測試如下",
        "en": "Common tests include"
      },
      {
        "key": "htol",
        "zh": "高溫操作壽命（HTOL）",
        "en": "High temperature operating life (HTOL)"
      },
      {
        "key": "htolDo",
        "zh": "在高溫下持續通電運作上千小時",
        "en": "Run powered at high temperature for a thousand hours or more"
      },
      {
        "key": "tc",
        "zh": "溫度循環",
        "en": "Temperature cycling"
      },
      {
        "key": "tcDo",
        "zh": "反覆在高溫和低溫之間切換",
        "en": "Switch repeatedly between high and low temperatures"
      },
      {
        "key": "hast",
        "zh": "高加速溫濕度測試（HAST）",
        "en": "Highly accelerated stress test (HAST)"
      },
      {
        "key": "hastDo",
        "zh": "高溫、高濕、加壓",
        "en": "High temperature, high humidity and pressure"
      },
      {
        "key": "esd",
        "zh": "靜電放電測試（ESD）",
        "en": "Electrostatic discharge (ESD) test"
      },
      {
        "key": "esdDo",
        "zh": "施加模擬的靜電放電",
        "en": "Apply simulated electrostatic discharges"
      }
    ]
  },
  {
    "chapterId": "ch22",
    "headingZh": "晶片怎麼老化",
    "headingEn": "How chips age",
    "type": "pictorial",
    "draw": "agingMechanisms",
    "captionZh": "四種老化機制發生在哪裡",
    "captionEn": "Where the four aging mechanisms happen",
    "phone": "148 12 343 29.2;16 57 146 162.3 + 170 57 146 162.3;324 57 146 162.3 + 478 57 146 162.3",
    "phoneEn": "148 12 343 29.2;16 57 146 237.7 + 170 57 146 237.7;324 57 146 237.7 + 478 57 146 237.7",
    "labels": [
      {
        "key": "stress",
        "zh": "電流、電壓和溫度",
        "en": "Current, voltage and temperature"
      },
      {
        "key": "em",
        "zh": "電遷移（EM）",
        "en": "Electromigration (EM)"
      },
      {
        "key": "emDo1",
        "zh": "電流長期推動金屬原子",
        "en": "Long-term current pushes metal atoms along"
      },
      {
        "key": "emDo2",
        "zh": "導線形成空洞而斷線",
        "en": "forming voids that break the wire"
      },
      {
        "key": "tddb",
        "zh": "介電層崩潰（TDDB）",
        "en": "Time-dependent dielectric breakdown (TDDB)"
      },
      {
        "key": "tddbDo1",
        "zh": "絕緣層長期承受電場",
        "en": "An insulating layer under a long-term electric field"
      },
      {
        "key": "tddbDo2",
        "zh": "最後被擊穿",
        "en": "eventually breaks down"
      },
      {
        "key": "hci",
        "zh": "熱載子效應（HCI）",
        "en": "Hot carrier injection (HCI)"
      },
      {
        "key": "hciDo1",
        "zh": "高能量的電子撞進閘極絕緣層",
        "en": "High-energy electrons get into the gate insulator"
      },
      {
        "key": "hciDo2",
        "zh": "電晶體特性慢慢改變",
        "en": "and the transistor's characteristics slowly change"
      },
      {
        "key": "bti",
        "zh": "偏壓溫度不穩定（BTI）",
        "en": "Bias temperature instability (BTI)"
      },
      {
        "key": "btiDo",
        "zh": "高溫加上電壓，讓 Vt 隨時間漂移",
        "en": "High temperature plus voltage makes Vt drift over time"
      },
      {
        "key": "electrons",
        "zh": "電子",
        "en": "Electrons"
      },
      {
        "key": "field",
        "zh": "電場",
        "en": "Electric field"
      },
      {
        "key": "vt",
        "zh": "Vt",
        "en": "Vt"
      },
      {
        "key": "time",
        "zh": "時間",
        "en": "Time"
      }
    ]
  },
  {
    "chapterId": "ch22",
    "headingZh": "JEDEC／AEC-Q100 可靠度驗證主題",
    "headingEn": "JEDEC & AEC-Q100 Qualification Topics",
    "foldTables": true,
    "type": "branch",
    "foldSection": true,
    "captionZh": "五類可靠度驗證主題與各自攔截的失效模式",
    "captionEn": "Five qualification topics and the failure modes each one targets.",
    "root": {
      "zh": "可靠度驗證主題",
      "en": "Qualification topics",
      "noteZh": "教學應力例，非標準條文",
      "noteEn": "Teaching examples, not standard clauses",
      "icon": "bathtub"
    },
    "branches": [
      {
        "zh": "高溫操作壽命與預燒",
        "en": "High-temp operating life, burn-in",
        "leafZh": "逼出早夭期\u200b閘極氧化層針孔",
        "leafEn": "Screens infant-mortality gate oxide pinholes",
        "icon": "thermometer",
        "art": "burnInRack",
        "leafArt": "oxidePinhole"
      },
      {
        "zh": "溫度循環與熱衝擊",
        "en": "Temp. cycling and thermal shock",
        "leafZh": "焊球與微凸塊熱疲勞裂紋",
        "leafEn": "Solder and micro-bump fatigue cracks",
        "icon": "cycle",
        "art": "hotColdLift",
        "leafArt": "bumpShear"
      },
      {
        "zh": "高加速溫濕度應力",
        "en": "Accelerated temp & humidity stress",
        "leafZh": "焊墊腐蝕與\u200b樹枝狀結晶短路",
        "leafEn": "Pad corrosion and dendritic shorts",
        "icon": "drop",
        "art": "pressureChamber",
        "leafArt": "dendriteBridge"
      },
      {
        "zh": "濕氣敏感度與迴焊爆米花",
        "en": "Moisture sensitivity and reflow",
        "leafZh": "氣爆脫層與翹曲風險",
        "leafEn": "Popcorning and warpage risk",
        "icon": "package",
        "art": "wetReflow",
        "leafArt": "popcornBulge"
      },
      {
        "zh": "晶圓級本質可靠度",
        "en": "Wafer-level intrinsic reliability",
        "leafZh": "電晶體漂移與互連空洞風險",
        "leafEn": "Transistor drift and voiding risk",
        "icon": "wafer",
        "art": "waferLevelProbe",
        "leafArt": "driftAndVoid"
      }
    ],
    "tone": "test"
  },
  {
    "chapterId": "ch22",
    "headingZh": "定量物理定律與 3D 製程視窗",
    "headingEn": "Quantitative Governing Laws & 3D Process Windows",
    "foldTables": true,
    "type": "branch",
    "foldSection": true,
    "captionZh": "三條可靠度定律與各自的用途或限制",
    "captionEn": "Three reliability laws and the use or limit of each.",
    "root": {
      "zh": "可靠度加速壽命定律",
      "en": "Reliability and acceleration laws",
      "noteZh": "參數須依材料與資料擬合",
      "noteEn": "Parameters must be fitted to data"
    },
    "branches": [
      {
        "zh": "韋伯分佈與浴缸曲線",
        "en": "Weibull and the bathtub curve",
        "leafZh": "形狀參數區分早夭、隨機、磨損",
        "leafEn": "Shape parameter: infant, random, wear-out",
        "art": "bathtub22",
        "leafArt": "threeShapes"
      },
      {
        "zh": "溫濕加速與 FIT 上限",
        "en": "Arrhenius-Peck AF and FIT bound",
        "leafZh": "各試驗不可共用未驗證加速因子",
        "leafEn": "Tests can't share unvalidated AFs",
        "art": "stressExtrap",
        "leafArt": "slopesDiffer"
      },
      {
        "zh": "電晶體本質老化定律",
        "en": "Transistor aging laws (BTI, TDDB)",
        "leafZh": "PDK 老化模型預留時序裕度",
        "leafEn": "PDK aging models for EOL timing margin",
        "art": "trapDrift",
        "leafArt": "agingMargin"
      }
    ]
  },
  {
    "chapterId": "ch22",
    "headingZh": "現場異常徵兆與跨站根因排查",
    "headingEn": "Fab Failure Signatures & Root-Cause Diagnostics",
    "foldTables": true,
    "type": "branch",
    "foldSection": true,
    "captionZh": "早期缺陷、老化與靜電損傷的異常與防堵對策",
    "captionEn": "Early-defect, aging and ESD failures and the countermeasure for each.",
    "root": {
      "zh": "可靠度與測試異常",
      "en": "Reliability and test failures"
    },
    "branches": [
      {
        "zh": "早夭期缺陷逃逸",
        "en": "Infant-mortality escape",
        "leafZh": "依核可計畫\u200b評估預燒與 SLT",
        "leafEn": "Evaluate burn-in and SLT per qualified plan",
        "art": "escapeBurn",
        "leafArt": "caughtInHouse"
      },
      {
        "zh": "老化時序違例當機",
        "en": "Aging timing-violation crash",
        "leafZh": "評估氘氣退火、老化監測與 AVS",
        "leafEn": "Evaluate deuterium anneal, monitors, AVS",
        "art": "lateEdge",
        "leafArt": "monitorAvs"
      },
      {
        "zh": "搬運靜電潛在損傷",
        "en": "Handler ESD latent damage",
        "leafZh": "接地、離子風機與 ESD 防護",
        "leafEn": "Grounding, ionizers and ESD clamps",
        "art": "pickSpark",
        "leafArt": "groundIonizer"
      }
    ],
    "tone": "risk"
  }
];
