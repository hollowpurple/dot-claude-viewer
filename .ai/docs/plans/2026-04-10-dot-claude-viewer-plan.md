# dot-claude-viewer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build an Electron desktop app that lets users browse and inspect their `~/.claude/` directory through a sidebar-navigated interface with 9 data sections.

**Architecture:** Electron main process handles file system operations via IPC channels. React 18 renderer with shadcn/ui communicates through a preload-script bridge. State managed via React Context with file caching.

**Tech Stack:** Electron, electron-vite, React 18, TypeScript, Tailwind CSS, shadcn/ui, react-markdown, remark-gfm, shiki, vitest

**Spec:** `.ai/docs/designs/2026-04-10-dot-claude-viewer-design.md`

---

### Task 1: Project Scaffolding

**Files:**
- Create: `package.json`
- Create: `electron.vite.config.ts`
- Create: `tsconfig.json`
- Create: `tsconfig.node.json`
- Create: `tsconfig.web.json`
- Create: `src/main/index.ts`
- Create: `src/preload/index.ts`
- Create: `src/renderer/index.html`
- Create: `src/renderer/main.tsx`
- Create: `src/renderer/App.tsx`
- Create: `.gitignore`

- [ ] **Step 1: Scaffold with electron-vite CLI**

```bash
cd /Users/hollowpurple/Dev/experiments/dot-claude-viewer
npm create @quick-start/electron@latest . -- --template react-ts
```

Select options: current directory, react-ts template.

- [ ] **Step 2: Install dependencies**

```bash
npm install
```

- [ ] **Step 3: Verify the app launches**

```bash
npm run dev
```

Expected: An Electron window opens with the default electron-vite React template. Close it after verifying.

- [ ] **Step 4: Clean up template boilerplate**

Remove any template demo components, assets, and sample code from `src/renderer/`. Keep only the bare `App.tsx` with a placeholder:

```tsx
function App(): React.JSX.Element {
  return <div>dot-claude viewer</div>
}

export default App
```

Remove unused imports and assets from the renderer directory.

- [ ] **Step 5: Verify clean app still launches**

```bash
npm run dev
```

Expected: Window opens showing "dot-claude viewer" text.

- [ ] **Step 6: Commit**

```bash
git add .
git commit -m "chore: scaffold electron-vite react-ts project"
```

---

### Task 2: Tailwind CSS + shadcn/ui Setup

**Files:**
- Create: `tailwind.config.js`
- Create: `postcss.config.js`
- Create: `src/renderer/styles/globals.css`
- Create: `src/renderer/lib/utils.ts`
- Create: `components.json`

- [ ] **Step 1: Install Tailwind CSS**

```bash
npm install -D tailwindcss @tailwindcss/postcss postcss autoprefixer
```

- [ ] **Step 2: Create PostCSS config**

Create `postcss.config.js`:

```js
export default {
  plugins: {
    '@tailwindcss/postcss': {},
    autoprefixer: {},
  },
}
```

- [ ] **Step 3: Create Tailwind config**

Create `tailwind.config.js`:

```js
/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./src/renderer/**/*.{ts,tsx,html}'],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

- [ ] **Step 4: Create globals.css**

Create `src/renderer/styles/globals.css`:

```css
@import 'tailwindcss';
```

- [ ] **Step 5: Import globals.css in main.tsx**

In `src/renderer/main.tsx`, add the import:

```tsx
import './styles/globals.css'
```

- [ ] **Step 6: Initialize shadcn/ui**

```bash
npx shadcn@latest init
```

When prompted:
- Style: Default
- Base color: Zinc
- CSS variables: Yes
- CSS file path: `src/renderer/styles/globals.css`
- Tailwind config: `tailwind.config.js`  
- Components alias: `@renderer/components/ui`
- Utils alias: `@renderer/lib/utils`
- React Server Components: No

This will update `globals.css` with CSS variables for the dark theme and create `src/renderer/lib/utils.ts` with the `cn` helper.

- [ ] **Step 7: Add the `dark` class to the root HTML**

In `src/renderer/index.html`, add `class="dark"` to the `<html>` tag:

```html
<html class="dark">
```

- [ ] **Step 8: Verify Tailwind works**

Update `src/renderer/App.tsx`:

```tsx
function App(): React.JSX.Element {
  return (
    <div className="h-screen bg-background text-foreground flex items-center justify-center">
      <h1 className="text-2xl font-bold">dot-claude viewer</h1>
    </div>
  )
}

export default App
```

```bash
npm run dev
```

Expected: Window shows "dot-claude viewer" centered, using the dark theme colors.

- [ ] **Step 9: Commit**

```bash
git add .
git commit -m "chore: configure tailwind css and shadcn/ui with dark theme"
```

---

### Task 3: IPC File Service

**Files:**
- Create: `src/main/ipc.ts`
- Create: `src/main/__tests__/ipc.test.ts`
- Modify: `src/main/index.ts`

- [ ] **Step 1: Install vitest for main process tests**

```bash
npm install -D vitest
```

Add a test script to `package.json`:

```json
"scripts": {
  "test": "vitest run",
  "test:watch": "vitest"
}
```

- [ ] **Step 2: Write failing tests for the file service**

Create `src/main/__tests__/ipc.test.ts`:

```ts
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { readFile, readDir, readJson, exists } from '../ipc'

const testBaseDir = path.join(os.tmpdir(), 'dot-claude-viewer-test')

beforeAll(() => {
  fs.mkdirSync(testBaseDir, { recursive: true })
  fs.writeFileSync(path.join(testBaseDir, 'test.md'), '# Hello')
  fs.writeFileSync(path.join(testBaseDir, 'config.json'), '{"key": "value"}')
  fs.mkdirSync(path.join(testBaseDir, 'subdir'), { recursive: true })
  fs.writeFileSync(path.join(testBaseDir, 'subdir', 'nested.txt'), 'nested content')
})

afterAll(() => {
  fs.rmSync(testBaseDir, { recursive: true, force: true })
})

describe('readFile', () => {
  it('reads a file relative to base dir', async () => {
    const content = await readFile(testBaseDir, 'test.md')
    expect(content).toBe('# Hello')
  })

  it('throws for path traversal attempts', async () => {
    await expect(readFile(testBaseDir, '../../../etc/passwd')).rejects.toThrow()
  })
})

describe('readDir', () => {
  it('lists directory contents with metadata', async () => {
    const entries = await readDir(testBaseDir, '.')
    const names = entries.map((entry: { name: string }) => entry.name)
    expect(names).toContain('test.md')
    expect(names).toContain('config.json')
    expect(names).toContain('subdir')
  })

  it('includes type field for files and directories', async () => {
    const entries = await readDir(testBaseDir, '.')
    const fileEntry = entries.find((entry: { name: string }) => entry.name === 'test.md')
    const dirEntry = entries.find((entry: { name: string }) => entry.name === 'subdir')
    expect(fileEntry?.type).toBe('file')
    expect(dirEntry?.type).toBe('directory')
  })
})

describe('readJson', () => {
  it('reads and parses a JSON file', async () => {
    const data = await readJson(testBaseDir, 'config.json')
    expect(data).toEqual({ key: 'value' })
  })
})

describe('exists', () => {
  it('returns true for existing files', async () => {
    const result = await exists(testBaseDir, 'test.md')
    expect(result).toBe(true)
  })

  it('returns false for non-existing files', async () => {
    const result = await exists(testBaseDir, 'nope.txt')
    expect(result).toBe(false)
  })
})
```

- [ ] **Step 3: Run tests to verify they fail**

```bash
npm run test
```

Expected: FAIL — `readFile`, `readDir`, `readJson`, `exists` are not exported from `../ipc`.

- [ ] **Step 4: Implement the file service**

Create `src/main/ipc.ts`:

```ts
import fs from 'node:fs/promises'
import path from 'node:path'
import { ipcMain, dialog, BrowserWindow } from 'electron'

export interface DirEntry {
  name: string
  type: 'file' | 'directory'
  size: number
  modified: string
}

function resolveSafe(baseDir: string, relativePath: string): string {
  const resolved = path.resolve(baseDir, relativePath)
  if (!resolved.startsWith(path.resolve(baseDir))) {
    throw new Error('Path traversal detected')
  }
  return resolved
}

export async function readFile(baseDir: string, relativePath: string): Promise<string> {
  const fullPath = resolveSafe(baseDir, relativePath)
  return fs.readFile(fullPath, 'utf-8')
}

export async function readDir(baseDir: string, relativePath: string): Promise<DirEntry[]> {
  const fullPath = resolveSafe(baseDir, relativePath)
  const entries = await fs.readdir(fullPath, { withFileTypes: true })
  const results: DirEntry[] = []
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue
    const entryPath = path.join(fullPath, entry.name)
    const stat = await fs.stat(entryPath)
    results.push({
      name: entry.name,
      type: entry.isDirectory() ? 'directory' : 'file',
      size: stat.size,
      modified: stat.mtime.toISOString(),
    })
  }
  return results
}

export async function readJson(baseDir: string, relativePath: string): Promise<unknown> {
  const content = await readFile(baseDir, relativePath)
  return JSON.parse(content)
}

export async function exists(baseDir: string, relativePath: string): Promise<boolean> {
  try {
    const fullPath = resolveSafe(baseDir, relativePath)
    await fs.access(fullPath)
    return true
  } catch {
    return false
  }
}

export function registerIpcHandlers(getBaseDir: () => string): void {
  ipcMain.handle('fs:read-file', async (_event, relativePath: string) => {
    return readFile(getBaseDir(), relativePath)
  })

  ipcMain.handle('fs:read-dir', async (_event, relativePath: string) => {
    return readDir(getBaseDir(), relativePath)
  })

  ipcMain.handle('fs:read-json', async (_event, relativePath: string) => {
    return readJson(getBaseDir(), relativePath)
  })

  ipcMain.handle('fs:exists', async (_event, relativePath: string) => {
    return exists(getBaseDir(), relativePath)
  })

  ipcMain.handle('dialog:open-directory', async () => {
    const window = BrowserWindow.getFocusedWindow()
    if (!window) return null
    const result = await dialog.showOpenDialog(window, {
      properties: ['openDirectory'],
      title: 'Select .claude directory',
    })
    if (result.canceled) return null
    return result.filePaths[0]
  })
}
```

- [ ] **Step 5: Run tests to verify they pass**

```bash
npm run test
```

Expected: All 6 tests pass.

- [ ] **Step 6: Wire IPC handlers into main process**

Modify `src/main/index.ts` to import and register handlers. Add after the app setup:

```ts
import { registerIpcHandlers } from './ipc'
import os from 'node:os'
import path from 'node:path'

let baseDir = path.join(os.homedir(), '.claude')

registerIpcHandlers(() => baseDir)
```

Also expose a way to update `baseDir` when the directory picker is used — add an IPC listener:

```ts
import { ipcMain } from 'electron'

ipcMain.on('app:set-base-dir', (_event, newDir: string) => {
  baseDir = newDir
})
```

- [ ] **Step 7: Commit**

```bash
git add .
git commit -m "feat: add IPC file service with path traversal protection"
```

---

### Task 4: Preload Script + Type Declarations

**Files:**
- Modify: `src/preload/index.ts`
- Create: `src/preload/api.d.ts`

- [ ] **Step 1: Implement the preload script**

Replace `src/preload/index.ts`:

```ts
import { contextBridge, ipcRenderer } from 'electron'

export interface DirEntry {
  name: string
  type: 'file' | 'directory'
  size: number
  modified: string
}

const api = {
  readFile: (relativePath: string): Promise<string> =>
    ipcRenderer.invoke('fs:read-file', relativePath),
  readDir: (relativePath: string): Promise<DirEntry[]> =>
    ipcRenderer.invoke('fs:read-dir', relativePath),
  readJson: (relativePath: string): Promise<unknown> =>
    ipcRenderer.invoke('fs:read-json', relativePath),
  exists: (relativePath: string): Promise<boolean> =>
    ipcRenderer.invoke('fs:exists', relativePath),
  openDirectory: (): Promise<string | null> =>
    ipcRenderer.invoke('dialog:open-directory'),
  setBaseDir: (dir: string): void =>
    ipcRenderer.send('app:set-base-dir', dir),
}

contextBridge.exposeInMainWorld('api', api)
```

- [ ] **Step 2: Create type declarations for the renderer**

Create `src/preload/api.d.ts`:

```ts
interface DirEntry {
  name: string
  type: 'file' | 'directory'
  size: number
  modified: string
}

interface ClaudeApi {
  readFile: (relativePath: string) => Promise<string>
  readDir: (relativePath: string) => Promise<DirEntry[]>
  readJson: (relativePath: string) => Promise<unknown>
  exists: (relativePath: string) => Promise<boolean>
  openDirectory: () => Promise<string | null>
  setBaseDir: (dir: string) => void
}

interface Window {
  api: ClaudeApi
}
```

Ensure this file is included in `tsconfig.web.json` under `include` or `files` so the renderer can see `window.api`.

- [ ] **Step 3: Verify types work**

In `src/renderer/App.tsx`, add a temporary check:

```tsx
console.log(typeof window.api)
```

```bash
npm run dev
```

Expected: No TypeScript errors. Console logs "object" in DevTools.

Remove the console.log after verifying.

- [ ] **Step 4: Commit**

```bash
git add .
git commit -m "feat: add preload script with contextBridge API"
```

---

### Task 5: State Management (AppContext + FileContext)

**Files:**
- Create: `src/renderer/context/AppContext.tsx`
- Create: `src/renderer/context/FileContext.tsx`

- [ ] **Step 1: Create AppContext**

Create `src/renderer/context/AppContext.tsx`:

```tsx
import { createContext, useContext, useReducer, type ReactNode } from 'react'

export type Section =
  | 'claude-md'
  | 'settings'
  | 'commands'
  | 'skills'
  | 'output-styles'
  | 'plans'
  | 'projects'
  | 'plugins'
  | 'history'

interface AppState {
  activeSection: Section
  basePath: string
}

type AppAction =
  | { type: 'SET_SECTION'; section: Section }
  | { type: 'SET_BASE_PATH'; path: string }

const initialState: AppState = {
  activeSection: 'claude-md',
  basePath: '~/.claude',
}

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_SECTION':
      return { ...state, activeSection: action.section }
    case 'SET_BASE_PATH':
      return { ...state, basePath: action.path }
    default:
      return state
  }
}

const AppContext = createContext<{
  state: AppState
  dispatch: React.Dispatch<AppAction>
} | null>(null)

export function AppProvider({ children }: { children: ReactNode }): React.JSX.Element {
  const [state, dispatch] = useReducer(appReducer, initialState)
  return <AppContext.Provider value={{ state, dispatch }}>{children}</AppContext.Provider>
}

export function useApp(): { state: AppState; dispatch: React.Dispatch<AppAction> } {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp must be used within AppProvider')
  return context
}
```

- [ ] **Step 2: Create FileContext**

Create `src/renderer/context/FileContext.tsx`:

```tsx
import { createContext, useContext, useReducer, type ReactNode } from 'react'

interface FileCache {
  [path: string]: string
}

interface DirCache {
  [path: string]: DirEntry[]
}

interface FileState {
  files: FileCache
  dirs: DirCache
}

type FileAction =
  | { type: 'CACHE_FILE'; path: string; content: string }
  | { type: 'CACHE_DIR'; path: string; entries: DirEntry[] }
  | { type: 'CLEAR_CACHE' }

const initialState: FileState = {
  files: {},
  dirs: {},
}

function fileReducer(state: FileState, action: FileAction): FileState {
  switch (action.type) {
    case 'CACHE_FILE':
      return { ...state, files: { ...state.files, [action.path]: action.content } }
    case 'CACHE_DIR':
      return { ...state, dirs: { ...state.dirs, [action.path]: action.entries } }
    case 'CLEAR_CACHE':
      return initialState
    default:
      return state
  }
}

const FileContext = createContext<{
  state: FileState
  dispatch: React.Dispatch<FileAction>
} | null>(null)

export function FileProvider({ children }: { children: ReactNode }): React.JSX.Element {
  const [state, dispatch] = useReducer(fileReducer, initialState)
  return <FileContext.Provider value={{ state, dispatch }}>{children}</FileContext.Provider>
}

export function useFileCache(): { state: FileState; dispatch: React.Dispatch<FileAction> } {
  const context = useContext(FileContext)
  if (!context) throw new Error('useFileCache must be used within FileProvider')
  return context
}
```

- [ ] **Step 3: Wrap App with providers**

In `src/renderer/App.tsx`:

```tsx
import { AppProvider } from './context/AppContext'
import { FileProvider } from './context/FileContext'

function App(): React.JSX.Element {
  return (
    <AppProvider>
      <FileProvider>
        <div className="h-screen bg-background text-foreground flex items-center justify-center">
          <h1 className="text-2xl font-bold">dot-claude viewer</h1>
        </div>
      </FileProvider>
    </AppProvider>
  )
}

export default App
```

- [ ] **Step 4: Verify app still launches**

```bash
npm run dev
```

Expected: No errors, app renders as before.

- [ ] **Step 5: Commit**

```bash
git add .
git commit -m "feat: add AppContext and FileContext state management"
```

---

### Task 6: App Shell + Sidebar

**Files:**
- Create: `src/renderer/components/Sidebar.tsx`
- Modify: `src/renderer/App.tsx`

- [ ] **Step 1: Install shadcn sidebar and button components**

```bash
npx shadcn@latest add sidebar button scroll-area separator tooltip
```

- [ ] **Step 2: Create the Sidebar component**

Create `src/renderer/components/Sidebar.tsx`:

```tsx
import {
  FileText,
  Settings,
  Terminal,
  Sparkles,
  Palette,
  Map,
  FolderOpen,
  Puzzle,
  Clock,
  FolderCog,
} from 'lucide-react'
import { useApp, type Section } from '../context/AppContext'
import { useFileCache } from '../context/FileContext'
import {
  Sidebar as ShadcnSidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '../components/ui/sidebar'

const navItems: { id: Section; label: string; icon: React.ElementType }[] = [
  { id: 'claude-md', label: 'CLAUDE.md', icon: FileText },
  { id: 'settings', label: 'Settings', icon: Settings },
  { id: 'commands', label: 'Commands', icon: Terminal },
  { id: 'skills', label: 'Skills', icon: Sparkles },
  { id: 'output-styles', label: 'Output Styles', icon: Palette },
  { id: 'plans', label: 'Plans', icon: Map },
  { id: 'projects', label: 'Projects', icon: FolderOpen },
  { id: 'plugins', label: 'Plugins', icon: Puzzle },
  { id: 'history', label: 'History', icon: Clock },
]

export function AppSidebar(): React.JSX.Element {
  const { state, dispatch } = useApp()
  const { dispatch: fileDispatch } = useFileCache()

  const handleChangeDir = async (): Promise<void> => {
    const dir = await window.api.openDirectory()
    if (dir) {
      dispatch({ type: 'SET_BASE_PATH', path: dir })
      window.api.setBaseDir(dir)
      fileDispatch({ type: 'CLEAR_CACHE' })
    }
  }

  return (
    <ShadcnSidebar>
      <SidebarHeader className="p-4 border-b border-border">
        <div className="flex items-center justify-between">
          <h1 className="text-sm font-semibold tracking-tight">dot-claude viewer</h1>
          <button
            onClick={handleChangeDir}
            className="text-muted-foreground hover:text-foreground"
            title="Change directory"
          >
            <FolderCog className="h-4 w-4" />
          </button>
        </div>
        <p className="text-xs text-muted-foreground truncate mt-1">{state.basePath}</p>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.id}>
                  <SidebarMenuButton
                    isActive={state.activeSection === item.id}
                    onClick={() => dispatch({ type: 'SET_SECTION', section: item.id })}
                  >
                    <item.icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </ShadcnSidebar>
  )
}
```

- [ ] **Step 3: Update App.tsx with shell layout**

```tsx
import { AppProvider } from './context/AppContext'
import { FileProvider } from './context/FileContext'
import { AppSidebar } from './components/Sidebar'
import { SidebarProvider, SidebarInset } from './components/ui/sidebar'
import { useApp } from './context/AppContext'

function AppContent(): React.JSX.Element {
  const { state } = useApp()

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <div className="flex-1 p-6 overflow-auto">
          <p className="text-muted-foreground">
            Active section: {state.activeSection}
          </p>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

function App(): React.JSX.Element {
  return (
    <AppProvider>
      <FileProvider>
        <div className="h-screen bg-background text-foreground">
          <AppContent />
        </div>
      </FileProvider>
    </AppProvider>
  )
}

export default App
```

- [ ] **Step 4: Verify the shell renders**

```bash
npm run dev
```

Expected: Sidebar with 9 navigation items on the left. Clicking items updates the "Active section:" text in the content area. Directory picker button shows in sidebar header.

- [ ] **Step 5: Commit**

```bash
git add .
git commit -m "feat: add app shell with sidebar navigation"
```

---

### Task 7: Viewer Components (Markdown, JSON, Code)

**Files:**
- Create: `src/renderer/components/MarkdownViewer.tsx`
- Create: `src/renderer/components/JsonViewer.tsx`
- Create: `src/renderer/components/CodeViewer.tsx`

- [ ] **Step 1: Install rendering dependencies**

```bash
npm install react-markdown remark-gfm react-json-view-lite shiki
```

- [ ] **Step 2: Create MarkdownViewer**

Create `src/renderer/components/MarkdownViewer.tsx`:

```tsx
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

interface MarkdownViewerProps {
  content: string
}

export function MarkdownViewer({ content }: MarkdownViewerProps): React.JSX.Element {
  return (
    <div className="prose prose-invert prose-sm max-w-none">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
    </div>
  )
}
```

- [ ] **Step 3: Install Tailwind Typography plugin**

```bash
npm install -D @tailwindcss/typography
```

Add to `tailwind.config.js` plugins:

```js
plugins: [require('@tailwindcss/typography')],
```

- [ ] **Step 4: Create JsonViewer**

Create `src/renderer/components/JsonViewer.tsx`:

```tsx
import { JsonView, darkStyles } from 'react-json-view-lite'
import 'react-json-view-lite/dist/index.css'

interface JsonViewerProps {
  data: unknown
}

export function JsonViewer({ data }: JsonViewerProps): React.JSX.Element {
  return (
    <div className="text-sm font-mono">
      <JsonView data={data} style={darkStyles} />
    </div>
  )
}
```

- [ ] **Step 5: Create CodeViewer**

Create `src/renderer/components/CodeViewer.tsx`:

```tsx
import { useEffect, useState } from 'react'
import { createHighlighter, type Highlighter } from 'shiki'

interface CodeViewerProps {
  content: string
  language?: string
}

let highlighterPromise: Promise<Highlighter> | null = null

function getHighlighter(): Promise<Highlighter> {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighter({
      themes: ['github-dark'],
      langs: ['typescript', 'javascript', 'json', 'markdown', 'bash', 'html', 'css', 'yaml'],
    })
  }
  return highlighterPromise
}

export function CodeViewer({ content, language = 'text' }: CodeViewerProps): React.JSX.Element {
  const [html, setHtml] = useState<string>('')

  useEffect(() => {
    let cancelled = false
    getHighlighter().then((highlighter) => {
      if (cancelled) return
      const loadedLangs = highlighter.getLoadedLanguages()
      const lang = loadedLangs.includes(language) ? language : 'text'
      const result = highlighter.codeToHtml(content, {
        lang,
        theme: 'github-dark',
      })
      setHtml(result)
    })
    return () => {
      cancelled = true
    }
  }, [content, language])

  if (!html) {
    return (
      <pre className="text-sm font-mono p-4 bg-zinc-900 rounded overflow-auto">
        <code>{content}</code>
      </pre>
    )
  }

  return (
    <div
      className="text-sm [&_pre]:p-4 [&_pre]:rounded [&_pre]:overflow-auto"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
```

- [ ] **Step 6: Verify components render**

Temporarily render each viewer in `AppContent` with test data to confirm they work:

```tsx
<MarkdownViewer content="# Hello\n\n**Bold** and `code`" />
<JsonViewer data={{ key: 'value', nested: { a: 1 } }} />
<CodeViewer content="const x: number = 42" language="typescript" />
```

```bash
npm run dev
```

Expected: Markdown renders with proper formatting, JSON renders as an expandable tree, code renders with syntax highlighting.

Remove test data after verifying.

- [ ] **Step 7: Commit**

```bash
git add .
git commit -m "feat: add MarkdownViewer, JsonViewer, and CodeViewer components"
```

---

### Task 8: FileList Component (List-Detail Layout)

**Files:**
- Create: `src/renderer/components/FileList.tsx`

- [ ] **Step 1: Install shadcn scroll-area if not already installed**

```bash
npx shadcn@latest add scroll-area
```

(May already be installed from Task 6.)

- [ ] **Step 2: Create FileList component**

Create `src/renderer/components/FileList.tsx`:

```tsx
import { useState, useEffect } from 'react'
import { ScrollArea } from '../components/ui/scroll-area'
import { cn } from '../lib/utils'

interface FileListProps {
  dirPath: string
  filterExtension?: string
  renderContent: (content: string, fileName: string) => React.JSX.Element
}

export function FileList({
  dirPath,
  filterExtension,
  renderContent,
}: FileListProps): React.JSX.Element {
  const [files, setFiles] = useState<DirEntry[]>([])
  const [selectedFile, setSelectedFile] = useState<string | null>(null)
  const [content, setContent] = useState<string>('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    setSelectedFile(null)
    setContent('')
    window.api
      .readDir(dirPath)
      .then((entries) => {
        let filtered = entries.filter((entry) => entry.type === 'file')
        if (filterExtension) {
          filtered = filtered.filter((entry) => entry.name.endsWith(filterExtension))
        }
        filtered.sort((a, b) => a.name.localeCompare(b.name))
        setFiles(filtered)
        setLoading(false)
      })
      .catch(() => {
        setFiles([])
        setLoading(false)
      })
  }, [dirPath, filterExtension])

  const handleSelect = async (fileName: string): Promise<void> => {
    setSelectedFile(fileName)
    const fileContent = await window.api.readFile(`${dirPath}/${fileName}`)
    setContent(fileContent)
  }

  if (loading) {
    return <p className="text-muted-foreground p-4">Loading...</p>
  }

  if (files.length === 0) {
    return <p className="text-muted-foreground p-4">No files found.</p>
  }

  return (
    <div className="flex h-full">
      <ScrollArea className="w-[200px] border-r border-border shrink-0">
        <div className="p-2">
          {files.map((file) => (
            <button
              key={file.name}
              onClick={() => handleSelect(file.name)}
              className={cn(
                'w-full text-left text-sm px-3 py-2 rounded-md truncate',
                'hover:bg-accent hover:text-accent-foreground',
                selectedFile === file.name && 'bg-accent text-accent-foreground'
              )}
            >
              {file.name}
            </button>
          ))}
        </div>
      </ScrollArea>
      <ScrollArea className="flex-1">
        <div className="p-4">
          {selectedFile ? (
            renderContent(content, selectedFile)
          ) : (
            <p className="text-muted-foreground">Select a file to view</p>
          )}
        </div>
      </ScrollArea>
    </div>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add .
git commit -m "feat: add FileList list-detail layout component"
```

---

### Task 9: ClaudeMd Section

**Files:**
- Create: `src/renderer/sections/ClaudeMd.tsx`

- [ ] **Step 1: Create ClaudeMd section**

Create `src/renderer/sections/ClaudeMd.tsx`:

```tsx
import { useEffect, useState } from 'react'
import { MarkdownViewer } from '../components/MarkdownViewer'
import { ScrollArea } from '../components/ui/scroll-area'

export function ClaudeMd(): React.JSX.Element {
  const [content, setContent] = useState<string>('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    window.api
      .readFile('CLAUDE.md')
      .then((data) => {
        setContent(data)
        setLoading(false)
      })
      .catch(() => {
        setError('CLAUDE.md not found')
        setLoading(false)
      })
  }, [])

  if (loading) return <p className="text-muted-foreground">Loading...</p>
  if (error) return <p className="text-muted-foreground">{error}</p>

  return (
    <ScrollArea className="h-full">
      <div className="p-4">
        <MarkdownViewer content={content} />
      </div>
    </ScrollArea>
  )
}
```

- [ ] **Step 2: Wire into App.tsx**

In the `AppContent` component, replace the placeholder content with a section router:

```tsx
import { ClaudeMd } from './sections/ClaudeMd'

function SectionContent(): React.JSX.Element {
  const { state } = useApp()

  switch (state.activeSection) {
    case 'claude-md':
      return <ClaudeMd />
    default:
      return <p className="text-muted-foreground p-4">Section: {state.activeSection}</p>
  }
}
```

Use `<SectionContent />` in place of the placeholder `<p>` tag inside `SidebarInset`.

- [ ] **Step 3: Verify it renders CLAUDE.md**

```bash
npm run dev
```

Expected: Clicking "CLAUDE.md" in the sidebar shows the rendered markdown content of `~/.claude/CLAUDE.md`.

- [ ] **Step 4: Commit**

```bash
git add .
git commit -m "feat: add ClaudeMd section with markdown rendering"
```

---

### Task 10: Settings Section

**Files:**
- Create: `src/renderer/sections/Settings.tsx`
- Modify: `src/renderer/App.tsx` (add to section router)

- [ ] **Step 1: Create Settings section**

Create `src/renderer/sections/Settings.tsx`:

```tsx
import { useEffect, useState } from 'react'
import { JsonViewer } from '../components/JsonViewer'
import { ScrollArea } from '../components/ui/scroll-area'

export function Settings(): React.JSX.Element {
  const [data, setData] = useState<unknown>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    window.api
      .readJson('settings.json')
      .then((json) => {
        setData(json)
        setLoading(false)
      })
      .catch(() => {
        setError('settings.json not found')
        setLoading(false)
      })
  }, [])

  if (loading) return <p className="text-muted-foreground">Loading...</p>
  if (error) return <p className="text-muted-foreground">{error}</p>

  return (
    <ScrollArea className="h-full">
      <div className="p-4">
        <JsonViewer data={data} />
      </div>
    </ScrollArea>
  )
}
```

- [ ] **Step 2: Add to section router**

In the `SectionContent` switch in `App.tsx`:

```tsx
import { Settings } from './sections/Settings'

case 'settings':
  return <Settings />
```

- [ ] **Step 3: Verify**

```bash
npm run dev
```

Expected: Clicking "Settings" shows the parsed JSON from `settings.json` in an expandable tree view.

- [ ] **Step 4: Commit**

```bash
git add .
git commit -m "feat: add Settings section with JSON viewer"
```

---

### Task 11: Commands Section

**Files:**
- Create: `src/renderer/sections/Commands.tsx`
- Modify: `src/renderer/App.tsx` (add to section router)

- [ ] **Step 1: Create Commands section**

Create `src/renderer/sections/Commands.tsx`:

```tsx
import { FileList } from '../components/FileList'
import { MarkdownViewer } from '../components/MarkdownViewer'

export function Commands(): React.JSX.Element {
  return (
    <FileList
      dirPath="commands"
      filterExtension=".md"
      renderContent={(content) => <MarkdownViewer content={content} />}
    />
  )
}
```

- [ ] **Step 2: Add to section router**

```tsx
import { Commands } from './sections/Commands'

case 'commands':
  return <Commands />
```

- [ ] **Step 3: Verify**

```bash
npm run dev
```

Expected: Clicking "Commands" shows file list on the left with `.md` files. Clicking a file shows rendered markdown on the right.

- [ ] **Step 4: Commit**

```bash
git add .
git commit -m "feat: add Commands section"
```

---

### Task 12: Output Styles Section

**Files:**
- Create: `src/renderer/sections/OutputStyles.tsx`
- Modify: `src/renderer/App.tsx` (add to section router)

- [ ] **Step 1: Create OutputStyles section**

Create `src/renderer/sections/OutputStyles.tsx`:

```tsx
import { FileList } from '../components/FileList'
import { MarkdownViewer } from '../components/MarkdownViewer'

export function OutputStyles(): React.JSX.Element {
  return (
    <FileList
      dirPath="output-styles"
      filterExtension=".md"
      renderContent={(content) => <MarkdownViewer content={content} />}
    />
  )
}
```

- [ ] **Step 2: Add to section router**

```tsx
import { OutputStyles } from './sections/OutputStyles'

case 'output-styles':
  return <OutputStyles />
```

- [ ] **Step 3: Verify**

```bash
npm run dev
```

Expected: Shows output style markdown files in list-detail view.

- [ ] **Step 4: Commit**

```bash
git add .
git commit -m "feat: add Output Styles section"
```

---

### Task 13: Plans Section

**Files:**
- Create: `src/renderer/sections/Plans.tsx`
- Modify: `src/renderer/App.tsx` (add to section router)

- [ ] **Step 1: Create Plans section**

Create `src/renderer/sections/Plans.tsx`:

```tsx
import { FileList } from '../components/FileList'
import { MarkdownViewer } from '../components/MarkdownViewer'

export function Plans(): React.JSX.Element {
  return (
    <FileList
      dirPath="plans"
      filterExtension=".md"
      renderContent={(content) => <MarkdownViewer content={content} />}
    />
  )
}
```

- [ ] **Step 2: Add to section router**

```tsx
import { Plans } from './sections/Plans'

case 'plans':
  return <Plans />
```

- [ ] **Step 3: Verify**

```bash
npm run dev
```

Expected: Shows plan markdown files in list-detail view.

- [ ] **Step 4: Commit**

```bash
git add .
git commit -m "feat: add Plans section"
```

---

### Task 14: Skills Section

**Files:**
- Create: `src/renderer/components/TreeView.tsx`
- Create: `src/renderer/sections/Skills.tsx`
- Modify: `src/renderer/App.tsx` (add to section router)

- [ ] **Step 1: Create a reusable TreeView component**

Create `src/renderer/components/TreeView.tsx`:

```tsx
import { useState, useEffect } from 'react'
import { ChevronRight, ChevronDown, Folder, File } from 'lucide-react'
import { ScrollArea } from '../components/ui/scroll-area'
import { cn } from '../lib/utils'

interface TreeNodeData {
  name: string
  type: 'file' | 'directory'
  path: string
  children?: TreeNodeData[]
}

interface TreeNodeProps {
  node: TreeNodeData
  depth: number
  selectedPath: string | null
  onSelect: (path: string) => void
}

function TreeNode({ node, depth, selectedPath, onSelect }: TreeNodeProps): React.JSX.Element {
  const [expanded, setExpanded] = useState(depth < 1)

  if (node.type === 'file') {
    return (
      <button
        onClick={() => onSelect(node.path)}
        className={cn(
          'w-full text-left text-sm px-2 py-1 rounded-md flex items-center gap-1.5 truncate',
          'hover:bg-accent hover:text-accent-foreground',
          selectedPath === node.path && 'bg-accent text-accent-foreground'
        )}
        style={{ paddingLeft: `${depth * 12 + 8}px` }}
      >
        <File className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
        <span className="truncate">{node.name}</span>
      </button>
    )
  }

  return (
    <div>
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full text-left text-sm px-2 py-1 rounded-md flex items-center gap-1.5 hover:bg-accent hover:text-accent-foreground"
        style={{ paddingLeft: `${depth * 12 + 8}px` }}
      >
        {expanded ? (
          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
        ) : (
          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
        )}
        <Folder className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
        <span className="truncate">{node.name}</span>
      </button>
      {expanded && node.children && (
        <div>
          {node.children.map((child) => (
            <TreeNode
              key={child.path}
              node={child}
              depth={depth + 1}
              selectedPath={selectedPath}
              onSelect={onSelect}
            />
          ))}
        </div>
      )}
    </div>
  )
}

interface TreeViewProps {
  basePath: string
  renderContent: (content: string, fileName: string) => React.JSX.Element
}

async function buildTree(dirPath: string): Promise<TreeNodeData[]> {
  const entries = await window.api.readDir(dirPath)
  const nodes: TreeNodeData[] = []

  for (const entry of entries) {
    const entryPath = `${dirPath}/${entry.name}`
    if (entry.type === 'directory') {
      const children = await buildTree(entryPath)
      nodes.push({ name: entry.name, type: 'directory', path: entryPath, children })
    } else {
      nodes.push({ name: entry.name, type: 'file', path: entryPath })
    }
  }

  return nodes.sort((a, b) => {
    if (a.type === b.type) return a.name.localeCompare(b.name)
    return a.type === 'directory' ? -1 : 1
  })
}

export function TreeView({ basePath, renderContent }: TreeViewProps): React.JSX.Element {
  const [tree, setTree] = useState<TreeNodeData[]>([])
  const [selectedPath, setSelectedPath] = useState<string | null>(null)
  const [content, setContent] = useState<string>('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    buildTree(basePath)
      .then((nodes) => {
        setTree(nodes)
        setLoading(false)
      })
      .catch(() => {
        setTree([])
        setLoading(false)
      })
  }, [basePath])

  const handleSelect = async (filePath: string): Promise<void> => {
    setSelectedPath(filePath)
    const fileContent = await window.api.readFile(filePath)
    setContent(fileContent)
  }

  if (loading) return <p className="text-muted-foreground p-4">Loading...</p>
  if (tree.length === 0) return <p className="text-muted-foreground p-4">No files found.</p>

  return (
    <div className="flex h-full">
      <ScrollArea className="w-[240px] border-r border-border shrink-0">
        <div className="p-2">
          {tree.map((node) => (
            <TreeNode
              key={node.path}
              node={node}
              depth={0}
              selectedPath={selectedPath}
              onSelect={handleSelect}
            />
          ))}
        </div>
      </ScrollArea>
      <ScrollArea className="flex-1">
        <div className="p-4">
          {selectedPath ? (
            renderContent(content, selectedPath)
          ) : (
            <p className="text-muted-foreground">Select a file to view</p>
          )}
        </div>
      </ScrollArea>
    </div>
  )
}
```

- [ ] **Step 2: Create Skills section**

Create `src/renderer/sections/Skills.tsx`:

```tsx
import { TreeView } from '../components/TreeView'
import { MarkdownViewer } from '../components/MarkdownViewer'
import { CodeViewer } from '../components/CodeViewer'

function getLanguage(fileName: string): string {
  const ext = fileName.split('.').pop() ?? ''
  const langMap: Record<string, string> = {
    ts: 'typescript',
    tsx: 'typescript',
    js: 'javascript',
    jsx: 'javascript',
    json: 'json',
    md: 'markdown',
    html: 'html',
    css: 'css',
    yaml: 'yaml',
    yml: 'yaml',
    sh: 'bash',
    bash: 'bash',
  }
  return langMap[ext] ?? 'text'
}

export function Skills(): React.JSX.Element {
  return (
    <TreeView
      basePath="skills"
      renderContent={(content, fileName) => {
        if (fileName.endsWith('.md')) {
          return <MarkdownViewer content={content} />
        }
        return <CodeViewer content={content} language={getLanguage(fileName)} />
      }}
    />
  )
}
```

- [ ] **Step 3: Add to section router**

```tsx
import { Skills } from './sections/Skills'

case 'skills':
  return <Skills />
```

- [ ] **Step 4: Verify**

```bash
npm run dev
```

Expected: Skills section shows a tree view of skill directories. Clicking a `.md` file shows rendered markdown; clicking a code file shows syntax-highlighted code.

- [ ] **Step 5: Commit**

```bash
git add .
git commit -m "feat: add TreeView component and Skills section"
```

---

### Task 15: Projects Section

**Files:**
- Create: `src/renderer/sections/Projects.tsx`
- Modify: `src/renderer/App.tsx` (add to section router)

- [ ] **Step 1: Create Projects section**

Create `src/renderer/sections/Projects.tsx`:

```tsx
import { TreeView } from '../components/TreeView'
import { MarkdownViewer } from '../components/MarkdownViewer'
import { JsonViewer } from '../components/JsonViewer'
import { CodeViewer } from '../components/CodeViewer'

export function Projects(): React.JSX.Element {
  return (
    <TreeView
      basePath="projects"
      renderContent={(content, fileName) => {
        if (fileName.endsWith('.md')) {
          return <MarkdownViewer content={content} />
        }
        if (fileName.endsWith('.json')) {
          try {
            const data = JSON.parse(content)
            return <JsonViewer data={data} />
          } catch {
            return <CodeViewer content={content} language="json" />
          }
        }
        return <CodeViewer content={content} />
      }}
    />
  )
}
```

- [ ] **Step 2: Add to section router**

```tsx
import { Projects } from './sections/Projects'

case 'projects':
  return <Projects />
```

- [ ] **Step 3: Verify**

```bash
npm run dev
```

Expected: Shows project directories in a tree. Expanding a project shows memory files and session UUIDs. Files render with appropriate viewers.

- [ ] **Step 4: Commit**

```bash
git add .
git commit -m "feat: add Projects section"
```

---

### Task 16: Plugins Section

**Files:**
- Create: `src/renderer/sections/Plugins.tsx`
- Modify: `src/renderer/App.tsx` (add to section router)

- [ ] **Step 1: Create Plugins section**

Create `src/renderer/sections/Plugins.tsx`:

```tsx
import { TreeView } from '../components/TreeView'
import { MarkdownViewer } from '../components/MarkdownViewer'
import { JsonViewer } from '../components/JsonViewer'
import { CodeViewer } from '../components/CodeViewer'

export function Plugins(): React.JSX.Element {
  return (
    <TreeView
      basePath="plugins"
      renderContent={(content, fileName) => {
        if (fileName.endsWith('.md')) {
          return <MarkdownViewer content={content} />
        }
        if (fileName.endsWith('.json')) {
          try {
            const data = JSON.parse(content)
            return <JsonViewer data={data} />
          } catch {
            return <CodeViewer content={content} language="json" />
          }
        }
        const ext = fileName.split('.').pop() ?? ''
        const langMap: Record<string, string> = {
          ts: 'typescript',
          tsx: 'typescript',
          js: 'javascript',
          html: 'html',
          css: 'css',
        }
        return <CodeViewer content={content} language={langMap[ext] ?? 'text'} />
      }}
    />
  )
}
```

- [ ] **Step 2: Add to section router**

```tsx
import { Plugins } from './sections/Plugins'

case 'plugins':
  return <Plugins />
```

- [ ] **Step 3: Verify**

```bash
npm run dev
```

Expected: Shows plugin directories (plannotator, coderabbit) in a tree. Clicking `plugin.json` shows JSON viewer. Clicking markdown/code files shows appropriate rendering.

- [ ] **Step 4: Commit**

```bash
git add .
git commit -m "feat: add Plugins section"
```

---

### Task 17: History Section

**Files:**
- Create: `src/renderer/sections/History.tsx`
- Modify: `src/renderer/App.tsx` (add to section router)

- [ ] **Step 1: Install shadcn collapsible and badge**

```bash
npx shadcn@latest add collapsible badge
```

- [ ] **Step 2: Create History section**

Create `src/renderer/sections/History.tsx`:

```tsx
import { useEffect, useState } from 'react'
import { ScrollArea } from '../components/ui/scroll-area'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '../components/ui/collapsible'
import { Badge } from '../components/ui/badge'
import { ChevronRight } from 'lucide-react'
import { JsonViewer } from '../components/JsonViewer'

interface HistoryEntry {
  [key: string]: unknown
}

export function History(): React.JSX.Element {
  const [entries, setEntries] = useState<HistoryEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    window.api
      .readFile('history.jsonl')
      .then((content) => {
        const lines = content.trim().split('\n').filter(Boolean)
        const parsed = lines.map((line) => {
          try {
            return JSON.parse(line) as HistoryEntry
          } catch {
            return { raw: line } as HistoryEntry
          }
        })
        setEntries(parsed.reverse())
        setLoading(false)
      })
      .catch(() => {
        setError('history.jsonl not found')
        setLoading(false)
      })
  }, [])

  if (loading) return <p className="text-muted-foreground p-4">Loading...</p>
  if (error) return <p className="text-muted-foreground p-4">{error}</p>

  return (
    <ScrollArea className="h-full">
      <div className="p-4 space-y-1">
        <p className="text-xs text-muted-foreground mb-4">{entries.length} entries</p>
        {entries.map((entry, entryIndex) => {
          const type = (entry.type as string) ?? 'unknown'
          const timestamp = (entry.timestamp as string) ?? (entry.ts as string) ?? ''
          const preview =
            (entry.message as string) ??
            (entry.prompt as string) ??
            type
          return (
            <Collapsible key={entryIndex}>
              <CollapsibleTrigger className="w-full text-left text-sm px-3 py-2 rounded-md hover:bg-accent hover:text-accent-foreground flex items-center gap-2 group">
                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform group-data-[state=open]:rotate-90" />
                <Badge variant="outline" className="text-xs shrink-0">
                  {type}
                </Badge>
                {timestamp && (
                  <span className="text-xs text-muted-foreground shrink-0">
                    {new Date(timestamp).toLocaleString()}
                  </span>
                )}
                <span className="truncate text-muted-foreground">{preview}</span>
              </CollapsibleTrigger>
              <CollapsibleContent className="pl-8 pr-3 py-2">
                <JsonViewer data={entry} />
              </CollapsibleContent>
            </Collapsible>
          )
        })}
      </div>
    </ScrollArea>
  )
}
```

- [ ] **Step 3: Add to section router**

```tsx
import { History } from './sections/History'

case 'history':
  return <History />
```

- [ ] **Step 4: Verify**

```bash
npm run dev
```

Expected: History section shows a scrollable list of JSONL entries (newest first). Each entry shows type badge and timestamp. Clicking expands to show full JSON.

- [ ] **Step 5: Commit**

```bash
git add .
git commit -m "feat: add History section with JSONL parsing"
```

---

### Task 18: Final Wiring & Polish

**Files:**
- Modify: `src/renderer/App.tsx` (ensure all sections are wired)
- Modify: `src/main/index.ts` (ensure window settings)

- [ ] **Step 1: Verify all 9 sections are in the router**

Confirm `SectionContent` in `App.tsx` has all cases:

```tsx
import { ClaudeMd } from './sections/ClaudeMd'
import { Settings } from './sections/Settings'
import { Commands } from './sections/Commands'
import { Skills } from './sections/Skills'
import { OutputStyles } from './sections/OutputStyles'
import { Plans } from './sections/Plans'
import { Projects } from './sections/Projects'
import { Plugins } from './sections/Plugins'
import { History } from './sections/History'

function SectionContent(): React.JSX.Element {
  const { state } = useApp()

  switch (state.activeSection) {
    case 'claude-md':
      return <ClaudeMd />
    case 'settings':
      return <Settings />
    case 'commands':
      return <Commands />
    case 'skills':
      return <Skills />
    case 'output-styles':
      return <OutputStyles />
    case 'plans':
      return <Plans />
    case 'projects':
      return <Projects />
    case 'plugins':
      return <Plugins />
    case 'history':
      return <History />
  }
}
```

- [ ] **Step 2: Set window defaults in main process**

In `src/main/index.ts`, ensure the `BrowserWindow` is created with:

```ts
const mainWindow = new BrowserWindow({
  width: 1200,
  height: 800,
  title: 'dot-claude viewer',
  webPreferences: {
    preload: join(__dirname, '../preload/index.js'),
    sandbox: false,
  },
})
```

- [ ] **Step 3: Full manual test**

```bash
npm run dev
```

Test each section:
1. CLAUDE.md — renders markdown
2. Settings — renders JSON tree
3. Commands — list-detail with markdown files
4. Skills — tree view with markdown/code
5. Output Styles — list-detail with markdown files
6. Plans — list-detail with markdown files
7. Projects — tree view with project directories
8. Plugins — tree view with plugin files
9. History — collapsible JSONL entries
10. Directory picker — changes base path, reloads data

- [ ] **Step 4: Commit**

```bash
git add .
git commit -m "feat: wire all sections and finalize app shell"
```
