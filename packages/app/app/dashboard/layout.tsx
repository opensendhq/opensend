import { DashboardLayout } from '@/components/dashboard/dashboard-layout'
import { DESIGN_SYSTEM_LINKS } from '@/constants/design-system-links'
import type { LinksFunction } from 'react-router'

export const links: LinksFunction = () => DESIGN_SYSTEM_LINKS

export default function DashboardLayoutRoute() {
  return <DashboardLayout />
}
