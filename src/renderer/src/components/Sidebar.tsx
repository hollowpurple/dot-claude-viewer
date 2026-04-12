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
  Eye,
} from 'lucide-react'
import { useApp, type Section } from '../context/AppContext'
import { useFileCache } from '../context/FileContext'
import { cn } from '../lib/utils'

interface NavGroup {
  label: string
  items: { id: Section; label: string; icon: React.ElementType }[]
}

const navGroups: NavGroup[] = [
  {
    label: 'Configuration',
    items: [
      { id: 'claude-md', label: 'CLAUDE.md', icon: FileText },
      { id: 'settings', label: 'Settings', icon: Settings },
    ],
  },
  {
    label: 'Extensions',
    items: [
      { id: 'commands', label: 'Commands', icon: Terminal },
      { id: 'skills', label: 'Skills', icon: Sparkles },
      { id: 'output-styles', label: 'Output Styles', icon: Palette },
      { id: 'plugins', label: 'Plugins', icon: Puzzle },
    ],
  },
  {
    label: 'Workspace',
    items: [
      { id: 'plans', label: 'Plans', icon: Map },
      { id: 'projects', label: 'Projects', icon: FolderOpen },
      { id: 'history', label: 'History', icon: Clock },
    ],
  },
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
    <aside className="w-[232px] shrink-0 border-r border-sidebar-border bg-sidebar text-sidebar-foreground flex flex-col h-full">
      {/* Brand header */}
      <div className="px-5 pt-5 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="h-7 w-7 rounded-lg bg-primary/15 flex items-center justify-center">
            <Eye className="h-3.5 w-3.5 text-primary" />
          </div>
          <div>
            <h1 className="text-sm font-semibold tracking-tight leading-none">
              dot-claude
            </h1>
            <p className="text-[10px] text-muted-foreground tracking-widest uppercase mt-0.5">
              viewer
            </p>
          </div>
        </div>
      </div>

      {/* Directory indicator */}
      <div className="mx-3 mb-3">
        <button
          onClick={handleChangeDir}
          className="w-full flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground px-2.5 py-2 rounded-md border border-border/60 hover:border-border hover:bg-accent/50 transition-all duration-150"
          title="Change directory"
        >
          <FolderCog className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate font-mono text-[11px]">{state.basePath}</span>
        </button>
      </div>

      {/* Navigation groups */}
      <nav className="flex-1 overflow-y-auto px-3 pb-4">
        {navGroups.map((group, groupIndex) => (
          <div key={group.label} className={cn(groupIndex > 0 && 'mt-5')}>
            <p className="text-[10px] font-semibold text-muted-foreground/70 uppercase tracking-widest px-2.5 mb-1.5">
              {group.label}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const isActive = state.activeSection === item.id
                return (
                  <li key={item.id}>
                    <button
                      onClick={() => dispatch({ type: 'SET_SECTION', section: item.id })}
                      className={cn(
                        'w-full text-left text-[13px] px-2.5 py-1.5 rounded-md flex items-center gap-2.5 transition-all duration-150 relative',
                        'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                        isActive &&
                          'bg-sidebar-accent text-sidebar-accent-foreground font-medium sidebar-glow'
                      )}
                    >
                      <item.icon
                        className={cn(
                          'h-4 w-4 shrink-0 transition-colors duration-150',
                          isActive ? 'text-primary' : 'text-muted-foreground'
                        )}
                      />
                      <span>{item.label}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  )
}
