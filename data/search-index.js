/**
 * Route-split search shards. The full text lives in data/search/<id>.js and loads when a search runs.
 */
export const SEARCH_IDS = ["ch00","ch01","ch02","ch03","ch04","ch05","ch06","ch07","ch08","ch09","ch10","ch11","ch12","ch13","ch14","ch15","ch16","ch17","ch18","ch19","ch20","ch21","ch22","ch23","ch24","app-glossary","app-jargon","app-reading"];

let pending = null;

export function loadSearchIndex() {
  if (!pending) {
    pending = Promise.all(SEARCH_IDS.map(id => import(`./search/${id}.js`).then(mod => mod.entry))).catch(err => {
      pending = null;
      throw err;
    });
  }
  return pending;
}

/**
 * 把 Markdown 殘留轉成可搜尋的純文字：連結與圖片只留文字（不留路徑）、去掉名詞卡標記、標題 #、分隔線 --- 與表格 |。
 * 不動「>」：正文有「> 5.5×」這類大於符號。
 * 產生檢索資料（scripts/build-data.js）與顯示搜尋摘要（app.js）共用，摘要從中間截斷的連結也一併清掉。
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

function escapeRegExp(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * 查詢字串位置；對 <= 4 字元的純 ASCII 英數縮寫（如 OTP、CMP、HBM）套用詞邊界，
 * 避免子字串誤中無關長字（例如 OTP 命中 footprint）（2.37.2）。
 *
 * @param {string} source 待搜尋文本
 * @param {string} query 小寫查詢字串
 * @returns {number} 命中索引，未命中回傳 -1
 */
function findQueryIndex(source, query) {
  const text = String(source || '');
  if (/^[a-z0-9]{1,4}$/.test(query)) {
    const re = new RegExp(`(?<![a-z0-9])${escapeRegExp(query)}(?![a-z0-9])`, 'i');
    const m = re.exec(text);
    return m ? m.index : -1;
  }
  return text.toLowerCase().indexOf(query);
}

function snippetAround(text, query) {
  const source = String(text || '');
  const at = findQueryIndex(source, query);
  if (at < 0) return withEllipsis(source.slice(0, 110), { trailing: source.length > 110 });
  const start = Math.max(0, at - 42);
  const end = Math.min(source.length, at + query.length + 68);
  return withEllipsis(source.slice(start, end), { leading: start > 0, trailing: end < source.length });
}

// 只命中標題時改用預存的開頭摘要（全文前 260 字）；全文比摘要長就表示被截斷。
const storedSnippet = (stored, body) => withEllipsis(stored, { trailing: String(stored || '').length < String(body || '').trim().length });

/**
 * 全文檢索：標題命中排前面，其次依章節順序。先找目前語言的正文，找不到再找另一語言。
 * 回傳的 snippet／snippetEn 已經過 cleanSearchText，畫面不會顯示連結路徑或 Markdown 符號；
 * 截斷處已標好單一「…」，畫面直接顯示，不要再補刪節號。
 */
export function searchEntries(entries, keyword, isEn) {
  const q = String(keyword || '').trim().toLowerCase();
  if (!q) return [];
  const hits = [];
  entries.forEach(idx => {
    const enAt = idx.titleEn ? idx.keywords.indexOf(idx.titleEn) : -1;
    const zhBody = enAt > 0 ? idx.keywords.slice(0, enAt) : idx.keywords;
    const enBody = enAt > 0 ? idx.keywords.slice(enAt) : (idx.snippetEn || idx.keywords);
    const title = isEn ? (idx.titleEn || idx.title) : idx.title;
    const primary = isEn ? enBody : zhBody;
    const secondary = isEn ? zhBody : enBody;
    const inTitle = findQueryIndex(title, q) >= 0;
    let body = primary;
    let at = findQueryIndex(primary, q);
    const matchedPrimary = at >= 0;
    if (at < 0) {
      const otherAt = findQueryIndex(secondary, q);
      if (otherAt >= 0) {
        body = secondary;
        at = otherAt;
      }
    }
    if (!inTitle && at < 0) return;
    const enQueryAt = isEn ? (matchedPrimary ? at : -1) : findQueryIndex(enBody, q);
    hits.push({
      ...idx,
      rank: inTitle ? 0 : 1,
      snippet: at >= 0 ? snippetAround(body, q) : storedSnippet(isEn ? idx.snippetEn : idx.snippet, primary),
      snippetEn: enQueryAt >= 0 ? snippetAround(enBody, q) : storedSnippet(idx.snippetEn, enBody)
    });
  });
  return hits.sort((a, b) => a.rank - b.rank || a.num - b.num);
}
