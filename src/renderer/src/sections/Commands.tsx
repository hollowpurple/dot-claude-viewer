import { FileList } from '../components/FileList'
import { MarkdownViewer } from '../components/MarkdownViewer'

export function Commands(): React.JSX.Element {
  return (
    <FileList
      dirPath="commands"
      filterExtension=".md"
      renderContent={(content) => <MarkdownViewer content={content} />}
    />
  )
}
