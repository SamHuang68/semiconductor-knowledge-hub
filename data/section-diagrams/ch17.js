// ch17 的段落示意圖規格：章節頁只載入本章這一檔（section-diagrams.js 的 loadSectionDiagrams）。
// 規則與查核方式見 data/section-diagrams.js 開頭；全部章節的彙總陣列也在該檔，供檢查腳本使用。
export const SECTION_DIAGRAMS = [
  {
    "chapterId": "ch17",
    "headingZh": "規格界限與管制界限",
    "headingEn": "Specification limits and control limits",
    "type": "pictorial",
    "draw": "limitsRoad",
    "phone": "none",
    "captionZh": "OOC 代表製程可能異常，OOS 代表產品已不合格",
    "captionEn": "OOC signals an abnormal process; OOS means the product is already out of spec.",
    "labels": [
      {
        "key": "edge",
        "zh": "路的邊緣",
        "en": "The edges of the road"
      },
      {
        "key": "lane",
        "zh": "車道線",
        "en": "Lane markings"
      },
      {
        "key": "ooc",
        "zh": "OOC",
        "en": "OOC"
      },
      {
        "key": "touch",
        "zh": "一壓線就該修正方向",
        "en": "As soon as you touch them, you should correct your steering"
      },
      {
        "key": "oos",
        "zh": "OOS",
        "en": "OOS"
      },
      {
        "key": "accident",
        "zh": "開出去就會出事",
        "en": "Going over them means an accident"
      },
      {
        "key": "spec",
        "zh": "規格界限",
        "en": "Specification limits"
      },
      {
        "key": "cl",
        "zh": "管制界限",
        "en": "Control limits"
      },
      {
        "key": "specDef",
        "zh": "產品要求的範圍",
        "en": "The range the product requires"
      },
      {
        "key": "clDef",
        "zh": "根據製程平常的表現計算出來的範圍",
        "en": "A range calculated from how the process normally behaves"
      },
      {
        "key": "narrower",
        "zh": "通常比規格界限窄",
        "en": "usually narrower than the specification limits"
      },
      {
        "key": "oocT",
        "zh": "OOC：超出管制界限",
        "en": "OOC: outside control limits",
        "from": "figure"
      },
      {
        "key": "unusual",
        "zh": "製程不像平常，可能有異常",
        "en": "Not behaving as usual; something may be wrong",
        "from": "figure"
      },
      {
        "key": "notBad",
        "zh": "產品不一定不合格，但須處理",
        "en": "product not necessarily bad, but act on it",
        "from": "figure"
      },
      {
        "key": "oosT",
        "zh": "OOS：超出規格界限",
        "en": "OOS: outside spec limits",
        "from": "figure"
      },
      {
        "key": "already",
        "zh": "產品本身已經不合格",
        "en": "the product itself is already out of spec"
      },
      {
        "key": "mrb",
        "zh": "要開 MRB 判定",
        "en": "needs an MRB disposition",
        "from": "figure"
      }
    ]
  },
  {
    "chapterId": "ch17",
    "headingZh": "實驗設計與分批實驗",
    "headingEn": "Design of experiments and split lots",
    "type": "pictorial",
    "draw": "splitLot",
    "phone": "15 11 135 19;88 35 47 16;14 75 111 77;v 139 33 314 137;v 488 45 134 133;18 212 292 60;312 237 292 36",
    "phoneEn": "16 11 79 19;72 35 81 31;14 75 112 77;v 234 33 168 16;139 67 314 117;v 488 45 130 161;18 241 292 74;312 266 292 50",
    "captionZh": "分批實驗把同一批晶圓分組，各組條件不同、其他步驟相同",
    "captionEn": "A split lot divides one lot into groups, each under a different condition.",
    "labels": [
      {
        "key": "splitName",
        "zh": "分批實驗（Split Lot）",
        "en": "The split lot"
      },
      {
        "key": "lot",
        "zh": "同一批晶圓",
        "en": "One lot"
      },
      {
        "key": "groups",
        "zh": "分成幾組",
        "en": "Divided into several groups"
      },
      {
        "key": "diff",
        "zh": "每組使用不同的條件",
        "en": "Each group uses a different condition"
      },
      {
        "key": "same",
        "zh": "其他步驟完全相同",
        "en": "Everything else stays the same"
      },
      {
        "key": "compare",
        "zh": "比較各組結果",
        "en": "Compare the groups",
        "from": "figure"
      },
      {
        "key": "fair",
        "zh": "比較起來最公平",
        "en": "The fairest comparison"
      },
      {
        "key": "why",
        "zh": "同一批晶圓的經歷幾乎一樣",
        "en": "The wafers in one lot have almost identical histories"
      },
      {
        "key": "doe",
        "zh": "實驗設計（DOE）",
        "en": "Design of experiments (DOE)"
      },
      {
        "key": "oneAtTime",
        "zh": "一次只改一個參數慢慢試",
        "en": "Changing one parameter at a time and slowly trying"
      },
      {
        "key": "several",
        "zh": "同時改變多個因子",
        "en": "Changes several factors at once"
      },
      {
        "key": "fewest",
        "zh": "用最少的實驗次數找出最佳組合",
        "en": "To find the best combination with as few experiments as possible"
      }
    ]
  },
  {
    "chapterId": "ch17",
    "headingZh": "自動控制：R2R 與 FDC",
    "headingEn": "Automatic control: R2R and FDC",
    "type": "pictorial",
    "draw": "r2rFdc",
    "phone": "none",
    "captionZh": "R2R 批間調整、FDC 即時監控；自動補償可能藏住問題",
    "captionEn": "R2R adjusts between runs and FDC watches each run; compensation can hide drift",
    "labels": [
      {
        "key": "r2r",
        "zh": "Run-to-Run",
        "en": "Run-to-run"
      },
      {
        "key": "between",
        "zh": "批與批之間",
        "en": "Between runs"
      },
      {
        "key": "basedOn",
        "zh": "根據前幾批的量測結果",
        "en": "Based on the measurements of the previous lots"
      },
      {
        "key": "tune",
        "zh": "自動微調下一批的 Recipe",
        "en": "Automatically fine-tunes the recipe of the next lot"
      },
      {
        "key": "exIf",
        "zh": "例如線寬偏大",
        "en": "For example, if the line width is running large"
      },
      {
        "key": "exThen",
        "zh": "就自動調整下一批的曝光能量",
        "en": "the exposure dose of the next lot is adjusted"
      },
      {
        "key": "shower",
        "zh": "就像洗澡時感覺水溫偏冷，就把熱水轉大一點",
        "en": "It is like turning up the hot water when the shower feels a little cold"
      },
      {
        "key": "fdc",
        "zh": "FDC",
        "en": "FDC"
      },
      {
        "key": "during",
        "zh": "製程進行中",
        "en": "During the run"
      },
      {
        "key": "sensorData",
        "zh": "即時監看機台感測器的數據",
        "en": "Watches the tool's sensor data in real time during processing"
      },
      {
        "key": "sensors",
        "zh": "例如壓力、溫度、功率、氣體流量",
        "en": "Such as pressure, temperature, power and gas flow"
      },
      {
        "key": "alarm",
        "zh": "一旦曲線不正常，就立刻發出警報",
        "en": "As soon as a trace looks abnormal, it raises an alarm"
      },
      {
        "key": "dashboard",
        "zh": "就像汽車儀表板上的警示燈",
        "en": "It is like the warning lights on a car's dashboard"
      },
      {
        "key": "apc",
        "zh": "兩者都屬於先進製程控制（APC）",
        "en": "Both are part of advanced process control (APC)"
      },
      {
        "key": "hide",
        "zh": "自動補償會把問題藏起來",
        "en": "Automatic compensation can hide problems"
      },
      {
        "key": "measurements",
        "zh": "量測結果",
        "en": "Measurements"
      },
      {
        "key": "nearTarget",
        "zh": "一直維持在目標附近",
        "en": "Keeps the measurements near the target"
      },
      {
        "key": "looksNormal",
        "zh": "看起來一切正常",
        "en": "and everything looks normal"
      },
      {
        "key": "burst",
        "zh": "補不回來時，問題才一次爆發",
        "en": "The problem surfaces all at once"
      },
      {
        "key": "adjustments",
        "zh": "調整量",
        "en": "Adjustments"
      },
      {
        "key": "doseA",
        "zh": "例如曝光能量",
        "en": "whether the exposure dose"
      },
      {
        "key": "doseB",
        "zh": "是不是被越調越多",
        "en": "keeps being pushed further and further"
      },
      {
        "key": "worse",
        "zh": "機台可能正在持續惡化",
        "en": "The tool may be steadily getting worse"
      },
      {
        "key": "runsOut",
        "zh": "調整量用盡",
        "en": "The adjustment range runs out"
      },
      {
        "key": "watch1",
        "zh": "除了看量測結果，也要監控",
        "en": "Besides the measurements, also watch the size of the"
      },
      {
        "key": "watch2",
        "zh": "「調整量」本身",
        "en": "adjustments themselves"
      },
      {
        "key": "padIf",
        "zh": "研磨墊磨損讓研磨變慢",
        "en": "If a worn pad makes polishing slower"
      },
      {
        "key": "padThen",
        "zh": "就自動延長研磨時間",
        "en": "the polishing time is extended"
      },
      {
        "key": "noMeasure",
        "zh": "甚至在量測之前就攔下問題",
        "en": "and can stop a problem even before the wafer is measured"
      }
    ]
  },
  {
    "chapterId": "ch17",
    "headingZh": "現場異常徵兆與跨站根因排查",
    "headingEn": "Fab Failure Signatures & Root-Cause Diagnostics",
    "foldTables": true,
    "foldSection": true,
    "type": "pictorial",
    "draw": "r2rPoison",
    "sourcedNumbers": true,
    "phone": "16.8 46.3 130.4 38.4;176.8 12.8 198.4 28.7;v 404.8 12.8 218.4 28.7;176.8 89.4 198.4 28.7;v 404.8 89.4 218.4 28.7;176.8 51.1 198.4 28.7;v 404.8 51.1 218.4 28.7;21.5 157 100 113 > 142 157 98.6 90.5;v 250 158 90 16;341 157 259 77;286.5 291.7 325 113.8",
    "phoneEn": "16.8 42.3 130.4 46.3;176.8 12.8 198.4 28.7;v 404.8 12.8 218.4 28.7;176.8 89.4 198.4 28.7;v 404.8 89.4 218.4 28.7;176.8 51.1 198.4 28.7;v 404.8 51.1 218.4 28.7;21.5 157 103.7 128 > 142 157 98.6 90.5;v 256 158 81 31;337 157 263 92;286.5 291.7 325 128",
    "captionZh": "常見控制失效與各自的永久對策；量測假值如何污染 R2R",
    "captionEn": "The classic control failures and the countermeasure for each; R2R poisoning",
    "sourceZh": "+15 nm 與 GOF 門檻 0.98 出自本段表格；4σ 只在數學式裡，不畫進圖。",
    "sourceEn": "The +15 nm spike and the 0.98 GOF threshold come from the table in this section. The 4σ limit appears only in a formula and is not drawn.",
    "labels": [
      {
        "key": "root",
        "zh": "常見控制失效",
        "en": "Classic control failures",
        "from": "figure"
      },
      {
        "key": "b0",
        "zh": "過度干預調機",
        "en": "Over-control tampering",
        "from": "figure"
      },
      {
        "key": "l0",
        "zh": "交由自動控制器微調",
        "en": "Delegate trim to automatic control",
        "from": "figure"
      },
      {
        "key": "b1",
        "zh": "量測假值污染回饋迴路",
        "en": "Bad metrology poisons feedback",
        "from": "figure"
      },
      {
        "key": "l1",
        "zh": "回饋迴路前端設防呆閘門",
        "en": "Gate the feedback loop's inputs",
        "from": "figure"
      },
      {
        "key": "b2",
        "zh": "保養後 FDC 基準漂移",
        "en": "Post-PM FDC baseline shift",
        "from": "figure"
      },
      {
        "key": "l2",
        "zh": "保養驗證後重設基準",
        "en": "Re-center baseline after PM",
        "from": "figure"
      },
      {
        "key": "dust",
        "zh": "對焦在灰塵上",
        "en": "Measures a particle or fails autofocus"
      },
      {
        "key": "spike",
        "zh": "CD 暴增",
        "en": "CD spike"
      },
      {
        "key": "v15",
        "zh": "+15",
        "en": "+15"
      },
      {
        "key": "nm",
        "zh": "nm",
        "en": "nm"
      },
      {
        "key": "unguarded",
        "zh": "未設防呆直接採信",
        "en": "An unguarded R2R controller"
      },
      {
        "key": "extreme",
        "zh": "極端的反向曝光劑量補償",
        "en": "An extreme dose/etch correction"
      },
      {
        "key": "nextLot",
        "zh": "下一批正常晶圓",
        "en": "The next production lot"
      },
      {
        "key": "gate",
        "zh": "三重防呆閘門",
        "en": "3-Stage R2R Input Gate"
      },
      {
        "key": "g1a",
        "zh": "剔除",
        "en": "Filter out"
      },
      {
        "key": "g1b",
        "zh": "之無效量測點",
        "en": "sites with"
      },
      {
        "key": "gof",
        "zh": "GOF",
        "en": "GOF"
      },
      {
        "key": "v098",
        "zh": "< 0.98",
        "en": "< 0.98"
      },
      {
        "key": "outliers",
        "zh": "離群值",
        "en": "Metrology outliers"
      },
      {
        "key": "clamp",
        "zh": "單批補償步幅硬上限",
        "en": "Clamp maximum per-lot actuator step size"
      }
    ]
  },
  {
    "chapterId": "ch17",
    "headingZh": "SPC 判異規則、Cpk 與 APC 四大支柱條例總覽",
    "headingEn": "SPC Rules, Cpk & APC 4-Pillar Clauses",
    "foldTables": true,
    "foldSection": true,
    "type": "pictorial",
    "draw": "cpkLadder",
    "sourcedNumbers": true,
    "phone": "20 20 140 162;181 20 291.3 219;477 20 144.5 219;16.8 261.4 294.4 212.4;328.8 261.4 294.4 212.4",
    "phoneEn": "20 20 140 177;181 20 291.3 233;477 20 144.5 233;16.8 275.7 294.4 232.4;328.8 275.7 294.4 232.4",
    "captionZh": "SPC 判異、Cpk 階梯與 APC 四大支柱三大條例對照",
    "captionEn": "SPC rules, the Cpk capability ladder and the four APC pillars side by side.",
    "sourceZh": "Cpk 與 ppm 數值出自本段表格；曲線越窄代表 Cpk 越高；圈裡把超出規格線的部分放大，只是示意。",
    "sourceEn": "The Cpk and ppm values come from the table in this section. A narrower curve means a higher Cpk. The circles enlarge the part beyond the specification lines and are schematic.",
    "labels": [
      {
        "key": "capT",
        "zh": "製程能力 Cp／Cpk",
        "en": "Process capability Cp vs. Cpk",
        "from": "figure"
      },
      {
        "key": "defK",
        "zh": "定義",
        "en": "Definition",
        "from": "figure"
      },
      {
        "key": "capDef",
        "zh": "Cp 看潛在、Cpk 計入偏移",
        "en": "Cp is potential; Cpk accounts for centering",
        "from": "figure"
      },
      {
        "key": "c100",
        "zh": "Cpk = 1.00",
        "en": "Cpk = 1.00"
      },
      {
        "key": "ppm100",
        "zh": "~2,700 ppm",
        "en": "~2,700 ppm"
      },
      {
        "key": "c133",
        "zh": "Cpk = 1.33",
        "en": "Cpk = 1.33"
      },
      {
        "key": "ppm133",
        "zh": "~63 ppm",
        "en": "~63 ppm"
      },
      {
        "key": "threshK",
        "zh": "門檻",
        "en": "Threshold",
        "from": "figure"
      },
      {
        "key": "base",
        "zh": "四標準差為量產最低門檻",
        "en": "Four sigma is the minimum production baseline",
        "from": "figure"
      },
      {
        "key": "c167",
        "zh": "Cpk ≥ 1.67–2.00",
        "en": "Cpk ≥ 1.67–2.00"
      },
      {
        "key": "ppm167",
        "zh": "< 0.6 ppm 至 ppb 級",
        "en": "< 0.6 ppm to ppb level"
      },
      {
        "key": "fallout",
        "zh": "不良率",
        "en": "Fallout"
      },
      {
        "key": "reqK",
        "zh": "要求",
        "en": "Mandate",
        "from": "figure"
      },
      {
        "key": "mandate",
        "zh": "車用與多晶粒堆疊要求更高 Cpk",
        "en": "Automotive, multi-die stacks require higher Cpk",
        "from": "figure"
      },
      {
        "key": "spcT",
        "zh": "SPC 判異規則",
        "en": "SPC out-of-control rules",
        "from": "figure"
      },
      {
        "key": "limK",
        "zh": "界限",
        "en": "Limits",
        "from": "figure"
      },
      {
        "key": "limV",
        "zh": "管制界限不是規格界限",
        "en": "Control limits are not spec limits",
        "from": "figure"
      },
      {
        "key": "purK",
        "zh": "目的",
        "en": "Purpose",
        "from": "figure"
      },
      {
        "key": "purV",
        "zh": "超規前先抓非隨機偏移",
        "en": "Catch non-random drift before out-of-spec",
        "from": "figure"
      },
      {
        "key": "intK",
        "zh": "攔截",
        "en": "Interlock",
        "from": "figure"
      },
      {
        "key": "intV",
        "zh": "觸發即自動扣留批與腔體",
        "en": "Any rule hit auto-holds lot and chamber",
        "from": "figure"
      },
      {
        "key": "apcT",
        "zh": "APC 四大支柱",
        "en": "Four pillars of APC",
        "from": "figure"
      },
      {
        "key": "r2rK",
        "zh": "批次間控制",
        "en": "Run-to-run",
        "from": "figure"
      },
      {
        "key": "r2rV",
        "zh": "逐批自動微調配方",
        "en": "Trims recipes lot by lot",
        "from": "figure"
      },
      {
        "key": "fdcK",
        "zh": "FDC",
        "en": "FDC",
        "from": "figure"
      },
      {
        "key": "fdcV",
        "zh": "加工中即抓電弧等異常",
        "en": "Catches plasma arcing mid-wafer",
        "from": "figure"
      },
      {
        "key": "vmK",
        "zh": "VM",
        "en": "VM",
        "from": "figure"
      },
      {
        "key": "vmV",
        "zh": "以感測數據預測每片晶圓",
        "en": "Predicts every wafer from FDC traces",
        "from": "figure"
      },
      {
        "key": "pdmK",
        "zh": "PdM",
        "en": "PdM",
        "from": "figure"
      },
      {
        "key": "pdmV",
        "zh": "預測性維護",
        "en": "Predictive maintenance",
        "from": "figure"
      }
    ]
  },
  {
    "chapterId": "ch17",
    "headingZh": "定量物理定律與 3D 製程視窗",
    "headingEn": "Quantitative Governing Laws & 3D Process Windows",
    "foldTables": true,
    "type": "branch",
    "foldSection": true,
    "captionZh": "三大控制定律各自帶來的製程穩定效果",
    "captionEn": "What each of the three control laws does for fab stability.",
    "root": {
      "zh": "SPC／APC 控制定律",
      "en": "SPC and APC control laws"
    },
    "branches": [
      {
        "art": "shewhartChart",
        "leafArt": "limitsApart",
        "zh": "休哈特管制界限與 Cpk",
        "en": "Shewhart limits and Cpk",
        "leafZh": "區分管制線與規格線",
        "leafEn": "Separates control limits from spec limits"
      },
      {
        "art": "ewmaLoop",
        "leafArt": "wearTrim",
        "zh": "EWMA 批次間回饋控制",
        "en": "EWMA run-to-run feedback",
        "leafZh": "隨耗材磨耗\u200b逐批微調配方",
        "leafEn": "Trims recipes lot by lot as pads, liners age"
      },
      {
        "art": "sensorFusion",
        "leafArt": "arcStop",
        "zh": "多變量 FDC 與 VM",
        "en": "Multivariate FDC and VM",
        "leafZh": "毫秒攔截微弧並預測每片晶圓",
        "leafEn": "Catches micro-arcing; predicts every wafer"
      }
    ]
  },
  {
    "chapterId": "ch17",
    "headingZh": "製程能力：Cpk",
    "headingEn": "Process capability: Cpk",
    "type": "pictorial",
    "draw": "cpkParking",
    "sourcedNumbers": true,
    "sourceZh": "1.33 出自本段正文；停車格與車寬只是比喻，三格下方的 Cpk 長條只比較高低，不代表數值。",
    "sourceEn": "1.33 comes from this section. The parking space and the car are an analogy; the Cpk bars under the three spaces only compare high and low.",
    "phone": "16 12 177 44;15.5 68 329 130;363 16 216 57;364.8 93 258.4 86.3",
    "phoneEn": "16 12 296 44;15.5 68 329 130;363 16 201 100;364.8 137.2 258.4 130.5",
    "captionZh": "用停車理解 Cpk：車越窄、停得越置中，Cpk 越高",
    "captionEn": "Cpk as parking: a narrower, better-centered car means a higher Cpk",
    "labels": [
      {
        "key": "specSpace",
        "zh": "規格是停車格",
        "en": "The specifications are the parking space"
      },
      {
        "key": "carWidth",
        "zh": "製程的變化範圍是車子的寬度",
        "en": "The spread of the process is the width of the car"
      },
      {
        "key": "cpk",
        "zh": "Cpk",
        "en": "Cpk"
      },
      {
        "key": "narrow",
        "zh": "車子越窄、停得越置中",
        "en": "The narrower the car and the more centered it is"
      },
      {
        "key": "far",
        "zh": "離兩邊的線越遠",
        "en": "the farther it is from the lines on both sides"
      },
      {
        "key": "higher",
        "zh": "Cpk 就越高",
        "en": "and the higher the Cpk"
      },
      {
        "key": "shift",
        "zh": "就算製程稍微偏移，也不容易超出規格",
        "en": "Even if the process shifts a little, it is unlikely to go out of spec"
      },
      {
        "key": "value",
        "zh": "1.33",
        "en": "1.33"
      },
      {
        "key": "req",
        "zh": "業界常見的要求是 Cpk 至少 1.33",
        "en": "A common industry requirement is a Cpk of at least 1.33"
      },
      {
        "key": "stricter",
        "zh": "車用等要求更高的產品",
        "en": "Products with stricter requirements"
      },
      {
        "key": "auto",
        "zh": "標準會更嚴格",
        "en": "such as automotive chips, have even higher standards"
      }
    ]
  },
  {
    "chapterId": "ch17",
    "headingZh": "每一次都會有一點不同",
    "headingEn": "Every run is a little different",
    "type": "pictorial",
    "draw": "driftWhy",
    "phone": "none",
    "captionZh": "零件磨損、化學品老化、溫度變化讓製程偏移；越早發現越好",
    "captionEn": "Wear, aging and temperature make a process drift; catch it early",
    "labels": [
      {
        "key": "same",
        "zh": "同一台機台、同一個 Recipe",
        "en": "The same tool with the same recipe"
      },
      {
        "key": "wear",
        "zh": "機台零件會磨損",
        "en": "Tool parts wear"
      },
      {
        "key": "age",
        "zh": "化學品會老化",
        "en": "Chemicals age"
      },
      {
        "key": "temp",
        "zh": "環境溫度會變化",
        "en": "The room temperature changes"
      },
      {
        "key": "drift",
        "zh": "讓製程慢慢偏移",
        "en": "Makes a process slowly drift"
      },
      {
        "key": "stable",
        "zh": "讓變化保持在小而穩定的範圍內",
        "en": "Keep variation small and stable"
      },
      {
        "key": "earlier",
        "zh": "越早發現，受影響的晶圓就越少",
        "en": "The earlier it is caught, the fewer wafers are affected"
      },
      {
        "key": "serious",
        "zh": "偏移變嚴重",
        "en": "It becomes serious"
      }
    ]
  }
];
