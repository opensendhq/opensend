import type { PanelTitleProps } from '#ui/types/interfaces/ui'
import { PANEL_TITLE_SIZES } from '#ui/constants/ui'
import { cva } from 'class-variance-authority'
import { cn } from '#ui/lib/utils'

const panelTitleVariants = cva('title-face text-foreground truncate leading-tight', {
  variants: {
    size: {
      [PANEL_TITLE_SIZES.PAGE]: 'text-[22px]',
      [PANEL_TITLE_SIZES.COMPACT]: 'text-[15px]',
    },
  },
  defaultVariants: { size: PANEL_TITLE_SIZES.PAGE },
})

export function PanelTitle({ title, description, size, className }: PanelTitleProps) {
  return (
    <div className={cn('flex min-h-12 min-w-0 flex-col justify-center', className)}>
      <h1 className={panelTitleVariants({ size })}>{title}</h1>
      {description && (
        <p className="text-muted-foreground mt-0.5 truncate text-support">{description}</p>
      )}
    </div>
  )
}
