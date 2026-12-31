// Browser checks against a running site. Start it first: npm run build && npx next start -p 3210
//   node tests/check.mjs [--url http://127.0.0.1:3210] [--shots folder]
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";

const arg = (name, fallback) => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : fallback);
const url = arg("--url", "http://127.0.0.1:3210");
const shots = arg("--shots");
const sizes = [[375, 812], [390, 844], [430, 932], [768, 1024], [1024, 768], [1440, 900], [1920, 1080]];
const routes = ["", "invite", "details", "entourage", "gallery"];
const browser = await chromium.launch({ channel: arg("--channel"), args: ["--use-angle=d3d11", "--ignore-gpu-blocklist"] });

async function visit(path, options, run) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...options });
  const page = await context.newPage();
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  try {
    if (options.noWebGL) await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; });
    await page.goto(`${url}/${path}`, { waitUntil: "load" });
    await run(page);
    assert.deepEqual(errors, [], "browser console errors");
  } finally {
    await context.close();
  }
}

const has3D = (page) => page.waitForFunction(() => document.querySelector("canvas")?.closest("[aria-hidden]")?.className.includes("opacity-0") === false, null, { timeout: 20000 });
const at = (page, path) => page.waitForURL(`${url}${path}`, { timeout: 12000 });
const openLink = (page) => page.getByRole("link", { name: "Open Invitation" });

const tests = {
  "3D opening, then Back gives a closed envelope that opens again": () => visit("", {}, async (page) => {
    await has3D(page);
    await page.waitForTimeout(2600);
    const start = Date.now();
    await openLink(page).click();
    await at(page, "/invite");
    const took = Date.now() - start;
    assert(took > 2400 && took < 4600, `opening took ${took} ms`);
    await has3D(page);
    await page.goBack();
    await at(page, "/");
    await page.waitForTimeout(3500);
    assert(await openLink(page).isVisible(), "button is back");
    assert.equal(await page.locator("canvas:visible").count(), 1, "one live canvas");
    await openLink(page).click();
    await at(page, "/invite");
  }),
  "the music starts with the invitation, plays on, changes song, and can be paused": () => visit("", {}, async (page) => {
    const song = () => page.locator("audio").evaluate((a) => ({ paused: a.paused, time: a.currentTime }));
    const playsPast = (time) => page.waitForFunction((t) => { const a = document.querySelector("audio"); return !a.paused && a.currentTime > t; }, time, { timeout: 8000 });
    await page.waitForTimeout(1500);
    assert.equal((await song()).paused, true, "silent before the click");
    await openLink(page).click();
    await page.waitForFunction(() => document.querySelector("audio").currentTime > 0, null, { timeout: 1000 }); // at once, not after the envelope opens
    await at(page, "/invite");
    await playsPast(0.5);
    await page.waitForTimeout(2200);
    const { time } = await song();
    await page.getByRole("link", { name: /^Details/ }).click();
    await at(page, "/details");
    await playsPast(time);
    await page.getByRole("button", { name: "Pause music" }).click();
    assert.equal((await song()).paused, true, "paused");
    await page.getByRole("button", { name: "Play music" }).click();
    await playsPast(time);
    for (let i = 0; i < 2; i++) {
      const before = await page.locator("audio").evaluate((a) => { a.currentTime = a.duration - 0.5; return a.src; });
      await page.waitForFunction((old) => { const a = document.querySelector("audio"); return a.src !== old && !a.paused && a.currentTime > 0.2; }, before, { timeout: 8000 });
    }
  }),
  "the first song is random": async () => {
    const firsts = new Set();
    for (let i = 0; i < 12 && firsts.size < 2; i++) await visit("details", {}, async (page) => { // the same song 12 times by chance: 1 in 177147
      await page.waitForFunction(() => document.querySelector("audio").src);
      firsts.add(await page.locator("audio").evaluate((a) => a.src));
    });
    assert(firsts.size > 1, "always the same first song");
  },
  "the player on the details page controls the music": () => visit("details", { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }, async (page) => {
    const player = page.getByRole("region", { name: "Music player" });
    const audio = () => page.locator("audio").evaluate((a) => ({ src: a.src, paused: a.paused, time: a.currentTime }));
    const plays = () => page.waitForFunction(() => { const a = document.querySelector("audio"); return !a.paused && a.currentTime > 0.3; }, null, { timeout: 8000 });
    await page.waitForTimeout(1000);
    await page.locator("section[data-music]").evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" })); // it comes in on scroll
    await page.waitForTimeout(1500);
    await player.getByRole("button", { name: "Play" }).tap(); // one tap must not start and then pause
    await plays();
    const first = await audio(), title = await player.getByRole("heading").innerText();
    await player.getByRole("button", { name: "Next song" }).tap();
    await page.waitForFunction((old) => document.querySelector("audio").src !== old, first.src);
    await plays();
    assert.notEqual(await player.getByRole("heading").innerText(), title, "the title follows the song");
    await player.getByRole("button", { name: "Previous song" }).tap();
    await plays();
    assert.equal((await audio()).src, first.src, "back to the first song");
    await player.getByRole("slider").fill("60");
    await page.waitForFunction(() => document.querySelector("audio").currentTime >= 60);
    await page.getByRole("button", { name: "Pause music" }).tap(); // the small button and the player agree
    await player.getByRole("button", { name: "Play" }).waitFor();
    assert.equal((await audio()).paused, true, "paused");
  }),
  "without the cover, the first tap or key starts the music, and a pause stays": async () => {
    const plays = (page) => page.waitForFunction(() => { const a = document.querySelector("audio"); return !a.paused && a.currentTime > 0.3; }, null, { timeout: 8000 });
    const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };
    const button = (page) => page.getByRole("button", { name: "Play music" });
    const starts = [
      [{}, (page) => page.locator("h1").click()],
      [phone, (page) => page.locator("h1").tap()],
      [{}, (page) => page.keyboard.press("Tab")],
      [phone, (page) => button(page).tap()], // the button must not start and then pause
      [{}, async (page) => { await button(page).focus(); await page.keyboard.press("Enter"); }],
    ];
    await Promise.all(starts.map(([options, start]) => visit("details", options, async (page) => {
      await page.waitForTimeout(1000);
      assert(await page.locator("audio").evaluate((a) => a.paused), "the browser blocks sound before a tap");
      await start(page);
      await plays(page);
      await page.getByRole("button", { name: "Pause music" }).click();
      await page.locator("h1").click();
      await page.getByRole("link", { name: "Back to invitation" }).click();
      await at(page, "/invite");
      await page.waitForTimeout(500);
      assert(await page.locator("audio").evaluate((a) => a.paused), "still paused");
    })));
  },
  "turning the screen keeps the 3D cover": () => visit("", {}, async (page) => {
    await has3D(page);
    for (const [width, height] of [[390, 844], [844, 390]]) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(800);
      assert.equal(await page.locator("canvas:visible").count(), 1, `3D scene at ${width}x${height}`);
    }
  }),
  "the opening draws on every screen frame": () => visit("", {}, async (page) => {
    await has3D(page);
    await page.waitForTimeout(2600);
    const [painted, screen] = await page.evaluate(() => new Promise((done) => {
      const gl = WebGL2RenderingContext.prototype, draw = gl.drawElements;
      let drew = false, painted = 0, screen = 0, start = 0;
      gl.drawElements = function (...args) { drew = true; return draw.apply(this, args); };
      const tick = (now) => {
        start ||= now;
        screen++; if (drew) painted++;
        drew = false;
        if (now - start < 2000) requestAnimationFrame(tick); else done([painted, screen]);
      };
      [...document.querySelectorAll("a")].find((a) => a.textContent.includes("Open Invitation")).click();
      requestAnimationFrame(tick);
    }));
    assert(painted > screen * 0.85, `${painted} of ${screen} frames were drawn`);
  }),
  "every card on the invitation goes to its page": () => visit("invite", {}, async (page) => {
    await has3D(page);
    for (const [name, path] of [[/^Entourage/, "/entourage"], [/^Details/, "/details"], [/^Pre-nup/, "/gallery"]]) {
      await page.waitForTimeout(2200);
      await page.getByRole("link", { name }).click();
      await at(page, path);
      const back = page.getByRole("link", { name: "Back to invitation" });
      await back.click();
      await at(page, "/invite");
    }
  }),
  "RSVP and maps are real links in a new tab": async () => {
    await visit("invite", {}, async (page) => {
      const rsvp = page.getByRole("link", { name: /^RSVP/ });
      assert.match(await rsvp.getAttribute("href"), /^https:/);
      assert.equal(await rsvp.getAttribute("target"), "_blank");
    });
    await visit("details", {}, async (page) => {
      const maps = await page.getByRole("link", { name: /^Get directions/ }).evaluateAll((a) => a.map((x) => x.href));
      assert.equal(maps.length, 1);
      assert(maps.every((m) => m.startsWith("https://")));
    });
  },
  "keyboard: open, choose a card": () => visit("", {}, async (page) => {
    await has3D(page);
    await page.waitForTimeout(2600);
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await at(page, "/invite");
    await page.waitForTimeout(2200);
    await page.getByRole("link", { name: /^Details/ }).focus();
    await page.keyboard.press("Enter");
    await at(page, "/details");
  }),
  "questions open one at a time": () => visit("details", {}, async (page) => {
    await page.getByText("Can I bring a plus one?").click();
    await page.waitForTimeout(500);
    assert.equal(await page.locator("details[open]").count(), 1);
    assert(await page.getByText(/specified number of seats/).isVisible());
  }),
  "gallery: far photos wait for the scroll, and each photo has a blurred preview until it loads": () => visit("", { viewport: { width: 390, height: 844 } }, async (page) => {
    let release;
    const held = new Promise((done) => { release = done; });
    const asked = new Set();
    await page.route(/_next\/image.*IMG_/, async (route) => { asked.add(new URL(route.request().url()).searchParams.get("url")); await held; await route.continue(); });
    await page.goto(`${url}/gallery`, { waitUntil: "domcontentloaded" });
    const thumbs = page.locator("li button > span:first-child img"), total = await thumbs.count();
    const blurred = () => thumbs.evaluateAll((els) => els.filter((el) => el.style.backgroundImage.includes("feGaussianBlur")).length);
    await page.waitForTimeout(1500);
    assert(asked.size > 0 && asked.size < total, `${asked.size} of ${total} photos asked for before a scroll`);
    assert.equal(await blurred(), total, "every photo has a blurred preview");
    release();
    for (let i = 0; i < total; i++) await thumbs.nth(i).scrollIntoViewIfNeeded();
    await page.waitForFunction(() => [...document.querySelectorAll("li button > span:first-child img")].every((el) => el.naturalWidth && !el.style.backgroundImage), null, { timeout: 15000 });
  }),
  "gallery: keys, buttons, Escape, focus returns": () => visit("gallery", {}, async (page) => {
    await page.waitForTimeout(800);
    await page.getByRole("button", { name: /^Open photo 2/ }).click();
    const counter = page.locator("dialog [aria-live]");
    await page.waitForTimeout(700);
    assert.match(await counter.innerText(), /^2 \/ /);
    await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(900);
    assert.match(await counter.innerText(), /^3 \/ /);
    await page.getByRole("button", { name: "Previous photo" }).click();
    await page.waitForTimeout(900);
    assert.match(await counter.innerText(), /^2 \/ /);
    await page.keyboard.press("Escape");
    await page.waitForTimeout(700);
    assert.equal(await page.locator("dialog[open]").count(), 0);
    assert.match(await page.evaluate(() => document.activeElement.getAttribute("aria-label")), /^Open photo 2/);
  }),
  "gallery: closing on a far photo returns to its place on the page": () => visit("gallery", {}, async (page) => {
    await page.waitForTimeout(800);
    await page.getByRole("button", { name: /^Open photo 1:/ }).click();
    await page.waitForTimeout(700);
    await page.keyboard.press("End");
    await page.waitForTimeout(350); // the viewer is still scrolling
    await page.keyboard.press("Escape");
    await page.waitForTimeout(900);
    const place = await page.evaluate(() => {
      const el = document.activeElement, r = el.getBoundingClientRect();
      return { photo: /^Open photo/.test(el.getAttribute("aria-label")), onScreen: r.top >= 0 && r.bottom <= innerHeight, empty: [...document.querySelectorAll("li button img")].filter((i) => i.style.visibility === "hidden").length };
    });
    assert.deepEqual(place, { photo: true, onScreen: true, empty: 0 });
  }),
  "gallery: touch swipe": () => visit("gallery", { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }, async (page) => {
    await page.waitForTimeout(800);
    await page.getByRole("button", { name: /^Open photo 1/ }).tap();
    await page.waitForTimeout(800);
    const cdp = await page.context().newCDPSession(page);
const touch = (type, x) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: x ? [{ x, y: 400 }] : [] });
    await touch("touchStart", 320);
    for (let x = 300; x >= 60; x -= 20) { await touch("touchMove", x); await page.waitForTimeout(16); }
    await touch("touchEnd");
    await page.waitForTimeout(1000);
    assert.match(await page.locator("dialog [aria-live]").innerText(), /^2 \/ /);
  }),
  "swipe right goes back, other touches do not": async () => {
    const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };
    const swipe = async (page, [x1, y1], [x2, y2]) => {
      const cdp = await page.context().newCDPSession(page);
      const touch = (type, touchPoints) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints });
      await touch("touchStart", [{ x: x1, y: y1 }]);
      for (let i = 1; i <= 10; i++) { await touch("touchMove", [{ x: x1 + ((x2 - x1) * i) / 10, y: y1 + ((y2 - y1) * i) / 10 }]); await page.waitForTimeout(16); }
      await touch("touchEnd", []);
      await page.waitForTimeout(700);
    };
    await Promise.all(["details", "entourage", "gallery"].map((route) => visit(route, phone, async (page) => {
      await page.waitForTimeout(1000);
      for (const [from, to] of [[[320, 400], [80, 400]], [[100, 600], [220, 250]], [[100, 400], [150, 400]]]) { // left, a scroll, too short
        await swipe(page, from, to);
        assert.equal(new URL(page.url()).pathname, `/${route}`, `${from} to ${to} stays`);
      }
      if (route === "gallery") {
        await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
        await page.getByRole("button", { name: /^Open photo 2:/ }).tap();
        await page.waitForTimeout(800);
        await swipe(page, [80, 400], [320, 400]);
        assert.equal(new URL(page.url()).pathname, "/gallery", "a swipe in the photo viewer changes the photo");
        await page.keyboard.press("Escape");
        await page.waitForTimeout(900);
      }
      await swipe(page, [80, 400], [320, 410]);
      await at(page, "/invite");
    })));
    await visit("details", phone, async (page) => {
      const slider = page.getByRole("slider");
      await page.waitForTimeout(1000);
      await page.locator("section[data-music]").evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" }));
      await page.waitForTimeout(1500);
      const box = await slider.boundingBox();
      await swipe(page, [box.x + 20, box.y + box.height / 2], [box.x + box.width - 20, box.y + box.height / 2]);
      assert.equal(new URL(page.url()).pathname, "/details", "the song slider does not go back");
    });
  },
  "no WebGL: PNG envelope, still opens": () => visit("", { noWebGL: true, viewport: { width: 390, height: 844 } }, async (page) => {
    await page.waitForTimeout(2500);
    assert.equal(await page.locator("canvas").count(), 0);
    if (shots) await page.screenshot({ path: `${shots}/fallback-cover.png` });
    await openLink(page).click();
    await at(page, "/invite");
    await page.waitForTimeout(2200);
    if (shots) await page.screenshot({ path: `${shots}/fallback-invite.png` });
    await page.getByRole("link", { name: /^Details/ }).click();
    await at(page, "/details");
  }),
  "reduced motion: no 3D, instant navigation, all content visible": () => visit("", { reducedMotion: "reduce" }, async (page) => {
    await page.waitForTimeout(800);
    assert.equal(await page.locator("canvas").count(), 0);
    await openLink(page).click();
    await at(page, "/invite");
    await page.goto(`${url}/entourage`);
    const hidden = await page.locator("[data-reveal]").evaluateAll((els) => els.filter((e) => getComputedStyle(e).visibility === "hidden" || getComputedStyle(e).opacity === "0").length);
    assert.equal(hidden, 0);
  }),
};

for (const width of [320, ...sizes.map(([w]) => w)]) {
  tests[`dress code: outfits load, stay in their column and stand on one line at ${width}`] = () => visit("details", { viewport: { width, height: 900 }, reducedMotion: "reduce" }, async (page) => {
    const section = page.locator("#dress-code");
    await section.locator("img").evaluateAll((all) => Promise.all(all.map((i) => { i.loading = "eager"; return i.decode(); })));
    const groups = await section.locator("div:has(> h3)").evaluateAll((all) => all.map((group) => {
      const outfits = [...group.querySelectorAll('img[src*="formal"], img[src*="guests"]')], box = group.getBoundingClientRect();
      const rects = outfits.map((i) => i.getBoundingClientRect());
      return {
        name: group.querySelector("h3").textContent,
        top: Math.round(box.top),
        floor: rects.map((r) => Math.round(r.bottom)),
        fits: rects.every((r, i) => r.left >= box.left - 1 && r.right <= box.right + 1 && (!i || r.left >= rects[i - 1].right)),
        shape: outfits.every((i, n) => Math.abs(rects[n].width / rects[n].height - i.getAttribute("width") / i.getAttribute("height")) < 0.01),
      };
    }));
    assert.equal(groups.length, 10);
    assert.deepEqual(groups.filter((g) => !g.floor.length || !g.fits || !g.shape), []);
    const rows = Object.values(Object.groupBy(groups, (g) => g.top));
    assert.deepEqual(rows.map((r) => r.length), width >= 1024 ? [3, 4, 3] : Array(width >= 768 ? 5 : 10).fill(width >= 768 ? 2 : 1));
    for (const row of rows) assert.equal(new Set(row.flatMap((g) => g.floor)).size, 1, `${row[0].name}: outfits do not stand on one line`);
    if (shots) await section.screenshot({ path: `${shots}/dress-code-${width}.png` });
  });
}

// Every page at every size: no sideways scroll, no clipped or overlapping controls.
for (const [width, height] of sizes) {
  tests[`layout ${width}x${height}`] = async () => {
    for (const route of routes) {
      await visit(route, { viewport: { width, height }, ...(route === "" || route === "invite" ? {} : { reducedMotion: "reduce" }) }, async (page) => {
        const is3D = route === "" || route === "invite";
        if (is3D) { await has3D(page); await page.waitForTimeout(3600); }
        const problems = await page.evaluate(() => {
          const out = [];
          if (document.documentElement.scrollWidth > innerWidth) out.push("scrolls sideways");
          const controls = [...document.querySelectorAll("a, button, summary")].filter((e) => e.checkVisibility() && e.tabIndex >= 0 && !e.closest("dialog"));
          for (const c of controls) {
            const r = c.getBoundingClientRect(), name = (c.getAttribute("aria-label") ?? c.textContent).slice(0, 30);
            if (r.left < -2 || r.right > innerWidth + 2) out.push(`cut off: ${name}`);
            if (r.width < 40 || r.height < 40) out.push(`small target: ${name}`);
          }
          for (const e of document.querySelectorAll("h1, h2, h3, p, li, span")) {
            if (e.children.length || !e.textContent.trim() || !e.checkVisibility() || e.closest("dialog, .sr-only") || e.classList.contains("sr-only")) continue;
            const r = e.getBoundingClientRect();
            if (r.left < -2 || r.right > innerWidth + 2) out.push(`text cut off: ${e.textContent.slice(0, 30)}`);
            if (parseFloat(getComputedStyle(e).fontSize) < 12) out.push(`tiny text: ${e.textContent.slice(0, 30)}`);
          }
          return out;
        });
        if (shots) {
          await page.evaluate(async () => { for (const i of document.images) i.loading = "eager"; await Promise.all([...document.images].map((i) => i.decode().catch(() => {}))); });
          await page.screenshot({ path: `${shots}/${route || "cover"}-${width}x${height}.png`, fullPage: !is3D });
        }
        assert.deepEqual(problems, [], `/${route}`);
      });
    }
  };
}

if (shots) mkdirSync(shots, { recursive: true });
const queue = Object.entries(tests);
let failed = 0;
await Promise.all(Array.from({ length: 6 }, async () => {
  for (let next; (next = queue.shift()); ) {
    const start = Date.now();
    try {
      await next[1]();
      console.log(`ok    ${next[0]} (${((Date.now() - start) / 1000).toFixed(1)} s)`);
    } catch (e) {
      failed++;
      console.log(`FAIL  ${next[0]}\n      ${String(e.message).split("\n").slice(0, 14).join("\n      ")}`);
    }
  }
}));
await browser.close();
console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);
