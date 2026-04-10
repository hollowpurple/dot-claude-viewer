import { useEffect, useState } from 'react'
import { MarkdownViewer } from '../components/MarkdownViewer'
import { ScrollArea } from '../components/ui/scroll-area'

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

  if (loading) return <p className="text-muted-foreground">Loading...</p>
  if (error) return <p className="text-muted-foreground">{error}</p>

  return (
    <ScrollArea className="h-full">
      <div className="p-4">
        <MarkdownViewer content={content} />
      </div>
    </ScrollArea>
  )
}
