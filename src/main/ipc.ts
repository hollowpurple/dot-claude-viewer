import fs from 'node:fs/promises'
import path from 'node:path'
import { ipcMain } from 'electron'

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
      modified: stat.mtime.toISOString()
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

export function registerIpcHandlers(getBaseDir: () => string, getAiDir: () => string): void {
  // .claude directory handlers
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

  // .ai directory handlers
  ipcMain.handle('ai:read-file', async (_event, relativePath: string) => {
    return readFile(getAiDir(), relativePath)
  })

  ipcMain.handle('ai:read-dir', async (_event, relativePath: string) => {
    return readDir(getAiDir(), relativePath)
  })

  ipcMain.handle('ai:exists', async (_event, relativePath: string) => {
    return exists(getAiDir(), relativePath)
  })

}
