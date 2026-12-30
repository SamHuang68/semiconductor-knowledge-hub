// ch12 的段落示意圖規格：章節頁只載入本章這一檔（section-diagrams.js 的 loadSectionDiagrams）。
// 規則與查核方式見 data/section-diagrams.js 開頭；全部章節的彙總陣列也在該檔，供檢查腳本使用。
export const SECTION_DIAGRAMS = [
  {
    "chapterId": "ch12",
    "headingZh": "平面電晶體的極限",
    "headingEn": "The limits of the planar transistor",
    "type": "pictorial",
    "draw": "planarLeak",
    "phone": "4 6 344 232;395 28 232 126;395 170 232 40;148 248 344 72",
    "phoneEn": "4 6 344 232;395 28 232 142;395 184 232 68;148 275 344 72",
    "captionZh": "平面電晶體縮小後的兩條漏電路徑（以 NMOS 示意）",
    "captionEn": "Two leakage paths in a shrinking planar transistor (NMOS shown)",
    "labels": [
      {
        "key": "fromAbove",
        "zh": "閘極只從上方控制通道",
        "en": "The gate controls the channel only from above"
      },
      {
        "key": "gate",
        "zh": "閘極",
        "en": "Gate"
      },
      {
        "key": "source",
        "zh": "源極",
        "en": "Source"
      },
      {
        "key": "drain",
        "zh": "汲極",
        "en": "Drain"
      },
      {
        "key": "channel",
        "zh": "通道",
        "en": "Channel"
      },
      {
        "key": "insulator",
        "zh": "閘極絕緣層",
        "en": "Gate insulator"
      },
      {
        "key": "tooClose",
        "zh": "源極和汲極靠得太近",
        "en": "The source and drain get too close together"
      },
      {
        "key": "sneak",
        "zh": "下方較深的地方就會有電流「偷偷溜過去」",
        "en": "Current \"sneaks through\" deeper down"
      },
      {
        "key": "faucet",
        "zh": "即使閘極關閉也一樣，就像水龍頭關不緊",
        "en": "Even when the gate is off, like a faucet that will not shut tight"
      },
      {
        "key": "thinner",
        "zh": "絕緣層越做越薄",
        "en": "The insulator was made thinner and thinner"
      },
      {
        "key": "tunnel",
        "zh": "電子會直接穿過去，造成漏電",
        "en": "Electrons could tunnel straight through it, causing leakage"
      },
      {
        "key": "twoPaths",
        "zh": "產業的解法分成兩條路",
        "en": "The industry took two paths to solve this"
      },
      {
        "key": "materials",
        "zh": "換材料",
        "en": "Change the materials"
      },
      {
        "key": "structure",
        "zh": "換結構",
        "en": "Change the structure"
      }
    ]
  },
  {
    "chapterId": "ch12",
    "headingZh": "換材料：應變矽與 HKMG",
    "headingEn": "Changing the materials: strained silicon and HKMG",
    "captionZh": "換材料的兩種做法：應變矽與 HKMG",
    "captionEn": "The two materials-based fixes compared: strained silicon and HKMG.",
    "type": "pictorial",
    "draw": "strainHkmg",
    "labels": [
      {
        "key": "strained",
        "zh": "應變矽",
        "en": "Strained silicon"
      },
      {
        "key": "stretch",
        "zh": "把矽的晶格輕微拉開或擠壓",
        "en": "Slightly stretching or squeezing the silicon crystal lattice"
      },
      {
        "key": "faster",
        "zh": "讓電子和電洞跑得更快",
        "en": "Lets electrons and holes move faster"
      },
      {
        "key": "eg",
        "zh": "例如",
        "en": "For example"
      },
      {
        "key": "pmos",
        "zh": "PMOS",
        "en": "PMOS"
      },
      {
        "key": "sdSige",
        "zh": "源極和汲極長入矽鍺",
        "en": "Silicon germanium is grown into the source and drain"
      },
      {
        "key": "gate",
        "zh": "閘極",
        "en": "Gate"
      },
      {
        "key": "squeeze",
        "zh": "擠壓通道",
        "en": "Squeeze the channel"
      },
      {
        "key": "lattice",
        "zh": "晶格",
        "en": "Lattice"
      },
      {
        "key": "hkmg",
        "zh": "HKMG",
        "en": "HKMG"
      },
      {
        "key": "highkUse",
        "zh": "改用高介電常數的絕緣層",
        "en": "A high-k gate insulator"
      },
      {
        "key": "moved",
        "zh": "閘極也從多晶矽改回金屬",
        "en": "The gate also moved from polysilicon back to metal"
      },
      {
        "key": "si",
        "zh": "矽",
        "en": "Silicon"
      },
      {
        "key": "poly",
        "zh": "多晶矽",
        "en": "Polysilicon"
      },
      {
        "key": "metal",
        "zh": "金屬",
        "en": "Metal"
      },
      {
        "key": "insul",
        "zh": "絕緣層",
        "en": "Gate insulator"
      },
      {
        "key": "highk",
        "zh": "高介電常數",
        "en": "High-k"
      },
      {
        "key": "leak",
        "zh": "漏電",
        "en": "Leakage"
      },
      {
        "key": "thicker",
        "zh": "比較厚的絕緣層",
        "en": "A thicker layer"
      },
      {
        "key": "same",
        "zh": "同樣的控制力",
        "en": "the same control"
      },
      {
        "key": "less",
        "zh": "減少漏電",
        "en": "Reducing leakage"
      }
    ]
  },
  {
    "chapterId": "ch12",
    "headingZh": "GAA：閘極完全包住通道",
    "headingEn": "GAA: the gate wraps all the way around",
    "type": "pictorial",
    "draw": "gaaFlow",
    "phone": "10 5 158 163 > 238 5 158 163;v466 5 158 163 > 10 181.3 158 212;v238 181.3 158 212 > 466 181.3 158 212;14 400 300 20;318 400 300 20",
    "phoneEn": "10 5 158 191 > 238 5 158 191;v466 5 158 191 > 10 209.9 158 269;v238 209.9 158 269 > 466 209.9 158 269;14 486 300 20;318 486 300 20",
    "captionZh": "GAA 六步：A、C、D、E 沿通道，B、F 垂直通道剖面",
    "captionEn": "GAA in six steps: A, C, D, E cut along the channel; B, F cut across it",
    "labels": [
      {
        "key": "epi",
        "zh": "交替磊晶矽與矽鍺",
        "en": "Alternate silicon and SiGe epitaxy"
      },
      {
        "key": "fin",
        "zh": "做出鰭狀結構",
        "en": "Form fin-shaped stacks"
      },
      {
        "key": "dummy",
        "zh": "做假閘極",
        "en": "Build dummy gate"
      },
      {
        "key": "inner",
        "zh": "做內側間隔物",
        "en": "Form inner spacers"
      },
      {
        "key": "release",
        "zh": "挖掉矽鍺、釋放通道",
        "en": "Remove SiGe to release the channels"
      },
      {
        "key": "fill",
        "zh": "填入閘極材料",
        "en": "Fill in the gate"
      },
      {
        "key": "critical",
        "zh": "最關鍵的一步",
        "en": "The most critical step"
      },
      {
        "key": "selective",
        "zh": "選擇比極高的蝕刻",
        "en": "An etch with extremely high selectivity"
      },
      {
        "key": "suspended",
        "zh": "懸空的矽通道",
        "en": "Silicon channel suspended"
      },
      {
        "key": "ald",
        "zh": "ALD",
        "en": "ALD"
      },
      {
        "key": "insulatorMetal",
        "zh": "閘極絕緣層和金屬",
        "en": "The gate insulator and metal"
      },
      {
        "key": "si",
        "zh": "矽",
        "en": "Silicon"
      },
      {
        "key": "sige",
        "zh": "矽鍺",
        "en": "Silicon germanium"
      },
      {
        "key": "dummyGate",
        "zh": "假閘極",
        "en": "Dummy gate"
      },
      {
        "key": "innerSpacer",
        "zh": "內側間隔物",
        "en": "Inner spacer"
      }
    ]
  },
  {
    "chapterId": "ch12",
    "headingZh": "背面供電：把電源線搬到背面",
    "headingEn": "Backside power delivery: moving the power lines to the back",
    "type": "pictorial",
    "draw": "backsidePower",
    "phone": "14 8 298 185;326 8 300 185;16.9 216.3 138.2 136.3 > 172.9 216.3 138.2 136.3;v328.9 216.3 138.2 136.3 > 484.9 216.3 138.2 136.3",
    "phoneEn": "14 8 298 185;326 8 300 200;16.9 230.6 138.2 164.9 > 172.9 230.6 138.2 164.9;v328.9 230.6 138.2 164.9 > 484.9 230.6 138.2 164.9",
    "captionZh": "正面與背面供電對照，以及背面供電四步（翻面後方向相反）",
    "captionEn": "Front vs. backside power, and the four steps (flipped steps face the other way)",
    "labels": [
      {
        "key": "traditional",
        "zh": "傳統上",
        "en": "Traditionally"
      },
      {
        "key": "drop",
        "zh": "電壓下降",
        "en": "Voltage drop"
      },
      {
        "key": "congested",
        "zh": "擁擠",
        "en": "Congested"
      },
      {
        "key": "transistors",
        "zh": "電晶體",
        "en": "Transistors"
      },
      {
        "key": "front",
        "zh": "正面",
        "en": "Front"
      },
      {
        "key": "back",
        "zh": "背面",
        "en": "Back"
      },
      {
        "key": "bspdn",
        "zh": "背面供電",
        "en": "Backside power delivery"
      },
      {
        "key": "carrier",
        "zh": "承載晶圓",
        "en": "Carrier wafer"
      },
      {
        "key": "thin",
        "zh": "磨到極薄",
        "en": "Extremely thin"
      },
      {
        "key": "wiring",
        "zh": "電源導線",
        "en": "Power wiring"
      },
      {
        "key": "leavesFront",
        "zh": "正面就能留給訊號線使用",
        "en": "Leaves the front for signal wiring"
      },
      {
        "key": "stable",
        "zh": "電源也更穩定",
        "en": "makes the power supply more stable"
      },
      {
        "key": "signal",
        "zh": "訊號線",
        "en": "Signal lines"
      },
      {
        "key": "power",
        "zh": "電源線",
        "en": "Power lines"
      },
      {
        "key": "bonded",
        "zh": "接合到另一片承載晶圓上",
        "en": "Bonded to a carrier wafer"
      },
      {
        "key": "flipped",
        "zh": "翻過來",
        "en": "The stack is flipped over"
      },
      {
        "key": "thinned",
        "zh": "把原本的晶圓磨到極薄",
        "en": "The original wafer is thinned until it is extremely thin"
      },
      {
        "key": "built",
        "zh": "在背面做出電源導線",
        "en": "Power wiring is built on its back"
      }
    ]
  },
  {
    "chapterId": "ch12",
    "headingZh": "定量物理定律與 3D 製程視窗",
    "headingEn": "Quantitative Governing Laws & 3D Process Windows",
    "foldTables": true,
    "type": "pictorial",
    "foldSection": true,
    "captionZh": "三大微縮定律及其對電晶體架構的意義",
    "captionEn": "Three transistor scaling laws and what each means for device design.",
    "draw": "scalingLaws",
    "phone": "14 10 130 20;14 48 148 139 + 191 48 134 139;346 48 128 139 + 494 48 127 139;14 218 153 72;193 207 187 112;432 207 187 112;14 350 132 72;196 342 182 107;436 342 182 107",
    "phoneEn": "14 10 160 20;14 48 134 139 + 191 48 134 139;346 48 128 139 + 494 48 127 139;14 209 122 96;193 207 187 112;415 207 208 112;14 343 134 86;196 342 182 107;436 342 182 107",
    "labels": [
      {
        "key": "root",
        "zh": "電晶體微縮定量定律",
        "en": "Transistor scaling laws",
        "from": "figure"
      },
      {
        "key": "b0",
        "zh": "靜電特徵長度定律",
        "en": "Electrostatic scaling length law",
        "from": "figure"
      },
      {
        "key": "l0",
        "zh": "極短閘長下僅 GAA 守住靜電",
        "en": "At the shortest gates only GAA keeps control",
        "from": "figure"
      },
      {
        "key": "b1",
        "zh": "立體有效通道寬度定律",
        "en": "Effective channel width law",
        "from": "figure"
      },
      {
        "key": "l1",
        "zh": "奈米片寬連續可調、電流更高",
        "en": "Tunable sheet width, higher drive current",
        "from": "figure"
      },
      {
        "key": "b2",
        "zh": "汲極誘發能障降低定律",
        "en": "DIBL exponential law",
        "from": "figure"
      },
      {
        "key": "l2",
        "zh": "超低電壓下仍保有開關比",
        "en": "Keeps on/off ratio at ultra-low voltage",
        "from": "figure"
      },
      {
        "key": "planar",
        "zh": "平面",
        "en": "Planar"
      },
      {
        "key": "finfet",
        "zh": "FinFET",
        "en": "FinFET"
      },
      {
        "key": "gaa",
        "zh": "GAA 奈米片",
        "en": "GAA nanosheet"
      },
      {
        "key": "drain",
        "zh": "汲極",
        "en": "Drain"
      },
      {
        "key": "length",
        "zh": "靜電特徵長度",
        "en": "Scaling length"
      },
      {
        "key": "integer",
        "zh": "只能以整數顆鰭片",
        "en": "Quantized to integer fins"
      },
      {
        "key": "tune",
        "zh": "連續微調奈米片寬度",
        "en": "Continuous layout tuning of sheet width"
      },
      {
        "key": "barrier",
        "zh": "能障",
        "en": "Barrier"
      }
    ]
  },
  {
    "chapterId": "ch12",
    "headingZh": "現場異常徵兆與跨站根因排查",
    "headingEn": "Fab Failure Signatures & Root-Cause Diagnostics",
    "foldTables": true,
    "type": "branch",
    "foldSection": true,
    "captionZh": "前段三大核心異常與對應的永久防呆對策",
    "captionEn": "Three critical FEOL failure modes and the countermeasure for each.",
    "root": {
      "zh": "前段三大核心異常",
      "en": "Three critical FEOL failure modes",
      "icon": "risk"
    },
    "branches": [
      {
        "zh": "奈米片沾黏與內間隔層掏空",
        "en": "Nanosheet stiction, spacer short",
        "leafZh": "乾式氣相釋放並以原子層蝕刻控深",
        "leafEn": "Dry vapor release plus ALE recess control",
        "art": "sheetStick",
        "leafArt": "sheetClear"
      },
      {
        "zh": "底部寄生漏電與磊晶空洞",
        "en": "Sub-fin leakage, epi merge voids",
        "leafZh": "底部介電隔離加循環沉積回蝕",
        "leafEn": "BDI layer plus cyclic dep-etch epitaxy",
        "art": "subFinLeak",
        "leafArt": "bottomIsolation"
      },
      {
        "zh": "背面接觸孔疊對偏移",
        "en": "Backside contact overlay shift",
        "leafZh": "自對準背面接觸加高階畸變補償",
        "leafEn": "Self-aligned backside contact plus CPE",
        "art": "backViaOff",
        "leafArt": "backViaAligned"
      }
    ],
    "tone": "risk"
  },
  {
    "chapterId": "ch12",
    "headingZh": "結構演進一覽",
    "headingEn": "The evolution at a glance",
    "type": "pictorial",
    "draw": "sacrificial",
    "captionZh": "先做一個假的，再換成真的：三種犧牲層",
    "captionEn": "Build a fake one first, then swap in the real one: three sacrificial layers",
    "labels": [
      {
        "key": "heavy",
        "zh": "先進製程大量使用犧牲層",
        "en": "Advanced processes make heavy use of sacrificial layers"
      },
      {
        "key": "dummy",
        "zh": "先做假閘極再換成金屬閘極",
        "en": "Building a dummy gate and replacing it with a metal gate"
      },
      {
        "key": "sige",
        "zh": "先長矽鍺再把它挖掉",
        "en": "Growing SiGe and then removing it"
      },
      {
        "key": "helper",
        "zh": "多重曝光中先做出、之後再移除的輔助圖形",
        "en": "Helper patterns in multiple patterning that are removed afterward"
      },
      {
        "key": "dummyGate",
        "zh": "假閘極",
        "en": "Dummy gate"
      },
      {
        "key": "metalGate",
        "zh": "金屬閘極",
        "en": "Metal gate"
      },
      {
        "key": "sigeName",
        "zh": "矽鍺",
        "en": "SiGe"
      },
      {
        "key": "helperName",
        "zh": "輔助圖形",
        "en": "Helper patterns"
      },
      {
        "key": "spacer",
        "zh": "間隔物",
        "en": "Spacers"
      },
      {
        "key": "why",
        "zh": "為什麼",
        "en": "Why"
      },
      {
        "key": "why1a",
        "zh": "最終要的材料",
        "en": "The final material"
      },
      {
        "key": "why1b",
        "zh": "可能承受不了前面步驟的高溫",
        "en": "may not survive the high temperatures of earlier steps"
      },
      {
        "key": "why2",
        "zh": "或者根本無法直接做成那個形狀",
        "en": "or it simply cannot be formed into that shape directly"
      },
      {
        "key": "hold",
        "zh": "只好先用容易加工的材料「佔位」",
        "en": "so an easy-to-process material \"holds the place\" first"
      }
    ]
  }
];
