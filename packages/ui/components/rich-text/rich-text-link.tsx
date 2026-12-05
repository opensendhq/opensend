import type { RichTextLinkProps } from '#ui/types/interfaces/ui'
import { Link } from 'react-router'

export function RichTextLink({ href, children }: RichTextLinkProps) {
  if (href.startsWith('/')) return <Link to={href}>{children}</Link>
  if (href.startsWith('http'))
    return (
      <a href={href} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    )
  return <a href={href}>{children}</a>
}
