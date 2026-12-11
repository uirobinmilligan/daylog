export type Entry = {
  id: string
  title: string
  body: string
  createdAt: number
  pinned?: boolean
  tags?: string[]
}

export function formatEntryDate(ts: number): string {
  return new Date(ts).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    weekday: "short",
  })
}

export function formatRelativeDate(ts: number): string {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const ago = Math.floor((today.getTime() - ts) / 86_400_000)
  if (ago <= 0) return "today"
  if (ago === 1) return "yesterday"
  return `${ago} days ago`
}
