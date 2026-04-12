import { useMemo } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

interface MarkdownViewerProps {
  content: string
}

interface ParsedContent {
  frontmatter: Record<string, string> | null
  body: string
}

const frontmatterRegex = /^---\s*\n([\s\S]*?)\n---\s*\n/

function parseContent(raw: string): ParsedContent {
  const match = raw.match(frontmatterRegex)
  if (!match) return { frontmatter: null, body: raw }

  const yamlBlock = match[1]
  const fields: Record<string, string> = {}

  for (const line of yamlBlock.split('\n')) {
    const colonIndex = line.indexOf(':')
    if (colonIndex === -1) continue
    const key = line.slice(0, colonIndex).trim()
    const value = line.slice(colonIndex + 1).trim()
    if (key) fields[key] = value
  }

  const body = raw.replace(match[0], '')
  return { frontmatter: Object.keys(fields).length > 0 ? fields : null, body }
}

function FrontmatterCard({ fields }: { fields: Record<string, string> }): React.JSX.Element {
  return (
    <div className="mb-5 rounded-lg border border-border bg-card/50 overflow-hidden">
      <div className="grid grid-cols-[auto_1fr] text-[13px]">
        {Object.entries(fields).map(([key, value], fieldIndex) => (
          <div key={key} className="contents group">
            <div
              className={`px-3.5 py-2 font-mono font-medium text-muted-foreground bg-card/60 ${fieldIndex > 0 ? 'border-t border-border' : ''}`}
            >
              {key}
            </div>
            <div
              className={`px-3.5 py-2 font-mono text-foreground ${fieldIndex > 0 ? 'border-t border-border' : ''}`}
            >
              {value}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function MarkdownViewer({ content }: MarkdownViewerProps): React.JSX.Element {
  const { frontmatter, body } = useMemo(() => parseContent(content), [content])

  return (
    <div>
      {frontmatter && <FrontmatterCard fields={frontmatter} />}
      <div className="prose prose-invert prose-sm prose-warm max-w-none [&_code]:font-mono [&_code]:text-[13px] [&_pre]:bg-card [&_pre]:border [&_pre]:border-border [&_pre]:rounded-lg [&_a]:text-primary [&_a]:no-underline hover:[&_a]:underline [&_h1]:tracking-tight [&_h2]:tracking-tight [&_h3]:tracking-tight">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{body}</ReactMarkdown>
      </div>
    </div>
  )
}
