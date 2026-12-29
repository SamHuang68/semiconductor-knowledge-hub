/**
 * ocap-data.js
 * 晶圓廠異常反應處置程序 (Out-of-Control Action Plan, OCAP) 決策樹資料庫
 * 涵蓋全站 25 章正文與 3 篇附錄之標準異常觸發、緊急防堵 (Containment)、根因分析 (RCA) 與處置決策流程
 * drill 是演練模式的章節專屬選項，28 章都要有；正確答案預設取自 steps，步驟寫得太籠統的階段另寫 optimal
 */
export const OCAP_TREES = {
  "ch00": {
    "id": "ch00",
    "titleZh": "晶圓全景出貨外觀與劃線區缺陷 OCAP",
    "titleEn": "Wafer Outgoing Visual & Scribe Line Defect OCAP",
    "triggerZh": "出貨全檢 AOI 檢出晶圓邊緣碎裂 (Bevel Chipping) 或劃線區金屬刮痕 (Scratch) > 5 處。",
    "triggerEn": "Automated optical inspection flags edge bevel chipping or scribe line scratches > 5 counts.",
    "containmentZh": "全數凍結該批次 (Lot Hold)，停止出貨包裝並將該 FOUP 移至專用隔離區。",
    "containmentEn": "Execute immediate lot hold; isolate FOUP from automated pack line to quarantine bay.",
    "rcaZh": "查核晶圓搬運機械手臂（Robot End-Effector）真空吸力感測器與傳輸導軌同軸度。",
    "rcaEn": "Inspect robot end-effector vacuum sensor logs and transfer rail mechanical alignment.",
    "dispositionZh": "邊緣崩裂未侵入 Active Area 且 WAT 測試全綠者，放行轉次級封裝；若裂紋貫穿 Active Die 則判定報廢。",
    "dispositionEn": "Release to non-critical assembly if cracks avoid active die; scrap if cracks breach active circuits.",
    "steps": [
      {
        "step": 1,
        "type": "trigger",
        "textZh": "AOI 檢出晶圓邊界崩角 > 100µm",
        "textEn": "AOI flags edge chipping > 100µm"
      },
      {
        "step": 2,
        "type": "hold",
        "textZh": "MES 系統鎖定全批 25 片晶圓",
        "textEn": "MES lot-hold on all 25 wafers"
      },
      {
        "step": 3,
        "type": "investigate",
        "textZh": "調取機械手臂真空軌跡與震動記錄",
        "textEn": "Review end-effector vibration logs"
      },
      {
        "step": 4,
        "type": "decision",
        "textZh": "評估裂紋是否蔓延至晶粒工作區？",
        "textEn": "Check if cracks breach active area"
      },
      {
        "step": 5,
        "type": "action",
        "textZh": "侵入：局部報廢並調整夾爪；未侵入：監控放行",
        "textEn": "Breached: Scrap & recalibrate; Intact: Pass with alert"
      }
    ],
    "preventionZh": "每週執行機械手臂接觸力感測校正，於 SECS/GEM 增設機械手臂異常震動互鎖。",
    "preventionEn": "Weekly robot end-effector force calibration and interlock on abnormal vibration signatures.",
    "drill": {
      "containment": {
        "optimal": {
          "labelZh": "鎖定全批 25 片晶圓，停止包裝出貨",
          "labelEn": "Hold all 25 wafers and stop packing and shipment",
          "feedbackZh": "處置精準：同一盒晶圓走過同一條搬運路徑，整批停住才能逐片檢查。",
          "feedbackEn": "Correct containment: the whole box took the same path, so hold it all and inspect each wafer."
        },
        "premature": {
          "labelZh": "只挑出有崩角的晶圓，其餘照原排程包裝出貨",
          "labelEn": "Pull only the chipped wafers and pack the rest as scheduled",
          "feedbackZh": "同一盒晶圓經過同一支手臂，其他片可能有還沒檢出的裂紋。要整批鎖住，逐片檢查後再決定。",
          "feedbackEn": "Every wafer in the box went through the same robot, so others may carry cracks not yet found. Hold the whole lot and inspect each wafer first."
        },
        "hardstop": {
          "labelZh": "出貨區所有搬運手臂一起停用，等全部校正完",
          "labelEn": "Take every transfer robot in the shipping area offline until all are recalibrated",
          "feedbackZh": "目前的證據只指向這一批走過的搬運路徑。停用其他手臂不會多得到線索，卻讓整區出不了貨。",
          "feedbackEn": "The evidence points only to the path this lot took. Stopping the other robots adds no clue and halts shipping."
        }
      },
      "investigation": {
        "optimal": {
          "labelZh": "調取搬運手臂的真空與震動紀錄",
          "labelEn": "Review the transfer robot's vacuum and vibration logs",
          "feedbackZh": "排查有效：紀錄能指出手臂在哪一段撞到晶圓，不用先拆機。",
          "feedbackEn": "Effective: the logs show where the robot hit the wafer without taking it apart."
        },
        "premature": {
          "labelZh": "放寬 AOI 的崩角判定門檻，看警報還會不會出現",
          "labelEn": "Relax the AOI chipping threshold and see whether the alarm returns",
          "feedbackZh": "放寬門檻只是讓警報不響。手臂若還在撞晶圓，崩角會繼續發生，而且不再有人知道。",
          "feedbackEn": "A looser threshold only silences the alarm. If the robot still hits wafers, chipping continues and nobody is told."
        },
        "hardstop": {
          "labelZh": "直接更換整支機械手臂，再看崩角有沒有消失",
          "labelEn": "Replace the whole robot arm and see whether the chipping stops",
          "feedbackZh": "真空與震動紀錄不用拆機就能查。原因若是導軌偏移，換了手臂還是會撞。",
          "feedbackEn": "Vacuum and vibration logs can be read without taking anything apart. If the rail is misaligned, a new arm will hit wafers too."
        }
      },
      "decision": {
        "optimal": {
          "labelZh": "看裂紋末端停在密封環外還是環內",
          "labelEn": "See whether the crack tip stops outside or inside the die seal ring",
          "feedbackZh": "判斷有依據：密封環是保護電路的邊界，要看裂紋末端停在哪裡，不是看崩角有多大。",
          "feedbackEn": "Sound basis: the seal ring is the boundary that protects the circuit. What matters is where the crack ends, not how large the chip looks."
        },
        "premature": {
          "labelZh": "晶粒正面看不出裂紋，出貨電性測試也通過，就當作沒有侵入",
          "labelEn": "No crack is visible from the front and the electrical test passes, so treat the dies as intact",
          "feedbackZh": "裂紋可能在表面底下延伸，正面看不到。後面的切割與封裝應力會讓它繼續長。",
          "feedbackEn": "A crack can run below the surface where the front view misses it. Dicing and packaging stress will make it grow."
        },
        "hardstop": {
          "labelZh": "只要有崩角，整批 25 片全部判廢",
          "labelEn": "Scrap all 25 wafers because chipping was found",
          "feedbackZh": "崩角在晶圓邊緣，多數晶粒沒有受影響。沒有逐片檢查就判廢，會丟掉已經做完全部製程的好晶粒。",
          "feedbackEn": "Chipping sits at the wafer edge and most dies are untouched. Scrapping without inspection throws away finished good dies."
        }
      },
      "disposition": {
        "optimal": {
          "labelZh": "裂紋侵入的晶粒判廢，其餘加監控註記放行；兩種情況都先校正手臂",
          "labelEn": "Scrap dies the crack has reached and release the rest with an alert; correct the robot in both cases",
          "feedbackZh": "處置正確：產品依裂紋位置決定，搬運路徑也修好，下一批才不會再撞出崩角。",
          "feedbackEn": "Correct: crack position decides the product, and fixing the transfer path keeps the next lot from being chipped."
        },
        "premature": {
          "labelZh": "剔除受損晶粒就出貨，夾爪和手臂等下次保養再一起調整",
          "labelEn": "Remove the damaged dies, ship, and adjust the gripper and robot at the next maintenance",
          "feedbackZh": "原因還在搬運路徑上。下一批晶圓經過同一支手臂，會再撞出新的崩角。",
          "feedbackEn": "The cause is still in the transfer path. The next lot through the same robot will be chipped again."
        },
        "hardstop": {
          "labelZh": "整批留置三個月，沒有客訴再出貨",
          "labelEn": "Hold the whole lot for three months and ship if no complaint arrives",
          "feedbackZh": "裂紋沒有侵入、電性也合格的晶粒，加上監控註記就能放行。沒有出貨也不會有客訴，等待得不到新的證據。",
          "feedbackEn": "Dies that the crack has not reached and that pass electrical test can go out with an alert. Nothing shipped means no complaints, so waiting adds no evidence."
        }
      }
    }
  },
  "ch01": {
    "id": "ch01",
    "titleZh": "無塵室落塵微粒超標與正壓喪失 OCAP",
    "titleEn": "Cleanroom Airborne Particle Spike & Pressure Drop OCAP",
    "triggerZh": "無塵室粒子計數器 (Particle Counter) 0.1µm 微粒連續 3 次超過 Class 10 上限 (10 counts/ft³)。",
    "triggerEn": "Aerosol particle counter reports 0.1µm counts > 10/ft³ for 3 consecutive intervals.",
    "containmentZh": "立即暫停該 Bay 區所有敞開式站點作業，機台負載口 (Load Port) 全面關閉並鎖定 FOUP。",
    "containmentEn": "Halt all exposed operations in bay; seal tool load ports and freeze wafer FOUP doors.",
    "rcaZh": "排查天花板 FFU 濾網風速、高架地板回風氣流流向，確認是否有外部未更衣人員或施工震動。",
    "rcaEn": "Inspect ceiling FFU airflow velocity, perforated raised floor drafts, and maintenance logs.",
    "dispositionZh": "微粒回落至 1 count/ft³ 並經乾淨氮氣置換 2 小時後重啟；敞開晶圓需送清洗機台 RCA-1 洗淨。",
    "dispositionEn": "Resume bay after particle purge to < 1 count/ft³; reroute exposed lots to RCA-1 wet clean.",
    "steps": [
      {
        "step": 1,
        "type": "trigger",
        "textZh": "粒子監控感測器閃爍紅燈超標",
        "textEn": "Particle counter alarms red status"
      },
      {
        "step": 2,
        "type": "hold",
        "textZh": "廣播通報並閉鎖該 Bay 機台門扉",
        "textEn": "Broadcast warning & lock bay doors"
      },
      {
        "step": 3,
        "type": "investigate",
        "textZh": "煙霧筆測試層流 (Laminar Flow) 是否紊亂",
        "textEn": "Smoke pencil test for laminar turbulence"
      },
      {
        "step": 4,
        "type": "decision",
        "textZh": "FFU 濾網破損或馬達故障？",
        "textEn": "Damaged HEPA filter or motor fault?"
      },
      {
        "step": 5,
        "type": "action",
        "textZh": "更換濾網、正壓恢復、受測批送洗後放行",
        "textEn": "Replace filter, restore pressure, clean & release"
      }
    ],
    "preventionZh": "建立 FFU 濾網壓差微感測預警系統，出入口人員風淋室 (Air Shower) 強制加裝靜電除塵檢測。",
    "preventionEn": "Install differential pressure sensors across FFUs; enforce ESD checks at personnel air showers.",
    "drill": {
      "containment": {
        "premature": {
          "labelZh": "先把粒子計數器歸零，再等三個取樣區間確認是不是誤報",
          "labelEn": "Zero the particle counter and wait three more intervals to rule out a false alarm",
          "feedbackZh": "計數器可以之後再查。它已經連續 3 次超標，等待的這段時間，敞開的 FOUP 與負載口還在落塵。",
          "feedbackEn": "The counter can be checked later. It has already failed three intervals in a row, and open FOUPs and load ports keep collecting particles while you wait."
        },
        "hardstop": {
          "labelZh": "全廠停止派工，等微粒來源查清楚再一起恢復",
          "labelEn": "Stop dispatch across the whole fab until the particle source is known",
          "feedbackZh": "警報只指向這個 Bay。其他區的計數與氣流正常，全廠停工不會減少這裡的污染，卻讓所有產品延誤。",
          "feedbackEn": "The alarm points to this bay only. Stopping bays with normal counts and airflow does nothing for the contamination here and delays every product."
        }
      },
      "investigation": {
        "premature": {
          "labelZh": "派人進 Bay 擦拭機台與地板，計數一降就恢復作業",
          "labelEn": "Send people in to wipe tools and floors, then resume as soon as counts drop",
          "feedbackZh": "擦拭只清掉已經落下的微粒。氣流若還是亂的，微粒會再回來，而且人員走動本身就會揚塵。",
          "feedbackEn": "Wiping removes only what has already settled. If the airflow is still disturbed the particles return, and people moving around raise more of them."
        },
        "hardstop": {
          "labelZh": "先把整個 Bay 的 FFU 濾網全部換新，再回頭測氣流",
          "labelEn": "Replace every FFU filter in the bay first, then test the airflow",
          "feedbackZh": "濾網可能要換，但不是現在。還沒測氣流就不知道是哪一台、是不是濾網的問題；拆換又要停風、開天花板，會再帶來落塵。",
          "feedbackEn": "A filter may need replacing, but not yet. Without an airflow test you do not know which unit failed or whether the filter is at fault, and opening the ceiling releases more particles."
        }
      },
      "decision": {
        "optimal": {
          "labelZh": "量測可疑 FFU 的出風速與濾網下游微粒：微粒穿過濾網就是破損，風速掉下來先查馬達",
          "labelEn": "Measure outlet velocity and downstream particles at the suspect FFU: particles passing the filter mean damage, a velocity drop points to the motor first",
          "feedbackZh": "判斷有依據：兩種故障的處置不同，一個換濾網，一個修馬達，要靠量測結果才分得出來。",
          "feedbackEn": "Sound basis: the two faults need different repairs, a new filter or a motor fix, and only the measurements tell them apart."
        },
        "premature": {
          "labelZh": "計數器已經回到上限以下，判定是暫時現象，直接恢復作業",
          "labelEn": "Counts are back under the limit, so treat it as a passing event and resume",
          "feedbackZh": "停止作業後，計數本來就會下降，不代表氣流已經恢復。故障還在，一開門生產就會再超標。",
          "feedbackEn": "Counts fall whenever work stops. That does not show the airflow has recovered, and the limit will be exceeded again once production restarts."
        },
        "hardstop": {
          "labelZh": "不分故障種類，把這段時間在 Bay 內的晶圓全部判廢",
          "labelEn": "Scrap every wafer that was in the bay, whatever the fault was",
          "feedbackZh": "關在 FOUP 裡的晶圓沒有暴露；敞開過的可以送 RCA-1 洗淨再檢查，不必先判廢。",
          "feedbackEn": "Wafers sealed in FOUPs were never exposed, and exposed wafers can go through an RCA-1 clean and inspection first."
        }
      },
      "disposition": {
        "premature": {
          "labelZh": "濾網換好、正壓一恢復就開門生產，敞開過的批次照原排程往下走",
          "labelEn": "Reopen as soon as the filter is replaced and pressure returns, and send exposed lots on as scheduled",
          "feedbackZh": "太早了。正壓恢復後，還要等微粒回落到 1 count/ft³ 並置換 2 小時；敞開過的晶圓表面已有落塵，要先洗淨。",
          "feedbackEn": "Too early. After pressure returns, counts must fall to 1 count/ft³ with a 2-hour purge, and exposed wafers already carry particles that need cleaning."
        },
        "hardstop": {
          "labelZh": "計數已回到 1 count/ft³、也置換滿 2 小時，仍把整個 Bay 封閉一週觀察",
          "labelEn": "Keep the bay closed for a week even though counts are at 1 count/ft³ and the 2-hour purge is done",
          "feedbackZh": "重啟條件都達到了。繼續封閉不會多得到證據，之後的觀察可以靠計數器連續監測。",
          "feedbackEn": "The restart conditions are met. Staying closed adds no evidence; continuous particle monitoring covers the follow-up."
        }
      }
    }
  },
  "ch02": {
    "id": "ch02",
    "titleZh": "固態物理通道載子移動率與漏電異常 OCAP",
    "titleEn": "Carrier Mobility Degradation & Junction Leakage OCAP",
    "triggerZh": "WAT 測試晶粒次臨界擺幅 SS > 95 mV/dec，或接面逆向漏電流 Ileak > 10⁻¹⁰ A/µm。",
    "triggerEn": "WAT measures subthreshold swing SS > 95 mV/dec or junction leakage > 10⁻¹⁰ A/µm.",
    "containmentZh": "鎖定同批次磊晶與退火製程批次，暫停後續金屬化製程。",
    "containmentEn": "Hold current lot and freeze related epitaxy & spike annealing runs pending analysis.",
    "rcaZh": "進行二次離子質譜 (SIMS) 雜質深度剖面分析，排查通道內是否有過量氧或重金屬污染。",
    "rcaEn": "Run SIMS depth profiling to detect oxygen precipitates or metallic contamination in channel.",
    "dispositionZh": "若為活化不足，在金屬化之前可評估補一次短時間高溫退火；若為重金屬穿透則判定全批報廢。",
    "dispositionEn": "If activation is incomplete, consider a short high-temperature anneal before metallization; scrap if deep-level metal traps detected.",
    "steps": [
      {
        "step": 1,
        "type": "trigger",
        "textZh": "WAT 測試晶體載子遷移率衰退 > 25%",
        "textEn": "WAT flags mobility degradation > 25%"
      },
      {
        "step": 2,
        "type": "hold",
        "textZh": "阻斷後段金屬化 (BEOL) 流水線",
        "textEn": "Halt dispatch to BEOL metallization"
      },
      {
        "step": 3,
        "type": "investigate",
        "textZh": "SIMS 深度分析與高解析 TEM 晶格觀測",
        "textEn": "Run SIMS profiling & HR-TEM imaging"
      },
      {
        "step": 4,
        "type": "decision",
        "textZh": "介面陷阱過多或雜質擴散？",
        "textEn": "Interface traps vs dopant diffusion?"
      },
      {
        "step": 5,
        "type": "action",
        "textZh": "修復退火製程配方；無法補救者報廢",
        "textEn": "Tune annealing recipe; scrap non-recoverable"
      }
    ],
    "preventionZh": "在熱處理製程前段增設 ICP-MS 表面金屬離子快篩，定期檢驗長晶高純矽原料純度。",
    "preventionEn": "In-line ICP-MS metallic screening before thermal steps; enforce 11N polysilicon feed stock QA.",
    "drill": {
      "containment": {
        "optimal": {
          "labelZh": "鎖定這一批與同爐的磊晶、退火批次，暫停送往後段金屬化",
          "labelEn": "Hold this lot and the lots that shared its epitaxy and anneal runs, and do not send them to metallization",
          "feedbackZh": "處置精準：做完金屬化就不能再用高溫退火補救，要趁現在停住。",
          "feedbackEn": "Correct containment: once metallized, wafers can no longer take a high-temperature repair anneal, so stop now."
        },
        "premature": {
          "labelZh": "讓這一批先做完金屬化，等晶圓測試結果再判斷",
          "labelEn": "Finish metallization on this lot first and judge from the wafer test",
          "feedbackZh": "銅導線與低介電材料耐不住高溫。做完金屬化，就不能再用高溫退火補救前段的電性。",
          "feedbackEn": "Copper lines and low-k films cannot take high temperature. After metallization, a high-temperature anneal can no longer repair the transistors."
        },
        "hardstop": {
          "labelZh": "所有產品的前段製程一起暫停，逐台檢查磊晶與退火機",
          "labelEn": "Pause front-end processing for every product and check each epitaxy and anneal tool",
          "feedbackZh": "異常只出現在這一批走過的機台。先鎖住相關批次，不必停掉沒有異常的產品。",
          "feedbackEn": "The problem appears only on the tools this lot used. Hold the related lots; other products show no fault."
        }
      },
      "investigation": {
        "optimal": {
          "labelZh": "用 SIMS 看雜質深度分布，再用 TEM 看晶格與介面",
          "labelEn": "Use SIMS for the dopant depth profile and TEM for the crystal and interface",
          "feedbackZh": "排查有效：雜質分布、金屬污染、晶格與介面都看過，才能把可能的原因分開。",
          "feedbackEn": "Effective: checking the dopant profile, metal contamination, crystal and interface separates the possible causes."
        },
        "premature": {
          "labelZh": "直接提高退火溫度，把遷移率補回來",
          "labelEn": "Raise the anneal temperature to bring mobility back",
          "feedbackZh": "還不知道原因就加溫很危險。如果是雜質擴散過度，溫度越高接面越深，漏電會更大。",
          "feedbackEn": "Heating before the cause is known is risky. If dopants have already diffused too far, more heat deepens the junction and raises leakage."
        },
        "hardstop": {
          "labelZh": "先把退火機的加熱燈管全部換新，再看數據",
          "labelEn": "Replace all the heating lamps in the anneal tool before looking at data",
          "feedbackZh": "SIMS 與 TEM 可以先分辨是雜質、晶格還是介面的問題。沒有證據就換零件，停機久又可能換錯。",
          "feedbackEn": "SIMS and TEM can first tell whether dopants, crystal damage or the interface is at fault. Replacing parts without evidence costs time and may miss the cause."
        }
      },
      "decision": {
        "optimal": {
          "labelZh": "對照雜質分布與次臨界擺幅，分辨是擴散還是介面陷阱",
          "labelEn": "Compare the dopant profile with the subthreshold swing to tell diffusion from interface traps",
          "feedbackZh": "判斷有依據：雜質分布變深就是擴散；分布正常而擺幅變差，偏向介面陷阱。兩種要修的步驟不同。",
          "feedbackEn": "Sound basis: a deeper dopant profile means diffusion, while a normal profile with a worse swing suggests interface traps. The two need different fixes."
        },
        "premature": {
          "labelZh": "遷移率下降多半和介面有關，先假設是介面陷阱，直接安排退火修補",
          "labelEn": "Mobility loss usually comes from the interface, so assume interface traps and schedule a repair anneal at once",
          "feedbackZh": "退火可以減少介面陷阱，卻會讓已經過度擴散的雜質跑得更遠。猜錯方向，晶圓就救不回來。",
          "feedbackEn": "Annealing can reduce interface traps, but it pushes dopants that have diffused too far even further. A wrong guess ruins the wafers."
        },
        "hardstop": {
          "labelZh": "兩種原因都已經傷到電晶體，為了不影響後面的產品，整批判廢",
          "labelEn": "Either cause has already damaged the transistors, so scrap the lot to protect later products",
          "feedbackZh": "介面陷阱有機會用低溫氫氣退火改善，活化不足也可能在金屬化前補退火。沒有分辨就判廢，會丟掉救得回來的晶圓。",
          "feedbackEn": "Interface traps may improve with a low-temperature hydrogen anneal, and poor activation may be fixed by another anneal before metallization. Scrapping without telling them apart loses recoverable wafers."
        }
      },
      "disposition": {
        "optimal": {
          "labelZh": "依原因修正退火配方並用控片確認；雜質擴散過深或有重金屬污染的判廢",
          "labelEn": "Correct the anneal recipe for the cause and confirm on monitors; scrap wafers with over-diffused dopants or heavy metals",
          "feedbackZh": "處置正確：介面陷阱與活化不足可以評估補退火；雜質已經擴散過深或有重金屬污染，就救不回來。",
          "feedbackEn": "Correct: interface traps and poor activation may be repaired by an anneal. Dopants that diffused too far and heavy-metal contamination cannot be undone."
        },
        "premature": {
          "labelZh": "新的退火配方調好了，為了趕上進度，直接套用到所有在製品",
          "labelEn": "The new anneal recipe is ready, so apply it to all work in progress right away to catch up",
          "feedbackZh": "新配方要先用控片確認。多加的熱會累積到整個流程的熱預算，可能讓原本正常的批次也偏移。",
          "feedbackEn": "Confirm the new recipe on monitor wafers first. The added heat counts against the thermal budget and may shift lots that were fine."
        },
        "hardstop": {
          "labelZh": "退火機先停用一個月觀察，再恢復派工",
          "labelEn": "Keep the anneal tool offline for a month of observation before dispatch",
          "feedbackZh": "控片的電性一合格，就證明配方有效。停著不跑不會有新數據，應該恢復派工，再用後續批次的 WAT 追蹤。",
          "feedbackEn": "Once monitors pass electrical test, the recipe is proven. An idle tool gives no new data; return it to dispatch and follow up with WAT."
        }
      }
    }
  },
  "ch03": {
    "id": "ch03",
    "titleZh": "柴氏長晶氧含量偏高與差排缺陷 OCAP",
    "titleEn": "CZ Ingot Oxygen Contamination & Dislocation OCAP",
    "triggerZh": "FTIR 傅立葉紅外光譜量測矽晶圓間隙氧含量 Oi > 1.2×10¹⁸ atoms/cm³。",
    "triggerEn": "FTIR spectroscopy measures interstitial oxygen Oi > 1.2×10¹⁸ atoms/cm³.",
    "containmentZh": "阻斷該長晶爐同批矽棒（Ingot）切片派工，抽驗相鄰晶圓之微缺陷 (BMD)。",
    "containmentEn": "Halt slicing of matching ingot; inspect bulk micro-defect (BMD) levels on neighboring wafers.",
    "rcaZh": "檢查石英坩堝轉速、氬氣排氣流量與橫向磁場 (MCZ) 強度是否衰退。",
    "rcaEn": "Verify quartz crucible rotation speed, argon purge flow, and MCZ magnetic field strength.",
    "dispositionZh": "氧含量偏高但均勻者，降規調配至對內部吸雜 (IG) 要求較高之 DRAM 產品線；嚴重者回爐重熔。",
    "dispositionEn": "Reroute to DRAM lines requiring strong internal gettering; remelt if severe precipitation occurs.",
    "steps": [
      {
        "step": 1,
        "type": "trigger",
        "textZh": "FTIR 警報間隙氧 Oi 超過管制線",
        "textEn": "FTIR alarms interstitial oxygen Oi UCL"
      },
      {
        "step": 2,
        "type": "hold",
        "textZh": "鎖定矽棒流水號，暫停滾圓切片",
        "textEn": "Hold ingot ID, stop grinding & wire saw"
      },
      {
        "step": 3,
        "type": "investigate",
        "textZh": "檢查長晶爐磁場與坩堝侵蝕深度",
        "textEn": "Inspect MCZ magnet coils & crucible erosion"
      },
      {
        "step": 4,
        "type": "decision",
        "textZh": "是否具備足夠吸雜餘裕？",
        "textEn": "Does wafer retain safe gettering margin?"
      },
      {
        "step": 5,
        "type": "action",
        "textZh": "調整產品分流或退回多晶矽熔融重抽",
        "textEn": "Reroute product tier or remelt in CZ furnace"
      }
    ],
    "preventionZh": "導入超導磁場 Czochralski (MCZ) 系統，抑制熱對流；石英坩堝使用壽命到期強制更換。",
    "preventionEn": "Standardize superconducting MCZ thermal dampening; enforce mandatory quartz crucible lifespan limits.",
    "drill": {
      "containment": {
        "optimal": {
          "labelZh": "鎖定這根矽棒與同一座爐的批次，暫停切片",
          "labelEn": "Hold this ingot and others from the same furnace, and stop slicing",
          "feedbackZh": "處置精準：切片前還能沿著矽棒分段量測，不會浪費後面的加工。",
          "feedbackEn": "Correct containment: before slicing, oxygen can still be measured along the ingot, so no later work is wasted."
        },
        "premature": {
          "labelZh": "先照常切片，等做成晶圓後再逐片量氧含量",
          "labelEn": "Slice as usual and measure oxygen on each finished wafer",
          "feedbackZh": "切片前就能沿著矽棒分段量測。先切再量，後面研磨與拋光的成本會花在不能用的晶圓上。",
          "feedbackEn": "Oxygen can be measured along the ingot before slicing. Slicing first spends grinding and polishing on wafers that may be unusable."
        },
        "hardstop": {
          "labelZh": "長晶區所有爐子一起停止拉晶",
          "labelEn": "Stop crystal pulling in every furnace",
          "feedbackZh": "氧含量偏高只出現在這座爐的矽棒。拉到一半的矽棒中途停下，往往整根都不能用。",
          "feedbackEn": "High oxygen was found only in this furnace. Stopping a crystal halfway often ruins the whole ingot."
        }
      },
      "investigation": {
        "optimal": {
          "labelZh": "檢查長晶爐的磁場強度與坩堝侵蝕深度",
          "labelEn": "Check the furnace's magnetic field strength and the crucible erosion depth",
          "feedbackZh": "排查有效：氧來自石英坩堝，磁場會影響有多少氧進到晶體，兩項都要查。",
          "feedbackEn": "Effective: oxygen comes from the quartz crucible and the magnetic field affects how much reaches the crystal, so check both."
        },
        "premature": {
          "labelZh": "直接調低坩堝轉速，拉下一根矽棒看看",
          "labelEn": "Lower the crucible rotation and pull the next ingot to see",
          "feedbackZh": "坩堝轉速只是其中一個因素。磁場若已經衰退，單調轉速不一定壓得住氧，又多賠一根矽棒。",
          "feedbackEn": "Crucible rotation is only one factor. If the magnetic field has weakened, changing rotation may not hold oxygen down and costs another ingot."
        },
        "hardstop": {
          "labelZh": "先把整座爐的熱場零件全部換新",
          "labelEn": "Replace all the hot zone parts in the furnace first",
          "feedbackZh": "磁場、氬氣流量與坩堝侵蝕都有紀錄可查。全部換新要重新驗證長晶條件，也看不出是哪一項造成的。",
          "feedbackEn": "Field, argon flow and crucible erosion are all on record. Replacing everything means requalifying the furnace and hides which part was at fault."
        }
      },
      "decision": {
        "optimal": {
          "labelZh": "量氧含量與退火後的氧析出密度，兩項都對照產品規格",
          "labelEn": "Measure oxygen and the precipitate density after a test anneal, and check both against the product specification",
          "feedbackZh": "判斷有依據：氧析出能抓住金屬雜質，但太多會降低晶圓強度，所以要兩項一起對照規格。",
          "feedbackEn": "Sound basis: oxygen precipitates trap metals, but too many weaken the wafer, so both numbers must be checked against the specification."
        },
        "premature": {
          "labelZh": "氧越多，抓住金屬雜質的能力越強，所以直接判定有足夠餘裕",
          "labelEn": "More oxygen traps more metal impurities, so conclude at once that the gettering margin is large enough",
          "feedbackZh": "氧析出過量時，晶圓在高溫製程中容易翹曲和滑移，缺陷也可能出現在元件區。",
          "feedbackEn": "With too many precipitates the wafer warps and slips more easily at high temperature, and defects can appear in the device region."
        },
        "hardstop": {
          "labelZh": "氧含量一超過管制線，整根矽棒報廢",
          "labelEn": "Scrap the whole ingot because oxygen is above the control limit",
          "feedbackZh": "矽棒頭尾的氧含量不同，超過管制線也不等於不能用。分段量測後，合格的部分可以改給其他產品。",
          "feedbackEn": "Oxygen differs from one end of an ingot to the other, and passing a control limit does not mean unusable. Sections that qualify can go to other products."
        }
      },
      "disposition": {
        "optimal": {
          "labelZh": "氧含量均勻的改給需要較強吸雜的產品，析出過量的重熔",
          "labelEn": "Send ingots with uniform oxygen to products that need stronger gettering; remelt those with too much precipitation",
          "feedbackZh": "處置正確：先看均勻度與析出量，再決定改給哪個產品，只有真的不能用的才重熔。",
          "feedbackEn": "Correct: uniformity and precipitation decide which product can use the ingot, and only what is truly unusable is remelted."
        },
        "premature": {
          "labelZh": "改分給其他產品使用，但不附上氧含量資料",
          "labelEn": "Reroute the wafers to another product without passing on the oxygen data",
          "feedbackZh": "下一個使用者要靠氧含量決定熱處理條件。沒有附資料，問題會在他們的高溫製程才出現。",
          "feedbackEn": "The next user sets heat treatment from the oxygen content. Without the data, the problem surfaces in their high-temperature steps."
        },
        "hardstop": {
          "labelZh": "氧含量超過管制線的矽棒一律重熔，不改給其他產品",
          "labelEn": "Remelt every ingot above the control limit and never reroute it",
          "feedbackZh": "氧含量均勻、又符合另一項產品的規格，就不必重熔。重拉一根要再花幾天的爐時。",
          "feedbackEn": "If oxygen is uniform and meets another product's specification, remelting is not needed. Pulling another crystal takes days of furnace time."
        }
      }
    }
  },
  "ch04": {
    "id": "ch04",
    "titleZh": "微影關鍵尺寸 CD 偏移與套刻對準 OCAP",
    "titleEn": "Photolithography CD Bias & Overlay Alignment OCAP",
    "triggerZh": "CD-SEM 量測關鍵尺寸偏離目標值 > 5% 或光學套刻誤差 (Overlay) > 1.5 nm。",
    "triggerEn": "CD-SEM measures CD deviation > 5% or optical overlay error > 1.5 nm.",
    "containmentZh": "立即鎖定當前曝光機台與曝光批次 (Lot Hold)，機台自動切換為檢修狀態。",
    "containmentEn": "Trigger immediate lot hold; transition scanner to offline diagnostics mode.",
    "rcaZh": "排查光罩污染、曝光劑量感測器 (Dose Sensor) 校準、雷射波長穩定性與工件台雷射干涉儀。",
    "rcaEn": "Inspect reticle pellicle, dose sensor calibration, laser stability, and stage interferometer mirrors.",
    "dispositionZh": "若未進行蝕刻，一律執行光阻剝除重工 (Rework Strip & Recoat)；若已進入蝕刻則判定局部報廢。",
    "dispositionEn": "Un-etched wafers route to photoresist strip and recoat rework; etched wafers scrap.",
    "steps": [
      {
        "step": 1,
        "type": "trigger",
        "textZh": "CD-SEM 檢測線寬超出 ±1.2nm 上下限",
        "textEn": "CD-SEM detects CD outside ±1.2nm limit"
      },
      {
        "step": 2,
        "type": "hold",
        "textZh": "全自動停線 (E-Stop) 並通報黃光工程師",
        "textEn": "E-stop scanner dispatch & alert photo PE"
      },
      {
        "step": 3,
        "type": "investigate",
        "textZh": "量測光罩穿透率與晶圓平坦度對焦圖",
        "textEn": "Measure reticle transmission & wafer focus map"
      },
      {
        "step": 4,
        "type": "decision",
        "textZh": "晶圓是否已過蝕刻反應腔？",
        "textEn": "Has wafer undergone dry etch?"
      },
      {
        "step": 5,
        "type": "action",
        "textZh": "未蝕刻：電漿去阻洗淨重照；已蝕刻：判廢",
        "textEn": "Pre-etch: Ash & rework; Post-etch: Scrap"
      }
    ],
    "preventionZh": "每 50 批強制執行自動光罩自檢 (Pellicle Inspection)，並以 APC 閉迴路自動微調曝光能量。",
    "preventionEn": "Enforce reticle pellicle inspection every 50 lots; apply APC closed-loop dose/focus feedback.",
    "drill": {
      "containment": {
        "premature": {
          "labelZh": "先重測這一批的 CD，結果出來以前曝光機照常跑下一批",
          "labelEn": "Remeasure CD on this lot and let the scanner run the next lot meanwhile",
          "feedbackZh": "重測可以做，但要先鎖批停派。等結果的時間裡，同一台曝光機可能又多做了幾批偏移的晶圓。",
          "feedbackEn": "Remeasuring is fine once the lot is held and dispatch is stopped. While you wait, the same scanner may expose several more lots off target."
        },
        "hardstop": {
          "labelZh": "黃光區所有曝光機一起停機，逐台重新校準",
          "labelEn": "Take every scanner in the bay offline and recalibrate them one by one",
          "feedbackZh": "超限的是這一台與這一批，其他曝光機沒有異常的證據。全部停機會堵住整條線最忙的一站。",
          "feedbackEn": "Only this scanner and this lot are out of limits. Stopping the others without evidence blocks the busiest step in the line."
        }
      },
      "investigation": {
        "premature": {
          "labelZh": "直接調整曝光劑量，把 CD 拉回目標值再繼續生產",
          "labelEn": "Adjust the exposure dose to bring CD back to target and carry on",
          "feedbackZh": "劑量可以把平均 CD 補回來，卻也蓋住光罩污染或對焦偏移。原因還在，可用的製程窗口反而變小。",
          "feedbackEn": "Dose can pull the average CD back, but it hides reticle contamination or a focus shift. The cause remains and the usable process window shrinks."
        },
        "hardstop": {
          "labelZh": "先拆下投影鏡組送原廠檢修，再判斷原因",
          "labelEn": "Remove the projection optics for vendor service before looking for the cause",
          "feedbackZh": "光罩穿透率、劑量感測器與對焦圖都可以在機上先查。先拆鏡組停機很久，裝回去還要重新驗機。",
          "feedbackEn": "Reticle transmission, the dose sensor and the focus map can all be checked on the tool. Pulling the optics means long downtime and full requalification."
        }
      },
      "decision": {
        "optimal": {
          "labelZh": "查 MES 的站點紀錄：還沒進蝕刻，圖形只在光阻上，可以去除重做；已經蝕刻，尺寸已轉到下層",
          "labelEn": "Check the lot history in MES: before etch the pattern exists only in resist and can be stripped; after etch the CD is already in the layer below",
          "feedbackZh": "判斷有依據：圖形還在光阻上就能重工，轉進下層膜之後，重新曝光也改不回來。",
          "feedbackEn": "Sound basis: a pattern in resist can be reworked. Once it is in the underlying film, another exposure cannot bring it back."
        },
        "premature": {
          "labelZh": "偏差不大，先送去蝕刻，再用蝕刻時間把 CD 補回來",
          "labelEn": "The deviation is small, so send the lot to etch and correct CD with etch time",
          "feedbackZh": "蝕刻補償要用事先驗證過的條件。超限的批次先往下送，等於把還能重工的晶圓變成只能判廢。",
          "feedbackEn": "Etch compensation needs conditions qualified beforehand. Sending an out-of-limit lot onward turns reworkable wafers into scrap."
        },
        "hardstop": {
          "labelZh": "不看做到哪一站，整批先判廢，重新投片",
          "labelEn": "Scrap the whole lot and restart, whatever step it has reached",
          "feedbackZh": "還沒蝕刻的晶圓只要去除光阻就能重做。沒查站點就判廢，前面所有製程的成本都白費了。",
          "feedbackEn": "Wafers that have not been etched only need a resist strip. Scrapping them without checking wastes every earlier step."
        }
      },
      "disposition": {
        "premature": {
          "labelZh": "去除光阻重照之後直接送蝕刻，不再量 CD 與套刻",
          "labelEn": "Strip and re-expose, then go straight to etch without measuring CD and overlay again",
          "feedbackZh": "重工後 CD 與套刻都要重新量測。原因若沒有排除，第二次曝光會偏在同一個地方，蝕刻後就沒有機會了。",
          "feedbackEn": "CD and overlay must be measured again after rework. If the cause is still there, the second exposure is off in the same way, and etch removes the last chance to fix it."
        },
        "hardstop": {
          "labelZh": "重工後 CD 與套刻都合格，仍把曝光機留在離線狀態，等下次保養",
          "labelEn": "Leave the scanner offline until the next maintenance even though the reworked lot passes CD and overlay",
          "feedbackZh": "原因已排除、量測也合格，就可以恢復派工。曝光機多停一天，前後站的排隊都會變長。",
          "feedbackEn": "With the cause removed and the measurements in limits, the scanner can return to dispatch. Each extra day offline lengthens every queue around it."
        }
      }
    }
  },
  "ch05": {
    "id": "ch05",
    "titleZh": "薄膜沉積膜厚不均勻度與顆粒異物 OCAP",
    "titleEn": "Thin Film Thickness Non-Uniformity & Particle OCAP",
    "triggerZh": "橢圓偏光儀量測薄膜厚度非均勻度 (NU%) > 2.5% 或光學表面檢出微粒 > 15 顆。",
    "triggerEn": "Ellipsometer measures non-uniformity > 2.5% or particle counter detects > 15 adders.",
    "containmentZh": "鎖定沉積腔體 (Chamber Lockout)，暫停所有排程批次進入該腔體。",
    "containmentEn": "Lock down process chamber; pause automated lot dispatch to affected module.",
    "rcaZh": "檢查氣體分流頭 (Showerhead) 噴孔是否堵塞、RF 阻抗匹配電容值與加熱吸盤溫度場。",
    "rcaEn": "Inspect gas showerhead orifice fouling, RF impedance match, and heater pedestal thermal distribution.",
    "dispositionZh": "若膜厚不足可追加同配方沉積微調；若膜厚過厚且為氧化層可 CMP 微拋修整；若顆粒超標送清洗。",
    "dispositionEn": "If thin, run recipe top-up; if thick, CMP touch-up planarization; if particles, wet clean.",
    "steps": [
      {
        "step": 1,
        "type": "trigger",
        "textZh": "光學量測膜厚多點測量均勻度失真",
        "textEn": "Multi-point ellipsometry flags poor uniformity"
      },
      {
        "step": 2,
        "type": "hold",
        "textZh": "腔體鎖定，切換測試 Dummy 晶圓",
        "textEn": "Lock chamber, load bare dummy wafer"
      },
      {
        "step": 3,
        "type": "investigate",
        "textZh": "執行腔體乾式電漿潔淨 (Chamber Clean)",
        "textEn": "Execute NF3 in-situ chamber plasma clean"
      },
      {
        "step": 4,
        "type": "decision",
        "textZh": "Dummy 晶圓量測是否回到規格內？",
        "textEn": "Does dummy wafer meet baseline spec?"
      },
      {
        "step": 5,
        "type": "action",
        "textZh": "合格：解鎖放行；不合格：破真空換蓮蓬頭",
        "textEn": "Passed: Release; Failed: Vent chamber & swap part"
      }
    ],
    "preventionZh": "設定 RF 射頻累積放電小時預防保養閥值 (RF Hour PM)，定期原位 NF3 電漿潔淨腔壁。",
    "preventionEn": "Implement RF hour accumulation thresholds for in-situ NF3 plasma chamber clean cycles.",
    "drill": {
      "containment": {
        "premature": {
          "labelZh": "讓已經排進來的兩批先做完，再鎖腔體換 Dummy 晶圓",
          "labelEn": "Finish the two lots already queued, then lock the chamber and load a dummy wafer",
          "feedbackZh": "順序反了。均勻度已經失真，先做完的這兩批也會一起超規；要先鎖腔體，再用 Dummy 確認。",
          "feedbackEn": "The order is reversed. Uniformity is already off, so those two lots would fail as well. Lock the chamber first, then check with a dummy wafer."
        },
        "hardstop": {
          "labelZh": "同一機台的其他腔體也一起鎖住，等這個腔體修好",
          "labelEn": "Lock the other chambers on the same tool too until this one is repaired",
          "feedbackZh": "異常出在這個腔體。其他腔體各有自己的量測紀錄，確認正常就能繼續生產。",
          "feedbackEn": "The fault is in this chamber. The others have their own measurements and can keep running once those are confirmed normal."
        }
      },
      "investigation": {
        "premature": {
          "labelZh": "先把沉積時間拉長，讓最薄的地方也達到目標厚度",
          "labelEn": "Lengthen the deposition so that even the thinnest area reaches the target",
          "feedbackZh": "拉長時間只會讓整片一起變厚，片內的厚薄差還在，最厚的地方會更超出規格。",
          "feedbackEn": "More time makes the whole wafer thicker. The variation across the wafer stays, and the thickest area moves further out of spec."
        },
        "hardstop": {
          "labelZh": "先破真空更換蓮蓬頭，再看均勻度有沒有回來",
          "labelEn": "Vent the chamber and replace the showerhead first, then see whether uniformity returns",
          "feedbackZh": "蓮蓬頭可能要換，但要等乾式潔淨與 Dummy 量測不合格之後。先破真空要重新抽真空與暖機，也分不出是沉積物還是零件造成的。",
          "feedbackEn": "The showerhead may need replacing, but only after the dry clean and dummy check fail. Venting first costs pump-down and warm-up time, and you cannot tell residue from a bad part."
        }
      },
      "decision": {
        "optimal": {
          "labelZh": "量 Dummy 晶圓的多點膜厚與微粒數，兩項都回到規格內才算通過",
          "labelEn": "Measure multi-point thickness and particle count on the dummy wafer, and pass it only if both are in spec",
          "feedbackZh": "判斷有依據：觸發條件有均勻度與微粒兩項，只看其中一項會放過另一項。",
          "feedbackEn": "Sound basis: the trigger covers both uniformity and particles, so checking only one of them can let the other through."
        },
        "premature": {
          "labelZh": "看 Dummy 晶圓的平均厚度達到目標值，就判定通過",
          "labelEn": "Pass it once the average thickness on the dummy wafer reaches the target",
          "feedbackZh": "平均厚度正確，邊緣與中心仍可能一厚一薄。這次的異常是均勻度，平均值看不出來。",
          "feedbackEn": "The average can be right while the edge and center still differ. This excursion is about uniformity, which an average hides."
        },
        "hardstop": {
          "labelZh": "不等 Dummy 晶圓量測，直接當作不合格，安排開腔",
          "labelEn": "Treat it as a failure without waiting for the dummy measurement and schedule a chamber opening",
          "feedbackZh": "乾式潔淨可能已經解決問題。少了這次量測，等於多付一次開腔與復機的時間。",
          "feedbackEn": "The dry clean may already have fixed it. Skipping one measurement costs an unnecessary opening and recovery."
        }
      },
      "disposition": {
        "premature": {
          "labelZh": "Dummy 晶圓不合格，但先解鎖跑產品，蓮蓬頭等下次保養再換",
          "labelEn": "The dummy wafer failed, but unlock for production and replace the showerhead at the next maintenance",
          "feedbackZh": "不合格就代表原因還在。先解鎖，接下來每一片產品都會帶著同樣的厚薄差。",
          "feedbackEn": "A failed check means the cause is still there. Every product wafer run after unlocking will carry the same variation."
        },
        "hardstop": {
          "labelZh": "Dummy 晶圓已合格，先前受影響的產品批仍全部判廢",
          "labelEn": "Scrap all affected product lots even though the dummy wafer now passes",
          "feedbackZh": "要逐批判定：膜太薄可以追加沉積，過厚的氧化層可以用 CMP 修整，微粒超標可以送清洗。",
          "feedbackEn": "Judge lot by lot: thin film can be topped up, thick oxide can be trimmed by CMP, and particles can be cleaned off."
        }
      }
    }
  },
  "ch06": {
    "id": "ch06",
    "titleZh": "電漿蝕刻深度不足與微觀負載效應 OCAP",
    "titleEn": "Plasma Etch Under-Etch & Micro-Loading OCAP",
    "triggerZh": "光學發射光譜 (OES) 終點偵測失效，或階梯輪廓儀測得蝕刻深度偏低 > 8%。",
    "triggerEn": "Optical Emission Spectroscopy (OES) endpoint detection fails or depth is > 8% shallow.",
    "containmentZh": "產線自動截停後續批次進入該蝕刻槽，鎖定當前批晶圓並標記重工屬性。",
    "containmentEn": "Halt downstream lots; lock current lot in MES with rework classification.",
    "rcaZh": "分析 OES 特徵波長信號強度、靜電吸盤氦氣背冷壓力洩漏率與渦輪分子泵閥門開度。",
    "rcaEn": "Analyze OES spectral intensity, ESC backside helium leak rate, and throttle valve angle.",
    "dispositionZh": "若為蝕刻不足 (Under-etch) 且光阻未損耗殆盡，可計算時間追加二次修補蝕刻；若過蝕刻則判定報廢。",
    "dispositionEn": "If under-etched with photoresist intact, run trimmed touch-up etch; if over-etched, scrap.",
    "steps": [
      {
        "step": 1,
        "type": "trigger",
        "textZh": "OES 終點判讀訊噪比異常或逾時未降",
        "textEn": "OES endpoint timeout or abnormal SNR"
      },
      {
        "step": 2,
        "type": "hold",
        "textZh": "機台發出 Audible Alarm 並凍結傳輸",
        "textEn": "Audible tool alarm & transfer interlock"
      },
      {
        "step": 3,
        "type": "investigate",
        "textZh": "檢查反應氣體質量流量控制器 (MFC)",
        "textEn": "Verify gas MFC mass flow calibrations"
      },
      {
        "step": 4,
        "type": "decision",
        "textZh": "光阻厚度是否仍具備蝕刻耐受餘量？",
        "textEn": "Does remaining photoresist have etch margin?"
      },
      {
        "step": 5,
        "type": "action",
        "textZh": "有餘量：微調參數二次補刻；無餘量：判廢",
        "textEn": "Margin exists: Touch-up etch; Exhausted: Scrap"
      }
    ],
    "preventionZh": "導入雙光譜多頻 OES 演算法防止單一光譜漂移，靜電吸盤加裝實時氦氣微洩漏警示器。",
    "preventionEn": "Multi-wavelength OES algorithm preventing false endpoints; real-time backside He leak monitor.",
    "drill": {
      "containment": {
        "premature": {
          "labelZh": "改成固定時間蝕刻，讓後面的批次先跑完",
          "labelEn": "Switch to a fixed etch time and let the queued lots finish",
          "feedbackZh": "終點訊號失效時改用固定時間，等於不知道有沒有蝕刻到底就繼續跑。要先凍結傳輸，鎖住這一批。",
          "feedbackEn": "With no endpoint signal, a fixed time means running without knowing whether the etch is complete. Freeze transfer and hold the lot first."
        },
        "hardstop": {
          "labelZh": "蝕刻區所有機台一起停機，等終點偵測的原廠人員到場",
          "labelEn": "Stop every etch tool in the bay until the endpoint vendor arrives",
          "feedbackZh": "終點異常只出現在這個腔體。其他機台的訊號正常，沒有理由一起停。",
          "feedbackEn": "The endpoint fault is on this chamber only. The other tools have normal signals and no reason to stop."
        }
      },
      "investigation": {
        "premature": {
          "labelZh": "把終點判讀的門檻調低，讓這次的訊號能通過",
          "labelEn": "Lower the endpoint threshold so that this signal passes",
          "feedbackZh": "調低門檻只是讓警報不響。蝕刻速率若真的變慢，晶圓還是沒有蝕刻到底。",
          "feedbackEn": "A lower threshold only silences the alarm. If the etch rate has really dropped, the wafers are still under-etched."
        },
        "hardstop": {
          "labelZh": "先開腔更換靜電吸盤，再檢查氣體流量",
          "labelEn": "Open the chamber and replace the electrostatic chuck before checking gas flow",
          "feedbackZh": "氣體流量、氦氣背冷洩漏率與終點訊號都有紀錄，不用開腔就能先查。先換零件，停機久又可能換錯。",
          "feedbackEn": "Gas flow, backside helium leak rate and the endpoint trace are all logged and need no chamber opening. Replacing parts first costs downtime and may target the wrong one."
        }
      },
      "decision": {
        "optimal": {
          "labelZh": "量剩餘光阻厚度，和補刻所需時間會消耗的光阻相比，夠用才補刻",
          "labelEn": "Measure the remaining resist and compare it with what the extra etch time will consume; continue only if there is enough",
          "feedbackZh": "判斷有依據：補刻時光阻也會跟著變薄，要兩個數字相比，才知道撐不撐得到蝕刻完成。",
          "feedbackEn": "Sound basis: the resist keeps thinning during the extra etch, so only comparing the two numbers shows whether it will last."
        },
        "premature": {
          "labelZh": "看蝕刻深度差多少就補多少時間，光阻不另外量",
          "labelEn": "Add etch time to match the missing depth and skip the resist measurement",
          "feedbackZh": "光阻若先用完，原本要保護的地方也會被蝕刻到，蝕刻不足就變成無法挽回的損傷。",
          "feedbackEn": "If the resist runs out first, the areas it protects are etched as well, and an under-etch becomes damage that cannot be undone."
        },
        "hardstop": {
          "labelZh": "只要蝕刻深度不足，一律判廢",
          "labelEn": "Scrap every wafer whose etch depth is short",
          "feedbackZh": "蝕刻不足還有補救的機會。光阻若還夠，算好時間就能補刻，不必先判廢。",
          "feedbackEn": "An under-etch can still be recovered. If enough resist remains, a calculated extra etch finishes the job."
        }
      },
      "disposition": {
        "premature": {
          "labelZh": "補刻完直接去除光阻，不先量蝕刻深度",
          "labelEn": "Strip the resist right after the extra etch without measuring depth first",
          "feedbackZh": "去除光阻之後就沒有保護層，發現深度還是不夠也不能再補。要先量深度，合格再去光阻。",
          "feedbackEn": "Once the resist is gone there is no protection for another etch. Measure depth first, then strip when it passes."
        },
        "hardstop": {
          "labelZh": "補刻後深度與線寬都合格，仍把整批無限期留置",
          "labelEn": "Keep the lot on hold indefinitely even though depth and CD pass after the extra etch",
          "feedbackZh": "量測已經符合規格，就可以放行。繼續留置不會讓晶圓更好，只會佔住在製品與交期。",
          "feedbackEn": "The measurements meet spec, so the lot can be released. Holding it longer improves nothing and ties up WIP and delivery."
        }
      }
    }
  },
  "ch07": {
    "id": "ch07",
    "titleZh": "離子佈植束流偏差與晶格非晶化過度 OCAP",
    "titleEn": "Ion Beam Energy Deviation & Over-Amorphization OCAP",
    "triggerZh": "四探針薄層電阻 (Rs) 量測偏離基準線 > 4% 或熱波儀 (Thermal Wave) 晶格損傷超標。",
    "triggerEn": "Four-point probe sheet resistance (Rs) drifts > 4% or thermal wave damage exceeds UCL.",
    "containmentZh": "停機離子佈植機，隔離該機台當日處理之所有晶圓批次。",
    "containmentEn": "Halt implanter; quarantine all lots processed within current shift.",
    "steps": [
      {
        "step": 1,
        "type": "trigger",
        "textZh": "四探針薄層電阻 (Rs) 量測偏離基準線 > 4% 或熱波儀 (Thermal Wave) 晶格損傷超標。",
        "textEn": "Four-point probe sheet resistance (Rs) drifts > 4% or thermal wave damage exceeds UCL."
      },
      {
        "step": 2,
        "type": "hold",
        "textZh": "停機離子佈植機，隔離該機台當日處理之所有晶圓批次。",
        "textEn": "Halt implanter; quarantine all lots processed within current shift."
      },
      {
        "step": 3,
        "type": "investigate",
        "textZh": "查核機台日誌與感測器數據",
        "textEn": "Audit tool logs and sensor traces"
      },
      {
        "step": 4,
        "type": "decision",
        "textZh": "評估是否符合重工或降規放行條件？",
        "textEn": "Assess rework vs scrap criteria"
      },
      {
        "step": 5,
        "type": "action",
        "textZh": "處置執行並更新 FDC 防呆閉鎖",
        "textEn": "Execute disposition & update FDC interlocks"
      }
    ],
    "rcaZh": "排查關鍵機台參數與前道工藝日誌。",
    "rcaEn": "Audit critical tool parameters and upstream process logs.",
    "dispositionZh": "工程師評估重工可行性，不可逆損傷則報廢。",
    "dispositionEn": "PE evaluates rework feasibility; scrap if unrecoverable.",
    "preventionZh": "更新 FDC 故障偵測管制界限，增設防呆互鎖。",
    "preventionEn": "Update FDC control limits and implement automated interlocks.",
    "drill": {
      "containment": {
        "optimal": {
          "labelZh": "停用這台佈植機，並鎖定它上次控片合格後處理過的批次",
          "labelEn": "Take this implanter offline and hold every lot it processed since its last good monitor",
          "feedbackZh": "處置精準：上次控片合格是最後確定正常的時間點，之後的批次都可能偏掉。",
          "feedbackEn": "Correct containment: the last good monitor is the last time the tool was known to be normal, so any later lot may be off."
        },
        "premature": {
          "labelZh": "拿下一批產品再量一次，確認是不是量測誤差",
          "labelEn": "Measure the next product lot to see whether it is a metrology error",
          "feedbackZh": "要確認量測，重新量測同一片或控片就可以。拿下一批來試，等於讓更多晶圓冒著劑量錯誤的風險。",
          "feedbackEn": "To check the metrology, remeasure the same wafer or a monitor. Using the next lot exposes more wafers to a possible dose error."
        },
        "hardstop": {
          "labelZh": "佈植區全部機台停機，本週所有批次一起鎖住",
          "labelEn": "Stop every implanter and hold all lots from this week",
          "feedbackZh": "偏移出現在這台機台。鎖住它上次控片合格後的批次就夠了，其他機台的量測沒有異常。",
          "feedbackEn": "The drift is on this tool. Holding its lots since the last good monitor is enough; the other tools measure normally."
        }
      },
      "investigation": {
        "optimal": {
          "labelZh": "比對離子束電流、劑量與實際執行的配方，再查退火溫度",
          "labelEn": "Compare beam current, dose and the recipe that actually ran, then check the anneal temperature",
          "feedbackZh": "排查有效：片電阻同時受佈植劑量與退火活化影響，兩邊都要查，才不會修錯機台。",
          "feedbackEn": "Effective: sheet resistance depends on both implant dose and anneal activation. Checking both keeps you from fixing the wrong tool."
        },
        "premature": {
          "labelZh": "照片電阻偏差的比例，直接加減劑量設定",
          "labelEn": "Scale the dose setting by the sheet resistance error",
          "feedbackZh": "偏差如果來自退火溫度，改劑量會讓兩個參數都錯，下一批偏得更遠。",
          "feedbackEn": "If the error comes from the anneal, changing the dose makes both parameters wrong and the next lot drifts further."
        },
        "hardstop": {
          "labelZh": "先拆下離子源與加速段大修",
          "labelEn": "Overhaul the ion source and the acceleration column first",
          "feedbackZh": "束流、劑量與配方紀錄不用開機台就能看。先大修要停機很久，還要重新驗證每個能量。",
          "feedbackEn": "Beam, dose and recipe records can be read without opening the tool. An overhaul means long downtime and requalifying every energy."
        }
      },
      "decision": {
        "optimal": {
          "labelZh": "分清是單純劑量不足，還是劑量過高、元素或能量錯誤",
          "labelEn": "Tell a dose that is only too low from an overdose, a wrong species or a wrong energy",
          "feedbackZh": "判斷有依據：劑量不足還能評估補佈植；打太多、打錯元素或深度都拿不出來，通常只能報廢。",
          "feedbackEn": "Sound basis: a low dose may be topped up. An overdose, a wrong species or a wrong depth cannot be taken out and usually means scrap."
        },
        "premature": {
          "labelZh": "偏差只有幾個百分點，後面還有電性測試把關，先放行讓它去抓",
          "labelEn": "The error is only a few percent and electrical test still follows, so release the lot and let that test catch it",
          "feedbackZh": "劑量會直接影響臨界電壓與電阻。等到電性測試才發現，已經做完整段製程，不能再補。",
          "feedbackEn": "Dose directly shifts threshold voltage and resistance. By the time electrical test finds it, the whole flow is done and nothing can be added."
        },
        "hardstop": {
          "labelZh": "片電阻已經超限，為了保險，這段期間的批次全部判廢",
          "labelEn": "Sheet resistance is out of limits, so scrap every lot from this period to be safe",
          "feedbackZh": "每一批的偏移程度可能不同，有的根本沒有偏。逐批量測後，劑量不足的還有補救機會。",
          "feedbackEn": "Lots may have drifted by different amounts or not at all. After measuring each one, low-dose lots can still be recovered."
        }
      },
      "disposition": {
        "optimal": {
          "labelZh": "補佈植的批次重新退火並複測片電阻；機台校正後先跑控片",
          "labelEn": "Anneal the topped-up lots again and remeasure sheet resistance; run monitors on the corrected tool first",
          "feedbackZh": "處置正確：產品與機台都要各自用量測證明恢復正常，再放行與派工。",
          "feedbackEn": "Correct: both the product and the tool must be shown normal by measurement before release and dispatch."
        },
        "premature": {
          "labelZh": "補完劑量就送下一站，片電阻等 WAT 再一起看",
          "labelEn": "Send the lot on after the extra implant and check sheet resistance at WAT",
          "feedbackZh": "補佈植也可能補錯。現在複測只要幾分鐘，等到 WAT 才知道就來不及了。",
          "feedbackEn": "The extra implant can be wrong too. Remeasuring now takes minutes; at WAT it is too late."
        },
        "hardstop": {
          "labelZh": "機台校正後先限跑工程批一個月，再恢復生產產品",
          "labelEn": "After calibration, run only engineering lots for a month before returning to product",
          "feedbackZh": "控片連續合格，就證明劑量回到規格。再限制一個月，產品會塞在佈植站前面。",
          "feedbackEn": "Monitors that pass repeatedly show the dose is back in specification. Another month of limits only builds a queue at implant."
        }
      }
    }
  },
  "ch08": {
    "id": "ch08",
    "titleZh": "化學機械研磨微刮痕與平坦度凹陷 OCAP",
    "titleEn": "CMP Micro-Scratch & Dishing/Erosion OCAP",
    "triggerZh": "暗場表面檢測機檢出密集同心圓微刮痕 (Micro-scratches) > 20 條或金屬 Dishing 深度超標。",
    "triggerEn": "Dark-field inspection flags concentric micro-scratches > 20 counts or excessive copper dishing.",
    "steps": [
      {
        "step": 1,
        "type": "trigger",
        "textZh": "暗場表面檢測機檢出密集同心圓微刮痕 (Micro-scratches) > 20 條或金屬 Dishing 深度超標。",
        "textEn": "Dark-field inspection flags concentric micro-scratches > 20 counts or excessive copper dishing."
      },
      {
        "step": 2,
        "type": "hold",
        "textZh": "MES 系統立即鎖定該批號",
        "textEn": "Immediate lot hold via MES"
      },
      {
        "step": 3,
        "type": "investigate",
        "textZh": "查核機台日誌與感測器數據",
        "textEn": "Audit tool logs and sensor traces"
      },
      {
        "step": 4,
        "type": "decision",
        "textZh": "評估是否符合重工或降規放行條件？",
        "textEn": "Assess rework vs scrap criteria"
      },
      {
        "step": 5,
        "type": "action",
        "textZh": "處置執行並更新 FDC 防呆閉鎖",
        "textEn": "Execute disposition & update FDC interlocks"
      }
    ],
    "containmentZh": "MES 系統執行批號凍結 (Lot Hold)，隔離受影響晶圓盒。",
    "containmentEn": "Execute MES lot hold and quarantine affected wafer carriers.",
    "rcaZh": "排查關鍵機台參數與前道工藝日誌。",
    "rcaEn": "Audit critical tool parameters and upstream process logs.",
    "dispositionZh": "工程師評估重工可行性，不可逆損傷則報廢。",
    "dispositionEn": "PE evaluates rework feasibility; scrap if unrecoverable.",
    "preventionZh": "更新 FDC 故障偵測管制界限，增設防呆互鎖。",
    "preventionEn": "Update FDC control limits and implement automated interlocks.",
    "drill": {
      "containment": {
        "optimal": {
          "labelZh": "鎖定該批號，同一組研磨頭與研磨墊停止派工",
          "labelEn": "Hold the lot and stop dispatch to the same polishing head and pad",
          "feedbackZh": "處置精準：刮痕來源很可能還在研磨墊上，停止派工才不會再刮傷下一批。",
          "feedbackEn": "Correct containment: the scratch source is probably still on the pad, so stopping dispatch protects the next lot."
        },
        "premature": {
          "labelZh": "先把這一批送去清洗，看刮痕數會不會下降",
          "labelEn": "Send the lot to cleaning and see whether the scratch count drops",
          "feedbackZh": "清洗能帶走微粒，修不了刮痕。這段時間，同一片研磨墊還在刮後面的晶圓。",
          "feedbackEn": "Cleaning removes particles but cannot repair scratches. Meanwhile the same pad keeps scratching wafers."
        },
        "hardstop": {
          "labelZh": "所有研磨機台停機，研磨液管路全面更換",
          "labelEn": "Stop every polisher and replace all the slurry lines",
          "feedbackZh": "異常只在這台機台檢出。先看其他機台的刮痕數，沒有異常就不必停。",
          "feedbackEn": "Scratches were found on this tool only. Check the counts on the others; without a fault there is no reason to stop them."
        }
      },
      "investigation": {
        "optimal": {
          "labelZh": "分析刮痕末端的顆粒，並查過濾器與修整碟",
          "labelEn": "Analyze particles at the scratch ends and check the filter and conditioner",
          "feedbackZh": "排查有效：殘留的是研磨液顆粒還是鑽石碎屑，會直接指出是過濾器還是修整碟的問題。",
          "feedbackEn": "Effective: whether the residue is slurry or diamond debris points directly to the filter or the conditioner."
        },
        "premature": {
          "labelZh": "刮痕多半是研磨墊老化造成的，換一片新的就恢復生產",
          "labelEn": "Scratches usually come from a worn pad, so fit a new one and resume production",
          "feedbackZh": "刮痕也可能來自研磨液的大顆粒或脫落的鑽石。只換研磨墊，新的墊子很快又會夾進硬顆粒。",
          "feedbackEn": "Scratches may also come from large slurry particles or a lost diamond. A new pad will soon trap hard particles again."
        },
        "hardstop": {
          "labelZh": "把整套研磨液供應系統排空，重新配製",
          "labelEn": "Drain the whole slurry supply and mix it again",
          "feedbackZh": "供應系統同時供給多台機台，其他機台沒有刮痕，問題多半在這台的末端。先查過濾器就好。",
          "feedbackEn": "The supply feeds several tools and the others show no scratches, so the fault is probably at this tool. Check its filter first."
        }
      },
      "decision": {
        "optimal": {
          "labelZh": "量刮痕深度與剩餘膜厚，看補磨夠不夠",
          "labelEn": "Measure scratch depth and remaining film to see whether rework is possible",
          "feedbackZh": "判斷有依據：補磨會再磨掉一層。磨得掉刮痕、又不低於膜厚下限，才能重工。",
          "feedbackEn": "Sound basis: rework removes more film. It is possible only if polishing clears the scratch and still leaves enough film."
        },
        "premature": {
          "labelZh": "刮痕看起來很淺，下一層薄膜會把它填平，直接往下做",
          "labelEn": "The scratches look shallow and the next film will fill them, so carry on to the next layer",
          "feedbackZh": "很淺的刮痕也可能在下一層填進金屬，變成相鄰導線之間的短路。",
          "feedbackEn": "Even a shallow scratch can fill with metal in the next layer and short neighboring lines."
        },
        "hardstop": {
          "labelZh": "只要有刮痕，整批判廢",
          "labelEn": "Scrap the whole lot because scratches were found",
          "feedbackZh": "膜厚如果還有餘量，輕微補磨就能去掉刮痕。沒有量測就判廢，太早了。",
          "feedbackEn": "If there is film to spare, a light polish can remove the scratches. Scrapping before measuring is too early."
        }
      },
      "disposition": {
        "optimal": {
          "labelZh": "補磨後複測刮痕、膜厚與碟化；換件後先用控片確認",
          "labelEn": "Recheck scratches, film thickness and dishing after rework; confirm the replaced parts on monitors",
          "feedbackZh": "處置正確：補磨會改變膜厚與碟化，三項都要量；機台也要用控片證明不再刮傷。",
          "feedbackEn": "Correct: rework changes thickness and dishing, so measure all three, and use monitors to show the tool no longer scratches."
        },
        "premature": {
          "labelZh": "補磨後只看刮痕數，合格就放行，膜厚和碟化等下一層再量",
          "labelEn": "Check only the scratch count after rework, release if it passes, and measure thickness and dishing at the next layer",
          "feedbackZh": "刮痕不見了，膜厚可能也不夠了。導線變薄會讓電阻升高，要一起量。",
          "feedbackEn": "The scratches may be gone and so may the film. Thinner lines raise resistance, so measure thickness as well."
        },
        "hardstop": {
          "labelZh": "等年度保養全面檢查後，再恢復這台研磨機",
          "labelEn": "Return this polisher only after the full annual maintenance",
          "feedbackZh": "控片的刮痕與膜厚一合格，復機的證據就夠了。研磨站停久了，後段每一層都要排隊。",
          "feedbackEn": "Once monitors pass on scratches and thickness, the evidence for restart is there. A long stop at polishing makes every back-end layer wait."
        }
      }
    }
  },
  "ch09": {
    "id": "ch09",
    "titleZh": "晶圓清洗化學品濃度失衡與水痕殘留 OCAP",
    "titleEn": "Wet Chemical Bath Depletion & Watermark OCAP",
    "triggerZh": "滴定分析 SC-1 藥液過氧化氫濃度不足或 Marangoni 乾燥後檢出乾燥水痕 (Watermark)。",
    "triggerEn": "In-line titration reports H2O2 depletion in SC-1 or watermark defects found post-dry.",
    "steps": [
      {
        "step": 1,
        "type": "trigger",
        "textZh": "滴定分析 SC-1 藥液過氧化氫濃度不足或 Marangoni 乾燥後檢出乾燥水痕 (Watermark)。",
        "textEn": "In-line titration reports H2O2 depletion in SC-1 or watermark defects found post-dry."
      },
      {
        "step": 2,
        "type": "hold",
        "textZh": "MES 系統立即鎖定該批號",
        "textEn": "Immediate lot hold via MES"
      },
      {
        "step": 3,
        "type": "investigate",
        "textZh": "查核機台日誌與感測器數據",
        "textEn": "Audit tool logs and sensor traces"
      },
      {
        "step": 4,
        "type": "decision",
        "textZh": "評估是否符合重工或降規放行條件？",
        "textEn": "Assess rework vs scrap criteria"
      },
      {
        "step": 5,
        "type": "action",
        "textZh": "處置執行並更新 FDC 防呆閉鎖",
        "textEn": "Execute disposition & update FDC interlocks"
      }
    ],
    "containmentZh": "MES 系統執行批號凍結 (Lot Hold)，隔離受影響晶圓盒。",
    "containmentEn": "Execute MES lot hold and quarantine affected wafer carriers.",
    "rcaZh": "排查關鍵機台參數與前道工藝日誌。",
    "rcaEn": "Audit critical tool parameters and upstream process logs.",
    "dispositionZh": "工程師評估重工可行性，不可逆損傷則報廢。",
    "dispositionEn": "PE evaluates rework feasibility; scrap if unrecoverable.",
    "preventionZh": "更新 FDC 故障偵測管制界限，增設防呆互鎖。",
    "preventionEn": "Update FDC control limits and implement automated interlocks.",
    "drill": {
      "containment": {
        "optimal": {
          "labelZh": "鎖定該批號，這一槽藥液與乾燥單元停止進片",
          "labelEn": "Hold the lot and stop feeding this bath and its dryer",
          "feedbackZh": "處置精準：藥液與乾燥都可能有問題，兩個都停，才不會再洗壞下一批。",
          "feedbackEn": "Correct containment: either the bath or the dryer may be at fault, so stop both before another lot goes in."
        },
        "premature": {
          "labelZh": "直接補加雙氧水，讓槽內的批次繼續洗",
          "labelEn": "Top up the hydrogen peroxide and keep washing the lot in the bath",
          "feedbackZh": "雙氧水不足時，氨水會直接侵蝕矽表面，讓表面變粗。要先停止進片，確認濃度再說。",
          "feedbackEn": "When peroxide runs low, ammonia attacks the silicon surface and roughens it. Stop feeding wafers and confirm the concentration first."
        },
        "hardstop": {
          "labelZh": "全廠濕式清洗機台停機，全部換酸",
          "labelEn": "Stop every wet bench in the fab and change all the chemicals",
          "feedbackZh": "其他槽的滴定結果正常。全部換酸要停很久，清洗又是每個模組都要用的站。",
          "feedbackEn": "The other baths titrate normally. Changing them all takes long, and every module depends on cleaning."
        }
      },
      "investigation": {
        "optimal": {
          "labelZh": "分開查：藥液看滴定紀錄，水痕看乾燥的流量",
          "labelEn": "Check separately: titration records for the bath, drying flow for the watermarks",
          "feedbackZh": "排查有效：濃度與水痕是兩個不同的來源，要分開查，才知道該修藥液還是乾燥。",
          "feedbackEn": "Effective: concentration and watermarks have different sources. Checking them separately shows whether to fix the bath or the dryer."
        },
        "premature": {
          "labelZh": "這一批再洗一次，水痕如果不見，就當作偶發事件結案",
          "labelEn": "Wash the lot again, and if the watermarks are gone, close it as a one-time event",
          "feedbackZh": "乾燥條件沒有改，再洗一次還是會留下水滴，水痕會再長出來。",
          "feedbackEn": "With the drying conditions unchanged, another wash leaves droplets again and the watermarks return."
        },
        "hardstop": {
          "labelZh": "拆下整座乾燥單元送原廠檢修",
          "labelEn": "Send the whole drying unit back to the vendor",
          "feedbackZh": "流量與排氣紀錄可以在線上先查。沒有證據就送修，這台清洗機幾週都不能用。",
          "feedbackEn": "Flow and exhaust records can be checked in place. Sending the unit away without evidence idles the tool for weeks."
        }
      },
      "decision": {
        "optimal": {
          "labelZh": "量剩餘膜厚與表面粗糙度：都在規格內，才有重洗的餘量",
          "labelEn": "Measure the remaining film and surface roughness: rewash only if both are within specification",
          "feedbackZh": "判斷有依據：每洗一次都會吃掉一點薄膜，沒有餘量就不能再洗。",
          "feedbackEn": "Sound basis: every wash removes a little film. Without margin, another wash is not possible."
        },
        "premature": {
          "labelZh": "水痕只有幾微米，比一顆晶粒小得多，直接送去蝕刻",
          "labelEn": "The watermarks are only a few microns, far smaller than a die, so send the lot on to etch",
          "feedbackZh": "水痕是氧化矽，蝕刻時會像遮罩一樣擋住下面的材料，留下一根根微柱。",
          "feedbackEn": "A watermark is silicon oxide. It masks the material below during etch and leaves tiny pillars."
        },
        "hardstop": {
          "labelZh": "出現水痕的晶圓全部判廢",
          "labelEn": "Scrap every wafer with a watermark",
          "feedbackZh": "水痕在蝕刻之前還有機會去除。先看膜厚夠不夠重洗，再決定。",
          "feedbackEn": "Watermarks can still be removed before etch. Check whether there is enough film for another wash first."
        }
      },
      "disposition": {
        "optimal": {
          "labelZh": "重洗後複檢缺陷與膜厚；藥液濃度與乾燥條件都確認後，控片合格才恢復",
          "labelEn": "Recheck defects and film after the rewash; confirm the bath and the drying conditions, then restart only when monitors pass",
          "feedbackZh": "處置正確：產品看缺陷與膜厚，機台看藥液、乾燥與控片，都合格才算恢復。",
          "feedbackEn": "Correct: judge the product by defects and film, and the tool by bath, drying and monitors. Restart only when all pass."
        },
        "premature": {
          "labelZh": "藥液已經換新，雙氧水也剛加過，直接恢復進片，濃度等下次定時滴定再看",
          "labelEn": "The bath is new and the peroxide was just added, so restart now and leave the concentration to the next scheduled titration",
          "feedbackZh": "新配的藥液也可能配錯。不先滴定，等於讓下一批產品去驗證。",
          "feedbackEn": "A fresh bath can be mixed wrong too. Without titration, the next product lot becomes the test."
        },
        "hardstop": {
          "labelZh": "恢復後每一批都停下來，人工滴定合格才進槽",
          "labelEn": "After restart, stop every lot for a manual titration before it enters the bath",
          "feedbackZh": "濃度與控片都合格後，定時滴定加上自動補液就能監控。每批都停，清洗站會變成瓶頸。",
          "feedbackEn": "Once concentration and monitors pass, scheduled titration with automatic refill is enough. Stopping for each lot turns cleaning into a bottleneck."
        }
      }
    }
  },
  "ch10": {
    "id": "ch10",
    "titleZh": "後段金屬化雙鑲嵌孔洞填補空泡 OCAP",
    "titleEn": "BEOL Metallization Voiding & Barrier Breach OCAP",
    "triggerZh": "X-Ray 或聚焦離子束 (FIB) 切片發現雙鑲嵌銅導線介層孔底部有未填滿的空洞 (Void)。",
    "triggerEn": "X-ray or FIB cross-section reveals unfilled voids at the bottom of copper vias.",
    "steps": [
      {
        "step": 1,
        "type": "trigger",
        "textZh": "X-Ray 或聚焦離子束 (FIB) 切片發現雙鑲嵌銅導線介層孔底部有未填滿的空洞 (Void)。",
        "textEn": "X-ray or FIB cross-section reveals unfilled voids at the bottom of copper vias."
      },
      {
        "step": 2,
        "type": "hold",
        "textZh": "MES 系統立即鎖定該批號",
        "textEn": "Immediate lot hold via MES"
      },
      {
        "step": 3,
        "type": "investigate",
        "textZh": "查核機台日誌與感測器數據",
        "textEn": "Audit tool logs and sensor traces"
      },
      {
        "step": 4,
        "type": "decision",
        "textZh": "評估是否符合重工或降規放行條件？",
        "textEn": "Assess rework vs scrap criteria"
      },
      {
        "step": 5,
        "type": "action",
        "textZh": "處置執行並更新 FDC 防呆閉鎖",
        "textEn": "Execute disposition & update FDC interlocks"
      }
    ],
    "containmentZh": "MES 系統執行批號凍結 (Lot Hold)，隔離受影響晶圓盒。",
    "containmentEn": "Execute MES lot hold and quarantine affected wafer carriers.",
    "rcaZh": "排查關鍵機台參數與前道工藝日誌。",
    "rcaEn": "Audit critical tool parameters and upstream process logs.",
    "dispositionZh": "工程師評估重工可行性，不可逆損傷則報廢。",
    "dispositionEn": "PE evaluates rework feasibility; scrap if unrecoverable.",
    "preventionZh": "更新 FDC 故障偵測管制界限，增設防呆互鎖。",
    "preventionEn": "Update FDC control limits and implement automated interlocks.",
    "drill": {
      "containment": {
        "optimal": {
          "labelZh": "鎖定該批號，並找出同一電鍍槽處理過的批次",
          "labelEn": "Hold the lot and find the others plated in the same cell",
          "feedbackZh": "處置精準：填充異常通常來自同一槽，姊妹批也要一起擋住。",
          "feedbackEn": "Correct containment: a fill problem usually comes from one cell, so its sister lots must be stopped too."
        },
        "premature": {
          "labelZh": "只挑出切片的那一片，其餘繼續往上做金屬層",
          "labelEn": "Pull only the sectioned wafer and keep building metal layers on the rest",
          "feedbackZh": "一次切片只看到幾個孔。繼續往上做，成本越來越高，空洞卻埋得更深。",
          "feedbackEn": "One section shows only a few vias. Building on adds cost while the voids get buried deeper."
        },
        "hardstop": {
          "labelZh": "後段金屬化全部停線，等切片報告",
          "labelEn": "Stop all back-end metallization until the section report arrives",
          "feedbackZh": "先停這一槽就好。其他電鍍槽與其他金屬層沒有異常的證據。",
          "feedbackEn": "Stopping this cell is enough. Nothing points to the other cells or metal layers."
        }
      },
      "investigation": {
        "optimal": {
          "labelZh": "從空洞的位置分辨是晶種層還是添加劑的問題",
          "labelEn": "Use the void position to tell a seed layer fault from an additive fault",
          "feedbackZh": "排查有效：孔底的空洞偏向晶種層不連續，中央的空洞偏向添加劑失衡、開口太早封住。",
          "feedbackEn": "Effective: bottom voids suggest a broken seed layer, while center voids suggest unbalanced additives that close the opening too early."
        },
        "premature": {
          "labelZh": "空洞代表銅填得不夠多，提高電鍍電流讓孔快一點填滿",
          "labelEn": "A void means too little copper, so raise the plating current to fill the vias faster",
          "feedbackZh": "電流太大時，開口會比底部長得快，先封住就把空洞留在裡面。",
          "feedbackEn": "At high current the opening grows faster than the bottom. It closes first and traps a void."
        },
        "hardstop": {
          "labelZh": "把整槽電鍍液倒掉，重新配槽",
          "labelEn": "Dump the whole plating bath and mix a new one",
          "feedbackZh": "添加劑可以先取樣分析，濃度不對補加就好。如果是晶種層的問題，換槽也沒有用。",
          "feedbackEn": "Sample the additives first and top them up if needed. If the seed layer is at fault, a new bath changes nothing."
        }
      },
      "decision": {
        "optimal": {
          "labelZh": "量整批通孔鏈的電阻分布：平均與長尾都合格，才考慮放行",
          "labelEn": "Measure via-chain resistance across the lot: consider release only if both the mean and the tail pass",
          "feedbackZh": "判斷有依據：空洞埋在銅裡面，不能重填。要靠電阻的長尾看出少數快要斷的孔。",
          "feedbackEn": "Sound basis: a buried void cannot be refilled. The tail of the resistance distribution shows the few vias close to failing."
        },
        "premature": {
          "labelZh": "通孔鏈目前全部導通，電阻的平均值也在規格內，直接放行",
          "labelEn": "All via chains conduct today and the mean resistance is in specification, so release the lot",
          "feedbackZh": "空洞會在電流與熱應力下長大。出廠時導通，用一段時間後才斷路。",
          "feedbackEn": "Voids grow under current and thermal stress. A via that conducts at shipment can open later in use."
        },
        "hardstop": {
          "labelZh": "切到一個空洞，同一槽的批次全部判廢",
          "labelEn": "Scrap every lot from the cell because one section shows a void",
          "feedbackZh": "一個切片不能代表全部批次。先量電阻分布，合格的晶圓不必陪葬。",
          "feedbackEn": "One section does not represent every lot. Measure resistance first so good wafers are not lost."
        }
      },
      "disposition": {
        "optimal": {
          "labelZh": "電阻合格的抽樣做可靠度測試後才放行，其餘判廢；電鍍修正後切片確認填滿",
          "labelEn": "Release wafers that pass resistance only after a sample reliability test and scrap the rest; confirm full fill by section after the plating fix",
          "feedbackZh": "處置正確：產品看電阻與可靠度，機台看切片，都有證據才結案。",
          "feedbackEn": "Correct: resistance and reliability decide the product, and a section decides the tool. Close only with all of them."
        },
        "premature": {
          "labelZh": "空洞不大，再做一次退火讓銅晶粒長大，把空洞補起來，就不必切片確認了",
          "labelEn": "The voids are small, so anneal once more to grow the copper grains and heal them; then no section is needed to confirm the fill",
          "feedbackZh": "退火會讓銅晶粒長大，不會多出銅來填空洞，應力反而可能讓空洞聚得更大。",
          "feedbackEn": "Annealing grows copper grains but adds no copper. Stress may even gather the voids into larger ones."
        },
        "hardstop": {
          "labelZh": "這座電鍍槽停用到下一季，用其他槽分擔產能",
          "labelEn": "Keep this plating cell offline until next quarter and spread the load over other cells",
          "feedbackZh": "試片一確認填滿，條件就證明有效。恢復派工後，用定期切片與電阻監控就好。",
          "feedbackEn": "Once test wafers show full fill, the conditions are proven. Return the cell and monitor with regular sections and resistance."
        }
      }
    }
  },
  "ch11": {
    "id": "ch11",
    "titleZh": "高溫擴散爐管平坦區溫控失真 OCAP",
    "titleEn": "Thermal Diffusion Furnace Thermal Zone Drift OCAP",
    "triggerZh": "熱電偶 (Thermocouple) 檢出中央平坦區溫度飄移 > 0.5°C 或氧化層厚度跨晶舟梯度超標。",
    "triggerEn": "Profile thermocouple detects flat zone temp drift > 0.5°C or an oxide thickness gradient along the boat.",
    "steps": [
      {
        "step": 1,
        "type": "trigger",
        "textZh": "熱電偶 (Thermocouple) 檢出中央平坦區溫度飄移 > 0.5°C 或氧化層厚度跨晶舟梯度超標。",
        "textEn": "Profile thermocouple detects flat zone temp drift > 0.5°C or an oxide thickness gradient along the boat."
      },
      {
        "step": 2,
        "type": "hold",
        "textZh": "MES 系統立即鎖定該批號",
        "textEn": "Immediate lot hold via MES"
      },
      {
        "step": 3,
        "type": "investigate",
        "textZh": "查核機台日誌與感測器數據",
        "textEn": "Audit tool logs and sensor traces"
      },
      {
        "step": 4,
        "type": "decision",
        "textZh": "評估是否符合重工或降規放行條件？",
        "textEn": "Assess rework vs scrap criteria"
      },
      {
        "step": 5,
        "type": "action",
        "textZh": "處置執行並更新 FDC 防呆閉鎖",
        "textEn": "Execute disposition & update FDC interlocks"
      }
    ],
    "containmentZh": "MES 系統執行批號凍結 (Lot Hold)，隔離受影響晶圓盒。",
    "containmentEn": "Execute MES lot hold and quarantine affected wafer carriers.",
    "rcaZh": "排查關鍵機台參數與前道工藝日誌。",
    "rcaEn": "Audit critical tool parameters and upstream process logs.",
    "dispositionZh": "工程師評估重工可行性，不可逆損傷則報廢。",
    "dispositionEn": "PE evaluates rework feasibility; scrap if unrecoverable.",
    "preventionZh": "更新 FDC 故障偵測管制界限，增設防呆互鎖。",
    "preventionEn": "Update FDC control limits and implement automated interlocks.",
    "drill": {
      "containment": {
        "optimal": {
          "labelZh": "鎖定該批號，這座爐管停止進片",
          "labelEn": "Hold the lot and stop loading this furnace",
          "feedbackZh": "處置精準：一爐可以同時處理上百片晶圓，先停止進片，影響就不會擴大。",
          "feedbackEn": "Correct containment: one run can process over a hundred wafers, so stopping the load limits the damage."
        },
        "premature": {
          "labelZh": "溫度只差一點，先把今天排定的批次跑完",
          "labelEn": "The drift is small, so finish today's scheduled lots",
          "feedbackZh": "爐管一次處理很多片。溫度還在飄就繼續進爐，受影響的晶圓會成倍增加。",
          "feedbackEn": "A furnace processes many wafers at once. Loading more while the temperature drifts multiplies the affected wafers."
        },
        "hardstop": {
          "labelZh": "擴散區所有爐管一起降溫停機",
          "labelEn": "Cool down every furnace in the diffusion area",
          "feedbackZh": "其他爐管的溫度正常。降溫再升溫要花很久，管壁的薄膜還可能剝落成微粒。",
          "feedbackEn": "The other furnaces read normally. Cooling and reheating takes long, and film on the tube walls may flake into particles."
        }
      },
      "investigation": {
        "optimal": {
          "labelZh": "用校正過的熱電偶重測，並和膜厚分布比對",
          "labelEn": "Remeasure with a calibrated thermocouple and compare it with the thickness map",
          "feedbackZh": "排查有效：先分清是溫度真的變了，還是感測器老化，兩種情況的修法相反。",
          "feedbackEn": "Effective: first tell a real temperature change from an aging sensor, because the fixes are opposite."
        },
        "premature": {
          "labelZh": "偏差的方向和大小都知道了，直接改溫度設定補回來",
          "labelEn": "The size and direction of the drift are known, so change the setpoint to cancel it",
          "feedbackZh": "如果是熱電偶老化，爐內溫度其實沒有變。改了設定，反而讓真正的溫度偏掉。",
          "feedbackEn": "If the thermocouple has aged, the furnace itself has not changed. A new setpoint would push the real temperature off."
        },
        "hardstop": {
          "labelZh": "先把整組加熱器換掉",
          "labelEn": "Replace the whole heater assembly first",
          "feedbackZh": "先確認感測器再談換零件。更換加熱器要停機並重新校正整個溫區。",
          "feedbackEn": "Check the sensor before replacing parts. A new heater means downtime and recalibrating every zone."
        }
      },
      "decision": {
        "optimal": {
          "labelZh": "依晶舟位置量氧化層厚度，再看這一層能不能去除重長",
          "labelEn": "Measure oxide thickness by boat position, then check whether this layer may be stripped and regrown",
          "feedbackZh": "判斷有依據：犧牲氧化層可以去除重長；閘極氧化層直接接觸通道，重長要另外評估介面與熱預算。",
          "feedbackEn": "Sound basis: a sacrificial oxide can be stripped and regrown. A gate oxide touches the channel, so regrowth needs its own review of interface and thermal budget."
        },
        "premature": {
          "labelZh": "只量晶舟中央那一片，合格就整爐放行",
          "labelEn": "Measure only the center wafer and release the whole run if it passes",
          "feedbackZh": "異常就是晶舟前後不一樣。中央合格，不代表兩端也合格。",
          "feedbackEn": "The fault is a gradient along the boat. A good center wafer says nothing about the two ends."
        },
        "hardstop": {
          "labelZh": "溫度紀錄已經證明製程失控，不用再量膜厚，整爐晶圓判廢",
          "labelEn": "The temperature log already proves the process was out of control, so scrap the whole run without measuring thickness on any wafer",
          "feedbackZh": "這次溫差造成的厚度差可能還在規格內。量完再決定，才不會一次丟掉上百片。",
          "feedbackEn": "The thickness change from this drift may still be in specification. Measure first instead of losing a hundred wafers at once."
        }
      },
      "disposition": {
        "optimal": {
          "labelZh": "厚度合格的放行，其餘依評估重長或判廢；爐管校正後先跑整舟控片",
          "labelEn": "Release wafers that pass, regrow or scrap the rest as reviewed, and run a full boat of monitors after calibration",
          "feedbackZh": "處置正確：控片要放滿整個晶舟，才能證明前後的溫度都恢復了。",
          "feedbackEn": "Correct: only monitors along the full boat prove that both ends are back to temperature."
        },
        "premature": {
          "labelZh": "熱電偶已經換新，溫度讀值也正常，可以直接放產品進爐",
          "labelEn": "The thermocouple is new and the reading looks normal, so load product straight away",
          "feedbackZh": "新的熱電偶也要校正。沒有先跑控片，就不知道實際膜厚有沒有回到目標。",
          "feedbackEn": "A new thermocouple needs calibration too. Without monitors nobody knows whether the thickness is back on target."
        },
        "hardstop": {
          "labelZh": "爐管校正後改成每爐只放半批，減少風險",
          "labelEn": "Run only half loads after the calibration to reduce the risk",
          "feedbackZh": "控片放滿整舟並且合格，就證明滿載沒有問題。裝載量改變，爐內的氣流與溫度也會不同，又多一個變數。",
          "feedbackEn": "A full boat of passing monitors proves that a full load works. A different load changes gas flow and temperature, which adds another variable."
        }
      }
    }
  },
  "ch12": {
    "id": "ch12",
    "titleZh": "先進 GAA 奈米片通道坍塌與橋接 OCAP",
    "titleEn": "Advanced GAA Nanosheet Sticking & Channel Bridge OCAP",
    "triggerZh": "TEM 橫切面電顯檢測發現矽奈米片通道在釋放蝕刻後發生垂直相黏坍塌 (Channel Sticking)。",
    "triggerEn": "TEM cross-section discovers vertical nanosheet channel sticking or bridge defect post-release.",
    "steps": [
      {
        "step": 1,
        "type": "trigger",
        "textZh": "TEM 橫切面電顯檢測發現矽奈米片通道在釋放蝕刻後發生垂直相黏坍塌 (Channel Sticking)。",
        "textEn": "TEM cross-section discovers vertical nanosheet channel sticking or bridge defect post-release."
      },
      {
        "step": 2,
        "type": "hold",
        "textZh": "MES 系統立即鎖定該批號",
        "textEn": "Immediate lot hold via MES"
      },
      {
        "step": 3,
        "type": "investigate",
        "textZh": "查核機台日誌與感測器數據",
        "textEn": "Audit tool logs and sensor traces"
      },
      {
        "step": 4,
        "type": "decision",
        "textZh": "評估是否符合重工或降規放行條件？",
        "textEn": "Assess rework vs scrap criteria"
      },
      {
        "step": 5,
        "type": "action",
        "textZh": "處置執行並更新 FDC 防呆閉鎖",
        "textEn": "Execute disposition & update FDC interlocks"
      }
    ],
    "containmentZh": "MES 系統執行批號凍結 (Lot Hold)，隔離受影響晶圓盒。",
    "containmentEn": "Execute MES lot hold and quarantine affected wafer carriers.",
    "rcaZh": "排查關鍵機台參數與前道工藝日誌。",
    "rcaEn": "Audit critical tool parameters and upstream process logs.",
    "dispositionZh": "工程師評估重工可行性，不可逆損傷則報廢。",
    "dispositionEn": "PE evaluates rework feasibility; scrap if unrecoverable.",
    "preventionZh": "更新 FDC 故障偵測管制界限，增設防呆互鎖。",
    "preventionEn": "Update FDC control limits and implement automated interlocks.",
    "drill": {
      "containment": {
        "optimal": {
          "labelZh": "鎖定該批號，釋放蝕刻與後面的乾燥單元停止進片",
          "labelEn": "Hold the lot and stop the release etch and the drying step after it",
          "feedbackZh": "處置精準：沾黏發生在釋放或乾燥時，兩站都先停，才不會再有晶圓受損。",
          "feedbackEn": "Correct containment: sticking happens during release or drying, so stop both before more wafers are damaged."
        },
        "premature": {
          "labelZh": "讓這一批先做閘極，靠金屬填進去把奈米片撐開",
          "labelEn": "Go on to the gate and let the metal push the sheets apart",
          "feedbackZh": "片與片黏住之後沒有空隙，閘極材料填不進去，那一段通道就不受控制。",
          "feedbackEn": "Once sheets stick there is no gap for gate material to enter, and that part of the channel is not controlled."
        },
        "hardstop": {
          "labelZh": "所有先進製程的產品全部停線",
          "labelEn": "Stop every advanced-node product",
          "feedbackZh": "只有走過這組機台的批次有風險。其他機台的檢查結果正常，就不必停。",
          "feedbackEn": "Only lots that used these tools are at risk. Others that inspect normally need not stop."
        }
      },
      "investigation": {
        "optimal": {
          "labelZh": "比對沾黏位置、乾燥方式與釋放蝕刻的時間紀錄",
          "labelEn": "Compare where sheets stuck with the drying method and the release etch time",
          "feedbackZh": "排查有效：液體乾燥時的毛細力會把懸空的奈米片拉在一起；蝕刻過久讓片變薄，也更容易彎。",
          "feedbackEn": "Effective: capillary force during drying pulls suspended sheets together, and a long etch thins them so they bend more easily."
        },
        "premature": {
          "labelZh": "縮短釋放蝕刻的時間，馬上再跑一批",
          "labelEn": "Shorten the release etch and run another lot at once",
          "feedbackZh": "時間縮短可能留下沒有去除乾淨的矽鍺，而且乾燥時的毛細力還在。",
          "feedbackEn": "A shorter etch may leave silicon germanium behind, and the capillary force during drying is still there."
        },
        "hardstop": {
          "labelZh": "先重新設計奈米片的層數與間距",
          "labelEn": "Redesign the number and spacing of the sheets first",
          "feedbackZh": "同樣的設計以前沒有沾黏，應該先查製程哪裡變了。改設計要重做光罩與磊晶。",
          "feedbackEn": "The same design did not stick before, so look for what changed in the process. A redesign means new masks and epitaxy."
        }
      },
      "decision": {
        "optimal": {
          "labelZh": "多點切片並用光學量測估計範圍，黏住的不算可重工",
          "labelEn": "Section several sites, estimate the extent optically and do not count stuck sheets as reworkable",
          "feedbackZh": "判斷有依據：黏住的奈米片分不開，能決定的只有哪些晶圓受影響、還剩多少可用。",
          "feedbackEn": "Sound basis: stuck sheets cannot be separated. The only question is which wafers are affected and how much is usable."
        },
        "premature": {
          "labelZh": "只有一個切片點沾黏，其他位置當作正常放行",
          "labelEn": "Only one section shows sticking, so treat the rest as normal and release",
          "feedbackZh": "切片只看到很小的範圍。沾黏常和晶圓位置有關，要多看幾點才知道有沒有擴散。",
          "feedbackEn": "A section covers a tiny area. Sticking often depends on wafer position, so several sites are needed to know its extent."
        },
        "hardstop": {
          "labelZh": "同一週做過釋放蝕刻的批次條件都一樣，為了保險全部一起判廢",
          "labelEn": "Lots etched in the same week shared the same conditions, so scrap them all to be safe",
          "feedbackZh": "沒有證據顯示其他批次也沾黏。先用光學量測篩過，再決定要不要切片。",
          "feedbackEn": "Nothing shows the other lots are affected. Screen them optically, then decide whether to section."
        }
      },
      "disposition": {
        "optimal": {
          "labelZh": "超出規格的晶圓判廢；改用乾式釋放或低表面張力的乾燥，切片確認後再派工",
          "labelEn": "Scrap wafers out of specification; switch to dry release or low-surface-tension drying and confirm by section before dispatch",
          "feedbackZh": "處置正確：不用液體或降低表面張力，都是針對毛細力的對策，而且要用切片證明有效。",
          "feedbackEn": "Correct: avoiding liquid or lowering its surface tension both address the capillary force, and a section proves that it works."
        },
        "premature": {
          "labelZh": "奈米片只是輕輕黏在一起，再送一次濕洗把它們洗開，乾燥後就能繼續往下做",
          "labelEn": "The sheets are only lightly stuck, so free them with another wet clean, dry the wafers and carry on",
          "feedbackZh": "再浸濕一次，就要再乾燥一次。同樣的毛細力會讓更多奈米片黏在一起。",
          "feedbackEn": "Another wet step means another drying step. The same force will make more sheets stick."
        },
        "hardstop": {
          "labelZh": "新條件上線後一天只跑一片，跑滿一個月再恢復正常產量",
          "labelEn": "Run one wafer a day under the new condition for a month before normal output",
          "feedbackZh": "切片與缺陷檢查通過，驗證就完成了，之後照抽樣計畫監控。一天一片無法支撐任何產品的進度。",
          "feedbackEn": "Once section and defect checks pass, validation is complete and a sampling plan can monitor it. One wafer a day cannot support any product."
        }
      }
    }
  },
  "ch13": {
    "id": "ch13",
    "titleZh": "3D NAND 深穿孔傾斜與接觸阻抗異常 OCAP",
    "titleEn": "3D NAND HAR Channel Hole Tilting & Contact Resistance OCAP",
    "triggerZh": "高深寬比 (HAR) 通道孔底部對位偏移 > 3nm，或字元線階梯接觸阻抗劇增 > 30%。",
    "triggerEn": "HAR channel hole bottom misaligns > 3nm or staircase word-line contact resistance surges > 30%.",
    "steps": [
      {
        "step": 1,
        "type": "trigger",
        "textZh": "高深寬比 (HAR) 通道孔底部對位偏移 > 3nm，或字元線階梯接觸阻抗劇增 > 30%。",
        "textEn": "HAR channel hole bottom misaligns > 3nm or staircase word-line contact resistance surges > 30%."
      },
      {
        "step": 2,
        "type": "hold",
        "textZh": "MES 系統立即鎖定該批號",
        "textEn": "Immediate lot hold via MES"
      },
      {
        "step": 3,
        "type": "investigate",
        "textZh": "查核機台日誌與感測器數據",
        "textEn": "Audit tool logs and sensor traces"
      },
      {
        "step": 4,
        "type": "decision",
        "textZh": "評估是否符合重工或降規放行條件？",
        "textEn": "Assess rework vs scrap criteria"
      },
      {
        "step": 5,
        "type": "action",
        "textZh": "處置執行並更新 FDC 防呆閉鎖",
        "textEn": "Execute disposition & update FDC interlocks"
      }
    ],
    "containmentZh": "MES 系統執行批號凍結 (Lot Hold)，隔離受影響晶圓盒。",
    "containmentEn": "Execute MES lot hold and quarantine affected wafer carriers.",
    "rcaZh": "排查關鍵機台參數與前道工藝日誌。",
    "rcaEn": "Audit critical tool parameters and upstream process logs.",
    "dispositionZh": "工程師評估重工可行性，不可逆損傷則報廢。",
    "dispositionEn": "PE evaluates rework feasibility; scrap if unrecoverable.",
    "preventionZh": "更新 FDC 故障偵測管制界限，增設防呆互鎖。",
    "preventionEn": "Update FDC control limits and implement automated interlocks.",
    "drill": {
      "containment": {
        "optimal": {
          "labelZh": "鎖定該批號，做這一層的蝕刻腔體停止派工",
          "labelEn": "Hold the lot and stop dispatch to the chamber that etched this layer",
          "feedbackZh": "處置精準：深孔做歪了不能重來，先停住腔體，才不會再多賠幾批。",
          "feedbackEn": "Correct containment: a tilted deep hole cannot be redone, so stop the chamber before more lots are lost."
        },
        "premature": {
          "labelZh": "先往上堆疊下一段，之後再靠備援區塊補救",
          "labelEn": "Stack the next deck and rely on spare blocks later",
          "feedbackZh": "備援只能換掉少數壞區塊。整片的通道孔都偏移，備援很快就不夠用。",
          "feedbackEn": "Spares replace only a few bad blocks. If channel holes are off across the wafer, they run out quickly."
        },
        "hardstop": {
          "labelZh": "所有記憶體產品停止投片",
          "labelEn": "Stop starting wafers for every memory product",
          "feedbackZh": "異常只出現在這一層與這個腔體。其他產品與其他層的量測沒有問題。",
          "feedbackEn": "The fault is limited to this layer and this chamber. Other products and layers measure normally."
        }
      },
      "investigation": {
        "optimal": {
          "labelZh": "比對孔頂與孔底的偏移分布，再查聚焦環",
          "labelEn": "Map the offset between hole top and bottom, then check the focus ring",
          "feedbackZh": "排查有效：偏移集中在邊緣，代表離子斜著進去，常和聚焦環磨損有關；全面同向偏移才偏向微影。",
          "feedbackEn": "Effective: an offset at the edge means ions arrive at an angle, often from a worn focus ring. A uniform shift points to lithography instead."
        },
        "premature": {
          "labelZh": "對位偏移歸微影負責，直接在曝光加上反方向的補償",
          "labelEn": "Alignment errors belong to lithography, so add an opposite correction at exposure",
          "feedbackZh": "孔如果是蝕刻時歪掉的，移動孔頂只會讓上下兩端都偏，沒有解決傾斜。",
          "feedbackEn": "If the hole tilted during etch, moving its top only shifts both ends. The tilt remains."
        },
        "hardstop": {
          "labelZh": "先把蝕刻腔體的零件全部換新",
          "labelEn": "Replace every part in the etch chamber first",
          "feedbackZh": "全部換新要重新驗證整個腔體，也看不出是哪個零件造成的。先看偏移分布再決定。",
          "feedbackEn": "Replacing everything means requalifying the chamber and hides which part failed. Look at the offset map first."
        }
      },
      "decision": {
        "optimal": {
          "labelZh": "量孔底剩下的重疊與接觸電阻：重疊不低於下限，電阻不超過上限",
          "labelEn": "Measure the hole bottom: overlap must stay above its minimum and contact resistance below its maximum",
          "feedbackZh": "判斷有依據：深孔不能重做，能不能放行，要看剩下的重疊夠不夠、電阻有沒有過高。",
          "feedbackEn": "Sound basis: a deep hole cannot be redone, so release depends on whether enough overlap remains and the resistance is not too high."
        },
        "premature": {
          "labelZh": "記憶體有備援區塊，也有錯誤更正碼保護，偏移的批次直接放行",
          "labelEn": "The memory has spare blocks and error correction, so release the lot with the offset",
          "feedbackZh": "錯誤更正碼處理的是零星的位元錯誤。整排儲存單元接觸不良，會超過它能修正的數量。",
          "feedbackEn": "Error correction handles scattered bit errors. A whole string with poor contact exceeds what it can fix."
        },
        "hardstop": {
          "labelZh": "偏移超過 3 nm，不分位置整批判廢",
          "labelEn": "Scrap the whole lot because the offset exceeds 3 nm",
          "feedbackZh": "偏移常集中在晶圓邊緣，中央的晶粒可能還合格。先分區量測，再決定範圍。",
          "feedbackEn": "The offset often sits at the wafer edge while center dies still pass. Measure by zone before deciding."
        }
      },
      "disposition": {
        "optimal": {
          "labelZh": "標記不良區域，合格的晶粒才放行；腔體修正後，切片確認孔底位置",
          "labelEn": "Mark the bad zones and release only passing dies; section to confirm the hole bottom after the chamber is fixed",
          "feedbackZh": "處置正確：問題在孔底，復機的證據也要來自孔底。",
          "feedbackEn": "Correct: the fault is at the hole bottom, so the evidence for restart must come from there too."
        },
        "premature": {
          "labelZh": "孔頂的對位量測已經合格，切片又會損失晶圓，直接恢復這個腔體的派工",
          "labelEn": "Alignment at the hole tops now passes and a section would cost a wafer, so return the chamber to dispatch directly",
          "feedbackZh": "孔頂合格時，孔底仍可能歪掉。只看上面，會放過同樣的問題。",
          "feedbackEn": "The bottom can still be off when the top is fine. Looking only at the top lets the same fault through."
        },
        "hardstop": {
          "labelZh": "腔體修正後把蝕刻速率降到一半，用比較慢的速度生產",
          "labelEn": "After the chamber fix, halve the etch rate and run more slowly",
          "feedbackZh": "切片確認孔底回到規格，就該用驗證過的條件生產。改變蝕刻速率等於換了一個沒有驗證過的條件，產能也少一半。",
          "feedbackEn": "Once sections show the hole bottom is in specification, run the verified condition. Halving the etch rate creates a new, unverified one and cuts output in half."
        }
      }
    }
  },
  "ch14": {
    "id": "ch14",
    "titleZh": "製程微縮金屬線熱載子與電遷移失效 OCAP",
    "titleEn": "Scaling Electromigration & Hot Carrier Degradation OCAP",
    "triggerZh": "高溫加速電遷移壽命測試（EM-ALT）導線阻抗增加 10% 之時間低於 1000 小時規格線。",
    "triggerEn": "EM-ALT indicates 10% resistance increase occurs prematurely under 1000-hr spec limit.",
    "steps": [
      {
        "step": 1,
        "type": "trigger",
        "textZh": "高溫加速電遷移壽命測試（EM-ALT）導線阻抗增加 10% 之時間低於 1000 小時規格線。",
        "textEn": "EM-ALT indicates 10% resistance increase occurs prematurely under 1000-hr spec limit."
      },
      {
        "step": 2,
        "type": "hold",
        "textZh": "MES 系統立即鎖定該批號",
        "textEn": "Immediate lot hold via MES"
      },
      {
        "step": 3,
        "type": "investigate",
        "textZh": "查核機台日誌與感測器數據",
        "textEn": "Audit tool logs and sensor traces"
      },
      {
        "step": 4,
        "type": "decision",
        "textZh": "評估是否符合重工或降規放行條件？",
        "textEn": "Assess rework vs scrap criteria"
      },
      {
        "step": 5,
        "type": "action",
        "textZh": "處置執行並更新 FDC 防呆閉鎖",
        "textEn": "Execute disposition & update FDC interlocks"
      }
    ],
    "containmentZh": "MES 系統執行批號凍結 (Lot Hold)，隔離受影響晶圓盒。",
    "containmentEn": "Execute MES lot hold and quarantine affected wafer carriers.",
    "rcaZh": "排查關鍵機台參數與前道工藝日誌。",
    "rcaEn": "Audit critical tool parameters and upstream process logs.",
    "dispositionZh": "工程師評估重工可行性，不可逆損傷則報廢。",
    "dispositionEn": "PE evaluates rework feasibility; scrap if unrecoverable.",
    "preventionZh": "更新 FDC 故障偵測管制界限，增設防呆互鎖。",
    "preventionEn": "Update FDC control limits and implement automated interlocks.",
    "drill": {
      "containment": {
        "optimal": {
          "labelZh": "鎖定該批號，同一金屬製程的批次暫停出貨",
          "labelEn": "Hold the lot and pause shipment of lots from the same metal process",
          "feedbackZh": "處置精準：壽命不足在出貨時看不出來，要先擋住同一製程的批次。",
          "feedbackEn": "Correct containment: short life does not show at shipment, so stop lots from the same process first."
        },
        "premature": {
          "labelZh": "這只是加速測試，先照常出貨，等客戶回報再處理",
          "labelEn": "It is only an accelerated test, so ship as usual and wait for customer reports",
          "feedbackZh": "加速測試就是為了提早看到使用幾年後的問題。等客戶回報，產品已經裝進系統裡了。",
          "feedbackEn": "Accelerated tests exist to show years of use in advance. By the time customers report, the parts are in their systems."
        },
        "hardstop": {
          "labelZh": "停止生產所有使用銅導線的產品",
          "labelEn": "Stop every product that uses copper lines",
          "feedbackZh": "其他產品的電遷移測試仍然合格。範圍應該限在同一金屬層、同一段時間的批次。",
          "feedbackEn": "Other products still pass electromigration tests. Limit the scope to the same metal layer and time period."
        }
      },
      "investigation": {
        "optimal": {
          "labelZh": "切片找出空洞位置，再對照製程紀錄",
          "labelEn": "Section to locate the void, then compare it with process records",
          "feedbackZh": "排查有效：空洞出現在銅的上表面還是通孔底部，會指向不同的製程步驟。",
          "feedbackEn": "Effective: a void at the top surface of the copper and one at the via bottom point to different process steps."
        },
        "premature": {
          "labelZh": "測試條件可能太嚴，降低電流再測一次，通過就結案",
          "labelEn": "The test may be too harsh, so repeat it at a lower current and close the case on a pass",
          "feedbackZh": "電流越低，壽命本來就越長。這是換了比較鬆的條件，不是導線變好了。",
          "feedbackEn": "Life is longer at lower current anyway. That is an easier test, not a better line."
        },
        "hardstop": {
          "labelZh": "立刻更換所有金屬沉積機台的靶材",
          "labelEn": "Replace the targets on every metal deposition tool",
          "feedbackZh": "還不知道是哪一層出問題。靶材換掉之後，原來的條件也很難重現。",
          "feedbackEn": "The failing layer is not yet known. After new targets, the original conditions are hard to reproduce."
        }
      },
      "decision": {
        "optimal": {
          "labelZh": "換算到實際使用條件，看最早失效的樣本能不能撐過壽命要求",
          "labelEn": "Convert to real use conditions and see whether the earliest failures still meet the life target",
          "feedbackZh": "判斷有依據：產品壽命由最早壞掉的那一小群決定，不是由平均值決定。",
          "feedbackEn": "Sound basis: product life is set by the small group that fails first, not by the average."
        },
        "premature": {
          "labelZh": "平均壽命已經很接近規格，最早失效的幾個樣本當作離群值，不列入計算",
          "labelEn": "The average life is close to the limit, so treat the earliest failures as outliers and leave them out",
          "feedbackZh": "最早失效的樣本正是客戶會遇到的不良品。拿掉它們，數字好看，風險沒有變。",
          "feedbackEn": "The earliest failures are exactly what customers will meet. Removing them improves the number, not the risk."
        },
        "hardstop": {
          "labelZh": "有樣本提早失效，這個製程的所有批次全部判廢",
          "labelEn": "Scrap every lot from this process because some samples failed early",
          "feedbackZh": "先換算到使用條件，並確認受影響的範圍。電流需求較低的產品可能仍有足夠的壽命。",
          "feedbackEn": "Convert to use conditions and find the affected range first. Products with lower current may still have enough life."
        }
      },
      "disposition": {
        "optimal": {
          "labelZh": "壽命不足的批次判廢或限制使用條件；製程修正後重做電遷移測試",
          "labelEn": "Scrap lots with short life or restrict their use; repeat the electromigration test after the process fix",
          "feedbackZh": "處置正確：限制使用條件要經過客戶同意，修正也要用同樣的測試證明。",
          "feedbackEn": "Correct: a use restriction needs the customer's agreement, and the fix must be proven with the same test."
        },
        "premature": {
          "labelZh": "換算時改用比較低的工作溫度，讓算出來的壽命過關，再放行這一批",
          "labelEn": "Assume a lower operating temperature in the conversion so that the calculated life passes, then release the lot",
          "feedbackZh": "工作溫度由產品的使用環境決定，不能為了過關去改。實際使用時還是會提早失效。",
          "feedbackEn": "Operating temperature is set by how the product is used and cannot be changed to pass. It will still fail early in use."
        },
        "hardstop": {
          "labelZh": "修正後的製程延後一年量產，先持續累積測試數據",
          "labelEn": "Delay production on the corrected process for a year and keep collecting test data",
          "feedbackZh": "加速測試就是為了不用等那麼久。完整測試通過，已經涵蓋壽命要求；恢復量產後，用定期抽測追蹤就可以。",
          "feedbackEn": "Accelerated tests exist to avoid such waits. Passing the full test already covers the life requirement; resume and follow up with periodic sampling."
        }
      }
    }
  },
  "ch15": {
    "id": "ch15",
    "titleZh": "計量量測光學基準偏移與對焦重現性 OCAP",
    "titleEn": "Metrology Reference Drift & Optical Focus Reproducibility OCAP",
    "triggerZh": "標準校準晶圓 (Golden Wafer) 重複性量測標準差 3σ 超過儀器規格上限 0.1nm。",
    "triggerEn": "Golden wafer measurement repeatability 3-sigma exceeds tool spec limit of 0.1nm.",
    "steps": [
      {
        "step": 1,
        "type": "trigger",
        "textZh": "標準校準晶圓 (Golden Wafer) 重複性量測標準差 3σ 超過儀器規格上限 0.1nm。",
        "textEn": "Golden wafer measurement repeatability 3-sigma exceeds tool spec limit of 0.1nm."
      },
      {
        "step": 2,
        "type": "hold",
        "textZh": "MES 系統立即鎖定該批號",
        "textEn": "Immediate lot hold via MES"
      },
      {
        "step": 3,
        "type": "investigate",
        "textZh": "查核機台日誌與感測器數據",
        "textEn": "Audit tool logs and sensor traces"
      },
      {
        "step": 4,
        "type": "decision",
        "textZh": "評估是否符合重工或降規放行條件？",
        "textEn": "Assess rework vs scrap criteria"
      },
      {
        "step": 5,
        "type": "action",
        "textZh": "處置執行並更新 FDC 防呆閉鎖",
        "textEn": "Execute disposition & update FDC interlocks"
      }
    ],
    "containmentZh": "MES 系統執行批號凍結 (Lot Hold)，隔離受影響晶圓盒。",
    "containmentEn": "Execute MES lot hold and quarantine affected wafer carriers.",
    "rcaZh": "排查關鍵機台參數與前道工藝日誌。",
    "rcaEn": "Audit critical tool parameters and upstream process logs.",
    "dispositionZh": "工程師評估重工可行性，不可逆損傷則報廢。",
    "dispositionEn": "PE evaluates rework feasibility; scrap if unrecoverable.",
    "preventionZh": "更新 FDC 故障偵測管制界限，增設防呆互鎖。",
    "preventionEn": "Update FDC control limits and implement automated interlocks.",
    "drill": {
      "containment": {
        "optimal": {
          "labelZh": "停用這台量測機，並鎖定它上次校驗合格後量過的批次",
          "labelEn": "Take this tool offline and hold the lots it measured since its last good check",
          "feedbackZh": "處置精準：尺不準的時候，之前量過的結果也要跟著懷疑。",
          "feedbackEn": "Correct containment: when the ruler is wrong, the results it gave earlier are in doubt too."
        },
        "premature": {
          "labelZh": "每片多量幾次取平均，繼續量產品",
          "labelEn": "Measure each wafer several times, average the result and keep going",
          "feedbackZh": "平均可以減少隨機誤差，卻蓋不住機台正在變差的事實。這時量出來的合格與否都不可靠。",
          "feedbackEn": "Averaging reduces random error but hides a tool that is getting worse. Pass or fail from it cannot be trusted."
        },
        "hardstop": {
          "labelZh": "所有線寬量測機停用，產品等到全部校驗完",
          "labelEn": "Stop every CD tool and make product wait until all are checked",
          "feedbackZh": "只有這一台的標準片量測超標。其他機台可以接手，也能用來抽測。",
          "feedbackEn": "Only this tool failed on the golden wafer. The others can take over and also serve for cross-checks."
        }
      },
      "investigation": {
        "optimal": {
          "labelZh": "看數值是單向變化還是隨機跳動，再把標準片拿到另一台機台量",
          "labelEn": "See whether readings trend or jump, then measure the golden wafer on another tool",
          "feedbackZh": "排查有效：另一台也量到同樣的變化，是標準片變了，它反覆被電子束照射也會改變；只有這一台不同，就是機台的問題。",
          "feedbackEn": "Effective: if another tool sees the same change, the golden wafer has changed, as it can under repeated electron beam exposure. If only this tool differs, the tool is at fault."
        },
        "premature": {
          "labelZh": "先算出和標準值差多少，在軟體裡加一個固定的修正值補回來，再繼續量產品",
          "labelEn": "Work out the difference from the standard value, add it as a fixed offset in the software and go on measuring",
          "feedbackZh": "固定修正值只能移動平均，不能縮小重複量測的散布。3σ 還是會超標。",
          "feedbackEn": "A fixed offset moves the average but does not reduce the spread. The 3-sigma value still fails."
        },
        "hardstop": {
          "labelZh": "先更換電子槍，再重新校驗",
          "labelEn": "Replace the electron gun and recalibrate",
          "feedbackZh": "載台定位、對焦與標準片都可以先查。更換電子槍要重新抽真空和校正，停機很久。",
          "feedbackEn": "Stage position, focus and the golden wafer can be checked first. A new gun means pumping down, realignment and long downtime."
        }
      },
      "decision": {
        "optimal": {
          "labelZh": "用另一台合格的機台抽測同一批晶圓，看合格判定會不會改變",
          "labelEn": "Sample the same wafers on a qualified tool and see whether any pass or fail result changes",
          "feedbackZh": "判斷有依據：量測誤差要不要緊，看它會不會把合格變成不合格，或是反過來。",
          "feedbackEn": "Sound basis: a metrology error matters if it turns a pass into a fail, or the reverse."
        },
        "premature": {
          "labelZh": "產品當時量到的數據都在規格內，所以不必再重看",
          "labelEn": "The product data measured at the time were all in specification, so no review is needed now",
          "feedbackZh": "數據就是這台有問題的機台量的，不能拿它證明自己沒問題。",
          "feedbackEn": "Those data came from the suspect tool. It cannot vouch for itself."
        },
        "hardstop": {
          "labelZh": "這台機台量過的批次全部判廢",
          "labelEn": "Scrap every lot this tool measured",
          "feedbackZh": "量測不準，不代表晶圓不良。換一台重新量測就知道，不必報廢。",
          "feedbackEn": "A poor measurement does not mean a bad wafer. Remeasure on another tool instead of scrapping."
        }
      },
      "disposition": {
        "optimal": {
          "labelZh": "抽測有任何判定改變，就把鎖定的批次全部重新量測；校驗並和其他機台比對合格後才恢復",
          "labelEn": "If any sampled result changed, remeasure every held lot; return the tool after calibration and tool matching pass",
          "feedbackZh": "處置正確：只和自己比不夠，還要和其他機台量出相同的結果。",
          "feedbackEn": "Correct: agreeing with itself is not enough. The tool must also agree with the others."
        },
        "premature": {
          "labelZh": "換一片新的標準片，量到合格就恢復，鎖定的批次照原來量到的數據直接放行",
          "labelEn": "Fit a new golden wafer, restart when it passes and release the held lots on the data already measured",
          "feedbackZh": "如果問題在機台，換標準片只是剛好量到一次合格。原來的數據也是它量的，不能拿來放行。",
          "feedbackEn": "If the tool is at fault, one pass on a new wafer is luck. The original data came from the same tool, so they cannot justify release."
        },
        "hardstop": {
          "labelZh": "恢復後，每片產品都用兩台機台各量一次",
          "labelEn": "After restart, measure every product wafer on two tools",
          "feedbackZh": "校驗與比對合格，就證明兩台一致。再量一次不會多得到資訊，量測站卻要多一倍的時間。",
          "feedbackEn": "Passing calibration and matching proves that the tools agree. A second measurement adds nothing and doubles the metrology time."
        }
      }
    }
  },
  "ch16": {
    "id": "ch16",
    "titleZh": "全晶圓良率空間分佈環狀缺陷群聚 OCAP",
    "titleEn": "Wafer Map Ring & Radial Defect Clustering OCAP",
    "triggerZh": "晶圓圖譜 (Wafer Map) 出現明顯邊緣環狀 (Ring) 缺陷或中心同心圓聚集，良率突降 > 8%。",
    "triggerEn": "Wafer map detects ring pattern defect clustering accompanied by yield drop > 8%.",
    "steps": [
      {
        "step": 1,
        "type": "trigger",
        "textZh": "晶圓圖譜 (Wafer Map) 出現明顯邊緣環狀 (Ring) 缺陷或中心同心圓聚集，良率突降 > 8%。",
        "textEn": "Wafer map detects ring pattern defect clustering accompanied by yield drop > 8%."
      },
      {
        "step": 2,
        "type": "hold",
        "textZh": "MES 系統立即鎖定該批號",
        "textEn": "Immediate lot hold via MES"
      },
      {
        "step": 3,
        "type": "investigate",
        "textZh": "查核機台日誌與感測器數據",
        "textEn": "Audit tool logs and sensor traces"
      },
      {
        "step": 4,
        "type": "decision",
        "textZh": "評估是否符合重工或降規放行條件？",
        "textEn": "Assess rework vs scrap criteria"
      },
      {
        "step": 5,
        "type": "action",
        "textZh": "處置執行並更新 FDC 防呆閉鎖",
        "textEn": "Execute disposition & update FDC interlocks"
      }
    ],
    "containmentZh": "MES 系統執行批號凍結 (Lot Hold)，隔離受影響晶圓盒。",
    "containmentEn": "Execute MES lot hold and quarantine affected wafer carriers.",
    "rcaZh": "排查關鍵機台參數與前道工藝日誌。",
    "rcaEn": "Audit critical tool parameters and upstream process logs.",
    "dispositionZh": "工程師評估重工可行性，不可逆損傷則報廢。",
    "dispositionEn": "PE evaluates rework feasibility; scrap if unrecoverable.",
    "preventionZh": "更新 FDC 故障偵測管制界限，增設防呆互鎖。",
    "preventionEn": "Update FDC control limits and implement automated interlocks.",
    "drill": {
      "containment": {
        "optimal": {
          "labelZh": "鎖定該批號，並依過站紀錄找出走過同一腔體的批次",
          "labelEn": "Hold the lot and use its route history to find lots that shared a chamber",
          "feedbackZh": "處置精準：環狀圖案多半來自某一站的機台，走過同一腔體的批次也要先擋住。",
          "feedbackEn": "Correct containment: a ring pattern usually comes from one tool, so lots that used the same chamber must be stopped too."
        },
        "premature": {
          "labelZh": "把邊緣一圈晶粒設為不計，其餘照常出貨",
          "labelEn": "Exclude the outer ring of dies and ship the rest",
          "feedbackZh": "良率掉下來的原因還在產線上。只改統計範圍，後面的晶圓會繼續出現同樣的環。",
          "feedbackEn": "The cause is still on the line. Changing the count does not stop the same ring on later wafers."
        },
        "hardstop": {
          "labelZh": "全廠的蝕刻與薄膜機台一起停機",
          "labelEn": "Stop every etch and deposition tool in the fab",
          "feedbackZh": "先用過站紀錄縮小範圍。走過其他機台的批次沒有這個圖案，不必一起停。",
          "feedbackEn": "Use route history to narrow it down first. Lots from other tools do not show the pattern."
        }
      },
      "investigation": {
        "optimal": {
          "labelZh": "疊合多片晶圓圖，再依腔體與槽位分組比較良率",
          "labelEn": "Overlay several wafer maps, then compare yield by chamber and slot",
          "feedbackZh": "排查有效：一批晶圓常分到不同腔體，看整批平均會把壞掉的腔體稀釋掉。",
          "feedbackEn": "Effective: a lot is often split across chambers, so the lot average hides the one that went bad."
        },
        "premature": {
          "labelZh": "邊緣環是聚焦環磨損的典型圖案，直接更換蝕刻機的零件",
          "labelEn": "An edge ring is the classic sign of a worn focus ring, so replace that part in the etcher at once",
          "feedbackZh": "邊緣環也可能來自旋轉塗佈或研磨的邊緣壓力。沒有比對就換零件，原因可能還在別站。",
          "feedbackEn": "An edge ring can also come from spin coating or polishing pressure. Without a comparison, the cause may sit at another step."
        },
        "hardstop": {
          "labelZh": "立刻把晶圓切開，用電子顯微鏡找原因",
          "labelEn": "Cut the wafers at once and look for the cause in an electron microscope",
          "feedbackZh": "還沒定位就切，很可能切不到故障點，也把證據毀了。要先做非破壞的分析。",
          "feedbackEn": "Cutting before locating the fault often misses it and destroys the evidence. Start with non-destructive analysis."
        }
      },
      "decision": {
        "optimal": {
          "labelZh": "先看死粒是不是只在環帶內，再用加嚴條件測試環帶外的晶粒",
          "labelEn": "See whether dead dies stay inside the ring, then test the dies outside it under tighter limits",
          "feedbackZh": "判斷有依據：緊鄰壞晶粒的晶粒，就算通過一般測試，早期失效的風險也比較高。",
          "feedbackEn": "Sound basis: dies next to bad ones carry a higher risk of early failure even when they pass the normal test."
        },
        "premature": {
          "labelZh": "環帶外的晶粒都通過一般測試，和環帶沒有關係，直接放行",
          "labelEn": "Dies outside the ring pass the normal test and have nothing to do with the ring, so release them",
          "feedbackZh": "一般測試只看當下能不能用。環帶旁邊的晶粒可能已經輕微受損，用一段時間才壞。",
          "feedbackEn": "The normal test shows only that a die works now. Dies beside the ring may be slightly damaged and fail later."
        },
        "hardstop": {
          "labelZh": "出現環狀圖案，整片晶圓判廢",
          "labelEn": "Scrap the whole wafer because of the ring",
          "feedbackZh": "環帶以外還有很多晶粒。用加嚴測試分開，就不必整片報廢。",
          "feedbackEn": "Many dies lie outside the ring. Tighter testing can separate them without scrapping the wafer."
        }
      },
      "disposition": {
        "optimal": {
          "labelZh": "剔除環帶與緊鄰的晶粒，其餘放行；腔體修復後，用控片的晶圓圖確認",
          "labelEn": "Remove the ring and its neighbors and release the rest; confirm the repaired chamber with a monitor wafer map",
          "feedbackZh": "處置正確：圖案怎麼發現的，就用同樣的方法證明它消失了。",
          "feedbackEn": "Correct: the pattern was found on a wafer map, so a wafer map should prove it is gone."
        },
        "premature": {
          "labelZh": "剔除壞晶粒就結案，嫌疑腔體照常生產",
          "labelEn": "Remove the bad dies, close the case and keep the suspect chamber running",
          "feedbackZh": "篩掉壞晶粒只處理了結果。腔體沒有修，下一批還是會有同樣的環。",
          "feedbackEn": "Removing bad dies treats only the result. With the chamber unrepaired, the next lot has the same ring."
        },
        "hardstop": {
          "labelZh": "這台機台的所有腔體一起停用，等下次大保養再開",
          "labelEn": "Take every chamber of the tool offline until the next major maintenance",
          "feedbackZh": "其他腔體本來就沒有異常；修好的腔體，控片晶圓圖一均勻就有證據，都可以恢復派工。",
          "feedbackEn": "The other chambers were never at fault, and a uniform monitor map proves the repaired one, so all can return."
        }
      }
    }
  },
  "ch17": {
    "id": "ch17",
    "titleZh": "統計製程管制 Cpk 降級與判異規則觸發 OCAP",
    "titleEn": "SPC Process Capability Cpk Drop & Nelson Rule Alert OCAP",
    "triggerZh": "管制圖連續 9 點落在中心線同一側（Nelson Rule 2），或製程能力指數 Cpk < 1.33。",
    "triggerEn": "SPC chart triggers Nelson Rule 2 (9 points on one side of center) or Cpk drops below 1.33.",
    "steps": [
      {
        "step": 1,
        "type": "trigger",
        "textZh": "管制圖連續 9 點落在中心線同一側（Nelson Rule 2），或製程能力指數 Cpk < 1.33。",
        "textEn": "SPC chart triggers Nelson Rule 2 (9 points on one side of center) or Cpk drops below 1.33."
      },
      {
        "step": 2,
        "type": "hold",
        "textZh": "MES 系統立即鎖定該批號",
        "textEn": "Immediate lot hold via MES"
      },
      {
        "step": 3,
        "type": "investigate",
        "textZh": "查核機台日誌與感測器數據",
        "textEn": "Audit tool logs and sensor traces"
      },
      {
        "step": 4,
        "type": "decision",
        "textZh": "評估是否符合重工或降規放行條件？",
        "textEn": "Assess rework vs scrap criteria"
      },
      {
        "step": 5,
        "type": "action",
        "textZh": "處置執行並更新 FDC 防呆閉鎖",
        "textEn": "Execute disposition & update FDC interlocks"
      }
    ],
    "containmentZh": "MES 系統執行批號凍結 (Lot Hold)，隔離受影響晶圓盒。",
    "containmentEn": "Execute MES lot hold and quarantine affected wafer carriers.",
    "rcaZh": "排查關鍵機台參數與前道工藝日誌。",
    "rcaEn": "Audit critical tool parameters and upstream process logs.",
    "dispositionZh": "工程師評估重工可行性，不可逆損傷則報廢。",
    "dispositionEn": "PE evaluates rework feasibility; scrap if unrecoverable.",
    "preventionZh": "更新 FDC 故障偵測管制界限，增設防呆互鎖。",
    "preventionEn": "Update FDC control limits and implement automated interlocks.",
    "drill": {
      "containment": {
        "optimal": {
          "labelZh": "鎖定該批號，這台機台先不接新的批次",
          "labelEn": "Hold the lot and send no new lots to this tool",
          "feedbackZh": "處置精準：還沒有超出規格就先停下來查，正是管制圖的用途。",
          "feedbackEn": "Correct containment: stopping to check before anything leaves specification is what a control chart is for."
        },
        "premature": {
          "labelZh": "數值都還在管制界限內，先繼續生產再觀察",
          "labelEn": "Every point is inside the control limits, so keep running and watch",
          "feedbackZh": "連續 9 點都在同一側，靠運氣發生的機率不到 1%。平均值很可能已經移動了。",
          "feedbackEn": "Nine points in a row on one side happen by chance less than 1% of the time. The mean has probably moved."
        },
        "hardstop": {
          "labelZh": "用同一種管制圖的機台全部停機",
          "labelEn": "Stop every tool that uses the same type of chart",
          "feedbackZh": "訊號只出現在這一台的這個參數。其他機台的圖沒有異常，就沒有停機的理由。",
          "feedbackEn": "The signal is on one parameter of one tool. The other charts are normal, so there is no reason to stop."
        }
      },
      "investigation": {
        "optimal": {
          "labelZh": "先排除量測偏移，再對照偏移開始的時間，查保養、換料與配方變更",
          "labelEn": "Rule out a metrology shift, then match the start of the drift with maintenance, material and recipe changes",
          "feedbackZh": "排查有效：平均值移動通常有一個起點，對照當時發生的事最快。",
          "feedbackEn": "Effective: a shift in the mean usually has a starting point, and matching events at that time is the quickest way."
        },
        "premature": {
          "labelZh": "管制圖顯示平均偏了，就每量到一點手動補償一次，把平均拉回中心線",
          "labelEn": "The chart shows that the mean has moved, so correct the recipe by hand after every point to pull it back",
          "feedbackZh": "跟著隨機的高低調整，會讓變異變得更大，也蓋掉了真正的原因。",
          "feedbackEn": "Chasing random highs and lows increases variation and hides the real cause."
        },
        "hardstop": {
          "labelZh": "先把機台所有感測器拆下來重新校正",
          "labelEn": "Remove and recalibrate every sensor on the tool first",
          "feedbackZh": "先看偏移從什麼時候開始，就能知道要查哪幾項。全部校正要停機很久，也未必有關。",
          "feedbackEn": "The start time of the drift shows what to check. Calibrating everything takes long and may be unrelated."
        }
      },
      "decision": {
        "optimal": {
          "labelZh": "分開看兩件事：每片的數據有沒有超出規格，偏移後的 Cpk 還剩多少",
          "labelEn": "Look at two things separately: whether any wafer is out of specification, and what Cpk is left after the shift",
          "feedbackZh": "判斷有依據：規格界限決定產品合不合格，管制界限與 Cpk 看的是製程穩不穩、有沒有餘裕。",
          "feedbackEn": "Sound basis: specification limits judge the product; control limits and Cpk judge how stable the process is and how much margin it has."
        },
        "premature": {
          "labelZh": "管制圖異常不等於超出規格，沒有晶圓需要處理，全部直接放行",
          "labelEn": "A control chart signal does not mean out of specification, so no wafer needs action; release everything",
          "feedbackZh": "前半句沒錯，但 Cpk 變低代表超規的比例會增加。要先看實際數據，沒量到的也要抽測。",
          "feedbackEn": "The first half is true, but a lower Cpk means more parts out of specification. Check the data and sample what was not measured."
        },
        "hardstop": {
          "labelZh": "Cpk 低於 1.33，這段期間的批次全部判廢",
          "labelEn": "Scrap all lots from this period because Cpk is below 1.33",
          "feedbackZh": "Cpk 說的是整個製程的能力，不是某一片合不合格。數據在規格內的晶圓不必判廢。",
          "feedbackEn": "Cpk describes the process, not a single wafer. Wafers within specification need not be scrapped."
        }
      },
      "disposition": {
        "optimal": {
          "labelZh": "規格內的放行，超規的另行處置；原因排除後，確認後續的點回到隨機分布",
          "labelEn": "Release what is in specification and handle the rest separately; after the fix, confirm that new points scatter randomly",
          "feedbackZh": "處置正確：製程有沒有恢復，要看後續的點是不是又在中心線兩側隨機跳動。",
          "feedbackEn": "Correct: the process has recovered when new points again fall randomly on both sides of the center line."
        },
        "premature": {
          "labelZh": "機台現在的狀況就是新的常態，用最近的數據重新計算管制界限，再恢復生產",
          "labelEn": "The present state of the tool is the new normal, so recalculate the control limits from recent data and resume production",
          "feedbackZh": "這等於把偏移當成正常。警報會消失，但之後再偏一次，管制圖也不會提醒。",
          "feedbackEn": "That accepts the shift as normal. The alarm clears, but the chart will not warn about the next one."
        },
        "hardstop": {
          "labelZh": "這道製程停用一季，重新做完整的能力研究",
          "labelEn": "Take the process offline for a quarter and repeat the full capability study",
          "feedbackZh": "後續的點回到隨機分布、Cpk 也達標，就證明製程穩定。恢復之後，由管制圖繼續監控。",
          "feedbackEn": "Once new points scatter randomly and Cpk meets the target, the process is shown to be stable. Resume and let the control chart keep watch."
        }
      }
    }
  },
  "ch18": {
    "id": "ch18",
    "titleZh": "異常防堵溯源與重工次數超限 OCAP",
    "titleEn": "Containment Traceability & Max Rework Violation OCAP",
    "triggerZh": "批次重工次數達 2 次上限（Max Rework Limit），或異常批次受影響範圍未明。",
    "triggerEn": "Wafer lot reaches max rework count (2x) or containment trace scope remains indeterminate.",
    "steps": [
      {
        "step": 1,
        "type": "trigger",
        "textZh": "批次重工次數達 2 次上限（Max Rework Limit），或異常批次受影響範圍未明。",
        "textEn": "Wafer lot reaches max rework count (2x) or containment trace scope remains indeterminate."
      },
      {
        "step": 2,
        "type": "hold",
        "textZh": "MES 系統立即鎖定該批號",
        "textEn": "Immediate lot hold via MES"
      },
      {
        "step": 3,
        "type": "investigate",
        "textZh": "查核機台日誌與感測器數據",
        "textEn": "Audit tool logs and sensor traces"
      },
      {
        "step": 4,
        "type": "decision",
        "textZh": "評估是否符合重工或降規放行條件？",
        "textEn": "Assess rework vs scrap criteria"
      },
      {
        "step": 5,
        "type": "action",
        "textZh": "處置執行並更新 FDC 防呆閉鎖",
        "textEn": "Execute disposition & update FDC interlocks"
      }
    ],
    "containmentZh": "MES 系統執行批號凍結 (Lot Hold)，隔離受影響晶圓盒。",
    "containmentEn": "Execute MES lot hold and quarantine affected wafer carriers.",
    "rcaZh": "排查關鍵機台參數與前道工藝日誌。",
    "rcaEn": "Audit critical tool parameters and upstream process logs.",
    "dispositionZh": "工程師評估重工可行性，不可逆損傷則報廢。",
    "dispositionEn": "PE evaluates rework feasibility; scrap if unrecoverable.",
    "preventionZh": "更新 FDC 故障偵測管制界限，增設防呆互鎖。",
    "preventionEn": "Update FDC control limits and implement automated interlocks.",
    "drill": {
      "containment": {
        "optimal": {
          "labelZh": "鎖定該批號，連同最後一個正常點之後走過同一機台的批次",
          "labelEn": "Hold the lot together with every lot that used the same tool since the last known good point",
          "feedbackZh": "處置精準：範圍還不清楚時，先用最後一個正常點當界線，寧可先多鎖再放。",
          "feedbackEn": "Correct containment: while the scope is unclear, use the last good point as the boundary; hold more now and release later."
        },
        "premature": {
          "labelZh": "影響範圍還不清楚，先鎖手上這一批，其他等調查結果出來再處理",
          "labelEn": "The scope is not known yet, so hold only this lot and deal with the others when the investigation is done",
          "feedbackZh": "查的時候，其他批次還在往下游走，有些可能已經出貨。等查清楚，就追不回來了。",
          "feedbackEn": "While you investigate, the other lots keep moving and some may ship. By then they cannot be recalled in time."
        },
        "hardstop": {
          "labelZh": "鎖住全廠所有在製品",
          "labelEn": "Hold all work in progress in the fab",
          "feedbackZh": "多數批次沒有經過這台機台。全部鎖住，反而找不出真正要看的那幾批。",
          "feedbackEn": "Most lots never used this tool. Holding everything buries the few that need attention."
        }
      },
      "investigation": {
        "optimal": {
          "labelZh": "從最後一個正常點往後查過站紀錄，列出批次與位置",
          "labelEn": "Trace route history from the last good point and list the lots and where they are",
          "feedbackZh": "排查有效：要同時知道有哪些批次、現在在哪一站，才來得及攔。",
          "feedbackEn": "Effective: you need both which lots are affected and where they are now to stop them in time."
        },
        "premature": {
          "labelZh": "過站紀錄很多，先問當班人員印象中有哪幾批走過這台機台",
          "labelEn": "The route history is long, so first ask the shift which lots they remember on this tool",
          "feedbackZh": "記憶會漏掉批次，交班後更問不到。過站紀錄才是完整的名單。",
          "feedbackEn": "Memory misses lots, and after the shift change nobody can be asked. Only the route history is complete."
        },
        "hardstop": {
          "labelZh": "每一批在製品都抽一片送去切片",
          "labelEn": "Send one wafer from every lot in progress for sectioning",
          "feedbackZh": "切片會毀掉晶圓，也要等很久。先用紀錄縮小範圍，再決定哪些要分析。",
          "feedbackEn": "Sectioning destroys wafers and takes long. Narrow the scope from records before choosing what to analyze."
        }
      },
      "decision": {
        "optimal": {
          "labelZh": "查重工次數與剩餘膜厚；已達上限就交 MRB 決定",
          "labelEn": "Check the rework count and remaining film; at the limit, let the MRB decide",
          "feedbackZh": "判斷有依據：每次重工都會損耗底層。到了上限，要由跨部門會議決定特採或判廢。",
          "feedbackEn": "Sound basis: every rework wears the layers below. At the limit, a cross-functional board decides between use-as-is and scrap."
        },
        "premature": {
          "labelZh": "再重工一次應該沒關係，只要量測合格就好，先做再補單",
          "labelEn": "One more rework should be fine as long as it measures well; do it now and file the form later",
          "feedbackZh": "次數上限是用驗證過的損耗訂的。多做一次，底層可能變薄，之後的電性就沒有保證。",
          "feedbackEn": "The limit comes from verified wear. One more pass may thin the layer below, and its electrical behavior is no longer assured."
        },
        "hardstop": {
          "labelZh": "名單上的批次都走過問題機台，為了保險全部判廢",
          "labelEn": "Every lot on the list used the suspect tool, so scrap them all to be safe",
          "feedbackZh": "名單只代表可能受影響。逐批量測後，正常的批次可以解除鎖定。",
          "feedbackEn": "The list shows what may be affected. After measurement, normal lots can be released."
        }
      },
      "disposition": {
        "optimal": {
          "labelZh": "依 MRB 決議逐批處置並通知下游；要改配方，先做分批試驗",
          "labelEn": "Follow the MRB decision lot by lot and inform downstream steps; test any recipe change on split lots first",
          "feedbackZh": "處置正確：配方一改，下游也會受影響，要先用試驗批跑完後面的製程。",
          "feedbackEn": "Correct: a recipe change affects later steps, so split lots must run through them first."
        },
        "premature": {
          "labelZh": "改好配方解決問題，不必通知其他站",
          "labelEn": "Change the recipe to solve the problem without telling other areas",
          "feedbackZh": "這一站合格，不代表下一站也合格。例如薄膜的成分變了，可能讓後面的蝕刻速率跟著改變。",
          "feedbackEn": "Passing here does not mean passing later. A change in film composition, for example, can alter the etch rate that follows."
        },
        "hardstop": {
          "labelZh": "改善之後，這道製程的每一批都先開 MRB 才能放行",
          "labelEn": "After the fix, require an MRB before every lot from this process is released",
          "feedbackZh": "MRB 是處理不合格品的會議。三批驗證通過後，就照一般流程放行，才有時間處理真正的異常。",
          "feedbackEn": "The MRB is for nonconforming material. After three lots verify the fix, follow normal release so that the board can handle real problems."
        }
      }
    }
  },
  "ch19": {
    "id": "ch19",
    "titleZh": "晶圓針測探針磨損氧化與接觸不良 OCAP",
    "titleEn": "Wafer Sort Probe Pin Wear & High Contact Resistance OCAP",
    "triggerZh": "針測機連續 5 顆晶粒開路 (Open Fail)，探針卡接觸阻抗 Cres 超過 2.0 Ω。",
    "triggerEn": "Prober reports 5 consecutive open fails or probe contact resistance Cres > 2.0 ohms.",
    "steps": [
      {
        "step": 1,
        "type": "trigger",
        "textZh": "針測機連續 5 顆晶粒開路 (Open Fail)，探針卡接觸阻抗 Cres 超過 2.0 Ω。",
        "textEn": "Prober reports 5 consecutive open fails or probe contact resistance Cres > 2.0 ohms."
      },
      {
        "step": 2,
        "type": "hold",
        "textZh": "MES 系統立即鎖定該批號",
        "textEn": "Immediate lot hold via MES"
      },
      {
        "step": 3,
        "type": "investigate",
        "textZh": "查核機台日誌與感測器數據",
        "textEn": "Audit tool logs and sensor traces"
      },
      {
        "step": 4,
        "type": "decision",
        "textZh": "評估是否符合重工或降規放行條件？",
        "textEn": "Assess rework vs scrap criteria"
      },
      {
        "step": 5,
        "type": "action",
        "textZh": "處置執行並更新 FDC 防呆閉鎖",
        "textEn": "Execute disposition & update FDC interlocks"
      }
    ],
    "containmentZh": "MES 系統執行批號凍結 (Lot Hold)，隔離受影響晶圓盒。",
    "containmentEn": "Execute MES lot hold and quarantine affected wafer carriers.",
    "rcaZh": "排查關鍵機台參數與前道工藝日誌。",
    "rcaEn": "Audit critical tool parameters and upstream process logs.",
    "dispositionZh": "工程師評估重工可行性，不可逆損傷則報廢。",
    "dispositionEn": "PE evaluates rework feasibility; scrap if unrecoverable.",
    "preventionZh": "更新 FDC 故障偵測管制界限，增設防呆互鎖。",
    "preventionEn": "Update FDC control limits and implement automated interlocks.",
    "drill": {
      "containment": {
        "optimal": {
          "labelZh": "停止針測，鎖定該批號，並保留目前的晶圓圖",
          "labelEn": "Stop probing, hold the lot and keep the current wafer map",
          "feedbackZh": "處置精準：接觸不良時測出來的結果不能用，先停下來，晶圓圖也能幫忙找原因。",
          "feedbackEn": "Correct containment: results from poor contact are useless. Stop now; the map will help find the cause."
        },
        "premature": {
          "labelZh": "跳過這幾顆，先把整片測完",
          "labelEn": "Skip these dies and finish the wafer",
          "feedbackZh": "如果是針尖沾污，後面的晶粒也會被誤判。測完一整片，只是多了一張錯誤的晶圓圖。",
          "feedbackEn": "If the probe tips are dirty, later dies are misjudged too. Finishing the wafer only produces a wrong map."
        },
        "hardstop": {
          "labelZh": "測試區所有針測機停機，全部更換探針卡",
          "labelEn": "Stop every prober and change all the probe cards",
          "feedbackZh": "只有這張探針卡的接觸電阻超標。其他機台照常測試，還能用來比對。",
          "feedbackEn": "Only this card shows high contact resistance. The other probers can keep testing and serve for comparison."
        }
      },
      "investigation": {
        "optimal": {
          "labelZh": "看開路是不是集中在同一個測試位置，再檢查針尖與針痕",
          "labelEn": "See whether the opens share one test site, then inspect the probe tips and marks",
          "feedbackZh": "排查有效：固定同一個位置開路，是探針的問題；跟著晶圓位置走，才像是晶粒的問題。",
          "feedbackEn": "Effective: opens at one fixed site mean the probe. Opens that follow wafer position look like the dies."
        },
        "premature": {
          "labelZh": "開路代表探針沒有壓緊，加大下壓行程再繼續測",
          "labelEn": "An open means the probe is not pressing hard enough, so increase the overdrive and go on testing",
          "feedbackZh": "壓得太深會刮穿焊墊，震裂下面的低介電層，好的晶粒反而被弄壞。",
          "feedbackEn": "Too much force breaks through the pad and cracks the low-k layer below, damaging good dies."
        },
        "hardstop": {
          "labelZh": "先把探針卡送回原廠，等修好再查",
          "labelEn": "Send the probe card to the vendor and investigate after it returns",
          "feedbackZh": "針尖沾污在線上清針就能確認。直接送修，要等很久才知道是不是它的問題。",
          "feedbackEn": "Cleaning the tips in place shows whether dirt is the cause. Sending the card away delays the answer."
        }
      },
      "decision": {
        "optimal": {
          "labelZh": "清針後重測同一批晶粒；仍開路的，換另一個測試位置或探針卡再測",
          "labelEn": "Clean the tips and retest the same dies; if any stay open, test them with another site or probe card",
          "feedbackZh": "判斷有依據：清針後恢復導通是針尖沾污；換位置後才導通是探針損壞；都不導通才算晶粒不良。",
          "feedbackEn": "Sound basis: if cleaning restores contact, the tips were dirty; if only another site works, the probe is damaged; if neither works, the die is bad."
        },
        "premature": {
          "labelZh": "上限可能訂得太嚴，先把接觸電阻的門檻放寬，讓這幾顆晶粒通過",
          "labelEn": "The limit may be too strict, so relax the contact resistance threshold until these dies pass the test",
          "feedbackZh": "放寬之後，量到的電壓會包含探針上的壓降，真正的壞晶粒也可能混過去。",
          "feedbackEn": "With a looser limit the measured voltage includes the drop at the probe, and truly bad dies may slip through."
        },
        "hardstop": {
          "labelZh": "連續五顆都是開路，不像偶發，整片晶圓判廢",
          "labelEn": "Five opens in a row cannot be chance, so scrap the whole wafer",
          "feedbackZh": "連續開路更像是接觸問題。清針重測幾分鐘就知道，不必丟掉整片。",
          "feedbackEn": "Opens in a row look more like contact trouble. Cleaning and retesting takes minutes and may save the wafer."
        }
      },
      "disposition": {
        "optimal": {
          "labelZh": "用重測結果更新晶圓圖，並確認針痕沒有超過上限；調整清針頻率後恢復",
          "labelEn": "Update the map with the retest results, check that probe marks stay within limits, and resume with a new cleaning interval",
          "feedbackZh": "處置正確：重測會多一次針痕，要確認焊墊還能打線；清針頻率也要跟著改。",
          "feedbackEn": "Correct: a retest adds a probe mark, so confirm that the pad can still be bonded, and change the cleaning interval."
        },
        "premature": {
          "labelZh": "清針之後接觸電阻已經恢復，繼續往下測就好，前面誤判的不用重測",
          "labelEn": "Contact resistance is back after cleaning, so continue the wafer without retesting the misjudged dies",
          "feedbackZh": "前面那幾顆可能是好的。不重測，就會照錯誤的晶圓圖把它們丟掉。",
          "feedbackEn": "Those dies may be good. Without a retest they are thrown away because of a wrong map."
        },
        "hardstop": {
          "labelZh": "恢復後改成每測一顆就清針一次",
          "labelEn": "After restart, clean the tips after every die",
          "feedbackZh": "清得太勤會磨短探針，測試時間也變長。接觸電阻恢復正常後，依它的變化訂間隔就好。",
          "feedbackEn": "Cleaning too often wears the probes and lengthens the test. Once contact resistance is normal, set the interval from how it changes."
        }
      }
    }
  },
  "ch20": {
    "id": "ch20",
    "titleZh": "打線封裝金線拉力不足與焊球脫落 OCAP",
    "titleEn": "Wire Bonding Wire Pull Strength & Ball Lift OCAP",
    "triggerZh": "破壞性拉力測試 (Wire Pull Test) 金線拉斷力 < 4.0 克，或球焊點剝離 (Ball Lift)。",
    "triggerEn": "Destructive wire pull test measures strength < 4.0 grams or ball bond interface lifts.",
    "steps": [
      {
        "step": 1,
        "type": "trigger",
        "textZh": "破壞性拉力測試 (Wire Pull Test) 金線拉斷力 < 4.0 克，或球焊點剝離 (Ball Lift)。",
        "textEn": "Destructive wire pull test measures strength < 4.0 grams or ball bond interface lifts."
      },
      {
        "step": 2,
        "type": "hold",
        "textZh": "MES 系統立即鎖定該批號",
        "textEn": "Immediate lot hold via MES"
      },
      {
        "step": 3,
        "type": "investigate",
        "textZh": "查核機台日誌與感測器數據",
        "textEn": "Audit tool logs and sensor traces"
      },
      {
        "step": 4,
        "type": "decision",
        "textZh": "評估是否符合重工或降規放行條件？",
        "textEn": "Assess rework vs scrap criteria"
      },
      {
        "step": 5,
        "type": "action",
        "textZh": "處置執行並更新 FDC 防呆閉鎖",
        "textEn": "Execute disposition & update FDC interlocks"
      }
    ],
    "containmentZh": "MES 系統執行批號凍結 (Lot Hold)，隔離受影響晶圓盒。",
    "containmentEn": "Execute MES lot hold and quarantine affected wafer carriers.",
    "rcaZh": "排查關鍵機台參數與前道工藝日誌。",
    "rcaEn": "Audit critical tool parameters and upstream process logs.",
    "dispositionZh": "工程師評估重工可行性，不可逆損傷則報廢。",
    "dispositionEn": "PE evaluates rework feasibility; scrap if unrecoverable.",
    "preventionZh": "更新 FDC 故障偵測管制界限，增設防呆互鎖。",
    "preventionEn": "Update FDC control limits and implement automated interlocks.",
    "drill": {
      "containment": {
        "optimal": {
          "labelZh": "鎖定該批號，這台打線機停止作業",
          "labelEn": "Hold the lot and stop this wire bonder",
          "feedbackZh": "處置精準：封膠之前還看得到、也還有機會補救，要趁這時停下來。",
          "feedbackEn": "Correct containment: before molding the wires can still be seen and possibly repaired, so stop now."
        },
        "premature": {
          "labelZh": "只剔除拉力不足的那一顆，其餘送去封膠",
          "labelEn": "Remove the one weak unit and send the rest to molding",
          "feedbackZh": "拉力測試只抽幾條線。其他產品可能也有弱的焊點，封膠之後就看不到、也不能重打。",
          "feedbackEn": "The pull test samples only a few wires. Others may be weak too, and after molding they can be neither seen nor redone."
        },
        "hardstop": {
          "labelZh": "打線區所有機台停機",
          "labelEn": "Stop every wire bonder in the area",
          "feedbackZh": "拉力不足只出現在這台機台的抽樣。其他機台的數據合格，可以繼續作業。",
          "feedbackEn": "Low pull strength appeared only in samples from this bonder. The others pass and can keep running."
        }
      },
      "investigation": {
        "optimal": {
          "labelZh": "看斷在哪裡：斷在線頸，還是從焊墊剝離",
          "labelEn": "Look at where it broke: at the wire neck or lifted from the pad",
          "feedbackZh": "排查有效：斷在線頸，查打線參數與劈刀；從焊墊剝離，查焊墊污染與針痕。",
          "feedbackEn": "Effective: a break at the neck points to bonding settings and the capillary; a lift from the pad points to contamination and probe marks."
        },
        "premature": {
          "labelZh": "拉力不足代表能量不夠，直接加大超音波功率與壓力",
          "labelEn": "Low pull strength means too little energy, so raise the ultrasonic power and bond force",
          "feedbackZh": "焊墊若有污染，加大功率也黏不好，還可能震裂焊墊下面的介電層。",
          "feedbackEn": "On a contaminated pad more power does not help, and it may crack the dielectric below."
        },
        "hardstop": {
          "labelZh": "先換掉整批金線與導線架",
          "labelEn": "Replace all the gold wire and leadframes first",
          "feedbackZh": "用同一批材料的其他機台沒有問題。先看斷裂位置，再決定要不要懷疑材料。",
          "feedbackEn": "Other bonders use the same material without trouble. Look at the break location before suspecting it."
        }
      },
      "decision": {
        "optimal": {
          "labelZh": "加抽拉線與推球測試，並確認焊墊是否完好",
          "labelEn": "Take more pull and shear samples and check that the pads are sound",
          "feedbackZh": "判斷有依據：重打要有完好的焊墊。範圍與焊墊狀況都要先看過。",
          "feedbackEn": "Sound basis: rebonding needs a sound pad, so check both the extent and the pad condition first."
        },
        "premature": {
          "labelZh": "抽樣的平均拉力還高於 4 克，只有一兩條偏低，整批可以放行",
          "labelEn": "The average pull is still above 4 grams and only one or two wires are low, so release the lot",
          "feedbackZh": "規格是對每一條線的要求。平均合格時，弱的那幾條仍然會先斷。",
          "feedbackEn": "The limit applies to each wire. With a passing average, the few weak ones still break first."
        },
        "hardstop": {
          "labelZh": "抽到一顆不合格，整批判廢",
          "labelEn": "Scrap the whole lot because one unit failed",
          "feedbackZh": "晶粒本身是好的，問題在焊點。先確認範圍，能重打的不必報廢。",
          "feedbackEn": "The dies are good and the bonds are the problem. Find the extent first; what can be rebonded need not be scrapped."
        }
      },
      "disposition": {
        "optimal": {
          "labelZh": "重打的產品再做拉線與推球抽測；原因修正後，首件合格才量產",
          "labelEn": "Sample pull and shear again on rebonded units; resume production after the first article passes",
          "feedbackZh": "處置正確：重打的焊點與恢復生產的機台，都要重新證明強度。",
          "feedbackEn": "Correct: both the rebonded joints and the restarted bonder must prove their strength again."
        },
        "premature": {
          "labelZh": "重打後的線都接上了，直接送去封膠，靠最終電測把關就好",
          "labelEn": "All the rebonded wires are attached, so go straight to molding and rely on the final electrical test",
          "feedbackZh": "電測只知道現在有沒有導通，看不出焊點太弱。它會在熱循環之後才脫落。",
          "feedbackEn": "Electrical test shows only whether it conducts now, not that the bond is weak. It lifts later under thermal cycling."
        },
        "hardstop": {
          "labelZh": "恢復生產後，每一條線都做拉力測試，確保沒有弱點",
          "labelEn": "After restart, pull-test every wire to make sure none is weak",
          "feedbackZh": "拉力測試會把線拉斷。每條都測，就沒有產品可以出貨了；首件與連續抽樣合格就夠。",
          "feedbackEn": "The pull test breaks the wire, so testing every one leaves nothing to ship. A passing first article and continued sampling are enough."
        }
      }
    }
  },
  "ch21": {
    "id": "ch21",
    "titleZh": "3D 矽穿孔 TSV 填孔空洞與微凸塊共面性 OCAP",
    "titleEn": "3D TSV Voiding & Micro-Bump Non-Coplanarity OCAP",
    "triggerZh": "聲學掃描顯微鏡 (C-SAM) 檢出中介層底部微凸塊橋接短路或晶粒底部填充膠空泡 (Underfill Void)。",
    "triggerEn": "Acoustic microscopy detects micro-bump bridging or underfill voiding in 2.5D/3D interposer stack.",
    "steps": [
      {
        "step": 1,
        "type": "trigger",
        "textZh": "聲學掃描顯微鏡 (C-SAM) 檢出中介層底部微凸塊橋接短路或晶粒底部填充膠空泡 (Underfill Void)。",
        "textEn": "Acoustic microscopy detects micro-bump bridging or underfill voiding in 2.5D/3D interposer stack."
      },
      {
        "step": 2,
        "type": "hold",
        "textZh": "MES 系統立即鎖定該批號",
        "textEn": "Immediate lot hold via MES"
      },
      {
        "step": 3,
        "type": "investigate",
        "textZh": "查核機台日誌與感測器數據",
        "textEn": "Audit tool logs and sensor traces"
      },
      {
        "step": 4,
        "type": "decision",
        "textZh": "評估是否符合重工或降規放行條件？",
        "textEn": "Assess rework vs scrap criteria"
      },
      {
        "step": 5,
        "type": "action",
        "textZh": "處置執行並更新 FDC 防呆閉鎖",
        "textEn": "Execute disposition & update FDC interlocks"
      }
    ],
    "containmentZh": "MES 系統執行批號凍結 (Lot Hold)，隔離受影響晶圓盒。",
    "containmentEn": "Execute MES lot hold and quarantine affected wafer carriers.",
    "rcaZh": "排查關鍵機台參數與前道工藝日誌。",
    "rcaEn": "Audit critical tool parameters and upstream process logs.",
    "dispositionZh": "工程師評估重工可行性，不可逆損傷則報廢。",
    "dispositionEn": "PE evaluates rework feasibility; scrap if unrecoverable.",
    "preventionZh": "更新 FDC 故障偵測管制界限，增設防呆互鎖。",
    "preventionEn": "Update FDC control limits and implement automated interlocks.",
    "drill": {
      "containment": {
        "optimal": {
          "labelZh": "鎖定該批號，同一組鍵合與點膠機暫停後面的堆疊",
          "labelEn": "Hold the lot and pause further stacking on the same bonder and dispenser",
          "feedbackZh": "處置精準：先停住還沒往上堆的模組，才不會再搭進更多好晶粒。",
          "feedbackEn": "Correct containment: pausing modules that are not yet stacked keeps more good dies from being lost."
        },
        "premature": {
          "labelZh": "先把散熱蓋裝完，最後再一起檢查",
          "labelEn": "Attach the lid first and inspect everything at the end",
          "feedbackZh": "裝上散熱蓋之後更難檢查，後面每多做一步，報廢的成本就更高。",
          "feedbackEn": "Inspection is harder under a lid, and every added step raises the cost of scrap."
        },
        "hardstop": {
          "labelZh": "所有 2.5D 與 3D 產品停止組裝",
          "labelEn": "Stop assembly of every 2.5D and 3D product",
          "feedbackZh": "異常只出現在這組機台做的模組。其他產線的掃描結果正常，不必停。",
          "feedbackEn": "Only modules from these tools show the fault. Other lines scan normally."
        }
      },
      "investigation": {
        "optimal": {
          "labelZh": "用 X-ray 確認橋接，再對照迴焊、翹曲與點膠紀錄",
          "labelEn": "Confirm bridging by X-ray, then compare reflow, warpage and dispense records",
          "feedbackZh": "排查有效：超音波適合看空洞，凸塊有沒有橋接要用 X-ray 才看得清楚。",
          "feedbackEn": "Effective: ultrasound is good for voids, while X-ray shows clearly whether bumps are bridged."
        },
        "premature": {
          "labelZh": "空洞是膠還沒流滿，延長填膠時間，讓空氣自己慢慢排掉就好",
          "labelEn": "Voids mean the underfill has not finished flowing, so extend the fill time and let the air escape",
          "feedbackZh": "空洞可能來自助焊劑殘留或流動路徑被擋住，只加時間不一定排得掉。橋接更不會因此消失。",
          "feedbackEn": "Voids may come from flux residue or a blocked flow path, which more time may not clear. Bridges will not go away at all."
        },
        "hardstop": {
          "labelZh": "把每一顆模組都磨開切片",
          "labelEn": "Grind open and section every module",
          "feedbackZh": "切片會毀掉整組晶粒。先用 X-ray 與超音波找出位置，只切需要確認的那一顆。",
          "feedbackEn": "Sectioning destroys all the dies in a module. Locate the fault by X-ray and ultrasound, then section only what must be confirmed."
        }
      },
      "decision": {
        "optimal": {
          "labelZh": "橋接短路的判廢；空洞依大小與位置對照允收標準",
          "labelEn": "Scrap shorted bridges; rate voids by size and position against the acceptance limits",
          "feedbackZh": "判斷有依據：填充膠固化後不能重做，但不是每個空洞都會影響凸塊的壽命。",
          "feedbackEn": "Sound basis: cured underfill cannot be redone, but not every void shortens the life of the bumps."
        },
        "premature": {
          "labelZh": "模組的電性測試已經通過，空洞不影響導通，可以不用管",
          "labelEn": "The module passes electrical test and voids do not affect conduction, so ignore them",
          "feedbackZh": "凸塊旁邊少了填充膠，熱脹冷縮的應力會集中在那裡，用一段時間才斷。",
          "feedbackEn": "Without underfill beside a bump, thermal stress concentrates there and the joint breaks after some time."
        },
        "hardstop": {
          "labelZh": "只要超音波出現異常訊號，整組模組報廢",
          "labelEn": "Scrap any module that shows an ultrasound signal",
          "feedbackZh": "晶粒邊緣也會產生假訊號，而且一組模組裡有很多顆好晶粒。要先確認訊號是真的。",
          "feedbackEn": "Die edges can give false signals, and a module holds many good dies. Confirm the signal first."
        }
      },
      "disposition": {
        "optimal": {
          "labelZh": "合格的抽樣做溫度循環後放行；迴焊與點膠條件修正後，先用試片確認",
          "labelEn": "Release passing units after temperature cycling on samples; confirm the new reflow and dispense settings on test pieces",
          "feedbackZh": "處置正確：空洞的風險在長期使用，所以要用溫度循環驗證，不能只看當下。",
          "feedbackEn": "Correct: the risk from voids is long term, so verify with temperature cycling, not only today's result."
        },
        "premature": {
          "labelZh": "已經找到點膠量的問題，調整之後就恢復量產，為了趕交期先不做掃描",
          "labelEn": "The dispense volume was the problem, so adjust it, resume production and skip the scan to meet the delivery date",
          "feedbackZh": "空洞從外面看不到。沒有掃描，就不知道調整有沒有效。",
          "feedbackEn": "Voids cannot be seen from outside. Without a scan nobody knows whether the change worked."
        },
        "hardstop": {
          "labelZh": "整條封裝線停下來，等所有產品都重新驗證完再開",
          "labelEn": "Stop the whole packaging line until every product has been requalified",
          "feedbackZh": "試片的 X-ray 與超音波合格，就證明修正有效，可以恢復，並維持每批抽樣掃描。其他產品沒有改條件。",
          "feedbackEn": "Test pieces that pass X-ray and ultrasound prove the fix. Resume and keep scanning samples from each lot; the other products did not change."
        }
      }
    }
  },
  "ch22": {
    "id": "ch22",
    "titleZh": "封裝氣密檢漏氦洩漏率超標 OCAP",
    "titleEn": "Hermetic Seal Helium Leak Rate Exceeded OCAP",
    "triggerZh": "質譜檢漏儀測出封裝氦氣洩漏率 > 1.0×10⁻⁸ atm·cc/s（教學門檻；實際上限依 MIL-STD-883 方法 1014 與內腔體積訂定）。",
    "triggerEn": "Mass spec measures helium leak rate > 1.0e-8 atm-cc/s (teaching threshold; the real limit follows MIL-STD-883 Method 1014 and the cavity volume).",
    "steps": [
      {
        "step": 1,
        "type": "trigger",
        "textZh": "質譜檢漏儀測出封裝氦氣洩漏率 > 1.0×10⁻⁸ atm·cc/s（教學門檻；實際上限依 MIL-STD-883 方法 1014 與內腔體積訂定）。",
        "textEn": "Mass spec measures helium leak rate > 1.0e-8 atm-cc/s (teaching threshold; the real limit follows MIL-STD-883 Method 1014 and the cavity volume)."
      },
      {
        "step": 2,
        "type": "hold",
        "textZh": "MES 系統立即鎖定該批號",
        "textEn": "Immediate lot hold via MES"
      },
      {
        "step": 3,
        "type": "investigate",
        "textZh": "查核機台日誌與感測器數據",
        "textEn": "Audit tool logs and sensor traces"
      },
      {
        "step": 4,
        "type": "decision",
        "textZh": "評估是否符合重工或降規放行條件？",
        "textEn": "Assess rework vs scrap criteria"
      },
      {
        "step": 5,
        "type": "action",
        "textZh": "處置執行並更新 FDC 防呆閉鎖",
        "textEn": "Execute disposition & update FDC interlocks"
      }
    ],
    "containmentZh": "MES 系統執行批號凍結 (Lot Hold)，隔離受影響晶圓盒。",
    "containmentEn": "Execute MES lot hold and quarantine affected wafer carriers.",
    "rcaZh": "排查關鍵機台參數與前道工藝日誌。",
    "rcaEn": "Audit critical tool parameters and upstream process logs.",
    "dispositionZh": "工程師評估重工可行性，不可逆損傷則報廢。",
    "dispositionEn": "PE evaluates rework feasibility; scrap if unrecoverable.",
    "preventionZh": "更新 FDC 故障偵測管制界限，增設防呆互鎖。",
    "preventionEn": "Update FDC control limits and implement automated interlocks.",
    "drill": {
      "containment": {
        "optimal": {
          "labelZh": "鎖定該批號，同一台封蓋機的後續批次暫停",
          "labelEn": "Hold the lot and pause later lots from the same lid sealer",
          "feedbackZh": "處置精準：漏氣多半發生在封蓋的焊縫，先停住同一台機台。",
          "feedbackEn": "Correct containment: leaks usually occur at the lid seal, so stop the same sealer first."
        },
        "premature": {
          "labelZh": "超標的幾顆再測一次，其他照常出貨",
          "labelEn": "Retest the failing units and ship the others",
          "feedbackZh": "同一批用同一組封蓋條件，其他顆也可能漏。先擋住出貨，再查範圍。",
          "feedbackEn": "The lot shares one sealing condition, so others may leak too. Stop shipment, then find the extent."
        },
        "hardstop": {
          "labelZh": "測試廠所有產品停止出貨",
          "labelEn": "Stop shipment of every product at the test site",
          "feedbackZh": "多數塑膠封裝本來就不是氣密封裝，不適用這項測試。範圍限在同一台封蓋機就好。",
          "feedbackEn": "Most plastic packages are not hermetic and do not take this test. Limit the scope to this sealer."
        }
      },
      "investigation": {
        "optimal": {
          "labelZh": "先校正檢漏儀，再加做粗漏測試並檢查焊縫",
          "labelEn": "Calibrate the detector, add a gross leak test and inspect the seal",
          "feedbackZh": "排查有效：漏孔太大時，氦氣早就跑光，細漏測試反而量不到，所以要搭配粗漏測試。",
          "feedbackEn": "Effective: with a large leak the helium has already escaped and the fine test misses it, so a gross leak test is needed as well."
        },
        "premature": {
          "labelZh": "讀值偏高可能是殘留的氦氣，延長抽真空，等讀值降到合格",
          "labelEn": "A high reading may be leftover helium, so keep pumping until the reading passes",
          "feedbackZh": "讀值變低，也可能是裡面的氦氣已經漏光，不代表封好了。",
          "feedbackEn": "A lower reading may mean that the helium inside has already leaked out, not that the seal is good."
        },
        "hardstop": {
          "labelZh": "先把封蓋機整台拆開檢修",
          "labelEn": "Take the whole lid sealer apart first",
          "feedbackZh": "焊縫的外觀與封蓋參數都有紀錄。還沒確認檢漏儀準不準，就拆機台太早了。",
          "feedbackEn": "Seal appearance and sealing settings are on record. Opening the machine before checking the detector is too early."
        }
      },
      "decision": {
        "optimal": {
          "labelZh": "依內腔體積查漏率上限，並排除表面吸附的氦氣",
          "labelEn": "Find the leak limit for the cavity volume and rule out helium adsorbed on the surface",
          "feedbackZh": "判斷有依據：內腔越小，同樣的漏率影響越大，所以標準的上限和體積有關。",
          "feedbackEn": "Sound basis: the smaller the cavity, the more a given leak matters, so the limit depends on volume."
        },
        "premature": {
          "labelZh": "電性功能都正常，漏率又只超過一點點，當作合格品放行就好",
          "labelEn": "All electrical functions work and the leak rate is only slightly high, so release the parts as good",
          "feedbackZh": "水氣要一段時間才會滲進去。現在功能正常，之後仍可能因為腐蝕而失效。",
          "feedbackEn": "Moisture takes time to get in. A part that works today can still fail later from corrosion."
        },
        "hardstop": {
          "labelZh": "抽到一顆超標，整批判廢",
          "labelEn": "Scrap the whole lot because one unit exceeds the limit",
          "feedbackZh": "檢漏是非破壞的測試。全批逐顆測過，就能把好的分出來。",
          "feedbackEn": "Leak testing is non-destructive. Test every unit and separate the good ones."
        }
      },
      "disposition": {
        "optimal": {
          "labelZh": "全批逐顆檢漏，剔除不合格品；封蓋參數修正後，再抽測細漏與粗漏",
          "labelEn": "Leak-test every unit and remove failures; after correcting the sealer, sample fine and gross leaks",
          "feedbackZh": "處置正確：產品全檢，機台用兩種測試證明，大漏與小漏都不會放過。",
          "feedbackEn": "Correct: test all the product and prove the sealer with both tests, so neither large nor small leaks escape."
        },
        "premature": {
          "labelZh": "漏的只是焊縫，在外面補一圈膠封住，讀值降到合格以後就放行出貨",
          "labelEn": "Only the seal leaks, so add a bead of glue around it and release the units once the reading passes",
          "feedbackZh": "一般的膠擋不住水氣慢慢滲透，也會蓋住漏孔，讓之後的檢查看不出來。",
          "feedbackEn": "Ordinary glue does not stop moisture from seeping in, and it hides the leak from later inspection."
        },
        "hardstop": {
          "labelZh": "之後每一顆都做內部水氣分析，合格才出貨",
          "labelEn": "From now on, run internal moisture analysis on every unit before shipment",
          "feedbackZh": "內部水氣分析要把封裝打開，做過的就不能出貨。抽樣做就夠了。",
          "feedbackEn": "Internal moisture analysis opens the package, so a tested unit cannot ship. Samples are enough."
        }
      }
    }
  },
  "ch23": {
    "id": "ch23",
    "titleZh": "智慧製造 Q-Time 逾時與天車排程壅塞 OCAP",
    "titleEn": "Smart Fab Q-Time Violation & AMHS Grid Congestion OCAP",
    "triggerZh": "晶圓於微影至蝕刻間之暫存時間超過 Q-Time 4 小時上限，MES 自動發出警報並鎖批。",
    "triggerEn": "Wafer lot transit between litho and etch exceeds the 4-hour Q-time limit, and MES raises an alarm and holds the lot.",
    "steps": [
      {
        "step": 1,
        "type": "trigger",
        "textZh": "晶圓於微影至蝕刻間之暫存時間超過 Q-Time 4 小時上限，MES 自動發出警報並鎖批。",
        "textEn": "Wafer lot transit between litho and etch exceeds the 4-hour Q-time limit, and MES raises an alarm and holds the lot."
      },
      {
        "step": 2,
        "type": "hold",
        "textZh": "MES 系統立即鎖定該批號",
        "textEn": "Immediate lot hold via MES"
      },
      {
        "step": 3,
        "type": "investigate",
        "textZh": "查核機台日誌與感測器數據",
        "textEn": "Audit tool logs and sensor traces"
      },
      {
        "step": 4,
        "type": "decision",
        "textZh": "評估是否符合重工或降規放行條件？",
        "textEn": "Assess rework vs scrap criteria"
      },
      {
        "step": 5,
        "type": "action",
        "textZh": "處置執行並更新 FDC 防呆閉鎖",
        "textEn": "Execute disposition & update FDC interlocks"
      }
    ],
    "containmentZh": "MES 系統執行批號凍結 (Lot Hold)，隔離受影響晶圓盒。",
    "containmentEn": "Execute MES lot hold and quarantine affected wafer carriers.",
    "rcaZh": "排查關鍵機台參數與前道工藝日誌。",
    "rcaEn": "Audit critical tool parameters and upstream process logs.",
    "dispositionZh": "工程師評估重工可行性，不可逆損傷則報廢。",
    "dispositionEn": "PE evaluates rework feasibility; scrap if unrecoverable.",
    "preventionZh": "更新 FDC 故障偵測管制界限，增設防呆互鎖。",
    "preventionEn": "Update FDC control limits and implement automated interlocks.",
    "drill": {
      "containment": {
        "optimal": {
          "labelZh": "鎖定該批號，並暫停上游微影站再放批次進來",
          "labelEn": "Hold the lot and stop lithography from releasing more lots into this loop",
          "feedbackZh": "處置精準：下游還沒恢復時，上游繼續放，只會有更多批次逾時。",
          "feedbackEn": "Correct containment: while the downstream step is blocked, releasing more lots only makes more of them expire."
        },
        "premature": {
          "labelZh": "手動延長 Q-Time 上限，讓批次直接進蝕刻",
          "labelEn": "Extend the Q-time limit by hand and send the lot to etch",
          "feedbackZh": "上限是依光阻與薄膜的變化訂的。改系統的數字，晶圓的狀況不會跟著變好。",
          "feedbackEn": "The limit comes from how resist and film change with time. A new number in the system does not improve the wafer."
        },
        "hardstop": {
          "labelZh": "停掉整條產線的自動派工",
          "labelEn": "Shut down automatic dispatch for the whole line",
          "feedbackZh": "逾時只發生在這一段。全線改用人工派工，會讓更多有 Q-Time 的批次逾時。",
          "feedbackEn": "Only this segment expired. Manual dispatch across the line would push more timed lots past their limits."
        }
      },
      "investigation": {
        "optimal": {
          "labelZh": "查這一批在哪裡等待、下游何時停機，以及當時迴路裡有多少批次",
          "labelEn": "Find where the lot waited, when the downstream tool went down and how many lots were in the loop",
          "feedbackZh": "排查有效：逾時多半不是一批的問題，而是下游停機時上游沒有跟著停。",
          "feedbackEn": "Effective: an expiry is rarely about one lot. The upstream step usually kept going after the downstream tool stopped."
        },
        "premature": {
          "labelZh": "這次只有一批逾時，當作單一事件，在系統補登原因就可以結案",
          "labelEn": "Only one lot expired this time, so treat it as a single event, log a reason and close the case",
          "feedbackZh": "同樣的條件再出現，還是會有批次逾時。要找出為什麼會排這麼久。",
          "feedbackEn": "The next time the same conditions occur, lots will expire again. Find out why the queue became so long."
        },
        "hardstop": {
          "labelZh": "先重新安裝派工系統，再看會不會發生",
          "labelEn": "Reinstall the dispatch system and see whether it happens again",
          "feedbackZh": "派工與機台的時間紀錄都還在，可以先查。重裝系統會讓全廠停擺，也可能蓋掉紀錄。",
          "feedbackEn": "Dispatch and tool time records are available. Reinstalling stops the fab and may erase them."
        }
      },
      "decision": {
        "optimal": {
          "labelZh": "量線寬與缺陷；圖形有變而且還沒蝕刻，就去除光阻重做",
          "labelEn": "Measure CD and defects; if the pattern changed and is not yet etched, strip and redo",
          "feedbackZh": "判斷有依據：逾時代表有風險，不代表一定不良，要由量測結果決定。",
          "feedbackEn": "Sound basis: an expired limit means risk, not certain failure. The measurement decides."
        },
        "premature": {
          "labelZh": "只超過幾分鐘，光阻不會馬上壞掉，為了不再拖延，不量測直接放行",
          "labelEn": "It is only a few minutes over and resist does not fail at once, so release without measuring to avoid more delay",
          "feedbackZh": "超過多久會出問題，要看量測才知道。直接放行，蝕刻之後就沒有重做的機會了。",
          "feedbackEn": "Only a measurement shows whether the delay mattered. After etch the lot can no longer be redone."
        },
        "hardstop": {
          "labelZh": "逾時的批次一律判廢",
          "labelEn": "Scrap every lot past the limit",
          "feedbackZh": "還沒蝕刻，圖形只在光阻上，去除之後可以重做。",
          "feedbackEn": "Before etch the pattern exists only in resist, so it can be stripped and redone."
        }
      },
      "disposition": {
        "optimal": {
          "labelZh": "依量測結果處置；派工規則加上迴路的批次上限",
          "labelEn": "Act on the measurement and cap the number of lots allowed in the loop",
          "feedbackZh": "處置正確：除了救這一批，下游停機時，系統也會因為迴路滿了而自動擋住上游。",
          "feedbackEn": "Correct: this rescues the lot, and when the downstream tool stops, a full loop now blocks the upstream step by itself."
        },
        "premature": {
          "labelZh": "處理完這一批就結案，派工規則不改",
          "labelEn": "Close the case after this lot and leave the dispatch rule unchanged",
          "feedbackZh": "下游機台總會再停機。規則沒改，下次逾時的可能是幾十批。",
          "feedbackEn": "The downstream tool will stop again some day. Without a new rule, dozens of lots may expire next time."
        },
        "hardstop": {
          "labelZh": "之後每一批進入迴路前，都要主管簽核",
          "labelEn": "From now on, require a manager's sign-off before any lot enters the loop",
          "feedbackZh": "批次上限會自動擋住上游，不必靠人把關。人工核准多一段等待時間，反而更容易逾時。",
          "feedbackEn": "The lot cap already blocks the upstream step by itself. Manual approval adds waiting time and makes another expiry more likely."
        }
      }
    }
  },
  "ch24": {
    "id": "ch24",
    "titleZh": "處理器 Rowhammer 擾動與暫態 IR Drop OCAP",
    "titleEn": "Rowhammer Disturbance & Transient IR Drop Voltage Dip OCAP",
    "triggerZh": "系統級測試 (SLT) 在極限模式下檢出記憶體位元翻轉 (Bit Flip) 或暫態電源壓降 > 15%。",
    "triggerEn": "System-Level Test under stress detects memory bit flips or a transient supply drop > 15% of Vdd.",
    "steps": [
      {
        "step": 1,
        "type": "trigger",
        "textZh": "系統級測試 (SLT) 在極限模式下檢出記憶體位元翻轉 (Bit Flip) 或暫態電源壓降 > 15%。",
        "textEn": "System-Level Test under stress detects memory bit flips or a transient supply drop > 15% of Vdd."
      },
      {
        "step": 2,
        "type": "hold",
        "textZh": "MES 系統立即鎖定該批號",
        "textEn": "Immediate lot hold via MES"
      },
      {
        "step": 3,
        "type": "investigate",
        "textZh": "查核機台日誌與感測器數據",
        "textEn": "Audit tool logs and sensor traces"
      },
      {
        "step": 4,
        "type": "decision",
        "textZh": "評估是否符合重工或降規放行條件？",
        "textEn": "Assess rework vs scrap criteria"
      },
      {
        "step": 5,
        "type": "action",
        "textZh": "處置執行並更新 FDC 防呆閉鎖",
        "textEn": "Execute disposition & update FDC interlocks"
      }
    ],
    "containmentZh": "MES 系統執行批號凍結 (Lot Hold)，隔離受影響晶圓盒。",
    "containmentEn": "Execute MES lot hold and quarantine affected wafer carriers.",
    "rcaZh": "排查關鍵機台參數與前道工藝日誌。",
    "rcaEn": "Audit critical tool parameters and upstream process logs.",
    "dispositionZh": "工程師評估重工可行性，不可逆損傷則報廢。",
    "dispositionEn": "PE evaluates rework feasibility; scrap if unrecoverable.",
    "preventionZh": "更新 FDC 故障偵測管制界限，增設防呆互鎖。",
    "preventionEn": "Update FDC control limits and implement automated interlocks.",
    "drill": {
      "containment": {
        "optimal": {
          "labelZh": "鎖定該批號，並保留故障當下的紀錄與測試條件",
          "labelEn": "Hold the lot and keep the logs and test conditions from the failure",
          "feedbackZh": "處置精準：位元翻轉與電壓驟降都很難重現，當下的紀錄就是最重要的線索。",
          "feedbackEn": "Correct containment: bit flips and voltage dips are hard to reproduce, so the logs are the best clue."
        },
        "premature": {
          "labelZh": "重新開機再測一次，通過就算合格",
          "labelEn": "Reboot, test again and accept a pass",
          "feedbackZh": "這類錯誤本來就時有時無。重測通過，只代表這一次沒有遇到。",
          "feedbackEn": "These errors come and go. Passing a retest only means it did not happen this time."
        },
        "hardstop": {
          "labelZh": "停止所有產品的系統級測試",
          "labelEn": "Stop system-level test for every product",
          "feedbackZh": "測試的用途就是抓出這種問題。全部停掉，其他產品的不良品也沒有人攔。",
          "feedbackEn": "This test exists to catch such problems. Stopping it lets other products' failures through."
        }
      },
      "investigation": {
        "optimal": {
          "labelZh": "一次只改電壓或刷新率，看錯誤跟著哪一項變",
          "labelEn": "Vary only voltage or refresh at a time and see which one the errors follow",
          "feedbackZh": "排查有效：溫度與頻率固定，一次只改一項，才能分辨是供電不足還是記憶體受到干擾。",
          "feedbackEn": "Effective: with temperature and frequency fixed, changing one thing at a time separates weak power delivery from memory disturbance."
        },
        "premature": {
          "labelZh": "位元翻轉多半是電壓不夠，調高工作電壓，錯誤消失就結案",
          "labelEn": "Bit flips usually mean low voltage, so raise the operating voltage and close the case when errors stop",
          "feedbackZh": "電壓調高會增加發熱與老化，也可能只是暫時蓋住問題，原因還是不知道。",
          "feedbackEn": "Higher voltage adds heat and aging, and it may only cover the problem. The cause is still unknown."
        },
        "hardstop": {
          "labelZh": "先重新設計電源供應的電路板",
          "labelEn": "Redesign the power supply board first",
          "feedbackZh": "還沒確定是供電的問題。先量故障瞬間的電壓，再決定要不要動硬體。",
          "feedbackEn": "Power is not yet proven to be the cause. Measure the voltage at the moment of failure before touching hardware."
        }
      },
      "decision": {
        "optimal": {
          "labelZh": "看最差的電壓與溫度下，核可的韌體設定還有沒有餘裕",
          "labelEn": "See whether approved firmware settings still leave margin at the worst voltage and temperature",
          "feedbackZh": "判斷有依據：在一般條件下沒有錯誤還不夠，要在最差的條件下也有餘裕。",
          "feedbackEn": "Sound basis: no errors under normal conditions is not enough. There must be margin at the worst case too."
        },
        "premature": {
          "labelZh": "系統有錯誤更正碼，偶爾翻轉一個位元會自動修好，可以不用管",
          "labelEn": "The system has error correction and repairs an occasional flipped bit by itself, so ignore it",
          "feedbackZh": "錯誤更正碼能修正的數量有限，也保護不到沒有加上更正碼的邏輯電路。",
          "feedbackEn": "Error correction can fix only a limited number of bits, and it does not cover logic without such codes."
        },
        "hardstop": {
          "labelZh": "出現過一次位元翻轉，整批判廢",
          "labelEn": "Scrap the whole lot because one bit flipped",
          "feedbackZh": "原因可能是測試設定或韌體。先分辨，晶片本身也許沒有問題。",
          "feedbackEn": "The cause may be the test setup or firmware. Separate them first; the chip itself may be fine."
        }
      },
      "disposition": {
        "optimal": {
          "labelZh": "有餘裕的搭配核可韌體放行，不足的降頻分級或判廢；把這組條件加入測試",
          "labelEn": "Release units with margin on approved firmware, down-bin or scrap the rest, and add this condition to the test",
          "feedbackZh": "處置正確：這次怎麼抓到的，就把那組條件留在測試裡，下次能自動攔住。",
          "feedbackEn": "Correct: keep the condition that caught the fault in the test so that it is stopped automatically next time."
        },
        "premature": {
          "labelZh": "韌體改好、錯誤也不再出現，就全面更新，不必做回歸測試",
          "labelEn": "The firmware is fixed and the errors are gone, so roll it out everywhere without regression tests",
          "feedbackZh": "刷新率或時脈一改，效能與功耗都會變。沒有回歸測試，可能換來新的問題。",
          "feedbackEn": "Changing refresh or clock settings alters speed and power. Without regression tests, new problems may appear."
        },
        "hardstop": {
          "labelZh": "為了保險，把這個產品全部降到最低頻率出貨",
          "labelEn": "To be safe, ship every unit of this product at the lowest frequency",
          "feedbackZh": "新韌體通過極限測試，就證明有餘裕。全部降頻，客戶拿到的效能不符合規格。",
          "feedbackEn": "Passing stress tests on the new firmware proves the margin. Slowing everything down gives customers less than the specified performance."
        }
      }
    }
  },
  "app-glossary": {
    "id": "app-glossary",
    "titleZh": "橢圓偏光量測雷射偏振相位差校準 OCAP",
    "titleEn": "Ellipsometer Laser Phase Angle Calibration OCAP",
    "triggerZh": "標準二氧化矽校準片量測相位差 Δ 偏離標準值 > 0.05 度。",
    "triggerEn": "Delta phase angle on SiO2 reference standard drifts > 0.05 degrees.",
    "steps": [
      {
        "step": 1,
        "type": "trigger",
        "textZh": "標準二氧化矽校準片量測相位差 Δ 偏離標準值 > 0.05 度。",
        "textEn": "Delta phase angle on SiO2 reference standard drifts > 0.05 degrees."
      },
      {
        "step": 2,
        "type": "hold",
        "textZh": "MES 系統立即鎖定該批號",
        "textEn": "Immediate lot hold via MES"
      },
      {
        "step": 3,
        "type": "investigate",
        "textZh": "查核機台日誌與感測器數據",
        "textEn": "Audit tool logs and sensor traces"
      },
      {
        "step": 4,
        "type": "decision",
        "textZh": "評估是否符合重工或降規放行條件？",
        "textEn": "Assess rework vs scrap criteria"
      },
      {
        "step": 5,
        "type": "action",
        "textZh": "處置執行並更新 FDC 防呆閉鎖",
        "textEn": "Execute disposition & update FDC interlocks"
      }
    ],
    "containmentZh": "MES 系統執行批號凍結 (Lot Hold)，隔離受影響晶圓盒。",
    "containmentEn": "Execute MES lot hold and quarantine affected wafer carriers.",
    "rcaZh": "排查關鍵機台參數與前道工藝日誌。",
    "rcaEn": "Audit critical tool parameters and upstream process logs.",
    "dispositionZh": "工程師評估重工可行性，不可逆損傷則報廢。",
    "dispositionEn": "PE evaluates rework feasibility; scrap if unrecoverable.",
    "preventionZh": "更新 FDC 故障偵測管制界限，增設防呆互鎖。",
    "preventionEn": "Update FDC control limits and implement automated interlocks.",
    "drill": {
      "containment": {
        "optimal": {
          "labelZh": "停用這台橢偏儀，並鎖定它上次校驗合格後量過的批次",
          "labelEn": "Take this ellipsometer offline and hold the lots it measured since its last good check",
          "feedbackZh": "處置精準：標準片量不準，之前用它判定合格的膜厚也要重新確認。",
          "feedbackEn": "Correct containment: if the reference reads wrong, film thickness it passed earlier needs a second look."
        },
        "premature": {
          "labelZh": "在膜厚結果加上一個修正值，繼續量產品",
          "labelEn": "Add a correction to the thickness result and keep measuring",
          "feedbackZh": "相位差的偏移，對不同厚度的薄膜影響不一樣，一個固定的修正值不會都對。",
          "feedbackEn": "A phase shift affects films of different thickness differently, so one fixed correction cannot be right for all."
        },
        "hardstop": {
          "labelZh": "所有膜厚量測機一起停用",
          "labelEn": "Stop every film thickness tool",
          "feedbackZh": "只有這一台的標準片超標。其他機台可以接手，也能幫忙比對。",
          "feedbackEn": "Only this tool failed on the reference. The others can take over and help with the comparison."
        }
      },
      "investigation": {
        "optimal": {
          "labelZh": "先清潔並重新量測標準片，再查對準與光源",
          "labelEn": "Clean and remeasure the reference, then check alignment and the light source",
          "feedbackZh": "排查有效：標準片表面會慢慢吸附水氣與有機物，要先排除它，再懷疑機台。",
          "feedbackEn": "Effective: a reference slowly collects moisture and organics, so rule that out before suspecting the tool."
        },
        "premature": {
          "labelZh": "標準片用久了數值會變，把標準值改成現在量到的數字",
          "labelEn": "References change with age, so set the reference value to the current reading",
          "feedbackZh": "這樣一定會合格，但是標準就跟著機台一起偏了，以後也看不出異常。",
          "feedbackEn": "It will pass, but the standard now drifts with the tool and future faults stay hidden."
        },
        "hardstop": {
          "labelZh": "先更換光源與偵測器",
          "labelEn": "Replace the light source and detector first",
          "feedbackZh": "光學元件換掉後要整台重新校正。先確認標準片乾不乾淨，只要幾分鐘。",
          "feedbackEn": "New optics mean recalibrating the whole tool. Checking that the reference is clean takes minutes."
        }
      },
      "decision": {
        "optimal": {
          "labelZh": "把實際量到的偏差換算成膜厚誤差，再和產品的規格餘量相比",
          "labelEn": "Convert the measured deviation into a thickness error and compare it with the product's margin",
          "feedbackZh": "判斷有依據：角度本身看不出嚴重程度，換算成膜厚才能和規格比較。",
          "feedbackEn": "Sound basis: an angle says nothing about severity. Converted to thickness it can be compared with the specification."
        },
        "premature": {
          "labelZh": "相位差只偏了一點點，不會影響膜厚，量過的批次直接放行",
          "labelEn": "The phase is only slightly off and will not affect thickness, so release the measured lots",
          "feedbackZh": "薄膜很薄時，相位差很敏感，一點點偏移就可能超過厚度的允許範圍。",
          "feedbackEn": "For very thin films the phase is highly sensitive, and a tiny shift may exceed the thickness tolerance."
        },
        "hardstop": {
          "labelZh": "這段期間量過的批次全部判廢",
          "labelEn": "Scrap every lot measured during this period",
          "feedbackZh": "不準的是量測，不是晶圓。用合格的機台重新量測，就知道哪些有問題。",
          "feedbackEn": "The measurement is off, not the wafers. Remeasure on a qualified tool to see which are affected."
        }
      },
      "disposition": {
        "optimal": {
          "labelZh": "餘量不足的批次換機台重新量測；校驗回到標準值、重複性也合格才恢復",
          "labelEn": "Remeasure lots without margin on another tool; restart when calibration and repeatability both pass",
          "feedbackZh": "處置正確：量得準、又每次都量得一樣，才算恢復。",
          "feedbackEn": "Correct: the tool has recovered when it reads right and reads the same every time."
        },
        "premature": {
          "labelZh": "標準片已經量到合格，代表機台恢復正常，可以馬上接回所有產品的量測",
          "labelEn": "The reference has passed once, so the tool is back to normal and can take all product measurements again at once",
          "feedbackZh": "一次合格可能只是剛好。要多量幾次，確認數值不再漂移。",
          "feedbackEn": "One pass may be luck. Measure several times to confirm the drift has stopped."
        },
        "hardstop": {
          "labelZh": "恢復後，每片產品都量三次再取平均",
          "labelEn": "After restart, measure every product wafer three times and average",
          "feedbackZh": "校驗與重複性合格，就證明機台穩定。多量兩次只會讓量測站排隊。",
          "feedbackEn": "Passing calibration and repeatability shows that the tool is stable. Two extra readings only build a queue."
        }
      }
    }
  },
  "app-jargon": {
    "id": "app-jargon",
    "titleZh": "無塵室跨班交接與重要黃卡 Hot Lot 脫鏈 OCAP",
    "titleEn": "Shift Handover & Critical Hot Lot Tracking OCAP",
    "triggerZh": "跨班交接未完成電子簽核，或特定 Hot Lot 停留同一站點超過 2 小時未派工。",
    "triggerEn": "Electronic shift handover unsigned or designated Hot Lot idles > 2 hours.",
    "steps": [
      {
        "step": 1,
        "type": "trigger",
        "textZh": "跨班交接未完成電子簽核，或特定 Hot Lot 停留同一站點超過 2 小時未派工。",
        "textEn": "Electronic shift handover unsigned or designated Hot Lot idles > 2 hours."
      },
      {
        "step": 2,
        "type": "hold",
        "textZh": "MES 系統立即鎖定該批號",
        "textEn": "Immediate lot hold via MES"
      },
      {
        "step": 3,
        "type": "investigate",
        "textZh": "查核機台日誌與感測器數據",
        "textEn": "Audit tool logs and sensor traces"
      },
      {
        "step": 4,
        "type": "decision",
        "textZh": "評估是否符合重工或降規放行條件？",
        "textEn": "Assess rework vs scrap criteria"
      },
      {
        "step": 5,
        "type": "action",
        "textZh": "處置執行並更新 FDC 防呆閉鎖",
        "textEn": "Execute disposition & update FDC interlocks"
      }
    ],
    "containmentZh": "MES 系統執行批號凍結 (Lot Hold)，隔離受影響晶圓盒。",
    "containmentEn": "Execute MES lot hold and quarantine affected wafer carriers.",
    "rcaZh": "排查關鍵機台參數與前道工藝日誌。",
    "rcaEn": "Audit critical tool parameters and upstream process logs.",
    "dispositionZh": "工程師評估重工可行性，不可逆損傷則報廢。",
    "dispositionEn": "PE evaluates rework feasibility; scrap if unrecoverable.",
    "preventionZh": "更新 FDC 故障偵測管制界限，增設防呆互鎖。",
    "preventionEn": "Update FDC control limits and implement automated interlocks.",
    "drill": {
      "containment": {
        "optimal": {
          "labelZh": "通知當班負責人接手，這一批先標示待確認，暫不派工",
          "labelEn": "Have the shift lead take over, mark the lot for review and do not dispatch it yet",
          "feedbackZh": "處置精準：先有人負責，再把批次停在原地，就不會在情況不明時被送走。",
          "feedbackEn": "Correct containment: once someone owns it and the lot stays put, it cannot move on while the situation is unclear."
        },
        "premature": {
          "labelZh": "先派工再說，交接單等上一班有空再補",
          "labelEn": "Dispatch now and let the previous shift fill in the handover later",
          "feedbackZh": "交接單上可能寫著這一批為什麼停住。沒看就派工，會跳過原本要做的檢查。",
          "feedbackEn": "The handover may say why the lot stopped. Dispatching without reading it may skip a required check."
        },
        "hardstop": {
          "labelZh": "整區停止派工，等所有交接單都補齊",
          "labelEn": "Stop dispatch in the whole area until every handover is complete",
          "feedbackZh": "只有這一批的狀態不清楚。其他批次有完整紀錄，可以照常派工。",
          "feedbackEn": "Only this lot is unclear. The others have complete records and can move as usual."
        }
      },
      "investigation": {
        "optimal": {
          "labelZh": "查 MES 的留置與過站紀錄，並聯絡上一班確認停留原因",
          "labelEn": "Check the hold and route history in MES and ask the previous shift why the lot stopped",
          "feedbackZh": "排查有效：系統紀錄告訴你發生什麼，上一班告訴你為什麼，兩邊要對得起來。",
          "feedbackEn": "Effective: the system shows what happened and the previous shift explains why. The two must agree."
        },
        "premature": {
          "labelZh": "聽現場人員說沒問題，就解除留置",
          "labelEn": "Release the hold because someone on the floor says it is fine",
          "feedbackZh": "口頭說法沒有紀錄，也沒有人負責。出了問題，查不到是誰依什麼理由解除的。",
          "feedbackEn": "A verbal statement leaves no record and no owner. If something goes wrong, nobody can tell who released it or why."
        },
        "hardstop": {
          "labelZh": "調出全廠一個月的交接紀錄，逐筆稽核",
          "labelEn": "Audit a month of handover records for the whole fab",
          "feedbackZh": "稽核可以之後再做。現在急的是這一批，查它自己的紀錄就夠了。",
          "feedbackEn": "An audit can wait. This lot is urgent, and its own records are enough."
        }
      },
      "decision": {
        "optimal": {
          "labelZh": "確認有沒有未解除的 Hold、Q-Time 剩多少、下一站能不能接",
          "labelEn": "Confirm any open hold, the Q-time left and whether the next step can take the lot",
          "feedbackZh": "判斷有依據：三項都清楚，才知道這一批能不能走、要多快走。",
          "feedbackEn": "Sound basis: with all three clear, you know whether the lot can move and how fast it must."
        },
        "premature": {
          "labelZh": "Hot Lot 是最高優先，又已經停了兩小時，看到就直接插隊派工",
          "labelEn": "A hot lot has top priority and has already lost two hours, so push it to the front at once",
          "feedbackZh": "優先只代表排在前面，不代表可以跳過 Hold 或檢查。",
          "feedbackEn": "Priority means going first. It does not mean skipping a hold or a check."
        },
        "hardstop": {
          "labelZh": "停留超過兩小時，整批判廢",
          "labelEn": "Scrap the lot because it waited more than two hours",
          "feedbackZh": "停太久是交期的問題，不等於品質不良。有 Q-Time 的站，照規定量測後再決定。",
          "feedbackEn": "A long wait is a delivery problem, not a quality failure. Where a Q-time applies, measure as required and then decide."
        }
      },
      "disposition": {
        "optimal": {
          "labelZh": "補齊簽核並寫明處置，安排下一站；交接沒簽就自動通知主管",
          "labelEn": "Complete the sign-off, record the action and schedule the next step; alert a supervisor when a handover is unsigned",
          "feedbackZh": "處置正確：這一批往前走，系統也多了一道提醒，下次不用等兩小時才發現。",
          "feedbackEn": "Correct: the lot moves on, and the system now warns before two hours are lost again."
        },
        "premature": {
          "labelZh": "派工之後就結案，停留的原因不必寫",
          "labelEn": "Close the case after dispatch without recording why it waited",
          "feedbackZh": "沒有寫下原因，下一班遇到同樣的情況還是會停住。",
          "feedbackEn": "Without a recorded cause, the next shift will stop at the same point."
        },
        "hardstop": {
          "labelZh": "之後每一批 Hot Lot 都要最高主管核准才能派工",
          "labelEn": "From now on, require top management approval before any hot lot is dispatched",
          "feedbackZh": "問題出在交接沒有簽，不是沒有人核准。多一層核准，會讓急件等更久，和 Hot Lot 的目的相反。",
          "feedbackEn": "The fault was an unsigned handover, not a missing approval. Another approval makes urgent lots wait longer, which defeats their purpose."
        }
      }
    }
  },
  "app-reading": {
    "id": "app-reading",
    "titleZh": "矽晶圓厚度全域變化量 TTV 超標 OCAP",
    "titleEn": "Wafer Total Thickness Variation (TTV) OCAP",
    "triggerZh": "300mm 晶圓全域厚度變化量 TTV > 1.0 µm，平坦度超出先進微影機晶圓載台吸附補償上限。",
    "triggerEn": "Wafer TTV > 1.0 µm, exceeding scanner chuck electrostatic leveling compensation margin.",
    "steps": [
      {
        "step": 1,
        "type": "trigger",
        "textZh": "300mm 晶圓全域厚度變化量 TTV > 1.0 µm，平坦度超出先進微影機晶圓載台吸附補償上限。",
        "textEn": "Wafer TTV > 1.0 µm, exceeding scanner chuck electrostatic leveling compensation margin."
      },
      {
        "step": 2,
        "type": "hold",
        "textZh": "MES 系統立即鎖定該批號",
        "textEn": "Immediate lot hold via MES"
      },
      {
        "step": 3,
        "type": "investigate",
        "textZh": "查核機台日誌與感測器數據",
        "textEn": "Audit tool logs and sensor traces"
      },
      {
        "step": 4,
        "type": "decision",
        "textZh": "評估是否符合重工或降規放行條件？",
        "textEn": "Assess rework vs scrap criteria"
      },
      {
        "step": 5,
        "type": "action",
        "textZh": "處置執行並更新 FDC 防呆閉鎖",
        "textEn": "Execute disposition & update FDC interlocks"
      }
    ],
    "containmentZh": "MES 系統執行批號凍結 (Lot Hold)，隔離受影響晶圓盒。",
    "containmentEn": "Execute MES lot hold and quarantine affected wafer carriers.",
    "rcaZh": "排查關鍵機台參數與前道工藝日誌。",
    "rcaEn": "Audit critical tool parameters and upstream process logs.",
    "dispositionZh": "工程師評估重工可行性，不可逆損傷則報廢。",
    "dispositionEn": "PE evaluates rework feasibility; scrap if unrecoverable.",
    "preventionZh": "更新 FDC 故障偵測管制界限，增設防呆互鎖。",
    "preventionEn": "Update FDC control limits and implement automated interlocks.",
    "drill": {
      "containment": {
        "optimal": {
          "labelZh": "鎖定該批號，先不要送進微影",
          "labelEn": "Hold the lot and keep it out of lithography",
          "feedbackZh": "處置精準：平坦度不足會在曝光時失焦，擋在微影之前，損失最小。",
          "feedbackEn": "Correct containment: poor flatness causes defocus at exposure, so stopping before lithography limits the loss."
        },
        "premature": {
          "labelZh": "先送去曝光，讓曝光機自己補平",
          "labelEn": "Expose the lot and let the scanner level it",
          "feedbackZh": "曝光機能補償整體的傾斜，補不了曝光區域裡的局部起伏。",
          "feedbackEn": "A scanner can correct overall tilt but not local bumps inside the exposure field."
        },
        "hardstop": {
          "labelZh": "同一供應商的晶圓全部停用",
          "labelEn": "Stop using every wafer from this supplier",
          "feedbackZh": "其他批次的進料檢驗合格。先確認是進料還是廠內造成的，再決定範圍。",
          "feedbackEn": "Other lots passed incoming inspection. Find out whether the cause is the supplier or the fab before setting the scope."
        }
      },
      "investigation": {
        "optimal": {
          "labelZh": "清潔背面後，重新量測整片的厚度分布",
          "labelEn": "Clean the backside and remeasure the thickness across the wafer",
          "feedbackZh": "排查有效：背面夾著微粒時，量起來也像厚度不均。先清潔再量，才分得清是進料、研磨還是微粒。",
          "feedbackEn": "Effective: a particle under the wafer also looks like uneven thickness. Clean first, then measure, to separate incoming material, grinding and particles."
        },
        "premature": {
          "labelZh": "厚度不均常常是背面微粒造成的，擦乾淨就判定正常放行",
          "labelEn": "Uneven thickness often comes from backside particles, so wipe them off and declare the lot normal",
          "feedbackZh": "微粒可能只是其中一個原因。清潔之後沒有重新量測，就不知道厚度到底合不合格。",
          "feedbackEn": "A particle may be only part of it. Without remeasuring after cleaning, the thickness is still unknown."
        },
        "hardstop": {
          "labelZh": "先把曝光機的晶圓載台拆下來送修",
          "labelEn": "Remove the scanner's wafer stage for repair first",
          "feedbackZh": "超標的是晶圓自己的厚度，還沒送進曝光機。沒有理由先動載台。",
          "feedbackEn": "The wafer itself is out of limits and has not reached the scanner. There is no reason to touch the stage."
        }
      },
      "decision": {
        "optimal": {
          "labelZh": "看曝光區域內的局部平坦度，和產品最關鍵那一層的焦深相比",
          "labelEn": "Compare local flatness inside the exposure field with the depth of focus of the product's most critical layer",
          "feedbackZh": "判斷有依據：TTV 是整片的數字。會不會失焦，要看每個曝光區域裡的起伏。",
          "feedbackEn": "Sound basis: TTV describes the whole wafer. Whether it defocuses depends on the variation inside each field."
        },
        "premature": {
          "labelZh": "TTV 只超過一點點，曝光機又能調平，照原計畫投最先進的產品",
          "labelEn": "TTV is only slightly over and the scanner can level the wafer, so start the most advanced product as planned",
          "feedbackZh": "最先進的產品焦深最小，最容易失焦。曝光機能調平整體的傾斜，補不了局部起伏。",
          "feedbackEn": "The most advanced product has the smallest depth of focus and defocuses first. The scanner levels overall tilt, not local variation."
        },
        "hardstop": {
          "labelZh": "TTV 超過 1.0 µm，整批判廢",
          "labelEn": "Scrap the whole lot because TTV exceeds 1.0 µm",
          "feedbackZh": "局部平坦度可能還合格，也可以改投要求較寬的產品，或轉作控片。",
          "feedbackEn": "Local flatness may still pass, or the wafers can go to a less demanding product or serve as monitors."
        }
      },
      "disposition": {
        "optimal": {
          "labelZh": "合格的改投平坦度要求較寬的產品，其餘轉作控片；確認是進料問題才退回供應商",
          "labelEn": "Start passing wafers on products with looser flatness limits and use the rest as monitors; return them only if the supplier is the cause",
          "feedbackZh": "處置正確：每片都有合適的用途，也只在確認來源之後才退貨。",
          "feedbackEn": "Correct: each wafer gets a suitable use, and wafers go back only once the source is confirmed."
        },
        "premature": {
          "labelZh": "換一批晶圓就能繼續生產，這一批先放在旁邊，厚度問題等有空再查",
          "labelEn": "Another lot keeps production going, so set this one aside and look into the thickness when there is time",
          "feedbackZh": "來源沒有查清楚，下一批還是可能超標，等到曝光失焦才會再發現。",
          "feedbackEn": "The source is still unknown, so the next lot may be out of limits too, and it surfaces only as defocus at exposure."
        },
        "hardstop": {
          "labelZh": "之後每一片進料都全檢，不再抽驗",
          "labelEn": "From now on, inspect every incoming wafer instead of sampling",
          "feedbackZh": "進料連續合格後，就可以回到抽驗。每片都檢，投片會一直等量測。",
          "feedbackEn": "After a run of good deliveries, sampling is enough. Full inspection keeps wafer starts waiting for metrology."
        }
      }
    }
  }
};
