interface DirEntry {
  name: string
  type: 'file' | 'directory'
  size: number
  modified: string
}

interface ClaudeApi {
  // .claude directory methods
  readFile: (relativePath: string) => Promise<string>
  readDir: (relativePath: string) => Promise<DirEntry[]>
  readJson: (relativePath: string) => Promise<unknown>
  exists: (relativePath: string) => Promise<boolean>
  // .ai directory methods
  aiReadFile: (relativePath: string) => Promise<string>
  aiReadDir: (relativePath: string) => Promise<DirEntry[]>
  aiExists: (relativePath: string) => Promise<boolean>
}

interface Window {
  api: ClaudeApi
}
