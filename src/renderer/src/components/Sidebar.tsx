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
import {
  Sidebar as ShadcnSidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from './ui/sidebar'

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
    <ShadcnSidebar>
      <SidebarHeader className="p-4 border-b border-border">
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
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.id}>
                  <SidebarMenuButton
                    isActive={state.activeSection === item.id}
                    onClick={() => dispatch({ type: 'SET_SECTION', section: item.id })}
                  >
                    <item.icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </ShadcnSidebar>
  )
}
