import { AppProvider, useApp } from './context/AppContext'
import { FileProvider } from './context/FileContext'
import { SECTION_META } from './lib/section-meta'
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
import { Agents } from './sections/Agents'
import { ReviewRules } from './sections/ReviewRules'
import { KnowledgeBase } from './sections/KnowledgeBase'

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
    case 'agents':
      return <Agents />
    case 'plugins':
      return <Plugins />
    case 'history':
      return <History />
    case 'review-rules':
      return <ReviewRules />
    case 'knowledge-base':
      return <KnowledgeBase />
    default:
      return <p className="text-muted-foreground p-6">Section: {state.activeSection}</p>
  }
}

function SectionHeader(): React.JSX.Element {
  const { state } = useApp()
  const meta = SECTION_META[state.activeSection]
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
