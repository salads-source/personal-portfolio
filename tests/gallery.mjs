// Run after the static build with node tests/gallery.mjs.
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";

const output = "output/playwright";
await mkdir(output, { recursive: true });
const browser = await chromium.launch();
const errors = [];
try {
  for (const width of [1440, 390]) {
    const mobile = width === 390;
    const page = await browser.newPage({
      viewport: { width, height: mobile ? 844 : 950 },
      hasTouch: mobile,
      isMobile: mobile,
    });
    page.setDefaultTimeout(5000);
    page.on("pageerror", error => errors.push(error.message));
    await page.route("**/*", route => {
      const url = new URL(route.request().url());
      if (url.origin !== "http://localhost") return route.abort();
      return route.fulfill({ path: "out" + (url.pathname === "/" ? "/index.html" : url.pathname) });
    });
    await page.goto("http://localhost/");
    await page.locator(".project-toolbar button").waitFor();
    await page.addStyleTag({ content: "html { scroll-behavior: auto !important; }" });
    await page.locator(".hero-art canvas, .blackhole-fallback").waitFor();
    await page.waitForTimeout(1000);
    await page.screenshot({ path: output + "/" + width + "-hero.png" });
    await page.locator(".primary-link").click();
    await page.waitForURL("**/#projects");
    const tiles = page.locator(".project-tile");
    const dialog = page.getByRole("dialog");
    const slider = dialog.getByRole("slider");
    const preview = tiles.first().locator("canvas");
    const pixels = canvas => canvas.evaluate(element => element.toDataURL());
    assert.equal(await tiles.count(), 4);
    await preview.scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);
    await page.locator(".project-toolbar button").click();
    await page.getByRole("button", { name: "Play project animations" }).waitFor();
    const still = await pixels(preview);
    await page.waitForTimeout(150);
    assert.ok(still === await pixels(preview), "Pause should freeze the artwork");
    await page.locator(".project-toolbar button").click();
    await page.waitForTimeout(750);
    assert.ok(still !== await pixels(preview), "Play should resume animation");
    for (const theme of ["dark", "light"]) {
      if (theme === "light") await page.locator(".theme-toggle").click();
      await page.locator("html." + theme).waitFor();
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      const shot = name => output + "/" + width + "-" + theme + "-" + name + ".png";
      await page.locator(".projects-grid").evaluate(grid => grid.scrollIntoView({ block: "start" }));
      await page.locator(".projects-grid").screenshot({ path: shot("grid") });
      await page.locator(".site-header").screenshot({ path: shot("header") });
      for (let i = 0; i < 4; i++) {
        const tile = tiles.nth(i);
        if (mobile) await tile.tap();
        else await tile.press("Enter");
        await dialog.waitFor();
        assert.equal(await dialog.locator("h2").textContent(), await tile.locator(".project-title").textContent());
        await slider.press("Home");
        await slider.press("ArrowRight");
        assert.equal(await slider.inputValue(), "1");
        await slider.press("End");
        const end = await slider.inputValue();
        const canvas = dialog.locator("canvas");
        if (mobile) await canvas.tap({ position: { x: 4, y: 40 } });
        else {
          const box = await canvas.boundingBox();
          await page.mouse.move(box.x + box.width - 5, box.y + 40);
          await page.mouse.down();
          await page.mouse.move(box.x + 5, box.y + 40, { steps: 6 });
          await page.mouse.up();
        }
        assert.notEqual(await slider.inputValue(), end);
        if (i === 1) await dialog.screenshot({ path: shot("detail") });
        if (mobile) await dialog.getByRole("button", { name: "Close project" }).tap();
        else await page.keyboard.press("Escape");
        await dialog.waitFor({ state: "hidden" });
        assert.ok(await tile.evaluate(el => el === document.activeElement), "Return focus after closing");
      }
      await page.locator("#contact").screenshot({ path: shot("contact") });
      await page.locator(".site-footer").screenshot({ path: shot("footer") });
    }
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.locator(".project-toolbar button").waitFor({ state: "hidden" });
    await tiles.first().press("Enter");
    await slider.press("Home");
    const canvas = dialog.locator("canvas");
    await page.waitForTimeout(150);
    const start = await pixels(canvas);
    await page.waitForTimeout(150);
    assert.ok(start === await pixels(canvas), "Reduced motion should stop autoplay");
    await slider.press("End");
    await page.waitForTimeout(100);
    assert.ok(start !== await pixels(canvas), "Manual controls should still work");
    await page.close();
    console.log("Passed at " + width + "px");
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
