import { DashboardDesignImageThumbs } from '@/components/dashboard/dashboard-design-image-thumbs'
import { DashboardImagesDialog } from '@/components/dashboard/dashboard-images-dialog'
import {
  DASHBOARD_DESIGN_INSPECTOR_LABEL_CLASS,
  DASHBOARD_DESIGN_INSPECTOR_NOTE_CLASS,
} from '@/constants/dashboard-design-panels-inspector'
import {
  DASHBOARD_IMAGE_LIBRARY_EMPTY,
  DASHBOARD_IMAGE_LIBRARY_EMPTY_HINT,
  DASHBOARD_IMAGE_LIBRARY_LOADING,
  DASHBOARD_IMAGE_LIBRARY_QUERY,
  DASHBOARD_IMAGE_LIBRARY_TITLE,
  DASHBOARD_IMAGE_MANAGE,
  DASHBOARD_IMAGE_UPLOAD,
  dashboardImageLibraryRest,
  dashboardImageUploadedName,
} from '@/constants/dashboard-images'
import {
  DASHBOARD_LIVE_MS,
  DASHBOARD_NOT_LOADED_DESCRIPTION,
  DASHBOARD_NOT_LOADED_TITLE,
} from '@/constants/dashboard-live'
import { imageAddressOf } from '@/lib/dashboard-images'
import type { DashboardDesignImageLibraryProps } from '@/types/interfaces/dashboard-images'
import { ImagesSquare, UploadSimple } from '@phosphor-icons/react'
import { DASHBOARD_IMAGE_ORIGINS } from '@repo/api/constants/dashboard-images'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { Button } from '@repo/ui/components/button'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { Skeleton } from '@repo/ui/components/skeleton'
import { EMPTY_SLOT_SIZES, TONE_VALUES } from '@repo/ui/constants/ui'
import { retryAction } from '@repo/ui/lib/empty-slot'
import { useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'

export function DashboardDesignImageLibrary({
  current,
  onPick,
  onUpload,
  uploading,
}: DashboardDesignImageLibraryProps) {
  const api = useDashboard()
  const [managing, setManaging] = useState(false)
  const library = useQuery(
    api.images.list.queryOptions(DASHBOARD_IMAGE_LIBRARY_QUERY, {
      refetchInterval: DASHBOARD_LIVE_MS.SLOW,
    }),
  )
  const thumbs = useMemo(
    () =>
      (library.data?.data ?? []).flatMap((image) =>
        image.url
          ? [
              {
                value: imageAddressOf(image),
                shown: image.url,
                name:
                  image.origin === DASHBOARD_IMAGE_ORIGINS.UPLOAD
                    ? dashboardImageUploadedName(image.source)
                    : image.source,
              },
            ]
          : [],
      ),
    [library.data],
  )
  const total = library.data?.total ?? 0

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-1.5">
        <Button type="button" size="tiny" variant="outline" isLoading={uploading} onClick={onUpload}>
          <UploadSimple />
          {DASHBOARD_IMAGE_UPLOAD()}
        </Button>
        <Button type="button" size="tiny" variant="outline" onClick={() => setManaging(true)}>
          <ImagesSquare />
          {DASHBOARD_IMAGE_MANAGE()}
        </Button>
      </div>
      {library.isError && !library.data ? (
        <EmptySlot
          framed
          size={EMPTY_SLOT_SIZES.COMPACT}
          tone={TONE_VALUES.ERROR}
          title={DASHBOARD_NOT_LOADED_TITLE()}
          description={DASHBOARD_NOT_LOADED_DESCRIPTION()}
          action={retryAction(() => void library.refetch())}
        />
      ) : library.isPending ? (
        <div role="status" aria-label={DASHBOARD_IMAGE_LIBRARY_LOADING()}>
          <Skeleton className="h-10 w-full" />
        </div>
      ) : thumbs.length === 0 ? (
        <div className="flex flex-col gap-1.5">
          <p className={DASHBOARD_DESIGN_INSPECTOR_LABEL_CLASS}>{DASHBOARD_IMAGE_LIBRARY_TITLE()}</p>
          <EmptySlot
            framed
            size={EMPTY_SLOT_SIZES.COMPACT}
            icon={ImagesSquare}
            title={DASHBOARD_IMAGE_LIBRARY_EMPTY()}
            description={DASHBOARD_IMAGE_LIBRARY_EMPTY_HINT()}
          />
        </div>
      ) : (
        <DashboardDesignImageThumbs
          label={DASHBOARD_IMAGE_LIBRARY_TITLE()}
          items={thumbs}
          current={current}
          onPick={onPick}
        />
      )}
      {total > thumbs.length && thumbs.length > 0 ? (
        <p className={DASHBOARD_DESIGN_INSPECTOR_NOTE_CLASS}>
          {dashboardImageLibraryRest(thumbs.length, total)}
        </p>
      ) : null}
      <DashboardImagesDialog open={managing} onOpenChange={setManaging} onPick={onPick} />
    </div>
  )
}
