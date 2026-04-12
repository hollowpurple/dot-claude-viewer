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
} from 'lucide-react'
import { AppProvider, useApp, type Section } from './context/AppContext'
import { FileProvider } from './context/FileContext'
import { AppSidebar } from './components/Sidebar'
import { ClaudeMd } from './sections/ClaudeMd'
import { Settings as SettingsSection } from './sections/Settings'
import { Commands } from './sections/Commands'
import { OutputStyles } from './sections/OutputStyles'
import { Plans } from './sections/Plans'
import { Skills } from './sections/Skills'
import { Projects } from './sections/Projects'
import { Plugins } from './sections/Plugins'
import { History } from './sections/History'

const sectionMeta: Record<Section, { label: string; icon: React.ElementType; description: string }> =
  {
    'claude-md': {
      label: 'CLAUDE.md',
      icon: FileText,
      description: 'Global and project instructions',
    },
    settings: { label: 'Settings', icon: Settings, description: 'Configuration and preferences' },
    commands: { label: 'Commands', icon: Terminal, description: 'Custom slash commands' },
    skills: { label: 'Skills', icon: Sparkles, description: 'Installed skills and capabilities' },
    'output-styles': {
      label: 'Output Styles',
      icon: Palette,
      description: 'Response formatting styles',
    },
    plans: { label: 'Plans', icon: Map, description: 'Implementation plans' },
    projects: {
      label: 'Projects',
      icon: FolderOpen,
      description: 'Per-project configurations',
    },
    plugins: { label: 'Plugins', icon: Puzzle, description: 'Installed plugins' },
    history: { label: 'History', icon: Clock, description: 'Conversation event log' },
  }

function SectionContent(): React.JSX.Element {
  const { state } = useApp()

  switch (state.activeSection) {
    case 'claude-md':
      return <ClaudeMd />
    case 'settings':
      return <SettingsSection />
    case 'commands':
      return <Commands />
    case 'output-styles':
      return <OutputStyles />
    case 'plans':
      return <Plans />
    case 'skills':
      return <Skills />
    case 'projects':
      return <Projects />
    case 'plugins':
      return <Plugins />
    case 'history':
      return <History />
    default:
      return <p className="text-muted-foreground p-6">Section: {state.activeSection}</p>
  }
}

function SectionHeader(): React.JSX.Element {
  const { state } = useApp()
  const meta = sectionMeta[state.activeSection]
  const Icon = meta.icon

  return (
    <div className="shrink-0 border-b border-border px-6 py-4 flex items-center gap-3">
      <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
        <Icon className="h-4 w-4 text-primary" />
      </div>
      <div>
        <h2 className="text-sm font-semibold leading-none">{meta.label}</h2>
        <p className="text-xs text-muted-foreground mt-1">{meta.description}</p>
      </div>
    </div>
  )
}

function AppContent(): React.JSX.Element {
  const { state } = useApp()

  return (
    <div className="flex h-screen noise-bg">
      <AppSidebar />
      <main className="flex-1 min-w-0 flex flex-col overflow-hidden">
        <SectionHeader />
        <div key={state.activeSection} className="flex-1 min-h-0 overflow-auto animate-fade-in-up">
          <SectionContent />
        </div>
      </main>
    </div>
  )
}

function App(): React.JSX.Element {
  return (
    <AppProvider>
      <FileProvider>
        <div className="h-screen bg-background text-foreground">
          <AppContent />
        </div>
      </FileProvider>
    </AppProvider>
  )
}

export default App
