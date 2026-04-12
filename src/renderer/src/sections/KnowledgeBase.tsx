import { TreeView } from '../components/TreeView'
import { MarkdownViewer } from '../components/MarkdownViewer'
import { CodeViewer } from '../components/CodeViewer'

export function KnowledgeBase(): React.JSX.Element {
  return (
    <TreeView
      basePath="knowledge_base"
      readDir={window.api.aiReadDir}
      readFile={window.api.aiReadFile}
      renderContent={(content, fileName) => {
        if (fileName.endsWith('.md')) {
          return <MarkdownViewer content={content} />
        }
        return <CodeViewer content={content} />
      }}
    />
  )
}
