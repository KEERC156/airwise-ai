import { expect, test, type Page } from "@playwright/test";

const newDelhi = {
  location: {
    name: "New Delhi",
    region: "Delhi",
    country: "India",
    latitude: 28.6139,
    longitude: 77.209,
    timezone: "Asia/Kolkata",
  },
  current: {
    time: "2026-11-25T12:00",
    aqi: 155,
    pm25: 89.2,
    pm10: 90.3,
    co: 1243,
    no2: 66.2,
    so2: 34.9,
    o3: 21,
  },
  hourly: Array.from({ length: 24 }, (_, index) => ({
    time: `2026-11-25T${String(index + 12).padStart(2, "0")}:00`,
    aqi: 155 - index * 2,
    pm25: 89.2 - index,
  })),
  source: "Open-Meteo Air Quality API",
};

async function mockExternalApis(page: Page) {
  await page.route("**/api/air-quality?*", async (route) => {
    const city = new URL(route.request().url()).searchParams.get("city");
    await route.fulfill({
      json: city?.toLowerCase() === "tokyo"
        ? {
            ...newDelhi,
            location: {
              name: "Tokyo",
              region: "Tokyo",
              country: "Japan",
              latitude: 35.6762,
              longitude: 139.6503,
              timezone: "Asia/Tokyo",
            },
            current: { ...newDelhi.current, time: "2026-11-25T15:30", aqi: 64, pm25: 4.3 },
          }
        : newDelhi,
    });
  });
  await page.route("**/api/assistant", async (route) => {
    await route.fulfill({
      json: {
        answer:
          "Today: AQI 155. Activity timing: limit prolonged outdoor exertion. At home: filter indoor air. Practical choice: choose a lower-exposure route.",
      },
    });
  });
}

test.beforeEach(async ({ page }) => {
  await mockExternalApis(page);
  await page.goto("/");
});

test("loads homepage and rendered environmental workflow", async ({ page }) => {
  await expect(page.getByRole("heading", { name: "Today, at a glance" })).toBeVisible();
  await expect(page.getByText("PM2.5", { exact: true }).first()).toBeVisible();
  await expect(page.locator(".fluid-particles-canvas")).toHaveCount(1);
});

test("city search updates location and timezone", async ({ page }) => {
  await expect(page.getByRole("button", { name: "Search city" })).toBeEnabled();
  await page.getByLabel("Search a city").fill("Tokyo");
  await page.getByRole("button", { name: "Search city" }).click();
  await expect(page.getByText("Asia/Tokyo", { exact: true }).first()).toBeVisible({ timeout: 10_000 });
});

test("planner, pause control, and Ask Airwise work", async ({ page }) => {
  await expect(page.getByRole("heading", { name: "Plan your day around the air" })).toBeVisible();
  await page.getByRole("button", { name: "Generate my air briefing" }).click();
  await expect(page.getByText("Gemini briefing")).toBeVisible();

  const pause = page.getByRole("button", { name: "Pause background motion" });
  await expect(pause).toBeVisible();
  await pause.click();
  await expect(page.getByRole("button", { name: "Resume background motion" })).toBeVisible();

  await page.getByLabel("Ask Airwise a question").fill("Is a short walk okay?");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText(/AQI 155/).last()).toBeVisible();
});

test("no horizontal overflow and chart text alternative are present", async ({ page }) => {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(1);
  await expect(page.getByText("Air quality trend · next 24 hours", { exact: true })).toBeVisible();
});
