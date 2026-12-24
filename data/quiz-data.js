/**
 * quiz-data.js
 * 半導體製造核心觀念隨堂快測 (Concept Quick-Quiz Database)
 * 滿貫覆蓋全站 25 正式章 (Ch 00 ~ 24) 與 3 篇附錄 (A/B/C) 共 28 篇高階實務四重奏題庫 (共 112 題大滿貫)
 */

export const CONCEPT_QUIZZES = {
  ch00: [
    {
      questionZh: "在晶圓廠裡，Lot、Route、Recipe 依序是指什麼？",
      questionEn: "In a fab, what do Lot, Route and Recipe refer to, in that order?",
      optionsZh: ["一組晶圓、整條流程、單站的機台參數","一片晶圓、整條流程、單站的保養計畫","一組晶圓、單站的機台參數、整條流程","一顆晶粒、天車的路線、單站的機台參數"],
      optionsEn: ["A group of wafers, the full process flow, one step’s tool settings","A single wafer, the full process flow, one step’s maintenance plan","A group of wafers, one step’s tool settings, the full process flow","A single die, the overhead transport path, one step’s tool settings"],
      answer: 0,
      explanationZh: "Lot 是一起移動、一起生產的一組晶圓，最多 25 片；Route 是產品從頭到尾要走的步驟和順序；Recipe 是某一個步驟在機台上使用的參數。",
      explanationEn: "A lot is a group of up to 25 wafers that move and are processed together. A route is the full list of steps in order. A recipe is the set of tool parameters used at one step.",
      sectionZh: "工廠裡的三個基本單位",
      sectionEn: "Three basic units in the fab"
    },
    {
      questionZh: "晶片製造全流程中，KGD (Known Good Die) 是在何種關鍵測試步驟後被判定標記？",
      questionEn: "In the wafer-to-package pipeline, at which critical testing stage is a die certified as KGD (Known Good Die)?",
      optionsZh: ["線上關鍵尺寸量測 (CD-SEM)","晶圓針測 (Wafer Probe)","終端封裝後測試 (Final FT)","可靠度老化加速 (HTOL)"],
      optionsEn: ["Inline CD-SEM Metrology","Circuit Probing (Wafer Probe)","Final Test after Packaging (FT)","High-Temp Operating Life (HTOL)"],
      answer: 1,
      explanationZh: "在 2.5D/3D 異質整合先進封裝前，必須在晶圓針測 (CP) 階段以探針卡進行全功能高速電性篩檢，確認為良好晶粒 (KGD) 後才進行堆疊鍵合。",
      explanationEn: "KGD certification occurs during Circuit Probing (CP) using probe cards to screen known-good dies before expensive 2.5D/3D bonding.",
      sectionZh: "價值鏈與 Foundry 2.0 條例總覽",
      sectionEn: "Value Chain & Foundry 2.0 Clauses"
    },
    {
      questionZh: "半導體產業鏈中，純晶圓代工 (Pure-Play Foundry) 與傳統垂直整合 IDM 模式的核心差異為何？",
      questionEn: "In the semiconductor ecosystem, what is the defining business difference between a Pure-Play Foundry and an IDM?",
      optionsZh: ["代工廠只替客戶製造不賣自有晶片","代工廠只做封裝測試不做晶圓製造","IDM 模式不需要光罩","代工廠只生產 200mm 以下晶圓"],
      optionsEn: ["Foundries make chips only for customers","Foundries only handle packaging and test","IDMs eliminate mask tooling costs","Foundries are restricted to <=200mm wafers"],
      answer: 0,
      explanationZh: "純晶圓代工模式 (如台積電) 恪守不與客戶競爭原則，不販售自有品牌晶片，專精於製程技術代工，由客戶提供 IC 設計資料。",
      explanationEn: "Pure-play foundries do not design or sell branded ICs, eliminating competitive conflict with fabless customers.",
      sectionZh: "誰負責什麼：半導體產業的分工",
      sectionEn: "Who does what: how the industry divides the work"
    },
    {
      questionZh: "市場突然需要更多晶片時，供貨為什麼沒辦法馬上跟上？",
      questionEn: "When demand for chips suddenly rises, why can’t supply catch up right away?",
      optionsZh: ["從投片到出貨，往往要三、四個月以上","晶圓廠每個月只有一天可以投片","每換一種產品，都要重新蓋一座無塵室","晶片出貨前，規定要先在倉庫存放半年"],
      optionsEn: ["Start to shipment often takes three to four months or more","A fab can only start new wafers on a single day each month","A new cleanroom has to be built for each different product","Finished chips must sit in storage for six months before shipping"],
      answer: 0,
      explanationZh: "一片晶圓要經過數百到上千個步驟，前段加後段往往要三、四個月以上。就算立刻投片，也要幾個月後才拿得到晶片。",
      explanationEn: "A wafer goes through hundreds to more than a thousand steps. Front end plus back end often takes three to four months or longer, so even wafers started today become chips months later.",
      sectionZh: "不斷重複的循環",
      sectionEn: "A loop that repeats again and again"
    }
  ],

  ch01: [
    {
      questionZh: "晶圓廠為什麼要嚴格限制急件（Hot Lot）的數量？",
      questionEn: "Why does a fab strictly limit the number of hot lots (rush lots)?",
      optionsZh: ["急件一多，其他晶圓都要多等，整廠反而變慢","急件使用的配方不同，做出來的良率一定較低","急件只能靠人工搬運，天車系統無法運送它們","急件會占用無塵室的空調，讓空氣中的微粒數快速增加"],
      optionsEn: ["They make other lots wait, so the whole fab slows down","They use different recipes, so their yield is always lower","They must be carried by hand, as the OHT cannot move them","They use up cleanroom airflow, so particle counts rise fast"],
      answer: 0,
      explanationZh: "急件在每一站都優先使用機台，其他晶圓就得多等；批次式機台還可能不等湊滿就開機。急件太多，整座工廠的生產週期反而變長。",
      explanationEn: "A hot lot goes first at every step, so other lots wait longer, and batch tools may run before they are full. With too many hot lots, the cycle time of the whole fab gets longer.",
      sectionZh: "工廠怎麼衡量表現",
      sectionEn: "How a fab measures its performance"
    },
    {
      questionZh: "無塵室中，超純水 (UPW) 的理論物理極限電阻率在 25°C 時是多少？",
      questionEn: "In semiconductor cleanrooms, what is the theoretical maximum resistivity of Ultra-Pure Water (UPW) at 25°C?",
      optionsZh: ["1.00 MΩ·cm","10.50 MΩ·cm","18.18 MΩ·cm","50.00 MΩ·cm"],
      optionsEn: ["1.00 MΩ·cm","10.50 MΩ·cm","18.18 MΩ·cm","50.00 MΩ·cm"],
      answer: 2,
      explanationZh: "超純水去除非水離子後，僅剩水分子自身的極微量解離 (H+ 與 OH-)，25°C 時理論電阻率極限為 18.18 MΩ·cm。",
      explanationEn: "At 25°C, complete deionization leaves only intrinsic H+ and OH- ions, resulting in a theoretical limit of 18.18 MOhm*cm.",
      sectionZh: "無塵室、AMHS 與廠務概覽",
      sectionEn: "Cleanroom, AMHS & Facility Overview"
    },
    {
      questionZh: "在 ISO 14644-1 潔淨室標準中，Class 1 無塵室每立方米允許大於等於 0.1 µm 的微粒上限是多少？",
      questionEn: "Under the ISO 14644-1 standard, what is the maximum allowable particle concentration (>=0.1 µm) per cubic meter for an ISO Class 1 cleanroom?",
      optionsZh: ["1 顆","10 顆","100 顆","1000 顆"],
      optionsEn: ["1 particle","10 particles","100 particles","1,000 particles"],
      answer: 1,
      explanationZh: "ISO Class 1 規範每立方米 >=0.1 µm 微粒不得超過 10 顆，是半導體先進黃光微影室的極限潔淨度指標。",
      explanationEn: "ISO Class 1 permits a maximum of 10 particles/m³ sized >=0.1 µm, standard for critical lithography exposure bays.",
      sectionZh: "無塵室、AMHS 與廠務概覽",
      sectionEn: "Cleanroom, AMHS & Facility Overview"
    },
    {
      questionZh: "無塵室空氣中若存在極微量 (<1 ppb) 的 Category B 氣態分子污染物 (如 NH3 或胺類)，最容易在微影製程中引發何種致命缺陷？",
      questionEn: "In cleanroom environments, airborne molecular contamination (AMC) of Category B bases (e.g. NH3 or amines) at sub-ppb levels induces which critical lithography defect?",
      optionsZh: ["矽晶圓基底碎裂","光阻頂部 T-topping 橋接","光罩保護膜 (Pellicle) 瞬間剝落","金屬互連線路電遷移"],
      optionsEn: ["Wafer substrate fracture","T-topping and bridge shorts","Instant pellicle detachment","Interconnect electromigration"],
      answer: 1,
      explanationZh: "化學增幅光阻 (CAR) 依賴曝光產生的微量光酸進行連鎖脫保護反應；空氣中的微量鹼性胺類氣體會中和光阻表層光酸，使表層無法溶解而形成蕈狀 T-topping，相鄰線條因此橋接短路。",
      explanationEn: "Base contaminants neutralize surface photo-generated acids in chemically amplified resists, inhibiting top dissolution and causing mushroom-like T-topping that shorts adjacent lines.",
      sectionZh: "現場異常徵兆與跨站根因排查",
      sectionEn: "Fab Failure Signatures & Root-Cause Diagnostics"
    }
  ],

  ch02: [
    {
      questionZh: "根據固態物理理論，在室溫 (300K) 下傳統 MOSFET 次臨界擺幅 (Subthreshold Swing, SS) 的熱力學物理極限約為多少？",
      questionEn: "According to solid-state physics, what is the thermodynamic limit of MOSFET subthreshold swing (SS) at 300K?",
      optionsZh: ["30 mV/dec","60 mV/dec","90 mV/dec","120 mV/dec"],
      optionsEn: ["30 mV/dec","60 mV/dec","90 mV/dec","120 mV/dec"],
      answer: 1,
      explanationZh: "由 SS = (kT/q)·ln(10) 計算，室溫下約為 59.6 mV/dec，此為載子能量的波茲曼分佈所決定的傳統電晶體開關極限。",
      explanationEn: "Derived from SS = (kT/q)*ln(10), yielding ~59.6 mV/dec at 300K, set by the Boltzmann energy distribution.",
      sectionZh: "定量物理定律與 3D 製程視窗",
      sectionEn: "Quantitative Governing Laws & 3D Process Windows"
    },
    {
      questionZh: "在先進製程中，MOSFET 閘極介電層以高介電係數材料 (High-k, 如 HfO2) 取代 SiO2 的核心目的為何？",
      questionEn: "In advanced nodes, why is SiO2 replaced by High-k materials (e.g., HfO2) for the gate dielectric?",
      optionsZh: ["降低製程熱預算","加厚介電層以抑制穿隧","提升矽晶圓導熱率","加速電子在通道內的漂移速度"],
      optionsEn: ["Reduce process thermal budget","Block tunneling with a thicker film","Improve wafer thermal conductivity","Accelerate channel carrier drift velocity"],
      answer: 1,
      explanationZh: "當 SiO2 厚度小於 1.5nm 時會產生嚴重的量子直接穿隧漏電流；改用 High-k 可物理性增厚薄膜，同時維持極薄的等效氧化厚度 (EOT)、足夠的閘極電容與靜電控制。",
      explanationEn: "High-k materials allow physically thicker films to block quantum tunneling while preserving high capacitive gate control (low EOT).",
      sectionZh: "定量物理定律與 3D 製程視窗",
      sectionEn: "Quantitative Governing Laws & 3D Process Windows"
    },
    {
      questionZh: "在經典 CMOS 反相器 (Inverter) 中，當輸入端為高電位 (Vin = Vdd) 時，NMOS 與 PMOS 的開關狀態為何？",
      questionEn: "In a standard CMOS inverter, when the input is high (Vin = Vdd), what are the conduction states of the NMOS and PMOS?",
      optionsZh: ["NMOS 導通、PMOS 截止","NMOS 截止、PMOS 導通","兩者皆導通產生短路","兩者皆截止"],
      optionsEn: ["NMOS is ON, PMOS is OFF","NMOS is OFF, PMOS is ON","Both are ON, creating crowbar current","Both are OFF"],
      answer: 0,
      explanationZh: "高電位使 NMOS 通道形成電子反轉層而導通，PMOS 則無電洞反轉層而截止，將輸出端平穩拉至接地 (Vout = 0V)。",
      explanationEn: "A high input creates an electron inversion layer in NMOS turning it ON, while shutting OFF the PMOS, pulling Vout to ground.",
      sectionZh: "NMOS、PMOS 與 CMOS",
      sectionEn: "NMOS, PMOS and CMOS"
    },
    {
      questionZh: "現代應變矽 (Strained Silicon) 技術中，在 PMOS 汲極與源極嵌入 SiGe 磊晶，主要利用何種物理機制提高電洞遷移率？",
      questionEn: "In strained silicon technology, embedding SiGe into PMOS source and drain regions boosts hole mobility via which physical mechanism?",
      optionsZh: ["增加晶圓厚度","對矽通道施加單軸壓應力","直接在通道內引入超高濃度磷摻雜","降低熱氧化生長溫度"],
      optionsEn: ["Increasing wafer thickness","Putting the channel under uniaxial compression","Introducing ultra-high phosphorus doping directly into the channel","Lowering thermal oxidation temperatures"],
      answer: 1,
      explanationZh: "鍺 (Ge) 的晶格常數大於矽，在 PMOS 嵌埋 SiGe 會迫使通道矽原子受到單軸壓縮 (Uniaxial Compressive Strain)，引發價帶 (Valence Band) 簡併態能帶分裂，大幅減輕電洞有效質量並提升電洞遷移率。",
      explanationEn: "SiGe lattice parameter exceeds silicon, inducing uniaxial compressive strain along the PMOS channel which lifts valence band degeneracy and reduces hole effective mass.",
      sectionZh: "半導體能隙、Multi-Vt 與功耗概覽",
      sectionEn: "Bandgap, Multi-Vt & Power Overview"
    }
  ],

  ch03: [
    {
      questionZh: "在柴氏長晶法 (Czochralski Method) 中，石英坩堝高溫熔融主要會向單晶矽熔湯中引入何種原生非金屬雜質？",
      questionEn: "In Czochralski growth, what primary intrinsic non-metallic impurity is dissolved from the quartz crucible into silicon melt?",
      optionsZh: ["碳 (Carbon)","氧 (Oxygen)","氮 (Nitrogen)","硫 (Sulfur)"],
      optionsEn: ["Carbon","Oxygen","Nitrogen","Sulfur"],
      answer: 1,
      explanationZh: "石英坩堝 (SiO2) 在高溫熔矽中微量分解，將間隙氧 (Oi) 引入晶棒中；適量氧可提供內部吸雜 (Internal Gettering)，但過量易形成微缺陷。",
      explanationEn: "Crucible SiO2 dissolves into the melt, introducing interstitial oxygen which enables intrinsic gettering.",
      sectionZh: "晶圓基板種類與應用概覽",
      sectionEn: "Wafer Substrate Types and Applications"
    },
    {
      questionZh: "柴氏長晶法 (Czochralski) 生長單晶矽錠時，偏析係數 (k0 < 1) 會造成晶錠頭部與尾部的摻雜濃度如何變化？",
      questionEn: "In Czochralski silicon crystal pulling, how does a segregation coefficient k0 < 1 affect dopant distribution from seed to tail?",
      optionsZh: ["頭部尾部完全均勻","晶錠尾部摻雜濃度顯著高於頭部","晶錠頭部摻雜濃度顯著高於尾部","中心濃度高於邊緣但軸向均勻"],
      optionsEn: ["Completely uniform throughout","Tail end has higher concentration than seed end","Seed end has higher concentration than tail end","Center is higher but axially uniform"],
      answer: 1,
      explanationZh: "根據 Scheil 偏析方程式，當 k0 < 1 時，雜質偏好留在液相矽熔湯中，隨著結晶體積增加，熔湯雜質濃度上升，使晶錠尾部摻雜最高。",
      explanationEn: "Per Scheil equation, k0 < 1 causes dopants to partition preferentially into the melt, enriching the tail end as crystallization progresses.",
      sectionZh: "定量物理定律與 3D 製程視窗",
      sectionEn: "Quantitative Governing Laws & 3D Process Windows"
    },
    {
      questionZh: "300 mm 晶圓邊緣有一個小缺口（Notch），它的用途是什麼？",
      questionEn: "A 300 mm wafer has a small notch at its edge. What is it for?",
      optionsZh: ["讓機台把每片晶圓轉到固定的方向","讓機械手臂夾住晶圓時，晶圓不會滑落","標示這片晶圓在晶圓盒裡的順序","讓清洗液可以從邊緣快速流走"],
      optionsEn: ["It lets tools turn each wafer to the same orientation","It keeps the wafer from slipping off the robot’s arm","It shows the order of the wafer inside the carrier box","It lets cleaning liquid drain away quickly at the edge"],
      answer: 0,
      explanationZh: "缺口呈 V 形，標示晶格方向。矽晶體在不同方向上的性質不同，所以機台會先找到缺口，把晶圓轉到固定方向，再開始處理。",
      explanationEn: "The V-shaped notch marks the crystal direction. Silicon behaves differently along different directions, so tools find the notch and turn the wafer to a fixed orientation before processing.",
      sectionZh: "從晶棒到晶圓",
      sectionEn: "From ingot to wafer"
    },
    {
      questionZh: "晶圓直徑由 200 mm 換成 300 mm，一片的面積變成幾倍？",
      questionEn: "When wafer diameter goes from 200 mm to 300 mm, the new area is how many times the old one?",
      optionsZh: ["2.25 倍","1.50 倍","3.00 倍","4.50 倍"],
      optionsEn: ["2.25 times","1.50 times","3.00 times","4.50 times"],
      answer: 0,
      explanationZh: "面積和直徑的平方成正比：(300 ÷ 200)² = 2.25。加工一片的成本沒有增加那麼多，所以平均每顆晶粒比較便宜。",
      explanationEn: "Area scales with the square of the diameter: (300 ÷ 200)² = 2.25. The cost of processing one wafer rises by less than that, so each die costs less on average.",
      sectionZh: "晶圓尺寸",
      sectionEn: "Wafer sizes"
    }
  ],

  ch04: [
    {
      questionZh: "根據瑞利判據公式 R = k1 · (λ / NA)，下列哪項措施能有效縮小微影最小線寬 R？",
      questionEn: "According to Rayleigh criteria R = k1 * (λ / NA), which modification reduces minimum feature size R?",
      optionsZh: ["降低曝光透鏡數值孔徑 NA","改用更短的曝光波長 λ","提高製程因子 k1","增加浸潤式液體的吸光率"],
      optionsEn: ["Decrease numerical aperture NA","Use a shorter wavelength λ","Increase process factor k1","Increase liquid absorbance"],
      answer: 1,
      explanationZh: "解析度 R 與波長 λ 成正比，波長越短（如從 193nm 縮短至 13.5nm EUV）或 NA 越大，最小解析線寬 R 越小。",
      explanationEn: "Resolution R is directly proportional to wavelength λ; shrinking λ (e.g., to 13.5nm EUV) or increasing NA yields tighter pitches.",
      sectionZh: "怎麼印得更小",
      sectionEn: "How to print smaller"
    },
    {
      questionZh: "極紫外光微影 (EUV, 13.5nm) 光學系統之所以必須在高度真空環境中運作，核心物理原因為何？",
      questionEn: "Why must Extreme Ultraviolet (EUV, 13.5nm) exposure optical systems operate in high vacuum?",
      optionsZh: ["防止無塵室氣流引起光罩微震","避免空氣強烈吸收 EUV 光子","降低多層膜反射鏡的熱膨脹","防止光阻氣相揮發物沉積在晶圓上"],
      optionsEn: ["Prevent cleanroom airflow vibrations","Prevent air from absorbing EUV light","Minimize thermal expansion of mirrors","Prevent resist outgassing on wafers"],
      answer: 1,
      explanationZh: "氧氣、水分子與氮氣等氣體都會強烈吸收 EUV 光束；在一大氣壓的空氣中，13.5nm 光子的穿透深度只有約 0.1 毫米，因此整條光路與晶圓台必須維持高度真空。",
      explanationEn: "13.5nm EUV photons are strongly absorbed by virtually all gases, including oxygen, water vapor, and nitrogen. In air at atmospheric pressure they penetrate only about 0.1 mm, necessitating a high-vacuum chamber environment.",
      sectionZh: "EUV：最先進的微影",
      sectionEn: "EUV: the most advanced lithography"
    },
    {
      questionZh: "浸潤式微影 (193i) 利用高純度水 (折射率 n=1.44) 填充透鏡與晶圓之間，能將曝光鏡頭數值孔徑 (NA) 推升至最高多少？",
      questionEn: "By filling the lens-wafer gap with purified water (n = 1.44), immersion lithography pushes the effective numerical aperture (NA) up to:",
      optionsZh: ["0.85 NA","0.93 NA","1.35 NA","1.75 NA"],
      optionsEn: ["0.85 NA","0.93 NA","1.35 NA","1.75 NA"],
      answer: 2,
      explanationZh: "空氣中極限 NA < 1.0；介質折射率 n=1.44 使光學系統突破乾式極限，量產掃描機最高達到 1.35 NA。",
      explanationEn: "Dry lithography is capped at NA < 1.0; water immersion (n = 1.44) enables commercial scanner optics to reach ~1.35 NA.",
      sectionZh: "微影曝光世代與 High-NA 條例總覽",
      sectionEn: "Lithography & High-NA EUV Clauses"
    },
    {
      questionZh: "在極紫外光 (EUV) 化學增幅光阻 (CAR) 的曝光後烘烤 (PEB) 中，擴大酸擴散長度 (Acid Diffusion Length) 會面臨何種不可兼得的物理權衡 (Trade-off)？",
      questionEn: "During post-exposure bake (PEB) in EUV chemically amplified resists, increasing the acid diffusion length imposes what fundamental physical trade-off?",
      optionsZh: ["會降低粗糙度但使圖形模糊","會使晶圓厚度縮小","會完全阻止顯影液溶解光阻","會使雷射光源波長發生偏移"],
      optionsEn: ["It lowers line roughness but blurs detail","It physically shrinks wafer substrate thickness","It permanently halts developer dissolution","It shifts the EUV laser source wavelength"],
      answer: 0,
      explanationZh: "此即半導體微影著名的 RLS 鐵律 (Resolution, Line-width roughness, Sensitivity)：拉長酸擴散可以平均掉光子散粒雜訊、降低線寬粗糙度 (LWR)，但擴散過度會模糊圖形邊緣、降低極限解析度。",
      explanationEn: "The fundamental RLS trade-off dictates that longer acid diffusion blurs fine pitch resolution while reducing the line width roughness (LWR) caused by photon shot noise.",
      sectionZh: "現場異常徵兆與跨站根因排查",
      sectionEn: "Fab Failure Signatures & Root-Cause Diagnostics"
    }
  ],

  ch05: [
    {
      questionZh: "原子層沉積 (ALD) 相較於傳統化學氣相沉積 (CVD)，其最核心的物理自限制特徵為何？",
      questionEn: "What is the fundamental self-limiting characteristic of Atomic Layer Deposition (ALD) over CVD?",
      optionsZh: ["連續性氣體混合反應","每次只吸附一層就停止","極高的沉積溫度與熱解","依賴電漿連續轟擊產生"],
      optionsEn: ["Continuous precursor gas mixing","Adsorption stops at one layer","Extremely high thermal pyrolysis","Continuous plasma bombardment"],
      answer: 1,
      explanationZh: "ALD 採用脈衝式交替通入前驅物與反應氣體，每個半反應在表面吸附一層飽和分子（飽和化學吸附，Saturated Chemisorption）即自發停止，達成埃米級厚度精確控制與 100% 階梯覆蓋率。",
      explanationEn: "ALD relies on alternating half-reaction pulses that self-terminate once a monolayer chemisorbs (saturated chemisorption), ensuring 100% conformality.",
      sectionZh: "ALD：一次只鋪一層原子",
      sectionEn: "ALD: one layer of atoms at a time"
    },
    {
      questionZh: "需要比較厚的氧化層時，通常選濕式氧化而不是乾式氧化，原因是？",
      questionEn: "For a thicker oxide layer, wet oxidation is usually chosen over dry oxidation. Why?",
      optionsZh: ["水蒸氣讓氧化層長得比較快","水蒸氣長出來的氧化層品質比較好","水蒸氣在室溫下就能長氧化層","水蒸氣長氧化層時不會消耗矽"],
      optionsEn: ["Water vapor grows the oxide faster","Water vapor gives a better-quality oxide","Water vapor grows oxide at room temperature","Water vapor grows oxide without using up silicon"],
      answer: 0,
      explanationZh: "濕式氧化用水蒸氣，生長快，適合較厚的氧化層；乾式氧化用氧氣，生長慢，但品質非常好。兩種方法都需要高溫，也都會消耗一部分矽。",
      explanationEn: "Wet oxidation uses water vapor and grows fast, which suits thicker layers. Dry oxidation uses oxygen and grows slowly but with very good quality. Both need high temperature and both consume some silicon.",
      sectionZh: "熱氧化：讓矽自己長出氧化層",
      sectionEn: "Thermal oxidation: letting silicon grow its own oxide"
    },
    {
      questionZh: "在已有銅導線的晶圓上沉積層間介電層時，電漿增強化學氣相沉積 (PECVD) 相對於低壓熱 CVD 的最大優勢為何？",
      questionEn: "When depositing inter-layer dielectrics over copper interconnects, what is the chief advantage of PECVD over thermal LPCVD?",
      optionsZh: ["薄膜密度高十倍","可在 400°C 以下沉積","不需要任何前驅物氣體","薄膜具有超導特性"],
      optionsEn: ["Ten-fold higher film density","Deposits good films below 400°C","Eliminates chemical precursors","Produces superconducting dielectric films"],
      answer: 1,
      explanationZh: "後段金屬化含有銅線與 low-k 介電材料，溫度超過 400°C 會引發銅擴散與介電層崩塌，PECVD 利用電漿活化反應氣體，能在低溫下完成優質沉積，符合後段熱預算。",
      explanationEn: "BEOL copper and porous low-k layers degrade above 400°C; PECVD supplies RF plasma energy to drive deposition at lower wafer temperatures, within the BEOL thermal budget.",
      sectionZh: "CVD：用氣體「長」出薄膜",
      sectionEn: "CVD: growing films from gases"
    },
    {
      questionZh: "在矽熱氧化 Deal-Grove 模型中，當乾氧氧化厚度小於 20-25nm 時，實驗生長速率遠高於經典理論預測，此現象主要由何種修正模型描述？",
      questionEn: "In silicon thermal oxidation Deal-Grove kinetics, thin dry oxides (<20-25nm) grow significantly faster than classical theory predicts. Which model captures this anomaly?",
      optionsZh: ["Massoud 指數增強模型","Arrhenius 熱傳導模型","Moore 定律外推方程","Stoney 翹曲模型"],
      optionsEn: ["Massoud Exponential Model","Arrhenius Heat Conduction Model","Moore Law Extrapolation","Stoney Warpage Model"],
      answer: 0,
      explanationZh: "Massoud 提出在氧化初期極薄層時，氧氣在近界面處具有額外的表面過渡增強反應速率項，以指數衰減修正項納入微分生長方程式，稱為 Massoud 早期指數增強模型 (Massoud Thin-Oxide Enhancement)。",
      explanationEn: "The Massoud exponential thin-oxide enhancement model adds empirical exponential decay rate terms to the oxidation rate equation to match observed rapid growth kinetics below 25nm.",
      sectionZh: "定量物理定律與 3D 製程視窗",
      sectionEn: "Quantitative Governing Laws & 3D Process Windows"
    }
  ],

  ch06: [
    {
      questionZh: "在反應離子蝕刻 (RIE) 中，若欲獲得高度垂直且平整的側壁輪廓（高非等向性），最主要依賴何種機制？",
      questionEn: "In Reactive Ion Etching (RIE), what primary mechanism delivers highly anisotropic vertical sidewalls?",
      optionsZh: ["純化學自由基各向同性自發腐蝕","離子垂直轟擊底部的鈍化層","大幅提高晶圓溫度至 500°C","完全阻斷反應腔體電漿放電"],
      optionsEn: ["Pure isotropic chemical radical etching","Ion bombardment of the trench floor","Heating wafer above 500°C","Extinguishing plasma discharge"],
      answer: 1,
      explanationZh: "射頻偏壓引導帶正電離子垂直加速轟擊，快速打破水平底面的鈍化層 (Passivation Layer)，而側壁因無垂直轟擊而受鈍化層保護，形成非等向性陡峭垂直溝槽。",
      explanationEn: "RF-directed energetic ions bombard and clear passivation films on trench floors while sidewalls remain chemically protected.",
      sectionZh: "定量物理定律與 3D 製程視窗",
      sectionEn: "Quantitative Governing Laws & 3D Process Windows"
    },
    {
      questionZh: "在電漿乾蝕刻中，深寬比相依蝕刻延遲 (ARDE / RIE Lag) 的主要物理成因是什麼？",
      questionEn: "What is the primary physical mechanism responsible for Aspect Ratio Dependent Etching (ARDE / RIE Lag)?",
      optionsZh: ["晶圓邊緣射頻電場畸變","槽底的反應物供應不足","光阻在高深寬比下硬化","靜電吸盤溫度分佈不均"],
      optionsEn: ["Wafer edge RF field distortion","Reactant shortage at the feature bottom","Resist thermal hardening at high AR","Electrostatic chuck thermal non-uniformity"],
      answer: 1,
      explanationZh: "當孔槽深寬比大幅升高時，分子平均自由程大於孔徑，氣體分子與側壁頻繁碰撞（克努森擴散，Knudsen Diffusion），導致槽底的中性反應自由基通量下降，蝕刻速率變慢。",
      explanationEn: "At high AR, Knudsen diffusion limits molecular transport of neutral etchants to the bottom, causing etch rates to decrease with depth.",
      sectionZh: "定量物理定律與 3D 製程視窗",
      sectionEn: "Quantitative Governing Laws & 3D Process Windows"
    },
    {
      questionZh: "波希深矽蝕刻技術 (Bosch DRIE) 是透過交替循環哪兩種製程步驟，實現 3D TSV 高深寬比垂直深槽？",
      questionEn: "The Bosch deep reactive-ion etching (DRIE) process achieves high aspect ratio vertical TSV profiles by alternating between which two steps?",
      optionsZh: ["SF6 蝕刻與 C4F8 鈍化","強酸浸泡與純水沖洗","高溫熱氧化與乾式回蝕","離子佈植與退火"],
      optionsEn: ["SF6 etch and C4F8 passivation","Concentrated acid bath and water rinse","Thermal oxidation and dry strip","Ion implant and thermal drive-in"],
      answer: 0,
      explanationZh: "Bosch 製程交替執行 SF6 電漿快速蝕刻矽，與 C4F8 沉積氟碳聚合物保護側壁（側壁鈍化，Passivation），垂直離子轟擊打穿底部繼續下蝕，維持垂直輪廓。",
      explanationEn: "Bosch DRIE alternates SF6 isotropic etching with C4F8 fluorocarbon polymer deposition (sidewall passivation); directional ions clear trench bottoms while protecting sidewalls.",
      sectionZh: "電漿蝕刻、Cryo-HAR 與 Bosch TSV 條例總覽",
      sectionEn: "Plasma Etch, Cryo-HAR & Bosch TSV Clauses"
    },
    {
      questionZh: "在雙頻容性耦合電漿 (DF-CCP) 蝕刻機台架構中，採用 60MHz 源頻率與 2MHz 偏壓頻率搭配，其核心物理設計優勢為何？",
      questionEn: "In Dual-Frequency Capacitively Coupled Plasma (DF-CCP) etchers, pairing a 60MHz source frequency with a 2MHz bias frequency offers what primary physical advantage?",
      optionsZh: ["使腔體內不再需要任何反應氣體","電漿密度與離子能量分開控制","完全消除任何電漿發光現象","使蝕刻速率變為零以防止過度蝕刻"],
      optionsEn: ["Eliminating the need for process gases","Setting plasma density and ion energy separately","Completely extinguishing plasma glow","Freezing etch rates to zero to prevent over-etching"],
      answer: 1,
      explanationZh: "高頻 (如 60MHz) 電子振盪效率極高，專責提升電漿的電子密度 (Plasma Density)；低頻 (如 2MHz) 離子能跟上 RF 週期穿越鞘層，專責控制離子轟擊能量 (Ion Energy) 與 IEDF 分佈。",
      explanationEn: "High RF frequency efficiently controls electron density and plasma ionization, whereas low RF frequency independently sets ion sheath bombardment energy.",
      sectionZh: "電漿蝕刻、Cryo-HAR 與 Bosch TSV 條例總覽",
      sectionEn: "Plasma Etch, Cryo-HAR & Bosch TSV Clauses"
    }
  ],

  ch07: [
    {
      questionZh: "離子佈植 (Ion Implantation) 完成後，晶圓必須進行高溫退火 (RTA/Annealing) 製程，其最核心的兩大物理目的為何？",
      questionEn: "Following ion implantation, why must wafers undergo thermal annealing (RTA)?",
      optionsZh: ["增加光阻厚度並消除晶圓翹曲","修復晶格並活化摻雜原子","在表面快速生成熱氧化層","將金屬導線由固態熔化為液態"],
      optionsEn: ["Increase resist thickness and remove warpage","Repair the lattice and activate dopants","Grow thick thermal oxide","Melt metal wires into liquid"],
      answer: 1,
      explanationZh: "離子轟擊會打碎單晶矽晶格形成非晶層 (Amorphization)，高溫退火提供熱能使晶格重新生長對準，並促使摻雜原子佔據矽原子格點以提供自由載子（活化，Activation）。",
      explanationEn: "Annealing recrystallizes the damaged lattice and moves dopant atoms into substitutional lattice sites, which activates them electrically.",
      sectionZh: "退火：修復與活化",
      sectionEn: "Annealing: repair and activation"
    },
    {
      questionZh: "在極淺接面 (USJ) 製程中，為何普遍採用毫秒閃光 (FLA) 或雷射退火 (LSA) 取代傳統 RTA 退火？",
      questionEn: "For Ultra-Shallow Junction (USJ) formation, why is millisecond flash (FLA) or laser annealing (LSA) preferred over rapid thermal annealing (RTA)?",
      optionsZh: ["設備購置成本較低","大幅活化雜質而幾乎不擴散","增加矽基底晶格滑移線密度","大幅提升晶圓產出率 (UPH)"],
      optionsEn: ["Lower tool capital expenditure","Activates dopants with little diffusion","Increases silicon slip line density","Dramatically boosts raw tool throughput"],
      answer: 1,
      explanationZh: "奈秒至毫秒級的超短脈衝加熱可使晶圓表層達千度活化摻雜原子，但時間極短，雜質幾乎來不及擴散，因此能保持陡峭的奈米接面。",
      explanationEn: "Sub-millisecond heating provides sufficient thermal energy for lattice substitution and activation, while the time is too short for dopants to diffuse far.",
      sectionZh: "離子佈植與毫秒／奈秒退火條例總覽",
      sectionEn: "Ion Implant & Ultra-Fast Anneal Clauses"
    },
    {
      questionZh: "離子佈植中，當入射離子束剛好與晶體內部對稱軸或低指數晶面平行時，會發生的「通道效應 (Channeling Effect)」是指？",
      questionEn: "In ion implantation, what does the \"Channeling Effect\" describe when ion beams align with major crystal axes?",
      optionsZh: ["離子完全被晶圓表面反射","離子沿原子間的空隙射入過深","離子在晶圓表面產生火花放電","離子使矽晶圓瞬間熔化"],
      optionsEn: ["Total ion reflection at surface","Deep ion travel between atom rows","Surface micro-arcing discharge","Instantaneous localized silicon melting"],
      answer: 1,
      explanationZh: "沿著晶向開放通道前進的離子碰撞截面積極小，只受到微弱的電子阻擋，射程顯著加深，摻雜深度因此超出預期；實務上透過晶圓預先傾角 7° 或預先非晶化 (PAI) 杜絕通道效應。",
      explanationEn: "Ions aligned with crystal channels experience reduced nuclear scattering and travel far beyond projected range Rp, which skews the depth profile; solved via 7° tilt or PAI.",
      sectionZh: "兩個最重要的參數",
      sectionEn: "The two most important parameters"
    },
    {
      questionZh: "離子佈植後在 700°C~900°C 快速熱退火 (RTA) 初期，硼 (Boron) 會出現超乎正常熱擴散數十倍的暫態增強擴散 (TED)，其微觀物理機制為何？",
      questionEn: "During rapid thermal annealing (RTA) at 700°C-900°C following ion implantation, Boron exhibits Transient Enhanced Diffusion (TED) driven by which microscopic defect mechanism?",
      optionsZh: ["缺陷崩解放出大量填隙原子","晶圓表面微裂紋的機械擴展","光阻劑直接碳化滲入晶格","氮氣保護氣體在晶格中形成空洞"],
      optionsEn: ["Defects releasing excess interstitials","Mechanical micro-crack propagation","Direct carbonization from photoresists","Nitrogen purge gas micro-void precipitation"],
      answer: 0,
      explanationZh: "離子撞擊會使矽原子脫離晶格形成 {311} 柱狀的矽自填隙缺陷團簇 (Self-Interstitial Clusters)；退火初期團簇解離，游離的過飽和矽填隙原子與硼配對，引發短暫且極快的間隙輔助擴散。",
      explanationEn: "Implantation damage aggregates into {311} self-interstitial defects; during thermal ramping, their dissolution floods the lattice with interstitials that super-diffuse boron.",
      sectionZh: "現場異常徵兆與跨站根因排查",
      sectionEn: "Fab Failure Signatures & Root-Cause Diagnostics"
    }
  ],

  ch08: [
    {
      questionZh: "依據 Preston 方程式 MRR = Kp · P · V，若將化學機械研磨 (CMP) 的下壓力 P 增加一倍，材料移除率理論上會？",
      questionEn: "According to Preston law MRR = Kp * P * V, if CMP downforce P is doubled, material removal rate will theoretically:",
      optionsZh: ["降低為原本的一半","維持不變","增加為原本的 2 倍","增加為原本的 4 倍"],
      optionsEn: ["Halve","Remain unchanged","Double","Quadruple"],
      answer: 2,
      explanationZh: "Preston 定律中材料移除率 MRR 與壓力 P 及相對速度 V 呈一階線性正比關係，因此下壓力加倍，移除速率亦加倍。",
      explanationEn: "MRR scales linearly with pressure P and velocity V; doubling downforce doubles the instantaneous removal rate.",
      sectionZh: "定量物理定律與 3D 製程視窗",
      sectionEn: "Quantitative Governing Laws & 3D Process Windows"
    },
    {
      questionZh: "化學機械平坦化 (CMP) 中，當氧化鈰 (Ceria) 研磨液遇見氮化矽 (Si3N4) 膜層時研磨速率遽降，此物理化學特性稱為？",
      questionEn: "In CMP, the phenomenon where a ceria-based slurry polishes SiO2 rapidly but stops on Si3N4 is known as:",
      optionsZh: ["研磨墊碟化 (Dishing)","高選擇比 (High Selectivity)","過研磨侵蝕 (Erosion)","表面流場紊流 (Turbulent Flow)"],
      optionsEn: ["Platen Dishing","High Removal Selectivity","Over-polish Oxide Erosion","Surface Turbulent Shearing"],
      answer: 1,
      explanationZh: "Ceria 磨粒對 SiO2 具備化學鍵合切削活性，但對 Si3N4 惰性，使選擇比高達 30:1 以上 (High-Selectivity Stop-on-Nitride)，作為淺溝槽隔離 (STI) 的完美終點研磨阻擋層。",
      explanationEn: "Ceria slurries selectively form chemical bonds with SiO2 but not Si3N4, yielding >30:1 selectivity (high-selectivity stop-on-nitride, HSN) for self-stopping planarization.",
      sectionZh: "CMP 平坦化與 3D 混合鍵合條例總覽",
      sectionEn: "CMP & 3D Hybrid Bonding Clauses"
    },
    {
      questionZh: "晶片上圖形太少的區域，為什麼要補上不通電的假圖形（Dummy Fill）？",
      questionEn: "Why are non-functional dummy shapes (dummy fill) added where a chip has few patterns?",
      optionsZh: ["讓圖形密度平均，研磨後才會平整","讓晶片多一些備用電路可以替換","讓晶圓變重，研磨時不容易晃動","讓探針測試晶圓時，有更多接觸的位置"],
      optionsEn: ["To even out pattern density so polishing stays flat","To provide spare circuits that can be swapped in later","To make the wafer heavier so it stays still in polishing","To give the test probes more places to make contact"],
      answer: 0,
      explanationZh: "CMP 的研磨速度和圖形密度有關。密度不均勻，就會磨得一邊高一邊低，造成微影失焦或導線厚度不一致。",
      explanationEn: "CMP speed depends on pattern density. Uneven density leaves some areas higher than others, which can cause lithography defocus or uneven wire thickness.",
      sectionZh: "假圖形：為了磨得平",
      sectionEn: "Dummy fill: patterns that exist only to polish flat"
    },
    {
      questionZh: "在銅化學機械平坦化 (CMP) 雙鑲嵌製程中，大面積寬金屬導線比細窄導線更容易產生嚴重的碟形下凹 (Dishing)，其根本力學原因為何？",
      questionEn: "In copper CMP dual-damascene processing, wide metal lines suffer drastically worse dishing than narrow lines due to which mechanical phenomenon?",
      optionsZh: ["寬金屬線的晶體熔點比窄線低","研磨墊受壓變形而陷入寬銅溝槽","銅原子在寬金屬線內擴散速度較慢","寬金屬線的化學蝕刻速度自動降為零"],
      optionsEn: ["Wide metal traces have lower melting temperatures","The pad bends down into wide copper trenches","Copper atoms diffuse slower in wide features","Chemical slurry reaction rates drop to zero in wide features"],
      answer: 1,
      explanationZh: "研磨墊 (Polishing Pad) 具備彈性模數，受壓時會產生微觀彈性形變，當跨過大線寬 (>10um) 金屬溝槽時，剛性不足以跨橋支撐，因而凹陷深入溝槽內部，持續切削軟質銅金屬。",
      explanationEn: "The polishing pad bends elastically into the recessed topography of wide metal features, causing localized overpolishing and concave dishing.",
      sectionZh: "磨平的麻煩：碟化與侵蝕",
      sectionEn: "The trouble with polishing: dishing and erosion"
    }
  ],

  ch09: [
    {
      questionZh: "在半導體經典 RCA 清洗流程中，SC-1 溶液 (NH4OH + H2O2 + H2O) 主要用於去除晶圓表面的何種污染物？",
      questionEn: "In standard RCA clean, what is the primary target of SC-1 (NH4OH + H2O2 + H2O) solution?",
      optionsZh: ["重金屬離子 (Fe, Cu)","表面微粒與有機殘留","天然氧化層 (Native Oxide)","厚銅金屬層"],
      optionsEn: ["Heavy metallic ions","Particles & organics","Native silicon oxide","Thick copper layers"],
      answer: 1,
      explanationZh: "SC-1 藉由雙氧水微氧化矽表面、氨水微溶蝕氧化層產生下切作用，搭配負 Zeta 電位斥力脫附表面的次微米微粒與有機殘留 (Particles & Organics)。",
      explanationEn: "SC-1 uses controlled oxidation and slight etching with like-charge zeta repulsion to remove sub-micron particles and organic residue.",
      sectionZh: "濕／乾式清洗與超臨界 CO₂ 乾燥條例總覽",
      sectionEn: "Wet/Dry Clean & Supercritical CO₂ Clauses"
    },
    {
      questionZh: "清洗小於 10nm 高深寬比微細圖案時，為避免水相乾燥時表面張力拉扯造成「圖案倒塌」，業界標準對策為何？",
      questionEn: "When cleaning <10nm high-aspect-ratio features, what process is used to eliminate capillary forces that cause pattern collapse?",
      optionsZh: ["提高離心甩乾轉速至 5000 RPM","超臨界二氧化碳乾燥","強酸高溫烘烤","純氫氣電漿灰化"],
      optionsEn: ["Increase spin drying speed to 5000 RPM","Supercritical CO2 drying","Concentrated hot acid baking","Pure hydrogen plasma ashing"],
      answer: 1,
      explanationZh: "二氧化碳在超臨界流體狀態 (Supercritical CO2, SCCO2) 下液氣介面消失，表面張力 γ = 0，拉普拉斯毛細壓力為零，徹底杜絕微結構受液滴收縮拉倒的缺陷。",
      explanationEn: "Supercritical CO2 (SCCO2) eliminates the liquid-gas phase boundary, reducing surface tension to zero and completely preventing capillary collapse.",
      sectionZh: "濕／乾式清洗與超臨界 CO₂ 乾燥條例總覽",
      sectionEn: "Wet/Dry Clean & Supercritical CO₂ Clauses"
    },
    {
      questionZh: "接觸過銅的晶圓盒，為什麼不能放上前段製程的機台？",
      questionEn: "Why must a wafer carrier that has touched copper never be loaded on a front-end tool?",
      optionsZh: ["銅在矽中擴散很快，會讓電晶體漏電","銅會吸附光阻，讓曝光機的鏡頭慢慢變霧","銅會讓晶圓盒過重，超過天車的負荷","銅碰到超純水會起泡，讓清洗槽溢出"],
      optionsEn: ["Copper spreads fast in silicon and makes transistors leak","Copper attracts photoresist and fogs the scanner’s lenses","Copper makes the carrier too heavy for overhead transport","Copper foams in ultrapure water and floods the clean bath"],
      answer: 0,
      explanationZh: "微量的銅跑進電晶體所在的區域，就可能造成漏電甚至失效，還會污染之後經過同一台機台的晶圓。所以銅製程的機台和晶圓盒要和前段嚴格分開。",
      explanationEn: "Even a trace of copper in the transistor region can cause leakage or failure, and it contaminates every later wafer on that tool. Copper tools and carriers are therefore kept strictly apart from the front end.",
      sectionZh: "交叉污染：有些東西不能混用",
      sectionEn: "Cross-contamination: some things must never mix"
    },
    {
      questionZh: "在兆聲波 (Megasonic Cleaning, ~1 MHz) 晶圓濕式清洗中，之所以能有效清除 20nm 以下微小顆粒而不震斷脆弱的超細微 FinFET 閘極，關鍵在於何種聲學控制？",
      questionEn: "In megasonic cleaning (~1 MHz), what acoustic control mechanism enables removal of sub-20nm particles without fracturing delicate FinFET/GAA gate structures?",
      optionsZh: ["完全關閉清洗液水流","控制聲功率以維持穩態空化","將清洗液溫度加熱至 300°C","直接採用純王水進行超音波震盪"],
      optionsEn: ["Completely halting cleaning liquid flow","Tuning acoustic power to keep cavitation stable","Heating the chemical bath to 300°C","Utilizing boiling aqua regia under ultrasonic transducer vibration"],
      answer: 1,
      explanationZh: "嚴格控制聲功率可以誘發穩態微流聲空化 (Stable Acoustic Cavitation)：高頻兆聲波藉由微泡表面振動形成的微流 (Microstreaming) 剪切力剝離奈米微粒；若聲功率過高引發氣泡暴烈崩陷（暫態空化，Transient Cavitation），產生的微射流會直接衝斷微觀結構。",
      explanationEn: "Stable cavitation produces acoustic microstreaming shear stress to dislodge nanoparticles, whereas uncontrolled transient bubble collapse yields destructive shockwaves that damage fragile fins.",
      sectionZh: "定量物理定律與 3D 製程視窗",
      sectionEn: "Quantitative Governing Laws & 3D Process Windows"
    }
  ],

  ch10: [
    {
      questionZh: "在先進製程後段銅金屬化中，之所以採用雙鑲嵌 (Dual Damascene) 搭配 CMP 而非傳統 RIE 乾蝕刻的原因是？",
      questionEn: "Why does copper metallization adopt Dual Damascene CMP instead of conventional RIE etching?",
      optionsZh: ["銅金屬原物料過於廉價","銅鹵化物難以揮發排出","電漿反應會使銅金屬昇華爆炸","銅金屬完全無法被酸性化學液拋光"],
      optionsEn: ["Copper is too inexpensive","Copper halides barely evaporate","Plasma causes copper to explode","Copper cannot be polished by slurry"],
      answer: 1,
      explanationZh: "銅的鹵化物（例如氯化物 CuClx）沸點很高（CuCl 約 1,490°C），揮發性極低，在常溫電漿下無法氣化抽出，因此必須改用「先刻介電層溝槽、再電鍍填銅、最後以 CMP 磨平」之鑲嵌工法。",
      explanationEn: "Copper halides possess low volatility under normal plasma temps, requiring damascene electroplating and CMP.",
      sectionZh: "從鋁到銅",
      sectionEn: "From aluminum to copper"
    },
    {
      questionZh: "在雙鑲嵌 (Dual-Damascene) 銅導線製程中，為何必須在低介電絕緣層與銅之間沉積 Ta/TaN 阻障層？",
      questionEn: "In copper dual-damascene interconnects, why must a Ta/TaN barrier layer be deposited between low-k dielectric and copper?",
      optionsZh: ["增加導線導電率","阻止銅原子擴散進介電層","提升電鍍銅沉積速率","作為化學研磨拋光指示層"],
      optionsEn: ["Increase overall wire conductivity","Block copper diffusion into dielectric","Boost electroplating deposition rate","Serve as CMP optical end-point indicator"],
      answer: 1,
      explanationZh: "銅在二氧化矽與 low-k 介電材料中擴散係數極高，無阻障層時，銅離子在熱應力與電場下會迅速穿透介電層，引發漏電擊穿、短路與可靠度失效。",
      explanationEn: "Copper diffuses rapidly through SiO2 and low-k materials under bias-temperature stress, requiring refractory Ta/TaN liners to block copper ion migration and leakage.",
      sectionZh: "大馬士革製程",
      sectionEn: "The damascene process"
    },
    {
      questionZh: "在 2nm 以下的金屬互連中，為解決超細銅線電遷移 (EM) 與介面電子散射阻抗暴增，業界積極評估取代銅的候選金屬為？",
      questionEn: "In sub-2nm interconnects, which candidate metals are actively researched to replace copper due to shorter electron mean free paths and zero barrier need?",
      optionsZh: ["金 (Au) 與銀 (Ag)","釕 (Ru) 與鉬 (Mo)","鋁 (Al) 與鐵 (Fe)","鉛 (Pb) 與錫 (Sn)"],
      optionsEn: ["Gold (Au) and Silver (Ag)","Ruthenium and Molybdenum","Aluminum (Al) and Iron (Fe)","Lead (Pb) and Tin (Sn)"],
      answer: 1,
      explanationZh: "候選金屬有釕 (Ru)、鈷 (Co) 與鉬 (Mo)。其中釕與鉬的電子平均自由程短，且不需要高電阻的 TaN 阻障層，在小於 12nm 金屬線寬時電阻率與可靠度反超傳統銅導線。",
      explanationEn: "Ruthenium (Ru), cobalt (Co), and molybdenum (Mo) have shorter electron mean free paths and do not require high-resistivity liners, outperforming Cu at <12nm dimensions.",
      sectionZh: "後段金屬互連與無阻障金屬條例總覽",
      sectionEn: "BEOL Interconnect & Barrierless Metal Clauses"
    },
    {
      questionZh: "在先進金屬層間介電質 (IMD) 整合中，多孔性低介電常數 (Porous Low-k / SiCOH) 薄膜在遭遇熱循環時最容易發生的破壞模式為何？",
      questionEn: "In advanced interconnect integration, porous low-k (SiCOH) dielectric stacks subjected to thermal cycling are most susceptible to which mechanical failure mode?",
      optionsZh: ["薄膜自發結晶化變為純金屬導體","介面結合力不足造成剝離或龜裂","薄膜密度瞬間增加 10 倍","銅原子完全停止導電"],
      optionsEn: ["Spontaneous crystallization into metallic conductors","Delamination and cracking from weak adhesion","Instant 10-fold density compaction","Permanent loss of copper electrical conductivity"],
      answer: 1,
      explanationZh: "Low-k 為了降低介電常數引入微孔隙，導致機械楊氏模數與介面結合能 Gc 急遽劣化 (Gc < 3 J/m²)，在封裝與回焊的熱膨脹失配剪切應力下極易分層剝離 (Delamination) 或龜裂。",
      explanationEn: "Porosity introduced into low-k films significantly lowers fracture toughness (Gc < 3 J/m²) and adhesion, promoting delamination and cohesive channeling fracture under CTE thermal mismatch stresses.",
      sectionZh: "低介電常數材料",
      sectionEn: "Low-k dielectrics"
    }
  ],

  ch11: [
    {
      questionZh: "在 CMOS 跨層流程整合中，製程溫度安排通常嚴格遵循下列何種原則？",
      questionEn: "What thermal rule governs modern CMOS process integration sequence from FEOL to BEOL?",
      optionsZh: ["由前段 FEOL 往後段 BEOL 溫度逐漸升高","由前段 FEOL 往後段 BEOL 溫度逐漸降低","全站點固定維持在 800°C 以上","完全不需受熱預算限制"],
      optionsEn: ["Temperature rises sequentially","Temperature falls sequentially","Constant 800°C throughout","Unrestricted thermal budget"],
      answer: 1,
      explanationZh: "前段氧化退火需 1000°C 以上；中段矽化物 (>500°C 凝聚) 與後段銅導線/低介電材料 (ULK) 最高只能承受 ~400°C，否則金屬會擴散，介電層的孔洞結構也會塌陷。",
      explanationEn: "BEOL copper and ultra-low-k dielectrics degrade above 400°C, imposing a strictly descending thermal budget, from >1000°C down to <400°C.",
      sectionZh: "定量物理定律與 3D 製程視窗",
      sectionEn: "Quantitative Governing Laws & 3D Process Windows"
    },
    {
      questionZh: "先進製程常先做多晶矽假閘極，之後才換成金屬閘極，主要原因是？",
      questionEn: "Advanced processes often build a dummy polysilicon gate first and swap in the metal gate later. What is the main reason?",
      optionsZh: ["金屬閘極承受不了源極、汲極退火的高溫","多晶矽的電阻比金屬低，適合先做電性測試","金屬薄膜太硬，沒辦法用蝕刻做出閘極形狀","高介電絕緣層只能直接長在多晶矽的表面上方"],
      optionsEn: ["The metal gate cannot take the heat of the source/drain anneal","Polysilicon has lower resistance than metal for early testing","Metal films are too hard to be etched into the shape of a gate","High-k dielectric can only be grown directly on top of polysilicon"],
      answer: 0,
      explanationZh: "先用多晶矽假閘極佔住位置，等高溫步驟結束後再挖掉，換成真正的金屬閘極，金屬就不必經過退火的高溫。",
      explanationEn: "The dummy polysilicon gate holds the place. After the high-temperature steps it is removed and replaced with the real metal gate, so the metal never sees the anneal.",
      sectionZh: "第一段：FEOL，做出電晶體",
      sectionEn: "Stage 1: FEOL, building the transistors"
    },
    {
      questionZh: "自對準接觸孔 (Self-Aligned Contact, SAC) 是利用閘極上方與側壁的何種材質硬遮罩對氧化層的極高蝕刻選擇比？",
      questionEn: "Self-Aligned Contact (SAC) etching relies on high etch selectivity between SiO2 ILD and what protective cap material over the gate?",
      optionsZh: ["單晶矽 (Si)","氮化矽 (SiN)","純銅金屬 (Cu)","聚苯乙烯 (PS)"],
      optionsEn: ["Monocrystalline Silicon","Silicon Nitride","Metallic Copper","Polystyrene Polymer"],
      answer: 1,
      explanationZh: "閘極上方覆蓋氮化矽 (Si3N4 / SiN) 冠頂 (Nitride Cap)，接觸孔蝕刻時即便光學對齊略微偏移，氟碳電漿只蝕刻 SiO2 而停在 SiN 上，防止接觸孔與閘極短路。",
      explanationEn: "Si3N4 dielectric hard caps protect gate tops; contact oxide etching stops selectively on SiN, preventing shorts even with overlay error.",
      sectionZh: "本章重點",
      sectionEn: "Key takeaways"
    },
    {
      questionZh: "兩個產品的光罩層數不同，要比較哪一個生產得比較有效率，業界常看什麼？",
      questionEn: "Two products have different numbers of mask layers. What does the industry often use to compare how efficiently they are produced?",
      optionsZh: ["生產週期除以光罩層數","光罩層數除以晶圓片數","生產週期乘以光罩層數","光罩總價除以每月晶圓片數"],
      optionsEn: ["Cycle time divided by the number of mask layers","Number of mask layers divided by the wafer count","Cycle time multiplied by the number of mask layers","Total mask price divided by the number of wafers"],
      answer: 0,
      explanationZh: "層數越多，步驟越多，總天數自然越長。除以光罩層數，得到「平均每層花幾天」，才能公平比較；數字越小，效率越好。",
      explanationEn: "More layers mean more steps and more days. Dividing by the number of layers gives days per mask layer, which makes the comparison fair. A smaller number is better.",
      sectionZh: "光罩層數",
      sectionEn: "Mask count"
    }
  ],

  ch12: [
    {
      questionZh: "先進 GAA (Gate-All-Around) 奈米片電晶體相較於傳統 FinFET，其最主要的靜電控制優勢為何？",
      questionEn: "What is the primary electrostatic advantage of GAA nanosheets over conventional FinFETs?",
      optionsZh: ["閘極從四面包住通道","完全不使用金屬閘極材料","通道長度放寬至微米級","取消源極與汲極摻雜"],
      optionsEn: ["Surrounds the channel on all sides","Eliminates all metal gate materials","Relaxes channel length to microns","Eliminates source/drain dopants"],
      answer: 0,
      explanationZh: "FinFET 僅能從三面控制鰭片通道，而 GAA 閘極全方位 360 度包覆奈米片，極大化閘極電容與靜電控制力，大幅抑制短通道效應與次臨界漏電。",
      explanationEn: "GAA surrounds the channel on all 4 sides, achieving superior electrostatic gate control that suppresses short-channel effects and sub-3nm channel leakage.",
      sectionZh: "GAA：閘極完全包住通道",
      sectionEn: "GAA: the gate wraps all the way around"
    },
    {
      questionZh: "在 2nm 及次世代電晶體中，晶圓背面供電網路 (BSPDN, 如 PowerVia) 的最核心系統工程價值是什麼？",
      questionEn: "In sub-2nm nodes, what is the primary architectural benefit of Backside Power Delivery Networks (BSPDN / PowerVia)?",
      optionsZh: ["降低晶圓封裝厚度","減少壓降與正面擁擠","增加電晶體閘極寬度","完全消除次臨界漏電流"],
      optionsEn: ["Decrease overall wafer packaging profile","Cut IR drop and free up frontside routing","Increase physical gate channel width","Completely eliminate subthreshold leakage"],
      answer: 1,
      explanationZh: "傳統正面同時走電源與信號會造成金屬層擁擠與巨大 IR Drop 壓降；BSPDN 把高功耗的電源網路移到背面，透過埋入導線直接供電，信號繞線自由度提高 20% 以上。",
      explanationEn: "Separating power delivery to the backside removes resistive voltage drops (IR drop) and frees dense metal tracks for logic routing.",
      sectionZh: "背面供電：把電源線搬到背面",
      sectionEn: "Backside power delivery: moving the power lines to the back"
    },
    {
      questionZh: "在全環繞閘極 (GAA / Nanosheet) 電晶體中，垂直堆疊多層奈米片的最主要工程目的為何？",
      questionEn: "In Gate-All-Around (GAA) nanosheet transistors, what is the primary benefit of vertically stacking multiple nanosheet ribbons?",
      optionsZh: ["減少晶圓加工道數","增加有效通道寬度","增加閘極介電層厚度","完全消除熱膨脹"],
      optionsEn: ["Reduce processing step count","Increase effective channel width","Thicken gate oxide dielectric","Completely eliminate thermal expansion"],
      answer: 1,
      explanationZh: "垂直堆疊 3~4 層奈米片使總通道周長與有效寬度 Weff 翻倍，打破平面與 FinFET 幾何面積限制，在相同的晶片覆蓋面積 (Footprint) 內輸出更強的驅動電流。",
      explanationEn: "Stacking 3-4 sheets multiplies effective channel width Weff within the standard cell footprint, delivering higher drive current per unit area.",
      sectionZh: "GAA：閘極完全包住通道",
      sectionEn: "GAA: the gate wraps all the way around"
    },
    {
      questionZh: "在 3nm/2nm 環繞式閘極 (GAA / Nanosheet) 電晶體製程中，於最底層奈米片下方導入「底部介電質隔離 (Bottom Dielectric Isolation, BDI)」的主要電性目的為何？",
      questionEn: "In advanced 3nm/2nm Gate-All-Around (GAA Nanosheet) architectures, introducing Bottom Dielectric Isolation (BDI) serves what critical electrical purpose?",
      optionsZh: ["增加晶圓機械重量","阻斷通道下方的寄生漏電","將電晶體運作電壓提升至 50V","取代所有的前端金屬導線"],
      optionsEn: ["Increasing wafer mechanical mass","Blocking leakage beneath the channel","Boosting transistor operating voltage to 50V","Replacing all front-end copper interconnect traces"],
      answer: 1,
      explanationZh: "在全環繞閘極中，源極/汲極磊晶會深入基底；底部介電隔離 (BDI, 如 SiN/SiC) 嵌在通道下方，切斷傳統 FinFET 下方未受閘極控制區域的寄生穿透漏電路徑 (Sub-fin Leakage)。",
      explanationEn: "BDI physically terminates the bottom of the source/drain junctions, eliminating parasitic sub-channel (sub-fin) punch-through leakage currents into the bulk silicon substrate.",
      sectionZh: "現場異常徵兆與跨站根因排查",
      sectionEn: "Fab Failure Signatures & Root-Cause Diagnostics"
    }
  ],

  ch13: [
    {
      questionZh: "3D NAND 快閃記憶體相較於傳統 2D 平面 NAND，能夠突破微縮極限達到數百層垂直堆疊的核心架構轉向為何？",
      questionEn: "What key architectural transition enabled 3D NAND to scale vertically beyond planar limits?",
      optionsZh: ["改用電荷陷阱與垂直通道","取消位元線與字元線","全面採用機械微機電開關","改用玻璃基板"],
      optionsEn: ["Vertical charge-trap channels","Eliminating bitlines entirely","Using MEMS switches","Glass substrates"],
      answer: 0,
      explanationZh: "多數 3D NAND 產品改用氮化矽電荷陷阱 (Charge Trap, CTF) 絕緣膜，減輕導電浮閘相鄰單元之間的電容耦合；也有廠商採用浮閘。兩種做法都要挖出高深寬比的垂直通道孔，才能把記憶單元一層層往上堆。",
      explanationEn: "Most 3D NAND products moved to insulating charge-trap silicon nitride (CTF) layers, which reduce coupling between neighboring cells; some makers kept the floating gate. Both approaches need high-aspect-ratio vertical channel holes to stack cells upward.",
      sectionZh: "3D NAND：往上蓋大樓",
      sectionEn: "3D NAND: building upward"
    },
    {
      questionZh: "在 3D NAND 快閃記憶體製造中，垂直通道孔貫穿超過 200 層字元線 (Wordline) 堆疊的核心極限技術為何？",
      questionEn: "In 3D NAND fabrication, what is the critical enabling technology for etching vertical channel holes through 200+ stacked layers?",
      optionsZh: ["濕式化學回蝕","極低溫電漿蝕刻","機械雷射鑽孔","超音波震盪銑削"],
      optionsEn: ["Wet chemical isotropic etch","Cryogenic plasma etching","Mechanical laser micro-drilling","Ultrasonic rotational milling"],
      answer: 1,
      explanationZh: "3D NAND 垂直孔深寬比超過 80:1，常溫下側壁會過度腐蝕；採用極低溫 (-60°C 至 -80°C) 高深寬比電漿蝕刻 (Cryogenic High Aspect Ratio Etch, Cryo-HAR) 可凍結側壁反應，維持垂直直筒輪廓。",
      explanationEn: "Cryogenic high-aspect-ratio (Cryo-HAR) plasma etching (-60°C to -80°C) freezes lateral sidewall reactions, enabling perfectly vertical profiles at aspect ratios exceeding 80:1.",
      sectionZh: "3D NAND：往上蓋大樓",
      sectionEn: "3D NAND: building upward"
    },
    {
      questionZh: "在 HBM (High Bandwidth Memory) 3D 堆疊記憶體中，垂直穿透矽晶圓提供數千條高速並列傳輸通道的核心結構為？",
      questionEn: "In High Bandwidth Memory (HBM) 3D die stacks, what microscopic vertical through-silicon structures provide thousands of high-speed interconnects?",
      optionsZh: ["打線金屬線 (Gold Wire)","矽穿孔 (TSV)","表面外延導線","機械同軸電纜"],
      optionsEn: ["Bonding Wires","Through-Silicon Vias","Surface Epitaxial Rails","Coaxial Micro-Cables"],
      answer: 1,
      explanationZh: "TSV (Through-Silicon Via) 是貫穿矽晶粒內部的微型垂直導電柱，配合微凸塊或混合鍵合，提供超過 1024-bit 甚至 2048-bit 超寬並列頻寬。",
      explanationEn: "Through-silicon vias (TSVs) are copper-filled vertical vias etched through thinned silicon dies, enabling high-density parallel buses (>1024-bit) with minimal latency.",
      sectionZh: "HBM：把 DRAM 疊起來",
      sectionEn: "HBM: stacking DRAM"
    },
    {
      questionZh: "eFuse（電子熔絲）和 Antifuse（反熔絲）寫入之後，電阻各會怎麼變化？",
      questionEn: "How does resistance change after programming an eFuse and an antifuse?",
      optionsZh: ["eFuse 變大，Antifuse 變小","eFuse 變小，Antifuse 變大","兩種都變大，只是幅度不同","兩種都變小，只是幅度不同"],
      optionsEn: ["eFuse goes up, antifuse goes down","eFuse goes down, antifuse goes up","Both go up, by different amounts","Both go down, by different amounts"],
      answer: 0,
      explanationZh: "eFuse 用電流推走細線裡的原子（電遷移），電阻變大；Antifuse 用高電壓打穿極薄的閘極氧化層，原本幾乎不導電的單元變成導通，電阻變小。",
      explanationEn: "An eFuse uses current to push atoms out of a thin link (electromigration), so its resistance rises. An antifuse uses high voltage to break down a very thin gate oxide, so a nearly insulating cell becomes conductive.",
      sectionZh: "嵌入式非揮發記憶體：讓邏輯晶片記住設定",
      sectionEn: "Embedded NVM: How Logic Chips Remember Settings"
    }
  ],

  ch14: [
    {
      questionZh: "在 90nm 節點後，傳統 Dennard 微縮定律宣告崩潰，其最根本的物理限制為何？",
      questionEn: "Why did classical Dennard scaling break down below the 90nm node?",
      optionsZh: ["光罩無法製造","漏電流大幅增加","晶圓尺寸過小","銅導線電阻降為零"],
      optionsEn: ["Reticles impossible to build","Leakage current surged","Wafers too small","Zero copper resistance"],
      answer: 1,
      explanationZh: "當閘極氧化層薄至原子尺度引發量子穿隧，且工作電壓無法等比例縮減（受次臨界擺幅限制），閘極穿隧漏電與次臨界漏電大幅增加，靜態功耗密度攀升，造成「漏電牆」(Leakage Wall) 與「功耗牆」。",
      explanationEn: "Gate oxide tunneling, subthreshold leakage, and the inability to scale threshold voltage made power density run away and created the thermal power dissipation wall.",
      sectionZh: "定量物理定律與 3D 製程視窗",
      sectionEn: "Quantitative Governing Laws & 3D Process Windows"
    },
    {
      questionZh: "在先進節點微縮放緩後，業界從傳統尺寸微縮延伸發展出的 STCO 全名與意涵是什麼？",
      questionEn: "As classical geometric scaling slows, what does STCO stand for in modern semiconductor roadmap planning?",
      optionsZh: ["Silicon Thermal Control Operation (矽熱控制運算)","System-Technology Co-Optimization (系統技術協同最佳化)","Single Transistor Current Output (單電晶體電流輸出)","Standard Testing Compliance Organization (標準測試認證組織)"],
      optionsEn: ["Silicon Thermal Control Operation","System-Technology Co-Optimization","Single Transistor Current Output","Standard Testing Compliance Organization"],
      answer: 1,
      explanationZh: "STCO 是在小晶片 (Chiplet) 與 3D 封裝架構下，從工作負載系統架構層面反向定義製程技術組合，達成效能、功耗與成本最佳化。",
      explanationEn: "STCO co-optimizes the entire system partition (chiplets, 3D stacking, cooling) with underlying process technologies to bypass planar scaling walls.",
      sectionZh: "真實微縮標尺與 DTCO／STCO 條例總覽",
      sectionEn: "True Scaling Metrics & DTCO/STCO Clauses"
    },
    {
      questionZh: "製程每前進一代，習慣把長和寬都縮小到約 0.7 倍，面積大約變成多少？",
      questionEn: "Each process generation traditionally shrinks both length and width to about 0.7 times. What happens to the area?",
      optionsZh: ["原本的五成","原本的七成","原本的三成","原本的一成"],
      optionsEn: ["About 50% of the original","About 70% of the original","About 30% of the original","About 10% of the original"],
      answer: 0,
      explanationZh: "0.7 × 0.7 = 0.49，大約是一半，所以同樣面積可以放進約兩倍的電晶體。",
      explanationEn: "0.7 × 0.7 = 0.49, about one half, so roughly twice as many transistors fit in the same area.",
      sectionZh: "名稱的由來",
      sectionEn: "Where the names came from"
    },
    {
      questionZh: "在 2nm 及更先進邏輯節點引入的「晶背供電網路 (Backside Power Delivery Network, BSPDN / PowerVia)」，其核心結構特徵與系統優勢為何？",
      questionEn: "Backside Power Delivery Network (BSPDN / PowerVia) introduced at the 2nm logic node features which structural architecture and system benefit?",
      optionsZh: ["將所有電晶體全部移到晶圓背面製造","將供電網移到背面以降低電源壓降","取消所有晶圓背面研磨薄化程序","使晶片不再需要任何電源接地線"],
      optionsEn: ["Fabricating all active transistors on the wafer backside","Moving power rails to the backside to cut IR drop","Eliminating wafer backside thinning processes","Operating chips without ground reference rails"],
      answer: 1,
      explanationZh: "傳統正面供電需穿越 15~20 層金屬層，電壓降 (IR Drop) 嚴重且搶佔訊號繞線面積；BSPDN 把粗重的厚金屬供電網移到薄化後的晶圓背面，透過微奈米矽穿孔 (Nano-TSV) 直接供電，供電路徑變短，IR Drop 明顯降低，正面也空出訊號佈線空間。",
      explanationEn: "BSPDN routes power rails on the backside of thinned wafers directly to transistors via sub-micron TSVs (Nano-TSVs), reducing resistive IR drop and freeing top metallization layers.",
      sectionZh: "現場異常徵兆與跨站根因排查",
      sectionEn: "Fab Failure Signatures & Root-Cause Diagnostics"
    }
  ],

  ch15: [
    {
      questionZh: "光學關鍵尺寸量測 (OCD / Scatterometry) 相較於傳統 CD-SEM，在 3nm 世代最顯著的量測優勢為何？",
      questionEn: "What key advantage does Optical Critical Dimension (OCD) offer over CD-SEM at 3nm?",
      optionsZh: ["空間解析度達到原子級","能無損量出 3D 結構輪廓","完全不需要光學理論模型反演","能夠直接拍攝缺陷照片"],
      optionsEn: ["Atomic spatial resolution","Non-destructive 3D profiling","Requires no rigorous optical models","Direct defect photography"],
      answer: 1,
      explanationZh: "CD-SEM 僅能拍攝俯視二維尺寸且電子束易收縮光阻；OCD 透過寬光譜偏振散射與嚴格電磁波理論 (RCWA) 擬合，可無損、高速且精確地量出完整 3D 剖面（側壁傾角、底層線寬、高深寬比）。",
      explanationEn: "OCD non-destructively extracts 3D sidewall angles (SWA), depth, and bottom CD at high speed via rigorous coupled-wave analysis (RCWA).",
      sectionZh: "在線量測與 3D 封裝無損檢測條例總覽",
      sectionEn: "In-Line Metrology & 3D NDT Inspection Clauses"
    },
    {
      questionZh: "光學薄膜測厚儀 (Ellipsometer, 橢偏儀) 是透過分析入射光束在晶圓表面反射後的何種狀態變化來推算厚度？",
      questionEn: "Spectroscopic Ellipsometry determines thin-film thickness and refractive index by measuring what property change in reflected light?",
      optionsZh: ["光的波長頻移 (Doppler Shift)","偏振光的振幅比與相位差","光通量強度的單純衰減","反射光的同位素放射性"],
      optionsEn: ["Doppler wavelength frequency shift","Polarization amplitude ratio and phase shift","Simple linear attenuation of light intensity","Isotopic radioactivity of reflected photons"],
      answer: 1,
      explanationZh: "橢偏儀量測線偏振光經薄膜反射後變為橢圓偏振光的振幅比 Ψ 與相位延遲 Δ，透過菲涅耳方程擬合奈米甚至次奈米級薄膜厚度。",
      explanationEn: "Ellipsometry measures the change in polarization state (amplitude ratio Psi and phase difference Delta) upon reflection, fitting Fresnel equations to extract thickness and index.",
      sectionZh: "在線量測與 3D 封裝無損檢測條例總覽",
      sectionEn: "In-Line Metrology & 3D NDT Inspection Clauses"
    },
    {
      questionZh: "在先進封裝無損檢測中，能穿透矽基底與樹脂檢測 TSV 微空洞與介面脫層 (Delamination) 的聲學檢測技術為？",
      questionEn: "In non-destructive advanced packaging inspection, which acoustic technique penetrates silicon and mold to detect internal voids and delamination?",
      optionsZh: ["超音波掃描","光學干涉儀","雷達衛星成像","熱像儀"],
      optionsEn: ["Ultrasonic Microscopy","Optical Profilometer","Radar Interferometry","Infrared Thermography"],
      answer: 0,
      explanationZh: "超音波掃描顯微鏡 (Scanning Acoustic Microscopy, C-SAM) 利用高頻超音波 (20~300 MHz) 在不同材料聲阻抗 (Acoustic Impedance) 介面產生反射波，對空氣隙、空洞與脫層極度敏感。",
      explanationEn: "Scanning acoustic microscopy (C-SAM) uses high-frequency ultrasonic waves reflected at acoustic impedance mismatches, achieving high sensitivity to air gaps and voids.",
      sectionZh: "在線量測與 3D 封裝無損檢測條例總覽",
      sectionEn: "In-Line Metrology & 3D NDT Inspection Clauses"
    },
    {
      questionZh: "在以關鍵尺寸掃描電子顯微鏡 (CD-SEM) 量測先進光阻圖形時，電子束長時間照射通常會引發何種量測偽影 (Metrology Artifact)？",
      questionEn: "During critical dimension CD-SEM metrology of advanced photoresist patterns, prolonged electron-beam exposure commonly induces which measurement artifact?",
      optionsZh: ["光阻完全蒸發且晶圓融化","光阻收縮使量到的尺寸變小","電子束使光阻永久膨脹變粗 5 倍","光阻顏色由透明變為純金色"],
      optionsEn: ["Total resist vaporization and substrate meltdown","Resist shrinkage making the CD read too small","Electron exposure expanding resist CD by 500%","Resist color transforming into shiny gold"],
      answer: 1,
      explanationZh: "高能電子束照射光阻會打斷碳氫主鏈或引發局部脫保護揮發，造成光阻材料體積收縮 (Resist Shrinkage / Slimming)，測得的尺寸會隨照射時間變小，因此量測時需校正單點電子束停留時間 (Dwell Time)。",
      explanationEn: "E-beam irradiation breaks polymer backbones and desorbs volatile species, causing physical volume contraction (slimming) of the resist line, so the measured CD decreases with scan dwell time.",
      sectionZh: "量測常見的陷阱",
      sectionEn: "Common metrology pitfalls"
    }
  ],

  ch16: [
    {
      questionZh: "雙束聚焦離子束 (Dual-Beam FIB-SEM) 在晶圓廠良率失效分析 (FA) 中的最核心任務為何？",
      questionEn: "What is the primary role of Dual-Beam FIB-SEM in fab Failure Analysis?",
      optionsZh: ["進行全晶圓高速光學掃描","定點切出 TEM 薄試片","執行離子佈植摻雜","測量晶圓表面反射率"],
      optionsEn: ["Full-wafer optical scanning","Precise TEM sample prep","Production ion doping","Reflectance metrology"],
      answer: 1,
      explanationZh: "FIB 利用鎵 (Ga+) 或氙 (Xe+) 離子束精確切削目標奈米缺陷點，製備出厚度小於 50nm 的超薄試片，供穿透式電顯 (TEM) 觀察原子級結構。",
      explanationEn: "FIB precisely cross-sections and mills target nanoscale failure sites into thin lamellae (<50nm) for atomic-scale TEM/STEM imaging.",
      sectionZh: "故障分析：找到「兇手」",
      sectionEn: "Failure analysis: finding the culprit"
    },
    {
      questionZh: "在大型晶片 (Die Area > 400 mm²) 良率預測中，產線實務上為何偏好採用負二項良率模型 (Negative Binomial Model)，而不用 Poisson 模型？",
      questionEn: "For large die areas (>400 mm²), why do fab yield engineers prefer the Negative Binomial model over the Poisson model?",
      optionsZh: ["計算公式較簡單","Poisson 沒有考慮缺陷會群聚","負二項模型預測良率永遠比實際高","不需要任何歷史良率參數"],
      optionsEn: ["Formulas are simpler to solve","Poisson ignores how real defects cluster","Negative binomial guarantees higher yields","No historical calibration parameters required"],
      answer: 1,
      explanationZh: "晶圓缺陷往往聚集在特定區域（群聚效應，Defect Clustering）；Poisson 模型假設缺陷完全隨機散布，未考慮群聚，會過度悲觀估算大晶片良率，負二項模型引入群聚參數 α，預測更精確。",
      explanationEn: "Real defect mechanisms cause clustering; Poisson assumes purely random defects and severely underestimates large die yields, whereas Negative Binomial models cluster factor alpha.",
      sectionZh: "良率數學模型與 EFA／PFA 故障分析條例總覽",
      sectionEn: "Yield Models & EFA/PFA Failure Analysis Clauses"
    },
    {
      questionZh: "晶圓圖上的壞晶粒，在每一個曝光區都落在相同的位置，應該優先檢查什麼？",
      questionEn: "On a wafer map, bad dies sit at the same spot in every exposure field. What should be checked first?",
      optionsZh: ["這一層使用的光罩","研磨機台使用的研磨墊","清洗用的超純水","搬運用的晶圓盒"],
      optionsEn: ["The mask used for that layer","The pad on the polishing tool","The ultrapure water for cleaning","The carrier that moves the wafers"],
      answer: 0,
      explanationZh: "曝光機每次曝光都使用同一片光罩，光罩上的缺陷會被複製到每一個曝光區，所以先查光罩和相關的曝光條件。",
      explanationEn: "The scanner uses the same mask for every exposure, so a defect on the mask is copied into every field. Check the mask and the related exposure conditions first.",
      sectionZh: "從晶圓圖看出線索",
      sectionEn: "Clues from the wafer map"
    },
    {
      questionZh: "晶圓良率 98%、晶粒良率 90%、最終測試良率 99%，整體良率大約是多少？",
      questionEn: "Line yield is 98%, die yield is 90% and final test yield is 99%. What is the overall yield?",
      optionsZh: ["約 87%","約 90%","約 96%","約 99%"],
      optionsEn: ["About 87%","About 90%","About 96%","About 99%"],
      answer: 0,
      explanationZh: "整體良率是各階段相乘：0.98 × 0.90 × 0.99 ≈ 0.873，大約 87%。它不是平均值，也不等於最低的那一項。",
      explanationEn: "Overall yield is the product of the stages: 0.98 × 0.90 × 0.99 ≈ 0.873, about 87%. It is neither the average nor the lowest of the three.",
      sectionZh: "良率怎麼算",
      sectionEn: "How yield is calculated"
    }
  ],

  ch17: [
    {
      questionZh: "在 SPC 統計管制圖中，若管制點連續 9 點落在中心線 (CL) 的同一側，其代表的統計工程意義為何？",
      questionEn: "In SPC control charts, what does 9 consecutive points on one side of the center line indicate?",
      optionsZh: ["製程完全處於統計控制下","製程平均值已經偏移","量測儀器完全故障","樣本數不足需刪除數據"],
      optionsEn: ["Process perfectly in control","Process mean has shifted","Gauge completely broken","Insufficient sample size"],
      answer: 1,
      explanationZh: "常態隨機分佈下連續 9 點落在同一側的機率只有約 0.4%，屬於特殊原因變異（Nelson 規則 2；WECO 規則 4 是連續 8 點），代表製程中心平均值產生非隨機的偏移 (Process Shift)，須觸發 OCAP。",
      explanationEn: "Probability of 9 consecutive points on one side is only about 0.4%, signaling a non-random, special cause process shift under Nelson Rule 2 (WECO Rule 4 uses 8 points).",
      sectionZh: "SPC：把數據畫成管制圖",
      sectionEn: "SPC: drawing the data as control charts"
    },
    {
      questionZh: "在 SPC 統計製程管制中，當製程能力指數 Cpk 等於 1.33 時，對應的雙側超出規格邊界缺陷率約為多少？",
      questionEn: "In Statistical Process Control (SPC), a process capability index Cpk of 1.33 corresponds to approximately what double-sided defect rate?",
      optionsZh: ["約 2700 PPM (3-sigma)","約 63 PPM (4-sigma)","約 0.002 PPM (6-sigma)","約 10% (1-sigma)"],
      optionsEn: ["~2,700 PPM (3-sigma)","~63 PPM (4-sigma)","~0.002 PPM (6-sigma)","~10% (1-sigma)"],
      answer: 1,
      explanationZh: "Cpk = 1.33 代表製程分佈中心至最近規格界線剛好為 4 倍標準差 (4-sigma)，在常態分佈下對應的不良率約為 63 PPM。",
      explanationEn: "Cpk = 1.33 corresponds to a 4-sigma margin to specification limits, which yields an expected defect rate of ~63 PPM in normal distributions.",
      sectionZh: "SPC 判異規則、Cpk 與 APC 四大支柱條例總覽",
      sectionEn: "SPC Rules, Cpk & APC 4-Pillar Clauses"
    },
    {
      questionZh: "一個量測點超出管制界限（OOC），但仍在規格界限以內，代表什麼？",
      questionEn: "A measurement is outside the control limits (OOC) but still inside the spec limits. What does it mean?",
      optionsZh: ["製程出現異常訊號，要照步驟檢查","產品已經不合格，這批晶圓要直接報廢","量測機台故障，這筆數據可以忽略","製程能力很好，不需要採取行動"],
      optionsEn: ["The process shows an abnormal signal and needs checking","The product has already failed and the lot must be scrapped","The metrology tool is broken and the data can be ignored","The process capability is excellent and nothing is needed"],
      answer: 0,
      explanationZh: "管制界限的作用是提早預警。OOC 不代表產品不合格，但製程可能正在變壞；現在不處理，下一批可能就超出規格（OOS）。",
      explanationEn: "Control limits give early warning. OOC does not mean the product has failed, but the process may be getting worse. If nothing is done, the next lot may go out of spec (OOS).",
      sectionZh: "規格界限與管制界限",
      sectionEn: "Specification limits and control limits"
    },
    {
      questionZh: "在晶圓廠多變量統計製程管制 (Multivariate SPC) 中，當多項製程參數個別看都在單變量管制界限內，但聯合分佈已嚴重偏移時，應採用何種指標檢出？",
      questionEn: "In semiconductor multivariate statistical process control (MSPC), when multiple parameters are within individual univariate limits yet their joint correlation drifts, which metric detects the violation?",
      optionsZh: ["純計數的 Defect Count","霍特林 T² 統計量","晶圓外觀顏色明度對比","無塵室當日累積用電量"],
      optionsEn: ["Raw defect count","Hotelling’s T-squared statistic","Wafer color visual brightness contrast","Cleanroom daily power consumption tally"],
      answer: 1,
      explanationZh: "多變量常態分佈需考慮參數間的共變異數矩陣 (Covariance Matrix)；霍特林 T² (Hotelling’s T²) 透過馬氏距離 (Mahalanobis Distance) 能靈敏捕捉單變量看似正常但關聯已崩潰的異常。",
      explanationEn: "Hotelling’s T² maps multivariate observations through the inverse covariance matrix (Mahalanobis distance), spotting anomalous deviations along correlated multidimensional trajectories.",
      sectionZh: "定量物理定律與 3D 製程視窗",
      sectionEn: "Quantitative Governing Laws & 3D Process Windows"
    }
  ],

  ch18: [
    {
      questionZh: "在半導體品質 8D 問題解決流程中，D3（緊急防堵圍堵行動）與 D4（根本原因與失效機制驗證）的核心區別為？",
      questionEn: "In 8D methodology, what is the fundamental difference between D3 (Containment) and D4 (Root Cause Validation)?",
      optionsZh: ["D3 是徹底更換零件，D4 是通報客戶","D3 先止血隔離，D4 驗證根因","兩者完全相同","D3 僅適用於軟體錯誤"],
      optionsEn: ["D3 replaces parts, D4 notifies customer","D3 limits spread, D4 proves the cause","Both are identical","D3 only applies to software"],
      answer: 1,
      explanationZh: "D3 是立即止血措施（如 Lot Hold、暫停投片），防止不良晶圓繼續流出；D4 則是運用實驗驗證失效機制，不可將暫時止血誤當根本修復。",
      explanationEn: "D3 contains defect propagation immediately (lot holds); D4 identifies and proves the physical failure mechanism.",
      sectionZh: "OCAP 防堵、MRB／PAT、8D 與 PCN 條例總覽",
      sectionEn: "OCAP, MRB/PAT, 8D & PCN Governance Clauses"
    },
    {
      questionZh: "晶圓廠遭遇良率異常啟動 OCAP 應變時，第一步採取的「章魚防堵法 (Octopus Containment)」其核心動作為何？",
      questionEn: "When an excursion triggers an Out-of-Control Action Plan (OCAP), what is the key action of the \"Octopus Containment\" protocol?",
      optionsZh: ["立即修改生產 Recipe","隔離所有可疑的關聯批次","直接將整批晶圓報廢","更換所有機台操作工程師"],
      optionsEn: ["Immediately alter production recipe","Quarantine all suspect lots","Directly scrap all active wafers","Replace all fab shift operators"],
      answer: 1,
      explanationZh: "章魚防堵法如章魚觸角般，全面清查並 Hold 住問題機台的當前批次、前後各數批在製品，以及走過「同機台、同配方、同腔體」路徑的晶圓，防止不良晶圓流入下游封裝。",
      explanationEn: "The Octopus protocol radiates like tentacles to freeze the suspect lot, the lots just before and after it on the tool, and WIP that shared the same recipe, chamber, or path to stop spillover.",
      sectionZh: "OCAP 防堵、MRB／PAT、8D 與 PCN 條例總覽",
      sectionEn: "OCAP, MRB/PAT, 8D & PCN Governance Clauses"
    },
    {
      questionZh: "在 8D 品質異常處置架構中，緊急防堵對策 (ICA, D3) 與永久改善對策 (PCA, D5) 的本質差異為何？",
      questionEn: "In the 8D root-cause problem solving methodology, what is the fundamental difference between ICA (D3) and PCA (D5)?",
      optionsZh: ["ICA 先擋住問題，PCA 消除根因","ICA 耗費成本較高","PCA 由作業員執行，ICA 由廠長執行","兩者完全相同"],
      optionsEn: ["ICA contains the issue; PCA removes its cause","ICA has higher CAPEX costs","PCA is executed by operators; ICA by fab directors","Both actions are functionally identical"],
      answer: 0,
      explanationZh: "D3 緊急防堵是暫時的止血措施（隔離、Hold 機、篩檢），避免不良品流到下游客戶；D5 永久對策是從物理源頭修正根本原因（更換零件、修改 Recipe、硬體防呆互鎖）。",
      explanationEn: "ICA contains the immediate bleeding to shield customers; PCA targets the physical root cause validated in D4 to eliminate recurrence.",
      sectionZh: "OCAP 防堵、MRB／PAT、8D 與 PCN 條例總覽",
      sectionEn: "OCAP, MRB/PAT, 8D & PCN Governance Clauses"
    },
    {
      questionZh: "下午發現機台異常，但不知道從什麼時候開始。可疑晶圓的範圍要從哪裡算起？",
      questionEn: "A tool is found to be abnormal this afternoon, but nobody knows when it started. From when should wafers be treated as suspect?",
      optionsZh: ["這台機台上一次確認正常的時間","工程師在今天下午接到通知的時間","這台機台今天第一批晶圓進站加工的時間","這台機台下一次預定要保養的時間"],
      optionsEn: ["From the last time this tool was confirmed normal","From the time the engineer was notified this afternoon","From the first lot that entered this tool earlier today","From the next maintenance time scheduled for this tool"],
      answer: 0,
      explanationZh: "異常可能早在被發現之前就開始了。要往回找到最後一次確認正常的時間點，例如上一次控片合格，之後經過這台機台的晶圓都列入可疑範圍。",
      explanationEn: "The problem may have started well before it was found. Go back to the last confirmed good point, such as the last passing monitor wafer. Every wafer processed on the tool after that is suspect.",
      sectionZh: "找出影響範圍",
      sectionEn: "Finding the scope"
    }
  ],

  ch19: [
    {
      questionZh: "在晶圓針測 (CP) 與 WAT 電性測試中，為了消除測試機台引線與探針本身的串聯電阻誤差，必須採用何種量測技術？",
      questionEn: "What measurement scheme eliminates probe and wire resistance errors in wafer CP and WAT testing?",
      optionsZh: ["雙線簡易迴路法","四線 Kelvin 量測","無接觸微波探測法","光學熱成像法"],
      optionsEn: ["2-wire standard loop","4-wire Kelvin sensing","Contactless microwave probe","Optical thermal imaging"],
      answer: 1,
      explanationZh: "四線 Kelvin 架構將電流源迴路 (Force) 與電壓計迴路 (Sense) 分開，由於高阻抗電壓計幾乎無電流通過，完全消除了線路與接觸電阻壓降誤差。",
      explanationEn: "4-wire Kelvin sensing isolates current carrying Force paths from Sense leads, eliminating line IR drop.",
      sectionZh: "定量物理定律與 3D 製程視窗",
      sectionEn: "Quantitative Governing Laws & 3D Process Windows"
    },
    {
      questionZh: "一片晶圓的 WAT 全部合格，為什麼晶圓針測（CP）的良率仍可能很差？",
      questionEn: "A wafer passes every WAT item. Why can its CP (wafer probe) yield still be poor?",
      optionsZh: ["WAT 只量切割道上的測試鍵，不是每顆晶粒","WAT 量的是封裝後的成品，不是整片晶圓","CP 只抽測其中幾顆晶粒，數字比較不準","CP 使用的標準比較舊，算出來的良率通常偏低"],
      optionsEn: ["WAT measures test keys in the scribe lines, not every die","WAT measures packaged parts instead of the whole wafer","CP samples only a few dies, so its numbers are less exact","CP follows an older standard that tends to understate yield"],
      answer: 0,
      explanationZh: "WAT 只量切割道上少數幾個位置的測試鍵，隨機分布的缺陷不一定會被測到。CP 才是一顆一顆測試晶粒，所以兩者要一起看。",
      explanationEn: "WAT measures test keys at a few scribe-line sites, so randomly scattered defects may be missed. CP tests the dies one by one, so the two results must be read together.",
      sectionZh: "測試也是成本",
      sectionEn: "Testing costs money too"
    },
    {
      questionZh: "在晶圓針測 (CP) 與 WAT 測試中，探針扎入銲墊留下的接觸痕跡被稱為？",
      questionEn: "In wafer circuit probing (CP) and WAT, what is the microscopic physical indentation left on the pad by the probe needle called?",
      optionsZh: ["熱痕 (Heat Mark)","針痕 (Probe Mark)","氣流紋 (Air Streak)","光斑 (Spot)"],
      optionsEn: ["Thermal Heat Mark","Probe Mark","Air Flow Streak","Optical Spot"],
      answer: 1,
      explanationZh: "探針接觸需施加適度超下壓 (Overdrive) 刺破鋁或金屬氧化層以確保電性導通，留下的壓痕稱為 Probe Mark，需嚴格檢測其大小與居中度。",
      explanationEn: "Probes require scrub overdrive to break native oxide, leaving a microscopic probe mark that must be inspected for area and centering.",
      sectionZh: "常見異常",
      sectionEn: "Common problems"
    },
    {
      questionZh: "在晶圓針測 (Circuit Probing / CP) 測試高速先進處理器晶片時，相較於傳統懸臂式探針 (Cantilever)，垂直式 MEMS 探針卡的核心技術優勢為何？",
      questionEn: "In Circuit Probing (CP) wafer sorting of advanced high-speed processors, what is the core advantage of vertical MEMS probe cards over legacy cantilever probes?",
      optionsZh: ["MEMS 探針完全不需要任何電力驅動","寄生電感低且容納更多針數","探針壽命永久不壞","探針可直接焊接在晶圓表面"],
      optionsEn: ["MEMS probes require zero electrical excitation","MEMS probes add little inductance at high pin count","MEMS probes exhibit infinite mechanical fatigue life","Probes are permanently soldered directly to the wafer"],
      answer: 1,
      explanationZh: "先進 SoC 具備數萬個微間距焊墊且工作頻率極高；垂直 MEMS 探針以微影與電鍍成形，針數可超過 50,000 支，訊號迴路極短、寄生電容電感極低（電感 <0.5nH），且垂直壓縮不會刮傷敏感的 Low-k 墊層結構。",
      explanationEn: "Vertical MEMS probe cards feature uniform spring constant, high density (>50,000 pins), and ultra-short signal paths that reduce parasitic inductance (<0.5nH) for multi-GHz testing without pad cratering.",
      sectionZh: "晶圓測試、探針卡與 3D KGD 條例總覽",
      sectionEn: "Wafer Test, Probe Card & 3D KGD Clauses"
    }
  ],

  ch20: [
    {
      questionZh: "在高速晶片封裝中，覆晶 (Flip-Chip) 凸塊技術取代傳統金屬打線 (Wire-Bonding) 最根本的電氣優勢為何？",
      questionEn: "What is the primary electrical advantage of Flip-Chip bumping over wire-bonding in high-speed chips?",
      optionsZh: ["縮短互連路徑並降低寄生電感","完全不需要底部填膠 (Underfill)","可降低載板佈線層數要求","封裝外殼硬度增加"],
      optionsEn: ["Cuts path length & inductance","Eliminates underfill entirely","Reduces substrate layers","Hardens package mold"],
      answer: 0,
      explanationZh: "打線金線長度可達數毫米，帶來數 nH 寄生電感；覆晶凸塊高度僅數十微米，互連路徑縮短 90% 以上，大幅改善電源雜訊、高頻訊號損耗與訊號完整性。",
      explanationEn: "Wire bonds add several nH of parasitic inductance; flip-chip bumps reduce loop inductance by >90% and cut signal loss for high-speed signals.",
      sectionZh: "覆晶：把晶片翻過來",
      sectionEn: "Flip chip: turning the die over"
    },
    {
      questionZh: "封裝好的晶片出貨時，為什麼常用防潮袋加乾燥劑包裝？",
      questionEn: "Why are packaged chips often shipped in moisture-barrier bags with desiccant?",
      optionsZh: ["吸進的水氣在焊接時急速汽化，會撐裂封裝","吸進的水氣會讓表面印字褪色，看不清型號","吸進的水氣會讓底部的錫球在室溫下慢慢熔化","吸進的水氣會讓晶片裡存的資料自動清除"],
      optionsEn: ["Absorbed moisture flashes to steam in soldering, cracking packages","Absorbed moisture fades the printed marking on the package top","Absorbed moisture slowly melts the solder balls at room temperature","Absorbed moisture erases the data that is stored inside the chip"],
      answer: 0,
      explanationZh: "封裝材料會慢慢吸收水氣。焊到電路板時溫度急速升高，水氣瞬間膨脹，封裝可能脫層甚至爆裂，稱為「爆米花效應」。",
      explanationEn: "Package materials slowly absorb moisture. When the part is soldered to a board, the temperature rises fast and the moisture expands suddenly. The package can delaminate or crack, known as the popcorn effect.",
      sectionZh: "常見的封裝形式",
      sectionEn: "Common package types"
    },
    {
      questionZh: "晶圓級晶粒尺寸封裝 (WLCSP / Fan-In) 相較於傳統打線封裝的最顯著封裝外觀優勢為何？",
      questionEn: "What is the chief dimensional packaging advantage of Fan-In Wafer Level Chip Scale Packaging (WLCSP) over leadframe wire bonding?",
      optionsZh: ["封裝和裸晶一樣大","可以在高溫 500°C 下運作","不需要任何錫球","重量比裸晶重十倍"],
      optionsEn: ["As small as the bare silicon die","Capable of sustained operation at 500°C","Eliminates all solder bumps","Ten times heavier than bare die"],
      answer: 0,
      explanationZh: "Fan-In WLCSP 直接在晶圓狀態完成 RDL 重佈線與植球後切割，封裝尺寸等於晶粒尺寸 (Die Size = Package Size)，面積比 1:1。",
      explanationEn: "WLCSP processes RDL and bump placement directly on the wafer before dicing, resulting in a true 1:1 die-to-package form factor.",
      sectionZh: "傳統與晶圓級封裝六大條例總覽",
      sectionEn: "Legacy & Wafer-Level Packaging Clauses"
    },
    {
      questionZh: "在先進覆晶 (Flip-Chip) 封裝微凸塊 (Micro-bump) 高溫加速老化試驗中，Cu3Sn 金屬間化合物層內部形成柯肯達爾孔洞 (Kirkendall Voids) 的冶金熱力學原因為何？",
      questionEn: "In flip-chip micro-bump thermal reliability aging, Kirkendall void formation inside the Cu3Sn intermetallic compound layer is driven by which metallurgical mechanism?",
      optionsZh: ["錫原子與空氣中的氮氣發生自燃反應","銅向外擴散比錫補進來更快","封裝環氧樹脂發生熱熔化","凸塊受到外加高電壓直接電離擊穿"],
      optionsEn: ["Tin atoms spontaneously reacting with atmospheric nitrogen","Copper diffusing out faster than tin comes in","Thermal melting of the epoxy mold compound","Direct dielectric breakdown under high voltage"],
      answer: 1,
      explanationZh: "柯肯達爾效應指兩種金屬互擴散速率不同；在 Cu-Sn 介面，銅往錫擴散速度遠快於錫反向補充 (J_Cu >> J_Sn)，淨空位通量在 Cu3Sn 介面聚集凝結為奈米微孔洞，劣化剪切抗力。",
      explanationEn: "Unequal interdiffusion rates cause net copper flux outward into the solder to outpace inward tin diffusion (J_Cu >> J_Sn), leaving condensed lattice vacancies that coalesce into Kirkendall voids.",
      sectionZh: "現場異常徵兆與跨站根因排查",
      sectionEn: "Fab Failure Signatures & Root-Cause Diagnostics"
    }
  ],

  ch21: [
    {
      questionZh: "在 CoWoS 等 2.5D 先進封裝中，矽中介層 (Silicon Interposer) 內部用來貫穿矽晶圓厚度傳遞垂直電氣訊號的微結構稱為？",
      questionEn: "In 2.5D packaging like CoWoS, what vertical micro-structure routes signals through the silicon interposer substrate?",
      optionsZh: ["微凸塊 (Micro-bump)","矽穿孔 (TSV)","重佈線層 (RDL)","導線架 (Leadframe)"],
      optionsEn: ["Micro-bump","Through-Silicon Via (TSV)","Redistribution Layer (RDL)","Leadframe"],
      answer: 1,
      explanationZh: "TSV (Through-Silicon Via 矽穿孔) 透過在矽基板蝕刻微孔並電鍍填充銅，提供最短路徑的高密度垂直導電互連。",
      explanationEn: "TSVs are copper-filled vertical vias etched through silicon, enabling high-density interconnects across interposers.",
      sectionZh: "2.5D：並排放在中介層上",
      sectionEn: "2.5D: side by side on an interposer"
    },
    {
      questionZh: "在先進封裝中，台積電 CoWoS-S 與 CoWoS-L 的最關鍵物理結構差異為何？",
      questionEn: "In advanced packaging, what is the key architectural difference between TSMC CoWoS-S and CoWoS-L?",
      optionsZh: ["CoWoS-S 不支援 HBM 記憶體","CoWoS-L 只在局部嵌入矽橋","CoWoS-L 只能在 200mm 晶圓製作","CoWoS-S 沒有使用微凸塊"],
      optionsEn: ["CoWoS-S does not support HBM","CoWoS-L uses local silicon bridges","CoWoS-L is restricted to 200mm wafers","CoWoS-S completely eliminates bumps"],
      answer: 1,
      explanationZh: "CoWoS-S 採用面積龐大的整片被動全矽中介層 (Full Silicon Interposer)，成本與面積受光罩極限限制；CoWoS-L 採用低成本重佈線 (RDL) 有機層，僅在晶粒高速交握處嵌入高密度矽橋 (LSI Bridge)。",
      explanationEn: "CoWoS-S utilizes a monolithic silicon interposer; CoWoS-L employs cost-effective organic RDL with embedded local silicon interconnect (LSI) bridges for high-density die-to-die links.",
      sectionZh: "2.5D：並排放在中介層上",
      sectionEn: "2.5D: side by side on an interposer"
    },
    {
      questionZh: "次世代 3D 混合鍵合 (Hybrid Bonding / SoIC-X) 是指在常溫或中溫下同時完成哪兩種材料的直接無凸塊接合？",
      questionEn: "Next-generation direct 3D Hybrid Bonding (e.g., TSMC SoIC-X) simultaneously bonds which two material interfaces at sub-micron pitch?",
      optionsZh: ["介電層與銅","塑膠與鋁","金屬錫與金","石墨與矽"],
      optionsEn: ["Oxide and copper","Plastic and aluminum","Solder and gold","Graphite and silicon"],
      answer: 0,
      explanationZh: "混合鍵合在極度平坦的表面 (Ra < 0.5nm) 上，先透過親水性水分子鍵合 SiO2 介電層 (SiO2-SiO2)，後續退火使銅金屬熱膨脹擴散鍵合 (Cu-Cu)，無任何錫球凸塊。",
      explanationEn: "Hybrid bonding bonds hydrophilic SiO2 dielectric surfaces (SiO2-SiO2) at room temp, followed by anneal causing Cu-Cu thermal expansion and fusion.",
      sectionZh: "3D 堆疊：往上疊",
      sectionEn: "3D stacking: building upward"
    },
    {
      questionZh: "在台積電 CoWoS 或 InFO 等大尺寸先進封裝中，矽中介層 (Silicon Interposer) 與有機載板 (Substrate) 在 260°C 回焊時產生劇烈翹曲 (Warpage) 的根本力學驅動力為何？",
      questionEn: "In large-body advanced packaging (e.g. CoWoS or InFO), what fundamental mechanical mismatch drives severe thermal warpage during 260°C solder reflow?",
      optionsZh: ["載板和矽的熱膨脹係數差很多","大氣壓力隨樓層高度發生變化","微凸塊受重力作用自然下沉","晶圓切片時的晶向標記方向不對稱"],
      optionsEn: ["Thermal expansion mismatch of board and silicon","Atmospheric barometric pressure variations across cleanroom floors","Micro-bumps sagging strictly under gravitational pull","Asymmetric wafer notch orientation"],
      answer: 0,
      explanationZh: "依據 Stoney 雙金屬片熱應力原理，有機載板隨溫度膨脹收縮率遠高於矽晶片（熱膨脹係數 CTE：有機板約 15 ppm/K，矽約 2.6 ppm/K，差近 6 倍），加熱與冷卻時產生強大的熱應力彎矩，導致凸塊開路或基板龜裂。",
      explanationEn: "Bi-material thermal stress governed by Stoney mechanics occurs because organic substrates expand ~6x faster than silicon (CTE ~15 ppm/K vs. ~2.6 ppm/K), inducing severe warping moments across reflow cycles.",
      sectionZh: "2.5D、扇出型與 3D／3.5D 封裝條例總覽",
      sectionEn: "2.5D, Fan-Out & 3D/3.5D Packaging Clauses"
    }
  ],

  ch22: [
    {
      questionZh: "描述半導體晶片可靠度生命週期的經典「浴缸曲線 (Bathtub Curve)」，由左至右包含哪三個連續物理階段？",
      questionEn: "What are the three consecutive physical phases of the classic semiconductor Bathtub Curve over time?",
      optionsZh: ["研發期、量產期、衰退期","早期、偶發、耗損失效期","低溫期、常溫期、高溫期","電阻期、電容期、電感期"],
      optionsEn: ["R&D, Ramp, Decline","Early, Useful Life, Wear-out","Cryo, Ambient, High Temp","Resistive, Capacitive, Inductive"],
      answer: 1,
      explanationZh: "浴缸曲線依序為：早期失效期（Infant Mortality；製程潛在缺陷，以高溫預燒 Burn-in 剔除）、偶發失效期（Useful Life；低失效率常數）、磨損耗損期（Wear-out；介電崩潰與電遷移疲勞失效）。",
      explanationEn: "The Bathtub curve spans Infant Mortality (early failures, screened via burn-in), Useful Life (constant FIT rate), and Wear-out (TDDB, EM).",
      sectionZh: "預燒：提早篩掉體質不好的晶片",
      sectionEn: "Burn-in: weeding out weak chips early"
    },
    {
      questionZh: "在半導體高溫運轉壽命 (HTOL) 加速測試中，用來計算熱應力加速因子的經典統御方程式是什麼？",
      questionEn: "In High-Temperature Operating Life (HTOL) testing, what governing equation is used to calculate the thermal acceleration factor (AF)?",
      optionsZh: ["納維-斯托克斯方程式 (Navier-Stokes)","阿瑞尼斯方程式 (Arrhenius)","薛丁格方程式 (Schrodinger Eq)","馬克士威電磁方程組"],
      optionsEn: ["Navier-Stokes hydrodynamic equation","Arrhenius temperature equation","Time-dependent Schrodinger equation","Maxwell electromagnetic wave equations"],
      answer: 1,
      explanationZh: "半導體內部多數缺陷（如負偏壓溫度不穩定性 (NBTI)、氧化層擊穿、電遷移）皆受熱活化能 Ea 支配，利用 Arrhenius 方程式 (AF = exp[Ea/k * (1/T_use - 1/T_stress)]) 可將 125°C 測試等效回推至 55°C 正常運作壽命。",
      explanationEn: "Thermally-activated degradation mechanisms obey Arrhenius kinetics (AF = exp[(Ea/k) * (1/T_use - 1/T_stress)]), allowing acceleration factors to extrapolate 125°C burn-in data to 55°C field lifetime.",
      sectionZh: "JEDEC／AEC-Q100 可靠度驗證主題",
      sectionEn: "JEDEC & AEC-Q100 Qualification Topics"
    },
    {
      questionZh: "在半導體靜電放電 (ESD) 防護驗證中，用來模擬帶電人體接觸晶片引腳瞬間放電的經典標準測試模型為？",
      questionEn: "In semiconductor electrostatic discharge (ESD) testing, what standard model simulates discharge from a human body contacting a pin?",
      optionsZh: ["人體放電模型 (HBM)","機器放電模型 (Machine Model)","元件充電模型 (CDM)","雷擊放電模型"],
      optionsEn: ["Human Body Model (HBM)","Machine Model (MM)","Charged Device Model (CDM)","Lightning Surge Model"],
      answer: 0,
      explanationZh: "人體放電模型 (Human Body Model, HBM) 規範由 100pF 電容透過 1500Ω 電阻對待測元件放電，傳統目標是 2000V (2kV)，JEDEC JEP155 建議的目標已降為 1000V。",
      explanationEn: "HBM discharges a 100pF capacitor through a 1500-ohm resistor into the DUT. The traditional target is 2 kV; JEDEC JEP155 now recommends 1 kV.",
      sectionZh: "JEDEC／AEC-Q100 可靠度驗證主題",
      sectionEn: "JEDEC & AEC-Q100 Qualification Topics"
    },
    {
      questionZh: "在評估金屬導線電遷移 (Electromigration, EM) 壽命的 Black 方程中，電流密度指數 n 在高電流密度 (>1 MA/cm²) 下通常會從 1-2 攀升至更大數值，主要原因為何？",
      questionEn: "In Black’s equation for metal electromigration (EM) median-time-to-failure (MTTF), why does the current density exponent n escalate above 2 at high current densities (>1 MA/cm²)?",
      optionsZh: ["金屬電阻自動降為零","焦耳熱使導線溫度飆高","金屬原子停止移動","晶圓表面產生靜電屏障"],
      optionsEn: ["Metal wire resistance spontaneously dropping to zero","Joule heating raising wire temperature sharply","Complete cessation of metal atom transport","Static electrostatic barrier forming on the wafer"],
      answer: 1,
      explanationZh: "高電流密度下 I²R 焦耳自發熱 (Joule Heating) 效應劇烈，金屬線內部溫度升高加速擴散，同時急遽的熱梯度產生熱梯度力 (Thermal Gradient Force) 與熱遷移 (Thermomigration)，使壽命衰退比純電風力更為陡峭。",
      explanationEn: "Severe Joule self-heating elevates localized temperature and induces thermal gradients, superimposing thermomigration onto electron wind forces and accelerating failure.",
      sectionZh: "JEDEC／AEC-Q100 可靠度驗證主題",
      sectionEn: "JEDEC & AEC-Q100 Qualification Topics"
    }
  ],

  ch23: [
    {
      questionZh: "晶圓廠無塵室自動化派工中，機台 (Equipment) 與製造執行系統 (MES) 之間傳遞配方與狀態控制的國際半導體標準通訊協定為？",
      questionEn: "What standard communications protocol suite interfaces fab tools with MES for automated recipe download and control?",
      optionsZh: ["Modbus TCP","SECS-II / GEM","MQTT 物聯網協議","CANopen 車用通訊"],
      optionsEn: ["Modbus TCP","SECS-II / GEM","MQTT Protocol","CANopen Bus"],
      answer: 1,
      explanationZh: "SEMI 制定之 SECS-II (E5) 與 GEM (E30) 搭配 TCP/IP 上的 HSMS (E37)，為全球半導體廠設備狀態監控與自動化派工的標準通訊架構。",
      explanationEn: "SECS-II/GEM over HSMS (SEMI E5/E30/E37) is the standard interface protocol governing fab automation and recipe control.",
      sectionZh: "智慧製造 CIM 與相關 SEMI 通訊標準",
      sectionEn: "Smart Fab CIM & Related SEMI Standards"
    },
    {
      questionZh: "在晶圓廠自動化搬運中，控制無塵室天車 (OHT) 與機台裝載埠 (Load Port) 安全交接 FOUP 的光學交握標準協定為？",
      questionEn: "In semiconductor automation, what standard optical protocol governs optical sensor handshakes between AMHS OHT vehicles and tool load ports?",
      optionsZh: ["SEMI E84 並列介面","TCP/IP 乙太網協定","RS-232 序列傳輸","Bluetooth 5.0 無線通訊"],
      optionsEn: ["SEMI E84 Parallel Interface","TCP/IP Ethernet Standard","RS-232 Serial Communication","Bluetooth Low Energy Standard"],
      answer: 0,
      explanationZh: "SEMI E84 載具搬運交握標準規範了天車手臂伸出前與機台間的光電感測交握信號 (如 TR_REQ, BUSY, COMP 等)，以硬體互鎖徹底杜絕晶圓盒掉落事故。",
      explanationEn: "The SEMI E84 carrier handshake standard defines infrared optical sensor interlock handshakes ensuring mechanical clamping before vehicle hoist release to prevent FOUP drops.",
      sectionZh: "智慧製造 CIM 與相關 SEMI 通訊標準",
      sectionEn: "Smart Fab CIM & Related SEMI Standards"
    },
    {
      questionZh: "晶圓到站時，系統會先檢查再放行。下列哪一種情況會被擋下，不能進站？",
      questionEn: "When a lot arrives, the system checks it before track-in. Which case is blocked?",
      optionsZh: ["這批晶圓已經超過 Q-Time","這批晶圓剛好裝滿一盒 25 片","這批晶圓被設定為優先急件","這台機台剛剛才通過驗證"],
      optionsEn: ["The lot has exceeded its Q-Time","The lot is full, with 25 wafers","The lot has been set as a hot lot","The tool has just been qualified"],
      answer: 0,
      explanationZh: "Q-Time 超過、晶圓被 Hold、配方版本不對，或機台沒有通過驗證，系統都會自動擋下。滿批和急件都是正常狀況。",
      explanationEn: "The system blocks a lot whose Q-Time has expired, a lot on hold, a wrong recipe version, or a tool that is not qualified. A full lot or a hot lot is normal.",
      sectionZh: "防呆：降低錯誤風險",
      sectionEn: "Interlocks: reducing error risk"
    },
    {
      questionZh: "設備綜合效率（OEE）常見的算法，是哪三個比率相乘？",
      questionEn: "In its common form, overall equipment effectiveness (OEE) is the product of which three ratios?",
      optionsZh: ["可用率 × 表現效率 × 良率","可用率 × 在製品數 × 良率","生產週期 × 表現效率 × 良率","可用率 × 表現效率 × 投片量"],
      optionsEn: ["Availability × Performance × Quality","Availability × WIP level × Quality","Cycle time × Performance × Quality","Availability × Performance × Wafer starts"],
      answer: 0,
      explanationZh: "OEE 常用可用率、表現效率與良率三項相乘，看出機台的時間損失在哪裡。SEMI E79 把表現效率再細分，寫成四項相乘，觀念相同。",
      explanationEn: "OEE is commonly availability times performance times quality, which shows where tool time is lost. SEMI E79 splits performance further and multiplies four terms, but the idea is the same.",
      sectionZh: "智慧製造 CIM 與相關 SEMI 通訊標準",
      sectionEn: "Smart Fab CIM & Related SEMI Standards"
    }
  ],

  ch24: [
    {
      questionZh: "在現代高密度 DRAM 記憶體中，引發「列錘擊 (Row Hammer)」硬體故障的根本物理機制為何？",
      questionEn: "What is the root physical mechanism enabling DRAM Row Hammer disturbance errors?",
      optionsZh: ["軟體驅動程式崩潰","相鄰單元漏電而翻轉","晶片表面遭受雷擊","散熱膏導熱係數衰減"],
      optionsEn: ["Software driver bug","Neighbor cell leakage","Lightning strike","Thermal paste dry-out"],
      answer: 1,
      explanationZh: "記憶體單元微縮使相鄰字元線物理間距小於數十奈米，頻繁連續存取特定字元線時，高頻切換電場引發相鄰儲存單元電容漏電加速，未刷新前電荷流失導致位元狀態翻轉 (Bit Flip)。",
      explanationEn: "Aggressive pitch scaling causes capacitive coupling between adjacent wordlines; rapid toggling leaks stored charge and causes bit flips.",
      sectionZh: "Row Hammer：記憶單元靠得太近",
      sectionEn: "Row Hammer: memory cells packed too close"
    },
    {
      questionZh: "NAND Flash 的韌體會做平均抹寫（Wear Leveling），是為了應付哪一個限制？",
      questionEn: "NAND flash firmware performs wear leveling. Which limit does it deal with?",
      optionsZh: ["記憶單元能抹寫的次數有限","資料不能直接覆寫，要先抹除","出廠時就可能帶有壞的區塊","讀取時可能干擾相鄰的單元"],
      optionsEn: ["Cells survive only a limited number of erases","Data cannot be overwritten without erasing first","Bad blocks can exist when the chip ships","Reading can disturb the neighboring cells"],
      answer: 0,
      explanationZh: "每次抹寫都會耗損穿隧氧化層，所以韌體把抹寫平均分散到各區塊。其他三項也是 NAND 的限制，但對策分別是位址對應表、壞區塊管理和強力 ECC。",
      explanationEn: "Each program/erase cycle wears the tunnel oxide, so firmware spreads the wear across blocks. The other three are also NAND limits, but they are handled by the address mapping table, bad-block management and strong ECC.",
      sectionZh: "NAND Flash 的脾氣",
      sectionEn: "The quirks of NAND flash"
    },
    {
      questionZh: "在晶片軟硬體協同架構中，內部供電網路 IR Drop 電壓降過大，在時序 (Timing) 視角上會引發什麼致命錯誤？",
      questionEn: "In hardware-software co-design, how does excessive internal power-grid IR Drop directly degrade logic circuit performance?",
      optionsZh: ["開關延遲使時序違規","晶片引腳熔斷","晶片時脈頻率自動歸零","記憶體容量減半"],
      optionsEn: ["Slower gates and setup timing violations","Physical bonding pin fusion","Clock oscillator frequency drops to zero","Memory capacity spontaneously halves"],
      answer: 0,
      explanationZh: "電晶體切換時的電流流過導線電阻，造成局部供電壓降，電晶體的有效閘極過驅動電壓降低，充放電速度變慢，信號無法在下一個時脈邊緣抵達正反器，引發時序違規 (Timing Violation / Setup Time Failure)，產生致命計算錯誤。",
      explanationEn: "IR drop lowers effective Vdd and overdrive voltage at gates, increasing propagation delays; signals fail to arrive before clock edges, causing setup timing faults.",
      sectionZh: "現場異常徵兆與跨站根因排查",
      sectionEn: "Fab Failure Signatures & Root-Cause Diagnostics"
    },
    {
      questionZh: "在現代高效能 DRAM 記憶體中，攻擊者透過高頻反覆讀取相鄰字元線引發「列錘擊 (Row Hammer)」位元翻轉漏洞，硬體製造商主要導入何種晶片內防禦架構？",
      questionEn: "In advanced DRAM architectures, malicious high-frequency access of neighboring wordlines induces Row Hammer bit-flips. What on-die hardware countermeasure do vendors deploy?",
      optionsZh: ["將所有 DRAM 晶片降速至 1 MHz","計數後對相鄰列提前補充電荷","永久移除記憶體內的電容儲存單元","將晶片封裝成完全絕緣體"],
      optionsEn: ["Underclocking all DRAM modules to 1 MHz","Counting activations to refresh neighboring rows early","Permanently removing capacitor storage cells from the silicon","Encapsulating the entire chip inside solid dielectric shielding"],
      answer: 1,
      explanationZh: "Row Hammer 源於相鄰電容的漏電串擾與電磁干擾；目標列刷新 (Targeted Row Refresh, TRR) 用晶片內的計數器監控各 Row 被啟動 (Activate) 的頻率，一旦超過防禦閾值立即對相鄰 Victim Row 執行額外充電刷新。",
      explanationEn: "TRR hardware counters monitor wordline activation counts, issuing directed refresh cycles to adjacent victim rows before leakage across dielectric barriers flips stored capacitor bits.",
      sectionZh: "硬體與韌體協同設計主題",
      sectionEn: "Hardware–Firmware Design Topics"
    }
  ],

  'app-glossary': [
    {
      questionZh: "ADI 和 AEI 都是檢查線寬與缺陷，差別在哪裡？",
      questionEn: "ADI and AEI both check line width and defects. How do they differ?",
      optionsZh: ["ADI 在顯影後做，AEI 在蝕刻後做","ADI 在蝕刻後做，AEI 在顯影後做","ADI 在沉積後做，AEI 在研磨後做","ADI 在研磨後做，AEI 在沉積後做"],
      optionsEn: ["ADI is done after develop, AEI after etch","ADI is done after etch, AEI after develop","ADI is done after deposition, AEI after CMP","ADI is done after CMP, AEI after deposition"],
      answer: 0,
      explanationZh: "ADI 是 After Develop Inspection，微影完成後量測；AEI 是 After Etch Inspection，蝕刻完成後量測。",
      explanationEn: "ADI is After Develop Inspection, done after lithography. AEI is After Etch Inspection, done after etching."
    },
    {
      questionZh: "在半導體微影與先進圖形轉移領域中，EPE 代表什麼極關鍵的幾何公差預算？",
      questionEn: "In advanced photolithography and multi-patterning, what does the critical metric EPE stand for?",
      optionsZh: ["Edge Placement Error (邊緣放置誤差)","Electronic Power Efficiency (電子功耗效率)","Epitaxial Purity Element (磊晶純度元素)","Etch Pressure Equilibrium (蝕刻氣壓平衡)"],
      optionsEn: ["Edge Placement Error","Electronic Power Efficiency","Epitaxial Purity Element","Etch Pressure Equilibrium"],
      answer: 0,
      explanationZh: "EPE 綜合了微影曝光光學近似效應 (OPC)、光罩誤差 (MEEF)、晶圓疊對誤差 (Overlay) 與蝕刻偏差，是次 3nm 幾何圖形對齊的終極預算指標。",
      explanationEn: "EPE synthesizes CD error, optical proximity, reticle error, overlay shift, and etch bias as the ultimate metric for nanometer pattern alignment.",
      sectionZh: "定量物理定律與跨章節異常診斷速查",
      sectionEn: "Quantitative Laws & Cross-Chapter Failure Lookup"
    },
    {
      questionZh: "有些新世代製程改用「埃（Å）」命名。1 埃等於多少？",
      questionEn: "Some new process generations are named in angstroms (Å). How long is 1 Å?",
      optionsZh: ["0.1 奈米","10 奈米","1 奈米","0.01 奈米"],
      optionsEn: ["0.1 nm","10 nm","1 nm","0.01 nm"],
      answer: 0,
      explanationZh: "1 埃 = 0.1 奈米，所以 10 埃等於 1 奈米。製程名稱裡的埃和「幾奈米」一樣，只是世代代號，不是實際尺寸。",
      explanationEn: "1 Å = 0.1 nm, so 10 Å equal 1 nm. In a process name, it is only a generation label, like the nanometer names, not an actual dimension."
    },
    {
      questionZh: "比較製程時常看 CPP 和 MMP，它們分別是什麼的間距？",
      questionEn: "CPP and MMP are often used to compare processes. Which pitches are they?",
      optionsZh: ["CPP 是閘極，MMP 是最密的金屬線","CPP 是最密的金屬線，MMP 是閘極","CPP 是接觸窗，MMP 是記憶單元","CPP 是記憶單元，MMP 是接觸窗"],
      optionsEn: ["CPP is for gates, MMP for the densest metal","CPP is for the densest metal, MMP for gates","CPP is for contacts, MMP for memory cells","CPP is for memory cells, MMP for contacts"],
      answer: 0,
      explanationZh: "CPP 是相鄰兩個閘極之間的距離；MMP 是最密集那層金屬導線的間距。比起「幾奈米」的名稱，這兩個數字更能反映實際密度。",
      explanationEn: "CPP is the distance between two neighboring gates. MMP is the pitch of the densest metal layer. Both say more about real density than the node name does."
    }
  ],

  'app-jargon': [
    {
      questionZh: "晶圓廠現場工程師口語交接時常提及的「跑控片 (Monitor Wafer)」主要實務目的為何？",
      questionEn: "In fab floor slang, what is the primary purpose of running a Monitor Wafer?",
      optionsZh: ["供工程師練習晶圓手動搬運","投產前確認機台狀態合格","作為給訪客的紀念贈品","測試無塵室天車最高速度"],
      optionsEn: ["Manual handling practice","Tool health qualification","Souvenir gift for visitors","Testing maximum OHT speed"],
      answer: 1,
      explanationZh: "控片 (Monitor Wafer) 表面平整無圖形，定期投入機台，量測微粒數 (Particles)、膜厚與蝕刻率，確認機台狀態合格 (Qual Passed) 後，才放行高價值量產晶圓 (Prime Lot)。",
      explanationEn: "Blank monitor wafers verify tool health (particle count, film thickness, etch rate) during tool qualification before running high-value product lots.",
      sectionZh: "晶圓與批次",
      sectionEn: "Wafers and lots"
    },
    {
      questionZh: "半導體晶圓廠現場工程師口中所謂的「養腔 (Chamber Seasoning)」是指什麼操作？",
      questionEn: "In fab operations jargon, what does \"Chamber Seasoning\" refer to following scheduled chamber maintenance (PM)?",
      optionsZh: ["加熱腔體至 800°C 殺菌","投入擋片試跑讓腔壁狀態穩定","加入香精測試排氣管路氣密性","用酒精手動擦拭腔體表面"],
      optionsEn: ["Heating chamber to 800°C for sterilization","Running dummy wafers to stabilize the chamber","Injecting tracer fragrance to test exhaust leaks","Manually wiping platen with isopropyl alcohol"],
      answer: 1,
      explanationZh: "新清洗或更換零件後的電漿腔體，內壁表面裸露，容易吸收自由基導致製程漂移；養腔是在 PM 開腔保養或清洗後，投入多片 Dummy 擋片試跑，在內壁預先沉積保護薄膜，讓化學狀態與電漿阻抗穩定。",
      explanationEn: "Seasoning runs multiple dummy wafers after PM and coats fresh chamber walls with process byproduct film, stabilizing RF impedance and radical consumption prior to running production lots.",
      sectionZh: "機台",
      sectionEn: "Tools"
    },
    {
      questionZh: "在晶圓廠生產排程行話中，工程師所稱的「Split (實驗分批)」是指何種作業流程？",
      questionEn: "In wafer fab dispatch jargon, what operational action does a \"Split\" lot instruction represent?",
      optionsZh: ["把晶圓沿中線切成兩半","把一批拆開做不同條件","取消整批生產並報廢","手動搬運晶圓盒"],
      optionsEn: ["Physically sawing a wafer in half","Dividing a lot to compare recipes","Canceling the production order","Manually hand-carrying the carrier"],
      answer: 1,
      explanationZh: "Split 是晶圓廠最常見的工程實驗手法，把同一個 Lot（通常 25 片）分成多個子批次，套用不同條件 (DOE)，例如 5 片 A 條件、5 片 B 條件，後續再合併 (Merge) 比對實驗結果。",
      explanationEn: "A Split separates a 25-wafer carrier into DOE groups to test varied recipe parameters under identical substrate and previous-step conditions.",
      sectionZh: "晶圓與批次",
      sectionEn: "Wafers and lots"
    },
    {
      questionZh: "在晶圓廠交接與機台異常處置行話中，工程師常說的「把機台 Down 下來並上 Hold Lot」，其真實的現場作業意義為何？",
      questionEn: "In semiconductor fab floor jargon, what is the precise operational protocol when an engineer declares: \"Down the tool and put lots on Hold\"?",
      optionsZh: ["將機台推倒並報廢所有晶圓","將機台停止進料並鎖住可疑批次","給機台灌水降溫並讓產線人員放假","將機台轉速加快兩倍以沖銷產能"],
      optionsEn: ["Physically knocking down the tool and trashing wafers","Stopping the tool and locking suspect lots","Flooding the chamber with cold water and sending staff home","Doubling machine speed to recover throughput"],
      answer: 1,
      explanationZh: "這是晶圓廠標準防堵隔離程序：Down 機把設備標記為非生產 (Unscheduled Down) 並暫停進料，避免產生更多異常品，Hold Lot 將可疑批次在製造執行系統 (MES) 鎖住禁止過帳，等待工程抽檢與處置。",
      explanationEn: "This standard containment procedure sets the machine status to unscheduled down in CIM and locks suspect lots in MES to prevent defective material from progressing downstream.",
      sectionZh: "機台",
      sectionEn: "Tools"
    }
  ],

  'app-reading': [
    {
      questionZh: "被譽為「半導體聖經」的《Physics of Semiconductor Devices》，作者是誰？",
      questionEn: "Who is the author of the authoritative semiconductor engineering bible \"Physics of Semiconductor Devices\"?",
      optionsZh: ["高登·摩爾 (Gordon Moore)","施敏 (Simon M. Sze)","安迪·葛洛夫 (Andy Grove)","羅伯特·諾伊斯 (Robert Noyce)"],
      optionsEn: ["Gordon Moore","Simon M. Sze","Andy Grove","Robert Noyce"],
      answer: 1,
      explanationZh: "施敏 (Simon M. Sze) 博士所著《Physics of Semiconductor Devices》被公認為全球半導體元件物理最權威的經典著作。",
      explanationEn: "Dr. Simon M. Sze authored \"Physics of Semiconductor Devices\", universally regarded as the gold-standard semiconductor bible.",
      sectionZh: "元件物理",
      sectionEn: "Device physics"
    },
    {
      questionZh: "想知道車用積體電路要通過哪些可靠度驗證，應該查哪一份標準？",
      questionEn: "Which standard covers the reliability qualification of automotive integrated circuits?",
      optionsZh: ["AEC-Q100","ISO 14644-1","SEMI E10","J-STD-020"],
      optionsEn: ["AEC-Q100","ISO 14644-1","SEMI E10","J-STD-020"],
      answer: 0,
      explanationZh: "AEC-Q100 是車用積體電路的可靠度驗證。ISO 14644-1 是潔淨室等級，SEMI E10 是設備狀態與可用率，J-STD-020 是封裝的濕度敏感等級。",
      explanationEn: "AEC-Q100 covers reliability qualification of automotive ICs. ISO 14644-1 is for cleanroom classes, SEMI E10 for equipment states and availability, and J-STD-020 for package moisture sensitivity levels.",
      sectionZh: "產業標準",
      sectionEn: "Industry standards"
    },
    {
      questionZh: "想追蹤最新的電晶體與元件技術，應該優先看哪一個研討會的論文？",
      questionEn: "Which conference should you follow first for the latest transistor and device technology?",
      optionsZh: ["IEEE IEDM","IEEE ECTC","IEEE IRPS","ISTFA"],
      optionsEn: ["IEEE IEDM","IEEE ECTC","IEEE IRPS","ISTFA"],
      answer: 0,
      explanationZh: "IEDM 的主題是電晶體與元件技術。ECTC 是封裝技術，IRPS 是可靠度物理，ISTFA 是測試與故障分析。",
      explanationEn: "IEDM covers transistor and device technology. ECTC covers packaging, IRPS covers reliability physics, and ISTFA covers testing and failure analysis.",
      sectionZh: "研討會",
      sectionEn: "Conferences"
    },
    {
      questionZh: "書單裡 2014 年那篇 Row Hammer 論文，揭露的是哪一種現象？",
      questionEn: "What effect does the 2014 Row Hammer paper on the reading list describe?",
      optionsZh: ["反覆存取一列，會讓相鄰列的位元翻轉","反覆抹寫同一個區塊，會讓它提早損壞報廢","長時間不通電，會讓記憶單元流失電荷","宇宙射線打中晶片，會讓個別位元翻轉"],
      optionsEn: ["Accessing one row repeatedly flips bits in nearby rows","Erasing one block repeatedly makes it wear out early","Leaving a chip unpowered lets its cells lose their charge","Cosmic rays striking a chip can flip individual bits in it"],
      answer: 0,
      explanationZh: "論文標題的意思是「不必存取，就能翻轉記憶體中的位元」。反覆開啟同一列，相鄰列的電荷會加速流失，資料因此出錯。",
      explanationEn: "The title, “Flipping Bits in Memory Without Accessing Them”, says it: repeatedly opening one row makes neighboring rows lose charge faster, which corrupts their data.",
      sectionZh: "記憶體與韌體",
      sectionEn: "Memory and firmware"
    }
  ]
};

/**
 * 8 大工程修煉領域分類與題庫掌握度對應 (Stage 13 / Rounds 61-65)
 */
export const DOMAIN_MASTERY_CATEGORIES = {
  materials: {
    id: 'materials',
    nameZh: '晶圓基板與材料物理',
    nameEn: 'Wafer Materials & Substrate Physics',
    chapters: ['ch00', 'ch03', 'app-glossary']
  },
  cleanroom_fab: {
    id: 'cleanroom_fab',
    nameZh: '廠務設施與無塵室自動化',
    nameEn: 'Cleanroom Facilities & Automation',
    chapters: ['ch01', 'ch18', 'ch23', 'app-jargon']
  },
  physics_transistor: {
    id: 'physics_transistor',
    nameZh: '固態物理與先進電晶體',
    nameEn: 'Solid-State Physics & Advanced Transistors',
    chapters: ['ch02', 'ch12', 'ch14']
  },
  litho_pattern: {
    id: 'litho_pattern',
    nameZh: '微影曝光與圖形轉移',
    nameEn: 'Photolithography & Pattern Transfer',
    chapters: ['ch04', 'ch10']
  },
  thinfilm_plasma: {
    id: 'thinfilm_plasma',
    nameZh: '薄膜沉積、蝕刻與平坦化',
    nameEn: 'Thin Film, Etch, Implant & CMP',
    chapters: ['ch05', 'ch06', 'ch07', 'ch08', 'ch09']
  },
  memory_integration: {
    id: 'memory_integration',
    nameZh: '記憶體架構與 CMOS 整合',
    nameEn: 'Memory Technologies & CMOS Integration',
    chapters: ['ch11', 'ch13', 'ch24']
  },
  metrology_yield: {
    id: 'metrology_yield',
    nameZh: '計量檢測、良率分析與 SPC',
    nameEn: 'Metrology, Yield & SPC Analytics',
    chapters: ['ch15', 'ch16', 'ch17', 'ch19']
  },
  packaging_reliability: {
    id: 'packaging_reliability',
    nameZh: '先進封裝、測試與可靠度',
    nameEn: 'Advanced Packaging & Reliability',
    chapters: ['ch20', 'ch21', 'ch22', 'app-reading']
  }
};
