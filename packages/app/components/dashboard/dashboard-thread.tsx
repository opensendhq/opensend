import { DashboardThreadPage } from '@/components/dashboard/dashboard-thread-page'
import { useParams } from 'react-router'

export function DashboardThread() {
  const { id = '' } = useParams()
  return <DashboardThreadPage key={id} id={id} />
}
