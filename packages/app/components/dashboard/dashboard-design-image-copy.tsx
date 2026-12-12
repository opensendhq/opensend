import { DashboardDesignImageNote } from '@/components/dashboard/dashboard-design-image-note'
import {
  DASHBOARD_IMAGE_COPIED,
  DASHBOARD_IMAGE_COPIED_LOCAL,
  DASHBOARD_IMAGE_COPY_STATES,
  DASHBOARD_IMAGE_COPYING,
  DASHBOARD_IMAGE_LINKED_AS_IS,
  DASHBOARD_IMAGE_NOT_COPIED,
} from '@/constants/dashboard-images'
import { DASHBOARD_RETRY_LABEL } from '@/constants/dashboard-live'
import { useDashboardDesignImage } from '@/hooks/use-dashboard-design-image'
import type { DashboardDesignImageCopyProps } from '@/types/interfaces/dashboard-images'
import { ArrowClockwise } from '@phosphor-icons/react'
import { Button } from '@repo/ui/components/button'

export function DashboardDesignImageCopy({ address, seen }: DashboardDesignImageCopyProps) {
  const copy = useDashboardDesignImage(address, seen)

  if (copy.state === DASHBOARD_IMAGE_COPY_STATES.IDLE) return null

  if (copy.state === DASHBOARD_IMAGE_COPY_STATES.COPYING) {
    return (
      <DashboardDesignImageNote state={copy.state}>{DASHBOARD_IMAGE_COPYING()}</DashboardDesignImageNote>
    )
  }

  if (copy.state === DASHBOARD_IMAGE_COPY_STATES.READY) {
    return (
      <DashboardDesignImageNote state={copy.state}>
        {copy.reaches ? DASHBOARD_IMAGE_COPIED() : DASHBOARD_IMAGE_COPIED_LOCAL()}
      </DashboardDesignImageNote>
    )
  }

  return (
    <div className="flex flex-col items-start gap-1.5">
      <DashboardDesignImageNote state={copy.state}>
        {DASHBOARD_IMAGE_NOT_COPIED()} {copy.reason} {DASHBOARD_IMAGE_LINKED_AS_IS()}
      </DashboardDesignImageNote>
      <Button type="button" size="tiny" variant="outline" onClick={copy.retry}>
        <ArrowClockwise />
        {DASHBOARD_RETRY_LABEL()}
      </Button>
    </div>
  )
}
