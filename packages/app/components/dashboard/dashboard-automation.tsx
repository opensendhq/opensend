import { DashboardAutomationScreen } from '@/components/dashboard/dashboard-automation-screen'
import { useParams } from 'react-router'

export function DashboardAutomation() {
  const { id = '' } = useParams()

  return <DashboardAutomationScreen key={id} id={id} />
}
