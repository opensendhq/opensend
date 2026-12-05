import { DocsText } from '@/components/docs/docs-text'
import { DOCS_CODE_CLASS, DOCS_FIELD_INDENT_REM, DOCS_FIELD_LEAF } from '@/constants/docs'
import type { DocsFieldsProps } from '@/types/interfaces/docs'
import { m } from '@repo/messages/paraglide/messages'

export function DocsFields({ label, fields, input }: DocsFieldsProps) {
  return (
    <ul aria-label={label} className="divide-y border-y">
      {fields.map((field) => {
        const leaf = field.path.match(DOCS_FIELD_LEAF)?.[0] ?? field.path
        const parent = field.path.slice(0, field.path.length - leaf.length)

        return (
          <li
            key={field.path}
            className="py-4"
            style={{ paddingLeft: `${field.depth * DOCS_FIELD_INDENT_REM}rem` }}
          >
            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
              <code className="text-foreground font-mono text-[13px] font-medium break-all">
                {parent ? <span className="text-muted-foreground font-normal">{parent}</span> : null}
                {leaf}
              </code>
              <span className="text-muted-foreground font-mono text-xs">{field.type}</span>
              {input && field.required ? (
                <span className="text-warning-text text-xs font-medium">
                  {m['docs.fields.required']()}
                </span>
              ) : null}
              {!input && !field.required ? (
                <span className="text-muted-foreground text-xs">{m['docs.fields.optional']()}</span>
              ) : null}
            </div>
            <p className="text-muted-foreground mt-1.5 text-sm leading-6">
              <DocsText text={field.description} />
              {field.note ? (
                <>
                  {' '}
                  <DocsText text={field.note} />
                </>
              ) : null}
            </p>
            {field.values ? (
              <p className="mt-2 flex flex-wrap items-center gap-1.5">
                <span className="text-muted-foreground text-xs">{m['docs.fields.values']()}</span>
                {field.values.map((option) => (
                  <code key={option} className={DOCS_CODE_CLASS}>
                    {option}
                  </code>
                ))}
              </p>
            ) : null}
          </li>
        )
      })}
    </ul>
  )
}
