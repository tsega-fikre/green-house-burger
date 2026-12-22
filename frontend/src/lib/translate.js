/**
 * LibreTranslate integration
 * ──────────────────────────
 * Uses the public LibreTranslate API (no API key required on the public instance).
 * Results are cached in memory per session to avoid repeated requests.
 *
 * Public server:   https://libretranslate.com
 * Self-host docs:  https://github.com/LibreTranslate/LibreTranslate
 *
 * To switch to a self-hosted instance, change LIBRE_URL below.
 */

// ── Config ────────────────────────────────────────────────────────────────────
// Public instance — free but rate-limited (~5 req/s).
// Replace with your own instance URL for production (e.g. http://localhost:5000).
const LIBRE_URL = 'https://libretranslate.com/translate';

// Optional API key — leave empty for the public instance (or if your server
// doesn't require one). Set VITE_LIBRE_API_KEY in your .env to override.
const LIBRE_KEY = import.meta.env.VITE_LIBRE_API_KEY || '';

// ── In-memory cache ──────────────────────────────────────────────────────────
const cache = new Map();

/**
 * Translate a single string via LibreTranslate.
 *
 * @param {string} text       - Source text (English)
 * @param {string} targetLang - BCP-47 code, e.g. 'am', 'om', 'fr'
 * @returns {Promise<string>} Translated string, or original on failure
 */
export async function translateText(text, targetLang) {
  if (!text || !text.trim() || targetLang === 'en') return text;

  const cacheKey = `${targetLang}:${text}`;
  if (cache.has(cacheKey)) return cache.get(cacheKey);

  try {
    const body = {
      q: text,
      source: 'en',
      target: targetLang,
      format: 'text',
    };
    if (LIBRE_KEY) body.api_key = LIBRE_KEY;

    const res = await fetch(LIBRE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      // Rate-limited or server error — silently fall back
      return text;
    }

    const data = await res.json();
    const translated = data?.translatedText?.trim() || text;

    cache.set(cacheKey, translated);
    return translated;
  } catch {
    // Network error or LibreTranslate down — return original text silently
    return text;
  }
}

/**
 * Translate multiple strings at once (parallel).
 *
 * @param {string[]} texts
 * @param {string}   targetLang
 * @returns {Promise<string[]>}
 */
export async function translateBatch(texts, targetLang) {
  if (targetLang === 'en') return texts;
  return Promise.all(texts.map((t) => translateText(t, targetLang)));
}

/**
 * Clear the in-memory translation cache.
 */
export function clearCache() {
  cache.clear();
}
