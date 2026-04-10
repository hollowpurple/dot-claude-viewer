import { AppProvider, useApp } from './context/AppContext'
import { FileProvider } from './context/FileContext'
import { AppSidebar } from './components/Sidebar'
import { SidebarProvider, SidebarInset } from './components/ui/sidebar'

function AppContent(): React.JSX.Element {
  const { state } = useApp()

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <div className="flex-1 p-6 overflow-auto">
          <p className="text-muted-foreground">Active section: {state.activeSection}</p>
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
