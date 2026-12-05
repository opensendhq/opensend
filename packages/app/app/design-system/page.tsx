import { DesignSystemHome } from '@/components/design-system/design-system-home'
import { DESIGN_SYSTEM_TITLE } from '@/constants/design-system'
import { dashboardMeta } from '@/lib/dashboard-meta'

export const meta = () => dashboardMeta(DESIGN_SYSTEM_TITLE)

export default function DesignSystemRoute() {
  return <DesignSystemHome />
}
