import { HomepageSitePage } from '@repo/app/components/homepage/homepage-site-page'
import { homepageSiteMeta } from '@repo/app/lib/homepage-site-meta'
import type { MetaArgs } from 'react-router'

export const meta = ({ location }: MetaArgs) => homepageSiteMeta(location.pathname)

export default function SiteRoute() {
  return <HomepageSitePage />
}
