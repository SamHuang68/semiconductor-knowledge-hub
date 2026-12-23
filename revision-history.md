# 修訂紀錄

> 2.1.0–2.6.0 當時沒有寫入本檔，只記在 README「專案特色」與 Git 提交訊息；本檔自 2.6.1 起恢復逐版記錄。
> 本檔原名 `修訂紀錄.md`。2.6.1 依規則 0013 改用英文檔名，歷史條目中的舊檔名保留原文，對照見下方「檔名英文化」條目。

## 3.5.5 · 2026-12-23 · 換頁、返回與斷線的功能錯誤

- 目的：先修健檢找到的功能錯誤，再談其他改善。Sam 2026-12-23「先修功能錯誤」。
- 修好的錯誤與根因：
  - 從章節中段點連結到首頁、分部或術語，新頁停在中段：只有章節頁會捲回頁首，其他頁沒有。
  - 按返回或重新整理後回不到原來那一段：章節載入完成後，程式一律捲到頁首，蓋掉瀏覽器還原的位置。
  - 切換語言會跳回頁首：同一個原因，按比例還原的位置隨後被蓋掉。
  - 往回捲時眼前的段落突然跳走 3,200–4,800px（Safari）：互動模型接近畫面才插入。Safari 27 起內建自動補位，但本站在捲動事件裡直接量版面（進度條與大綱標示），它就會放棄補位；Safari 26 以前沒有這項功能。
  - 手機轉向後跑掉約 1,600–2,400px，桌面上改變視窗寬度也會跑掉（最多約 1,850px）：整頁重新斷行，捲動位置沒有跟著調整。
  - 大綱與「直達微觀模型」停錯位置：跳完以後，上方的模型、圖與字型才到位。
  - 「跳至主要內容」變成「找不到頁面」：連結的 # 被當成頁面路由。
  - 照片、計算機、測驗等視窗開著時，快捷鍵改到後面的頁面（換章、改字級）。
  - 斷線時換頁沒有任何說明：畫面留著上一章，或說成「找不到頁面」；而且恢復連線後仍然失敗，因為失敗的下載被記住了。
  - 英文靜態頁的「互動版」按鈕打開的是中文。
- 修改：
  - 新增 `reading-place.js`，集中處理閱讀位置。位置存在該筆瀏覽紀錄裡，記「第幾個小標＋離它多遠」。跳轉與還原後持續對準，使用者一捲動就停止。
  - `app.js`：捲動事件改在下一格才量版面，三種瀏覽器都用內建的補位；Safari 26 以前由 `reading-place.js` 補。前往章節的入口併成一個。語言切換改走同一條換頁流程。
  - `route-chrome.js`：載入失敗的說明與「再試一次」，整頁與局部（搜尋、行話字典、互動模型、延伸閱讀）共用。`data/chapters-data.js`、`data/search-index.js` 失敗後可重試。
  - `scripts/static-pages.mjs`：靜態頁進互動版時，把該頁語言設為偏好。
- 行為改變：重新整理停在原處，不再回到頁首；從搜尋、製程圖譜與 `[` `]` 換章也會留下瀏覽紀錄，按返回回到原來那一章；直達模型改成立即跳到，不再平滑捲動。
- 測試：新增 `scripts/verify-routes.mjs`，在瀏覽器裡打開 41 個路由的中英文版與各種視窗，再測換頁、返回、重新整理、轉向、斷線等，共 24 項，約一分鐘，已接到 `npm run verify:browser` 最前面。同一檢查在 3.5.4 上有 14 項不通過。另外故意放入 17 個執行時錯誤，抓到 14 個；漏掉的 3 個都在檢查沒有按的按鈕裡：設定選單的放大字級、收合本頁大綱、情境探索的「分享步驟」。測試用的伺服器從 `verify-zh-purity-and-layout.mjs` 移到 `scripts/static-server.mjs` 共用，並避開 Chrome 不連的連接埠（例如 6669）。版面檢查在電腦很忙時會誤報製程圖譜的一項：檢查把兩次捲動擠在同一格畫面裡，第二次被略過，3.5.4 就是如此。同時開 8 頁跑 64 次，發生 4 次；改成中間等一格後，64 次都正常。真人不會這麼快，產品沒有改。
- GitHub：`deploy.yml` 加上 `browser` 工作，每次推送時安裝 `playwright-core` 1.62.1 並跑這項檢查。它和部署同時進行，不通過也不擋部署；確認長期不誤報後再決定要不要擋。
- 合併前發現並修好：第一次推送（c8b57a7）在桌面寬度改變視窗大小時，會把固定在畫面上的「本頁大綱」當成正在讀的段落，跑掉最多約 7,500px；切換語言時若新語言的該節較短，會落到下一節。前者是補測時發現，後者由 GitHub 上的檢查抓到，兩者都已加進檢查。同一次檢查另外的不通過是誤報：用固定 px 選位置，換成 Linux 字型就落在別處；換章時網址先變、畫面後變，量到上一章。改用小標指定位置，並等畫面穩定才量。
- 驗證：`npm run verify` 21 項門禁、`node scripts/build-site.mjs` 與 `npm run verify:browser` 全數通過。Edge、Firefox、WebKit 另外實測手機與桌面寬度：返回、重新整理、大綱跳轉與往回捲誤差在 1–2px 內；轉橫後同一段落移動不超過 90px，轉回多半 1px 內（量 33 次，有一次 57px）；桌面連續改變視窗寬度後在 1px 內；模型晚 4.5 秒才下載好也停在原處。Safari 26 以前的情形是用關掉內建補位的方式模擬。未在實體手機測試。
- 未處理：開啟搜尋視窗時內文寬度少 12px，3.5.4 就有。

## 3.5.4 · 2026-12-23 · 放大圖內小字

- 目的：互動模型、章節圖與情境探索的圖，字太小看不清楚。Sam 2026-12-23「放大圖內小字」。
- 更正 3.5.3 的說明：當時寫「互動模型 43 個（最小 7.5px）」只量了每個模型的第一個分頁。全部重量後，28 個模型的 80 個分頁、中英文共 162 張圖，在 1440px 寬時每一張都有小於 12px 的字（最小 6.6px）。
- 根因：圖用固定寬度繪製，再縮到欄寬，字跟著縮小。模型原稿的字多半只有 9–12 級（最小 7.5），又和照片並排，1440px 寬時再縮成約八到九成；手機為了一次看到整張圖，縮到 3.4px。章節圖在手機維持 600px 寬，最小的字只剩 9–10px；第 0 章的資料圖沒有最小寬度，手機上只有 4.3px。
- 修改：
  - 互動模型（28 個 `engineering/*.js`）：字級一律 13 以上，碰到圖形或別的字的標籤移開或換行。
  - `engineering-diagram-reader.js`：打開時先看整張圖放得下、字又夠大就顯示全圖；否則放大到字約 12px，左右滑動看其餘部分。「看全圖」「閱讀比例」按鈕保留，按「看全圖」就回到原本的樣子。
  - `engineering-objects.css`、`design-system.css`：圖與照片並排時，圖欄至少 740px。並排或上下排列改看模型本身的寬度，滿 1020px 才並排，不再看視窗寬度；`engineering-object-controls.js` 為此多包一層外框來量寬度。
  - 章節圖（`pictorials/`、`section-diagrams.js`、`chapter-figures.js`）：最小字級 11，標籤與方塊跟著調整；760px 以下圖面寬度 600 → 700px，在圖框裡左右滑動。
  - 第 0 章資料圖（`sourced-charts.js`）：字級 13；860px 以下圖面至少 702px 寬，在圖框裡左右滑動。
  - 情境探索：手機與雙欄較窄時放大步驟圖的字，不需要左右滑動；1024–1400px 寬時鰭式電晶體圖加大；晶圓圖示的「Si」加大。
- 一併修好原本就看不全的字：第 0 章「亞太」被切成「太」、第 5 章英文「Silicon germanium」、第 22 章英文「different specifications」。
- 結果：390、768、1200、1440px 寬，中英文的章節圖、資料圖與情境圖都在 12px 以上；模型在 11.4px 以上（只差一點就放得下時維持整張圖，不多出左右捲動）。逐張比對新舊文字：章節圖 492 張相同；模型 160 個畫面有 157 個相同，另外 3 個是排版調整（第 3 章中英文的「·」改成換行，第 9 章英文「Marangoni surface-tension-gradient force」改寫成「Marangoni force (surface-tension gradient)」）。
- 取捨：手機上模型一打開是放大的局部，要左右滑動或按「看全圖」才看得到整張；章節圖與第 0 章資料圖在手機上要滑動的距離變長；模型寬度不到 1020px 時，圖與照片從並排改為上下排列，頁面變長。以視窗寬度來說，章節目錄收合時約在 981–1150px，展開時約在 981–1400px。
- 測試：`scripts/verify-svg-contrast.mjs` 加上五項檢查：字級、跑出圖框、互相重疊、被後面的圖形蓋住，以及模型的圖或照片被卡片切掉。字級用讀者打開時的預設畫面量，四種寬度加上 1200px 寬展開章節目錄，共 3,592 張圖。前四項在 3.5.3 有 1,838 筆不通過。`scripts/test-chapter-loading.mjs` 的圖面指紋更新，理由寫在檔內。`scripts/verify-bilingual-ui.mjs` 比對前先把分行的標籤併回同一段字，規則不變。`scripts/verify-legend-reading.mjs` 補上「捲到模型附近才載入」，否則等不到模型。
- 上線前審查發現並修好：章節目錄展開時內文變窄，視窗寬 1180–1400px 之間，模型的照片右側被切掉最多 156px。原本的檢查只量目錄收合的畫面，所以沒有發現；加上展開的畫面後，修正前有 142 筆不通過，修正後是 0。
- 驗證：`npm run verify` 21 項門禁、`node scripts/build-site.mjs`（335 檔、2,606 個相對參照）與 `npm run verify:browser`（版面 27 組、圖面 1,341 個畫面與 19,831 段文字、字級 3,592 張圖）全數通過。圖例閱讀的「操作」「交錯」案例通過；「畫面」案例與 `verify-engineering-object-operations.mjs` 在 3.5.3 就不通過，原因相同，未處理。自動檢查只用 Chromium；Firefox 與 WebKit 另外量過全部章節的中文手機寬度，以及第 4、20 章中英文的手機與桌機寬度，字級都符合，並確認第 4 章模型的四種檢視與全螢幕。未在實體手機測試。
- 未處理：視窗窄到 320px 時，情境探索步驟圖的字約 10.6px。

## 3.5.3 · 2026-12-23 · 第 23 章時序圖的字放大

- 目的：第 23 章「一批晶圓到站」的時序圖，中文筆畫粗糙、看不清楚。Sam 2026-12-23「修流程圖字型」。
- 更正 3.5.2 的說明：圖每種語言各一張，不是兩張；中文用的是微軟正黑體，不是點陣字。筆畫粗糙是因為字太小，單換字型不夠。英文版的字更小，3.5.2 沒有列出。
- 根因：圖由 Mermaid 畫成固定寬度（中文 1279px、英文 1633px），再縮到內文欄寬，字跟著縮小。3.3.0 改版把內文欄縮窄後，1440px 寬時圖從 1221px 變成 745px，中文字從 15.3px 變成 9.3px，英文只有 7.3px。768px 寬時中文 8.4px、英文 6.6px。當時沒有檢查這張圖的字級。
- 修改：
  - `app.js`：收緊時序圖的方塊與間距，字型改用網站圖面共用的 `--ds-font-figure`。
  - `data/chapters/ch23.js`：畫圖用的屬性加上換行標記，中文 2 處、英文 8 處，較長的訊息分成兩到三行。圖中文字沒有增減。離線備援、靜態頁與搜尋用的原始文字不變。
  - `styles.css`：圖小於內文欄時置中；760px 以下圖框維持至少 660px 寬，可左右滑動（原本是 640px 以下 820px，手機要滑動的距離變短）。
- 結果：中文 12.5–16px、英文 13.5–16px（320–1920px 共 13 種寬度）。圖比原本高，1440px 寬時中文從 403px 變成 598px、英文從 316px 變成 747px。
- 測試：`scripts/verify-svg-contrast.mjs` 改為等時序圖畫好才量（原本沒有等，可能漏量），並檢查 390、768、1440px 寬時字不小於 12px。同一檢查在 3.5.2 有 9 筆不通過。`scripts/verify-navigation-contract.mjs` 的正文雜湊更新：把換行標記還原後，雜湊等於舊基準，沒有其他差異。
- 驗證：`npm run verify` 21 項門禁、`node scripts/build-site.mjs`（335 檔、2,606 個相對參照）與 `npm run verify:browser`（版面 27 組，加上標籤對比 1,341 個畫面、19,447 段文字）全數通過。時序圖另外在 Chrome、Edge、Firefox、WebKit 看過畫面，並模擬沒有思源黑體的 Windows。未在實體手機與 Mac 上的 Safari 測試。
- 未處理：同一次掃描發現其他圖也有小於 12px 的字。1440px 寬時，章節圖中英合計 26 張（最小 10.6px），互動模型 43 個（最小 7.5px）；手機 390px 寬時更多，互動模型最小 3.8px。這些不在本次範圍。

## 3.5.2 · 2026-12-23 · 圖內標籤都看得清楚

- 目的：把圖裡對比不到 4.5 的標籤調到看得清楚。Sam 2026-12-23「修標籤對比」。
- 調查結果：比 3.5.0 列出的「少數標籤 3.75–4.34」多。重新量測中英文的所有圖、模型的每個按鈕與滑桿兩端，3.5.1 有 33 個標籤不合格，另有 2 個只在英文版不合格。分三種：
  - 顏色太淺：文字直接用同色系的線條色疊在淺色塊上，例如第 5、6、21 章的青綠字（4.34）、第 21 章「迴焊高溫」（2.80）。
  - 壓到別的圖形：第 4 章光阻標籤比色塊寬，兩端白字落在淡黃光阻上，對比只有 1.22；第 3、7、12、15、16、22、24 章也有標籤壓在深色圖形或線條上。
  - 整個被蓋住：第 1 章潔淨室模型的「操作人員」「低風速區間示意」被地板與機台蓋住，完全看不到。
- 根因：`scripts/verify-svg-contrast.mjs` 本來就負責檢查，但模型改成捲到才載入之後，它等不到模型就逾時，又沒有列入任何固定執行的檢查，一直沒有人發現。它也只量模型、只量中文，互動按鈕靠手寫名單，漏了光阻類型、離子種類、電晶體世代等，滑桿完全沒量。
- 修改：
  - 只加深文字色，線條與色塊不變；`pictorials/shared.js` 新增 `TEAL_D`、`RED_D` 給疊在色塊上的文字用。
  - 壓到圖形或被蓋住的標籤移到旁邊空白處，或加淺色描邊。文字內容一個都沒有刪減。
  - 第 22 章浴缸曲線示意圖的橫軸原本畫在頂端，切過「老化」兩個字；改回底部。
- 測試：
  - `scripts/verify-svg-contrast.mjs` 改寫後列入 `npm run verify:browser`。涵蓋章節圖、模型、情境探索、首頁、各篇、術語表與全景圖，中英文與琥珀主題。改以實際筆畫下方的顏色計算，所以「一半的字跑出色塊」與「整個被蓋住」都抓得到。模型的控制項改為自動尋找，不再靠名單。同一檢查在 3.5.1 有 192 筆不通過。
  - 尋找瀏覽器的程式抽成 `scripts/playwright-launch.mjs`，兩個瀏覽器檢查共用。
  - `scripts/test-chapter-loading.mjs` 的圖面指紋更新：424 張圖有 22 張不同，逐張比對只有文字顏色、一個標籤的位置與圈字母底色（改不透明）改變，線條、形狀與數值相同。
- 驗證：`npm run verify` 21 項門禁、`node scripts/build-site.mjs`（335 檔、2,606 個相對參照）與 `npm run verify:browser`（版面 27 組，加上標籤對比 1,341 個畫面、19,434 段文字）全數通過。修改過的圖逐張看過中文或英文畫面。只在 Chromium 量測，未在 Firefox、WebKit 與實體手機測試。
- 未處理：第 23 章兩張由 Mermaid 產生的流程圖，中文在 Windows 會用點陣字顯示，看得到但筆畫粗糙，3.5.1 就有。

## 3.5.1 · 2026-12-23 · 視窗開著時，背後的頁面不再捲動

- 目的：開啟搜尋、行話、全景圖或目錄時，背後的頁面還能捲動。Sam 2026-12-23「修背景捲動」。
- 調查結果：影響比 3.5.0 列出的大。全站 11 種視窗與面板中，只有全螢幕模型會鎖住頁面。全景圖、行話、搜尋、快捷鍵與手機目錄在 Chromium、Firefox、WebKit 都會捲到背後；照片、速算器、測驗、處置樹與圖例在 Firefox、WebKit 也會，在 Chromium 只有滑鼠停在頁面捲軸上時會。滾輪、觸控與鍵盤（PageDown、End）都會觸發。
- 根因：這些視窗只靠 `overscroll-behavior: contain`。它只對本身能捲動的區域有效，在遮罩、標題列或不需捲動的內容上滾動，照樣傳到頁面。
- 修改：`styles.css` 用一條共用規則，任何視窗或手機目錄開著時鎖住頁面，並保留捲軸的寬度，版面不會左右跳。`engineering-object-controls.js` 刪除全螢幕模型自己的鎖定。內容與操作不變。看得到的差異只在捲軸會占寬度的桌面瀏覽器：視窗開著時捲軸暫時消失、位置留白；照片視窗原本有 15px 壓在捲軸底下，現在完整排在捲軸左側，左右按鈕對稱。
- 沒有採用的做法：鎖 `html`。`body` 有 `overflow-x: hidden`，鎖 `html` 會讓 `body` 自成捲動區，開啟視窗時頁首會從頂端消失。
- 測試：`scripts/verify-zh-purity-and-layout.mjs` 新增檢查，逐一開啟 11 種視窗並滾動，頁面不得移動、頁首須留在頂端，全部關閉後頁面可以捲動；同一檢查在 3.5.0 不通過。
- 驗證：`npm run verify` 21 項門禁、`node scripts/build-site.mjs`（335 檔、2,606 個相對參照）與 `npm run verify:browser`（27 組）全數通過。Chromium、Firefox、WebKit 在 1440px 與 390px 逐一開啟 11 種視窗，以滾輪（Chromium 另測觸控）與鍵盤操作，頁面都不動；開關九種視窗共 216 次，關閉後位置都不變。視窗內容仍可捲動，換章與搜尋結果跳頁的位置與 3.5.0 相同。未在實體手機與 Mac 上的 Safari 測試。

## 3.5.0 · 2026-12-23 · 全站細節打磨

- 目的：讓網頁細節更有質感。Sam 2026-12-22「再一輪蜂群執行 讓網頁細節更有質感」。沿用 3.2.0–3.4.0「晶圓長卷」的版面與配色，不是另一次改版。
- 做法：多位代理分區檢查並提出修改，統一套用後，再由 8 位代理只讀驗收（內容、視窗、對比、寬度、瀏覽器、模型、美感、程式），逐項查證後才修。
- 外觀：
  - 模型卡、四種視窗、章節頁、情境頁、首頁與分部頁統一字級、行距、欄位對齊與間距；標題、按鈕與短句減少末行只剩一兩個字的情形。
  - 等寬字一律走 `--ds-font-mono`，圖內文字走新增的 `--ds-font-figure`。原本圖上直接寫 `monospace`，Windows 會用點陣字顯示中文。
  - 照片在並排與實體照片檢視不再裁切，改為顯示整張。16 條逐章指定高度的樣式刪除，改用一條通用規則。
  - 測驗作答後除了紅綠色，另標「正確答案」「你的答案」。
- 修正（都是 3.4.6 線上版就有的問題）：
  - 第 7 章峰值濃度的次方沒有上標，把 10²⁰ 顯示成 1020。
  - 列印 8D 報告時，印出的是章節頁，沒有報告；按「收合」也收不起來。
  - 滑過「下一站」時白字配淺底，對比只有 1.17。
  - 疊合檢視的標註依外框定位，最多偏離照片寬高的 25%。現在照片完整顯示並靠右，28 頁共 84 個標註都落在正確位置。
  - 捲到互動模型時，頁面大綱沒有標出目前位置。
  - 手機上放大照片後，手指拖不動；全螢幕模型上再開視窗，按一次 Esc 會兩層一起關。
  - 處置流程在視窗寬約 950px 以下折成兩列，箭頭指向空白；現在 900px 以下整組直排。
- 看得到的改變：直幅照片在實體照片檢視會比以前小，因為顯示的是整張；搜尋結果摘要不再重複章節標題與 📍 記號。內容、連結與操作入口都沒有減少。
- 測試：
  - `scripts/verify-zh-purity-and-layout.mjs` 新增 7 項檢查（滑過對比、大綱標記、標註對位、Esc 逐層關閉、8D 收合、8D 列印、觸控拖曳），同一檢查在 3.4.6 全部不通過；`scripts/verify-extended-features.mjs` 新增次方與等寬字檢查。
  - `scripts/test-chapter-loading.mjs` 的圖面指紋更新：424 張圖有 10 張不同，逐張比對只有文字顏色改變（提高對比），圖形與數值相同。
- 驗證：`npm run verify` 21 項門禁、`node scripts/build-site.mjs`（335 檔、2,606 個相對參照）與 `npm run verify:browser`（27 組）全數通過。新舊版在中英文與多種寬度下比對可見文字與控制項，沒有缺漏。Chromium、Firefox、WebKit 各以 4 種寬度走 11 條路由，共 132 頁次，沒有橫向溢出與主控台錯誤；3.4.4–3.4.6 修過的視窗行為在三種瀏覽器重測仍正常。
- 未處理：Safari 的滑桿圓鈕仍是系統樣式；開啟全景圖、行話、搜尋或目錄時，背後的頁面仍可捲動；圖內少數標籤對比為 3.75–4.34。這三項 3.4.6 就有。未在實體手機、Mac 上的 Safari 與螢幕閱讀軟體測試。

## 3.4.6 · 2026-12-22 · 照片方向鍵可連續使用，視窗換內容後不再失去鍵盤焦點

- 目的：照片放大視窗按「下一張」後，鍵盤方向鍵沒有反應。Sam 2026-12-22「修方向鍵」。
- 調查結果：影響比原先看到的大。Chromium、Firefox、WebKit 的方向鍵都只有第一下有效；以鍵盤停在「下一張」連按 Enter，也只換一張；`+`、`-` 縮放鍵在滑鼠按過「下一張」後同樣失效（Chromium、Firefox）。
- 根因：照片每次換張都以 `innerHTML` 重建整個視窗，原本的按鈕被換掉，鍵盤焦點掉到視窗外，而按鍵只在視窗內監聽。
- 同類掃描：全站只有照片與測驗兩種視窗這樣重建。測驗選答或提交後同樣失去焦點，選答後要按 6～7 次 Tab 才到「提交」。速算器已在 3.4.3 改用 `syncNode`，處置樹不重建，都不受影響。
- 修改：`engineering-object-controls.js` 的照片與測驗共用 `redrawModal` 重建內容，之後把焦點放回同一顆按鈕；按鈕已不在或停用時，放在視窗本身。滑鼠操作的外觀不變；用鍵盤提交測驗答案後，視窗會出現焦點外框。
- 測試：`scripts/verify-zh-purity-and-layout.mjs` 新增照片連續按鍵換張，以及測驗選答、提交後焦點的檢查；同一檢查在 3.4.5 的程式不通過。
- 驗證：`npm run verify` 21 項門禁、`node scripts/build-site.mjs`（335 檔、2,606 個相對參照）與 `npm run verify:browser`（27 組）全數通過。三種瀏覽器連按方向鍵 4 次、連按 Enter 3 次都逐張切換，按「下一張」或切換標記後方向鍵與縮放鍵可用，選答後按 3 次 Tab 到「提交」。滑鼠換張、切換標記、選答、提交、下一題後的畫面與 3.4.5 逐像素相同（三種瀏覽器 1280px，Chromium 另測 390px）。未以螢幕閱讀軟體與實體手機測試。

## 3.4.5 · 2026-12-22 · 拖曳照片不再選取文字，連續拖曳不會卡住

- 目的：照片放大視窗拖曳到標題列或下方說明時，那裡的文字會被反白。Sam 2026-12-22「修正反白」。
- 根因：按下照片後沒有擋掉瀏覽器的選字動作。3.4.4 以前就有，影響不只外觀：Chromium 與 WebKit 在文字反白後再拖一次照片，瀏覽器會改成拖走那段文字，放開後照片仍跟著滑鼠移動。Firefox 只會反白。
- 同類掃描：全站只有照片視窗自行處理滑鼠拖曳，沒有其他同類。
- 修改：`engineering-object-controls.js` 在按住照片期間擋下 `selectstart`，並清掉先前的選取（與原本點照片的結果相同）。沒有採用的做法：在 `mousedown` 擋預設動作，會讓點照片不再把鍵盤焦點帶回視窗，方向鍵失效；CSS `user-select` 在 WebKit 無效。
- 測試：`scripts/verify-zh-purity-and-layout.mjs` 的照片拖曳檢查改為連續拖兩次，並檢查沒有選取文字、焦點在視窗；原有的拖出範圍與放開即停檢查保留。同一檢查在 3.4.4 的程式不通過。
- 更正 3.4.4 的說明：Firefox 留住「過場或動畫還在播放時就關閉的視窗」只是暫時的，頁面一有滑鼠動作就會釋放（照片與速算器都由全部留著變成最多 1 個），不是一直留著。
- 驗證：`npm run verify` 21 項門禁、`node scripts/build-site.mjs`（335 檔、2,606 個相對參照）與 `npm run verify:browser`（27 組）全數通過。Chromium、Firefox、WebKit 從空白處與照片上拖到標題列、下方說明，都不再選取文字；標題文字仍可自行選取。照片視窗 46 個步驟的結果，三種瀏覽器已一致，與 3.4.4 的差異只有上述第二次拖曳之後的位置。四種彈窗關閉後仍無殘留。未在實體手機上測試。

## 3.4.4 · 2026-12-22 · 關閉後的彈窗不再留在頁面與記憶體

- 目的：3.4.3 測試時發現 Firefox 沒有釋放已關閉的速算器視窗。Sam 2026-12-22「修 Firefox 視窗沒釋放的問題」。
- 調查結果：
  - 速算器以真實滑鼠或鍵盤關閉時，Firefox 會正常釋放。先前量到 40 次全部留著，是測試在開啟後約兩個畫格內就關閉，按鈕外框的過場動畫還沒跑完；這種情況 Firefox 仍會留住，一般操作不會遇到，本次未處理。
  - 同類掃描四種彈窗（速算器、測驗、異常處置樹、照片），另外找到兩個一般操作就會發生的問題，不限 Firefox，見下。
- 根因：
  - 照片視窗每次開啟、換張或切換標記，都在 `window` 掛上兩個滑鼠監聽，從未移除，所以每一個關閉後的視窗都留在記憶體。
  - 移除視窗的動作寫在關閉鈕與視窗內的 Esc，沒有掛在 `close` 事件。照片換張後或測驗選答後焦點遺失，再按 Esc 時由瀏覽器關閉（Chromium、Firefox），視窗就留在頁面上；四種彈窗由瀏覽器自行關閉時也都如此。
- 修改：`engineering-object-controls.js` 的四種彈窗共用 `createModal` 建立，移除只掛在 `close` 事件；照片的 `window` 監聽只在按住拖曳期間存在。畫面與操作不變。
- 測試：`scripts/verify-zh-purity-and-layout.mjs` 新增照片拖曳、關閉後釋放、四種彈窗由瀏覽器關閉後移除的檢查；同一檢查在 3.4.3 的程式不通過。
- 驗證：`npm run verify` 21 項門禁、`node scripts/build-site.mjs`（335 檔、2,606 個相對參照）與 `npm run verify:browser`（27 組）全數通過。Chromium、Firefox、WebKit 各以真實滑鼠與 Esc 開關四種彈窗 8 次：照片由 8 個都留著變成 0 個，速算器與測驗為 0 個，處置樹只有瀏覽器暫時記住的最後 1 個，`window` 監聽不再增加。照片視窗的縮放、拖曳、拖出範圍、換張、標記與關閉後焦點，以 46 個步驟與 3.4.3 逐步比對（三種瀏覽器 1280px，Chromium 另測 390px），完全相同。未在實體手機上測試。

## 3.4.3 · 2026-12-22 · 速算器滑桿可連續拖曳，手機上圖內的字放大

- 目的：手機上速算器曲線圖的刻度字只有約 5px，看不清楚。Sam 2026-12-22「放大刻度字」。量測時另外發現滑桿無法連續拖曳，一併修正。
- 根因：
  - 刻度字：圖面固定以 520 寬繪製，再整張縮到手機寬度，字跟著縮小。
  - 滑桿：每次輸入都以 `innerHTML` 重建整個視窗，正在拖曳的滑桿被換掉，拖一次只動一格，鍵盤方向鍵也只動一次。28 個速算器共 92 個滑桿都受影響。先前的檢查只送出模擬的 `input` 事件，沒有真的拖曳，所以沒有發現。
- 同類掃描：以真實滑鼠拖曳互動模型的 46 個滑桿，都能連續拖曳，不受影響。
- 修改：
  - `engineering-object-controls.js`：速算器改用互動模型既有的 `syncNode` 更新畫面，保留原本的滑桿與按鈕；開啟、轉向或改視窗大小時，依實際寬度重畫曲線圖（最寬 520）。
  - `data/curve-plotter.js`：寬度小於 520 時，圖內文字為 12px，標題與目前工作點改成上下排列。寬度 520 的輸出與 3.4.2 逐字相同。
- 測試：`scripts/verify-zh-purity-and-layout.mjs` 新增真實拖曳與手機字級檢查；同一檢查在 3.4.2 的程式不通過。
- 驗證：`npm run verify` 21 項門禁、`node scripts/build-site.mjs`（335 檔、2,606 個相對參照）與 `npm run verify:browser`（27 組）全數通過。92 個速算器滑桿以真實滑鼠與鍵盤操作都能連續動作；Firefox、WebKit 與模擬手機觸控各抽一章，也能連續拖曳，拖曳後捲動位置不變。320、360、390、430、600px 的圖內文字都是 12px，中英文與各滑桿極值下無重疊、出框或橫向捲動。桌機圖以 3,574 組參數與 3.4.2 逐字比對，完全相同。未在實體手機上測試。`verify:browser` 第一次執行時，404 頁有 1 項「樣式表未正確載入」；當時電腦負載很高，也沒有請求失敗的紀錄，本次改動不涉及 404 頁使用的檔案。之後以 72 次載入嘗試重現都沒有發生，重跑後全數通過，原因未能確認。

## 3.4.2 · 2026-12-22 · 物理速算器的曲線與結果卡改用同一套計算

- 目的：第 4、5、6、7、8、21 章速算器的曲線與結果卡數字不同，部分或全部滑桿拉了曲線不變。Sam 2026-12-22「修曲線圖」。
- 根因：`data/curve-plotter.js` 的這 6 條曲線自 2.7.0 起各自寫了一份公式，讀取的參數名稱與速算器不同（例如 `lambda`、`tempC`、`prestonK`、`bumpPitch`），讀不到就靜默退回固定預設值。第 4 章多乘折射率 1.44、第 6 章用另一條經驗式。原有檢查也用錯的參數名稱呼叫，所以沒有發現。
- 同類掃描：11 條曲線逐一核對。第 10、14、16、17 章原本就一致；第 22 章是畫面上已註明的獨立示意曲線，不變。
- 修改：
  - `data/curve-plotter.js`：新增 6 個共用算式，`data/calculators-data.js` 的結果卡與曲線都改用它們。刻意不設預設值，名稱對不上時檢查會直接失敗。結果卡的數值不變。
  - 預設值下的工作點，舊 → 新：第 4 章 91.50 → 63.54 nm；第 5 章相對值 0.00 → 0.54 nm/min；第 6 章 0.56 → 0.77；第 7 章相對值 1.00 → 1.31×10²⁰ cm⁻³；第 8 章 108.00 → 28.80 nm/min；第 21 章預設 10 µm 時同為 10.0k，但先前拉滑桿不動。
  - 座標軸：第 5 章橫軸由 K 改為 °C，與溫度滑桿相同，縱軸由相對值改為 nm/min；第 7 章縱軸由相對值改為 cm⁻³，深度範圍由 300 改為 400 nm；第 8 章壓力範圍由 0.5–8.0 改為 0.5–5.0 psi，第 21 章間距範圍由 1–100 改為 0.5–150 µm，都與滑桿相同。
  - 第 5、21 章改用對數縱軸並標示「對數刻度」，數值跨多個數量級時仍看得出工作點位置。
  - 取樣由 50 段改為 200 段，並納入工作點，標記一定落在曲線上。百萬以上的數值改用科學記號。
- 測試：`scripts/verify-extended-features.mjs` 逐章核對參數名稱、工作點與結果卡、以及每個相關滑桿，共 10 條曲線、131 組設定。同一檢查在 3.4.1 的程式不通過，另以 6 種刻意放入的錯誤確認都會擋下。
- 驗證：`npm run verify` 21 項門禁、`node scripts/build-site.mjs`（335 檔、2,606 個相對參照）與 `npm run verify:browser`（27 組）全數通過。28 個速算器的結果卡以 7,126 組參數與 3.4.1 逐一比對，數值與文字相同；第 10、14、16、17、22 章圖上的文字以 58 組參數比對，也相同。在建置後的頁面逐一拉動每個滑桿並點每個預設按鈕（1440px 中英文、390px 中文，共 726 次），圖、結果卡與滑桿一致，標記都落在曲線上，無錯誤訊息。未在實體手機上測試；手機上圖內刻度字約 5px，是原本就有的問題，本次未改。

## 3.4.1 · 2026-12-22 · 物理速算器的公式改為正常排版

- 目的：物理速算器把公式顯示成 LaTeX 原始碼（例如 `R = k_1 \frac{\lambda}{\text{NA}}`）。Sam 2026-12-22「修公式顯示」。
- 根因：`engineering-object-controls.js` 把 `formulaLatex` 原樣放進 `<code>`，沒有經過全站共用的數學轉換 `inline-math.js`。
- 同類掃描：28 個模型的速算器、測驗與 OCAP 視窗，中英文共 168 個視窗，露出原始碼的只有速算器的 56 個公式；另在第 17 章模型卡找到 `z_{t-1}`，一併修正。圖內標註的 `F_drag`、`R_dep` 等純文字寫法不變。
- 修改：
  - `inline-math.js` 新增 `formulaHtml`，沿用同一個解析器：分數排成上下兩層，括號與內容同高，函數名、括號與次方不拆成兩行，多條公式各成一塊；讀屏念純文字版。正文、術語與行話用的行內寫法輸出不變。
  - `design-system.css`、`engineering-objects.css`：公式的版面與字級（15–18px，依螢幕寬度）。
  - `data/calculators-data.js`：4 條公式只調整空白、單位改為正體（第 3、10、22、24 章），數學內容不變。
- 測試：`scripts/test-inline-math.mjs` 新增 28 條公式的檢查（無殘留記號、每個分數都排成兩層）；`scripts/verify-zh-purity-and-layout.mjs` 開速算器時改為等公式排好。
- 驗證：`npm run verify` 21 項門禁、`node scripts/build-site.mjs`（335 檔、2,606 個相對參照）與 `npm run verify:browser`（27 組）全數通過。28 條公式在 1440、390、320px 逐一截圖檢視並與原式對照，無溢位；Firefox 與 WebKit 抽看 5 條，無錯誤。修正後重跑同類掃描，168 個視窗無殘留。未在實體手機上測試。

## 3.4.0 · 2026-12-22 · 情境探索、術語頁、製程全景圖與互動模型改版，按鈕圖示換成線條圖示

- 目的：分批改版的第三批（Sam 2026-12-22「開始第三批」，三項取捨經「照建議改」同意），把前兩批的版面、字級與材料色用到其餘頁面。
- 修改：
  - 情境探索（`scenario-explorer.js`、`scenario-explorer.css` 重寫、`hub-visuals.js`、`scenario-diagrams.js`、`index.html`）：開頭縮短，五個情境並列，流程圖提早出現，寬螢幕六站排成一列。照片先保留位置，載入時不推動版面。
  - 術語總表與字典（`glossary-page.js`、`design-system.css`、`styles.css`）：術語在左、解釋在右，依字母分段；篩選欄與字母列固定在頁首下方，手機的字母列改為單列左右滑動。
  - 製程全景圖（`wafer-scroll.js` 新增 `stationStackSvg`、`app.js`、`styles.css`、`index.html`）：剖面放大並改用首頁長卷的材料色，新增 01–12 站號列；手機捲到哪一站，剖面就換到哪一站；手機橫放時左邊是剖面、右邊是清單與模擬列。剖面依站序重畫，光阻在蝕刻後移除（舊圖的光阻一直留到第 12 站）。標示「教學示意，未按比例」。
  - 互動模型（`engineering-object-controls.js`、`engineering-objects.css`、`engineering/shared.js`、`engineering/ch05.js`）：標題移到最上方，工具按鈕排成一列並統一樣式，圖提早出現；參考說明移到圖的下方。測驗與 OCAP 視窗的高度改為配合內容。
  - 圖示（`icons.js`）：按鈕與標籤上的表情符號改為線條圖示，文字不變。模型狀態文字與圖內的 ⚠️、✓、✗ 未動。
  - 標題字型：字表納入情境探索、術語總表與彈窗標題（`scripts/heading-font-chars.mjs`）。共用字型檔由 43 KB 增為 67 KB，章節字型檔由 89 KB 減為 72 KB。
- 修正（3.3.0 上線版已有的錯誤）：
  - 情境探索點站點、換情境或換對照步驟後，畫面沒有移到該站解說，鍵盤焦點也遺失。原因是首頁與情境探索拆開後，捲動前的檢查仍在內容區內找外框 `.explorer`，條件永遠不成立。改為檢查內容區內的流程圖；換語言時保留捲動位置。瀏覽器測試新增這個情境，同一判斷在 3.3.0 不通過、在本版通過。
  - 按 J 開字典時，搜尋欄會多出一個「j」。
  - 字典的分類標籤被壓扁。
  - 術語頁按字母或開術語連結後，條目被頁首遮住。
  - 在模型的計算器、測驗或 OCAP 視窗按 Esc，會連帶收起段落大綱，焦點也跑掉。
  - 計算器與 OCAP 視窗有 6 種小字對比不足 4.5:1，已加深。
- 測試契約：`scripts/verify-extended-features.mjs` 版本號改為 3.4.0；`scripts/verify-zh-purity-and-layout.mjs` 新增情境探索點站點檢查，以及全景圖在 667×375 與 390×540 的選站點與捲動檢查，並改為持續捲到模型位置再等模型掛好（章節換好後會再回到頁首一次，原本只捲一次，剛好被蓋掉就逾時；3.3.0 與本版都能重現）。沒有放寬任何既有檢查。`scripts/static-pages.mjs` 改為整塊移除術語頁工具列，靜態頁文字不變。
- 既有能力對照（以 3.3.0 為基準，中英文共 110 個畫面逐一比對文字：情境探索全部站點、術語總表、字典、檢索、全景圖、25 章互動模型）：
  - 原樣保留：25 章互動模型、245 條術語、字典、檢索的文字，以及全景圖 12 站的說明、天車模擬與 Q-Time。
  - 經同意的改變：「十二個教學站點」「ISO 14644-1 潔淨室等級」「參考影像」只放在情境探索首頁，各站頁面改為一個連結；刪除「各部章節數」長條圖與其說明；手機字母列改為單列。
  - 文字調整：長條圖說明不再提本站計數；站點來源說明改為「站名與章節依本站教材編排」；全景圖提示改為「指到或捲到哪一站，剖面就演變到哪一站」。
  - 位置改變：全景圖卡片由多欄改為單欄清單，搭配站號列；模型的參考說明移到圖下方；「全螢幕」「複製 SVG」移到標題旁，手機排在工具按鈕下方。
- 上線前審查（Codex，PR #34）：矮螢幕（寬 759px 以下且高 560px 以下，例如橫放的 667×375）的全景圖改由整個視窗捲動，點站號後卡片不會捲進畫面，往下捲時剖面也不會跟著換。改為各尺寸都由清單捲動（`styles.css`），並加上上述檢查。
- 驗證：
  - `npm run verify` 的 21 項門禁逐項執行，全數通過；`node scripts/build-site.mjs`（335 檔、2,605 個相對參照）通過。
  - 瀏覽器：全景圖生命週期與訊號判讀腳本通過；情境探索在 1440 與 390px 各走 10 種操作，畫面與焦點位置正確；320–1440px 五種寬度、中英文共 90 個組合無水平溢位、無錯誤訊息；兩種主題 20 個畫面的文字對比達標。
  - 已知：部分較舊的操作腳本不在 `npm run verify` 內，在 3.3.0 與本版都因選擇器或歷史基準過期而未通過，原因相同，本版未修改。
  - 完整瀏覽器測試 `npm run verify:browser`（Sam 2026-12-22「開始上線」）：27 組全數通過。先前三次未過：第一次是上述等待模型的時序問題；第二次是英文版 390px 的第 18 章模型標題折成 3 行（上限 2 行），原因是手機標題的字重與字距改變，另有第 9、14、15、20 章的英文標題也多一行。手機標題的字重與字距改回 3.3.0 的設定後，28 個模型的中英文標題行數都與 3.3.0 相同；第三次是同一台電腦的其他工作占滿 CPU，開頁逾時，CPU 空下後重跑通過。上線前審查的全景圖修正完成後，21 項門禁、打包與 27 組瀏覽器測試再跑一次，全數通過；全景圖另在 15 種尺寸、中英文，以及 Firefox、WebKit 的 667×375 與 390×540 量過，選站點、捲動與天車模擬都一致。320×460 這類極小視窗，清單一開始只露出一小截，往下捲視窗即可看到。
  - Firefox 與 WebKit 在 1440 與 390px 走過情境探索、術語總表、全景圖與第 4 章模型，無錯誤。未在實體手機上測試。

## 3.3.0 · 2026-12-22 · 28 篇章節頁改版：開頭縮短、正文提早出現、本章重點移到右側

- 目的：分批改版的第二批（Sam 2026-12-22「開始改章節頁」），改 25 章與 3 篇附錄共用的版面。情境探索、術語頁、製程全景圖與互動模型的版面留待後續批次。
- 修改：
  - 開頭（`app.js`、`wafer-scroll.js`、`home.css`、`chapter.css`）：標題拆成章號、主題、副題，字級依標題長度計算；下方矽底帶放晶圓位置與閱讀進度；右側放該站的製程剖面（13 章），沒有對應站的 15 篇放晶圓與章節圖示。剖面沿用首頁長卷的圖，標示「示意，未按比例」。
  - 版面（`chapter.css` 新檔，`app.js`）：寬螢幕左側是本頁段落大綱，中間是正文，右側是本章重點；各節的名詞與現場經驗卡片排在該節右側，一節有兩張以上卡片時仍排在該節下方。版面依內容區寬度調整，左側章節欄展開時也適用。手機的順序是本章重點、工具列、大綱、正文。
  - 樣式：正文、圖說、表格、分節線、頁尾翻頁統一到共用字級與顏色；標題字型加一份章節用字子集（`assets/fonts/heading-serif-chapters.woff2`，87 KB，只在章節頁載入），`scripts/heading-font-chars.mjs` 一併檢查。移除 `design-system.css` 內已被取代的舊章節頁樣式與大綱窄條樣式。
  - 修正：`design-system.css` 把卡片內文第一個粗體後面的粗體字也排成獨立一行（例如「Rework」），改為只有開頭的粗體獨立成行。
  - 測試契約（版面變更）：`scripts/verify-zh-purity-and-layout.mjs` 的標題行數改量標題本身，章號另驗一行，上限不變；小標的字級檢查納入新的分節；新增「本章重點與正文不重疊」檢查。
  - 版本 3.2.0 → 3.3.0：`package.json`、`app.js`、`index.html`（`sync-static-shell.mjs --write`）、`scripts/verify-extended-features.mjs`。
- 既有能力對照（以 3.2.0 為基準，28 頁中英文逐頁比對文字、連結、按鈕、標題、圖、表）：
  - 原樣保留：教材文字、連結、按鈕、錨點、圖、表、收合區，以及 28 個工程物件與其按鈕。
  - 等價替換：「第 N 部」標籤由麵包屑的同名連結呈現；大綱由工具列內的收合選單改為寬螢幕左欄，預設展開，使用者選過的開合狀態照舊保留。
  - 位置改變：本章重點移到右側（Sam 同意）；名詞與現場經驗在寬螢幕排在正文右側；晶圓位置移到開頭；手機的工具列移到本章重點之後。
  - 視覺取捨：「晶圓站點軌跡」小標只留給螢幕閱讀器（同一區已有「晶圓位置」）；工具列翻頁、名詞與現場經驗小標前的裝飾圖示不再顯示；分節線的「◈」改為刻度尺，文字保留。1440px 寬時，有旁註的節圖寬由 934px 變為 795px，工程物件由 1,271px 變為 1,087px。
- 驗證：
  - `npm run verify` 的 21 項門禁、`node scripts/build-site.mjs`（335 檔、2,603 個相對參照）與 `npm run verify:browser`（27 組）全數通過。
  - 完整瀏覽器測試第一次有 1 組未過：英文版 390px、字級 22px 時，第 18 章的模型標題折成 3 行（上限 2 行）。原因是手機左右邊距由約 14.5px 變成 16px，標題少了 3px；邊距改為 14px 後重跑通過，測試標準未動。與 3.2.0 逐頁比對，28 頁中英文沒有其他因改版增加行數的模型標題。
  - Chromium 量測 28 頁中英文：無水平溢位；1440px 第一個小標的中位位置，中文由約 897px 提早到 593px，英文到 606px。章節頁版面契約（第 4、18、24 章，中英文，5 種寬度，加最大字級 22px）全數通過。
  - 操作 43 項通過：大綱、字級、收藏、複製連結、翻頁、情境連結、語言切換、章節欄開合、320–1440px 縮放、鍵盤順序。Firefox 與 WebKit 各看 4 個組合，無錯誤。抽測 10 個組合載入位移為 0；第 4、18、21 章在兩種主題下的正文對比達 4.5:1。
  - 限制：以上為本機結果，未在實體手機上測試。

## 3.2.0 · 2026-12-22 · 首頁改為製程剖面長卷、頁首整併設定選單、共用標題字型

- 目的：依 Sam「想要一個讓人驚豔的專業版面與全面美術排版更新」，分批改版的第一批，只做首頁、頁首與共用字級色彩。章節頁、情境探索、術語頁的版面留待後續批次。
- 修改：
  - 首頁（`index.html`、`home.css`、`wafer-scroll.js`、`fab-flow-diagram.js`、`app.js`）：首屏改為一張晶圓與十二站製程剖面長卷，點圖或站名都會切換下方說明；內容區不到 1180px 時長卷左右滑動。分部卡片改為目次，逐章列出名稱與已讀標記；新增五個情境問題的入口，無塵室實拍移到這一區，來源標示不變。
  - 頁首（`index.html`、`styles.css`、`app.js`）：導覽改為文字連結並標示目前頁面，檢索改為欄位樣式；主題、音效、快捷鍵、NVM Hub 與 Portal 收進「設定」選單，1180px 以下平鋪在「更多」面板。外部連結由兩份改為一份，寬窄版共用。
  - 共用設定（`design-tokens.css`）：新增標題與內文的字級、長卷用色；標題改用自行託管的 Noto Serif TC 粗體子集（`assets/fonts/`，43 KB，SIL OFL 1.1），`scripts/heading-font-chars.mjs` 檢查標題用字是否都在子集內，已加入 `npm run verify`。
  - 移除已無使用處的舊首頁與頁首樣式（`design-system.css`、`styles.css`）。
  - 測試契約（頁首結構變更，2026-12-22 經 Sam 同意）：`scripts/test-mobile-header.mjs` 改為檢查設定選單內的控制項與單一份外部連結；`scripts/verify-zh-purity-and-layout.mjs` 先展開設定選單再點快捷鍵，並檢查選單文字。
  - 版本 3.1.1 → 3.2.0：`package.json`、`app.js`、`index.html`（`sync-static-shell.mjs --write`）、`scripts/verify-extended-features.mjs`。
- 既有能力對照（Sam 同意的取捨）：主題、音效、快捷鍵與外部連結在寬螢幕多點一次；十二站卡片與站點圖示由長卷取代；分部卡片的章節小圖示改為章名清單。隨改版移除「分部總覽」小標；英文站名列改用短名，全名保留在提示文字與站點說明標題。站名、章節連結、閱讀進度、數字來源說明與照片授權標示都保留。
- 驗證：`npm run verify` 的 21 項門禁、`node scripts/build-site.mjs`（332 檔、2,601 個相對參照）與 `npm run verify:browser`（27 組）全數通過。以 Chromium 量測首頁中英文 320–1600px 各寬度、黃光主題與側欄展開：無水平溢位、無英文斷字、頁首與站名按鈕內容不超出邊框、載入位移為 0，亮色與黃光的文字對比皆達 4.5:1（大字 3:1）；設定選單、快捷鍵視窗、選站、方向鍵、切換語言、五個情境入口與已讀標記實際操作正常。以上為本機 Chromium 結果，未涵蓋實體手機與其他瀏覽器。

## 3.1.1 · 2026-12-15 · WSTS 公開數據改為 SVG 視覺化圖表、移除 N 欄儲存格直引並收合原始數據表

- 目的：解決 WSTS 全球半導體帳單金額（1986–2025）以 40 列長條文字加全展開表格過度佔用版面的問題，並徹底移除容易與半導體製程節點（如 N2／N3／N5／N10）混淆的 Excel `欄名 N`、`儲存格 N10`–`N244` 直引，改為清楚的 WSTS 官方出處標示。
- 修改：
  - `sourced-charts.js`：為 `wsts-worldwide-billings` 實作 1986–2025 精簡 SVG 垂直長條趨勢圖（含里程碑標註與每年度精確 `<title>` 提示），為 `wsts-region-billings` 實作 2024 vs 2025 四大地區 SVG 分組橫條比較圖；移除所有 `欄名 N`、`column N`、`儲存格 N10`–`N244` 欄位與文案，改以明確 WSTS 官方報告連結與版本說明呈現；將全站公開數據原始表格統一收合於 `<details class="sourced-table-details">`（保留完整原始數值可供展開核對）。
  - `design-system.css`：新增 `.sourced-svg-chart` 與 `.sourced-table-details` 淡色工程樣式。
  - `scripts/test-sourced-charts.mjs`：新增 SVG 圖表、收合表格與禁止暴露 `N 欄`／儲存格座標之永久回歸門禁。
  - 版本 3.1.0 → 3.1.1：`package.json`、`app.js`、`index.html`（`sync-static-shell.mjs --write`）、`scripts/verify-extended-features.mjs`。
- 驗證：`npm run verify`（20 項門禁）、`node scripts/build-site.mjs`、`npm run verify:browser`（28/28 群組）全數 PASS。

## 3.1.0 · 2026-12-15 · 參考 hub.samhuang68.org 全站編排進化、雙向語言純度清理與六視窗單行優先排版

- 目的：參考 `https://hub.samhuang68.org/` 網頁編排層次進行全站視覺與閱讀體驗升級，徹底解決 ZH／EN 雙向中英混雜，並於桌機、平板與手機六種視窗下全面落實不跨行優先排版（維持純靜態 HTML/CSS/JS 架構、完整保留既有章節與互動功能）。
- 修改：
  - 全站編排與視覺層次（`index.html`、`404.html`、`design-tokens.css`、`design-system.css`、`styles.css`、`scenario-explorer.css`、`engineering-objects.css`、`legend-viewer.css`、`signal-reading.css`）：對齊企業級知識中心編排節奏與留白層次，強化首頁、導覽列、分部總覽、情境探索與章節閱讀體驗。
  - 雙向語言純度與導覽互動（`app.js`、`fab-flow-diagram.js`、`glossary-page.js`、`route-chrome.js`、`scenario-explorer.js`、`data/real-photos.js`、`data/search-index.js`、`scripts/static-pages.mjs`）：徹底清理中／英文介面與搜尋／圖表標籤殘留混語，確保中文模式純繁體中文（僅保留標準半導體專有名詞／縮寫）、英文模式純英文。
  - 六視窗不跨行驗收強化（`scripts/verify-zh-purity-and-layout.mjs`）：擴充至 28 項無頭瀏覽器驗收群組，覆蓋 `1440×900` / `1280×800` / `1024×768` / `768×1024` / `390×844` / `320×568` 六種視窗與預設 `16.5px` / 最大 `A+ 22px` 字級，確保 `#fabFlowTitle` 與 `#homePartsTitle` 嚴格單行、單列頁首 `<= 64px`、零水平溢位與零裁切。
  - 版本 3.0.1 → 3.1.0：`package.json`、`app.js`、`index.html`（`sync-static-shell.mjs --write`）、`scripts/verify-extended-features.mjs`。
- 驗證：`node scripts/verify-js-syntax.mjs`（241 檔）、`npm run verify`（20 項門禁）、`node scripts/build-site.mjs`（327 檔、2,599 相對參照）與 `npm run verify:browser`（28/28 群組）全數 PASS；已與 `https://hub.samhuang68.org/` 實機截圖對照並通過冷啟動審查與對抗式實證。

## 3.0.1 · 2026-12-14 · 全站標題字級階梯與 12 站網格單行優先排版優化

- 目的：依使用者回饋（以「Twelve stations, one teaching order」為例，標題字級過大與 12 站卡片過窄導致普遍跨行），以「不跨行為優先原則」全面重整全站中／英文標題字級階梯與網格欄數。
- 修改：
  - `design-system.css`：收斂 `.home-hero h1` / `.part-entry h1`（`clamp(24px, 2.4vw, 34px)`）、`#home-fab-flow h2`（`clamp(19px, 1.65vw, 24px)`）、`.fab-flow-detail h3`（`clamp(16px, 1.4vw, 19px)`）與 `.article-headline`（移除 `max-width: 34ch` 並收斂至 `clamp(22px, 2vw, 30px)`）；將首頁 `#home-fab-flow .fab-flow-list` 與情境頁 `.fab-flow-strip` 桌機 6 欄過窄卡片改為 3 欄（平板 2 欄、行動 1 欄）並收斂 `.fab-station` 字級至 `13px`、站號圓章 `28px`；平板 `<=900px` 調整 `.fab-flow-detail` 動作按鈕移至第 3 列避免擠壓標題。
  - `scenario-explorer.css`、`styles.css`：同步收斂 `.explorer-hero h1`（`clamp(24px, 2.4vw, 34px)`）、`.section-heading h2` / `.explorer-library h2`（`clamp(18px, 1.6vw, 22px)`）、`.practice-panel h3`（`clamp(17px, 1.5vw, 21px)`）與 `.article-headline`。
  - 版本 3.0.0 → 3.0.1：`package.json`、`app.js`、`index.html`（`sync-static-shell.mjs --write`）、`scripts/verify-extended-features.mjs`。
- 驗證：Playwright 無頭瀏覽器跨中／英文、`1440×900` / `1280×800` / `768×1024` 全站掃描，確認除刻意 `<br>` 斷行外全數單行；`npm run verify`、`node scripts/build-site.mjs`、`npm run verify:browser` 全數 PASS。

## 3.0.0 · 2026-12-14 · 全面進化視覺與互動體驗、全站統一繁體中文並整合 v2.37.3–v2.37.9

- 目的：進行大幅度全面進化（視覺排版、資訊架構、8D 互動報告、首頁學習進度、平板頁首與抽屜 RWD）並解決全站中英混雜問題，同時完整保留遠端 `origin/main`（`v2.37.3`–`v2.37.9`，`7f8c20a`）之授權實拍照片、圖面技術修正、材料色 token 與零閃爍靜態殼層架構。
- 介面與語系一致性：`index.html`、`404.html`、`app.js`、`hub-visuals.js`、`fab-flow-diagram.js`、`scripts/static-pages.mjs`、`scripts/sync-static-shell.mjs` 全面對齊預設繁體中文（`zh-Hant`）體驗與零閃爍英文切換；移除中文介面中冗餘括號英文尾綴與混語提示，補齊 `signal-reading.js`、`scenario-practice.js`、`data/calculators-data.js`、`data/real-photos.js` 與 28 篇 `engineering/*.js` 繁體中文純度與雙語切換。
- 導覽與互動進化：首頁分部卡片新增即時章節已讀進度（`已讀 X / Y 章`）；修復 OCAP 彈窗 `.btn-print-8d` 並銜接 `data/eight-d-data.js` 實作 8D 異常報告檢視／列印／Markdown 匯出；修復平板 `641–860px` 頁首折合與跨斷點側欄抽屜同步；`404.html` 修正 `window.__SITE_ROOT` 子路徑與深層路徑導向基準。
- 設計系統與永久回歸門禁：對齊 Rule 0003 純亮色雙態主題與對比度（修復 `.ocap-badge`、`.quiz-badge`、`.calc-badge`、`.btn-print-8d`），新增 `scripts/verify-bilingual-ui.mjs` 第 8 節與 `scripts/verify-zh-purity-and-layout.mjs`（`npm run verify:browser`）。
- 保留與相容性：維持 25 章、3 附錄、76 條靜態頁面、授權實拍照片與材料色 token 完整保留，未新增外部依賴或個人署名。

## 2.37.9 · 2026-12-05 · 源汲極改摻雜矽色、STI 填滿氧化層、工程物件材料色與鎢 token

- 需求：Sam 指示自動續行第 6 輪，並親評第 5 輪活頁 `ch10-01-contacts`：源汲極淺青與氧化層淺藍太接近，讀成氧化層；兩側 STI 像空框藍邊而非填滿的氧化層。同時處理 backlog：逐章檢視工程物件深色剖面，只在明確表示該材料的元件套用 `--ds-mat-*`，並補上原先缺失的鎢（W）token。不處理路徑路由與 Search Console。
- 修改：
  - 新增材料色：`--ds-mat-doped-n-*`（n+ 源汲極，比基板深的冷灰，不用藍）、`--ds-mat-doped-p-*`（p+ 源汲極，暖灰，與 n+、多晶矽粉紅分開）、`--ds-mat-w-*`（鎢插塞，灰藍，與金屬閘 `#94a3b8`、鋁分開）。`W_PLUG` 改指向鎢 token。
  - 同一類問題（源汲極偏青／STI 空框或過白）：`ch10` 接觸窗剖面源汲極改 n+ 灰（STI 原本已是氧化層填色，對比拉開後可讀成填滿的氧化層）；`ch02` 電晶體鏈與漏電路徑剖面的源汲極、立體結構隔離層；`ch11` FEOL 總覽與 MOL 步驟的 STI／ILD／閘氧、n+/p+ 源汲極與閘極；`ch12` 平面漏電路徑的源汲極／絕緣層／閘極，以及 HKMG／GAA 流程中明確的氧化層、high-k、間隔物、矽鍺磊晶。章節附圖 `mosfet`／`feol`／`devices`／`dram`／`damascene`／`metalStack`／`pitch` 同步：源汲極改摻雜矽，幾乎全白的 STI／介電質改氧化層，誤用光阻琥珀或青綠的閘極改金屬閘，間隔物改氮化物，覆蓋層改氮化物，鎢插塞改鎢 token。井區與 N/P 教學圖（摻雜類型示意）維持慣用藍／粉，不改成材料灰。
  - 工程物件（只改剖面裡材質明確的層，不改錫球、裝飾、狀態色、UI 膠囊、水、井區疊色、夾斷／反轉通道）：`ch02` MOSFET 的金屬閘、HfO₂ high-k、P 型矽基板、N+ 源汲極；`ch11` STI 改實心氧化層（去掉半透明）、HKMG、間隔物、ILD、鎢插塞、BEOL 銅，SiGe／Si:C 磊晶源汲極改 `--ds-mat-epi`（差異改由標籤區分）；`ch10` 雙鑲嵌／超填／電遷移的 low-k 與銅、SiCN 帽層；`ch04` 光阻層與光阻機制圖的矽基板；`ch08` 碟化銅與介電質、微觀輪廓的露出銅；`ch09` RCA 矽基板與微蝕刻氧化層。`ch12` FinFET 等角圖先前已對齊 token，未再改。
  - 未改：n 型能帶／晶格教學藍、光阻負型對照綠、井區半透明疊色、夾斷與反轉狀態色、研磨液／抑制劑與加速劑、假圖形填補的示意綠、錫球、UPW／水膜、PVD 泛用膜、標題膠囊與指標卡。`ch13` NAND 堆疊部分填色材質不單一，本輪不動。
- 版本 2.37.8 → 2.37.9：`package.json`、頁尾、`scripts/verify-extended-features.mjs`；`FROZEN_DIAGRAM_SHA256` 因段落示意圖輸出有意改動而更新。
- 未做：全面改路徑路由；`robots.txt` 在子路徑下不被讀取（需 Sam 在 Search Console 提交 sitemap 或在站根加 `Sitemap:` 行）。Lighthouse CLS 偶發仍待觀察。
- 驗證：見 PR 說明。

## 2.37.8 · 2026-12-05 · 探針凸塊落地、去掉未查證車規宣稱、圖面壓線與材料色、語氣去驚嘆號

- 需求：Sam 指示自動續行第 5 輪，並親評第 4 輪活頁圖後指出三項新問題：ch19 探針凸塊懸空、針尖偏右上、凸塊內無意義的「−」；ch20 未查證的 AEC-Q100／Grade 0 宣稱與圖內驚嘆號；ch07 質量分離狹縫層層括號。並處理第 4 輪 backlog：次要壓線、剩餘材料色、ch08 退火後空白格、ch14 教學功耗標示。不處理路徑路由與 Search Console。
- 修改：
  - ch19 CP 探針：凸塊與焊墊坐在晶粒頂面（底與頂面對齊），針尖落在凸塊頂面中心；去掉看起來像「−」的白色刮痕線。Kelvin／過壓／Bin Map 圖說去掉驚嘆號與過當語氣。
  - ch20：刪除圖面與儀表板上「all pass AEC-Q100!」「Grade 0 頂級認證」「Grade 1 合格／未達車規 1000 次門檻」等未經查證宣稱，不以其他未查證說法取代。疲勞壽命改寫為模型結果，去掉驚嘆號與「狂增／激增／驟降」。
  - ch07：狹縫標籤改為「Mass-resolving slit: ¹¹B⁺ (boron)」／「狹縫質量分離：¹¹B⁺ (硼)」。
  - 壓線：ch06「After etching」移出輪廓線；ch06「Resist」上移離開電子符號；ch14 黃虛線框改到尺寸線下方、不碰箭頭；ch14 BSPDN「未核實」標籤移到最下一條軌線之下；ch08「The previous lots」內縮並可斷行，不再壓面板邊框。
  - ch08 凸出銅墊「After anneal」：畫出教科書式的熱膨脹（銅更凸、介電質間隙加大、仍無法貼合），不標數字。受控內凹與過深兩欄原本已有膨脹橋接／開路。
  - ch14 功耗看板補「示意例值，非實測數據」；原「教學模型功耗組成」標題保留。
  - 材料色：ch10 層間介電質與 STI／閘氧改 `--ds-mat-oxide-*`；銅阻障層改金屬閘 token（TaN/TiN）；接觸窗剖面的閘極改金屬閘色、側壁間隔物改氮化物綠。`DIEL_C`／`BARRIER`／`SPACER_C`／`LOWK` 常數對齊 token。工程物件 ch06 光阻改 `#fde68a`。泛用「被蝕刻材料」的青綠仍保留（未指明材質）。
  - 全站圖說／頁尾掃描：去掉圖內與相關說明的驚嘆號與過當行銷語氣（ch05 循環、附錄行話警示、ALD／兆聲／Marangoni／underfill 說明）。已標明未核實／教學示例的標籤（含 BSPDN、照片拍攝條件）保留，不刪除誠實標示。
- 版本 2.37.7 → 2.37.8：`package.json`、頁尾、`scripts/verify-extended-features.mjs`；`FROZEN_DIAGRAM_SHA256` 因段落示意圖輸出有意改動而更新。
- 未做：全面改路徑路由；`robots.txt` 在子路徑下不被讀取（需 Sam 在 Search Console 提交 sitemap 或在站根加 `Sitemap:` 行）。
- 驗證：見 PR 說明。

## 2.37.7 · 2026-12-05 · 中文訪客不閃英文、ch05 手機 LCP 延後非首屏模組、技術圖面稽核與材料色統一

- 需求：Sam 授權自動續行。第 4 輪四項：中文訪客首次繪製不閃英文且 CLS 維持 < 0.05；ch05 手機 LCP 3.2 s 找出延遲來源；ch00／01／02／06／07／08／10／13／14／19／20 與附錄的技術圖面稽核；剖面圖材料色改用 `--ds-mat-*`。
- 中文閃英文：`index.html` 靜態殼層是英文（2.37.6 起）。`<head>` 的開機腳本只讀 `localStorage.semi_preferred_lang`（與 `getPreferredLang` 同鍵），偏好中文時設 `html.skh-zh-pending`（`visibility:hidden`，版面高度保留），頁尾內嵌腳本在首次繪製前用 `I18N.zh` 換字後解除；3 秒保險。換字表由 `scripts/sync-static-shell.mjs --write` 產生，`--check` 進 `npm run verify`。**沒有**改用 `navigator.language` 當預設：既有契約與測試規定第一次造訪是英文（`getPreferredLang`），語言切換鈕寫入偏好後才會是中文。把 `app.js` 延遲 2.5 s 的測試中，中文偏好在 1.2 s 時已是中文標題，位移 0。
- ch05 手機 LCP：主因是首屏外的工程物件模組與資料在載入期間佔滿主執行緒。`app.js` 新增 `whenNearViewport`（IntersectionObserver），工程物件模組改到接近視窗才載入。本機 gzip 伺服器、Lighthouse 手機預設：LCP 4.7／4.9 s → 3.2／3.2 s，TBT 330／550 ms → 500／260 ms，CLS 0。CSS media-swap 試過未採用（收益小、有 FOUC 風險）。
- 圖面技術修正（逐張截圖核對）：
  - ch13 3D NAND 階梯（邏輯錯誤）：階梯方向相反，改成頂層最短、底層最長，接點跟著移動；「Deck joint」與 HBM 晶粒標籤放到底板上。
  - ch20 底部填充：應變與壽命不一致（應變降到 12% 卻配 62 倍壽命）。改為同一組關係：壽命增益 16.5 倍、Coffin-Manson 指數 1.95，對應應變比約 0.239（27.3% → 6.5%），改善百分比寫「約 76%」。
  - ch19 探針：針尖原本懸在凸塊上方約 46 px，改為落在凸塊頂；超行程文字移到底部。
  - ch02 MOSFET：通道原本畫在矽表面之上，改為在矽內（S/D、通道、基底共用表面），夾止標籤移到通道下方。
  - ch07 離子佈植：Rp 係數依 LSS 表修正（B 的 Rp 由 106 nm 修為 130 nm（預設條件），P、As 同步調整），ΔRp 重新校準；深度軸依 Rp+3ΔRp 動態縮放；離子源與磁鐵標籤、退火與通道效應分頁的文字互蓋已清除。
  - 附錄詞彙：SPC 節點副標題「/」與輻條穿過中心標籤，改為輻條從中心圓邊緣到節點邊緣、先畫輻條再畫中心；「Trillions of transistors per 300mm wafer」（原「數十億」）。
  - ch00 前後段（「Two to three months or longer」被裁切）、ch01（無塵衣、Load Port、FOUP 標籤壓線）、ch02（Ed/Ea 標籤、PN 接面標籤、離子被光阻擋住的箭頭停在光阻頂）、ch06（CFx／鈍化／離子標籤、ARDE 標籤）、ch08（假填、晶圓、墊、漿料、修整器標籤）、ch14 說明斷行（「15–25%」不在數字範圍中間斷行；「per node」）、ch19 Porous ULK 標籤底板、ch09 氧化層邊線。
- 材料色：新增 `OXIDE`／`OXIDE_LINE`；`RESIST` 統一為 `#fde68a`（琥珀，與氧化層淺藍、氮化物綠、多晶矽粉、Cu 橘、Al 銀灰區分）；`AL` `#e5e7eb`。`chapter-figures.js` 的 MOSFET 閘極改金屬閘 token、閘氧改氧化層淺藍，NAND 氧化／氮化改 token 色；ch00 BEOL 金屬改 Cu 橘；`#e1ad70` 舊光阻色全站改 `#fde68a`。
- 版本 2.37.6 → 2.37.7：`package.json`、頁尾、`scripts/verify-extended-features.mjs`；`FROZEN_DIAGRAM_SHA256` 因段落示意圖輸出有意改動而更新。
- 未做（留待下輪）：ch06「After etching」標籤壓輪廓線、ch06 電荷與 Resist 標籤重疊、ch14 黃色虛線閘極框碰箭頭、ch14 BSPDN 標籤碰軌線、ch08 「The previous lots」壓面板邊框；ch08 凸出墊的「After anneal」面板刻意留空（原文沒寫）；工程物件深色配色的剖面（多晶矽粉紅等）與 ch06／ch10 泛用青綠膜層未套材料色。ch20「all pass AEC-Q100」「Grade 0」說法未經查證，ch14 tab01 的功耗數字是教學模型。
- 驗證：見 PR 說明。

## 2.37.6 · 2026-12-05 · 首頁版面位移（CLS）、章節頁不再下載首頁首圖、英文 meta、sitemap、ch09／ch21 圖面

- 需求：Sam 指示繼續。上一輪 Lighthouse 發現首頁桌機 CLS 0.43（手機 0.175）、ch05 手機 LCP 4.2 s、靜態 meta 只有中文；另有兩張圖面問題：ch09 SC-1 的排斥箭頭與文字疊在一起且標籤同時寫上下箭頭，ch21 CoWoS 的橘色 TSV 線穿過「2.5D silicon interposer with TSVs」標籤。
- 根因與修改：
  - 首頁 CLS：首頁雙欄排版的樣式掛在 `body.is-home`，這個類別原本要等 `app.js` 載入執行才加上；首次繪製時首圖與標題還是單欄堆疊，載入後整塊跳到右側。`index.html` 的開機腳本現在在首次繪製前就加上 `is-home`。在模擬網路延遲下以 PerformanceObserver 量，桌機位移 0.434 → 0.000（英文）／0.004（中文）。
  - 章節頁 LCP：首頁首圖（143 KB webp）原本在每個路由都會下載（隱藏中的面板仍會載入）。改為 `data-src`，只在首頁由開機腳本設定 `src`，並在 `<head>` 只對首頁加 `preload`（`fetchpriority=high`）；從章節回首頁時 `showRoutePanel('home')` 補上 `src`。章節頁的 LCP 是標題文字，少一張 143 KB 圖後頻寬留給正文模組。
  - 英文 meta：`index.html` 的 `<title>`、description、`og:*`、`twitter:*`、JSON-LD 與圖片替代文字改為英文預設（站台預設語言本來就是 en，`<html lang="en">`）；新增 `og:locale`（en_US）與 `og:locale:alternate`（zh_TW）。`app.js` 的 `syncRouteMeta` 在語言切換時一併更新 `og:locale`、`og:locale:alternate`、`og:image:alt`、`twitter:image:alt`，首頁 description 中英文各用同一句固定文字（原本是頁面內的導言）。`<html lang>`、`document.title`、description、canonical 原本就會隨語言更新。
  - SEO：章節、分部、術語總表的靜態頁、hreflang、BreadcrumbList、sitemap、robots 早在 2.36.10 就已建置（見 `docs/seo-static-pages-design.md`），本版沒有重做路由。新增：`sitemap.xml` 每個網址加 `<lastmod>`（取最近提交日期，取不到就省略）；`index.html` 加 `<link rel="sitemap">`。首頁不加 hreflang（兩種語言共用 `/`，且 `/en/`、`/zh/` 是目錄頁，互相指回不成對）。
  - 首頁靜態文字改英文預設：`index.html` 帶 `data-i18n*` 的元素原本寫中文，載入後 `app.js` 才換成英文，導言與按鈕寬度改變會把首頁首圖推位（手機 CLS 約 0.15）。新增 `scripts/sync-static-shell.mjs`，以 `app.js` 的 `I18N.en` 為唯一來源改寫 `index.html`（`--write`），並在 `npm run verify` 以 `--check` 防止兩邊分歧；`scripts/verify-extended-features.mjs` 的頁尾版本檢查改認英文格式。代價：偏好中文的訪客在載入瞬間會先看到英文再換成中文（原本預設英文的訪客先看到中文）。
  - `engineering/ch09.js`（SC-1 面板）：箭頭只朝上（遠離表面），標籤改放箭頭右側並分兩行，不再寫「⇡ … ⇣」；氧化層說明移進淡藍色氧化層色帶內，不再和箭頭重疊；表面加一排負電荷「−」，說明與微粒同號才相斥；微粒圓心上移。
  - `engineering/ch21.js`（CoWoS）：中介層標籤加底色圓角框並畫在 TSV 之上，橘色 TSV 線停在標籤兩側，不穿過文字（中英文框寬各自調整）。
  - 版本 2.37.5 → 2.37.6：`package.json`、頁尾（`index.html`、`app.js` 中英文）、`scripts/verify-extended-features.mjs`。
- 試過未採用：章節圖表加 `content-visibility: auto`。本機 Lighthouse（ch05 手機）樣式與排版時間只由 1224 ms 降到 992 ms、LCP 不變，卻會讓離開視窗的區塊高度先用估計值，不值得承擔捲動跳位風險，已還原。ch05 手機 LCP 的主因是 JS 模組載入後的樣式與排版（模擬 4 倍降速），沒有便宜的單點修法。
- 未做：全面改成路徑路由（風險高、需重寫路由與 Service Worker 契約，既有靜態頁已解決可索引問題）；`robots.txt` 在子路徑下不被爬蟲讀取，需要到 Search Console 提交 sitemap 或在 `samhuang68.github.io` 使用者站根目錄加 `Sitemap:` 行（見設計文件）。
- 驗證：見 PR 說明。

## 2.37.5 · 2026-12-05 · FinFET 鰭片穿過 STI 與基底連續、Q-time 圓環內文字不溢出

- 需求：Sam 審閱 2.37.4 截圖後指出兩處：ch12 Tri-Gate 的鰭片坐在 STI 板上、與矽基底不相連；ch23 Q-time 圓環內「清洗 → 進爐（示例上限 4h）」溢出並碰到圓環。
- 修改：
  - `engineering/ch12.js`：矽鰭與基底同色、從基底頂面連續向上穿過 STI，STI 分兩側填在鰭片左右，只有上部 H_fin 露出；閘極與 high-k 仍只包覆露出段。圖底改為清楚寫出有效閘極寬度公式 `W_eff = 2·H_fin + W_fin`，去掉含糊的「1.27x model current／模型電流」。
  - `engineering/ch23.js`：圓環內步驟說明改為兩行並略縮小字級，三種狀態、中英文都留在內緣之內。
  - 版本 2.37.4 → 2.37.5：`package.json`、頁尾（`index.html`、`app.js` 中英文）、`scripts/verify-extended-features.mjs`。
- 驗證：`npm run verify`（含 `verify-js-syntax`）與 `scripts/build-site.mjs` 全數 PASS；本機與正式站截圖目視複查 ch12 FinFET 與 ch23 Q-time 三態中英文。

## 2.37.4 · 2026-12-05 · 第二輪圖面技術修正：EUV 全反射光路、Tri-Gate 等比例重繪、STI 溝槽、CoWoS 凸塊與 HBM 堆疊、圖號與材料色

- 需求：Sam 指示繼續（第二輪）：首頁圖說改為正面描述、良率晶圓圖加邊緣排除、EUV 改為反射式光路、CZ 引線不碰晶棒，並稽核 ch09／11／12／15／17／18／21／22／23／24 的圖面技術錯誤；全站圖說加圖號、材料色對齊色票；順手修對比與計數用語。
- 修改：
  - 首頁圖說（`index.html`、`app.js` 中英、`hub-visuals.js` 圖 E.1）：改為正面描述照片內容（黃光區、穿全身無塵衣的操作員、不鏽鋼晶圓製程機台、高架穿孔地板、研究實驗室），保留作者與 CC BY-SA 3.0 授權。
  - `engineering/ch16.js`：畫出 3 mm 邊緣排除虛線；缺口周圍同樣留 3 mm，晶粒不壓缺口（160 mm² 時 374 顆完整晶粒；GDPW 公式估算 372）；圖說分兩行並註明虛線意義。
  - `engineering/ch04.js`：EUV／High-NA 改畫全反射光路：Sn 液滴＋CO₂ 驅動雷射（穿過收集鏡中心）→ 收集鏡 → 中間焦點 → 照明反射鏡 → 反射式光罩（Mo/Si 多層膜＋吸收層，主光線約 6° 斜入射）→ 投影反射鏡 → 晶圓；鏡面方向由入射／出射光線角平分線計算。193 nm 乾式／浸潤式維持 ArF、折射透鏡與透射式光罩。
  - `engineering/ch03.js`：彎月面引線改為從彎月面右端往外拉的折線，全程在晶棒外側。
  - `engineering/ch11.js`：STI 改為蝕入矽基底的溝槽（頂面與矽表面齊平），井區從矽表面開始；MOL 的 ILD0 覆蓋閘極，源汲極插塞落在磊晶上、閘極插塞落在閘極頂（原本插塞懸空）。
  - `engineering/ch12.js`：FinFET 依 H_fin、W_fin 同比例重繪（預設 45：6＝7.5：1），高窄鰭片沿源極→汲極延伸、埋在 STI 中，金屬閘極跨過鰭片包覆頂面與兩側壁，閘極端面畫出 high-k 倒 U 形；原圖鰭片畫成扁平寬板、閘極像一片薄板。
  - `engineering/ch09.js`：SC-2 改為 Fe³⁺＋6Cl⁻→[FeCl₆]³⁻、Cu²⁺＋4Cl⁻→[CuCl₄]²⁻ 兩式（原圖一條線把 Fe³⁺ 連到 Cu²⁺）；SC-1 靜電排斥箭頭改為朝上遠離表面。
  - `engineering/ch21.js`：2.5D 圖的 HBM 改為 DRAM 堆疊＋base die，微凸塊只在晶片下方，層名移到右側欄，不再壓在凸塊與錫球上。`chapter-figures.js` 的 CoWoS 示意：HBM 四層同為藍色並坐在 base die 上，補上微凸塊、TSV、C4 與錫球（原圖 HBM 青藍交錯、晶片懸空）。
  - `engineering/ch23.js`：Q-time 圓環長度依剩餘時間佔 4 h 示例的比例計算（原本固定，3h42m 只畫 75%、18m 畫 28%）；矽基板改用材料色票的灰色。
  - `engineering/ch24.js`：RowHammer 的「Charge: 100%」與「Bit 1」不再重疊。`pictorials/ch24.js`＋`data/section-diagrams/ch24.js`：NAND 分布圖補上橫軸（電荷）與縱軸（單元）名稱。
  - 材料色：`pictorials/shared.js` 的 SI、COPPER，以及 `chapter-figures.js`、`scenario-diagrams.js`、`scenario-explorer.css` 的矽／銅色，對齊 `--ds-mat-si-fill`（#c7d2dc）與 `--ds-mat-cu-fill`（#f4b183）。光阻維持原色與斜線畫法：色票的光阻琥珀與圖中常用的強調色 AMBER_L 相同，直接替換會混淆。
  - 圖號：章節頁每張圖說前加「圖 n.m」（Figure n.m；附錄為 A／B／C），由 `app.js` 的 `--ds-fig-prefix` 與 `design-system.css` 的 CSS counter 產生，不寫進 DOM 文字。
  - 對比：本章重點的 h2 帶有 `.heading-anchor` class，被降到 0.62 透明度（2.94：1），改回正常字色；分頁「上一章／下一章」、字級標籤、未選語言鈕由 #64748b 加深為 #475569。
  - 用語：閱讀進度改為「全書第 n 篇，共 28 篇（第 0 章起 25 章＋3 篇附錄）」；探索頁節點改為「第 n／m 個節點」（Station n of m），避免與章節編號混淆。
  - `scripts/test-chapter-loading.mjs`：凍結雜湊有意更新（只因 SI／COPPER 色與 ch24 軸名；已確認還原這三檔時雜湊回到原值）。
  - 版本 2.37.3 → 2.37.4：`package.json`、頁尾（`index.html`、`app.js` 中英文）、`scripts/verify-extended-features.mjs`。
- 驗證：`npm run verify`（含 `verify-js-syntax`）與 `scripts/build-site.mjs` 全數 PASS；本機 headless Chrome 掃描 ch00–24、首頁、探索、術語、三篇附錄中英共 62 頁，0 pageerror、0 console error；修改的圖逐張截圖目視複查。

## 2.37.3 · 2026-12-05 · AI 示意圖改為授權實拍照片、修正六張技術錯誤圖面、移除裝飾疊層並建立圖面設計系統

- 需求：Sam 審閱後指出首頁與探索頁的 AI 示意圖技術錯誤（工字樑吊車吊 2 m 圓筒、OHT 垂太低、約 1 m 的「FOUP」、曝光區起霧），決定以有授權的真實照片取代；同時修正稽核確認的 SVG 技術錯誤。
- 修改：
  - 照片（`assets/photos/`，皆附作者、授權連結與 Commons 來源頁）：`hero-amis-cleanroom.webp`（Tvien，CC BY-SA 3.0，實驗室黃光區，不宣稱 300 mm 量產廠或 OHT）、`og-amis-cleanroom-1200x630.jpg`（OG／Twitter／JSON-LD）、`wafer-notch-and-flat.webp`（Armin Kübelbeck，CC BY-SA 3.0；150 mm 平邊 vs 200 mm 缺口）、`litho-autostep-i-line-stepper.webp`（a13ean，CC BY-SA 3.0）、`cowos-p100-hbm-cross-section.webp`（Fritzchens Fritz，CC0；Tesla P100 CoWoS HBM2 剖面）。`oht-foup-bay` 無授權實拍可用，移除該圖；六張 `assets/generated/*.webp` 已無引用並刪除。
  - `hub-visuals.js`：探索頁「參考影像」改為實拍照片＋本站繪製的 FinFET 雙剖面 SVG（A–A′ 橫切鰭片、B–B′ 沿鰭片；鰭高：鰭寬約 5：1、閘極經高介電層包住三面、側壁間隔層、凸起源汲磊晶、Hfin／Wfin／Lg 尺寸線、圖例、「示意圖，未按比例」）。
  - `scenario-diagrams.js`、`index.html`、`app.js`：探索頁晶圓移除錯誤的右側平邊，缺口改為切入晶圓邊緣，圖說改為「300 mm 晶圓只有缺口，沒有平邊」。
  - `engineering/ch03.js`：CZ 晶棒移到熔湯上方，只有底部生長界面接觸彎月面；標籤移出晶棒並加引線（≥ 10 px）；移除會讓晶棒上下彈跳離開熔湯的動畫。
  - `data/section-diagrams/ch05.js`：ALD 循環補上第二次吹淨（A、吹淨、B、吹淨）；`scripts/test-chapter-loading.mjs` 凍結雜湊有意更新。
  - `engineering/ch06.js`：「離子通量 … cm⁻³」改為「離子密度」（單位與物理量一致）；噴淋頭標籤移出腔體邊框，不再被框線劃過。
  - `engineering/ch04.js`、`engineering/shared.js`：光源依模式標示「ArF excimer laser (193 nm)」或「Laser-produced Sn plasma (13.5 nm)」；光罩倍率改為 4×（High-NA 為 4×/8× 變形），移除與解析度不一致的固定 112 nm；乾式 DOF 111.5→111.6 nm。
  - `engineering/ch16.js`：晶粒依 160 mm²（可調）與 300 mm 晶圓按比例排列（3 mm 邊緣排除，約 376 顆，與 GDPW 公式一致）；缺口切入晶圓邊緣。
  - `engineering/*.js`（28 檔、123 處）：移除疊在圖上的裝飾性虛線圓與弧線（`eng-kinetic-wave`／`eng-kinetic-overlay`）；`design-system.css` 對應的隱藏規則一併移除。
  - `design-tokens.css`：新增 `--ds-mat-*` 材料色（Si 灰、氧化層淺藍、氮化矽綠、多晶矽粉、高介電紫、金屬閘極、Cu 橘、Al 銀、光阻琥珀、源汲磊晶）與 `--ds-fig-stroke*` 筆畫階層；`design-system.css` 新增「Figure n.m 標題. 說明. 來源／授權」圖說樣式（`.ds-figcap`、`.ds-fig-credit`）。
  - 版本 2.37.2 → 2.37.3：`package.json`、頁尾（`index.html`、`app.js` 中英文）、`scripts/verify-extended-features.mjs`。
- 驗證：`npm run verify`（含 `verify-js-syntax`）與 `scripts/build-site.mjs` 全數 PASS；本機 headless Chromium 以 1440／390、中英文截圖首頁、探索、ch03／ch04／ch05／ch06／ch16，0 pageerror、0 console error，逐張目視複查。

## 2.37.2 · 2026-12-02 · 完成交接單五項高價值修補（641–860px 外部連結、情境圖全雙語、短詞搜尋邊界、build-data 安全閥、8D TeX 清理）

- 需求：接續 Grok Bot 交接單 §4 剩餘五項高價值缺口，一次完成修補並加上對應防再發斷言。
- 修改：
  - `styles.css`：將 `.ext-hub-btn` 隱藏門檻由 `<=860px` 收斂至 `<=640px`（`<=640px` 由 `#headerMorePanel` 內的 `.header-more-ext` 承接），`641–860px` 區間可精簡顯示 NVM Hub／Portal 且不與面板副本重複。
  - `scenario-diagrams.js`、`scenario-explorer.js`：為 `waferArt`、`crossSection`、`packageArt`、`signalArt`、`journeyArt`、`dispatchArt`、`renderComparison` 補齊 `isEn` 雙語參數（EN 模式零漢字殘留，ZH 模式逐字不變），並修正 `waferArt()` 晶圓圓弧 `sweep-flag`；`scripts/verify-bilingual-ui.mjs` 新增 25 組英文情境圖零漢字門禁。
  - `data/search-index.js`、`scripts/test-search-quality.mjs`：對 `<= 4` 字元純 ASCII 查詢（如 `OTP`、`CMP`、`HBM`）套用詞邊界，消除 `OTP` 誤中 `footprint`（ch12）問題，確保 `OTP` 首位命中第 13 章。
  - `scripts/build-data.js`：參考來源改支援環境變數 `SEMI_UPSTREAM_DIR`，預設拒絕覆寫已鎖定之手改資料（須顯式傳 `--force`）。
  - `data/eight-d-data.js`：將殘留原始 TeX `$\ge 1.45$` 改為 `≥ 1.45`。
  - 版本 2.37.1 → 2.37.2：`package.json`、頁尾（`index.html`、`app.js` 中英文）、`scripts/verify-extended-features.mjs`。
- 驗證：
  - `verify-js-syntax.mjs`、`test-mobile-header.mjs`、`verify-bilingual-ui.mjs`、`test-search-quality.mjs`、`verify-light-theme.mjs`、`verify-navigation-contract.mjs`、`verify-extended-features.mjs` 全數 PASS；`node scripts/build-data.js` 未帶 `--force` 正確中止保護資料。

## 2.37.1 · 2026-12-02 · 緊急修復 2.37.0 合併重複宣告 headerMoreBtn 語法錯誤並新增全站 JS 語法門禁

- 需求：線上 `2.37.0`（`2bdd766`）因合併衝突未報警，導致 `app.js:372` 與 `app.js:2338` 重複宣告 `const headerMoreBtn`，觸發 `SyntaxError` 使互動版 SPA 所有路由正文空白。
- 修改：
  - `app.js`：移除 line 371–403 殘留的舊 `headerMoreBtn` / `headerSecondaryGroup` / `setHeaderMoreOpen` 區塊，統一使用 `#headerMorePanel` 與 `setHeaderMore()`（2.36.11）。
  - `styles.css`：清理 `@media (max-width: 768px)` 中已廢棄的 `.header-secondary-group` / `.header-more-popover` 規則，避免 `641–768px` 誤顯 `#headerMoreBtn`，並於 `@media (max-width: 640px)` 保留 `#headerMoreBtn` `44×44px` 觸控尺寸。
  - 新增 `scripts/verify-js-syntax.mjs` 並掛載於 `package.json` `verify` 最前端，對全站所有 git 追蹤的 `.js`/`.mjs` 執行 `node --check`，防止合併重複宣告再次流出至線上。
  - 版本 2.37.0 → 2.37.1：`package.json`、頁尾（`index.html`、`app.js` 中英文）、`scripts/verify-extended-features.mjs`。
- 驗證：
  - `node scripts/verify-js-syntax.mjs`、`node scripts/test-mobile-header.mjs`、`node scripts/verify-light-theme.mjs`、`node scripts/verify-extended-features.mjs` 全數 PASS。
  - 部署後以實機瀏覽器驗證線上 `#home`、`#explore`、`#ch04`、`#ch13`、`#glossary` 0 `pageerror`、正文非空。

## 2.37.0 · 2026-12-01 · 網頁團隊全面視覺、導覽與互動體驗改造

- 需求：由網頁團隊全面審查線上版（2.36.10）並進行視覺設計系統、首頁首屏、頂部導覽與行動端 RWD 全面改造，嚴格遵守規則 0003（100% 淡色無塵室面板）與規則 0009（既有能力保全）。
- 修改：
  - 規則 0003 淡色系徹底收斂（`index.html`、`app.js`、`design-tokens.css`、`design-system.css`、`styles.css`）：
    - 移除殘留的 `data-color-scheme="dark"` 按鈕、`prefers-color-scheme: dark` 深色 Chrome 規則與深色變數覆寫，首次載入鎖定乾淨淡色無塵室白（Light），並讓 500nm 黃光微影模式（`litho-amber`）完整覆蓋 `--ds-*` tokens。
  - 頂部導覽列分群、統一向量 SVG 與行動端單列化（`index.html`、`app.js`、`styles.css`、`design-system.css`、`scenario-explorer.css`）：
    - 以統一線寬 inline SVG 取代頂欄 Emoji（`☀️`/`🟡`/`🔊`），修復行動端 `#soundIcon` 隱形空白壞鈕。
    - 桌機 1201–1440px 中英文單列防折行不溢出（`Portal ↗` 完整可見）；行動端 `<=768px` 收斂為 `56px` 單列（核心觸控目標 `>= 44×44px`）＋ `#headerMoreBtn` 展開次要工具群，100% 保留既有功能與快捷鍵。
    - 修正 `scenario-explorer.css` 側欄寬度與 `html[data-sidebar="rail"]` 衝突。
  - `#home` 首頁雙欄 Hero 與 12 站流程升級（`index.html`、`app.js`、`fab-flow-diagram.js`、`design-system.css`）：
    - 首屏升級為雙欄結構（左側標題/能力膠囊/CTA ＋ 右側無塵室實景圖與雙語圖說），移除底部重複圖片。
    - 改善 `fab-flow-diagram.js` 摘要截斷邏輯，依中英文句讀/單字邊界斷詞消除單字腰斬。
  - `#explore` 晶圓 SVG 修復與雙語化（`index.html`、`app.js`）：
    - 修正 `#explore-hero-wafer` 外內圓弧 `sweep-flag`，精準包覆 61/61 顆晶粒且 EN 模式無中文殘留。
  - 出版級閱讀細節與 `#glossary` A–Z 快速跳轉（`glossary-page.js`、`styles.css`、`design-system.css`、`print.css`）：
    - 全站超連結、標題 `#` 錨點與術語回連統一矽晶藍/晶圓青去藍紫，統一 `2px` `:focus-visible` 外框。
    - 收斂章節頂部閱讀工具條，為行動端寬圖與寬表增加淡色捲動邊緣提示；`#glossary` 新增 A–Z 快速跳轉膠囊列；隱藏路由面板同步設定 `aria-hidden="true"`。
  - 版本 2.36.14 → 2.37.0（整合 2.36.11–2.36.14）：`package.json`、頁尾（`index.html`、`app.js` 中英文）、`scripts/verify-extended-features.mjs`。正文、檢索全文與術語資料未改動。
- 驗證（本機 Windows ＋ 真實 Chrome Headless CDP）：
  - 定向契約門禁：`verify-light-theme.mjs`、`verify-bilingual-ui.mjs`、`verify-navigation-contract.mjs`、`test-chapter-loading.mjs`、`test-ui-icons.mjs`、`test-chapter-pager.mjs`、`test-static-pages.mjs`、`verify-hub.js`、`verify-content-facts.mjs`、`verify-extended-features.mjs` 全數 PASS。
  - 同條件前後視覺對照（1440×900 與 390×844：`#home`、`#explore`、`#ch04`、`#glossary`、500nm 黃光、EN 模式）：Console 0 errors/0 warnings、Mobile 頂欄 56px 單列無溢出、`#explore-hero-wafer` 61/61 晶粒包覆、既有能力對帳全數保留或升級。

## 2.36.14 · 2026-12-01 · 圖例檢視改為雙語，搜尋摘要不再出現重複刪節號

- 需求：稽核發現兩處小問題。英文介面的情境探索頁，「放大檢視圖例」按鈕與圖例檢視視窗（標頭、關閉、縮放按鈕、說明、解說開關、無障礙名稱）仍寫死中文；搜尋結果摘要在截斷處已有「…」，畫面又補「...」，讀者看到「…...」。
- 修改：
  - `legend-viewer.js`：介面文字與 aria-label 集中到 `LEGEND_TEXT` 中英字典，依 `getPreferredLang()` 取用；視窗只建立一次，因此每次開啟都依目前語言重設文字，切換語言後不沿用舊語言。英文介面的標題、解說與閱讀限制改取 `labelEn`／`titleEn`／`detailEn`／`boundaryEn`。中文文字不變。
  - `data/search-index.js`：新增 `withEllipsis()`，只在真的截斷、且原文截斷處沒有刪節號時補單一「…」；先清理再補，避免清掉截斷連結時把「…」一起刪掉。只命中標題時改用預存開頭摘要（全文前 260 字），全文較長就補「…」。
  - `app.js`：搜尋結果不再在摘要後補「...」。
  - `route-chrome.js`：分部預覽截斷處原文已有刪節號時不再重複補「…」。
  - 測試：`scripts/verify-bilingual-ui.mjs` 檢查圖例檢視英文字典無中文、中文原文不變、字典以外不再寫死中文；`scripts/test-search-quality.mjs` 檢查所有搜尋摘要與分部預覽沒有連續刪節號，且 `app.js` 不再補「...」。
  - 版本 2.36.13 → 2.36.14：`package.json`、頁尾（`index.html`、`app.js` 中英文）、版本門禁。
  - 正文、檢索全文與術語資料都沒有改，雜湊基準不變。

## 2.36.13 · 2026-12-01 · 第 13 章新增「嵌入式非揮發記憶體」淺白說明

- 需求：搜尋 eFuse、antifuse、OTP 都找不到內容；eFlash、SONOS、MRAM、RRAM 只出現在第 13 章的條例總覽表，讀者看不到邏輯晶片為什麼也要有斷電不忘的記憶體。
- 修改：
  - `data/chapters/ch13.js`：在「HBM：把 DRAM 疊起來」與「3D 記憶體與新興 NVM 條例總覽」之間新增 H2「嵌入式非揮發記憶體：讓邏輯晶片記住設定」，英文「Embedded NVM: How Logic Chips Remember Settings」。
    - 內容：邏輯晶片要記的東西、OTP（eFuse、antifuse，含反熔絲並非讀不出來）、eFlash 約在 28 奈米停止微縮、改用後段製程的 eMRAM／RRAM，以及一張五欄比較表；數值只用來源支持的 28／22 奈米與 40 奈米。
    - 延伸閱讀中英各補 5 筆來源（eFuse 電遷移論文、反熔絲 FIB 讀出論文、反熔絲學位論文、整理 IRDS 2023 的 Eyes on Flash 文章、22 奈米 eMRAM 的 IEDM 2018 論文）。其餘正文一字未改。
  - `data/search/ch13.js`：把新節與來源的純文字插進 keywords（與既有內容同樣經 `cleanSearchText`），搜尋 eFuse、antifuse、OTP、eMRAM 可找到第 13 章。
  - `scripts/verify-navigation-contract.mjs`：章節正文與檢索全文基準更新並註明差異；逐章比對只有 ch13 改變，且只有插入。
  - `scripts/test-search-quality.mjs`：新增 eFuse、antifuse、OTP、eMRAM 中英搜尋都要命中第 13 章的檢查。
  - 版本 2.36.12 → 2.36.13：`package.json`、頁尾（`index.html`、`app.js` 中英文）、版本門禁。
  - 術語總表沒有新增條目。
  - 審查後用詞修正（中英同步，檢索全文跟著改）：
    - 刪去「上一節備用電路用的熔絲就是這種」。改為：eFuse 多半修補邏輯晶片內的 SRAM，獨立 DRAM 傳統上用雷射熔絲，現在也常用電性反熔絲做封裝後修補。
    - 表格的 eFuse 由「把細線燒斷」改為「電流造成細線電遷移，電阻變大」。eMRAM／eRRAM 改為「28 奈米及更先進製程」（28 nm and below），反熔絲用途改為「小型開機程式碼」（small boot code）。
    - eFlash 約在 28 奈米停止微縮一句，加上 Eyes on Flash／IRDS 2023 行內來源。
  - `scripts/test-search-quality.mjs` 另外要求：中英搜尋 eFuse、antifuse 時，第一筆都是第 13 章（目前也只命中這一章）。
- 驗證（本機 Windows）：
  - `npm run verify`：通過。其中 `verify-navigation-contract.mjs` 用了新的章節正文基準 `10bceba9…` 與檢索全文基準 `cfec40bb…`。逐檔和 origin/main 比對，`data/chapters`、`data/search` 各 28 個檔案，只有 `ch13.js` 不同。
  - `test-search-quality.mjs`：通過，包含 eFuse、antifuse、OTP、eMRAM 的中英搜尋檢查。eFuse、antifuse 中英都只命中 ch13；OTP 依序命中 ch12、ch13、ch20；eMRAM 只命中 ch13。
  - `node scripts/build-site.mjs`：通過，產出 328 個檔案（含 78 個靜態頁），2215 個相對參照全都存在。
  - 沒有開瀏覽器實際看過頁面。

## 2.36.12 · 2026-12-01 · 正文的 TeX 數學式改成可讀的數學式

- 需求：線上 2.36.10 的 ch01–ch24 正文（多在收合的段落裡）、附錄 A、附錄 B 與靜態頁，把 `$R = k_1\frac{\lambda}{\text{NA}}$` 這類以單一「$」包住的 TeX 原始碼直接顯示給讀者。站內沒有數學算繪器。這次只處理數學式顯示。
- 修改：
  - 新增 `inline-math.js`：不依賴套件的小模組，瀏覽器與 Node 共用。
    - 支援的 TeX 子集：上下標（含巢狀大括號）、希臘字母與常用運算子、`\text`／`\mathrm`（直立）、`\frac`（行內 a/b，複合式加括號）、`\sqrt`（根號加上劃線）、`\left`／`\right`、`\exp` 等函數名、`\hat` 等重音、間距指令，以及資料裡的 `\binom`、`\begin{cases}`／`aligned`、`\mathbf`、`\xrightarrow`。不認得的指令只去掉反斜線、保留名稱，不拋錯。
    - 只轉 HTML 文字節點，屬性與 `<pre>`／`<script>`／`<style>`／`<svg>` 內容（含 Mermaid 原始碼）不動。行內 `<code>` 照常轉換，沿用同一套分隔規則（ch07 英文的 `ultra-low-$R_c$`、ch17 中文的 `$Y_{\text{stack}} = …$` 在 `<code>` 裡）；`<pre>` 裡的 `<code>` 不轉。原有的 `&lt;` 等實體先解碼再跳脫，不會重複跳脫。
    - 金額不轉換：開頭「$」前不可是英數字、後不可是空白；結尾「$」前不可是空白、後不可是數字；內容須像數學式。圖表的 `US$ billion`、`1000 US$` 與 ch16 工程物件的 `$12,000` 維持原樣；`$A$ and $5 fee` 只轉 `$A$`。
    - `\frac{a}{b}^2` 寫成 `(a/b)²`，指數作用在整個分數。
    - `\sqrt` 的內容不是簡單式時，在上劃線內加 `.visually-hidden` 括號，讀屏念成「√(a+b)」，畫面不變。
    - 純文字（搜尋摘要、靜態頁描述）：沒有 Unicode 下標字元的下標改寫成「_」形式，與「^」一致，後面緊接英數字時補空白（`k_BT` → `k_B T`、`E_a`），不再默默變成 `kBT`。
  - 顯示時套用，資料不改：
    - `app.js`：章節正文（在圖表、示意圖與卡片插入之後）、附錄行話與術語清單的說明及例句；搜尋摘要與分部預覽轉成純文字（去掉「$」、指令改成 Unicode，不含 HTML）。
    - `glossary-page.js`：術語總表的說明。
    - `scripts/static-pages.mjs`：靜態頁正文與頁面描述。
  - `glossary-links.js`：數學式裡的縮寫（如 `\text{NA}`）不加術語連結。
  - `design-system.css`：`.math` 樣式，變數斜體，數字、函數名與 `\text` 直立，顏色沿用正文。上下標內容不換行（窄表格裡 `e^{-A D_0}` 的 D₀ 不再與上標分開）；不含空白、20 字以內的短式加 `.math-token` 整段不換行；長式仍可在空白處換行，320 px 不溢出。
  - 新增 `scripts/test-inline-math.mjs`，列入 `npm run verify`：
    - 單元案例涵蓋各語法、金額與不轉換區塊，以及上述 `<code>`、分數指數、根號讀屏括號、底線下標與不換行。
    - 全部章節中英照互動版組裝順序輸出，另含靜態頁、術語總表、行話卡片，文字（含行內 `<code>`）中不得殘留含反斜線或 ^／_ 的「$…$」。
    - 轉換數：互動版章節 1350 段、靜態頁 1350 段、術語說明中英各 1 段；圖表 US$ 金額 61 處不變。
  - 版本 2.36.11 → 2.36.12：`package.json`、頁尾（`index.html`、`app.js` 中英文）、版本門禁。
  - 正文、檢索全文與術語資料都沒有改，雜湊基準不變。
- 驗證（本機 Windows）：
  - `npm run verify` 通過。
  - `node scripts/build-site.mjs` 通過（`inline-math.js` 已在 Git 追蹤內，產物照 `git ls-files` 收錄）。
  - 瀏覽器（headless Chrome，本機建置）：ch01–ch24、附錄 A、B 中英正文（含收合段落）掃描，殘留 TeX 片段 0；ch04、ch13、ch16、術語總表的式子截圖檢視可讀。
- 已知限制：
  - 搜尋摘要從中間截斷時，被切開的半段 TeX 仍照原樣顯示。
  - 8D 模擬器（`data/eight-d-data.js`）的一句 `$\ge 1.45$` 不在章節路由內，這次沒有處理。

## 2.36.11 · 2026-12-01 · 行動版頁首改為單列，可橫向捲動的分頁列加上提示

- 需求：
  - 手機上的固定頁首太高：320px 寬時 133px，390px 寬時 129px，分成三列，約占 844px 畫面的 15%。站名被截成「Semiconductor K…」。
  - 音效按鈕顯示成空白膠囊。
  - 章節內工程物件的視圖切換列被截斷，看不出可以捲動。
  - 這次只處理行動版頁首與分頁列。
- 根因：音效按鈕在 860px 以下變成空白，是因為 `styles.css` 的規則 `.header-actions .tool-btn span:not(.kbd-badge)` 把按鈕內所有 span 藏起來。這條規則原本是要藏全景圖、字典的文字標籤，但音效按鈕唯一的內容是圖示 span `#soundIcon`，也一起被藏掉了。
- 修改：
  - `index.html`：
    - 新增「更多」按鈕 `#headerMoreBtn`，帶 `aria-expanded` 與 `aria-controls`。
    - 新增面板 `#headerMorePanel`，收納語言、主題、音效、首頁、情境探索、全景圖、字典。所有控制項都沒有刪除。
    - 頁首的外部入口「NVM Hub」「Portal」在 860px 以下本來就隱藏，面板內加上同網址、同標籤、同 `target`／`rel` 的連結 `.header-more-ext`，手機也能進入；寬版不顯示這兩個副本。
    - 新增短站名 `.brand-title-short`：中文「半導體知識庫」，英文「Semiconductor Hub」。
  - `styles.css`：
    - 640px 以下：
      - 頁首固定單列，高 56px：選單、標誌與短站名、更多、檢索。
      - 面板展開時疊在內容上方，不推動版面。
      - 面板底色用不透明的 `--chrome-bg`（深色）／`--bg-surface`（亮色、黃光），不沿用頁首半透明底色。
      - 面板內全景圖、字典與外部連結恢復文字標籤。選擇器帶 `.header-actions`，才能壓過 860px 以下藏文字的規則。
    - 寬於 640px：面板為 `display: contents`，排版與 2.36.10 相同。
    - 藏文字標籤的規則排除 `.sound-icon`。
    - 新增 `[data-fade-start]`／`[data-fade-end]` 邊緣淡出遮罩。遮罩只調整透明度，亮色與黃光主題通用。
    - 行話字典分頁列加上捲動吸附。
  - `app.js`：
    - 面板開合時同步 `aria-expanded`。
    - 開啟時焦點移到第一個控制項。
    - 按 Esc 關閉並把焦點還給按鈕。點面板外、點面板內的連結或全景圖／字典、視窗變寬時也會關閉。
    - 以 Tab 讓焦點離開面板與「更多」按鈕時（`focusout` 的 `relatedTarget` 在兩者之外）也會關閉，不搶回焦點。
    - 新增 I18N `brand_short`、`header_more_aria`，中英各一。
  - `route-chrome.js`：
    - 新增 `bindScrollFade`：依捲動位置與尺寸，只在該方向還有內容時標記。
    - 新增 `revealActiveTab`：只捲動分頁列本身，偏好減少動態時直接跳到位置。
  - 用在兩處：
    - 工程物件視圖切換列（`engineering-object-controls.js`，卸載時停止監聽；`engineering-objects.css` 768px 以下改為可橫向捲動與吸附）；
    - 行話字典分頁列。
  - 新增 `scripts/test-mobile-header.mjs`，列入 `npm run verify`。
  - 版本 2.36.10 → 2.36.11：`package.json`、頁尾（`index.html`、`app.js` 中英文）、版本門禁。
  - 正文、檢索全文與術語資料都沒有改，雜湊基準不變。
- 驗證（本機 Windows，headless Edge，每個路由重新載入，與 HEAD 對照）：
  - 頁首高度：
    - 320px 寬：133 → 56px；
    - 390px 寬：129 → 56px；
    - 中英文相同，短站名沒有截斷。
  - 700、768、1024、1280px 的頁首高度與 CLS 都和 HEAD 相同。音效圖示在 700、768px 由寬 0 恢復為可見。
  - 首頁、ch05、情境探索、術語總表在 320、390px 都沒有橫向溢出。
  - 章節 CLS：0.002–0.004 → 0.000。
  - 英文情境探索 CLS 在 390px 由 0.211 變 0.228：
    - 來源是原本就有的 `.explorer-hero` 位移 6px，HEAD 也有；
    - 頁首變矮後這一塊占畫面比例變大，分數因此上升；
    - 頁首本身不再位移。
  - `npm run verify` 與 `scripts/build-site.mjs` 通過。

## 2.36.10 · 2026-12-01 · 章節產生可被搜尋引擎索引的靜態頁

- 需求：網站是 Hash 路由單頁應用。爬蟲會丟掉「#」之後的部分，所以只有首頁能被索引，各路由的 canonical 都帶「#」，`robots.txt` 與 `sitemap.xml` 也都是 404。這次只處理搜尋引擎可見性。
- 修改：
  - 新增 `scripts/static-pages.mjs`：
    - 建置時沿用既有資料產生 76 頁靜態頁：
      - 28 章與附錄、8 個分部、術語總表、目錄，中英各一份；
      - 網址為 `zh/ch05/`、`en/ch05/` 等。
    - 資料來源：章節正文、`app.js` 的 `PART_LEADS` 與 `renderGlossaryPage`。
    - 另外產生 `sitemap.xml`（含 hreflang）與 `robots.txt`。
    - 每頁都有：
      - 單一 H1、獨立標題與描述；
      - 不含「#」的絕對 canonical、zh-Hant／en／x-default；
      - Open Graph、JSON-LD；
      - 上下章連結，以及「開啟互動版」連結（`../../#ch05`）。
    - 不載入 JS。
  - `scripts/build-site.mjs`：
    - 把靜態頁寫進 `_site`。
    - 參照檢查涵蓋產生的頁面，並檢查目錄連結（`../ch05/` 要有 `index.html`）。
  - `app.js`：章節、分部與術語總表的 canonical 與 `og:url` 改指向對應語言的靜態頁。情境探索維持原網址。
  - 新增 `scripts/test-static-pages.mjs`，列入 `npm run verify`。設計說明見 `docs/seo-static-pages-design.md`。
  - 版本 2.36.9 → 2.36.10：`package.json`、頁尾（`index.html`、`app.js` 中英文）、版本門禁。
  - 正文、檢索全文與術語資料都沒有改，雜湊基準不變。
- 驗證（本機 Windows）：
  - `npm run verify` 與 `scripts/build-site.mjs` 通過。
  - `_site` 增加約 1.9 MB（`zh/` 944 KB、`en/` 962 KB、`sitemap.xml` 36 KB）。
  - 未驗：沒有在瀏覽器檢視靜態頁畫面，也沒有部署後用 Search Console 檢查。
- 已知限制：
  - 爬蟲只讀網域根目錄的 `robots.txt`。專案路徑下的這份不會生效，需要在 Search Console 提交 sitemap，或在使用者站台的 `robots.txt` 加上 Sitemap。
  - 圖表、測驗、Mermaid 圖與工程物件只在互動版。

## 2.36.9 · 2026-12-01 · 章節頁只載入本章需要的 JavaScript

- 需求：手機版 Lighthouse（線上 #ch21、#ch16、#app-glossary）效能 65–73、LCP 約 3.9 秒（LCP 為 JS 輸出的章節 H1）、TBT 400–670 ms。章節頁每次都整包載入 `pictorials.js`（約 216 KB gz）與 `data/section-diagrams.js`（約 120 KB gz），本章只用到一小部分。只處理 JavaScript 載入量，畫面內容不變。
- 修改：
  - 段落示意圖依章拆檔，函式與規格內容未改：
    - `data/section-diagrams/<章節>.js`（28 檔）：規格逐筆照原文字切出，原陣列本來就依章連續排列。
    - `pictorials/<章節>.js`（27 檔）放各章繪製函式，`pictorials/shared.js` 放共用配色與工具；`pictorials/app-glossary.js` 是空的 `PICTORIALS`，讓每章兩檔都能同時下載。
    - `data/section-diagrams.js`、`pictorials.js` 改為依原順序彙總各章，供檢查腳本使用，網頁不再載入。
  - `section-diagrams.js`：移除對兩個大檔的靜態 import，新增 `loadSectionDiagrams(chapterId)`；`insertSectionDiagrams`／`renderSectionDiagram` 改由呼叫端傳入規格與繪製函式。
  - `app.js`：
    - 正文首輪輸出要用的模組與本章示意圖，改成和章節資料同時下載，不排在章節資料之後。H1 與正文仍同批輸出，閱讀進度文字與目錄就位的順序不變（2.36.7 的 CLS 門禁照舊通過）。
    - `scenario-explorer.js`（含情境圖、訊號判讀、練習題）改在 #explore 路由才載入。
    - 術語連結維持在首輪同步套用：它以正文為範圍、只連第一次出現的詞，延後到排版之後會改變連結位置。
  - `index.html`：直接開啟章節或情境網址時，以 `modulepreload` 先下載該路由首輪要用的檔案；首頁不預載。
  - 新增 `scripts/test-chapter-loading.mjs`，列入 `npm run verify`。檢查四件事：
    - 28 章 loader 的規格與繪製函式和彙總逐筆相同，中英插圖結果相同。
    - 開站靜態 import 不帶入整包示意圖與情境探索模組。
    - 章節模組在等待章節資料前就開始下載。
    - 預載清單的檔案都存在。
  - `scripts/test-section-diagrams.mjs`、`scripts/test-content-cards.mjs`：改為傳入規格與繪製函式。
  - 正文、檢索全文、術語資料都沒有改，雜湊基準不動。
  - 版本 2.36.8 → 2.36.9：`package.json`、頁尾（`index.html`、`app.js` 中英文）、版本門禁。
- 結果（靜態 import 圖估算，gzip -9，#ch21）：
  - H1 出現前：558 KB gz → 236 KB gz。
  - 整個路由（含工程物件、延伸閱讀）：756 KB gz → 435 KB gz。
  - `app.js` 開站閉包：108.5 KB gz → 83.9 KB gz。
- 驗證（本機 Windows）：
  - `npm run verify` 全數通過。
  - 另以改前快照逐字比對：28 章中英共 424 張段落示意圖（212 張規格 × 中英）都插入正文，輸出與改前相同；154 個繪製函式原始碼與彙總規格 JSON 相同。
  - `scripts/test-chapter-loading.mjs` 加入凍結雜湊：424 張示意圖輸出的 sha256 與拆檔前 origin/main（`002414e`）的 `pictorials.js`、`data/section-diagrams.js` 算出的值相同。
  - `scripts/build-site.mjs`：新檔加入追蹤前會因彙總檔參照未追蹤檔而失敗（預期行為）；在暫存複本把 58 個新檔加入追蹤後通過。
  - 未驗：沒有做瀏覽器畫面對照與 Lighthouse 實測。
- 未處理：
  - `chapter-figures.js`（34 KB gz）、`glossary-data.js`（38 KB gz，雜湊鎖定）仍在首輪路徑上。
  - 工程物件的 `quiz-data.js`、`real-photos.js`、`calculators-data.js` 在正文輸出後載入，渲染按鈕時就要用到，這版沒有拆。
- 提交／發布狀態：以 PR 送審，合併後再記錄發布狀態。

## 2.36.8 · 2026-12-01 · 搜尋結果不再顯示連結路徑與共用詞表

- 需求：搜尋摘要露出 Markdown 連結語法與上游教材路徑（例如「[目錄](../../README.md)」），還有標題「#」。另外，各章檢索資料尾端附加了一份共用術語清單，造成誤命中：搜尋 HBM 會找到 ch10／ch11，搜尋 SONOS 只看到清單片段。只處理搜尋品質。
- 修改：
  - `data/search/*.js`（28 筆）：
    - 連結與圖片只留文字，不留路徑。刪除標題「#」、分隔線「---」與表格「|」。
    - 附加詞表只保留本章正文真的提到、而且檢索全文原本找不到的完整術語（2059 詞留 434 詞）。
    - 正文文字順序不變。檢索全文雜湊基準更新，說明寫在 `scripts/verify-navigation-contract.mjs`。
  - `data/search-index.js`：
    - 新增 `cleanSearchText`，生成器與畫面共用。
    - 比對邏輯從 `app.js` 移到這裡（`searchEntries`），順序與命中規則不變。顯示前再清一次摘要，部總覽的章節預覽也一樣。
  - `scripts/build-data.js`：檢索純文字改用 `cleanSearchText`，改輸出 `data/search/<id>.js`，不再覆寫 `search-index.js`。
  - 新增 `scripts/test-search-quality.mjs`，列入 `npm run verify`，檢查兩件事：
    - 搜尋資料不可出現「](」、「README.md」、名詞卡語法與共用詞表片段。
    - 11 個查詢的每筆命中，該章正文都要真的提到查詢詞。
  - 版本 2.36.7 → 2.36.8：`package.json`、頁尾（`index.html`、`app.js` 中英文）、版本門禁。
- 結果（中文介面）：
  - HBM 由 10 筆減為 5 筆（ch13、ch20、ch21、附錄 A、附錄 C）。
  - SONOS 由 5 筆減為 1 筆（ch13）。
  - 可靠度 12 筆、電遷移 4 筆、CMP 9 筆，命中章節不變，摘要不再有路徑。
- 驗證（本機 Windows）：
  - `npm run verify` 結束碼 0；`scripts/build-site.mjs` 通過。
  - 生成器在暫存目錄另跑一次，28 筆輸出都沒有連結路徑。
  - 未驗：沒有做瀏覽器畫面對照。
- 已知限制：ch13 的 SONOS、附錄 C 的 HBM4 只出現在章節頁後來補充的內容，檢索全文沒有對應句子，摘要仍是保留的術語。
- 提交／發布狀態：已推送、已部署。

## 2.36.7 · 2026-12-01 · 降低章節頁版面位移（CLS）

- 需求：手機版 Lighthouse（390×844，線上）#ch21、#ch16、#app-glossary 的 CLS 為 0.125–0.135，位移元素為收合的頁內目錄（`aside.app-toc`）與本章重點（`section.chapter-key-takeaways`）。目標 CLS < 0.05，只處理版面位移，正文文字不動。
- 根因（讀程式碼推得，未經瀏覽器實測）：
  - 標題區的閱讀進度文字（`#readingMeter`）首輪輸出是空的 `<p>`，要等工程物件與延伸閱讀兩次 `await` 之後，才由 `updateReadingProgress()` 填字。這時頁面已經畫過，標題區長高一行，下方的本章重點、閱讀工具列與目錄一起往下移。
  - 目錄在章節排版前先以原本的浮動面板／右側欄顯示，排版時才搬進 `.chapter-reading-tools`，等於同一個目錄先畫在一處、再出現在另一處。
- 修改：
  - `app.js`：閱讀進度文字改在章節首輪 HTML 直接輸出（本章 0%、全書第幾篇），文字與原本捲到頁首後填入的內容相同；之後捲動時照舊更新。
  - `design-system.css`：首次載入（`html.boot-dynamic`）與章節排版完成前（`body.is-chapter` 尚未加上 `is-chapter-sample`）不顯示目錄。排版完成後目錄樣式、位置與功能不變；28 章都走同一段排版，所以每章都會顯示目錄。
  - 門禁：`scripts/test-chapter-pager.mjs` 檢查首輪 HTML 含閱讀進度文字、正文插入到閱讀工具列／目錄就位之間沒有 `await`，以及目錄就位前隱藏的樣式。
  - 正文、檢索全文、術語資料都沒有改，雜湊基準不動。
  - 版本 2.36.6 → 2.36.7：`package.json`、頁尾（`index.html`、`app.js` 中英文）、版本門禁。
- 驗證（本機 Windows）：
  - `npm run verify` 結束碼 0；`scripts/build-site.mjs` 通過。
  - 實測（本機 Linux 靜態伺服器、Lighthouse 13.6 手機設定，各兩次）：CLS main → 本版：#ch21 0.011 → 0.000、#ch16 0.010 → 0.000／0.036、#app-glossary 0.138 → 0.000。本機伺服器沒有壓縮，效能分數與 LCP 不可與線上比較，只看 CLS。
  - 已知取捨：換章載入期間與動態載入失敗時，頁內目錄會先隱藏，直到新章節版面完成（舊章目錄已無意義）。
  - 沒處理：工程物件掛載區與延伸閱讀在畫面後才填入，位在本章重點與目錄下方；桌機視窗較高時，工程物件掛載區可能落在首屏內，若實測仍有位移再另案處理。章節之間切換時，舊章節在新資料載入期間會先失去樣板樣式，同樣待實測確認。
- 提交／發布狀態：以 PR 送審，合併後再記錄發布狀態。

## 2.36.6 · 2026-12-01 · 首次造訪時情境探索改用英文，與外框一致

- 需求：首次造訪（未保存語言）時 `app.js` 預設英文，但情境探索與延伸探索各自讀 `semi_preferred_lang` 並預設 `zh`，所以 `#explore` 出現英文外框配中文內容，實測有 26 個標題與按鈕是中文。只修這個預設值不一致的問題。
- 修改：
  - `extended-exploration.js` 新增 `LANG_STORAGE_KEY` 與 `getPreferredLang()`，作為全站唯一讀取語言偏好的地方：有保存值就用保存值，沒有就回 `en`。放在這個既有模組是因為 `app.js` 與 `scenario-explorer.js` 原本就從它引入，不會形成循環引用，也不必新增發布檔。
  - `scenario-explorer.js` 兩處、`extended-exploration.js` 兩處的 `|| 'zh'` 改用 `getPreferredLang()`。
  - `app.js` 改從共用模組取得儲存鍵與初始語言，儲存鍵、首次預設英文、切換時寫入並重繪的行為都不變。
  - `scripts/verify-bilingual-ui.mjs` 新增門禁：發布範圍內的 JS 只有 `extended-exploration.js` 可以出現 `semi_preferred_lang`，而且只寫一次；其他檔案不可直接 `localStorage.getItem(LANG_STORAGE_KEY)`；另實際呼叫 `getPreferredLang()`，確認未保存時回傳 `en`、已保存 `zh` 時沿用。把舊寫法放回 `scenario-explorer.js` 後，門禁會失敗。
  - 版本 2.36.5 → 2.36.6：`package.json`、頁尾（`index.html`、`app.js` 中英文）、版本門禁。

## 2.36.5 · 2026-12-01 · 章節頁 Lighthouse 無障礙四項修正

- 需求：手機版 Lighthouse 無障礙分數 #ch21／#ch16 為 91、#app-glossary 為 95，四項稽核未過。只處理這四項，正文文字不動。
- 修改：
  - 段落錨點「#」（aria-hidden-focus）：連結可聚焦卻帶 `aria-hidden`。改為保留鍵盤可達，拿掉 `aria-hidden`，以標題命名（中文「本段連結：標題」、英文「Link to this section: 標題」）。
    - 章節正文（`data/chapters/*.js`）有雜湊鎖定，沒有改；由 `app.js` 渲染後呼叫 `chapter-links.js` 的 `labelHeadingAnchorLinks` 補正，28 章都走同一段渲染。
    - 生成器 `scripts/build-data.js` 改為直接輸出具名錨點，命名函式與瀏覽器端共用（`headingAnchorLabel`）。
  - 工程物件視圖切換鈕（aria-required-children）：點擊後整張卡重繪，是切換視圖而不是 tabs。19 個檔案共 23 組 `role="tablist"` 改為具名 `role="group"`，按鈕加 `aria-pressed`，與 ch00–ch03、ch22、三篇附錄既有寫法一致。
  - 名稱與可見文字（label-content-name-mismatch）：
    - 字級鈕改用獨立的 aria 字串，名稱以可見文字開頭（「A- 縮小閱讀字級」等，中英各三個）；`title` 不變。
    - 照片熱點鈕名稱前加上可見編號（「1 標籤」）。
  - 圖面文字閱讀區（heading-order）：分組標題由 `h4` 改為 `h3`（卡片標題是 `h2`）；樣式選擇器同步調整，字級、顏色、間距與寬度維持原樣。
  - 門禁：`scripts/verify-navigation-contract.mjs` 檢查 28 章中英每個錨點都在補正範圍內、補正結果與生成器輸出；`scripts/test-engineering-objects.mjs` 檢查 28 章中英沒有 `tablist`、群組具名、`aria-pressed` 與 `is-active` 一致，點擊後跟著切換。
  - 版本 2.36.4 → 2.36.5：`package.json`、頁尾（`index.html`、`app.js` 中英文）、版本門禁。
- 驗證（本機 Windows）：
  - `npm run verify` 結束碼 0；`scripts/build-site.mjs` 通過。
  - 未驗：沒有實際跑 Lighthouse，也沒有做瀏覽器畫面對照（本次工作環境沒有取得瀏覽器與本機伺服器權限）。分數是否回升待實測。
- 提交／發布狀態：以 PR 送審，合併後再記錄發布狀態。

## 2.36.4 · 2026-12-01 · 修正 WSTS 與 AEC-Q100 兩個失效的外部來源連結

- 需求：兩個外部來源連結打不開，只修這兩個連結。數字與其他內容不變。
- 修改：
  - `sourced-charts.js` 第 0 章兩張 WSTS 圖：試算表直連 `…/WSTS-Historical-Billings-Report-Aug_2026.xlsx` 回應 404（WSTS 每月換檔，現在是 Sep_2026），刪除這條直連與它顯示的網址。
    - 只保留 Historical Billings Report 頁面連結（`https://www.wsts.org/67/Historical-Billings-Report`，HTTP 200）。
    - 原本「試算表 .xlsx／Workbook .xlsx」那一行改成文字：數字取自 2026 年 8 月版試算表，從該頁面下載。檔名、工作表、欄位與單位的說明照舊。
  - `further-reading.js` 第 22 章 AEC-Q100 Rev J1：`aecouncil.com` 每個頁面都回應 HTTP 500。官方網址仍是主要出處，另加 Internet Archive 2026-05-20 的封存副本連結。
    - `link()` 新增選用欄位 `archiveUrl`，只有這一筆使用。
  - 全站搜尋這兩個網址，沒有其他出現處。
  - `scripts/test-sourced-charts.mjs`：新增斷言，要寫明 2026 年 8 月版，而且不可直連 `.xlsx`。
  - 版本 2.36.3 → 2.36.4：`package.json`、頁尾（`index.html`、`app.js` 中英文）、版本門禁。

## 2.36.3 · 2026-12-01 · 超純水理論電阻率 18.24 改 18.18 MΩ·cm

- 需求：網站寫的 25°C 超純水理論電阻率 18.24 MΩ·cm 有誤。公認值為 25.00°C 時 18.18 MΩ·cm（電導率 0.05501 µS/cm），常寫作 18.2 MΩ·cm。
  - 依據：T. S. Light, S. Licht, A. C. Bevilacqua, K. R. Morash, "The Fundamental Conductivity and Resistivity of Water", *Electrochemical and Solid-State Letters* 8(1), E16（2005，2004 年底線上刊出）；Mettler-Toledo Thornton 技術文件採用同一數值。
- 修改（中英同步，共 19 處）：
  - 章節正文：`data/chapters/ch01.js` 定量表 TeX 式、`data/chapters/app-glossary.js` UPW 條目。
  - 術語表 `data/glossary-data.js` UPW 條目 desc 三欄；搜尋全文 `data/search/ch00–ch04.js` keywords 各一處。
  - 測驗 `data/quiz-data.js`：正確選項改 18.18 MΩ·cm，`answer` 仍指向第 3 個選項；中英解說同步。
  - 工程物件 `engineering/ch01.js` 定律卡片數值。
  - 廠務監控 `data/fab-facilities-data.js` 水阻率列：`normalVal` 18.24 → 18.18、`maxLimit` 18.3 → 18.2（額定與上限不可超過物理極限），`minLimit` 不變。
  - 雜湊基準（`scripts/verify-navigation-contract.mjs`）：術語表 `8f5966d8…` → `417d6a32…`、章節正文 `e012934c…` → `4b2a157b…`、檢索全文 `d97be7b7…` → `ab007d98…`。把 18.18 換回 18.24 後三者都等於舊基準，沒有其他差異。
  - 新增回歸門禁 `scripts/verify-content-facts.mjs`，並接進 `npm run verify`：掃描發布範圍的 HTML／JS／CSS，出現「18.24 MΩ／MOhm／\text{M}」或水阻率監控值超過 18.2 就失敗；規則寫成 `{pattern, reason, correct}` 清單，之後可再加。
  - 版本 2.36.2 → 2.36.3：`package.json`、頁尾（`index.html`、`app.js` 中英文）、版本門禁。
- 來源追查：`scripts/build-data.js` 與參考教材 Markdown（`appendix/glossary.md` 的 UPW 條目只寫「幾乎不含任何雜質的清洗用水」）都沒有 18.24。這個數值是 1.9.9／2.0.6 直接寫進產出資料檔的，重跑建置不會帶回錯誤值，由新門禁防止再寫入。
- 驗證（本機 Windows、node 24）：`npm run verify` 通過；`scripts/build-site.mjs` 通過。新門禁對 main `1a05d1c` 的舊內容會命中 18 處文字與 1 處監控值。沒有做頁面實測。
- README 與本檔歷史條目中的 18.24 是當時的紀錄，保留原文。

## 2.36.2 · 2026-11-08 · 搜尋全文刪除「[!TIP]」、ch19 Kelvin 卡片英文補動詞

- 需求：2.36.1 隔離審查列出、當時沒處理的兩項觀察。2026-11-08 Sam 回覆「處理」。
  - 2.36.1 列的另兩項觀察（章首摘要長度、「hybrid bonding , so」）不在這次範圍，維持原樣。
- 修改：
  - 搜尋全文（`data/search/*.js`）：刪除 Markdown 名詞卡語法「[!TIP]」84 處。
    - 21 章各 4 處，全在 `keywords`，前後都是空白，刪除後留一個空白。
    - 正文、術語表與其他資料檔沒有這個語法；其餘內容不變。
  - `engineering/ch19.js` Kelvin 卡片英文註記：「~50 µm micro-bump OD with low force」改「probes micro-bumps at ~50 µm OD with low force」，補上動詞。中文不變。
    - 手機寬 390 實測時，新句把「~50」和「µm」拆在兩行（舊句沒有），數字與單位之間改用不換行空白（U+00A0）。
  - 雜湊基準（`scripts/verify-navigation-contract.mjs`）：檢索全文 `db1ba079…` → `d97be7b7…`，斷言訊息改成「與 2.36.2 核可基準一致」。章節正文、術語表、fab-flow 沒變。
  - 版本 2.36.1 → 2.36.2：`package.json`、頁尾（`index.html`、`app.js` 中英文）、版本門禁。
- 驗證（本機 Windows、node 24、Edge 157）：
  - `npm run verify` 結束碼 0（106 項通過）；`scripts/build-site.mjs` 通過。
  - 替換腳本先斷言，全部符合才寫入：每個分片都能逐字還原；「[!TIP]」只在 `keywords` 且前後都是空白；總數 84、分片 21。CRLF 保留。
  - 範圍頁面檢查：ch19 × 中英 × 1440／390，共 4 頁，與 main `1068eac` 快照比較：問題 0，變化 0。
  - ch19 工程物件實際操作（中英 × 1440／390，新舊對照）：
    - 英文註記為新句，四種情況都是 2 行，註記、卡片與同列卡片的高度都不變；「~50 µm」在 390 寬不再拆行。
    - 中文註記沒變；主控台沒有錯誤。
  - 搜尋實際操作（1440，新舊對照）：
    - 「[!TIP]」中英都由 21 筆變成沒有結果。
    - 英文「tip」由 23 筆降到 7 筆，剩下的比對來自其他文字。
    - 「Know how」中英都仍是 21 筆，結果文字不再出現「[!TIP]」；「晶圓邊緣的小缺口」仍找得到 ch03。
  - 沒有另做隔離審查：兩項都是 2.36.1 審查已指明的小改，以斷言腳本與上列實測核對。
- 能力對帳：

  | 能力 | 舊版基準（main `1068eac`） | 新版結果 | 判定 |
  | --- | --- | --- | --- |
  | 搜尋：比對與結果文字 | `keywords` 含「[!TIP]」84 處 | 刪除，其餘相同 | 已批准變更（Sam「處理」） |
  | 搜尋：名詞卡內容 | 「Know how」21 章找得到 | 21 章找得到 | 原樣保留 |
  | ch19 Kelvin 卡片英文註記 | 三項並列的中間一項沒有動詞 | 補上動詞；行數與高度不變 | 已批准變更（Sam「處理」） |
  | ch19 中文註記與其他卡片 | 原樣 | 沒變 | 原樣保留 |

- 提交／發布狀態：已推送、已部署。
  - 2026-11-08 Sam 回覆「合併並部署」。
  - 提交 `dae1b0f`，main 由 `1068eac` 快轉。
  - 快轉後在 main 上重跑 `npm run verify`（106 項通過）與 `scripts/build-site.mjs`，都通過。
  - GitHub Pages run `42471362924` 的 `verify` 與 `deploy` 都成功。
- 發布後線上驗證（2026-11-08）：
  - 本次改到的 24 個網站檔案（21 個搜尋分片、`engineering/ch19.js`、`app.js`、`index.html`），與提交內容逐位元組相同，加不加快取參數都一樣。
  - 頁尾為 2.36.2；`revision-history.md`、`package.json`、`scripts/` 回應 404。
  - 頁面檢查直接跑線上網站：ch19 × 中英 × 1440／390，共 4 頁，與 main `1068eac` 快照比較：問題 0，變化 0；量測結果逐頁與本機掃描相同。
  - ch19 卡片與搜尋在線上重跑同一組操作，4 種語言與寬度組合的結果與本機新版逐項相同：
    - 英文註記為新句，2 行，「~50 µm」在 390 寬不拆行。
    - 「[!TIP]」中英都沒有結果；英文「tip」7 筆；「Know how」中英都是 21 筆，結果文字不含「[!TIP]」。

## 2.36.1 · 2026-11-08 · 2.36.0 範圍外問題的後續校勘

- 需求：2.36.0 隔離審查與發布時列出、不在 F–K 核可範圍內的問題。
  - 2026-11-08 Sam 回覆「核可」，依前例先查證、寫校勘提案。
  - 同日 Sam 看過提案後回覆「照建議核可」。
  - 提案：計畫資料夾的 `visual-upgrade-plan-2026-11-02/text-corrections-followups-2026-11-08.md`。
  - C1–C8 照「建議」欄修改；C9（ch14 標題）建議不改，維持原樣。
- 修改：
  - C1 `engineering/ch19.js` Kelvin 卡片註記：「微凸塊 5–15 µm 受控超程」改「微凸塊 OD 約 50 µm 搭配低針壓」，英文同義，與 2.36.0 J7-1 改後的 ch19 正文一致。
  - C2 同檔下壓行程模擬器的接觸壓力係數 0.08 → 0.05 gf/µm：
    - OD 50 µm 由 4.0 改顯示 2.5 gf/pin，判定「良好接觸」的 20–65 µm 對應 1.0–3.3 gf/pin，與正文微凸塊 1–3 gf/pin 一致。
    - 接觸電阻與狀態判定只看 OD，沒變。
    - 依審查意見，上一行過時的註解「k = 0.08 gf/um」一併改成 0.05（畫面不顯示）。
  - C3 ch03 英文背磨列：損傷層的說明移進括號、放在「that can propagate into catastrophic wafer fracture」之前，用詞與數值不變。
  - C4 ch07 英文現場異常列名：第二個 `&amp;` 改 and。
  - C5 ch24 中文：「提供與效果」兩處改「是否提供與實際效果」（段落一處、協同設計表一處）。
  - C6 Dishing 英文 `exactly 1–3 nm` 改 `within 1–3 nm`：`data/glossary-data.js` 的 `descEn` 與附錄 A 正文各一處。
  - C7 搜尋全文（`data/search/*.js`）：
    - 這份全文自拆檔（`0896238`）後沒有隨正文校勘同步，搜尋會找到並顯示改前的句子。
    - 依 2.36.0 已核可的替換，把仍整段留在 `keywords`／`snippet` 的 23 處舊句換成新句（去標記後的同樣形式），本次 C5a 一併同步。
    - 刪除 Markdown 名詞卡語法「[!NOTE]」89 處；ch20 一個簡體字改回「無」。
      - 這 89 處在正文都已不存在：中英各 6 處是 2.15.1 從正文拿掉的，其餘 77 處從未出現在正文。提案寫成「2.15.1 遺留」不精確，以此為準。
    - 其餘內容與拆檔時相同。
    - 這次只做逐處替換，沒有重建：`scripts/build-data.js`（`npm run build:data`）只能從外部原始 Markdown 產生拆檔前的單一大檔，不能產生現行分片，誤跑會蓋掉歷次校勘。
  - C8 `engineering/ch14.js` A16 的 `height` 90 → 110（5T × 22 nm）。畫面不使用這個欄位。
  - 雜湊基準（`scripts/verify-navigation-contract.mjs`）：
    - 章節正文 `b5e82ef0…` → `e012934c…`。
    - 術語表 `de80ce4e…` → `8f5966d8…`。
    - 檢索全文 `4d3f6b41…` → `db1ba079…`；斷言訊息由「與拆檔前一致」改成「與 2.36.1 核可基準一致」。
    - fab-flow 沒變。
  - 版本 2.36.0 → 2.36.1：`package.json`、頁尾（`index.html`、`app.js` 中英文）、版本門禁。
- 驗證（本機 Windows、node 24、Edge 157）：
  - `npm run verify` 結束碼 0（106 項通過）；`scripts/build-site.mjs` 通過。
  - 替換腳本先斷言每個舊字串只出現一次，全部符合才寫入；章節檔與搜尋分片都確認能逐字還原，CRLF 保留。
  - 範圍頁面檢查：ch03、ch07、ch19、ch24、附錄 A × 中英 × 1440／390，共 20 頁，與 main `09bcc6e` 快照比較。
    - 問題 0。
    - 變化 1 項：ch24 中文 390 頁高 +0.2%（C5 句子變長）。
  - ch19 工程物件實際操作（1440，中英，新舊對照）：
    - Kelvin 卡片註記為新句；OD 50 µm 顯示 2.5 gf/pin、80 µm 顯示 4.0 gf/pin，狀態判定與接觸電阻和舊版相同；主控台沒有錯誤。
    - 中文註記在 1440 寬會折成兩行，最後一個字單獨在第二行；同列另兩張卡片本來就是兩行，卡片高度不變。
  - 搜尋實際操作（新舊對照）：
    - 改後的句子找得到：「數百到上千」多了 ch23，「也不對應晶片上任何」「是否提供與實際效果」「無鉛」從找不到變成找到；英文 hundreds to more than、does not correspond to the size、availability and effectiveness 同樣。
    - 改前的句子找不到：「找不到任何一個結構」從 ch14 變成沒有結果；「數百個步驟」只剩正文本來就有的 ch18。
    - 英文搜尋「note」由 23 筆降到 2 筆（剩下的是正文本來就有的 note 字樣）；搜尋「[!NOTE]」由 22 筆變成沒有結果。
  - 隔離審查：一位同模型、隔離上下文的審查者，只拿提案與差異核對。
    - 方法：從提案抽出「建議」欄字串，套在 main 上後與工作樹逐檔、逐欄比對；搜尋分片從 main 重建三類改動後逐欄比對。
    - 結果：C1–C9 符合 9 項，不符 0 項，無法判斷 0 項；雜湊、版本、CRLF 都符合，提案以外沒有其他改動。
    - 依審查意見處理：`engineering/ch19.js` 第 29 行過時註解；雜湊註記裡「[!NOTE]」來源的措辭。
- 審查提出、這次沒處理的觀察（範圍外或需另經同意）：
  - 搜尋全文還有 Markdown 語法「[!TIP]」84 處（21 章各 4 處），英文搜尋「tip」會命中 21 章，性質與這次刪的「[!NOTE]」相同。
  - C1 英文照核可的字串寫，三項並列的中間一項沒有動詞（「~50 µm micro-bump OD with low force」），可改成例如「probes micro-bumps at ~50 µm OD with low force」。
  - ch14、ch15、ch23 的章首摘要長度變成 269、252、263 字（原本截在 260 字），只影響搜尋結果在比對不到正文時的顯示。
  - 依「去標記同形式」的既有寫法，ch13 英文搜尋全文是「hybrid bonding , so」（逗號前有空白），片語「bonding, so」比對不到；拆檔時的全文本來就是這種形式。
- 能力對帳：

  | 能力 | 舊版基準（main `09bcc6e`） | 新版結果 | 判定 |
  | --- | --- | --- | --- |
  | ch19 工程物件 Kelvin 卡片 | 「5–15 µm」 | 改成正文的 OD 約 50 µm | 已批准變更（提案 C1，列在「會減少的可見資訊」） |
  | ch19 下壓行程模擬器 | 壓力 = OD × 0.08 | OD × 0.05；接觸電阻、狀態判定不變 | 已批准變更（C2） |
  | 正文 C3–C6 | 原句 | 照核可的建議改 | 已批准變更 |
  | 搜尋：比對與結果文字 | 拆檔時的全文，含改前句子與「[!NOTE]」 | 只換提案列的地方，其餘相同 | 已批准變更（C7） |
  | 搜尋：其他章節與欄位 | 拆檔時的全文 | 沒變 | 原樣保留 |
  | ch14 標題與錨點 | 「「3 奈米」裡沒有 3 奈米」 | 沒動 | 原樣保留（C9 不改） |

- 提交／發布狀態：已推送、已部署。
  - 2026-11-08 Sam 回覆「合併並部署」。
  - 提交 `905d773`，main 由 `09bcc6e` 快轉。
  - 快轉後在 main 上重跑 `npm run verify`（106 項通過）與 `scripts/build-site.mjs`，都通過。
  - GitHub Pages run `42467167664` 的 `verify` 與 `deploy` 都成功。
- 發布後線上驗證（2026-11-08）：
  - 本次改到的 33 個網站檔案（4 個章節檔、24 個搜尋分片、`data/glossary-data.js`、`engineering/ch14.js`、`engineering/ch19.js`、`app.js`、`index.html`），與提交內容逐位元組相同，加不加快取參數都一樣。
  - 頁尾為 2.36.1；`revision-history.md`、`package.json`、`scripts/` 回應 404。
  - 頁面檢查直接跑線上網站：ch03、ch07、ch19、ch24、附錄 A × 中英 × 1440／390，共 20 頁，與 main `09bcc6e` 快照比較。
    - 問題 0。
    - 變化 1 項：ch24 中文 390 頁高 +0.2%；20 頁的量測結果逐頁與本機掃描相同。
  - ch19 工程物件與搜尋在線上重跑同一組操作，結果與本機新版逐項相同：
    - Kelvin 卡片為新註記；OD 50 µm 為 2.5 gf/pin、80 µm 為 4.0 gf/pin，接觸電阻與狀態判定不變；主控台沒有錯誤。
    - 中英 12 組搜尋的筆數與結果文字相同，例如「無鉛」找得到、「[!NOTE]」與「找不到任何一個結構」沒有結果、英文「note」2 筆。

## 2.36.0 · 2026-11-08 · F–K 批正文校勘（98 項）

- 需求：F–K 批待決事項裡的正文疑點。
  - 2026-11-07 Sam 回覆「核可」，依 2.23.0 前例先查證、寫校勘提案。
  - 2026-11-08 Sam 看過提案後回覆「照建議核可」。
  - 提案：計畫資料夾的 `visual-upgrade-plan-2026-11-02/text-corrections-F-K-2026-11-07.md`。
  - 98 項照「建議」欄修改。
  - 建議不改的 7 項維持原樣：F5-2、I6-5、I7-2、I9-2、K4-3、K8、K10-2。
  - K12（附錄 C 工程物件「經典著作」分頁）另案，未動。
- 修改：
  - 正文：23 個章節檔，中英同步。
    - 涵蓋 ch00–ch04、ch06–ch10、ch13–ch19、ch21–ch24、附錄 A、B。
    - 逐項的舊字串與新字串見提案。
    - h2 標題與章節物件的其他欄位都沒變。
  - `data/glossary-data.js`，各改 3 欄：
    - RTA 條目：LSA 歸到毫秒級，奈秒另稱「奈秒雷射退火」（G3-3c）。
    - Lot 條目：改為「對濕氣敏感的站點會再充氮」「代工計價多以片為單位」（K9）。
  - `data/fab-flow.js`：佈植站 summary、keyTool 中英共 6 處，同樣修正 LSA 的時間尺度（G3-3d）。逐字字串已補記在提案的 G 批「依據」。
  - 工程物件：
    - `engineering/ch14.js`：3nm 的金屬節距 22 → 23、單元高度 135 → 138。
    - 同檔 A16：CPP 40 → 48、金屬節距 18 → 22、密度 450 → ~350 MTr/mm²，用「~」表示推估。
    - `engineering/shared.js`：說明文字的「M1P 約 22nm」中英都改成 23。
  - 連動的段落圖（`data/section-diagrams.js`、`pictorials.js`）：
    - ch00 定量段流程圖：第 2、3 步改成「良率下降」「好晶粒成本超線性上升」。
    - ch03 `scheilIngots`：改成「晶棒頭尾電阻率相對均勻」。
    - ch07 `annealLaws`：英文拿掉「(LSA)」。
    - ch13 `memoryLaws`：
      - 改成「QLC 需高速周邊與 LDPC」。
      - 「翻倍」改「加寬一倍」，因為改後的正文已沒有「翻倍」。
    - ch14 `nodeShrink`：半世代 16 改 12；標籤 key 改成 `h12`，節點陣列同步改。
    - ch14 `cppScale`：
      - 軌道數分成兩行，新增標籤 `trackT2`。
      - 這樣標籤數會變成 41，超過上限 40。小標題「DTCO／STCO」改由 `dtco`、`stco` 兩個標籤組成，拿掉 `dtcoStco`，畫面文字不變。
      - 下段整體下移 14px。
    - ch14 `noThreeNm`：改成「不對應晶片上任何一個特定結構的尺寸」。
    - ch18 `eightD`：D6 補上「實施與驗證對策」。
    - ch21 `warpFlip`：英文改成 solder balls。
    - ch22 JEDEC 分支圖：改成「高溫操作壽命與預燒」。
    - ch23 `fabScale`：改成「數百到上千個步驟」，出處說明跟著改。
    - 附錄 B `edgeRingCase`：
      - 晶圓盒 12 → 16 槽，紅片 3 → 4 片（由下往上數第 3、7、11、15 片）。
      - 標籤改成「每 4 片出現一次」。
      - 出處說明改為「晶圓盒的槽數只是示意」。
  - 雜湊基準（`scripts/verify-navigation-contract.mjs`）：
    - 章節正文 `500baef5…` → `b5e82ef0…`。
    - fab-flow `5cbccd27…` → `738e3c5b…`。
    - 術語表 `0ee4bd99…` → `de80ce4e…`。
    - 檢索索引的雜湊沒有變。
  - 版本 2.35.0 → 2.36.0：`package.json`、頁尾（`index.html`、`app.js` 中英文）、版本門禁。
- 與提案字面不同的兩處：
  - ch08 英文 H3-2a 第二處：照「exactly 改 within」會變成不合文法的「recessed by within」，所以寫成「recessed within」。
  - ch14 英文 I11-1：`~<code>6T</code>` 寫成 `<code>~6T</code>`。
    - 可見文字相同，寫法與同表的 `<code>~90–100 MTr/mm² (7nm)</code>` 一致。
    - 原寫法在測試把標記換成空白後，會比對不到圖的標籤。
- 驗證（本機 Windows、node 24、Edge 157）：
  - `npm run verify` 結束碼 0（106 項通過）；`scripts/build-site.mjs` 通過。
  - 替換腳本先斷言每個舊字串的出現次數（192 筆），全部符合才寫入；寫回後重新讀取比對。
  - 範圍頁面檢查：
    - 範圍：受影響的 23 頁 × 中英 × 1440／390，共 92 頁，與 main `667aa15` 快照比較。
    - 問題 0。
    - 變化 22 項，都是頁高 −0.2%～+0.8%，出現在句子變長或變短的章節。
    - 最大的兩項是 ch22 英文 +0.8%（補上 ESD 例外句）與 ch24 英文 +0.8%（Row Hammer 補句）。
  - 12 張連動圖逐張做中英前後對照截圖，存在計畫資料夾 `textfixFK-2.36.0-before-after-1.png`～`-4.png`。文字沒有重疊，也沒有超出卡片。
  - 隔離審查：一位同模型、隔離上下文的審查者，只拿提案與差異核對。
    - 方法：從提案逐字抄出 105 項（含不改項），套在舊版正文上，再與新版逐欄比對。
    - 結果：符合 100 項，不符 3 項，無法判斷 2 項。
    - 不符的 3 項：
      - 兩項是上面列的字面差異。
      - 第三項是 K11-4 英文寫成 `$&gt;`，與提案的 `$>` 不同，已改回 `$>`。
    - 無法判斷的 2 項：
      - G3-3d 的逐字字串事先沒有另列，已補記在提案。
      - A16 密度寫「~350」，沒有「（推估）」字樣。畫面上的欄位寬度放不下括號，保留「~」。
    - 另外依審查意見，把 `edgeRingCase` 函式上方過時的註解改成四片。
- 審查提出、這次沒處理的觀察（範圍外，需要時另案）：
  - `engineering/ch19.js` 的指標註記仍寫「微凸塊 5–15 µm 受控超程」，與 J7-1 改後的 ch19 正文（約 50 µm）矛盾。
  - 提案原文的措辭：
    - F7 英文冒號後的說明接在 wafer fracture 之後，讀起來像在描述裂片。
    - G4-2 英文列名一行有兩個 &。
    - K6 中文「提供與效果依產品而定」稍拗口。
  - `glossary-data.js` 的 Dishing 條目英文仍寫「exactly 1–3 nm」。
  - `data/search/*.js` 的檢索摘要是 `0896238` 一次產生的，repo 裡沒有產生器，這次與先前的正文校勘都沒重建，所以搜尋結果的摘要仍是改前的句子。
  - `engineering/ch14.js` A16 的 `height: 90` 是舊的 5T × 18。畫面不顯示，提案沒要求改。
- 能力對帳：

  | 能力 | 舊版基準（main `667aa15`） | 新版結果 | 判定 |
  | --- | --- | --- | --- |
  | 疑點所在的正文 | 原句 | 照核可的建議改，中英同步 | 已批准變更 |
  | 提案列出會減少的可見資訊（1.0–2.5 nm、0.5 nm、30–50%、1/10、10×、三次方、1 小時、百萬美元、5–15 µm、GigaFab、兩個查不到的用語、< 30 µm、多處 100%、圖上的 (LSA) 與 CBA） | 可見 | 拿掉或改寫 | 已批准變更（提案「會減少的可見資訊」表） |
  | 段落圖的其他標籤與排版 | 原圖 | 只有上列標籤變；cppScale 下段下移 14px，edgeRingCase 晶圓盒變高 | 已批准變更 |
  | 「DTCO／STCO」小標題 | 標籤 `dtcoStco` | 由 `dtco`、`stco` 組成，中英文字相同 | 經驗證的等價替換 |
  | 術語表、fab-flow 的其他條目 | 雜湊基準 | 只有 RTA、Lot、佈植站變 | 已批准變更 |
  | 其餘 4 個章節（ch05、ch11、ch12、ch20）與附錄 C | 正文 | 沒動 | 原樣保留 |

- 提交／發布狀態：已推送、已部署。
  - 2026-11-08 Sam 回覆「合併並部署」。
  - 提交 `3ef1b3e`，main 由 `667aa15` 快轉。
  - 快轉後在 main 上重跑 `npm run verify`（106 項通過）與 `scripts/build-site.mjs`，都通過。
  - GitHub Pages run `42441665160` 的 `verify` 與 `deploy` 都成功。
- 發布後線上驗證（2026-11-08）：
  - 本次改到的 31 個網站檔案（23 個章節檔、`data/fab-flow.js`、`data/glossary-data.js`、`data/section-diagrams.js`、`pictorials.js`、`engineering/ch14.js`、`engineering/shared.js`、`app.js`、`index.html`），與提交內容逐位元組相同，加不加快取參數都一樣。
  - 頁尾為 2.36.0；`revision-history.md`、`package.json`、`scripts/` 回應 404。
  - 頁面檢查直接跑線上網站：受影響的 23 頁 × 中英 × 1440／390，共 92 頁，與 main `667aa15` 快照比較。
    - 問題 0。
    - 變化 22 項，都是頁高 −0.2%～+0.8%；92 頁的量測結果逐頁與本機掃描相同。

## 2.35.0 · 2026-11-07 · 第 3 階段 K2：附錄 B 行話表在手機改排成緊湊列表

- 需求：K 批待決事項第 1 項（附錄表格改卡片）。Sam 先回覆「先做原型量測」，看過結果後回覆「只改行話表」。核可內容：
  - 只改附錄 B 五個行話段落的表格：晶圓與批次、機台、系統與流程、品質與異常、區域與人。版型用原型的「緊湊列表」。
  - 其他 15 張表維持表格：附錄 B 的兩張條例表，以及附錄 C 全部。桌機版也維持表格。
  - 英文章首「The second column shows…」不改正文，改成保留可見的表頭，標出欄序（待決事項第 3 項選 (a)）。
- 原型量測：記錄在計畫資料夾的 `visual-upgrade-plan-2026-11-02/batchK2-prototype-2026-11-07.md`。
  - 一般卡片版在手機上頁高增加 11%～25%，超出計畫 §4 的 +10% 預算。
  - 緊湊列表逐類看，只有行話表在預算內。
- 修改：
  - `data/section-diagrams.js`：五個行話段落的段落圖規格加上 `compactTables: true`。
  - `section-diagrams.js`：新增 `compactTables()`。
    - 段內表格的外框加上 `table-compact`。
    - table、thead／tbody、tr、th、td 分別補上 ARIA 角色：table、rowgroup、row、columnheader、cell。改了 display 之後，部分瀏覽器（如 Safari）會丟掉表格語意，所以明確寫出角色。
    - 文字一字不改。正文資料檔沒動，章節正文雜湊仍是 `500baef5…`。
  - `design-system.css`：新增只在螢幕、寬度 600px 以下生效的規則。
    - 表頭排成一行欄名說明。第 1、2 欄排同一行，其餘欄往下排；列與列之間用細線分隔。顏色用主題變數。
    - 選擇器沿用既有附錄規則的 `:has()` 範圍，權重較高。既有附錄規則本身沒改，所以列印時仍維持原本的最小寬度。
  - `scripts/test-section-diagrams.mjs`：新增四項檢查。
    - 拿掉 class 與角色後，正文須與原文相同。
    - 指定段落的每張表都要加 class，每個表格元素都要有角色。
    - 緊湊列表只限這五個段落，且不可同時收合。
    - 附錄 B 中英文各有 5 張緊湊列表。
    - 故意拿掉儲存格角色時，測試會失敗；已改回。
  - 版本 2.34.2 → 2.35.0：`package.json`、頁尾（`index.html`、`app.js` 中英文）、版本門禁。
- 驗證（本機 Windows、node 24、Edge 157）：
  - `npm run verify` 結束碼 0（106 項通過）；`scripts/build-site.mjs` 通過。
  - 比較條件：與 main `1fb41f3` 快照比較，三個附錄 × 中英 × 1440／390，含展開收合段與列印媒體。
  - 附錄 B 手機頁高：中文 14473 → 14709px（+1.6%），英文 18488 → 17491px（−5.4%）。
    - 逐張看，中文 +1.9%～+12.6%。「機台」+12.6% 是唯一超過 10% 的一張。
    - 英文五張都變矮，−4.6%～−18.7%。
    - 每張表的高度都和原型量測相同。
  - 附錄 B 手機上需要左右捲的表格由 7 張降為 2 張。剩下的是兩張條例表，維持原樣。
  - 可見文字：12 種情況都和舊版相同，含展開收合段後的狀態。
  - 桌機 1440：附錄 B 仍是表格，頁高與每張表的高度都不變。
  - 附錄 A、C：頁高、文字、左右捲與無障礙樹都和舊版相同。
  - 列印媒體：12 種情況的表格高度與頁高都和舊版相同。
    - 第一版曾讓既有附錄規則排除緊湊表。結果在 390 寬模擬列印時，行話表失去 720px 最小寬度而變高。
    - 已改成不動既有規則，改由新規則提高權重。
  - 無障礙樹（Edge）：表格、列、儲存格、欄標題的數量都不變。
    - rowgroup 由 7 個變成 12 個：tbody 明確標了 rowgroup，現在也會出現在樹上。
    - Safari 沒有實測。
  - 主題：預設與 litho-amber 兩種主題都截圖檢查過，分隔線與文字顏色會跟著主題變。
  - 範圍頁面檢查：三個附錄 × 中英 × 1440／390，共 12 頁，與 main 快照比較。
    - 問題 0。
    - 變化 2 項，就是上面附錄 B 手機的兩個頁高。
- 能力對帳：

  | 能力 | 舊版基準（main `1fb41f3`） | 新版結果 | 判定 |
  | --- | --- | --- | --- |
  | 行話表的文字與欄位（中英各 5 張） | 可見文字 | 逐字相同；手機改成列表，表頭仍可見 | 版面為已批准變更，文字原樣保留 |
  | 在手機讀行話表 | 表格寬 720px，要左右捲才看得到例句 | 不用左右捲 | 已批准變更 |
  | 桌機上的行話表 | 表格 | 仍是表格，每張高度相同 | 原樣保留 |
  | 其他 15 張附錄表格與附錄 A | 表格，手機可左右捲 | 相同 | 原樣保留 |
  | 用鍵盤捲動表格區域 | `.table-container` 有 tabindex 與 region | 仍有；手機上的緊湊列表不需要捲 | 原樣保留 |
  | 列印 | 列印媒體量測值 | 相同 | 原樣保留 |
  | 報讀器讀到的表格語意 | Edge 無障礙樹 | 數量相同，另多 5 個 rowgroup；明確角色用來保住 Safari 的表格語意 | 經驗證的等價替換（Safari 未實測） |
  | 英文章首「second column」的指涉 | 表格第二欄 | 表頭說明列仍依序列出欄名 | 已批准變更（待決事項第 3 項選 (a)） |

- 提交／發布狀態：已推送、已部署。
  - 2026-11-07 Sam 回覆「合併並部署」。
  - 提交 `c600726`，main 由 `1fb41f3` 快轉。
  - 快轉後在 main 上重跑 `npm run verify`（106 項通過）與 `scripts/build-site.mjs`，都通過。
  - GitHub Pages run `42371096982` 的 `verify` 與 `deploy` 都成功。
- 發布後線上驗證（2026-11-07）：
  - 本次改到的 5 個網站檔案，與提交內容逐位元組相同，加不加快取參數都一樣：
    - `index.html`
    - `app.js`
    - `section-diagrams.js`
    - `data/section-diagrams.js`
    - `design-system.css`
  - 頁尾為 2.35.0；`revision-history.md`、`package.json`、`scripts/` 回應 404。
  - 頁面檢查直接跑線上網站：三個附錄 × 中英 × 1440／390，共 12 頁，與 main `1fb41f3` 快照比較。
    - 問題 0。
    - 變化 2 項：附錄 B 手機頁高中文 +1.6%、英文 −5.4%，與本機掃描相同。

## 2.34.2 · 2026-11-07 · ch16 晶圓圖載入前先預留版面

- 需求：2.34.1 量測時發現，ch16 正文「六種晶圓圖型態」的 SVG 也沒寫寬高。它捲動到附近才下載，載入時下方內容整段往下跳。Sam 回覆「照建議執行」，核可在正文資料補上寬高，並更新章節正文雜湊基準。
- 修改前量測（main `3c468b7` 快照，Edge 157）：
  - 方法：ch16 × 中英 × 1440／1024／768／390，共 8 種情況。先攔住圖檔下載，捲到圖的位置量一次；放行並等圖載完再量一次。
  - 結果：8 種情況都會跳。圖高由 2px 變成 490px（1440、1024、768 寬）或 235.9px（390 寬），頁高增加 468px 或約 214px。
- 修改：
  - `data/chapters/ch16.js`：中英正文的 `<img>` 各補上 `width="724" height="488"`，等於 SVG 根元素的寬高。只加屬性，文字與替代文字都沒動。
  - `styles.css` 的 `.semi-img`：改用內容框計算寬度（`box-sizing: content-box`），最大寬度改為 `calc(100% - 2px)`。
    - 原因：全站預設 border-box，`width="724"` 會把左右各 1px 框線算進 724 裡。不改的話，1440 寬載完後的圖會由 726px 變成 724px 寬，頁高少 1～2px。
    - 改後最大寬度仍等於父層寬度。`.semi-img` 全站只有這張圖使用。
  - `scripts/verify-navigation-contract.mjs`：章節正文雜湊基準由 `223b4cc9…` 更新為 `500baef5…`，已加註核可來源。把這兩個屬性移除後算出的雜湊等於 `223b4cc9…`，證明正文其他內容沒有變。
  - `scripts/verify-hub.js`：正文結構檢查新增一項：正文裡的 `<img>` 必須有 `width`、`height`，本機 SVG 的數值須等於檔案根元素的寬高。故意拿掉屬性時中英兩處都會失敗；故意把高度寫錯時會列出不符的數值。兩次都已改回。
  - 版本 2.34.1 → 2.34.2：`package.json`、頁尾（`index.html`、`app.js` 中英文）、版本門禁。
- 驗證（本機 Windows、node 24、Edge 157）：
  - `npm run verify` 結束碼 0（106 項通過）；`scripts/build-site.mjs` 通過。
  - 同條件重量：8 種情況載入前後都不跳。載完後圖的寬高、左右位置、父層寬度、圖在正文中的位置、頁高與水平溢位，和 main 快照逐項相同。
  - 列印模式（1440、800 寬 × 中英）：圖的大小與位置和 main 快照相同。
  - 頁面檢查：ch16 × 中英 × 1440／390，共 4 頁，與 main 快照比較。
    - 沒有頁面錯誤、主控台錯誤、水平溢位，問題 0；圖數、標題數等數量都相同。
    - 4 頁的頁高不同，是本次修正的效果：掃描在頁面載入後 1.2 秒量，舊版的圖還沒下載（例如中文 1440 為 11506px），新版一開始就預留位置（11974px，等於舊版圖載完後的頁高）。
- 能力對帳：

  | 能力 | 舊版基準（main `3c468b7`） | 新版結果 | 判定 |
  | --- | --- | --- | --- |
  | ch16 晶圓圖的顯示大小與位置（4 種寬度 × 中英） | 圖載完後的量測值 | 逐項相同 | 原樣保留 |
  | 列印時的圖片大小與位置 | 列印模式量測值 | 相同 | 原樣保留 |
  | ch16 正文文字與替代文字 | 章節正文雜湊 `223b4cc9…` | 移除新增屬性後雜湊相同 | 原樣保留 |
  | 滑過圖片的浮起效果 | 樣式規則 | 未改 | 原樣保留 |

- 提交／發布狀態：已推送、已部署。
  - 2026-11-07 Sam 回覆「合併並部署」。
  - 提交 `4b82eed`，main 由 `3c468b7` 快轉。
  - 快轉後在 main 上重跑 `npm run verify`（106 項通過）與 `scripts/build-site.mjs`，都通過。
  - GitHub Pages run `42350244620` 的 `verify` 與 `deploy` 都成功。
- 發布後線上驗證（2026-11-07）：
  - 本次改到的 4 個網站檔案與提交內容逐位元組相同，加不加快取參數都一樣：`index.html`、`app.js`、`data/chapters/ch16.js`、`styles.css`。
  - 頁尾為 2.34.2；`revision-history.md`、`package.json`、`scripts/` 回應 404。
  - 頁面檢查直接跑線上網站：ch16 × 中英 × 1440／390，共 4 頁，與 main `3c468b7` 快照比較。問題 0；頁高的 4 項變化與本機掃描相同，都是圖片預留位置的效果。
  - 晶圓圖直接量線上網站：ch16 × 中英 × 1440／1024／768／390，共 8 種情況，方法與修改前相同。8 種情況載入前後都不跳，載入前與載完後的量測值都和本機新版逐項相同。

## 2.34.1 · 2026-11-07 · 頁內照片載入前先預留版面

- 需求：2.34.0 的線上掃描中，ch24 中文 1440 的頁高少了 384px。查出原因是晶片照片還沒下載完：頁內照片的 `<img>` 沒有寬高屬性，下載完成前高度是 0，或只有照片框的最小高度。照片載完後，下方內容整段往下跳。Sam 回覆「先量測再修」。
- 修改前量測（main `6a8d1bc` 快照）：
  - 方法：28 個路由（25 章與 3 個附錄）× 1440／390，中文，預設的並列對照模式。先攔住 `assets/photos/` 的下載量一次，放行並等照片載完再量一次。
  - 結果：56 頁有 55 頁會跳，只有 ch21 1440 不跳；最大 579px（ch15 1440）。
  - 照片分兩組，跳動幅度不同：

    | 組別 | 章節 | 載入前的照片高度 | 1440 寬的跳動 | 390 寬的跳動 |
    | --- | --- | --- | --- | --- |
    | 照原比例顯示 | ch00–03、ch15–18、ch22–24 | 0 | 171–579px | 153–517px |
    | 照片框有最小高度 | 其他 14 章與 3 個附錄 | 240px（390 寬 180px） | 0–141px | 15–201px |

- 修改：
  - `data/real-photos.js`：28 筆照片各加 `width`、`height`，數值由腳本讀照片檔頭取得。
  - `engineering-object-controls.js`：頁內照片 `<img class="eng-real-photo">` 加上 `width`、`height` 屬性。CSS 原本就指定寬高規則，屬性只提供長寬比，讓瀏覽器在下載前預留同樣大小的空間。
  - 燈箱裡的照片沒有加：燈箱的 CSS 只限制最大寬高，加了屬性會改變放大後的顯示大小與標記位置。
  - `scripts/verify-hub.js`：檢查每筆照片的 `width`、`height` 等於照片檔實際像素（讀 JPEG 檔頭），不符就失敗。故意改錯一筆時，verify 會失敗並指出是哪張照片，已改回。
  - 版本 2.34.0 → 2.34.1：`package.json`、頁尾（`index.html`、`app.js` 中英文）、版本門禁。
- 驗證（本機 Windows、node 24、Edge）：
  - `npm run verify` 結束碼 0（106 項通過）；`scripts/build-site.mjs` 通過。
  - 修改後同條件重量（並列對照，中文 56 頁）：載入前後都不跳。載完後的照片大小、照片框、照片面板、整張卡片、照片位置、頁高與標記位置，和 main 快照逐項相同。
  - 另外兩種檢視模式各量 56 頁（中文，先切換模式再放行照片）：
    - 「只看照片」舊版最多跳 1908px（直幅照片在這個模式照原比例放大）；
    - 「疊合滑塊」的照片面板是固定高度，舊版本來就不跳；
    - 新版兩種模式都不跳，載完後與 main 快照逐項相同。
  - 英文抽 6 個路由（ch05、ch15、ch21、ch22、ch24、附錄 B）× 1440／390，共 12 頁：舊版最多跳 580px；新版不跳，載完後與 main 快照逐項相同。
  - 頁面檢查：ch05、ch15、ch21、ch24、附錄 B × 中英 × 1440／390，共 20 頁，與 main `6a8d1bc` 快照比較：沒有頁面錯誤、主控台錯誤、水平溢位，各項數量與頁高都不變。
- 能力對帳：

  | 能力 | 舊版基準（main `6a8d1bc`） | 新版結果 | 判定 |
  | --- | --- | --- | --- |
  | 頁內照片的顯示大小與位置（並列對照、只看照片、疊合滑塊） | 照片載完後的量測值 | 逐項相同 | 原樣保留 |
  | 照片上的標記位置 | 照片載完後的標記座標 | 相同 | 原樣保留 |
  | 燈箱放大檢視 | 程式未改 | 程式未改 | 原樣保留 |
  | 照片資料 | 既有欄位 | 既有欄位不動，只新增 `width`、`height` | 原樣保留 |

- 未處理：ch16 正文裡六種晶圓圖型態的 SVG（`assets/16-wafer-map-patterns.svg`，`<img class="semi-img" loading="lazy">`）也沒有寬高。
  - 它捲動到附近才下載，載入時圖高由 2px 變成 490px（1440 寬）或 236px（390 寬），頁高增加 468px／約 213px，中英文相同。
  - 這張圖寫在章節正文資料 `data/chapters/ch16.js`。加屬性要改正文資料，也要更新章節正文雜湊基準（`scripts/verify-navigation-contract.mjs`），所以沒有動，等 Sam 決定。
- 提交／發布狀態：已推送、已部署。
  - 2026-11-07 Sam 回覆「合併並部署」。
  - 提交 `d0d7e4b`，main 由 `6a8d1bc` 快轉。
  - 快轉後在 main 上重跑 `npm run verify`（106 項通過）與 `scripts/build-site.mjs`，都通過。
  - GitHub Pages run `42336369976` 的 `verify` 與 `deploy` 都成功。
- 發布後線上驗證（2026-11-07）：
  - 本次改到的 4 個網站檔案與提交內容逐位元組相同，加不加快取參數都一樣：`index.html`、`app.js`、`data/real-photos.js`、`engineering-object-controls.js`。
  - 頁尾為 2.34.1；`revision-history.md`、`package.json`、`scripts/` 回應 404。
  - 瀏覽器檢查直接跑線上網站：ch05、ch15、ch21、ch24、附錄 B × 中英 × 1440／390，共 20 頁，與 main `6a8d1bc` 快照比較。
    - 沒有頁面錯誤、主控台錯誤、水平溢位；頁高與各項數量都相同。
    - 2.34.0 發布時 ch24 中文 1440 頁高少 384px 的情形，這次沒有出現。
  - 照片跳動直接量線上網站：並列對照、中文，28 個路由 × 1440／390，共 56 頁，方法與修改前相同。56 頁照片載入前後都不跳。
  - 載完後的版面有 54 頁與上午的本機量測逐項相同；附錄 A 1440 與附錄 B 390 的頁高多 27px。查證：
    - Edge 在 11:08 由 156.0.4314.58 自動更新為 157.0.4341.42；上午的量測（10:33–10:44）用的是 156。
    - 用 157 重量這兩頁：main `6a8d1bc` 快照、本機新版、線上三者相同（附錄 A 1440 為 20944px，附錄 B 390 為 14473px）；線上重量兩次結果不變。
    - 差異來自瀏覽器版本，舊版程式也一樣，和本次修改無關。

## 2.34.0 · 2026-11-06 · 第 3 階段 K1：ch22–ch24 與附錄 B 實物示意圖

- 需求：2.33.0 發布紀錄推送後，Sam 回覆「開始」，開始 K 批（ch22–ch24 與附錄，13 段、15 筆）。
  - 動筆前審查：兩位同模型、隔離上下文的審查者分審。審查者 A 審 ch22–ch24（7 段、8 筆），審查者 B 審附錄 A–C（6 段、7 筆）。主控逐條對照正文、舊規格與程式查證，結論都同意，只有 ch24 DRAM 的圖說另外要求保留舊圖說的資訊。
  - K1 只做段首圖（8 張）。附錄表格改卡片（4 筆）屬於版面改動：提案要的圖示 54 個名稱只有 4 個存在，計畫 §4 的 +10% 高度預算也可能超過，所以列為 K2，等 Sam 決定。
  - 待決事項與正文疑點：`C:\Users\Sam\AI-Workspace\docs\semiconductor-knowledge-hub\visual-upgrade-plan-2026-11-02\batchK-open-items-2026-11-06.md`。
- 範圍（8 張）：
  - 取代 6 張方框圖，舊圖文字逐字保留：
    - ch22「可靠度：能用多久」：上層照搬舊流程三步；下層是正文「常見的測試如下」四張並列小卡，寫測試名稱與表格「做法」欄，卡片不接到推算壽命。溫度循環畫成梯形曲線（高低溫各停留一段），HAST 同時畫高溫、高濕、加壓，ESD 畫測試設備的放電尖端。
    - ch23「履歷：每一片晶圓的完整紀錄」：履歷卡只放正文的五個欄位名、不填值。三種用途並列：
      - 良率異常：三片壞晶圓逐站比對，共同機台那一欄加紅框，另有一片正常晶圓對照（同 ch16）；
      - 機台出問題：時間軸上經過該機台的一段批（同 ch18）；
      - 客戶回報問題：從一顆晶片追溯到晶圓、批次與每一站的生產條件，接回履歷卡。
    - ch24「DRAM 為什麼要刷新」：左邊是 1T1C 單元（電容內的水位代表電荷）與記憶體控制器；右邊上下兩條電荷—時間示意，不加刻度：
      - 常溫一條；高溫一條，漏得更快、刷新更密；兩條都不碰到代表電荷不足的淡紅帶。
      - 「刷新期間記憶體無法正常存取」寫在控制器旁，不畫成對齊鋸齒的灰塊，因為實際的刷新是分散進行的。
    - ch24「NAND Flash 的脾氣」：四列電荷狀態分布，SLC、MLC、TLC、QLC 分別是 2、4、8、16 個鐘形，圖內不寫峰數。四列共用同寬範圍，越往下峰越窄、空隙越窄。右邊是逐列變短的可抹寫次數長條，以及越來越多的 ECC 檢查位元。
    - 附錄 B「晶圓廠批次狀態機與跨部門交接實戰條例」：
      - 上帶「批次」：Run（晶圓在腔體內）與 Wait（晶圓盒排隊）在 SPC/FDC 違規或超時時，共同進入 Hold；Split Lot 走到量測站被 Future Hold 攔下，旗子插在站上。不畫 Release 出口，因為本段的 Release 是機台放行。
      - 下帶照搬舊流程：EE 修機到簽核 Release。
    - 附錄 B「現場異常告警與跨班別緊急處置行話速查」：上半照搬舊分支圖，第四支「CP 外圍環帶死粒」展開：
      - 晶圓盒 12 片，第 1 槽在最下面，由下往上數第 3、7、11 片紅；
      - 三片都接到 4 腔體製程機台的同一個腔體，腔體不標字母；
      - 再接到晶圓圖外圈的死粒（Edge Ring）。
      - 中文正文寫第 3、7、11 片，英文另有第 15 片，只畫兩種語言都有的三片（待決第 11 項）。圖上不放「100%」。
  - 新增 2 張（原本沒有圖）：
    - ch23「一座不可能靠人記住的工廠」：2×2 四格，數千批晶圓在生產、數百個步驟、上千台機台、24 小時不停運轉。照正文的概數寫，只有 24 是正文原數，用「依正文數值繪製」。下方是本段結論與比喻：頂端有玻璃觀測室的機場塔台，加上輸送帶的物流中心。
    - ch24「Row Hammer：記憶單元靠得太近」：
      - A：反覆存取中間一列，上下相鄰列的電荷流失。
      - A 分出兩條：
        - B：相鄰列的資料翻轉，也是安全問題；
        - C：DRAM 和記憶體控制器偵測後刷新相鄰列。C 裡沒有翻轉格，因為刷新救不回已翻轉的位元。
      - 不標次數、不寫年份。
  - 有數字的 2 張用「依正文數值繪製」並寫明出處：ch23 規模、附錄 B 外圍環帶。
  - 不畫：
    - ch24「軟體看不見的硬體真相」四條規定：
      - 箭頭指向的段落標題不在本段正文；
      - SVG 內的連結對鍵盤與報讀器不可用，頁面已有目錄；
      - 章首補充圖已畫刷新與 ECC。
    - ch24「NAND Flash 的脾氣」物理限制對韌體功能：逐字重複下方表格；一段一圖，改選保留舊圖因果的電荷分布。
    - 附錄 A 術語分布帶：違反計畫 §10 第 6 項（附錄 A 維持表格、只連到 `#glossary`，2.17.0 已完成）。另外只放縮寫會只露出約三分之一的術語，十二站也只對到 11 章。
  - 正文一字不改，章節雜湊不變；沒有設表格收合，表格照常顯示。
- 修改：
  - `pictorials.js`：新增 `accelTests`、`fabScale`、`waferHistory`、`dramRefresh`、`rowHammer`、`nandStates`、`lotStates`、`edgeRingCase`，以及 K1 用的記憶單元格、晶片、通用機台小圖。
  - `data/section-diagrams.js`：改寫 6 筆、新增 2 筆規格（210 → 212 張）。被取代方框圖的文字由 main 的規格快照讀出，逐字沿用。
  - 版本 2.33.0 → 2.34.0：`package.json`、頁尾（`index.html`、`app.js` 中英文）、版本門禁。
- 驗證（本機 Windows、node 24、Edge）：
  - 自動檢查：
    - `npm run verify` 結束碼 0，通過項目與 2.33.0 相同（106 項）；
    - `scripts/build-site.mjs` 通過；
    - `scripts/test-section-diagrams.mjs` 通過（212 張，其中實物示意 154 張）；
    - `scripts/test-chapter-figures.mjs` 通過。
  - 8 張段落圖 × 中英：文字重疊與超框 0 項，並逐張看過截圖。
  - 和 main `fb5cea1` 比對：
    - 段落圖 408 份與章節圖 58 張逐字相同；
    - 不同的只有本批取代的 6 段中英 12 份段落圖；
    - 另有新增的 2 段中英 4 份。
  - 頁面檢查：ch22、ch23、ch24、附錄 B × 中英 × 1440／390，共 16 頁，與 main `fb5cea1` 快照比較：
    - 沒有頁面錯誤、主控台錯誤、水平溢位；1440 寬的 8 頁列印前收合區全部展開；
    - 圖數：ch23、ch24 每頁各多 1 張（新增的段首圖），ch22、附錄 B 不變（都是取代）；
    - 頁高增加 1.1%–7.4%。
- 能力對帳（被取代或新增的圖）：

  | 能力 | 舊版基準 | 新版結果 | 判定 |
  | --- | --- | --- | --- |
  | ch22 可靠度 | 三步流程「加速測試（更高的溫度、電壓或濕度）→ 失效更快發生 → 以模型推算壽命（正常使用下的壽命）」；圖說「加速可靠度測試如何推算正常使用壽命」 | 三步與兩個註記原樣；加四種常見測試的做法小卡；圖說不變 | 原樣保留並擴充 |
  | ch23 履歷 | 根「晶圓履歷」（整座工廠的記憶）；三支「良率異常 → 共通性分析」「機台出問題 → 找出受影響的範圍」「客戶回報問題 → 追溯到晶圓與批次」；圖說不變 | 八段文字原樣；加五個欄位名、三個用途小圖與追溯鏈；圖說不變 | 原樣保留並擴充 |
  | ch24 DRAM 刷新 | 循環四步「電容存放電荷 → 電容慢慢漏電（溫度越高漏電越快）→ 讀出每一列資料（由記憶體控制器執行）→ 寫回補充電荷」、中心「定期刷新」；圖說「DRAM 電容漏電與定期刷新的循環」 | 七段文字原樣，分別標在單元、鋸齒線與控制器旁；循環改用鋸齒的漏電與刷新表示；圖說「DRAM 電容漏電，需定期刷新、通常每幾十毫秒一輪」（英文 typically），「通常每幾十毫秒」出自正文 | 經驗證的等價替換並擴充 |
  | ch24 NAND | 四步「每單元存的位元越多 → 要分辨的電荷狀態越多 → 彼此的間隔越窄 → 可抹寫次數越少（需要的 ECC 也越強）」；圖說不變 | 五段文字原樣，標在分布圖、長條與檢查位元旁；圖說不變 | 經驗證的等價替換並擴充 |
  | 附錄 B 批次狀態機 | 四步「EE 修機（開腔後嚴禁直接跑產品）→ 跑 Season 與控片（交由製程工程師）→ 確認壓回管制線內（微粒、膜厚與蝕刻率）→ 簽核 Release」；圖說「機台開腔修機後，由 EE 交給 PE 驗證再放行的流程」 | 四步與三個註記原樣，成為下帶；加上帶批次狀態；圖說「批次 Hold，與開腔修機後由 EE 交給 PE 驗證再放行」，英文保留 before release | 原樣保留並擴充 |
  | 附錄 B 現場異常告警 | 根「現場緊急告警」、四支與四個處置，各方框前有圖示；圖說「現場緊急告警與當班的立即處置」 | 九段文字原樣；第四支展開成推論圖；圖說「現場緊急告警與當班的立即處置，並展開外圍環帶的推論」。上半樹狀沿用 `treeRows`，方框前的小圖示沒有帶過來（文字不變，比照 2.33.0 ch21 翹曲圖） | 原樣保留並擴充；小圖示未沿用 |
  | ch23 工廠規模 | 無圖 | 新增 | 新增 |
  | ch24 Row Hammer | 無圖 | 新增 | 新增 |

- 畫完後審查（同模型、隔離上下文，只給截圖、正文、規格、畫圖要求與契約）：高 0、中 5、低 14。主控逐條查證：同意 16 項並修正，3 項不改。
  - 中：
    - DRAM 控制器的虛線在座標內水平穿過電荷曲線，像門檻線：改從座標區上方接到「定期刷新」。
    - 批次狀態機英文圖說漏了 before release、現場異常告警圖說漏了「立即」：都補回。
    - Row Hammer 中文把「修改」斷在兩行：改在「修改」前斷行。
    - 工廠規模的英文出處說明寫 first sentence，但英文的 24 hours 在第二句：改成 opening paragraph。
  - 低（同意的 11 項）：
    - ch22：四張測試卡的名稱改成底部對齊。
    - DRAM：「避免資料消失」移到淡紅帶上方；「由記憶體控制器執行」掛在「讀出每一列資料」底下，不緊接「記憶體控制器」；圖說照正文加「通常」。
    - Row Hammer：刷新符號移到格子左側；英文 B 標題用正文的 can flip。
    - 履歷：加一片正常晶圓對照，形狀配色同 ch16；機台用短線接到時間軸。
    - 批次狀態機：Future Hold 標籤以量測站為中心。
    - 現場異常告警：晶圓盒第 1 槽在最下面、省略點移到上方。
  - 不改：
    - 英文單一電容標成複數 Capacitors：正文原字。
    - Row Hammer 的紅色破鎖和 Hold 的紅鎖同色：有裂痕區分，代表安全問題的慣例。
    - Future Hold 旗子插在量測站上，ch18 的預約 Hold 插在量測站之後的那一站：本段正文寫「於量測站」，依正文。
- 限制：
  - 附錄卡片化（K2）未做，等 Sam 決定（待決第 1–3 項）。
  - 附錄 B 外圍環帶的中英槽位不一致與「每隔 4 片」用語，只在圖上避開，正文未改（待決第 11 項）。
  - K 批的正文疑點都還沒查原始出處。
- 前後對照：`C:\Users\Sam\AI-Workspace\docs\semiconductor-knowledge-hub\visual-upgrade-plan-2026-11-02\batchK1-2.34.0-before-after-1.png`、`-before-after-2.png`、`batchK1-2.34.0-new.png`。
- 提交／發布狀態：已推送、已部署。
  - 2026-11-07 Sam 看過對照圖後回覆「合併並部署」。
  - 提交 `889a430`，main 由 `fb5cea1` 快轉。
  - 快轉後在 main 上重跑 `npm run verify`（106 項通過）與 `scripts/build-site.mjs`，都通過。
  - GitHub Pages run `42274991821` 的 `verify` 與 `deploy` 都成功。
- 發布後線上驗證（2026-11-07）：
  - 本次改到的 4 個網站檔案與提交內容逐位元組相同，加不加快取參數都一樣：`index.html`、`app.js`、`data/section-diagrams.js`、`pictorials.js`。
  - 頁尾為 2.34.0；`revision-history.md`、`package.json`、`scripts/` 回應 404。
  - 瀏覽器檢查直接跑線上網站：ch22、ch23、ch24、附錄 B × 中英 × 1440／390，共 16 頁，與 main `fb5cea1` 快照比較。
    - 沒有頁面錯誤、主控台錯誤、水平溢位；1440 寬的 8 頁列印前收合區全部展開。
    - 圖數與其他數量都和本機最終掃描相同。頁高只有 ch24 中文 1440 不同：線上 11698、本機 12082，差 384px。
  - 頁高差異的查證：
    - 差值等於 ch24 晶片照片 `assets/photos/ch24-decapped-cpu-die.jpg` 的顯示高度。
    - 照片的 `<img class="eng-real-photo">` 沒有寬高屬性，下載完成前高度是 0。掃描在頁面載入後 1.2 秒量測，線上第一次量時照片還沒下載完。
    - 同條件本機、線上各重量兩次，1.2 秒與 6 秒都是 12082，線上與本機一致。
    - 這個版面位移不是本版引入：繪製照片的 `engineering-object-controls.js` 與 `data/real-photos.js` 最後一次修改在 2.12.2，本版沒有動，也沒有修。

## 2.33.0 · 2026-11-06 · 第 3 階段 J2：ch19–ch21 實物示意圖

- 需求：2.32.0 發布紀錄推送後，Sam 回覆「開始 J2」。
  - J2 是 J 批的第二版，範圍 ch19–ch21。
  - 動筆前審查在 J1 之前已完成（同模型、隔離上下文的審查者 B 審 ch19–ch21，13 段、16 筆）。主控在 J2 動筆前逐條對照正文與舊規格查證：9 段同意、3 段同意但版面或用字小改、1 段部分同意（ch19 定量不畫數值，見下）。
  - 待決事項與正文疑點：`C:\Users\Sam\AI-Workspace\docs\semiconductor-knowledge-hub\visual-upgrade-plan-2026-11-02\batchJ-open-items-2026-11-06.md`。
- 範圍（9 張）：
  - 併入既有實物示意圖 1 張（原有內容不動）：
    - ch20「覆晶：把晶片翻過來」：間距尺下方加一列三種底部填充，各畫一格只示意做法：CUF 回焊後從晶粒邊緣點膠、靠毛細力流進縫隙；NCF 熱壓鍵合前先在凸塊面貼膜；MUF 同一種封膠同時包住晶粒外部與縫隙。三種填充和上方三種凸塊之間不畫對應。
  - 取代 6 張方框圖，舊圖資訊保留：
    - ch19「晶圓圖交給封裝」：電子晶圓圖與實體晶圓（晶粒全部同一種灰，看不出好壞）框成一組，各有不寫字的條碼與方向缺口，一起送到封裝廠；封裝廠裡先核對編號、再對方向，對齊後吸嘴只停在合格的位置上方。下方警示：晶圓圖轉了 90°，好壞排列刻意不對稱，吸嘴挑到其實是壞的晶粒、好的晶粒反而被標成要丟掉。
    - ch19「常見異常」：表格四列畫成四格，每格「異常 → 小圖 → 可能原因與結果」，原因與結果逐字取自表格；舊根「晶圓測試常見異常」當標題。
    - ch19「定量物理定律與 3D 製程視窗」：根、三條分支與結論照搬，第二列 Holm 接觸與過壓行程展開成三格剖面。以探針卡固定的角度畫：晶圓台上升，整個疊層跟著往上（細虛線是第一次接觸時的焊墊表面），探針長度不變、針尖被頂起而向上彎；OD 太小停在氧化層（假性開路），適中刮開氧化層淺淺進入鋁墊，太大針痕較深但沒穿，裂在下方的脆弱多孔 Low-k（CUP 結構裂傷）。
    - ch21「扇出型封裝」：A 晶粒接點朝上排在承載板上 → B 封膠填滿晶粒之間與四周、與晶粒上表面齊平，成為重組晶圓 → C 上表面做重佈線層，導線延伸到晶粒外框之外的封膠上方 → D 俯視：接點從晶粒往外扇出。
    - ch21「小晶片（Chiplet）」：上方一個封裝放八顆 99% 的小晶片，另一列八個方塊用 × 串起來得到大約 92%；中段一顆壞了整個封裝報廢，對照封裝前測過的已知良好晶粒；下方三欄逐字沿用被取代的介面對照圖。
    - ch21「現場異常徵兆與跨站根因排查」：根、三條分支與結論照搬，第一列哭笑臉翹曲反轉用圈字母 A 對應下方兩格側視：室溫只畫封裝（中央拱起）；迴焊高溫時邊緣翹起，平的電路板上中央兩顆錫球被壓扁連在一起、四角錫球和焊墊之間留空隙；旁邊附補強環小插圖。
  - 新增 2 張（原本沒有圖）：
    - ch19「WAT：製程的成績單」：小晶圓放大到切割道，道上排著正文舉例的四種測試鍵（不編號）；電晶體鍵四個焊墊各下一根探針；藍框的電晶體鍵對應第一列參數、琥珀框的其他測試鍵對應第二列；參數反映製程的結果，WAT 不合格的晶圓通常不會出貨。晶粒用中性灰。
    - ch20「為什麼要封裝」：中間是封裝剖面（晶粒黏在基板上、打線、封膠、錫球、電路板），上方是剛切下來、又小又脆弱的晶粒；保護、連接、散熱、支撐四個任務固定在四角，散熱同時畫向上穿過外殼與向下經錫球進電路板。本段原有的研發費用數據圖不動；數據圖不算段首圖，與 ch01、ch03、ch14 的先例相同。
  - 有數字的 2 張用「依正文數值繪製」並寫明出處：ch20 覆晶（原本就是）、ch21 小晶片。
  - 不畫：
    - ch19「CP：一顆一顆測」記憶體修補：本段內文圖 cp 的圖說（正文註解）限定為設備的相對位置，要放修補得改正文（待決第 4 項）。
    - ch19「測試也是成本」同時測多顆：併入 watVsCp 會和良率色塊混淆，資訊增量小。
    - ch19「晶圓測試、探針卡與 3D KGD 條例總覽」節距尺：提案用的是 2.23.0 校勘前的舊值，且與各欄已寫的數值重複。
    - ch21「2.5D」光罩倍數尺：「光罩面積／光罩尺寸」用語不一、5.5–8× 屬於矽橋而不是拼接（待決第 9 項）。
    - ch21「扇出型封裝」第 2、3 筆與 ch21「小晶片」第 2 筆：一段一圖，選了保留舊流程資訊的第 1 筆；第 2 筆扇出條例含平台名稱。
    - ch19 定量的 OD 行程尺與數值：審查者 B 建議畫，但也把正文的 OD 25–50 µm、5–15 µm 列為把握度低的疑點；比照 2.23.0（數值有疑義先查證、校勘後再畫），先只畫定性剖面（待決第 7 項）。
  - 正文一字不改，章節雜湊不變。
- 修改：
  - `pictorials.js`：新增 `watKeys`、`mapToPack`、`probeProblems`、`overdriveLaw`、`packageJobs`、`fanOutSteps`、`chipletYield`、`warpFlip`，以及 J2 用的條碼、晶圓圖、吸嘴小圖；`flipChipBumps` 只在最下方加一列。
  - `data/section-diagrams.js`：改寫 7 筆、新增 2 筆規格（208 → 210 張）。被取代方框圖與既有圖的文字由 main 的規格快照讀出，逐字沿用。
  - 版本 2.32.0 → 2.33.0：`package.json`、頁尾（`index.html`、`app.js` 中英文）、版本門禁。
- 驗證（本機 Windows、node 24、Edge）：
  - 自動檢查：
    - `npm run verify` 結束碼 0，通過項目與 2.32.0 相同（106 項）；
    - `scripts/build-site.mjs` 通過；
    - `scripts/test-section-diagrams.mjs` 通過（210 張，其中實物示意 146 張）；
    - `scripts/test-chapter-figures.mjs` 通過。
  - 9 張段落圖 × 中英：文字重疊與超框 0 項，並逐張看過截圖。
  - 和 main `72ad5be` 比對：
    - 段落圖 402 份與章節圖 58 張逐字相同；
    - 不同的只有本批改動的 7 段中英 14 份段落圖；
    - 另有新增的 2 段中英 4 份。
  - 頁面檢查：ch19、ch20、ch21 × 中英 × 1440／390，共 12 頁，與 main `72ad5be` 快照比較：
    - 沒有頁面錯誤、主控台錯誤、水平溢位；1440 寬的 6 頁列印前收合區全部展開；
    - 圖數：ch19、ch20 每頁各多 1 張（新增的段首圖），ch21 不變（都是取代）；
    - 頁高增加 2.8%–9.6%。
- 能力對帳（被取代、併入或新增的圖）：

  | 能力 | 舊版基準 | 新版結果 | 判定 |
  | --- | --- | --- | --- |
  | ch19 晶圓圖交給封裝 | 五格：CP 完成、晶圓圖隨晶圓送出（以電子資料送到封裝廠）、核對晶圓編號（確認資料與實體是同一片）、以記號確認方向（圖上位置對應正確晶粒）、只挑合格晶粒（已知良好晶粒 KGD）；圖說不變 | 改用正文原句「CP 完成後」「跟著晶圓一起送到封裝廠」「電子資料」「封裝廠」「用晶圓編號確認資料和實體晶圓是同一片」「用晶圓上的記號確認方向」「確保圖上的每個位置都對應到正確的晶粒」「機台只會挑出被標為合格的晶粒」「KGD（Known Good Die，已知良好晶粒）」；順序改用箭頭；加說明框的對應錯誤警示 | 經驗證的等價替換並擴充 |
  | ch19 常見異常 | 根「晶圓測試常見異常」；四個異常與結論（好的晶粒被誤判為壞、焊墊受損影響打線、良率因機台而異、封裝時挑錯晶粒）；圖說「晶圓測試常見異常與各自造成的結果」 | 根沿用為標題；異常名稱原樣；結論改用表格原句；加表格的可能原因與四個小圖；圖說「晶圓測試常見異常、可能原因與各自造成的結果」 | 經驗證的等價替換並擴充 |
  | ch19 定量物理定律 | 根、三條分支與結論；圖說「晶圓測試三大定量定律與對應的工程意義」 | 根、分支與結論原樣；加 Holm 列的三格剖面；圖說後面加「，展開探針下壓超程」 | 原樣保留並擴充 |
  | ch20 覆晶 | 31 個標籤；圖說「打線與覆晶的連接路徑，以及三種覆晶凸塊與接點間距」 | 原樣保留；加三種底部填充；圖說「打線與覆晶的連接路徑、三種覆晶凸塊與接點間距、三種底部填充」，英文 three flip-chip bump types with their pitch 改 three flip-chip bumps and pitch；出處說明補一句 | 原樣保留並擴充（圖說為等價說法） |
  | ch21 扇出型封裝 | 四格：晶粒排列於承載板、封膠包成重組晶圓、做出重佈線層（RDL）、接點往外扇出（擴展到比晶粒更大的面積）；圖說不變 | 改用正文原句「先把晶粒排列在一片承載板上」「用封膠把它們包成一片」「重組晶圓」「再在上面做出重佈線層（RDL）」「把接點從晶粒往外「扇」出去」「擴展到比晶粒更大的面積」；A–D 剖面與俯視；加「扇出型封裝不使用傳統的基板」與「又薄又小，常用在手機等輕薄的產品中」 | 經驗證的等價替換並擴充 |
  | ch21 小晶片 | 三欄 3 個標題、7 項；圖說「小晶片之間互連介面的主要類別對照」；標章「示意」 | 三欄逐字沿用；加說明框的良率相乘；圖說後面加「，與良率相乘」；標章改「依正文數值繪製」 | 原樣保留並擴充 |
  | ch21 現場異常徵兆 | 根、三條分支與結論；圖說不變 | 根、分支與結論原樣；加翹曲反轉兩格與補強環小圖 | 原樣保留並擴充 |
  | ch19 WAT、ch20 為什麼要封裝 | 沒有段首圖 | 新增段首圖；說明框與數據圖不動 | 新增 |
  | 其他所有段落圖與章節圖 | main `72ad5be` 的輸出 | 逐字相同 | 原樣保留 |
- 畫完後的獨立審查：
  - 審查者：一位同模型、隔離上下文的審查者（同供應商，不是作者自審）。
  - 提供的材料：圖、正文、動筆前修正指示、舊圖、程式與規格，不附作者結論。
  - 結果：高 1、中 6、低 17，舊圖資訊都保留。逐條對照程式碼後同意 23 項、不需修改 1 項，處置如下。
  - 修正（高）：
    - ch19 定量的探針：原本第一次接觸（虛線）與下壓後（實線）共用同一個基部、疊層也在同一高度，實線針尖卻往下鑽、針還變長，讀者唯一看到的位移就是「針插得更深」，正好是修正指示要避免的「OD＝針插進焊墊的深度」。改成探針卡固定的畫法：疊層整體上移該格的 OD，細虛線標出原本的焊墊表面，晶圓台箭頭長度與上移量一致；針長不變，針尖被頂起而向上彎、略往前刮，刺入深度明顯小於 OD。
  - 修正（中）：
    - WAT：晶粒原本用青色，像是說每顆都合格；改成中性灰。
    - 晶圓圖交給封裝：晶圓圖資料卡沒有和實體晶圓一起送出；兩者框成一組，箭頭從框出發。
    - 常見異常：
      - 中文名稱只有一行時，原因文字會往上疊進小圖；改成小圖跟著名稱高度下移，原因文字以小圖底緣為準。
      - 晶圓圖錯置的兩個條碼原本相同卻打叉；第二個改用不同條紋。
      - 錯置原本轉 28°，不對應任何真實情況；改成轉 90°，與「晶圓圖交給封裝」同一組好壞排列，並加旋轉記號。
    - 為什麼要封裝：晶粒原本浮在封膠中；改成黏在基板上，加兩條打線。
  - 修正（低）：
    - WAT：測試鍵框縮矮、名稱下移，不再碰框；中文出貨判定在「通常」前斷行。
    - 晶圓圖交給封裝：方向核對改成兩個缺口朝下的小晶圓；中文 KGD 在「已知」前斷行；英文警示標題後的間距縮小。
    - 常見異常：接觸不良的縫隙加大；針痕過深的探針改成淡色虛線，表示先前的針測。另主控自查：中文「探針卡」原本斷在兩行，改在「探針卡」前斷行。
    - ch19 定量：Low-k 名稱的白底寬度依字寬。
    - 為什麼要封裝：向下的散熱改從基板穿過錫球那一列進電路板。
    - 覆晶：CUF 的流動箭頭縮短，不壓到凸塊；中文 CUF、NCF 說明在「，」後斷行。
    - 扇出：內側兩條導線原本終點還在晶粒上方，改往兩顆晶粒之間的封膠區延伸；卡片間距加大、箭頭加粗。另主控自查：中文 B 格標題原本拆開「它們」，改在「包成」前斷行。
    - 小晶片：「標準介面」的引線改沿晶片之間的空隙直落，不穿過晶片；中文說明在琥珀框內垂直置中。
    - ch21 現場異常：展開第一列時，放大虛線會穿過根節點、像從根拉下來；改用圈字母 A 對應，與 ch18 定量同一種做法。
  - 不需修改：ch21 現場異常英文標籤寫 bumps、中文寫錫球。圖照逐字規則取自英文正文，要一致得先統一正文（待決第 10 項）。
  - 修正後重新量測 9 張段落圖 × 中英：文字重疊與超框 0 項；本機頁面檢查 12 頁沒有問題。
- 已知限制與待決：
  - ch19 定量不畫 OD 數值（待決第 7 項）。
  - ch20「覆晶」的表格加了底部填充圖之後，是否改為預設收合要重新判定；收合會減少預設可見的文字，需要 Sam 同意（待決第 8 項）。
  - ch21 現場異常的接點層級中英不一致（待決第 10 項）。
- 前後對照：
  - 被取代或併入的 7 張段落圖左舊右新：`C:\Users\Sam\AI-Workspace\docs\semiconductor-knowledge-hub\visual-upgrade-plan-2026-11-02\batchJ2-2.33.0-before-after-1.png`（ch19）與同資料夾的 `batchJ2-2.33.0-before-after-2.png`（ch20–ch21）；
  - 新增的 2 張中英並排：同資料夾的 `batchJ2-2.33.0-new.png`。
- 提交／發布狀態：已推送、已部署。
  - 2026-11-06 Sam 看過對照圖後回覆「合併並部署」。
  - 提交 `147c01b`，main 由 `72ad5be` 快轉。
  - 快轉後在 main 上重跑 `npm run verify`（106 項通過）與 `scripts/build-site.mjs`，都通過。
  - GitHub Pages run `42215828283` 的 `verify` 與 `deploy` 都成功。
- 發布後線上驗證（2026-11-06）：
  - 本次改到的 4 個網站檔案與提交內容逐位元組相同，加不加快取參數都一樣：`index.html`、`app.js`、`data/section-diagrams.js`、`pictorials.js`。
  - 頁尾為 2.33.0；`revision-history.md`、`package.json`、`scripts/` 回應 404。
  - 瀏覽器檢查直接跑線上網站：ch19、ch20、ch21 × 中英 × 1440／390，共 12 頁，與 main `72ad5be` 快照比較。
    - 沒有頁面錯誤、主控台錯誤、水平溢位；1440 寬的 6 頁列印前收合區全部展開。
    - 圖數、頁高與其他數量都和本機最終掃描相同，一次掃描就一致。

## 2.32.0 · 2026-11-06 · 第 3 階段 J1：ch17–ch18 實物示意圖

- 需求：2.31.0 發布紀錄推送後，Sam 回覆「開始 J 批」。
  - J 批範圍 ch17–ch21，比照 H、I 批分兩版：J1 是 ch17–ch18，J2 是 ch19–ch21。
  - 動筆前審查：兩位同模型、隔離上下文的審查者，一位審 ch17–ch18（10 段），一位審 ch19–ch21（13 段）。主控在 J1 動筆前逐條對照正文與舊規格查證 ch17–ch18 的部分，10 段都同意；ch19–ch21 的部分留到 J2 動筆前查證。
  - 待決事項與正文疑點：`C:\Users\Sam\AI-Workspace\docs\semiconductor-knowledge-hub\visual-upgrade-plan-2026-11-02\batchJ-open-items-2026-11-06.md`。
- 範圍（10 張）：
  - 併入既有實物示意圖 1 張（原有內容不動）：
    - ch17「自動控制：R2R 與 FDC」：R2R 卡在線寬的例子後面加正文第二個例子「研磨墊磨損讓研磨變慢，就自動延長研磨時間」；FDC 卡在警報後面加「甚至在量測之前就攔下問題」。
  - 取代 7 張方框圖，舊圖資訊保留：
    - ch17「規格界限與管制界限」：上半是俯視的道路，實線是路的邊緣、虛線是車道線；軌跡碰到車道線的黃點之後轉回中間（OOC，一壓線就該修正方向），淡色假想軌跡越過路的邊緣（OOS，開出去就會出事）。下半是同一配色的示意管制圖，左側細虛線把路的邊緣接到規格界限、車道線接到管制界限；圖例寫兩種界限的定義與兩種點的意義。
    - ch17「實驗設計與分批實驗」：同一批晶圓分成三組，三條色帶穿過同一排灰色站點，只有一站分成三格放各組不同的條件卡；右邊比較各組結果與理由。下方小框對照「一次只改一個參數慢慢試」與實驗設計（DOE）「同時改變多個因子」。
    - ch17「SPC 判異規則、Cpk 與 APC 四大支柱條例總覽」：上方 Cpk 三階（1.00、1.33、≥ 1.67–2.00）與對應的不良率，高低只表示順序；下方 SPC 判異規則與 APC 四大支柱兩卡逐字沿用舊圖。
    - ch17「現場異常徵兆與跨站根因排查」：根、三條分支與結論照搬，第二列量測假值污染回饋迴路展開：A 量測頭對焦在灰塵上，B 讀值跳出 CD 暴增 +15 nm；未設防呆直接採信 → C 極端的反向曝光劑量補償 → D 下一批正常晶圓被做壞；有三重防呆閘門 → 假值被擋在盾牌前，下一批正常。
    - ch18「Hold：先擋下來」：兩條製程路線。Hold：有問題的機台被停用、排隊的批被擋住，已經過的批停在柵欄前（吊牌與鎖頭對應右側的原因與負責人、授權解除）。預約 Hold：批先繼續走，經過量測站後在插旗的指定步驟自動停下。
    - ch18「OCAP 防堵、MRB／PAT、8D 與 PCN 條例總覽」：根（含註記）、四條分支與結論照搬，第三列八步法展開成 D1–D8 兩列 Z 字箭頭，D7 旁加警示框「嚴禁把「人為疏失、重新教育訓練」當成最終對策」與「建立硬體或軟體自動防呆互鎖」。
    - ch18「定量物理定律與 3D 製程視窗」：根、三條分支與結論照搬，第二、三列用圈字母 A、B 對應下方兩格。A 動態 PAT：窄鐘形直方圖、中位數、兩側動態鐵籠與更外側的產品規格上限，孤立的一格落在兩者之間被剔除。B 空間鄰近篩選：叢集缺陷邊緣、仍然通過測試的兩顆晶粒被框起來。
  - 新增 2 張（原本沒有圖）：
    - ch17「每一次都會有一點不同」：機台零件磨損、化學品老化、環境溫度變化三個來源匯成一支箭頭，指向走勢圖裡往上偏的點；兩列受影響的晶圓都從開始偏移的地方算起，越早發現（綠旗）片數越少，偏移變嚴重才發現（紅旗）就一整排。
    - ch18「OCAP：事先寫好的應變步驟」：半夜當班的人與機台；事先寫好的 OCAP 卡（要檢查什麼、要做什麼、要通知誰，附正文例子「先停機台、量控片」），卡底寫它不是事後的檢討報告，而是異常發生「當下」的行動指引；右邊不同班別的人拿同一張卡。
  - 有數字的 3 張用「依正文數值繪製」並寫明出處：SPC／Cpk／APC 條例總覽、ch17 現場異常、ch18 條例總覽（D1–D8、5W2H 是步驟與方法名稱）。只在 TeX 數學式裡的值不畫（3σ、4σ、6σ、Q50、± 6）。
  - 正文一字不改，章節雜湊不變。
- 修改：
  - `pictorials.js`：新增 `driftWhy`、`limitsRoad`、`splitLot`、`cpkLadder`、`r2rPoison`、`ocapCard`、`holdLines`、`eightD`、`patScreens`，以及 J1 用的小圖與 `treeRows`（多列強調的樹狀圖）；`r2rFdc` 只加兩行。
  - `data/section-diagrams.js`：改寫 8 筆、新增 2 筆規格（206 → 208 張）。被取代方框圖與既有圖的文字由 main 的規格快照讀出，逐字沿用。
  - 版本 2.31.0 → 2.32.0：`package.json`、頁尾（`index.html`、`app.js` 中英文）、版本門禁。
- 驗證（本機 Windows、node 24、Edge）：
  - 自動檢查：
    - `npm run verify` 結束碼 0，通過項目與 2.31.0 相同（106 項）；
    - `scripts/build-site.mjs` 通過；
    - `scripts/test-section-diagrams.mjs` 通過（208 張，其中實物示意 138 張）；
    - `scripts/test-chapter-figures.mjs` 通過。
  - 10 張段落圖 × 中英：文字重疊與超框 0 項，並逐張看過截圖。
  - 和 main `e2dd324` 比對：
    - 段落圖 396 份與章節圖 58 張逐字相同；
    - 不同的只有本批改動的 8 段中英 16 份段落圖；
    - 另有新增的 2 段中英 4 份。
  - 頁面檢查：ch17、ch18 × 中英 × 1440／390，共 8 頁，與 main `e2dd324` 快照比較：
    - 沒有頁面錯誤、主控台錯誤、水平溢位；
    - 圖數：兩章每頁各多 1 張（新增的段首圖）；
    - 頁高增加 6.2%–13.1%。
- 能力對帳（被取代、併入或新增的圖）：

  | 能力 | 舊版基準 | 新版結果 | 判定 |
  | --- | --- | --- | --- |
  | ch17 規格界限與管制界限 | 兩欄：OOC：超出管制界限（依製程平常表現算出的範圍／通常比規格界限窄、製程不像平常，可能有異常、產品不一定不合格，但須處理、像車道線：一壓線就修正）；OOS：超出規格界限（產品要求的範圍、產品已不符合要求、要開 MRB 判定、像路的邊緣：開出去就出事） | 兩個欄標題、「製程不像平常，可能有異常」「產品不一定不合格，但須處理」「要開 MRB 判定」沿用；「根據製程平常的表現計算出來的範圍」「通常比規格界限窄」「產品要求的範圍」「產品本身已經不合格」「車道線」「一壓線就該修正方向」「路的邊緣」「開出去就會出事」改用正文原句；加道路與示意管制圖。英文接在分號後面的兩句舊圖文字首字改小寫 | 經驗證的等價替換並擴充 |
  | ch17 實驗設計與分批實驗 | 四格 A–D：同一批晶圓、分成幾組、每組使用不同條件（其他步驟完全相同）、比較各組結果（經歷幾乎一樣，比較最公平） | 「比較各組結果」沿用；其餘改用正文原句「同一批晶圓」「分成幾組」「每組使用不同的條件」「其他步驟完全相同」「同一批晶圓的經歷幾乎一樣」「比較起來最公平」；順序改用箭頭；加 DOE 小框 | 經驗證的等價替換並擴充 |
  | ch17 自動控制：R2R 與 FDC | 26 個標籤 | 原樣保留；兩張卡各加一句正文 | 原樣保留並擴充 |
  | ch17 SPC 判異規則、Cpk 與 APC 四大支柱 | 三欄 10 項（含 3 個欄標題）；圖說「SPC 判異、製程能力與 APC 四大支柱三大條例對照」；標章「示意」 | 10 項與欄標題逐字沿用；加 Cpk 三階與不良率；圖說「SPC 判異、Cpk 階梯與 APC 四大支柱三大條例對照」，英文 process capability 改 the Cpk capability ladder；標章改「依正文數值繪製」 | 原樣保留並擴充（「製程能力」改「Cpk 階梯」為等價說法，圖內標題仍是「製程能力 Cp／Cpk」） |
  | ch17 現場異常徵兆 | 根、三條分支與結論；圖說「常見控制失效與各自的永久對策」 | 根、分支與結論原樣；加量測假值展開；圖說「常見控制失效與各自的永久對策；量測假值如何污染 R2R」，英文保留原句再加「; R2R poisoning」；標章改「依正文數值繪製」 | 原樣保留並擴充 |
  | ch18 Hold：先擋下來 | 兩欄：擋下可能受影響的晶圓、暫停生產、問題機台也停用；晶圓先繼續生產、到指定步驟自動擋下、例如等下一站量測結果 | 「暫停生產」沿用；其餘改用正文原句「把可能受影響的晶圓擋下來」「有問題的機台也會被停用」「讓晶圓先繼續生產」「等走到指定的步驟時再自動擋下」「例如」＋「等下一站的量測結果出來再判斷」；加兩條路線與正文的原因與負責人、授權解除、不讓更多晶圓進去 | 經驗證的等價替換並擴充 |
  | ch18 OCAP、MRB／PAT、8D 與 PCN | 根（含註記）、四條分支與結論；圖說「異常與變更管理四大條例各自的核心準則」 | 根、註記、分支與結論原樣；加 D1–D8 與 D7 警示框；圖說後面加「，加上 8D 八步」；標章改「依正文數值繪製」 | 原樣保留並擴充 |
  | ch18 定量物理定律 | 根、三條分支與結論；圖說「三大統計定律在異常防堵與零缺陷篩選中的作用」 | 根、分支與結論原樣；加動態 PAT 與空間鄰近兩格；圖說後面加「，展開兩種篩選」；英文 How … drive 改 for（等價） | 原樣保留並擴充 |
  | ch17 每一次都會有一點不同、ch18 OCAP | 沒有段首圖 | 新增段首圖；說明框不動 | 新增 |
  | 其他所有段落圖與章節圖 | main `e2dd324` 的輸出 | 逐字相同 | 原樣保留 |
- 畫完後的獨立審查：
  - 審查者：一位同模型、隔離上下文的審查者（同供應商，不是作者自審）。
  - 提供的材料：圖、正文、動筆前修正指示、舊圖、程式與規格，不附作者結論。
  - 結果：高 0、中 6、低 10，沒有找到物理或技術錯誤，舊圖資訊都保留。逐條對照程式碼後同意 11 項、部分同意 2 項、不同意 3 項，處置如下。
  - 修正（中）：
    - 分批實驗：三格條件卡原本用同一個圖示，只靠顏色區分；改畫三條滑桿、各組的旋鈕位置不同。
    - OCAP：「要通知誰」的圖示原本是鈴鐺，容易讀成發出警報；改畫電話聽筒。
    - 規格界限與管制界限：紅點的說明改用正文「產品本身已經不合格」（部分同意：舊圖的「產品已不符合要求」本身也等價，改用正文是為了與修正指示一致）。
    - ch18 條例總覽：中文 D8 多了英文沒有的「結案」。審查者建議改成「D8 水平展開（Yokoten）」，但這不是正文裡連續的一段；主控改成「D8」與「水平展開（Yokoten）」兩個片段，英文仍是「D8 Yokoten」（部分同意）。
  - 修正（低）：
    - 每一次都會有一點不同：兩列晶圓的最後一片原本一列貼齊旗線、一列差一截；改成兩列都貼齊各自的旗線，起點虛線加深。
    - 規格界限與管制界限：左側標籤與上下對應的虛線太貼，標籤左移；英文分號後面的舊圖文字首字改小寫。
    - ch17 現場異常：假值方塊原本畫紅叉、與盾牌留空，像這條路也失敗；改成貼齊盾牌左緣、方塊內畫警示三角形。
    - OCAP：中文當班者句原本把「熟悉」拆在兩行；改在兩個片段之間斷行。
    - Hold：吊牌與鎖頭原本只在右側清單；柵欄下方也加上小吊牌與鎖頭。
    - ch18 條例總覽：中文 D8 與根的註記原本拆開「展開」「晶圓」；改在全形括號與「不擅改」前斷行。
    - ch18 定量：第二顆半傷晶粒原本與第一顆對角相鄰、兩個紅框疊成一個斜框，引線也沒碰到紅框；改成叢集右緣的另一顆，兩顆用直落的括號接到同一個標籤，「叢集缺陷」移到格子上方，引線都不穿過叢集；英文「Is within…」改用正文片段「within static datasheet specs」。
  - 不採用（理由）：
    - 分批實驗的 DOE 小框維持全寬：縮成約 300 寬，英文兩句會變成四、五行。小框用淺灰底，份量比主圖輕。
    - ch17 現場異常盾牌第一列：審查者要求「GOF」「< 0.98」各自成獨立的文字元素。這兩個已經是獨立的規格標籤，逐字比對各自通過；同一行裡用空白接起來，是既有做法（例如 R2R 卡的 exIf／exThen）。
    - ch18 定量的 A／B 圈字母：修正指示寫「虛線拉到下半實物」。這張圖要同時強調第二、三列，從第二列拉下的虛線會被第三列擋住，看起來像從第三列出來；改用圈字母一一對應。
  - 主控另外自查補正（審查者沒提）：
    - ch17 現場異常的英文圖說原本少了舊圖說的 classic；改成保留舊圖說原句再加「; R2R poisoning」。
    - Hold 的「例如等下一站量測結果」原本少了「例如」；補成「例如」與「等下一站的量測結果出來再判斷」兩個片段，英文是 for example。
  - 修正後重新量測 10 張段落圖 × 中英：文字重疊與超框 0 項；本機頁面檢查 8 頁沒有問題。
- 已知限制與待決：
  - ch18 條例總覽的 D6 只放編號：中文 D5「永久矯正對策驗證」、D6「全面導入」，英文 D5 Permanent Corrective Action、D6 Validation，兩種語言講的不是同一件事；D5 中文只取「永久矯正對策」（待決第 1 項）。
  - ch17 現場異常的三重防呆閘門只寫「離群值」、不寫處置，三列不編號：第三道中文「強制暫停自動回饋並轉人工覆核」、英文 reject，三道的順序中英也不同（待決第 2 項）。
  - ch17 Cpk 的 ppm 是製程置中時的雙側不良率；正文沒寫「置中」，圖也不補（待決第 3 項）。
- 前後對照：
  - 被取代或併入的 8 張段落圖左舊右新：`C:\Users\Sam\AI-Workspace\docs\semiconductor-knowledge-hub\visual-upgrade-plan-2026-11-02\batchJ1-2.32.0-before-after-1.png`（ch17）與同資料夾的 `batchJ1-2.32.0-before-after-2.png`（ch18）；
  - 新增的 2 張中英並排：同資料夾的 `batchJ1-2.32.0-new.png`。
- 提交／發布狀態：已推送、已部署。
  - 2026-11-06 Sam 看過對照圖後回覆「合併並部署」。
  - 提交 `d3e4e8e`，main 由 `e2dd324` 快轉。
  - 快轉後在 main 上重跑 `npm run verify` 與 `scripts/build-site.mjs`，都通過。
  - GitHub Pages run `42185828340` 的 `verify` 與 `deploy` 都成功。
- 發布後線上驗證（2026-11-06）：
  - 本次改到的 4 個網站檔案與提交內容逐位元組相同，加不加快取參數都一樣：`index.html`、`app.js`、`data/section-diagrams.js`、`pictorials.js`。
  - 頁尾為 2.32.0；`revision-history.md`、`package.json`、`scripts/` 回應 404。
  - 瀏覽器檢查直接跑線上網站：ch17、ch18 × 中英 × 1440／390，共 8 頁，與 main `e2dd324` 快照比較。
    - 沒有頁面錯誤、主控台錯誤、水平溢位；1440 寬的 4 頁列印前收合區全部展開。
    - 圖數、頁高與其他數量都和本機最終掃描相同，一次掃描就一致。

## 2.31.0 · 2026-11-06 · 第 3 階段 I2：ch14–ch16 實物示意圖

- 需求：2.30.0 發布紀錄推送後，Sam 回覆「開始 I2」。
  - I2 是 I 批的第二版，範圍 ch14–ch16。
  - 動筆前審查在 I1 之前已完成（同模型、隔離上下文的審查者 B 審 ch14–ch16）。主控在 I2 動筆前逐條對照正文與程式碼查證，17 段中同意 16 段，ch14「定量物理定律」同意退件但理由不同（見下）。
  - 待決事項與正文疑點：`C:\Users\Sam\AI-Workspace\docs\semiconductor-knowledge-hub\visual-upgrade-plan-2026-11-02\batchI-open-items-2026-11-06.md`。
- 範圍（14 張）：
  - 改畫正文內的圖 1 張（圖說來自正文註解，沒有改）：
    - ch14「真正該看的尺寸」的閘極間距與金屬間距：俯視直立閘極與上方交疊的水平金屬線，標閘極間距（CPP）與最小金屬間距（MMP），金屬間距約為閘極間距的五到七成；右邊放大一對金屬線，標線寬、間隔與 Pitch，並寫「Pitch 的一半稱為半間距」。舊圖的「金屬間距」改用正文的「最小金屬間距（MMP）」。
  - 併入既有實物示意圖 3 張（原有內容不動）：
    - ch14「名稱的由來」：上下兩排之間加節點名稱的數列，放在由左往右遞減的對數軸上；12 個主節點實心、數字在上，4 個半世代空心、數字在下。
    - ch14「真實微縮標尺與 DTCO／STCO 條例總覽」：DTCO 卡加「單世代可額外榨出 15–25% 等效面積微縮」，STCO 卡的說明「以立體整合突破曝光視場極限」後補上「（858 mm²）」。
    - ch15「常見的量測」：常見時機下方加一條窄帶：晶圓、放大的四顆晶粒、十字切割道與上面的量測圖形。
  - 取代 7 張方框圖，舊圖資訊保留：
    - ch15「定量物理定律與 3D 製程視窗」：根、三條分支與結論照搬，第二列瑞利散射與聲阻抗反射以琥珀色展開成超音波掃描剖面：接合良好處聲波大多穿透，遇到空氣氣泡幾乎全部反射（反射率 99.99%）。
    - ch16「良率就是錢」：A 兩片成本相同的晶圓，好晶片越多、每顆晶片的成本長條越短（長度與好晶片數成反比）；B 良率學習曲線，實線一階一階往上爬，虛線較早到達同一個平台。
    - ch16「良率怎麼算」：A 晶圓良率（產線上一片中途報廢）、B 晶粒良率（晶圓圖）、C 最終測試良率（封裝後的晶片），下方算式帶「98% × 90% × 99%」→「大約只剩 87%」橫跨三格。
    - ch16「共通性分析」：晶圓 × 站點矩陣，形狀與顏色雙重代表用了哪一台；只有一欄裡良率差的晶圓全部相同、良率正常的都不同，粗框標出。
    - ch16「故障分析：找到「兇手」」：A 統計分析另用淺藍底，B–E 上方括號為故障分析；聚焦離子束垂直往下銑出階梯坑；E 列短路、斷路、空洞、污染四個小圖示。
    - ch16「定量物理定律與 3D 製程視窗」：根、三條分支與結論照搬，第二列缺陷粒徑與關鍵面積展開：同一顆微粒，線寬與間距縮小一半後同時壓到兩條線而短路；下方是拉寬線距與雙重通孔。
    - ch16「現場異常徵兆與跨站根因排查」：根、三條分支與結論照搬，第二列單一腔體異常展開：25 片晶圓輪流進入 A–D 四個腔體，C 腔 6 片；看整批平均只略降，依腔體分組只有 C 明顯偏低，整批的下降約為 C 腔的四分之一。
  - 新增 3 張（原本沒有圖）：
    - ch14「「3 奈米」裡沒有 3 奈米」：新聞的「3 奈米製程」與常見誤解；俯視三根閘極，相鄰閘極的中心距與 3 奈米短段按同一比例畫，第二根閘極的中心落在四、五十奈米的範圍帶內。
    - ch14「微縮不只靠製程」：A 兩個同寬、軌道間距相同的標準元件只差軌道數；B PDK 由晶圓廠交給設計者，內含設計規則與電晶體的電性模型。
    - ch15「量測常見的陷阱」：四格並列（不是步驟，不加字母）：量到錯的位置、機台之間有差異、量測本身造成影響、抽樣漏掉異常（被漏掉的異常晶圓用橘色）。
  - 有數字的 6 張用「依正文數值繪製」並寫明出處：「3 奈米」裡沒有 3 奈米、名稱的由來、真實微縮標尺、ch15 定量、良率怎麼算、ch16 現場異常。不放只在 TeX 裡的值（例如 19.7 MRayl、45 nm）。
  - 不畫：
    - ch14「定量物理定律」：審查者 B 退件的理由之一「只畫一條定律」不成立（只展開一列是既有先例）。主控退件的理由是：單元面積算例與本批「微縮不只靠製程」A 格、cppScale 的軌道高度列重複，而且 3nm 單元高度 138 與工程物件的 135 不一致（待決第 11 項）。
    - ch15「破壞性分析」：提案畫的是說明框「量測機台也要管理」，與既有剖面圖主題不同，一段一圖。
    - ch16「從晶圓圖看出線索」：正文已有晶圓圖圖片，待 Sam 決定（待決第 4 項）。
  - 正文一字不改，章節雜湊不變。
- 修改：
  - `pictorials.js`：新增 `noThreeNm`、`dtcoPdk`、`metrologyPitfalls`、`metrologyLaws`、`yieldMoney`、`yieldStages`、`commonality`、`faSteps`、`yieldLaws`、`chamberMask`；`nodeShrink`、`cppScale`、`fiveMeasurements` 只加新內容。
  - `chapter-figures.js`：改寫 `pitch`（圖高不變）。
  - `data/section-diagrams.js`：改寫 10 筆、新增 3 筆規格（203 → 206 張）。被取代方框圖與既有圖的文字由 main 的規格快照讀出，逐字沿用。
  - 版本 2.30.0 → 2.31.0：`package.json`、頁尾（`index.html`、`app.js` 中英文）、版本門禁。
- 驗證（本機 Windows、node 24、Edge）：
  - 自動檢查：
    - `npm run verify` 結束碼 0，通過項目與 2.30.0 相同；
    - `scripts/build-site.mjs` 通過；
    - `scripts/test-section-diagrams.mjs` 通過（206 張，其中實物示意 129 張）；
    - `scripts/test-chapter-figures.mjs` 通過。
  - 13 張段落圖與 1 張內文圖 × 中英：文字重疊與超框 0 項，並逐張看過截圖。
  - 和 main `697ff7b` 比對：
    - 段落圖 386 份與章節圖 56 張逐字相同；
    - 不同的只有本批改動的 10 段中英 20 份段落圖，與 ch14 內文圖中英 2 張；
    - 另有新增的 3 段中英 6 份。
  - 頁面檢查：ch14、ch15、ch16 × 中英 × 1440／390，共 12 頁，與 main `697ff7b` 快照比較：
    - 沒有頁面錯誤、主控台錯誤、水平溢位；1440 寬的 6 頁列印前收合區全部展開；h2、說明框、站點橫幅、工程物件與收合區數量不變；
    - 圖數：ch14 每頁多 2 張、ch15 多 1 張（新增的段首圖），ch16 不變（都是取代）；
    - 頁高增加 4.2%–12.9%。
- 能力對帳（被取代、改畫、併入或新增的圖）：

  | 能力 | 舊版基準 | 新版結果 | 判定 |
  | --- | --- | --- | --- |
  | ch14 名稱的由來 | A–C 三格與五張說明卡，12 個標籤 | 原樣保留；中間加節點名稱數列的對數軸 | 原樣保留並擴充 |
  | ch14 真正該看的尺寸（內文圖） | 三根閘極標「閘極間距」、兩條金屬標「金屬間距」 | 「閘極間距（CPP）」；「金屬間距」改用正文的「最小金屬間距（MMP）」；加俯視交疊與 Pitch 定義放大圖 | 經驗證的等價替換並擴充 |
  | ch14 真實微縮標尺 | 37 個標籤 | 原樣保留；DTCO 卡加 15–25%，STCO 說明後補 858 mm²；出處說明補這兩個數字 | 原樣保留並擴充 |
  | ch15 常見的量測 | 五格與常見時機，18 個標籤；圖說「五種常見量測：量什麼、怎麼量、什麼時候量」 | 原樣保留；加切割道窄帶；圖說「五種常見量測：量什麼、怎麼量、何時量，與切割道上的量測圖形」 | 原樣保留並擴充（「什麼時候量」改「何時量」為等價說法） |
  | ch15 定量物理定律 | 根、三條分支與結論；圖說「量測與無損檢測三大定律及其工程意義」 | 根、分支與結論原樣；加超音波剖面；圖說「量測與無損檢測三大定律與工程意義，加上超音波照出鍵合空洞」 | 原樣保留並擴充 |
  | ch16 良率就是錢 | 循環三步：找出問題、解決問題、良率逐步爬升；註記「爬得越快越有競爭力」；中心「良率學習曲線」；圖說「新製程靠一個個找出並解決問題，讓良率逐步爬升」 | 三步與中心原樣；註記改用正文原句「誰能讓良率爬得更快，誰就更有競爭力」；加晶圓成本格；圖說「好晶片越多越便宜；新製程靠一個個找出並解決問題爬升良率」 | 經驗證的等價替換並擴充 |
  | ch16 良率怎麼算 | 四格：晶圓良率（完成前段製程、未中途報廢）、晶粒良率（通過晶圓測試的晶粒比例）、最終測試良率（封裝後通過最終測試的比例）、整體良率（各階段相乘） | 改用正文原句：「晶圓良率（Line Yield）」「順利完成前段製程，沒有在中途報廢」「晶粒良率（Die Yield）」「有多少比例的晶粒通過晶圓測試」「最終測試良率」「封裝後的晶片中，有多少比例通過最終測試」「整體良率是這幾個階段相乘」；加正文算例 98% × 90% × 99% → 大約只剩 87% | 經驗證的等價替換並擴充 |
  | ch16 共通性分析 | 四格：幾批良率特別差、逐站比對好壞晶圓（機台、腔體、時間與材料）、找出壞晶圓獨有共同點、範圍縮小到少數幾站 | 「幾批晶圓的良率特別差」「逐站比對好壞晶圓」（沿用）「機台、腔體、時間與材料」「只有壞晶圓才有的共同點」「範圍縮小到少數幾站」；加矩陣與「每片晶圓的完整履歷」 | 經驗證的等價替換並擴充 |
  | ch16 故障分析 | 五格：統計分析：可能是哪裡；電性定位（故障點常發出微弱光或熱）；逐層剝除（逐層去除並觀察）；精準切割（用聚焦離子束切出剖面）；觀察與分析（確認短路、斷路、空洞或污染） | 五個名稱原樣；註記改用正文原句「可能是哪裡」「故障點常會發出微弱的光或熱」「聚焦離子束（FIB）」「在故障位置精準地切出剖面」，「逐層去除並觀察」沿用；短路、斷路、空洞、污染改成四個小圖示加名稱；加故障分析括號與「找到實際的證據」 | 經驗證的等價替換並擴充 |
  | ch16 定量物理定律 | 根、三條分支與結論；圖說「良率與故障分析三大定律及其工程意義」 | 根、分支與結論原樣；加微粒與線距俯視圖、兩個對策小圖示；圖說「良率與故障分析三大定律與工程意義，加上線距縮小讓微粒變成短路」 | 原樣保留並擴充 |
  | ch16 現場異常徵兆 | 根、三條分支與結論；圖說「良率與故障分析三類異常與表中列出的對策」 | 根、分支與結論原樣；加 25 片晶圓、4 個腔體、整批與分組長條；圖說「三類良率與故障分析異常與對策，加上整批平均掩蓋單一腔體」 | 原樣保留並擴充（「表中列出的對策」改「對策」為等價說法） |
  | ch14「3 奈米」、微縮不只靠製程，ch15 量測常見的陷阱 | 沒有段首圖 | 新增段首圖；表格與說明框不動 | 新增 |
  | 其他所有段落圖與章節圖 | main `697ff7b` 的輸出 | 逐字相同 | 原樣保留 |
- 畫完後的獨立審查：
  - 審查者：一位同模型、隔離上下文的審查者（同供應商，不是作者自審）。
  - 提供的材料：圖、正文、修正指示、舊圖、程式與規格，不附作者結論。
  - 結果：高 0、中 2、低 11，沒有找到物理或技術錯誤，舊圖資訊都保留。逐條對照程式碼後 13 項都同意，其中 3 項改用不同做法，處置如下。
  - 修正（中）：
    - 「3 奈米」：四十到五十奈米的淡色帶原本蓋滿第二根閘極、疊成一塊綠色，像另一個結構；改成只畫在尺寸線到閘極上緣之間，出處說明補一句淡色帶的意思。
    - 常見的量測：「晶粒」「電路」原本分貼兩顆晶粒，像兩種東西；改成都指到左上那顆晶粒，「晶粒」指外框、「電路」指裡面的線路，各拉引線。
  - 修正（低）：
    - 內文圖：中文「（MMP）」改全形括號。
    - 微縮不只靠製程：中文圖說「單元」改成與圖內一致的「標準元件」。
    - 真實微縮標尺：
      - 英文 DTCO 那句少了「單世代」。審查者建議另加 per node 或中文刪掉「單世代」。主控改法：「單世代」與 per node 另成一個標籤，中英都畫出；為了不超過 40 個標籤，STCO 的 858 mm² 接在原本的說明後面，不另寫「單一曝光視場極限」。
      - 出處說明原本把 858 mm² 也歸入「典型範圍」；改成「DTCO 的 15–25% 與 858 mm² 是表格所列數值」。
    - ch15 定量：
      - 「鍵合空洞」原本放在右側探頭上方，像在標探頭；移到氣泡的引線旁，與「次微米空氣氣泡」並列。
      - 面板標題中文「C-SAM 超音波」、英文只有 C-SAM。審查者建議英文改 C-SAM acoustic；主控改成中英平行的正文原句「3D 混合鍵合超音波（C-SAM）無損空洞檢測」「non-destructive 3D hybrid bonding C-SAM acoustic inspection」。
    - 良率就是錢：
      - 放大鏡與扳手原本一階一個輪流出現，像光是找出問題就升一階；改成每一階平段放放大鏡、上升處放扳手；
      - 最前一階的虛線上升很陡，圖示會壓到，只畫第二到第四階；原本壓在虛線上的第五階扳手一併移除。
    - 故障分析：英文 C 格說明缺動詞。審查者建議用正文整句，但超過標籤長度上限；主控改用舊圖註記「逐層去除並觀察」「Remove and inspect layer by layer」，中英都有動詞。
    - ch16 定量：雙重通孔的兩個通孔原本沒接到金屬線；改成上下各一條線，通孔夾在中間。
    - ch16 現場異常：「看整批平均」的長條原本與 A 腔同色；改用白底斜線，不屬於任何腔體。
  - 主控另外自查補正（審查者沒提）：
    - 有 5 句新圖說少了舊圖說的部分內容（「常見」「及其工程意義」兩處、「新製程靠一個個」「表中列出的對策」）；
    - 都補回或改為等價說法，見能力對帳。
  - 修正後重新量測 13 張段落圖與 1 張內文圖 × 中英：文字重疊與超框 0 項。
- 已知限制與待決：
  - ch15 定量的超音波剖面在探頭與晶圓之間畫了淺藍色液體，不標字（正文沒寫耦合液）；不畫液體的話，依本圖自己的道理，聲波在晶圓表面就會被反射。
  - 真實微縮標尺的密度 ~90 MTr/mm² 沒有併入：表格與工程物件的 7nm 密度不一致（待決第 11 項）。
  - ch14「定量物理定律」不畫（待決第 11 項）；ch16「從晶圓圖看出線索」不畫（待決第 4 項）。
  - ch16 定量不寫「全部」（待決第 15 項）；ch16 現場異常不標只有中文有的 15%、60%（待決第 16 項）。
  - 新增待決第 17 項：ch14「微縮不只靠製程」說明框「只看數字容易被誤導」容易被讀成「別看密度與間距的數字」。
- 前後對照：
  - 被取代或併入的 10 張段落圖左舊右新：`C:\Users\Sam\AI-Workspace\docs\semiconductor-knowledge-hub\visual-upgrade-plan-2026-11-02\batchI2-2.31.0-before-after-1.png`（ch14–ch15）與同資料夾的 `batchI2-2.31.0-before-after-2.png`（ch16）；
  - 新增的 3 張中英並排：同資料夾的 `batchI2-2.31.0-new.png`；
  - 閘極間距與金屬間距內文圖左舊右新：同資料夾的 `batchI2-2.31.0-inline-figure.png`。
- 提交／發布狀態：已推送、已部署。
  - 2026-11-06 Sam 看過對照圖後回覆「合併並部署」。
  - 提交 `0c27571`，main 由 `697ff7b` 快轉。
  - 快轉後在 main 上重跑 `npm run verify` 與 `scripts/build-site.mjs`，都通過。
  - GitHub Pages run `42160847196` 的 `verify` 與 `deploy` 都成功。
- 發布後線上驗證（2026-11-06）：
  - 本次改到的 5 個網站檔案與提交內容逐位元組相同，加不加快取參數都一樣：`index.html`、`app.js`、`chapter-figures.js`、`data/section-diagrams.js`、`pictorials.js`。
  - 頁尾為 2.31.0；`revision-history.md`、`package.json`、`scripts/` 回應 404。
  - 瀏覽器檢查直接跑線上網站：ch14、ch15、ch16 × 中英 × 1440／390，共 12 頁，與 main `697ff7b` 快照比較。
    - 沒有頁面錯誤、主控台錯誤、水平溢位；1440 寬的 6 頁列印前收合區全部展開。
    - 圖數、頁高與其他數量都和本機最終掃描相同，一次掃描就一致。

## 2.30.0 · 2026-11-06 · 第 3 階段 I1：ch12–ch13 實物示意圖

- 需求：2.29.0 發布紀錄推送後，Sam 回覆「開始 I 批」。
  - I 批是 ch12–ch16，分兩版：I1 為 ch12–ch13，I2 為 ch14–ch16。
  - 動筆前技術審查由兩位同模型、隔離上下文的審查者分審 ch12–ch13 與 ch14–ch16，主控逐條對照正文與程式碼查證。
  - 待決事項與正文疑點：`C:\Users\Sam\AI-Workspace\docs\semiconductor-knowledge-hub\visual-upgrade-plan-2026-11-02\batchI-open-items-2026-11-06.md`。
- 範圍（6 張）：
  - 改畫正文內的圖 1 張（圖說來自正文註解，沒有改）：
    - ch12「FinFET：讓通道站起來」的平面、FinFET、GAA 剖面：
      - FinFET 的鰭由基板穿過淺溝槽隔離長出，閘極兩腳落在隔離層上；
      - GAA 的閘極填滿三片奈米片之間與最下片下方，整塊落在隔離層上（舊圖的閘極直接壓在基板上）；
      - 閘極包覆通道的面用橘線標出；
      - 標題與圖例沿用舊圖，另標「鰭」。
  - 取代 3 張方框圖，舊圖資訊保留：
    - ch12「換材料：應變矽與 HKMG」：
      - 左格是 PMOS 源汲極挖凹長入矽鍺、擠壓通道的剖面，與通道晶格被擠壓的放大框；「讓電子和電洞跑得更快」放在通則位置，不貼在 PMOS 例子旁；
      - 右格是多晶矽閘極在薄絕緣層上、幾顆電子穿過，對照金屬閘極在較厚的高介電常數絕緣層上；
    - ch13「3D 記憶體與新興 NVM 條例總覽」：根、五個分支與結論照搬，四類非揮發性記憶體各畫兩個儲存狀態：
      - SONOS 氮化矽有沒有電子；
      - 磁性穿隧接面平行與反平行；
      - 導電細絲接通與斷開；
      - 非晶態與結晶態；
      - 鐵電極化朝上與朝下；
    - ch13「定量物理定律與 3D 製程視窗」：根、三條分支與結論照搬；下半是 TLC 與 QLC 在同寬的約 5 V 視窗內切出 8 與 16 個窄鐘形，以及 HBM3E、HBM4 的介面位元數與頻寬。
  - 新增 2 張（原本沒有圖）：
    - ch12「結構演進一覽」：說明框「先做一個假的，再換成真的」的三組之前與之後：假閘極換成金屬閘極、挖掉矽鍺讓矽片懸空、多重曝光的輔助圖形移除後只留下等距的間隔物；犧牲材料一律用斜線。動筆前審查建議畫時間軸，主控改選這張，理由是時間軸與本段表格、前一段的電晶體剖面圖重複；表格不收合；
    - ch13「記憶體和邏輯晶片有什麼不同」：記憶體晶片俯視，四塊相同的方格陣列與周邊電路帶，右側放大一格格相同的記憶單元。
  - 有數字的 1 張用「依正文數值繪製」並寫明出處：定量物理定律的 8、16、約 5 V、1024-bit、2048-bit、1.6–2.0+ TB/s。不放只在 TeX 裡的 9.6 與 1.2。
  - 正文一字不改，章節雜湊不變。
- 修改：
  - `pictorials.js`：新增 `strainHkmg`、`sacrificial`、`memoryChip`、`nvmCells`、`memoryLaws`，與本批共用的 `bell`、`hatchFill`。
  - `chapter-figures.js`：改寫 `devices`，並設定圖高 214。
  - `data/section-diagrams.js`：改寫 3 筆、新增 2 筆規格（201 → 203 張）。被取代方框圖的文字由 main 的規格快照讀出，逐字沿用。
  - 版本 2.29.0 → 2.30.0：`package.json`、頁尾（`index.html`、`app.js` 中英文）、版本門禁。
- 驗證（本機 Windows、node 24、Edge）：
  - 自動檢查：
    - `npm run verify` 結束碼 0，通過項目與 2.29.0 相同；
    - `scripts/build-site.mjs` 通過；
    - `scripts/test-section-diagrams.mjs` 通過（203 張，其中實物示意 119 張）；
    - `scripts/test-chapter-figures.mjs` 通過。
  - 5 張段落圖與 1 張內文圖 × 中英：文字重疊與超框 0 項，並逐張看過截圖。
  - 和 main `cf66440` 比對：
    - 段落圖 396 份與章節圖 56 張逐字相同；
    - 不同的只有本批取代的 3 段中英 6 份段落圖，與 ch12 內文圖中英 2 張；
    - 另有新增的 2 段中英 4 份。
  - 頁面檢查：ch12、ch13 × 中英 × 1440／390，共 8 頁，與 main `cf66440` 快照比較：
    - 沒有頁面錯誤、主控台錯誤、水平溢位；h2、說明框、站點橫幅、工程物件與收合區數量不變；
    - 每頁圖數多 1（兩段新增的段首圖）；
    - 頁高增加 2.1%–7.6%。
- 能力對帳（被取代、改畫或新增的圖）：

  | 能力 | 舊版基準 | 新版結果 | 判定 |
  | --- | --- | --- | --- |
  | ch12 換材料 | 兩欄七句：輕微拉開或擠壓矽晶格、電子和電洞跑得更快、例：PMOS 源汲極長入矽鍺；改用高介電常數絕緣層、較厚絕緣層同樣控制力、減少漏電、閘極從多晶矽改回金屬 | 改用正文原句：「把矽的晶格輕微拉開或擠壓」「讓電子和電洞跑得更快」「例如：PMOS」「源極和汲極長入矽鍺」「改用高介電常數的絕緣層」「比較厚的絕緣層，同樣的控制力」「減少漏電」「閘極也從多晶矽改回金屬」；加上 PMOS 剖面、晶格放大框與兩個閘極堆疊 | 經驗證的等價替換並擴充 |
  | ch12 FinFET 內文圖 | 三格標題（平面 · 上方、FinFET · 三面、GAA · 四面）與圖例（閘極、通道）；閘極直接壓在基板上 | 標題與圖例原樣；加上隔離層、「鰭」、閘極包覆通道的面與其圖例；閘極改落在隔離層上 | 原樣保留並擴充，修正既有畫法錯誤 |
  | ch13 NVM 條例總覽 | 根、五個分支與結論 | 原樣照搬，結論放在分支卡內；加上四類非揮發性記憶體的兩個儲存狀態 | 原樣保留並擴充 |
  | ch13 定量物理定律 | 根、三條分支與結論；圖說「記憶體三大定量定律與各自的工程意義」 | 根、分支與結論原樣；加上多態視窗與 HBM 介面兩張數據卡；圖說改成「記憶體三大定量定律與工程意義，加上多態視窗與 HBM 介面」 | 經驗證的等價替換並擴充 |
  | ch12 結構演進一覽、ch13 記憶體和邏輯 | 沒有段首圖（ch13 本段已有財報資料圖） | 新增段首圖；表格與財報資料圖不動 | 新增 |
  | 其他所有段落圖與章節圖 | main `cf66440` 的輸出 | 逐字相同 | 原樣保留 |
- 畫完後的獨立審查：
  - 審查者：一位同模型、隔離上下文的審查者（同供應商，不是作者自審）。
  - 提供的材料：圖、正文、修正指示與舊圖，不附作者結論。
  - 結果：高 0、中 3、低 10。逐條對照程式碼後同意 12 項、不採用 1 項，處置如下。
  - 修正（中）：
    - FinFET 內文圖 GAA 格：基板凸起的矽墩頂面原與隔離層頂面齊平，閘極底邊貼在矽上；改成矽墩低於隔離層頂面，閘極底下全是隔離層。
    - 犧牲層圖第三格：「輔助圖形」加引線指到斜線本體；「之後」標「間隔物」並拉引線，讀者才看得懂移除後留下的是間隔物。
    - 定量物理定律的 HBM 卡：頻寬改用正文原句「單顆堆疊頻寬突破 1.6–2.0+ TB/s」，緊接在 HBM4 那一列下方，不會被讀成 HBM3E 的頻寬。
  - 修正（低）：
    - 換材料：
      - 金屬閘極旁唯一的電子改畫在高介電常數層內的實心點，不像空心的電洞；
      - 高介電常數層換成較深的青色，與薄絕緣層區分；
      - 「閘極也從多晶矽改回金屬」移到最後，與正文順序一致；
    - 犧牲層圖：
      - 斜線改成鋪滿整個方框。本批另寫 `hatchFill`，共用的 `hatched` 不動，其他圖不受影響；
      - 中文第三格標題改在「之後」前斷行；
    - 記憶體晶片：放大的小框改成框住 6×6 格，與放大圖一致；拿掉外緣像焊墊的小塊；
    - NVM 條例總覽：每張小圖依自己的實際範圍垂直置中，列高至少 88，「SONOS」不再貼到框。
  - 不採用（低）：MRAM 磁化箭頭改成上下方向。教科書常用水平箭頭；改成上下會和下一列鐵電的極化箭頭混淆。
  - 修正後重新量測 5 張段落圖與 1 張內文圖 × 中英：文字重疊與超框 0 項。
  - 審查者另指出兩件不在修圖範圍的事，列入待決：
    - FinFET 內文圖說（正文註解）中文約 32 字、英文 86 字元，超過後來的圖說上限，用詞「立體」也與剖面不符；
    - ch13「記憶體和邏輯」一段會同時有財報資料圖與段首圖。比照 ch15「量測與檢測不一樣」的前例，資料圖不算段首圖。
- 已知限制與待決：
  - ch13「記憶體和邏輯」同時有財報資料圖與新段首圖（比照 ch15 前例）。
  - ch12 FinFET 內文圖說寫「立體對照」，圖是剖面（舊圖就是剖面），改圖說要改正文註解，列在 I 批待決文件第 1 項。
  - ch13 定量的舊結論「QLC 需 CBA 與 LDPC」照搬；正文「QLC 必須結合 CBA」的疑點列在第 7 項。
  - ch13 3D NAND 的 CuA／CBA、ch12 條例總覽段、ch16 晶圓圖段，仍等 Sam 決定。
- 前後對照：
  - 被取代的 3 張段落圖左舊右新：`C:\Users\Sam\AI-Workspace\docs\semiconductor-knowledge-hub\visual-upgrade-plan-2026-11-02\batchI1-2.30.0-before-after.png`；
  - 新增的 2 張中英並排：同資料夾的 `batchI1-2.30.0-new.png`；
  - FinFET 內文圖左舊右新：同資料夾的 `batchI1-2.30.0-inline-figure.png`。
- 提交／發布狀態：已推送、已部署。
  - 2026-11-06 Sam 看過對照圖後回覆「合併並部署」。
  - 提交 `214d1b9`，main 由 `cf66440` 快轉。
  - 快轉後在 main 上重跑 `npm run verify` 與 `scripts/build-site.mjs`，都通過。
  - GitHub Pages run `42145045054` 的 `verify` 與 `deploy` 都成功。
- 發布後線上驗證（2026-11-06）：
  - 本次改到的 5 個網站檔案與提交內容逐位元組相同，加不加快取參數都一樣：`index.html`、`app.js`、`chapter-figures.js`、`data/section-diagrams.js`、`pictorials.js`。
  - 頁尾為 2.30.0；`revision-history.md`、`package.json`、`scripts/` 回應 404。
  - 瀏覽器檢查直接跑線上網站：ch12、ch13 × 中英 × 1440／390，共 8 頁，與 main `cf66440` 快照比較。
    - 沒有頁面錯誤、主控台錯誤、水平溢位；1440 寬的 4 頁列印前收合區全部展開。
    - 圖數、頁高與其他數量都和本機最終掃描相同，一次掃描就一致。

## 2.29.0 · 2026-11-06 · 第 3 階段 H2：ch10–ch11 實物示意圖

- 需求：2.28.0 發布紀錄推送後，Sam 回覆「開始 H2」。
  - H2 是 H 批的 ch10–ch11，照動筆前技術審查（2.28.0 紀錄）留下的修正指示畫。
  - ch11 FEOL 的假閘極替換要改正文註解的圖說，等 Sam 決定，本版不畫；ch10 後段條例總覽的節距對數尺與 ch11 光罩層數的數據卡已在審查時退件。
- 範圍（9 張）：
  - 改畫正文內的圖 1 張（圖說來自正文註解，沒有改）：
    - ch10「把數十億個電晶體連起來」的多層金屬導線剖面：底部一排電晶體，由下往上三帶，下層兩列最窄最密、中層兩列較寬（中段斷開表示省略的層）、上層兩列最寬最厚，每兩列之間都有導通孔；右側大括號寫帶名、描述詞、比喻（巷弄、市區道路、高速公路）與功能句。
  - 取代 7 張方框圖，舊圖資訊保留：
    - ch10「接觸窗與導通孔」：平面電晶體、兩根鎢接觸窗、第一層金屬、銅導通孔與上層金屬的剖面，五層與兩句註記照搬；加上導通孔沒有接好、形成斷路的小圖；
    - ch10「低介電常數材料」：同樣尺寸與間距的兩格導線，一般絕緣層的相對側壁電荷較多、電容較大，換成帶微小孔洞的低介電常數材料後較少；右下是蝕刻、CMP、封裝三個容易受損的小圖；
    - ch10「定量物理定律與 3D 製程視窗」：根與兩條分支照搬，結論卡加上多孔材料與氣隙、晶片並排改成上下堆疊的小圖；下半是奈米導線電阻率的數據卡；
    - ch11「第二段：MOL」：A–D 四格剖面，鋪絕緣層、挖出對準源極、汲極和閘極的三個孔、填鎢、CMP 磨平成插座，四步與註記照搬；
    - ch11「第三段：BEOL」：越往上越粗的多層銅導線、焊墊與只在焊墊開口的保護層，A–D 四步與註記照搬；加上之後的測試探針與封裝打線兩張小圖；
    - ch11「光罩層數」：上半是一輪沉積、微影、蝕刻、清洗、量測的俯視示意，回到沉積再做下一層，微影是瓶頸機台，放大框裡剛投片與快完成的晶圓搶同一批機台、大量堆積；下半照搬兩欄比較方框，兩個光罩層數不同的產品畫成格數不同的長條，各取一格放大比較；
    - ch11「CMOS 跨層整合與背面供電條例總覽」：線性 °C 縱軸上的四根溫度區間條，虛線階梯連接各段上限，段名照搬。
  - 併入已有的實物示意圖 1 張：
    - ch10「越來越細的挑戰」右欄下方加「銅磨完之後不能放太久」：銅 CMP 完成到鋪上覆蓋層之間的 Q-Time 限制，超過時間後銅表面氧化腐蝕、由工程師判斷處理方式。圖說改成「導線變細的兩大問題，與銅 CMP 後的 Q-Time」（規格圖說，不是正文）。
  - 有數字的 2 張用「依正文數值繪製」並寫明出處：
    - 定量物理定律：30–45% 與 5–10 倍；
    - 跨層熱預算：600–1050°C、400–550°C、≤ 400°C、≤ 350–400°C。
  - 不放電遷移活化能（正文兩處不一致）、Blech 臨界長度與只在 TeX 裡的符號；不放產品或平台名稱。
  - 正文一字不改，章節雜湊不變。
- 修改：
  - `pictorials.js`：新增 `contactsVias`、`lowK`、`rcLevers`、`molSteps`、`beolSteps`、`maskCount`、`tierThermal` 與共用的 `wireStack`；`thinWires` 右欄下方加 Q-Time 一段。
  - `chapter-figures.js`：改寫 `metalStack`，並設定圖高。
  - `data/section-diagrams.js`：改寫 8 筆規格。被取代方框圖的文字由 main 的規格快照讀出，逐字沿用。
  - 版本 2.28.0 → 2.29.0：`package.json`、頁尾（`index.html`、`app.js` 中英文）、版本門禁。
- 驗證（本機 Windows、node 24、Edge）：
  - 自動檢查：
    - `npm run verify` 結束碼 0，通過項目與 2.28.0 相同；
    - `scripts/build-site.mjs` 通過；
    - `scripts/test-section-diagrams.mjs` 通過（201 張，其中實物示意 114 張）；
    - `scripts/test-chapter-figures.mjs` 通過。
  - 8 張段落圖與 1 張內文圖 × 中英：文字重疊與超框 0 項，並逐張看過截圖。
  - 和 main `db287fe` 比對：段落圖 386 份與章節圖 56 張逐字相同。不同的只有本批改寫的 8 段中英 16 份段落圖，與 ch10 內文圖中英 2 張。
  - 頁面檢查：ch10、ch11 × 中英 × 1440／390，共 8 頁，與 main `db287fe` 快照比較：
    - 沒有頁面錯誤、主控台錯誤、水平溢位；h2、說明框、站點橫幅、工程物件與收合區數量不變；
    - 圖數不變（本批都是取代、改畫或併入）；
    - 頁高增加 2.4%–8.7%。
- 能力對帳（被取代、改畫或併入的圖）：

  | 能力 | 舊版基準 | 新版結果 | 判定 |
  | --- | --- | --- | --- |
  | ch10 多層金屬導線（內文圖） | 下層與上層各一列導線，標「下層細密」「上層粗寬 · 導通孔相連」 | 「下層細密」「上層粗寬」改用正文原句（下層：又細又密；上層：最粗最寬），另標「導通孔」；加上中層、電晶體、比喻與功能句 | 經驗證的等價替換並擴充 |
  | ch10 接觸窗與導通孔 | 五層與兩句註記 | 原樣照搬；加上剖面與斷路小圖 | 原樣保留並擴充 |
  | ch10 低介電常數材料 | 五步與兩句註記 | 改用正文原句：「兩條靠得很近的導線就像一個小電容」「拖慢訊號、增加耗電」「為了減少這個影響」「低介電常數材料（Low-k）」「常常帶有微小的孔洞」「結構比較脆弱」；「蝕刻、CMP、封裝易受損」改成三個製程小圖與「容易受損」；順序由左格、箭頭、右格表示 | 經驗證的等價替換並擴充 |
  | ch10 越來越細的挑戰 | 既有實物示意圖與圖說「導線變細帶來的兩大問題」 | 原圖不變；右欄下方加 Q-Time 一段；圖說改成「導線變細的兩大問題，與銅 CMP 後的 Q-Time」 | 原樣保留並擴充 |
  | ch10 定量物理定律 | 根與註記、兩條分支與結論；圖說「降低互連延遲的兩條路：降介電常數與縮短導線」 | 根、分支與結論原樣；加上 30–45%、兩張結論小圖與電阻率數據卡；圖說改成「降低互連延遲的兩條路，與細導線的電阻率暴增」，兩條路的名稱仍在分支卡上 | 經驗證的等價替換並擴充 |
  | ch11 MOL | 四步與三句註記 | 原樣照搬，以 A–D 標順序；加上四格剖面、源極、閘極、汲極與圖例 | 原樣保留並擴充 |
  | ch11 BEOL | 四步與三句註記 | 原樣照搬，以 A–D 標順序；加上剖面與兩張「之後」的小圖 | 原樣保留並擴充 |
  | ch11 光罩層數 | 兩欄標題與五句；圖說「比較生產效率：只看總天數與看每層光罩天數」 | 兩欄原樣；加上俯視示意、瓶頸機台放大與兩條長條；圖說改成「晶圓重複進入微影區，與用每層光罩天數比較生產效率」，「只看總天數」仍是欄標題 | 經驗證的等價替換並擴充 |
  | ch11 跨層熱預算 | 四段名稱與四句註記 | 段名原樣；「最高溫：磊晶與活化退火」改成「最高溫階段」與「磊晶與活化退火」，「中溫：避免 NiPtSi 聚集」改成「中溫預算」與「避免高溫導致 NiPtSi 聚集惡化」，「嚴格低溫：防止銅擴散」改成「嚴格低溫限制」與「防止銅擴散」，「超低溫製程」不變；加上溫度區間 | 經驗證的等價替換並擴充 |
  | 其他所有段落圖與章節圖 | main `db287fe` 的輸出 | 逐字相同 | 原樣保留 |
- 畫完後的獨立審查：
  - 審查者：一位同模型、隔離上下文的審查者（同供應商，不是作者自審）。
  - 提供的材料：圖、正文、修正指示與舊圖，不附作者結論。
  - 結果：高 1、中 4、低 8，逐條對照程式碼後都同意，處置如下。
  - 修正（高）：多層金屬導線的下層與中層之間沒有導通孔。原本只把導通孔放在下排導線的中心，下排中心剛好落在上排邊緣，整排被略過。改成放在上下兩條導線重疊區的中點，並對齊中層導線的位置；另加檢查，相鄰兩列沒有導通孔就丟出錯誤。
  - 修正（中）：
    - BEOL 剖面最下兩排與上一排之間同樣沒有導通孔，用同一個修法；
    - 細導線的 Q-Time 區間兩端封口，超過時間改從時限終點往下分支；
    - MOL 四格補上 Spacer 下方的淺摻雜，與 FEOL 圖最後一步一致；
    - 光罩層數的兩條長條各取最後一格放大，並拉放大引線；放大的兩格改成上下對齊，避免兩組引線交叉（與建議的左右排法不同）。
  - 修正（低）：
    - 多層金屬導線的斷開記號收在剖面內，圖高改成 252；
    - 接觸窗圖「第一層金屬」的引線改成水平拉出，不貼著分界虛線；
    - 定量物理定律與光罩層數兩張圖說，改成涵蓋整張圖；
    - 光罩層數「重複進入」的箭頭頭部放大；下半兩條長條改用灰與青，不和晶圓盒的藍黃混淆；
    - 跨層熱預算的軸底降到 200°C，只有上限的兩段往下淡出得更長。
  - 修正後重新量測 8 張段落圖與 1 張內文圖 × 中英：文字重疊與超框 0 項。
- 已知限制與待決：
  - 「5–10 倍」照正文畫；正文疑點（可能偏高）列在 H 批待決文件第 8 項，若校勘改了數值，圖要跟著改。
  - ch11 FEOL 的假閘極替換、三張舊圖的平台名稱，仍等 Sam 決定。
- 前後對照：
  - 被取代或併入的 8 張段落圖，左舊右新：`C:\Users\Sam\AI-Workspace\docs\semiconductor-knowledge-hub\visual-upgrade-plan-2026-11-02\batchH2-2.29.0-before-after.png`；
  - 多層金屬導線內文圖左舊右新：同資料夾的 `batchH2-2.29.0-inline-figure.png`。
- 提交／發布狀態：已推送、已部署。
  - 2026-11-06 Sam 看過對照圖後回覆「合併並部署」。
  - 提交 `eb87878`，main 由 `db287fe` 快轉。
  - 快轉後在 main 上重跑 `npm run verify` 與 `scripts/build-site.mjs`，都通過。
  - GitHub Pages run `42065931643` 的 `verify` 與 `deploy` 都成功。
- 發布後線上驗證（2026-11-06）：
  - 本次改到的 5 個網站檔案與提交內容逐位元組相同，加不加快取參數都一樣：`index.html`、`app.js`、`chapter-figures.js`、`data/section-diagrams.js`、`pictorials.js`。
  - 頁尾為 2.29.0；`revision-history.md`、`package.json`、`scripts/` 回應 404。
  - 瀏覽器檢查直接跑線上網站：ch10、ch11 × 中英 × 1440／390，共 8 頁，與 main `db287fe` 快照比較。
    - 沒有頁面錯誤、主控台錯誤、水平溢位；1440 寬的 4 頁列印前收合區全部展開。
    - 圖數、頁高與其他數量都和本機最終掃描相同，一次掃描就一致。

## 2.28.0 · 2026-11-05 · 第 3 階段 H1：ch08–ch09 實物示意圖

- 需求：2.27.0 發布紀錄推送後，Sam 回覆「開始 H 批」。
  - H 批是第 3 階段的 ch08–ch11，共 27 段、31 筆提案。依 F、G 批的做法，先做動筆前技術審查，再分成 H1（ch08–ch09，本版）與 H2（ch10–ch11，下一版），各自審查與驗收。
- 動筆前技術審查：兩位隔離審查者（同供應商）分審 ch08–ch09 與 ch10–ch11，主控逐項對照正文查證。
  - 退件 7 筆：ch08 假圖形的乾進乾出、ch08 定量的門檻數字卡、ch09 怎麼洗的藥液矩陣、ch09 交叉污染的背面微粒、ch09 定量的兆聲波對數尺、ch10 後段條例總覽的對數尺、ch11 光罩層數的數據卡。
  - 原本寫「保留方框、再加一張圖」的段落，一律改成新舊合成一張，舊方框的文字全部沿用。
  - 需要 Sam 決定的事項與正文疑點：`C:\Users\Sam\AI-Workspace\docs\semiconductor-knowledge-hub\visual-upgrade-plan-2026-11-02\batchH-open-items-2026-11-05.md`。
    - ch11 FEOL 的假閘極替換要改正文註解的圖說；beolTiers 等三張舊圖有平台名稱。兩項都只影響 H2，本版不處理。
- 範圍（14 張）：
  - 新增 4 張：
    - ch08「CMP 用在哪裡」：四種 CMP 各一欄，上下兩個小剖面，紅色斜線是被磨掉的多餘部分；
    - ch08「常見異常」：五種 CMP 異常的小剖面卡，名稱與結果照表格；
    - ch09「看不見的敵人」：一排只標「步驟」的方塊，之間插入清洗；下方是表面的微粒與金屬原子；
    - ch09「常見異常」：五種清洗異常的小圖卡。
  - 取代 8 張方框圖，舊圖資訊保留：
    - ch08「磨到哪裡該停」：終點偵測的剖面與摩擦力、反光曲線，停止層讓研磨變慢，研磨速度漂移後回饋到下一批；
    - ch08「CMP 平坦化與 3D 混合鍵合條例總覽」：上排照搬四段條例，下排展開銅雙鑲嵌三步研磨的四個剖面；
    - ch08「定量物理定律與 3D 製程視窗」：銅墊太凸、受控內凹、凹陷太深 × 室溫下、退火時，上下兩片晶圓的銅墊對齊；
    - ch08「現場異常徵兆與跨站根因排查」：三大異常照搬，展開弧形刮痕的晶圓圖與刮痕末端顆粒；
    - ch09「Q-Time：清洗的效果會過期」：時間條（規定時間內、快到期、超過時間）與表面慢慢變髒的三個小剖面；
    - ch09「濕／乾式清洗與超臨界 CO₂ 乾燥條例總覽」：四類條例照搬，展開乾式氣相清潔的四個剖面；
    - ch09「定量物理定律與 3D 製程視窗」：水的彎月面把結構拉倒，超臨界二氧化碳沒有液面；
    - ch09「現場異常徵兆與跨站根因排查」：雙根鰭片、咖啡環狀殘留物、導線側的鼠咬狀孔洞，名稱與對策照搬方框。
  - 改畫正文內的圖 2 張（圖說來自正文註解，沒有改）：
    - ch08「CMP 怎麼運作」的 CMP 機台側視圖；
    - ch09「怎麼洗」的批次式清洗槽與單片式清洗機。
  - 有數字的 1 張（乾式氣相清潔的 > 100°C）用「依正文數值繪製」並寫明出處；混合鍵合的門檻數字待 Sam 統一，本版不放。
  - 正文一字不改，章節雜湊不變。
- 修改：
  - `pictorials.js`：新增 `cmpUses`、`cmpStop`、`cmpDefects`、`cmpClauses`、`bondRecess`、`cmpFailures`、`cleanEverywhere`、`qtimeBar`、`cleanDefects`、`cleanClauses`、`dryCollapse`、`cleanFailures`。
  - `chapter-figures.js`：改寫 `cmpTool`、`clean`，並設定圖高。
  - `data/section-diagrams.js`：新增 4 筆、改寫 8 筆規格。被取代方框圖的文字由 main 的規格快照讀出，逐字沿用。
  - 版本 2.27.0 → 2.28.0：`package.json`、頁尾（`index.html`、`app.js` 中英文）、版本門禁。
- 驗證（本機 Windows、node 24、Edge）：
  - 自動檢查：
    - `npm run verify` 結束碼 0，通過項目與 2.27.0 相同；
    - `scripts/build-site.mjs` 通過；
    - `scripts/test-section-diagrams.mjs` 通過（201 張，其中實物示意 107 張）；
    - `scripts/test-chapter-figures.mjs` 通過。
  - 12 張段落圖與 2 張內文圖 × 中英：文字重疊與超框 0 項，並逐張看過截圖。
  - 和 main `5d359ab` 比對：段落圖 378 份與章節圖 54 張逐字相同。不同的只有本批改寫的 8 段中英 16 份段落圖、ch08 與 ch09 內文圖中英 4 張，另新增 4 段。
  - 頁面檢查：ch08、ch09 × 中英 × 1440／390，共 8 頁，與 main `5d359ab` 快照比較：
    - 沒有頁面錯誤、主控台錯誤、水平溢位；h2、說明框、站點橫幅、工程物件與收合區數量不變；
    - 圖數：ch08 +2，ch09 +2；
    - 頁高增加 6.0%–12.4%。
- 能力對帳（被取代或改畫的圖）：

  | 能力 | 舊版基準 | 新版結果 | 判定 |
  | --- | --- | --- | --- |
  | ch08 CMP 機台（內文圖） | 研磨墊與平台、研磨頭、研磨液、修整器四個方框 | 四項都在，英文改用正文完整詞；加上晶圓正面朝下、不同區域的壓力與鑽石顆粒 | 原樣保留並擴充 |
  | ch08 磨到哪裡該停 | 三欄標題與 8 句 | 原樣照搬；加上剖面、摩擦力與反光曲線、停止層與回饋 | 原樣保留並擴充 |
  | ch08 CMP 條例總覽 | 四段條例與註記 | 原樣照搬；加上銅雙鑲嵌三步研磨的四個剖面 | 原樣保留並擴充 |
  | ch08 定量物理定律 | 根、三種情形與三個結果 | 原樣照搬；加上室溫下與退火時的兩片晶圓剖面 | 原樣保留並擴充 |
  | ch08 現場異常徵兆 | 根、三個異常與三個對策 | 原樣照搬；加上弧形刮痕晶圓圖與刮痕末端顆粒 | 原樣保留並擴充 |
  | ch09 清洗機台（內文圖） | 批次式四個槽與單片式旋轉噴灑 | 都在，英文改用正文完整詞；加上晶舟、整批晶圓、洗車流水線、一次一片與避免互相污染 | 原樣保留並擴充 |
  | ch09 Q-Time | 根、根的說明與三種狀態、三種處理 | 根、說明與三種狀態原樣；「擋下，重洗或另作處理」改成正文原句「自動擋下 → 由工程師決定 → 重洗／另作處理」；加上時間條與表面小剖面 | 經驗證的等價替換並擴充 |
  | ch09 清洗條例總覽 | 根、根的說明與四類條例 | 原樣照搬；加上乾式氣相清潔的四個剖面 | 原樣保留並擴充 |
  | ch09 定量物理定律 | 根、根的說明、水與超臨界兩支及結果 | 原樣照搬；加上兩組結構剖面 | 原樣保留並擴充 |
  | ch09 現場異常徵兆 | 根、三個異常與三個對策 | 原樣照搬；加上三種外觀 | 原樣保留並擴充 |
  | 其他所有段落圖與章節圖 | main `5d359ab` 的輸出 | 逐字相同 | 原樣保留 |

- 畫完後的獨立審查：
  - 審查者：一位同模型、隔離上下文的審查者（同供應商，不是作者自審）。
  - 提供的材料：圖、正文、修正指示與舊圖，不附作者結論。
  - 結果：高 2、中 5、低 13。逐條對照程式碼後的處置如下。
  - 修正（高）：「CMP 用在哪裡」的銅欄與條例總覽的銅三步剖面，溝外阻障層的線畫過溝槽開口，像把溝內的銅加了蓋子、和上方的銅隔開；改成阻障層只在開口以外，溝內的銅與上方的銅相連。
  - 修正（中）：
    - 「CMP 用在哪裡」四欄上圖標出被磨掉的部分（多餘的氧化矽、絕緣層、多餘的鎢、多餘的銅）；
    - 「磨到哪裡該停」的微調研磨時間改成「前幾批 → 量測 → 下一批」，回饋不再指回研磨速度；
    - 弧形刮痕的圓弧半徑縮小，看得出是圓弧；
    - Q-Time 時間條起點標「清洗完」；超過時間改成「自動擋下 → 由工程師決定 → 重洗／另作處理」。
  - 修正（低）：
    - CMP 機台的平台轉動方向與墊面研磨液流向一致，中文研磨液標籤不再壓到修整器；
    - 被磨掉部分的斜線改成同一斜率，介電層圓丘的斜線不漏到外面；
    - 終點偵測的剖面用虛線接到曲線轉折；
    - 條例總覽的介電質改用大馬士革圖的配色，中文第三步在「微拋」前斷行；
    - 混合鍵合三欄都標出「室溫下」「退火時」；
    - 電晶體失效的圖示放大、叉號縮小；
    - 清洗機台的「整批晶圓」加引線，英文槽名改單數；
    - 鹽層上的顆粒不超出右緣；
    - 毛細力箭頭改成水平向內，放在液面接觸線附近。
  - 部分同意（低）：弧形刮痕那一列的放大虛線會穿過第三列卡片。改成不畫虛線，展開框的標題用同一個琥珀色與同一個異常名稱對到第二列。
  - 修正後重新量測 14 張 × 中英：文字重疊與超框 0 項。
- 已知限制與待決：
  - ch08 混合鍵合門檻在兩個表格寫法不一致，每面膨脹量與視窗上限也對不上，圖先不放數字，等 Sam 決定。
  - 其他 H 批正文疑點與 H2 的兩項待決，列在上面的待決文件，圖照正文畫並避開。
- 前後對照：
  - 被取代的 8 張：`C:\Users\Sam\AI-Workspace\docs\semiconductor-knowledge-hub\visual-upgrade-plan-2026-11-02\batchH1-2.28.0-before-after.png`；
  - 新增的 4 張：同資料夾的 `batchH1-2.28.0-new.png`；
  - 兩張內文圖左舊右新：同資料夾的 `batchH1-2.28.0-inline-figure.png`。
- 提交／發布狀態：已推送、已部署。
  - 2026-11-05 Sam 看過對照圖後回覆「合併並部署」。
  - 提交 `641f1f5`，main 由 `5d359ab` 快轉。
  - 快轉後在 main 上重跑 `npm run verify` 與 `scripts/build-site.mjs`，都通過。
  - GitHub Pages run `42055312549` 的 `verify` 與 `deploy` 都成功。
- 發布後線上驗證（2026-11-05）：
  - 本次改到的 5 個網站檔案與提交內容逐位元組相同，加不加快取參數都一樣：`index.html`、`app.js`、`chapter-figures.js`、`data/section-diagrams.js`、`pictorials.js`。
  - 頁尾為 2.28.0；`revision-history.md`、`package.json`、`scripts/` 回應 404。
  - 瀏覽器檢查直接跑線上網站：ch08、ch09 × 中英 × 1440／390，共 8 頁，與 main `5d359ab` 快照比較。
    - 沒有頁面錯誤、主控台錯誤、水平溢位；1440 寬的 4 頁列印前收合區全部展開。
    - 圖數、頁高與其他數量都和本機最終掃描相同，一次掃描就一致。

## 2.27.0 · 2026-11-05 · 第 3 階段 G2：ch06–ch07 實物示意圖

- 需求：2.26.0 發布紀錄推送後，Sam 回覆「開始 G2」。
  - G2 是 G 批的 ch06–ch07，照動筆前技術審查給的施工清單畫（審查與退件見 2.26.0）。
- 範圍（12 張）：
  - 新增 2 張：
    - ch06「常見異常」：五種蝕刻異常的小剖面卡，名稱與結果照表格，可能原因留給表格；
    - ch07「為什麼要佈植」：兩格同樣的遮罩開口，左邊早期的高溫擴散（表面最濃、往下往兩側漸淡、擴到遮罩底下），右邊離子佈植（只在開口內、深度一定）。
  - 取代 8 張方框圖，舊圖資訊保留：
    - ch06「怎麼知道什麼時候該停」：同一個開口的三個時間點剖面，加上腔壁小窗與偵測器，以及偵測器讀到的光強度曲線（平段、斜坡、新平段，終點偵測在斜坡結束處，之後是過度蝕刻）；挖太多另畫一個下一層凹陷的小剖面；
    - ch06「越挖越深：高深寬比蝕刻」：同一塊材料上三個深孔，帶小角度的離子停在上段側壁、等時間刻線越往下越密；孔變彎或扭曲；中段被挖得較寬；
    - ch06「電漿蝕刻、Cryo-HAR 與 Bosch TSV 條例總覽」：上半照搬四類條例，下半是波希法的三步循環與多次循環後側壁的微扇形波紋；
    - ch06「定量物理定律與 3D 製程視窗」：上半照搬三條定律，下半是原子層蝕刻的三格原子剖面（只改質、只轟擊都不蝕刻，兩步交替才剝掉一排）；
    - ch06「現場異常徵兆與跨站根因排查」：三種異常的剖面（底部充電掏空、超深孔鼓出與扭曲、密集小孔蝕刻不穿），名稱與對策照搬方框；
    - ch07「退火：修復與活化」：上半是撞亂與修復後的晶格，下半依正文「從長到短」畫三種退火；
    - ch07「定量物理定律與 3D 製程視窗」：上半照搬四種退火，下半是背面供電晶圓的縱剖面與溫度分布；
    - ch07「現場異常徵兆與跨站根因排查」：通道效應長尾與瞬態增強擴散的濃度分布小圖、光阻碳化結殼與晶圓條紋，名稱與對策照搬方框。
  - 擴充既有實物圖 1 張：ch07「熱預算：加熱是有額度的」底部加製程順序的冷暖色帶（需要高溫的步驟在前，有了金屬導線之後溫度大幅降低）。
  - 改畫正文內的圖 1 張（圖說來自正文註解，沒有改）：ch07「佈植機怎麼運作」的佈植機，由五個方框改成離子源、質量分析磁鐵（三條軌跡只有一條穿過狹縫）、加速電極、掃描扇形與晶圓，晶圓旁放大光阻擋住離子。
  - 有數字的 3 張（波希法、原子層蝕刻、背面退火）用「依正文數值繪製」並寫明出處；其餘不放數字。
  - 正文一字不改，章節雜湊不變。
- 修改：
  - `pictorials.js`：新增 `endpointTrace`、`harHoles`、`etchDefects`、`boschClauses`、`etchLaws`、`etchFailures`、`diffuseVsImplant`、`annealRepair`、`annealLaws`、`implantFailures`；`thermalBudget` 底部加色帶。
  - `chapter-figures.js`：改寫 `implanter`。
  - `data/section-diagrams.js`：新增 2 筆、改寫 9 筆規格。被取代方框圖的文字由 main 的規格快照讀出，逐字沿用。
  - 版本 2.26.0 → 2.27.0：`package.json`、頁尾（`index.html`、`app.js` 中英文）、版本門禁。
- 驗證（本機 Windows、node 24、Edge）：
  - 自動檢查：
    - `npm run verify` 結束碼 0，通過項目與 2.26.0 相同；
    - `scripts/build-site.mjs` 通過；
    - `scripts/test-section-diagrams.mjs` 通過（197 張，其中實物示意 95 張）；
    - `scripts/test-chapter-figures.mjs` 通過。
  - 11 張段落圖與 1 張內文圖 × 中英：文字重疊與超框 0 項，並逐張看過截圖。
  - 和 main `ef78e54` 比對：段落圖 372 份與章節圖 56 張逐字相同。不同的只有本批改寫的 9 段中英 18 份段落圖、ch07 佈植機內文圖中英 2 張，另新增 2 段。
  - 頁面檢查：ch06、ch07 × 中英 × 1440／390，共 8 頁，與 main `ef78e54` 快照比較：
    - 沒有頁面錯誤、主控台錯誤、水平溢位；h2、說明框、站點橫幅、工程物件與收合區數量不變；
    - 圖數：ch06 +1，ch07 +1；
    - 頁高增加 6.2%–13.8%。
- 能力對帳（被取代、擴充或改畫的圖）：

  | 能力 | 舊版基準 | 新版結果 | 判定 |
  | --- | --- | --- | --- |
  | ch06 怎麼知道什麼時候該停 | 五步流程與三個註記，共 8 句 | 8 句都在；加上三格剖面、偵測器與光強度曲線 | 原樣保留並擴充 |
  | ch06 越挖越深 | 根、根的說明與三個分支 | 5 句都在，各自對到一個孔；加上寬深記號 | 原樣保留並擴充 |
  | ch06 條例總覽 | 根、四類條例與應用、五個圖示 | 原樣照搬（圖示沿用）；加上波希法三步循環與微扇形波紋 | 原樣保留並擴充 |
  | ch06 定量物理定律 | 根與三個分支、三個結論 | 原樣照搬；加上原子層蝕刻的三格原子剖面 | 原樣保留並擴充 |
  | ch06 現場異常徵兆 | 根與三個分支、三個結論 | 原樣照搬，加上三種剖面 | 原樣保留並擴充 |
  | ch07 佈植機（內文圖） | 五個方框：離子源、質量分析、加速、掃描、晶圓 | 五段都在，英文由縮寫改成正文完整詞（Magnet 改為 Mass analysis，並標 magnetic field）；加上磁鐵分離、狹縫、電極、扇形掃描與光阻放大圈 | 經驗證的等價替換並擴充 |
  | ch07 退火 | 四步與兩個註記，共 6 句 | 6 句都在；加上兩個晶格與三種退火 | 原樣保留並擴充 |
  | ch07 熱預算 | 三格源汲極擴散與 8 句 | 原樣保留；底部加製程順序色帶與 5 句正文 | 原樣保留並擴充 |
  | ch07 定量物理定律 | 四種退火名稱 | 4 個名稱原樣（含英文「(LSA)」）；加上圖示與背面供電剖面 | 原樣保留並擴充 |
  | ch07 現場異常徵兆 | 根與三個分支、三個結論 | 原樣照搬，加上濃度分布小圖、光阻結殼與晶圓條紋 | 原樣保留並擴充 |
  | 其他所有段落圖與章節圖 | main `ef78e54` 的輸出 | 逐字相同 | 原樣保留 |

- 畫完後的獨立審查：
  - 審查者：一位同模型、隔離上下文的審查者（同供應商，不是作者自審）。
  - 提供的材料：圖、正文、修正指示與舊圖，不附作者結論。
  - 結果：高 0、中 2、低 15。逐條對照程式碼後的處置如下。
  - 修正（中）：瞬態增強擴散的濃度圖，退火後曲線下的面積原本是佈植後的 1.5 倍，看起來像雜質變多；改成兩條曲線下的面積大致相同，叢集所在的峰留在原處，只有尾段被推深。
  - 不同意（中）：修正指示要拿掉 ch07 定量圖英文第四步的「(LSA)」。這是舊流程圖原有的文字，拿掉會減少可見資訊，先保留，和 LSA 奈秒／毫秒的正文疑點一起等 Sam 決定。
  - 修正（低）：
    - 深孔、溝槽與碗形的孔口原本留著底板的細邊線，看起來像被封住，改成白色填色蓋過邊線、碗形不描封口；
    - 波希法 C 步驟的離子也會清掉遮罩頂面的保護膜，改成只留側壁的膜；
    - 終點偵測的「挖太多」小剖面補上光阻，說明移到紅箭頭旁；
    - 等時間刻線旁加時鐘小圖示；深度尺寸線離彎曲的孔壁遠一點；
    - 原子層蝕刻英文版拿掉緊貼在「etch alone」前的叉號，避免讀成雙重否定；
    - 佈植摻雜區最淡的一層延伸到表面；
    - 佈植機磁場區的出口收到軌跡轉完的位置；
    - 撞亂的晶格縮小位移，原子不再疊在一起；
    - 通道效應圖的高斯虛線畫在實線上面，長尾改成平滑接上；
    - 光阻結殼的引線從標籤底部接起，英文標籤改用正文的名詞片語「resist surface crust」。
  - 部分同意（低）：偵測器只畫在 C 格旁，可能讓人以為過度蝕刻才開始看光。下方曲線已標出 A、B、C 三點都在同一條讀值上，所以偵測器不搬，改在曲線縱軸旁加同一個偵測器小圖示。
  - 修正後重新量測 12 張 × 中英：文字重疊與超框 0 項。
- 已知限制與待決：
  - 原子層蝕刻的「Ar⁺」在正文是 TeX 寫法，等 Sam 決定是否允許轉寫；圖上先寫「轟擊」，離子用畫出的符號表示。
  - ch07 定量圖上方第四張照搬舊流程圖的英文「Nanosecond laser anneal (LSA)」。動筆前審查建議拿掉「(LSA)」，但會減少舊圖可見的文字，先保留，和 LSA 奈秒／毫秒的正文疑點一起等 Sam 決定。
  - 其他 G 批正文疑點與 ch05「磊晶」兩張圖的收斂，仍列在 `C:\Users\Sam\AI-Workspace\docs\semiconductor-knowledge-hub\visual-upgrade-plan-2026-11-02\batchG-open-items-2026-11-05.md`，圖照正文畫並避開。
- 前後對照：
  - 被取代或擴充的 9 張：`C:\Users\Sam\AI-Workspace\docs\semiconductor-knowledge-hub\visual-upgrade-plan-2026-11-02\batchG2-2.27.0-before-after.png`；
  - 新增的 2 張：同資料夾的 `batchG2-2.27.0-new.png`；
  - 佈植機內文圖左舊右新：同資料夾的 `batchG2-2.27.0-inline-figure.png`。
- 提交／發布狀態：已推送、已部署。
  - 2026-11-05 Sam 看過對照圖後回覆「合併並部署」。
  - 提交 `58dc806`，main 由 `ef78e54` 快轉。
  - 快轉後在 main 上重跑 `npm run verify` 與 `scripts/build-site.mjs`，都通過。
  - GitHub Pages run `42007569335` 的 `verify` 與 `deploy` 都成功。
- 發布後線上驗證（2026-11-05）：
  - 本次改到的 5 個網站檔案與提交內容逐位元組相同，加不加快取參數都一樣：`index.html`、`app.js`、`chapter-figures.js`、`data/section-diagrams.js`、`pictorials.js`。
  - 頁尾為 2.27.0；`revision-history.md`、`package.json`、`scripts/` 回應 404。
  - 瀏覽器檢查直接跑線上網站：ch06、ch07 × 中英 × 1440／390，共 8 頁，與 main `ef78e54` 快照比較。
    - 沒有頁面錯誤、主控台錯誤、水平溢位；列印前收合區全部展開。
    - 圖數、頁高與其他數量都和本機最終掃描相同。
    - 第一次線上掃描時 ch06 中文 1440 寬的頁高量到 14618（本機 14759）；只重跑 ch06 兩次，線上都是 14759，判定是載入時間造成的單次差異。

## 2.26.0 · 2026-11-05 · 第 3 階段 G1：ch04–ch05 實物示意圖

- 需求：2.25.0 發布紀錄推送後，Sam 回覆「開始 G 批」。
  - G 批是第 3 階段的 ch04–ch07，共 24 段、30 筆提案。依 F 批的做法，先做動筆前技術審查，再分成 G1（ch04–ch05，本版）與 G2（ch06–ch07，下一版），各自審查與驗收。
- 動筆前技術審查：兩位隔離審查者（同供應商）分審 ch04–ch05 與 ch06–ch07，主控逐項對照正文查證。
  - 退件 5 筆：ch04 黃光、ch06 Seasoning 與多腔體、ch07 CMOS 摻雜區、ch07 對數時間尺。
  - 原本寫「保留方框、再加一張圖」的段落，一律改成新舊合成一張，舊方框的文字全部沿用。
  - 需要 Sam 決定的事項與正文疑點：`C:\Users\Sam\AI-Workspace\docs\semiconductor-knowledge-hub\visual-upgrade-plan-2026-11-02\batchG-open-items-2026-11-05.md`。
    - 其中 ch05「磊晶」這段已有兩張圖（段首的磊晶圖與「四種沉積方式」內文圖），收斂要改正文的圖註解，本版不處理。
- 範圍（10 張）：
  - 新增 2 張：
    - ch04「微影的三個主角」：光罩上的圖形縮小四倍，投影到晶圓上的一個曝光區，曝完一塊再移到下一塊；光罩圖形與一個曝光區的邊長按四比一畫，一疊光罩放在旁邊，晶圓表面塗著光阻；
    - ch05「常見異常」：五種薄膜異常的小剖面卡，名稱與結果照表格，可能原因留給表格。
  - 取代 6 張方框圖，舊圖資訊保留：
    - ch04「怎麼印得更小」：上帶是光源波長長條，從 0 起、長度與波長成正比；下帶是 193 nm 時代的三個技巧（浸潤式、OPC、多重曝光）；
    - ch04「微影曝光世代與 High-NA 條例總覽」：五個世代放在同一條解析度軸上，左粗右細、對數刻度不印刻度，引線拉到下方五欄；
    - ch04「定量物理定律與 3D 製程視窗」：三欄各放分支名、正文的關鍵數字與原本的對策；
    - ch05「六大薄膜沉積與電鍍超填條例總覽」：上方保留三組六條例，下方加電鍍超填的三個階段；
    - ch05「定量物理定律與 3D 製程視窗」：氧化層剖面依消耗 0.44 的比例畫，以及 ALD 深寬比、電鍍孔底比孔口快的倍數；
    - ch05「現場異常徵兆與跨站根因排查」：三種異常的剖面，名稱與對策照搬方框。
  - 改畫正文內的圖 2 張（圖說來自正文註解，沒有改）：
    - ch04「攝影與微影」：上列攝影、下列微影，只有微影的鏡頭後畫收斂光束；
    - ch04「微影流程」：上帶是正文的七個步驟、重工迴圈與蝕刻出口，下帶保留塗佈、曝光、顯影三格剖面。
  - 有數字的 5 張用「依正文數值繪製」並寫明出處；「微影的三個主角」雖然只有中文數詞，但光罩與曝光區按四比一畫，也用數值標章。
  - 正文一字不改，章節雜湊不變。
- 修改：
  - `pictorials.js`：新增 `scannerFields`、`printSmaller`、`lithoGens`、`lithoLaws`、`filmDefects`、`filmClauses`、`filmLaws`、`filmFailures`，以及三欄定律圖共用的 `lawColumns`。
  - `chapter-figures.js`：改寫 `photoVsLitho`、`lithoFlow`。
  - `data/section-diagrams.js`：新增 2 筆、改寫 6 筆規格。被取代方框圖的文字由 main 的規格快照讀出，逐字沿用。
  - 版本 2.25.0 → 2.26.0：`package.json`、頁尾（`index.html`、`app.js` 中英文）、版本門禁。
- 驗證（本機 Windows、node 24、Edge）：
  - 自動檢查：
    - `npm run verify` 結束碼 0，通過項目與 2.25.0 相同；
    - `scripts/build-site.mjs` 通過；
    - `scripts/test-section-diagrams.mjs` 通過（195 張，其中實物示意 85 張）；
    - `scripts/test-chapter-figures.mjs` 通過，第 4 章既有微影圖要保留的句子仍在。
  - 8 張段落圖與 2 張內文圖 × 中英：文字重疊與超框 0 項，並逐張看過截圖。
  - 和 main `4902924` 比對：段落圖 374 份與章節圖 54 張逐字相同。不同的只有本批改寫的 6 段中英 12 份段落圖、ch04 兩張內文圖中英 4 張，另新增 2 段。
  - 頁面檢查：ch04、ch05 × 中英 × 1440／390，共 8 頁，與 main `4902924` 快照比較：
    - 沒有頁面錯誤、主控台錯誤、水平溢位；h2、說明框、站點橫幅、工程物件與收合區數量不變；
    - 圖數：ch04 +1，ch05 +1；
    - 頁高增加 3.4%–9.2%。
- 能力對帳（被取代或改畫的圖）：

  | 能力 | 舊版基準 | 新版結果 | 判定 |
  | --- | --- | --- | --- |
  | ch04 攝影與微影（內文圖） | 四個方框與「攝影」「微影用同一順序」 | 五項都在，光源、底片、鏡頭、相紙與光罩、光阻分兩列畫出 | 原樣保留並擴充 |
  | ch04 微影流程（內文圖） | 塗佈、曝光、顯影三格剖面與四句說明 | 三格剖面與四句說明都在；上方加七個步驟、重工與蝕刻出口；拿掉 ①②③ 與貼在光阻上的光罩 | 原樣保留並擴充 |
  | ch04 怎麼印得更小 | 三欄 7 句 | 7 句都在，改用正文原句；加上光源波長長條 | 經驗證的等價替換並擴充 |
  | ch04 世代條例總覽 | 五個世代與用途 | 世代名與用途原樣；加上解析度軸、解析度與光源原文 | 原樣保留並擴充 |
  | ch04 定量物理定律 | 根與三個分支、三個結論 | 原樣照搬，加上關鍵數字 | 原樣保留並擴充 |
  | ch05 六大條例總覽 | 三組六條例，各有說明與應用 | 21 項原樣；加上電鍍超填三階段 | 原樣保留並擴充 |
  | ch05 定量物理定律 | 根與三個分支、三個結論 | 原樣照搬，加上剖面、曲線與關鍵數字 | 原樣保留並擴充 |
  | ch05 現場異常徵兆 | 根與三個分支、三個結論 | 原樣照搬，加上三種剖面 | 原樣保留並擴充 |
  | 其他所有段落圖與章節圖 | main `4902924` 的輸出 | 逐字相同 | 原樣保留 |

- 畫完後的獨立審查：
  - 審查者：一位同模型、隔離上下文的審查者（同供應商，不是作者自審）。
  - 提供的材料：圖、正文、修正指示與舊圖，不附作者結論。
  - 結果：高 1、中 9、低 10。逐條對照程式碼後的處置如下。
  - 修正（高）：「微影的三個主角」的收斂光束先畫、晶圓後畫，被不透明的晶圓蓋住，看不出縮小四倍落在一個曝光區。改成畫在晶圓格線之上，並加四條從光罩圖形四角連到那一格四角的收斂線。
  - 修正（中）：
    - 曝光順序的蛇行線每列末端加箭頭，出處說明寫明淡青格是已曝過的；
    - 「193 nm 用了很多年」的虛線改成轉折接到下帶標題；
    - 世代總覽第 4 欄補上光源「13.5 nm EUV」；
    - 「EUV 光子數量少 14 倍」補上正文的前提「相同曝光劑量」；
    - 微影定量圖的圖說原本寫「三大」，正文引言仍寫「四大」（待 Sam 決定），圖說改成不寫數量；
    - 「膜厚偏厚或偏薄」原本畫成同一片膜左厚右薄，容易和「均勻度差」混淆，改成兩塊分開的剖面對同一條目標線；
    - 薄膜現場異常的空洞原本畫了兩層輪廓，改成只有一層：左欄膜填滿、只留鑰匙孔，右欄銅底下整塊描紅；
    - 晶種層說明中文補上主詞，用正文完整句。
  - 部分同意：微影流程的底部句子「光阻開口時，下方薄膜仍在」是既有測試要求保留的句子，不換掉；改把正文的「底下的材料還沒被動過」放在重工說明的第三行，直接說明為什麼能重來。
  - 修正（低）：英文欄間說明改成兩行貼著各自的虛線；縮小投影那句加引線指向收斂光束；括號與圈字母不再黏在一起；OPC 右欄標「印出來」；世代軸兩端標 1000+ nm 與 ~8 nm；中文斷行改在詞的邊界；曲線旁的標籤離開曲線；ALD 頂面補上膜；出處說明寫明虛線是原本的矽表面。
  - 修正後重新量測 10 張 × 中英：文字重疊與超框 0 項。
- 已知限制與待決：
  - ch05「磊晶」這段已有兩張圖，等 Sam 決定是否把「四種沉積方式」併入磊晶圖並刪除正文的圖註解。
  - ch04 定量的「四大」與表格三列、EPE 的中英工程意義不同，以及其他 G 批正文疑點，都列在上面的待決文件，圖照正文畫並避開。
- 前後對照：
  - 被取代的 6 張：`C:\Users\Sam\AI-Workspace\docs\semiconductor-knowledge-hub\visual-upgrade-plan-2026-11-02\batchG1-2.26.0-before-after.png`；
  - 新增的 2 張：同資料夾的 `batchG1-2.26.0-new.png`；
  - 兩張內文圖左舊右新：同資料夾的 `batchG1-2.26.0-inline-figure.png`。
- 提交／發布狀態：已推送、已部署。
  - 2026-11-05 Sam 看過對照圖後回覆「合併並部署」。
  - 提交 `3392489`，main 由 `4902924` 快轉。
  - 快轉後在 main 上重跑 `npm run verify` 與 `scripts/build-site.mjs`，都通過。
  - GitHub Pages run `41980559120` 的 `verify` 與 `deploy` 都成功。
- 發布後線上驗證（2026-11-05）：
  - 本次改到的 5 個網站檔案與提交內容逐位元組相同，加不加快取參數都一樣：`index.html`、`app.js`、`chapter-figures.js`、`data/section-diagrams.js`、`pictorials.js`。
  - 頁尾為 2.26.0；`revision-history.md`、`package.json`、`scripts/` 回應 404。
  - 瀏覽器檢查直接跑線上網站：ch04、ch05 × 中英 × 1440／390，共 8 頁，與 main `4902924` 快照比較。
    - 沒有頁面錯誤、主控台錯誤、水平溢位；列印前收合區全部展開。
    - 圖數、頁高與其他數量都和本機最終掃描完全相同。

## 2.25.0 · 2026-11-05 · 第 3 階段 F2：ch02–ch03 實物示意圖

- 需求：2.24.0 發布紀錄推送後，Sam 回覆「開始 F2」。
  - F2 是 F 批的後半（ch02–ch03），依 2.24.0 記錄的動筆前技術審查修正指示施工。
  - 退件與待決事項不變，見 `C:\Users\Sam\AI-Workspace\docs\semiconductor-knowledge-hub\visual-upgrade-plan-2026-11-02\batchF-open-items-2026-11-04.md`。
- 範圍（10 張圖，另修 1 張方框圖的文字）：
  - 新增 1 張：ch02「半導體：可以控制的導體」。
    - 上排是玻璃到金屬的定性漸層，半導體在中段；滑桿與兩個旋鈕表示導電能力可以被控制。
    - 下排兩張卡說明矽為什麼是最主要的半導體材料。
  - 取代 4 張方框圖，舊圖資訊保留：
    - ch02「從電晶體到晶片」：
      - 上排是電晶體 → 邏輯閘 → 運算電路 → 晶片的縮放鏈；
      - 下排是同一顆晶片的剖面，FEOL 只框矽表面與閘極，BEOL 從第一層金屬往上。
    - ch02「微縮：越做越小」：
      - 同樣大小的兩格裡，電晶體正好兩倍、每顆面積一半；
      - 關閉的電晶體仍有電流從閘極下方漏過去，像關不緊的水龍頭；
      - 同色閘極從只蓋上方的平面，走向包住三面的立體。
    - ch02「半導體能隙、Multi-Vt 與功耗概覽」：五種材料的能隙長條，從 0 eV 起按比例；下方保留原本三欄的重點。
    - ch02「定量物理定律與 3D 製程視窗」：上列照搬原本的分支圖；下列把「次臨界擺幅極限」展開成刻度尺，標出約 59.6 的極限，以及 GAA、FinFET 與平面短通道的位置。
  - 併入 3 張已發布的圖（一段只能一張圖）：
    - ch03「從沙子到高純度多晶矽」：
      - A–D 各加一張小圖：電弧爐、反應器、蒸餾塔、受熱表面上的沉積；
      - A 加冶金級的純度，E 加電子級的純度。
    - ch03「從晶棒到晶圓」：加第三列，內容有：
      - Notch 與 Wafer ID；
      - 機台先找 Notch 再轉到固定方向；
      - 磨圓的邊緣，以及約 775 微米的厚度。
    - ch03「特殊晶圓」：下方加「工廠裡很多晶圓不是產品」。
      - 晶舟裡有產品晶圓、擋片與控片，控片拿去量測；
      - 用過的控片和擋片研磨後成為再生晶圓，再回到晶舟。
  - 取代 1 張方框圖：ch03「定量物理定律與 3D 製程視窗」。
    - 上列照搬原本的分支圖；下列把「Scheil 摻質偏析」展開成三根晶棒。
    - 顏色深淺依正文的 Scheil 式與偏析係數計算，附摻質深淺的圖例。
  - 改畫正文內的圖 1 張：ch03「長晶」（`cz`）。
    - 圖說來自正文註解，沒有改。
    - 新圖把同一個坩堝畫成四格：加熱熔化、晶種接觸液面、一邊旋轉一邊往上拉、拉出整根晶棒。
    - 照正文寫出溫度、晶棒直徑、長度、重量與摻雜。
  - 修方框圖文字 1 張：ch03「現場異常徵兆與跨站根因排查」。
    - 兩個葉節點與修訂後的正文不符：原本寫了正文已沒有的磁場控制長晶、CMP 與暫時載片。
    - 已依正文改寫。
  - 7 張改用「依正文數值繪製」並寫明出處：有數字的 6 張，加上微縮圖（修正指示要求「大約每兩年增加一倍」這句用數值標章）。
  - 正文一字不改，章節雜湊不變。
- 修改：
  - `pictorials.js`：
    - 新增 `semiControl`、`transistorsToChip`、`shrinkWhy`、`bandgapBars`、`swingScale`、`scheilIngots`；
    - 新增共用的 `treeRow`，照搬分支圖並畫出往下展開的虛線；
    - `sandToPoly`、`ingotToWafer`、`specialWafers` 各加一段。
  - `chapter-figures.js`：改寫 `cz`，改用「依正文數值繪製」並寫明出處。
  - `data/section-diagrams.js`：新增 1 筆、改寫 9 筆規格。
    - 被取代方框圖的文字由 main 的規格快照讀出，逐字沿用。
  - 版本 2.24.0 → 2.25.0：`package.json`、頁尾（`index.html`、`app.js` 中英文）、版本門禁。
- 驗證（本機 Windows、node 24、Edge）：
  - 自動檢查：
    - `npm run verify` 結束碼 0，通過項目與 2.24.0 相同；
    - `scripts/build-site.mjs` 通過；
    - `scripts/test-section-diagrams.mjs` 通過（193 張，其中實物示意 77 張）；
    - `scripts/test-chapter-figures.mjs` 通過。
  - 9 張段落圖與 1 張內文圖 × 中英：文字重疊與超框 0 項，並逐張看過截圖。
  - 和 main `41ef40b` 比對：段落圖 366 份與章節圖 56 張逐字相同。不同的只有：
    - 本批改寫的 9 段中英 18 份段落圖；
    - ch03「長晶」中英 2 張內文圖；
    - 另新增 1 段。
  - 頁面檢查：ch02、ch03 × 中英 × 1440／390，共 8 頁，與 main `41ef40b` 快照比較：
    - 沒有頁面錯誤、主控台錯誤、水平溢位；h2、說明框、站點橫幅、工程物件與收合區數量不變；
    - 圖數：ch02 +1，ch03 不變；
    - 頁高增加 4.7%–10.9%。
- 能力對帳（被取代、被併入或改字的圖）：

  | 能力 | 舊版基準 | 新版結果 | 判定 |
  | --- | --- | --- | --- |
  | ch02 從電晶體到晶片 | 五個步驟與兩個註記 | 五個名稱都在；多層金屬導線與 FEOL、BEOL 的註記改用正文原句，並畫出剖面 | 經驗證的等價替換並擴充 |
  | ch02 微縮 | 四個步驟與三個註記 | 越小越快、越省電、成本更低改成三句正文原句；閘極難控制通道、漏電、水龍頭、平面走向立體都在 | 經驗證的等價替換並擴充 |
  | ch02 能隙概覽 | 三欄 12 項與 2 個註記 | 第二、三欄原樣；第一欄前兩項原樣，後兩項改成長條旁的正文原句 | 經驗證的等價替換並擴充 |
  | ch02 定量物理定律 | 根與三個分支、三個結論 | 原樣照搬，下方加刻度尺 | 原樣保留並擴充 |
  | ch03 從沙子到高純度多晶矽 | 已發布的 A–F | 文字原樣，加小圖與純度 | 原樣保留並擴充 |
  | ch03 從晶棒到晶圓 | 已發布的六格 | 原樣不動，加第三列 | 原樣保留並擴充 |
  | ch03 特殊晶圓 | 已發布的三種剖面 | 原樣不動，下方加一條 | 原樣保留並擴充 |
  | ch03 定量物理定律 | 根與三個分支、三個結論 | 原樣照搬，下方加三根晶棒 | 原樣保留並擴充 |
  | ch03 長晶（內文圖） | 坩堝、熔融矽、晶種、旋轉上拉的晶棒 | 四項都在，改成四格步驟 | 原樣保留並擴充 |
  | ch03 現場異常徵兆 | 根與三個分支、三個結論 | 兩個結論依正文改寫，其餘原樣 | 改正與正文不符的文字（施工清單 [21]） |
  | 其他所有段落圖與章節圖 | main `41ef40b` 的輸出 | 逐字相同 | 原樣保留 |

- 畫完後的獨立審查：
  - 審查者：一位同模型、隔離上下文的審查者（同供應商，不是作者自審）。
  - 提供的材料：圖、正文、修正指示與舊圖，不附作者結論。
  - 結果：高 0、中 4、低 14，另 1 項待確認。逐條對照程式碼後的處置如下。
  - 修正（中）：
    - 半導體圖的兩個旋鈕原本接到滑桿兩端，會被讀成「摻雜讓導電變差、加電壓讓導電變好」；改成兩個都接到中間的圓鈕。
    - 微縮圖的「大約每兩年增加一倍」：修正指示要求改用依正文數值繪製或刪除。改成正文完整句「晶片上的電晶體數量大約每兩年增加一倍」，英文補上主語，並改用依正文數值繪製。
    - 刻度尺的極限值補上正文的「≈」。
    - 特殊晶圓的回收迴圈原本只有控片走到研磨，也沒有回到控片與擋片。改成「用過的控片和擋片」從晶舟送去研磨，再生晶圓回到晶舟。
  - 修正（低）：
    - 晶片剖面：
      - 第三、四層金屬原本把不同電晶體的源極、閘極、汲極接成同一個節點；改成每段只接一個節點；
      - BEOL 括號改為包含第一層金屬；
      - 英文註記放寬，不再斷成四行。
    - 微縮圖右格：兩種結構都畫閘極介電層；立體結構的閘極兩腳停在隔離氧化層上；通道改用藍色，與源汲極區分。
    - 中文斷行改在詞的邊界：能隙圖在「AI」前，特殊晶圓在「放滿」「回收」前。
    - 兩張定量圖：從展開的分支往下拉放大虛線到第二列。
    - 蒸餾塔補上進料箭頭，並畫出雜質小點。
    - 長晶圖：
      - 英文「Seed crystal」寫成同一行；
      - 摻雜框補上「Small amounts of」；
      - 第四格的晶棒尾端提高到坩堝口之上。
    - 晶棒到晶圓的說明：英文用正文的 and 接成原句。
    - 偏析圖：加摻質深淺的圖例；中文結論改用正文完整句「越往晶棒尾部熔體越濃、電阻率越低」，避免把顏色讀成電阻率。
    - 現場異常徵兆：英文改用正文用字 evaluate。
  - 待確認項：修正指示寫電子級純度「兩行」，已改成兩行的徽章。
  - 部分同意：晶片剖面有 6 個第一層金屬端點沒有往上接。
    - 剖面圖的導線本來會往紙面內外走，所以只修短路，不補這些端點；
    - 理由寫在程式註解。
  - 修正後重新量測 10 張 × 中英：文字重疊與超框 0 項。
  - 送審前的自檢另修了 4 處，都已在送審前改好：
    - 說明文字的錨點；
    - 英文標籤互相壓到；
    - 刻度尺的數值壓到面板標題；
    - 中文斷在詞中間。
- 已知限制與待決：
  - 刻度尺的 GAA 62–65 mV/dec、偏析圖硼的「晶棒頭尾電阻率均勻」都照正文畫。這兩項正文數值疑點仍在待決文件，等 Sam 決定是否校勘。
    - 偏析圖的漸層照 Scheil 式計算，所以硼仍看得出平緩的變化。
  - F 批另外 2 筆卡住的提案、5 項正文疑點不變。
- 前後對照：
  - 被取代、被併入或改字的 9 張：`C:\Users\Sam\AI-Workspace\docs\semiconductor-knowledge-hub\visual-upgrade-plan-2026-11-02\batchF2-2.25.0-before-after.png`；
  - 新增的 1 張：同資料夾的 `batchF2-2.25.0-new.png`；
  - 內文圖左舊右新：同資料夾的 `batchF2-2.25.0-inline-figure.png`。
- 提交／發布狀態：已推送、已部署。
  - 2026-11-05 Sam 看過對照圖後回覆「合併並部署」。
  - 提交 `7ba728c`，main 由 `41ef40b` 快轉。
  - 快轉後在 main 上重跑 `npm run verify` 與 `scripts/build-site.mjs`，都通過。
  - GitHub Pages run `41966104830` 的 `verify` 與 `deploy` 都成功。
- 發布後線上驗證（2026-11-05）：
  - 本次改到的 5 個網站檔案與提交內容逐位元組相同，加不加快取參數都一樣：`index.html`、`app.js`、`chapter-figures.js`、`data/section-diagrams.js`、`pictorials.js`。
  - 頁尾為 2.25.0；`revision-history.md`、`package.json`、`scripts/` 回應 404。
  - 瀏覽器檢查直接跑線上網站：ch02、ch03 × 中英 × 1440／390，共 8 頁，與 main `41ef40b` 快照比較。
    - 沒有頁面錯誤、主控台錯誤、水平溢位；列印前收合區全部展開。
    - 圖數、頁高與其他數量都和本機最終掃描完全相同。

## 2.24.0 · 2026-11-04 · 第 3 階段 F1：ch00–ch01 實物示意圖

- 需求：2.23.1 推送後，Sam 回覆「進視覺升級計畫」。
  - 第 2 階段（A–E 批）已全部發布，下一步是第 3 階段：計畫 §6 的 P2、P3 共 164 筆。
  - 盤點與批次規劃：`C:\Users\Sam\AI-Workspace\docs\semiconductor-knowledge-hub\visual-upgrade-plan-2026-11-02\phase3-batches-2026-11-04.md`。
    - 164 筆分布在 136 段，切成 F–K 六批。計畫原估 3–4 輪，依第 2 階段每批 13–20 張的實際節奏改為 6 批。
    - §10 第 8 項「長表收合」已大致完成：ch07–ch10 定量表、ch20 六大條例長表在 2.15.0 隨範本段落收合，ch21 在 2.22.0 收合。ch20 兩張短表維持展開，理由記在同一文件。
  - F 批（ch00–ch03）有 19 項要畫，分成 F1（ch00–ch01，本版）與 F2（ch02–ch03，下一版），各自審查與驗收。
- 動筆前技術審查：P2、P3 提案在規劃時沒有技術審查。這次先派兩位隔離審查者（同供應商）審 F 批 25 筆提案。
  - 結果：18 筆依修正畫，5 筆退件，2 筆卡在需要 Sam 決定的事項。
  - 審查也發現審查包的正文抽取把「< 30」當成標籤吃掉了，抽取程式已修正；網站本身沒有這個問題。
  - 退件、卡住與正文疑點：`C:\Users\Sam\AI-Workspace\docs\semiconductor-knowledge-hub\visual-upgrade-plan-2026-11-02\batchF-open-items-2026-11-04.md`。
- 範圍（8 張）：
  - 新增 2 張：
    - ch00「一片晶圓的旅程」：三張數據卡，數量照正文說法；
    - ch00「工廠裡的三個基本單位」：Lot、Route、Recipe，比喻各放在自己那一格。
  - 取代 3 張方框圖，舊圖資訊保留：
    - ch00「前段與後段」：上排是最常見的分法，下排把前段的晶圓放大成剖面，說明廠內的 FEOL／BEOL；
    - ch01「工廠的血液：廠務系統」：一台通用機台，三種資源從地板下供應，廢氣廢液往下處理；
    - ch01「工廠怎麼衡量表現」：生產週期被排隊的 WIP、插隊的急件、不等湊滿就開機的爐管拉長。
  - 併入 2 張已發布的圖（一段只能一張圖）：
    - ch01 無塵室：底部加「進無塵室前」；
    - ch01 機台：底部加「保養後先 Qual 才開放生產」，以及「沒做會怎樣」的虛線。
  - 改畫正文內的圖 1 張：ch00「晶圓、晶粒與晶片」。圖說來自正文註解，沒有改；新圖是兩片同為 300 mm 的晶圓，晶粒大小不同、切割道同寬，右側保留「晶粒 → 封裝後的晶片」。
  - 正文一字不改，章節雜湊不變。
- 修改：
  - `pictorials.js`：
    - 新增 `scaleTiles`、`frontBack`、`threeUnits`、`facilities`、`cycleTime`；
    - `cleanroom`、`toolTypes` 底部各加一條；
    - 新增 `textW`（文字寬度估計）與 `headline`（粗體標題接副標）；`GLYPHS` 加上沒有數字的月曆。
  - `chapter-figures.js`：改寫 `waferDieChip`，改用「依正文數值繪製」並寫明出處。
  - `data/section-diagrams.js`：新增 2 筆、改寫 5 筆規格。
  - 版本 2.23.1 → 2.24.0：`package.json`、頁尾（`index.html`、`app.js` 中英文）、版本門禁。
- 驗證（本機 Windows、node 24、Edge）：
  - `npm run verify` 結束碼 0；`scripts/build-site.mjs` 通過；`scripts/test-section-diagrams.mjs` 通過（192 張，其中實物示意 71 張）。
  - 7 張段落圖與 1 張內文圖 × 中英：文字重疊與超框 0 項，並逐張看過截圖。
  - 和 main `6ebdd8b` 比對：段落圖 370 份與章節圖 56 張逐字相同，不同的只有 ch00「晶圓、晶粒與晶片」中英 2 張內文圖。
  - 頁面檢查：ch00、ch01 × 中英 × 1440／390，共 8 頁，與 main `6ebdd8b` 快照比較：
    - 沒有頁面錯誤、主控台錯誤、水平溢位；h2、說明框、站點橫幅、工程物件與收合區數量不變；
    - 圖數：ch00 +2，ch01 不變；
    - 頁高增加 3.0%–6.1%。
- 能力對帳（被取代或被併入的圖）：

  | 能力 | 舊版基準 | 新版結果 | 判定 |
  | --- | --- | --- | --- |
  | ch00 前段與後段 | 兩欄 8 項 | 8 項都保留，改用正文原句；加上剖面與「聽到時要看上下文判斷」 | 經驗證的等價替換並擴充 |
  | ch00 晶圓、晶粒與晶片（內文圖） | 晶圓 → 晶粒 → 封裝後的晶片 | 保留這條鏈；加上兩種晶粒大小、切割道與顆數範圍 | 原樣保留並擴充 |
  | ch01 無塵室 | 2.18.0 的兩欄與 15 個標籤 | 原樣不動，底部加一條 | 原樣保留並擴充 |
  | ch01 機台 | 2.18.0 的單片式與批次式 | 原樣不動，底部加一條 | 原樣保留並擴充 |
  | ch01 廠務系統 | 根節點與 5 個葉節點 | 6 項都保留，改用正文原句；畫出供應與排出方向 | 經驗證的等價替換並擴充 |
  | ch01 衡量表現 | 根節點與 3 個葉節點 | 4 項都保留；加上高速公路的比喻 | 經驗證的等價替換並擴充 |
  | 其他所有段落圖與章節圖 | main `6ebdd8b` 的輸出 | 逐字相同 | 原樣保留 |

- 畫完後的獨立審查：一位同模型、隔離上下文的審查者（同供應商，不是作者自審），只提供圖、正文、修正指示與舊圖，不附作者結論。
  - 結果：高 1、中 6、低 8。逐條對照程式碼後的處置：
  - 修正（高）：前段與後段的剖面，第一層金屬原本把每顆電晶體的源極、閘極、汲極連成一段，等於短路。改成三段分開，第二、三層才連接不同電晶體，介層孔都落在金屬上。
  - 修正（中）：
    - 內文圖左片原本只有 4 顆晶粒，低於正文的「幾十顆」，改成約幾十顆；右片改成約數百顆，切割道同寬。
    - 顆數範圍原本靠左，像在講左片，改成置中並加跨兩片的括號。
    - 前段卡補回「在晶圓廠裡」，改用正文原句。
    - 電力改成「一次極短暫的電壓不穩」，保留舊圖的「短暫」；凹陷波形畫在這句下面。
    - 數據卡第三張照修正指示改成沒有數字的月曆，不用時鐘。
  - 修正（低）：
    - 切割刀片改成實心圓盤，下緣接到切口；
    - 剖面的介層孔都落在金屬上；
    - Route 的定義在「的所有」前斷行，路線上的晶圓盒改成左卡同款；
    - 「待機」改用灰色，和「Down 機」的紅色分開；
    - 標題與副標改用同一個文字元素，英文不再空一大段；溼度改用雲朵圖示，不和超純水的水滴混淆；
    - 隊伍下方補上「在製品（WIP，Work in Process）」。
  - 判定後的處理：審查者問中文數詞（「數十億到上千億」「兩到三個月」）算不算數字。驗證規則只管阿拉伯數字，照錄正文的中文數詞不算另編數字。數據卡整張都在講數量，改用「依正文數值繪製」並寫出處；前段與後段沿用舊方框圖的「示意」標章。
  - 修正後重新量測 8 張 × 中英：文字重疊與超框 0 項。
- 已知限制與待決：
  - F 批還有 2 筆卡住（ch00「旅程地圖」要不要改正文註解成 8 站；ch00「定量物理定律」的 TeX 數字），另有 5 項正文數值疑點，都列在上面的待決文件，需要 Sam 決定。
  - 內文圖的英文圖說以小寫開頭、中文圖說 31 字，都是正文註解原文，不在這次範圍。
- 前後對照：
  - 被取代或併入的 5 張：`C:\Users\Sam\AI-Workspace\docs\semiconductor-knowledge-hub\visual-upgrade-plan-2026-11-02\batchF1-2.24.0-before-after.png`；
  - 新增的 2 張：同資料夾的 `batchF1-2.24.0-new.png`；
  - 內文圖左舊右新：同資料夾的 `batchF1-2.24.0-inline-figure.png`。
- 提交／發布狀態：已推送、已部署。
  - 2026-11-04 Sam 看過對照圖後回覆「合併並部署」。
  - 提交 `b8e0185`，main 由 `6ebdd8b` 快轉。
  - 快轉後在 main 上重跑 `npm run verify` 與 `scripts/build-site.mjs`，都通過。
  - GitHub Pages run `41859543169` 的 `verify` 與 `deploy` 都成功。
- 發布後線上驗證（2026-11-04）：
  - 本次改到的 5 個網站檔案與提交內容逐位元組相同，加不加快取參數都一樣：`index.html`、`app.js`、`chapter-figures.js`、`data/section-diagrams.js`、`pictorials.js`。
  - 頁尾為 2.24.0；`revision-history.md`、`package.json`、`scripts/` 回應 404。
  - 瀏覽器檢查直接跑線上網站：ch00、ch01 × 中英 × 1440／390，共 8 頁，與 main `6ebdd8b` 快照比較。
    - 沒有頁面錯誤、主控台錯誤、水平溢位；列印前收合區全部展開。
    - 圖數、收合區與其他數量都和本機最終掃描相同。
    - 線上另外多報一項 ch00 中文桌機版頁高 15923（本機 16278）。在 0.3／1.2／4.2 秒重新量測：線上 14131／15923／16278，本機三次都是 16278。線上在前兩個時間點頁面還在載入，4.2 秒時與本機相同，屬量測時機造成的差異。

## 2.23.1 · 2026-11-04 · ch14 例題的 M1P 改為 23 nm

- 需求：2.23.0 的校勘把 3nm 級 M1P 改成 23–30 nm 後，ch14「定量物理定律與 3D 製程視窗」的例題仍寫 M1P = 21 nm，低於新範圍。Sam 回覆「改成 23 nm」。
- 正文校勘（§3.3，中英同步）：

  | 位置 | 原本 | 改成 |
  | --- | --- | --- |
  | ch14 標準邏輯單元面積公式的例題 | M1P = 21 nm、6T，單元高度 126 nm | M1P = 23 nm、6T，單元高度 138 nm（6 × 23） |

  - 例題其他數值（CPP = 45 nm、6T、5T、200–300+ MTr/mm²）不動。
  - 章節正文雜湊基準由 `fe25d3aa…` 更新為 `223b4cc9…`（`scripts/verify-navigation-contract.mjs`，已加註核可來源）。
  - 版本 2.23.0 → 2.23.1：`package.json`、頁尾（`index.html`、`app.js` 中英文）、版本門禁。
- 驗證（本機 Windows、node 24、Edge）：
  - `npm run verify` 結束碼 0；`scripts/build-site.mjs` 通過；`scripts/test-section-diagrams.mjs` 通過。
  - 發布產物的 ch14 中英各有一處 M1P = 23 nm 與 138 nm，已沒有 21 nm 與 126 nm。
  - 和 main `eb48324` 比對：段落圖 380 份（中英分開計）與章節圖 58 張逐字相同。
  - 頁面檢查：ch14 × 中英 × 1440／390，共 4 頁，與 main `eb48324` 快照比較：沒有頁面錯誤、主控台錯誤、水平溢位，各項數量與頁高都不變。
- 能力對帳：只改上表兩個數字（中英各一處），屬已批准變更；其他正文、段落圖與章節圖原樣保留。
- 提交／發布狀態：已推送、已部署。
  - 2026-11-04 Sam 回覆「合併並部署」。
  - 提交 `c6426db`，main 由 `eb48324` 快轉。
  - 快轉後在 main 上重跑 `npm run verify` 與 `scripts/build-site.mjs`，都通過。
  - GitHub Pages run `41848437987` 的 `verify` 與 `deploy` 都成功。
- 發布後線上驗證（2026-11-04）：
  - 本次改到的 3 個網站檔案與提交內容逐位元組相同，加不加快取參數都一樣：`index.html`、`app.js`、`data/chapters/ch14.js`。
  - 頁尾為 2.23.1；`revision-history.md`、`package.json`、`scripts/` 回應 404。
  - 線上 ch14 中英頁面展開收合後，例題那一格顯示 M1P = 23 nm、單元高度 138 nm。
  - 瀏覽器檢查直接跑線上網站：ch14 × 中英 × 1440／390，共 4 頁，與 main `eb48324` 快照比較：沒有頁面錯誤、主控台錯誤、水平溢位，各項數量與頁高都和本機掃描相同。

## 2.23.0 · 2026-11-04 · 正文數值校勘（ch14 CPP／M1P、ch19 懸臂式節距），補上 ch14 微縮標尺

- 需求：Sam 推送 2.22.0 的發布紀錄後，對校勘提案回覆「照建議核可」。
  - 提案：`C:\Users\Sam\AI-Workspace\docs\semiconductor-knowledge-hub\visual-upgrade-plan-2026-11-02\text-corrections-ch14-ch19-2026-11-04.md`，狀態已改為已核可。
  - 照「建議改成」與 M1P 的主要寫法修改。CPP 列一併補上提案列為可選的那一句，原因是改完後 3nm 與 2nm 兩格同為 45–50 nm，沒有這句讀者會以為抄錯。
- 正文校勘（§3.3，中英同步）：

  | 位置 | 原本 | 改成 |
  | --- | --- | --- |
  | ch14 真實微縮標尺表 CPP | 57–64 nm (7nm) → 45–48 nm (3nm) → 40–42 nm (2nm/A14) | 54–57 nm (7nm) → 45–50 nm (3nm) → 45–50 nm (2nm/A14) |
  | 同列「微縮物理意義」 | （無） | 補「3nm 之後 CPP 幾乎不再縮小，密度提升改靠降低單元高度（軌數）、背面供電與 CFET」 |
  | ch14 同表 M1P | 36–40 nm (7nm) → 21–24 nm (3nm EUV) → 16–19 nm (High-NA EUV) | 36–40 nm (7nm) → 23–30 nm (3nm EUV) → 約 20–22 nm (1.4nm/A14 預估) |
  | ch19 探針卡表 懸臂式 | 水平傾斜鎢合金／鈹銅探針，適用節距 ≥ 80–150 µm | 水平傾斜鎢合金／鈹銅探針，用於周邊排列焊墊，細節距產品適用節距 ≥ 30–40 µm |

  - 章節正文雜湊基準由 `52fcef2e…` 更新為 `fe25d3aa…`（`scripts/verify-navigation-contract.mjs`，已加註核可來源）。檢索索引不受影響。
- 新圖與改圖：
  - ch14「真實微縮標尺與 DTCO／STCO 條例總覽」：計畫 P051 的微縮標尺，取代原本的 compare 方框圖。
    - CPP 與第一層金屬最小節距的表列典型值畫在同一條從 0 nm 起的線性軸上，虛線標出 3nm 的位置，對照真正的節距。
    - 照技術審查修正：圖說用「表列典型值」；兩組各用一色；第三段各照正文標籤，不暗示同一世代；預估值畫成空心虛線。
    - 下段保留舊方框圖的軌道高度、DTCO 與 STCO。
  - ch19 探針卡圖：懸臂式那一欄補上「用於周邊排列焊墊，細節距產品適用節距 ≥ 30–40 µm」，圖說拿掉「尚待查證」。
  - `pictorials.js`：
    - 新增 `cppScale`；
    - `tools()` 的 `breakAt` 可以給多個斷點，用來把懸臂式節距斷成三行。只給一個斷點時行為不變，其他圖的輸出逐字相同。
  - 版本 2.22.0 → 2.23.0：`package.json`、頁尾（`index.html`、`app.js` 中英文）、版本門禁。
- 驗證（本機 Windows、node 24、Edge）：
  - `npm run verify` 結束碼 0；`scripts/build-site.mjs` 通過。
  - 兩張圖 × 中英：在瀏覽器量測文字互相重疊與超出圖框，0 項，並逐張看過截圖。
  - 標籤逐字出自修改後的正文、數字出自該段、圖說長度，由 `scripts/test-section-diagrams.mjs` 檢查通過（190 張，其中實物示意 66 張）。
  - 和 main `cbefad6` 比對：這兩張以外的段落圖 376 份（中英分開計）與章節圖 58 張逐字相同。
  - 頁面檢查：ch14、ch19 × 中英 × 1440／390，共 8 頁，與 main `cbefad6` 快照同條件比較：
    - 沒有頁面錯誤、主控台錯誤、水平溢位；
    - h2、圖數、說明框、站點橫幅、工程物件與收合區數量都不變；列印前收合區全部展開；
    - 頁高介於 −0.2% 和 +2.7% 之間。ch19 英文版變矮，因為圖說的出處說明少一行。
- 能力對帳：

  | 能力 | 舊版基準 | 新版結果 | 判定 |
  | --- | --- | --- | --- |
  | ch14 真實微縮標尺 compare 圖 | 兩欄 5 項：CPP、金屬節距、軌道高度、DTCO、STCO，各有說明與註記 | 5 項的說明與註記都保留；CPP 與金屬節距改畫成標尺並加上表列數值；DTCO 的註記改用正文原句 | 經驗證的等價替換並擴充 |
  | ch19 探針卡圖 | 2.22.0 的五欄 | 只在懸臂式補上節距、改寫出處說明，其餘不變 | 原樣保留並擴充 |
  | ch14、ch19 正文 | 2.22.0 | 只改上表三處，中英同步 | 已批准變更 |
  | 其他所有段落圖與章節圖 | main `cbefad6` 的輸出 | 逐字相同 | 原樣保留 |

- 獨立審查：一位同模型、隔離上下文的審查者（同供應商，不是作者自審），只提供圖、修改後的正文、已核可的校勘、提案與技術審查修正指示、被取代的舊圖，不附作者結論。
  - 結果：中 3、低 3，沒有高。軸上數值位置經審查者以像素回推，誤差在 ±0.1 nm 內。
  - 修正（中）：
    - A14 是單一晶圓廠的製程名稱，而且同一個 A14 在 CPP 畫成實心、在 M1P 畫成預估，互相矛盾。圖中世代改寫「2nm」與「1.4nm（預估）」，出處說明一併修改；正文的「2nm/A14」維持核可的寫法。
    - 3nm 與 2nm 兩條相同的 45–50 nm 色條旁，加括號與正文原句「3nm 之後 CPP 幾乎不再縮小」。這段的表格是收合的，讀者在圖上就要看得到原因。
    - 探針卡中文版補上「用於周邊排列焊墊」，避免把周邊單列的節距和面陣列凸塊的節距直接比較；英文版原本就有「Perimeter wire-bond pads」。
  - 修正（低）：
    - 圖說補上軌道高度；
    - 色條數值加白邊，不再被格線穿過；
    - 英文 DTCO 說明改在「via」前斷行。
  - 修正後重新量測兩張 × 中英：文字重疊與超出圖框 0 項。
- 已知限制與待決：
  - ch14「定量物理定律與 3D 製程視窗」段的例題寫「CPP = 45 nm、M1P = 21 nm、6T，單元高度 126 nm」。21 nm 低於校勘後 3nm 級的 23–30 nm。這是另一處正文，沒有在這次核可範圍內，沒有改，等 Sam 決定。
  - ch14 工程物件的教學例值標尺（7nm CPP 57 nm；3nm CPP 45 nm、金屬節距 22 nm）標明是教學例值，沒有改。其中 3nm 金屬節距 22 nm 略低於新範圍。
  - 提案文件寫「改完後五格就都有節距」，實際上 WAT 那一欄正文沒有節距，有節距的是四格；圖照正文畫，沒有自行補數字。
- 前後對照：`C:\Users\Sam\AI-Workspace\docs\semiconductor-knowledge-hub\visual-upgrade-plan-2026-11-02\text-corrections-2.23.0-before-after.png`。
- 提交／發布狀態：已推送、已部署。
  - 2026-11-04 Sam 看過對照圖後回覆「合併並部署」。
  - 提交 `1be066c`，main 由 `cbefad6` 快轉。
  - 快轉後在 main 上重跑 `npm run verify` 與 `scripts/build-site.mjs`，都通過。
  - GitHub Pages run `41820495908` 的 `verify` 與 `deploy` 都成功。
  - 這個工作階段的 ssh 沒有自動找到私鑰，推送時以環境變數 `GIT_SSH_COMMAND` 指定 `~/.ssh/id_ed25519`，沒有修改 git 或 ssh 設定。
- 發布後線上驗證（2026-11-04）：
  - 本次改到的 6 個網站檔案與提交內容逐位元組相同，加不加快取參數都一樣：`index.html`、`app.js`、`data/section-diagrams.js`、`pictorials.js`、`data/chapters/ch14.js`、`data/chapters/ch19.js`。
  - 頁尾為 2.23.0；`revision-history.md`、`package.json`、`scripts/` 回應 404。
  - 瀏覽器檢查直接跑線上網站：ch14、ch19 × 中英 × 1440／390，共 8 頁，與 main `cbefad6` 快照比較。
    - 沒有頁面錯誤、主控台錯誤、水平溢位；列印前收合區全部展開。
    - 8 頁的 h2、圖數、說明框、站點橫幅、工程物件、收合區與頁高，都和本機最終掃描相同。

## 2.22.0 · 2026-11-04 · E 批實物示意圖（ch22–ch24、附錄），補上 ch21 六條例縮圖

- 需求：Sam 推送 2.21.0 的發布紀錄後回覆「E批開始 等我的三件事請給我選項」。三件待決事項的選擇：
  - ch14 CPP 標尺（P051）：「先查證再校勘」。
  - ch19 懸臂式探針卡節距：「先查證再校勘」。
  - ch21 六條例結構縮圖（P073）：「併入間距尺每一列」。
- 範圍：計畫 E 批。
  - 新增 9 張：
    - ch23：工廠裡的主要系統、一批晶圓到站時發生了什麼事；
    - ch24：ECC；
    - 附錄 行話：晶圓與批次、機台、系統與流程、品質與異常、區域與人；
    - 附錄 延伸閱讀：產業標準。
  - 取代 3 張方框圖：ch22 最終測試、ch22 晶片怎麼老化、ch24 Errata 與晶片改版。舊圖的資訊保留。
  - ch21「3D 堆疊」補上 P073：長表六條例各畫一張無文字的結構縮圖，放在間距尺每一列左側。
    - 2.21.0 暫緩的原因是一段只能放一張圖；這次把縮圖併進已發布的同一張圖，不另加圖。
    - 縮圖涵蓋長表每一列後，依計畫 §10 第 8 項把這段的長表收合。
  - ch23「一批晶圓到站」段原有的 Mermaid 時序圖保留不動；新圖是段首圖。計畫問題表第 13 項要的手機可讀版本由這張「到站六步」圖提供。
  - 術語卡片牆（P082）不做：2.17.0 已依 §10 第 6 項，在附錄 A 加上前往 `#glossary` 卡片頁的入口。
  - 正文一字不改，章節雜湊不變。
- 查證（不改正文）：CPP、M1P 與懸臂式節距的查證結果寫成校勘提案，等 Sam 核可：
  `C:\Users\Sam\AI-Workspace\docs\semiconductor-knowledge-hub\visual-upgrade-plan-2026-11-02\text-corrections-ch14-ch19-2026-11-04.md`。
  - 核可前網站維持原正文；P051 與探針卡懸臂式節距等核可後另做。
- 修改：
  - `pictorials.js`：
    - 新增 12 個繪製函式；`bondingPitch` 加上六張 70 × 40 的縮圖。
    - 新增 `GLYPHS` 與 `glyph()`：圖示庫沒有的扳手、上升曲線、日、月、燈塔、汽車與素面晶圓，畫法同 `icons.js` 的 `iconAt`。
    - D 批 4 個函式（cpkParking、r2rFdc、suspectScope、dispositions）原本在程式裡寫了「and」「is」等連接字，改放進規格標籤，程式只用標點連接。輸出與 2.21.0 逐字相同。
  - `data/section-diagrams.js`：新增 9 筆、改寫 3 筆規格；ch21 3D 規格加上 `foldTables: [1]` 與縮圖的出處說明；D 批 4 筆的英文標籤補回連接字。
  - 每張圖照計畫附錄 A 的技術審查修正指示畫，例如：
    - 系統與流程：Hold 畫成主流程旁的獨立狀態，可由多處進入；
    - 品質與異常：管制界限與規格畫成兩把獨立的尺，不表示內外關係；
    - 區域與人：交接畫在前後兩個班別之間；
    - 機台：綁機畫成晶圓盒以鎖鏈連到指定的一台曝光機；
    - 到站六步：每格上方標出負責的系統；
    - ECC：弱單元只畫成較淡的一格，不畫粒子箭頭；
    - Errata：光罩大小相同、只差張數。
  - 2 張含數字的新圖用「依正文數值繪製」標章並寫明出處：晶圓與批次（最多 25 片）、產業標準（標準編號與章節編號）。
  - 版本 2.21.0 → 2.22.0：`package.json`、頁尾（`index.html`、`app.js` 中英文）、版本門禁。
- 驗證（本機 Windows、node 24、Edge）：
  - `npm run verify` 結束碼 0；`scripts/build-site.mjs` 通過。
  - E 批 12 張與 ch21 3D、D 批 4 張 × 中英：在瀏覽器量測文字互相重疊與超出圖框，0 項，並逐張看過截圖。
  - 標籤逐字出自該段正文、只有標章圖有數字、圖說長度、一段一張圖，由 `scripts/test-section-diagrams.mjs` 檢查通過（190 張，其中實物示意 65 張）。
  - E 批以外的段落圖與章節圖，和 main `19f3ac6` 比對：
    - 段落圖 354 份（中英分開計）逐字相同；
    - 不同的只有 ch21「3D 堆疊」中英 2 份，就是 P073 縮圖；
    - D 批 4 張改了程式與標籤，輸出仍逐字相同；
    - 章節圖 58 張逐字相同。
  - 頁面檢查：ch21–ch24、行話、延伸閱讀 × 中英 × 1440／390，共 24 頁，與 main `19f3ac6` 快照同條件比較：
    - 沒有頁面錯誤、主控台錯誤、水平溢位；
    - h2、說明框、站點橫幅與工程物件數量都不變；
    - 收合區只有 ch21 +1，就是 3D 長表；列印前收合區全部展開；
    - 圖數：ch23 +2、ch24 +1、行話 +5、延伸閱讀 +1，ch21、ch22 不變；
    - 頁高介於 −19.9% 和 +26.1% 之間。ch21 變矮是因為長表收合；行話頁增加最多，因為新增 5 張圖。
    - 審查修正前後各掃一次，兩次都只有上述收合變化。
- 能力對帳：

  | 能力 | 舊版基準 | 新版結果 | 判定 |
  | --- | --- | --- | --- |
  | ch22 最終測試 | 三步流程：分類機放入測試座、功能與電性測試（高低溫各一次）、依速度或功耗分級（可能以不同規格出售） | 三步依序畫成分類機、測試座、測試機與分級盒，說明改用正文原句；加上系統級測試 | 原樣保留並擴充 |
  | ch22 晶片怎麼老化 | 共同成因與四種機制各自的結果 | 四格保留機制名稱與結果，另外畫出發生位置；EM 標電子方向，TDDB 標電場，BTI 標 Vt 與時間 | 原樣保留並擴充 |
  | ch24 Errata 與晶片改版 | 字母改變、數字改變兩欄：改到哪幾層、要重做多少光罩、光罩成本與製程時間 | 兩欄剖面保留改到的層與成本、時間；加上光罩張數、備用邏輯閘與先停晶圓的時間軸；圖說補上 Stepping | 原樣保留並擴充 |
  | ch21 3D 堆疊 | 2.21.0 的間距尺與鍵合方向 | 內容不變，每列左側加縮圖；長表收合 | 原樣保留並擴充；長表收合為已批准的 §10 第 8 項 |
  | D 批 4 張（ch17、ch18） | 2.21.0 的輸出 | 逐字相同 | 原樣保留 |
  | 其他所有段落圖與章節圖 | main `19f3ac6` 的輸出 | 逐字相同 | 原樣保留 |

- 獨立審查：兩位同模型、隔離上下文的審查者（同供應商，不是作者自審）。
  - A 審 ch22–ch24 共 6 張，B 審附錄 6 張與 ch21 的縮圖。
  - 只提供圖、正文、提案與技術審查修正指示、被取代的舊圖，不附作者結論。
  - A：高 1、中 9、低 13。B：高 1、中 5、低 21。逐條對照程式碼後的處置如下。
  - 修正（高）：
    - Errata：數字改版的新連線原本是一條紅色虛線，從備用閘往上穿過下方未修改的金屬層。紅色在圖中代表「有修改」，所以改成下方是預先做好的銅色通孔，只有最上兩層畫紅色虛線。
    - 系統與流程：Q-Time 沙漏原本接到第二個「出站」，讀成出站後再出站。改成接到下一站的「進站」；Release 接回下一站的進站；帳實不符移到右側獨立的插圖框，例句放在框內，不接流程箭頭。
  - 修正（中）：
    - 最終測試：拿掉測試機到分級盒的箭頭。分類機的軌道橫跨測試座與分級盒，測試結果以細虛線從測試機接到軌道。
    - 晶片怎麼老化：
      - EM 的箭頭標「電子」；
      - TDDB 的電場箭頭改畫在絕緣層內，標「電場」；
      - 頂部橫幅拿掉水滴等圖示，只留文字，避免讀成濕度。
    - 工廠的主要系統：
      - 製程控制系統拿掉「SPC、FDC」（正文是「SPC、FDC、R2R」）。R2R 含數字，示意圖不能放；只列兩個會讓人以為 SPC、FDC 也負責控制，所以只留「監控與控制製程品質」；
      - 機台自動化與 Recipe 管理之間加一條跨欄的淡色虛線。
    - 到站六步：D 格補「機台開始加工」，F 格補「搬運系統把晶圓盒送過去」，下一台機台改用中性圖示。
    - ECC：「錯誤太多」那一列改成 2 個錯誤位元，也就是剛超過可更正數量的最小情況。
    - 機台：PM 流程的回程箭頭改成從「復機」回到燈塔的綠燈。
    - 晶圓與批次：淡色虛線框畫出晶圓廠，晶圓從右緣穿出，不再畫成「Bank 之後進廠再出廠」。
    - 產業標準：拿掉 SEMI E10 兩點之間的虛線，避免讀成第 1～23 章的範圍。
    - ch21 縮圖 3F：在兩層元件上方補正面訊號層（琥珀色），和背面供電（紅色）分兩色；虛線框右上角加放大鏡，表示比例不同。標籤已滿 40 個，不加文字。
  - 修正（低）：
    - 最終測試：測試座標籤置中在板子下方；系統級測試的虛線從三個分級盒下方拉出。
    - 工廠的主要系統：MES 框縮窄，輻射線看得出來；MES 改用中性的模組圖示；圖內不再寫規格以外的字。
    - 到站六步：英文 A 格兩句以逗號接成一句。
    - ECC：「軟錯誤」移到被打翻的位元旁並加引線；兩個 ECC 方框中間改成 ≠，下面寫「兩件不同的事」。
    - Errata：「可以省下大量的成本和時間」移回數字改版那一欄；兩欄標題都不加例子；中文圖說補上 Stepping。
    - 晶片怎麼老化：中文說明在逗號處斷行，不把「電場」「絕緣層」拆開。
    - 晶圓與批次：
      - 「投片（Wafer Start）」在「（」前斷行，放在晶圓上方；
      - Hot Lot 移到分隔線下方、紅色晶圓盒左邊；
      - Bank 的暫停符號移到框外上方；
      - 擋片畫成插在晶舟槽位裡的灰色晶圓。
    - 機台：
      - 燈塔改成由上而下紅、黃、綠，支架接到機台側面；
      - Chamber 標在兩個腔體之間，左右各一個箭頭；
      - Seasoning 改用素面灰片，PM 改用扳手。
    - 系統與流程：Q-Time 名稱與說明合成一行放在兩條泳道之間，不再被虛線穿過；進入 Hold 的虛線匯合處加箭頭；英文「What is physically happening」首字大寫並加寬；帳實不符的晶圓畫在機台裡面。
    - 品質與異常：Rework 改藍色，和 Scrap 的紅色分開；Particle 的引線避開晶圓缺口。
    - 區域與人：
      - 黃光區改用黃色描邊與淡黃底，燈具的光錐照在曝光機上；
      - EE 改用扳手，YE 改用上升曲線；
      - 交接的兩個時鐘改成日與月。
    - 產業標準：ISO 14644-1 改用微粒圖示，SEMI E10 改用燈塔，AEC-Q100 改用汽車。
    - ch21 縮圖：
      - 由 58 × 34 放大到 70 × 40，條例名稱欄從 160 縮到 150；
      - 青綠色只畫混合鍵合的介面；晶粒用中性色，記憶體疊層在 3C、3D 都用藍色，基底晶粒與中介層用灰色；
      - 3C 畫 8 層、層間留縫，最上層不畫 TSV；
      - 3E 的玻璃核心基板改成扁平的灰色板，光子晶片改用紫色，兩者中間加細虛線；
      - 中文 3B、3E 在「與 TSV」「與玻璃」前斷行。
  - 部分採納或不改：
    - 工廠的主要系統：派工與機台自動化的圖示和比喻（交通號誌、翻譯員）仍不完全對應。審查的最低要求是換掉 MES 的 AI 圖示，已照做。
    - 品質與異常：Scrap 沒有另加打叉，改色後已能和 Rework 分開。
    - 機台：回程箭頭旁沒有加「跑貨」，箭頭直接回到綠燈已能表示回到生產。
  - 修正後重新量測 E 批 12 張、ch21 3D 與 D 批 4 張 × 中英：文字重疊與超出圖框 0 項。
- 已知限制：
  - 手機上沿用網站既有做法：圖框維持 600px 寬、可左右滑動。
  - ch21 3D 這張圖的標籤已滿 40 個，之後再改只能換掉現有標籤。
  - CPP／M1P 標尺（P051）與探針卡懸臂式節距，等校勘提案核可後再做。
  - 計畫剩下的 §10 第 8 項長表（ch07–ch10 定量表、ch20）與 §10.3 各項，不在本版範圍。
- 前後對照：
  - 被取代的 3 張與 ch21 3D：`C:\Users\Sam\AI-Workspace\docs\semiconductor-knowledge-hub\visual-upgrade-plan-2026-11-02\batchE-2.22.0-before-after.png`；
  - 新增的 9 張：同資料夾的 `batchE-2.22.0-new.png`。
- 提交／發布狀態：已推送、已部署。
  - 2026-11-04 Sam 看過對照圖後回覆「合併並部署」。
  - 提交 `f8e42c1a0bb8f0fd3af21e0109007a021c3a0686`，main 由 `19f3ac6` 快轉。
  - 快轉後在 main 上重跑 `npm run verify` 與 `scripts/build-site.mjs`，都通過。
  - GitHub Pages run `41771791917` 的 `verify` 與 `deploy` 都成功。
- 發布後線上驗證（2026-11-04）：
  - 本次改到的 4 個網站檔案與提交內容逐位元組相同，加不加快取參數都一樣：`index.html`、`app.js`、`data/section-diagrams.js`、`pictorials.js`。
  - 頁尾為 2.22.0；`revision-history.md`、`package.json`、`scripts/` 回應 404。
  - 瀏覽器檢查直接跑線上網站：ch21–ch24、行話、延伸閱讀 × 中英 × 1440／390，共 24 頁，與 main `19f3ac6` 快照比較。
    - 沒有頁面錯誤、主控台錯誤、水平溢位；只有 ch21 3D 長表的預期收合，列印前收合區全部展開。
    - 24 頁的 h2、圖數、說明框、站點橫幅、工程物件、收合區與頁高，都和本機最終掃描相同。

## 2.21.0 · 2026-11-04 · D 批實物示意圖（ch15–ch21）

- 需求：Sam 推送 2.20.0 的發布紀錄後回覆「開始」。依計畫 §5，下一步是 D 批；Sam 驗收後才發布。
- 範圍：計畫 D 批 P1 共 24 筆。
  - 扣掉第 0 階段（2.14.0）已改畫的 4 筆：ch15 缺陷檢測、ch16 良率圖、ch17 管制圖、ch19 CP，剩 20 筆。
  - 兩組同段提案各合成一張圖，暫緩 1 筆（見下），本版畫 17 張。
  - 正文一字不改，章節雜湊不變。
  - 新增 11 張：
    - ch15：量測與檢測不一樣、常見的量測、破壞性分析；
    - ch17：製程能力 Cpk；
    - ch18：判定；
    - ch19：測試也是成本、晶圓測試與探針卡條例總覽；
    - ch20：傳統封裝的流程、覆晶（打線與覆晶的連接路徑，加上三種凸塊與接點間距，兩筆合成一張）、六大封裝家族條例總覽；
    - ch21：為什麼需要先進封裝。
  - 取代 6 張方框圖：
    - ch15 抽樣；
    - ch17 R2R 與 FDC（上段保留原對照，下段加上「自動補償會把問題藏起來」）；
    - ch18 找出影響範圍；
    - ch20 常見異常；
    - ch21 2.5D 四種中介層；
    - ch21 3D 堆疊（接點間距對數尺，加上四種鍵合方向與粒度，兩筆合成一張）。
  - 這 6 張所在的段落原本都已有方框圖，依「一段一張圖」改成取代，舊圖的資訊保留。
  - ch19、ch20 的條例總覽補上段首圖後，照 2.15.0 的決定整段收合。2.15.0 起這兩段一直等圖。
  - 六大封裝家族（P069）的提案原本放在「常見的封裝形式」段，改放在「傳統與晶圓級封裝六大條例總覽」段。
    - 原因：六個家族的用語只出現在條例總覽段的表格，標籤要逐字出自同一段正文。
    - 「常見的封裝形式」段原本的三欄對照圖不動。
- 暫緩：ch21「3D 堆疊」的六條例結構縮圖（計畫 P073）。
  - 這一段只能放一張圖，已經放了間距尺和鍵合方向。
  - 三筆都放進同一張會超過 800px 高，所以這版不畫。
  - 長表要等 P073 畫好、涵蓋每一列後，才能依計畫 §10 第 8 項收合，所以這段的長表維持展開。
- 修改：
  - `pictorials.js`：新增 17 個繪製函式。
    - `tools()` 加上 `lines`（指定斷行）與 `breakAt`（中文在指定的字前斷成兩行），避免把「鑽石」「彈簧」「機台」這類詞拆開。
    - 新增共用小工具：`card`、`tick`、`xmark`、`seeded`（固定種子的亂數）與 `fullDies`（完整落在晶圓內的晶粒格）。
  - `section-diagrams.js`：斷行時，左括號與左引號黏在後一個單位上，不再留在行尾。
    - D 批以外受影響的只有 ch14「名稱的由來」中英各一張，而且是改善：
      - 中文原本是「也有公司改用「」／「埃」（Å…」，現在是「也有公司改用」／「「埃」（Å…」；
      - 英文原本是「in angstroms (」／「Å, 0.1 nm)」，現在是「in angstroms」／「(Å, 0.1 nm)」。
  - 每張圖都照計畫附錄 A 的技術審查修正指示畫，例如：
    - 膜厚：表面與介面各反射一道，兩道反射光平行；
    - 線寬：雙箭頭畫在線條中段；
    - OCD：一道斜入射光，偵測器接到光譜小曲線，再接到虛線模型輪廓；
    - 抽樣：晶圓在盒內水平疊放，放大線從有量測記號的那一盒拉出；
    - 影響範圍：不知道從何時開始的那一段用均勻斜線，不用漸層；
    - 判定：MRB 放在側邊，以虛線連到決策點；報廢用打叉的晶圓；
    - WAT 與 CP：缺陷點夠多，CP 的壞晶粒約一半；缺陷點不落在測試鍵上；
    - 探針卡：
      - 不用欄距暗示節距；
      - 內建自我測試畫成晶粒內的電路區塊；
      - 不放 Cobra 等商用名稱；
    - 覆晶凸塊：
      - 微凸塊由晶粒焊墊往下是 Cu、Ni、SnAg；
      - 間距色條錯開兩列，顯示 40–55 µm 重疊；
    - 封裝家族：
      - QFN 的晶粒放在散熱墊上；
      - 共形屏蔽貼著封膠，天線在屏蔽外；
    - 空洞：結果寫「散熱變差、可靠度問題」兩項；
    - 2.5D：
      - 複合載板那一格保留中介層，變化畫在 ABF 載板與 HDI 基板；
    - 3D 間距尺：
      - TGV 與層間通孔是通孔節距，畫成空心虛線；
      - 開放區間用箭頭端；
    - F2F：下層晶粒經 TSV、凸塊到基板；
    - W2W：壞晶粒配到好晶粒上。
  - 6 張含數字的圖用「依正文數值繪製」標章，並寫明出處：
    - Cpk（1.33）；
    - 探針卡（節距與針數）；
    - 覆晶凸塊（間距）；
    - 封裝家族（1:1）；
    - 先進封裝（26 mm × 33 mm）；
    - 3D 間距尺。
  - 版本 2.20.0 → 2.21.0：`package.json`、頁尾（`index.html`、`app.js` 中英文）、版本門禁。
- 驗證（本機 Windows、node 24、Edge）：
  - `npm run verify` 結束碼 0；`scripts/build-site.mjs` 通過。
  - 17 張圖 × 中英：在瀏覽器量測文字互相重疊與超出圖框，0 項，並逐張看過截圖。
  - 標籤逐字出自該段正文、只有標章圖有數字、圖說長度，都由 `scripts/test-section-diagrams.mjs` 檢查通過。
  - D 批以外的段落圖與章節圖，和 main `124d0b1` 比對：
    - 段落圖 326 份（中英分開計）逐字相同；
    - 不同的只有 ch14「名稱的由來」中英 2 份，原因是上面的斷行改善；
    - 章節圖 58 張逐字相同。
  - 頁面檢查：ch14–ch21 × 中英 × 1440／390，與 main `124d0b1` 快照同條件比較，共 32 頁（ch14 也受斷行改善影響，一併檢查）：
    - 沒有頁面錯誤、主控台錯誤、水平溢位；
    - h2、說明框、站點橫幅與工程物件數量都不變；
    - 收合區只有 ch19、ch20 各 +1，就是條例總覽的整段收合；列印前收合區全部展開；
    - 圖數：ch15 +3、ch17 +1、ch18 +1、ch19 +2、ch20 +3、ch21 +1，ch14、ch16 不變；
    - 頁高介於 −8.7% 和 +13.5% 之間。ch19、ch20 的手機版變矮，因為多收合一段；ch15 英文桌機版增加最多。
    - 審查修正前後各掃一次，兩次都只有上述收合變化。
- 能力對帳（被取代的 6 張圖）：

  | 能力 | 舊版基準 | 新版結果 | 判定 |
  | --- | --- | --- | --- |
  | ch15 抽樣 | 量得多、量得少兩欄 8 項 | 抽樣比例的高低，以及量得少、量得多兩張卡，改用正文原句；「適用新產品…」「適用穩定的製程」併入比例的兩端 | 經驗證的等價替換並擴充 |
  | ch17 R2R 與 FDC | 兩欄 8 項與 2 則註記 | 上段兩張卡保留時機、依據、例子與比喻；下段新增自動補償的走勢 | 原樣保留並擴充 |
  | ch18 找出影響範圍 | 4 步流程與 3 則註記 | 時間軸上的最後確認正常點、發現異常、可疑範圍、履歷與「檢查越頻繁，範圍越小」 | 經驗證的等價替換 |
  | ch20 常見異常 | 5 組「異常→結果」 | 5 組都保留，另外畫出位置；空洞的結果補上「可靠度問題」 | 原樣保留並擴充 |
  | ch21 2.5D | 分類依據與 4 類特徵 | 分類依據放在標題下，4 類改畫剖面，特徵改用正文原句；矽中介層補回「做得比單次曝光的範圍還大」 | 經驗證的等價替換並擴充 |
  | ch21 3D 堆疊 | 晶圓對晶圓與晶粒對晶圓 8 項 | 8 項都保留在下段，另外加上 F2F、F2B 與間距尺 | 原樣保留並擴充 |
  | ch14 名稱的由來 | 2.20.0 的斷行 | 內容不變，左引號與左括號不再留在行尾 | 經驗證的等價替換 |
  | 其他所有段落圖與章節圖 | main `124d0b1` 的輸出 | 逐字相同 | 原樣保留 |

- 獨立審查：兩位同模型、隔離上下文的審查者（同供應商，不是作者自審）。
  - A 審 ch15–ch18 共 8 張，B 審 ch19–ch21 共 9 張。
  - 只提供圖、正文、提案與技術審查修正指示、被取代的舊圖，不附作者結論。
  - A：中 4、低 15，沒有高。B：高 1、中 7、低 20。逐條對照程式碼後的處置：
  - 修正（高）：
    - 打線剖面的電路區塊原本畫在晶粒中間，路徑往上穿過矽本體。打線的晶粒是正面朝上，所以改到上表面，路徑只走電路、焊墊、金屬線、基板頂面。兩顆晶粒的正面各畫一條細層。
  - 修正（中）：
    - 影響範圍：
      - 上軸最後一次確認正常到發現異常原本隔了兩個間隔多，改成一個間隔；
      - 下軸間隔減半，可疑範圍剛好減半。
    - 抽樣：圖說補「數量示意」。
    - 重工：改成兩格，舊光阻整層剝除（虛線加叉），再重新塗上。
    - OCD：偵測器接到光譜小曲線，光譜再以虛線接到模型輪廓。
    - 探針卡：
      - 改用「依正文數值繪製」，每格放一個節距、一個針數；懸臂式的節距不標（見已知限制）；
      - 英文第五格改成「Direct needle probing: strictly prohibited」。
    - 傳統封裝：切割格加隱形切割小圖，並補上「再把膠膜撐開，讓晶粒沿著改質層分開」。
    - 2.5D：
      - 複合載板那一格的中介層改成和基板明顯不同的顏色，並標「中介層」；
      - HBM 改放在處理器兩側，局部矽橋在兩個相鄰邊緣各一塊；
      - 補回拼接的目的與分類依據。
    - F2F／F2B：橘色只畫晶粒之間那一段，往基板的部分改成灰色細線，讀者看得出 F2F 為什麼路徑最短。
  - 修正（低）：
    - 量測與檢測：小表第一欄加寬。
    - 常見的量測：膜厚與 OCD 的反射角改成等於入射角；對準記號的偏移加大。
    - R2R：
      - 調整量在第 10 批剛好碰到上限，前一批明顯較低；
      - 「補不回來時，問題才一次爆發」移到紅點下方；
      - Recipe 旋鈕移到回饋弧線中段。
    - 破壞性分析：電子束對準切面的薄膜；底部箭頭跟著文字寬度。
    - 中文斷行改在詞或標點的邊界：
      - Cpk 說明、抽樣比例、MRB、調整量說明；
      - 探針卡的「彈簧」「Scrub Mark」；
      - 封裝流程的「鑽石刀」「只挑出」；
      - 3D 間距尺的條例 3F 與「以保全總良率」。
    - 時間軸：最後一批不再被警示符號蓋住。
    - MRB：英文接回正文原句。
    - WAT 與 CP：英文兩邊都寫成「WAT: …」「CP: …」。
    - 探針卡：
      - 測試鍵和晶粒表面同高，畫兩組 Force/Sense；
      - 第五格說明加上與構件同色的小圖示；
      - 英文第三格改成「Vertical / Pogo-Pin Probe Card」；
      - 千分位針數不從逗號斷開。
    - 覆晶：
      - 焊帽標籤留在卡片內；
      - 微凸塊下方承接面改成晶粒色；
      - 間距色條旁直接寫凸塊名稱；
      - 凸塊與錫球說明前加小圖示；
      - 「正面朝下」指到晶粒下緣。
    - 封裝家族：
      - 系統級封裝補上封膠與一顆基板內埋晶粒；
      - 圈字母移到構件外，以短引線指進去。
    - 封裝異常：空洞移離金屬線，脫層縫避開焊墊。
    - 先進封裝：缺陷點改成固定位置，不再重疊。
    - 2.5D：微凸塊只畫在晶片正下方。
    - 3D 間距尺：
      - 數值標籤一律放在自己的色條正上方，加白邊；
      - 沒有下限的開放區間統一長度。
  - 不改：
    - 常見的量測英文第三格是「Profile」，正文是「3D profile」。示意圖的規則不允許數字，所以少了「3D」，中文仍是「立體輪廓」。
    - 3D 堆疊的中文 D2W 標題沒有附縮寫。原因有兩個：
      - 正文原名「晶粒對晶圓鍵合（D2W / CoW，Die-to-Wafer）」有 31 字，超過標籤上限 30 字；
      - 這張圖已用滿 40 個標籤的上限，無法再加一個縮寫標籤。
      - 只修了斷行。
    - 「ABF 載板」是正文用語，保留。
    - 六大封裝家族的落點是刻意調整，理由見上方「範圍」。
  - 修正後重新量測 17 張 × 中英：文字重疊與超出圖框 0 項。
- 已知限制：
  - 手機上沿用網站既有做法：圖框維持 600px 寬、可左右滑動。
  - 探針卡懸臂式的適用節距，正文寫「≥ 80–150 µm」。技術審查認為細節距的懸臂式探針卡也用在數十微米的焊墊，要求查證後再標，所以圖中不標，數值出處另外註明。改正文數值屬 §3.3 正文校勘，需要 Sam 決定。
  - ch14 的 CPP 標尺（P051）與本版的 P073 都還沒畫。
- 前後對照：
  - 被取代的 6 張：`C:\Users\Sam\AI-Workspace\docs\semiconductor-knowledge-hub\visual-upgrade-plan-2026-11-02\batchD-2.21.0-before-after.png`；
  - 新增的 11 張：同資料夾的 `batchD-2.21.0-new.png`。
- 提交／發布狀態：已推送、已部署。
  - 2026-11-04 Sam 看過對照圖後回覆「合併並部署」。
  - 提交 `7417eace0114462eb0612799d230792f91972745`，main 由 `124d0b1` 快轉。
  - 快轉後在 main 上重跑 `npm run verify` 與 `scripts/build-site.mjs`，都通過。
  - GitHub Pages run `41741300378` 的 `verify` 與 `deploy` 都成功。
- 發布後線上驗證（2026-11-04）：
  - 本次改到的 5 個網站檔案與提交內容逐位元組相同，加不加快取參數都一樣：`index.html`、`app.js`、`data/section-diagrams.js`、`pictorials.js`、`section-diagrams.js`。
  - 頁尾為 2.21.0；`revision-history.md`、`package.json`、`scripts/` 回應 404。
  - 瀏覽器檢查直接跑線上網站：ch14–ch21 × 中英 × 1440／390，共 32 頁，與 main `124d0b1` 快照比較。
    - 沒有頁面錯誤、主控台錯誤、水平溢位；只有 ch19、ch20 條例總覽的預期收合，列印前收合區全部展開。
    - 圖數、收合區與頁高的變化與本機最終掃描一致。
    - 線上另外多報一項 ch14 中文手機版頁高 −0.4%。在 0.3／1.2／4.2 秒重新量測：線上 0.3 秒時頁面還在載入，1.2 秒起穩定在 13687，與本機、main 相同，屬量測時機造成的差異。

## 2.20.0 · 2026-11-03 · C 批實物示意圖（ch11–ch14）

- 需求：Sam 推送 2.19.0 的發布紀錄後回覆「開始」。依計畫 §5，下一步是 C 批；Sam 驗收後才發布。
- 範圍：計畫 C 批 P1 共 12 筆。扣掉第 0 階段（2.14.0）已改畫的 ch13 DRAM 與 3D NAND，剩 10 筆。其中兩組各合成一張圖，ch14 的 CPP 標尺暫緩（見下），本版畫 7 張。正文一字不改，章節雜湊不變。
  - 新增 1 張：ch11「一個反覆出現的循環」。每層都走一次的五步循環，以及 FEOL、MOL、BEOL 在剖面中的位置，兩筆合成一張。
  - 取代 5 張方框圖：
    - ch12 平面電晶體的兩條漏電路徑；
    - ch12 GAA 六步；
    - ch12 背面供電（正面與背面供電對照，加上四步，兩筆合成一張）；
    - ch13 HBM（原本的四步，加上三種堆疊接合方式）；
    - ch14 名稱的由來（0.7 倍的面積關係，加上原本的命名演變）。
  - 改畫 1 張章節圖：ch11 FEOL，由 6 個方框改成 7 格剖面，補上正文的淺摻雜。
  - 這 6 張所在的段落原本都已有方框圖，依「一段一張圖」改成取代，舊圖的資訊保留。
- 暫緩：ch14「真實微縮標尺與 DTCO／STCO 條例總覽」的 CPP 與金屬節距標尺（計畫 P051）。
  - 技術審查要求動筆前先查證正文的數值。
  - 2026-11-03 查公開資料，正文表格與公開值不一致：
    - 7nm 的 CPP 寫 57–64 nm，公開值多在 54–57 nm；
    - 2nm/A14 寫 40–42 nm，2nm 級的公開值約 45 nm。
  - 要改正文數值屬 §3.3 正文校勘，需要 Sam 決定，所以本版不畫。
- 修改：
  - `pictorials.js`：新增 6 個繪製函式。斜線填色的光阻改成共用工具 `hatched`，假閘極也用它。
  - `chapter-figures.js`：改畫 `feol`，高度 340。
    - 左邊 NMOS（P 井、N 型源汲極）、右邊 PMOS（N 井、P 型源汲極），與第 2 章圖的左右配置相同。
    - 深度固定為淺摻雜 < 源汲極接面 < STI < 井。
    - ④⑥ 以光阻遮住 PMOS 區、只佈植 NMOS 區，PMOS 區另做一次。
    - 矽化物只在源汲極與閘極頂面。
  - 每張圖都照計畫附錄 A 的技術審查修正指示畫，例如：
    - 循環圖的「蝕刻或佈植」格仍有光阻，佈植箭頭停在光阻內。
    - 漏電路徑：
      - 以 NMOS 示意，路徑一的電子在通道下方較深處由源極移到汲極，「即使閘極關閉」只放在這條旁邊；
      - 路徑二的電子由通道往閘極穿過絕緣層，絕緣層不畫破洞。
    - GAA：
      - 疊層由下而上是基板、矽鍺、矽、矽鍺、矽、矽鍺、矽；
      - A、C、D 沿通道方向剖，B、E、F 垂直通道方向剖，每格角落有剖切方向小圖；
      - D 的疊層只留在假閘極與側壁間隔物下方，矽鍺兩端內凹，內側間隔物填在側壁間隔物正下方。
    - 背面供電：
      - 上排是成品方向（承載晶圓在最上面），下排四步方向相反；
      - 背面電源導線較寬，經磨薄的矽以短垂直連接接到電晶體層。
    - HBM：
      - 775 µm 與 16 層以上屬於第三種（HBM4／HBM4E），標尺放在第三格旁；
      - 晶粒疊含一顆基底晶粒加 16 層 DRAM；
      - 混合鍵合是銅對銅、絕緣層對絕緣層同時貼合。
    - 0.7 倍：一個電晶體的面積畫成長寬比約 1.41 的長方形。長寬乘以 0.7 後，兩個縮小的長方形轉 90 度並排，剛好大致填滿原長方形。
  - 兩張含數字的圖用「依正文數值繪製」標章並寫明出處：HBM（表格的 HBM4／HBM4E 一列）、名稱的由來（0.7 與 0.1 奈米）。
  - 測試：`scripts/test-chapter-figures.mjs` 加入 ch11 的圖種，並檢查 FEOL 中英文七個步驟都畫出、NMOS 與 P 井在左。
  - 版本 2.19.0 → 2.20.0：`package.json`、頁尾（`index.html`、`app.js` 中英文）、版本門禁。
- 驗證（本機 Windows、node 24、Edge）：
  - `npm run verify` 結束碼 0；`scripts/build-site.mjs` 通過。
  - 7 張圖 × 中英：在瀏覽器量測文字互相重疊與超出圖框，0 項，並逐張看過截圖。
  - C 批以外的 328 張段落圖（中英）與其餘章節圖，輸出與 main `bf4e460` 逐字相同。
  - ch11–ch14 × 中英 × 1440／390，與 main `bf4e460` 快照同條件比較，共 16 頁：
    - 沒有頁面錯誤、主控台錯誤、水平溢位；
    - h2、說明框、站點橫幅、工程物件與收合區數量都不變；
    - 列印前收合區全部展開；
    - 圖數只有 ch11 +1；
    - 頁高 +0.8% 到 +8.6%，ch11 最多。
    - 以上為審查修正後的最終狀態，修正前後各掃一次，都是 0 項問題。
- 能力對帳（被取代的 6 張圖）：

  | 能力 | 舊版基準 | 新版結果 | 判定 |
  | --- | --- | --- | --- |
  | 5 張方框圖的文字 | 舊圖的標題、步驟與註記 | 意思全部保留，改用正文原句；舊圖省略的限定語補回，例如 ch14「也有公司」改用埃命名 | 經驗證的等價替換 |
  | ch13 HBM 的四步流程、ch14 的命名演變 | 原本整張方框圖 | 保留成新圖的上排或下排，另外加上三種接合方式、0.7 倍的面積關係 | 原樣保留並擴充 |
  | ch11 FEOL 章節圖 | 隔離、井、閘極、Spacer、源汲、矽化物 6 個方框 | 7 格剖面涵蓋原本 6 步，補上正文的淺摻雜 | 原樣保留並擴充 |
  | 其他所有段落圖與章節圖 | main `bf4e460` 的輸出 | C 批以外 328 張段落圖（中英）與其餘章節圖逐字相同 | 原樣保留 |

- 獨立審查：同模型、隔離上下文（同供應商，不是作者自審）。只提供圖、正文、提案與先前的技術修正要求，不附作者結論。高 4 項、中 4 項、低約 20 項，逐條對照程式碼後的處置：
  - 修正（高）：
    - 循環圖原本排成五角形，相鄰兩格太近，上方兩支箭頭縮到只剩箭頭頭，英文版甚至反向。改成上排三格、下排兩格的環狀排列，光罩層放在圈內。
    - GAA 的 E 格在最底層矽鍺的位置畫了矽墊，最下面一片矽看起來坐在上面。拿掉矽墊，每片矽之間與到基板都留同樣的空隙。
    - 背面供電的「電壓下降」原本標在藍色訊號線上，改標在紅色電源線旁。
    - 背面供電下排四步的正面金屬層原本有紅色電源線，與「正面留給訊號線」矛盾。改成只有訊號線。
  - 修正（中）：
    - 循環圖右側的 FEOL、MOL、BEOL 原本依序往下排，對不到各自的括號。改成括號旁只放段名、對齊括號中點，每段做什麼列在剖面下方。
    - GAA 的 F 格閘極金屬直接碰到基板，補上絕緣層。
    - HBM 的磨薄原本畫在 TSV 開口那一面（正面）。改成從背面磨，磨掉的厚度加上剩下的厚度等於原厚度，TSV 從背面露出。
    - ch14 埃命名補上主語「也有公司」。
  - 修正（低）：
    - 循環圖：
      - 接觸窗往上接到第一層金屬；
      - MOL 的底色只畫到 MOL 範圍；
      - 佈植箭頭停在光阻內。
    - GAA：
      - 圖例的假閘極改用斜線；
      - B 格只畫一條與 E、F 同寬的鰭；
      - 標題不再碰到剖面方向小圖。
    - 背面供電：
      - ④ 的背面電源導線補上穿過薄矽的短連接；
      - 上排右格的電源導線不再伸出圖框；
      - 翻面圖示移到空白處；
      - 圖說改成「翻面後方向相反」，因為 ① 和上排右格同方向。
    - HBM：
      - 拿掉第三格與標尺之間只有 4 px 的虛線；
      - 混合鍵合的介面線改淡，不像縫隙；
      - 數值出處補「標尺底部的青色是基底晶粒」。
    - 0.7 倍：
      - 閘極小長方形的長寬也按比例縮放；
      - C 格加旋轉符號。
    - 漏電路徑：
      - 水龍頭重畫，原本像問號；
      - 閘極下方補一條薄通道帶。
    - FEOL：
      - 光阻改成不透明；
      - ⑥ 的退火記號加上「接著退火活化」；
      - PMOS 區的中心對齊兩道 STI 之間。
  - 不改：
    - HBM 第三種的中文是「無凸塊混合鍵合／大幅壓縮層間高度」，英文是 "Bumpless Cu-Cu Bonding／Eliminate inter-die gap height"。兩邊都逐字出自各自正文，差異在正文本身，屬 §3.3 正文校勘。
    - ch14 下排中文的斷行把「尺寸」拆成兩行等版面細節，屬低嚴重度，不改。
  - 修正後重新量測 7 張 × 中英：文字重疊與超出圖框 0 項。英文 FEOL 圖改用網站實際的圖說重拍。
- 已知限制：
  - 手機上沿用網站既有做法：圖框維持 600px 寬、可左右滑動。
  - ch11 FEOL 的圖說取自正文的圖註，只寫 6 步，沒有淺摻雜；圖已畫成正文的 7 步。要補就得改正文，屬 §3.3 正文校勘，需另外同意。
- 前後對照：`C:\Users\Sam\AI-Workspace\docs\semiconductor-knowledge-hub\visual-upgrade-plan-2026-11-02\batchC-2.20.0-before-after.png`（被取代的 6 張）、`batchC-2.20.0-new.png`（新增的 1 張）。
- 提交／發布狀態：已推送、已部署。
  - 2026-11-03 Sam 看過對照圖後回覆「合併並部署」。
  - 提交 `1d21be947e393a2139bc2ec6e5194e289b2944bf`，main 由 `bf4e460` 快轉。
  - 快轉後在 main 上重跑 `npm run verify` 與 `scripts/build-site.mjs`，都通過。
  - GitHub Pages run `41633389365` 的 `verify` 與 `deploy` 都成功。
- 發布後線上驗證（2026-11-03）：
  - 本次改到的 5 個網站檔案與提交內容逐位元組相同，加不加快取參數都一樣：`index.html`、`app.js`、`chapter-figures.js`、`data/section-diagrams.js`、`pictorials.js`。
  - 頁尾為 2.20.0；`revision-history.md`、`package.json`、`scripts/` 回應 404。
  - 瀏覽器檢查直接跑線上網站：ch11–ch14 × 中英 × 1440／390，共 16 頁，與 main `bf4e460` 快照比較。
    - 0 項問題，列印前收合區全部展開。
    - 圖數、收合區與頁高的變化與本機最終掃描完全一致。

## 2.19.0 · 2026-11-03 · B 批實物示意圖（ch04–ch10）

- 需求：Sam 推送 2.18.0 的發布紀錄後回覆「go」。依計畫 §5，下一步是 B 批；Sam 驗收後才發布。
- 範圍：計畫 B 批 P1 共 25 筆。扣掉第 0 階段（2.14.0）已改畫的 ch04 微影流程、ch06 濕蝕刻與乾蝕刻、ch08 碟化與侵蝕，剩 22 筆。ch05「薄膜要看哪些指標」的兩筆合成一張圖，共畫 21 張。正文一字不改，章節雜湊不變。
  - 新增 11 張：
    - ch04 四種微影異常；
    - ch05 薄膜堆疊、LPCVD 與 PECVD、磊晶；
    - ch06 電漿、蝕刻的五個指標；
    - ch08 為什麼要磨平；
    - ch09 四種污染；
    - ch10 從鋁到銅、五種金屬化異常、後段金屬層級（條例總覽）。
  - 取代 9 張方框圖：
    - ch04 CD 與 Overlay；
    - ch05 熱氧化；
    - ch05 薄膜指標（加入原本填窄溝的兩種長法）；
    - ch06 蝕刻轉印；
    - ch07 劑量與能量、熱預算；
    - ch08 假圖形；
    - ch09 交叉污染；
    - ch10 導線變細的兩個問題。
  - 改畫 1 張章節圖：ch10 雙大馬士革，由 5 個方框改成 7 格剖面。
- 修改：
  - `pictorials.js`：新增 20 個繪製函式，沿用 A 批的 `pictorial` 圖型與工具，另加尺寸線、引線、圈字母圖例與斜線光阻四個共用工具，沒有另建管線。
  - `chapter-figures.js`：改畫 `damascene`，高度 336。
  - 每張圖都照計畫附錄 A 的技術審查修正指示畫，例如：
    - Overlay 的導線沿 Y 方向、偏移沿 X 方向，偏移後明顯離開接觸點；短路小圖讓偏移的線碰到旁邊的接觸點；
    - 熱氧化不標數字，虛線上方的氧化層略厚於下方，新的矽介面低於原表面，氧氣與水蒸氣用「或」並列；
    - LPCVD 畫成熱壁管，PECVD 畫成平行板單片腔，兩邊都不標溫度；
    - 填窄溝的溝槽中段略寬，開口頂端不畫懸垂；
    - 蝕刻的 CD 變化畫成同一個特徵的光阻開口寬與蝕刻後溝槽寬；均勻度小圖是還沒蝕刻到停止層的兩個溝槽；
    - 假圖形以銅 CMP 為例，小方塊不和導線相連；
    - 鈉離子在閘極氧化層內畫上下箭頭；
    - 污染等級的檢查畫在 Load Port 上，兩區之間不畫實體門；
    - 雙大馬士革每格底部都有下層銅與覆蓋層，導通孔打穿覆蓋層，CMP 後阻障層只留在開口內；
    - 電遷移的空洞在電子流上游端；
    - 後段金屬局部層用兩種填色並列銅與鈷／釕，氣隙只畫在少數幾條線之間。
  - 兩張含數字的圖用「依正文數值繪製」標章並寫明出處：ch04 的「CD 偏大 2 nm」（正文現場用語，虛線輪廓誇大），以及 ch10 條例總覽的層號與節距（出自本段表格，層號、節距與材料依節點及廠商而異）。
  - ch10「後段金屬互連與無阻障金屬條例總覽」：2.15.0 時因為還沒有段首圖而沒收合，這次補上圖後依同一決定預設收合，文字與表格一字不變。
  - ch05、ch06 兩張指標圖的圖例只放名稱：五個指標的說明在圖下方的條列卡片已經有，圖內不重複。
  - `section-diagrams.js` 斷行：直式雙引號跟著緊鄰的字，不再把 `"consuming"` 的閉引號斷到下一行。
  - 測試：
    - `scripts/test-section-diagrams.mjs` 檢查雙引號不單獨落在行首或行尾。反向驗證：換回舊的斷行規則時測試失敗。
    - `scripts/test-chapter-figures.mjs` 加入 ch10 的圖種，並檢查雙大馬士革中英文七個步驟都畫出。
  - 版本 2.18.0 → 2.19.0：`package.json`、頁尾（`index.html`、`app.js` 中英文）、版本門禁。
- 能力對帳（被取代的 10 張圖）：

  | 能力 | 舊版基準 | 新版結果 | 判定 |
  | --- | --- | --- | --- |
  | 9 張方框圖的文字 | 舊圖的標題、項目與註記 | 意思全部保留，改用正文原句；舊圖改寫時省略的限定語補回，例如 ch04「在先進製程中」、ch06「微影完成後」、ch09「跑進電晶體所在的區域」 | 經驗證的等價替換 |
  | ch05 熱氧化、ch09 交叉污染的節點圖示（2.17.0） | 6 個節點圖示 | 方框圖整張改成實物示意，圖示由爐管、氣體分子、晶圓盒與 Load Port 取代 | 已批准的取代（§10.1 第 4 項） |
  | ch08 假圖形「不補假圖形」分支 | 方框標籤 | 改由左側俯視圖與剖面呈現，配正文「密度不均勻，就會磨得一邊高一邊低」 | 經驗證的等價替換 |
  | ch10 雙大馬士革 | 挖洞、阻障層、電鍍、CMP、覆蓋層 5 個方框 | 7 格剖面涵蓋原本 5 步，補上正文的鋪絕緣層與退火 | 原樣保留並擴充 |
  | 其他所有段落圖與章節圖 | main `3f900ba` 的輸出 | B 批以外 298 張段落圖（中英）與 56 張章節圖逐字相同 | 原樣保留 |

- 驗證（本機 Windows、node 24、Edge）：
  - `npm run verify` 結束碼 0；`scripts/build-site.mjs` 通過。
  - 21 張圖 × 中英：在瀏覽器量測文字互相重疊與超出圖框，0 項，並逐張看過截圖。
  - ch04–ch10 × 中英 × 1440／390，與 main `3f900ba` 快照同條件比較，共 28 頁。
    - 沒有頁面錯誤、主控台錯誤、水平溢位；
    - h2、說明框、站點橫幅、工程物件數量都不變；
    - 收合區只有 ch10 多一個（條例總覽，見上）；
    - 列印前收合區全部展開；
    - 圖數：ch04 +1、ch05 +3、ch06 +2、ch08 +1、ch09 +1、ch10 +3；
    - 頁高 −0.1% 到 +15.5%，ch05 最多；ch10 因條例總覽收合，手機版與原本相近（中文 −0.1%，英文 +0.3%）。
    - 以上為審查修正後的最終狀態，修正前後各掃一次，結果相同。
- 獨立審查：同模型、隔離上下文（同供應商，不是作者自審），兩位分看 ch04–ch06 與 ch07–ch10。只提供圖、正文、提案與先前的技術修正要求，不附作者結論。兩位都沒有找到高嚴重度的錯誤；中 16 項、低約 40 項，逐條對照程式碼後的處置：
  - 修正（ch04–ch06）：
    - Overlay 的短路小圖原本整條導線移到旁邊的接觸點，同時變成斷路。改成旁邊的接觸點靠近，偏移的導線同時壓到兩個接觸點。
    - 薄膜堆疊：
      - 多晶矽閘極下補一層閘極絕緣層；
      - 氮化矽外框改用輔助製程的粉紅，表示它同時是蝕刻停止層；
      - 導電圖例分成金屬、多晶矽兩色；
      - 硬遮罩小圖的光阻改成斜線，不和銅混淆；
      - 圖說補「非特定製程」。
    - PECVD 小圖的薄膜原本和金屬之間留白縫，像空洞，改成貼住金屬。
    - 磊晶的矽／矽鍺疊層改成最下層是矽鍺，矽不直接疊在矽基板上。
    - 薄膜指標：
      - 補回舊圖說「常見混淆」的意思，用正文「覆蓋均勻不一定是好事」；
      - 階梯覆蓋標出頂部、側壁、底部三處厚度；
      - 應力補上薄膜剝落。
    - 蝕刻轉印：兩條引線原本指進基板，改成落在受保護的材料與被去除的開口內。
    - 電漿：
      - 補上沒有帶電的氣體分子，原子團多於離子；
      - 放大框包住底下的說明；
      - 原子團集中在溝底。
    - 蝕刻指標：
      - 補正文「對光阻的選擇比」「對下層材料的選擇比」；
      - 光阻加蝕刻前厚度的虛線，停止層在溝底被吃掉一點；
      - 左壁加往內縮的虛線；
      - 英文「After etching」移到溝底右側，不壓到側壁。
    - 熱氧化：中文介面句補上主詞「氧化層」。
  - 修正（ch07–ch10）：
    - 從鋁到銅：
      - 銅列補第三格「磨平後銅只留在溝內」。正文的磨平在下一段，所以不加標籤，圖說註明細節見下一段；
      - 光阻改成斜線，原本和銅幾乎同色；
      - 打叉旁改用正文原句「銅有一個大問題：很難用乾蝕刻挖出圖形」。
    - 為什麼要磨平：
      - 虛線帶標上「焦距範圍」；
      - 多餘的銅加磨除位置的虛線；
      - 三層薄膜的起伏改成等幅（整片薄膜不會放大高低差）。
    - 後段金屬層級：
      - 數值出處補「局部層的三種材料依製程擇用」，局部層三組之間加虛線；
      - 鈷與釕分開圖例，只有釕標無阻障層；
      - 凸塊照正文寫成「CoWoS 微凸塊或 C4 覆晶凸塊」；
      - 氣隙的引線改走兩排線之間，不穿過銅線。
    - 雙大馬士革：
      - 補上 ⑦ 回到 ① 的循環箭頭與正文「每一層金屬都重複這個流程」；
      - 層序改成貼著絕緣層的是阻障層、往內才是晶種層，晶種層只畫在 ③；
      - 下層銅補上阻障層；
      - 「導通孔」加引線。
    - 其他：
      - 四種污染：鈉離子往矽介面的箭頭較長，加引線；
      - 熱預算：擴散內外對稱，並疊上前一格的虛線輪廓；
      - 劑量與能量：中文定義不把「打進」拆成兩行，高能量的分布略寬；
      - 交叉污染：補回原句的主語「銅製程使用的機台、晶圓盒，甚至鑷子和手套」；
      - 導通孔不通：殘留物改成平頂，不再像另一個空洞。
    - 英文標籤句首改大寫，接在句中的片段維持小寫（比對正文不分大小寫）。
  - 不改：
    - 「例・誇大」不寫在圖內：圖內文字必須逐字出自正文，這句改寫在數值出處說明裡。
    - 下列標示不加，因為本段正文沒有這些詞：
      - 「基板」；
      - 「不補假圖形」，改由左欄俯視圖與剖面呈現；
      - 「見第 12 章」，而且含數字。
    - 失焦卡不另標吸盤與晶圓：修正指示要求卡片只放名稱、小圖與一句結果。
    - CD 變化取蝕刻後的溝底寬：斜壁造成的 CD 變化是常見情形，與輪廓分開標示。
    - 污染圖不另列影響：表格已完整顯示，圖只對應來源。
    - 低嚴重度的細節不改，包括接觸點比導線寬、爐管內的水蒸氣分子、PI／PBO 與 UBM 標示、低介電質的孔、小丘說明。
  - 修正後重新量測 21 張 × 中英：文字重疊與超出圖框 0 項。
- 已知限制：
  - 手機上沿用網站既有做法：圖框維持 600px 寬、可左右滑動。後段金屬層級在 390 寬時，右側的層名與數值要滑動才看得到，沒有另做窄版排法。
  - ch10 雙大馬士革的圖說取自正文的圖註，只寫 5 步（挖洞 → 阻障層 → 電鍍 → CMP → 覆蓋層）；圖已畫成正文的 7 步。圖說要改就得改正文，屬 §3.3 正文校勘，需另外同意。
- 前後對照：`C:\Users\Sam\AI-Workspace\docs\semiconductor-knowledge-hub\visual-upgrade-plan-2026-11-02\batchB-2.19.0-before-after.png`（被取代的 10 張）、`batchB-2.19.0-new.png`（新增的 11 張）。
- 提交／發布狀態：已推送、已部署。
  - 2026-11-03 Sam 看過對照圖後回覆「合併並部署」。
  - 提交 `74da1855d760c58a2c37e05bb4776253cc88fe32`，main 由 `3f900ba` 快轉。
  - 快轉後在 main 上重跑 `npm run verify` 與 `scripts/build-site.mjs`，都通過。
  - GitHub Pages run `41625827405` 的 `verify` 與 `deploy` 都成功。
- 發布後線上驗證（2026-11-03）：
  - 本次改到的 6 個網站檔案與提交內容逐位元組相同，加不加快取參數都一樣：`index.html`、`app.js`、`chapter-figures.js`、`data/section-diagrams.js`、`pictorials.js`、`section-diagrams.js`。
  - 頁尾為 2.19.0；`revision-history.md`、`package.json`、`scripts/` 回應 404。
  - 瀏覽器檢查直接跑線上網站：ch04–ch10 × 中英 × 1440／390，共 28 頁，與 main `3f900ba` 快照比較。
    - 沒有頁面錯誤、主控台錯誤、水平溢位；列印前收合區全部展開。
    - 圖數、收合區與頁高都與本機最終掃描一致，只有 ch06 中文 1440 的頁高第一次量到 13259，本機是 13400。
    - 改成在 0.3、1.2、4.2 秒各量一次：線上與本機都是 13400。差異來自掃描當下線上還沒排好版，網站本身沒有差異。

## 2.18.0 · 2026-11-03 · A 批實物示意圖（ch00–ch03，第 2 階段試行）

- 需求：同一句「同意照建議執行」。依計畫 §5，第 2 階段每批一個版本，從 A 批試行；Sam 驗收後才發布。
- 範圍：計畫 A 批 13 筆 P1，扣掉第 0 階段已改畫的 MOSFET，剩 12 筆；其中兩筆合成一張圖，共畫 12 張。正文一字不改，章節雜湊不變。
  - 新增 5 張：
    - ch00 晶片分工地圖；
    - ch01 無塵室（每立方英尺微粒對照＋迷你環境，P003 與 P004 合成一張）；
    - ch01 單片式與批次式機台；
    - ch01 八種職務；
    - ch03 晶圓尺寸。
  - 取代 5 張方框圖：
    - ch02 摻雜；
    - ch02 P 井與 N 井；
    - ch03 從沙子到多晶矽（保留原本的純化流程，加上多晶與單晶的原子排列）；
    - ch03 晶棒到晶圓六步；
    - ch03 特殊晶圓。
  - 改畫 2 張章節圖：ch01 晶圓廠三層剖面；天車、倉儲與 Load Port。
- 修改：
  - 新增 `pictorials.js`：10 個繪製函式，經 `section-diagrams.js` 新的 `pictorial` 圖型呼叫。規格仍放在 `data/section-diagrams.js`，圖內文字一律取自規格的 `labels`。斷行與圖示工具由 `section-diagrams.js` 傳入，沒有另建一條管線。
  - `chapter-figures.js`：
    - 改畫 `fabSection` 與 `oht`。
    - `frame()` 新增「依正文數值繪製」標章，用於含數字的圖，圖說另外寫明數值出處（計畫 §10.1 第 5 項，2026-11-03 核可）。
  - 每張圖都照計畫附錄 A 的技術審查修正指示畫，例如：
    - IDM 括號只跨設計與製造，供應商的箭頭只指向製造段；
    - 三層剖面不用跨三層的括號，改由上下兩層各一個箭頭指向中層；
    - 迷你環境只用兩級配色，晶圓經過的地方用同一個深色；
    - FOUP 寫成「裝滿的 FOUP 大約有八公斤重」，晶圓水平疊放，前門朝向機台；
    - 職務改用圈字母加下方圖例；
    - 摻雜每條鍵畫兩個電子點，並在圖說註明雜質比例未按實際；
    - P 井／N 井的離子箭頭畫滿整個寬度，被光阻擋住的一側停在光阻內，源汲極顏色與 N／P 圖例一致；
    - 晶圓尺寸四個圓的直徑按同一比例；
    - 特殊晶圓保留各層的相對厚薄，磊晶層與基板同色系加交界線。
  - 左右配置：NMOS／P 井在左、PMOS／N 井在右。C 批改畫第 11 章 FEOL 圖時沿用。
  - 「一段一張圖」的測試契約不變：
    - ch01 無塵室的兩筆提案合成一張圖；
    - ch03「從沙子到高純度多晶矽」已有流程圖，改畫成一張圖，保留原本 6 個步驟與註記。
  - `scripts/test-section-diagrams.mjs` 加入 `pictorial` 圖型的檢查：
    - 每個標籤都要畫進圖中；
    - 標籤要逐字出自該段正文（含說明框）。沿用被取代方框圖的標籤要標明 `from: 'figure'`，共 29 個；
    - 只有標明 `sourcedNumbers` 的圖可以有數字，每個數字都要出現在該段正文；
    - 有數字的圖必須用新標章並寫明出處；
    - 繪製函式要存在，標籤 key 不得重複。

    反向驗證：把標籤改成正文沒有的字，或在沒有數值出處的圖加數字，測試都會失敗。
  - 版本 2.17.0 → 2.18.0：`package.json`、頁尾（`index.html`、`app.js` 中英文）、版本門禁。
- 能力對帳（被取代的 7 張圖）：

  | 能力 | 舊版基準 | 新版結果 | 判定 |
  | --- | --- | --- | --- |
  | ch02 摻雜、ch03 從沙子到多晶矽、ch03 晶棒到晶圓的文字 | 舊方框圖的步驟與註記 | 中英文 72 段全部逐字保留 | 原樣保留 |
  | ch02 P 井與 N 井 | 「做在 P 型區域（P 井）」等 | 圖上直接畫出 NMOS 在「P 型區域（P 井）」內；英文開關條件改用正文原句 | 經驗證的等價替換 |
  | ch03 特殊晶圓 | 「新長的單晶矽品質更好」 | 改成磊晶層的引線標籤「品質更好的單晶矽」，其餘逐字保留 | 經驗證的等價替換 |
  | ch01 三層剖面、天車 | 上中下三層與 FOUP、Load Port 的標籤 | 都保留，另加正文的說明 | 原樣保留並擴充 |

- 驗證（本機 Windows、node 24、Edge）：
  - `npm run verify` 結束碼 0；`scripts/build-site.mjs` 通過。
  - 12 張圖 × 中英：在瀏覽器量測文字互相重疊與超出圖框，0 項，並逐張看過截圖。英文天車圖原本有兩行標籤超出右邊界，已改成分行。
  - ch00–ch03 × 中英 × 1440／390，與 main 快照同條件比較，共 16 頁。
    - 沒有頁面錯誤、主控台錯誤、水平溢位；
    - h2、說明框、站點橫幅、工程物件與收合區數量都不變；
    - 列印前收合區全部展開；
    - 圖數：ch00 +1、ch01 +3、ch03 +1；
    - 頁高 +1.1% 到 +13.5%，ch01 最多。
- 獨立審查：同模型、隔離上下文（同供應商，不是作者自審）。只提供圖、正文、提案與先前的技術修正要求，不附作者結論。逐條對照程式碼後的處置：
  - 修正：
    - 分工地圖：往封測的箭頭原本只從 IDM 廠房出發，讀起來像代工廠的晶圓沒有下一站（高）。改成兩座廠房下方匯合後指向封測。
    - 分工地圖：IDM 的說明補回正文的「主要」；IDM 括號下的設計段加一個 IDM 標記；供應商帶裡的機台改用爐管圖示。
    - 天車圖：圖內有正文的「八公斤」，標章卻寫「沒有量測值」，與 §10.1 第 5 項衝突。改用「依正文數值繪製」標章並寫明出處，同時補上正文的「一盒最多 25 片」。
    - 天車圖的版面：軌道延伸到倉儲上方；倉儲層板不再壓到 FOUP；吊掛的 FOUP 不壓到落點框；Load Port 引線指到平台；機台加上標示。
    - 三層剖面：機台頂上沒有標示的方塊改成放在機台前方平台上的晶圓盒（FOUP 不會放在機台頂部）；下層補上正文的「支援上面的機台」。
    - 職務圖：補上時鐘與「全年無休」，用國字、不帶數字；圖例改成單欄，手機不用左右滑動；E、C 兩個字母移開，不再像在標括號或網路線。
    - CMOS：步驟 B 原本有一支離子箭頭落在井外的矽上。井改成涵蓋整個沒被光阻擋住的一側，箭頭離光阻邊緣至少 6px；NMOS／PMOS 字樣移到閘極上方。
    - 從沙子到多晶矽：
      - 拿掉「這層是 Poly」。這句是名詞卡「現場用法」，指晶片裡的一層薄膜，放在原料旁邊會誤導。
      - 「很純但原子排列雜亂」與圖上晶粒內整齊的排列互相矛盾，改用正文原句「雖然很純，但原子的排列方向是雜亂的一小塊一小塊」。
    - 晶圓尺寸：拿掉三個圓的定位缺口（正文沒有，150 mm 實務上也常用平邊）；2.25 倍的標籤貼到弧形箭頭上方；圖說補上 450 mm。
    - 其他：
      - 純矽的中心原子不再加粗；
      - 摻雜圖說註明「平面鍵結簡化示意，實際晶格是立體的」；
      - 研磨與倒角的左端改用斷線，不會看成只磨一邊；
      - 單片式腔體裡沒有標示的虛線與爐管兩側的加熱線拿掉，兩組往中間靠攏；
      - 迷你環境的晶圓盒畫出朝機台的門；
      - 英文標籤的大小寫與單複數統一（仍逐字取自正文，比對不分大小寫）。
  - 不同意：摻雜圖的「四／五／三個電子」是正文出現的計數，沒有用阿拉伯數字，也不是量測值，不算違反數字規則。
  - 不改：
    - 「A 在第一台、B 在第二台」可能讓人以為各管一台。圖例已經說明職務，不改。
    - 手機要左右滑動才看到圖的右半部，屬網站既有做法，列在已知限制。
  - 修正後重新量測 12 張 × 中英：文字重疊與超出圖框 0 項。沿用被取代方框圖的標籤從 29 個降為 27 個。
- 全站瀏覽器檢查（Sam 2026-11-03 同意後執行；涵蓋 2.17.0 與審查修正，以及本版最終狀態）：
  - 範圍：28 頁（25 章＋3 附錄）× 中英 × 1440／390，共 112 頁，與 main `0a8fab1` 快照同條件比較。
  - 結果：0 項問題。
    - 沒有頁面錯誤、主控台錯誤、水平溢位；
    - h2、說明框、站點橫幅、工程物件與收合區數量全部不變；
    - 1440 寬觸發列印前事件後，56 頁的收合區全部展開；
    - 頁尾為 2.18.0。
  - 變化：
    - 圖數：ch00 +1、ch01 +3、ch03 +1；
    - 頁高：ch00–ch03 +1.1% 到 +14.9%，其他頁面只有節點圖示帶來的 +0.1% 到 +0.6%。
- 已知限制：
  - 手機上沿用網站既有做法：圖框維持 600px 寬、可左右滑動，沒有改成上下排列。
  - 3 處外部數值疑點（7nm／2nm 的 CPP 等）屬 C、D 批，本批沒有用到。
- 提交／發布狀態：已推送、已部署。
  - 2026-11-03 Sam 看過對照圖後回覆「合併並部署」。
  - 提交 `4107cfc10655d81c47e9121ff9d431fad8d80ec2`，連同其下的 2.17.0 `00fddaa` 與審查修正 `0445420`。main 由 `0a8fab1` 快轉。
  - 快轉後在 main 上重跑 `npm run verify` 與 `scripts/build-site.mjs`，都通過。
  - GitHub Pages run `41572470600` 的 `verify` 與 `deploy` 都成功。
- 發布後線上驗證（2026-11-03）：
  - 本次改到的 12 個網站檔案與提交內容逐位元組相同，加不加快取參數都一樣：`index.html`、`app.js`、`chapter-figures.js`、`data/icon-map.js`、`data/section-diagrams.js`、`design-system.css`、`fab-flow-diagram.js`、`icons.js`、`pictorials.js`、`route-chrome.js`、`scenario-explorer.js`、`section-diagrams.js`。
  - 頁尾為 2.18.0；`revision-history.md`、`package.json`、`scripts/` 回應 404。
  - 瀏覽器檢查直接跑線上網站：ch00、ch01、ch02、ch03、ch05、ch07、ch11、ch14、ch18、附錄 A × 中英 × 1440／390，共 40 頁。
    - 與發布前的 main 快照比較，0 項問題。
    - 各項數量與頁高都與本機最終掃描一致（40／40）。
    - 列印前收合區全部展開。
  - 介面截圖直接跑線上網站：首頁、ch05、附錄 A、第 2 部、四個情境 × 中英 × 1440／390，共 32 個畫面，沒有溢位或頁面錯誤。
    - 只有 ch05 中文 1440 的章節標頭第一次量到 129px，本機是 151px。
    - 改成在 0.3、1.2、4.2 秒各量一次：線上是 129／151／151，本機一律 151。差異來自線上載入較慢、量的時候還沒排好版，網站本身沒有差異。

## 2.17.0 · 2026-11-03 · 介面圖示、方框圖節點圖示與術語卡片入口（第 1 階段收尾）

- 需求：2026-11-03 Sam 回覆「同意照建議執行」，依計畫順序完成第 1 階段剩下兩項（計畫 §4 第 4、5 項），並依 §10.1 第 6 項的建議處理術語附錄。
- 範圍：只加圖示與一個連結，正文與圖內文字一字不改；章節雜湊不變。
- 修改：
  - `icons.js`：新增 57 個圖示，共 143 個（含審查後的修正，見下方「獨立審查」）。
    - 章節、各部與狀態：28 個，例如晶棒、爐管、微影、蝕刻、佈植、清洗、導線、GAA、量尺、顯微鏡、浴缸曲線、系統網路、韌體，以及八個部圖示、星號、勾號、左右箭頭。
    - 方框圖節點：26 個，例如能隙、多重臨界電壓、SOI、濺鍍、電漿、低溫、深孔、疊對偏移、微凸塊、閥門、停止、放大鏡、熔絲、鎖。
    - 新增 `iconAt()`，把圖示畫進段落示意圖 SVG。筆畫屬性直接寫在圖上，不依賴頁面 CSS，單獨複製圖時也完整。
  - `data/icon-map.js`：新增章節、各部、十二站、情境與流程節點的對應表。
    - `data/fab-flow.js` 有雜湊鎖，`data/scenario-paths.js` 有既有契約，所以都不改，對應表另放這裡。
    - 熱氧化與薄膜沉積同在第 5 章，十二站依站號各用自己的圖示。
  - 介面圖示（`app.js`、`fab-flow-diagram.js`、`route-chrome.js`、`scenario-explorer.js`、`design-system.css`）：
    - 首頁十二站：站號在上、站點圖示在下，疊在左欄，站名寬度不變。詳情框左側放同一圖示的大尺寸版。
    - 首頁各部卡：左側放部圖示，右上角放該部各章圖示，與「N 章」同一列。
    - 側欄：部標題與每一章加圖示。⚡ ★ ✓ 狀態字元改成 SVG，保留 `title`，並補上 `role="img"` 與 `aria-label`。
    - 章節標頭：部別膠囊加部圖示，H1 左側加章節圖示；手機版縮小，仍在同一列。
    - 上一章／下一章：加方向箭頭與章節圖示。640px 以下不放章節圖示，避免章名多折行。
    - 各部頁：章節卡加章節圖示。
    - 情境探索：5 張情境卡原本右上角是代表圖型種類的符號字元（◎ ▤ ◇ ▱ ⇄），改成主題圖示；圖型種類仍由卡片文字說明。流程節點標題左側加圖示，節點之間的「→」字元改成 SVG 箭頭。
    - 所有介面圖示都是裝飾（`aria-hidden`），用 `currentColor` 與 `--semi-*` token，黃光主題會跟著換色。列印時隱藏標頭與翻頁的圖示。
  - 方框圖節點圖示（`section-diagrams.js`、`data/section-diagrams.js`）：
    - 計畫評為「加圖示即可」的 31 張，加上 node-icons 提案，合計 35 張段落示意圖、154 個節點：
      - 流程、循環、分支的節點：圖示放在方框左側；
      - 對照圖：在欄標題或條目上加圖示，條目的圖示取代原本的項目圓點。
    - 規格只多了 `icon` 欄位。已用程式確認拿掉 `icon` 後與原規格完全相同。
    - 附錄 A「定量物理定律與跨章節異常診斷速查」左右兩欄逐列對應，同一列用同一圖示，讀者不必再數第幾列。
    - 第 7 章「佈植機怎麼運作」是 `chapter-figures.js` 的章節圖，不是段落示意圖。這張的五段小圖像提案沒有做，留到改畫章節圖時處理。
  - 術語附錄（§10.1 第 6 項，依建議）：附錄 A 維持表格，標頭下方加一個前往既有 `#glossary` 卡片頁的入口，說明可用中文、英文或縮寫篩選。不另做一份卡片牆。
  - 測試：
    - 新增 `scripts/test-ui-icons.mjs`，並納入 `npm run verify`。它檢查四件事：
      - 28 章、8 部、12 站、5 個情境與 25 個流程節點都對到存在的圖示；
      - 圖示沒有寫死顏色；
      - 翻頁卡拿掉圖示後文字不變；
      - 側欄不再留狀態字元。
    - `scripts/test-section-diagrams.mjs`：新增「節點圖示名稱必須存在」的檢查。節點圖示是巢狀 SVG，圖與圖說原本用第一個 `</svg>` 切開，現在改用最外層的 `</svg>`。檢查項目沒有減少。
    - 反向驗證：把章節圖示改成不存在的名稱，或讓渲染器畫不存在的圖示，兩個測試都會失敗。
  - 版本 2.16.0 → 2.17.0：`package.json`、頁尾（`index.html`、`app.js` 中英文）、版本門禁 `scripts/verify-extended-features.mjs`。
- 驗證（本機 Windows、node 24、Edge）：
  - `npm run verify` 結束碼 0。
  - 介面同條件對照：與 main `0a8fab1` 快照比較，涵蓋首頁、ch05、附錄 A、第 2 部、四個情境 × 中英 × 1440／390，共 32 個畫面。
    - 沒有水平溢位，沒有頁面錯誤。
    - 首頁十二站最初的版本把站名擠成每行兩三個字，(CoWoS/SoIC) 被裁切。改成上面的疊放排法後，十二站區塊高度只多 +0.5% 到 +3.1%。
    - 各部卡與各部頁的高度增加 +1.9% 到 +13.1%，原因是文字欄讓出圖示位置後多折一行。
    - 情境流程最多 +24px：桌機六個節點並排時，標題多折一行。
    - 章節標頭高度不變。
  - 方框圖：35 張 × 中英，在瀏覽器量測文字與圖示重疊、文字超出方框、圖示超出圖框，結果 0 項，並看過截圖。
    - 15 張變高 6–28px，70 張合計 +1.6%。
  - 54 個新圖示另以 16、24、48px 總表目視檢查；爐管與深孔重畫過一次。
- 獨立審查：同模型、隔離上下文、只看產物與契約（同供應商，不是作者自審）。審查者回報高 1、中 7、低 7。逐條對照程式碼後的處置：
  - 修正：
    - 第 5 章 PVD「飛到晶圓上」原本借用佈植的「穿透深度」圖示，等於把沉積畫成穿透（高）。新增 `deposit`：箭頭停在表面、上方多一層膜。
    - 「法拉第與曲率加速超填」原本用同章「階梯覆蓋」的保形圖示，改成新增的 `fill-up`（由孔底往上填）。
    - 「STI 凹陷」原本用凸起的圖示，改成凹陷輪廓 `profile`。
    - 「名稱相同」原本配 ≠，改成新增的 `tag`。
    - 退火的「晶格修復」原本與同章英文版的 Dose 共用圖示，改成新增的 `lattice`。
    - 「去光阻」改用既有的電漿圖示，情境「暫停與圈定範圍」改用停止圖示。
    - 第 6 部原本的圖示是通用的「登出」造型，改成新增的 `beyond`。
    - 側欄章節圖示與各部卡的章節圖示列原本寫死 `#64748b`，黃光主題下不換色，改用 `--text-muted`。
    - 首頁十二站的圖示改用與站號相同的青綠色，避免同一個按鈕在黃光主題下出現兩套顏色。
    - 各部卡的章節圖示列在 375px 以下會壓到「N 章」。420px 以下改放回正常排版、排在說明下方；320、360px 實測不再重疊。
    - 首頁原本的 `gap` 蓋掉新設的列距，已修正。
    - 手機詳情框原本用 float，摘要第一行被擠成縮排。改成「圖示＋站名」一列、摘要佔滿整行。
    - 對應表漏了某章時，`icon()` 原本會丟錯，整個畫面無法渲染。現在改成只少一個圖示；不存在的名稱仍然丟錯，由測試攔下。
  - 不改：
    - 小尺寸下格狀圖示相似（低）。
    - 英文翻頁卡加箭頭後多 17px（低）。
    - 其餘「只畫出節點一半意思」的近似圖示，審查者也認定不算錯。
    - 深色配色模式是既有問題，已列在計畫 §10.3。
  - `flame`、`door` 兩個圖示不再使用，已刪除。目前共 143 個圖示。
- 已知限制：
  - 全站 112 頁瀏覽器檢查與 2.18.0 一起跑（結果見 2.18.0 條目）；2.17.0 單獨的狀態沒有另跑全站。
  - 計畫列為 P3 的首頁主按鈕、情境統計列、「本章重點」標題圖示不在 §4 範圍，沒有做。
- 提交／發布狀態：已推送、已部署。提交 `00fddaa` 與審查修正 `0445420`，與 2.18.0 一起由 main `0a8fab1` 快轉到 `4107cfc`；GitHub Pages run `41572470600` 成功。線上驗證見 2.18.0 條目。

## 2.16.0 · 2026-11-03 · 說明框與條列改成圖示卡片（全站）

- 需求：2026-11-03 Sam 看過 ch05、ch13、ch21 樣板（見下一則）後決定「直接擴到全站」。
- 範圍：25 章與 3 個附錄的說明框、正文「粗體標籤：說明」條列、晶圓位置。計畫第 1 階段另外兩項尚未做樣板，不在本版：
  - 首頁、側欄、章節標頭的介面圖示；
  - 既有方框圖加圖示。
- 修改：
  - `content-cards.js`：拿掉樣板章限制，所有章節都套用卡片轉換。`cardify` 不再需要章節參數。
  - `icons.js`：新增 56 個圖示，共 86 個，全站 55 組正文條列（中英合計）都有語意圖示，沒有使用序號。
    - ch01 樓層與 ch10 金屬層同樣叫「上層／中層／下層」，改用不指定內容的層級圖示。
    - MOSFET 各部位與層級圖示的填色加深，20px 時也分得出被標示的部分。
  - `data/icon-map.js`：補上各章條列標籤的對應，中英文分開列。
    - 有 3 組條列只在英文版是「粗體標籤：說明」格式：ch07 Dose／Energy、ch08 研磨機台四件、ch16 三種良率。
    - 中文版這 3 處原本就不是這個格式，所以只有英文版改成圖示卡格。
  - `scripts/test-content-cards.mjs` 改為檢查全站：
    - 拿掉卡片標記後文字逐字相同；
    - 說明框內的 emoji 只留在視覺隱藏處；
    - 每一格都有圖示；
    - 正文所有 2–6 項的粗體標籤條列都轉成圖示卡格；
    - 25 章中英各一個站點步進條；
    - 對應表用到的圖示都存在。

    結果：202 張卡、908 格、55 組圖示條列、50 個站點步進條。

    原本「畫面上不得有 emoji」的檢查範圍是整頁，會誤判 ch00 正文中提到「📍 晶圓位置」的句子，已改為只檢查說明框內。
  - 版本 2.15.1 → 2.16.0：`package.json`、頁尾（`index.html`、`app.js` 中英文）與版本門禁 `scripts/verify-extended-features.mjs`。
- 驗證（本機 Windows、node 24、Edge）：
  - `npm run verify` 結束碼 0；`scripts/build-site.mjs` 通過。
  - 抽查 9 章（ch00、ch01、ch02、ch06、ch10、ch16、ch20、ch22、ch23）× 中英 × 1440／390，共 36 頁，與 main `791db7b` 快照同條件比較，0 項問題：
    - 說明框數量與站點橫幅去重不變；
    - 沒有水平溢位，沒有頁面錯誤；
    - 說明框高度 −9.0% 到 +2.6%，整章高度 −1.1% 到 +0.5%。
  - 加上樣板階段的 ch05、ch13、ch21，共 12 章看過畫面；86 個圖示另以 20px 與 28px 總表目視檢查。
- 已知限制：
  - 沒有跑全站 112 頁瀏覽器檢查，完整掃描需另外取得同意。附錄沒有說明框與粗體標籤條列，所以畫面沒有變化。
  - 兩、三項的短條列在桌機比原本高。樣板量到 +12% 到 +56%，絕對值多 8–69px，整章高度沒有增加。
  - 說明框底色仍是原本寫死的顏色，黃光主題下只有圖示換色。
- 提交／發布狀態：已推送、已部署。提交 `d027848a79cab36fb0f222d2616cf798a51ea2af`（含其下的樣板提交 `9da3d87`），main 由 `791db7b` 快轉；GitHub Pages run `41500239358` 的 `verify` 與 `deploy` 都成功。
- 發布後線上驗證（2026-11-03）：
  - 以下 6 個網站檔案與提交內容逐位元組相同，加不加快取參數都一樣：`index.html`、`app.js`、`content-cards.js`、`icons.js`、`data/icon-map.js`、`design-system.css`。
  - 頁尾為 2.16.0；`revision-history.md`、`package.json`、`scripts/` 回應 404。
  - 同一套抽查直接跑線上網站：ch00、ch01、ch02、ch05、ch10、ch13、ch21、ch23 × 中英 × 1440／390，共 32 頁，與發布前的 main 快照比較，0 項問題。
    - 卡片與圖示條列都有出現；
    - 說明框數量與站點橫幅去重不變；
    - 整章高度 −2.7% 到 +0.4%；
    - 沒有水平溢位，沒有頁面錯誤。

## 未發布樣板 · 2026-11-03 · 第 1 階段圖示與卡片（ch05、ch13、ch21，待 Sam 驗收）

- 需求：依《視覺升級計畫》第 1 階段，先做 2–3 章樣板給 Sam 驗收，通過後才擴到全站並出 2.16.0。Sam 已於 2026-11-03 決定說明框的 emoji 與標籤後冒號改為視覺隱藏。本樣板不改版本號。
- 修改：
  - 新增 `icons.js`：自製 inline SVG 圖示，24 格線、單色 `currentColor`，與頁首既有圖示同一畫法，不引入外部套件。目前 30 個：
    - 說明框 3 個；
    - 名詞卡與 Know-how 固定標籤 9 個；
    - 樣板 3 章正文條列 18 個。
  - 新增 `data/icon-map.js`：條列標籤對應圖示。正文條列只要有一個標籤查不到圖示，整組改用序號，不用通用圓點湊數。
  - 新增 `content-cards.js`：字串層轉換，接在既有渲染管線 `insertSectionDiagrams` 之後，只對 `CARD_CHAPTERS`（ch05、ch13、ch21）生效。
    - Know-how 排成「情境 → 做法 → 為什麼 → 沒做會怎樣」一列，相關章節放最後；名詞卡排成兩欄四格。
    - 正文「粗體標籤：說明」條列（2–6 項）改成圖示卡格。
    - 晶圓位置的前一站、本章、下一站加上晶圓圖示。
    - 只加 class、圖示與包裝 span，文字一字不改；emoji 與冒號包進既有的 `.visually-hidden`。
    - 卡片標題沿用原本的 `<p><strong>`，不改成 h3，所以文件大綱與術語連結位置不變。
  - `app.js`：章節渲染管線在段落示意圖之後接上 `cardify`。
  - `design-system.css`：
    - 新增卡片、圖示條列與站點步進條樣式，顏色用 `--semi-*` token，黃光主題會自動換色。
    - 卡片與圖示條列放寬到內容區寬度，不受正文 72ch 行寬限制。
    - 手機（640px 以下）改成左側一欄圖示的緊湊列，不畫格框，標籤與說明同一行。
  - 測試：新增 `scripts/test-content-cards.mjs` 並加入 `npm run verify`，檢查：
    - 拿掉卡片標記後文字與原文逐字相同；
    - 畫面上不再有說明框 emoji；
    - 每一格都有語意圖示；
    - 晶圓位置文字不變；
    - 樣板以外的章節輸出完全不變。
- 驗證（本機 Windows、node 24、Edge）：
  - `npm run verify` 結束碼 0；`scripts/build-site.mjs` 通過（191 個檔案、145 個相對參照）。
  - 同條件前後量測，對照 2.15.1 快照，3 章 × 中英 × 1440／390：
    - 說明框高度：桌機 −2% 到 −6%；手機 −3% 到 +1.2%。
    - 正文圖示條列：12 組中 9 組在 +10% 以內。超出的是兩、三項的短條列，ch13 中英、ch21 中英在桌機，ch13 英文在手機：+12% 到 +56%，絕對值多 8–69px。
    - 整章高度在 −0.6% 到 +0.5% 之間。
    - 沒有水平溢位，沒有頁面錯誤。
  - 晶圓位置與上方站點橫幅只呈現一次，與 2.15.1 相同；非樣板章 ch07 沒有任何卡片。
  - 黃光主題下圖示改為琥珀棕色。
  - 前後對照截圖：`C:\Users\Sam\AI-Workspace\docs\semiconductor-knowledge-hub\visual-upgrade-plan-2026-11-02\phase1-sample-before-after.png`。
- 已知限制：
  - 只套用 3 章，其餘 22 章與 3 個附錄要等 Sam 驗收後才擴充；擴充時要補齊其他章正文條列的圖示對應。
  - 首頁、側欄、章節標頭的介面圖示還沒做。
  - 說明框底色仍是原本寫死的淺藍、淺黃，黃光主題下沒有跟著換。
- 提交／發布狀態：本機已提交於分支 `feat/phase1-sample`。Sam 驗收後於 2.16.0 擴到全站，與 2.16.0 一起發布。

## 2.15.1 · 2026-11-03 · 正文校勘 13 項：提示語法殘留、空標題、錯字

- 需求：2026-11-03 Sam 就《視覺升級計畫》§10.1 第 3 項選擇「修殘留與錯字」，也就是 §3.3 校勘清單中的語法殘留 8 項與錯字 5 項。其餘 35 項（中英不一致、同章數字矛盾等）另案逐項確認，本版不改。
- 修改（`data/chapters/`，10 章）：
  - 提示語法殘留，中英各 6 處，位於 ch05、ch10、ch13（2 處）、ch16、ch17。
    - 原狀：轉換 GitHub 提示語法時，`[!NOTE]` 字面留在畫面上，名詞卡被併進 Know-how 框。
    - 修正：刪掉 `[!NOTE]` 段落，把名詞卡拆回獨立的名詞卡框（標頭「📖 GLOSSARY 核心名詞」，英文「📖 GLOSSARY & KEY TERMS」，與其他名詞卡相同）；原本的 Know-how 留在原框。
  - 空標題，中英各 2 處。
    - ch12「電晶體 3D 架構與背面供電條例總覽」：引言與表格原本留在上一段「背面供電」，標題移到引言之前。
    - ch20「傳統與晶圓級封裝六大條例總覽」：引言與表格原本留在「常見的封裝形式」，移到這個標題之下。
    - 標題順序不變。
  - 錯字，中文 6 處（5 項）：
    - ch05「ALD 釘／鈷襯墊層」→「釕」；
    - ch07「摻質活化能」原為簡體寫法；
    - ch08「括除」→「刮除」；
    - ch20「無鉛」「車間暴露時限」原為簡體字；
    - ch22「符合規定環境下的無限 floor life」→「符合規定環境下的車間壽命（floor life）不受限」，與英文 unlimited floor life 對應。
- 修正方式：以腳本逐項比對後替換。每一項都必須剛好命中一處，否則中止。
  - 寫入前確認每個章節檔都能逐字還原；
  - 寫入後逐章比對去標籤的文字，增減只剩預期項目：
    - 每處拆框少了 `[!NOTE]`、多了名詞卡框標頭；
    - 錯字只換掉該字；
    - ch12、ch20 文字不變；
    - 所有章節的 h2 順序不變。
- 防呆：`scripts/verify-hub.js` 正文結構檢查新增兩項：
  - 正文含未轉換的 `[!NOTE]`、`[!TIP]` 等提示語法時失敗；
  - h2 後面直接接分隔線或下一個 h2 時失敗。

  以修正前的章節檔測試，這兩項分別抓到 ch05 的 `[!NOTE]` 與 ch12、ch20 中英共 4 個空標題；修正後通過。
- `scripts/verify-navigation-contract.mjs`：章節正文雜湊基準由 `2c5879f8…` 更新為 `52fcef2e…`，註解寫明核可日期與範圍。
- 版本 2.15.0 → 2.15.1：`package.json`、頁尾（`index.html`、`app.js` 中英文）與版本門禁 `scripts/verify-extended-features.mjs`。
- 驗證（本機 Windows、node 24、Edge）：
  - `npm run verify` 結束碼 0；`scripts/build-site.mjs` 通過。
  - 瀏覽器開啟 10 章 × 中英、1440 寬，0 項問題：
    - 畫面上沒有 `[!NOTE]`；
    - 名詞卡框數與 Know-how 框數符合拆分結果；
    - ch12、ch20 的條例總覽標題下方就是引言；
    - 修正後的用字都出現在頁面上；
    - 沒有頁面錯誤。
- 已知限制：ch12、ch20 的條例總覽現在有內容，但還沒有段首圖，所以和 ch10、ch19 一樣暫不收合，待第 2 階段補圖。
- 提交／發布狀態：已推送、已部署，與 2.15.0 一起發布。提交 `e0cd33fe46092ff114a5cebce2bbe8777dbf2824`，main 由 `e0bfe39` 快轉；GitHub Pages run `41487713706` 的 `verify` 與 `deploy` 都成功。
- 發布後線上驗證（2026-11-03，2.15.0 與 2.15.1 一起驗）：
  - 15 個網站檔案與提交內容逐位元組相同，加不加快取參數都一樣：`index.html`、`app.js`、`section-diagrams.js`、`data/section-diagrams.js`、`design-system.css`，以及 10 個章節檔。
  - 頁尾為 2.15.1；`revision-history.md`、`package.json`、`scripts/` 回應 404。
  - 收合檢查：ch01、ch07、ch12、ch20、ch23 × 中英 × 1440／390，共 20 頁，0 項問題。
  - 校勘檢查：10 章 × 中英，共 20 頁，0 項問題。

## 2.15.0 · 2026-11-03 · 範本段落預設收合

- 需求：2026-11-03 Sam 就《視覺升級計畫》§10.1 第 1 項「文字太多怎麼處理」決定「加圖，把範本段落預設收合」。本版只做收合，加圖依計畫後續階段進行。
- 範本段落：
  - 辨認方式：每章章末的三段，依 h2 id 辨認。id 保留舊名「條例總覽」「定量物理定律」「現場異常徵兆」；部分標題在 2.12.0 改過名，例如 ch01「無塵室、AMHS 與廠務概覽」、ch23「定量模型、假設與使用條件」，所以不以標題文字判斷。
  - 收合範圍：25 章共 75 段，本版收合其中有段首圖的 71 段。
  - 不收合的 4 段：
    - ch10「後段金屬互連與無阻障金屬條例總覽」、ch19「晶圓測試、探針卡與 3D KGD 條例總覽」：還沒有段首圖，第 2 階段補圖後再收合；
    - ch12、ch20 的條例總覽：是空標題，內容在上一段，屬待決的正文校勘。
  - 逐段清單與字數：`C:\Users\Sam\AI-Workspace\docs\semiconductor-knowledge-hub\visual-upgrade-plan-2026-11-02\fold-sections-2.15.0.md`。
- 數字更正：計畫寫「範本段落佔章節正文 53%」，這個數字把 2.13.0 已收進「展開完整表格」的表格也算進去了。實際收合前畫面上看得到的範本段落文字約 14,450 字，佔章節可見正文約 19%；本版收合的 71 段合計 12,570 字，約 16%。可見字數大多集中在幾段仍展開的大表：
  - ch07–ch10 的「定量物理定律」；
  - ch11 的 CMOS 總覽。
- 修改：
  - `section-diagrams.js`：新增 `foldSection(body, en)`。
    - 段首圖之後到分隔線之前的正文，整段包進 `<details class="section-fold">`；正文與表格一字不變，分隔線留在外面。
    - 摘要寫出內容種類與數量，例如「展開本段全文（1 段文字、1 張表格）」，英文為 "Show full section (1 paragraph, 1 table)"。
    - 規格設 `foldSection` 時，不再另外收合表格，點一次就全部展開，不會出現收合裡還有收合。
  - `data/section-diagrams.js`：71 個範本段落規格加上 `"foldSection": true`。其餘欄位不變，原本的 `foldTables` 保留。
  - `design-system.css`：
    - 新增 `.section-fold` 樣式，比照 `.table-fold`；
    - ch01 手機表格最小寬度規則改為對應 `段首圖 + .section-fold` 的新結構。
  - `app.js`：列印前一併展開 `section-fold`，印完恢復。
  - `scripts/test-section-diagrams.mjs`：
    - 拿掉收合外框後，正文須與原文逐字相同；
    - 整段收合數等於規格數，摘要格式固定；
    - 整段收合的段落不再有表格收合；
    - 新增防呆：`foldSection` 只能設在 h2 id 屬於範本段落的規格上，一般正文不得預設收合。把 ch05「熱氧化」暫時標成整段收合時，這條檢查會失敗。
  - 版本 2.14.0 → 2.15.0：`package.json`、頁尾（`index.html`、`app.js` 中英文）與版本門禁 `scripts/verify-extended-features.mjs`。
- 驗證（本機 Windows、node 24、Edge）：
  - `npm run verify` 結束碼 0，章節正文雜湊仍為 `2c5879f8…`；`scripts/build-site.mjs` 通過（188 個檔案、142 個相對參照）。
  - 抽查 5 章（ch01、ch07、ch12、ch20、ch23）× 中英 × 1440／390，共 20 頁，0 項問題：
    - 收合數符合規格，預設關閉，收合緊接在段首圖之後，沒有巢狀收合；
    - 展開後內容可見；收合與展開時都沒有水平溢位；
    - ch01 手機版範本表格仍為 960px；
    - 觸發列印事件時全部展開，結束後恢復；
    - 沒有頁面錯誤。
- 已知限制：
  - 只抽查 5 章，沒有跑全站 112 頁瀏覽器檢查，完整掃描需另外取得同意。
  - 純文字畫面等指標沒有重新量測。
  - 本機沒有實機列印，只以列印事件驗證展開。
  - Ctrl+F 搜尋收合內的文字時，瀏覽器是否會自動展開，依瀏覽器而定，沒有逐一測試。
- 提交／發布狀態：已推送、已部署。提交 `c45ea2c712534a4c73a5cdb37ebe17887e0f29c5`，與 2.15.1 一起由 main `e0bfe39` 快轉到 `e0cd33f`；GitHub Pages run `41487713706` 成功。線上驗證見 2.15.1 條目。

## 2.14.0 · 2026-11-02 · 修正畫錯的章節圖（視覺升級第 0 階段）

- 需求：2026-11-02 Sam 要求「先做第 0 階段」。範圍依《視覺升級計畫》（`C:\Users\Sam\AI-Workspace\docs\semiconductor-knowledge-hub\visual-upgrade-plan-2026-11-02.md`）§3.1、§3.2：
  - 只改繪圖、渲染與工程物件字串；
  - 不改章節正文，正文雜湊維持 `2c5879f8…`；
  - §3.3 的 48 項正文校勘不在本次範圍。
- 根因：`chapter-figures.js` 依序比對圖說，`/晶粒|die and chip/` 排在第二條。中文圖說只要含「晶粒」就先被攔走，所以這四張中文版都畫成「晶圓→晶粒→封裝後的晶片」：
  - ch15 缺陷檢測；
  - ch16 大小晶粒良率；
  - ch20 打線封裝；
  - ch20 覆晶封裝。

  英文圖說不含 die and chip，所以英文版正常。這條規則現在移到最後。
- 修改：
  - `chapter-figures.js`：
    - 重畫 10 張畫錯的圖，採用經技術審查修正後的 P1 設計：
      - ch02 MOSFET：標籤被閘極蓋住、通道指錯位置；另加開與關兩個小剖面。
      - ch04 微影：曝光後光阻仍完整，顯影才開口。
      - ch06 蝕刻：光阻開口下才被蝕刻；等向往兩側延伸到光阻下方，非等向是直壁。
      - ch08 碟化與侵蝕：碟化是較寬的金屬導線中間凹下；侵蝕是導線密集的整個區域比周圍低。
      - ch13 DRAM：埋入式字元線在矽表面下，電容在位元線之上並接到電晶體。
      - ch13 3D NAND：五步剖面，階梯在堆疊一側，接觸窗在換成金屬字元線之後才接上。
      - ch15 缺陷檢測：四步。
      - ch16 良率：同一組缺陷點落在大、小晶粒上，由程式計算被打中的晶粒，大晶粒 10／12、小晶粒 10／45。
      - ch17 管制圖：三種異常形狀，超出界限的點真的在管制界限外；補畫規格界限。
      - ch19 CP：測試機、探針卡、晶圓、針測機上下疊放。
    - 一併修正 6 張較輕的錯誤：
      - ch03 長晶：改成開口坩堝，加旋轉、上拉箭頭與引線。
      - ch05 四種沉積：改為並列小卡，不再用連接線串成先後流程。
      - ch09 清洗：批次槽中晶圓直立、整片浸入。
      - ch12 GAA：改畫多片奈米片；FinFET 閘極改為倒 U 形，原本是封閉框。
      - ch20 打線：晶粒經黏晶貼在基板上。
      - ch20 覆晶：凸塊接到基板，錫球在基板底面。
    - `frame()` 在圖上加 `data-figure`，記錄是哪一張圖。
  - `data/section-diagrams.js`：ch23「防呆」分支補上正文的「或晶圓被 Hold」。
  - `styles.css`：ch23 Mermaid 時序圖原本只渲染 300px 寬、字高約 5px。
    - 桌機：讓 `.mermaid-rendered` 佔滿寬度。
    - 640px 以下：最小寬度 820px，可左右滑動並靠左對齊。
  - `app.js`：ch03、ch09、ch11、ch13、ch15、ch16、ch17、ch19 共 8 章的英文選擇器過時，英文版工程物件會掛到別的段落。改用實際 id 後，中英掛在同一段。
  - `glossary-links.js`：說明框標頭（`.callout-badge`）與圖說（`figcaption`）不再加術語連結。原本 24 章的「晶圓位置」標頭會被包成連結。
  - 工程物件字串：
    - Dual Damascene 由誤譯「雙載子鑲嵌」改為正文用的「雙鑲嵌」（`engineering/shared.js`、`engineering/ch08.js` 註解）；
    - ch09 分頁名去掉與三種藥液矛盾的「雙步驟」；
    - ch14 的 7nm CPP 由 54 改為 57 nm，落在正文表格 57–64 nm 內。
  - 刻意不改：ch05 孔底覆蓋率 15–20% 與 ch07 旋轉角 27°。查核判定這兩處落在正文範圍內，不算矛盾。
  - `index.html`：側欄「情境探索」的時鐘圖示改為指南針。
  - 測試：
    - `scripts/test-chapter-figures.mjs` 新增兩項檢查：
      - 每章中英章節圖的圖種要一致，並抽查 ch00、ch15、ch16、ch17、ch19、ch20 要畫成哪張圖；
      - 良率圖大晶粒被打中的比例要高於小晶粒兩倍。
    - 把 `/晶粒/` 規則暫時移回第二條時，新測試在 ch15 失敗；移回最後才通過。
    - `scripts/test-engineering-objects.mjs` 原本斷言畫面要出現「雙載子鑲嵌」，改為斷言「雙鑲嵌」且不得出現誤譯。
  - 版本 2.13.2 → 2.14.0：`package.json`、頁尾（`index.html`、`app.js` 中英文）與版本門禁 `scripts/verify-extended-features.mjs`。
- 審查：另派一位審查者，只拿截圖、正文與圖的要求，逐張審 16 張圖。
  - 結果：3 張有錯、9 張需小修、4 張正確。有錯的 3 張都是舊圖原有的問題：FinFET 閘極畫成封閉框、打線晶粒懸空、覆晶錫球沒接到基板。中文版改顯示正確的圖後才顯現。
  - 必修與應修項目全部已改，並重新截圖確認。
  - 可選項目只做了幾項：
    - DRAM 1T1C 小圖加上字元線；
    - 濕蝕刻開口填入溶液色，兩邊都蝕到底層；
    - 管制圖英文寫明 control limits；
    - CP 放大圖的引線從探針處拉出；
    - 英文改為 Solder balls。
  - 審查者與作者是同一模型、不同上下文。
- 驗證（本機 Windows、node 24、Edge）：
  - `npm run verify` 結束碼 0；章節正文雜湊仍為 `2c5879f8…`；`scripts/build-site.mjs` 通過（188 個檔案、142 個相對參照）。
  - 章節圖：14 章受影響的圖，中英 × 1440，以及 6 章 × 390：
    - 量每個圖內文字的外框，互相重疊與超出圖框都是 0；
    - 中英圖種一致；
    - 390 寬時圖內最小字約 9.8px。
  - 時序圖：ch23 中英 × 1440／390 都可讀。1440 寬時 SVG 寬 1229px、字高 15–18px；390 寬時寬 820px、字高 10–12px，可左右滑動。
  - 術語連結：ch01、ch05、ch23 中英 × 1440／390，標頭與圖說沒有術語連結，沒有水平溢位。
  - 工程物件：上述 8 章中英版都掛在同一段。
  - 以上頁面都沒有頁面錯誤。
- 已知限制與未處理：
  - 只檢查受影響的頁面，沒有跑全站 112 頁瀏覽器檢查。完整掃描需另外取得同意。
  - ch10 雙大馬士革、ch11 FEOL 仍是方框圖。圖說寫「剖面」，依計畫在第 2 階段 B、C 批改畫。
  - ch12 圖說寫「立體對照」，但圖是剖面。這是正文裡的圖註，改它屬於正文校勘，沒有動。
  - 手機寬度下，新圖可左右滑動，但右側小圖（例如 MOSFET 的開與關）一開始不在畫面內，也沒有滑動提示。
  - 審查的可選建議未做的項目：
    - ch04 註明「以照光處溶掉為例」與「省略鏡頭」；
    - ch08 虛線圖例。
- 提交／發布狀態：已推送、已部署。提交 `40ab7f79cf32c7256e55a8f1f5d86d403102f4a2`，main 由 `c3e7ba8` 快轉；GitHub Pages run `41478166630` 的 `verify` 與 `deploy` 都成功。
- 發布後線上驗證（2026-11-03）：
  - 以下 9 個網站檔案與提交內容逐位元組相同，加不加快取參數都一樣：`index.html`、`app.js`、`chapter-figures.js`、`data/section-diagrams.js`、`engineering/ch08.js`、`engineering/ch14.js`、`engineering/shared.js`、`glossary-links.js`、`styles.css`。
  - 頁尾為 2.14.0；`revision-history.md`、`package.json`、`scripts/` 回應 404。
  - 用同一套頁面檢查直接跑線上網站：
    - 章節圖：14 章中英 × 1440、6 章中英 × 390，文字重疊與超框為 0；中英圖種一致；良率圖為 10／12 對 10／45。
    - 時序圖：ch23 在 390 寬時寬 820px、字高 10–12px。
    - 術語連結：ch01、ch05、ch23 的標頭與圖說沒有術語連結。
    - 工程物件：8 章中英版掛在同一段。
    - 以上頁面沒有頁面錯誤，也沒有水平溢位。

## 2.13.2 · 2026-11-02 · 還原數學式 TeX 反斜線；查核 ch04「四大」定律

- 需求：2026-11-02 Sam 要求處理 2.13.0 列為未處理的兩項：數學式反斜線遺失，以及 ch04「四大」定律與表格列數不符。
- 根因（TeX）：v1.9.9（`2514827`）、v2.0.0（`ed73cee`）等批次寫入正文時，JSON 字串裡的 TeX 只打了一個反斜線。`\t`、`\b` 是合法跳脫，`\text` 變成 Tab 加「ext」、`\beta` 變成 Backspace 加「eta」；`\lambda`、`\propto` 這類不合法跳脫則被吞掉反斜線。毀損從寫入當時就存在，不是後來改壞。全站 `data/` 92 個模組中，只有章節正文有這種情形。
- 修改：
  - `data/chapters/`：7 章共 35 處，只補回反斜線，Tab、Backspace 改回 `\text`、`\beta`。
    - ch00 中文 1 處；ch01 中文 4 處、英文 2 處；ch04 英文 12 處；ch09 英文 10 處；ch14 英文 1 處；ch20 中英各 1 處、英文另 1 處；ch22 英文 2 處。
    - ch09 英文 `$2.8 mu\text{m}$` 依中文版還原為 `$2.8\ \mu\text{m}$`。這是唯一連同半形空格前的反斜線一起補回的地方。
    - 反向驗證：舊版套用同一份修正清單後，與新版逐字元相同，沒有清單以外的改動。
  - `scripts/verify-hub.js`：正文結構檢查新增兩項，正文含控制字元，或數學式裡的希臘字母、`\propto`、`\approx`、`\ge`、`\le` 缺反斜線時，就判定失敗。數學式先依 HTML 標籤切段，再在段內依序配對 `$`（全站 806 段的 `$` 都成對）。以修正前的章節檔測試，受影響的 9 份中英正文（7 章）全部判定失敗；修正後通過。
  - `scripts/verify-navigation-contract.mjs`：章節正文雜湊基準由 `814a3c5f…` 更新為 `2c5879f8…`，註解寫明核可日期與範圍。
  - 版本 2.13.1 → 2.13.2：`package.json`、頁尾（`index.html`、`app.js` 中英文）與版本門禁 `scripts/verify-extended-features.mjs`。
- ch04「四大」定律：查核後不修改。v1.9.9 加入這段時，中英表格就是三列，沒有被刪過。第一列是「瑞利最小半節距與焦深雙定律」，英文為 "Rayleigh Resolution & Depth-of-Focus (DOF) Laws"，一列內有解析度與焦深兩條公式。三列共四條定律，與引言相符。當時的修訂說明也列出「瑞利焦深、光子散粒雜訊、EPE」。
- 驗證（本機 Windows、node 24、Edge）：
  - `npm run verify` 結束碼 0；`scripts/build-site.mjs` 通過（188 個檔案、142 個相對參照）。
  - 瀏覽器開啟 9 個受影響頁面（7 章，依語言），21 段數學式都以還原後的原文顯示，沒有 Tab 或 Backspace，沒有頁面錯誤。
- 限制：網站仍沒有數學式渲染，讀者看到的是 TeX 原文；本次只讓原文正確。新檢查只涵蓋常見希臘字母與四個關係符號，`\,`、`\%` 這類符號前的反斜線遺失仍無法自動偵測。
- 提交／發布狀態：已推送、已部署。提交 `46e40f36de93457472d092b9bc2778231be86845`，main 由 `644062e` 快轉；GitHub Pages run `41443054280` 的 `verify` 與 `deploy` 都成功。
- 發布後線上驗證（2026-11-02）：
  - `index.html`、`app.js` 與 7 個章節檔和提交內容逐位元組相同；頁尾為 2.13.2；`revision-history.md` 回應 404。
  - 同一套頁面檢查在線上跑 9 頁、21 段數學式，0 項問題。

## 2.13.1 · 2026-11-02 · 修正 7 處中文正文錯字

- 需求：2026-11-02 Sam 同意套用 2.13.0 列為未處理的 7 處正文錯字，並更新正文校勘基準。
- 修改：
  - `data/chapters/`，每章一處，只動目標字詞，其餘字元逐一比對未變：
    - ch08：表格內混入日文片假名的「閘極」改回中文，成為「閘極高度均勻度」；
    - ch10：「選擇性釘／鈷金屬蓋層」的「釘」改為「釕」，與括號內的 Ru 一致；
    - ch18、ch21、ch07、app-jargon：4 個簡體詞改為正體「驗證」「縮放」「同時」「動態」；
    - ch22：「PDK 老模型」改為「PDK 老化模型」，與括號內的 Aging Model 一致。
  - 英文正文未動。修改後全站網站檔案搜尋不到這 7 個舊字詞。
  - `scripts/verify-navigation-contract.mjs`：章節正文雜湊基準由 `4f4008f8…` 更新為 `814a3c5f…`，並在註解寫明核可日期與範圍。檢索全文雜湊不受影響，未改。
  - 版本 2.13.0 → 2.13.1：`package.json`、頁尾（`index.html`、`app.js` 中英文）與版本門禁 `scripts/verify-extended-features.mjs`。
- 驗證（本機 Windows、node 24、Edge）：
  - `npm run verify` 結束碼 0；`scripts/build-site.mjs` 通過（188 個檔案、142 個相對參照）。
  - 瀏覽器開啟 7 章中文頁，正文含修正後字詞、不含舊字詞，沒有頁面錯誤。
- 未處理：2.13.0 列出的數學式反斜線、ch04「四大」定律與表格列數不符，仍待另行處理。
- 提交／發布狀態：已推送、已部署。提交 `ebafe9d12e20de7616746688a3b5ae9917afc04d`，main 由 `fdef495` 快轉；GitHub Pages run `41426372199` 的 `verify` 與 `deploy` 都成功。
- 發布後線上驗證（2026-11-02）：
  - `index.html`、`app.js` 與 7 個章節檔和提交內容逐位元組相同；頁尾為 2.13.1；`revision-history.md` 回應 404。
  - 同一套 7 章頁面檢查在線上跑，0 項問題。

## 2.13.0 · 2026-11-02 · 冗長表格改為「圖在上、表格收合」

- 需求：把冗長表格改成圖形呈現。2026-11-02 經 Sam 選定做法與範圍：圖放在段落標題下方，原表格收進「展開完整表格」，點開後內容一字不少；範圍是全部長表一次做完。
- 盤點：28 章共 139 張表格。以中文表格「平均每格 55 字以上」為長表，共 79 段、80 張，其中 22 段已有區段圖解，57 段沒有。245 列的術語表平均每格 11 字，不在範圍內，維持原樣。
- 修改：
  - `section-diagrams.js`：規格新增 `foldTables`，可設為 `true`（收合該段所有表格）或索引陣列（只收合段內指定的表格，短表照舊顯示）。表格外只加 `<details class="table-fold">`，摘要寫出列數與欄數，例如「展開完整表格（3 列 × 4 欄）」，英文為 "Show full table (3 rows × 4 columns)"。
  - `data/section-diagrams.js`：
    - 新增 57 張圖：branch 39、compare 16、flow 2。全站區段圖解由 96 張增為 153 張。
    - 收合 72 段：新圖 57 段，加上既有圖已涵蓋表格各列的 15 段。
    - 既有圖只涵蓋表格部分列的 7 段不收合，表格照舊顯示：ch07、ch08、ch09、ch10 的「定量物理定律」，ch20「常見的封裝形式」，ch21「3D 堆疊：往上疊」，app-jargon「晶圓廠批次狀態機」。
    - ch24「現場異常徵兆」既有圖的對策「自適應時脈展頻」改為「自適應時脈週期延長」。正文明寫 clock stretching 不是展頻時脈。
  - `design-system.css`：新增 `.table-fold` 樣式。ch01 與附錄的手機表格最小寬度規則，原本假設表格直接接在段落後，改為同時涵蓋收合後的位置。
  - `app.js`：列印前展開所有收合表格，印完恢復，紙本保留完整表格。
  - `scripts/test-section-diagrams.mjs`：拿掉圖與收合外框後，正文須與原文逐字相同；每章收合數須等於規格指定數；摘要格式固定。
  - 版本 2.12.2 → 2.13.0：`package.json`、頁尾（`index.html`、`app.js` 中英文）與版本門禁 `scripts/verify-extended-features.mjs`。
- 製作與查核：57 張圖分 6 批撰寫，每批都以正式測試規則檢查到 0 項問題。之後由另外 3 位查核者逐張比對中英文正文。結果 44 張保留、13 張需修正，13 項都已逐條查證並套用。這些修正是事實或用語精確度問題，例如「唯有 GAA 守住靜電」補回「極短閘長下」的前提、ch09 不把超臨界的機制套到馬蘭哥尼乾燥上。查核者與撰寫者是同一模型、不同上下文。
- 驗證（本機 Windows、node 24、Edge）：
  - `npm run verify` 結束碼 0；`scripts/build-site.mjs` 通過（188 個檔案、142 個相對參照）。
  - 版面量測：153 張圖 × 中英，共 306 張，量每個文字的實際外框，文字互相重疊、超出圖框或方框的都是 0 項。偵測程式先以刻意重疊與超框的樣本確認抓得到。另目視 ch01、ch04、ch05、ch13、ch24、app-glossary 的新圖。
  - 瀏覽器檢查 27 章 × 中英 × 1440／390，共 108 頁、288 個收合，0 項失敗。檢查項目：
    - 收合數符合規格，預設關閉，摘要的列數與欄數正確；
    - 逐一點開後表格可見；
    - 收合與展開時都沒有水平溢位；
    - ch01 手機表格仍為 960px、附錄仍為 720px；
    - 觸發列印事件時全部展開，結束後恢復；
    - 沒有頁面錯誤。
  - 第一次執行時，因為收合的表格在新版 Chromium 仍有 offsetParent，被誤判為預設展開（288 項）。實測確認收合時高度只有 48px、`checkVisibility()` 為 false，屬於檢查程式的錯誤；改用 `checkVisibility()` 後重跑通過。
- 已知限制與未處理：
  - 撰寫與查核時發現 7 處正文錯字。修正後正文雜湊不符 2.12.0 校勘基準（`verify-navigation-contract.mjs`），而正文修正不在本次需求內，所以已還原，待 Sam 同意後另行處理。7 處如下：
    - ch08 表格日文「ゲート高度均勻度」→「閘極高度均勻度」；
    - ch10「選擇性釘／鈷金屬蓋層」→「釕」；
    - 簡體字 4 處：ch18「验证」、ch21「缩放」、app-jargon「动态」、ch07「同时」； <!-- zh-tw-guard:allow -->
    - ch22「PDK 老模型」→「老化模型」。
  - 正文的數學式反斜線有被 JS 跳脫字元吃掉的情形，例如 `\text` 變成 Tab，`$kappa`、`$Delta` 缺少反斜線。範圍包括 ch00、ch01、ch04、ch09、ch20、ch22。網站沒有數學式渲染，讀者看到的本來就是原始 TeX 文字，未在本次處理。
  - ch04「定量物理定律」引言寫「四大」定律，但中英表格都只有三列。無法判斷是少一列還是數字有誤，未處理。
  - 既有圖只涵蓋部分列的 7 段沒有收合；若要收合，需要先重畫這幾張圖。
  - 本機檢查不是完整瀏覽器測試套件；也沒有實機列印，只以列印事件驗證展開行為。
- 提交／發布狀態：已推送、已部署。提交 `4f2b405ae0520283fb480ecedcbad81f7d6a854a`，main 由 `d3f88be` 快轉；GitHub Pages run `41401906153` 的 `verify` 與 `deploy` 都成功。
- 發布後線上驗證（2026-11-02）：
  - `index.html`、`app.js`、`section-diagrams.js`、`data/section-diagrams.js`、`design-system.css` 與提交內容逐位元組相同；頁尾為 2.13.0；`revision-history.md` 回應 404。
  - 同一套收合檢查在線上跑 27 章、108 頁、288 個收合，全部點開成功，0 項問題。

## 2.12.2 · 2026-11-02 · 其餘 8 筆照片補來源署名，修正 ch13、ch18 圖說

- 原因：2.12.1 時有 7 個照片檔（8 筆，ch02 與 ch12 同檔）找不到來源。從 Antigravity 加入照片時的工作紀錄（2026-10-20，提交 `01fc730`）找到下載網址，逐張與 Commons 原檔並排比對確認相同；授權取自各檔案頁。Codex 另外獨立搜尋，7 個中有 6 個結果一致，ch22 沒有找到。詳見盤點報告「補充：7 個來源不明檔案已找到出處」。
  - 原始描述揭露兩個內容錯誤：ch13 是 TTL 的 4 輸入 NAND 邏輯閘，不是 NAND 快閃記憶體；ch18 是出貨用的 FOSB，不是 FOUP。
- 修改（只改 `data/real-photos.js` 的這 8 筆，沿用 2.12.1 的 `reference` 格式）：
  - 補上 `reference`：
    - CC BY-SA：ch02、ch12（Piotr Krzemiński）、ch13（Dgarte）、ch18（Cepheiden）、ch20（Mister rf）；
    - CC BY：ch22（Intel Free Press）、ch24（Pauli Rautakorpi）；
    - 公有領域：ch16（NIST）。
  - 「原始來源與授權未確認」的圖說全部改依來源描述，檢測規格由「未確認」改為「來源未提供」或來源所寫的成像方式（ch02、ch12、ch16 為 SEM）。
  - ch13：標題改為「4 輸入 TTL NAND 邏輯閘晶片（不是 NAND 快閃記憶體）」，圖說說明兩者的差別，對照說明與 3 個熱點改為「照片中沒有記憶胞、堆疊層、階梯接觸或陣列下邏輯」。
  - ch18：標題改為「前開式晶圓出貨盒（FOSB）」，圖說依來源寫出 25 片 300mm 容量與拍攝時的 8 片晶圓，並說明 FOSB 與廠內 FOUP 的用途差別；前 2 個熱點改寫。
  - ch16：改寫為 NIST 的 SEM 與氦離子顯微鏡景深對照，樣品是錫上的金，不是晶圓。
  - ch22：改寫為早期 Intel 晶圓廠的 Veeco 檢漏機，依來源說明浸水抽真空的檢漏方法，不是氦氣檢漏。
  - ch20：寫出 07R01 積體電路與球楔打線；ch24：寫出 Intel 80286（8 MHz 版），並說明它沒有晶片內快取記憶體。
  - 熱點數量與座標都不變；沒有刪除任何欄位。
  - 版本 2.12.1 → 2.12.2：`package.json`、頁尾（`index.html`、`app.js` 中英文）與版本門禁 `scripts/verify-extended-features.mjs`。
- 驗證（本機 Windows、node 24、Edge）：
  - `npm run verify` 結束碼 0；`scripts/build-site.mjs` 通過（188 個檔案、142 個相對參照）。
  - 逐欄比對：28 筆中只有上述 8 筆改變，熱點數量與座標都相同。
  - 定向瀏覽器檢查：8 筆照片加已有來源的 ch04 對照組，中英文 × 1440／390，共 36 頁、108 個熱點。檢查項目同 2.12.1：面板標題與圖說、署名的作者、授權與兩個連結、每個熱點提示、燈箱署名與熱點卡、頁面錯誤與水平溢位。結果 0 項失敗。
  - 目視確認 ch13（1440、390）、ch20（390）的照片面板截圖。
- 已知限制與未處理：
  - ch05、ch06、ch08、ch11、ch19 與三篇附錄的圖說仍只補署名，沒有逐句對照來源審查；app-reading 的「數百億電晶體」未處理。
  - 6 張 AI 生成圖的生成工具與條款仍沒有記錄。
  - 本機定向檢查不是完整瀏覽器測試套件。
- 提交／發布狀態：已推送、已部署。提交 `ec04eada44720981b42b28b79373957cbecdff07`，main 由 `935e8d4` 快轉；GitHub Pages run `41387859521` 的 `verify` 與 `deploy` 都成功。
- 發布後線上驗證（2026-11-02）：
  - `data/real-photos.js`、`engineering-object-controls.js`、`index.html`、`app.js` 與提交內容逐位元組相同；頁尾為 2.12.2；`revision-history.md` 回應 404。
  - 同一套定向檢查在線上跑 36 頁、108 個熱點，0 項失敗。

## 2.12.1 · 2026-11-02 · 照片來源署名，並修正與來源不符的照片圖說

- 原因：2026-11-02 照片授權盤點（`C:\Users\Sam\AI-Workspace\docs\semiconductor-knowledge-hub\photo-license-audit-2026-11-02.md`）發現兩類問題。
  - 28 筆照片中有 20 筆找到 Wikimedia Commons 原檔，但只有 ch04、ch21 標示來源；其餘 14 筆 CC BY-SA 與 1 筆 CC BY 沒有署名，不符授權條件。
  - ch07、ch09、ch10 的圖說超出來源描述；ch20 來源不明，卻寫成「實拍」。
- 修改（只改 `data/real-photos.js`，沿用既有的 `renderPhotoSource()` 顯示署名）：
  - 18 筆補上 `reference`：作者、Commons 檔案頁、授權與授權連結，並註明「本站另加熱點與圖說」。
    - CC BY-SA：ch00、app-reading（同一張）、ch05、ch06、ch07、ch08、ch09、ch10、ch11、ch14、ch15、ch17、app-glossary、app-jargon；
    - CC BY：ch19；
    - 公有領域：ch01（NASA）、ch03、ch23。
  - 原寫「來源、授權未確認」的 ch00、ch01、ch03、ch17、ch23 改依來源描述。ch14、ch15 的標題改為來源辨識的機型。
  - ch23 註明照片是 Jefferson Lab 粒子加速器元件的無塵室，不是半導體晶圓廠。
  - ch07、ch09、ch10、ch20 的標題、圖說、尺度、檢測規格、對照說明與 3 個熱點文字，改成只描述來源與畫面能支持的內容。
    - 原本的技術概念（離子源、質量分析磁鐵、SC-1、兆聲波、Marangoni 乾燥、Ta/TaN 阻擋層等）改以「照片不能確認」的方式保留在熱點說明中，沒有刪除熱點。
    - ch10 第 3 個熱點原本落在空白牆面，移到側邊管路（x 75→66、y 65→60）。
    - ch10 圖說補充：Ta/TaN 阻擋層與銅晶種層通常以濺鍍沉積，不是蒸鍍。
  - 照片有 `reference` 時，熱點提示改顯示在照片下方，與 ch04、ch21 相同。
  - 版本 2.12.0 → 2.12.1：`package.json`、頁尾（`index.html`、`app.js` 中英文）與版本門禁 `scripts/verify-extended-features.mjs`。
- 驗證（本機 Windows、node 24、Edge）：
  - `npm run verify` 結束碼 0；`scripts/build-site.mjs` 通過（188 個檔案、142 個相對參照）。
  - 逐欄比對：只有上述 19 筆照片的指定欄位改變，28 筆與每筆 3 個熱點的數量不變。
  - 定向瀏覽器檢查（21 章 × 中英文 × 1440／390，共 84 次）。範圍是受影響的 19 筆照片、已有來源的 ch04，以及未變動的對照組 ch02。每次檢查以下項目：
    - 照片面板的標題與圖說；
    - 署名區的作者、授權與兩個連結；
    - 逐一點擊 252 個熱點，提示要可見、在視窗內、內容相符；
    - 燈箱的署名與熱點卡；
    - 頁面錯誤與水平溢位。
  - 結果：修改前 6 項失敗，修改後 0 項。修改前的失敗都是手機寬度下熱點提示超出畫面右緣（ch06、ch07、ch09、app-jargon、app-reading），屬於原有缺陷；改用署名照片的版面後一併解決。
  - 目視確認 ch05、ch07、ch10、ch20、ch23 的照片面板，包括 ch05 手機版修改前後對照。
- 已知限制與未處理：
  - ch02／ch12、ch13、ch16、ch18、ch20、ch22、ch24 共 7 個檔案仍找不到來源，圖說維持「來源未確認」，需另行反向搜尋或換圖。
  - ch05、ch06、ch08、ch11、ch19 與三篇附錄的圖說只補署名，沒有逐句對照來源審查。例如 ch05 寫「多腔體叢集機台」，來源只寫 PECVD 機台。
  - app-reading 的「數百億電晶體」等描述沒有來源支持，未在本次範圍內修改。
  - 6 張 AI 生成圖的生成工具與條款仍沒有記錄。
  - 本機定向檢查不是完整瀏覽器測試套件。
- 提交／發布狀態：已推送、已部署。提交 `508cddd98f4a2a5e81b06cf13768eb0b41b9412f`，main 由 `5b60314` 快轉；GitHub Pages run `41344385131` 的 `verify` 與 `deploy` 都成功。
- 發布後線上驗證（2026-11-02）：
  - `data/real-photos.js`、`engineering-object-controls.js`、`index.html`、`app.js` 與本機逐位元組相同；頁尾為 2.12.1；`revision-history.md` 回應 404。
  - 同一套定向檢查在線上跑 84 次、252 個熱點，回報 3 項失敗：1440 中文 ch00 熱點 1 內容不符、390 中文 app-jargon 熱點 2 沒有提示、390 英文 ch20 熱點 3 沒有提示。
  - 這 3 個案例各單獨重測 10 次（等 150ms 與 800ms 各 5 次），30 次都正常，無法重現。研判是長時間連續測試中重用同一頁面造成的時序問題，不是網站缺陷。這個判斷沒有進一步證明，在此照實記錄。





## 2.12.0 CI 修復 · 2026-11-01 · CH23 區段圖解掛載

- 首次候選 ff31087865946287b48a3b355a2f67b7bc26c52a 的 run 41313642414 在第五支 section-diagrams 驗證失敗；前四支成功、後五支未執行，build／deploy 跳過，沒有發布失敗候選。
- 根因：正文已改成「防呆：降低錯誤風險」／“Interlocks: reducing error risk”，區段圖資料仍以舊中英 h2 文字尋找位置。只同步 data/section-diagrams.js 兩個 heading 欄，保留圖形、正文與全部斷言。
- 原區段圖驗證一次通過 96 張圖；另將首次 CI 未到達的 sourced-charts、bilingual-ui、extended-features、light-theme 各驗一次通過，既有 28 個工程互動結果沿用。實際頁面定向結果與新完整 SHA／CI／部署收據見同任務 finish-evidence；這些局部結果不替代新提交的完整 CI。
- 版本維持尚未正式發布的 2.12.0，保留首次失敗收據；原工作流程所有門檻維持，通過才部署。

## 2.12.0 · 2026-11-01 · 全章閱讀一致性與技術標示校正

- 範圍：累積已核可 B6–B10（CH11–18、CH00–01），完成授權剩餘 CH02–03、CH22–24。沿用既有樣板覆蓋 CH00–24；三附錄僅共享閱讀工具、工程模組英文與必要一致性，不是附錄全面技術校勘。首頁及先前批次成果保留。
- 閱讀與互動：原標題／重點前置，完全重複旅程合併，目錄／字級工具進閱讀區；桌面主圖加寬、手機單欄、照片維持自然比例且提示在圖下。保留照片、熱點、原有正文／來源入口、縮放及計算器；補齊動態英文與 SVG 選項鍵盤操作，保留明示雙語術語。首次 English 與保存語言偏好不變。
- 技術校正：B7–B10 依逐項核可校正參數步距／曲線連動與正文條件，保留其原始失敗及補驗收據。CH01 粒子與鍵合、FOUP、水回收和微振主張補直接來源及適用條件。CH03 V/G 文獻單位由 cm² 正確換算為 mm²，既有 .134 運算常數不變；其餘教學公式顯示對齊實際運算，示例／可靠度／照片規格不再當成無條件實測保證。CH23／24 滑桿步距使原預設可被精確表示，預設、範圍與運算未改。
- 驗證策略：保留 B6–B10 已有效的局部驗證／交叉審查；剩餘五章以英文桌面 1440×1000、繁中手機 390×844 實際控制／照片／計算器操作驗證。原語言誤判與真實圖面失敗逐項分類和定向修補，原始失敗不覆寫。最終本地 Claude 圖文審查及處置、導航／工程互動局部契約、建置與同 SHA CI 的實際結果見同任務 finish-evidence 及唯一 stage-execution-plan.md。
- 第二意見與處置：本地 Claude Opus 5.5 初審實收 21 檔增量／20 圖，提出六項缺陷與缺件；TOC 錨點、英文保證語氣、公式標示、裝飾遮字及相鄰命名均已修正。一次增量複核實收 20 圖，completeness=complete、missing_material=[]，保留 minor-issues 原結論；最後低風險 Law→Model 名稱建議及 Hold 風險條件化由主控採納，最小收尾 35/35。原 94 通過／5 驗證器假設失敗保留，僅三情境補驗 13/13；正文保全 46/46。未第三輪重審，不把靜態審查當瀏覽器操作。
- 限制：教學模型未校準；部分原照片來源、授權、成像或設備規格未確認，已在圖說明列。明示雙語對照及原照片內文字保留。代表畫面／靜態 AI 審查不是全裝置、全參數、全書科學主張認證；公式沿用既有 code 顯示。
- 發布流程：Sam 授權以現有點數完成剩餘工作、本地 Claude 第二意見、提交並發布；另獨立同意本次完整檢查及 CI。版本／中英頁尾／版本契約同步 2.12.0；既有十支 verify 和產物參照檢查成功才由 Pages 部署。此條為候選修訂紀錄，正式完成以同任務 publication-status.json 的遠端完整 SHA、CI／部署終態及公開資源回執為準，不將提交或 push 等同發布；未另建 ZIP 或呼叫 Claude API。

## 2.11.0 後續批次 B6 · 2026-10-31 · CH11／CH12 已驗收本機提交

- 原因與範圍：延續已核可閱讀樣板至 CH11 CMOS 流程與 CH12 先進電晶體結構。標題／原重點前置、完全重複旅程合併、閱讀工具入文流、桌手機圖面與英文動態標示改善；原正文、數字、公式、來源與互動保全。
- 已核可技術例外：CH11 0.001 秒 preset 改標「1 ms 教學示例」，timeSec 步距改 0.001 秒，原公式／範圍／預設／輸出保留。CH12 同一照片與三熱點座標保留，未支持的奈米片／材料／成像規格宣稱改可見圖樣與規格未確認；提示卡改置圖片下方，避免遮圖釘。
- 驗證：既有 117/117（CH11 時間控制、CH12 圖片標示）及最新 112/112（CH12 提示卡、三點鍵盤／點擊、模式與代表桌手機）均通過，本次提交未重跑。既有 27 個英文動態狀態未見非例外中文；AGY 新對話 Semiconductor Hub B6 Review（97c5c9dd-89f5-4de7-bb9e-65b5e22dc346）完成靜態初審及增量補審，剩餘具體阻擋 0。117 項不涵蓋 CH12 計算器，單位疑慮由既有 input→render→pUnit 程式路徑核對排除。
- 限制：照片來源／成像規格、CH11 原設備規格及教學模型校準未獨立確認；本機局部操作與 AGY 靜態審查不代表全站、完整 CI 或製程性能驗證。
- 狀態與版本對應：Sam 已核可 B6 成果 5/5 並授權本機提交；本筆是正式版 2.11.0 之後的未發布批次提交，不是新發布候選。沿用批次累積後發布進版的策略，package／初始頁／雙語頁尾仍一致為 2.11.0；本批以 B6＋完整 commit SHA 區別，待後續另核可發布時同步進版。既有正式 SHA 為 62cdf0c9dadb79580a11636466eefec266c07061。本機提交的完整 SHA／檔案清單／Git hook 核對見同任務 stage3-b6-evidence/local-commit-receipt.json 與 stage-execution-plan.md。本次未 push、未觸發 CI、未部署。

## 2.11.0 CI 期望同步 · 2026-10-30 · CH07 退火教學文案

- 首次發布 run 41094847846（SHA a5156598d05e8c261d6d76666ea6fe04e3056011）在 engineering-objects 測試第117行失敗，建置與部署跳過；前七支驗證已通過，最後兩支尚未執行，不能稱全套通過。
- 根因是測試仍期待「RTA 快速退火」，與B5已核可文案「RTA 活化示例」不同。只更新該期望，另斷言退火圖面與「教學示例，非活化率保證。」限制；既有按鈕存在／click切換不刪除，產品程式不改。
- 僅補驗原測試中的CH07案例，沿用真實mock與原案例，通過（run-20261031T010323-5b1400cc）；只檢查一次mount及五個原／新增斷言，其他章節不執行。結果保存同任務release-b5-evidence。新的測試修正提交後，仍由原workflow依本次完整CI核可再驗證及成功後部署，保留第一次失敗紀錄，不略過檢查。版本維持2.11.0。

## 2.11.0 發布續作 · 2026-10-30 · 首次英文與完整 CI 核可

- Sam Sentinel_d25d1dbb2480819190d8c082605881e4「同意」本次首次英文修正、既有十支完整 CI 與全產物參照檢查，通過後發布至既有 GitHub Pages。此核可僅限本次，不延伸往後批次或額外付費／ZIP。
- app.js 首次未保存語言時由 zh 改 en；既有 semi_preferred_lang 的 en／zh 及切換儲存不變。index.html 初始 lang 與語言按鈕 active／aria-pressed 同步英文。未更動正文、模型或其他功能。
- 語言初始化／切換七個狀態、62/62檢查通過（run-20261031T005557-4cd9015d）：無偏好英文、切換繁中／重載、切回英文／重載、已存en與zh直接進CH10；兩來源HTTP一致、頁面／主控台錯誤0，主控實看中英首頁。結果與完整提交SHA記於同任務 release-b5-evidence。完整驗證與 build 只由現有 main push workflow 執行一次，驗證成功才部署；不在本機重跑同套，不弱化 CI。
- 本條是發布前準備；CI／部署／正式資源完成狀態以同版本 publication-status.json 及 stage-execution-plan.md 的真實回執為準，不將 push 或排程當發布成功。既有模型未校準與覆蓋範圍限制保留。

## 2.11.0 · 2026-10-30 · 首頁與十章閱讀樣板、圖文及術語修正（本機發布候選）

- Sam 已核可 Stage 0～2、Stage 3 首批及 B2～B5 成果；B5 來源 Sentinel_b8256689f78c81918a2e0762fc36b9f8「確認」，對應核可成果並提交、發布目前累積修改。B5 五項核可 5/5，並非全站或最終成品驗收。
- 首頁突出既有十二站製程概覽；CH04、05、06、07、08、09、10、19、20、21 標題及原重點前置、重複旅程資訊合併、目錄與字級工具流內化、桌面與手機圖面閱讀改善。保留正文、來源、照片與互動入口。
- 修正 CH08 polishing pad 誤連 Bond Pad；校正 CH04／CH21 參考圖身分與 CH21 公分尺熱點；修正各批限定英文動態字句及中英技術語意。CH09 聲微流明列教學模型；CH10 計算器／曲線依核可改固定 J=2 MA/cm²、T=105°C 的相對壽命比值，並共用 currentJ，不再宣稱未校準絕對年限。
- 沿用各批有效局部 L2 與真正 AGY 限定靜態審查。B5 原 218 通過與 9 失敗收據保留，失敗由定向 50/50 補驗解決；相對模型定向 80/80。此次發布準備只比對指定來源雜湊、版本差異及 Git 暫存內容，不重跑產品測試。
- package.json、index.html、app.js 中英頁尾及版本斷言同步為 2.11.0；斷言只更新預期版本，未移除或弱化檢查。既有首次繁中及儲存語言偏好保持不變，與最新「English 預設」要求有待釐清，未默改。
- 限制：模型為未校準教學示例，AGY 未親自操作或重跑測試。只有首頁與上述十章閱讀樣板已驗收；其他十五章及三附錄未納入本批驗收，不宣稱全站完成。
- 發布狀態：本機候選；限定提交的完整 SHA 與暫存檔案清單由同任務 release-b5-evidence/publication-status.json 記錄。尚未 push／部署。既有 deploy.yml 所有 push／PR／手動觸發皆執行十支完整驗證及全產物參照檢查；本次發布授權未包含該範圍，因此在 push 前停止待決，不停用 CI、不另路發布。B6 規劃待正式發布後開始，未進 Stage 4；ZIP 由 Sam 手動處理。

## 未提交 B5 AGY 完成 · 2026-10-30（待Sam成果核可）

- Sam解鎖桌面後，原AGY對話092356a1-eb8e-4b71-b012-39b3ab115e15確認第二則未送，移除舊08、載入新版相對模型圖並替換文字及兩檔模型diff。依新增明確披露核可重試原Send一次成功；第一則封包與01–04不重傳，未改道，原拒絕／視窗阻擋解除。
- Gemini3.8FlashHigh實收九圖及最新差異，UI第二則時間晚上11:19，回覆五項無新增具體缺陷／無阻擋。主控指出calculator另有helper／公式／輸出變更、218通過＋9失敗、currentJ動態依據為主控80/80、5.20:1來自原50項computed CSS，以及聊天跳脫格式不是bytes證據；晚上11:22短校正經AGY確認不影響原結論。
- AGY只靜態審查差異／圖與主控收據，未親自操作、測試、量測對比或校準模型。沒有新產品修正或重跑測試；原71／218有效與9失敗歷史／50補驗／模型80證據保留。相對壽命模型與其他模型來源限制不因AGY結論而消失。
- 原任務單一stage-execution-plan.md、B5 review-summary、agy-review／source、比較頁與manifest更新；九產品檔及修訂紀錄。B5五項本機交付及限定AGY完成，Sam成果Gate仍0/5，停Review Gate待核可，不進B6／Stage4。
- 版本2.10.1，HEAD 2b3471d5e8c275433a0d90b5a862280cc5d5ba6f，branch codex/fix-polishing-pad-link；無新提交或公開部署。未commit／push／merge／deploy／ZIP、額外付費或治理修改。

## 未提交 CH10 相對模型補正 · 2026-10-30 · B5（AGY待恢復視窗）

- Sam Sentinel_00bab9c17c988191807d1ccc096d7142明確同意CH10計算器／曲線改相對壽命，以及原AGY第二則五圖／指示傳送。這是範圍例外核可，不是B5成果核可；Sam仍0/5，下方原模型待決／傳送拒絕保留歷史。
- 僅data/curve-plotter.js新增relativeEmLifetime及CH10定義、data/calculators-data.js加入helper import並改CH10公式／文案／輸出。固定Jref2MA/cm²、Tref105°C=378.15K，r=(2/J)²exp[(0.9/8.617e-5)(1/(T°C+273.15)−1/378.15)]；n2、Ea0.9eV沿用教學假設。r1是參考定義、不指定年限。曲線讀currentJ、範圍0.5–5，卡／曲線／操作點共用函數。原電阻率、其他章節與工程頁籤保留。
- 本次明確授權替換了原約2.82×10¹²years輸出，不能繼續聲稱該公式／年限未改。新模型仍非校準可靠度預測或產品合格；原CH10工程頁籤帽層模型及CH07兩套近似亦不能互為校準。
- 唯一新定向L2 80/80（run-20261030T224026-f711f5fd）：兩檔before/after hash與HTTP身份、其他章節bytes及電阻率保全、數學參考及趨勢、EN1440×1000與ZH390×844實際J/T控制、卡／曲線／工作點／語意／裁切／Escape焦點、page-console error0。結果1.000→J4時0.250→T110時0.174；圖工作點顯示至2位小數、卡3位，並非數值矛盾。
- 主控實看新中英完整計算器圖；僅截圖時展開modal捲動內容並還原，原viewport／scroll幾何另存。既有218有效及50項補驗重用，未整批或全站重跑。新model-change.patch、model-definition.md與results.json存原task/stage3-b5-evidence/relative-model；累計九產品檔。
- AGY新披露授權已取得。原對話092356a1-eb8e-4b71-b012-39b3ab115e15可讀AX，確認五附件及舊文字仍在草稿；但視窗截圖全黑，Escape／公開Raise皆failed to activate captured window。本輪沒有按Send、沒有再次自動審查拒絕，一次送出重試尚未使用，沒有繞路。已請恢復桌面／原視窗；恢復後須換掉草稿舊08及舊指示，再依授權送一次。本機08與完整新指示／diff已備妥，第一則已送資料不重傳。
- 單一計畫、B5 Plan/Actual與本機比較已更新模型已修／AGY技術阻擋；成果Gate仍0/5，不得冒稱AGY完成。版本2.10.1、HEAD 2b3471d5e8c275433a0d90b5a862280cc5d5ba6f未變；未commit／push／merge／deploy／ZIP、額外付費或安全設定變更，不B6／Stage4，線上未更新。

## 未提交 B5 本機候選 · 2026-10-30 · CH07／CH10（AGY送出被拒、模型待決）

- B4含技術文案補正已由Sam Sentinel_3ba407e15c4c81919e89066ef3c42150核可5/5；B5 CH07／CH10範圍由Sentinel_a0054f95017481918565fa701d7687b2核可。本批成果未核可，Sam Gate0/5；歷史條目保留當時狀態。
- 八產品檔限定兩章：app.js、design-system.css、engineering-diagram-reader.js、engineering-object-controls.js加入既有樣板與限定語系／calculator class；engineering/ch07.js、engineering/ch10.js、engineering/shared.js及data/calculators-data.js改兩章指定文字。標題及各原五點重點前置、完全重複旅程合併、TOC／字級進閱讀流；桌面圖約551→888.34px、手機347px單欄。正文資料、照片、來源、公式、參數、運算輸出保留。
- 補SVG／控制／動態分支英文，CH10六步驟文字漏翻已修。移除未建模的完全活化／零擴散／產品認證保證，保留原數字並標教學示例；MTTF統一mean／平均、CH07峰值為體積濃度而非dose／表面峰值，CH10表面散射近似不假稱獨立晶界模型。逐項old/new/reason在原任務b5-copy-edits.json、copy-findings.md。
- 基準71/71（run-20261030T191549-97de2814）；修後218通過9失敗（run-20261030T191734-d73368a3）保留原紀錄：七筆同一步驟漏翻、一筆runner未打開sidebar、一筆完成旗標衍生失敗。僅定向補驗50/50（run-20261030T192607-323434a4）解決上述失敗並補徽章對比5.20:1／Escape與焦點，未重跑整批。只EN1440×1000與ZH390×844、兩章代表動態；page／console error0，主控親看前後／最終圖。不是全站、真機或完整參數認證。
- 真正AGY對話092356a1-eb8e-4b71-b012-39b3ab115e15／Gemini3.8FlashHigh已收到八檔diff封包及01–04四圖，只回覆收件確認。05–09五圖已載入編輯器，但第二則Send message遭自動核准審查拒絕，理由未認定特定本地證據披露授權；只讀確認附件及指示仍在草稿，該送出未執行，未重試或換路。不能聲稱五圖尚未上傳或AGY已完成；完整拒絕與待確認記於原任務stage3-b5-evidence/agy-review.md。
- 技術待決：CH10同屏曲線100/J²任意尺度值25與數值卡約2.82×10¹²years不同尺度；曲線讀currentDensity、calculator用currentJ，操作點可能固定預設（原碼推論，未另動態重現）。本輪未改curve-plotter、公式或輸出。需先決定相對教學尺度或取得校準來源再顯示絕對年限，再接參數並定向驗證；不任意調常數。CH07兩處模型近似也不能互相校準。第五項不能稱技術完全達成。
- 單一stage-execution-plan.md、stage3-b5-evidence/review-summary.md、delivery-manifest.json與stage3-b5.patch可追溯。本機比較http://127.0.0.1:5320/stage3-b5-review.html，操作4635/#ch07與#ch10；僅同機預覽。
- 版本2.10.1、HEAD 2b3471d5e8c275433a0d90b5a862280cc5d5ba6f，branch codex/fix-polishing-pad-link；無新提交SHA，既有dirty保留。停B5待解除AGY阻擋及Sam模型決策／成果Gate，不下一批或Stage4。未commit／push／merge／deploy／ZIP，無額外付費或安全／治理修改，線上未更新。

## 未提交技術文案差異補正 · 2026-10-30 · Stage 3-B4（待 Sam 成果核可）

- Sam Sentinel_2ead064607a08191818173960542c5d9指定「先處理 B4 列出的技術文案差異」，並非B4成果核可；Sam仍0/5，不進下一批。
- CH08診斷卡中英統一為各缺陷的檢查方向及依製程驗證，移除未支持的1–2.5nm敘述，原相鄰1.5nm保留並標示示例。密度圖／圖說不再有另一套無條件30%～50%或完美平坦／消除起伏保證，原35%～50%卡明示為教學示例，實際依製程設計規則。
- CH09計算器中英介紹與輸出註記明示Fdrag/Fvdw百分比不是PRE，SC-1化學未建模；移除99%PRE承諾。沒有改公式、參數、運算輸出或先前microstreaming／polishing pad修復。
- 新影響僅engineering/ch08.js、engineering/shared.js兩個CH08圖說字串與data/calculators-data.js的CH09說明；B4累計八產品檔。逐項原句、修正與來源記於task/stage3-b4-evidence/technical-copy-review.md；一般原書缺逐項依據，SkyWater PDK僅支持規則適用條件，不用其數字校準教材；指定論文DOI未能開啟，未引用二手摘要當校準。
- 一次最小L2 112/112（run-20261030T154853-00991a12）：三檔反向字串後逐bytes等於原檔，前次CH09工程／glossary hash保全。僅CH08缺陷卡、CH09計算器EN桌面／ZH手機四情境，六張原生畫面實看；30→40nm時0.62→0.83nN、39.9%保留，page／console error0。舊211／53／42有效契約證據重用，未整批重跑。
- 原AGY對話092356a1-eb8e-4b71-b012-39b3ab115e15／Gemini3.8FlashHigh實收本次三檔diff封包與四圖，確認文意一致、無新增具體缺陷或阻擋；只靜態補審，未親自操作／校準，不重審全輪。回覆與附件hash保存於同一agy-review.md／agy-review-source.json補審欄。
- 版本2.10.1，HEAD 2b3471d5e8c275433a0d90b5a862280cc5d5ba6f未產生新提交。仍是未提交本機候選；無commit／push／merge／deploy／ZIP或額外付費，線上未更新。單一計畫與本機比較5320/stage3-b4-review.html已更新，停B4成果Gate待Sam。

## 未提交文案校正與 AGY 完成 · 2026-10-30 UTC · Stage 3-B4（待 Sam 成果核可）

- Sam以Sentinel_3b28be9f96b48191a6da4e5a25b38634「一起核可」，明確允許CH09最小文案校正，以及B4指定封包／九圖送原AGY對話。這不是成果核可，Sam B4 Gate仍0/5；下方首次被拒條目保留歷史。
- 僅engineering/ch09.js兩個文字表達式：高頻狀態改Controlled microstreaming (teaching-model regime)／受控聲微流（教學模型區間），移除盾牌；相鄰註記移除無條件零損傷及2nm GAA保證，指向原PRE計算欄。公式、參數、運算輸出及低頻／過渡分支均未改。
- 只補EN桌面1.00／2.00MHz與ZH手機1.00MHz三態，42/42（run-20261030T133531-1786b2c0）；保留1.82x／98.1%及3.46x／99.9%，status對比7.68:1，文字未裁切，四圖實看。此輪數值斷言用既有英文fixed同參數紀錄，先前繁中觀測另留存；未重跑211／53或全站，不作模型校準。
- 先前Files動作確定未執行，收到新具體授權後原入口重新審核一次獲允許；原AGY對話092356a1-eb8e-4b71-b012-39b3ab115e15／Gemini3.8FlashHigh實收更新六檔diff與九圖，確認五項限定審查通過，無新增具體缺陷或阻擋。AGY只審靜態圖／diff／主控證據，未親自操作或跑測試；無需Claude第二意見。
- 保留原內容限制：CH08 Failure note語意及30%–50%／35%～50%差異、CH09低頻兩語字句及計算器SC1 99%原註記未校準。未宣稱全部技術正確、全站全英或來源重新認證。此輪已核可之高頻兩句矛盾已修，不再列未處理。
- 原任務單一stage-execution-plan.md已更新五項Plan／Actual及Sam0/5；stage3-b4-evidence/agy-review.md、agy-review-source.json、pre-copy.patch、pre-copy-followup與delivery-manifest.json可追溯。比較http://127.0.0.1:5320/stage3-b4-review.html；CH08／09預覽4635。
- 同一隔離worktree、HEAD 2b3471d5e8c275433a0d90b5a862280cc5d5ba6f、版本2.10.1，無新commit。停B4成果Gate待Sam核可，不下一批／Stage4；未commit／push／merge／deploy／ZIP、無額外付費或安全設定變更，線上未更新。

## 未提交閱讀樣板與英文修正 · 2026-10-30 UTC · Stage 3-B4（AGY 被拒未驗）

- B3成果已獲Sam核可5/5，B4僅CH08／CH09範圍已核可；本機五項證據就緒，尚缺必備AGY交叉審查，不能稱本批完整通過。Sam成果Gate仍0/5；以下舊條目保留歷史，最新狀態見原任務單一執行計畫。
- 六產品檔限定兩章閱讀helper／英文範圍；標題及原五點重點前置、僅完全重複旅程去重、TOC／字級流內化。桌面主圖550.84→888.34px、手機347px單欄；正文、來源、原照片、數字與互動保全。CH08 polishing pad不誤連，glossary-links.js未改，Stage0有效結果重用。
- CH08／09補齊模型SVG、動態提示、控制刻度與局部footer英文；CH09控制列及狀態深色、兩章計算器標題可讀。實看另修CH08中英研磨頭完整標籤分行移右加引線、CH09刻度11px三欄換行，無模型公式或技術數值修改。
- 局部基準69/69、修後211/211；29英文代表狀態未分類中文0，四個明示雙語術語及語言名稱精確例外。只對兩處畫面補驗53/53，未重跑211或前批；收據run-20261030T124541-f4bb0170、124713-e000178c、125425-628831d0。最後七圖及六頁籤實看，無page／console error；不等於全站認證。
- 原內容限制未擅改：CH09高頻EN固定「Zero Damage PRE >99%」與另外計算之PRE並非全區間相符，ZH無該宣稱；CH08ENFailure note 1–2.5nm與ZH主題不同、圖30%–50%／metric35%～50%原差異保留，待內容校正決策，未獲Sam接受。RCA local footer對齊原ZH Fe/Cu，70°C與公式保留，shared.js未改。
- AGY原對話092356a1-eb8e-4b71-b012-39b3ab115e15／Gemini3.8FlashHigh之Files入口遭自動審核拒絕：未認定具體B4資料外傳授權。尚未選檔／上傳／送出／取得回覆，不換路或重試，不冒稱審查完成。封包與九圖只在本機，精確阻擋及所需確認見原任務stage3-b4-evidence/agy-review.md。
- 證據stage3-b4-evidence/review-summary.md、delivery-manifest.json、stage3-b4.patch；本機比較http://127.0.0.1:5320/stage3-b4-review.html，操作4635/#ch08及#ch09。未驗全站、全參數／尺寸、真機、照片OCR或來源／模型校準；首次zh契約保留。
- HEAD仍2b3471d5e8c275433a0d90b5a862280cc5d5ba6f，版本2.10.1，無新commit。未提交／push／merge／deploy／ZIP／額外付費／治理修改，線上未更新。停B4，先解除AGY阻擋及完成審查再供Sam成果Gate，不下一批或Stage4。

## 未提交閱讀樣板與英文修正 · 2026-10-29 UTC · Stage 3-B3（待 Sam 成果核可）

- B2含可讀性補正已獲Sam核可5/5；Sam另核可B3 CH05／CH06範圍。本批五項技術交付與AGY審查完成，Sam成果Gate仍0/5。以下舊條目保留當時歷史，現行狀態以原任務單一執行計畫為準。
- 六產品檔限定加入兩章閱讀helper／英文白名單，章節標題及原重點前置、完全重複旅程去重，TOC／字級流內化。桌面主圖550.84→888.34px、手機347px單欄；保留正文、數字、來源、照片與互動。
- CH05／06補齊模型SVG、動態提示及footer英化；CVD補現有繁中教學趨勢邊界，公式未改。CH05徽章白底深紅綠、兩章計算器深色標題；CH06中英文鞘層完整名稱／括註／Vdc分三行移至腔壁外，未改結構圖形。
- 一次局部L2修後230/230，35英文代表狀態未分類中文0；四個明示雙語詞彙及語言名精確例外。圖面觀察追加EN鞘層兩態與CVD質傳分支8/8，再僅ZH鞘層Fit／Reading5/5；沒有重跑已過套件。page／console error0；基準79/79。收據run-20261030T024255-34146593、024601-3da320fe、025132-6e3ac305。
- AGY沿用原Gemini3.8FlashHigh對話092356a1-eb8e-4b71-b012-39b3ab115e15，實收六檔diff／摘要與九張圖，未提阻擋性缺陷；未親自動態操作。旅程／重點、圖09無尺規、測試與class改動描述經校正並確認，未追加產品重做、重測或Claude審查。
- 同任務stage3-b3-evidence/review-summary.md、agy-review.md、delivery-manifest.json、stage3-b3.patch可追溯；本機比較http://127.0.0.1:5320/stage3-b3-review.html，操作4635/#ch05及#ch06。未驗全站、全尺寸參數、真機或照片OCR；原來源／教學模型未重新認證，首次zh契約保留。
- HEAD仍2b3471d5e8c275433a0d90b5a862280cc5d5ba6f，版本2.10.1；無新commit。未commit／push／merge／deploy／ZIP，未額外付費或改治理。停B3成果Gate待Sam核可，不下一批／Stage4，線上未更新。

## 未提交可讀性補正 · 2026-10-29 · Stage 3-B2 Gate 釐清

- 前次將 CH19 徽章與 CH21 計算器標題列既有低對比卻統稱技術完成，處置不充分；兩項均屬本次限定可讀性缺陷，已最小修正，下面初次交付紀錄保留當時狀態。
- 僅 design-system.css、engineering-object-controls.js、engineering/ch19.js 新增章節限定 class／狀態色；CH19 徽章白底深紅綠橙，CH21 計算器標題深色。文字、數值、公式、來源、事件未改。最低對比 6.47:1／16.30:1。
- 只補兩處 1440×1000 EN 及各一 ZH；滑桿、三種 CP 狀態、計算器數值與 Esc 實測通過，錯誤0。原43斷言37通過、6筆誤抓文字footer之數值斷言保留；以同次 records 離線精確限定更正6/6，沒有重跑瀏覽器或132／108。收據run-20261029T215430-e6f45ad4及readability/assertion-correction.json。
- AGY 原 Gemini 對話僅補看兩張局部英文圖及三檔小差異描述，確認可讀、未提具體缺陷，未親自操作；不是全部AGY重審。證據見原任務stage3-b2-evidence/agy-review.md與readability.patch。雙語例外與四項證據歸因更正已在原review-summary.md明確說明。
- 本次兩處已修無產品阻擋，五項限定技術證據完成；Sam B2成果Gate仍0/5待核可，不進下一批／Stage4。未commit／push／merge／deploy／ZIP，無新SHA與版本，線上未更新。

## 未提交閱讀樣板與英文修正 · 2026-10-29 · Stage 3-B2（待 Sam 成果核可）

- Sam已核可B1成果4/4及B2 CH19／20範圍，並新增首頁／CH04／CH21／CH19／CH20定向英文補查。本批四項原交付保留，英文完整性另列第五項；Sam成果Gate仍待核可0/5。單一計畫記錄最新核可，下面B1條目保留當時交付歷史。
- CH19／20套用既有標題／重點前置、完全相同旅程去重、TOC／字級流內化及桌面圖拓寬／手機單欄。主圖550.84→888.34px，手機347px。保全教材／來源／照片／計算與互動。
- 補齊CH04 PR／scan及CH19／20 SVG、metric note、動態提示英文；共用reader／模型界線／複製錯誤與aria文字限指定四章，書籤／站外導航title限指定頁。修正CH19英文長句裁切與CH20控制區對比。共七個產品檔，本批index.html未改。
- 局部L2：132/132；五頁108英文狀態未分類中文0。八個術語中英對照、黃光地域用語及「中文」切換名稱為精確例外，非全站零漢字。原英文metrics空欄不當保全證據，數字依預設SVG比較及diff。七態補驗45/48，僅CH20三態對比不足；修純白後僅四態18/18，保留失敗不全套重跑。
- AGY沿用原Gemini3.8FlashHigh對話092356a1-eb8e-4b71-b012-39b3ab115e15，實收限定封包與九張真實畫面，五項技術符合。未親自操作網站／真機；底色、逐字保全及教材／工程檔hash歸因已校正。無新增產品修正或Claude重複審查。
- 證據：同任務stage3-b2-evidence/review-summary.md、agy-review.md、delivery-manifest.json、stage3-b2.patch；收據run-20261029T210416-badf1a82、run-20261029T210417-b7832c91、run-20261029T211912-ea2f0e82、run-20261029T212345-a338877f。比較http://127.0.0.1:5320/stage3-b2-review.html，僅本機。
- CH21既有計算器標題對比、CH19灰底狀態徽章未修；未重新驗證照片來源真實性／模型認證，未全面OCR、全站、全尺寸或真機。現行首次zh保留。停B2 Gate不進下一批／Stage4；未commit／push／merge／deploy／ZIP，版本2.10.1，基準HEAD仍2b3471d5e8c275433a0d90b5a862280cc5d5ba6f，線上未更新。

## 未提交閱讀樣板 · 2026-10-29 · Stage 3 首批僅 CH21（待 Sam 成果核可）

- Sam已核可Stage2四項及本批範圍；沿用原隔離分支與單一stage-execution-plan.md，Stage0／1／2成果保留。
- app.js樣板條件加入CH21，沿用CH04原helper前置標題與原五項重點、僅去除完全相同旅程副本；TOC／字級移入閱讀工具區。design-system.css桌面split選擇器加入CH21，主圖約551→888px，手機維持347px單欄。僅兩個產品檔，本章教材、數字／模型、來源、照片及控制元件未改。
- 最小L2：英文1440×1000與繁中390×844；初輪71/72，唯一手機熱點擷圖問題由靜止指標在自動捲動時觸發mouseleave造成。僅補驗失敗契約3/3通過，無產品追加修改，保留歷史失敗；未重跑其餘71項或Stage0～2套件。AGY在原對話審閱限定diff、有效證據與八張前後圖，四項符合，未見阻擋性缺陷；AGY未親自操作網站／真機。
- 證據：同任務stage3-b1-evidence/，主收據run-20261029T184807-c39e5e5f、補驗run-20261029T185058-dd2b4f24、agy-review.md、delivery-manifest.json。比較http://127.0.0.1:5320/stage3-b1-review.html，候選http://127.0.0.1:4635/#ch21，僅本機。
- 停首批成果Review Gate，Sam待核可0/4；不進下一批／Stage4。未驗全站、全尺寸、真機或多點觸控；現行預設zh保留。未commit／push／merge／deploy／ZIP，沒有新commitSHA，版本仍2.10.1，線上未更新。

## 未提交圖解校正 · 2026-10-29 · Stage 2 CH04／CH21（AGY 已完成，Sam 已核可）

- 沿用已核可 Stage 0／1 的隔離分支 `codex/fix-polishing-pad-link`，基準 2.10.1／`2b3471d5e8c275433a0d90b5a862280cc5d5ba6f`。未產生新 commit SHA 或提高版本。
- CH04／CH21 兩張原照片位元組保留；補 Wikimedia Commons 原頁、作者、授權與處理說明。CH04 正名 EVG-620／MA-150 對準曝光設備；CH21 為 3D Orthogonal Quilt Packaging 參考樣品，不能當成 CoWoS／SoIC 實物證據。無來源支持的倍率／視野／量測規格改為來源未提供。
- CH21 #3 保持原座標，明確標為公分尺；其他熱點只指可見物件，不猜測內部 C4／RDL／TSV。兩個來源照片的熱點說明移到圖下，燈箱卡移頁尾，避免手機裁切與遮點。
- CH04 EUV／High-NA 改為反射光學原理示意，High-NA 兩軸4×／8×；標明簡化光路、非按比例。CH21 補英繁標籤及模型界線，兩章工具英文入口限定啟用。教材正文、原計算數字／公式、原圖與非目標照片資料保留。
- 定向 L2：81/81，收據 `run-20261029T165751-c46eec0b`；英文桌面1440×1000／繁中手機390×844。首輪手機燈箱遮點失敗已局部修正。收尾英文文字與閱讀工具另33/33，收據 `run-20261029T170641-54ccc98f`；不重跑81項或Stage1的103項，不跑全站／完整套件／真機。
- AGY 首次附檔因授權未被認定而遭自動審查拒絕；確認未執行後，父層提供 Sam 持續協作授權的新證據，原操作重新審核一次獲允許，未繞過拒絕。既有 Antigravity／Gemini 3.8 Flash High 對話 `092356a1-eb8e-4b71-b012-39b3ab115e15` 已實收限定封包與4＋5張圖，S2-1～S2-4均判定符合，未提出阻擋性產品缺陷。審查者將待補EUV圖語系誤記繁中的描述已校正為英文，無產品修改或測試重跑，無需Claude重複審查。AGY未親自操作瀏覽器／真機，僅閱附檔。沒有改安全設定或額外付費；完整授權歷史與來源見同任務 `stage2-evidence/agy-review.md`。
- 單一計畫與證據：`C:/Users/Sam/Documents/Codex/2026-10-29/task/stage-execution-plan.md`、`stage2-evidence/`；比較頁 `http://127.0.0.1:5320/stage2-review.html`，候選 `http://127.0.0.1:4635/#ch04`／`#ch21`，僅限本機。精確差異與雜湊在 `stage2.patch`／`delivery-manifest.json`。
- Stage2 四項實作、局部驗證與AGY交叉審查已完成；Sam於 Sentinel_6c1512b0babc819185be4a435916ea9a 回覆「核可」，Gate4/4。既有繁中首次預設／語言偏好保留，英文預設交接矛盾待回覆。CH21模板擴章、全站與真機未驗。原AGY授權阻擋已解除。Stage3只有分批原則，尚無已核可的具體首批；本輪在同一計畫提出僅CH21閱讀樣板推廣及四項驗收，停批次範圍Gate，未實作；未commit／push／merge／deploy／ZIP，線上未更新。

## 未提交樣板 · 2026-10-29 · Stage 1 首頁與微影章節（Sam 已核可）

- 基準仍為 2.10.1／`2b3471d5e8c275433a0d90b5a862280cc5d5ba6f`，沿用 `codex/fix-polishing-pad-link` 未提交工作樹與已驗收 Stage 0。
- 首頁：既有 12 站製程流程移到部別目錄前，以紙白、青綠、深色文字整理層級；站點資料、CTA 與鍵盤操作保留。
- ch04：標題與原五項要點前置；只合併文字相同的重複 WaferTrack；保留頁首／頁尾章節導覽。TOC／字級工具改在文件流內，主工程圖桌面可用寬度約 551→888px；四種圖面模式、來源照片、放大與焦點返回保留。圖面工具英文只套用 ch04。
- 產品差異限 `app.js`、`design-system.css`、`engineering-diagram-reader.js`、`engineering-object-controls.js`；保留繁中預設與既有語言偏好。未改教材、數值、模型或照片來源；未動 ch21 熱點。
- L2：`scripts/test-stage1.mjs` 最終 103/103；首頁／ch04、中英、1440×1000／390×844 畫面保全；英文桌面與繁中手機驗鍵盤選站、目錄／字級、圖面模式、全螢幕／照片焦點返回與語言切換。只以 ch03 作離開 ch04 的工具復位邊界。未跑全站或完整套件。
- 唯讀覆核發現並修正前置重點錨點及手機字級；最後覆核無剩餘阻擋。其後依 Sam 指示，由真正 Antigravity／Gemini 3.8 Flash High 完成限定 diff、既有結果及 8 張桌面／手機圖的交叉審閱，未提出阻擋性缺陷；已校正把既有圖面工具誤稱新增的描述。本次只更新紀錄，產品檔雜湊不變，沒有重跑 103 項。AGY 未親自操作瀏覽器或真機；真機觸控與多點手勢未驗。來源對話 092356a1-eb8e-4b71-b012-39b3ab115e15，結果見同任務 stage1-evidence/agy-review.md；後續 Sam 已明確核可 Stage 1 四項。
- 單一計畫：`C:/Users/Sam/Documents/Codex/2026-10-29/task/stage-execution-plan.md`；前後比較：`http://127.0.0.1:5320/stage1-review.html`；本機候選：`http://127.0.0.1:4635/#ch04`。證據在同任務 `stage1-evidence/`，最終互動收據 `run-20261029T125617-3895b03e`。
- Stage 1 技術交付完成且 Sam Gate 已核可4/4；後續 Stage 2 狀態見上方新紀錄。未 commit／push／merge／deploy，沒有新 commit SHA，線上未更新；版本未提升。

## 未提交修補 · 2026-10-29 · Stage 0 拋光墊術語消歧（Sam 已核可）

- 基準：2.10.1，`2b3471d5e8c275433a0d90b5a862280cc5d5ba6f`；隔離分支 `codex/fix-polishing-pad-link`，尚無新 commit SHA。
- 原因：術語表將 Pad 列為 Bond Pad 縮寫，原自動連結只比單字，將 CMP 拋光墊語境的 pad 連成焊墊。
- 修改：`glossary-links.js` 在文章含 polishing pad 時排除歧義的 Pad 縮寫候選；完整 Bond Pad／中文焊墊，以及無拋光語境的 Pad 功能保留。沒有修改教材、術語資料或圖表。
- 定向 L2：`scripts/test-glossary-pad.mjs` 的七個術語案例與第 8 章英文頁，共 18 項斷言；原版 6 項失敗，修後 18/18 通過。只用本機 Edge 1440×1000，不跑完整套件或全站掃描。
- 保全：第 8 章前後 325 個數字片段、7 個 SVG 雜湊一致，章節來源與 canonical 位元組相同。
- 狀態與限制：本機未提交 diff；版本仍為 2.10.1，未 commit／push／merge／deploy，尚非正式發布候選。含拋光墊語境時單獨 Pad 保守地不自動連結；未驗全站其他同形術語。
- Stage 0 已由 Sam 明確核可，允許進入 Stage 1；核可不包含 commit／push／merge／deploy。ch21 熱點修正仍未開始。單一執行計畫及 Plan／Actual：`C:/Users/Sam/Documents/Codex/2026-10-29/task/stage-execution-plan.md`；定向證據位於同目錄 `pad-evidence/`。

## 2.10.1 · 2026-10-28 · 段落示意圖補畫漏掉的註記，手機圖說不再捲出畫面

- 原因：2.10.0 部署後的獨立檢查發現兩個問題。
  - 比較圖不畫要點的 `noteZh`／`noteEn`，循環圖不畫步驟的 `noteZh`／`noteEn`。規格裡寫好的 19 則註記（中英共 38 段文字）在 8 張圖中沒有出現，例如 ch15「以及最近出過問題的製程」、ch17「通常比規格界限窄」、ch24「溫度越高漏電越快」。
  - 手機 390 寬時，圖面可左右滑動，但圖說跟著圖一起捲動；滑到右側後，「示意 · 未按比例」標章與圖說就移出畫面。抽查 5 章、中英文共 54 張圖（含既有章節示意圖），全部如此。
- 根因：
  - 渲染器的比較圖與循環圖只讀標籤欄位，規格卻允許任何節點帶註記。
  - 測試只檢查規格文字的長度與用字，沒有檢查文字是否真的畫進圖中。
  - 版面檢查只看「畫出來的文字」有沒有重疊或截斷，看不到沒畫出來的文字，所以沒有攔下。
  - 圖說捲出畫面，是 2.10.0 新增的手機橫向捲動規則沒有固定圖說造成的。
- 修改：
  - `section-diagrams.js`：
    - 比較圖的要點可在上方加列標題（`keyZh`／`keyEn`），下方加補充（`noteZh`／`noteEn`），字級較小、顏色較淡，列高隨內容增加。
    - 循環圖畫出步驟註記；環的縱向半徑依方框高度放大，避免同側上下兩框重疊。圖高改為依內容計算，原本固定 300，無註記的 ch00 循環圖因此少 32 單位空白。
  - `data/section-diagrams.js`：ch19「兩種晶圓測試」與 ch20「常見的封裝形式」的註記其實是列標題（測什麼／目的／簡單來說、常見用途）。欄位名稱由 `note` 改為 `key`，文字不變。
  - `design-system.css`：640px 以下圖說改為 `position: sticky; left: 0`，滑動圖面時標章與圖說留在畫面內。
  - `scripts/test-section-diagrams.mjs`（防再發）：
    - 規格中每段中英文字都必須出現在圖中；圖內文字只在 SVG 內找，圖說只在 figcaption 內找。
    - 比較圖的列標題與補充也納入長度檢查。
    - 用 2.10.0 的程式碼執行新測試會失敗，修正後通過；逐段計數 2.10.0 漏畫 38 段，修正後 0。
  - 版本 2.10.0 → 2.10.1：`package.json`、頁尾（`index.html`、`app.js` 中英文）與版本門禁 `scripts/verify-extended-features.mjs`。
- 驗證（本機 Windows、node 24、Edge）：
  - `npm run verify` 結束碼 0；`scripts/build-site.mjs` 通過（188 個檔案、141 個相對參照）。
  - 版面：192 張圖逐一檢查，重疊、截字、超出方框、拆字、標點行首都是 0。另新增方框互相重疊與超出圖框兩項檢查，結果也是 0。
    - 這項檢查用壓力測試確認有效：六步驟、每步都有長註記的循環圖，在縱向半徑固定時抓到 2 處重疊，放大後為 0。
  - 與 2.10.0 的輸出逐張比對：192 張中 142 張逐位元組相同。8 張有註記的圖（中英共 16 張）內容如預期改變。其餘 16 張比較圖（中英共 32 張）只有文字基線移動 0.025 單位，肉眼看不出。ch00 循環圖（中英 2 張）高度減少 32 單位，形狀不變。受影響的 8 張圖已目視確認。
  - 實際網站：28 章 × 中英文 × 1440／390 共 112 次載入。384 個插入位置全部找到；頁面錯誤、HTTP 錯誤與水平溢位都是 0；步驟字母以外的圖內最小字至少 9.5px。
  - 手機圖說：390 寬下 5 章、中英文共 54 張圖都滑到最右。2.10.0 有 54 張的圖說移出畫面，修正後 0 張。
  - 回歸：`_site/` 60 個路由問題為 0。
- 已知限制：
  - 中文在兩字詞中間換行（例如「電｜荷」）仍可能出現，這是中文排版允許的斷行，本版不處理。
  - 瀏覽器層檢查只在本機執行，沒有納入 CI。
- 提交／發布狀態：已推送、已部署。提交 `f2c8ec5dd43679456360c77cf98442cdf86a4b29`，main 由 `7a912cf` 快轉；GitHub Pages run `40697736594` 成功，`verify` 在 CI 上執行了新的「規格文字都要畫進圖中」檢查。
- 發布後線上驗證（2026-10-28）：
  - `section-diagrams.js`、`data/section-diagrams.js`、`design-system.css`、`app.js`、`index.html` 等 7 個網站檔與本機逐位元組相同；開發檔回應 404。
  - 112 次載入：384 個插入位置全部找到，頁尾版本都是 2.10.1，錯誤與水平溢位都是 0，步驟字母以外最小字 9.8px。
  - 在線上頁面 DOM 逐段比對規格文字，兩種寬度共 3376 段，缺少 0 段。
  - 390 寬下 192 張段落示意圖滑到最右，圖說移出畫面 0 張。
  - 回歸：60 個路由 0 問題；製程全景圖 17/17；SVG 對比門禁（132 個畫面、1572 個文字元素）通過。
  - 獨立檢查者看過 8 張受影響圖的 32 個畫面（中英文 × 1440／390），沒有違反契約。
    - 另記三項不屬缺陷的觀察：三步驟循環圖（ch05、ch16）下方留白偏多；手機圖說偶有單字成行（ch05、ch19）；術語自動連結會在圖說加底線。

## 2.10.0 · 2026-10-28 · 段落示意圖：96 張流程、循環、分層、對照與分支圖補在純文字段落

- 原因：使用者要求「多圖示多流程圖取代僅文字描述 以豐富專業性」。許多章節的步驟、因果與比較只用文字描述，讀者要自己在腦中拼出流程。
- 接案對帳（規則 0009 五項）：
  - 目標：在純文字段落補上可核對的示意圖，正文一字不刪；成功條件是每張圖都緊接在對應標題之後、中英文都有、手機可讀。
  - 基準：main `74b47e992b754078e2b126d4c324741c43385a27`（2.9.0，已部署）。
  - 範圍：只新增圖，不改寫正文、不換既有圖表、不加數字。「取代僅文字描述」解讀為「為純文字段落加圖」，不刪除文字。
  - 授權：本機分支 `feat/section-diagrams` 提交；推送與部署須另行授權。
  - 交付：本條目、對應提交與以下驗證證據。
- 修改：
  - 新增 `section-diagrams.js`，提供五種圖型：流程、循環、分層、對照、分支。
    - 五到八步的流程改成兩列蛇形排列，步驟以 A–H 字母標示，不用數字。
    - 換行依字寬平衡，英文單字與縮寫不拆開，標點不放行首；方框高度隨文字增加，最多四行，不截字。
  - 新增 `data/section-diagrams.js`，共 96 張圖：流程 36、分支 34、對照 21、循環 4、分層 1，分布在全部 25 章與附錄 B 現場行話，每章 2–5 張。附錄 A 術語總表與附錄 C 延伸閱讀沒有加圖。
    - 由 98 張提案經獨立查核而來：保留 63、修訂 33、刪除 2。
    - 圖內名稱取自該段正文，不帶數字。圖說的數字必須出現在該段正文。
    - 每張圖都標示「示意 · 未按比例」，並註明「沒有量測值」。
  - `app.js`：在既有年報圖表之後插入段落示意圖。
  - `chapter-figures.js`：匯出 `esc`、`frame`，`frame` 新增高度參數，預設值與原本相同。
  - `design-system.css`：640px 以下的示意圖改為可橫向捲動、最小寬度 600px。既有章節示意圖也一併套用，避免手機上字太小，沒有刪減任何內容。
  - `sourced-charts.js`：插入改用函式替換，避免圖內文字含 `$&` 時被當成替換樣式（8D gotcha 0028）。改前改後 56 份中英文輸出逐字相同。
  - 新增 `scripts/test-section-diagrams.mjs` 並加入 `npm run verify`。檢查項目：
    - 標題錨點中英文各對應唯一一個 h2；
    - 圖內沒有數字、沒有簡體字、長度在上限內；
    - 插入張數等於規格數，移除圖後正文一字不變；
    - 每張圖都緊接在對應標題之後；
    - `$` 符號原樣保留。
  - 版本 2.9.0 → 2.10.0：`package.json`、頁尾（`index.html`、`app.js` 中英文）與版本門禁 `scripts/verify-extended-features.mjs`。
- 驗證（本機 Windows、node 24、Edge）：
  - `npm run verify` 結束碼 0；`scripts/build-site.mjs` 通過。
  - 版面：中英文共 192 張圖逐一檢查，重疊、截字、超出邊框、拆字與標點行首都是 0；12 張縮圖總表已目視檢查。
  - 實際網站：28 章 × 中英文 × 1440／390 寬度共 112 次載入。預期的 384 個插入位置全部找到；頁面錯誤、HTTP 錯誤與水平溢位都是 0。
  - 手機字級：390 寬度下圖內最小字約 9.4px，只出現在步驟字母標記；其餘文字至少 9.5px。
  - 回歸：`_site/` 首頁、情境探索與 28 章在 1440 與 390 寬度共 60 個路由，問題為 0。製程全景圖生命週期 17/17 通過，SVG 對比門禁通過。
  - 同條件前後對照（ch16、1440 寬）：圖由 1 張增為 5 張，正文不變。
- 已知限制：
  - 示意圖是概念圖，不是量測或製程配方。
  - 瀏覽器層檢查（版面、實際網站、對比）只在本機執行，沒有納入 CI。
  - 發布後發現：比較圖的要點註記與循環圖的步驟註記沒有畫出（8 張圖、19 則註記），已在 2.10.1 修正。
- 提交／發布狀態：已推送、已部署。提交 `7a912cf8b03bdf8d6cbb7f880d148c928f71efe9`，main 由 `74b47e9` 快轉；GitHub Pages run `40693319301` 成功，`verify` 在 Ubuntu／node 22 通過並執行了新的段落示意圖檢查。
- 發布後線上驗證（2026-10-28）：
  - `section-diagrams.js`、`data/section-diagrams.js`、`chapter-figures.js`、`sourced-charts.js`、`app.js`、`design-system.css`、`index.html` 與本機逐位元組相同；`scripts/`、`package.json`、`README.md`、`revision-history.md` 回應 404。
  - 28 頁 × 中英文 × 1440／390 共 112 次載入：384 個插入位置全部找到，頁尾版本都是 2.10.0；頁面錯誤、主控台錯誤、HTTP 錯誤與水平溢位都是 0。步驟字母以外的圖內最小字 9.8px。
  - 60 個路由回歸 0 問題；製程全景圖生命週期 17/17 通過；SVG 對比門禁（132 個畫面、1572 個文字元素）通過。
  - 另以 5 位獨立檢查者看過線上 192 張圖與手機版面，再由反方查核者重現每項發現；版面與內容沒有違反契約，但查出上述漏畫註記與手機圖說捲出畫面兩項問題。

## 部署流程 · 2026-10-28 · 部署前執行門禁並只發布網站檔案（網站內容不變，版本維持 2.9.0）

- 原因：原本的 `.github/workflows/deploy.yml` 不跑任何驗證，`npm run verify` 只在本機執行，攔不住有問題的部署；而且整個 repo 根目錄都被公開，例如線上 `scripts/verify-hub.js` 回應 200。
- 修改：
  - 部署流程拆成 `verify` 與 `deploy` 兩個 job。每次推送與 PR 都先跑 `npm run verify`，再以新增的 `scripts/build-site.mjs` 建立 `_site/`。只有 main 的推送才上傳並部署，驗證失敗就不部署。
  - `build-site.mjs` 以 `git ls-files` 為來源，排除 `.github/`、`docs/`、`scripts/`、`README.md`、`revision-history.md`、`scenario-design-contract.md`、`package.json`、`.gitignore`。它也檢查產物內所有相對參照都存在，且大小寫完全一致（Pages 在 Linux 上區分大小寫）。
  - `_site/` 加入 `.gitignore`。
- 驗證（本機 Windows、node 24）：
  - `npm run verify` 通過。
  - 產物共 186 個檔案（排除 75 個），138 個相對參照全部存在。
  - 把 `_site/` 架成本機站：開發檔回應 404。首頁、情境探索與 28 章在 1440 與 390 寬度共 60 個路由，HTTP 錯誤、頁面錯誤、主控台錯誤與水平溢位皆為 0。
- CI 驗證：
  - 分支推送的 run `40676024382` 中，`verify` 在 Ubuntu／node 22 通過，`deploy` 依設計跳過。
  - main 的 run `40685560962` 中，`verify` 與 `deploy` 都成功。
- 發布後線上驗證（2026-10-28）：
  - 網站檔案回應 200；`scripts/`、`docs/`、`README.md`、`package.json`、`revision-history.md`、`.github/workflows/deploy.yml` 都回應 404。
  - 60 個路由（1440／390）的 HTTP 錯誤、頁面錯誤、主控台錯誤與水平溢位皆為 0。
- 未納入 CI：瀏覽器層門禁（`verify-svg-contrast`、`verify-atlas-lifecycle` 等）需要 Playwright 與 Edge。
- 提交／發布狀態：已推送、已部署。提交 `f6005964d2170f6d15abfa79690399b1a2981864`，main 由 `374416d` 快轉；GitHub Pages run `40685560962` 成功。

## 2.9.0 - 2026-10-24

### 新增功能與 50 輪微觀物理及廠務營運深度優化 (Rounds 141–190)
- **微影 PEB 酸擴散與 Mack-4 顯影速率動力學模擬器 (Stage 29 / Rounds 141–145)**
  - 新建 `data/litho-kinetics-data.js`，涵蓋 CAR 光阻曝光後烘烤酸擴散長度 (sigma) 與脫保護反應解算。
  - 實作 Mack-4 顯影速率模型 (Rmax, Rmin, n, mTh) 與光阻側壁角度 (SWA) 對比度評估。
- **等離子體電漿鞘層物理與 IEDF 雙峰模擬器 (Stage 30 / Rounds 146–150)**
  - 新建 `data/plasma-sheath-data.js`，涵蓋 Bohm 鞘層速度、Debye 長度與 Child-Langmuir 鞘層厚度計算。
  - 模擬雙頻 RF (60MHz/2MHz) 偏壓下離子能量分佈 (IEDF) 雙峰分離，以及高深寬比 HARC 蝕刻腰身 Bowing 與 ARDE 微負載。
- **熱氧化 Deal-Grove 與 Massoud 超薄增強動力學 (Stage 31 / Rounds 151–155)**
  - 新建 `data/oxidation-kinetics-data.js`，收錄乾氧/濕氧 Arrhenius 速率常數、(111) vs (100) 晶向增益與 Massoud 超薄膜 (<25nm) 指數增強修正。
- **薄膜複合應力與 Low-k 界面能量釋放率剝離評估器 (Stage 32 / Rounds 156–160)**
  - 新建 `data/film-stress-data.js`，整合內在應力與熱膨脹失配熱應力，以 Griffith 斷裂力學能量釋放率 G 評估 Low-k / Cu IMD 界面剝離與龜裂風險。
- **離子佈植 Pearson-IV 深度分佈與 TED 模擬器 (Stage 33 / Rounds 161–165)**
  - 新建 `data/implant-profile-data.js`，解算 B/P/As/Ge 四階動差 (Rp, Delta-Rp, gamma, beta) 剖面、PAI 通道效應抑制與 RTA 退火 {311} 缺陷暫態增強擴散。
- **先進 CMP 拋光 Preston 力學與圖案碟凹侵蝕模擬器 (Stage 34 / Rounds 166–170)**
  - 新建 `data/cmp-mechanics-data.js`，實作非線性 Preston 去除率、銅線寬度與圖案密度相依碟凹 (Dishing) / 侵蝕 (Erosion) 以及渦電流終點感測 (EPD)。
- **晶圓廠動態指派與爐管組批排程啟發式演算法 (Stage 35 / Rounds 171–175)**
  - 新建 `data/fab-dispatching-data.js`，包含 Critical Ratio (CR) 派工、動態 Q-Time 逾時防禦升級 (自動優先插隊) 與爐管多批次同熱歷程最佳化組配。
- **氣態微污染 AMC 4 大類別與 TXRF 表面金屬檢驗分析儀 (Stage 36 / Rounds 176–180)**
  - 新建 `data/contamination-monitor-data.js`，收錄 SEMI F21 標準 A/B/C/D 類別 AMC 衝擊 (光阻 T-topping 防禦) 與 TXRF 表面次 ppb 重金屬檢驗。
- **先進封裝微凸塊 IMC 動力學與柯肯達爾孔洞模擬器 (Stage 37 / Rounds 181–185)**
  - 新建 `data/imc-growth-data.js`，涵蓋 Cu-Sn / Ni-Sn 介金屬化合物 Arrhenius 擴散生長、微凸塊焊料完全消耗判別與柯肯達爾孔洞脆化風險評估。
- **觀念隨堂快測四重奏大滿貫 (112 題) 與全域工程進版驗證 (Stage 38 / Rounds 186–190)**
  - 更新 `data/quiz-data.js`，全站 28 個模組章節題庫全面擴充至每章 4 題 (共 112 題終極大滿貫)。
  - 全套自動化驗證腳本 (`scripts/verify-extended-features.mjs`) 擴充至 32 項斷言，`npm test` 100% 通過 (0 錯誤)。
  - 升級版號至 `2.9.0`，嚴格遵守規則 0003 淡色系無塵室面板與規則 0013 全純 ASCII 檔名。

## 2.8.0 · 2026-10-24 · 50 輪進階結構化工程優化大滿貫（Rounds 91–140 全譜系落地）

- 原因：接續使用者「再50輪」指示，在 v2.7.0（Rounds 41–90）的基礎上推進 Stage 19 至 Stage 28 共 50 輪進階工程深度優化，全面涵蓋電性測試熱圖、共性分析歸因、3D 熱應力翹曲、廠務遙測、光學近似修正、可靠度物理外推、工程量綱轉換、排隊延遲模擬與技術依存圖譜，並達成全站 84 道隨堂快測三重奏滿貫。
- 修改：
  1. Stage 19 (Rounds 91–95) 晶圓允收測試 WAT 12 大電性參數模型、49 點晶圓熱圖與統計箱型圖：新建 `data/wat-parametric-data.js`，支援 Vth、Idsat、Ioff、Rs、Tox,inv、BV、Rc、Via Chain、RO Fmax、Cov 等 12 大電性指標之 49 點晶圓熱圖與箱型圖 Cpk 統計分析。
  2. Stage 20 (Rounds 96–100) 晶圓缺陷 Pareto 二八分析與跨機台超幾何共性歸因儀：新建 `data/defect-pareto-data.js`，提供 80/20 缺陷排序、致死率加權與超幾何分佈跨機台共性分析演算法 (P-value)。
  3. Stage 21 (Rounds 101–105) 3D 先進封裝 Stoney 熱應力翹曲 Warpage 模擬器：新建 `data/warpage-simulator-data.js`，收錄 7 大封裝載板材料參數，定量推算 CoWoS、InFO、SoIC 與玻璃基板在迴焊 (260°C) 與常溫下的翹曲 (Smile / Cry) 輪廓與 JEDEC 門禁。
  4. Stage 22 (Rounds 106–110) 晶圓廠四大關鍵廠務 UPW / 特氣 / 洗滌塔 / UPS 遙測監控儀表板：新建 `data/fab-facilities-data.js`，建立超純水 (18.24 MΩ·cm / TOC / DO)、高純特氣 (9N/10N)、廢氣洗滌塔 (pH / VOC 沸石轉輪) 與不斷電雙迴路 (UPS) 遙測採樣與警報注入。
  5. Stage 23 (Rounds 111–115) 先進微影 OPC / ILT 幾何補償與空中成像展示器：新建 `data/opc-demonstrator-data.js`，模擬 Corner Rounding、Line-End Shortening、Iso-Dense Bias 次波長繞射失真，展示 Serif 襯線、Hammerhead 錘頭、SRAF 輔助圖形之光罩補償與晶圓空中成像。
  6. Stage 24 (Rounds 116–120) 半導體元件 WLR 晶圓級可靠度物理衰退與 10 年壽命外推模型：新建 `data/wlr-reliability-data.js`，收錄 TDDB (介電擊穿)、BTI (偏壓溫度不穩定性)、HCI (熱載子注入) 與 EM (電遷移 Black 模型) 4 大物理衰退模型，計算熱與電壓加速因子並外推 10 年使用壽命。
  7. Stage 25 (Rounds 121–125) 半導體製程關鍵量綱與工程單位全域高精度轉換器：新建 `data/unit-converter-data.js`，支援長度薄膜 (Å/nm/µm/mil)、氣壓真空 (Torr/mTorr/Pa/mbar/atm)、濃度 (wt%/ppm/ppb/ppt)、熱活化能 (eV/J/kcal/kT) 與佈植劑量之雙向精確浮點換算。
  8. Stage 26 (Rounds 126–130) 晶圓廠 Little 定律與 Kingman VUT 稼動率排隊延遲週期模擬器：新建 `data/queueing-simulator-data.js`，實作 Little's Law (WIP = TH * CT) 與 Kingman 方程式，動態繪製曲棍球棒 (Hockey Stick) 曲線，展現稼動率突破 85%~90% 時排隊週期呈指數暴增之物理現實。
  9. Stage 27 (Rounds 131–135) 跨章節工程技術先修依存拓撲 DAG 圖譜：新建 `data/learning-topology-data.js`，建立全書 25 正式章與 3 篇附錄之先修與延伸技術導航有向無環圖 (DAG)。
  10. Stage 28 (Rounds 136–140) 觀念隨堂快測 84 題三重奏滿貫題庫與 v2.8.0 里程碑旗艦版進版：`data/quiz-data.js` 擴充至每章 3 題（全站 28 章節 x 3 題 = 84 題滿貫覆蓋），版本號正式推進至 2.8.0（`package.json`、`index.html`、`app.js`），升級 `scripts/verify-extended-features.mjs` 達成 Rounds 1–140 全維度測試斷言 100% 通過。

## 2.7.0 · 2026-10-24 · 50 輪結構化深度工程優化大滿貫（Rounds 41–90 全譜系落地）

- 原因：響應使用者「繼續優化50輪」指示，承接 v2.3.0（Rounds 1–20）與 v2.4.0（Rounds 21–40）結構化深化脈絡，進行 Stage 9 至 Stage 18 共 50 輪全站工程能力跨維度大躍進，達成半導體製造核心知識庫全方位的定量可視化、故障排查工作台、修煉評測與個人化筆記系統。
- 修改：
  1. Stage 9 (Rounds 41–45) 物理速算器 2D 參數敏感度曲線繪圖儀：新建 `data/curve-plotter.js`，支援 Rayleigh 焦深、Arrhenius 反應速率、ARDE 蝕刻延遲、LSS 離子佈植深度、Black 電遷移、負二項良率與 Cpk 常態分佈動態連續二維曲線與工作點指示游標。
  2. Stage 10 (Rounds 46–50) 晶圓缺陷圖譜 16 模式互動矩陣：新建 `data/defect-patterns-data.js`，結構化收錄 16 種晶圓缺陷圖譜之實體特徵、嫌疑機台模組、物理肇因分析、SPC 關聯與 8D 緊急防堵指引。
  3. Stage 11 (Rounds 51–55) 8D 異常表單互動工作台與動態報告生成器：新建 `data/eight-d-data.js`，與全站 28 篇 OCAP 決策樹無縫串接，一鍵自動預填 D1~D8 跨部門半導體異常工程報告，支援前端編輯、`localStorage` 草稿暫存與標準 Markdown 格式匯出。
  4. Stage 12 (Rounds 56–60) 微觀薄膜沉積與蝕刻微步演進器：新建 `data/process-stack-data.js`，建立 Planar MOSFET、FinFET 與 GAA 奈米片橫截面薄膜演進模型，展示從基底、STI、閘極堆疊至金屬雙鑲嵌之 8 大步驟微觀演變。
  5. Stage 13 (Rounds 61–65) 觀念隨堂快測 56 道雙題滿貫與 8 大修煉領域掌握度：擴充 `data/quiz-data.js`，題庫由 28 題擴充至 56 題精實實務題（每章 2 題滿貫覆蓋），並建立 8 大工程領域分類與掌握度分析評估體系。
  6. Stage 14 (Rounds 66–70) 現場行話與工程術語反向雙向知識網：新建 `data/term-linker.js`，建立 245 筆術語與 43 筆行話的反向關聯索引，提供即時迷你懸浮卡 (Mini-Glossary Popover)、跨章節反向導航與 Web Speech API 語音朗讀。
  7. Stage 15 (Rounds 71–75) 無塵室天車 AMHS 智慧派工演算法與 OEE 瓶頸模擬：擴充天車調度模擬情境，支援正常運轉、超急件插單 (Hot Lot)、機台維護 (PM) 與 Q-Time 逾時警報動態遙測。
  8. Stage 16 (Rounds 76–80) 互動式微縮經濟學與小晶片 STCO 成本沙盒：新建 `data/stco-economics-data.js`，基於 300mm 晶圓 GDPW、負二項良率模型與 KGD / 鍵合良率，定量比較單晶片 (Monolithic SoC) 與小晶片 (Chiplet STCO) 之生產成本與損益平衡點。
  9. Stage 17 (Rounds 81–85) 個人化工程研習筆記與 3 色無塵室段落劃記系統：新建 `data/notebook-manager.js`，支援無塵室淡色三色螢光筆劃記 (琥珀黃、科技青、合格綠)、章節研習筆記便簽儲存、總覽抽屜導覽與 Markdown 筆記一鍵匯出。
  10. Stage 18 (Rounds 86–90) 全站全鍵盤快捷鍵矩陣 (Keyboard Maestro)、ARIA-Live 與 v2.7.0 進版大滿貫：版本號推進至 2.7.0（`package.json`、`index.html`、`app.js`），升級 `scripts/verify-extended-features.mjs` 達成 Rounds 1–90 全維度測試斷言 100% 通過。

- 驗證與發布：本地驗證全數通過（`npm test` 零錯誤、Stage 1 ~ Stage 18 全維度測試斷言 100% 通過、90 個路徑符合 ASCII 檔名規範、規則 0003 淡色系門禁全綠）。分支 `feat/50-round-deep-optimization` 快轉合併至 `main`（提交 `02ea95e`）並推送至 GitHub，GitHub Pages 部署成功（run 40027179751，59 秒）。線上站點回傳 HTTP 200 並成功載入 2.7.0 版。

## 2.6.2 · 2026-10-24 · 情境圖例與訊號圖表對比修復、複製 SVG 淺色調色盤匯出與全站目錄 100% 對齊

- 原因：
  1. 情境探索圖例（`.material-legend`、`.comparison-pair figcaption`、`.dispatch-role`）與訊號判讀圖表（`.signal-plot`、`.signal-axis`、`.signal-trace`）在淡色主題下遺留舊深色模式淡色文字與線條（`#edf8f6`、`#d5e4e8`、`#bcd3db`、`#dcebec`、`#71ece3`），白底對比度低於 2:1，嚴重違反 WCAG AA（$\ge 4.5:1$）。
  2. 點擊「複製 SVG」匯出的 SVG 程式碼保留原始深色屬性（`fill="#0f172a"` 等），貼至外顯工具（如 PPT、Figma）仍顯示深黑底色。
  3. 全站 28 章目錄（TOC）與正文 H2 標題存在 3 章順序或標題遺漏不一致：Ch 12 與 Ch 20 TOC 順序與正文相反；Ch 21 存在「已知25d扇出型與3d封裝條例總覽」TOC 與對應表格，卻缺少 `<h2>` 標題。
- 修改：
  1. `scenario-explorer.css`、`scenario-diagrams.js`、`signal-reading.css`：
     - 圖例標籤文字（目標薄膜 `#0d766e`、光阻 `#92400e`）、比較圖標題（`#0f172a`）、系統角色（`#0f172a`／`#475569`）、軸線標記（`#334155`）與訊號折線（`#0369a1`）全面升級高對比配色，對比度全部 $\ge 4.5:1$。
  2. `engineering-diagram-reader.js`：
     - 在 `portableDiagram(svg)` 中加入 `applyCleanroomPalette`，深色填色映射為 `#f8fafc` 淺色材質、漸層 `<stop>` 與文字同色相深色映射，並內嵌 `<style>` 標籤，匯出即具備完整淺色無塵室配色。
     - 同步更新 `scripts/verify-engineering-object-operations.mjs`。
  3. `data/chapters-data.js`：
     - Ch 12 與 Ch 20 TOC `headings` 及 `headingsEn` 順序調換以對齊正文 H2。
     - Ch 21 中英文正文於條例總覽表格前補回對應 H2 標題，全站 28 章目錄與正文達標 100% 對齊。
     - 更新 `scripts/verify-navigation-contract.mjs` 中的 `chapters-data.js` SHA256 基準（`5bc9f2e0...`）。
  4. 版本號推進至 `2.6.2`（`package.json`、`index.html`、`app.js`、`scripts/verify-extended-features.mjs`）。
- 驗證與發布：本地驗證全數通過（`npm test` 零錯誤、全站 28 章目錄滿貫對齊 155/155、複製 SVG 實測無黑底、WCAG AA 對比度達標）。分支 `feat/v2.6.2-contrast-svg-toc-repair` 快轉合併至 `main`（提交 `42ed478`）並推送至 GitHub，GitHub Pages 部署成功（run 40002294966，15 秒）。線上站點回傳 HTTP 200 並成功載入 2.6.2 版。

## 2.6.1 · 2026-10-23 · 規則 0013 檔名英文化（行為不變）

- 原因：規則 0013 要求修改含中文檔名的專案時，一併把檔名與目錄改為 ASCII 英文。本專案 81 個追蹤檔中有 28 個中文路徑，2.5.0、2.6.0 修改時都沒有遷移。依 Sam 決定，在本版以獨立提交完成。
- 修改：以 `git mv` 改名 28 個檔案，並同步更新 `index.html`、所有 JS／MJS import、`package.json` 驗證串、各驗證腳本中的路徑與 `README.md`。歷史條目中的舊檔名保留原文。`scripts/verify-hub.js` 新增檔名 ASCII 門禁：優先使用 `git ls-files`，沒有 Git 時改走訪目錄，並在訊息中標明使用的來源。
- 檔名對照：

  | 原檔名 | 新檔名 |
  |---|---|
  | `修訂紀錄.md` | `revision-history.md` |
  | `情境設計契約.md` | `scenario-design-contract.md` |
  | `工程物件.js` | `engineering-objects.js` |
  | `工程物件.css` | `engineering-objects.css` |
  | `工程物件操作.js` | `engineering-object-controls.js` |
  | `工程圖例閱讀.js` | `engineering-diagram-reader.js` |
  | `圖例檢視.js`／`圖例檢視.css` | `legend-viewer.js`／`legend-viewer.css` |
  | `延伸探索.js` | `extended-exploration.js` |
  | `情境圖例.js` | `scenario-diagrams.js` |
  | `情境探索.js`／`情境探索.css` | `scenario-explorer.js`／`scenario-explorer.css` |
  | `情境練習.js` | `scenario-practice.js` |
  | `章節連結.js` | `chapter-links.js` |
  | `訊號判讀.js`／`訊號判讀.css` | `signal-reading.js`／`signal-reading.css` |
  | `data/情境路徑.js` | `data/scenario-paths.js` |
  | `scripts/驗證圖例互動.mjs` | `scripts/verify-legend-interaction.mjs` |
  | `scripts/驗證圖例排版.mjs` | `scripts/verify-legend-layout.mjs` |
  | `scripts/驗證圖例檢視.mjs` | `scripts/verify-legend-viewer.mjs` |
  | `scripts/驗證圖例閱讀.mjs` | `scripts/verify-legend-reading.mjs` |
  | `scripts/驗證學習操作.mjs` | `scripts/verify-learning-operations.mjs` |
  | `scripts/驗證導覽契約.mjs` | `scripts/verify-navigation-contract.mjs` |
  | `scripts/驗證工程物件操作.mjs` | `scripts/verify-engineering-object-operations.mjs` |
  | `scripts/驗證延伸探索.mjs` | `scripts/verify-extended-exploration.mjs` |
  | `scripts/驗證情境互動.mjs` | `scripts/verify-scenario-interaction.mjs` |
  | `scripts/驗證探索回程.mjs` | `scripts/verify-exploration-return.mjs` |
  | `scripts/驗證訊號判讀.mjs` | `scripts/verify-signal-reading.mjs` |

- 驗證（2026-10-23，本機 headless Edge 與 node）：
  1. `npm run verify` 全串接通過，含新增的檔名 ASCII 門禁（83 個路徑，來源 `git ls-files`）；同一門禁套用到 v2.6.0 快照會逐一列出中文檔名並失敗。
  2. 靜態參照檢查：44 個 HTML／JS／CSS 檔、68 個相對 import／src／href 全部指向存在的檔案（另 1 個為瀏覽器頁內 import，屬誤判）。
  3. `verify-svg-contrast.mjs`（132 個畫面、1,572 個文字）與 `verify-atlas-lifecycle.mjs`（17 項）改名後重跑通過。
  4. 改名前後行為比對：10 支既有瀏覽器腳本、30 個「腳本×模式」組合，分別在 v2.6.0、改名前（`388694a`）、改名後執行，以結束碼與失敗原因比對。30 組改名前後一致；其中 11 組通過、19 組在三個版本都以相同原因失敗，屬既有問題。唯一一次原因不同的「圖例閱讀／操作」，三個版本各重跑 3 次，9 次失敗原因皆相同，判定為單次不穩定。`排版`、`保全` 兩模式需要先前產生的量測基準檔，無法重建，未執行；需舊版根目錄的模式統一指向 v2.6.0 快照。
- 既有失敗清單（v2.6.0 即存在，未處理）：圖例互動（基準、圖例、版面）、圖例檢視（基準、檢視）、圖例閱讀（操作、畫面）、學習操作（版面）、工程物件操作（模型、畫面）、延伸探索（導覽）、情境互動、探索回程（回程）、訊號判讀（基準、判讀、版面）。原因包含腳本寫死舊版本字串（例如期望「版本 1.4.0」）、引用不存在的證據檔，以及手機 312px 寬與 200% 字級的水平溢位。
- 已知限制：`C:\Users\Sam\AI-Workspace\docs\semiconductor-knowledge-hub\` 的舊驗證計畫與交付紀錄仍引用舊檔名，屬歷史紀錄，未修改。線上網址的 CSS／JS 檔名隨之改變；GitHub Pages 快取為 10 分鐘，發布後短時間內可能取得舊檔。
- 提交／發布狀態：已推送、已部署（2026-10-23，依 Sam「git push deploy」授權）。提交 `86aa4075f9a7b50cc43dd444fd351303103119fd`，與上一條同屬 2.6.1；main 由 `0a33424` 快轉後推送，GitHub Pages 部署 run `39922552067` 成功。發布後以 headless Edge 對線上站驗證：舊檔名回應 404、新檔名回應 200，Atlas 17/17、SVG 對比 132 個畫面／1,572 個文字通過，HTTP 錯誤 0。

## 2.6.1 · 2026-10-23 · 修正工程物件對比退化、正文表格錯誤標題與製程全景圖 Q-Time／天車計時器

- 原因：線上 v2.6.0 有四項缺陷。
  1. 28 個工程物件中有 50 個畫面帶大面積深色面板，文字又被強制改成深色，深字疊深底。例如 ch02 的「P 區」與 ch18 OCAP 整張圖幾乎看不見。
  2. 照片燈箱仍是深色畫布，標題是白字放在白底上。
  3. ch08、ch11、ch20、ch21 正文的表格儲存格被插入錯誤的 h2 標題與整段「現場異常徵兆」。
  4. 製程全景圖的「Q-Time 時效矩陣」按下後沒有內容；「天車調度模擬」關閉後計時器仍在跑，重開或切換語言後無法暫停。
- 根因：
  1. 對比退化（2.5.0 `bb76303` 引入，2.6.0 延續）：外框改成淺色時，只加了一層不完整的 CSS 覆寫。所有 SVG 文字一律改成深色，深色面板卻只對應 4 種顏色，其中 3 種是舊的外框底色、SVG 內部根本沒用到，實際最常用的 `#09131b`（76 處）、`#1e293b`、`#334155` 等都沒對應。流出原因是 `verify-light-theme.mjs` 只用正則檢查固定的 CSS 選擇器，不讀 SVG 內部填色，也不量實際渲染的對比。
  2. 燈箱（2.6.0 `0a33424` 引入）：header 與 footer 改成白底時，標題、按鈕與畫布沒有一起調整；門禁只檢查 `.photo-lightbox-modal` 的背景。
  3. 正文結構（2.0.0–2.0.3，`ed73cee`、`d05f563`、`653fdf8`）：插入「定量物理定律」表格時用 `String.prototype.replace`，表格文字裡的 `$&lt;`／`$&gt;` 被解讀成「整段比對字串」，`$&` 因此變成「本章重點」錨點的複本。之後插入「現場異常徵兆」時再次以字串替換，只換掉第一個錨點，而第一個錨點正是先前留在儲存格裡的複本，整段因此被插進表格中間。流出原因是沒有正文結構檢查；`驗證導覽契約.mjs` 的 SHA-256 基準把毀損內容鎖成了保全基準。
  4. Atlas：`ohtSimTimer` 等狀態宣告在 `renderAtlasModal()` 內，每次開啟或切換語言都會產生新變數，舊計時器無從清除，4 條關閉路徑也都沒有停止計時器。`QTIME_MAP` 自 2.3.0 起從未輸出到卡片，門禁只檢查字串存在。
- 修改：
  1. `工程物件.css`：以「SVG 淺色調色盤」取代 2.5.0 的覆寫層。依屬性值逐色對應，包含依狀態動態產生的顏色：深色填色換成淺色材質（原色越深、換後越淺），淺色字換成同色相深色字（藍、綠、琥珀、紅等顏色語意恢復，2.5.0 曾把約 450 個彩色標籤全部改成同一種深色）。深飽和色塊後緊接的白字維持白色；`#0284c7`、`#8b5cf6` 帶白字時加深一級；原本沒有外框的深色小元件補上中灰外框；`foreignObject` 說明文字改為深色；圖面字色固定，不隨琥珀主題改變。燈箱畫布改為細格線淡色量測台，標題、分類、按鈕、計量文字改為淺底高對比配色。
  2. `工程物件.js`：無法用相鄰結構判斷底色的 15 個標籤加上標記：6 個 `data-ink="light"`（白字）、9 個 `data-ink="halo"`（深字加淺色光暈）。附錄「閱讀」第 4 張卡片原本底色與文字同為 `#ec4899`（v2.4.0 起即不可讀），改為與其他三張相同的底色。
  3. `data/chapters-data.js`：還原 6 份正文（ch08 中英、ch11 中英、ch20 英、ch21 英）。錨點複本改回 `$&lt;`／`$&gt;` 共 9 處，「現場異常徵兆」段落移回「本章重點」之前。還原時只用 `indexOf`／`slice`／`split-join`，並以正向模擬逐字元重現原檔，證明沒有其他增刪。`search-index.js` 不含這些段落，未受影響。
  4. `app.js`：Atlas 狀態移到模組層級，新增 `stopOhtSim()` 與 `closeAtlasModal()`，關閉鈕、遮罩、Esc、卡片跳章四條路徑都會停止計時器；重繪前先停止，原本在執行的模擬於重繪後以新語言接續。卡片輸出 Q-Time 徽章，按鈕同步 `aria-pressed`。微影→蝕刻 Q-Time 依 Sam 決定統一為 4 小時，與 OCAP ch23 一致。英文頁尾版本由過時的 v2.4.0 對齊。
  5. `styles.css`：Q-Time 徽章改為深琥珀字配淡琥珀底（原配色約 2:1，且從未顯示過）。
  6. 門禁：
     - `scripts/verify-light-theme.mjs` 新增「工程物件 SVG 淺色調色盤涵蓋」與「照片燈箱內部元件淡色」兩項。
     - `scripts/verify-hub.js` 新增正文結構檢查，`ROOT_DIR` 改由腳本位置推導，在工作樹與 CI 執行時才會驗到正確目錄。
     - `scripts/驗證導覽契約.mjs` 更新 `chapters-data.js` 基準雜湊並註明理由。
     - `scripts/verify-extended-features.mjs` 的頁尾版本改為與 `package.json` 比對，並加入英文頁尾。
     - 新增瀏覽器層 `scripts/verify-svg-contrast.mjs`、`scripts/verify-atlas-lifecycle.mjs`。
  7. `package.json`、`index.html`、`app.js` 版本升為 2.6.1。
- 驗證（2026-10-23，本機 headless Edge 與 node）：
  1. `npm run verify` 串接的 6 支門禁逐支執行，全數通過（exit 0）。
  2. `verify-svg-contrast.mjs`：1440×1000，28 個工程物件、132 個畫面（80 個分頁預設狀態加 52 個互動狀態）、1,572 個文字元素全數 ≥ 4.5:1（最低 4.55，中位數 7.34），大面積深色填色 0，頁面錯誤 0。琥珀主題另量 80 個預設畫面，同樣全數通過。同一腳本在 v2.6.0 上失敗：對比不足 414、深色面板 85。
  3. `verify-atlas-lifecycle.mjs`：17/17 通過；在 v2.6.0 上 15/17 失敗（計時器累積到 4 個、Q-Time 徽章 0 個）。
  4. 新增的正文結構與調色盤涵蓋檢查，套用到 v2.6.0 時都會失敗，修正後通過。
  5. 三欄同條件對照（v2.4.0／v2.6.0／2.6.1）逐張目視 80 個畫面：修正後沒有深色背景，彩色語意與 v2.4.0 相同。
  6. 既有 `scripts/驗證工程物件操作.mjs`：「操作」模式通過。「模型」模式（ch00「滑桿必須有穩定識別碼」）與「畫面」模式（ch04「滑桿、標籤與數值均須在卡片內可見」）失敗，但在 v2.6.0 原版以相同原因、相同位置失敗，屬既有問題，非本版引入。
- 已知限制與未處理：
  1. 「複製 SVG」匯出的仍是原始深色配色（自 2.5.0 起即與畫面不一致），本版未處理。
  2. ch12、ch20 的目錄順序與正文 h2 順序不同；ch21 目錄中的「2.5D、扇出型與 3D／3.5D 封裝條例總覽」在正文沒有對應標題。這兩項與 `$&` 毀損無關，修正 ch21 涉及刪減或新增可見內容，待 Sam 決定。
  3. 情境探索圖例與訊號判讀圖表也有同類問題（淺色字放在白底上），不在本次範圍。
  4. 「驗證工程物件操作」的模型與畫面模式既有失敗，原因未追查。
  5. 未實測手機版面、實體裝置、其他瀏覽器與螢幕閱讀器；本次只改顏色與 Atlas 狀態，不改版面。
  6. 「微影→蝕刻」徽章的理由文字（防光阻 T-Topping）未審查技術正確性，只統一數值。
- 提交／發布狀態：已推送、已部署（2026-10-23）。提交 `388694a8c7134c61ec8614304b9517c486e812fc`，隨上一條一起推送到 main，GitHub Pages 部署 run `39922552067` 成功，線上驗證結果見上一條。

## 2.0.6 · 2026-10-17 · 全書 25 章「定量物理定律與 3D 製程視窗」雙語 TOC 錨點註冊與術語總表公式深化

- 原因：使全書 25 章新增的定量物理定律表皆可從右側「本章目錄 / On This Page（TOC）」一鍵跳轉與滾動高亮（ScrollSpy），並將核心統御公式同步寫入附錄 A 術語字典。
- 修改：
  1. `data/chapters-data.js`（`ch00`–`ch24` 及 `app-glossary` 中英雙語）：為 25 章定量物理定律表加上標準 `<h2 class="heading-anchor">` 雙語錨點並註冊至 `headings` 與 `headingsEn`。
  2. `data/glossary-data.js`（`GLOSSARY_DATA`）：為 12 項核心工程指標補齊定量數學定律並更新 SHA-256 契約雜湊。
- 驗證：`npm test` 全數通過（0 錯誤）。
- 提交／發布狀態：本機已提交（`push=false`、`deploy=false`）。

## 2.0.5 · 2026-10-17 · 全站 28/28 工程物件第 5 張「定量統御定律卡」與雙層動態 SVG 物理場 100% 滿貫

- 原因：完成其餘 16 座工程物件（Ch00、Ch13–Ch24、附錄 A/B/C）的第 5 張定量統御定律指標卡與 SVG 諧波動畫，使全站 28 座工程物件 100% 達成五卡儀表板配置。
- 修改：
  1. `工程物件.js`（`Ch00`、`Ch13`–`Ch24`、`附錄 A/B/C` 共 16 座模型）：新增第 5 張雙語定量統御定律指標卡與 `.eng-kinetic-wave` 動畫層。
- 驗證：`npm test` 全數通過（0 錯誤）。
- 提交／發布狀態：本機已提交（`push=false`、`deploy=false`）。

## 2.0.4 · 2026-10-17 · Ch01–Ch12 工程物件第 5 張「定量統御定律卡」與多波段 SVG 物理場諧波動畫升級

- 原因：將全書新增的定量物理方程式直接視覺化於各章互動工程物件的數值儀表板與 SVG 畫布中。
- 修改：
  1. `工程物件.css`：新增 `@keyframes fieldPulseRing`（`.anim-pulse-ring`）與 `@keyframes harmonicWaveGlow`（`.anim-field-glow`）動畫與 `prefers-reduced-motion` 無障礙規則。
  2. `工程物件.js`（`Ch01`–`Ch12` 共 12 座模型）：新增第 5 張雙語定量統御定律指標卡與 SVG 諧波能量環。
- 驗證：`npm test` 全數通過（0 錯誤）。
- 提交／發布狀態：本機已提交（`push=false`、`deploy=false`）。

## 2.0.3 · 2026-10-17 · 第 20–24 章傳統／先進 3D 封裝、可靠度、智慧製造與軟硬體協同定量方程完形（全書 25 章 100% 定量方程式滿貫）

- 原因：完成第 20 至 24 章的定量物理、熱力學、排隊論與跨層計算機結構方程，使全書 25 個正式章節（Ch00–Ch24）100% 具備定量統御方程表。
- 修改：
  1. `data/chapters-data.js`（`ch20`–`ch24` 中英雙語）：新增 Coffin-Manson 疲勞律、Washburn 毛細流、3D $1/P^2$ I/O 密度與能耗律、Stoney 翹曲方程、Weibull 與 Peck/FIT 卡方公式、Little's Law 與 Kingman 排隊公式、OEE、PDN $L\,\mathrm{d}i/\mathrm{d}t$ 壓降、DVFS 熱失控與 Hamming/LDPC UBER 定律。
- 驗證：`npm test` 全數通過（0 錯誤）。
- 提交／發布狀態：本機已提交（`push=false`、`deploy=false`）。

## 2.0.2 · 2026-10-17 · 第 15–19 章量測檢測、良率 FA、SPC/APC、異常防堵與晶圓測試定量方程深化

- 原因：為第 15 至 19 章（量測與良率品管核心群組）補齊完整的定量物理、統計檢定與 3D KGD 測試逃逸率公式。
- 修改：
  1. `data/chapters-data.js`（`ch15`–`ch19` 中英雙語）：新增定量方程式與 3D 互鎖對照表並更新 SHA-256 契約雜湊。
- 驗證：`npm test` 全數通過（0 錯誤）。
- 提交／發布狀態：本機已提交（`push=false`、`deploy=false`）。

## 2.0.1 · 2026-10-17 · 第 10–14 章金屬互連、CMOS 整合、先進電晶體、記憶體與製程微縮定量物理方程深化

- 原因：為第 10 至 14 章補齊互連散射、接觸電阻、靜電微縮長度、記憶體感測分壓與標準單元密度的核心定量數學模型。
- 修改：
  1. `data/chapters-data.js`（`ch10`–`ch14` 中英雙語）：新增定量物理定律對照表（FS-MS 電阻率/Elmore 延遲/Blech 長度、熱預算積分/TLM 接觸電阻、自然靜電長度 $\lambda_N$/DIBL、DRAM 電荷分壓/F-N 穿隧/HBM4 頻寬、標準單元面積/STCO 成本公式）。
  2. `data/search-index.js` 與 `scripts/驗證導覽契約.mjs`：擴充檢索關鍵字並更新 SHA-256 契約雜湊。
- 驗證：`npm test` 全數通過（0 錯誤）。
- 提交／發布狀態：本機已提交（`push=false`、`deploy=false`）。

## 2.0.0 · 2026-10-17 · 里程碑版本：第 05–09 章五大前段製程模組定量物理方程與 3D 混合鍵合／超臨界機制深化

- 原因：推進至 `v2.0.0` 里程碑，為薄膜、蝕刻、佈植退火、CMP 與清洗五大製程模組建立嚴謹的數學方程式與 3D 異質整合定量規格。
- 修改：
  1. `data/chapters-data.js`（`ch05`–`ch09` 中英雙語）：新增定量動力學與物理定律對照表（Deal-Grove/ALD/CEAC、Child-Langmuir/ARDE/ALE、LSS/Fick/熱穿透深度、Preston/混合鍵合 1–3 nm 銅膨脹橋接、DLVO/Young-Laplace 毛細力）。
  2. `data/search-index.js` 與 `scripts/驗證導覽契約.mjs`：擴充檢索關鍵字並更新 SHA-256 契約雜湊。
- 驗證：`npm test` 全數通過（0 錯誤）。
- 提交／發布狀態：本機已提交（`push=false`、`deploy=false`）。

## 1.9.9 · 2026-10-17 · 第 00–04 章定量物理方程、製程視窗與 3D 跨站互鎖深化

- 原因：在既有質性敘述與技術條例表之上，為第 00 至 04 章補齊核心定量工程公式、現場規格視窗與 3D 異質整合互鎖因果。
- 修改：
  1. `data/chapters-data.js`（`ch00`–`ch04` 中英雙語）：新增定量物理與經濟定律對照表（GDPW/3D 複合良率、ISO 微粒冪次律、EOT 穿隧定律、Scheil 偏析與 SFQR/TTV、EUV 光子散粒雜訊與 EPE 方程）。
  2. `data/search-index.js` 與 `scripts/驗證導覽契約.mjs`：擴充公式檢索關鍵字並更新 SHA-256 契約雜湊。
- 驗證：`npm test` 全數通過（0 錯誤）。
- 提交／發布狀態：本機已提交（`push=false`、`deploy=false`）。

## 1.9.8 · 2026-10-17 · 晶圓廠現場行話（JARGON_DATA 與附錄 B）300mm 防呆與實戰語境深化

- 原因：使「行話與術語字典（快捷鍵 J）」及附錄 B 的現場行話條目具備完整的 300mm MES 自動化互鎖、開腔養腔與良率防堵實務背景。
- 修改：
  1. `data/glossary-data.js`（`JARGON_DATA`）與 `data/chapters-data.js`（`app-jargon` 中英雙語）：擴充 14 項高頻現場行話的雙語解釋並更新 SHA-256 契約雜湊。
- 驗證：`npm test` 全數通過（0 錯誤）。
- 提交／發布狀態：本機已提交（`push=false`、`deploy=false`）。

## 1.9.7 · 2026-10-17 · 情境探索（#explore 全站 24 節點）雙語製程、良率防堵與自動化派工條例全面深化

- 原因：使「情境探索（#explore）」的五大互動路徑（全站 24 個節點）100% 涵蓋前中後段、量測品管、章魚防堵與 SECS/GEM300 自動化條例。
- 修改：
  1. `data/情境路徑.js`（`pattern`、`quality`、`dispatch` 共 17 個節點中英雙語）：全面深化節點技術細節，完整保留五情境拓撲、分支迴路與教學邊界契約。
- 驗證：`npm test` 全數通過（0 錯誤）。
- 提交／發布狀態：本機已提交（`push=false`、`deploy=false`）。

## 1.9.6 · 2026-10-17 · 全站 28 章節雙語條例 H2 標題錨點與右側 TOC 目錄導覽整合

- 原因：讓讀者在全書 25 章與 3 篇附錄閱讀時，皆可直接從右側「本章目錄 / On This Page（TOC）」一鍵定位並滾動追蹤各章的「工程與 3D 整合條例總覽」區塊。
- 修改：
  1. `data/chapters-data.js`（全站 28 章中英雙語）：為所有章節與附錄的條例總表加上標準 `<h2 class="heading-anchor">` 雙語錨點標題，並同步註冊至 `headings` 與 `headingsEn` 目錄陣列，更新 SHA-256 契約雜湊。
- 驗證：`npm test` 全數通過（0 錯誤）。
- 提交／發布狀態：本機已提交（`push=false`、`deploy=false`）。

## 1.9.5 · 2026-10-17 · Ch00／Ch02／Ch14／Ch18／Ch23／Ch24 動態 SVG 升級（全站 28/28 工程物件 100% 動態化滿貫）

- 原因：完成最後 6 座工程物件的動態 SVG 物理與訊號流升級，使全書 25 章加 3 篇附錄共 28 座工程物件 100% 具備即時動態視覺回饋。
- 修改：
  1. `工程物件.js`：為 `renderChipJourneyObject`、`renderSemiconductorPhysicsObject`、`renderProcessScalingObject`、`renderExcursionControlObject`、`renderSmartFabAutomationObject`、`renderSoftwareHardwareTruthObject` 補齊 `.eng-kinetic-overlay` 動態光束與資料脈衝。
- 驗證：`npm test` 全數通過（0 錯誤）。
- 提交／發布狀態：本機已提交（`push=false`、`deploy=false`）。

## 1.9.4 · 2026-10-17 · Ch11／Ch13／Ch16／Ch17／Ch19 互動工程物件 SVG 動態物理光束與訊號流強化

- 原因：持續強化網站圖像與動畫呈現，為整合、記憶體、良率 FA、統計製程控制與晶圓測試五大工程物件補上即時物理能量流與探針測試脈衝動畫，且不改變任何 SVG 文字座標與視框邊界。
- 修改：
  1. `工程物件.js`：於 `renderCMOSFlowObject`、`renderMemoryTechObject`、`renderYieldFailureAnalysisObject`、`renderProcessControlObject`、`renderWaferTestObject` 注入非侵入式 SVG 動態覆蓋層（`.eng-kinetic-overlay`），呈現 TSV 垂直資料流、FIB 離子束、SPC 管制波與探針電流路徑。
- 驗證：`npm test` 全數通過（0 錯誤）。
- 提交／發布狀態：本機已提交（`push=false`、`deploy=false`）。

## 1.9.3 · 2026-10-17 · 12 大製程全景節點（Atlas）與 5 大情境探索路徑雙語條例同步

- 原因：使頂部「製程全景圖（快捷鍵 M）」的 12 大核心站點與「情境探索（#explore）」的雙語引導節點，完整反映全書新增的 3D 整合與先進製程條例。
- 修改：
  1. `data/fab-flow.js`（`step-01`～`step-11` 中英雙語）：全面擴充 11 個核心站點的製程摘要與關鍵設備清單（串聯 High-NA EUV、Cryo-HAR/Bosch 蝕刻、FLA/LSA 退火、混合鍵合 CMP、SCCO₂ 超臨界乾燥、Co/Ru/Mo 與 BSPDN、GAA/CFET、C-SAM/3D X-Ray CT）並更新 SHA-256 契約雜湊。
  2. `data/情境路徑.js`：深化「跟著晶圓走」等情境節點的中英雙語技術細節，並完整保留五情境結構與導覽契約。
- 驗證：`npm test` 全數通過（0 錯誤）。
- 提交／發布狀態：本機已提交（`push=false`、`deploy=false`）。

## 1.9.2 · 2026-10-17 · 附錄 A／B／C 權威條例總表擴充與全站 28/28 工程物件第 4 指標卡滿貫

- 原因：將條例化工程對照體系延伸至三篇附錄（附錄 A 術語總表、附錄 B 現場行話、附錄 C 延伸閱讀），並完成全站最後 3 座工程物件的第 4 張雙語條例總覽指標卡與動態 SVG 光束。
- 修改：
  1. `data/chapters-data.js`（`app-glossary`、`app-jargon`、`app-reading` 中英雙語）：新增八大工程領域核心術語與物理量綱條例表、晶圓廠批次狀態機與跨部門交接條例表，以及國際標準組織（SEMI/JEDEC/UCIe/IEEE 1838）與頂尖技術會議（IEDM/VLSI/ISSCC/ECTC/SPIE）條例表。
  2. `工程物件.js`：為 `renderGlossaryGalaxyObject`、`renderFabJargonDecoderObject`、`renderMasteryRoadmapObject` 補齊第 4 張雙語條例總覽指標卡與動態 SVG 軌跡，達成全站 28/28 工程物件 100% 四卡配置。
- 驗證：`npm test` 全數通過（0 錯誤）。
- 提交／發布狀態：本機已提交（`push=false`、`deploy=false`）。

## 1.9.1 · 2026-10-17 · Foundry 2.0 價值鏈、無塵室／廠務、元件物理、SPC／APC、OCAP／8D／PCN、CIM／SECS-GEM 與軟硬體跨層條例滿貫整合

- 原因：完成五輪系統化深化的第五輪，將第 0、1、2、17、18、23、24 章補齊專業條例總表，達成全書 25 章（`ch00`～`ch24`）條例表與工程物件第 4 張雙語條例總覽指標卡 100% 滿貫覆蓋。
- 修改：
  1. `data/chapters-data.js`（`ch00`、`ch01`、`ch02`、`ch17`、`ch18`、`ch23`、`ch24` 中英雙語）：新增 Foundry 2.0 產業分工條例表、ISO 無塵室／AMHS／四大廠務條例表、半導體能隙／Multi-Vt／功耗公式條例表、SPC WECO／Cpk／APC 四大支柱條例表、OCAP 章魚防堵／MRB PAT／8D／J-STD-046 PCN 條例表、CIM 六大系統与 SEMI SECS/GEM300/Interface A 條例表，以及硬體－軟韌體跨層協同六大條例表。
  2. `data/glossary-data.js`、`app-glossary` 與 `data/search-index.js`：擴充 `Foundry`、`Cleanroom`、`Threshold Voltage`、`Statistical Process Control`、`Out of Control Action Plan`、`SECS/GEM`、`Row Hammer` 七項條目並更新 SHA-256 契約雜湊。
  3. `工程物件.js`：為 Ch00、Ch01、Ch02、Ch17、Ch18、Ch23、Ch24 補上第 4 張雙語條例總覽指標卡，完成全站 25 章工程物件條例總覽卡 100% 覆蓋（保持所有 `<svg>` `<text>` 節點與控制項 100% 不變）。
- 驗證：`npm test` 全數通過（0 錯誤）；Playwright 實機瀏覽器完成桌面（1440×1000）與手機（390×844）雙語抽樣檢驗與 `驗證圖例閱讀.mjs 操作`（0 頁面錯誤）。
- 提交／發布狀態：本機已提交（`push=false`、`deploy=false`，發布授權：無；待使用者指示後再執行推送與部署）。

## 1.9.0 · 2026-10-17 · 3D／新興記憶體譜系、DTCO／STCO 微縮標尺、3D 無損量測與 EFA／PFA 故障分析條例深化

- 原因：將第 13 章（記憶體）、第 14 章（製程節點）、第 15 章（量測與檢測）與第 16 章（良率與故障分析）擴充至涵蓋 4F² VCT／3D DRAM、MRAM／RRAM／FeRAM、DTCO／STCO、C-SAM／3D X-Ray CT 與 3D 鎖相熱成像／Plasma FIB 的完整產業條例。
- 修改：
  1. `data/chapters-data.js`（`ch13`、`ch14`、`ch15`、`ch16` 中英雙語）：新增 DRAM 立體化與新興 NVM 條例表、五大微縮物理標尺與 DTCO/STCO 條例表、五大在線與 3D 封裝無損量測條例表，以及良率模型與 EFA/PFA 故障分析條例表。
  2. `data/glossary-data.js`、`app-glossary` 與 `data/search-index.js`：擴充 `Dynamic Random Access Memory`、`Design-Technology Co-Optimization`、`Metrology`、`Failure Analysis` 四項條目並更新 SHA-256 契約雜湊。
  3. `工程物件.js`：為 Ch13、Ch14、Ch15、Ch16 補上第 4 張雙語條例總覽指標卡。
- 驗證：`npm test` 全數通過（0 錯誤）。
- 提交／發布狀態：本機已提交（`push=false`、`deploy=false`）。

## 1.8.9 · 2026-10-17 · 電漿／3D 蝕刻、離子佈植／超快退火、3D 混合鍵合 CMP 與超臨界乾燥條例深化

- 原因：將第 6 章（蝕刻）、第 7 章（離子佈植與熱處理）、第 8 章（CMP）與第 9 章（清洗）擴充至涵蓋 3D NAND 極低溫蝕刻、3D TSV Bosch DRIE、GAA 通道釋放、毫秒／奈秒退火、3D 混合鍵合 1–3 nm 銅碟化控制與超臨界 CO₂ 乾燥的完整製程條例。
- 修改：
  1. `data/chapters-data.js`（`ch06`、`ch07`、`ch08`、`ch09` 中英雙語）：新增四大蝕刻條例表、四大佈植與超高速退火條例表、四大 CMP 與 3D 混合鍵合平坦化條例表，以及四大濕／乾式清洗與超臨界 CO₂ 無張力乾燥條例表。
  2. `data/glossary-data.js`、`app-glossary` 與 `data/search-index.js`：擴充 `Dry Etch`、`Rapid Thermal Anneal`、`Dishing`、`Wet Etch` 四項條目並更新 SHA-256 契約雜湊。
  3. `工程物件.js`：為 Ch06、Ch07、Ch08、Ch09 補上第 4 張雙語條例總覽指標卡。
- 驗證：`npm test` 全數通過（0 錯誤）。
- 提交／發布狀態：本機已提交（`push=false`、`deploy=false`）。

## 1.8.8 · 2026-10-17 · 晶圓基板、微影世代（至 High-NA EUV）與薄膜／電鍍超填條例深化

- 原因：將第 3 章（從沙子到晶圓）、第 4 章（微影）與第 5 章（薄膜與長膜）擴充至涵蓋 SOI／寬能隙／3D 載片、High-NA EUV 與 3D TSV／雙鑲嵌電鍍超填的完整產業條例。
- 修改：
  1. `data/chapters-data.js`（`ch03`、`ch04`、`ch05` 中英雙語）：新增五大晶圓基板條例表、五代微影波長與多重曝光／High-NA EUV 條例表，以及六大薄膜沉積與電化學電鍍超填條例表。
  2. `data/glossary-data.js`、`app-glossary` 與 `data/search-index.js`：擴充 `Silicon on Insulator`、`Extreme Ultraviolet`、`Atomic Layer Deposition`、`Electroplating` 四項條目並更新 SHA-256 契約雜湊。
  3. `工程物件.js`：為 Ch03、Ch04、Ch05 補上第 4 張雙語條例總覽指標卡。
- 驗證：`npm test` 全數通過（0 錯誤）。
- 提交／發布狀態：本機已提交（`push=false`、`deploy=false`）。

## 1.8.7 · 2026-10-17 · 後段金屬階層、CMOS 跨層整合、3D KGD 探針卡與 JEDEC／AEC-Q100 可靠度條例深化

- 原因：將第 10 章（金屬化）、第 11 章（完整 CMOS 流程）、第 19 章（晶圓測試）與第 22 章（最終測試與可靠度）的製程與測試知識，系統化對齊至先進節點與 2.5D/3D 封裝介面標準條例。
- 修改：
  1. `data/chapters-data.js`（`ch10`、`ch11`、`ch19`、`ch22` 中英雙語）：新增後段金屬互連階層與無阻障金屬（Co/Ru/Mo/Air-Gap）條例表、FEOL/MOL(COAG/SAC/BPR)/BEOL/BSPDN/3D 介面跨層整合條例表、WAT/Cobra/MEMS 微凸塊探針卡與無凸塊 3D 混合鍵合 KGD 測試條例表，以及 JEDEC/AEC-Q100/J-STD-020 可靠度驗證條例總表。
  2. `data/glossary-data.js`、`app-glossary` 與 `data/search-index.js`：擴充 `Damascene`、`Electromigration`、`Middle of Line`、`Probe Card`、`High Temperature Operating Life`、`Temperature Cycling` 六項條目並更新 SHA-256 契約雜湊。
  3. `工程物件.js`：為 Ch10、Ch11、Ch19、Ch22 補上第 4 張雙語條例總覽指標卡（保持 SVG `<text>` 節點與控制項 100% 不變）。
- 驗證：`npm test` 全數通過（0 錯誤）。
- 提交／發布狀態：本機已提交（`push=false`、`deploy=false`）。

## 1.8.6 · 2026-10-17 · 第二輪 3D／傳統至準先進封裝與單石 3D 電晶體條例深化

- 原因：在 1.8.5 完成第 21 章與第 13 章第一輪 3D／2.5D／扇出型封裝條例後，進一步針對第 21 章次世代 3D 光電共封裝（CPO）／玻璃核心基板（TGV）／單石 3D（Monolithic 3D / CFET）／鍵合方向與粒度拓撲（F2F / F2B / W2W / D2W）／IEEE 1838 測試條例、第 20 章覆晶凸塊與 1D/2D/WLP/3D-PoP/SiP 全家族條例，以及第 12 章晶圓背面供電網路（BSPDN）與單石 3D 堆疊電晶體條例進行第二輪補齊，並升級 Ch12／Ch20／Ch21 工程物件動態訊號流與條例總覽指標卡。
- 修改：
  1. `data/chapters-data.js`（`ch21` 中英雙語）：
     - 擴充 2.5D 與扇出型條例表：納入 OSAT 平台 `Amkor S-Connect`、`Amkor S-SWIFT` 與 `PTI FOPLP`。
     - 將 `## 3D 堆疊：往上疊` 條例表由 4 項擴充為 6 項（`3A`～`3F`）：新增 **條例 3E（3D 光電共封裝與玻璃核心基板：`TSMC COUPE`、`Intel Silicon Photonics CPO`、`Broadcom Bailly SCIP`、`GF Fotonix`、`Glass Core Substrate + TGV 玻璃通孔`）** 與 **條例 3F（單石 3D 積體電路與雙面 3D 晶圓整合：`Sequential / Monolithic 3D IC`、`CFET`、`BSPDN`）**。
     - 於 `## 3D 堆疊：往上疊` 新增 **3D 鍵合拓撲與粒度條例總表**：涵蓋 `面對面鍵合（F2F）`、`面對背／背對背鍵合（F2B / B2B + TSV）`、`晶圓對晶圓鍵合（W2W / WoW）` 與 `晶粒對晶圓／群組轉移鍵合（D2W / CoW / Collective D2W + KGD）`。
     - 於 `## 先進封裝的挑戰` 新增 **3D / 2.5D 工程挑戰與標準對策表**：涵蓋跨層熱阻與 `Indium TIM1 / 微流道液冷`、大面積翹曲（CPI）與 `TGV 玻璃基板`，以及 `IEEE 1838 3D 可測性標準（PTAP / STAP / FPP）` 搭配 `UCIe / HBM 冗餘通道修復（Lane Repair）`。
  2. `data/chapters-data.js`（`ch20` 中英雙語）：
     - 於 `## 覆晶：把晶片翻過來` 新增 **覆晶凸塊與填膠條例表**：涵蓋 `C4 錫球（130–200 µm）`、`Cu Pillar 銅柱凸塊（40–100 µm）`、`µBump 微凸塊 + TCB（10–55 µm）` 與 `CUF / NCF / MUF` 三大底部填膠條例。
     - 於 `## 常見的封裝形式` 新增 **六大封裝家族條例總表**：涵蓋有引腳導線架（`DIP / SOP / SOIC / SSOP / TSOP / QFP / PLCC / TO-220 / TO-247`）、無引腳導線架（`QFN / DFN / WSON / USON / Clip-Bond Power QFN`）、球柵與觸點陣列基板（`PBGA / FCBGA [ABF] / FCCSP [BT] / LGA / PGA`）、扇入型晶圓級封裝（`Fan-In WLP / WLCSP`）、多晶粒打線與封裝體 3D 垂直堆疊（`MCP / DDP / QDP / ODP` 階梯堆疊、`PoP`、`PiP`），以及系統級與內埋封裝（`SiP / DSM 雙面成型 + 共形電磁屏蔽 / SESUB`）。
  3. `data/chapters-data.js`（`ch12` 中英雙語）：於 `## 背面供電：把電源線搬到背面` 新增 **晶圓級 3D 供電與單石 3D 電晶體條例表**，涵蓋 `Intel PowerVia (nTSV)`、`TSMC Super PowerRail (SPR)`、`Samsung BSPDN (Buried Power Rail + nTSV)` 與 `Monolithic / Sequential 3D CFET`。
  4. `data/glossary-data.js`、`data/chapters-data.js`（`app-glossary`）與 `data/search-index.js`：擴充 `Backside Power Delivery`、`Ball Grid Array`、`Flip Chip`、`Gate-All-Around`、`Hybrid Bonding`、`Interposer`、`Leadframe`、`Redistribution Layer`、`Wafer-Level Packaging`、`Wire Bonding` 十項條目，並同步更新檢索索引與 `scripts/驗證導覽契約.mjs` SHA-256 雜湊。
  5. `工程物件.js`：為 Ch12（GAA + BSPDN）、Ch20（打線／覆晶／底部填膠）與 Ch21（2.5D CoWoS／3D SoIC）補上 `.anim-data-flow` 動態電流／訊號／膠流路徑與第 4 張條例總覽指標卡（保持所有 `<svg>` `<text>` 節點與控制項 100% 不變）。
- 保全：原文所有段落、標題錨點、245 筆術語數量與定義開頭、28 個工程物件 SVG `<text>` 節點與控制項 100% 原樣保留。
- 驗證：`npm test` 全數通過（0 錯誤）；Playwright 實機瀏覽器通過桌面（1440×1000）與手機（390×844）雙語 `#ch12`、`#ch20`、`#ch21` 檢驗及 `驗證圖例閱讀.mjs 操作`（0 頁面錯誤）。
- 提交／發布狀態：本機已提交（`push=false`、`deploy=false`，發布授權：無；待使用者指示後再執行推送與部署）。

## 1.8.5 · 2026-10-17 · 全譜系 3D／2.5D／3.5D／扇出型與 3D 記憶體封裝條例整合

- 原因：第 21 章（先進封裝）、第 13 章（記憶體製造）、術語字典（245 筆）、情境探索 04 與 12 大製程全景圖譜（Step 12）原先僅列舉部分封裝範例（如 CoWoS、SoIC、EMIB、Foveros、X-Cube、InFO、HBM），尚未於各對應條例下完整納入所有已知的主流 2.5D、扇出型、3D 堆疊（無凸塊混合鍵合、微凸塊 3D IC、3D 記憶體鍵合製程）、3.5D 異質整合與小晶片互連標準。
- 修改：
  1. `data/chapters-data.js`（`ch21` 中英雙語）：
     - 於 **`## 2.5D：並排放在中介層上`** 下新增四大條例總表：矽中介層（`TSMC CoWoS-S`、`Samsung I-CubeS`、`UMC 2.5D`）、有機重佈線中介層（`TSMC CoWoS-R`、`ASE FOCoS-CF / FOCoS-CL`）、局部矽橋與重構中介層（`TSMC CoWoS-L [LSI]`、`Intel EMIB / EMIB-T`、`Samsung I-CubeE`、`ASE FOEB`）及混合基板 2.5D（`Samsung H-Cube`）。
     - 於 **`## 扇出型封裝`** 下新增平面與 3D 扇出四大條例總表：晶圓級平面扇出（`TSMC InFO-RDL`、`ASE FOWLP`、`Amkor SWIFT`）、3D 扇出封裝堆疊（`TSMC InFO-PoP [TIV]`、`InFO_B`、`InFO-3D`、`Samsung ePoP / FO-PoP`）、基板上扇出與面板級扇出（`TSMC InFO-oS / InFO_M`、`Samsung FO-PLP`、`ASE FO-EBG`）及晶圓級 3D 系統整合（`TSMC InFO-SoW / CoW-SoW`）。
     - 於 **`## 3D 堆疊：往上疊`** 下新增已知 3D 封裝四大條例分類總表：
       - **條例 3A（無凸塊銅對銅混合鍵合 3D IC，Pitch < 10 µm 至 < 1 µm）**：`TSMC SoIC-X (CoW & WoW，如 3D V-Cache)`、`Intel Foveros Direct`、`Samsung X-Cube (Hybrid Bonding)`、`Samsung SAINT-S (SRAM) / SAINT-D (DRAM) / SAINT-L (Logic)`、`3D NAND CBA (CMOS Bonded to Array，W2W 晶圓對晶圓混合鍵合)`、Sony 2 層／3 層堆疊式 CIS。
       - **條例 3B（微凸塊與 TSV 垂直堆疊 3D IC，Pitch 10–55 µm）**：`TSMC SoIC-P`、`Intel Foveros (F2F)`、`Intel Foveros Omni (3D + TMV)`、`Samsung X-Cube (µBump)`、`ASE VIPack 3D IC`。
       - **條例 3C（3D 記憶體垂直堆疊）**：`HBM2E / HBM3 / HBM3E / HBM4 (8H / 12H / 16H)` 三大鍵合子條例（`TC-NCF`、`MR-MUF`、`Fluxless TCB / Hybrid Bonding HBM`）、`3DS RDIMM (3D Stacked DDR5)`、`Custom 3D Cube DRAM (WOW / CUBE)`。
       - **條例 3D（3.5D 異質整合：3D 垂直堆疊 + 2.5D 中介層）**：`TSMC 3.5D (CoWoS-S/L + SoIC-X/P)`、`Intel Co-EMIB (Foveros + EMIB)`、`Samsung 3.5D (I-Cube/H-Cube + X-Cube/SAINT)`。
     - 於 **`## 小晶片（Chiplet）`** 下新增 Die-to-Die 互連標準條例表：`UCIe (UCIe-Standard / UCIe-Advanced / UCIe-3D)`、`AIB / BoW`、高速一致性互連（`NVLink-C2C`、`Infinity Fabric 2.5D & 3D`）。
  2. `data/chapters-data.js`（`ch13` 中英雙語）：於 `## 3D NAND：往上蓋大樓` 補齊 `CuA (CMOS under Array)` 與 `CBA (CMOS Bonded to Array)` 晶圓對晶圓混合鍵合架構對比；於 `## HBM：把 DRAM 疊起來` 新增 `TC-NCF`、`MR-MUF` 與 `Fluxless TCB / Hybrid Bonding` 三大 3D 記憶體鍵合製程條例比較表。
  3. `data/glossary-data.js`、`data/chapters-data.js`（`app-glossary`）與 `data/search-index.js`：在不改變 245 筆術語總數與原定義開頭的前提下，擴充 `Chiplet`、`Fan-Out Packaging`、`High Bandwidth Memory`、`Hybrid Bonding`、`Interposer`、`Micro Bump`、`Through-Silicon Via`、`Underfill` 八項封裝條目之完整 2.5D／3D／3.5D 對應技術清單，並同步更新全文檢索索引與 `scripts/驗證導覽契約.mjs` 的資料來源 SHA-256 雜湊。
  4. `工程物件.js`、`data/情境路徑.js`、`data/fab-flow.js`：擴充 Ch21 工程物件副標題、圖說與第 4 張條例總覽指標卡（不更動任何 `<svg>` `<text>` 節點與頁籤文字）、情境 04（封裝選型：`single`、`interposer`、`stack`）中英說明及 Step 12 製程全景圖譜規格。
- 保全：原文所有段落、標題錨點、245 筆術語數量、28 個工程物件 SVG `<text>` 節點與控制項、情境探索圖例 SVG 100% 原樣保留。
- 驗證：`npm test`（`verify-hub.js`、`驗證導覽契約.mjs`、`verify-bilingual-ui.mjs`、`test-engineering-objects.mjs`）全數通過（0 錯誤）；Playwright 實機瀏覽器通過桌面（1440×1000）與手機（390×844）雙語 `#ch21`、`#ch13`、`#explore/packaging/stack` 檢驗及 `驗證圖例閱讀.mjs 操作`（0 頁面錯誤）。
- 提交／發布狀態：本機已提交（`push=false`、`deploy=false`，發布授權：無；待使用者指示後再執行推送與部署）。

## 1.8.4 · 2026-10-17 · 圖像與動畫呈現升級

- 原因：工程物件 SVG 中多處 `marker-end="url(#arrow)"` 缺少共用 `<marker>` 定義；Ch09 兆聲波 `.anim-particle-lift` 僅作定位容器而未綁定微粒脫附視覺動畫；`cover.svg` 與 `16-wafer-map-patterns.svg` 為純靜態扁平色塊；Atlas 2.0 晶圓橫截面流在 Step 08～12 的圖層順序未與 `data/fab-flow.js` 節點契約對齊、標示未支援英文切換，且步驟編號字串（`"01"`～`"12"`）與數值嚴格比對導致懸停徽章未同步更新。
- 修改：
  1. `工程圖例閱讀.js`：新增 `ensureSharedSvgDefs`，在 `prepareDiagramReading` 時為工程物件 SVG 自動注入共用 `<defs data-shared-optical-defs="1">`（含 `context-stroke` 自適應 `#arrow`、四色專用箭頭、`#glow` 發光濾鏡與矽／銅／電漿材質漸層），獨立 SVG 複製亦完整攜帶。
  2. `工程物件.css` 與 `工程物件.js`：升級 `.eng-obj-viewport` 光學暗房格線背景與狀態呼吸光環；為 `.anim-particle-lift` 子節點補上非位移型發光脈衝與剪切流線動畫（不改變 `<text>` 座標）；新增 `.anim-data-flow` 訊號流動畫；為 Ch05 PVD 氬離子束與 CVD 氣相分子補上動畫類別；補齊 `@media (prefers-reduced-motion: reduce)` 無障礙降級保護。
  3. 靜態 SVG 資產：`assets/cover.svg` 加入切割道微網格、薄膜干涉彩虹漸層、高亮主動晶粒與雷射掃描線動畫；`assets/16-wafer-map-patterns.svg` 加入矽基底放射漸層與缺陷晶粒呼吸閃爍動畫。
  4. `app.js` 與 `styles.css`：升級 Atlas 2.0 動態晶圓橫截面流（`renderAtlasWaferCrossSection`），加入多層材質漸層、各步驟專屬動態光束／離子流／訊號流、中英雙語標示，對齊 `FAB_FLOW_NODES` Step 01～12 節點契約，並修正 `parseInt(node.num, 10)` 比對與懸停／鍵盤 `focus` 卡片高亮同步。
- 保全：28 個工程物件的所有 `<text>` 節點內容、順序與控制項清單 100% 保留；`情境圖例.js` 與 `data/*.js` 四個教材資料檔零修改；看全圖、閱讀比例、縮放、文字清單定位與全螢幕對話框全部保留。
- 驗證：`npm test`（`verify-hub.js`、`驗證導覽契約.mjs`、`verify-bilingual-ui.mjs`、`test-engineering-objects.mjs`）全數通過（0 錯誤）；Playwright 實機瀏覽器通過 `驗證圖例閱讀.mjs 操作`（4 狀態）、`驗證圖例排版.mjs 排版 ch09/megasonic ch09/marangoni ch06/anomalies`（72 筆量測，0 失敗）及視覺升級專項驗證（`cover.svg`、`16-wafer-map-patterns.svg`、Ch09 兆聲波、Atlas Step 09 中文／Step 12 英文 1440px 與 390px 畫面，0 頁面錯誤）。主控已視讀實機截圖並修正 Atlas 中央通孔與基底文字間距。
- 限制：局部驗證涵蓋本次受影響的圖像、動畫與互動模組，未執行整站 188 組全量掃描、實體手機、跨瀏覽器或完整讀屏測試。
- 提交／發布狀態：本機已提交（`push=false`、`deploy=false`，發布授權：無；待使用者指示後再執行推送與部署）。

## 1.8.3 · 2026-10-15

- 原因：1.8.2 的其他章節工程圖仍有固定欄距不足、文字與圖形相碰，以及 CSS 動畫覆蓋 SVG 定位。78 個指定初始頁籤在桌面／手機的基準觀測共記錄 25 組文字矩形交疊；另外具名重現四組動畫定位錯誤。
- 修改：Ch06 四標題沿用原字串分行；Ch09 將粒徑、受力、邊界層與結果分區，說明避開完整聲波動畫範圍；Ch13 分開電容編號、材料說明及 HBM 基底兩行；Ch14 分開 CPP 與 M1P 並完整顯示三條金屬線；Ch15 移出角度標註；Ch18 分開報廢與防再發框。Ch01、Ch03、Ch09 將固定座標與原動畫分層。
- 保全：文字節點數與順序、原文及動態值逐項對照；模型公式、資料、頁籤、控制項識別、閱讀模式及匯出入口保留。Ch14 只調整兩種間距的共同顯示倍率，沒有改節點資料。
- 驗證：`run-20261015T155201-40d61451` 通過 208 筆中英文、1440／390 像素排版量測與 168 筆操作紀錄，涵蓋 DRAM 四組參數端點、四節點與四種 OCAP 狀態；`run-20261015T155015-ddf6fc55` 通過四組動畫、雙尺寸與三相位。審查後僅兆聲波說明區追加 `run-20261015T155547-4446fa52`，56 筆量測與 56 筆操作通過，動畫極值至文字至少保留約 13.18 圖面單位。
- 審查：一位同供應商隔離唯讀審查者，未發現 P1／P2；一項 P3 說明與波線相碰已修正並以實際字框補驗。主控另視讀指定圖面與手機文字清單。
- 證據沿用：兆聲波說明補修後，其他七個頁籤與固定動畫定位未再改動，沿用對應成功證據。版本字串與文件整理不重跑功能案例。沒有執行整站全套、實體手機、跨瀏覽器或完整讀屏驗證，也沒有重新校準教學模型。
- 提交與發布：本條為提交時的修訂內容；精確 SHA、Pages 部署與公開資產觀測以同版本交付紀錄為準：`C:/Users/Sam/AI-Workspace/docs/semiconductor-knowledge-hub/其他章節圖例排版/1.8.3交付紀錄.md`。

## 1.8.2 · 2026-10-15 · 圖例閱讀

- 原因：圖形隨窄版容器縮小，手機部分標籤只有約 3～5 px；微影長標籤出界，長晶圖的動畫 transform 覆蓋原本定位。基準為已發布的 `872690c368d2dee06550c7e4193ed54673b2c00c`。
- 閱讀：28 個工程物件新增看全圖、閱讀比例、縮放與鍵盤平移。全圖保留幾何總覽；閱讀比例依目前 SVG 文字的實際變換計算，目標最小 16 px。沒有可平移內容時，方向鍵及翻頁鍵保留原生頁面捲動。
- 文字：卡片下方直接列出同一份 SVG 的文字與即時數值，支援換行、選取定位及收合；滑桿更新與頁籤切換保留閱讀設定。列表使用相對字級，200% 文字放大時仍能重排，不另建圖例資料來源。
- 版位：微影光罩載台及廠務說明分行；長晶圖拆開外層定位與內層動畫，保留原圖文字、動態值與動畫。未刪除既有資訊或改動教學算式。
- 保全：維持活 SVG、原滑桿、圖面按鈕、ALD 播放、全螢幕及焦點行為；SVG 複製移除檢視用尺寸，保留原 viewBox 與多圖內容。新版全螢幕以同一組閱讀控制提供全圖及可捲動細節，取代固定最小圖寬。
- 局部驗證：`run-20261015T144056-227ab721` 對照 94 個初始狀態的桌面與手機，共 188 組、2178 項文字，原文字與圖數保留，閱讀字級最小約 16 px，文字邊界通過；最終 `run-20261015T145909-53955faa` 通過四尺寸真滑桿、平移、定位、收合、視窗變更、全螢幕、200% 文字重排及雙 SVG 匯出；`run-20261015T143933-08218f57` 的既有操作、ALD 與剪貼簿備援案例依未變契約沿用。`run-20261015T145225-f26663fb` 補驗三尺寸圖面／列表、長晶動畫三時點及四種英文光學標籤。
- 驗證修正：全螢幕移回正文時，ResizeObserver 會重新計算圖寬；案例改為等待實際布局完成後檢查相同的全圖可見斷言，未放寬尺寸或可讀性條件。後續序號換行修正只補驗受影響畫面，未重跑 188 組保全。
- 非同步修正：實際量測發現 SVG 尺寸可能晚於兩個畫格生效，改為確認目標尺寸後才定位；一般模型重繪保留待完成工作，明確的新操作與離開章節仍取消舊工作。`run-20261015T145834-66c0cf5a` 通過受控 input 交錯、文字定位焦點及最後操作優先案例。
- 審查：同供應商隔離唯讀審查的一項必要修復（模型更新取消待定位工作）及一項全圖鍵盤捲動建議均已實作並結案。序號排版、英文標籤與畫面由主控自審。
- 限制：只驗證本次圖例閱讀與受影響互動；不是全教材技術正確性、實體手機、跨瀏覽器、完整讀屏或整站全套驗證。剪貼簿成功／拒絕為頁面模擬。模型仍為未經實測校準的教學示意。
- 提交／發布：完整 SHA、局部畫面收據、實際推送、Pages 部署及公開資產核對，記於 `C:/Users/Sam/AI-Workspace/docs/semiconductor-knowledge-hub/圖例閱讀優化/1.8.2交付紀錄.md`；本條不以本機案例代替線上部署證據。

## 1.8.1 · 2026-10-15

- 原因：工程卡片重繪會影響工具列、滑桿連續操作、焦點與全螢幕狀態；部分教學圖線與顯示判定未使用相同計算假設，封裝參考比較也需補回。
- 整合：納入此前尚未發布的 7 筆工程物件提交，整合來源頭為 `ce079b9ae84d9b41e5beb794ecbd20b32b3e2d81`；此 SHA 是整合來源，不是本候選的發布 SHA。涵蓋電晶體、蝕刻、佈植、封裝、電遷移、微縮、長晶、良率、沉積、量測、記憶體、探針、清洗、無塵室與可靠度等既有教學物件的參數互動。
- 操作修正：卡片更新保留操作工具列與原生滑桿，延續鍵盤焦點、連續拖曳及全螢幕狀態；退出全螢幕回復焦點與捲動，離開章節時清理 ALD 自動播放與相關生命週期資源。
- 計算一致性：CVD 依表面反應速率與氣相質傳速率的比較判定受限機制，同步標籤、色彩與圖說；DRAM 在固定漏電假設下統一保持時間與線性放電曲線，初始 1.1 V、下降 0.4 V 至 0.7 V 感測下限。
- 能力保全：恢復 BGA／C4／CoWoS／SoIC 四世代概略密度圖與原有教學指標，保留新的節距及資料速率滑桿；NAND 層數步進改為 8，節距步進改為 0.1 µm，使既有預設值符合原生控制項的合法格點。
- 窄螢幕：頁首改為兩列並保留 Portal 文字入口；頁籤、滑桿標籤與數值可換行，修正 312 像素下數值裁切；手機全螢幕保留至少 640 像素圖寬並提供橫向捲動。蝕刻壓力步距改為 1 mTorr，保留原預設 15 mTorr。
- 刷新用語：DRAM 的 64／32 ms 改稱教學刷新視窗 tREFW，與平均刷新命令間隔 tREFI 分開；不宣稱是所有記憶體的通用規格。附官方來源供延伸核對。
- 防再發：模擬 DOM 的單元案例明確要求必要控制項存在，避免控制項缺失時略過互動卻仍判定成功；此類模擬案例不代表瀏覽器實際操作已通過。
- 局部驗證：28 個工程物件的既有單元案例通過；Edge 操作 `run-20261015T141138-f87deb7b`、28 物件控制項與模型一致性 `run-20261015T140912-b9529636`、最終四尺寸畫面 `run-20261015T141300-9b6802c4` 均為 exit 0。模型案例後只調整頁首與控制項 CSS、畫面斷言，模型與事件程式未變；沿用該份功能證據，最終布局由畫面案例覆核。剪貼簿成功／拒絕使用頁面模擬，沒有宣稱作業系統剪貼簿驗證。
- 審查：同供應商隔離唯讀審查原有 5 項發現已結案；關閉時序、手機頁首與壓力步距增量已覆核，沒有剩餘必要修復。主控另以真實畫面找出極窄滑桿裁切，修正並補上邊界斷言；不是完整無障礙或外部技術準確性簽核。
- 網址：README 保留 GitHub Pages 公開網址；本輪瀏覽器對自訂網域觀測到 DNS 失敗，因此移除其作為可用站點的推薦，未變更 DNS 設定。
- 限制：工程模型未經實測校準；內部一致性修補不代表實體模型已驗證。未進行實體裝置、跨瀏覽器、完整讀屏或整站全套驗證，也不宣稱全教材物理正確。
- 提交／發布：已發布 `872690c368d2dee06550c7e4193ed54673b2c00c`，Pages 工作流程 `38691537713` 成功；`run-20261015T141909-dd2d7121` 核對 7 項公開資產與代表互動。完整證據見 `C:/Users/Sam/AI-Workspace/docs/semiconductor-knowledge-hub/工程物件操作保全/1.8.1交付紀錄.md`。

## 1.8.0 · 2026-10-14 · 歷史補登

- 補登依據：公開版本來源為 `6c3d5156eb58f1bc0a43b6cc7905eb7230e1810c`，Git 提交日期為 2026-10-14 22:28:15（UTC+08:00）。本條於 2026-10-15 補登既有內容，不表示重新發布。
- 既有內容：25 章與 3 個附錄共 28 個工程物件，包含工程示意、可調參數及全螢幕操作工具列；12 大製程全景圖譜提供章節與製程的導覽關聯。
- 邊界：物件數與流程覆蓋描述內容範圍，不能解讀為所有互動、物理模型或技術主張已完整驗證。
- 驗證與審查：本輪沒有該版本的全套驗證證據，未補跑整站全套，也未替歷史版本補填瀏覽器、實體裝置、跨瀏覽器、完整讀屏或獨立審查通過。
- 版本身分：以上 SHA 記錄本輪採用的公開比較基準；新的操作保全修正屬於 1.8.1 候選，部署與公開資產狀態另以該版本交付紀錄為準。

## 1.7.0 · 2026-10-14

- 原因：1.6.0已有28條跨情境連結，但進入新情境後缺少可見的來源與直接回程入口。
- 新增：解說標題下的延伸來源與返回原站連結。來源以via參數保存，重新整理、新分頁、步驟分享與手動複製均保留。
- 延續：同情境節點、前後站、比較、練習及教材回程保留來源；再次跨情境採最近的出發節點，使用情境選單則開始新的探索。不是完整瀏覽歷史。
- 邊界：只接受已存在且確有關聯的來源；無效值不生成回程入口，原無參數深連結與章節回程仍相容。
- 驗證：1.6.0基準 `run-20261014T152229-92e18a72`；回程 `run-20261014T152330-f554e0c9`；邊界 `run-20261014T152459-a34d272c` 通過。涵蓋25站原內容、28條回程、四尺寸、真實Tab焦點、長文字、分享失敗備援、來源更新與無效參數。
- 自審：原圖、教材、流程與延伸理由未修改；無來源的1440／390原版面幾何一致。基準腳本曾因兩個同名解說按鈕造成選擇器歧義，已限定工具列並通過，未修改產品以配合案例。
- 限制：只記最近一次跨情境的出發節點，不追蹤整段歷史或學習成果。未做實體手機、跨瀏覽器或完整讀屏，沒有執行整站全套或新增獨立代理人審查。
- 完整SHA與正式發布狀態見同版本Git提交及工作區 `1.7.0交付紀錄.md`；本機證據不等於線上部署。

## 1.6.0 · 2026-10-14

- 原因：各情境已有獨立流程，但節點解說缺少連到其他主題的就近入口。
- 新增：25節點、28條跨情境延伸連結；每項標明目的情境、節點與閱讀理由。節點名稱沿用既有情境資料，關聯不是製造先後順序或放行判定。
- 保全：原圖、解說、流程與教材連結逐站對照1.5.0一致；原教材與情境資料未修改。桌面與手機同條件的原解說版面一致。
- 驗證：基準 `run-20261014T142526-8bf07db8`；最終導覽 `run-20261014T143006-a886bcca`（全部連結、鍵盤、返回、1440／390／312及768×500視窗）；畫面對照 `run-20261014T142930-56e1214d` 通過。未執行整站全套測試。
- 自審與修正：鍵盤焦點會避開固定工具列；僅於focus-visible捲動，避免滑鼠按下後位移造成連結點擊失效。原失敗的滑鼠案例與鍵盤案例均通過。
- 限制：未驗證實體手機、跨瀏覽器或完整讀屏；不新增閱讀進度評分或技術主張。本輪沒有新增獨立代理人審查。
- 提交／發布狀態及完整SHA見同版本Git提交與工作區 `1.6.0交付紀錄.md`，以部署及公開資產觀測判定正式發布。

## 1.5.0 · 2026-10-14

- 原因：五種情境已有圖例與操作，但窄螢幕或密集圖形需要獨立放大閱讀。
- 新增：原圖下方的放大入口，複用目前 HTML／SVG 與品質訊號狀態，最高300%、符合視窗、圖面捲動及可展開的原解說／閱讀限制。
- 操作：原生模態視窗隔離背景，Tab／Shift+Tab循環、Esc關閉與原按鈕焦點返回；方向鍵、PageUp／PageDown、Home／End限於圖面。初始至少100%，手機可捲動查看，再按符合視窗看全圖。
- 保全：五情境25節點與原來源入口、原 SVG 內容、圖形比較、訊號判讀與原搜尋快捷鍵通過受影響案例；教材與情境資料沒有修改。
- 驗證：`run-20261014T051557-bc059c83`（1.4基準）、`052415-2999453f`（最終操作／四尺寸／300%上限）、`052505-ee15878a`（五圖實際渲染）、`052505-ad55d39c`（25節點）通過；未執行整站全套測試。
- 自審與修正：補齊焦點首尾循環；以 dialog 開合狀態控制背景捲動；修正縮小後未縮放容器造成的多餘捲軸，並在版面更新後核對全圖。針對新視窗明確處理鍵盤圖面捲動。
- 限制：未進行實體手機手勢、跨瀏覽器或完整讀屏認證。圖例仍為原有教學示意；原 Mermaid CDN 依賴不變。本輪沒有新增獨立代理人審查。
- 提交／發布狀態、完整 SHA 與公開資產核對，以同版本 Git 提交及工作區 `1.5.0交付紀錄.md` 對照，不把本機測試當作部署完成。

## 1.4.0 · 2026-10-13

- 原因：品質流程已有分支，但訊號圖沒有完整標籤與操作；圖形隨閱讀節點改變，容易被誤讀為處理後已恢復。
- 新增三種人工教學示例：基準波動、單點越界、連續偏移；逐點展開同步更新曲線、觀察文字及相對位置表，支援滑桿與鍵盤／前後按鈕。
- 修正語意：將選擇的訊號與閱讀節點分離。越界點在後續回到界限內時仍保留警訊描述；同側點數只作觀察，不當作通用判定門檻。圖中沒有規格界限，不能推論產品合格。
- 保全：五情境、25 節點、原品質分支／回查／核准條件、來源章節及回程、練習、分享與既有剖面／封裝比較保留；正文與情境資料不變。
- 驗證：Edge 三示例、逐點資料邊界、越界保留、鍵盤、六品質節點與訊號狀態分離、來源回程及原練習通過；五情境25節點保全通過。1440／390／312 像素、768×500 短視窗與預覽標籤對齊通過。
- 審查：一位同供應商隔離唯讀審查者找出舊 SVG 外距造成預覽標籤錯位，已歸零該外距並加入三線位置斷言；主控另修正窄螢幕橫軸端點排列。
- 限制：人工示例沒有實際單位，不是即時製程資料或完整 SPC 判定器；狀態重新載入即重設。未做實體手機、完整讀屏認證或整站全套測試；原 Mermaid CDN 依賴不變。
- 提交／發布狀態與完整 SHA 以同版本 Git 提交及工作區 `1.4.0交付紀錄.md` 對照。本條不把本機案例當成線上發布。收據：`run-20261013T130309-f5efa64e`（1.3 基準）、`130722-20af139d`（判讀互動）、`130900-38244931`（最終版面／對齊）、`130900-e243e570`（25 節點）。

## 1.3.0 · 2026-10-13

- 原因：材料及封裝只能逐張觀看，晶圓旅程與派工節點共用不變的晶圓插圖，難以直接比較狀態與角色。
- 新增：六組材料前後剖面對照，共用座標及材料圖例；可在比較區切換步驟並返回單圖解說。三種封裝並排比較連接概念、工程重點與理解目標，各自回連教材。
- 圖例：晶圓旅程依五個階段切換材料、元件、互連、WAT／CP 與封裝示意；派工使用固定角色位置，分開資訊虛線與晶圓盒搬運實線，高亮表示本節焦點。
- 語意修正：曝光／顯影完成圖移除會誤導光阻保留區域的照射線；封裝補上概念接點及結構標籤。不表示特定產品、尺寸、良率或效能排名。
- 保全：原五情境、25 節點、單圖解說、三題練習、分享及精確教材回程保留。教材與資料檔沒有修改，無新增外部依賴。
- 驗證：前後六組、封裝三項、展開／收合、鍵盤、節點狀態、教材回程與既有學習操作通過；1440／390／312 像素圖例與比較無裁切，768×500 焦點及返回按鈕可見。全部 25 節點保全案例通過。沒有啟動整站全套檢查。
- 審查：一位同供應商隔離唯讀審查者檢查互動、圖例語意與中立教材立場，未發現可確認的阻擋缺陷；主控另依實際畫面改善比較標題與返回按鈕的定位。
- 限制：示意未按比例；不同旅程階段可使用不同觀察尺度，顏色不代表實際良率。未做實體手機、完整讀屏認證或全教材技術複核。
- 提交與發布身分由同版本 Git 及 `1.3.0交付紀錄.md` 對照。收據：`run-20261013T123545-1220a025`（圖例互動）、`123739-2b026325`（最終畫面）、`123735-94a558de`（學習操作保全）、`123630-d31fffb8`（25 節點）。

## 1.2.0 · 2026-10-13

- 原因：手機點選流程節點後，解說仍在視窗之外；由教材返回時遺失原節點，缺少可作答的概念練習。
- 新增：微影、SPC、配方防呆三題情境判斷，每個選項提供解釋、可重新作答及章節依據。同次開啟期間切換情境仍保留作答。
- 操作：加入就近情境切換、全圖／解說／練習定位及目前步驟連結複製；剪貼簿遭拒絕時提供手動複製欄位。
- 修正：點選節點後使解說與焦點可見。768×500 的短視窗定位失敗已重現並修正；空間不足時優先呈現解說標題，圖示仍保留可捲動閱讀。
- 教材回程：來源章節網址附加經驗證的情境與節點參數；重載及瀏覽器前進／後退後可回到原節點。舊章節網址、收藏與已讀識別維持相容。
- 保全：五種情境與 25 節點全部可達，原正文、附錄、搜尋、字典及製程模組資料未變更。原教材致謝與授權維持可見。
- 驗證：Edge 通過手機節點操作、精確回程、分享成功與拒絕、三題九選項解釋、重試、鍵盤操作、無效參數與路由回歸；312／390／768／1440 像素版面及 768×500 短視窗案例通過。契約與來源保全檢查通過；未執行整站全套測試。
- 審查：一位同供應商隔離唯讀審查者提出短視窗疑慮，由主控重現、修正後複核，未留下已確認的阻擋問題。
- 限制：練習是概念理解，不是正式生產指令；作答不跨重新載入保存。未做實體手機、讀屏認證或全部教材技術主張審核；Mermaid 維持原有 CDN 依賴。
- 提交／發布狀態及完整 SHA 以同版本的 Git 提交與 `1.2.0交付紀錄.md` 對照。本條不把候選測試當作線上發布；必要收據：`run-20261013T115910-f3a1da98`（學習操作）、`115914-75b4c876`（四尺寸）、`115756-dad6d740`（短視窗修正）、`120007-7b2f3eb1`（25 節點）、`120007-6215e1e8`（契約）。

## 1.1.0 · 2026-10-13

- 原因：首頁偏向長篇教材閱讀，缺乏情境入口與可操作的流程關係。
- 新增五種情境導覽：晶圓製造旅程、圖形轉移剖面、品質異常分支、封裝結構比較、晶圓廠派工交接。各節點回連既有教材；新增圖例使用原生 HTML／SVG，無新增外部執行依賴。
- 保全：25 章與 3 附錄、原有製程模組、字典、搜尋、收藏、已讀、字級設定、Mermaid、程式碼複製與列印。原有 localStorage 鍵維持不變。
- 修正：生成器與閱讀器共用章節網址規則，兼容 `#node-xx`；同名重複主標題合併但保留錨點。圖譜及搜尋結果使用可操作的原生按鈕，彈窗補上焦點圈限與背景隔離。
- 內容邊界：所有新圖均為既有教材的教學整理，非特定晶圓廠配方、正式 SOP、產品結構或量產驗證。
- 驗證：導覽契約通過；Edge 實測五情境全部節點、分支回查、分享網址、章內連結、搜尋、字典、圖譜、收藏、字級及已讀保留。1440／768／390／312 像素檢查完成，312 像素頁尾長連結溢位已修正。既有 Mermaid 顯示、複製章節連結及列印保全案例通過。
- 審查：同供應商隔離唯讀審查發現手機同章節導航不收合抽屜，已修正並補上原情境案例；複核解除該項阻擋。
- 限制：沒有進行全部教材技術主張審核、完整無障礙認證或實體設備驗證。原有程式碼複製邏輯未修改，未獨立測試剪貼簿內容；Mermaid 仍依賴原有 CDN。
- 提交／發布狀態以同版本的 Git 提交及交付紀錄對照；本條不把本機通過寫成線上發布。收據前綴：`run-20261013T111802`（契約）、`111809`（桌面案例通過，手機極窄溢位失敗）、`112014`（手機修正通過）、`112217`（共用路由回歸通過）、`112242`（既有圖表／複製連結／列印通過）。

## 1.0.0 · 初始版本

- 保留既有 Git 歷史：25 章教材、製程全景圖與術語字典；之後加入手機抽屜、閱讀進度、字級、收藏、Mermaid、程式碼複製及快捷鍵。
- 本輪基準：本機 `9cc60aece2f53a9db0d627c117bb52d5ff2a5389`；開始盤點時遠端 main 為 `9caf1f8e2404d89854d0abce442859f2718dc365`。不把舊提交或舊聲明當成本輪驗證。
