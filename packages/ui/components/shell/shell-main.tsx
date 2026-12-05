import { SHELL_MAIN_CLASS } from '#ui/constants/shell'
import { useScrollEdges } from '#ui/hooks/use-scroll-edges'
import { cn } from '#ui/lib/utils'
import type { ShellMainProps } from '#ui/types/interfaces/shell'
import { useComposedRefs } from 'radix-ui/internal'
import { useEffect, useImperativeHandle, useRef, useState } from 'react'
import { useLocation } from 'react-router'

export function ShellMain({ children, className, ref }: ShellMainProps) {
  const node = useRef<HTMLElement>(null)
  const settled = useRef(false)
  const edges = useScrollEdges()
  const held = useComposedRefs<HTMLElement>(node, edges.ref)
  const { pathname } = useLocation()
  const [heading, setHeading] = useState('')

  useImperativeHandle(ref, () => node.current as HTMLElement, [])

  useEffect(() => {
    if (!settled.current) {
      settled.current = true
      return
    }
    setHeading(node.current?.querySelector('h1')?.textContent ?? '')
  }, [pathname])

  return (
    <main
      ref={held}
      data-shell-main=""
      data-fade-top={edges.above || undefined}
      data-fade-bottom={edges.below || undefined}
      tabIndex={-1}
      className={cn(SHELL_MAIN_CLASS, className)}
    >
      {children}
      <div role="status" aria-live="polite" aria-atomic className="sr-only">
        {heading}
      </div>
    </main>
  )
}
