import { AppProvider, useApp } from './context/AppContext'
import { FileProvider } from './context/FileContext'
import { AppSidebar } from './components/Sidebar'
import { SidebarProvider, SidebarInset } from './components/ui/sidebar'
import { ClaudeMd } from './sections/ClaudeMd'

function SectionContent(): React.JSX.Element {
  const { state } = useApp()

  switch (state.activeSection) {
    case 'claude-md':
      return <ClaudeMd />
    default:
      return <p className="text-muted-foreground p-4">Section: {state.activeSection}</p>
  }
}

function AppContent(): React.JSX.Element {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <SectionContent />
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
