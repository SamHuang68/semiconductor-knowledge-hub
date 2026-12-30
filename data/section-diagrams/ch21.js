// ch21 的段落示意圖規格：章節頁只載入本章這一檔（section-diagrams.js 的 loadSectionDiagrams）。
// 規則與查核方式見 data/section-diagrams.js 開頭；全部章節的彙總陣列也在該檔，供檢查腳本使用。
export const SECTION_DIAGRAMS = [
  {
    "chapterId": "ch21",
    "headingZh": "扇出型封裝",
    "headingEn": "Fan-out packaging",
    "type": "pictorial",
    "draw": "fanOutSteps",
    "captionZh": "扇出型封裝不用傳統基板的製作順序",
    "captionEn": "How fan-out packaging is built without a traditional substrate, step by step.",
    "phone": "15 10 165 20;16 44 142 160 > 172 44 141 160;v 327 44 141 160 > 482 44 141 160;15 211 233 19",
    "phoneEn": "none",
    "labels": [
      {
        "key": "noSub",
        "zh": "扇出型封裝不使用傳統的基板",
        "en": "Fan-out packaging does not use a traditional substrate"
      },
      {
        "key": "aT",
        "zh": "先把晶粒排列在一片承載板上",
        "en": "The dies are first arranged on a carrier"
      },
      {
        "key": "carrier",
        "zh": "承載板",
        "en": "Carrier"
      },
      {
        "key": "bT",
        "zh": "用封膠把它們包成一片",
        "en": "Encapsulated in mold compound"
      },
      {
        "key": "mold",
        "zh": "封膠",
        "en": "Mold compound"
      },
      {
        "key": "recon",
        "zh": "重組晶圓",
        "en": "Reconstituted wafer"
      },
      {
        "key": "cT",
        "zh": "再在上面做出重佈線層（RDL）",
        "en": "A redistribution layer (RDL) is then built on top"
      },
      {
        "key": "dT",
        "zh": "把接點從晶粒往外「扇」出去",
        "en": "Spreading the contacts \"out\" from the die"
      },
      {
        "key": "dT2",
        "zh": "擴展到比晶粒更大的面積",
        "en": "To an area larger than the die itself"
      },
      {
        "key": "thin",
        "zh": "這種封裝又薄又小",
        "en": "These packages are thin and small"
      },
      {
        "key": "phones",
        "zh": "常用在手機等輕薄的產品中",
        "en": "and they are common in thin, light products such as phones"
      }
    ]
  },
  {
    "chapterId": "ch21",
    "headingZh": "3D 堆疊：往上疊",
    "headingEn": "3D stacking: building upward",
    "type": "pictorial",
    "draw": "bondingPitch",
    "foldTables": [
      1
    ],
    "sourcedNumbers": true,
    "sourceZh": "間距出自本段兩張表格，橫軸為對數刻度；虛線空心色條是通孔節距（TGV、層間通孔），不是晶片之間的接點；箭頭端表示範圍沒有下限或上限。各條例左側是結構示意，3F 是電晶體層級（虛線框），比例與其他列不同。覆晶凸塊的細分範圍見第 20 章。",
    "sourceEn": "Pitches come from the two tables in this section, on a log scale. Hollow dashed bars are via pitches (TGV and inter-tier vias), not die-to-die contacts. Arrow ends mark open-ended ranges. The small drawings show each structure; 3F (dashed frame) is at transistor level, on a different scale. Chapter 20 breaks down flip-chip bump pitches.",
    "captionZh": "接點間距的對數尺，以及四種鍵合方向與粒度",
    "captionEn": "Contact pitch on a log scale, and four bonding orientations and granularities",
    "phone": "none",
    "labels": [
      {
        "key": "denser",
        "zh": "接點間距越小，同樣面積內的連接點越多",
        "en": "The smaller the contact pitch, the more connections fit in the same area"
      },
      {
        "key": "t100nm",
        "zh": "100 nm",
        "en": "100 nm"
      },
      {
        "key": "t1",
        "zh": "1 µm",
        "en": "1 µm"
      },
      {
        "key": "t10",
        "zh": "10 µm",
        "en": "10 µm"
      },
      {
        "key": "t100",
        "zh": "100 µm",
        "en": "100 µm"
      },
      {
        "key": "fc",
        "zh": "覆晶凸塊",
        "en": "Flip-chip bumps"
      },
      {
        "key": "fcPitch",
        "zh": "一百微米以上",
        "en": "A hundred micrometers or more"
      },
      {
        "key": "mb",
        "zh": "微凸塊",
        "en": "Micro bumps"
      },
      {
        "key": "mbPitch",
        "zh": "數十微米",
        "en": "Tens of micrometers"
      },
      {
        "key": "hb",
        "zh": "混合鍵合",
        "en": "Hybrid bonding"
      },
      {
        "key": "hbPitch",
        "zh": "十微米以下",
        "en": "Below ten micrometers"
      },
      {
        "key": "c3a",
        "zh": "條例 3A：無凸塊銅對銅混合鍵合",
        "en": "Clause 3A: Bumpless Cu-Cu Hybrid Bonding"
      },
      {
        "key": "c3b",
        "zh": "條例 3B：微凸塊與 TSV 垂直 3D 堆疊",
        "en": "Clause 3B: Micro-Bump & TSV Vertical 3D IC"
      },
      {
        "key": "c3c",
        "zh": "條例 3C：3D 記憶體垂直堆疊",
        "en": "Clause 3C: 3D Memory Vertical Stacking"
      },
      {
        "key": "c3d",
        "zh": "條例 3D：3.5D 複合異質整合",
        "en": "Clause 3D: 3.5D Hybrid Integration (3D + 2.5D)"
      },
      {
        "key": "c3e",
        "zh": "條例 3E：3D 光電共封裝與玻璃核心基板",
        "en": "Clause 3E: 3D Co-Packaged Optics (CPO) & Glass Core Substrate (TGV)"
      },
      {
        "key": "c3f",
        "zh": "條例 3F：單石 3D 積體電路與雙面 3D 晶圓整合",
        "en": "Clause 3F: Monolithic 3D IC & Wafer-Backside 3D Integration"
      },
      {
        "key": "v3a",
        "zh": "< 10 µm 至 < 1 µm",
        "en": "< 10 µm down to < 1 µm"
      },
      {
        "key": "v3b",
        "zh": "10 µm ～ 55 µm",
        "en": "10 µm – 55 µm"
      },
      {
        "key": "v3c1",
        "zh": "15 µm ～ 55 µm（微凸塊）",
        "en": "15 µm – 55 µm (Micro-bump)"
      },
      {
        "key": "v3c2",
        "zh": "< 10 µm（混合鍵合，後續世代 HBM）",
        "en": "< 10 µm (Hybrid Bonding, later HBM generations)"
      },
      {
        "key": "v3d1",
        "zh": "垂直 < 1～9 µm（3D）",
        "en": "Vertical < 1–9 µm (3D)"
      },
      {
        "key": "v3d2",
        "zh": "水平 25～40 µm（2.5D）",
        "en": "Lateral 25–40 µm (2.5D)"
      },
      {
        "key": "v3e1",
        "zh": "垂直 < 10 µm Cu-Cu 鍵合",
        "en": "Vertical < 10 µm Cu-Cu Bonding"
      },
      {
        "key": "v3e2",
        "zh": "TGV 玻璃通孔（Pitch 40～100 µm）",
        "en": "Through-Glass Vias (TGV, 40–100 µm pitch)"
      },
      {
        "key": "v3f",
        "zh": "< 100 nm 層間通孔",
        "en": "< 100 nm Monolithic Inter-tier Vias"
      },
      {
        "key": "f2f",
        "zh": "面對面鍵合（F2F，Face-to-Face）",
        "en": "Face-to-Face (F2F) Bonding"
      },
      {
        "key": "shortest",
        "zh": "訊號路徑最短",
        "en": "Shortest possible signal path"
      },
      {
        "key": "f2b",
        "zh": "面對背鍵合（F2B，Face-to-Back）",
        "en": "Face-to-Back (F2B)"
      },
      {
        "key": "viaTsv",
        "zh": "下層晶粒內部的 TSV",
        "en": "TSVs inside the lower die"
      },
      {
        "key": "w2w",
        "zh": "晶圓對晶圓鍵合（W2W，Wafer-to-Wafer）",
        "en": "Wafer-to-Wafer (W2W / WoW) Bonding"
      },
      {
        "key": "w2wHow",
        "zh": "直接整片對準與混合鍵合",
        "en": "Aligned and hybrid-bonded at once"
      },
      {
        "key": "throughput",
        "zh": "吞吐量極高",
        "en": "Highest throughput"
      },
      {
        "key": "same",
        "zh": "上下晶粒面積必須完全相同",
        "en": "Requires identical die sizes"
      },
      {
        "key": "noScreen",
        "zh": "無法預先剔除壞晶粒",
        "en": "Cannot pre-screen bad dies"
      },
      {
        "key": "d2w",
        "zh": "晶粒對晶圓鍵合",
        "en": "Die-to-Wafer (D2W / CoW)"
      },
      {
        "key": "kgd",
        "zh": "已知良好晶粒（KGD）",
        "en": "Known Good Dies (KGD)"
      },
      {
        "key": "carrier",
        "zh": "逐顆或以載板群組方式貼合",
        "en": "Individually or via collective carrier transfer"
      },
      {
        "key": "mix",
        "zh": "不同尺寸、不同製程節點",
        "en": "Different die sizes and process nodes"
      },
      {
        "key": "keepYield",
        "zh": "只把好晶粒疊上去以保全總良率",
        "en": "Avoiding compound yield loss from bad dies"
      }
    ]
  },
  {
    "chapterId": "ch21",
    "headingZh": "小晶片（Chiplet）",
    "headingEn": "Chiplets",
    "foldTables": true,
    "type": "pictorial",
    "draw": "chipletYield",
    "sourcedNumbers": true,
    "captionZh": "小晶片之間互連介面的主要類別對照，與良率相乘",
    "captionEn": "The main kinds of chiplet interconnect side by side, and why yields multiply",
    "sourceZh": "99% 與大約 92% 出自本段說明框；八顆 99% 相乘約為 92%。",
    "sourceEn": "The 99% and about 92% come from the know-how box in this section; eight 99% yields multiply to about 92%.",
    "labels": [
      {
        "key": "eight",
        "zh": "一個先進封裝裡放了八顆晶片",
        "en": "An advanced package contains eight chips"
      },
      {
        "key": "y99",
        "zh": "99%",
        "en": "99%"
      },
      {
        "key": "std",
        "zh": "標準介面",
        "en": "Standard interfaces"
      },
      {
        "key": "multiply",
        "zh": "良率會相乘",
        "en": "Yields multiply"
      },
      {
        "key": "v92",
        "zh": "大約 92%",
        "en": "About 92%"
      },
      {
        "key": "chance",
        "zh": "八顆全部都好的機率",
        "en": "The chance that all eight are good"
      },
      {
        "key": "scrap1",
        "zh": "整個昂貴的封裝連同其他好晶片",
        "en": "The whole expensive package, along with all the other good chips in it"
      },
      {
        "key": "scrap2",
        "zh": "都一起報廢",
        "en": "is scrapped"
      },
      {
        "key": "kgd",
        "zh": "已知良好晶粒（KGD）",
        "en": "Known good die (KGD)"
      },
      {
        "key": "t0",
        "zh": "UCIe",
        "en": "UCIe",
        "from": "figure"
      },
      {
        "key": "i0a",
        "zh": "開放通用標準",
        "en": "Industry-wide open specification",
        "from": "figure"
      },
      {
        "key": "i0b",
        "zh": "定義物理層與協定層",
        "en": "Defines the physical and protocol layers",
        "from": "figure"
      },
      {
        "key": "i0c",
        "zh": "跨生態系小晶片隨插即用",
        "en": "Plug-and-play multi-vendor chiplets",
        "from": "figure"
      },
      {
        "key": "t1",
        "zh": "AIB 與 BoW",
        "en": "AIB and BoW",
        "from": "figure"
      },
      {
        "key": "i1a",
        "zh": "平行訊號、時脈轉發架構",
        "en": "Parallel clock-forwarded interfaces",
        "from": "figure"
      },
      {
        "key": "i1b",
        "zh": "高頻寬、低延遲互連",
        "en": "High bandwidth, low latency links",
        "from": "figure"
      },
      {
        "key": "t2",
        "zh": "專屬高速架構互連",
        "en": "Dedicated high-speed fabric links",
        "from": "figure"
      },
      {
        "key": "i2a",
        "zh": "記憶體一致性互連",
        "en": "Cache-coherent die-to-die fabric",
        "from": "figure"
      },
      {
        "key": "i2b",
        "zh": "針對 AI 超算最佳化",
        "en": "Tailored for AI supercomputing",
        "from": "figure"
      }
    ]
  },
  {
    "chapterId": "ch21",
    "headingZh": "先進封裝的挑戰",
    "headingEn": "Challenges of advanced packaging",
    "type": "branch",
    "captionZh": "先進封裝面臨的主要挑戰與說明",
    "captionEn": "The main challenges of advanced packaging and what each one means.",
    "root": {
      "zh": "先進封裝的挑戰",
      "en": "Challenges of advanced packaging",
      "icon": "chiplets"
    },
    "branches": [
      {
        "art": "heatFromOneDie",
        "leafArt": "heatTrappedStack",
        "zh": "散熱",
        "en": "Heat",
        "leafZh": "熱更難散出去",
        "leafEn": "Heat is harder to get out"
      },
      {
        "art": "unevenExpansion",
        "leafArt": "warpBySize",
        "zh": "翹曲",
        "en": "Warpage",
        "leafZh": "封裝越大越容易彎曲",
        "leafEn": "Larger packages bend more"
      },
      {
        "art": "probeOneDie",
        "leafArt": "probeMissesMiddle",
        "zh": "測試",
        "en": "Test",
        "leafZh": "中間晶片很難單獨測試",
        "leafEn": "Hard to test middle chips alone"
      },
      {
        "art": "allChipsGood",
        "leafArt": "oneChipKillsAll",
        "zh": "良率相乘",
        "en": "Multiplied yield",
        "leafZh": "任一失敗，整個封裝受影響",
        "leafEn": "Any failure affects the package"
      }
    ],
    "tone": "effect"
  },
  {
    "chapterId": "ch21",
    "headingZh": "2.5D：並排放在中介層上",
    "headingEn": "2.5D: side by side on an interposer",
    "type": "pictorial",
    "draw": "interposerTypes",
    "foldTables": true,
    "captionZh": "四種 2.5D 中介層結構：變化在中介層或基板",
    "captionEn": "Four 2.5D interposer structures: the interposer or the substrate changes",
    "phone": "146 12 320 58;16 79.2 296 163.2;328 79.2 296 163.2;16 254.4 296 163.2;328 254.4 296 163.2",
    "phoneEn": "none",
    "labels": [
      {
        "key": "sideBySide",
        "zh": "把好幾顆晶片並排放在一片中介層上",
        "en": "Places several chips side by side on an interposer"
      },
      {
        "key": "notAlways",
        "zh": "中介層不一定是矽",
        "en": "An interposer is not always silicon"
      },
      {
        "key": "basis",
        "zh": "中介層材質與互連結構",
        "en": "Interposer material and bridge topology"
      },
      {
        "key": "processor",
        "zh": "處理器",
        "en": "Processor"
      },
      {
        "key": "hbm",
        "zh": "HBM",
        "en": "HBM"
      },
      {
        "key": "pkgSub",
        "zh": "封裝基板",
        "en": "Package substrate"
      },
      {
        "key": "interposer",
        "zh": "中介層",
        "en": "Interposer"
      },
      {
        "key": "siName",
        "zh": "矽中介層",
        "en": "Monolithic Silicon Interposer"
      },
      {
        "key": "siFull",
        "zh": "整片單晶矽中介層",
        "en": "Full silicon interposer"
      },
      {
        "key": "stitch",
        "zh": "曝光拼接（Stitching）",
        "en": "Reticle-stitched"
      },
      {
        "key": "larger",
        "zh": "做得比單次曝光的範圍還大",
        "en": "made larger than a single exposure field"
      },
      {
        "key": "tsv",
        "zh": "TSV 矽穿孔",
        "en": "TSVs"
      },
      {
        "key": "rdlName",
        "zh": "有機重佈線中介層",
        "en": "Organic RDL Interposer"
      },
      {
        "key": "rdlWith",
        "zh": "以多層有機高分子重佈線層（RDL）",
        "en": "multi-layer organic polymer redistribution layers"
      },
      {
        "key": "rdlReplace",
        "zh": "取代整片矽中介層",
        "en": "Replaces the silicon interposer with"
      },
      {
        "key": "bridgeName",
        "zh": "局部矽橋與重組中介層",
        "en": "Local Silicon Bridge & Reconstituted Interposer"
      },
      {
        "key": "bridgeWhere",
        "zh": "僅在相鄰晶片邊緣下方",
        "en": "only where die-to-die high-density links are needed"
      },
      {
        "key": "bridgeEmbed",
        "zh": "嵌入微型矽橋",
        "en": "Embeds tiny silicon bridges"
      },
      {
        "key": "hybridName",
        "zh": "複合載板",
        "en": "Hybrid-Substrate"
      },
      {
        "key": "abf",
        "zh": "ABF 載板",
        "en": "ABF upper tier"
      },
      {
        "key": "hdi",
        "zh": "HDI 基板",
        "en": "HDI lower tier"
      },
      {
        "key": "hybridStack",
        "zh": "將精細線距 ABF 載板與高密度 HDI 基板上下疊合",
        "en": "A fine-pitch ABF upper tier and an HDI lower tier"
      }
    ]
  },
  {
    "chapterId": "ch21",
    "headingZh": "2.5D、扇出型與 3D／3.5D 封裝條例總覽",
    "headingEn": "2.5D, Fan-Out & 3D/3.5D Packaging Clauses",
    "foldTables": true,
    "type": "pictorial",
    "foldSection": true,
    "captionZh": "2.5D 與 3D 封裝三大挑戰的瓶頸與對策",
    "captionEn": "Three 2.5D/3D packaging challenges: bottleneck and countermeasure.",
    "draw": "stackFixes",
    "labels": [
      {
        "key": "k0",
        "zh": "瓶頸",
        "en": "Bottleneck",
        "from": "figure"
      },
      {
        "key": "k1",
        "zh": "對策",
        "en": "Countermeasure",
        "from": "figure"
      },
      {
        "key": "t0",
        "zh": "跨層熱阻與熱點耦合",
        "en": "Cross-tier thermal coupling",
        "from": "figure"
      },
      {
        "key": "v00",
        "zh": "底層熱量被上方晶片阻擋",
        "en": "Bottom-die heat trapped under upper tiers",
        "from": "figure"
      },
      {
        "key": "v01",
        "zh": "結構矽、混合鍵合與液冷",
        "en": "Structural Si, hybrid bonding, liquid cooling",
        "from": "figure"
      },
      {
        "key": "t1",
        "zh": "大面積翹曲與晶片封裝交互",
        "en": "Large-area warpage and CPI",
        "from": "figure"
      },
      {
        "key": "v10",
        "zh": "矽、銅與載板熱膨脹落差",
        "en": "CTE mismatch of silicon, copper, substrate",
        "from": "figure"
      },
      {
        "key": "v11",
        "zh": "補強環、模塑底填與玻璃基板",
        "en": "Stiffener rings, MR-MUF, glass core substrates",
        "from": "figure"
      },
      {
        "key": "t2",
        "zh": "堆疊內部可測性與修復",
        "en": "Stack test access and repair",
        "from": "figure"
      },
      {
        "key": "v20",
        "zh": "疊合後探針碰不到中間層",
        "en": "Middle dies cannot be probed once bonded",
        "from": "figure"
      },
      {
        "key": "v21",
        "zh": "堆疊測試標準與備援通道修復",
        "en": "Stack DfT standard and redundant lane repair",
        "from": "figure"
      }
    ]
  },
  {
    "chapterId": "ch21",
    "headingZh": "定量物理定律與 3D 製程視窗",
    "headingEn": "Quantitative Governing Laws & 3D Process Windows",
    "foldTables": true,
    "type": "branch",
    "foldSection": true,
    "captionZh": "三大異質整合定律各自推動的封裝演進",
    "captionEn": "How three heterogeneous-integration laws drive packaging changes.",
    "root": {
      "zh": "異質整合定量定律",
      "en": "Heterogeneous integration laws"
    },
    "branches": [
      {
        "art": "densityByPitch",
        "leafArt": "denserContacts",
        "zh": "節距平方反比密度律",
        "en": "Inverse-square pitch density law",
        "leafZh": "節距縮小，互連密度暴增",
        "leafEn": "Finer pitch multiplies I/O density"
      },
      {
        "art": "hotLayerBuried",
        "leafArt": "hotLayerOnTop",
        "zh": "立體堆疊熱阻耦合",
        "en": "Stacked-die thermal coupling",
        "leafZh": "高功耗層移近頂部散熱",
        "leafEn": "Put high-power logic nearest the heatsink"
      },
      {
        "art": "bowByLength",
        "leafArt": "glassCoreFlat",
        "zh": "Stoney 翹曲縮放律",
        "en": "Stoney warpage scaling law",
        "leafZh": "大封裝改用\u200b玻璃核心基板",
        "leafEn": "Large packages move to glass core substrates"
      }
    ]
  },
  {
    "chapterId": "ch21",
    "headingZh": "現場異常徵兆與跨站根因排查",
    "headingEn": "Fab Failure Signatures & Root-Cause Diagnostics",
    "foldTables": true,
    "foldSection": true,
    "type": "pictorial",
    "draw": "warpFlip",
    "captionZh": "先進封裝三大核心異常與對應的防呆對策",
    "captionEn": "Three critical advanced-packaging failures and their countermeasures.",
    "phone": "15 10 143 22;29 43 95 21;21 72 190 167;v 226 45 187.5 194;v 429 72 189 167;16 256.6 299 167;325 256.6 299 167",
    "phoneEn": "15 10 229 22;29 43 190 21;21 72 190 181;v 226 45 187.5 208;v 429 72 189 181;16 271 299 167;325 271 299 167",
    "labels": [
      {
        "key": "root",
        "zh": "先進封裝三大核心異常",
        "en": "Three critical packaging failures",
        "from": "figure"
      },
      {
        "key": "b0",
        "zh": "哭笑臉翹曲反轉",
        "en": "Smile/cry warpage inversion",
        "from": "figure"
      },
      {
        "key": "l0",
        "zh": "補強環並導入玻璃核心基板",
        "en": "Stiffener rings and glass core substrates",
        "from": "figure"
      },
      {
        "key": "b1",
        "zh": "混合鍵合微粒空洞",
        "en": "Hybrid-bond particle blister voids",
        "from": "figure"
      },
      {
        "key": "l1",
        "zh": "貼合前於機台內刷洗並活化",
        "en": "In-situ scrub and activation before contact",
        "from": "figure"
      },
      {
        "key": "b2",
        "zh": "垂直熱耦合降頻",
        "en": "Vertical thermal cross-heating",
        "from": "figure"
      },
      {
        "key": "l2",
        "zh": "結構矽、導熱矽穿孔與銦片導熱",
        "en": "Structural silicon, thermal TSVs, indium TIM",
        "from": "figure"
      },
      {
        "key": "cry",
        "zh": "哭臉（Cry / Convex）",
        "en": "Convex \"Cry\""
      },
      {
        "key": "aT",
        "zh": "室溫下矽晶片與載板收縮不均",
        "en": "CTE mismatch bends the assembly"
      },
      {
        "key": "smile",
        "zh": "笑臉（Smile / Concave）",
        "en": "Concave \"Smile\""
      },
      {
        "key": "reflow",
        "zh": "迴焊高溫",
        "en": "Reflow"
      },
      {
        "key": "inv",
        "zh": "翹曲反轉",
        "en": "Warpage Inversion"
      },
      {
        "key": "bridge",
        "zh": "中央錫球被壓扁橋接",
        "en": "Crushes center solder balls into shorts"
      },
      {
        "key": "nwo",
        "zh": "不沾錫開路",
        "en": "Non-Wet Opens (NWO)"
      },
      {
        "key": "stiff",
        "zh": "補強環（Stiffener Ring）",
        "en": "Stiffener Ring"
      }
    ]
  },
  {
    "chapterId": "ch21",
    "headingZh": "為什麼需要先進封裝",
    "headingEn": "Why advanced packaging is needed",
    "type": "pictorial",
    "draw": "splitChip",
    "sourcedNumbers": true,
    "sourceZh": "26 mm × 33 mm 出自本段正文，虛線框依這個長寬比畫；缺陷點、晶粒與小晶片的大小都只是示意。",
    "sourceEn": "26 mm × 33 mm comes from this section, and the dashed box uses that aspect ratio. Defects and the sizes of the die and chiplets are schematic.",
    "captionZh": "大晶粒受曝光範圍與良率所限，拆成小晶片再整合",
    "captionEn": "Exposure field and yield limit large dies, so they are split into chiplets",
    "phone": "30 12 146 204;v 271 12 346 216",
    "phoneEn": "38 12 129 247;v 271 12 346 250",
    "labels": [
      {
        "key": "reticle",
        "zh": "曝光機一次能曝光的範圍",
        "en": "The area a scanner can expose at once"
      },
      {
        "key": "size",
        "zh": "大約 26 mm × 33 mm",
        "en": "About 26 mm × 33 mm"
      },
      {
        "key": "bigHit",
        "zh": "晶粒越大，越容易被缺陷打中",
        "en": "The bigger the die, the more likely it is to be hit by a defect"
      },
      {
        "key": "split",
        "zh": "把一顆大晶片拆成幾顆小晶片",
        "en": "Splitting one large chip into several smaller chips"
      },
      {
        "key": "compute",
        "zh": "運算核心",
        "en": "Compute cores"
      },
      {
        "key": "advanced",
        "zh": "最先進的製程",
        "en": "The most advanced process"
      },
      {
        "key": "analog",
        "zh": "類比和輸入輸出電路",
        "en": "Analog and I/O circuits"
      },
      {
        "key": "mature",
        "zh": "成熟製程",
        "en": "Mature processes"
      },
      {
        "key": "memory",
        "zh": "記憶體",
        "en": "Memory"
      },
      {
        "key": "dedicated",
        "zh": "專門的製程",
        "en": "Its own dedicated process"
      },
      {
        "key": "data",
        "zh": "在處理器和記憶體之間搬運大量資料",
        "en": "Move huge amounts of data between processors and memory"
      },
      {
        "key": "best",
        "zh": "各自用最適合的製程製造",
        "en": "Making each with the process that suits it best"
      },
      {
        "key": "tight",
        "zh": "再用先進封裝把它們緊密地整合在一起",
        "en": "Integrating them tightly with advanced packaging"
      },
      {
        "key": "single",
        "zh": "讓它們像一顆晶片一樣運作",
        "en": "So they work like a single chip"
      }
    ]
  }
];
