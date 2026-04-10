import { TreeView } from '../components/TreeView'
import { MarkdownViewer } from '../components/MarkdownViewer'
import { CodeViewer } from '../components/CodeViewer'

function getLanguage(fileName: string): string {
  const ext = fileName.split('.').pop() ?? ''
  const langMap: Record<string, string> = {
    ts: 'typescript',
    tsx: 'typescript',
    js: 'javascript',
    jsx: 'javascript',
    json: 'json',
    md: 'markdown',
    html: 'html',
    css: 'css',
    yaml: 'yaml',
    yml: 'yaml',
    sh: 'bash',
    bash: 'bash'
  }
  return langMap[ext] ?? 'text'
}

export function Skills(): React.JSX.Element {
  return (
    <TreeView
      basePath="skills"
      renderContent={(content, fileName) => {
        if (fileName.endsWith('.md')) {
          return <MarkdownViewer content={content} />
        }
        return <CodeViewer content={content} language={getLanguage(fileName)} />
      }}
    />
  )
}
