import { useMemo } from 'react'
import { JsonView, darkStyles, defaultStyles } from 'react-json-view-lite'
import 'react-json-view-lite/dist/index.css'

interface JsonViewerProps {
  data: unknown
}

function useIsDarkMode(): boolean {
  return document.documentElement.classList.contains('dark')
}

export function JsonViewer({ data }: JsonViewerProps): React.JSX.Element {
  const isDark = useIsDarkMode()

  const styles = useMemo(() => {
    const base = isDark ? darkStyles : defaultStyles
    return { ...base, container: 'json-viewer-container' }
  }, [isDark])

  return (
    <div className="text-sm font-mono [&_.json-viewer-container]:bg-transparent">
      <JsonView data={data as object} style={styles} />
    </div>
  )
}
