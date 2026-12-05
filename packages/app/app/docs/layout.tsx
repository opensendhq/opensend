import { DocsFrame } from '@/components/docs/docs-frame'
import { Outlet } from 'react-router'

export default function DocsLayoutRoute() {
  return (
    <DocsFrame>
      <Outlet />
    </DocsFrame>
  )
}
