import { useEffect, useState } from 'react'
import { createHighlighter, type Highlighter } from 'shiki'

interface CodeViewerProps {
  content: string
  language?: string
}

let highlighterPromise: Promise<Highlighter> | null = null

function getHighlighter(): Promise<Highlighter> {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighter({
      themes: ['vesper'],
      langs: ['typescript', 'javascript', 'json', 'markdown', 'bash', 'html', 'css', 'yaml'],
    })
  }
  return highlighterPromise
}

export function CodeViewer({ content, language = 'text' }: CodeViewerProps): React.JSX.Element {
  const [html, setHtml] = useState<string>('')

  useEffect(() => {
    let cancelled = false
    getHighlighter().then((highlighter) => {
      if (cancelled) return
      const loadedLangs = highlighter.getLoadedLanguages()
      const lang = loadedLangs.includes(language) ? language : 'text'
      const result = highlighter.codeToHtml(content, {
        lang,
        theme: 'vesper',
      })
      setHtml(result)
    })
    return (): void => {
      cancelled = true
    }
  }, [content, language])

  if (!html) {
    return (
      <pre className="text-sm font-mono p-5 bg-card rounded-lg border border-border overflow-auto leading-relaxed">
        <code>{content}</code>
      </pre>
    )
  }

  return (
    <div
      className="code-block text-sm [&_pre]:p-5 [&_pre]:rounded-lg [&_pre]:overflow-auto [&_pre]:leading-relaxed [&_pre]:border [&_pre]:border-border"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
