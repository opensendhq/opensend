import { HomepageSitePage } from '@repo/app/components/homepage/homepage-site-page'
import { homepageSiteMeta } from '@repo/app/lib/homepage-site-meta'
import { siteChangelogMeta } from '@repo/app/lib/site-changelog-meta'
import type { MetaArgs } from 'react-router'

export const meta = ({ location }: MetaArgs) =>
  homepageSiteMeta(location.pathname, siteChangelogMeta(location.pathname))

export default function ChangelogRoute() {
  return <HomepageSitePage />
}
