import { formatEntryDate, formatRelativeDate, type Entry } from "@/lib/entry"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { toEntryMarkdown } from "@/lib/export"

type EntryCardProps = {
  entry: Entry
  onEdit: () => void
  onTogglePin: () => void
  onTagClick: (tag: string) => void
  onDelete: () => void
}

export function EntryCard({ entry, onEdit, onTogglePin, onTagClick, onDelete }: EntryCardProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-base">
            {entry.title || entry.body.slice(0, 40)}
          </CardTitle>
          <div className="flex items-center gap-1">
            <p className="text-muted-foreground text-xs">
              {formatRelativeDate(entry.createdAt)} · {formatEntryDate(entry.createdAt)}
            </p>
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground h-7 px-2 text-xs"
              onClick={onTogglePin}
            >
              {entry.pinned ? "Unpin" : "Pin"}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground h-7 px-2 text-xs"
              onClick={() => navigator.clipboard.writeText(toEntryMarkdown(entry))}
            >
              Copy
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground h-7 px-2 text-xs"
              onClick={onEdit}
            >
              Edit
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground h-7 px-2 text-xs"
              onClick={onDelete}
            >
              Delete
            </Button>
          </div>
        </div>
        {entry.tags?.length ? (
          <div className="flex flex-wrap gap-1">
            {entry.tags.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => onTagClick(t)}
                className="bg-muted text-muted-foreground rounded px-1.5 py-0.5 text-xs"
              >
                #{t}
              </button>
            ))}
          </div>
        ) : null}
      </CardHeader>
      {entry.body && <CardContent className="text-sm">{entry.body}</CardContent>}
    </Card>
  )
}
