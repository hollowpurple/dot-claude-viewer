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
      themes: ['github-dark'],
      langs: ['typescript', 'javascript', 'json', 'markdown', 'bash', 'html', 'css', 'yaml']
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
        theme: 'github-dark'
      })
      setHtml(result)
    })
    return (): void => {
      cancelled = true
    }
  }, [content, language])

  if (!html) {
    return (
      <pre className="text-sm font-mono p-4 bg-zinc-900 rounded overflow-auto">
        <code>{content}</code>
      </pre>
    )
  }

  return (
    <div
      className="text-sm [&_pre]:p-4 [&_pre]:rounded [&_pre]:overflow-auto"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
