import type { LoadMoreRowProps } from '#ui/types/interfaces/ui'
import { Button } from '#ui/components/button'
import { cn } from '#ui/lib/utils'
import { m } from '@repo/messages/paraglide/messages'

export function LoadMoreRow({ label, busy = false, onLoadMore, className }: LoadMoreRowProps) {
  return (
    <div
      className={cn(
        'text-muted-foreground flex items-center justify-between gap-2 px-2 py-3 text-caption',
        className,
      )}
    >
      <span>{label}</span>
      <Button
        type="button"
        variant="outline"
        size="sm"
        isLoading={busy}
        onClick={onLoadMore}
        className="text-foreground text-caption"
      >
        {m['app.loadMoreRow.loadMore']()}
      </Button>
    </div>
  )
}
