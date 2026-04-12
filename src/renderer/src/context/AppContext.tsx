import { createContext, useContext, useReducer, type ReactNode } from 'react'

export type Section =
  | 'claude-md'
  | 'settings'
  | 'commands'
  | 'skills'
  | 'output-styles'
  | 'agents'
  | 'plans'
  | 'projects'
  | 'plugins'
  | 'history'
  | 'review-rules'
  | 'knowledge-base'

interface AppState {
  activeSection: Section
}

type AppAction = { type: 'SET_SECTION'; section: Section }

const initialState: AppState = {
  activeSection: 'claude-md',
}

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_SECTION':
      return { ...state, activeSection: action.section }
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
