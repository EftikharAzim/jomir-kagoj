import { recordLessons } from "./records-lessons.mjs";
import { inheritanceLessons } from "./inheritance-lessons.mjs";
import { purchaseLessons } from "./purchase-lessons.mjs";
import { disputeLessons, finalLesson } from "./dispute-lessons.mjs";
import { chapterExample } from "./worked-examples.mjs";

export const title = "জমির কাগজ বুঝি";
export const edition = "২৬ নভেম্বর ২০২৬";

const starterSources = [
  {
    name: "ভূমি মন্ত্রণালয় · নাগরিক ব্যবহার নির্দেশিকা",
    url: "https://land.gov.bd/manual",
  },
  {
    name: "ভূমি রেকর্ড ও জরিপ অধিদপ্তর · মৌজা নকশা",
    url: "https://map.settlement.gov.bd/",
  },
  {
    name: "ভূমি মন্ত্রণালয় · নামজারি ও খতিয়ান বিষয়ে প্রশ্নোত্তর",
    url: "https://mutation.land.gov.bd/query",
  },
  {
    name: "ভূমি মন্ত্রণালয় · ভূমি উন্নয়ন করের নির্দেশিকা",
    url: "https://traininglims.land.gov.bd/limslrb/ldtax/citizen/user_manual",
  },
  {
    name: "নিবন্ধন আইন · ৫২ক ধারা",
    url: "https://bdlaws.minlaw.gov.bd/act-90/section-22972.html",
  },
  {
    name: "বাংলাদেশ সুপ্রিম কোর্ট · দেওয়ানি রিভিশন ৪১২৩/২০০০",
    url: "https://www.supremecourt.gov.bd/resources/documents/80264_CR4123of2000.pdf",
  },
  {
    name: "ভূমি মন্ত্রণালয় · খতিয়ানের ছক, ফরম ৫৪৬২",
    url: "https://admin.ldtax.gov.bd/storage/vhumi_sheba_formsPDFs/8CeKczQzM3EMv2bdMzsNn8SNIiHw9P0KsqCdKPmb.pdf",
  },
];

const mapSlots = ["one", "two", "three"];

export function mapFigure({
  numbers = ["১০১", "১০২", "১০৩"],
  featured = "",
  practice = false,
  clickable = false,
  home = false,
  mouza = "শালছায়া",
} = {}) {
  const parcels = numbers.map((number, index) => {
    const classes = `parcel ${mapSlots[index]}${number === featured ? " feature" : ""}`;
    const label = `<span>${number}</span>`;
    return clickable
      ? `<button class="${classes}" type="button" data-choice="${number}" aria-label="দাগ ${number}" aria-pressed="false">${label}</button>`
      : `<span class="${classes}">${label}</span>`;
  }).join("");

  return `<figure class="exhibit">
    <div class="map${practice ? " map--practice" : ""}" role="group" aria-label="মৌজা নকশার নমুনা">
      <span class="map-road" aria-hidden="true"></span><span class="map-water" aria-hidden="true"></span>
      <span class="map-north">↑ উত্তর</span><span class="map-label road">রাস্তা</span><span class="map-label water">খাল</span>
      ${parcels}
    </div>
    <figcaption>${home ? `<strong>${mouza} মৌজা</strong>` : `${mouza} মৌজা ·`} <span>শেখার জন্য তৈরি নকশা</span></figcaption>
  </figure>`;
}

const workbookPlot = {
  khatian: "২৩", dag: "১০১", area: "১২", acres: "০.১২০০", total: "০.২৪০০", share: "০.৫০০", owner: "রওশন আরা",
};
const exercisePlot = {
  khatian: "৩৮", dag: "১০২", area: "৯", acres: "০.০৯০০", total: "০.১৮০০", share: "০.৫০০", owner: "সাবিনা ইয়াসমিন",
};

export function khatian({ plot = workbookPlot, marked = false, compact = false } = {}) {
  const mark = value => marked ? `<mark>${value}</mark>` : value;
  const area = compact ? `${plot.area} শতক` : `${plot.acres} একর`;
  return `<section class="record" aria-label="খতিয়ানের নমুনা">
    <div class="record-head"><strong>${compact ? "বি.আর.এস. খতিয়ান" : "বি.আর.এস. জরিপ খতিয়ান"}</strong><small>শেখার জন্য তৈরি নমুনা</small></div>
    <dl class="record-fields">
      <div><dt>মৌজা</dt><dd>শালছায়া</dd></div>
      ${compact ? "" : "<div><dt>জে.এল. নং</dt><dd>১২</dd></div>"}
      <div><dt>খতিয়ান নং</dt><dd>${mark(plot.khatian)}</dd></div>
    </dl>
    ${compact ? "" : `<p>রেকর্ডে নাম <strong>${plot.owner}</strong></p>`}
    <table>
      <thead><tr><th scope="col">${compact ? "দাগ নং" : "৪ · দাগ নং"}</th>${compact ? "" : '<th scope="col">৫ · শ্রেণি</th><th scope="col">৬ · পুরো দাগ</th><th scope="col">৭ · এই খতিয়ানের অংশ</th>'}<th scope="col">${compact ? "জমির পরিমাণ" : "৮ · অংশের পরিমাণ"}</th></tr></thead>
      <tbody><tr><td>${mark(plot.dag)}</td>${compact ? "" : `<td>নাল</td><td>${plot.total} একর</td><td>${plot.share}</td>`}<td>${mark(area)}</td></tr></tbody>
    </table>
  </section>`;
}

const deed = `<section class="record" aria-label="দলিলের নমুনা">
  <div class="record-head"><strong>বিক্রয় দলিল</strong><small>শেখার জন্য তৈরি নমুনা</small></div>
  <p>বিক্রেতা হালিমা খাতুন। ক্রেতা রওশন আরা।</p>
  <p><strong>জমির তফসিল</strong><br>মৌজা শালছায়া, জে.এল. ১২, বি.আর.এস. দাগ ১০১, জমি ১২ শতক।</p>
</section>`;

const receipt = `<section class="record" aria-label="দাখিলার নমুনা">
  <div class="record-head"><strong>ভূমি উন্নয়ন করের দাখিলা</strong><small>শেখার জন্য তৈরি নমুনা</small></div>
  <p>মৌজা শালছায়া। হোল্ডিং নং ১৮।</p>
  <p><strong>হোল্ডিংয়ে মালিকের নাম</strong> রওশন আরা<br><strong>হাল করবর্ষ</strong> ২০২৫-২৬<br><strong>হাল দাবি</strong> ৮০ টাকা · <strong>বকেয়া</strong> ০ টাকা<br><strong>মোট আদায়</strong> ৮০ টাকা</p>
</section>`;

const choice = (value, text) => ({ value, text });

const starterLessons = [
  {
    slug: "dag",
    number: "১",
    title: "দাগ নম্বর কী?",
    synopsis: "নকশায় নম্বর দেখে জমি খুঁজুন।",
    duration: "৫ মিনিট",
    intro: "পাশাপাশি কয়েকটি জমি আছে। একই মৌজার নকশায় আপনার জমিটি কীভাবে চিনবেন? সীমানার ভেতরে দাগ নম্বর দেখুন।",
    sources: [1, 2],
    sections: [
      {
        title: "প্রথমে একটি দেখে নিন",
        text: "মৌজা হলো জমির জরিপ ও রেকর্ডের জন্য চিহ্নিত একটি এলাকা। এখানে শালছায়া মৌজার একটি নমুনা নকশা দেখছেন।",
        printText: "মৌজা হলো জমির জরিপ ও রেকর্ডের জন্য চিহ্নিত একটি এলাকা। শালছায়া মৌজার এই নমুনা নকশায় বাঁ দিকের জমির ভেতরে ১০১ লেখা আছে। এটিই ওই জমির দাগ নম্বর।",
        quiz: {
          id: "worked-dag",
          kind: "map",
          prompt: "১০১ নম্বর জমিটি চাপুন।",
          map: { featured: "১০১" },
          expected: "১০১",
          hint: "সোনালি জমির ভেতরে লেখা নম্বরটি দেখুন।",
          answer: "এই জমির দাগ নম্বর ১০১। পাশের জমির দাগ নম্বর ১০২।",
          alternative: "নকশায় বাঁ দিকে ১০১, মাঝখানে ১০২ ও ডান দিকে নিচে ১০৩ লেখা আছে।",
        },
      },
      {
        title: "এবার নিজে খুঁজুন",
        quiz: {
          id: "find-dag",
          kind: "map",
          prompt: "নতুন নকশায় দাগ ১০২ খুঁজুন।",
          map: { numbers: ["১০৩", "১০১", "১০২"], practice: true, mouza: "কাঁঠালতলী" },
          expected: "১০২",
          hint: "প্রতিটি জমির ভেতরের নম্বরটি মিলিয়ে দেখুন।",
          answer: "কাঁঠালতলী মৌজার এই নকশায় নিচের ডান দিকের জমিতে ১০২ লেখা আছে।",
          alternative: "নতুন নকশায় বাঁ দিকে ১০৩, মাঝখানে ১০১ আর ডান দিকে নিচে ১০২ লেখা আছে। দাগ ১০২ কোন দিকে?",
        },
      },
    ],
  },
  {
    slug: "khatian",
    number: "২",
    title: "খতিয়ানে কী লেখা থাকে?",
    synopsis: "দাগ, খতিয়ান নম্বর আর জমির পরিমাণ মিলিয়ে পড়ুন।",
    duration: "১২ মিনিট",
    intro: "খতিয়ান হলো জমির একটি রেকর্ড। এই পাঠে তিনটি জিনিস খুঁজব। খতিয়ান নম্বর, দাগ নম্বর আর ওই দাগে রেকর্ডে লেখা জমির পরিমাণ।",
    sources: [0, 2, 6],
    sections: [
      {
        title: "তিনটি ঘর চিনে নিন",
        text: "উপরে আছে খতিয়ান নম্বর ২৩। টেবিলের সারিতে আছে দাগ ১০১ আর জমির পরিমাণ ১২ শতক। এই দুই নম্বরের কাজ আলাদা। ২৩ দিয়ে রেকর্ডটি, ১০১ দিয়ে নকশার জমিটি চেনা যায়।",
        visual: khatian({ compact: true, marked: true }),
      },
      {
        title: "জরিপ খতিয়ানের ছক",
        text: "এখানে বি.আর.এস. হলো এই নমুনার জরিপের নাম। ছকটি সরকারি ফরম ৫৪৬২ দেখে তৈরি। ৬ নম্বর ঘরে পুরো দাগের পরিমাণ ০.২৪০০ একর। ৭ নম্বরে ০.৫০০ মানে অর্ধেক। তাই ৮ নম্বরে এই খতিয়ানের জমি ০.১২০০ একর, অর্থাৎ ১২ শতক। মূল ফরমে একর ও শতাংশের আলাদা ঘর আছে। নিচের ছকে দুটি পরিমাণই একরে লেখা। অন্য জরিপে ঘরের নাম ও অবস্থান বদলাতে পারে।",
        visual: khatian({ marked: true }),
      },
      {
        title: "এবার নতুন খতিয়ান পড়ুন",
        visual: khatian({ plot: exercisePlot }),
        quiz: {
          id: "read-khatian",
          kind: "fields",
          prompt: "নতুন খতিয়ান থেকে তিনটি ঘরের মান লিখুন। পরিমাণ একরে লিখুন।",
          fields: [
            { name: "khatian", label: "খতিয়ান নম্বর", expected: "38", hint: "খতিয়ান নম্বরটি টেবিলের উপরে আছে।" },
            { name: "dag", label: "দাগ নম্বর", expected: "102", hint: "টেবিলের ‘দাগ নং’ ঘরটি আবার দেখুন।" },
            { name: "area", label: "এই খতিয়ানে জমির পরিমাণ (একর)", expected: "0.09", hint: "৬ নম্বরে পুরো দাগের পরিমাণ। আপনার দরকার ৮ নম্বর ঘর।" },
          ],
          answer: "খতিয়ান নম্বর ৩৮, দাগ নম্বর ১০২, আর পরিমাণ ০.০৯০০ একর অর্থাৎ ৯ শতক। এই পরিমাণটি নমুনা খতিয়ানের ওই সারিতে লেখা।",
          alternative: "উপরের খতিয়ান থেকে খতিয়ান নম্বর, দাগ নম্বর ও জমির পরিমাণ পড়ে তিনটি মান কাগজে লিখুন।",
        },
      },
    ],
  },
  {
    slug: "documents",
    number: "৩",
    title: "দলিল, খতিয়ান আর দাখিলা",
    synopsis: "কোন প্রশ্নের জন্য কোন কাগজ দেখবেন, বেছে নিন।",
    duration: "৮ মিনিট",
    intro: "শালছায়া মৌজার ১০১ দাগের জমি বিক্রি হয়েছে। দলিলের তফসিল দেখে জমি চিনবেন কীভাবে? আর কর দেওয়ার কথা দাখিলার কোথায় পাবেন?",
    sources: [2, 3, 4, 5],
    sections: [
      {
        title: "তিনটি কাগজ খুলে দেখুন",
        visual: papers(),
        printVisual: papers(true),
        quiz: {
          id: "which-paper",
          kind: "choices",
          prompt: "রওশন আরার হোল্ডিংয়ে কোন করবর্ষের কর পরিশোধ হয়েছে, তা কোন কাগজে দেখবেন?",
          options: [
            choice("deed", "বিক্রয় দলিল"),
            choice("record", "খতিয়ান"),
            choice("receipt", "দাখিলা"),
          ],
          expected: "receipt",
          hint: "যে কাগজে পরিশোধ আর করবর্ষ লেখা আছে, সেটি খুলে দেখুন।",
          answer: "নমুনায় ২০২৫-২৬-এর হাল দাবি ৮০ টাকা, বকেয়া শূন্য। ‘মোট আদায়’ ঘরে ৮০ টাকা আছে। বকেয়া থাকলে কোন সময়ের টাকা আদায় হয়েছে, সেটিও মিলিয়ে পড়বেন।",
        },
      },
      {
        title: "কোন তথ্যটি এখনও মিলিয়ে দেখবেন?",
        text: "একজন আপনাকে ১০১ দাগের জমি দেখালেন। তাঁর কাছে শালছায়া মৌজার একটি দাখিলা আছে। সেটিতে কর পরিশোধের কথা লেখা। এবার জমির দাগ ও পরিমাণ মিলিয়ে দেখতে চান।",
        quiz: {
          id: "what-next",
          kind: "choices",
          prompt: "এর পর কোন কাজটি করবেন?",
          options: [
            choice("compare", "দলিলের তফসিল আর খতিয়ানে মৌজা, দাগ ও পরিমাণ মেলাব।"),
            choice("receipt", "দুই বছরের দাখিলায় হোল্ডিং ও আদায় মেলে কি না দেখব।"),
            choice("name", "দাখিলার নাম ও হোল্ডিং খতিয়ানের নামের সঙ্গে মেলাব।"),
          ],
          expected: "compare",
          hint: "কোন কাগজে বিক্রি করা জমির তফসিল আছে? সেই বিবরণটি রেকর্ডের সঙ্গে মিলিয়ে নিন।",
          answer: "দাখিলাতেও দাগ ও পরিমাণ থাকতে পারে। কী জমি বিক্রির কথা লেখা আছে তা দলিলের তফসিলে দেখুন। খতিয়ানের মৌজা, দাগ ও পরিমাণের সঙ্গে অমিল পেলে দুই কাগজের মানই লিখুন।",
        },
      },
    ],
  },
];

export const courseSections = [
  {
    title: "জমির কাগজ চিনুন",
    lessons: starterLessons.map(lesson => ({
      ...lesson,
      sources: lesson.sources.map(index => starterSources[index]),
    })),
  },
  { title: "মাপ, জরিপ ও নামজারি", lessons: recordLessons },
  { title: "ওয়ারিশি জমি", lessons: inheritanceLessons },
  { title: "জমি কেনার আগে", lessons: purchaseLessons },
  { title: "বিরোধ ও বিশেষ জমি", lessons: disputeLessons },
  { title: "নিজে যাচাই করুন", lessons: [finalLesson] },
].map(group => ({
  ...group,
  lessons: group.lessons.map(lesson => ({
    ...lesson,
    sections: [...lesson.sections, chapterExample(lesson.slug)],
  })),
}));

export const lessons = courseSections.flatMap(section => section.lessons);

export const sources = [...new Map(
  [...starterSources, ...lessons.flatMap(lesson => lesson.sources)]
    .map(source => [source.url, source]),
).values()];

function papers(print = false) {
  const samples = [
    ["দলিল", "কার কাছ থেকে কার কাছে জমি হস্তান্তরের কথা লেখা আছে, আর তফসিলে কোন জমির বর্ণনা আছে, তা দেখুন।", deed],
    ["খতিয়ান", "রেকর্ডে কোন মৌজা, দাগ ও জমির পরিমাণ লেখা আছে, তা দেখুন।", khatian({ compact: true })],
    ["দাখিলা", "ভূমি উন্নয়ন কর পরিশোধ আর করবর্ষের তথ্য দেখুন।", receipt],
  ];
  return `<div class="papers">${samples.map(([name, summary, document]) => print
    ? `<div><h3>${name}</h3><p>${summary}</p>${document}</div>`
    : `<details><summary>${name} খুলুন</summary><p>${summary}</p>${document}</details>`
  ).join("")}</div>`;
}

export const checklist = [
  "দুই কাগজে জেলা, উপজেলা ও মৌজা মেলান। জে.এল. নম্বর থাকলে সেটিও দেখুন।",
  "দাগ নম্বর ও জরিপের ধরন মিলিয়ে দেখুন।",
  "একই এককে পরিমাণ পড়ুন। অমিল পেলে কোথায় আলাদা তা লিখুন।",
];
