import { DASHBOARD_DEFAULT_SCREEN, dashboardPath } from '@/constants/dashboard'
import type { ClientLoaderFunctionArgs } from 'react-router'
import { redirect } from 'react-router'

export const clientLoader = ({ request }: ClientLoaderFunctionArgs) =>
  redirect(`${dashboardPath(DASHBOARD_DEFAULT_SCREEN)}${new URL(request.url).search}`)

export default function DashboardIndexRoute() {
  return null
}
