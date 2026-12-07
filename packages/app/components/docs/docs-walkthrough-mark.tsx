import {
  DOCS_WALKTHROUGH_BADGE_CLASS,
  DOCS_WALKTHROUGH_MARK_CLASS,
  DOCS_WALKTHROUGH_RING_CLASS,
} from '@/constants/docs-scenes'
import type { DocsWalkthroughMarkProps } from '@/types/interfaces/docs'
import { cn } from '@repo/ui/lib/utils'

export function DocsWalkthroughMark({
  id,
  mark,
  step,
  className,
  children,
}: DocsWalkthroughMarkProps) {
  const marked = id === mark

  return (
    <span data-docs-mark={marked ? id : undefined} className={cn(DOCS_WALKTHROUGH_MARK_CLASS, className)}>
      {children}
      {marked ? (
        <>
          <span aria-hidden className={DOCS_WALKTHROUGH_RING_CLASS} />
          <span aria-hidden className={DOCS_WALKTHROUGH_BADGE_CLASS}>
            {step}
          </span>
        </>
      ) : null}
    </span>
  )
}
