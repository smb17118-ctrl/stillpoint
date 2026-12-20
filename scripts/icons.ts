import { chromium } from "playwright";
import { brand } from "../apps/web/ui.ts";

const browser = await chromium.launch();
try {
  for (const n of [16, 32, 48, 128, 192, 512]) {
    const page = await browser.newPage({ viewport: { width: n, height: n } });
    await page.setContent(`<style>body{margin:0}svg{width:100%;height:100%}</style>${brand()}`);
    await page.screenshot({
      path: `apps/${n > 128 ? "web" : "extension"}/mark${n}.png`,
      omitBackground: true,
    });
    await page.close();
  }
} finally {
  await browser.close();
}
