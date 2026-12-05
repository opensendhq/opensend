import {
  SITE_FEATURES_SURFACE_HEAD,
  SITE_FEATURES_SURFACE_ROWS,
} from '@/constants/site-features'
import { m } from '@repo/messages/paraglide/messages'
import { ResponsiveTable } from '@repo/ui/components/responsive-table'

export function SiteFeaturesSurfaces() {
  return (
    <ResponsiveTable
      label={m['site.features.surfacesTable']()}
      head={SITE_FEATURES_SURFACE_HEAD()}
      rows={SITE_FEATURES_SURFACE_ROWS()}
    />
  )
}
