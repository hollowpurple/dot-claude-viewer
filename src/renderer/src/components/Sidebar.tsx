import {
  FileText,
  Settings,
  Terminal,
  Sparkles,
  Palette,
  Map,
  FolderOpen,
  Puzzle,
  Clock,
  FolderCog,
} from 'lucide-react'
import { useApp, type Section } from '../context/AppContext'
import { useFileCache } from '../context/FileContext'
import { cn } from '../lib/utils'

const navItems: { id: Section; label: string; icon: React.ElementType }[] = [
  { id: 'claude-md', label: 'CLAUDE.md', icon: FileText },
  { id: 'settings', label: 'Settings', icon: Settings },
  { id: 'commands', label: 'Commands', icon: Terminal },
  { id: 'skills', label: 'Skills', icon: Sparkles },
  { id: 'output-styles', label: 'Output Styles', icon: Palette },
  { id: 'plans', label: 'Plans', icon: Map },
  { id: 'projects', label: 'Projects', icon: FolderOpen },
  { id: 'plugins', label: 'Plugins', icon: Puzzle },
  { id: 'history', label: 'History', icon: Clock },
]

export function AppSidebar(): React.JSX.Element {
  const { state, dispatch } = useApp()
  const { dispatch: fileDispatch } = useFileCache()

  const handleChangeDir = async (): Promise<void> => {
    const dir = await window.api.openDirectory()
    if (dir) {
      dispatch({ type: 'SET_BASE_PATH', path: dir })
      window.api.setBaseDir(dir)
      fileDispatch({ type: 'CLEAR_CACHE' })
    }
  }

  return (
    <aside className="w-[220px] shrink-0 border-r border-border bg-sidebar text-sidebar-foreground flex flex-col h-full">
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between">
          <h1 className="text-sm font-semibold tracking-tight">dot-claude viewer</h1>
          <button
            onClick={handleChangeDir}
            className="text-muted-foreground hover:text-foreground"
            title="Change directory"
          >
            <FolderCog className="h-4 w-4" />
          </button>
        </div>
        <p className="text-xs text-muted-foreground truncate mt-1">{state.basePath}</p>
      </div>
      <nav className="flex-1 overflow-y-auto p-2">
        <ul className="space-y-1">
          {navItems.map((item) => (
            <li key={item.id}>
              <button
                onClick={() => dispatch({ type: 'SET_SECTION', section: item.id })}
                className={cn(
                  'w-full text-left text-sm px-3 py-2 rounded-md flex items-center gap-2',
                  'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                  state.activeSection === item.id &&
                    'bg-sidebar-accent text-sidebar-accent-foreground font-medium'
                )}
              >
                <item.icon className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  )
}
