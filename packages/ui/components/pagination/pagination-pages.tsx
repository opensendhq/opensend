import { Button } from '#ui/components/button'
import { m } from '@repo/messages/paraglide/messages'
import { CaretLeft, CaretRight } from '@phosphor-icons/react'
import type { PaginationPagesProps } from '#ui/types/interfaces/ui'
import { cn } from '#ui/lib/utils'

export function PaginationPages({ isLoading, page, onPage, numbers, pages }: PaginationPagesProps) {
  return (
    <div className="bg-card rounded-control flex items-center gap-0.5 border p-1">
      <Button
        type="button"
        variant="quiet"
        size="iconTiny"
        aria-label={m['app.pagination.previous']()}
        disabled={isLoading || page <= 1}
        onClick={() => onPage(page - 1)}
        className="rounded-control-inset [&_svg]:size-3.5"
      >
        <CaretLeft />
      </Button>

      {numbers.map(({ key, page: value }) =>
        value === null ? (
          <span
            key={key}
            aria-hidden
            className="text-muted-foreground/70 flex size-6 items-end justify-center text-[12.5px] leading-none"
          >
            &hellip;
          </span>
        ) : (
          <Button
            key={key}
            type="button"
            variant={value === page ? 'default' : 'quiet'}
            size="iconTiny"
            aria-label={m['app.pagination.page']({ page: value })}
            aria-current={value === page ? 'page' : undefined}
            disabled={isLoading || value === page}
            onClick={() => onPage(value)}
            className={cn(
              'rounded-control-inset text-[12.5px] font-normal tabular-nums',
              value === page && 'ds:disabled:opacity-100',
            )}
          >
            {value}
          </Button>
        ),
      )}

      <Button
        type="button"
        variant="quiet"
        size="iconTiny"
        aria-label={m['app.pagination.next']()}
        disabled={isLoading || page >= pages}
        onClick={() => onPage(page + 1)}
        className="rounded-control-inset [&_svg]:size-3.5"
      >
        <CaretRight />
      </Button>
    </div>
  )
}
