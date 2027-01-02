import { publicEnvironment } from "@/config/env";

export const appConfig = {
  name: "ASSETIFY",
  tagline: "The Art of Understanding Assets",
  defaultLocale: "en-IN",
  defaultCurrency: "INR",
  apiBaseUrl: publicEnvironment.NEXT_PUBLIC_API_BASE_URL,
} as const;
