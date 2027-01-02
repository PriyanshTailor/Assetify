import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthForm } from "@/features/auth/auth-forms";

const { push, refresh, signInMock } = vi.hoisted(() => ({
  push: vi.fn(),
  refresh: vi.fn(),
  signInMock: vi.fn(),
}));

vi.mock("next/navigation", () => ({ useRouter: () => ({ push, refresh }) }));
vi.mock("@/features/auth/mock-adapter", () => ({
  registerAccount: vi.fn(),
  requestPasswordReset: vi.fn(),
  resetPassword: vi.fn(),
  resendVerification: vi.fn(),
  signIn: signInMock,
  verifyEmail: vi.fn(),
}));

describe("Authentication forms", () => {
  beforeEach(() => {
    push.mockReset();
    refresh.mockReset();
    signInMock.mockReset();
  });

  it("validates required registration fields and consent before submitting", async () => {
    render(<AuthForm mode="register" />);
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));
    expect(
      await screen.findByText("Enter your full name."),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Accept the terms to continue."),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Accept the privacy policy to continue."),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Acknowledge the educational scope to continue."),
    ).toBeInTheDocument();
  });

  it("shows generic sign-in failures without account-specific detail", async () => {
    signInMock.mockResolvedValue({
      ok: false,
      code: "INVALID_CREDENTIALS",
      message: "Email or password is incorrect.",
    });
    render(<AuthForm mode="login" />);
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "learner@example.test" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "a-long-password-value" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect(
      await screen.findByText("Email or password is incorrect."),
    ).toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();
  });

  it("routes to account settings only after the adapter verifies a session", async () => {
    signInMock.mockResolvedValue({
      ok: true,
      message: "You’re signed in.",
      user: {
        id: "learner-1",
        fullName: "Aarav Mehta",
        email: "learner@example.test",
        twoFactorEnabled: false,
        role: "learner",
        onboardingStep: 6,
        preferences: { assetInterests: [], lowBandwidthMode: false },
      },
    });
    render(<AuthForm mode="login" />);
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "learner@example.test" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "a-long-password-value" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    await waitFor(() => expect(push).toHaveBeenCalledWith("/dashboard"));
    expect(refresh).toHaveBeenCalledOnce();
  });
});
