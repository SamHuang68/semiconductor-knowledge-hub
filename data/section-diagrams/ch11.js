// ch11 的段落示意圖規格：章節頁只載入本章這一檔（section-diagrams.js 的 loadSectionDiagrams）。
// 規則與查核方式見 data/section-diagrams.js 開頭；全部章節的彙總陣列也在該檔，供檢查腳本使用。
export const SECTION_DIAGRAMS = [
  {
    "chapterId": "ch11",
    "headingZh": "第二段：MOL，把電晶體接出來",
    "headingEn": "Stage 2: MOL, connecting the transistors",
    "phone": "16.5 12 295 171;v 328.5 12 295 171;19 187 86 16",
    "phoneEn": "16.5 12 295 199;v 328.5 12 295 199;19 214 186 17",
    "captionZh": "MOL 接觸窗的製作順序",
    "captionEn": "The order of steps that build the MOL contacts.",
    "type": "pictorial",
    "draw": "molSteps",
    "labels": [
      {
        "key": "s0",
        "zh": "鋪上絕緣層",
        "en": "Deposit an insulating layer",
        "from": "figure"
      },
      {
        "key": "n0",
        "zh": "覆蓋在電晶體上方",
        "en": "Over the transistors",
        "from": "figure"
      },
      {
        "key": "s1",
        "zh": "挖出接觸窗",
        "en": "Open contacts",
        "from": "figure"
      },
      {
        "key": "n1",
        "zh": "對準源極、汲極和閘極",
        "en": "Aligned to the source, drain and gate",
        "from": "figure"
      },
      {
        "key": "s2",
        "zh": "填入鎢",
        "en": "Fill with tungsten",
        "from": "figure"
      },
      {
        "key": "s3",
        "zh": "CMP 磨平",
        "en": "Polish flat with CMP",
        "from": "figure"
      },
      {
        "key": "n3",
        "zh": "形成連到外面的插座",
        "en": "Sockets that connect to the outside",
        "from": "figure"
      },
      {
        "key": "socket",
        "zh": "插座",
        "en": "Sockets"
      },
      {
        "key": "insul",
        "zh": "絕緣層",
        "en": "Insulating layer"
      },
      {
        "key": "src",
        "zh": "源極",
        "en": "Source"
      },
      {
        "key": "drn",
        "zh": "汲極",
        "en": "Drain"
      },
      {
        "key": "gate",
        "zh": "閘極",
        "en": "Gate"
      },
      {
        "key": "w",
        "zh": "鎢",
        "en": "Tungsten"
      }
    ]
  },
  {
    "chapterId": "ch11",
    "headingZh": "第三段：BEOL，蓋出導線",
    "headingEn": "Stage 3: BEOL, building the wiring",
    "phone": "14 12 344 262;v 394.5 12 231 151.5;394.5 172.5 231 125",
    "captionZh": "BEOL 從銅導線到晶圓離開晶圓廠的順序",
    "captionEn": "The BEOL order, from copper wiring until the wafer leaves the fab for test.",
    "type": "pictorial",
    "draw": "beolSteps",
    "labels": [
      {
        "key": "s0",
        "zh": "逐層做出銅導線",
        "en": "Copper wiring, layer by layer",
        "from": "figure"
      },
      {
        "key": "n0",
        "zh": "大馬士革製程，最上面幾層最粗",
        "en": "Damascene process; top layers thickest",
        "from": "figure"
      },
      {
        "key": "s1",
        "zh": "鋪上保護層",
        "en": "Cover with a passivation layer",
        "from": "figure"
      },
      {
        "key": "s2",
        "zh": "只在焊墊位置開口",
        "en": "Openings only at the bond pads",
        "from": "figure"
      },
      {
        "key": "n2",
        "zh": "讓探針與封裝打線接觸晶片",
        "en": "So probes and package wires reach the chip",
        "from": "figure"
      },
      {
        "key": "s3",
        "zh": "晶圓離開晶圓廠",
        "en": "The wafer leaves the fab",
        "from": "figure"
      },
      {
        "key": "n3",
        "zh": "進入測試階段",
        "en": "Moves on to test",
        "from": "figure"
      },
      {
        "key": "pad",
        "zh": "焊墊（Pad）",
        "en": "Bond pads"
      },
      {
        "key": "probe",
        "zh": "測試探針",
        "en": "Test probes"
      },
      {
        "key": "bond",
        "zh": "封裝打線",
        "en": "Package wires"
      },
      {
        "key": "later",
        "zh": "之後",
        "en": "Later"
      }
    ]
  },
  {
    "chapterId": "ch11",
    "headingZh": "光罩層數",
    "headingEn": "Mask count",
    "type": "pictorial",
    "draw": "maskCount",
    "phone": "22 10 333.5 180;v 392 10 234 172;v 170 194 112 49;14 252 310 202;340 262 224 143",
    "phoneEn": "22 10 333.5 196;v 392 10 234 172;v 86 209 282 48;14 267 316 202;340 277 224 143",
    "captionZh": "晶圓重複進入微影區，與用每層光罩天數比較生產效率",
    "captionEn": "Re-entrant flow at lithography, and fab efficiency in days per mask layer",
    "labels": [
      {
        "key": "dep",
        "zh": "沉積",
        "en": "Deposit"
      },
      {
        "key": "litho",
        "zh": "微影",
        "en": "Lithography"
      },
      {
        "key": "etch",
        "zh": "蝕刻",
        "en": "Etch"
      },
      {
        "key": "clean",
        "zh": "清洗",
        "en": "Clean"
      },
      {
        "key": "meas",
        "zh": "量測",
        "en": "Measure"
      },
      {
        "key": "back",
        "zh": "要回到微影區數十次",
        "en": "Returns to the lithography area dozens of times"
      },
      {
        "key": "neck",
        "zh": "瓶頸機台",
        "en": "Bottleneck tools"
      },
      {
        "key": "re",
        "zh": "重複進入",
        "en": "Re-entrant"
      },
      {
        "key": "newW",
        "zh": "剛投片的晶圓",
        "en": "Newly started wafers"
      },
      {
        "key": "oldW",
        "zh": "快完成的晶圓",
        "en": "Nearly finished wafers"
      },
      {
        "key": "fight",
        "zh": "搶同一批機台",
        "en": "Compete for the same tools"
      },
      {
        "key": "pile",
        "zh": "大量堆積",
        "en": "Pile up"
      },
      {
        "key": "two",
        "zh": "兩個光罩層數不同的產品",
        "en": "Two products with different mask counts"
      },
      {
        "key": "t1",
        "zh": "只看總天數",
        "en": "Total days only",
        "from": "figure"
      },
      {
        "key": "i1a",
        "zh": "層數多，總天數自然較長",
        "en": "More layers, naturally more total days",
        "from": "figure"
      },
      {
        "key": "i1b",
        "zh": "誤以為層數多的效率較差",
        "en": "Wrongly makes more layers look less efficient",
        "from": "figure"
      },
      {
        "key": "t2",
        "zh": "每層光罩幾天",
        "en": "Days per mask layer",
        "from": "figure"
      },
      {
        "key": "i2a",
        "zh": "生產週期除以光罩層數",
        "en": "Cycle time divided by mask layers",
        "from": "figure"
      },
      {
        "key": "i2b",
        "zh": "層數不同也能公平比較",
        "en": "Fair across different mask counts",
        "from": "figure"
      },
      {
        "key": "i2c",
        "zh": "數字越小，效率越好",
        "en": "Lower is better",
        "from": "figure"
      }
    ]
  },
  {
    "chapterId": "ch11",
    "headingZh": "CMOS 跨層整合與背面供電條例總覽",
    "headingEn": "Cross-Tier CMOS & BSPDN Clauses",
    "foldSection": true,
    "phone": "none",
    "captionZh": "跨層整合中，越往後段熱預算越低",
    "captionEn": "Each later integration tier works under a lower thermal budget.",
    "type": "pictorial",
    "draw": "tierThermal",
    "sourcedNumbers": true,
    "sourceZh": "溫度出自本段表格；縱軸為線性，只有上限的兩段往下淡出。段名沿用原本的流程圖。",
    "sourceEn": "The temperatures come from the table in this section. The axis is linear; the two tiers with only an upper limit fade downward. Tier names are kept from the original flow.",
    "labels": [
      {
        "key": "s0",
        "zh": "前段 FEOL",
        "en": "Front-end-of-line (FEOL)",
        "from": "figure"
      },
      {
        "key": "s1",
        "zh": "中段 MOL",
        "en": "Middle-of-line (MOL)",
        "from": "figure"
      },
      {
        "key": "s2",
        "zh": "後段 BEOL",
        "en": "Back-end-of-line (BEOL)",
        "from": "figure"
      },
      {
        "key": "s3",
        "zh": "晶圓背面與封裝介面",
        "en": "Backside & packaging interface",
        "from": "figure"
      },
      {
        "key": "z0",
        "zh": "最高溫階段",
        "en": "Highest thermal regime"
      },
      {
        "key": "z1",
        "zh": "中溫預算",
        "en": "Moderate thermal budget"
      },
      {
        "key": "z2",
        "zh": "嚴格低溫限制",
        "en": "Strict low-temperature cap"
      },
      {
        "key": "z3",
        "zh": "超低溫製程",
        "en": "Ultra-low thermal budget"
      },
      {
        "key": "v0",
        "zh": "600–1050°C",
        "en": "600–1050°C"
      },
      {
        "key": "v1",
        "zh": "400–550°C",
        "en": "400–550°C"
      },
      {
        "key": "v2",
        "zh": "≤ 400°C",
        "en": "≤ 400°C"
      },
      {
        "key": "v3",
        "zh": "≤ 350–400°C",
        "en": "≤ 350–400°C"
      },
      {
        "key": "r0",
        "zh": "磊晶與活化退火",
        "en": "Epitaxy & spike RTA"
      },
      {
        "key": "r1",
        "zh": "避免高溫導致 NiPtSi 聚集惡化",
        "en": "Prevents NiPtSi agglomeration"
      },
      {
        "key": "r2",
        "zh": "防止銅擴散",
        "en": "To prevent Cu diffusion"
      },
      {
        "key": "deg",
        "zh": "°C",
        "en": "°C"
      }
    ]
  },
  {
    "chapterId": "ch11",
    "headingZh": "定量物理定律與 3D 製程視窗",
    "headingEn": "Quantitative Governing Laws & 3D Process Windows",
    "foldTables": true,
    "type": "branch",
    "foldSection": true,
    "captionZh": "三大跨層整合定律及其對整合順序的意義",
    "captionEn": "Three cross-tier integration laws and what each means for integration.",
    "root": {
      "zh": "跨層整合定量定律",
      "en": "Cross-tier integration laws"
    },
    "branches": [
      {
        "zh": "遞減熱預算定律",
        "en": "Decreasing thermal budget law",
        "leafZh": "改採 RMG 後閘極整合",
        "leafEn": "Requires RMG gate-last integration",
        "art": "budgetSteps",
        "leafArt": "dummyGateSwap"
      },
      {
        "zh": "中段接觸電阻傳輸線模型",
        "en": "MOL contact resistance TLM law",
        "leafZh": "奈秒雷射退火\u200b壓低接觸電阻率",
        "leafEn": "Nanosecond laser anneal lowers resistivity",
        "art": "contactCrowding",
        "leafArt": "laserContact"
      },
      {
        "zh": "閘延遲與背面供電壓降定律",
        "en": "RO delay and BSPDN IR-drop law",
        "leafZh": "確立背面供電為標準架構",
        "leafEn": "Establishes backside power as the standard",
        "art": "frontPowerPath",
        "leafArt": "backPowerPath"
      }
    ]
  },
  {
    "chapterId": "ch11",
    "headingZh": "現場異常徵兆與跨站根因排查",
    "headingEn": "Fab Failure Signatures & Root-Cause Diagnostics",
    "foldTables": true,
    "type": "branch",
    "foldSection": true,
    "tone": "risk",
    "captionZh": "跨層整合三大異常與對應的永久防呆對策",
    "captionEn": "Three classic integration failures and the countermeasure for each.",
    "root": {
      "zh": "跨層整合三大異常",
      "en": "Three classic integration failures",
      "icon": "risk"
    },
    "branches": [
      {
        "zh": "超溫矽化物團聚",
        "en": "Overheated silicide agglomeration",
        "leafZh": "熱預算金字塔並由 MES 攔截",
        "leafEn": "Thermal budget hierarchy interlocked in MES",
        "icon": "thermometer",
        "art": "silicideBalls",
        "leafArt": "thermalInterlock"
      },
      {
        "zh": "中段接觸孔空洞與短路",
        "en": "MOL contact void and SAC short",
        "leafZh": "低介電側壁加無氟鈷／鉬填孔",
        "leafEn": "Low-k spacers and F-free Co/Mo plugs",
        "icon": "step",
        "art": "sacVoidShort",
        "leafArt": "sacSeamless"
      },
      {
        "zh": "STI 凹陷與漏電駝峰",
        "en": "STI corner divot and leakage hump",
        "leafZh": "轉角圓滑化氧化並控氧化層損耗",
        "leafEn": "Corner-rounding oxidation, oxide-loss budget",
        "icon": "profile",
        "art": "stiDivotHump",
        "leafArt": "stiRoundCorner"
      }
    ]
  },
  {
    "chapterId": "ch11",
    "headingZh": "一個反覆出現的循環",
    "headingEn": "A loop that keeps repeating",
    "type": "pictorial",
    "draw": "processLoop",
    "phone": "136 3 70 20;14 29 312 383;347 33 238 346",
    "phoneEn": "122 3 97 20;14 29 312 398;347 33 230 390",
    "captionZh": "每層都走一次的循環，以及 FEOL、MOL、BEOL 的位置",
    "captionEn": "The loop every layer goes through, and where FEOL, MOL and BEOL sit",
    "labels": [
      {
        "key": "sameLoop",
        "zh": "同一個循環",
        "en": "The same loop"
      },
      {
        "key": "deposit",
        "zh": "鋪上材料",
        "en": "Deposit a material"
      },
      {
        "key": "litho",
        "zh": "微影定義圖形",
        "en": "Define a pattern with lithography"
      },
      {
        "key": "etchImplant",
        "zh": "蝕刻或佈植",
        "en": "Etch or implant"
      },
      {
        "key": "strip",
        "zh": "去光阻、清洗",
        "en": "Strip resist and clean"
      },
      {
        "key": "measure",
        "zh": "量測",
        "en": "Measure"
      },
      {
        "key": "maskLayer",
        "zh": "光罩層",
        "en": "Mask layer"
      },
      {
        "key": "oneMask",
        "zh": "每做一次微影，就要用到一片光罩",
        "en": "Each lithography step uses one mask"
      },
      {
        "key": "beol",
        "zh": "BEOL",
        "en": "BEOL"
      },
      {
        "key": "beolDoes",
        "zh": "負責做多層金屬導線",
        "en": "Builds the multilevel metal wiring"
      },
      {
        "key": "mol",
        "zh": "MOL",
        "en": "MOL"
      },
      {
        "key": "molDoes",
        "zh": "負責把電晶體接出來",
        "en": "Connects the transistors to the wiring above"
      },
      {
        "key": "feol",
        "zh": "FEOL",
        "en": "FEOL"
      },
      {
        "key": "feolDoes",
        "zh": "負責做出電晶體",
        "en": "Builds the transistors"
      },
      {
        "key": "contact",
        "zh": "接觸窗",
        "en": "Contact"
      },
      {
        "key": "metalLayer",
        "zh": "金屬層",
        "en": "Metal layer"
      },
      {
        "key": "varies",
        "zh": "三段的分界在不同工廠略有不同",
        "en": "Where the three stages divide varies slightly from fab to fab"
      },
      {
        "key": "insideFab",
        "zh": "都發生在晶圓廠內",
        "en": "All happen inside the fab"
      },
      {
        "key": "differ",
        "zh": "和封裝測試的「後段」不同",
        "en": "which is different from the \"back end\" of packaging and test"
      }
    ]
  }
];
