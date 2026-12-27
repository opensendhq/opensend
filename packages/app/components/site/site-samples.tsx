import { SiteGate } from '@/components/site/site-gate'
import { SITE_SAMPLES_SLOT_CLASS } from '@/constants/site'
import { SITE_SAMPLES_VIEW } from '@/constants/site-pages'
import type { SiteSamplesProps } from '@/types/interfaces/site'
import { cn } from '@repo/ui/lib/utils'

export function SiteSamples({ sample, answer, className }: SiteSamplesProps) {
  return (
    <SiteGate
      key={sample.name}
      prerendered
      className={cn(answer === false ? null : SITE_SAMPLES_SLOT_CLASS, className)}
    >
      <SITE_SAMPLES_VIEW sample={sample} answer={answer} />
    </SiteGate>
  )
}
