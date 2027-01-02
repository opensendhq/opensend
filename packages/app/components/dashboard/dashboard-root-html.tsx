import {
  DASHBOARD_HYDRATED_ATTRIBUTE,
  DASHBOARD_THEME_DARK_COLOR,
  DASHBOARD_THEME_LIGHT_COLOR,
} from '@/constants/dashboard-root'
import type { DashboardRootHtmlProps } from '@/types/interfaces/dashboard-root'
import { DESIGN_SYSTEM_ATTRIBUTE } from '@repo/ui/constants/design-system'
import { Links, Meta, Scripts, ScrollRestoration } from 'react-router'
import { installInputModality } from '@repo/ui/lib/input-modality'
import { installPreferences } from '@repo/ui/lib/preferences'
import { installGlassTracks } from '@repo/ui/lib/glass-track'
import { getLocale } from '@repo/messages/paraglide/runtime'
import { installChunkReload } from '@repo/ui/lib/lazy-chunk'
import { useEffect } from 'react'

export function DashboardRootHtml({ prepaint, opening, children }: DashboardRootHtmlProps) {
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
        <script dangerouslySetInnerHTML={{ __html: prepaint }} />
        {opening}
        <Links />
      </head>
      <body className="antialiased">
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  )
}
