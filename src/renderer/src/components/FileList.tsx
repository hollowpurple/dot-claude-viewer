import { useState, useEffect } from 'react'
import { ScrollArea } from './ui/scroll-area'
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
