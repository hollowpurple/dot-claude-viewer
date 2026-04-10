import { TreeView } from '../components/TreeView'
import { MarkdownViewer } from '../components/MarkdownViewer'
import { JsonViewer } from '../components/JsonViewer'
import { CodeViewer } from '../components/CodeViewer'

export function Projects(): React.JSX.Element {
  return (
    <TreeView
      basePath="projects"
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
        return <CodeViewer content={content} />
      }}
    />
  )
}
