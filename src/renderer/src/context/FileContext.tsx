import { createContext, useContext, useReducer, type ReactNode } from 'react'

interface FileCache {
  [path: string]: string
}

interface DirCache {
  [path: string]: DirEntry[]
}

interface FileState {
  files: FileCache
  dirs: DirCache
}

type FileAction =
  | { type: 'CACHE_FILE'; path: string; content: string }
  | { type: 'CACHE_DIR'; path: string; entries: DirEntry[] }
  | { type: 'CLEAR_CACHE' }

const initialState: FileState = {
  files: {},
  dirs: {},
}

function fileReducer(state: FileState, action: FileAction): FileState {
  switch (action.type) {
    case 'CACHE_FILE':
      return { ...state, files: { ...state.files, [action.path]: action.content } }
    case 'CACHE_DIR':
      return { ...state, dirs: { ...state.dirs, [action.path]: action.entries } }
    case 'CLEAR_CACHE':
      return initialState
    default:
      return state
  }
}

const FileContext = createContext<{
  state: FileState
  dispatch: React.Dispatch<FileAction>
} | null>(null)

export function FileProvider({ children }: { children: ReactNode }): React.JSX.Element {
  const [state, dispatch] = useReducer(fileReducer, initialState)
  return <FileContext.Provider value={{ state, dispatch }}>{children}</FileContext.Provider>
}

export function useFileCache(): { state: FileState; dispatch: React.Dispatch<FileAction> } {
  const context = useContext(FileContext)
  if (!context) throw new Error('useFileCache must be used within FileProvider')
  return context
}
