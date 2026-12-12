import { DashboardDesignImageCopy } from '@/components/dashboard/dashboard-design-image-copy'
import { DashboardDesignImageLibrary } from '@/components/dashboard/dashboard-design-image-library'
import { DashboardDesignImageNote } from '@/components/dashboard/dashboard-design-image-note'
import { DashboardDesignImageThumbs } from '@/components/dashboard/dashboard-design-image-thumbs'
import {
  DASHBOARD_DESIGN_IMAGE_REUSE,
  DASHBOARD_DESIGN_IMAGE_STATES,
} from '@/constants/dashboard-design'
import { DASHBOARD_DESIGN_INSPECTOR_NOTE_CLASS } from '@/constants/dashboard-design-panels-inspector'
import {
  DASHBOARD_IMAGE_COPY_STATES,
  DASHBOARD_IMAGE_DROP_HINT,
  DASHBOARD_IMAGE_DROP_TITLE,
  DASHBOARD_IMAGE_LINKED_AS_IS,
  DASHBOARD_IMAGE_NOT_UPLOADED,
  DASHBOARD_IMAGE_PLAIN,
  DASHBOARD_IMAGE_UPLOAD_INPUT,
  DASHBOARD_IMAGE_UPLOADED,
  DASHBOARD_IMAGE_UPLOADED_LOCAL,
  DASHBOARD_IMAGE_UPLOADING,
} from '@/constants/dashboard-images'
import { useDashboardDesignImage } from '@/hooks/use-dashboard-design-image'
import { useDashboardImageUpload } from '@/hooks/use-dashboard-image-upload'
import { designOwnFile } from '@/lib/dashboard-design-canvas-own'
import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import { hostedImageIdOf, imageCopyReaches, imageHostingOf } from '@/lib/dashboard-images'
import type { DashboardDesignImageHostingProps } from '@/types/interfaces/dashboard-images'
import { DASHBOARD_IMAGE_ORIGINS } from '@repo/api/constants/dashboard-images'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { FileDropZone } from '@repo/ui/components/file-drop-zone'
import { ImagePicker } from '@repo/ui/components/image-picker'
import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'

export function DashboardDesignImageHosting({
  place,
  others,
  onPick,
  preview,
}: DashboardDesignImageHostingProps) {
  const api = useDashboard()
  const workspace = useDashboardWorkspace()
  const hosting = imageHostingOf(workspace.data)
  const used = useMemo(
    () => others.filter(designOwnFile).map((src) => ({ value: src, shown: src, name: src })),
    [others],
  )
  const secure = place.state === DASHBOARD_DESIGN_IMAGE_STATES.HTTPS
  const plain = place.state === DASHBOARD_DESIGN_IMAGE_STATES.OTHER
  const ownId = secure || plain ? hostedImageIdOf(place.src) : null
  const own = useQuery(
    api.images.get.queryOptions(
      { id: ownId ?? '' },
      { enabled: hosting.connected && ownId !== null, retry: false },
    ),
  )
  const upload = useDashboardImageUpload({
    scope: place.src,
    onUploaded: (image) => {
      if (image.url) onPick(image.url)
    },
  })
  const kept = own.data?.url === place.src ? own.data : null
  const checking = ownId !== null && own.isPending
  const uploaded = kept?.origin === DASHBOARD_IMAGE_ORIGINS.UPLOAD
  const mine = (secure || plain) && designOwnFile(place.src)
  const copy = useDashboardDesignImage(
    hosting.connected && secure && !mine ? place.src : null,
  )
  const children = preview(mine ? place.src : copy.url)

  if (!workspace.data) return children

  if (!hosting.connected) {
    return (
      <>
        {children}
        {used.length > 0 ? (
          <DashboardDesignImageThumbs
            label={DASHBOARD_DESIGN_IMAGE_REUSE()}
            items={used}
            current={place.src}
            onPick={onPick}
          />
        ) : null}
      </>
    )
  }

  return (
    <FileDropZone
      onFiles={(files) => void upload.takeOne(files[0])}
      disabled={upload.busy}
      title={DASHBOARD_IMAGE_DROP_TITLE()}
      hint={DASHBOARD_IMAGE_DROP_HINT()}
      className="flex flex-col gap-2"
    >
      {children}
      {upload.busy ? (
        <DashboardDesignImageNote state={DASHBOARD_IMAGE_COPY_STATES.COPYING}>
          {DASHBOARD_IMAGE_UPLOADING()}
        </DashboardDesignImageNote>
      ) : upload.problem ? (
        <DashboardDesignImageNote state={DASHBOARD_IMAGE_COPY_STATES.FAILED}>
          {DASHBOARD_IMAGE_NOT_UPLOADED()} {upload.problem}
        </DashboardDesignImageNote>
      ) : checking ? null : uploaded ? (
        <DashboardDesignImageNote state={DASHBOARD_IMAGE_COPY_STATES.READY}>
          {imageCopyReaches(kept?.url) ? DASHBOARD_IMAGE_UPLOADED() : DASHBOARD_IMAGE_UPLOADED_LOCAL()}
        </DashboardDesignImageNote>
      ) : plain ? (
        <p className={DASHBOARD_DESIGN_INSPECTOR_NOTE_CLASS}>
          {DASHBOARD_IMAGE_PLAIN()} {DASHBOARD_IMAGE_LINKED_AS_IS()}
        </p>
      ) : (
        <DashboardDesignImageCopy address={secure && !mine ? place.src : null} />
      )}
      <DashboardDesignImageLibrary
        current={place.src}
        onPick={onPick}
        onUpload={upload.choose}
        uploading={upload.busy}
      />
      <ImagePicker
        inputRef={upload.fileRef}
        accept={upload.accept}
        onFile={upload.takeOne}
        label={DASHBOARD_IMAGE_UPLOAD_INPUT()}
      />
    </FileDropZone>
  )
}
