// 段落流程圖與結構圖規格：依 chapterId 與 h2 標題（中英文）插入；繪製見 section-diagrams.js。
// 規則：標籤取自該段正文、不另編數字；圖內文字不得含阿拉伯數字；正文文字不因加圖而刪減。
// 由設計者依段落正文提案，經獨立查核者逐張比對正文後保留或修正；檢查見 scripts/test-section-diagrams.mjs。
// 2.36.9 起依章拆成 data/section-diagrams/<章節>.js，章節頁只載入本章；本檔把各章依原順序串回完整陣列，供檢查腳本使用，網頁不載入。
import { SECTION_DIAGRAMS as ch00 } from './section-diagrams/ch00.js';
import { SECTION_DIAGRAMS as ch01 } from './section-diagrams/ch01.js';
import { SECTION_DIAGRAMS as ch02 } from './section-diagrams/ch02.js';
import { SECTION_DIAGRAMS as ch03 } from './section-diagrams/ch03.js';
import { SECTION_DIAGRAMS as ch04 } from './section-diagrams/ch04.js';
import { SECTION_DIAGRAMS as ch05 } from './section-diagrams/ch05.js';
import { SECTION_DIAGRAMS as ch06 } from './section-diagrams/ch06.js';
import { SECTION_DIAGRAMS as ch07 } from './section-diagrams/ch07.js';
import { SECTION_DIAGRAMS as ch08 } from './section-diagrams/ch08.js';
import { SECTION_DIAGRAMS as ch09 } from './section-diagrams/ch09.js';
import { SECTION_DIAGRAMS as ch10 } from './section-diagrams/ch10.js';
import { SECTION_DIAGRAMS as ch11 } from './section-diagrams/ch11.js';
import { SECTION_DIAGRAMS as ch12 } from './section-diagrams/ch12.js';
import { SECTION_DIAGRAMS as ch13 } from './section-diagrams/ch13.js';
import { SECTION_DIAGRAMS as ch14 } from './section-diagrams/ch14.js';
import { SECTION_DIAGRAMS as ch15 } from './section-diagrams/ch15.js';
import { SECTION_DIAGRAMS as ch16 } from './section-diagrams/ch16.js';
import { SECTION_DIAGRAMS as ch17 } from './section-diagrams/ch17.js';
import { SECTION_DIAGRAMS as ch18 } from './section-diagrams/ch18.js';
import { SECTION_DIAGRAMS as ch19 } from './section-diagrams/ch19.js';
import { SECTION_DIAGRAMS as ch20 } from './section-diagrams/ch20.js';
import { SECTION_DIAGRAMS as ch21 } from './section-diagrams/ch21.js';
import { SECTION_DIAGRAMS as ch22 } from './section-diagrams/ch22.js';
import { SECTION_DIAGRAMS as ch23 } from './section-diagrams/ch23.js';
import { SECTION_DIAGRAMS as ch24 } from './section-diagrams/ch24.js';
import { SECTION_DIAGRAMS as appJargon } from './section-diagrams/app-jargon.js';
import { SECTION_DIAGRAMS as appGlossary } from './section-diagrams/app-glossary.js';
import { SECTION_DIAGRAMS as appReading } from './section-diagrams/app-reading.js';

export const SECTION_DIAGRAMS = [
  ...ch00,
  ...ch01,
  ...ch02,
  ...ch03,
  ...ch04,
  ...ch05,
  ...ch06,
  ...ch07,
  ...ch08,
  ...ch09,
  ...ch10,
  ...ch11,
  ...ch12,
  ...ch13,
  ...ch14,
  ...ch15,
  ...ch16,
  ...ch17,
  ...ch18,
  ...ch19,
  ...ch20,
  ...ch21,
  ...ch22,
  ...ch23,
  ...ch24,
  ...appJargon,
  ...appGlossary,
  ...appReading
];
