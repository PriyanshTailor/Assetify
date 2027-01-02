"use client";

import { useRouter } from "next/navigation";
import { useLanguage } from "@/components/providers/language-provider";
import {
  MESSAGES,
  SUPPORTED_LANGUAGES,
  type LanguageCode,
} from "@/lib/i18n/messages";

export const languageOptions = SUPPORTED_LANGUAGES;
export type { LanguageCode };

export function getLanguageLabel(language: LanguageCode, key: string): string {
  const dict = MESSAGES[language] ?? MESSAGES.en;
  const map: Record<string, string> = {
    dashboard: dict.navigation.dashboard,
    learn: dict.navigation.learn,
    sandbox: dict.tools.sandbox,
    insights: dict.navigation.exploreAssets,
    community: dict.navigation.community,
    settings: dict.navigation.settings,
    search: dict.common.searchButton,
  };
  return map[key] ?? key;
}

export function LanguagePicker({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
} = {}) {
  const { language, setLanguage } = useLanguage();
  const router = useRouter();
  return (
    <label className={`language-picker${className ? ` ${className}` : ""}`}>
      <span className="sr-only">Display language</span>
      <select
        value={language}
        onChange={(event) => {
          const next = event.target.value as LanguageCode;
          setLanguage(next);
          router?.refresh?.();
        }}
        aria-label="Display language"
        title="Display language"
      >
        {SUPPORTED_LANGUAGES.map(([code, name]) => (
          <option value={code} key={code}>
            {compact ? code.toUpperCase() : name}
          </option>
        ))}
      </select>
    </label>
  );
}
