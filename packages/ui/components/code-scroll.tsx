import { useScrollEdges } from '#ui/hooks/use-scroll-edges'
import { cn } from '#ui/lib/utils'
import { m } from '@repo/messages/paraglide/messages'
import type { ComponentProps } from 'react'

export function CodeScroll({ className, children, ...props }: ComponentProps<'pre'>) {
  const edges = useScrollEdges()
  const scrolls = edges.left || edges.right

  return (
    <pre
      ref={edges.ref}
      dir="ltr"
      role={scrolls ? 'group' : undefined}
      aria-label={scrolls ? m['app.codeFigure.code']() : undefined}
      tabIndex={scrolls ? 0 : undefined}
      className={cn(
        'focus-visible:ring-ring overflow-x-auto outline-none focus-visible:ring-2 focus-visible:ring-inset',
        className,
      )}
      {...props}
    >
      {children}
    </pre>
  )
}
