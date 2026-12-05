import type { DashboardSignedOutProps } from '@/types/interfaces/dashboard-live'
import { forgetSignedInHint } from '@repo/client/lib/dashboard-auth'
import { Navigate } from 'react-router'
import { useEffect } from 'react'

export function DashboardSignedOut({ to }: DashboardSignedOutProps) {
  useEffect(() => forgetSignedInHint(), [])

  return <Navigate to={to} replace />
}
