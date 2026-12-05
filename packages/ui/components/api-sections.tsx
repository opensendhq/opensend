import { CodeFigure } from '#ui/components/code-figure'
import { CopyButton } from '#ui/components/copy-button'
import { cn } from '#ui/lib/utils'
import type { ApiSectionsProps } from '#ui/types/interfaces/api-reference'

export function ApiSections({ sections, copyLabel, className }: ApiSectionsProps) {
  return (
    <div className={cn('grid grid-cols-[minmax(0,1fr)] gap-7', className)}>
      {sections.map((section) => (
        <section key={section.id} aria-label={section.title}>
          <h3 className="text-foreground text-sm font-medium">{section.title}</h3>
          {section.note ? (
            <p className="text-muted-foreground text-support mt-1 leading-5">{section.note}</p>
          ) : null}
          <CodeFigure
            className="mt-2.5"
            code={section.code}
            language={section.language}
            caption={section.caption}
            actions={
              <CopyButton
                value={section.code}
                label={`${copyLabel}: ${section.title}`}
                reveal={false}
              />
            }
          />
        </section>
      ))}
    </div>
  )
}
