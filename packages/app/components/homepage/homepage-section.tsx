import { HOMEPAGE_SECTION_CLASS, HOMEPAGE_SECTION_FADE } from '@/constants/homepage'
import type { HomepageSectionProps } from '@/types/interfaces/homepage'
import { Reveal } from '@repo/ui/components/reveal'
import { cn } from '@repo/ui/lib/utils'

export function HomepageSection({ id, anchor, tone, className, children }: HomepageSectionProps) {
  return (
    <Reveal
      as="section"
      from="still"
      duration={HOMEPAGE_SECTION_FADE}
      id={id ?? anchor}
      tabIndex={-1}
      data-tone={tone}
      className={cn(HOMEPAGE_SECTION_CLASS, className)}
    >
      {children}
    </Reveal>
  )
}
