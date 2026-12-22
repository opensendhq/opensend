import { DesignSystemExample } from '@/components/design-system/design-system-example'
import { DesignSystemTonesProgress } from '@/components/design-system/pages/tones/design-system-tones-progress'
import {
  DESIGN_SYSTEM_TONES_FIELD_CELL,
  DESIGN_SYSTEM_TONES_FIELD_NOTE,
  DESIGN_SYSTEM_TONES_FIELD_ROW_CLASS,
  DESIGN_SYSTEM_TONES_FIELD_TONES,
  DESIGN_SYSTEM_TONES_GROUND_CLASS,
  DESIGN_SYSTEM_TONES_GROUND_LINE,
  DESIGN_SYSTEM_TONES_GROUND_TITLE,
  DESIGN_SYSTEM_TONES_PATTERNS,
  DESIGN_SYSTEM_TONES_STRIP_ABOVE,
  DESIGN_SYSTEM_TONES_CODES,
  DESIGN_SYSTEM_TONES_STRIP_BELOW,
  DESIGN_SYSTEM_TONES_STRIPS,
} from '@/constants/design-system-tones'
import { PixelCorner } from '@repo/ui/components/pixel-corner'
import { PixelField } from '@repo/ui/components/pixel-field'
import { PixelGlyphs } from '@repo/ui/components/pixel-glyphs'
import { PixelGround } from '@repo/ui/components/pixel-ground'
import { PixelLoader } from '@repo/ui/components/pixel-loader'
import { PixelStrip } from '@repo/ui/components/pixel-strip'
import { PIXEL_LOOKS } from '@repo/ui/constants/pixel'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'

export function DesignSystemTonesPixels() {
  return (
    <>
      <DesignSystemExample
        title="Pixel field"
        uses={['pixel-field']}
        note="<PixelField pattern cell gap seed alive>"
        bodyClassName="grid items-stretch gap-4"
      >
        <div>
          <p className="text-muted-foreground max-w-2xl text-sm leading-5">
            {DESIGN_SYSTEM_TONES_FIELD_NOTE}
          </p>
        </div>
        <div className={cn(DESIGN_SYSTEM_TONES_FIELD_ROW_CLASS, 'max-md:hidden')}>
          <span />
          {DESIGN_SYSTEM_TONES_FIELD_TONES.map((tone) => (
            <span key={tone} className="text-muted-foreground font-mono text-xs">
              {tone}
            </span>
          ))}
        </div>
        {DESIGN_SYSTEM_TONES_PATTERNS.map((entry) => (
          <figure key={entry.pattern} className={DESIGN_SYSTEM_TONES_FIELD_ROW_CLASS}>
            <figcaption className="col-span-3 grid gap-0.5 md:col-span-1">
              <span className="flex items-baseline gap-2 font-mono text-xs">
                {entry.pattern}
                <span className="text-muted-foreground">{PIXEL_LOOKS[entry.pattern].mode}</span>
              </span>
              <span className="text-muted-foreground text-support leading-5">{entry.detail}</span>
            </figcaption>
            {DESIGN_SYSTEM_TONES_FIELD_TONES.map((tone) => (
              <div
                key={tone}
                data-tone={tone}
                className="text-tone bg-background h-[120px] min-w-0 overflow-hidden rounded-xl border"
              >
                <PixelField pattern={entry.pattern} cell={DESIGN_SYSTEM_TONES_FIELD_CELL} alive />
              </div>
            ))}
          </figure>
        ))}
      </DesignSystemExample>
      <DesignSystemExample
        title="Pixel ground"
        uses={['pixel-ground']}
        note="<PixelGround> · behind a hero, inside a section that isolates"
        bodyClassName="block p-0"
      >
        <div data-tone={FEATURE_TONES.BLUE} className={DESIGN_SYSTEM_TONES_GROUND_CLASS}>
          <PixelGround className="left-0 w-full" />
          <p className="text-2xl font-medium tracking-[-0.02em]">
            {DESIGN_SYSTEM_TONES_GROUND_TITLE}
          </p>
          <p className="text-muted-foreground mt-2 max-w-sm text-sm leading-6">
            {DESIGN_SYSTEM_TONES_GROUND_LINE}
          </p>
        </div>
      </DesignSystemExample>
      <DesignSystemExample
        title="Pixel strip"
        uses={['pixel-strip']}
        note="<PixelStrip className wide> · the rule between two parts of a page, across the window with wide"
        bodyClassName="grid items-start gap-4 md:grid-cols-2"
      >
        {DESIGN_SYSTEM_TONES_STRIPS.map((strip) => (
          <figure key={strip.id} className="grid min-w-0 gap-2.5">
            <div className="bg-background overflow-hidden rounded-xl border">
              <p className="px-5 py-4 text-sm">{DESIGN_SYSTEM_TONES_STRIP_ABOVE}</p>
              <PixelStrip className={strip.className} />
              <p className="text-muted-foreground px-5 py-4 text-sm">
                {DESIGN_SYSTEM_TONES_STRIP_BELOW}
              </p>
            </div>
            <figcaption className="text-muted-foreground font-mono text-xs">
              {strip.caption}
            </figcaption>
          </figure>
        ))}
      </DesignSystemExample>
      <DesignSystemTonesProgress />
      <DesignSystemExample
        title="Pixel glyphs"
        uses={['pixel-glyphs', 'pixel-loader']}
        note="<PixelGlyphs text live> digits as squares · <PixelLoader> the loader every wait draws"
        bodyClassName="grid items-stretch gap-3 sm:grid-cols-3"
      >
        {DESIGN_SYSTEM_TONES_FIELD_TONES.map((tone, index) => (
          <div
            key={tone}
            data-tone={tone}
            className="bg-background text-tone flex h-28 items-center justify-center gap-5 rounded-xl border"
          >
            <PixelGlyphs text={DESIGN_SYSTEM_TONES_CODES[index] ?? ''} live className="h-12" />
            <PixelLoader className="size-5" />
          </div>
        ))}
      </DesignSystemExample>
      <DesignSystemExample
        title="Pixel corner"
        uses={['pixel-corner']}
        note="<PixelCorner flipped> · the top corners of a plate"
        bodyClassName="grid items-stretch gap-3 sm:grid-cols-3"
      >
        {DESIGN_SYSTEM_TONES_FIELD_TONES.map((tone) => (
          <div
            key={tone}
            data-tone={tone}
            className="bg-background text-tone relative flex h-24 items-end justify-center rounded-xl border pb-3"
          >
            <PixelCorner className="absolute left-2.5 top-2.5" />
            <PixelCorner flipped className="absolute right-2.5 top-2.5" />
            <span className="text-muted-foreground font-mono text-xs">{tone}</span>
          </div>
        ))}
      </DesignSystemExample>
    </>
  )
}
