// ch08 的段落示意圖規格：章節頁只載入本章這一檔（section-diagrams.js 的 loadSectionDiagrams）。
// 規則與查核方式見 data/section-diagrams.js 開頭；全部章節的彙總陣列也在該檔，供檢查腳本使用。
export const SECTION_DIAGRAMS = [
  {
    "chapterId": "ch08",
    "headingZh": "磨到哪裡該停",
    "headingEn": "Knowing when to stop",
    "captionZh": "CMP 控制研磨終點的三種方式",
    "captionEn": "Three ways CMP is made to stop at the right point.",
    "type": "pictorial",
    "draw": "cmpStop",
    "labels": [
      {
        "key": "t1",
        "zh": "終點偵測",
        "en": "Endpoint detection",
        "from": "figure"
      },
      {
        "key": "i1a",
        "zh": "磨到另一種材料時",
        "en": "When polishing reaches another material",
        "from": "figure"
      },
      {
        "key": "i1b",
        "zh": "摩擦力與反光改變",
        "en": "Friction and reflection change",
        "from": "figure"
      },
      {
        "key": "i1c",
        "zh": "機台據此判斷是否到目標",
        "en": "Tool judges whether target is reached",
        "from": "figure"
      },
      {
        "key": "t2",
        "zh": "停止層",
        "en": "Stop layer",
        "from": "figure"
      },
      {
        "key": "i2a",
        "zh": "下方先鋪較耐磨的一層",
        "en": "A harder layer deposited underneath",
        "from": "figure"
      },
      {
        "key": "i2b",
        "zh": "碰到時研磨自然變慢",
        "en": "Polishing slows down on reaching it",
        "from": "figure"
      },
      {
        "key": "t3",
        "zh": "微調研磨時間",
        "en": "Adjusting polishing time",
        "from": "figure"
      },
      {
        "key": "i3a",
        "zh": "研磨墊用久速度慢慢改變",
        "en": "Pad wear slowly changes the rate",
        "from": "figure"
      },
      {
        "key": "i3b",
        "zh": "依前幾批的量測結果",
        "en": "Based on previous lots' measurements",
        "from": "figure"
      },
      {
        "key": "i3c",
        "zh": "自動微調下一批時間",
        "en": "Next lot's time adjusted automatically",
        "from": "figure"
      },
      {
        "key": "friction",
        "zh": "摩擦力",
        "en": "Friction"
      },
      {
        "key": "reflect",
        "zh": "反光",
        "en": "Reflection"
      },
      {
        "key": "ptime",
        "zh": "研磨時間",
        "en": "Polishing time"
      },
      {
        "key": "wear",
        "zh": "研磨墊用久了",
        "en": "As a pad wears"
      },
      {
        "key": "rate",
        "zh": "研磨速度",
        "en": "Polishing rate"
      },
      {
        "key": "prev",
        "zh": "前幾批",
        "en": "The previous lots"
      },
      {
        "key": "next",
        "zh": "下一批",
        "en": "Next lot"
      }
    ]
  },
  {
    "chapterId": "ch08",
    "headingZh": "假圖形：為了磨得平",
    "headingEn": "Dummy fill: patterns that exist only to polish flat",
    "type": "pictorial",
    "draw": "dummyFill",
    "phone": "250 4 140 22;14 42 292 102;v 14 218 292 113;332 42 292 142;v 332 221 292 96",
    "phoneEn": "172 4 296 22;14 42 292 102;v 14 218 292 143;332 42 292 142;v 332 221 292 96",
    "captionZh": "補不補假圖形，決定 CMP 能否磨平（以銅 CMP 為例）",
    "captionEn": "Whether dummy fill is added decides whether CMP polishes flat (copper CMP shown)",
    "labels": [
      {
        "key": "rateDensity",
        "zh": "研磨速度和圖形密度有關",
        "en": "The CMP polishing rate depends on pattern density"
      },
      {
        "key": "emptyArea",
        "zh": "圖形太少的空曠區域",
        "en": "Empty areas of the chip with few patterns"
      },
      {
        "key": "added",
        "zh": "補上假圖形",
        "en": "Adds dummy patterns to empty areas"
      },
      {
        "key": "noCurrent",
        "zh": "不通電的假圖形",
        "en": "Dummy patterns that carry no current"
      },
      {
        "key": "uneven",
        "zh": "密度不均勻，就會磨得一邊高一邊低",
        "en": "If the density is uneven, one side ends up higher than the other"
      },
      {
        "key": "notFlat",
        "zh": "表面不平",
        "en": "The surface is not flat"
      },
      {
        "key": "defocus",
        "zh": "微影失焦",
        "en": "lithography defocus"
      },
      {
        "key": "thickness",
        "zh": "導線厚度不一致",
        "en": "uneven wire thickness"
      },
      {
        "key": "shorts",
        "zh": "金屬殘留造成短路",
        "en": "leftover metal that shorts wires together"
      },
      {
        "key": "evenDensity",
        "zh": "圖形密度盡量平均",
        "en": "The pattern density is as even as possible"
      },
      {
        "key": "polishEven",
        "zh": "磨得均勻",
        "en": "Polish evenly"
      }
    ]
  },
  {
    "chapterId": "ch08",
    "headingZh": "定量物理定律與 3D 製程視窗",
    "headingEn": "Quantitative Governing Laws & 3D Process Windows",
    "foldSection": true,
    "phone": "179 11 282 31.6;15.5 65 197 284;221.5 65 197 284;427.5 65 197 284",
    "phoneEn": "179 11 282 31.6;15.5 65 197 298;221.5 65 197 298;427.5 65 197 298",
    "captionZh": "混合鍵合中銅墊太凸、受控內凹或凹陷太深的結果",
    "captionEn": "Outcomes of Cu pad recess in hybrid bonding: protruding, controlled, too deep.",
    "type": "pictorial",
    "draw": "bondRecess",
    "labels": [
      {
        "key": "root",
        "zh": "CMP 後的銅墊凹陷",
        "en": "Cu pad recess after CMP",
        "from": "figure"
      },
      {
        "key": "b1",
        "zh": "銅墊太凸",
        "en": "Protruding Cu pad",
        "from": "figure"
      },
      {
        "key": "l1",
        "zh": "室溫下介電質無法貼合",
        "en": "No dielectric contact at room temp",
        "from": "figure"
      },
      {
        "key": "b2",
        "zh": "受控內凹",
        "en": "Controlled Cu dishing",
        "from": "figure"
      },
      {
        "key": "l2",
        "zh": "退火時銅膨脹橋接",
        "en": "Cu expands to bridge during anneal",
        "from": "figure"
      },
      {
        "key": "b3",
        "zh": "凹陷太深",
        "en": "Dishing too deep",
        "from": "figure"
      },
      {
        "key": "l3",
        "zh": "銅膨脹不到對面，形成開路",
        "en": "Cu can't reach across: open joint",
        "from": "figure"
      },
      {
        "key": "rt",
        "zh": "室溫下",
        "en": "Room-temperature"
      },
      {
        "key": "an",
        "zh": "退火時",
        "en": "During anneal",
        "from": "figure"
      },
      {
        "key": "die",
        "zh": "介電質",
        "en": "Dielectric"
      },
      {
        "key": "pad",
        "zh": "銅墊",
        "en": "Cu pad"
      },
      {
        "key": "up",
        "zh": "向對面膨脹",
        "en": "Expands to meet",
        "from": "figure"
      }
    ]
  },
  {
    "chapterId": "ch08",
    "headingZh": "CMP 平坦化與 3D 混合鍵合條例總覽",
    "headingEn": "CMP & 3D Hybrid Bonding Clauses",
    "foldTables": true,
    "foldSection": true,
    "type": "pictorial",
    "draw": "cmpClauses",
    "phone": "16 12 140 146 > 172 12 140 146;v@258-92 328 12 140 146 > 484 12 140 146;^4 999 338 28;33 254 114 92;v 116 200 98 16 > 183 270 114 53;v 266 200 98 31 > 333 270 114 53;v 416 200 98 45 > 483 270 114 53",
    "phoneEn": "16 12 140 175.2 > 172 12 140 175.2;v@258-92 328 12 140 175.2 > 484 12 140 175.2;^4 999 338 28;33 284 114 92;v 121 229 88 16 > 183 299 114 53;v 271 229 88 45 > 333 299 114 53;v 421 229 88 31 > 483 299 114 53",
    "captionZh": "CMP 各段應用：從前段到混合鍵合，展開後段銅三步研磨",
    "captionEn": "CMP applications from FEOL to hybrid bonding, with the three Cu steps expanded",
    "labels": [
      {
        "key": "s0",
        "zh": "前段淺溝槽隔離 CMP",
        "en": "FEOL STI oxide CMP",
        "from": "figure"
      },
      {
        "key": "n0",
        "zh": "停在氮化矽並建立平坦基準",
        "en": "Stops on nitride; sets a flat focal plane",
        "from": "figure"
      },
      {
        "key": "s1",
        "zh": "中段閘極與接觸孔 CMP",
        "en": "MOL gate and contact plug CMP",
        "from": "figure"
      },
      {
        "key": "n1",
        "zh": "閘極高度決定 Vt 一致性",
        "en": "Gate height governs Vt uniformity",
        "from": "figure"
      },
      {
        "key": "s2",
        "zh": "後段銅雙鑲嵌三步研磨",
        "en": "BEOL three-step Cu damascene CMP",
        "from": "figure"
      },
      {
        "key": "n2",
        "zh": "假金屬填充壓低碟化與侵蝕",
        "en": "Dummy metal fill bounds dishing and erosion",
        "from": "figure"
      },
      {
        "key": "s3",
        "zh": "TSV 露出與混合鍵合 CMP",
        "en": "TSV reveal and hybrid bonding CMP",
        "from": "figure"
      },
      {
        "key": "n3",
        "zh": "銅墊精準內凹，退火時頂合",
        "en": "Cu pads recessed to fuse on anneal",
        "from": "figure"
      },
      {
        "key": "bulk",
        "zh": "高速除銅",
        "en": "Bulk Cu"
      },
      {
        "key": "soft",
        "zh": "軟著陸清銅",
        "en": "Soft Landing"
      },
      {
        "key": "buff",
        "zh": "阻障層與介電質微拋 Buff",
        "en": "Barrier Buff"
      },
      {
        "key": "low",
        "zh": "低壓",
        "en": "Low-downforce"
      },
      {
        "key": "stopTa",
        "zh": "停在 Ta/TaN 阻障層",
        "en": "Stopping on Ta/TaN barrier"
      },
      {
        "key": "cuL",
        "zh": "銅",
        "en": "Cu"
      },
      {
        "key": "bar",
        "zh": "Ta/TaN 阻障層",
        "en": "Ta/TaN barrier"
      },
      {
        "key": "die",
        "zh": "介電質",
        "en": "Dielectric"
      }
    ]
  },
  {
    "chapterId": "ch08",
    "headingZh": "現場異常徵兆與跨站根因排查",
    "headingEn": "Fab Failure Signatures & Root-Cause Diagnostics",
    "foldTables": true,
    "foldSection": true,
    "phone": "179 11 282 31.6;15.5 67 197 313;221.5 67 197 313;427.5 67 197 313",
    "phoneEn": "179 11 282 31.6;15.5 67 197 342;221.5 67 197 342;427.5 67 197 342",
    "captionZh": "CMP 三大關鍵異常與對應的永久防呆對策",
    "captionEn": "Three critical CMP failure signatures and the countermeasure for each.",
    "type": "pictorial",
    "draw": "cmpFailures",
    "labels": [
      {
        "key": "root",
        "zh": "CMP 三大關鍵異常",
        "en": "Three critical CMP failures",
        "from": "figure"
      },
      {
        "key": "b1",
        "zh": "寬銅線碟化與介電質侵蝕",
        "en": "Cu dishing and oxide erosion",
        "from": "figure"
      },
      {
        "key": "l1",
        "zh": "虛設金屬填充加低壓軟拋光液",
        "en": "Dummy metal fill, low-downforce slurry",
        "from": "figure"
      },
      {
        "key": "b2",
        "zh": "研磨液團簇弧形刮痕",
        "en": "Slurry-cluster chatter scratches",
        "from": "figure"
      },
      {
        "key": "l2",
        "zh": "使用點過濾器與大顆粒計數器",
        "en": "POU filters and large particle counters",
        "from": "figure"
      },
      {
        "key": "b3",
        "zh": "混合鍵合銅凹陷超規",
        "en": "Hybrid-bond Cu recess out of spec",
        "from": "figure"
      },
      {
        "key": "l3",
        "zh": "多區氣囊拋光頭加終點偵測",
        "en": "Multi-zone membrane head with endpointing",
        "from": "figure"
      },
      {
        "key": "arc",
        "zh": "圓弧形連續點狀刮痕軌跡",
        "en": "Arc-shaped chatter mark chains"
      },
      {
        "key": "debris",
        "zh": "刮痕末端殘留顆粒",
        "en": "Scratch-tip debris"
      }
    ]
  },
  {
    "chapterId": "ch08",
    "headingZh": "為什麼要磨平",
    "headingEn": "Why the wafer must be flat",
    "type": "pictorial",
    "draw": "whyPlanarize",
    "phone": "28 5 264 167;28 188 264 108;323 5 301 324",
    "phoneEn": "28 5 264 187;28 203 264 125;323 5 301 324",
    "captionZh": "層層堆疊的起伏、兩個問題，以及用 CMP 磨平",
    "captionEn": "Stacked layers turn into hills, two problems follow, and CMP flattens them",
    "labels": [
      {
        "key": "follows",
        "zh": "表面就會順著底下的圖形起伏",
        "en": "The surface follows the shape of the patterns below"
      },
      {
        "key": "hills",
        "zh": "晶圓表面就像丘陵地一樣高低不平",
        "en": "The wafer surface looks like rolling hills"
      },
      {
        "key": "cmp",
        "zh": "化學機械研磨",
        "en": "Chemical mechanical planarization"
      },
      {
        "key": "level",
        "zh": "每一層樓板都要先抹平",
        "en": "Every floor slab has to be leveled"
      },
      {
        "key": "twoProblems",
        "zh": "這會帶來兩個問題",
        "en": "This causes two problems"
      },
      {
        "key": "focus",
        "zh": "微影對不準焦",
        "en": "Lithography cannot focus"
      },
      {
        "key": "focusRange",
        "zh": "焦距範圍",
        "en": "Range of focus"
      },
      {
        "key": "focusNote",
        "zh": "高處和低處無法同時清楚",
        "en": "The high and low areas cannot both be in focus"
      },
      {
        "key": "excess",
        "zh": "多餘的材料去不掉",
        "en": "Excess material cannot be removed"
      },
      {
        "key": "excessNote",
        "zh": "把溝槽外多餘的銅去掉",
        "en": "Removing the copper outside the trenches"
      }
    ]
  },
  {
    "chapterId": "ch08",
    "headingZh": "CMP 用在哪裡",
    "headingEn": "Where CMP is used",
    "type": "pictorial",
    "draw": "cmpUses",
    "captionZh": "四種 CMP 各自磨掉什麼",
    "captionEn": "What each of the four types of CMP polishes away",
    "labels": [
      {
        "key": "sti",
        "zh": "STI CMP",
        "en": "STI CMP"
      },
      {
        "key": "stiDo",
        "zh": "把多餘的氧化矽磨掉",
        "en": "Removes the excess oxide"
      },
      {
        "key": "diel",
        "zh": "介電層 CMP",
        "en": "Dielectric CMP"
      },
      {
        "key": "dielDo",
        "zh": "把絕緣層的表面磨平",
        "en": "Flattens the surface of an insulating layer"
      },
      {
        "key": "w",
        "zh": "鎢 CMP",
        "en": "Tungsten CMP"
      },
      {
        "key": "wDo",
        "zh": "去除接觸窗以外多餘的鎢",
        "en": "Removes the excess tungsten outside the contacts"
      },
      {
        "key": "cu",
        "zh": "銅 CMP",
        "en": "Copper CMP"
      },
      {
        "key": "cuDo",
        "zh": "去除導線以外多餘的銅",
        "en": "Removes the excess copper outside the wires"
      },
      {
        "key": "exOx",
        "zh": "多餘的氧化矽",
        "en": "Excess oxide"
      },
      {
        "key": "insul",
        "zh": "絕緣層",
        "en": "Insulating layer"
      },
      {
        "key": "exW",
        "zh": "多餘的鎢",
        "en": "Excess tungsten"
      },
      {
        "key": "exCu",
        "zh": "多餘的銅",
        "en": "Excess copper"
      }
    ]
  },
  {
    "chapterId": "ch08",
    "headingZh": "常見異常",
    "headingEn": "Common problems",
    "type": "pictorial",
    "draw": "cmpDefects",
    "captionZh": "五種 CMP 異常長什麼樣，以及各自的結果",
    "captionEn": "Five CMP problems: what each looks like and what it causes",
    "labels": [
      {
        "key": "over",
        "zh": "磨過頭或磨不夠",
        "en": "Over-polish or under-polish"
      },
      {
        "key": "overR",
        "zh": "膜厚不合格",
        "en": "Film thickness out of spec"
      },
      {
        "key": "dish",
        "zh": "碟化與侵蝕",
        "en": "Dishing and erosion"
      },
      {
        "key": "dishR",
        "zh": "導線變薄、電阻變高",
        "en": "Thinner wires, higher resistance"
      },
      {
        "key": "scratch",
        "zh": "刮傷",
        "en": "Scratches"
      },
      {
        "key": "scratchR",
        "zh": "斷路或短路",
        "en": "Open or short circuits"
      },
      {
        "key": "residue",
        "zh": "金屬殘留",
        "en": "Metal residue"
      },
      {
        "key": "residueR",
        "zh": "相鄰導線短路",
        "en": "Shorts between neighboring wires"
      },
      {
        "key": "corr",
        "zh": "腐蝕",
        "en": "Corrosion"
      },
      {
        "key": "corrR",
        "zh": "導線損傷",
        "en": "Damaged wires"
      }
    ]
  }
];
