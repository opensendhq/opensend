import type { AdminFactLinkProps } from '@/types/interfaces/admin-data'
import { PageLink } from '@repo/ui/components/page-link'

export function AdminFactLink({ to, children }: AdminFactLinkProps) {
  return (
    <PageLink to={to} className="underline-offset-4 hover:underline">
      {children}
    </PageLink>
  )
}
