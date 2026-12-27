import { DesignSystemExample } from '@/components/design-system/design-system-example'
import {
  DESIGN_SYSTEM_TONES_ROWS,
  DESIGN_SYSTEM_TONES_STICKERS,
  DESIGN_SYSTEM_TONES_SWATCHES,
  DESIGN_SYSTEM_TONES_TAGS,
} from '@/constants/design-system-tones'
import { PaperPlaneTilt } from '@phosphor-icons/react'
import { LanguageMark } from '@repo/ui/components/docs/language-mark'
import { Sticker } from '@repo/ui/components/sticker'
import { ToneTag } from '@repo/ui/components/tone-tag'
import { ToneTile } from '@repo/ui/components/tone-tile'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'

export function DesignSystemTones() {
  return (
    <>
      <DesignSystemExample
        title="Feature tones"
        uses={['tone-tile', 'tone-tag', 'sticker']}
        note="<ToneTile icon tone> · <ToneTag icon tone> · <Sticker icon label tone>"
        bodyClassName="block p-0"
      >
        <ul className="divide-y">
          {DESIGN_SYSTEM_TONES_ROWS.map((row) => (
            <li key={row.tone} className="grid gap-5 p-6">
              <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
                <div className="grid min-w-0 gap-0.5">
                  <p className="font-mono text-xs">{row.tone}</p>
                  <p className="text-muted-foreground text-support leading-5">{row.usage}</p>
                </div>
                <div className="flex min-w-0 flex-wrap items-center gap-x-5 gap-y-4">
                  <ToneTile icon={row.icon} tone={row.tone} />
                  <ToneTag icon={row.icon} tone={row.tone}>
                    {row.tag}
                  </ToneTag>
                  <Sticker icon={row.icon} label={row.stickerLabel} tone={row.tone}>
                    {row.sticker}
                  </Sticker>
                </div>
              </div>
              <ul
                data-tone={row.tone}
                className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7"
              >
                {DESIGN_SYSTEM_TONES_SWATCHES.map((swatch) => (
                  <li key={swatch.id} className="grid min-w-0 content-start gap-1.5">
                    <span
                      className={cn(
                        'flex h-11 items-center justify-center rounded-md border text-sm font-medium',
                        swatch.className,
                      )}
                    >
                      {swatch.name}
                    </span>
                    <span className="grid min-w-0">
                      {swatch.utilities.map((utility) => (
                        <span
                          key={utility}
                          className="text-muted-foreground truncate font-mono text-[11px] leading-4"
                        >
                          {utility}
                        </span>
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </DesignSystemExample>
      <DesignSystemExample
        title="Tag sizes and sticker tilts"
        uses={['tone-tag', 'sticker']}
        note="<ToneTag size tilted mark> · <Sticker size tilt>, with or without an icon or a label"
        bodyClassName="grid items-center gap-x-10 gap-y-8 lg:grid-cols-[auto_minmax(0,1fr)]"
      >
        <div className="flex flex-wrap items-center gap-x-5 gap-y-4">
          {DESIGN_SYSTEM_TONES_TAGS.map((tag) => (
            <ToneTag
              key={tag.id}
              icon={PaperPlaneTilt}
              tone={FEATURE_TONES.BLUE}
              size={tag.size}
              tilted={tag.tilted}
              mark={tag.brand ? <LanguageMark language={tag.brand} /> : undefined}
            >
              {tag.text}
            </ToneTag>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-5">
          {DESIGN_SYSTEM_TONES_STICKERS.map((sticker) => (
            <Sticker
              key={sticker.id}
              icon={sticker.icon}
              label={sticker.label}
              tone={FEATURE_TONES.VIOLET}
              size={sticker.size}
              tilt={sticker.tilt}
            >
              {sticker.text}
            </Sticker>
          ))}
        </div>
      </DesignSystemExample>
    </>
  )
}
