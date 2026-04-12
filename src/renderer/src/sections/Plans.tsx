import { FileList } from '../components/FileList'
import { MarkdownViewer } from '../components/MarkdownViewer'

export function Plans(): React.JSX.Element {
  return (
    <FileList
      dirPath="plans"
      filterExtension=".md"
      sortBy="modified"
      showTimestamp
      renderContent={(content) => <MarkdownViewer content={content} />}
    />
  )
}
