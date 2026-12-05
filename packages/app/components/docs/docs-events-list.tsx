import { DocsText } from '@/components/docs/docs-text'
import { DOCS_CODE_CLASS, DOCS_JSON, DOCS_PARAGRAPH_CLASS } from '@/constants/docs'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { m } from '@repo/messages/paraglide/messages'
import { CodeFigure } from '@repo/ui/components/code-figure'
import { CopyButton } from '@repo/ui/components/copy-button'

export function DocsEventsList() {
  return (
    <ul className="grid grid-cols-1 gap-8">
      {DOCS_INDEX.events.map((event) => (
        <li key={event.type} className="grid min-w-0 grid-cols-1 gap-3">
          <p className={DOCS_PARAGRAPH_CLASS}>
            <code className={DOCS_CODE_CLASS}>{event.type}</code>{' '}
            <DocsText text={event.description} />
          </p>
          <CodeFigure
            code={event.payload}
            language={DOCS_JSON}
            actions={<CopyButton value={event.payload} label={m['docs.blocks.copy']()} />}
          />
        </li>
      ))}
    </ul>
  )
}
