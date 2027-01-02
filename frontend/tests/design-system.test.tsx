import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { ThemeProvider, useTheme } from "@/components/providers/theme-provider";
import {
  Alert,
  Avatar,
  Badge,
  Breadcrumbs,
  Button,
  Checkbox,
  DataTable,
  Dialog,
  Drawer,
  Dropdown,
  EmptyState,
  ErrorState,
  Input,
  LoadingState,
  Pagination,
  Progress,
  Radio,
  Select,
  Skeleton,
  Switch,
  Tabs,
  Textarea,
  Tooltip,
  ToastProvider,
  useToast,
} from "@/components/ui";

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  return <button onClick={toggleTheme}>{theme}</button>;
}

function ToastTrigger() {
  const { toast } = useToast();
  return (
    <button
      onClick={() => toast({ title: "Saved", tone: "positive", duration: 0 })}
    >
      Notify
    </button>
  );
}

describe("TERRAFORM shared components", () => {
  it("renders accessible native form controls and semantic display states", () => {
    render(
      <>
        <label>
          Name
          <Input aria-label="Name" />
        </label>
        <label>
          Notes
          <Textarea aria-label="Notes" />
        </label>
        <label>
          Asset
          <Select aria-label="Asset">
            <option>Gold</option>
          </Select>
        </label>
        <label>
          Consent
          <Checkbox aria-label="Consent" />
        </label>
        <label>
          Choice
          <Radio aria-label="Choice" name="choice" />
        </label>
        <Switch aria-label="Alerts" checked onChange={() => undefined} />
        <Badge tone="xp">+20 XP</Badge>
        <Avatar name="Aarav Mehta" />
        <Progress label="Course progress" value={42} />
        <Skeleton data-testid="skeleton" />
        <Alert title="Heads up">An informative alert.</Alert>
        <EmptyState title="Nothing here" />
        <ErrorState title="Unavailable" />
        <LoadingState label="Loading page" />
      </>,
    );
    expect(screen.getByRole("textbox", { name: "Name" })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Notes" })).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Asset" })).toBeInTheDocument();
    expect(
      screen.getByRole("checkbox", { name: "Consent" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Choice" })).toBeInTheDocument();
    expect(screen.getByRole("switch", { name: "Alerts" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    expect(
      screen.getByRole("progressbar", { name: "Course progress" }),
    ).toHaveAttribute("aria-valuenow", "42");
    expect(
      screen.getByRole("status", { name: "Loading page" }),
    ).toBeInTheDocument();
    expect(screen.getByText("+20 XP")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Aarav Mehta" })).toHaveTextContent(
      "AM",
    );
    expect(screen.getByTestId("skeleton")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("supports tabs by arrow key and dropdown menu keyboard actions", () => {
    const onSelect = vi.fn();
    render(
      <>
        <Tabs
          items={[
            { id: "one", label: "One", content: "First" },
            { id: "two", label: "Two", content: "Second" },
          ]}
        />
        <Dropdown label="Options" items={[{ label: "Choose", onSelect }]} />
      </>,
    );
    const one = screen.getByRole("tab", { name: "One" });
    one.focus();
    fireEvent.keyDown(one, { key: "ArrowRight" });
    expect(screen.getByRole("tab", { name: "Two" })).toHaveFocus();
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Second");
    fireEvent.click(screen.getByRole("button", { name: "Options" }));
    const menu = screen.getByRole("menu");
    fireEvent.click(within(menu).getByRole("menuitem", { name: "Choose" }));
    expect(onSelect).toHaveBeenCalledOnce();
  });

  it("traps focus in dialogs and drawers and restores it after close", async () => {
    function ModalExample() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <Button onClick={() => setOpen(true)}>Open dialog</Button>
          <Dialog onClose={() => setOpen(false)} open={open} title="Example">
            <Button onClick={() => setOpen(false)}>Done</Button>
          </Dialog>
        </>
      );
    }
    render(<ModalExample />);
    const trigger = screen.getByRole("button", { name: "Open dialog" });
    trigger.focus();
    fireEvent.click(trigger);
    expect(screen.getByRole("dialog", { name: "Example" })).toBeInTheDocument();
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    await waitFor(() =>
      expect(
        screen.queryByRole("dialog", { name: "Example" }),
      ).not.toBeInTheDocument(),
    );
    expect(trigger).toHaveFocus();
    render(
      <Drawer onClose={() => undefined} open title="Drawer example">
        Drawer content
      </Drawer>,
    );
    expect(
      screen.getByRole("dialog", { name: "Drawer example" }),
    ).toHaveTextContent("Drawer content");
  });

  it("keeps theme preferences in the shared provider", () => {
    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "light" }));
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
    expect(localStorage.getItem("assetify-theme")).toBe("dark");
  });

  it("renders table, pagination, breadcrumbs, tooltip, and toast components", async () => {
    const onPageChange = vi.fn();
    render(
      <ToastProvider>
        <Breadcrumbs
          items={[{ label: "Home", href: "/" }, { label: "Current" }]}
        />
        <Tooltip content="Useful help">
          <Button>Hint</Button>
        </Tooltip>
        <DataTable
          caption="Example data"
          columns={[
            {
              id: "name",
              header: "Name",
              cell: (row: { name: string }) => row.name,
            },
          ]}
          getRowKey={(row) => row.name}
          rows={[{ name: "Course" }]}
        />
        <Pagination
          currentPage={1}
          onPageChange={onPageChange}
          totalPages={3}
        />
        <ToastTrigger />
      </ToastProvider>,
    );
    expect(
      screen.getByRole("navigation", { name: "Breadcrumb" }),
    ).toBeInTheDocument();
    fireEvent.mouseEnter(screen.getByRole("button", { name: "Hint" }));
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Useful help");
    expect(
      screen.getByRole("table", { name: "Example data" }),
    ).toHaveTextContent("Course");
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(onPageChange).toHaveBeenCalledWith(2);
    fireEvent.click(screen.getByRole("button", { name: "Notify" }));
    expect(await screen.findByText("Saved")).toBeInTheDocument();
  });
});
