import { useEffect, useRef, useState } from "react"
import { useLocalStorage } from "@/hooks/use-local-storage"
import { type Entry } from "@/lib/entry"
import { EntryCard } from "@/components/entry-card"
import { EntryForm } from "@/components/entry-form"
import { ActivityStrip } from "@/components/activity-strip"
import { downloadText, toJson, toMarkdown } from "@/lib/export"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export default function App() {
  const [entries, setEntries] = useLocalStorage<Entry[]>("daylog.entries", [])
  const [title, setTitle] = useState("")
  const [body, setBody] = useState("")
  const [tags, setTags] = useState("")
  const [dark, setDark] = useLocalStorage<boolean>("daylog.theme", false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [query, setQuery] = useState("")
  const [tagFilter, setTagFilter] = useState<string | null>(null)
  const [order, setOrder] = useState<"newest" | "oldest">("newest")
  const searchRef = useRef<HTMLInputElement>(null)
  const importRef = useRef<HTMLInputElement>(null)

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
  const visible = entries.filter((e) => {
    if (tagFilter && !(e.tags ?? []).includes(tagFilter)) return false
    if (!needle) return true
    return `${e.title} ${e.body}`.toLowerCase().includes(needle)
  })
  const ordered = [...visible].sort((a, b) => {
    const pin = Number(b.pinned ?? false) - Number(a.pinned ?? false)
    if (pin !== 0) return pin
    return order === "oldest" ? a.createdAt - b.createdAt : b.createdAt - a.createdAt
  })

  function saveEntry() {
    if (!title.trim() && !body.trim()) return
    const parsedTags = tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)
    if (editingId) {
      setEntries((prev) =>
        prev.map((e) =>
          e.id === editingId
            ? { ...e, title: title.trim(), body: body.trim(), tags: parsedTags }
            : e,
        ),
      )
    } else {
      setEntries((prev) => [
        {
          id: crypto.randomUUID(),
          title: title.trim(),
          body: body.trim(),
          tags: parsedTags,
          createdAt: Date.now(),
        },
        ...prev,
      ])
    }
    setEditingId(null)
    setTitle("")
    setBody("")
    setTags("")
  }

  function startEdit(entry: Entry) {
    setEditingId(entry.id)
    setTitle(entry.title)
    setBody(entry.body)
    setTags((entry.tags ?? []).join(", "))
  }

  function togglePin(id: string) {
    setEntries((prev) => prev.map((e) => (e.id === id ? { ...e, pinned: !e.pinned } : e)))
  }

  function importEntries(file: File) {
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result))
        if (!Array.isArray(parsed)) return
        const valid = parsed.filter(
          (e): e is Entry =>
            typeof e?.id === "string" &&
            typeof e?.title === "string" &&
            typeof e?.body === "string" &&
            typeof e?.createdAt === "number",
        )
        setEntries((prev) => {
          const ids = new Set(prev.map((e) => e.id))
          return [...valid.filter((e) => !ids.has(e.id)), ...prev]
        })
      } catch {
        // ignore malformed files
      }
    }
    reader.readAsText(file)
  }

  return (
    <main className="mx-auto min-h-screen max-w-xl px-4 py-10">
      <div className="mb-1 flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">daylog</h1>
        <div className="flex items-center gap-2">
          <input
            ref={importRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) importEntries(file)
              e.target.value = ""
            }}
          />
          <Button variant="outline" size="sm" onClick={() => importRef.current?.click()}>
            Import
          </Button>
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

      {tagFilter && (
        <button
          type="button"
          onClick={() => setTagFilter(null)}
          className="text-muted-foreground mb-4 text-xs"
        >
          #{tagFilter} ×
        </button>
      )}

      {visible.length > 1 && (
        <Button
          variant="ghost"
          size="sm"
          className="text-muted-foreground mb-6 h-7 px-2 text-xs"
          onClick={() => setOrder((o) => (o === "newest" ? "oldest" : "newest"))}
        >
          {order === "newest" ? "Oldest first" : "Newest first"}
        </Button>
      )}

      <EntryForm
        title={title}
        body={body}
        tags={tags}
        editing={editingId !== null}
        onChangeTitle={setTitle}
        onChangeBody={setBody}
        onChangeTags={setTags}
        onSave={saveEntry}
        onCancel={() => {
          setEditingId(null)
          setTitle("")
          setBody("")
          setTags("")
        }}
      />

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
            onTagClick={(t) => setTagFilter(t === tagFilter ? null : t)}
            onEdit={() => startEdit(entry)}
            onDelete={() => {
              if (confirm("Delete this entry?"))
                setEntries((prev) => prev.filter((e) => e.id !== entry.id))
            }}
          />
        ))}
      </div>
    </main>
  )
}
