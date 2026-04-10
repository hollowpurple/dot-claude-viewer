import { FileList } from '../components/FileList'
import { MarkdownViewer } from '../components/MarkdownViewer'

export function Plans(): React.JSX.Element {
  return (
    <FileList
      dirPath="plans"
      filterExtension=".md"
      renderContent={(content) => <MarkdownViewer content={content} />}
    />
  )
}
