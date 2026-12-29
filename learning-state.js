/**
 * learning-state.js
 * Unified client-side learning state manager for Semiconductor Knowledge Hub (v4.0 Phase 2).
 *
 * Manages all 11 learning-state localStorage keys safely (with try/catch around storage
 * access for private-browsing / QuotaExceededError safety), emits
 * `skh:learning-state-changed` events on mutations, and provides validated JSON
 * export/import (`skh-learning-backup-v1`).
 *
 * Never reads or modifies the preferred-language storage key (owned exclusively by `extended-exploration.js`).
 */

import { highlightAnchor } from './data/notebook-manager.js';

export const LEARNING_STATE_EVENT = 'skh:learning-state-changed';
export const LEARNING_BACKUP_SCHEMA = 'skh-learning-backup-v1';
export const LEARNING_BACKUP_VERSION = '4.0.0';

export const LEARNING_STATE_KEYS = Object.freeze({
  readChapters: 'semi_read_chapters',
  lastRead: 'semi_last_read',
  bookmarkedChapters: 'semi_bookmarked_chapters',
  exploredModels: 'semi_explored_models',
  chapterNotes: 'semi_user_chapter_notes',
  highlights: 'semi_user_highlights',
  worksheets8d: 'semi_8d_worksheets',
  quizRecords: 'semi_quiz_records',
  scenarioPractice: 'semi_scenario_practice',
  signalPractice: 'semi_signal_practice',
  ocapDrills: 'semi_ocap_drills'
});

const ALL_MANAGED_KEYS = Object.freeze(Object.values(LEARNING_STATE_KEYS));
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const DEFAULT_TOTAL_CHAPTERS = 28;
const DEFAULT_TOTAL_QUESTIONS = 112;

/**
 * Resolve localStorage safely in both browser and Node environments.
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
 * Read and JSON-parse a localStorage key safely.
 *
 * @template T
 * @param {string} key
 * @param {T} fallback
 * @returns {T}
 */
function readJsonKey(key, fallback) {
  const storage = getStorage();
  if (!storage) return fallback;
  try {
    const raw = storage.getItem(key);
    if (raw === null || raw === '') return fallback;
    const parsed = JSON.parse(raw);
    return parsed === undefined || parsed === null ? fallback : parsed;
  } catch {
    return fallback;
  }
}

/**
 * Serialize and write a value to localStorage inside try/catch.
 *
 * @param {string} key
 * @param {unknown} value
 * @returns {{ ok: boolean, error?: string }}
 */
function writeJsonKey(key, value) {
  const storage = getStorage();
  if (!storage) {
    return { ok: false, error: 'localStorage is not available.' };
  }
  try {
    storage.setItem(key, JSON.stringify(value));
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to write localStorage.'
    };
  }
}

/**
 * Dispatch the global learning state mutation event in browser contexts.
 *
 * @param {Record<string, unknown>} detail
 */
function emitLearningStateChanged(detail = {}) {
  try {
    if (
      typeof window !== 'undefined' &&
      typeof window.dispatchEvent === 'function' &&
      typeof CustomEvent === 'function'
    ) {
      window.dispatchEvent(new CustomEvent(LEARNING_STATE_EVENT, { detail }));
    }
  } catch {
    // Ignore event dispatch failures in restricted environments.
  }
}

/**
 * Check if a value is a non-null plain object (not an array).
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
 * Recursively check parsed JSON structures for prototype-pollution keys.
 *
 * @param {unknown} value
 * @returns {boolean} True if any forbidden key is present.
 */
function hasUnsafeKeys(value) {
  if (!value || typeof value !== 'object') return false;
  if (Array.isArray(value)) {
    return value.some(item => hasUnsafeKeys(item));
  }
  const keys = Object.getOwnPropertyNames(value);
  for (const key of keys) {
    if (FORBIDDEN_KEYS.has(key)) return true;
    if (hasUnsafeKeys(value[key])) return true;
  }
  return false;
}

/**
 * Normalize an ID list into deduplicated non-empty strings.
 *
 * @param {unknown} raw
 * @returns {string[]}
 */
function normalizeIdList(raw) {
  if (!Array.isArray(raw)) return [];
  const seen = new Set();
  const out = [];
  for (const item of raw) {
    if (typeof item === 'string') {
      const trimmed = item.trim();
      if (trimmed && !seen.has(trimmed)) {
        seen.add(trimmed);
        out.push(trimmed);
      }
    }
  }
  return out;
}

/**
 * Extract plain note text from either legacy string or `{ text, updatedAt }` entry.
 *
 * @param {unknown} entry
 * @returns {string}
 */
function extractNoteText(entry) {
  if (typeof entry === 'string') return entry;
  if (isPlainObject(entry) && typeof entry.text === 'string') return entry.text;
  return '';
}

/**
 * Return all chapter IDs marked as read.
 *
 * @returns {string[]}
 */
export function getReadChapters() {
  return normalizeIdList(readJsonKey(LEARNING_STATE_KEYS.readChapters, []));
}

/**
 * Check whether a specific chapter ID is marked as read.
 *
 * @param {string} chId
 * @returns {boolean}
 */
export function isChapterRead(chId) {
  if (typeof chId !== 'string' || !chId.trim()) return false;
  return getReadChapters().includes(chId.trim());
}

/**
 * Mark a chapter ID as read and persist to localStorage.
 *
 * @param {string} chId
 * @returns {{ ok: boolean, changed: boolean, chapters: string[], error?: string }}
 */
export function markChapterRead(chId) {
  const id = typeof chId === 'string' ? chId.trim() : '';
  const current = getReadChapters();
  if (!id) {
    return { ok: false, changed: false, chapters: current, error: 'Invalid chapter ID.' };
  }
  if (current.includes(id)) {
    return { ok: true, changed: false, chapters: current };
  }
  const next = [...current, id];
  const res = writeJsonKey(LEARNING_STATE_KEYS.readChapters, next);
  if (!res.ok) {
    return { ok: false, changed: false, chapters: current, error: res.error };
  }
  emitLearningStateChanged({ source: 'read', action: 'mark', chId: id });
  return { ok: true, changed: true, chapters: next };
}

/**
 * Unmark a chapter ID as read and persist to localStorage.
 *
 * @param {string} chId
 * @returns {{ ok: boolean, changed: boolean, chapters: string[], error?: string }}
 */
export function unmarkChapterRead(chId) {
  const id = typeof chId === 'string' ? chId.trim() : '';
  const current = getReadChapters();
  if (!id) {
    return { ok: false, changed: false, chapters: current, error: 'Invalid chapter ID.' };
  }
  if (!current.includes(id)) {
    return { ok: true, changed: false, chapters: current };
  }
  const next = current.filter(item => item !== id);
  const res = writeJsonKey(LEARNING_STATE_KEYS.readChapters, next);
  if (!res.ok) {
    return { ok: false, changed: false, chapters: current, error: res.error };
  }
  emitLearningStateChanged({ source: 'read', action: 'unmark', chId: id });
  return { ok: true, changed: true, chapters: next };
}

/**
 * Toggle read completion state for a chapter ID.
 *
 * @param {string} chId
 * @returns {{ ok: boolean, read: boolean, chapters: string[], error?: string }}
 */
export function toggleChapterRead(chId) {
  const id = typeof chId === 'string' ? chId.trim() : '';
  if (!id) {
    return { ok: false, read: false, chapters: getReadChapters(), error: 'Invalid chapter ID.' };
  }
  if (isChapterRead(id)) {
    const res = unmarkChapterRead(id);
    return { ok: res.ok, read: res.ok ? false : true, chapters: res.chapters, ...(res.error ? { error: res.error } : {}) };
  }
  const res = markChapterRead(id);
  return { ok: res.ok, read: res.ok ? true : false, chapters: res.chapters, ...(res.error ? { error: res.error } : {}) };
}

/**
 * Read the last-visited chapter record.
 *
 * @returns {{ id: string, ts: number } | null}
 */
export function getLastRead() {
  const raw = readJsonKey(LEARNING_STATE_KEYS.lastRead, null);
  if (!isPlainObject(raw) || typeof raw.id !== 'string' || !raw.id.trim()) {
    return null;
  }
  return {
    id: raw.id.trim(),
    ts: typeof raw.ts === 'number' && Number.isFinite(raw.ts) ? raw.ts : Date.now()
  };
}

/**
 * Persist the last-visited chapter ID with timestamp.
 *
 * @param {string} chId
 * @returns {{ ok: boolean, lastRead: { id: string, ts: number } | null, error?: string }}
 */
export function setLastRead(chId) {
  const id = typeof chId === 'string' ? chId.trim() : '';
  if (!id) {
    return { ok: false, lastRead: getLastRead(), error: 'Invalid chapter ID.' };
  }
  const record = { id, ts: Date.now() };
  const res = writeJsonKey(LEARNING_STATE_KEYS.lastRead, record);
  if (!res.ok) {
    return { ok: false, lastRead: getLastRead(), error: res.error };
  }
  emitLearningStateChanged({ source: 'lastRead', chId: id });
  return { ok: true, lastRead: record };
}

/**
 * Return all bookmarked chapter IDs.
 *
 * @returns {string[]}
 */
export function getBookmarkedChapters() {
  return normalizeIdList(readJsonKey(LEARNING_STATE_KEYS.bookmarkedChapters, []));
}

/**
 * Toggle bookmark state for a chapter ID.
 *
 * @param {string} chId
 * @returns {{ ok: boolean, bookmarked: boolean, chapters: string[], error?: string }}
 */
export function toggleChapterBookmark(chId) {
  const id = typeof chId === 'string' ? chId.trim() : '';
  const current = getBookmarkedChapters();
  if (!id) {
    return { ok: false, bookmarked: false, chapters: current, error: 'Invalid chapter ID.' };
  }
  const exists = current.includes(id);
  const next = exists ? current.filter(item => item !== id) : [...current, id];
  const res = writeJsonKey(LEARNING_STATE_KEYS.bookmarkedChapters, next);
  if (!res.ok) {
    return { ok: false, bookmarked: exists, chapters: current, error: res.error };
  }
  emitLearningStateChanged({ source: 'bookmark', action: exists ? 'remove' : 'add', chId: id });
  return { ok: true, bookmarked: !exists, chapters: next };
}

/**
 * Return all chapter IDs whose interactive engineering model has been explored.
 *
 * @returns {string[]}
 */
export function getExploredModels() {
  return normalizeIdList(readJsonKey(LEARNING_STATE_KEYS.exploredModels, []));
}

/**
 * Mark a chapter's interactive engineering model as explored.
 *
 * @param {string} chId
 * @returns {{ ok: boolean, changed: boolean, models: string[], error?: string }}
 */
export function markModelExplored(chId) {
  const id = typeof chId === 'string' ? chId.trim() : '';
  const current = getExploredModels();
  if (!id) {
    return { ok: false, changed: false, models: current, error: 'Invalid chapter ID.' };
  }
  if (current.includes(id)) {
    return { ok: true, changed: false, models: current };
  }
  const next = [...current, id];
  const res = writeJsonKey(LEARNING_STATE_KEYS.exploredModels, next);
  if (!res.ok) {
    return { ok: false, changed: false, models: current, error: res.error };
  }
  emitLearningStateChanged({ source: 'exploredModel', chId: id });
  return { ok: true, changed: true, models: next };
}

/**
 * Normalize a quiz record entry safely.
 *
 * @param {unknown} raw
 * @returns {{ bestScore: number, total: number, attempts: number, lastAttemptAt: string, wrongIndices: number[] } | null}
 */
function normalizeQuizRecord(raw) {
  if (!isPlainObject(raw)) return null;
  const total = Number.isFinite(raw.total) && raw.total >= 0 ? Math.floor(raw.total) : 0;
  const bestScore = Number.isFinite(raw.bestScore) && raw.bestScore >= 0 ? Math.floor(raw.bestScore) : 0;
  const attempts = Number.isFinite(raw.attempts) && raw.attempts >= 0 ? Math.floor(raw.attempts) : 0;
  const lastAttemptAt = typeof raw.lastAttemptAt === 'string' ? raw.lastAttemptAt : '';
  const wrongSet = new Set();
  if (Array.isArray(raw.wrongIndices)) {
    for (const idx of raw.wrongIndices) {
      if (Number.isInteger(idx) && idx >= 0) wrongSet.add(idx);
    }
  }
  return {
    bestScore,
    total,
    attempts,
    lastAttemptAt,
    wrongIndices: [...wrongSet].sort((a, b) => a - b)
  };
}

/**
 * Read persisted quiz records keyed by chapter ID.
 *
 * @returns {Record<string, { bestScore: number, total: number, attempts: number, lastAttemptAt: string, wrongIndices: number[] }>}
 */
export function getQuizRecords() {
  const raw = readJsonKey(LEARNING_STATE_KEYS.quizRecords, {});
  if (!isPlainObject(raw) || hasUnsafeKeys(raw)) return {};
  const out = {};
  for (const [chId, entry] of Object.entries(raw)) {
    if (FORBIDDEN_KEYS.has(chId)) continue;
    const normalized = normalizeQuizRecord(entry);
    if (normalized) out[chId] = normalized;
  }
  return out;
}

/**
 * Record the result of a completed chapter quiz attempt.
 *
 * @param {string} chId
 * @param {{ score: number, total: number, wrongIndices?: number[] }} result
 * @returns {{ ok: boolean, record: ReturnType<typeof normalizeQuizRecord>, error?: string }}
 */
export function recordQuizResult(chId, result) {
  const id = typeof chId === 'string' ? chId.trim() : '';
  if (!id || !isPlainObject(result)) {
    return { ok: false, record: null, error: 'Invalid quiz result parameters.' };
  }
  const records = getQuizRecords();
  const prev = records[id] || { bestScore: 0, total: 0, attempts: 0, lastAttemptAt: '', wrongIndices: [] };
  const safeTotal = Number.isFinite(result.total) && result.total >= 0 ? Math.floor(result.total) : prev.total;
  const rawScore = Number.isFinite(result.score) && result.score >= 0 ? Math.floor(result.score) : 0;
  const safeScore = safeTotal > 0 ? Math.min(rawScore, safeTotal) : rawScore;
  const wrongSet = new Set();
  if (Array.isArray(result.wrongIndices)) {
    for (const idx of result.wrongIndices) {
      if (Number.isInteger(idx) && idx >= 0) wrongSet.add(idx);
    }
  }
  const nextRecord = {
    bestScore: Math.max(prev.bestScore, safeScore),
    total: safeTotal,
    attempts: prev.attempts + 1,
    lastAttemptAt: new Date().toISOString(),
    wrongIndices: [...wrongSet].sort((a, b) => a - b)
  };
  const nextRecords = { ...records, [id]: nextRecord };
  const res = writeJsonKey(LEARNING_STATE_KEYS.quizRecords, nextRecords);
  if (!res.ok) {
    return { ok: false, record: prev, error: res.error };
  }
  emitLearningStateChanged({ source: 'quiz', chId: id, record: nextRecord });
  return { ok: true, record: nextRecord };
}

/**
 * Add one wrong answer as soon as it is submitted, so closing the quiz halfway keeps it for review.
 * Best score and attempts still change only when the quiz is completed (recordQuizResult).
 *
 * @param {string} chId
 * @param {number} qIdx
 * @param {number} total
 * @returns {{ ok: boolean, error?: string }}
 */
export function recordWrongQuestion(chId, qIdx, total) {
  const id = typeof chId === 'string' ? chId.trim() : '';
  if (!id || !Number.isInteger(qIdx) || qIdx < 0) return { ok: false, error: 'Invalid wrong question.' };
  const records = getQuizRecords();
  const prev = records[id] || { bestScore: 0, total, attempts: 0, lastAttemptAt: '', wrongIndices: [] };
  if (prev.wrongIndices.includes(qIdx)) return { ok: true };
  const record = { ...prev, wrongIndices: [...prev.wrongIndices, qIdx].sort((a, b) => a - b) };
  const res = writeJsonKey(LEARNING_STATE_KEYS.quizRecords, { ...records, [id]: record });
  if (!res.ok) return { ok: false, error: res.error };
  emitLearningStateChanged({ source: 'quiz', chId: id, record });
  return { ok: true };
}

/**
 * Return flattened list of wrong questions across all chapters.
 *
 * @returns {Array<{ chId: string, qIdx: number }>}
 */
export function getWrongQuestions() {
  const records = getQuizRecords();
  const list = [];
  for (const [chId, rec] of Object.entries(records)) {
    for (const qIdx of rec.wrongIndices) {
      list.push({ chId, qIdx });
    }
  }
  return list;
}

/**
 * Remove a specific question index from a chapter's wrong-question list.
 *
 * @param {string} chId
 * @param {number} qIdx
 * @returns {{ ok: boolean, changed: boolean, record: ReturnType<typeof normalizeQuizRecord>, error?: string }}
 */
export function clearWrongQuestion(chId, qIdx) {
  const id = typeof chId === 'string' ? chId.trim() : '';
  const records = getQuizRecords();
  const prev = records[id];
  if (!id || !prev || !Number.isInteger(qIdx) || qIdx < 0) {
    return { ok: false, changed: false, record: prev || null, error: 'Wrong question entry not found.' };
  }
  if (!prev.wrongIndices.includes(qIdx)) {
    return { ok: true, changed: false, record: prev };
  }
  const nextRecord = {
    ...prev,
    wrongIndices: prev.wrongIndices.filter(idx => idx !== qIdx)
  };
  const nextRecords = { ...records, [id]: nextRecord };
  const res = writeJsonKey(LEARNING_STATE_KEYS.quizRecords, nextRecords);
  if (!res.ok) {
    return { ok: false, changed: false, record: prev, error: res.error };
  }
  emitLearningStateChanged({ source: 'quiz', action: 'clearWrong', chId: id, qIdx });
  return { ok: true, changed: true, record: nextRecord };
}

/**
 * Summarize quiz mastery across chapters and total questions.
 *
 * @param {number} [totalChapters=28]
 * @param {number} [totalQuestions=112]
 * @returns {{ attemptedChapters: number, masteredChapters: number, totalChapters: number, bestScoreTotal: number, totalQuestions: number, wrongCount: number, percentage: number }}
 */
export function getQuizMasterySummary(totalChapters = DEFAULT_TOTAL_CHAPTERS, totalQuestions = DEFAULT_TOTAL_QUESTIONS) {
  const safeChapters = Number.isFinite(totalChapters) && totalChapters > 0 ? totalChapters : DEFAULT_TOTAL_CHAPTERS;
  const safeQuestions = Number.isFinite(totalQuestions) && totalQuestions > 0 ? totalQuestions : DEFAULT_TOTAL_QUESTIONS;
  const records = getQuizRecords();
  const entries = Object.values(records);
  let attemptedChapters = 0;
  let masteredChapters = 0;
  let bestScoreTotal = 0;
  let wrongCount = 0;

  for (const rec of entries) {
    if (rec.attempts > 0 || rec.bestScore > 0) {
      attemptedChapters += 1;
    }
    if (rec.total > 0 && (rec.bestScore / rec.total) >= 0.75) {
      masteredChapters += 1;
    }
    bestScoreTotal += rec.bestScore;
    wrongCount += rec.wrongIndices.length;
  }

  const boundedCorrect = Math.min(bestScoreTotal, safeQuestions);
  const percentage = safeQuestions > 0 ? Math.round((boundedCorrect / safeQuestions) * 100) : 0;

  return {
    attemptedChapters,
    masteredChapters,
    totalChapters: safeChapters,
    bestScoreTotal: boundedCorrect,
    totalQuestions: safeQuestions,
    wrongCount,
    percentage
  };
}

/**
 * Read persisted scenario practice answers keyed by scenario ID.
 *
 * @returns {Record<string, { selected: number, correct: boolean, completedAt: string }>}
 */
export function getScenarioPractice() {
  const raw = readJsonKey(LEARNING_STATE_KEYS.scenarioPractice, {});
  if (!isPlainObject(raw) || hasUnsafeKeys(raw)) return {};
  const out = {};
  for (const [scenarioId, entry] of Object.entries(raw)) {
    if (FORBIDDEN_KEYS.has(scenarioId) || !isPlainObject(entry)) continue;
    if (Number.isInteger(entry.selected) && entry.selected >= 0 && typeof entry.correct === 'boolean') {
      out[scenarioId] = {
        selected: entry.selected,
        correct: entry.correct,
        completedAt: typeof entry.completedAt === 'string' ? entry.completedAt : ''
      };
    }
  }
  return out;
}

/**
 * Save a scenario practice attempt.
 *
 * @param {string} scenarioId
 * @param {number} selected
 * @param {boolean} correct
 * @returns {{ ok: boolean, record: { selected: number, correct: boolean, completedAt: string } | null, error?: string }}
 */
export function saveScenarioPractice(scenarioId, selected, correct) {
  const id = typeof scenarioId === 'string' ? scenarioId.trim() : '';
  if (!id || !Number.isInteger(selected) || selected < 0 || typeof correct !== 'boolean') {
    return { ok: false, record: null, error: 'Invalid scenario practice parameters.' };
  }
  const current = getScenarioPractice();
  const record = {
    selected,
    correct,
    completedAt: new Date().toISOString()
  };
  const next = { ...current, [id]: record };
  const res = writeJsonKey(LEARNING_STATE_KEYS.scenarioPractice, next);
  if (!res.ok) {
    return { ok: false, record: current[id] || null, error: res.error };
  }
  emitLearningStateChanged({ source: 'scenarioPractice', scenarioId: id, record });
  return { ok: true, record };
}

/**
 * Clear one scenario practice entry or all entries when `scenarioId` is omitted.
 *
 * @param {string} [scenarioId]
 * @returns {{ ok: boolean, error?: string }}
 */
export function clearScenarioPractice(scenarioId) {
  const current = getScenarioPractice();
  let next;
  if (typeof scenarioId === 'string' && scenarioId.trim()) {
    const id = scenarioId.trim();
    next = { ...current };
    delete next[id];
  } else {
    next = {};
  }
  const res = writeJsonKey(LEARNING_STATE_KEYS.scenarioPractice, next);
  if (!res.ok) {
    return { ok: false, error: res.error };
  }
  emitLearningStateChanged({ source: 'scenarioPractice', action: 'clear', scenarioId: scenarioId || null });
  return { ok: true };
}

/**
 * Read persisted SPC signal reading practice state.
 *
 * @returns {{ completedExamples: string[], totalChecks: number, lastExample: string, lastPracticedAt: string }}
 */
export function getSignalPractice() {
  const raw = readJsonKey(LEARNING_STATE_KEYS.signalPractice, null);
  if (!isPlainObject(raw) || hasUnsafeKeys(raw)) {
    return { completedExamples: [], totalChecks: 0, lastExample: '', lastPracticedAt: '' };
  }
  return {
    completedExamples: normalizeIdList(raw.completedExamples),
    totalChecks: Number.isInteger(raw.totalChecks) && raw.totalChecks >= 0 ? raw.totalChecks : 0,
    lastExample: typeof raw.lastExample === 'string' ? raw.lastExample : '',
    lastPracticedAt: typeof raw.lastPracticedAt === 'string' ? raw.lastPracticedAt : ''
  };
}

/**
 * Record an SPC signal reading example practice interaction.
 *
 * @param {string} exampleId
 * @returns {{ ok: boolean, state: ReturnType<typeof getSignalPractice>, error?: string }}
 */
export function recordSignalPractice(exampleId) {
  const id = typeof exampleId === 'string' ? exampleId.trim() : '';
  const prev = getSignalPractice();
  if (!id) {
    return { ok: false, state: prev, error: 'Invalid signal example ID.' };
  }
  const completedExamples = prev.completedExamples.includes(id)
    ? prev.completedExamples
    : [...prev.completedExamples, id];
  const next = {
    completedExamples,
    totalChecks: prev.totalChecks + 1,
    lastExample: id,
    lastPracticedAt: new Date().toISOString()
  };
  const res = writeJsonKey(LEARNING_STATE_KEYS.signalPractice, next);
  if (!res.ok) {
    return { ok: false, state: prev, error: res.error };
  }
  emitLearningStateChanged({ source: 'signalPractice', exampleId: id, state: next });
  return { ok: true, state: next };
}

/**
 * Read persisted OCAP drill records keyed by chapter ID.
 *
 * @returns {Record<string, { completed: number, bestScore: number, lastOutcome: string, lastDrillAt: string }>}
 */
export function getOcapDrills() {
  const raw = readJsonKey(LEARNING_STATE_KEYS.ocapDrills, {});
  if (!isPlainObject(raw) || hasUnsafeKeys(raw)) return {};
  const out = {};
  for (const [chId, entry] of Object.entries(raw)) {
    if (FORBIDDEN_KEYS.has(chId) || !isPlainObject(entry)) continue;
    out[chId] = {
      completed: Number.isInteger(entry.completed) && entry.completed >= 0 ? entry.completed : 0,
      bestScore: Number.isFinite(entry.bestScore) && entry.bestScore >= 0 ? Math.min(100, Math.round(entry.bestScore)) : 0,
      lastOutcome: typeof entry.lastOutcome === 'string' ? entry.lastOutcome : '',
      lastDrillAt: typeof entry.lastDrillAt === 'string' ? entry.lastDrillAt : ''
    };
  }
  return out;
}

/**
 * Record a completed OCAP drill run for a chapter.
 *
 * @param {string} chId
 * @param {number} score
 * @param {string} outcome
 * @returns {{ ok: boolean, record: { completed: number, bestScore: number, lastOutcome: string, lastDrillAt: string } | null, error?: string }}
 */
export function recordOcapDrill(chId, score, outcome) {
  const id = typeof chId === 'string' ? chId.trim() : '';
  if (!id || !Number.isFinite(score)) {
    return { ok: false, record: null, error: 'Invalid OCAP drill parameters.' };
  }
  const safeScore = Math.max(0, Math.min(100, Math.round(score)));
  const current = getOcapDrills();
  const prev = current[id] || { completed: 0, bestScore: 0, lastOutcome: '', lastDrillAt: '' };
  const record = {
    completed: prev.completed + 1,
    bestScore: Math.max(prev.bestScore, safeScore),
    lastOutcome: typeof outcome === 'string' ? outcome.trim() : '',
    lastDrillAt: new Date().toISOString()
  };
  const next = { ...current, [id]: record };
  const res = writeJsonKey(LEARNING_STATE_KEYS.ocapDrills, next);
  if (!res.ok) {
    return { ok: false, record: prev, error: res.error };
  }
  emitLearningStateChanged({ source: 'ocapDrill', chId: id, record });
  return { ok: true, record };
}

/**
 * Validate and sanitize chapter notes map.
 *
 * @param {unknown} raw
 * @returns {{ ok: boolean, value?: Record<string, { text: string, updatedAt: string }>, error?: string }}
 */
function validateChapterNotesMap(raw) {
  if (!isPlainObject(raw)) {
    return { ok: false, error: 'semi_user_chapter_notes must be an object.' };
  }
  const cleaned = {};
  for (const [chId, entry] of Object.entries(raw)) {
    if (FORBIDDEN_KEYS.has(chId) || !chId.trim()) continue;
    if (typeof entry === 'string') {
      if (entry.trim()) {
        cleaned[chId] = { text: entry.trim(), updatedAt: new Date().toISOString() };
      }
    } else if (isPlainObject(entry) && typeof entry.text === 'string') {
      if (entry.text.trim()) {
        cleaned[chId] = {
          text: entry.text.trim(),
          updatedAt: typeof entry.updatedAt === 'string' ? entry.updatedAt : new Date().toISOString()
        };
      }
    } else {
      return { ok: false, error: `Invalid chapter note entry for "${chId}".` };
    }
  }
  return { ok: true, value: cleaned };
}

/**
 * Validate and sanitize highlights array.
 *
 * @param {unknown} raw
 * @returns {{ ok: boolean, value?: Array<Record<string, unknown>>, error?: string }}
 */
function validateHighlightsList(raw) {
  if (!Array.isArray(raw)) {
    return { ok: false, error: 'semi_user_highlights must be an array.' };
  }
  const validColors = new Set(['amber', 'cyan', 'emerald']);
  const cleaned = [];
  for (const item of raw) {
    if (!isPlainObject(item) || typeof item.chId !== 'string' || typeof item.text !== 'string') {
      return { ok: false, error: 'Invalid highlight entry structure.' };
    }
    const text = item.text.trim();
    if (!item.chId.trim() || !text) continue;
    const entry = {
      id: typeof item.id === 'string' && item.id.trim()
        ? item.id.trim()
        : `hl_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      chId: item.chId.trim(),
      text: text.slice(0, 300),
      color: validColors.has(item.color) ? item.color : 'amber',
      createdAt: typeof item.createdAt === 'string' ? item.createdAt : new Date().toISOString()
    };
    if (typeof item.sectionId === 'string' && item.sectionId.trim()) {
      entry.sectionId = item.sectionId.trim();
    }
    if (Number.isInteger(item.occurrence) && item.occurrence >= 0) {
      entry.occurrence = item.occurrence;
    }
    Object.assign(entry, highlightAnchor(item));
    cleaned.push(entry);
  }
  return { ok: true, value: cleaned.slice(0, 200) };
}

/**
 * Export all 11 learning-state keys as a validated `skh-learning-backup-v1` JSON string.
 * Never exports the preferred-language storage key.
 *
 * @returns {string}
 */
export function exportAllLearningData() {
  const notesRaw = readJsonKey(LEARNING_STATE_KEYS.chapterNotes, {});
  const notesValidated = validateChapterNotesMap(notesRaw);
  const highlightsRaw = readJsonKey(LEARNING_STATE_KEYS.highlights, []);
  const highlightsValidated = validateHighlightsList(highlightsRaw);
  const worksheetsRaw = readJsonKey(LEARNING_STATE_KEYS.worksheets8d, {});
  const worksheets = isPlainObject(worksheetsRaw) && !hasUnsafeKeys(worksheetsRaw) ? worksheetsRaw : {};

  const payload = {
    schema: LEARNING_BACKUP_SCHEMA,
    version: LEARNING_BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    data: {
      [LEARNING_STATE_KEYS.readChapters]: getReadChapters(),
      [LEARNING_STATE_KEYS.lastRead]: getLastRead(),
      [LEARNING_STATE_KEYS.bookmarkedChapters]: getBookmarkedChapters(),
      [LEARNING_STATE_KEYS.exploredModels]: getExploredModels(),
      [LEARNING_STATE_KEYS.chapterNotes]: notesValidated.ok ? notesValidated.value : {},
      [LEARNING_STATE_KEYS.highlights]: highlightsValidated.ok ? highlightsValidated.value : [],
      [LEARNING_STATE_KEYS.worksheets8d]: worksheets,
      [LEARNING_STATE_KEYS.quizRecords]: getQuizRecords(),
      [LEARNING_STATE_KEYS.scenarioPractice]: getScenarioPractice(),
      [LEARNING_STATE_KEYS.signalPractice]: getSignalPractice(),
      [LEARNING_STATE_KEYS.ocapDrills]: getOcapDrills()
    }
  };
  return JSON.stringify(payload, null, 2);
}

/**
 * Validate and import a `skh-learning-backup-v1` JSON string into localStorage.
 * Rejects prototype-pollution keys and leaves the preferred-language storage key untouched.
 *
 * @param {string} jsonText
 * @returns {{ ok: boolean, summary?: Record<string, number>, error?: string }}
 */
export function importAllLearningData(jsonText) {
  if (typeof jsonText !== 'string' || !jsonText.trim()) {
    return { ok: false, error: 'Backup payload must be a non-empty JSON string.' };
  }

  let parsed;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    return { ok: false, error: 'Invalid JSON syntax in backup payload.' };
  }

  if (!isPlainObject(parsed) || hasUnsafeKeys(parsed)) {
    return { ok: false, error: 'Unsafe or invalid backup object.' };
  }

  if (parsed.schema !== LEARNING_BACKUP_SCHEMA) {
    return { ok: false, error: `Unsupported backup schema: expected "${LEARNING_BACKUP_SCHEMA}".` };
  }

  if (!isPlainObject(parsed.data)) {
    return { ok: false, error: 'Backup "data" field must be an object.' };
  }

  const incoming = parsed.data;
  const validated = {};

  if (LEARNING_STATE_KEYS.readChapters in incoming) {
    if (!Array.isArray(incoming[LEARNING_STATE_KEYS.readChapters]) ||
        incoming[LEARNING_STATE_KEYS.readChapters].some(v => typeof v !== 'string')) {
      return { ok: false, error: 'semi_read_chapters must be an array of strings.' };
    }
    validated[LEARNING_STATE_KEYS.readChapters] = normalizeIdList(incoming[LEARNING_STATE_KEYS.readChapters]);
  }

  if (LEARNING_STATE_KEYS.lastRead in incoming) {
    const lr = incoming[LEARNING_STATE_KEYS.lastRead];
    if (lr !== null) {
      if (!isPlainObject(lr) || typeof lr.id !== 'string' || !lr.id.trim()) {
        return { ok: false, error: 'semi_last_read must be null or { id, ts }.' };
      }
      validated[LEARNING_STATE_KEYS.lastRead] = {
        id: lr.id.trim(),
        ts: typeof lr.ts === 'number' && Number.isFinite(lr.ts) ? lr.ts : Date.now()
      };
    } else {
      validated[LEARNING_STATE_KEYS.lastRead] = null;
    }
  }

  if (LEARNING_STATE_KEYS.bookmarkedChapters in incoming) {
    if (!Array.isArray(incoming[LEARNING_STATE_KEYS.bookmarkedChapters]) ||
        incoming[LEARNING_STATE_KEYS.bookmarkedChapters].some(v => typeof v !== 'string')) {
      return { ok: false, error: 'semi_bookmarked_chapters must be an array of strings.' };
    }
    validated[LEARNING_STATE_KEYS.bookmarkedChapters] = normalizeIdList(incoming[LEARNING_STATE_KEYS.bookmarkedChapters]);
  }

  if (LEARNING_STATE_KEYS.exploredModels in incoming) {
    if (!Array.isArray(incoming[LEARNING_STATE_KEYS.exploredModels]) ||
        incoming[LEARNING_STATE_KEYS.exploredModels].some(v => typeof v !== 'string')) {
      return { ok: false, error: 'semi_explored_models must be an array of strings.' };
    }
    validated[LEARNING_STATE_KEYS.exploredModels] = normalizeIdList(incoming[LEARNING_STATE_KEYS.exploredModels]);
  }

  if (LEARNING_STATE_KEYS.chapterNotes in incoming) {
    const check = validateChapterNotesMap(incoming[LEARNING_STATE_KEYS.chapterNotes]);
    if (!check.ok) return { ok: false, error: check.error };
    validated[LEARNING_STATE_KEYS.chapterNotes] = check.value;
  }

  if (LEARNING_STATE_KEYS.highlights in incoming) {
    const check = validateHighlightsList(incoming[LEARNING_STATE_KEYS.highlights]);
    if (!check.ok) return { ok: false, error: check.error };
    validated[LEARNING_STATE_KEYS.highlights] = check.value;
  }

  if (LEARNING_STATE_KEYS.worksheets8d in incoming) {
    const ws = incoming[LEARNING_STATE_KEYS.worksheets8d];
    if (!isPlainObject(ws)) {
      return { ok: false, error: 'semi_8d_worksheets must be an object.' };
    }
    validated[LEARNING_STATE_KEYS.worksheets8d] = ws;
  }

  if (LEARNING_STATE_KEYS.quizRecords in incoming) {
    const qr = incoming[LEARNING_STATE_KEYS.quizRecords];
    if (!isPlainObject(qr)) {
      return { ok: false, error: 'semi_quiz_records must be an object.' };
    }
    const cleanQr = {};
    for (const [chId, entry] of Object.entries(qr)) {
      const normalized = normalizeQuizRecord(entry);
      if (!normalized) {
        return { ok: false, error: `Invalid quiz record entry for "${chId}".` };
      }
      cleanQr[chId] = normalized;
    }
    validated[LEARNING_STATE_KEYS.quizRecords] = cleanQr;
  }

  if (LEARNING_STATE_KEYS.scenarioPractice in incoming) {
    const sp = incoming[LEARNING_STATE_KEYS.scenarioPractice];
    if (!isPlainObject(sp)) {
      return { ok: false, error: 'semi_scenario_practice must be an object.' };
    }
    const cleanSp = {};
    for (const [scId, entry] of Object.entries(sp)) {
      if (!isPlainObject(entry) || !Number.isInteger(entry.selected) || entry.selected < 0 || typeof entry.correct !== 'boolean') {
        return { ok: false, error: `Invalid scenario practice entry for "${scId}".` };
      }
      cleanSp[scId] = {
        selected: entry.selected,
        correct: entry.correct,
        completedAt: typeof entry.completedAt === 'string' ? entry.completedAt : ''
      };
    }
    validated[LEARNING_STATE_KEYS.scenarioPractice] = cleanSp;
  }

  if (LEARNING_STATE_KEYS.signalPractice in incoming) {
    const sig = incoming[LEARNING_STATE_KEYS.signalPractice];
    if (!isPlainObject(sig) || (sig.completedExamples !== undefined && !Array.isArray(sig.completedExamples))) {
      return { ok: false, error: 'semi_signal_practice must be a valid object.' };
    }
    validated[LEARNING_STATE_KEYS.signalPractice] = {
      completedExamples: normalizeIdList(sig.completedExamples || []),
      totalChecks: Number.isInteger(sig.totalChecks) && sig.totalChecks >= 0 ? sig.totalChecks : 0,
      lastExample: typeof sig.lastExample === 'string' ? sig.lastExample : '',
      lastPracticedAt: typeof sig.lastPracticedAt === 'string' ? sig.lastPracticedAt : ''
    };
  }

  if (LEARNING_STATE_KEYS.ocapDrills in incoming) {
    const od = incoming[LEARNING_STATE_KEYS.ocapDrills];
    if (!isPlainObject(od)) {
      return { ok: false, error: 'semi_ocap_drills must be an object.' };
    }
    const cleanOd = {};
    for (const [chId, entry] of Object.entries(od)) {
      if (!isPlainObject(entry) || !Number.isFinite(entry.bestScore)) {
        return { ok: false, error: `Invalid OCAP drill entry for "${chId}".` };
      }
      cleanOd[chId] = {
        completed: Number.isInteger(entry.completed) && entry.completed >= 0 ? entry.completed : 0,
        bestScore: Math.max(0, Math.min(100, Math.round(entry.bestScore))),
        lastOutcome: typeof entry.lastOutcome === 'string' ? entry.lastOutcome : '',
        lastDrillAt: typeof entry.lastDrillAt === 'string' ? entry.lastDrillAt : ''
      };
    }
    validated[LEARNING_STATE_KEYS.ocapDrills] = cleanOd;
  }

  const storage = getStorage();
  if (!storage) {
    return { ok: false, error: 'localStorage is not available.' };
  }

  for (const key of ALL_MANAGED_KEYS) {
    if (!(key in validated)) continue;
    const value = validated[key];
    try {
      if (key === LEARNING_STATE_KEYS.lastRead && value === null) {
        storage.removeItem(key);
      } else {
        storage.setItem(key, JSON.stringify(value));
      }
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : `Failed to persist "${key}".`
      };
    }
  }

  emitLearningStateChanged({ source: 'import' });

  const after = getLearningSummary();
  return {
    ok: true,
    summary: {
      readTotalCount: after.readTotalCount,
      bookmarkedCount: after.bookmarkedCount,
      exploredCount: after.exploredCount,
      notesCount: after.notesCount,
      highlightsCount: after.highlightsCount,
      quizCorrectTotal: after.quizCorrectTotal,
      ocapDrillsCount: after.ocapDrillsCount
    }
  };
}

/**
 * Aggregate counts and status metrics for `#homeContinueBar` and `#labs`.
 *
 * @returns {{
 *   readCoreCount: number,
 *   readTotalCount: number,
 *   bookmarkedCount: number,
 *   exploredCount: number,
 *   quizCorrectTotal: number,
 *   quizQuestionsTotal: number,
 *   notesCount: number,
 *   highlightsCount: number,
 *   wrongCount: number,
 *   ocapDrillsCount: number,
 *   scenarioCount: number,
 *   signalExamplesCount: number,
 *   lastRead: { id: string, ts: number } | null
 * }}
 */
export function getLearningSummary() {
  const readChapters = getReadChapters();
  const readCoreCount = readChapters.filter(id => /^ch\d{2}$/.test(id)).length;
  const bookmarkedChapters = getBookmarkedChapters();
  const exploredModels = getExploredModels();
  const quizSummary = getQuizMasterySummary(DEFAULT_TOTAL_CHAPTERS, DEFAULT_TOTAL_QUESTIONS);

  const rawNotes = readJsonKey(LEARNING_STATE_KEYS.chapterNotes, {});
  let notesCount = 0;
  if (isPlainObject(rawNotes) && !hasUnsafeKeys(rawNotes)) {
    for (const entry of Object.values(rawNotes)) {
      if (extractNoteText(entry).trim()) notesCount += 1;
    }
  }

  const rawHighlights = readJsonKey(LEARNING_STATE_KEYS.highlights, []);
  const highlightsCount = Array.isArray(rawHighlights)
    ? rawHighlights.filter(h => isPlainObject(h) && typeof h.text === 'string' && h.text.trim()).length
    : 0;

  const ocapDrillsCount = Object.keys(getOcapDrills()).length;
  const scenarioCount = Object.keys(getScenarioPractice()).length;
  const signalExamplesCount = getSignalPractice().completedExamples.length;

  return {
    readCoreCount,
    readTotalCount: readChapters.length,
    bookmarkedCount: bookmarkedChapters.length,
    exploredCount: exploredModels.length,
    quizCorrectTotal: quizSummary.bestScoreTotal,
    quizQuestionsTotal: quizSummary.totalQuestions,
    notesCount,
    highlightsCount,
    wrongCount: quizSummary.wrongCount,
    ocapDrillsCount,
    scenarioCount,
    signalExamplesCount,
    lastRead: getLastRead()
  };
}
