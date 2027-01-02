import type { Metadata } from "next";
import {
  Inter,
  Manrope,
  Noto_Sans_Devanagari,
  Noto_Sans_Gujarati,
  Noto_Sans_Kannada,
  Noto_Sans_Tamil,
  Playfair_Display,
} from "next/font/google";
import Script from "next/script";
import { AppProviders } from "@/app/providers";
import { appConfig } from "@/config/app";
import { PwaRegistration } from "@/features/vernacular/offline-experience";
import { getServerLanguage } from "@/lib/i18n/server";
import "./globals.css";
import "./layout-system.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-playfair",
  display: "swap",
});

const notoDevanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-devanagari",
  display: "swap",
});

const notoGujarati = Noto_Sans_Gujarati({
  subsets: ["gujarati"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-gujarati",
  display: "swap",
});

const notoTamil = Noto_Sans_Tamil({
  subsets: ["tamil"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-tamil",
  display: "swap",
});

const notoKannada = Noto_Sans_Kannada({
  subsets: ["kannada"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-kannada",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${appConfig.name} — ${appConfig.tagline}`,
    template: `%s · ${appConfig.name}`,
  },
  description: "Learn to understand assets with clarity and confidence.",
  openGraph: {
    title: "ASSETIFY — The art of understanding assets",
    description:
      "Learn to understand assets through education, simulated practice and thoughtful evaluation.",
    type: "website",
    siteName: "ASSETIFY",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const initialLanguage = await getServerLanguage();
  return (
    <html
      lang={initialLanguage}
      data-lang={initialLanguage}
      className={`${inter.variable} ${manrope.variable} ${playfair.variable} ${notoDevanagari.variable} ${notoGujarati.variable} ${notoTamil.variable} ${notoKannada.variable}`}
      data-theme="light"
      data-theme-mode="system"
      data-font-size="standard"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body>
        <Script id="assetify-theme-bootstrap" strategy="beforeInteractive">
          {`try{var m=localStorage.getItem('assetify-theme');var mode=(m==='dark'||m==='light'||m==='system')?m:'system';var d=mode==='system'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):mode;document.documentElement.dataset.theme=d;document.documentElement.dataset.themeMode=mode;document.documentElement.style.colorScheme=d;var f=localStorage.getItem('assetify-font-size');var fm={small:'15px',standard:'16px',large:'18px',xlarge:'20px'};var fk=(f&&fm[f])?f:'standard';document.documentElement.dataset.fontSize=fk;document.documentElement.style.setProperty('--base-font-size',fm[fk]);var lg=localStorage.getItem('assetify-language');if(['en','hi','gu','mr','ta','kn'].indexOf(lg)>=0){document.documentElement.dataset.lang=lg;document.documentElement.lang=lg;document.cookie='assetify-language='+lg+'; path=/; max-age=31536000; samesite=lax'}}catch(e){}`}
        </Script>
        <AppProviders initialLanguage={initialLanguage}>{children}</AppProviders>
        <PwaRegistration />
      </body>
    </html>
  );
}
