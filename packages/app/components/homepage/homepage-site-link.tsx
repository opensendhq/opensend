import type { HomepageSiteLinkProps } from '@/types/interfaces/homepage'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { Link } from 'react-router'

export function HomepageSiteLink({
  link,
  tone,
  className,
  children,
  ...props
}: HomepageSiteLinkProps) {
  if (link.href) {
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
    <Link {...props} to={link.to ?? APP_PATHS.HOME} data-tone={tone} className={className}>
      {children}
    </Link>
  )
}
