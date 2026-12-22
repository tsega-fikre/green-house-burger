import { useState, useEffect, useRef } from 'react';
import { useLanguageStore } from '../store/language.store.js';
import { translateText } from '../lib/translate.js';

/**
 * Translates a single string reactively when the language changes.
 * Returns the original text immediately, then swaps to translated once ready.
 *
 * @param {string} text - English source text
 * @returns {string} Translated text (or original while loading)
 */
export function useTranslate(text) {
  const lang = useLanguageStore((s) => s.lang);
  const [translated, setTranslated] = useState(text);
  const latestText = useRef(text);

  useEffect(() => {
    latestText.current = text;
    let cancelled = false;

    if (lang === 'en') {
      setTranslated(text);
      return;
    }

    translateText(text, lang).then((result) => {
      if (!cancelled && latestText.current === text) {
        setTranslated(result);
      }
    });

    return () => { cancelled = true; };
  }, [text, lang]);

  return translated;
}

/**
 * Translates an object of key→string pairs.
 * Returns the same object shape with translated values.
 *
 * Usage:
 *   const t = useTranslateMap({ title: 'Fresh Burgers', subtitle: 'Made Daily' });
 *   <h1>{t.title}</h1>
 *
 * @param {Record<string, string>} map
 * @returns {Record<string, string>}
 */
export function useTranslateMap(map) {
  const lang = useLanguageStore((s) => s.lang);
  const [translated, setTranslated] = useState(map);

  useEffect(() => {
    if (lang === 'en') {
      setTranslated(map);
      return;
    }

    let cancelled = false;
    const keys = Object.keys(map);
    const values = Object.values(map);

    Promise.all(values.map((v) => translateText(v, lang))).then((results) => {
      if (!cancelled) {
        const out = {};
        keys.forEach((k, i) => { out[k] = results[i]; });
        setTranslated(out);
      }
    });

    return () => { cancelled = true; };
  }, [lang]); // eslint-disable-line react-hooks/exhaustive-deps
  // Note: map is intentionally excluded — it's a static object defined at render

  return translated;
}
