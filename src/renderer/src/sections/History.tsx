import { useEffect, useMemo, useState } from 'react'
import { ScrollArea } from '../components/ui/scroll-area'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '../components/ui/collapsible'
import { Badge } from '../components/ui/badge'
import { ChevronRight, Clock, FolderOpen, MessageSquare } from 'lucide-react'
import { JsonViewer } from '../components/JsonViewer'

interface HistoryEntry {
  display?: string
  timestamp?: number
  project?: string
  sessionId?: string
  [key: string]: unknown
}

interface SessionGroup {
  sessionId: string
  entries: HistoryEntry[]
  firstTimestamp: number
  lastTimestamp: number
}

interface ProjectGroup {
  project: string
  projectName: string
  sessions: SessionGroup[]
  totalEntries: number
}

function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function formatTime(ts: number): string {
  return new Date(ts).toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  })
}

function groupByProject(entries: HistoryEntry[]): ProjectGroup[] {
  const projectMap = new Map<string, Map<string, HistoryEntry[]>>()

  for (const entry of entries) {
    const project = entry.project ?? 'Unknown'
    const sessionId = entry.sessionId ?? 'unknown'

    if (!projectMap.has(project)) {
      projectMap.set(project, new Map())
    }
    const sessionMap = projectMap.get(project)!
    if (!sessionMap.has(sessionId)) {
      sessionMap.set(sessionId, [])
    }
    sessionMap.get(sessionId)!.push(entry)
  }

  const projects: ProjectGroup[] = []

  for (const [project, sessionMap] of projectMap) {
    const sessions: SessionGroup[] = []

    for (const [sessionId, sessionEntries] of sessionMap) {
      const timestamps = sessionEntries
        .map((entry) => entry.timestamp ?? 0)
        .filter((ts) => ts > 0)

      sessions.push({
        sessionId,
        entries: sessionEntries,
        firstTimestamp:
          timestamps.length > 0
            ? timestamps.reduce((min, ts) => (ts < min ? ts : min), timestamps[0])
            : 0,
        lastTimestamp:
          timestamps.length > 0
            ? timestamps.reduce((max, ts) => (ts > max ? ts : max), timestamps[0])
            : 0,
      })
    }

    sessions.sort((a, b) => b.lastTimestamp - a.lastTimestamp)

    const projectName = project.split('/').pop() ?? project

    projects.push({
      project,
      projectName,
      sessions,
      totalEntries: sessions.reduce((sum, session) => sum + session.entries.length, 0),
    })
  }

  projects.sort((a, b) => {
    const latestA = a.sessions[0]?.lastTimestamp ?? 0
    const latestB = b.sessions[0]?.lastTimestamp ?? 0
    return latestB - latestA
  })

  return projects
}

function EntryRow({ entry }: { entry: HistoryEntry }): React.JSX.Element {
  const display = entry.display ?? ''
  const timestamp = entry.timestamp ?? 0

  return (
    <Collapsible>
      <CollapsibleTrigger className="w-full text-left text-[13px] px-3 py-2 rounded-md hover:bg-accent hover:text-accent-foreground flex items-center gap-2.5 group transition-all duration-150">
        <ChevronRight className="h-3 w-3 shrink-0 text-muted-foreground transition-transform duration-200 group-data-[state=open]:rotate-90" />
        {timestamp > 0 && (
          <span className="text-[11px] text-muted-foreground shrink-0 font-mono tabular-nums">
            {formatTime(timestamp)}
          </span>
        )}
        <span className="truncate">{display}</span>
      </CollapsibleTrigger>
      <CollapsibleContent className="pl-8 pr-3 py-2">
        <div className="p-3 rounded-lg bg-card border border-border">
          <JsonViewer data={entry} />
        </div>
      </CollapsibleContent>
    </Collapsible>
  )
}

function SessionSection({ session }: { session: SessionGroup }): React.JSX.Element {
  const dateLabel = session.firstTimestamp > 0 ? formatDate(session.firstTimestamp) : ''
  const timeRange =
    session.firstTimestamp > 0
      ? `${formatTime(session.firstTimestamp)} — ${formatTime(session.lastTimestamp)}`
      : ''

  return (
    <Collapsible>
      <CollapsibleTrigger className="w-full text-left text-[13px] px-3 py-2.5 rounded-md hover:bg-accent hover:text-accent-foreground flex items-center gap-2.5 group transition-all duration-150">
        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform duration-200 group-data-[state=open]:rotate-90" />
        <MessageSquare className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
        <span className="text-muted-foreground font-mono text-[11px] shrink-0">{dateLabel}</span>
        <span className="text-muted-foreground/60 font-mono text-[11px] shrink-0">
          {timeRange}
        </span>
        <Badge variant="outline" className="text-[10px] shrink-0 font-mono ml-auto">
          {session.entries.length}
        </Badge>
      </CollapsibleTrigger>
      <CollapsibleContent className="pl-5 border-l border-border/50 ml-[18px] mt-0.5 mb-1">
        {session.entries.map((entry, entryIndex) => (
          <EntryRow key={entryIndex} entry={entry} />
        ))}
      </CollapsibleContent>
    </Collapsible>
  )
}

function ProjectSection({ project }: { project: ProjectGroup }): React.JSX.Element {
  return (
    <Collapsible defaultOpen>
      <CollapsibleTrigger className="w-full text-left text-sm px-3 py-3 rounded-md hover:bg-accent hover:text-accent-foreground flex items-center gap-2.5 group transition-all duration-150">
        <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 group-data-[state=open]:rotate-90" />
        <FolderOpen className="h-4 w-4 shrink-0 text-primary/70" />
        <span className="font-medium">{project.projectName}</span>
        <span className="text-muted-foreground/50 font-mono text-[11px] truncate hidden sm:inline">
          {project.project}
        </span>
        <div className="flex items-center gap-2 ml-auto shrink-0">
          <Badge variant="outline" className="text-[10px] font-mono">
            {project.sessions.length} sessions
          </Badge>
        </div>
      </CollapsibleTrigger>
      <CollapsibleContent className="pl-5 border-l border-border/50 ml-[18px] mt-0.5 mb-2">
        {project.sessions.map((session) => (
          <SessionSection key={session.sessionId} session={session} />
        ))}
      </CollapsibleContent>
    </Collapsible>
  )
}

export function History(): React.JSX.Element {
  const [entries, setEntries] = useState<HistoryEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    window.api
      .readFile('history.jsonl')
      .then((content) => {
        const lines = content.trim().split('\n').filter(Boolean)
        const parsed = lines.map((line) => {
          try {
            return JSON.parse(line) as HistoryEntry
          } catch {
            return { raw: line } as HistoryEntry
          }
        })
        setEntries(parsed)
        setLoading(false)
      })
      .catch(() => {
        setError('history.jsonl not found')
        setLoading(false)
      })
  }, [])

  const projects = useMemo(() => groupByProject(entries), [entries])

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-muted-foreground p-6">
        <div className="h-4 w-4 rounded-full border-2 border-muted-foreground/30 border-t-primary animate-spin" />
        <span className="text-sm">Loading history...</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-muted-foreground py-20">
        <Clock className="h-10 w-10 mb-3 opacity-30" />
        <p className="text-sm font-medium">No history found</p>
        <p className="text-xs mt-1 opacity-60">{error}</p>
      </div>
    )
  }

  return (
    <ScrollArea className="h-full">
      <div className="p-5">
        <p className="text-xs text-muted-foreground mb-4 font-mono">
          {entries.length} entries across {projects.length} projects
        </p>
        <div className="space-y-1">
          {projects.map((project) => (
            <ProjectSection key={project.project} project={project} />
          ))}
        </div>
      </div>
    </ScrollArea>
  )
}
