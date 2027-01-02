import {
  DASHBOARD_SIGN_IN_ART_PANEL_CLASS,
  DASHBOARD_SIGN_IN_ART_SIDE_CLASS,
  DASHBOARD_SIGN_IN_FORM_SIDE_CLASS,
  DASHBOARD_SIGN_IN_PAGE_CLASS,
} from '@/constants/dashboard-sign-in'
import type { DashboardSignInFrameProps } from '@/types/interfaces/dashboard-sign-in'
import { DashboardSignInBody } from '@/components/dashboard/dashboard-sign-in-body'
import { DESIGN_SYSTEM_ICON_CONTEXT } from '@/constants/design-system-context'
import { useDesignSystemScope } from '@repo/ui/hooks/use-design-system-scope'
import { HomepageHomeLink } from '@/components/homepage/homepage-home-link'
import { DASHBOARD_SIGN_IN_ART } from '@/constants/dashboard-sign-in-late'
import { DESIGN_SYSTEM_SURFACES } from '@repo/ui/constants/design-system'
import { HomepagePanel } from '@/components/homepage/homepage-panel'
import { useMediaQuery } from '@repo/ui/hooks/use-media-query'
import { SHELL_WIDE_QUERY } from '@repo/ui/constants/shell'
import { IconContext } from '@phosphor-icons/react'
import { Suspense } from 'react'

export function DashboardSignInFrame({
  title,
  description,
  back,
  children,
}: DashboardSignInFrameProps) {
  useDesignSystemScope(DESIGN_SYSTEM_SURFACES.APP)
  const wide = useMediaQuery(SHELL_WIDE_QUERY)

  return (
    <IconContext.Provider value={DESIGN_SYSTEM_ICON_CONTEXT}>
      <div className={DASHBOARD_SIGN_IN_PAGE_CLASS}>
        <div className={DASHBOARD_SIGN_IN_FORM_SIDE_CLASS}>
          <header className="flex">
            <HomepageHomeLink />
          </header>
          <main className="flex flex-1 items-center justify-center py-10">
            <DashboardSignInBody title={title} description={description} back={back}>
              {children}
            </DashboardSignInBody>
          </main>
        </div>
        <div aria-hidden className={DASHBOARD_SIGN_IN_ART_SIDE_CLASS}>
          <HomepagePanel className={DASHBOARD_SIGN_IN_ART_PANEL_CLASS}>
            <Suspense fallback={null}>{wide ? <DASHBOARD_SIGN_IN_ART /> : null}</Suspense>
          </HomepagePanel>
        </div>
      </div>
    </IconContext.Provider>
  )
}
