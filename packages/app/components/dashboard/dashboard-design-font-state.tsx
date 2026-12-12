import { DashboardDesignImageNote } from '@/components/dashboard/dashboard-design-image-note'
import {
  DASHBOARD_DESIGN_FONT_COPIED,
  DASHBOARD_DESIGN_FONT_COPIED_LOCAL,
  DASHBOARD_DESIGN_FONT_COPYING,
  DASHBOARD_DESIGN_FONT_HOSTED,
  DASHBOARD_DESIGN_FONT_UPLOADED,
} from '@/constants/dashboard-design'
import {
  DASHBOARD_IMAGE_COPY_STATES,
  DASHBOARD_IMAGE_LEFT_OUT,
  DASHBOARD_IMAGE_NOT_COPIED,
} from '@/constants/dashboard-images'
import { DASHBOARD_RETRY_LABEL } from '@/constants/dashboard-live'
import { useDashboardDesignImage } from '@/hooks/use-dashboard-design-image'
import { designHostedFontFile, designOwnFile } from '@/lib/dashboard-design-canvas-own'
import type { DashboardDesignFontStateProps } from '@/types/interfaces/dashboard-design'
import { ArrowClockwise } from '@phosphor-icons/react'
import { Button } from '@repo/ui/components/button'

export function DashboardDesignFontState({ url }: DashboardDesignFontStateProps) {
  const ours = designOwnFile(url)
  const copy = useDashboardDesignImage(ours ? null : url)

  if (ours) {
    return (
      <DashboardDesignImageNote state={DASHBOARD_IMAGE_COPY_STATES.READY}>
        {designHostedFontFile(url) ? DASHBOARD_DESIGN_FONT_HOSTED() : DASHBOARD_DESIGN_FONT_UPLOADED()}
      </DashboardDesignImageNote>
    )
  }

  if (copy.state === DASHBOARD_IMAGE_COPY_STATES.IDLE) return null

  if (copy.state === DASHBOARD_IMAGE_COPY_STATES.COPYING) {
    return (
      <DashboardDesignImageNote state={copy.state}>
        {DASHBOARD_DESIGN_FONT_COPYING()}
      </DashboardDesignImageNote>
    )
  }

  if (copy.state === DASHBOARD_IMAGE_COPY_STATES.READY) {
    return (
      <DashboardDesignImageNote state={copy.state}>
        {copy.reaches ? DASHBOARD_DESIGN_FONT_COPIED() : DASHBOARD_DESIGN_FONT_COPIED_LOCAL()}
      </DashboardDesignImageNote>
    )
  }

  return (
    <div className="flex flex-col items-start gap-1.5">
      <DashboardDesignImageNote state={copy.state}>
        {DASHBOARD_IMAGE_NOT_COPIED()} {copy.reason} {DASHBOARD_IMAGE_LEFT_OUT()}
      </DashboardDesignImageNote>
      <Button type="button" size="tiny" variant="outline" onClick={copy.retry}>
        <ArrowClockwise />
        {DASHBOARD_RETRY_LABEL()}
      </Button>
    </div>
  )
}
