// 段落實物示意圖（視覺升級第 2 階段）：把方框加字換成畫出實物或機制的圖。
// 每張圖一個繪製函式，經 section-diagrams.js 的 pictorial 圖型呼叫；圖內文字一律取自規格的 labels，
// 標籤須逐字出自該段正文，或沿用既有圖已用的標籤（from: 'figure'），由 scripts/test-section-diagrams.mjs 檢查。
// 只有規格標明 sourcedNumbers 的圖可以放數字，且數字須出現在該段正文（Sam 2026-11-03 核可，改用「依正文數值繪製」標章）。
// 2.36.9 起繪製函式依章拆到 pictorials/<章節>.js、共用工具在 pictorials/shared.js，章節頁只載入本章；
// 本檔把各章的 PICTORIALS 併成一份，供檢查腳本使用，網頁不載入；4.5.0 起不再逐一列名，各章函式名稱不得重複。
import { PICTORIALS as ch00 } from './pictorials/ch00.js';
import { PICTORIALS as ch01 } from './pictorials/ch01.js';
import { PICTORIALS as ch02 } from './pictorials/ch02.js';
import { PICTORIALS as ch03 } from './pictorials/ch03.js';
import { PICTORIALS as ch04 } from './pictorials/ch04.js';
import { PICTORIALS as ch05 } from './pictorials/ch05.js';
import { PICTORIALS as ch06 } from './pictorials/ch06.js';
import { PICTORIALS as ch07 } from './pictorials/ch07.js';
import { PICTORIALS as ch08 } from './pictorials/ch08.js';
import { PICTORIALS as ch09 } from './pictorials/ch09.js';
import { PICTORIALS as ch10 } from './pictorials/ch10.js';
import { PICTORIALS as ch11 } from './pictorials/ch11.js';
import { PICTORIALS as ch12 } from './pictorials/ch12.js';
import { PICTORIALS as ch13 } from './pictorials/ch13.js';
import { PICTORIALS as ch14 } from './pictorials/ch14.js';
import { PICTORIALS as ch15 } from './pictorials/ch15.js';
import { PICTORIALS as ch16 } from './pictorials/ch16.js';
import { PICTORIALS as ch17 } from './pictorials/ch17.js';
import { PICTORIALS as ch18 } from './pictorials/ch18.js';
import { PICTORIALS as ch19 } from './pictorials/ch19.js';
import { PICTORIALS as ch20 } from './pictorials/ch20.js';
import { PICTORIALS as ch21 } from './pictorials/ch21.js';
import { PICTORIALS as ch22 } from './pictorials/ch22.js';
import { PICTORIALS as ch23 } from './pictorials/ch23.js';
import { PICTORIALS as ch24 } from './pictorials/ch24.js';
import { PICTORIALS as app_glossary } from './pictorials/app-glossary.js';
import { PICTORIALS as app_jargon } from './pictorials/app-jargon.js';
import { PICTORIALS as app_reading } from './pictorials/app-reading.js';

const CHAPTERS = [ch00, ch01, ch02, ch03, ch04, ch05, ch06, ch07, ch08, ch09, ch10, ch11, ch12, ch13, ch14, ch15, ch16, ch17, ch18, ch19, ch20, ch21, ch22, ch23, ch24, app_glossary, app_jargon, app_reading];
export const PICTORIALS = Object.assign({}, ...CHAPTERS);
// 同名函式會互相蓋掉，檢查腳本據此擋下
export const PICTORIAL_COUNT = CHAPTERS.reduce((sum, chapter) => sum + Object.keys(chapter).length, 0);
