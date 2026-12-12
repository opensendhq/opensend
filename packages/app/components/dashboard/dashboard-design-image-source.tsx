import { DashboardDesignImageHosting } from '@/components/dashboard/dashboard-design-image-hosting'
import { DashboardDesignImageThumbs } from '@/components/dashboard/dashboard-design-image-thumbs'
import {
  DASHBOARD_DESIGN_IMAGE_BROKEN,
  DASHBOARD_DESIGN_IMAGE_EMPTY,
  DASHBOARD_DESIGN_IMAGE_FILLED,
  DASHBOARD_DESIGN_IMAGE_PREVIEW,
  DASHBOARD_DESIGN_IMAGE_PREVIEW_CLASS,
  DASHBOARD_DESIGN_IMAGE_REUSE,
  DASHBOARD_DESIGN_IMAGE_STATES,
  DASHBOARD_DESIGN_IMAGE_WAITING_CLASS,
  designImageHost,
} from '@/constants/dashboard-design'
import { DASHBOARD_DESIGN_INSPECTOR_NOTE_CLASS } from '@/constants/dashboard-design-panels-inspector'
import { designOwnFile } from '@/lib/dashboard-design-canvas-own'
import { DashboardDesignImageHostingContext, designImagePlace } from '@/lib/dashboard-design-image'
import type { DashboardDesignImageSourceProps } from '@/types/interfaces/dashboard-design'
import { use, useMemo, useState } from 'react'

export function DashboardDesignImageSource({
  src,
  others,
  onPick,
}: DashboardDesignImageSourceProps) {
  const place = designImagePlace(src)
  const hosted = use(DashboardDesignImageHostingContext)
  const [broken, setBroken] = useState('')
  const used = useMemo(
    () => others.filter(designOwnFile).map((other) => ({ value: other, shown: other, name: other })),
    [others],
  )
  const addressed =
    place.state === DASHBOARD_DESIGN_IMAGE_STATES.HTTPS ||
    place.state === DASHBOARD_DESIGN_IMAGE_STATES.OTHER
  const own = addressed && designOwnFile(place.src)
  const preview = (shown: string | null) => {
    const missing = shown !== null && broken === shown
    return (
      <>
        {shown && !missing ? (
          <img
            key={shown}
            src={shown}
            alt={DASHBOARD_DESIGN_IMAGE_PREVIEW()}
            onError={() => setBroken(shown)}
            className={DASHBOARD_DESIGN_IMAGE_PREVIEW_CLASS}
          />
        ) : addressed ? (
          <div aria-hidden className={DASHBOARD_DESIGN_IMAGE_WAITING_CLASS} />
        ) : null}
        <p className={DASHBOARD_DESIGN_INSPECTOR_NOTE_CLASS}>
          {missing
            ? DASHBOARD_DESIGN_IMAGE_BROKEN()
            : addressed
              ? designImageHost(place.host)
              : place.state === DASHBOARD_DESIGN_IMAGE_STATES.VARIABLE
                ? DASHBOARD_DESIGN_IMAGE_FILLED()
                : DASHBOARD_DESIGN_IMAGE_EMPTY()}
        </p>
      </>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      {hosted ? (
        <DashboardDesignImageHosting place={place} others={others} onPick={onPick} preview={preview} />
      ) : (
        <>
          {preview(own ? place.src : null)}
          {used.length > 0 ? (
            <DashboardDesignImageThumbs
              label={DASHBOARD_DESIGN_IMAGE_REUSE()}
              items={used}
              current={place.src}
              onPick={onPick}
            />
          ) : null}
        </>
      )}
    </div>
  )
}
