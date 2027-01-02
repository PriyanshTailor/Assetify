import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return { name: "ASSETIFY — TERRAFORM", short_name: "ASSETIFY", description: "Multi-asset learning and decision education.", start_url: "/", display: "standalone", background_color: "#F7F5EF", theme_color: "#244638", icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }] };
}
