import { useEffect, useState } from 'react'
import { JsonViewer } from '../components/JsonViewer'
import { ScrollArea } from '../components/ui/scroll-area'
import { Settings as SettingsIcon } from 'lucide-react'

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
        <SettingsIcon className="h-10 w-10 mb-3 opacity-30" />
        <p className="text-sm font-medium">Settings not found</p>
        <p className="text-xs mt-1 opacity-60">{error}</p>
      </div>
    )
  }

  return (
    <ScrollArea className="h-full">
      <div className="p-6">
        <JsonViewer data={data} />
      </div>
    </ScrollArea>
  )
}
