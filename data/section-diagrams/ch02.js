// ch02 的段落示意圖規格：章節頁只載入本章這一檔（section-diagrams.js 的 loadSectionDiagrams）。
// 規則與查核方式見 data/section-diagrams.js 開頭；全部章節的彙總陣列也在該檔，供檢查腳本使用。
export const SECTION_DIAGRAMS = [
  {
    "chapterId": "ch02",
    "headingZh": "摻雜：N 型與 P 型",
    "headingEn": "Doping: N-type and P-type",
    "type": "pictorial",
    "draw": "dopingLattice",
    "captionZh": "平面鍵結簡化示意，實際晶格是立體的；雜質比例未按實際。",
    "captionEn": "Simplified flat bond sketch; dopant ratio not to scale.",
    "labels": [
      {
        "key": "atomSi",
        "zh": "矽",
        "en": "Si"
      },
      {
        "key": "atomP",
        "zh": "磷",
        "en": "P"
      },
      {
        "key": "atomB",
        "zh": "硼",
        "en": "B"
      },
      {
        "key": "hole",
        "zh": "電洞",
        "en": "hole"
      },
      {
        "key": "pure",
        "zh": "純矽",
        "en": "Pure silicon"
      },
      {
        "key": "pureNone",
        "zh": "未加入其他元素",
        "en": "No other element added",
        "from": "figure"
      },
      {
        "key": "pureFour",
        "zh": "矽原子最外層有四個電子",
        "en": "Silicon atom has four outer electrons",
        "from": "figure"
      },
      {
        "key": "purePoor",
        "zh": "導電能力很差",
        "en": "Conducts poorly"
      },
      {
        "key": "nType",
        "zh": "N 型",
        "en": "N-type"
      },
      {
        "key": "nAdd",
        "zh": "加入磷或砷",
        "en": "Phosphorus or arsenic added",
        "from": "figure"
      },
      {
        "key": "nFive",
        "zh": "雜質最外層有五個電子",
        "en": "Impurity has five outer electrons",
        "from": "figure"
      },
      {
        "key": "nFree",
        "zh": "多出可自由移動的電子",
        "en": "One extra electron moves freely",
        "from": "figure"
      },
      {
        "key": "pType",
        "zh": "P 型",
        "en": "P-type"
      },
      {
        "key": "pAdd",
        "zh": "加入硼",
        "en": "Boron added",
        "from": "figure"
      },
      {
        "key": "pThree",
        "zh": "雜質最外層有三個電子",
        "en": "Impurity has three outer electrons",
        "from": "figure"
      },
      {
        "key": "pHole",
        "zh": "少一個電子，留下電洞",
        "en": "One electron missing leaves a hole",
        "from": "figure"
      }
    ]
  },
  {
    "chapterId": "ch02",
    "headingZh": "NMOS、PMOS 與 CMOS",
    "headingEn": "NMOS, PMOS and CMOS",
    "type": "pictorial",
    "draw": "cmosWells",
    "phone": "14.5 8 343 239;384.5 7 241 239",
    "phoneEn": "14.5 8 343 267;384.5 7 241 268",
    "captionZh": "同一片晶圓上的 P 井與 N 井，以及輪流遮蔽、分區佈植。",
    "captionEn": "P-wells and N-wells on one wafer, and how masking lets each region be implanted.",
    "labels": [
      {
        "key": "sameWafer",
        "zh": "同一片晶圓",
        "en": "On the same wafer"
      },
      {
        "key": "nmos",
        "zh": "NMOS",
        "en": "NMOS"
      },
      {
        "key": "pmos",
        "zh": "PMOS",
        "en": "PMOS"
      },
      {
        "key": "pWell",
        "zh": "P 型區域（P 井）",
        "en": "P-type regions (P-wells)"
      },
      {
        "key": "nWell",
        "zh": "N 型區域（N 井）",
        "en": "N-type regions (N-wells)"
      },
      {
        "key": "nType",
        "zh": "N 型",
        "en": "N-type"
      },
      {
        "key": "pType",
        "zh": "P 型",
        "en": "P-type"
      },
      {
        "key": "nmosCarrier",
        "zh": "靠電子導電",
        "en": "Conducts with electrons"
      },
      {
        "key": "nmosOn",
        "zh": "閘極加高電壓時打開",
        "en": "turns on when the gate voltage is high"
      },
      {
        "key": "pmosCarrier",
        "zh": "靠電洞導電",
        "en": "Conducts with holes"
      },
      {
        "key": "pmosOn",
        "zh": "閘極加低電壓時打開",
        "en": "turns on when the gate voltage is low"
      },
      {
        "key": "resist",
        "zh": "光阻",
        "en": "Resist",
        "from": "figure"
      },
      {
        "key": "repeat",
        "zh": "多次的微影和離子佈植",
        "en": "Several rounds of lithography and ion implantation"
      },
      {
        "key": "separately",
        "zh": "分別處理不同區域",
        "en": "to treat each region separately"
      }
    ]
  },
  {
    "chapterId": "ch02",
    "headingZh": "從電晶體到晶片",
    "headingEn": "From transistors to a chip",
    "phone": "14.5 8 232 390;280 8 344 374",
    "captionZh": "從電晶體、邏輯閘、運算電路到以金屬導線連成晶片。",
    "captionEn": "From transistors to logic gates and circuits, then wired into a chip.",
    "type": "pictorial",
    "draw": "transistorsToChip",
    "labels": [
      {
        "key": "tr",
        "zh": "電晶體",
        "en": "Transistors"
      },
      {
        "key": "gate",
        "zh": "邏輯閘",
        "en": "Logic gate"
      },
      {
        "key": "circuit",
        "zh": "運算電路",
        "en": "Computing circuits"
      },
      {
        "key": "chip",
        "zh": "晶片",
        "en": "Chip"
      },
      {
        "key": "fewTr",
        "zh": "幾個電晶體組成一個邏輯閘",
        "en": "A few transistors make a logic gate"
      },
      {
        "key": "manyG",
        "zh": "許多邏輯閘組成運算電路",
        "en": "Many logic gates make computing circuits"
      },
      {
        "key": "wire",
        "zh": "用好幾層金屬導線把它們連起來",
        "en": "Several layers of metal wiring connect them all"
      },
      {
        "key": "twoStages",
        "zh": "晶圓廠的工作可以分成兩大段",
        "en": "The work of a fab falls into two big stages"
      },
      {
        "key": "si",
        "zh": "矽",
        "en": "Silicon"
      },
      {
        "key": "feol",
        "zh": "FEOL",
        "en": "FEOL"
      },
      {
        "key": "feolD",
        "zh": "先在矽的表面做出電晶體",
        "en": "First build the transistors at the surface of the silicon"
      },
      {
        "key": "beol",
        "zh": "BEOL",
        "en": "BEOL"
      },
      {
        "key": "beolD",
        "zh": "再在上方一層一層蓋出金屬導線",
        "en": "Then build the metal wiring above them layer by layer"
      }
    ]
  },
  {
    "chapterId": "ch02",
    "headingZh": "微縮：越做越小",
    "headingEn": "Scaling: making it smaller and smaller",
    "captionZh": "電晶體微縮的好處、漏電問題與結構走向立體的因果。",
    "captionEn": "Why shrinking transistors led to leakage and a three-dimensional structure.",
    "type": "pictorial",
    "draw": "shrinkWhy",
    "sourcedNumbers": true,
    "sourceZh": "「大約每兩年增加一倍」照本段正文寫；右格的電晶體數正好是左格的兩倍、每顆面積一半，只是示意。",
    "sourceEn": "The doubling every two years is worded as in this section. The right square holds exactly twice as many transistors, each at half the area, as a sketch.",
    "labels": [
      {
        "key": "moore",
        "zh": "摩爾定律",
        "en": "Moore's law"
      },
      {
        "key": "double",
        "zh": "晶片上的電晶體數量大約每兩年增加一倍",
        "en": "The number of transistors on a chip roughly doubled every two years"
      },
      {
        "key": "small",
        "zh": "電晶體越小，就能做得越快、越省電",
        "en": "Smaller transistors can be faster and use less power"
      },
      {
        "key": "more",
        "zh": "同一面積放進更多電晶體",
        "en": "More of them fit in the same area"
      },
      {
        "key": "cost",
        "zh": "每個電晶體的成本也更低",
        "en": "Each transistor costs less"
      },
      {
        "key": "past",
        "zh": "縮小到一定程度後",
        "en": "Shrink past a certain point"
      },
      {
        "key": "control",
        "zh": "閘極越來越難完全控制通道",
        "en": "The gate finds it harder and harder to fully control the channel"
      },
      {
        "key": "leak",
        "zh": "關掉時仍有電流漏過去",
        "en": "Current keeps leaking through even when the transistor is off"
      },
      {
        "key": "faucet",
        "zh": "水龍頭關不緊",
        "en": "Like a faucet that will not shut tight"
      },
      {
        "key": "solve",
        "zh": "為了解決這個問題",
        "en": "To solve this"
      },
      {
        "key": "to3d",
        "zh": "從平面走向立體",
        "en": "From planar to three-dimensional"
      },
      {
        "key": "planar",
        "zh": "平面",
        "en": "Planar"
      },
      {
        "key": "threeD",
        "zh": "立體",
        "en": "Three-dimensional"
      }
    ]
  },
  {
    "chapterId": "ch02",
    "headingZh": "定量物理定律與 3D 製程視窗",
    "headingEn": "Quantitative Governing Laws & 3D Process Windows",
    "foldTables": true,
    "foldSection": true,
    "type": "pictorial",
    "draw": "swingScale",
    "sourcedNumbers": true,
    "sourceZh": "次臨界擺幅數值出自本段表格，是典型範圍，不是單一元件的量測值；刻度尺從 55 到 125 mV/dec 線性排列，不印刻度。上方曲線的斜率用同一組數值，範圍取中間值。",
    "sourceEn": "Subthreshold swing values come from the table in this section: typical ranges, not measurements of one device. The scale runs linearly from 55 to 125 mV/dec without printed ticks. The curves above use the same values for their slopes, taking the middle of each range.",
    "phone": "14 10 255 296;281.2 39.2 343.6 542.8;14.5 315 255 267.6",
    "captionZh": "三大元件物理定律，以及次臨界擺幅的數值位置",
    "captionEn": "Three device physics laws, and where the subthreshold swing values fall",
    "labels": [
      {
        "key": "root",
        "zh": "元件物理定量定律",
        "en": "Quantitative device physics laws",
        "from": "figure"
      },
      {
        "key": "b1",
        "zh": "本質載子熱激發定律",
        "en": "Intrinsic carrier thermal law",
        "from": "figure"
      },
      {
        "key": "l1",
        "zh": "壓低堆疊接面溫度",
        "en": "Cap junction temperature in stacks",
        "from": "figure"
      },
      {
        "key": "b2",
        "zh": "次臨界擺幅極限",
        "en": "Subthreshold swing limit",
        "from": "figure"
      },
      {
        "key": "l2",
        "zh": "催生 GAA 奈米片",
        "en": "Drove the move to GAA nanosheets",
        "from": "figure"
      },
      {
        "key": "b3",
        "zh": "量子穿隧閘極漏電",
        "en": "Quantum tunneling gate leakage",
        "from": "figure"
      },
      {
        "key": "l3",
        "zh": "改用高介電材料",
        "en": "Switch to high-k dielectric",
        "from": "figure"
      },
      {
        "key": "unit",
        "zh": "mV/dec",
        "en": "mV/dec"
      },
      {
        "key": "v596",
        "zh": "59.6",
        "en": "59.6"
      },
      {
        "key": "limit",
        "zh": "熱電子發射極限",
        "en": "Thermionic limit"
      },
      {
        "key": "k300",
        "zh": "300 K",
        "en": "at 300 K"
      },
      {
        "key": "gaa",
        "zh": "GAA 奈米片",
        "en": "GAA"
      },
      {
        "key": "vGaa",
        "zh": "62–65",
        "en": "62–65"
      },
      {
        "key": "fin",
        "zh": "FinFET",
        "en": "FinFET"
      },
      {
        "key": "vFin",
        "zh": "~70",
        "en": "~70"
      },
      {
        "key": "planar",
        "zh": "平面短通道",
        "en": "Short-channel planar"
      },
      {
        "key": "vPlanar",
        "zh": "95–120",
        "en": "95–120"
      },
      {
        "key": "leak",
        "zh": "漏電",
        "en": "Leakage"
      },
      {
        "key": "worse",
        "zh": "惡化",
        "en": "Degrades"
      },
      {
        "key": "axLog",
        "zh": "log",
        "en": "log"
      },
      {
        "key": "axI",
        "zh": "I",
        "en": "I"
      },
      {
        "key": "axD",
        "zh": "d",
        "en": "d"
      },
      {
        "key": "axV",
        "zh": "V",
        "en": "V"
      },
      {
        "key": "axGs",
        "zh": "gs",
        "en": "gs"
      }
    ]
  },
  {
    "chapterId": "ch02",
    "headingZh": "半導體能隙、Multi-Vt 與功耗概覽",
    "headingEn": "Bandgap, Multi-Vt & Power Overview",
    "foldTables": true,
    "foldSection": true,
    "type": "pictorial",
    "draw": "bandgapBars",
    "sourcedNumbers": true,
    "sourceZh": "能隙數值出自本段表格，是室溫的典型值；長條從 0 eV 起按比例。能帶圖的兩個能隙同比例，電流曲線與電路為示意。",
    "sourceEn": "Bandgap values come from the table in this section and are typical room-temperature values. Bars start at 0 eV and are to scale. The two gaps in the band sketch share one scale. The current curves and the circuit are schematic.",
    "phone": "14 10 342 246;370.5 4.5 255 264.2;14.5 279.7 301 314.4;324.5 279.7 301 314.4",
    "captionZh": "五種半導體的能隙，以及三類主題的重點",
    "captionEn": "Bandgaps of five semiconductors, and key points of the three topics",
    "labels": [
      {
        "key": "eg",
        "zh": "能隙",
        "en": "Bandgap"
      },
      {
        "key": "rt",
        "zh": "室溫（300 K）",
        "en": "Room-Temperature (300 K)"
      },
      {
        "key": "ev",
        "zh": "eV",
        "en": "eV"
      },
      {
        "key": "ge",
        "zh": "Ge",
        "en": "Ge"
      },
      {
        "key": "si",
        "zh": "Si",
        "en": "Si"
      },
      {
        "key": "gaas",
        "zh": "GaAs",
        "en": "GaAs"
      },
      {
        "key": "sic",
        "zh": "4H-SiC",
        "en": "4H-SiC"
      },
      {
        "key": "gan",
        "zh": "GaN",
        "en": "GaN"
      },
      {
        "key": "v066",
        "zh": "0.66",
        "en": "0.66"
      },
      {
        "key": "v112",
        "zh": "1.12",
        "en": "1.12"
      },
      {
        "key": "v142",
        "zh": "1.42",
        "en": "1.42"
      },
      {
        "key": "v326",
        "zh": "3.26",
        "en": "3.26"
      },
      {
        "key": "v34",
        "zh": "3.4",
        "en": "3.4"
      },
      {
        "key": "siUse",
        "zh": "矽主導主流數位 CMOS",
        "en": "Si powers mainstream CMOS"
      },
      {
        "key": "power",
        "zh": "高壓電動車與 AI 伺服器電源轉換",
        "en": "EV traction and AI server power electronics"
      },
      {
        "key": "c1",
        "zh": "能隙與載子遷移率",
        "en": "Bandgap & carrier mobility",
        "from": "figure"
      },
      {
        "key": "c1a",
        "zh": "能隙決定耐溫與耐壓極限",
        "en": "Bandgap sets heat and voltage limits",
        "from": "figure"
      },
      {
        "key": "c1b",
        "zh": "遷移率決定導通速度",
        "en": "Mobility sets conduction speed",
        "from": "figure"
      },
      {
        "key": "c2",
        "zh": "多重臨界電壓與次臨界擺幅",
        "en": "Multi-Vt & subthreshold swing",
        "from": "figure"
      },
      {
        "key": "c2a",
        "zh": "ULVT、LVT、SVT、HVT",
        "en": "ULVT, LVT, SVT, HVT flavors",
        "from": "figure"
      },
      {
        "key": "c2b",
        "zh": "擺幅有室溫熱離子發射極限",
        "en": "Swing has a room-temperature thermionic limit",
        "from": "figure"
      },
      {
        "key": "c2c",
        "zh": "降低 Vt 提速，但漏電暴增",
        "en": "Lower Vt: faster, but leakage soars",
        "from": "figure"
      },
      {
        "key": "c2d",
        "zh": "改用功函數金屬與偶極調 Vt",
        "en": "Tune Vt with work-function metal and dipoles",
        "from": "figure"
      },
      {
        "key": "ioff",
        "zh": "待機次臨界漏電流",
        "en": "standby subthreshold leakage"
      },
      {
        "key": "c3",
        "zh": "CMOS 功耗分量與對策",
        "en": "CMOS power terms & countermeasures",
        "from": "figure"
      },
      {
        "key": "c3a",
        "zh": "動態切換功耗",
        "en": "Dynamic switching power",
        "from": "figure"
      },
      {
        "key": "c3an",
        "zh": "與電壓平方成正比",
        "en": "Scales with supply voltage squared",
        "from": "figure"
      },
      {
        "key": "c3b",
        "zh": "瞬間短路功耗",
        "en": "Short-circuit power",
        "from": "figure"
      },
      {
        "key": "c3c",
        "zh": "靜態漏電功耗",
        "en": "Static leakage power",
        "from": "figure"
      },
      {
        "key": "c3cn",
        "zh": "次臨界、閘極與接面漏電",
        "en": "Subthreshold, gate and junction leakage",
        "from": "figure"
      },
      {
        "key": "c3d",
        "zh": "HKMG 與 GAA 壓制漏電",
        "en": "HKMG and GAA suppress leakage",
        "from": "figure"
      }
    ]
  },
  {
    "chapterId": "ch02",
    "headingZh": "現場異常徵兆與跨站根因排查",
    "headingEn": "Fab Failure Signatures & Root-Cause Diagnostics",
    "foldTables": true,
    "type": "branch",
    "tone": "risk",
    "foldSection": true,
    "captionZh": "三類元件物理失效與對應的防堵對策。",
    "captionEn": "Three device-physics failure scenarios and their countermeasures.",
    "root": {
      "zh": "元件物理三類失效",
      "en": "Device-physics failure scenarios"
    },
    "branches": [
      {
        "art": "diblLeak",
        "leafArt": "wrapGate",
        "zh": "DIBL 與關態漏電失控",
        "en": "DIBL and off-state leakage spikes",
        "leafZh": "轉向 FinFET 或 GAA",
        "leafEn": "Move to FinFET or GAA nanosheets"
      },
      {
        "art": "rdfMismatch",
        "leafArt": "undopedPair",
        "zh": "SRAM 失配讀寫失效",
        "en": "SRAM bitcell flips from mismatch",
        "leafZh": "無摻雜通道與\u200b細晶粒功函數金屬",
        "leafEn": "Undoped channels, fine-grain metal gates"
      },
      {
        "art": "gidlLatch",
        "leafArt": "guardRing",
        "zh": "GIDL 與寄生閂鎖燒毀",
        "en": "GIDL and latch-up burnout",
        "leafZh": "緩解邊緣電場並加保護環",
        "leafEn": "Relax peak fields, add guard rings"
      }
    ]
  },
  {
    "chapterId": "ch02",
    "headingZh": "半導體：可以控制的導體",
    "headingEn": "Semiconductors: conductors you can control",
    "type": "pictorial",
    "draw": "semiControl",
    "phone": "14.5 8 328 152;v 370.5 4.5 255 180;14.5 197 303 121.5;322.5 217.5 303 101",
    "phoneEn": "14.5 8 328 181;v 370.5 4.5 255 180;14.5 205 303 121.5;322.5 225.5 303 101",
    "captionZh": "介於金屬與玻璃之間、可以被控制，以及為什麼用矽",
    "captionEn": "Between metal and glass, and controllable; why silicon is the main material",
    "labels": [
      {
        "key": "glass",
        "zh": "玻璃",
        "en": "Glass"
      },
      {
        "key": "glassNote",
        "zh": "幾乎不導電",
        "en": "Hardly conducts at all"
      },
      {
        "key": "semi",
        "zh": "半導體",
        "en": "Semiconductors"
      },
      {
        "key": "between",
        "zh": "介於兩者之間",
        "en": "Sit in between"
      },
      {
        "key": "metal",
        "zh": "金屬",
        "en": "Metals"
      },
      {
        "key": "metalNote",
        "zh": "很容易導電",
        "en": "Conduct electricity easily"
      },
      {
        "key": "control",
        "zh": "導電能力可以被控制",
        "en": "Their conductivity can be controlled"
      },
      {
        "key": "dope",
        "zh": "加入少量的其他元素",
        "en": "Adding small amounts of other elements"
      },
      {
        "key": "volt",
        "zh": "施加電壓",
        "en": "Applying a voltage"
      },
      {
        "key": "siMain",
        "zh": "矽是最主要的半導體材料",
        "en": "Silicon is the main semiconductor material"
      },
      {
        "key": "abundant",
        "zh": "地球上的含量非常豐富",
        "en": "Extremely abundant on Earth"
      },
      {
        "key": "sand",
        "zh": "沙子的主要成分就是矽的氧化物",
        "en": "Sand is mostly silicon oxide"
      },
      {
        "key": "sio2",
        "zh": "二氧化矽",
        "en": "Silicon dioxide"
      },
      {
        "key": "si",
        "zh": "矽",
        "en": "Silicon"
      },
      {
        "key": "insulator",
        "zh": "品質很好的絕緣層",
        "en": "A high-quality insulator"
      },
      {
        "key": "useful",
        "zh": "製程上非常好用",
        "en": "Very useful in manufacturing"
      }
    ]
  }
];
