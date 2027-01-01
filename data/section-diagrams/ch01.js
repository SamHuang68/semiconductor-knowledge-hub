// ch01 的段落示意圖規格：章節頁只載入本章這一檔（section-diagrams.js 的 loadSectionDiagrams）。
// 規則與查核方式見 data/section-diagrams.js 開頭；全部章節的彙總陣列也在該檔，供檢查腳本使用。
export const SECTION_DIAGRAMS = [
  {
    "chapterId": "ch01",
    "headingZh": "誰在晶圓廠裡工作",
    "headingEn": "Who works in a fab",
    "type": "pictorial",
    "draw": "fabRoles",
    "phone": "16.7 9 342.6 378;360.7 9 264.4 378",
    "captionZh": "八種常見職務各自負責生產線上的哪一塊。",
    "captionEn": "What each of the eight common roles looks after along the line.",
    "labels": [
      {
        "key": "pe",
        "zh": "製程工程師（PE）",
        "en": "Process engineer (PE)"
      },
      {
        "key": "ee",
        "zh": "設備工程師（EE）",
        "en": "Equipment engineer (EE)"
      },
      {
        "key": "pie",
        "zh": "製程整合工程師（PIE）",
        "en": "Process integration engineer (PIE)"
      },
      {
        "key": "ye",
        "zh": "良率工程師（YE）",
        "en": "Yield engineer (YE)"
      },
      {
        "key": "mfg",
        "zh": "製造部（MFG）",
        "en": "Manufacturing (MFG)"
      },
      {
        "key": "facilities",
        "zh": "廠務工程師",
        "en": "Facilities engineer"
      },
      {
        "key": "qa",
        "zh": "品保工程師（QA）",
        "en": "Quality engineer (QA)"
      },
      {
        "key": "cim",
        "zh": "CIM 工程師",
        "en": "CIM engineer"
      },
      {
        "key": "allYear",
        "zh": "全年無休",
        "en": "Every day of the year"
      }
    ]
  },
  {
    "chapterId": "ch01",
    "headingZh": "機台：工廠的主角",
    "headingEn": "Tools: the stars of the fab",
    "type": "pictorial",
    "draw": "toolTypes",
    "phone": "118 14 168 218 + 362 14 156 218;15 247 142 24 + 409.5 247 80 24;165 247 237 23.6;v 14.8 305.2 140.5 107;v 171.3 287 296.8 140;v 484.5 304.8 140.5 107;14.5 423.5 333 86.5",
    "phoneEn": "118 14 168 233 + 362 14 156 233;15 262 162 24 + 393.4 262 80 24;185.2 262 200.4 23.6;v 14.8 320.2 140.5 149;v 171.3 302 296.8 154;v 484.5 319.8 140.5 135;14.5 481 333 96",
    "captionZh": "單片式與批次式機台，以及保養後要先 Qual 才能生產",
    "captionEn": "Single-wafer and batch tools, and why a tool needs a qual after maintenance",
    "labels": [
      {
        "key": "single",
        "zh": "單片式",
        "en": "Single-wafer tools"
      },
      {
        "key": "oneAtATime",
        "zh": "一次處理一片晶圓",
        "en": "Process one wafer at a time"
      },
      {
        "key": "singleExamples",
        "zh": "曝光機、大部分的蝕刻機",
        "en": "scanners and most etch tools"
      },
      {
        "key": "batch",
        "zh": "批次式",
        "en": "Batch tools"
      },
      {
        "key": "manyAtOnce",
        "zh": "一次處理很多片晶圓",
        "en": "Process many wafers at once"
      },
      {
        "key": "furnace",
        "zh": "爐管",
        "en": "furnaces"
      },
      {
        "key": "hundred",
        "zh": "一次可以放進上百片",
        "en": "can hold more than a hundred wafers"
      },
      {
        "key": "running",
        "zh": "正常運轉",
        "en": "Running"
      },
      {
        "key": "waiting",
        "zh": "待機",
        "en": "Waiting"
      },
      {
        "key": "pm",
        "zh": "保養（PM，Preventive Maintenance）",
        "en": "Preventive maintenance (PM)"
      },
      {
        "key": "down",
        "zh": "Down 機",
        "en": "Down"
      },
      {
        "key": "replaced",
        "zh": "零件換新、腔體清潔過",
        "en": "Parts have been replaced and the chamber has been cleaned"
      },
      {
        "key": "testWafers",
        "zh": "先跑測試用的晶圓",
        "en": "Run test wafers first"
      },
      {
        "key": "check",
        "zh": "檢查微粒、膜厚、蝕刻率等是否正常",
        "en": "Check particles, film thickness, etch rate and so on"
      },
      {
        "key": "released",
        "zh": "確認合格後才開放生產",
        "en": "Only after the results pass is the tool released for production"
      },
      {
        "key": "qual",
        "zh": "Qual",
        "en": "Qual"
      },
      {
        "key": "skip",
        "zh": "沒做會怎樣",
        "en": "If you skip it"
      },
      {
        "key": "wrong",
        "zh": "如果機台其實有問題",
        "en": "If something is actually wrong with the tool"
      },
      {
        "key": "scrap",
        "zh": "第一批跑進去的產品晶圓可能整批報廢",
        "en": "the first lot of product wafers through it may be scrapped"
      }
    ]
  },
  {
    "chapterId": "ch01",
    "headingZh": "無塵室：比手術室還乾淨",
    "headingEn": "The cleanroom: cleaner than an operating room",
    "type": "pictorial",
    "draw": "cleanroom",
    "sourcedNumbers": true,
    "sourceZh": "數值出自本段正文；立方體裡的點數與機台構造都是示意。",
    "sourceEn": "Values come from this section. Dot counts and the tool layout are schematic.",
    "phone": "20 8 296 237;331 8 295 274;14 309 126 38;47.5 348.5 107.5 80;v@108 193 348.5 220 124;v@234-175 463 348.5 156 92.5",
    "phoneEn": "20 8 296 281;331 8 295 301;14 338 180 52;14 398 162 78;v@108 193 392 220 138;v@234-175 463 392 156 92.5",
    "captionZh": "無塵室要多乾淨、晶圓經過的地方，以及進無塵室前要做什麼",
    "captionEn": "How clean a cleanroom must be, the wafer path, and the steps before entering",
    "labels": [
      {
        "key": "cubicFoot",
        "zh": "每立方英尺",
        "en": "in every cubic foot of air"
      },
      {
        "key": "halfMicron",
        "zh": "0.5 微米以上的微粒",
        "en": "Particles of 0.5 micrometers or larger"
      },
      {
        "key": "office",
        "zh": "一般辦公室",
        "en": "A typical office"
      },
      {
        "key": "officeCount",
        "zh": "數十萬到上百萬顆",
        "en": "Hundreds of thousands to millions of particles"
      },
      {
        "key": "criticalArea",
        "zh": "無塵室的關鍵區域",
        "en": "Critical areas of a cleanroom"
      },
      {
        "key": "roomCount",
        "zh": "個位數以下",
        "en": "Single digits or fewer",
        "from": "figure"
      },
      {
        "key": "classes",
        "zh": "「Class 1」「Class 10」",
        "en": "\"Class 1\" and \"Class 10\""
      },
      {
        "key": "smallerCleaner",
        "zh": "數字越小越乾淨",
        "en": "the smaller the number, the cleaner the room"
      },
      {
        "key": "miniEnv",
        "zh": "迷你環境",
        "en": "Mini-environment"
      },
      {
        "key": "carrier",
        "zh": "密封的晶圓盒",
        "en": "Sealed wafer carriers"
      },
      {
        "key": "opened",
        "zh": "只有在機台內部才會打開",
        "en": "Only opened inside the tools"
      },
      {
        "key": "toolFront",
        "zh": "機台前端",
        "en": "Front end of each tool"
      },
      {
        "key": "smallSpace",
        "zh": "小型的超潔淨空間",
        "en": "A small ultra-clean space"
      },
      {
        "key": "wholeBuilding",
        "zh": "不需要讓整個廠房都達到最高等級",
        "en": "The whole building does not need the highest cleanliness class"
      },
      {
        "key": "passThrough",
        "zh": "只要晶圓「經過的地方」夠乾淨就好",
        "en": "Only the places the wafers pass through have to be that clean"
      },
      {
        "key": "before",
        "zh": "進無塵室前",
        "en": "Before entering"
      },
      {
        "key": "people",
        "zh": "人是無塵室最大的污染源",
        "en": "People are the biggest source of contamination in a cleanroom"
      },
      {
        "key": "skin",
        "zh": "皮屑",
        "en": "Skin flakes"
      },
      {
        "key": "hair",
        "zh": "頭髮",
        "en": "Hair"
      },
      {
        "key": "sweat",
        "zh": "汗水",
        "en": "Sweat"
      },
      {
        "key": "cosmetics",
        "zh": "化妝品",
        "en": "Cosmetics"
      },
      {
        "key": "suit",
        "zh": "全身包覆的無塵衣",
        "en": "Full-body cleanroom suit"
      },
      {
        "key": "shower",
        "zh": "風淋室",
        "en": "Air shower"
      },
      {
        "key": "blow",
        "zh": "吹掉身上的灰塵",
        "en": "blows dust off their body"
      },
      {
        "key": "room",
        "zh": "無塵室",
        "en": "Cleanroom"
      }
    ]
  },
  {
    "chapterId": "ch01",
    "headingZh": "工廠的血液：廠務系統",
    "headingEn": "The lifeblood of the fab: facilities",
    "type": "pictorial",
    "draw": "facilities",
    "phone": "14.5 10 345 430;363.5 48 262 340",
    "phoneEn": "14.5 10 345 471;363.5 48 262 354",
    "captionZh": "廠務供應機台的資源，以及要處理的廢氣廢液",
    "captionEn": "What the facilities team supplies to a tool, and the waste it handles",
    "labels": [
      {
        "key": "team",
        "zh": "廠務",
        "en": "The facilities team"
      },
      {
        "key": "steady",
        "zh": "大量穩定的資源供應",
        "en": "a large, steady supply of resources"
      },
      {
        "key": "upw",
        "zh": "超純水",
        "en": "Ultrapure water"
      },
      {
        "key": "upwUse",
        "zh": "清洗晶圓用",
        "en": "Used for cleaning wafers"
      },
      {
        "key": "upwVol",
        "zh": "用量非常大",
        "en": "The fab uses huge amounts of it"
      },
      {
        "key": "gas",
        "zh": "特殊氣體與化學品",
        "en": "Specialty gases and chemicals"
      },
      {
        "key": "gasSys",
        "zh": "專門的供應與偵測系統",
        "en": "Dedicated supply and detection systems"
      },
      {
        "key": "power",
        "zh": "電力",
        "en": "Electric power"
      },
      {
        "key": "dip",
        "zh": "一次極短暫的電壓不穩",
        "en": "Even a very brief voltage dip"
      },
      {
        "key": "ruin",
        "zh": "可能讓正在加工的晶圓報廢",
        "en": "can ruin the wafers being processed"
      },
      {
        "key": "exhaust",
        "zh": "排氣與廢水處理",
        "en": "Exhaust and wastewater treatment"
      },
      {
        "key": "wasteD",
        "zh": "處理製程產生的廢氣與廢液",
        "en": "Handle the waste gases and liquids produced by the processes"
      },
      {
        "key": "env",
        "zh": "溫濕度與振動控制",
        "en": "Temperature, humidity and vibration control"
      },
      {
        "key": "sens1",
        "zh": "曝光機等精密機台",
        "en": "Precision tools such as scanners"
      },
      {
        "key": "sens2",
        "zh": "對環境變化非常敏感",
        "en": "are very sensitive to changes in their environment"
      },
      {
        "key": "supply",
        "zh": "供應",
        "en": "Supply"
      },
      {
        "key": "waste",
        "zh": "廢氣與廢液",
        "en": "Waste gases and liquids"
      }
    ]
  },
  {
    "chapterId": "ch01",
    "headingZh": "工廠怎麼衡量表現",
    "headingEn": "How a fab measures its performance",
    "type": "pictorial",
    "draw": "cycleTime",
    "phone": "14 10 330 40;14.5 58.8 199 289;220.5 58.8 199 237.6;426.5 58.8 199 237.6",
    "phoneEn": "14 10 330 54;14.5 73 199 318;220.5 73 199 252;426.5 73 199 237.8",
    "captionZh": "拉長生產週期的三件事：排隊、插隊與沒湊滿就開機",
    "captionEn": "Three things that stretch cycle time: queues, hot lots and early batch runs",
    "labels": [
      {
        "key": "ct",
        "zh": "生產週期（Cycle Time）",
        "en": "Cycle time"
      },
      {
        "key": "ctDef",
        "zh": "一批晶圓從投片到完成要花多久",
        "en": "How long it takes a lot to go from wafer start to completion"
      },
      {
        "key": "wipTerm",
        "zh": "在製品（WIP，Work in Process）",
        "en": "Work in process (WIP)"
      },
      {
        "key": "wip",
        "zh": "WIP 越多，每片晶圓排隊等機台的時間就越長",
        "en": "The more WIP there is, the longer each wafer waits in line for tools"
      },
      {
        "key": "hotA",
        "zh": "每一批急件插隊",
        "en": "Every time a hot lot jumps the queue"
      },
      {
        "key": "hotB",
        "zh": "其他晶圓就得多等一下",
        "en": "other lots have to wait a little longer"
      },
      {
        "key": "hot",
        "zh": "急件（Hot Lot）",
        "en": "Hot lots"
      },
      {
        "key": "batch",
        "zh": "批次式機台還可能為了急件不等湊滿就開機",
        "en": "A batch tool may even start a run without waiting to fill up"
      },
      {
        "key": "waste",
        "zh": "降低效率",
        "en": "which wastes capacity"
      },
      {
        "key": "highway",
        "zh": "車越多，高速公路越塞",
        "en": "Just as more cars make a highway more congested"
      }
    ]
  },
  {
    "chapterId": "ch01",
    "headingZh": "現場異常徵兆與跨站根因排查",
    "headingEn": "Fab Failure Signatures & Root-Cause Diagnostics",
    "foldTables": true,
    "type": "branch",
    "tone": "risk",
    "foldSection": true,
    "captionZh": "潔淨室與廠務三類異常及各自的防堵對策。",
    "captionEn": "Three cleanroom and facility excursions and the containment for each.",
    "root": {
      "zh": "潔淨室與廠務異常",
      "en": "Cleanroom and facility excursions"
    },
    "branches": [
      {
        "art": "hazeGrowth",
        "leafArt": "carbonFilter",
        "zh": "分子污染使\u200b光罩鏡頭霧化",
        "en": "AMC haze on reticles and optics",
        "leafZh": "加裝化學濾網",
        "leafEn": "Add chemical filtration"
      },
      {
        "art": "silicaPass",
        "leafArt": "benchInterlock",
        "zh": "超純水膠體矽與溶氧超標",
        "en": "UPW colloidal silica and DO spikes",
        "leafZh": "超標即對濕洗槽停機",
        "leafEn": "Alarms block wet-bench track-in"
      },
      {
        "art": "pumpShake",
        "leafArt": "isolatedStage",
        "zh": "次廠務泵浦微振動",
        "en": "Sub-fab pump micro-vibration",
        "leafZh": "獨立防振基座加磁浮減振",
        "leafEn": "Isolated pedestals plus magnetic levitation"
      }
    ]
  },
  {
    "chapterId": "ch01",
    "headingZh": "無塵室、AMHS 與廠務概覽",
    "headingEn": "Cleanroom, AMHS & Facility Overview",
    "foldTables": true,
    "type": "pictorial",
    "draw": "fabSection",
    "foldSection": true,
    "phone": "15 12 303 427;321 12 304 427",
    "phoneEn": "15 12 303 446;321 12 304 446",
    "captionZh": "無塵室、自動搬運與四類廠務系統的組成。",
    "captionEn": "What makes up the cleanroom, automated handling and four utility groups.",
    "labels": [
      {
        "key": "zClean",
        "zh": "無塵室與迷你環境",
        "en": "Cleanroom & mini-environments",
        "from": "figure"
      },
      {
        "key": "ffu",
        "zh": "FFU 加 ULPA 濾網",
        "en": "FFUs with ULPA filters",
        "from": "figure"
      },
      {
        "key": "flow",
        "zh": "垂直單向層流壓向高架地板",
        "en": "Vertical laminar downflow to raised floor",
        "from": "figure"
      },
      {
        "key": "bond",
        "zh": "混合鍵合區微粒可致局部未鍵合",
        "en": "Hybrid-bond particles can leave unbonded areas",
        "from": "figure"
      },
      {
        "key": "inner",
        "zh": "FOUP 與 EFEM 內部更潔淨",
        "en": "FOUP and EFEM interiors kept cleaner",
        "from": "figure"
      },
      {
        "key": "zAmhs",
        "zh": "自動物料搬運 AMHS",
        "en": "Automated material handling (AMHS)",
        "from": "figure"
      },
      {
        "key": "oht",
        "zh": "空中單軌天車 OHT",
        "en": "Overhead hoist transport (OHT)",
        "from": "figure"
      },
      {
        "key": "lift",
        "zh": "跨樓層升降機與充氮倉儲",
        "en": "Lifters and nitrogen-purge stockers",
        "from": "figure"
      },
      {
        "key": "ohb",
        "zh": "軌道側緩衝架與機台裝卸埠",
        "en": "Overhead buffers and tool load ports",
        "from": "figure"
      },
      {
        "key": "hands",
        "zh": "全程零人工接觸",
        "en": "Zero human handling",
        "from": "figure"
      },
      {
        "key": "zUtil",
        "zh": "四類廠務系統",
        "en": "Four groups of fab utilities",
        "from": "figure"
      },
      {
        "key": "upw",
        "zh": "超純水",
        "en": "Ultrapure water (UPW)",
        "from": "figure"
      },
      {
        "key": "gas",
        "zh": "氣體與化學品、研磨液供應",
        "en": "Gases plus chemical and slurry delivery",
        "from": "figure"
      },
      {
        "key": "power",
        "zh": "雙迴路供電與不斷電",
        "en": "Dual-feed power with UPS",
        "from": "figure"
      },
      {
        "key": "scrub",
        "zh": "機台端局部尾氣處理",
        "en": "Point-of-use local scrubbers",
        "from": "figure"
      }
    ]
  },
  {
    "chapterId": "ch01",
    "headingZh": "廠務關係式與 3D 製程條件",
    "headingEn": "Facility Relationships & 3D Process Conditions",
    "foldTables": true,
    "type": "branch",
    "foldSection": true,
    "captionZh": "三項潔淨室與廠務關係式及其製程用途。",
    "captionEn": "Three cleanroom and facility relationships and what each is used for.",
    "root": {
      "zh": "潔淨室與廠務關係式",
      "en": "Cleanroom & facility relationships",
      "noteZh": "須依適用條件解讀",
      "noteEn": "Read within applicable conditions"
    },
    "branches": [
      {
        "art": "isoPowerLaw",
        "leafArt": "bondVoid",
        "leafTone": "bad",
        "zh": "ISO 微粒濃度冪次定律",
        "en": "ISO particle power law",
        "leafZh": "界面微粒可能造成未鍵合",
        "leafEn": "Interface particles may leave unbonded areas"
      },
      {
        "art": "upwResistivity",
        "leafArt": "immersionWater",
        "zh": "超純水理論電阻率極限",
        "en": "UPW intrinsic resistivity limit",
        "leafZh": "防止浸潤微影\u200b擾動與清洗水痕",
        "leafEn": "Prevents immersion aberration and watermarks"
      },
      {
        "art": "foupQueue",
        "leafArt": "foupDryDown",
        "zh": "FOUP 吹掃與等待時間",
        "en": "FOUP purge and queue time",
        "leafZh": "降低水氣與氧氣暴露",
        "leafEn": "Lowers moisture and oxygen exposure"
      }
    ]
  }
];
