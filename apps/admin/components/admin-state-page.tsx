import { ADMIN_STATE_PAGE_CLASS } from '@/constants/admin'
import type { AdminStatePageProps } from '@/types/interfaces/admin'
import { DESIGN_SYSTEM_SURFACES } from '@repo/ui/constants/design-system'
import { useDesignSystemScope } from '@repo/ui/hooks/use-design-system-scope'

export function AdminStatePage({ children }: AdminStatePageProps) {
  useDesignSystemScope(DESIGN_SYSTEM_SURFACES.APP)

  return <main className={ADMIN_STATE_PAGE_CLASS}>{children}</main>
}
