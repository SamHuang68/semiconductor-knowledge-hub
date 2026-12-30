// ch14 的段落示意圖規格：章節頁只載入本章這一檔（section-diagrams.js 的 loadSectionDiagrams）。
// 規則與查核方式見 data/section-diagrams.js 開頭；全部章節的彙總陣列也在該檔，供檢查腳本使用。
export const SECTION_DIAGRAMS = [
  {
    "chapterId": "ch14",
    "headingZh": "名稱的由來",
    "headingEn": "Where the names came from",
    "type": "pictorial",
    "draw": "nodeShrink",
    "phone": "none",
    "sourcedNumbers": true,
    "sourceZh": "0.7、0.1 奈米與節點數列出自本段正文；長方形依 0.7 倍等比例縮放，節點依數值放在對數軸上，下方兩條線分開的位置與其餘為示意。",
    "sourceEn": "The 0.7, the 0.1 nm and the node sequence come from this section. The rectangles are scaled by exactly 0.7 and the nodes sit on a log axis by value; where the two lines part and everything else is schematic.",
    "captionZh": "每代縮成 0.7 倍：面積約減半；節點名稱後來與尺寸脫鉤",
    "captionEn": "Shrinking by 0.7 halves the area; node names later came apart from real sizes",
    "labels": [
      {
        "key": "times07",
        "zh": "長和寬都乘以 0.7",
        "en": "Multiplying both the length and the width by 0.7"
      },
      {
        "key": "half",
        "zh": "面積就變成大約一半",
        "en": "Cuts the area roughly in half"
      },
      {
        "key": "twice",
        "zh": "同樣面積可以放進兩倍的電晶體",
        "en": "Twice as many transistors fit in the same area"
      },
      {
        "key": "agreed",
        "zh": "名稱和實際尺寸是對得上的",
        "en": "The name and the real dimensions agreed"
      },
      {
        "key": "roughly",
        "zh": "大致等於電晶體閘極的長度，或是最密集線路的寬度",
        "en": "The gate length of the transistor or the width of the densest lines"
      },
      {
        "key": "shrink07",
        "zh": "每一代把尺寸縮小到大約 0.7 倍",
        "en": "Shrink dimensions to about 0.7 times each generation"
      },
      {
        "key": "complex",
        "zh": "電晶體的結構越來越複雜",
        "en": "Transistor structures became more and more complex"
      },
      {
        "key": "cantKeep",
        "zh": "實際尺寸的縮小速度跟不上名稱",
        "en": "The real dimensions could not keep up with the names"
      },
      {
        "key": "apart",
        "zh": "兩者就逐漸脫鉤了",
        "en": "The two gradually came apart"
      },
      {
        "key": "someCos",
        "zh": "也有公司",
        "en": "Some companies have also started"
      },
      {
        "key": "angstrom",
        "zh": "改用「埃」（Å，0.1 奈米）來命名新世代",
        "en": "naming new generations in angstroms (Å, 0.1 nm)"
      },
      {
        "key": "labelsOnly",
        "zh": "同樣只是世代代號",
        "en": "Likewise just generation labels"
      },
      {
        "key": "names",
        "zh": "節點名稱",
        "en": "Node names"
      },
      {
        "key": "halfNode",
        "zh": "半世代",
        "en": "Half-node"
      },
      {
        "key": "nm",
        "zh": "奈米",
        "en": "nm"
      },
      {
        "key": "n180",
        "zh": "180",
        "en": "180"
      },
      {
        "key": "n130",
        "zh": "130",
        "en": "130"
      },
      {
        "key": "n90",
        "zh": "90",
        "en": "90"
      },
      {
        "key": "n65",
        "zh": "65",
        "en": "65"
      },
      {
        "key": "n45",
        "zh": "45",
        "en": "45"
      },
      {
        "key": "n32",
        "zh": "32",
        "en": "32"
      },
      {
        "key": "n22",
        "zh": "22",
        "en": "22"
      },
      {
        "key": "n14",
        "zh": "14",
        "en": "14"
      },
      {
        "key": "n10",
        "zh": "10",
        "en": "10"
      },
      {
        "key": "n7",
        "zh": "7",
        "en": "7"
      },
      {
        "key": "n5",
        "zh": "5",
        "en": "5"
      },
      {
        "key": "n3",
        "zh": "3",
        "en": "3"
      },
      {
        "key": "h40",
        "zh": "40",
        "en": "40"
      },
      {
        "key": "h28",
        "zh": "28",
        "en": "28"
      },
      {
        "key": "h20",
        "zh": "20",
        "en": "20"
      },
      {
        "key": "h12",
        "zh": "12",
        "en": "12"
      },
      {
        "key": "real",
        "zh": "實際尺寸",
        "en": "real dimensions"
      }
    ]
  },
  {
    "chapterId": "ch14",
    "headingZh": "為什麼不同公司的「幾奈米」不能直接比",
    "headingEn": "Why different companies' \"nanometers\" cannot be compared directly",
    "type": "pictorial",
    "captionZh": "不同公司的「幾奈米」不能直接比較的原因",
    "captionEn": "Why node names from different companies cannot be compared directly.",
    "draw": "namesVsDensity",
    "phone": "16 11 170 37;16 58 298 210;326 58 298 210;42 302 108 18;54 328 84 29;51 361 90 18;v215.5 300.8 109 85 + 349.5 300.8 100 85 + 483.5 300.8 104 85",
    "phoneEn": "16 11 282 37;16 58 298 210;326 58 298 210;42 285 108 36;54 328 84 29;45 361 102 35;v194 300.8 140 85;349.5 300.8 100 85 + 483.5 300.8 104 85",
    "labels": [
      {
        "key": "root",
        "zh": "「幾奈米」不能直接比",
        "en": "Node names not directly comparable",
        "from": "figure"
      },
      {
        "key": "note",
        "zh": "各家自行命名，無統一標準",
        "en": "No common standard; each names its own",
        "from": "figure"
      },
      {
        "key": "b0",
        "zh": "名稱相同",
        "en": "Same name",
        "from": "figure"
      },
      {
        "key": "l0",
        "zh": "密度可能差很多",
        "en": "Density can differ a lot",
        "from": "figure"
      },
      {
        "key": "b1",
        "zh": "名稱數字較大",
        "en": "Larger number in the name",
        "from": "figure"
      },
      {
        "key": "l1",
        "zh": "密度可能反而更高",
        "en": "Can even be denser",
        "from": "figure"
      },
      {
        "key": "b2",
        "zh": "同一世代多個版本",
        "en": "Several versions per generation",
        "from": "figure"
      },
      {
        "key": "l2",
        "zh": "特性不完全相同",
        "en": "Characteristics not all the same",
        "from": "figure"
      },
      {
        "key": "fast",
        "zh": "效能加強版",
        "en": "Performance-enhanced"
      },
      {
        "key": "low",
        "zh": "低功耗版",
        "en": "Low-power"
      },
      {
        "key": "cheap",
        "zh": "低成本版",
        "en": "Low-cost"
      }
    ]
  },
  {
    "chapterId": "ch14",
    "headingZh": "成熟製程一樣重要",
    "headingEn": "Mature processes matter just as much",
    "type": "pictorial",
    "captionZh": "選擇製程世代時，最先進與成熟製程的取捨",
    "captionEn": "Trade-offs between the most advanced and mature processes when choosing a node.",
    "draw": "nodeChoice",
    "labels": [
      {
        "key": "adv",
        "zh": "最先進製程",
        "en": "Most advanced processes",
        "from": "figure"
      },
      {
        "key": "a0",
        "zh": "光罩和設計成本非常高",
        "en": "Masks and design are extremely expensive",
        "from": "figure"
      },
      {
        "key": "a1",
        "zh": "銷量大、效能要求高才划算",
        "en": "Worth it only for high-volume, high-performance",
        "from": "figure"
      },
      {
        "key": "mature",
        "zh": "成熟製程",
        "en": "Mature processes",
        "from": "figure"
      },
      {
        "key": "m0",
        "zh": "類比與高電壓電路表現更好",
        "en": "Analog and high-voltage circuits work better",
        "from": "figure"
      },
      {
        "key": "m1",
        "zh": "可靠度經過長期驗證",
        "en": "Reliability proven over many years",
        "from": "figure"
      },
      {
        "key": "m2",
        "zh": "例：汽車電子、電源管理",
        "en": "E.g. automotive electronics, power management",
        "from": "figure"
      }
    ]
  },
  {
    "chapterId": "ch14",
    "headingZh": "現場異常徵兆與跨站根因排查",
    "headingEn": "Fab Failure Signatures & Root-Cause Diagnostics",
    "foldTables": true,
    "type": "branch",
    "foldSection": true,
    "captionZh": "三大 DTCO 瓶頸與表中列出的一項對策",
    "captionEn": "Three primary DTCO failure modes and one listed countermeasure for each.",
    "root": {
      "zh": "三大 DTCO 瓶頸",
      "en": "Three primary DTCO failure modes",
      "icon": "risk"
    },
    "branches": [
      {
        "zh": "矮單元繞線擁塞與壓降",
        "en": "Low-track cell congestion, IR drop",
        "leafZh": "電源移到晶圓背面",
        "leafEn": "Move power to the wafer backside",
        "art": "railJam",
        "leafArt": "backRails"
      },
      {
        "zh": "導線與通孔電阻暴增",
        "en": "Interconnect resistivity explosion",
        "leafZh": "改用釕、鉬無阻障金屬",
        "leafEn": "Barrierless Ru or Mo",
        "art": "scatterWire",
        "leafArt": "barrierlessWire"
      },
      {
        "zh": "光罩錯誤增強因子失控",
        "en": "MEEF runaway",
        "leafZh": "High-NA EUV",
        "leafEn": "High-NA EUV",
        "art": "maskErrorBig",
        "leafArt": "highNaPrint"
      }
    ],
    "tone": "risk"
  },
  {
    "chapterId": "ch14",
    "headingZh": "真實微縮標尺與 DTCO／STCO 條例總覽",
    "headingEn": "True Scaling Metrics & DTCO/STCO Clauses",
    "type": "pictorial",
    "draw": "cppScale",
    "phone": "14 10 342 325;374 10 252 306;14 353 90 18;15 375 302 79;323 375 302 79",
    "phoneEn": "14 10 342 325;374 10 252 318;14 353 90 18;15 375 302 102;323 375 302 102",
    "foldTables": true,
    "foldSection": true,
    "sourcedNumbers": true,
    "sourceZh": "節距與軌道數出自本段表格，是各家公開值的典型範圍，不是單一產品的量測值；1.4nm 那一格是預估。DTCO 的 15–25% 與 858 mm² 是表格所列數值。軸從 0 nm 起，虛線標出 3nm 的位置。標準單元的高度是軌道數乘表列 M1P，同一比例畫；28nm 與 2nm 在表中沒有這個節距，高度只是示意。",
    "sourceEn": "Pitches and track counts come from the table in this section: typical ranges of public figures across companies, not measurements of one product. The 1.4nm value is projected. The 15–25% DTCO gain and the 858 mm² limit are values listed in the table. The axis starts at 0 nm, and the dashed line marks 3nm. Standard cells are drawn to one scale as tracks times the listed M1P; the table gives no such pitch for 28nm and 2nm, so those two heights are schematic.",
    "captionZh": "CPP、金屬節距的表列典型值與軌道高度、DTCO、STCO",
    "captionEn": "Tabulated typical CPP and metal pitch values, plus track height, DTCO and STCO",
    "labels": [
      {
        "key": "metrics",
        "zh": "真實微縮標尺",
        "en": "True scaling metrics"
      },
      {
        "key": "cpp",
        "zh": "閘極接觸節距",
        "en": "Contacted Poly / Gate Pitch"
      },
      {
        "key": "cppAbbr",
        "zh": "CPP",
        "en": "CPP"
      },
      {
        "key": "cppItem",
        "zh": "相鄰閘極中心距，決定 X 軸密度",
        "en": "Gate-to-gate pitch; sets X-axis density",
        "from": "figure"
      },
      {
        "key": "cppNote",
        "zh": "最誠實的前段微縮尺規",
        "en": "Ground-truth metric for FEOL scaling",
        "from": "figure"
      },
      {
        "key": "m1p",
        "zh": "第一層金屬最小節距",
        "en": "Minimum Metal Pitch"
      },
      {
        "key": "m1pAbbr",
        "zh": "M1P",
        "en": "M1P"
      },
      {
        "key": "m1pItem",
        "zh": "最底層金屬節距，決定 Y 軸佈線密度",
        "en": "Lowest-level metal pitch; sets Y-axis routing",
        "from": "figure"
      },
      {
        "key": "m1pNote",
        "zh": "反映 EUV 解析度與後段微縮",
        "en": "Reflects EUV resolution and BEOL scaling",
        "from": "figure"
      },
      {
        "key": "g7",
        "zh": "7nm",
        "en": "7nm"
      },
      {
        "key": "g3",
        "zh": "3nm",
        "en": "3nm"
      },
      {
        "key": "g2",
        "zh": "2nm",
        "en": "2nm"
      },
      {
        "key": "g3e",
        "zh": "3nm EUV",
        "en": "3nm EUV"
      },
      {
        "key": "g14",
        "zh": "1.4nm",
        "en": "1.4nm"
      },
      {
        "key": "proj",
        "zh": "預估",
        "en": "projected"
      },
      {
        "key": "stall",
        "zh": "3nm 之後 CPP 幾乎不再縮小",
        "en": "CPP has largely stalled after 3nm"
      },
      {
        "key": "v7c",
        "zh": "54–57 nm",
        "en": "54–57 nm"
      },
      {
        "key": "v3c",
        "zh": "45–50 nm",
        "en": "45–50 nm"
      },
      {
        "key": "v7m",
        "zh": "36–40 nm",
        "en": "36–40 nm"
      },
      {
        "key": "v3m",
        "zh": "23–30 nm",
        "en": "23–30 nm"
      },
      {
        "key": "v14",
        "zh": "約 20–22 nm",
        "en": "~20–22 nm"
      },
      {
        "key": "a0",
        "zh": "0",
        "en": "0"
      },
      {
        "key": "a20",
        "zh": "20",
        "en": "20"
      },
      {
        "key": "a40",
        "zh": "40",
        "en": "40"
      },
      {
        "key": "nm",
        "zh": "nm",
        "en": "nm"
      },
      {
        "key": "myth",
        "zh": "商業「幾奈米」命名迷思",
        "en": "commercial \"nanometer\" marketing names"
      },
      {
        "key": "track",
        "zh": "軌道高度",
        "en": "Track height"
      },
      {
        "key": "trackItem",
        "zh": "單元高度等於軌道數乘金屬節距",
        "en": "Cell height is tracks times metal pitch",
        "from": "figure"
      },
      {
        "key": "trackT",
        "zh": "軌道數由 9T（28nm 級）、7.5T / 6T（7nm）",
        "en": "Cell height scales from 9T (28nm-class) and 7.5T / 6T (7nm)"
      },
      {
        "key": "trackT2",
        "zh": "縮減至約 6T（3nm）與 5T（2nm 級搭配背面供電）",
        "en": "down to ~6T (3nm) and 5T (2nm-class with backside power)"
      },
      {
        "key": "trackNote",
        "zh": "減少軌道數仍可縮小邏輯面積",
        "en": "Fewer tracks still shrink logic area",
        "from": "figure"
      },
      {
        "key": "dtco",
        "zh": "DTCO",
        "en": "DTCO"
      },
      {
        "key": "dtcoItem",
        "zh": "單擴散斷開、埋入電源軌與背面供電",
        "en": "SDB, buried power rails, backside power",
        "from": "figure"
      },
      {
        "key": "dtcoNote",
        "zh": "靠三維單元結構重組延續摩爾定律",
        "en": "Extends Moore's Law via 3D cell-level structural innovation"
      },
      {
        "key": "stco",
        "zh": "STCO",
        "en": "STCO"
      },
      {
        "key": "stcoItem",
        "zh": "SoC 拆成按功能最佳化的小晶片",
        "en": "SoC split into node-optimized chiplets",
        "from": "figure"
      },
      {
        "key": "stcoNote",
        "zh": "以立體整合突破曝光視場極限",
        "en": "Stacking breaks the reticle limit",
        "from": "figure"
      },
      {
        "key": "perNode",
        "zh": "單世代",
        "en": "per node"
      },
      {
        "key": "dtcoGain",
        "zh": "可額外榨出 15–25% 等效面積微縮",
        "en": "Extracts an additional 15–25% area scaling"
      },
      {
        "key": "reticleV",
        "zh": "858 mm²",
        "en": "858 mm²"
      }
    ]
  },
  {
    "chapterId": "ch14",
    "headingZh": "定量物理定律與 3D 製程視窗",
    "headingEn": "Quantitative Governing Laws & 3D Process Windows",
    "foldTables": true,
    "type": "pictorial",
    "foldSection": true,
    "captionZh": "製程微縮三大定律與對節點對標、小晶片拆解的意義",
    "captionEn": "Three scaling laws and what they mean for node benchmarking and chiplets.",
    "draw": "nodeLaws",
    "phone": "14 10 144 20;14 58 153 120 + 209 58 112 120;v381 58 234 122;14 209 109 119 + 195 209 211 119;v424 209 200 90;14 358 149 94 + 195 358 135 95;v383 352 238 127",
    "phoneEn": "14 10 191 20;14 58 132 120 + 209 58 112 120;v381 58 234 122;14 209 119 119 + 195 209 211 119;v424 209 200 90;14 358 129 97 + 195 358 135 95;v383 352 238 127",
    "labels": [
      {
        "key": "root",
        "zh": "製程微縮與小晶片定律",
        "en": "Node scaling & chiplet laws",
        "from": "figure"
      },
      {
        "key": "b0",
        "zh": "單元面積與電晶體密度",
        "en": "Cell area & transistor density law",
        "from": "figure"
      },
      {
        "key": "l0",
        "zh": "跨越商業命名的客觀密度換算",
        "en": "Objective density yardstick beyond node names",
        "from": "figure"
      },
      {
        "key": "b1",
        "zh": "Dennard 微縮崩潰",
        "en": "Post-Dennard power density law",
        "from": "figure"
      },
      {
        "key": "l1",
        "zh": "轉向多核心、AI 加速器與液冷",
        "en": "Turn to multicore, AI cores, liquid cooling",
        "from": "figure"
      },
      {
        "key": "b2",
        "zh": "異質小晶片混搭成本",
        "en": "Heterogeneous chiplet cost law",
        "from": "figure"
      },
      {
        "key": "l2",
        "zh": "運算用先進，I/O 留成熟節點",
        "en": "Compute on advanced nodes, I/O on mature",
        "from": "figure"
      },
      {
        "key": "cpp",
        "zh": "CPP",
        "en": "CPP"
      },
      {
        "key": "height",
        "zh": "單元高度",
        "en": "Cell height"
      },
      {
        "key": "density",
        "zh": "電晶體密度",
        "en": "Transistor density"
      },
      {
        "key": "power",
        "zh": "功率密度",
        "en": "Power density"
      },
      {
        "key": "compute",
        "zh": "運算核心",
        "en": "Compute"
      },
      {
        "key": "io",
        "zh": "I/O",
        "en": "I/O"
      }
    ]
  },
  {
    "chapterId": "ch14",
    "headingZh": "「3 奈米」裡沒有 3 奈米",
    "headingEn": "There is nothing 3 nm in \"3 nm\"",
    "type": "pictorial",
    "draw": "noThreeNm",
    "phone": "12 26 240 62;v282 6 344 248;12 125 240 62",
    "phoneEn": "12 26 240 74;v282 6 344 264;12 138 240 82",
    "sourcedNumbers": true,
    "captionZh": "叫做 3 奈米，閘極之間卻相距四、五十奈米",
    "captionEn": "Called 3 nm, yet the gates sit forty to fifty nanometers apart",
    "sourceZh": "「3 奈米」與「四、五十奈米」出自本段正文；閘極的中心距與 3 奈米短段按同一比例畫，兩條淡刻度表示四十到五十奈米的範圍，閘極與其他結構的寬度只是示意。",
    "sourceEn": "The 3 nm and the forty to fifty nanometers come from this section. The gate spacing and the 3 nm segment are drawn to the same scale; the two light ticks mark forty to fifty nanometers, and the widths of the gates and other parts are schematic.",
    "labels": [
      {
        "key": "process",
        "zh": "3 奈米製程",
        "en": "3 nm process"
      },
      {
        "key": "assume",
        "zh": "很多人以為晶片上有某個東西只有 3 奈米寬",
        "en": "Many people assume something on the chip is only 3 nm wide"
      },
      {
        "key": "inFact",
        "zh": "事實上",
        "en": "In fact"
      },
      {
        "key": "gen",
        "zh": "3 奈米世代",
        "en": "3 nm generation"
      },
      {
        "key": "gates",
        "zh": "電晶體閘極之間的距離",
        "en": "The distance between transistor gates"
      },
      {
        "key": "pitch",
        "zh": "四、五十奈米",
        "en": "Forty to fifty nanometers"
      },
      {
        "key": "three",
        "zh": "3 奈米",
        "en": "3 nm"
      },
      {
        "key": "none",
        "zh": "不對應晶片上任何一個特定結構的尺寸",
        "en": "Does not correspond to the size of any particular structure on the chip"
      },
      {
        "key": "name",
        "zh": "「幾奈米」其實是一個世代的名稱",
        "en": "The \"nanometer\" figure is really the name of a generation"
      },
      {
        "key": "notSize",
        "zh": "而不是實際的尺寸",
        "en": "not an actual dimension"
      }
    ]
  },
  {
    "chapterId": "ch14",
    "headingZh": "微縮不只靠製程",
    "headingEn": "Scaling is not only about the process",
    "type": "pictorial",
    "draw": "dtcoPdk",
    "captionZh": "減少軌道數讓標準元件變矮；PDK 是晶圓廠給設計者的資料",
    "captionEn": "Fewer tracks make a shorter cell; the PDK is the package a fab gives designers",
    "labels": [
      {
        "key": "dtco",
        "zh": "設計與製程的共同最佳化（DTCO）",
        "en": "Design-technology co-optimization (DTCO)"
      },
      {
        "key": "cells",
        "zh": "標準元件",
        "en": "Standard cells"
      },
      {
        "key": "fewer",
        "zh": "減少每個元件需要的金屬導線軌道數",
        "en": "Reducing the number of metal tracks each cell needs"
      },
      {
        "key": "notShrunk",
        "zh": "製程尺寸沒有縮小太多",
        "en": "The process dimensions have not shrunk much"
      },
      {
        "key": "smaller",
        "zh": "也能讓晶片面積變小",
        "en": "Can make a chip smaller"
      },
      {
        "key": "pdk",
        "zh": "PDK（Process Design Kit）",
        "en": "The PDK (process design kit)"
      },
      {
        "key": "fab",
        "zh": "晶圓廠",
        "en": "Fab"
      },
      {
        "key": "designers",
        "zh": "設計者",
        "en": "Designers"
      },
      {
        "key": "rules",
        "zh": "設計規則",
        "en": "Design rules"
      },
      {
        "key": "models",
        "zh": "電晶體的電性模型",
        "en": "Electrical models of the transistors"
      },
      {
        "key": "follow",
        "zh": "依照 PDK 設計",
        "en": "Designing according to the PDK"
      },
      {
        "key": "made",
        "zh": "做得出來",
        "en": "Can actually be made"
      },
      {
        "key": "expected",
        "zh": "符合預期",
        "en": "Will behave as expected"
      }
    ]
  }
];
