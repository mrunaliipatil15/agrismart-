// src/hooks/usePageTranslations.js
import { useState, useEffect, useRef } from "react";
import { useLanguage } from "../context/LanguageContext";

// Simple in-memory cache: { "en|Hello": "Hello", "hi|Hello": "नमस्ते" }
const cache = {};

export function usePageTranslations(strings) {
  const { language } = useLanguage();
  const [t, setT] = useState(strings);
  const [isLoading, setIsLoading] = useState(false);
  // Keep a ref to avoid stale closure issues on fast language switches
  const latestLang = useRef(language);

  useEffect(() => {
    latestLang.current = language;

    if (language === "en") {
      setT(strings);
      setIsLoading(false);
      return;
    }

    // Check if all keys are already cached
    const entries = Object.entries(strings);
    const allCached = entries.every(([, value]) => cache[`${language}|${value}`] !== undefined);

    if (allCached) {
      const result = {};
      entries.forEach(([key, value]) => {
        result[key] = cache[`${language}|${value}`];
      });
      setT(result);
      return;
    }

    setIsLoading(true);

    const translatePage = async () => {
      const result = {};
      try {
        // Translate keys that aren't cached yet
        await Promise.all(
          entries.map(async ([key, value]) => {
            const cacheKey = `${language}|${value}`;
            if (cache[cacheKey]) {
              result[key] = cache[cacheKey];
              return;
            }
            try {
              const response = await fetch(
                `https://api.mymemory.translated.net/get?q=${encodeURIComponent(value)}&langpair=en|${language}`
              );
              const data = await response.json();
              const translated = data?.responseData?.translatedText || value;
              cache[cacheKey] = translated;
              result[key] = translated;
            } catch {
              // Fallback to original on per-key failure
              result[key] = value;
            }
          })
        );

        // Only apply if language hasn't changed while we were fetching
        if (latestLang.current === language) {
          setT(result);
        }
      } catch {
        if (latestLang.current === language) {
          setT(strings);
        }
      } finally {
        if (latestLang.current === language) {
          setIsLoading(false);
        }
      }
    };

    translatePage();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);

  return { t, isLoading };
}