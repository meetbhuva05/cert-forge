import AxeBuilder from "@axe-core/playwright";
import { readdirSync } from "node:fs";
import { expect, test } from "@playwright/test";

const base = "/certifications/claude-certified-architect-professional";

/** Every exported HTML file, so new routes are covered without editing this list. */
function exportedRoutes(): string[] {
  return readdirSync("out", { recursive: true, encoding: "utf8" })
    .map((file) => file.replaceAll("\\", "/"))
    .filter((file) => file.endsWith("index.html") && !file.startsWith("_") && !file.startsWith("404"))
    .map((file) => `/${file.slice(0, -"index.html".length)}`);
}

test("published routes load without console errors, overflow or broken internal links", async ({
  page,
  request,
}) => {
  test.setTimeout(120_000);
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(`${page.url()}: ${m.text()}`));
  page.on("pageerror", (e) => errors.push(`${page.url()}: ${e.message}`));
  const links = new Set<string>();
  await page.setViewportSize({ width: 360, height: 780 });
  for (const route of exportedRoutes()) {
    const response = await page.goto(route);
    expect(response?.status(), route).toBe(200);
    await expect(page.locator("h1"), route).toHaveCount(1);
    await page.waitForLoadState("networkidle");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
      `${route} overflows`,
    ).toBeLessThanOrEqual(0);
    for (const href of await page
      .locator('a[href^="/"]')
      .evaluateAll((els) => els.map((e) => e.getAttribute("href")!))) {
      links.add(href.split(/[?#]/)[0]!);
    }
  }
  for (const link of links) expect((await request.get(link)).status(), link).toBe(200);
  expect(errors).toEqual([]);
});

test("unknown addresses get the custom 404", async ({ page }) => {
  const response = await page.goto("/nope/");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
});

test("key content is in the static HTML and private pages are noindex", async ({ request }) => {
  const html = await (await request.get(`${base}/`)).text();
  expect(html).toContain("Domains and weightage");
  expect(html).toContain("BreadcrumbList");
  for (const path of [
    "/dashboard/",
    `${base}/mock-exams/mock-exam-1/session/`,
    `${base}/mock-exams/mock-exam-1/results/`,
  ]) {
    expect(await (await request.get(path)).text(), path).toContain('content="noindex');
  }
});

test("practice mode reveals explanations and supports retrying mistakes", async ({ page }) => {
  await page.goto(`${base}/practice/?domain=stakeholders`);
  await page.getByRole("button", { name: "Start practice" }).click();
  for (let i = 0; i < 5; i++) {
    await page.getByRole("radio").first().check();
    await page.getByRole("button", { name: "Check answer" }).click();
    await expect(page.getByText("Why this is the best answer")).toBeVisible();
    await page.getByRole("button", { name: /Next question|Finish session/ }).click();
  }
  await expect(page.getByRole("heading", { name: "Session complete" })).toBeVisible();
});

test("dark mode persists and pages pass automated accessibility checks in both themes", async ({ page }) => {
  test.setTimeout(120_000);
  const routes = [
    "/",
    `${base}/`,
    `${base}/mock-exams/`,
    `${base}/practice/`,
    `${base}/study-guide/mcp-security/`,
    "/dashboard/",
    `${base}/mock-exams/mock-exam-1/session/`,
  ];
  const check = async (theme: string) => {
    for (const route of routes) {
      await page.goto(route);
      await page.waitForLoadState("networkidle");
      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(
        violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" ")}`),
        `${route} (${theme})`,
      ).toEqual([]);
    }
  };
  await check("light");
  await page.goto("/");
  await page.getByRole("button", { name: "Toggle dark mode" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await check("dark");
});

test("all five certifications have their own indexable page and a working diagnostic exam", async ({
  page,
}) => {
  const slugs = [
    "claude-certified-associate-foundations",
    "claude-certified-developer-foundations",
    "claude-certified-developer-professional",
    "claude-certified-architect-foundations",
  ];
  for (const slug of slugs) {
    await page.goto(`/certifications/${slug}/`);
    await expect(page.getByRole("heading", { name: "Domains and weightage" })).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /^index/);
    await page.goto(`/certifications/${slug}/mock-exams/diagnostic-1/session/`);
    await page.getByRole("button", { name: "Begin exam" }).click();
    await expect(page.getByRole("radio")).toHaveCount(4);
  }
});
