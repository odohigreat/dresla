const { chromium } = require("playwright");
(async () => {
  const browser = await chromium.launch(),
    p = await browser.newPage();
  try {
    p.on("pageerror", (e) => console.log(e.message));
    for (let route of ["", "men", "women"]) {
      await p.goto("http://localhost:3217/" + route);
      await p.waitForTimeout(900);
      for (let width of [
        320, 375, 390, 430, 768, 1024, 1280, 1440, 1728, 1920, 2560,
      ]) {
        await p.setViewportSize({ width, height: width < 500 ? 844 : 900 });
        await p.waitForTimeout(400);
        if (
          await p.evaluate(
            () => document.documentElement.scrollWidth > innerWidth,
          )
        )
          console.log("overflow", width, route);
        await p.screenshot({ path: "/tmp/" + route + width + ".png" });
      }
    }
    p.setDefaultTimeout(3500);
    await p.getByLabel("Lock Ivory wide trousers").click();
    await p.getByText("Side", { exact: true }).click();
    await p.getByLabel("Save look", { exact: true }).click();
    await p.getByLabel("Next look").click();
    await p.reload();
    await p
      .locator(
        'button[aria-label="Lock Ivory wide trousers"][aria-pressed=true]',
      )
      .waitFor();
    await p.setViewportSize({ width: 390, height: 844 });
    await p.getByText("Customise", { exact: true }).click();
    await p.keyboard.press("Escape");
    await p.getByLabel("Search", { exact: true }).click();
    await p.getByRole("textbox").fill("linen trousers");
    await p.locator("dialog article").first().waitFor();
    await p.keyboard.press("Escape");
    await p.getByLabel("Saved looks 1").waitFor({ timeout: 2500 });
    console.log(
      p.url(),
      await p.evaluate(
        () => performance.getEntriesByType("navigation")[0].duration,
      ),
    );
  } finally {
    await browser.close();
  }
})();
