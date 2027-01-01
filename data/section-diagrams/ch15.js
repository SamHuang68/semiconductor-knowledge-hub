// ch15 的段落示意圖規格：章節頁只載入本章這一檔（section-diagrams.js 的 loadSectionDiagrams）。
// 規則與查核方式見 data/section-diagrams.js 開頭；全部章節的彙總陣列也在該檔，供檢查腳本使用。
export const SECTION_DIAGRAMS = [
  {
    "chapterId": "ch15",
    "headingZh": "工廠的眼睛",
    "headingEn": "The eyes of the fab",
    "type": "pictorial",
    "draw": "fabEyes",
    "phone": "18 14 109 124;v138.5 14 233 212;v373 22 252 230",
    "phoneEn": "18 14 109 139;v138.5 14 233 212;v373 22 252 245",
    "captionZh": "每個重要步驟後，量測數據決定晶圓能否往下走",
    "captionEn": "After each important step, tool data decides whether the wafer can move on.",
    "labels": [
      {
        "key": "done",
        "zh": "完成重要步驟",
        "en": "An important step is done",
        "from": "figure"
      },
      {
        "key": "check",
        "zh": "機台確認",
        "en": "Tools check the wafer",
        "from": "figure"
      },
      {
        "key": "thick",
        "zh": "厚度",
        "en": "Thickness"
      },
      {
        "key": "width",
        "zh": "線寬",
        "en": "Line width"
      },
      {
        "key": "defect",
        "zh": "有沒有缺陷",
        "en": "Any defects"
      },
      {
        "key": "data",
        "zh": "產生數據",
        "en": "Data is produced",
        "from": "figure"
      },
      {
        "key": "basis",
        "zh": "製程控制與良率分析的基礎",
        "en": "Basis of process control and yield analysis",
        "from": "figure"
      },
      {
        "key": "decide",
        "zh": "決定晶圓能否往下走",
        "en": "Decide whether the wafer moves on",
        "from": "figure"
      }
    ]
  },
  {
    "chapterId": "ch15",
    "headingZh": "抽樣：不是每片都量",
    "headingEn": "Sampling: not every wafer is measured",
    "type": "pictorial",
    "draw": "samplingLevels",
    "phone": "15 11 158 116 > 241 11 158 116;v467 11 158 116;14 140 300 22;14 170 334 116;388 140 232 116;14 309 334 100;388 309 232 158",
    "phoneEn": "15 11 158 116 > 241 11 158 116;v467 11 158 116;14 140 300 22;14 170 334 130;388 140 232 116;14 324 334 100;388 324 232 170",
    "captionZh": "只量部分批次、晶圓與位置（數量示意）；比例依風險與成本取捨",
    "captionEn": "Sampling some lots, wafers and sites (counts schematic) trades risk against cost",
    "labels": [
      {
        "key": "someLots",
        "zh": "部分批次",
        "en": "Some lots"
      },
      {
        "key": "someWafers",
        "zh": "每批中的部分晶圓",
        "en": "Some wafers in each lot"
      },
      {
        "key": "someSites",
        "zh": "每片晶圓上的部分位置",
        "en": "Some sites on each wafer"
      },
      {
        "key": "rates",
        "zh": "抽樣比例",
        "en": "Sampling rates"
      },
      {
        "key": "lower",
        "zh": "降低抽樣比例",
        "en": "Lower sampling rates"
      },
      {
        "key": "stable",
        "zh": "穩定的製程",
        "en": "Stable processes"
      },
      {
        "key": "higher",
        "zh": "提高抽樣比例",
        "en": "Higher sampling rates"
      },
      {
        "key": "newProducts",
        "zh": "新產品",
        "en": "New products"
      },
      {
        "key": "freshTools",
        "zh": "剛保養完的機台",
        "en": "tools fresh from maintenance"
      },
      {
        "key": "recentProblems",
        "zh": "最近出過問題的製程",
        "en": "processes that recently had problems"
      },
      {
        "key": "tradeOff",
        "zh": "抽樣是在風險和成本之間取捨",
        "en": "Sampling is a trade-off between risk and cost"
      },
      {
        "key": "lessName",
        "zh": "量得越少",
        "en": "Measuring less"
      },
      {
        "key": "lessFast",
        "zh": "產出越快",
        "en": "Speeds up output"
      },
      {
        "key": "lessRisk",
        "zh": "風險越高",
        "en": "Raises the risk"
      },
      {
        "key": "lessLate",
        "zh": "可能讓異常的晶圓一路流到後面才被發現",
        "en": "Lets abnormal wafers flow far down the line before anyone notices"
      },
      {
        "key": "lessLots",
        "zh": "影響的批數也更多",
        "en": "More lots are affected"
      },
      {
        "key": "moreName",
        "zh": "量得越多",
        "en": "Measuring more"
      },
      {
        "key": "moreEarly",
        "zh": "越能及早發現問題",
        "en": "Catches problems earlier"
      },
      {
        "key": "moreCost",
        "zh": "量測要花時間和機台產能",
        "en": "Metrology takes time and tool capacity"
      },
      {
        "key": "moreSlow",
        "zh": "量太多會拖慢整座工廠",
        "en": "Measuring too much slows down the whole fab"
      }
    ]
  },
  {
    "chapterId": "ch15",
    "headingZh": "在線量測與 3D 封裝無損檢測條例總覽",
    "headingEn": "In-Line Metrology & 3D NDT Inspection Clauses",
    "foldTables": true,
    "type": "pictorial",
    "draw": "fabPackageEyes",
    "foldSection": true,
    "captionZh": "從晶圓廠在線量測、檢測延伸到先進封裝無損檢測",
    "captionEn": "Fab metrology and inspection, extended to non-destructive package inspection.",
    "labels": [
      {
        "key": "fabT",
        "zh": "晶圓廠在線量測與檢測",
        "en": "Fab in-line metrology & inspection",
        "from": "figure"
      },
      {
        "key": "pkgT",
        "zh": "先進封裝無損檢測",
        "en": "Advanced packaging NDT",
        "from": "figure"
      },
      {
        "key": "cd",
        "zh": "臨界尺寸與結構幾何量測",
        "en": "CD & profile metrology",
        "from": "figure"
      },
      {
        "key": "cdD",
        "zh": "CD-SEM 與光學散射儀",
        "en": "CD-SEM and OCD scatterometry",
        "from": "figure"
      },
      {
        "key": "film",
        "zh": "薄膜厚度、成分與疊對量測",
        "en": "Film, composition & overlay metrology",
        "from": "figure"
      },
      {
        "key": "filmD",
        "zh": "橢偏儀、XRF 與疊對靶標",
        "en": "Ellipsometry, XRF and overlay targets",
        "from": "figure"
      },
      {
        "key": "defect",
        "zh": "光學明暗場與電子束缺陷檢測",
        "en": "Optical bright/dark-field & e-beam inspection",
        "from": "figure"
      },
      {
        "key": "defectD",
        "zh": "電壓對比抓底部接觸孔開路",
        "en": "Voltage contrast finds buried contact opens",
        "from": "figure"
      },
      {
        "key": "sound",
        "zh": "超音波掃描與 X 光斷層掃描",
        "en": "Acoustic microscopy & X-ray CT",
        "from": "figure"
      },
      {
        "key": "soundD",
        "zh": "抓鍵合空洞、裂紋與脫層",
        "en": "Flags bonding voids, cracks, delamination",
        "from": "figure"
      },
      {
        "key": "ir",
        "zh": "紅外線對準與翹曲光學量測",
        "en": "IR alignment & warpage metrology",
        "from": "figure"
      },
      {
        "key": "irD",
        "zh": "穿透矽對準、迴焊動態翹曲",
        "en": "Through-silicon alignment, reflow warpage",
        "from": "figure"
      }
    ]
  },
  {
    "chapterId": "ch15",
    "headingZh": "定量物理定律與 3D 製程視窗",
    "headingEn": "Quantitative Governing Laws & 3D Process Windows",
    "foldTables": true,
    "foldSection": true,
    "type": "pictorial",
    "draw": "metrologyLaws",
    "phone": "14 10 160 22;14 77 160 62;189 53 198 110 > 405 55 112 106;v 545 71 80 90;14 250 160 80;189 188 140 97 + 189 291 140 97;348 188 278 182;14 432 160 66;194 412 160 110 + 456 412 160 110",
    "phoneEn": "14 10 160 22;14 61 160 85;189 53 198 110 > 405 55 112 106;v 545 71 80 90;14 233 160 103;189 188 140 97 + 189 291 140 97;348 188 278 198;14 426 160 80;194 412 160 110 + 456 412 160 110",
    "sourcedNumbers": true,
    "captionZh": "量測與無損檢測三大定律與工程意義，加上超音波照出鍵合空洞",
    "captionEn": "Three metrology and NDT laws and their impact, plus how C-SAM finds bond voids",
    "sourceZh": "反射率 99.99% 出自本段表格；三條定律的名稱與結論沿用原本的分支圖。散射光與聲波箭頭的粗細、氣泡大小只是示意。",
    "sourceEn": "The 99.99% reflection comes from the table in this section. The names and conclusions of the three laws are kept from the original branch diagram. Beam and arrow widths and the void size are schematic.",
    "labels": [
      {
        "key": "root",
        "zh": "量測與無損檢測定律",
        "en": "Metrology & NDT laws",
        "from": "figure"
      },
      {
        "key": "b0",
        "zh": "橢偏與 OCD 逆散射",
        "en": "Ellipsometry & OCD inverse law",
        "from": "figure"
      },
      {
        "key": "l0",
        "zh": "線上形貌直接作為 APC 輸入",
        "en": "Inline geometry feeds APC run-to-run loops",
        "from": "figure"
      },
      {
        "key": "b1",
        "zh": "瑞利散射與聲阻抗反射",
        "en": "Rayleigh & acoustic reflection law",
        "from": "figure"
      },
      {
        "key": "l1",
        "zh": "暗場抓微粒，超音波照鍵合空洞",
        "en": "Dark-field finds particles; C-SAM finds voids",
        "from": "figure"
      },
      {
        "key": "b2",
        "zh": "量測重複性與公差比",
        "en": "Gauge R&R P/T ratio law",
        "from": "figure"
      },
      {
        "key": "l2",
        "zh": "量測雜訊不吃掉製程視窗",
        "en": "Gauge noise must not eat the process window",
        "from": "figure"
      },
      {
        "key": "csam",
        "zh": "3D 混合鍵合超音波（C-SAM）無損空洞檢測",
        "en": "Non-destructive 3D hybrid bonding C-SAM acoustic inspection"
      },
      {
        "key": "bondVoid",
        "zh": "鍵合空洞",
        "en": "Bond void"
      },
      {
        "key": "window",
        "zh": "製程視窗",
        "en": "process window"
      },
      {
        "key": "noise",
        "zh": "機台自身雜訊",
        "en": "gauge noise"
      },
      {
        "key": "si",
        "zh": "矽",
        "en": "Silicon"
      },
      {
        "key": "void",
        "zh": "次微米空氣氣泡",
        "en": "Sub-micron air void"
      },
      {
        "key": "refl",
        "zh": "反射率",
        "en": "total reflection"
      },
      {
        "key": "v",
        "zh": "99.99",
        "en": "99.99"
      },
      {
        "key": "pct",
        "zh": "%",
        "en": "%"
      }
    ]
  },
  {
    "chapterId": "ch15",
    "headingZh": "現場異常徵兆與跨站根因排查",
    "headingEn": "Fab Failure Signatures & Root-Cause Diagnostics",
    "foldTables": true,
    "type": "branch",
    "foldSection": true,
    "tone": "risk",
    "captionZh": "量測機台三類自身異常與表中列出的對策",
    "captionEn": "Three metrology-tool failure modes and the listed countermeasures.",
    "root": {
      "zh": "量測機台自身異常",
      "en": "Metrology tool failure modes"
    },
    "branches": [
      {
        "art": "beamShrink",
        "leafArt": "beamOffset",
        "zh": "電子束光阻萎縮與充電",
        "en": "E-beam resist shrinkage & charging",
        "leafZh": "低著陸能量並扣除萎縮補償",
        "leafEn": "Low landing energy; subtract shrink offset"
      },
      {
        "art": "twinSpectra",
        "leafArt": "lockedFilm",
        "zh": "OCD 參數耦合失真",
        "en": "OCD parameter cross-correlation",
        "leafZh": "混合量測前饋鎖定底層膜厚",
        "leafEn": "Hybrid metrology: feed forward film thickness"
      },
      {
        "art": "nuisanceMap",
        "leafArt": "filteredMap",
        "zh": "暗場假警報與音波邊緣盲區",
        "en": "Nuisance flood & C-SAM edge shadow",
        "leafZh": "偏振濾波、自適應閾值並補紅外線",
        // 斷點取代空格：這三段一定各佔一行，字數也不超過上限
        "leafEn": "Polarized filters,\u200badaptive threshold,\u200bIR edge"
      }
    ]
  },
  {
    "chapterId": "ch15",
    "headingZh": "量測與檢測不一樣",
    "headingEn": "Metrology and inspection are not the same",
    "type": "pictorial",
    "draw": "metrologyVsInspection",
    "phone": "46 10 244 267;366 10 211 267;236 288 168 16",
    "phoneEn": "46 10 244 267;336 10 272 267;150 286 340 32",
    "captionZh": "量測得到一組數字，檢測得到標出缺陷位置的分佈圖",
    "captionEn": "Metrology gives a set of numbers; inspection gives a map of defect locations",
    "labels": [
      {
        "key": "metrology",
        "zh": "量測",
        "en": "Metrology"
      },
      {
        "key": "inspection",
        "zh": "檢測",
        "en": "Inspection"
      },
      {
        "key": "measures",
        "zh": "測量具體的數值",
        "en": "Measures specific values"
      },
      {
        "key": "searches",
        "zh": "在晶圓上尋找缺陷",
        "en": "Searches the wafer for defects"
      },
      {
        "key": "thickness",
        "zh": "膜厚",
        "en": "Film thickness"
      },
      {
        "key": "lineWidth",
        "zh": "線寬",
        "en": "Line width"
      },
      {
        "key": "particles",
        "zh": "微粒",
        "en": "Particles"
      },
      {
        "key": "scratches",
        "zh": "刮傷",
        "en": "Scratches"
      },
      {
        "key": "pattern",
        "zh": "圖形異常",
        "en": "Pattern problems"
      },
      {
        "key": "numbers",
        "zh": "量測的結果是一組數字",
        "en": "Metrology produces a set of numbers"
      },
      {
        "key": "map",
        "zh": "檢測的結果是一張標出缺陷位置的分佈圖",
        "en": "Inspection produces a map of defect locations"
      },
      {
        "key": "loosely",
        "zh": "現場常把兩者都籠統地叫",
        "en": "People on the floor often loosely call both"
      },
      {
        "key": "callBoth",
        "zh": "「量測」",
        "en": "\"metrology\" or \"measurement.\""
      }
    ]
  },
  {
    "chapterId": "ch15",
    "headingZh": "常見的量測",
    "headingEn": "Common measurements",
    "type": "pictorial",
    "draw": "fiveMeasurements",
    "phone": "14 10 118 214 + 137.5 10 118 214;261 10 118 214 + 384.5 10 118 214;508 10 118 214;14 243 334 160;390 296 232 56",
    "phoneEn": "14 10 118 272 + 137.5 10 118 272;261 10 118 272 + 384.5 10 118 272;508 10 118 272;14 300 334 160;390 353 232 72",
    "captionZh": "五種常見量測：量什麼、怎麼量、何時量，與切割道上的量測圖形",
    "captionEn": "Five common measurements: what, how, when, and the patterns in scribe lines",
    "labels": [
      {
        "key": "thickness",
        "zh": "膜厚",
        "en": "Film thickness"
      },
      {
        "key": "thickHow",
        "zh": "用光照射薄膜，分析反射光的變化",
        "en": "Shine light on the film and analyze the reflected light"
      },
      {
        "key": "thickWhen",
        "zh": "薄膜沉積、CMP 之後",
        "en": "After deposition and CMP"
      },
      {
        "key": "cd",
        "zh": "線寬（CD）",
        "en": "Line width (CD)"
      },
      {
        "key": "cdHow",
        "zh": "用電子顯微鏡從上方量測",
        "en": "Measure from above with an electron microscope"
      },
      {
        "key": "cdSem",
        "zh": "CD-SEM",
        "en": "CD-SEM"
      },
      {
        "key": "cdWhen",
        "zh": "微影、蝕刻之後",
        "en": "After lithography and etching"
      },
      {
        "key": "profile",
        "zh": "立體輪廓",
        "en": "Profile"
      },
      {
        "key": "ocdHow",
        "zh": "分析光的散射，搭配模型推算形狀",
        "en": "Analyze scattered light and fit it with a model"
      },
      {
        "key": "ocd",
        "zh": "OCD",
        "en": "OCD"
      },
      {
        "key": "ocdWhen",
        "zh": "先進結構的關鍵步驟",
        "en": "Key steps for advanced structures"
      },
      {
        "key": "overlay",
        "zh": "對準（Overlay）",
        "en": "Overlay"
      },
      {
        "key": "ovlHow",
        "zh": "量測上下兩層的對準記號",
        "en": "Measure the alignment marks of two layers"
      },
      {
        "key": "ovlWhen",
        "zh": "微影之後",
        "en": "After lithography"
      },
      {
        "key": "sheet",
        "zh": "片電阻",
        "en": "Sheet resistance"
      },
      {
        "key": "sheetHow",
        "zh": "用四根探針接觸表面量測",
        "en": "Touch the surface with four probes"
      },
      {
        "key": "sheetWhen",
        "zh": "佈植、退火、金屬沉積之後",
        "en": "After implantation, anneal and metal deposition"
      },
      {
        "key": "timing",
        "zh": "常見時機",
        "en": "Typical timing"
      },
      {
        "key": "notReal",
        "zh": "很多量測不是在真正的電路上進行",
        "en": "Many measurements are not taken on the real circuits"
      },
      {
        "key": "scribe",
        "zh": "切割道",
        "en": "Scribe lines"
      },
      {
        "key": "patterns",
        "zh": "量測圖形",
        "en": "Measurement patterns"
      },
      {
        "key": "circuits",
        "zh": "電路",
        "en": "Circuits"
      },
      {
        "key": "dies",
        "zh": "晶粒",
        "en": "Dies"
      },
      {
        "key": "stable",
        "zh": "量測結果也比較穩定",
        "en": "Gives more stable results"
      }
    ]
  },
  {
    "chapterId": "ch15",
    "headingZh": "破壞性分析",
    "headingEn": "Destructive analysis",
    "type": "pictorial",
    "draw": "crossSectionAnalysis",
    "phone": "16 12 184 164 1.35;v228 12 184 164 1.35;v440 12 184 164 1.35;20 188 261 26.5;212 217 288 27",
    "phoneEn": "16 12 184 164 1.35;v228 12 184 164 1.35;v440 12 184 164 1.35;20 188 150 38;v224 191 288 54",
    "captionZh": "切開晶圓，用電子顯微鏡看剖面；這種分析會破壞晶圓",
    "captionEn": "Cut the wafer open and examine the cross-section; the wafer is destroyed",
    "labels": [
      {
        "key": "cutOpen",
        "zh": "把晶圓切開",
        "en": "Cutting the wafer open"
      },
      {
        "key": "examined",
        "zh": "用電子顯微鏡觀察剖面",
        "en": "Examined with an electron microscope"
      },
      {
        "key": "eachLayer",
        "zh": "每一層的厚度和形狀",
        "en": "The thickness and shape of each layer"
      },
      {
        "key": "destroys",
        "zh": "這種分析會破壞晶圓",
        "en": "This kind of analysis destroys the wafer"
      },
      {
        "key": "mainly",
        "zh": "所以主要用在",
        "en": "So it is used mainly in"
      },
      {
        "key": "dev",
        "zh": "製程開發",
        "en": "Process development"
      },
      {
        "key": "fa",
        "zh": "故障分析",
        "en": "Failure analysis"
      }
    ]
  },
  {
    "chapterId": "ch15",
    "headingZh": "量測常見的陷阱",
    "headingEn": "Common metrology pitfalls",
    "type": "pictorial",
    "draw": "metrologyPitfalls",
    "captionZh": "量測常見的四種陷阱",
    "captionEn": "Four common metrology pitfalls",
    "labels": [
      {
        "key": "wrong",
        "zh": "量到錯的位置",
        "en": "Measuring the wrong place"
      },
      {
        "key": "wrongD",
        "zh": "量測點偏離目標結構",
        "en": "The measurement site misses the target structure"
      },
      {
        "key": "toolDiff",
        "zh": "機台之間有差異",
        "en": "Tool-to-tool differences"
      },
      {
        "key": "toolDiffD",
        "zh": "不同機台量同一片晶圓，結果不同",
        "en": "Different tools give different results on the same wafer"
      },
      {
        "key": "effect",
        "zh": "量測本身造成影響",
        "en": "The measurement itself has an effect"
      },
      {
        "key": "effectD",
        "zh": "例如電子束照射讓光阻輕微收縮",
        "en": "For example, the electron beam makes photoresist shrink slightly"
      },
      {
        "key": "sampling",
        "zh": "抽樣漏掉異常",
        "en": "Sampling misses the problem"
      },
      {
        "key": "samplingD",
        "zh": "異常剛好發生在沒有被量測的晶圓上",
        "en": "The abnormality happens on wafers that were not measured"
      }
    ]
  }
];
