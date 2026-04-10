import { useState, useEffect } from 'react'
import { ChevronRight, ChevronDown, Folder, File } from 'lucide-react'
import { ScrollArea } from './ui/scroll-area'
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
