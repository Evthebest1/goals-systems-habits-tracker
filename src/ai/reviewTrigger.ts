const LAST_REVIEW_KEY = 'ai-review:last-run-at'
const AUTO_REVIEW_INTERVAL_DAYS = 7

export function daysSinceLastReview(): number | null {
  const raw = localStorage.getItem(LAST_REVIEW_KEY)
  if (!raw) return null
  const elapsedMs = Date.now() - new Date(raw).getTime()
  return elapsedMs / (24 * 60 * 60 * 1000)
}

export function shouldAutoRunReview(): boolean {
  const days = daysSinceLastReview()
  return days === null || days >= AUTO_REVIEW_INTERVAL_DAYS
}

export function markReviewRun(): void {
  localStorage.setItem(LAST_REVIEW_KEY, new Date().toISOString())
}
