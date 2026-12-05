import { HomepageHeading } from '@/components/homepage/homepage-heading'
import { HOMEPAGE_INSET_CLASS, HOMEPAGE_SECTION_MARKS } from '@/constants/homepage'
import type { HomepageIntroProps } from '@/types/interfaces/homepage'
import { Reveal } from '@repo/ui/components/reveal'
import { ToneTag } from '@repo/ui/components/tone-tag'
import { cn } from '@repo/ui/lib/utils'

export function HomepageIntro({
  section,
  lead,
  rest,
  as,
  tilted = false,
  className,
  children,
}: HomepageIntroProps) {
  const mark = HOMEPAGE_SECTION_MARKS[section]

  return (
    <div className={cn(HOMEPAGE_INSET_CLASS, 'py-14 lg:py-20', className)}>
      <Reveal>
        <ToneTag icon={mark.icon} tilted={tilted}>
          {mark.name()}
        </ToneTag>
      </Reveal>
      <HomepageHeading lead={lead} rest={rest} as={as} className="mt-6" />
      {children}
    </div>
  )
}
