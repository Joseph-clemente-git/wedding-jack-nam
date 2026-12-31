// One guest visit on each phone and browser engine: open the envelope, then see every page and a large photo.
// Start the site first: npm run build && npx next start -p 3210
//   npx playwright install webkit firefox
//   node tests/browsers.mjs [--only Safari] [--shots folder]
// WebKit is the engine of Safari, and of every browser on an iPhone. This is not a real phone: it does not show how fast a phone is.
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { chromium, devices, firefox, webkit } from "playwright";

const arg = (name) => process.argv.includes(name) && process.argv[process.argv.indexOf(name) + 1];
const url = "http://127.0.0.1:3210";
const shots = arg("--shots"), only = arg("--only") || "";
if (shots) mkdirSync(shots, { recursive: true });

const android = (width, height) => ({ viewport: { width, height }, deviceScaleFactor: 2.625, hasTouch: true }); // Playwright has no phone mode for Firefox
const engines = [
  ["Safari", webkit, {}, { "iPhone SE": devices["iPhone SE"], "iPhone 13 Mini": devices["iPhone 13 Mini"], "iPhone 15 Pro Max": devices["iPhone 15 Pro Max"], "iPhone 15 on its side": devices["iPhone 15 landscape"], "iPad Mini": devices["iPad Mini"] }],
  ["Firefox", firefox, {}, { "small Android": android(360, 740), "large Android": android(412, 915), desktop: { viewport: { width: 1366, height: 768 } } }],
  ["Chrome", chromium, { channel: "chrome", args: ["--use-angle=d3d11", "--ignore-gpu-blocklist"] }, { "Galaxy S9+": devices["Galaxy S9+"], "Pixel 7": devices["Pixel 7"], "Pixel 7 on its side": devices["Pixel 7 landscape"], "Galaxy Tab S4": devices["Galaxy Tab S4"] }],
];

async function guest(browser, name, device) {
  const context = await browser.newContext(device), page = await context.newPage(), errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  const at = (path) => page.waitForURL(`${url}${path}`, { timeout: 15000 });
  const look = async (label) => {
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${label} scrolls sideways`);
    const broken = await page.evaluate(() => [...document.images].filter((i) => i.complete && !i.naturalWidth && i.currentSrc && i.checkVisibility()).map((i) => i.currentSrc));
    assert.deepEqual(broken, [], `${label}: broken pictures`);
    if (shots) await page.screenshot({ path: `${shots}/${name.replace(/\W+/g, "-")}-${label}.png` });
  };
  try {
    await page.goto(url, { waitUntil: "load" });
    await page.waitForTimeout(4000);
    const is3D = await page.evaluate(() => !!document.querySelector("canvas"));
    await look("cover");
    await page.getByRole("link", { name: "Open Invitation" }).click();
    const asked = await page.waitForFunction(() => !document.querySelector("audio").paused, null, { timeout: 3000 }).then(() => "music plays", () => "no music");
    await at("/invite");
    await page.waitForTimeout(3500);
    await look("invite");
    for (const [link, path] of [[/^Details/, "/details"], [/^Entourage/, "/entourage"], [/^Pre-nup/, "/gallery"]]) {
      await page.getByRole("link", { name: link }).click();
      await at(path);
      await page.waitForTimeout(700);
      await look(path.slice(1));
      if (path === "/gallery") break;
      await page.getByRole("link", { name: "Back to invitation" }).click();
      await at("/invite");
      await page.waitForTimeout(2200);
    }
    await page.getByRole("button", { name: /^Open photo 1:/ }).click();
    await page.waitForFunction(() => document.querySelector("dialog[open] img")?.naturalWidth > 0, null, { timeout: 8000 });
    await page.waitForTimeout(700);
    await look("photo");
    assert.deepEqual(errors, [], "browser console errors");
    return `${is3D ? "3D" : "painted envelope"}, ${asked}`;
  } finally {
    await context.close();
  }
}

let failed = 0;
await Promise.all(engines.map(async ([engine, type, options, phones]) => {
  const queue = Object.entries(phones).filter(([phone]) => `${engine} ${phone}`.includes(only));
  if (!queue.length) return;
  const browser = await type.launch(options);
  await Promise.all([1, 2].map(async () => {
    for (let next; (next = queue.shift()); ) {
      const name = `${engine} ${next[0]}`;
      try {
        console.log(`ok    ${name} (${await guest(browser, name, next[1])})`);
      } catch (e) {
        failed++;
        console.log(`FAIL  ${name}\n      ${String(e.message).split("\n").slice(0, 8).join("\n      ")}`);
      }
    }
  }));
}));
console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0); // also closes the browsers. browser.close() can hang after a crash
