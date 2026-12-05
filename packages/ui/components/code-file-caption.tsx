import type { CodeFileCaptionProps } from '#ui/types/interfaces/ui'
import { FileCode } from '@phosphor-icons/react'
import { cn } from '#ui/lib/utils'

export function CodeFileCaption({ name, icon = true, className }: CodeFileCaptionProps) {
  return (
    <span className={cn('flex min-w-0 items-center gap-1.5', className)}>
      {icon && <FileCode aria-hidden className="size-3.5 shrink-0" />}
      <span className="truncate font-mono text-[11px]">{name}</span>
    </span>
  )
}
