import { SesCostCalculatorCount } from '@/components/site/tools/ses-cost-calculator-count'
import { SES_COUNT_FIELDS, SES_VOLUMES } from '@/constants/ses-cost'
import { SES_SENT_FACE } from '@/constants/site-tool-ses-cost-calculator'
import { homepageCount } from '@/lib/homepage-pricing'
import { sesCountRead, sesVolumeStep } from '@/lib/ses-cost'
import type { SesCostCalculatorPartProps } from '@/types/interfaces/site-tool-ses-cost-calculator'
import { m } from '@repo/messages/paraglide/messages'
import { Slider } from '@repo/ui/components/slider'

export function SesCostCalculatorVolume({ tool }: SesCostCalculatorPartProps) {
  const sent = sesCountRead(tool.texts.sent, SES_COUNT_FIELDS.SENT) ?? 0
  const step = sesVolumeStep(sent)

  return (
    <div className="grid gap-4">
      <SesCostCalculatorCount tool={tool} face={SES_SENT_FACE} />
      <Slider
        min={0}
        max={SES_VOLUMES.length - 1}
        step={1}
        value={[step]}
        onValueChange={([next]) =>
          tool.setText(SES_COUNT_FIELDS.SENT, homepageCount(SES_VOLUMES[next ?? step] ?? sent))
        }
        thumbLabel={m['site.tools.sesCostCalculator.sent']()}
        thumbValueText={m['site.tools.sesCostCalculator.sentSlider']({ count: homepageCount(sent) })}
      />
    </div>
  )
}
