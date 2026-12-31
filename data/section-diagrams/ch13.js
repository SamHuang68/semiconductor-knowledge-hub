// ch13 的段落示意圖規格：章節頁只載入本章這一檔（section-diagrams.js 的 loadSectionDiagrams）。
// 規則與查核方式見 data/section-diagrams.js 開頭；全部章節的彙總陣列也在該檔，供檢查腳本使用。
export const SECTION_DIAGRAMS = [
  {
    "chapterId": "ch13",
    "headingZh": "HBM：把 DRAM 疊起來",
    "headingEn": "HBM: stacking DRAM",
    "type": "pictorial",
    "draw": "hbmStack",
    "phone": "16.9 14 138.2 116.6 > 172.9 14 138.2 116.6;v328.9 14 138.2 116.6 > 484.9 14 138.2 116.6;105 136 131 16;391 136 158 16;16 180.9 148 168.3 + 172 180.9 148 168.3;328 180.9 148 168.3 + 485 180.9 139 168.3",
    "phoneEn": "16.9 14 138.2 130.9 > 172.9 14 138.2 130.9;v328.9 14 138.2 130.9 > 484.9 14 138.2 130.9;55 150 230 17;381 150 179 17;16 195.2 148 197.5 + 172 195.2 148 197.5;328 195.2 148 197.5 + 485 195.2 139 197.5",
    "sourcedNumbers": true,
    "sourceZh": "數值出自本段表格的 HBM4／HBM4E 一列；這一列另含仍有微凸塊的無助焊劑熱壓；標尺底部的青色是基底晶粒；層間高度未按比例。",
    "sourceEn": "Values come from the HBM4/HBM4E row of the table in this section. That row also covers fluxless TCB, which still uses micro-bumps. The teal layer at the bottom of the stack is the base die. Gaps are not to scale.",
    "captionZh": "製作 HBM 的主要步驟，以及三種堆疊接合方式",
    "captionEn": "The main steps in making HBM, and three ways to bond the stack",
    "labels": [
      {
        "key": "tsv",
        "zh": "做出 TSV",
        "en": "Build the TSVs"
      },
      {
        "key": "thin",
        "zh": "把晶圓磨薄到只剩幾十微米",
        "en": "Thin the wafers down to only a few dozen micrometers"
      },
      {
        "key": "bumps",
        "zh": "做出微小的凸塊",
        "en": "Form tiny bumps"
      },
      {
        "key": "stack",
        "zh": "疊起來接合",
        "en": "Stack and bond"
      },
      {
        "key": "tsvName",
        "zh": "TSV",
        "en": "TSV"
      },
      {
        "key": "tsvDef",
        "zh": "穿過晶片的垂直導線",
        "en": "Vertical wires that pass through the dies"
      },
      {
        "key": "stackDef",
        "zh": "把多顆 DRAM 晶片垂直疊在一起",
        "en": "Stacks several DRAM dies vertically"
      },
      {
        "key": "tcncf",
        "zh": "TC-NCF",
        "en": "TC-NCF"
      },
      {
        "key": "tcncfName",
        "zh": "熱壓鍵合搭配非導電膜",
        "en": "Thermal Compression with Non-Conductive Film"
      },
      {
        "key": "mrmuf",
        "zh": "MR-MUF",
        "en": "MR-MUF"
      },
      {
        "key": "mrmufName",
        "zh": "巨量回焊搭配模塑底部填膠",
        "en": "Mass Reflow Molded Underfill"
      },
      {
        "key": "hybrid",
        "zh": "無凸塊混合鍵合",
        "en": "Bumpless Cu-Cu Bonding"
      },
      {
        "key": "cuDesc",
        "zh": "大幅壓縮層間高度",
        "en": "Eliminate inter-die gap height"
      },
      {
        "key": "microbump",
        "zh": "微凸塊",
        "en": "Micro-bumps"
      },
      {
        "key": "gen",
        "zh": "HBM4 / HBM4E（16H+）",
        "en": "HBM4 / HBM4E (16H+)"
      },
      {
        "key": "fits775",
        "zh": "在 775 µm 封裝高度限制內容納 16 層以上堆疊",
        "en": "Fits 16+ DRAM tiers within the ~775 µm package height limit"
      }
    ]
  },
  {
    "chapterId": "ch13",
    "headingZh": "現場異常徵兆與跨站根因排查",
    "headingEn": "Fab Failure Signatures & Root-Cause Diagnostics",
    "foldTables": true,
    "type": "branch",
    "foldSection": true,
    "captionZh": "記憶體三大致命異常與表中列出的一項對策",
    "captionEn": "Three critical memory failure modes and one listed countermeasure for each.",
    "root": {
      "zh": "記憶體致命異常",
      "en": "Critical memory failure modes",
      "icon": "risk"
    },
    "branches": [
      {
        "zh": "DRAM 保持時間變異",
        "en": "DRAM variable retention time",
        "leafZh": "晶粒內建 ECC",
        "leafEn": "On-die ECC",
        "art": "retentionJump",
        "leafArt": "eccCorrect"
      },
      {
        "zh": "NAND 字元線置換空洞",
        "en": "NAND wordline replacement voids",
        "leafZh": "無氟 ALD 鉬取代鎢",
        "leafEn": "Fluorine-free ALD Mo instead of W",
        "art": "tungstenVoid",
        "leafArt": "molyFill"
      },
      {
        "zh": "HBM 微凸塊橋接",
        "en": "HBM micro-bump solder bridging",
        "leafZh": "無凸塊銅對銅混合鍵合",
        "leafEn": "Bumpless Cu-Cu hybrid bonding",
        "art": "bumpBridge",
        "leafArt": "directBond"
      }
    ],
    "tone": "risk"
  },
  {
    "chapterId": "ch13",
    "headingZh": "3D 記憶體與新興 NVM 條例總覽",
    "headingEn": "3D Memory & Emerging NVM Clauses",
    "captionZh": "DRAM 微縮演進與各類嵌入式非揮發性記憶體的儲存機制",
    "captionEn": "The DRAM scaling roadmap and the storage physics of each embedded NVM family.",
    "foldTables": true,
    "foldSection": true,
    "type": "pictorial",
    "draw": "nvmCells",
    "phone": "0 1000 344 20;0 1030 344 36.5;212 50 183 99;v429 50 194 99;0 1080 344 36.5;213 182 122 73 + 383 182 70 73 + 501 182 122 73;0 1130 344 36.5;213 276 122 91 + 383 276 70 91 + 501 276 122 91;0 1180 344 36.5;213 384 183 91;440 384 183 104;0 1230 344 36.5;213 504 122 64 + 383 504 70 64 + 501 504 122 64",
    "phoneEn": "0 1000 344 20;0 1030 344 36.5;212 50 195 99;v429 50 194 114;0 1080 344 36.5;213 196 122 73 + 383 196 70 73 + 501 196 122 73;0 1130 344 36.5;213 290 122 92 + 383 290 70 92 + 501 290 122 92;0 1180 344 36.5;213 398 183 92;440 398 183 105;0 1230 344 36.5;213 524 122 65 + 383 524 70 65 + 501 524 122 65",
    "labels": [
      {
        "key": "root",
        "zh": "記憶體架構與新興 NVM",
        "en": "Memory roadmap & emerging NVM",
        "from": "figure"
      },
      {
        "key": "b0",
        "zh": "DRAM 微縮與立體化",
        "en": "DRAM scaling & stacking roadmap",
        "from": "figure"
      },
      {
        "key": "l0",
        "zh": "垂直通道、無電容與水平疊層",
        "en": "Vertical channel, capacitorless, stacked DRAM",
        "from": "figure"
      },
      {
        "key": "b1",
        "zh": "嵌入式快閃記憶體",
        "en": "Embedded flash (eFlash)",
        "from": "figure"
      },
      {
        "key": "l1",
        "zh": "分閘式浮閘或氮化矽電荷捕捉",
        "en": "Split-gate floating gate or SONOS charge trap",
        "from": "figure"
      },
      {
        "key": "b2",
        "zh": "自旋磁阻記憶體 MRAM",
        "en": "Spin-torque MRAM (STT / SOT)",
        "from": "figure"
      },
      {
        "key": "l2",
        "zh": "後段金屬層間的磁性穿隧接面",
        "en": "Magnetic tunnel junction inside BEOL metals",
        "from": "figure"
      },
      {
        "key": "b3",
        "zh": "電阻式與相變化記憶體",
        "en": "Resistive & phase-change memory",
        "from": "figure"
      },
      {
        "key": "l3",
        "zh": "氧空位導電細絲或硫族相變",
        "en": "Oxygen-vacancy filaments or GST phase change",
        "from": "figure"
      },
      {
        "key": "b4",
        "zh": "氧化鉿基鐵電記憶體",
        "en": "Hafnia-based ferroelectric memory",
        "from": "figure"
      },
      {
        "key": "l4",
        "zh": "氧化鉿鋯自發極化雙穩態",
        "en": "Bistable polarization in doped HZO",
        "from": "figure"
      },
      {
        "key": "sonos",
        "zh": "SONOS",
        "en": "SONOS"
      },
      {
        "key": "trap",
        "zh": "電荷捕捉",
        "en": "Charge trap"
      },
      {
        "key": "cofeb",
        "zh": "CoFeB",
        "en": "CoFeB"
      },
      {
        "key": "mgo",
        "zh": "MgO",
        "en": "MgO"
      },
      {
        "key": "par",
        "zh": "平行",
        "en": "Parallel"
      },
      {
        "key": "anti",
        "zh": "反平行",
        "en": "Antiparallel"
      },
      {
        "key": "rram",
        "zh": "RRAM",
        "en": "RRAM"
      },
      {
        "key": "fil",
        "zh": "導電細絲",
        "en": "Conductive filaments"
      },
      {
        "key": "pcram",
        "zh": "PCRAM",
        "en": "PCRAM"
      },
      {
        "key": "amor",
        "zh": "非晶態（高阻）",
        "en": "Amorphous (high-R)"
      },
      {
        "key": "cryst",
        "zh": "結晶態（低阻）",
        "en": "Crystalline (low-R)"
      },
      {
        "key": "hzo",
        "zh": "HZO",
        "en": "HZO"
      },
      {
        "key": "pol",
        "zh": "極化",
        "en": "Polarization"
      },
      {
        "key": "buried",
        "zh": "埋入式字元線",
        "en": "Buried-wordline"
      },
      {
        "key": "vertical",
        "zh": "垂直通道",
        "en": "Vertical Channel"
      },
      {
        "key": "capless",
        "zh": "無電容",
        "en": "Capacitorless"
      },
      {
        "key": "horizontal",
        "zh": "水平疊層",
        "en": "Horizontally stacked"
      }
    ]
  },
  {
    "chapterId": "ch13",
    "headingZh": "定量物理定律與 3D 製程視窗",
    "headingEn": "Quantitative Governing Laws & 3D Process Windows",
    "foldTables": true,
    "foldSection": true,
    "type": "pictorial",
    "draw": "memoryLaws",
    "phone": "12 10 200 22;12 70 164 74;231.8 48 344 124;12 224 164 60;231.8 186 344 142;12 402 164 60;231.8 344 344 180",
    "phoneEn": "12 10 250 22;12 62 164 90;231.8 48 344 124;12 209 164 90;231.8 186 344 142;12 409 164 76;231.8 344 344 212",
    "sourcedNumbers": true,
    "captionZh": "記憶體三大定量定律與工程意義，加上多態視窗與 HBM 介面",
    "captionEn": "Three memory laws and their impact, plus the Vt window and HBM interface width",
    "sourceZh": "TLC、QLC 的狀態數、約 5 V 視窗、HBM 的介面位元數與頻寬出自本段表格；分佈寬度、間隔與匯流排線數只是示意。三條定律的名稱與結論沿用原本的分支圖。",
    "sourceEn": "The TLC and QLC state counts, the ~5 V window, and the HBM interface widths and bandwidth come from the table in this section. Distribution widths, spacing and bus line counts are schematic. The three law names and conclusions are kept from the original branch diagram.",
    "labels": [
      {
        "key": "root",
        "zh": "記憶體物理與頻寬定律",
        "en": "Memory physics & bandwidth laws",
        "from": "figure"
      },
      {
        "key": "b0",
        "zh": "DRAM 電容分壓定律",
        "en": "DRAM capacitor charge-sharing law",
        "from": "figure"
      },
      {
        "key": "l0",
        "zh": "催生垂直通道與水平堆疊 DRAM",
        "en": "Drives vertical-channel and stacked DRAM",
        "from": "figure"
      },
      {
        "key": "b1",
        "zh": "NAND 穿隧與多態視窗",
        "en": "NAND F-N tunneling & Vt window",
        "from": "figure"
      },
      {
        "key": "l1",
        "zh": "QLC 需高速周邊與 LDPC",
        "en": "QLC needs fast periphery and LDPC",
        "from": "figure"
      },
      {
        "key": "b2",
        "zh": "HBM 超寬匯流排頻寬",
        "en": "HBM wide-I/O bandwidth law",
        "from": "figure"
      },
      {
        "key": "l2",
        "zh": "打破記憶體頻寬牆",
        "en": "Breaks the memory wall",
        "from": "figure"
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
      },
      {
        "key": "n8",
        "zh": "8",
        "en": "8"
      },
      {
        "key": "n16",
        "zh": "16",
        "en": "16"
      },
      {
        "key": "window",
        "zh": "約 5 V 的閾值電壓視窗",
        "en": "~5 V window"
      },
      {
        "key": "states",
        "zh": "窄高斯分佈態",
        "en": "Tight Gaussian Vt states"
      },
      {
        "key": "vt",
        "zh": "閾值電壓",
        "en": "Vt"
      },
      {
        "key": "hbm3e",
        "zh": "HBM3E",
        "en": "HBM3E"
      },
      {
        "key": "w1",
        "zh": "1024-bit",
        "en": "1024-bit"
      },
      {
        "key": "hbm4",
        "zh": "HBM4",
        "en": "HBM4"
      },
      {
        "key": "w2",
        "zh": "2048-bit",
        "en": "2048-bit"
      },
      {
        "key": "dbl",
        "zh": "加寬一倍",
        "en": "Doubles"
      },
      {
        "key": "bw",
        "zh": "標準基準為 2 TB/s",
        "en": "standard baseline of 2 TB/s per stack"
      },
      {
        "key": "bwNow",
        "zh": "2026 年量產品公布約 2.8–3.3 TB/s",
        "en": "about 2.8–3.3 TB/s announced for 2026 volume products"
      },
      {
        "key": "cell",
        "zh": "單元電容",
        "en": "DRAM capacitor"
      },
      {
        "key": "bitline",
        "zh": "位元線電容",
        "en": "Bit-line capacitance"
      },
      {
        "key": "amp",
        "zh": "感測放大器",
        "en": "Sense amplifier"
      }
    ]
  },
  {
    "chapterId": "ch13",
    "headingZh": "記憶體和邏輯晶片有什麼不同",
    "headingEn": "How memory differs from logic",
    "type": "pictorial",
    "draw": "memoryChip",
    "phone": "14 9 191 37;24 63 219 182;v289 63 160 183;467 67 118 110",
    "phoneEn": "14 9 229 37;24 63 219 182;v289 63 160 183;467 67 138 139",
    "captionZh": "記憶體晶片：巨大的陣列加一圈周邊電路",
    "captionEn": "A memory chip: a huge array plus a ring of periphery",
    "labels": [
      {
        "key": "twoParts",
        "zh": "一顆記憶體晶片通常包含兩個部分",
        "en": "A memory chip usually has two parts"
      },
      {
        "key": "goal",
        "zh": "追求的是密度和每個位元的成本",
        "en": "Built for density and cost per bit"
      },
      {
        "key": "array",
        "zh": "記憶陣列",
        "en": "Memory array"
      },
      {
        "key": "arrayDo",
        "zh": "占晶片大部分的面積",
        "en": "They take up most of the chip area"
      },
      {
        "key": "peri",
        "zh": "周邊電路",
        "en": "Periphery"
      },
      {
        "key": "periDo",
        "zh": "負責讀寫、選擇位址等工作的邏輯電路",
        "en": "The logic circuits that handle reading, writing and address selection"
      },
      {
        "key": "identical",
        "zh": "完全相同的記憶單元",
        "en": "Identical memory cells"
      }
    ]
  }
];
