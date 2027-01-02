import type { Metadata } from "next";

export function publicMetadata(title: string, description: string): Metadata {
  return {
    title,
    description,
    openGraph: {
      title: `${title} | ASSETIFY`,
      description,
      type: "website",
      siteName: "ASSETIFY",
    },
  };
}
