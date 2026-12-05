import type { BlogAuthorLinksProps } from '@/types/interfaces/blog'
import { Button } from '@repo/ui/components/button'
import { cn } from '@repo/ui/lib/utils'

export function BlogAuthorLinks({ author, className }: BlogAuthorLinksProps) {
  if (author.profiles.length === 0) return null

  return (
    <ul className={cn('flex items-center gap-1', className)}>
      {author.profiles.map((profile) => (
        <li key={profile.id}>
          <Button asChild size="iconSmall" variant="quiet">
            <a
              href={profile.href}
              target="_blank"
              rel="me noopener noreferrer"
              aria-label={profile.label()}
              title={profile.label()}
              className="no-underline"
            >
              <profile.icon />
            </a>
          </Button>
        </li>
      ))}
    </ul>
  )
}
