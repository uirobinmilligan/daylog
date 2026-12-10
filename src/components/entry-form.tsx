import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

type EntryFormProps = {
  title: string
  body: string
  tags: string
  editing: boolean
  onChangeTitle: (value: string) => void
  onChangeBody: (value: string) => void
  onChangeTags: (value: string) => void
  onSave: () => void
  onCancel: () => void
}

export function EntryForm({
  title,
  body,
  tags,
  editing,
  onChangeTitle,
  onChangeBody,
  onChangeTags,
  onSave,
  onCancel,
}: EntryFormProps) {
  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle className="text-base">{editing ? "Edit entry" : "New entry"}</CardTitle>
      </CardHeader>
      <CardContent>
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault()
            onSave()
          }}
        >
          <Input
            value={title}
            onChange={(e) => onChangeTitle(e.target.value)}
            placeholder="Title (optional)"
          />
          <Input
            value={tags}
            onChange={(e) => onChangeTags(e.target.value)}
            placeholder="Tags (comma separated, optional)"
          />
          <Textarea
            value={body}
            onChange={(e) => onChangeBody(e.target.value)}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === "Enter") onSave()
            }}
            placeholder="What happened today?"
            rows={3}
          />
          <p className="text-muted-foreground text-xs">
            {body.trim() ? body.trim().split(/\s+/).length : 0} words
          </p>
          <div className="flex gap-2">
            <Button
              type="submit"
              disabled={!title.trim() && !body.trim()}
              className="w-full sm:w-auto"
            >
              {editing ? "Save changes" : "Save entry"}
            </Button>
            {editing && (
              <Button type="button" variant="ghost" onClick={onCancel}>
                Cancel
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
