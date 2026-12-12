import {
  DASHBOARD_HYDRATED_ATTRIBUTE,
  DASHBOARD_PREPAINT,
  DASHBOARD_THEME_DARK_COLOR,
  DASHBOARD_THEME_LIGHT_COLOR,
} from '@/constants/dashboard-root'
import { useActivityTracker } from '@/hooks/use-activity-tracker'
import { useVisitBeacon } from '@/hooks/use-visit-beacon'
import { DashboardProviders } from '@/providers/dashboard-providers'
import type { DashboardRootLayoutProps } from '@/types/interfaces/dashboard-root'
import { getLocale } from '@repo/messages/paraglide/runtime'
import { DESIGN_SYSTEM_ATTRIBUTE } from '@repo/ui/constants/design-system'
import { installGlassTracks } from '@repo/ui/lib/glass-track'
import { installInputModality } from '@repo/ui/lib/input-modality'
import { installChunkReload } from '@repo/ui/lib/lazy-chunk'
import { installPreferences } from '@repo/ui/lib/preferences'
import { useEffect } from 'react'
import { Links, Meta, Scripts, ScrollRestoration } from 'react-router'

export function DashboardRootLayout({ children, tail }: DashboardRootLayoutProps) {
  useVisitBeacon()
  useActivityTracker()

  useEffect(() => {
    document.documentElement.setAttribute(DASHBOARD_HYDRATED_ATTRIBUTE, '')
  }, [])

  useEffect(() => installInputModality(), [])

  useEffect(() => installGlassTracks(), [])

  useEffect(() => installChunkReload(), [])

  useEffect(() => installPreferences(), [])

  return (
    <html lang={getLocale()} suppressHydrationWarning {...{ [DESIGN_SYSTEM_ATTRIBUTE]: '' }}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta
          name="theme-color"
          content={DASHBOARD_THEME_DARK_COLOR}
          media="(prefers-color-scheme: dark)"
        />
        <meta
          name="theme-color"
          content={DASHBOARD_THEME_LIGHT_COLOR}
          media="(prefers-color-scheme: light)"
        />
        <Meta />
        <script dangerouslySetInnerHTML={{ __html: DASHBOARD_PREPAINT }} />
        <Links />
      </head>
      <body className="antialiased">
        <DashboardProviders>{children}</DashboardProviders>
        {tail}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  )
}
