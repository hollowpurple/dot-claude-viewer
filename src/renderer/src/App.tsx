import { AppProvider } from './context/AppContext'
import { FileProvider } from './context/FileContext'

function App(): React.JSX.Element {
  return (
    <AppProvider>
      <FileProvider>
        <div className="h-screen bg-background text-foreground flex items-center justify-center">
          <h1 className="text-2xl font-bold">dot-claude viewer</h1>
        </div>
      </FileProvider>
    </AppProvider>
  )
}

export default App
