import { FileList } from '../components/FileList'
import { MarkdownViewer } from '../components/MarkdownViewer'

export function OutputStyles(): React.JSX.Element {
  return (
    <FileList
      dirPath="output-styles"
      filterExtension=".md"
      renderContent={(content) => <MarkdownViewer content={content} />}
    />
  )
}
