import type { DashboardOpeningPlan } from '@/types/interfaces/dashboard-openings'
import { createContext } from 'react'

export const DashboardOpeningPlanContext = createContext<DashboardOpeningPlan | null>(null)
