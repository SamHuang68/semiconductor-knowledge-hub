// ch07 的段落示意圖規格：章節頁只載入本章這一檔（section-diagrams.js 的 loadSectionDiagrams）。
// 規則與查核方式見 data/section-diagrams.js 開頭；全部章節的彙總陣列也在該檔，供檢查腳本使用。
export const SECTION_DIAGRAMS = [
  {
    "chapterId": "ch07",
    "headingZh": "兩個最重要的參數",
    "headingEn": "The two most important parameters",
    "type": "pictorial",
    "draw": "doseEnergy",
    "phone": "234 8 340 50;60 128 164 72 + 8 8 160 50;225 70 343 243;238 322 334 36",
    "phoneEn": "234 8 340 50;60 128 164 86 + 8 8 160 50;225 70 343 243;238 322 334 52",
    "captionZh": "劑量決定濃度，能量決定深度",
    "captionEn": "Dose sets the concentration; energy sets the depth.",
    "labels": [
      {
        "key": "energy",
        "zh": "能量",
        "en": "Energy"
      },
      {
        "key": "energyDef",
        "zh": "離子的速度有多快",
        "en": "How fast the ions travel"
      },
      {
        "key": "energySets",
        "zh": "決定打得多深",
        "en": "It sets how deep they go"
      },
      {
        "key": "dose",
        "zh": "劑量",
        "en": "Dose"
      },
      {
        "key": "doseDef",
        "zh": "每單位面積打進多少個原子",
        "en": "How many atoms are implanted per unit area"
      },
      {
        "key": "doseSets",
        "zh": "決定摻雜的濃度",
        "en": "It sets the doping concentration"
      },
      {
        "key": "deeperNotMore",
        "zh": "能量越高是打得越深，不是打進越多原子",
        "en": "Higher energy means the ions go deeper, not that more atoms go in"
      },
      {
        "key": "countByDose",
        "zh": "原子的數量由劑量決定",
        "en": "The number of atoms is set by the dose"
      }
    ]
  },
  {
    "chapterId": "ch07",
    "headingZh": "退火：修復與活化",
    "headingEn": "Annealing: repair and activation",
    "captionZh": "佈植撞亂晶格，退火修復並活化雜質",
    "captionEn": "Implant damage is repaired by annealing, which also activates the impurities.",
    "type": "pictorial",
    "draw": "annealRepair",
    "phone": "50 10 226 230;v 306 99 28 28 + 270 144 100 18;v 366 66 224 174;150 255 340 18;30 303 168 102;v 232 303 176 117;v 438 303 176 131",
    "phoneEn": "50 10 226 230;v 306 99 28 28 + 278 144 84 34;v 366 66 224 174;150 255 340 18;30 303 168 102;v 232 303 176 117;v 438 303 176 131",
    "labels": [
      {
        "key": "ions",
        "zh": "離子高速撞進矽",
        "en": "Ions slam into the silicon",
        "from": "figure"
      },
      {
        "key": "knock",
        "zh": "矽原子被撞亂",
        "en": "Silicon atoms knocked out of place",
        "from": "figure"
      },
      {
        "key": "notYet",
        "zh": "雜質尚未就定位",
        "en": "Impurities not yet in position",
        "from": "figure"
      },
      {
        "key": "heat",
        "zh": "退火：加熱晶圓",
        "en": "Anneal: heat the wafer",
        "from": "figure"
      },
      {
        "key": "repair",
        "zh": "晶格修復、雜質就定位",
        "en": "Lattice repairs; impurities settle",
        "from": "figure"
      },
      {
        "key": "active",
        "zh": "開始導電，稱為活化",
        "en": "They start conducting: activation",
        "from": "figure"
      },
      {
        "key": "order",
        "zh": "常見的退火方式從長到短",
        "en": "Common annealing methods, from long to short"
      },
      {
        "key": "furnace",
        "zh": "爐管退火",
        "en": "Furnace anneal"
      },
      {
        "key": "fTime",
        "zh": "數十分鐘以上",
        "en": "Tens of minutes or more"
      },
      {
        "key": "rta",
        "zh": "快速熱退火（RTA）",
        "en": "Rapid thermal anneal (RTA)"
      },
      {
        "key": "lamp",
        "zh": "用強光",
        "en": "Strong lamps"
      },
      {
        "key": "rTime",
        "zh": "幾秒內",
        "en": "Within seconds"
      },
      {
        "key": "ms",
        "zh": "毫秒級退火",
        "en": "Millisecond anneal"
      },
      {
        "key": "msSrc",
        "zh": "雷射或閃光燈",
        "en": "A laser or flash lamp"
      },
      {
        "key": "msTime",
        "zh": "極短的時間",
        "en": "An extremely short time"
      },
      {
        "key": "surface",
        "zh": "只加熱晶圓表面",
        "en": "Heats only the wafer surface"
      }
    ]
  },
  {
    "chapterId": "ch07",
    "headingZh": "熱預算：加熱是有額度的",
    "headingEn": "Thermal budget: heat comes with a limit",
    "type": "pictorial",
    "draw": "thermalBudget",
    "phone": "150 8 340 20;16 44 158 140 > 241 44 158 140;v 466 44 158 155;12 218 292 176;v 324 286 302 108",
    "phoneEn": "150 8 340 36;16 60 158 155 > 241 60 158 155;v 466 60 158 185;12 264 292 192;v 324 332 302 109",
    "captionZh": "每次高溫都讓雜質再擴散，最終影響電性",
    "captionEn": "Every high-temperature step adds diffusion, leading to leakage and Vt shift.",
    "labels": [
      {
        "key": "everyHot",
        "zh": "每一次高溫步驟",
        "en": "Every high-temperature step"
      },
      {
        "key": "diffuse",
        "zh": "都會讓之前佈植的雜質再擴散一點",
        "en": "makes the previously implanted impurities diffuse a bit more"
      },
      {
        "key": "source",
        "zh": "源極",
        "en": "Source"
      },
      {
        "key": "drain",
        "zh": "汲極",
        "en": "Drain"
      },
      {
        "key": "adds",
        "zh": "擴散會累積",
        "en": "Diffusion adds up"
      },
      {
        "key": "distort",
        "zh": "前面做好的摻雜區域變形",
        "en": "Distorts the doped regions built earlier"
      },
      {
        "key": "tooDeep",
        "zh": "源極和汲極的摻雜擴散得太深、太寬",
        "en": "The source and drain doping spreads too deep and too wide"
      },
      {
        "key": "leak",
        "zh": "漏電變大、Vt 偏移",
        "en": "Leakage goes up and Vt shifts"
      },
      {
        "key": "order",
        "zh": "製程順序",
        "en": "The order of the process steps"
      },
      {
        "key": "early",
        "zh": "需要高溫的步驟盡量安排在前面",
        "en": "Steps that need high temperatures are placed as early as possible"
      },
      {
        "key": "cooler",
        "zh": "越後面的步驟溫度越低",
        "en": "Later steps run cooler and cooler"
      },
      {
        "key": "metal",
        "zh": "有了金屬導線",
        "en": "Once metal wiring is on the wafer"
      },
      {
        "key": "drop",
        "zh": "溫度就必須大幅降低",
        "en": "Temperatures must drop sharply"
      }
    ]
  },
  {
    "chapterId": "ch07",
    "headingZh": "定量物理定律與 3D 製程視窗",
    "headingEn": "Quantitative Governing Laws & 3D Process Windows",
    "foldSection": true,
    "type": "pictorial",
    "draw": "annealLaws",
    "phone": "14 10 248 139;v 276 10 344 139;v 148 164.9 344 253",
    "phoneEn": "14 10 248 154;v 276 10 344 154;v 148 179.9 344 253",
    "sourcedNumbers": true,
    "sourceZh": "時間、溫度與深度出自本段表格；時間軸是對數刻度，各層厚度沒有按比例畫，四種退火的圖示只是示意。四種退火的名稱沿用原本的流程圖。",
    "sourceEn": "Times, temperatures and depth come from the table in this section. The time axis is logarithmic; layer thicknesses are not to scale, and the four anneal pictures are schematic. The four anneal names are kept from the original flow diagram.",
    "captionZh": "退火時間越來越短，背面雷射只加熱頂層",
    "captionEn": "Anneals moved to ever shorter times; a backside laser heats only the top",
    "labels": [
      {
        "key": "f0",
        "zh": "爐管退火",
        "en": "Furnace anneal",
        "from": "figure"
      },
      {
        "key": "f1",
        "zh": "尖峰快速熱退火",
        "en": "Spike RTA",
        "from": "figure"
      },
      {
        "key": "f2",
        "zh": "毫秒閃光退火",
        "en": "Millisecond flash anneal (FLA)",
        "from": "figure"
      },
      {
        "key": "f3",
        "zh": "奈秒雷射退火",
        "en": "Nanosecond laser anneal",
        "from": "figure"
      },
      {
        "key": "laser",
        "zh": "奈秒雷射",
        "en": "Nanosecond laser",
        "from": "figure"
      },
      {
        "key": "top",
        "zh": "僅表層數百奈米升至 1300°C",
        "en": "Top few hundred nm: 1300°C",
        "from": "figure"
      },
      {
        "key": "bspdn",
        "zh": "晶圓背面供電（BSPDN）",
        "en": "Backside Power Delivery (BSPDN)"
      },
      {
        "key": "deep",
        "zh": "5 µm 以下維持 < 400°C",
        "en": "Layers >5 µm deep stay below 400°C"
      },
      {
        "key": "cu",
        "zh": "正面銅導線與 Low-k",
        "en": "Frontside BEOL Cu/ULK"
      },
      {
        "key": "ten",
        "zh": "10",
        "en": "10"
      },
      {
        "key": "one",
        "zh": "1",
        "en": "1"
      },
      {
        "key": "sec",
        "zh": "s",
        "en": "s"
      },
      {
        "key": "e3",
        "zh": "3",
        "en": "3"
      },
      {
        "key": "em3",
        "zh": "-3",
        "en": "-3"
      },
      {
        "key": "em8",
        "zh": "-8",
        "en": "-8"
      }
    ]
  },
  {
    "chapterId": "ch07",
    "headingZh": "離子佈植與毫秒／奈秒退火條例總覽",
    "headingEn": "Ion Implant & Ultra-Fast Anneal Clauses",
    "foldTables": true,
    "type": "pictorial",
    "draw": "implantClauses",
    "foldSection": true,
    "captionZh": "佈植與退火兩類製程的方法與代表應用。",
    "captionEn": "Implant and anneal processes: the methods in each and their key uses.",
    "labels": [
      {
        "key": "implant",
        "zh": "離子佈植",
        "en": "Ion implantation",
        "from": "figure"
      },
      {
        "key": "p1",
        "zh": "中電流、大電流與高能佈植",
        "en": "Medium-current, high-current & MeV implant",
        "from": "figure"
      },
      {
        "key": "sde",
        "zh": "源汲極延伸",
        "en": "S/D extensions",
        "from": "figure"
      },
      {
        "key": "vt",
        "zh": "Vt 微調",
        "en": "Vt tuning",
        "from": "figure"
      },
      {
        "key": "well",
        "zh": "逆行井",
        "en": "Retrograde wells",
        "from": "figure"
      },
      {
        "key": "p2",
        "zh": "低溫佈植與電漿共形摻雜",
        "en": "Cryo-implant & plasma doping (PLAD)",
        "from": "figure"
      },
      {
        "key": "n2",
        "zh": "鰭片側壁與頂部均勻摻雜",
        "en": "Uniform doping of fin sidewalls and tops",
        "from": "figure"
      },
      {
        "key": "anneal",
        "zh": "退火熱處理",
        "en": "Thermal annealing",
        "from": "figure"
      },
      {
        "key": "p3",
        "zh": "爐管與尖峰快速熱退火",
        "en": "Furnace & spike RTA",
        "from": "figure"
      },
      {
        "key": "n3",
        "zh": "修復晶格、活化源汲極",
        "en": "Heals the lattice, activates S/D",
        "from": "figure"
      },
      {
        "key": "p4",
        "zh": "毫秒閃光與奈秒雷射退火",
        "en": "Millisecond flash & nanosecond laser anneal",
        "from": "figure"
      },
      {
        "key": "n4",
        "zh": "零擴散活化、背面局部退火",
        "en": "Zero-diffusion activation, backside anneal",
        "from": "figure"
      }
    ]
  },
  {
    "chapterId": "ch07",
    "headingZh": "現場異常徵兆與跨站根因排查",
    "headingEn": "Fab Failure Signatures & Root-Cause Diagnostics",
    "foldTables": true,
    "foldSection": true,
    "captionZh": "佈植與退火三大異常與對應的永久防呆對策",
    "captionEn": "Three implant and anneal failures and their permanent countermeasures",
    "type": "pictorial",
    "draw": "implantFailures",
    "labels": [
      {
        "key": "root",
        "zh": "佈植退火三大異常",
        "en": "Three implant & anneal failures",
        "from": "figure"
      },
      {
        "key": "b1",
        "zh": "通道效應長尾穿通",
        "en": "Channeling tail punch-through",
        "from": "figure"
      },
      {
        "key": "l1",
        "zh": "傾角旋轉防呆或預非晶化",
        "en": "Tilt/twist interlocks or Ge PAI",
        "from": "figure"
      },
      {
        "key": "b2",
        "zh": "瞬態增強擴散與硼叢集",
        "en": "TED and boron clustering",
        "from": "figure"
      },
      {
        "key": "l2",
        "zh": "碳共佈植並以尖峰加雷射退火",
        "en": "Carbon co-implant plus spike RTA and LSA",
        "from": "figure"
      },
      {
        "key": "b3",
        "zh": "光阻爆裂與雷射退火條紋",
        "en": "Resist popping & LSA stripes",
        "from": "figure"
      },
      {
        "key": "l3",
        "zh": "分步冷卻、兩段灰化、吸收層",
        "en": "ESC He cooling, two-step strip, absorber cap",
        "from": "figure"
      },
      {
        "key": "conc",
        "zh": "濃度",
        "en": "Concentration"
      },
      {
        "key": "depth",
        "zh": "深度",
        "en": "Depth"
      },
      {
        "key": "gauss",
        "zh": "高斯分佈",
        "en": "Gaussian"
      },
      {
        "key": "tail",
        "zh": "長尾（Channeling Tail）",
        "en": "Deep concentration tail"
      },
      {
        "key": "after",
        "zh": "退火後",
        "en": "Post-anneal"
      },
      {
        "key": "bics",
        "zh": "不導電叢集（BICs）",
        "en": "Boron-Interstitial Clusters (BICs)"
      },
      {
        "key": "ted",
        "zh": "瞬態增強擴散（TED）",
        "en": "Transient Enhanced Diffusion (TED)"
      },
      {
        "key": "crust",
        "zh": "光阻表層碳化結殼",
        "en": "Resist surface crust"
      },
      {
        "key": "pop",
        "zh": "微爆裂",
        "en": "Blisters burst"
      },
      {
        "key": "stripe",
        "zh": "條紋",
        "en": "Stripes"
      }
    ]
  },
  {
    "chapterId": "ch07",
    "headingZh": "為什麼要佈植",
    "headingEn": "Why implant",
    "type": "pictorial",
    "draw": "diffuseVsImplant",
    "captionZh": "早期的高溫擴散與現代的離子佈植",
    "captionEn": "Early high-temperature diffusion versus modern ion implantation",
    "labels": [
      {
        "key": "early",
        "zh": "早期的做法",
        "en": "The early method"
      },
      {
        "key": "gas",
        "zh": "高溫的雜質氣體",
        "en": "A hot gas containing the impurity"
      },
      {
        "key": "slow",
        "zh": "慢慢擴散進矽裡",
        "en": "Slowly diffuse into the silicon"
      },
      {
        "key": "hard",
        "zh": "很難精準控制",
        "en": "Hard to control precisely"
      },
      {
        "key": "modern",
        "zh": "現代製程改用離子佈植",
        "en": "Modern processes use ion implantation instead"
      },
      {
        "key": "shot",
        "zh": "直接「射」進矽裡",
        "en": "Shot directly into the silicon"
      },
      {
        "key": "place",
        "zh": "指定的位置和深度",
        "en": "The chosen place and depth"
      },
      {
        "key": "si",
        "zh": "矽",
        "en": "Silicon"
      }
    ]
  }
];
