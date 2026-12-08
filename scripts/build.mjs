import { copyFile, mkdir, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { courseSections, edition, khatian, lessons, mapFigure, sources, title } from "./content.mjs";
import { chapterFigure } from "./chapter-figures.mjs";
import { lessonWords, wordGroups, wordSources } from "./glossary.mjs";
import { branches, mindmapTitle } from "./mindmap.mjs";
import { readings } from "./document-readings.mjs";
import { deedPriceAnswer, deedPricePractice, documentLanguage, languageTitle } from "./document-language.mjs";
import { caseAnswer, caseFile, caseTitle, deedDateAnswer, plotColumn, recordedArea, receiptReview, soloTitle, soloTask, soloAnswer } from "./practice-readings.mjs";

const root = fileURLToPath(new URL("../", import.meta.url)).replace(/\/$/, "");
const site = join(root, "public");
const review = join(root, ".review");
const downloads = join(site, "downloads");
const bengali = new Intl.NumberFormat("bn-BD", { maximumFractionDigits: 1 });
const lessonCount = bengali.format(lessons.length);
const lessonsBySlug = new Map(lessons.map(lesson => [lesson.slug, lesson]));
const glossaryWords = new Map(wordGroups.flatMap(group => group.words).map(word => [word.id, word]));
const courseUrl = process.env.COURSE_URL
  ? new URL(process.env.COURSE_URL).href
  : "";

const files = [
  ["পুরো কোর্সের PDF", "jomir-kagoj-course.pdf", `এই সংস্করণের ${lessonCount}টি পাঠ, বিষয়মানচিত্র, নমুনা কাগজ, অনুশীলন ও উত্তর।`],
  ["এক পাতায় দরকারি কথা", "jomir-kagoj-cheatsheet.pdf", "দাগ, খতিয়ান, ওয়ারিশি জমি আর কেনার আগে কী মিলাবেন, এক পাতায় দেখে নিন।"],
];

function escape(value) {
  return String(value).replace(/[&<>"']/g, character =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]
  );
}

function page({ name, prefix, main, bodyClass, current, script = false, description }) {
  const home = prefix + "index.html";
  return `<!doctype html>
<html lang="bn">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f7f4eb">
  <meta name="description" content="${escape(description)}">
  <title>${name ? `${escape(name)} | ` : ""}${title}</title>
  <link rel="stylesheet" href="${prefix}styles.css">
  ${script ? `<script defer src="${prefix}lesson.js"></script>` : ""}
</head>
<body>
  <a class="skip button" href="#main">মূল বিষয়বস্তুতে যান</a>
  <header class="site-header"><div class="wrap">
    <a class="brand" href="${home}"><span class="brand-mark" aria-hidden="true"><span></span><span></span><span></span><span></span></span>${title}</a>
    <nav class="site-nav" aria-label="সাইটের পাতা">
      <a href="${prefix}mindmap/index.html"${current === "mindmap" ? ' aria-current="page"' : ""}>বিষয়মানচিত্র</a>
      <a href="${prefix}glossary/index.html"${current === "glossary" ? ' aria-current="page"' : ""}>শব্দের মানে</a>
      <a href="${prefix}downloads/index.html"${current === "downloads" ? ' aria-current="page"' : ""}>PDF ডাউনলোড</a>
    </nav>
  </div></header>
  <main id="main" class="wrap ${bodyClass}">${main}</main>
  <footer class="site-footer"><div class="wrap">
    <span>${title}</span><a href="${prefix}documents/index.html">বাস্তব কাগজ পড়ুন</a>
  </div></footer>
</body>
</html>
`;
}

function homePage(prefix = "", showRecord = false) {
  const first = `${prefix}lessons/${lessons[0].slug}/index.html`;
  const visual = showRecord
    ? `<div class="exhibit">${khatian({ marked: true })}</div>`
    : mapFigure({ featured: "১০১", home: true });
  return page({
    prefix, bodyClass: "home", script: true,
    description: "দাগ নম্বর, খতিয়ান, জমির মাপ, জরিপ, নামজারি, ওয়ারিশি জমি ও জমি কেনা নিয়ে বাংলায় অনুশীলন।",
    main: `<section class="hero" aria-labelledby="home-title">
      <div class="hero-copy"><h1 id="home-title">${title}</h1>
        <p>নকশায় জমি খুঁজুন। খতিয়ান পড়ুন, মাপ মিলিয়ে দেখুন, ওয়ারিশি জমির হিস্যা বুঝুন।</p>
        <div class="hero-links">
          <a class="button" data-resume href="${first}">প্রথম পাঠ শুরু করুন</a>
          <a data-due-review href="${prefix}practice/index.html#receipt" hidden>নতুন দাখিলা দিয়ে ঝালাই করুন</a>
          <a href="#lessons">পাঠ বেছে নিন</a>
          <a href="${prefix}documents/index.html">বাস্তব কাগজ পড়ুন</a>
        </div>
      </div>
      ${visual}
    </section>
    <section class="home-lessons" id="lessons" aria-labelledby="lessons-title">
      <div class="section-heading"><h2 id="lessons-title">পাঠগুলো</h2></div>
      ${courseSections.map(section => lessonGroup(section.title, section.lessons, prefix)).join("")}
    </section>
    <section class="download-panel" aria-labelledby="download-title">
      <div><h2 id="download-title">পাঠগুলো সঙ্গে রাখুন</h2><p>পুরো কোর্স অথবা এক পাতার সারাংশ নামিয়ে রাখুন।</p></div>
      <a class="button secondary" href="${prefix}downloads/index.html">PDF ডাউনলোড</a>
    </section>`,
  });
}

function lessonGroup(label, group, prefix) {
  return `<section class="lesson-group">
    <h3>${label}</h3>
    <ol class="lesson-list">
      ${group.map(lesson => `<li><a data-lesson-link="${lesson.slug}" href="${prefix}lessons/${lesson.slug}/index.html">
        <span class="number" aria-hidden="true">${lesson.number}</span>
        <strong>${lesson.title}</strong><span class="synopsis">${lesson.synopsis}</span>
        <span class="duration">মূল পাঠ ${lesson.duration}</span>
      </a></li>`).join("")}
    </ol>
  </section>`;
}

function branchLinks(branch, print = false) {
  return `<ul class="branch-links">${branch.lessons.map(slug => {
    const lesson = lessonsBySlug.get(slug);
    const href = print ? `#print-${slug}` : `../lessons/${slug}/index.html`;
    return `<li><a href="${href}"><span>${lesson.number}.</span> ${escape(lesson.title)}</a></li>`;
  }).join("")}</ul>`;
}

function mindmapPage() {
  return page({
    name: mindmapTitle, prefix: "../", bodyClass: "lesson mindmap", current: "mindmap",
    description: "জমি চেনা থেকে স্বত্ব, কেনা, সরকারি জমি ও বিরোধ পর্যন্ত বিষয়গুলোর মানচিত্র।",
    main: `<div class="breadcrumb"><a href="../index.html#lessons">সব পাঠ</a></div>
    <h1>${mindmapTitle}</h1>
    <p class="lede">একটি শাখা খুলে সম্পর্কিত পাঠে যান। প্রতিটি শাখায় পরের ধাপে কী পড়া যায়, তাও দেখুন।</p>
    <div class="mindmap-tree">
      <div class="mindmap-root">বাংলাদেশের জায়গা-জমি</div>
      <ul class="mindmap-branches">${branches.map(branch => `<li><details class="mindmap-branch">
        <summary><strong>${branch.title}</strong><span>${branch.note}</span></summary>
        ${branchLinks(branch)}
        <p class="mindmap-further"><strong>পরে আরও পড়ুন</strong> ${branch.further}</p>
      </details></li>`).join("")}</ul>
    </div>`,
  });
}

function attributes(quiz) {
  return `id="${quiz.id}" class="practice" data-exercise="${quiz.kind}" data-expected="${escape(quiz.expected ?? "")}" data-hint="${escape(quiz.hint ?? "")}" data-answer="${escape(quiz.answer)}" hidden`;
}

function choiceList(quiz, print = false) {
  return quiz.options.map(option => print
    ? `<li>${option.text}</li>`
    : `<label class="option"><input type="radio" name="answer" value="${option.value}" required>${option.text}</label>`
  ).join("");
}

function exercise(quiz) {
  const feedback = '<p class="feedback" role="status" aria-live="polite" aria-atomic="true"></p>';
  if (quiz.kind === "map") {
    return `<div ${attributes(quiz)}>
      <h3>${quiz.prompt}</h3>${mapFigure({ ...quiz.map, clickable: true })}${feedback}
    </div>
    <noscript>${mapFigure(quiz.map)}</noscript>`;
  }
  const inputs = quiz.kind === "choices" ? choiceList(quiz) : quiz.fields.map(field => `
    <label class="field">${field.label}
      <input name="${field.name}" type="text" inputmode="${field.expected.includes(".") ? "decimal" : "numeric"}"
        autocomplete="off" required data-expected="${field.expected}" data-hint="${escape(field.hint)}">
    </label>`).join("");
  return `<form ${attributes(quiz)}>
    <fieldset><legend>${quiz.prompt}</legend>${inputs}</fieldset>
    <button class="button" type="submit">উত্তর মিলিয়ে দেখুন</button>${feedback}
  </form>`;
}

function textExercise(quiz) {
  const options = quiz.kind === "choices" ? `<ol>${choiceList(quiz, true)}</ol>` : "";
  return `<details class="static-answer">
    <summary>লেখায় অনুশীলন করুন</summary>
    <p>${quiz.alternative ?? quiz.prompt}</p>${options}
    <details><summary>উত্তর দেখুন</summary><p>${quiz.answer}</p></details>
  </details>`;
}

function paperExercise(quiz) {
  const options = quiz.kind === "choices" ? `<ol>${choiceList(quiz, true)}</ol>` : "";
  const map = quiz.kind === "map" ? mapFigure(quiz.map) : "";
  const write = quiz.kind === "fields" ? `<div class="paper-fields">${quiz.fields.map(field =>
    `<span>${field.label} <span class="paper-line" aria-hidden="true"></span></span>`
  ).join("")}</div>` : "";
  return `<div class="paper-exercise"><p><strong>${quiz.prompt.replace("চাপুন", "দেখান")}</strong></p>${map}${options}${write}</div>`;
}

function writtenExercise(task, print) {
  return `<div class="written-exercise">
    <p><strong>নিজের ভাষায় লিখুন।</strong> ${task.prompt}</p>
    ${task.checks ? print ? `<p class="case-checks">${task.checkSummary}</p>` : `<details class="case-rubric">
      <summary>নিজের প্রতিবেদন যাচাইয়ের মানদণ্ড</summary>
      <ol class="task-list">${task.checks.map(check => `<li>${check}</li>`).join("")}</ol>
    </details>` : ""}
    ${print ? (task.answerId ? `<a href="#${task.answerId}">উত্তর মিলিয়ে নিন</a>` : "") : `<details><summary>উত্তরের নমুনা দেখুন</summary><p>${task.answer}</p></details>`}
  </div>`;
}

function sectionId(section, index) {
  return section.id || (section.quiz ? "topic-" + section.quiz.id : "part-" + (index + 1));
}

function lessonSections(lesson, print = false) {
  return lesson.sections.map((section, index) => {
    const intro = (print ? section.printText : "") ?? "";
    const text = intro || section.text;
    const visual = (print ? section.printVisual : "") || section.visual || "";
    const id = print ? section.id : sectionId(section, index);
    return `<section${id ? ` id="${escape(id)}"` : ""} class="lesson-section stack${!print && text && visual && !section.quiz ? " lesson-section--paired" : ""}">
      <h2>${section.title}</h2>${text ? `<p>${text}</p>` : ""}
      ${visual ? `<div class="lesson-visual">${visual}</div>` : ""}
      ${section.id === `example-${lesson.slug}` ? chapterFigure(lesson.slug, print) : ""}
      ${section.quiz
        ? print ? paperExercise(section.quiz) : exercise(section.quiz) + textExercise(section.quiz)
        : ""}
      ${section.task ? writtenExercise(section.task, print) : ""}
    </section>`;
  }).join("").replace(/^[ \t]+$/gm, "");
}

function citations(items) {
  return `<ul>${items.map(({ name, url }) => `<li><a href="${url}">${name}</a></li>`).join("")}</ul>`;
}

function definitions(words, { examples = true, anchors = false } = {}) {
  return `<dl class="word-definitions">
    ${words.map(word => `<div${anchors ? ` id="${word.id}"` : ""}>
      <dt>${escape(word.term)}</dt><dd>${escape(word.meaning)}
        ${examples ? `<p class="word-example"><strong>উদাহরণ</strong> ${escape(word.example)}</p>` : ""}
      </dd>
    </div>`).join("")}
  </dl>`;
}

function lessonWordGuide(slug) {
  const ids = lessonWords[slug];
  if (!ids) return "";
  return `<details class="word-guide">
    <summary>এই পাঠের শব্দ</summary>
    ${definitions(ids.map(id => glossaryWords.get(id)), { examples: false })}
    <a href="../../glossary/index.html#${ids[0]}">আরও শব্দ ও উদাহরণ দেখুন</a>
  </details>`;
}

function glossaryPage() {
  return page({
    name: "জমির শব্দের মানে", prefix: "../", bodyClass: "lesson glossary", current: "glossary", script: true,
    description: "জমির নকশা, খতিয়ান, নামজারি ও ওয়ারিশি জমির দরকারি শব্দ সহজ বাংলায়।",
    main: `<div class="breadcrumb"><a href="../index.html#lessons">সব পাঠ</a></div>
    <h1>জমির শব্দের মানে</h1>
    <p class="lede">যে কাগজ বা কাজটিতে আটকে গেছেন, সেই অংশটি খুলুন। প্রতিটি শব্দের পাশে পাঠের একটি উদাহরণ আছে।</p>
    <div class="glossary-search" hidden><label for="word-search">শব্দ খুঁজুন</label>
      <input type="search" id="word-search" placeholder="যেমন তফসিল" autocomplete="off">
      <button type="button" hidden>সব শব্দ দেখুন</button><p role="status"></p></div>
    <nav class="glossary-nav" aria-label="শব্দের বিভাগ">${wordGroups.map(group =>
      `<a href="#${group.id}">${group.title}</a>`
    ).join("")}</nav>
    ${wordGroups.map(group => `<section class="lesson-section" id="${group.id}">
      <h2>${group.title}</h2>${definitions(group.words, { anchors: true })}
    </section>`).join("")}
    <details class="sources"><summary>সূত্র</summary>${citations(wordSources)}</details>`,
  });
}

function readingPictures(images, imageDir, print) {
  return images.map(([file, alt, width, height]) => {
    const src = imageDir + file;
    const img = `<img class="paper-crop" src="${src}" width="${width}" height="${height}" alt="${alt}">`;
    return print ? img : `<a class="crop-link" href="${src}" aria-label="${alt} বড় করে দেখুন">${img}</a>`;
  }).join("");
}

function readingSection(item, print = false) {
  const pictures = readingPictures(item.images, print ? "../public/documents/" : "", print);
  const text = item.images.length && !print
    ? `<details><summary>ছবির লেখা পড়ুন</summary><p>${item.text}</p></details>`
    : `<p>${item.text}</p>`;
  return `<section class="lesson-section stack reading" id="${item.id}">
    <h2>${item.title}</h2><p>${item.origin}</p>${pictures}${text}
    <p><a href="${item.source[1]}">${item.source[0]}</a></p>
    <p><strong>নিজে দেখুন।</strong> ${item.question}</p>
    ${print ? `<p><strong>উত্তর।</strong> ${item.answer}</p>` : `<details><summary>উত্তর মিলিয়ে দেখুন</summary><p>${item.answer}</p></details>`}
  </section>`;
}

function practiceQuiz(quiz, print) {
  return print ? paperExercise(quiz) : exercise(quiz) + textExercise(quiz);
}

function issuedKhatian() {
  const paper = readings.find(item => item.id === "khatian");
  return `<section id="issued-khatian" class="lesson-section stack reading"><h2>এবার মূল খতিয়ানে চোখ রাখুন</h2><p>${paper.origin} আগের ছকটি জরিপের নমুনা। এখানে নামজারির পরে তৈরি কপিতে একই ঘরগুলি খুঁজবেন। ছবি ছুঁলে বড় হবে।</p>
    ${readingPictures(paper.images, "../../documents/", false)}
    <details><summary>ছবির লেখা পড়ুন</summary><p>${paper.text}</p></details>
    ${practiceQuiz(plotColumn, false)}${practiceQuiz(recordedArea, false)}
    <p><a href="../../documents/index.html#khatian">এই কপির উৎস ও ঘরগুলোর বিবরণ</a> · <a href="../../pilot/index.html">নতুন খতিয়ান একা পড়ুন</a></p></section>`;
}

function reviewPractice(print = false) {
  return `<section class="lesson-section stack reading" id="${print ? "print-receipt-review" : "receipt"}"><h2>অন্য একটি দাখিলা পড়ুন</h2>
    <p>ভূমি উন্নয়ন কর সেবার ১৫ জুলাই ২০২৫-এর দাখিলা থেকে শুধু আদায়ের অংশ। নিজের উত্তরের পক্ষে দুটি ঘর দেখান।</p>
    ${readingPictures([["receipt-review.png", "দাখিলার আদায়ের সারণি", 1254, 275]], print ? "../public/documents/" : "../documents/", print)}
    ${print ? "" : "<details><summary>ছবির লেখা পড়ুন</summary><p>পুরোনো দুই বকেয়া ৭২ ও ৩০। জরিমানা ০। হাল দাবি ১০। মোট দাবি ১১২। মোট আদায় ১১২। মোট বকেয়া ০।</p></details>"}
    ${practiceQuiz(receiptReview, print)}</section>`;
}

function practicePage() {
  return page({ name: "নিজে কাগজ পড়ুন", prefix: "../", bodyClass: "lesson", script: true,
    description: "একটি নতুন দাখিলা পড়ুন। বগুড়ার একটি মামলার কাগজ মিলিয়ে নিজের মত লিখুন।",
    main: `<h1>নিজে কাগজ পড়ুন</h1>${reviewPractice()}
    <section class="lesson-section stack" id="bogura"><h2>${caseTitle}</h2>${caseFile()}</section>
    <p><a href="../lessons/final-case/index.html">আরেকটি ফাইল নিয়ে নিজে প্রতিবেদন লিখুন</a></p>` });
}

// Link only the first occurrence of a few terms where the introductory text uses them.
const introTerms = {
  dag: [["মৌজা", "mouza"], ["দাগ নম্বর", "dag"]],
  khatian: [["খতিয়ান নম্বর", "khatian-number"], ["দাগ নম্বর", "dag"]],
  documents: [["তফসিল", "schedule"], ["দাখিলা", "dakhila"]],
  "land-measurement": [["শতক", "shotok"], ["খতিয়ান", "khatian"]],
  "survey-records": [["মৌজা", "mouza"], ["খতিয়ান", "khatian"]],
  "certified-copies": [["পর্চা", "porcha"], ["দলিল", "deed"]],
  mutation: [["মৌজা", "mouza"], ["শতক", "shotok"]],
};
function lessonIntro(lesson) {
  const intro = lesson.intro;
  const terms = (introTerms[lesson.slug] ?? []).map(([label, id]) => {
    const word = glossaryWords.get(id);
    const note = id === "schedule" ? ' <a href="../../documents/index.html#schedule">তফসিলের সারি দেখুন</a>' : "";
    const at = intro.indexOf(label);
    if (at < 0) throw new Error(`Missing introductory term ${id} in ${lesson.slug}`);
    // Keep the inflected word intact (for example মৌজার).
    const ending = intro.slice(at + label.length).match(/^[\u0980-\u09ff]*/u)[0];
    const full = label + ending;
    const html = `<a data-term="${id}" href="../../glossary/index.html#${id}">${full}</a><span class="term-note" id="term-${id}" hidden> (${word.meaning} ${word.example}${note})</span>`;
    return {at, full, html};
  });
  return terms.sort((a, b) => b.at - a.at).reduce((result, {at, full, html}) =>
    result.slice(0, at) + html + result.slice(at + full.length), intro);
}

function documentsPage() {
  return page({
    name: "বাস্তব কাগজ পড়ুন", prefix: "../", bodyClass: "lesson",
    description: "খতিয়ান, দাখিলা, কবলার তফসিল ও আদালতের রায় পড়ার অনুশীলন।",
    main: `<h1>বাস্তব কাগজ পড়ুন</h1><p class="lede">প্রথমবার হলে খতিয়ান দিয়ে শুরু করুন। ছবি ছুঁলে বড় হবে। খতিয়ান ও দাখিলা আলাদা জমির কাগজ। ব্যক্তিগত পরিচয়ের ঘরগুলো ছবির বাইরে রাখা হয়েছে।</p>
    <ul><li><a href="#deed-language">${languageTitle}</a></li>${readings.map(item => `<li><a href="#${item.id}">${item.title}</a></li>`).join("")}</ul>
    <section id="deed-language" class="lesson-section stack"><h2>${languageTitle}</h2>${documentLanguage()}</section>
    ${readings.map(item => readingSection(item)).join("")}
    <p><a href="../practice/index.html#receipt">অন্য দাখিলা দিয়ে নিজে চেষ্টা করুন</a> · <a href="../practice/index.html#bogura">এক মামলার কাগজ মিলিয়ে দেখুন</a></p>
    <p><a href="../downloads/index.html">এই অনুশীলনসহ পুরো কোর্সের PDF</a></p>`,
  });
}

function lessonPage(lesson, index) {
  const previous = lessons[index - 1];
  const next = lessons[index + 1];
  return page({
    name: lesson.title, description: lesson.synopsis, prefix: "../../", bodyClass: "lesson", script: true,
    main: `<div class="breadcrumb"><a href="../../index.html#lessons">সব পাঠ</a><span>পাঠ ${lesson.number} · মূল পাঠ ${lesson.duration}</span></div>
    <h1 data-lesson="${lesson.slug}">${lesson.title}</h1><p class="lede">${lessonIntro(lesson)}</p>
    <details class="lesson-contents"><summary>এই পাঠে যা আছে</summary><nav aria-label="এই পাঠের অংশ">
      <ol>${lesson.sections.map((section, i) => `<li><a href="#${sectionId(section, i)}">${section.title}</a></li>`).join("")}
      ${lesson.slug === "khatian" ? '<li><a href="#issued-khatian">এবার মূল খতিয়ানে চোখ রাখুন</a></li>' : ""}</ol></nav></details>
    ${lessonWordGuide(lesson.slug)}
    ${lessonSections(lesson)}
    ${["documents", "deed-chain"].includes(lesson.slug) ? `<p><a href="../../documents/index.html#deed-language">${languageTitle}</a></p>` : ""}
    ${lesson.slug === "khatian" ? '<p><a href="../land-measurement/index.html#land-scale">১ শতক দেখতে কত বড়? ছকে দেখুন</a></p>' : ""}
    ${lesson.slug === "khatian" ? issuedKhatian() : ""}
    ${lesson.slug === "documents" ? '<p><a href="../../practice/index.html#receipt">পরে ঝালাই করুন · অন্য একটি দাখিলা</a></p>' : ""}
    ${lesson.slug === "final-case" ? '<p><a href="../../practice/index.html#bogura">এবার বগুড়ার মামলার কাগজ মিলিয়ে দেখুন</a></p>' : ""}
    ${readings.filter(item => item.lessons.includes(lesson.slug) && item.id !== "khatian").map(item =>
      `<p><a href="../../documents/index.html#${item.id}">কাগজ খুলে অনুশীলন করুন · ${item.title}</a></p>`
    ).join("")}
    <nav class="lesson-nav" aria-label="পাঠ বদলান">
      <a href="${previous ? `../${previous.slug}/index.html` : "../../index.html#lessons"}">${previous ? "আগের পাঠ" : "পাঠের তালিকা"}</a>
      <a class="button" href="${next ? `../${next.slug}/index.html` : "../../downloads/index.html"}">${next ? `পরের পাঠ · ${next.title}` : "এক পাতায় দেখে নিন"}</a>
    </nav>
    <details class="sources"><summary>এই পাঠের সূত্র</summary>${citations(lesson.sources)}</details>`,
  });
}

function printPage(name, bodyClass, content) {
  return `<!doctype html>
<html lang="bn"><head><meta charset="utf-8"><title>${name} | ${title}</title>
<link rel="stylesheet" href="../web/styles.css"><link rel="stylesheet" href="../web/print.css"></head>
<body class="${bodyClass}"><main>${content}</main></body></html>`;
}

function printCover() {
  return `<section class="print-cover"><h1>${title}</h1><p class="print-edition">পাঠ ১ থেকে ${lessonCount} · ${edition}</p>
    <p>নকশায় জমি খুঁজুন। খতিয়ান পড়ুন, মাপ মিলিয়ে দেখুন, ওয়ারিশি জমির হিস্যা বুঝুন।</p>
    ${mapFigure({ featured: "১০১" })}
    <h2>পাঠের তালিকা</h2>
    <ul class="workbook-contents"><li><a href="#print-mindmap">জায়গা-জমির বিষয়মানচিত্র</a></li>
      ${lessons.map(lesson => `<li><a href="#print-${lesson.slug}">${lesson.number}. ${lesson.title}</a></li>`).join("")}
      <li><a href="#print-document-readings">বাস্তব কাগজ পড়ুন</a></li>
      <li><a href="#print-deed-language">দলিলের ভাষা</a> · <a href="#print-solo">খতিয়ান ও দাখিলার অনুশীলন</a> · <a href="#print-bogura">বগুড়ার মামলা</a></li>
      <li><a href="#print-glossary">জমির শব্দের মানে</a></li>
      <li><a href="#print-answers">অনুশীলনের উত্তর</a></li>
      <li><a href="#print-sources">সূত্র</a></li>
    </ul>
    <p>পাঠের অনুশীলন আগে নিজে করুন। পাঠ ও একক অনুশীলনের উত্তর শেষে আছে।</p>
    ${onlineEdition()}
  </section>`;
}

function onlineEdition() {
  return courseUrl ? `<p><a href="${escape(courseUrl)}">কোর্সের বর্তমান অনলাইন সংস্করণ</a></p>` : "";
}

function printMindmap() {
  return `<section class="print-chapter print-mindmap" id="print-mindmap">
    <h1>${mindmapTitle}</h1>
    <p>প্রতিটি শাখায় পাঠের নম্বর দেওয়া আছে। আরও পড়ার বিষয়গুলো শেষ লাইনে দেখুন।</p>
    <div class="mindmap-root">বাংলাদেশের জায়গা-জমি</div>
    <div class="print-branches">${branches.map(branch => `<section>
      <h2>${branch.title}</h2><p>${branch.note}</p>
      ${branchLinks(branch, true)}
      <p class="mindmap-further"><strong>পরে আরও পড়ুন</strong> ${branch.further}</p>
    </section>`).join("")}</div>
  </section>`;
}

function printCourse() {
  const bibliography = [...new Map([...sources, ...wordSources].map(item => [item.url, item])).values()];
  const sourceNumbers = new Map(bibliography.map((source, index) => [source.url, index + 1]));
  const chapters = lessons.map(lesson => `<section class="print-chapter" id="print-${lesson.slug}">
    <h1>${lesson.number}. ${lesson.title}</h1><p class="lede">${lesson.intro}</p>
    ${lessonSections(lesson, true)}
    ${lesson.slug === "khatian" ? '<p><a href="#print-document-readings">এরপর মূল খতিয়ানের ৪ নম্বর ঘরে দাগ খুঁজুন। ছবি ও অনুশীলন দেখুন ‘বাস্তব কাগজ পড়ুন’ অংশে।</a></p>' : ""}
    <p class="chapter-references">পাঠের সূত্র ${lesson.sources.map(source => {
      const number = sourceNumbers.get(source.url);
      return `<a href="#print-source-${number}" title="${escape(source.name)}">${bengali.format(number)}</a>`;
    }).join(", ")}</p>
  </section>`).join("");
  const answerSets = [
    { title: "অনুশীলনের উত্তর", lessons: courseSections.slice(0, 2).flatMap(section => section.lessons) },
    ...courseSections.slice(2).map(section => ({
      title: `${section.title} · অনুশীলনের উত্তর`, lessons: section.lessons,
    })),
  ];
  const glossaryPages = wordGroups.flatMap((_, index) => index % 2 === 0 ? [wordGroups.slice(index, index + 2)] : []);
  return printPage("পুরো কোর্সের PDF", "course-print", printCover() + printMindmap() + chapters + `
    <section class="print-chapter" id="print-document-readings"><h1>বাস্তব কাগজ পড়ুন</h1>
      <p>খতিয়ান ও দাখিলা আলাদা জমির। ব্যক্তিগত পরিচয়ের ঘরগুলো বাদ দেওয়া হয়েছে।</p>
      ${readings.slice(0, 2).map(item => readingSection(item, true)).join("")}</section>
    <section class="print-chapter" id="print-deed-language"><h1>${languageTitle}</h1>${documentLanguage(true)}</section>
    <section class="print-chapter"><h1>তফসিল ও রায় পড়ুন</h1>
      ${readings.slice(2).map(item => readingSection(item, true)).join("")}</section>
    <section class="print-chapter" id="print-solo"><h1>${soloTitle}</h1>${soloTask()}${reviewPractice(true)}
      <div id="print-deed-price">${deedPricePractice(true)}</div></section>
    <section class="print-chapter" id="print-bogura"><h1>${caseTitle}</h1>${caseFile(true)}</section>
    ${glossaryPages.map((groups, index) =>
      `<section class="print-chapter print-glossary"${index === 0 ? ' id="print-glossary"' : ""}>
        <h1>জমির শব্দের মানে</h1>${groups.map(group => `<section>
          <h2>${group.title}</h2>${definitions(group.words)}
        </section>`).join("")}
      </section>`
    ).join("")}
    ${answerSets.map((set, index) => `<section class="print-chapter print-answers"${index === 0 ? ' id="print-answers"' : ""}>
      <h1>${set.title}</h1><div class="stack">${set.lessons.map(lesson => `<section class="stack"><h3>${lesson.title}</h3>
        <ol>${lesson.sections.flatMap(section => [section.quiz, section.task])
          .filter(Boolean).map(activity => activity.answerId
            ? `<li id="${activity.answerId}"><span>${activity.answer}</span> <a href="#${activity.questionId}">প্রশ্নে ফিরুন</a></li>`
            : `<li>${activity.answer}</li>`).join("")}</ol>
      </section>`).join("")}</div>
      ${index === answerSets.length - 1 ? `<section id="print-solo-answers"><h2>একা পড়ার অনুশীলনের উত্তর</h2>
        <h3>খতিয়ান ও দাখিলা</h3><p>${soloAnswer}</p><p>${receiptReview.answer}</p>
        <h3>কবলার মূল্য ও পরিশোধ</h3><p>${deedPriceAnswer}</p>
        <h3>${caseTitle}</h3><p>${caseAnswer}</p><p>${deedDateAnswer}</p></section>` : ""}
    </section>`).join("")}
    <section class="print-chapter" id="print-sources">
      <h1>পাঠের সূত্র</h1><p>পাঠের শেষে যে নম্বর দেওয়া আছে, এখানে সেই নম্বরে মূল নথির লিংক পাবেন।</p>
      <ol class="print-bibliography">${bibliography.map(({name, url}, i) =>
        `<li id="print-source-${i + 1}"><a href="${escape(url)}">${escape(name)}</a></li>`
      ).join("")}</ol>${onlineEdition()}
    </section>`);
}

function printCheatsheet() {
  function topic(title, slugs, body) {
    const links = slugs.map(slug => {
      const lesson = lessonsBySlug.get(slug);
      return courseUrl ? `<a href="${courseUrl}lessons/${slug}/index.html" aria-label="পাঠ ${lesson.number} · ${lesson.title}">${lesson.number}</a>` : lesson.number;
    }).join(" · ");
    return `<section><h2>${title}</h2><p>${body}</p><small>পাঠ ${links}</small></section>`;
  }
  return printPage("জমির কাগজ · এক পাতায় যাচাই", "cheatsheet-print", `<header>
    <h1>জমির কাগজ · এক পাতায় যাচাই</h1><p>কোন কাগজে কী দেখবেন, অমিল পেলে কোথায় ফিরবেন · ${edition}</p>
  </header><div class="recap-grid">
    ${topic("জমিটি কোনটি?", ["dag", "survey-records"], "জেলা, উপজেলা, মৌজা, জে.এল., জরিপ ও দাগ মেলান। সাবেক দাগ ভেঙে দুটি হাল দাগ হলে সূচি আর দুই নকশা পাশাপাশি রাখুন। নির্দিষ্ট ১২ শতক খুঁজতে দলিলের চৌহদ্দি ও মাঠ মিলান।")}
    ${topic("কোন সংখ্যার মানে কী?", ["khatian", "documents"], "খতিয়ান ২৩ দিয়ে রেকর্ড খুঁজুন, দাগ ১০১ দিয়ে নকশায় খণ্ডটি। পুরো দাগ × ওই খতিয়ানের অংশ = অংশ অনুযায়ী জমি। দলিলের তফসিলে বিক্রীত পরিমাণ, দাখিলায় করবর্ষ ও মোট আদায় পড়ুন।")}
    ${topic("একর, শতক, কাঠা ও বিঘা", ["land-measurement"], "১ একর = ১০০ শতক। ১ শতক = ৪৩৫.৬ বর্গফুট। ৭২০ বর্গফুটের কাঠা ধরলে ২০ × ৩৬ ফুট = ১ কাঠা। ২০ কাঠার বিঘা ≈ ৩৩.০৬ শতক। স্থানীয় মান মিলিয়ে শেষে দশমিক ছোট করুন।")}
    ${topic("নকল ও নামজারির ফল", ["certified-copies", "mutation"], "দলিলের নকল চাইতে সাল, নম্বর ও সাব-রেজিস্ট্রি অফিস মেলান। নামজারিতে আবেদন → আদেশ → নতুন খতিয়ান, প্রতি ধাপে দাগ ও পরিমাণ পড়ুন। ডিসিআর ফি জমার রসিদ।")}
    ${topic("ওয়ারিশ কতটুকু পেলেন?", ["identify-heirs", "inheritance-shares", "family-partition"], "প্রতি মৃত্যুর দিনে জীবিত ওয়ারিশ, প্রযোজ্য ব্যক্তিগত আইন ও বণ্টনযোগ্য সম্পত্তি লিখুন। মৃতের প্রতি দাগের অংশ × ওয়ারিশের হিস্যা করুন। নির্দিষ্ট পাশ দাবি করলে বণ্টননামা বা ডিক্রির তফসিল দেখুন।")}
    ${topic("কে বিক্রি করতে পারেন?", ["deed-chain", "seller-authority"], "আগের দলিল ধরে কার কাছ থেকে কোন দাগে কত জমি এল ও কতটা বিক্রি হয়ে গেছে লিখুন। হেবা, দান বা উইল হলে স্বত্ব কখন ও কী শর্তে আসে দেখুন। পাওয়ারে কাজ, জমি, মেয়াদ ও কার্যকারিতা মিলান।")}
    ${topic("টাকা ও দখল দেওয়ার আগে", ["prior-claims", "site-and-access", "bayna-to-handover"], "আগের বায়না, নিবন্ধিত বন্ধক, ব্যাংকের সম্মতি বা মুক্তি ও মামলার সর্বশেষ আদেশ পড়ুন। মাঠে সীমানা, দখল, পথের অধিকার ও প্রস্থ দেখুন। বায়নার সই, পেশ, নিবন্ধন, বিক্রয় দলিল, পরিশোধ ও দখল বুঝে পাওয়ার তারিখ আলাদা রাখুন।")}
    ${topic("রেকর্ড বা দখল নিয়ে বিরোধ", ["record-disputes", "possession-disputes"], "কোন নথিতে ভুল? নামজারির আদেশ, খসড়া জরিপ ও চূড়ান্ত প্রকাশনার পর্যায় চিহ্নিত করুন। দখলচ্যুতির দিন, জানার দিন, সাক্ষী, চলমান মামলা ও চাওয়া প্রতিকার লিখে এখতিয়ার ও সময় যাচাই করুন।")}
    ${topic("অগ্রক্রয় ও বিশেষ জমি", ["preemption", "special-land"], "অগ্রক্রয়ে কোন আইন, সহশরিকের যোগ্যতা, নোটিশ তামিল বা জানার দিন, জমা ও প্রযোজ্য মধ্যস্থতা দেখুন। খাসে বন্দোবস্ত, অর্পিত জমিতে তালিকা ও প্রত্যর্পণ আদেশ, অধিগ্রহণে নোটিশ ও প্রকল্প নকশা চান। নির্মাণে প্রযোজ্য অনুমতি দেখুন।")}
    ${topic("শেষে সিদ্ধান্ত লিখুন", ["final-case"], "দাবি → সমর্থনকারী নথি → অমিল → পরের যাচাই। যেমন, বিক্রির প্রস্তাব ৯ শতক, একই দাগের কবলায় ৭। বাকি ২ শতকের উৎস ও সীমানা মেলার আগে টাকা স্থগিত রাখার কারণ লিখুন।")}
  </div><p class="recap-words"><strong>দলিলের ভাষা</strong> · তন্মধ্যে = তার মধ্যে · তফসিল = জমির পরিচয় ও বিবরণ · চৌহদ্দি = চার পাশের সীমানা · হিস্যা = অংশ</p>${onlineEdition()}`);
}

async function downloadPage() {
  const cards = await Promise.all(files.map(async ([label, filename, description]) => {
    const details = await stat(join(downloads, filename)).catch(error => {
      if (error.code === "ENOENT") return null;
      throw error;
    });
    const size = details && `${bengali.format(Math.ceil(details.size / 1024))} কেবি`;
    return `<section class="download">
      <div><h2>${label}</h2><p>${description}</p>
      <p class="file-meta">${size ? `${size} · ` : ""}${edition}</p></div>
      ${size ? `<a class="button" href="./${filename}" download aria-label="${label} ডাউনলোড করুন">PDF নামান</a>` : ""}
    </section>`;
  }));
  return page({
    name: "PDF ডাউনলোড", description: "পুরো কোর্সের PDF এবং এক পাতার সারাংশ।",
    prefix: "../", bodyClass: "lesson downloads", current: "downloads",
    main: `<h1>PDF ডাউনলোড</h1><p class="lede">ফোনে নামিয়ে রাখুন বা ছাপিয়ে নিন।</p>${cards.join("")}`,
  });
}

await Promise.all([
  mkdir(review, { recursive: true }),
  mkdir(downloads, { recursive: true }),
  mkdir(join(site, "documents"), { recursive: true }),
  mkdir(join(site, "practice"), { recursive: true }),
  mkdir(join(site, "pilot"), { recursive: true }),
  mkdir(join(site, "glossary"), { recursive: true }),
  mkdir(join(site, "mindmap"), { recursive: true }),
  ...lessons.map(lesson => mkdir(join(site, "lessons", lesson.slug), { recursive: true })),
]);

await Promise.all([
  copyFile(join(root, "web", "styles.css"), join(site, "styles.css")),
  copyFile(join(root, "web", "lesson.js"), join(site, "lesson.js")),
  writeFile(join(site, ".nojekyll"), ""),
  writeFile(join(site, "index.html"), homePage()),
  writeFile(join(site, "documents", "index.html"), documentsPage()),
  writeFile(join(site, "practice", "index.html"), practicePage()),
  writeFile(join(site, "pilot", "index.html"), page({name: soloTitle, prefix: "../", bodyClass: "lesson", description: "নতুন খতিয়ান থেকে দাগ ও অংশ নিজে পড়ুন।",
    main: `<h1>${soloTitle}</h1>${soloTask()}<details class="sources"><summary>আমার উত্তর মিলিয়ে দেখি</summary><p>${soloAnswer}</p></details>
    <nav class="lesson-nav"><a href="../lessons/khatian/index.html">খতিয়ানের পাঠ আবার দেখুন</a><a class="button" href="../lessons/documents/index.html">পরের পাঠ · তিনটি কাগজ</a></nav>` })),
  copyFile(join(root, "assets", "documents", "receipt-review.png"), join(site, "documents", "receipt-review.png")),
  copyFile(join(root, "assets", "documents", "deed-possession-line.png"), join(site, "documents", "deed-possession-line.png")),
  ...readings.flatMap(item => item.images.map(([file]) =>
    copyFile(join(root, "assets", "documents", file), join(site, "documents", file)))),
  writeFile(join(site, "glossary", "index.html"), glossaryPage()),
  writeFile(join(site, "mindmap", "index.html"), mindmapPage()),
  ...lessons.map((lesson, index) => writeFile(join(site, "lessons", lesson.slug, "index.html"), lessonPage(lesson, index))),
  writeFile(join(review, "map.html"), homePage("../public/")),
  writeFile(join(review, "khatian.html"), homePage("../public/", true)),
  writeFile(join(review, "index.html"), `<!doctype html><html lang="bn"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
    <title>প্রথম পাতার দুটি খসড়া | ${title}</title><link rel="stylesheet" href="../public/styles.css">
    <main class="wrap home"><h1>প্রথম পাতার দুটি খসড়া</h1><ul class="review-links">
    <li><a class="button" href="./map.html">নকশাসহ প্রথম পাতা</a></li>
    <li><a class="button secondary" href="./khatian.html">খতিয়ানসহ প্রথম পাতা</a></li></ul></main></html>`),
  writeFile(join(review, "print-course.html"), printCourse()),
  writeFile(join(review, "print-cheatsheet.html"), printCheatsheet()),
]);

if (!process.argv.includes("--site-only")) {
  const { renderPdfs } = await import("./pdf.mjs");
  await renderPdfs(root, downloads);
}
await writeFile(join(downloads, "index.html"), await downloadPage());
console.log(`Built ${lessons.length} lessons in public/.`);
