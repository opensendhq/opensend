import { HOMEPAGE_SOCIAL_LINKS } from '@/constants/homepage-site'
import type { HomepageSocialLinksProps } from '@/types/interfaces/homepage'
import { Button } from '@repo/ui/components/button'
import { cn } from '@repo/ui/lib/utils'

export function HomepageSocialLinks({ className }: HomepageSocialLinksProps) {
  return (
    <ul className={cn('flex items-center gap-1', className)}>
      {HOMEPAGE_SOCIAL_LINKS.map((link) => (
        <li key={link.id}>
          <Button asChild size="iconSmall" variant="quiet">
            <a
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={link.label()}
              title={link.label()}
              className="no-underline"
            >
              <link.icon />
            </a>
          </Button>
        </li>
      ))}
    </ul>
  )
}
