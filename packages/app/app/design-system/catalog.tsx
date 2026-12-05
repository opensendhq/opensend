import { DesignSystemCatalogPage } from '@/components/design-system/design-system-catalog-page'
import { DESIGN_SYSTEM_TITLE } from '@/constants/design-system'
import { dashboardMeta } from '@/lib/dashboard-meta'

export const meta = () => dashboardMeta(DESIGN_SYSTEM_TITLE)

export default function DesignSystemCatalogRoute() {
  return <DesignSystemCatalogPage />
}
