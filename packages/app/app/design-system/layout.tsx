import { DesignSystemLayout } from '@/components/design-system/design-system-layout'
import { DESIGN_SYSTEM_TITLE } from '@/constants/design-system'
import { dashboardMeta } from '@/lib/dashboard-meta'
import { DESIGN_SYSTEM_LINKS } from '@/constants/design-system-links'
import type { LinksFunction } from 'react-router'

export const links: LinksFunction = () => DESIGN_SYSTEM_LINKS

export const meta = () => dashboardMeta(DESIGN_SYSTEM_TITLE)

export default function DesignSystemLayoutRoute() {
  return <DesignSystemLayout />
}
