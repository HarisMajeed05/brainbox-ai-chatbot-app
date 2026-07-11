// Tracks how often each prompt card gets used, per logged in user, stored in
// localStorage. This is intentionally simple, no backend collection needed
// for this, it lives on the device, tied to the user's id as a namespace.
// If the same account is used on a different device or browser, usage starts
// fresh there too, that is a real limitation, worth moving to a backend
// collection later if cross device history actually matters.

const STORAGE_PREFIX = 'brainbox_usage_'

function loadUsage(userId) {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + userId)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

function saveUsage(userId, usage) {
  localStorage.setItem(STORAGE_PREFIX + userId, JSON.stringify(usage))
}

function keyFor(categoryKey, cardTitle) {
  return `${categoryKey}::${cardTitle}`
}

export function recordUsage(userId, categoryKey, cardTitle) {
  if (!userId) return
  const usage = loadUsage(userId)
  const key = keyFor(categoryKey, cardTitle)
  const existing = usage[key] || { count: 0, lastUsed: 0 }
  usage[key] = { count: existing.count + 1, lastUsed: Date.now() }
  saveUsage(userId, usage)
}

// Returns the top N used cards, resolved against the full category data so
// the caller gets real card objects, not just keys. Ties are broken by most
// recently used. Returns an empty array for a brand new user with no history
// yet, the caller decides what to show in that case.
export function getTopUsedCards(userId, categories, limit = 6) {
  if (!userId) return []
  const usage = loadUsage(userId)
  const entries = Object.entries(usage)
  if (entries.length === 0) return []

  const ranked = entries
    .sort((a, b) => (b[1].count - a[1].count) || (b[1].lastUsed - a[1].lastUsed))
    .slice(0, limit)

  const results = []
  for (const [key, stats] of ranked) {
    const [categoryKey, cardTitle] = key.split('::')
    const category = categories.find((c) => c.key === categoryKey)
    const card = category?.cards.find((c) => c.title === cardTitle)
    if (category && card) {
      results.push({ category, card, count: stats.count })
    }
  }
  return results
}
