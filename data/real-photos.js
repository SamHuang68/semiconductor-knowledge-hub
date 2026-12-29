/**
 * real-photos.js
 * 晶圓廠真實設備、物理電顯 (SEM/TEM) 與晶圓封裝實體照片資料庫 (中英雙語對照)
 * 收錄全站 25 章正文與 3 篇附錄之高解析實物圖鑑、計量規格 (Metrology) 與物理微觀熱點 (Hotspots)
 */
export const REAL_PHOTOS_DATA = {
  "ch00": {
    "id": "ch00",
    "src": "assets/photos/ch00-wafer-300mm.jpg",
    "width": 1280,
    "height": 1180,
    "categoryZh": "圖樣晶圓參考照片",
    "categoryEn": "Patterned Wafer Reference",
    "titleZh": "重複矩形圖樣與彩色反光",
    "titleEn": "Repeated Rectangular Patterns and Colored Reflections",
    "scaleZh": "照片無尺標；來源標示為 300mm，製程規格未確認",
    "scaleEn": "No visible scale; the source labels it 300mm; process specifications unverified",
    "captionZh": "來源標示為矽光子 300mm 晶圓（Silicon Photonics 300mm wafer）。可見圓形晶圓、重複矩形圖樣與彩色反光；照片不能辨識晶向、WAT 測試結構或個別元件。",
    "captionEn": "The source labels this a silicon-photonics 300mm wafer. A circular wafer with repeated rectangular patterns and colored reflections is visible; the photo does not identify crystal orientation, WAT test structures or individual devices.",
    "matchZh": "輔助觀察晶圓與重複晶粒版圖概念；照片不驗證左側示意的製程節點、步數或性能。",
    "matchEn": "A visual reference for wafer and repeated-die-layout concepts; it does not validate the process node, step count or performance in the schematic.",
    "metrology": {
      "voltage": "Imaging conditions unverified",
      "voltageZh": "成像條件未確認",
      "mag": "Unverified",
      "magZh": "未確認",
      "fov": "Unverified",
      "fovZh": "未確認",
      "techniqueZh": "攝影方式與設備規格未確認",
      "techniqueEn": "Imaging technique and equipment specifications unverified"
    },
    "hotspots": [
      {
        "x": 48,
        "y": 35,
        "labelZh": "重複矩形圖樣",
        "labelEn": "Repeated Rectangular Patterns",
        "detailZh": "可見多個重複矩形區塊及反光差異，無法由照片確認其電路用途或製程節點。",
        "detailEn": "Repeated rectangular regions and varying reflections are visible; circuit function and process node cannot be confirmed from this photo."
      },
      {
        "x": 50,
        "y": 92,
        "labelZh": "下方圓形邊緣",
        "labelEn": "Lower Circular Edge",
        "detailZh": "圖釘落在樣品下緣；此處不足以確認定位缺口、晶向或實際直徑。",
        "detailEn": "The pin marks the lower edge of the sample; it does not establish an alignment notch, crystal orientation or actual diameter."
      },
      {
        "x": 62,
        "y": 48,
        "labelZh": "圖樣區域邊界",
        "labelEn": "Patterned-Region Boundaries",
        "detailZh": "可見相鄰圖樣區塊的邊界；是否為切割道、WAT或對位結構尚未確認。",
        "detailEn": "Boundaries between patterned regions are visible; scribe lanes, WAT and alignment structures remain unconfirmed."
      }
    ],
    "reference": {
      "sourceTitle": "Wikimedia Commons",
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Silicon_Photonics_300mm_wafer.JPG",
      "author": "Ehsanshahoseini",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
      "noteZh": "沿用現有照片並縮小尺寸；本站另加熱點與圖說。",
      "noteEn": "Existing local photo retained at reduced size; markers and captions added by this site."
    },
    "diagramReference": {
      "noteZh": "全景流程原理示意・非按比例。設計、光罩、晶圓廠、測試與封裝的時程與分工為教學抽象模型，不是照片量測值或單一廠商實績。",
      "noteEn": "Conceptual lifecycle schematic · not to scale. Design, mask, fab, test, and packaging stages are teaching abstractions rather than photo measurements or single-vendor metrics.",
      "links": [
        {
          "label": "WSTS · Historical Billings",
          "url": "https://www.wsts.org/67/Historical-Billings-Report"
        },
        {
          "label": "Van Zant · Microchip Fabrication",
          "url": "https://books.google.com/books?vid=ISBN9780070672505"
        }
      ]
    }
  },
  "ch01": {
    "id": "ch01",
    "src": "assets/photos/ch01-cleanroom-amhs.jpg",
    "width": 1280,
    "height": 992,
    "categoryZh": "作業環境參考照片",
    "categoryEn": "Work-Area Reference Photo",
    "titleZh": "黃光房間中的人員、工作檯與設備",
    "titleEn": "People, Workbenches and Equipment in a Yellow-Lit Room",
    "scaleZh": "潔淨分級、設備與成像規格未確認",
    "scaleEn": "Cleanliness class, equipment and imaging specifications unverified",
    "captionZh": "來源為 NASA Glenn 研究中心微製造實驗室的無塵室。可見偏黃照明、穿連身防護衣的人員、工作桌及設備；照片不能證明潔淨分級、壓差、FFU 或 AMHS 配置。",
    "captionEn": "The source is a clean room in the NASA Glenn Research Center microfabrication laboratory. Yellow-tinted lighting, people in coveralls, worktables and equipment are visible; the photo does not establish cleanliness class, pressure difference, FFU or AMHS configuration.",
    "matchZh": "輔助理解受控作業環境的外觀；不是左側氣流、過濾或自動搬運模型的量測證據。",
    "matchEn": "A visual reference for a controlled work area; it is not measurement evidence for the airflow, filtration or automated transport models.",
    "metrology": {
      "voltage": "Imaging conditions unverified",
      "voltageZh": "成像條件未確認",
      "mag": "Unverified",
      "magZh": "未確認",
      "fov": "Unverified",
      "fovZh": "未確認",
      "techniqueZh": "攝影方式與設備規格未確認",
      "techniqueEn": "Imaging technique and equipment specifications unverified"
    },
    "hotspots": [
      {
        "x": 50,
        "y": 15,
        "labelZh": "天花板區域",
        "labelEn": "Ceiling Area",
        "detailZh": "圖釘位於可見天花板板件附近；此處未確認有OHT軌道，亦不能判定過濾效率。",
        "detailEn": "The pin is near visible ceiling panels; an OHT track is not confirmed here, and filtration efficiency cannot be inferred."
      },
      {
        "x": 40,
        "y": 65,
        "labelZh": "工作桌與紙張區域",
        "labelEn": "Worktable and Papers",
        "detailZh": "圖釘落在工作桌與紙張附近，並非人員位置；設備功能與現場程序未確認。",
        "detailEn": "The pin marks the worktable and papers rather than a person; equipment functions and local procedures are unverified."
      },
      {
        "x": 18,
        "y": 45,
        "labelZh": "左側工作檯與手部區域",
        "labelEn": "Left Workbench and Hand Area",
        "detailZh": "可見左側人員的手部及工作檯附近區域；照明光譜、防護等級與製程用途未確認。",
        "detailEn": "The area near a person’s hand and the left workbench is visible; lighting spectrum, protection rating and process purpose are unverified."
      }
    ],
    "reference": {
      "sourceTitle": "Wikimedia Commons",
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Clean_room.jpg",
      "author": "NASA Glenn Research Center",
      "license": "Public domain (PD-USGov-NASA)",
      "licenseUrl": "https://commons.wikimedia.org/wiki/Template:PD-USGov-NASA",
      "noteZh": "沿用現有照片並縮小尺寸；本站另加熱點與圖說。原始出處為 NASA Glenn 研究中心微製造實驗室（GRC-1998-C-01261）。",
      "noteEn": "Existing local photo retained at reduced size; markers and captions added by this site. Originally from the NASA Glenn Research Center microfabrication laboratory (GRC-1998-C-01261)."
    },
    "diagramReference": {
      "noteZh": "潔淨氣流與廠務原理示意・非按比例。ISO 等級微粒限值與層流換氣算式為教學模型，與照片中的實際無塵室配置無直接量測對應。",
      "noteEn": "Cleanroom airflow schematic · not to scale. ISO particle limits and laminar air-change formulas are teaching models rather than measurements of the photographed room.",
      "links": [
        {
          "label": "ISO 14644-1:2015",
          "url": "https://www.iso.org/standard/53394.html"
        },
        {
          "label": "Hopp & Spearman · Factory Physics",
          "url": "https://books.google.com/books?vid=ISBN9781577667391"
        }
      ]
    }
  },
  "ch02": {
    "id": "ch02",
    "src": "assets/photos/ch02-mosfet-sem.jpg",
    "width": 1280,
    "height": 1280,
    "categoryZh": "平面電路影像",
    "categoryEn": "Plan-View Circuit Image",
    "titleZh": "帶有 50 µm 尺標的重複電路圖樣",
    "titleEn": "Repeated Circuit Patterns with a 50 µm Scale Bar",
    "scaleZh": "影像標示 50 µm；來源說明為 SEM 影像，未說明製程節點",
    "scaleEn": "Image scale bar: 50 µm; the source describes an SEM image; process node not stated",
    "captionZh": "來源說明這是 Intel Celeron D 320 處理器在掃描式電子顯微鏡（SEM）下的影像，可看到微影圖樣。畫面可見平面重複矩形圖樣、水平線帶與 50 µm 尺標；這是晶片表面的平面影像，不能辨識閘極截面、介電材料或源汲極摻雜。",
    "captionEn": "The source describes this as an Intel Celeron D 320 processor imaged in a scanning electron microscope (SEM), showing its lithographic patterns. Repeated rectangular patterns, horizontal bands and a 50 µm scale bar are visible in plan view; this is a surface view of the chip, and gate cross-sections, dielectric material and source/drain doping cannot be identified here.",
    "matchZh": "作為電路圖樣的外觀參考，不是能帶、反轉層或接面物理的量測證據。",
    "matchEn": "A visual reference for circuit patterns, not measurement evidence for band diagrams, inversion layers or junction physics.",
    "metrology": {
      "voltage": "Not reported by source",
      "voltageZh": "來源未提供",
      "mag": "Not reported by source",
      "magZh": "來源未提供",
      "fov": "Not reported by source",
      "fovZh": "來源未提供",
      "techniqueZh": "SEM（依來源說明）",
      "techniqueEn": "SEM (per source)"
    },
    "hotspots": [
      {
        "x": 50,
        "y": 28,
        "labelZh": "中央水平線帶",
        "labelEn": "Central Horizontal Bands",
        "detailZh": "圖釘位於水平平行線帶；無法據此確認金屬閘極。",
        "detailEn": "The pin lies on horizontal parallel bands; a metal gate cannot be identified from this view."
      },
      {
        "x": 50,
        "y": 46,
        "labelZh": "中央重複矩形區",
        "labelEn": "Central Repeated Rectangles",
        "detailZh": "可見重複矩形邊界；介電層材料與厚度未確認。",
        "detailEn": "Repeated rectangular boundaries are visible; dielectric material and thickness are unverified."
      },
      {
        "x": 30,
        "y": 70,
        "labelZh": "下方密集圖樣區",
        "labelEn": "Lower Dense Pattern Region",
        "detailZh": "可見密集電路圖樣；源汲極位置、摻雜與退火條件未確認。",
        "detailEn": "Dense circuit patterns are visible; source/drain locations, doping and anneal conditions are unverified."
      }
    ],
    "reference": {
      "sourceTitle": "Wikimedia Commons",
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Intel_Celeron_D320_in_scanning_electron_microscope_8k.png",
      "author": "Piotr Krzemiński",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
      "noteZh": "沿用現有照片並縮小尺寸；本站另加熱點與圖說。",
      "noteEn": "Existing local photo retained at reduced size; markers and captions added by this site."
    },
    "diagramReference": {
      "noteZh": "元件能帶與反轉通道示意・非按比例。能帶彎曲、空乏區與閾值電壓曲線為理想一維／二維模型，不可直接對應平面 SEM 表面圖樣。",
      "noteEn": "Band and inversion-channel schematic · not to scale. Band bending, depletion width, and threshold behavior are idealized models and are not resolved in a plan-view SEM image.",
      "links": [
        {
          "label": "Sze & Lee · Semiconductor Devices",
          "url": "https://books.google.com/books?vid=ISBN9789971513955"
        },
        {
          "label": "IEEE IEDM",
          "url": "https://ieee-iedm.org/"
        }
      ]
    }
  },
  "ch03": {
    "id": "ch03",
    "src": "assets/photos/ch03-silicon-boule.jpg",
    "width": 1280,
    "height": 960,
    "categoryZh": "展示品參考照片",
    "categoryEn": "Exhibit Reference Photo",
    "titleZh": "展示櫃中的反光晶棒與相鄰樣品",
    "titleEn": "Reflective Boule and Adjacent Samples in a Display Case",
    "scaleZh": "實際尺寸、重量、純度與生長條件未確認",
    "scaleEn": "Dimensions, mass, purity and growth conditions unverified",
    "captionZh": "來源說明這是德國柏林自然史博物館展出的單晶矽晶棒。可見窄頸、寬肩與反光主體，以及周圍標牌和其他樣品；照片不能證明純度、無差排或長晶爐操作條件。",
    "captionEn": "The source identifies this as a single-crystal silicon boule on display at the Museum für Naturkunde, Berlin. A narrow neck, broad shoulder and reflective body are visible, with placards and adjacent samples; purity, absence of dislocations and crystal-puller operating conditions are not established by the photo.",
    "matchZh": "輔助觀察晶棒外形；照片是展示情境，並非熔湯、旋轉或提拉過程的紀錄。",
    "matchEn": "A reference for boule shape; this is a display setting, not a record of molten silicon, rotation or pulling.",
    "metrology": {
      "voltage": "Imaging conditions unverified",
      "voltageZh": "成像條件未確認",
      "mag": "Unverified",
      "magZh": "未確認",
      "fov": "Unverified",
      "fovZh": "未確認",
      "techniqueZh": "成像方式與設備規格未確認",
      "techniqueEn": "Imaging method and equipment specifications unverified"
    },
    "hotspots": [
      {
        "x": 50,
        "y": 15,
        "labelZh": "上方窄頸與肩部",
        "labelEn": "Upper Neck and Shoulder",
        "detailZh": "可見狹窄頂部向寬肩過渡，不能由外觀判定差排是否消除。",
        "detailEn": "A narrow top transitions into a wider shoulder; removal of dislocations cannot be inferred from appearance."
      },
      {
        "x": 50,
        "y": 55,
        "labelZh": "反光展示品主體",
        "labelEn": "Reflective Exhibit Body",
        "detailZh": "可見表面反光與環狀紋理；純度、晶向及缺陷密度未確認。",
        "detailEn": "Reflections and ring-like surface texture are visible; purity, crystal orientation and defect density are unverified."
      },
      {
        "x": 50,
        "y": 88,
        "labelZh": "下方展示標牌區",
        "labelEn": "Lower Display Placard Area",
        "detailZh": "圖釘位於展示標牌附近，不是熔融矽液面；圖片不提供可驗證的熔湯溫度。",
        "detailEn": "The pin lies near a display placard, not a molten-silicon surface; the image provides no verifiable melt temperature."
      }
    ],
    "reference": {
      "sourceTitle": "Wikimedia Commons",
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Single-crystal_silicon_boule.jpg",
      "author": "Sebastian Wallroth",
      "license": "Public domain (PD-self)",
      "licenseUrl": "https://commons.wikimedia.org/wiki/Template:PD-self",
      "noteZh": "沿用現有照片並縮小尺寸；本站另加熱點與圖說。攝於德國柏林自然史博物館。",
      "noteEn": "Existing local photo retained at reduced size; markers and captions added by this site. Photographed at the Museum für Naturkunde, Berlin."
    },
    "diagramReference": {
      "noteZh": "長晶與晶圓加工示意・非按比例。提拉速率、頸部縮頸與切片損耗為典型流程示意，並非展示晶棒實物的生長參數紀錄。",
      "noteEn": "Ingot pulling and slicing schematic · not to scale. Pull speed, necking, and kerf loss are conceptual illustrations rather than growth logs for the exhibited boule.",
      "links": [
        {
          "label": "SEMI · 2025 Silicon Wafer Report",
          "url": "https://www.newswire.ca/news-releases/semi-reports-2025-annual-worldwide-silicon-wafer-shipments-and-revenue-results-839069854.html"
        },
        {
          "label": "Van Zant · Microchip Fabrication",
          "url": "https://books.google.com/books?vid=ISBN9780070672505"
        }
      ]
    }
  },
  "ch04": {
    "id": "ch04",
    "src": "assets/photos/ch04-stepper-scanner.jpg",
    "width": 1280,
    "height": 856,
    "categoryZh": "微影對準曝光設備",
    "categoryEn": "Lithography alignment equipment",
    "titleZh": "LAAS-CNRS 的 EVG-620 與 MA-150",
    "titleEn": "EVG-620 and MA-150 at LAAS-CNRS",
    "scaleZh": "設備外觀參考 · 無校準比例",
    "scaleEn": "Equipment reference · no calibrated scale",
    "captionZh": "來源辨識左側為 EVG-620、右側為 MA-150，攝於 LAAS-CNRS 黃光環境。此圖呈現機台外觀，不能據此辨認內部投影光路、雙工件台或浸潤水層。",
    "captionEn": "The source identifies an EVG-620 on the left and an MA-150 on the right at LAAS-CNRS under yellow lighting. This exterior view does not identify internal projection optics, dual wafer stages or an immersion-water layer.",
    "matchZh": "與本章共同說明微影設備的使用情境；不是旁側 DUV／EUV 投影模型的同型機台或結構剖面。",
    "matchEn": "A reference for the lithography environment, not a matching machine or cross-section of the adjacent DUV/EUV projection model.",
    "metrology": {
      "voltage": "Not reported by source",
      "voltageZh": "來源未提供",
      "mag": "Not reported by source",
      "magZh": "來源未提供",
      "fov": "Not reported by source",
      "fovZh": "來源未提供",
      "techniqueZh": "可見光設備照片",
      "techniqueEn": "Visible-light equipment photograph"
    },
    "hotspots": [
      {
        "x": 34,
        "y": 39,
        "labelZh": "左側 EVG-620 設備",
        "labelEn": "EVG-620 equipment on the left",
        "detailZh": "機台名稱依原始照片說明；標記指向左側設備外觀，不指認內部光學元件。",
        "detailEn": "Equipment identity follows the source caption. The marker identifies the exterior, not an internal optical component."
      },
      {
        "x": 66,
        "y": 46,
        "labelZh": "右側 MA-150 設備",
        "labelEn": "MA-150 equipment on the right",
        "detailZh": "機台名稱依原始照片說明；照片不足以推定曝光波長、縮小倍率或晶圓載台機構。",
        "detailEn": "Equipment identity follows the source caption. Wavelength, reduction ratio and wafer-stage design cannot be inferred from this view."
      },
      {
        "x": 14,
        "y": 18,
        "labelZh": "黃光作業環境",
        "labelEn": "Yellow-light working environment",
        "detailZh": "來源描述為不感光照明環境；照片的顏色不是曝光波長或照明光譜的量測結果。",
        "detailEn": "The source describes inactinic lighting. The photograph colour is not a measurement of exposure wavelength or lighting spectrum."
      }
    ],
    "reference": {
      "sourceTitle": "Wikimedia Commons",
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:EVG-620_%26_MA-150_steppers_at_LAAS_(FDLS_2007)_0430.jpg",
      "author": "Guillaume Paumier",
      "license": "CC BY-SA 3.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
      "noteZh": "沿用現有照片；本站另加熱點與圖說。原始頁亦提供 GFDL 授權。來源未提供本圖的曝光波長、倍率或校準視場。",
      "noteEn": "Existing local photo retained; markers and captions added by this site. The source also offers GFDL. Exposure wavelength, magnification and calibrated field of view are not reported."
    },
    "diagramReference": {
      "noteZh": "原理示意・非按比例。DUV 使用透鏡；EUV 使用反射式光罩與鏡面。High-NA 的兩軸縮小率為 4×／8×。光線路徑及鏡面數量為教學簡化，不是機台光學處方。",
      "noteEn": "Principle diagram · not to scale. DUV uses lenses; EUV uses a reflective mask and mirrors. High-NA demagnifies by 4× / 8× on its two axes. Paths and mirror count are simplified, not an optical prescription.",
      "links": [
        {
          "label": "ASML · lenses / mirrors",
          "url": "https://www.asml.com/en/technology/lithography-principles/lenses-and-mirrors"
        },
        {
          "label": "ASML · High-NA",
          "url": "https://www.asml.com/en/company/stories/2024/5-things-high-na-euv"
        }
      ]
    }
  },
  "ch05": {
    "id": "ch05",
    "src": "assets/photos/ch05-pecvd-ald.jpg",
    "width": 856,
    "height": 1280,
    "categoryZh": "薄膜機台實景",
    "categoryEn": "Thin Film Deposition Tool",
    "titleZh": "STS Multiplex PECVD 機台外觀",
    "titleEn": "Exterior of an STS Multiplex PECVD Tool",
    "scaleZh": "照片無尺標",
    "scaleEn": "No visible scale",
    "captionZh": "來源說明是法國 LAAS 的 STS Multiplex PECVD 機台（2007 年）。照片拍的是機台外觀，看不到反應腔內部，不能確認腔體數量、溫度或壓力。",
    "captionEn": "The source identifies this as an STS Multiplex PECVD machine at LAAS, France (2007). The photo shows the exterior; the inside of the reaction chamber is not visible, and the number of chambers, temperature and pressure cannot be confirmed.",
    "matchZh": "輔助認識 PECVD 機台的外觀；左側模型的腔內反應，在這張照片上看不到。",
    "matchEn": "A reference for what a PECVD tool looks like from outside; the in-chamber reactions in the adjacent model are not visible in this photo.",
    "metrology": {
      "voltage": "Not reported by source",
      "voltageZh": "來源未提供",
      "mag": "Not reported by source",
      "magZh": "來源未提供",
      "fov": "Not reported by source",
      "fovZh": "來源未提供",
      "techniqueZh": "可見光設備照片",
      "techniqueEn": "Visible-light equipment photograph"
    },
    "hotspots": [
      {
        "x": 35,
        "y": 17,
        "labelZh": "上方灰色機箱",
        "labelEn": "Upper gray enclosure",
        "detailZh": "可見 STS 標示；用途未說明。",
        "detailEn": "An STS label is visible; its function is not stated."
      },
      {
        "x": 52,
        "y": 27,
        "labelZh": "不鏽鋼上蓋與觀察窗",
        "labelEn": "Stainless-steel lid and window",
        "detailZh": "蓋子是關上的，看不到蓮蓬頭和加熱基座。",
        "detailEn": "The lid is closed, so the showerhead and heated pedestal are not visible."
      },
      {
        "x": 74,
        "y": 51,
        "labelZh": "PECVD 標籤與紅色按鈕",
        "labelEn": "PECVD label and red button",
        "detailZh": "標籤可讀出 PECVD。",
        "detailEn": "The label reads PECVD."
      }
    ],
    "reference": {
      "sourceTitle": "Wikimedia Commons",
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:STS_multiplex_PECVD_machine_at_LAAS_0495.jpg",
      "author": "Guillaume Paumier",
      "license": "CC BY-SA 3.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
      "noteZh": "沿用現有照片並縮小尺寸；本站另加熱點與圖說。",
      "noteEn": "Existing local photo retained at reduced size; markers and captions added by this site."
    },
    "diagramReference": {
      "noteZh": "薄膜沉積與 ALD 自限循環示意・非按比例。表面吸附與階梯覆蓋為概念模型，照片僅呈現機台外觀，不可見腔內氣相反應。",
      "noteEn": "Thin-film deposition and ALD cycle schematic · not to scale. Surface adsorption and step coverage are conceptual models not visible from the exterior tool photo.",
      "links": [
        {
          "label": "Xiao · Semiconductor Manufacturing",
          "url": "https://books.google.com/books?vid=ISBN9780130224040"
        },
        {
          "label": "Plummer et al. · Silicon VLSI",
          "url": "https://books.google.com/books?vid=ISBN9780136141563"
        }
      ]
    }
  },
  "ch06": {
    "id": "ch06",
    "src": "assets/photos/ch06-rie-plasma-etch.jpg",
    "width": 856,
    "height": 1280,
    "categoryZh": "蝕刻機台實景",
    "categoryEn": "Plasma Etch Tool",
    "titleZh": "反應離子蝕刻系統的背面",
    "titleEn": "Back End of a Reactive-Ion Etching System",
    "scaleZh": "照片無尺標",
    "scaleEn": "No visible scale",
    "captionZh": "來源說明是 LAAS 反應離子蝕刻系統的背面。可見氣體櫃、排氣管、鋼瓶與地面機箱；看不到腔體內部、電漿或晶圓。",
    "captionEn": "The source identifies this as the back end of a reactive-ion etching system at LAAS. A gas cabinet, exhaust ducts, gas cylinders and a floor-standing unit are visible; the chamber interior, plasma and wafer are not.",
    "matchZh": "輔助認識蝕刻機背後的供氣與排氣設備；左側模型的電漿和鞘層，在這張照片上看不到。",
    "matchEn": "A reference for the gas supply and exhaust behind an etcher; the plasma and sheath in the adjacent model are not visible in this photo.",
    "metrology": {
      "voltage": "Not reported by source",
      "voltageZh": "來源未提供",
      "mag": "Not reported by source",
      "magZh": "來源未提供",
      "fov": "Not reported by source",
      "fovZh": "來源未提供",
      "techniqueZh": "可見光設備照片",
      "techniqueEn": "Visible-light equipment photograph"
    },
    "hotspots": [
      {
        "x": 60,
        "y": 47,
        "labelZh": "氣體櫃",
        "labelEn": "Gas cabinet",
        "detailZh": "下方綠色標籤寫 CHLORE（法文的「氯」）。",
        "detailEn": "The green label at the bottom reads CHLORE, French for chlorine."
      },
      {
        "x": 56,
        "y": 82,
        "labelZh": "地面機箱",
        "labelEn": "Floor-standing unit",
        "detailZh": "以黑色軟管連接；來源沒有說明用途。",
        "detailEn": "Connected by black hoses; the source does not state its function."
      },
      {
        "x": 86,
        "y": 70,
        "labelZh": "氣體鋼瓶",
        "labelEn": "Gas cylinders",
        "detailZh": "可見橘、綠、藍色瓶身；內容物未說明。",
        "detailEn": "Orange, green and blue cylinders are visible; their contents are not stated."
      }
    ],
    "reference": {
      "sourceTitle": "Wikimedia Commons",
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Reactive-ion_etching_system_back_end_at_LAAS_0503.jpg",
      "author": "Guillaume Paumier",
      "license": "CC BY-SA 3.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
      "noteZh": "沿用現有照片並縮小尺寸；本站另加熱點與圖說。",
      "noteEn": "Existing local photo retained at reduced size; markers and captions added by this site."
    },
    "diagramReference": {
      "noteZh": "電漿腔體與蝕刻輪廓示意・非按比例。ICP 線圈、鞘層電場與側壁鈍化為物理概念模型；機台背面實景不顯示腔體內部幾何。",
      "noteEn": "Plasma reactor and etch-profile schematic · not to scale. ICP coils, sheath fields, and sidewall passivation are conceptual models not shown in the rear-cabinet photo.",
      "links": [
        {
          "label": "Lieberman & Lichtenberg · Plasma Discharges",
          "url": "https://books.google.com/books?vid=ISBN9780471720010"
        },
        {
          "label": "Manos & Flamm · Plasma Etching",
          "url": "https://books.google.com/books?vid=ISBN9780124693708"
        }
      ]
    }
  },
  "ch07": {
    "id": "ch07",
    "src": "assets/photos/ch07-ion-implanter.jpg",
    "width": 856,
    "height": 1280,
    "categoryZh": "離子佈植機",
    "categoryEn": "Ion Implantation Equipment",
    "titleZh": "LAAS-CNRS 的離子佈植機前端",
    "titleEn": "Ion Implantation Machine Front End at LAAS-CNRS",
    "scaleZh": "設備外觀參考 · 無校準比例",
    "scaleEn": "Equipment reference · no calibrated scale",
    "captionZh": "來源說明這是 LAAS-CNRS 技術平台的離子佈植機前端。照片可見機櫃、控制面板與透明門機櫃；外觀照片看不到離子源、質量分析磁鐵、狹縫或終端靶室，也不能確認加速能量。",
    "captionEn": "The source identifies this as the front end of an ion implantation machine at the LAAS-CNRS technology facility. Cabinets, a control panel and a glass-door cabinet are visible; this exterior view does not show the ion source, analyzing magnet, slits or end station, and does not establish the acceleration energy.",
    "matchZh": "與本章共同說明離子佈植設備的使用情境；左側 90° 偏轉磁鐵與 LSS 理論是教學模型，不是這台機台的內部結構。",
    "matchEn": "A reference for ion implantation equipment in use; the adjacent 90° analyzing magnet and LSS theory are a teaching model, not the internal structure of this machine.",
    "metrology": {
      "voltage": "Not reported by source",
      "voltageZh": "來源未提供",
      "mag": "Not reported by source",
      "magZh": "來源未提供",
      "fov": "Not reported by source",
      "fovZh": "來源未提供",
      "techniqueZh": "可見光設備照片",
      "techniqueEn": "Visible-light equipment photograph"
    },
    "hotspots": [
      {
        "x": 18,
        "y": 40,
        "labelZh": "左側機櫃開口",
        "labelEn": "Left cabinet opening",
        "detailZh": "標記指向左側機櫃的開口。照片無法確認內部是否為離子源；離子源通常以弧光放電把 BF₃ 或 PH₃ 等氣體離子化，這張外觀照看不到。",
        "detailEn": "The marker points to an opening in the left cabinet. The photo does not show whether an ion source is inside; ion sources typically ionize gases such as BF3 or PH3 by arc discharge, which this exterior view cannot show."
      },
      {
        "x": 45,
        "y": 42,
        "labelZh": "中央控制面板與螢幕",
        "labelEn": "Central control panel and screen",
        "detailZh": "可見控制面板與螢幕。質量分析磁鐵依荷質比篩選離子（例如 B-11、P-31），但照片無法看出磁鐵的位置或偏轉角度。",
        "detailEn": "A control panel and screen are visible. An analyzing magnet selects ions by charge-to-mass ratio (for example B-11 or P-31), but the photo does not show where a magnet sits or its deflection angle."
      },
      {
        "x": 82,
        "y": 45,
        "labelZh": "右側透明門機櫃",
        "labelEn": "Glass-door cabinet on the right",
        "detailZh": "可見透明門後的機櫃內部構件。照片無法確認是否為束流掃描或終端靶室；掃描系統負責讓離子束均勻掃過晶圓。",
        "detailEn": "Components behind a glass door are visible. The photo cannot confirm a beam scanner or end station; a scanning system is what sweeps the ion beam uniformly across the wafer."
      }
    ],
    "reference": {
      "sourceTitle": "Wikimedia Commons",
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Ion_implantation_machine_at_LAAS_0521.jpg",
      "author": "Guillaume Paumier",
      "license": "CC BY-SA 3.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
      "noteZh": "沿用現有照片並縮小尺寸；本站另加熱點與圖說。",
      "noteEn": "Existing local photo retained at reduced size; markers and captions added by this site."
    },
    "diagramReference": {
      "noteZh": "離子束流偏轉與退火示意・非按比例。質量分析磁鐵、LSS 射程分佈與晶格修復為教學模型，與機台外殼照片的內部規格無關。",
      "noteEn": "Ion beamline and anneal schematic · not to scale. Analyzing magnet trajectories, LSS range distributions, and lattice activation are teaching models outside the exterior photo.",
      "links": [
        {
          "label": "Ziegler · Ion Implantation Technology",
          "url": "https://books.google.com/books?vid=ISBN9780444897350"
        },
        {
          "label": "Nastasi & Mayer · Ion Implantation",
          "url": "https://books.google.com/books?vid=ISBN9783540236740"
        }
      ]
    }
  },
  "ch08": {
    "id": "ch08",
    "src": "assets/photos/ch08-cmp-conditioner.jpg",
    "width": 1024,
    "height": 768,
    "categoryZh": "CMP 實體配件",
    "categoryEn": "CMP Hardware Component",
    "titleZh": "CMP 研磨墊修整盤（Chiaping 108 型）",
    "titleEn": "CMP Pad Conditioner (Chiaping Model 108)",
    "scaleZh": "照片無尺標",
    "scaleEn": "No visible scale",
    "captionZh": "來源說明是 CMP 用的研磨墊修整盤。照片只有一片修整盤和透明包裝盒，沒有研磨墊、研磨頭或研磨液。",
    "captionEn": "The source identifies this as a pad conditioner for CMP. The photo shows one conditioner disk in a clear package; no polishing pad, carrier head or slurry is present.",
    "matchZh": "修整盤用來維持研磨墊的粗糙度，影響左側模型的移除率；照片不提供尺寸或下壓力。",
    "matchEn": "A conditioner maintains pad roughness, which affects the removal rate in the adjacent model; the photo gives no dimensions or downforce.",
    "metrology": {
      "voltage": "Not reported by source",
      "voltageZh": "來源未提供",
      "mag": "Not reported by source",
      "magZh": "來源未提供",
      "fov": "Not reported by source",
      "fovZh": "來源未提供",
      "techniqueZh": "可見光零件照片",
      "techniqueEn": "Visible-light component photograph"
    },
    "hotspots": [
      {
        "x": 38,
        "y": 50,
        "labelZh": "環狀顆粒面",
        "labelEn": "Ring-shaped abrasive face",
        "detailZh": "密布顆粒的工作面；顆粒材質與大小，來源未說明。",
        "detailEn": "The working face, densely covered with grains; the source does not state grain material or size."
      },
      {
        "x": 54,
        "y": 50,
        "labelZh": "中央圓盤",
        "labelEn": "Central disk",
        "detailZh": "沒有顆粒的中央區域。",
        "detailEn": "The central area without grains."
      },
      {
        "x": 25,
        "y": 50,
        "labelZh": "透明包裝盒",
        "labelEn": "Clear package",
        "detailZh": "這是包裝，不是機台的一部分。",
        "detailEn": "This is packaging, not part of a polishing tool."
      }
    ],
    "reference": {
      "sourceTitle": "Wikimedia Commons",
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Chemical-mechanical_polishing_(CMP-108,_conditioner).jpg",
      "author": "cpxmn",
      "license": "CC BY-SA 2.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/",
      "noteZh": "沿用現有照片並縮小尺寸；本站另加熱點與圖說。",
      "noteEn": "Existing local photo retained at reduced size; markers and captions added by this site."
    },
    "diagramReference": {
      "noteZh": "CMP 平坦化與 Preston 移除率示意・非按比例。下壓力分佈、研磨液化學反應與碟凹侵蝕為教學模型，照片僅顯示單片修整盤零件。",
      "noteEn": "CMP planarization and Preston schematic · not to scale. Downforce zones, slurry chemistry, and dishing/erosion are conceptual models beyond the standalone conditioner photo.",
      "links": [
        {
          "label": "Steigerwald et al. · CMP",
          "url": "https://books.google.com/books?vid=ISBN9780471138273"
        },
        {
          "label": "Oliver · CMP of Semiconductor Materials",
          "url": "https://books.google.com/books?vid=ISBN9783540431817"
        }
      ]
    }
  },
  "ch09": {
    "id": "ch09",
    "src": "assets/photos/ch09-wet-bench-clean.jpg",
    "width": 1280,
    "height": 856,
    "categoryZh": "晶圓清洗機台",
    "categoryEn": "Wafer Wet Bench Tool",
    "titleZh": "LAAS-CNRS 的 6 吋濕式蝕刻酸槽",
    "titleEn": "6-inch Wet Etching Tanks at LAAS-CNRS",
    "scaleZh": "來源標示用於 6 吋晶圓批次 · 無校準比例",
    "scaleEn": "Source states 6-inch wafer batches · no calibrated scale",
    "captionZh": "來源說明這組酸槽在 LAAS-CNRS 用於 6 吋晶圓批次的 Piranha、氫氟酸（HF）或 RCA 清洗。照片可見通風罩下的槽體、前方面板與下方櫃體；不能確認自動化程度、槽體材質，或是否配備兆聲波與 Marangoni IPA 乾燥。",
    "captionEn": "The source states these tanks are used for Piranha, hydrofluoric acid (HF) or RCA cleans on 6-inch wafer batches at LAAS-CNRS. Tanks under a ventilated hood, a front panel and lower cabinets are visible; the degree of automation, tank materials, and whether megasonics or Marangoni IPA drying are fitted cannot be established.",
    "matchZh": "與本章 RCA 清洗化學共同說明濕式清洗情境；來源支持此機台用於 RCA 清洗，但 SC-1／SC-2 的配比、溫度與兆聲波條件是教學內容，不是這台機台的規格。",
    "matchEn": "A reference for wet cleaning alongside the chapter's RCA chemistry; the source supports RCA cleans on this bench, but SC-1/SC-2 ratios, temperatures and megasonic conditions are teaching content, not this bench's specifications.",
    "metrology": {
      "voltage": "Not reported by source",
      "voltageZh": "來源未提供",
      "mag": "Not reported by source",
      "magZh": "來源未提供",
      "fov": "Not reported by source",
      "fovZh": "來源未提供",
      "techniqueZh": "可見光設備照片",
      "techniqueEn": "Visible-light equipment photograph"
    },
    "hotspots": [
      {
        "x": 45,
        "y": 40,
        "labelZh": "通風罩下的槽體區",
        "labelEn": "Tank area under the hood",
        "detailZh": "來源說明這些槽用於 Piranha、HF 或 RCA 清洗。照片看不出哪一槽裝哪種藥液；RCA 的 SC-1 通常是加熱的 NH₄OH、H₂O₂ 與水混合液。",
        "detailEn": "The source states these tanks are used for Piranha, HF or RCA cleans. The photo does not show which tank holds which chemistry; RCA SC-1 is typically a heated mixture of NH4OH, H2O2 and water."
      },
      {
        "x": 45,
        "y": 70,
        "labelZh": "前方面板與下方櫃體",
        "labelEn": "Front panel and lower cabinets",
        "detailZh": "可見前方操作面板、管線與下方櫃門。照片不能確認是否裝有兆聲波換能器；兆聲波清洗以 MHz 聲波協助移除微粒。",
        "detailEn": "The front control panel, hoses and lower cabinet doors are visible. The photo cannot confirm megasonic transducers; megasonic cleaning uses MHz sound to help remove particles."
      },
      {
        "x": 80,
        "y": 35,
        "labelZh": "右側相鄰設備",
        "labelEn": "Adjacent equipment on the right",
        "detailZh": "標記落在右側相鄰的設備與層架附近。照片不能確認是否有 Marangoni IPA 乾燥腔；這類乾燥以 IPA 蒸氣降低表面張力，減少水痕。",
        "detailEn": "The marker sits near adjacent equipment and shelving on the right. The photo cannot confirm a Marangoni IPA dryer; such dryers use IPA vapor to lower surface tension and reduce water marks."
      }
    ],
    "reference": {
      "sourceTitle": "Wikimedia Commons",
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Wet_etching_tanks_at_LAAS_(6_inches)_0468.jpg",
      "author": "Guillaume Paumier",
      "license": "CC BY-SA 3.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
      "noteZh": "沿用現有照片並縮小尺寸；本站另加熱點與圖說。",
      "noteEn": "Existing local photo retained at reduced size; markers and captions added by this site."
    },
    "diagramReference": {
      "noteZh": "濕式清洗與乾燥示意・非按比例。RCA 藥液化學、兆聲波空化與 Marangoni 表面張力梯度為教學模型，不能反推實驗室酸槽配方。",
      "noteEn": "Wet-clean and drying schematic · not to scale. RCA chemistry, megasonic cavitation, and Marangoni tension gradients are teaching models rather than recipes for the photographed tanks.",
      "links": [
        {
          "label": "Reinhardt & Kern · Wafer Cleaning",
          "url": "https://books.google.com/books?vid=ISBN9780323510851"
        }
      ]
    }
  },
  "ch10": {
    "id": "ch10",
    "src": "assets/photos/ch10-metal-deposition.jpg",
    "width": 986,
    "height": 1280,
    "categoryZh": "金屬化設備",
    "categoryEn": "Metallization Equipment",
    "titleZh": "LAAS-CNRS 的金屬化蒸鍍機",
    "titleEn": "Metallization Evaporator at LAAS-CNRS",
    "scaleZh": "設備外觀參考 · 無校準比例",
    "scaleEn": "Equipment reference · no calibrated scale",
    "captionZh": "來源說明這是 LAAS-CNRS 技術平台用於金屬化的蒸鍍機。照片可見真空腔體、觀察窗、側邊管路與控制機櫃；來源沒有說明蒸鍍方式（電子束或熱蒸鍍）或鍍膜材料。先進製程的 Ta/TaN 阻擋層與銅晶種層通常以濺鍍（PVD）沉積，不是用這類蒸鍍機製作。",
    "captionEn": "The source identifies this as an evaporation machine used for metallization at the LAAS-CNRS technology facility. The vacuum chamber, a viewport, side piping and a control cabinet are visible; the source does not state the evaporation method (electron-beam or thermal) or the deposited materials. In advanced processes, Ta/TaN barriers and Cu seed layers are usually deposited by sputtering (PVD), not by this kind of evaporator.",
    "matchZh": "與本章共同說明金屬薄膜沉積設備；左側雙鑲嵌銅導線是教學模型，此機台不是用來沉積其 Ta/TaN 阻擋層或銅晶種層的設備。",
    "matchEn": "A reference for metal thin-film deposition equipment; the adjacent dual-damascene copper interconnect is a teaching model, and this machine is not the tool that deposits its Ta/TaN barrier or Cu seed layers.",
    "metrology": {
      "voltage": "Not reported by source",
      "voltageZh": "來源未提供",
      "mag": "Not reported by source",
      "magZh": "來源未提供",
      "fov": "Not reported by source",
      "fovZh": "來源未提供",
      "techniqueZh": "可見光設備照片",
      "techniqueEn": "Visible-light equipment photograph"
    },
    "hotspots": [
      {
        "x": 48,
        "y": 25,
        "labelZh": "腔體頂部",
        "labelEn": "Top of the chamber",
        "detailZh": "標記指向真空腔體頂部與上方元件。照片不能確認腔體內的蒸鍍源配置或真空度。",
        "detailEn": "The marker points to the top of the vacuum chamber and the parts above it. The photo does not establish the evaporation-source arrangement or vacuum level inside."
      },
      {
        "x": 48,
        "y": 48,
        "labelZh": "腔體觀察窗",
        "labelEn": "Chamber viewport",
        "detailZh": "可見腔體側面的圓形觀察窗。照片看不到腔內的基板或坩堝，也不能確認是否使用電子束加熱。",
        "detailEn": "A round viewport on the chamber side is visible. Substrates and crucibles inside are not visible, and electron-beam heating cannot be confirmed."
      },
      {
        "x": 66,
        "y": 60,
        "labelZh": "側邊管路",
        "labelEn": "Side piping",
        "detailZh": "可見腔體右側的管路與閥件。照片不能確認這些管路用於抽氣、冷卻或供氣。",
        "detailEn": "Piping and valves on the right of the chamber are visible. The photo does not establish whether they serve pumping, cooling or gas supply."
      }
    ],
    "reference": {
      "sourceTitle": "Wikimedia Commons",
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Coating_deposition_machine_by_evaporation_at_LAAS_0475.jpg",
      "author": "Guillaume Paumier",
      "license": "CC BY-SA 3.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
      "noteZh": "沿用現有照片並縮小尺寸；本站另加熱點與圖說。",
      "noteEn": "Existing local photo retained at reduced size; markers and captions added by this site."
    },
    "diagramReference": {
      "noteZh": "雙鑲嵌銅導線與電遷移示意・非按比例。Ta/TaN 阻擋層與電鍍填孔結構為先進互連模型，與照片中的實驗室蒸鍍機台用途不同。",
      "noteEn": "Dual-damascene Cu and EM schematic · not to scale. Ta/TaN barriers and electroplating fill belong to advanced interconnect flows distinct from the lab evaporator photo.",
      "links": [
        {
          "label": "Murarka · Metallization",
          "url": "https://books.google.com/books?vid=ISBN9780750690010"
        },
        {
          "label": "Murarka et al. · Copper Mechanisms",
          "url": "https://books.google.com/books?vid=ISBN9780471252566"
        }
      ]
    }
  },
  "ch11": {
    "id": "ch11",
    "src": "assets/photos/ch11-diffusion-furnace.jpg",
    "width": 856,
    "height": 1280,
    "categoryZh": "擴散爐管實景",
    "categoryEn": "Thermal Diffusion Furnace",
    "titleZh": "LAAS 的擴散與熱氧化爐",
    "titleEn": "Diffusion and Thermal-Oxidation Furnaces at LAAS",
    "scaleZh": "照片無尺標",
    "scaleEn": "No visible scale",
    "captionZh": "來源說明是 LAAS 用於擴散與熱氧化的爐管設備（centrotherm）。可見操作螢幕、警示燈與裝載區；看不到爐管內部和加熱線圈。",
    "captionEn": "The source identifies these as centrotherm furnaces used for diffusion and thermal oxidation at LAAS. Operator screens, signal towers and the loading area are visible; the tube interiors and heating coils are not.",
    "matchZh": "輔助認識熱製程設備的外觀；左側流程的溫度與時間，不是這台設備的規格。",
    "matchEn": "A reference for what thermal-process equipment looks like; temperatures and times in the adjacent flow are not specifications of this equipment.",
    "metrology": {
      "voltage": "Not reported by source",
      "voltageZh": "來源未提供",
      "mag": "Not reported by source",
      "magZh": "來源未提供",
      "fov": "Not reported by source",
      "fovZh": "來源未提供",
      "techniqueZh": "可見光設備照片",
      "techniqueEn": "Visible-light equipment photograph"
    },
    "hotspots": [
      {
        "x": 38,
        "y": 56,
        "labelZh": "操作螢幕",
        "labelEn": "Operator screen",
        "detailZh": "位於紅色機柱上。",
        "detailEn": "Mounted on the red column."
      },
      {
        "x": 47,
        "y": 36,
        "labelZh": "警示燈",
        "labelEn": "Signal tower",
        "detailZh": "顯示設備狀態的燈柱。",
        "detailEn": "A light tower that shows equipment status."
      },
      {
        "x": 56,
        "y": 46,
        "labelZh": "裝載區",
        "labelEn": "Loading area",
        "detailZh": "可見多層水平托架，左側有圓形開口。",
        "detailEn": "Several horizontal loading supports are visible, with round openings on the left."
      }
    ],
    "reference": {
      "sourceTitle": "Wikimedia Commons",
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Centrotherm_diffusion_furnaces_at_LAAS_0481.jpg",
      "author": "Guillaume Paumier",
      "license": "CC BY-SA 3.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
      "noteZh": "沿用現有照片並縮小尺寸；本站另加熱點與圖說。",
      "noteEn": "Existing local photo retained at reduced size; markers and captions added by this site."
    },
    "diagramReference": {
      "noteZh": "CMOS 整合剖面（FEOL／MOL／BEOL）示意・非按比例。步進剖面層數與順序為教學簡化流程，非照片中擴散爐管的實測工藝菜單。",
      "noteEn": "CMOS integration cross-section (FEOL/MOL/BEOL) · not to scale. Layer counts and step order are simplified teaching flows, not the recipe of the photographed furnaces.",
      "links": [
        {
          "label": "Plummer et al. · Silicon VLSI",
          "url": "https://books.google.com/books?vid=ISBN9780136141563"
        }
      ]
    }
  },
  "ch12": {
    "id": "ch12",
    "src": "assets/photos/ch12-transistor-micrograph.jpg",
    "width": 999,
    "height": 1280,
    "categoryZh": "邏輯晶粒實拍",
    "categoryEn": "Logic Die Photograph",
    "titleZh": "Radeon RX Vega 64 的 HBM 堆疊基礎晶粒",
    "titleEn": "Base Die of the HBM Stack Used on a Radeon RX Vega 64",
    "scaleZh": "來源未說明這顆晶粒的製程與製造商 · 照片無尺標",
    "scaleEn": "Source gives neither the process nor the maker of this die · No visible scale bar",
    "captionZh": "來源說明這是 AMD Radeon RX Vega 64 顯示卡所用 HBM 堆疊底部的基礎晶粒（Logic Die）俯拍實物。檔名中的 14 nm 指的是繪圖晶片 Vega10，不是這顆晶粒。畫面可見中央亮金色縱向匯流排帶、右側密集微凸塊／I/O 陣列與邊緣彩色條帶結構；光學微距照片無法解析單顆 FinFET 鰭片或閘極氧化層。",
    "captionEn": "The source identifies this as a top-down die shot of the logic base die at the bottom of an HBM stack from an AMD Radeon RX Vega 64 graphics card. The 14 nm in the file name refers to the Vega10 graphics chip, not to this die. A central bright-gold vertical bus band, a dense micro-bump/I/O array to its right, and colored striped blocks along the edge are visible; an optical macro photograph cannot resolve individual FinFET fins or gate oxides.",
    "matchZh": "輔助認識邏輯晶粒的實體區塊佈局；旁側 Planar／FinFET／GAA 三維立體模型為教學示意，不是本圖的幾何量測證據。",
    "matchEn": "A visual reference for physical block layout on a logic die; the adjacent Planar/FinFET/GAA 3D schematics are teaching models rather than measurements from this photo.",
    "metrology": {
      "voltage": "Not reported by source",
      "voltageZh": "來源未提供",
      "mag": "Not reported by source",
      "magZh": "來源未提供",
      "fov": "Not reported by source",
      "fovZh": "來源未提供",
      "techniqueZh": "光學微距晶粒攝影（依來源說明）",
      "techniqueEn": "Optical macro die photography (per source)"
    },
    "hotspots": [
      {
        "x": 47,
        "y": 50,
        "labelZh": "中央亮金色縱向匯流排帶",
        "labelEn": "Central Bright-Gold Bus Band",
        "detailZh": "沿晶粒長軸貫穿中央的金色平行連線帶；照片無法量測個別導線節距或 TSV 直徑。",
        "detailEn": "Parallel gold-colored routing band running along the center axis of the die; individual line pitch or TSV diameter cannot be measured from this photo."
      },
      {
        "x": 55,
        "y": 56,
        "labelZh": "右側密集矩形陣列區",
        "labelEn": "Dense Array Region on the Right",
        "detailZh": "中央帶狀區右側可見密集且規律排列的微細格點區塊；來源未附電路圖，不能判定個別電路用途。",
        "detailEn": "Dense, regularly spaced cells are visible to the right of the central band; the source provides no floorplan, so specific circuit functions cannot be confirmed."
      },
      {
        "x": 51,
        "y": 74,
        "labelZh": "右下彩色條帶區塊",
        "labelEn": "Lower-Right Colored Striped Blocks",
        "detailZh": "沿右下邊緣排列的綠色、淡粉與金色平行條帶，呈現規律重複的週期光學繞射反光。",
        "detailEn": "Green, pale-pink, and gold parallel striped regions along the lower-right edge showing regular periodic optical diffraction reflections."
      }
    ],
    "reference": {
      "sourceTitle": "Wikimedia Commons",
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:AMD@14nm@GCN_5th_gen@Vega10@Radeon_RX_Vega_64@HBM_Logic_Die@_Stack-DSC08709-DSC08834_-_ZS-retouched.jpg",
      "author": "Fritzchens Fritz",
      "license": "CC0",
      "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
      "noteZh": "2026-12-29 自 Wikimedia Commons 下載並縮放至最大邊 1280 px，解除與第 02 章之照片重複；本站另加熱點與圖說。",
      "noteEn": "Downloaded from Wikimedia Commons and resized to 1280 px max dimension on 2026-12-29, replacing the duplicate shared with Chapter 02; markers and captions added by this site."
    },
    "diagramReference": {
      "noteZh": "立體電晶體結構演化示意・非按比例。Planar、FinFET 與 GAA 奈米片的三維通道幾何為概念剖面，無法由微距光學晶粒照直接辨識。",
      "noteEn": "3D transistor evolution schematic · not to scale. Planar, FinFET, and GAA nanosheet geometries are conceptual models not resolvable in an optical macro die photo.",
      "links": [
        {
          "label": "IEEE IRDS editions",
          "url": "https://irds.ieee.org/editions/"
        },
        {
          "label": "IEEE IEDM",
          "url": "https://ieee-iedm.org/"
        }
      ]
    }
  },
  "ch13": {
    "id": "ch13",
    "src": "assets/photos/ch13-nand-flash-die.jpg",
    "width": 1280,
    "height": 795,
    "categoryZh": "記憶體晶粒實拍",
    "categoryEn": "Memory Die Photograph",
    "titleZh": "Radeon RX Vega 64 的 HBM 堆疊 DRAM 晶粒",
    "titleEn": "DRAM Die of the HBM Stack Used on a Radeon RX Vega 64",
    "scaleZh": "來源未說明這顆晶粒的製程與製造商 · 照片無尺標",
    "scaleEn": "Source gives neither the process nor the maker of this die · No visible scale bar",
    "captionZh": "來源說明這是 AMD Radeon RX Vega 64 HBM 記憶體堆疊中單層 DRAM 晶粒的俯拍照片。畫面可見對稱分區的矩形記憶庫陣列、貫穿中央的金色 TSV／介面脊椎區，以及拆解剝離時造成的局部破損；光學照片無法分辨單一 1T1C 電容或層間微凸塊細節。",
    "captionEn": "The source identifies this as a die shot of a DRAM layer from the HBM stack on an AMD Radeon RX Vega 64. Symmetric rectangular memory bank arrays, a central gold-colored TSV/interface spine, and local mechanical chipping from physical separation are visible; an optical photo cannot resolve individual 1T1C capacitors or inter-layer micro-bumps.",
    "matchZh": "呈現真實高頻寬記憶體（HBM）DRAM 晶粒的記憶庫與中央介面配置；旁側 DRAM／3D NAND／HBM 3D 模型為教學示意，不是本圖的幾何量測。",
    "matchEn": "Illustrates the bank and central interface layout of a real HBM DRAM die; the adjacent DRAM/3D NAND/HBM 3D models are teaching schematics rather than measurements from this photo.",
    "metrology": {
      "voltage": "Not reported by source",
      "voltageZh": "來源未提供",
      "mag": "Not reported by source",
      "magZh": "來源未提供",
      "fov": "Not reported by source",
      "fovZh": "來源未提供",
      "techniqueZh": "光學微距晶粒攝影（依來源說明）",
      "techniqueEn": "Optical macro die photography (per source)"
    },
    "hotspots": [
      {
        "x": 57,
        "y": 36,
        "labelZh": "對稱記憶庫（Bank）陣列區",
        "labelEn": "Symmetric Memory Bank Array",
        "detailZh": "沿中央脊椎兩側規則分割的多組長方形淺紫／青色區塊，反映 DRAM 多記憶庫平行架構。",
        "detailEn": "Repeated rectangular pale-violet and cyan blocks divided symmetrically on both sides of the central spine, reflecting a multi-bank DRAM layout."
      },
      {
        "x": 54,
        "y": 47,
        "labelZh": "中央金色介面與匯流排區",
        "labelEn": "Central Gold Interface Spine",
        "detailZh": "橫貫晶粒中軸的金色條帶區，HBM 通常在此配置高密度 TSV 與跨層訊號通道；本圖不能量測 TSV 節距。",
        "detailEn": "Gold-colored strip running across the center axis where HBM stacks typically place TSVs and inter-layer channels; TSV pitch cannot be measured here."
      },
      {
        "x": 38,
        "y": 44,
        "labelZh": "拆封剝離造成的局部破損",
        "labelEn": "Mechanical Chipping from Separation",
        "detailZh": "左側中段可見不規則深色缺口，為拆解堆疊晶粒時留下的物理損傷，而非製程原本結構。",
        "detailEn": "Irregular dark chipped area on the left-center caused by mechanical separation of the stacked die during teardown, not an intended circuit feature."
      }
    ],
    "reference": {
      "sourceTitle": "Wikimedia Commons",
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:AMD@14nm@GCN_5th_gen@Vega10@Radeon_RX_Vega_64@HBM_DRAM_Die@_Stack-DSC08974-DSC09078_-_ZS-retouched.jpg",
      "author": "Fritzchens Fritz",
      "license": "CC0",
      "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
      "noteZh": "2026-12-29 自 Wikimedia Commons 下載並縮放至最大邊 1280 px，取代原 TTL NAND 邏輯閘晶片照片；本站另加熱點與圖說。",
      "noteEn": "Downloaded from Wikimedia Commons and resized to 1280 px max dimension on 2026-12-29, replacing the previous TTL NAND logic-gate photo; markers and captions added by this site."
    },
    "diagramReference": {
      "noteZh": "三大記憶體結構示意・非按比例。DRAM 1T1C、3D NAND 階梯與 HBM TSV 堆疊數值為教學案例，並非右圖單層 DRAM 晶粒的實測規格。",
      "noteEn": "Memory architecture 3D schematics · not to scale. DRAM 1T1C, 3D NAND staircase, and HBM TSV counts are teaching examples rather than measurements of the photographed DRAM die.",
      "links": [
        {
          "label": "Micheloni et al. · Inside NAND Flash",
          "url": "https://books.google.com/books?vid=ISBN9789400798342"
        },
        {
          "label": "Symposium on VLSI Technology",
          "url": "https://www.vlsisymposium.org/"
        }
      ]
    }
  },
  "ch14": {
    "id": "ch14",
    "src": "assets/photos/ch14-node-pitch-scaling.jpg",
    "width": 1280,
    "height": 868,
    "categoryZh": "先進節點邏輯晶粒",
    "categoryEn": "Advanced-Node Logic Die",
    "titleZh": "AMD 7 nm Zen 2 核心晶粒",
    "titleEn": "AMD 7 nm Zen 2 Core Die",
    "scaleZh": "來源標示為 Ryzen 7 nm Zen 2（Matisse）核心晶粒 · 照片無尺標",
    "scaleEn": "Source identifies this as a 7 nm Zen 2 (Matisse) Ryzen core die · No visible scale bar",
    "captionZh": "來源說明這是 AMD Zen 2（Matisse）7 nm 製程運算核心晶粒（CCD）的實拍俯視圖。畫面可見對稱排列的深色 SRAM／快取陣列、中央亮色互連與邏輯區及周邊襯墊邊框；光學照片無法量測實際 CPP 閘極節距或 M1 金屬線寬。",
    "captionEn": "The source identifies this as a die shot of an AMD Zen 2 (Matisse) 7 nm processor core die. Symmetric dark SRAM/cache block arrays, central brightly colored routing/logic regions, and peripheral pad borders are visible; an optical die shot cannot measure physical CPP gate pitch or M1 metal pitch.",
    "matchZh": "提供 7 nm 世代高密度邏輯與快取微縮後的實體晶粒外觀；旁側 CPP／M1 節距與標準單元軌道圖為獨立教學模型。",
    "matchEn": "Provides physical die context for a 7 nm logic and cache layout; the adjacent CPP/M1 pitch and standard-cell track diagrams are independent teaching models.",
    "metrology": {
      "voltage": "Not reported by source",
      "voltageZh": "來源未提供",
      "mag": "Not reported by source",
      "magZh": "來源未提供",
      "fov": "Not reported by source",
      "fovZh": "來源未提供",
      "techniqueZh": "光學微距晶粒攝影（依來源說明）",
      "techniqueEn": "Optical macro die photography (per source)"
    },
    "hotspots": [
      {
        "x": 39,
        "y": 32,
        "labelZh": "上方重複深色矩形陣列",
        "labelEn": "Upper Repeating Dark Rectangular Arrays",
        "detailZh": "整齊成對排列的深色格狀區塊，呈現高密度規則記憶體陣列外觀；實際單元尺寸無法由光學影像量測。",
        "detailEn": "Paired dark gridded blocks characteristic of dense, regular memory/cache arrays; cell dimensions cannot be measured from this optical photo."
      },
      {
        "x": 54,
        "y": 51,
        "labelZh": "中央不規則邏輯與連線區",
        "labelEn": "Central Irregular Logic and Routing Strip",
        "detailZh": "介於上下規律陣列之間的多彩不規則區塊，反映較複雜的邏輯與匯流排佈線密度差異。",
        "detailEn": "Multi-colored irregular strip between the upper and lower regular arrays, showing contrasting routing and logic block density."
      },
      {
        "x": 68,
        "y": 69,
        "labelZh": "右下深藍重複記憶區塊",
        "labelEn": "Lower-Right Deep-Blue Repeating Blocks",
        "detailZh": "右下方規則對齊的深藍格狀陣列與周邊黃色邊框；照片未提供比例尺與實測電晶體密度數據。",
        "detailEn": "Regularly aligned deep-blue block arrays and yellow peripheral border at lower right; no scale bar or measured transistor density is shown."
      }
    ],
    "reference": {
      "sourceTitle": "Wikimedia Commons",
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Zen2_Matisse_Ryzen_7nm_Core_Die_shot.jpg",
      "author": "Fritzchens Fritz from Berlin",
      "license": "CC0",
      "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
      "noteZh": "2026-12-29 自 Wikimedia Commons 下載並縮放至最大邊 1280 px，取代與第 04 章重疊之舊曝光機照片；本站另加熱點與圖說。",
      "noteEn": "Downloaded from Wikimedia Commons and resized to 1280 px max dimension on 2026-12-29, replacing the previous stepper photo that overlapped Chapter 04; markers and captions added by this site."
    },
    "diagramReference": {
      "noteZh": "微縮標尺與 Dennard 功率密度示意・非按比例。CPP、金屬節距與電晶體密度曲線為世代趨勢模型，不對應單張晶粒俯拍照的實測尺度。",
      "noteEn": "Scaling geometry and Dennard model · not to scale. CPP, metal pitch, and density curves show generational trends rather than dimensions measured from this die photo.",
      "links": [
        {
          "label": "IEEE IRDS editions",
          "url": "https://irds.ieee.org/editions/"
        },
        {
          "label": "Symposium on VLSI Technology",
          "url": "https://www.vlsisymposium.org/"
        }
      ]
    }
  },
  "ch15": {
    "id": "ch15",
    "src": "assets/photos/ch15-metrology-profilometer.jpg",
    "width": 856,
    "height": 1280,
    "categoryZh": "桌面設備參考照片",
    "categoryEn": "Desktop Equipment Reference Photo",
    "titleZh": "LAAS-CNRS 的接觸式輪廓儀",
    "titleEn": "Contact Profilometer at LAAS-CNRS",
    "scaleZh": "探測方式、精度與掃描範圍未確認",
    "scaleEn": "Probe method, precision and scan range unverified",
    "captionZh": "來源辨識為 LAAS-CNRS 無塵室中的接觸式輪廓儀。照片可見上方顯示器、前窗內的圓形台、外殼、鍵盤與右側電腦；不能據此確認探針規格、量測精度或奈米級能力。",
    "captionEn": "The source identifies this as a contact profilometer in the LAAS-CNRS clean room. An upper display, a circular stage behind the front window, the housing, a keyboard and a computer on the right are visible; probe specifications, measurement precision and nanometer capability are not established by the photo.",
    "matchZh": "此照片只提供設備外觀參考。旁側 CD-SEM、明暗場與橢偏圖為獨立教學示意，不能將其結構或性能直接對應到這台設備。",
    "matchEn": "This photo provides equipment appearance only. The adjacent CD-SEM, bright/dark-field and ellipsometry diagrams are independent teaching schematics; their structures and performance cannot be assigned to this instrument.",
    "metrology": {
      "voltage": "Not reported by source",
      "voltageZh": "來源未提供",
      "mag": "Not reported by source",
      "magZh": "來源未提供",
      "fov": "Not reported by source",
      "fovZh": "來源未提供",
      "techniqueZh": "可見光設備照片",
      "techniqueEn": "Visible-light equipment photograph"
    },
    "hotspots": [
      {
        "x": 50,
        "y": 25,
        "labelZh": "上方顯示器",
        "labelEn": "Upper Display",
        "detailZh": "圖釘位於上方顯示器，畫面可見曲線。曲線的量測對象與單位未確認；此位置不是已辨識的干涉物鏡。",
        "detailEn": "The marker lies on the upper display, where curves are visible. Their measured quantity and units are unverified; this is not an identified interferometric objective."
      },
      {
        "x": 50,
        "y": 65,
        "labelZh": "下方前側外殼",
        "labelEn": "Lower Front Housing",
        "detailZh": "圖釘位於前側外殼下緣、鍵盤上方。畫面無法確認壓電掃描台或致動器精度。",
        "detailEn": "The marker lies on the lower front housing above the keyboard. The image does not establish a piezoelectric scanner or actuator precision."
      },
      {
        "x": 80,
        "y": 55,
        "labelZh": "右側電腦機殼",
        "labelEn": "Right Computer Enclosure",
        "detailZh": "圖釘位於右側電腦的前面板附近，可見通風開口。此處不是已確認的視覺定位鏡頭。",
        "detailEn": "The marker lies near the right computer front panel, where ventilation openings are visible. It is not an identified alignment camera."
      }
    ],
    "reference": {
      "sourceTitle": "Wikimedia Commons",
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Contact_profilometer_at_LAAS_0419.jpg",
      "author": "Guillaume Paumier",
      "license": "CC BY-SA 3.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
      "noteZh": "沿用現有照片並縮小尺寸；本站另加熱點與圖說。",
      "noteEn": "Existing local photo retained at reduced size; markers and captions added by this site."
    },
    "diagramReference": {
      "noteZh": "量測與光學檢測原理示意・非按比例。CD-SEM、明暗場散射與橢偏光路為獨立教學模型，與照片中的接觸式輪廓儀機型無關。",
      "noteEn": "Metrology and inspection schematic · not to scale. CD-SEM, bright/dark-field scattering, and ellipsometry optics are teaching models independent of the photographed profilometer.",
      "links": [
        {
          "label": "Diebold · Silicon Metrology",
          "url": "https://books.google.com/books?vid=ISBN9781135554842"
        },
        {
          "label": "SPIE Lithography + Patterning",
          "url": "https://spie.org/conferences-and-exhibitions/advanced-lithography-and-patterning"
        }
      ]
    }
  },
  "ch16": {
    "id": "ch16",
    "src": "assets/photos/ch16-defect-inspection-him.jpg",
    "width": 1280,
    "height": 565,
    "categoryZh": "顯微影像對照",
    "categoryEn": "Microscope Image Comparison",
    "titleZh": "SEM 與氦離子顯微鏡的影像對照（NIST）",
    "titleEn": "SEM vs. Helium Ion Microscope Images (NIST)",
    "scaleZh": "未見尺標 · 樣品是錫上的金，不是晶圓",
    "scaleEn": "No visible scale bar · The sample is gold on tin, not a wafer",
    "captionZh": "來源為美國國家標準與技術研究院（NIST）：左幅是掃描式電子顯微鏡（SEM）拍攝錫上金原子的影像，景深較淺，只有部分清楚；右幅是氦離子顯微鏡影像，整張都清楚。NIST 研究氦離子顯微鏡，是為了改善半導體與奈米製造需要的奈米級量測。樣品不是晶圓，照片也不顯示缺陷或次表面空洞。",
    "captionEn": "The source is the US National Institute of Standards and Technology (NIST): the left panel is a scanning electron microscope (SEM) image of gold atoms on tin with shallow depth of field, so only parts are sharp; the right panel is a helium ion microscope image that is sharp throughout. NIST studies helium ion microscopes to improve the nanoscale measurements needed in semiconductor and nanomanufacturing. The sample is not a wafer, and the images show no defects or subsurface voids.",
    "matchZh": "此圖說明不同顯微成像方式的景深差異。旁側晶圓圖譜、FIB 與 TEM 為獨立教學示意；照片與圖釘不是半導體缺陷、設備性能或失效機制的證據。",
    "matchEn": "These images show how depth of field differs between imaging methods. The adjacent wafer-map, FIB and TEM diagrams are independent teaching schematics; the images and markers are not evidence of semiconductor defects, equipment performance or a failure mechanism.",
    "metrology": {
      "voltage": "Not reported by source",
      "voltageZh": "來源未提供",
      "mag": "Not reported by source",
      "magZh": "來源未提供",
      "fov": "Not reported by source",
      "fovZh": "來源未提供",
      "techniqueZh": "SEM（左）與氦離子顯微鏡（右），依來源說明",
      "techniqueEn": "SEM (left) and helium ion microscope (right), per source"
    },
    "hotspots": [
      {
        "x": 45,
        "y": 40,
        "labelZh": "左幅 SEM 影像",
        "labelEn": "Left Panel: SEM Image",
        "detailZh": "來源說明左幅為 SEM 影像，景深較淺，只有部分區域清楚對焦。樣品是錫上的金，不是晶圓缺陷。",
        "detailEn": "Per the source, the left panel is an SEM image with shallow depth of field, so only parts are in sharp focus. The sample is gold on tin, not a wafer defect."
      },
      {
        "x": 55,
        "y": 50,
        "labelZh": "中央白色分隔帶",
        "labelEn": "Central White Divider",
        "detailZh": "圖釘位於兩幅影像之間的白色分隔帶，這不是樣品的一部分，也不能解讀為金屬介層孔中的空洞。",
        "detailEn": "The marker lies on the white divider between the panels. It is not part of the sample and cannot be interpreted as a void in a metal via."
      },
      {
        "x": 80,
        "y": 35,
        "labelZh": "右幅氦離子顯微鏡影像",
        "labelEn": "Right Panel: Helium Ion Microscope Image",
        "detailZh": "來源說明右幅為氦離子顯微鏡影像，整張都清楚對焦。畫面未顯示設備構件或偵測器。",
        "detailEn": "Per the source, the right panel is a helium ion microscope image that is in sharp focus throughout. No equipment components or detectors are shown."
      }
    ],
    "reference": {
      "sourceTitle": "Wikimedia Commons",
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Helium_Ion_Microscope_(5887833384).jpg",
      "author": "National Institute of Standards and Technology (NIST)",
      "license": "Public domain (PD-USGov-NIST)",
      "licenseUrl": "https://commons.wikimedia.org/wiki/Template:PD-USGov-NIST",
      "noteZh": "沿用現有照片並縮小尺寸；本站另加熱點與圖說。",
      "noteEn": "Existing local photo retained at reduced size; markers and captions added by this site."
    },
    "diagramReference": {
      "noteZh": "良率圖譜與失效分析（FIB／TEM）示意・非按比例。晶圓圖樣案例與切片結構為教學圖解，非 NIST 氦離子顯微標準樣品的缺陷紀錄。",
      "noteEn": "Yield map and FIB/TEM schematic · not to scale. Wafer-map patterns and milled cross-sections are teaching diagrams, not defect records from the NIST gold-on-tin sample.",
      "links": [
        {
          "label": "May & Spanos · Semiconductor Manufacturing",
          "url": "https://books.google.com/books?vid=ISBN9780471784067"
        }
      ]
    }
  },
  "ch17": {
    "id": "ch17",
    "src": "assets/photos/ch17-parametric-test-spc.jpg",
    "width": 1280,
    "height": 857,
    "categoryZh": "實驗室工作區參考圖",
    "categoryEn": "Laboratory Work Area Reference",
    "titleZh": "LAAS-CNRS 的量測工作台",
    "titleEn": "Characterization Bench at LAAS-CNRS",
    "scaleZh": "機型、量測功能與效能未確認",
    "scaleEn": "Instrument Models, Functions and Performance Unverified",
    "captionZh": "來源說明這是 LAAS-CNRS 的量測工作台，包含顯微鏡、橢偏儀、接觸式與光學輪廓儀。畫面可見多組顯微鏡、螢幕、桌面設備與線材；不能由此辨認自動參數測試、SPC 軟體或量測精度。",
    "captionEn": "The source describes this as a characterization bench at LAAS-CNRS with microscopes, an ellipsometer and contact and optical profilometers. Several microscopes, monitors, bench instruments and cables are visible; automated parametric testing, SPC software and measurement accuracy cannot be established from this image.",
    "matchZh": "僅作數據蒐集工作環境的概念參考，不是特定 SPC 系統整合或效能證據。",
    "matchEn": "Concept reference for a data-collection work area, not evidence of a specific SPC integration or performance.",
    "metrology": {
      "voltage": "Not reported by source",
      "voltageZh": "來源未提供",
      "mag": "Not reported by source",
      "magZh": "來源未提供",
      "fov": "Not reported by source",
      "fovZh": "來源未提供",
      "techniqueZh": "可見光設備照片",
      "techniqueEn": "Visible-light equipment photograph"
    },
    "hotspots": [
      {
        "x": 48,
        "y": 30,
        "labelZh": "工作桌旁線材",
        "labelEn": "Cables Beside a Workbench",
        "detailZh": "圖釘附近可見工作桌旁的線材；無法確認低漏電矩陣、切換速度或電流解析度。",
        "detailEn": "Cables are visible near the workbench. A low-leakage matrix, switching speed and current resolution are not identifiable."
      },
      {
        "x": 50,
        "y": 60,
        "labelZh": "桌架與下層設備區",
        "labelEn": "Bench Frame and Lower Shelf",
        "detailZh": "圖釘落在桌架與下層設備一帶，不能由此認定四線式探針或接觸電阻補償功能。",
        "detailEn": "The pin is near the bench frame and lower shelf; it does not identify four-wire probes or contact-resistance compensation."
      },
      {
        "x": 75,
        "y": 70,
        "labelZh": "椅腳與地面區",
        "labelEn": "Stool Base and Floor",
        "detailZh": "此處是椅腳與地面區，並非可辨識的 SPC 螢幕；未確認任何 Cpk 或閉鎖功能。",
        "detailEn": "This is a stool-base and floor area, not an identifiable SPC display. No Cpk calculation or interlock function is established."
      }
    ],
    "reference": {
      "sourceTitle": "Wikimedia Commons",
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Characterization_bench_at_LAAS_0479.jpg",
      "author": "Guillaume Paumier",
      "license": "CC BY-SA 3.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
      "noteZh": "沿用現有照片並縮小尺寸；本站另加熱點與圖說。",
      "noteEn": "Existing local photo retained at reduced size; markers and captions added by this site."
    },
    "diagramReference": {
      "noteZh": "SPC 管制圖與 R2R 閉環模型・非按比例。Shewhart 管制界線與 Cpk 機率分佈為統計教學模型，非照片量測工作台的實測製程數據。",
      "noteEn": "SPC control chart and R2R schematic · not to scale. Shewhart limits and Cpk distributions are statistical teaching models, not live fab data from the photographed bench.",
      "links": [
        {
          "label": "Montgomery · Statistical Quality Control",
          "url": "https://books.google.com/books?vid=ISBN0471529931"
        },
        {
          "label": "May & Spanos · Process Control",
          "url": "https://books.google.com/books?vid=ISBN9780471784067"
        }
      ]
    }
  },
  "ch18": {
    "id": "ch18",
    "src": "assets/photos/ch18-foup-wafer-carrier.jpg",
    "width": 1280,
    "height": 960,
    "categoryZh": "晶圓出貨盒照片",
    "categoryEn": "Wafer Shipping Box Photo",
    "titleZh": "前開式晶圓出貨盒（FOSB）",
    "titleEn": "Front Opening Shipping Box (FOSB)",
    "scaleZh": "來源標示可放 25 片 300mm 晶圓 · 照片無尺標",
    "scaleEn": "Source states capacity for 25 × 300mm wafers · No visible scale",
    "captionZh": "來源說明這是前開式出貨盒（FOSB）的正面，最多可放 25 片 300mm 晶圓，拍攝時放了 8 片不同的矽晶圓。FOSB 用於晶圓出貨運送；晶圓廠內在機台之間搬運通常使用 FOUP，兩者外觀相似但用途不同。照片不能確認氮氣吹氣、密封或潔淨等級。",
    "captionEn": "The source describes this as the front of a front opening shipping box (FOSB) that holds up to 25 300mm wafers, with 8 different silicon wafers loaded. FOSBs are used to ship wafers; transport between tools inside a fab normally uses FOUPs, which look similar but serve a different purpose. Nitrogen purge, sealing and cleanliness class are not established by this photo.",
    "matchZh": "作為晶圓載具的外觀參考；照片是出貨盒，不是廠內 FOUP，也不能證明 MES Hold、OHT 搬運或自動互鎖。",
    "matchEn": "A visual reference for wafer carriers; the photo shows a shipping box, not an in-fab FOUP, and does not establish MES Hold, OHT transport or automated interlocks.",
    "metrology": {
      "voltage": "Not reported by source",
      "voltageZh": "來源未提供",
      "mag": "Not reported by source",
      "magZh": "來源未提供",
      "fov": "Not reported by source",
      "fovZh": "來源未提供",
      "techniqueZh": "可見光照片（外觀參考）",
      "techniqueEn": "Visible-light photograph (visual reference)"
    },
    "hotspots": [
      {
        "x": 48,
        "y": 35,
        "labelZh": "上方晶圓",
        "labelEn": "Upper Wafers",
        "detailZh": "圖釘靠近盒內上方的晶圓。這是出貨盒，照片不能辨識門封材質或潔淨能力。",
        "detailEn": "The marker is near the upper wafers in the box. This is a shipping box, and the photo does not identify the door seal material or cleanliness performance."
      },
      {
        "x": 50,
        "y": 65,
        "labelZh": "晶圓邊緣與槽位",
        "labelEn": "Wafer Edges and Slots",
        "detailZh": "可見晶圓邊緣與一格格的槽位；來源說明最多可放 25 片。照片未顯示氮氣吹氣閥或氧化防護功能。",
        "detailEn": "Wafer edges and individual slots are visible; the source states the box holds up to 25 wafers. No nitrogen-purge valve or oxidation-protection function is shown."
      },
      {
        "x": 25,
        "y": 75,
        "labelZh": "左側槽形支撐",
        "labelEn": "Left Slotted Support",
        "detailZh": "可見左側槽形支撐結構；此位置不能確認底部三點 V 溝或對接精度。",
        "detailEn": "A slotted support is visible on the left; this location does not establish bottom three-point V-grooves or docking precision."
      }
    ],
    "reference": {
      "sourceTitle": "Wikimedia Commons",
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Front_opening_shipping_box_(front_side).jpg",
      "author": "Cepheiden",
      "license": "CC BY-SA 3.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
      "noteZh": "沿用現有照片並縮小尺寸；本站另加熱點與圖說。",
      "noteEn": "Existing local photo retained at reduced size; markers and captions added by this site."
    },
    "diagramReference": {
      "noteZh": "OCAP 決策樹與防堵追溯示意・非按比例。批次暫停、重工視窗與工程處置邏輯為作業流程模型，無法由靜態 FOSB 出貨盒外觀看出。",
      "noteEn": "OCAP decision tree and containment schematic · not to scale. Hold rules, rework windows, and traceability flows are operational models not visible on the FOSB exterior.",
      "links": [
        {
          "label": "May & Spanos · Semiconductor Manufacturing",
          "url": "https://books.google.com/books?vid=ISBN9780471784067"
        }
      ]
    }
  },
  "ch19": {
    "id": "ch19",
    "src": "assets/photos/ch19-probe-card-testing.jpg",
    "width": 959,
    "height": 1280,
    "categoryZh": "探針卡實體",
    "categoryEn": "Wafer Test Probe Card",
    "titleZh": "環形焊墊的探針卡",
    "titleEn": "Probe Card with a Ring of Pads",
    "scaleZh": "照片無尺標",
    "scaleEn": "No visible scale",
    "captionZh": "來源說明是用於晶圓測試的探針卡。可見一片電路板、環形排列的編號焊墊、中央開口與下方的金色接點；來源沒有說明針數、針材或年份。",
    "captionEn": "The source identifies this as a probe card used in wafer testing. A circuit board, a ring of numbered pads, a central opening and gold contacts at the bottom are visible; the source does not state the probe count, probe material or year.",
    "matchZh": "輔助認識探針卡如何把測試訊號接到晶圓；這不是左側說明中的高針數 MEMS 探針卡。",
    "matchEn": "A reference for how a probe card brings test signals to the wafer; this is not the high-pin-count MEMS probe card described in the adjacent text.",
    "metrology": {
      "voltage": "Not reported by source",
      "voltageZh": "來源未提供",
      "mag": "Not reported by source",
      "magZh": "來源未提供",
      "fov": "Not reported by source",
      "fovZh": "來源未提供",
      "techniqueZh": "可見光零件照片",
      "techniqueEn": "Visible-light component photograph"
    },
    "hotspots": [
      {
        "x": 57,
        "y": 28,
        "labelZh": "環形編號焊墊",
        "labelEn": "Ring of numbered pads",
        "detailZh": "線路由此往外接出。",
        "detailEn": "Traces run outward from these pads."
      },
      {
        "x": 46,
        "y": 29,
        "labelZh": "中央開口",
        "labelEn": "Central opening",
        "detailZh": "探針從這一區接觸下方的晶圓。",
        "detailEn": "Probes reach the wafer below through this area."
      },
      {
        "x": 46,
        "y": 75,
        "labelZh": "金色邊緣接點",
        "labelEn": "Gold edge contacts",
        "detailZh": "把訊號接到測試機。",
        "detailEn": "These carry signals to the tester."
      }
    ],
    "reference": {
      "sourceTitle": "Wikimedia Commons",
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Probe_card.JPG",
      "author": "Ajoones",
      "license": "CC BY 3.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/3.0/",
      "noteZh": "沿用現有照片並縮小尺寸；本站另加熱點與圖說。",
      "noteEn": "Existing local photo retained at reduced size; markers and captions added by this site."
    },
    "diagramReference": {
      "noteZh": "WAT 參數測試與 CP 針測示意・非按比例。探針接觸焊墊與裸晶良率分選為教學原理圖，不代表右圖實體探針卡的針數或電氣規格。",
      "noteEn": "WAT parametric test and CP sort schematic · not to scale. Probe touchdown and wafer sort flows are conceptual diagrams rather than electrical specs of the photographed probe card.",
      "links": [
        {
          "label": "Bushnell & Agrawal · VLSI Testing",
          "url": "https://books.google.com/books?vid=ISBN9780792379911"
        }
      ]
    }
  },
  "ch20": {
    "id": "ch20",
    "src": "assets/photos/ch20-wire-bonding-micro.jpg",
    "width": 1280,
    "height": 844,
    "categoryZh": "打線參考照片",
    "categoryEn": "Wire-Bonding Reference Photo",
    "titleZh": "07R01 積體電路的球楔打線",
    "titleEn": "Ball-Wedge Wire Bonds on a 07R01 IC",
    "scaleZh": "照片無尺標；來源未說明線徑與焊點規格",
    "scaleEn": "No visible scale; wire diameter and bond specifications not stated by source",
    "captionZh": "來源說明這是 Motorola GM350 無線電收發機中 07R01 中頻放大／解調積體電路的局部，檔名標示為球楔打線（ball-wedge bonding）。可見左側晶片上的焊點，多條金色導線以弧形延伸到右側大面積的金色焊墊；來源沒有說明導線與焊墊材質、打線條件或放大倍率。",
    "captionEn": "The source describes this as part of the 07R01 IF amplifier/demodulator IC in a Motorola GM350 transceiver, and the file name labels it ball-wedge bonding. Bond points on the chip at left are visible, with several gold-colored wires arching to large gold-colored pads on the right; the source does not state wire or pad materials, bonding conditions or magnification.",
    "matchZh": "輔助觀察打線的導線弧形與兩端焊點；左側傳統封裝與覆晶模型是教學示意，照片不是其尺寸或製程條件的證據。",
    "matchEn": "A visual reference for wire loops and the bonds at each end; the adjacent wire-bond and flip-chip models are teaching schematics, and the photo is not evidence of their dimensions or process conditions.",
    "metrology": {
      "voltage": "Not reported by source",
      "voltageZh": "來源未提供",
      "mag": "Not reported by source",
      "magZh": "來源未提供",
      "fov": "Not reported by source",
      "fovZh": "來源未提供",
      "techniqueZh": "來源未說明成像方式",
      "techniqueEn": "Imaging method not stated by source"
    },
    "hotspots": [
      {
        "x": 48,
        "y": 25,
        "labelZh": "導線弧段",
        "labelEn": "Wire loop",
        "detailZh": "可見導線從左側焊點拉起後的弧段。打線時會控制線弧形狀，避免封膠時導線被沖倒（wire sweep），但照片不能確認這條線弧的控制方式。",
        "detailEn": "The arc of a wire rising from a bond at left is visible. Loop shape is controlled during bonding to avoid wire sweep during molding, but the photo does not show how this loop was controlled."
      },
      {
        "x": 55,
        "y": 50,
        "labelZh": "導線末端與右側焊墊",
        "labelEn": "Wire end and right-side pad",
        "detailZh": "導線延伸到右側較大的金色焊墊。依來源檔名，這是球楔打線：晶片端為球形焊點，另一端為楔形焊點；照片不能確認焊墊屬於導線架或基板。",
        "detailEn": "The wire runs to a larger gold-colored pad on the right. Per the source file name this is ball-wedge bonding, with a ball bond on the chip and a wedge bond at the other end; the photo does not establish whether the pad belongs to a lead frame or a substrate."
      },
      {
        "x": 25,
        "y": 75,
        "labelZh": "導線下方的金色區域",
        "labelEn": "Gold-colored area beneath the wires",
        "detailZh": "可見大面積金色表面。來源沒有說明是鍍金或其他金屬，左側晶片邊緣的球形焊點也無法量測尺寸。",
        "detailEn": "A large gold-colored surface is visible. The source does not state whether it is gold plating or another metal, and the ball bonds at the chip edge cannot be measured."
      }
    ],
    "reference": {
      "sourceTitle": "Wikimedia Commons",
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:07R01_(cropped_ball-wedge_bonding).jpg",
      "author": "Mister rf",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
      "noteZh": "沿用現有照片並縮小尺寸；本站另加熱點與圖說。",
      "noteEn": "Existing local photo retained at reduced size; markers and captions added by this site."
    },
    "diagramReference": {
      "noteZh": "打線與覆晶構裝剖面示意・非按比例。線弧、C4 凸塊與毛細底部填膠為封裝教學比較，與早期 IC 球楔打線實拍尺寸無對應。",
      "noteEn": "Wire-bond and flip-chip schematic · not to scale. Wire loops, C4 bumps, and capillary underfill are comparative models rather than dimensions from the photographed 07R01 IC.",
      "links": [
        {
          "label": "Tummala · Microsystems Packaging",
          "url": "https://books.google.com/books?vid=ISBN9780071371698"
        },
        {
          "label": "IEEE ECTC",
          "url": "https://ectc.net/"
        }
      ]
    }
  },
  "ch21": {
    "id": "ch21",
    "src": "assets/photos/ch21-advanced-3d-packaging.jpg",
    "width": 1280,
    "height": 866,
    "categoryZh": "2.5D/3D 先進封裝實拍",
    "categoryEn": "2.5D/3D Advanced Packaging Photo",
    "titleZh": "Nvidia Tesla P100 的矽中介層與 HBM 堆疊",
    "titleEn": "Silicon Interposer and HBM Stack on Nvidia Tesla P100",
    "scaleZh": "圖面標註僅為來源作者估計厚度（非校準尺標）",
    "scaleEn": "Labels on the image are source-author thickness estimates (not a calibrated scale bar)",
    "captionZh": "來源說明這是 Nvidia Tesla P100（GP100，16 nm）矽中介層與 HBM 堆疊的斜角微距實拍，圖上附作者標註之各層約略厚度：底層中介層約 100 µm、下方邏輯晶片約 50 µm、三層約 50 µm DRAM 與頂層約 390 µm DRAM，以及對側約 675 µm 的 GP100 主晶粒。此圖直觀展示 2.5D 中介層承載邏輯晶粒與 3D HBM 堆疊的立體關係。",
    "captionEn": "The source describes this as an angled macro close-up of the silicon interposer and HBM stack on an Nvidia Tesla P100 (GP100, 16 nm), with author-added approximate thickness labels: ~100 µm interposer, ~50 µm logic die, three ~50 µm DRAM dies plus a ~390 µm top DRAM die, and the ~675 µm GP100 main die opposite. It shows a 2.5D interposer carrying both a logic die and a 3D HBM stack.",
    "matchZh": "真實呈現矽中介層上並排邏輯晶片與垂直 HBM 堆疊的多層厚度對比；旁側 CoWoS／SoIC 圖為獨立原理示意，圖面數值來自來源作者附註而非本網站量測。",
    "matchEn": "Shows a real silicon interposer carrying a side-by-side logic die and vertically stacked HBM layers; the adjacent CoWoS/SoIC diagrams are separate teaching schematics, and the thickness notes come from the source author rather than measurements by this site.",
    "metrology": {
      "voltage": "Not reported by source",
      "voltageZh": "來源未提供",
      "mag": "Not reported by source",
      "magZh": "來源未提供",
      "fov": "Not reported by source",
      "fovZh": "來源未提供",
      "techniqueZh": "可見光微距攝影（依來源說明）",
      "techniqueEn": "Visible-light macro photography (per source)"
    },
    "hotspots": [
      {
        "x": 60,
        "y": 43,
        "labelZh": "HBM 垂直堆疊晶粒側緣",
        "labelEn": "HBM Vertical Stack Edge",
        "detailZh": "來源附註由下而上標示邏輯底晶粒（~50 µm）、三層薄化 DRAM（各 ~50 µm）與頂層 DRAM（~390 µm）；照片無法看清個別微凸塊或 TSV 內部銅柱。",
        "detailEn": "Source labels indicate from bottom to top a ~50 µm logic base die, three ~50 µm thinned DRAM dies, and a ~390 µm top DRAM die; individual micro-bumps and internal TSVs cannot be resolved here."
      },
      {
        "x": 10,
        "y": 56,
        "labelZh": "矽中介層邊緣（約 100 µm）",
        "labelEn": "Silicon Interposer Edge (~100 µm)",
        "detailZh": "來源附註標示下方水平承載層厚度約 100 µm；可見中央區域規則排列的焊點／墊片圖樣，不能據此量測 RDL 線寬。",
        "detailEn": "Source labels note an ~100 µm thickness for the horizontal carrier layer; regular pad/array patterns are visible in the exposed interposer area, though RDL line width cannot be measured."
      },
      {
        "x": 76,
        "y": 67,
        "labelZh": "GP100 主晶粒（約 675 µm）",
        "labelEn": "GP100 Main Die (~675 µm)",
        "detailZh": "來源附註標示前景較厚的矽晶粒為 GP100（~675 µm），與對側 HBM 堆疊共同架設在同一片矽中介層上方。",
        "detailEn": "Source labels identify the thicker foreground die as GP100 (~675 µm), mounted alongside the HBM stack on the shared silicon interposer."
      }
    ],
    "reference": {
      "sourceTitle": "Wikimedia Commons",
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Nvidia@16nm@Pascal@GP100@Tesla_P100@T_Taiwan_1912A1_PN9G70.S6W_GP100-897-A1_DSCx11_HBM-Stack_notes.jpg",
      "author": "FritzchensFritz",
      "license": "CC0",
      "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
      "noteZh": "2026-12-29 自 Wikimedia Commons 下載並縮放至最大邊 1280 px，取代原冷門學術樣品照；圖上厚度標註為原上傳者附註，本站另加熱點與圖說。",
      "noteEn": "Downloaded from Wikimedia Commons and resized to 1280 px max dimension on 2026-12-29, replacing the previous niche sample photo; thickness callouts belong to the original uploader, and markers/captions were added by this site."
    },
    "diagramReference": {
      "noteZh": "剖面原理示意・非按比例。CoWoS-S 的中介層互連與 SoIC 的垂直鍵合分開呈現；顯示數值為既有教學案例，不是照片量測值，也不是所有產品的規格。",
      "noteEn": "Conceptual cross-section · not to scale. CoWoS-S interposer connections and SoIC vertical bonding are separate models. Values are existing teaching examples, not photo measurements or specifications for every product.",
      "links": [
        {
          "label": "TSMC · off-chip interconnect",
          "url": "https://research.tsmc.com/page/off-chip-interconnect/1.html"
        }
      ]
    }
  },
  "ch22": {
    "id": "ch22",
    "src": "assets/photos/ch22-reliability-leak-test.jpg",
    "width": 880,
    "height": 1280,
    "categoryZh": "早期晶圓廠作業照片",
    "categoryEn": "Early Fab Operation Photo",
    "titleZh": "早期 Intel 晶圓廠的 Veeco 檢漏機",
    "titleEn": "Veeco Leak Detector in an Early Intel Fab",
    "scaleZh": "設備外觀參考 · 來源未說明檢漏靈敏度",
    "scaleEn": "Equipment reference · leak sensitivity not stated by source",
    "captionZh": "來源為 Intel Free Press 的早期照片：穿 Intel 工作服的晶圓廠技術員正在操作當時稱為 Veeco Leak Detector 的檢漏機。來源說明的做法是把半導體元件放進水中再抽真空，封裝有漏洞的元件會進水損壞，在測試時被判為不良品。這是浸水抽真空的方法，不是氦氣質譜檢漏；照片也不能確認真空等級或偵測下限。",
    "captionEn": "The source is an early Intel Free Press photo: a fab technician in an Intel smock operates what was then called a Veeco Leak Detector. Per the source, semiconductors were placed in water and a vacuum was drawn; a leaky package let water in, destroying the circuit so it failed at testing. This is a water-immersion vacuum method, not helium mass-spectrometer leak testing; vacuum level and detection limits cannot be established from the photo.",
    "matchZh": "呈現早期封裝檢漏的作業情境；不是浴缸曲線、加速因子或失效率的量測證據。",
    "matchEn": "A reference for early package leak testing in practice, not measurement evidence for the bathtub curve, acceleration factor or failure rate.",
    "metrology": {
      "voltage": "Not reported by source",
      "voltageZh": "來源未提供",
      "mag": "Not reported by source",
      "magZh": "來源未提供",
      "fov": "Not reported by source",
      "fovZh": "來源未提供",
      "techniqueZh": "可見光照片（早期檔案照片）",
      "techniqueEn": "Visible-light photograph (archival)"
    },
    "hotspots": [
      {
        "x": 50,
        "y": 35,
        "labelZh": "背景座椅與工作區",
        "labelEn": "Background Chair and Work Area",
        "detailZh": "圖釘位於背景座椅附近。來源描述的檢漏方式是浸水抽真空，這裡不是氦氣加壓室。",
        "detailEn": "The pin is near a background chair. The source describes water-immersion vacuum testing, so this is not a helium bombing chamber."
      },
      {
        "x": 50,
        "y": 65,
        "labelZh": "槽內圓形支架",
        "labelEn": "Circular Holder in the Vessel",
        "detailZh": "可見槽內圓形支架。來源說明元件放在水中後抽真空，但沒有說明這個支架的用途。",
        "detailEn": "A circular holder is visible inside the vessel. The source says parts were placed in water under vacuum but does not describe this holder."
      },
      {
        "x": 20,
        "y": 55,
        "labelZh": "圓槽左側邊緣",
        "labelEn": "Left Edge of the Circular Vessel",
        "detailZh": "可見槽體邊緣與附近結構；來源沒有說明幫浦或閥件的型式。",
        "detailEn": "The vessel edge and nearby structure are visible; the source does not describe the pump or valve type."
      }
    ],
    "reference": {
      "sourceTitle": "Wikimedia Commons",
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Leak_Detection_Machine.jpg",
      "author": "Intel Free Press",
      "license": "CC BY 2.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/2.0/",
      "noteZh": "沿用現有照片並縮小尺寸；本站另加熱點與圖說。原始出處為 Intel Free Press 的 Flickr 相簿。",
      "noteEn": "Existing local photo retained at reduced size; markers and captions added by this site. Originally published by Intel Free Press on Flickr."
    },
    "diagramReference": {
      "noteZh": "浴缸曲線與可靠度加速模型示意・非按比例。Arrhenius 活化能外推與 ESD 防護路徑為物理教學模型，非早期浸水檢漏機台的試驗報告。",
      "noteEn": "Bathtub curve and acceleration schematic · not to scale. Arrhenius extrapolation and ESD paths are reliability models, not test results from the archival leak detector.",
      "links": [
        {
          "label": "McPherson · Reliability Physics",
          "url": "https://books.google.com/books?vid=ISBN9783319936826"
        },
        {
          "label": "IEEE IRPS",
          "url": "https://www.irps.org/"
        }
      ]
    }
  },
  "ch23": {
    "id": "ch23",
    "src": "assets/photos/ch23-cim-fab-automation.jpg",
    "width": 1280,
    "height": 853,
    "categoryZh": "晶圓廠無塵室實景",
    "categoryEn": "Wafer Fab Cleanroom Photo",
    "titleZh": "300 mm 晶圓廠無塵室與載台裝載區",
    "titleEn": "300 mm Wafer Fab Cleanroom and Load-Port Bay",
    "scaleZh": "來源標示為 300 mm 晶圓廠無塵室 · 照片無尺標",
    "scaleEn": "Source describes a 300 mm wafer foundry cleanroom · No visible scale bar",
    "captionZh": "來源說明這是 300 mm 晶圓代工廠（CNE）無塵室內部實景。畫面在黃光／受控照明下可見機台正面標有 Load Port A／B 與「300mm Wafer Inspection System」字樣、穿無塵服的人員操作晶圓載具，以及走道上的高架多孔地板；照片不顯示 MES 派工畫面或天花板 OHT 天車軌道。",
    "captionEn": "The source identifies this as the interior of a 300 mm wafer foundry cleanroom (CNE). Under yellow-tinted cleanroom lighting, a tool front labeled Load Port A/B and '300mm Wafer Inspection System', gowned personnel handling wafer carriers, and perforated raised-floor tiles are visible; MES dispatching screens and overhead OHT rails are not shown.",
    "matchZh": "呈現真實 300 mm 晶圓廠裝載埠（Load Port）與潔淨作業環境；不是 Q-Time、MES 互鎖或 OEE 效率的實測證據。",
    "matchEn": "Shows real load ports and wafer-handling context inside a 300 mm cleanroom; it is not measurement evidence for Q-Time rules, MES interlocks, or OEE metrics.",
    "metrology": {
      "voltage": "Not reported by source",
      "voltageZh": "來源未提供",
      "mag": "Not reported by source",
      "magZh": "來源未提供",
      "fov": "Not reported by source",
      "fovZh": "來源未提供",
      "techniqueZh": "可見光無塵室照片",
      "techniqueEn": "Visible-light cleanroom photograph"
    },
    "hotspots": [
      {
        "x": 69,
        "y": 47,
        "labelZh": "300 mm 晶圓檢測機台與裝載埠（Load Port A／B）",
        "labelEn": "300 mm Inspection Tool Load Port A/B",
        "detailZh": "白色機櫃正面標示 Load Port A 與 Load Port B 及「300mm Wafer Inspection System」，人員正在前開式晶圓盒位置作業。",
        "detailEn": "The white enclosure is labeled Load Port A, Load Port B, and '300mm Wafer Inspection System', with an operator working at the front carrier bay."
      },
      {
        "x": 23,
        "y": 42,
        "labelZh": "手持晶圓載具之無塵服人員",
        "labelEn": "Gowned Operator Carrying Wafer Carrier",
        "detailZh": "走道上穿連身無塵服的人員雙手搬運晶圓載具框，顯示尚未全面由 OHT 天車搬運的人工作業場景。",
        "detailEn": "An operator in a cleanroom coverall carries a wafer carrier along the bay, illustrating manual transport where OHT is not handling that move."
      },
      {
        "x": 38,
        "y": 88,
        "labelZh": "高架多孔氣流地板",
        "labelEn": "Perforated Raised-Floor Airflow Tiles",
        "detailZh": "地面成排多孔地板格柵，供無塵室垂直層流空氣往下排出；實際潔淨等級與壓差無法由照片判讀。",
        "detailEn": "Rows of perforated raised-floor tiles allowing vertical laminar cleanroom air to exhaust downward; cleanliness class and pressure differential cannot be inferred."
      }
    ],
    "reference": {
      "sourceTitle": "Wikimedia Commons",
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:CNE_cleanroom_1.jpg",
      "author": "Abkorshak",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
      "noteZh": "2026-12-29 自 Wikimedia Commons 下載並縮放至最大邊 1280 px，取代原粒子加速器實驗室組裝照；本站另加熱點與圖說。",
      "noteEn": "Downloaded from Wikimedia Commons and resized to 1280 px max dimension on 2026-12-29, replacing the previous accelerator-lab assembly photo; markers and captions added by this site."
    },
    "diagramReference": {
      "noteZh": "MES 派工與 Q-Time 互鎖時序示意・非按比例。派工優先序與防呆互鎖為 CIM 系統架構模型，照片僅呈現無塵室機台裝載埠與人員作業。",
      "noteEn": "MES dispatching and Q-Time sequence schematic · not to scale. Dispatch priorities and interlocks are CIM architecture models, whereas the photo shows load ports in the cleanroom.",
      "links": [
        {
          "label": "Meyer et al. · MES",
          "url": "https://books.google.com/books?vid=ISBN9780071623834"
        },
        {
          "label": "Hopp & Spearman · Factory Physics",
          "url": "https://books.google.com/books?vid=ISBN9781577667391"
        }
      ]
    }
  },
  "ch24": {
    "id": "ch24",
    "src": "assets/photos/ch24-decapped-cpu-die.jpg",
    "width": 1280,
    "height": 823,
    "categoryZh": "現代處理器裸晶顯微拼圖",
    "categoryEn": "Modern Processor Die Optical Stitch",
    "titleZh": "Intel 14 nm Skylake-X 處理器多晶矽層晶粒",
    "titleEn": "Intel 14 nm Skylake-X Die Etched to Polysilicon Layer",
    "scaleZh": "來源標示晶粒尺寸 22.43 mm × 14.41 mm（10 核心）· 照片無尺標",
    "scaleEn": "Source states die size 22.43 mm × 14.41 mm (10 cores) · No visible scale bar",
    "captionZh": "來源說明這是 Intel 14 nm Skylake-X（LCC、10 核心）處理器晶粒蝕刻去除上層金屬並停在多晶矽層後，以 5× 物鏡顯微拍攝拼接的俯視影像。畫面可見對稱排列的深藍色核心／快取矩形區塊、上方金色控制／周邊區域及四周焊墊邊框；這是去層後的光學顯微影像，不能量測即時 IR Drop 壓降或臨界路徑時序。",
    "captionEn": "The source describes this as a stitched 5× optical microscope die shot of an Intel 14 nm Skylake-X (LCC, 10-core) processor etched down to the polysilicon layer. Symmetrically arranged blue-gray core/cache columns, an upper gold-colored peripheral/logic band, and a perimeter I/O ring are visible; this delayered optical micrograph does not measure live IR drop or critical-path timing.",
    "matchZh": "呈現現代多核心處理器與快取陣列的實體區塊複雜度；旁側列錘（Row Hammer）、PVT 與 IR Drop 圖為獨立教學模型。",
    "matchEn": "Illustrates the physical block complexity of a modern multi-core and cache processor die; the adjacent Row Hammer, PVT, and IR drop diagrams are separate teaching models.",
    "metrology": {
      "voltage": "Not reported by source",
      "voltageZh": "來源未提供",
      "mag": "5x objective (per source: Leitz NPL Fluotar 5x/0.09)",
      "magZh": "5× 物鏡（依來源：Leitz NPL Fluotar 5x/0.09）",
      "fov": "Die size 22.43 mm × 14.41 mm (323.22 mm², per source)",
      "fovZh": "晶粒尺寸 22.43 mm × 14.41 mm（323.22 mm²，依來源）",
      "techniqueZh": "去層後光學顯微拼接影像（依來源說明）",
      "techniqueEn": "Delayered optical microscope stitch (per source)"
    },
    "hotspots": [
      {
        "x": 48,
        "y": 42,
        "labelZh": "對稱核心與快取矩陣區塊",
        "labelEn": "Symmetric Core and Cache Matrix Columns",
        "detailZh": "中央多列整齊排列的深藍與灰階矩形陣列，對應 10 核心與共享快取的網格分區；本圖無法區分個別 SRAM 與邏輯閘細節。",
        "detailEn": "Multi-column grid of deep-blue and gray rectangular arrays across the center corresponding to core and cache partitions; individual SRAM cells and gates are not resolved."
      },
      {
        "x": 53,
        "y": 14,
        "labelZh": "上方金色系統與介面控制區",
        "labelEn": "Upper Gold System and Interface Band",
        "detailZh": "晶粒頂端呈現亮金色大面積反光結構，與中央矩形陣列紋理明顯不同；來源未附官方平面圖，不標註具體控制器名稱。",
        "detailEn": "Bright gold-colored upper band with distinct layout texture compared with the central grid; no official floorplan is supplied by the source, so specific controllers are not named."
      },
      {
        "x": 95,
        "y": 50,
        "labelZh": "外圍 I/O 與電源焊墊環",
        "labelEn": "Peripheral I/O and Power Pad Ring",
        "detailZh": "沿晶粒四周邊緣分布的密集重複區塊，為對外 I/O 與供電接點所在區域；無法由靜態照片量測實際供電壓降。",
        "detailEn": "Dense repeating structures lining the die perimeter where I/O and power connections sit; actual power-grid voltage drop cannot be measured from this static image."
      }
    ],
    "reference": {
      "sourceTitle": "Wikimedia Commons",
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Intel@14nm@@Skylake@Skylake-X(LCC)@i7-7820X@SR3L5_DSCx1_polysilicon_microscope_stitched@5x.jpg",
      "author": "Fritzchens Fritz from Berlin",
      "license": "CC0",
      "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
      "noteZh": "2026-12-29 自 Wikimedia Commons 下載並縮放至最大邊 1280 px，取代原 1982 年 Intel 80286 照片；本站另加熱點與圖說。",
      "noteEn": "Downloaded from Wikimedia Commons and resized to 1280 px max dimension on 2026-12-29, replacing the previous 1982 Intel 80286 photo; markers and captions added by this site."
    },
    "diagramReference": {
      "noteZh": "列錘效應、PVT 工藝角與 IR Drop 示意・非按比例。鄰列干擾與電源網格壓降為電路物理模型，不能直接由去層後光學晶粒照片量測。",
      "noteEn": "Row Hammer, PVT, and IR drop schematic · not to scale. Adjacent-row disturbance and grid droop are circuit physics models not measurable from a delayered die photograph.",
      "links": [
        {
          "label": "Kim et al. · DRAM Disturbance Errors",
          "url": "https://users.ece.cmu.edu/~yoonguk/papers/kim-isca14.pdf"
        },
        {
          "label": "Micheloni et al. · Inside NAND Flash",
          "url": "https://books.google.com/books?vid=ISBN9789400798342"
        }
      ]
    }
  },
  "app-glossary": {
    "id": "app-glossary",
    "src": "assets/photos/app-glossary-ellipsometer.jpg",
    "width": 1280,
    "height": 857,
    "categoryZh": "光學計量設備",
    "categoryEn": "Optical Metrology Reference Tool",
    "titleZh": "LAAS 的橢圓偏光儀（UVISEL）",
    "titleEn": "Ellipsometer at LAAS (UVISEL)",
    "scaleZh": "照片無尺標",
    "scaleEn": "No visible scale",
    "captionZh": "來源說明是 LAAS-CNRS 的橢圓偏光儀，機身可見 UVISEL 字樣。橢偏儀由反射光偏振狀態的變化推算薄膜厚度與折射率；照片不提供波長範圍或精度。",
    "captionEn": "The source identifies this as an ellipsometer at LAAS-CNRS; the name UVISEL is visible on the body. An ellipsometer infers film thickness and refractive index from the change in polarization of reflected light; the photo gives no wavelength range or precision.",
    "matchZh": "附錄 A「橢偏儀」等量測名詞的實物參考。",
    "matchEn": "A real-world reference for metrology terms in Appendix A, such as ellipsometer.",
    "metrology": {
      "voltage": "Not reported by source",
      "voltageZh": "來源未提供",
      "mag": "Not reported by source",
      "magZh": "來源未提供",
      "fov": "Not reported by source",
      "fovZh": "來源未提供",
      "techniqueZh": "可見光設備照片",
      "techniqueEn": "Visible-light equipment photograph"
    },
    "hotspots": [
      {
        "x": 20,
        "y": 31,
        "labelZh": "左側機組",
        "labelEn": "Left unit",
        "detailZh": "標有 UVISEL。",
        "detailEn": "Labeled UVISEL."
      },
      {
        "x": 62,
        "y": 36,
        "labelZh": "右側黑色機組",
        "labelEn": "Right black unit",
        "detailZh": "與左側機組分列載台兩側；哪一側發光、哪一側接收，照片看不出來。",
        "detailEn": "It faces the left unit across the stage; the photo does not show which side emits light and which side receives it."
      },
      {
        "x": 42,
        "y": 48,
        "labelZh": "圓形載台",
        "labelEn": "Round stage",
        "detailZh": "放置樣品的位置。",
        "detailEn": "Where the sample is placed."
      }
    ],
    "reference": {
      "sourceTitle": "Wikimedia Commons",
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Ellipsometer_at_LAAS.jpg",
      "author": "Guillaume Paumier",
      "license": "CC BY-SA 3.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
      "noteZh": "沿用現有照片並縮小尺寸；本站另加熱點與圖說。",
      "noteEn": "Existing local photo retained at reduced size; markers and captions added by this site."
    },
    "diagramReference": {
      "noteZh": "術語知識拓撲與領域分佈示意・非按比例。六大領域分布僅統計本站術語收錄比重，與右圖橢圓偏光儀的實機光學測量無關。",
      "noteEn": "Terminology topology and domain distribution · not to scale. Domain counts reflect this site's glossary coverage rather than optical measurements from the ellipsometer photo.",
      "links": [
        {
          "label": "IEEE IRDS editions",
          "url": "https://irds.ieee.org/editions/"
        },
        {
          "label": "Diebold · Silicon Metrology",
          "url": "https://books.google.com/books?vid=ISBN9781135554842"
        }
      ]
    }
  },
  "app-jargon": {
    "id": "app-jargon",
    "src": "assets/photos/app-jargon-fab-tool.jpg",
    "width": 1280,
    "height": 857,
    "categoryZh": "現場作業機台",
    "categoryEn": "Fab Floor Operations Workstation",
    "titleZh": "EVG120 光阻塗佈顯影機",
    "titleEn": "EVG120 Resist Coater-Developer",
    "scaleZh": "照片無尺標",
    "scaleEn": "No visible scale",
    "captionZh": "來源說明是 LAAS 的 EVG 120 全自動光阻塗佈顯影機，在黃光照明下拍攝。可見晶舟座、操作螢幕與警示燈；照片看不出正在執行哪一道步驟。",
    "captionEn": "The source identifies this as an EVG 120 fully automated resist coater-developer at LAAS, photographed under yellow light. Cassette holders, an operator screen and a signal tower are visible; the photo does not show which step is running.",
    "matchZh": "附錄 B 現場用語的設備參考，例如進貨、跑貨與警示燈狀態。",
    "matchEn": "An equipment reference for the shop-floor terms in Appendix B, such as loading lots, running lots and signal-tower status.",
    "metrology": {
      "voltage": "Not reported by source",
      "voltageZh": "來源未提供",
      "mag": "Not reported by source",
      "magZh": "來源未提供",
      "fov": "Not reported by source",
      "fovZh": "來源未提供",
      "techniqueZh": "可見光設備照片",
      "techniqueEn": "Visible-light equipment photograph"
    },
    "hotspots": [
      {
        "x": 36,
        "y": 63,
        "labelZh": "傾斜的晶舟座",
        "labelEn": "Tilted cassette holder",
        "detailZh": "放置晶圓載具的位置。",
        "detailEn": "Where a wafer carrier is placed."
      },
      {
        "x": 73,
        "y": 27,
        "labelZh": "操作螢幕與鍵盤",
        "labelEn": "Operator screen and keyboard",
        "detailZh": "現場人員操作機台的地方。",
        "detailEn": "Where operators run the tool."
      },
      {
        "x": 15,
        "y": 15,
        "labelZh": "警示燈",
        "labelEn": "Signal tower",
        "detailZh": "顯示設備狀態的燈柱。",
        "detailEn": "A light tower that shows equipment status."
      }
    ],
    "reference": {
      "sourceTitle": "Wikimedia Commons",
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:EVG_120_resist_coater-developer_at_LAAS_0434.jpg",
      "author": "Guillaume Paumier",
      "license": "CC BY-SA 3.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
      "noteZh": "沿用現有照片並縮小尺寸；本站另加熱點與圖說。",
      "noteEn": "Existing local photo retained at reduced size; markers and captions added by this site."
    },
    "diagramReference": {
      "noteZh": "現場輪班與術語情境模擬示意・非按比例。情境對話與機台狀態為教學互動腳本，不代表照片中塗佈顯影機的實際製程工單。",
      "noteEn": "Fab shift and jargon scenario simulator · not to scale. Shift dialogues and tool states are interactive teaching scripts, not live lot logs for the photographed track tool.",
      "links": [
        {
          "label": "Meyer et al. · MES",
          "url": "https://books.google.com/books?vid=ISBN9780071623834"
        }
      ]
    }
  },
  "app-reading": {
    "id": "app-reading",
    "src": "assets/photos/app-reading-silicon-wafer.jpg",
    "width": 1280,
    "height": 817,
    "categoryZh": "圖樣晶圓光學繞射照片",
    "categoryEn": "Patterned Wafer Diffraction Photo",
    "titleZh": "圖樣矽晶圓的光譜反光與晶粒網格",
    "titleEn": "Diffracted Light Spectrum on a Patterned Silicon Wafer",
    "scaleZh": "來源標示為 8 吋（200 mm）圖樣矽晶圓 · 照片無尺標",
    "scaleEn": "Source states an 8-inch (200 mm) patterned silicon wafer · No visible scale bar",
    "captionZh": "來源說明這是一片放在透明晶圓載具中的 8 吋圖樣矽晶圓，表面週期性微結構把入射白光色散為紅、綠、藍光譜。彩色方塊是有週期圖樣的區域，方塊之間的大片暗區沒有同樣的圖樣；真正的重複單元邊界是暗區裡的細線。照片不顯示製程節點或元件內部細節。",
    "captionEn": "The source identifies this as an 8-inch patterned silicon wafer in a clear carrier whose periodic microstructures disperse incident light into red, green, and blue diffraction spectra. The colored squares are areas with a periodic pattern, and the wide dark areas between them lack that pattern; the actual borders of the repeating unit are the thin lines within the dark areas. Process node and internal device structures are not shown.",
    "matchZh": "輔助認識附錄 C 延伸閱讀背後對應的實體晶圓網格與週期微結構；不代表特定教科書或標準的量測數據。",
    "matchEn": "Provides visual context for patterned dies and periodic microstructures behind Appendix C's references; it does not represent measurement data from any cited textbook or standard.",
    "metrology": {
      "voltage": "Not reported by source",
      "voltageZh": "來源未提供",
      "mag": "Not reported by source",
      "magZh": "來源未提供",
      "fov": "Not reported by source",
      "fovZh": "來源未提供",
      "techniqueZh": "可見光攝影（光學繞射反光）",
      "techniqueEn": "Visible-light photography (optical diffraction)"
    },
    "hotspots": [
      {
        "x": 58,
        "y": 47,
        "labelZh": "週期微結構光譜繞射區",
        "labelEn": "Periodic Microstructure Diffraction Grid",
        "detailZh": "彩色方塊內的週期性微細線條如同光柵，將白光繞射出藍、綠、紅漸層；不可據此直接推算實際線寬。",
        "detailEn": "Periodic features within each colored square act like a diffraction grating dispersing light into blue, green, and red bands; exact feature width cannot be inferred from color alone."
      },
      {
        "x": 44,
        "y": 32.5,
        "labelZh": "重複單元之間的細線邊界",
        "labelEn": "Thin Borders Between Repeating Units",
        "detailZh": "縱橫交會的細線把晶圓分成一格格重複單元；每一格裡只有一部分是彩色方塊，其餘暗區沒有同樣的週期圖樣。來源未說明細線的用途。",
        "detailEn": "Thin horizontal and vertical lines divide the wafer into repeating units. Only part of each unit is a colored square; the dark remainder lacks that periodic pattern. The source does not state what the lines are for."
      },
      {
        "x": 10,
        "y": 12,
        "labelZh": "透明塑膠晶圓載具外框",
        "labelEn": "Transparent Plastic Wafer Carrier",
        "detailZh": "左上角可見保護晶圓用的透明塑膠圓盒邊緣；這是儲存／運送載具，而非無塵室機台真空腔。",
        "detailEn": "Edge of the clear plastic carrier housing the wafer at upper left; this is a storage/transport container rather than a process chamber."
      }
    ],
    "reference": {
      "sourceTitle": "Wikimedia Commons",
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Diffracted_Light_Spectrum_on_Patterned_Silicon_Wafer.jpg",
      "author": "DrHughManning",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
      "noteZh": "2026-12-29 自 Wikimedia Commons 下載並縮放至最大邊 1280 px，解除與第 00 章之照片重複；本站另加熱點與圖說。",
      "noteEn": "Downloaded from Wikimedia Commons and resized to 1280 px max dimension on 2026-12-29, replacing the duplicate shared with Chapter 00; markers and captions added by this site."
    },
    "diagramReference": {
      "noteZh": "製程知識地圖與進階修煉路徑示意・非按比例。章節依存關聯為課程導讀索引，與圖樣晶圓光學繞射照片無物理量測關聯。",
      "noteEn": "Curriculum mastery tree and reading roadmap · not to scale. Prerequisite links organize chapter order and do not represent measurements of the diffracted wafer photo.",
      "links": [
        {
          "label": "Van Zant · Microchip Fabrication",
          "url": "https://books.google.com/books?vid=ISBN9780070672505"
        },
        {
          "label": "Quirk & Serda · Semiconductor Tech",
          "url": "https://books.google.com/books?vid=ISBN9780130815200"
        }
      ]
    }
  }
};
