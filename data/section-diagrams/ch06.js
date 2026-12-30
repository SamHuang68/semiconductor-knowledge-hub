// ch06 的段落示意圖規格：章節頁只載入本章這一檔（section-diagrams.js 的 loadSectionDiagrams）。
// 規則與查核方式見 data/section-diagrams.js 開頭；全部章節的彙總陣列也在該檔，供檢查腳本使用。
export const SECTION_DIAGRAMS = [
  {
    "chapterId": "ch06",
    "headingZh": "蝕刻在做什麼",
    "headingEn": "What etching does",
    "type": "pictorial",
    "draw": "etchTransfer",
    "phone": "7 8 186 180;v 219 8 186 194;v 431 8 20 20 + 446 88 172 86;200 214 240 22",
    "phoneEn": "7 8 186 194;v 219 8 186 194;v 431 8 20 20 + 446 88 172 100;200 214 240 22",
    "captionZh": "蝕刻時光阻蓋住與未蓋住區域的不同結果",
    "captionEn": "What happens to covered and uncovered areas when the pattern is etched",
    "labels": [
      {
        "key": "resist",
        "zh": "光阻",
        "en": "Photoresist"
      },
      {
        "key": "onlyResist",
        "zh": "微影完成後，電路圖形只存在於光阻上",
        "en": "After lithography, the circuit pattern exists only in the photoresist"
      },
      {
        "key": "covered",
        "zh": "被光阻蓋住的地方",
        "en": "Areas covered by resist"
      },
      {
        "key": "protected",
        "zh": "受到保護",
        "en": "are protected"
      },
      {
        "key": "uncovered",
        "zh": "沒有被蓋住的地方",
        "en": "Uncovered areas"
      },
      {
        "key": "removed",
        "zh": "被去除",
        "en": "are removed"
      },
      {
        "key": "transfer",
        "zh": "把這個圖形「轉印」到底下的材料",
        "en": "\"Transfer\" that pattern into the material underneath"
      },
      {
        "key": "stencil",
        "zh": "光阻就是那張貼紙",
        "en": "The photoresist is that stencil"
      }
    ]
  },
  {
    "chapterId": "ch06",
    "headingZh": "怎麼知道什麼時候該停",
    "headingEn": "How to know when to stop",
    "captionZh": "從挖到下一層到終點偵測、再過度蝕刻的順序",
    "captionEn": "How the tool detects the endpoint from plasma light, then over etches",
    "type": "pictorial",
    "draw": "endpointTrace",
    "phone": "16 11 158 173 > 182 11 158 211;v 347 11 160 211 + 514 44 110 76;148 234 344 128;14 248 124 92 + 502 248 124 92",
    "phoneEn": "16 11 158 173 > 182 11 158 211;v 347 11 160 225 + 514 44 110 122;148 249 344 128;14 263 124 104 + 502 263 124 104",
    "labels": [
      {
        "key": "etchA",
        "zh": "挖穿目標材料",
        "en": "Etch clears the target",
        "from": "figure"
      },
      {
        "key": "next",
        "zh": "碰到下一層",
        "en": "Reaches the next layer",
        "from": "figure"
      },
      {
        "key": "chem",
        "zh": "電漿化學成分改變",
        "en": "Plasma chemistry changes",
        "from": "figure"
      },
      {
        "key": "light",
        "zh": "發光跟著改變",
        "en": "Emitted light changes",
        "from": "figure"
      },
      {
        "key": "colorInt",
        "zh": "顏色與強度都改變",
        "en": "Color and intensity shift",
        "from": "figure"
      },
      {
        "key": "ep",
        "zh": "終點偵測",
        "en": "Endpoint detection",
        "from": "figure"
      },
      {
        "key": "watch",
        "zh": "機台監測光判斷挖到底",
        "en": "Tool reads the light to know it is through",
        "from": "figure"
      },
      {
        "key": "oe",
        "zh": "過度蝕刻",
        "en": "Over etch",
        "from": "figure"
      },
      {
        "key": "clear",
        "zh": "多蝕刻一點確保清乾淨",
        "en": "A little longer to clear everywhere",
        "from": "figure"
      },
      {
        "key": "plasma",
        "zh": "電漿",
        "en": "Plasma"
      },
      {
        "key": "target",
        "zh": "目標材料",
        "en": "Target material"
      },
      {
        "key": "nextLayer",
        "zh": "下一層",
        "en": "The next layer"
      },
      {
        "key": "residue",
        "zh": "殘留",
        "en": "Residue"
      },
      {
        "key": "intensity",
        "zh": "強度",
        "en": "Intensity"
      },
      {
        "key": "under",
        "zh": "挖不夠會留下殘留",
        "en": "Too little leaves residue behind"
      },
      {
        "key": "damage",
        "zh": "挖太多則會傷到下層",
        "en": "Too much damages the layer underneath"
      }
    ]
  },
  {
    "chapterId": "ch06",
    "headingZh": "蝕刻之後",
    "headingEn": "After etching",
    "type": "flow",
    "phone": "22 8 183 148;v 230 8 180 134;v 434 8 179 148",
    "phoneEn": "22 8 183 163;v 230 8 180 134;v 434 8 179 148",
    "captionZh": "蝕刻完成後的去光阻、清洗與 AEI 檢查順序",
    "captionEn": "What happens after etching: strip, clean, then inspect (AEI)",
    "steps": [
      {
        "zh": "去光阻",
        "en": "Ashing / strip",
        "noteZh": "氧電漿燒掉光阻",
        "noteEn": "Oxygen plasma burns off the resist",
        "art": "ashStrip"
      },
      {
        "zh": "清洗",
        "en": "Clean",
        "art": "rinseLines"
      },
      {
        "zh": "AEI 蝕刻後檢查",
        "en": "After etch inspection (AEI)",
        "noteZh": "量測線寬與缺陷",
        "noteEn": "Measure line width and defects",
        "art": "aeiCheck"
      }
    ]
  },
  {
    "chapterId": "ch06",
    "headingZh": "越挖越深：高深寬比蝕刻",
    "headingEn": "Digging deeper: high-aspect-ratio etching",
    "captionZh": "孔越深時高深寬比蝕刻可能出現的問題",
    "captionEn": "What can go wrong as a high-aspect-ratio hole gets deeper",
    "type": "pictorial",
    "draw": "harHoles",
    "phone": "220 10 200 20;16 38 164 292 + 238 38 164 292;458 70 168 260",
    "phoneEn": "220 10 200 20;16 38 164 306 + 238 38 164 306;458 70 168 260",
    "labels": [
      {
        "key": "deeper",
        "zh": "孔越挖越深",
        "en": "The hole gets deeper",
        "from": "figure"
      },
      {
        "key": "ions",
        "zh": "離子越難抵達底部",
        "en": "Ions struggle to reach the bottom",
        "from": "figure"
      },
      {
        "key": "slow",
        "zh": "蝕刻速度變慢",
        "en": "The etch slows down",
        "from": "figure"
      },
      {
        "key": "bend",
        "zh": "孔變彎或扭曲",
        "en": "The hole bends or twists",
        "from": "figure"
      },
      {
        "key": "wide",
        "zh": "中段被挖得較寬",
        "en": "The middle becomes wider",
        "from": "figure"
      },
      {
        "key": "dozens",
        "zh": "深度可以是寬度的數十倍",
        "en": "Depths dozens of times their width"
      }
    ]
  },
  {
    "chapterId": "ch06",
    "headingZh": "現場異常徵兆與跨站根因排查",
    "headingEn": "Fab Failure Signatures & Root-Cause Diagnostics",
    "foldTables": true,
    "foldSection": true,
    "captionZh": "乾蝕刻三大致命異常與對應的永久防呆對策",
    "captionEn": "Three critical dry-etch failures and their permanent countermeasures",
    "type": "pictorial",
    "draw": "etchFailures",
    "labels": [
      {
        "key": "root",
        "zh": "乾蝕刻三大致命異常",
        "en": "Three critical dry-etch failures",
        "from": "figure"
      },
      {
        "key": "b1",
        "zh": "底部充電側向掏空",
        "en": "Charging-induced foot notching",
        "from": "figure"
      },
      {
        "key": "l1",
        "zh": "過蝕刻改用同步脈衝電漿",
        "en": "Pulsed plasma during over etch",
        "from": "figure"
      },
      {
        "key": "b2",
        "zh": "超深孔鼓出與扭曲",
        "en": "Deep-hole bowing and twisting",
        "from": "figure"
      },
      {
        "key": "l2",
        "zh": "超低溫蝕刻搭配硬遮罩",
        "en": "Cryogenic etch with hard masks",
        "from": "figure"
      },
      {
        "key": "b3",
        "zh": "密集小孔蝕刻不穿",
        "en": "Dense narrow vias not opened",
        "from": "figure"
      },
      {
        "key": "l3",
        "zh": "虛設圖形與蝕刻停止層",
        "en": "Dummy fill and an etch stop layer",
        "from": "figure"
      },
      {
        "key": "resist",
        "zh": "光阻",
        "en": "Resist"
      },
      {
        "key": "cond",
        "zh": "SOI 或閘極",
        "en": "Gate or SOI"
      },
      {
        "key": "oxide",
        "zh": "底部氧化矽絕緣層",
        "en": "Bottom oxide"
      },
      {
        "key": "elec",
        "zh": "電子",
        "en": "Electrons"
      },
      {
        "key": "plus",
        "zh": "正電荷",
        "en": "Positive charge"
      },
      {
        "key": "notch",
        "zh": "凹槽（Notch）",
        "en": "Foot notching"
      },
      {
        "key": "facet",
        "zh": "硬遮罩（Hardmask）邊緣隨蝕刻逐漸傾斜",
        "en": "Hardmask facet erosion"
      },
      {
        "key": "bow",
        "zh": "桶狀鼓出（Bowing）",
        "en": "Inflating hole diameter (bowing)"
      },
      {
        "key": "twist",
        "zh": "底部扭曲",
        "en": "Hole twisting"
      },
      {
        "key": "dense",
        "zh": "密集",
        "en": "Dense"
      },
      {
        "key": "iso",
        "zh": "孤立",
        "en": "Isolated"
      },
      {
        "key": "open",
        "zh": "窄孔未開通",
        "en": "Narrow via opens"
      },
      {
        "key": "punch",
        "zh": "寬孔打穿下層",
        "en": "Wide trench punch-through"
      }
    ]
  },
  {
    "chapterId": "ch06",
    "headingZh": "電漿蝕刻、Cryo-HAR 與 Bosch TSV 條例總覽",
    "headingEn": "Plasma Etch, Cryo-HAR & Bosch TSV Clauses",
    "foldTables": true,
    "foldSection": true,
    "type": "pictorial",
    "draw": "boschClauses",
    "phone": "200 12 240 30.9;16 62.5 146 157 + 170 62.5 146 157;324 62.5 146 157 + 478 62.5 146 157;30 254 344 165;414 286 184 174",
    "phoneEn": "200 12 240 30.9;16 62.5 146 172 + 170 62.5 146 172;324 62.5 146 172 + 478 62.5 146 172;30 269 344 179;414 301 184 196",
    "sourcedNumbers": true,
    "sourceZh": "每步秒數與波紋上限出自本段表格；波紋大小與孔的比例只是示意，沒有按深寬比畫。四類條例沿用原本的分支圖。",
    "sourceEn": "Step time and the scallop limit come from the table in this section. Scallop size and hole proportions are schematic and not drawn to the aspect ratio. The four categories are kept from the original branch diagram.",
    "captionZh": "四類蝕刻條例的代表應用，與波希法的三步循環",
    "captionEn": "Four etch clause categories and their uses, plus the three-step Bosch cycle",
    "labels": [
      {
        "key": "root",
        "zh": "電漿與原子層蝕刻條例",
        "en": "Plasma & atomic layer etch clauses",
        "from": "figure"
      },
      {
        "key": "b1",
        "zh": "電容／感應耦合 RIE",
        "en": "CCP vs. ICP reactive ion etch",
        "from": "figure"
      },
      {
        "key": "l1",
        "zh": "鰭片、溝槽、接觸孔與雙鑲嵌",
        "en": "Fins, STI, contacts and dual damascene",
        "from": "figure"
      },
      {
        "key": "b2",
        "zh": "極低溫高深寬比蝕刻",
        "en": "Cryogenic high-AR (Cryo-HAR) etch",
        "from": "figure"
      },
      {
        "key": "l2",
        "zh": "NAND 通道孔、DRAM 電容",
        "en": "NAND channel holes and DRAM capacitors",
        "from": "figure"
      },
      {
        "key": "b3",
        "zh": "波希法深矽蝕刻",
        "en": "Bosch deep RIE (DRIE)",
        "from": "figure"
      },
      {
        "key": "l3",
        "zh": "中介層與晶粒穿矽孔、MEMS",
        "en": "Interposer and die TSVs, and MEMS",
        "from": "figure"
      },
      {
        "key": "b4",
        "zh": "原子層蝕刻與選擇性釋放",
        "en": "ALE & selective isotropic release",
        "from": "figure"
      },
      {
        "key": "l4",
        "zh": "GAA 通道釋放與內間隔壁",
        "en": "GAA channel release and inner spacers",
        "from": "figure"
      },
      {
        "key": "fast",
        "zh": "高速交替循環",
        "en": "Rapid time-multiplexed cycles"
      },
      {
        "key": "step",
        "zh": "每步 1–3 秒",
        "en": "1–3 s each"
      },
      {
        "key": "sA",
        "zh": "SF₆ 等向性蝕刻矽",
        "en": "SF₆ isotropic Si etch"
      },
      {
        "key": "sB",
        "zh": "C₄F₈ 沉積鐵氟龍狀（-CF₂-）側壁保護膜",
        "en": "C₄F₈ Teflon-like (-CF₂-) polymer passivation"
      },
      {
        "key": "sC",
        "zh": "底部離子轟擊破膜繼續向下挖",
        "en": "Bottom directional ion depassivation"
      },
      {
        "key": "scallop",
        "zh": "微扇形波紋",
        "en": "Controlled sidewall scallops"
      },
      {
        "key": "lt50",
        "zh": "控制於 < 50 nm",
        "en": "< 50 nm"
      },
      {
        "key": "why50",
        "zh": "避免銅阻障層斷裂",
        "en": "for continuous Ta/Cu seed coverage"
      }
    ]
  },
  {
    "chapterId": "ch06",
    "headingZh": "定量物理定律與 3D 製程視窗",
    "headingEn": "Quantitative Governing Laws & 3D Process Windows",
    "foldTables": true,
    "foldSection": true,
    "type": "pictorial",
    "draw": "etchLaws",
    "phone": "170 12 300 29.5;16 63 300 235;324 63 300 235;264 317 112 17;19 341 344 156;444 334 158 139;170 502 300 26",
    "phoneEn": "170 12 300 29.5;16 63 300 235;324 63 300 235;246 317 148 18;19 341 344 170;444 334 158 139;170 518 300 24",
    "sourcedNumbers": true,
    "sourceZh": "每循環剝離的厚度出自本段表格；原子大小與排列只是示意，虛線是原本的表面。三條定律與對策沿用原本的分支圖。",
    "sourceEn": "The thickness removed per cycle comes from the table in this section. Atom size and arrangement are schematic; the dashed line is the original surface. The three laws and responses are kept from the original branch diagram.",
    "captionZh": "三大蝕刻定律的對策，與原子層蝕刻的自限循環",
    "captionEn": "What each etch law drives, and the self-limiting ALE cycle",
    "labels": [
      {
        "key": "root",
        "zh": "電漿與原子層蝕刻定律",
        "en": "Plasma & ALE quantitative laws",
        "from": "figure"
      },
      {
        "key": "b1",
        "zh": "鞘層與離子入射角定律",
        "en": "Sheath & ion angular spread law",
        "from": "figure"
      },
      {
        "key": "l1",
        "zh": "高偏壓讓離子直射深孔底",
        "en": "High bias drives ions straight to hole bottoms",
        "from": "figure"
      },
      {
        "key": "b2",
        "zh": "深寬比相依蝕刻 ARDE",
        "en": "Aspect-ratio dependent etch (ARDE)",
        "from": "figure"
      },
      {
        "key": "l2",
        "zh": "需高選擇比蝕刻停止層",
        "en": "Requires high-selectivity etch stop layers",
        "from": "figure"
      },
      {
        "key": "b3",
        "zh": "原子層蝕刻協同因子",
        "en": "ALE synergy factor law",
        "from": "figure"
      },
      {
        "key": "l3",
        "zh": "消除 RIE Lag 與晶格損傷",
        "en": "Removes RIE lag and lattice damage",
        "from": "figure"
      },
      {
        "key": "modA",
        "zh": "單獨通入改質氣體",
        "en": "Neither chemical modification alone"
      },
      {
        "key": "ionB1",
        "zh": "單獨以低能",
        "en": "nor sub-sputter-threshold"
      },
      {
        "key": "ionB2",
        "zh": "轟擊",
        "en": "ions"
      },
      {
        "key": "none",
        "zh": "均不蝕刻",
        "en": "etch alone"
      },
      {
        "key": "alt",
        "zh": "兩步交替",
        "en": "Sequential cycling"
      },
      {
        "key": "perCycle",
        "zh": "每循環精準剝離 0.1–0.3 nm",
        "en": "Removes 0.1–0.3 nm/cycle"
      }
    ]
  },
  {
    "chapterId": "ch06",
    "headingZh": "電漿：蝕刻的工具",
    "headingEn": "Plasma: the etching tool",
    "type": "pictorial",
    "draw": "plasma",
    "phone": "16 8 344 315;364 35 262 298",
    "phoneEn": "16 8 344 315;364 35 262 298",
    "captionZh": "氣體變成電漿：離子、電子與活潑原子團各司其職",
    "captionEn": "Gas turned into plasma: ions, electrons and reactive fragments each have a job",
    "labels": [
      {
        "key": "plasmaIs",
        "zh": "電漿是氣體被高能量激發後的狀態",
        "en": "A plasma is a gas that has been excited by high energy"
      },
      {
        "key": "fourth",
        "zh": "物質的第四態",
        "en": "The fourth state of matter"
      },
      {
        "key": "gasIn",
        "zh": "通入特定氣體",
        "en": "Feeds specific gases"
      },
      {
        "key": "vacuum",
        "zh": "真空腔體",
        "en": "A vacuum chamber"
      },
      {
        "key": "rf",
        "zh": "射頻電力",
        "en": "Radio-frequency (RF) power"
      },
      {
        "key": "glow",
        "zh": "腔體裡會發出微弱的光",
        "en": "The chamber gives off a faint glow"
      },
      {
        "key": "ions",
        "zh": "離子",
        "en": "Ions"
      },
      {
        "key": "electrons",
        "zh": "電子",
        "en": "Electrons"
      },
      {
        "key": "radicals",
        "zh": "非常活潑的原子團",
        "en": "Highly reactive fragments of molecules"
      },
      {
        "key": "fastPrecise",
        "zh": "又快又準地往下挖",
        "en": "Etch downward both fast and precisely"
      },
      {
        "key": "ionsDirection",
        "zh": "離子則負責提供方向",
        "en": "The ions provide the direction"
      },
      {
        "key": "radicalsReact",
        "zh": "活潑原子團負責和材料發生化學反應",
        "en": "The reactive fragments in the plasma react chemically with the material"
      }
    ]
  },
  {
    "chapterId": "ch06",
    "headingZh": "蝕刻要看哪些指標",
    "headingEn": "What to measure in etching",
    "type": "pictorial",
    "draw": "etchMetrics",
    "phone": "14 24 344 232;378 10 248 252",
    "phoneEn": "14 24 344 246;378 10 248 266",
    "captionZh": "一個蝕刻溝槽上的五個指標",
    "captionEn": "Five etch metrics on one etched trench",
    "labels": [
      {
        "key": "afterLitho",
        "zh": "微影後",
        "en": "After lithography"
      },
      {
        "key": "afterEtch",
        "zh": "蝕刻後",
        "en": "After etching"
      },
      {
        "key": "targetMat",
        "zh": "要挖的材料",
        "en": "The target material"
      },
      {
        "key": "notWanted",
        "zh": "不想挖的材料",
        "en": "The materials you do not want to etch"
      },
      {
        "key": "selResist",
        "zh": "對光阻的選擇比",
        "en": "Selectivity to the photoresist"
      },
      {
        "key": "selUnder",
        "zh": "對下層材料的選擇比",
        "en": "selectivity to the layer underneath"
      },
      {
        "key": "rate",
        "zh": "蝕刻率",
        "en": "Etch rate"
      },
      {
        "key": "uniformity",
        "zh": "均勻度",
        "en": "Uniformity"
      },
      {
        "key": "selectivity",
        "zh": "選擇比",
        "en": "Selectivity"
      },
      {
        "key": "profile",
        "zh": "輪廓",
        "en": "Profile"
      },
      {
        "key": "cd",
        "zh": "CD 變化",
        "en": "CD change"
      }
    ]
  },
  {
    "chapterId": "ch06",
    "headingZh": "常見異常",
    "headingEn": "Common problems",
    "type": "pictorial",
    "draw": "etchDefects",
    "captionZh": "五種蝕刻異常長什麼樣，以及各自的結果",
    "captionEn": "Five etch problems: what each looks like and what it causes",
    "labels": [
      {
        "key": "under",
        "zh": "蝕刻不足",
        "en": "Under etch"
      },
      {
        "key": "underR",
        "zh": "殘留材料，造成斷路",
        "en": "Leftover material causes open circuits"
      },
      {
        "key": "over",
        "zh": "過度蝕刻",
        "en": "Over etch"
      },
      {
        "key": "overR",
        "zh": "傷到下層材料",
        "en": "Damage to the layer underneath"
      },
      {
        "key": "cd",
        "zh": "CD 偏移",
        "en": "CD shift"
      },
      {
        "key": "cdR",
        "zh": "線寬不合格",
        "en": "Line width out of spec"
      },
      {
        "key": "particle",
        "zh": "微粒",
        "en": "Particles"
      },
      {
        "key": "particleR",
        "zh": "缺陷、短路",
        "en": "Defects, shorts"
      },
      {
        "key": "loading",
        "zh": "負載效應",
        "en": "Loading effect"
      },
      {
        "key": "loadingR",
        "zh": "同一顆晶粒內深度不一致",
        "en": "Different depths within one die"
      },
      {
        "key": "dense",
        "zh": "密",
        "en": "Dense"
      },
      {
        "key": "sparse",
        "zh": "疏",
        "en": "Sparse"
      }
    ]
  }
];
