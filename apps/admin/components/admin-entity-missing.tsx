import type { AdminEntityMissingProps } from '@/types/interfaces/admin-data'
import { MagnifyingGlass } from '@phosphor-icons/react'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { ShellPage } from '@repo/ui/components/shell/shell-page'

export function AdminEntityMissing({
  eyebrow,
  title,
  description,
  backLabel,
  backHref,
}: AdminEntityMissingProps) {
  return (
    <ShellPage eyebrow={eyebrow} title={title}>
      <EmptySlot
        framed
        icon={MagnifyingGlass}
        title={title}
        description={description}
        action={{ label: backLabel, href: backHref }}
      />
    </ShellPage>
  )
}
