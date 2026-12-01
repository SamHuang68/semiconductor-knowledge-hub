/**
 * Route-split search shards. The full text lives in data/search/<id>.js and loads when a search runs.
 */
export const SEARCH_IDS = ["ch00","ch01","ch02","ch03","ch04","ch05","ch06","ch07","ch08","ch09","ch10","ch11","ch12","ch13","ch14","ch15","ch16","ch17","ch18","ch19","ch20","ch21","ch22","ch23","ch24","app-glossary","app-jargon","app-reading"];

let pending = null;

export function loadSearchIndex() {
  if (!pending) {
    pending = Promise.all(SEARCH_IDS.map(id => import(`./search/${id}.js`).then(mod => mod.entry)));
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

function snippetAround(text, query) {
  const source = String(text || '');
  const at = source.toLowerCase().indexOf(query);
  if (at < 0) return source.slice(0, 110);
  const start = Math.max(0, at - 42);
  const end = Math.min(source.length, at + query.length + 68);
  return `${start ? '…' : ''}${source.slice(start, end)}${end < source.length ? '…' : ''}`;
}

/**
 * 全文檢索：標題命中排前面，其次依章節順序。先找目前語言的正文，找不到再找另一語言。
 * 回傳的 snippet／snippetEn 已經過 cleanSearchText，畫面不會顯示連結路徑或 Markdown 符號。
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
    const inTitle = title.toLowerCase().includes(q);
    let body = primary;
    let at = primary.toLowerCase().indexOf(q);
    if (at < 0) {
      const otherAt = secondary.toLowerCase().indexOf(q);
      if (otherAt >= 0) {
        body = secondary;
        at = otherAt;
      }
    }
    if (!inTitle && at < 0) return;
    hits.push({
      ...idx,
      rank: inTitle ? 0 : 1,
      snippet: cleanSearchText(at >= 0 ? snippetAround(body, q) : (isEn ? idx.snippetEn : idx.snippet)),
      snippetEn: cleanSearchText(at >= 0 ? snippetAround(body, q) : idx.snippetEn)
    });
  });
  return hits.sort((a, b) => a.rank - b.rank || a.num - b.num);
}
