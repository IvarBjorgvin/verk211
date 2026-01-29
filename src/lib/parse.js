/** @format */

import { readFile } from "node:fs/promises"

export const MAX_QUESTIONS_PER_CATEGORY = 100

export async function parseQuestions(csvPath, options = {}) {
	const { maxPerCategory = MAX_QUESTIONS_PER_CATEGORY, difficulty = null, quality = null, allowedCategories = null } = options

	const text = await readFile(csvPath, "utf8")
	const rows = parseCsv(text)

	const categoryMap = new Map()
	let skip = 0

	for (let i = 0; i < rows.length; i++) {
		const row = rows[i]

		if (row.length < 6) {
			skip++
			continue
		}

		const id = intOrNull(row[0])
		const category = String(row[1] ?? "").trim()
		const diff = intOrNull(row[2])
		const q = intOrNull(row[3])
		const question = String(row[4] ?? "").trim()
		const answer = String(row[5] ?? "").trim()

		if (!category || !question || !answer) {
			console.warn(`Skipping row ${i + 1}: missing fields`)
			skip++
			continue
		}

		if (allowedCategories && !allowedCategories.includes(category)) continue

		if (difficulty !== null) {
			if (diff === null || diff !== difficulty) continue
		}

		if (quality !== null) {
			if (q === null || q < quality) continue
		}

		const arr = categoryMap.get(category) ?? []
		if (arr.length >= maxPerCategory) continue

		arr.push({ id, category, difficulty: diff, quality: q, question, answer })
		categoryMap.set(category, arr)
	}

	console.log(`Parsed rows=${rows.length} categories=${categoryMap.size} skipped=${skip}`)

	return categoryMap
}

export function parseCsv(text) {
	const rows = []
	let row = []
	let field = ""
	let inQuotes = false

	for (let i = 0; i < text.length; i++) {
		const a = text[i]

		if (inQuotes) {
			if (a === '"') {
				if (text[i + 1] === '"') {
					field += '"'
					i++
				} else {
					inQuotes = false
				}
			} else {
				field += a
			}
			continue
		}

		if (a === '"') {
			inQuotes = true
		} else if (a === ",") {
			row.push(field)
			field = ""
		} else if (a === "\n") {
			row.push(field)
			rows.push(row)
			row = []
			field = ""
		} else if (a === "\r") {
		} else {
			field += a
		}
	}

	if (field.length > 0 || row.length > 0) {
		row.push(field)
		rows.push(row)
	}

	if (rows.length > 0 && rows[rows.length - 1].length === 1 && rows[rows.length - 1][0] === "") {
		rows.pop()
	}

	return rows
}

function intOrNull(v) {
	const s = String(v ?? "").trim()
	if (!s) return null
	const n = Number.parseInt(s, 10)
	return Number.isNaN(n) ? null : n
}
