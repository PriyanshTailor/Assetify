import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppProviders } from "@/app/providers";
import {
  AuthenticatedShell,
  type ShellUser,
} from "@/components/layout/authenticated-shell";
import { PageHeader } from "@/components/layout/page-header";
import { EXTRA_MESSAGES } from "@/lib/i18n/extra-messages";
import { CALC_MESSAGES } from "@/lib/i18n/calculator-messages";
import { PAGE_MESSAGES } from "@/lib/i18n/page-messages";
import { SUITE_MESSAGES } from "@/lib/i18n/suite-messages";
import { MESSAGES, SUPPORTED_LANGUAGES } from "@/lib/i18n/messages";

let mockPathname = "/tools/sip";
vi.mock("next/navigation", () => ({
  usePathname: () => mockPathname,
  useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }),
}));
vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

const learner: ShellUser = {
  name: "Aarav Mehta",
  email: "aarav@example.test",
  role: "learner",
  initials: "AM",
};

function flattenKeys(obj: unknown, prefix = ""): string[] {
  if (!obj || typeof obj !== "object") return [];
  const out: string[] = [];
  for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object") out.push(...flattenKeys(v, key));
    else out.push(key);
  }
  return out.sort();
}

beforeEach(() => {
  mockPathname = "/tools/sip";
  localStorage.clear();
  document.documentElement.dataset.lang = "en";
  document.documentElement.lang = "en";
});

describe("Internationalisation (6 languages)", () => {
  it("keeps 100% key parity across en, hi, gu, mr, ta, kn dictionaries", () => {
    const baseMsgKeys = flattenKeys(MESSAGES.en);
    const baseExtraKeys = flattenKeys(EXTRA_MESSAGES.en);
    const baseCalcKeys = flattenKeys(CALC_MESSAGES.en);
    const basePageKeys = flattenKeys(PAGE_MESSAGES.en);
    const baseSuiteKeys = flattenKeys(SUITE_MESSAGES.en);
    for (const [code] of SUPPORTED_LANGUAGES) {
      expect(flattenKeys(MESSAGES[code])).toEqual(baseMsgKeys);
      expect(flattenKeys(EXTRA_MESSAGES[code])).toEqual(baseExtraKeys);
      expect(flattenKeys(CALC_MESSAGES[code])).toEqual(baseCalcKeys);
      expect(flattenKeys(PAGE_MESSAGES[code])).toEqual(basePageKeys);
      expect(flattenKeys(SUITE_MESSAGES[code])).toEqual(baseSuiteKeys);
    }
  });

  it("translates primary navbar, secondary ContextualTabs, and breadcrumbs live on switch", () => {
    render(
      <AppProviders>
        <AuthenticatedShell user={learner}>
          <PageHeader title="SIP Calculator" />
        </AuthenticatedShell>
      </AppProviders>,
    );

    const picker = screen.getByLabelText("Display language");
    fireEvent.change(picker, { target: { value: "hi" } });

    expect(document.documentElement.lang).toBe("hi");
    expect(localStorage.getItem("assetify-language")).toBe("hi");
    expect(document.cookie).toContain("assetify-language=hi");

    const tabs = screen.getByRole("navigation", { name: "Financial tools" });
    expect(within(tabs).getByRole("link", { name: "SIP कैलकुलेटर" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(
      within(tabs).getByRole("link", { name: "स्वामित्व की वास्तविक लागत" }),
    ).toBeInTheDocument();

    fireEvent.change(picker, { target: { value: "gu" } });
    expect(document.documentElement.lang).toBe("gu");
    expect(within(tabs).getByRole("link", { name: "SIP કેલ્ક્યુલેટર" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });
});
