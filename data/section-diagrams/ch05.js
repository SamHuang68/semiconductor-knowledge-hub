// ch05 的段落示意圖規格：章節頁只載入本章這一檔（section-diagrams.js 的 loadSectionDiagrams）。
// 規則與查核方式見 data/section-diagrams.js 開頭；全部章節的彙總陣列也在該檔，供檢查腳本使用。
export const SECTION_DIAGRAMS = [
  {
    "chapterId": "ch05",
    "headingZh": "熱氧化：讓矽自己長出氧化層",
    "headingEn": "Thermal oxidation: letting silicon grow its own oxide",
    "type": "pictorial",
    "draw": "thermalOxidation",
    "phone": "16 4 216 282;268 12 160 249 + 456 12 160 249;300 266 284 22",
    "phoneEn": "16 4 216 298;268 12 160 263 + 456 12 160 263;300 282 284 38",
    "captionZh": "乾式與濕式熱氧化對照；虛線是原本的矽表面",
    "captionEn": "Dry vs. wet thermal oxidation; the dashed line is the original silicon surface",
    "labels": [
      {
        "key": "gasIn",
        "zh": "通入氧氣或水蒸氣",
        "en": "Oxygen or steam flows in"
      },
      {
        "key": "furnace",
        "zh": "爐管",
        "en": "Furnace"
      },
      {
        "key": "batchTool",
        "zh": "批次式機台",
        "en": "Batch tools"
      },
      {
        "key": "hundred",
        "zh": "一次可以處理上百片晶圓",
        "en": "Can process more than a hundred wafers at once"
      },
      {
        "key": "dry",
        "zh": "乾式氧化",
        "en": "Dry oxidation"
      },
      {
        "key": "useO2",
        "zh": "使用氧氣",
        "en": "Uses oxygen"
      },
      {
        "key": "slow",
        "zh": "生長慢",
        "en": "Grows slowly"
      },
      {
        "key": "quality",
        "zh": "品質非常好",
        "en": "The quality is excellent"
      },
      {
        "key": "wet",
        "zh": "濕式氧化",
        "en": "Wet oxidation"
      },
      {
        "key": "useSteam",
        "zh": "使用水蒸氣",
        "en": "Uses steam"
      },
      {
        "key": "fast",
        "zh": "生長快",
        "en": "Grows fast"
      },
      {
        "key": "thicker",
        "zh": "適合需要較厚氧化層的地方",
        "en": "Suits places that need a thicker oxide"
      },
      {
        "key": "silicon",
        "zh": "矽",
        "en": "Silicon"
      },
      {
        "key": "sio2",
        "zh": "二氧化矽",
        "en": "Silicon dioxide"
      },
      {
        "key": "consumed",
        "zh": "「吃掉」一部分矽",
        "en": "\"Consuming\" part of the silicon"
      },
      {
        "key": "oxideLayer",
        "zh": "氧化層",
        "en": "the oxide"
      },
      {
        "key": "interface",
        "zh": "和矽之間的介面品質特別好",
        "en": "The interface between the oxide and the silicon is especially good"
      }
    ]
  },
  {
    "chapterId": "ch05",
    "headingZh": "PVD：把原子「撞」下來",
    "headingEn": "PVD: knocking atoms loose",
    "type": "pictorial",
    "draw": "pvdChamber",
    "phone": "178 10 320 284;10 98 160 50 + 500 68 124 24;500 156 124 24 + 10 210 160 46",
    "phoneEn": "178 10 320 284;10 98 160 66 + 500 68 124 40;500 156 124 40 + 10 210 160 50",
    "captionZh": "濺鍍時原子從靶材飛到晶圓、堆積成膜的過程",
    "captionEn": "How sputtering knocks atoms off a target to build a film on the wafer",
    "labels": [
      {
        "key": "ion",
        "zh": "帶電氬離子",
        "en": "Charged argon ions",
        "from": "figure"
      },
      {
        "key": "ionNote",
        "zh": "在真空腔體中撞擊靶材",
        "en": "Strike the target in a vacuum chamber",
        "from": "figure"
      },
      {
        "key": "knock",
        "zh": "靶材原子被撞出",
        "en": "Atoms knocked off the target",
        "from": "figure"
      },
      {
        "key": "fly",
        "zh": "飛到晶圓上",
        "en": "Atoms fly onto the wafer",
        "from": "figure"
      },
      {
        "key": "build",
        "zh": "堆積成薄膜",
        "en": "Build up a film",
        "from": "figure"
      },
      {
        "key": "buildNote",
        "zh": "主要是鋁、鈦等金屬",
        "en": "Mainly metals such as aluminum, titanium",
        "from": "figure"
      }
    ]
  },
  {
    "chapterId": "ch05",
    "headingZh": "ALD：一次只鋪一層原子",
    "headingEn": "ALD: one layer of atoms at a time",
    "type": "cycle",
    "phone": "246 10 148 117 + 0 1000 16 78 + 474 106 148 103;60 1000 16 34 + 215 149 210 34 + 90 1000 16 34;18 106 148 117 + 30 1000 16 78 + 246 202 148 117",
    "phoneEn": "246 10 148 130 + 0 1000 16 78 + 474 106 148 102;60 1000 16 34 + 215 155 210 34 + 90 1000 16 34;18 106 148 130 + 30 1000 16 78 + 246 202 148 116",
    "captionZh": "ALD 輪流通入兩種氣體、每輪約長一層原子",
    "captionEn": "The ALD cycle: two gases in turn, about one atomic layer each cycle",
    "steps": [
      {
        "art": "aldFirstGas",
        "zh": "通入第一種氣體",
        "en": "First gas flows in",
        "noteZh": "鋪滿一層後自動停止",
        "noteEn": "Covers one layer, then stops by itself",
        "icon": "gas"
      },
      {
        "art": "aldPurgeFirst",
        "zh": "抽乾淨",
        "en": "Purge the chamber",
        "icon": "exhaust"
      },
      {
        "art": "aldSecondGas",
        "zh": "通入第二種氣體",
        "en": "Second gas flows in",
        "noteZh": "與表面那層反應",
        "noteEn": "Reacts with that layer",
        "icon": "gas"
      },
      {
        "art": "aldPurgeSecond",
        "zh": "再抽乾淨",
        "en": "Purge again",
        "noteZh": "清掉多餘氣體與副產物",
        "noteEn": "Clears leftover gas and by-products",
        "icon": "exhaust"
      }
    ],
    "centerZh": "每一輪約長一層原子",
    "centerEn": "About one atomic layer per cycle"
  },
  {
    "chapterId": "ch05",
    "headingZh": "薄膜要看哪些指標",
    "headingEn": "What to measure in a thin film",
    "type": "pictorial",
    "draw": "filmMetrics",
    "phone": "23 43 308 150;355 12 259 96;355 112 262 79;229 215 182 34;29 257 288 136;343 257 242 136",
    "phoneEn": "23 43 308 150;355 12 259 96;355 112 262 79;229 215 182 34;29 257 288 136;343 257 242 152",
    "captionZh": "薄膜的五個指標，以及填窄溝時兩種長法的結果",
    "captionEn": "Five film metrics, and two ways a narrow trench can fill",
    "labels": [
      {
        "key": "thickness",
        "zh": "膜厚",
        "en": "Thickness"
      },
      {
        "key": "uniformity",
        "zh": "均勻度",
        "en": "Uniformity"
      },
      {
        "key": "stepCoverage",
        "zh": "階梯覆蓋",
        "en": "Step coverage"
      },
      {
        "key": "stress",
        "zh": "應力",
        "en": "Stress"
      },
      {
        "key": "particles",
        "zh": "微粒",
        "en": "Particles"
      },
      {
        "key": "fillTitle",
        "zh": "要把窄溝填滿時",
        "en": "When filling a narrow trench"
      },
      {
        "key": "notAlwaysGood",
        "zh": "覆蓋均勻不一定是好事",
        "en": "Even coverage is not always good"
      },
      {
        "key": "sidewalls",
        "zh": "側壁同時長厚",
        "en": "The sidewalls thicken at the same rate"
      },
      {
        "key": "closeFirst",
        "zh": "開口可能先被封住",
        "en": "The opening may close first"
      },
      {
        "key": "void",
        "zh": "裡面就留下空洞",
        "en": "leave a void inside"
      },
      {
        "key": "voidShort",
        "zh": "空洞",
        "en": "Void"
      },
      {
        "key": "bottomUp",
        "zh": "從底部往上長",
        "en": "Grow from the bottom up"
      },
      {
        "key": "want",
        "zh": "填溝時反而希望從底部往上長",
        "en": "For gap fill, you actually want the film to grow from the bottom up"
      }
    ]
  },
  {
    "chapterId": "ch05",
    "headingZh": "現場異常徵兆與跨站根因排查",
    "headingEn": "Fab Failure Signatures & Root-Cause Diagnostics",
    "foldTables": true,
    "foldSection": true,
    "captionZh": "薄膜三大核心異常與對應的永久防呆對策",
    "captionEn": "Three core thin-film failures and the countermeasure for each",
    "type": "pictorial",
    "draw": "filmFailures",
    "phone": "29 999 282 34;0 1043 340 224;0 1275 340 224;0 1507 340 224",
    "labels": [
      {
        "key": "root",
        "zh": "薄膜三大核心異常",
        "en": "Three core thin-film failures",
        "from": "figure"
      },
      {
        "key": "b1",
        "zh": "孔口懸垂夾斷空洞",
        "en": "Overhang pinch-off keyhole void",
        "from": "figure"
      },
      {
        "key": "l1",
        "zh": "降溫、沉積蝕刻循環或 ALD",
        "en": "Lower temperature, dep-etch-dep, or ALD",
        "from": "figure"
      },
      {
        "key": "b2",
        "zh": "深孔底部 ALD 變薄",
        "en": "ALD thinning at deep-hole bottoms",
        "from": "figure"
      },
      {
        "key": "l2",
        "zh": "駐留模式 ALD 並監控壓力",
        "en": "Soak-mode ALD with pressure-pulse monitoring",
        "from": "figure"
      },
      {
        "key": "b3",
        "zh": "電鍍銅底部空洞",
        "en": "Electroplated copper bottom voids",
        "from": "figure"
      },
      {
        "key": "l3",
        "zh": "釕／鈷襯墊並即時補液",
        "en": "Ru/Co liners and real-time additive dosing",
        "from": "figure"
      },
      {
        "key": "overhang",
        "zh": "懸垂（Overhang）",
        "en": "Overhang"
      },
      {
        "key": "keyhole",
        "zh": "鑰匙孔",
        "en": "Keyhole"
      },
      {
        "key": "thin",
        "zh": "孔底呈現未飽和變薄",
        "en": "Starves the hole bottom"
      },
      {
        "key": "seedBreak",
        "zh": "銅晶種層（Cu Seed）在細孔側壁斷裂不連續",
        "en": "Discontinuous PVD Cu seed coverage on lower sidewalls"
      },
      {
        "key": "bottomVoid",
        "zh": "底部空洞",
        "en": "Bottom voids"
      }
    ]
  },
  {
    "chapterId": "ch05",
    "headingZh": "六大薄膜沉積與電鍍超填條例總覽",
    "headingEn": "Thin-Film & ECD Superfill Clauses",
    "foldTables": true,
    "foldSection": true,
    "type": "pictorial",
    "draw": "filmClauses",
    "phone": "28 20 260 97;325 44 277 72;28 145 156 155 + 228 145 146 155;428 168 151 132;28 330 293 191;v 347 352 250 170",
    "phoneEn": "28 20 238 102;325 44 250 76;28 150 152 183 + 228 150 134 183;428 175 145 159;28 366 293 189;v 347 390 259 166",
    "captionZh": "六大長膜方法分三組，以及電鍍超填的三個階段",
    "captionEn": "The six film-growth methods in three groups, and three stages of ECD superfill",
    "labels": [
      {
        "key": "c1",
        "zh": "從矽晶長出",
        "en": "Grown from the Si crystal",
        "from": "figure"
      },
      {
        "key": "k1a",
        "zh": "熱氧化",
        "en": "Thermal oxide",
        "from": "figure"
      },
      {
        "key": "d1a",
        "zh": "消耗矽基板自體生成",
        "en": "Grows by consuming the Si substrate",
        "from": "figure"
      },
      {
        "key": "n1a",
        "zh": "I/O 閘極與溝槽內襯氧化層",
        "en": "I/O gate oxides and STI liner oxide",
        "from": "figure"
      },
      {
        "key": "k1b",
        "zh": "磊晶",
        "en": "Epitaxy",
        "from": "figure"
      },
      {
        "key": "d1b",
        "zh": "延續單晶晶格，可選擇性生長",
        "en": "Extends the crystal lattice, can be selective",
        "from": "figure"
      },
      {
        "key": "n1b",
        "zh": "源汲極應變磊晶與超晶格",
        "en": "Strained S/D epi and Si/SiGe superlattices",
        "from": "figure"
      },
      {
        "key": "c2",
        "zh": "氣相沉積",
        "en": "Vapor-phase deposition",
        "from": "figure"
      },
      {
        "key": "k2a",
        "zh": "CVD 家族",
        "en": "CVD family",
        "from": "figure"
      },
      {
        "key": "d2a",
        "zh": "低壓保形、電漿低溫、流動填孔",
        "en": "LPCVD conformal, PECVD low-temp, FCVD gap-fill",
        "from": "figure"
      },
      {
        "key": "n2a",
        "zh": "ONO 堆疊與溝槽填充",
        "en": "ONO stacks and STI gap-fill",
        "from": "figure"
      },
      {
        "key": "k2b",
        "zh": "ALD",
        "en": "ALD",
        "from": "figure"
      },
      {
        "key": "d2b",
        "zh": "自限性循環，原子級保形覆蓋",
        "en": "Self-limiting cycles, atomic-level conformality",
        "from": "figure"
      },
      {
        "key": "n2b",
        "zh": "高介電閘極、GAA 與電容",
        "en": "High-k gates, GAA and capacitors",
        "from": "figure"
      },
      {
        "key": "k2c",
        "zh": "PVD",
        "en": "PVD",
        "from": "figure"
      },
      {
        "key": "d2c",
        "zh": "視線傳播，iPVD 改善深孔覆蓋",
        "en": "Line of sight; iPVD improves deep-via coverage",
        "from": "figure"
      },
      {
        "key": "n2c",
        "zh": "阻擋層、銅晶種層與鋁墊",
        "en": "Barriers, Cu seed layers and Al pads",
        "from": "figure"
      },
      {
        "key": "c3",
        "zh": "液相電鍍",
        "en": "Liquid-phase plating",
        "from": "figure"
      },
      {
        "key": "k3a",
        "zh": "電鍍超填",
        "en": "ECD superfill",
        "from": "figure"
      },
      {
        "key": "d3a",
        "zh": "添加劑驅動由孔底往上填銅",
        "en": "Additives drive bottom-up Cu fill",
        "from": "figure"
      },
      {
        "key": "n3a",
        "zh": "銅導線、穿矽孔與重佈線層",
        "en": "Cu wires, TSV fill and RDL routing",
        "from": "figure"
      },
      {
        "key": "seed",
        "zh": "銅晶種層（Cu Seed）",
        "en": "Cu seed layers"
      },
      {
        "key": "bottomUp",
        "zh": "由孔底往上",
        "en": "Bottom-up"
      },
      {
        "key": "voidFree",
        "zh": "無空洞超填",
        "en": "Void-free superfilling"
      },
      {
        "key": "diel",
        "zh": "介電層",
        "en": "Dielectrics"
      },
      {
        "key": "supp",
        "zh": "抑制劑（Suppressor，PEG 阻擋孔口）",
        "en": "Suppressor (PEG at trench mouth)"
      },
      {
        "key": "acc",
        "zh": "加速劑（Accelerator，SPS 富集於孔底）",
        "en": "Accelerator (SPS concentrating at bottom curvature)"
      },
      {
        "key": "lev",
        "zh": "整平劑",
        "en": "Leveler"
      }
    ]
  },
  {
    "chapterId": "ch05",
    "headingZh": "定量物理定律與 3D 製程視窗",
    "headingEn": "Quantitative Governing Laws & 3D Process Windows",
    "foldTables": true,
    "foldSection": true,
    "type": "pictorial",
    "draw": "filmLaws",
    "sourcedNumbers": true,
    "sourceZh": "數值出自本段表格；氧化層剖面依消耗 0.44 的比例畫，虛線是原本的矽表面。曲線、深孔與溝槽的形狀只是示意，深孔沒有按深寬比畫。",
    "sourceEn": "Values come from the table in this section. The oxide cross-section follows the 0.44 consumption ratio, and the dashed line is the original silicon surface. The curve, hole and trench shapes are schematic, and the hole is not drawn to its aspect ratio.",
    "captionZh": "三大薄膜與電鍍定律的關鍵數字與製程控制",
    "captionEn": "Key numbers of three thin-film and plating laws and what each governs",
    "labels": [
      {
        "key": "root",
        "zh": "薄膜與電鍍動力學定律",
        "en": "Thin-film & ECD kinetic laws",
        "from": "figure"
      },
      {
        "key": "b1",
        "zh": "線性－拋物線氧化模型",
        "en": "Deal-Grove linear-parabolic law",
        "from": "figure"
      },
      {
        "key": "l1",
        "zh": "預測氧化層厚度與矽消耗",
        "en": "Predicts oxide thickness and Si consumed",
        "from": "figure"
      },
      {
        "key": "b2",
        "zh": "ALD 深孔飽和時間",
        "en": "ALD deep-hole saturation time",
        "from": "figure"
      },
      {
        "key": "l2",
        "zh": "決定深孔 ALD 最低脈衝時間",
        "en": "Sets minimum ALD pulse time in deep holes",
        "from": "figure"
      },
      {
        "key": "b3",
        "zh": "法拉第與曲率加速超填",
        "en": "Faraday & curvature-enhanced fill",
        "from": "figure"
      },
      {
        "key": "l3",
        "zh": "孔底長得比孔口快、無空洞",
        "en": "Bottom outgrows the mouth: void-free fill",
        "from": "figure"
      },
      {
        "key": "t1",
        "zh": "1",
        "en": "1.0"
      },
      {
        "key": "nm",
        "zh": "nm",
        "en": "nm"
      },
      {
        "key": "t044",
        "zh": "0.44",
        "en": "0.44"
      },
      {
        "key": "consumed",
        "zh": "消耗",
        "en": "consumed"
      },
      {
        "key": "si",
        "zh": "單晶矽",
        "en": "Substrate Si"
      },
      {
        "key": "ox",
        "zh": "氧化層",
        "en": "Oxide"
      },
      {
        "key": "thk",
        "zh": "氧化層厚度",
        "en": "Oxide thickness"
      },
      {
        "key": "time",
        "zh": "時間",
        "en": "Time"
      },
      {
        "key": "rate",
        "zh": "界面反應速率常數",
        "en": "Reaction rate"
      },
      {
        "key": "diff",
        "zh": "擴散係數",
        "en": "Diffusion-limited"
      },
      {
        "key": "v50",
        "zh": "50:1",
        "en": "50:1"
      },
      {
        "key": "ar",
        "zh": "深寬比",
        "en": "Aspect ratio"
      },
      {
        "key": "pulse",
        "zh": "最低脈衝時間",
        "en": "Minimum precursor pulse times"
      },
      {
        "key": "v510",
        "zh": "5–10 倍",
        "en": "5–10×"
      },
      {
        "key": "growth",
        "zh": "底部生長速度",
        "en": "Bottom Cu growth"
      },
      {
        "key": "mouth",
        "zh": "孔口",
        "en": "Mouth"
      }
    ]
  },
  {
    "chapterId": "ch05",
    "headingZh": "為什麼需要薄膜",
    "headingEn": "Why thin films are needed",
    "type": "pictorial",
    "draw": "filmStack",
    "phone": "14 14 332 250;366 10 260 158;366 172 258 108",
    "phoneEn": "14 14 332 250;366 10 260 158;366 172 258 124",
    "captionZh": "晶片由一層層薄膜疊成，各層從幾個原子到幾微米厚（非特定製程）",
    "captionEn": "A generic film stack: layers from a few atoms to a few micrometers thick",
    "labels": [
      {
        "key": "metal",
        "zh": "金屬",
        "en": "Metals"
      },
      {
        "key": "nitride",
        "zh": "氮化矽",
        "en": "Silicon nitride"
      },
      {
        "key": "etchStop",
        "zh": "蝕刻停止層",
        "en": "Etch stop layers"
      },
      {
        "key": "oxide",
        "zh": "氧化矽",
        "en": "Silicon oxide"
      },
      {
        "key": "poly",
        "zh": "多晶矽",
        "en": "Polysilicon"
      },
      {
        "key": "hardMask",
        "zh": "硬遮罩",
        "en": "Hard masks"
      },
      {
        "key": "helpPrecise",
        "zh": "幫助後續步驟做得更準",
        "en": "Help later steps come out more precisely"
      },
      {
        "key": "insulate",
        "zh": "絕緣",
        "en": "Insulation"
      },
      {
        "key": "insulateDoes",
        "zh": "把導線和元件隔開",
        "en": "Separate wires and devices"
      },
      {
        "key": "conduct",
        "zh": "導電",
        "en": "Conduction"
      },
      {
        "key": "conductDoes",
        "zh": "用來傳遞訊號",
        "en": "Carry signals"
      },
      {
        "key": "support",
        "zh": "輔助製程",
        "en": "Process support"
      },
      {
        "key": "supportDoes",
        "zh": "例如硬遮罩、蝕刻停止層",
        "en": "For example, hard masks and etch stop layers"
      }
    ]
  },
  {
    "chapterId": "ch05",
    "headingZh": "CVD：用氣體「長」出薄膜",
    "headingEn": "CVD: growing films from gases",
    "type": "pictorial",
    "draw": "cvdTypes",
    "captionZh": "LPCVD 與 PECVD：反應能量從哪裡來",
    "captionEn": "LPCVD and PECVD: where the reaction energy comes from",
    "labels": [
      {
        "key": "gasesIn",
        "zh": "把幾種氣體通進腔體",
        "en": "Several gases flow into a chamber"
      },
      {
        "key": "solidFilm",
        "zh": "留下固態的薄膜",
        "en": "Leaving behind a solid film"
      },
      {
        "key": "exhaust",
        "zh": "廢氣則被抽走",
        "en": "The gaseous by-products are pumped away"
      },
      {
        "key": "lpcvd",
        "zh": "LPCVD",
        "en": "LPCVD"
      },
      {
        "key": "lpName",
        "zh": "低壓 CVD",
        "en": "low-pressure CVD"
      },
      {
        "key": "lpEnergy",
        "zh": "靠高溫提供能量",
        "en": "Uses high temperature for energy"
      },
      {
        "key": "lpGood",
        "zh": "薄膜均勻、品質好",
        "en": "The films are uniform and high quality"
      },
      {
        "key": "lpHot",
        "zh": "但溫度高",
        "en": "But the temperature is high"
      },
      {
        "key": "pecvd",
        "zh": "PECVD",
        "en": "PECVD"
      },
      {
        "key": "peName",
        "zh": "電漿輔助 CVD",
        "en": "plasma-enhanced CVD"
      },
      {
        "key": "peEnergy",
        "zh": "用電漿提供能量",
        "en": "Uses a plasma for energy"
      },
      {
        "key": "peLow",
        "zh": "可以在較低溫度下沉積",
        "en": "Deposition can happen at lower temperatures"
      },
      {
        "key": "plasma",
        "zh": "電漿",
        "en": "Plasma"
      },
      {
        "key": "fitMetal",
        "zh": "適合已經有金屬的晶圓",
        "en": "It suits wafers that already have metal on them"
      },
      {
        "key": "metalCant",
        "zh": "金屬承受不了高溫",
        "en": "The metal cannot survive high temperatures"
      }
    ]
  },
  {
    "chapterId": "ch05",
    "headingZh": "磊晶：長出延續晶格的單晶",
    "headingEn": "Epitaxy: growing a crystal that continues the lattice",
    "type": "pictorial",
    "draw": "epitaxy",
    "captionZh": "磊晶：新膜延續底下晶圓的原子排列",
    "captionEn": "Epitaxy: the new film continues the atomic arrangement of the wafer below",
    "labels": [
      {
        "key": "specialCvd",
        "zh": "磊晶是一種特殊的 CVD",
        "en": "Epitaxy is a special kind of CVD"
      },
      {
        "key": "newFilm",
        "zh": "新長出的薄膜",
        "en": "The new film"
      },
      {
        "key": "wafer",
        "zh": "底下晶圓",
        "en": "The wafer underneath"
      },
      {
        "key": "continues",
        "zh": "延續底下晶圓的原子排列",
        "en": "Continues the atomic arrangement of the wafer underneath"
      },
      {
        "key": "singleCrystal",
        "zh": "成為單晶",
        "en": "So the film is also a single crystal"
      },
      {
        "key": "advanced",
        "zh": "先進電晶體",
        "en": "Advanced transistors"
      },
      {
        "key": "stack",
        "zh": "交替堆疊的矽與矽鍺層",
        "en": "Alternating stacks of silicon and silicon germanium"
      },
      {
        "key": "si",
        "zh": "矽",
        "en": "Silicon"
      },
      {
        "key": "sige",
        "zh": "矽鍺",
        "en": "Silicon germanium"
      }
    ]
  },
  {
    "chapterId": "ch05",
    "headingZh": "常見異常",
    "headingEn": "Common problems",
    "type": "pictorial",
    "draw": "filmDefects",
    "captionZh": "五種薄膜異常長什麼樣，以及各自的結果",
    "captionEn": "Five thin-film problems: what each looks like and what it causes",
    "labels": [
      {
        "key": "thick",
        "zh": "膜厚偏厚或偏薄",
        "en": "Film too thick or too thin"
      },
      {
        "key": "thickResult",
        "zh": "影響電性與後續蝕刻",
        "en": "Affects electrical behavior and later etching"
      },
      {
        "key": "uniform",
        "zh": "均勻度差",
        "en": "Poor uniformity"
      },
      {
        "key": "uniformResult",
        "zh": "晶圓不同位置的晶粒表現不同",
        "en": "Dies behave differently across the wafer"
      },
      {
        "key": "particles",
        "zh": "微粒",
        "en": "Particles"
      },
      {
        "key": "particlesResult",
        "zh": "缺陷、良率下降",
        "en": "Defects, lower yield"
      },
      {
        "key": "peel",
        "zh": "薄膜剝落或龜裂",
        "en": "Film peeling or cracking"
      },
      {
        "key": "peelResult",
        "zh": "結構損壞",
        "en": "Structural damage"
      },
      {
        "key": "voids",
        "zh": "空洞",
        "en": "Voids"
      },
      {
        "key": "voidsResult",
        "zh": "斷路或可靠度問題",
        "en": "Open circuits or reliability problems"
      }
    ]
  }
];
