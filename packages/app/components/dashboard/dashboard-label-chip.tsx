import type { DashboardLabelChipProps } from '@/types/interfaces/dashboard-inboxes'
import { DASHBOARD_LABEL_DOT_CLASS } from '@/constants/dashboard-inbox-copy'
import { m } from '@repo/messages/paraglide/messages'
import { labelPaint } from '@repo/ui/lib/label-colors'
import { Badge } from '@repo/ui/components/badge'
import { CHIP_REMOVE_CLASS } from '@repo/ui/constants/ui'
import { Hint } from '@repo/ui/components/hint'
import { X } from '@phosphor-icons/react'

export function DashboardLabelChip({ label, onRemove }: DashboardLabelChipProps) {
  const removeLabel = m['dashboard.inbox.removeLabel']({ name: label.name })
  return (
    <Badge variant="neutral" className="max-w-44 min-w-0 gap-1.5">
      <span
        aria-hidden
        className={DASHBOARD_LABEL_DOT_CLASS}
        style={{ background: labelPaint(label.color) }}
      />
      <span className="truncate">{label.name}</span>
      {onRemove ? (
        <Hint label={removeLabel}>
          <button
            type="button"
            aria-label={removeLabel}
            onClick={onRemove}
            className={CHIP_REMOVE_CLASS}
          >
            <X aria-hidden className="size-3" />
          </button>
        </Hint>
      ) : null}
    </Badge>
  )
}
