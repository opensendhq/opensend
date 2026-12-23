import { HOMEPAGE_MOBILE_TITLE_CLASS } from '@/constants/homepage-site'
import type { HomepageNavGroupProps } from '@/types/interfaces/homepage'
import { STRIP_LABEL_CLASS } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'

export function HomepageMobileTitle({ group }: HomepageNavGroupProps) {
  if (!group.title) return null

  return <p className={cn(STRIP_LABEL_CLASS, HOMEPAGE_MOBILE_TITLE_CLASS)}>{group.title()}</p>
}
