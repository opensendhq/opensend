import { useHomepageStatus } from '@/hooks/use-homepage-status'
import { Pulse } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { Hint } from '@repo/ui/components/hint'
import { StatusDot } from '@repo/ui/components/status-dot'
import { statusPageHref } from '@repo/ui/lib/site-urls'

export function DocsStatusLink() {
  const status = useHomepageStatus()
  const label = m['docs.bar.status']({ state: status.label() })

  return (
    <Hint label={label}>
      <Button asChild variant="quiet" size="iconCompact">
        <a
          href={statusPageHref()}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          className="relative"
        >
          <Pulse />
          <StatusDot status={status} className="absolute right-0.5 top-0.5" />
        </a>
      </Button>
    </Hint>
  )
}
