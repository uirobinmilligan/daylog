# daylog

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A minimal daily journal. One note a day, keep the fog away.

Built with React, Vite, TypeScript, Tailwind CSS and shadcn/ui.

Entries live in localStorage. Press <kbd>/</kbd> to jump to search, and export
the whole journal as Markdown or JSON from the header. Pin what matters, tag
entries and click a tag to filter, copy a single entry, or import a previous
JSON export back in.

## Getting started

```sh
pnpm install
pnpm dev
```

## Roadmap

- [x] Entry form with title + body
- [x] Entry list (newest first)
- [x] Persist entries to localStorage
- [x] Delete entries
- [x] Edit entries in place
- [x] Search entries
- [ ] Calendar heatmap of activity
- [ ] Markdown support in entry bodies
- [x] Export entries as JSON / Markdown
- [x] Pin entries to the top
- [x] Tag entries and filter by tag
- [x] Import entries from a JSON export

## License

MIT
