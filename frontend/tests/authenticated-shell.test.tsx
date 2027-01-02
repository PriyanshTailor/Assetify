import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  AuthenticatedShell,
  type ShellUser,
} from "@/components/layout/authenticated-shell";
import { PageHeader } from "@/components/layout/page-header";
import { AppProviders } from "@/app/providers";

let mockPathname = "/dashboard";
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
const admin: ShellUser = {
  name: "Mira Shah",
  email: "mira@example.test",
  role: "admin",
  initials: "MS",
};
const renderShell = (user: ShellUser) =>
  render(
    <AppProviders>
      <AuthenticatedShell user={user}>
        <PageHeader title="Dashboard" />
        <p>Dashboard content</p>
      </AuthenticatedShell>
    </AppProviders>,
  );

beforeEach(() => {
  mockPathname = "/dashboard";
  localStorage.clear();
  document.documentElement.dataset.theme = "light";
});

describe("AuthenticatedShell (Hybrid Top Navbar)", () => {
  it("renders the logo, primary navbar items, prominent AI Advisor, and page heading", () => {
    renderShell(learner);
    expect(screen.getAllByText("ASSETIFY").length).toBeGreaterThan(0);
    expect(
      screen.getByRole("heading", { name: "Dashboard", level: 1 }),
    ).toBeInTheDocument();
    const nav = screen.getByRole("navigation", { name: "Primary navigation" });
    expect(within(nav).getByRole("link", { name: "Dashboard" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(within(nav).getByRole("link", { name: "Learn" })).toHaveAttribute("href", "/learn");
    expect(within(nav).getByRole("link", { name: "Explore Assets" })).toHaveAttribute("href", "/asset-classes");
    expect(within(nav).getByRole("link", { name: "Tools" })).toHaveAttribute("href", "/tools");
    expect(within(nav).getByRole("link", { name: "Community" })).toHaveAttribute("href", "/community");
    expect(screen.getByRole("link", { name: "AI Advisor" })).toHaveAttribute(
      "href",
      "/ai/advisor",
    );
  });

  it("opens primary dropdown menus and exposes grouped secondary destinations", () => {
    renderShell(learner);
    fireEvent.click(screen.getByRole("button", { name: "Toggle Learn menu" }));
    const menu = screen.getByRole("menu", { name: "Learn menu" });
    expect(
      within(menu).getByRole("menuitem", { name: /Courses/ }),
    ).toHaveAttribute("href", "/learn/courses");
    expect(
      within(menu).getByRole("menuitem", { name: /Certifications/ }),
    ).toHaveAttribute("href", "/certifications");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(
      screen.getByRole("button", { name: "Toggle Learn menu" }),
    ).toHaveAttribute("aria-expanded", "false");
  });

  it("renders contextual secondary tabs on multi-page modules", () => {
    mockPathname = "/learn/courses";
    renderShell(learner);
    const tabs = screen.getByRole("navigation", { name: "Learning sections" });
    expect(within(tabs).getByRole("link", { name: "Courses" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(within(tabs).getByRole("link", { name: "Roadmap" })).toHaveAttribute(
      "href",
      "/learn/roadmap",
    );
    expect(
      within(tabs).getByRole("link", { name: "Certifications" }),
    ).toHaveAttribute("href", "/certifications");
  });

  it("renders unified secondary tabs for Tools, Sandbox, and Community routes", () => {
    mockPathname = "/tools/true-cost";
    const { unmount } = renderShell(learner);
    const toolsTabs = screen.getByRole("navigation", { name: "Financial tools" });
    expect(
      within(toolsTabs).getByRole("link", { name: "True Cost of Ownership" }),
    ).toHaveAttribute("aria-current", "page");
    expect(
      within(toolsTabs).getByRole("link", { name: "Asset Allocation" }),
    ).toHaveAttribute("href", "/tools/allocation");
    unmount();

    mockPathname = "/sandbox/scenarios";
    const sandboxView = renderShell(learner);
    const sandboxTabs = screen.getByRole("navigation", {
      name: "Virtual sandbox",
    });
    expect(
      within(sandboxTabs).getByRole("link", { name: "Scenarios" }),
    ).toHaveAttribute("aria-current", "page");
    sandboxView.unmount();

    mockPathname = "/community/case-studies";
    renderShell(learner);
    const communityTabs = screen.getByRole("navigation", {
      name: "Community sections",
    });
    expect(
      within(communityTabs).getByRole("link", { name: "Case studies" }),
    ).toHaveAttribute("aria-current", "page");
  });

  it("keeps staff navigation hidden from learners and exposes it only to staff roles", () => {
    renderShell(learner);
    fireEvent.click(screen.getByRole("button", { name: /Aarav Mehta/ }));
    expect(
      screen.queryByRole("menuitem", { name: "Staff console" }),
    ).not.toBeInTheDocument();

    renderShell(admin);
    fireEvent.click(screen.getByRole("button", { name: /Mira Shah/ }));
    expect(
      screen.getByRole("menuitem", { name: "Staff console" }),
    ).toHaveAttribute("href", "/staff");
  });

  it("opens and closes the keyboard-operable mobile navigation drawer", () => {
    renderShell(learner);
    fireEvent.click(
      screen.getByRole("button", { name: "Open navigation menu" }),
    );
    const dialog = screen.getByRole("dialog", { name: "Navigation menu" });
    expect(
      within(dialog).getByRole("link", { name: "Courses" }),
    ).toBeInTheDocument();
    fireEvent.keyDown(dialog, { key: "Escape" });
    expect(
      screen.getByRole("button", { name: "Open navigation menu" }),
    ).toHaveAttribute("aria-expanded", "false");
  });

  it("toggles the theme from the profile menu and persists the preference", () => {
    renderShell(learner);
    fireEvent.click(screen.getByRole("button", { name: /Aarav Mehta/ }));
    fireEvent.click(screen.getByRole("button", { name: "Dark theme" }));
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
    expect(localStorage.getItem("assetify-theme")).toBe("dark");
    fireEvent.click(screen.getByRole("button", { name: "System theme" }));
    expect(localStorage.getItem("assetify-theme")).toBe("system");
  });

  it("shows the notification empty state without inventing activity", () => {
    renderShell(learner);
    fireEvent.click(screen.getByRole("button", { name: "Notifications" }));
    expect(screen.getByText("Notifications unavailable")).toBeInTheDocument();
    expect(
      screen.getByText("Your notification feed is not connected yet."),
    ).toBeInTheDocument();
  });

  it("supports keyboard movement through the profile menu", () => {
    renderShell(learner);
    fireEvent.click(screen.getByRole("button", { name: /Aarav Mehta/ }));
    const menu = screen.getByRole("menu", { name: "Profile menu" });
    const accountLink = within(menu).getByRole("menuitem", {
      name: "Account settings",
    });
    expect(accountLink).toHaveFocus();
    fireEvent.keyDown(menu, { key: "ArrowDown" });
    expect(
      within(menu).getByRole("menuitem", { name: "Appearance & Accessibility" }),
    ).toHaveFocus();
    fireEvent.keyDown(menu, { key: "End" });
    expect(
      within(menu).getByRole("menuitem", { name: "Sign out" }),
    ).toHaveFocus();
  });

  it("opens command search and filters destinations", () => {
    renderShell(learner);
    fireEvent.click(screen.getByRole("button", { name: "Search ASSETIFY" }));
    fireEvent.change(
      screen.getByRole("textbox", { name: "Search destinations" }),
      { target: { value: "calc" } },
    );
    expect(
      within(
        screen.getByRole("group", { name: "Search suggestions" }),
      ).getByRole("link", { name: /Calculators/ }),
    ).toHaveAttribute("href", "/tools");
  });
});
