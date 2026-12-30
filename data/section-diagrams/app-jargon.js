// app-jargon 的段落示意圖規格：章節頁只載入本章這一檔（section-diagrams.js 的 loadSectionDiagrams）。
// 規則與查核方式見 data/section-diagrams.js 開頭；全部章節的彙總陣列也在該檔，供檢查腳本使用。
export const SECTION_DIAGRAMS = [
  {
    "chapterId": "app-jargon",
    "headingZh": "晶圓廠批次狀態機與跨部門交接實戰條例",
    "headingEn": "Fab Lot State-Machine & Shift Handover Clauses",
    "type": "pictorial",
    "draw": "lotStates",
    "captionZh": "批次 Hold，與開腔修機後由 EE 交給 PE 驗證再放行",
    "captionEn": "Lot holds; repaired tools pass from EE to PE for qualification before release",
    "phone": "27 18 216.3 131;v247.5 70 221 62;480 28 136 115;27 174 140 17;27.5 205 280.8 138;v330 205 282 138",
    "phoneEn": "27 18 216.3 131;v247.5 58 221 74;480 28 136 144;27 200 233 18;27.5 231 280.8 183;v330 231 282 198",
    "labels": [
      {
        "key": "lotSM",
        "zh": "批次狀態轉換（Lot State Machine）",
        "en": "MES Lot State Machine"
      },
      {
        "key": "run",
        "zh": "Run",
        "en": "Run"
      },
      {
        "key": "wait",
        "zh": "Wait",
        "en": "Wait"
      },
      {
        "key": "hold",
        "zh": "Hold",
        "en": "Hold"
      },
      {
        "key": "trig",
        "zh": "SPC/FDC 違規或超時",
        "en": "SPC/FDC alarms or Q-time expiry"
      },
      {
        "key": "auto",
        "zh": "即自動轉入 Hold（鎖批）",
        "en": "Trigger immediate Auto-Hold"
      },
      {
        "key": "future",
        "zh": "Future Hold",
        "en": "Future Hold"
      },
      {
        "key": "split",
        "zh": "Split Lot 實驗批",
        "en": "Split Lots for DOE experiments"
      },
      {
        "key": "metro",
        "zh": "於量測站攔截比對",
        "en": "At inline metrology for split comparison"
      },
      {
        "key": "toolQ",
        "zh": "機台腔體狀態與復機條例",
        "en": "Tool & Chamber Qualification Clause"
      },
      {
        "key": "s0",
        "zh": "EE 修機",
        "en": "EE completes the repair",
        "from": "figure"
      },
      {
        "key": "n0",
        "zh": "開腔後嚴禁直接跑產品",
        "en": "No product directly after chamber open",
        "from": "figure"
      },
      {
        "key": "s1",
        "zh": "跑 Season 與控片",
        "en": "Run seasoning and monitor wafers",
        "from": "figure"
      },
      {
        "key": "n1",
        "zh": "交由製程工程師",
        "en": "Handed off to PE",
        "from": "figure"
      },
      {
        "key": "s2",
        "zh": "確認壓回管制線內",
        "en": "Confirm back within control limits",
        "from": "figure"
      },
      {
        "key": "n2",
        "zh": "微粒、膜厚與蝕刻率",
        "en": "Particles, film thickness and etch rate",
        "from": "figure"
      },
      {
        "key": "s3",
        "zh": "簽核 Release",
        "en": "Sign off the tool release",
        "from": "figure"
      }
    ]
  },
  {
    "chapterId": "app-jargon",
    "headingZh": "現場異常告警與跨班別緊急處置行話速查",
    "headingEn": "Fab Excursion Alarm & Triage Jargon Lookup",
    "type": "pictorial",
    "draw": "edgeRingCase",
    "sourcedNumbers": true,
    "captionZh": "現場緊急告警與當班的立即處置，並展開外圍環帶的推論",
    "captionEn": "Floor emergency callouts, the shift's immediate action and the edge-ring case",
    "phone": "16 10 292 32;16 52 292 54;v340 52 284 54;16 113 292 54;v340 113 284 54;16 174 292 54;v340 174 284 54;16 235 292 53;v340 235 284 54;25 312 206 231;v250.5 329 343 206",
    "phoneEn": "16 10 292 32;16 52 292 54;v340 52 284 54;16 113 292 54;v340 113 284 54;16 174 292 54;v340 174 284 54;16 235 292 53;v340 235 284 54;25 312 206 247;v250.5 329 343 221",
    "sourceZh": "第 3、7、11、15 片、每 4 片與 4 腔體出自本段表格最後一列；晶圓盒的槽數只是示意。",
    "sourceEn": "Slots 3, 7, 11 and 15, the every-4th-wafer period and the 4-chamber tool come from the last table row; the number of slots in the carrier is schematic.",
    "labels": [
      {
        "key": "root",
        "zh": "現場緊急告警",
        "en": "Floor emergency callout",
        "from": "figure"
      },
      {
        "key": "b0",
        "zh": "Q-Time 快爆了",
        "en": "Q-Time about to blow",
        "from": "figure"
      },
      {
        "key": "l0",
        "zh": "關閉上游清洗站進站",
        "en": "Block track-in at the clean step",
        "from": "figure"
      },
      {
        "key": "b1",
        "zh": "FDC 亮紅燈鎖批",
        "en": "FDC Auto-Hold tripped",
        "from": "figure"
      },
      {
        "key": "l1",
        "zh": "攔截所有姊妹批",
        "en": "Future Hold on all sister lots",
        "from": "figure"
      },
      {
        "key": "b2",
        "zh": "ADI 疊對偏移",
        "en": "ADI overlay shift",
        "from": "figure"
      },
      {
        "key": "l2",
        "zh": "轉入黃光重工",
        "en": "Route to photo rework",
        "from": "figure"
      },
      {
        "key": "b3",
        "zh": "CP 外圍環帶死粒",
        "en": "CP edge-ring failing dies",
        "from": "figure"
      },
      {
        "key": "l3",
        "zh": "嫌疑腔體切 Down",
        "en": "Take the offending chamber down",
        "from": "figure"
      },
      {
        "key": "slots",
        "zh": "第 3、7、11、15 片",
        "en": "Slots 3, 7, 11, 15"
      },
      {
        "key": "every",
        "zh": "每 4 片出現一次",
        "en": "Every-4th-wafer periodicity"
      },
      {
        "key": "tool",
        "zh": "4 腔體製程機台",
        "en": "4-chamber cluster tool"
      },
      {
        "key": "rogue",
        "zh": "特定單一腔體",
        "en": "A single rogue chamber"
      },
      {
        "key": "ring",
        "zh": "如耗材聚焦環已腐蝕",
        "en": "e.g., eroded plasma focus ring"
      },
      {
        "key": "edge",
        "zh": "Edge Ring",
        "en": "Edge Ring"
      }
    ]
  },
  {
    "chapterId": "app-jargon",
    "headingZh": "晶圓與批次",
    "headingEn": "Wafers and lots",
    "type": "pictorial",
    "compactTables": true,
    "draw": "lotJourney",
    "sourcedNumbers": true,
    "sourceZh": "最多 25 片出自本段表格；分成三組取自例句，不代表一定分三組；晶圓盒與晶圓的數量只是示意。",
    "sourceEn": "Up to 25 comes from the table in this section. The three groups come from an example sentence and are not a rule; carrier and wafer counts are schematic.",
    "captionZh": "一個 Lot 從投片到 Fab Out 會遇到的行話",
    "captionEn": "Jargon a lot meets on its way from wafer start to fab out",
    "phone": "5.5 14 346.5 208;v355 14 269 208;16 234 336 124;362 234 262 124",
    "labels": [
      {
        "key": "lot",
        "zh": "Lot",
        "en": "Lot"
      },
      {
        "key": "lotDef",
        "zh": "一批晶圓，最多 25 片",
        "en": "A group of wafers, up to 25"
      },
      {
        "key": "start",
        "zh": "投片（Wafer Start）",
        "en": "Wafer start"
      },
      {
        "key": "split",
        "zh": "Split",
        "en": "Split"
      },
      {
        "key": "merge",
        "zh": "Merge",
        "en": "Merge"
      },
      {
        "key": "bank",
        "zh": "Bank",
        "en": "Bank"
      },
      {
        "key": "fabOut",
        "zh": "Fab Out",
        "en": "Fab out"
      },
      {
        "key": "wip",
        "zh": "WIP",
        "en": "WIP"
      },
      {
        "key": "move",
        "zh": "Move",
        "en": "Moves"
      },
      {
        "key": "hot",
        "zh": "Hot Lot",
        "en": "Hot lot"
      },
      {
        "key": "monitor",
        "zh": "控片",
        "en": "Monitor wafer"
      },
      {
        "key": "dummy",
        "zh": "擋片",
        "en": "Dummy wafer"
      },
      {
        "key": "broken",
        "zh": "破片",
        "en": "Broken wafer"
      }
    ]
  },
  {
    "chapterId": "app-jargon",
    "headingZh": "機台",
    "headingEn": "Tools",
    "type": "pictorial",
    "compactTables": true,
    "draw": "toolJargon",
    "captionZh": "機台行話各在機台的哪個位置",
    "captionEn": "Where tool jargon lives on a tool",
    "phone": "24 10 343 286;413 10 212.5 287;47 312 343 66;411 312 190 66",
    "phoneEn": "24 10 341 286;413 10 212.5 287;47 312 343 66;411 312 190 66",
    "labels": [
      {
        "key": "loadPort",
        "zh": "Load Port",
        "en": "Load port"
      },
      {
        "key": "chamber",
        "zh": "Chamber",
        "en": "Chamber"
      },
      {
        "key": "bQuote",
        "zh": "「這片是在 B 腔做的。」",
        "en": "\"This wafer ran in chamber B.\""
      },
      {
        "key": "recipe",
        "zh": "Recipe",
        "en": "Recipe"
      },
      {
        "key": "idle",
        "zh": "Idle",
        "en": "Idle"
      },
      {
        "key": "down",
        "zh": "Down（Down 機）",
        "en": "Down"
      },
      {
        "key": "pm",
        "zh": "PM",
        "en": "PM"
      },
      {
        "key": "pmDef",
        "zh": "定期保養",
        "en": "Scheduled preventive maintenance"
      },
      {
        "key": "seasoning",
        "zh": "Seasoning",
        "en": "Seasoning"
      },
      {
        "key": "qual",
        "zh": "Qual",
        "en": "Qual"
      },
      {
        "key": "backUp",
        "zh": "復機",
        "en": "Back up"
      },
      {
        "key": "dedication",
        "zh": "綁機（Dedication）",
        "en": "Dedication"
      },
      {
        "key": "dedDef",
        "zh": "指定晶圓只能在特定機台上做",
        "en": "Restricting wafers to a specific tool"
      }
    ]
  },
  {
    "chapterId": "app-jargon",
    "headingZh": "系統與流程",
    "headingEn": "Systems and flow",
    "type": "pictorial",
    "compactTables": true,
    "draw": "systemVsPhysical",
    "captionZh": "系統紀錄與實際的晶圓兩條線，以及 Hold 與帳實不符",
    "captionEn": "The system record and the physical wafers, plus hold and mismatched records",
    "phone": "14.5 15 246 316;v266 15 222 316;495 15 130 317",
    "labels": [
      {
        "key": "system",
        "zh": "系統",
        "en": "System"
      },
      {
        "key": "physical",
        "zh": "實際狀況",
        "en": "What is physically happening"
      },
      {
        "key": "dispatch",
        "zh": "派工",
        "en": "Dispatching"
      },
      {
        "key": "trackIn",
        "zh": "進站（Track-in）",
        "en": "Track-in"
      },
      {
        "key": "run",
        "zh": "跑貨",
        "en": "Run product"
      },
      {
        "key": "trackOut",
        "zh": "出站（Track-out）",
        "en": "Track-out"
      },
      {
        "key": "qtime",
        "zh": "Q-Time",
        "en": "Q-time"
      },
      {
        "key": "qtimeDef",
        "zh": "兩站之間允許等待的時間",
        "en": "The time allowed to wait between two steps"
      },
      {
        "key": "hold",
        "zh": "Hold",
        "en": "Hold"
      },
      {
        "key": "holdDef",
        "zh": "暫停晶圓或機台的生產",
        "en": "Stopping production of a lot or a tool"
      },
      {
        "key": "release",
        "zh": "Release",
        "en": "Release"
      },
      {
        "key": "mismatch",
        "zh": "帳實不符",
        "en": "Records don't match"
      },
      {
        "key": "mismatchEx",
        "zh": "系統顯示已出站，晶圓卻還在機台裡",
        "en": "The system says it tracked out, but the wafers are still in the tool"
      }
    ]
  },
  {
    "chapterId": "app-jargon",
    "headingZh": "品質與異常",
    "headingEn": "Quality and abnormalities",
    "type": "pictorial",
    "compactTables": true,
    "draw": "oocOos",
    "captionZh": "OOC 與 OOS 的落點與去向，以及晶圓圖的圖樣",
    "captionEn": "Where OOC and OOS land and what follows, plus patterns on a wafer map",
    "phone": "57 28 271 150;v331 22 270 98;331 141 283 58;16 224 290 158;316 224 308 158",
    "phoneEn": "24.5 28 303.5 150;v331 22 284 98;331 141 283 58;16 224 290 158;316 224 308 158",
    "labels": [
      {
        "key": "cl",
        "zh": "管制界限",
        "en": "Control limits"
      },
      {
        "key": "spec",
        "zh": "規格",
        "en": "Specification"
      },
      {
        "key": "ooc",
        "zh": "OOC",
        "en": "OOC"
      },
      {
        "key": "oocDef",
        "zh": "數據超出管制界限",
        "en": "Data outside the control limits"
      },
      {
        "key": "oos",
        "zh": "OOS",
        "en": "OOS"
      },
      {
        "key": "oosDef",
        "zh": "數據超出規格",
        "en": "Data outside the specification"
      },
      {
        "key": "ocap",
        "zh": "照 OCAP 處理",
        "en": "Follow the OCAP"
      },
      {
        "key": "mrb",
        "zh": "MRB",
        "en": "MRB"
      },
      {
        "key": "rework",
        "zh": "Rework",
        "en": "Rework"
      },
      {
        "key": "concession",
        "zh": "特採放行",
        "en": "Concession release"
      },
      {
        "key": "scrap",
        "zh": "Scrap",
        "en": "Scrap"
      },
      {
        "key": "excursion",
        "zh": "Excursion",
        "en": "Excursion"
      },
      {
        "key": "excDef",
        "zh": "突發的品質異常事件",
        "en": "A sudden quality problem"
      },
      {
        "key": "map",
        "zh": "Map",
        "en": "Map"
      },
      {
        "key": "scratch",
        "zh": "刮痕",
        "en": "Scratches"
      },
      {
        "key": "particle",
        "zh": "Particle",
        "en": "Particles"
      }
    ]
  },
  {
    "chapterId": "app-jargon",
    "headingZh": "區域與人",
    "headingEn": "Areas and people",
    "type": "pictorial",
    "compactTables": true,
    "draw": "areasPeople",
    "captionZh": "現場區域與職能的行話（區域位置只是示意）",
    "captionEn": "Fab areas and engineering roles in jargon (the layout is schematic)",
    "phone": "16 12 196 181;222 12 196 181;428 12 196 181;29 222 67 96 + 122 222 65 96 + 216 222 68 96 + 310 222 74 96;115 321 178 15;408 204.6 216 144.4",
    "phoneEn": "16 12 196 195;222 12 196 195;428 12 196 195;29 236 67 96 + 122 236 65 96 + 216 236 68 96 + 310 236 74 96;50 335 309 15;408 219 216 158.5",
    "labels": [
      {
        "key": "photo",
        "zh": "黃光",
        "en": "Photo"
      },
      {
        "key": "photoDef",
        "zh": "微影區，因照明是黃色而得名",
        "en": "The lithography area, named after its yellow lighting"
      },
      {
        "key": "furnace",
        "zh": "爐管",
        "en": "Diffusion"
      },
      {
        "key": "furnaceDef",
        "zh": "氧化、退火等批次式高溫機台的區域",
        "en": "The area of high-temperature batch tools for oxidation and annealing"
      },
      {
        "key": "wet",
        "zh": "Wet",
        "en": "Wets"
      },
      {
        "key": "wetDef",
        "zh": "濕式清洗與濕蝕刻區",
        "en": "The wet cleaning and wet etching area"
      },
      {
        "key": "pe",
        "zh": "PE",
        "en": "PE"
      },
      {
        "key": "ee",
        "zh": "EE",
        "en": "EE"
      },
      {
        "key": "pie",
        "zh": "PIE",
        "en": "PIE"
      },
      {
        "key": "ye",
        "zh": "YE",
        "en": "YE"
      },
      {
        "key": "roles",
        "zh": "製程、設備、製程整合、良率工程師",
        "en": "Process, equipment, process integration and yield engineers"
      },
      {
        "key": "handover",
        "zh": "交接",
        "en": "Handover"
      },
      {
        "key": "handoverDef",
        "zh": "換班時說明機台與晶圓的狀況",
        "en": "Passing on the status of tools and wafers at shift change"
      }
    ]
  }
];
