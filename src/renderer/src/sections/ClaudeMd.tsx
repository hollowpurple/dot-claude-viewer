import { useEffect, useState } from 'react'
import { MarkdownViewer } from '../components/MarkdownViewer'
import { ScrollArea } from '../components/ui/scroll-area'
import { FileText } from 'lucide-react'

export function ClaudeMd(): React.JSX.Element {
  const [content, setContent] = useState<string>('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    window.api
      .readFile('CLAUDE.md')
      .then((data) => {
        setContent(data)
        setLoading(false)
      })
      .catch(() => {
        setError('CLAUDE.md not found')
        setLoading(false)
      })
  }, [])

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-muted-foreground p-6">
        <div className="h-4 w-4 rounded-full border-2 border-muted-foreground/30 border-t-primary animate-spin" />
        <span className="text-sm">Loading...</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-muted-foreground py-20">
        <FileText className="h-10 w-10 mb-3 opacity-30" />
        <p className="text-sm font-medium">CLAUDE.md not found</p>
        <p className="text-xs mt-1 opacity-60">No instructions file in this directory</p>
      </div>
    )
  }

  return (
    <ScrollArea className="h-full">
      <div className="p-6 max-w-3xl">
        <MarkdownViewer content={content} />
      </div>
    </ScrollArea>
  )
}
