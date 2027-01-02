import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getOnboardingData } from "@/features/auth/mock-adapter";
import { OnboardingWizard } from "@/features/onboarding/onboarding-wizard";
export const metadata: Metadata = {
  title: "Your learning path",
  description:
    "Set your ASSETIFY learning preferences and review a 90-day roadmap.",
};
export default async function OnboardingPage() {
  const data = await getOnboardingData();
  if (!data.ok) redirect("/login");
  if (data.user.onboardingStep === 6) redirect("/dashboard");
  return (
    <OnboardingWizard
      initialDraft={data.draft}
      cities={data.cities}
      assetClasses={data.assetClasses}
      initialRoadmap={data.roadmap}
      isDevelopmentMock={data.isDevelopmentMock}
    />
  );
}
