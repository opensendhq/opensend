import { DashboardDesignImageHosting } from '@/components/dashboard/dashboard-design-image-hosting'
import { DashboardDesignImageThumbs } from '@/components/dashboard/dashboard-design-image-thumbs'
import {
  DASHBOARD_DESIGN_IMAGE_BROKEN,
  DASHBOARD_DESIGN_IMAGE_EMPTY,
  DASHBOARD_DESIGN_IMAGE_FILLED,
  DASHBOARD_DESIGN_IMAGE_PREVIEW,
  DASHBOARD_DESIGN_IMAGE_REUSE,
  DASHBOARD_DESIGN_IMAGE_STATES,
  designImageHost,
} from '@/constants/dashboard-design'
import { DASHBOARD_DESIGN_INSPECTOR_NOTE_CLASS } from '@/constants/dashboard-design-panels-inspector'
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
  const [loaded, setLoaded] = useState('')
  const [broken, setBroken] = useState('')
  const used = useMemo(
    () => others.map((other) => ({ value: other, shown: other, name: other })),
    [others],
  )
  const addressed =
    place.state === DASHBOARD_DESIGN_IMAGE_STATES.HTTPS ||
    place.state === DASHBOARD_DESIGN_IMAGE_STATES.OTHER
  const missing = addressed && broken === place.src
  const area = (
    <>
      {addressed && !missing ? (
        <img
          key={place.src}
          src={place.src}
          alt={DASHBOARD_DESIGN_IMAGE_PREVIEW()}
          onLoad={() => setLoaded(place.src)}
          onError={() => setBroken(place.src)}
          className="bg-muted max-h-28 w-full rounded-md border object-contain"
        />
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

  return (
    <div className="flex flex-col gap-2">
      {hosted ? (
        <DashboardDesignImageHosting
          place={place}
          loaded={addressed && loaded === place.src}
          others={others}
          onPick={onPick}
        >
          {area}
        </DashboardDesignImageHosting>
      ) : (
        <>
          {area}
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
