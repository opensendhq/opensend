import { designSystemPagePath } from '@/constants/design-system-pages'
import type { DesignSystemInventoryChipProps } from '@/types/interfaces/design-system'
import { cn } from '@repo/ui/lib/utils'
import { Link } from 'react-router'

export function DesignSystemInventoryChip({ file, page }: DesignSystemInventoryChipProps) {
  const className = cn(
    'inline-flex items-center gap-1.5 rounded-md border px-2 py-1 font-mono text-xs no-underline',
    page ? 'text-foreground hover:border-gray-a7' : 'text-muted-foreground',
  )
  const face = (
    <>
      <span
        aria-hidden
        className={cn('size-1.5 rounded-full', page ? 'bg-foreground' : 'bg-gray-8')}
      />
      {file}
    </>
  )

  return page ? (
    <Link to={designSystemPagePath(page)} className={className}>
      {face}
    </Link>
  ) : (
    <span className={className}>{face}</span>
  )
}
