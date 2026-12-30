// ch24 的段落示意圖規格：章節頁只載入本章這一檔（section-diagrams.js 的 loadSectionDiagrams）。
// 規則與查核方式見 data/section-diagrams.js 開頭；全部章節的彙總陣列也在該檔，供檢查腳本使用。
export const SECTION_DIAGRAMS = [
  {
    "chapterId": "ch24",
    "headingZh": "DRAM 為什麼要刷新",
    "headingEn": "Why DRAM needs refresh",
    "type": "pictorial",
    "draw": "dramRefresh",
    "captionZh": "DRAM 電容漏電，需定期刷新、通常每幾十毫秒一輪",
    "captionEn": "DRAM capacitors leak; data is typically refreshed every few tens of milliseconds",
    "labels": [
      {
        "key": "s0",
        "zh": "電容存放電荷",
        "en": "Capacitors store charge",
        "from": "figure"
      },
      {
        "key": "s1",
        "zh": "電容慢慢漏電",
        "en": "Capacitors slowly leak",
        "from": "figure"
      },
      {
        "key": "n1",
        "zh": "溫度越高漏電越快",
        "en": "Faster leakage at higher temperature",
        "from": "figure"
      },
      {
        "key": "s2",
        "zh": "讀出每一列資料",
        "en": "Read out every row",
        "from": "figure"
      },
      {
        "key": "n2",
        "zh": "由記憶體控制器執行",
        "en": "Done by the memory controller",
        "from": "figure"
      },
      {
        "key": "s3",
        "zh": "寫回補充電荷",
        "en": "Write back, replacing lost charge",
        "from": "figure"
      },
      {
        "key": "center",
        "zh": "定期刷新",
        "en": "Regular refresh",
        "from": "figure"
      },
      {
        "key": "cap",
        "zh": "電容",
        "en": "Capacitors"
      },
      {
        "key": "charge",
        "zh": "電荷",
        "en": "Charge"
      },
      {
        "key": "time",
        "zh": "時間",
        "en": "Time"
      },
      {
        "key": "more",
        "zh": "刷新的頻率通常要提高",
        "en": "Refresh usually has to happen more often"
      },
      {
        "key": "lost",
        "zh": "避免資料消失",
        "en": "So the data is not lost"
      },
      {
        "key": "ctrl",
        "zh": "記憶體控制器",
        "en": "Memory controller"
      },
      {
        "key": "noAccess",
        "zh": "刷新期間記憶體無法正常存取",
        "en": "During refresh, the memory cannot be accessed normally"
      }
    ]
  },
  {
    "chapterId": "ch24",
    "headingZh": "NAND Flash 的脾氣",
    "headingEn": "The quirks of NAND flash",
    "type": "pictorial",
    "draw": "nandStates",
    "captionZh": "每單元位元數越多，耐用度越低、ECC 需求越高",
    "captionEn": "Why storing more bits per cell lowers endurance and needs stronger ECC",
    "labels": [
      {
        "key": "s0",
        "zh": "每單元存的位元越多",
        "en": "More bits stored per cell",
        "from": "figure"
      },
      {
        "key": "s1",
        "zh": "要分辨的電荷狀態越多",
        "en": "More charge states to tell apart",
        "from": "figure"
      },
      {
        "key": "s2",
        "zh": "彼此的間隔越窄",
        "en": "Narrower gaps between them",
        "from": "figure"
      },
      {
        "key": "s3",
        "zh": "可抹寫次數越少",
        "en": "Cells can be erased fewer times",
        "from": "figure"
      },
      {
        "key": "n3",
        "zh": "需要的 ECC 也越強",
        "en": "And stronger ECC is needed",
        "from": "figure"
      },
      {
        "key": "xq",
        "zh": "電荷",
        "en": "Charge"
      },
      {
        "key": "yc",
        "zh": "單元",
        "en": "Cells"
      },
      {
        "key": "slc",
        "zh": "SLC",
        "en": "SLC"
      },
      {
        "key": "mlc",
        "zh": "MLC",
        "en": "MLC"
      },
      {
        "key": "tlc",
        "zh": "TLC",
        "en": "TLC"
      },
      {
        "key": "qlc",
        "zh": "QLC",
        "en": "QLC"
      }
    ]
  },
  {
    "chapterId": "ch24",
    "headingZh": "每一顆晶片都不一樣",
    "headingEn": "Every chip is different",
    "type": "pictorial",
    "captionZh": "測試時寫入熔絲的資料，讓韌體為每顆晶片設定電壓與頻率",
    "captionEn": "Fuse data written at test lets firmware set each chip's voltage and frequency",
    "phone": "13 11 298 277;v314 11 312 277",
    "phoneEn": "13 11 298 308;v314 11 312 308",
    "draw": "chipTuning",
    "labels": [
      {
        "key": "s0",
        "zh": "製程變異",
        "en": "Process variation",
        "from": "figure"
      },
      {
        "key": "n0",
        "zh": "速度和漏電不完全相同",
        "en": "Speed and leakage differ slightly",
        "from": "figure"
      },
      {
        "key": "s1",
        "zh": "測試時寫入熔絲",
        "en": "Written into fuses during test",
        "from": "figure"
      },
      {
        "key": "n1",
        "zh": "特性或校正值",
        "en": "Characteristics or calibration values",
        "from": "figure"
      },
      {
        "key": "s2",
        "zh": "韌體開機時讀取",
        "en": "Firmware reads them at boot",
        "from": "figure"
      },
      {
        "key": "s3",
        "zh": "設定電壓和頻率",
        "en": "Sets voltage and frequency",
        "from": "figure"
      },
      {
        "key": "n3",
        "zh": "每顆晶片最適合的值",
        "en": "The most suitable for each chip",
        "from": "figure"
      },
      {
        "key": "speed",
        "zh": "速度",
        "en": "Speed"
      },
      {
        "key": "volt",
        "zh": "電壓",
        "en": "Voltage"
      },
      {
        "key": "freq",
        "zh": "頻率",
        "en": "Frequency"
      }
    ]
  },
  {
    "chapterId": "ch24",
    "headingZh": "Errata 與晶片改版",
    "headingEn": "Errata and chip revisions",
    "type": "pictorial",
    "draw": "steppingLayers",
    "captionZh": "Stepping 字母與數字改版各改到哪幾層（依公司而定）",
    "captionEn": "Letter vs number steppings: which layers change (rules vary by company)",
    "labels": [
      {
        "key": "letter",
        "zh": "字母改變",
        "en": "A letter change"
      },
      {
        "key": "letterDo",
        "zh": "代表底層的電晶體也有修改",
        "en": "Means the transistors at the bottom were also changed"
      },
      {
        "key": "remade",
        "zh": "需要重做大部分光罩",
        "en": "Most masks had to be remade"
      },
      {
        "key": "number",
        "zh": "數字改變",
        "en": "A number change"
      },
      {
        "key": "numberDo",
        "zh": "代表只修改上層的金屬導線",
        "en": "Means only the upper metal wiring was changed"
      },
      {
        "key": "fewMasks",
        "zh": "只要修改上層幾道金屬層的光罩",
        "en": "Changing just the masks of a few upper metal layers"
      },
      {
        "key": "spare",
        "zh": "備用的邏輯閘",
        "en": "Spare logic gates"
      },
      {
        "key": "connect",
        "zh": "把這些備用閘接進電路",
        "en": "Connect these spare gates into the circuit"
      },
      {
        "key": "transistors",
        "zh": "底層的電晶體",
        "en": "The transistors at the bottom"
      },
      {
        "key": "metal",
        "zh": "上層的金屬導線",
        "en": "Upper metal wiring"
      },
      {
        "key": "masks",
        "zh": "光罩",
        "en": "Masks"
      },
      {
        "key": "transMasks",
        "zh": "底層電晶體的光罩",
        "en": "The masks for the transistor layers at the bottom are"
      },
      {
        "key": "mostMasks",
        "zh": "最多、最貴",
        "en": "the most numerous and most expensive"
      },
      {
        "key": "longest",
        "zh": "製程時間也最長",
        "en": "and those layers take the longest to process"
      },
      {
        "key": "park",
        "zh": "先把一些晶圓停在金屬層之前等待",
        "en": "Park some wafers just before the metal layers"
      },
      {
        "key": "arrive",
        "zh": "修正版光罩一到就繼續生產",
        "en": "Production can continue as soon as the fixed masks arrive"
      },
      {
        "key": "save",
        "zh": "可以省下大量的成本和時間",
        "en": "Saves a great deal of cost and time"
      },
      {
        "key": "vary",
        "zh": "實際規則依各公司而定",
        "en": "The actual rules vary from company to company"
      }
    ]
  },
  {
    "chapterId": "ch24",
    "headingZh": "現場異常徵兆與跨站根因排查",
    "headingEn": "Fab Failure Signatures & Root-Cause Diagnostics",
    "foldTables": true,
    "type": "branch",
    "foldSection": true,
    "captionZh": "製程物理與軟韌體失配的異常與防堵對策",
    "captionEn": "Silicon-firmware mismatch failures and their countermeasures",
    "root": {
      "zh": "製程物理與軟韌體失配",
      "en": "Silicon-firmware mismatch"
    },
    "branches": [
      {
        "zh": "瞬間壓降當機",
        "en": "Transient voltage-droop crash",
        "leafZh": "自適應時脈週期延長",
        "leafEn": "Adaptive clock stretching",
        "art": "droopMiss",
        "leafArt": "stretchPeriod"
      },
      {
        "zh": "靜默資料損毀",
        "en": "Silent data corruption",
        "leafZh": "加入餘數檢查碼",
        "leafEn": "Add residue arithmetic checks",
        "art": "wrongSum",
        "leafArt": "residueCheck"
      },
      {
        "zh": "讀取干擾掉資料",
        "en": "Read-disturb data loss",
        "leafZh": "背景搬移至新區塊",
        "leafEn": "Background data relocation",
        "art": "readDisturb",
        "leafArt": "blockCopy"
      }
    ],
    "tone": "risk"
  },
  {
    "chapterId": "ch24",
    "headingZh": "硬體與韌體協同設計主題",
    "headingEn": "Hardware–Firmware Design Topics",
    "foldTables": true,
    "type": "pictorial",
    "foldSection": true,
    "captionZh": "六個軟硬體協同設計主題，依記憶體、電壓時序與堆疊熱分組",
    "captionEn": "Six hardware–firmware topics grouped by memory, voltage/timing and stack heat.",
    "phone": "150 12 340 24;29 45 171 137 + 242 45 156 137;444 45 164 137;47 210 340 24;29 243 171 137 + 242 243 156 137;428 210 196 186",
    "phoneEn": "150 12 340 24;29 45 171 167 + 242 45 156 167;444 45 164 167;47 240 340 24;29 273 171 167 + 242 273 156 167;428 240 196 216",
    "draw": "coDesignTiles",
    "labels": [
      {
        "key": "g0",
        "zh": "記憶體資料完整性",
        "en": "Memory data integrity",
        "from": "figure"
      },
      {
        "key": "g1",
        "zh": "電壓與時序",
        "en": "Voltage and timing",
        "from": "figure"
      },
      {
        "key": "g2",
        "zh": "立體堆疊熱與排程",
        "en": "Stack thermal and scheduling",
        "from": "figure"
      },
      {
        "key": "t0",
        "zh": "DRAM 溫度相依刷新與錘擊防護",
        "en": "Temperature-dependent DRAM refresh, Row Hammer",
        "from": "figure"
      },
      {
        "key": "n0",
        "zh": "依料號設定刷新、TRR／PRAC",
        "en": "Part-specific refresh; TRR / PRAC",
        "from": "figure"
      },
      {
        "key": "t1",
        "zh": "軟錯誤與多層錯誤更正碼",
        "en": "Soft errors and multi-tier ECC",
        "from": "figure"
      },
      {
        "key": "n1",
        "zh": "多層 ECC 與記憶體巡檢",
        "en": "Layered ECC plus memory scrubbing",
        "from": "figure"
      },
      {
        "key": "t2",
        "zh": "NAND 快閃轉換層與壽命管理",
        "en": "NAND flash translation layer (FTL)",
        "from": "figure"
      },
      {
        "key": "n2",
        "zh": "耗損平均、讀取重試與 LDPC",
        "en": "Wear leveling, read retry, LDPC",
        "from": "figure"
      },
      {
        "key": "t3",
        "zh": "製程角、自適應電壓與老化補償",
        "en": "PVT corners, AVS/DVFS, aging guardband",
        "from": "figure"
      },
      {
        "key": "n3",
        "zh": "eFuse 校準與關鍵路徑監測",
        "en": "eFuse calibration, critical-path monitors",
        "from": "figure"
      },
      {
        "key": "t4",
        "zh": "瞬態壓降與時脈週期延長",
        "en": "Transient droop and clock stretching",
        "from": "figure"
      },
      {
        "key": "n4",
        "zh": "壓降偵測、延長時脈與分批喚醒",
        "en": "Detect droop, extend clock, stage ramp-up",
        "from": "figure"
      },
      {
        "key": "t5",
        "zh": "立體堆疊熱耦合與小晶片排程",
        "en": "Stack thermal coupling, chiplet NUMA scheduling",
        "from": "figure"
      },
      {
        "key": "n5",
        "zh": "拓撲感知排程與分層降頻",
        "en": "Topology-aware scheduling, tier throttling",
        "from": "figure"
      }
    ]
  },
  {
    "chapterId": "ch24",
    "headingZh": "定量模型、假設與使用條件",
    "headingEn": "Quantitative Models, Assumptions & Conditions",
    "foldTables": true,
    "foldSection": true,
    "type": "pictorial",
    "draw": "layerModels",
    "captionZh": "壓降、功耗熱與 ECC 三種模型的關係、假設與意義",
    "captionEn": "Droop, power/thermal and ECC models: core relation, assumptions, implication.",
    "labels": [
      {
        "key": "a",
        "zh": "電源分配網路壓降模型",
        "en": "PDN voltage droop model",
        "from": "figure"
      },
      {
        "key": "a0",
        "zh": "壓降為電阻項加電感項",
        "en": "Droop = resistive + inductive terms",
        "from": "figure"
      },
      {
        "key": "a1",
        "zh": "不能只由電流斜率決定壓降",
        "en": "Current slew alone doesn't set droop",
        "from": "figure"
      },
      {
        "key": "a2",
        "zh": "評估供電佈局、去耦與漸進啟動",
        "en": "Power routing, decoupling, staged ramp-up",
        "from": "figure"
      },
      {
        "key": "b",
        "zh": "動態電壓頻率功耗與熱失控",
        "en": "DVFS power and thermal runaway",
        "from": "figure"
      },
      {
        "key": "b0",
        "zh": "動態功耗與電壓平方乘頻率成正比",
        "en": "Dynamic power ∝ voltage squared × frequency",
        "from": "figure"
      },
      {
        "key": "b1",
        "zh": "立方近似須電壓正比於頻率",
        "en": "Cubic law needs voltage proportional to f",
        "from": "figure"
      },
      {
        "key": "b2",
        "zh": "依感測器與迴路延遲設計降頻",
        "en": "Design DVFS around sensors, loop latency",
        "from": "figure"
      },
      {
        "key": "c",
        "zh": "ECC 界限與錯誤尾",
        "en": "ECC bound and error tail",
        "from": "figure"
      },
      {
        "key": "c0",
        "zh": "Hamming 界限給出最少檢查位元",
        "en": "Hamming bound gives minimum check bits",
        "from": "figure"
      },
      {
        "key": "c1",
        "zh": "位元錯誤獨立同分佈",
        "en": "Independent, identically distributed errors",
        "from": "figure"
      },
      {
        "key": "c2",
        "zh": "依錯誤型態評估 ECC 與巡檢",
        "en": "Match ECC and scrubbing to the fault model",
        "from": "figure"
      },
      {
        "key": "relation",
        "zh": "核心關係",
        "en": "Core relation",
        "from": "figure"
      },
      {
        "key": "limit",
        "zh": "限制",
        "en": "Limit",
        "from": "figure"
      },
      {
        "key": "assumes",
        "zh": "假設",
        "en": "Assumes",
        "from": "figure"
      },
      {
        "key": "implication",
        "zh": "工程意義",
        "en": "Implication",
        "from": "figure"
      },
      {
        "key": "res",
        "zh": "電阻",
        "en": "Resistance"
      },
      {
        "key": "ind",
        "zh": "電感",
        "en": "Inductance"
      },
      {
        "key": "decap",
        "zh": "去耦",
        "en": "Decoupling"
      },
      {
        "key": "current",
        "zh": "電流",
        "en": "Current"
      },
      {
        "key": "droop",
        "zh": "壓降",
        "en": "Droop"
      },
      {
        "key": "power",
        "zh": "功率",
        "en": "Power"
      },
      {
        "key": "freq",
        "zh": "頻率",
        "en": "Frequency"
      },
      {
        "key": "heat",
        "zh": "散熱",
        "en": "Cooling"
      },
      {
        "key": "temp",
        "zh": "溫度",
        "en": "Temperature"
      },
      {
        "key": "data",
        "zh": "資料",
        "en": "Data bits"
      },
      {
        "key": "check",
        "zh": "檢查位元",
        "en": "Check bits"
      },
      {
        "key": "t",
        "zh": "t",
        "en": "t"
      },
      {
        "key": "tail",
        "zh": "錯誤尾",
        "en": "Error tail",
        "from": "figure"
      },
      {
        "key": "errs",
        "zh": "位元錯誤",
        "en": "Bit errors"
      }
    ]
  },

  {
    "chapterId": "ch24",
    "headingZh": "ECC：錯誤一定會發生",
    "headingEn": "ECC: errors will happen",
    "type": "pictorial",
    "draw": "eccSoftErrors",
    "captionZh": "軟錯誤從哪裡來，ECC 怎麼補救",
    "captionEn": "Where soft errors come from, and how ECC helps",
    "phone": "24 21 272 15;24 41 202 178;236 92 157 40;v442 64 182 122;18 250 188 66;276 260 66 46;380 260 245 44",
    "phoneEn": "24 21 72 15 + 193 21 80 30;24 53 202 195;236 92 157 40;v442 64 182 137;18 280 209 66;253 290 113 45;380 289 236 43",
    "labels": [
      {
        "key": "radio",
        "zh": "封裝材料中微量的放射性物質",
        "en": "Trace radioactive material in the package"
      },
      {
        "key": "cosmic",
        "zh": "來自宇宙射線的粒子",
        "en": "Particles from cosmic rays"
      },
      {
        "key": "flip",
        "zh": "都可能打翻一個位元",
        "en": "Can flip a bit"
      },
      {
        "key": "soft",
        "zh": "軟錯誤",
        "en": "Soft errors"
      },
      {
        "key": "weak",
        "zh": "製程變異造成的體質較弱的單元",
        "en": "Weaker cells caused by process variation"
      },
      {
        "key": "data",
        "zh": "資料",
        "en": "Data"
      },
      {
        "key": "check",
        "zh": "檢查位元",
        "en": "Check bits"
      },
      {
        "key": "correct",
        "zh": "偵測並更正少量的位元錯誤",
        "en": "Detect and correct a small number of bit errors"
      },
      {
        "key": "tooMany",
        "zh": "錯誤太多時只能偵測、無法更正",
        "en": "beyond that, it can only detect them"
      },
      {
        "key": "onDie",
        "zh": "新一代 DRAM 晶片內部的 ECC",
        "en": "The ECC inside newer DRAM chips"
      },
      {
        "key": "sysEcc",
        "zh": "系統層級的 ECC",
        "en": "System-level ECC"
      },
      {
        "key": "differ",
        "zh": "兩件不同的事",
        "en": "Two different things"
      }
    ]
  },
  {
    "chapterId": "ch24",
    "headingZh": "Row Hammer：記憶單元靠得太近",
    "headingEn": "Row Hammer: memory cells packed too close",
    "type": "pictorial",
    "draw": "rowHammer",
    "captionZh": "反覆存取一列會干擾相鄰列，要靠偵測與刷新防範",
    "captionEn": "Hammering one row disturbs its neighbors; detection and refresh defend them",
    "phone": "16.5 12 260.5 262;v307 12 317 125;307 149 317 125",
    "phoneEn": "16.5 12 260.5 301;v307 12 317 158;307 181.5 317 132",
    "labels": [
      {
        "key": "name",
        "zh": "Row Hammer",
        "en": "Row Hammer"
      },
      {
        "key": "hammer",
        "zh": "反覆、快速地存取同一列記憶體",
        "en": "Accessing the same row of memory repeatedly and rapidly"
      },
      {
        "key": "disturb",
        "zh": "相鄰的單元之間也越容易互相干擾",
        "en": "Neighboring cells disturb each other more easily"
      },
      {
        "key": "flip",
        "zh": "相鄰列的資料翻轉",
        "en": "Can flip the data in neighboring rows"
      },
      {
        "key": "security",
        "zh": "也是安全問題",
        "en": "Also a security problem"
      },
      {
        "key": "attack",
        "zh": "攻擊者可能利用它修改不該修改的資料",
        "en": "An attacker may use it to change data they should not be able to change"
      },
      {
        "key": "who",
        "zh": "DRAM 和記憶體控制器",
        "en": "DRAM and memory controllers"
      },
      {
        "key": "defend",
        "zh": "偵測與額外刷新相鄰列",
        "en": "Detect this pattern and refresh the neighboring rows"
      }
    ]
  }
];
