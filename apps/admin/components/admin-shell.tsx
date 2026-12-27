import { ChartSurfaceContext } from '@repo/ui/components/dither-kit/chart-surface-context'
import { DESIGN_SYSTEM_ICON_CONTEXT } from '@repo/app/constants/design-system-context'
import { useDesignSystemScope } from '@repo/ui/hooks/use-design-system-scope'
import { DESIGN_SYSTEM_SHELL_CLASS } from '@repo/app/constants/design-system'
import { ShellMobileBar } from '@repo/ui/components/shell/shell-mobile-bar'
import { ADMIN_CRUMBS, ADMIN_NOTICE_CLASS } from '@/constants/admin-shell'
import { DESIGN_SYSTEM_SURFACES } from '@repo/ui/constants/design-system'
import { ShellCrumbsContext } from '@repo/ui/lib/shell-crumbs-context'
import { ChartAccentContext } from '@repo/ui/lib/chart-accent-context'
import { CHART_SURFACES } from '@repo/ui/constants/chart-surface'
import { ShellMain } from '@repo/ui/components/shell/shell-main'
import type { AdminShellProps } from '@/types/interfaces/admin'
import { AppShell } from '@repo/ui/components/shell/app-shell'
import { ProductLogo } from '@repo/ui/components/product-logo'
import { Breadcrumbs } from '@repo/ui/components/breadcrumbs'
import { ADMIN_CHART_ACCENT } from '@/constants/admin-data'
import { AdminSidebar } from '@/components/admin-sidebar'
import { adminRouteMatches } from '@/lib/admin-routes'
import { m } from '@repo/messages/paraglide/messages'
import { IconContext } from '@phosphor-icons/react'
import { useLocation } from 'react-router'

export function AdminShell({ admin, notice, children }: AdminShellProps) {
  useDesignSystemScope(DESIGN_SYSTEM_SURFACES.APP)
  const { pathname } = useLocation()
  const crumb = ADMIN_CRUMBS().find((entry) => adminRouteMatches(entry.pattern, pathname))

  return (
    <IconContext.Provider value={DESIGN_SYSTEM_ICON_CONTEXT}>
      <div className={DESIGN_SYSTEM_SHELL_CLASS}>
        <AppShell
          skipLabel={m['admin.shell.skip']()}
          mobileLabel={m['admin.shell.mobile']()}
          sidebar={<AdminSidebar admin={admin} />}
        >
          <ShellMobileBar menuLabel={m['admin.shell.openNav']()}>
            <ProductLogo className="h-5" />
          </ShellMobileBar>
          <ShellMain>
            {notice ? <div className={ADMIN_NOTICE_CLASS}>{notice}</div> : null}
            <ChartSurfaceContext value={CHART_SURFACES.PLAIN}>
              <ChartAccentContext value={ADMIN_CHART_ACCENT}>
                <ShellCrumbsContext
                  value={
                    crumb ? (
                      <Breadcrumbs
                        ancestors
                        aria-label={m['admin.shell.crumbs']()}
                        items={[{ id: crumb.id, label: crumb.label, href: crumb.href }]}
                      />
                    ) : null
                  }
                >
                  {children}
                </ShellCrumbsContext>
              </ChartAccentContext>
            </ChartSurfaceContext>
          </ShellMain>
        </AppShell>
      </div>
    </IconContext.Provider>
  )
}
