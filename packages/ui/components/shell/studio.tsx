import { Hint } from '#ui/components/hint'
import {
  STUDIO_ACTIONS_CLASS,
  STUDIO_BACK_CLASS,
  STUDIO_BAR_CLASS,
  STUDIO_BAR_FRAMED_CLASS,
  STUDIO_CLASS,
  STUDIO_FRAME_CLASS,
  STUDIO_FRAME_FRAMED_CLASS,
  STUDIO_HEAD_CLASS,
  STUDIO_META_CLASS,
  STUDIO_WELL_CLASS,
} from '#ui/constants/shell'
import { useShell } from '#ui/hooks/use-shell'
import { ShellActionsContext } from '#ui/lib/shell-actions-context'
import { ShellMenuSlotContext } from '#ui/lib/shell-menu-slot-context'
import { cn } from '#ui/lib/utils'
import type { StudioProps } from '#ui/types/interfaces/shell'
import { ArrowLeft } from '@phosphor-icons/react'
import { use, useLayoutEffect, useState } from 'react'
import { Link } from 'react-router'

export function Studio({
  back,
  title,
  meta,
  actions,
  label,
  children,
  className,
  frameClassName,
}: StudioProps) {
  const { setStudio, framed } = useShell()
  const extra = use(ShellActionsContext)
  const [menuSlot, setMenuSlot] = useState<HTMLElement | null>(null)

  useLayoutEffect(() => {
    setStudio(true)
    return () => setStudio(false)
  }, [setStudio])

  return (
    <div data-studio="" className={cn(STUDIO_CLASS, className)}>
      <header className={cn(STUDIO_BAR_CLASS, framed && STUDIO_BAR_FRAMED_CLASS)}>
        <Hint label={back.hint} keys={back.keys}>
          <Link to={back.href} viewTransition className={STUDIO_BACK_CLASS}>
            <ArrowLeft />
            <span className="max-sm:sr-only">{back.label}</span>
          </Link>
        </Hint>
        <span aria-hidden className="text-muted-foreground/50 text-sm max-sm:hidden">
          /
        </span>
        <div className={STUDIO_HEAD_CLASS}>
          {title}
          {meta ? <div className={STUDIO_META_CLASS}>{meta}</div> : null}
        </div>
        {actions || extra ? (
          <div className={STUDIO_ACTIONS_CLASS}>
            <ShellMenuSlotContext value={menuSlot}>{actions}</ShellMenuSlotContext>
            {extra}
            <span ref={setMenuSlot} className="contents" />
          </div>
        ) : null}
      </header>
      <div className={STUDIO_WELL_CLASS}>
        <section
          aria-label={label}
          className={cn(STUDIO_FRAME_CLASS, framed && STUDIO_FRAME_FRAMED_CLASS, frameClassName)}
        >
          {children}
        </section>
      </div>
    </div>
  )
}
