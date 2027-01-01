import {
  PIXEL_TALLY_CODE_CLASS,
  PIXEL_TALLY_FRAME_CLASS,
  PIXEL_TALLY_LIST_CLASS,
  PIXEL_TALLY_LIST_STACKED_CLASS,
  PIXEL_TALLY_LONG_CLASS,
  PIXEL_TALLY_ROW_CLASS,
  PIXEL_TALLY_ROW_STACKED_CLASS,
} from '#ui/constants/pixel'
import { STRIP_LABEL_CLASS, TABLE_FRAME_CLASS, TABLE_HEAD_ROW_CLASS } from '#ui/constants/tones'
import { PixelTallySquares } from '#ui/components/pixel-tally-squares'
import type { PixelTallyProps } from '#ui/types/interfaces/pixel'
import { pixelTallyIsLong, pixelTallyIsNarrow } from '#ui/lib/pixel-tally'
import { cn } from '#ui/lib/utils'

export function PixelTally({
  caption,
  unit,
  groups,
  total,
  lines,
  code = false,
  rowLabel,
  className,
}: PixelTallyProps) {
  const narrow = pixelTallyIsNarrow(groups)
  const scale = pixelTallyIsLong(groups, total, lines) ? PIXEL_TALLY_LONG_CLASS : undefined

  return (
    <figure className={cn(TABLE_FRAME_CLASS, PIXEL_TALLY_FRAME_CLASS, className)}>
      <figcaption
        className={cn(
          TABLE_HEAD_ROW_CLASS,
          'text-foreground px-4 py-3 text-[14px] leading-5 font-medium text-pretty @xl:px-5',
        )}
      >
        {caption}
      </figcaption>
      <div className={cn('grid', groups.length > 1 && '@xl:grid-cols-2 @xl:divide-x')}>
        {groups.map((group) => (
          <div
            key={group.id}
            className="min-w-0 px-4 py-4 @xl:px-5 [&:not(:first-child)]:border-t @xl:[&:nth-child(2)]:border-t-0"
          >
            {group.label ? (
              <p
                className={cn(
                  STRIP_LABEL_CLASS,
                  'text-muted-foreground mb-3.5 text-[11px] leading-4',
                )}
              >
                {group.label}
              </p>
            ) : null}
            <ul className={narrow ? PIXEL_TALLY_LIST_CLASS : PIXEL_TALLY_LIST_STACKED_CLASS}>
              {group.rows.map((row) => (
                <li
                  key={row.id}
                  className={narrow ? PIXEL_TALLY_ROW_CLASS : PIXEL_TALLY_ROW_STACKED_CLASS}
                >
                  <span
                    className={cn(
                      'text-foreground min-w-0 text-[14px] leading-5 tabular-nums',
                      code && PIXEL_TALLY_CODE_CLASS,
                    )}
                  >
                    {rowLabel ? rowLabel(row.label) : row.label}
                  </span>
                  <span className="flex min-w-0 items-center gap-3">
                    <PixelTallySquares
                      count={row.count}
                      total={row.total ?? total}
                      lines={lines}
                      className={scale}
                    />
                    <span className="text-muted-foreground text-[13px] leading-5 whitespace-nowrap tabular-nums">
                      {row.value}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="text-muted-foreground flex items-center gap-2.5 border-t px-4 py-3 text-[13px] leading-5 @xl:px-5">
        <PixelTallySquares count={1} lines={1} className={scale} />
        {unit}
      </p>
    </figure>
  )
}
