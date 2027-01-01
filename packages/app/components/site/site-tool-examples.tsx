import type { SiteToolExamplesProps } from '@/types/interfaces/site-tools'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'

export function SiteToolExamples({ items, onPick }: SiteToolExamplesProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-muted-foreground text-[13px] leading-5">{m['site.tools.try']()}</span>
      {items.map(({ id, label }) => (
        <Button key={id} type="button" size="sm" variant="outline" onClick={() => onPick(id)}>
          {label}
        </Button>
      ))}
    </div>
  )
}
