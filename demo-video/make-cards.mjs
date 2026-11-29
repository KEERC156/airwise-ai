import { chromium } from "@playwright/test";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const output = path.join(root, "work", "cards");
const subtitleOutput = path.join(root, "work", "subtitle-overlays");
const appUrl = "http://127.0.0.1:3001";
await fs.mkdir(output, { recursive: true });
await fs.mkdir(subtitleOutput, { recursive: true });

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({
  viewport: { width: 1920, height: 1080 },
  deviceScaleFactor: 1,
  reducedMotion: "reduce",
});

const logo = `<div class="brand"><svg viewBox="0 0 42 42" aria-hidden="true"><path d="M7 14c8 0 9 8 17 8h11M7 22h7c8 0 9-8 17-8h4M7 30c6 0 8-4 13-4h15" fill="none" stroke="#76e0b0" stroke-width="2.2" stroke-linecap="round"/><circle cx="7" cy="14" r="2" fill="#76e0b0"/></svg><span>AIRWISE <b>AI</b></span></div>`;
const baseStyle = `
  *{box-sizing:border-box}html,body{margin:0;width:1920px;height:1080px;overflow:hidden}
  body{font-family:Inter,"Segoe UI",Arial,sans-serif;color:#edf5ee;background:#071314}
  .card{position:relative;width:1920px;height:1080px;overflow:hidden;padding:74px 110px;background:radial-gradient(ellipse at 82% 28%,rgba(38,112,83,.26),transparent 38%),radial-gradient(ellipse at 10% 100%,rgba(28,78,79,.24),transparent 38%),linear-gradient(135deg,#081416,#0d1b1c 58%,#10201d)}
  .card:before{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(167,212,190,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(167,212,190,.035) 1px,transparent 1px);background-size:64px 64px;mask-image:linear-gradient(90deg,transparent 0,black 30%,black 100%);pointer-events:none}
  .glow{position:absolute;width:570px;height:570px;border:1px solid rgba(118,224,176,.12);border-radius:50%;right:-40px;top:-200px;box-shadow:0 0 0 62px rgba(118,224,176,.025),0 0 0 124px rgba(118,224,176,.02)}
  .brand{display:flex;align-items:center;gap:14px;letter-spacing:.11em;font-size:21px;font-weight:750;color:#eaf4ed}
  .brand svg{width:42px;height:42px}.brand b{color:#76e0b0;font-weight:750}
  .eyebrow{display:inline-flex;align-items:center;gap:12px;padding:12px 17px;border:1px solid rgba(118,224,176,.25);border-radius:999px;color:#a8e7c7;letter-spacing:.15em;font-size:14px;font-weight:700}
  .eyebrow:before{content:"";width:7px;height:7px;border-radius:50%;background:#76e0b0;box-shadow:0 0 14px #76e0b0}
  .muted{color:#9eb3aa}.green{color:#86e5b7}
  .footer{position:absolute;left:110px;right:110px;bottom:55px;display:flex;justify-content:space-between;color:#91a69c;font-size:14px;letter-spacing:.04em}
`;

const intro = `<!doctype html><html><head><meta charset="utf-8"><style>${baseStyle}
  .intro{padding-top:112px}.intro .eyebrow{margin-top:103px}
  h1{font-size:104px;line-height:.98;letter-spacing:-.065em;margin:40px 0 25px;font-weight:720}
  h1 span{display:block;color:#81e2b3}
  .tagline{font-size:33px;letter-spacing:.01em;color:#bed0c5;margin-top:27px}
  .intro-copy{font-size:21px;line-height:1.55;color:#a7b9af;max-width:740px;margin-top:60px}
  .intro-right{position:absolute;right:168px;top:270px;width:520px;height:520px;border:1px solid rgba(118,224,176,.2);border-radius:50%;display:grid;place-items:center}
  .intro-right:before,.intro-right:after{content:"";position:absolute;border:1px solid rgba(118,224,176,.12);border-radius:50%}
  .intro-right:before{inset:54px}.intro-right:after{inset:110px}
  .orb{width:206px;height:206px;border-radius:50%;background:radial-gradient(circle at 34% 30%,#bbf5d2,#4ca87d 44%,#173b32 76%);box-shadow:0 0 80px rgba(118,224,176,.35)}
  .orb:after{content:"";display:block;width:380px;height:115px;border:2px solid rgba(146,239,192,.65);border-radius:50%;transform:translate(-87px,45px) rotate(-23deg)}
  .intro .footer{bottom:59px}
  </style></head><body><main class="card intro"><div class="glow"></div>${logo}<div class="intro-right"><div class="orb"></div></div><div class="eyebrow">PROMPTWARS VIRTUAL CHALLENGE 6 · MVP DEMO</div><h1>AIRWISE <span>AI</span></h1><div class="tagline">Breathe Smarter. Live Better.</div><p class="intro-copy">Turning modeled air-quality information into explainable, personal choices for everyday life.</p><div class="footer"><span>PERSONALIZED AIR-QUALITY DECISION SUPPORT</span><span>KNOW YOUR AIR · CHOOSE WITH CLARITY</span></div></main></body></html>`;

const tech = `<!doctype html><html><head><meta charset="utf-8"><style>${baseStyle}
  .tech h2{font-size:47px;letter-spacing:-.04em;margin:24px 0 7px}.tech .sub{font-size:18px;color:#9eb3aa;margin:0}
  .layout{display:grid;grid-template-columns:1.12fr .88fr;gap:30px;margin-top:30px}
  .panel{border:1px solid rgba(145,180,160,.17);border-radius:22px;background:rgba(15,31,31,.85);padding:24px 27px}
  .panel-title{color:#91ae9e;font-size:13px;font-weight:700;letter-spacing:.14em;margin-bottom:19px}
  .stack{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}
  .stack-item{min-height:74px;border-radius:13px;background:linear-gradient(145deg,#172e2a,#132321);border:1px solid rgba(118,224,176,.13);padding:17px 13px;color:#dcebe1;font-size:16px;font-weight:650;display:flex;align-items:center;justify-content:center;text-align:center}
  .flow{display:grid;grid-template-columns:1fr 30px 1.15fr 30px 1fr;align-items:center;gap:8px;margin-top:19px}
  .flow-box{border:1px solid rgba(118,224,176,.2);border-radius:12px;padding:14px 12px;text-align:center;color:#cae0d2;font-size:14px;background:#10221f}
  .arrow{color:#76e0b0;text-align:center;font-size:22px}
  .optional{font-size:12px;color:#91aa9c;margin-top:13px}
  .criteria{display:grid;grid-template-columns:1fr 1fr;gap:9px}
  .criterion{background:rgba(24,49,42,.66);border-radius:11px;padding:13px 15px;color:#d9e8dd;font-size:15px;display:flex;gap:11px;align-items:center}
  .check{width:24px;height:24px;border-radius:8px;background:#214d3d;color:#8ce4b5;display:grid;place-items:center;font-size:10px;font-weight:800;letter-spacing:.02em}
  .evidence{margin-top:17px;border-radius:14px;background:linear-gradient(100deg,rgba(46,111,78,.28),rgba(17,44,37,.62));padding:16px 18px;border:1px solid rgba(118,224,176,.2)}
  .evidence strong{display:block;color:#8ce4b5;font-size:20px;margin-bottom:5px}
  .evidence span{color:#c1d3c8;font-size:14px;line-height:1.45}
  .security-row{display:flex;gap:9px;margin-top:13px}
  .security-pill{border-radius:999px;border:1px solid rgba(118,224,176,.2);padding:9px 12px;color:#add2bb;font-size:12px}
  .tech .footer{bottom:38px}
  </style></head><body><main class="card tech"><div class="glow"></div>${logo}<h2>Engineered for <span class="green">evidence-led decisions</span></h2><p class="sub">A focused stack connects air data, explainable guidance and practical tools.</p><div class="layout"><section class="panel"><div class="panel-title">APPLICATION STACK</div><div class="stack"><div class="stack-item">Next.js</div><div class="stack-item">TypeScript</div><div class="stack-item">Tailwind CSS</div><div class="stack-item">Recharts</div><div class="stack-item">Open-Meteo</div><div class="stack-item">Google Gemini</div><div class="stack-item">Supabase</div></div><div class="flow"><div class="flow-box">Modeled city air data</div><div class="arrow">→</div><div class="flow-box">Planner · explainable advice · estimates</div><div class="arrow">→</div><div class="flow-box">Everyday decisions</div></div><div class="optional">Gemini explanations and Supabase persistence are optional integrations.</div></section><section class="panel"><div class="panel-title">HACKATHON EVALUATION LENSES</div><div class="criteria"><div class="criterion"><span class="check">01</span>Code quality</div><div class="criterion"><span class="check">02</span>Security</div><div class="criterion"><span class="check">03</span>Efficiency</div><div class="criterion"><span class="check">04</span>Testing</div><div class="criterion"><span class="check">05</span>Accessibility</div><div class="criterion"><span class="check">06</span>Problem alignment</div></div><div class="evidence"><strong>68 tests · 11 files</strong><span>Latest repository audit records passing lint, TypeScript, and production-build checks.</span></div><div class="security-row"><div class="security-pill">Gemini credential server-side</div><div class="security-pill">Supabase row-level policies tested</div><div class="security-pill">Reduced-motion support</div></div></section></div><div class="footer"><span>EVIDENCE FROM REPOSITORY AUDIT AND LOCAL VERIFICATION</span><span>MODELED ESTIMATES · EXPLICIT LIMITATIONS</span></div></main></body></html>`;

const closing = `<!doctype html><html><head><meta charset="utf-8"><style>${baseStyle}
  .closing{padding-top:91px}.closing .eyebrow{margin-top:70px}
  .closing h2{font-size:76px;line-height:1.08;letter-spacing:-.055em;max-width:1440px;margin:42px 0 0;font-weight:680}
  .closing h2 span{color:#86e5b7}
  .closing .line{height:2px;width:190px;background:linear-gradient(90deg,#76e0b0,transparent);margin:38px 0 29px}
  .closing .promise{font-size:31px;color:#c1d1c7;line-height:1.65;letter-spacing:.01em}
  .closing .challenge{position:absolute;right:115px;bottom:135px;text-align:right;color:#9db1a5;font-size:17px;letter-spacing:.09em}
  .closing .challenge strong{display:block;color:#b9e8cc;font-size:19px;margin-top:12px}
  .closing .footer{bottom:55px}
  </style></head><body><main class="card closing"><div class="glow"></div>${logo}<div class="eyebrow">AIRWISE AI · PROMPTWARS CHALLENGE 6</div><h2>Know Your Air.<br><span>Improve Your Choices.</span><br>Build a Cleaner Tomorrow.</h2><div class="line"></div><div class="promise">Breathe Smarter. Live Better.</div><div class="challenge">PERSONALIZED · EXPLAINABLE · ACTIONABLE<strong>Built for PromptWars Challenge 6</strong></div><div class="footer"><span>MODELLED INFORMATION · INFORMED CHOICES</span><span>AIRWISE AI</span></div></main></body></html>`;

await page.setContent(intro);
await page.screenshot({ path: path.join(output, "intro.jpg"), type: "jpeg", quality: 100 });
await page.setContent(tech);
await page.screenshot({ path: path.join(output, "technical.jpg"), type: "jpeg", quality: 100 });
await page.setContent(closing);
await page.screenshot({ path: path.join(output, "closing.jpg"), type: "jpeg", quality: 100 });

await page.goto(appUrl, { waitUntil: "domcontentloaded" });
await page.locator(".data-footnote").filter({ hasText: "Open-Meteo model" }).waitFor({ timeout: 30000 });
await page.locator("#air").scrollIntoViewIfNeeded();
await page.screenshot({ path: path.join(output, "app-thumbnail-source.png") });
const screenshot = await fs.readFile(path.join(output, "app-thumbnail-source.png"));
const thumbnailHtml = `<!doctype html><html><head><meta charset="utf-8"><style>
  html,body{margin:0;width:1920px;height:1080px;overflow:hidden;background:#081311;font-family:Inter,"Segoe UI",Arial,sans-serif}
  main{position:relative;width:1920px;height:1080px;background:url(data:image/png;base64,${screenshot.toString("base64")}) center/cover}
  main:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(4,14,13,.92),rgba(4,14,13,.72) 42%,rgba(4,14,13,.08) 100%)}
  .title{position:absolute;z-index:1;left:104px;top:210px;color:#f0f7f1;font-size:97px;line-height:.96;font-weight:760;letter-spacing:-.055em}
  .title span{display:block;color:#83e4b4}.label{position:absolute;z-index:1;left:110px;top:130px;color:#b0e8c8;font-size:17px;letter-spacing:.18em;font-weight:700}
  .tag{position:absolute;z-index:1;left:110px;top:455px;font-size:30px;color:#c0d0c6}
  .pill{position:absolute;z-index:1;left:110px;top:560px;border:1px solid #6dc79d88;border-radius:999px;padding:13px 19px;color:#b6dfc5;font-size:16px;letter-spacing:.06em}
  .corner{position:absolute;z-index:1;left:110px;bottom:80px;color:#afc2b6;font-size:16px;letter-spacing:.1em}
  </style></head><body><main><div class="label">PROMPTWARS VIRTUAL CHALLENGE 6</div><div class="title">AIRWISE<span>AI</span></div><div class="tag">Breathe Smarter. Live Better.</div><div class="pill">REAL MVP · MODELED AIR DATA · DAILY ACTIONS</div><div class="corner">PERSONALIZED AIR-QUALITY DECISION SUPPORT</div></main></body></html>`;
await page.setContent(thumbnailHtml);
await page.screenshot({ path: path.join(root, "thumbnail.png") });

const srt = await fs.readFile(path.join(root, "subtitles.srt"), "utf8");
const parseTime = (value) => {
  const [hours, minutes, seconds] = value.replace(",", ".").split(":");
  return Number(hours) * 3600 + Number(minutes) * 60 + Number(seconds);
};
const cues = srt.trim().split(/\r?\n\r?\n/).map((block) => {
  const lines = block.split(/\r?\n/);
  const [start, end] = lines[1].split(" --> ");
  return { start: parseTime(start), end: parseTime(end), text: lines.slice(2).join("\n") };
});
const overlayStyle = `<style>
  *{box-sizing:border-box}html,body{margin:0;width:1920px;height:1080px;overflow:hidden;background:#ff00ff}
  body{font-family:Inter,"Segoe UI",Arial,sans-serif}
  main{width:1920px;height:1080px;display:flex;align-items:flex-end;justify-content:center;padding:0 115px 58px;background:#ff00ff}
  .caption{max-width:1570px;padding:15px 29px 16px;border:0;border-bottom:3px solid #78dda9;border-radius:0;background:#071514;color:#fff;font-size:35px;font-weight:650;line-height:1.25;letter-spacing:.005em;text-align:center;white-space:pre-line;text-shadow:0 2px 3px rgba(0,0,0,.8)}
  </style>`;
for (let index = 0; index < cues.length; index += 1) {
  const cue = cues[index];
  const file = path.join(subtitleOutput, `caption-${String(index + 1).padStart(2, "0")}.jpg`);
  await page.setContent(`<!doctype html><html><head>${overlayStyle}</head><body><main><div class="caption">${cue.text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")}</div></main></body></html>`);
  await page.screenshot({ path: file, type: "jpeg", quality: 100 });
}
const duration = Number((await fs.readFile(path.join(root, "work", "timing.json"), "utf8")).match(/"audioDurationSeconds":\s*([\d.]+)/)?.[1]);
if (!Number.isFinite(duration) || cues[cues.length - 1].end > duration) {
  throw new Error("Subtitle cue times do not fit the voice-over duration.");
}
await browser.close();
console.log(`Created title cards in ${output}, caption overlays in ${subtitleOutput}, and ${path.join(root, "thumbnail.png")}`);
