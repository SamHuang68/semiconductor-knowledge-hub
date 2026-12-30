// ch20 的段落示意圖規格：章節頁只載入本章這一檔（section-diagrams.js 的 loadSectionDiagrams）。
// 規則與查核方式見 data/section-diagrams.js 開頭；全部章節的彙總陣列也在該檔，供檢查腳本使用。
export const SECTION_DIAGRAMS = [
  {
    "chapterId": "ch20",
    "headingZh": "常見的封裝形式",
    "headingEn": "Common package types",
    "type": "pictorial",
    "captionZh": "常見封裝形式的特色與常見用途對照",
    "captionEn": "Common package types compared by their features and typical uses.",
    "draw": "packageForms",
    "labels": [
      {
        "key": "use",
        "zh": "常見用途",
        "en": "Typical use",
        "from": "figure"
      },
      {
        "key": "t0",
        "zh": "導線架封裝",
        "en": "Lead frame packages",
        "from": "figure"
      },
      {
        "key": "v00",
        "zh": "成本低",
        "en": "Low cost",
        "from": "figure"
      },
      {
        "key": "v01",
        "zh": "接腳在四周或底部周圍",
        "en": "Leads around the sides or bottom edge",
        "from": "figure"
      },
      {
        "key": "v02",
        "zh": "微控制器、電源管理晶片",
        "en": "Microcontrollers, power management chips",
        "from": "figure"
      },
      {
        "key": "t1",
        "zh": "BGA 球柵陣列",
        "en": "BGA (ball grid array)",
        "from": "figure"
      },
      {
        "key": "v10",
        "zh": "底部整面布滿錫球",
        "en": "Whole bottom covered with solder balls",
        "from": "figure"
      },
      {
        "key": "v11",
        "zh": "接點多",
        "en": "Many contacts",
        "from": "figure"
      },
      {
        "key": "v12",
        "zh": "處理器、繪圖晶片",
        "en": "Processors, graphics chips",
        "from": "figure"
      },
      {
        "key": "t2",
        "zh": "晶圓級封裝",
        "en": "Wafer-level packaging",
        "from": "figure"
      },
      {
        "key": "v20",
        "zh": "直接在晶圓上完成封裝",
        "en": "Packaged directly on the wafer",
        "from": "figure"
      },
      {
        "key": "v21",
        "zh": "尺寸接近晶粒本身",
        "en": "About the size of the die",
        "from": "figure"
      },
      {
        "key": "v22",
        "zh": "手機中的小型晶片",
        "en": "Small chips in phones",
        "from": "figure"
      }
    ]
  },
  {
    "chapterId": "ch20",
    "headingZh": "常見異常",
    "headingEn": "Common problems",
    "type": "pictorial",
    "draw": "packageDefects",
    "captionZh": "五種封裝異常發生在哪裡，以及各自的結果",
    "captionEn": "Where five packaging problems occur, and what each leads to",
    "phone": "30 44 328 116;15 185 337 51;380 185 204 51;388 12 236 80;388 100 236 80",
    "phoneEn": "30 44 328 116;15.5 185 346 65;380 185 206 79;388 12 236 80;388 100 236 80",
    "labels": [
      {
        "key": "chipping",
        "zh": "崩邊",
        "en": "Chipping"
      },
      {
        "key": "chipRes",
        "zh": "晶粒邊緣破損，可能延伸成裂痕",
        "en": "Damaged die edges that may grow into cracks"
      },
      {
        "key": "nonStick",
        "zh": "打線黏不上",
        "en": "Non-stick on wire bond"
      },
      {
        "key": "open",
        "zh": "斷路",
        "en": "Open circuits"
      },
      {
        "key": "sweep",
        "zh": "沖線",
        "en": "Wire sweep"
      },
      {
        "key": "short",
        "zh": "相鄰導線短路",
        "en": "Shorts between neighboring wires"
      },
      {
        "key": "sweepCause",
        "zh": "封膠時的流動把細線推彎",
        "en": "Mold compound flow pushes the thin wires sideways"
      },
      {
        "key": "delam",
        "zh": "脫層",
        "en": "Delamination"
      },
      {
        "key": "reliab",
        "zh": "可靠度問題",
        "en": "Reliability problems"
      },
      {
        "key": "voids",
        "zh": "空洞",
        "en": "Voids"
      },
      {
        "key": "voidRes",
        "zh": "散熱變差、可靠度問題",
        "en": "Poorer heat dissipation, reliability problems"
      },
      {
        "key": "voidCause",
        "zh": "封膠或底部填充沒有填滿",
        "en": "Mold compound or underfill does not fill completely"
      }
    ]
  },
  {
    "chapterId": "ch20",
    "headingZh": "現場異常徵兆與跨站根因排查",
    "headingEn": "Fab Failure Signatures & Root-Cause Diagnostics",
    "foldTables": true,
    "type": "branch",
    "foldSection": true,
    "captionZh": "傳統封裝的失效來源及其造成的結果",
    "captionEn": "Traditional packaging failure modes and what each one leads to.",
    "root": {
      "zh": "傳統封裝失效",
      "en": "Traditional packaging failures"
    },
    "branches": [
      {
        "art": "cornerBumpSkew",
        "leafArt": "cornerBumpTorn",
        "zh": "邊角凸塊剪應變",
        "en": "Corner bump shear strain",
        "leafZh": "錫球斷裂、低介電層撕裂",
        "leafEn": "Cracked solder balls, torn low-k"
      },
      {
        "art": "wetPackageReflow",
        "leafArt": "popcornBurst",
        "zh": "封裝吸濕後過迴焊爐",
        "en": "Absorbed moisture, then reflow",
        "leafZh": "爆米花裂開與脫層",
        "leafEn": "Popcorning and delamination"
      },
      {
        "art": "goldAluminumMix",
        "leafArt": "ballLiftOff",
        "zh": "打線金屬互相擴散",
        "en": "Wire-bond metal interdiffusion",
        "leafZh": "柯肯達爾空洞、焊球脫落",
        "leafEn": "Kirkendall voids, ball lift-off"
      }
    ],
    "tone": "effect"
  },
  {
    "chapterId": "ch20",
    "headingZh": "定量物理定律與 3D 製程視窗",
    "headingEn": "Quantitative Governing Laws & 3D Process Windows",
    "foldTables": true,
    "type": "branch",
    "foldSection": true,
    "captionZh": "封裝三大熱機械與流體定律各自推動的設計改變",
    "captionEn": "How three thermomechanical and fluid laws reshaped package design.",
    "root": {
      "zh": "封裝熱機械與流體定律",
      "en": "Thermomechanical and fluid laws"
    },
    "branches": [
      {
        "art": "bumpShearByDistance",
        "leafArt": "cornerCrackUnderfill",
        "zh": "焊球熱疲勞定律",
        "en": "Coffin-Manson solder fatigue",
        "leafZh": "邊角焊球先裂，填膠延長壽命",
        "leafEn": "Corner bumps fail first; underfill adds life"
      },
      {
        "art": "capillaryStall",
        "leafArt": "filmOrMoldFill",
        "zh": "毛細底部填充流動",
        "en": "Washburn capillary underfill flow",
        "leafZh": "間隙縮小改採\u200b先貼膜或模壓底填",
        "leafEn": "Narrow gaps shift to TC-NCF or MR-MUF"
      },
      {
        "art": "heatUnderMold",
        "leafArt": "exposedDieCooling",
        "zh": "封裝熱阻網路",
        "en": "Package thermal resistance network",
        "leafZh": "改採裸晶直露加銦片或均溫板",
        "leafEn": "Exposed die with indium TIM or vapor chamber"
      }
    ]
  },
  {
    "chapterId": "ch20",
    "headingZh": "傳統封裝的流程",
    "headingEn": "The traditional packaging flow",
    "type": "pictorial",
    "draw": "packagingFlow",
    "captionZh": "傳統封裝九步：從晶背研磨到檢查",
    "captionEn": "Traditional packaging in nine steps, from backgrinding to inspection",
    "phone": "30 24 123 132;v 186 28 268 174;v 477 22 133 149;v 30 276 167 106 > 262 276 117 120;v 444 248 167 134;v 25 464 182 111;v 229 454 183 135;v 446 437 164 121",
    "phoneEn": "30 24 123 147;v 186 28 268 217;v 477 22 133 163;v 34 321 158 118 > 261 321 118 132;v 449 291 156 148;v 25 522 182 139;v 229 511 183 150;v 446 494 164 121",
    "labels": [
      {
        "key": "backgrind",
        "zh": "晶背研磨",
        "en": "Backgrind"
      },
      {
        "key": "backgrindHow",
        "zh": "從背面把晶圓磨薄",
        "en": "Grind the wafer thinner from the back"
      },
      {
        "key": "dicing",
        "zh": "切割",
        "en": "Dicing"
      },
      {
        "key": "dicingHow",
        "zh": "沿著切割道用鑽石刀或雷射切開",
        "en": "Cut along the scribe lines with a diamond blade or a laser"
      },
      {
        "key": "stealth",
        "zh": "隱形切割",
        "en": "Stealth dicing"
      },
      {
        "key": "stealthHow",
        "zh": "用雷射在晶圓內部打出一層改質層",
        "en": "Uses a laser to create a modified layer inside the wafer"
      },
      {
        "key": "stealthSplit",
        "zh": "再把膠膜撐開，讓晶粒沿著改質層分開",
        "en": "Then stretches the tape so the dies separate along that layer"
      },
      {
        "key": "attach",
        "zh": "黏晶",
        "en": "Die attach"
      },
      {
        "key": "attachHow",
        "zh": "依照晶圓圖，只挑出好的晶粒",
        "en": "Following the wafer map, pick only the good dies"
      },
      {
        "key": "wire",
        "zh": "打線",
        "en": "Wire bonding"
      },
      {
        "key": "wireHow",
        "zh": "把晶粒的焊墊連到導線架或基板上",
        "en": "Connect the pads on the die to the lead frame or substrate"
      },
      {
        "key": "mold",
        "zh": "封膠",
        "en": "Molding"
      },
      {
        "key": "moldHow",
        "zh": "用環氧樹脂等材料把晶粒和導線包起來",
        "en": "Encapsulate the die and wires in a material such as epoxy resin"
      },
      {
        "key": "mark",
        "zh": "印字",
        "en": "Marking"
      },
      {
        "key": "markHow",
        "zh": "用雷射在表面印上產品型號和批號",
        "en": "Laser-mark the product name and lot number on the surface"
      },
      {
        "key": "ball",
        "zh": "植球或電鍍接腳",
        "en": "Ball mount or lead plating"
      },
      {
        "key": "ballHow",
        "zh": "在底部植上錫球，或在接腳表面電鍍",
        "en": "Attach solder balls to the bottom, or plate the surface of the leads"
      },
      {
        "key": "sing",
        "zh": "切單",
        "en": "Singulation"
      },
      {
        "key": "singHow",
        "zh": "把一整條基板上的封裝切成一顆顆獨立的晶片",
        "en": "Cut the packages on a strip of substrate into individual chips"
      },
      {
        "key": "inspect",
        "zh": "檢查",
        "en": "Inspection"
      }
    ]
  },
  {
    "chapterId": "ch20",
    "headingZh": "覆晶：把晶片翻過來",
    "headingEn": "Flip chip: turning the die over",
    "type": "pictorial",
    "draw": "flipChipBumps",
    "sourcedNumbers": true,
    "sourceZh": "間距範圍出自本段表格，間距尺為對數刻度；凸塊大小只示意排序。微凸塊下方畫的是中介層或下層晶粒，不是有機基板。底部填充三格只示意做法，不按比例。",
    "sourceEn": "Pitch ranges come from the table in this section, on a log scale. Bump sizes only show the order. Below the micro-bump is an interposer or a lower die, not an organic substrate. The three underfill cells only illustrate each method and are not to scale.",
    "captionZh": "打線與覆晶的連接路徑、三種覆晶凸塊與接點間距、三種底部填充",
    "captionEn": "Wire bonding vs. flip chip; three flip-chip bumps and pitch; three underfills",
    "phone": "none",
    "labels": [
      {
        "key": "wb",
        "zh": "打線",
        "en": "Wire bonding"
      },
      {
        "key": "fc",
        "zh": "覆晶",
        "en": "Flip chip"
      },
      {
        "key": "shorter",
        "zh": "覆晶的連接路徑更短",
        "en": "Flip chip has shorter connections"
      },
      {
        "key": "area",
        "zh": "可以在晶粒整個表面布滿接點",
        "en": "Can place contacts across the whole surface of the die"
      },
      {
        "key": "faceDown",
        "zh": "正面朝下",
        "en": "Face down"
      },
      {
        "key": "bumps",
        "zh": "凸塊",
        "en": "Bumps"
      },
      {
        "key": "bumpsDo",
        "zh": "連接晶粒和基板",
        "en": "connect the die to the substrate"
      },
      {
        "key": "balls",
        "zh": "錫球",
        "en": "Solder balls"
      },
      {
        "key": "ballsDo",
        "zh": "連接封裝和電路板",
        "en": "connect the package to the circuit board"
      },
      {
        "key": "underfill",
        "zh": "底部填充",
        "en": "Underfill"
      },
      {
        "key": "substrate",
        "zh": "基板",
        "en": "Substrate"
      },
      {
        "key": "board",
        "zh": "電路板",
        "en": "Circuit board"
      },
      {
        "key": "c4",
        "zh": "可控塌陷晶片連接錫球（C4 Bump）",
        "en": "Controlled Collapse Chip Connection (C4 Bump)"
      },
      {
        "key": "selfAlign",
        "zh": "表面張力自對準",
        "en": "Surface tension self-alignment"
      },
      {
        "key": "pillar",
        "zh": "銅柱凸塊（Copper Pillar Bump）",
        "en": "Copper Pillar Bump (Cu Pillar)"
      },
      {
        "key": "noCollapse",
        "zh": "回焊時銅柱不塌陷",
        "en": "Non-collapsing vertical copper columns"
      },
      {
        "key": "cap",
        "zh": "焊帽（Solder Cap）",
        "en": "SnAg Solder Cap"
      },
      {
        "key": "micro",
        "zh": "微凸塊與熱壓接合（Micro-Bump & TCB）",
        "en": "Micro-Bump & Thermo-Compression Bonding"
      },
      {
        "key": "tcb",
        "zh": "熱壓鍵合頭精準控制高度與平整度",
        "en": "Bonded under precise heat and pressure (TCB)"
      },
      {
        "key": "cu",
        "zh": "Cu",
        "en": "Cu"
      },
      {
        "key": "ni",
        "zh": "Ni",
        "en": "Ni"
      },
      {
        "key": "snag",
        "zh": "SnAg",
        "en": "SnAg"
      },
      {
        "key": "pitch",
        "zh": "接點間距（Pitch）",
        "en": "Contact Pitch"
      },
      {
        "key": "r1",
        "zh": "130 µm ～ 200 µm",
        "en": "130 µm – 200 µm"
      },
      {
        "key": "r2",
        "zh": "40 µm ～ 100 µm",
        "en": "40 µm – 100 µm"
      },
      {
        "key": "r3",
        "zh": "10 µm ～ 55 µm",
        "en": "10 µm – 55 µm"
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
        "key": "barC4",
        "zh": "C4",
        "en": "C4"
      },
      {
        "key": "barPillar",
        "zh": "銅柱凸塊",
        "en": "Cu Pillar"
      },
      {
        "key": "barMicro",
        "zh": "微凸塊",
        "en": "Micro-Bump"
      },
      {
        "key": "ufT",
        "zh": "三大底部填充製程條例（Underfill Clauses）",
        "en": "Three Underfill Process Clauses"
      },
      {
        "key": "cuf",
        "zh": "CUF",
        "en": "CUF"
      },
      {
        "key": "cufD",
        "zh": "回焊後於晶粒邊緣點膠，靠毛細力吸入縫隙",
        "en": "Post-reflow edge dispensing via capillary wicking"
      },
      {
        "key": "ncf",
        "zh": "NCF",
        "en": "NCF"
      },
      {
        "key": "ncfD",
        "zh": "熱壓鍵合前預貼絕緣膜，適合極窄間距微凸塊",
        "en": "Pre-applied film laminated prior to TCB for ultra-fine micro-bumps"
      },
      {
        "key": "muf",
        "zh": "MUF",
        "en": "MUF"
      },
      {
        "key": "mufD",
        "zh": "封膠與底部填充一次模塑完成",
        "en": "Simultaneous overmolding and gap-filling"
      }
    ]
  },
  {
    "chapterId": "ch20",
    "headingZh": "傳統與晶圓級封裝六大條例總覽",
    "headingEn": "Legacy & Wafer-Level Packaging Clauses",
    "type": "pictorial",
    "draw": "packageFamilies",
    "foldSection": true,
    "sourcedNumbers": true,
    "sourceZh": "1:1 出自本段表格（扇入型晶圓級封裝的面積與晶粒相同）；六格的大小與比例都只是示意。",
    "sourceEn": "1:1 comes from the table in this section (a fan-in WLCSP is the same size as the die). Sizes and proportions in all six cells are schematic.",
    "captionZh": "六大封裝家族的側剖面對照",
    "captionEn": "Six package families in side view",
    "phone": "16 12 196 169.2;222 12 196 169.2;428 12 196 169.2;16 193.2 196 169.2;222 193.2 196 169.2;428 193.2 196 169.2",
    "phoneEn": "16 12 196 183.5;222 12 196 183.5;428 12 196 183.5;16 207.5 196 183.5;222 207.5 196 183.5;428 207.5 196 183.5",
    "labels": [
      {
        "key": "leaded",
        "zh": "導線架有引腳封裝",
        "en": "Leaded Leadframe Packages"
      },
      {
        "key": "gullWing",
        "zh": "鷗翼形（Gull-Wing）",
        "en": "Gull-wing"
      },
      {
        "key": "throughHole",
        "zh": "穿孔插針（Through-Hole）",
        "en": "Through-hole pins"
      },
      {
        "key": "leadless",
        "zh": "導線架無引腳封裝",
        "en": "Leadless Leadframe Packages"
      },
      {
        "key": "thermalPad",
        "zh": "大型散熱墊（Exposed Thermal Pad）",
        "en": "Exposed bottom thermal pad"
      },
      {
        "key": "lands",
        "zh": "底部直接裸露金屬焊墊",
        "en": "Flush perimeter lands"
      },
      {
        "key": "array",
        "zh": "球柵與觸點陣列基板封裝",
        "en": "Substrate Array Packages"
      },
      {
        "key": "bga",
        "zh": "球柵陣列（BGA）",
        "en": "Bottom solder ball arrays (BGA)"
      },
      {
        "key": "lga",
        "zh": "平面金屬觸點陣列（LGA）",
        "en": "Land pads (LGA)"
      },
      {
        "key": "wlcsp",
        "zh": "扇入型晶圓級晶片尺寸封裝",
        "en": "Fan-In Wafer-Level Packaging"
      },
      {
        "key": "rdl",
        "zh": "RDL 重佈線",
        "en": "RDL"
      },
      {
        "key": "ubm",
        "zh": "UBM 凸塊下金屬層",
        "en": "UBM"
      },
      {
        "key": "oneToOne",
        "zh": "封裝面積與裸晶粒完全 1:1 相等",
        "en": "A true 1:1 die-sized package"
      },
      {
        "key": "stacking",
        "zh": "打線與封裝體 3D 垂直堆疊",
        "en": "3D Multi-Die Wire-Bond & Package Stacking"
      },
      {
        "key": "daf",
        "zh": "間隔膠膜（Spacer / Die-Attach Film）",
        "en": "Die-Attach Film (DAF) spacers"
      },
      {
        "key": "pop",
        "zh": "PoP（Package-on-Package）",
        "en": "PoP (Package-on-Package)"
      },
      {
        "key": "sip",
        "zh": "系統級封裝與基板內埋",
        "en": "System-in-Package & Embedded Die"
      },
      {
        "key": "shield",
        "zh": "共形電磁屏蔽",
        "en": "Conformal EMI shielding"
      },
      {
        "key": "antenna",
        "zh": "天線（AiP）",
        "en": "Antennas-in-package (AiP)"
      },
      {
        "key": "bothSides",
        "zh": "正反兩面",
        "en": "Both sides"
      }
    ]
  },
  {
    "chapterId": "ch20",
    "headingZh": "為什麼要封裝",
    "headingEn": "Why chips need packages",
    "type": "pictorial",
    "draw": "packageJobs",
    "captionZh": "封裝的四個任務：保護、連接、散熱、支撐",
    "captionEn": "The four jobs of a package: protection, connection, heat dissipation, support",
    "phone": "none",
    "labels": [
      {
        "key": "house",
        "zh": "封裝就像替晶粒蓋一間房子",
        "en": "A package is like a house for the die"
      },
      {
        "key": "fragile",
        "zh": "又小又脆弱",
        "en": "Tiny and fragile"
      },
      {
        "key": "protect",
        "zh": "保護",
        "en": "Protection"
      },
      {
        "key": "protectD",
        "zh": "隔絕濕氣、灰塵和外力",
        "en": "Keeping out moisture, dust and mechanical force"
      },
      {
        "key": "connect",
        "zh": "連接",
        "en": "Connection"
      },
      {
        "key": "connectD1",
        "zh": "把晶粒上微小的焊墊",
        "en": "Turning the tiny pads on the die into pins or solder balls"
      },
      {
        "key": "connectD2",
        "zh": "轉接成電路板能焊接的接腳或錫球",
        "en": "that a circuit board can be soldered to"
      },
      {
        "key": "heat",
        "zh": "散熱",
        "en": "Heat dissipation"
      },
      {
        "key": "heatD",
        "zh": "把晶片運作時產生的熱帶走",
        "en": "Carrying away the heat the chip produces while it runs"
      },
      {
        "key": "support",
        "zh": "支撐",
        "en": "Support"
      },
      {
        "key": "supportD",
        "zh": "提供足夠的機械強度，方便搬運和組裝",
        "en": "Providing enough mechanical strength for handling and assembly"
      },
      {
        "key": "pads",
        "zh": "微小的焊墊",
        "en": "Tiny pads"
      },
      {
        "key": "balls",
        "zh": "錫球",
        "en": "Solder balls"
      },
      {
        "key": "board",
        "zh": "電路板",
        "en": "Circuit board"
      }
    ]
  }
];
