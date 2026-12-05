import type { HomepageSiteLinkProps } from '@/types/interfaces/homepage'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { Link } from 'react-router'

export function HomepageSiteLink({ link, tone, className, children }: HomepageSiteLinkProps) {
  if (link.href) {
    return (
      <a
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
    <Link to={link.to ?? APP_PATHS.HOME} data-tone={tone} className={className}>
      {children}
    </Link>
  )
}
