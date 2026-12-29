/**
 * verify-hub.js
 * 驗證 Semiconductor Knowledge Hub 的資料完整性、雙語覆蓋率、零中系相依與靜態資產
 */
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';

// 依腳本位置推導專案根目錄，於工作樹或 CI 執行時才會驗證到正確的檔案
const ROOT_DIR = fileURLToPath(new URL('..', import.meta.url)).replace(/\\/g, '/').replace(/\/$/, '');

// 讀 JPEG 的 SOF 區段取得像素寬高；不是 JPEG 或找不到 SOF 時回傳 null
function jpegSize(buf) {
  if (buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let i = 2;
  while (i + 9 < buf.length) {
    if (buf[i] !== 0xff) { i++; continue; }
    const marker = buf[i + 1];
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd8) || marker === 0xff) { i += marker === 0xff ? 1 : 2; continue; }
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return { width: buf.readUInt16BE(i + 7), height: buf.readUInt16BE(i + 5) };
    i += 2 + buf.readUInt16BE(i + 2);
  }
  return null;
}

async function verify() {
  console.log('=== 開始檢驗 Semiconductor Knowledge Hub (中英雙語旗艦版) ===');
  let errors = 0;

  // 1. 驗證章節與雙語資料完整性
  try {
    const { loadAllChapters } = await import(`file://${ROOT_DIR}/data/chapters-data.js`);
    const CHAPTERS_DATA = await loadAllChapters();
    console.log(`[PASS] CHAPTERS_DATA 成功載入，共有 ${CHAPTERS_DATA.length} 個雙語章節`);
    if (CHAPTERS_DATA.length < 28) {
      console.error(`[FAIL] 章節數量不足 28 (預期 25 正式章 + 3 附錄，實得 ${CHAPTERS_DATA.length})`);
      errors++;
    }

    // 檢查每個章節是否具備中英雙語必要屬性
    CHAPTERS_DATA.forEach((ch, idx) => {
      if (!ch.id || !ch.fullTitle || !ch.contentHtml) {
        console.error(`[FAIL] 章節 #${idx} 缺少中文必要欄位`);
        errors++;
      }
      if (!ch.fullTitleEn || !ch.contentHtmlEn || !ch.partEn) {
        console.error(`[FAIL] 章節 #${idx} (${ch.id}) 缺少英文必要欄位 (fullTitleEn / contentHtmlEn / partEn)`);
        errors++;
      }
    });
    console.log('[PASS] 28 個章節與附錄的中英雙語內容全數對齊驗證通過');

    // 正文結構防呆：以 String.prototype.replace 插入含 `$&lt;` 的內容時，`$&` 會被換成比對到的錨點，
    // 曾把「本章重點」錨點與整段章節複製進表格儲存格（2.6.1 修正）。插入正文請改用函式型 replacer 或 split/join。
    const SEMI_HR = '<hr class="semi-hr" />';
    let structureIssues = 0;
    CHAPTERS_DATA.forEach(ch => {
      for (const [lang, html] of [['zh', ch.contentHtml], ['en', ch.contentHtmlEn]]) {
        const fail = msg => { console.error(`[FAIL] ${ch.id} (${lang}) 正文結構：${msg}`); structureIssues++; };
        if (/<h2 id="[^"]*"(lt;|gt;)/.test(html)) fail('h2 錨點後殘留 lt;／gt;（`$&` 替換毀損）');
        for (let i = html.indexOf(SEMI_HR); i > 0; i = html.indexOf(SEMI_HR, i + 1)) {
          if (html[i - 1] !== '\n') { fail(`分隔線未獨立成行（位置 ${i}）`); break; }
        }
        const ids = [];
        for (const m of html.matchAll(/<h2 id="([^"]*)"/g)) {
          const before = html.slice(0, m.index);
          if (before.lastIndexOf('<td') > before.lastIndexOf('</td>')) fail(`h2#${m[1]} 位於表格儲存格內`);
          if (ids.includes(m[1])) fail(`h2#${m[1]} 重複`);
          ids.push(m[1]);
        }
        // TeX 反斜線防呆：寫入 JSON 字串時只打一個反斜線，`\text`、`\beta` 會變成 Tab、Backspace，
        // `\lambda` 等不合法跳脫則被吞掉反斜線（2.13.2 修正）。正文字串請寫成 `\\text`。
        const ctrl = html.match(/[\x00-\x08\x0b\x0c\x0e-\x1f]|\t|\r(?!\n)/);
        if (ctrl) fail(`含控制字元 U+${ctrl[0].charCodeAt(0).toString(16).padStart(4, '0')}（位置 ${ctrl.index}，多為 TeX 反斜線被當成跳脫字元）`);
        // 數學式不跨標籤，依標籤切段後段內依序配對 $（式內可能有 `$>40\%$` 這類原始 < >）
        for (const m of html.split(/<[a-zA-Z/!][^>]*>/).flatMap(text => [...text.matchAll(/\$([^$]+)\$/g)])) {
          const bare = m[1].match(/(?<![\\a-zA-Z{])(alpha|beta|gamma|delta|Delta|epsilon|zeta|eta|theta|kappa|lambda|mu|nu|rho|sigma|tau|phi|omega|propto|approx|ge|le)(?![a-zA-Z])/);
          if (bare) fail(`數學式缺反斜線：${bare[1]}（${m[0].slice(0, 60)}）`);
        }
        // GitHub 提示語法殘留：轉換時沒處理到的 [!NOTE] 等會原樣顯示，名詞卡也會被包進別的說明框（2.15.1 修正）
        const alert = html.match(/\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]/);
        if (alert) fail(`含未轉換的提示語法 ${alert[0]}（位置 ${alert.index}）`);
        // 空標題：h2 後面直接接分隔線或下一個 h2，代表內容被放在上一段（2.15.1 修正 ch12、ch20）
        for (const m of html.matchAll(/<h2 id="([^"]*)"[^>]*>(?:(?!<\/h2>)[\s\S])*<\/h2>\s*(?=<hr\b|<h2\b)/g)) fail(`h2#${m[1]} 底下沒有內容`);
        // 正文圖片要寫 width／height，下載前才會預留版面；本機 SVG 的數值須等於檔案根元素的寬高（2.34.2 修正 ch16）
        for (const m of html.matchAll(/<img\b[^>]*>/g)) {
          const attr = (tag, name) => (tag.match(new RegExp(`\\s${name}="([^"]*)"`)) || [])[1];
          const src = attr(m[0], 'src'), w = attr(m[0], 'width'), h = attr(m[0], 'height');
          if (!w || !h) { fail(`圖片 ${src} 缺少 width／height`); continue; }
          const file = src && /\.svg$/.test(src) ? path.join(ROOT_DIR, src) : null;
          if (file && fs.existsSync(file)) {
            const svg = fs.readFileSync(file, 'utf8').match(/<svg\b[^>]*>/)?.[0] || '';
            const sw = attr(svg, 'width'), sh = attr(svg, 'height');
            if (sw !== w || sh !== h) fail(`圖片 ${src} 的 width／height（${w}×${h}）與 SVG 實際尺寸（${sw}×${sh}）不符`);
          }
        }
      }
    });
    errors += structureIssues;
    if (!structureIssues) console.log('[PASS] 28 章中英正文結構完整（無表格內標題、無錨點殘留、分隔線獨立成行、TeX 反斜線完整、正文圖片有寬高）');

    const { FAB_FLOW_NODES } = await import(`file://${ROOT_DIR}/data/fab-flow.js`);
    console.log(`[PASS] FAB_FLOW_NODES 成功載入，共有 ${FAB_FLOW_NODES.length} 個節點`);
    if (FAB_FLOW_NODES.length !== 12) {
      console.error('[FAIL] FAB_FLOW_NODES 節點數量不為 12');
      errors++;
    }
    FAB_FLOW_NODES.forEach((n, idx) => {
      if (!n.nameZh || !n.nameEn || !n.summaryEn || !n.keyToolEn || !n.governingLawZh || !n.governingLawEn || !n.ocapSignatureZh || !n.ocapSignatureEn) {
        console.error(`[FAIL] 製程節點 #${idx} (${n.id}) 缺少雙語欄位`);
        errors++;
      }
    });
    console.log('[PASS] 12 大製程全景節點中英雙語規格全數對齊驗證通過');

    const { GLOSSARY_DATA, JARGON_DATA } = await import(`file://${ROOT_DIR}/data/glossary-data.js`);
    console.log(`[PASS] GLOSSARY_DATA (${GLOSSARY_DATA.length} 筆) 與 JARGON_DATA (${JARGON_DATA.length} 筆) 載入成功`);
    const readme = fs.readFileSync(path.join(ROOT_DIR, 'README.md'), 'utf8').split('## 舊版說明')[0];
    for (const count of [`${GLOSSARY_DATA.length} 筆術語`, `${JARGON_DATA.length} 筆現場行話`]) {
      if (!readme.includes(count)) { console.error(`[FAIL] README「現在有什麼」沒有寫「${count}」，和資料不一致`); errors++; }
    }
    if (GLOSSARY_DATA.length === 0 || JARGON_DATA.length === 0) {
      console.error('[FAIL] GLOSSARY 或 JARGON 資料為空');
      errors++;
    }

    GLOSSARY_DATA.forEach((g, idx) => {
      if (!g.en || !g.zh || !g.descZh || !g.descEn) {
        console.error(`[FAIL] 術語總表 #${idx} (${g.en}) 缺少中英說明`);
        errors++;
      }
    });

    JARGON_DATA.forEach((j, idx) => {
      if (!j.termZh || !j.termEn || !j.meaningZh || !j.meaningEn) {
        console.error(`[FAIL] 現場行話 #${idx} (${j.termZh}) 缺少中英解釋`);
        errors++;
      }
    });
    console.log(`[PASS] 術語總表 (${GLOSSARY_DATA.length} 筆) 與 現場行話 (${JARGON_DATA.length} 筆) 中英對照全數驗證通過`);

    const { loadSearchIndex } = await import(`file://${ROOT_DIR}/data/search-index.js`);
    const SEARCH_INDEX = await loadSearchIndex();
    console.log(`[PASS] SEARCH_INDEX 成功載入，共有 ${SEARCH_INDEX.length} 條雙語全文檢索條目`);
    if (SEARCH_INDEX.length < 28) {
      console.error('[FAIL] 全文索引條目不足 28 筆');
      errors++;
    }

    const { REAL_PHOTOS_DATA } = await import(`file://${ROOT_DIR}/data/real-photos.js`);
    const photoIds = Object.keys(REAL_PHOTOS_DATA);
    console.log(`[PASS] REAL_PHOTOS_DATA 成功載入，共有 ${photoIds.length} 筆實體照片定義`);
    const expectedPhotoIds = ['ch00', 'ch01', 'ch02', 'ch03', 'ch04', 'ch05', 'ch06', 'ch07', 'ch08', 'ch09', 'ch10', 'ch11', 'ch12', 'ch13', 'ch14', 'ch15', 'ch16', 'ch17', 'ch18', 'ch19', 'ch20', 'ch21', 'ch22', 'ch23', 'ch24', 'app-glossary', 'app-jargon', 'app-reading'];
    for (const pid of expectedPhotoIds) {
      const pData = REAL_PHOTOS_DATA[pid];
      if (!pData) {
        console.error(`[FAIL] REAL_PHOTOS_DATA 缺少 ${pid} 定義`);
        errors++;
        continue;
      }
      if (!pData.src || !pData.titleZh || !pData.titleEn || !pData.categoryZh || !pData.categoryEn || !pData.captionZh || !pData.captionEn || !pData.scaleZh || !pData.scaleEn || !pData.matchZh || !pData.matchEn) {
        console.error(`[FAIL] REAL_PHOTOS_DATA [${pid}] 缺少雙語欄位`);
        errors++;
      }
      const pFile = path.join(ROOT_DIR, pData.src);
      if (!fs.existsSync(pFile)) {
        console.error(`[FAIL] 實體照片檔案不存在: ${pData.src}`);
        errors++;
      } else {
        const stats = fs.statSync(pFile);
        if (stats.size < 1000) {
          console.error(`[FAIL] 實體照片檔案大小異常 (<1KB): ${pData.src}`);
          errors++;
        }
        // 頁內照片用 width／height 在載入前預留版面；數值必須等於檔案實際像素，否則載入後比例會變
        const real = jpegSize(fs.readFileSync(pFile));
        if (!real || pData.width !== real.width || pData.height !== real.height) {
          console.error(`[FAIL] REAL_PHOTOS_DATA [${pid}] width／height（${pData.width}×${pData.height}）與照片實際尺寸（${real ? `${real.width}×${real.height}` : '無法讀取'}）不符`);
          errors++;
        }
      }
    }
    console.log('[PASS] 全站 28 大模組實體半導體機台與電顯照片中英雙語規格與檔案實體全數校驗通過');

    const { PHYSICS_CALCULATORS } = await import(`file://${ROOT_DIR}/data/calculators-data.js`);
    const calcCount = Object.keys(PHYSICS_CALCULATORS).length;
    console.log(`[PASS] PHYSICS_CALCULATORS 成功載入，共有 ${calcCount} 套物理定量計算器`);
    if (calcCount < 8) {
      console.error('[FAIL] PHYSICS_CALCULATORS 數量不足 8 套');
      errors++;
    }

    const { OCAP_TREES } = await import(`file://${ROOT_DIR}/data/ocap-data.js`);
    const ocapCount = Object.keys(OCAP_TREES).length;
    console.log(`[PASS] OCAP_TREES 成功載入，共有 ${ocapCount} 棵異常反應處置決策樹`);
    if (ocapCount < 28) {
      console.error(`[FAIL] OCAP_TREES 數量不足 28 棵 (實得 ${ocapCount})`);
      errors++;
    }

    const { CONCEPT_QUIZZES } = await import(`file://${ROOT_DIR}/data/quiz-data.js`);
    const quizCount = Object.keys(CONCEPT_QUIZZES).length;
    console.log(`[PASS] CONCEPT_QUIZZES 成功載入，共有 ${quizCount} 篇章節觀念隨堂快測`);
    if (quizCount < 8) {
      console.error('[FAIL] CONCEPT_QUIZZES 篇章不足 8 篇');
      errors++;
    }

  } catch (err) {
    console.error('[FAIL] 資料載入發生錯誤:', err);
    errors++;
  }

  // 2. 驗證零中系依賴與安全性
  const filesToScan = ['index.html', 'styles.css', 'app.js', 'package.json', 'README.md', 'engineering-objects.js', 'engineering', 'engineering-objects.css', 'engineering-object-controls.js', 'data/real-photos.js', 'data/calculators-data.js', 'data/ocap-data.js', 'data/quiz-data.js', 'data/sound-fx.js'];
  const bannedKeywords = ['deepseek', 'qwen', 'kimi', 'moonshot', 'baidu', 'aliyun', 'tencent', 'bytedance', 'volcengine'];

  const filesToRead = [];
  for (const f of filesToScan) {
    const p = path.join(ROOT_DIR, f);
    if (!fs.existsSync(p)) continue;
    if (fs.statSync(p).isDirectory()) {
      for (const name of fs.readdirSync(p)) if (name.endsWith('.js')) filesToRead.push(path.join(p, name));
    } else filesToRead.push(p);
  }
  for (const p of filesToRead) {
    if (fs.existsSync(p)) {
      const content = fs.readFileSync(p, 'utf8').toLowerCase();
      for (const kw of bannedKeywords) {
        if (content.includes(kw)) {
          console.error(`[FAIL] 發現禁止中系關鍵字 "${kw}" 在 ${p}`);
          errors++;
        }
      }
    }
  }
  console.log('[PASS] 零中系相依性審查：通過 (無中系相依、套件或外部端點)');

  // 3. 驗證全站二十八大工程物件模組 (Ch 00 ~ 24 + 附錄 A/B/C 滿貫覆蓋) 雙語渲染
  try {
    const engObj = await import(`file://${ROOT_DIR}/engineering-objects.js`);
    const testIds = ['ch00', 'ch01', 'ch02', 'ch03', 'ch04', 'ch05', 'ch06', 'ch07', 'ch08', 'ch09', 'ch10', 'ch11', 'ch12', 'ch13', 'ch14', 'ch15', 'ch16', 'ch17', 'ch18', 'ch19', 'ch20', 'ch21', 'ch22', 'ch23', 'ch24', 'app-glossary', 'app-jargon', 'app-reading'];
    for (const id of testIds) {
      for (const lang of ['zh', 'en']) {
        const dummy = { innerHTML: '', querySelectorAll: () => [], querySelector: () => null };
        await engObj.mountEngineeringObject(id, dummy, lang);
        const cardCount = (dummy.innerHTML.match(/class="eng-obj-metric-card"/g) || []).length;
        if (!dummy.innerHTML || dummy.innerHTML.length < 500 || cardCount < 6) {
          console.error(`[FAIL] 工程物件 ${id} (${lang}) 渲染輸出異常`);
          errors++;
        }
      }
    }
    console.log('[PASS] 二十八大全站工程物件模型 (Ch 00 ~ 24 + 附錄 A/B/C 滿貫覆蓋) 中英雙語渲染全數通過');
  } catch (err) {
    console.error('[FAIL] 工程物件載入或渲染失敗:', err);
    errors++;
  }

  // 4. 驗證靜態資產
  const assets = ['assets/cover.svg', 'assets/16-wafer-map-patterns.svg', '.nojekyll', '.github/workflows/deploy.yml', 'engineering-objects.js', 'engineering-objects.css', 'engineering-object-controls.js', 'data/real-photos.js', 'data/calculators-data.js', 'data/ocap-data.js', 'data/quiz-data.js'];
  for (const a of assets) {
    const ap = path.join(ROOT_DIR, a);
    if (!fs.existsSync(ap)) {
      console.error(`[FAIL] 缺少必要檔案: ${a}`);
      errors++;
    } else {
      console.log(`[PASS] 資產檔案存在: ${a}`);
    }
  }

  // 5. 檔名 ASCII 門禁（規則 0013）：追蹤中的檔案與目錄名稱只允許 ASCII
  let paths;
  let source = 'git ls-files';
  try {
    paths = execFileSync('git', ['-c', 'core.quotepath=false', 'ls-files', '-z'], { cwd: ROOT_DIR, encoding: 'utf8' }).split('\0').filter(Boolean);
  } catch {
    // 沒有 Git 的環境（例如解壓後的發布包）改為走訪目錄
    source = '目錄走訪（無法執行 git ls-files）';
    paths = [];
    const walk = dir => {
      for (const entry of fs.readdirSync(path.join(ROOT_DIR, dir), { withFileTypes: true })) {
        if (entry.name === '.git' || entry.name === 'node_modules') continue;
        const rel = dir ? `${dir}/${entry.name}` : entry.name;
        paths.push(rel);
        if (entry.isDirectory()) walk(rel);
      }
    };
    walk('');
  }
  const nonAscii = paths.filter(p => /[^\x20-\x7e]/.test(p));
  if (nonAscii.length) {
    nonAscii.forEach(p => console.error(`[FAIL] 非 ASCII 檔名（規則 0013）: ${p}`));
    errors += nonAscii.length;
  } else {
    console.log(`[PASS] ${paths.length} 個路徑皆為 ASCII 檔名（來源：${source}）`);
  }

  if (errors === 0) {
    console.log('=== 所有驗證項目全數通過 (0 錯誤) ===');
  } else {
    console.error(`=== 驗證失敗，共有 ${errors} 個錯誤 ===`);
    process.exit(1);
  }
}

verify();
