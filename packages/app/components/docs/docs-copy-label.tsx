import type { DocsCopyLabelProps } from '@/types/interfaces/docs'

export function DocsCopyLabel({ title, line }: DocsCopyLabelProps) {
  return (
    <span className="grid min-w-0 flex-1 gap-0.5 text-left">
      <span className="text-foreground text-[13.5px] font-medium leading-5">{title}</span>
      <span className="text-muted-foreground text-xs leading-4">{line}</span>
    </span>
  )
}
