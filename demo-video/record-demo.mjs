import { chromium } from "@playwright/test";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const work = path.join(root, "work");
const captures = path.join(work, "captures");
const appUrl = "http://127.0.0.1:3001";
const sceneDurations = [17.336, 18.657, 19.54, 15.592, 16.51, 18.49];

await fs.mkdir(captures, { recursive: true });
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport: { width: 1440, height: 810 },
  deviceScaleFactor: 1,
  reducedMotion: "reduce",
  recordVideo: { dir: captures, size: { width: 1440, height: 810 } },
});
const recordEpoch = Date.now();
const page = await context.newPage();
const sceneEvents = [];
let timelineEpoch;

try {
  await page.goto(appUrl, { waitUntil: "domcontentloaded" });
  await page.locator(".data-footnote").filter({ hasText: "Open-Meteo model" }).waitFor({ timeout: 30000 });
  await page.locator(".aqi-value").waitFor({ state: "visible" });
  const initialCity = await page.locator(".location-label").innerText();
  if (!initialCity.includes("New Delhi")) {
    throw new Error(`Expected the default New Delhi location, got: ${initialCity}`);
  }

  timelineEpoch = Date.now();
  const mark = (name) => sceneEvents.push({
    name,
    atSeconds: (Date.now() - timelineEpoch) / 1000,
  });
  const waitUntil = async (targetSeconds) => {
    const remaining = targetSeconds * 1000 - (Date.now() - timelineEpoch);
    if (remaining > 0) await page.waitForTimeout(remaining);
  };
  const sceneStart = [0];
  for (let index = 1; index < sceneDurations.length; index += 1) {
    sceneStart[index] = sceneStart[index - 1] + sceneDurations[index - 1];
  }

  mark("scene-2-air-quality");
  await page.locator("#air").scrollIntoViewIfNeeded();
  await page.locator("#city-search").fill("Delhi");
  await page.getByRole("button", { name: "Search city" }).click();
  await page.waitForFunction(
    () => document.querySelector(".location-label")?.textContent?.trim().toLowerCase().startsWith("delhi"),
    null,
    { timeout: 20000 },
  );
  await page.locator(".live-badge").filter({ hasText: "Live · Open-Meteo" }).waitFor({ timeout: 20000 });
  await waitUntil(sceneStart[1]);

  mark("scene-3-personal-planner");
  await page.locator("#planner").scrollIntoViewIfNeeded();
  await page.locator("#planner-activity").selectOption("outdoor-exercise");
  await page.locator("#planner-period").selectOption("morning");
  await page.locator("#plan").scrollIntoViewIfNeeded();
  await page.locator("#sensitivity").selectOption("sensitive");
  await page.locator("#routine").selectOption("exercise");
  await page.locator("#household-profile").selectOption("child");
  await page.locator("#planner").scrollIntoViewIfNeeded();
  await page.getByText("PLAN A", { exact: true }).waitFor({ state: "visible" });
  await waitUntil(sceneStart[2]);

  mark("scene-4-assistant");
  await page.locator("#assistant").scrollIntoViewIfNeeded();
  const question = "I live in Delhi with my family and a seven-year-old child. Based on today's air quality, suggest a safer daily routine, affordable indoor air improvements, and low-emission transportation alternatives. Explain why each recommendation matters.";
  await page.locator("#assistant-question").fill(question);
  await page.getByRole("button", { name: "Send message" }).click();
  await page.getByRole("alert").filter({ hasText: /Gemini|AI|configured|unavailable/i }).waitFor({ timeout: 20000 });
  await waitUntil(sceneStart[3]);

  mark("scene-5-indoor-advisor");
  await page.locator("#indoor").scrollIntoViewIfNeeded();
  await page.locator("#cadr-area").fill("25");
  await page.locator("#cadr-ceiling").fill("2.7");
  await page.locator("#cadr-ach").fill("5");
  await page.locator(".indoor-condition-list input[type=checkbox]").first().check();
  await page.getByText("338 m³/h", { exact: true }).waitFor({ state: "visible" });
  await page.locator(".cadr-result").evaluate((element) => {
    element.scrollIntoView({ block: "center", behavior: "instant" });
  });
  await waitUntil(sceneStart[4]);

  mark("scene-6-transport-estimates");
  await page.locator("#impact").scrollIntoViewIfNeeded();
  await page.locator("#trip-distance").fill("12");
  await page.getByRole("button", { name: "Metro", exact: true }).click();
  await page.locator("#comparison-mode").selectOption("car");
  await page.getByText(/kg CO₂e/i).first().waitFor({ state: "visible" });
  await waitUntil(sceneStart[5]);

  mark("scene-7-passport-and-community");
  await page.locator("#plan").scrollIntoViewIfNeeded();
  const completeAction = page.locator(".check-button").first();
  await completeAction.click();
  if (await completeAction.getAttribute("aria-pressed") !== "true") {
    throw new Error("The first daily action did not become completed.");
  }
  await page.waitForFunction(
    () => document.querySelector(".passport-ring")?.getAttribute("aria-valuetext") === "1 of 3 daily actions completed",
    null,
    { timeout: 10000 },
  );
  await page.locator("#impact").scrollIntoViewIfNeeded();
  await page.locator(".passport-ring").evaluate((element) => {
    element.scrollIntoView({ block: "center", behavior: "instant" });
  });
  await page.getByText("this browser only", { exact: true }).waitFor({ state: "visible" });
  await page.waitForTimeout(4500);
  await page.locator("#community-advisory-title").scrollIntoViewIfNeeded();
  await page.locator("#community-advisory-text").waitFor({ state: "visible" });
  await waitUntil(sceneStart[6] ?? sceneDurations.reduce((sum, duration) => sum + duration, 0));
} finally {
  await context.close();
  await browser.close();
}

const videoPath = await page.video().path();
const outputVideo = path.join(captures, "airwise-app-scenes.webm");
await fs.rename(videoPath, outputVideo);
const duration = sceneDurations.reduce((sum, value) => sum + value, 0);
const captureMetadata = {
  video: outputVideo,
  recordingStartedAt: new Date(recordEpoch).toISOString(),
  timelineStartedAt: new Date(timelineEpoch).toISOString(),
  timelineOffsetSeconds: (timelineEpoch - recordEpoch) / 1000,
  sceneEvents,
  sceneDurations,
  timelineDurationSeconds: duration,
};
await fs.writeFile(
  path.join(work, "capture-timing.json"),
  `${JSON.stringify(captureMetadata, null, 2)}\n`,
);
console.log(JSON.stringify(captureMetadata, null, 2));
