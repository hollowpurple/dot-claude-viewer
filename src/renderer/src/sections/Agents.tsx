import { FileList } from '../components/FileList'
import { MarkdownViewer } from '../components/MarkdownViewer'

export function Agents(): React.JSX.Element {
  return (
    <FileList
      dirPath="agents"
      filterExtension=".md"
      renderContent={(content) => <MarkdownViewer content={content} />}
    />
  )
}
