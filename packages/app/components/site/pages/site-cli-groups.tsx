import { HOMEPAGE_INSET_CLASS } from '@/constants/homepage'
import { siteCliGroups } from '@/lib/site-cli'
import { m } from '@repo/messages/paraglide/messages'
import { Reveal } from '@repo/ui/components/reveal'
import { cn } from '@repo/ui/lib/utils'
import { Link } from 'react-router'

export function SiteCliGroups() {
  return (
    <div className={cn(HOMEPAGE_INSET_CLASS, 'bg-background py-10 lg:py-12')}>
      <Reveal
        as="ul"
        data-cascade="deep"
        className="bg-border rounded-surface shadow-raised grid grid-cols-2 gap-px overflow-hidden border sm:grid-cols-3 lg:grid-cols-5"
      >
        {siteCliGroups().map((group) => (
          <li key={group.id} className="grid min-w-0">
            <Link
              to={group.to}
              className="bg-card hover:bg-muted focus-visible:ring-ring flex min-w-0 flex-col gap-1 px-4 py-3.5 no-underline outline-none transition-hover focus-visible:ring-2 focus-visible:ring-inset"
            >
              <code className="text-foreground truncate font-mono text-[13px] leading-5">
                {group.id}
              </code>
              <span className="text-muted-foreground text-xs leading-4">
                {group.count === 1
                  ? m['site.cli.groupOne']()
                  : m['site.cli.groupCount']({ count: group.count })}
              </span>
            </Link>
          </li>
        ))}
      </Reveal>
    </div>
  )
}
