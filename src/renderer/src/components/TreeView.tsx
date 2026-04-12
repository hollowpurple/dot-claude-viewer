import { useState, useEffect } from 'react'
import { ChevronRight, ChevronDown, Folder, File, FolderOpen } from 'lucide-react'
import { cn } from '../lib/utils'
import { useResizable } from '../hooks/use-resizable'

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
          'w-full text-left text-[13px] px-2 py-1.5 rounded-md flex items-center gap-2 truncate transition-all duration-150',
          'hover:bg-accent hover:text-accent-foreground',
          selectedPath === node.path && 'bg-accent text-accent-foreground font-medium'
        )}
        style={{ paddingLeft: `${depth * 14 + 8}px` }}
      >
        {/* Spacer matching chevron width so file icon aligns with folder icon */}
        <span className="h-3.5 w-3.5 shrink-0" />
        <File
          className={cn(
            'h-3.5 w-3.5 shrink-0 transition-colors',
            selectedPath === node.path ? 'text-primary' : 'text-muted-foreground'
          )}
        />
        <span className="truncate">{node.name}</span>
      </button>
    )
  }

  return (
    <div>
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full text-left text-[13px] px-2 py-1.5 rounded-md flex items-center gap-2 hover:bg-accent hover:text-accent-foreground transition-all duration-150"
        style={{ paddingLeft: `${depth * 14 + 8}px` }}
      >
        {expanded ? (
          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
        ) : (
          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
        )}
        {expanded ? (
          <FolderOpen className="h-3.5 w-3.5 shrink-0 text-primary/70" />
        ) : (
          <Folder className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
        )}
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

type ReadDirFn = (path: string) => Promise<{ name: string; type: 'file' | 'directory'; size: number; modified: string }[]>
type ReadFileFn = (path: string) => Promise<string>

interface TreeViewProps {
  basePath: string
  renderContent: (content: string, fileName: string) => React.JSX.Element
  readDir?: ReadDirFn
  readFile?: ReadFileFn
}

async function buildTree(dirPath: string, readDirFn: ReadDirFn): Promise<TreeNodeData[]> {
  const entries = await readDirFn(dirPath)
  const nodes: TreeNodeData[] = []

  for (const entry of entries) {
    const entryPath = `${dirPath}/${entry.name}`
    if (entry.type === 'directory') {
      const children = await buildTree(entryPath, readDirFn)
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

export function TreeView({ basePath, renderContent, readDir: readDirProp, readFile: readFileProp }: TreeViewProps): React.JSX.Element {
  const [tree, setTree] = useState<TreeNodeData[]>([])
  const [selectedPath, setSelectedPath] = useState<string | null>(null)
  const [content, setContent] = useState<string>('')
  const [loading, setLoading] = useState(true)
  const { width, handleMouseDown, isDragging } = useResizable({
    defaultWidth: 260,
    minWidth: 160,
    maxWidth: 480,
  })

  const readDirFn = readDirProp ?? window.api.readDir
  const readFileFn = readFileProp ?? window.api.readFile

  useEffect(() => {
    setLoading(true)
    buildTree(basePath, readDirFn)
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
    const fileContent = await readFileFn(filePath)
    setContent(fileContent)
  }

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-muted-foreground p-6">
        <div className="h-4 w-4 rounded-full border-2 border-muted-foreground/30 border-t-primary animate-spin" />
        <span className="text-sm">Loading tree...</span>
      </div>
    )
  }

  if (tree.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-muted-foreground py-20">
        <Folder className="h-10 w-10 mb-3 opacity-30" />
        <p className="text-sm font-medium">No files found</p>
        <p className="text-xs mt-1 opacity-60">This directory is empty</p>
      </div>
    )
  }

  return (
    <div className="flex h-full min-h-0">
      <div className="shrink-0 overflow-y-auto relative" style={{ width }}>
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
        <div
          onMouseDown={handleMouseDown}
          className={cn(
            'absolute top-0 right-0 w-[3px] h-full cursor-col-resize transition-colors duration-150 hover:bg-primary/30',
            isDragging && 'bg-primary/40'
          )}
        />
      </div>
      <div className="border-l border-border flex-1 overflow-y-auto">
        {selectedPath ? (
          <div key={selectedPath} className="p-5 animate-fade-in-up">
            {renderContent(content, selectedPath)}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
            <File className="h-8 w-8 mb-2 opacity-20" />
            <p className="text-sm">Select a file to view</p>
          </div>
        )}
      </div>
    </div>
  )
}
