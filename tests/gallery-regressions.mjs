import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 400 },
    hasTouch: true,
    reducedMotion: "reduce",
  });
  await page.route("http://localhost/**", route => {
    const path = new URL(route.request().url()).pathname;
    return route.fulfill({ path: "out" + (path === "/" ? "/index.html" : path) });
  });
  await page.goto("http://localhost/#projects");
  const tile = page.locator(".project-tile").nth(1);
  await tile.hover();
  await page.waitForTimeout(300);
  const opaquePixels = await tile.evaluate(button => {
    const canvas = button.querySelector("canvas");
    const { data } = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height);
    const base = getComputedStyle(button).getPropertyValue("--drawing").trim();

    const rgb = parseInt(base.slice(1), 16);
    let count = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i+3] === 255 && (data[i] << 16 | data[i+1] << 8 | data[i+2]) === rgb) count++;
    }
    return count;
  });
  await tile.press("Enter");
  const dialog = page.locator("dialog");
  await dialog.waitFor();
  const slider = dialog.getByRole("slider");
  const before = await slider.inputValue();
  const bounds = await dialog.locator("canvas").boundingBox();
  const cdp = await page.context().newCDPSession(page);
  const touch = (type, dy) => cdp.send("Input.dispatchTouchEvent", {
    type, touchPoints: type === "touchEnd" ? [] : [{ x: bounds.x + bounds.width * .9, y: bounds.y + 145 - dy }],
  });
  await touch("touchStart", 0);
  for (const dy of [4, 25, 55, 100]) await touch("touchMove", dy);
  await touch("touchEnd");
  await page.waitForTimeout(300);
  const after = await slider.inputValue();
  const scrolled = await dialog.evaluate(el => [el, ...el.querySelectorAll("*")].some(node => node.scrollTop > 0));
  const close = await dialog.locator(".project-close").boundingBox();

  assert.ok(scrolled);
  assert.equal(after, before, "Vertical scrolling must preserve the control");
  assert.ok(close.y >= 0, "Close should remain visible");
  assert.equal(opaquePixels, 0, "Canvas should not mask the hovered background");
  await dialog.locator(".project-close").tap();
  await dialog.waitFor({ state: "hidden" });
  console.log("Gallery regressions passed");
} finally {
  await browser.close();
}
