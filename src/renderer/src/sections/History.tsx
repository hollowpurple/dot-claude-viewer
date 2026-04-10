import { useEffect, useState } from 'react'
import { ScrollArea } from '../components/ui/scroll-area'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger
} from '../components/ui/collapsible'
import { Badge } from '../components/ui/badge'
import { ChevronRight } from 'lucide-react'
import { JsonViewer } from '../components/JsonViewer'

interface HistoryEntry {
  [key: string]: unknown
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
        setEntries(parsed.reverse())
        setLoading(false)
      })
      .catch(() => {
        setError('history.jsonl not found')
        setLoading(false)
      })
  }, [])

  if (loading) return <p className="text-muted-foreground p-4">Loading...</p>
  if (error) return <p className="text-muted-foreground p-4">{error}</p>

  return (
    <ScrollArea className="h-full">
      <div className="p-4 space-y-1">
        <p className="text-xs text-muted-foreground mb-4">{entries.length} entries</p>
        {entries.map((entry, entryIndex) => {
          const type = (entry.type as string) ?? 'unknown'
          const timestamp = (entry.timestamp as string) ?? (entry.ts as string) ?? ''
          const preview =
            (entry.message as string) ?? (entry.prompt as string) ?? type
          return (
            <Collapsible key={entryIndex}>
              <CollapsibleTrigger className="w-full text-left text-sm px-3 py-2 rounded-md hover:bg-accent hover:text-accent-foreground flex items-center gap-2 group">
                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform group-data-[state=open]:rotate-90" />
                <Badge variant="outline" className="text-xs shrink-0">
                  {type}
                </Badge>
                {timestamp && (
                  <span className="text-xs text-muted-foreground shrink-0">
                    {new Date(timestamp).toLocaleString()}
                  </span>
                )}
                <span className="truncate text-muted-foreground">{preview}</span>
              </CollapsibleTrigger>
              <CollapsibleContent className="pl-8 pr-3 py-2">
                <JsonViewer data={entry} />
              </CollapsibleContent>
            </Collapsible>
          )
        })}
      </div>
    </ScrollArea>
  )
}
