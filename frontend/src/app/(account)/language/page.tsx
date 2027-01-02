import type { Metadata } from "next";
import { LanguagePicker } from "@/features/vernacular/language-picker";
import { LocalisedNavigation } from "@/features/vernacular/language-nav";
import { VoiceInterface } from "@/features/vernacular/voice-interface";
import "@/app/vernacular.css";

export const metadata: Metadata = { title: "Language and voice" };

export default function LanguagePage() {
  return <div className="vernacular-page"><header className="vernacular-hero"><p className="dash-eyebrow">ACCESSIBILITY</p><h1>Language & voice</h1><p>Choose a display language and use browser voice input where supported. Your language preference is stored on this device.</p></header><section className="language-card"><div><p className="dash-eyebrow">PREFERENCE</p><h2>Display language</h2><p>Navigation labels update in the quick navigation below. Learning content depends on translated backend records.</p></div><LanguagePicker /></section><LocalisedNavigation /><VoiceInterface /></div>;
}
