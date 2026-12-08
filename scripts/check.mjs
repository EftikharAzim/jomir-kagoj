import assert from "node:assert/strict";
import { mkdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { launchChromium } from "./pdf.mjs";
import { serve } from "./serve.mjs";
import { lessons } from "./content.mjs";
import { branches } from "./mindmap.mjs";

const root = fileURLToPath(new URL("../", import.meta.url)).replace(/\/$/, "");
const review = join(root, ".review");
await mkdir(review, { recursive: true });
const lessonPaths = lessons.map(lesson => `lessons/${lesson.slug}/`);
const sections = ["", ...lessonPaths, "mindmap/", "glossary/", "downloads/", "documents/", "practice/", "pilot/"];
const widths = [320, 390, 1440];
const errors = [];
const browser = await launchChromium();

try {
  const server = await serve(root);
  try {
    const base = server.origin + "/public/";
    const visit = async (page, path) => {
      const result = await page.goto(base + path);
      assert.equal(result.status(), 200, path);
    };

    const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    desktop.on("pageerror", error => errors.push(error.message));
    for (const width of [640, 700, 768, 820, 1024, 1280]) {
      await desktop.setViewportSize({ width, height: 900 });
      await visit(desktop, "");
      assert.ok(await desktop.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Homepage overflows at ${width}px`);
    }
    for (const width of widths) {
      await desktop.setViewportSize({ width, height: 900 });
      for (const path of sections) {
        await visit(desktop, path);
        assert.equal(await desktop.locator("h1").count(), 1, path);
        assert.equal(await desktop.locator("html").getAttribute("lang"), "bn", path);
        const overflow = await desktop.evaluate(() => document.documentElement.scrollWidth > innerWidth);
        assert.equal(overflow, false, `${path} overflows at ${width}px`);
        if (width === 390 || width === 1440) {
          const name = path.split("/").filter(Boolean).pop() ?? "home";
          await desktop.screenshot({ path: join(review, `${name}-${width}.png`), fullPage: name !== "home" });
        }
        for (const href of await desktop.locator("a[href]").evaluateAll(anchors =>
          [...new Set(anchors.map(anchor => anchor.href))]
        )) {
          if (href.startsWith(base)) {
            assert.equal((await fetch(href, { method: "HEAD" })).status, 200, href);
          }
        }
      }
    }

    await desktop.goto(server.origin + "/.review/print-course.html");
    const brokenPrintLinks = await desktop.evaluate(() => {
      const ids = [...document.querySelectorAll("[id]")].map(element => element.id);
      const targets = [...document.querySelectorAll('a[href^="#"]')].map(link => link.hash.slice(1));
      return [...new Set(targets)].filter(target => ids.filter(id => id === target).length !== 1);
    });
    assert.deepEqual(brokenPrintLinks, [], "Each workbook link must have exactly one destination");
    assert.equal(await desktop.locator(".chapter-references").count(), lessons.length);
    assert.equal(await desktop.locator(".print-chapter .case-figure").count(), lessons.length);
    for (const lesson of lessons) {
      const example = lesson.sections.find(section => section.id === `example-${lesson.slug}`);
      assert.equal(await desktop.locator(`#print-${lesson.slug} #${example.id} li`).count(), 2);
      assert.equal(await desktop.locator(".print-answers").getByText(example.task.answer, { exact: true }).count(), 1);
    }
    await desktop.goto(server.origin + "/.review/khatian.html");
    assert.equal(await desktop.locator(".hero .record").count(), 1);
    await desktop.goto(server.origin + "/.review/map.html");
    assert.equal(await desktop.locator(".hero .map").count(), 1);
    await desktop.evaluate(() => localStorage.clear());
    await visit(desktop, "");
    await desktop.getByRole("link", { name: "প্রথম পাঠ শুরু করুন" }).click();
    await desktop.waitForURL("**/lessons/dag/index.html");
    const map = desktop.locator("#find-dag");
    const workedSlot = await desktop.locator("#worked-dag .parcel").evaluateAll(parcels =>
      parcels.findIndex(parcel => parcel.dataset.choice === "১০১"));
    const independentSlot = await map.locator(".parcel").evaluateAll(parcels =>
      parcels.findIndex(parcel => parcel.dataset.choice === "১০২"));
    assert.ok(workedSlot >= 0 && independentSlot >= 0 && workedSlot !== independentSlot);
    const wrongPlot = map.getByRole("button", { name: "দাগ ১০৩" });
    await wrongPlot.focus();
    await desktop.keyboard.press("Enter");
    assert.equal(await map.getByRole("status").getAttribute("data-state"), "retry");
    assert.equal(await wrongPlot.getAttribute("aria-pressed"), "true");
    await map.getByRole("button", { name: "দাগ ১০২" }).click();
    assert.equal(await map.getByRole("status").getAttribute("data-state"), "correct");
    assert.equal(await wrongPlot.getAttribute("aria-pressed"), "false");
    await desktop.reload();
    assert.equal(await map.getByRole("status").getAttribute("data-state"), "correct");
    assert.equal(await map.getByRole("button", { name: "দাগ ১০২" }).getAttribute("aria-pressed"), "true");
    await desktop.getByRole("link", { name: /পরের পাঠ/ }).click();
    await desktop.waitForURL("**/lessons/khatian/index.html");
    const record = desktop.locator("#read-khatian");
    const sample = desktop.locator(".lesson-section").filter({ has: record });
    assert.equal(await sample.getByRole("columnheader", {name: /৭ · এই খতিয়ানের অংশ/}).count(), 1);
    assert.equal(await sample.getByRole("cell", {name: "০.৫০০", exact: true}).count(), 1);
    await record.getByRole("textbox", { name: "খতিয়ান নম্বর" }).fill("৩৮");
    await record.getByRole("textbox", { name: "দাগ নম্বর" }).fill("102");
    const area = record.getByRole("textbox", { name: /জমির পরিমাণ/ });
    await area.fill("০.১৮");
    await record.getByRole("button", { name: "উত্তর মিলিয়ে দেখুন" }).click();
    assert.equal(await area.getAttribute("aria-invalid"), "true");
    assert.match(await record.getByRole("status").innerText(), /পুরো দাগের পরিমাণ/);
    await area.fill("০.০৯০০");
    await record.getByRole("button", { name: "উত্তর মিলিয়ে দেখুন" }).click();
    assert.equal(await record.getByRole("status").getAttribute("data-state"), "correct");
    assert.equal(await area.getAttribute("aria-invalid"), null);
    const issued = desktop.locator("#issued-column");
    await issued.locator('input[value="6"]').check();
    await issued.getByRole("button").click();
    assert.equal(await issued.getByRole("status").getAttribute("data-state"), "retry");
    await issued.locator('input[value="4"]').check();
    await issued.getByRole("button").click();
    assert.equal(await issued.getByRole("status").getAttribute("data-state"), "correct");
    const issuedArea = desktop.locator("#issued-area");
    await issuedArea.getByRole("textbox").fill("১৭০০");
    await issuedArea.getByRole("button").click();
    assert.equal(await issuedArea.getByRole("textbox").getAttribute("aria-invalid"), "true");
    await issuedArea.getByRole("textbox").fill("১৭");
    await issuedArea.getByRole("button").click();
    assert.equal(await issuedArea.getByRole("status").getAttribute("data-state"), "correct");
    await visit(desktop, "lessons/documents/");
    const term = desktop.locator('button[aria-controls="term-schedule"]');
    await term.press("Enter");
    assert.equal(await desktop.locator("#term-schedule a").isVisible(), true);
    await term.press("Enter");
    assert.equal(await desktop.locator("#term-schedule").isVisible(), false);
    await visit(desktop, "");
    assert.match(await desktop.locator("[data-resume]").getAttribute("href"), /lessons\/documents\/index.html$/);
    assert.equal(await desktop.locator("[data-due-review]").isVisible(), false);
    await desktop.clock.setFixedTime(new Date(Date.now() + 86_400_000));
    await desktop.reload();
    await desktop.locator("[data-due-review]").click();
    const reviewReceipt = desktop.locator("#receipt-review");
    await reviewReceipt.locator('[name="paid"]').fill("১১২");
    await reviewReceipt.locator('[name="current"]').fill("১০");
    await reviewReceipt.getByRole("button").click();
    assert.equal(await reviewReceipt.getByRole("status").getAttribute("data-state"), "correct");
    await visit(desktop, "");
    assert.equal(await desktop.locator("[data-due-review]").isVisible(), false);

    const phone = await browser.newPage({
      viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2,
    });
    phone.on("pageerror", error => errors.push(error.message));
    await visit(phone, "lessons/dag/");
    const phoneWords = phone.locator(".word-guide");
    await phoneWords.locator("summary").tap();
    assert.equal(await phoneWords.locator("dl").isVisible(), true);
    await phoneWords.locator("summary").tap();
    assert.equal(await phoneWords.locator("dl").isVisible(), false);
    await phone.locator("#worked-dag").getByRole("button", { name: "দাগ ১০১" }).tap();
    assert.equal(await phone.locator("#worked-dag").getByRole("status").getAttribute("data-state"), "correct");
    await visit(phone, "lessons/documents/");
    await phone.getByText("দাখিলা খুলুন", { exact: true }).tap();
    assert.equal(await phone.getByRole("region", { name: "দাখিলার নমুনা" }).isVisible(), true);
    for (const [id, wrong, right] of [
      ["which-paper", "deed", "receipt"],
      ["what-next", "receipt", "compare"],
    ]) {
      const exercise = phone.locator("#" + id);
      await exercise.locator(`input[value="${wrong}"]`).check();
      await exercise.getByRole("button").tap();
      assert.equal(await exercise.getByRole("status").getAttribute("data-state"), "retry");
      await exercise.locator(`input[value="${right}"]`).check();
      await exercise.getByRole("button").tap();
      assert.equal(await exercise.getByRole("status").getAttribute("data-state"), "correct");
    }

    await visit(phone, "lessons/land-measurement/");
    const scale = phone.locator("#land-scale");
    for (const [label, width, height] of [
      ["২ শতক · এক বাহু দ্বিগুণ", "20%", "10%"], ["৪ শতক · দুই বাহু দ্বিগুণ", "20%", "20%"],
      ["১২ শতক · চওড়া", "40%", "30%"], ["১২ শতক · লম্বা", "20%", "60%"], ["১ একর", "100%", "100%"],
    ]) {
      await scale.getByRole("combobox").selectOption({ label });
      assert.deepEqual(await scale.locator(".acre-grid").evaluate(grid =>
        ["--plot-width", "--plot-height"].map(key => grid.style.getPropertyValue(key))), [width, height]);
      if (label === "১২ শতক · লম্বা") assert.ok(await scale.locator(".same-area").count());
    }
    const measurement = phone.locator("#measure-area");
    const katha = phone.locator("#convert-katha-bigha");
    await katha.getByLabel("মোট কাঠা").fill("২২");
    await katha.getByLabel("মোট শতক").fill("৩৬.৩০");
    await katha.getByRole("button").tap();
    assert.equal(await katha.getByRole("status").getAttribute("data-state"), "retry");
    await katha.getByLabel("মোট শতক").fill("৩৬.৩৬");
    await katha.getByRole("button").tap();
    assert.equal(await katha.getByRole("status").getAttribute("data-state"), "correct");
    await measurement.getByRole("textbox", { name: "বর্গফুট" }).fill("৫,৩০০");
    await measurement.getByRole("textbox", { name: "শতক" }).fill("১২.১৬");
    await measurement.getByRole("button").tap();
    assert.equal(await measurement.getByRole("status").getAttribute("data-state"), "retry");
    await measurement.getByRole("textbox", { name: "শতক" }).fill("১২.১৭");
    await measurement.getByRole("button").tap();
    assert.equal(await measurement.getByRole("status").getAttribute("data-state"), "correct");

    await phone.locator(".lesson-contents summary").tap();
    await phone.locator('.lesson-contents a[href="#katha-bigha"]').tap();
    await katha.getByLabel("মোট কাঠা").fill("২০");
    await katha.getByLabel("মোট শতক").fill("");
    await visit(phone, "");
    const continueReading = phone.locator("[data-resume]");
    assert.ok((await continueReading.getAttribute("href")).endsWith("land-measurement/index.html#katha-bigha"));
    await Promise.all([phone.waitForURL("**/land-measurement/index.html#katha-bigha"), continueReading.tap()]);
    assert.equal(await katha.getByLabel("মোট কাঠা").inputValue(), "২০");
    assert.equal(await katha.getByLabel("মোট শতক").inputValue(), "");
    assert.equal(await katha.getByRole("status").innerText(), "");
    await katha.getByLabel("মোট কাঠা").fill("২২");
    await katha.getByLabel("মোট শতক").fill("৩৬.৩৬");
    await katha.getByRole("button").tap();
    await phone.reload();
    assert.equal(await katha.getByRole("status").getAttribute("data-state"), "correct");

    await visit(phone, "glossary/");
    const search = phone.getByRole("searchbox", { name: "শব্দ খুঁজুন" });
    await search.fill("তফসি");
    assert.deepEqual(await phone.locator(".word-definitions dt:visible").allTextContents(), ["তফসিল"]);
    await search.fill("abcdef");
    assert.equal(await phone.locator(".word-definitions dt:visible").count(), 0);
    assert.match(await phone.getByRole("status").innerText(), /পাওয়া যায়নি/);
    await phone.getByRole("button", { name: "সব শব্দ দেখুন" }).tap();
    assert.equal(await phone.locator(".word-definitions dt:visible").count(), await phone.locator(".word-definitions dt").count());

    await visit(phone, "lessons/survey-records/");
    const boundary = phone.locator(".pond-figure");
    for (const mode of ["no-preference", "reduce"]) {
      await phone.emulateMedia({ reducedMotion: mode });
      await boundary.getByRole("button", { name: "পশ্চিমের রাস্তা মেলান" }).tap();
      assert.equal(await boundary.locator("[data-edge=road]").getAttribute("aria-pressed"), "true");
      const strips = boundary.locator(".pond-selected");
      assert.equal(await strips.count(), 6);
      assert.equal(await strips.first().evaluate(el => getComputedStyle(el, "::after").animationName), mode === "reduce" ? "none" : "trace-west");
      await boundary.getByRole("button", { name: "উত্তরের পুকুর মেলান" }).press("Enter");
      assert.equal(await boundary.locator("[data-edge=road]").getAttribute("aria-pressed"), "false");
      const tops = boundary.locator(".pond-selected:first-of-type");
      assert.deepEqual(await tops.evaluateAll(els => els.map(el => getComputedStyle(el, "::after").borderTopStyle)), ["solid", "dashed"]);
      await boundary.getByRole("button", { name: "উত্তরের পুকুর মেলান" }).tap();
      assert.equal(await boundary.getAttribute("data-edge"), "");
    }
    await phone.emulateMedia({ reducedMotion: "no-preference" });

    for (const [path, id, wrong, right] of [
      ["survey-records", "follow-survey-index", "first", "both"],
      ["certified-copies", "missing-record", "absent", "check-office"],
      ["mutation", "respond-to-mutation-order", "pay", "reply"],
      ["identify-heirs", "heirs-at-death", "today", "first"],
      ["inheritance-shares", "two-death-shares", "second-only", "both"],
      ["family-partition", "partition-east-offer", "arithmetic", "partition"],
      ["deed-chain", "chain-gap", "area-only", "links"],
      ["seller-authority", "agent-scope", "sale", "limited"],
      ["prior-claims", "mortgage-release", "installment", "lender"],
      ["site-and-access", "path-vs-permission", "same-right", "document"],
      ["bayna-to-handover", "two-bayna-clocks", "signed", "registered"],
      ["record-disputes", "record-dispute-route", "name", "copies"],
      ["possession-disputes", "possession-pending-case", "parallel", "record"],
      ["preemption", "preemption-evidence", "family", "dates"],
      ["special-land", "acquisition-plot-part", "area", "plan"],
    ]) {
      await visit(phone, `lessons/${path}/`);
      const exercise = phone.locator("#" + id);
      await exercise.locator(`input[value="${wrong}"]`).check();
      await exercise.getByRole("button").tap();
      assert.equal(await exercise.getByRole("status").getAttribute("data-state"), "retry");
      await exercise.locator(`input[value="${right}"]`).check();
      await exercise.getByRole("button").tap();
      assert.equal(await exercise.getByRole("status").getAttribute("data-state"), "correct");
      const written = phone.locator(".written-exercise").first();
      await written.getByText("উত্তরের নমুনা দেখুন", { exact: true }).tap();
      assert.equal(await written.locator("details[open] p").isVisible(), true);
    }

    await visit(phone, "");
    await phone.getByRole("link", { name: "বিষয়মানচিত্র", exact: true }).tap();
    await phone.waitForURL("**/mindmap/index.html");
    const lastBranch = phone.locator(".mindmap-branch").last();
    await lastBranch.locator("summary").tap();
    await lastBranch.getByRole("link", { name: /চরশিমুল/ }).tap();
    await phone.waitForURL("**/lessons/final-case/index.html");
    const report = phone.locator(".written-exercise").filter({ has: phone.locator(".case-rubric") });
    const capstoneAnswer = report.locator("details > p");
    assert.equal(await capstoneAnswer.isVisible(), false);
    await phone.locator(".case-rubric summary").tap();
    assert.equal(await phone.locator(".case-rubric li:visible").count(), 5);
    assert.equal(await capstoneAnswer.isVisible(), false);
    await report.getByText("উত্তরের নমুনা দেখুন", { exact: true }).tap();
    assert.equal(await capstoneAnswer.isVisible(), true);

    await visit(phone, "downloads/");
    const links = phone.locator("a[download]");
    assert.equal(await links.count(), 2);
    for (const link of await links.all()) {
      const [download] = await Promise.all([phone.waitForEvent("download"), link.tap()]);
      assert.equal(await download.failure(), null);
      const content = await readFile(await download.path());
      assert.equal(content.subarray(0, 5).toString(), "%PDF-");
      assert.match(download.suggestedFilename(), /^jomir-kagoj-(course|cheatsheet)\.pdf$/);
    }

    const textOnly = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
    await visit(textOnly, "lessons/khatian/");
    assert.equal(await textOnly.locator(".reading img").evaluateAll(images => images.length === 2 && images.every(img => img.naturalWidth)), true);
    assert.equal(await textOnly.locator(".lede a[data-term]").count(), 2);
    await textOnly.locator('a[href$="documents/index.html#khatian"]').click();
    await textOnly.waitForURL("**/documents/index.html#khatian");
    const crops = textOnly.locator(".paper-crop");
    assert.equal(await crops.count(), 4);
    assert.equal(await crops.evaluateAll(images => images.every(image => image.naturalWidth > 0)), true);
    for (const panel of await textOnly.locator(".reading details").all()) {
      assert.equal(await panel.locator("p").isVisible(), false);
      await panel.locator("summary").press("Enter");
      assert.equal(await panel.locator("p").isVisible(), true);
    }
    for (const lesson of lessons) {
      const path = `lessons/${lesson.slug}/`;
      await visit(textOnly, path);
      const answer = textOnly.locator(`#example-${lesson.slug} .written-exercise details`);
      assert.equal(await answer.locator("p").isVisible(), false, path);
      await answer.locator("summary").press("Enter");
      assert.equal(await answer.locator("p").isVisible(), true, path);
      const words = textOnly.locator(".word-guide");
      const contents = textOnly.locator(".lesson-contents");
      await contents.locator("summary").press("Enter");
      for (const link of await contents.locator("a").all()) {
        const target = await link.getAttribute("href");
        assert.equal(await textOnly.locator(target).count(), 1, path + target);
      }
      const diagram = textOnly.locator(`#example-${lesson.slug} .case-figure`);
      assert.equal(await diagram.locator("figcaption").isVisible(), true, path);
      for (const img of await diagram.locator("img").all()) {
        assert.ok(await img.evaluate(el => el.naturalWidth > 0 && !!el.alt), path);
      }
      assert.equal(await words.count(), 1, path);
      assert.equal(await words.locator("dl").isVisible(), false, path);
      await words.locator("summary").press("Enter");
      assert.equal(await words.locator("dl").isVisible(), true, path);
      if (lesson.sections.some(section => section.quiz)) {
        const fallback = textOnly.locator(".static-answer").first();
        await fallback.getByText("লেখায় অনুশীলন করুন", { exact: true }).click();
        await fallback.getByText("উত্তর দেখুন", { exact: true }).click();
        assert.equal(await fallback.locator("details[open] > p").isVisible(), true, path);
      } else {
        const guide = textOnly.locator(".written-exercise details").filter({ hasText: "উত্তরের নমুনা দেখুন" }).first();
        assert.equal(await guide.locator("p").isVisible(), false, path);
        await guide.locator("summary").press("Enter");
        assert.equal(await guide.locator("p").isVisible(), true, path);
      }
    }

    await visit(textOnly, "mindmap/");
    const topics = textOnly.locator(".mindmap-branch");
    assert.equal(await topics.count(), branches.length);
    for (const topic of await topics.all()) {
      assert.equal(await topic.locator("a").first().isVisible(), false);
      await topic.locator("summary").press("Enter");
      assert.equal(await topic.locator("a").first().isVisible(), true);
    }
    assert.equal(await textOnly.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    const linkedSlugs = await topics.locator("a").evaluateAll(anchors =>
      [...new Set(anchors.map(anchor => new URL(anchor.href).pathname.split("/").at(-2)))].sort());
    assert.deepEqual(linkedSlugs, lessons.map(lesson => lesson.slug).sort());

    await visit(textOnly, "lessons/dag/");
    await textOnly.locator(".word-guide summary").click();
    await textOnly.getByRole("link", { name: "আরও শব্দ ও উদাহরণ দেখুন" }).click();
    await textOnly.waitForURL("**/glossary/index.html#mouza");
    assert.match(await textOnly.locator("#mouza dt").innerText(), /মৌজা/);
    await textOnly.getByRole("navigation", { name: "শব্দের বিভাগ" })
      .getByRole("link", { name: "জরিপ, নামজারি ও কর" }).click();
    await textOnly.waitForURL("**/glossary/index.html#at-the-office");
    assert.equal(await textOnly.locator("#dcr dd").isVisible(), true);

    await desktop.goto(pathToFileURL(join(root, "public", "index.html")).href);
    await desktop.getByRole("link", { name: "প্রথম পাঠ শুরু করুন" }).click();
    await desktop.locator("#worked-dag").getByRole("button", { name: "দাগ ১০১" }).click();
    assert.equal(await desktop.locator("#worked-dag").getByRole("status").getAttribute("data-state"), "correct");
    await desktop.getByRole("link", { name: "বিষয়মানচিত্র", exact: true }).click();
    await desktop.locator(".mindmap-branch summary").first().press("Enter");
    await desktop.locator(".mindmap-branch").first().getByRole("link", { name: /১\./ }).first().click();
    await desktop.waitForURL("**/lessons/dag/index.html");
    assert.deepEqual(errors, []);
    await Promise.all([desktop.close(), phone.close(), textOnly.close()]);
  } finally {
    await server.close();
  }
} finally {
  await browser.close();
}
console.log("Passed layout, links, touch and keyboard, feedback, direct-file use, text fallback, and both PDF downloads.");
