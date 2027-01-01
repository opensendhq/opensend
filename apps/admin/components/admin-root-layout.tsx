import { ADMIN_API_ORIGIN, ADMIN_BRAND_PICTURES, adminContentPolicy } from '@/constants/admin'
import { AdminProviders } from '@/providers/admin-providers'
import type { AdminRootLayoutProps } from '@/types/interfaces/admin'
import { getLocale } from '@repo/messages/paraglide/runtime'
import { DESIGN_SYSTEM_ATTRIBUTE } from '@repo/ui/constants/design-system'
import { installGlassTracks } from '@repo/ui/lib/glass-track'
import { installInputModality } from '@repo/ui/lib/input-modality'
import { installChunkReload } from '@repo/ui/lib/lazy-chunk'
import { installPreferences } from '@repo/ui/lib/preferences'
import { useEffect } from 'react'
import { Links, Meta, Scripts, ScrollRestoration } from 'react-router'

export function AdminRootLayout({ children }: AdminRootLayoutProps) {
  useEffect(() => installInputModality(), [])

  useEffect(() => installGlassTracks(), [])

  useEffect(() => installChunkReload(), [])

  useEffect(() => installPreferences(), [])

  return (
    <html lang={getLocale()} suppressHydrationWarning {...{ [DESIGN_SYSTEM_ATTRIBUTE]: '' }}>
      <head>
        <meta charSet="utf-8" />
        {import.meta.env.PROD ? (
          <meta
            httpEquiv="Content-Security-Policy"
            content={adminContentPolicy(ADMIN_API_ORIGIN, ADMIN_BRAND_PICTURES)}
          />
        ) : null}
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body className="antialiased">
        <AdminProviders>{children}</AdminProviders>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  )
}
