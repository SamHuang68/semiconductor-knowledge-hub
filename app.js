/**
 * app.js
 * Semiconductor Knowledge Hub — 主控制器 (中英雙語深度優化旗艦版)
 * 支援純前端單頁式極速閱讀、中英雙語無縫切換、路由切換、全文搜尋、術語字典、
 * 製程圖譜、手機端抽屜導覽、字級縮放、學習進度追蹤、書籤收藏、Mermaid 向量渲染、
 * 代碼一鍵複製與全套鍵盤極速導航。
 */

import { CHAPTER_CATALOG, loadChapterRecord } from './data/chapters-data.js';
import { FAB_FLOW_NODES } from './data/fab-flow.js';
import { loadSearchIndex, searchEntries, cleanSearchText } from './data/search-index.js';
import { renderInlineMath, inlineMathToText } from './inline-math.js';
import { icon } from './icons.js';
import { CHAPTER_ICONS, PART_ICONS } from './data/icon-map.js';
import { PART_LAYERS, openerArtHtml } from './wafer-scroll.js';

// 側欄狀態徽章：SVG 取代 ⚡ ★ ✓ 字元（各平台字型顯示不一）；title 與 aria-label 承擔文字意義
// 附錄 A 維持表格，另給一個前往既有術語卡片頁（可篩選）的入口，不另做一份卡片牆（計畫 §10.1 第 6 項，2026-11-03 核可）
const glossaryCardsLink = isEn => `<a class="glossary-cards-link" href="#glossary">${icon('term')}<span>${isEn ? 'Browse these terms as cards, filterable by term or abbreviation' : '改用卡片瀏覽術語：可用中文、英文或縮寫篩選'}</span>${icon('arrow-right')}</a>`;
const statusBadge = (cls, name, title) => `<span class="${cls}" role="img" title="${title}" aria-label="${title}">${icon(name)}</span>`;
import { connectionOrigin, originQuery, LANG_STORAGE_KEY, getPreferredLang } from './extended-exploration.js';
import { SCENARIOS, scenarioForChapter, chapterReturnContext } from './data/scenario-paths.js';
import { normalizeChapterHref, labelHeadingAnchorLinks } from './chapter-links.js';
import { mountFabFlow } from './fab-flow-diagram.js';
import { bindScrollFade, breadcrumbHtml, chapterNavTarget, chapterPagerHtml, notFoundHtml, previewFromSnippet, readingProgressText, revealActiveTab } from './route-chrome.js';
import { mountEngineeringObject } from './engineering-objects.js';
import { playSound, toggleSound, isSoundEnabled } from './data/sound-fx.js';

(() => {
  'use strict';

  // 語言偏好字典
  const I18N = {
    zh: {
      brand_title: '半導體製造知識中心',
      brand_subtitle: '從沙子到晶片的 25 章工程知識庫',
      lang_switch_aria: '語言切換',
      theme_switch_aria: '主題切換',
      ext_nvm_title: '切換至 NVM 知識中心',
      ext_portal_title: '返回入口總覽',
      nav_home: '首頁',
      nav_explore: '情境探索',
      home_kicker: '半導體製造概論',
      home_h1: '從沙子到晶片，<br>先建立一張能走完的地圖',
      home_lead: '這座知識庫用 25 章教材、5 個互動情境、12 個製程模組，把晶圓從進廠到出貨串起來。圖上的數字只來自本書目錄或標得出處的公開標準。',
      home_hero_pills: '<span><b>25</b> 章教材</span><span><b>5</b> 個互動情境</span><span><b>12</b> 個製程模組</span><span><b>245</b> 筆術語</span>',
      home_hero_img_alt: '穿無塵衣的操作員在黃光照明下操作晶圓製程機台，地面為高架穿孔地板。',
      illus_badge: '實拍',
      home_cta_explore: '進入情境探索',
      home_cta_part: '從第 0 部開始',
      home_cta_glossary: '查術語',
      sidebar_glossary: '術語總表',
      home_ask_title: '今天想弄懂什麼？',
      fab_flow_title: '十二站教學順序',
      home_parts_title: '依部進入',
      home_parts_lead: '每一部是一組章節的入口。章節數來自目錄，不是產能或市場數字。',
      home_figure_caption: '無塵室黃光區實景：一名穿全身無塵衣的操作員在不鏽鋼晶圓製程機台前作業，地面為高架穿孔地板（研究實驗室）。<span class="ds-fig-credit">照片：Tvien · <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 3.0</a> · <a href="https://commons.wikimedia.org/wiki/File:AMIS.JPG" target="_blank" rel="noopener noreferrer">來源 Wikimedia Commons</a></span>',
      explore_hero_kicker: '半導體製造概論 · 互動學習地圖',
      explore_hero_h1: '先看懂流程<br>再深入每一站',
      explore_hero_lead: '跟著一片晶圓，串起製程、品質與封裝。<br class="desktop-break">選一個問題，從圖中找到答案。',
      explore_hero_start: '開始晶圓旅程 <span aria-hidden="true">↗</span>',
      explore_hero_read: '閱讀完整教材 →',
      explore_hero_stats: '<span><b>25</b> 章教材</span><span><b>5</b> 種探索情境</span><span><b>12</b> 個製程模組</span>',
      explore_hero_caption: '從晶圓，到每一顆晶粒',
      explore_wafer_aria: '300 mm 晶圓示意：晶粒格與下方缺口，未按比例',
      explore_wafer_note: '未按比例 · 300 mm 晶圓只有缺口，沒有平邊',
      part_kicker: '教材分部',
      part_crumb: '目前這一部',
      nav_atlas: '製程全景圖',
      nav_jargon: '行話與術語字典',
      nav_search: '檢索 25 章內容',
      nav_settings: '設定',
      header_nav_aria: '主要導覽',
      theme_light_label: '亮色',
      theme_amber_label: '黃光',
      sound_label: '音效',
      shortcuts_label: '鍵盤快捷鍵',
      sidebar_explore: '◎ 情境探索與流程圖 →',
      study_progress: '學習進度',
      study_progress_format: (core, total, pct) => `${core} / ${total} 章 (${pct}%)`,
      tab_all: '全部',
      tab_read: '已讀',
      tab_starred: '⭐ 收藏',
      filter_placeholder: '過濾章節名稱...',
      loading_text: '正在載入半導體製造核心教材...',
      reading_font_size: '閱讀字級',
      toc_heading: '本頁段落大綱',
      toc_empty: '本章無次級標題',
      chapter_num_prefix: num => `CH ${num < 10 ? '0' + num : num}`,
      appendix_prefix: '附錄',
      bookmark_btn_saved: '⭐ 已收藏',
      bookmark_btn_unsaved: '☆ 收藏此章',
      copy_link_btn: '複製章節連結',
      copy_link_copied: '已複製連結！',
      prev_chapter: '← 上一章',
      next_chapter: '下一章 →',
      wafer_track_title: '📍 晶圓位置旅程',
      wafer_track_badge: '晶圓站點軌跡',
      explore_scenario_return: title => `返回剛才的步驟：${title}`,
      explore_scenario_intro: title => `用流程圖理解：${title}`,
      explore_continue: '繼續探索 ↗',
      explore_open: '開啟互動情境 ↗',
      no_matching_chapters: '查無相符章節',
      footer_attribution: `本專案基於開源教材 <a href="https://github.com/chenwei810/Semiconductor_Manufacturing_Introduction" target="_blank" rel="noopener">chenwei810/Semiconductor_Manufacturing_Introduction</a> （採 <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh-hant" target="_blank" rel="noopener">CC BY-NC-SA 4.0 創用 CC 姓名標示-非商業性-相同方式分享</a> 授權）重製與架構升級。`,
      footer_desc: '涵蓋 25 章從沙子到晶片的完整晶圓製造旅程 · 28 大模組實體電顯與機台照片並列對照 · 245 筆核心術語與現場實務行話 · 中英雙語無縫支援 · 純前端極速架構 · 零中系依賴 · 版本 3.3.0',
      atlas_title: '晶圓廠 12 大核心製程全景圖譜',
      atlas_stream_title: '晶圓多層微觀橫截面動態演變流',
      atlas_stream_aria: '晶圓橫截面演變圖',
      oht_sim_title: '啟動／暫停無塵室天車自動派工調度模擬',
      qtime_btn_title: '顯示晶圓各製程間 Q-Time 時效管制視窗',
      amhs_status_label: '自動物料搬運（AMHS）狀態：',
      amhs_standby: '天車待命',
      amhs_ready: 'FOUP #101 在晶圓立體儲存庫就緒',
      btn_close: '關閉 (Esc)',
      jargon_title: '晶圓廠現場行話與術語字典',
      jargon_subtitle: '收錄 245 筆核心術語與 43 筆現場口語行話',
      jargon_placeholder: '輸入名詞、縮寫、行話或定義（例如：Q-Time、CMP、急件、浸潤式）...',
      jargon_tab_all: '全部收錄',
      jargon_tab_glossary: '術語總表（附錄 A）',
      jargon_tab_jargon: '現場行話（附錄 B）',
      jargon_tab_wafer: '晶圓與批次',
      jargon_tab_tool: '機台操作',
      jargon_tab_system: '系統與流程',
      jargon_tab_quality: '品質與異常',
      search_modal_title: '全域教材檢索',
      search_placeholder: '搜尋 25 章內容、技術主題或製程步驟...',
      search_empty_hint: '輸入關鍵字搜尋 25 章內容、術語與行話...',
      search_not_found: kw => `找不到包含「${kw}」的章節或內容`,
      shortcuts_modal_title: '鍵盤極速導航指南',
      sc_prev_chapter: '前往上一章',
      sc_next_chapter: '前往下一章',
      sc_search: '全域全文搜尋',
      sc_atlas: '開啟 12 大製程全景圖譜',
      sc_jargon: '開啟現場行話與術語字典',
      sc_bookmark: '收藏／取消收藏目前章節',
      sc_font: '放大／縮小閱讀字級',
      sc_help: '開啟此快捷鍵清單',
      sc_close: '關閉任何目前彈窗',
      btn_copy_code: '複製',
      btn_copied_code: '已複製！',
      tool_label: '關鍵機台：',
      module_label: '所屬站點：',
      law_label: '統御方程：',
      ocap_label: '異常防呆：',
      lang_btn_zh_title: '切換為繁體中文',
      lang_btn_en_title: 'Switch to English',
      theme_light_title: '亮色工程模式',
      theme_amber_title: '無塵室 500nm 黃光微影濾光模式',
      sound_btn_title: '切換無塵室互動音效 (開/關)',
      btn_more_tools_title: '展開或收合更多導覽與工具',
      btn_more_tools_aria: '更多導覽與工具',
      oht_sim_btn: '啟動天車調度模擬',
      oht_sim_pause: '暫停天車調度模擬',
      qtime_btn: 'Q-Time 時效矩陣',
      btn_menu_aria: '切換章節目錄',
      btn_menu_title: '展開章節目錄',
      btn_atlas_title: '開啟 12 大製程全景流程圖 (快捷鍵: M)',
      btn_jargon_title: '查詢 245 筆名詞與 43 筆晶圓廠現場行話 (快捷鍵: J)',
      btn_search_title: '全域即時檢索 (快捷鍵: / 或 Ctrl+K)',
      btn_shortcuts_title: '查看鍵盤快捷鍵指南 (快捷鍵: ?)',
      btn_font_dec_title: '縮小閱讀字級',
      btn_font_reset_title: '預設閱讀字級 (16.5px)',
      btn_font_inc_title: '放大閱讀字級',
      btn_font_dec_aria: 'A- 縮小閱讀字級',
      btn_font_reset_aria: 'A 預設閱讀字級',
      btn_font_inc_aria: 'A+ 放大閱讀字級',
      btn_back_to_top_aria: '回到頂部',
      btn_back_to_top_title: '回到頂部',
      skip_to_content: '跳至主要內容',
      toc_toggle_aria: '展開或收合本頁段落大綱',
      sound_on_aria: '音效已開啟，點擊關閉',
      sound_off_aria: '音效已關閉，點擊開啟',
      brand_short: '半導體知識庫',
      header_more_aria: '更多選項：語言、主題、音效與導覽',
      table_region: '可橫向捲動的表格',
      search_result_count: n => `找到 ${n} 筆結果`,
      sidebar_nav_aria: '章節樹狀導覽',
      sidebar_expand: '展開章節目錄',
      sidebar_collapse: '收合章節目錄',
      sidebar_rail_explore: '情境探索',
      sidebar_rail_glossary: '術語總表',
      app_toc_aria: '本頁大綱',
      or_word: '或',
      indicator_starred: '已收藏',
      indicator_completed: '已讀完',
      reading_progress_aria: '閱讀進度',
      shortcut_label: '快捷鍵'
    },
    en: {
      brand_title: 'Semiconductor Knowledge Hub',
      brand_subtitle: 'Semiconductor Manufacturing · 25-Chapter Engineering Hub',
      lang_switch_aria: 'Language Switcher',
      theme_switch_aria: 'Theme Switcher',
      ext_nvm_title: 'Switch to NVM Knowledge Hub (Silicon IP)',
      ext_portal_title: 'Return to the project portal',
      nav_home: 'Home',
      nav_explore: 'Scenario Map',
      home_kicker: 'Semiconductor manufacturing',
      home_h1: 'From sand to chip,<br>start with a map you can finish',
      home_lead: 'This hub connects 25 chapters, 5 interactive scenarios, and 12 process modules. Figures use counts from this catalog or a cited public standard.',
      home_hero_pills: '<span><b>25</b> Chapters</span><span><b>5</b> Scenarios</span><span><b>12</b> Modules</span><span><b>245</b> Terms</span>',
      home_hero_img_alt: 'Operator in a cleanroom suit at a wafer-processing tool under yellow lighting, raised perforated floor.',
      illus_badge: 'Photo',
      home_cta_explore: 'Open the scenario map',
      home_cta_part: 'Start with Part 0',
      home_cta_glossary: 'Open the glossary',
      sidebar_glossary: 'Glossary',
      home_ask_title: 'What do you want to understand today?',
      fab_flow_title: 'Twelve stations, one teaching order',
      home_parts_title: 'Enter by part',
      home_parts_lead: 'Each part is an entrance to a group of chapters. Counts come from the catalog, not from capacity or market data.',
      home_figure_caption: 'Cleanroom yellow-light area: a fully gowned operator works at a stainless-steel wafer-processing tool on a raised perforated floor (research laboratory).<span class="ds-fig-credit">Photo: Tvien · <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 3.0</a> · <a href="https://commons.wikimedia.org/wiki/File:AMIS.JPG" target="_blank" rel="noopener noreferrer">via Wikimedia Commons</a></span>',
      explore_hero_kicker: 'Semiconductor Manufacturing · Interactive Learning Map',
      explore_hero_h1: 'Understand the Flow First,<br>Deep-Dive Station by Station',
      explore_hero_lead: 'Follow a silicon wafer to connect fabrication, quality, and packaging.<br class="desktop-break">Choose a question and discover the answers in the map.',
      explore_hero_start: 'Start Wafer Journey <span aria-hidden="true">↗</span>',
      explore_hero_read: 'Read Full Curriculum →',
      explore_hero_stats: '<span><b>25</b> Chapters</span><span><b>5</b> Scenarios</span><span><b>12</b> Modules</span>',
      explore_hero_caption: 'From blank wafer to individual dies',
      explore_wafer_aria: 'Illustrative 300 mm silicon wafer: die grid and bottom notch, not to scale',
      explore_wafer_note: 'Not to scale · 300 mm wafer: notch only, no flat',
      part_kicker: 'Curriculum part',
      part_crumb: 'This part',
      nav_atlas: 'Fab Flow Atlas',
      nav_jargon: 'Jargon & Glossary',
      nav_search: 'Search 25 chapters',
      nav_settings: 'Settings',
      header_nav_aria: 'Main navigation',
      theme_light_label: 'Light',
      theme_amber_label: 'Amber',
      sound_label: 'Sound',
      shortcuts_label: 'Keyboard shortcuts',
      sidebar_explore: '◎ Scenario Maps & Flowcharts →',
      study_progress: 'Learning Progress',
      study_progress_format: (core, total, pct) => `${core} / ${total} Chapters (${pct}%)`,
      tab_all: 'All',
      tab_read: 'Read',
      tab_starred: '⭐ Starred',
      filter_placeholder: 'Filter chapter title...',
      loading_text: 'Loading semiconductor manufacturing curriculum...',
      reading_font_size: 'Font Size',
      toc_heading: 'On This Page',
      toc_empty: 'No subheadings in this chapter',
      chapter_num_prefix: num => `CH ${num < 10 ? '0' + num : num}`,
      appendix_prefix: 'App.',
      bookmark_btn_saved: '⭐ Starred',
      bookmark_btn_unsaved: '☆ Star Chapter',
      copy_link_btn: 'Copy Chapter Link',
      copy_link_copied: 'Link Copied!',
      prev_chapter: '← Previous',
      next_chapter: 'Next →',
      wafer_track_title: '📍 Where the Wafer Is',
      wafer_track_badge: 'WAFER TRACK',
      explore_scenario_return: title => `Return to step: ${title}`,
      explore_scenario_intro: title => `Understand with flowchart: ${title}`,
      explore_continue: 'Continue Exploring ↗',
      explore_open: 'Open Scenario ↗',
      no_matching_chapters: 'No matching chapters found',
      footer_attribution: `Adapted from the open-source book <a href="https://github.com/chenwei810/Semiconductor_Manufacturing_Introduction" target="_blank" rel="noopener">chenwei810/Semiconductor_Manufacturing_Introduction</a> licensed under <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noopener">CC BY-NC-SA 4.0</a>.`,
      footer_desc: 'Comprehensive 25-chapter wafer fabrication guide from sand to chip · 28-module authentic SEM & tool photo side-by-side view · 245 core terms & 43 fab jargon · Native bilingual support · Zero Chinese-origin dependencies · v3.3.0',
      theme_light_title: 'Light Precision Mode',
      theme_amber_title: 'Cleanroom 500nm Litho Amber Mode',
      sound_btn_title: 'Toggle Cleanroom Sound FX (On/Mute)',
      btn_more_tools_title: 'Show or hide more navigation and tools',
      btn_more_tools_aria: 'More navigation and tools',
      oht_sim_btn: 'Start OHT Simulation',
      oht_sim_pause: 'Pause OHT Simulation',
      qtime_btn: 'Q-Time Windows Matrix',
      atlas_title: '12 Core Fab Flow Atlas',
      atlas_stream_title: 'Wafer Multi-Layer Cross-Section Evolution Stream',
      atlas_stream_aria: 'Wafer Cross-Section Stream',
      oht_sim_title: 'Start or pause overhead hoist transport simulation',
      qtime_btn_title: 'Show Q-Time critical transfer windows',
      amhs_status_label: 'AMHS Status:',
      amhs_standby: 'AMHS Standby',
      amhs_ready: 'FOUP #101 ready in cleanroom stocker',
      btn_close: 'Close (Esc)',
      jargon_title: 'Fab Jargon & Terminology Dictionary',
      jargon_subtitle: '245 Core Glossary Terms & 43 Fab Floor Slangs',
      jargon_placeholder: 'Search term, abbreviation, jargon, or definition...',
      jargon_tab_all: 'All Entries',
      jargon_tab_glossary: 'Glossary (App. A)',
      jargon_tab_jargon: 'Fab Jargon (App. B)',
      jargon_tab_wafer: 'Wafers & Lots',
      jargon_tab_tool: 'Tools & Equip.',
      jargon_tab_system: 'Systems & Flow',
      jargon_tab_quality: 'Quality & Control',
      search_modal_title: 'Global Curriculum Search',
      search_placeholder: 'Search 25 chapters, technical terms, or process steps...',
      search_empty_hint: 'Type keywords to search across 25 chapters and terminology...',
      search_not_found: kw => `No results found for "${kw}"`,
      shortcuts_modal_title: 'Keyboard Navigation Shortcuts',
      sc_prev_chapter: 'Previous Chapter',
      sc_next_chapter: 'Next Chapter',
      sc_search: 'Global Search',
      sc_atlas: 'Open 12 Core Fab Flow Atlas',
      sc_jargon: 'Open Jargon & Terminology Dictionary',
      sc_bookmark: 'Bookmark / Unbookmark Current Chapter',
      sc_font: 'Scale Reading Font Size',
      sc_help: 'Show Shortcuts Help Modal',
      sc_close: 'Close Any Open Modal',
      btn_copy_code: 'Copy',
      btn_copied_code: 'Copied!',
      tool_label: 'Key Tools: ',
      module_label: 'Station: ',
      law_label: 'Governing Law: ',
      ocap_label: 'Failure & OCAP: ',
      lang_btn_zh_title: 'Switch to Traditional Chinese',
      lang_btn_en_title: 'Switch to English',
      btn_menu_aria: 'Toggle chapter navigation',
      btn_menu_title: 'Expand chapter navigation',
      btn_atlas_title: 'Open 12 Core Fab Flow Atlas (Shortcut: M)',
      btn_jargon_title: 'Search 245 glossary terms & 43 fab floor jargon (Shortcut: J)',
      btn_search_title: 'Global curriculum search (Shortcut: / or Ctrl+K)',
      btn_shortcuts_title: 'Keyboard shortcuts guide (Shortcut: ?)',
      btn_font_dec_title: 'Decrease reading type size',
      btn_font_reset_title: 'Reset reading type size (16.5px)',
      btn_font_inc_title: 'Increase reading type size',
      btn_font_dec_aria: 'A- Decrease reading type size',
      btn_font_reset_aria: 'A Reset reading type size',
      btn_font_inc_aria: 'A+ Increase reading type size',
      btn_back_to_top_aria: 'Back to top',
      btn_back_to_top_title: 'Back to top',
      skip_to_content: 'Skip to main content',
      toc_toggle_aria: 'Show or hide the on-this-page outline',
      sound_on_aria: 'Sound is on. Activate to mute.',
      sound_off_aria: 'Sound is off. Activate to turn on.',
      brand_short: 'Semiconductor Hub',
      header_more_aria: 'More options: language, theme, sound and navigation',
      table_region: 'Horizontally scrollable table',
      search_result_count: n => `${n} results`,
      sidebar_nav_aria: 'Chapter navigation tree',
      sidebar_expand: 'Expand chapter navigation',
      sidebar_collapse: 'Collapse chapter navigation',
      sidebar_rail_explore: 'Scenario map',
      sidebar_rail_glossary: 'Glossary',
      app_toc_aria: 'Table of contents',
      or_word: 'or',
      indicator_starred: 'Starred',
      indicator_completed: 'Completed',
      reading_progress_aria: 'Reading progress',
      shortcut_label: 'Shortcut'
    }
  };

  let currentChapterId = 'ch00';
  let activeJargonTab = 'all';
  let activeSidebarFilterMode = 'all'; // 'all' | 'read' | 'starred'

  // 本地偏好記憶
  const READ_STORAGE_KEY = 'semi_read_chapters';
  const BOOKMARK_STORAGE_KEY = 'semi_bookmarked_chapters';
  const EXPLORED_STORAGE_KEY = 'semi_explored_models';
  const FONT_STORAGE_KEY = 'semi_font_size';
  const THEME_STORAGE_KEY = 'semi_preferred_theme';

  // 主題：嚴格維持 2 態淡色無塵室（亮色 Light / 500nm 黃光 Litho Amber），不套用深色模式。
  let currentTheme = localStorage.getItem(THEME_STORAGE_KEY) || 'light';
  if (currentTheme !== 'litho-amber') currentTheme = 'light';
  document.documentElement.removeAttribute('data-color-scheme');

  /**
   * 同步頂部 2 態淡色主題按鈕的選中狀態與無障礙屬性。
   */
  function paintThemeButtons() {
    document.querySelectorAll('.theme-btn').forEach(btn => {
      const on = btn.dataset.theme === currentTheme;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  /**
   * 套用指定淡色主題並寫入本機偏好。
   *
   * @param {string} theme 主題名稱（light 或 litho-amber）
   */
  function applyTheme(theme) {
    currentTheme = theme === 'litho-amber' ? 'litho-amber' : 'light';
    document.documentElement.setAttribute('data-theme', currentTheme);
    document.documentElement.removeAttribute('data-color-scheme');
    try { localStorage.setItem(THEME_STORAGE_KEY, currentTheme); } catch (_) {}
    paintThemeButtons();
  }

  document.querySelectorAll('.theme-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const theme = btn.dataset.theme;
      if (!theme) return;
      applyTheme(theme);
    });
  });
  applyTheme(currentTheme);

  // 音效切換按鈕監聽（使用統一風格 inline SVG 取代 Emoji，避免行動端空白渲染）
  const SOUND_ON_SVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
  const SOUND_OFF_SVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>';
  const soundToggleBtn = document.getElementById('soundToggleBtn');
  const soundIcon = document.getElementById('soundIcon');
  function syncSoundButton() {
    if (!soundToggleBtn || !soundIcon) return;
    const enabled = isSoundEnabled();
    const t = I18N[currentLang] || I18N.zh;
    soundIcon.innerHTML = enabled ? SOUND_ON_SVG : SOUND_OFF_SVG;
    soundToggleBtn.setAttribute('aria-pressed', enabled ? 'true' : 'false');
    soundToggleBtn.setAttribute('aria-label', enabled ? t.sound_on_aria : t.sound_off_aria);
  }
  if (soundToggleBtn && soundIcon) {
    soundToggleBtn.addEventListener('click', () => {
      const enabled = toggleSound();
      syncSoundButton();
      if (enabled) playSound('click');
    });
  }

  let currentLang = getPreferredLang();
  const readChapters = new Set(JSON.parse(localStorage.getItem(READ_STORAGE_KEY) || '[]'));
  const bookmarkedChapters = new Set(JSON.parse(localStorage.getItem(BOOKMARK_STORAGE_KEY) || '[]'));
  const exploredModels = new Set(JSON.parse(localStorage.getItem(EXPLORED_STORAGE_KEY) || '[]'));
  let currentFontSize = parseFloat(localStorage.getItem(FONT_STORAGE_KEY) || '16.5');

  // DOM 節點快取
  const appSidebarEl = document.getElementById('appSidebar');
  const sidebarNavEl = document.getElementById('sidebarNav');
  const sidebarBackdropEl = document.getElementById('sidebarBackdrop');
  const mobileToggleBtn = document.getElementById('mobileToggleBtn');
  const chapterFilterEl = document.getElementById('chapterFilter');
  const mainCanvasEl = document.getElementById('mainContentArea');
  let disposeCurrentEngineeringObject = null;
  const tocListEl = document.getElementById('tocList');
  const readingProgressBar = document.getElementById('readingProgressBar');
  const backToTopBtn = document.getElementById('backToTopBtn');
  const studyProgressText = document.getElementById('studyProgressText');
  const studyProgressBar = document.getElementById('studyProgressBar');
  const studyProgressMeter = document.getElementById('studyProgressMeter');
  const searchStatusEl = document.getElementById('searchStatus');
  const appTocEl = document.querySelector('.app-toc');
  const tocDrawerToggle = document.getElementById('tocDrawerToggle');
  const sidebarRailToggle = document.getElementById('sidebarRailToggle');
  const sidebarPanelEl = document.getElementById('sidebarPanel');
  const appFooterEl = document.querySelector('.app-footer');

  const atlasModalEl = document.getElementById('atlasModal');
  const atlasGridEl = document.getElementById('atlasGrid');
  const jargonModalEl = document.getElementById('jargonModal');
  const jargonListEl = document.getElementById('jargonList');
  const jargonSearchInput = document.getElementById('jargonSearchInput');
  const searchModalEl = document.getElementById('searchModal');
  const searchInputEl = document.getElementById('searchModalInput');
  const searchResultsEl = document.getElementById('searchResultsList');
  const shortcutsModalEl = document.getElementById('shortcutsModal');

  // 字級調節按鈕
  const fontSizeDecBtn = document.getElementById('fontSizeDecBtn');
  const fontSizeResetBtn = document.getElementById('fontSizeResetBtn');
  const fontSizeIncBtn = document.getElementById('fontSizeIncBtn');

  /**
   * 取得指定章節在當前語言下的檢視資料
   */
  function getChapterData(ch, lang = currentLang) {
    if (!ch) return null;
    if (lang === 'en') {
      return {
        ...ch,
        part: ch.partEn || ch.part,
        shortTitle: ch.shortTitleEn || ch.shortTitle,
        fullTitle: ch.fullTitleEn || ch.fullTitle,
        waferTrack: ch.waferTrackEn || ch.waferTrack,
        headings: ch.headingsEn || ch.headings,
        contentHtml: ch.contentHtmlEn || ch.contentHtml
      };
    }
    return ch;
  }

  /**
   * 套用字級
   */
  function applyFontSize(size) {
    currentFontSize = Math.min(22, Math.max(14, size));
    document.documentElement.style.setProperty('--article-font-size', `${currentFontSize}px`);
    localStorage.setItem(FONT_STORAGE_KEY, String(currentFontSize));
  }

  /**
   * 更新學習進度條 (0 ~ 25 章)
   */
  function updateStudyProgress() {
    const totalCoreChapters = 25; // 0 到 24 章
    const coreCount = [...readChapters].filter(id => id.startsWith('ch')).length;
    const pct = Math.min(100, Math.round((coreCount / totalCoreChapters) * 100));
    const t = I18N[currentLang] || I18N.zh;

    if (studyProgressText) {
      studyProgressText.textContent = t.study_progress_format(coreCount, totalCoreChapters, pct);
    }
    if (studyProgressBar) {
      studyProgressBar.style.width = `${pct}%`;
    }
    if (studyProgressMeter) {
      studyProgressMeter.setAttribute('aria-valuenow', String(coreCount));
      studyProgressMeter.setAttribute('aria-valuemax', String(totalCoreChapters));
      studyProgressMeter.setAttribute('aria-valuetext', studyProgressText ? studyProgressText.textContent : `${pct}%`);
    }
  }

  /**
   * 標記當前章節為已讀
   */
  function markChapterRead(chId) {
    if (!readChapters.has(chId)) {
      readChapters.add(chId);
      localStorage.setItem(READ_STORAGE_KEY, JSON.stringify([...readChapters]));
      updateStudyProgress();
      if (activeSidebarFilterMode === 'read') {
        renderSidebar(chapterFilterEl ? chapterFilterEl.value : '');
      } else {
        const link = sidebarNavEl?.querySelector(`.chapter-nav-link[data-ch-id="${chId}"]`);
        if (link && !link.querySelector('.read-check-indicator')) {
          const t = I18N[currentLang] || I18N.zh;
          const statusWrap = link.querySelector('span[style*="align-items: center"]');
          if (statusWrap) {
            statusWrap.insertAdjacentHTML('beforeend', statusBadge('read-check-indicator', 'check', t.indicator_completed));
          }
        }
      }
    }
  }

  /**
   * 輕量更新側邊欄章節啟用狀態，避免每次切換章節都全量重建 DOM
   */
  function updateSidebarActive(chId) {
    if (!sidebarNavEl) return;
    sidebarNavEl.querySelectorAll('.chapter-nav-link').forEach(link => {
      const match = link.getAttribute('data-ch-id') === chId;
      link.classList.toggle('is-active', match);
      if (match) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }

      const targetId = link.getAttribute('data-ch-id');
      const badgeWrap = link.querySelector('.ch-status-indicators');
      if (badgeWrap && exploredModels.has(targetId) && !badgeWrap.querySelector('.explored-model-badge')) {
        badgeWrap.insertAdjacentHTML('afterbegin', statusBadge('explored-model-badge', 'conductor', currentLang === 'en' ? 'Interactive physical model explored' : '已完成微觀物理模型互動探索'));
      }
    });
  }

  /**
   * 標記章節工程物件模型為已探索
   */
  function markModelExplored(chId) {
    if (!chId || exploredModels.has(chId)) return;
    exploredModels.add(chId);
    try {
      localStorage.setItem(EXPLORED_STORAGE_KEY, JSON.stringify([...exploredModels]));
    } catch (_) {}
    if (sidebarNavEl) {
      sidebarNavEl.querySelectorAll(`.chapter-nav-link[data-ch-id="${chId}"] .ch-status-indicators`).forEach(wrap => {
        if (!wrap.querySelector('.explored-model-badge')) {
          wrap.insertAdjacentHTML('afterbegin', statusBadge('explored-model-badge', 'conductor', currentLang === 'en' ? 'Interactive physical model explored' : '已完成微觀物理模型互動探索'));
        }
      });
    }
  }

  /**
   * 切換收藏狀態
   */
  function toggleBookmark(chId) {
    if (bookmarkedChapters.has(chId)) {
      bookmarkedChapters.delete(chId);
    } else {
      bookmarkedChapters.add(chId);
    }
    localStorage.setItem(BOOKMARK_STORAGE_KEY, JSON.stringify([...bookmarkedChapters]));
    renderSidebar(chapterFilterEl ? chapterFilterEl.value : '');
    updateBookmarkButtonUI(chId);
  }

  function updateBookmarkButtonUI(chId) {
    const btn = document.getElementById('toggleBookmarkBtn');
    if (!btn) return;
    const isBookmarked = bookmarkedChapters.has(chId);
    const t = I18N[currentLang] || I18N.zh;
    if (isBookmarked) {
      btn.classList.add('is-bookmarked');
      btn.innerHTML = t.bookmark_btn_saved;
    } else {
      btn.classList.remove('is-bookmarked');
      btn.innerHTML = t.bookmark_btn_unsaved;
    }
  }

  /**
   * 1. 初始化側邊欄目錄樹
   */
  function renderSidebar(filterText = '') {
    if (!sidebarNavEl) return;
    const partsMap = new Map();
    const t = I18N[currentLang] || I18N.zh;

    CHAPTER_CATALOG.forEach(rawCh => {
      const ch = getChapterData(rawCh, currentLang);
      // 搜尋文字過濾
      if (filterText && !ch.fullTitle.toLowerCase().includes(filterText.toLowerCase()) && !ch.shortTitle.toLowerCase().includes(filterText.toLowerCase())) {
        return;
      }
      // 模式過濾
      if (activeSidebarFilterMode === 'read' && !readChapters.has(ch.id)) {
        return;
      }
      if (activeSidebarFilterMode === 'starred' && !bookmarkedChapters.has(ch.id)) {
        return;
      }

      if (!partsMap.has(ch.part)) {
        partsMap.set(ch.part, []);
      }
      partsMap.get(ch.part).push(ch);
    });

    let html = '';
    for (const [partName, chapters] of partsMap.entries()) {
      html += `
        <div class="part-group">
          <a class="part-title part-title-link" href="#part/${escapeHtml(chapters[0].partId)}">${icon(PART_ICONS[chapters[0].partId], 'part-title-icon')}${escapeHtml(partName)}</a>
          <ul class="chapter-nav-list">
      `;
      chapters.forEach(ch => {
        const isActive = ch.id === currentChapterId;
        const isRead = readChapters.has(ch.id);
        const isStarred = bookmarkedChapters.has(ch.id);
        const isExplored = exploredModels.has(ch.id);
        const numStr = ch.num < 10 ? `0${ch.num}` : `${ch.num}`;
        const prefix = ch.id.startsWith('app') ? t.appendix_prefix : `CH ${numStr}`;
        html += `
          <li class="chapter-nav-item">
            <a href="#${ch.id}" class="chapter-nav-link ${isActive ? 'is-active' : ''}" data-ch-id="${ch.id}">
              <span class="ch-title-wrap">
                <span class="ch-number">${prefix}</span>
                ${icon(CHAPTER_ICONS[ch.id], 'ch-icon')}
                <span>${escapeHtml(ch.shortTitle)}</span>
              </span>
              <span class="ch-status-indicators" style="display: flex; align-items: center; gap: 3px;">
                ${isExplored ? statusBadge('explored-model-badge', 'conductor', currentLang === 'en' ? 'Interactive physical model explored' : '已完成微觀物理模型互動探索') : ''}
                ${isStarred ? statusBadge('star-indicator', 'star', t.indicator_starred) : ''}
                ${isRead ? statusBadge('read-check-indicator', 'check', t.indicator_completed) : ''}
              </span>
            </a>
          </li>
        `;
      });
      html += `</ul></div>`;
    }

    if (partsMap.size === 0) {
      html = `<div style="padding: 16px; font-size: 13px; color: var(--text-muted); text-align: center;">${t.no_matching_chapters}</div>`;
    }

    sidebarNavEl.innerHTML = html;
  }

  // 章節標題拆成章號、主題、副題，文字不變；--title-em 是較長那一段的估計字寬，chapter.css 依它定字級，讓每章標題排成兩行
  function headlineHtml(chapter) {
    const [, number = '', main = chapter.fullTitle, sub = ''] = chapter.fullTitle.match(/^(.+?(?:　|: ))(.+?(?:：| — |$))(.*)$/) || [];
    const em = text => [...text.trim()].reduce((sum, ch) => sum + (ch > '\u2000' ? 1 : /[A-Z0-9]/.test(ch) ? 0.72 : 0.54), 0);
    return `<h1 class="article-headline" style="--title-em: ${Math.max(em(main), em(sub)).toFixed(1)}"><span class="headline-number">${icon(CHAPTER_ICONS[chapter.id], 'headline-icon')}${escapeHtml(number)}</span><span class="headline-title"><span>${escapeHtml(main)}</span><span>${escapeHtml(sub)}</span></span></h1>`;
  }

  /**
   * 2. 載入並渲染指定章節
   */
  let chapterLoadToken = 0;
  async function loadChapter(chId, from = null, via = null) {
    const token = ++chapterLoadToken;
    disposeCurrentEngineeringObject?.();
    disposeCurrentEngineeringObject = null;
    document.body.classList.remove('is-exploring');
    showRoutePanel('chapter');
    // 正文首輪輸出要用的模組與本章示意圖，和章節資料同時下載，不排在章節資料之後（2.36.9）
    const renderModules = Promise.all([
      import('./chapter-figures.js'),
      import('./glossary-links.js'),
      import('./sourced-charts.js'),
      import('./section-diagrams.js'),
      import('./content-cards.js')
    ]);
    const diagramsFor = id => import('./section-diagrams.js').then(mod => mod.loadSectionDiagrams(id));
    const earlyDiagrams = CHAPTER_CATALOG.some(c => c.id === chId) ? diagramsFor(chId) : null;
    const rawChapter = await loadChapterRecord(chId);
    if (token !== chapterLoadToken) return;
    if (!rawChapter) {
      renderNotFound();
      return;
    }
    const chapter = getChapterData(rawChapter, currentLang);
    currentChapterId = chapter.id;

    const t = I18N[currentLang] || I18N.zh;

    // 標記已讀
    markChapterRead(chapter.id);

    // 更新網址 Hash (若不同)
    const returnContext = chapterReturnContext(chapter.id, from);
    const origin = returnContext ? connectionOrigin(returnContext.scenario.id, via) : null;
    const chapterHash = `#${chapter.id}${returnContext ? `?from=${encodeURIComponent(returnContext.value)}${origin ? `&via=${encodeURIComponent(origin.value)}` : ''}` : ''}`;
    if (window.location.hash !== chapterHash) {
      history.replaceState(null, '', chapterHash);
    }

    // 計算上一章與下一章
    const currentIndex = CHAPTER_CATALOG.findIndex(c => c.id === chapter.id);
    const rawPrev = currentIndex > 0 ? CHAPTER_CATALOG[currentIndex - 1] : null;
    const rawNext = currentIndex >= 0 && currentIndex < CHAPTER_CATALOG.length - 1 ? CHAPTER_CATALOG[currentIndex + 1] : null;
    const prevChapter = getChapterData(rawPrev, currentLang);
    const nextChapter = getChapterData(rawNext, currentLang);

    // 渲染主閱讀區
    let trackHtml = '';
    if (chapter.waferTrack) {
      trackHtml = `
        <div class="wafer-track-banner">
          <div class="track-info">
            <span class="track-kicker">${t.wafer_track_title}</span>
            <span class="track-title chapter-track-parts">${chapter.waferTrack.split(/\r?\n/).map(line => `<span>${escapeHtml(line.replace(/^-\s*/, '').replace(/\*\*/g, ''))}</span>`).join('')}</span>
          </div>
          <span class="track-badge">${t.wafer_track_badge}</span>
        </div>
      `;
    }

    const asNav = (item, compact) => item ? { id: item.id, title: compact ? item.shortTitle : item.fullTitle } : null;
    const topPager = chapterPagerHtml({ isEn: currentLang === 'en', prev: asNav(prevChapter, true), next: asNav(nextChapter, true), compact: true });
    const paginationHtml = chapterPagerHtml({ isEn: currentLang === 'en', prev: asNav(prevChapter, false), next: asNav(nextChapter, false), compact: false });
    const crumb = breadcrumbHtml({
      isEn: currentLang === 'en',
      items: [
        { href: '#home', label: t.nav_home },
        { href: `#part/${chapter.partId}`, label: chapter.part },
        { label: chapter.shortTitle, current: true }
      ]
    });

    const isBookmarked = bookmarkedChapters.has(chapter.id);
    const relatedScenario = scenarioForChapter(chapter.id);
    const isEn = currentLang === 'en';
    const returnNodeTitle = returnContext ? (isEn ? (returnContext.node.titleEn || returnContext.node.title) : returnContext.node.title) : '';
    const scenarioTitle = relatedScenario ? (isEn ? (relatedScenario.titleEn || relatedScenario.title) : relatedScenario.title) : '';

    const [[{ replaceFigureComments }, { linkGlossaryTerms }, { insertSourcedCharts }, { insertSectionDiagrams }, { cardify }], diagrams] = await Promise.all([
      renderModules,
      earlyDiagrams || diagramsFor(chapter.id)
    ]);
    if (token !== chapterLoadToken) return;
    const routeDynamicEl = document.getElementById('route-dynamic');
    // 閱讀進度文字與正文同批輸出：若留空等 await 後才填，標題區會長高一行，把本章重點與目錄往下推（CLS）。
    routeDynamicEl.innerHTML = `
      <header class="article-header chapter-opener" style="--chapter-layer: ${PART_LAYERS[chapter.partId]}">
        <div class="opener-title">
          ${crumb}
          ${headlineHtml(chapter)}
        </div>
        ${openerArtHtml(chapter.id, isEn, icon(CHAPTER_ICONS[chapter.id]))}
        <div class="opener-base">
          ${trackHtml}
          <p class="reading-meter" id="readingMeter">${escapeHtml(readingProgressText({ isEn, percent: 0, place: currentIndex + 1, total: CHAPTER_CATALOG.length, active: true }))}</p>
        </div>
      </header>
      <div class="chapter-reading-tools">
        ${topPager}
        <a href="#explore/${returnContext ? returnContext.value : relatedScenario.id}${originQuery(origin)}" class="chapter-scenario-link">
          <span>${returnContext ? t.explore_scenario_return(escapeHtml(returnNodeTitle)) : t.explore_scenario_intro(escapeHtml(scenarioTitle))}</span>
          <span>${returnContext ? t.explore_continue : t.explore_open}</span>
        </a>
        <div class="article-action-cluster">
          <button type="button" class="article-action-btn ${isBookmarked ? 'is-bookmarked' : ''}" id="toggleBookmarkBtn" title="${isBookmarked ? t.bookmark_btn_saved : t.bookmark_btn_unsaved} (${t.shortcut_label}: B)">
            ${isBookmarked ? t.bookmark_btn_saved : t.bookmark_btn_unsaved}
          </button>
          <button type="button" class="article-action-btn" id="copyLinkBtn" title="${t.copy_link_btn}">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
            <span>${t.copy_link_btn}</span>
          </button>
        </div>
      </div>
      <div class="chapter-layout">
        <div class="chapter-content">
          ${chapter.id === 'app-glossary' ? glossaryCardsLink(currentLang === 'en') : ''}
          <div class="article-body" style="--ds-fig-prefix: '${figurePrefix(chapter.id, isEn)}'">
        ${renderInlineMath(cardify(insertSectionDiagrams(insertSourcedCharts(replaceFigureComments(chapter.contentHtml, chapter.id), chapter.id, currentLang), chapter.id, currentLang, diagrams.specs, diagrams.pictorials)))}
          </div>
        </div>
      </div>
      ${paginationHtml}
    `;

    // 段落錨點連結保留鍵盤可達，並以標題文字命名（舊資料帶 aria-hidden，可聚焦卻被隱藏會違反無障礙規則）
    labelHeadingAnchorLinks(mainCanvasEl.querySelector('.article-body'), currentLang);

    // 移除重複標題並正規化連結
    const duplicateHeading = mainCanvasEl.querySelector('.article-body > h1');
    if (duplicateHeading) {
      const title = duplicateHeading.cloneNode(true);
      title.querySelectorAll('.anchor-link').forEach(a => a.remove());
      if (title.textContent.trim() === chapter.fullTitle.trim()) {
        mainCanvasEl.querySelector('.article-headline').id = duplicateHeading.id;
        duplicateHeading.remove();
      }
    }
    mainCanvasEl.querySelectorAll('.article-body a[href]').forEach(link => {
      link.setAttribute('href', normalizeChapterHref(link.getAttribute('href')));
    });
    linkGlossaryTerms(mainCanvasEl.querySelector('.article-body'), currentLang);
    mainCanvasEl.querySelectorAll('.table-container').forEach(region => {
      region.setAttribute('tabindex', '0');
      region.setAttribute('role', 'region');
      region.setAttribute('aria-label', t.table_region);
    });

    // 輕量更新側邊欄高亮，避免重複重建整個目錄 DOM
    updateSidebarActive(chapter.id);

    // 僅核定樣板章節前置原本的本章重點，目錄同步採相同閱讀順序。
    const sampleTakeaways = ['ch00', 'ch01', 'ch02', 'ch03', 'ch04', 'ch05', 'ch06', 'ch07', 'ch08', 'ch09', 'ch10', 'ch11', 'ch12', 'ch13', 'ch14', 'ch15', 'ch16', 'ch17', 'ch18', 'ch19', 'ch20', 'ch21', 'ch22', 'ch23', 'ch24', 'app-glossary', 'app-jargon', 'app-reading'].includes(chapter.id) ? applyChapterSampleLayout(routeDynamicEl) : null;
    const sampleHeadings = sampleTakeaways ? [...chapter.headings.filter(h => h.id === sampleTakeaways), ...chapter.headings.filter(h => h.id !== sampleTakeaways)] : chapter.headings;
    renderToc(sampleHeadings);

    // 渲染 Mermaid 圖表與代碼複製鈕
    renderMermaidDiagrams();
    attachCodeCopyButtons();

    // 掛載全站專屬精細互動工程物件模型 (覆蓋全站 25 正式章 + 3 附錄 = 28 全模組 100% 滿貫)
    // 容器在這裡同步插入；物件本體在接近視窗時才載入，不阻擋後面的延伸閱讀與捲動歸位
    attachEngineeringObjectModel(chapter.id, currentLang, token).catch(err => console.error('engineering object', err));
    const { renderFurtherReading } = await import('./further-reading.js');
    if (token !== chapterLoadToken || !document.body.classList.contains('is-chapter')) return;
    const readingHtml = renderFurtherReading(chapter.id, currentLang);
    if (readingHtml) routeDynamicEl.querySelector('.chapter-content')?.insertAdjacentHTML('beforeend', readingHtml);

    // 捲動至頁首
    window.scrollTo({ top: 0, behavior: 'instant' });
    updateReadingProgress();
    syncRouteMeta();

    // 手機版自動收合側邊欄
    if (appSidebarEl) {
      appSidebarEl.classList.remove('is-open');
    }
    if (sidebarBackdropEl) {
      sidebarBackdropEl.classList.remove('is-active');
    }
  }

  // 重排章節的既有節點：大綱移到正文左側，晶圓位置移到開頭，本章重點與名詞、現場經驗排在該節右側。
  // 只搬動與分組，教材文字、連結與事件保持原樣；名詞與現場經驗在 DOM 裡仍排在該節文字之後，窄螢幕照原順序往下讀。
  function applyChapterSampleLayout(root) {
    document.body.classList.add('is-chapter-sample');
    const article = root.querySelector('.article-body');
    const heading = article.querySelector('#key-takeaways, #本章重點');
    let keys = null;
    if (heading?.nextElementSibling?.matches('ol')) {
      const list = heading.nextElementSibling;
      const separator = heading.previousElementSibling;
      if (separator?.matches('hr.semi-hr')) separator.remove();
      keys = document.createElement('section');
      keys.className = 'chapter-key-takeaways';
      keys.setAttribute('aria-labelledby', heading.id);
      keys.append(heading, list);
    }

    const track = article.querySelector('.callout-wafer-pos');
    const banner = root.querySelector('.wafer-track-banner');
    const normalized = nodes => [...nodes].map(node => node.textContent.replace(/\s+/g, ' ').trim()).join('|');
    if (track && banner && normalized(track.querySelectorAll('li')) === normalized(banner.querySelectorAll('.chapter-track-parts > span'))) {
      banner.remove(); // 只移除與教材旅程逐字相同的產生式副本。
    }
    if (track) {
      root.querySelector('.opener-base').prepend(track);
    }
    // 章首原本接在晶圓位置後面的分隔線與空段落（英文版），移走晶圓位置後就沒有要分隔的內容。
    while (article.firstElementChild?.matches('hr.semi-hr, p:empty')) article.firstElementChild.remove();

    // 以分隔線與 h2 分節。有旁註的節包成 .chapter-section：第一節放本章重點，其餘放該節的名詞或現場經驗；
    // 一節有兩張以上卡片時，直欄會比正文長出一大截，照舊排在該節下方。章首沒有 h2 的引言或圖併入第一節。
    const sections = [];
    let current = null;
    for (const node of article.children) {
      const isRule = node.matches('hr.semi-hr');
      const opening = keys && sections.length === 1 && !current?.some(item => item.matches('h2'));
      if (current && !opening && (isRule || node.matches('h2'))) current = null;
      if (isRule && !current) continue;
      if (!current) sections.push(current = []);
      current.push(node);
    }
    const isNote = node => node.matches('.callout-glossary, .callout-knowhow');
    sections.forEach((nodes, index) => {
      const lead = index === 0 ? keys : null;
      const notes = nodes.filter(isNote);
      const cards = notes.reduce((sum, note) => sum + note.querySelectorAll('.card').length, 0);
      if (!lead && (!notes.length || cards > 1)) return;
      const section = document.createElement('div');
      section.className = 'chapter-section';
      nodes[0].before(section);
      if (lead) section.append(lead);
      let box = null;
      for (const node of nodes) {
        const name = isNote(node) ? 'section-notes' : 'section-main';
        if (box?.className !== name) {
          box = document.createElement('div');
          box.className = name;
          section.append(box);
        }
        box.append(node);
      }
    });
    syncChapterTools();
    return heading?.id;
  }

  /**
   * 3. 渲染右側段落目錄 (TOC)
   */
  function renderToc(headings) {
    if (!tocListEl) return;
    const t = I18N[currentLang] || I18N.zh;
    if (!headings || headings.length === 0) {
      tocListEl.innerHTML = `<li class="toc-item"><span style="font-size: 12px; color: var(--text-muted);">${t.toc_empty}</span></li>`;
      return;
    }

    let html = '';
    headings.forEach(h => {
      html += `
        <li class="toc-item">
          <a href="#${h.id}" class="toc-link" data-toc-target="${h.id}">${escapeHtml(h.text)}</a>
        </li>
      `;
    });
    tocListEl.innerHTML = html;
  }

  /**
   * 4. 滾動聯動高亮 (ScrollSpy) 與頂部進度條
   */
  window.addEventListener('scroll', () => {
    // 頂部進度條
    updateReadingProgress();

    // 回到頂部按鈕可見度
    if (backToTopBtn) {
      if (window.scrollY > 320) {
        backToTopBtn.classList.add('is-visible');
      } else {
        backToTopBtn.classList.remove('is-visible');
      }
    }

    // TOC ScrollSpy
    const headingEls = mainCanvasEl.querySelectorAll('h2[id], h3[id]');
    if (headingEls.length === 0) return;

    let activeId = '';

    for (let i = 0; i < headingEls.length; i++) {
      if (headingEls[i].getBoundingClientRect().top <= 100) {
        activeId = headingEls[i].id;
      } else {
        break;
      }
    }

    if (activeId) {
      document.querySelectorAll('.toc-link').forEach(link => {
        if (link.getAttribute('data-toc-target') === activeId) {
          link.classList.add('is-active');
        } else {
          link.classList.remove('is-active');
        }
      });
    }
  }, { passive: true });

  /**
   * 5. 渲染製程全景圖譜 (Atlas 2.0 Modal) — 動態晶圓剖面流與深度模型直達
   */
  // 各站之間的 Q-Time 時窗，鍵為 FAB_FLOW_NODES 的 step 編號。
  // 微影→蝕刻與 OCAP ch23 情境採同一口徑（4 小時）。
  const QTIME_MAP = {
    'step-02': { zh: '⏱️ Q-Time ≤ 4h: 進入微影 (防原生氧化層生長)', en: '⏱️ Q-Time ≤ 4h: Transfer to Litho (Native oxide control)' },
    'step-03': { zh: '⏱️ Q-Time ≤ 4h: 進入非等向蝕刻 (防光阻 T-Topping 酸氣中毒)', en: '⏱️ Q-Time ≤ 4h: Transfer to Etch (Resist T-topping prevention)' },
    'step-04': { zh: '⏱️ Q-Time ≤ 2h: 進入濕式清洗 (防含氯高分子殘留腐蝕)', en: '⏱️ Q-Time ≤ 2h: Transfer to Clean (Polymer residue corrosion prevention)' },
    'step-06': { zh: '⏱️ Q-Time ≤ 4h: 進入薄膜沉積 (防界面金屬有機污染)', en: '⏱️ Q-Time ≤ 4h: Transfer to Deposition (Airborne amine prevention)' },
    'step-09': { zh: '⏱️ Q-Time ≤ 6h: 進入化學機械研磨 (防止電鍍銅晶粒非均勻自退火)', en: '⏱️ Q-Time ≤ 6h: Transfer to CMP (Copper grain self-annealing limit)' }
  };
  // 模擬與 Q-Time 狀態放在模組層級：renderAtlasModal 會因開啟或切換語言重跑，
  // 若宣告在函式內，每次重跑都會產生新變數，舊的計時器便無法清除。
  let ohtSimTimer = null;
  let ohtSimCurrentStep = 1;
  let showQTimeOverlay = false;

  function stopOhtSim() {
    if (ohtSimTimer) clearInterval(ohtSimTimer);
    ohtSimTimer = null;
    const t = I18N[currentLang] || I18N.zh;
    document.getElementById('startOhtSimBtn')?.classList.remove('is-active');
    const label = document.getElementById('ohtSimBtnText');
    if (label) label.textContent = t.oht_sim_btn;
    const badge = document.getElementById('ohtTelemetryBadge');
    if (badge) {
      badge.className = 'atlas-telemetry-badge';
      badge.textContent = t.amhs_standby;
    }
    const msg = document.getElementById('ohtTelemetryMsg');
    if (msg) msg.textContent = t.amhs_ready;
  }

  function closeAtlasModal() {
    if (atlasModalEl) atlasModalEl.classList.remove('is-open');
    stopOhtSim();
  }

  function renderAtlasModal() {
    // 重繪前先停止既有模擬；若原本在執行（例如切換語言），重繪完成後以新語言接續
    const resumeOhtSim = ohtSimTimer !== null;
    stopOhtSim();

    if (!atlasGridEl) return;
    const isEn = currentLang === 'en';
    const t = I18N[currentLang] || I18N.zh;
    const waferSvgEl = document.getElementById('atlasWaferSvg');
    const badgeEl = document.getElementById('atlasStreamStepBadge');
    const titleEl = document.getElementById('atlasStreamTitleText');

    if (titleEl) {
      titleEl.textContent = t.atlas_stream_title;
    }
    if (badgeEl) {
      badgeEl.textContent = isEn
        ? 'Hover or focus cards to preview cross-section evolution'
        : '滑鼠懸停卡片即時預覽剖面演變';
    }

    function renderAtlasWaferCrossSection(stepNum = 1) {
      if (!waferSvgEl) return;
      const progress = Math.max(1, Math.min(12, stepNum));

      let layersHtml = `
        <defs>
          <linearGradient id="atlasSiGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#475569"/>
            <stop offset="100%" stop-color="#1e293b"/>
          </linearGradient>
          <linearGradient id="atlasOxideGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#0284c7" stop-opacity="0.85"/>
            <stop offset="50%" stop-color="#38bdf8" stop-opacity="0.95"/>
            <stop offset="100%" stop-color="#0284c7" stop-opacity="0.85"/>
          </linearGradient>
          <linearGradient id="atlasPrGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#fbbf24"/>
            <stop offset="100%" stop-color="#d97706"/>
          </linearGradient>
          <linearGradient id="atlasDopantGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#34d399" stop-opacity="0.9"/>
            <stop offset="100%" stop-color="#059669" stop-opacity="0.35"/>
          </linearGradient>
          <linearGradient id="atlasCuGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#fcd34d"/>
            <stop offset="50%" stop-color="#f59e0b"/>
            <stop offset="100%" stop-color="#b45309"/>
          </linearGradient>
          <radialGradient id="atlasBumpGrad" cx="35%" cy="35%" r="65%">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="55%" stop-color="#cbd5e1"/>
            <stop offset="100%" stop-color="#64748b"/>
          </radialGradient>
          <filter id="atlasGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2" result="blur"/>
            <feMerge>
              <feMergeNode in="blur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
      `;

      // Step 1: 單晶矽基底與晶格紋理
      layersHtml += `
        <rect x="60" y="70" width="880" height="38" rx="4" fill="url(#atlasSiGrad)" stroke="#475569" stroke-width="1.5"/>
        <line x1="80" y1="90" x2="920" y2="90" stroke="#334155" stroke-width="0.75" stroke-dasharray="6 6" opacity="0.5"/>
        <text x="500" y="101" text-anchor="middle" fill="#cbd5e1" font-size="10.5" font-weight="600" font-family="sans-serif">${isEn ? 'Single-Crystal Si Substrate (300mm <100>)' : '單晶矽基板（Si）'}</text>
      `;

      if (progress >= 2) {
        // Step 2: 熱氧化層 (SiO2)
        layersHtml += `<rect x="60" y="62" width="880" height="8" rx="1" fill="url(#atlasOxideGrad)"/>`;
      }
      if (progress >= 3) {
        // Step 3: 微影光阻層與曝光開窗
        layersHtml += `
          <rect x="60" y="46" width="380" height="16" rx="2" fill="url(#atlasPrGrad)" opacity="0.9"/>
          <rect x="560" y="46" width="380" height="16" rx="2" fill="url(#atlasPrGrad)" opacity="0.9"/>
        `;
        if (progress < 9) {
          layersHtml += `<text x="500" y="57" text-anchor="middle" fill="#0284c7" font-size="10" font-weight="700">${isEn ? 'Litho Opening (CD)' : '微影光阻開窗'}</text>`;
        }
        if (progress === 3) {
          layersHtml += `
            <rect x="442" y="4" width="116" height="58" fill="#38bdf8" opacity="0.14"/>
            <line x1="465" y1="4" x2="465" y2="62" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="4 3" class="anim-beam"/>
            <line x1="500" y1="4" x2="500" y2="62" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="4 3" class="anim-beam"/>
            <line x1="535" y1="4" x2="535" y2="62" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="4 3" class="anim-beam"/>
          `;
        }
      }
      if (progress >= 4) {
        // Step 4: 非等向性蝕刻深槽
        layersHtml += `<rect x="440" y="62" width="120" height="24" rx="1" fill="#ffffff" stroke="#38bdf8" stroke-width="1.2" stroke-dasharray="3 2"/>`;
        if (progress === 4) {
          layersHtml += `
            <line x1="475" y1="12" x2="475" y2="84" stroke="#a855f7" stroke-width="1.8" stroke-dasharray="3 4" class="anim-ion"/>
            <line x1="525" y1="12" x2="525" y2="84" stroke="#a855f7" stroke-width="1.8" stroke-dasharray="3 4" class="anim-ion"/>
          `;
        }
      }
      if (progress >= 5) {
        // Step 5: 離子摻雜區 (Source / Drain)
        layersHtml += `
          <rect x="355" y="70" width="80" height="16" rx="3" fill="url(#atlasDopantGrad)" stroke="#10b981" stroke-width="0.8"/>
          <rect x="565" y="70" width="80" height="16" rx="3" fill="url(#atlasDopantGrad)" stroke="#10b981" stroke-width="0.8"/>
          <text x="395" y="81" text-anchor="middle" fill="#ecfdf5" font-size="8.5" font-weight="700">S (N+)</text>
          <text x="605" y="81" text-anchor="middle" fill="#ecfdf5" font-size="8.5" font-weight="700">D (N+)</text>
        `;
        if (progress === 5) {
          layersHtml += `
            <line x1="395" y1="8" x2="395" y2="70" stroke="#10b981" stroke-width="1.5" stroke-dasharray="3 3" class="anim-ion"/>
            <line x1="605" y1="8" x2="605" y2="70" stroke="#10b981" stroke-width="1.5" stroke-dasharray="3 3" class="anim-ion"/>
          `;
        }
      }
      if (progress >= 6) {
        // Step 6: ALD 高介電常數層與金屬閘極 (HKMG)
        layersHtml += `
          <rect x="442" y="68" width="116" height="18" rx="1.5" fill="url(#atlasCuGrad)" stroke="#fde68a" stroke-width="1"/>
          <text x="500" y="80" text-anchor="middle" fill="#090e17" font-size="8.5" font-weight="800">HKMG</text>
        `;
      }
      if (progress >= 7) {
        // Step 7: CMP 化學機械平坦化全局基準面
        layersHtml += `<line x1="60" y1="46" x2="940" y2="46" stroke="#10b981" stroke-width="2.2" filter="url(#atlasGlow)"/>`;
        if (progress === 7) {
          layersHtml += `<rect x="320" y="36" width="360" height="8" rx="4" fill="#10b981" opacity="0.45" class="anim-wave"/>`;
        }
      }
      if (progress >= 8) {
        // Step 8: 濕式清洗與表面超純水兆聲波淨化 (RCA Clean & Contamination Control)
        layersHtml += `<line x1="60" y1="44" x2="940" y2="44" stroke="#38bdf8" stroke-width="1.2" stroke-dasharray="8 4" opacity="0.8"/>`;
        if (progress === 8) {
          layersHtml += `
            <path d="M 180,32 Q 340,24 500,32 T 820,32" fill="none" stroke="#38bdf8" stroke-width="2" stroke-dasharray="6 4" class="anim-data-flow"/>
            <circle cx="310" cy="26" r="3" fill="#38bdf8" class="anim-pulse"/>
            <circle cx="690" cy="26" r="3" fill="#38bdf8" class="anim-pulse"/>
          `;
        }
      }
      if (progress >= 9) {
        // Step 9: 多層銅金屬化雙鑲嵌導線 (M1, Via) 與電流路徑
        layersHtml += `
          <rect x="200" y="22" width="60" height="24" rx="2" fill="url(#atlasCuGrad)" stroke="#fde68a" stroke-width="0.8"/>
          <rect x="470" y="22" width="60" height="24" rx="2" fill="url(#atlasCuGrad)" stroke="#fde68a" stroke-width="0.8"/>
          <rect x="740" y="22" width="60" height="24" rx="2" fill="url(#atlasCuGrad)" stroke="#fde68a" stroke-width="0.8"/>
          <rect x="495" y="46" width="10" height="22" fill="url(#atlasCuGrad)"/>
          <text x="510" y="59" text-anchor="start" fill="#fcd34d" font-size="9" font-weight="700">Via</text>
          <line x1="230" y1="34" x2="770" y2="34" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="6 4" class="anim-data-flow" opacity="0.75"/>
        `;
      }
      if (progress >= 10) {
        // Step 10: 先進製程整合 (FinFET / GAA 奈米片堆疊通道)
        layersHtml += `
          <line x1="448" y1="71" x2="478" y2="71" stroke="#38bdf8" stroke-width="2"/>
          <line x1="522" y1="71" x2="552" y2="71" stroke="#38bdf8" stroke-width="2"/>
          <line x1="448" y1="83" x2="478" y2="83" stroke="#38bdf8" stroke-width="2"/>
          <line x1="522" y1="83" x2="552" y2="83" stroke="#38bdf8" stroke-width="2"/>
        `;
      }
      if (progress >= 11) {
        // Step 11: 量測檢測與良率控制 (CD-SEM / AOI 掃描光錐)
        layersHtml += `
          <polygon points="500,2 482,22 518,22" fill="#38bdf8" opacity="0.22"/>
          <line x1="500" y1="0" x2="500" y2="22" stroke="#38bdf8" stroke-width="2.2" stroke-dasharray="3 2" class="anim-beam"/>
        `;
      }
      if (progress >= 12) {
        // Step 12: 晶圓針測 CP 探針、切割道與先進封裝微凸塊 (CoWoS/SoIC)
        layersHtml += `
          <path d="M 218,4 L 230,22 L 236,4" fill="none" stroke="#10b981" stroke-width="1.8"/>
          <path d="M 488,4 L 500,22 L 506,4" fill="none" stroke="#10b981" stroke-width="1.8"/>
          <line x1="330" y1="8" x2="330" y2="108" stroke="#ef4444" stroke-width="1.8" stroke-dasharray="4 2" class="anim-beam"/>
          <line x1="670" y1="8" x2="670" y2="108" stroke="#ef4444" stroke-width="1.8" stroke-dasharray="4 2" class="anim-beam"/>
          <circle cx="230" cy="14" r="8" fill="url(#atlasBumpGrad)" stroke="#38bdf8" stroke-width="1.8" filter="url(#atlasGlow)"/>
          <circle cx="500" cy="14" r="8" fill="url(#atlasBumpGrad)" stroke="#38bdf8" stroke-width="1.8" filter="url(#atlasGlow)"/>
          <circle cx="770" cy="14" r="8" fill="url(#atlasBumpGrad)" stroke="#38bdf8" stroke-width="1.8" filter="url(#atlasGlow)"/>
          <line x1="230" y1="14" x2="770" y2="14" stroke="#38bdf8" stroke-width="2" stroke-dasharray="5 3" class="anim-data-flow"/>
        `;
      }

      waferSvgEl.innerHTML = layersHtml;
    }

    renderAtlasWaferCrossSection(1);

    const ATLAS_BADGE_ZH = {
      SUBSTRATE: '基板材料',
      FEOL: '前段製程',
      CORE: '核心微影',
      PLANAR: '平坦化',
      CLEAN: '清洗控制',
      BEOL: '後段導線',
      INTEGRATION: '製程整合',
      QUALITY: '良率品管',
      'ADV-PKG': '先進封裝'
    };

    let html = '';
    FAB_FLOW_NODES.forEach(node => {
      const name = isEn ? (node.nameEn || node.nameZh) : node.nameZh;
      const chTitle = isEn ? (node.chapterTitleEn || node.chapterTitleZh || node.chapterTitle) : (node.chapterTitleZh || node.chapterTitle);
      const summary = isEn ? (node.summaryEn || node.summaryZh || node.summary) : (node.summaryZh || node.summary);
      const keyTool = isEn ? (node.keyToolEn || node.keyToolZh || node.keyTool) : (node.keyToolZh || node.keyTool);
      const govLaw = isEn ? (node.governingLawEn || node.governingLawZh || '') : (node.governingLawZh || '');
      const ocapSig = isEn ? (node.ocapSignatureEn || node.ocapSignatureZh || '') : (node.ocapSignatureZh || '');
      const badgeLabel = isEn ? node.badge : (ATLAS_BADGE_ZH[node.badge] || node.badge);
      const stepLabel = isEn ? `STEP ${node.num}` : `第 ${node.num} 站`;
      const activeClass = parseInt(node.num, 10) === 1 ? ' is-active-step' : '';
      const qtime = QTIME_MAP[`step-${node.num}`];

      html += `
        <button type="button" class="atlas-card${activeClass}" data-jump-ch="${node.chapterId}" data-step-num="${node.num}">
          <div>
            <div class="atlas-card-head">
              <span class="atlas-step-num">${stepLabel}</span>
              <span class="track-badge">${escapeHtml(badgeLabel)}</span>
            </div>
            <h3 class="atlas-card-title">${escapeHtml(name)}</h3>
            <p class="atlas-card-desc">${escapeHtml(summary)}</p>
          </div>
          <div>
            <div class="atlas-card-meta">
              <div><strong>${t.tool_label}</strong>${escapeHtml(keyTool)}</div>
              <div><strong>${t.module_label}</strong>${escapeHtml(chTitle)}</div>
              ${govLaw ? `<div class="atlas-meta-law"><strong>${t.law_label}</strong>${escapeHtml(govLaw)}</div>` : ''}
              ${ocapSig ? `<div class="atlas-meta-ocap"><strong>${t.ocap_label}</strong>${escapeHtml(ocapSig)}</div>` : ''}
            </div>
            ${qtime ? `<div class="atlas-card-qtime-badge">${escapeHtml(isEn ? qtime.en : qtime.zh)}</div>` : ''}
            <div class="atlas-jump-badge">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
              <span>${isEn ? 'Explore Microscopic Model →' : '探索微觀工程模型 →'}</span>
            </div>
          </div>
        </button>
      `;
    });
    atlasGridEl.innerHTML = html;

    // 綁定天車自動調度模擬 (AMHS Simulation) 與 Q-Time 矩陣
    const startOhtSimBtn = document.getElementById('startOhtSimBtn');
    const toggleQtimeBtn = document.getElementById('toggleQtimeBtn');
    const ohtTelemetryBadge = document.getElementById('ohtTelemetryBadge');
    const ohtTelemetryMsg = document.getElementById('ohtTelemetryMsg');
    const ohtSimBtnText = document.getElementById('ohtSimBtnText');
    const qtimeBtnText = document.getElementById('qtimeBtnText');

    if (toggleQtimeBtn) {
      atlasGridEl.classList.toggle('show-qtime', showQTimeOverlay);
      toggleQtimeBtn.classList.toggle('is-active', showQTimeOverlay);
      toggleQtimeBtn.setAttribute('aria-pressed', showQTimeOverlay ? 'true' : 'false');
      toggleQtimeBtn.onclick = (e) => {
        e.stopPropagation();
        showQTimeOverlay = !showQTimeOverlay;
        atlasGridEl.classList.toggle('show-qtime', showQTimeOverlay);
        toggleQtimeBtn.classList.toggle('is-active', showQTimeOverlay);
        toggleQtimeBtn.setAttribute('aria-pressed', showQTimeOverlay ? 'true' : 'false');
      };
    }

    function stepOhtSim() {
      ohtSimCurrentStep = (ohtSimCurrentStep % 12) + 1;
      const targetNode = FAB_FLOW_NODES.find(n => parseInt(n.num, 10) === ohtSimCurrentStep);
      renderAtlasWaferCrossSection(ohtSimCurrentStep);
      const cards = atlasGridEl.querySelectorAll('.atlas-card');
      cards.forEach(c => {
        const s = parseInt(c.getAttribute('data-step-num'), 10);
        c.classList.toggle('is-oht-focus', s === ohtSimCurrentStep);
        c.classList.toggle('is-active-step', s === ohtSimCurrentStep);
      });
      if (ohtTelemetryBadge && ohtTelemetryMsg && targetNode) {
        ohtTelemetryBadge.className = 'atlas-telemetry-badge is-transit';
        ohtTelemetryBadge.textContent = isEn ? `AMHS Transit -> STEP ${targetNode.num}` : `天車調度中 → 第 ${targetNode.num} 站`;
        ohtTelemetryMsg.textContent = isEn
          ? `FOUP #402 [Priority: Hot Lot] delivered to ${targetNode.keyToolEn || targetNode.keyTool}`
          : `FOUP #402 [急件] 正在搬送至機台：${targetNode.keyToolZh || targetNode.keyTool}`;
      }
    }

    function startOhtSim() {
      stepOhtSim();
      ohtSimTimer = setInterval(stepOhtSim, 1800);
      startOhtSimBtn.classList.add('is-active');
      if (ohtSimBtnText) ohtSimBtnText.textContent = t.oht_sim_pause;
    }

    if (startOhtSimBtn) {
      startOhtSimBtn.onclick = (e) => {
        e.stopPropagation();
        if (ohtSimTimer) {
          stopOhtSim();
        } else {
          startOhtSim();
          playSound('launch');
        }
      };
      if (resumeOhtSim) startOhtSim();
    }


    // 綁定 Hover / Focus 晶圓剖面演變與點擊直達
    const allCards = atlasGridEl.querySelectorAll('.atlas-card');
    allCards.forEach(card => {
      const stepNum = parseInt(card.getAttribute('data-step-num'), 10);
      const chId = card.getAttribute('data-jump-ch');
      const node = FAB_FLOW_NODES.find(n => parseInt(n.num, 10) === stepNum);

      const activateStepPreview = () => {
        allCards.forEach(c => c.classList.remove('is-active-step'));
        card.classList.add('is-active-step');
        renderAtlasWaferCrossSection(stepNum);
        if (badgeEl && node) {
          badgeEl.textContent = `${isEn ? `STEP ${node.num}` : `第 ${node.num} 站`} · ${isEn ? (node.nameEn || node.nameZh) : node.nameZh}`;
        }
      };

      card.addEventListener('mouseenter', activateStepPreview);
      card.addEventListener('focus', activateStepPreview);

      card.addEventListener('click', () => {
        closeAtlasModal();
        window.location.hash = chId;
        setTimeout(() => {
          const mountEl = mainCanvasEl.querySelector('.engineering-object-mount');
          if (mountEl) {
            mountEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
            mountEl.classList.add('flash-highlight');
            setTimeout(() => mountEl.classList.remove('flash-highlight'), 2000);
          }
        }, 150);
      });
    });
  }

  /**
   * 6. 渲染現場行話與術語字典 (Jargon Modal)
   */
  
  // Web Speech API 術語與行話語音朗讀
  function speakTerm(text, lang = 'en-US', btn = null) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      utterance.rate = 0.95;
      if (btn) {
        btn.classList.add('is-speaking');
        utterance.onend = () => btn.classList.remove('is-speaking');
        utterance.onerror = () => btn.classList.remove('is-speaking');
      }
      window.speechSynthesis.speak(utterance);
    } catch (_) {}
  }

  let glossaryBundlePromise = null;
  function loadGlossaryBundle() {
    if (!glossaryBundlePromise) glossaryBundlePromise = import('./data/glossary-data.js');
    return glossaryBundlePromise;
  }

  async function renderJargonModal(query = '', tab = 'all') {
    if (!jargonListEl) return;
    const { GLOSSARY_DATA, JARGON_DATA } = await loadGlossaryBundle();
    if (!jargonModalEl || !jargonModalEl.classList.contains('is-open')) return;
    const isEn = currentLang === 'en';
    const t = I18N[currentLang] || I18N.zh;
    let items = [];
    const q = (query || '').trim().toLowerCase();

    // 附錄 A 術語
    if (tab === 'all' || tab === 'glossary') {
      GLOSSARY_DATA.forEach(g => {
        const match = !q || 
          g.en.toLowerCase().includes(q) || 
          g.zh.includes(q) || 
          (g.abbr && g.abbr.toLowerCase().includes(q)) || 
          (g.descZh && g.descZh.toLowerCase().includes(q)) ||
          (g.descEn && g.descEn.toLowerCase().includes(q));

        if (match) {
          const mainTitle = isEn ? `${g.en}${g.abbr ? ' (' + g.abbr + ')' : ''}` : `${g.zh} (${g.en}${g.abbr ? ' / ' + g.abbr : ''})`;
          const subTitle = '';
          const desc = isEn ? (g.descEn || g.descZh) : (g.descZh || g.desc);
          const chapterText = g.chapter ? (isEn ? String(g.chapter).replace(/、/g, ', ') : g.chapter) : '';
          const chInfo = chapterText ? (isEn ? `Related: Chapter ${chapterText}` : `主要出現章節：第 ${chapterText} 章`) : '';

          items.push({
            type: 'glossary',
            term: mainTitle,
            sub: subTitle,
            meaning: desc,
            example: chInfo
          });
        }
      });
    }

    // 附錄 B 行話
    if (tab === 'all' || tab === 'jargon' || tab === 'wafer' || tab === 'tool' || tab === 'system' || tab === 'quality') {
      JARGON_DATA.forEach(j => {
        const catZh = j.categoryZh || j.category || '';
        const catEn = j.categoryEn || '';
        const catMatch = 
          tab === 'all' || 
          tab === 'jargon' || 
          (tab === 'wafer' && (catZh.includes('晶圓') || catEn.toLowerCase().includes('wafer'))) ||
          (tab === 'tool' && (catZh.includes('機台') || catEn.toLowerCase().includes('tool'))) ||
          (tab === 'system' && (catZh.includes('系統') || catEn.toLowerCase().includes('system'))) ||
          (tab === 'quality' && (catZh.includes('品質') || catEn.toLowerCase().includes('quality')));

        if (catMatch) {
          const match = !q ||
            (j.termZh && j.termZh.toLowerCase().includes(q)) ||
            (j.termEn && j.termEn.toLowerCase().includes(q)) ||
            (j.meaningZh && j.meaningZh.toLowerCase().includes(q)) ||
            (j.meaningEn && j.meaningEn.toLowerCase().includes(q)) ||
            (j.exampleZh && j.exampleZh.toLowerCase().includes(q)) ||
            (j.exampleEn && j.exampleEn.toLowerCase().includes(q));

          if (match) {
            const catDisplay = isEn ? (j.categoryEn || j.categoryZh) : (j.categoryZh || j.category);
            const mainTerm = isEn ? (j.termEn || j.termZh) : (j.termZh || j.term);
            const twFab = isEn && j.taiwanese && !/\p{Script=Han}/u.test(j.taiwanese) ? ` · In Taiwan Fabs: "${j.taiwanese}"` : '';
            const meaning = isEn ? (j.meaningEn || j.meaningZh) : (j.meaningZh || j.meaning);
            const example = isEn ? (j.exampleEn || j.exampleZh) : (j.exampleZh || j.example);

            items.push({
              type: 'jargon',
              term: isEn ? `[${catDisplay}] ${mainTerm}${twFab}` : `【${catDisplay}】${mainTerm}${twFab}`,
              meaning: meaning,
              example: example ? (isEn ? `💡 Example: ${example}` : `💬 例句：${example}`) : ''
            });
          }
        }
      });
    }

    if (items.length === 0) {
      jargonListEl.innerHTML = `<div style="padding: 24px; text-align: center; color: var(--text-muted);">${t.search_not_found(query)}</div>`;
      return;
    }

    let html = '';
    items.forEach(it => {
      html += `
        <div class="jargon-item-card">
          <div class="jargon-term">
            ${escapeHtml(it.term)}
            ${it.sub ? `<span style="font-size: 12px; font-weight: 500; color: var(--text-muted); margin-left: 6px;">${escapeHtml(it.sub)}</span>` : ''}
          </div>
          <div class="jargon-meaning">${renderInlineMath(escapeHtml(it.meaning))}</div>
          ${it.example ? `<div class="jargon-example">${renderInlineMath(escapeHtml(it.example))}</div>` : ''}
        </div>
      `;
    });
    jargonListEl.innerHTML = html;

    jargonListEl.querySelectorAll('.btn-jargon-speech').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const text = btn.getAttribute('data-speak-text');
        const lang = btn.getAttribute('data-speak-lang') || 'en-US';
        speakTerm(text, lang, btn);
      });
    });

  }

  /**
   * 7. 全文檢索功能
   */
  let searchToken = 0;
  async function runSearch(keyword) {
    if (!searchResultsEl) return;
    const token = ++searchToken;
    const isEn = currentLang === 'en';
    const t = I18N[currentLang] || I18N.zh;
    const announce = message => { if (searchStatusEl) searchStatusEl.textContent = message; };

    if (!keyword || keyword.trim() === '') {
      searchResultsEl.innerHTML = `<div style="padding: 16px; font-size: 13px; color: var(--text-muted); text-align: center;">${t.search_empty_hint}</div>`;
      announce(t.search_empty_hint);
      return;
    }
    const SEARCH_INDEX = await loadSearchIndex();
    if (token !== searchToken) return;
    const hits = searchEntries(SEARCH_INDEX, keyword, isEn);

    if (hits.length === 0) {
      searchResultsEl.innerHTML = `<div style="padding: 24px; text-align: center; color: var(--text-muted);">${t.search_not_found(keyword)}</div>`;
      announce(t.search_not_found(keyword));
      return;
    }
    announce(t.search_result_count(hits.length));

    let html = '';
    hits.forEach(hit => {
      const part = isEn ? (hit.partEn || '') : hit.part;
      const title = isEn ? (hit.titleEn || '') : hit.title;
      let snippet = inlineMathToText(isEn ? (hit.snippetEn || '') : hit.snippet);
      if (isEn && (hit.chId === 'app-glossary' || hit.chId === 'app-jargon')) {
        snippet = snippet
          .replace(/[（(][^()（）]*\p{Script=Han}[^()（）]*[）)]/gu, '')
          .replace(/[\p{Script=Han}、（）]+/gu, '')
          .replace(/\s{2,}/g, ' ')
          .trim();
      }

      html += `
        <div class="jargon-item-card search-result-item" style="margin-bottom: 10px; padding: 12px 14px; text-align: left;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; flex-wrap: wrap; gap: 6px;">
            <span style="font-size: 11px; font-weight: 700; color: var(--semi-blue);">${escapeHtml(part)}</span>
            <div style="display: flex; align-items: center; gap: 6px;">
              <button type="button" class="search-direct-model-btn" data-search-target="${hit.chId}" data-jump-model="true" style="display: inline-flex; align-items: center; gap: 4px; font-size: 11px; padding: 3px 8px; background: rgba(56, 189, 248, 0.12); color: #0284c7; border: 1px solid rgba(56, 189, 248, 0.35); border-radius: 4px; font-weight: 600; cursor: pointer;">
                ⚡ ${isEn ? 'Direct to Model' : '直達微觀模型'}
              </button>
              <button type="button" class="search-read-chapter-btn" data-search-target="${hit.chId}" data-jump-model="false" style="display: inline-flex; align-items: center; gap: 4px; font-size: 11px; padding: 3px 8px; background: var(--bg-hover); color: var(--text-secondary); border: 1px solid var(--border-color); border-radius: 4px; font-weight: 600; cursor: pointer;">
                📖 ${isEn ? 'Read Chapter' : '閱讀本章'}
              </button>
            </div>
          </div>
          <button type="button" class="search-result-jump" data-search-target="${hit.chId}" data-jump-model="false">
            <span class="jargon-term">${escapeHtml(title)}</span>
            <span class="jargon-meaning" style="font-size: 13px;">${escapeHtml(snippet)}</span>
          </button>
        </div>
      `;
    });
    searchResultsEl.innerHTML = html;
  }

  /**
   * 8. Mermaid 流程圖動態向量渲染
   */
  async function renderMermaidDiagrams() {
    const diagrams = mainCanvasEl.querySelectorAll('.mermaid-diagram');
    if (diagrams.length === 0) return;

    try {
      if (!window.mermaid) {
        const { default: mermaid } = await import('https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs');
        window.mermaid = mermaid;
        window.mermaid.initialize({
          startOnLoad: false,
          theme: 'neutral',
          themeVariables: {
            primaryColor: '#e0f2fe',
            primaryBorderColor: '#0284c7',
            primaryTextColor: '#0f172a',
            lineColor: '#0284c7',
            secondaryColor: '#f1f5f9',
            tertiaryColor: '#ffffff'
          }
        });
      }

      for (let i = 0; i < diagrams.length; i++) {
        const d = diagrams[i];
        const rawCode = d.getAttribute('data-mermaid');
        if (rawCode) {
          const id = `mermaid-svg-${Date.now()}-${i}`;
          const { svg } = await window.mermaid.render(id, rawCode);
          d.innerHTML = `<div class="mermaid-rendered">${svg}</div>`;
        }
      }
    } catch (err) {
      console.warn('Mermaid 渲染受阻，保留原始代碼區塊:', err);
    }
  }

  function whenNearViewport(el, marginPx) {
    if (!('IntersectionObserver' in window)) return Promise.resolve();
    return new Promise(resolve => {
      const io = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) { io.disconnect(); resolve(); }
      }, { rootMargin: `${marginPx}px 0px` });
      io.observe(el);
    });
  }

  /**
   * 8.5 掛載重點製程章節之互動工程物件模型
   */
  async function attachEngineeringObjectModel(chId, lang, token) {
    const articleBody = mainCanvasEl.querySelector('.article-body');
    if (!articleBody) return;

    let targetEl = null;
    if (chId === 'ch00') {
      targetEl = articleBody.querySelector('h2[id*="一片晶圓的旅程"], h2[id*="the-journey-of-one-wafer"], h2[id*="旅程地圖"], h2[id*="map-of-the-journey"]');
    } else if (chId === 'ch01') {
      targetEl = articleBody.querySelector('h2[id*="無塵室比手術室還乾淨"], h2[id*="the-cleanroom-cleaner-than-an-operating-room"], h2[id*="晶圓怎麼移動foup-與自動搬運"], h2[id*="how-wafers-move-foups-and-automation"]');
    } else if (chId === 'ch02') {
      targetEl = articleBody.querySelector('h2[id*="半導體可以控制的導體"], h2[id*="semiconductors-conductors-you-can-control"], h2[id*="mosfet晶片裡的開關"], h2[id*="the-mosfet-the-switch-inside-a-chip"]');
    } else if (chId === 'ch03') {
      targetEl = articleBody.querySelector('h2[id*="長晶拉出一根完美的單晶"], h2[id*="crystal-growth-pulling-a-perfect-single-crystal"], h2[id*="從晶棒到晶圓"], h2[id*="from-ingot-to-wafer"]');
    } else if (chId === 'ch04') {
      targetEl = articleBody.querySelector('h2[id*="微影的三個主角"], h2[id*="the-three-key-players"], h2[id*="微影的流程"], h2[id*="the-lithography-flow"]');
    } else if (chId === 'ch05') {
      targetEl = articleBody.querySelector('h2[id*="cvd用氣體長出薄膜"], h2[id*="cvd-growing-films-from-gases"], h2[id*="pvd把原子撞下來"], h2[id*="pvd-knocking-atoms-loose"]');
    } else if (chId === 'ch06') {
      targetEl = articleBody.querySelector('h2[id*="電漿蝕刻的工具"], h2[id*="plasma-the-etching-tool"], h2[id*="濕蝕刻與乾蝕刻"], h2[id*="wet-etching-and-dry-etching"]');
    } else if (chId === 'ch07') {
      targetEl = articleBody.querySelector('h2[id*="佈植機怎麼運作"], h2[id*="how-an-implanter-works"], h2[id*="為什麼要佈植"], h2[id*="why-implant"]');
    } else if (chId === 'ch08') {
      targetEl = articleBody.querySelector('h2[id*="cmp-怎麼運作"], h2[id*="how-cmp-works"], h2[id*="為什麼要磨平"], h2[id*="why-the-wafer-must-be-flat"]');
    } else if (chId === 'ch09') {
      targetEl = articleBody.querySelector('h2[id*="怎麼洗"], h2[id*="how-wafers-are-cleaned"], h2[id*="污染有哪幾種"], h2[id*="kinds-of-contamination"]');
    } else if (chId === 'ch10') {
      targetEl = articleBody.querySelector('h2[id*="大馬士革製程"], h2[id*="the-damascene-process"], h2[id*="從鋁到銅"], h2[id*="from-aluminum-to-copper"]');
    } else if (chId === 'ch11') {
      targetEl = articleBody.querySelector('h2[id*="一個反覆出現的循環"], h2[id*="a-loop-that-keeps-repeating"], h2[id*="第一段feol做出電晶體"], h2[id*="stage-1-feol"]');
    } else if (chId === 'ch12') {
      targetEl = articleBody.querySelector('h2[id*="finfet讓通道站起來"], h2[id*="finfet-making-the-channel-stand-up"], h2[id*="結構演進一覽"], h2[id*="the-evolution-at-a-glance"]');
    } else if (chId === 'ch13') {
      targetEl = articleBody.querySelector('h2[id*="dram一個電晶體加一個電容"], h2[id*="dram-one-transistor-and-one-capacitor"], h2[id*="3d-nand往上蓋大樓"], h2[id*="3d-nand-building-upward"]');
    } else if (chId === 'ch14') {
      targetEl = articleBody.querySelector('h2[id*="真正該看的尺寸"], h2[id*="the-dimensions-that-actually-matter"], h2[id*="3-奈米裡沒有-3-奈米"], h2[id*="there-is-nothing-3-nm-in-3-nm"]');
    } else if (chId === 'ch15') {
      targetEl = articleBody.querySelector('h2[id*="量測與檢測不一樣"], h2[id*="metrology-and-inspection-are-not-the-same"], h2[id*="常見的量測"], h2[id*="common-measurements"]');
    } else if (chId === 'ch16') {
      targetEl = articleBody.querySelector('h2[id*="從晶圓圖看出線索"], h2[id*="clues-from-the-wafer-map"], h2[id*="故障分析找到兇手"], h2[id*="failure-analysis-finding-the-culprit"]');
    } else if (chId === 'ch17') {
      targetEl = articleBody.querySelector('h2[id*="spc把數據畫成管制圖"], h2[id*="spc-drawing-the-data-as-control-charts"], h2[id*="製程能力cpk"], h2[id*="process-capability-cpk"]');
    } else if (chId === 'ch18') {
      targetEl = articleBody.querySelector('h2[id*="ocap事先寫好的應變步驟"], h2[id*="ocap-response-steps-written-in-advance"], h2[id*="hold先擋下來"], h2[id*="hold-stop-it-first"]');
    } else if (chId === 'ch19') {
      targetEl = articleBody.querySelector('h2[id*="wat製程的成績單"], h2[id*="wat-the-report-card-of-the-process"], h2[id*="cp一顆一顆測"], h2[id*="cp-testing-die-by-die"]');
    } else if (chId === 'ch20') {
      targetEl = articleBody.querySelector('h2[id*="傳統封裝的流程"], h2[id*="the-traditional-packaging-flow"], h2[id*="覆晶把晶片翻過來"], h2[id*="flip-chip-turning-the-die-over"]');
    } else if (chId === 'ch21') {
      targetEl = articleBody.querySelector('h2[id*="25d並排放在中介層上"], h2[id*="25d-side-by-side-on-an-interposer"], h2[id*="為什麼需要先進封裝"], h2[id*="why-advanced-packaging-is-needed"]');
    } else if (chId === 'ch22') {
      targetEl = articleBody.querySelector('h2[id*="預燒提早篩掉體質不好的晶片"], h2[id*="burn-in-weeding-out-weak-chips-early"], h2[id*="可靠度能用多久"], h2[id*="reliability-how-long-it-lasts"]');
    } else if (chId === 'ch23') {
      targetEl = articleBody.querySelector('h2[id*="工廠裡的主要系統"], h2[id*="the-main-systems-in-a-fab"], h2[id*="防呆讓錯誤無法發生"], h2[id*="interlocks-making-mistakes-impossible"]');
    } else if (chId === 'ch24') {
      targetEl = articleBody.querySelector('h2[id*="軟體看不見的硬體真相"], h2[id*="hardware-truths-that-software-never-sees"], h2[id*="row-hammer記憶單元靠得太近"], h2[id*="row-hammer-memory-cells-packed-too-close"]');
    } else if (chId === 'app-glossary') {
      targetEl = articleBody.querySelector('h2[id*="名詞總表"], h2[id*="glossary"], h2[id*="常用縮寫"], h2[id*="common-acronyms"]');
    } else if (chId === 'app-jargon') {
      targetEl = articleBody.querySelector('h2[id*="台積與晶圓廠常見行話"], h2[id*="common-fab-jargon"], h2[id*="為什麼有這些行話"], h2[id*="why-this-jargon-exists"]');
    } else if (chId === 'app-reading') {
      targetEl = articleBody.querySelector('h2[id*="經典書籍推薦"], h2[id*="recommended-classic-books"], h2[id*="線上資源"], h2[id*="online-resources"]');
    }

    if (!targetEl) {
      targetEl = articleBody.querySelector('h2');
    }

    const container = document.createElement('div');
    container.className = 'engineering-object-mount';
    if (targetEl) {
      // 模型要用整個正文寬度：排在該節之前；目標在第一節時排在該節之後，本章重點與首段才會先出現
      const section = targetEl.closest('.chapter-section');
      if (section?.querySelector('.chapter-key-takeaways')) section.after(container);
      else (section || targetEl).before(container);
    } else {
      articleBody.prepend(container);
    }

    // 2.37.7：互動工程物件（含數十 KB 的資料模組）延到容器接近視窗才載入，首屏標題不必和它搶頻寬與主執行緒；
    // 容器離視窗 1500px 內就開始載入，一般捲動前已掛好。沒有 IntersectionObserver 時照舊立即載入。
    await whenNearViewport(container, 1500);
    if (token !== chapterLoadToken) return;
    const dispose = await mountEngineeringObject(chId, container, lang);
    if (token !== chapterLoadToken) {
      dispose?.();
      return;
    }
    disposeCurrentEngineeringObject = dispose;

    // 監聽使用者互動事件，即時標記為已探索
    const onInteract = () => {
      markModelExplored(chId);
    };
    container.addEventListener('pointerdown', onInteract, { passive: true });
    container.addEventListener('input', onInteract, { passive: true });
    container.addEventListener('change', onInteract, { passive: true });
  }

  /**
   * 9. 代碼區塊右上角一鍵複製
   */
  function attachCodeCopyButtons() {
    const t = I18N[currentLang] || I18N.zh;
    mainCanvasEl.querySelectorAll('pre.code-pre').forEach((pre) => {
      if (pre.querySelector('.copy-code-btn')) return;
      const copyBtn = document.createElement('button');
      copyBtn.className = 'copy-code-btn';
      copyBtn.type = 'button';
      copyBtn.textContent = t.btn_copy_code;
      copyBtn.title = t.btn_copy_code;
      copyBtn.setAttribute('aria-label', t.btn_copy_code);
      copyBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const code = pre.querySelector('code')?.innerText || pre.innerText;
        navigator.clipboard.writeText(code).then(() => {
          copyBtn.textContent = t.btn_copied_code;
          setTimeout(() => { copyBtn.textContent = t.btn_copy_code; }, 2000);
        });
      });
      pre.appendChild(copyBtn);
    });
  }

  // 章節圖號前綴（2.37.4 圖面設計系統）：第 n 章為「圖 n.」，附錄 A/B/C 為「圖 A.」；序號由 CSS counter 依圖出現順序遞增，
  // 不寫進 DOM 文字，正文數字與既有凍結雜湊不受影響
  function figurePrefix(id, isEn) {
    const app = { 'app-glossary': 'A', 'app-jargon': 'B', 'app-reading': 'C' }[id];
    const num = app || (/^ch\d\d$/.test(id) ? String(Number(id.slice(2))) : '');
    if (!num) return '';
    return `${isEn ? 'Figure' : '圖'} ${num}.`;
  }

  function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /**
   * 10. 全站語言切換核心
   */
  function applyLanguageUI() {
    const t = I18N[currentLang] || I18N.zh;

    // 更新文件標題與 HTML lang 屬性
    document.documentElement.lang = currentLang === 'en' ? 'en' : 'zh-Hant';
    document.title = currentLang === 'en'
      ? `${t.brand_title} · Introduction to Semiconductor Manufacturing`
      : `${t.brand_title} · 從沙子到晶片的 25 章工程知識庫`;

    // 更新靜態文字標籤
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (t[key]) {
        el.innerHTML = t[key];
      }
    });

    // 更新 Placeholder 標籤
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (t[key]) {
        el.setAttribute('placeholder', t[key]);
      }
    });

    // 更新 title 屬性
    document.querySelectorAll('[data-i18n-title]').forEach(el => {
      const key = el.getAttribute('data-i18n-title');
      if (t[key]) {
        el.setAttribute('title', t[key]);
      }
    });

    // 更新 aria-label 屬性
    document.querySelectorAll('[data-i18n-aria]').forEach(el => {
      const key = el.getAttribute('data-i18n-aria');
      if (t[key]) {
        el.setAttribute('aria-label', t[key]);
      }
    });

    // 更新 alt 屬性
    document.querySelectorAll('[data-i18n-alt]').forEach(el => {
      const key = el.getAttribute('data-i18n-alt');
      if (t[key]) {
        el.setAttribute('alt', t[key]);
      }
    });

    // 更新語言按鈕啟動狀態與 aria-pressed
    document.querySelectorAll('.lang-btn').forEach(btn => {
      const isActive = btn.getAttribute('data-lang') === currentLang;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });
    applySidebarChrome();
    applyTocChrome();
    syncSoundButton();
    syncHeaderOffset();

    // 更新進度條文字
    if (readingProgressBar && t.reading_progress_aria) {
      readingProgressBar.setAttribute('aria-label', t.reading_progress_aria);
    }
    updateStudyProgress();

    // 重新渲染側邊欄
    renderSidebar(chapterFilterEl ? chapterFilterEl.value : '');

    // 若全景圖開啟中，同步刷新全景圖
    if (atlasModalEl && atlasModalEl.classList.contains('is-open')) {
      renderAtlasModal();
    }

    // 若行話字典開啟中，同步刷新字典
    if (jargonModalEl && jargonModalEl.classList.contains('is-open')) {
      renderJargonModal(jargonSearchInput ? jargonSearchInput.value : '', activeJargonTab);
    }
    syncRouteMeta();
  }

  function setLanguage(lang) {
    currentLang = lang === 'en' ? 'en' : 'zh';
    localStorage.setItem(LANG_STORAGE_KEY, currentLang);
    applyLanguageUI();

    const hash = (window.location.hash || '#home').slice(1);
    if (hash === 'home' || hash.startsWith('explore') || hash.startsWith('part/') || hash === 'glossary' || hash.startsWith('glossary/')) {
      renderRoute();
    } else if (hash) {
      const [chapterId, query = ''] = hash.split('?');
      if (!CHAPTER_CATALOG.some(ch => ch.id === chapterId)) {
        renderRoute();
        return;
      }
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const scrollRatio = maxScroll > 0 ? window.scrollY / maxScroll : 0;
      loadChapter(chapterId || currentChapterId, new URLSearchParams(query).get('from'), new URLSearchParams(query).get('via'));
      requestAnimationFrame(() => {
        const newMaxScroll = document.documentElement.scrollHeight - window.innerHeight;
        if (newMaxScroll > 0) {
          window.scrollTo({ top: scrollRatio * newMaxScroll, behavior: 'instant' });
        }
      });
    }
  }

  // ══════════════════════════════════════════════════════════════════════════
  // 事件監聽與綁定
  // ══════════════════════════════════════════════════════════════════════════

  // 語言切換按鈕綁定
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetLang = btn.getAttribute('data-lang');
      if (targetLang && targetLang !== currentLang) {
        setLanguage(targetLang);
      }
    });
  });

  // 1. 側邊欄過濾輸入
  if (chapterFilterEl) {
    chapterFilterEl.addEventListener('input', (e) => {
      renderSidebar(e.target.value);
    });
  }

  // 2. 側邊欄切換 Tab (全部 / 已讀 / 收藏)
  document.querySelectorAll('.side-tab-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('.side-tab-pill').forEach(p => {
        p.classList.remove('is-active');
        p.setAttribute('aria-pressed', 'false');
      });
      pill.classList.add('is-active');
      pill.setAttribute('aria-pressed', 'true');
      activeSidebarFilterMode = pill.getAttribute('data-filter-mode');
      renderSidebar(chapterFilterEl ? chapterFilterEl.value : '');
    });
  });

  const SITE_ORIGIN = 'https://samhuang68.github.io/semiconductor-knowledge-hub/';
  const HERO_IMAGE = `${SITE_ORIGIN}assets/photos/og-amis-cleanroom-1200x630.jpg`;
  const PART_LEADS = {
    'part-0': ['開始讀製程之前，先看整趟旅程，以及晶圓廠怎麼運作。', 'Before the process modules, see the whole journey and how a fab runs.'],
    'part-1': ['把要做的元件，和做出空白晶圓的起點放在一起。', 'The device being built, and the blank wafer it starts from.'],
    'part-2': ['微影、薄膜、蝕刻、佈植、平坦化、清洗與金屬化，一次看一個模組。', 'Lithography, films, etch, implant, planarization, clean, and metallization, one module at a time.'],
    'part-3': ['把模組接成電晶體、記憶體，並讀懂節點名稱。', 'Connect the modules into transistors and memory, and read what a node name means.'],
    'part-4': ['量測、良率、統計管制，以及異常發生時工廠怎麼反應。', 'Metrology, yield, statistical control, and how the fab responds when something goes wrong.'],
    'part-5': ['晶圓測試之後，封裝讓晶粒可以被使用，也把多顆晶片放在一起。', 'After wafer test, packaging makes a die usable and can place several chips together.'],
    'part-6': ['離開產線之後，看可靠度、工廠系統，以及製程如何影響韌體。', 'After the line: reliability, fab systems, and how the process shapes firmware.'],
    'part-app': ['術語、現場行話，以及書裡引用的延伸閱讀。', 'Glossary, fab-floor jargon, and the further reading cited in the book.']
  };

  function showRoutePanel(which) {
    if (document.body.classList.contains('is-chapter-sample') && appTocEl) mainCanvasEl.after(appTocEl);
    document.body.classList.remove('is-chapter-sample');
    setHeaderMore(false);
    setHeaderSettings(false);
    const home = document.getElementById('route-home');
    const explore = document.getElementById('route-explore');
    const dynamic = document.getElementById('route-dynamic');
    const panel = which === 'home' || which === 'explore' ? which : 'dynamic';
    const setPanelState = (el, active) => {
      if (!el) return;
      el.hidden = !active;
      if (active) el.removeAttribute('aria-hidden');
      else el.setAttribute('aria-hidden', 'true');
    };
    setPanelState(home, panel === 'home');
    setPanelState(explore, panel === 'explore');
    setPanelState(dynamic, panel === 'dynamic');
    document.body.classList.toggle('is-home', which === 'home');
    document.body.classList.toggle('is-glossary', which === 'glossary');
    document.body.classList.toggle('is-part', which === 'part');
    document.body.classList.toggle('is-chapter', which === 'chapter');
    document.body.classList.toggle('is-missing', which === 'missing');
    if (which !== 'explore') document.body.classList.remove('is-exploring');
    document.documentElement.classList.remove('boot-home', 'boot-explore', 'boot-dynamic');
    document.querySelectorAll('[data-route-link]').forEach(link => {
      const on = link.getAttribute('data-route-link') === which;
      if (on) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }

  function updateReadingProgress() {
    const track = document.getElementById('readingProgressTrack');
    const active = document.body.classList.contains('is-chapter');
    const isEn = currentLang === 'en';
    if (!readingProgressBar) return;
    let percent = 0;
    if (active) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      percent = docHeight > 0 ? Math.min(100, Math.max(0, Math.round((window.scrollY / docHeight) * 100))) : 0;
      track?.removeAttribute('aria-hidden');
      track?.classList.remove('is-idle');
    } else {
      track?.setAttribute('aria-hidden', 'true');
      track?.classList.add('is-idle');
    }
    const index = CHAPTER_CATALOG.findIndex(item => item.id === currentChapterId);
    const text = readingProgressText({
      isEn,
      percent,
      place: index >= 0 ? index + 1 : 0,
      total: CHAPTER_CATALOG.length,
      active
    });
    const t = I18N[currentLang] || I18N.zh;
    readingProgressBar.style.width = `${percent}%`;
    readingProgressBar.setAttribute('aria-label', t.reading_progress_aria);
    readingProgressBar.setAttribute('aria-valuenow', String(percent));
    readingProgressBar.setAttribute('aria-valuetext', text);
    const label = document.getElementById('readingMeter');
    if (label) label.textContent = text;
  }

  function renderNotFound() {
    showRoutePanel('missing');
    currentChapterId = '';
    updateSidebarActive('');
    if (tocListEl) tocListEl.innerHTML = '';
    const isEn = currentLang === 'en';
    document.getElementById('route-dynamic').innerHTML = notFoundHtml(isEn);
    mainCanvasEl.focus({ preventScroll: true });
    updateReadingProgress();
    syncRouteMeta();
  }

  function partGroups() {
    const groups = [];
    for (const chapter of CHAPTER_CATALOG) {
      const last = groups[groups.length - 1];
      if (!last || last.partId !== chapter.partId) {
        groups.push({ partId: chapter.partId, part: chapter.part, partEn: chapter.partEn, chapters: [chapter] });
      } else last.chapters.push(chapter);
    }
    return groups;
  }

  function renderHome() {
    showRoutePanel('home');
    currentChapterId = '';
    updateSidebarActive('');
    const slot = document.getElementById('home-slot');
    const t = I18N[currentLang] || I18N.zh;
    const isEn = currentLang === 'en';
    if (tocListEl) tocListEl.innerHTML = '';
    const cards = partGroups().map(group => {
      const name = isEn ? (group.partEn || group.part) : group.part;
      const lead = PART_LEADS[group.partId]?.[isEn ? 1 : 0] || '';
      const readCount = group.chapters.filter(c => readChapters.has(c.id)).length;
      const progressText = isEn ? `${readCount} / ${group.chapters.length} chapters read` : `已讀 ${readCount} / ${group.chapters.length} 章`;
      const chapters = group.chapters.map(c => {
        // 附錄短標題是「附錄 A　術語總表」／「Appendix A: Glossary」：代號放編號欄，其餘當標題
        const appendix = (isEn ? c.shortTitleEn : c.shortTitle).match(/^(?:附錄|Appendix) ([A-Z])(?:　|: )(.+)$/);
        const [num, title] = appendix ? appendix.slice(1) : [c.num, isEn ? c.shortTitleEn : c.shortTitle];
        const read = readChapters.has(c.id) ? ` <small>${escapeHtml(t.tab_read)}</small>` : '';
        return `<li><a href="#${c.id}"><b>${escapeHtml(String(num))}</b> <span>${escapeHtml(title)}</span>${read}</a></li>`;
      }).join('');
      return `<article class="part-card" style="--layer:${PART_LAYERS[group.partId]}"><span class="part-card-layer" aria-hidden="true"></span><div class="part-card-text"><h3><a href="#part/${group.partId}"><strong>${escapeHtml(name)}</strong></a></h3><p>${escapeHtml(lead)}</p><span class="part-card-progress">${escapeHtml(progressText)}</span></div><ol class="part-card-chapters">${chapters}</ol></article>`;
    }).join('');
    slot.innerHTML = `<section class="home-toc" aria-labelledby="homePartsTitle"><h2 id="homePartsTitle">${t.home_parts_title}</h2><p>${t.home_parts_lead}</p><div class="part-card-list">${cards}</div></section>`;
    document.getElementById('homeScenarios').innerHTML = SCENARIOS.map(s => `<li><a href="#explore/${s.id}"><strong>${escapeHtml(isEn ? s.questionEn : s.question)}</strong><span>${escapeHtml(isEn ? s.titleEn : s.title)}</span></a></li>`).join('');
    mountFabFlow(document.getElementById('home-fab-flow'), FAB_FLOW_NODES, isEn, t.fab_flow_title);
    updateReadingProgress();
    syncRouteMeta();
  }

  async function renderGlossary() {
    showRoutePanel('glossary');
    currentChapterId = '';
    updateSidebarActive('');
    if (tocListEl) tocListEl.innerHTML = '';
    const { renderGlossaryPage, bindGlossaryPage } = await import('./glossary-page.js');
    const now = window.location.hash || '';
    if (now !== '#glossary' && !now.startsWith('#glossary/')) return;
    const slug = now.startsWith('#glossary/') ? decodeURIComponent(now.slice('#glossary/'.length).split('?')[0]) : '';
    const host = document.getElementById('route-dynamic');
    host.innerHTML = renderGlossaryPage(currentLang, slug);
    bindGlossaryPage(host, slug);
    mainCanvasEl.focus({ preventScroll: true });
    updateReadingProgress();
    syncRouteMeta();
  }

  async function renderPart(partId) {
    const group = partGroups().find(item => item.partId === partId);
    if (!group) {
      renderNotFound();
      return;
    }
    showRoutePanel('part');
    currentChapterId = '';
    updateSidebarActive('');
    const t = I18N[currentLang] || I18N.zh;
    const isEn = currentLang === 'en';
    const previews = await Promise.all(group.chapters.map(async chapter => {
      try {
        const mod = await import(`./data/search/${chapter.id}.js`);
        const snippet = inlineMathToText(cleanSearchText(isEn ? mod.entry.snippetEn : mod.entry.snippet));
        const title = isEn ? (chapter.fullTitleEn || chapter.fullTitle) : chapter.fullTitle;
        return previewFromSnippet(snippet, isEn, title);
      } catch {
        return '';
      }
    }));
    if ((location.hash || '').slice(1).split('?')[0] !== `part/${partId}`) return;
    const name = isEn ? (group.partEn || group.part) : group.part;
    const lead = PART_LEADS[group.partId]?.[isEn ? 1 : 0] || '';
    const cards = group.chapters.map((chapter, index) => {
      const title = isEn ? (chapter.fullTitleEn || chapter.fullTitle) : chapter.fullTitle;
      const num = chapter.id.startsWith('app') ? t.appendix_prefix : `CH ${String(chapter.num).padStart(2, '0')}`;
      const summary = previews[index] ? `<span class="chapter-preview-summary">${escapeHtml(previews[index])}</span>` : '';
      return `<li><a class="chapter-preview" href="#${chapter.id}">${icon(CHAPTER_ICONS[chapter.id], 'preview-icon')}<span class="ds-kicker">${escapeHtml(num)}</span><strong>${escapeHtml(title)}</strong>${summary}</a></li>`;
    }).join('');
    const crumb = breadcrumbHtml({
      isEn,
      items: [
        { href: '#home', label: t.nav_home },
        { href: '#explore', label: t.nav_explore },
        { label: name, current: true }
      ]
    });
    document.getElementById('route-dynamic').innerHTML = `<article class="part-entry">${crumb}<p class="ds-kicker">${t.part_kicker}</p><h1>${escapeHtml(name)}</h1><p class="home-lead">${escapeHtml(lead)}</p><ol class="chapter-preview-list">${cards}</ol></article>`;
    if (tocListEl) tocListEl.innerHTML = '';
    mainCanvasEl.focus({ preventScroll: true });
    updateReadingProgress();
    syncRouteMeta();
  }

  function syncRouteMeta() {
    const t = I18N[currentLang] || I18N.zh;
    const isEn = currentLang === 'en';
    const hash = window.location.hash || '#home';
    const missing = document.body.classList.contains('is-missing');
    const brandName = t.brand_title;
    let title = isEn ? `${brandName} · Introduction to Semiconductor Manufacturing` : `${brandName} · 從沙子到晶片的 25 章工程知識庫`;
    // 首頁 meta 描述與 index.html 的靜態描述同一句，語言切換後只換語言，不換內容
    let description = isEn
      ? 'A bilingual textbook that follows a wafer from sand to chip: 25 chapters, 5 interactive scenarios and 12 process modules. Every number cites a source.'
      : '從沙子到晶片的半導體製造教材。25 章、5 個互動情境、12 個製程模組，中英對照，每個數字都標出處。';
    let path = '';
    // 章節、分部與術語總表的 canonical 指向建置時產生的靜態頁（scripts/static-pages.mjs），爬蟲會丟掉 # 之後的部分
    const langDir = isEn ? 'en' : 'zh';
    if (missing) {
      title = isEn ? `Page not found · ${brandName}` : `找不到頁面 · ${brandName}`;
      description = isEn ? 'This address does not match a chapter, a part, the glossary, or a scenario.' : '這個網址對不上任何章節、分部、術語或情境。';
    } else if (hash === '#explore' || hash.startsWith('#explore/')) {
      title = isEn ? `Scenario map · ${brandName}` : `情境探索 · ${brandName}`;
      description = isEn ? 'An interactive map of the wafer journey, lithography, quality, packaging, and dispatch.' : '用互動流程圖看晶圓旅程、微影、品質、封裝與派工。';
      path = hash;
    } else if (hash === '#glossary' || hash.startsWith('#glossary/')) {
      title = isEn ? `Glossary · ${brandName}` : `術語總表 · ${brandName}`;
      description = isEn ? 'Core semiconductor manufacturing terms, abbreviations, and concise definitions linked back to the chapters.' : '本書既有術語的台灣繁體中文與英文對照，並連回介紹該詞的章節。';
      path = `${langDir}/glossary/`;
    } else if (hash.startsWith('#part/')) {
      const group = partGroups().find(item => item.partId === hash.slice(6));
      if (group) {
        const name = isEn ? (group.partEn || group.part) : group.part;
        title = `${name} · ${brandName}`;
        description = PART_LEADS[group.partId]?.[isEn ? 1 : 0] || description;
        path = `${langDir}/${group.partId}/`;
      }
    } else if (hash.startsWith('#ch') || hash.startsWith('#app-')) {
      const id = hash.slice(1).split('?')[0];
      const chapter = CHAPTER_CATALOG.find(item => item.id === id);
      if (chapter) {
        const name = isEn ? (chapter.fullTitleEn || chapter.fullTitle) : chapter.fullTitle;
        title = `${name} · ${brandName}`;
        description = isEn ? `${chapter.partEn || chapter.part}. ${name}` : `${chapter.part}。${name}`;
        path = `${langDir}/${id}/`;
      }
    }
    document.title = title;
    const canonical = `${SITE_ORIGIN}${path}`;
    const set = (id, value) => { const el = document.getElementById(id); if (el) el.setAttribute('content', value); };
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', description);
    set('ogTitle', title);
    set('ogDescription', description);
    set('twitterTitle', title);
    set('twitterDescription', description);
    // 語言切換時一併更新 og:locale / og:locale:alternate 與圖片替代文字，社群預覽與搜尋引擎看到的語言和畫面一致
    set('ogLocale', isEn ? 'en_US' : 'zh_TW');
    set('ogLocaleAlt', isEn ? 'zh_TW' : 'en_US');
    const imageAlt = isEn
      ? 'Real cleanroom photo: an operator in a full cleanroom suit at a wafer-processing tool under yellow lighting (Tvien, CC BY-SA 3.0, Wikimedia Commons).'
      : '無塵室黃光區的真實照片：穿無塵衣的操作員與晶圓製程機台（Tvien，CC BY-SA 3.0，Wikimedia Commons）。';
    set('ogImageAlt', imageAlt);
    set('twitterImageAlt', imageAlt);
    const ogUrl = document.getElementById('ogUrl');
    if (ogUrl) ogUrl.setAttribute('content', canonical);
    const canonicalLink = document.getElementById('canonicalLink');
    if (canonicalLink) canonicalLink.setAttribute('href', canonical);
    const robots = document.getElementById('robotsMeta');
    if (robots) robots.setAttribute('content', missing ? 'noindex' : 'index,follow');
    const ld = document.getElementById('siteJsonLd');
    if (ld) {
      ld.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': missing ? 'WebPage' : 'LearningResource',
        name: title,
        description,
        inLanguage: isEn ? 'en' : 'zh-Hant',
        url: canonical,
        image: HERO_IMAGE,
        isAccessibleForFree: true,
        learningResourceType: missing ? undefined : (hash.startsWith('#ch') || hash.startsWith('#app-') ? 'lesson' : 'curriculum'),
        provider: { '@type': 'Organization', name: brandName, url: SITE_ORIGIN }
      });
    }
  }

  // 3. 情境與教材共用 Hash 路由，保留舊章節網址。
  function renderRoute() {
    disposeCurrentEngineeringObject?.();
    disposeCurrentEngineeringObject = null;
    chapterLoadToken += 1;
    let hashValue = window.location.hash || '#home';
    const normalized = normalizeChapterHref(hashValue);
    if (normalized && normalized !== '#') hashValue = normalized;
    if (!hashValue.startsWith('#')) hashValue = '#home';
    if (window.location.hash !== hashValue) history.replaceState(null, '', hashValue);
    const hash = hashValue.slice(1);
    // 英文模式下全站路由之外部連結提示同步切換為英文
    const scopedEnglish = currentLang === 'en';
    for (const [href, en, zh] of [
      ['https://hub.samhuang68.org/', I18N.en.ext_nvm_title, I18N.zh.ext_nvm_title],
      ['https://samhuang68.github.io/', I18N.en.ext_portal_title, I18N.zh.ext_portal_title]
    ]) {
      const label = scopedEnglish ? en : zh;
      document.querySelector(`.ext-hub-btn[href="${href}"]`)?.setAttribute('title', label);
    }
    if (hash === 'home') {
      renderHome();
    } else if (hash === 'explore' || hash.startsWith('explore/')) {
      showRoutePanel('explore');
      // 情境探索模組（含情境圖、訊號判讀、練習題）只在本路由載入，章節頁與首頁不必下載（2.36.9）
      const token = chapterLoadToken;
      import('./scenario-explorer.js').then(({ renderExplorer }) => {
        if (token !== chapterLoadToken) return;
        renderExplorer(document.getElementById('explore-slot'), `#${hash}`, { skipHero: true });
        updateReadingProgress();
      }).catch(err => {
        // 模組下載失敗（離線、部署換版）時沿用找不到頁面的提示，不留空白
        console.error('情境探索模組載入失敗:', err);
        if (token !== chapterLoadToken) return;
        renderNotFound();
      });
      if (tocListEl) tocListEl.innerHTML = '';
      appSidebarEl.classList.remove('is-open');
      sidebarBackdropEl.classList.remove('is-active');
      currentChapterId = '';
      updateSidebarActive('');
      updateReadingProgress();
      syncRouteMeta();
    } else if (hash.startsWith('part/')) {
      renderPart(hash.slice(5).split('?')[0]);
    } else if (hash === 'glossary' || hash.startsWith('glossary/')) {
      renderGlossary();
    } else {
      const [chapterId, query = ''] = hash.split('?');
      if (CHAPTER_CATALOG.some(ch => ch.id === chapterId)) {
        loadChapter(chapterId, new URLSearchParams(query).get('from'), new URLSearchParams(query).get('via'));
      } else {
        renderNotFound();
      }
    }
  }
  window.addEventListener('hashchange', renderRoute);

  // 列印時展開收合的長表格與範本段落，印完恢復原狀，讓紙本保留完整內容
  window.addEventListener('beforeprint', () => {
    document.querySelectorAll('details.table-fold:not([open]), details.section-fold:not([open])').forEach(el => { el.open = true; el.dataset.printOpened = '1'; });
  });
  window.addEventListener('afterprint', () => {
    document.querySelectorAll('details.table-fold[data-print-opened], details.section-fold[data-print-opened]').forEach(el => { el.open = false; delete el.dataset.printOpened; });
  });

  // 沿用現有彈窗入口，補齊焦點圈限、背景隔離與關閉後的焦點返回。
  const dialogs = [atlasModalEl, jargonModalEl, searchModalEl, shortcutsModalEl];
  let activeDialog = null;
  let dialogOpener = null;
  document.addEventListener('focusin', e => {
    if (!activeDialog && !e.target.closest('[role="dialog"]')) dialogOpener = e.target;
  });
  const backgroundRegions = [document.querySelector('.app-header'), document.querySelector('.app-container'), document.querySelector('.app-footer')];
  const modalObserver = new MutationObserver(() => {
    const nextDialog = dialogs.find(dialog => dialog.classList.contains('is-open')) || null;
    if (nextDialog === activeDialog) return;
    if (nextDialog) {
      if (!activeDialog && !document.activeElement.closest('[role="dialog"]')) dialogOpener = document.activeElement;
      backgroundRegions.forEach(region => { region.inert = true; });
      const target = nextDialog.querySelector('input') || nextDialog.querySelector('button');
      target?.focus();
    } else {
      backgroundRegions.forEach(region => { region.inert = false; });
      if (dialogOpener?.isConnected && !dialogOpener.closest('[role="dialog"]') && dialogOpener.getClientRects?.().length) {
        dialogOpener.focus({ preventScroll: true });
      } else {
        // 開啟按鈕在已收合的面板裡：窄螢幕回到「更多」，寬版回到「設定」
        const panelBtn = dialogOpener?.closest?.('.header-more-panel') && [headerMoreBtn, headerSettingsBtn].find(btn => btn?.getClientRects().length);
        if (panelBtn) {
          panelBtn.focus({ preventScroll: true });
        } else {
          mainCanvasEl.focus({ preventScroll: true });
        }
      }
    }
    activeDialog = nextDialog;
  });
  dialogs.forEach(dialog => modalObserver.observe(dialog, { attributes: true, attributeFilter: ['class'] }));
  document.addEventListener('keydown', e => {
    if (e.key !== 'Tab' || !activeDialog) return;
    const focusable = [...activeDialog.querySelectorAll('a[href], button:not([disabled]), input, [tabindex="0"]')].filter(el => el.getClientRects().length);
    const first = focusable[0], last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
  });

  // 4. 事件代理：點擊導航與跨頁跳轉
  document.addEventListener('click', (e) => {
    // 情境／章節的原生連結使用瀏覽器歷史，段落錨點保留章節資訊。
    const localLink = e.target.closest('a[href^="#"]');
    if (localLink && (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)) return;
    if (localLink && (localLink.classList.contains('toc-link') || localLink.closest('.article-body, .chapter-key-takeaways'))) {
      const href = normalizeChapterHref(localLink.getAttribute('href'));
      if (!/^#(?:ch\d{2}|app-|explore)/.test(href)) {
        let id;
        try { id = decodeURIComponent(href.slice(1)); } catch { return; }
        const target = document.getElementById(id);
        if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'instant', block: 'start' }); }
      }
    }
    // 側邊欄點擊
    const navLink = e.target.closest('.chapter-nav-link');
    if (navLink) {
      e.preventDefault();
      const targetId = navLink.getAttribute('data-ch-id');
      if (window.location.hash === `#${targetId}`) loadChapter(targetId);
      else window.location.hash = targetId;
      return;
    }

    // 章節底部分頁點擊
    const pageNav = e.target.closest('.page-nav-card');
    if (pageNav) {
      const targetId = chapterNavTarget(pageNav.getAttribute('href'), pageNav.getAttribute('data-nav-target'));
      if (!targetId) return;
      e.preventDefault();
      window.location.hash = targetId;
      return;
    }

    // 收藏當前章節
    if (e.target.closest('#toggleBookmarkBtn')) {
      toggleBookmark(currentChapterId);
      return;
    }

    // 製程圖譜卡片跳轉
    const atlasCard = e.target.closest('.atlas-card');
    if (atlasCard) {
      const targetId = atlasCard.getAttribute('data-jump-ch');
      closeAtlasModal();
      loadChapter(targetId);
      return;
    }

    // 全文搜尋結果跳轉
    const searchCard = e.target.closest('[data-search-target]');
    if (searchCard) {
      const targetId = searchCard.getAttribute('data-search-target');
      const jumpModel = searchCard.getAttribute('data-jump-model') === 'true' || !!e.target.closest('[data-jump-model="true"]');
      searchModalEl.classList.remove('is-open');
      loadChapter(targetId);
      if (jumpModel) {
        setTimeout(() => {
          const mountEl = mainCanvasEl.querySelector('.engineering-object-mount');
          if (mountEl) {
            mountEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
            mountEl.classList.add('flash-highlight');
            setTimeout(() => mountEl.classList.remove('flash-highlight'), 2000);
          }
        }, 150);
      }
      return;
    }

    // 複製章節連結按鈕
    if (e.target.closest('#copyLinkBtn')) {
      const btn = e.target.closest('#copyLinkBtn');
      const url = window.location.href;
      const t = I18N[currentLang] || I18N.zh;
      navigator.clipboard.writeText(url).then(() => {
        const originalText = btn.innerHTML;
        btn.innerHTML = `<span>${t.copy_link_copied}</span>`;
        setTimeout(() => { btn.innerHTML = originalText; }, 2000);
      });
      return;
    }

    // 開啟全景圖譜
    if (e.target.closest('#openAtlasBtn')) {
      atlasModalEl.classList.add('is-open');
      renderAtlasModal();
      return;
    }

    // 關閉全景圖譜
    if (e.target.closest('#closeAtlasBtn') || (e.target === atlasModalEl)) {
      closeAtlasModal();
      return;
    }

    // 開啟行話字典
    if (e.target.closest('#openJargonBtn')) {
      jargonModalEl.classList.add('is-open');
      renderJargonModal(jargonSearchInput ? jargonSearchInput.value : '', activeJargonTab);
      return;
    }

    // 關閉行話字典
    if (e.target.closest('#closeJargonBtn') || (e.target === jargonModalEl)) {
      jargonModalEl.classList.remove('is-open');
      return;
    }

    // 行話字典 Tab 切換
    const tabPill = e.target.closest('.tab-pill');
    if (tabPill) {
      document.querySelectorAll('.tab-pill').forEach(p => {
        p.classList.remove('is-active');
        p.setAttribute('aria-pressed', 'false');
      });
      tabPill.classList.add('is-active');
      tabPill.setAttribute('aria-pressed', 'true');
      revealActiveTab(tabPill.parentElement, tabPill);
      activeJargonTab = tabPill.getAttribute('data-tab');
      renderJargonModal(jargonSearchInput ? jargonSearchInput.value : '', activeJargonTab);
      return;
    }

    // 開啟全文搜尋
    if (e.target.closest('#openSearchBtn')) {
      searchModalEl.classList.add('is-open');
      if (searchInputEl) {
        searchInputEl.value = '';
        searchInputEl.focus();
        runSearch('');
      }
      return;
    }

    // 關閉全文搜尋
    if (e.target.closest('#closeSearchBtn') || (e.target === searchModalEl)) {
      searchModalEl.classList.remove('is-open');
      return;
    }

    // 開啟快捷鍵指南
    if (e.target.closest('#openShortcutsBtn')) {
      shortcutsModalEl.classList.add('is-open');
      return;
    }

    // 關閉快捷鍵指南
    if (e.target.closest('#closeShortcutsBtn') || (e.target === shortcutsModalEl)) {
      shortcutsModalEl.classList.remove('is-open');
      return;
    }

    // 手機端選單展開
    if (e.target.closest('#mobileToggleBtn')) {
      appSidebarEl.classList.toggle('is-open');
      sidebarBackdropEl.classList.toggle('is-active');
      return;
    }

    // 手機端遮罩關閉
    if (e.target === sidebarBackdropEl) {
      appSidebarEl.classList.remove('is-open');
      sidebarBackdropEl.classList.remove('is-active');
      return;
    }
  });

  // 5. 搜尋即時輸入監聽
  if (searchInputEl) {
    searchInputEl.addEventListener('input', (e) => {
      runSearch(e.target.value);
    });
  }

  // 6. 行話字典即時搜尋輸入監聽
  if (jargonSearchInput) {
    jargonSearchInput.addEventListener('input', (e) => {
      renderJargonModal(e.target.value, activeJargonTab);
    });
  }

  // 7. 字級調節監聽
  if (fontSizeDecBtn) {
    fontSizeDecBtn.addEventListener('click', () => applyFontSize(currentFontSize - 1));
  }
  if (fontSizeResetBtn) {
    fontSizeResetBtn.addEventListener('click', () => applyFontSize(16.5));
  }
  if (fontSizeIncBtn) {
    fontSizeIncBtn.addEventListener('click', () => applyFontSize(currentFontSize + 1));
  }

  // 8. 回到頂部按鈕
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // 1180px 以下（含中窄桌機、平板與手機）的頁首「更多」面板（2.36.11 / 3.0.1）：開啟時焦點移到第一個控制項；Esc、點面板外、焦點移出或改成寬版時關閉，Esc 關閉後焦點回到按鈕
  const headerEl = document.querySelector('.app-header');
  const headerMoreBtn = document.getElementById('headerMoreBtn');
  const headerMorePanel = document.getElementById('headerMorePanel');
  const compactHeaderQuery = window.matchMedia('(max-width: 1180px)');
  function setHeaderMore(open, returnFocus = false) {
    if (!headerEl || !headerMoreBtn || !headerMorePanel) return;
    const next = open && compactHeaderQuery.matches;
    headerEl.classList.toggle('is-more-open', next);
    headerMoreBtn.setAttribute('aria-expanded', next ? 'true' : 'false');
    if (next) headerMorePanel.querySelector('button, a[href]')?.focus();
    else if (returnFocus) headerMoreBtn.focus();
  }
  headerMoreBtn?.addEventListener('click', () => setHeaderMore(headerMoreBtn.getAttribute('aria-expanded') !== 'true'));
  headerMorePanel?.addEventListener('click', e => {
    if (e.target.closest('a[href], #openAtlasBtn, #openJargonBtn, #openShortcutsBtn')) setHeaderMore(false);
  });
  document.addEventListener('pointerdown', e => {
    if (!headerEl?.classList.contains('is-more-open')) return;
    if (!headerMorePanel.contains(e.target) && !headerMoreBtn.contains(e.target)) setHeaderMore(false);
  });
  // 鍵盤 Tab 把焦點移出面板與按鈕時也關閉；relatedTarget 為 null（點空白處、面板收合後）交給 pointerdown 與 Esc 處理
  function closeHeaderMoreOnFocusLeave(e) {
    if (!headerEl?.classList.contains('is-more-open')) return;
    const to = e.relatedTarget;
    if (to && !headerMorePanel.contains(to) && !headerMoreBtn.contains(to)) setHeaderMore(false);
  }
  headerMorePanel?.addEventListener('focusout', closeHeaderMoreOnFocusLeave);
  headerMoreBtn?.addEventListener('focusout', closeHeaderMoreOnFocusLeave);
  // 1181px 以上的「設定」選單（3.2.0）：主題、音效、快捷鍵與外部連結；關閉方式與「更多」面板一致。窄螢幕由 CSS 平鋪在「更多」面板內
  const headerSettings = document.getElementById('headerSettings');
  const headerSettingsBtn = document.getElementById('headerSettingsBtn');
  function setHeaderSettings(open, returnFocus = false) {
    if (!headerSettings || !headerSettingsBtn) return;
    headerSettings.classList.toggle('is-open', open);
    headerSettingsBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (returnFocus) headerSettingsBtn.focus();
  }
  headerSettingsBtn?.addEventListener('click', () => setHeaderSettings(!headerSettings.classList.contains('is-open')));
  headerSettings?.addEventListener('click', e => {
    if (e.target.closest('a[href], #openShortcutsBtn')) setHeaderSettings(false);
  });
  document.addEventListener('pointerdown', e => {
    if (!headerSettings?.contains(e.target)) setHeaderSettings(false);
  });
  headerSettings?.addEventListener('focusout', e => {
    if (e.relatedTarget && !headerSettings.contains(e.relatedTarget)) setHeaderSettings(false);
  });
  compactHeaderQuery.addEventListener('change', () => { setHeaderMore(false); setHeaderSettings(false); });
  // 行話字典分頁列在窄螢幕會橫向捲動：顯示邊緣淡出提示（2.36.11）
  bindScrollFade(document.querySelector('.jargon-tabs'));

  // 9. 全域熱鍵 (Keyboard Shortcuts)
  window.addEventListener('keydown', (e) => {
    // 忽略在輸入框中的按鍵
    const isInputActive = document.activeElement && (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA');

    if (searchModalEl?.classList.contains('is-open') && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      const items = [...searchModalEl.querySelectorAll('.search-result-jump')];
      if (items.length) {
        e.preventDefault();
        const current = items.indexOf(document.activeElement);
        const nextIndex = current === -1
          ? (e.key === 'ArrowUp' ? items.length - 1 : 0)
          : (e.key === 'ArrowDown' ? Math.min(items.length - 1, current + 1) : Math.max(0, current - 1));
        items[nextIndex].focus();
      }
      return;
    }

    // Esc 關閉所有彈窗
    if (e.key === 'Escape') {
      if (headerEl?.classList.contains('is-more-open')) {
        setHeaderMore(false, true);
        return;
      }
      if (headerSettings?.classList.contains('is-open')) {
        setHeaderSettings(false, true);
        return;
      }
      const modalOpen = [atlasModalEl, jargonModalEl, searchModalEl, shortcutsModalEl].some(el => el?.classList.contains('is-open'));
      const drawerOpen = appSidebarEl?.classList.contains('is-open');
      closeAtlasModal();
      if (jargonModalEl) jargonModalEl.classList.remove('is-open');
      if (searchModalEl) searchModalEl.classList.remove('is-open');
      if (shortcutsModalEl) shortcutsModalEl.classList.remove('is-open');
      if (appSidebarEl) appSidebarEl.classList.remove('is-open');
      if (sidebarBackdropEl) sidebarBackdropEl.classList.remove('is-active');
      if (modalOpen || drawerOpen) return;
      if (wideNavQuery.matches && document.documentElement.dataset.sidebar === 'open') {
        try { localStorage.setItem('skh-sidebar', 'rail'); } catch { /* private mode */ }
        applySidebarChrome();
        sidebarRailToggle?.focus();
        return;
      }
      if (document.documentElement.dataset.toc === 'open' && appTocEl && getComputedStyle(appTocEl).display !== 'none') {
        try { localStorage.setItem('skh-toc', 'closed'); } catch { /* private mode */ }
        applyTocChrome();
        tocDrawerToggle?.focus();
      }
      return;
    }

    // / 或 Ctrl+K 開啟全域搜尋
    if ((e.key === '/' && !isInputActive) || (e.key === 'k' && (e.ctrlKey || e.metaKey))) {
      e.preventDefault();
      closeAtlasModal();
      dialogs.filter(dialog => dialog !== searchModalEl).forEach(dialog => dialog.classList.remove('is-open'));
      searchModalEl.classList.add('is-open');
      if (searchInputEl) {
        searchInputEl.value = '';
        searchInputEl.focus();
        runSearch('');
      }
      return;
    }

    if (isInputActive || document.querySelector('.atlas-modal.is-open, .jargon-modal.is-open')) return;

    // [ 前往上一章
    if (e.key === '[') {
      if (document.body.classList.contains('is-exploring')) return;
      const idx = CHAPTER_CATALOG.findIndex(c => c.id === currentChapterId);
      if (idx > 0) loadChapter(CHAPTER_CATALOG[idx - 1].id);
      return;
    }

    // ] 前往下一章
    if (e.key === ']') {
      if (document.body.classList.contains('is-exploring')) return;
      const idx = CHAPTER_CATALOG.findIndex(c => c.id === currentChapterId);
      if (idx < CHAPTER_CATALOG.length - 1) loadChapter(CHAPTER_CATALOG[idx + 1].id);
      return;
    }

    // M 開啟製程全景圖
    if (e.key === 'm' || e.key === 'M') {
      atlasModalEl.classList.add('is-open');
      renderAtlasModal();
      return;
    }

    // J 開啟行話字典
    if (e.key === 'j' || e.key === 'J') {
      jargonModalEl.classList.add('is-open');
      renderJargonModal('', activeJargonTab);
      return;
    }

    // B 收藏當前章節
    if (e.key === 'b' || e.key === 'B') {
      if (document.body.classList.contains('is-exploring')) return;
      toggleBookmark(currentChapterId);
      return;
    }

    // ? 開啟快捷鍵指南
    if (e.key === '?') {
      shortcutsModalEl.classList.add('is-open');
      return;
    }

    // + / - 字級縮放
    if (e.key === '=' || e.key === '+') {
      applyFontSize(currentFontSize + 1);
      return;
    }
    if (e.key === '-' || e.key === '_') {
      applyFontSize(currentFontSize - 1);
      return;
    }
  });

  function syncHeaderOffset() {
    const header = document.querySelector('.app-header');
    if (!header) return;
    document.documentElement.style.setProperty('--header-offset', `${header.offsetHeight}px`);
  }

  let drawerWasOpen = false;
  function syncDrawerA11y() {
    if (!appSidebarEl || !mobileToggleBtn) return;
    const drawer = window.matchMedia('(max-width: 860px)').matches;
    const open = appSidebarEl.classList.contains('is-open');
    const hide = drawer && !open;
    const focusInside = appSidebarEl.contains(document.activeElement);
    appSidebarEl.inert = hide;
    appSidebarEl.toggleAttribute('aria-hidden', hide);
    mobileToggleBtn.setAttribute('aria-expanded', drawer && open ? 'true' : 'false');
    const lock = drawer && open;
    if (mainCanvasEl) mainCanvasEl.inert = lock;
    if (appFooterEl) appFooterEl.inert = lock;
    if (appTocEl) appTocEl.inert = lock;
    if (lock && !drawerWasOpen) chapterFilterEl?.focus();
    if (!open && drawerWasOpen && focusInside) mobileToggleBtn.focus();
    drawerWasOpen = open;
  }

  const wideNavQuery = window.matchMedia('(min-width: 861px)');

  function readChromePref(key, allowed, fallback) {
    try {
      const value = localStorage.getItem(key);
      return allowed.includes(value) ? value : fallback;
    } catch {
      return fallback;
    }
  }

  function applySidebarChrome() {
    if (!appSidebarEl) return;
    const open = readChromePref('skh-sidebar', ['open', 'rail'], 'rail') === 'open';
    const wide = wideNavQuery.matches;
    document.documentElement.dataset.sidebar = open ? 'open' : 'rail';
    appSidebarEl.classList.toggle('is-rail', wide && !open);
    if (sidebarRailToggle) {
      const t = I18N[currentLang] || I18N.zh;
      const label = wide && open ? t.sidebar_collapse : t.sidebar_expand;
      sidebarRailToggle.setAttribute('aria-expanded', wide && open ? 'true' : 'false');
      sidebarRailToggle.setAttribute('aria-label', label);
      sidebarRailToggle.setAttribute('title', label);
      const hidden = sidebarRailToggle.querySelector('.visually-hidden');
      if (hidden) hidden.textContent = label;
    }
    if (sidebarPanelEl) {
      const hidePanel = wide && !open;
      sidebarPanelEl.inert = hidePanel;
      if (hidePanel) sidebarPanelEl.setAttribute('aria-hidden', 'true');
      else sidebarPanelEl.removeAttribute('aria-hidden');
    }
  }

  function applyTocChrome() {
    if (!appTocEl || !tocDrawerToggle) return;
    // 大綱有自己的一欄時預設展開，併在工具列下方時預設收合；使用者按過就依使用者的選擇
    const asColumn = document.body.classList.contains('is-chapter-sample') && mainCanvasEl.clientWidth >= 1320;
    const open = readChromePref('skh-toc', ['open', 'closed'], asColumn ? 'open' : 'closed') === 'open';
    document.documentElement.dataset.toc = open ? 'open' : 'closed';
    appTocEl.classList.toggle('is-collapsed', !open);
    tocDrawerToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (tocListEl) tocListEl.inert = !open;
  }

  // 工具列與大綱：寬螢幕接在開頭之後；手機寬排在本章重點之後，先讓讀者看到重點
  // 寬度量 .main-canvas：排版時 #route-dynamic 可能還沒顯示，量到的是 0。760 與 1320 對應 chapter.css 的容器寬度
  function syncChapterTools() {
    const root = document.getElementById('route-dynamic');
    const tools = root.querySelector('.chapter-reading-tools');
    if (tools && document.body.classList.contains('is-chapter-sample')) {
      const layout = root.querySelector('.chapter-layout');
      if (!root.contains(appTocEl)) layout.prepend(appTocEl); // 先移進章節，否則它在外面占的寬度會讓下一行量錯
      const keys = mainCanvasEl.clientWidth < 760 && root.querySelector('.chapter-key-takeaways');
      if (keys && tools.previousElementSibling !== keys) keys.after(tools, appTocEl);
      else if (!keys && appTocEl.parentElement !== layout) {
        layout.before(tools);
        layout.prepend(appTocEl);
      }
    }
    applyTocChrome();
  }

  if (sidebarRailToggle) {
    sidebarRailToggle.addEventListener('click', () => {
      if (!wideNavQuery.matches) return;
      const open = document.documentElement.dataset.sidebar !== 'open';
      const focusInside = sidebarPanelEl?.contains(document.activeElement);
      try { localStorage.setItem('skh-sidebar', open ? 'open' : 'rail'); } catch { /* private mode */ }
      applySidebarChrome();
      if (open) chapterFilterEl?.focus();
      else if (focusInside) sidebarRailToggle.focus();
    });
  }

  if (tocDrawerToggle && appTocEl) {
    tocDrawerToggle.addEventListener('click', () => {
      const open = document.documentElement.dataset.toc !== 'open';
      const focusInside = tocListEl?.contains(document.activeElement);
      try { localStorage.setItem('skh-toc', open ? 'open' : 'closed'); } catch { /* private mode */ }
      applyTocChrome();
      if (open) {
        const link = tocListEl?.querySelector('a');
        (link || tocDrawerToggle).focus();
      } else if (focusInside) tocDrawerToggle.focus();
    });
  }
  // 左側章節欄收合或展開會改變可用寬度，工具列與大綱的位置要跟著換；下一個畫格才搬動，避免觀察器重複觸發
  new ResizeObserver(() => requestAnimationFrame(syncChapterTools)).observe(mainCanvasEl);
  if (appSidebarEl) {
    new MutationObserver(syncDrawerA11y).observe(appSidebarEl, { attributes: true, attributeFilter: ['class'] });
  }
  function closeDrawerForWideNav() {
    if (!compactHeaderQuery.matches) setHeaderMore(false);
    if (!wideNavQuery.matches) return;
    appSidebarEl?.classList.remove('is-open');
    sidebarBackdropEl?.classList.remove('is-active');
  }
  wideNavQuery.addEventListener('change', () => {
    closeDrawerForWideNav();
    applySidebarChrome();
    syncDrawerA11y();
  });
  window.addEventListener('resize', () => {
    closeDrawerForWideNav();
    syncHeaderOffset();
    applySidebarChrome();
    syncDrawerA11y();
    syncChapterTools();
  });

  // 初始載入與初始化
  applyFontSize(currentFontSize);
  applyLanguageUI();
  syncHeaderOffset();
  syncDrawerA11y();
  syncChapterTools();
  renderRoute();

})();
