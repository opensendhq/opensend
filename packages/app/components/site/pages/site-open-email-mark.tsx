import type { HomepageMarkProps } from '@/types/interfaces/homepage'
import { OpenEmailMark } from '@repo/ui/components/open-email-mark'

export function SiteOpenEmailMark({ className }: HomepageMarkProps) {
  return <OpenEmailMark mono className={className} />
}
