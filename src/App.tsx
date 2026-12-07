import { useEffect, useRef, useState } from "react"
import { useLocalStorage } from "@/hooks/use-local-storage"
import { type Entry } from "@/lib/entry"
import { EntryCard } from "@/components/entry-card"
import { ActivityStrip } from "@/components/activity-strip"
import { downloadText, toJson, toMarkdown } from "@/lib/export"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

export default function App() {
  const [entries, setEntries] = useLocalStorage<Entry[]>("daylog.entries", [])
  const [title, setTitle] = useState("")
  const [body, setBody] = useState("")
  const [dark, setDark] = useLocalStorage<boolean>("daylog.theme", false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [query, setQuery] = useState("")
  const searchRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark)
  }, [dark])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key !== "/" || editingId) return
      const tag = (e.target as HTMLElement).tagName
      if (tag === "INPUT" || tag === "TEXTAREA") return
      e.preventDefault()
      searchRef.current?.focus()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [editingId])

  const needle = query.trim().toLowerCase()
  const visible = needle
    ? entries.filter((e) => `${e.title} ${e.body}`.toLowerCase().includes(needle))
    : entries
  const ordered = [...visible].sort(
    (a, b) => Number(b.pinned ?? false) - Number(a.pinned ?? false),
  )

  function saveEntry() {
    if (!title.trim() && !body.trim()) return
    if (editingId) {
      setEntries((prev) =>
        prev.map((e) =>
          e.id === editingId ? { ...e, title: title.trim(), body: body.trim() } : e,
        ),
      )
    } else {
      setEntries((prev) => [
        { id: crypto.randomUUID(), title: title.trim(), body: body.trim(), createdAt: Date.now() },
        ...prev,
      ])
    }
    setEditingId(null)
    setTitle("")
    setBody("")
  }

  function startEdit(entry: Entry) {
    setEditingId(entry.id)
    setTitle(entry.title)
    setBody(entry.body)
  }

  function togglePin(id: string) {
    setEntries((prev) => prev.map((e) => (e.id === id ? { ...e, pinned: !e.pinned } : e)))
  }

  return (
    <main className="mx-auto min-h-screen max-w-xl px-4 py-10">
      <div className="mb-1 flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">daylog</h1>
        <div className="flex items-center gap-2">
          {entries.length > 0 && (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => downloadText("daylog.md", toMarkdown(entries), "text/markdown")}
              >
                Export md
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => downloadText("daylog.json", toJson(entries), "application/json")}
              >
                Export json
              </Button>
            </>
          )}
          <Button variant="outline" size="sm" onClick={() => setDark((d) => !d)}>
            {dark ? "Light" : "Dark"}
          </Button>
        </div>
      </div>
      <p className="text-muted-foreground mb-6 text-sm">
        one note a day, keep the fog away
        {entries.length > 0 && <span className="text-xs"> · {entries.length} saved</span>}
      </p>

      {entries.length > 0 && <ActivityStrip entries={entries} />}

      {entries.length > 0 && (
        <Input
          ref={searchRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") setQuery("")
          }}
          placeholder="Search entries"
          className="mb-6"
        />
      )}

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-base">
            {editingId ? "Edit entry" : "New entry"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault()
              saveEntry()
            }}
          >
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title (optional)"
            />
            <Textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              onKeyDown={(e) => {
                if ((e.metaKey || e.ctrlKey) && e.key === "Enter") saveEntry()
              }}
              placeholder="What happened today?"
              rows={3}
            />
            <div className="flex gap-2">
              <Button
                type="submit"
                disabled={!title.trim() && !body.trim()}
                className="w-full sm:w-auto"
              >
                {editingId ? "Save changes" : "Save entry"}
              </Button>
              {editingId && (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setEditingId(null)
                    setTitle("")
                    setBody("")
                  }}
                >
                  Cancel
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-3">
        {entries.length === 0 && (
          <p className="text-muted-foreground py-8 text-center text-sm">
            No entries yet — write the first one.
          </p>
        )}
        {entries.length > 0 && visible.length === 0 && (
          <p className="text-muted-foreground py-8 text-center text-sm">
            Nothing matches "{query.trim()}".
          </p>
        )}
        {ordered.map((entry) => (
          <EntryCard
            key={entry.id}
            entry={entry}
            onTogglePin={() => togglePin(entry.id)}
            onEdit={() => startEdit(entry)}
            onDelete={() => setEntries((prev) => prev.filter((e) => e.id !== entry.id))}
          />
        ))}
      </div>
    </main>
  )
}
