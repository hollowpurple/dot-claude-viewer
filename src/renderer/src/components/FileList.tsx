import { useState, useEffect } from 'react'
import { FileText } from 'lucide-react'
import { cn } from '../lib/utils'
import { useResizable } from '../hooks/use-resizable'

function formatTimestamp(iso: string): string {
  const date = new Date(iso)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

  if (diffDays === 0) {
    return `Today, ${date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}`
  }
  if (diffDays === 1) {
    return `Yesterday, ${date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}`
  }
  if (diffDays < 7) {
    return `${diffDays}d ago`
  }
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: now.getFullYear() !== date.getFullYear() ? 'numeric' : undefined })
}

interface FileListProps {
  dirPath: string
  filterExtension?: string
  sortBy?: 'name' | 'modified'
  showTimestamp?: boolean
  renderContent: (content: string, fileName: string) => React.JSX.Element
}

export function FileList({
  dirPath,
  filterExtension,
  sortBy = 'name',
  showTimestamp = false,
  renderContent,
}: FileListProps): React.JSX.Element {
  const [files, setFiles] = useState<DirEntry[]>([])
  const [selectedFile, setSelectedFile] = useState<string | null>(null)
  const [content, setContent] = useState<string>('')
  const [loading, setLoading] = useState(true)
  const { width, handleMouseDown, isDragging } = useResizable({
    defaultWidth: 240,
    minWidth: 160,
    maxWidth: 480,
  })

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
        if (sortBy === 'modified') {
          filtered.sort((a, b) => new Date(b.modified).getTime() - new Date(a.modified).getTime())
        } else {
          filtered.sort((a, b) => a.name.localeCompare(b.name))
        }
        setFiles(filtered)
        setLoading(false)
      })
      .catch(() => {
        setFiles([])
        setLoading(false)
      })
  }, [dirPath, filterExtension, sortBy])

  const handleSelect = async (fileName: string): Promise<void> => {
    setSelectedFile(fileName)
    const fileContent = await window.api.readFile(`${dirPath}/${fileName}`)
    setContent(fileContent)
  }

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-muted-foreground p-6">
        <div className="h-4 w-4 rounded-full border-2 border-muted-foreground/30 border-t-primary animate-spin" />
        <span className="text-sm">Loading files...</span>
      </div>
    )
  }

  if (files.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-muted-foreground py-20">
        <FileText className="h-10 w-10 mb-3 opacity-30" />
        <p className="text-sm font-medium">No files found</p>
        <p className="text-xs mt-1 opacity-60">This directory is empty</p>
      </div>
    )
  }

  return (
    <div className="flex h-full min-h-0">
      <div className="shrink-0 overflow-y-auto relative" style={{ width }}>
        <div className="p-2">
          {files.map((file) => (
            <button
              key={file.name}
              onClick={() => handleSelect(file.name)}
              className={cn(
                'w-full text-left text-[13px] px-3 py-2 rounded-md block transition-all duration-150',
                'hover:bg-accent hover:text-accent-foreground',
                selectedFile === file.name &&
                  'bg-accent text-accent-foreground font-medium'
              )}
              title={file.name}
            >
              <span className="block truncate">{file.name}</span>
              {showTimestamp && (
                <span className="block text-[11px] text-muted-foreground/70 truncate mt-0.5">
                  {formatTimestamp(file.modified)}
                </span>
              )}
            </button>
          ))}
        </div>
        <div
          onMouseDown={handleMouseDown}
          className={cn(
            'absolute top-0 right-0 w-[3px] h-full cursor-col-resize transition-colors duration-150 hover:bg-primary/30',
            isDragging && 'bg-primary/40'
          )}
        />
      </div>
      <div className="border-l border-border flex-1 overflow-y-auto">
        {selectedFile ? (
          <div key={selectedFile} className="p-5 animate-fade-in-up">
            {renderContent(content, selectedFile)}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
            <FileText className="h-8 w-8 mb-2 opacity-20" />
            <p className="text-sm">Select a file to view</p>
          </div>
        )}
      </div>
    </div>
  )
}
