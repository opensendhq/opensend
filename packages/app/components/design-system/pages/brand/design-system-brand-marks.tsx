import { DesignSystemExample } from '@/components/design-system/design-system-example'
import {
  DESIGN_SYSTEM_BRAND_CAPTION_CLASS,
  DESIGN_SYSTEM_BRAND_MARK_SIZES,
  DESIGN_SYSTEM_BRAND_TILE_CLASS,
} from '@/constants/design-system-brand'
import { AppLogo } from '@repo/ui/components/app-logo'
import { AppMark } from '@repo/ui/components/app-mark'
import { OpenEmailMark } from '@repo/ui/components/open-email-mark'
import { ProviderMark } from '@repo/ui/components/provider-mark'
import { PROVIDER_MARKS } from '@repo/ui/constants/provider-marks'
import { valuesOf } from '@repo/api/constants/sets'
import { cn } from '@repo/ui/lib/utils'

export function DesignSystemBrandMarks() {
  return (
    <>
      <DesignSystemExample
        title="App mark" uses={['app-mark']}
        note="<AppMark mono label>"
        bodyClassName="grid items-stretch gap-4 md:grid-cols-2"
      >
        <figure className="grid gap-2.5">
          <div className={cn(DESIGN_SYSTEM_BRAND_TILE_CLASS, 'bg-background')}>
            {DESIGN_SYSTEM_BRAND_MARK_SIZES.map((size) => (
              <AppMark key={size} label="" className={size} />
            ))}
          </div>
          <figcaption className={DESIGN_SYSTEM_BRAND_CAPTION_CLASS}>
            AppMark, in its own colour at every size
          </figcaption>
        </figure>
        <figure className="grid gap-2.5">
          <div className={cn(DESIGN_SYSTEM_BRAND_TILE_CLASS, 'bg-background')}>
            <AppMark mono label="" className="text-foreground size-8" />
            <AppMark mono label="" className="text-muted-foreground size-8" />
            <span className="bg-primary text-primary-foreground grid size-12 place-items-center rounded-xl">
              <AppMark mono label="" className="size-7" />
            </span>
          </div>
          <figcaption className={DESIGN_SYSTEM_BRAND_CAPTION_CLASS}>
            AppMark with mono, in the text colour around it
          </figcaption>
        </figure>
      </DesignSystemExample>
      <DesignSystemExample
        title="App logo"
        uses={['app-logo']}
        note="<AppLogo mono label> the platform's own logo: its mark and its name as outlines"
      >
        <div className={cn(DESIGN_SYSTEM_BRAND_TILE_CLASS, 'bg-background')}>
          <AppLogo className="text-foreground h-8" />
          <AppLogo className="text-foreground h-5" />
          <AppLogo mono className="text-muted-foreground h-5" />
        </div>
      </DesignSystemExample>
      <DesignSystemExample
        title="OpenEmail mark"
        uses={['open-email-mark']}
        note="<OpenEmailMark mono label> OpenEmail's own mark, drawn from its own file"
        bodyClassName="grid items-stretch gap-4 md:grid-cols-2"
      >
        <figure className="grid gap-2.5">
          <div className={cn(DESIGN_SYSTEM_BRAND_TILE_CLASS, 'bg-background')}>
            {DESIGN_SYSTEM_BRAND_MARK_SIZES.map((size) => (
              <OpenEmailMark key={size} className={size} />
            ))}
          </div>
          <figcaption className={DESIGN_SYSTEM_BRAND_CAPTION_CLASS}>
            OpenEmailMark, in its own colours at every size
          </figcaption>
        </figure>
        <figure className="grid gap-2.5">
          <div className={cn(DESIGN_SYSTEM_BRAND_TILE_CLASS, 'bg-background')}>
            <OpenEmailMark mono className="text-foreground size-8" />
            <OpenEmailMark mono className="text-muted-foreground size-8" />
            <span className="bg-primary text-primary-foreground grid size-12 place-items-center rounded-xl">
              <OpenEmailMark mono className="size-7" />
            </span>
          </div>
          <figcaption className={DESIGN_SYSTEM_BRAND_CAPTION_CLASS}>
            OpenEmailMark with mono, in the text colour around it, for a filled tile
          </figcaption>
        </figure>
      </DesignSystemExample>
      <DesignSystemExample
        title="Provider marks"
        uses={['provider-mark']}
        note="<ProviderMark provider> the official mark of a sign-in provider, in its own colours"
      >
        <div className={cn(DESIGN_SYSTEM_BRAND_TILE_CLASS, 'bg-background')}>
          {valuesOf(PROVIDER_MARKS).map((provider) => (
            <ProviderMark key={provider} provider={provider} className="size-6" />
          ))}
        </div>
      </DesignSystemExample>
    </>
  )
}
