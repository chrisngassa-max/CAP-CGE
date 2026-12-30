import { readFile } from "node:fs/promises";
const rows = JSON.parse(
  await readFile("content/legacy-assets/private/catalog.json", "utf8"),
);
let questions = 0;
for (const c of rows) {
  const a = JSON.parse(
    await readFile(
      `content/legacy-assets/private/answers-${c.number}.json`,
      "utf8",
    ),
  );
  for (const p of c.chapters)
    for (const q of p.questions) {
      if (!a[q.id]) throw Error(q.id);
      questions++;
    }
}
console.log(
  JSON.stringify({
    courses: rows.length,
    passages: rows.reduce((n, c) => n + c.chapters.length, 0),
    questions,
  }),
);
