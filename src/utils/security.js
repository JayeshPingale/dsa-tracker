// Security utilities: URL validation, XSS/injection defense, spreadsheet formula
// neutralization, prototype-pollution-safe JSON parsing, and Web Crypto key sealing.

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const VALID_HEX_REGEX = /^#[0-9a-fA-F]{6}$/;
const VALID_SLUG_REGEX = /^[a-z0-9-]+$/i;
const VALID_MODEL_REGEX = /^[a-zA-Z0-9._-]+$/;
const VALID_DIFFICULTIES = new Set(['Easy', 'Medium', 'Hard']);
const VALID_STATUSES = new Set(['solved', 'revisit', 'unsolved']);
const VALID_PROVIDERS = new Set(['gemini', 'openai', 'groq']);

export const MAX_BACKUP_BYTES = 5 * 1024 * 1024; // 5 MB

/**
 * Truncates and normalizes a string safely.
 */
export function limitText(value, maxLen = 500) {
  if (typeof value !== 'string') return '';
  return value.slice(0, maxLen);
}

/**
 * Strictly validates that a URL uses http: or https: and rejects javascript:/data:/vbscript:.
 */
export function sanitizeUrl(rawUrl, fallback = '') {
  if (typeof rawUrl !== 'string') return fallback;
  const trimmed = rawUrl.trim();
  if (!trimmed) return fallback;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
    return fallback;
  } catch {
    return fallback;
  }
}

/**
 * Validates LeetCode slug characters so arbitrary path traversal cannot happen.
 */
export function sanitizeSlug(slug) {
  if (typeof slug !== 'string') return '';
  const trimmed = slug.trim();
  return VALID_SLUG_REGEX.test(trimmed) ? trimmed : '';
}

/**
 * Validates hex color strings before applying to inline styles.
 */
export function sanitizeHexColor(hex, fallback = '#f97316') {
  if (typeof hex !== 'string') return fallback;
  return VALID_HEX_REGEX.test(hex.trim()) ? hex.trim() : fallback;
}

/**
 * Validates AI model identifier to prevent URL path / query injection.
 */
export function sanitizeModelName(model, fallback) {
  if (typeof model !== 'string') return fallback;
  const trimmed = model.trim();
  return VALID_MODEL_REGEX.test(trimmed) && trimmed.length <= 80 ? trimmed : fallback;
}

/**
 * Validates AI provider identifier.
 */
export function sanitizeProvider(provider, fallback = 'gemini') {
  return VALID_PROVIDERS.has(provider) ? provider : fallback;
}

/**
 * Neutralizes Spreadsheet Formula Injection (CWE-1236) before XML escaping.
 */
export function sanitizeSpreadsheetCell(value) {
  const str = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(str)) {
    return `'${str}`;
  }
  return str;
}

/**
 * Escapes XML special characters including single quotes.
 */
export function escapeXml(value) {
  return sanitizeSpreadsheetCell(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Strips prototype-pollution keys recursively from parsed JSON objects.
 */
export function stripDangerousKeys(input) {
  if (Array.isArray(input)) {
    return input.map(stripDangerousKeys);
  }
  if (input && typeof input === 'object') {
    const clean = Object.create(null);
    for (const key of Object.keys(input)) {
      if (FORBIDDEN_KEYS.has(key)) continue;
      clean[key] = stripDangerousKeys(input[key]);
    }
    return { ...clean };
  }
  return input;
}

/**
 * Safe JSON parser that strips prototype pollution vectors.
 */
export function safeJsonParse(raw, fallback = null) {
  if (typeof raw !== 'string' || !raw) return fallback;
  try {
    return stripDangerousKeys(JSON.parse(raw));
  } catch {
    return fallback;
  }
}

/**
 * Masks/redacts accidental API key echoes in third-party error messages.
 */
export function sanitizeApiError(message) {
  const str = typeof message === 'string' ? message : 'Unexpected API error.';
  return str
    .replace(/AIza[0-9A-Za-z\-_]{10,}/g, '[REDACTED_KEY]')
    .replace(/sk-[0-9A-Za-z\-_]{10,}/g, '[REDACTED_KEY]')
    .replace(/gsk_[0-9A-Za-z\-_]{10,}/g, '[REDACTED_KEY]')
    .slice(0, 260);
}

/**
 * Validates and sanitizes an imported JSON backup file.
 * Never accepts aiConfig or API keys from backup files.
 */
export function validateAndSanitizeBackup(rawParsed) {
  if (!rawParsed || typeof rawParsed !== 'object' || Array.isArray(rawParsed)) {
    throw new Error('Backup file must contain a valid JSON object.');
  }

  const parsed = stripDangerousKeys(rawParsed);
  const result = {};

  if (parsed.profile && typeof parsed.profile === 'object') {
    result.profile = {
      name: limitText(parsed.profile.name, 100) || 'Future Java Backend Dev',
      targetLpa: limitText(parsed.profile.targetLpa, 50) || '₹12–18 LPA',
      designation: limitText(parsed.profile.designation, 80) || 'Java Backend Engineer',
      age: limitText(parsed.profile.age, 12) || '23',
      experience: limitText(parsed.profile.experience, 40) || '1.5 Years'
    };
  }

  if (Array.isArray(parsed.sections)) {
    result.sections = parsed.sections
      .slice(0, 60)
      .filter((sec) => sec && typeof sec === 'object' && typeof sec.title === 'string')
      .map((sec, sIdx) => ({
        id: limitText(sec.id, 60) || `imported-sec-${sIdx}`,
        title: limitText(sec.title, 150),
        subtitle: limitText(sec.subtitle, 80) || 'Imported Module',
        objective: limitText(sec.objective, 400),
        patterns: Array.isArray(sec.patterns)
          ? sec.patterns.slice(0, 20).map((p) => limitText(String(p), 60)).filter(Boolean)
          : [],
        javaFocus: limitText(sec.javaFocus, 300),
        isCustom: Boolean(sec.isCustom),
        isAiGenerated: Boolean(sec.isAiGenerated),
        questions: Array.isArray(sec.questions)
          ? sec.questions
              .slice(0, 200)
              .filter((q) => q && typeof q === 'object' && typeof q.title === 'string')
              .map((q, qIdx) => ({
                id: limitText(q.id, 80) || `imported-q-${sIdx}-${qIdx}`,
                num: Number.isFinite(Number(q.num)) ? Number(q.num) : qIdx + 1,
                title: limitText(q.title, 180),
                difficulty: VALID_DIFFICULTIES.has(q.difficulty) ? q.difficulty : 'Medium',
                pattern: limitText(q.pattern, 80),
                lcSlug: sanitizeSlug(q.lcSlug) || undefined,
                customLcUrl: sanitizeUrl(q.customLcUrl) || undefined,
                customGfgUrl: sanitizeUrl(q.customGfgUrl) || undefined,
                customYtUrl: sanitizeUrl(q.customYtUrl) || undefined
              }))
          : []
      }));
  }

  if (parsed.progress && typeof parsed.progress === 'object' && !Array.isArray(parsed.progress)) {
    const cleanProgress = {};
    for (const [k, v] of Object.entries(parsed.progress)) {
      if (typeof k === 'string' && k.length <= 80 && VALID_STATUSES.has(v)) {
        cleanProgress[k] = v;
      }
    }
    result.progress = cleanProgress;
  }

  if (parsed.notes && typeof parsed.notes === 'object' && !Array.isArray(parsed.notes)) {
    const cleanNotes = {};
    for (const [k, v] of Object.entries(parsed.notes)) {
      if (typeof k === 'string' && k.length <= 80 && v && typeof v === 'object') {
        cleanNotes[k] = {
          javaDs: limitText(v.javaDs, 300),
          complexity: limitText(v.complexity, 200),
          revisionNote: limitText(v.revisionNote, 1000)
        };
      }
    }
    result.notes = cleanNotes;
  }

  if (parsed.theme && typeof parsed.theme === 'object') {
    result.theme = {
      base: parsed.theme.base === 'dark' ? 'dark' : 'light',
      accent: sanitizeHexColor(parsed.theme.accent, '#f97316'),
      density: parsed.theme.density === 'compact' ? 'compact' : 'cozy',
      reduceMotion: Boolean(parsed.theme.reduceMotion)
    };
  }

  return result;
}

// ============================================================================
// Web Crypto AES-GCM sealing for optional persisted BYOK API key
// Prevents plain-text API key exposure in localStorage snapshots.
// ============================================================================
const KEY_DB_NAME = 'dsa_tracker_keystore_v1';
const KEY_STORE_NAME = 'keys';
const CRYPTO_KEY_ID = 'byok_aes_key';

function openKeyDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(KEY_DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(KEY_STORE_NAME)) {
        db.createObjectStore(KEY_STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function getOrCreateAesKey() {
  if (!window.crypto?.subtle) {
    throw new Error('Web Crypto unavailable');
  }
  const db = await openKeyDb();
  const existing = await new Promise((resolve, reject) => {
    const tx = db.transaction(KEY_STORE_NAME, 'readonly');
    const getReq = tx.objectStore(KEY_STORE_NAME).get(CRYPTO_KEY_ID);
    getReq.onsuccess = () => resolve(getReq.result);
    getReq.onerror = () => reject(getReq.error);
  });
  if (existing) {
    db.close();
    return existing;
  }

  const key = await window.crypto.subtle.generateKey(
    { name: 'AES-GCM', length: 256 },
    false, // non-extractable CryptoKey stored in IndexedDB
    ['encrypt', 'decrypt']
  );

  await new Promise((resolve, reject) => {
    const tx = db.transaction(KEY_STORE_NAME, 'readwrite');
    const putReq = tx.objectStore(KEY_STORE_NAME).put(key, CRYPTO_KEY_ID);
    putReq.onsuccess = () => resolve();
    putReq.onerror = () => reject(putReq.error);
  });
  db.close();
  return key;
}

export async function sealApiKey(plainKey) {
  if (!plainKey) return '';
  try {
    const key = await getOrCreateAesKey();
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const encoded = new TextEncoder().encode(plainKey);
    const cipherBuf = await window.crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoded);
    const ivB64 = btoa(String.fromCharCode(...iv));
    const dataB64 = btoa(String.fromCharCode(...new Uint8Array(cipherBuf)));
    return `enc:v1:${ivB64}:${dataB64}`;
  } catch {
    return '';
  }
}

export async function unsealApiKey(sealedValue) {
  if (!sealedValue || typeof sealedValue !== 'string') return '';
  if (!sealedValue.startsWith('enc:v1:')) {
    // Legacy plaintext migration support (only if already saved previously)
    return sealedValue;
  }
  try {
    const parts = sealedValue.split(':');
    if (parts.length !== 4) return '';
    const iv = Uint8Array.from(atob(parts[2]), (c) => c.charCodeAt(0));
    const data = Uint8Array.from(atob(parts[3]), (c) => c.charCodeAt(0));
    const key = await getOrCreateAesKey();
    const plainBuf = await window.crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, data);
    return new TextDecoder().decode(plainBuf);
  } catch {
    return '';
  }
}
