import type { HomepageSiteLinkProps } from '@/types/interfaces/homepage'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { PageLink } from '@repo/ui/components/page-link'

export function HomepageSiteLink({
  link,
  tone,
  className,
  children,
  ...props
}: HomepageSiteLinkProps) {
  if (link.href && !link.sameTab) {
    return (
      <a
        {...props}
        href={link.href}
        target="_blank"
        rel="noopener noreferrer"
        data-tone={tone}
        className={className}
      >
        {children}
      </a>
    )
  }

  return (
    <PageLink
      {...props}
      to={link.to ?? link.href ?? APP_PATHS.HOME}
      data-tone={tone}
      className={className}
    >
      {children}
    </PageLink>
  )
}
