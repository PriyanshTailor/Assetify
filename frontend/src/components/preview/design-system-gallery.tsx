"use client";

import { useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/providers/theme-provider";
import {
  Avatar,
  Badge,
  Breadcrumbs,
  Button,
  Card,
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
  Alert,
  useToast,
} from "@/components/ui";

type ExampleRow = { name: string; category: string; status: string };
const exampleRows: ExampleRow[] = [
  { name: "Foundation course", category: "Learning", status: "Ready" },
  { name: "Shared components", category: "Design system", status: "Ready" },
];

export function DesignSystemGallery() {
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [switchOn, setSwitchOn] = useState(true);
  const [page, setPage] = useState(1);

  return (
    <main className="design-gallery">
      <header className="design-gallery-header">
        <div>
          <p className="foundation-eyebrow">TERRAFORM · component preview</p>
          <h1 className="terraform-heading">Shared foundations</h1>
          <p>
            Reusable controls, semantic states, and responsive surfaces for
            ASSETIFY.
          </p>
        </div>
        <Button onClick={toggleTheme} variant="outline">
          {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}{" "}
          {theme === "dark" ? "Light theme" : "Dark theme"}
        </Button>
      </header>
      <Breadcrumbs
        items={[{ label: "Home", href: "/" }, { label: "Design system" }]}
      />
      <div className="design-gallery-grid">
        <Card>
          <h2>Actions and status</h2>
          <div className="design-demo-row">
            <Button>Primary action</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Quiet action</Button>
            <Button variant="destructive">Remove</Button>
            <Button variant="link">Text link</Button>
          </div>
          <div className="design-demo-row">
            <Badge>Default</Badge>
            <Badge tone="positive">Positive</Badge>
            <Badge tone="warning">Review</Badge>
            <Badge tone="danger">Error</Badge>
            <Badge tone="info">Information</Badge>
            <Badge tone="xp">+40 XP</Badge>
          </div>
          <Alert title="Source information" tone="info">
            Values should display their source and observed date.
          </Alert>
        </Card>
        <Card>
          <h2>Form controls</h2>
          <div className="design-form-grid">
            <label className="design-field">
              Text input
              <Input placeholder="Enter a value" />
            </label>
            <label className="design-field">
              Select
              <Select defaultValue="">
                <option value="" disabled>
                  Choose an option
                </option>
                <option>Learning</option>
                <option>Sandbox</option>
              </Select>
            </label>
            <label className="design-field design-field-wide">
              Textarea
              <Textarea placeholder="Add a note" />
            </label>
          </div>
          <div className="design-demo-row">
            <label className="design-check">
              <Checkbox defaultChecked /> Checkbox
            </label>
            <label className="design-check">
              <Radio defaultChecked name="radio-demo" /> Radio
            </label>
            <label className="design-check">
              Notifications <Switch checked={switchOn} onChange={setSwitchOn} />
            </label>
            <Tooltip content="A short, useful explanation.">
              <Button variant="outline">Hover or focus</Button>
            </Tooltip>
          </div>
        </Card>
        <Card>
          <h2>Cards, progress, and identity</h2>
          <div className="design-demo-row">
            <Avatar name="Aarav Mehta" />
            <Avatar name="Nisha Kapoor" size="lg" />
            <Badge tone="xp">Level 3 · 240 XP</Badge>
          </div>
          <p className="design-muted">Course progress</p>
          <Progress label="Course progress" value={64} />
          <div className="design-demo-row">
            <Skeleton className="design-skeleton-short" />
            <Skeleton className="design-skeleton-long" />
          </div>
        </Card>
        <Card>
          <h2>Tabs and menus</h2>
          <Tabs
            label="Preview sections"
            items={[
              {
                id: "overview",
                label: "Overview",
                content: <p>A calm surface keeps the selected panel clear.</p>,
              },
              {
                id: "details",
                label: "Details",
                content: <p>Use the arrow keys to move between tabs.</p>,
              },
              {
                id: "disabled",
                label: "Unavailable",
                content: "",
                disabled: true,
              },
            ]}
          />
          <div className="design-demo-row design-demo-spaced">
            <Dropdown
              label="More actions"
              items={[
                {
                  label: "View details",
                  onSelect: () => toast({ title: "Details selected" }),
                },
                {
                  label: "Unavailable action",
                  onSelect: () => undefined,
                  disabled: true,
                },
                {
                  label: "Remove item",
                  onSelect: () =>
                    toast({ title: "No data was changed", tone: "warning" }),
                  destructive: true,
                },
              ]}
            />
            <Button onClick={() => setDialogOpen(true)} variant="outline">
              Open dialog
            </Button>
            <Button onClick={() => setDrawerOpen(true)} variant="outline">
              Open drawer
            </Button>
          </div>
        </Card>
        <Card className="design-gallery-full">
          <h2>Data table and pagination</h2>
          <DataTable
            caption="Reference rows"
            columns={[
              { id: "name", header: "Name", cell: (row) => row.name },
              { id: "category", header: "Area", cell: (row) => row.category },
              {
                id: "status",
                header: "Status",
                cell: (row) => <Badge tone="positive">{row.status}</Badge>,
              },
            ]}
            getRowKey={(row) => row.name}
            rows={exampleRows}
          />
          <Pagination
            currentPage={page}
            onPageChange={setPage}
            totalPages={8}
          />
        </Card>
        <Card>
          <h2>Feedback and loading states</h2>
          <Alert title="Saved" tone="positive">
            Your changes have been recorded.
          </Alert>
          <div className="design-state-row">
            <EmptyState
              description="Your saved items will appear here."
              title="Nothing saved yet"
            />
            <ErrorState
              description="This preview state includes a retry action."
              onRetry={() => toast({ title: "Retry requested" })}
            />
          </div>
          <LoadingState label="Loading example" />
          <Button
            onClick={() =>
              toast({
                title: "Preview notification",
                description:
                  "Toast messages are keyboard reachable and dismissible.",
                tone: "positive",
              })
            }
            variant="secondary"
          >
            Show toast
          </Button>
        </Card>
      </div>
      <Dialog
        onClose={() => setDialogOpen(false)}
        open={dialogOpen}
        title="Accessible dialog"
      >
        <p>
          Escape closes this dialog. Tab stays within the dialog, and focus
          returns to its trigger.
        </p>
        <Button onClick={() => setDialogOpen(false)}>Close dialog</Button>
      </Dialog>
      <Drawer
        onClose={() => setDrawerOpen(false)}
        open={drawerOpen}
        title="Side drawer"
      >
        <p>The drawer uses the same focus and dismissal behavior.</p>
        <Button onClick={() => setDrawerOpen(false)} variant="outline">
          Close drawer
        </Button>
      </Drawer>
    </main>
  );
}
