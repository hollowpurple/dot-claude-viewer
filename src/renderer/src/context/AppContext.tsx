import { createContext, useContext, useReducer, type ReactNode } from 'react'

export type Section =
  | 'claude-md'
  | 'settings'
  | 'commands'
  | 'skills'
  | 'output-styles'
  | 'plans'
  | 'projects'
  | 'plugins'
  | 'history'

interface AppState {
  activeSection: Section
  basePath: string
}

type AppAction =
  | { type: 'SET_SECTION'; section: Section }
  | { type: 'SET_BASE_PATH'; path: string }

const initialState: AppState = {
  activeSection: 'claude-md',
  basePath: '~/.claude',
}

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_SECTION':
      return { ...state, activeSection: action.section }
    case 'SET_BASE_PATH':
      return { ...state, basePath: action.path }
    default:
      return state
  }
}

const AppContext = createContext<{
  state: AppState
  dispatch: React.Dispatch<AppAction>
} | null>(null)

export function AppProvider({ children }: { children: ReactNode }): React.JSX.Element {
  const [state, dispatch] = useReducer(appReducer, initialState)
  return <AppContext.Provider value={{ state, dispatch }}>{children}</AppContext.Provider>
}

export function useApp(): { state: AppState; dispatch: React.Dispatch<AppAction> } {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp must be used within AppProvider')
  return context
}
