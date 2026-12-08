import { chromium } from "playwright";
import { join } from "node:path";
import { serve } from "./serve.mjs";

export function launchChromium() {
  return chromium.launch(process.env.JOMIR_BUNDLED_CHROMIUM ? {} : { channel: "chrome" });
}

export async function renderPdfs(root, destination) {
  const browser = await launchChromium();
  try {
    const server = await serve(root);
    try {
      const page = await browser.newPage();
      for (const [source, output] of [
        ["print-course.html", "jomir-kagoj-course.pdf"],
        ["print-cheatsheet.html", "jomir-kagoj-cheatsheet.pdf"],
      ]) {
        await page.goto(`${server.origin}/.review/${source}`);
        await page.emulateMedia({ media: "print" });
        const fontLoaded = await page.evaluate(async () => {
          const fontFaces = await document.fonts.load('16px "Course Bengali"', "খতিয়ান দাগ");
          await document.fonts.ready;
          return fontFaces.some(face => face.status === "loaded");
        });
        if (!fontLoaded) throw new Error("The embedded Bangla font failed to load");

        await page.pdf({
          path: join(destination, output),
          format: "A4",
          preferCSSPageSize: true,
          printBackground: false,
          outline: true,
          tagged: true,
        });
      }
    } finally {
      await server.close();
    }
  } finally {
    await browser.close();
  }
}
