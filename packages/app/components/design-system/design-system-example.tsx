import { DesignSystemImportChip } from '@/components/design-system/design-system-import-chip'
import { DESIGN_SYSTEM_EXAMPLE_BODY_CLASS } from '@/constants/design-system'
import type { DesignSystemExampleProps } from '@/types/interfaces/design-system'
import { cn } from '@repo/ui/lib/utils'

export function DesignSystemExample({
  title,
  uses,
  note,
  className,
  bodyClassName,
  children,
}: DesignSystemExampleProps) {
  return (
    <div className={cn('bg-card rounded-surface min-w-0 border', className)}>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b px-4 py-2.5">
        <div className="min-w-0">
          <h3 className="text-sm font-medium">{title}</h3>
          {note ? (
            <p className="text-muted-foreground mt-0.5 truncate font-mono text-xs">{note}</p>
          ) : null}
        </div>
        {uses?.length ? (
          <ul className="flex min-w-0 flex-wrap items-center gap-1.5">
            {uses.map((file) => (
              <li key={file}>
                <DesignSystemImportChip file={file} />
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      <div className={cn(DESIGN_SYSTEM_EXAMPLE_BODY_CLASS, bodyClassName)}>{children}</div>
    </div>
  )
}
