import { Eye } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { SECTION_META, NAV_GROUPS } from '../lib/section-meta'
import { cn } from '../lib/utils'

export function AppSidebar(): React.JSX.Element {
  const { state, dispatch } = useApp()

  return (
    <aside className="w-[232px] shrink-0 border-r border-sidebar-border bg-sidebar text-sidebar-foreground flex flex-col h-full">
      {/* Brand header */}
      <div className="px-5 pt-5 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="h-7 w-7 rounded-lg bg-primary/15 flex items-center justify-center">
            <Eye className="h-3.5 w-3.5 text-primary" />
          </div>
          <div>
            <h1 className="text-sm font-semibold tracking-tight leading-none">
              dot-viewer
            </h1>
            <p className="text-[10px] text-muted-foreground tracking-widest uppercase mt-0.5">
              .claude &amp; .ai
            </p>
          </div>
        </div>
      </div>

      {/* Navigation groups */}
      <nav className="flex-1 overflow-y-auto px-3 pb-4">
        {NAV_GROUPS.map((group, groupIndex) => (
          <div key={group.label} className={cn(groupIndex > 0 && 'mt-5')}>
            <p className="text-[10px] font-semibold text-muted-foreground/70 uppercase tracking-widest px-2.5 mb-1.5">
              {group.label}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((sectionId) => {
                const meta = SECTION_META[sectionId]
                const isActive = state.activeSection === sectionId
                const Icon = meta.icon
                return (
                  <li key={sectionId}>
                    <button
                      onClick={() => dispatch({ type: 'SET_SECTION', section: sectionId })}
                      className={cn(
                        'w-full text-left text-[13px] px-2.5 py-1.5 rounded-md flex items-center gap-2.5 transition-all duration-150 relative',
                        'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                        isActive &&
                          'bg-sidebar-accent text-sidebar-accent-foreground font-medium sidebar-glow'
                      )}
                    >
                      <Icon
                        className={cn(
                          'h-4 w-4 shrink-0 transition-colors duration-150',
                          isActive ? 'text-primary' : 'text-muted-foreground'
                        )}
                      />
                      <span>{meta.label}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  )
}
