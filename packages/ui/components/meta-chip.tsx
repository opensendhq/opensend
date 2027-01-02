import type { PropsWithChildren } from 'react'

export function MetaChip({ children }: PropsWithChildren) {
  return (
    <span className="text-muted-foreground border-foreground/25 shrink-0 rounded-md border bg-transparent px-1.5 py-0.5 text-[11px]">
      {children}
    </span>
  )
}
