// ch10 的段落示意圖規格：章節頁只載入本章這一檔（section-diagrams.js 的 loadSectionDiagrams）。
// 規則與查核方式見 data/section-diagrams.js 開頭；全部章節的彙總陣列也在該檔，供檢查腳本使用。
export const SECTION_DIAGRAMS = [
  {
    "chapterId": "ch10",
    "headingZh": "接觸窗與導通孔",
    "headingEn": "Contacts and vias",
    "phone": "61 14 345 208;442 10 164 206",
    "captionZh": "接觸窗與導通孔在導線結構中的位置",
    "captionEn": "Where contacts and vias sit between the transistor and the metal layers.",
    "type": "pictorial",
    "draw": "contactsVias",
    "labels": [
      {
        "key": "upper",
        "zh": "上層金屬",
        "en": "Upper metal layer",
        "from": "figure"
      },
      {
        "key": "via",
        "zh": "導通孔",
        "en": "Via",
        "from": "figure"
      },
      {
        "key": "viaN",
        "zh": "連接上下兩層金屬",
        "en": "Connects two metal layers",
        "from": "figure"
      },
      {
        "key": "m1",
        "zh": "第一層金屬",
        "en": "First metal layer",
        "from": "figure"
      },
      {
        "key": "contact",
        "zh": "接觸窗",
        "en": "Contact",
        "from": "figure"
      },
      {
        "key": "contactN",
        "zh": "絕緣層中的孔，通常填鎢",
        "en": "Insulator hole, usually tungsten-filled",
        "from": "figure"
      },
      {
        "key": "tr",
        "zh": "電晶體",
        "en": "Transistor",
        "from": "figure"
      },
      {
        "key": "insul",
        "zh": "絕緣層",
        "en": "Insulating layer"
      },
      {
        "key": "bad",
        "zh": "導通孔沒有接好",
        "en": "The via did not connect"
      },
      {
        "key": "open",
        "zh": "斷路",
        "en": "Open circuit"
      }
    ]
  },
  {
    "chapterId": "ch10",
    "headingZh": "低介電常數材料",
    "headingEn": "Low-k dielectrics",
    "phone": "24 9 244 163;294 50 52 32;v 362 9 263 250",
    "phoneEn": "24 9 244 193;290 66 60 32;v 362 9 263 275",
    "captionZh": "低介電常數材料：降低導線間電容效應，但結構脆弱",
    "captionEn": "Why low-k dielectrics are used between wires, and why they are fragile.",
    "type": "pictorial",
    "draw": "lowK",
    "labels": [
      {
        "key": "insul",
        "zh": "絕緣層",
        "en": "Insulating material"
      },
      {
        "key": "close",
        "zh": "兩條靠得很近的導線就像一個小電容",
        "en": "Two wires close together act like a small capacitor"
      },
      {
        "key": "cap",
        "zh": "小電容",
        "en": "Small capacitor"
      },
      {
        "key": "slow",
        "zh": "拖慢訊號、增加耗電",
        "en": "Slows signals down and increases power consumption"
      },
      {
        "key": "reduce",
        "zh": "為了減少這個影響",
        "en": "To reduce this effect"
      },
      {
        "key": "lowk",
        "zh": "低介電常數材料（Low-k）",
        "en": "Low dielectric constant materials (low-k)"
      },
      {
        "key": "pores",
        "zh": "常常帶有微小的孔洞",
        "en": "Often contain tiny pores"
      },
      {
        "key": "weak",
        "zh": "結構比較脆弱",
        "en": "Mechanically weak"
      },
      {
        "key": "damage",
        "zh": "容易受損",
        "en": "Easily damaged"
      },
      {
        "key": "etch",
        "zh": "蝕刻",
        "en": "Etching"
      },
      {
        "key": "cmp",
        "zh": "CMP",
        "en": "CMP"
      },
      {
        "key": "pkg",
        "zh": "封裝",
        "en": "Packaging"
      }
    ]
  },
  {
    "chapterId": "ch10",
    "headingZh": "越來越細的挑戰",
    "headingEn": "The challenges of ever-thinner wires",
    "labels": [
      {
        "key": "thinner",
        "zh": "導線越做越細",
        "en": "As wires get thinner"
      },
      {
        "key": "resistance",
        "zh": "電阻變高",
        "en": "Higher resistance"
      },
      {
        "key": "barrier",
        "zh": "阻障層",
        "en": "Barrier layer"
      },
      {
        "key": "cap",
        "zh": "覆蓋層",
        "en": "Cap layer"
      },
      {
        "key": "barrierShare",
        "zh": "阻障層占的比例變大",
        "en": "The barrier layer takes up a larger share of the space"
      },
      {
        "key": "scatter",
        "zh": "電子也更容易被散射",
        "en": "Electrons scatter more easily"
      },
      {
        "key": "em",
        "zh": "電遷移",
        "en": "Electromigration"
      },
      {
        "key": "longCurrent",
        "zh": "電流長時間流過時",
        "en": "Long-term current flow"
      },
      {
        "key": "electrons",
        "zh": "電子",
        "en": "Electrons"
      },
      {
        "key": "pushAtoms",
        "zh": "把金屬原子一點一點推走",
        "en": "Pushes metal atoms away bit by bit"
      },
      {
        "key": "voids",
        "zh": "形成空洞而斷線",
        "en": "Forming voids that break the wire"
      },
      {
        "key": "kh",
        "zh": "銅磨完之後不能放太久",
        "en": "Don't leave copper sitting after CMP"
      },
      {
        "key": "done",
        "zh": "銅 CMP 完成",
        "en": "Copper CMP is done"
      },
      {
        "key": "capDep",
        "zh": "鋪上覆蓋層",
        "en": "The cap layer deposition"
      },
      {
        "key": "qt",
        "zh": "Q-Time 限制",
        "en": "Q-time limit"
      },
      {
        "key": "over",
        "zh": "超過時間",
        "en": "If it is exceeded"
      },
      {
        "key": "corrode",
        "zh": "裸露的銅很容易氧化和腐蝕",
        "en": "Bare copper oxidizes and corrodes easily"
      },
      {
        "key": "eng",
        "zh": "工程師判斷處理方式",
        "en": "An engineer decides how to handle the lot"
      }
    ],
    "type": "pictorial",
    "draw": "thinWires",
    "phone": "277 3 86 22;14 32 300 243;326 32 300 234;253 295 134 20;73 332 138 72;v 218 328 343 180.5",
    "phoneEn": "248 3 144 22;14 32 300 256;326 32 300 234;200 309 240 20;73 347 138 72;v 218 343 343 195.5",
    "captionZh": "導線變細的兩大問題，與銅 CMP 後的 Q-Time",
    "captionEn": "Two problems that grow as wires get thinner, and the Q-time after copper CMP"
  },
  {
    "chapterId": "ch10",
    "headingZh": "定量物理定律與 3D 製程視窗",
    "headingEn": "Quantitative Governing Laws & 3D Process Windows",
    "foldSection": true,
    "type": "pictorial",
    "draw": "rcLevers",
    "sourcedNumbers": true,
    "phone": "16 12 231 266;274 18 339 112;274 156 339 114;20 294 280 112;303 300 296 112",
    "captionZh": "降低互連延遲的兩條路，與細導線的電阻率暴增",
    "captionEn": "Two levers on interconnect RC delay, and the resistivity spike in thin wires",
    "sourceZh": "30–45% 與 5–10 倍出自本段表格；導線與孔洞的大小只是示意。根與兩條分支沿用原本的分支圖。",
    "sourceEn": "The 30–45% and 5–10× come from the table in this section. Wire and pore sizes are schematic. The root and both branches are kept from the original branch diagram.",
    "labels": [
      {
        "key": "root",
        "zh": "互連 RC 延遲",
        "en": "Interconnect RC delay",
        "from": "figure"
      },
      {
        "key": "rootN",
        "zh": "與導線長度平方成正比",
        "en": "Scales with wire length squared",
        "from": "figure"
      },
      {
        "key": "b1",
        "zh": "降低有效介電常數",
        "en": "Lower the effective k",
        "from": "figure"
      },
      {
        "key": "l1",
        "zh": "多孔超低介電質與氣隙",
        "en": "Porous ultra-low-k and air gaps",
        "from": "figure"
      },
      {
        "key": "b2",
        "zh": "縮短導線長度",
        "en": "Shorten the wire length",
        "from": "figure"
      },
      {
        "key": "l2",
        "zh": "垂直堆疊使延遲功耗驟降",
        "en": "Vertical stacks slash delay, power",
        "from": "figure"
      },
      {
        "key": "pct",
        "zh": "30–45%",
        "en": "30–45%"
      },
      {
        "key": "rho",
        "zh": "奈米導線電阻率",
        "en": "Size-Effect Resistivity"
      },
      {
        "key": "x",
        "zh": "5–10 倍",
        "en": "5–10×"
      },
      {
        "key": "spike",
        "zh": "銅電阻率暴增",
        "en": "Causing resistivity to spike"
      }
    ]
  },
  {
    "chapterId": "ch10",
    "headingZh": "現場異常徵兆與跨站根因排查",
    "headingEn": "Fab Failure Signatures & Root-Cause Diagnostics",
    "foldTables": true,
    "type": "branch",
    "foldSection": true,
    "tone": "risk",
    "captionZh": "後段導線三大核心異常與對應的永久防呆對策",
    "captionEn": "Three critical BEOL failure modes and the countermeasure for each.",
    "root": {
      "zh": "後段導線三大核心異常",
      "en": "Three critical BEOL failure modes",
      "icon": "risk"
    },
    "branches": [
      {
        "zh": "雙鑲嵌通孔底部開路",
        "en": "Dual-damascene via bottom open",
        "leafZh": "無阻障層\u200b由下而上金屬填孔",
        "leafEn": "Barrierless bottom-up metal via fill",
        "icon": "step",
        "art": "viaResidue",
        "leafArt": "viaBottomUp"
      },
      {
        "zh": "超低介電質\u200b電漿損傷擊穿",
        "en": "ULK plasma damage and TDDB",
        "leafZh": "還原電漿去光阻\u200b並修補孔隙",
        "leafEn": "Reducing-plasma ash plus pore sealing",
        "icon": "plasma",
        "art": "ulkBreakdown",
        "leafArt": "ulkSealed"
      },
      {
        "zh": "電遷移空洞與擠出短路",
        "en": "Electromigration void and hillock",
        "leafZh": "鈷蓋層加 Blech 長度規則",
        "leafEn": "Cobalt cap plus Blech length limits",
        "icon": "electromigration",
        "art": "emHillock",
        "leafArt": "emShortLine"
      }
    ]
  },
  {
    "chapterId": "ch10",
    "headingZh": "從鋁到銅",
    "headingEn": "From aluminum to copper",
    "type": "pictorial",
    "draw": "alToCu",
    "phone": "54 48 18 24 + 127 5 151 108;v 296 10 319 103;22 126 138 62;166 138 224 40;24 236 80 40 + 127 215 151 93;v 296 200 319 108",
    "phoneEn": "14 4 190 158;v 245 24 341 124;104 178 134 78;248 181 246 74;14 266 300 20;53.5 296 150.5 101;v 245 288 341 109",
    "captionZh": "鋁先鋪再蝕刻；銅先挖溝、填銅再磨平（細節見下一段）",
    "captionEn": "Al: deposit, then etch. Cu: trench, fill, polish (details in the next section)",
    "labels": [
      {
        "key": "al",
        "zh": "鋁",
        "en": "Aluminum"
      },
      {
        "key": "alStep1",
        "zh": "先用 PVD 把鋁鋪滿整片晶圓",
        "en": "Aluminum was deposited over the whole wafer with PVD"
      },
      {
        "key": "alStep2",
        "zh": "微影和蝕刻",
        "en": "Lithography and etching"
      },
      {
        "key": "alStep3",
        "zh": "留下導線",
        "en": "Leaving the wires behind"
      },
      {
        "key": "cu",
        "zh": "銅",
        "en": "Copper"
      },
      {
        "key": "cuLow",
        "zh": "銅的電阻比鋁低",
        "en": "Copper has lower resistance than aluminum"
      },
      {
        "key": "hardEtch",
        "zh": "銅有一個大問題：很難用乾蝕刻挖出圖形",
        "en": "Copper has one big problem: it is very hard to pattern with dry etching"
      },
      {
        "key": "opposite",
        "zh": "完全相反的做法",
        "en": "The opposite approach"
      },
      {
        "key": "digFirst",
        "zh": "先挖溝",
        "en": "dig the trenches first"
      },
      {
        "key": "fillCu",
        "zh": "再填銅",
        "en": "then fill them with copper"
      },
      {
        "key": "polish",
        "zh": "磨平",
        "en": "polish",
        "from": "figure"
      }
    ]
  },
  {
    "chapterId": "ch10",
    "headingZh": "常見異常",
    "headingEn": "Common problems",
    "type": "pictorial",
    "draw": "metalDefects",
    "captionZh": "五種金屬化異常的剖面縮圖",
    "captionEn": "Five metallization problems in cross-section",
    "labels": [
      {
        "key": "void",
        "zh": "銅填充空洞",
        "en": "Voids in copper fill"
      },
      {
        "key": "voidResult",
        "zh": "電阻變高、可靠度問題",
        "en": "Higher resistance, reliability problems"
      },
      {
        "key": "residue",
        "zh": "銅殘留",
        "en": "Copper residue"
      },
      {
        "key": "residueResult",
        "zh": "導線短路",
        "en": "Shorts between wires"
      },
      {
        "key": "openVia",
        "zh": "導通孔不通",
        "en": "Open vias"
      },
      {
        "key": "openResult",
        "zh": "斷路",
        "en": "Open circuits"
      },
      {
        "key": "barrier",
        "zh": "阻障層失效",
        "en": "Barrier failure"
      },
      {
        "key": "barrierResult",
        "zh": "銅擴散，造成漏電",
        "en": "Copper diffuses and causes leakage"
      },
      {
        "key": "lowk",
        "zh": "低介電材料損傷",
        "en": "Low-k damage"
      },
      {
        "key": "lowkResult",
        "zh": "漏電、結構剝離",
        "en": "Leakage, delamination"
      }
    ]
  },
  {
    "chapterId": "ch10",
    "headingZh": "後段金屬互連與無阻障金屬條例總覽",
    "headingEn": "BEOL Interconnect & Barrierless Metal Clauses",
    "type": "pictorial",
    "draw": "beolTiers",
    "sourcedNumbers": true,
    "sourceZh": "數值出自本段表格；局部層的三種材料依製程擇用；層號、節距與材料依節點及廠商而異，未按比例。",
    "sourceEn": "Values come from the table in this section. Local-tier materials are chosen per process. Layer numbers, pitches and materials vary by node and vendor. Not to scale.",
    "phone": "23 4 278 141;322 4 260 112;23 159 278 96;322 168 260 72;23 269 278 108;322 272 260 86",
    "captionZh": "後段金屬層級：局部、中階、全域到封裝介面",
    "captionEn": "BEOL metal tiers: local, intermediate, global and the package interface",
    "labels": [
      {
        "key": "c4",
        "zh": "C4 覆晶凸塊",
        "en": "C4 flip-chip bumps"
      },
      {
        "key": "cowos",
        "zh": "CoWoS 微凸塊",
        "en": "CoWoS micro-bumps"
      },
      {
        "key": "alPad",
        "zh": "頂層鋁墊",
        "en": "Top Al Bond Pad"
      },
      {
        "key": "globalTier",
        "zh": "全域厚金屬與封裝介面層",
        "en": "Global Top Metal, RDL & UBM Interface"
      },
      {
        "key": "globalM",
        "zh": "M10–M16+",
        "en": "M10–M16+"
      },
      {
        "key": "globalPitch",
        "zh": "線寬／節距 0.5–10+ µm",
        "en": "Pitch 0.5–10+ µm"
      },
      {
        "key": "thickCu",
        "zh": "超厚銅",
        "en": "Ultra-Thick Cu"
      },
      {
        "key": "midTier",
        "zh": "中階與半全域互連層",
        "en": "Intermediate & Semi-Global Tiers"
      },
      {
        "key": "midM",
        "zh": "M4–M9",
        "en": "M4–M9"
      },
      {
        "key": "midPitch",
        "zh": "節距 36–160 nm",
        "en": "Pitch 36–160 nm"
      },
      {
        "key": "cuDD",
        "zh": "雙鑲嵌電鍍銅",
        "en": "Cu Dual-Damascene"
      },
      {
        "key": "ulk",
        "zh": "多孔超低介電質",
        "en": "Porous Ultra-Low-k"
      },
      {
        "key": "airGap",
        "zh": "氣隙（Air-Gap, k ≈ 1.0）",
        "en": "Air-Gap (k ≈ 1.0)"
      },
      {
        "key": "localTier",
        "zh": "局部互連層",
        "en": "Local Interconnect Tiers"
      },
      {
        "key": "localM",
        "zh": "M0 / M1–M3",
        "en": "M0 / M1–M3"
      },
      {
        "key": "localPitch",
        "zh": "節距 18–28 nm",
        "en": "Pitch 18–28 nm"
      },
      {
        "key": "tanCu",
        "zh": "超薄 TaN + Cu Dual-Damascene",
        "en": "Ultra-thin TaN + Cu Dual-Damascene"
      },
      {
        "key": "co",
        "zh": "CVD/ALD 鈷（Co）",
        "en": "CVD/ALD Cobalt (Co)"
      },
      {
        "key": "ru",
        "zh": "釕（Ru）無阻障層填充",
        "en": "Barrierless Ruthenium (Ru)"
      }
    ],
    "foldSection": true
  }
];
