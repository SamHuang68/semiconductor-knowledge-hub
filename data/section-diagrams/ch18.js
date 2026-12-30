// ch18 的段落示意圖規格：章節頁只載入本章這一檔（section-diagrams.js 的 loadSectionDiagrams）。
// 規則與查核方式見 data/section-diagrams.js 開頭；全部章節的彙總陣列也在該檔，供檢查腳本使用。
export const SECTION_DIAGRAMS = [
  {
    "chapterId": "ch18",
    "headingZh": "異常一定會發生",
    "headingEn": "Abnormalities will happen",
    "type": "flow",
    "phone": "22 8 182.6 135;v 228 8 180.6 135;v 432 8 180.6 135;v 22 172.2 182.6 133.8;v 228 172.2 180.6 133.8;v 432 172.2 180.6 133.8",
    "phoneEn": "22 8 182.6 133;v 228 8 180.6 133;v 432 8 180.6 133;v 22 171 182.6 131;v 228 171 180.6 131;v 432 171 180.6 131",
    "captionZh": "異常處理的基本順序：從發現異常到防止再發",
    "captionEn": "The basic order for handling an abnormality, step by step.",
    "steps": [
      {
        "art": "detectJump",
        "tone": "bad",
        "zh": "發現異常",
        "en": "Detect"
      },
      {
        "art": "stopLots",
        "zh": "擋住影響",
        "en": "Contain"
      },
      {
        "art": "scopeBack",
        "zh": "找出範圍",
        "en": "Find the scope"
      },
      {
        "art": "sortTracks",
        "zh": "判定處置",
        "en": "Disposition"
      },
      {
        "art": "leakFound",
        "tone": "bad",
        "zh": "找出根本原因",
        "en": "Find the root cause"
      },
      {
        "art": "interlocked",
        "tone": "good",
        "zh": "防止再發",
        "en": "Prevent recurrence"
      }
    ]
  },
  {
    "chapterId": "ch18",
    "headingZh": "Hold：先擋下來",
    "headingEn": "Hold: stop it first",
    "type": "pictorial",
    "draw": "holdLines",
    "phone": "16 14 160 20 + 371 37 134 39;27 37 312 89;371 81 201 40;17 180 175 20 + 373 202 152.5 15;27 205 312 85",
    "phoneEn": "16 14 56 20 + 371 37 240 39;27 37 312 103;371 81 151 68;16 184 118 20 + 371 205 177 31;27 209 312 99",
    "captionZh": "Hold 先擋下晶圓，預約 Hold 到指定步驟才擋下",
    "captionEn": "A hold stops suspect wafers; a future hold stops them at a specified step.",
    "labels": [
      {
        "key": "hold",
        "zh": "Hold",
        "en": "Hold"
      },
      {
        "key": "future",
        "zh": "預約 Hold（Future Hold）",
        "en": "Future hold"
      },
      {
        "key": "toolOff",
        "zh": "有問題的機台也會被停用",
        "en": "The problem tool is taken out of service"
      },
      {
        "key": "noMore",
        "zh": "不讓更多晶圓進去",
        "en": "So that no more wafers go into it"
      },
      {
        "key": "stopped",
        "zh": "把可能受影響的晶圓擋下來",
        "en": "The wafers that may be affected are stopped"
      },
      {
        "key": "pause",
        "zh": "暫停生產",
        "en": "Production pauses",
        "from": "figure"
      },
      {
        "key": "reason",
        "zh": "每一個 Hold 都要記錄原因和負責人",
        "en": "Every hold must record its reason and an owner"
      },
      {
        "key": "auth",
        "zh": "只有被授權的人才能解除 Hold",
        "en": "Only authorized people can release a hold"
      },
      {
        "key": "keep",
        "zh": "讓晶圓先繼續生產",
        "en": "The wafers keep moving"
      },
      {
        "key": "auto",
        "zh": "等走到指定的步驟時再自動擋下",
        "en": "They are automatically stopped when they reach a specified step"
      },
      {
        "key": "eg",
        "zh": "例如",
        "en": "For example"
      },
      {
        "key": "wait",
        "zh": "等下一站的量測結果出來再判斷",
        "en": "to wait for the measurement results at the next step before deciding"
      }
    ]
  },
  {
    "chapterId": "ch18",
    "headingZh": "找出影響範圍",
    "headingEn": "Finding the scope",
    "type": "pictorial",
    "draw": "suspectScope",
    "phone": "none",
    "captionZh": "可疑範圍從最後一次確認正常的時間點開始算",
    "captionEn": "The suspect scope starts from the last time the tool was confirmed normal",
    "labels": [
      {
        "key": "lastGood",
        "zh": "最後一次確認正常的時間點",
        "en": "The last time the tool was confirmed to be normal"
      },
      {
        "key": "found",
        "zh": "今天下午被發現異常",
        "en": "Found to be abnormal this afternoon"
      },
      {
        "key": "earlier",
        "zh": "異常可能早在被發現之前就開始了",
        "en": "The problem may have started long before anyone noticed it"
      },
      {
        "key": "monitor",
        "zh": "控片量測合格",
        "en": "A monitor wafer passed"
      },
      {
        "key": "missA",
        "zh": "只擋發現當下的晶圓",
        "en": "Holding only the wafers found at the moment of detection"
      },
      {
        "key": "missB",
        "zh": "會漏掉更早受影響的晶圓",
        "en": "misses the ones affected earlier"
      },
      {
        "key": "after",
        "zh": "從那之後經過這台機台的所有晶圓",
        "en": "Every wafer that went through the tool after that point"
      },
      {
        "key": "suspect",
        "zh": "都列入可疑範圍",
        "en": "is treated as suspect"
      },
      {
        "key": "frequent",
        "zh": "檢查越頻繁，可疑的範圍就越小",
        "en": "The more often they are checked, the smaller the suspect scope"
      },
      {
        "key": "history",
        "zh": "工廠系統記錄的履歷",
        "en": "The history recorded by the factory systems"
      },
      {
        "key": "which",
        "zh": "有哪些晶圓經過這台機台、這個腔體",
        "en": "which wafers went through this tool, or this chamber"
      }
    ]
  },
  {
    "chapterId": "ch18",
    "headingZh": "工程變更：改變也是一種風險",
    "headingEn": "Engineering changes: change is a risk too",
    "type": "flow",
    "phone": "11 8 295.6 122;v 330 8 294.6 122",
    "phoneEn": "11 8 295.6 150;v 330 8 294.6 150",
    "captionZh": "任何工程變更都要評估、驗證並通過審核才能上線",
    "captionEn": "Every engineering change is assessed, verified and approved before production.",
    "steps": [
      {
        "art": "riskDials",
        "zh": "評估風險",
        "en": "Assess the risk",
        "noteZh": "電性、良率和可靠度",
        "noteEn": "Electrical behavior, yield and reliability"
      },
      {
        "art": "splitGroups",
        "zh": "用實驗批驗證",
        "en": "Verify with experimental lots"
      },
      {
        "art": "ovenStress",
        "zh": "必要時做可靠度測試",
        "en": "Run reliability tests when needed"
      },
      {
        "art": "gateOpen",
        "tone": "good",
        "zh": "通過審核才正式上線",
        "en": "Production only after approval",
        "noteZh": "重大變更須事先通知客戶",
        "noteEn": "Major changes: notify customers in advance"
      }
    ]
  },
  {
    "chapterId": "ch18",
    "headingZh": "OCAP 防堵、MRB／PAT、8D 與 PCN 條例總覽",
    "headingEn": "OCAP, MRB/PAT, 8D & PCN Governance Clauses",
    "foldTables": true,
    "foldSection": true,
    "type": "pictorial",
    "draw": "eightD",
    "sourcedNumbers": true,
    "phone": "16.8 65.4 130.4 38.4;37 108 90 28;176.8 12.8 198.4 28.7;v 404.8 12.8 218.4 28.7;176.8 51.1 198.4 28.7;v 404.8 51.1 218.4 28.7;176.8 127.7 198.4 28.7;v 404.8 127.7 218.4 28.7;176.8 89.4 198.4 28.7;v 404.8 89.4 218.4 28.7;27.8 200 284.4 92.4;v 327.8 200 284.4 92.4;v 27.8 324 284.4 92.4;v 327.8 324 284.4 92.4;205 443 265 40",
    "phoneEn": "16.8 82.9 130.4 46.3;25 134 115 28;176.8 12.8 198.4 28.7;v 404.8 12.8 218.4 28.7;176.8 51.1 198.4 43;v 404.8 51.1 218.4 43;176.8 156.3 198.4 43;v 404.8 156.3 218.4 43;176.8 103.7 198.4 43;v 404.8 103.7 218.4 43;27.8 242.9 284.4 92.4;v 327.8 242.9 284.4 92.4;v 27.8 366.9 284.4 92.4;v 327.8 366.9 284.4 92.4;205 486 335 40",
    "captionZh": "異常與變更管理四大條例各自的核心準則，加上 8D 八步",
    "captionEn": "Four excursion and change clauses and the core rule of each, plus the 8D steps",
    "sourceZh": "D1–D8 與 5W2H 是本段正文的步驟與方法名稱，不是量測值。",
    "sourceEn": "D1–D8 and 5W2H are step and method names from this section, not measured values.",
    "labels": [
      {
        "key": "root",
        "zh": "異常與變更管理條例",
        "en": "Excursion and change clauses",
        "from": "figure"
      },
      {
        "key": "rootNote",
        "zh": "不放過受損晶圓、不擅改配方",
        "en": "No defect escapes, no unauthorized changes",
        "from": "figure"
      },
      {
        "key": "b0",
        "zh": "OCAP 與章魚防堵",
        "en": "OCAP and octopus containment",
        "from": "figure"
      },
      {
        "key": "l0",
        "zh": "先止血防堵，再分析原因",
        "en": "Contain first, debug second",
        "from": "figure"
      },
      {
        "key": "b1",
        "zh": "MRB 物料審查",
        "en": "Material review board (MRB)",
        "from": "figure"
      },
      {
        "key": "l1",
        "zh": "四種處置；PAT 剔除離群晶粒",
        "en": "Four dispositions; PAT scraps outlier dies",
        "from": "figure"
      },
      {
        "key": "b2",
        "zh": "八步法根因改善",
        "en": "Eight-discipline root cause",
        "from": "figure"
      },
      {
        "key": "l2",
        "zh": "再教育不算對策，須自動互鎖",
        "en": "Retraining is not a fix; interlocks required",
        "from": "figure"
      },
      {
        "key": "b3",
        "zh": "ECN／PCN 變更管理",
        "en": "ECN/PCN change control",
        "from": "figure"
      },
      {
        "key": "l3",
        "zh": "重大變更須提前通知客戶",
        "en": "Major changes need advance customer notice",
        "from": "figure"
      },
      {
        "key": "D1",
        "zh": "D1 組建跨部門小組",
        "en": "D1 Team"
      },
      {
        "key": "D2",
        "zh": "D2 量化問題描述（5W2H）",
        "en": "D2 5W2H Problem Statement"
      },
      {
        "key": "D3",
        "zh": "D3 暫時防堵措施（Containment）",
        "en": "D3 Interim Containment"
      },
      {
        "key": "D4",
        "zh": "D4 真因分析",
        "en": "D4 Root Cause Analysis"
      },
      {
        "key": "D5",
        "zh": "D5 永久矯正對策",
        "en": "D5 Permanent Corrective Action"
      },
      {
        "key": "D6",
        "zh": "D6 實施與驗證對策",
        "en": "D6 Implement & Validate"
      },
      {
        "key": "D7",
        "zh": "D7 系統防再發",
        "en": "D7 Systemic Prevention"
      },
      {
        "key": "D8",
        "zh": "D8",
        "en": "D8"
      },
      {
        "key": "D8b",
        "zh": "水平展開（Yokoten）",
        "en": "Yokoten"
      },
      {
        "key": "warn1",
        "zh": "嚴禁把「人為疏失、重新教育訓練」當成最終對策",
        "en": "\"Operator retraining\" is never accepted as a root-cause fix"
      },
      {
        "key": "warn2",
        "zh": "建立硬體或軟體自動防呆互鎖",
        "en": "Hardware or software interlocks"
      }
    ]
  },
  {
    "chapterId": "ch18",
    "headingZh": "定量物理定律與 3D 製程視窗",
    "headingEn": "Quantitative Governing Laws & 3D Process Windows",
    "foldTables": true,
    "foldSection": true,
    "type": "pictorial",
    "draw": "patScreens",
    "phone": "16.8 46.3 130.4 38.4;176.8 12.8 198.4 28.7;v 404.8 12.8 218.4 28.7;176.8 51.1 198.4 28.7;v 404.8 51.1 218.4 28.7;176.8 89.4 198.4 28.7;v 404.8 89.4 218.4 28.7;16.8 141.7 298.4 253.6;324.8 141.7 298.4 253.6",
    "phoneEn": "16.8 63.8 130.4 46.3;176.8 12.8 198.4 43;v 404.8 12.8 218.4 43;176.8 65.4 198.4 43;v 404.8 65.4 218.4 43;176.8 118 198.4 43;v 404.8 118 218.4 43;16.8 184.6 298.4 267.9;324.8 184.6 298.4 267.9",
    "captionZh": "三大統計定律在異常防堵與零缺陷篩選中的作用，展開兩種篩選",
    "captionEn": "Three statistical laws for containment and zero-defect screening; two drawn out",
    "labels": [
      {
        "key": "root",
        "zh": "防堵與篩選統計定律",
        "en": "Containment and screening laws",
        "from": "figure"
      },
      {
        "key": "b0",
        "zh": "機台共性超幾何檢定",
        "en": "Hypergeometric tool commonality",
        "from": "figure"
      },
      {
        "key": "l0",
        "zh": "鎖定問題腔體並追回姊妹批",
        "en": "Inhibits the chamber, recalls sister lots",
        "from": "figure"
      },
      {
        "key": "b1",
        "zh": "穩健四分位距動態 PAT",
        "en": "Robust IQR dynamic PAT",
        "from": "figure"
      },
      {
        "key": "l1",
        "zh": "剔除偏離同晶圓群體的晶粒",
        "en": "Scraps dies abnormal within their own wafer",
        "from": "figure"
      },
      {
        "key": "b2",
        "zh": "空間鄰近篩選與 SBL",
        "en": "Spatial neighborhood PAT and SBL",
        "from": "figure"
      },
      {
        "key": "l2",
        "zh": "攔截叢集缺陷旁的半傷晶粒",
        "en": "Catches walking-wounded dies near clusters",
        "from": "figure"
      },
      {
        "key": "leak",
        "zh": "靜態漏電",
        "en": "Leakage"
      },
      {
        "key": "median",
        "zh": "中位數",
        "en": "Median"
      },
      {
        "key": "cage",
        "zh": "動態鐵籠",
        "en": "Screening bounds"
      },
      {
        "key": "usl",
        "zh": "產品規格上限（USL）",
        "en": "Static datasheet specs"
      },
      {
        "key": "maverick",
        "zh": "離群怪胎晶粒（Maverick Die）",
        "en": "Maverick dies"
      },
      {
        "key": "deviate",
        "zh": "明顯偏離同晶圓鄰居群體",
        "en": "Abnormal relative to their own wafer distribution"
      },
      {
        "key": "within",
        "zh": "尚未超過產品規格上限",
        "en": "within static datasheet specs"
      },
      {
        "key": "screen",
        "zh": "強制剔除",
        "en": "Screens out"
      },
      {
        "key": "cluster",
        "zh": "叢集缺陷",
        "en": "Defect clusters"
      },
      {
        "key": "walking",
        "zh": "半傷隱性壞品（Walking Wounded）",
        "en": "Walking wounded"
      }
    ]
  },
  {
    "chapterId": "ch18",
    "headingZh": "現場異常徵兆與跨站根因排查",
    "headingEn": "Fab Failure Signatures & Root-Cause Diagnostics",
    "foldTables": true,
    "type": "branch",
    "foldSection": true,
    "tone": "risk",
    "captionZh": "三類異常防堵與變更失效及對應對策",
    "captionEn": "Three containment and change-control failures and their countermeasures.",
    "root": {
      "zh": "異常防堵與變更三大失效",
      "en": "Containment and change failures"
    },
    "branches": [
      {
        "art": "sistersEscape",
        "leafArt": "octopusHold",
        "zh": "姊妹批漏網出貨",
        "en": "Sister lots escape containment",
        "leafZh": "章魚防堵，自最後正常點追鎖",
        "leafEn": "Octopus hold back to the last known good"
      },
      {
        "art": "marginalPass",
        "leafArt": "inkOut",
        "zh": "邊際離群晶粒流出",
        "en": "Marginal maverick die escape",
        "leafZh": "動態 PAT 與 GDBN 剔除",
        "leafEn": "Dynamic PAT and GDBN ink-out"
      },
      {
        "art": "downstreamFail",
        "leafArt": "threeLots",
        "zh": "配方變更引發下游良率崩跌",
        "en": "ECN crashes downstream yield",
        "leafZh": "重大變更須\u200b三批全流程驗證",
        "leafEn": "Major changes need three full-flow qual lots"
      }
    ]
  },
  {
    "chapterId": "ch18",
    "headingZh": "判定：放行、重工或報廢",
    "headingEn": "Disposition: release, rework or scrap",
    "type": "pictorial",
    "draw": "dispositions",
    "phone": "none",
    "captionZh": "四種處置，以及影響較大或不確定時召開的 MRB",
    "captionEn": "Four dispositions, and the MRB that meets when the impact is large or uncertain",
    "labels": [
      {
        "key": "release",
        "zh": "放行（Release）",
        "en": "Release"
      },
      {
        "key": "releaseMeans",
        "zh": "確認沒有影響，繼續生產",
        "en": "No impact confirmed; production continues"
      },
      {
        "key": "releaseWhen",
        "zh": "異常不影響產品品質",
        "en": "The abnormality does not affect product quality"
      },
      {
        "key": "rework",
        "zh": "重工（Rework）",
        "en": "Rework"
      },
      {
        "key": "reworkMeans",
        "zh": "去除部分結果，重新做一次",
        "en": "Remove part of the result and do it again"
      },
      {
        "key": "reworkWhen",
        "zh": "可以重做的步驟，主要是微影",
        "en": "Steps that can be redone, mainly lithography"
      },
      {
        "key": "scrap",
        "zh": "報廢（Scrap）",
        "en": "Scrap"
      },
      {
        "key": "scrapMeans",
        "zh": "晶圓不再繼續生產",
        "en": "The wafers are taken out of production"
      },
      {
        "key": "scrapWhen",
        "zh": "損壞無法挽回，或繼續做的風險太高",
        "en": "The damage cannot be undone, or continuing is too risky"
      },
      {
        "key": "cond",
        "zh": "有條件放行",
        "en": "Conditional release"
      },
      {
        "key": "condMeans",
        "zh": "繼續生產，但加強後續檢查或特別標記",
        "en": "Production continues with extra checks later or special marking"
      },
      {
        "key": "condWhen",
        "zh": "影響還不確定，需要更多數據",
        "en": "The impact is still uncertain and more data is needed"
      },
      {
        "key": "mrb",
        "zh": "MRB",
        "en": "MRB"
      },
      {
        "key": "mrbWhen",
        "zh": "影響較大或不確定的情況",
        "en": "When the impact is large or uncertain"
      },
      {
        "key": "mrbMeets",
        "zh": "會召開物料審查會議",
        "en": "a material review board (MRB) meets, and"
      },
      {
        "key": "mrbWho",
        "zh": "由製程、整合、品保等部門共同決定",
        "en": "the process, integration, quality and other departments decide together"
      },
      {
        "key": "mrbCustomer",
        "zh": "必要時也會通知客戶",
        "en": "The customer is notified when necessary"
      },
      {
        "key": "after",
        "zh": "決定處置之後，還要找出根本原因",
        "en": "After the disposition, the root cause must still be found"
      },
      {
        "key": "fix",
        "zh": "執行改善對策",
        "en": "corrective actions put in place"
      },
      {
        "key": "confirm",
        "zh": "並確認同樣的問題不會再發生",
        "en": "and it must be confirmed that the same problem will not happen again"
      }
    ]
  },
  {
    "chapterId": "ch18",
    "headingZh": "OCAP：事先寫好的應變步驟",
    "headingEn": "OCAP: response steps written in advance",
    "type": "pictorial",
    "draw": "ocapCard",
    "captionZh": "事先寫好的 OCAP：要檢查什麼、要做什麼、要通知誰",
    "captionEn": "An OCAP written in advance: what to check, what to do and whom to notify",
    "labels": [
      {
        "key": "night",
        "zh": "半夜",
        "en": "In the middle of the night"
      },
      {
        "key": "shift1",
        "zh": "當班的人不一定是",
        "en": "The person on shift is not necessarily the engineer"
      },
      {
        "key": "shift2",
        "zh": "最熟悉這個製程的工程師",
        "en": "who knows the process best"
      },
      {
        "key": "ocap",
        "zh": "OCAP",
        "en": "OCAP"
      },
      {
        "key": "advance",
        "zh": "事先寫好處理步驟",
        "en": "Predefined response steps"
      },
      {
        "key": "check",
        "zh": "要檢查什麼",
        "en": "What to check"
      },
      {
        "key": "todo",
        "zh": "要做什麼",
        "en": "What to do"
      },
      {
        "key": "notify",
        "zh": "要通知誰",
        "en": "Whom to notify"
      },
      {
        "key": "example",
        "zh": "先停機台、量控片",
        "en": "Stop the tool and run a monitor wafer first"
      },
      {
        "key": "notReport",
        "zh": "不是事後的檢討報告",
        "en": "Not a report written afterward"
      },
      {
        "key": "moment",
        "zh": "異常發生「當下」的行動指引",
        "en": "The action guide for the moment the abnormality happens"
      },
      {
        "key": "same",
        "zh": "不同班別、不同的人都用同樣的方式處理",
        "en": "Every shift and every person responds in the same way"
      }
    ]
  }
];
