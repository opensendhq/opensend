import { askDashboardOpening } from '@/lib/dashboard-opening'
import { useLocation } from 'react-router'
import { useState } from 'react'

export function useDashboardOpening(): void {
  const location = useLocation()
  useState(() => askDashboardOpening(location))
}
