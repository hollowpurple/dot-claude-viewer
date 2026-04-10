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
