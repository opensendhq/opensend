import { DASHBOARD_HOME_PATH } from '@/constants/dashboard-gate'
import type { ClientLoaderFunctionArgs } from 'react-router'
import { redirect } from 'react-router'

export const clientLoader = ({ request }: ClientLoaderFunctionArgs) =>
  redirect(`${DASHBOARD_HOME_PATH}${new URL(request.url).search}`)

export default function DashboardIndexRoute() {
  return null
}
