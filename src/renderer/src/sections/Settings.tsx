import { useEffect, useState } from 'react'
import { JsonViewer } from '../components/JsonViewer'
import { ScrollArea } from '../components/ui/scroll-area'

export function Settings(): React.JSX.Element {
  const [data, setData] = useState<unknown>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    window.api
      .readJson('settings.json')
      .then((json) => {
        setData(json)
        setLoading(false)
      })
      .catch(() => {
        setError('settings.json not found')
        setLoading(false)
      })
  }, [])

  if (loading) return <p className="text-muted-foreground">Loading...</p>
  if (error) return <p className="text-muted-foreground">{error}</p>

  return (
    <ScrollArea className="h-full">
      <div className="p-4">
        <JsonViewer data={data} />
      </div>
    </ScrollArea>
  )
}
