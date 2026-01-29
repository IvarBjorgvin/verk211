/** @format */

import { mkdir, writeFile } from "node:fs/promises"
import { join } from "node:path"

import { parseQuestions } from "./lib/parse.js"

const CSV_PATH = join("data", "questions.csv")
const DIST_DIR = "dist"

const OPTIONS = {
	maxPerCategory: 100
}

function escapeHtml(s) {
	return String(s).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;").replace("'", "&#39;")
}

function slugify(input) {
	return String(input ?? "")
		.trim()
		.toLowerCase()
		.replace("á", "a")
		.replace("é", "e")
		.replace("í", "i")
		.replace("ó", "o")
		.replace("ú", "u")
		.replace("ý", "y")
		.replace("ö", "o")
		.replace("æ", "ae")
		.replace("ð", "d")
		.replace("þ", "th")
}

function layout(title, body) {
	return `<!doctype html>
<html lang="is">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)}</title>
  <link rel="stylesheet" href="./styles.css" />
</head>
<body>
  <div class="container">
    <header class="site-header">
      <a class="brand" href="./index.html">Spurningaleikur</a>
    </header>

    <main>
      ${body}
    </main>

    <footer class="site-footer">
      <p>Vefforritun 2 — Verkefni 1</p>
    </footer>
  </div>

  <script type="module" src="./scripts.js"></script>
</body>
</html>`
}

function renderIndex(categories) {
	const links = categories.map((c) => `<li><a href="./${slugify(c)}.html">${escapeHtml(c)}</a></li>`).join("\n")

	return layout(
		"Forsíða",
		`
      <h1>Trivia spurningar</h1>
      <p>Veldu flokk, svaraðu spurningunum og merktu hvort þú svaraðir rétt eða rangt.</p>

      <section aria-labelledby="flokkar">
        <h2 id="flokkar">Flokkar</h2>
        <ul class="category-list">
          ${links}
        </ul>
      </section>
    `
	)
}

function renderCategory(category, questions) {
	const cards = questions
		.map(
			(q) => `
        <article class="card" data-question>
          <h2 class="question">${escapeHtml(q.question)}</h2>

          <details data-reveal>
            <summary>Sýna svar</summary>

            <div class="answer">
              <p><strong>Svar:</strong> ${escapeHtml(q.answer)}</p>

              <div class="actions" data-actions hidden>
                <button type="button" data-mark="correct">Rétt</button>
                <button type="button" data-mark="wrong">Rangt</button>
              </div>

              <p class="status" data-status aria-live="polite"></p>
            </div>
          </details>
        </article>
      `
		)
		.join("\n")

	return layout(
		category,
		`
      <a class="back" href="./index.html">← Til baka</a>

      <header class="category-header">
        <h1>${escapeHtml(category)}</h1>
        <p class="score" aria-live="polite">
          Rétt: <span data-correct>0</span> —
          Rangt: <span data-wrong>0</span>
        </p>
      </header>

      <section class="cards">
        ${cards}
      </section>
    `
	)
}

async function main() {
	console.log("generating...")

	const categoryMap = await parseQuestions(CSV_PATH, OPTIONS)

	await mkdir(DIST_DIR, { recursive: true })

	const categories = [...categoryMap.keys()].sort((a, b) => a.localeCompare(b, "is"))

	await writeFile(join(DIST_DIR, "index.html"), renderIndex(categories), "utf8")

	for (const category of categories) {
		const slug = slugify(category)
		const html = renderCategory(category, categoryMap.get(category) ?? [])
		await writeFile(join(DIST_DIR, `${slug}.html`), html, "utf8")
	}

	console.log(`generated ${categories.length + 1} pages`)
}

main().catch((error) => {
	console.error("error generating", error)
	process.exitCode = 1
})
