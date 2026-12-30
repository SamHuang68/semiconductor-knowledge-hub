// ch23 的段落示意圖規格：章節頁只載入本章這一檔（section-diagrams.js 的 loadSectionDiagrams）。
// 規則與查核方式見 data/section-diagrams.js 開頭；全部章節的彙總陣列也在該檔，供檢查腳本使用。
export const SECTION_DIAGRAMS = [
  {
    "chapterId": "ch23",
    "headingZh": "防呆：降低錯誤風險",
    "headingEn": "Interlocks: reducing error risk",
    "type": "branch",
    "captionZh": "各條防呆規則在條件不符時由系統自動擋下",
    "captionEn": "Each interlock rule automatically stops the lot when its condition is not met",
    "root": {
      "zh": "防呆規則",
      "en": "Interlock rules",
      "noteZh": "由系統自動擋下",
      "noteEn": "Enforced automatically by the system",
      "icon": "shield-check"
    },
    "branches": [
      {
        "zh": "晶圓不在這一站",
        "en": "Lot should not be at this step",
        "leafZh": "不能進站",
        "leafEn": "Cannot track in",
        "icon": "situation",
        "art": "wrongStation",
        "leafArt": "trackInBlocked"
      },
      {
        "zh": "機台沒有通過驗證",
        "en": "Tool not qualified",
        "leafZh": "不能做這個產品",
        "leafEn": "Cannot run this product",
        "icon": "badge",
        "art": "toolUnqualified",
        "leafArt": "productRefused"
      },
      {
        "zh": "Recipe 版本不對",
        "en": "Wrong recipe version",
        "leafZh": "不能開始",
        "leafEn": "Processing cannot start",
        "icon": "definition",
        "art": "recipeMismatch",
        "leafArt": "startLocked"
      },
      {
        "zh": "Q-Time 超過",
        "en": "Q-time expired",
        "leafZh": "不能繼續",
        "leafEn": "Cannot continue",
        "icon": "clock",
        "art": "qtimeSpent",
        "leafArt": "lotHeld",
        "noteZh": "或晶圓被 Hold",
        "noteEn": "Or lot on hold"
      },
      {
        "zh": "接觸過銅的晶圓盒",
        "en": "Carrier that touched copper",
        "leafZh": "不能放上前段機台",
        "leafEn": "Cannot go on a front-end tool",
        "icon": "foup",
        "art": "copperCarrier",
        "leafArt": "frontEndRefuse"
      }
    ],
    "tone": "risk"
  },
  {
    "chapterId": "ch23",
    "headingZh": "履歷：每一片晶圓的完整紀錄",
    "headingEn": "History: the complete record of every wafer",
    "type": "pictorial",
    "draw": "waferHistory",
    "captionZh": "晶圓履歷在良率、機台與客戶問題上的用途",
    "captionEn": "How the wafer history is used for yield, tool and customer problems",
    "phone": "16 12 236 185.4;267 10 71 18;276 37 342 90;276 141 342 60;545 220 68 17 > 27 247 58 30;504 247.5 116 47 > 376 247.5 116 47;v 249 247.5 115 47 > 120 247.5 116 47",
    "phoneEn": "16 12 236 242.6;267 10 113 18;276 37 342 90;276 141 342 60;455 271 158 17 > 27 298 73 31;504 298 116 61.5 > 376 298 116 61.5;v 249 298 115 61.5 > 120 298 116 61.5",
    "labels": [
      {
        "key": "root",
        "zh": "晶圓履歷",
        "en": "Wafer history",
        "from": "figure"
      },
      {
        "key": "rootN",
        "zh": "整座工廠的記憶",
        "en": "The memory of the whole factory",
        "from": "figure"
      },
      {
        "key": "b0",
        "zh": "良率異常",
        "en": "Abnormal yield",
        "from": "figure"
      },
      {
        "key": "l0",
        "zh": "共通性分析",
        "en": "Commonality analysis",
        "from": "figure"
      },
      {
        "key": "b1",
        "zh": "機台出問題",
        "en": "Tool problem",
        "from": "figure"
      },
      {
        "key": "l1",
        "zh": "找出受影響的範圍",
        "en": "Find which wafers were affected",
        "from": "figure"
      },
      {
        "key": "b2",
        "zh": "客戶回報問題",
        "en": "Customer reports a problem",
        "from": "figure"
      },
      {
        "key": "l2",
        "zh": "追溯到晶圓與批次",
        "en": "Trace back to wafer and lot",
        "from": "figure"
      },
      {
        "key": "f0",
        "zh": "經過哪些步驟",
        "en": "Which steps it went through"
      },
      {
        "key": "f1",
        "zh": "用了哪台機台和腔體",
        "en": "Which tools and chambers it used"
      },
      {
        "key": "f2",
        "zh": "哪個 Recipe 版本",
        "en": "Which recipe versions"
      },
      {
        "key": "f3",
        "zh": "什麼時間",
        "en": "When"
      },
      {
        "key": "f4",
        "zh": "量測結果是多少",
        "en": "What the measurements were"
      },
      {
        "key": "many",
        "zh": "用在很多地方",
        "en": "Used in many ways"
      },
      {
        "key": "share",
        "zh": "找出共同點",
        "en": "Find what the bad wafers share"
      },
      {
        "key": "c0",
        "zh": "一顆晶片",
        "en": "A chip"
      },
      {
        "key": "c1",
        "zh": "晶圓",
        "en": "Its wafer"
      },
      {
        "key": "c2",
        "zh": "批次",
        "en": "Its lot"
      },
      {
        "key": "c3",
        "zh": "每一站的生產條件",
        "en": "The conditions at every step"
      }
    ]
  },
  {
    "chapterId": "ch23",
    "headingZh": "數據與智慧製造",
    "headingEn": "Data and smart manufacturing",
    "type": "branch",
    "captionZh": "工廠數據在智慧製造中的用途",
    "captionEn": "What fab data is used for in smart manufacturing",
    "root": {
      "zh": "工廠數據",
      "en": "Fab data",
      "noteZh": "感測器、量測與測試數據",
      "noteEn": "Sensor, measurement and test data",
      "icon": "network"
    },
    "branches": [
      {
        "zh": "預測性保養",
        "en": "Predictive maintenance",
        "leafZh": "預測零件何時更換",
        "leafEn": "Predict when parts need replacing",
        "icon": "maintenance",
        "art": "pumpVibration",
        "leafArt": "swapBeforeLimit"
      },
      {
        "zh": "虛擬量測",
        "en": "Virtual metrology",
        "leafZh": "推估量測結果",
        "leafEn": "Estimate measurement results",
        "icon": "virtual-metrology",
        "art": "chamberTraces",
        "leafArt": "predictedMap"
      },
      {
        "zh": "人工智慧分析",
        "en": "AI analysis",
        "leafZh": "辨識晶圓圖型態",
        "leafEn": "Recognize wafer map patterns",
        "icon": "ai",
        "art": "mapsToModel",
        "leafArt": "patternsSorted"
      },
      {
        "zh": "自動化派工",
        "en": "Automated dispatching",
        "leafZh": "決定最佳生產順序",
        "leafEn": "Decide the best production order",
        "icon": "dispatch",
        "art": "queueAsIs",
        "leafArt": "queueResorted"
      }
    ]
  },
  {
    "chapterId": "ch23",
    "headingZh": "現場異常徵兆與跨站根因排查",
    "headingEn": "Fab Failure Signatures & Root-Cause Diagnostics",
    "foldTables": true,
    "type": "branch",
    "foldSection": true,
    "captionZh": "工廠系統異常與對應的防堵對策",
    "captionEn": "Fab-system failure modes and their containment countermeasures",
    "root": {
      "zh": "工廠系統異常",
      "en": "Fab-system failure modes"
    },
    "branches": [
      {
        "zh": "Q-Time 連鎖逾時",
        "en": "Cascade Q-Time expiration",
        "leafZh": "禁止上游清洗站進站",
        "leafEn": "Block track-in at the clean step",
        "art": "qtimePileup",
        "leafArt": "upstreamGate"
      },
      {
        "zh": "天車交握逾時卡死",
        "en": "OHT handshake timeout",
        "leafZh": "繞行至鄰近空中儲位",
        "leafEn": "Detour to an adjacent OHB shelf",
        "art": "vehicleJam",
        "leafArt": "bufferDetour"
      },
      {
        "zh": "帳實不符",
        "en": "Book-to-physical mismatch",
        "leafZh": "EAP 鎖死機械手臂",
        "leafEn": "EAP hard-locks the robot",
        "art": "slantedSlot",
        "leafArt": "robotLocked"
      }
    ],
    "tone": "risk"
  },
  {
    "chapterId": "ch23",
    "headingZh": "智慧製造 CIM 與相關 SEMI 通訊標準",
    "headingEn": "Smart Fab CIM & Related SEMI Standards",
    "foldTables": true,
    "type": "pictorial",
    "foldSection": true,
    "captionZh": "CIM 各系統與 SEMI 標準各自負責的工作",
    "captionEn": "Each CIM system and SEMI standard, and what it is responsible for.",
    "phone": "none",
    "draw": "cimStack",
    "labels": [
      {
        "key": "root",
        "zh": "CIM 系統",
        "en": "CIM systems",
        "from": "figure"
      },
      {
        "key": "rootN",
        "zh": "協調機台、在製品與搬運",
        "en": "Coordinates tools, WIP and transport",
        "from": "figure"
      },
      {
        "key": "mes",
        "zh": "製造執行系統（MES）",
        "en": "Manufacturing execution (MES)",
        "from": "figure"
      },
      {
        "key": "mesD",
        "zh": "途程、進出站與晶圓履歷",
        "en": "Routes, track-in/out, wafer genealogy",
        "from": "figure"
      },
      {
        "key": "eap",
        "zh": "EAP 與配方管理",
        "en": "EAP and recipe management",
        "from": "figure"
      },
      {
        "key": "eapD",
        "zh": "連接機台與 MES，校驗配方",
        "en": "Bridges tools and MES; verifies recipes",
        "from": "figure"
      },
      {
        "key": "semi",
        "zh": "SEMI 機台通訊標準",
        "en": "SEMI tool communication standards",
        "from": "figure"
      },
      {
        "key": "semiD",
        "zh": "SECS／GEM 訊息與狀態機",
        "en": "SECS/GEM messages and state machines",
        "from": "figure"
      },
      {
        "key": "rtd",
        "zh": "即時派工與良率管理",
        "en": "Dispatching and yield management",
        "from": "figure"
      },
      {
        "key": "rtdD",
        "zh": "派工指揮搬運、良率數據關聯分析",
        "en": "Dispatches transport; correlates yield data",
        "from": "figure"
      }
    ]
  },
  {
    "chapterId": "ch23",
    "headingZh": "定量模型、假設與使用條件",
    "headingEn": "Quantitative Models, Assumptions & Conditions",
    "foldTables": true,
    "type": "compare",
    "foldSection": true,
    "captionZh": "三條營運定律的核心關係、假設與工程意義",
    "captionEn": "Three operations-research laws: core relation, assumptions and implication.",
    "columns": [
      {
        "titleZh": "利特爾法則與週期倍數",
        "titleEn": "Little's Law and X-Factor",
        "titleArt": "wipPipe",
        "items": [
          {
            "keyZh": "核心關係",
            "keyEn": "Core relation",
            "zh": "WIP 等於產出乘週期時間",
            "en": "WIP = throughput × cycle time"
          },
          {
            "keyZh": "假設",
            "keyEn": "Assumes",
            "zh": "長期平均量且系統邊界一致",
            "en": "Long-run averages, consistent boundaries"
          },
          {
            "keyZh": "工程意義",
            "keyEn": "Implication",
            "zh": "產出不變時 WIP 增則週期拉長",
            "en": "More WIP, same throughput: longer cycle time"
          }
        ]
      },
      {
        "titleZh": "多機台排隊與利用率",
        "titleEn": "Multi-server queue and utilization",
        "titleArt": "queueCurve",
        "items": [
          {
            "keyZh": "核心關係",
            "keyEn": "Core relation",
            "zh": "利用率接近滿載時等待放大",
            "en": "Waiting grows as utilization nears full"
          },
          {
            "keyZh": "假設",
            "keyEn": "Assumes",
            "zh": "到站與服務變異、同質機台",
            "en": "Arrival/service variability, homogeneous tools"
          },
          {
            "keyZh": "工程意義",
            "keyEn": "Implication",
            "zh": "降低到站變異或共用合格機台",
            "en": "Smoother arrivals or qualified tool pooling"
          }
        ]
      },
      {
        "titleZh": "OEE 教學分解",
        "titleEn": "OEE teaching decomposition",
        "titleArt": "oeeCuts",
        "items": [
          {
            "keyZh": "核心關係",
            "keyEn": "Core relation",
            "zh": "可用率×表現效率×良率",
            "en": "Availability × performance × quality"
          },
          {
            "keyZh": "假設",
            "keyEn": "Assumes",
            "zh": "時間與良品定義須一致",
            "en": "Consistent time and good-unit definitions"
          },
          {
            "keyZh": "工程意義",
            "keyEn": "Implication",
            "zh": "預先配置 FOUP 與預測性維護",
            "en": "FOUP pre-positioning, predictive maintenance"
          }
        ]
      }
    ]
  },
  {
    "chapterId": "ch23",
    "headingZh": "工廠裡的主要系統",
    "headingEn": "The main systems in a fab",
    "type": "pictorial",
    "draw": "fabSystemsHub",
    "captionZh": "七大系統各管什麼：以 MES 為中心，彼此互相配合",
    "captionEn": "Seven fab systems around the MES, each with its own job, working together",
    "phone": "none",
    "labels": [
      {
        "key": "mes",
        "zh": "MES（製造執行系統）",
        "en": "MES (manufacturing execution system)"
      },
      {
        "key": "mesA",
        "zh": "工廠的大腦和帳本",
        "en": "The brain and the ledger of the fab"
      },
      {
        "key": "mesD",
        "zh": "記錄每批晶圓在哪裡、下一步是什麼",
        "en": "Records where every lot is and what its next step is"
      },
      {
        "key": "mesD2",
        "zh": "控制每一次進出站",
        "en": "controls every move in and out of a step"
      },
      {
        "key": "eap",
        "zh": "機台自動化系統",
        "en": "Equipment automation"
      },
      {
        "key": "eapA",
        "zh": "機台的翻譯員",
        "en": "The tools' interpreter"
      },
      {
        "key": "eapD",
        "zh": "連接機台與 MES",
        "en": "Connects tools to the MES"
      },
      {
        "key": "eapD2",
        "zh": "下載 Recipe、啟動製程、收集數據",
        "en": "downloads recipes, starts processing and collects data"
      },
      {
        "key": "amhs",
        "zh": "物料搬運系統",
        "en": "Material handling control"
      },
      {
        "key": "amhsA",
        "zh": "物流中心",
        "en": "The logistics center"
      },
      {
        "key": "amhsD",
        "zh": "指揮天車和倉儲",
        "en": "Directs the overhead vehicles and stockers"
      },
      {
        "key": "amhsD2",
        "zh": "把晶圓盒送到正確的位置",
        "en": "to deliver carriers to the right place"
      },
      {
        "key": "disp",
        "zh": "派工系統",
        "en": "Dispatching"
      },
      {
        "key": "dispA",
        "zh": "交通號誌",
        "en": "Traffic lights"
      },
      {
        "key": "dispD",
        "zh": "決定每台機台下一批要做哪一批晶圓",
        "en": "Decides which lot each tool should run next"
      },
      {
        "key": "rms",
        "zh": "Recipe 管理系統",
        "en": "Recipe management"
      },
      {
        "key": "rmsA",
        "zh": "食譜資料庫",
        "en": "A recipe library"
      },
      {
        "key": "rmsD",
        "zh": "管理每台機台的 Recipe 和版本",
        "en": "Manages the recipes of every tool and their versions"
      },
      {
        "key": "pcs",
        "zh": "製程控制系統",
        "en": "Process control"
      },
      {
        "key": "pcsA",
        "zh": "品管員",
        "en": "The quality inspector"
      },
      {
        "key": "pcsD2",
        "zh": "監控與控制製程品質",
        "en": "monitor and control process quality"
      },
      {
        "key": "yas",
        "zh": "良率分析系統",
        "en": "Yield analysis"
      },
      {
        "key": "yasA",
        "zh": "偵探",
        "en": "The detective"
      },
      {
        "key": "yasD",
        "zh": "整合製程和測試數據，分析良率",
        "en": "Combines process and test data to analyze yield"
      },
      {
        "key": "notAll",
        "zh": "MES 不等於工廠的所有系統",
        "en": "The MES is not every system in the fab"
      }
    ]
  },
  {
    "chapterId": "ch23",
    "headingZh": "一批晶圓到站時，發生了什麼事",
    "headingEn": "What happens when a lot arrives at a tool",
    "type": "pictorial",
    "draw": "lotArrival",
    "captionZh": "一批晶圓到站的六個步驟與各步負責的系統",
    "captionEn": "Six steps when a lot arrives at a tool, and the systems in charge of each",
    "phone": "231 11 178 19;17 51 194 185.5;v 223 51 194 185.5;v 429 51 195 185.2;v 17 260 194 188;v 223 260 194 188;v 429 260 195 188",
    "phoneEn": "174 11 292 19;17 51 194 234;v 223 51 194 234;v 429 51 195 234;v 17 309 194 216.4;v 223 309 194 216.4;v 429 309 195 216.4",
    "labels": [
      {
        "key": "example",
        "zh": "以一批晶圓抵達一台蝕刻機為例",
        "en": "Take a lot arriving at an etch tool as an example"
      },
      {
        "key": "amhs",
        "zh": "搬運系統",
        "en": "Material handling"
      },
      {
        "key": "eq",
        "zh": "機台",
        "en": "Tool"
      },
      {
        "key": "eap",
        "zh": "機台自動化系統",
        "en": "Equipment automation"
      },
      {
        "key": "mes",
        "zh": "MES",
        "en": "MES"
      },
      {
        "key": "fdc",
        "zh": "FDC",
        "en": "FDC"
      },
      {
        "key": "placed",
        "zh": "天車把晶圓盒放到機台的 Load Port",
        "en": "An overhead vehicle places the wafer carrier on the tool's load port"
      },
      {
        "key": "readId",
        "zh": "機台讀取晶圓盒上的編號",
        "en": "and the tool reads the ID on the carrier"
      },
      {
        "key": "q1",
        "zh": "這批晶圓現在應該在這一站嗎？",
        "en": "Should this lot be at this step now?"
      },
      {
        "key": "q2",
        "zh": "這台機台可以做這個產品嗎？",
        "en": "Is this tool qualified for this product?"
      },
      {
        "key": "q3",
        "zh": "機台狀態正常嗎？",
        "en": "Is the tool in a normal state?"
      },
      {
        "key": "q4",
        "zh": "晶圓有沒有被 Hold？",
        "en": "Is the lot on hold?"
      },
      {
        "key": "q5",
        "zh": "Q-Time 有沒有超過？",
        "en": "Has its Q-time been exceeded?"
      },
      {
        "key": "q6",
        "zh": "晶圓盒的污染等級和機台相符嗎？",
        "en": "Does the carrier's contamination class match the tool?"
      },
      {
        "key": "download",
        "zh": "系統把正確版本的 Recipe 下載到機台",
        "en": "The system downloads the correct version of the recipe to the tool"
      },
      {
        "key": "trackIn",
        "zh": "進站",
        "en": "Track-in"
      },
      {
        "key": "start",
        "zh": "機台開始加工",
        "en": "The tool starts processing"
      },
      {
        "key": "toFdc",
        "zh": "同時把感測器數據即時送給 FDC 監控",
        "en": "Sends its sensor data to FDC in real time"
      },
      {
        "key": "trackOut",
        "zh": "出站",
        "en": "Track-out"
      },
      {
        "key": "items",
        "zh": "機台、腔體、Recipe、時間",
        "en": "Tool, chamber, recipe, time"
      },
      {
        "key": "record",
        "zh": "寫入這批晶圓的履歷",
        "en": "written into the lot's history"
      },
      {
        "key": "next",
        "zh": "系統決定下一站",
        "en": "The system decides the next step"
      },
      {
        "key": "deliver",
        "zh": "搬運系統把晶圓盒送過去",
        "en": "the material handling system delivers the carrier there"
      },
      {
        "key": "stocker",
        "zh": "或先送進倉儲等待",
        "en": "or sends it to a stocker to wait"
      }
    ]
  },
  {
    "chapterId": "ch23",
    "headingZh": "一座不可能靠人記住的工廠",
    "headingEn": "A factory no one could keep in their head",
    "type": "pictorial",
    "draw": "fabScale",
    "sourcedNumbers": true,
    "captionZh": "晶圓廠的規模大到只能靠系統指揮和記錄",
    "captionEn": "A fab is too large to keep in anyone's head, so systems direct and record it",
    "phone": "none",
    "sourceZh": "「24 小時」出自本段第一句；數千、數百到上千、上千照正文的概數寫。",
    "sourceEn": "The 24 hours comes from the opening paragraph of this section; thousands, hundreds to more than a thousand, and more than a thousand are rough counts in the text.",
    "labels": [
      {
        "key": "lots",
        "zh": "數千",
        "en": "Thousands"
      },
      {
        "key": "lotsD",
        "zh": "批晶圓在生產",
        "en": "of lots are in production"
      },
      {
        "key": "steps",
        "zh": "數百到上千個步驟",
        "en": "Hundreds to more than a thousand steps"
      },
      {
        "key": "stepsD",
        "zh": "每一批都要經過",
        "en": "each one has to go through"
      },
      {
        "key": "tools",
        "zh": "上千台機台",
        "en": "More than a thousand tools"
      },
      {
        "key": "toolsD",
        "zh": "各有自己的狀態和 Recipe",
        "en": "each have their own status and recipes"
      },
      {
        "key": "hours",
        "zh": "24 小時不停運轉",
        "en": "Runs 24 hours a day"
      },
      {
        "key": "noOne",
        "zh": "這樣的工廠不可能靠人記住一切",
        "en": "No one could keep a factory like this in their head"
      },
      {
        "key": "systems",
        "zh": "由系統指揮和記錄",
        "en": "Directed and recorded by systems"
      },
      {
        "key": "like",
        "zh": "就像機場的塔台和物流中心的結合",
        "en": "Like an airport control tower combined with a logistics center"
      }
    ]
  }
];
