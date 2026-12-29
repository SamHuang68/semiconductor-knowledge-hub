import assert from 'node:assert/strict';
import { acmrRdPoints, amatRdPoints, amkorRdPoints, asmlRdPoints, axcelisRdPoints, cadenceRdExpensePoints, entgRdPoints, formfactorRdPoints, insertSourcedCharts, klaRdPoints, lamRdPoints, micronRevenuePoints, SOURCED_CHARTS, teradyneRdPoints, tsmcRdPoints, wstsRegionPoints, wstsWorldwidePoints } from '../sourced-charts.js';
import { chapter as ch00 } from '../data/chapters/ch00.js';
import { chapter as ch01 } from '../data/chapters/ch01.js';
import { chapter as ch03 } from '../data/chapters/ch03.js';
import { chapter as ch04 } from '../data/chapters/ch04.js';
import { chapter as ch05 } from '../data/chapters/ch05.js';
import { chapter as ch06 } from '../data/chapters/ch06.js';
import { chapter as ch07 } from '../data/chapters/ch07.js';
import { chapter as ch08 } from '../data/chapters/ch08.js';
import { chapter as ch09 } from '../data/chapters/ch09.js';
import { chapter as ch13 } from '../data/chapters/ch13.js';
import { chapter as ch14 } from '../data/chapters/ch14.js';
import { chapter as ch15 } from '../data/chapters/ch15.js';
import { chapter as ch16 } from '../data/chapters/ch16.js';
import { chapter as ch19 } from '../data/chapters/ch19.js';
import { chapter as ch20 } from '../data/chapters/ch20.js';
import { chapter as ch22 } from '../data/chapters/ch22.js';
import { chapter as ch23 } from '../data/chapters/ch23.js';

assert.equal(SOURCED_CHARTS.length, 17, '應共有 17 張公開數據圖（含 ch22 Teradyne 與 ch23 Cadence）');

function assertSvgChartContract(figure, label) {
  assert.ok(figure.includes('<svg class="sourced-svg-chart"'), `${label} 須以 SVG 圖表呈現`);
  assert.ok(figure.includes('role="img"') && /aria-label="[^"]+"/.test(figure), `${label} SVG 須具備 role="img" 與非空 aria-label`);
  assert.ok(figure.includes('<details class="sourced-table-details"'), `${label} 須保留收合原始數據表`);
  assert.ok(!/<div class="sourced-plot"[^>]*aria-hidden="true"/.test(figure), `${label} .sourced-plot 不可標記 aria-hidden="true"`);
  assert.ok(!/\bclass="sourced-bar(?:-year|-row|-track|-fill)?\b/.test(figure), `${label} 不可殘留舊版 CSS 長條`);
  assert.ok(!/\bclass="sourced-gap"/.test(figure), `${label} 不可殘留舊版 CSS 缺口標記`);
  assert.ok(!/\bdata-(?:chart|eng|figure|sourced)=/.test(figure), `${label} 不可使用禁用之 data-* 掛載屬性`);
}

const wafer = SOURCED_CHARTS.find(chart => chart.id === 'semi-wafer-shipments');
const ppe = SOURCED_CHARTS.find(chart => chart.id === 'tsmc-ppe-purchases');

const waferRows = [
  ['2020', '12,407', '11.2'],
  ['2021', '14,165', '12.6'],
  ['2022', '14,713', '13.8'],
  ['2023', '12,602', '12.3'],
  ['2024', '12,266', '11.5'],
  ['2025', '12,973', '11.4']
];
const ppeRows = [
  ['2017', '11,153,400,000', '2018-04-19', '0001193125-18-121866'],
  ['2018', '10,309,800,000', '2019-04-17', '0001193125-19-108390'],
  ['2019', '15,393,600,000', '2020-04-15', '0001193125-20-107579'],
  ['2020', '18,064,100,000', '2021-04-16', '0001193125-21-118512'],
  ['2021', '30,252,200,000', '2022-04-14', '0001193125-22-104891'],
  ['2022', '35,231,800,000', '2023-04-20', '0001193125-23-107214'],
  ['2023', '31,019,500,000', '2024-04-18', '0001193125-24-099840'],
  ['2024', '29,155,400,000', '2025-04-17', '0001193125-25-083423'],
  ['2025', '40,561,400,000', '2026-04-16', '0001628280-26-025362']
];

function chartHtml(html) {
  const start = html.indexOf('<figure class="sourced-chart"');
  const end = html.indexOf('</figure>', start);
  assert.ok(start >= 0 && end > start, '要找得到公開數據圖');
  return html.slice(start, end + '</figure>'.length);
}

for (const [chapter, id, before, after] of [
  [ch03, 'ch03', '晶圓尺寸', '特殊晶圓'],
  [ch01, 'ch01', '機台：工廠的主角', '工廠的血液']
]) {
  const html = insertSourcedCharts(chapter.contentHtml, id, 'zh');
  assert.equal((html.match(/class="sourced-chart"/g) || []).length, 1, `${id} 中文要有一張公開數據圖`);
  const figure = chartHtml(html);
  assert.ok(html.indexOf(before) < html.indexOf('sourced-chart') && html.indexOf('sourced-chart') < html.indexOf(after), `${id} 的圖要接在指定小標後面`);
  assert.ok(figure.includes('公開數據') && figure.includes('https://'), `${id} 要標成公開數據並附上網址`);
  assert.ok(!figure.includes('未按比例'), `${id} 的數據圖不使用示意圖的未按比例徽章`);
}

const waferZh = chartHtml(insertSourcedCharts(ch03.contentHtml, 'ch03', 'zh'));
const waferEn = chartHtml(insertSourcedCharts(ch03.contentHtmlEn, 'ch03', 'en'));
for (const row of waferRows) {
  for (const cell of row) {
    assert.ok(waferZh.includes(cell) && waferEn.includes(cell), `晶圓出貨表要保留 ${cell}`);
  }
}
assert.ok(waferZh.includes(wafer.url) && waferEn.includes('Annual Silicon'), '晶圓圖要附上新聞稿網址與表格名稱');
assertSvgChartContract(waferZh, 'semi-wafer-shipments zh');
assertSvgChartContract(waferEn, 'semi-wafer-shipments en');
assert.deepEqual([...waferZh.matchAll(/<rect\b[^>]*data-year="(\d{4})"[^>]*><title>/g)].map(m => m[1]), ['2020', '2021', '2022', '2023', '2024', '2025'], '晶圓出貨 SVG 長條須涵蓋 2020–2025 且附 <title>');
assert.deepEqual([...waferEn.matchAll(/<circle\b[^>]*data-year="(\d{4})"[^>]*><title>/g)].map(m => m[1]), ['2020', '2021', '2022', '2023', '2024', '2025'], '晶圓營收 SVG 折線圓點須涵蓋 2020–2025 且附 <title>');
assert.ok(waferZh.includes('data-value="14713"') && waferZh.includes('data-value="13.8"'), '晶圓雙軸 SVG 須帶入面積與營收精確數值');
// 2025 年的列取自另一份文件，圖上要列出那份文件，且不能說成取自 Company Facts
assert.ok(waferZh.includes(wafer.extraUrl) && waferZh.includes('2020–2024 年：') && waferEn.includes('2025: SEMI release dated February 10, 2026'), '晶圓圖要分開寫兩份新聞稿');
assert.ok(waferZh.includes('不是晶圓直徑') && waferEn.includes('not wafer diameter'), '出貨面積不能被讀成晶圓直徑');

const ppeZh = chartHtml(insertSourcedCharts(ch01.contentHtml, 'ch01', 'zh'));
const ppeEn = chartHtml(insertSourcedCharts(ch01.contentHtmlEn, 'ch01', 'en'));
for (const row of ppeRows) {
  for (const cell of row) {
    assert.ok(ppeZh.includes(cell) && ppeEn.includes(cell), `台積電現金購置表要保留 ${cell}`);
  }
}
assert.ok(ppeZh.includes(ppe.url) && ppeEn.includes('PurchaseOfPropertyPlantAndEquipmentClassifiedAsInvestingActivities'), '台積電圖要附上 SEC JSON 路徑');
assertSvgChartContract(ppeZh, 'tsmc-ppe-purchases zh');
assertSvgChartContract(ppeEn, 'tsmc-ppe-purchases en');
assert.equal((ppeZh.match(/<rect\b[^>]*data-year="\d{4}"[^>]*><title>/g) || []).length, ppeRows.length, '台積電現金購置 SVG 須有 9 根帶 <title> 的年度長條');
assert.ok(ppeZh.includes('data-value="40561400000"') && ppeZh.includes('data-value="10309800000"'), '台積電購置 SVG 須保留 2025 最高與 2018 數值');
assert.ok(ppeZh.includes(ppe.extraUrl) && ppeZh.includes('2017–2024 年：') && ppeZh.includes('Company Facts 還沒有這一列') && ppeEn.includes('in the 20-F itself'), '2025 年的購置金額要註明取自 20-F 本文');
assert.ok(ppeZh.includes('台積電以新台幣編製報表。表上的美元是各年 20-F 依年底匯率做的方便換算，年與年的變化有一部分來自匯率。'), '中文圖底下要註明新台幣與年底匯率換算');
assert.ok(ppeEn.includes('convenience translations at each year-end exchange rate'), '英文圖底下要有同一句匯率說明');
assert.ok(ppeZh.indexOf('29,155,400,000') < ppeZh.indexOf('以新台幣編製報表'), '匯率說明要放在金額表後面');
assert.ok(!ppeZh.includes('29.76') && !ppeEn.includes('29.76'), '不混入另一套資本支出數字');

const untouched = insertSourcedCharts(ch16.contentHtml, 'ch16', 'zh');
assert.equal((untouched.match(/sourced-chart/g) || []).length, 0, '沒有可核對序列的章節不補圖');

function figureById(html, id) {
  const start = html.indexOf(`id="chart-${id}"`);
  assert.ok(start >= 0, `要找得到 ${id}`);
  const open = html.lastIndexOf('<figure', start);
  const end = html.indexOf('</figure>', start);
  return html.slice(open, end + '</figure>'.length);
}

for (const [html, before, after, id] of [
  [ch00.contentHtml, '誰負責什麼：半導體產業的分工', '旅程地圖', 'wsts-worldwide-billings'],
  [ch00.contentHtmlEn, 'Who does what: how the industry divides the work', 'Map of the journey', 'wsts-worldwide-billings'],
  [ch00.contentHtml, '價值鏈與 Foundry 2.0 條例總覽', '定量物理定律與 3D 製程視窗', 'wsts-region-billings'],
  [ch00.contentHtmlEn, 'Value Chain & Foundry 2.0 Clauses', 'Quantitative Governing Laws & 3D Process Windows', 'wsts-region-billings']
]) {
  const lang = html === ch00.contentHtml ? 'zh' : 'en';
  const rendered = insertSourcedCharts(html, 'ch00', lang);
  assert.equal((rendered.match(/class="sourced-chart"/g) || []).length, 2, '第 0 章要有兩張公開數據圖');
  const figure = figureById(rendered, id);
  assert.ok(rendered.indexOf(before) < rendered.indexOf(`chart-${id}`) && rendered.indexOf(`chart-${id}`) < rendered.indexOf(after), `${id} 要接在指定小標後面`);
  assert.ok(figure.includes(lang === 'zh' ? '公開數據' : 'Published data'), `${id} 要標成公開數據`);
  assert.ok(!figure.includes('未按比例'), `${id} 不使用示意圖徽章`);
}

const worldZh = figureById(insertSourcedCharts(ch00.contentHtml, 'ch00', 'zh'), 'wsts-worldwide-billings');
const worldEn = figureById(insertSourcedCharts(ch00.contentHtmlEn, 'ch00', 'en'), 'wsts-worldwide-billings');
assert.equal(wstsWorldwidePoints.length, 40, '全球帳單只收 1986 到 2025 共 40 個完整年度');
for (const point of wstsWorldwidePoints) {
  for (const field of [point.year, point.usdText]) {
    assert.ok(worldZh.includes(field) && worldEn.includes(field), `全球帳單收合原始表要保留 ${field}`);
  }
}
assert.ok(worldZh.includes('<svg class="sourced-svg-chart"') && worldEn.includes('<svg class="sourced-svg-chart"'), '全球帳單須以 SVG 圖表呈現');
assert.ok(worldZh.includes('<details class="sourced-table-details"') && worldEn.includes('<details class="sourced-table-details"'), '全球帳單原始表格須預設收合不浪費版面');
assert.ok(!/欄名\s*N|column\s*N|\bN(?:10|16|238|244)\b|<th[^>]*>(?:儲存格|Cell)<\/th>/i.test(worldZh + worldEn), '全球帳單不可直接暴露 N 欄或試算表儲存格座標（避免與製程節點混淆）');
assert.ok(worldZh.includes('https://www.wsts.org/67/Historical-Billings-Report'), '全球帳單要附上 WSTS 官方頁面');
assert.ok(worldZh.includes('WSTS-Historical-Billings-Report-Aug_2026.xlsx') && worldEn.includes('Monthly Data'), '全球帳單要附上試算表版本與工作表');
assert.ok(worldZh.includes('2026 年 8 月版') && worldEn.includes('Aug 2026 edition'), '全球帳單要寫明數字取自 2026 年 8 月版');
for (const figure of [
  worldZh,
  worldEn,
  figureById(insertSourcedCharts(ch00.contentHtml, 'ch00', 'zh'), 'wsts-region-billings'),
  figureById(insertSourcedCharts(ch00.contentHtmlEn, 'ch00', 'en'), 'wsts-region-billings')
]) {
  assert.ok(!figure.includes('esraCMS') && !/href="[^"]*\.xlsx"/.test(figure), 'WSTS 每月換檔，不可直連試算表檔案');
}
assert.equal((worldZh.match(/<rect\b[^>]*><title>/g) || []).length, 40, '全球帳單 SVG 圖表應繪製 40 個年度長條');
assert.ok(worldZh.includes('並非晶圓廠產能') && worldEn.includes('not fab capacity'), '帳單金額不能被讀成產能');
assert.ok(!worldZh.includes('<th scope="row">2026</th>') && !worldEn.includes('<th scope="row">2026</th>'), '不把不完整的 2026 年放進表');
assert.ok(!worldZh.includes('1043024817') && !worldZh.includes('1,043,024,817'), '不寫出 2026 年未完成的合計');
assert.ok(worldZh.includes('3MMA') && worldEn.includes('three-month moving average'), '要寫明沒有使用三個月移動平均');

const regionZh = figureById(insertSourcedCharts(ch00.contentHtml, 'ch00', 'zh'), 'wsts-region-billings');
const regionEn = figureById(insertSourcedCharts(ch00.contentHtmlEn, 'ch00', 'en'), 'wsts-region-billings');
const sumByYear = year => wstsRegionPoints.filter(point => point.year === year).reduce((sum, point) => sum + point.usdThousand, 0);
assert.equal(sumByYear('2024'), 630548606, '2024 四區相加要等於 2024 全球總額');
assert.equal(sumByYear('2025'), 795640305, '2025 四區相加要等於 2025 全球總額');
for (const point of wstsRegionPoints) {
  for (const field of [point.region, point.usdText]) {
    assert.ok(regionZh.includes(field) && regionEn.includes(field), `分區帳單收合原始表要保留 ${field}`);
  }
}
assert.ok(regionZh.includes('<svg class="sourced-svg-chart"') && regionEn.includes('<svg class="sourced-svg-chart"'), '分區帳單須以 SVG 比較圖呈現');
assert.ok(!/欄名\s*N|column\s*N|\bN(?:234|235|236|237|238|240|241|242|243|244)\b|<th[^>]*>(?:儲存格|Cell)<\/th>/i.test(regionZh + regionEn), '分區帳單不可暴露 N 欄或試算表儲存格座標');
assert.ok(regionZh.includes('非晶圓廠所在地') && regionEn.includes('not fab locations'), '分區是帳單地區');
assert.ok(!regionZh.includes('<th scope="row">2026</th>'), '分區表不收 2026');

function assertRd(chapter, id, before, after, beforeEn, afterEn, points, extra) {
  const zh = insertSourcedCharts(chapter.contentHtml, chapter.id, 'zh');
  const en = insertSourcedCharts(chapter.contentHtmlEn, chapter.id, 'en');
  assert.equal((zh.match(/class="sourced-chart"/g) || []).length, 1, `${chapter.id} 中文要有一張公開數據圖`);
  assert.equal((en.match(/class="sourced-chart"/g) || []).length, 1, `${chapter.id} 英文要有一張公開數據圖`);
  const figureZh = figureById(zh, id);
  const figureEn = figureById(en, id);
  assert.ok(zh.indexOf(before) < zh.indexOf(`chart-${id}`) && zh.indexOf(`chart-${id}`) < zh.indexOf(after), `${id} 要接在中文小標後面`);
  assert.ok(en.indexOf(beforeEn) < en.indexOf(`chart-${id}`) && en.indexOf(`chart-${id}`) < en.indexOf(afterEn), `${id} 要接在英文小標後面`);
  for (const point of points) {
    for (const cell of [point.end, point.valueText, point.filed, point.accn]) {
      assert.ok(figureZh.includes(cell) && figureEn.includes(cell), `${id} 要保留 ${cell}`);
    }
  }
  assert.ok(figureZh.includes('公開數據') && figureEn.includes('Published data'), `${id} 要標成公開數據`);
  assert.ok(!figureZh.includes('未按比例'), `${id} 不使用示意圖徽章`);
  assertSvgChartContract(figureZh, `${id} zh`);
  assertSvgChartContract(figureEn, `${id} en`);
  const barYearsZh = [...figureZh.matchAll(/<rect\b[^>]*data-year="(\d{4})"[^>]*><title>[^<]+<\/title>/g)].map(m => m[1]);
  const barYearsEn = [...figureEn.matchAll(/<rect\b[^>]*data-year="(\d{4})"[^>]*><title>[^<]+<\/title>/g)].map(m => m[1]);
  assert.deepEqual(barYearsZh, points.map(p => p.year), `${id} zh SVG 長條年份與 <title> 須與資料完全一致`);
  assert.deepEqual(barYearsEn, points.map(p => p.year), `${id} en SVG 長條年份與 <title> 須與資料完全一致`);
  for (const point of points) {
    assert.ok(figureZh.includes(`data-value="${point.value}"`) && figureEn.includes(`data-value="${point.value}"`), `${id} SVG 須帶入 data-value="${point.value}"`);
  }
  extra(figureZh, figureEn);
}

assertRd(ch04, 'asml-rd-expense', 'EUV：最先進的微影', '對準：每一層都要對得剛好', 'EUV: the most advanced lithography', 'Alignment: every layer must line up exactly', asmlRdPoints, (zh, en) => {
  assert.ok(zh.includes('https://data.sec.gov/api/xbrl/companyfacts/CIK0000937966.json') && en.includes('ResearchAndDevelopmentExpense'), 'ASML 圖要附上 SEC 路徑');
  assert.ok(zh.includes('€4.70B') && zh.includes('€590M'), 'ASML SVG 應格式化顯示歐元極值與首年值');
  assert.ok(zh.includes('不是一台 EUV 曝光機的售價') && en.includes('not the price of one EUV scanner'), '研發費用不能被讀成曝光機售價');
  assert.ok(zh.includes('2011 到 2013') && zh.includes('2014 只出現在該年自己的 20-F') && en.includes('2014 appears only in that year’s own 20-F') && en.includes('The row after 2014 is 2019'), '註腳要分開寫 2011 到 2013 的比較欄，以及 2014 只在當年 20-F');
  assert.ok(!zh.includes('2011 到 2014 是該年自己的 20-F') && !en.includes('2011 through 2014 are that year’s own 20-F'), '不能再把 2014 說成較晚 20-F 也有相同金額');
  assert.ok(zh.indexOf('2014-12-31') < zh.indexOf('2019-12-31'), '2014 的下一列是 2019');
  assert.ok(!zh.includes('2018-12-31') && !zh.includes('2016-12-31') && !zh.includes('2015-12-31') && !zh.includes('2017-12-31'), '不把沒有當年 20-F 列的年度放進 ASML 表');
});

assertRd(ch06, 'lam-rd-expense', '電漿：蝕刻的工具', '蝕刻要看哪些指標', 'Plasma: the etching tool', 'What to measure in etching', lamRdPoints, (zh, en) => {
  assert.ok(zh.includes('https://data.sec.gov/api/xbrl/companyfacts/CIK0000707549.json') && en.includes('LAM RESEARCH CORPORATION'), 'Lam 圖要附上 SEC 路徑');
  assert.ok(zh.includes('$2.38B') && zh.includes('$373M'), 'Lam SVG 應格式化顯示 2026 與 2011 年研發費用');
  assert.ok(zh.includes('會計年度在 6 月結束') && en.includes('fiscal year ends in June'), '要寫明 Lam 的會計年度在 6 月結束');
  assert.ok(zh.includes('不是一台蝕刻機的售價') && en.includes('not the price of one etch tool'), '研發費用不能被讀成蝕刻機售價');
});

assertRd(ch14, 'tsmc-rd-expense', '微縮不只靠製程', '成熟製程一樣重要', 'Scaling is not only about the process', 'Mature processes matter just as much', tsmcRdPoints, (zh, en) => {
  assert.ok(zh.includes('units.TWD') && en.includes('ResearchAndDevelopmentExpense.units.TWD'), '台積電研發費用要用新台幣列');
  assert.ok(zh.includes('NT$246B') && zh.includes('NT$80.7B'), '台積電研發費用 SVG 應格式化顯示新台幣極值');
  assert.ok(zh.includes('/Archives/edgar/data/1046179/000162828026025362/') && zh.includes('2017–2024 年：') && en.includes('consolidated income statement in the 20-F itself'), '2025 年的研發費用要註明取自 20-F 本文');
  assert.ok(zh.includes('不是某一奈米節點的成本') && en.includes('not the cost of one nanometer node'), '研發費用不能被讀成節點成本');
  assert.ok(!zh.includes('6,227,000,000') && !en.includes('6,227,000,000'), '不混入 20-F 的美元方便換算');
  assert.ok(!zh.includes('<th scope="row">2016-12-31</th>'), '不把只有比較欄的 2016 年放進表');
});

assertRd(ch05, 'amat-rd-expense', '為什麼需要薄膜', '熱氧化：讓矽自己長出氧化層', 'Why thin films are needed', 'Thermal oxidation: letting silicon grow its own oxide', amatRdPoints, (zh, en) => {
  assert.ok(zh.includes('https://data.sec.gov/api/xbrl/companyfacts/CIK0000006951.json') && en.includes('APPLIED MATERIALS INC /DE'), 'Applied Materials 圖要附上 SEC 路徑');
  assert.ok(zh.includes('$3.57B') && zh.includes('$1.12B'), 'Applied Materials SVG 應格式化顯示 2025 與 2011 年研發費用');
  assert.ok(zh.includes('不是一台 CVD、PVD 或 ALD 機台的售價') && en.includes('not the price of one CVD, PVD, or ALD tool'), '研發費用不能被讀成機台售價');
  assert.ok(zh.includes('會計年度在 10 月結束') && en.includes('fiscal year ends in October'), '要寫明 Applied Materials 的會計年度在 10 月結束');
  assert.ok(zh.includes('1,774,000,000') && zh.includes('1,781,000,000') && en.includes('2,022,000,000'), '註腳要寫出 2017 與 2018 兩套不一致的金額');
  assert.ok(!zh.includes('<th scope="row">2017-10-29</th>') && !zh.includes('<th scope="row">2018-10-28</th>') && !zh.includes('<th scope="row">2009-10-25</th>'), '不一致的年度不放進 Applied Materials 表');
  assert.ok(zh.indexOf('2016-10-30') < zh.indexOf('2019-10-27'), '2016 的下一列是 2019');
});

assertRd(ch07, 'axcelis-rd-expense', '佈植機怎麼運作', '兩個最重要的參數', 'How an implanter works', 'The two most important parameters', axcelisRdPoints, (zh, en) => {
  assert.ok(zh.includes('https://data.sec.gov/api/xbrl/companyfacts/CIK0001113232.json') && en.includes('AXCELIS TECHNOLOGIES INC'), 'Axcelis 圖要附上 SEC 路徑');
  assert.ok(zh.includes('$109M') && zh.includes('$47.2M') && zh.includes('$32.6M'), 'Axcelis SVG 應格式化顯示 2025、2011 與 2015 年研發費用');
  assert.ok(zh.includes('不是一台離子佈植機的售價') && en.includes('not the price of one ion implanter'), '研發費用不能被讀成佈植機售價');
  assert.ok(zh.includes('33,533,000') && zh.includes('0001047469-15-002063') && en.includes('10-K/A'), '註腳要寫出 2014 年 10-K/A 的金額與 accession');
  assert.ok(!zh.includes('<th scope="row">2014-12-31</th>'), '2014 年不放進 Axcelis 表');
  assert.ok(zh.indexOf('2013-12-31') < zh.indexOf('2015-12-31'), '2013 的下一列是 2015');
});

assertRd(ch13, 'micron-contract-revenue', '記憶體和邏輯晶片有什麼不同', 'DRAM：一個電晶體加一個電容', 'How memory differs from logic', 'DRAM: one transistor and one capacitor', micronRevenuePoints, (zh, en) => {
  assert.ok(zh.includes('https://data.sec.gov/api/xbrl/companyfacts/CIK0000723125.json') && en.includes('RevenueFromContractWithCustomerExcludingAssessedTax'), 'Micron 圖要附上 SEC 路徑');
  assert.ok(zh.includes('$133B') && zh.includes('$23.4B') && zh.includes('$15.5B'), 'Micron SVG 應格式化顯示 2026、2019 與 2023 會計年度收入');
  assert.ok(zh.includes('不是單列 DRAM') && en.includes('not DRAM alone'), '合併收入不能被讀成單列 DRAM');
  assert.ok(zh.includes('2018-08-31') && zh.includes('2026-09-03') && en.includes('late August or early September'), '表上要有期初與期末，並寫明會計年度不是日曆年底');
  assert.ok(!zh.includes('6,056,000,000') && !zh.includes('4,870,000,000'), '不把標成 FY 的季度金額放進 Micron 表');
  assert.ok(!zh.includes('<th scope="row">2017-09-01</th>'), '不把只有比較欄的 2018 會計年度放進表');
});

assertRd(ch15, 'kla-rd-expense', '量測與檢測不一樣', '常見的量測', 'Metrology and inspection are not the same', 'Common measurements', klaRdPoints, (zh, en) => {
  assert.ok(zh.includes('https://data.sec.gov/api/xbrl/companyfacts/CIK0000319201.json') && en.includes('KLA Corporation'), 'KLA 圖要附上 SEC 路徑');
  assert.ok(zh.includes('$1.53B') && zh.includes('$386M'), 'KLA SVG 應格式化顯示 2026 與 2011 會計年度研發費用');
  assert.ok(zh.includes('不是一台量測機或檢測機的售價') && en.includes('not the price of one metrology or inspection tool'), '研發費用不能被讀成量測機售價');
  assert.ok(zh.includes('會計年度在 6 月 30 日結束') && en.includes('fiscal year ends on 30 June'), '要寫明 KLA 的會計年度在 6 月 30 日結束');
  assert.ok(zh.includes('526,870,000') && zh.includes('526,688,000') && en.includes('608,531,000'), '註腳要寫出 2017 與 2018 兩套不一致的金額');
  assert.ok(!zh.includes('<th scope="row">2017-06-30</th>') && !zh.includes('<th scope="row">2018-06-30</th>'), '不一致的年度不放進 KLA 表');
  assert.ok(zh.indexOf('2016-06-30') < zh.indexOf('2019-06-30'), '2016 的下一列是 2019');
});

assertRd(ch08, 'entg-rd-expense', 'CMP 怎麼運作', 'CMP 用在哪裡', 'How CMP works', 'Where CMP is used', entgRdPoints, (zh, en) => {
  assert.ok(zh.includes('https://data.sec.gov/api/xbrl/companyfacts/CIK0001101302.json') && en.includes('Entegris, Inc.'), 'Entegris 圖要附上 SEC 路徑');
  assert.ok(zh.includes('$329M') && zh.includes('$48.0M'), 'Entegris SVG 應格式化顯示 2025 與 2011 年研發費用');
  assert.ok(zh.includes('不是一片研磨墊或研磨液的價格') && en.includes('not the price of one polishing pad or of slurry'), '研發費用不能被讀成研磨墊或研磨液的價格');
  assert.ok(zh.includes('沒有拆成 CMP') && en.includes('not a CMP segment'), '要寫明這是整家公司，不是 CMP 部門');
  assert.ok(zh.includes('277,313,000') && zh.includes('277,300,000') && zh.includes('316,111,000') && en.includes('316,100,000'), '註腳要寫出 2023 與 2024 兩套不一致的金額');
  assert.ok(zh.includes('0001101302-24-000009') && en.includes('0001101302-26-000012'), '註腳要寫出不一致年度的 accession');
  assert.ok(!zh.includes('<th scope="row">2023-12-31</th>') && !zh.includes('<th scope="row">2024-12-31</th>'), '不一致的年度不放進 Entegris 表');
  assert.ok(zh.indexOf('2022-12-31') < zh.indexOf('2025-12-31'), '2022 的下一列是 2025');
});

assertRd(ch09, 'acmr-rd-expense', '怎麼洗', 'Q-Time：清洗的效果會過期', 'How wafers are cleaned', 'Q-time: a clean surface has an expiration date', acmrRdPoints, (zh, en) => {
  assert.ok(zh.includes('https://data.sec.gov/api/xbrl/companyfacts/CIK0001680062.json') && en.includes('ACM Research, Inc.'), 'ACM Research 圖要附上 SEC 路徑');
  assert.ok(zh.includes('$145M') && zh.includes('$5.1M'), 'ACM Research SVG 應格式化顯示 2025 與 2017 年研發費用');
  assert.ok(zh.includes('不是一台清洗機的售價') && en.includes('not the price of one cleaning tool'), '研發費用不能被讀成清洗機售價');
  assert.ok(zh.includes('濕式清洗、電鍍與先進封裝') && en.includes('wet cleaning, plating, and advanced packaging'), '要寫明業務不只有清洗');
  assert.ok(zh.includes('3,259,000') && zh.includes('0001654954-18-002950') && en.includes('fy 2017'), '註腳要寫出 2016 年比較欄的金額與 accession');
  assert.ok(!zh.includes('<th scope="row">2016-12-31</th>'), '2016 年不放進 ACM Research 表');
  assert.ok(zh.indexOf('2017-12-31') < zh.indexOf('2018-12-31'), '表從 2017 年那份 10-K 起算');
});

assertRd(ch19, 'formfactor-rd-expense', 'CP：一顆一顆測', '測試也是成本', 'CP: testing die by die', 'Testing costs money too', formfactorRdPoints, (zh, en) => {
  assert.ok(zh.includes('https://data.sec.gov/api/xbrl/companyfacts/CIK0001039399.json') && en.includes('FormFactor, Inc.'), 'FormFactor 圖要附上 SEC 路徑');
  assert.ok(zh.includes('$122M') && zh.includes('$43.5M') && zh.includes('$40.1M'), 'FormFactor SVG 應格式化顯示 2024、2011 與 2012 年研發費用');
  assert.ok(zh.includes('不是一張探針卡的售價') && en.includes('not the price of one probe card'), '研發費用不能被讀成探針卡售價');
  assert.ok(zh.includes('不是每一年的 12 月 31 日') && en.includes('not 31 December in every year'), '要寫明期末不一定是 12 月 31 日');
  assert.ok(zh.includes('2012-12-29') && zh.includes('2025-12-27') && en.includes('about 90 days'), '表上要有不是 12 月 31 日的期末，並排除標成 FY 的季度數');
  assert.ok(!zh.includes('10,683,000'), '不把標成 FY 的季度金額放進 FormFactor 表');
});

assertRd(ch20, 'amkor-rd-expense', '為什麼要封裝', '傳統封裝的流程', 'Why chips need packages', 'The traditional packaging flow', amkorRdPoints, (zh, en) => {
  assert.ok(zh.includes('https://data.sec.gov/api/xbrl/companyfacts/CIK0001047127.json') && en.includes('AMKOR TECHNOLOGY, INC.'), 'Amkor 圖要附上 SEC 路徑');
  assert.ok(zh.includes('$177M') && zh.includes('$47.5M'), 'Amkor SVG 應格式化顯示 2023 與 2010 年研發費用');
  assert.ok(zh.includes('不是一顆封裝的價格') && en.includes('not the price of one package'), '研發費用不能被讀成封裝價格');
  assert.ok(zh.includes('委外封裝與測試') && en.includes('combines packaging and test'), '要寫明數字含封裝與測試');
  assert.ok(zh.includes('117,206,000') && zh.includes('117,210,000') && zh.includes('166,614,000') && en.includes('166,627,000'), '註腳要寫出 2016 與 2017 兩套不一致的金額');
  assert.ok(zh.includes('0001047127-17-000011') && en.includes('0001047127-20-000006'), '註腳要寫出不一致年度的 accession');
  assert.ok(!zh.includes('<th scope="row">2016-12-31</th>') && !zh.includes('<th scope="row">2017-12-31</th>'), '不一致的年度不放進 Amkor 表');
  assert.ok(zh.indexOf('2015-12-31') < zh.indexOf('2018-12-31'), '2015 的下一列是 2018');
});

assertRd(ch22, 'teradyne-rd-expense', '最終測試', '預燒：提早篩掉體質不好的晶片', 'Final test', 'Burn-in: weeding out weak chips early', teradyneRdPoints, (zh, en) => {
  assert.ok(zh.includes('https://data.sec.gov/api/xbrl/companyfacts/CIK0000097210.json') && en.includes('TERADYNE, INC.'), 'Teradyne 圖要附上 SEC 路徑');
  assert.ok(zh.includes('ResearchAndDevelopmentExpenseExcludingAcquiredInProcessCost.units.USD'), 'Teradyne 圖要附上精確 XBRL 路徑');
  assert.ok(zh.includes('$505M') && zh.includes('$264M'), 'Teradyne SVG 應格式化顯示 2025 與 2013 年研發費用');
  assert.ok(zh.includes('不是單一測試機或分類機的售價') && en.includes('not the price of one tester or handler'), '研發費用不能被讀成測試機售價');
  assert.ok(zh.includes('291,025,000') && zh.includes('292,159,000') && zh.includes('305,665,000') && en.includes('307,305,000'), '註腳要寫出 2016 與 2017 兩套不一致的金額');
  assert.ok(zh.includes('0001193125-17-064638') && en.includes('0001193125-20-058676'), '註腳要寫出不一致年度的 accession');
  assert.ok(!zh.includes('<th scope="row">2016-12-31</th>') && !zh.includes('<th scope="row">2017-12-31</th>'), '不一致的年度不放進 Teradyne 表');
  assert.ok(zh.indexOf('2015-12-31') < zh.indexOf('2018-12-31'), '2015 的下一列是 2018');
});

assertRd(ch23, 'cadence-rd-expense', '數據與智慧製造', '智慧製造 CIM 與相關 SEMI 通訊標準', 'Data and smart manufacturing', 'Smart Fab CIM & Related SEMI Standards', cadenceRdExpensePoints, (zh, en) => {
  assert.ok(zh.includes('https://data.sec.gov/api/xbrl/companyfacts/CIK0000813672.json') && en.includes('Cadence Design Systems, Inc.'), 'Cadence 圖要附上 SEC 路徑');
  assert.ok(zh.includes('ResearchAndDevelopmentExpenseSoftwareExcludingAcquiredInProcessCost.units.USD'), 'Cadence 圖要附上精確 XBRL 路徑');
  assert.ok(zh.includes('$1.77B') && zh.includes('$376M'), 'Cadence SVG 應格式化顯示 FY2025 與 FY2010 年研發費用');
  assert.ok(zh.includes('並非晶圓廠製造執行系統（MES）廠商營收') && en.includes('not fab MES vendor revenue'), 'EDA 研發費用不能被誤讀成 MES 營收或授權價格');
  assert.ok(zh.includes('2010-01-03') && zh.includes('2015-01-03') && zh.includes('2022-01-01') && en.includes('52/53-week fiscal calendar'), 'Cadence 表須保留期初與期末並說明 52/53 週會計年度');
  assert.ok(zh.includes('354,703,000') && en.includes('Fiscal 2009'), '註腳要寫出未納入之 FY2009 比較欄金額');
  assert.ok(!zh.includes('<th scope="row">2010-01-02</th>'), 'FY2009 不放進 Cadence 表');
});

// 圖放在該節最後：圖之後到下一個 h2 之前只剩段尾分隔線，讀者先讀到正文
const chapters = { ch00, ch01, ch03, ch04, ch05, ch06, ch07, ch08, ch09, ch13, ch14, ch15, ch19, ch20, ch22, ch23 };
const expectedGaps = {
  'asml-rd-expense': ['2015–2018'],
  'amat-rd-expense': ['2017–2018'],
  'axcelis-rd-expense': ['2014'],
  'kla-rd-expense': ['2017–2018'],
  'entg-rd-expense': ['2023–2024'],
  'amkor-rd-expense': ['2016–2017'],
  'teradyne-rd-expense': ['2016–2017']
};
const forbiddenVendors = ['ZW1lbW9yeQ==', 'c3lub3BzeXM='].map(b => Buffer.from(b, 'base64').toString());

for (const chart of SOURCED_CHARTS) {
  for (const [lang, key] of [['zh', 'contentHtml'], ['en', 'contentHtmlEn']]) {
    const source = chapters[chart.chapterId][key];
    const html = insertSourcedCharts(source, chart.chapterId, lang);
    const figure = figureById(html, chart.id);
    assertSvgChartContract(figure, `${chart.id} ${lang}`);
    for (const bad of forbiddenVendors) {
      assert.ok(!figure.toLowerCase().includes(bad), `${chart.id} ${lang} 不可含禁用廠商名稱`);
    }
    const rest = html.slice(html.indexOf(figure) + figure.length);
    assert.match(rest, /^\s*(?:<hr\b[^>]*>\s*)?(?:<h2\b|$)/, `${chart.id} ${lang} 要放在該節最後，後面不能還有正文`);
    assert.equal(html.replace(/<figure class="sourced-chart"[\s\S]*?<\/figure>/g, ''), source, `${chart.id} ${lang} 插圖不能改動正文`);

    // SVG 長條的年份不連續時，要在缺口處標出缺的年份；連續的不標
    const years = [...figure.matchAll(/<rect\b[^>]*data-year="(\d{4})"/g)].map(m => Number(m[1]));
    const missing = years.flatMap((year, i) => {
      const from = years[i - 1] + 1;
      return i && year > from ? [from === year - 1 ? `${from}` : `${from}–${year - 1}`] : [];
    });
    const actualGaps = [...figure.matchAll(/class="sourced-gap-marker" data-gap="(\d{4}(?:–\d{4})?)"/g)].map(m => m[1]);
    assert.deepEqual(actualGaps, missing, `${chart.id} ${lang} SVG 須於缺口處標出缺的年份`);
    assert.deepEqual(actualGaps, expectedGaps[chart.id] || [], `${chart.id} ${lang} 缺口清單須與鎖定範圍一致`);
  }
}

// 長條長度要與數值成正比，寬版與手機窄版都要（4.2.0 改用 SVG 後沒有檢查，座標算錯也會全綠）
const series = {
  'semi-wafer-shipments': waferRows.map(row => Number(row[1].replace(/,/g, ''))),
  'tsmc-ppe-purchases': ppeRows.map(row => Number(row[1].replace(/,/g, ''))),
  'wsts-worldwide-billings': wstsWorldwidePoints.map(p => p.usdThousand),
  'wsts-region-billings': ['Asia Pacific', 'Americas', 'Europe', 'Japan'].flatMap(region => ['2024', '2025'].map(year => wstsRegionPoints.find(p => p.region === region && p.year === year).usdThousand)),
  'asml-rd-expense': asmlRdPoints, 'lam-rd-expense': lamRdPoints, 'tsmc-rd-expense': tsmcRdPoints, 'amat-rd-expense': amatRdPoints,
  'axcelis-rd-expense': axcelisRdPoints, 'micron-contract-revenue': micronRevenuePoints, 'kla-rd-expense': klaRdPoints, 'entg-rd-expense': entgRdPoints,
  'acmr-rd-expense': acmrRdPoints, 'formfactor-rd-expense': formfactorRdPoints, 'amkor-rd-expense': amkorRdPoints, 'teradyne-rd-expense': teradyneRdPoints,
  'cadence-rd-expense': cadenceRdExpensePoints
};
for (const chart of SOURCED_CHARTS) {
  const values = series[chart.id].map(point => point.value ?? point);
  const side = chart.id === 'wsts-region-billings' ? 'width' : 'height';
  const svgs = chart.render('zh').match(/<svg class="sourced-svg-chart[\s\S]*?<\/svg>/g);
  assert.equal(svgs.length, 2, `${chart.id} 要有寬版與手機窄版`);
  svgs.forEach((svg, i) => {
    const label = `${chart.id} ${i ? '窄版' : '寬版'}`;
    const bars = [...svg.matchAll(/<rect [^>]*?><title>|<title>[^<]*<\/title><rect x[^>]*?\/><\/g>/g)]
      .map(m => Number(m[0].match(new RegExp(` ${side}="([\\d.]+)"`))[1]));
    assert.equal(bars.length, values.length, `${label} 長條數須等於資料筆數`);
    const top = Math.max(...values);
    const scale = Math.max(...bars) / top;
    bars.forEach((len, n) => assert.ok(Math.abs(len - values[n] * scale) < 0.3, `${label} 第 ${n + 1} 根長 ${len}，依數值應為 ${(values[n] * scale).toFixed(1)}`));
  });
}

console.log('[PASS] 全站 17 張公開數據圖皆完成出版級 SVG 化（含 ch22 Teradyne 與 ch23 Cadence），保留原始數據表、年份缺口標記與放置契約');
