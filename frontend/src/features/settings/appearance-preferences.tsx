"use client";

import { Monitor, Moon, Sun, Type } from "lucide-react";
import {
  FONT_SIZE_PX,
  useTheme,
  type FontSizePreference,
  type ThemeMode,
} from "@/components/providers/theme-provider";
import { useLanguage } from "@/components/providers/language-provider";

const themeOptions: Array<{
  mode: ThemeMode;
  label: string;
  description: string;
  icon: typeof Sun;
}> = [
  { mode: "light", label: "Light", description: "Warm ivory canvas", icon: Sun },
  { mode: "dark", label: "Dark", description: "Deep charcoal-green", icon: Moon },
  { mode: "system", label: "System", description: "Match device setting", icon: Monitor },
];

const fontOptions: Array<{
  size: FontSizePreference;
  label: string;
  detail: string;
}> = [
  { size: "small", label: "Small", detail: `${FONT_SIZE_PX.small}px base` },
  { size: "standard", label: "Standard", detail: `${FONT_SIZE_PX.standard}px default` },
  { size: "large", label: "Large", detail: `${FONT_SIZE_PX.large}px base` },
  { size: "xlarge", label: "Extra Large", detail: `${FONT_SIZE_PX.xlarge}px base` },
];

export function AppearancePreferencesPanel() {
  const { themeMode, setThemeMode, fontSize, setFontSize } = useTheme();
  const { t } = useLanguage();

  const localizedThemeOptions = themeOptions.map((opt) => ({
    ...opt,
    label: t.profile[opt.mode],
  }));
  const localizedFontOptions = fontOptions.map((opt) => ({
    ...opt,
    label:
      opt.size === "xlarge" ? t.accessibility.extraLarge : t.accessibility[opt.size],
  }));

  return (
    <section
      id="appearance"
      className="auth-account-card tf-appearance-card"
      aria-labelledby="appearance-heading"
    >
      <div className="auth-account-heading">
        <div>
          <p className="auth-eyebrow">{t.accessibility.appearanceTitle}</p>
          <h2 id="appearance-heading">{t.accessibility.appearanceHeading}</h2>
          <p>{t.accessibility.appearanceCopy}</p>
        </div>
      </div>

      <div className="tf-pref-group" role="radiogroup" aria-label={t.accessibility.colorTheme}>
        <h3 className="tf-pref-label">{t.accessibility.colorTheme}</h3>
        <div className="tf-pref-grid-3">
          {localizedThemeOptions.map(({ mode, label, description, icon: Icon }) => {
            const active = themeMode === mode;
            return (
              <button
                key={mode}
                type="button"
                role="radio"
                aria-checked={active}
                className={`tf-pref-option${active ? " is-active" : ""}`}
                onClick={() => setThemeMode(mode)}
              >
                <span className="tf-pref-icon" aria-hidden="true">
                  <Icon size={18} />
                </span>
                <strong>{label}</strong>
                <small>{description}</small>
              </button>
            );
          })}
        </div>
      </div>

      <div className="tf-pref-group" role="radiogroup" aria-label={t.accessibility.textSize}>
        <h3 className="tf-pref-label">
          <Type size={16} aria-hidden="true" /> {t.accessibility.textSize}
        </h3>
        <div className="tf-pref-grid-4">
          {localizedFontOptions.map(({ size, label, detail }) => {
            const active = fontSize === size;
            return (
              <button
                key={size}
                type="button"
                role="radio"
                aria-checked={active}
                className={`tf-pref-option${active ? " is-active" : ""}`}
                onClick={() => setFontSize(size)}
              >
                <span
                  className="tf-pref-sample"
                  style={{ fontSize: `${FONT_SIZE_PX[size]}px` }}
                  aria-hidden="true"
                >
                  Aa
                </span>
                <strong>{label}</strong>
                <small>{detail}</small>
              </button>
            );
          })}
        </div>
      </div>

      <p className="tf-pref-note">{t.accessibility.localNote}</p>
    </section>
  );
}
