// 生成器與瀏覽器共用章節連結契約，相容已發布的舊連結。
const UPSTREAM_TRANSLATIONS = 'https://github.com/chenwei810/Semiconductor_Manufacturing_Introduction/blob/master/TRANSLATIONS.md';

export function normalizeChapterHref(href) {
  if (/^#node-\d{2}$/.test(href)) return href.replace('#node-', '#ch');
  // 上游預設分支是 master；教材裡寫死的 blob/main 與相對路徑都會 404。
  if (/TRANSLATIONS\.md(?:$|[?#])/i.test(href) || /Semiconductor_Manufacturing_Introduction\/blob\/main\/TRANSLATIONS\.md/i.test(href)) {
    return UPSTREAM_TRANSLATIONS;
  }
  if (/^(https?:|mailto:)/i.test(href)) return href;
  const chapter = href.match(/(?:^|\/)(\d{2})-[^/]+\/(?:README\.md)?(?:#.*)?$/i);
  if (chapter) return `#ch${chapter[1]}`;
  if (/glossary\.md(?:#.*)?$/.test(href)) return '#app-glossary';
  if (/fab-jargon\.md(?:#.*)?$/.test(href)) return '#app-jargon';
  if (/further-reading\.md(?:#.*)?$/.test(href)) return '#app-reading';
  if (/(?:^|\/)appendix\/README\.md$/i.test(href)) return '#app-glossary';
  const part = href.match(/(?:^|\/)([0-6])-[^/]+\/README\.md$/i);
  if (part) return `#${['ch00', 'ch02', 'ch04', 'ch11', 'ch15', 'ch19', 'ch23'][Number(part[1])]}`;
  if (/^(?:\.\.\/|\.\/)*README\.md$/i.test(href)) return '#explore';
  return href;
}

// 標題旁的「#」段落連結需保留鍵盤可達，名稱以標題文字為主。
export function headingAnchorLabel(headingText, lang) {
  const text = String(headingText || '').replace(/\s+/g, ' ').trim();
  return lang === 'en' ? `Link to this section: ${text}` : `本段連結：${text}`;
}

// 瀏覽器端補正：舊資料的錨點連結帶 aria-hidden 卻可聚焦，改為具名連結。
export function labelHeadingAnchorLinks(root, lang) {
  if (!root) return;
  root.querySelectorAll('.heading-anchor > a.anchor-link').forEach(link => {
    const heading = link.parentElement.cloneNode(true);
    heading.querySelectorAll('.anchor-link').forEach(a => a.remove());
    link.removeAttribute('aria-hidden');
    link.removeAttribute('tabindex');
    link.setAttribute('aria-label', headingAnchorLabel(heading.textContent, lang));
  });
}
