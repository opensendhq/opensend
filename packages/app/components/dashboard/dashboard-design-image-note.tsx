import { DASHBOARD_DESIGN_INSPECTOR_NOTE_CLASS } from '@/constants/dashboard-design-panels-inspector'
import {
  DASHBOARD_IMAGE_COPY_STATES,
  DASHBOARD_IMAGE_STATE_CLASS,
} from '@/constants/dashboard-images'
import type { DashboardDesignImageNoteProps } from '@/types/interfaces/dashboard-images'
import { CheckCircle, WarningCircle } from '@phosphor-icons/react'
import { Spinner } from '@repo/ui/components/spinner'
import { cn } from '@repo/ui/lib/utils'

export function DashboardDesignImageNote({ state, children }: DashboardDesignImageNoteProps) {
  return (
    <p
      role="status"
      className={cn(DASHBOARD_DESIGN_INSPECTOR_NOTE_CLASS, DASHBOARD_IMAGE_STATE_CLASS)}
    >
      {state === DASHBOARD_IMAGE_COPY_STATES.COPYING ? (
        <Spinner className="mt-px size-3" />
      ) : state === DASHBOARD_IMAGE_COPY_STATES.READY ? (
        <CheckCircle aria-hidden className="mt-px size-3 shrink-0" />
      ) : (
        <WarningCircle aria-hidden className="mt-px size-3 shrink-0" />
      )}
      <span>{children}</span>
    </p>
  )
}
