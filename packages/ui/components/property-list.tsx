import { CopyButton } from '#ui/components/copy-button'
import { CopyField } from '#ui/components/copy-field'
import {
  PROPERTY_LIST_COLUMN_CLASSES,
  PROPERTY_LIST_DEFAULT_COLUMNS,
} from '#ui/constants/shell'
import { COPY_REVEAL_GROUP_CLASS } from '#ui/constants/ui'
import { cn } from '#ui/lib/utils'
import type { PropertyListProps } from '#ui/types/interfaces/shell'

export function PropertyList({
  items,
  columns = PROPERTY_LIST_DEFAULT_COLUMNS,
  className,
}: PropertyListProps) {
  return (
    <dl className={cn('grid gap-x-8 gap-y-5', PROPERTY_LIST_COLUMN_CLASSES[columns], className)}>
      {items.map((item) => (
        <div key={item.id} className={cn(COPY_REVEAL_GROUP_CLASS, 'min-w-0')}>
          <dt className="text-muted-foreground text-xs font-medium">
            {item.label}
          </dt>
          {item.field && item.copy ? (
            <dd className="mt-1 min-w-0">
              <CopyField variant="field" value={item.copy} name={item.label} />
            </dd>
          ) : (
            <dd className="mt-1 flex min-h-7 min-w-0 items-center gap-1 text-sm">
              <span className={cn('min-w-0 truncate', item.mono && 'font-mono text-xs')}>
                {item.value}
              </span>
              {item.copy ? <CopyButton value={item.copy} /> : null}
            </dd>
          )}
        </div>
      ))}
    </dl>
  )
}
