import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { OnboardingWizard } from "@/features/onboarding/onboarding-wizard";

const { push, saveMock, generateMock, approveMock } = vi.hoisted(() => ({
  push: vi.fn(),
  saveMock: vi.fn(),
  generateMock: vi.fn(),
  approveMock: vi.fn(),
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, refresh: vi.fn() }),
}));
vi.mock("@/features/auth/mock-adapter", () => ({
  saveOnboardingProgress: saveMock,
  generateDevelopmentRoadmap: generateMock,
  approveDevelopmentOnboarding: approveMock,
}));

const draft = {
  currentStep: 0,
  fullName: "Aarav Mehta",
  language: "en" as const,
  cityCode: "",
  assetInterests: [] as string[],
  mainGoal: "build_foundations" as const,
  comfortLevel: "curious_beginner" as const,
  pace: "balanced_35m" as const,
  educationalConsent: true,
  privacyConsent: true,
};
const roadmap = {
  id: "roadmap-preview",
  pace: "balanced_35m" as const,
  status: "draft" as const,
  phases: [
    {
      phaseCode: "days_1_30" as const,
      title: "Build the foundations",
      summary: "Learn core ideas.",
      estimatedMinutes: 35,
      items: [
        {
          itemId: "one",
          itemType: "lesson",
          title: "Asset literacy foundations",
          durationMinutes: 35,
          status: "pending",
        },
      ],
    },
    {
      phaseCode: "days_31_60" as const,
      title: "Practise with context",
      summary: "Practice safely.",
      estimatedMinutes: 35,
      items: [
        {
          itemId: "two",
          itemType: "sandbox_scenario",
          title: "Try a simulated scenario",
          durationMinutes: 35,
          status: "pending",
        },
      ],
    },
    {
      phaseCode: "days_61_90" as const,
      title: "Evaluate and reflect",
      summary: "Review your reasoning.",
      estimatedMinutes: 35,
      items: [
        {
          itemId: "three",
          itemType: "assessment",
          title: "Complete a foundations review",
          durationMinutes: 35,
          status: "pending",
        },
      ],
    },
  ],
};

describe("OnboardingWizard", () => {
  beforeEach(() => {
    push.mockReset();
    saveMock.mockReset().mockResolvedValue({ ok: true, message: "Saved." });
    generateMock
      .mockReset()
      .mockResolvedValue({ ok: true, message: "Mock preview.", roadmap });
    approveMock
      .mockReset()
      .mockResolvedValue({ ok: true, message: "Complete." });
  });

  it("saves preferences, generates a labelled roadmap preview, and reaches the dashboard", async () => {
    render(
      <OnboardingWizard
        initialDraft={draft}
        cities={[
          {
            id: "mock-city-pune",
            code: "pune",
            name: "Pune",
            stateName: "Maharashtra",
          },
        ]}
        assetClasses={[{ code: "gold", name: "Gold" }]}
        initialRoadmap={null}
        isDevelopmentMock
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Let’s begin" }));
    await screen.findByRole("heading", { name: "What should we call you?" });
    const next = async () => {
      await waitFor(() =>
        expect(
          screen.getByRole("button", { name: "Save and continue" }),
        ).toBeEnabled(),
      );
      fireEvent.click(
        screen.getByRole("button", { name: "Save and continue" }),
      );
    };
    const skip = async () => {
      await waitFor(() =>
        expect(
          screen.getByRole("button", { name: "Skip this step" }),
        ).toBeEnabled(),
      );
      fireEvent.click(screen.getByRole("button", { name: "Skip this step" }));
    };
    await next();
    await screen.findByRole("heading", {
      name: "Choose how you’d like to learn.",
    });
    await next();
    await screen.findByRole("heading", {
      name: "Choose a city for local context.",
    });
    await skip();
    await screen.findByRole("heading", {
      name: "What would you like to explore?",
    });
    await skip();
    await screen.findByRole("heading", { name: "What brings you here?" });
    await next();
    await screen.findByRole("heading", {
      name: "How familiar are these topics?",
    });
    await next();
    await screen.findByRole("heading", {
      name: "Choose a pace that fits your days.",
    });
    await next();
    await screen.findByRole("heading", {
      name: "A clear understanding before we continue.",
    });
    await next();
    expect(
      await screen.findByText(/deterministic template/),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Build the foundations" }),
    ).toBeInTheDocument();
    fireEvent.click(
      await screen.findByRole("button", { name: "Use this roadmap" }),
    );
    await screen.findByRole("heading", {
      name: "Your learning path is ready.",
    });
    expect(approveMock).toHaveBeenCalledOnce();
    fireEvent.click(
      screen.getByRole("button", { name: "Go to your dashboard" }),
    );
    await waitFor(() => expect(push).toHaveBeenCalledWith("/dashboard"));
    expect(saveMock).toHaveBeenCalled();
    expect(generateMock).toHaveBeenCalledOnce();
  });
});
