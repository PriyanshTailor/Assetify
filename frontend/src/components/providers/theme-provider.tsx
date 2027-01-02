"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";

export type Theme = "light" | "dark";
export type ThemeMode = "light" | "dark" | "system";
export type FontSizePreference = "small" | "standard" | "large" | "xlarge";

export const FONT_SIZE_PX: Record<FontSizePreference, number> = {
  small: 15,
  standard: 16,
  large: 18,
  xlarge: 20,
};

type ThemeContextValue = {
  theme: Theme;
  themeMode: ThemeMode;
  fontSize: FontSizePreference;
  setTheme: (theme: Theme) => void;
  setThemeMode: (mode: ThemeMode) => void;
  setFontSize: (size: FontSizePreference) => void;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);
const THEME_STORAGE_KEY = "assetify-theme";
const FONT_STORAGE_KEY = "assetify-font-size";
const subscribers = new Set<() => void>();

function resolveSystemTheme(): Theme {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return "light";
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function isValidThemeMode(value: unknown): value is ThemeMode {
  return value === "light" || value === "dark" || value === "system";
}

function isValidFontSize(value: unknown): value is FontSizePreference {
  return (
    value === "small" ||
    value === "standard" ||
    value === "large" ||
    value === "xlarge"
  );
}

function applyResolvedTheme(theme: Theme, mode: ThemeMode) {
  document.documentElement.dataset.theme = theme;
  document.documentElement.dataset.themeMode = mode;
  document.documentElement.style.colorScheme = theme;
}

function applyFontSize(size: FontSizePreference) {
  document.documentElement.dataset.fontSize = size;
  document.documentElement.style.setProperty(
    "--base-font-size",
    `${FONT_SIZE_PX[size]}px`,
  );
}

function notify() {
  subscribers.forEach((subscriber) => subscriber());
}

function subscribe(onStoreChange: () => void) {
  subscribers.add(onStoreChange);

  const onStorage = (event: StorageEvent) => {
    if (event.key === THEME_STORAGE_KEY && isValidThemeMode(event.newValue)) {
      const resolved =
        event.newValue === "system" ? resolveSystemTheme() : event.newValue;
      applyResolvedTheme(resolved, event.newValue);
      onStoreChange();
    } else if (
      event.key === FONT_STORAGE_KEY &&
      isValidFontSize(event.newValue)
    ) {
      applyFontSize(event.newValue);
      onStoreChange();
    }
  };

  const media =
    typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-color-scheme: dark)")
      : null;

  const onMediaChange = () => {
    if (document.documentElement.dataset.themeMode === "system") {
      applyResolvedTheme(resolveSystemTheme(), "system");
      onStoreChange();
    }
  };

  window.addEventListener("storage", onStorage);
  media?.addEventListener?.("change", onMediaChange);
  return () => {
    subscribers.delete(onStoreChange);
    window.removeEventListener("storage", onStorage);
    media?.removeEventListener?.("change", onMediaChange);
  };
}

function getThemeSnapshot(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function getThemeModeSnapshot(): ThemeMode {
  const mode = document.documentElement.dataset.themeMode;
  return isValidThemeMode(mode) ? mode : getThemeSnapshot();
}

function getFontSizeSnapshot(): FontSizePreference {
  const size = document.documentElement.dataset.fontSize;
  return isValidFontSize(size) ? size : "standard";
}

export function ThemeProvider({
  children,
  defaultTheme = "light",
}: {
  children: ReactNode;
  defaultTheme?: Theme;
}) {
  const theme = useSyncExternalStore(
    subscribe,
    getThemeSnapshot,
    () => defaultTheme,
  );
  const themeMode = useSyncExternalStore(
    subscribe,
    getThemeModeSnapshot,
    () => defaultTheme,
  );
  const fontSize = useSyncExternalStore(
    subscribe,
    getFontSizeSnapshot,
    (): FontSizePreference => "standard",
  );

  const setThemeMode = useCallback((mode: ThemeMode) => {
    const resolved = mode === "system" ? resolveSystemTheme() : mode;
    applyResolvedTheme(resolved, mode);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, mode);
    } catch {
      // Preference remains active for this session when storage is blocked.
    }
    notify();
  }, []);

  const setTheme = useCallback(
    (nextTheme: Theme) => setThemeMode(nextTheme),
    [setThemeMode],
  );

  const setFontSize = useCallback((size: FontSizePreference) => {
    applyFontSize(size);
    try {
      window.localStorage.setItem(FONT_STORAGE_KEY, size);
    } catch {
      // Preference remains active for this session when storage is blocked.
    }
    notify();
  }, []);

  const toggleTheme = useCallback(
    () => setThemeMode(theme === "light" ? "dark" : "light"),
    [setThemeMode, theme],
  );

  const value = useMemo(
    () => ({
      theme,
      themeMode,
      fontSize,
      setTheme,
      setThemeMode,
      setFontSize,
      toggleTheme,
    }),
    [theme, themeMode, fontSize, setTheme, setThemeMode, setFontSize, toggleTheme],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used within ThemeProvider");
  return context;
}
