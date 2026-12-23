import { SiteGate } from '@/components/site/site-gate'
import { SITE_SAMPLES_SLOT_CLASS } from '@/constants/site'
import { SITE_SAMPLES_VIEW } from '@/constants/site-pages'
import type { SiteSamplesProps } from '@/types/interfaces/site'
import { cn } from '@repo/ui/lib/utils'

export function SiteSamples({ method, answer, className }: SiteSamplesProps) {
  return (
    <SiteGate
      key={method}
      prerendered
      className={cn(answer === false ? null : SITE_SAMPLES_SLOT_CLASS, className)}
    >
      <SITE_SAMPLES_VIEW method={method} answer={answer} />
    </SiteGate>
  )
}
