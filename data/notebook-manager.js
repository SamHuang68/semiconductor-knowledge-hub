/**
 * data/notebook-manager.js
 * 個人化工程研習筆記與段落劃記系統 (Notebook & Annotation System)
 * 50 輪深度工程優化 Stage 17 (Rounds 81–85) · v4.0 Phase 2 升級
 *
 * 支援無塵室淡色三色螢光筆劃記 (琥珀黃、科技青、合格綠)、
 * 章節研習筆記便簽儲存、段落位置中繼資料、總覽抽屜導覽、匯入還原與 Markdown 筆記一鍵匯出。
 */

const STORAGE_NOTES_KEY = 'semi_user_chapter_notes';
const STORAGE_HIGHLIGHTS_KEY = 'semi_user_highlights';
const LEARNING_STATE_EVENT = 'skh:learning-state-changed';
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export const HIGHLIGHT_COLORS = {
  amber: { id: 'amber', nameZh: '微影琥珀黃', nameEn: 'Litho Amber', bg: '#fef3c7', text: '#92400e', border: '#f59e0b' },
  cyan: { id: 'cyan', nameZh: '超純水天青', nameEn: 'Clean Cyan', bg: '#e0f2fe', text: '#0369a1', border: '#0284c7' },
  emerald: { id: 'emerald', nameZh: '合格放行綠', nameEn: 'Pass Emerald', bg: '#dcfce7', text: '#166534', border: '#22c55e' }
};

/**
 * 安全取得 localStorage 物件（相容 Node 測試與隱私瀏覽模式）。
 *
 * @returns {Storage | null}
 */
function getStorage() {
  try {
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
      return globalThis.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * 檢查是否為一般鍵值物件。
 *
 * @param {unknown} value
 * @returns {value is Record<string, unknown>}
 */
function isPlainObject(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

/**
 * 遞迴檢查是否含有原型污染鍵值。
 *
 * @param {unknown} value
 * @returns {boolean}
 */
function hasUnsafeKeys(value) {
  if (!value || typeof value !== 'object') return false;
  if (Array.isArray(value)) return value.some(item => hasUnsafeKeys(item));
  for (const key of Object.getOwnPropertyNames(value)) {
    if (FORBIDDEN_KEYS.has(key) || hasUnsafeKeys(value[key])) return true;
  }
  return false;
}

/**
 * 觸發全站學習狀態變更事件（僅於瀏覽器環境執行）。
 *
 * @param {Record<string, unknown>} detail
 */
function emitNotebookChanged(detail = {}) {
  try {
    if (
      typeof window !== 'undefined' &&
      typeof window.dispatchEvent === 'function' &&
      typeof CustomEvent === 'function'
    ) {
      window.dispatchEvent(new CustomEvent(LEARNING_STATE_EVENT, { detail }));
    }
  } catch {
    // 略過非瀏覽器或受限環境
  }
}

/**
 * 安全寫入 localStorage。
 *
 * @param {string} key
 * @param {unknown} value
 * @returns {{ ok: boolean, error?: string }}
 */
function writeStorageJson(key, value) {
  const storage = getStorage();
  if (!storage) {
    return { ok: false, error: 'localStorage is not available.' };
  }
  try {
    storage.setItem(key, JSON.stringify(value));
    return { ok: true };
  } catch (err) {
    console.warn(`Failed to write ${key}:`, err);
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Storage write failed.'
    };
  }
}

/**
 * 讀取原始筆記儲存物件。
 *
 * @returns {Record<string, { text: string, updatedAt: string }>}
 */
function readNotesStore() {
  const storage = getStorage();
  if (!storage) return {};
  try {
    const raw = storage.getItem(STORAGE_NOTES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!isPlainObject(parsed) || hasUnsafeKeys(parsed)) return {};
    const normalized = {};
    for (const [chId, entry] of Object.entries(parsed)) {
      if (FORBIDDEN_KEYS.has(chId) || !chId.trim()) continue;
      if (typeof entry === 'string') {
        if (entry.trim()) {
          normalized[chId] = { text: entry, updatedAt: '' };
        }
      } else if (isPlainObject(entry) && typeof entry.text === 'string') {
        if (entry.text.trim()) {
          normalized[chId] = {
            text: entry.text,
            updatedAt: typeof entry.updatedAt === 'string' ? entry.updatedAt : ''
          };
        }
      }
    }
    return normalized;
  } catch {
    return {};
  }
}

/**
 * 讀取章節研習筆記純文字（相容 `{ text, updatedAt }` 與舊版字串格式）。
 *
 * @param {string} chId 章節代碼
 * @returns {string}
 */
export function getChapterNote(chId) {
  if (typeof chId !== 'string' || !chId.trim()) return '';
  const store = readNotesStore();
  const entry = store[chId.trim()];
  if (!entry) return '';
  return typeof entry.text === 'string' ? entry.text : '';
}

/**
 * 讀取單一章節完整筆記紀錄（含更新時間戳記）。
 *
 * @param {string} chId 章節代碼
 * @returns {{ chId: string, text: string, updatedAt: string } | null}
 */
export function getChapterNoteRecord(chId) {
  if (typeof chId !== 'string' || !chId.trim()) return null;
  const id = chId.trim();
  const store = readNotesStore();
  const entry = store[id];
  if (!entry || !entry.text.trim()) return null;
  return {
    chId: id,
    text: entry.text,
    updatedAt: entry.updatedAt || ''
  };
}

/**
 * 取得所有非空白章節筆記對照表。
 *
 * @returns {Record<string, { text: string, updatedAt: string }>}
 */
export function getAllChapterNotes() {
  return readNotesStore();
}

/**
 * 儲存章節研習筆記；若內容為空則清除該章紀錄。
 *
 * @param {string} chId 章節代碼
 * @param {string} noteText 筆記內容
 * @returns {{ ok: boolean, saved: boolean, updatedAt?: string, error?: string }}
 */
export function saveChapterNote(chId, noteText) {
  const id = typeof chId === 'string' ? chId.trim() : '';
  if (!id || FORBIDDEN_KEYS.has(id)) {
    return { ok: false, saved: false, error: 'Invalid chapter ID.' };
  }
  const store = readNotesStore();
  const trimmed = typeof noteText === 'string' ? noteText.trim() : '';
  let updatedAt = '';
  if (trimmed) {
    updatedAt = new Date().toISOString();
    store[id] = {
      text: trimmed,
      updatedAt
    };
  } else {
    delete store[id];
  }
  const res = writeStorageJson(STORAGE_NOTES_KEY, store);
  if (!res.ok) {
    return { ok: false, saved: false, error: res.error };
  }
  emitNotebookChanged({ source: 'notebook', action: trimmed ? 'saveNote' : 'clearNote', chId: id });
  return { ok: true, saved: Boolean(trimmed), ...(updatedAt ? { updatedAt } : {}) };
}

/**
 * 清除指定章節的研習筆記。
 *
 * @param {string} chId 章節代碼
 * @returns {{ ok: boolean, cleared: boolean, error?: string }}
 */
export function clearChapterNote(chId) {
  const id = typeof chId === 'string' ? chId.trim() : '';
  if (!id || FORBIDDEN_KEYS.has(id)) {
    return { ok: false, cleared: false, error: 'Invalid chapter ID.' };
  }
  const store = readNotesStore();
  const existed = Object.prototype.hasOwnProperty.call(store, id);
  if (!existed) {
    return { ok: true, cleared: false };
  }
  delete store[id];
  const res = writeStorageJson(STORAGE_NOTES_KEY, store);
  if (!res.ok) {
    return { ok: false, cleared: false, error: res.error };
  }
  emitNotebookChanged({ source: 'notebook', action: 'clearNote', chId: id });
  return { ok: true, cleared: true };
}

/**
 * 讀取所有高亮標記。
 *
 * @returns {Array<{ id: string, chId: string, text: string, color: string, createdAt: string, sectionId?: string, occurrence?: number }>}
 */
export function getAllHighlights() {
  const storage = getStorage();
  if (!storage) return [];
  try {
    const raw = storage.getItem(STORAGE_HIGHLIGHTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || hasUnsafeKeys(parsed)) return [];
    return parsed.filter(item => isPlainObject(item) && typeof item.id === 'string' && typeof item.chId === 'string' && typeof item.text === 'string');
  } catch {
    return [];
  }
}

/**
 * 取出劃記的位置欄位：全章文字裡的起點與長度，加上前後各一小段文字，課文前面多出或少了內容時用來找回原位。
 * 缺任何一項就當成沒有位置的舊紀錄。
 *
 * @param {Record<string, unknown>} raw
 * @returns {{ start: number, length: number, before: string, after: string } | {}}
 */
export function highlightAnchor(raw) {
  const { start, length, before, after } = raw;
  if (!Number.isInteger(start) || start < 0 || !Number.isInteger(length) || length < 1) return {};
  if (typeof before !== 'string' || typeof after !== 'string') return {};
  return { start, length, before: before.slice(-40), after: after.slice(0, 40) };
}

/**
 * 新增一段高亮標記（相容 3 參數舊式呼叫與 4 參數位置中繼資料）。
 *
 * @param {string} chId 章節代碼
 * @param {string} text 標記文字
 * @param {'amber'|'cyan'|'emerald'} [color='amber'] 色彩
 * @param {{ sectionId?: string, occurrence?: number }} [meta] 選填段落、出現序號與位置（見 highlightAnchor）
 * @returns {{ ok: boolean, id?: string, chId?: string, text?: string, color?: string, createdAt?: string, sectionId?: string, occurrence?: number, error?: string } | null}
 */
export function addHighlight(chId, text, color = 'amber', meta = undefined) {
  const id = typeof chId === 'string' ? chId.trim() : '';
  const trimmed = typeof text === 'string' ? text.trim() : '';
  if (!id || !trimmed) return null;

  const list = getAllHighlights();
  const item = {
    id: `hl_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    chId: id,
    text: trimmed.slice(0, 300),
    color: HIGHLIGHT_COLORS[color] ? color : 'amber',
    createdAt: new Date().toISOString()
  };

  if (isPlainObject(meta)) {
    if (typeof meta.sectionId === 'string' && meta.sectionId.trim()) {
      item.sectionId = meta.sectionId.trim();
    }
    if (Number.isInteger(meta.occurrence) && meta.occurrence >= 0) {
      item.occurrence = meta.occurrence;
    }
    Object.assign(item, highlightAnchor(meta));
  }

  const nextList = [item, ...list].slice(0, 200);
  const res = writeStorageJson(STORAGE_HIGHLIGHTS_KEY, nextList);
  if (!res.ok) {
    return { ok: false, error: res.error };
  }
  emitNotebookChanged({ source: 'notebook', action: 'addHighlight', chId: id, hlId: item.id });
  return { ...item, ok: true };
}

/**
 * 刪除高亮標記。
 *
 * @param {string} hlId 標記識別碼
 * @returns {{ ok: boolean, removed: boolean, error?: string }}
 */
export function removeHighlight(hlId) {
  if (typeof hlId !== 'string' || !hlId.trim()) {
    return { ok: false, removed: false, error: 'Invalid highlight ID.' };
  }
  const current = getAllHighlights();
  const next = current.filter(h => h.id !== hlId);
  const removed = next.length !== current.length;
  const res = writeStorageJson(STORAGE_HIGHLIGHTS_KEY, next);
  if (!res.ok) {
    return { ok: false, removed: false, error: res.error };
  }
  emitNotebookChanged({ source: 'notebook', action: 'removeHighlight', hlId });
  return { ok: true, removed };
}

/**
 * 批次匯入章節筆記與螢光筆標記（驗證欄位並觸發狀態同步事件）。
 *
 * @param {{ notes?: Record<string, string | { text: string, updatedAt?: string }>, highlights?: Array<Record<string, unknown>> }} payload
 * @returns {{ ok: boolean, notesCount?: number, highlightsCount?: number, error?: string }}
 */
export function importNotebookData(payload) {
  if (!isPlainObject(payload) || hasUnsafeKeys(payload)) {
    return { ok: false, error: 'Invalid notebook import payload.' };
  }

  let notesCount = Object.keys(readNotesStore()).length;
  let highlightsCount = getAllHighlights().length;

  if (payload.notes !== undefined) {
    if (!isPlainObject(payload.notes)) {
      return { ok: false, error: 'notes must be a plain object.' };
    }
    const cleanNotes = {};
    for (const [chId, entry] of Object.entries(payload.notes)) {
      if (FORBIDDEN_KEYS.has(chId) || !chId.trim()) continue;
      if (typeof entry === 'string') {
        if (entry.trim()) {
          cleanNotes[chId.trim()] = {
            text: entry.trim(),
            updatedAt: new Date().toISOString()
          };
        }
      } else if (isPlainObject(entry) && typeof entry.text === 'string') {
        if (entry.text.trim()) {
          cleanNotes[chId.trim()] = {
            text: entry.text.trim(),
            updatedAt: typeof entry.updatedAt === 'string' ? entry.updatedAt : new Date().toISOString()
          };
        }
      } else {
        return { ok: false, error: `Invalid note format for "${chId}".` };
      }
    }
    const res = writeStorageJson(STORAGE_NOTES_KEY, cleanNotes);
    if (!res.ok) return { ok: false, error: res.error };
    notesCount = Object.keys(cleanNotes).length;
  }

  if (payload.highlights !== undefined) {
    if (!Array.isArray(payload.highlights)) {
      return { ok: false, error: 'highlights must be an array.' };
    }
    const cleanHighlights = [];
    for (const item of payload.highlights) {
      if (!isPlainObject(item) || typeof item.chId !== 'string' || typeof item.text !== 'string') {
        return { ok: false, error: 'Invalid highlight entry in import payload.' };
      }
      const trimmedText = item.text.trim();
      if (!item.chId.trim() || !trimmedText) continue;
      const entry = {
        id: typeof item.id === 'string' && item.id.trim()
          ? item.id.trim()
          : `hl_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        chId: item.chId.trim(),
        text: trimmedText.slice(0, 300),
        color: HIGHLIGHT_COLORS[item.color] ? item.color : 'amber',
        createdAt: typeof item.createdAt === 'string' ? item.createdAt : new Date().toISOString()
      };
      if (typeof item.sectionId === 'string' && item.sectionId.trim()) {
        entry.sectionId = item.sectionId.trim();
      }
      if (Number.isInteger(item.occurrence) && item.occurrence >= 0) {
        entry.occurrence = item.occurrence;
      }
      Object.assign(entry, highlightAnchor(item));
      cleanHighlights.push(entry);
    }
    const sliced = cleanHighlights.slice(0, 200);
    const res = writeStorageJson(STORAGE_HIGHLIGHTS_KEY, sliced);
    if (!res.ok) return { ok: false, error: res.error };
    highlightsCount = sliced.length;
  }

  emitNotebookChanged({ source: 'notebook', action: 'import' });
  return { ok: true, notesCount, highlightsCount };
}

/**
 * 匯出個人研習筆記為 Markdown 文件。
 * 僅在實際存在非空白筆記時才輸出筆記章節標題，避免輸出空標題。
 *
 * @param {'zh'|'en'} [lang='zh'] 語系
 * @returns {string}
 */
export function exportNotebookToMarkdown(lang = 'zh') {
  const isEn = lang === 'en';
  let md = isEn
    ? `# Semiconductor Knowledge Hub - Engineering Study Notes\n> Exported on ${new Date().toISOString().slice(0, 10)}\n\n`
    : `# 半導體製造概論知識庫 · 個人工程研習筆記\n> 匯出日期：${new Date().toISOString().slice(0, 10)}\n\n`;

  // 1. 章節便簽（先確認至少有一筆非空白筆記再輸出標題）
  const notes = readNotesStore();
  const nonEmptyNoteIds = Object.keys(notes).filter(k => getChapterNote(k).trim());
  if (nonEmptyNoteIds.length > 0) {
    md += isEn ? `## Chapter Study Notes\n\n` : `## 章節實務研習筆記\n\n`;
    for (const chId of nonEmptyNoteIds) {
      const noteText = getChapterNote(chId).trim();
      md += `### ${chId.toUpperCase()}\n- ${noteText}\n\n`;
    }
  }

  // 2. 劃記重點
  const hls = getAllHighlights();
  if (hls.length > 0) {
    md += isEn ? `## Highlighted Insights\n\n` : `## 經典重點標記摘錄\n\n`;
    for (const h of hls) {
      md += `- **[${h.chId.toUpperCase()}]** *"${h.text}"*\n`;
    }
  }

  return md;
}
