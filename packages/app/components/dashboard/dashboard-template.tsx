import { DashboardTemplateScreen } from '@/components/dashboard/dashboard-template-screen'
import { useParams } from 'react-router'

export function DashboardTemplate() {
  const { id = '' } = useParams()

  return <DashboardTemplateScreen key={id} id={id} />
}
