import { DesignSystemExample } from '@/components/design-system/design-system-example'
import { DESIGN_SYSTEM_DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import { DASHBOARD_SCREEN_LIST } from '@/constants/dashboard-screens'
import type { DashboardScreen } from '@/types/types/dashboard'
import { DASHBOARD_PATH } from '@/constants/design-system-pages'
import { DASHBOARD_SURFACE_ORIGIN } from '@/constants/web-surfaces'
import { ArrowRight, ArrowSquareOut } from '@phosphor-icons/react'
import { Button } from '@repo/ui/components/button'

const listScreenOf = (id: DashboardScreen): DashboardScreen =>
  DASHBOARD_SCREEN_LIST.find((entry) => entry.id === id)?.nav ?? id

export function DesignSystemDashboard() {
  return (
    <>
      <DesignSystemExample title="The dashboard" bodyClassName="flex-col items-start gap-4">
        <p className="text-muted-foreground max-w-2xl text-sm leading-5">
          The product itself. It shares nothing with the old screens: its sidebar, its bar and
          every page are assembled from the components on the other pages, and each page reads and
          writes through the API. A new screen starts as a copy of one of these.
        </p>
        <Button asChild>
          <a href={DASHBOARD_PATH} className="no-underline">
            Open the dashboard
            <ArrowSquareOut />
          </a>
        </Button>
      </DesignSystemExample>
      <DesignSystemExample title="Screens" bodyClassName="grid gap-3 p-4 md:grid-cols-2">
        {DESIGN_SYSTEM_DASHBOARD_SCREENS.map((screen) => (
          <a
            key={screen.id}
            href={`${DASHBOARD_SURFACE_ORIGIN}${dashboardPath(listScreenOf(screen.id))}`}
            className="bg-background hover:border-gray-a7 group flex h-full flex-col rounded-lg border p-4 no-underline transition-hover"
          >
            <span className="text-foreground flex items-center justify-between gap-3 text-sm font-medium">
              {screen.title()}
              <ArrowRight
                aria-hidden
                className="text-muted-foreground group-hover:text-foreground size-3.5"
              />
            </span>
            <span className="text-muted-foreground mt-1 text-support leading-5">
              {screen.description()}
            </span>
            <span className="text-muted-foreground mt-3 font-mono text-xs leading-4">
              {screen.built}
            </span>
          </a>
        ))}
      </DesignSystemExample>
    </>
  )
}
