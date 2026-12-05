import type { dashboardRouter } from '#api/trpc/dashboard/index'
import type { inferRouterInputs, inferRouterOutputs } from '@trpc/server'

export type DashboardRouter = typeof dashboardRouter

export type DashboardInputs = inferRouterInputs<DashboardRouter>

export type DashboardOutputs = inferRouterOutputs<DashboardRouter>
