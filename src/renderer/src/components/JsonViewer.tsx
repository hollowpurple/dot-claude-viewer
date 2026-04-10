import { JsonView, darkStyles } from 'react-json-view-lite'
import 'react-json-view-lite/dist/index.css'

interface JsonViewerProps {
  data: unknown
}

export function JsonViewer({ data }: JsonViewerProps): React.JSX.Element {
  return (
    <div className="text-sm font-mono">
      <JsonView data={data as object} style={darkStyles} />
    </div>
  )
}
