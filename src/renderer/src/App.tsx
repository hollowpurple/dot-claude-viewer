import { AppProvider, useApp } from './context/AppContext'
import { FileProvider } from './context/FileContext'
import { AppSidebar } from './components/Sidebar'
import { SidebarProvider, SidebarInset } from './components/ui/sidebar'
import { ClaudeMd } from './sections/ClaudeMd'
import { Settings } from './sections/Settings'
import { Commands } from './sections/Commands'
import { OutputStyles } from './sections/OutputStyles'
import { Plans } from './sections/Plans'
import { Skills } from './sections/Skills'
import { Projects } from './sections/Projects'
import { Plugins } from './sections/Plugins'
import { History } from './sections/History'

function SectionContent(): React.JSX.Element {
  const { state } = useApp()

  switch (state.activeSection) {
    case 'claude-md':
      return <ClaudeMd />
    case 'settings':
      return <Settings />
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
      return <p className="text-muted-foreground p-4">Section: {state.activeSection}</p>
  }
}

function AppContent(): React.JSX.Element {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="h-screen overflow-hidden">
        <div className="h-full overflow-auto">
          <SectionContent />
        </div>
      </SidebarInset>
    </SidebarProvider>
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
