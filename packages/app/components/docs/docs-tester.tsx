import { DocsTesterContent } from '@/components/docs/docs-tester-content'
import type { DocsTesterProps } from '@/types/interfaces/docs'
import { Dialog } from '@repo/ui/components/dialog'
import { useState } from 'react'

export function DocsTester({ method, open, onOpenChange }: DocsTesterProps) {
  const [opened, setOpened] = useState(open)

  if (open && !opened) setOpened(true)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {opened ? <DocsTesterContent method={method} /> : null}
    </Dialog>
  )
}
