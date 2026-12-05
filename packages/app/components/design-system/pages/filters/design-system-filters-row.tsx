import type { DesignSystemFiltersRowProps } from '@/types/interfaces/design-system-filters'
import { SectionHeading } from '@repo/ui/components/section-heading'

export function DesignSystemFiltersRow({
  tag,
  title,
  description,
  children,
}: DesignSystemFiltersRowProps) {
  return (
    <div className="py-4 first:pt-0 last:pb-0">
      <SectionHeading
        className="mb-0"
        title={
          <>
            {title}
            <code className="text-muted-foreground ml-2 font-mono text-xs font-normal">
              {tag}
            </code>
          </>
        }
        description={description}
        action={children}
      />
    </div>
  )
}
