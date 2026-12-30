// ch19 的段落示意圖規格：章節頁只載入本章這一檔（section-diagrams.js 的 loadSectionDiagrams）。
// 規則與查核方式見 data/section-diagrams.js 開頭；全部章節的彙總陣列也在該檔，供檢查腳本使用。
export const SECTION_DIAGRAMS = [
  {
    "chapterId": "ch19",
    "headingZh": "兩種晶圓測試",
    "headingEn": "Two kinds of wafer test",
    "type": "pictorial",
    "captionZh": "WAT 與 CP 兩種晶圓測試的對象與目的對照",
    "captionEn": "WAT and CP side by side: what each wafer test measures and why.",
    "draw": "watOrCp",
    "labels": [
      {
        "key": "t0",
        "zh": "WAT",
        "en": "WAT",
        "from": "figure"
      },
      {
        "key": "t1",
        "zh": "CP",
        "en": "CP",
        "from": "figure"
      },
      {
        "key": "k0",
        "zh": "測什麼",
        "en": "What it tests",
        "from": "figure"
      },
      {
        "key": "k1",
        "zh": "目的",
        "en": "Purpose",
        "from": "figure"
      },
      {
        "key": "k2",
        "zh": "簡單來說",
        "en": "Put simply",
        "from": "figure"
      },
      {
        "key": "v00",
        "zh": "切割道上的測試結構",
        "en": "Test structures in the scribe lines",
        "from": "figure"
      },
      {
        "key": "v01",
        "zh": "確認製程是否正常",
        "en": "Confirms the process was normal",
        "from": "figure"
      },
      {
        "key": "v02",
        "zh": "檢查製程做得對不對",
        "en": "Checks: was the process done right",
        "from": "figure"
      },
      {
        "key": "v10",
        "zh": "每一顆晶粒的功能",
        "en": "The function of every die",
        "from": "figure"
      },
      {
        "key": "v11",
        "zh": "找出哪些晶粒是好的",
        "en": "Finds out which dies are good",
        "from": "figure"
      },
      {
        "key": "v12",
        "zh": "檢查每顆晶片能不能用",
        "en": "Checks: does each chip work",
        "from": "figure"
      }
    ]
  },
  {
    "chapterId": "ch19",
    "headingZh": "晶圓圖交給封裝",
    "headingEn": "Handing the wafer map to packaging",
    "type": "pictorial",
    "draw": "mapToPack",
    "phone": "15 13 123 36;14.8 63 194.4 129;v 240 19 42 19 + 604 21 10 16;240 49 124 137;v 497 63 82 82;459 151 157 46;28 241 300 18;19 270 296 129;v 308 269 300 131",
    "phoneEn": "15 13 121 50;14.8 77.4 194.4 128;v 240 19 110 19 + 604 21 10 16;240 49 164 166;v 497 63 82 82;472 151 132 47;28.5 259.5 344 18;19 288.5 296 129;v 308 287.5 300 131",
    "captionZh": "CP 後晶圓圖交到封裝廠挑出好晶粒的流程",
    "captionEn": "How the wafer map travels from CP to packaging, where good dies are picked.",
    "labels": [
      {
        "key": "after",
        "zh": "CP 完成後",
        "en": "After CP"
      },
      {
        "key": "travel",
        "zh": "跟著晶圓一起送到封裝廠",
        "en": "Travels with the wafer to the packaging house"
      },
      {
        "key": "mapT",
        "zh": "晶圓圖",
        "en": "Wafer map"
      },
      {
        "key": "data",
        "zh": "電子資料",
        "en": "Electronic data"
      },
      {
        "key": "phys",
        "zh": "實體晶圓",
        "en": "The physical wafer"
      },
      {
        "key": "house",
        "zh": "封裝廠",
        "en": "Packaging house"
      },
      {
        "key": "id1",
        "zh": "用晶圓編號確認資料",
        "en": "Use the wafer ID to confirm that the data"
      },
      {
        "key": "id2",
        "zh": "和實體晶圓是同一片",
        "en": "and the physical wafer are the same wafer"
      },
      {
        "key": "mark",
        "zh": "用晶圓上的記號確認方向",
        "en": "Use the marks on the wafer to confirm its orientation"
      },
      {
        "key": "every",
        "zh": "確保圖上的每個位置都對應到正確的晶粒",
        "en": "Every position on the map corresponds to the right die"
      },
      {
        "key": "pick",
        "zh": "機台只會挑出被標為合格的晶粒",
        "en": "The tools pick only the dies marked as good"
      },
      {
        "key": "kgd",
        "zh": "KGD（Known Good Die，已知良好晶粒）",
        "en": "KGD (known good dies)"
      },
      {
        "key": "wrong",
        "zh": "如果對應錯了",
        "en": "If it is matched incorrectly"
      },
      {
        "key": "onlyData",
        "zh": "晶圓圖只是一份資料",
        "en": "A wafer map is only data"
      },
      {
        "key": "bad",
        "zh": "壞的晶粒被封裝、出貨",
        "en": "Bad dies get packaged and shipped"
      },
      {
        "key": "good",
        "zh": "好的晶粒反而被丟掉",
        "en": "Good dies get thrown away"
      }
    ]
  },
  {
    "chapterId": "ch19",
    "headingZh": "常見異常",
    "headingEn": "Common problems",
    "type": "pictorial",
    "draw": "probeProblems",
    "captionZh": "晶圓測試常見異常、可能原因與各自造成的結果",
    "captionEn": "Common wafer test problems, possible causes and the result each one leads to.",
    "labels": [
      {
        "key": "root",
        "zh": "晶圓測試常見異常",
        "en": "Common wafer test problems",
        "from": "figure"
      },
      {
        "key": "n0",
        "zh": "接觸不良",
        "en": "Poor contact"
      },
      {
        "key": "c0",
        "zh": "探針磨損或沾污、焊墊表面異常",
        "en": "Worn or contaminated probes, abnormal pad surface"
      },
      {
        "key": "r0",
        "zh": "好的晶粒被誤判為壞的",
        "en": "Good dies judged bad"
      },
      {
        "key": "n1",
        "zh": "針痕過深",
        "en": "Probe marks too deep"
      },
      {
        "key": "c1",
        "zh": "探針壓力太大、重複測試太多次",
        "en": "Too much probe force, too many retests"
      },
      {
        "key": "r1",
        "zh": "焊墊受損，影響後續打線",
        "en": "Damaged pads that affect later wire bonding"
      },
      {
        "key": "n2",
        "zh": "測試機台之間有差異",
        "en": "Tester-to-tester differences"
      },
      {
        "key": "c2",
        "zh": "不同機台或探針卡的特性不同",
        "en": "Different testers or probe cards behave differently"
      },
      {
        "key": "r2",
        "zh": "良率因機台而異",
        "en": "Yield depends on the tester"
      },
      {
        "key": "n3",
        "zh": "晶圓圖錯置",
        "en": "Wafer map mismatch"
      },
      {
        "key": "c3",
        "zh": "晶圓編號或方向對應錯誤",
        "en": "Wrong wafer ID or orientation"
      },
      {
        "key": "r3",
        "zh": "封裝時挑錯晶粒",
        "en": "The wrong dies are picked during packaging"
      }
    ]
  },
  {
    "chapterId": "ch19",
    "headingZh": "現場異常徵兆與跨站根因排查",
    "headingEn": "Fab Failure Signatures & Root-Cause Diagnostics",
    "foldTables": true,
    "type": "branch",
    "foldSection": true,
    "captionZh": "晶圓針測的異常來源及其造成的後果",
    "captionEn": "The probe test failure modes and what each one causes.",
    "root": {
      "zh": "晶圓針測異常",
      "en": "Probe test failure modes"
    },
    "branches": [
      {
        "art": "probeDebris",
        "leafArt": "goodDieRejected",
        "zh": "探針接觸電阻過高",
        "en": "High probe contact resistance",
        "leafZh": "好晶被誤判為壞晶",
        "leafEn": "Healthy dies falsely rejected"
      },
      {
        "art": "probeTooDeep",
        "leafArt": "padCrater",
        "zh": "扎針過深",
        "en": "Excessive overdrive",
        "leafZh": "打裂底層低介電質",
        "leafEn": "Cracks sub-pad low-k dielectric"
      },
      {
        "art": "probeManyDies",
        "leafArt": "supplySag",
        "zh": "多顆晶粒同時測試",
        "en": "Multi-site parallel testing",
        "leafZh": "電源塌陷與時序誤殺",
        "leafEn": "Power droop, at-speed false fails"
      }
    ],
    "tone": "effect"
  },
  {
    "chapterId": "ch19",
    "headingZh": "定量物理定律與 3D 製程視窗",
    "headingEn": "Quantitative Governing Laws & 3D Process Windows",
    "foldTables": true,
    "foldSection": true,
    "type": "pictorial",
    "draw": "overdriveLaw",
    "phone": "15 11 137 20;16.8 38.8 194.4 154.3;428.8 38.8 194.4 154.3;222.8 38.8 194.4 154.3;30 228.9 181 20;24.8 256.7 188.4 188.4;225.8 256.7 188.4 188.4;426.8 256.7 188.4 188.4",
    "phoneEn": "15 11 172 20;16.8 38.8 194.4 184.2;428.8 38.8 194.4 184.2;222.8 38.8 194.4 184.2;30 258.8 112 20;24.8 286.6 188.4 213.3;225.8 286.6 188.4 213.3;426.8 286.6 188.4 213.3",
    "captionZh": "晶圓測試三大定量定律與對應的工程意義，展開探針下壓超程",
    "captionEn": "Three wafer-test laws and what each means for probing and KGD; overdrive shown",
    "labels": [
      {
        "key": "root",
        "zh": "晶圓測試與 KGD 定律",
        "en": "Wafer test and KGD laws",
        "from": "figure"
      },
      {
        "key": "b0",
        "zh": "開爾文四線量測",
        "en": "Kelvin four-wire measurement",
        "from": "figure"
      },
      {
        "key": "l0",
        "zh": "消除線纜與探針接觸電阻",
        "en": "Cancels cable and probe contact resistance",
        "from": "figure"
      },
      {
        "key": "b1",
        "zh": "Holm 接觸與過壓行程",
        "en": "Holm contact and probe overdrive",
        "from": "figure"
      },
      {
        "key": "l1",
        "zh": "太小假性開路，太大打裂低介電質",
        "en": "Low OD false-fails; high OD cracks low-k",
        "from": "figure"
      },
      {
        "key": "b2",
        "zh": "測試逃逸率與 KGD",
        "en": "Test escape and KGD break-even",
        "from": "figure"
      },
      {
        "key": "l2",
        "zh": "提高覆蓋率，免整組模組報廢",
        "en": "Higher coverage avoids scrapping the module",
        "from": "figure"
      },
      {
        "key": "od",
        "zh": "下壓超程（Overdrive, OD）",
        "en": "Overdrive (OD)"
      },
      {
        "key": "odLow",
        "zh": "OD 太小",
        "en": "Insufficient OD"
      },
      {
        "key": "scrub",
        "zh": "刺破氧化層",
        "en": "Scrub native oxide"
      },
      {
        "key": "odHigh",
        "zh": "OD 太大",
        "en": "Excessive OD"
      },
      {
        "key": "falseFail",
        "zh": "假性開路",
        "en": "False fails"
      },
      {
        "key": "oxide",
        "zh": "氧化層",
        "en": "Native oxide"
      },
      {
        "key": "pad",
        "zh": "鋁墊",
        "en": "Al pads"
      },
      {
        "key": "lowk",
        "zh": "脆弱多孔 Low-k",
        "en": "Porous ULK dielectrics"
      },
      {
        "key": "cup",
        "zh": "CUP 結構裂傷",
        "en": "Cracks fragile Circuit-Under-Pad (CUP) porous ULK dielectrics"
      }
    ]
  },
  {
    "chapterId": "ch19",
    "headingZh": "測試也是成本",
    "headingEn": "Testing costs money too",
    "type": "pictorial",
    "draw": "watVsCp",
    "phone": "86 13 168 197;23 219 196 34;99 276 141 15;386 13 168 197;403 276 133 15;289 317 62 17",
    "phoneEn": "86 13 168 197;23 219 192 63;76 304 188 16;386 13 168 197;359 304 222 16;255 346 131 17",
    "captionZh": "WAT 全部合格，CP 良率卻可能很差：兩者要一起看",
    "captionEn": "WAT can pass while CP yield is poor, so look at both together",
    "labels": [
      {
        "key": "passAll",
        "zh": "WAT 全部合格",
        "en": "Passes every WAT item"
      },
      {
        "key": "cpPoor",
        "zh": "CP 良率卻很差",
        "en": "Its CP yield is poor"
      },
      {
        "key": "fewKeys",
        "zh": "只量切割道上少數幾個位置的測試鍵",
        "en": "Measures test keys at only a few places in the scribe lines"
      },
      {
        "key": "random",
        "zh": "隨機分佈的缺陷就不一定會被測到",
        "en": "Randomly scattered defects, for example, may not be caught at all"
      },
      {
        "key": "health",
        "zh": "把 WAT 當成製程的健康檢查",
        "en": "a health check of the process"
      },
      {
        "key": "exam",
        "zh": "把 CP 當成產品的實際體檢",
        "en": "the real physical exam of the product"
      },
      {
        "key": "wat",
        "zh": "WAT",
        "en": "WAT"
      },
      {
        "key": "cp",
        "zh": "CP",
        "en": "CP"
      },
      {
        "key": "both",
        "zh": "兩者一起看",
        "en": "Look at both together"
      }
    ]
  },
  {
    "chapterId": "ch19",
    "headingZh": "晶圓測試、探針卡與 3D KGD 條例總覽",
    "headingEn": "Wafer Test, Probe Card & 3D KGD Clauses",
    "type": "pictorial",
    "draw": "probeCards",
    "foldSection": true,
    "sourcedNumbers": true,
    "sourceZh": "節距與針數出自本段表格；探針疏密只是定性示意。懸臂式的節距是細節距產品的適用值。",
    "sourceEn": "Pitches and pin counts come from the table in this section; probe density is qualitative only. The cantilever pitch is the value for fine-pitch versions.",
    "captionZh": "五種晶圓測試與探針卡做法（探針疏密只是定性示意）",
    "captionEn": "Five wafer-test and probe-card approaches (probe density is qualitative only)",
    "labels": [
      {
        "key": "watCard",
        "zh": "晶圓允收測試探針卡",
        "en": "WAT Parametric Probe Card"
      },
      {
        "key": "kelvin",
        "zh": "Kelvin 四線量測",
        "en": "Kelvin 4-wire"
      },
      {
        "key": "pcm",
        "zh": "切割道 PCM 測試鍵",
        "en": "Scribe-line PCM test keys"
      },
      {
        "key": "pinsW",
        "zh": "24–48 pins",
        "en": "24–48 pins"
      },
      {
        "key": "cantilever",
        "zh": "懸臂式探針卡",
        "en": "Cantilever Probe Card"
      },
      {
        "key": "scrub",
        "zh": "針跡（Scrub Mark）較大",
        "en": "Larger scrub marks"
      },
      {
        "key": "wbPad",
        "zh": "傳統打線焊墊（Wire-Bond Pad）",
        "en": "Perimeter wire-bond pads"
      },
      {
        "key": "pitchC",
        "zh": "用於周邊排列焊墊，細節距產品適用節距 ≥ 30–40 µm",
        "en": "Fine-pitch versions reach ≥ 30–40 µm pitch"
      },
      {
        "key": "pinsC",
        "zh": "數百至數千針",
        "en": "Hundreds to a few thousand pins"
      },
      {
        "key": "vertName",
        "zh": "垂直式與彈簧針探針卡",
        "en": "Vertical"
      },
      {
        "key": "pogo",
        "zh": "彈簧針探針卡",
        "en": "Pogo-Pin Probe Card"
      },
      {
        "key": "buckled",
        "zh": "垂直微屈曲探針",
        "en": "Vertically buckled needles"
      },
      {
        "key": "flipBump",
        "zh": "C4 覆晶凸塊",
        "en": "C4 solder bumps"
      },
      {
        "key": "pitchV",
        "zh": "70–150 µm",
        "en": "70–150 µm"
      },
      {
        "key": "pinsV",
        "zh": "5,000–30,000+ pins",
        "en": "5,000–30,000+ pins"
      },
      {
        "key": "memsName",
        "zh": "MEMS 微機電薄膜探針卡",
        "en": "Fine-Pitch MEMS Probe Card"
      },
      {
        "key": "memsNeedle",
        "zh": "微影電鑄微機電探針",
        "en": "MEMS micro-needles"
      },
      {
        "key": "ubump",
        "zh": "微凸塊針測",
        "en": "Micro-bump KGD probing"
      },
      {
        "key": "pitchM",
        "zh": "20–55 µm",
        "en": "20–55 µm"
      },
      {
        "key": "pinsM",
        "zh": "30,000–100,000+ pins",
        "en": "30,000–100,000+ pins"
      },
      {
        "key": "preBond",
        "zh": "混合鍵合前 KGD 測試",
        "en": "Pre-Bond KGD"
      },
      {
        "key": "bondPad",
        "zh": "< 10 µm 混合鍵合銅墊",
        "en": "< 10 µm Cu hybrid bond pads"
      },
      {
        "key": "noProbe",
        "zh": "直接下針刮傷",
        "en": "Direct needle probing"
      },
      {
        "key": "prohibited",
        "zh": "禁止",
        "en": "strictly prohibited"
      },
      {
        "key": "sacrificial",
        "zh": "專用犧牲測試墊",
        "en": "Dedicated sacrificial probe pads"
      },
      {
        "key": "bist",
        "zh": "內建自我測試",
        "en": "MBIST / LBIST"
      }
    ]
  },
  {
    "chapterId": "ch19",
    "headingZh": "WAT：製程的成績單",
    "headingEn": "WAT: the report card of the process",
    "type": "pictorial",
    "draw": "watKeys",
    "phone": "14.8 12.8 90.4 91 + 134 18 199 41;16.8 125 283 162;301 125 322 162;16.8 302.8 202.4 91.7;v 234.8 302.8 218.4 91.7;v 468.8 302.8 154.4 91.7",
    "phoneEn": "14.8 12.8 90.4 91;133.5 18 316 41;16.8 125 283 162;301 125 322 162;16.8 302.8 202.4 135.2;v 234.8 302.8 218.4 135.2;v 468.8 302.8 154.4 135.2",
    "captionZh": "切割道上的測試鍵（正文舉例）與 WAT 量測的參數",
    "captionEn": "Examples of test keys in the scribe line and the parameters WAT measures",
    "labels": [
      {
        "key": "scribe",
        "zh": "切割道",
        "en": "Scribe lines"
      },
      {
        "key": "dies",
        "zh": "晶粒",
        "en": "Dies"
      },
      {
        "key": "keys",
        "zh": "測試鍵（Test Key）",
        "en": "Test keys"
      },
      {
        "key": "kTr",
        "zh": "單獨的電晶體",
        "en": "Individual transistors"
      },
      {
        "key": "kR",
        "zh": "電阻",
        "en": "Resistors"
      },
      {
        "key": "kC",
        "zh": "電容",
        "en": "Capacitors"
      },
      {
        "key": "kVia",
        "zh": "一長串的導通孔",
        "en": "Long chains of vias"
      },
      {
        "key": "probes",
        "zh": "探針",
        "en": "Probes"
      },
      {
        "key": "pTr",
        "zh": "電晶體的 Vt、導通電流、漏電流",
        "en": "Transistor Vt, drive current and leakage current"
      },
      {
        "key": "pRC",
        "zh": "電阻、接觸電阻、電容",
        "en": "Resistance, contact resistance and capacitance"
      },
      {
        "key": "reflect",
        "zh": "反映了製程的結果",
        "en": "Reflect the results of the process"
      },
      {
        "key": "shift1",
        "zh": "線寬、膜厚",
        "en": "Whether line widths, film thicknesses"
      },
      {
        "key": "shift2",
        "zh": "和摻雜濃度有沒有偏移",
        "en": "and doping concentrations have shifted"
      },
      {
        "key": "gate",
        "zh": "WAT 不合格的晶圓，通常不會出貨",
        "en": "Wafers that fail WAT are usually not shipped"
      },
      {
        "key": "notProduct",
        "zh": "WAT 測的是測試鍵，不是產品電路本身",
        "en": "WAT tests the test keys, not the product circuits themselves"
      }
    ]
  }
];
