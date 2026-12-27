/** Figures for the admin screens. Everything here is counted from real records, never estimated. */

/** The API sends UTC times without a zone; read them as UTC, not as local time. */
export function parseApiDate(value?: string | null): Date | null {
  if (!value) return null
  const hasZone = /(Z|[+-]\d{2}:?\d{2})$/i.test(value)
  const date = new Date(hasZone || !value.includes("T") ? value : `${value}Z`)
  return Number.isNaN(date.getTime()) ? null : date
}

const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
const monthKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}`

export type CountPoint = { label: string; count: number }

/** How many dates fall on each of the last `days` days, oldest first. */
export function countByDay(dates: Array<string | null | undefined>, days = 7, now = new Date()): CountPoint[] {
  const counts = new Map<string, number>()
  for (const value of dates) {
    const d = parseApiDate(value)
    if (d) counts.set(dayKey(d), (counts.get(dayKey(d)) ?? 0) + 1)
  }
  return Array.from({ length: days }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (days - 1 - i))
    return { label: d.toLocaleDateString("en-US", { weekday: "short" }), count: counts.get(dayKey(d)) ?? 0 }
  })
}

/** How many dates fall in each of the last `months` months, oldest first. */
export function countByMonth(dates: Array<string | null | undefined>, months = 6, now = new Date()): CountPoint[] {
  const counts = new Map<string, number>()
  for (const value of dates) {
    const d = parseApiDate(value)
    if (d) counts.set(monthKey(d), (counts.get(monthKey(d)) ?? 0) + 1)
  }
  return Array.from({ length: months }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (months - 1 - i), 1)
    return { label: d.toLocaleDateString("en-US", { month: "short" }), count: counts.get(monthKey(d)) ?? 0 }
  })
}

/** One unbroken word with capitals scattered through it, such as "vaUnvarWYRsSdSSUgFTW". */
function looksRandom(text?: string | null): boolean {
  const word = (text ?? "").trim()
  if (!/^[A-Za-z]{10,}$/.test(word)) return false
  let switches = 0
  for (let i = 1; i < word.length; i++) {
    if (/[a-z]/.test(word[i - 1]) !== /[a-z]/.test(word[i])) switches++
  }
  return switches >= 4
}

/** Same rule as the API's spam_guard.py: both the message and the name must look random. */
export function isLikelySpam(request: { service_description?: string | null; service_title?: string | null; client_name?: string | null }) {
  return looksRandom(request.service_description ?? request.service_title) && looksRandom(request.client_name)
}
