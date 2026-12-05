import { APP_PATHS } from '@repo/api/constants/app-paths'
import { HomepagePage } from '@repo/app/components/homepage/homepage-page'
import { HOMEPAGE_META } from '@repo/app/constants/homepage'
import { withShareMeta } from '@repo/app/lib/site-meta'

export const meta = () => withShareMeta(APP_PATHS.HOME, HOMEPAGE_META())

export default function HomeRoute() {
  return <HomepagePage />
}
