import { contextBridge, ipcRenderer } from 'electron'

interface DirEntry {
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
  setBaseDir: (dir: string): void => {
    ipcRenderer.send('app:set-base-dir', dir)
  }
}

contextBridge.exposeInMainWorld('api', api)
