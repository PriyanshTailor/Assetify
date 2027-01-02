import { expect, test, type Page } from "@playwright/test";

const viewports = [
  { name: "16-inch laptop compact", width: 1536, height: 960 },
  { name: "16-inch laptop tall", width: 1728, height: 1117 },
  { name: "14-inch laptop", width: 1440, height: 900 },
  { name: "14-inch laptop tall", width: 1512, height: 982 },
  { name: "13-inch iPad", width: 1024, height: 1366 },
  { name: "11-inch iPad", width: 834, height: 1194 },
  { name: "mobile 390", width: 390, height: 844 },
  { name: "mobile 375", width: 375, height: 812 },
  { name: "mobile 430", width: 430, height: 932 },
  { name: "large desktop", width: 1920, height: 1080 },
];

const publicRoutes = ["/", "/about", "/pricing"];
const applicationRoutes = [
  "/dashboard",
  "/learn",
  "/tools",
  "/sandbox",
  "/deal-check",
  "/products",
  "/ai/advisor",
  "/knowledge-graph",
  "/community",
  "/insights/local",
  "/purchase-journey",
  "/scam-radar",
  "/certifications",
];

test("public theme toggle applies the complete palette without a page reload", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect
    .poll(() =>
      page
        .locator("html")
        .evaluate((node) =>
          getComputedStyle(node).getPropertyValue("--canvas").trim(),
        ),
    )
    .toBe("#171d19");
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

async function expectNoHorizontalOverflow(page: Page, label: string) {
  const dimensions = await page.evaluate(() => ({
    document: document.documentElement.scrollWidth,
    viewport: window.innerWidth,
    main: document.querySelector("main")?.getBoundingClientRect().right ?? 0,
    overflow: [...document.body.querySelectorAll<HTMLElement>("*")]
      .map((element) => {
        const rect = element.getBoundingClientRect();
        return {
          tag: element.tagName,
          className:
            typeof element.className === "string" ? element.className : "",
          left: Math.round(rect.left),
          right: Math.round(rect.right),
          width: Math.round(rect.width),
        };
      })
      .filter((element) => element.right > window.innerWidth + 1)
      .sort((left, right) => right.right - left.right)
      .slice(0, 4),
  }));
  expect(
    dimensions.document,
    `${label}: document should fit the viewport (${dimensions.document}px), overflow: ${JSON.stringify(dimensions.overflow)}`,
  ).toBeLessThanOrEqual(dimensions.viewport + 1);
  expect(
    dimensions.main,
    `${label}: main content should not cross the viewport edge (${dimensions.main}px)`,
  ).toBeLessThanOrEqual(dimensions.viewport + 1);
}

test("public pages and real application modules fit the requested viewports", async ({
  page,
}) => {
  test.setTimeout(240_000);
  for (const viewport of viewports) {
    await page.setViewportSize({
      width: viewport.width,
      height: viewport.height,
    });
    for (const route of publicRoutes) {
      await page.goto(route, { waitUntil: "domcontentloaded" });
      await page.locator("main").first().waitFor();
      await expectNoHorizontalOverflow(page, `${viewport.name} ${route}`);
    }
  }

  for (const viewport of viewports) {
    await page.setViewportSize({
      width: viewport.width,
      height: viewport.height,
    });
    for (const route of applicationRoutes) {
      await page.goto(route, { waitUntil: "domcontentloaded" });
      await expect(page).toHaveURL(/\/login(?:\?|$)/);
      await expectNoHorizontalOverflow(page, `${viewport.name} ${route}`);
    }
  }
});
