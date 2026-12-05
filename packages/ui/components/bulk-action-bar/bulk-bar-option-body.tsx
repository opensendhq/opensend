import type { BulkBarOptionBodyProps } from '#ui/types/interfaces/ui'
import { labelPaint } from '#ui/lib/label-colors'

export function BulkBarOptionBody({ option }: BulkBarOptionBodyProps) {
  return (
    <>
      {option.swatch ? (
        <span
          aria-hidden
          className="size-2.5 shrink-0 rounded-full"
          style={{ background: labelPaint(option.swatch) }}
        />
      ) : null}
      {option.icon ? <option.icon /> : null}
      <span className="truncate">{option.label}</span>
    </>
  )
}
