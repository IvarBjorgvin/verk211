/** @format */

import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { writeFile, rm, mkdtemp } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"

import { parseCsv, parseQuestions } from "./parse.js"

describe("parse", () => {
	describe("parseCsv", () => {
		it("parses simple csv", () => {
			const rows = parseCsv("a,b\nc,d\n")
			assert.deepEqual(rows, [
				["a", "b"],
				["c", "d"]
			])
		})

		it("handles quotes and escaped quotes", () => {
			const rows = parseCsv('"a,b","c""d"\n')
			assert.deepEqual(rows, [["a,b", 'c"d']])
		})
	})

	describe("parseQuestions", () => {
		it("parses fixed-column csv (no header) into categories map", async () => {
			const dir = await mkdtemp(join(tmpdir(), "vef2-"))
			const file = join(dir, "questions.csv")

			const csv = ['6,Tónlist,2,2,"Hvaða hljómsveit gerði lagið ""Rangur maður""",Sólstrandargæjarnir', '7,Saga,1,,"Hvenær var Alþingi stofnað?",930', '8,Saga,1,,"",Svar', ""].join("\n")

			await writeFile(file, csv, "utf8")

			const map = await parseQuestions(file, { maxPerCategory: 100 })

			assert.equal(map.size, 2)
			assert.equal(map.get("Tónlist").length, 1)
			assert.equal(map.get("Saga").length, 1)

			await rm(dir, { recursive: true, force: true })
		})

		it("respects maxPerCategory", async () => {
			const dir = await mkdtemp(join(tmpdir(), "vef2-"))
			const file = join(dir, "questions.csv")

			const csv = ['1,Tónlist,1,,"Spurning 1?",Svar 1', '2,Tónlist,1,,"Spurning 2?",Svar 2'].join("\n")

			await writeFile(file, csv, "utf8")

			const map = await parseQuestions(file, { maxPerCategory: 1 })
			assert.equal(map.get("Tónlist").length, 1)

			await rm(dir, { recursive: true, force: true })
		})
	})
})
