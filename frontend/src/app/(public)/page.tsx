import { HomeHeroExperience } from "@/components/public/home-hero-experience";
import { publicMetadata } from "@/lib/site-metadata";

export const metadata = publicMetadata(
  "The art of understanding assets",
  "Build asset literacy through learning, simulated practice and thoughtful evaluation.",
);

export default function HomePage() {
  return <HomeHeroExperience />;
}
