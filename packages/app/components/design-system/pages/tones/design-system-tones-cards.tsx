import { DesignSystemExample } from '@/components/design-system/design-system-example'
import { DESIGN_SYSTEM_SITE_BLEED_CLASS } from '@/constants/design-system-site'
import {
  DESIGN_SYSTEM_TONES_BANDS,
  DESIGN_SYSTEM_TONES_STRIP_CARDS,
} from '@/constants/design-system-tones'
import { Sticker } from '@repo/ui/components/sticker'
import { StripCard } from '@repo/ui/components/strip-card'
import { ToneBand } from '@repo/ui/components/tone-band'
import { STICKER_TILTS } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'

export function DesignSystemTonesCards() {
  return (
    <>
      <DesignSystemExample
        title="Strip card"
        uses={['strip-card']}
        note="<StripCard label mark figure title tone ticks>"
        className="bg-background"
        bodyClassName="grid items-stretch gap-4 md:grid-cols-3"
      >
        {DESIGN_SYSTEM_TONES_STRIP_CARDS.map((card) => {
          const Mark = card.mark

          return (
            <StripCard
              key={card.id}
              label={card.label}
              mark={Mark ? <Mark aria-hidden /> : undefined}
              figure={
                card.figure ? (
                  <Sticker
                    icon={card.figure.icon}
                    label={card.figure.label}
                    tilt={STICKER_TILTS.NONE}
                  >
                    {card.figure.text}
                  </Sticker>
                ) : undefined
              }
              figureClassName="flex justify-center py-8"
              title={card.title}
              tone={card.tone}
              ticks={card.ticks}
            >
              {card.text}
            </StripCard>
          )
        })}
      </DesignSystemExample>
      <DesignSystemExample
        title="Tone band"
        uses={['tone-band']}
        note="<ToneBand tone edges> · the edges are off here"
        bodyClassName={cn('grid items-stretch gap-0 p-0', DESIGN_SYSTEM_SITE_BLEED_CLASS)}
      >
        {DESIGN_SYSTEM_TONES_BANDS.map((band) => (
          <ToneBand key={band.tone} tone={band.tone} edges={false}>
            <div className="px-6 py-10 md:px-10">
              <h4 className="text-[22px] font-medium leading-7 tracking-[-0.02em]">{band.title}</h4>
              <p className="mt-2 max-w-[52ch] text-[15px] leading-6 opacity-80">{band.text}</p>
            </div>
          </ToneBand>
        ))}
      </DesignSystemExample>
    </>
  )
}
