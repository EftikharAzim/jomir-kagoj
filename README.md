# জমির কাগজ বুঝি

Twenty lessons on Bangladeshi land papers, in plain Bangla. The first ten cover maps, records, measurement, mutation, and family land. Lessons 11–15 follow a buyer through the deed chain, the seller’s authority, third-party claims, boundaries, and handover. Lessons 16–19 cover record disputes, possession, pre-emption, government claims, acquisition and land use. Lesson 20 asks for an independent review of a new file. Worked cases are fictional. Exercises include reading official documents and trying an official lookup.

[Open the published course](https://eftikharazim.github.io/jomir-kagoj/). The [phone and beginner pilot sheet](PILOT.md) has the observation prompts and space for results.

Open the [mind map](public/mindmap/index.html) to jump to a lesson or see related topics for further study. Every lesson has a short word guide. The [downloads](public/downloads/index.html) include the full course with the mind map and glossary, and a one-page A4 review sheet.

## Open or rebuild

The [document-reading exercises](public/documents/index.html) use selected fields from a filled mutation khatian and a land-tax receipt, the Bheramara Sub-Registry Office’s completed teaching example, and pages 10–11 of a published High Court judgment. The same readings appear in the course PDF. The two private-party records come from separate files. Only cropped raster images of the teaching fields are distributed.

Open [the course homepage](public/index.html) in a browser. For HTTP preview, run:

    npm ci
    npm run build
    npm run preview

The site preview is at <http://127.0.0.1:4176/public/>. The two homepage mockups are at <http://127.0.0.1:4176/.review/>. The generated site works without Node. Rebuilding and running "npm run check" require Node and Chrome. For Playwright's bundled browser, install Chromium with "npx playwright install chromium" and set "JOMIR_BUNDLED_CHROMIUM=1" for the build and checks.

The starter lessons live in "scripts/content.mjs". Later lessons live in the records, inheritance, purchase, and dispute lesson modules. The shared web and print mind map lives in "scripts/mindmap.mjs". "npm run build" updates the website and both downloads in "public/". The PDF renderer embeds Noto Sans Bengali from the font file and license in "assets/". The website uses system fonts.

## Solo study

Start with lesson 1. After lesson 2, use the [solo khatian check](public/pilot/index.html). Write down the plot, area and evidence before opening the answer. Record any hint you used. The homepage remembers the last opened lesson in browser storage. After the first three lessons have been opened, the second receipt becomes a homepage review on a later calendar day. It is also available at any time from lesson 3. Device storage contains lesson identifiers and review state. Its availability depends on the browser, especially for local files.

The [practice page](public/practice/index.html) pairs that receipt with a page-cited reading of the Bogura case. The second receipt is an independently cropped Form 1077 from the land-tax service, dated 15 July 2025. Original PDF SHA-256: `be77c324da7479a8b0f471030d223fbea32ea19053b0ae350e4a7f7cdce7b0d3`.

The [whole-book review](BOOK-AUDIT.md) records the legal and document corrections, repeated exercises, a lesson-by-lesson coverage table and a route to advanced practice. The [earlier content review](COURSE-REVIEW.md) contains additional source notes.

## If a wider public pilot is arranged later

1. Compare the two workbook homepages with beginner readers. Ask what the site teaches, where they would start, and which layout they prefer. Use the map preview if they work equally well.
2. Have a practitioner who handles Bangladesh land records check the fictional papers and explanations. Lesson 2 reproduces selected teaching fields from government Form 5462. The source link appears under the lesson.
3. After practitioner review, publish only "public/" as the GitHub Pages artifact in a separate public repository. Rebuild with "COURSE_URL" set to the intended Pages URL before uploading so each PDF links to the current edition. Open the homepage and each deep link from the deployed URL.
4. Open that URL inside Messenger and WhatsApp on an Android phone. Check rendering, back navigation, and both downloads. Reopen downloaded copies offline. Inspect every PDF page after regenerating it and print the one-page cheatsheet in grayscale.
5. Watch five first-time learners on their own phones. Aim for four to start and identify the plot on a fresh map without coaching. Record the unhighlighted khatian task and the two document questions separately. Ask readers to find and use the cheatsheet. Fix recurring obstacles before wider sharing.

Use roughly 16 weeks to pace personal study, with time for repeat cases where needed. Have a Bangladesh land lawyer review procedural and legal lessons before publication. Publish new lessons and both regenerated PDFs together.

For the personal practice track, write an independent one-page review for each unfamiliar case. Name the parcel, trace and cite the seller's claim, identify the missing evidence, and say what would change your decision before paying. Track the decisions you got wrong and redo fresh cases after feedback. Follow simulated files with supervised work on redacted real records. Get a surveyor’s feedback on the site investigation and a Bangladesh land lawyer’s feedback on the rights and documents. Keep the source record, learner answer, and reviewer feedback separate so you can see which skills you have demonstrated.
