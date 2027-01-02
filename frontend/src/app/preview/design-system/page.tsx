import { notFound } from "next/navigation";
import { DesignSystemGallery } from "@/components/preview/design-system-gallery";

export default function DesignSystemPreviewPage() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <DesignSystemGallery />;
}
