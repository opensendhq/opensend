import { HomepagePage } from '@repo/app/components/homepage/homepage-page'
import { homepageMeta } from '@repo/app/lib/homepage-meta'

export const meta = () => homepageMeta()

export default function HomeRoute() {
  return <HomepagePage />
}
