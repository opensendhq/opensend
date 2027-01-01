import { HomepageHeading } from '@/components/homepage/homepage-heading'
import { HOMEPAGE_INSET_CLASS } from '@/constants/homepage'
import type { SiteIntroProps } from '@/types/interfaces/site'
import { Reveal } from '@repo/ui/components/reveal'
import { ToneTag } from '@repo/ui/components/tone-tag'
import { cn } from '@repo/ui/lib/utils'

export function SiteIntro({
  icon,
  plain,
  label,
  lead,
  rest,
  className,
  children,
}: SiteIntroProps) {
  return (
    <div className={cn(HOMEPAGE_INSET_CLASS, 'bg-background py-14 lg:py-20', className)}>
      <Reveal>
        <ToneTag icon={icon} plain={plain}>
          {label}
        </ToneTag>
      </Reveal>
      <HomepageHeading lead={lead} rest={rest} className="mt-6" />
      {children}
    </div>
  )
}
