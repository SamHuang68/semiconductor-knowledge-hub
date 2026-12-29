/**
 * 全站檢索。直接讀 data/chapters/<id>.js 的正文，第一次搜尋時才下載；不另存一份檢索資料，正文改了搜尋就跟著改（3.8.0）。
 */
import { CHAPTER_CATALOG, loadChapterRecord } from './chapters-data.js';
import { GLOSSARY_DATA } from './glossary-data.js';
import { inlineMathToText } from '../inline-math.js';
import { chapterIdsFromField } from '../glossary-links.js';
export { glossarySlug } from '../glossary-links.js';

let pending = null;

/** 每章一筆：章名、部名，中英文各一份依小標切開的純文字 */
export function loadSearchIndex() {
  if (!pending) {
    pending = Promise.all(CHAPTER_CATALOG.map(async ({ id }) => {
      const record = await loadChapterRecord(id);
      return {
        chId: id,
        num: record.num,
        title: record.fullTitle,
        titleEn: record.fullTitleEn,
        part: record.part,
        partEn: record.partEn,
        zh: htmlSections(record.contentHtml),
        en: htmlSections(record.contentHtmlEn)
      };
    })).catch(err => {
      pending = null;
      throw err;
    });
  }
  return pending;
}

const ENTITIES = { '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&nbsp;': ' ', '&amp;': '&' };

/** 正文 HTML 轉純文字：粗體等行內標記直接拿掉，段落與表格留一個空格，公式轉成讀得懂的字。「< 15 nm」的小於不是標籤 */
export function htmlToText(html) {
  return cleanSearchText(inlineMathToText(String(html || '')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<a class="anchor-link"[\s\S]*?<\/a>/g, '')
    .replace(/<\/?(?:strong|em|code|a|sub|sup|span)\b[^>]*>/g, '')
    .replace(/<\/?[a-z][^>]*>/gi, ' ')
    .replace(/&(?:lt|gt|quot|#39|nbsp|amp);/g, entity => ENTITIES[entity])));
}

/** 依小標切段，第 0 段是章名與開頭；標題前的來源註解與頁尾的上一章／下一章不算 */
function htmlSections(html) {
  return html.slice(html.indexOf('<h1')).replace(/<hr class="semi-hr" \/>\s*<p class="semi-p">(?:(?!<\/p>)[\s\S])*href="#explore"(?:(?!<\/p>)[\s\S])*<\/p>\s*$/, '')
    .split(/(?=<h[1-3] id=")/)
    .map(part => {
      const [, level = '1', id = '', heading = '', body = part] = part.match(/^<h([1-3]) id="([^"]*)"[^>]*>([\s\S]*?)<\/h[1-3]>([\s\S]*)$/) || [];
      return { id, level: Number(level), heading: htmlToText(heading), text: htmlToText(body) };
    });
}

/**
 * 把 Markdown 殘留轉成可搜尋的純文字：連結與圖片只留文字（不留路徑）、去掉名詞卡標記、標題 #、分隔線 --- 與表格 |。
 * 不動「>」：正文有「> 5.5×」這類大於符號。
 */
export function cleanSearchText(text) {
  return String(text || '')
    .replace(/!?\[([^\]\n]*)\]\([^)\n]*(?:\)|$)/g, '$1')
    .replace(/\]\([^)]*(?:\)|$)/g, ' ')
    .replace(/!?\[([^\]\n]*)$/, '$1')
    .replace(/\[![A-Z]+\]/g, ' ')
    .replace(/(^|\s)(?:#{1,6}|-{3,}|\|)(?=\s|$)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * 摘要被截斷時才補一個「…」；原文剛好在截斷處已有「…」或「...」就不再重複。
 */
export function withEllipsis(text, { leading = false, trailing = false } = {}) {
  // 先清理再補「…」，避免清掉從連結中間截斷的殘段時連同「…」一起刪掉。
  const body = cleanSearchText(text);
  const head = leading && !/^(…|\.\.\.)/.test(body) ? '…' : '';
  const tail = trailing && !/(…|\.\.\.)$/.test(body) ? '…' : '';
  return `${head}${body}${tail}`;
}

// 站上不用、但讀者會打的說法
const SYNONYMS = [['光刻膠', '光阻'], ['光刻', '微影'], ['刻蝕', '蝕刻'], ['離子注入', '離子佈植'], ['離子植入', '離子佈植'], ['晶體管', '電晶體'], ['芯片', '晶片'], ['良品率', '良率'], ['晶圓怎麼做', '長晶'], ['燒結銀', '銀燒結']];
// 問句裡不影響意思的字
const FILLERS = /是什麼意思|是什麼|什麼是|什麼意思|為什麼|怎麼[做算用辦看]?|如何|有哪些|哪些|差異|差別|[的嗎呢]|(?<![\w-])(?:what|why|how|is|are|was|does|do|did|the|an?|of|to|in|on|for|and|vs|mean)(?![\w-])/gi;
const VARIANTS = { ...Object.fromEntries([...'0123456789'].map(n => [n, `[${n}${'₀₁₂₃₄₅₆₇₈₉'[n]}${'⁰¹²³⁴⁵⁶⁷⁸⁹'[n]}]`])), 布: '[布佈]', 佈: '[布佈]', 台: '[台臺]', 臺: '[台臺]', 沉: '[沉沈]', 沈: '[沉沈]' };
const GAP = '[\\s\\-\\u2010-\\u2015]*';

/**
 * 一個詞的比對式：空格與連字號不計（clean room＝cleanroom＝clean-room）。
 * 開頭或結尾是四字以內的英數字時，那一端只認整個字與複數：OTP 才不會命中 footprint（2.37.2），burn-in 才不會命中 burning；
 * prefix 為真時只認字首（打到一半的 lith）。
 */
export function termPattern(term, prefix = false) {
  const chars = [...term.toLowerCase()].filter(ch => !/[\s\-\u2010-\u2015]/.test(ch)).map(ch => VARIANTS[ch] || ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const short = word => /^[a-z0-9]{1,4}$/i.test(word);
  const parts = term.split(/[\s\-\u2010-\u2015]+/).filter(Boolean);
  const last = parts.at(-1);
  const end = short(last) && !prefix ? `${last.length > 2 ? 's?' : ''}(?![a-z0-9])` : '';
  return `${short(parts[0]) ? '(?<![a-z0-9])' : ''}${chars.join(short(term) ? '' : GAP)}${end}`;
}

const zhNames = item => String(item.zh).split(/[（）]/); // 無塵室（潔淨室）是兩個名稱
// 中文沒有空格，用術語表的詞來斷，長的優先（無塵室等級 → 無塵室、等級）
const WORDS = new RegExp(`(${[...new Set(GLOSSARY_DATA.flatMap(zhNames).filter(zh => /^\p{Script=Han}{2,}$/u.test(zh)))].sort((a, b) => b.length - a.length).join('|')})`);

/** 查詢拆成詞：略過問句用字，中英文交界也分開（EUV光源 → EUV、光源） */
export function queryTerms(keyword) {
  const plain = String(keyword || '').trim().replace(/[₀-₉⁰¹²³⁴-⁹]/g, digit => digit.normalize('NFKC')); // SiO₂ 與 SiO2 相同
  const query = SYNONYMS.reduce((text, [from, to]) => text.replaceAll(from, to), plain);
  const split = text => text.split(/[\s,，、。;；:：()（）「」?？!！"]+|(?<=\p{Script=Han})(?=[a-z0-9])|(?<=[a-z0-9])(?=\p{Script=Han})/iu).filter(part => /[\p{L}\p{N}]/u.test(part));
  const terms = split(query.replace(FILLERS, ' ')).flatMap(term => term.split(WORDS).filter(Boolean));
  return { query, terms: [...new Set(terms.length ? terms : split(query))] };
}

const phrasePattern = ({ query, terms }) => [query, terms.join(' ')].map(text => termPattern(text)).join('|');

/** 行話字典用：這一筆的幾段文字裡，每個詞都有出現，或整個詞組連寫（clean room → Cleanroom） */
export function textMatcher(keyword, prefix = false) {
  const parsed = queryTerms(keyword);
  if (!parsed.terms.length) return () => false;
  const found = (texts, source) => { const re = new RegExp(source, 'i'); return texts.some(text => text && re.test(text)); };
  return texts => found(texts, phrasePattern(parsed)) || parsed.terms.every(term => found(texts, termPattern(term, prefix)));
}

const count = (text, re) => (text.match(re) || []).length;
const regex = source => new RegExp(source, 'gi');
const log = n => Math.log2(1 + n);

function scoreEntry(entry, isEn, terms, phrase, home, partial) {
  const title = isEn ? entry.titleEn : entry.title;
  const sections = isEn ? entry.en : entry.zh;
  const each = text => { // 整個詞組連寫時（clean room → cleanroom），每個詞都算出現
    const together = count(text, phrase);
    return terms.map(re => Math.max(count(text, re), together));
  };
  const totals = each(title);
  let best = null;
  let phrases = 0;
  let headingScore = 0;
  sections.forEach((section, index) => {
    const heading = each(section.heading);
    const counts = each(section.text).map((n, i) => n + heading[i]);
    counts.forEach((n, i) => { totals[i] += n; });
    if (!counts.some(Boolean)) return;
    const together = count(section.text, phrase);
    phrases += together;
    const inHeading = count(section.heading, phrase) ? 6 : heading.every(Boolean) ? 4 : 0;
    if (index) headingScore = Math.max(headingScore, inHeading);
    // 選段落：查「光阻」要先到說明光阻是什麼的那一段，不是標題剛好有「光阻」的 PFAS 法規（4.3.0）
    // h3 是延伸主題，小標只算一半；「詞（英文）：說明」是定義，和標題一樣重
    const defined = section.level !== 3 && count(section.text, regex(`(?:^|[^a-z\\u4e00-\\u9fff])(?:${phrase.source})\\s*(?:（[^）]*）|\\([^)]*\\))?\\s*[：:]`)) ? 6 : 0;
    const score = (section.level === 3 ? inHeading / 2 : inHeading) + defined + counts.reduce((sum, n) => sum + log(n), 0) + log(together) + (counts.every(Boolean) ? 3 : 0) - (/延伸閱讀|Further reading/i.test(section.heading) ? 6 : 0);
    if (!best || score > best.score) best = { score, index, section };
  });
  const missing = totals.filter(n => !n).length;
  if (partial ? missing === totals.length : missing) return null;
  const titled = count(title, phrase) ? 12 : 8 * terms.filter(re => count(title, re)).length / terms.length;
  const score = totals.reduce((sum, n) => sum + log(n), 0) + titled + headingScore + (terms.length > 1 ? 2 * log(phrases) : 0) + (home.has(entry.chId) ? 6 : 0) - (entry.chId.startsWith('app') ? 4 : 0);
  return { score: score - missing * 20, best };
}

function snippetOf(section, patterns) {
  const text = section.text;
  const found = patterns.map(re => text.search(new RegExp(re.source, 'i'))).filter(at => at >= 0);
  const at = found.length ? found[0] : 0;
  let start = Math.max(0, at - 42);
  let end = Math.min(text.length, at + 80);
  const inWord = i => /[a-z0-9][a-z0-9]/i.test(text.slice(i - 1, i + 1)); // 不從英文單字中間切斷
  while (start > 0 && start < at && inWord(start)) start += 1;
  while (end < text.length && end > at + 40 && inWord(end)) end -= 1;
  return withEllipsis(text.slice(start, end), { leading: start > 0, trailing: end < text.length });
}

/**
 * 全文檢索：每個詞都要在同一章出現。依章名、小標、出現次數排序，附錄排後面；目前語言找不到時才看另一語言。
 * 回傳的 sectionId 是最相關的小標（目前語言的 id），空字串表示頁首；mark 是畫面標示用的比對式。
 */
export function searchEntries(entries, keyword, isEn) {
  const parsed = queryTerms(keyword);
  const { terms } = parsed;
  if (!terms.length) return [];
  const home = new Set(findTerms(keyword).flatMap(item => chapterIdsFromField(item.chapter))); // 術語表寫的主要章節
  const run = (sources, partial = false) => {
    const res = sources.map(regex);
    const phrase = regex(phrasePattern(parsed));
    const mark = [phrase.source, ...sources].join('|');
    return entries.flatMap(entry => {
      const primary = scoreEntry(entry, isEn, res, phrase, home, partial);
      const found = primary || scoreEntry(entry, !isEn, res, phrase, home, partial);
      if (!found) return [];
      const sections = isEn ? entry.en : entry.zh;
      const { index, section } = found.best || { index: 0, section: sections[0] };
      const shown = primary || !isEn ? section : sections[index]; // 英文介面不顯示中文段落
      return [{
        chId: entry.chId, num: entry.num, part: isEn ? entry.partEn : entry.part, title: isEn ? entry.titleEn : entry.title,
        sectionId: index ? sections[index].id : '', heading: index ? sections[index].heading : '',
        snippet: snippetOf(shown, [phrase, ...res]), mark, score: found.score - (primary ? 0 : 100), partial
      }];
    }).sort((a, b) => b.score - a.score || a.num - b.num);
  };
  const strict = terms.map(term => termPattern(term));
  // 找不到時才放寬：短英文當成字首；四字以上的中文拆成兩字一組（銅線擴散 → 銅線、擴散）
  const loose = terms.flatMap(term => (/^\p{Script=Han}{4,}$/u.test(term) ? term.match(/..?/gu).map(pair => (pair.length < 2 ? term.slice(-2) : pair)) : [term])).map(term => termPattern(term, true));
  // 還是沒有就列出部分符合的章，由畫面註明
  for (const args of [[strict], [loose], [loose, true]]) {
    const hits = run(...args);
    if (hits.length) return hits;
  }
  return [];
}

/** 查的字就是術語表裡的詞：中文名、英文名或縮寫完全相同 */
export function findTerms(keyword) {
  const parsed = queryTerms(keyword);
  if (!parsed.terms.length) return [];
  const whole = new RegExp(`^(?:${phrasePattern(parsed)})$`, 'i');
  return GLOSSARY_DATA.filter(item => [item.zh, item.en, item.abbr, ...zhNames(item)].some(name => name && whole.test(name)));
}
