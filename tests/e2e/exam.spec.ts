import { expect, test, type Page } from "@playwright/test";

const base = "/certifications/claude-certified-architect-professional";
const session = `${base}/mock-exams/mock-exam-1/session/`;
const question = (page: Page) => page.getByRole("region", { name: "Question" });

async function begin(page: Page) {
  await page.goto(session);
  await page.getByRole("button", { name: "Begin exam" }).click();
  await expect(page.getByRole("timer")).toBeVisible();
}

test("start, answer, navigate, flag, resume, submit and review", async ({ page }) => {
  await begin(page);
  await expect(page.getByText("Question 1 of 35")).toBeVisible();
  await question(page).getByRole("radio").first().check();
  await page.getByRole("button", { name: "Mark for review" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByText("Question 2 of 35")).toBeVisible();
  await expect(page.getByText(/correct answer/i)).toHaveCount(0);

  await page.reload();
  await expect(page.getByText("Question 2 of 35 · 1 answered")).toBeVisible();

  await page.getByRole("button", { name: "Navigator" }).click();
  await page.getByRole("button", { name: "Question 1, answered, marked for review" }).click();
  await expect(question(page).getByRole("radio").first()).toBeChecked();

  await page.getByRole("button", { name: "End exam" }).click();
  await expect(page.getByRole("dialog")).toContainText("34 questions are unanswered");
  await page.getByRole("button", { name: "Submit exam" }).click();

  await expect(page.getByRole("heading", { name: "Your results" })).toBeVisible();
  await expect(page.getByRole("table", { name: "By domain" })).toBeVisible();
  await page.getByRole("combobox", { name: "Show" }).selectOption("unanswered");
  await page.getByText("Question 2", { exact: true }).click();
  await expect(page.getByText("Why this is the best answer")).toBeVisible();

  await page.getByRole("link", { name: /Retry \d+ missed/ }).click();
  await expect(page.getByText(/\d+ matching questions?\./)).toBeVisible();
});

test("an expired session is submitted automatically", async ({ page }) => {
  await begin(page);
  await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem("certforge.progress")!);
    for (const s of Object.values<{ deadline: number; startedAt: number }>(data.sessions)) {
      s.startedAt -= 7_200_000;
      s.deadline -= 7_200_000;
    }
    localStorage.setItem("certforge.progress", JSON.stringify(data));
  });
  await page.reload();
  await expect(page.getByText("Submitted automatically when time expired")).toBeVisible();
});

test("keyboard shortcuts and controls work", async ({ page }) => {
  await begin(page);
  const first = question(page).getByRole("radio").first();
  await first.focus();
  await page.keyboard.press("Space");
  await expect(first).toBeChecked();
  await page.keyboard.press("ArrowDown");
  await expect(question(page).getByRole("radio").nth(1)).toBeChecked();
  await page.keyboard.press("f");
  await expect(page.getByRole("button", { name: "Marked" })).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("n");
  await expect(page.getByText("Question 2 of 35")).toBeVisible();
  const separator = page.getByRole("separator", { name: "Resize panels" });
  await separator.focus();
  await page.keyboard.press("End");
  await expect(separator).toHaveAttribute("aria-valuenow", "65");
});

test("mobile layout switches between scenario and question without losing answers", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 740 });
  await begin(page);
  const radio = question(page).getByRole("radio").first();
  await radio.check();
  await page.getByRole("button", { name: "Scenario", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Insurance claims intake" })).toBeVisible();
  await expect(radio).toBeHidden();
  await page.getByRole("button", { name: "Question", exact: true }).click();
  await expect(radio).toBeChecked();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
