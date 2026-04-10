# dot-claude-viewer Design Spec

## Overview

A desktop application for browsing and viewing the contents of a user's `~/.claude/` directory. Built with Electron + React, it provides a sidebar-navigated interface for inspecting Claude Code configuration, plans, projects, plugins, history, and more. Designed for eventual editing support.

## Tech Stack

- **Runtime:** Electron (desktop app, native file access)
- **Renderer:** React 18
- **Build toolchain:** electron-vite
- **Styling:** Tailwind CSS + shadcn/ui
- **Theme:** Dark by default

## Architecture: Single-window with IPC File Access

The Electron main process handles all file system operations. The React renderer communicates via IPC channels to request file reads. The renderer never imports `fs` or `path` directly.

### IPC Channels

| Channel | Input | Output | Purpose |
|---|---|---|---|
| `fs:read-file` | relative path (string) | file content (string) | Read a single file |
| `fs:read-dir` | relative path (string) | array of `{name, type, size, modified}` | List directory contents |
| `fs:read-json` | relative path (string) | parsed JSON object | Read and parse a JSON file |
| `fs:exists` | relative path (string) | boolean | Check if a path exists |
| `dialog:open-directory` | none | selected path (string or null) | Native directory picker |

### Path Resolution & Security

The app stores the base `.claude` directory path in the main process (defaults to `~/.claude/`). All IPC calls use relative paths from that base, and the main process resolves them — preventing the renderer from requesting arbitrary files outside `.claude/`.

## Application Shell

- **Layout:** Fixed sidebar (~240px) on the left, content area fills the rest
- **Window:** Standard Electron window with native title bar, default size 1200x800
- **Sidebar header:** App title ("dot-claude viewer") + button to change the `.claude` directory
- **Navigation:** 9 sidebar items, each with an icon and label

## Sidebar Sections & Content Rendering

| Section | Source | Renderer |
|---|---|---|
| **CLAUDE.md** | `CLAUDE.md` | Markdown viewer (`react-markdown` + `remark-gfm`) |
| **Settings** | `settings.json` | Syntax-highlighted JSON viewer |
| **Commands** | `commands/*.md` | List-detail: file list + markdown preview |
| **Skills** | `skills/*/SKILL.md` + assets | Tree view + markdown/code preview |
| **Output Styles** | `output-styles/*.md` | List-detail: file list + markdown preview |
| **Plans** | `plans/*.md` | List-detail: file list + markdown preview |
| **Projects** | `projects/*/` (memory files, session dirs) | Tree view grouped by project, expandable |
| **Plugins** | `plugins/cache/*/*/` (plugin.json, commands, skills) | Tree view + JSON/markdown preview |
| **History** | `history.jsonl` | Scrollable list of parsed JSONL entries, expandable |

### Shared Patterns

- Sections with multiple files use a **list-detail layout**: file list (~200px) on the left, content preview on the right
- Markdown: `react-markdown` + `remark-gfm`
- JSON: syntax highlighting via `react-json-view-lite` or shadcn code block
- Code (`.ts`, `.js`): syntax highlighting via `shiki` or `highlight.js`

## Data Flow & State

### State Management

React Context + `useReducer` — two contexts:

- **`AppContext`** — active `.claude` base path, selected sidebar section
- **`FileContext`** — caches loaded file contents; cleared when base directory changes

### Loading Pattern

1. Section component mounts, calls `window.api.readDir()` to get file list
2. User clicks a file, calls `window.api.readFile()` to load content
3. Results cached in `FileContext` until base directory changes

### Directory Picker

Sidebar header button opens Electron's native `dialog.showOpenDialog` via `dialog:open-directory` IPC channel. Selecting a new directory clears the file cache and reloads the active section.

## Project Structure

```
dot-claude-viewer/
├── electron.vite.config.ts
├── package.json
├── tailwind.config.js
├── tsconfig.json
├── src/
│   ├── main/
│   │   ├── index.ts              # Electron main process entry
│   │   └── ipc.ts                # IPC channel handlers (fileService)
│   ├── preload/
│   │   └── index.ts              # contextBridge exposing window.api
│   └── renderer/
│       ├── index.html
│       ├── main.tsx              # React entry point
│       ├── App.tsx               # Shell layout (sidebar + content area)
│       ├── components/
│       │   ├── Sidebar.tsx       # Navigation sidebar
│       │   ├── MarkdownViewer.tsx
│       │   ├── JsonViewer.tsx
│       │   ├── CodeViewer.tsx
│       │   └── FileList.tsx      # Reusable list-detail file picker
│       ├── sections/
│       │   ├── ClaudeMd.tsx
│       │   ├── Settings.tsx
│       │   ├── Commands.tsx
│       │   ├── Skills.tsx
│       │   ├── OutputStyles.tsx
│       │   ├── Plans.tsx
│       │   ├── Projects.tsx
│       │   ├── Plugins.tsx
│       │   └── History.tsx
│       ├── context/
│       │   ├── AppContext.tsx
│       │   └── FileContext.tsx
│       ├── lib/
│       │   └── utils.ts          # shadcn utility (cn helper)
│       └── styles/
│           └── globals.css       # Tailwind base + shadcn theme
```

## Future Considerations

- **Editing:** Add write IPC channels (`fs:write-file`, `fs:write-json`) and swap viewers for editor components (e.g., Monaco or CodeMirror)
- **File watching:** Use `fs.watch` in the main process to detect external changes and refresh the cache
- **Search:** Global search across all files in the `.claude` directory
