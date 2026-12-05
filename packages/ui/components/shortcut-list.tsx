import { Kbd } from '#ui/components/kbd'
import { KEY_HINTS_KEEP } from '#ui/constants/generals'
import { cn } from '#ui/lib/utils'
import type { ShortcutListProps } from '#ui/types/interfaces/shortcut-list'

export function ShortcutList({ sections, className }: ShortcutListProps) {
  return (
    <div className={cn('grid gap-6', className)} {...{ [KEY_HINTS_KEEP]: '' }}>
      {sections.map((section) => (
        <section key={section.id} aria-label={section.title}>
          <h3 className="text-muted-foreground mb-2 text-xs font-medium">{section.title}</h3>
          <dl className="bg-background divide-y overflow-hidden rounded-lg border">
            {section.items.map((item) => (
              <div key={item.id} className="flex min-h-10 items-center justify-between gap-4 px-3">
                <dt className="text-foreground min-w-0 truncate text-sm">{item.label}</dt>
                <dd className="shrink-0">
                  <Kbd keys={item.keys} />
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  )
}
