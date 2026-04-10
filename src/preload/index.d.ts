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
