"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  EXTRA_MESSAGES,
  type ExtraDict,
} from "@/lib/i18n/extra-messages";
import {
  MESSAGES,
  isLanguageCode,
  type LanguageCode,
  type TranslationDict,
} from "@/lib/i18n/messages";

const STORAGE_KEY = "assetify-language";
const subscribers = new Set<() => void>();

type LanguageContextValue = {
  language: LanguageCode;
  setLanguage: (code: LanguageCode) => void;
  t: TranslationDict;
  extra: ExtraDict;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

function applyLanguage(code: LanguageCode) {
  document.documentElement.dataset.lang = code;
  document.documentElement.lang = code;
  try {
    document.cookie = `${STORAGE_KEY}=${code}; path=/; max-age=31536000; samesite=lax`;
  } catch {
    // Ignore cookie errors in restricted environments.
  }
}

function subscribe(onStoreChange: () => void) {
  subscribers.add(onStoreChange);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY || !isLanguageCode(event.newValue)) return;
    applyLanguage(event.newValue);
    onStoreChange();
  };
  const onCustom = (event: Event) => {
    const code = (event as CustomEvent<string>).detail;
    if (!isLanguageCode(code)) return;
    applyLanguage(code);
    onStoreChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener("assetify-language-change", onCustom);
  return () => {
    subscribers.delete(onStoreChange);
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("assetify-language-change", onCustom);
  };
}

function getLanguageSnapshot(): LanguageCode {
  const fromAttr = document.documentElement.dataset.lang;
  if (isLanguageCode(fromAttr)) return fromAttr;
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (isLanguageCode(stored)) return stored;
  } catch {
    // Fallback to English when storage is blocked.
  }
  return "en";
}

export function LanguageProvider({
  children,
  initialLanguage = "en",
}: {
  children: ReactNode;
  initialLanguage?: LanguageCode;
}) {
  const language = useSyncExternalStore(
    subscribe,
    getLanguageSnapshot,
    (): LanguageCode => initialLanguage,
  );

  const setLanguage = useCallback((code: LanguageCode) => {
    applyLanguage(code);
    try {
      window.localStorage.setItem(STORAGE_KEY, code);
    } catch {
      // Preference remains active for this session when storage is blocked.
    }
    subscribers.forEach((cb) => cb());
    window.dispatchEvent(
      new CustomEvent("assetify-language-change", { detail: code }),
    );
  }, []);

  const value = useMemo(
    () => ({
      language,
      setLanguage,
      t: MESSAGES[language] ?? MESSAGES.en,
      extra: EXTRA_MESSAGES[language] ?? EXTRA_MESSAGES.en,
    }),
    [language, setLanguage],
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    return {
      language: "en" as LanguageCode,
      setLanguage: () => {},
      t: MESSAGES.en,
      extra: EXTRA_MESSAGES.en,
    };
  }
  return ctx;
}
