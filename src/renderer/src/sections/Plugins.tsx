import { TreeView } from '../components/TreeView'
import { MarkdownViewer } from '../components/MarkdownViewer'
import { JsonViewer } from '../components/JsonViewer'
import { CodeViewer } from '../components/CodeViewer'

export function Plugins(): React.JSX.Element {
  return (
    <TreeView
      basePath="plugins"
      renderContent={(content, fileName) => {
        if (fileName.endsWith('.md')) {
          return <MarkdownViewer content={content} />
        }
        if (fileName.endsWith('.json')) {
          try {
            const data = JSON.parse(content)
            return <JsonViewer data={data} />
          } catch {
            return <CodeViewer content={content} language="json" />
          }
        }
        const ext = fileName.split('.').pop() ?? ''
        const langMap: Record<string, string> = {
          ts: 'typescript',
          tsx: 'typescript',
          js: 'javascript',
          html: 'html',
          css: 'css'
        }
        return <CodeViewer content={content} language={langMap[ext] ?? 'text'} />
      }}
    />
  )
}
