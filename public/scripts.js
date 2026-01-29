/**
 * útfæra
 *
 * @format
 */

function $(sel, root = document) {
	return root.querySelector(sel)
}

function updateScore(deltaCorrect, deltaWrong) {
	const correctEl = $("[data-correct]")
	const wrongEl = $("[data-wrong]")
	if (!correctEl || !wrongEl) return

	const c = Number.parseInt(correctEl.textContent, 10) || 0
	const w = Number.parseInt(wrongEl.textContent, 10) || 0

	correctEl.textContent = String(c + deltaCorrect)
	wrongEl.textContent = String(w + deltaWrong)
}

document.addEventListener(
	"toggle",
	(e) => {
		const details = e.target
		if (!(details instanceof HTMLDetailsElement)) return
		if (!details.matches("[data-reveal]")) return

		const actions = $("[data-actions]", details)
		if (!actions) return

		actions.hidden = !details.open
	},
	true
)

document.addEventListener("click", (e) => {
	const btn = e.target.closest("button[data-mark]")
	if (!btn) return

	const card = btn.closest("[data-question]")
	if (!card) return

	if (card.dataset.answered === "true") return

	const status = $("[data-status]", card)

	if (btn.dataset.mark === "correct") {
		updateScore(1, 0)
		card.dataset.answered = "true"
		if (status) status.textContent = "Rétt"
	} else if (btn.dataset.mark === "wrong") {
		updateScore(0, 1)
		card.dataset.answered = "true"
		if (status) status.textContent = "Rangt"
	}
})
