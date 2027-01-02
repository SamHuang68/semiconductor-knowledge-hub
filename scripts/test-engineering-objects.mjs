import assert from 'node:assert/strict';
import { mountEngineeringObject } from '../engineering-objects.js';

class MockElement {
  constructor(tag = 'div', ownerDocument = { activeElement: null }) {
    this.ownerDocument = ownerDocument;
    this.tagName = tag.toUpperCase();
    this.children = [];
    this._listeners = {};
    this._attrs = {};
    this._html = '';
  }
  setAttribute(k, v) { this._attrs[k] = String(v); }
  getAttribute(k) { return this._attrs[k] || null; }
  get id() { return this.getAttribute('id') || ''; }
  get dataset() {
    return Object.fromEntries(Object.entries(this._attrs)
      .filter(([name]) => name.startsWith('data-'))
      .map(([name, value]) => [name.slice(5).replace(/-([a-z])/g, (_, letter) => letter.toUpperCase()), value]));
  }
  focus() { this.ownerDocument.activeElement = this; }
  addEventListener(evt, fn) {
    if (!this._listeners[evt]) this._listeners[evt] = [];
    this._listeners[evt].push(fn);
  }
  removeEventListener(evt, fn) {
    this._listeners[evt] = (this._listeners[evt] || []).filter(entry => entry !== fn);
  }
  dispatchEvent(evt) {
    evt.target ||= this;
    evt.preventDefault ||= function () { this.defaultPrevented = true; };
    const list = [...(this._listeners[evt.type] || [])];
    for (const fn of list) fn(evt);
  }
  set innerHTML(val) {
    this._html = val;
    // Re-render removes the focused old control; newly parsed controls share its document.
    if (this.children.includes(this.ownerDocument.activeElement)) this.ownerDocument.activeElement = null;
    this.children = [];
    // 解析真實控制項屬性；data-* 與 id 各自可選，不要求兩者同時存在。
    for (const match of val.matchAll(/<(button|input|rect|g|circle)\b([^>]*)>/gi)) {
      const element = new MockElement(match[1], this.ownerDocument);
      for (const attr of match[2].matchAll(/([\w:-]+)="([^"]*)"/g)) element.setAttribute(attr[1], attr[2]);
      element.className = element.getAttribute('class') || '';
      element.value = element.getAttribute('value') || '';
      if (element.getAttribute('id') || Object.keys(element._attrs).some(name => name.startsWith('data-'))) this.children.push(element);
    }
  }
  get innerHTML() { return this._html; }
  querySelectorAll(sel) {
    if (sel.startsWith('.')) return this.children.filter(element => element.className.split(/\s+/).includes(sel.slice(1)));
    if (sel.includes('[data-')) {
      const attrMatch = sel.match(/\[(data-[a-z-]+)(?:="([^"]*)")?\]/);
      if (attrMatch) {
        return this.children.filter(c => c.getAttribute(attrMatch[1]) !== null
          && (attrMatch[2] === undefined || c.getAttribute(attrMatch[1]) === attrMatch[2]));
      }
    }
    return [];
  }
  querySelector(sel) {
    if (sel.startsWith('#')) {
      const id = sel.slice(1);
      return this.children.find(c => c.getAttribute('id') === id) || null;
    }
    return this.querySelectorAll(sel)[0] || null;
  }
}

console.log('--- 測試 1: Ch 04 微影模型切換 ---');
const c4 = new MockElement();
await mountEngineeringObject('ch04', c4, 'zh');
assert.ok(c4.innerHTML.includes('DUV 浸潤式'), '預設應有浸潤式');
const naMax = () => c4.innerHTML.match(/id="ch04NA"[^>]* max="([\d.]+)"/)[1];
assert.equal(naMax(), '1.35', '浸潤式 NA 上限');
c4.children.find(c => c.getAttribute('data-mode') === 'dry').dispatchEvent({ type: 'click' });
assert.equal(naMax(), '0.93', '乾式 NA 不可能超過 1');
// 模擬點擊 EUV Tab
const euvBtn = c4.children.find(c => c.getAttribute('data-mode') === 'euv');
assert.ok(euvBtn, '必要控制項不存在：euvBtn');
{
  euvBtn.dispatchEvent({ type: 'click' });
  assert.ok(c4.innerHTML.includes('13.5 nm'), '點擊 EUV 後應更新波長為 13.5nm');
}
console.log('[PASS] Ch 04 微影模型互動切換正常');

console.log('--- 測試 2: Ch 05 薄膜 ALD 循環單步前進與 CVD 動力學 ---');
const c5 = new MockElement();
await mountEngineeringObject('ch05', c5, 'zh');
assert.ok(c5.innerHTML.includes('ALD 四步自限循環'), '預設應展示 ALD 模式');
assert.match(c5.innerHTML, /已完成循環數：\s*<strong>0<\/strong>/, 'ALD 還沒跑就不可算成一個循環');
const nextBtn = c5.querySelector('#aldNextBtn');
assert.ok(nextBtn, '應存在 aldNextBtn');
nextBtn.dispatchEvent({ type: 'click' });
assert.ok(c5.innerHTML.includes('步驟 2'), '單步前進後應推進至步驟 2');
nextBtn.dispatchEvent({ type: 'click' });
assert.ok(c5.innerHTML.includes('步驟 3'), '單步前進後應推進至步驟 3');
nextBtn.dispatchEvent({ type: 'click' });
assert.match(c5.innerHTML, /已完成循環數：\s*<strong>1<\/strong>/, '走到步驟 4 才算完成一個循環');
const cvdBtn = c5.children.find(c => c.getAttribute('data-tab') === 'cvd');
assert.ok(cvdBtn, '必要控制項不存在：cvdBtn');
{
  cvdBtn.dispatchEvent({ type: 'click' });
  assert.ok(c5.innerHTML.includes('階梯覆蓋率') || c5.innerHTML.includes('Step Coverage') || c5.innerHTML.includes('Overhang'), '點擊 CVD 後應展示階梯覆蓋率與阿瑞尼斯動力學');
}
console.log('[PASS] Ch 05 薄膜 ALD 與 CVD 動力學模型正常');

console.log('--- 測試 3: Ch 06 蝕刻模型切換 ---');
const c6 = new MockElement();
await mountEngineeringObject('ch06', c6, 'zh');
assert.ok(c6.innerHTML.includes('ICP'), '預設應展示 ICP 腔體');
console.log('[PASS] Ch 06 蝕刻腔體模型正常');

console.log('--- 測試 4: Ch 12 電晶體演進切換 ---');
const c12 = new MockElement();
await mountEngineeringObject('ch12', c12, 'zh');
assert.ok(c12.innerHTML.includes('FinFET'), '預設應展示 FinFET');
assert.ok(c12.innerHTML.includes('Weff') || c12.innerHTML.includes('等效通道') || c12.innerHTML.includes('H_fin'), '應展示 FinFET 等效通道寬度物理方程式');
const gaaBtn = c12.children.find(c => c.getAttribute('data-gen') === 'gaa');
assert.ok(gaaBtn, '必要控制項不存在：gaaBtn');
{
  gaaBtn.dispatchEvent({ type: 'click' });
  assert.ok(c12.innerHTML.includes('GAA 360°'), '點擊 GAA 後應展示 GAA 全環繞');
  assert.ok(c12.innerHTML.includes('奈米片') || c12.innerHTML.includes('Weff'), '點擊 GAA 後應展示多層奈米片與次臨界擺幅物理');
}
console.log('[PASS] Ch 12 電晶體 3D 等角演進模型正常');

console.log('--- 測試 5: Ch 07 離子佈植模型切換 ---');
const c7 = new MockElement();
await mountEngineeringObject('ch07', c7, 'zh');
assert.ok(c7.innerHTML.includes('分析磁鐵'), '預設應展示光路與磁鐵');
const annealBtn = c7.children.find(c => c.getAttribute('data-tab') === 'anneal');
assert.ok(annealBtn, '必要控制項不存在：annealBtn');
{
  annealBtn.dispatchEvent({ type: 'click' });
  assert.ok(c7.innerHTML.includes('RTA 活化示例'), '點擊退火後應展示已核可的 RTA 教學示例');
  assert.ok(c7.innerHTML.includes('晶格退火與活化示意'), '退火頁應保留對應圖面');
  assert.ok(c7.innerHTML.includes('教學示例，非活化率保證。'), '退火頁應明列未校準活化率限制');
}
console.log('[PASS] Ch 07 離子佈植與退火模型正常');

console.log('--- 測試 6: Ch 08 CMP 運動學與缺陷模型切換 ---');
const c8 = new MockElement();
await mountEngineeringObject('ch08', c8, 'zh');
assert.ok(c8.innerHTML.includes('Preston 方程'), '預設應展示運動學與 Preston');
const defectBtn = c8.children.find(c => c.getAttribute('data-tab') === 'defects');
assert.ok(defectBtn, '必要控制項不存在：defectBtn');
{
  defectBtn.dispatchEvent({ type: 'click' });
  assert.ok(c8.innerHTML.includes('假圖形填補'), '點擊缺陷後應展示假圖形填補');
}
console.log('[PASS] Ch 08 CMP 平坦化模型正常');

console.log('--- 測試 7: Ch 10 金屬化雙鑲嵌單步前進 ---');
const c10 = new MockElement();
await mountEngineeringObject('ch10', c10, 'zh');
// 2.14.0：Dual Damascene 原誤譯為「雙載子鑲嵌」（雙載子是 bipolar 的譯名），Sam 核可改為正文用的「雙鑲嵌」
assert.ok(c10.innerHTML.includes('雙鑲嵌'), '預設應展示雙鑲嵌');
assert.ok(!c10.innerHTML.includes('雙載子鑲嵌'), '不得再出現誤譯「雙載子鑲嵌」');
const damaNext = c10.querySelector('#damaNextBtn');
if (damaNext) {
  damaNext.dispatchEvent({ type: 'click' });
  assert.ok(c10.innerHTML.includes('2 / 6'), '單步前進後應顯示步驟 2');
}
console.log('[PASS] Ch 10 金屬化雙鑲嵌模型正常');

console.log('--- 測試 8: Ch 21 先進封裝 CoWoS 與 SoIC 切換 ---');
const c21 = new MockElement();
await mountEngineeringObject('ch21', c21, 'zh');
assert.ok(c21.innerHTML.includes('CoWoS'), '預設應展示 CoWoS');
const soicBtn = c21.children.find(c => c.getAttribute('data-tab') === 'soic');
assert.ok(soicBtn, '必要控制項不存在：soicBtn');
{
  soicBtn.dispatchEvent({ type: 'click' });
  assert.ok(c21.innerHTML.includes('無凸塊混合鍵合'), '點擊 SoIC 後應展示混合鍵合');
}
console.log('[PASS] Ch 21 先進封裝架構模型正常');

console.log('--- 測試 9: Ch 03 柴氏長晶與切片模型切換 ---');
const c3 = new MockElement();
await mountEngineeringObject('ch03', c3, 'zh');
assert.ok(c3.innerHTML.includes('柴氏長晶爐'), '預設應展示 CZ 長晶爐');
assert.ok(c3.innerHTML.includes('Voronkov') || c3.innerHTML.includes('V/G'), '應展示 Voronkov 連續物理準則');
const sawBtn = c3.children.find(c => c.getAttribute('data-tab') === 'saw');
assert.ok(sawBtn, '必要控制項不存在：sawBtn');
{
  sawBtn.dispatchEvent({ type: 'click' });
  assert.ok(c3.innerHTML.includes('金剛石線鋸（40 m/s 示例）'), '點擊線鋸後應展示已核可的金剛石線鋸示例');
}
console.log('[PASS] Ch 03 柴氏長晶與切片拋光模型正常');

console.log('--- 測試 10: Ch 09 清洗與兆聲波模型切換 ---');
const c9 = new MockElement();
await mountEngineeringObject('ch09', c9, 'zh');
assert.ok(c9.innerHTML.includes('SC-1'), '預設應展示 RCA-1 清洗');
const megaBtn = c9.children.find(c => c.getAttribute('data-tab') === 'megasonic');
assert.ok(megaBtn, '必要控制項不存在：megaBtn');
{
  megaBtn.dispatchEvent({ type: 'click' });
  assert.ok(c9.innerHTML.includes('兆聲波'), '點擊兆聲波後應展示音流與邊界層');
  assert.ok(c9.innerHTML.includes('δ_ac') || c9.innerHTML.includes('邊界層') || c9.innerHTML.includes('F_drag'), '點擊兆聲波後應展示聲學邊界層與剪切剝離力物理模型');
}
// 3.6.0：微粒要在兆聲波頻段再加上 SC-1 才脫附；只有聲流時帶不走，也不再顯示算出來的清除率
{
  const pick = value => c9.querySelector(`[data-chem="${value}"]`).dispatchEvent({ type: 'click' });
  assert.ok(c9.innerHTML.includes('SC-1 鬆開接觸面'), '預設有 SC-1 輔助，微粒應脫附');
  assert.ok(c9.innerHTML.includes('清除率（PRE）須實測'), '須寫明清除率不由模型計算');
  pick('off');
  assert.match(c9.innerHTML, /data-chem="off" aria-pressed="true"/, '按鈕狀態須跟著目前選擇');
  assert.ok(c9.innerHTML.includes('單靠聲流帶不走微粒') && !c9.innerHTML.includes('SC-1 鬆開接觸面'), '只有聲流時微粒應留在表面');
  pick('on');
  assert.ok(c9.innerHTML.includes('SC-1 鬆開接觸面'), '切回 SC-1 輔助應恢復脫附');
}
console.log('[PASS] Ch 09 RCA 清洗與兆聲波模型正常');

console.log('--- 測試 11: Ch 11 CMOS 完整整合步進流程 ---');
const c11 = new MockElement();
await mountEngineeringObject('ch11', c11, 'zh');
assert.ok(c11.innerHTML.includes('工步 1 / 6'), '預設應展示步驟 1 STI');
const cmosNext = c11.querySelector('[data-action="next"]');
if (cmosNext) {
  cmosNext.dispatchEvent({ type: 'click' });
  assert.ok(c11.innerHTML.includes('工步 2 / 6'), '單步前進後應展示工步 2 雙井');
}
console.log('[PASS] Ch 11 CMOS 完整流程步進模型正常');

console.log('--- 測試 12: Ch 13 記憶體 DRAM 與 3D NAND 切換 ---');
const c13 = new MockElement();
await mountEngineeringObject('ch13', c13, 'zh');
assert.ok(c13.innerHTML.includes('DRAM 圓柱') || c13.innerHTML.includes('tREFI'), '預設應展示 DRAM 1T1C 與電荷保持動力學');
assert.ok(c13.innerHTML.includes('fF') || c13.innerHTML.includes('fA'), '應包含電容值與接面漏電流計算');
const nandBtn = c13.children.find(c => c.getAttribute('data-tab') === 'nand');
assert.ok(nandBtn, '必要控制項不存在：nandBtn');
{
  nandBtn.dispatchEvent({ type: 'click' });
  assert.ok(c13.innerHTML.includes('層交替堆疊') || c13.innerHTML.includes('HAR 垂直通道孔'), '點擊 NAND 後應展示 3D NAND 階梯與 HAR');
}
console.log('[PASS] Ch 13 記憶體 DRAM / 3D NAND / HBM 模型正常');

console.log('--- 測試 13: Ch 15 CD-SEM 與光學檢測切換 ---');
const c15 = new MockElement();
await mountEngineeringObject('ch15', c15, 'zh');
assert.ok(c15.innerHTML.includes('二次電子'), '預設應展示 CD-SEM 二次電子');
assert.ok(c15.innerHTML.includes('Bottom CD') || c15.innerHTML.includes('LWR') || c15.innerHTML.includes('1/cos'), '應展示 1/cosθ 二次電子逃逸與 CD 物理');
const opticalBtn = c15.children.find(c => c.getAttribute('data-tab') === 'optical');
assert.ok(opticalBtn, '必要控制項不存在：opticalBtn');
{
  opticalBtn.dispatchEvent({ type: 'click' });
  assert.ok(c15.innerHTML.includes('明場檢測'), '點擊光學後應展示明場/暗場檢測');
}
console.log('[PASS] Ch 15 CD-SEM 與光學檢測模型正常');

console.log('--- 測試 14: Ch 16 晶圓缺陷空間圖譜與 FIB 切片切換 ---');
const c16 = new MockElement();
await mountEngineeringObject('ch16', c16, 'zh');
assert.ok(c16.innerHTML.includes('缺陷特徵診斷') || c16.innerHTML.includes('同心圓環狀缺陷'), '預設應展示晶圓缺陷圖譜');
assert.ok(c16.innerHTML.includes('Murphy') || c16.innerHTML.includes('GDPW'), '應展示 Murphy/Poisson 連續良率缺陷模型');
const fibBtn = c16.children.find(c => c.getAttribute('data-tab') === 'fib');
assert.ok(fibBtn, '必要控制項不存在：fibBtn');
{
  fibBtn.dispatchEvent({ type: 'click' });
  assert.ok(c16.innerHTML.includes('TEM Lamella') || c16.innerHTML.includes('Ga⁺ FIB'), '點擊 FIB 後應展示雙束 FIB 切片');
}
console.log('[PASS] Ch 16 良率缺陷圖譜與 FIB/TEM 模型正常');

console.log('--- 測試 15: Ch 17 SPC 管制圖與判異規則切換 ---');
const c17 = new MockElement();
await mountEngineeringObject('ch17', c17, 'zh');
assert.ok(c17.innerHTML.includes('UCL (+3σ)'), '預設應展示 SPC 3σ 管制界限');
const shiftBtn = c17.children.find(c => c.getAttribute('data-spc-mode') === 'shift');
assert.ok(shiftBtn, '必要控制項不存在：shiftBtn');
{
  shiftBtn.dispatchEvent({ type: 'click' });
  assert.ok(c17.innerHTML.includes('Nelson 規則 2：連續 9 點在中心線同側'), '點擊 Shift 後應觸發 Nelson 規則 2 的連續 9 點同側警報');
}
console.log('[PASS] Ch 17 SPC 管制圖與 Cpk 模型正常');

console.log('--- 測試 16: Ch 19 WAT 劃線區與 CP 針測切換 ---');
const c19 = new MockElement();
await mountEngineeringObject('ch19', c19, 'zh');
assert.ok(c19.innerHTML.includes('PCM 測試鍵'), '預設應展示 WAT PCM 劃線區測試');
assert.ok(c19.innerHTML.includes('Kelvin') || c19.innerHTML.includes('R_DUT'), '應展示 Kelvin 四線式接觸阻抗量測法');
const cpBtn = c19.children.find(c => c.getAttribute('data-tab') === 'cp');
assert.ok(cpBtn, '必要控制項不存在：cpBtn');
{
  cpBtn.dispatchEvent({ type: 'click' });
  assert.ok(c19.innerHTML.includes('Vertical Probe Card') || c19.innerHTML.includes('微彈簧針'), '點擊 CP 後應展示垂直探針卡');
  assert.ok(c19.innerHTML.includes('Overdrive') || c19.innerHTML.includes('下壓行程') || c19.innerHTML.includes('接觸電阻'), '點擊 CP 後應展示探針下壓行程與接觸電阻物理');
}
console.log('[PASS] Ch 19 WAT 與 CP 晶圓測試模型正常');

console.log('--- 測試 17: Ch 01 晶圓廠無塵室與天車 AMHS 切換 ---');
const c1 = new MockElement();
await mountEngineeringObject('ch01', c1, 'zh');
assert.ok(c1.innerHTML.includes('垂直層流'), '預設應展示 Class 1 無塵室層流');
assert.ok(c1.innerHTML.includes('ISO Class') || c1.innerHTML.includes('ACH') || c1.innerHTML.includes('換氣率'), '應展示 ISO 14644-1 微粒極限與全室換氣率物理模型');
const amhsBtn = c1.children.find(c => c.getAttribute('data-tab') === 'amhs');
assert.ok(amhsBtn, '必要控制項不存在：amhsBtn');
{
  amhsBtn.dispatchEvent({ type: 'click' });
  assert.ok(c1.innerHTML.includes('OHT') || c1.innerHTML.includes('空中高速單軌') || c1.innerHTML.includes('FOUP'), '點擊 AMHS 後應展示天車搬運與 FOUP');
}
console.log('[PASS] Ch 01 晶圓廠運作與自動化搬運模型正常');

console.log('--- 測試 18: Ch 02 固態物理能帶與 MOSFET 切換 ---');
const c2 = new MockElement();
await mountEngineeringObject('ch02', c2, 'zh');
assert.ok(c2.innerHTML.includes('能帶結構') || c2.innerHTML.includes('導帶'), '預設應展示能帶結構');
const mosfetBtn = c2.children.find(c => c.getAttribute('data-tab') === 'inversion');
assert.ok(mosfetBtn, '必要控制項不存在：mosfetBtn');
{
  mosfetBtn.dispatchEvent({ type: 'click' });
  assert.ok(c2.innerHTML.includes('強反轉層') || c2.innerHTML.includes('源極') || c2.innerHTML.includes('MOSFET'), '點擊 MOSFET 後應展示開關通道');
}
console.log('[PASS] Ch 02 固態物理能帶與電晶體開關模型正常');

console.log('--- 測試 19: Ch 20 傳統封裝與覆晶切換 ---');
const c20 = new MockElement();
await mountEngineeringObject('ch20', c20, 'zh');
assert.ok(c20.innerHTML.includes('打線鍵合') || c20.innerHTML.includes('金線'), '預設應展示打線鍵合');
const flipBtn = c20.children.find(c => c.getAttribute('data-tab') === 'flipchip');
assert.ok(flipBtn, '必要控制項不存在：flipBtn');
{
  flipBtn.dispatchEvent({ type: 'click' });
  assert.ok(c20.innerHTML.includes('C4 錫球') || c20.innerHTML.includes('覆晶'), '點擊覆晶後應展示覆晶封裝');
  assert.ok(c20.innerHTML.includes('Coffin-Manson') || c20.innerHTML.includes('剪切') || c20.innerHTML.includes('Δγ'), '點擊覆晶後應展示 Coffin-Manson 焊錫熱疲勞連續物理方程式');
}
console.log('[PASS] Ch 20 傳統封裝到覆晶模型正常');

console.log('--- 測試 20: Ch 22 浴缸曲線與 ESD 靜電放電切換 ---');
const c22 = new MockElement();
await mountEngineeringObject('ch22', c22, 'zh');
assert.ok(c22.innerHTML.includes('浴缸曲線') || c22.innerHTML.includes('早夭期'), '預設應展示浴缸曲線');
const esdBtn = c22.children.find(c => c.getAttribute('data-tab') === 'esd');
assert.ok(esdBtn, '必要控制項不存在：esdBtn');
{
  esdBtn.dispatchEvent({ type: 'click' });
  assert.ok(c22.innerHTML.includes('GGNMOS') || c22.innerHTML.includes('靜電'), '點擊 ESD 後應展示靜電放電防護電路');
}
console.log('[PASS] Ch 22 可靠度與測試模型正常');

console.log('--- 測試 21: Ch 00 晶片一生全景旅程模型切換 ---');
const c0 = new MockElement();
await mountEngineeringObject('ch00', c0, 'zh');
assert.ok(c0.innerHTML.includes('全景製造時間軸') || c0.innerHTML.includes('時間軸'), '預設應展示全景時間軸');
const bndBtn = c0.children.find(c => c.getAttribute('data-tab') === 'boundary');
assert.ok(bndBtn, '必要控制項不存在：bndBtn');
{
  bndBtn.dispatchEvent({ type: 'click' });
  assert.ok(c0.innerHTML.includes('FEOL 前段') || c0.innerHTML.includes('OSAT'), '點擊邊界後應展示前後段邊界');
}
console.log('[PASS] Ch 00 晶片的一生全景旅程模型正常');

console.log('--- 測試 22: Ch 14 製程節點微縮與 Dennard 模型切換 ---');
const c14 = new MockElement();
await mountEngineeringObject('ch14', c14, 'zh');
assert.ok(c14.innerHTML.includes('CPP') || c14.innerHTML.includes('Metal Pitch'), '預設應展示幾何標尺對比');
const dennardBtn = c14.children.find(c => c.getAttribute('data-tab') === 'dennard');
assert.ok(dennardBtn, '必要控制項不存在：dennardBtn');
{
  dennardBtn.dispatchEvent({ type: 'click' });
  assert.ok(c14.innerHTML.includes('Dennard') || c14.innerHTML.includes('熱耗牆'), '點擊 Dennard 後應展示縮放終結曲線');
}
console.log('[PASS] Ch 14 製程節點與微縮標尺模型正常');

console.log('--- 測試 23: Ch 18 異常處理 OCAP 與重工邊界切換 ---');
const c18 = new MockElement();
await mountEngineeringObject('ch18', c18, 'zh');
assert.ok(c18.innerHTML.includes('OCAP') || c18.innerHTML.includes('系統截停'), '預設應展示 OCAP 決策樹');
const reworkBtn = c18.children.find(c => c.getAttribute('data-tab') === 'rework');
assert.ok(reworkBtn, '必要控制項不存在：reworkBtn');
{
  reworkBtn.dispatchEvent({ type: 'click' });
  assert.ok(c18.innerHTML.includes('綠燈區') || c18.innerHTML.includes('紅燈區'), '點擊重工後應展示重工邊界矩陣');
}
console.log('[PASS] Ch 18 異常處理與防堵追溯模型正常');

console.log('--- 測試 24: Ch 23 智慧製造 Q-Time 與防呆互鎖切換 ---');
const c23 = new MockElement();
await mountEngineeringObject('ch23', c23, 'zh');
assert.ok(c23.innerHTML.includes('Q-Time') || c23.innerHTML.includes('倒數'), '預設應展示 Q-Time 倒數儀表');
const interlockBtn = c23.children.find(c => c.getAttribute('data-tab') === 'interlock');
assert.ok(interlockBtn, '必要控制項不存在：interlockBtn');
{
  interlockBtn.dispatchEvent({ type: 'click' });
  assert.ok(c23.innerHTML.includes('RFID') || c23.innerHTML.includes('防呆'), '點擊防呆後應展示 RFID 互鎖比對');
}
console.log('[PASS] Ch 23 晶圓廠自動化與智慧製造模型正常');

console.log('--- 測試 25: Ch 24 軟韌體視角 Row Hammer 與 IR Drop 切換 ---');
const c24 = new MockElement();
await mountEngineeringObject('ch24', c24, 'zh');
assert.ok(c24.innerHTML.includes('Row Hammer') || c24.innerHTML.includes('字元線'), '預設應展示 Row Hammer 模型');
const pvtBtn = c24.children.find(c => c.getAttribute('data-tab') === 'pvt');
assert.ok(pvtBtn, '必要控制項不存在：pvtBtn');
{
  pvtBtn.dispatchEvent({ type: 'click' });
  assert.ok(c24.innerHTML.includes('PVT') || c24.innerHTML.includes('工藝角'), '點擊 PVT 後應展示工藝角分佈');
}
console.log('[PASS] Ch 24 軟韌體視角硬體真相模型正常');

console.log('--- 測試 26: 附錄 A (app-glossary) 術語拓撲星系與雷達切換 ---');
const cGlossary = new MockElement();
await mountEngineeringObject('app-glossary', cGlossary, 'zh');
assert.ok(cGlossary.innerHTML.includes('雷達') || cGlossary.innerHTML.includes('Radar') || cGlossary.innerHTML.includes('術語'), '預設應展示領域雷達圖');
const galaxyBtn = cGlossary.children.find(c => c.getAttribute('data-tab') === 'galaxy');
assert.ok(galaxyBtn, '必要控制項不存在：galaxyBtn');
{
  galaxyBtn.dispatchEvent({ type: 'click' });
  assert.ok(cGlossary.innerHTML.includes('星系') || cGlossary.innerHTML.includes('FEOL') || cGlossary.innerHTML.includes('BEOL'), '點擊星系後應展示拓撲星系網絡');
}
console.log('[PASS] 附錄 A 術語拓撲星系與領域雷達模型正常');

console.log('--- 測試 27: 附錄 B (app-jargon) 晶圓廠現場四大情境與作息時鐘切換 ---');
const cJargon = new MockElement();
await mountEngineeringObject('app-jargon', cJargon, 'zh');
assert.ok(cJargon.innerHTML.includes('交接') || cJargon.innerHTML.includes('情境') || cJargon.innerHTML.includes('帶線'), '預設應展示現場情境模擬');
const clockBtn = cJargon.children.find(c => c.getAttribute('data-tab') === 'culture');
assert.ok(clockBtn, '必要控制項不存在：clockBtn');
{
  clockBtn.dispatchEvent({ type: 'click' });
  assert.ok(cJargon.innerHTML.includes('時鐘') || cJargon.innerHTML.includes('四班二輪') || cJargon.innerHTML.includes('Clock'), '點擊時鐘後應展示 24hr 作息盤');
}
console.log('[PASS] 附錄 B 晶圓廠現場行話與交接作息模型正常');

console.log('--- 測試 28: 附錄 C (app-reading) 4階工程修煉技能樹與經典聖經切換 ---');
const cReading = new MockElement();
await mountEngineeringObject('app-reading', cReading, 'zh');
assert.ok(cReading.innerHTML.includes('技能樹') || cReading.innerHTML.includes('修煉') || cReading.innerHTML.includes('Tree'), '預設應展示技能樹');
const classicsBtn = cReading.children.find(c => c.getAttribute('data-tab') === 'classics');
assert.ok(classicsBtn, '必要控制項不存在：classicsBtn');
{
  classicsBtn.dispatchEvent({ type: 'click' });
  assert.ok(cReading.innerHTML.includes('Sze') || cReading.innerHTML.includes('Campbell') || cReading.innerHTML.includes('聖經'), '點擊經典書籍後應展示四大聖經著作');
}
console.log('[PASS] 附錄 C 半導體工程師修煉地圖與經典著作模型正常');

console.log('--- 測試 29: 視圖切換鈕群組語意（28 章中英） ---');
// 切換鈕點擊後整張卡重繪，是切換視圖而非 tabs 模式；不可用 role="tablist"（Lighthouse aria-required-children），
// 改為具名 role="group"，每顆按鈕以 aria-pressed 標示目前視圖，且與 is-active 一致。
const ENGINEERING_IDS = [...Array.from({ length: 25 }, (_, i) => `ch${String(i).padStart(2, '0')}`), 'app-glossary', 'app-jargon', 'app-reading'];
function checkTabGroups(html, label) {
  assert.ok(!html.includes('role="tablist"'), `${label} 不可使用 role="tablist"`);
  for (const [, open, inner] of html.matchAll(/<div class="eng-obj-tab-group"([^>]*)>([\s\S]*?)<\/div>/g)) {
    assert.match(open, /role="group"/, `${label} 切換鈕群組須為 role="group"`);
    assert.match(open, /aria-label="[^"]+"/, `${label} 切換鈕群組須具名`);
    const buttons = [...inner.matchAll(/<button\b([^>]*)>/g)].map(m => m[1]);
    assert.ok(buttons.length > 1, `${label} 群組應有多顆切換鈕`);
    for (const attrs of buttons) {
      const pressed = attrs.match(/aria-pressed="(true|false)"/);
      assert.ok(pressed, `${label} 每顆切換鈕須有 aria-pressed`);
      assert.equal(pressed[1] === 'true', /class="[^"]*\bis-active\b/.test(attrs), `${label} aria-pressed 須與 is-active 一致`);
    }
    assert.equal(buttons.filter(attrs => attrs.includes('aria-pressed="true"')).length, 1, `${label} 同群組只能有一顆按下`);
  }
}
for (const id of ENGINEERING_IDS) {
  for (const lang of ['zh', 'en']) {
    const host = new MockElement();
    await mountEngineeringObject(id, host, lang);
    checkTabGroups(host.innerHTML, `${id}/${lang}`);
  }
}
{
  const host = new MockElement();
  await mountEngineeringObject('ch21', host, 'en');
  const soic = host.children.find(c => c.getAttribute('data-tab') === 'soic');
  assert.ok(soic, '必要控制項不存在：ch21 soic');
  soic.dispatchEvent({ type: 'click' });
  checkTabGroups(host.innerHTML, 'ch21/en 點擊後');
  assert.match(host.innerHTML, /data-tab="soic" aria-pressed="true"/, '點擊後 aria-pressed 須跟著目前視圖');
}
console.log('[PASS] 28 章中英視圖切換鈕皆為具名 group 與 aria-pressed');

console.log('--- 互動模型與速算器：同樣的條件要顯示同樣的數字 ---');
{
  // 讀模型畫面上的數字，不直接呼叫共用函式；兩邊任一處改回自己的算式就會被擋下
  const { PHYSICS_CALCULATORS } = await import('../data/calculators-data.js');
  const shown = (host, label) => {
    const text = host.innerHTML.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
    const number = text.match(new RegExp(`${label}[^\\d]*([\\d.]+)`))?.[1];
    assert.ok(number, `模型畫面找不到「${label}」的數字`);
    return number;
  };
  const same = (id, model, params, label) => {
    const item = PHYSICS_CALCULATORS[id].calculate(params).find(result => result.labelZh.startsWith(label));
    const step = Number(model.includes('.') ? 10 ** -model.split('.')[1].length : 1); // 兩邊顯示的位數不同，容許一個末位
    assert.ok(Math.abs(Number(model) - Number(item.value)) <= step, `${id} ${label}：模型顯示 ${model}，速算器 ${item.value}`);
  };
  const slider = (host, id) => Number(host.children.find(c => c.getAttribute('id') === id).value);

  const implant = new MockElement();
  await mountEngineeringObject('ch07', implant, 'zh');
  const seen = new Set();
  for (const [species, ion] of [['b', 1], ['p', 2], ['as', 3]]) {
    implant.querySelector(`[data-species="${species}"]`).dispatchEvent({ type: 'click' });
    const params = { energy: slider(implant, 'energySlider'), dose: 10 ** slider(implant, 'doseSlider'), ion };
    const range = shown(implant, '投影平均射程（Rp）');
    seen.add(range);
    same('ch07', range, params, '投影射程深度');
    same('ch07', shown(implant, '縱向射程離散（ΔRp）'), params, '分佈離散度');
  }
  assert.equal(seen.size, 3, '三種離子的射程應各不相同');

  const cmp = new MockElement();
  await mountEngineeringObject('ch08', cmp, 'zh');
  const velocity = 2 * Math.PI * 0.2 * slider(cmp, 'ch08Speed') / 60;
  same('ch08', shown(cmp, '材料移除率（MRR）'), { pressure: slider(cmp, 'ch08Pressure'), velocity, kp: PHYSICS_CALCULATORS.ch08.params.find(p => p.id === 'kp').default }, '材料移除速率');

  const clean = new MockElement();
  await mountEngineeringObject('ch09', clean, 'zh');
  clean.querySelector('[data-tab="megasonic"]').dispatchEvent({ type: 'click' });
  const power = PHYSICS_CALCULATORS.ch09.params.find(p => p.id === 'power').default;
  same('ch09', shown(clean, 'F_drag:'), { dp: slider(clean, 'ch09SizeSlider'), freq: slider(clean, 'ch09FreqSlider'), power }, '聲流拖曳力');
}
console.log('[PASS] 第 7、8、9 章的模型與速算器在同樣條件下顯示同樣的數字');

console.log('已完成 28 個工程物件的明列單元案例；不代表整站、瀏覽器或實體模型驗收。');



