import { useCurrentPage } from '#ui/hooks/use-current-page'
import type { PageLinkProps } from '#ui/types/interfaces/current-page'
import { createPath, Link } from 'react-router'

export function PageLink({ current, onClick, ...props }: PageLinkProps) {
  const isCurrent = useCurrentPage()
  const here = current ?? isCurrent(typeof props.to === 'string' ? props.to : createPath(props.to))

  return (
    <Link
      {...props}
      aria-current={here ? 'page' : props['aria-current']}
      data-current={here || undefined}
      onClick={(event) => {
        onClick?.(event)
        if (here) event.preventDefault()
      }}
    />
  )
}
