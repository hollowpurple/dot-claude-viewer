import { JsonView, darkStyles } from 'react-json-view-lite'
import 'react-json-view-lite/dist/index.css'

interface JsonViewerProps {
  data: unknown
}

const customDarkStyles = {
  ...darkStyles,
  container: 'json-viewer-container',
}

export function JsonViewer({ data }: JsonViewerProps): React.JSX.Element {
  return (
    <div className="text-sm font-mono [&_.json-viewer-container]:bg-transparent">
      <JsonView data={data as object} style={customDarkStyles} />
    </div>
  )
}
