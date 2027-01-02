import { cookies } from "next/headers";
import { EXTRA_MESSAGES, type ExtraDict } from "./extra-messages";
import {
  MESSAGES,
  isLanguageCode,
  type LanguageCode,
  type TranslationDict,
} from "./messages";

export async function getServerLanguage(): Promise<LanguageCode> {
  try {
    const store = await cookies();
    const raw = store.get("assetify-language")?.value;
    if (isLanguageCode(raw)) return raw;
  } catch {
    // Fallback to English outside request context
  }
  return "en";
}

export async function getServerI18n(): Promise<{
  language: LanguageCode;
  t: TranslationDict;
  extra: ExtraDict;
}> {
  const language = await getServerLanguage();
  return {
    language,
    t: MESSAGES[language] ?? MESSAGES.en,
    extra: EXTRA_MESSAGES[language] ?? EXTRA_MESSAGES.en,
  };
}
