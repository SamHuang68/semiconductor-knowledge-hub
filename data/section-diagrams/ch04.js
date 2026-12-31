// ch04 的段落示意圖規格：章節頁只載入本章這一檔（section-diagrams.js 的 loadSectionDiagrams）。
// 規則與查核方式見 data/section-diagrams.js 開頭；全部章節的彙總陣列也在該檔，供檢查腳本使用。
export const SECTION_DIAGRAMS = [
  {
    "chapterId": "ch04",
    "headingZh": "怎麼印得更小",
    "headingEn": "How to print smaller",
    "type": "pictorial",
    "draw": "printSmaller",
    "phone": "24 8 316 118;386 18 230 128;14 158 196 18;18 186 192 166 + -2 1010 140 166;224 186 192 166 + 198 1010 140 166;430 186 192 166 + 398 1010 140 166",
    "phoneEn": "4 8 334 126;386 18 230 142;14 164 290 18;18 192 192 166 + -2 1032 140 166;224 192 192 166 + 198 1032 140 166;430 192 192 166 + 398 1032 140 166",
    "sourcedNumbers": true,
    "sourceZh": "波長出自本段表格；長條長度與波長成正比，從 0 起畫。下方三個技巧只是示意。",
    "sourceEn": "Wavelengths come from the table in this section. Bar lengths are proportional to wavelength, starting from 0. The three tricks below are schematic.",
    "captionZh": "波長越短印得越細，以及 193 nm 時代的三個技巧",
    "captionEn": "Shorter wavelengths print finer, plus three tricks from the 193 nm years",
    "labels": [
      {
        "key": "hg",
        "zh": "汞燈",
        "en": "Mercury lamp"
      },
      {
        "key": "krf",
        "zh": "KrF 雷射（DUV）",
        "en": "KrF laser (DUV)"
      },
      {
        "key": "arf",
        "zh": "ArF 雷射（DUV）",
        "en": "ArF laser (DUV)"
      },
      {
        "key": "euv",
        "zh": "EUV（極紫外光）",
        "en": "EUV (extreme ultraviolet)"
      },
      {
        "key": "v436",
        "zh": "436",
        "en": "436"
      },
      {
        "key": "v365",
        "zh": "365 nm",
        "en": "365 nm"
      },
      {
        "key": "v248",
        "zh": "248 nm",
        "en": "248 nm"
      },
      {
        "key": "v193",
        "zh": "193 nm",
        "en": "193 nm"
      },
      {
        "key": "v135",
        "zh": "13.5 nm",
        "en": "13.5 nm"
      },
      {
        "key": "shorter",
        "zh": "波長更短的光",
        "en": "Light with a shorter wavelength"
      },
      {
        "key": "pen",
        "zh": "就像用更細的筆可以寫出更小的字",
        "en": "Just as a finer pen can write smaller letters"
      },
      {
        "key": "years",
        "zh": "193 nm 用了很多年",
        "en": "The industry used 193 nm light for many years"
      },
      {
        "key": "immersion",
        "zh": "浸潤式微影",
        "en": "Immersion lithography"
      },
      {
        "key": "water",
        "zh": "在鏡頭和晶圓之間加一層水",
        "en": "Adding a layer of water between the lens and the wafer"
      },
      {
        "key": "better",
        "zh": "讓解析能力再提升",
        "en": "Improves the resolution further"
      },
      {
        "key": "opc",
        "zh": "OPC",
        "en": "OPC"
      },
      {
        "key": "mask",
        "zh": "光罩",
        "en": "Mask"
      },
      {
        "key": "printed",
        "zh": "印出來",
        "en": "print"
      },
      {
        "key": "distort",
        "zh": "光通過極小的圖形時會變形",
        "en": "Light distorts as it passes through extremely small patterns"
      },
      {
        "key": "wrongly",
        "zh": "故意把光罩上的圖形畫歪",
        "en": "The patterns on the mask are deliberately drawn \"wrong\""
      },
      {
        "key": "correct",
        "zh": "讓它印出來剛好正確",
        "en": "So that they print correctly"
      },
      {
        "key": "multi",
        "zh": "多重曝光",
        "en": "Multiple patterning"
      },
      {
        "key": "twoPlus",
        "zh": "拆成兩次或更多次",
        "en": "Split into two or more exposures"
      },
      {
        "key": "cost",
        "zh": "步驟和成本都增加",
        "en": "More steps and higher cost"
      }
    ]
  },
  {
    "chapterId": "ch04",
    "headingZh": "對準：每一層都要對得剛好",
    "headingEn": "Alignment: every layer must line up exactly",
    "type": "pictorial",
    "draw": "overlayCd",
    "phone": "30 11 254 214;318 11 302 254",
    "phoneEn": "30 11 254 240;318 11 302 296",
    "sourcedNumbers": true,
    "sourceZh": "「CD 偏大 2 nm」是本段的現場用語；虛線輪廓與偏移量都誇大畫出。",
    "sourceEn": "“CD is 2 nm large” is a floor phrase from this section. The dashed outline and the shifts are exaggerated.",
    "captionZh": "微影工程師最常講的兩個詞：CD 與 Overlay",
    "captionEn": "CD and overlay, the two terms lithography engineers use most",
    "labels": [
      {
        "key": "cdTitle",
        "zh": "CD",
        "en": "CD"
      },
      {
        "key": "cdName",
        "zh": "關鍵尺寸",
        "en": "Critical dimension"
      },
      {
        "key": "cdLarge",
        "zh": "CD 偏大 2 nm",
        "en": "CD is 2 nm large"
      },
      {
        "key": "lineWidth",
        "zh": "例如線寬",
        "en": "Such as a line width"
      },
      {
        "key": "cdDef",
        "zh": "圖形最需要控制的尺寸",
        "en": "The dimension of a pattern that most needs to be controlled"
      },
      {
        "key": "notNode",
        "zh": "CD 不等於製程節點的「幾奈米」",
        "en": "CD is not the \"nanometer\" in a process node name"
      },
      {
        "key": "overlay",
        "zh": "Overlay",
        "en": "Overlay"
      },
      {
        "key": "overlayDef",
        "zh": "這一層和前一層的對準誤差",
        "en": "The alignment error between the current layer and the previous one"
      },
      {
        "key": "open",
        "zh": "斷路",
        "en": "Open"
      },
      {
        "key": "short",
        "zh": "短路",
        "en": "Shorted"
      },
      {
        "key": "shiftX",
        "zh": "Overlay 往 X 方向偏",
        "en": "Overlay is shifted in X"
      },
      {
        "key": "contact",
        "zh": "接觸點",
        "en": "Contact"
      },
      {
        "key": "metalLine",
        "zh": "金屬線",
        "en": "Metal line"
      },
      {
        "key": "land",
        "zh": "金屬線必須準確接到下面的接觸點",
        "en": "A metal line must land exactly on the contact below it"
      },
      {
        "key": "advanced",
        "zh": "在先進製程中",
        "en": "In advanced processes"
      },
      {
        "key": "fewNm",
        "zh": "層與層之間容許的對準誤差只有幾奈米",
        "en": "the allowed misalignment between layers is only a few nanometers"
      }
    ]
  },
  {
    "chapterId": "ch04",
    "headingZh": "現場異常徵兆與跨站根因排查",
    "headingEn": "Fab Failure Signatures & Root-Cause Diagnostics",
    "foldTables": true,
    "type": "branch",
    "foldSection": true,
    "tone": "risk",
    "captionZh": "微影三大核心異常與對應的防堵對策",
    "captionEn": "The three core lithography failure modes and their containment actions",
    "root": {
      "zh": "微影三大核心異常",
      "en": "Three core lithography failures"
    },
    "branches": [
      {
        "art": "euvBridge",
        "leafArt": "euvDenseDose",
        "zh": "EUV 隨機微橋接",
        "en": "EUV stochastic micro-bridging",
        "leafZh": "提高劑量並改用金屬氧化物光阻",
        "leafEn": "Raise dose; switch to metal-oxide resist"
      },
      {
        "art": "chuckParticle",
        "leafArt": "chuckClean",
        "zh": "吸盤微粒局部失焦",
        "en": "Chuck-particle focus hotspot",
        "leafZh": "暫停曝光、清刷吸盤並重工",
        "leafEn": "Halt exposure, clean chuck, rework wafer"
      },
      {
        "art": "overlayCurl",
        "leafArt": "overlayPerField",
        "zh": "高階非線性疊對超規",
        "en": "High-order overlay out of spec",
        "leafZh": "逐曝光區修正，超規重工",
        "leafEn": "Per-exposure correction; rework if over spec"
      }
    ]
  },
  {
    "chapterId": "ch04",
    "headingZh": "微影曝光世代與 High-NA 條例總覽",
    "headingEn": "Lithography & High-NA EUV Clauses",
    "foldTables": true,
    "foldSection": true,
    "type": "pictorial",
    "draw": "lithoGens",
    "phone": "0 1000 344 722",
    "sourcedNumbers": true,
    "sourceZh": "解析度、波長與 NA 出自本段表格；解析度軸是對數刻度，從約 1000 nm 到約 8 nm，不印刻度。世代名與用途沿用原本的流程圖。五個放大窗同一比例，線與間距等於各世代最細的解析度；鏡頭與反射鏡只是示意。",
    "sourceEn": "Resolution, wavelength and NA come from the table in this section. The axis is logarithmic, from about 1000 nm to about 8 nm, without printed ticks. Generation names and uses are kept from the original flow diagram. The five magnified windows share one scale: line and space equal the finest resolution of each generation. Lenses and mirrors are schematic.",
    "captionZh": "各世代微影的解析度與主要用途（對數刻度）",
    "captionEn": "Resolution and main uses of each lithography generation (log scale)",
    "labels": [
      {
        "key": "res",
        "zh": "解析度",
        "en": "Resolution"
      },
      {
        "key": "endL",
        "zh": "1000+ nm",
        "en": "1000+ nm"
      },
      {
        "key": "endR",
        "zh": "~8 nm",
        "en": "~8 nm"
      },
      {
        "key": "g0",
        "zh": "紫外光 g／i-line",
        "en": "UV g-line / i-line",
        "from": "figure"
      },
      {
        "key": "u0",
        "zh": "焊墊、重佈線層與凸塊",
        "en": "Pads, packaging RDL and micro-bumps",
        "from": "figure"
      },
      {
        "key": "g1",
        "zh": "深紫外光 KrF／ArF",
        "en": "DUV KrF / ArF",
        "from": "figure"
      },
      {
        "key": "u1",
        "zh": "上層金屬線與佈植遮罩",
        "en": "Upper BEOL and ion implant masks",
        "from": "figure"
      },
      {
        "key": "g2",
        "zh": "浸潤式與多重圖形化",
        "en": "ArF immersion + multi-patterning",
        "from": "figure"
      },
      {
        "key": "u2",
        "zh": "DRAM 與 FinFET 鰭片",
        "en": "DRAM and FinFET fins",
        "from": "figure"
      },
      {
        "key": "g3",
        "zh": "標準 NA 極紫外光",
        "en": "Low-NA EUV",
        "from": "figure"
      },
      {
        "key": "u3",
        "zh": "減少多重曝光光罩層數",
        "en": "Fewer multi-patterning mask layers",
        "from": "figure"
      },
      {
        "key": "g4",
        "zh": "High-NA 極紫外光",
        "en": "High-NA EUV",
        "from": "figure"
      },
      {
        "key": "u4",
        "zh": "單次曝光取代雙重曝光",
        "en": "Single exposure replaces double patterning",
        "from": "figure"
      },
      {
        "key": "r0",
        "zh": "解析度 350–1000+ nm",
        "en": "Resolution 350–1000+ nm"
      },
      {
        "key": "r1",
        "zh": "解析度 65–180 nm",
        "en": "Resolution 65–180 nm"
      },
      {
        "key": "r2",
        "zh": "單次曝光極限 ~38 nm",
        "en": "Single-exposure limit ~38 nm"
      },
      {
        "key": "r3",
        "zh": "解析度 ~13 nm",
        "en": "~13 nm CD"
      },
      {
        "key": "r4",
        "zh": "單次曝光解析度 ~8 nm",
        "en": "Single-exposure resolution ~8 nm"
      },
      {
        "key": "s0a",
        "zh": "g-line (436 nm)",
        "en": "g-line (436 nm)"
      },
      {
        "key": "s0b",
        "zh": "i-line (365 nm)",
        "en": "i-line (365 nm)"
      },
      {
        "key": "s0c",
        "zh": "NA 0.30–0.65",
        "en": "NA 0.30–0.65"
      },
      {
        "key": "s1a",
        "zh": "KrF (248 nm, NA 0.60–0.93)",
        "en": "KrF (248 nm, NA 0.60–0.93)"
      },
      {
        "key": "s1b",
        "zh": "ArF 乾式 (193 nm, NA 0.85–0.93)",
        "en": "ArF Dry (193 nm, NA 0.85–0.93)"
      },
      {
        "key": "s2a",
        "zh": "ArFi (193 nm + 超純水 n=1.44)",
        "en": "ArFi (193 nm + UPW water n=1.44)"
      },
      {
        "key": "s2b",
        "zh": "NA = 1.35",
        "en": "hyper-NA 1.35"
      },
      {
        "key": "s3b",
        "zh": "13.5 nm EUV",
        "en": "13.5 nm EUV"
      },
      {
        "key": "s3",
        "zh": "NA = 0.33",
        "en": "NA = 0.33"
      },
      {
        "key": "s4",
        "zh": "13.5 nm EUV，NA = 0.55",
        "en": "13.5 nm EUV, NA = 0.55"
      }
    ]
  },
  {
    "chapterId": "ch04",
    "headingZh": "定量物理定律與 3D 製程視窗",
    "headingEn": "Quantitative Governing Laws & 3D Process Windows",
    "foldTables": true,
    "foldSection": true,
    "type": "pictorial",
    "draw": "lithoLaws",
    "sourcedNumbers": true,
    "sourceZh": "數值出自本段表格；三欄的名稱與對策沿用原本的分支圖。光子的面積按能量畫，右圖的線、間距與偏移按節距的比例畫；光錐、晶圓起伏與線邊粗糙只是示意。",
    "sourceEn": "Values come from the table in this section. Column names and responses are kept from the original branch diagram. Photon areas follow their energy, and lines, spaces and the overlay shift on the right are drawn to the pitch. The light cone, wafer topography and edge roughness are schematic.",
    "captionZh": "微影定律的關鍵數字與各自推動的對策",
    "captionEn": "Key numbers of the lithography laws and the response each drives",
    "labels": [
      {
        "key": "root",
        "zh": "微影光學與統計定律",
        "en": "Litho optical & stochastic laws",
        "from": "figure"
      },
      {
        "key": "b1",
        "zh": "瑞利解析度與焦深",
        "en": "Rayleigh resolution & DOF",
        "from": "figure"
      },
      {
        "key": "l1",
        "zh": "需極平坦 CMP 與超薄光阻",
        "en": "Demands atomic-flat CMP and ultra-thin resist",
        "from": "figure"
      },
      {
        "key": "b2",
        "zh": "EUV 光子散粒雜訊",
        "en": "EUV photon shot noise",
        "from": "figure"
      },
      {
        "key": "l2",
        "zh": "導入金屬氧化物光阻",
        "en": "Drives metal oxide resist (MOR) adoption",
        "from": "figure"
      },
      {
        "key": "b3",
        "zh": "邊緣放置誤差 EPE",
        "en": "Edge placement error (EPE)",
        "from": "figure"
      },
      {
        "key": "l3",
        "zh": "催生自對準接觸孔與通孔",
        "en": "Drives self-aligned contacts and vias",
        "from": "figure"
      },
      {
        "key": "dof",
        "zh": "焦深",
        "en": "Depth-of-Focus"
      },
      {
        "key": "big0",
        "zh": "±15–20 nm",
        "en": "±15–20 nm"
      },
      {
        "key": "cond0",
        "zh": "0.55 NA High-NA EUV",
        "en": "0.55 NA High-NA EUV"
      },
      {
        "key": "photon",
        "zh": "EUV 光子",
        "en": "EUV photon"
      },
      {
        "key": "big1",
        "zh": "91.8 eV",
        "en": "91.8 eV"
      },
      {
        "key": "small",
        "zh": "193nm 光子",
        "en": "193nm DUV"
      },
      {
        "key": "x14",
        "zh": "為 193nm 光子的 14 倍",
        "en": "14× higher than 193nm DUV"
      },
      {
        "key": "fewer",
        "zh": "EUV 光子數量少 14 倍",
        "en": "14× fewer photons"
      },
      {
        "key": "dose",
        "zh": "相同曝光劑量",
        "en": "at the same dose"
      },
      {
        "key": "ovl",
        "zh": "層間疊對精度",
        "en": "Layer-to-layer Overlay"
      },
      {
        "key": "big2",
        "zh": "Overlay < 1.2–1.5 nm",
        "en": "Overlay < 1.2–1.5 nm"
      },
      {
        "key": "cond2",
        "zh": "Pitch = 20 nm",
        "en": "20 nm Pitch"
      }
    ]
  },
  {
    "chapterId": "ch04",
    "headingZh": "常見異常",
    "headingEn": "Common problems",
    "type": "pictorial",
    "draw": "lithoDefects",
    "captionZh": "四種微影異常長什麼樣，以及各自的結果",
    "captionEn": "Four lithography problems: what each looks like and what it causes",
    "labels": [
      {
        "key": "cd",
        "zh": "CD 偏大或偏小",
        "en": "CD too large or too small"
      },
      {
        "key": "cdResult",
        "zh": "線寬不合格",
        "en": "Line width out of spec"
      },
      {
        "key": "defocus",
        "zh": "局部失焦",
        "en": "Local defocus"
      },
      {
        "key": "defocusResult",
        "zh": "局部圖形模糊",
        "en": "Blurred pattern in one area"
      },
      {
        "key": "overlay",
        "zh": "Overlay 超規",
        "en": "Overlay out of spec"
      },
      {
        "key": "overlayResult",
        "zh": "上下層接不上",
        "en": "Layers do not connect"
      },
      {
        "key": "resist",
        "zh": "光阻缺陷",
        "en": "Resist defects"
      },
      {
        "key": "resistResult",
        "zh": "圖形缺損",
        "en": "Missing or damaged patterns"
      },
      {
        "key": "particle",
        "zh": "顆粒",
        "en": "Particle"
      }
    ]
  },
  {
    "chapterId": "ch04",
    "headingZh": "微影的三個主角",
    "headingEn": "The three key players",
    "type": "pictorial",
    "draw": "scannerFields",
    "phone": "13 10 336 386;376 18 250 172;390 260 234 132",
    "sourcedNumbers": true,
    "sourceZh": "縮小四倍出自本段正文：光罩圖形與一個曝光區的邊長按四比一畫；晶圓大小與格數只是示意。淡青色的格子已經曝過，箭頭是曝光的順序。",
    "sourceEn": "The four-times reduction comes from this section: the mask pattern and one exposure field are drawn at a four-to-one edge ratio. Wafer size and field count are schematic. Pale teal fields are already exposed; arrows show the exposure order.",
    "captionZh": "光罩、光阻與曝光機：一個曝光區接一個曝光區",
    "captionEn": "Mask, resist and scanner: one exposure field after another",
    "labels": [
      {
        "key": "mask",
        "zh": "光罩（Reticle / Mask）",
        "en": "Mask (reticle)"
      },
      {
        "key": "quartz",
        "zh": "石英板",
        "en": "Quartz plate"
      },
      {
        "key": "dozens",
        "zh": "數十片",
        "en": "Dozens"
      },
      {
        "key": "quarter",
        "zh": "縮小四倍",
        "en": "One-quarter of its size"
      },
      {
        "key": "scanner",
        "zh": "曝光機（Scanner）",
        "en": "Scanner"
      },
      {
        "key": "field",
        "zh": "曝光區",
        "en": "Exposure field"
      },
      {
        "key": "hundred",
        "zh": "上百次",
        "en": "More than a hundred repetitions"
      },
      {
        "key": "pr",
        "zh": "光阻（Photoresist，簡稱 PR）",
        "en": "Photoresist (PR)"
      },
      {
        "key": "wafer",
        "zh": "晶圓",
        "en": "Wafer"
      }
    ]
  }
];
