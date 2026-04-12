import { contextBridge, ipcRenderer } from 'electron'

interface DirEntry {
  name: string
  type: 'file' | 'directory'
  size: number
  modified: string
}

const api = {
  // .claude directory methods
  readFile: (relativePath: string): Promise<string> =>
    ipcRenderer.invoke('fs:read-file', relativePath),
  readDir: (relativePath: string): Promise<DirEntry[]> =>
    ipcRenderer.invoke('fs:read-dir', relativePath),
  readJson: (relativePath: string): Promise<unknown> =>
    ipcRenderer.invoke('fs:read-json', relativePath),
  exists: (relativePath: string): Promise<boolean> =>
    ipcRenderer.invoke('fs:exists', relativePath),
  // .ai directory methods
  aiReadFile: (relativePath: string): Promise<string> =>
    ipcRenderer.invoke('ai:read-file', relativePath),
  aiReadDir: (relativePath: string): Promise<DirEntry[]> =>
    ipcRenderer.invoke('ai:read-dir', relativePath),
  aiExists: (relativePath: string): Promise<boolean> =>
    ipcRenderer.invoke('ai:exists', relativePath),
}

contextBridge.exposeInMainWorld('api', api)
